import { useLayoutEffect, useRef, type RefObject } from 'react';
import { getMotionLevel } from '@utils/motion';

/**
 * Crossfade for a stack of images that survives any number of quick switches. Each image has
 * a share of the picture; shares move towards the selected one and always add up to a full,
 * opaque picture, so nothing dips to the background or snaps when a fade is interrupted.
 */
export function useCrossfade(ref: RefObject<HTMLElement | null>, active: number) {
  const shares = useRef<number[]>([]);

  // Before the browser paints, or the new image would flash at full strength for a frame
  useLayoutEffect(() => {
    const layers = Array.from(ref.current?.children ?? []) as HTMLElement[];
    if (shares.current.length !== layers.length) {
      shares.current = layers.map((_, index) => (index === active ? 1 : 0));
      return;
    }
    const clear = () => layers.forEach((layer) => (layer.style.opacity = ''));
    if (getMotionLevel() === 'off') {
      shares.current = layers.map((_, index) => (index === active ? 1 : 0));
      clear();
      return;
    }

    const draw = () => {
      let below = 0;
      layers.forEach((layer, index) => {
        below += shares.current[index];
        // Opacity over the layers underneath that gives this layer exactly its share
        layer.style.opacity = String(below ? shares.current[index] / below : 0);
      });
    };

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const amount = 1 - Math.exp(-(last ? Math.min(now - last, 50) : 16) / 110);
      last = now;
      shares.current = shares.current.map((share, index) => {
        const next = share + ((index === active ? 1 : 0) - share) * amount;
        return next < 0.004 ? 0 : next;
      });
      draw();
      const settled = shares.current[active] > 0.996;
      if (settled) {
        shares.current = layers.map((_, index) => (index === active ? 1 : 0));
        clear();
      } else {
        frame = requestAnimationFrame(tick);
      }
    };
    draw();
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ref, active]);
}
