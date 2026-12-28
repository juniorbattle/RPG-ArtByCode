import { AUTO_RULES, autoDuel, autoGaugeDecay, autoPace, autoWhen, isBlow, type AutoAction, type AutoEvent, type AutoFighter, type AutoResult, type AutoRole, type AutoStateId } from '../combat/auto';
import { autoFoe, autoGap, autoRaceSheet, autoRen, kitPlaceOf } from '../combat/autoData';
import { REN_BASE } from '../combat/stats';
import { V2_START_KIT } from '../combat/v2duel';
import { GENERICS } from '../narrative/generics';
import { NPC_BASE, NPC_FIGHTERS } from '../narrative/npcFighters';
import { autoGenericSheet } from '../combat/autoData';

/** The arena's side of the duel played by the computer (lot 2 of briefs/combat-auto.md § 17.3, journal Passe LC3): the duel is decided before the arena opens
 *  (src/combat/auto.ts, the game's own result), the arena plays its script. `AutoReplay` reads the script (`log`, with each event's state, `trace`) on the
 *  arena's clock and shows it as the presentation reads a duel (ArenaApp's `DuelSim`: each fighter's health, state and animation, the events of today's
 *  duels: `impact`, `break`, `stun`, `effect`, `ko`), so that the approved combat sheets, the effects, the stands and the sound follow it without a new image;
 *  plus what the HUD of this duel shows (both charges on the timeline, both gauges, Ren's four skills with their prices). The model « La Brute » (PB-1, journal
 *  Passe CF3) has no AP of the three-button duel: the presentation's `ap` stays 0, the action points of the operator's PQ-16 (journal Passe CC10) are `pa`, read from the script's
 *  lines; since its lot 2 the replay tells its openings (`open`, the duel's own rule read from the script: an
 *  opener's blow, an interruption, a parry, a big action dodged), its interruptions and parries (`interrupt`, `parry`, a parry drawn as the striker's blow
 *  meeting the parrier's block), each blow's place (in a break, in an opening) and an enchaînement's running total, and each skill's price against the points held. Pure: the
 *  tests run it in Node and check that it ends on the duel's own result. */

export type Seat = 'ren' | 'marek';
/** the animation the presentation reads (DynamicSim's names: strike, heavy, skillOff, skillDef, skillSup, dodge, block, hit, recover, ko, ready) */
export interface AutoAnim { name: string; t: number; dur: number; impactAt?: number; prep?: number; loop?: boolean; stunned?: boolean }
/** what a fighter shows: the presentation's `DuelFighter` and its current action (`act.def`: the sheets read a rival's skill family from it) */
export interface AutoSide {
  hp: number; maxHp: number; ap: number; state: 'idle' | 'acting' | 'stunned' | 'down'; stateT: number; guarding: boolean; anim: AutoAnim;
  act: { def: { id: string; kind: 'light' | 'heavy' | 'skill'; family?: string; anim: string }; t: number } | null;
}
/** a fighter's charge on the timeline: its action, when it began, when it leaves */
export interface AutoCharge { id: string; kind: 'light' | 'heavy' | 'skill'; family: 'offensive' | 'defensive' | 'support' | null; start: number; leave: number }

/** an event of the presentation (the shapes of today's DynEvent the arena, the effects, the stands and the sound already read) */
export type ReplayEvent = { type: string; t?: number } & Record<string, unknown>;

/** the form of the day's sign (the operator's LC6-7 « Les deux signes », journal Passe LC7; AC-08): told once at the start of the bout for a fighter whose blows are
 *  × 1.05 and more (« up ») or × 0.95 and less (« down »), Ren's then the opponent's; nothing between */
export const FORM_SIGN_FROM = 0.05;
export const FORM_AT: Readonly<Record<Seat, number>> = { ren: 0.35, marek: 0.75 };
export const formSignOf = (form: number): 'up' | 'down' | null => (form >= 1 + FORM_SIGN_FROM - 1e-9 ? 'up' : form <= 1 - FORM_SIGN_FROM + 1e-9 ? 'down' : null);

/** the wind-up the presentation draws before a blow lands (s): the strike's run-up, then its follow-through after the impact; a skill's longer */
export const WIND = { light: 0.2, heavy: 0.3, skill: 0.3, effect: 0.15, follow: 0.18, nextHit: 0.12, critChain: 0.25, dodge: 0.32, block: 0.3, flinch: 0.22 };

const SEATS: Seat[] = ['ren', 'marek'];
const kindOf = (a: AutoAction): 'light' | 'heavy' | 'skill' => (a.kind === 'light' ? 'light' : 'skill');
const familyOf = (a: AutoAction): AutoCharge['family'] => (a.ward ? 'defensive' : a.boost ? 'support' : a.kind === 'light' ? null : a.family ?? 'offensive');
/** the clip a blow or an effect plays (dynamicView maps them onto the sheets' clips) */
const animOf = (a: AutoAction): string => (a.ward ? 'skillDef' : a.boost ? 'skillSup' : kindOf(a) === 'light' ? 'strike' : kindOf(a) === 'heavy' ? 'heavy' : 'skillOff');

/** a blow, an effect or a reaction drawn on screen, read from the whole script before the duel plays (journal Passe LC4): its clip, when its animation
 *  starts, its impact in it, its length; `follow`: an enchaînement's next blow (its run-up within the gap since the one before) */
export interface AutoWindow { name: string; t0: number; impactAt: number; dur: number; follow?: boolean; id: string; kind: 'light' | 'heavy' | 'skill'; family: string }

/** a harmful spell on its way (journal Passe VX13): who casts it, which, from when it may be drawn (its charge begun, any stun of its caster over), when it takes
 *  hold; read from the whole script before the duel plays, so that it leaves its caster before it lands and a charge that is cut casts nothing */
export interface AutoCast { who: Seat; action: string; from: number; land: number }
/** how long after it takes hold a cast is still given out (past any spell's end) */
const CAST_TAIL = 2;

/** an action's first blow that will land (journal Passe VX20): who strikes, with what, when; read from the whole script, so that a drawing that announces its
 *  blow starts before it. A blow dodged, guarded, parried, missed or cut is none */
export interface AutoStrike { who: Seat; action: string; land: number }
/** how long before it lands a blow is given out (past any drawing's announce, at ×2 too) */
const STRIKE_AHEAD = 1;

/** a protection as the arena draws it while it holds (journal Passe VX18, src/arena/fx/guards.ts): the skill, since when, until when its time runs, when it last
 *  took a blow, when it ended (its time run out, or lifted by a strip; null while it holds) */
export interface AutoWard { id: string; since: number; until: number; hit: number; end: number | null }
/** how long after its end it is still given out (past its fall) */
const WARD_TAIL = 0.5;

interface State {
  side: AutoSide; charge: AutoCharge | null;
  g: number; gT: number; broken: boolean; stunEnd: number; stunDur: number;
  /** a ward or a boost under way: until when, its length, what it does to the gauge (the ward on the gauge one takes, the boost on the gauge one gives) */
  ward: { until: number; dur: number; gauge: number; id?: string } | null; boost: { until: number; dur: number; gauge: number; load?: boolean; id?: string } | null;
  /** the last protection raised, for its drawing: it outlives the ward by its fall */
  hold: AutoWard | null;
  /** the heavy blow's cooldown: the only action that waits (the skills have a price in action points since journal Passe CC10) */
  cd: Record<string, { until: number; dur: number }>;
  /** the action points held, as the script's lines give them (a light hit that landed, a skill paid); the next skill free (a rally); the price of the last of its skills that struck; its skills charge slower until (a sap) */
  pa: number; free: boolean; skillPrice?: number; sapUntil: number;
  /** the opponent's sequence (a big action charged) told to the sound's layers (sequenceStart / sequenceEnd) */
  seq: boolean;
  /** Ren charging a skill: its tier on the ladder of his four (`AutoReplay.tierOf`, 0 none), told as the charge's tier (lot 4, journal Passe LC6) */
  tier: number;
  /** open until (s on the duel's clock): neither guard nor dodge, the damage taken × 1.25 (PB-1's « faille », read from the script by the duel's rule) */
  openUntil: number;
  /** the damage of the action striking now, its blows added up (an enchaînement's total: the arena shows one number, § 35.6) */
  hitSum: number;
  /** the harmful states on it (the operator's GE-8 « Ainsi », journal Passe GP4-2): until when, their doses */
  sts: Partial<Record<AutoStateId, { until: number; dose: number; since: number }>>;
  /** what a conditional skill reads (journal Passe SC2, as the duel keeps it): when this fighter last dodged, guarded or parried, when one of its skills last struck and
   *  which; and its charges' quickening and slowing (the mark reads the condition when the blow would arrive) */
  defAt?: number; skillAt?: number; skillRole?: AutoRole; disarmedUntil?: number; hasteUntil: number; slowUntil: number;
  /** the reaction its fighter holds against the blow arriving at `until` (journal Passe CC12): the player's guard or dodge, from his press to the impact */
  rx?: { how: 'guard' | 'dodge'; until: number } | null;
}

/** the HUD's reading of one fighter */
export interface AutoGauge {
  hp: number; maxHp: number; hpPct: number; ap: number;
  /** the action points held and the most one holds (journal Passe CC10) */
  pa: number; paCap: number;
  /** the gauge toward a break (0-100 % of DB5-4's 70), full while broken; the stun's seconds left and its length */
  gaugePct: number; broken: boolean; stunLeft: number; stunDur: number;
  ward: number; boost: number;
  /** the protection's and the support's skill (its name on the card: lot 2 of « La Brute ») */
  wardId?: string; boostId?: string;
  /** the opening's seconds left (0 when not open) */
  open: number;
  /** the harmful states on it, their doses and seconds left (GE-8; absent without one) */
  states?: Array<{ id: AutoStateId; dose: number; left: number }>;
  /** `zone`: the share (0-100) of the charge's bar the last `parryWin` s take, for a blow the player may answer (the opponent's skill that strikes), else 0 (journal Passe CC12) */
  charge: { id: string; kind: string; family: string | null; pct: number; left: number; zone: number } | null;
}
/** what Ren can answer now (the arena's cue, journal Passe CC12): the opponent charges a skill that strikes; `guard` and `dodge` whether each press would be taken, `parry` whether a guard pressed now is a parry,
 *  `held` the reaction he holds until the blow arrives */
export interface AutoReactView {
  guard: boolean; dodge: boolean; parry: boolean; held: 'guard' | 'dodge' | null;
  /** why a reaction would do nothing now (the operator's L5-8, journal Passe CC25): the blow goes through a guard / cannot be dodged, Ren cannot react, the points are short; null when it would be taken */
  whyGuard: 'pierce' | 'down' | 'pa' | null; whyDodge: 'undodge' | 'down' | 'pa' | null;
}
export interface AutoHudModel {
  t: number; over: boolean; winner: Seat | null;
  ren: AutoGauge; marek: AutoGauge;
  /** Ren's four skills in his order: its price in action points (0 while a rally has made the next one free), whether it is the one charging, whether he holds enough to pay it (`usable`),
   *  the heavy blow's seconds left (`cool`: the only action that waits); `met`: it can be launched now and its moment would be there when it arrives, what it then counts more (×; 0 else):
   *  the button's mark (the operator's CS-10 « Oui, pour toutes les compétences sous condition », journal Passe SC2) */
  slots: Array<{ id: string; family: string; price: number; charging: boolean; usable: boolean; waiting: boolean; met: number; place: number }>;
  /** the reactions on offer (null: the opponent charges nothing Ren can answer) */
  react: AutoReactView | null;
}

export class AutoReplay {
  /** the arena's step, and the fighters' names (the tools read them as a duel's data) */
  readonly D: { dt: number; fighters: Record<Seat, { name: string }> };
  t = 0;
  over = false;
  readonly f: Record<Seat, AutoSide>;
  end: number;
  winner: Seat;
  /** the duel's rules (the proofs read the gauge's decay and the break's stun from the page) */
  readonly rules = AUTO_RULES;
  /** the hand's press waiting for Ren's next choice (SY-09): its time and skill, until the script shows Ren charging it; the HUD marks its line */
  pressed: { t: number; skill: string } | null = null;
  private s: Record<Seat, State>;
  private i = 0;
  private out: ReplayEvent[] = [];
  private acts: Record<Seat, Map<string, AutoAction>>;
  private ids: Record<string, Seat>;
  private koT = -1;
  /** the form's sign told, by fighter (once a bout; passed over by « Skip » and a moment sought) */
  private formTold: Partial<Record<Seat, boolean>> = {};
  /** each fighter's blows and effects, and its reactions to the other's, in the order they start (`windowsOf`) */
  wins: Record<Seat, AutoWindow[]>;
  reacts: Record<Seat, AutoWindow[]>;
  /** the harmful spells of the script, in the order they take hold */
  spellCasts: AutoCast[] = [];
  /** the blows of the script that land, an action's first, in the order they land */
  coming: AutoStrike[] = [];
  /** the charge's ladder as the duel of before built it (src/combat/charge.ts): the light attack at 0, then Ren's four skills by their charge time, the shortest
   *  first; `tiers` its length. Ren charging a skill tells its tier (`chargeTier`), so that the charge's sounds and effects of lot S3 and FX play at the level
   *  they played when that skill was released (src/audio/sfx.ts, src/arena/fx/fxRecipes.ts: `chargeLevel`), and the music's rule F hears « la charge » */
  readonly tiers: number;
  private ladder = new Map<string, number>();

  constructor(public result: AutoResult, readonly fighters: { ren: AutoFighter; marek: AutoFighter }, names: Record<Seat, string> = { ren: 'Ren', marek: 'Marek' }) {
    this.D = { dt: 1 / 120, fighters: { ren: { name: names.ren }, marek: { name: names.marek } } };
    if (!result.log) throw new Error('the arena plays a duel\'s script: autoDuel(..., { log: true, trace: true })');
    [...fighters.ren.skills].map((a, k) => ({ a, k })).sort((x, y) => x.a.charge - y.a.charge || x.k - y.k).forEach(({ a }, r) => this.ladder.set(a.id, r + 1));
    this.tiers = 1 + fighters.ren.skills.length;
    this.acts = { ren: actionsOf(fighters.ren), marek: actionsOf(fighters.marek) };
    this.ids = { [fighters.ren.id]: 'ren', [fighters.marek.id]: 'marek' };
    const w = result.winner ?? (result.hp[0] / result.maxHp[0] >= result.hp[1] / result.maxHp[1] ? 0 : 1);
    this.winner = w === 0 ? 'ren' : 'marek';
    this.end = result.t;
    ({ wins: this.wins, reacts: this.reacts, casts: this.spellCasts, strikes: this.coming } = windowsOf(result.log, this.ids, this.acts));
    this.f = { ren: null!, marek: null! };
    this.s = { ren: null!, marek: null! };
    this.reset();
  }

  /** from the start of the duel */
  reset(): void {
    this.t = 0; this.i = 0; this.over = false; this.koT = -1; this.out = []; this.formTold = {};
    SEATS.forEach((seat, k) => {
      const x = this.fighters[seat], maxHp = this.result.maxHp[k];
      void x;
      const side: AutoSide = { hp: maxHp, maxHp, ap: 0, state: 'idle', stateT: 0, guarding: false, anim: { name: 'ready', t: 0, dur: 1, loop: true }, act: null };
      this.f[seat] = side;
      this.s[seat] = { side, charge: null, g: 0, gT: 0, broken: false, stunEnd: 0, stunDur: AUTO_RULES.brk.stun, ward: null, hold: null, boost: null, cd: {}, pa: AUTO_RULES.pa.start, free: false, sapUntil: 0, seq: false, tier: 0, openUntil: 0, hitSum: 0, sts: {}, hasteUntil: 0, slowUntil: 0 };
    });
    this.out.push({ type: 'reset' });
    this.refresh();
  }

  /** the arena's clock: every line of the script up to `t` */
  step(dt = this.D.dt): void {
    if (this.over && this.koT >= 0) { this.t += dt; this.refresh(); return; }
    this.t = Math.min(this.t + dt, this.end + 0.001);
    this.play(true);
    if (!this.over && this.t >= this.end) this.finish(true);
    this.refresh();
  }

  /** « Passer au résultat » (AC-13): every line left applied without its sounds and effects, then the end of the duel told */
  skip(): void {
    if (this.over) return;
    this.t = this.end;
    this.play(false);
    if (!this.over) this.finish(true);
    this.refresh();
  }

  drain(): ReplayEvent[] { const e = this.out; this.out = []; return e; }

  private play(tell: boolean): void {
    const log = this.result.log!;
    while (this.i < log.length && log[this.i].t <= this.t + 1e-9) {
      const e = log[this.i++];
      // what ran out before this line, then the line (the last blow of a duel skipped is still told: its K.O.)
      this.expire(e.t, tell);
      this.apply(e, tell || this.i === log.length);
      if (this.over) break;
    }
    this.expire(this.t, tell);
    this.forms(tell);
  }

  /** the form of the day's sign of each fighter whose time has come (FORM_AT), told once; under « Skip » or a seek only marked */
  private forms(tell: boolean): void {
    SEATS.forEach((seat, k) => {
      if (this.formTold[seat] || this.t < FORM_AT[seat] - 1e-9) return;
      this.formTold[seat] = true;
      const sign = formSignOf(this.result.form[k]);
      if (tell && sign && !this.over) this.emit({ type: 'formSign', who: seat, sign, form: this.result.form[k] });
    });
  }

  /** the stuns, wards and boosts that run out by `t`, in the order of the script (a line after a stun's end carries the state after it) */
  private expire(t: number, tell: boolean): void {
    for (const seat of SEATS) {
      const s = this.s[seat];
      // at its end to the billionth (the arena's clock adds its steps: a frame exactly at the end of a 10 s stun read a hair short of it, journal Passe SL3)
      if (s.broken && t >= s.stunEnd - 1e-9) {
        s.broken = false; s.g = 0; s.gT = s.stunEnd;
        if (tell) this.emit({ type: 'stunEnd', who: seat });
        // Ren's charge, paused by the stun (the duel's rule), goes on: its breath again, without its tier's note (lot 4)
        if (tell && s.tier && s.charge) this.emit({ type: 'chargeHold', who: seat, idx: s.tier });
      }
      if (s.rx && t >= s.rx.until + 1e-6) s.rx = null;
      if (s.ward && t >= s.ward.until) { if (s.hold) s.hold.end = s.ward.until; s.ward = null; if (tell) this.emit({ type: 'wardEnd', who: seat }); }
      if (s.boost && t >= s.boost.until) { s.boost = null; if (tell) this.emit({ type: 'boostEnd', who: seat }); }
      for (const [k, v] of Object.entries(s.sts)) if (v && t >= v.until - 1e-9) { delete s.sts[k as AutoStateId]; if (tell) this.emit({ type: 'stateEnd', who: seat, state: k }); }
    }
  }

  private emit(e: ReplayEvent): void { this.out.push({ ...e, t: this.t }); }

  private apply(e: AutoEvent, tell: boolean): void {
    const seat = this.ids[e.who], s = this.s[seat], other: Seat = seat === 'ren' ? 'marek' : 'ren', o = this.s[other];
    if (e.s) { this.s.ren.g = e.s[0]; this.s.ren.gT = e.t; this.s.marek.g = e.s[1]; this.s.marek.gT = e.t; }
    const a = e.act ? this.acts[seat].get(e.act) : undefined;
    // the action points the line says its fighter holds (a light hit that landed; a skill paid)
    if (e.pa !== undefined && e.ev !== 'refuse') s.pa = e.pa;
    // a point a light hit earned at the cap is lost: told, the HUD blinks the squares (the operator's L5-2, journal Passe CC25)
    if (tell && e.lost) this.emit({ type: 'paLost', who: seat });
    switch (e.ev) {
      // a skill leaves and pays (journal Passe CC10): the points it leaves, the rally's free skill spent
      case 'pay': { s.free = false; if (tell) this.emit({ type: 'pay', who: seat, action: e.act, cost: e.cost ?? 0, pa: s.pa }); break; }
      // a press that could not be paid at the choice (« refus sans effet, avec un signal »): told, nothing changes
      case 'refuse': { if (tell) this.emit({ type: 'refuse', who: seat, action: e.act, pa: e.pa ?? s.pa, cost: e.cost ?? 0, ...(e.how ? { how: e.how, why: e.why } : {}) }); break; }
      // a reaction (journal Passe CC12), a rival's too (journal Passe CC26): the fighter's own action is cut (nothing paid for it), its charge and its sequence end there, and it
      // holds the guard or the dodge until the blow arrives, told once
      case 'react': {
        if (s.charge) { s.charge = null; this.release(seat, tell); }
        if (s.seq) { s.seq = false; if (tell) this.emit({ type: 'sequenceEnd', who: seat }); }
        s.tier = 0;
        s.rx = { how: e.how ?? 'guard', until: e.at ?? e.t };
        if (tell) this.emit({ type: 'react', who: seat, how: e.how, parry: !!e.parry, action: e.act, cost: e.cost ?? 0, pa: s.pa, cancel: !!e.cancel });
        break;
      }
      case 'charge': {
        if (!a) throw new Error(`no action ${e.act} for ${e.who}`);
        s.charge = { id: a.id, kind: kindOf(a), family: familyOf(a), start: e.t, leave: e.at ?? e.t };
        if (seat === 'ren' && this.pressed && a.id === this.pressed.skill && e.t >= this.pressed.t - 0.01) this.pressed = null;
        // the opponent charging a big action: its sequence, for the music's layers (the lead steps aside, the tension rises: rule F)
        if (seat === 'marek' && kindOf(a) !== 'light' && !a.ward && !a.boost) { s.seq = true; if (tell) this.emit({ type: 'sequenceStart', who: seat, len: 1 }); }
        if (tell) this.emit({ type: 'commandStart', who: seat, action: a.id, kind: kindOf(a), prep: Math.max(0, (e.at ?? e.t) - e.t), impactAt: 0, reactable: false, seqIdx: 0, seqLen: 0 });
        // the opponent starts a skill that strikes, which the player can answer (the parry zone shows on its bar): the first-duel lesson of the answers reads it (the operator's L5-10, journal Passe CC25)
        if (tell && seat === 'marek' && this.answerable()) this.emit({ type: 'answerStart', who: seat, action: a.id, left: Math.max(0, (e.at ?? e.t) - e.t) });
        // Ren charging a skill or his heavy blow: its tier reached at once (the charge's note, its breath while it fills, the music's tension: lot 4, journal Passe
        // LC6; the heavy blow the first tier, SL1-6); his light attack is the ladder's 0, as before (nothing)
        s.tier = seat === 'ren' ? this.tierOf(a.id) : 0;
        if (tell && s.tier) this.emit({ type: 'chargeTier', who: seat, action: a.id, idx: s.tier, open: true, prep: Math.max(0, (e.at ?? e.t) - e.t) });
        break;
      }
      case 'ward': case 'boost': {
        if (!a) break;
        const eff = a.ward ?? a.boost!, k = { until: e.t + eff.dur, dur: eff.dur, gauge: eff.gauge, id: a.id };
        if (e.ev === 'ward') { s.ward = k; s.hold = { id: a.id, since: e.t, until: k.until, hit: -1e9, end: null }; }
        else s.boost = { ...k, ...(a.role === 'load' ? { load: true } : {}) };
        s.charge = null;
        this.release(seat, tell, a.role === 'hex');
        // the quickening and the slowing of the charges, as the duel sets them (src/combat/auto.ts land)
        if (a.role === 'haste') s.hasteUntil = e.t + AUTO_RULES.haste.dur;
        else if (a.role === 'slow') o.slowUntil = e.t + AUTO_RULES.slow.dur;
        // a rally (Ralliement, journal Passe SK5, U-53): haste, and the next skill costs nothing, as the duel does it
        else if (a.role === 'rally') { s.hasteUntil = Math.max(s.hasteUntil, e.t + AUTO_RULES.rally.haste); s.free = true; }
        if (tell) this.emit({ type: 'effect', who: seat, action: a.id, family: e.ev === 'ward' ? 'defensive' : 'support', dur: eff.dur, ...(a.role === 'hex' ? { spell: true } : {}) });
        break;
      }
      // a remedy (Remède, journal Passe SK5): health given back to its user and every state of theirs cured, told (the number, the states ended)
      case 'heal': {
        if (e.hp !== undefined) s.side.hp = e.hp;
        // (a reprieve gives health back and cures nothing, journal Passe SC2)
        if (a?.role !== 'reprieve') for (const k of Object.keys(s.sts) as AutoStateId[]) { delete s.sts[k]; if (tell) this.emit({ type: 'stateEnd', who: seat, state: k }); }
        if (tell) this.emit({ type: 'heal', who: seat, action: e.act, amount: e.dmg ?? 0, hp: s.side.hp });
        break;
      }
      // the thorns' return (Garde d’épines): a share of the blow that went through back to its striker, told as a number over them; it can end the duel
      case 'reflect': {
        if (e.hp !== undefined) s.side.hp = e.hp;
        if (tell) this.emit({ type: 'reflect', who: seat, action: e.act, damage: e.dmg ?? 0, hp: s.side.hp });
        if (e.hp !== undefined && e.hp <= 0) this.ko(seat, true);
        break;
      }
      case 'hit': case 'guarded': case 'dodged': {
        if (!a) break;
        // an action's first blow ends its charge (its later blows, an enchaînement's, come after it)
        const first = !!s.charge, kind = kindOf(a);
        s.charge = null;
        if (first) this.release(seat, tell);
        if (first && s.seq) { s.seq = false; if (tell) this.emit({ type: 'sequenceEnd', who: seat }); }
        // a load is spent by the first offensive action that leaves (the duel's rule): its card goes
        if (first && kind !== 'light' && s.boost?.load) { s.boost = null; if (tell) this.emit({ type: 'boostEnd', who: seat }); }
        if (e.hp !== undefined) o.side.hp = e.hp;
        // a blow the target's ward weighed on (the duel traces it, `fx`), or one an evade stance let by: its drawing lights again
        if (o.hold && o.hold.end === null && (e.fx === 1 || (e.ev === 'dodged' && !e.miss && this.acts[other].get(o.hold.id)?.role === 'evade'))) o.hold.hit = e.t;
        // what the conditional skills read (journal Passe SC2), as the duel keeps it: the target's defence, the striker's skill that struck
        if (e.ev === 'guarded' || (e.ev === 'dodged' && !e.miss)) o.defAt = e.t;
        if (a.kind === 'skill' && e.ev !== 'dodged') { s.skillAt = e.t; s.skillRole = a.role; s.skillPrice = a.price ?? 0; }
        // the gauge this blow fills: the duel writes it on the blow's line (`g`, traced), so the HUD shows it at the blow (journal Passe LC5's note; lot 4 computed
        // it here, the model's gear and loads now in it)
        if (e.g !== undefined && e.ev !== 'dodged' && !o.broken) { o.g = e.g; o.gT = e.t; }
        const dmg = e.dmg ?? 0;
        // where it lands (the duel's own order: a break, an opening, before this blow's own effects) and its action's damage so far
        const inBreak = o.broken, inOpen = !o.broken && o.openUntil > e.t + 1e-9;
        s.hitSum = first ? dmg : s.hitSum + dmg;
        // (a blow its striker's blindness made miss, `miss`: the target does not dodge it, the arena says « Missed »: GE-8)
        if (tell && e.ev === 'dodged' && !e.miss && other === 'ren') this.emit({ type: 'reactStart', who: other, kind: 'dodge', cost: 0, early: false });
        // `follow`: an enchaînement's next blow (not its action's first); the first duel's tutorial reads it (lot 3, src/ui/duelTutorial.ts), the arena, the
        // effects, the stands and the sound do not; no AP since PB-1 (`apGain` 0)
        if (tell) this.emit({ type: 'impact', from: seat, to: other, action: a.id, kind: e.ev === 'hit' && e.crit ? 'heavy' : kind, ...(e.ev === 'hit' && e.crit ? { crit: true } : {}), result: e.ev === 'hit' ? 'hit' : e.ev, ...(e.miss ? { miss: true } : {}), damage: dmg, mitigated: 0, hp: o.side.hp, resist: o.g, follow: !first, apGain: 0, total: s.hitSum, inBreak, inOpen, line: e.t });
        if (e.hp !== undefined && e.hp <= 0) { this.ko(other, true); break; }
        // the openings the duel makes (src/combat/auto.ts hitOnce): an opener's first blow that lands opens its target; a big action dodged opens its striker
        if (first && e.ev !== 'dodged' && a.role === 'opener') this.open(other, e.t + AUTO_RULES.opener, 'opener', tell);
        if (first && e.ev === 'dodged' && a.kind !== 'light' && AUTO_RULES.whiff) this.open(seat, e.t + AUTO_RULES.whiff, 'whiff', tell);
        break;
      }
      case 'break': {
        s.stunDur = e.dur ?? AUTO_RULES.brk.stun; s.broken = true; s.stunEnd = e.t + s.stunDur;
        // its charge is paused the stun's length (the duel's own rule): its leave, already in the script, comes later
        if (tell) { this.emit({ type: 'break', who: seat }); this.emit({ type: 'stun', who: seat, dur: s.stunDur, why: 'break' }); }
        break;
      }
      // an interruption cuts the action the other fighter charged (its use spent), staggers it and opens it; a parry takes the other's big blow and leaves its
      // striker open (no counter-blow: AC-07): its charge ends there, told (`interrupt`, `parry`: the arena draws the parry, the HUD says both)
      case 'interrupt': case 'parry': {
        const cut = e.act ? this.acts[other].get(e.act) : undefined;
        if (e.ev === 'parry') { s.defAt = e.t; if (s.hold && s.hold.end === null) s.hold.hit = e.t; }
        if (o.charge) { o.charge = null; this.release(other, tell); }
        if (o.seq) { o.seq = false; if (tell) this.emit({ type: 'sequenceEnd', who: other }); }
        if (tell) this.emit(e.ev === 'interrupt' ? { type: 'interrupt', who: other, by: seat, action: e.act } : { type: 'parry', who: seat, to: other, action: e.act, kind: cut ? kindOf(cut) : 'skill' });
        this.open(other, e.t + (e.ev === 'interrupt' ? AUTO_RULES.interrupt.open : AUTO_RULES.parry.open), e.ev, tell);
        break;
      }
      // a strip (Disarm, the operator's NC-4, journal Passe SK4): the target's protection, quickening and load lifted, their cards gone, told (« Disarmed »); a
      // sap (Wrist Strike, NC-7, U-53): the target's skills charge slower for a time, told (« Sapped »)
      case 'strip': {
        if (o.ward) { if (o.hold) o.hold.end = e.t; o.ward = null; if (tell) this.emit({ type: 'wardEnd', who: other }); }
        const b = o.boost ? this.acts[other].get(o.boost.id ?? '')?.role : undefined;
        if (o.boost && (b === 'haste' || b === 'load')) { o.boost = null; if (tell) this.emit({ type: 'boostEnd', who: other }); }
        o.hasteUntil = Math.min(o.hasteUntil, e.t);
        o.disarmedUntil = e.t + AUTO_RULES.when.burst.disarmed;
        if (tell) this.emit({ type: 'strip', who: other, by: seat, action: e.act });
        break;
      }
      // what a super breaks besides the gauge (journal Passes SU1 / SU2): the armour, the wind, the legs or the guard of the target, told for its length (the word over it)
      case 'mark': {
        if (tell) this.emit({ type: 'mark', who: other, by: seat, role: e.mark, action: e.act, dur: e.len ?? 0 });
        break;
      }
      case 'sap': {
        o.sapUntil = e.t + AUTO_RULES.sap.delay;
        if (tell) this.emit({ type: 'sap', who: other, by: seat, action: e.act, dur: AUTO_RULES.sap.delay });
        break;
      }
      // a harmful state takes hold on the striker's opponent (GE-8): its card's tag, told (`state`: its word over the fighter, its borrowed look and sound, GE-9); a
      // poison's, a burn's or a bleeding's damage (`tick`: `who` the one it hurts), told as a number
      case 'afflict': {
        if (!e.state) break;
        // (a state renewed keeps the time it first took hold: its mark does not come again)
        o.sts[e.state] = { until: e.t + (e.len ?? 0), dose: e.dose ?? 1, since: o.sts[e.state]?.since ?? e.t };
        if (tell) this.emit({ type: 'state', who: other, by: seat, state: e.state, dose: e.dose ?? 1, dur: e.len ?? 0, action: e.act });
        break;
      }
      // an action frozen by a paralysis (GC-3): the fighter does not start it, its length told (the word over it)
      case 'freeze': {
        if (tell) this.emit({ type: 'freeze', who: seat, action: e.act, dur: e.len ?? 0 });
        break;
      }
      case 'tick': {
        if (e.hp !== undefined) s.side.hp = e.hp;
        if (tell) this.emit({ type: 'stateTick', who: seat, state: e.state, damage: e.dmg ?? 0, hp: s.side.hp });
        if (e.hp !== undefined && e.hp <= 0) this.ko(seat, true);
        break;
      }
      // a clash (BL1-8): two blows met, both charges end there without damage, told once (the guard's sparks and sound, « Clash »); a light attack lost to a
      // big action (`beat`): its charge ends, the big action's blow follows
      case 'clash': {
        const end = (k: Seat): void => { const x = this.s[k]; if (x.charge) { x.charge = null; this.release(k, tell); } if (x.seq) { x.seq = false; if (tell) this.emit({ type: 'sequenceEnd', who: k }); } };
        end(seat);
        if (!e.beat) { end(other); if (tell && a) this.emit({ type: 'clash', who: seat, to: other, action: a.id, vs: e.vs, kind: kindOf(a) }); }
        break;
      }
    }
  }

  /** Ren's tier for a skill (0 his light attack or a rival's action); his heavy blow, a base attack since SY-02, the first tier (the operator's SL1-6 « Sa charge au
   *  premier palier (au lot 2) », journal Passe SL2: heard coming as a skill is) */
  tierOf(id: string): number { return this.ladder.get(id) ?? 0; }

  /** the action charged leaves: Ren's skill tells its release (the charge's whip and its light, lot S3 and FX); `spell`: a harmful spell, already gone toward its
   *  target (its drawing is its own, journal Passe VX13: the whip is heard, no light bursts on Ren) */
  private release(seat: Seat, tell: boolean, spell = false): void {
    const s = this.s[seat], idx = s.tier;
    s.tier = 0;
    if (tell && idx) this.emit({ type: 'chargeRelease', who: seat, idx, ok: true, ...(spell ? { spell: true } : {}) });
  }

  /** a fighter left open until `until` (the duel keeps the later end of two), told when it opens: who, why, for how long */
  private open(seat: Seat, until: number, why: 'opener' | 'interrupt' | 'parry' | 'whiff', tell: boolean): void {
    const s = this.s[seat], was = s.openUntil > this.t + 1e-9;
    s.openUntil = Math.max(s.openUntil, until);
    if (tell && !this.over) this.emit({ type: 'open', who: seat, why, dur: +(s.openUntil - this.t).toFixed(2), again: was });
  }

  private ko(loser: Seat, tell: boolean): void {
    if (this.over) return;
    this.over = true; this.koT = this.t;
    const s = this.s[loser]; s.side.state = 'down'; s.charge = null;
    for (const seat of SEATS) { this.s[seat].charge = null; this.s[seat].tier = 0; }
    if (tell) this.emit({ type: 'ko', who: loser });
  }

  /** the script ends without a K.O. (past the duel's last second, decided on the health shares): the loser goes down all the same */
  private finish(tell: boolean): void { this.ko(this.winner === 'ren' ? 'marek' : 'ren', tell); }

  /** each fighter's state and animation now (the presentation's DynamicSim names) */
  private refresh(): void {
    const t = this.t;
    for (const seat of SEATS) {
      const s = this.s[seat], f = s.side, c = s.charge;
      if (f.state === 'down' || (this.over && this.koT >= 0 && seat !== this.winner)) { f.state = 'down'; f.anim = { name: 'ko', t: t - this.koT, dur: 0.9 }; f.act = null; continue; }
      // (a line is played up to 1e-9 s before the clock reaches it: the stun's clip never starts below 0, which drew no frame, journal Passe SL1)
      if (s.broken && t < s.stunEnd) { f.state = 'stunned'; f.anim = { name: 'recover', t: Math.max(0, t - (s.stunEnd - s.stunDur)), dur: s.stunDur, stunned: true }; f.act = null; continue; }
      // its blow or effect up to its impact (a blow lands drawn), else a reaction (a dodge, a block; a flinch only while it strikes nothing), else the blow's
      // follow-through: each drawn from its window, its run-up begun before it lands
      const r = this.at(this.reacts[seat], t), strike = this.at(this.wins[seat], t), landing = !!strike && t - strike.t0 <= strike.impactAt + 0.04;
      // (the same hair below 0 on a reaction: a looping clip, a combat sheet's block, gave the frame -1, journal Passe AL3)
      if (r && !landing && (r.name !== 'hit' || !strike)) { f.state = 'idle'; f.anim = { name: r.name, t: Math.max(0, t - r.t0), dur: r.dur, impactAt: r.impactAt }; f.act = null; continue; }
      if (strike) {
        f.state = 'acting';
        f.anim = { name: strike.name, t: Math.max(0, t - strike.t0), dur: strike.dur, impactAt: strike.impactAt, prep: 0 };
        f.act = { def: { id: strike.id, kind: strike.kind, family: strike.family, anim: strike.name }, t: t - strike.t0 };
        continue;
      }
      if (r) { f.state = 'idle'; f.anim = { name: r.name, t: Math.max(0, t - r.t0), dur: r.dur, impactAt: r.impactAt }; f.act = null; continue; }
      // a rival charging a big action holds its wind-up's first frame (its telegraph): the sheets draw a rival's skill by its family
      if (c && seat === 'marek' && c.kind !== 'light') {
        const a = this.acts.marek.get(c.id)!, name = animOf(a), prep = Math.max(0, c.leave - c.start);
        f.state = 'acting';
        f.anim = { name, t: Math.max(0, t - c.start), dur: prep + 0.4, impactAt: prep + 0.3, prep: prep + 1 };
        f.act = { def: { id: c.id, kind: c.kind, family: c.family ?? 'offensive', anim: name }, t: t - c.start };
        continue;
      }
      f.state = 'idle'; f.act = null;
      // Ren on his guard while one of his skills can leave (he holds enough points to pay one), else at rest
      f.anim = { name: seat === 'marek' || this.skillReady(t) ? 'ready' : 'idle', t, dur: 1, loop: true };
    }
  }

  /** the opponent charges a skill that strikes (the player's reactions answer it, not its light attack), not paused by a stun */
  private answerable(): AutoAction | null {
    const c = this.s.marek.charge, a = c ? this.acts.marek.get(c.id) : undefined;
    return c && a && !this.over && a.kind === 'skill' && isBlow(a) && !(this.s.marek.broken && this.t < this.s.marek.stunEnd) ? a : null;
  }
  /** what Ren can answer now, as the duel would take the press (open, broken: neither guard nor dodge; the points short; a blow that goes through a guard or cannot be dodged) */
  private reactions(): AutoReactView | null {
    const a = this.answerable(), c = this.s.marek.charge, r = this.s.ren, R = AUTO_RULES.reaction;
    if (!a || !c) return null;
    const down = (r.broken && this.t < r.stunEnd) || r.openUntil > this.t, held = r.rx && this.t < r.rx.until + 1e-6 ? r.rx.how : null;
    const guard = !down && !held && !a.pierce && r.pa + 1e-9 >= R.guard, dodge = !down && !held && !a.undodge && r.pa + 1e-9 >= R.dodge;
    return {
      held, guard, dodge, parry: !down && !held && !a.unparry && c.leave - this.t <= R.parryWin + 1e-9,
      whyGuard: guard || held ? null : down ? 'down' : a.pierce ? 'pierce' : 'pa', whyDodge: dodge || held ? null : down ? 'down' : a.undodge ? 'undodge' : 'pa',
    };
  }

  /** one of Ren's skills can leave now: he holds the points to pay one */
  private skillReady(t: number): boolean { void t; return this.fighters.ren.skills.some((a) => this.canPay(a)); }

  /** Ren can pay a skill now (the duel's own check: the price in points, none after a rally) */
  private canPay(a: AutoAction): boolean { const s = this.s.ren; return s.pa + 1e-9 >= (s.free ? 0 : a.price ?? 0); }

  /** the latest window begun by `t`, while it lasts */
  private at(list: AutoWindow[], t: number): AutoWindow | null {
    let lo = 0, hi = list.length - 1, k = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m].t0 <= t + 1e-9) { k = m; lo = m + 1; } else hi = m - 1; }
    return k >= 0 && t < list[k].t0 + list[k].dur ? list[k] : null;
  }

  // ------------------------------------------------------------------------------------------------ what the presentation asks a duel

  /** the opponent's big action coming (the camera's push, its blade's light): its kind, its progress */
  incoming(): { kind: string; action: string; castProgress: number; windowOpen: boolean; name?: string } | null {
    const c = this.s.marek.charge;
    if (!c || c.kind === 'light' || c.family === 'defensive' || c.family === 'support' || this.over) return null;
    return { kind: c.kind, action: c.kind === 'heavy' ? 'm_heavy' : c.id, castProgress: Math.max(0, Math.min(1, (this.t - c.start) / Math.max(0.01, c.leave - c.start))), windowOpen: false };
  }
  /** Ren's charge as the sheets draw it (his own charge frames, low for the light attack, high for a skill), while no blow is drawn */
  chargeView(): { held: boolean; reached: number; waiting: number } {
    const c = this.s.ren.charge, f = this.f.ren;
    return { held: !!c && f.state === 'idle' && !this.over && !this.at(this.reacts.ren, this.t), reached: c && c.kind !== 'light' ? 1 : 0, waiting: -1 };
  }
  /** Ren's charge as the effects' breath reads it (src/arena/fx/combatFx.ts, the charge held: the charged command's ChargeView): while he charges a skill, not
   *  stunned, the duel not over; null else */
  chargeFx(): { held: boolean; launch: number; waiting: number; tiers: { length: number } } | null {
    const s = this.s.ren;
    return s.tier && s.charge && !this.over && !(s.broken && this.t < s.stunEnd) ? { held: true, launch: s.tier, waiting: -1, tiers: { length: this.tiers } } : null;
  }
  command(): boolean { return false; }
  react(): boolean { return false; }
  setGuard(): void { /* the duel is the computer's */ }

  /** the harmful spells on their way or just landed now (src/arena/fx/spells.ts draws them on the duel's clock) */
  casts(): AutoCast[] { return this.spellCasts.filter((c) => this.t >= c.from - 1e-9 && this.t <= c.land + CAST_TAIL); }
  /** the blows about to land (src/arena/fx/combatFx.ts starts the drawings that announce theirs) */
  strikes(): AutoStrike[] { return this.coming.filter((s) => s.land > this.t + 1e-9 && s.land <= this.t + STRIKE_AHEAD); }
  /** the harmful states on each fighter now: since when, until when (their marks) */
  marks(): Record<Seat, Array<{ id: AutoStateId; since: number; until: number }>> {
    const of = (seat: Seat) => (Object.entries(this.s[seat].sts) as Array<[AutoStateId, { until: number; since: number }]>).filter(([, v]) => v.until > this.t).map(([id, v]) => ({ id, since: v.since, until: v.until }));
    return { ren: of('ren'), marek: of('marek') };
  }

  /** the protection each fighter holds now, or has just lost */
  wards(): Record<Seat, AutoWard | null> {
    const of = (seat: Seat): AutoWard | null => { const h = this.s[seat].hold; return h && (h.end === null || this.t - h.end < WARD_TAIL) ? { ...h } : null; };
    return { ren: of('ren'), marek: of('marek') };
  }

  /** the HUD's reading now */
  hud(): AutoHudModel {
    const g = (seat: Seat): AutoGauge => {
      const s = this.s[seat], f = s.side, c = s.charge, max = AUTO_RULES.gauge.max;
      const gauge = s.broken && this.t < s.stunEnd ? max : Math.max(0, s.g - autoGaugeDecay(this.fighters[seat].end) * (this.t - s.gT));
      return {
        hp: Math.max(0, Math.ceil(f.hp)), maxHp: f.maxHp, hpPct: pct(f.hp, f.maxHp), ap: f.ap, pa: s.pa, paCap: AUTO_RULES.pa.cap,
        gaugePct: pct(gauge, max), broken: s.broken && this.t < s.stunEnd, stunLeft: s.broken ? Math.max(0, s.stunEnd - this.t) : 0, stunDur: s.stunDur,
        ward: s.ward ? Math.max(0, s.ward.until - this.t) : 0, boost: s.boost ? Math.max(0, s.boost.until - this.t) : 0,
        open: !this.over && s.openUntil > this.t ? s.openUntil - this.t : 0,
        ...(Object.keys(s.sts).length ? { states: (Object.entries(s.sts) as Array<[AutoStateId, { until: number; dose: number }]>).filter(([, v]) => v.until > this.t).map(([id, v]) => ({ id, dose: v.dose, left: v.until - this.t })) } : {}),
        ...(s.ward?.id ? { wardId: s.ward.id } : {}), ...(s.boost?.id ? { boostId: s.boost.id } : {}),
        // a stun pauses the charge: the card says the stun, not a charge that does not move
        charge: c && !this.over && !(s.broken && this.t < s.stunEnd) ? { id: c.id, kind: c.kind, family: c.family, pct: pct(this.t - c.start, c.leave - c.start), left: Math.max(0, c.leave - this.t), zone: seat === 'marek' && this.answerable() ? pct(AUTO_RULES.reaction.parryWin, c.leave - c.start) : 0 } : null,
      };
    };
    const ren = this.s.ren;
    return {
      t: this.t, over: this.over, winner: this.over ? this.winner : null, ren: g('ren'), marek: g('marek'), react: this.reactions(),
      slots: this.fighters.ren.skills.map((a, _i, all) => {
        const charging = ren.charge?.id === a.id, usable = this.canPay(a);
        const met = !this.over && !charging && usable ? this.momentOf(a) : 0;
        // its place of the six (the operator's KT-1, journal Passe CC18): the techniques 0 to 3, the super 4, the ultimate 5; -1 a fifth technique no place has
        return { id: a.id, family: familyOf(a) ?? 'offensive', price: ren.free ? 0 : a.price ?? 0, charging, usable, waiting: this.pressed?.skill === a.id && !this.over, met, place: kitPlaceOf(all.map((x) => x.id), a.id) };
      }),
    };
  }

  /** what a skill of Ren's would count more if he launched it now (0: nothing): its moment read when it would arrive (its charge at his Speed, quickened or slowed), by
   *  the duel's own rules (src/combat/auto.ts: autoWhen for the conditional skills; the exploit's, the punish's, the finisher's and the last stand's as hitOnce reads them) */
  private momentOf(a: AutoAction): number {
    const R = AUTO_RULES, s = this.s.ren, o = this.s.marek, x = this.fighters.ren, now = this.t;
    const at = now + a.charge * autoPace(x) * (s.hasteUntil > now ? R.haste.k : 1) * (s.slowUntil > now ? R.slow.k : 1) * (a.kind === 'skill' && s.sapUntil > now ? R.sap.k : 1);
    const open = o.openUntil >= at, broken = o.broken && o.stunEnd >= at, c = o.charge, exposed = !!c && c.kind !== 'light' && c.leave >= at;
    const foeHp = o.side.hp / o.side.maxHp, hp = s.side.hp / s.side.maxHp;
    switch (a.role) {
      case 'exploit': return open || broken || exposed ? R.exploit.hi / R.exploit.lo : 0;
      case 'punish': return exposed ? R.punish : 0;
      case 'finisher': return foeHp < R.finisher.below ? R.finisher.hi / R.finisher.lo : 0;
      case 'laststand': return hp < R.laststand.below ? R.laststand.hi / R.laststand.lo : 0;
      default: break;
    }
    const yes = autoWhen(a.role, {
      at, id: a.id, defAt: s.defAt, skillAt: s.skillAt, skillRole: s.skillRole, skillPrice: s.skillPrice, wardUntil: s.ward?.until ?? 0, hp,
      // (« Tout pour le tout »: this blow takes the last point, U-53)
      dry: s.pa - (s.free ? 0 : a.price ?? 0) <= 0,
      foe: { hp: foeHp, gauge: broken ? R.gauge.max : Math.max(0, o.g - autoGaugeDecay(this.fighters.marek.end) * (now - o.gT)), broken, statesUntil: Math.max(0, ...Object.values(o.sts).map((v) => v?.until ?? 0)), slowUntil: o.slowUntil, disarmedUntil: o.disarmedUntil ?? 0 },
    });
    if (!yes) return 0;
    return a.role === 'reprieve' ? R.reprieve.hi / R.reprieve.lo : (R.when as Partial<Record<string, { mul: number }>>)[a.role ?? '']?.mul ?? 0;
  }

  /** a skill of Ren's cannot be paid now: a press on it is refused at once, with a signal, and never queued (« refus sans effet, avec un signal », journal Passe CC10) */
  cannotPay(id: string): boolean { const a = this.acts.ren.get(id); return !!a && a.kind === 'skill' && !this.canPay(a); }
  /** the time of the last line of the script played */
  lastLineT(): number { return this.i > 0 ? this.result.log![this.i - 1].t : 0; }
  /** the hand (the operator's SY-09 « Au prochain choix de Ren, une compétence en attente », journal Passe SY2): the duel replayed from a press with the presses so far
   *  (src/combat/auto.ts `o.commands`). One draw per blow keeps every line already played (checked here): the script from now on is the new one, its end, its winner
   *  and its blows' windows with it; a line played that differs (never seen) replays the duel to now without its sounds. True when the lines played are kept */
  replace(r: AutoResult, pressed: { t: number; skill: string } | null): boolean {
    const a = this.result.log!, b = r.log;
    if (!b) throw new Error('the arena plays a duel’s script: autoDuel(..., { log: true, trace: true })');
    let same = true;
    for (let k = 0; k < this.i && same; k++) { const x = a[k], y = b[k]; same = !!y && x.t === y.t && x.ev === y.ev && x.who === y.who && x.act === y.act && x.dmg === y.dmg && x.hp === y.hp; }
    this.result = r; this.end = r.t;
    const w = r.winner ?? (r.hp[0] / r.maxHp[0] >= r.hp[1] / r.maxHp[1] ? 0 : 1);
    this.winner = w === 0 ? 'ren' : 'marek';
    ({ wins: this.wins, reacts: this.reacts, casts: this.spellCasts, strikes: this.coming } = windowsOf(r.log ?? undefined, this.ids, this.acts));
    if (!same) this.seek(this.t);
    this.pressed = pressed;
    return same;
  }
  /** the time of the first line of the script that matches (a scripted moment of the captures), or -1 */
  timeOf(match: (e: AutoEvent) => boolean): number { const e = this.result.log!.find(match); return e ? e.t : -1; }
  /** the duel at `t` (a scripted moment): replayed from the start without its sounds and effects; its `reset` is told (the HUD and the effects clear what
   *  the duel before left: a K.O. screen) */
  seek(t: number): void {
    this.out = []; this.reset();
    const log = this.result.log!;
    this.t = Math.min(t, this.end);
    while (this.i < log.length && log[this.i].t <= this.t + 1e-9) { const e = log[this.i++]; this.expire(e.t, false); this.apply(e, false); if (this.over) break; }
    this.expire(this.t, false);
    this.forms(false);
    this.refresh();
  }

  hash(): string {
    const h = (seat: Seat) => { const f = this.f[seat], s = this.s[seat]; return `${f.hp}:${f.ap}:${f.state}:${s.g.toFixed(2)}:${s.charge?.id ?? '-'}`; };
    return `${h('ren')};${h('marek')};${this.t.toFixed(3)};${this.i}`;
  }
}

const pct = (a: number, b: number): number => (b > 0 ? Math.max(0, Math.min(100, Math.round((a / b) * 1000) / 10)) : 0);
/** every blow, effect and reaction of the script, before the duel plays: a blow's run-up starts before it lands (the replay never draws a lunge from its
 *  impact on), an action's first blow winds up over at most 60 % of its charge, an enchaînement's next blow over at most 80 % of the gap since the one
 *  before (its lunge kept), never before the end of the striker's own stun; a dodge starts 0.1 s before the blow it avoids */
export function windowsOf(log: AutoEvent[] | undefined, ids: Record<string, Seat>, acts: Record<Seat, Map<string, AutoAction>>): { wins: Record<Seat, AutoWindow[]>; reacts: Record<Seat, AutoWindow[]>; casts: AutoCast[]; strikes: AutoStrike[] } {
  const wins: Record<Seat, AutoWindow[]> = { ren: [], marek: [] }, reacts: Record<Seat, AutoWindow[]> = { ren: [], marek: [] };
  const casts: AutoCast[] = [], strikes: AutoStrike[] = [];
  const charge: Record<Seat, { start: number; leave: number } | null> = { ren: null, marek: null };
  const prevHit: Record<Seat, number> = { ren: -1e9, marek: -1e9 }, stunEnd: Record<Seat, number> = { ren: -1e9, marek: -1e9 };
  for (const e of log ?? []) {
    const seat = ids[e.who]; if (!seat) continue;
    const other: Seat = seat === 'ren' ? 'marek' : 'ren';
    if (e.ev === 'charge') { charge[seat] = { start: e.t, leave: e.at ?? e.t }; continue; }
    if (e.ev === 'break') { stunEnd[seat] = e.t + (e.dur ?? AUTO_RULES.brk.stun); continue; }
    // a charge cut by an interruption (its fighter the other's): no blow drawn for it; a blow parried (lot 2): the striker's blow drawn reaching the parrier, who
    // blocks it
    if (e.ev === 'interrupt') { charge[other] = null; continue; }
    // a harmful state taking hold or ticking (GE-8): nothing drawn (its blow is the line before it)
    // a reaction pressed (journal Passe CC12): his own charge is cut; a guard is held as a block until the blow arrives (the dodge is drawn at the blow, as any dodge)
    if (e.ev === 'react') {
      charge[seat] = null;
      if (e.how === 'guard') reacts[seat].push({ name: 'block', t0: e.t, impactAt: 1e6, dur: Math.max(0, (e.at ?? e.t) - e.t) + WIND.block, id: 'block', kind: 'light', family: 'defensive' });
      continue;
    }
    if (e.ev === 'afflict' || e.ev === 'tick' || e.ev === 'freeze' || e.ev === 'mark' || e.ev === 'pay' || e.ev === 'refuse') continue;
    if (e.ev === 'parry') {
      const x = e.act ? acts[other].get(e.act) : undefined, c = charge[other];
      if (x && c) { const free = e.t - stunEnd[other], w = Math.min(kindOf(x) === 'heavy' ? WIND.heavy : kindOf(x) === 'light' ? WIND.light : WIND.skill, 0.6 * Math.max(0, c.leave - c.start)), lead = free > 0 ? Math.min(Math.max(0.04, w), free) : Math.max(0.04, w); wins[other].push({ name: animOf(x), t0: e.t - lead, impactAt: lead, dur: lead + WIND.follow, id: x.id, kind: kindOf(x), family: familyOf(x) ?? 'offensive' }); prevHit[other] = e.t; }
      reacts[seat].push({ name: 'block', t0: e.t, impactAt: 1e6, dur: WIND.block, id: 'block', kind: 'light', family: 'defensive' });
      charge[other] = null; continue;
    }
    // a clash (BL1-8): both fighters' blows drawn meeting at its moment (no reaction: the knock-back is the page's); a light attack lost to a big action: none
    if (e.ev === 'clash') {
      const meet = (k: Seat, id: string | undefined): void => {
        const x = id ? acts[k].get(id) : undefined, c = charge[k];
        if (x && c) { const free = e.t - stunEnd[k], w = Math.min(kindOf(x) === 'light' ? WIND.light : kindOf(x) === 'heavy' ? WIND.heavy : WIND.skill, 0.6 * Math.max(0, c.leave - c.start)), lead = free > 0 ? Math.min(Math.max(0.04, w), free) : Math.max(0.04, w); wins[k].push({ name: animOf(x), t0: e.t - lead, impactAt: lead, dur: lead + WIND.follow, id: x.id, kind: kindOf(x), family: familyOf(x) ?? 'offensive' }); prevHit[k] = e.t; }
        charge[k] = null;
      };
      if (e.beat) charge[seat] = null; else { meet(seat, e.act); meet(other, e.vs); }
      continue;
    }
    const a = e.act ? acts[seat].get(e.act) : undefined; if (!a) continue;
    const c = charge[seat], len = c ? Math.max(0, c.leave - c.start) : Infinity, free = e.t - stunEnd[seat];
    // at least 0.04 s, never begun in the striker's own stun (a charge paused by a break can leave a moment after it: the run-up then as short as that)
    const cap = (w: number): number => (free > 0 ? Math.min(Math.max(0.04, w), free) : Math.max(0.04, w));
    const kind = kindOf(a), id = a.id;
    if (e.ev === 'ward' || e.ev === 'boost') {
      if (a.role === 'hex') casts.push({ who: seat, action: a.id, from: Math.max(c ? c.start : e.t, stunEnd[seat]), land: e.t });
      const lead = cap(Math.min(WIND.effect, 0.6 * len));
      wins[seat].push({ name: animOf(a), t0: e.t - lead, impactAt: lead, dur: lead + 0.35, id, kind, family: e.ev === 'ward' ? 'defensive' : 'support' });
      charge[seat] = null; continue;
    }
    const first = !!c;
    // a critical hit (the operator's PQ-10, journal Passe CC11) wears the old heavy blow's gesture: the script is read ahead, so its run-up is known
    const cr = e.ev === 'hit' && !e.miss && !!e.crit;
    const lead = first ? cap(Math.min(cr ? WIND.heavy : kind === 'light' ? WIND.light : kind === 'heavy' ? WIND.heavy : WIND.skill, 0.6 * len)) : cap(Math.min(cr ? WIND.critChain : WIND.nextHit, 0.8 * (e.t - prevHit[seat])));
    wins[seat].push({ name: cr ? 'heavy' : animOf(a), t0: e.t - lead, impactAt: lead, dur: lead + WIND.follow, ...(first ? {} : { follow: true }), id, kind: cr ? 'heavy' : kind, family: familyOf(a) ?? 'offensive' });
    prevHit[seat] = e.t; charge[seat] = null;
    if (first && e.ev === 'hit' && !e.miss) strikes.push({ who: seat, action: id, land: e.t });
    // (a blow missed by its striker's blindness: the target does nothing)
    if (e.miss) continue;
    if (e.ev === 'dodged') reacts[other].push({ name: 'dodge', t0: e.t - 0.1, impactAt: 0.1, dur: WIND.dodge, id: 'dodge', kind: 'light', family: 'defensive' });
    else if (e.ev === 'guarded') reacts[other].push({ name: 'block', t0: e.t, impactAt: 1e6, dur: WIND.block, id: 'block', kind: 'light', family: 'defensive' });
    else reacts[other].push({ name: 'hit', t0: e.t, impactAt: 0, dur: WIND.flinch, id: 'hit', kind: 'light', family: 'defensive' });
  }
  for (const seat of SEATS) { wins[seat].sort((x, y) => x.t0 - y.t0); reacts[seat].sort((x, y) => x.t0 - y.t0); }
  return { wins, reacts, casts, strikes };
}

function actionsOf(x: AutoFighter): Map<string, AutoAction> {
  const m = new Map<string, AutoAction>();
  for (const a of [x.light, ...x.skills]) m.set(a.id, a);
  return m;
}

/** the arena's own page (`?scene=arena`, outside a game): Ren of a new game (his start, the four of the start kit at level 1, the training sword) against
 *  the pool's Marek (or `foe`, a rival's sheet in its own duel; DEV a generic fighter, or a townsperson who fights themselves, journal Passe PN1), a fixed seed; `seed` another duel; DEV `o` another weapon or four skills
 *  (the proofs of the gauge's enchaînements, journal Passe LC7) */
export function sceneAutoDuel(foe = 'marek', seed = 1337, o: { weapon?: string | null; loadout?: readonly string[]; gear?: readonly string[] } = {}): { result: AutoResult; ren: AutoFighter; foe: AutoFighter; seed: number } {
  const loadout = o.loadout?.length ? [...o.loadout] : V2_START_KIT.loadout;
  // (`gear`: the pieces' effects, only the DEV trial of the harmful states passes it: journal Passe GP4-1)
  const ren = autoRen({ ...REN_BASE }, { loadout, levels: o.loadout?.length ? Object.fromEntries(loadout.map((id) => [id, 1])) : V2_START_KIT.levels }, { ...(o.weapon ? { weapon: o.weapon } : {}), ...(o.gear ? { gear: o.gear } : {}) });
  const g = GENERICS[foe], npc = NPC_FIGHTERS[foe];
  const f = autoGap(npc ? autoFoe(foe, autoGenericSheet(NPC_BASE, npc, 0, 0), { kitOf: npc.look.weapon }) : g ? autoFoe(foe, autoGenericSheet(g.profile, g, 0, 0), { kitOf: g.profile }) : autoFoe(foe, autoRaceSheet(foe, 0, 0)), ren.hp);
  return { result: autoDuel(ren, f, seed, { log: true, trace: true }), ren, foe: f, seed };
}
