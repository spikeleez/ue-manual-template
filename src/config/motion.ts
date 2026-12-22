/**
 * Spatial motion tuning
 * ---------------------
 * On/off switches live in `site.config.ts` (`motion`). This file decides HOW things
 * move: which elements react to the scroll, and how heavy each one feels.
 */

/**
 * Elements that react to the scroll and rise into view.
 *
 * Weight goes from 0 (a feather: lags far behind, springs back with a bounce) to
 * 1 (a stone: barely moves). The first matching selector wins, and an element inside
 * another target is skipped. Override one element with `data-weight="0.3"`, and opt a
 * whole subtree out with `data-still`. Never list anything inside a sticky or fixed panel:
 * it does not scroll, so a push from the scroll makes it look loose.
 */
export const MOTION_TARGETS: Array<[selector: string, weight: number]> = [
  ['[data-weight]', 0.5],

  // Cards: light, each one slightly different (see CARD_SPREAD)
  ['.feature-card, .manual-card', 0.26],
  ['.doc-pager a', 0.24],
  ['.release-card', 0.42],

  // Page structure
  ['.section-head, .hub-head, .start-grid > *, .visual-grid > :not(.card-grid)', 0.5],
  ['.manual-title, .groups li', 0.55],

  // Docs: text is heavy so it stays readable while blocks drift around it
  ['.doc-header', 0.8],
  ['.prose > :is(h2, h3, h4)', 0.68],
  ['.prose > :is(.kit-block, astro-island, div, figure, table)', 0.46],
  ['.prose > *', 0.84],
];

/** Neighbouring cards differ by up to this much weight, so a row never moves as one slab. */
export const CARD_SPREAD = 0.16;

/** Physics at weight 0 and weight 1; everything in between is interpolated. */
export const PHYSICS = {
  /** Share of the scroll distance the element is left behind */
  give: [0.3, 0.085],
  /** Spring stiffness (higher returns faster) */
  stiffness: [46, 150],
  /** Damping ratio (1 glides to rest, lower values bounce) */
  damping: [0.86, 1],
  /** Furthest the element can drift, in px */
  travel: [68, 20],
} as const;

/** Parts that follow one after the other when the block around them is revealed. */
export const CASCADE = [
  '.section-head > div > *',
  '.feature-card > *',
  '.manual-body > *',
  '.steps > li',
  '.shortcuts li',
  '.filetree li',
  '.cvars-list li',
  '.params tbody tr',
  '.bp-pins li',
  '.release-card li',
].join(', ');

/** Largest card tilt in degrees; wide elements automatically tilt less. */
export const MAX_TILT = 8;

/** Multiplies every distance and angle per level. */
export const LEVEL_AMOUNT = { full: 1, subtle: 0.42, off: 0 } as const;
