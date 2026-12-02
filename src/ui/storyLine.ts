import { tx } from '../narrative/text';
import { keyCap } from '../input/caps';
import { el } from './style';
import { lineSecs, type Cue, type StoryKey } from './opening';

/** The opening's narration on screen (the operator's OR-2 « A · Une ligne au pied de l’image, sur un voile, pendant le survol », journal Passe OV4): one line at a time in the
 *  title font, ivory, centred over a band of the veil rising from the foot of the screen (direction A « Voile »: no box, no shadow). Shared by the survey
 *  (src/ui/playOpening.ts) and the quay's shot (src/ui/playTown.ts). */

const CSS = `
.op-story{position:fixed;z-index:30;left:0;right:0;bottom:0;display:flex;justify-content:center;align-items:flex-end;padding:clamp(48px,14vh,120px) 16px 76px;pointer-events:none}
.op-story i{position:absolute;inset:0;background:var(--ds-grad-b);opacity:0}
.op-story p{position:relative;margin:0;max-width:min(1100px,100%);text-align:center;font:400 var(--ds-fs-title)/1.35 var(--ds-title);color:var(--ds-ivory);text-wrap:balance;opacity:0}
@media (max-width:700px),(max-height:480px){.op-story{padding-bottom:70px}}
.op-skip{position:fixed;z-index:45;right:var(--ds-gutter,24px);bottom:max(18px,env(safe-area-inset-bottom,0px));display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 14px;font:400 var(--ds-fs-small)/1 var(--ds-text);color:var(--ds-ivory);background:var(--ds-veil);border:0;border-radius:0;cursor:pointer;opacity:0;transition:opacity .6s}
.op-skip.on{opacity:.9}
.op-skip:hover,.op-skip:focus{opacity:1;outline:0;text-decoration:underline 1px var(--ds-accent);text-underline-offset:6px}
`;

/** a line's words in the language in use, the player's name in the last one */
export const storyText = (key: StoryKey, name: string): string => tx(key, { name });
/** how long each line stays, by its words in the language in use */
export const storySecs = (name: string) => (key: StoryKey): number => lineSecs(storyText(key, name));

export interface StoryLine {
  /** the line due (none between two), its opacity and the veil's */
  show(cue: Cue | null, opacity: number, veil: number): void;
  remove(): void;
  /** the key of the line on screen (the proofs) */
  readonly key: StoryKey | null;
  readonly opacity: number;
}

function styles(): void { if (!document.getElementById('op-story-css')) { const s = document.createElement('style'); s.id = 'op-story-css'; s.textContent = CSS; document.head.appendChild(s); } }

/** the button that passes the opening, at the foot on the right: out of the keyboard's reach (Enter, Space and the pad's A, which a player presses to go on, never pass it by
 *  mistake; Esc and the pad's B do, a click on the button too) */
export function skipButton(onPass: () => void): HTMLButtonElement {
  styles();
  const skip = el('button', 'pm op-skip', `${keyCap('Esc')}<span>${tx('open.skip')}</span>`);
  skip.type = 'button'; skip.tabIndex = -1;
  skip.addEventListener('click', onPass);
  document.body.appendChild(skip);
  return skip;
}

/** Esc, or the pad's B or Start, passes the opening (the pad layer speaks in pages, dialogues and duels, not here: a press of those two buttons is read once; A, which goes on,
 *  passes nothing). `poll` is called once a frame; `off` gives the keys back */
export function passKeys(onPass: () => void): { poll: () => void; off: () => void } {
  const onKey = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape' || e.repeat) return;
    e.preventDefault(); e.stopPropagation();
    onPass();
  };
  window.addEventListener('keydown', onKey, true);
  let padWas = false;
  return {
    poll(): void {
      const pads = (typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : []) as ArrayLike<Gamepad | null>;
      let down = false;
      for (let i = 0; i < pads.length; i++) { const g = pads[i]; if (g && (g.buttons[1]?.pressed || g.buttons[9]?.pressed)) down = true; }
      if (down && !padWas) onPass();
      padWas = down;
    },
    off(): void { window.removeEventListener('keydown', onKey, true); },
  };
}

export function storyLine(name: string): StoryLine {
  styles();
  const box = el('div', 'pm op-story', '<i></i><p aria-live="polite"></p>');
  document.body.appendChild(box);
  const band = box.querySelector('i') as HTMLElement, line = box.querySelector('p') as HTMLElement;
  let key: StoryKey | null = null, op = 0;
  return {
    show(cue, opacity, veil): void {
      if (cue && cue.key !== key) { key = cue.key; line.textContent = storyText(cue.key, name); }
      if (!cue) key = null;
      op = cue ? opacity : 0;
      line.style.opacity = String(op);
      band.style.opacity = String(veil);
    },
    remove(): void { box.remove(); },
    get key() { return key; },
    get opacity() { return op; },
  };
}
