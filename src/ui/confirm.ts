import type { ActionOption } from '../simulation';
import { tx } from '../narrative/text';
import { el, esc } from './style';
import { BREATH_MS } from '../input/press';
import { icon } from './design/icons';
import type { Look } from './design/choice';

/** What asks before it happens (the operator's play-test of 04/12/2026, word for word « lorsque nous interragissons avec les pnjs il y a des actions/evenements qui s'activent
 *  automatiquement sans meme confirmer, il y a clairement un probleme de panel UI et activaation d'event »; journal Passe MA1): every action that spends a slot or coins, starts a
 *  fight, a theft, a challenge or an event, accepts a quest, or cannot be undone, asks first, as the sale already did (IA-07, journal Passe IA2). One press stays for what costs
 *  nothing and is taken back at once: walking to a place, talking, wearing and taking off, the four skills and their order, the plan's conditions, the way of deciding, a scene
 *  seen. The question takes the place of the lines it was asked from: « Yes » and « No » (Esc). The refusal is preselected (the operator's « « Non » partout » of 04/12/2026,
 *  journal Passe DA2): a press that has not moved does nothing to the game, « Yes » is one arrow away, and both answers are deaf for a moment (the press that asked never
 *  answers). */

/** the actions one press does (everything else asks) */
export const ONE_PRESS: ReadonlySet<string> = new Set(['move', 'talk', 'equip', 'unequip', 'setLoadout', 'setOrder', 'watched']);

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
  /** the colour and sign of what « Yes » does (journal Passe HD2); absent: a plain going on */
  look?: Look;
}

/** a question's two answers, the same wherever one is asked (a town's confirmation, a sale, the gear page): the keyboard goes to the refusal; the four arrows (the pad's
 *  D-pad) go from one to the other; Esc (the pad's B) refuses at once; a press on either within a breath of the question does nothing. Returns what takes the question's
 *  listener off, for a caller that closes it another way */
export function armQuestion(root: HTMLElement, yes: HTMLButtonElement, no: HTMLButtonElement, on: { yes: () => void; no: () => void }): () => void {
  const at = performance.now();
  const done = (): void => { root.removeEventListener('keydown', keys, true); };
  const refuse = (): void => { done(); on.no(); };
  const keys = (e: KeyboardEvent): void => {
    const arrow = e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight';
    if (!arrow && e.key !== 'Escape') return;
    e.preventDefault(); e.stopPropagation();
    if (arrow) (document.activeElement === no ? yes : no).focus(); else refuse();
  };
  const heard = (): boolean => performance.now() - at >= BREATH_MS;
  yes.addEventListener('click', () => { if (!heard()) return; done(); on.yes(); });
  no.addEventListener('click', () => { if (heard()) refuse(); });
  root.addEventListener('keydown', keys, true);
  no.focus();
  return done;
}

/** asks in place of the lines of `box` */
export function askIn(q: Question): void {
  const saved = [...q.box.children];
  const head = el('p', 'pm-sub pm-ask', esc(tx('ui.confirm.head'))), what = el('p', 'pm-ask-what', esc(q.title));
  const why = q.lines.map((t) => el('p', 'pm-sub', esc(t)));
  // neither is the page's primary button: the accent says the one the keyboard is on
  // « Yes » wears its own look, else the colour of the line it was asked from
  const from = [...(q.line?.classList ?? [])].find((c) => c.startsWith('tk-'))?.slice(3);
  const [tint, sign] = q.look ?? [from ?? 'guard', 'play'] as Look;
  const yes = el('button', `pm-btn tk-${tint}`, `<span>${esc(tx('ui.confirm.yes'))}</span>${icon(sign, 'lead')}`), no = el('button', 'pm-btn tk-gold', `<span>${esc(tx('ui.confirm.no'))}</span>${icon('exit', 'lead')}`);
  yes.dataset.confirm = 'yes'; no.dataset.confirm = 'no';
  q.box.replaceChildren(head, what, ...why, yes, no);
  armQuestion(q.root, yes, no, { yes: q.yes, no: () => { q.box.replaceChildren(...saved); q.line?.focus(); } });
}
