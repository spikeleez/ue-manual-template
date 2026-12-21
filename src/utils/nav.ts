import { siteConfig, type NavItem } from '@config/site.config';
import { isActivePath } from './url';

/** True when 2+ manuals are registered: enables `/hub` and the Manual Switcher. */
export const isHubMode = siteConfig.manuals.length > 1;

export function getNavItems(): NavItem[] {
  return siteConfig.nav.filter((item) => {
    if (item.requires === 'hub') return isHubMode;
    if (item.requires === 'devConsole') return siteConfig.features.devConsole;
    return true;
  });
}

export function isNavItemActive(pathname: string, item: NavItem): boolean {
  if (item.external) return false;
  return isActivePath(pathname, item.match ?? item.href);
}

export interface Crumb {
  label: string;
  href?: string;
}

/** Compact "UE 5.3–5.5" label for a list of engine versions. */
export function formatEngineRange(versions: string[]): string {
  if (versions.length === 0) return '';
  if (versions.length === 1) return versions[0];
  const last = versions[versions.length - 1];
  return `${versions[0]}–${last.replace(/^[^\d]*/, '')}`;
}
