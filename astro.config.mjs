import { readFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';

/**
 * Automatically derives `site` and `base` for GitHub Pages deployments.
 *
 * Priority order:
 * 1. Explicit `SITE_URL` / `BASE_PATH` environment variables (custom domain or manual override).
 * 2. GitHub Actions `GITHUB_REPOSITORY` (e.g. `owner/repo` -> `https://owner.github.io/repo`).
 *    - If `repo` is `<owner>.github.io`, `base` automatically resolves to `/`.
 * 3. Local dev fallback (`https://example.github.io`, base `/`).
 */
function resolveGitHubPagesConfig() {
  const customSite = process.env.SITE_URL?.trim();
  const customBase = process.env.BASE_PATH?.trim();

  if (customSite) {
    return {
      site: customSite.replace(/\/+$/, ''),
      base: customBase || '/',
    };
  }

  const githubRepo = process.env.GITHUB_REPOSITORY;
  if (githubRepo && githubRepo.includes('/')) {
    const [owner, repo] = githubRepo.split('/');
    const isUserSite = repo.toLowerCase() === `${owner.toLowerCase()}.github.io`;
    return {
      site: `https://${owner}.github.io`,
      base: customBase || (isUserSite ? '/' : `/${repo}`),
    };
  }

  return {
    site: 'https://example.github.io',
    base: customBase || '/',
  };
}

/**
 * Parses fence line-highlight ranges like `{1,3-5}` into a 1-indexed Set of line numbers.
 */
function parseHighlightLines(meta) {
  const highlighted = new Set();
  if (!meta) return highlighted;
  const match = meta.match(/\{([\d,\s-]+)\}/);
  if (!match) return highlighted;

  for (const part of match[1].split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes('-')) {
      const [startStr, endStr] = trimmed.split('-');
      const start = Number(startStr);
      const end = Number(endStr);
      if (Number.isFinite(start) && Number.isFinite(end)) {
        for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
          highlighted.add(i);
        }
      }
    } else {
      const num = Number(trimmed);
      if (Number.isFinite(num)) highlighted.add(num);
    }
  }
  return highlighted;
}

const LANGUAGE_LABELS = {
  cpp: 'C++',
  'c++': 'C++',
  csharp: 'C#',
  cs: 'C#',
  hlsl: 'HLSL',
  glsl: 'GLSL',
  ini: 'INI',
  ts: 'TypeScript',
  js: 'JavaScript',
  tsx: 'TSX',
  bash: 'Shell',
  sh: 'Shell',
  powershell: 'PowerShell',
  python: 'Python',
  json: 'JSON',
  yaml: 'YAML',
  mdx: 'MDX',
  md: 'Markdown',
  css: 'CSS',
  astro: 'Astro',
  diff: 'Diff',
  text: 'Text',
  plaintext: 'Text',
};

const el = (tagName, properties, children = []) => ({
  type: 'element',
  tagName,
  properties,
  children: children.map((child) =>
    typeof child === 'string' ? { type: 'text', value: child } : child
  ),
});

// Trailing `// [!code ++]`, `# [!code --]`, `<!-- [!code ++] -->`, ...
const DIFF_MARKER = /\s*(?:\/\/|\/\*|#|;|--|<!--)?\s*\[!code (\+\+|--)\]\s*(?:\*\/|-->)?\s*$/;

/** One Light colors that miss 4.5:1 on our light code background, darkened in hue. */
const LIGHT_CONTRAST = {
  '#A0A1A7': '#6B7280',
  '#50A14F': '#2F7034',
  '#C18401': '#8F5505',
  '#986801': '#855A00',
  '#E45649': '#B8322A',
  '#0184BC': '#0B6C8F',
  '#4078F2': '#2A5FD0',
};

/**
 * Zero-dependency Shiki transformer that renders every fence as an IDE window
 * at build time (no layout shift, works without JavaScript):
 * - `title="Source/MyPlugin/MyActor.h"` -> filename in the header
 * - `{2,5-8}` -> highlighted lines
 * - line numbers on blocks of 3+ lines (`no-numbers` hides, `numbers` forces)
 * - `diff` fences, or `// [!code ++]` / `// [!code --]` markers -> added/removed lines
 */
const ideCodeTransformer = {
  name: 'ue-kit-ide-code',
  preprocess(code) {
    const diff = new Map();
    const lines = code.split('\n').map((line, index) => {
      const match = line.match(DIFF_MARKER);
      if (!match) return line;
      diff.set(index + 1, match[1] === '++' ? 'add' : 'remove');
      return line.replace(DIFF_MARKER, '');
    });
    this.meta.diffLines = diff;
    this.meta.highlighted = parseHighlightLines(this.options.meta?.__raw);
    return lines.join('\n');
  },
  span(node) {
    const { style } = node.properties;
    if (typeof style !== 'string') return;
    node.properties.style = style.replace(
      /(--shiki-light:)(#[0-9a-f]{6})/i,
      (_, name, color) => name + (LIGHT_CONTRAST[color.toUpperCase()] ?? color)
    );
  },
  line(node, lineNumber) {
    if (this.meta.highlighted?.has(lineNumber)) node.properties['data-highlighted'] = '';

    let diff = this.meta.diffLines?.get(lineNumber);
    if (!diff && this.options.lang === 'diff') {
      const raw = this.source.split('\n')[lineNumber - 1] ?? '';
      if (raw.startsWith('+') && !raw.startsWith('+++')) diff = 'add';
      else if (raw.startsWith('-') && !raw.startsWith('---')) diff = 'remove';
    }
    if (diff) node.properties['data-diff'] = diff;
  },
  root(root) {
    const pre = root.children.find((child) => child.type === 'element' && child.tagName === 'pre');
    if (!pre) return;

    const meta = this.options.meta?.__raw ?? '';
    const lang = (this.options.lang || 'text').toLowerCase();
    const label = LANGUAGE_LABELS[lang] ?? lang.toUpperCase();
    const titleMatch = meta.match(/title=(?:"([^"]+)"|'([^']+)'|(\S+))/);
    const title = titleMatch?.[1] ?? titleMatch?.[2] ?? titleMatch?.[3];

    const lineCount = this.source.trimEnd().split('\n').length;
    const hideNumbers = /\bno-?numbers\b/i.test(meta);
    const forceNumbers = !hideNumbers && /\bnumbers\b/i.test(meta);
    const isPlain = lang === 'text' || lang === 'plaintext' || lang === 'bash' || lang === 'sh';
    if (forceNumbers || (!hideNumbers && !isPlain && lineCount >= 3)) {
      pre.properties['data-line-numbers'] = '';
    }

    const dots = el('span', { class: 'window-dots', 'aria-hidden': 'true' }, [
      el('i', {}),
      el('i', {}),
      el('i', {}),
    ]);
    const header = el('div', { class: 'code-head', 'data-pagefind-ignore': '' }, [
      dots,
      el('span', { class: title ? 'code-title' : 'code-title code-title-lang' }, [title ?? label]),
      ...(title ? [el('span', { class: 'code-lang' }, [label])] : []),
      el('button', { type: 'button', class: 'copy-btn', 'data-copy-code': '' }, ['Copy']),
    ]);
    root.children = [el('div', { class: 'code-window kit-block' }, [header, pre])];
  },
};

const { site, base } = resolveGitHubPagesConfig();

/** Prefixes `[links](/docs/x)` and `![images](/media/x.jpg)` in Markdown with the site base. */
const markdownBasePath = {
  name: 'ue-kit-markdown-base-path',
  element: {
    filter: ['a', 'img'],
    visit(node, ctx) {
      const key = node.tagName === 'a' ? 'href' : 'src';
      const url = node.properties?.[key];
      const prefix = base.replace(/\/+$/, '');
      if (!prefix || typeof url !== 'string' || !/^\/(?!\/)/.test(url)) return;
      if (url === prefix || url.startsWith(`${prefix}/`)) return;
      ctx.setProperty(node, key, prefix + url);
    },
  },
};

const templateFile = new URL('./template.json', import.meta.url);

/** `example` shows the showcase in `examples/`, `cleared` your own site. See `src/config/mode.ts`. */
const templateMode = {
  name: 'ue-kit-template-mode',
  hooks: {
    // `npm run template:*` while the dev server runs: restart it with the other content
    'astro:config:setup': ({ addWatchFile }) => addWatchFile(templateFile),
    'astro:build:done': async ({ dir }) => {
      const mode = process.env.TEMPLATE_MODE || JSON.parse(readFileSync(templateFile, 'utf8')).mode;
      if (mode !== 'example') await rm(new URL('examples/', dir), { recursive: true, force: true });
    },
  },
};

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'ignore',
  // Pages load while the pointer is still over the link, so transitions start at once
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [
    react(),
    mdx(),
    templateMode,
    sitemap({ filter: (page) => !/\/dev\/?$/.test(page) }),
  ],
  markdown: {
    processor: satteri({ hastPlugins: [markdownBasePath] }),
    shikiConfig: {
      themes: {
        dark: 'one-dark-pro',
        light: 'one-light',
      },
      defaultColor: false,
      wrap: false,
      transformers: [ideCodeTransformer],
    },
  },
  vite: {
    build: {
      cssMinify: true,
    },
  },
});
