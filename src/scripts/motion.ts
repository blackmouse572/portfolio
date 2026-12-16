// Section entrances: reveal [data-reveal] elements once, as they scroll in.
// Elements that arrive in the same frame form one group and overlap in a
// wave: the gaps shrink as the group goes on, and the whole group starts
// within ~300ms so nothing the reader reaches for is held back.

const STEPS = [0, 100, 180, 240, 285, 315];
const delayFor = (i: number) => STEPS[Math.min(i, STEPS.length - 1)] + Math.max(0, i - STEPS.length + 1) * 15;

const root = document.documentElement;
const items = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];

const show = (el: HTMLElement, mode: "animate" | "instant", delay = 0) => {
  if (mode === "animate" && !el.style.getPropertyValue("--reveal-delay")) {
    el.style.setProperty("--reveal-delay", `${delay}ms`);
  }
  el.dataset.in = mode;
  // Drop the finished animation so it leaves no transform or stacking
  // context behind (the ASCII spotlight and popovers sit inside these).
  if (mode === "animate") {
    el.addEventListener("animationend", (e) => e.target === el && (el.dataset.in = "done"), { once: false });
  }
};

if (!root.hasAttribute("data-motion") || !("IntersectionObserver" in window)) {
  root.removeAttribute("data-motion");
} else {
  const io = new IntersectionObserver(
    (entries) => {
      const arriving: HTMLElement[] = [];
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) arriving.push(el);
        // Already scrolled past (reload mid-page, or a jump to #start):
        // show it as it is instead of animating something off screen.
        else if (e.boundingClientRect.bottom < 0) show(el, "instant");
        else continue;
        io.unobserve(el);
      }
      arriving
        .toSorted((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
        .forEach((el, i) => show(el, "animate", delayFor(i)));
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  items.forEach((el) => io.observe(el));
  root.dataset.motion = "ready";
}
