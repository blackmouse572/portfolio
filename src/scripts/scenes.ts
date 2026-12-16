// Small "how it works" scenes: the showcase terminal and the four step cards.
// Each scene's markup is its finished state, which is what no-JS and
// reduced-motion visitors see. With motion on, a scene is reset to its start
// state up front, then plays forward once when it comes into view, and plays
// again on hover. The Define flow loops while it is on screen.
// Timelines only flip data attributes; CSS transitions and keyframes do the
// motion, so a replay or an interruption just retargets.

type Step = [at: number, run: () => void];
type Scene = { reset: () => void; steps: Step[]; loop?: number };

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const START_DELAY = 450; // let the card's entrance land first

// A dot travels down a flow link.
const pulse = (line?: HTMLElement) =>
  line?.animate(
    [
      { transform: "translateY(-4px)", opacity: 0 },
      { opacity: 1, offset: 0.3 },
      { transform: "translateY(14px)", opacity: 0 },
    ],
    { duration: 320, easing: "cubic-bezier(0.77, 0, 0.175, 1)", pseudoElement: "::after" },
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
        [700, () => pulse(lines[0])],
        [960, () => select(1)],
        [2100, () => pulse(lines[1])],
        [2360, () => select(2)],
      ],
      loop: 3500,
    };
  },
  // Checkpoints: checks run, then pass.
  build(el) {
    return {
      reset: () => (el.dataset.phase = "running"),
      steps: [[1500, () => (el.dataset.phase = "done")]],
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

  // Replay on hover, for mouse users, once the last run has finished.
  if (!scene.loop) {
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
