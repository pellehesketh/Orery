// worksheet_11_notes.js
// Manages the right-hand "notes" canvas for worksheet_11

(function () {
  "use strict";

  function initNotes() {
    const rightCanvas = document.getElementById("notes-canvas");
    if (!rightCanvas) {
      console.warn("Notes canvas #notes-canvas not found.");
      return;
    }
    const ctx = rightCanvas.getContext("2d");
    if (!ctx) {
      console.warn("2D context for notes canvas not available.");
      return;
    }

    function resizeNotes() {
      const dpr = window.devicePixelRatio || 1;
      const rect = rightCanvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (rightCanvas.width !== w || rightCanvas.height !== h) {
        rightCanvas.width = w;
        rightCanvas.height = h;
        rightCanvas.style.width = rect.width + "px";
        rightCanvas.style.height = rect.height + "px";
      }
      // keep drawing in CSS pixel coordinates
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawNotes() {
      if (!rightCanvas || !ctx) return;

      // Get actual rendered width from CSS, but use canvas height attribute
      const rect = rightCanvas.getBoundingClientRect();
      const w = rect.width; // Use CSS width for wrapping
      const h = rightCanvas.height; // Use intrinsic height from HTML
      const padding = 8;
      const maxWidth = Math.max(10, w - padding * 2);
      const x = padding;
      let y = 8;

      // background (clear)
      ctx.clearRect(0, 0, rightCanvas.width, rightCanvas.height);
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, rightCanvas.width, rightCanvas.height);

      // paragraph text to wrap
      ctx.fillStyle = "#000";
      ctx.font = "11px sans-serif";
      ctx.textBaseline = "top";

      const paragraphs = [
        "Choose a filtering option that betters these minification issues without too much",
        "blurring of the texture. Explain your choice:",
        'minFilter: "linear"',
        'magFilter: "linear"',

        'magFilter: "linear",',
        'minFilter: "linear",',
        'mipmapFilter: "nearest",',
        'addressModeU: "clamp-to-edge",',
        'addressModeV: "clamp-to-edge",',
        "I chose these as they stopped flickering whilst the globe was spinning.",
        "Be aware the loading takes a while",
      ];

      const lineHeight = 15; // reduced from 18 px (CSS pixels)

      // helper to draw wrapped paragraph
      function drawWrappedText(text, px, py, maxW, lh) {
        // allow explicit newlines
        const linesIn = text.split(/\r?\n/);
        for (let li = 0; li < linesIn.length; ++li) {
          const line = linesIn[li].trim();
          if (line === "") {
            py += lh;
            continue;
          }
          const words = line.split(/\s+/);
          let cur = "";
          for (let i = 0; i < words.length; i++) {
            const test = cur ? cur + " " + words[i] : words[i];
            const m = ctx.measureText(test);
            if (m.width > maxW && cur) {
              // draw cur, start new line
              ctx.fillText(cur, px, py);
              py += lh;
              cur = words[i];
            } else {
              cur = test;
            }
          }
          if (cur) {
            ctx.fillText(cur, px, py);
            py += lh;
          }
        }
        return py;
      }

      // draw each paragraph, stop if we run out of vertical space
      for (const p of paragraphs) {
        const nextY = drawWrappedText(p, x, y, maxWidth, lineHeight);
        if (nextY + lineHeight > h - padding) {
          // truncated: optionally draw "..." or stop silently
          // ctx.fillText('...', x, rect.height - padding - lineHeight);
          break;
        }
        y = nextY + 6; // small gap between paragraphs
      }
    }

    function onResize() {
      resizeNotes();
      drawNotes();
    }

    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    // initial
    onResize();
  }

  // Initialize after DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNotes);
  } else {
    initNotes();
  }
})();
