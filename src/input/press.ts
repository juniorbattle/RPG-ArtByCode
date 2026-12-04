/** Two guards on a press that was not meant (the operator's play-test of 04/12/2026, word for word « lorsque nous interragissons avec les pnjs il y a des actions/evenements qui s'activent
 *  automatiquement sans meme confirmer »; journal Passe MA1):
 *  - a panel that comes up by itself takes no press for a moment (`breathe`): the press the player meant for what was there before never answers it;
 *  - a held Enter never presses the button in focus again and again (`installPressGuards`: a browser repeats the click of a focused button while Enter stays down).
 *  The confirmations themselves are src/ui/confirm.ts. */

/** how long a press waits on a panel that came up by itself, and on a question just asked (the sale's own breath, IA-07, journal Passe IA2) */
export const BREATH_MS = 400;

/** what presses the button in focus: a click, Enter, Space */
export const activates = (e: Event): boolean => e.type === 'click' || ['Enter', ' '].includes((e as KeyboardEvent).key);

/** `root` takes no click and no key for `ms`: the clicks and the keys are stopped before they reach its buttons or the scene's listeners; `only` the events it says
 *  (the duel's pause stops what presses a button and lets a skill's key through: CM-10) */
export function breathe(root: HTMLElement, ms = BREATH_MS, only: (e: Event) => boolean = () => true): void {
  const until = performance.now() + ms;
  const stop = (e: Event): void => {
    if (performance.now() >= until || !only(e)) return;
    e.preventDefault(); e.stopImmediatePropagation();
  };
  root.addEventListener('click', stop, true);
  root.addEventListener('keydown', stop, true);
  setTimeout(() => { root.removeEventListener('click', stop, true); root.removeEventListener('keydown', stop, true); }, ms + 50);
}

let installed = false;
/** once a page: a repeated Enter (held) does not click the focused button again */
export function installPressGuards(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter' && e.target instanceof HTMLButtonElement) e.preventDefault(); }, true);
}
