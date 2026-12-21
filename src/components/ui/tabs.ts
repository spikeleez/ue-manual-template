import type { KeyboardEvent } from 'react';

/** WAI-ARIA tablist keys (←/→/Home/End). Attach to the element with `role="tablist"`. */
export function handleTabKeys(event: KeyboardEvent<HTMLElement>) {
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
  const index = tabs.indexOf(document.activeElement as HTMLElement);
  if (index === -1) return;

  const next = {
    ArrowRight: (index + 1) % tabs.length,
    ArrowLeft: (index - 1 + tabs.length) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];
  if (next === undefined) return;

  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
}
