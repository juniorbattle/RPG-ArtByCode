import { Rng } from '../core/rng';
import { hitFactor } from './stats';

/** The duel played by the computer: the model « La Brute » (the operator's PB-1 « Construire ce modèle », decision A3 of 13/11/2026, journal Passe CF3;
 *  briefs/combat-auto.md §§ 32-33, the laboratory's `BK5`, tools/auto-final/), on the timeline of the first redesign (journal Passe AC4) and the same rules for
 *  every fighter (SY-01). Each fighter chooses an action, CHARGES it (its time × 10 / its Speed, DB7-1) and it LEAVES, in one blow or an ENCHAÎNEMENT
 *  (AC-02), then chooses again; the two charges run at the same time; nothing cuts a charge (V2-2) but an interruption; a break pauses it (DB5-4 with RY-3:
 *  a gauge of 70 broken after 22.5 blows by default, stunned 10 s, the damage taken ×1.4).
 *  TWO LAYERS. The continuous one, automatic: the light attack (its weapon's enchaînement, each hit a critical by its Speed since journal Passe CC11: the heavy blow is gone), the guard and the dodge drawn from the stats (the guard takes 30 to 70 % off by the Defence against the Attack, DB5-2 changed
 *  by PB-1), a fighter charging anything but its light attack neither guarding nor dodging. The flashes: the four skills, NO AP (AC-03 changed by PB-1),
 *  each a number of USES per duel by its level (the operator's PB-2 « 2, 2, 3, 3, 4 selon le niveau »; a rival's 1, 2, 3 at the pool, the bracket, the final)
 *  and a GAP between two uses, fast, medium or long by its type (DB5-3 changed for the skills by PB-1); a ROLE each (exploit, punish, pierce, breaker, opener,
 *  interrupt, ward, parry, haste, slow, load), decided by the PLAN (a condition per skill, SY-08, in the order of the four, AC-09), the automatic playing the
 *  general plan (SL1-3 changed by PB-1). The OPENING (« la faille »): a fighter open neither guards nor dodges and takes ×1.25, opened by an opener (Sunder,
 *  5 s), an interrupt (the Feint on a big action charged, 6 s, its use lost, 1 s before it acts again), a parry (a blow taken in its 4 s window, a light attack too, 6 s,
 *  no counter-blow: AC-07) or a big action dodged (2.5 s). Each rival its STYLE under the same rules (its pieces' guard and dodge, its plan).
 *  The gear's effects on top of its points (`gfx`). Each fighter's form of the day ±15 % (AC-08). An off-screen bout is the same duel (AC-18).
 *  ONE DRAW PER BLOW (SY-04): a reaction's draw is keyed by the striker, its action's rank and the hit's rank, the initiative by the side, a decision's by the
 *  side and its rank. Pure: no DOM, no clock, no Math.random; the same seed gives the same duel. Every version 2 game plays it; today's game (`v2=0`) keeps
 *  its own duel. Proven the laboratory's `BK5`, event for event (tests/combat-auto.test.mjs, tools/auto-final/port-identity.mjs). */

export type AutoKind = 'light' | 'skill';
export type AutoFamily = 'offensive' | 'defensive' | 'support';
/** what a skill does in the duel (PB-1; briefs/combat-auto.md § 32.2, the laboratory's BRUTE_ROLES); since the operator's sheet of new skills (NC-1 « Adopter ces cinq,
 *  enseignées par les combattants de la ville », the sheet https://claude.ai/artifact/FJdfCEs4igBxqgtVeQj5pV, journal Passe SK4) five more: finish (× under half of the target's health), strip (the target's ward, haste and load lifted; it
 *  cannot be parried), evade (a stance in which every blow that can be dodged is dodged), recover (one's own gauge emptied by a share), sap (the target's skills and
 *  heavy blow wait) */
export type AutoRole = 'exploit' | 'punish' | 'pierce' | 'breaker' | 'opener' | 'interrupt' | 'ward' | 'parry' | 'haste' | 'slow' | 'load' | 'finisher' | 'strip' | 'evade' | 'recover' | 'sap'
  | 'hex' | 'mend' | 'thorns' | 'frenzy' | 'rally' | 'flurry' | 'laststand'
  /** the supers of journal Passes SU1 / SU2 (the operator's « d'autres super », 13/12/2026), each breaking something besides the gauge: the armour (`rend`), the wind (`winded`), the legs
   *  (`hobble`), the guard (`crack`), the head (`daze`); their rank is « super » by their role, like the breaker's */
  | 'rend' | 'winded' | 'hobble' | 'crack' | 'daze'
  /** the conditional skills (journal Passe SC2): seven blows that count more in their moment (AUTO_RULES.when), and a heal that gives more near the fall (reprieve) */
  | 'counter' | 'topple' | 'allin' | 'burst' | 'chain' | 'bash' | 'first' | 'reprieve';
/** a ward (on oneself: the damage and the gauge one takes ×) or a support's effect, for `dur` seconds */
export interface AutoEffect { dur: number; dmg: number; gauge: number; reflect?: number }
/** A harmful state (the operator's note on GP-21, word for word « prevoit aussi un chantier d'optimisation concernant les stats d'etat nefastes comme poison,
 *  brulure, blind etc... qui peuvent etre utile dans un combat et devrait etre integre ainsi des competences mais surtout des armes equipes donnera des effets
 *  avantageux ou des armures/accessoires qui donnent des protections a ces effets », journal Passe GP2; the workshop of journal Passe GP4-1, briefs/combat-auto.md
 *  § 41; the operator's sheet https://claude.ai/artifact/DqsBjqLm1UQG4ChPC2EeRW, thirteen of thirteen at the recommendation, journal Passe GP4-2: GE-1 « Ces quatre »): the poison (doses that take a share of the health each second, stopped by a guard), the burn (a share each second, through the
 *  guard, no doses), the blindness (one's own blows miss), the bleeding (each action one starts reopens it). Carried by the rivals' weapons and four signatures
 *  (autoData.ts AUTO_STYLES, AUTO_SKILL_STATES), resisted by the rivals and by pieces (AutoGearFx.resist); no piece of the game carries one yet (GE-12: workstream 5). */
export type AutoStateId = 'poison' | 'burn' | 'blind' | 'bleed' | 'curse' | 'paralysis';
export const AUTO_STATE_IDS: readonly AutoStateId[] = ['poison', 'burn', 'blind', 'bleed', 'curse', 'paralysis'];
/** the two states of the operator's note on GE-1 (« paralysie, baisse attaque ( malediction ), baisse defense ( affaiblissement ) peuvent etre des options aussi interessante »,
 *  his answer « Les mesurer, fiche courte (Recommandé) »), measured and put on the short sheet https://claude.ai/artifact/VojskHCbRGGbZQSdEaGaoq, read back (journal Passe GP4-2):
 *  GC-1 « L’adopter » the curse (its Attack lowered a quarter), GC-3 « L’adopter » the paralysis (an action started may freeze instead, its fighter neither guarding nor dodging
 *  while it lasts: not the slow, which lengthens every charge), GC-2 « L’écarter » the weakness (no hook left), GC-4 « Des familles d’armes seulement » (weapon families for
 *  workstream 5, no rival and no protection) */
/** what a blow carries: on each of its hits that lands (`on` 'hit': neither guarded nor dodged, the default; 'any': a guarded hit too), this chance (before the
 *  target's resistance) of the state; `dose` the doses it puts at once (1), `dur` its length × (1) */
export interface AutoInflict { state: AutoStateId; chance: number; on?: 'hit' | 'any'; dose?: number; dur?: number; mul?: number }
/** a state on a fighter: until when, its doses, its next tick (the poison and the burn, each `tick` s) */
export interface AutoStateOn { until: number; dose: number; next: number; mul?: number }
/** an action on the timeline */
export interface AutoAction {
  id: string;
  /** 'light' a fighter's light attack: the only kind that does not expose its charger; 'skill' one of its skills (the heavy blow left with the critical hit, journal Passe CC11) */
  kind: AutoKind;
  family?: AutoFamily;
  /** its charge (s) at Speed 10 (`AutoFighter.tempo`) */
  charge: number;
  /** its damage at equal Attack and Defence, before the form, a guard, a ward, an opening, a load or a break */
  power?: number;
  /** what it adds to the target's gauge at Endurance 10, in blows of the default count (RY-3): a light attack's hit 1; a skill's whole, shared over its hits */
  gauge?: number;
  /** it ignores the guard (the Thrust of Fente, the Feint) */
  pierce?: boolean;
  /** an enchaînement: each hit's share of the power and of the gauge, `gap` s apart (AC-02); one hit by default */
  hits?: readonly number[];
  gap?: number;
  /** a ward's effect; a support's (`boost`: the haste, the slow and the load's length, its family 'support') */
  ward?: AutoEffect;
  boost?: AutoEffect;
  /** a skill's role (PB-1) */
  role?: AutoRole;
  /** a skill's price in action points (the operator's PQ-16 and BN-2, journal Passes CC9 / CC10): checked when it is chosen or pressed, paid when it leaves (a charge that is cut costs
   *  nothing); written data of each skill (AUTO_PRICE, autoData.ts); absent = free (a fighter made by hand) */
  price?: number;
  /** it cannot be dodged (Tourbillon, Rhosk's cleave); it goes through a ward too (the Thrust of Fente, Cassius's riposte) */
  undodge?: boolean;
  pierceWard?: boolean;
  /** it cannot be parried (Disarm, NC-4: it lifts the ward before the ward can take it) */
  unparry?: boolean;
  /** a harmful state it carries (a skill's own; the weapon's is the gear's: AutoGearFx.inflict; GE-5) */
  inflict?: AutoInflict;
}
/** who decides for a fighter: Ren (the player's side) or a rival; both play the same automatic unless `o.deciders` replaces one (the laboratory) */
export type AutoBrain = 'player' | 'rival';
/** the gear's effects a fighter wears on top of its stat points (briefs/combat-auto.md § 31.4, the laboratory's GEAR_FX): the sabre's last cut through the
 *  guard, a blow's weight on the gauge, the light attack's charge, a guarded blow's weight on one's own gauge, the light blows' damage taken, the dodge and the
 *  guard ×, one's break shorter, the first charge of the duel at once */
export interface AutoGearFx {
  lastPierce?: boolean; gauge?: number; lightCharge?: number; guardGauge?: number; lightTaken?: number; dodge?: number; guardChance?: number; stun?: number; firstFast?: boolean;
  /** the weapon's harmful state, on the hits of its light attack (GE-4); the resistance of the pieces worn to each state (0 to 1: the chance of being
   *  afflicted × 1 − it; GE-7) */
  inflict?: AutoInflict; resist?: Partial<Record<AutoStateId, number>>;
}
/** a rival's style (PB-1, the laboratory's BRUTE_STYLES): its pieces' dodge and guard ×, its spending: a greedy fighter (a brawler's) launches a skill as soon as its price is paid (§ 9), a patient one keeps points for its dear skill */
export interface AutoStyle { dodge: number; guard: number; greedy?: boolean;
  /** its reactions to the opponent's skills that strike (the operator's PQ-12, journal Passe CC26, § 9 of briefs/combat-atb-pa.md): the share it parries, guards (early: an ordinary guard) or dodges, paid and
   *  held as the player's; with one, its background draws no longer answer a skill (they still answer the light attack: U-43) */
  react?: AutoRivalReact }
export interface AutoRivalReact { parry?: number; guard?: number; dodge?: number }
export interface AutoFighter {
  id: string;
  side: 'ren' | 'foe';
  hp: number; atk: number; def: number; end: number; viv: number;
  /** the Speed its charges are written at: 10 for every fighter (SY-01, the same tables) */
  tempo: number;
  /** the damage it takes × (the night's tampering) */
  taken?: number;
  /** the damage its blows deal × (a rival whose health the gap's ceiling cut hits harder: autoGap, src/combat/autoData.ts) */
  dealt?: number;
  light: AutoAction;
  /** its skills in its order of priority (AC-09: Ren's four in the player's order; a rival's own) */
  skills: AutoAction[];
  /** its plan (SY-08): one condition per skill of `skills`, in their order; absent = the automatic's ('auto' on every line) */
  tactic?: readonly AutoCond[];
  /** the manual mode (the operator's CM-07, journal Passe CM2): a hand fighter's skills leave only by the player's presses (`o.commands`) until `o.handOff`, when its plan takes
   *  over (« Skip »: the auto plays on); its base attacks are the automatic's either way */
  hand?: boolean;
  brain: AutoBrain;
  /** the effects of the gear it wears (Ren's) */
  gfx?: AutoGearFx;
  /** a rival's style */
  style?: AutoStyle;
}

/** The rules (the operator's decisions; the model's numbers, the laboratory's BRUTE of `BK5`). */
export const AUTO_RULES = {
  /** the break: a gauge of 70 (DB5-4) that breaks after `blows` blows by default for every fighter (the operator's RY-3 and its note, decision A3 of 13/11/2026,
   *  journal Passe SL3: « les ruptures devraient etre equivalente par default concernant le nombre de coup necessaire pour etre en rupture, par exemple
   *  20-25coups »): a light attack's hit one blow (a critical hit two, `crit.gauge`), a skill's its weight (AutoAction.gauge) shared over its hits; then the target's Endurance
   *  (× 10 / End), a guard (× guardMul), a ward, a load, the striker's gear; `decay` per second; stunned 10 s, the damage taken × 1.4 (« x1,4 durant 10s
   *  pour chacun »). Since the operator's BL1-9 « Garde ×0,5, 0,3/s, rupture à 14 (décision A3 : change le nombre de RY-3) » (13/11/2026, journal Passe BL1):
   *  a guarded blow half a blow (DB9's ×2 made against the player who held the guard in the three-button duel), the decay 0.3 a second (0.16 before), 14 blows
   *  by default (22.5 before) so that a fighter still takes about 30 blows before its first break, as before; guarding and dodging keep one from the break.
   *  `decay` is the loss at Endurance 10 and goes × 10 / the fighter's Endurance as a blow's fill does (`autoGaugeDecay`): the same share of a blow a second for everyone
   *  (the operator's « Oui, les deux » of 26/12/2026, a decision A3 that changes BL1-9's « 0,3/s », journal Passe JR2). At 0.3 for all, the Endurance counted twice, a blow
   *  filling less and the gauge emptying as fast: a finalist, at an Endurance of thirty, was broken in one bout in four.
   *  12 blows by default since the operator's « Oui voila on devra avoir 2-3 ruptures par combat selon nos actions et etc... » (27/12/2026, a decision A3 that changes BL1-9's « rupture à 14 », journal Passe JR3), with
   *  a skill weighing eight of them (GAUGE_SKILL, autoData.ts; two before): the skills a fighter lands, and the ones it guards or dodges, decide the breaks; the light attack alone breaks an opponent once or twice */
  gauge: { max: 70, blows: 12, decay: 0.3, guardMul: 0.5 },
  /** the clash (the operator's BL1-8 « Oui, comme recommandé (au lot 1) », 13/11/2026, journal Passe BL1): two blows that leave within `w` s of each other.
   *  Two of the same weight (two base attacks, or two skills) clash: no damage, nothing to the gauges, both actions spent (a skill's use with
   *  it), each fighter free again after `recoil` + `spread` × its own keyed draw (one recoil for both put them back in step, clashing again and again);
   *  a skill against a light attack goes through, the light attack lost and its striker back after its recoil */
  clash: { w: 0.3, recoil: 0.4, spread: 0.6 },
  brk: { stun: 10, dmg: 1.4 },
  /** the guard takes `base` × 2·Def / (Def + the attacker's Atk) off, between `lo` and `hi` (DB5-2 changed by PB-1: « −30 à −70 % selon les stats ») */
  guard: { base: 0.5, lo: 0.3, hi: 0.7 },
  /** the reactions (AC-05): the dodge 12 % × 2·Spd / (Spd + the attacker's Spd); the guard 35 % × 2·Def / (Def + the attacker's Atk), ×2 against a skill
   *  seen coming (its charge shows), at most 90 %; a rival's style and the gear's effects × */
  react: { dodge: 0.12, guard: 0.35, skillGuard: 2, cap: 0.9 },
  /** the player's reactions (the operator's PQ-1 to PQ-3, journal Passe CC12, briefs/combat-atb-pa.md § 5): a press during the opponent's charge of a skill pays at once `guard` or `dodge` points,
   *  cancels the presser's own action (nothing paid for it: a skill pays when it leaves) and holds until the blow arrives; a guard pressed in the last `parryWin` s of the charge is a parry (the
   *  charge is cut, no price for the striker, `parry.open` s open), earlier an ordinary guard (the guard's cut, half the gauge); a dodge dodges the whole action (the striker open `whiff` s); the
   *  next light attack after a reaction charges × `tempo` (the riposte, § 5.4: tempo, never a point) */
  reaction: { guard: 1, dodge: 2, parryWin: 0.4, tempo: 0.5,
    /** how long before the blow a rival presses each of its reactions (PQ-12, the bench's leads: tools/auto-pa/bench.mjs), s */
    rival: { parry: 0.2, guard: 0.8, dodge: 0.5 } },
  /** the critical hit (the operator's phrase of 15/12/2026, « ce serait plutot un coup critique de l'attaque simple », the heirs of the heavy blow: briefs/combat-atb-pa.md §§ 4.4 and 8.2, journal Passe CC11):
   *  each hit of a light attack that lands (not guarded, dodged, parried or missed) is critical by its own keyed draw, `perViv` × the striker's Speed likely (1.5 % a point: 15 % at
   *  Speed 10); a critical hit deals `mul` times the damage and counts `gauge` blows on the break gauge, like a skill; the cap of CO-5 holds; a skill is never critical */
  crit: { perViv: 0.0075, mul: 2.5, gauge: 2 },
  /** a fighter charging anything but its light attack, or striking its own enchaînement, neither guards nor dodges (AC-05, « la charge qui expose ») */
  exposed: true,
  /** every health × 3.132: DB5's « en 2 et 5 min » held (AC-13's ×2), × 1.2 the model's (fewer skills, each heavier), × 1.45 for the operator's durations of SL1-2
   *  (A3: « la poule environ 2min, le tableau 2-4min , la finale 3-4min max »; journal Passe BL1), × 0.9 with the clash (BL1-8: the blows it takes away); 3.6
   *  (× 1.15) with the blows' weights of journal Passe BE1 (AUTO_WEIGHT) and the race fitted again: the reference's bouts 2 min 03 / 3 min 01 / 3 min 26.
   *  2.5 since the rivals react and the bouts grew longer (the operator's RB-3 « A · Baisser la vie de tous les combattants (× 0,7), pour revenir aux durées demandées »,
   *  journal Passe CC26): both fighters alike */
  hpScale: 2.5,
  /** each fighter's first charge begins after a draw in [0, start] s */
  start: 1.8,
  /** the form of the day: each fighter's blows × 1 ± form, drawn before the bout from its own stream, said on the match sheet (AC-08) */
  form: 0.15,
  /** a duel this long ends on the health shares */
  maxT: 1200,
  /** the opening (« la faille »): the damage taken ×, neither guard nor dodge; a big action dodged opens its striker this long (s) */
  open: { dmg: 1.25 }, whiff: 2.5,
  /** the roles: an exploit × in an opening, a break or on a fighter charging a big action, × `lo` else; a punish × on a fighter charging a big action; an
   *  opener's opening (s: 4; the laboratory's 8 shortened to 5 at AC-12's test, journal Passe BL1, then to 4 with the blows' weights, journal Passe BE1: in the final
   *  Sunder and the Estoc were the one good answer against Orla, Ilse and Marek); an interrupt's opening and the stagger before the interrupted one acts again; a parry's window and the striker's opening; the
   *  haste's and the slow's charges × and lengths; a load's × on the next offensive action and its window */
  // an exploit, an ultimate, strikes at full strength at least (the operator's SK-6 « Une ultime frappe au moins à pleine force (×1 ailleurs) », journal Passe SK2: 0.6
  // before; one ultimate in ten under 150 outside an opening, a cinematic for a small number)
  exploit: { hi: 2, lo: 1 }, punish: 1.7, opener: 4, interrupt: { open: 6, stagger: 1 }, parry: { open: 6, dur: 4 },
  haste: { k: 0.7, dur: 15 }, slow: { k: 1.4, dur: 12 }, load: { dmg: 2, gauge: 1.5, dur: 15 },
  /** the roles of the new skills (the operator's NC-3 to NC-7 « Ces nombres », the sheet https://claude.ai/artifact/FJdfCEs4igBxqgtVeQj5pV, journal Passe SK4): a finisher × `hi` on a target under `below` of its health, × `lo` else
   *  (an ultimate at full strength at least, SK-6; the Finishing Blow); a recover's share of one's gauge emptied (Second Wind); a sap's wait (s) on the target's
   *  skills and heavy blow (Wrist Strike); an evade stance dodges every blow that can be dodged, even while charging (Sidestep) */
  finisher: { hi: 2.5, lo: 1, below: 0.5 }, recover: { share: 0.35 },
  /** a sap (Wrist Strike): the target's skills charge `k` times slower for `delay` s (the operator's U-53 « Coup au poignet : compétences de la cible 50 % plus lentes 15 s », journal Passe CC10: no
   *  skill waits any more; the heavy blow's own wait is kept as it was until it leaves) */
  sap: { delay: 15, k: 1.5 },
  /** the action points (the operator's A1 « plafond 4, un au départ », journal Passes CC4 / CC10): a light hit that lands (neither guarded, dodged, parried nor missed) gives its striker `hit` point,
   *  the most a fighter holds is `cap` (a point gained at the cap is lost), `start` at the first instant; no style gives a bonus (BN-7); `keep` the points the patient plan keeps back for its
   *  dearest skill (U-29: it carries a skill of that price or more) */
  pa: { cap: 4, start: 1, hit: 1, keep: 3 },
  /** the chain (the operator's RC-1 « Vivacité 6 % par point, trois coups au plus », journal Passe CC10): the first hit of a light attack is certain, each following one has `perViv` × the fighter's
   *  Speed chance (at most `pmax`), as many hits as its data holds (three); the weapon no longer says how many */
  chain: { perViv: 0.03, pmax: 0.9 },
  /** the Speed of a fighter as one stat among the others (the operator's VIV-1 « A · Une règle de duel : la Vivacité vaut un point comme les autres (charge ^0,3, critique et chaîne par point ÷2, rivaux ré-exprimés), entraînement inchangé »,
   *  journal Passes CC22 / CC23): the charge times and the tempo follow a cadence that grows as Speed^`k` (`autoCadence`: 10 at Speed 10) and no longer as Speed itself, a point of Speed buying a part of what it
   *  bought (one point from 10 was worth four of any other stat through the charge alone); the critical hit and the chain, per point, half of what they were (RC-1's 6 % and PQ-10's 1.5 % a point, now 3 % and 0.75 %); the same
   *  rule for every fighter, the rivals' sheets keeping their own pace by their `tempo` (`rivalPace`) */
  cadence: { k: 0.3 },
  /** the roles of the skills of journal Passe SK5 (the operator's NK-5 « L’adopter à 5 % », NK-6 to NK-10 each « L’adopter avec ces nombres », the sheet https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF): a mend's share of one's maximum health given back at once (and its states cured); a thorns ward's share of the damage it
   *  lets through sent back to its striker; a frenzy's length, its damage dealt × and taken × on both sides' blows; a flurry's length and its light attack's charge ×;
   *  a last stand × `hi` when one's own health is under `below` of its maximum, × `lo` else */
  mend: { share: 0.15 }, thorns: { reflect: 1 }, frenzy: { dur: 15, dealt: 1.75, taken: 1.25 }, flurry: { dur: 15, k: 0.3 },
  /** a rally (the operator's U-53, journal Passe CC10): `haste` s of haste and the next skill costs no point */
  rally: { haste: 6 }, laststand: { hi: 3, lo: 1, below: 0.45 },
  /** the conditional skills (the operator's sheet https://claude.ai/artifact/6kVqu7s34ZK5JTTaAgwrHv, journal Passes SC1 / SC2: CS-1 « Elles se lancent quand je veux, plus
   *  fortes dans la condition », CS-2 to CS-5 and CS-7 « L’adopter avec ces nombres », CS-6 « L’adopter à ×6 », CS-8 and CS-9 kept by his notes), read when the blow
   *  arrives (autoWhen): × `mul` on the damage and × `gauge` on the gauge when the condition is there. `win` the seconds a defence (counter) or another skill's blow
   *  (chain) still counts; `above` the share of the opponent's gauge (topple) or health (first). The reprieve gives back `hi` of the maximum health under `below` of it,
   *  `lo` else. `lastResort`: under this share of its own health the automatic launches a conditional blow outside its moment */
  when: {
    counter: { mul: 4, gauge: 1, win: 7 }, topple: { mul: 5, gauge: 5, above: 0.5 }, allin: { mul: 4, gauge: 1 }, burst: { mul: 4.5, gauge: 1, disarmed: 12 },
    // (the follow-through: after a skill of the dearer prices, `price` points or more, within `win` s: the operator's U-53 « Dans la foulée : après une compétence de 2 ou 3 PA », written at the
    // prices 1 / 2 / 3, which BN-2 moved to 2 / 3 / 4: the supers, the ultimates and the two techniques a notch dearer)
    chain: { mul: 6, gauge: 1, win: 15, price: 3 }, bash: { mul: 3.5, gauge: 1.5 }, first: { mul: 6, gauge: 1, above: 0.7 },
  },
  reprieve: { below: 0.35, hi: 0.06, lo: 0.02 }, lastResort: 0.3,
  /** the five supers' riders (journal Passes SU1 / SU2; the operator's SU-3 to SU-6 « Construire à ces nombres », SU-7 « Construire à ces nombres (2,5 s) » with his note « plutot 5-6 secondes », his sheet https://claude.ai/artifact/Pk33qpvmnjrHSKEefZ2E2U): the Defence taken off (`k`) or the Endurance taken off, for `dur` s; the dodge or the guard
   *  taken away for `dur` s; the freeze (s) a daze lays on its target; `needHit`: the mark takes hold only when the blow lands unguarded (else whenever it connects) */
  supers: { needHit: false, rend: { k: 0.5, dur: 12 }, winded: { k: 0.4, dur: 12 }, hobble: { dur: 14 }, crack: { dur: 14 }, daze: { freeze: 5.5 } },
  /** the skills' combinations (the operator's sheet https://claude.ai/artifact/E4YhcruVLTTe2XrgLbiD53, journal Passes SC3 / SC4, briefs/combat-auto.md § 50): CO-1
   *  « Après une ultime ou une super » (the follow-through counts when the last of one's skills that struck was one), CO-2 « ×4 » (all in), CO-4 « Aussi ralenti ou
   *  désarmé » (the detonation also on a slowed opponent, or within `burst.disarmed` s of a disarm that lifted something), CO-5 « Un coup ôte au plus 40 % de la vie »:
   *  `cap`, the most one action takes of its target's maximum health, all its hits together, for every fighter (what a thorns ward sends back too) */
  cap: 0.4,
  /** the harmful states (the operator's sheet https://claude.ai/artifact/DqsBjqLm1UQG4ChPC2EeRW, thirteen of thirteen at the recommendation, journal Passe GP4-2; GE-1 « Ces quatre », GE-2 « Ces nombres », GE-3 « Un état n’achève pas »; briefs/combat-auto.md § 41): their length (s), their doses
   *  at most (a new one refreshes the length), the poison's and the burn's share of the target's maximum health each `tick` s by dose, the blindness's miss, the
   *  bleeding's share of the maximum health each action its fighter starts, by dose; `lethal` false: a state leaves its fighter at 1 health at least (a blow ends the
   *  duel) */
  // the lengths of the operator's ET-1 « A · 20 s (poison, saignement, malédiction, paralysie) et 15 s (brûlure, cécité) » (journal Passes CC16 / CC26; 10, 6, 6, 8, 8 and 10 s before): each weighs on the
  // duel as much as before by rarer poses (ET-2, the chances of STATE_WEAPON_FAMILIES, AUTO_STYLES and AUTO_SKILL_STATES in autoData.ts)
  states: {
    poison: { dur: 20, max: 3, pct: 0.0011, tick: 1 },
    burn: { dur: 15, max: 1, pct: 0.0033, tick: 1 },
    blind: { dur: 15, max: 1, miss: 0.35 },
    // (the short sheet's GC-1 and GC-3, journal Passe GP4-2: the curse's share of the Attack taken off; the paralysis's chance an action freezes and the freeze's length)
    curse: { dur: 20, max: 1, k: 0.25 },
    paralysis: { dur: 20, max: 1, chance: 0.3, freeze: 1.5 },
    bleed: { dur: 20, max: 2, pct: 0.01 },
    lethal: false,
  },
  /** the light attack's charge × (it was 1.35 before the action points: the light filled the time of fewer skills); its action's `charge` is now its time on the bar in seconds at Speed 10
   *  (the operator's BN-1, `AUTO_LIGHT.charge` in autoData.ts), so this multiplier is 1 (the laboratory's knob) */
  lightCharge: 1,
  /** the automatic: past this share of either health, a skill held for its moment leaves (a use never spent is lost); « au début »: the first `early` s */
  late: 0.5, early: 15,
};
export type AutoRules = typeof AUTO_RULES;

/** one line of a duel's script (the arena shows it): t the time (s, two decimals), who the fighter's id. With `trace`: `s` both fighters' gauge just after it
 *  ([the first's, the second's], settled at that time, a broken one full); on a blow, `g` its target's gauge right after it (full when it broke) and `fx`
 *  whether the target's ward (1) weighed on it; on a break, `dur` its stun (s). 'parry': `who` parried the blow `act`; 'interrupt': `who` cut the action
 *  `act` its opponent charged; 'afflict': `who`'s blow `act` put the state `state` on its opponent, its doses `dose` and its length `len` (s); 'tick': the state `state` took `dmg` from `who`; a
 *  blow `dodged` with `miss` missed by its striker's blindness; 'clash' (BL1-8): without `beat`, `who`'s blow `act` and its opponent's `vs` met, neither landing; with `beat`, `who`'s light
 *  attack `act` was lost to its opponent's big action `beat`, which lands. */
export interface AutoEvent { t: number; who: string; ev: 'charge' | 'ward' | 'boost' | 'hit' | 'guarded' | 'dodged' | 'break' | 'parry' | 'interrupt' | 'clash' | 'strip' | 'sap' | 'afflict' | 'tick' | 'freeze' | 'heal' | 'reflect' | 'mark' | 'pay' | 'refuse' | 'react'; act?: string;
  /** a reaction (journal Passe CC12): 'react' the player pressed `how` against the blow `act` leaving at `at` (`parry` 1: a guard in its last 0.4 s; `cancel` 1: his own action was cut; `cost` points paid, `pa` left);
   *  'refuse' with `how`: a press that could not be taken (`why`: 'pa' the points are short, 'down' open, broken, frozen or robbed of that reaction, 'none' no skill is charging, 'done' already reacted to that
   *  action, 'cant' the blow cannot be dodged or goes through a guard); `act` is then 'guard' or 'dodge' */
  how?: 'guard' | 'dodge'; parry?: number; cancel?: number; why?: 'pa' | 'down' | 'none' | 'done' | 'cant';
  /** a light hit that landed as a critical hit (journal Passe CC11): `crit` 1 on its line */
  crit?: number;
  /** the action points (journal Passe CC10): on a light hit that landed, its striker's points right after the gain (`lost`: it was at the cap); 'pay' a skill leaves: `cost` points paid (0 after a rally), `pa` what is left;
   *  'refuse' a press that could not be paid at the choice, `pa` what the fighter held, `cost` the price */
  pa?: number; cost?: number; lost?: number; at?: number; dmg?: number; hp?: number; hit?: number; s?: [number, number]; g?: number; fx?: number; dur?: number; vs?: string; beat?: string; state?: AutoStateId; dose?: number; len?: number; miss?: number; mark?: AutoRole }
export interface AutoCount { /** the reactions the player paid for (journal Passe CC12), absent until the first */ reacts?: number; acts: number; skills: number; crits: number; lights: number; dodged: number; guarded: number; hit: number; hits: number; breaks: number; dmg: number; dmgBroken: number; skillDmg: number; wasted: number; opened: number; interrupts: number; parried: number; clashes: number;
  /** the action points the light hits gave, those lost at the cap, those paid for skills (journal Passe CC10) */
  paGained: number; paLost: number; paSpent: number }
/** the harmful states' counts of a fighter (GE-1), apart from AutoCount: the states it put on its opponent, the damage they did, its blows
 *  its blindness made miss */
export interface AutoStateCount { afflicted: Partial<Record<AutoStateId, number>>; dmg: Partial<Record<AutoStateId, number>>; missed: number; frozen?: number }
export interface AutoResult {
  /** 0 or 1 by the K.O.; null past `maxT` (decide on the health shares: autoWinner) */
  winner: 0 | 1 | null;
  /** the blow that ended it: 'light', 'skill' or 'ultimate' (a skill of the rank ultimate: the only K.O. that wounds, the operator's RC-2 « Un K.O. par un ultime blesse », journal Passe
   *  CC11); 'state' a harmful state's damage, only when the states are lethal (the workshop of journal Passe GP4-1; never in the game) */
  finisher: 'light' | 'skill' | 'ultimate' | 'state' | null;
  t: number;
  hp: [number, number]; maxHp: [number, number];
  /** each fighter's form of the day (its blows ×) */
  form: [number, number];
  n: [AutoCount, AutoCount];
  /** how many times the lead in health share changed hands */
  leadChanges: number;
  log: AutoEvent[] | null;
  /** the harmful states' counts, only when a state took hold in this duel (GE-1) */
  sn?: [AutoStateCount, AutoStateCount];
}

/** what one hit adds to its target's gauge before a guard, a ward, a load or the striker's gear (RY-3, A3): a light attack's hit one blow of the `blows` the gauge
 *  holds, a skill's or a heavy blow's its weight shared over its hits; × 10 / the target's Endurance */
export function autoGaugeHit(a: Pick<AutoAction, 'kind' | 'gauge'>, share: number, end: number, R: Pick<AutoRules, 'gauge'> = AUTO_RULES): number {
  return (R.gauge.max / R.gauge.blows) * (a.gauge ?? 0) * (a.kind === 'light' ? 1 : share) * (10 / Math.max(1, end));
}

/** what a fighter's gauge loses a second: `decay` at Endurance 10, × 10 / its own Endurance, as a blow's fill (journal Passe JR2). Its own, not the one a Winding Blow lowers
 *  for a time: that one makes the gauge fill faster, never empty faster */
export function autoGaugeDecay(end: number, R: Pick<AutoRules, 'gauge'> = AUTO_RULES): number { return R.gauge.decay * (10 / Math.max(1, end)); }

/** the winner by the K.O., or on the health shares past `maxT` (the first fighter on a tie) */
export const autoWinner = (r: Pick<AutoResult, 'winner' | 'hp' | 'maxHp'>): 0 | 1 => r.winner ?? (r.hp[0] / r.maxHp[0] >= r.hp[1] / r.maxHp[1] ? 0 : 1);

/** a keyed draw in [0, 1): the duel's seed and four numbers (SY-04: one draw per blow, its key the striker, its action's rank, the hit's rank, the purpose) */
export function autoDraw(seed: number, a: number, b: number, c: number, d: number): number {
  let x = (seed >>> 0) ^ Math.imul(a + 0x9e37, 0x85ebca6b) ^ Math.imul(b + 0x7f4a, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f) ^ Math.imul(d + 0x3c6ef372, 0x9e3779b1);
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); x ^= x >>> 16;
  let t = (x + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** the purposes of a keyed draw */
const DRAW = { dodge: 1, guard: 2, start: 3, decide: 4, recoil: 5, inflict: 6, blind: 7, freeze: 8, chain: 13, crit: 14, react: 15 } as const;
/** the skills of the rank ultimate (an exploit, a finish, a last stand: RANK_OF_ROLE in autoData.ts): the K.O. that wounds is theirs */
const ULTIMATE_ROLES: ReadonlySet<AutoRole | undefined> = new Set<AutoRole | undefined>(['exploit', 'finisher', 'laststand']);
/** the states that tick (the poison, the burn) */
const DOT: readonly AutoStateId[] = ['poison', 'burn'];

/** an action that strikes (neither a ward nor a support): what can clash (BL1-8), and what the player's reactions answer (journal Passe CC12) */
export const isBlow = (a: AutoAction): boolean => !a.ward && a.role !== 'haste' && a.role !== 'slow' && a.role !== 'load' && (a.power ?? 0) > 0;
const ratio = (a: number, b: number): number => (2 * a) / Math.max(1e-6, a + b);
/** a fighter's cadence: 10 at Speed 10 and `AUTO_RULES.cadence.k` of its Speed's growth (VIV-1, journal Passe CC23): Speed 20 charges 23 % faster, not twice as fast */
export const autoCadence = (viv: number, R: Pick<typeof AUTO_RULES, 'cadence'> = AUTO_RULES): number => 10 * Math.pow(Math.max(1, viv) / 10, R.cadence.k);
/** the factor a charge time (at the pace of Speed 10) is multiplied by for this fighter: its `tempo` over its cadence (the seconds a bar takes in the duel, the HUD and the pages read it here) */
export const autoPace = (x: Pick<AutoFighter, 'tempo' | 'viv'>, R: Pick<typeof AUTO_RULES, 'cadence'> = AUTO_RULES): number => x.tempo / autoCadence(x.viv, R);
const zero = (): AutoCount => ({ acts: 0, skills: 0, crits: 0, lights: 0, dodged: 0, guarded: 0, hit: 0, hits: 0, breaks: 0, dmg: 0, dmgBroken: 0, skillDmg: 0, wasted: 0, opened: 0, interrupts: 0, parried: 0, clashes: 0, paGained: 0, paLost: 0, paSpent: 0 });

interface Load { until: number; dmg: number; gauge: number }
/** an action under way: `dealt` what its hits have taken so far (the cap of CO-5 is per action) */
interface Combo { a: AutoAction; hits: readonly number[]; i: number; k: number; load: Load | null; dealt?: number; /** the reaction held against it: every hit meets it (journal Passe CC12) */ rx?: AutoHold }
export interface AutoSide {
  i: 0 | 1; x: AutoFighter; hp: number; maxHp: number; g: number; gT: number; broken: boolean; stunEnd: number;
  /** the action points held (journal Passe CC10): a light hit that lands gives one, a skill pays its price as it leaves; `free` the next skill costs none (a rally); `sapUntil` its skills charge slower until
   *  (a sap); `skillPrice` the price of the last of its skills that struck (the follow-through reads it) */
  pa: number; free: boolean; sapUntil: number; skillPrice?: number;
  /** the reaction held until its blow arrives, the action it answered (it cannot answer twice), and the riposte waiting: the next light attack charges quicker (journal Passe CC12) */
  hold?: AutoHold | null; rxKey?: number; riposte?: boolean;
  ward: { until: number; dmg: number; gauge: number; parry: boolean; evade?: boolean; reflect?: number } | null;
  act: AutoAction | null; at: number; pending: boolean; combo: Combo | null; comboAt: number; form: number; n: AutoCount; dec: number;
  /** the gear's effects worn; a load waiting for the next offensive action; the opening's end; the haste's and the slow's ends */
  gfx: AutoGearFx; next: Load | null; openUntil: number; hasteUntil: number; slowUntil: number;
  /** frozen by a paralysis until (GC-3) */
  frozenUntil?: number;
  /** when it last dodged, guarded or parried a blow; when one of its skills last struck, and its role (the conditional skills read them: autoSight) */
  defAt?: number; skillAt?: number; skillRole?: AutoRole;
  /** disarmed until (a strip that lifted something: CO-4) */
  disarmedUntil?: number;
  /** the frenzy's and the flurry's ends (journal Passe SK5) */
  frenzyUntil?: number; flurryUntil?: number;
  /** the breakers' marks on it (journal Passe SU1): its Defence, its Endurance, its dodge and its guard broken until */
  rendUntil?: number; windedUntil?: number; hobbleUntil?: number; crackUntil?: number;
  /** the harmful states on it (GE-1) and its counts of them */
  sts: Partial<Record<AutoStateId, AutoStateOn>>; sn: AutoStateCount;
}

/** what a decider sees: the time, its side and the other, and the duel's own helpers */
export interface AutoView {
  t: number; me: AutoSide; foe: AutoSide; rules: AutoRules;
  usable(a: AutoAction): boolean;
  /** a side's gauge now */
  gauge(s: AutoSide): number;
  /** an action's charge for a side, at its Speed, its haste or slow */
  chargeOf(s: AutoSide, a: AutoAction): number;
  /** a draw of this decision (keyed: SY-04) */
  rand(): number;
}
export type AutoDecider = (v: AutoView, x: AutoFighter) => AutoAction;
/** a press of the player's hand: at the duel's time `t` (s), one of the first fighter's skills */
export interface AutoCommand { t: number; skill: string }
/** a press of the player's reaction (journal Passe CC12): at the duel's time `t` (s), the first fighter guards or dodges the skill its opponent is charging */
export interface AutoReact { t: number; how: 'guard' | 'dodge' }
/** a reaction taken and held until its blow arrives: the opponent's action `key` (its count of actions), `t` the press, `how` */
export interface AutoHold { how: 'guard' | 'dodge'; key: number; t: number }
/** the laboratory's modelled hand (the bench's T1, briefs/combat-atb-pa.md § 16.4): asked as the opponent starts to charge a skill that strikes, it says whether to react, how, and how long
 *  before the blow (s) it presses; `draw` a keyed draw of this decision */
export type AutoReactPolicy = (c: { t: number; me: AutoSide; foe: AutoSide; act: AutoAction; impact: number; draw: (n: number) => number }) => { how: 'guard' | 'dodge'; lead: number } | null;

/**
 * One duel. `seed` keys every draw (the reactions, the initiative, a decider's draws) and, from its own stream, the forms of the day. `o.log` keeps the script,
 * `o.trace` its gauges (the arena reads them); `o.rules` another set of rules (the laboratory); `o.deciders` replaces a brain's automatic (the laboratory);
 * `o.commands` the player's presses (the hand, SY-09): the first fighter's skills pressed during the duel; `o.reactions` his guards and dodges (journal Passe CC12), `o.reactPolicy`
 * the laboratory's modelled hand deciding them as each blow starts to charge.
 */
export function autoDuel(A: AutoFighter, B: AutoFighter, seed: number, o: { rules?: AutoRules; log?: boolean; trace?: boolean; deciders?: Partial<Record<AutoBrain, AutoDecider>>; commands?: readonly AutoCommand[]; handOff?: number; reactions?: readonly AutoReact[]; reactPolicy?: AutoReactPolicy } = {}): AutoResult {
  const R = o.rules ?? AUTO_RULES, s0 = seed >>> 0 || 1, log: AutoEvent[] | null = o.log ? [] : null;
  /** a line of the script, with both fighters' gauge just after it when traced */
  const put = (e: AutoEvent): void => { if (o.trace) e.s = [+gaugeNow(F[0]).toFixed(2), +gaugeNow(F[1]).toFixed(2)]; log!.push(e); };
  const mk = (x: AutoFighter, i: 0 | 1): AutoSide => {
    const hp = Math.round(x.hp * R.hpScale);
    return { i, x, hp, maxHp: hp, g: 0, gT: 0, broken: false, stunEnd: 0, pa: R.pa.start, free: false, sapUntil: 0, ward: null, act: null, at: 0, pending: false, combo: null, comboAt: 0, form: 1, n: zero(), dec: 0, gfx: x.gfx ?? {}, next: null, openUntil: 0, hasteUntil: 0, slowUntil: 0, sts: {}, sn: { afflicted: {}, dmg: {}, missed: 0 } };
  };
  let anyState = false;
  const F: [AutoSide, AutoSide] = [mk(A, 0), mk(B, 1)];
  { const fm = autoFormsOf(s0, R); F[0].form = fm[0]; F[1].form = fm[1]; }
  const other = (f: AutoSide): AutoSide => (f === F[0] ? F[1] : F[0]);
  const speed = (f: AutoSide): number => autoPace(f.x, R);
  let t = 0, over = false, winner: 0 | 1 | null = null, finisher: AutoResult['finisher'] = null, leadChanges = 0, lastLead = 0;
  const T = (): number => +t.toFixed(2);
  const gaugeNow = (f: AutoSide): number => (f.broken ? R.gauge.max : Math.max(0, f.g - autoGaugeDecay(f.x.end, R) * (t - f.gT)));
  const settle = (f: AutoSide): void => {
    if (f.broken && t >= f.stunEnd) { f.broken = false; f.g = 0; f.gT = f.stunEnd; }
    f.g = gaugeNow(f); f.gT = t;
  };
  // the action points (the operator's PQ-16, journal Passes CC9 / CC10): a skill costs its price (none after a rally) and can be chosen when the fighter holds that many; a base attack
  // never costs; a rally never makes another rally free (it would pay for itself for ever)
  const costOf = (f: AutoSide, a: AutoAction): number => (a.kind === 'skill' && !(f.free && a.role !== 'rally') ? a.price ?? 0 : 0);
  const usable = (f: AutoSide, a: AutoAction): boolean => (a.kind === 'skill' ? f.pa + 1e-9 >= costOf(f, a) : true);
  /** a skill leaves: its price is paid now, not when it was chosen (a charge that is cut, by an interrupt, costs nothing) */
  const pay = (f: AutoSide, a: AutoAction): void => {
    const c = costOf(f, a); f.free = false; f.pa = Math.max(0, f.pa - c); f.n.paSpent += c;
    log && put({ t: T(), who: f.x.id, ev: 'pay', act: a.id, cost: c, pa: f.pa });
  };
  /** a light hit that lands gives its striker a point; at the cap it is lost */
  const gainPa = (f: AutoSide): boolean => { const add = Math.min(R.pa.hit, R.pa.cap - f.pa); f.pa += add; f.n.paGained += add; f.n.paLost += R.pa.hit - add; return add < R.pa.hit; };
  // an action's charge: its time at the fighter's Speed, the light attack's × (its gear's and the rules'), the haste and the slow on it (the laboratory's order); a sapped fighter's skills × (a sap)
  const chargeFor = (f: AutoSide, a: AutoAction): number => a.charge * speed(f) * (a.kind === 'light' ? (f.gfx.lightCharge ?? 1) * R.lightCharge : 1) * ((f.hasteUntil > t ? R.haste.k : 1) * (f.slowUntil > t ? R.slow.k : 1)) * (a.kind === 'light' && (f.flurryUntil ?? 0) > t ? R.flurry.k : 1) * (a.kind === 'skill' && f.sapUntil > t ? R.sap.k : 1);
  const view = (f: AutoSide): AutoView => { let c = 0; const d = f.dec; return { t, me: f, foe: other(f), rules: R, usable: (a) => usable(f, a), gauge: gaugeNow, chargeOf: chargeFor, rand: () => autoDraw(s0, f.i, d, c++, DRAW.decide) }; };
  // the hand (the operator's SY-09 « Au prochain choix de Ren, une compétence en attente », journal Passe SY2): a skill pressed leaves at the first fighter's next
  // choice, his base attacks meanwhile; one waits at a time, a later press replacing it. Since the action points (journal Passe CC10, « refus sans effet, avec un signal ») it leaves
  // only if its price can be paid at that choice; else the press is dropped, a 'refuse' line in the script, and the base attack goes on.
  // Nothing before a press changes (one draw per blow, SY-04): the arena replays the duel from the press with the presses so far
  const cmds = [...(o.commands ?? [])].sort((a, b) => a.t - b.t);
  let cmdDone = -1;
  const pressed = (f: AutoSide): AutoAction | null => {
    // no semi-automatic (the operator's CM-07): only a hand fighter (the manual mode) takes the player's presses; the auto's skills leave by its plan alone
    if (f.i !== 0 || !cmds.length || !f.x.hand) return null;
    let k = -1;
    for (let j = 0; j < cmds.length && cmds[j].t <= t + 1e-9; j++) k = j;
    if (k <= cmdDone) return null;
    const a = f.x.skills.find((s) => s.id === cmds[k].skill);
    if (!a) { cmdDone = k; return null; }
    cmdDone = k;
    if (!usable(f, a)) { log && put({ t: T(), who: f.x.id, ev: 'refuse', act: a.id, pa: f.pa, cost: costOf(f, a) }); return null; }
    return a;
  };
  // a hand fighter (the manual mode): its skills only by the presses; its base attacks the automatic's; from `o.handOff` on its plan decides (« Skip », CM-10)
  const decide = (f: AutoSide): AutoAction => {
    const p = pressed(f), held = !!f.x.hand && !(o.handOff !== undefined && t >= o.handOff - 1e-9);
    const a = p ?? (held ? f.x.light : (o.deciders?.[f.x.brain] ?? DECIDERS[f.x.brain])(view(f), f.x));
    f.dec++; return a;
  };

  // the player's reactions (the operator's PQ-1 to PQ-3, journal Passe CC12): the presses wait in a queue by time; one is validated against the duel as it is when it comes, paid at once,
  // cuts the presser's own action (a skill pays when it leaves: nothing is lost) and holds him until the blow arrives; a press that cannot be taken costs nothing and says why
  // (since journal Passe CC26 a rival reacts by the same rules, `i` the side that presses: its share by its style, no 'refuse' line for it)
  const rq: Array<AutoReact & { i?: 0 | 1; key?: number }> = [...(o.reactions ?? [])].sort((a, b) => a.t - b.t);
  function queue(p: AutoReact & { i?: 0 | 1; key?: number }): void { let k = rq.length; while (k > 0 && rq[k - 1].t > p.t) k--; rq.splice(k, 0, p); }
  function press(how: 'guard' | 'dodge', i: 0 | 1 = 0, key?: number): void {
    const f = F[i], g = other(f); settle(f); settle(g);
    // (the action it had seen is gone, cut or lost: nothing to answer)
    if (key !== undefined && key !== g.n.acts) return;
    const a = g.act, cost = how === 'guard' ? R.reaction.guard : R.reaction.dodge;
    const no = (why: 'pa' | 'down' | 'none' | 'done' | 'cant'): void => { log && key === undefined && put({ t: T(), who: f.x.id, ev: 'refuse', act: how, how, why, pa: f.pa, cost }); };
    // open, broken, frozen, or robbed of that reaction (the legs, the guard): neither guard nor dodge (§ 6)
    if (f.broken || f.frozenUntil && f.frozenUntil > t || f.openUntil > t || (how === 'dodge' ? (f.hobbleUntil ?? 0) > t : (f.crackUntil ?? 0) > t)) return no('down');
    if (!a || a.kind === 'light' || !isBlow(a) || g.broken) return no('none');
    if (f.hold || f.rxKey === g.n.acts) return no('done');
    if (how === 'dodge' ? a.undodge : a.pierce) return no('cant');
    if (f.pa + 1e-9 < cost) return no('pa');
    f.pa -= cost; f.n.paSpent += cost; f.n.reacts = (f.n.reacts ?? 0) + 1;
    const cut = !!f.act || !!f.combo;
    f.act = null; f.combo = null; f.pending = true; f.at = g.at + 1e-6;
    f.hold = { how, key: g.n.acts, t }; f.rxKey = g.n.acts;
    log && put({ t: T(), who: f.x.id, ev: 'react', act: a.id, how, ...(how === 'guard' && !a.unparry && g.at - t <= R.reaction.parryWin + 1e-9 ? { parry: 1 } : {}), at: +g.at.toFixed(2), cost, pa: f.pa, ...(cut ? { cancel: 1 } : {}) });
  }

  function start(f: AutoSide, a: AutoAction): void {
    settle(f);
    // a paralysis (GC-3): the action may freeze instead of starting, its own keyed draw; its fighter neither guards nor dodges while frozen
    const pz = f.sts.paralysis;
    if (pz && pz.until > t && autoDraw(s0, f.i, f.n.acts, f.dec, DRAW.freeze) < Math.min(1, R.states.paralysis.chance * (pz.mul ?? 1))) {
      f.frozenUntil = t + R.states.paralysis.freeze; f.pending = true; f.at = f.frozenUntil; f.sn.frozen = (f.sn.frozen ?? 0) + 1;
      log && put({ t: T(), who: f.x.id, ev: 'freeze', act: a.id, len: R.states.paralysis.freeze }); return;
    }
    let ch = chargeFor(f, a);
    // the swift boots: the duel's first charge at once
    if (f.gfx.firstFast && f.n.acts === 0) ch = 0;
    // the riposte (journal Passe CC12, § 5.4): the first light attack after a reaction charges quicker, a skill leaving the riposte waiting
    if (a.kind === 'light' && f.riposte) { ch *= R.reaction.tempo; f.riposte = false; }
    f.act = a; f.at = t + ch; f.n.acts++;
    // the laboratory's modelled hand: asked as the opponent starts to charge a blow
    if (o.reactPolicy && f.i === 1 && a.kind === 'skill' && isBlow(a)) {
      const me = F[0], d = o.reactPolicy({ t, me, foe: f, act: a, impact: f.at, draw: (k) => autoDraw(s0, 0, f.n.acts, k, DRAW.react) });
      if (d) queue({ t: Math.max(t + 1e-6, f.at - d.lead), how: d.how });
    }
    // a rival's reaction (PQ-12): decided by its style as the blow starts to charge, one keyed draw shared between its reactions, pressed like the player's a little before the blow
    const rs = a.kind === 'skill' && isBlow(a) ? other(f).x.style?.react : undefined;
    if (rs) {
      const g = other(f), u = autoDraw(s0, g.i, f.n.acts, 9, DRAW.react), p = rs.parry ?? 0, q = p + (rs.guard ?? 0), L = R.reaction.rival;
      const d: { how: 'guard' | 'dodge'; lead: number } | null = u < p ? { how: 'guard', lead: L.parry } : u < q ? { how: 'guard', lead: L.guard } : u < q + (rs.dodge ?? 0) ? { how: 'dodge', lead: L.dodge } : null;
      if (d) queue({ t: Math.max(t + 1e-6, f.at - d.lead), how: d.how, i: g.i, key: f.n.acts });
    }
    if (a.kind === 'light') f.n.lights++; else f.n.skills++;
    log && put({ t: T(), who: f.x.id, ev: 'charge', act: a.id, at: +f.at.toFixed(2) });
    // the bleeding (GE-1): each action its fighter starts reopens it
    const bl = f.sts.bleed;
    if (bl && bl.until > t) stateDmg(f, 'bleed', R.states.bleed.pct * bl.dose);
  }
  /** a harmful state's damage on a fighter: its share of the health, at 1 health at least unless the states are lethal; counted to its opponent apart from its blows' (sn, not n.dmg) */
  function stateDmg(f: AutoSide, st: AutoStateId, share: number): void {
    const floor = R.states.lethal ? 0 : 1, dmg = Math.min(Math.max(1, Math.round(f.maxHp * share)), Math.max(0, f.hp - floor));
    if (dmg <= 0) return;
    const o = other(f);
    f.hp -= dmg; o.sn.dmg[st] = (o.sn.dmg[st] ?? 0) + dmg;
    log && put({ t: T(), who: f.x.id, ev: 'tick', state: st, dmg, hp: f.hp });
    if (f.hp <= 0) { over = true; winner = f === F[0] ? 1 : 0; finisher = 'state'; }
  }
  /** a harmful state carried by a blow takes hold on its target: its chance × 1 − the target's resistance (one keyed draw per hit, SY-04); a new dose refreshes its
   *  length; the poison's and the burn's first tick a tick after it first takes hold */
  function afflict(f: AutoSide, g: AutoSide, a: AutoAction, inf: AutoInflict, c: Combo): void {
    const res = Math.min(1, Math.max(0, g.gfx.resist?.[inf.state] ?? 0)), p = inf.chance * (1 - res);
    if (p <= 0 || autoDraw(s0, f.i, c.k, c.i, DRAW.inflict) >= p) return;
    const S = R.states[inf.state], cur = g.sts[inf.state], live = !!cur && cur.until > t;
    const add = inf.dose ?? 1, dose = Math.min(S.max, (live ? cur!.dose : 0) + add), tick = 'tick' in S ? (S as { tick: number }).tick : 0;
    g.sts[inf.state] = { until: Math.max(live ? cur!.until : 0, t + S.dur * (inf.dur ?? 1)), dose, next: live ? cur!.next : t + tick, ...(inf.mul || cur?.mul ? { mul: Math.max(inf.mul ?? 1, live ? cur?.mul ?? 1 : 1) } : {}) };
    anyState = true; f.sn.afflicted[inf.state] = (f.sn.afflicted[inf.state] ?? 0) + 1;
    log && put({ t: T(), who: f.x.id, ev: 'afflict', act: a.id, state: inf.state, dose, len: +(g.sts[inf.state]!.until - t).toFixed(2) });
  }
  /** a fighter's Attack as a blow reads it: lowered by a curse (GC-1) */
  const atkOf = (f: AutoSide): number => (f.sts.curse && f.sts.curse.until > t ? f.x.atk * (1 - R.states.curse.k * (f.sts.curse.mul ?? 1)) : f.x.atk);
  /** a fighter's Defence and Endurance as a blow reads them: lowered by the breakers of journal Passe SU1 (neutral while no skill carries them) */
  const defOf = (f: AutoSide): number => ((f.rendUntil ?? 0) > t ? f.x.def * (1 - R.supers.rend.k) : f.x.def);
  const endOf = (f: AutoSide): number => ((f.windedUntil ?? 0) > t ? f.x.end * (1 - R.supers.winded.k) : f.x.end);
  /** the next tick of a fighter's poison or burn (Infinity: none) */
  const tickAt = (f: AutoSide): number => { let m = Infinity; for (const k of DOT) { const s = f.sts[k]; if (s && s.next < m) m = s.next; } return m; };
  /** a fighter's poison and burn tick: each whose tick is now takes its share × its doses; one past its length is gone */
  function tickStates(f: AutoSide): void {
    for (const k of DOT) {
      const s = f.sts[k]; if (!s || s.next > t + 1e-9) continue;
      if (s.next > s.until + 1e-9) { delete f.sts[k]; continue; }
      const S = R.states[k] as { pct: number; tick: number };
      s.next += S.tick;
      stateDmg(f, k, S.pct * s.dose); if (over) return;
      if (s.next > s.until + 1e-9) delete f.sts[k];
    }
  }
  /** an action leaves: a support or a ward takes hold; a blow strikes its first hit (true while an enchaînement goes on) */
  function land(f: AutoSide): boolean {
    const a = f.act!; f.act = null;
    settle(f); settle(other(f));
    // the reaction held against this blow (journal Passe CC12): it answers whatever comes of it, a riposte follows; a guard pressed in the last `parryWin` s is a parry, the charge cut
    // (no price: a charge that is cut costs nothing), its striker open
    const hd = other(f).hold && other(f).hold!.key === f.n.acts ? other(f).hold! : null;
    if (hd) {
      const g1 = other(f); g1.hold = null; g1.riposte = true; g1.defAt = t;
      if (hd.how === 'guard' && !a.unparry && t - hd.t <= R.reaction.parryWin + 1e-9) {
        f.openUntil = Math.max(f.openUntil, t + R.parry.open); g1.n.parried++; g1.n.opened++;
        log && put({ t: T(), who: g1.x.id, ev: 'parry', act: a.id }); return false;
      }
    }
    // a skill that leaves pays its price now (journal Passe CC10); a charge cut before (an interrupt) never did
    if (a.kind === 'skill') pay(f, a);
    if (a.role === 'haste' || a.role === 'slow' || a.role === 'load' || a.role === 'recover') {
      if (a.role === 'haste') f.hasteUntil = t + R.haste.dur;
      else if (a.role === 'slow') other(f).slowUntil = t + R.slow.dur;
      // a recover (Second Wind, NC-6): one's own gauge emptied by its share
      else if (a.role === 'recover') { f.g = gaugeNow(f) * (1 - R.recover.share); f.gT = t; }
      else f.next = { until: t + R.load.dur, dmg: R.load.dmg, gauge: R.load.gauge };
      log && put({ t: T(), who: f.x.id, ev: 'boost', act: a.id }); return false;
    }
    // the supports of journal Passe SK5: a hex puts its state on the opponent (a draw of its own, resisted as a blow's state is), a mend gives health back and cures one's states, a frenzy
    // and a flurry run for their length, a rally makes the next skill free and brings haste (the operator's U-53)
    if (a.role === 'hex' || a.role === 'mend' || a.role === 'frenzy' || a.role === 'flurry' || a.role === 'rally' || a.role === 'reprieve') {
      const g = other(f);
      // a reprieve (journal Passe SC2): more health given back the nearer the fall; it cures no state (that is the mend's)
      if (a.role === 'reprieve') {
        const heal = Math.min(f.maxHp - f.hp, Math.round(f.maxHp * (f.hp / f.maxHp < R.reprieve.below ? R.reprieve.hi : R.reprieve.lo))); f.hp += heal;
        log && put({ t: T(), who: f.x.id, ev: 'heal', act: a.id, dmg: heal, hp: f.hp });
      }
      else if (a.role === 'frenzy') f.frenzyUntil = t + R.frenzy.dur;
      else if (a.role === 'flurry') f.flurryUntil = t + R.flurry.dur;
      else if (a.role === 'rally') { f.free = true; if (R.rally.haste) f.hasteUntil = Math.max(f.hasteUntil, t + R.rally.haste); }
      else if (a.role === 'mend') {
        const heal = Math.min(f.maxHp - f.hp, Math.round(f.maxHp * R.mend.share)); f.hp += heal;
        for (const k of Object.keys(f.sts) as AutoStateId[]) delete f.sts[k];
        log && put({ t: T(), who: f.x.id, ev: 'heal', act: a.id, dmg: heal, hp: f.hp });
      }
      log && put({ t: T(), who: f.x.id, ev: 'boost', act: a.id });
      if (a.role === 'hex' && a.inflict) afflict(f, g, a, a.inflict, { a, hits: [1], i: 0, k: f.n.acts, load: null });
      return false;
    }
    if (a.ward) { f.ward = { until: t + a.ward.dur, dmg: a.ward.dmg, gauge: a.ward.gauge, parry: a.role === 'parry', ...(a.role === 'evade' ? { evade: true } : {}), ...(a.role === 'thorns' ? { reflect: R.thorns.reflect } : {}) }; log && put({ t: T(), who: f.x.id, ev: 'ward', act: a.id }); return false; }
    // the clash (BL1-8): the opponent's blow leaves within w s of this one
    const g = other(f), ga = g.act, C = R.clash;
    if (C && !g.broken && ga && !g.combo && isBlow(ga) && g.at - t <= C.w + 1e-9) {
      const big = a.kind !== 'light', gBig = ga.kind !== 'light';
      const back = (s: AutoSide): void => { s.pending = true; s.at = t + C.recoil + C.spread * autoDraw(s0, s.i, s.n.acts, 0, DRAW.recoil); };
      if (big === gBig) {
        // both actions are spent (a skill's price with it: the one that meets the clash leaves, and pays, as well)
        if (ga.kind === 'skill') pay(g, ga);
        f.n.clashes++; g.n.clashes++; g.act = null; back(g); back(f);
        log && put({ t: T(), who: f.x.id, ev: 'clash', act: a.id, vs: ga.id }); return false;
      }
      if (big) { g.n.clashes++; g.act = null; back(g); log && put({ t: T(), who: g.x.id, ev: 'clash', act: ga.id, beat: a.id }); }
      else { f.n.clashes++; back(f); log && put({ t: T(), who: f.x.id, ev: 'clash', act: a.id, beat: ga.id }); return false; }
    }
    // a load waiting: spent by the first offensive action (a skill) that leaves, in its window
    let load: Load | null = null;
    if (f.next && a.kind !== 'light') { if (f.next.until > t) load = f.next; f.next = null; }
    // the chain (RC-1): a light attack's hits are drawn from its fighter's Speed, the first certain, each next one `perViv` × Speed likely, as many at most as its data holds
    let hits: readonly number[] = a.hits ?? [1];
    if (a.kind === 'light' && hits.length > 1) {
      const p = Math.min(R.chain.pmax, R.chain.perViv * f.x.viv); let n = 1;
      while (n < hits.length && autoDraw(s0, f.i, f.n.acts, n - 1, DRAW.chain) < p) n++;
      hits = hits.slice(0, n);
    }
    f.combo = { a, hits, i: 0, k: f.n.acts, load, ...(hd ? { rx: hd } : {}) };
    hitOnce(f);
    if (over || !f.combo) return false;
    if (f.combo.i < f.combo.hits.length) { f.comboAt = t + (a.gap ?? 0.3); return true; }
    f.combo = null; return false;
  }
  /** one hit: the defender's reaction (its own keyed draws), a parry, the damage, the roles' effects, the gauge; a break pauses the target's charge and ends
   *  its enchaînement */
  function hitOnce(f: AutoSide): void {
    const c = f.combo!, a = c.a, share = c.hits[c.i], g = other(f); c.i++;
    settle(g);
    // a conditional skill (journal Passe SC2): whether its moment is there as the blow arrives, before its own effects
    const W = a.role ? (R.when as Partial<Record<AutoRole, { mul: number; gauge: number }>>)[a.role] : undefined;
    const wh = W && autoWhen(a.role, autoSight(f, g, a.id, t, gaugeNow(g), true), R) ? W : null;
    // the blindness (GE-1): a blinded fighter's hit misses by its own keyed draw, told as dodged with `miss` (the arena says « Missed »); a big action missed opens its
    // striker as one dodged does; it is not a blow the opponent dodged (`wasted`, the notebook's word, does not count it)
    const bd = f.sts.blind;
    if (bd && bd.until > t && autoDraw(s0, f.i, c.k, c.i, DRAW.blind) < R.states.blind.miss * (bd.mul ?? 1)) {
      f.sn.missed++;
      if (a.kind !== 'light' && c.i === 1 && R.whiff) { f.openUntil = Math.max(f.openUntil, t + R.whiff); g.n.opened++; }
      log && put({ t: T(), who: f.x.id, ev: 'dodged', act: a.id, miss: 1 }); return;
    }
    const exposed = R.exposed && ((!!g.act && g.act.kind !== 'light') || !!g.combo || (g.frozenUntil ?? 0) > t);
    const lastPierce = !!f.gfx.lastPierce && a.kind === 'light' && c.i === c.hits.length;
    const open = g.openUntil > t, st = g.x.style;
    let res: 'hit' | 'guarded' | 'dodged' = 'hit';
    // (an evade stance, Sidestep, dodges every blow that can be dodged, even while its fighter charges: NC-5)
    const evading = !!g.ward?.evade && g.ward.until > t;
    // (a reaction covers every hit of the action, U-20, as long as its fighter stands: a guard whose first hit breaks him guards the next ones no more)
    if (c.rx && !g.broken) res = c.rx.how === 'dodge' ? 'dodged' : 'guarded';
    else if (!g.broken && (!exposed || evading) && !open && (evading || a.kind !== 'skill' || !st?.react)) {
      if (!a.undodge && (g.hobbleUntil ?? 0) <= t && (evading || autoDraw(s0, f.i, c.k, c.i, DRAW.dodge) < R.react.dodge * ratio(g.x.viv, f.x.viv) * (g.gfx.dodge ?? 1) * (st?.dodge ?? 1))) res = 'dodged';
      else if (!exposed && !a.pierce && !lastPierce && (g.crackUntil ?? 0) <= t && autoDraw(s0, f.i, c.k, c.i, DRAW.guard) < Math.min(R.react.cap, R.react.guard * ratio(defOf(g), atkOf(f)) * (a.kind === 'light' ? 1 : R.react.skillGuard) * (g.gfx.guardChance ?? 1) * (st?.guard ?? 1))) res = 'guarded';
    }
    if (res === 'dodged') {
      g.n.dodged++; g.defAt = t; if (a.kind !== 'light') f.n.wasted++;
      // a big action dodged leaves its striker open (the whiff)
      if (a.kind !== 'light' && c.i === 1 && R.whiff) { f.openUntil = Math.max(f.openUntil, t + R.whiff); g.n.opened++; }
      // a dodge pressed against it dodges the action whole (U-20)
      if (c.rx) c.i = c.hits.length;
      log && put({ t: T(), who: f.x.id, ev: 'dodged', act: a.id }); return;
    }
    const wardOn = !!g.ward && g.ward.until > t;
    // a parry (a ward of the parry role, the Riposte Stance) takes a blow and leaves its striker open, the rest of its enchaînement lost (no counter-blow: AC-07); a light attack too since journal Passe CC13 (the operator's LP-4)
    if (wardOn && g.ward!.parry && c.i === 1 && !a.unparry) {
      f.openUntil = Math.max(f.openUntil, t + R.parry.open); c.i = c.hits.length; g.n.parried++; g.n.opened++; g.defAt = t;
      log && put({ t: T(), who: g.x.id, ev: 'parry', act: a.id }); return;
    }
    const red = Math.min(R.guard.hi, Math.max(R.guard.lo, R.guard.base * ratio(defOf(g), atkOf(f))));
    let k = hitFactor(atkOf(f), defOf(g)) * (res === 'guarded' ? 1 - red : 1) * (g.x.taken ?? 1) * f.form;
    if (f.x.dealt) k *= f.x.dealt;
    if (c.load) k *= c.load.dmg;
    if (wardOn) k *= g.ward!.dmg;
    if (g.broken) k *= R.brk.dmg;
    if (open) k *= R.open.dmg;
    if (a.role === 'exploit') k *= open || g.broken || exposed ? R.exploit.hi : R.exploit.lo;
    if (a.role === 'punish' && exposed) k *= R.punish;
    if (a.role === 'finisher') k *= g.hp / g.maxHp < R.finisher.below ? R.finisher.hi : R.finisher.lo;
    if (a.role === 'laststand') k *= f.hp / f.maxHp < R.laststand.below ? R.laststand.hi : R.laststand.lo;
    if (wh) k *= wh.mul;
    // a frenzy (journal Passe SK5): the blows of the fighter in it count more, the blows it takes too
    if ((f.frenzyUntil ?? 0) > t) k *= R.frenzy.dealt;
    if ((g.frenzyUntil ?? 0) > t) k *= R.frenzy.taken;
    // a piercer through the ward: its × taken back (the laboratory's order of the operations, to the bit)
    if (wardOn && a.pierceWard) k /= g.ward!.dmg;
    if (a.kind === 'light' && g.gfx.lightTaken) k *= g.gfx.lightTaken;
    // a critical hit (journal Passe CC11): a light hit that lands, its own keyed draw by the striker's Speed; the damage × `crit.mul`, two blows on the gauge below
    const crit = a.kind === 'light' && res === 'hit' && autoDraw(s0, f.i, c.k, c.i, DRAW.crit) < Math.min(1, R.crit.perViv * f.x.viv);
    if (crit) { k *= R.crit.mul; f.n.crits++; }
    // the most one action takes (CO-5): its hits together never more than the cap's share of the target's maximum health
    const room = R.cap ? Math.max(0, Math.round(R.cap * g.maxHp) - (c.dealt ?? 0)) : Infinity;
    const dmg = Math.min(room, Math.max(1, Math.round((a.power ?? 0) * share * k)));
    c.dealt = (c.dealt ?? 0) + dmg;
    g.hp = Math.max(0, g.hp - dmg); f.n.dmg += dmg; if (g.broken) f.n.dmgBroken += dmg; if (a.kind !== 'light') f.n.skillDmg += dmg;
    if (res === 'guarded') { g.n.guarded++; g.defAt = t; } else g.n.hit++;
    if (a.kind === 'skill') { f.skillAt = t; f.skillRole = a.role; f.skillPrice = a.price ?? 0; }
    // a light hit that lands gives its striker an action point (journal Passe CC10); neither guarded, dodged, parried nor missed
    const paLost = a.kind === 'light' && res === 'hit' ? gainPa(f) : false;
    f.n.hits++;
    const line: AutoEvent | null = log ? { t: T(), who: f.x.id, ev: res, act: a.id, dmg, hp: g.hp, hit: c.i, ...(a.kind === 'light' && res === 'hit' ? { pa: f.pa, ...(paLost ? { lost: 1 } : {}), ...(crit ? { crit: 1 } : {}) } : {}), ...(o.trace ? { fx: wardOn ? 1 : 0 } : {}) } : null;
    if (line) put(line);
    if (g.hp <= 0) { over = true; winner = f === F[0] ? 0 : 1; finisher = a.kind === 'skill' && ULTIMATE_ROLES.has(a.role) ? 'ultimate' : a.kind; return; }
    // a thorns ward (journal Passe SK5): its share of the damage that went through goes back to the striker, never the blow that took the parry's way
    if (wardOn && g.ward!.reflect && dmg > 0) {
      const back = Math.min(R.cap ? Math.round(R.cap * f.maxHp) : Infinity, Math.max(1, Math.round(dmg * g.ward!.reflect)));
      f.hp = Math.max(0, f.hp - back); g.n.dmg += back; if (f.broken) g.n.dmgBroken += back;
      log && put({ t: T(), who: f.x.id, ev: 'reflect', act: a.id, dmg: back, hp: f.hp });
      if (f.hp <= 0) { over = true; winner = g === F[0] ? 0 : 1; finisher = 'skill'; return; }
    }
    // an opener leaves the opponent open; an interrupt cancels the big action it charges (its use spent), staggers and opens it
    if (c.i === 1 && a.role === 'opener') { g.openUntil = Math.max(g.openUntil, t + R.opener); f.n.opened++; }
    if (c.i === 1 && a.role === 'interrupt' && g.act && g.act.kind !== 'light' && !g.combo && !g.broken) {
      log && put({ t: T(), who: f.x.id, ev: 'interrupt', act: g.act.id });
      g.act = null; g.pending = true; g.at = t + R.interrupt.stagger; g.openUntil = Math.max(g.openUntil, t + R.interrupt.open); f.n.interrupts++; f.n.opened++;
    }
    if (!g.broken) {
      const gm = res === 'guarded' ? g.gfx.guardGauge ?? R.gauge.guardMul : 1;
      addGauge(g, autoGaugeHit(a, share, endOf(g), R) * (crit ? R.crit.gauge : 1) * gm * (c.load ? c.load.gauge : 1) * (wardOn ? g.ward!.gauge : 1) * (f.gfx.gauge ?? 1) * (wh ? wh.gauge : 1));
    }
    // a strip (Disarm, NC-4) lifts the target's ward, haste and load; a sap that lands (Wrist Strike, NC-7, U-53) makes its skills charge slower for a time
    if (c.i === 1 && a.role === 'strip' && (wardOn || g.hasteUntil > t || !!g.next)) { g.ward = null; g.hasteUntil = Math.min(g.hasteUntil, t); g.next = null; g.disarmedUntil = t + R.when.burst.disarmed; log && put({ t: T(), who: f.x.id, ev: 'strip', act: a.id }); }
    if (c.i === 1 && a.role === 'sap' && res === 'hit') {
      g.sapUntil = t + R.sap.delay;
      log && put({ t: T(), who: f.x.id, ev: 'sap', act: a.id });
    }
    // the breakers of journal Passe SU1: what the blow breaks when it lands unguarded (the armour, the wind, the legs, the guard, or the head: a freeze that makes the charge
    // under way or the next choice wait, its fighter neither guarding nor dodging while frozen)
    if (c.i === 1 && (res === 'hit' || !R.supers.needHit)) {
      const sup = R.supers;
      const mark = (until: number): void => { log && put({ t: T(), who: f.x.id, ev: 'mark', act: a.id, mark: a.role, len: +(until - t).toFixed(2) }); };
      if (a.role === 'rend') { g.rendUntil = t + sup.rend.dur; mark(g.rendUntil); }
      else if (a.role === 'winded') { g.windedUntil = t + sup.winded.dur; mark(g.windedUntil); }
      else if (a.role === 'hobble') { g.hobbleUntil = t + sup.hobble.dur; mark(g.hobbleUntil); }
      else if (a.role === 'crack') { g.crackUntil = t + sup.crack.dur; mark(g.crackUntil); }
      else if (a.role === 'daze' && !g.broken) {
        const until = t + sup.daze.freeze; g.frozenUntil = until;
        if (g.combo) { g.combo = null; g.pending = true; g.at = until; } else if (g.act) g.at += sup.daze.freeze; else { g.pending = true; g.at = Math.max(g.at, until); }
        log && put({ t: T(), who: g.x.id, ev: 'freeze', act: a.id, len: sup.daze.freeze });
      }
    }
    // a harmful state carried by the blow: a skill's own, else the weapon's on the light attack (GE-4, GE-5); after the blow's gauge, so that its line's
    // traced gauges carry the blow
    const inf = a.inflict ?? (a.kind !== 'skill' ? f.gfx.inflict : undefined);
    if (inf && (res === 'hit' || inf.on === 'any')) afflict(f, g, a, inf, c);
    if (line && o.trace) line.g = +gaugeNow(g).toFixed(2);
  }
  function addGauge(g: AutoSide, add: number): void {
    g.g = Math.min(R.gauge.max, gaugeNow(g) + add); g.gT = t;
    // (a hair under the maximum is the maximum: twelve blows of 70 / 12 break it, whatever the rounding)
    if (g.g >= R.gauge.max - 1e-6) {
      const stun = R.brk.stun * (g.gfx.stun ?? 1);
      g.broken = true; g.stunEnd = t + stun; g.n.breaks++;
      // the break pauses the charge under way (nothing cuts it, V2-2): it leaves the stun's length later; it ends an enchaînement under way
      if (g.act) g.at += stun;
      if (g.combo) { g.combo = null; g.pending = true; g.at = g.stunEnd; }
      log && put({ t: T(), who: g.x.id, ev: 'break', ...(o.trace ? { dur: stun } : {}) });
    }
  }
  // (a fighter back from a clash chooses once its recoil has run out)
  const after = (f: AutoSide): void => { if (f.broken) { f.pending = true; f.at = f.stunEnd; } else if (f.pending && f.at > t + 1e-9) return; else start(f, decide(f)); };
  const leadNow = (): void => { const ld = Math.sign(F[0].hp / F[0].maxHp - F[1].hp / F[1].maxHp); if (ld && lastLead && ld !== lastLead) leadChanges++; if (ld) lastLead = ld; };

  // the initiative (each side its own keyed draw)
  for (const f of F) { f.at = autoDraw(s0, f.i, 0, 0, DRAW.start) * R.start; f.pending = true; }
  while (!over) {
    // the next event: a charge that leaves, an enchaînement's next hit, or a fighter free to choose (after its initiative, a stun or an interruption); Ren
    // first on a tie
    let next: AutoSide = F[0], nt = Infinity;
    for (const f of F) { const ft = f.combo ? f.comboAt : f.pending ? Math.max(f.at, f.broken ? f.stunEnd : 0) : f.at; if (ft < nt - 1e-12) { nt = ft; next = f; } }
    // a poison's or a burn's tick comes before an action at the same time (none without a state: the duel as before)
    if (anyState) {
      let tf: AutoSide | null = null, tt = Infinity;
      for (const f of F) { const x = tickAt(f); if (x < tt - 1e-12) { tt = x; tf = f; } }
      if (tf && tt <= nt + 1e-12 && (!rq.length || tt <= rq[0].t + 1e-12)) {
        t = tt;
        if (t > R.maxT) break;
        tickStates(tf); if (over) break; leadNow(); continue;
      }
    }
    // a press of the player's reaction at or before the next event (none without a press: the duel as before)
    if (rq.length && rq[0].t <= nt + 1e-12) { const p = rq.shift()!; t = Math.max(t, p.t); if (t > R.maxT) break; press(p.how, p.i, p.key); continue; }
    t = nt;
    if (t > R.maxT) break;
    if (next.combo) {
      hitOnce(next); if (over) break; leadNow();
      if (next.combo && next.combo.i < next.combo.hits.length) { next.comboAt = t + (next.combo.a.gap ?? 0.3); continue; }
      if (next.combo) { next.combo = null; after(next); }
      continue;
    }
    if (next.pending) { next.pending = false; settle(next); start(next, decide(next)); continue; }
    const inCombo = land(next);
    if (over) break;
    leadNow();
    if (!inCombo) after(next);
  }
  return { winner, finisher, t: T(), hp: [F[0].hp, F[1].hp], maxHp: [F[0].maxHp, F[1].maxHp], form: [F[0].form, F[1].form], n: [F[0].n, F[1].n], leadChanges, log, ...(anyState ? { sn: [F[0].sn, F[1].sn] as [AutoStateCount, AutoStateCount] } : {}) };
}

/** the forms of the day a duel of this seed draws, before it (AC-08: said on the match sheet), from their own stream: the duel's other draws stay the same
 *  with or without them */
export function autoFormsOf(seed: number, R: Pick<AutoRules, 'form'> = AUTO_RULES): [number, number] {
  const s0 = seed >>> 0 || 1, fr = new Rng((s0 ^ 0x9e3779b9) >>> 0 || 1);
  return [1 + R.form * (2 * fr.next() - 1), 1 + R.form * (2 * fr.next() - 1)];
}

// --------------------------------------------------------------------------------------------------------------------------------- the plan and the automatic

const active = (e: { until: number } | null, t: number): boolean => !!e && e.until > t;

/** the roles of an ultimate or a super (SK-1, RANK_OF_ROLE in autoData.ts, which imports this file: a test holds the two together): what a follow-through wants to
 *  follow (CO-1) */
export const AUTO_BIG_ROLES: readonly AutoRole[] = ['exploit', 'finisher', 'laststand', 'breaker', 'rend', 'winded', 'hobble', 'crack', 'daze'];
/** What a conditional skill reads of the duel (journal Passe SC2), as the duel knows it and as the arena sees it: the time its blow arrives (`at`), when oneself last
 *  defended, when one of one's skills last struck and its role, whether another of one's skills has no use left, one's own ward and health, the opponent's health
 *  (shares of the maximum), gauge, break, states, slowing and disarming */
export interface AutoSight {
  at: number; id: string;
  defAt?: number; skillAt?: number; skillRole?: AutoRole;
  /** the price of the last of one's skills that struck (the follow-through reads it, U-53) */
  skillPrice?: number;
  /** the blow takes one's last action point (the all-in reads it, U-53) */
  dry: boolean; wardUntil: number; hp: number;
  foe: { hp: number; gauge: number; broken: boolean; statesUntil: number; slowUntil: number; disarmedUntil: number };
}
/** whether a conditional skill's moment is there (false for any other role): the one rule the duel, the automatic and the arena's mark read */
export function autoWhen(role: AutoRole | undefined, x: AutoSight, R: Pick<AutoRules, 'when' | 'reprieve' | 'gauge'> = AUTO_RULES): boolean {
  switch (role) {
    case 'counter': return x.defAt !== undefined && x.defAt >= x.at - R.when.counter.win;
    case 'topple': return !x.foe.broken && x.foe.gauge >= R.when.topple.above * R.gauge.max;
    case 'allin': return x.dry;
    // (a harmful state, a slowing or a disarming: CO-4; never a sap)
    case 'burst': return x.foe.statesUntil > x.at || x.foe.slowUntil > x.at || x.foe.disarmedUntil > x.at;
    // (the last of one's skills that struck was one of the dearer prices: CO-1 as U-53 rewrote it on the action points)
    case 'chain': return x.skillAt !== undefined && x.skillAt >= x.at - R.when.chain.win && (x.skillPrice ?? 0) >= R.when.chain.price;
    case 'bash': return x.wardUntil > x.at;
    case 'first': return x.foe.hp > R.when.first.above;
    case 'reprieve': return x.hp < R.reprieve.below;
    default: return false;
  }
}
/** the duel's own sight of a blow of `f` on `g` arriving at `at` (`gauge`: the opponent's gauge now); `paid`: the blow has left, so its price is already paid (the all-in's « dernier PA »:
 *  none left after paying it) */
export function autoSight(f: AutoSide, g: AutoSide, id: string, at: number, gauge: number, paid = false): AutoSight {
  const price = f.free ? 0 : f.x.skills.find((s) => s.id === id)?.price ?? 0;
  const dry = paid ? f.pa <= 0 : f.pa - price <= 0;
  let statesUntil = 0;
  for (const k of AUTO_STATE_IDS) { const s = g.sts[k]; if (s && s.until > statesUntil) statesUntil = s.until; }
  return { at, id, defAt: f.defAt, skillAt: f.skillAt, skillRole: f.skillRole, skillPrice: f.skillPrice, dry, wardUntil: f.ward?.until ?? 0, hp: f.hp / f.maxHp, foe: { hp: g.hp / g.maxHp, gauge, broken: g.broken, statesUntil, slowUntil: g.slowUntil, disarmedUntil: g.disarmedUntil ?? 0 } };
}
/** an offensive skill: neither a ward nor a support */
export const offensive = (a: AutoAction): boolean => !a.ward && !a.boost && a.kind === 'skill';

/** the opponent is broken long enough for this action to land before it stands up again */
export const brokenFor = (v: AutoView, a: AutoAction): boolean => v.foe.broken && v.foe.stunEnd - v.t >= v.chargeOf(v.me, a);

/** The conditions of a plan (the operator's SY-08 « Une condition par compétence, l’ordre gardé », journal Passe SY2, kept by PB-1 with « dans une faille » and
 *  « au début »): each of the four skills carries one, the order of the four stays the priority. 'auto' the automatic's own rule for that skill's role (a new
 *  game's plan: every line 'auto'); the others each read only what the arena shows (the bars of charge, the gauges, the health, a ward, an opening, the time). */
export type AutoCond = 'auto' | 'ready' | 'broken' | 'incoming' | 'gauge' | 'hurt' | 'finish' | 'follow' | 'open' | 'start' | 'foeGauge' | 'warded' | 'never';
export const AUTO_CONDS: readonly AutoCond[] = ['auto', 'ready', 'broken', 'incoming', 'gauge', 'hurt', 'finish', 'follow', 'open', 'start', 'foeGauge', 'warded', 'never'];
/** whether a condition other than 'auto' holds for a skill now */
export function condHolds(c: AutoCond, v: AutoView, x: AutoFighter, s: AutoAction): boolean {
  const { me, foe, t } = v;
  switch (c) {
    case 'ready': return true;
    // the opponent broken long enough for it to land
    case 'broken': return brokenFor(v, s);
    // the opponent charging a big action: a ward up before it lands and still up when it does; any other skill leaving before it (it strikes him exposed)
    case 'incoming': {
      if (!foe.act || foe.act.kind === 'light') return false;
      const land = t + v.chargeOf(me, s);
      return s.ward ? foe.at > land && foe.at < land + s.ward.dur : foe.at >= land;
    }
    case 'gauge': return v.gauge(me) >= (2 / 3) * v.rules.gauge.max;
    // the opponent's gauge past two thirds, not broken
    case 'foeGauge': return !foe.broken && v.gauge(foe) >= (2 / 3) * v.rules.gauge.max;
    // the opponent under a ward still up when it lands
    case 'warded': return active(foe.ward, t + v.chargeOf(me, s));
    // « dans une faille »: the opponent open (or broken) long enough for it to land
    case 'open': return brokenFor(v, s) || foe.openUntil - t >= v.chargeOf(me, s);
    // « au début »: the duel's first seconds
    case 'start': return t < v.rules.early;
    case 'hurt': return me.hp / me.maxHp < 0.5;
    case 'finish': return foe.hp / foe.maxHp < 1 / 3;
    // another offensive skill can follow it
    case 'follow': return x.skills.some((o) => o !== s && offensive(o) && v.usable(o));
    default: return false;
  }
}
/** a skill's effect still running (a ward up, a haste, the opponent slowed, a load waiting): not raised again */
function running(v: AutoView, s: AutoAction): boolean {
  const { me, foe, t } = v;
  if (s.ward) return active(me.ward, t);
  if (s.role === 'haste') return me.hasteUntil > t;
  if (s.role === 'slow') return foe.slowUntil > t;
  if (s.role === 'load') return !!me.next && me.next.until > t;
  if (s.role === 'frenzy') return (me.frenzyUntil ?? 0) > t;
  if (s.role === 'flurry') return (me.flurryUntil ?? 0) > t;
  if (s.role === 'rend') return (foe.rendUntil ?? 0) > t;
  if (s.role === 'winded') return (foe.windedUntil ?? 0) > t;
  if (s.role === 'hobble') return (foe.hobbleUntil ?? 0) > t;
  if (s.role === 'crack') return (foe.crackUntil ?? 0) > t;
  return false;
}
/** an interrupt lands while the opponent still charges a big action (and before it leaves) */
const interruptible = (v: AutoView, s: AutoAction): boolean => { const { me, foe, t } = v; if (!foe.act || foe.act.kind === 'light' || foe.combo || foe.broken) return false; return foe.at > t + v.chargeOf(me, s); };
/** The automatic's rule for a skill by its role (the 'auto' line of a plan): the general plan measured for every rival (PB-1, the laboratory's `plan: 'general'`,
 *  journal Passe CF2) — the exploit in an opening or a break, or to finish (under a quarter), or Ren nearly down; the punish as soon as it is ready; the haste when
 *  hurt (« blessé » alone: the general plan's « or at the opponent's break » cost the planner, journal Passe BL1); the slow on a big action coming or late in the duel (past half of either health: a use never spent is lost); the load when
 *  something can follow it; the opener when something can profit from it; the interrupt on a big action it can cut; the parry on a big action coming; the ward
 *  on a big action it can be up for, or its own gauge past two thirds; the piercer and the breaker as soon as they are ready. */
export function autoRole(v: AutoView, x: AutoFighter, s: AutoAction): boolean {
  const { me, foe, t } = v, L = v.rules.late, late = foe.hp / foe.maxHp < L || me.hp / me.maxHp < L;
  switch (s.role) {
    case 'exploit': return condHolds('open', v, x, s) || foe.hp / foe.maxHp < 0.25 || me.hp / me.maxHp < L * 0.6;
    case 'punish': return true;
    // the conditional blows (journal Passe SC2): kept for their moment, or nearly down; the reprieve once low enough to give its most
    case 'counter': case 'topple': case 'allin': case 'burst': case 'chain': case 'bash': case 'first':
      return autoWhen(s.role, autoSight(me, foe, s.id, t + v.chargeOf(me, s), v.gauge(foe)), v.rules) || me.hp / me.maxHp < v.rules.lastResort;
    case 'reprieve': return me.hp / me.maxHp < v.rules.reprieve.below;
    case 'haste': return me.hp / me.maxHp < 0.5;
    case 'slow': return condHolds('incoming', v, x, s) || late;
    case 'load': return condHolds('follow', v, x, s);
    case 'opener': return x.skills.some((o) => o !== s && (o.role === 'exploit' || o.role === 'load') && v.usable(o)) || !x.skills.some((o) => o.role === 'exploit');
    case 'interrupt': return interruptible(v, s);
    case 'parry': return condHolds('incoming', v, x, s);
    case 'ward': {
      const foeLeft = foe.act ? foe.at - t : 0, foeBig = !!foe.act && foe.act.kind !== 'light';
      return (foeBig && foeLeft > v.chargeOf(me, s)) || v.gauge(me) >= (2 / 3) * v.rules.gauge.max;
    }
    // the new skills (NC-3 to NC-7): the finisher under its share of the opponent's health (or Ren nearly down); the strip when something is up to lift when it
    // lands; the evade stance on a big action it can be up for; the recover past two thirds of one's gauge; the sap as soon as it is ready
    case 'finisher': return foe.hp / foe.maxHp < v.rules.finisher.below || me.hp / me.maxHp < L * 0.6;
    case 'strip': { const at = t + v.chargeOf(me, s); return active(foe.ward, at) || foe.hasteUntil > at || (!!foe.next && foe.next.until > at); }
    case 'evade': { const foeLeft = foe.act ? foe.at - t : 0; return !!foe.act && foe.act.kind !== 'light' && foeLeft > v.chargeOf(me, s); }
    case 'recover': return v.gauge(me) >= (2 / 3) * v.rules.gauge.max;
    case 'sap': return true;
    // the skills of journal Passe SK5: a hex while the state is not on the opponent; a mend once something is to be mended (past a fifth of the health, or a state); a thorns ward as a ward
    // is raised; a frenzy while the opponent is under 70 % of its health and one's own above 40 %; a rally when two of one's skills wait; a flurry as soon as it is ready; a last stand
    // when one's health is low (or the opponent's)
    case 'hex': return !(foe.sts[s.inflict!.state] && foe.sts[s.inflict!.state]!.until > t + 2);
    case 'mend': return me.hp / me.maxHp < 1 - v.rules.mend.share * 1.5 || Object.keys(me.sts).length > 0;
    case 'thorns': { const foeLeft = foe.act ? foe.at - t : 0, foeBig = !!foe.act && foe.act.kind !== 'light'; return (foeBig && foeLeft > v.chargeOf(me, s)) || v.gauge(me) >= (2 / 3) * v.rules.gauge.max; }
    case 'frenzy': return foe.hp / foe.maxHp < 0.7 && me.hp / me.maxHp > 0.4;
    // (U-53: the next skill free is worth most when two of one's other skills cannot be paid, whatever they cost)
    case 'rally': return x.skills.filter((o) => o !== s && !v.usable(o)).length >= 2;
    case 'flurry': return true;
    // the breakers of journal Passe SU1: as soon as ready (not raised again while their mark holds); a daze never on a fighter already down
    case 'daze': return !foe.broken;
    case 'laststand': return me.hp / me.maxHp < v.rules.laststand.below || foe.hp / foe.maxHp < 0.25;
    default: return true;
  }
}
/** The skill a fighter charges now by its plan (`conds`, one per skill in its order; null or a missing line = 'auto'): the first usable, its effect not running,
 *  whose condition holds; else null (the base attacks decide). */
export function planChoice(v: AutoView, x: AutoFighter, conds: readonly AutoCond[] | null | undefined): AutoAction | null {
  for (let i = 0; i < x.skills.length; i++) {
    const s = x.skills[i], c = conds?.[i] ?? 'auto';
    if (c === 'never' || !v.usable(s) || running(v, s)) continue;
    if (c === 'auto' ? autoRole(v, x, s) : condHolds(c, v, x, s)) return s;
  }
  return null;
}
/** the automatic's skill (every line 'auto') */
export function autoSkillChoice(v: AutoView, x: AutoFighter): AutoAction | null {
  return planChoice(v, x, null);
}
/** The plan alone (SY-01), by its plan (SY-08; a fighter without one, every line 'auto'): its skills (planChoice), else its light attack (the heavy blow left with the critical hit, journal
 *  Passe CC11): the greedy way, a skill as soon as it can be paid (a brawler's) */
export const autoGreedy: AutoDecider = (v, x) => planChoice(v, x, x.tactic) ?? x.light;
/** The patient way (the operator's U-29, journal Passe CC10, the bench's `patient`): a fighter that carries a skill of `pa.keep` points or more keeps enough points to pay it: a
 *  cheaper skill leaves only if `keep` points remain after it, or the fighter is at the cap (a point more would be lost) */
export const autoPatient: AutoDecider = (v, x) => planChoice(patientView(v, x), x, x.tactic) ?? x.light;
/** the view the patient way reads: the cheap skills out of reach while the points to pay a dear one would be lost (the laboratory's own tactics read it too, tools/auto-tactics.mjs) */
export function patientView(v: AutoView, x: AutoFighter): AutoView {
  const K = v.rules.pa.keep;
  if (!x.skills.some((s) => (s.price ?? 0) >= K)) return v;
  return { ...v, usable: (a) => v.usable(a) && ((a.kind !== 'skill' || (a.price ?? 0) >= K) || v.me.pa - (v.me.free ? 0 : a.price ?? 0) >= K || v.me.pa >= v.rules.pa.cap) };
}
/** The automatic every fighter plays: the patient way, a brawler's (its style's `greedy`) the greedy one */
export const autoDecider: AutoDecider = (v, x) => (x.style?.greedy ? autoGreedy(v, x) : autoPatient(v, x));

export const DECIDERS: Record<AutoBrain, AutoDecider> = { player: autoDecider, rival: autoDecider };
