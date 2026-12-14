import os
from google import genai
from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled
import json
import re
import html
from dotenv import load_dotenv
try:
    from langchain_text_splitters import CharacterTextSplitter
    from langchain_community.vectorstores import Chroma
    try:
        from langchain_community.embeddings import OpenAIEmbeddings
    except ImportError:
        pass # In case they don't have openai installed yet
except ImportError:
    # Optional RAG dependencies. Not needed for transcript/questions endpoints.
    CharacterTextSplitter = None
    Chroma = None

# Load environment variables
load_dotenv()

# Initialize Gemini
gemini_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY", "YOUR_API_KEY"))
GEMINI_MODEL = "gemini-3.5-flash-lite"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes are defined on a router and mounted twice:
#   /        -> local dev and the Chrome extension (localhost:8000/...)
#   /api     -> public path on Vercel services (same-origin /api/...)
router = APIRouter()

class VideoInput(BaseModel):
    url: str

class TextData(BaseModel):
    text: str

class PerformanceData(BaseModel):
    score: int
    total: int

@router.get("/")
def home():
    return {"message": "Backend running 🚀"}

@router.get("/health")
def health():
    return {
        "version": "2026-12-14-1",
        "model": GEMINI_MODEL,
        "has_key": bool(os.getenv("GEMINI_API_KEY")),
    }

def get_video_id(url: str):
    if not url:
        return url
    url = url.strip()
    if "/shorts/" in url:
        return url.split("/shorts/")[-1].split("?")[0].split("&")[0]
    if "v=" in url:
        return url.split("v=")[1].split("&")[0]
    if "youtu.be/" in url:
        return url.split("youtu.be/")[-1].split("?")[0]
    # bare video ID
    return url.split("?")[0].split("&")[0]

def _join_transcript_snippets(snippets):
    parts = []
    for s in snippets:
        text = getattr(s, "text", None)
        if text is None and isinstance(s, dict):
            text = s.get("text")
        if text:
            parts.append(str(text).strip())
    return " ".join([p for p in parts if p]).strip()

@router.post("/transcript")
def extract_transcript(data: VideoInput):
    try:
        video_id = get_video_id(data.url)
        print("Fetching transcript for video:", video_id)

        full_text = None
        errors = []

        # Method 1: youtube-transcript-api (supports both old and new API versions)
        try:
            from youtube_transcript_api import YouTubeTranscriptApi

            # Newer API (v1.x): instance methods list/fetch
            if hasattr(YouTubeTranscriptApi, "list"):
                api = YouTubeTranscriptApi()
                transcript_list = api.list(video_id)

                chosen = None
                # Prefer English/manual, then English generated, then any manual, then any generated
                try:
                    chosen = transcript_list.find_manually_created_transcript(["en", "en-US", "en-GB", "en-IN"])
                except Exception:
                    pass
                if not chosen:
                    try:
                        chosen = transcript_list.find_generated_transcript(["en", "en-US", "en-GB", "en-IN"])
                    except Exception:
                        pass
                if not chosen:
                    try:
                        for t in transcript_list:
                            chosen = t
                            if not getattr(t, "is_generated", False):
                                break
                    except Exception:
                        chosen = None

                if chosen:
                    fetched = chosen.fetch()
                    snippets = getattr(fetched, "snippets", None)
                    if snippets is None:
                        try:
                            snippets = list(fetched)
                        except Exception:
                            snippets = []
                    full_text = _join_transcript_snippets(snippets)

            # Older API: class/static style
            if not full_text and hasattr(YouTubeTranscriptApi, "get_transcript"):
                try:
                    transcript_list = YouTubeTranscriptApi.get_transcript(video_id, languages=["en", "en-US", "en-GB", "en-IN", "hi"])
                    full_text = _join_transcript_snippets(transcript_list)
                except Exception:
                    try:
                        transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
                        full_text = _join_transcript_snippets(transcript_list)
                    except Exception:
                        # last attempt: list_transcripts pick any
                        tl = YouTubeTranscriptApi.list_transcripts(video_id)
                        try:
                            t = tl.find_transcript(["en", "en-US", "en-GB", "en-IN", "hi"])
                        except Exception:
                            t = next(iter(tl))
                        full_text = _join_transcript_snippets(t.fetch())

            if full_text:
                print("SUCCESS via youtube-transcript-api")
        except Exception as e:
            err = str(e)
            errors.append("youtube-transcript-api: " + err)
            print("youtube-transcript-api failed:", err)
            # Try with cookies if a file exists
            try:
                import os
                if os.path.exists("cookies.txt") and hasattr(YouTubeTranscriptApi, "get_transcript"):
                    transcript_list = YouTubeTranscriptApi.get_transcript(video_id, cookies="cookies.txt")
                    full_text = _join_transcript_snippets(transcript_list)
                    if full_text:
                        print("SUCCESS via youtube-transcript-api with cookies")
            except Exception as e2:
                print("youtube-transcript-api with cookies failed:", str(e2))

        # Method 2: yt_dlp fallback
        if not full_text:
            try:
                import yt_dlp
                import requests
                import html

                ydl_opts = {"skip_download": True, "quiet": True}
                with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                    info = ydl.extract_info(f"https://www.youtube.com/watch?v={video_id}", download=False)

                auto_caps = info.get("automatic_captions", {}) or {}
                subs = info.get("subtitles", {}) or {}

                def pick_track(caps):
                    # prefer en variants, else any
                    preferred = ["en", "en-US", "en-GB", "en-IN", "en-orig"]
                    for lang in preferred:
                        if lang in caps:
                            t = next((item for item in caps[lang] if item.get("ext") == "json3"), None) or caps[lang][0]
                            if t: return t.get("url")
                    for lang, items in caps.items():
                        t = next((item for item in items if item.get("ext") == "json3"), None) or (items[0] if items else None)
                        if t and t.get("url"):
                            return t.get("url")
                    return None

                track_url = pick_track(subs) or pick_track(auto_caps)

                if track_url:
                    sub_resp = requests.get(track_url, headers={"User-Agent": "Mozilla/5.0"})
                    if sub_resp.text.lstrip().startswith("{"):
                        json_resp = sub_resp.json()
                        events = json_resp.get("events", [])
                        text_lines = [seg.get("utf8", "").strip() for event in events for seg in event.get("segs", []) if seg.get("utf8")]
                        full_text = html.unescape(" ".join([t for t in text_lines if t and t != "\n"])).strip()
                    else:
                        matches = re.findall(r"<text[^>]*>(.*?)</text>", sub_resp.text)
                        text_lines = [html.unescape(m).replace("\n", " ").strip() for m in matches]
                        full_text = " ".join([t for t in text_lines if t]).strip()
                    if full_text:
                        print("SUCCESS via yt-dlp")
                    else:
                        full_text = None
            except Exception as e3:
                print("yt-dlp fallback failed:", str(e3))

        # Method 3: Regex match from youtube page fallback
        if not full_text:
            try:
                import requests
                resp = requests.get(
                    f"https://www.youtube.com/watch?v={video_id}",
                    headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en;q=0.9"},
                )
                match = re.search(r'"captions":(\{.*?\}),"videoDetails"', resp.text)
                if match:
                    captions = json.loads(match.group(1))
                    tracks = captions.get("playerCaptionsTracklistRenderer", {}).get("captionTracks", [])
                    # prefer en track, else first
                    track = None
                    for t in tracks:
                        if str(t.get("languageCode", "")).startswith("en"):
                            track = t
                            break
                    if not track and tracks:
                        track = tracks[0]
                    if track and track.get("baseUrl"):
                        sub_resp = requests.get(track["baseUrl"], headers={"User-Agent": "Mozilla/5.0"})
                        body = sub_resp.text.lstrip()
                        if body.startswith("{"):
                            events = sub_resp.json().get("events", [])
                            text_lines = [seg.get("utf8", "").strip() for event in events for seg in event.get("segs", []) if seg.get("utf8")]
                            full_text = html.unescape(" ".join([t for t in text_lines if t and t != "\n"])).strip()
                        else:
                            matches = re.findall(r"<text[^>]*>(.*?)</text>", sub_resp.text)
                            text_lines = [html.unescape(m).replace("\n", " ").strip() for m in matches]
                            full_text = " ".join([t for t in text_lines if t]).strip()
                        if full_text:
                            print("SUCCESS via regex match")
                        else:
                            full_text = None
            except Exception as e4:
                print("Regex fallback failed:", str(e4))

        # Method 4: Whisper Local Transcription
        if not full_text:
            try:
                import yt_dlp
                import whisper
                import os
                import tempfile

                print("Initiating Whisper transcription. Downloading audio...")
                temp_audio_path = os.path.join(tempfile.gettempdir(), f"audio_temp_{video_id}.m4a")

                if os.path.exists(temp_audio_path):
                    os.remove(temp_audio_path)

                ydl_opts_audio = {
                    "format": "m4a/bestaudio/best",
                    "outtmpl": temp_audio_path,
                    "quiet": True,
                    "noplaylist": True,
                }

                with yt_dlp.YoutubeDL(ydl_opts_audio) as ydl:
                    ydl.download([f"https://www.youtube.com/watch?v={video_id}"])

                print("Audio downloaded to temp. Transcribing with Whisper base model (this may take a few minutes)...")
                model = whisper.load_model("base")
                result = model.transcribe(temp_audio_path)

                full_text = (result.get("text") or "").strip()
                if full_text:
                    print("SUCCESS via Whisper local transcription")
                else:
                    full_text = None

                if os.path.exists(temp_audio_path):
                    os.remove(temp_audio_path)

            except Exception as e5:
                print("Whisper local transcription failed:", str(e5))
                try:
                    if "temp_audio_path" in locals() and os.path.exists(temp_audio_path):
                        os.remove(temp_audio_path)
                except:
                    pass

        if not full_text:
            # Surface the most useful error (e.g. YouTube IP block)
            detail = "All extraction methods failed."
            joined = " | ".join(errors)
            if "blocking requests from your ip" in joined.lower() or "ipblocked" in joined.lower() or "requestblocked" in joined.lower():
                detail = "YouTube is temporarily blocking transcript requests from this IP. Wait a bit, try another network/VPN, or try again later."
            elif "subtitles are disabled" in joined.lower() or "transcriptsdisabled" in joined.lower():
                detail = "This video has transcripts/subtitles disabled."
            elif "no transcript" in joined.lower() and "blocking" not in joined.lower():
                detail = "No transcript/captions were available for this video."
            else:
                detail = "Could not extract transcript. " + (errors[0] if errors else "No captions found and audio transcription is unavailable.")
            raise Exception(detail)

        print("SUCCESS! Extract length:", len(full_text))
        return {"transcript": full_text}
    except Exception as e:
        print("ERROR IN EXTRACT_TRANSCRIPT:", str(e))
        return {"error": "Could not extract transcript: " + str(e)}

@router.post("/concepts")
def extract_concepts(data: TextData):
    try:
        prompt = f"Extract key concepts from this text as a comma separated list:\n{data.text}"
        response = gemini_client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
        return {"concepts": response.text}
    except Exception as e:
        error_msg = str(e).lower()
        if '429' in error_msg or 'quota' in error_msg:
            raise HTTPException(status_code=429, detail="Gemini API rate limit exceeded. Please wait a few seconds and try again.")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/questions")
def generate_questions(data: dict):
    text = data.get("text", "")

    prompt = f"""
    Generate practice questions from this content.

    Create:
    - 3 Easy questions
    - 3 Medium questions
    - 3 Hard questions

    Make them a mix of MCQs and Scenario-based questions.

    Return STRICT JSON format as an array of objects like:
    [
      {{
        "type": "MCQ",
        "difficulty": "Easy",
        "question": "What is AI?",
        "options": ["A","B","C","D"],
        "answer": "A",
        "explanation": "AI means..."
      }},
      {{
        "type": "FILL_BLANK",
        "difficulty": "Hard",
        "question": "AI stands for ____",
        "answer": "Artificial Intelligence"
      }}
    ]

    Content:
    {text}
    """
    try:
        response = gemini_client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
        text_resp = response.text
        
        # Extract json safely if wrapped in markdown
        json_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', text_resp)
        if json_match:
            text_resp = json_match.group(1)
            
        return {"questions": text_resp}
    except Exception as e:
        import traceback
        traceback.print_exc()
        error_msg = str(e).lower()
        if '429' in error_msg or 'quota' in error_msg:
            raise HTTPException(status_code=429, detail="API Rate Limit Exceeded. Please wait 60 seconds and try again!")
        raise HTTPException(status_code=500, detail="Failed to generate questions: " + str(e))

def generate_questions_rag(db):
    docs = db.similarity_search("important concepts", k=5)
    context = " ".join([d.page_content for d in docs])

    prompt = f"""
    Based on this context from the video:
    {context}

    Generate questions from this content:
    Create:
    - 3 Easy
    - 3 Medium
    - 3 Hard
    Include answers. Format as JSON array of objects with keys: id, question, difficulty, options (array), correct. Return raw JSON.
    """
    try:
        response = gemini_client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
        return {"questions": response.text}
    except Exception as e:
        return {"error": str(e)}

@router.post("/performance")
def track_performance(data: PerformanceData):
    percentage = (data.score / data.total) * 100 if data.total > 0 else 0
    feedback = "Focus more on hard questions" if percentage < 70 else "Great job! You've mastered this topic."
    return {
        "score": data.score,
        "percentage": percentage,
        "feedback": feedback
    }

def create_vector_db(text):
    splitter = CharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    chunks = splitter.split_text(text)

    db = Chroma.from_texts(chunks, OpenAIEmbeddings())
    return db

# Mount the same API at both path layouts.
app.include_router(router)
app.include_router(router, prefix="/api")

