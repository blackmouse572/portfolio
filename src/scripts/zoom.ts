// Click (or Enter/Space) on a case-study image to zoom it. The zoomed copy
// grows out of the image's own spot on the page (FLIP: place it at its final
// size, then animate from the original rect) and goes back there on close.
// Closes on Esc, a click anywhere, scrolling or resizing. Reduced motion: a
// plain fade.

const SELECTOR = ".prose img.fig__img, .cs-hero .pcov img";
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"; // Emil's drawer curve: fast out, soft landing
const OPEN_MS = 380;
const CLOSE_MS = 280;
const MARGIN = 32;

const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function captionFor(img: HTMLImageElement) {
  const fig = img.closest("figure");
  const text = fig?.querySelector(".fig__text")?.textContent?.trim();
  const num = fig?.querySelector(".fig__num")?.textContent?.trim();
  if (text) return { num: num ?? "", text };
  const hero = img.closest(".cs-hero") && img.closest("section")?.querySelector(".cs-caption span");
  return hero ? { num: "", text: hero.textContent?.trim() ?? "" } : null;
}

// Where the zoomed image ends up: as large as fits, never past its own pixels.
function targetRect(img: HTMLImageElement, captionSpace: number) {
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;
  const maxW = innerWidth - MARGIN * 2;
  const maxH = innerHeight - MARGIN * 2 - captionSpace;
  const scale = Math.min(maxW / nw, maxH / nh, Math.max(1, img.getBoundingClientRect().width / nw));
  const w = nw * Math.max(scale, 0);
  const h = nh * Math.max(scale, 0);
  return { left: (innerWidth - w) / 2, top: (innerHeight - captionSpace - h) / 2, width: w, height: h };
}

function open(img: HTMLImageElement) {
  if (!img.complete || !img.naturalWidth) return; // not loaded (or broken): nothing to zoom
  const cap = captionFor(img);
  const to = targetRect(img, cap?.text ? 56 : 0);

  const overlay = document.createElement("div");
  overlay.className = "zoom";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", img.alt || "Image");
  overlay.tabIndex = -1;
  const backdrop = document.createElement("div");
  backdrop.className = "zoom__backdrop";
  overlay.append(backdrop);

  const clone = document.createElement("img");
  clone.className = "zoom__img";
  clone.src = img.currentSrc || img.src;
  clone.alt = img.alt;
  Object.assign(clone.style, {
    left: `${to.left}px`,
    top: `${to.top}px`,
    width: `${to.width}px`,
    height: `${to.height}px`,
  });
  overlay.append(clone);

  if (cap?.text) {
    const c = document.createElement("p");
    c.className = "zoom__cap";
    c.style.top = `${to.top + to.height + 14}px`;
    if (cap.num) {
      const n = document.createElement("span");
      n.className = "fig__num";
      n.textContent = cap.num;
      c.append(n);
    }
    const t = document.createElement("span");
    t.textContent = cap.text;
    c.append(t);
    overlay.append(c);
  }

  document.body.append(overlay);
  img.style.visibility = "hidden";
  const returnFocus = document.activeElement as HTMLElement | null;
  overlay.focus({ preventScroll: true });

  // The inverse transform that puts the full-size copy exactly over the original.
  const inverse = () => {
    const r = img.getBoundingClientRect();
    return `translate(${r.left - to.left}px, ${r.top - to.top}px) scale(${r.width / to.width}, ${r.height / to.height})`;
  };
  const still = prefersReducedMotion();
  const capEl = overlay.querySelector<HTMLElement>(".zoom__cap");
  backdrop.animate({ opacity: [0, 1] }, { duration: still ? 150 : OPEN_MS, easing: "ease", fill: "both" });
  if (still) clone.animate({ opacity: [0, 1] }, { duration: 150, easing: "ease", fill: "both" });
  else clone.animate({ transform: [inverse(), "none"] }, { duration: OPEN_MS, easing: EASE, fill: "both" });
  capEl?.animate(
    { opacity: [0, 1], transform: still ? ["none", "none"] : ["translateY(6px)", "none"] },
    { duration: 250, delay: still ? 0 : OPEN_MS * 0.6, easing: "ease-out", fill: "both" },
  );

  const startY = scrollY;
  let closing = false;
  const close = () => {
    if (closing) return;
    closing = true;
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", close);
    removeEventListener("keydown", onKey, true);
    const ms = still ? 150 : CLOSE_MS;
    // Exit the way it came in: back to its spot on the page, backdrop fading.
    backdrop.animate({ opacity: [1, 0] }, { duration: ms, easing: "ease", fill: "both" });
    capEl?.animate({ opacity: [1, 0] }, { duration: 120, easing: "ease", fill: "both" });
    const fly = still
      ? clone.animate({ opacity: [1, 0] }, { duration: ms, easing: "ease", fill: "both" })
      : clone.animate({ transform: ["none", inverse()] }, { duration: ms, easing: EASE, fill: "both" });
    fly.finished.then(() => {
      img.style.visibility = "";
      overlay.remove();
      returnFocus?.focus({ preventScroll: true });
    });
  };
  const onScroll = () => Math.abs(scrollY - startY) > 24 && close();
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " " || e.key === "Tab") {
      e.preventDefault();
      close();
    }
  };
  overlay.addEventListener("click", close);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", close);
  addEventListener("keydown", onKey, true);
}

document.querySelectorAll<HTMLImageElement>(SELECTOR).forEach((img) => {
  img.classList.add("zoomable");
  img.tabIndex = 0;
  img.setAttribute("role", "button");
  img.setAttribute("aria-label", `Zoom image${img.alt ? `: ${img.alt}` : ""}`);
  img.addEventListener("click", (e) => {
    e.preventDefault();
    open(img);
  });
  img.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open(img);
    }
  });
});

export {};
