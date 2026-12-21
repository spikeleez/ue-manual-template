import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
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

/**
 * Zero-dependency Shiki transformer adding IDE-grade code block features:
 * - `title="Source/MyPlugin/MyActor.h"` -> IDE filename header
 * - `{2,5-8}` -> Line highlighting
 * - `numbers` or multi-line C++/HLSL/TS/C# blocks -> Line numbers
 * - `// [!code ++]` / `// [!code --]` or `diff` blocks -> Diff line highlights
 */
const ideCodeTransformer = {
  name: 'ue-kit-ide-code',
  pre(node) {
    const meta = this.options.meta?.__raw || '';
    const lang = this.options.lang || 'text';
    node.properties['data-language'] = lang;

    const titleMatch = meta.match(/title=(?:"([^"]+)"|'([^']+)'|(\S+))/);
    const title = titleMatch?.[1] || titleMatch?.[2] || titleMatch?.[3];
    if (title) {
      node.properties['data-title'] = title;
    }

    const lineCount = (this.source || '').trimEnd().split('\n').length;
    const hideNumbers = /\bno-?numbers\b/i.test(meta);
    const forceNumbers = /\bnumbers\b/i.test(meta);
    if (!hideNumbers && (forceNumbers || (lineCount >= 3 && lang !== 'text' && lang !== 'plaintext'))) {
      node.properties['data-line-numbers'] = 'true';
    }
  },
  line(node, lineNumber) {
    const meta = this.options.meta?.__raw || '';
    const highlighted = parseHighlightLines(meta);
    if (highlighted.has(lineNumber)) {
      node.properties['data-highlighted'] = 'true';
    }

    const rawLine = (this.source || '').split('\n')[lineNumber - 1] || '';
    const isDiff = this.options.lang === 'diff' || /\bdiff\b/.test(meta);
    if (isDiff) {
      if (rawLine.startsWith('+') && !rawLine.startsWith('+++')) {
        node.properties['data-diff'] = 'add';
      } else if (rawLine.startsWith('-') && !rawLine.startsWith('---')) {
        node.properties['data-diff'] = 'remove';
      }
    } else if (rawLine.includes('[!code ++]')) {
      node.properties['data-diff'] = 'add';
    } else if (rawLine.includes('[!code --]')) {
      node.properties['data-diff'] = 'remove';
    }
  },
};

const { site, base } = resolveGitHubPagesConfig();

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    react(),
    mdx(),
    sitemap(),
  ],
  markdown: {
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
