import { useLayoutEffect, type RefObject } from 'react';

/**
 * Tells the stylesheet where the selected tab is, so one marker can slide between tabs
 * (`[data-marker]` in `motion.css`). Until then each tab draws its own.
 */
export function useTabMarker(ref: RefObject<HTMLElement | null>, active: number) {
  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const place = () => {
      const tab = list.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!tab) return;
      list.style.setProperty('--tab-x', `${tab.offsetLeft}px`);
      list.style.setProperty('--tab-w', `${tab.offsetWidth}px`);
      list.dataset.marker = '';
    };
    place();
    // Fonts and window size change the width of the tabs
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [ref, active]);
}
