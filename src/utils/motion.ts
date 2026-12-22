export type MotionLevel = 'full' | 'subtle' | 'off';

const REDUCED = '(prefers-reduced-motion: reduce)';

/** Level in effect right now. The system setting always wins over the site and the reader. */
export function getMotionLevel(): MotionLevel {
  if (window.matchMedia(REDUCED).matches) return 'off';
  return (document.documentElement.dataset.motion as MotionLevel | undefined) ?? 'full';
}

/** Runs `callback` when the reader or the system changes the level. */
export function onMotionChange(callback: () => void): () => void {
  const query = window.matchMedia(REDUCED);
  const observer = new MutationObserver(callback);
  query.addEventListener('change', callback);
  observer.observe(document.documentElement, { attributeFilter: ['data-motion'] });
  return () => {
    query.removeEventListener('change', callback);
    observer.disconnect();
  };
}
