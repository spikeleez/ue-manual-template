import { getMotionLevel } from '@utils/motion';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const moves = new WeakMap<Element, Animation[]>();

/**
 * Runs `update`, which shows, hides or moves `items`, and lets each one glide from where it
 * is ON SCREEN to its new place. Call it again at any moment: a move in progress continues
 * from its current position, so fast clicks never restart or stack animations.
 */
export function rearrange(container: HTMLElement, items: HTMLElement[], update: () => void) {
  if (getMotionLevel() === 'off') {
    update();
    return;
  }
  const height = container.offsetHeight;
  const before = items.map((el) => {
    const style = getComputedStyle(el);
    const [x = 0, y = 0] = style.translate === 'none' ? [] : style.translate.split(' ').map(parseFloat);
    return { shown: !el.hidden, x: el.offsetLeft + x, y: el.offsetTop + y, opacity: Number(style.opacity) };
  });
  for (const el of [container, ...items]) moves.get(el)?.forEach((animation) => animation.cancel());

  update();

  const next = container.offsetHeight;
  if (next !== height) {
    moves.set(container, [
      container.animate({ height: [`${height}px`, `${next}px`] }, { duration: 480, easing: EASE }),
    ]);
  }
  items.forEach((el, index) => {
    if (el.hidden) return;
    const from = before[index];
    const list: Animation[] = [];
    if (from.shown) {
      const x = from.x - el.offsetLeft;
      const y = from.y - el.offsetTop;
      if (x || y) {
        list.push(
          el.animate({ translate: [`${x}px ${y}px`, '0px 0px'] }, { duration: 560, easing: EASE })
        );
      }
    }
    const opacity = from.shown ? from.opacity : 0;
    if (opacity < 1) {
      list.push(el.animate({ opacity: [opacity, 1] }, { duration: 360, easing: 'ease-out' }));
    }
    moves.set(el, list);
  });
}
