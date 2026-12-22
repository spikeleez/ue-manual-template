import { getMotionLevel } from '@utils/motion';

declare global {
  interface Window {
    /** Page transition in progress, set by `PageTransitions.astro` before this script loads */
    ueKitTransition?: ViewTransition;
  }
}

const root = document.documentElement;

let queued: { kind: Kind; update: () => void } | undefined;

type Kind = 'theme' | 'accent';

/** Lets the transition on screen reach its end quickly instead of cutting it off. */
function hurry() {
  for (const animation of document.getAnimations()) {
    const effect = animation.effect as KeyframeEffect | null;
    if (effect?.pseudoElement?.startsWith('::view-transition')) animation.updatePlaybackRate(6);
  }
}

/**
 * While a view transition runs the browser shows a picture of the page, and every click lands
 * on <html> instead of the control under the pointer. No click may be lost: the animation
 * hurries to its end and the click is handed to the element that is really there.
 */
document.addEventListener('pointerdown', () => window.ueKitTransition && hurry(), true);
let waiting: MouseEvent[] = [];

function deliver() {
  const clicks = waiting;
  waiting = [];
  // Find every target first: the first click may already start the next transition
  const targets = clicks.map(({ clientX, clientY }) => document.elementFromPoint(clientX, clientY));
  clicks.forEach(({ clientX, clientY, ctrlKey, metaKey, shiftKey, altKey, detail }, index) => {
    const target = targets[index];
    target?.closest<HTMLElement>('a, button, input, select, summary, [tabindex]')?.focus();
    target?.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        composed: true,
        view: window,
        detail,
        clientX,
        clientY,
        ctrlKey,
        metaKey,
        shiftKey,
        altKey,
      })
    );
  });
}

document.addEventListener(
  'click',
  (event) => {
    const transition = window.ueKitTransition;
    if (!transition || !event.isTrusted || event.target !== root) return;
    hurry();
    if (waiting.push(event) > 1) return;
    void transition.finished.catch(() => {}).then(deliver);
  },
  true
);

/**
 * Animated change of the whole page. Choices never pile up: one made during the animation
 * makes it finish quickly, and only the last one follows.
 */
export function withTransition(kind: Kind, update: () => void) {
  if (!document.startViewTransition || getMotionLevel() === 'off') {
    update();
    return;
  }
  const current = window.ueKitTransition;
  if (current) {
    if (!queued) {
      void current.finished
        .catch(() => {})
        .then(() => {
          const next = queued;
          queued = undefined;
          if (next) withTransition(next.kind, next.update);
        });
    }
    queued = { kind, update };
    hurry();
    return;
  }

  root.dataset.vt = kind;
  const transition = document.startViewTransition(update);
  window.ueKitTransition = transition;
  // The browser may skip it (hidden tab, navigation): that is not an error
  transition.ready.catch(() => {});
  void transition.finished
    .catch(() => {})
    .then(() => {
      if (root.dataset.vt === kind) delete root.dataset.vt;
      if (window.ueKitTransition === transition) window.ueKitTransition = undefined;
    });
}
