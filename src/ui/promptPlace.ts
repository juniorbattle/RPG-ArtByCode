/** Where the talk prompt goes so that its words never lie on the corner's keys: the day's bout makes them long and they reached under the
 *  centred prompt (journal Passe AU7). It stays centred at the foot while there is room; else it moves left, as far as the screen's edge;
 *  with no room there, it stands above them. The corner is the keys and, while it shows, the preview above them. Pure: the page measures,
 *  this decides. */

/** what is read of an element, in the window's pixels (the veil's padding left out) */
export interface Box { left: number; right: number; top: number; bottom: number }

/** the clear space kept between the prompt's words and the keys', and to the screen's left edge */
export const PROMPT_GAP = 24;
export const PROMPT_EDGE = 12;

/** `words`: the prompt's where the style centres it; `keys`: the corner's. `shift`: pixels to the left; `lift`: pixels up */
export function promptPlace(words: Box, keys: Box): { shift: number; lift: number } {
  const sameRows = words.top < keys.bottom && keys.top < words.bottom;
  const over = words.right + PROMPT_GAP - keys.left;
  if (!sameRows || over <= 0) return { shift: 0, lift: 0 };
  if (words.left - over >= PROMPT_EDGE) return { shift: over, lift: 0 };
  return { shift: 0, lift: words.bottom - keys.top + PROMPT_GAP / 2 };
}
