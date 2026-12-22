import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { getMotionLevel } from '@utils/motion';

const fades = new WeakMap<Element, Animation>();

/**
 * Glides a block to its new height when `state` changes, so the page below moves along
 * instead of jumping. The block needs `overflow: hidden`. Parts marked with `data-swap`
 * fade in, because their content is replaced at the same moment.
 */
export function useSmoothHeight(ref: RefObject<HTMLElement | null>, state: unknown) {
  /** Height on screen before the change: React has already swapped the content by then */
  const height = useRef(0);
  const running = useRef<Animation | null>(null);
  const first = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => (height.current = el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (first.current || !el) {
      first.current = false;
      return;
    }
    // Interrupted halfway: go on from the height and the fade on screen right now
    const interrupted = running.current?.playState === 'running';
    const from = interrupted ? el.offsetHeight : height.current;
    running.current?.cancel();
    running.current = null;
    delete el.dataset.resizing;
    if (getMotionLevel() === 'off') return;

    el.querySelectorAll('[data-swap]').forEach((part) => {
      const opacity = Number(getComputedStyle(part).opacity);
      fades.get(part)?.cancel();
      const start = opacity < 1 ? opacity : 0;
      fades.set(part, part.animate({ opacity: [start, 1] }, { duration: 320, easing: 'ease-out' }));
    });
    const to = el.offsetHeight;
    if (!from || Math.abs(to - from) < 1) return;
    el.dataset.resizing = '';
    const animation = el.animate(
      { height: [`${from}px`, `${to}px`] },
      {
        duration: Math.min(560, 300 + Math.abs(to - from) * 0.6),
        // Already moving: do not slow down to a stop before setting off again
        easing: interrupted ? 'cubic-bezier(0.22, 1, 0.36, 1)' : 'cubic-bezier(0.4, 0, 0.2, 1)',
      }
    );
    running.current = animation;
    animation.onfinish = () => delete el.dataset.resizing;
  }, [ref, state]);
}
