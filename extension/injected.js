// Runs in the page's MAIN world on youtube.com.
// Captures YouTube's own transcript/caption network responses (the same data
// the "Show transcript" panel displays) and forwards them to content.js.
(() => {
  try {
    document.documentElement.dataset.ecInjected = "1";
  } catch {
    /* ignore */
  }

  const isTranscriptUrl = (url) =>
    typeof url === "string" &&
    (url.includes("/youtubei/v1/get_transcript") || url.includes("/api/timedtext"));

  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  const parseCaptionBody = (rawText) => {
    const trimmed = (rawText || "").trim();
    if (!trimmed) return "";

    if (trimmed.startsWith("{")) {
      try {
        const data = JSON.parse(trimmed);
        const events = data.events || [];
        const text = clean(
          events
            .flatMap((ev) => (ev.segs || []).map((s) => (s.utf8 || "").trim()))
            .filter(Boolean)
            .join(" ")
        );
        if (text) return text;
      } catch {
        /* ignore */
      }
    }

    try {
      const doc = new DOMParser().parseFromString(trimmed, "text/xml");
      const nodes = Array.from(doc.querySelectorAll("text, p"));
      const text = clean(
        nodes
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

  const extractFromTranscriptResponse = (rawText) => {
    try {
      const data = JSON.parse(rawText);
      const actions = data.actions || [];
      for (const action of actions) {
        const panel =
          action &&
          action.updateEngagementPanelAction &&
          action.updateEngagementPanelAction.content &&
          action.updateEngagementPanelAction.content.transcriptRenderer;
        const segments =
          panel &&
          panel.content &&
          panel.content.transcriptSearchPanelRenderer &&
          panel.content.transcriptSearchPanelRenderer.body &&
          panel.content.transcriptSearchPanelRenderer.body.transcriptSegmentListRenderer &&
          panel.content.transcriptSearchPanelRenderer.body.transcriptSegmentListRenderer
            .initialSegments;

        if (Array.isArray(segments) && segments.length > 0) {
          const text = clean(
            segments
              .map((segment) => {
                const renderer = segment && segment.transcriptSegmentRenderer;
                const runs =
                  (renderer && renderer.snippet && renderer.snippet.runs) || [];
                return runs.map((run) => (run && run.text) || "").join("");
              })
              .map((part) => part.trim())
              .filter(Boolean)
              .join(" ")
          );
          if (text) return text;
        }
      }
    } catch {
      /* ignore */
    }
    return "";
  };

  const handle = (url, rawText) => {
    if (!isTranscriptUrl(url) || !rawText) return;
    const text = url.includes("/api/timedtext")
      ? parseCaptionBody(rawText)
      : extractFromTranscriptResponse(rawText) || parseCaptionBody(rawText);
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
                .then((text) => handle(url, text))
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
          handle(xhr.responseURL, xhr.responseText);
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
