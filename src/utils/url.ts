/**
 * GitHub Pages subpath-safe URL helpers.
 * Ensures internal links, local images, videos, and Pagefind assets resolve
 * correctly whether deployed at `/` (custom domain or user.github.io) or
 * `/<repo-name>/` (project GitHub Pages).
 */

const EXTERNAL_PROTOCOL_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

export function getBasePath(): string {
  const raw = import.meta.env.BASE_URL || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

/**
 * Prepends Astro's configured `BASE_URL` to internal paths.
 * External URLs, `mailto:`, `tel:`, and hash-only links are returned unchanged.
 */
export function withBase(path: string): string {
  if (!path) return getBasePath();
  if (path.startsWith('#') || EXTERNAL_PROTOCOL_RE.test(path)) {
    return path;
  }

  const base = getBasePath();
  const normalized = path.startsWith('/') ? path.slice(1) : path;

  // Prevent double-prefixing if the caller already passed a base-prefixed path.
  if (base !== '/' && path.startsWith(base)) {
    return path;
  }

  return `${base}${normalized}`;
}

/**
 * Strips the configured base path from a pathname for reliable active-route checks.
 */
export function stripBase(pathname: string): string {
  const base = getBasePath();
  if (base === '/') return pathname || '/';
  const withoutTrailing = base.slice(0, -1);
  if (pathname === withoutTrailing || pathname === base) return '/';
  if (pathname.startsWith(base)) {
    return `/${pathname.slice(base.length)}`;
  }
  return pathname || '/';
}

export function isActivePath(currentPathname: string, targetHref: string): boolean {
  if (EXTERNAL_PROTOCOL_RE.test(targetHref)) return false;
  const current = stripBase(currentPathname).replace(/\/+$/, '') || '/';
  const target = targetHref.replace(/\/+$/, '') || '/';
  if (target === '/') return current === '/';
  return current === target || current.startsWith(`${target}/`);
}
