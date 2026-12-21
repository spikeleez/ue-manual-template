/**
 * Central Site Configuration
 * --------------------------
 * Fork this template and customize everything in this single file.
 * No plugin name, color accent, navigation link, or engine metadata is hardcoded
 * in layouts or components — every value flows from here and `src/styles/tokens.css`.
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
    /** Display name of your plugin, tool, or documentation kit */
    name: string;
    /** Short label shown next to the logo mark (e.g. "UE 5.x Docs") */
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
    badge: 'v1.0 Template',
    tagline: 'Modular Documentation & Showcase Foundation for Unreal Engine & Game-Dev Plugins',
    description:
      'A fork-ready static documentation and product showcase kit engineered for Unreal Engine, Unity, and game-dev tools. Ships with Motion, GSAP ScrollTrigger, Lenis, Canvas particles, screenshot lightbox, video showcase, before/after compare, and offline Pagefind search — ready for GitHub Pages.',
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

  nav: [
    { label: 'Docs', href: '/docs/getting-started' },
    { label: 'Components', href: '/docs/components/media-showcase' },
    { label: 'Motion & Scroll', href: '/docs/components/motion-and-particles' },
    { label: 'Changelog', href: '/changelog' },
  ],

  sidebarSections: [
    { id: 'getting-started', label: 'Getting Started', order: 1 },
    { id: 'components', label: 'Kit Components', order: 2 },
    { id: 'guides', label: 'Customization & Deploy', order: 3 },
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
    note: 'Fork this repository, edit site.config.ts, write MDX docs, and deploy automatically to GitHub Pages.',
    columns: [
      {
        title: 'Documentation',
        links: [
          { label: 'Quickstart & Forking', href: '/docs/getting-started' },
          { label: 'Configuration Reference', href: '/docs/configuration' },
          { label: 'GitHub Pages Deploy', href: '/docs/guides/github-pages' },
        ],
      },
      {
        title: 'Kit Modules',
        links: [
          { label: 'Media, Video & Lightbox', href: '/docs/components/media-showcase' },
          { label: 'Motion, Scroll & Particles', href: '/docs/components/motion-and-particles' },
          { label: 'Unreal / Game-Dev Blocks', href: '/docs/components/gamedev-blocks' },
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
