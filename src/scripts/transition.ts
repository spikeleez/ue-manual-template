import { getMotionLevel } from '@utils/motion';

const root = document.documentElement;
let current = 0;

/**
 * Same-page view transition (theme switch, hub filter). `kind` lands on <html data-vt>,
 * where `motion.css` picks the animation. Without support, or with motion off, the
 * update just runs.
 */
export function withTransition(kind: 'theme' | 'filter', update: () => void, done?: () => void) {
  if (!document.startViewTransition || getMotionLevel() === 'off') {
    update();
    done?.();
    return;
  }
  const id = ++current;
  root.dataset.vt = kind;
  const transition = document.startViewTransition(update);
  // A newer transition skips this one; only the last may clean up
  transition.ready.catch(() => {});
  void transition.finished.finally(() => {
    if (id !== current) return;
    delete root.dataset.vt;
    done?.();
  });
}
