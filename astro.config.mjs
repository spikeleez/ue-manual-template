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
 * 3. Local dev fallback (`http://localhost:4321`, base `/`).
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
        dark: 'github-dark-default',
        light: 'github-light-default',
      },
      defaultColor: false,
      wrap: false,
    },
  },
  vite: {
    build: {
      cssMinify: true,
    },
  },
});
