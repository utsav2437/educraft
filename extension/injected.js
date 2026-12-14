// Runs in the page's MAIN world on youtube.com.
// Captures YouTube's own transcript/caption network responses and forwards the
// extracted text to content.js.
//
// Modern YouTube (2026) loads the transcript panel through
//   /youtubei/v1/get_panel
// Older versions use /youtubei/v1/get_transcript and /api/timedtext.
(() => {
  const markInjected = () => {
    try {
      const el = document.documentElement || document.body;
      if (el) el.dataset.ecInjected = "1";
    } catch {
      /* ignore */
    }
  };
  markInjected();
  document.addEventListener("DOMContentLoaded", markInjected, { once: true });

  const isTranscriptUrl = (url) =>
    typeof url === "string" &&
    (url.includes("/youtubei/v1/get_panel") ||
      url.includes("/youtubei/v1/get_transcript") ||
      url.includes("/api/timedtext"));

  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  const parseCaptionBody = (rawText) => {
    const trimmed = (rawText || "").trim();
    if (!trimmed) return "";

    if (trimmed.startsWith("{")) {
      try {
        const data = JSON.parse(trimmed);
        const text = clean(
          (data.events || [])
            .flatMap((ev) => (ev.segs || []).map((s) => (s.utf8 || "").trim()))
            .filter(Boolean)
            .join(" ")
        );
        if (text) return text;
      } catch {
        /* ignore */
      }
    }

    if (trimmed.startsWith("WEBVTT") || trimmed.includes("-->")) {
      const out = [];
      for (const line of trimmed.split(/\r?\n/)) {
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
      const text = clean(out.join(" "));
      if (text) return text;
    }

    try {
      const doc = new DOMParser().parseFromString(trimmed, "text/xml");
      const text = clean(
        Array.from(doc.querySelectorAll("text, p"))
          .map((n) => (n.textContent || "").trim())
          .filter(Boolean)
          .join(" ")
      );
      if (text) return text;
    } catch {
      /* ignore */
    }

    return "";
  };

  // Walks any InnerTube JSON shape and collects transcript lines.
  // - Modern panel: transcriptSegmentViewModel.simpleText
  // - Old panel:    transcriptSegmentRenderer.snippet.runs[].text
  const textFromJsonTree = (data) => {
    const parts = [];
    const seen = new Set();

    const walk = (node) => {
      if (!node || typeof node !== "object" || seen.has(node)) return;
      seen.add(node);

      if (Array.isArray(node)) {
        node.forEach(walk);
        return;
      }

      const modern = node.transcriptSegmentViewModel;
      if (modern && typeof modern.simpleText === "string" && modern.simpleText.trim()) {
        parts.push(modern.simpleText.trim());
      }

      const old = node.transcriptSegmentRenderer;
      if (old) {
        const snippet = old.snippet || {};
        const runs = snippet.runs || [];
        const text = runs.length
          ? runs.map((run) => (run && run.text) || "").join("")
          : snippet.simpleText || "";
        if (text.trim()) parts.push(text.trim());
      }

      for (const key of Object.keys(node)) {
        if (key === "transcriptSegmentViewModel" || key === "transcriptSegmentRenderer") {
          continue;
        }
        walk(node[key]);
      }
    };

    walk(data);
    return clean(parts.join(" "));
  };

  const parseAnyJson = (rawText) => {
    try {
      return textFromJsonTree(JSON.parse(rawText));
    } catch {
      return "";
    }
  };

  const postDebug = (url, status, rawText, ok) => {
    try {
      window.postMessage(
        {
          type: "EC_TRANSCRIPT_DEBUG",
          url: url.slice(0, 120),
          status,
          len: (rawText || "").length,
          ok,
          head: ok ? "" : (rawText || "").slice(0, 100),
        },
        "*"
      );
    } catch {
      /* ignore */
    }
  };

  const handle = (url, rawText, status) => {
    if (!isTranscriptUrl(url) || !rawText) return;

    let text = "";
    if (url.includes("/api/timedtext")) {
      text = parseCaptionBody(rawText);
    } else {
      text = parseAnyJson(rawText) || parseCaptionBody(rawText);
    }

    postDebug(url, status, rawText, Boolean(text));
    if (text) {
      window.postMessage({ type: "EC_TRANSCRIPT_DATA", text }, "*");
    }
  };

  const originalFetch = window.fetch;
  window.fetch = function (...args) {
    const promise = originalFetch.apply(this, args);
    try {
      const input = args[0];
      const url = typeof input === "string" ? input : (input && input.url) || "";
      if (isTranscriptUrl(url)) {
        promise
          .then((response) => {
            try {
              response
                .clone()
                .text()
                .then((text) => handle(url, text, response.status))
                .catch(() => {});
            } catch {
              /* ignore */
            }
          })
          .catch(() => {});
      }
    } catch {
      /* ignore */
    }
    return promise;
  };

  const OriginalXHR = window.XMLHttpRequest;
  function PatchedXHR() {
    const xhr = new OriginalXHR();
    xhr.addEventListener("load", () => {
      try {
        if (isTranscriptUrl(xhr.responseURL)) {
          handle(xhr.responseURL, xhr.responseText, xhr.status);
        }
      } catch {
        /* ignore */
      }
    });
    return xhr;
  }
  PatchedXHR.prototype = OriginalXHR.prototype;
  window.XMLHttpRequest = PatchedXHR;
})();
