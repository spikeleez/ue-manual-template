/**
 * YOUR SITE STARTS HERE
 * ---------------------
 * Used in `cleared` mode. The example site has its own copy in `examples/site.config.ts`,
 * which shows every option filled in. All options are described in `types.ts`.
 *
 * One entry in `manuals` gives a focused manual for one plugin. Two or more turn on the
 * hub at `/hub`, the manual switcher and one accent color per manual.
 */
import type { SiteConfig } from './types';

export const siteConfig: SiteConfig = {
  site: {
    name: 'Your Plugin',
    mark: 'YP',
    hubLabel: 'All manuals',
    tagline: 'TODO: what the plugin does, in one line',
    description: 'TODO: one or two sentences for search engines and link previews.',
    lang: 'en',
  },

  engine: {
    name: 'Unreal Engine',
    versions: [],
    platforms: [],
    // repositoryUrl: 'https://github.com/<owner>/<repo>',
    // editDocsBaseUrl: 'https://github.com/<owner>/<repo>/edit/main/src/content/docs',
  },

  theme: {
    defaultMode: 'dark',
    allowToggle: true,
    accent: 'amber',
  },

  motion: {
    level: 'full',
    allowToggle: true,
    scrollWeight: true,
    reveal: true,
    tilt: true,
    float: false,
    pageTransitions: true,
  },

  features: {
    smoothScroll: true,
    particles: true,
    search: true,
    toc: true,
    prevNext: true,
    copyCode: true,
    scrollProgress: true,
    keyboardNav: true,
    devConsole: false,
  },

  manuals: [
    {
      id: 'main',
      name: 'Your Plugin',
      tagline: 'TODO: what the plugin does, in one line',
      category: 'Plugin',
      version: '1.0.0',
      engineVersions: [],
    },
  ],

  nav: [
    { label: 'Home', href: '/', icon: 'home', shortcut: 'g' },
    { label: 'All manuals', shortLabel: 'Hub', href: '/hub', icon: 'grid', shortcut: 'h', requires: 'hub' },
    { label: 'Documentation', shortLabel: 'Docs', href: '/docs', icon: 'book', shortcut: 'd' },
    { label: 'Changelog', shortLabel: 'Log', href: '/changelog', icon: 'clock', shortcut: 'c' },
    { label: 'Dev Console', shortLabel: 'Dev', href: '/dev', icon: 'code', shortcut: 'e', requires: 'devConsole' },
  ],

  // `section` in the frontmatter of a page picks one of these. Empty sections stay hidden.
  sidebarSections: [
    { id: 'getting-started', label: 'Getting Started', order: 1 },
    { id: 'features', label: 'Features', order: 2 },
    { id: 'reference', label: 'Reference', order: 3 },
    { id: 'guides', label: 'Guides', order: 4 },
    { id: 'help', label: 'Help', order: 5 },
  ],

  socials: [],

  footer: {
    note: 'Your Plugin',
    links: [
      { label: 'All pages', href: '/docs' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
};
