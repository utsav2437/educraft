# Learn2Practice — AI Quiz Generator for YouTube

Turn any educational YouTube video into an AI-generated practice quiz in seconds.
A Chrome extension extracts the video's transcript in the browser, a FastAPI backend
generates questions with Google Gemini, and an interactive quiz appears right on the
YouTube watch page.

**[Live demo](https://educraft-six.vercel.app)** · **[Privacy policy](https://utsav2437.github.io/educraft/)**

![Learn2Practice quiz panel on YouTube](docs/screenshot.png)

## Features

- **One-click quizzes** — a "Generate Quiz" button on every YouTube watch page
- **AI-generated questions** — multiple-choice and true/false, from easy to hard
- **Instant feedback** — score plus correct answers and explanations
- **Works with auto-generated captions**, including non-English videos
- **In-browser transcript extraction** — captures YouTube's own transcript data to
  work around server-side API restrictions
- **Per-video caching** — repeat quizzes load instantly

## How it works

1. A Manifest V3 content script adds the quiz button to YouTube.
2. On click, the extension extracts the transcript:
   - tries the video's caption tracks,
   - captures YouTube's internal transcript responses (`youtubei/v1/get_panel`,
     `get_transcript`, `timedtext`) via a page-context hook,
   - falls back to reading the rendered transcript panel.
3. The transcript is sent to the backend (`POST /api/questions`).
4. FastAPI calls Google Gemini and returns structured quiz questions.
5. The content script renders the quiz panel and scores the answers locally.

```
┌─────────────────────────┐      ┌──────────────────────────┐      ┌──────────────┐
│ Chrome extension        │      │ FastAPI backend          │      │ Google Gemini │
│ (YouTube content script)│ ───► │ /api/questions (Vercel)  │ ───► │ API           │
└─────────────────────────┘      └──────────────────────────┘      └──────────────┘
```

## Tech stack

| Layer      | Technology |
| ---------- | ---------- |
| Extension  | JavaScript, Chrome Manifest V3, service worker, MAIN-world page hook |
| Backend    | Python, FastAPI, Uvicorn |
| AI         | Google Gemini API (`google-genai`) |
| Web app    | React, TypeScript, Vite, Tailwind CSS |
| Deployment | Vercel (frontend + serverless FastAPI service) |

## Project structure

```
extension/          Chrome extension (manifest, content script, background worker, page hook)
backend/            FastAPI app and quiz-generation logic
src/                React/Vite web app (landing + demo)
docs/               Privacy policy and store assets
vercel.json         Vercel services configuration
```

## Run locally

### Backend

```bash
cd backend
pip install -r requirements.txt
# create backend/.env with: GEMINI_API_KEY=your_key
uvicorn main:app --reload --port 8000
```

### Web app

```bash
npm install
npm run dev
```

### Chrome extension

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the `extension/` folder.
3. Open any YouTube video with captions and click **Generate Quiz**.

For local backend development, point `API_BASES` in `extension/background.js` to
`http://127.0.0.1:8000` and add that origin to `host_permissions` in the manifest.

## Deployment

The app is deployed on Vercel using a multi-service project:

- `app` — Vite frontend at `/`
- `backend` — FastAPI at `/api/*`

Set `GEMINI_API_KEY` in the Vercel project's environment variables.

## Privacy

The extension reads the current video's transcript only when the user clicks
**Generate Quiz**. The transcript is sent to the backend solely to generate quiz
questions and is not stored or sold. See the
[privacy policy](https://utsav2437.github.io/educraft/) for details.
