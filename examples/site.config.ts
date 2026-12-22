/**
 * Configuration of the example site (mode `example`). Your own site is configured in
 * `src/config/site.config.ts`: edit that one instead.
 */
import type { SiteConfig } from '../src/config/types';

export const siteConfig: SiteConfig = {
  site: {
    name: 'UE Manual Kit',
    mark: 'UE',
    badge: 'v2.3.0',
    hubLabel: 'Asset Vault Hub',
    tagline: 'Studio-grade documentation for game-dev plugins',
    description:
      'A fork-ready static documentation hub and showcase kit for Unreal Engine, Unity, and game-dev plugins. Keyboard-first navigation, multi-manual routing, Blueprint, CVar and benchmark blocks, render comparisons, and offline search.',
    lang: 'en',
  },

  engine: {
    name: 'Unreal Engine',
    versions: ['UE 5.3', 'UE 5.4', 'UE 5.5'],
    platforms: ['Win64', 'Linux', 'macOS'],
    repositoryUrl: 'https://github.com/spikeleez/ue-manual-template',
    editDocsBaseUrl:
      'https://github.com/spikeleez/ue-manual-template/edit/main/examples/content/docs',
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
    devConsole: true,
  },

  announcement: {
    enabled: false,
    id: 'v2-workstation',
    message: 'v2.0 is out: a new keyboard-first workspace for your manuals.',
    linkLabel: 'Read the changelog',
    href: '/changelog',
  },

  manuals: [
    {
      id: 'kit',
      name: 'UE Manual Kit',
      tagline: 'Core template guide, interactive showcase components, theming tokens, and GitHub Pages deployment.',
      category: 'Core Template',
      version: '2.3.0',
      status: 'stable',
      engineVersions: ['UE 5.3', 'UE 5.4', 'UE 5.5'],
      entryHref: '/docs/getting-started',
      coverImage: '/examples/demo-viewport-lit.jpg',
      accent: 'amber',
    },
    {
      id: 'sample-rendering',
      name: 'Sample: Rendering & Shader Plugin',
      tagline: 'Example second manual showing how to document post-process passes, HLSL, CVars, and GPU benchmarks in the same Hub.',
      category: 'Rendering & Shaders',
      version: '2.0.0',
      status: 'stable',
      engineVersions: ['UE 5.4', 'UE 5.5'],
      entryHref: '/docs/samples/rendering-plugin',
      coverImage: '/examples/demo-material-sphere.jpg',
      accent: 'cobalt',
    },
    {
      id: 'sample-world',
      name: 'Sample: Procedural World Tool',
      tagline: 'Example third manual showing Blueprint nodes, viewport hotspots, module trees, and editor shortcuts.',
      category: 'World Building',
      version: '1.4.0',
      status: 'beta',
      engineVersions: ['UE 5.3', 'UE 5.4', 'UE 5.5'],
      entryHref: '/docs/samples/world-tool',
      coverImage: '/examples/demo-viewport-clay.jpg',
      accent: 'emerald',
    },
  ],

  nav: [
    { label: 'Home', href: '/', icon: 'home', shortcut: 'g' },
    {
      label: 'Asset Vault Hub',
      shortLabel: 'Hub',
      href: '/hub',
      icon: 'grid',
      shortcut: 'h',
      requires: 'hub',
    },
    {
      label: 'Documentation',
      shortLabel: 'Docs',
      href: '/docs/getting-started',
      match: '/docs',
      icon: 'book',
      shortcut: 'd',
    },
    { label: 'Changelog', shortLabel: 'Log', href: '/changelog', icon: 'clock', shortcut: 'c' },
    {
      label: 'Dev Console',
      shortLabel: 'Dev',
      href: '/dev',
      icon: 'code',
      shortcut: 'e',
      requires: 'devConsole',
    },
  ],

  sidebarSections: [
    { id: 'getting-started', label: 'Getting Started', order: 1 },
    { id: 'components', label: 'Kit Components', order: 2 },
    { id: 'guides', label: 'Customization & Deploy', order: 3 },
    { id: 'plugin-overview', label: 'Plugin Manual', order: 1 },
  ],

  socials: [
    { label: 'GitHub', href: 'https://github.com/spikeleez/ue-manual-template' },
  ],

  footer: {
    note: 'Built with UE Manual Kit · MIT Licensed',
    links: [
      { label: 'All pages', href: '/docs' },
      { label: 'Configuration', href: '/docs/configuration' },
      { label: 'Theming', href: '/docs/guides/theming' },
      { label: 'Deploy', href: '/docs/guides/github-pages' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
};
