// Small "how it works" scenes: the showcase terminal and the four step cards.
// Each scene's markup is its finished state, which is what no-JS and
// reduced-motion visitors see. With motion on, a scene is reset to its start
// state up front, then plays forward once when it comes into view, and plays
// again on hover. The Define flow loops while it is on screen.
// Timelines only flip data attributes; CSS transitions and keyframes do the
// motion, so a replay or an interruption just retargets.

type Step = [at: number, run: () => void];
type Scene = {
  reset: () => void;
  steps: Step[];
  loop?: number;
  /** Wire up clicks; call cancel() to stop the autoplay timeline. */
  bind?: (cancel: () => void) => void;
};

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const START_DELAY = 450; // let the card's entrance land first

// A gradient beam flashes down a flow connector, top to bottom.
const pulse = (line?: HTMLElement) =>
  line?.animate(
    // With a 200%-tall gradient, 150% puts the streak above the line and
    // -50% below it, so this runs top to bottom.
    [
      { backgroundPosition: "0 150%", opacity: 1 },
      { backgroundPosition: "0 -50%", opacity: 1 },
    ],
    { duration: 520, easing: "cubic-bezier(0.77, 0, 0.175, 1)", pseudoElement: "::after" },
  );

const rowsOf = (el: Element) => [...el.querySelectorAll<HTMLElement>(".srow")];
const set = (el: HTMLElement | undefined, state: string, running = false) => {
  if (!el) return;
  el.dataset.state = state;
  el.toggleAttribute("data-running", running);
};

const scenes: Record<string, (el: HTMLElement) => Scene> = {
  // Activity log: each step runs (spinner + shimmer), then checks off.
  terminal(el) {
    const [, brief, model, build] = rowsOf(el);
    return {
      reset: () => [brief, model, build].forEach((r) => set(r, "pending")),
      steps: [
        [0, () => set(brief, "active", true)],
        [900, () => (set(brief, "done"), set(model, "active", true))],
        [1800, () => (set(model, "done"), set(build, "active", true))],
        [2500, () => set(build, "active")],
      ],
    };
  },
  // A slot gets picked on the calendar card.
  discover(el) {
    return {
      reset: () => (el.dataset.phase = "start"),
      steps: [[350, () => (el.dataset.phase = "done")]],
    };
  },
  // Decision loop: the event moves from ingest to the agent to a person.
  define(el) {
    const chips = [...el.querySelectorAll<HTMLElement>(".chip")];
    const lines = [...el.querySelectorAll<HTMLElement>(".flow__line")];
    const select = (i: number) => chips.forEach((c, j) => (c.dataset.state = i === j ? "selected" : "default"));
    return {
      reset: () => select(0),
      steps: [
        [0, () => select(0)],
        [520, () => pulse(lines[0])],
        [960, () => select(1)],
        [1920, () => pulse(lines[1])],
        [2360, () => select(2)],
      ],
      loop: 3500,
    };
  },
  // Checkpoints: checks run, then pass. Merge and Preview run their own
  // status in the same badge when clicked.
  build(el) {
    const slots = [...el.querySelectorAll<HTMLElement>(".checks [data-slot]")];
    let on = slots.findIndex((s) => s.hasAttribute("data-on"));
    const say = (text: string, phase: "running" | "done") => {
      el.dataset.phase = phase;
      if (slots[on].textContent === text) return;
      const cur = slots[on];
      const next = slots[1 - on];
      next.textContent = text;
      cur.removeAttribute("data-on");
      cur.dataset.out = "";
      window.setTimeout(() => cur.removeAttribute("data-out"), 300);
      next.dataset.on = "";
      on = 1 - on;
    };
    const text = document.documentElement.lang === "vi" ? SCENE_TEXT.vi : SCENE_TEXT.en;
    const actions: Record<string, [string, string]> = { merge: text.merge, preview: text.preview };
    return {
      reset: () => say(text.running, "running"),
      steps: [[1500, () => say(text.passed, "done")]],
      bind(cancel) {
        let timer = 0;
        el.querySelectorAll<HTMLElement>(".pr__btns .btn").forEach((btn) => {
          const action = actions[btn.dataset.action ?? ""];
          if (!action) return;
          btn.addEventListener("click", () => {
            cancel();
            clearTimeout(timer);
            say(action[0], "running");
            timer = window.setTimeout(() => say(action[1], "done"), 1400);
          });
        });
      },
    };
  },
  // Deploy log: tests run and pass, then the release goes live.
  deploy(el) {
    const [tests, live] = rowsOf(el);
    return {
      reset: () => (set(tests, "pending"), set(live, "pending")),
      steps: [
        [0, () => set(tests, "active", true)],
        [1100, () => (set(tests, "done"), set(live, "active"))],
      ],
    };
  },
};

// Status text in the How it works scenes, per page language.
const SCENE_TEXT = {
  en: {
    running: "Running checks",
    passed: "All checks passed",
    merge: ["Merging into main…", "Merged into main"] as [string, string],
    preview: ["Deploying preview…", "Preview is live"] as [string, string],
  },
  vi: {
    running: "Đang kiểm tra",
    passed: "Đã qua mọi kiểm tra",
    merge: ["Đang merge vào main…", "Đã merge vào main"] as [string, string],
    preview: ["Đang deploy bản xem trước…", "Bản xem trước đã chạy"] as [string, string],
  },
};

function mount(el: HTMLElement, scene: Scene) {
  let timers: number[] = [];
  let playing = false;
  let visible = false;
  const stop = () => (timers.forEach(clearTimeout), (timers = []), (playing = false));
  const play = (delay: number) => {
    stop();
    playing = true;
    const end = Math.max(...scene.steps.map(([at]) => at));
    // Reset when the run starts, so a loop holds its last state until then.
    timers.push(window.setTimeout(scene.reset, delay));
    for (const [at, run] of scene.steps) timers.push(window.setTimeout(run, delay + at));
    timers.push(
      window.setTimeout(() => {
        playing = false;
        if (scene.loop && visible) play(scene.loop - end);
      }, delay + end + 1),
    );
  };

  scene.reset();
  let played = false;
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      el.toggleAttribute("data-visible", visible);
      if (visible && (!played || (scene.loop && !playing))) play(played ? 0 : START_DELAY);
      if (visible) played = true;
      if (!visible && scene.loop) stop();
    },
    { threshold: 0.6 },
  ).observe(el);

  if (scene.bind) scene.bind(() => ((played = true), stop()));

  // Replay on hover, for mouse users, once the last run has finished.
  // Scenes you can click don't replay: your click owns the state.
  if (!scene.loop && !scene.bind) {
    const card = el.closest(".nest, .showcase") ?? el;
    card.addEventListener("pointerenter", (e) => {
      if ((e as PointerEvent).pointerType === "mouse" && !playing && played) play(150);
    });
  }
}

if (!reduce.matches) {
  document.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => {
    const make = scenes[el.dataset.scene ?? ""];
    if (make) {
      el.dataset.sceneLive = "";
      mount(el, make(el));
    }
  });
}
