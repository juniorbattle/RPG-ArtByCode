import type { ActionOption } from '../simulation';
import { tx } from '../narrative/text';
import { el, esc } from './style';
import { BREATH_MS } from '../input/press';

/** What asks before it happens (the operator's play-test of 04/12/2026, word for word « lorsque nous interragissons avec les pnjs il y a des actions/evenements qui s'activent
 *  automatiquement sans meme confirmer, il y a clairement un probleme de panel UI et activaation d'event »; journal Passe MA1): every action that spends a slot or coins, starts a
 *  fight, a theft, a challenge or an event, accepts a quest, or cannot be undone, asks first, as the sale already did (IA-07, journal Passe IA2). One press stays for what costs
 *  nothing and is taken back at once: walking to a place, talking, wearing and taking off, the four skills and their order, the plan's conditions, the way of deciding, a scene
 *  seen. The question takes the place of the lines it was asked from: « Yes » (focused, deaf for a moment: the press that asked never answers) and « No » (Esc). */

/** the actions one press does (everything else asks) */
export const ONE_PRESS: ReadonlySet<string> = new Set(['move', 'talk', 'equip', 'unequip', 'setLoadout', 'setOrder', 'setTactic', 'setMode', 'watched']);

/** does this offer ask before it is done? */
export function needsConfirm(o: Pick<ActionOption, 'action' | 'cost' | 'coins' | 'later'>): boolean {
  return !!o.cost || !!o.coins || !!o.later || !ONE_PRESS.has(o.action.type);
}

const coinWord = (n: number): string => tx(n === 1 ? 'ui.coin' : 'ui.coinsN', { n });

/** what saying yes does, in words: the slot, the fight that follows, the coins, what it pays, `more` (a theft's risk, a quest's deadline); else that it cannot be undone */
export function confirmLines(o: Pick<ActionOption, 'cost' | 'coins' | 'later' | 'gain'>, more: string[] = []): string[] {
  const out: string[] = [];
  if (o.later) out.push(tx('ui.confirm.sand'));
  else if (o.cost) out.push(tx('ui.confirm.slot'));
  if (o.coins) out.push(tx('ui.confirm.coins', { coins: coinWord(o.coins) }));
  if (o.gain) out.push(tx('ui.confirm.gain', { coins: coinWord(o.gain) }));
  out.push(...more);
  if (!out.length) out.push(tx('ui.confirm.final'));
  return out;
}

export interface Question {
  /** the panel: Esc (the pad's B) on it answers « No » and goes no further */
  root: HTMLElement;
  /** what holds the lines: they give way to the question and come back on « No » */
  box: HTMLElement;
  /** what is asked about: the action's words */
  title: string;
  lines: string[];
  yes: () => void;
  /** where the keyboard goes back on « No » */
  line?: HTMLElement | null;
}

/** asks in place of the lines of `box` */
export function askIn(q: Question): void {
  const saved = [...q.box.children], at = performance.now();
  const head = el('p', 'pm-sub pm-ask', esc(tx('ui.confirm.head'))), what = el('p', 'pm-ask-what', esc(q.title));
  const why = q.lines.map((t) => el('p', 'pm-sub', esc(t)));
  const yes = el('button', 'pm-btn primary', `<span>${esc(tx('ui.confirm.yes'))}</span>`), no = el('button', 'pm-btn', `<span>${esc(tx('ui.confirm.no'))}</span>`);
  yes.dataset.confirm = 'yes'; no.dataset.confirm = 'no';
  const done = (): void => { q.root.removeEventListener('keydown', onEsc, true); };
  const back = (): void => { done(); q.box.replaceChildren(...saved); q.line?.focus(); };
  const onEsc = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); back(); } };
  q.root.addEventListener('keydown', onEsc, true);
  // the press that asked never answers (a second press of a hurried hand is the same intention, not a new one)
  yes.addEventListener('click', () => { if (performance.now() - at < BREATH_MS) return; done(); q.yes(); });
  no.addEventListener('click', back);
  q.box.replaceChildren(head, what, ...why, yes, no);
  yes.focus();
}
