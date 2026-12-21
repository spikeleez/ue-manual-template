/**
 * Central Site Configuration
 * --------------------------
 * Fork this template and customize everything in this single file.
 * Supports BOTH:
 *   1. Single-plugin documentation (keep 1 entry in `manuals`)
 *   2. Multi-plugin Documentation Hub (add 2+ entries in `manuals` to get an
 *      automatic `/hub` catalog + sidebar manual switcher + per-manual accents)
 */

export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentPreset = 'amber' | 'cobalt' | 'emerald' | 'crimson' | 'custom';

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface SidebarSectionConfig {
  id: string;
  label: string;
  order: number;
  collapsed?: boolean;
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
  icon: 'github' | 'discord' | 'youtube' | 'marketplace' | 'x' | 'globe';
}

export interface FooterColumn {
  title: string;
  links: NavItem[];
}

export interface SiteConfig {
  site: {
    /** Display name of your studio, plugin, or documentation hub */
    name: string;
    /** Short label shown next to the logo mark (e.g. "Docs Hub", "v2.0") */
    badge?: string;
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
  };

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
    copyright: string;
    note?: string;
    columns: FooterColumn[];
  };
}

export const siteConfig: SiteConfig = {
  site: {
    name: 'UE Manual Kit',
    badge: 'v1.1 Hub Kit',
    tagline: 'Modular Documentation Hub & Showcase Foundation for Unreal Engine & Game-Dev Plugins',
    description:
      'A fork-ready static documentation hub and showcase kit for Unreal Engine, Unity, and game-dev plugins. Ships with multi-manual routing, Inter typography, IDE-grade syntax highlighting, Blueprint/CVar/Performance/Hotspot blocks, Motion, GSAP ScrollTrigger, Lenis, Canvas particles, and offline Pagefind search.',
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

  features: {
    smoothScroll: true,
    particles: true,
    search: true,
    toc: true,
    prevNext: true,
    copyCode: true,
    scrollProgress: true,
  },

  manuals: [
    {
      id: 'kit',
      name: 'UE Manual Kit',
      tagline: 'Core template guide, interactive showcase components, theming tokens, and GitHub Pages CI/CD.',
      category: 'Core Template',
      version: '1.1.0',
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
    { label: 'Docs Hub', href: '/hub' },
    { label: 'Manual', href: '/docs/getting-started' },
    { label: 'UE Blocks', href: '/docs/components/ue-interactive-blocks' },
    { label: 'Media', href: '/docs/components/media-showcase' },
    { label: 'Changelog', href: '/changelog' },
  ],

  sidebarSections: [
    { id: 'getting-started', label: 'Getting Started', order: 1 },
    { id: 'components', label: 'Kit Components', order: 2 },
    { id: 'guides', label: 'Customization & Deploy', order: 3 },
    { id: 'plugin-overview', label: 'Plugin Manual', order: 1 },
  ],

  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/spikeleez/ue-manual-template',
      icon: 'github',
    },
  ],

  footer: {
    copyright: 'Built with UE Manual Kit — MIT Licensed Template.',
    note: 'Use as a focused single-plugin manual or a multi-plugin studio Documentation Hub — deploy automatically to GitHub Pages.',
    columns: [
      {
        title: 'Documentation',
        links: [
          { label: 'Multi-Plugin Hub', href: '/hub' },
          { label: 'Quickstart & Forking', href: '/docs/getting-started' },
          { label: 'Configuration Reference', href: '/docs/configuration' },
          { label: 'GitHub Pages Deploy', href: '/docs/guides/github-pages' },
        ],
      },
      {
        title: 'Interactive Kit',
        links: [
          { label: 'UE Blueprint, Hotspots & Benchmarks', href: '/docs/components/ue-interactive-blocks' },
          { label: 'Media, Video & Before/After', href: '/docs/components/media-showcase' },
          { label: 'Motion, Scroll & Particles', href: '/docs/components/motion-and-particles' },
          { label: 'Code Formatting & Game-Dev Blocks', href: '/docs/components/gamedev-blocks' },
        ],
      },
      {
        title: 'Resources',
        links: [
          { label: 'Theming & Design Tokens', href: '/docs/guides/theming' },
          { label: 'Changelog', href: '/changelog' },
          {
            label: 'Repository',
            href: 'https://github.com/spikeleez/ue-manual-template',
            external: true,
          },
        ],
      },
    ],
  },
};
