import type { Action, GameState } from '../simulation';
import { autoOrderView, figuresAgainst, nextLevel, skillFigures, type SkillFigures } from '../simulation/preview';
import type { AutoFighter } from '../combat/auto';
import { bindCap } from '../input/caps';
import { actsOf } from '../settings/settings';
import { v2KitOf } from '../simulation/v2';
import { RIVALS } from '../narrative/roster';
import { num, skillName, tx, type TextKey } from '../narrative/text';
import { PEOPLE } from '../narrative/people';
import { GENERICS } from '../narrative/generics';
import { SIGNATURE_DAY, SKILL_BOOK } from '../combat/skillbook';
import { AUTO_ROLES, KIT_PLACES, kitPlaceOf, kitPlaces, skillRank } from '../combat/autoData';
import { icon } from './design/icons';
import { AUTO_RULES, type AutoRole } from '../combat/auto';
import { closeLabel, el, esc, fillFoot, footBtn, scrollFade } from './style';
import { ARROWS, arrowFocus } from './nav';

/** The skills, and the match sheet that chooses them (journal Passe UM11, the audit of Passe UM10; the structure of the gear's page, journal Passe UM9), made again for the
 *  operator's request of 15/11/2026 (« il faut que ce soit intuitif », journal Passes CM1, CM2; the sheet https://claude.ai/artifact/KKxYTXc7z2Tvm1rhwYwC6J) in the look of the
 *  sheet's mock-up (the operator: « Ce n'est pas plutot un visuel comme cela pour la gestion des competences ? »), and again for his KT-1 « B · Six places (4 + 2), R1 tenu ouvre
 *  les grosses » (journal Passe CC18; the sheet https://claude.ai/artifact/XRy3c5RSDRYiwvqnrFezAi):
 *  SIX places in a row of cards, each with its key: four of techniques (the keys 1 to 4, the D-pad), one of super (5, R1 + up), one of ultimate (6, R1 + down). A place takes the rank
 *  it is for (SK-2 « une ultime au plus, une super au plus » is the nature of the places, no refusal to explain): a technique goes to the first free of the four (or asks which one it
 *  replaces when the four are taken), a super and an ultimate to their own place, replacing the one that held it. A place may stay empty. Below the places every skill owned is a tile
 *  with a filter by family; a click or Enter on a skill puts it in its place and on a place's skill takes it out; Space does the same, and on a match sheet Enter enters the arena; the A and D
 *  keys (the pad's LT and RT) move a technique earlier or later (CM-03; the four arrows walk the page as the gear page's, IA-06).
 *  The duel is the player's hand alone (the operator's PQ-9, journal Passe CC11: the automatic mode, the plans and the conditions of a skill are gone): the places show their key; the heavy blow
 *  is gone too, a critical hit takes its place. The skills page is the hero's alone (the whole width); the match sheet keeps the rival's sheet on its left. The numbers are the duel's
 *  (src/simulation/preview.ts). */
const ROLE: Record<AutoRole, TextKey> = {
  exploit: 'ui.role.exploit', punish: 'ui.role.punish', pierce: 'ui.role.pierce', breaker: 'ui.role.breaker', opener: 'ui.role.opener', interrupt: 'ui.role.interrupt',
  ward: 'ui.role.ward', parry: 'ui.role.parry', haste: 'ui.role.haste', slow: 'ui.role.slow', load: 'ui.role.load',
  finisher: 'ui.role.finisher', strip: 'ui.role.strip', evade: 'ui.role.evade', recover: 'ui.role.recover', sap: 'ui.role.sap',
  hex: 'ui.role.hex', mend: 'ui.role.mend', thorns: 'ui.role.thorns', frenzy: 'ui.role.frenzy', rally: 'ui.role.rally', flurry: 'ui.role.flurry', laststand: 'ui.role.laststand',
  rend: 'ui.role.rend', winded: 'ui.role.winded', hobble: 'ui.role.hobble', crack: 'ui.role.crack', daze: 'ui.role.daze',
  counter: 'ui.role.counter', topple: 'ui.role.topple', allin: 'ui.role.allin', burst: 'ui.role.burst', chain: 'ui.role.chain', bash: 'ui.role.bash', first: 'ui.role.first', reprieve: 'ui.role.reprieve',
};
/** a skill's role in the duel, in words (PB-1: « un rôle par compétence ») */
export const roleName = (id: string): string => { const r = AUTO_ROLES[id]?.role; return r ? tx(ROLE[r]) : ''; };

const FAMILY = { offensive: 'v2.family.offensive', defensive: 'v2.family.defensive', support: 'v2.family.support' } as const;
/** a skill's rank in words (the operator's SK-1 and SK-11 « Ces mots », journal Passe SK2: technique, super, ultimate) */
const RANK = { technique: 'ui.rank.technique', super: 'ui.rank.super', ultimate: 'ui.rank.ultimate' } as const;
export const rankName = (id: string): string => tx(RANK[skillRank(id)]);
const pct = (k: number): number => Math.round(Math.abs(k - 1) * 100);
/** what a super breaks besides the gauge (journal Passes SU1 / SU2), from the duel's own numbers (AUTO_RULES.supers) */
function riderLine(role: AutoRole | undefined): string {
  const S = AUTO_RULES.supers;
  switch (role) {
    case 'rend': return ` ${tx('ui.skill.rend', { dur: S.rend.dur, pct: Math.round(S.rend.k * 100) })}`;
    case 'winded': return ` ${tx('ui.skill.winded', { dur: S.winded.dur, pct: Math.round(S.winded.k * 100) })}`;
    case 'hobble': return ` ${tx('ui.skill.hobble', { dur: S.hobble.dur })}`;
    case 'crack': return ` ${tx('ui.skill.crack', { dur: S.crack.dur })}`;
    case 'daze': return ` ${tx('ui.skill.daze', { freeze: num(S.daze.freeze) })}`;
    default: return '';
  }
}
const cap = (t: string): string => t[0].toUpperCase() + t.slice(1);

/** what the skill does, in a sentence made of its numbers (the skills page, and Master Corvin's goods since journal Passe SC2) */
export function doesWhat(f: SkillFigures): string {
  const both = (a: string, b: string): string => (a && b ? tx('ui.skill.both', { a, b }) : a || b);
  // a support says its role's effect (PB-1: the haste and the slow on the charges, the load on the next offensive action), a parry its window
  if (f.role === 'haste') return tx('ui.skill.haste', { dur: f.dur, pct: pct(AUTO_RULES.haste.k) });
  if (f.role === 'slow') return tx('ui.skill.slow', { dur: f.dur, pct: pct(AUTO_RULES.slow.k) });
  if (f.role === 'load' && f.boost) return tx('ui.skill.load', { dur: f.dur, what: both(tx('ui.skill.moreHit', { pct: pct(f.boost.damage) }), f.boost.resist !== 1 ? tx('ui.skill.moreGauge', { pct: pct(f.boost.resist) }) : '') });
  if (f.role === 'parry') return tx('ui.skill.parry', { dur: f.dur, open: AUTO_RULES.parry.open });
  // the skills of journal Passe SK5: a hex says its state's length and strength, a remedy what it gives back, the thorns what they return on top of the ward, a frenzy, a rally and a
  // flurry their effect, a last stand its multiplier on top of the blow
  if (f.role === 'hex' && f.hex) return tx(f.hex.state === 'blind' ? 'ui.skill.hexBlind' : f.hex.state === 'curse' ? 'ui.skill.hexCurse' : 'ui.skill.hexParalysis', { dur: f.hex.dur, pct: num(f.hex.pct), freeze: num(f.hex.freeze) });
  if (f.role === 'mend') return tx('ui.skill.mend', { pct: Math.round(AUTO_RULES.mend.share * 100) });
  if (f.role === 'frenzy') return tx('ui.skill.frenzy', { dur: f.dur, dealt: pct(AUTO_RULES.frenzy.dealt), taken: pct(AUTO_RULES.frenzy.taken) });
  if (f.role === 'rally') return tx('ui.skill.rally', { dur: f.dur, pct: pct(AUTO_RULES.haste.k) });
  if (f.role === 'flurry') return tx('ui.skill.flurry', { dur: f.dur, pct: pct(AUTO_RULES.flurry.k) });
  // the reprieve says its two shares (journal Passe SC2); a conditional blow says below, after its damage, when it counts more
  if (f.role === 'reprieve') return tx('ui.skill.reprieve', { lo: Math.round(AUTO_RULES.reprieve.lo * 100), hi: Math.round(AUTO_RULES.reprieve.hi * 100), pct: Math.round(AUTO_RULES.reprieve.below * 100) });
  if (f.ward) return `${tx('ui.skill.ward', { dur: f.dur, what: both(f.ward.damage !== 1 ? tx('ui.skill.lessHit', { pct: pct(f.ward.damage) }) : '', f.ward.resist !== 1 ? tx('ui.skill.lessGauge', { pct: pct(f.ward.resist) }) : '') })}${f.role === 'thorns' ? ` ${tx('ui.skill.thornsBack', { pct: Math.round(AUTO_RULES.thorns.reflect * 100) })}` : ''}`;
  if (f.boost) return tx('ui.skill.boost', { dur: f.dur, what: both(f.boost.damage !== 1 ? tx('ui.skill.moreHit', { pct: pct(f.boost.damage) }) : '', f.boost.resist !== 1 ? tx('ui.skill.moreGauge', { pct: pct(f.boost.resist) }) : '') });
  // a skill that strikes several blows says so, their damage added up as the duel adds it (journal Passe CO2)
  return `${f.hits > 1 ? tx('ui.skill.strikes', { n: f.hits, damage: f.damage, gauge: f.gauge }) : tx('ui.skill.strike', { damage: f.damage, gauge: f.gauge })}${f.pierce ? ` ${tx('ui.skill.pierce')}` : ''}${riderLine(f.role)}${f.role === 'laststand' ? ` ${tx('ui.skill.lastStand', { k: num(AUTO_RULES.laststand.hi), pct: Math.round(AUTO_RULES.laststand.below * 100) })}` : ''}${whenLine(f.role)}`;
}

/** when a conditional blow counts more, with the duel's numbers (CS-1 « Elles se lancent quand je veux, plus fortes dans la condition », journal Passe SC2) */
function whenLine(role: AutoRole | undefined): string {
  const w = AUTO_RULES.when;
  const line = role === 'counter' ? tx('ui.skill.whenCounter', { k: num(w.counter.mul), win: w.counter.win })
    : role === 'topple' ? tx('ui.skill.whenTopple', { k: num(w.topple.mul), g: num(w.topple.gauge), pct: Math.round(w.topple.above * 100) })
    : role === 'allin' ? tx('ui.skill.whenAllin', { k: num(w.allin.mul) })
    : role === 'burst' ? tx('ui.skill.whenBurst', { k: num(w.burst.mul), win: w.burst.disarmed })
    : role === 'chain' ? tx('ui.skill.whenChain', { k: num(w.chain.mul), win: w.chain.win, price: w.chain.price })
    : role === 'bash' ? tx('ui.skill.whenBash', { k: num(w.bash.mul), g: num(w.bash.gauge) })
    : role === 'first' ? tx('ui.skill.whenFirst', { k: num(w.first.mul), pct: Math.round(w.first.above * 100) }) : '';
  return line ? ` ${line}` : '';
}

/** the figures now and at the next level */
function cmpHtml(now: SkillFigures, next: SkillFigures | null, level: number): string {
  const row = (label: string, a: number, b: number | undefined, unit = ''): string => `<span class="l">${label}</span><span class="${next ? 'v' : 'a'}">${num(a)}${unit}</span><span class="a${b !== undefined && b !== a ? ' up' : ''}">${b === undefined ? '' : `${num(b)}${unit}`}</span><span class="m"></span>`;
  const rows = [
    now.power ? row(tx('ui.skill.power'), now.power, next?.power) : '',
    now.damage ? row(tx('ui.skill.damage'), now.damage, next?.damage) : '',
    now.gauge ? row(tx('ui.skill.gauge'), now.gauge, next?.gauge) : '',
    now.dur ? row(tx('ui.skill.length'), now.dur, next?.dur, ' s') : '',
    row(tx('ui.skill.charge'), now.charge, next?.charge, ' s'),
    // its price in action points (the operator's PQ-16, journal Passe CC10)
    now.price ? row(tx('ui.skill.price'), now.price, next?.price) : '',
  ];
  return `<div class="pm-cmp"><span class="h"></span><span class="h">${next ? tx('ui.wares.now') : ''}</span><span class="h">${next ? cap(tx('v2.skills.level', { level })) : ''}</span><span class="h"></span>${rows.join('')}</div>`;
}

export interface SkillsHost {
  state(): GameState;
  act(a: Action): unknown;
  close(): void;
  /** the match sheet: the four are kept and the bout follows */
  enter?(): void;
  /** the match sheet's rival's name (the title's small line) */
  foe?: string;
  foeName?: string;
  /** the two fighters the figures are reckoned for, when they are not the next bout's (the sheet of a challenge, GP-13) */
  vs?(): { ren: AutoFighter; foe: AutoFighter } | null;
  /** the foot's way in, when it is not the arena's (the sheet of a challenge: the sand), and the page's subtitle with it */
  enterLabel?: string;
  pickLabel?: string;
}

type Filter = 'all' | 'offensive' | 'defensive' | 'support';

/** the page: `sheet` the match sheet's left side, the bout following; null the hero's skills */
export function skillsPage(host: SkillsHost, sheet: string | null): { root: HTMLElement; focus(): void } {
  const foe = host.foe;
  const s0 = host.state(), owned = Object.keys(v2KitOf(s0).levels).filter((k) => (v2KitOf(s0).levels[k] ?? 0) > 0 && k !== 'heavy');
  const solo = sheet === null;
  const root = el('div', 'pm pm-overlay'), card = el('div', `pm-card pm-two pm-skills${solo ? ' pm-solo' : ''}`);
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', tx('v2.skills.title'));
  // the skills page is the hero's alone, the whole width; the match sheet keeps the rival's sheet on its left
  card.innerHTML = (solo ? '' : `<section class="pm-self pm-match"><div class="pm-foe-side">${sheet}</div></section>`)
    + `<section class="pm-goods"><header class="pm-ghead"><h2 class="pm-h">${tx('v2.skills.title')}${solo || !host.foeName ? '' : `<span class="sk-foe">${esc(host.foeName)}</span>`}<small>${solo ? tx('v2.skills.sub') : host.pickLabel ?? tx(host.enter ? 'v2.skills.pick' : 'prep.sheet.pick')}</small></h2></header>`
    + `<p class="sk-lab sk-places-lab"></p><div class="sk-places"></div><div class="sk-note"></div><div class="sk-bar"></div><div class="pm-glist sk-tiles"></div><div class="pm-detail" aria-live="polite"></div><div class="pm-foot"></div></section>`;
  root.appendChild(card);
  const q = <T extends HTMLElement>(s: string): T => card.querySelector(s) as T;
  const places = q('.sk-places'), note = q('.sk-note'), tiles = q('.sk-tiles'), bar = q('.sk-bar'), placesLab = q('.sk-places-lab');
  const detail = q('.pm-detail'), foot = q('.pm-foot');
  const fit = scrollFade(detail), side = card.querySelector('.pm-match') as HTMLElement | null;
  if (side) scrollFade(side);
  scrollFade(tiles);
  // the places' box: four cards in a row; it fades like every box that scrolls if a short window cuts it (the conditions that once took the catalogue's place left with the plan, journal Passe CC11)
  scrollFade(places); places.classList.remove('pm-scroll');
  const close = footBtn('Esc', closeLabel(), () => host.close());
  // the match sheet ahead of its bout (GP-12) has no way in: the plan set on it is kept for that rival until the day. On a sheet Enter enters the arena; Space places and removes
  const go = solo || !host.enter ? null : footBtn('Enter', host.enterLabel ?? tx('v2.skills.keep'), () => host.enter?.(), true);

  /** what the page holds besides the game: the skill selected, a technique waiting for the place it replaces (`pick`, the four places of techniques being taken), the family shown in the
   *  catalogue, the line said under the places */
  const S: { sel: string; pick: string | null; filter: Filter; msg: string } = { sel: '', pick: null, filter: 'all', msg: '' };
  /** the skills brought, in the order the game keeps them */
  const ids = (): string[] => autoOrderView(host.state(), v2KitOf(host.state()).loadout as string[]).map((t) => t.id);
  /** the six places, a skill or null where a place is empty */
  const six = (): Array<string | null> => kitPlaces(ids());
  const lvOf = (id: string): number => v2KitOf(host.state()).levels[id] ?? 1;
  const famOf = (id: string): 'offensive' | 'defensive' | 'support' => SKILL_BOOK[id]?.family ?? 'offensive';
  /** where a skill stands: its place (0 to 5) or -1 */
  const placeOf = (id: string): number => kitPlaceOf(ids(), id);
  /** what bringing a skill that is not among them would do to the places, said in its detail (the one it replaces, or the choice it asks), or '' */
  const takes = (id: string): string => {
    if (placeOf(id) >= 0) return '';
    const r = skillRank(id), cur = six();
    if (r === 'technique') return cur.slice(0, 4).every(Boolean) ? tx('ui.sk.fullTech') : '';
    const who = cur[r === 'super' ? 4 : 5];
    return who ? tx('ui.sk.replaces', { name: skillName(who) }) : '';
  };
  const said = (m: string): void => { S.msg = m; };
  const focusKey = (): string => (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('[data-fk]')?.dataset.fk ?? '';
  const refocus = (k: string): void => { (card.querySelector<HTMLElement>(`[data-fk="${CSS.escape(k)}"]`) ?? card.querySelector<HTMLElement>('[data-fk]'))?.focus({ preventScroll: false }); };

  /** the game's skills and their order, in one move: `next` the ids as the places show them (the techniques in their order, then the super, then the ultimate) */
  const apply = (next: string[]): boolean => {
    const now = ids();
    if (next.join() === now.join()) return true;
    if (next.length !== now.length || next.some((id) => !now.includes(id))) {
      const r = host.act({ type: 'setLoadout', skills: next }) as { ok?: boolean } | undefined;
      if (r && r.ok === false) return false;
    }
    host.act({ type: 'setOrder', skills: next });
    return true;
  };
  /** the skills of a set of six places, as `apply` takes them: the techniques without a hole, then the super, then the ultimate */
  const flat = (p: Array<string | null>): string[] => [...p.slice(0, 4).filter((x): x is string => !!x), ...p.slice(4).filter((x): x is string => !!x)];
  /** a skill into its place: a super and an ultimate their own (replacing the one there), a technique `at` the place it replaces or the first free of the four (all four taken: it waits for the choice) */
  const bring = (id: string, at = -1): void => {
    const p = six(), r = skillRank(id);
    if (r === 'super') p[4] = id; else if (r === 'ultimate') p[5] = id;
    else {
      const k = at >= 0 ? at : p.slice(0, 4).findIndex((x) => x === null);
      if (k < 0) { S.sel = id; S.pick = id; said(''); return; }
      p[k] = id;
    }
    if (!apply(flat(p))) { said(tx('v2.loadout.four')); return; }
    S.sel = id; S.pick = null; said(tx('ui.sk.placed', { name: skillName(id), n: placeOf(id) + 1 }));
  };
  /** the skill of a place taken out: the place stays empty (the techniques after it close up) */
  const takeOut = (k: number): void => {
    const p = six(), id = p[k];
    if (!id) return;
    p[k] = null;
    if (!apply(flat(p))) { said(tx('v2.loadout.four')); return; }
    S.pick = null; said(tx('ui.sk.out', { name: skillName(id), n: k + 1 }));
  };
  /** a technique earlier or later among the techniques (the keys follow the places) */
  const move = (k: number, by: -1 | 1): void => {
    const p = six(), j = k + by;
    if (k > 3 || j < 0 || j > 3 || !p[k] || !p[j]) return;
    [p[k], p[j]] = [p[j], p[k]];
    host.act({ type: 'setOrder', skills: flat(p) });
    S.pick = null; said('');
    paint(`slot:${j}`);
  };
  // ---- the parts
  const paintLab = (): void => { placesLab.textContent = tx('ui.sk.placesManual'); };
  /** what a free place takes, by its place */
  const FREE = ['ui.sk.freeTech', 'ui.sk.freeTech', 'ui.sk.freeTech', 'ui.sk.freeTech', 'ui.sk.freeSuper', 'ui.sk.freeUlt'] as const;
  const slotHtml = (id: string | null, k: number): string => {
    const n = bindCap(`skill${k + 1}` as 'skill1');
    if (id === null) return `<div class="sk-slot free"><button class="pm-btn sk-main" type="button" data-fk="slot:${k}"><span class="n">${n}</span><b>${esc(tx('ui.sk.free'))}</b><small>${esc(tx(FREE[k]))}</small></button></div>`;
    const t = autoOrderView(host.state(), v2KitOf(host.state()).loadout as string[]).find((x) => x.id === id);
    const meta = `${cap(tx(FAMILY[famOf(id)]))} · ${rankName(id)} · ${tx('v2.skills.level', { level: lvOf(id) })} · ${tx('ui.order.price', { n: t?.price ?? 0 })}`;
    const fam = famOf(id), rank = skillRank(id), shown = `${esc(cap(tx(FAMILY[fam])))} · <span class="rkw">${esc(rankName(id))}</span> · ${esc(`${tx('v2.skills.level', { level: lvOf(id) })} · ${tx('ui.order.price', { n: t?.price ?? 0 })}`)}`;
    const cond = tx('ui.sk.byHand'), mv = k < 4 ? `<button type="button" tabindex="-1" data-mv="${k}:-1" aria-label="${esc(tx('ui.order.earlier'))}"${k === 0 ? ' disabled' : ''}>‹</button><button type="button" tabindex="-1" data-mv="${k}:1" aria-label="${esc(tx('ui.order.later'))}"${!six()[k + 1] || k === 3 ? ' disabled' : ''}>›</button>` : '';
    return `<div class="sk-slot fam-${fam} rk-${rank}${S.pick !== null && k < 4 ? ' armed' : ''}${k > 3 ? ' big' : ''}"><button class="pm-btn sk-main" type="button" data-fk="slot:${k}" data-skill="${esc(id)}" aria-label="${k + 1}. ${esc(skillName(id))} · ${esc(meta)} · ${esc(cond)}"><span class="n">${n}</span><b>${esc(skillName(id))}${icon(fam)}</b><small>${shown}</small></button>`
      + `<p class="cd">${esc(cond)}</p>`
      + `<span class="sk-ctl">${mv}<button type="button" tabindex="-1" data-rm="${k}">${esc(tx('ui.sk.remove'))}</button></span></div>`;
  };
  const paintPlaces = (): void => {
    places.innerHTML = six().map((id, k) => slotHtml(id, k)).join('');
    delete places.dataset.more;
  };
  const paintNote = (): void => {
    const pend = S.pick !== null ? tx('ui.sk.pick', { name: skillName(S.pick) }) : S.msg;
    // the line under the places: what was just done, else how the bout is fought
    const lines = [pend ? `<p class="sk-say" role="status">${esc(pend)}</p>` : `<p class="sk-say sk-modeline" role="status">${esc(tx('ui.sk.modeManual'))}</p>`];
    // every page says what happens on its own and what the six places take (CM-05, KT-1)
    lines.push(`<p class="sk-legend">${esc(tx('ui.sk.legend'))} ${esc(tx('ui.sk.alwaysLine', { list: [tx('ui.skill.light'), tx('ui.sk.guard'), tx('ui.sk.dodge')].join(', ') }))}</p>`);
    note.innerHTML = lines.join('');
  };
  const paintBar = (): void => {
    const f = (k: Filter, label: string): string => `<button class="pm-btn sk-chipf" type="button" data-fk="filter:${k}" aria-pressed="${S.filter === k}">${esc(label)}</button>`;
    bar.innerHTML = `<span class="sk-lab">${esc(tx('ui.sk.owned', { n: owned.length }))}</span><span class="sk-filters">${f('all', tx('ui.sk.all'))}${f('offensive', cap(tx(FAMILY.offensive)))}${f('defensive', cap(tx(FAMILY.defensive)))}${f('support', cap(tx(FAMILY.support)))}</span>`;
  };
  const paintTiles = (): void => {
    tiles.innerHTML = owned.filter((id) => S.filter === 'all' || famOf(id) === S.filter).map((id) => {
      const at = placeOf(id), st = at >= 0 ? tx('ui.sk.inPlace', { n: at + 1 }) : tx('ui.sk.tileFree'), fam = famOf(id);
      return `<button class="pm-btn sk-tile fam-${fam} rk-${skillRank(id)}" type="button" data-fk="tile:${esc(id)}" data-skill="${esc(id)}" aria-pressed="${at >= 0}"><b>${esc(skillName(id))}${icon(fam)}</b><small><span class="fam">${esc(cap(tx(FAMILY[fam])))} · </span><span class="rkw">${esc(rankName(id))}</span>${esc(` · ${tx('v2.skills.level', { level: lvOf(id) })}`)}</small><span class="st">${esc(st)}</span></button>`;
    }).join('');
  };
  const paintDetail = (): void => {
    const st = host.state(), id = S.sel || owned[0];
    if (!id) { detail.innerHTML = ''; return; }
    const why = takes(id), lv = lvOf(id), vs = host.vs?.() ?? null, f = skillFigures(st, id, lv, vs), up = nextLevel(st, id), k = SKILL_BOOK[id];
    // whom the skills page reckons its figures against (GP-12: the next opponent, no longer the pool's Marek)
    const against = solo ? figuresAgainst(st) : null, vsLine = against ? tx('ui.skill.against', { name: RIVALS[against.foe]?.name ?? against.foe, day: against.day }) : '';
    // the next level: the practice sand's, up to the one cap (the operator's NV-1: Master Corvin's lessons of the levels 4 and 5 are gone, journal Passe CC19)
    const next = !up ? tx('ui.skill.top') : tx('ui.skill.drill', { level: up.level });
    // a rival's signature says whom it was learnt from (SK-4), and a skill a fighter of the town teaches its teacher (NC-10: « Apprise de Lucan Rook »)
    const from = k?.signature ? RIVALS[k.signature]?.name ?? k.signature : k?.teacher ? PEOPLE[k.teacher]?.name ?? GENERICS[k.teacher]?.name ?? k.teacher : null;
    const sig = from ? tx('ui.skill.signature', { name: from }) : '';
    // a super a rival gives in a last challenge, beside Master Corvin's shop (journal Passe SU4: the operator's SR-2)
    const lastLine = k?.lastBy ? tx('ui.skill.lastBy', { name: RIVALS[k.lastBy]?.name ?? k.lastBy, day: SIGNATURE_DAY }) : '';
    const when = placeOf(id) >= 0 ? `<p class="ab pm-when">${esc(tx('ui.sk.handDetail'))}</p>` : '';
    const role = roleName(id);
    detail.innerHTML = `<p class="nm">${esc(skillName(id))}</p>${why ? `<p class="ab sk-why">${esc(why)}</p>` : ''}<p class="what">${esc(cap(tx(FAMILY[k?.family ?? 'offensive'])))} · ${esc(rankName(id))}${role ? ` · ${esc(tx('ui.skill.role', { role }))}` : ''} · ${tx('v2.skills.level', { level: lv })}</p><p class="ab">${esc(doesWhat(f))}</p>${when}${cmpHtml(f, up ? skillFigures(st, id, up.level, vs) : null, up?.level ?? lv)}${vsLine ? `<p class="what">${esc(vsLine)}</p>` : ''}<p class="what">${esc(next)}</p>${sig ? `<p class="what">${esc(sig)}</p>` : ''}${lastLine ? `<p class="what">${esc(lastLine)}</p>` : ''}`;
    fit();
  };
  const slotOf = (fk: string): number => (/^slot:\d$/.test(fk) ? +fk.slice(5) : -1);
  const moveBtn = (dir: 'left' | 'right'): HTMLButtonElement => {
    const b = el('button', 'pm-btn', `${bindCap(dir, `data-pad-btn="${dir === 'left' ? 'LT' : 'RT'}"`)}<span>${esc(tx(dir === 'left' ? 'ui.order.earlier' : 'ui.order.later'))}</span>`);
    b.addEventListener('click', () => { const k = slotOf(focusKey()); if (k >= 0) move(k, dir === 'left' ? -1 : 1); });
    return b;
  };
  const paintFoot = (): void => {
    const fk = focusKey(), onSlot = /^slot:/.test(fk), onTile = fk.startsWith('tile:');
    // what Space does on the control that has the keyboard: take a place's skill out (or say what a free place takes), place a skill (or take it out again), choose a family
    const verb = onSlot ? (six()[slotOf(fk)] ? 'ui.sk.remove' : 'ui.sk.choose') : fk.startsWith('filter:') ? 'ui.sk.choose' : onTile && placeOf(fk.slice(5)) >= 0 ? 'ui.sk.remove' : 'ui.sk.place';
    const k = onSlot ? slotOf(fk) : -1, tech = k >= 0 && k < 4 && !!six()[k];
    fillFoot(foot, footBtn('Space', tx(verb as TextKey), () => activate(focusKey())),
      tech ? moveBtn('left') : null, tech ? moveBtn('right') : null, go, close);
  };
  /** journal Passe PV5: a window can be too short for a sheet as it stands (four narrow places wrap their long line while the catalogue keeps its two rows), the skill's detail crushed or
   *  the foot out of the card. It hangs on the width, the language and the sheet, so no size rule holds it: measured, and folded (src/ui/style.ts, .sk-tight: under 56 px of detail the name alone showed). Once folded
   *  a sheet stays so while the keyboard moves; `again`, the window changed, measures it anew */
  const fold = (again = false): void => {
    if (solo) return;
    if (again) card.classList.remove('sk-tight');
    if (card.classList.contains('sk-tight')) return;
    const crushed = detail.clientHeight < 56 && detail.scrollHeight > detail.clientHeight;
    if (!crushed && foot.getBoundingClientRect().bottom <= card.getBoundingClientRect().bottom + 1) return;
    card.classList.add('sk-tight'); fit();
  };
  /** every part drawn again, the control that had the keyboard keeping it (`keep`, else the one focused now) */
  function paint(keep?: string): void {
    const fk = keep ?? focusKey();
    paintLab(); paintPlaces(); paintNote(); paintBar(); paintTiles(); paintDetail(); paintFoot();
    if (fk) refocus(fk);
    paintFoot();
    fold();
  }

  // ---- the gestures (CM-03)
  function activate(fk: string): void {
    if (fk.startsWith('filter:')) { S.filter = fk.slice(7) as Filter; paint(fk); return; }
    if (fk.startsWith('slot:')) {
      const k = +fk.slice(5), here = six()[k];
      // a technique waiting for the place it replaces: any of the four takes it; the super's and the ultimate's places are not for it
      if (S.pick !== null) { if (k < 4) { const id = S.pick; bring(id, k); paint(`slot:${k}`); } else { said(tx('ui.sk.pickTech')); paint(`slot:${k}`); } return; }
      // a place with a skill takes it out (Esc keeps nothing to undo: the tile brings it back); a free one says what it takes
      if (here) { takeOut(k); paint(`slot:${k}`); return; }
      said(tx(FREE[k])); paint(`slot:${k}`);
      return;
    }
    if (fk.startsWith('tile:')) {
      const id = fk.slice(5), at = placeOf(id);
      S.sel = id;
      if (at >= 0) { takeOut(at); paint(`tile:${id}`); return; }
      bring(id);
      paint(S.pick !== null ? 'slot:0' : `tile:${id}`);
    }
  }
  card.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.mv) { const [k, by] = b.dataset.mv.split(':').map(Number); move(k, by as -1 | 1); return; }
    if (b.dataset.rm) { activate(`slot:${b.dataset.rm}`); return; }
    const fk = b.dataset.fk; if (fk) activate(fk);
  });
  card.addEventListener('focusin', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-fk]');
    if (!b) return;
    card.querySelectorAll('.pm-btn.on').forEach((x) => x.classList.remove('on')); b.classList.add('on');
    if (b.dataset.skill) { S.sel = b.dataset.skill; paintDetail(); }
    paintFoot();
    fold();
  });
  // the first time the card has its size, then at every change of the window's
  new ResizeObserver(() => fold(true)).observe(card);
  card.addEventListener('mouseover', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('.pm-btn[data-fk]'); if (b && document.activeElement !== b) b.focus({ preventScroll: true }); });
  const ctrls = (): HTMLElement[] => [...card.querySelectorAll<HTMLElement>('[data-fk]')];
  card.addEventListener('keydown', (e) => {
    const fk = focusKey(), a = actsOf(e, 'walk');
    // the four arrows go to the control nearest in their direction, as on the gear page (IA-06, src/ui/nav.ts: from a place to the tile under it in one press); a place is
    // moved earlier or later by its own keys, below
    if (ARROWS.includes(e.key)) {
      e.preventDefault(); e.stopPropagation();
      arrowFocus(card, e.key, { items: ctrls, rows: '.sk-tiles' });
      return;
    }
    // Space places or removes everywhere (the squares' own handler no longer takes it from a page), and on a sheet Enter enters the arena
    if (e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat && fk) activate(fk); return; }
    if (e.key === 'Enter') {
      if (go) { e.preventDefault(); e.stopPropagation(); if (!e.repeat && !go.disabled) go.click(); }
      else { e.preventDefault(); e.stopPropagation(); if (!e.repeat && fk) activate(fk); }
      return;
    }
    if (e.key === 'Escape') {
      // the innermost thing first: a technique waiting for the place it replaces
      if (S.pick !== null) { S.pick = null; said(''); e.preventDefault(); e.stopPropagation(); paint(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const k = slotOf(fk);
    if (k >= 0 && k < 4 && !e.key.startsWith('Arrow') && (a.includes('left') || a.includes('right'))) { e.preventDefault(); e.stopPropagation(); move(k, a.includes('left') ? -1 : 1); return; }
    if (k >= 0 && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); e.stopPropagation(); activate(fk); }
  });
  card.addEventListener('keyup', (e) => { if (e.key === ' ') e.preventDefault(); });

  S.sel = ids()[0] ?? owned[0] ?? '';
  paint();
  return { root, focus: () => { refocus('slot:0'); } };
}
