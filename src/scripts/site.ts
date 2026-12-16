// Small page behaviours: theme toggle, ASCII spotlight, copy email, and the
// case study's "On this page" highlight.

// Theme toggle
document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      localStorage.setItem("theme", next);
    };
    // The new theme spreads out from the toggle in a circle. It's a rare,
    // deliberate action, so it gets a moment; reduced motion just switches.
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) return apply();
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: "cubic-bezier(0.77, 0, 0.175, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  });
});

// ASCII stages: a round rainbow spotlight follows the pointer (CSS reads --mx/--my).
document.addEventListener(
  "pointermove",
  (e) => {
    const target = e.target as Element | null;
    const stage = target?.closest?.('.stage[data-pattern="ascii"]');
    if (!stage) return;
    const field = stage.querySelector<HTMLElement>(":scope > .stage__ascii");
    if (!field) return;
    const r = field.getBoundingClientRect();
    field.style.setProperty("--mx", `${e.clientX - r.left}px`);
    field.style.setProperty("--my", `${e.clientY - r.top}px`);
  },
  { passive: true },
);

// Copy email
document.querySelectorAll<HTMLElement>("[data-copy-email]").forEach((btn) => {
  const label = btn.querySelector(".btn__label");
  const original = label?.textContent ?? "";
  btn.addEventListener("click", async () => {
    const email = btn.dataset.copyEmail ?? "";
    try {
      await navigator.clipboard.writeText(email);
      if (label) label.textContent = "Copied";
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    setTimeout(() => label && (label.textContent = original), 1800);
  });
});

// "On this page": mark the section in view.
const toc = document.querySelector<HTMLElement>("[data-toc]");
if (toc) {
  const links = [...toc.querySelectorAll<HTMLAnchorElement>("a.tocl")];
  const targets = links
    .map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
    .filter((el): el is HTMLElement => !!el);
  const setActive = (id: string) =>
    links.forEach((a) => (a.dataset.state = decodeURIComponent(a.hash.slice(1)) === id ? "active" : "default"));
  const onScroll = () => {
    const line = window.innerHeight * 0.35;
    let current = targets[0]?.id;
    for (const t of targets) if (t.getBoundingClientRect().top <= line) current = t.id;
    if (current) setActive(current);
  };
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
