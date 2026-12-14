// Runs in the page's MAIN world on youtube.com.
// Captures YouTube's own get_transcript responses (the same data the
// "Show transcript" panel displays) and forwards them to content.js.
(() => {
  const isTranscriptUrl = (url) =>
    typeof url === "string" && url.includes("/youtubei/v1/get_transcript");

  const extract = (rawText) => {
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
          const text = segments
            .map((segment) => {
              const renderer = segment && segment.transcriptSegmentRenderer;
              const runs =
                (renderer && renderer.snippet && renderer.snippet.runs) || [];
              return runs.map((run) => (run && run.text) || "").join("");
            })
            .map((part) => part.trim())
            .filter(Boolean)
            .join(" ")
            .replace(/\s+/g, " ")
            .trim();

          if (text) {
            window.postMessage({ type: "EC_TRANSCRIPT_DATA", text }, "*");
          }
          return;
        }
      }
    } catch {
      /* ignore malformed responses */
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
                .then(extract)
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
          extract(xhr.responseText);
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
