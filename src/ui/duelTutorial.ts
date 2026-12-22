import { num, tx, type TextKey } from '../narrative/text';
import { AUTO_RULES, autoPace, type AutoFighter } from '../combat/auto';
import { AUTO_LIGHT } from '../combat/autoData';
import { autoReactions } from '../combat/autoMatch';
import { el, fillFoot, footBtn } from './style';
import { rich, spotlight, tutorialOn, tutorialStyle } from './tutorial';

/** The first duel's tutorial (the operator's request of 2026-11-09 and his sheet, TU-11 « Pendant le premier duel, figé à chaque première fois »; journal Passe
 *  TU4 for the three-button duel of before), written again for the duel played by the computer (lot 3 of briefs/combat-auto.md § 17.3, journal Passe LC5): in a
 *  version 2 game's bout the replay of the duel's script is held the first time each thing comes up in it, and a band at the foot of the screen says it, the
 *  element of the HUD it speaks of lit as the tour lights its own (TU-2, TU-9). The moments: the duel that plays itself and the order of the four (the bout's
 *  start), a skill charged and its bar, a chain of blows, a guard or a dodge, a skill or a heavy blow landing (the form of the day), a
 *  gauge a third full, a break, ×2 and « Skip » (once the bout has run a while); since lot 2 of « La Brute » (briefs/combat-auto.md § 33.5) an opening (its
 *  fighter's card lit) and a clash. Every number is the duel's own (src/combat/auto.ts, autoData.ts, the bout's
 *  two fighters and their forms; TU-6). Enter (A) takes the bout up again, Esc (B) skips the lessons left. Each lesson once in this browser (TU-9), its memory
 *  beside the tutorial's (never the save); the guide's « The duel » teaches them again at the next bout (TU-7). A browser driven by a tool keeps the bout
 *  without them unless the address asks for it (`tutorial=1`). Fades only (TU-10; the reduced motion is the game's setting, RG-5). */

/** (the lesson of the action points, lot 3's « ap », left with them: the model « La Brute » has none, PB-1) */
export type LessonId = 'start' | 'hand' | 'charge' | 'points' | 'combo' | 'react' | 'answer' | 'crit' | 'form' | 'gauge' | 'break' | 'open' | 'clash' | 'speed';
/** an event of the duel's replay (src/arena/autoView.ts: `commandStart`, `impact`, `break`, `ko`...) */
export type DuelEvent = { type: string } & Record<string, unknown>;
const LESSON: Record<LessonId, { title: TextKey; body: TextKey; lit?: (e?: DuelEvent) => string }> = {
  start: { title: 'tut.duel.start.title', body: 'tut.duel.start.body', lit: () => '#ah-bar .ah-b.slot' },
  // the manual mode's own lesson (the operator's CM-14 « Une dixième leçon à la première fois qu'on joue en manuel », journal Passe CM2): said right after the first, a manual bout only
  hand: { title: 'tut.duel.hand.title', body: 'tut.duel.hand.body', lit: () => '#ah-bar .ah-b.slot' },
  charge: { title: 'tut.duel.charge.title', body: 'tut.duel.charge.body', lit: () => '#ah-ren .ah-ch' },
  // the three lessons of the lot of legibility (the operator's L5-10 « A · Trois leçons (PA, réaction, critique) », journal Passe CC25): the first point gained, the first blow of the opponent's the player can answer, the first critical hit
  points: { title: 'tut.duel.points.title', body: 'tut.duel.points.body', lit: () => '#ah-ren .ah-pa' },
  combo: { title: 'tut.duel.combo.title', body: 'tut.duel.combo.body' },
  react: { title: 'tut.duel.react.title', body: 'tut.duel.react.body' },
  answer: { title: 'tut.duel.answer.title', body: 'tut.duel.answer.body', lit: () => '#ah-marek .ah-ch' },
  crit: { title: 'tut.duel.crit.title', body: 'tut.duel.crit.body' },
  form: { title: 'tut.duel.form.title', body: 'tut.duel.form.body' },
  gauge: { title: 'tut.duel.gauge.title', body: 'tut.duel.gauge.body', lit: (e) => `#ah-${e?.to === 'ren' ? 'ren' : 'marek'} .ah-rs` },
  break: { title: 'tut.duel.break.title', body: 'tut.duel.break.body', lit: (e) => `#ah-${e?.who === 'ren' ? 'ren' : 'marek'} .ah-rs` },
  open: { title: 'tut.duel.open.title', body: 'tut.duel.open.body', lit: (e) => `#ah-${e?.who === 'ren' ? 'ren' : 'marek'} .ah-tags .op` },
  clash: { title: 'tut.duel.clash.title', body: 'tut.duel.clash.body' },
  speed: { title: 'tut.duel.speed.title', body: 'tut.duel.speed.body', lit: () => '#ah-bar .ah-b.ctl' },
};
export const LESSONS = Object.keys(LESSON) as LessonId[];
/** the share of the break gauge (DB5-4's 70) from which its lesson is said: a third, as the duel of before said it */
export const GAUGE_SHARE = 1 / 3;
/** ×2 and « Skip » are said once the bout has run this long (s on the duel's clock): when the first things have been seen and the bout goes on */
export const SPEED_AT = 20;

/** the lessons' memory: a key of its own (the three-button duel's lessons of journal Passe TU4 were kept under `cite-du-tournoi.duel-lessons`; a browser that
 *  saw those hears these) */
const KEY = 'cite-du-tournoi.auto-lessons', OLD_KEY = 'cite-du-tournoi.duel-lessons';
function seen(): LessonId[] { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; } }
function mark(ids: LessonId[]): void { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...seen(), ...ids])])); } catch { /* a private window forgets */ } }
/** the guide's « teach me again » (TU-7): the lessons said again at the next bout */
export function forgetLessons(): void { try { localStorage.removeItem(KEY); localStorage.removeItem(OLD_KEY); } catch { /* nothing to forget */ } }
export const lessonSeen = (id: LessonId): boolean => seen().includes(id);

/** what a lesson's numbers are read from: the bout's two fighters as the duel built them (Ren first), their forms of the day, their names */
export interface LessonDuel { ren: AutoFighter; foe: AutoFighter; form: readonly [number, number]; names: { ren: string; marek: string } }

const pct = (x: number): number => Math.round(x * 100);
/** a form of the day as the match sheet says it (« +14 », « −5 ») */
const signed = (f: number): string => `${f >= 1 ? '+' : '−'}${Math.round(Math.abs(f - 1) * 100)}`;

/** a lesson's text, its numbers from the duel (TU-6); `e` the event that opened it (an opening: whose, how long) */
export function lessonText(id: LessonId, d: LessonDuel, e?: DuelEvent): string {
  const k = LESSON[id].body, R = AUTO_RULES, foe = d.names.marek;
  switch (id) {
    // a manual bout's first lesson says the hand, not the plan
    case 'start': return tx(d.ren.hand ? 'tut.duel.start.handBody' : k, { n: d.ren.skills.length });
    // by hand the bout is not decided before it is played: « Skip » gives the rest of it to the computer
    case 'speed': return tx(d.ren.hand ? 'tut.duel.speed.handBody' : k);
    case 'hand': return tx(k);
    // Ren's light attack's charge at his Speed (DB7-1: × 10 / Speed)
    case 'charge': return tx(k, { light: +(d.ren.light.charge * autoPace(d.ren)).toFixed(2), viv: +d.ren.viv.toFixed(1) });
    case 'combo': return tx(k, { n: AUTO_LIGHT.hits });
    // the points: their cap and start, the dearest and the cheapest price of the skills Ren brings (the game's data)
    case 'points': { const p = d.ren.skills.map((a) => a.price ?? 0).filter((x) => x > 0); return tx(k, { cap: R.pa.cap, start: R.pa.start, plo: p.length ? Math.min(...p) : 0, phi: p.length ? Math.max(...p) : 0 }); }
    // the answers: the guard's and the dodge's price, the parry's last seconds, the opening a parry leaves
    case 'answer': return tx(k, { gcost: R.reaction.guard, dcost: R.reaction.dodge, pwin: num(R.reaction.parryWin), parry: R.parry.open });
    // the critical hit: its chance a point of Speed and at Ren's, its damage
    case 'crit': return tx(k, { crit: num(+(R.crit.perViv * 100).toFixed(2)), mine: num(+(Math.min(1, R.crit.perViv * d.ren.viv) * 100).toFixed(1)), cmul: num(R.crit.mul) });
    case 'react': {
      const rr = autoReactions(d.ren, d.foe), fr = autoReactions(d.foe, d.ren);
      return tx(k, { times: R.react.skillGuard, rr: pct(rr.reduce), fr: pct(fr.reduce), foe, rd: pct(rr.dodge), rg: pct(rr.guard), rgs: pct(rr.guardSkill), fd: pct(fr.dodge), fg: pct(fr.guard) });
    }
    case 'form': return tx(k, { max: pct(R.form), you: signed(d.form[0]), them: signed(d.form[1]), foe });
    case 'gauge': return tx(k, { pct: Math.round(R.gauge.guardMul * 100) });
    case 'break': return tx(k, { stun: R.brk.stun, times: R.brk.dmg });
    case 'open': return tx(k, { who: e?.who === 'ren' ? d.names.ren : foe, secs: Math.round(Number(e?.dur ?? R.opener)), pct: Math.round((R.open.dmg - 1) * 100), opener: R.opener, cut: R.interrupt.open, parry: R.parry.open, whiff: R.whiff });
    case 'clash': return tx(k, { w: R.clash.w });
    default: return tx(k);
  }
}

/** a lesson's title: the first one's says who fights */
export const lessonTitle = (id: LessonId, d: LessonDuel): string => tx(id === 'start' && d.ren.hand ? 'tut.duel.start.handTitle' : LESSON[id].title);

/** which firsts an event of the duel's replay is (the player is `ren`, the opponent `marek`), in the order they are said */
export function lessonsOf(e: DuelEvent): LessonId[] {
  const out: LessonId[] = [];
  // Ren charges a skill (its bar in the accent, its slot lit at the foot)
  if (e.type === 'commandStart' && e.who === 'ren' && e.kind !== 'light') out.push('charge');
  // the opponent charges a skill that strikes, which can be answered (the parry zone shows on its bar)
  else if (e.type === 'answerStart') out.push('answer');
  else if (e.type === 'impact') {
    // a light hit of the player's that lands gives him a point; a critical hit says itself (the blow that took the heavy blow's place: its kind is « heavy », `crit`)
    if (e.from === 'ren' && e.result === 'hit' && (e.kind === 'light' || e.crit === true)) out.push('points');
    if (e.crit === true && e.result === 'hit') out.push('crit');
    if (e.follow === true) out.push('combo');
    // (a blow its striker's blindness made miss is not a dodge: GE-8)
    if (e.result === 'guarded' || (e.result === 'dodged' && !e.miss)) out.push('react');
    // a skill or a heavy blow that lands: the biggest number of the bout so far, the form in it
    if (e.kind !== 'light' && e.result === 'hit') out.push('form');
    // the target's gauge as the HUD shows it at this blow, this blow's share in it (the replay's `resist`, lot 4), a third full
    if (e.result !== 'dodged' && Number(e.resist) >= AUTO_RULES.gauge.max * GAUGE_SHARE) out.push('gauge');
  } else if (e.type === 'break') out.push('break');
  // an opening told (an opener, an interruption, a parry, a big blow dodged), its first time; a clash
  else if (e.type === 'open') out.push('open');
  else if (e.type === 'clash') out.push('clash');
  return out;
}
/** the lesson the duel's clock opens */
export const lessonAt = (t: number): LessonId | null => (t >= SPEED_AT ? 'speed' : null);

export interface CoachArena {
  /** the duel holds (no pause screen) while a lesson is read */
  hold(on: boolean): void;
  /** the bout's fighters (its numbers) */
  data(): LessonDuel | null;
}

/** how a coach differs in the training bout (the operator's EN-1 to EN-9, journal Passe EN1, src/ui/trainingBout.ts): `always` says each lesson whatever this browser has seen (EN-9
 *  « L’entraînement dit tout, toujours »; what it says is marked seen, as ever, so the first real bout holds only what the training did not reach: EN-6), `step` the band's heading */
export interface CoachOptions { always?: boolean; step?: TextKey }

/** the coach of a duel: fed the replay's events and clock, it holds the bout at a first and says it */
export class DuelCoach {
  private open: HTMLElement | null = null;
  private queue: Array<{ id: LessonId; e?: DuelEvent }> = [];
  /** what this bout has said (a private window keeps nothing in the browser: nothing is said twice all the same) */
  private said = new Set<LessonId>();
  private off = false;
  private ended = false;
  private unspot: (() => void) | null = null;
  constructor(private arena: CoachArena, params: URLSearchParams = new URLSearchParams(location.search), private opts: CoachOptions = {}) { this.off = !tutorialOn(params); }

  /** the bout starts (after « Fight »): its first lesson */
  begin(): void { this.want('start'); if (this.arena.data()?.ren.hand) this.want('hand'); }

  /** the replay's events of a step, and the duel's clock after it */
  onEvents(evs: ReadonlyArray<DuelEvent>, t?: number): void {
    if (this.ended || this.off) return;
    // the bout's last blow (its K.O.): nothing holds it, the result follows
    if (evs.some((e) => e.type === 'ko')) { this.ended = true; this.queue = []; return; }
    for (const e of evs) for (const id of lessonsOf(e)) this.want(id, e);
    const at = t === undefined ? null : lessonAt(t);
    if (at) this.want(at);
  }

  get reading(): boolean { return !!this.open; }

  private want(id: LessonId, e?: DuelEvent): void {
    if (this.off || this.ended || this.said.has(id) || (!this.opts.always && lessonSeen(id)) || this.queue.some((q) => q.id === id)) return;
    // (the answers are the hand's: a bout the computer fights for the player has no reaction to teach)
    if (id === 'answer' && !this.arena.data()?.ren.hand) return;
    this.queue.push({ id, e });
    if (!this.open) this.next();
  }

  private next(): void {
    this.unspot?.(); this.unspot = null;
    const q = this.queue.shift(), D = this.arena.data();
    if (!q || !D) { this.open = null; document.body.classList.remove('tu-lesson'); this.arena.hold(false); return; }
    const { id, e } = q;
    mark([id]); this.said.add(id);
    tutorialStyle(); document.body.classList.add('tu-lesson');
    this.arena.hold(true);
    const root = el('div', 'pm pm-overlay pm-band tu-band tu-duel'), card = el('div', 'pm-card'), body = el('div', 'pm-body');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', lessonTitle(id, D));
    body.innerHTML = `<p class="tu-step">${tx(this.opts.step ?? 'tut.duel.step')}</p><h2 class="pm-h">${lessonTitle(id, D)}</h2>${rich(lessonText(id, D, e))}`;
    const since = performance.now();
    const close = (skip: boolean): void => {
      if (!skip && performance.now() - since < 250) return;
      window.removeEventListener('resize', lift);
      root.remove();
      if (skip) { mark(LESSONS); for (const l of LESSONS) this.said.add(l); this.queue = []; }
      this.next();
    };
    const go = footBtn('Enter', tx('tut.duel.go'), () => close(false), true), skip = footBtn('Esc', tx('tut.duel.skip'), () => close(true));
    const foot = el('div', 'pm-foot'); fillFoot(foot, go, skip);
    card.append(body, foot); root.appendChild(card);
    // the duel's keys do not reach the bout while a lesson is read (the arena holds them); Esc skips, Enter goes on
    root.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(true); } });
    // the band's words above the HUD's foot (the four, ×2 and « Skip » stay in sight over it, as the tour leaves the interface)
    const lift = (): void => { const r = document.getElementById('ah-bar')?.getBoundingClientRect(); root.style.paddingBottom = r && r.height ? `${Math.round(window.innerHeight - r.top + 14)}px` : ''; };
    window.addEventListener('resize', lift);
    document.body.appendChild(root);
    lift();
    this.open = root;
    // the element spoken of lit once the HUD has drawn this moment
    const sel = LESSON[id].lit?.(e);
    if (sel) this.unspot = spotlight(sel);
    go.focus({ preventScroll: true });
  }
}
