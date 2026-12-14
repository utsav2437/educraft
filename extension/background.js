// Production backend (Vercel). Localhost kept for local development;
// both serve the same routes under /api.
const API_BASES = [
  "https://educraft-six.vercel.app",
  "http://127.0.0.1:8000",
  "http://localhost:8000",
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
  if (request.type === "GET_QUESTIONS") {
    (async () => {
      try {
        const questionsRes = await postJSON("/api/questions", { text: request.text });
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
              "Cannot reach the EduCraft quiz server. Check your internet connection and try again.",
          });
        } else {
          sendResponse({ error: "API Error: " + msg });
        }
      }
    })();

    return true; // VERY IMPORTANT (async response)
  }
});
