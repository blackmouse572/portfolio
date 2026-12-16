// Nav: hide while the reader scrolls down, bring it back as soon as they
// scroll up (or reach the top, or tab into it). A small dead zone keeps
// trackpad jitter from flickering it.

const header = document.querySelector<HTMLElement>(".site-header");
if (header) {
  const DEAD_ZONE = 8;
  const SHOW_ABOVE = 120; // always visible near the top of the page
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const delta = y - lastY;
    if (y < SHOW_ABOVE || header.contains(document.activeElement)) {
      header.removeAttribute("data-hidden");
    } else if (delta > DEAD_ZONE) {
      header.dataset.hidden = "";
    } else if (delta < -DEAD_ZONE) {
      header.removeAttribute("data-hidden");
    } else {
      return; // inside the dead zone: keep measuring from the same point
    }
    lastY = y;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  header.addEventListener("focusin", () => header.removeAttribute("data-hidden"));
}
