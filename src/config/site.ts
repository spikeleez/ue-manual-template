/** The configuration in use. Import it from here, never from `site.config.ts` directly. */
import { isExample } from './mode';
import { siteConfig as ownConfig } from './site.config';
import type { SiteConfig } from './types';

export * from './types';

// A glob instead of an import: the folder may have been removed
const examples = import.meta.glob<{ siteConfig: SiteConfig }>('/examples/site.config.ts', {
  eager: true,
});

export const siteConfig: SiteConfig =
  (isExample && Object.values(examples)[0]?.siteConfig) || ownConfig;
