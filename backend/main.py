import os
import google.generativeai as genai
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from youtube_transcript_api import YouTubeTranscriptApi
import json
import re
from dotenv import load_dotenv
from langchain_text_splitters import CharacterTextSplitter
from langchain_community.vectorstores import Chroma
try:
    from langchain_community.embeddings import OpenAIEmbeddings
except ImportError:
    pass # In case they don't have openai installed yet

# Load environment variables
load_dotenv()

# Initialize Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY", "YOUR_API_KEY"))
model = genai.GenerativeModel('gemini-1.5-flash')

app = FastAPI()

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class VideoInput(BaseModel):
    url: str

class TextData(BaseModel):
    text: str

class PerformanceData(BaseModel):
    score: int
    total: int

@app.get("/")
def home():
    return {"message": "Backend running 🚀"}

def get_video_id(url: str):
    # Basic logic to extract v=...
    if "v=" in url:
        return url.split("v=")[-1].split("&")[0]
    elif "youtu.be/" in url:
        return url.split("youtu.be/")[-1].split("?")[0]
    return url

@app.post("/transcript")
def extract_transcript(data: VideoInput):
    try:
        video_id = get_video_id(data.url)
        print("Fetching transcript for video:", video_id)
        
        try:
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
            t = transcript_list.find_transcript(['en', 'en-IN', 'en-US', 'en-GB', 'hi'])
            transcript = t.fetch()
        except:
            # If specified languages are not found, get the first available transcript
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
            transcript = next(iter(transcript_list)).fetch()

        full_text = " ".join([st["text"] for st in transcript])
        return {"transcript": full_text}
    except Exception as e:
        print("ERROR IN EXTRACT_TRANSCRIPT:", str(e))
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/concepts")
def extract_concepts(data: TextData):
    try:
        prompt = f"Extract key concepts from this text as a comma separated list:\n{data.text}"
        response = model.generate_content(prompt)
        return {"concepts": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/questions")
def generate_questions(data: dict):
    text = data.get("text", "")

    prompt = f"""
    Generate structured questions from this content.

    Include:
    - 2 MCQs (with 4 options, correct answer, explanation)
    - 2 Fill in the blanks
    - 1 Scenario-based question

    Return STRICT JSON format like:
    [
      {{
        "type": "MCQ",
        "question": "What is AI?",
        "options": ["A","B","C","D"],
        "answer": "A",
        "explanation": "AI means..."
      }},
      {{
        "type": "FILL_BLANK",
        "question": "AI stands for ____",
        "answer": "Artificial Intelligence"
      }}
    ]

    Content:
    {text}
    """
    try:
        response = model.generate_content(prompt)
        text_resp = response.text
        
        # Extract json safely if wrapped in markdown
        json_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', text_resp)
        if json_match:
            text_resp = json_match.group(1)
            
        return {"questions": text_resp}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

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
        response = model.generate_content(prompt)
        return {"questions": response.text}
    except Exception as e:
        return {"error": str(e)}

@app.post("/performance")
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

