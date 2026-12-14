const button = document.createElement("button");

button.innerText = "Generate Quiz";
button.style.position = "fixed";
button.style.top = "100px";
button.style.right = "20px";
button.style.zIndex = "9999";
button.style.padding = "10px";
button.style.background = "red";
button.style.color = "white";
button.style.cursor = "pointer";
button.style.border = "none";
button.style.borderRadius = "5px";

document.body.appendChild(button);

function createQuizPanel(questions) {
  const panel = document.createElement("div");

  panel.style.position = "fixed";
  panel.style.top = "0";
  panel.style.right = "0";
  panel.style.width = "350px";
  panel.style.height = "100%";
  panel.style.background = "white";
  panel.style.zIndex = "10000";
  panel.style.padding = "15px";
  panel.style.overflowY = "scroll";
  panel.style.boxShadow = "-2px 0 10px rgba(0,0,0,0.2)";

  panel.innerHTML = `<h2>Quiz 🚀</h2>`;

  let userAnswers = {};

  questions.forEach((q, i) => {
    const div = document.createElement("div");
    div.style.marginBottom = "10px";

    div.innerHTML = `
      <p style="margin-bottom:8px;"><strong>Q${i+1}: ${q.question}</strong></p>
      ${
        q.options
          ? q.options.map((opt) => `
            <button 
              data-q="${i}" 
              data-opt="${opt}" 
              style="display:block;margin:5px 0;padding:5px;border:1px solid #ccc; width:100%; text-align:left; cursor:pointer;"
            >
              ${opt}
            </button>
          `).join("")
          : ""
      }
    `;

    panel.appendChild(div);
  });

  const submitBtn = document.createElement("button");
  submitBtn.innerText = "Submit Quiz";
  submitBtn.style.marginTop = "10px";
  submitBtn.style.padding = "10px";
  submitBtn.style.background = "blue";
  submitBtn.style.color = "white";
  submitBtn.style.width = "100%";
  submitBtn.style.border = "none";
  submitBtn.style.cursor = "pointer";
  panel.appendChild(submitBtn);
  
  const resultsContainer = document.createElement("div");
  panel.appendChild(resultsContainer);

  const closeBtn = document.createElement("button");
  closeBtn.id = "closeQuiz";
  closeBtn.innerText = "Close ❌";
  closeBtn.style.display = "block";
  closeBtn.style.marginTop = "20px";
  closeBtn.style.background = "red";
  closeBtn.style.color = "white";
  closeBtn.style.padding = "5px 10px";
  closeBtn.style.border = "none";
  closeBtn.style.cursor = "pointer";
  panel.appendChild(closeBtn);

  document.body.appendChild(panel);

  panel.querySelectorAll("button[data-q]").forEach(btn => {
    btn.onclick = () => {
      const qIndex = btn.getAttribute("data-q");
      const selected = btn.getAttribute("data-opt");

      userAnswers[qIndex] = selected;

      panel.querySelectorAll(`button[data-q='${qIndex}']`).forEach(b => {
        b.style.background = "white";
      });

      btn.style.background = "lightgreen";
    };
  });

  submitBtn.onclick = () => {
    let score = 0;

    const normalize = (v) => (v || "").toString().trim().toLowerCase();
    const isAnswerCorrect = (userAns, correctAns) => {
      const u = normalize(userAns);
      const c = normalize(correctAns);
      if (!u || !c) return false;
      if (u === c) return true;
      // Handle "A" vs "A) ..." / "A. ..." style mismatches
      if (c.length === 1 && (u.startsWith(c + ")") || u.startsWith(c + ".") || u.startsWith(c + ":"))) return true;
      if (u.length === 1 && (c.startsWith(u + ")") || c.startsWith(u + ".") || c.startsWith(u + ":"))) return true;
      return false;
    };

    questions.forEach((q, i) => {
      if (isAnswerCorrect(userAnswers[i], q.answer)) {
        score++;
      }
    });

    const resultDiv = document.createElement("div");
    resultDiv.style.marginTop = "20px";
    resultDiv.innerHTML = `<h3>Score: ${score}/${questions.length}</h3>`;

    questions.forEach((q, i) => {
      const correct = isAnswerCorrect(userAnswers[i], q.answer);
      resultDiv.innerHTML += `
        <p style="margin-bottom:10px; padding:10px; background:#f9f9f9; border-radius:5px;">
          <strong>Q${i+1}:</strong> ${q.question}<br/>
          <span style="color:green">✅ Correct: ${q.answer}</span><br/>
          <span style="color:${correct ? 'green' : 'red'}">
            ${correct ? '✔️' : '❌'} Yours: ${userAnswers[i] || "Not answered"}
          </span>
        </p>
      `;
    });

    resultsContainer.innerHTML = "";
    resultsContainer.appendChild(resultDiv);
    
    submitBtn.innerText = "Submitted!";
    submitBtn.style.background = "gray";
    submitBtn.disabled = true;
  };

  setTimeout(() => {
    document.getElementById("closeQuiz").onclick = () => {
      panel.remove();
    };
  }, 100);
}

function getVideoId(url) {
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") return u.pathname.slice(1).split("/")[0];
    if (u.pathname.startsWith("/shorts/")) return u.pathname.split("/shorts/")[1].split("/")[0];
    if (u.pathname.startsWith("/live/")) return u.pathname.split("/live/")[1].split("/")[0];
    return u.searchParams.get("v");
  } catch {
    return null;
  }
}

function getCaptionsFromPageContext() {
  return new Promise((resolve) => {
    let done = false;
    const finish = (tracks) => {
      if (done) return;
      done = true;
      window.removeEventListener("message", handler);
      resolve(tracks || []);
    };
    const handler = (event) => {
      if (event.source !== window) return;
      if (!event.data || event.data.type !== "EC_CAPTIONS") return;
      finish(event.data.tracks);
    };
    window.addEventListener("message", handler);

    const script = document.createElement("script");
    script.textContent = `(function () {
      try {
        var pr = window.ytInitialPlayerResponse;
        var tracks = pr && pr.captions && pr.captions.playerCaptionsTracklistRenderer && pr.captions.playerCaptionsTracklistRenderer.captionTracks;
        window.postMessage({ type: "EC_CAPTIONS", tracks: tracks || [] }, "*");
      } catch (e) {
        window.postMessage({ type: "EC_CAPTIONS", tracks: [] }, "*");
      }
    })();`;
    (document.head || document.documentElement).appendChild(script);
    script.remove();
    setTimeout(() => finish([]), 2000);
  });
}

async function getCaptionsFromWatchPage(videoId) {
  const res = await fetch(`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`, {
    credentials: "include",
  });
  const pageHtml = await res.text();
  const match = pageHtml.match(/"captions":(\{.*?\}),"videoDetails"/);
  if (!match) return [];
  try {
    const data = JSON.parse(match[1]);
    return (data.playerCaptionsTracklistRenderer?.captionTracks) || [];
  } catch {
    return [];
  }
}

function captionUrls(baseUrl) {
  const base = baseUrl
    .replace(/&fmt=[^&]*/g, "")
    .replace(/\?fmt=[^&]*/g, "?");
  const sep = base.includes("?") ? "&" : "?";
  return [`${base}${sep}fmt=json3`, `${base}${sep}fmt=srv3`, `${base}${sep}fmt=vtt`];
}

function parseCaptionBody(body) {
  const trimmed = (body || "").trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("{")) {
    try {
      const data = JSON.parse(trimmed);
      const text = (data.events || [])
        .flatMap((ev) => (ev.segs || []).map((s) => (s.utf8 || "").trim()))
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (text) return text;
    } catch {}
  }

  if (trimmed.startsWith("WEBVTT") || trimmed.includes("-->")) {
    const lines = trimmed.split(/\r?\n/);
    const out = [];
    for (const line of lines) {
      const t = line.trim();
      if (
        !t ||
        /^WEBVTT/i.test(t) ||
        /^\d+$/.test(t) ||
        t.includes("-->") ||
        /^(Kind|Language):/i.test(t)
      ) {
        continue;
      }
      out.push(t.replace(/<[^>]+>/g, ""));
    }
    const text = out.join(" ").replace(/\s+/g, " ").trim();
    if (text) return text;
  }

  try {
    const doc = new DOMParser().parseFromString(trimmed, "text/xml");
    const nodes = Array.from(doc.querySelectorAll("text, p"));
    const text = nodes
      .map((n) => (n.textContent || "").trim())
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (text) return text;
  } catch {}

  return "";
}

let transcriptCapture = null;
let lastCapturedText = "";
let lastCapturedAt = 0;

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const data = event.data;
  if (!data || data.type !== "EC_TRANSCRIPT_DATA" || !data.text) return;
  lastCapturedText = data.text;
  lastCapturedAt = Date.now();
  if (transcriptCapture) {
    const resolve = transcriptCapture;
    transcriptCapture = null;
    resolve(data.text);
  }
});

let lastTranscriptNet = null;

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const data = event.data;
  if (!data || data.type !== "EC_TRANSCRIPT_DEBUG") return;
  lastTranscriptNet = data;
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function waitForCapturedTranscript(timeoutMs) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      transcriptCapture = null;
      resolve("");
    }, timeoutMs);
    transcriptCapture = (text) => {
      clearTimeout(timer);
      resolve(text);
    };
  });
}

function transcriptKeywords(label) {
  const l = (label || "").toLowerCase();
  return (
    l.includes("transcript") ||
    l.includes("transcripción") ||
    l.includes("transkript") ||
    l.includes("transcription") ||
    l.includes("字幕") ||
    l.includes("ट्रांसक्रिप्ट") ||
    l.includes("النص") ||
    l.includes("자막")
  );
}

function findTranscriptButton() {
  // Direct button under the description (most common)
  const direct = document.querySelector(
    "ytd-video-description-transcript-section-renderer button, ytd-video-description-transcript-section-renderer yt-button-shape button"
  );
  if (direct) return direct;

  // Any visible button/menu item whose label mentions transcript
  const candidates = Array.from(
    document.querySelectorAll(
      "button, tp-yt-paper-item, ytd-button-renderer button, [role='button']"
    )
  );
  return (
    candidates.find((el) => {
      const text = (el.textContent || "").trim();
      const label = `${el.getAttribute("aria-label") || ""} ${text}`;
      return (
        transcriptKeywords(label) &&
        text.length < 80 &&
        el.getClientRects().length > 0
      );
    }) || null
  );
}

function transcriptTextFromSegments() {
  const nodes = document.querySelectorAll("ytd-transcript-segment-renderer");
  if (nodes.length === 0) return "";
  return Array.from(nodes)
    .map((el) => {
      const segment = el.querySelector(".segment-text, yt-formatted-string.segment-text");
      return (segment ? segment.textContent : el.textContent || "")
        .replace(/\s+/g, " ")
        .trim();
    })
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function transcriptTextFromPanel(panel) {
  const lines = (panel.innerText || "")
    .split("\n")
    .map((line) => line.replace(/♪/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .filter((line) => !/^\d{1,2}:\d{2}(:\d{2})?$/.test(line))
    .filter((line) => !/^\d+\s+(second|minute|hour)s?$/i.test(line))
    .filter((line) => !/^(transcript|search transcript|show transcript)$/i.test(line));
  return lines.join(" ").replace(/\s+/g, " ").trim();
}

function transcriptPanelCandidates() {
  return Array.from(
    document.querySelectorAll(
      "ytd-engagement-panel-section-list-renderer[target-id*='transcript'], ytd-transcript-renderer"
    )
  );
}

function findTranscriptPanel() {
  return transcriptPanelCandidates()[0] || null;
}

function readAnyPanelText() {
  let best = "";
  for (const panel of transcriptPanelCandidates()) {
    const text = transcriptTextFromPanel(panel);
    if (text.length > best.length) best = text;
  }
  return best.length >= 30 ? best : "";
}

function closeTranscriptPanel() {
  try {
    const closeBtn = document.querySelector(
      "ytd-engagement-panel-section-list-renderer[target-id*='transcript'] #visibility-button button, ytd-transcript-renderer #close-button button"
    );
    if (closeBtn) closeBtn.click();
  } catch {}
}

function transcriptPanelOpen() {
  return document.querySelector(
    "ytd-engagement-panel-section-list-renderer[target-id*='transcript'][visibility='ENGAGEMENT_PANEL_VISIBILITY_EXPANDED']"
  );
}

function realClick(el) {
  if (!el) return;
  const opts = { bubbles: true, cancelable: true, view: window, button: 0 };
  try {
    el.dispatchEvent(new PointerEvent("pointerdown", opts));
  } catch {}
  try {
    el.dispatchEvent(new MouseEvent("mousedown", opts));
  } catch {}
  try {
    el.dispatchEvent(new PointerEvent("pointerup", opts));
  } catch {}
  try {
    el.dispatchEvent(new MouseEvent("mouseup", opts));
  } catch {}
  try {
    el.dispatchEvent(new MouseEvent("click", opts));
  } catch {}
}

function transcriptCacheKey(videoId) {
  return "ec_transcript_v2_" + videoId;
}

function readCachedTranscript(videoId) {
  try {
    const raw = localStorage.getItem(transcriptCacheKey(videoId));
    if (!raw) return "";
    const data = JSON.parse(raw);
    if (!data || typeof data.t !== "string") return "";
    if (Date.now() - (data.ts || 0) > 7 * 24 * 60 * 60 * 1000) return "";
    return data.t;
  } catch {
    return "";
  }
}

function writeCachedTranscript(videoId, text) {
  try {
    if (!text || text.length < 40) return;
    localStorage.setItem(
      transcriptCacheKey(videoId),
      JSON.stringify({ t: text, ts: Date.now() })
    );
  } catch {}
}

async function getTranscriptFromPanel() {
  // 1) Segments already rendered (older UI) or a readable panel (new UI).
  let text = transcriptTextFromSegments();
  if (text) return text;

  text = readAnyPanelText();
  if (text) return text;

  // 2) Expand the description so the "Show transcript" button exists.
  const expandBtn = document.querySelector(
    "ytd-watch-metadata #expand, ytd-text-inline-expander #expand, tp-yt-paper-button#expand"
  );
  if (expandBtn && expandBtn.getClientRects().length > 0) {
    expandBtn.click();
    await sleep(400);
  }

  let btn = findTranscriptButton();
  if (!btn) {
    // Try opening the "More actions" menu, then look again.
    const moreBtn = document.querySelector(
      "ytd-watch-metadata #top-row ytd-menu-renderer #button-shape button, ytd-menu-renderer #button-shape button"
    );
    if (moreBtn) {
      moreBtn.click();
      await sleep(400);
      btn = findTranscriptButton();
    }
  }

  const injectedOK = document.documentElement.dataset.ecInjected === "1";
  const netInfo = () =>
    lastTranscriptNet
      ? `net=${lastTranscriptNet.status || "?"}/${lastTranscriptNet.len || 0}${
          lastTranscriptNet.ok ? " parsed" : " unparsed"
        }`
      : "net=none";
  const diagnostics = (clickedLabel) => {
    const panels = transcriptPanelCandidates();
    const panelVis = panels.length
      ? panels.map((p) => p.getAttribute("visibility") || "no-attr").join("|")
      : "missing";
    return [
      `injected=${injectedOK ? "yes" : "no"}`,
      `segments=${document.querySelectorAll("ytd-transcript-segment-renderer").length}`,
      `panel=${panelVis}`,
      netInfo(),
      `clicked=${clickedLabel || "none"}`,
    ].join(", ");
  };

  if (!btn) {
    throw new Error(
      "the transcript panel button was not found (" + diagnostics("") + ")."
    );
  }

  const label = (btn.getAttribute("aria-label") || btn.textContent || btn.tagName)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);

  // 3) Click; YouTube fetches the transcript from youtubei/v1/get_panel.
  const captured = waitForCapturedTranscript(12000);
  realClick(btn);

  text = await captured;
  if (!text && lastCapturedText && Date.now() - lastCapturedAt < 20000) {
    text = lastCapturedText;
  }
  if (text) {
    closeTranscriptPanel();
    return text;
  }

  // 4) Poll rendered content (the panel may finish rendering after the request).
  for (let i = 0; i < 20; i++) {
    await sleep(400);
    text = transcriptTextFromSegments() || readAnyPanelText();
    if (text) {
      closeTranscriptPanel();
      return text;
    }
  }

  closeTranscriptPanel();
  const hint = injectedOK
    ? ""
    : " The page needs a fresh load: close this YouTube tab, reopen the video, and retry.";
  throw new Error(
    "the transcript panel did not load (" + diagnostics(label) + ")." + hint
  );
}

async function extractTranscriptFromPage(videoId) {
  const cached = readCachedTranscript(videoId);
  if (cached) return cached;

  // If the user already opened the transcript panel manually, read it now.
  const visiblePanelText = transcriptTextFromSegments() || readAnyPanelText();
  if (visiblePanelText) {
    writeCachedTranscript(videoId, visiblePanelText);
    return visiblePanelText;
  }

  let tracks = await getCaptionsFromPageContext();
  if (!tracks || tracks.length === 0) {
    tracks = await getCaptionsFromWatchPage(videoId);
  }

  // Direct caption files are usually empty now (YouTube requires a proof
  // token), but the English tracks are cheap to try once.
  const ordered = [
    ...(tracks || []).filter((t) => String(t.languageCode || "").startsWith("en")),
    ...(tracks || []).filter((t) => !String(t.languageCode || "").startsWith("en")),
  ].slice(0, 3);

  for (const track of ordered) {
    if (!track.baseUrl) continue;
    for (const url of captionUrls(track.baseUrl).slice(0, 2)) {
      try {
        const res = await fetch(url, { credentials: "include" });
        if (!res.ok) continue;
        const text = parseCaptionBody(await res.text());
        if (text) {
          writeCachedTranscript(videoId, text);
          return text;
        }
      } catch {}
    }
  }

  // Primary path: click "Show transcript" and capture YouTube's own
  // youtubei/v1/get_panel response (or read the rendered panel).
  try {
    const text = await getTranscriptFromPanel();
    writeCachedTranscript(videoId, text);
    return text;
  } catch (panelErr) {
    const reason =
      panelErr && panelErr.message ? panelErr.message : String(panelErr);
    throw new Error(
      reason +
        " Manual fix: under the video click '...more', click 'Show transcript', wait until the text appears, then click Generate Quiz again."
    );
  }
}

button.onclick = async () => {
  const resetButton = () => {
    button.innerText = "Generate Quiz";
    button.style.opacity = "1";
    button.disabled = false;
  };

  button.disabled = true;
  button.style.opacity = "0.8";
  lastCapturedText = "";
  lastCapturedAt = 0;
  lastTranscriptNet = null;

  if (!chrome.runtime?.id) {
    console.error("Extension context invalidated. Please refresh the page manually.");
    alert("The EduCraft extension was updated or reloaded in the background. Please refresh this YouTube page manually to continue generating quizzes.");
    resetButton();
    return;
  }

  const videoId = getVideoId(window.location.href);
  if (!videoId) {
    alert("Open a YouTube video page to generate a quiz.");
    resetButton();
    return;
  }

  let transcript;
  try {
    button.innerText = "Extracting transcript...";
    transcript = await extractTranscriptFromPage(videoId);
  } catch (err) {
    console.error("Transcript extraction failed:", err);
    alert("Could not extract transcript: " + (err && err.message ? err.message : err));
    resetButton();
    return;
  }

  button.innerText = "Generating AI Quiz...";

  try {
    chrome.runtime.sendMessage(
      { type: "GET_QUESTIONS", text: transcript },
      (response) => {
        resetButton();

        if (chrome.runtime.lastError) {
          console.error("Runtime error:", chrome.runtime.lastError.message);
          alert("Extension reloaded. Please refresh the page.");
          return;
        }

        if (!response) {
          alert("No response from extension. Please refresh the page and try again.");
          return;
        }

        if (response.error) {
          alert(response.error);
          return;
        }

        try {
          let questions =
            typeof response.questions === "string"
              ? JSON.parse(response.questions)
              : response.questions;

          if (questions && questions.questions) {
            questions = questions.questions;
          }

          createQuizPanel(questions);
        } catch (err) {
          console.error("Parse Error:", err);
          alert("Failed to parse questions.");
        }
      }
    );
  } catch (err) {
    console.error("SendMessage failed:", err);
    alert("Extension crashed. Please refresh.");
    resetButton();
  }
};

let lastUrl = location.href;

new MutationObserver(() => {
  const currentUrl = location.href;
  if (currentUrl !== lastUrl) {
    lastUrl = currentUrl;
    console.log("YouTube navigation detected. Resetting quiz button state quietly.");

    // Remove any currently open quiz panels to prevent overlap on the new video
    const openPanel = document.getElementById("closeQuiz");
    if (openPanel) {
      openPanel.click();
    }
  }
}).observe(document, { subtree: true, childList: true });
