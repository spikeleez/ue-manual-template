/**
 * Site shell behaviour: appearance, dialogs, keyboard navigation, code copy.
 * Plain DOM on purpose: it runs on every page and must stay tiny.
 */

import { getMotionLevel, onMotionChange } from '@utils/motion';
import { withTransition } from './transition';
import './motion';
import './glide';

const root = document.documentElement;
const THEME_KEY = 'ue-kit-theme';
const ACCENT_KEY = 'ue-kit-accent';
const MOTION_KEY = 'ue-kit-motion';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked (private mode): the choice then lasts for this page
  }
}

/* ---- Appearance --------------------------------------------------------- */

const prefersLight = window.matchMedia('(prefers-color-scheme: light)');

function syncAppearance() {
  const mode = root.dataset.themeMode ?? 'dark';
  root.dataset.theme = mode === 'system' ? (prefersLight.matches ? 'light' : 'dark') : mode;

  document.querySelectorAll<HTMLElement>('[data-set-theme]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setTheme === mode));
  });
  const accent = read(ACCENT_KEY) ?? 'auto';
  document.querySelectorAll<HTMLElement>('[data-set-accent]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setAccent === accent));
  });
  document.querySelectorAll<HTMLElement>('[data-set-motion]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setMotion === root.dataset.motion));
  });
}

prefersLight.addEventListener('change', syncAppearance);
syncAppearance();

/* ---- Click delegation --------------------------------------------------- */

const copyTimers = new WeakMap<Element, number>();

async function copyText(button: HTMLElement, text: string) {
  const label = button.querySelector<HTMLElement>('[data-label]') ?? button;
  button.dataset.idleLabel ??= label.textContent ?? 'Copy';
  try {
    await navigator.clipboard.writeText(text);
    label.textContent = 'Copied';
    button.dataset.copied = 'true';
  } catch {
    label.textContent = 'Copy failed';
  }
  window.clearTimeout(copyTimers.get(button));
  copyTimers.set(
    button,
    window.setTimeout(() => {
      label.textContent = button.dataset.idleLabel ?? 'Copy';
      delete button.dataset.copied;
    }, 1800)
  );
}

function closeAppearance() {
  const panel = document.getElementById('appearance-popover');
  if (panel?.matches(':popover-open')) panel.hidePopover();
}

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // Clicking the backdrop of a dialog hits the <dialog> element itself
  if (target instanceof HTMLDialogElement && target.matches('.drawer, .sheet')) {
    target.close();
    return;
  }

  document.querySelectorAll<HTMLDetailsElement>('details[data-switcher][open]').forEach((el) => {
    if (!el.contains(target)) el.open = false;
  });

  // The Appearance panel closes on a click elsewhere. The browser's own version of this would
  // also close it on clicks that land on a running transition (see `transition.ts`).
  if (target !== root && !target.closest('#appearance-popover, [popovertarget="appearance-popover"]')) {
    closeAppearance();
  }

  const el = target.closest<HTMLElement>(
    '[data-set-theme],[data-set-accent],[data-set-motion],[data-open-search],[data-open-dialog],[data-close-dialog],[data-copy-code],[data-copy-source],[data-dismiss-announcement],dialog a[href^="#"]'
  );
  if (!el) return;
  if (event.detail > 0) el.dataset.byPointer = '';

  if (el.dataset.setTheme) {
    const mode = el.dataset.setTheme;
    // The new theme opens from the button that was pressed
    const rect = el.getBoundingClientRect();
    root.style.setProperty('--iris-x', `${rect.left + rect.width / 2}px`);
    root.style.setProperty('--iris-y', `${rect.top + rect.height / 2}px`);
    write(THEME_KEY, mode);
    withTransition('theme', () => {
      root.dataset.themeMode = mode;
      syncAppearance();
    });
  } else if (el.dataset.setAccent) {
    const accent = el.dataset.setAccent;
    write(ACCENT_KEY, accent === 'auto' ? null : accent);
    withTransition('accent', () => {
      root.dataset.accent = accent === 'auto' ? root.dataset.pageAccent : accent;
      syncAppearance();
    });
  } else if (el.dataset.setMotion) {
    root.dataset.motion = el.dataset.setMotion;
    write(MOTION_KEY, el.dataset.setMotion);
    syncAppearance();
  } else if ('openSearch' in el.dataset) {
    window.dispatchEvent(new CustomEvent('ue-kit:open-search'));
  } else if (el.dataset.openDialog) {
    const dialog = document.getElementById(el.dataset.openDialog);
    if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
  } else if ('copyCode' in el.dataset) {
    const lines = el.closest('.code-window')?.querySelectorAll('pre .line');
    if (lines) void copyText(el, Array.from(lines, (line) => line.textContent ?? '').join('\n'));
  } else if (el.dataset.copySource) {
    const source = document.getElementById(el.dataset.copySource)?.textContent;
    if (source) void copyText(el, JSON.parse(source) as string);
  } else if ('dismissAnnouncement' in el.dataset) {
    const banner = el.closest<HTMLElement>('[data-announcement]');
    if (banner) {
      banner.hidden = true;
      write('ue-kit-announcement', banner.dataset.announcement ?? '');
    }
  } else {
    // Close buttons, and in-page links inside a sheet
    el.closest('dialog')?.close();
  }
});

/* ---- Dialogs ------------------------------------------------------------ */

// `close` does not bubble, so it is caught on its way down
document.addEventListener(
  'close',
  () => {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement) || !('byPointer' in el.dataset)) return;
    delete el.dataset.byPointer;
    el.dataset.quiet = '';
    el.addEventListener('blur', () => delete el.dataset.quiet, { once: true });
  },
  true
);

/**
 * The page behind an open dialog stays put. Hiding its overflow would do that too, but the
 * scrollbar would blink away and back every time.
 */
function canScroll(target: EventTarget | null, delta: number): boolean {
  let el = target instanceof Element ? target : null;
  while (el && !(el instanceof HTMLDialogElement && !el.scrollHeight)) {
    const { overflowY } = getComputedStyle(el);
    if (/auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight + 1) {
      if (delta < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
    }
    if (el instanceof HTMLDialogElement) return false;
    el = el.parentElement;
  }
  return false;
}

const holdWheel = (event: WheelEvent) => {
  if (!event.ctrlKey && !canScroll(event.target, event.deltaY)) event.preventDefault();
};
let touchY = 0;
const startTouch = (event: TouchEvent) => {
  touchY = event.touches[0]?.clientY ?? 0;
};
const holdTouch = (event: TouchEvent) => {
  if (event.touches.length !== 1 || !event.cancelable) return;
  if (!canScroll(event.target, touchY - event.touches[0].clientY)) event.preventDefault();
};
const SCROLL_KEYS: Record<string, number> = {
  ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1, End: 1, Home: -1, ' ': 1,
};
const holdKeys = (event: KeyboardEvent) => {
  const delta = SCROLL_KEYS[event.key];
  if (!delta || !(event.target instanceof Element)) return;
  if (event.target.closest('input, textarea, select, button, a, summary') && event.key !== 'PageDown' && event.key !== 'PageUp') return;
  if (!canScroll(event.target, delta)) event.preventDefault();
};

let holding = false;
new MutationObserver(() => {
  const open = document.querySelector('dialog[open]') !== null;
  if (open === holding) return;
  holding = open;
  const change = open ? 'addEventListener' : 'removeEventListener';
  document[change]('wheel', holdWheel as EventListener, { passive: false } as AddEventListenerOptions);
  document[change]('touchstart', startTouch as EventListener, { passive: true } as AddEventListenerOptions);
  document[change]('touchmove', holdTouch as EventListener, { passive: false } as AddEventListenerOptions);
  document[change]('keydown', holdKeys as EventListener);
}).observe(document.body, { subtree: true, childList: true, attributeFilter: ['open'] });

/* ---- Keyboard ----------------------------------------------------------- */

const isMac = /mac os|iphone|ipad/i.test(navigator.userAgent);
if (isMac) {
  document.querySelectorAll('[data-search-kbd]').forEach((el) => (el.textContent = '⌘ K'));
}

let awaitingJump = 0;

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeAppearance();
    document.querySelectorAll<HTMLDetailsElement>('details[data-switcher][open]').forEach((el) => {
      el.open = false;
      el.querySelector('summary')?.focus();
    });
  }

  if (root.dataset.keyboardNav !== 'true') return;
  if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
  if (
    event.target instanceof HTMLElement &&
    event.target.closest('input, textarea, select, [contenteditable="true"]')
  ) {
    return;
  }

  if (event.key === '/') {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent('ue-kit:open-search'));
    return;
  }

  const key = event.key.toLowerCase();
  if (awaitingJump && Date.now() - awaitingJump < 1200) {
    awaitingJump = 0;
    const link = document.querySelector<HTMLAnchorElement>(`[data-shortcut="${CSS.escape(key)}"]`);
    if (link) {
      event.preventDefault();
      link.click();
    }
    return;
  }
  awaitingJump = key === 'g' ? Date.now() : 0;
});

/* ---- Smooth scroll (optional) ------------------------------------------- */

if (root.dataset.smoothScroll === 'true' && window.matchMedia('(pointer: fine)').matches) {
  let lenis: import('lenis').default | undefined;

  const sync = async () => {
    if (getMotionLevel() === 'off') {
      lenis?.destroy();
      lenis = undefined;
      return;
    }
    if (lenis) return;
    const { default: Lenis } = await import('lenis');
    if (lenis || getMotionLevel() === 'off') return;
    lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      anchors: true,
      // Dialogs scroll natively, and the page behind them stays put
      prevent: () => document.querySelector('dialog[open]') !== null,
    });
  };
  onMotionChange(() => void sync());
  if ('requestIdleCallback' in window) window.requestIdleCallback(() => void sync());
  else setTimeout(() => void sync(), 300);
}
