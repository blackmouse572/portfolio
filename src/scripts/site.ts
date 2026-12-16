// Small page behaviours: theme toggle, ASCII spotlight, copy email, and the
// case study's "On this page" highlight.

// Theme toggle: the new theme dissolves in as square pixels spreading out from
// the toggle. The mask is a tiny canvas, one canvas pixel per on-screen cell,
// scaled up without smoothing; each step reveals the cells whose (jittered)
// distance from the toggle is under a growing radius. Stepped on purpose: it
// should read as pixels, not as a smooth wipe.
function pixelDissolve(x: number, y: number, apply: () => void) {
  const root = document.documentElement;
  const CELL = 28;
  const STEPS = 11;
  const STEP_MS = 45;
  const cols = Math.ceil(innerWidth / CELL);
  const rows = Math.ceil(innerHeight / CELL);
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d");
  if (!ctx) return apply();

  const cx = x / CELL;
  const cy = y / CELL;
  const far = Math.hypot(Math.max(cx, cols - cx), Math.max(cy, rows - cy));
  // Each cell's turn: its distance from the toggle, roughened so the edge
  // breaks up into pixels instead of a clean circle.
  const order = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++)
      order[j * cols + i] = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / far + (Math.random() - 0.5) * 0.35;

  const frame = (t: number) => {
    ctx.clearRect(0, 0, cols, rows);
    ctx.fillStyle = "#000";
    const edge = -0.2 + t * 1.4;
    for (let k = 0; k < order.length; k++) if (order[k] <= edge) ctx.fillRect(k % cols, (k / cols) | 0, 1, 1);
    root.style.setProperty("--vt-mask", `url(${canvas.toDataURL()})`);
  };

  frame(0);
  const vt = document.startViewTransition(apply);
  let done = false;
  vt.ready.then(() => {
    let step = 0;
    // Hold the transition open until the last step has shown, then end it.
    const hold = root.animate({ opacity: [1, 1] }, { duration: 10_000, pseudoElement: "::view-transition-new(root)" });
    const tick = () => {
      if (done) return;
      step++;
      frame(step / STEPS);
      if (step < STEPS) setTimeout(tick, STEP_MS);
      else setTimeout(() => hold.finish(), STEP_MS);
    };
    setTimeout(tick, STEP_MS);
  });
  vt.finished.finally(() => {
    done = true;
    root.style.removeProperty("--vt-mask");
  });
}

// Theme toggle
document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      localStorage.setItem("theme", next);
    };
    // The new theme dissolves in from the toggle. It's a rare,
    // deliberate action, so it gets a moment; reduced motion just switches.
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) return apply();
    const r = btn.getBoundingClientRect();
    pixelDissolve(r.left + r.width / 2, r.top + r.height / 2, apply);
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
      if (label) label.textContent = btn.dataset.copiedLabel || "Copied";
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
