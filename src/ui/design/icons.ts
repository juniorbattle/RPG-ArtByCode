/** The interface's own icons (journal Passe HD1, a trial on its branch: « HD-2D Ennobli + Accents patinés »): drawn here as SVG paths on a 16 x 16 grid, one colour (`currentColor`), never a
 *  Unicode glyph outside the fonts' subset. Decorative only: each one sits beside its word or its number, so it holds no text of its own. Pure data (the unit tests read it in Node). */

const PATHS = {
  /** the families of a skill */
  offensive: '<path d="M14 2v3.2L8 11.2 4.8 8 10.8 2z"/><path d="M2.4 8.8 7.2 13.6 6 14.8 4.8 13.6 3 15.4.6 13 2.4 11.2 1.2 10z"/>',
  defensive: '<path d="M8 1l6 2v4.4c0 3.7-2.5 6.3-6 7.6C4.500 13.7 2 11.100 2 7.4V3z"/>',
  support: '<path d="M8 .8l1.8 5.4 5.400 1.8-5.400 1.8L8 15.200 6.2 9.8.800 8l5.400-1.8z"/>',
  /** a harmful state */
  poison: '<path fill-rule="evenodd" d="M8 .8c2.6 3.6 5.200 6.600 5.200 9.200a5.200 5.200 0 0 1-10.4 0C2.800 7.400 5.400 4.400 8 .8zM5.900 8.700a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zm4.200 0a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800z"/>',
  burn: '<path d="M8.700.8C9.500 4 3.600 5.600 3.600 10.4a4.400 4.400 0 0 0 8.800 0c0-2-.9-3.300-2-4.200.200 1.700-.6 2.600-1.300 2.600.5-2.900 1.100-5.800-.4-8z"/>',
  blind: '<path fill-rule="evenodd" d="M.8 8C2.700 4.900 5.200 3.400 8 3.400S13.300 4.900 15.200 8c-1.900 3.100-4.400 4.600-7.200 4.600S2.700 11.100.8 8zM8 5.6a2.400 2.400 0 1 0 0 4.800 2.400 2.400 0 0 0 0-4.800z"/><path d="M13.2 1.2l1.600 1.600-12 12-1.600-1.600z"/>',
  bleed: '<path d="M5.4 1.200C7 3.900 9 6 9 8.400a3.600 3.600 0 0 1-7.200 0C1.800 6 3.800 3.900 5.400 1.200zm6.200 6c1.200 1.900 2.600 3.500 2.600 5.100a2.600 2.600 0 0 1-5.200 0c0-1.6 1.400-3.200 2.600-5.100z"/>',
  curse: '<path d="M8.6 1.200a7 7 0 1 0 6 10.4 5.700 5.700 0 0 1-6-10.400z"/><circle cx="11.700" cy="4.200" r="1.600"/>',
  paralysis: '<path d="M9.800.800 2.800 9.400h4L5.800 15.200l7.4-9H9z"/>',
  /** what protects or quickens, the opening, the break, the answers */
  ward: '<path fill-rule="evenodd" d="M8 1l6 2v4.4c0 3.700-2.5 6.300-6 7.600-3.500-1.300-6-3.900-6-7.600V3zm0 2.1L4 4.5v2.9c0 2.500 1.500 4.400 4 5.500z"/>',
  boost: '<path d="M8 1.200l6.200 5.600-1.700 1.800L8 4.600 3.500 8.6 1.800 6.800zm0 6.200 6.200 5.600-1.700 1.800L8 10.800l-4.5 4-1.700-1.8z"/>',
  open: '<path fill-rule="evenodd" d="M7 .6h2v2.500a5 5 0 0 1 3.900 3.900h2.500v2h-2.500A5 5 0 0 1 9 12.900v2.500H7v-2.500A5 5 0 0 1 3.100 9H.6V7h2.500A5 5 0 0 1 7 3.100zm1 4.600a2.800 2.800 0 1 0 0 5.600 2.800 2.800 0 0 0 0-5.600z"/>',
  brk: '<path d="M8 .6l2 4.700 5.200-.6-3.700 3.6 2.7 4.700-5.100-1.500L7 15.400 6 10.900l-5.200.4L4.400 7.700 1.8 3l5.100 1.600z"/>',
  dodge: '<path d="M1 3.600h7.6a1 1 0 1 0-1-1.2H6.100A2.500 2.500 0 1 1 8.6 5.2H1zm0 3.6h11.400a2.800 2.8 0 1 1-2.8 3.1h1.6a1.200 1.200 0 1 0 1.2-1.4H1zm0 3.800h6v1.6H1z"/>',
  /** the low health, the heal, the two ends of a bout */
  low: '<path fill-rule="evenodd" d="M8 1 15.400 14.4H.6zM7 5.8v4.4h2V5.8zm0 5.6v1.8h2v-1.8z"/>',
  heal: '<path d="M6 1.600h4V6h4.4v4H10v4.400H6V10H1.6V6H6z"/>',
  crown: '<path d="M1.2 4.4 5 7.2 8 1.8l3 5.400 3.800-2.800L13.3 11.4H2.7zM2.8 12.6h10.4v2H2.8z"/>',
  broken: '<path d="M14.6 1.4v3.3L10.4 9 8.9 7.5l1.3-1.3-1.8-1.6L11.6 1.4zM5.9 8.6l1.5 1.5-1.5 1.5 1.2 1.2-1.2 1.2-1.5-1.5L2.6 14.3.8 12.5 2.6 10.7 1.1 9.200l1.2-1.2 1.2 1.2z"/>',
} as const;

export type IconName = keyof typeof PATHS;
export const ICON_NAMES = Object.keys(PATHS) as IconName[];

/** one icon as markup, sized to the text beside it (`.ds-ic`, src/ui/design/system.ts) */
export const icon = (name: IconName, cls = ''): string => `<svg class="ds-ic${cls ? ` ${cls}` : ''}" viewBox="0 0 16 16" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;
