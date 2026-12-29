(() => {
  const button = document.getElementById("themeToggle");
  if (!button) return;
  const root = document.documentElement;
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  let hasPreference = false;
  try { hasPreference = ["light", "dark"].includes(localStorage.getItem("theme")); } catch {}

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  }

  applyTheme(root.dataset.theme || (systemTheme.matches ? "dark" : "light"));
  button.hidden = false;
  button.addEventListener("click", () => {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    hasPreference = true;
    applyTheme(theme);
    try { localStorage.setItem("theme", theme); } catch {}
  });
  systemTheme.addEventListener("change", (event) => {
    if (!hasPreference) applyTheme(event.matches ? "dark" : "light");
  });
})();

(() => {
  const video = document.querySelector(".project-cover");
  const button = document.querySelector(".video-toggle");
  if (!video || !button) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let inView = false;
  let autoplay = !reducedMotion.matches;

  function playPreview() {
    if (!video.hasAttribute("src")) video.src = video.dataset.src;
    video.play().catch(() => {
      // A browser can block autoplay. Keep the manual play action available.
      if (video.error) button.hidden = true;
    });
  }

  function updateButton() {
    button.classList.toggle("playing", !video.paused);
    const action = video.ended ? "Replay" : video.paused ? "Play" : "Pause";
    button.setAttribute("aria-label", action + " project preview");
  }

  button.hidden = false;
  button.addEventListener("click", () => {
    autoplay = video.paused && !reducedMotion.matches;
    if (video.paused) playPreview();
    else video.pause();
  });
  video.addEventListener("play", updateButton);
  video.addEventListener("pause", updateButton);
  video.addEventListener("ended", () => {
    autoplay = false;
    updateButton();
  });

  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.6;
    if (!inView) video.pause();
    else if (autoplay) playPreview();
  }, { threshold: 0.6 });
  observer.observe(video);
  reducedMotion.addEventListener("change", ({ matches }) => {
    autoplay = !matches && !video.ended;
    if (matches) video.pause();
    else if (inView && autoplay) playPreview();
  });
})();
