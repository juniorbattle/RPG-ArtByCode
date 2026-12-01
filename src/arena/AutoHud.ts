import type { TimeOfDay } from '../atmosphere/DayState';
import { fontsReady, installDesign } from '../ui/design/system';
import { CSS } from './ArenaHud';
import { DYN_CSS, DYN_TEXTS_EN, DYN_TEXTS_FR_GAME, type DynTexts } from './DynamicHud';
import type { AutoGauge, AutoHudModel, AutoReplay, ReplayEvent, Seat } from './autoView';
import { skillName, tx, word, type TextKey } from '../narrative/text';
import { FOE_SKILLS } from '../combat/v2duel';
import { AUTO_RULES } from '../combat/auto';
import { skillRank } from '../combat/autoData';
import { actName, bindCap, keyCap } from '../input/caps';
import { keysOf, onSettings } from '../settings/settings';
import { firstSlot } from '../settings/keys';

/** The HUD of the duel played by the computer (lot 2 of briefs/combat-auto.md § 17.3, journal Passe LC3): « deux barres de charge, les PV, les jauges, les PA,
 *  les quatre compétences et leurs recharges, ×2 et « Passer » » (§ 17.3). Built on the arena HUD's rules (ArenaHud.ts and DynamicHud.ts: direction A
 *  « Voile », the tone following the arena's day state, the embedded fonts, no text under 16 px on a computer or 14 px on a phone): each fighter's card holds
 *  its health, its gauge toward a break (DB5-4), its wards and boosts, and what it charges now on the timeline with the charge filling; Ren's card his AP;
 *  the foot of the screen Ren's four skills in his order (AC-09), each with its AP and its cooldown (DB5-3), the one charging lit; then ×2 and « Skip » (AC-13,
 *  « Garder DB5 : PV ×2, avec ×2 et Passer »). The player does nothing in the duel: the keys are the duel's own (the remapping, journal Passe RM3), the attack's
 *  key for ×2, the dodge's for « Skip », the pause's to pause; every DOM write goes through a cache. The model « La Brute » (PB-1, lot 2, briefs/combat-auto.md
 *  § 33.5): no AP; each skill's uses in the bout as pips under its name (a filled square a use left), the opening on a fighter's card with its seconds (« Open »,
 *  « Faille »), an interruption and a parry said over the fighter they leave open, a light attack's blows as one number (§ 35.6), a blow in a break or an
 *  opening saying it under its number, the duel's own multiplier. */

export interface AutoTexts extends DynTexts {
  speed: string; speedSub: string; speedOn: string; skip: string; skipSub: string;
  /** the pause's control on the foot (the operator's IA-09 « Tout dire là où le joueur décide », journal Passe IA2; C-02 of journal Passe IA1: its key was shown nowhere) */
  pauseBtn: string; pauseSub: string;
  charging: (name: string) => string; order: string; secs: (n: number) => string; waiting: string; clash: string;
  /** lot 2 of « La Brute »: the opening's tag and float, an interruption, a parry, where a blow landed (the duel's multiplier), a skill's uses */
  openOn: string; opened: string; interrupted: string; parried: string; inBreak: (k: number) => string; inOpen: (k: number) => string; uses: (left: number, all: number) => string;
  /** an ultimate that failed, over its striker (the operator's note on SK-6, journal Passe SK2): guarded, dodged, parried, cut, lost in a clash */
  ultMiss: Record<UltMiss, string>;
  /** the new skills (the operator's NC-10 « Ainsi », journal Passe SK4): Disarm's lifting and Wrist Strike's wait, over the target */
  stripped: string; sapped: string;
  /** the harmful states (the operator's GE-8 « Ainsi », journal Passe GP4-2): each one's word over its fighter and on its card; a blow its striker's blindness made miss */
  states: Record<string, string>; missed: string; frozen: string;
}
export type UltMiss = 'guarded' | 'dodged' | 'parried' | 'cut' | 'lost' | 'missed';
const EN_EXTRA = { speed: '×2', speedSub: 'twice as fast', speedOn: 'back to ×1', skip: 'Skip', skipSub: 'to the result', pauseBtn: 'Pause', pauseSub: 'the bout waits', charging: (n: string) => `Charging ${n}`, order: 'Your order', secs: (n: number) => `${n} s`, waiting: 'At your next choice', clash: 'Clash',
  openOn: 'Open', opened: 'Open!', interrupted: 'Interrupted', parried: 'Parried', inBreak: (k: number) => `in the break ×${k}`, inOpen: (k: number) => `in the opening ×${k}`, uses: (l: number, a: number) => `${l} of ${a} uses left`,
  ultMiss: { guarded: 'Ultimate guarded', dodged: 'Ultimate dodged', parried: 'Ultimate parried', cut: 'Ultimate cut', lost: 'Ultimate lost', missed: 'Ultimate missed' }, stripped: 'Disarmed', sapped: 'Sapped', states: { poison: 'Poison', burn: 'Burn', blind: 'Blinded', bleed: 'Bleeding', curse: 'Cursed', paralysis: 'Paralysed' }, missed: 'Missed', frozen: 'Frozen' };
const comma = (k: number): string => String(k).replace('.', ',');
const FR_EXTRA = { speed: '×2', speedSub: 'deux fois plus vite', speedOn: 'retour à ×1', skip: 'Passer', skipSub: 'au résultat', pauseBtn: 'Pause', pauseSub: 'le combat attend', charging: (n: string) => `Charge : ${n}`, order: 'Votre ordre', secs: (n: number) => `${n} s`, waiting: 'À votre prochain choix', clash: 'Entrechoc',
  openOn: 'Faille', opened: 'Faille !', interrupted: 'Interrompu', parried: 'Paré', inBreak: (k: number) => `dans la rupture ×${comma(k)}`, inOpen: (k: number) => `dans la faille ×${comma(k)}`, uses: (l: number, a: number) => `${l} usage${l > 1 ? 's' : ''} sur ${a}`,
  ultMiss: { guarded: 'Ultime gardée', dodged: 'Ultime esquivée', parried: 'Ultime parée', cut: 'Ultime coupée', lost: 'Ultime perdue', missed: 'Ultime manquée' }, stripped: 'Désarmé', sapped: 'Sapé', states: { poison: 'Poison', burn: 'Brûlure', blind: 'Aveuglé', bleed: 'Saignement', curse: 'Maudit', paralysis: 'Paralysé' }, missed: 'Manqué', frozen: 'Figé' };
export const AUTO_TEXTS_EN: AutoTexts = { ...DYN_TEXTS_EN, ...EN_EXTRA, restart: 'An official bout cannot be restarted' };
export const AUTO_TEXTS_FR: AutoTexts = { ...DYN_TEXTS_FR_GAME, ...FR_EXTRA };

/** the additions to the arena HUD's rules: each card's charge on the timeline, the foot's four skills in their order, ×2 and « Skip » */
const AUTO_CSS = `
#ah-pause .pad-only{display:none}
body.cdt-settings #ah-pause>div{visibility:hidden}
#ah-pause .ah-set{pointer-events:auto;display:inline-flex;align-items:center;gap:10px;margin-top:18px;padding:4px 0;font:inherit;font-size:var(--ds-fs-small);color:var(--ds-ivory);background:none;border:0;cursor:pointer}
#ah-pause .ah-set:hover,#ah-pause .ah-set:focus{color:var(--ds-accent);outline:0}
body.pm-pad #ah-pause .pad-only{display:flex;justify-content:center;align-items:center;gap:10px}
body.pm-pad #ah-pause .kb{display:none}
/* the cards are taller than the other duels' (the gauge, the charge and its name on their own line, the state under them): the top veil reaches lower (journal Passe LC4: « Stunned » at 3.7:1 at the end of day) */
#arena-hud.auto .top{height:min(300px,42vh)}
#arena-hud .ah-ch{display:flex;flex-direction:column;align-items:flex-start;gap:4px;margin-top:8px}
#arena-hud .ah-f.r .ah-ch{align-items:flex-end}
#arena-hud .ah-ch>span{min-height:1.3em;font-size:var(--ds-fs-small);line-height:1.3;color:var(--ds-muted);white-space:nowrap}
#arena-hud .ah-ch.big>span{color:var(--ds-accent)}
#arena-hud .ah-cb{position:relative;align-self:stretch;height:3px;background:var(--ds-trough)}
#arena-hud .ah-cb i{position:absolute;top:0;bottom:0;left:0;width:0;background:var(--ds-muted)}
#arena-hud .ah-f.r .ah-cb i{left:auto;right:0}
#arena-hud .ah-ch.big .ah-cb i{background:var(--ds-accent)}
#arena-hud .ah-ch.off{visibility:hidden}
#arena-hud.auto #ah-bar{gap:10px;width:max-content;max-width:calc(100vw - 32px)}
.ah-b.slot{grid-template-columns:auto 1fr;cursor:pointer}
.ah-b.slot{cursor:default}#arena-hud.hand .ah-b.slot{cursor:pointer}
.ah-b.slot.ready{box-shadow:inset 0 0 0 1px var(--ds-ivory)}
.ah-b.slot em .cond{display:block;max-width:15em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ds-muted)}.ah-b.slot.cooling em .cond{display:none}
.ah-mode{align-self:center;margin-right:10px;font:400 var(--ds-fs-label)/1 var(--ds-title);letter-spacing:.08em;text-transform:uppercase;color:var(--ds-muted)}
.ah-b.slot.waiting{box-shadow:inset 0 0 0 1px var(--ds-accent)}.ah-b.slot.waiting b{color:var(--ds-accent)}
.ah-b.slot .ord{grid-row:1 / span 2;grid-column:1;font:400 var(--ds-fs-label)/1 var(--ds-title);color:var(--ds-muted);min-width:14px;text-align:center}
.ah-b.slot b{color:var(--ds-ivory)}
.ah-b.slot.charging b,.ah-b.slot.charging .ord{color:var(--ds-accent)}
.ah-b.slot.cooling b{color:var(--ds-muted)}
.ah-b.slot.noap em{color:var(--ds-accent)}
.ah-b.slot em .cdn{display:none;font-variant-numeric:tabular-nums}
.ah-b.slot.cooling em .cdn{display:inline}.ah-b.slot.cooling em q,.ah-b.slot.cooling em .fam{display:none}
.ah-b.slot .cdv{position:absolute;left:0;bottom:0;height:3px;width:0;background:var(--ds-muted)}
/* lot 2 of « La Brute »: a skill's uses, a filled square a use left; a skill spent in the muted grey; the opening's tag in the accent; a float's second line */
.ah-b.slot .pips{display:inline-flex;gap:3px;margin-right:6px;vertical-align:1px}
.ah-b.slot em .fam{display:none}
.ah-b.slot .pips i{display:block;width:7px;height:7px;background:var(--ds-ivory);border:1px solid var(--ds-ivory)}
.ah-b.slot .pips i.x{background:none;border-color:var(--ds-muted)}
.ah-b.slot.spent b,.ah-b.slot.spent .ord{color:var(--ds-muted)}
/* an ultimate and a super stand out on the bar (journal Passe SO2): the rank's tab standing on the tile's top edge, a diamond before the name (filled for the ultimate, hollow for the super), a ring
   (the accent for the ultimate, ivory for the super) that brightens, and for the ultimate pulses, once it is ready; muted again while it charges its breath */
.ah-b.slot .rk{display:none;position:absolute;bottom:100%;left:8px;padding:1px 7px;font:400 var(--ds-fs-small)/1.1 var(--ds-title);letter-spacing:.12em;text-transform:uppercase;text-decoration:none;background:var(--ds-ink);border:1px solid currentColor}
.ah-b.slot.rk-ultimate .rk,.ah-b.slot.rk-super .rk{display:block}
.ah-b.slot.rk-ultimate,.ah-b.slot.rk-super{overflow:visible}
.ah-b.slot.rk-ultimate{box-shadow:inset 0 0 0 1px var(--ds-accent)}.ah-b.slot.rk-ultimate .rk{color:var(--ds-accent)}
.ah-b.slot.rk-super{box-shadow:inset 0 0 0 1px var(--ds-ivory)}.ah-b.slot.rk-super .rk{color:var(--ds-ivory)}
.ah-b.slot.rk-ultimate b::before,.ah-b.slot.rk-super b::before{content:"";display:inline-block;width:7px;height:7px;margin-right:7px;vertical-align:1px;transform:rotate(45deg)}
.ah-b.slot.rk-ultimate b::before{background:var(--ds-accent)}.ah-b.slot.rk-super b::before{border:1px solid var(--ds-ivory)}
.ah-b.slot.rk-ultimate:not(.spent):not(.cooling){background:linear-gradient(0deg,color-mix(in srgb,var(--ds-accent) 16%,transparent),transparent 70%)}
.ah-b.slot.rk-ultimate.ready{box-shadow:inset 0 0 0 2px var(--ds-accent),0 0 16px color-mix(in srgb,var(--ds-accent) 45%,transparent);animation:ahu 1.4s ease-in-out infinite alternate}
.ah-b.slot.rk-super.ready{box-shadow:inset 0 0 0 2px var(--ds-ivory)}
.ah-b.slot.rk-ultimate.charging,.ah-b.slot.rk-super.charging{box-shadow:inset 0 0 0 2px var(--ds-accent)}
.ah-b.slot.rk-ultimate.spent,.ah-b.slot.rk-ultimate.cooling,.ah-b.slot.rk-super.spent,.ah-b.slot.rk-super.cooling{box-shadow:inset 0 0 0 1px var(--ds-muted);background:none}
.ah-b.slot.rk-ultimate.spent .rk,.ah-b.slot.rk-ultimate.cooling .rk,.ah-b.slot.rk-super.spent .rk,.ah-b.slot.rk-super.cooling .rk{color:var(--ds-muted)}
.ah-b.slot.rk-ultimate.spent b::before,.ah-b.slot.rk-ultimate.cooling b::before{background:var(--ds-muted)}.ah-b.slot.rk-super.spent b::before,.ah-b.slot.rk-super.cooling b::before{border-color:var(--ds-muted)}
@keyframes ahu{to{box-shadow:inset 0 0 0 2px var(--ds-accent),0 0 6px color-mix(in srgb,var(--ds-accent) 20%,transparent)}}
html.cdt-reduced .ah-b.slot.rk-ultimate.ready{animation:none}
@media (max-width:1240px){.ah-b.slot .rk{display:none!important}}
#arena-hud .ah-tags b.op{color:var(--ds-accent);border-color:var(--ds-accent)}
#ah-dmg div small{display:block;margin-top:2px;font:600 var(--ds-fs-small)/1.2 var(--ds-text);-webkit-text-stroke:4px var(--ds-ink);paint-order:stroke fill;color:var(--ds-accent);text-align:center}
.ah-b.ctl b{color:var(--ds-ivory)}
#arena-hud .ah-b.ctl kbd{width:max-content;min-width:30px;flex:none}
.ah-b.ctl.active b,.ah-b.ctl.active em{color:var(--ds-accent)}
#arena-hud .ah-b.ctl.active kbd{border-color:var(--ds-accent);color:var(--ds-accent)}
@media (max-width:1240px){.ah-b.slot .ord{grid-row:1;margin-bottom:2px}}
@media (max-height:480px){#arena-hud .ah-ch{margin-top:3px;gap:2px}}
`;

export class AutoHud {
  readonly el: HTMLDivElement;
  private c = new Map<string, unknown>();
  private btn = new Map<string, HTMLButtonElement>();
  private q = <T extends Element>(s: string) => this.el.querySelector(s) as T;
  onAction: (id: string, down: boolean) => void = () => {};
  project: (who: Seat) => { x: number; y: number } = () => ({ x: 0, y: 0 });
  readonly ready: Promise<void>;
  private names: Record<Seat, string>;
  /** the manual mode (the operator's CM-07): key caps on the skills, the ready one ringed; else the plan's conditions */
  private hand = false;

  /** the pause's keyboard line: the words while Space pauses, else the player's key and the words after it (the remapping, journal Passe RM2) */
  private resumeLine(): string { return firstSlot(keysOf().pause)?.c === 'Space' ? this.t.resume : `${actName('pause')} ${this.t.resumePad ?? ''}`.trim(); }

  /** `name(id)`: an action's name in the page's language (Ren's skills, a rival's skills and blows) */
  constructor(replay: AutoReplay, portraits: Record<Seat, HTMLCanvasElement | null>, names: Record<Seat, string>, private name: (id: string) => string, private t: AutoTexts = AUTO_TEXTS_EN, time: TimeOfDay | null = null, rep?: { text: string; face: string | null }) {
    installDesign(time);
    this.ready = fontsReady();
    this.names = names;
    // each fighter's ultimates (an exploit's rank, journal Passe SK2): a failed one is said over its striker
    for (const k of ['ren', 'marek'] as Seat[]) this.ults[k] = new Set(replay.fighters[k].skills.filter((a) => a.role === 'exploit' || a.role === 'finisher').map((a) => a.id));
    for (const [id, css] of [['arena-hud-css', CSS], ['arena-dyn-css', DYN_CSS], ['arena-auto-css', AUTO_CSS]] as const) {
      if (!document.getElementById(id)) { const st = document.createElement('style'); st.id = id; st.textContent = css; document.head.appendChild(st); }
    }
    this.el = document.createElement('div'); this.el.id = 'arena-hud'; this.el.classList.add('dyn', 'auto');
    if (replay.fighters.ren.hand) this.el.classList.add('hand');
    const M = replay.hud();
    // the two modes (the operator's CM-07, journal Passe CM2): manual, a key cap on each skill and the ready one ringed; auto, its place in the order and its condition (the plan), no key
    const hand = !!replay.fighters.ren.hand, plan = replay.fighters.ren.tactic;
    this.hand = hand;
    const cond = (i: number): string => tx(`auto.cond.${plan?.[i] ?? 'auto'}` as TextKey);
    // an ultimate and a super stand out on the bar (the operator's request of 2026-12-01, « la mise en avant de la competences ultime en combat ( via le HUD ) car elles semblent se confondre avec
    // les autres competences .... pareil pour la competences super », journal Passe SO2): the rank's tab over the tile, its diamond before the name, a ring in the accent for the ultimate and in ivory for the super
    const slots = M.slots.map((s, i) => { const rk = skillRank(s.id), rankTxt = rk === 'technique' ? '' : tx(rk === 'ultimate' ? 'ui.rank.ultimate' : 'ui.rank.super'); return `<button class="ah-b slot wide${rk === 'technique' ? '' : ` rk-${rk}`}" type="button" tabindex="-1" data-slot="${s.id}" data-label="${i + 1}. ${this.name(s.id)}${rankTxt ? ` (${rankTxt})` : ''}" aria-label="${i + 1}. ${this.name(s.id)}${rankTxt ? ` (${rankTxt})` : ''}${hand ? '' : ` · ${cond(i)}`}">${rankTxt ? `<u class="rk" aria-hidden="true">${rankTxt}</u>` : ''}<span class="ord">${hand ? bindCap(`skill${i + 1}` as 'skill1') : i + 1}</span><b>${this.name(s.id)}</b><em><span class="pips" aria-hidden="true">${'<i></i>'.repeat(s.uses)}</span><span class="fam">${t.families[s.family] ?? ''}</span>${hand ? '' : `<span class="cond">${cond(i)}</span>`}<span class="cdn"></span></em><i class="pg"></i><i class="cdv"></i></button>`; }).join('');
    const ctl = (id: 'speed' | 'skip' | 'pause', act: 'attack' | 'dodge' | 'pause', label: string, sub: string) => `<button class="ah-b ctl wide" type="button" data-act="${id}" aria-label="${label} (${actName(act)})">${bindCap(act)}<b>${label}</b><em>${sub}</em></button>`;
    const card = (who: Seat, side: 'l' | 'r', sub: string) => `<div class="ah-f ${side}" id="ah-${who}" aria-label="${names[who]}, ${sub}"><canvas class="ah-port" width="24" height="24" aria-hidden="true"></canvas><div class="ah-card"><div class="ah-nm${names[who].length > 22 ? ' xlong' : names[who].length > 16 ? ' long' : ''}">${names[who]}<em></em></div><div class="ah-hp" role="meter" aria-label="${t.health(names[who])}" aria-valuemin="0" aria-valuemax="${M[who].maxHp}"><u></u><i></i></div><div class="ah-rs" role="meter" aria-label="${t.breakBar}" aria-valuemin="0" aria-valuemax="100"><span>${t.breakBar}</span><div class="ah-rb"><i></i><s></s></div></div><div class="ah-ch off" aria-live="off"><span></span><div class="ah-cb"><i></i></div></div><div class="ah-tags"><b class="op"></b><b class="wd"></b><b class="bs"></b><b class="st"></b></div><div class="ah-state"></div>${who === 'marek' && rep ? `<div class="ah-rep">${rep.face ? `<img src="${rep.face}" alt="" width="32" height="32">` : ''}<span>${rep.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span></div>` : ''}</div></div>`;
    this.el.setAttribute('aria-label', t.subtitle);
    this.el.innerHTML = `<div class="top"></div><div class="bot"></div>
      ${card('ren', 'l', t.subRen)}${card('marek', 'r', t.subMarek)}
      <div id="ah-dmg"></div><div id="ah-bar" aria-label="${t.order}"><span class="ah-mode">${tx(hand ? 'v2.mode.manual' : 'v2.mode.auto')}</span>${slots}<span class="ah-sep"></span>${ctl('speed', 'attack', t.speed, t.speedSub)}${ctl('skip', 'dodge', t.skip, hand ? tx('auto.skip.hand') : t.skipSub)}${ctl('pause', 'pause', t.pauseBtn, t.pauseSub)}</div>
      <div id="ah-ko" role="status"><div><b></b><span></span></div></div>
      <div id="ah-pause" role="status"><div><b>${t.pause}</b><span class="kb">${this.resumeLine()}</span><span class="pad-only">${bindCap('pause')}${t.resumePad ?? ''}</span><button class="ah-set" type="button">${keyCap('Esc')}${tx('set.title')}</button></div></div>
      <div id="ah-rotate" role="alert"><div><b>${t.title}</b><span>${t.rotate}</span></div></div>`;
    document.body.appendChild(this.el);
    onSettings(() => { const kb = this.el.querySelector('#ah-pause .kb'); if (kb) kb.textContent = this.resumeLine(); });
    this.el.querySelector('#ah-pause .ah-set')?.addEventListener('click', () => window.dispatchEvent(new Event('cdt-open-settings')));
    for (const who of ['ren', 'marek'] as Seat[]) {
      const src = portraits[who], cv = this.q<HTMLCanvasElement>(`#ah-${who} .ah-port`);
      // a whole number of pixels per texel (L4): 2 or 1 times a baked 32 px face, 3 or 2 times a generated 24 px one
      if (src) { cv.width = src.width; cv.height = src.height; if (src.width > 24) { cv.style.setProperty('--ah-s', `${2 * src.width}px`); cv.style.setProperty('--ah-n', `${src.width}px`); } const x = cv.getContext('2d')!; x.imageSmoothingEnabled = false; if (who === 'marek') { x.translate(src.width, 0); x.scale(-1, 1); } x.drawImage(src, 0, 0); }
    }
    this.el.querySelectorAll<HTMLButtonElement>('.ah-b.ctl').forEach((b) => {
      const id = b.dataset.act!;
      this.btn.set(id, b);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.onAction(id, true); this.flash(id); });
    });
    // the hand (SY-09): a click on a skill's line presses it, as its key does
    this.el.querySelectorAll<HTMLButtonElement>('.ah-b.slot').forEach((b, i) => {
      this.btn.set(`slot:${b.dataset.slot}`, b); this.btn.set(`skill${i + 1}`, b);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.onAction(`skill${i + 1}`, true); this.flash(`skill${i + 1}`); });
    });
  }

  still(on: boolean): void {
    this.el.classList.toggle('still', on);
    if (!on) this.q('#ah-dmg').textContent = '';
  }

  flash(id: string): void {
    const b = this.btn.get(id === 'attack' ? 'speed' : id === 'dodge' ? 'skip' : id); if (!b) return;
    b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
  }

  private set(k: string, v: unknown, apply: () => void): void { if (this.c.get(k) !== v) { this.c.set(k, v); apply(); } }
  private cls(k: string, el: Element, c: string, on: boolean): void { this.set(`${k}|${c}`, on, () => el.classList.toggle(c, on)); }

  private card(id: Seat, g: AutoGauge, stateText: string): void {
    const root = this.q(`#ah-${id}`), t = this.t;
    this.set(`hp${id}`, g.hpPct, () => { (root.querySelector('.ah-hp i') as HTMLElement).style.width = `${g.hpPct}%`; (root.querySelector('.ah-hp u') as HTMLElement).style.width = `${g.hpPct}%`; root.querySelector('.ah-hp')!.setAttribute('aria-valuenow', String(g.hp)); });
    this.set(`hpt${id}`, g.hp, () => { root.querySelector('.ah-nm em')!.textContent = `${g.hp} / ${g.maxHp}`; });
    const rs = root.querySelector('.ah-rs')!, gp = Math.round(g.gaugePct);
    this.set(`rs${id}`, gp, () => { (rs.querySelector('i') as HTMLElement).style.width = `${gp}%`; rs.setAttribute('aria-valuenow', String(gp)); });
    const stun = g.broken ? Math.round(100 - (100 * g.stunLeft) / Math.max(0.01, g.stunDur)) : 0;
    this.set(`rss${id}`, stun, () => { (rs.querySelector('s') as HTMLElement).style.width = `${stun}%`; });
    this.cls(`rsb${id}`, rs, 'brk', g.broken);
    const label = g.broken ? t.brokenTag(Math.ceil(g.stunLeft)) : t.breakBar;
    this.set(`rsl${id}`, label, () => { rs.querySelector('span')!.textContent = label; });
    const wd = root.querySelector('.ah-tags .wd')!, bs = root.querySelector('.ah-tags .bs')!;
    // the skill's own name (lot 2 of « La Brute »: a rival's protection is its own, not Ren's Rampart)
    const w = g.ward > 0 ? `${g.wardId ? this.name(g.wardId) : t.wardOn} ${Math.ceil(g.ward)} s` : '', b = g.boost > 0 ? `${g.boostId ? this.name(g.boostId) : t.boostOn} ${Math.ceil(g.boost)} s` : '';
    this.set(`wd${id}`, w, () => { wd.textContent = w; wd.classList.toggle('on', !!w); });
    this.set(`bs${id}`, b, () => { bs.textContent = b; bs.classList.toggle('on', !!b); });
    // the opening (PB-1's faille): its seconds left, while it lasts
    const op = root.querySelector('.ah-tags .op')!, o = g.open > 0 ? `${t.openOn} ${Math.ceil(g.open)} s` : '';
    this.set(`op${id}`, o, () => { op.textContent = o; op.classList.toggle('on', !!o); });
    // the harmful states on it (GE-8): each one's word, its doses, its seconds left
    const stEl = root.querySelector('.ah-tags .st')!, sl = (g.states ?? []).map((x) => `${t.states[x.id] ?? x.id}${x.dose > 1 ? ` ×${x.dose}` : ''} ${Math.ceil(x.left)} s`).join(' · ');
    this.set(`st${id}`, sl, () => { stEl.textContent = sl; stEl.classList.toggle('on', !!sl); });
    // the charge on the timeline: what it charges, filling until it leaves (a skill or a heavy blow in the accent)
    const ch = root.querySelector('.ah-ch')!, c = g.charge, big = !!c && c.kind !== 'light';
    this.cls(`cho${id}`, ch, 'off', !c);
    this.cls(`chb${id}`, ch, 'big', big);
    const nm = c ? t.charging(this.name(c.id)) : '';
    this.set(`chn${id}`, nm, () => { ch.querySelector('span')!.textContent = nm; });
    const w2 = c ? Math.round(c.pct) : 0;
    this.set(`chw${id}`, w2, () => { (ch.querySelector('i') as HTMLElement).style.width = `${w2}%`; });
    const se = root.querySelector('.ah-state')!;
    this.set(`st${id}`, stateText, () => { if (stateText) se.textContent = stateText; se.classList.toggle('on', !!stateText); });
  }

  /** per frame: the replay's state to the DOM (cached writes only) */
  update(M: AutoHudModel, visible: boolean, paused: boolean, fast: boolean, over: boolean): void {
    const t = this.t;
    this.cls('hud', this.el, 'off', !visible);
    this.card('ren', M.ren, M.ren.broken ? t.stunned : over && M.winner === 'marek' ? t.down : '');
    this.card('marek', M.marek, M.marek.broken ? t.stunned : over && M.winner === 'ren' ? t.down : '');
    for (const s of M.slots) {
      const b = this.btn.get(`slot:${s.id}`); if (!b) continue;
      this.cls(`c${s.id}`, b, 'charging', s.charging);
      this.cls(`k${s.id}`, b, 'cooling', s.cool > 0 && !s.charging);
      // its uses left as pips; spent once none is left: it rests, its seconds counting down, and its uses come back whole when its breath ends (SF-1)
      this.cls(`a${s.id}`, b, 'spent', s.left <= 0 && !s.charging);
      this.set(`u${s.id}`, s.left, () => { b.querySelectorAll('.pips i').forEach((p, k) => p.classList.toggle('x', k >= s.left)); b.setAttribute('aria-label', `${b.dataset.label ?? ''} · ${t.uses(s.left, s.uses)}`); });
      this.cls(`w${s.id}`, b, 'waiting', s.waiting);
      // manual: the skill that can leave now (a use left, its gap run out, not charging) is ringed
      this.cls(`r${s.id}`, b, 'ready', this.hand && s.left > 0 && s.cool <= 0 && !s.charging && !s.waiting && !over);
      const cd = s.cool > 0 && !s.charging ? Math.ceil(s.cool) : 0;
      this.set(`cd${s.id}|${s.waiting}`, cd, () => { (b.querySelector('em .cdn') as HTMLElement).textContent = cd ? t.secs(cd) : ''; b.title = s.waiting ? t.waiting : cd ? t.secs(cd) : ''; });
      const cw = cd ? Math.round(s.coolPct) : 0;
      this.set(`cw${s.id}`, cw, () => { (b.querySelector('.cdv') as HTMLElement).style.width = `${cw}%`; });
      const pg = s.charging && M.ren.charge ? Math.round(M.ren.charge.pct) : 0;
      this.set(`pg${s.id}`, pg, () => { (b.querySelector('.pg') as HTMLElement).style.width = `${pg}%`; });
    }
    const sp = this.btn.get('speed')!;
    this.cls('fast', sp, 'active', fast);
    const sub = fast ? t.speedOn : t.speedSub;
    this.set('spsub', sub, () => { sp.querySelector('em')!.textContent = sub; });
    for (const id of ['speed', 'skip', 'pause']) this.cls(`on${id}`, this.btn.get(id)!, 'on', !over);
    // the pause's control: in the accent and saying how to go on while the bout waits
    const pb = this.btn.get('pause')!, ps = paused ? t.resumePad ?? t.resume : t.pauseSub;
    this.cls('ispaused', pb, 'active', paused && !over);
    this.set('pausesub', ps, () => { pb.querySelector('em')!.textContent = ps; });
    this.cls('pause', this.q('#ah-pause'), 'on', paused && !over);
  }

  /** the events' feedback: floating numbers, a dodge, a guard, a break, a ward or a boost taking hold, the K.O. screen */
  onEvents(evs: ReplayEvent[]): void {
    const t = this.t;
    for (const e of evs) {
      if (e.type === 'impact') this.impact(e);
      // an interruption over the fighter cut, a parry over the striker parried: both left open (the duel's seconds); an opener's or a whiff's opening
      else if (e.type === 'interrupt') { this.float(e.who as Seat, t.interrupted, 'ap', -34, this.openLine(AUTO_RULES.interrupt.open)); this.ultMiss(e.who as Seat, e.action, 'cut'); }
      else if (e.type === 'parry') { this.float(e.to as Seat, t.parried, 'ap', -34, this.openLine(AUTO_RULES.parry.open)); this.ultMiss(e.to as Seat, e.action, 'parried'); }
      else if (e.type === 'open' && (e.why === 'opener' || e.why === 'whiff') && !e.again) this.float(e.who as Seat, t.opened, 'ap', -34, t.secs(Math.round(Number(e.dur))));
      else if (e.type === 'clash') { this.float(e.who as Seat, t.clash, 'guarded'); this.float(e.to as Seat, t.clash, 'guarded'); this.ultMiss(e.who as Seat, e.action, 'lost'); this.ultMiss(e.to as Seat, e.vs, 'lost'); }
      // Disarm's lifting and Wrist Strike's wait over the target (NC-10), the wait's seconds below
      else if (e.type === 'strip') this.float(e.who as Seat, t.stripped, 'ap', -34);
      else if (e.type === 'sap') this.float(e.who as Seat, t.sapped, 'ap', -34, t.secs(Math.round(Number(e.dur))));
      // a harmful state over the fighter it takes hold of, its seconds below; a poison's, a burn's or a bleeding's damage as a number (GE-8)
      else if (e.type === 'state') this.float(e.who as Seat, `${t.states[e.state as string] ?? String(e.state)}${Number(e.dose) > 1 ? ` ×${e.dose}` : ''}`, 'ap', -34, t.secs(Math.round(Number(e.dur))));
      else if (e.type === 'stateTick') this.float(e.who as Seat, `-${e.damage}`, 'hit', 4);
      // an action frozen by a paralysis: the word over its fighter, the seconds it lasts below (GC-3, GC-5)
      else if (e.type === 'freeze') this.float(e.who as Seat, t.frozen, 'ap', -34, t.secs(Math.round(Number(e.dur) * 10) / 10));
      else if (e.type === 'break') this.float(e.who as Seat, t.breakFloat, 'guardbreak', -34);
      else if (e.type === 'effect') this.float(e.who as Seat, e.action ? this.name(e.action as string) : e.family === 'defensive' ? t.wardOn : t.boostOn, 'ap', -34);
      else if (e.type === 'ko') { const ko = this.q('#ah-ko'); ko.querySelector('b')!.textContent = e.who === 'marek' ? t.victory : t.defeat; ko.querySelector('span')!.textContent = t.isDown(this.names[e.who as Seat]); ko.classList.add('on'); this.el.classList.add('ko'); }
      else if (e.type === 'reset') { this.q('#ah-ko').classList.remove('on'); this.el.classList.remove('ko'); this.q('#ah-dmg').textContent = ''; }
    }
  }

  /** each fighter's ultimates (their ids) */
  private ults: Partial<Record<Seat, Set<string>>> = {};
  /** an ultimate that failed: no cinematic, its use spent; said over its striker, its name below (presentation only, the operator's note on SK-6) */
  private ultMiss(who: Seat, action: unknown, how: UltMiss): void {
    if (typeof action !== 'string' || !this.ults[who]?.has(action)) return;
    this.float(who, this.t.ultMiss[how], 'ap', -60, this.name(action));
  }

  /** an interruption's or a parry's second line: the opening it leaves */
  private openLine(secs: number): string { return `${this.t.openOn} ${this.t.secs(secs)}`; }

  /** the float of each fighter's latest blow taken (an enchaînement's later blows add to it: one number for the action, § 35.6) */
  private last: Partial<Record<Seat, { action: string; el: HTMLElement }>> = {};
  private impact(e: ReplayEvent): void {
    const t = this.t, to = e.to as Seat, res = e.result as string, total = Number(e.total ?? e.damage);
    const sub = res === 'dodged' ? '' : e.inBreak ? t.inBreak(AUTO_RULES.brk.dmg) : e.inOpen ? t.inOpen(AUTO_RULES.open.dmg) : '';
    const prev = this.last[to];
    // a later blow of the same action: the action's total so far in the float its first blow opened, drawn again so that it reads (a guarded first blow and a
    // later one landing read as a blow landing)
    if (e.follow === true && prev && prev.action === e.action && prev.el.isConnected && res !== 'dodged') {
      const guarded = res === 'guarded' && prev.el.className === 'guarded';
      prev.el.className = guarded ? 'guarded' : 'hit';
      prev.el.firstChild!.textContent = guarded ? t.guarded(total) : `-${total}`;
      if (sub && !prev.el.querySelector('small')) { const x = document.createElement('small'); x.textContent = sub; prev.el.appendChild(x); }
      prev.el.style.animation = 'none'; void prev.el.offsetWidth; prev.el.style.animation = '';
      return;
    }
    // (a blow its striker's blindness made miss: « Missed », GE-8)
    const el = this.float(to, res === 'dodged' ? (e.miss ? t.missed : t.dodged) : res === 'guarded' ? t.guarded(total) : `-${total}`, res, 26, sub);
    if (res === 'dodged' || res === 'guarded') this.ultMiss(e.from as Seat, e.action, e.miss ? 'missed' : res);
    this.last[to] = { action: e.action as string, el };
  }

  private float(who: Seat, text: string, cls: string, dy = 26, sub = ''): HTMLElement {
    const p = this.project(who), el = document.createElement('div');
    el.className = cls; el.appendChild(document.createTextNode(text));
    if (sub) { const s = document.createElement('small'); s.textContent = sub; el.appendChild(s); }
    el.style.left = `${Math.round(p.x)}px`; el.style.top = `${Math.round(p.y + dy)}px`;
    this.q('#ah-dmg').appendChild(el);
    setTimeout(() => { if (!this.el.classList.contains('still')) el.remove(); }, 1100);
    return el;
  }
}

/** an action's name on the cards and the foot (the page's language): Ren's light attack and his skills, a rival's blows and skills */
export function autoActionName(id: string, _t?: unknown): string {
  if (id === 'light' || id === 'm_light') return tx('auto.light');
  if (id === 'm_heavy') return tx('auto.heavy');
  const foe = FOE_SKILLS[id];
  return foe ? word(foe.name) : skillName(id);
}
