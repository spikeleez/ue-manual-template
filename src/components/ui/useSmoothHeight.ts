import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { getMotionLevel } from '@utils/motion';

const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';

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
    const from = height.current;
    running.current?.cancel();
    running.current = null;
    if (getMotionLevel() === 'off') return;

    el.querySelectorAll('[data-swap]').forEach((part) =>
      part.animate({ opacity: [0, 1] }, { duration: 320, easing: 'ease-out' })
    );
    const to = el.offsetHeight;
    if (!from || Math.abs(to - from) < 1) return;
    running.current = el.animate(
      { height: [`${from}px`, `${to}px`] },
      { duration: Math.min(560, 300 + Math.abs(to - from) * 0.6), easing: EASE }
    );
  }, [ref, state]);
}
