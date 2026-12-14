// For local development use localhost.
// For public release, set this to your deployed backend HTTPS URL (e.g. "https://your-app.onrender.com").
const API_BASES = [
  "http://127.0.0.1:8000",
  "http://localhost:8000",
  // "https://YOUR-DEPLOYED-BACKEND.example.com",
];

async function postJSON(path, body) {
  let lastError = null;

  for (const base of API_BASES) {
    try {
      const res = await fetch(`${base}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      let data;
      try {
        data = await res.json();
      } catch {
        data = { error: `Server returned a non-JSON response (${res.status})` };
      }

      return { ok: res.ok, data };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Failed to reach backend");
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "GET_QUIZ") {
    (async () => {
      try {
        const transcriptRes = await postJSON("/transcript", { url: request.url });
        const tData = transcriptRes.data;
        if (!transcriptRes.ok || tData.error || tData.detail) {
          sendResponse({ error: tData.error || tData.detail || "Transcript Fetch Failed" });
          return;
        }

        const questionsRes = await postJSON("/questions", { text: tData.transcript });
        const qData = questionsRes.data;
        if (!questionsRes.ok || qData.error || qData.detail) {
          sendResponse({ error: qData.error || qData.detail || "Questions Fetch Failed" });
          return;
        }

        sendResponse({ questions: qData.questions });
      } catch (err) {
        const msg = err && err.message ? err.message : String(err);
        if (msg.toLowerCase().includes("failed to fetch")) {
          sendResponse({
            error:
              "Cannot reach the EduCraft backend. Start it and try again:\n\n" +
              "1. Open a terminal in the backend folder\n" +
              "2. Run: python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000",
          });
        } else {
          sendResponse({ error: "API Error: " + msg });
        }
      }
    })();

    return true; // VERY IMPORTANT (async response)
  }
});
