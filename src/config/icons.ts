/**
 * Icon paths for Astro components (24×24, 1.75 stroke, no runtime JS).
 * React islands use `lucide-react` with the same visual weight.
 */
export const icons = {
  home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
  book: '<path d="M12 6.5C10.4 5.2 7.9 4.6 4 4.6v13.2c3.9 0 6.4.6 8 1.9 1.6-1.3 4.1-1.9 8-1.9V4.6c-3.9 0-6.4.6-8 1.9z"/><path d="M12 6.5v13.2"/>',
  clock: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.4V12l3.1 1.9"/>',
  search: '<circle cx="11" cy="11" r="6.6"/><path d="m20 20-4.2-4.2"/>',
  code: '<path d="m8.5 7.5-5 4.5 5 4.5"/><path d="m15.5 7.5 5 4.5-5 4.5"/>',
  theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  menu: '<path d="M4 7.5h16M4 12h16M4 16.5h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  chevrons: '<path d="m8 9.5 4-4 4 4M8 14.5l4 4 4-4"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  external: '<path d="M8 16 17 7M9.5 7H17v7.5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="1.5"/><path d="M15 5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  flag: '<path d="M5.5 21V4M5.5 5h12l-2.5 4 2.5 4h-12"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
} as const;

export type IconName = keyof typeof icons;
