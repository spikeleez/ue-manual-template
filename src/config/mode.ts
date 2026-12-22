import template from '../../template.json';

/**
 * `example` builds the showcase in `examples/`; `cleared` builds your own site from
 * `src/config/site.config.ts` and `src/content/`. Switch with `npm run template:cleared`
 * and `npm run template:example`, or for one run with the TEMPLATE_MODE variable.
 */
export const templateMode = process.env.TEMPLATE_MODE || template.mode;

export const isExample = templateMode === 'example';

/** Where the pages and the configuration of the current mode live. */
export const contentRoot = isExample ? 'examples/content' : 'src/content';
export const configPath = isExample ? 'examples/site.config.ts' : 'src/config/site.config.ts';
