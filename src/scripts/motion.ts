/**
 * Spatial motion engine
 * ---------------------
 * One animation loop, asleep whenever nothing moves, drives four effects:
 *
 *   weight   scrolling pushes elements; each springs back according to its weight
 *   reveal   elements below the fold rise into place the first time they are seen
 *   tilt     `[data-tilt]` cards turn towards the pointer in 3D
 *   float    `[data-float]` elements hover gently while on screen
 *
 * Each effect owns a different CSS channel, so they stack on one element: weight writes
 * `translate`, tilt writes `transform`, reveal and float are additive animations.
 * Without JavaScript nothing is hidden and nothing moves.
 */
import { CARD_SPREAD, LEVEL_AMOUNT, MAX_TILT, MOTION_TARGETS, PHYSICS } from '@config/motion';
import { getMotionLevel, onMotionChange } from '@utils/motion';

const root = document.documentElement;
const features = new Set((root.dataset.motionFeatures ?? '').split(' '));
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const lerp = (range: readonly [number, number], t: number) => range[0] + (range[1] - range[0]) * t;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

let amount = 0;

/* ---- Bodies: elements pushed around by the scroll ----------------------- */

interface Body {
  el: HTMLElement;
  give: number;
  stiffness: number;
  damping: number;
  travel: number;
  /** Drift in px and its velocity */
  x: number;
  v: number;
  /** Drift after the soft limit, as drawn */
  out: number;
  /** Position in the document, measured when the element becomes active */
  top: number;
  hidden: boolean;
  /** Neighbour above, and how close the two may get */
  above?: Body;
  room: number;
}

const bodies = new Map<Element, Body>();
const onScreen = new Set<Body>();
/** `onScreen` from top to bottom, rebuilt when it changes */
let stack: Body[] | null = null;

/** Astro leaves <script> and <style> tags between blocks: look past them. */
function previousBlock(el: Element): Element | null {
  let node = el.previousElementSibling;
  while (node?.matches('script, style, link, template')) node = node.previousElementSibling;
  return node;
}

function collectBodies() {
  const found = new Map<HTMLElement, number>();
  for (const [selector, weight] of MOTION_TARGETS) {
    document.querySelectorAll<HTMLElement>(selector).forEach((el, index) => {
      if (found.has(el) || el.closest('[data-still], dialog')) return;
      const own = Number.parseFloat(el.dataset.weight ?? '');
      const spread = el.matches('[data-tilt]') ? (((index * 0.618) % 1) - 0.5) * CARD_SPREAD : 0;
      found.set(el, clamp(Number.isNaN(own) ? weight + spread : own, 0, 1));
    });
  }
  // Document order, so that a neighbour above is always known first
  const ordered = [...found].sort(([a], [b]) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  );
  for (const [el, weight] of ordered) {
    // The outermost target carries its children along
    let parent = el.parentElement;
    while (parent && !found.has(parent)) parent = parent.parentElement;
    if (parent) continue;
    const before = previousBlock(el);
    const stiffness = lerp(PHYSICS.stiffness, weight);
    bodies.set(el, {
      el,
      give: lerp(PHYSICS.give, weight),
      stiffness,
      damping: 2 * Math.sqrt(stiffness) * lerp(PHYSICS.damping, weight),
      travel: lerp(PHYSICS.travel, weight),
      x: 0,
      v: 0,
      out: 0,
      top: 0,
      hidden: false,
      above: before ? bodies.get(before) : undefined,
      room: Infinity,
    });
  }
}

function stepBody(body: Body, scrolled: number, viewport: number, dt: number) {
  if (scrolled) {
    // Elements entering the screen lag more than those leaving it: gaps open up
    // like an accordion in the direction of travel and never collapse.
    const place = clamp((body.top - scrollY) / viewport, 0, 1);
    const entering = scrolled > 0 ? place : 1 - place;
    body.x += scrolled * body.give * (0.5 + entering);
  }
  body.v += (-body.stiffness * body.x - body.damping * body.v) * dt;
  body.x += body.v * dt;

  if (!scrolled && Math.abs(body.x) < 0.08 && Math.abs(body.v) < 2) body.x = body.v = 0;
  body.out = Math.tanh(body.x / body.travel) * body.travel * amount;
}

/** Bodies never overlap: one that runs into its neighbour pushes it along. */
function drawBody(body: Body): boolean {
  if (body.above && onScreen.has(body.above)) {
    body.out = Math.max(body.out, body.above.out - body.room);
  }
  const moving = body.x !== 0 || body.v !== 0 || body.out !== 0;
  body.el.style.willChange = moving ? 'translate' : '';
  body.el.style.translate = moving ? `0 ${body.out.toFixed(2)}px` : '';
  return moving;
}

/** Layout offsets ignore transforms, so this is right even while things move. */
function measureRoom(body: Body) {
  const above = body.above?.el;
  if (!above) return;
  const gap = body.el.offsetTop - (above.offsetTop + above.offsetHeight);
  // Side by side in a grid: they cannot collide
  body.room = gap < 0 ? Infinity : gap * 0.6;
}

/* ---- Tilt: cards that turn towards the pointer -------------------------- */

interface Tilt {
  el: HTMLElement;
  body?: Body;
  max: number;
  /** Pointer position over the card, -1 to 1 on both axes */
  px: number;
  py: number;
  over: boolean;
  /** Springs: [value, velocity] for pitch, yaw and lift */
  pitch: [number, number];
  yaw: [number, number];
  lift: [number, number];
}

const tilts = new Map<HTMLElement, Tilt>();
const liveTilts = new Set<Tilt>();

function collectTilts() {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    if (el.closest('[data-still]')) return;
    let node: Element | null = el;
    while (node && !bodies.has(node)) node = node.parentElement;
    const own = Number.parseFloat(el.dataset.tilt ?? '');
    tilts.set(el, {
      el,
      body: node ? bodies.get(node) : undefined,
      // The edge of a wide panel travels further per degree, so it turns less
      max: Number.isNaN(own) ? clamp(2600 / Math.max(1, el.offsetWidth), 1.6, MAX_TILT) : own,
      px: 0,
      py: 0,
      over: false,
      pitch: [0, 0],
      yaw: [0, 0],
      lift: [0, 0],
    });
  });
}

function spring(state: [number, number], target: number, dt: number): number {
  state[1] += (170 * (target - state[0]) - 17 * state[1]) * dt;
  state[0] += state[1] * dt;
  return state[0];
}

function stepTilt(tilt: Tilt, dt: number): boolean {
  const { el, over } = tilt;
  const max = tilt.max * amount;
  // Cards also lean into the scroll that is pushing them
  const lean = tilt.body ? clamp(tilt.body.out * 0.16, -5, 5) * Math.min(1, tilt.max / 5) : 0;
  const pitch = spring(tilt.pitch, (over ? -tilt.py * max : 0) - lean, dt);
  const yaw = spring(tilt.yaw, over ? tilt.px * max : 0, dt);
  const lift = spring(tilt.lift, over ? 1 : 0, dt);

  const moving =
    over ||
    lean !== 0 ||
    [tilt.pitch, tilt.yaw, tilt.lift].some(([x, v]) => Math.abs(x) > 0.01 || Math.abs(v) > 0.05);
  if (!moving) {
    tilt.pitch = [0, 0];
    tilt.yaw = [0, 0];
    tilt.lift = [0, 0];
    el.style.transform = '';
    el.style.removeProperty('--glare');
    return false;
  }
  el.style.transform = `perspective(1000px) rotateX(${pitch.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) translateZ(${(lift * 14 * amount).toFixed(2)}px)`;
  el.style.setProperty('--glare', clamp(lift, 0, 1).toFixed(3));
  return true;
}

let hovered: Tilt | undefined;

function onPointerMove(event: PointerEvent) {
  if (event.pointerType === 'touch' || !(event.target instanceof Element)) return;
  // `[data-tilt-zone]` lets a panel follow the pointer from anywhere in its section
  const el =
    event.target.closest<HTMLElement>('[data-tilt]') ??
    event.target.closest('[data-tilt-zone]')?.querySelector<HTMLElement>('[data-tilt]');
  const next = amount && el ? tilts.get(el) : undefined;
  if (hovered && hovered !== next) hovered.over = false;
  hovered = next;
  if (!next) return;

  const rect = next.el.getBoundingClientRect();
  next.px = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
  next.py = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
  next.over = true;
  next.el.style.setProperty('--glare-x', `${((next.px + 1) * 50).toFixed(1)}%`);
  next.el.style.setProperty('--glare-y', `${((next.py + 1) * 50).toFixed(1)}%`);
  liveTilts.add(next);
  wake();
}

function releaseTilt() {
  if (hovered) hovered.over = false;
  hovered = undefined;
}

/* ---- Float: idle hovering ----------------------------------------------- */

const floats = new Map<Element, Animation>();

function startFloats() {
  if (!features.has('float') || getMotionLevel() !== 'full') return;
  document.querySelectorAll<HTMLElement>('[data-float]').forEach((el, index) => {
    if (floats.has(el) || el.closest('[data-still]')) return;
    const height = Number.parseFloat(el.dataset.float ?? '') || 6;
    // Text cards only rise and sink: even a slight turn would leave their lines crooked
    const turn = height >= 8 ? 0.35 : 0;
    const duration = 6200 + ((index * 1370) % 2600);
    const animation = el.animate(
      [
        { transform: `translateY(${-height / 2}px) rotate(${-turn}deg)` },
        { transform: `translateY(${height / 2}px) rotate(${turn}deg)` },
      ],
      {
        duration: duration / 2,
        direction: 'alternate',
        iterations: Infinity,
        easing: 'ease-in-out',
        composite: 'add',
      }
    );
    // Start mid-air and out of step with the neighbours
    animation.currentTime = ((index * 0.37) % 1) * duration;
    animation.pause();
    floats.set(el, animation);
    // Observing again reports the current visibility, which starts it
    observer.unobserve(el);
    observer.observe(el);
  });
}

function stopFloats() {
  floats.forEach((animation) => animation.cancel());
  floats.clear();
}

/* ---- Reveal ------------------------------------------------------------- */

function show(body: Body, delay: number, animate = true) {
  body.hidden = false;
  body.el.style.opacity = '';
  if (!animate || !amount) return;
  const timing = { delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' } as const;
  body.el.animate({ opacity: [0, 1] }, { ...timing, duration: 620 });
  body.el.animate(
    {
      transform: [
        `perspective(1200px) translate3d(0, ${44 * amount}px, ${-70 * amount}px) rotateX(${-9 * amount}deg)`,
        'perspective(1200px) translate3d(0, 0, 0) rotateX(0deg)',
      ],
    },
    { ...timing, duration: 900, composite: 'add' }
  );
}

function hideBelowFold() {
  if (!features.has('reveal') || !amount) return;
  const fold = window.innerHeight;
  const below = [...bodies.values()].filter((body) => body.el.getBoundingClientRect().top > fold);
  for (const body of below) {
    body.hidden = true;
    body.el.style.opacity = '0';
  }
}

/* ---- Visibility --------------------------------------------------------- */

// Joining the simulation a little before showing up at the top avoids a jump there
const OBSERVER_MARGIN = { rootMargin: '160px 0px 0px 0px' };

const observer = new IntersectionObserver((entries) => {
  let order = 0;
  for (const entry of entries) {
    const float = floats.get(entry.target);
    if (entry.isIntersecting) float?.play();
    else float?.pause();

    const body = bodies.get(entry.target);
    if (!body) continue;
    stack = null;
    if (entry.isIntersecting) {
      body.top = entry.boundingClientRect.top - body.out + window.scrollY;
      onScreen.add(body);
      measureRoom(body);
      if (body.hidden) show(body, Math.min(order++ * 60, 360));
    } else {
      onScreen.delete(body);
      body.x = body.v = body.out = 0;
      body.el.style.translate = '';
      body.el.style.willChange = '';
    }
  }
}, OBSERVER_MARGIN);

/* ---- Loop --------------------------------------------------------------- */

let frame = 0;
let lastTime = 0;
let lastScroll = window.scrollY;

function wake() {
  if (frame || !amount) return;
  lastTime = 0;
  frame = requestAnimationFrame(tick);
}

function tick(now: number) {
  const dt = lastTime ? clamp((now - lastTime) / 1000, 0.001, 1 / 30) : 1 / 60;
  lastTime = now;

  const viewport = window.innerHeight;
  const maxScroll = root.scrollHeight - viewport;
  const scroll = clamp(window.scrollY, 0, Math.max(0, maxScroll));
  // A jump (anchor, End key) should nudge the page, not fling it
  const scrolled = features.has('weight') ? clamp(scroll - lastScroll, -140, 140) : 0;
  lastScroll = scroll;

  let busy = scrolled !== 0;
  if (features.has('weight')) {
    stack ??= [...bodies.values()].filter((body) => onScreen.has(body));
    for (const body of stack) stepBody(body, scrolled, viewport, dt);
    for (const body of stack) busy = drawBody(body) || busy;
  }
  if (features.has('tilt')) {
    if (scrolled) {
      for (const tilt of tilts.values()) if (tilt.body && onScreen.has(tilt.body)) liveTilts.add(tilt);
    }
    for (const tilt of liveTilts) {
      if (stepTilt(tilt, dt)) busy = true;
      else liveTilts.delete(tilt);
    }
  }
  frame = busy ? requestAnimationFrame(tick) : 0;
}

/* ---- Start, and follow the reader's motion setting ---------------------- */

function applyLevel() {
  const touch = finePointer ? 1 : 0.6;
  amount = LEVEL_AMOUNT[getMotionLevel()] * touch;
  if (getMotionLevel() === 'full') startFloats();
  else stopFloats();
  if (amount) return;

  cancelAnimationFrame(frame);
  frame = 0;
  releaseTilt();
  for (const body of bodies.values()) {
    if (body.hidden) show(body, 0, false);
    body.x = body.v = body.out = 0;
    body.el.style.translate = '';
    body.el.style.willChange = '';
  }
  for (const { el } of liveTilts) {
    el.style.transform = '';
    el.style.removeProperty('--glare');
  }
  liveTilts.clear();
}

if (features.has('weight') || features.has('reveal')) collectBodies();
if (features.has('tilt')) collectTilts();
applyLevel();
hideBelowFold();
bodies.forEach((body) => observer.observe(body.el));

onMotionChange(applyLevel);
window.addEventListener('scroll', wake, { passive: true });
if (features.has('tilt')) {
  if (finePointer) document.addEventListener('pointermove', onPointerMove, { passive: true });
  root.addEventListener('pointerleave', releaseTilt);
}
// Printing shows the whole page, including what was never scrolled into view
window.addEventListener('beforeprint', () => {
  for (const body of bodies.values()) if (body.hidden) show(body, 0, false);
});
