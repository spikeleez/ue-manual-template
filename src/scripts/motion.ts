/**
 * Spatial motion engine
 * ---------------------
 *   weight   scrolling pushes elements; each springs back according to its weight
 *   reveal   elements below the fold rise into place the first time they are seen
 *   tilt     `[data-tilt]` cards turn towards the pointer in 3D
 *   float    `[data-float]` elements hover gently while on screen (off by default)
 *   parallax `[data-parallax]` images slide inside their frame, `[data-recede]` parts of a
 *            hero sink away as the page scrolls past them
 *
 * Built to hold the frame rate:
 * - They all share one loop that sleeps when nothing moves. It writes one `transform` per
 *   element, on elements that already own a GPU layer, and never reads layout.
 * - Floating is part of that loop on purpose: a CSS or WAAPI animation on an element whose
 *   inline style also changes makes the browser restyle it from scratch every frame.
 * - Layers are created and dropped far outside the screen, never in front of the reader.
 *
 * Without JavaScript nothing is hidden and nothing moves.
 */
import { CARD_SPREAD, CASCADE, LEVEL_AMOUNT, MAX_TILT, MOTION_TARGETS, PHYSICS } from '@config/motion';
import { getMotionLevel, onMotionChange } from '@utils/motion';

const root = document.documentElement;
const features = new Set((root.dataset.motionFeatures ?? '').split(' '));
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** How far outside the screen elements join and leave the simulation, in px */
const NEAR = 900;
/** How far below its place an element starts when it is revealed, in px */
const RISE = 60;
/** Distance over which two bodies ease into contact, in px */
const CONTACT = 6;

const lerp = (range: readonly [number, number], t: number) => range[0] + (range[1] - range[0]) * t;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

let amount = 0;
/** Idle hovering belongs to the full level only */
let floating = false;
/** Hovering fades in, so a page never starts with a jump */
let swell = 0;

interface Tilt {
  /** Largest angle in degrees */
  max: number;
  /** Pointer position over the card, -1 to 1 on both axes */
  px: number;
  py: number;
  over: boolean;
  /** Springs: value and velocity for pitch, yaw and lift */
  pitch: number;
  pitchV: number;
  yaw: number;
  yawV: number;
  lift: number;
  liftV: number;
}

interface Body {
  el: HTMLElement;
  /** Reacts to the scroll. Tilting children of a body only tilt. */
  weighted: boolean;
  give: number;
  stiffness: number;
  damping: number;
  travel: number;
  /** Drift in px and its velocity */
  x: number;
  v: number;
  /** Drift as drawn, after the soft limit and collisions */
  out: number;
  /** Waiting below the fold; then the px left to rise */
  hidden: boolean;
  rise: number;
  riseDelay: number;
  /** Neighbour above, and how close the two may get */
  above?: Body;
  room: number;
  /** Resting box in document coordinates, refreshed when the layout changes */
  left: number;
  top: number;
  width: number;
  height: number;
  tilt?: Tilt;
  /** Idle hovering: reach in px (0 for none), speed in radians per second, start angle */
  float: number;
  floatSpeed: number;
  floatPhase: number;
  /** Transform set in the stylesheet, kept while the element moves */
  base: string;
  /** Body that carries this one, whose drift makes it lean */
  carrier?: Body;
  near: boolean;
  still: boolean;
}

const bodies = new Map<Element, Body>();
/** Bodies near the screen, from top to bottom */
let stack: Body[] = [];

/* ---- Collecting --------------------------------------------------------- */

/** Astro leaves <script> and <style> tags between blocks: look past them. */
function previousBlock(el: Element): Element | null {
  let node = el.previousElementSibling;
  while (node?.matches('script, style, link, template')) node = node.previousElementSibling;
  return node;
}

function closestBody(el: Element): Body | undefined {
  let node = el.parentElement;
  while (node) {
    const body = bodies.get(node);
    if (body) return body;
    node = node.parentElement;
  }
  return undefined;
}

function collect() {
  const weights = new Map<HTMLElement, number>();
  const useWeight = features.has('weight') || features.has('reveal');
  if (useWeight) {
    for (const [selector, weight] of MOTION_TARGETS) {
      document.querySelectorAll<HTMLElement>(selector).forEach((el, index) => {
        if (weights.has(el) || el.closest('[data-still], dialog')) return;
        const own = Number.parseFloat(el.dataset.weight ?? '');
        const spread = el.matches('[data-tilt]') ? (((index * 0.618) % 1) - 0.5) * CARD_SPREAD : 0;
        weights.set(el, clamp(Number.isNaN(own) ? weight + spread : own, 0, 1));
      });
    }
  }
  const tilting = features.has('tilt')
    ? [...document.querySelectorAll<HTMLElement>('[data-tilt]')].filter(
        (el) => !el.closest('[data-still]')
      )
    : [];

  const hovering = features.has('float')
    ? [...document.querySelectorAll<HTMLElement>('[data-float]')].filter(
        (el) => !el.closest('[data-still]')
      )
    : [];

  // Document order: carriers come before what they carry, neighbours from top to bottom
  const all = [...new Set([...weights.keys(), ...tilting, ...hovering])].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  );
  const tiltSet = new Set(tilting);
  const floatSet = new Set(hovering);
  let count = 0;

  for (const el of all) {
    const carrier = closestBody(el);
    // The outermost target carries its children along
    const weighted = weights.has(el) && !carrier;
    if (!weighted && !tiltSet.has(el) && !floatSet.has(el)) continue;
    const weight = weights.get(el) ?? 1;
    const stiffness = lerp(PHYSICS.stiffness, weight);
    const before = previousBlock(el);
    bodies.set(el, {
      el,
      weighted,
      give: lerp(PHYSICS.give, weight),
      stiffness,
      damping: 2 * Math.sqrt(stiffness) * lerp(PHYSICS.damping, weight),
      travel: lerp(PHYSICS.travel, weight),
      x: 0,
      v: 0,
      out: 0,
      hidden: false,
      rise: 0,
      riseDelay: 0,
      above: weighted && before ? bodies.get(before) : undefined,
      room: Infinity,
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      tilt: tiltSet.has(el)
        ? { max: 0, px: 0, py: 0, over: false, pitch: 0, pitchV: 0, yaw: 0, yawV: 0, lift: 0, liftV: 0 }
        : undefined,
      float: floatSet.has(el) ? (Number.parseFloat(el.dataset.float ?? '') || 8) / 2 : 0,
      // Out of step with the neighbours
      floatSpeed: floatSet.has(el) ? 1 + ((count * 0.618) % 1) * 0.45 : 0,
      floatPhase: floatSet.has(el) ? count++ * 2.4 : 0,
      base: el.dataset.z ? `translateZ(${Number.parseFloat(el.dataset.z)}px)` : '',
      carrier,
      near: false,
      still: true,
    });
  }
}

/* ---- Layout: read once after it changes, never while animating ---------- */

let viewport = 0;
let maxScroll = 0;
let dirty = true;

function position(el: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let node: Element | null = el; node instanceof HTMLElement; node = node.offsetParent) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  return { left, top };
}

/** Layout offsets ignore transforms, so this is right even while things move. */
function measure() {
  dirty = false;
  viewport = window.innerHeight;
  maxScroll = Math.max(0, root.scrollHeight - viewport);
  for (const scene of scenery) {
    scene.top = position(scene.frame).top;
    scene.height = scene.frame.offsetHeight;
  }
  for (const body of bodies.values()) {
    const { left, top } = position(body.el);
    body.left = left;
    body.top = top;
    body.width = body.el.offsetWidth;
    body.height = body.el.offsetHeight;
    if (body.above) {
      const gap = top - (body.above.top + body.above.height);
      // Side by side in a grid: they cannot collide
      body.room = gap < 0 ? Infinity : gap * 0.6;
    }
    if (body.tilt) {
      const own = Number.parseFloat(body.el.dataset.tilt ?? '');
      // The edge of a wide panel travels further per degree, so it turns less
      body.tilt.max = Number.isNaN(own) ? clamp(2600 / Math.max(1, body.width), 1.6, MAX_TILT) : own;
    }
  }
}

/* ---- Physics ------------------------------------------------------------ */

function push(body: Body, velocity: number, scroll: number, dt: number) {
  if (velocity) {
    // Elements entering the screen lag more than those leaving it: gaps open up like an
    // accordion in the direction of travel.
    const place = clamp((body.top - scroll) / viewport, 0, 1);
    body.x += velocity * dt * body.give * (0.5 + (velocity > 0 ? place : 1 - place));
  }
  body.v += (-body.stiffness * body.x - body.damping * body.v) * dt;
  body.x += body.v * dt;
  if (!velocity && Math.abs(body.x) < 0.04 && Math.abs(body.v) < 0.8) body.x = body.v = 0;
  body.out = Math.tanh(body.x / body.travel) * body.travel * amount;

  if (body.riseDelay > 0) body.riseDelay -= dt;
  else if (body.rise) {
    body.rise *= Math.exp(-dt * 5);
    if (body.rise < 0.1) body.rise = 0;
  }
}

function turn(tilt: Tilt, lean: number, dt: number) {
  const max = tilt.max * amount;
  // Close to critical damping: the card glides after the pointer and stops without a wobble
  tilt.pitchV += (90 * ((tilt.over ? -tilt.py * max : 0) - lean - tilt.pitch) - 17 * tilt.pitchV) * dt;
  tilt.pitch += tilt.pitchV * dt;
  tilt.yawV += (90 * ((tilt.over ? tilt.px * max : 0) - tilt.yaw) - 17 * tilt.yawV) * dt;
  tilt.yaw += tilt.yawV * dt;
  tilt.liftV += (90 * ((tilt.over ? 1 : 0) - tilt.lift) - 18 * tilt.liftV) * dt;
  tilt.lift += tilt.liftV * dt;
  const resting =
    !tilt.over &&
    !lean &&
    Math.abs(tilt.pitch) + Math.abs(tilt.yaw) + Math.abs(tilt.lift) < 0.008 &&
    Math.abs(tilt.pitchV) + Math.abs(tilt.yawV) + Math.abs(tilt.liftV) < 0.04;
  if (resting) {
    tilt.pitch = tilt.pitchV = tilt.yaw = tilt.yawV = tilt.lift = tilt.liftV = 0;
  }
}

/** Returns true while the body still needs frames. */
function draw(body: Body, seconds: number): boolean {
  const { el, tilt } = body;
  const hover = floating ? swell * body.float * Math.sin(seconds * body.floatSpeed + body.floatPhase) : 0;
  const y = body.out + body.rise * amount + hover;
  const turned = tilt !== undefined && (tilt.pitch !== 0 || tilt.yaw !== 0 || tilt.lift !== 0);
  const moving =
    (floating && body.float !== 0) || y !== 0 || body.x !== 0 || body.v !== 0 || body.rise !== 0 || turned || !!tilt?.over;
  if (!moving) {
    if (tilt) el.removeAttribute('data-live');
    if (!body.still) {
      body.still = true;
      el.style.transform = '';
    }
    return false;
  }
  body.still = false;
  // A floating card never rests, but it is flat again once it stops turning
  if (tilt && !turned && !tilt.over && el.hasAttribute('data-live')) el.removeAttribute('data-live');
  let transform = `translate3d(0,${y.toFixed(2)}px,0)${body.base}`;
  if (turned) {
    transform += ` perspective(1000px) rotateX(${tilt.pitch.toFixed(3)}deg) rotateY(${tilt.yaw.toFixed(3)}deg) translateZ(${(tilt.lift * 14 * amount).toFixed(2)}px)`;
  }
  el.style.transform = transform;
  return true;
}

/* ---- Scenery: parts whose place depends only on the scroll position ------ */

interface Scene {
  el: HTMLElement;
  /** Images follow their frame, hero parts sink by this share of the scroll. Keep it below
   * the padding under them, or the section edge cuts them off. */
  recede: number;
  frame: HTMLElement;
  top: number;
  height: number;
  shown: string;
}

let scenery: Scene[] = [];

function collectScenery() {
  if (!features.has('weight')) return;
  scenery = [...document.querySelectorAll<HTMLElement>('[data-parallax], [data-recede]')]
    .filter((el) => !el.closest('[data-still]'))
    .map((el) => {
      const recede = Number.parseFloat(el.dataset.recede ?? '') || 0;
      return { el, recede, frame: recede ? el : (el.parentElement ?? el), top: 0, height: 0, shown: '' };
    });
}

function drawScenery(scroll: number) {
  for (const scene of scenery) {
    const { el, recede, top, height } = scene;
    if (!height || top + height < scroll - viewport || top > scroll + viewport * 2) continue;
    if (recede) {
      const passed = clamp(scroll / (top + height), 0, 1);
      const transform = passed ? `translate3d(0,${(scroll * recede).toFixed(2)}px,0)` : '';
      if (transform === scene.shown) continue;
      scene.shown = transform;
      el.style.transform = passed < 1 ? transform : '';
      // Fades late and with a soft start, so it stays readable while it matters
      el.style.opacity = passed ? (1 - passed ** 3).toFixed(3) : '';
    } else {
      // -1 when the frame enters at the bottom, 1 when it leaves at the top
      const place = clamp(((scroll + viewport / 2 - top - height / 2) / (viewport + height)) * 2, -1, 1);
      const transform = `translate3d(0,${(place * height * 0.08).toFixed(2)}px,0)`;
      if (transform === scene.shown) continue;
      scene.shown = transform;
      el.style.transform = transform;
    }
  }
}

function clearScenery() {
  for (const scene of scenery) {
    scene.shown = scene.el.style.transform = scene.el.style.opacity = '';
  }
}

/* ---- Loop --------------------------------------------------------------- */

let frame = 0;
let lastTime = 0;
let lastScroll = window.scrollY;
let velocity = 0;

function wake() {
  if (frame || !amount) return;
  lastTime = 0;
  frame = requestAnimationFrame(tick);
}

function tick(now: number) {
  if (dirty) measure();
  const elapsed = lastTime ? (now - lastTime) / 1000 : 1 / 60;
  lastTime = now;
  const scroll = clamp(window.scrollY, 0, maxScroll);
  const moved = features.has('weight') ? clamp(scroll - lastScroll, -240, 240) : 0;
  lastScroll = scroll;

  // Wheels and touch screens report uneven steps: a filtered speed keeps the push even
  velocity += (moved / Math.max(elapsed, 0.004) - velocity) * (1 - Math.exp(-elapsed * 14));
  if (!moved && Math.abs(velocity) < 2) velocity = 0;
  if (hovered && moved) trackPointer(scroll);

  // A slow frame is simulated in short steps, so springs behave the same at any frame rate
  const time = Math.min(elapsed, 0.1);
  const steps = Math.ceil(time / 0.012);
  const dt = time / steps;
  if (floating) swell += (1 - swell) * (1 - Math.exp(-time * 1.6));
  let busy = velocity !== 0;
  drawScenery(scroll);
  for (const body of stack) {
    if (body.weighted) for (let i = 0; i < steps; i++) push(body, velocity, scroll, dt);
    // Bodies never overlap: one that runs into its neighbour pushes it along
    if (body.above?.near) {
      const press = body.above.out - body.room - body.out;
      const soft = Math.min(CONTACT, body.room);
      if (press >= soft) body.out += press;
      else if (press > -soft) body.out += (press + soft) ** 2 / (4 * soft);
    }
    if (body.tilt) {
      const lean = clamp((body.carrier ?? body).out * 0.15, -5, 5) * Math.min(1, body.tilt.max / 5);
      for (let i = 0; i < steps; i++) turn(body.tilt, lean, dt);
    }
    if (draw(body, now / 1000)) busy = true;
  }
  frame = busy ? requestAnimationFrame(tick) : 0;
}

/* ---- Pointer ------------------------------------------------------------ */

let hovered: Body | undefined;
let pointerX = 0;
let pointerY = 0;

/**
 * Compares the pointer with the RESTING box. The drawn one turns away under the pointer,
 * which would drop and regain the hover many times a second along the edges.
 */
function trackPointer(scroll: number) {
  if (!hovered?.tilt) return;
  const { tilt, el } = hovered;
  const x = (pointerX - hovered.left) / hovered.width;
  const y = (pointerY + scroll - hovered.top) / hovered.height;
  const zone = el.closest('[data-tilt-zone]');
  if (!zone && (x < 0 || x > 1 || y < 0 || y > 1)) return release();
  tilt.px = clamp(x * 2 - 1, -1, 1);
  tilt.py = clamp(y * 2 - 1, -1, 1);
  if (!zone) {
    el.style.setProperty('--glare-x', `${(clamp(x, 0, 1) * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${(clamp(y, 0, 1) * 100).toFixed(1)}%`);
  }
}

function release() {
  if (hovered?.tilt) {
    hovered.tilt.over = false;
    hovered.el.removeAttribute('data-over');
  }
  hovered = undefined;
  wake();
}

function onPointerMove(event: PointerEvent) {
  if (!amount || event.pointerType === 'touch' || !(event.target instanceof Element)) return;
  pointerX = event.clientX;
  pointerY = event.clientY;
  if (hovered) trackPointer(lastScroll);

  // `[data-tilt-zone]` lets a panel follow the pointer from anywhere in its section
  const zone = event.target.closest('[data-tilt-zone]');
  const el = event.target.closest('[data-tilt]') ?? zone?.querySelector('[data-tilt]');
  const next = el ? bodies.get(el) : undefined;
  if (hovered && (!next || next === hovered)) {
    if (!next && hovered.el.closest('[data-tilt-zone]')) release();
    else wake();
    return;
  }
  if (!next?.tilt || !next.near) return;
  if (hovered) release();
  if (dirty) measure();
  hovered = next;
  next.tilt.over = true;
  next.el.setAttribute('data-live', '');
  next.el.setAttribute('data-over', '');
  trackPointer(lastScroll);
  wake();
}

/* ---- Visibility --------------------------------------------------------- */

/** The margin is wider than any drift, so moving elements cannot flip it on and off. */
const nearObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const near = entry.isIntersecting;
      const body = bodies.get(entry.target);
      if (!body) continue;
      body.near = near;
      if (near || body.el.hasAttribute('data-near')) {
        body.el.toggleAttribute('data-near', near && amount > 0);
      }
      if (!near) rest(body);
    }
    stack = [...bodies.values()].filter((body) => body.near);
    wake();
  },
  { rootMargin: `${NEAR}px 0px` }
);

const revealObserver = new IntersectionObserver((entries) => {
  let order = 0;
  for (const entry of entries) {
    const body = bodies.get(entry.target);
    if (!entry.isIntersecting || !body?.hidden) continue;
    const delay = Math.min(order++ * 0.05, 0.2);
    show(body);
    if (!amount) continue;
    body.rise = RISE;
    body.riseDelay = delay;
    body.el.animate(
      { opacity: [0, 1] },
      { duration: 480, delay: delay * 1000, easing: 'ease-out', fill: 'backwards' }
    );
    body.el.querySelectorAll<HTMLElement>(CASCADE).forEach((part, index) => {
      if (index > 9 || bodies.has(part)) return;
      part.animate(
        { opacity: [0, 1], translate: [`0 ${22 * amount}px`, '0 0'] },
        {
          duration: 760,
          delay: delay * 1000 + 70 + index * 50,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        }
      );
    });
  }
  wake();
  // Starting just before the edge: nothing pops up in front of the reader
}, { rootMargin: '0px 0px 60px 0px' });

function show(body: Body) {
  body.hidden = false;
  body.el.style.opacity = '';
  revealObserver.unobserve(body.el);
}

function rest(body: Body) {
  body.x = body.v = body.out = body.rise = 0;
  if (body.tilt) {
    Object.assign(body.tilt, { over: false, pitch: 0, pitchV: 0, yaw: 0, yawV: 0, lift: 0, liftV: 0 });
    body.el.removeAttribute('data-live');
    body.el.removeAttribute('data-over');
  }
  if (hovered === body) hovered = undefined;
  if (!body.still) body.el.style.transform = '';
  body.still = true;
}

function hideBelowFold() {
  if (!features.has('reveal') || !amount) return;
  for (const body of bodies.values()) {
    // Islands reveal through their own <astro-island> target
    if (!body.weighted || body.top <= window.scrollY + viewport) continue;
    body.hidden = true;
    body.el.style.opacity = '0';
    revealObserver.observe(body.el);
  }
}

/* ---- Start, and follow the reader's motion setting ---------------------- */

/**
 * React compares the server HTML with its own when it hydrates, so an element inside an
 * island is left alone until then.
 */
function whenReady(el: HTMLElement, run: () => void) {
  const island = el.parentElement?.closest('astro-island[ssr]');
  if (!island) return run();
  island.addEventListener('astro:hydrate', () => setTimeout(run, 100), { once: true });
}

function applyLevel() {
  const level = getMotionLevel();
  amount = LEVEL_AMOUNT[level] * (finePointer ? 1 : 0.6);
  floating = level === 'full' && features.has('float');
  if (!floating) swell = 0;
  if (!amount) {
    cancelAnimationFrame(frame);
    frame = velocity = 0;
    clearScenery();
  }
  for (const body of bodies.values()) {
    if (!amount) {
      if (body.hidden) show(body);
      rest(body);
    }
    if (body.near) body.el.toggleAttribute('data-near', amount > 0);
  }
  wake();
}

if (features.size > 1 || !features.has('')) {
  collect();
  collectScenery();
  measure();
  applyLevel();
  hideBelowFold();
  if (amount) drawScenery(clamp(window.scrollY, 0, maxScroll));
  bodies.forEach((body) => whenReady(body.el, () => nearObserver.observe(body.el)));

  onMotionChange(applyLevel);
  window.addEventListener('scroll', wake, { passive: true });

  // Images, fonts, accordions and filters move things around: measure again before the next frame
  const layout = new ResizeObserver(() => (dirty = true));
  layout.observe(document.body);
  for (const el of document.querySelectorAll('.prose, .card-grid, .hub-grid')) layout.observe(el);
  window.addEventListener('resize', () => (dirty = true), { passive: true });

  if (features.has('tilt') && finePointer) {
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    root.addEventListener('pointerleave', release);
  }
  // Printing shows the whole page, including what was never scrolled into view
  window.addEventListener('beforeprint', () => {
    for (const body of bodies.values()) if (body.hidden) show(body);
  });
}
