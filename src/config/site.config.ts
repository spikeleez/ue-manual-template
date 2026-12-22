/**
 * Central Site Configuration
 * --------------------------
 * Fork this template and customize everything in this single file.
 * Supports BOTH:
 *   1. Single-plugin documentation (keep 1 entry in `manuals`)
 *   2. Multi-plugin Documentation Hub (add 2+ entries in `manuals` to get an
 *      automatic `/hub` catalog + sidebar manual switcher + per-manual accents)
 */

import type { IconName } from './icons';

export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentPreset = 'amber' | 'cobalt' | 'emerald' | 'crimson' | 'custom';

export type MotionLevel = 'full' | 'subtle' | 'off';

export interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
}

/** Destination in the Command Rail (desktop) and the navigation drawer (mobile). */
export interface NavItem extends LinkItem {
  /** Icon drawn in the rail. Add new ones in `src/config/icons.ts`. */
  icon: IconName;
  /** Short label for the mobile drawer tabs (falls back to `label`) */
  shortLabel?: string;
  /** Single letter pressed after `G` to jump here (e.g. "h" -> `G` then `H`) */
  shortcut?: string;
  /** Path prefix that marks the item as active (defaults to `href`) */
  match?: string;
  /** `hub` hides the item with a single manual, `devConsole` follows the feature flag */
  requires?: 'hub' | 'devConsole';
}

export interface AnnouncementConfig {
  enabled: boolean;
  /** Change the id to show the banner again to readers who dismissed it */
  id: string;
  message: string;
  linkLabel?: string;
  href?: string;
  /** Defaults to the accent of the current page */
  accent?: AccentPreset;
}

export interface SidebarSectionConfig {
  id: string;
  label: string;
  order: number;
}

export interface ManualProjectConfig {
  /** Unique ID referenced by `manual` in doc frontmatter */
  id: string;
  /** Display name of the plugin, tool, or documentation set */
  name: string;
  /** Short one-line summary shown in the Hub catalog */
  tagline: string;
  /** Category used for Hub filtering (e.g. "Rendering", "World Building", "C++ & Blueprints") */
  category: string;
  /** Current semantic version */
  version: string;
  /** Release maturity indicator */
  status?: 'stable' | 'beta' | 'preview';
  /** Supported engine versions */
  engineVersions: string[];
  /** Entry page for this manual */
  entryHref: string;
  /** Optional cover image inside `public/` */
  coverImage?: string;
  /** Optional per-manual accent color override */
  accent?: AccentPreset;
  /** Optional Fab / Marketplace / Repo URL */
  externalUrl?: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface SiteConfig {
  site: {
    /** Display name of your studio, plugin, or documentation hub */
    name: string;
    /** 1–3 characters drawn in the brand mark when no `logoSrc` is set */
    mark: string;
    /** Version shown next to the breadcrumb (e.g. "v2.0") */
    badge?: string;
    /** Name of the multi-manual catalog at `/hub` */
    hubLabel: string;
    /** Concise tagline for meta tags and hero defaults */
    tagline: string;
    /** Default SEO description */
    description: string;
    /** BCP 47 language tag (e.g. "en", "pt-BR") */
    lang: string;
    /** Optional path inside `public/` to a custom logo image */
    logoSrc?: string;
    /** Optional path inside `public/` for Open Graph social previews */
    ogImage?: string;
  };

  engine: {
    /** Target engine or ecosystem (e.g. "Unreal Engine", "Unity", "Godot") */
    name: string;
    /** Supported engine versions displayed in compatibility components */
    versions: string[];
    /** Supported platforms */
    platforms: string[];
    /** Optional link to Fab / Unreal Marketplace / Asset Store */
    marketplaceUrl?: string;
    /** Optional GitHub repository URL for source / issues */
    repositoryUrl?: string;
    /**
     * Optional base URL for "Edit this page on GitHub" links in docs.
     * Example: "https://github.com/your-user/your-repo/edit/main/src/content/docs"
     */
    editDocsBaseUrl?: string;
  };

  theme: {
    defaultMode: ThemeMode;
    allowToggle: boolean;
    /** Built-in accent palette defined in `src/styles/tokens.css` */
    accent: AccentPreset;
  };

  /**
   * Spatial motion: how alive the site feels. Every part works on its own, and
   * `prefers-reduced-motion` always wins. Fine-tune weights in `src/config/motion.ts`.
   */
  motion: {
    /** Starting level: `subtle` shortens every movement, `off` ships a still site */
    level: MotionLevel;
    /** Let readers pick their own level in the Appearance panel */
    allowToggle: boolean;
    /** Scrolling pushes elements up and down, each with its own weight */
    scrollWeight: boolean;
    /** Content below the fold rises into place when first seen */
    reveal: boolean;
    /** Cards turn towards the pointer in 3D */
    tilt: boolean;
    /** Elements marked with `data-float` hover while idle (`full` level only) */
    float: boolean;
    /** Animated navigation between pages, theme switch and hub filter */
    pageTransitions: boolean;
  };

  /**
   * Toggle kit capabilities globally without editing component code.
   * Every animation & particle feature also respects `prefers-reduced-motion`.
   */
  features: {
    smoothScroll: boolean;
    particles: boolean;
    search: boolean;
    toc: boolean;
    prevNext: boolean;
    copyCode: boolean;
    scrollProgress: boolean;
    /** `G` + letter navigation, `/` to search */
    keyboardNav: boolean;
    /** Optional `/dev` maintainer page (static: it stores nothing and asks for no login) */
    devConsole: boolean;
  };

  /** Site-wide banner above the workspace bar. Draft it visually in `/dev`. */
  announcement?: AnnouncementConfig;

  /**
   * Documentation Manuals (Single-Plugin OR Multi-Plugin Hub).
   * - Keep 1 entry for a focused single-plugin docs site.
   * - Add multiple entries to run a unified studio Documentation Hub with
   *   scoped sidebars, per-manual accent colors, and the `/hub` directory.
   */
  manuals: ManualProjectConfig[];

  nav: NavItem[];
  sidebarSections: SidebarSectionConfig[];
  socials: SocialLink[];
  footer: {
    note: string;
    links: LinkItem[];
  };
}

export const siteConfig: SiteConfig = {
  site: {
    name: 'UE Manual Kit',
    mark: 'UE',
    badge: 'v2.2.0',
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
      'https://github.com/spikeleez/ue-manual-template/edit/main/src/content/docs',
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
      version: '2.2.0',
      status: 'stable',
      engineVersions: ['UE 5.3', 'UE 5.4', 'UE 5.5'],
      entryHref: '/docs/getting-started',
      coverImage: '/media/demo-viewport-lit.jpg',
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
      coverImage: '/media/demo-material-sphere.jpg',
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
      coverImage: '/media/demo-viewport-clay.jpg',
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
