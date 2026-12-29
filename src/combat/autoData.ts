import { AUTO_RULES, autoCadence, autoDuel, type AutoAction, type AutoBrain, type AutoCond, type AutoEffect, type AutoFamily, type AutoFighter, type AutoGearFx, type AutoInflict, type AutoResult, type AutoRole, type AutoStateId, type AutoStyle } from './auto';
import { POWER, RIVAL_SHEETS, type FighterStats, type Stage } from './stats';
import { LEVEL_POWER, SKILLS, clampLevel } from './skills';

/** The duel played by the computer: its own data (lot 1 of the first redesign, briefs/combat-auto.md § 17.3; the same tables for every fighter since lot 1 of
 *  the second, § 26, journal Passes SY1 / SY2). The fighters of the duel of before (src/combat/v2duel.ts, profiles.ts, dynamic.ts) are left as they are for
 *  `?duel=charge`. Every fighter, Ren as a rival (the operator's SY-01 « Les six changements : les mêmes règles pour tous »): a light attack (1.2 s at Speed
 *  10, its weapon's enchaînement), a heavy blow (the catalogue's heavy attack, SY-02, A3, its DB5-3 cooldown), its skills (a skill's power by its charge,
 *  DB5-1), every charge × 10 / its Speed and the common cadence (SY-03); since the model « La Brute » (the operator's PB-1 « Construire ce modèle », decision A3
 *  of 13/11/2026, journal Passe CF3; the laboratory's BK5) no AP: each skill a role, its uses per duel by its level and a gap between two (AUTO_BRUTE,
 *  AUTO_ROLES), each rival a style (AUTO_STYLES), the gear's effects (AUTO_GEAR_FX). A rival's identity is its kit (its weapon, its skills, its order), its
 *  style and its sheet. Pure. */

// ------------------------------------------------------------------------------------------------------------------------------- the common tables

/** the common cadence, Ren's and the rivals': every charge × `charge` (the cooldowns with them, DB5-3), every power × `power` (a blow's weight), an enchaînement's
 *  gaps × `gap`, a ward's or a boost's length × `effect`. SY-03 « ×0,6 pour tous » (journal Passe SY2) was 0.6 / 0.6 / 1 / 1; the operator's RY-1 « ×3 plus lent :
 *  environ 40 coups par minute » and RY-2 « Étirés avec le reste » (journal Passe SL3) make every time of the duel three times SY-03's, the effects with it (the
 *  same actions under them), each blow heavier so that his durations hold (SL1-2, A3) */
export const AUTO_CADENCE = { charge: 1.8, power: 3.2, gap: 3, effect: 3 };
/** the blows' weights in this duel against the DB5 sheet's (journal Passe BE1, the operator's question of 13/11/2026, word for word « par contre comment cela se
 *  fait t-il que des competences peuvent infliger 300-400 degats quand les attaques simple et fortes font a peine 10-20 degats ? je pense que c'est cela qui fait
 *  que les match ne dure que 1min27 ... je pense qu'il faut corriger cela »): the skills made 80 % of Ren's damage in the pool (an Estoc 1 119 in a break against a
 *  light hit's 14), two Estocs a pool bout. The light attack ×1.75 (DB5-5's 1 % of a bar of 600 made 1.75 %) before the critical hit, the heavy blow ×1.5 until it left (journal Passe CC11), every
 *  skill ×0.55 (`AUTO_BRUTE.usePower` 0.66 for the model's 1.2) */
export const AUTO_WEIGHT = { light: 1.75, skills: 0.55 };
/** the light attack's base weight once a critical hit is part of it (the operator's phrase of 15/12/2026, briefs/combat-atb-pa.md § 4.4, journal Passe CC11): the critical hit makes the
 *  light attack irregular, never stronger on average, so its base weight is divided by the mean of the critical hit at Speed 10 (1 + 15 % × (2.5 − 1) = 1.225: the BE1 × 1.75 becomes
 *  about × 1.43), the skills' floor unchanged; the same table for every fighter */
export const CRIT_MEAN = 1 + AUTO_RULES.crit.perViv * 10 * (AUTO_RULES.crit.mul - 1);
/** the light attack (the operator's BN-1 « 1,25 s » and RC-1, journal Passes CC9 / CC10): its charge 1.25 s on the bar at Speed 10 (`charge`, real seconds: the rules' `lightCharge` is 1), its power
 *  6 (DB5-5) × AUTO_WEIGHT.light, each of its hits one blow to the gauge (RY-3); `before` the light attack of before the action points (1.2 s × the cadence × 1.35, 2.92 s at Speed 10): the value
 *  of its second is kept (autoLight rescales its power and its gauge by the cycle it really takes), `hits` the most hits one attack holds (RC-1: the first certain, each next one a chance by Speed) */
export const AUTO_LIGHT = { charge: 1.25, power: (POWER.light * AUTO_WEIGHT.light) / CRIT_MEAN, gauge: 1, hits: 3, before: 1.2 * AUTO_CADENCE.charge * 1.35 };
/** Ren's weapons' enchaînements (AC-02, « l'arme de Ren »): the hits of the light attack, each one's share of its power and gauge, the gap between them (s) */
export const AUTO_WEAPONS: Record<string, { hits: readonly number[]; gap: number }> = {
  // balanced again on the same rules for every fighter (SY-06, the test of AC-12, journal Passe SL1): the training sword and the imported blade heavier, the sabre's
  // three cuts lighter (0.55, 0.62 and 0.23 before; its +2 Speed and +3 Attack, the gear's, made it the best weapon against nearly every rival)
  // with the light attack heavier (AUTO_WEIGHT, journal Passe BE1) its hits weigh half of Ren's damage: the imported blade's 0.7 left it under the training sword
  // (its light attack 10 % slower), the sabre's 0.17 at 10 % of the bouts at AC-12's test; the blade 0.8, the sabre 0.47 (a little over the blade, it costs more)
  'training-sword': { hits: [0.85, 0.85], gap: 0.3 },
  'imported-blade': { hits: [0.8, 0.8], gap: 0.32 },
  'duelist-sabre': { hits: [0.47, 0.47, 0.47], gap: 0.22 },
  // the weapons of the harmful states strike as the imported blade does (EQ-2); the caravan's greatblade a little slower between its two blows (EQ-5)
  'viper-blade': { hits: [0.8, 0.8], gap: 0.32 },
  'serrated-cutlass': { hits: [0.8, 0.8], gap: 0.32 },
  'ember-sword': { hits: [0.8, 0.8], gap: 0.32 },
  'mirror-blade': { hits: [0.8, 0.8], gap: 0.32 },
  'hex-falchion': { hits: [0.8, 0.8], gap: 0.32 },
  'torpor-rapier': { hits: [0.8, 0.8], gap: 0.32 },
  'caravan-greatblade': { hits: [0.8, 0.8], gap: 0.34 },
};

/** one of Ren's skills on the timeline, at level 1 (the level raises its power or its effect's length by LEVEL_POWER and shortens its charge: skills.ts) */
export interface AutoSkillDef {
  family: AutoFamily;
  /** an offensive skill's power at level 1 against the Thrust's 120 by its charge time (DB5-1: « les autres au prorata de leur temps de charge ») × powerK */
  powerK?: number;
  /** what its power adds to the gauge (the skills more than the light: DB-5); a breaker (Tourbillon, Fracas) × 1.5 */
  gaugeK?: number;
  pierce?: boolean;
  hits?: readonly number[];
  gap?: number;
  /** a ward's or a boost's effect at level 1 */
  ward?: AutoEffect;
  boost?: AutoEffect;
  /** its charge times by level when they are not the catalogue's */
  charge?: readonly number[];
}
/** a skill's weight on the gauge, in blows of the default count (RY-3; the skills fill it more, DB-5), × its gaugeK (a breaker, a super). Eight of the twelve since the operator's « on devra avoir 2-3 ruptures par combat selon nos
 *  actions » (27/12/2026, A3, journal Passe JR3; two of fourteen before: a rival broke once a bout whatever the player did). `BREAKER` the most a skill weighs more (×1.5, and ×1.6 and ×2 for the Wild blow and the Northern
 *  Cleave, before): 11.2 blows, so that one blow never breaks an empty gauge at Endurance 10 by itself */
const GAUGE_SKILL = 8, BREAKER = 1.4;
/** the catalogue's skills (src/combat/skillbook.ts): today's six and the six of the version 2, and the heavy attack (a base attack of every fighter from SY-02 to journal Passe CC11, which replaced it by
 *  the critical hit: kept here for the pages that read the catalogue, never fought, never one of the four). Balanced to the test of AC-12 (the operator's « Équilibrer avec ce test : chaque adversaire a ses réponses, rien ne
 *  domine », journal Passes AC4 / LC1) */
export const AUTO_SKILLS: Record<string, AutoSkillDef> = {
  heavy: { family: 'offensive', powerK: 1.5 },
  t1: { family: 'offensive', hits: [0.5, 0.5], gap: 0.25 },
  t2: { family: 'offensive', pierce: true },
  // Tourbillon ×1.8 and the Thrust ×0.8 on the same rules (journal Passe SL1: the offensive kits fell to 2 to 21 % of the start kit's level)
  t3: { family: 'offensive', gaugeK: BREAKER, hits: [0.36, 0.36, 0.36], gap: 0.25, powerK: 1.8 },
  t4: { family: 'offensive', powerK: 0.8 },
  // the protections half as long (journal Passe BE1: with the damage on many light blows, the Iron skin at level 3 took the planner from 66 to 97 % in the bracket)
  d1: { family: 'defensive', ward: { dur: 4.5, dmg: 0.4, gauge: 0.3 } },
  s1: { family: 'support', boost: { dur: 12, dmg: 1.8, gauge: 2 } },
  // Sunder ×0.6 at AC-12's test under the model (journal Passe BL1: with the Thrust in an opening it was the best kit against nearly every rival, dominating the final)
  // Breach, Sunder before (the operator's SK-10 « Reçu », the sheet https://claude.ai/artifact/2KKiD7u2rzxtWc6NE9CfVX, journal Passe SK2): an opener weighs on the gauge as an ordinary skill (only a breaker weighs more; 2 before)
  // (journal Passe CC13, BN-6 « reprise des cinq faibles »: ×1.6 since the action points, T3 of briefs/combat-atb-pa.md measured it at AC-12's test in its slot: −27 / −28 / −15 points at ×0.6, +5 / +19 / +32 at ×1.6, the pack of the other
  // 2-point blows (Lunge +5 / +17 / +30); ×0.6 was the trim of journal Passe BL1, when an opener's opening of 4 s made it the best kit of the model)
  k_sunder: { family: 'offensive', powerK: 1.6 },
  k_feint: { family: 'offensive', pierce: true },
  k_iron: { family: 'defensive', ward: { dur: 5.6, dmg: 0.3, gauge: 0.15 } },
  k_parry: { family: 'defensive', ward: { dur: 6.5, dmg: 0.05, gauge: 0.5 } },
  k_cry: { family: 'support', boost: { dur: 7.5, dmg: 1.9, gauge: 1.5 } },
  k_focus: { family: 'support', boost: { dur: 13, dmg: 1.5, gauge: 4 } },
  // the rivals' signature attacks in Ren's hands (the operator's SK-8 « Ces nombres », the sheet https://claude.ai/artifact/2KKiD7u2rzxtWc6NE9CfVX, journal Passe SK2): their rival's numbers at level 1 (its charge, src/combat/skills.ts
  // SIGNATURE_CHARGE, and its weight on the gauge), the two ultimates ×1.2 and ×1.4 for the Thrust's parity at AC-12's test (88 / 66 / 51 and 88 / 69 / 48 % against
  // its 86 / 66 / 51); Orla's shoulder and Marek's Iron Fall at an ordinary weight on the gauge (SK-10: only a breaker weighs more)
  m_ironfall: { family: 'offensive', powerK: 1.2 }, m_smite: { family: 'offensive', powerK: 1.4 },
  m_wild: { family: 'offensive', gaugeK: BREAKER }, m_cleave: { family: 'offensive', gaugeK: BREAKER },
  m_riposte: { family: 'offensive' }, m_shoulder: { family: 'offensive' }, m_lunge: { family: 'offensive' },
  // the new skills taught by the town fighters (the operator's NC-1 « Adopter ces cinq, enseignées par les combattants de la ville », NC-3 to NC-7 « Ces nombres »,
  // the sheet https://claude.ai/artifact/FJdfCEs4igBxqgtVeQj5pV, journal Passe SK4): the Finishing Blow the Thrust's power by its charge (×0.8); Disarm ×1.5 (at ×0.7 the curious player who brought it lost a third of his titles,
  // journal Passe SK3); Sidestep a stance in the ward's slot taking nothing off, 6 s at level 1 (13.5 s, the Rampart's, took the reference's finals from 56 to 81 %);
  // Second Wind a support whose effect is its role's; Wrist Strike the Flash cut's charge at full power
  n_grace: { family: 'offensive', powerK: 0.8 }, n_disarm: { family: 'offensive', powerK: 1.5 },
  n_sidestep: { family: 'defensive', ward: { dur: 2, dmg: 1, gauge: 1 } }, n_wind: { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 } },
  n_wrist: { family: 'offensive', powerK: 1 },
  // the skills of journal Passe SK5 (the operator's NK-1 « Les neuf », NK-16 « Construire maintenant », his sheet https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF, read back sixteen of sixteen at the recommendation): the supports and the ward carry their role's own effect (the duel reads the role), the Last Stand the Finishing Blow's power
  q_dust: { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 } }, q_hex: { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 } }, q_palsy: { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 } },
  q_remedy: { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 } }, q_fury: { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 } }, q_rally: { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 } },
  q_flurry: { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 } }, q_thorns: { family: 'defensive', ward: { dur: 5, dmg: 0.6, gauge: 0.6 } }, q_last: { family: 'offensive', powerK: 0.8 },
  // the conditional skills (journal Passes SC1 / SC2, the operator's sheet https://claude.ai/artifact/6kVqu7s34ZK5JTTaAgwrHv): a light base power (×0.6) that their
  // moment multiplies (AUTO_RULES.when: with a base of ×1.2, pressing blindly did as well as waiting); the reprieve a support whose effect is its role's
  c_counter: { family: 'offensive', powerK: 0.6 }, c_topple: { family: 'offensive', powerK: 0.6 }, c_allin: { family: 'offensive', powerK: 0.6 }, c_burst: { family: 'offensive', powerK: 0.6 },
  c_chain: { family: 'offensive', powerK: 0.6 }, c_bash: { family: 'offensive', powerK: 0.6 }, c_first: { family: 'offensive', powerK: 0.6 }, c_brink: { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 } },
  // the five supers of journal Passes SU1 / SU2 (the operator's « je pense qu'il faudra ajouter d'autres super ( avec choregraphie genere ) », 13/12/2026, his sheet https://claude.ai/artifact/Pk33qpvmnjrHSKEefZ2E2U, SU-1 to SU-10;
  // SU-1 « A · Cinq rôles nouveaux, tous au rang « super » (le rang suit le rôle) », his note word for word « il faut que tu rentres plus en details car oui les super sont fait piur que ce soit des attaques
  // mi-fortes mais surtout des points de cassage pour preparer l'ultime lors que l'adversaire est brise »): a super is a mid-strong blow that weighs on the gauge (×1.3 on the gauge, between the Tourbillon's three blows and the Wild blow's 1.6) and breaks one thing more for a time (AUTO_RULES.supers): the armour (×1.3 power), the wind, the legs
  // (the blow cannot be dodged), the guard (the blow goes through it), the head (a freeze of 5.5 s, SU-7 « Construire à ces nombres (2,5 s) », his note « plutot 5-6 secondes »: a slow charge, a lighter blow, a long gap)
  b_rend: { family: 'offensive', powerK: 1.3, gaugeK: 1.3 }, b_wind: { family: 'offensive', gaugeK: 1.3 }, b_hobble: { family: 'offensive', gaugeK: 1.3 },
  b_crack: { family: 'offensive', gaugeK: 1.3, pierce: true }, b_daze: { family: 'offensive', powerK: 0.8, gaugeK: 1 },
};

// ------------------------------------------------------------------------------------------------------------------------------- the model « La Brute »

/** The model's numbers on the skills (the operator's PB-1 « Construire ce modèle », decision A3 of 13/11/2026, journal Passe CF3; the laboratory's BRUTE of BK5, briefs/combat-auto.md § 32.2):
 *  every skill's charge × (rare now, they come out faster), the exploits' × more (they hold in an opening); every offensive skill's power × (each heavier); a rival's skills' level at the
 *  pool, the bracket, the final. Their uses (PB-2), the gaps between two (PB-1) and the stock that gave them back (NK-20) are gone with the action points (the operator's PQ-16, journal
 *  Passe CC10): what limits a skill is its price (AUTO_PRICE) and the points a fighter earns. */
export const AUTO_BRUTE = {
  // the exploits ×0.36 since journal Passe BE1 (×0.4 in the model: with the opener's opening of 4 s, the Estoc still fits in it)
  // the finisher, an ultimate, charges as the exploits (NC-3: « la charge et le délai de l’Estoc »)
  charge: 0.6, roleCharge: { exploit: 0.6, finisher: 0.6 } as Partial<Record<AutoRole, number>>,
  // the model's 1.2 × AUTO_WEIGHT.skills (0.55), written out (1.2 × 0.55 is 0.6600000000000001 in floating point)
  usePower: 0.66,
  rivalLevel: [1, 2, 3] as readonly number[],
};
/** A skill's price in action points, written data of each skill (the operator's BN-2 « 2 / 3 / 4 » and BN-6, journal Passes CC9 / CC10; § 7.5 of briefs/combat-atb-pa.md: the tier is written, no
 *  rule reads a pause any more): a technique 2, a technique whose effect lasts (the old long pause: the hastes, the slows, the loads, Second Wind, Remedy, the Reprieve, Reckless Fury, the Rally)
 *  3, a super 3, an ultimate 4; Wrist Strike and the Feint a notch dearer (BN-6, 3), the Concussion too (4); the rivals' skills the same prices */
export const AUTO_PRICE: Readonly<Record<string, 2 | 3 | 4>> = {
  // Ren's start kit and the catalogue's first skills
  t1: 2, t2: 2, t3: 3, t4: 4, d1: 2, s1: 3,
  k_sunder: 2, k_feint: 3, k_iron: 2, k_parry: 2, k_cry: 3, k_focus: 3,
  // the rivals' signatures and their kits
  m_lunge: 2, m_tempo: 3, m_brace: 2, m_wild: 3, m_grit: 3, m_riposte: 2, m_gild: 3, m_shoulder: 2, m_smite: 4, m_aegis: 2, m_prayer: 3,
  m_ironfall: 4, m_bulwark: 2, m_resolve: 3, m_cleave: 3, m_roar: 3, m_hide: 2,
  // the skills of the town fighters (NC-3 to NC-7): the Finishing Blow an ultimate, Wrist Strike a notch dearer (BN-6)
  n_grace: 4, n_disarm: 2, n_sidestep: 2, n_wind: 3, n_wrist: 3,
  // the skills of journal Passe SK5
  q_dust: 2, q_hex: 2, q_palsy: 2, q_remedy: 3, q_thorns: 2, q_fury: 3, q_rally: 3, q_flurry: 2, q_last: 4,
  // the conditional skills (journal Passe SC2): techniques
  c_counter: 2, c_topple: 2, c_allin: 2, c_burst: 2, c_chain: 2, c_bash: 2, c_first: 2, c_brink: 3,
  // the five supers (journal Passe SU2): supers 3, the Concussion 4 (BN-6)
  b_rend: 3, b_wind: 3, b_hobble: 3, b_crack: 3, b_daze: 4,
  // the townsfolk's blows, one a weapon (journal Passe HB2): techniques
  v_sword: 2, v_dagger: 2, v_axe: 2, v_hammer: 2, v_mace: 2,
};
/** each skill's role, its gap's class and what it does besides (Ren's catalogue and the rivals' own; the laboratory's BRUTE_ROLES) */
export const AUTO_ROLES: Record<string, { role: AutoRole; undodge?: boolean; pierce?: boolean; pierceWard?: boolean; unparry?: boolean }> = {
  t1: { role: 'punish' }, t2: { role: 'pierce', pierceWard: true }, t3: { role: 'breaker', undodge: true }, t4: { role: 'exploit' },
  d1: { role: 'ward' }, s1: { role: 'haste' },
  k_sunder: { role: 'opener' }, k_feint: { role: 'interrupt', pierce: true }, k_iron: { role: 'ward' }, k_parry: { role: 'parry' },
  k_cry: { role: 'slow' }, k_focus: { role: 'load' },
  m_lunge: { role: 'punish' }, m_tempo: { role: 'haste' }, m_brace: { role: 'ward' },
  m_wild: { role: 'breaker' }, m_grit: { role: 'load' },
  m_riposte: { role: 'pierce', pierceWard: true }, m_gild: { role: 'load' },
  m_shoulder: { role: 'opener' },
  m_smite: { role: 'exploit' }, m_aegis: { role: 'ward' }, m_prayer: { role: 'load' },
  m_ironfall: { role: 'exploit' }, m_bulwark: { role: 'ward' }, m_resolve: { role: 'load' },
  m_cleave: { role: 'breaker', undodge: true }, m_roar: { role: 'slow' }, m_hide: { role: 'ward' },
  // the townsfolk's blows (the operator's « Une technique par arme », journal Passe HB2): every one a technique, so no cinematic
  v_sword: { role: 'pierce', pierceWard: true }, v_dagger: { role: 'punish' }, v_axe: { role: 'punish' }, v_hammer: { role: 'opener' }, v_mace: { role: 'opener' },
  // the new skills (NC-3 to NC-7): the Finishing Blow's long gap (the Thrust's), Disarm's medium one and no parry takes it, Sidestep's medium, Second Wind's long,
  // Wrist Strike's fast
  n_grace: { role: 'finisher' }, n_disarm: { role: 'strip', unparry: true }, n_sidestep: { role: 'evade' },
  n_wind: { role: 'recover' }, n_wrist: { role: 'sap' },
  // the skills of journal Passe SK5 (NK-11 « Cette répartition »: who teaches each; NK-12 « Une ultime, la cinématique de l’Estoc »: the Last Stand's rank follows its role; NK-15 « Ces conditions »: one condition a role)
  q_dust: { role: 'hex' }, q_hex: { role: 'hex' }, q_palsy: { role: 'hex' }, q_remedy: { role: 'mend' }, q_thorns: { role: 'thorns' },
  q_fury: { role: 'frenzy' }, q_rally: { role: 'rally' }, q_flurry: { role: 'flurry' }, q_last: { role: 'laststand' },
  // the conditional skills (journal Passe SC2): a role each, every one a technique (SK-1)
  c_counter: { role: 'counter' }, c_topple: { role: 'topple' }, c_allin: { role: 'allin' }, c_burst: { role: 'burst' },
  c_chain: { role: 'chain' }, c_bash: { role: 'bash' }, c_first: { role: 'first' }, c_brink: { role: 'reprieve' },
  b_rend: { role: 'rend' }, b_wind: { role: 'winded' }, b_hobble: { role: 'hobble', undodge: true }, b_crack: { role: 'crack', pierce: true }, b_daze: { role: 'daze' },
};
/** a skill's rank (the operator's SK-1 « Adopter ces trois étiquettes », the sheet https://claude.ai/artifact/2KKiD7u2rzxtWc6NE9CfVX, journal Passe SK2): its role decides it, without exception: an exploit an ultimate, a breaker a
 *  super, every other skill a technique (a ward and a support never strike: techniques). Its family (offensive, defensive, support) says what it does, its role when
 *  the automatic plays it; an ultimate plays its cinematic in the black void, a super in the arena (src/arena/cineRule.ts) */
export type SkillRank = 'technique' | 'super' | 'ultimate';
/** the roles that give a rank above a technique (SK-1: an exploit an ultimate, a breaker a super; the operator's NC-9 « Garder la règle », the sheet https://claude.ai/artifact/FJdfCEs4igBxqgtVeQj5pV, journal Passe SK4: the finisher an
 *  ultimate too, « « finir » donne une ultime, une défense ou un soutien reste une technique ») */
export const RANK_OF_ROLE: Partial<Record<AutoRole, SkillRank>> = { exploit: 'ultimate', finisher: 'ultimate', laststand: 'ultimate', breaker: 'super', rend: 'super', winded: 'super', hobble: 'super', crack: 'super', daze: 'super' };
export const rankOfRole = (role: AutoRole): SkillRank => RANK_OF_ROLE[role] ?? 'technique';
export const skillRank = (id: string): SkillRank => { const r = AUTO_ROLES[id]?.role; return r ? rankOfRole(r) : 'technique'; };
/** the four brought (SK-2 « Quatre places : une ultime au plus, une super au plus »): at most this many of a rank; two ultimates won 73 % of the planner's finals
 *  instead of 50, two supers took his pool bouts to 1 min 26 (journal Passe SK1) */
export const KIT_RANK_MAX: Partial<Record<SkillRank, number>> = { ultimate: 1, super: 1, technique: 4 };
/** the six places of the player's kit (the operator's KT-1 « B · Six places (4 + 2), R1 tenu ouvre les grosses (croix haut = super, bas = ultime) », the sheet
 *  https://claude.ai/artifact/XRy3c5RSDRYiwvqnrFezAi, journal Passes CC17 / CC18): four places of techniques (places 0 to 3: the keys 1 to 4, the D-pad), one of super (place 4:
 *  the key 5, R1 + up), one of ultimate (place 5: the key 6, R1 + down). SK-2 « une ultime au plus, une super au plus » is no longer a refusal to explain, it is the nature of the
 *  places: a place takes the rank it is for. A place may stay empty. The rivals keep their kits of four (« mêmes règles » is not « même taille de kit ») */
export const KIT_PLACES = 6;
export const PLACE_RANKS: readonly SkillRank[] = ['technique', 'technique', 'technique', 'technique', 'super', 'ultimate'];
/** the skills brought, by place: the techniques in the order given (the first four), then the super, then the ultimate; null where a place is empty. A kit of the older four places
 *  reads as it stood: its techniques in their order, its super and its ultimate on their own places (no migration of the save) */
export function kitPlaces(ids: readonly string[]): Array<string | null> {
  const out: Array<string | null> = Array(KIT_PLACES).fill(null), tech: string[] = [];
  for (const id of ids) {
    if (id === 'heavy') continue;
    const r = skillRank(id);
    if (r === 'technique') tech.push(id); else if (out[r === 'super' ? 4 : 5] === null) out[r === 'super' ? 4 : 5] = id;
  }
  tech.slice(0, 4).forEach((id, i) => { out[i] = id; });
  return out;
}
/** the place of a skill among those brought (-1: it holds none, or a fifth technique no place has) */
export const kitPlaceOf = (ids: readonly string[], id: string): number => kitPlaces(ids).indexOf(id);
/** the rank a set of skills holds too many of (null: the rule holds) */
export function kitRankFault(ids: readonly string[]): SkillRank | null {
  for (const [rank, max] of Object.entries(KIT_RANK_MAX) as [SkillRank, number][]) if (ids.filter((id) => skillRank(id) === rank).length > max) return rank;
  return null;
}

/** each rival's style under the same rules (PB-1; the laboratory's BRUTE_STYLES): its guard and dodge × (its kit's pieces: a shield, light leathers), its
 *  spending (`greedy`: a brawler's skill leaves as soon as its price is paid, else the patient plan), the conditions of its skills by id ('auto' its role's automatic); Cassius's brace parries */
export const AUTO_STYLES: Record<string, AutoStyle & { tactic: Record<string, AutoCond>; parry?: readonly string[]; inflict?: AutoInflict; resist?: Partial<Record<AutoStateId, number>> }> = {
  // the harmful states each carries on its weapon and resists (the operator's sheet https://claude.ai/artifact/DqsBjqLm1UQG4ChPC2EeRW, thirteen of thirteen at the recommendation, journal Passe GP4-2: GE-6 « Ces porteurs et ces résistances »): Vessa's two blades bleed and she resists nothing in
  // her light leathers, Tobin throws dust and half resists it, Cassius poisons his blade (and his Golden Riposte) and carries its antidote, Marek strikes with a hot iron
  // (and his Iron Fall) and does not fear his fire, Ilse (her Smite blinds) does not fear the light, Rhosk (his Northern Cleave bleeds) has his furs, Orla poses none and
  // her mail halves the bleeding; a generic fighter takes its rival's
  vessa: { dodge: 2, guard: 0.5, react: { dodge: 0.45 }, tactic: { m_tempo: 'ready', m_lunge: 'auto', m_brace: 'incoming' }, inflict: { state: 'bleed', chance: 0.02 } },
  tobin: { dodge: 0.8, guard: 0.4, greedy: true, react: { dodge: 0.15, guard: 0.1 }, tactic: { m_grit: 'follow', m_wild: 'ready' }, inflict: { state: 'blind', chance: 0.02 }, resist: { blind: 0.5 } },
  cassius: { dodge: 1.3, guard: 1.2, react: { parry: 0.3, guard: 0.2 }, parry: ['m_brace'], tactic: { m_brace: 'incoming', m_riposte: 'auto', m_gild: 'follow' }, inflict: { state: 'poison', chance: 0.03 }, resist: { poison: 1 } },
  orla: { dodge: 0.6, guard: 1, greedy: true, react: { parry: 0.3 }, tactic: { m_shoulder: 'ready', m_brace: 'incoming' }, resist: { bleed: 0.5 } },
  ilse: { dodge: 0.5, guard: 1.6, react: { guard: 0.5 }, tactic: { m_aegis: 'ready', m_smite: 'auto', m_prayer: 'follow' }, resist: { blind: 1 } },
  marek: { dodge: 0.3, guard: 1.3, react: { guard: 0.35 }, tactic: { m_resolve: 'follow', m_ironfall: 'auto', m_bulwark: 'incoming' }, inflict: { state: 'burn', chance: 0.03, on: 'any' }, resist: { burn: 1 } },
  rhosk: { dodge: 0.3, guard: 0.8, greedy: true, react: { guard: 0.2 }, tactic: { m_hide: 'gauge', m_roar: 'ready', m_cleave: 'ready' }, resist: { bleed: 1 } },
};
/** each rival's three plans (the operator's GP-15 « Les rivaux s’adaptent, la rumeur le dit », 15/11/2026, journal Passe GP2): the conditions of its skills, the
 *  first its plan of the pool (AUTO_STYLES' tactic), each next one taken at the cut (day 6) and after each defeat against Ren, in this order, the first again after
 *  the third (src/simulation/v2scout.ts shiftPlan); its kit, its pieces and its heavy blow never change (« proposé », on the sheet of chantier 2) */
export const AUTO_PLANS: Record<string, ReadonlyArray<Readonly<Record<string, AutoCond>>>> = {
  vessa: [AUTO_STYLES.vessa.tactic, { m_tempo: 'start', m_lunge: 'auto', m_brace: 'auto' }, { m_tempo: 'auto', m_lunge: 'incoming', m_brace: 'gauge' }],
  tobin: [AUTO_STYLES.tobin.tactic, { m_grit: 'finish', m_wild: 'start' }, { m_grit: 'finish', m_wild: 'incoming' }],
  cassius: [AUTO_STYLES.cassius.tactic, { m_brace: 'gauge', m_riposte: 'warded', m_gild: 'auto' }, { m_brace: 'ready', m_riposte: 'auto', m_gild: 'finish' }],
  orla: [AUTO_STYLES.orla.tactic, { m_shoulder: 'start', m_brace: 'auto' }, { m_shoulder: 'start', m_brace: 'ready' }],
  ilse: [AUTO_STYLES.ilse.tactic, { m_aegis: 'gauge', m_smite: 'auto', m_prayer: 'finish' }, { m_aegis: 'auto', m_smite: 'auto', m_prayer: 'auto' }],
  marek: [AUTO_STYLES.marek.tactic, { m_resolve: 'finish', m_ironfall: 'auto', m_bulwark: 'incoming' }, { m_resolve: 'auto', m_ironfall: 'auto', m_bulwark: 'gauge' }],
  rhosk: [AUTO_STYLES.rhosk.tactic, { m_hide: 'auto', m_roar: 'incoming', m_cleave: 'auto' }, { m_hide: 'ready', m_roar: 'hurt', m_cleave: 'start' }],
};
/** a rival's plan by its index (GP-15; a kit without plans, or an index out of its table: its plan of the pool) */
export function autoPlanOf(kitOf: string, plan = 0): Readonly<Record<string, AutoCond>> {
  const P = AUTO_PLANS[kitOf];
  return P?.[((plan % P.length) + P.length) % P.length] ?? AUTO_STYLES[kitOf]?.tactic ?? {};
}

/** The families of pieces that carry or keep off a harmful state (the operator's sheet https://claude.ai/artifact/DqsBjqLm1UQG4ChPC2EeRW, thirteen of thirteen at the recommendation, journal Passe GP4-2: GE-4 « Ces familles, avec une contrepartie », GE-7 « Ces sept familles », GE-12 « Ainsi »):
 *  workstream 5 (the gold and the gear, GP-17 to GP-19) made them pieces, with their names, prices, shops and counterparts (the sheet https://claude.ai/artifact/Eg4nNbYLtAaCfngnEKZLGs, EQ-2 and EQ-3, journal Passe GP5-2):
 *  `AUTO_GEAR_FX` takes a family's `inflict` or `resist` for each piece of src/simulation/gear.ts that carries one. A weapon's state goes on each hit of its light attack and on its heavy blow, its chance per hit; an armour
 *  halves the chance of being afflicted, an accessory keeps the state off. */
export type StateWeaponFamily = 'venom' | 'ember' | 'glare' | 'serrated' | 'hex' | 'numb';
export type StateArmourFamily = 'leather' | 'padded' | 'mail';
export type StateCharmFamily = 'bezoar' | 'salamander' | 'hood' | 'tourniquet';
/** the chances since the operator's ET-2 « A · Même présence qu’aujourd’hui, par des poses rares et longues » (journal Passe CC26): 12, 8, 15, 12, 40 and 40 % before, on lengths half as long; the paralysis and the bleeding
 *  lower still with the weapons' revision (L3-9: the rapier outdid every weapon at every stage) */
export const STATE_WEAPON_FAMILIES: Record<StateWeaponFamily, AutoInflict> = {
  /** envenimée: the poison, 7 % a hit (stopped by a guard) */
  venom: { state: 'poison', chance: 0.07 },
  /** ardente: the burn, 3 % a hit, a guarded hit too */
  ember: { state: 'burn', chance: 0.03, on: 'any' },
  /** éblouissante: the blindness, 7 % a hit */
  glare: { state: 'blind', chance: 0.07 },
  /** dentelée: the bleeding, 6 % a hit */
  serrated: { state: 'bleed', chance: 0.06 },
  /** maudite (the short sheet's GC-1 « L’adopter », journal Passe GP4-2): the curse, 18 % a hit, the target's Attack −25 % for 20 s (no cumulation: a new one renews the length) */
  hex: { state: 'curse', chance: 0.18 },
  /** engourdissante (GC-3 « L’adopter »): the paralysis, 10 % a hit, 30 % of the target's actions freeze 1.5 s for 20 s */
  numb: { state: 'paralysis', chance: 0.1 },
};
/** a weapon of a family against the plain piece of its price: Attack points (GE-4's counterpart; doubled as every piece's, AC-11) */
export const STATE_WEAPON_COUNTERPART = -2;
export const STATE_ARMOUR_FAMILIES: Record<StateArmourFamily, Partial<Record<AutoStateId, number>>> = {
  /** cuir: the poison's chance halved */
  leather: { poison: 0.5 },
  /** matelassé: the burn's */
  padded: { burn: 0.5 },
  /** maille: the bleeding's (no armour keeps off the blindness: no helmet slot) */
  mail: { bleed: 0.5 },
};
export const STATE_CHARM_FAMILIES: Record<StateCharmFamily, Partial<Record<AutoStateId, number>>> = {
  bezoar: { poison: 1 }, salamander: { burn: 1 }, hood: { blind: 1 }, tourniquet: { bleed: 1 },
};
/** the gear's effects on top of its points (PB-1, the laboratory's GEAR_FX, briefs/combat-auto.md § 31.4), each with its counterpart; the catalogue of the operator's chantier 5
 *  (GP-18, journal Passe GP5-2) adds the weapons of the families, the armours' and the charms' protections and the pieces of the end of the tournament */
export const AUTO_GEAR_FX: Record<string, AutoGearFx> = {
  // the sabre's last cut goes through the guard; its cuts fill the gauge less
  'duelist-sabre': { lastPierce: true, gauge: 0.7 },
  // the imported blade's blows fill the gauge more (×1.1); its light attack charges longer
  'imported-blade': { gauge: 1.1, lightCharge: 1.1 },
  // the weapons of the harmful states (EQ-2): the imported blade, its blows and its effects, with their family's state (and less 2 Attack in the gear's points, GE-4's counterpart)
  'viper-blade': { gauge: 1.1, lightCharge: 1.1, inflict: { ...STATE_WEAPON_FAMILIES.venom } },
  'serrated-cutlass': { gauge: 1.1, lightCharge: 1.1, inflict: { ...STATE_WEAPON_FAMILIES.serrated } },
  'ember-sword': { gauge: 1.1, lightCharge: 1.1, inflict: { ...STATE_WEAPON_FAMILIES.ember } },
  'mirror-blade': { gauge: 1.1, lightCharge: 1.1, inflict: { ...STATE_WEAPON_FAMILIES.glare } },
  'hex-falchion': { gauge: 1.1, lightCharge: 1.1, inflict: { ...STATE_WEAPON_FAMILIES.hex } },
  'torpor-rapier': { gauge: 1.1, lightCharge: 1.1, inflict: { ...STATE_WEAPON_FAMILIES.numb } },
  // the caravan's greatblade (EQ-5, a piece of the end of the tournament): the blade's effects, its light attack charging a little longer still
  'caravan-greatblade': { gauge: 1.1, lightCharge: 1.15 },
  // the padded jack: a guarded blow fills one's gauge half as much as the rule says (×1 against DB9's ×2 before; ×0.25 against BL1-9's ×0.5)
  // (EQ-3: and the burn's chance halved)
  'padded-jack': { guardGauge: 0.25, resist: { ...STATE_ARMOUR_FAMILIES.padded } },
  // the mail: the light blows' damage −20 %; the dodge halved
  // (EQ-3: and the bleeding's chance halved, the hauberk's too)
  'mail-shirt': { lightTaken: 0.8, dodge: 0.5, resist: { ...STATE_ARMOUR_FAMILIES.mail } },
  'knight-hauberk': { lightTaken: 0.8, dodge: 0.5, resist: { ...STATE_ARMOUR_FAMILIES.mail } },
  // the tournament plate (EQ-5): the mail's way, harder to hurt by light blows and harder still to dodge in
  'tournament-plate': { lightTaken: 0.7, dodge: 0.4, resist: { ...STATE_ARMOUR_FAMILIES.mail } },
  // the dock leathers: the dodge ×1.3; the guard ×0.85
  // (EQ-3: and the poison's chance halved)
  'dock-leathers': { dodge: 1.3, guardChance: 0.85, resist: { ...STATE_ARMOUR_FAMILIES.leather } },
  // the iron ring: one's break shorter (−25 %: EQ-4, with its Endurance 3 for 32 coins)
  'iron-ring': { stun: 0.75 },
  // the master's sash (EQ-5): the first charge at once; the champion's laurel: one's break 15 % shorter (its gaps a tenth shorter went with the cooldowns, journal Passe CC13)
  'masters-sash': { firstFast: true },
  'champion-laurel': { stun: 0.85 },
  // the four charms that keep a state off (EQ-3)
  'bezoar-stone': { resist: { ...STATE_CHARM_FAMILIES.bezoar } },
  'salamander-charm': { resist: { ...STATE_CHARM_FAMILIES.salamander } },
  'wayfarer-hood': { resist: { ...STATE_CHARM_FAMILIES.hood } },
  'field-tourniquet': { resist: { ...STATE_CHARM_FAMILIES.tourniquet } },
  // the swift boots: the first charge of the duel at once
  'swift-boots': { firstFast: true },
};
/** the Speed points of the pieces Ren wears count this share in the duel (PB-1's model, the laboratory's vivK: CF1's « la Vivacité des pièces à moitié »;
 *  at full Speed the sabre and the boots were the best piece of their slot against nearly every rival) */
export const AUTO_PIECE_VIV = 0.5;

/** the effects of the pieces worn, merged in their order (the weapon, the armour, the accessories): a number multiplied, a flag set; the workshop of journal Passe
 *  GP4-1: a harmful state the first piece's that carries one (the weapon), each state's resistance the highest worn */
export function autoGearFx(pieces: readonly (string | null | undefined)[]): AutoGearFx {
  const out: Record<string, unknown> = {};
  for (const id of pieces) {
    const e = id ? AUTO_GEAR_FX[id] : undefined;
    if (!e) continue;
    for (const [k, v] of Object.entries(e)) {
      if (k === 'resist') { const r = (out.resist ??= {}) as Record<string, number>; for (const [st, x] of Object.entries(v as Record<string, number>)) r[st] = Math.max(r[st] ?? 0, x); }
      else if (k === 'inflict') out.inflict ??= v;
      else out[k] = typeof v === 'number' && typeof out[k] === 'number' ? (out[k] as number) * v : v;
    }
  }
  return out as AutoGearFx;
}
/** the harmful state a skill carries, by its id: the four rivals' signatures (the operator's sheet https://claude.ai/artifact/DqsBjqLm1UQG4ChPC2EeRW, thirteen of thirteen at the recommendation, journal Passe GP4-2: GE-5 « Ces quatre signatures »), each time it lands; the rival plays it, and Ren
 *  once he has learnt it (SK-7). Iron Fall burns half as long again, Smite blinds half as long again, the Northern Cleave puts a dose of bleeding (measured at two, it was
 *  the one good answer in three cases, journal Passe GP4-1), the Golden Riposte two doses of poison */
export const AUTO_SKILL_STATES: Record<string, AutoInflict> = {
  // (one landing in two since ET-2, journal Passe CC26: the state lasts its own length, 15 or 20 s, where it lasted 9 to 10 s at every landing)
  m_ironfall: { state: 'burn', chance: 0.5, on: 'any' },
  m_smite: { state: 'blind', chance: 0.5 },
  m_cleave: { state: 'bleed', chance: 0.5 },
  m_riposte: { state: 'poison', chance: 0.5, dose: 2 },
  // the hexes of journal Passe SK5 (NK-2, NK-3 and NK-4, each « L’adopter avec ces nombres »): a state put on the opponent by the skill alone (no blow); shortened by the operator's
  // NK-21 « Raccourcir les durées pour que rien ne couvre plus de 60 % du duel (valeurs mesurées à la construction) » (journal Passe SK6): under the stock of uses of NK-20 the Hex at 28 s weighed on the opponent 95 % of the duel, the Numbing Touch at 17.6 s 81 %; all three now last
  // 12 s (the Powder as it was), 54 to 56 % of the duel. At 12 s and the strength first adopted the Hex and the Numbing Touch answered little on AC-12's test (53 / 32 / 23 and 68 / 46 / 33);
  // put to him apart, he raised it, NK-23 « Monter la force : Maléfice −75 %, Toucher 60 % » (journal Passe SK7: the curse × 3 the state's own strength, the paralysis × 2; 78 / 60 / 54 and
  // 76 / 56 / 49); then the Hex alone raised again at lot L3 of the consolidated combat, the operator's L3-5 « −100 % et 14 s » (journal Passe CC14: the curse × 4, the Attack −100 %, and 1.75 × 8 = 14 s;
  // T3 of the action points had found it 24 / 38 / 46 points under an empty place at −75 % and 12 s, +3 / +7 / +13 at −100 % and 14 s; it changes NK-21's 12 s and NK-23's −75 % for the Hex only)
  // since ET-3 « A · 15 s au moins pour les sorts, force recalée à la construction » (journal Passe CC26; it changes NK-21's 12 s and L3-5's 14 s): 15 s each, the Powder's strength kept, the Hex −95 % and the Touch 52 %,
  // measured to answer as much as before (T3: +2 / +10 / +4 against +1 / +5 / +6, and +2 / +11 / +19 against +4 / +14 / +14 points), 45, 57 and 60 % of the duel
  q_dust: { state: 'blind', chance: 1, mul: 1.4 }, q_hex: { state: 'curse', chance: 1, dur: 0.75, mul: 3.8 }, q_palsy: { state: 'paralysis', chance: 1, dur: 0.75, mul: 1.75 },
};

/** the states a fighter puts on its opponent, each with where it comes from ('weapon' its light attack and heavy blow, else a skill's id), in the order weapon then skills */
export function autoStatesOf(f: Pick<AutoFighter, 'skills' | 'gfx'>): Array<{ state: AutoStateId; from: string }> {
  const out: Array<{ state: AutoStateId; from: string }> = [];
  if (f.gfx?.inflict) out.push({ state: f.gfx.inflict.state, from: 'weapon' });
  for (const s of f.skills) if (s.inflict) out.push({ state: s.inflict.state, from: s.id });
  return out;
}
/** what a rival's kit and style put on its opponent and resist (its weapon's state, its skills' that carry one, its resistances), from the data alone (the scouting reads it:
 *  GE-8); a generic fighter fights with its rival's */
export function autoKitStates(kitOf: string): { poses: Array<{ state: AutoStateId; from: string }>; resists: Array<{ state: AutoStateId; k: number }> } {
  const k = AUTO_FOES[kitOf] ? kitOf : 'marek', S = AUTO_STYLES[k];
  const poses = [...(S?.inflict ? [{ state: S.inflict.state, from: 'weapon' }] : []), ...AUTO_FOES[k].skills.filter((x) => AUTO_SKILL_STATES[x.id]).map((x) => ({ state: AUTO_SKILL_STATES[x.id].state, from: x.id }))];
  return { poses, resists: (Object.entries(S?.resist ?? {}) as Array<[AutoStateId, number]>).filter(([, v]) => v > 0).map(([state, v]) => ({ state, k: v })) };
}
/** a fighter's resistances (its pieces', a rival's own), the states it resists and how much (0 to 1) */
export const autoResistsOf = (f: Pick<AutoFighter, 'gfx'>): Array<{ state: AutoStateId; k: number }> => (Object.entries(f.gfx?.resist ?? {}) as Array<[AutoStateId, number]>).filter(([, k]) => k > 0).map(([state, k]) => ({ state, k }));

/** a skill under the model (PB-1): its role, its price in action points (AUTO_PRICE), its power and charge; a parry's ward (a 3 s window that takes a big blow); a support's effect
 *  its role's (the haste, the slow, the load) */
export function autoBrute(a: AutoAction, o: { parry?: boolean } = {}): AutoAction {
  const R = AUTO_ROLES[a.id];
  if (!R) throw new Error(`no role for the skill "${a.id}"`);
  const role: AutoRole = o.parry ? 'parry' : R.role, B = AUTO_BRUTE, U = AUTO_RULES, price = AUTO_PRICE[a.id];
  if (price === undefined) throw new Error(`no price for the skill "${a.id}"`);
  const b: AutoAction = { ...a, role, price };
  if (R.undodge) b.undodge = true;
  if (R.pierce) b.pierce = true;
  if (R.pierceWard) b.pierceWard = true;
  if (R.unparry) b.unparry = true;
  if (AUTO_SKILL_STATES[a.id] && ((!a.ward && !a.boost) || role === 'hex')) b.inflict = AUTO_SKILL_STATES[a.id];
  if (b.power) b.power *= B.usePower;
  b.charge = a.charge * B.charge * (B.roleCharge[role] ?? 1);
  if (role === 'parry') b.ward = { ...(a.ward ?? { gauge: 0.5 }), dur: U.parry.dur, dmg: 0.05 };
  // what the arena and the pages say of a support (the duel reads its role): the haste and the slow on the charges, the load on the next offensive action
  if (role === 'haste') b.boost = { dur: U.haste.dur, dmg: 1, gauge: 1 };
  else if (role === 'slow') b.boost = { dur: U.slow.dur, dmg: 1, gauge: 1 };
  else if (role === 'load') b.boost = { dur: U.load.dur, dmg: U.load.dmg, gauge: U.load.gauge };
  else if (role === 'frenzy') b.boost = { dur: U.frenzy.dur, dmg: U.frenzy.dealt, gauge: 1 };
  else if (role === 'flurry') b.boost = { dur: U.flurry.dur, dmg: 1, gauge: 1 };
  else if (role === 'rally') b.boost = { dur: U.rally.haste, dmg: 1, gauge: 1 };
  else if (role === 'hex' || role === 'mend' || role === 'reprieve') b.boost = { dur: 0, dmg: 1, gauge: 1 };
  return b;
}
/** how long a skill's effect lasts (s): its ward, its boost's length, the state a hex puts (the state's own length times the skill's), the sap's wait; 0 for a blow or an instant */
export function autoEffectLen(a: AutoAction): number {
  const U = AUTO_RULES;
  if (a.ward) return a.ward.dur;
  switch (a.role) {
    case 'haste': return U.haste.dur;
    case 'slow': return U.slow.dur;
    case 'load': return U.load.dur;
    case 'frenzy': return U.frenzy.dur;
    case 'flurry': return U.flurry.dur;
    case 'rally': return U.rally.haste;
    case 'sap': return U.sap.delay;
    case 'hex': return a.inflict ? U.states[a.inflict.state].dur * (a.inflict.dur ?? 1) : 0;
    default: return 0;
  }
}

/** a skill's charge time at a level, before the cadence (the catalogue's unless the duel gives its own) */
export function autoCharge(id: string, level: number): number {
  const d = AUTO_SKILLS[id], t = d?.charge ?? SKILLS[id]?.charge;
  if (!t) throw new Error(`no skill "${id}" in the catalogue`);
  return t[clampLevel(level) - 1];
}
/** an offensive skill's power at a level, before the cadence (the Thrust's 120 at level 1, the others by their charge time, × powerK, × the level's power) */
export function autoPower(id: string, level: number): number {
  return POWER.thrust * (autoCharge(id, 1) / autoCharge('t4', 1)) * (AUTO_SKILLS[id].powerK ?? 1) * LEVEL_POWER[clampLevel(level) - 1];
}

/** one of Ren's skills as an action, at its level and the cadence, under the model (autoBrute); `effect`
 *  his gear's share on a ward's length (the fervour charm) */
export function autoSkill(id: string, level: number, effect = 1): AutoAction {
  const d = AUTO_SKILLS[id];
  if (!d) throw new Error(`no skill "${id}" in the catalogue`);
  const lv = clampLevel(level), k = LEVEL_POWER[lv - 1], C = AUTO_CADENCE, c = C.charge;
  const a: AutoAction = { id, kind: 'skill', family: d.family, charge: autoCharge(id, lv) * c };
  const eff = (e: AutoEffect): AutoEffect => ({ dur: +(e.dur * k * effect * C.effect).toFixed(2), dmg: e.dmg, gauge: e.gauge });
  if (d.ward) a.ward = eff(d.ward);
  else if (d.boost) a.boost = eff(d.boost);
  else {
    a.power = autoPower(id, lv) * C.power; a.gauge = GAUGE_SKILL * (d.gaugeK ?? 1);
    if (d.pierce) a.pierce = true;
    if (d.hits) { a.hits = d.hits; a.gap = (d.gap ?? 0.3) * C.gap; }
  }
  return autoBrute(a);
}
/** the expected number of hits of a light attack for a fighter of this Speed (RC-1: the first certain, each next one `chain.perViv` × Speed likely, at most `chain.pmax`, up to `AUTO_LIGHT.hits`) */
export function autoLightHits(viv: number, R: Pick<typeof AUTO_RULES, 'chain'> = AUTO_RULES): number {
  const p = Math.min(R.chain.pmax, R.chain.perViv * viv); let e = 1, q = 1;
  for (let n = 1; n < AUTO_LIGHT.hits; n++) { q *= p; e += q; }
  return e;
}
/** a light attack with a weapon's gap, at the cadence, for a fighter of Speed `viv` (RC-1, journal Passe CC10): its charge 1.25 s at Speed 10 (BN-1) and up to three hits (the weapon's own count
 *  is gone: the chain draws how many leave); its power and its gauge rescaled so that a second of it is worth what it was (the cycle it takes against the cycle of before, § 4.2 ter: the factor
 *  of the bench's `prepare`), each hit of the weapon's total shared by the expected number of hits */
export function autoLight(weapon?: string | null, id = 'light', w = AUTO_WEAPONS[weapon ?? ''] ?? AUTO_WEAPONS['training-sword'], viv = 10): AutoAction {
  const C = AUTO_CADENCE, n0 = w.hits.length, sum0 = w.hits.reduce((a, b) => a + b, 0), gap = w.gap * C.gap, e = autoLightHits(viv);
  const cyc0 = AUTO_LIGHT.before + (n0 - 1) * gap, cyc1 = AUTO_LIGHT.charge + (e - 1) * gap, W = cyc1 / cyc0;
  return { id, kind: 'light', charge: AUTO_LIGHT.charge, power: AUTO_LIGHT.power * C.power * W, gauge: AUTO_LIGHT.gauge * W * (n0 / e), hits: Array.from({ length: AUTO_LIGHT.hits }, () => sum0 / e), gap };
}

/** a fighter's order when its player has set none (AC-09): the wards and the boosts first (their own conditions decide when they hold), then the offensive
 *  skills from the strongest, as a player who knows the duel would set them; a rival's order (SY-01) */
export function autoDefaultOrder(loadout: readonly string[], levels: Record<string, number>): string[] {
  const fam = (id: string) => AUTO_SKILLS[id]?.family;
  const off = loadout.filter((id) => fam(id) === 'offensive').map((id, i) => ({ id, i, p: autoPower(id, levels[id] ?? 1) })).sort((a, b) => b.p - a.p || a.i - b.i).map((x) => x.id);
  return [...loadout.filter((id) => fam(id) === 'defensive'), ...loadout.filter((id) => fam(id) === 'support'), ...off];
}

/** a plan of combat (PB-1, lot 2 of « La Brute », briefs/combat-auto.md § 33.5: « un plan par rival »): the order of the four and a condition per skill */
export interface AutoPlan { order?: readonly string[]; tactic?: Readonly<Record<string, string>> }
/** the kit: the four brought, the levels, the order of the four (`order`: the skills page's, the order of the pad's cross). `tactic`, `mode` and `plans` (the player's plan, mode and plans
 *  kept for a rival) are what an older save may still hold: the player's hand alone plays since journal Passe CC11, they are ignored (`autoKitFor`) */
export interface AutoKit { loadout: readonly string[]; levels: Record<string, number>; order?: readonly string[]; tactic?: Readonly<Record<string, string>>; mode?: 'manual'; plans?: Readonly<Record<string, AutoPlan>> }
/** the kit a bout plays: the loadout, the levels and the order of the four; the plan, the mode and the plans kept for a rival of an older save are ignored (the operator's PQ-9, journal Passe
 *  CC11: the hand alone, no plan of the player's; `foe` stays for the callers' sake) */
export function autoKitFor<K extends AutoKit>(kit: K, _foe?: string | null): K {
  const { tactic: _t, mode: _m, plans: _p, ...rest } = kit;
  return rest as K;
}
/** the order the automatic follows (AC-09): the player's (kit.order, set on the match sheet), a skill brought since taking their place after the others; else
 *  its own (autoDefaultOrder); never the heavy attack, a base attack since SY-02 */
export function autoOrderOf(kit: AutoKit): string[] {
  const loadout = kit.loadout.filter((id) => id !== 'heavy');
  const order = kit.order?.length ? kit.order.filter((id) => loadout.includes(id)) : autoDefaultOrder(loadout, kit.levels);
  for (const id of loadout) if (!order.includes(id)) order.push(id);
  return order;
}
/** Ren as a fighter: his stats (for the bout: his gear, his training, his vigour), his skills in his order, his weapon; what a state adds on top (the injury's share of his health, the night's tampering, his gear's share on a ward's length); the pieces he wears
 *  (`gear`: their effects, AUTO_GEAR_FX) and their Speed points (`pieceViv`: counted at AUTO_PIECE_VIV in the duel) */
export function autoRen(stats: FighterStats, kit: AutoKit, o: { weapon?: string | null; hpShare?: number; taken?: number; effect?: number; brain?: AutoBrain; gear?: readonly (string | null | undefined)[]; pieceViv?: number } = {}): AutoFighter {
  const order = autoOrderOf(kit), viv = o.pieceViv ? stats.viv - (1 - AUTO_PIECE_VIV) * o.pieceViv : stats.viv;
  return {
    id: 'ren', side: 'ren', hp: stats.hp * (o.hpShare ?? 1), atk: stats.atk, def: stats.def, end: stats.end, viv, tempo: 10,
    taken: o.taken ?? 1, light: autoLight(o.weapon, 'light', undefined, viv),
    skills: order.map((id) => autoSkill(id, kit.levels[id] ?? 1, o.effect ?? 1)), brain: o.brain ?? 'player',
    ...(o.gear ? { gfx: autoGearFx(o.gear) } : {}),
  };
}
/** the weapon a fighter of the player's duel wears, read back from what the duel itself plays: its light attack's gap and the state it carries (AUTO_WEAPONS, AUTO_GEAR_FX), which no two
 *  weapons share (tests/hero-blades.test.mjs). What the arena shows in Ren's hand is then the weapon of the duel it plays, whatever duel it is - a bout, a challenge, a thief caught, the
 *  training, a rehearsal watched again - and nothing is added to the state, to a kept rehearsal nor to a fingerprint (journal Passe PR12). Null: a light attack that is no weapon's of the catalogue */
export function wornWeapon(f: Pick<AutoFighter, 'light' | 'gfx'>): string | null {
  return Object.keys(AUTO_WEAPONS).find((id) => Math.abs(AUTO_WEAPONS[id].gap * AUTO_CADENCE.gap - (f.light.gap ?? 0)) < 1e-9 && AUTO_GEAR_FX[id]?.inflict?.state === f.gfx?.inflict?.state) ?? null;
}
/** the conditions a skill of each family may carry in a tactic (SY-08: the page offers these, the automatic's first) */
export const AUTO_CONDS_OF: Record<AutoFamily, readonly AutoCond[]> = {
  defensive: ['auto', 'ready', 'incoming', 'gauge', 'hurt', 'never'],
  support: ['auto', 'ready', 'follow', 'broken', 'finish', 'hurt', 'never'],
  offensive: ['auto', 'ready', 'broken', 'incoming', 'finish', 'hurt', 'never'],
};
/** the conditions a skill's line may take by its role (PB-1 « une condition par compétence parmi celles de son rôle », briefs/combat-auto.md § 32.2: the
 *  laboratory's CONDS_BY_ROLE, tools/auto-final/brute.mjs, as its plans were measured): what the plan's page offers since lot 2 of « La Brute », the
 *  automatic's first; « dans une faille » (`open`) and « au début » (`start`) among them */
export const AUTO_CONDS_BY_ROLE: Record<AutoRole, readonly AutoCond[]> = {
  exploit: ['auto', 'ready', 'open', 'incoming', 'broken', 'finish'],
  punish: ['auto', 'ready', 'incoming', 'open', 'finish', 'never'],
  pierce: ['auto', 'warded', 'open', 'incoming', 'finish'],
  breaker: ['auto', 'open', 'foeGauge', 'incoming', 'start'],
  opener: ['auto', 'ready', 'follow', 'foeGauge', 'start'],
  interrupt: ['auto', 'ready', 'open', 'never'],
  ward: ['auto', 'incoming', 'gauge', 'ready', 'never'],
  parry: ['auto', 'ready', 'gauge', 'never'],
  haste: ['auto', 'start', 'follow', 'broken', 'hurt'],
  slow: ['auto', 'start', 'incoming', 'hurt', 'never'],
  load: ['auto', 'ready', 'broken', 'open', 'finish'],
  // the new skills' roles (NC-3 to NC-7), measured with these in journal Passe SK3
  finisher: ['auto', 'ready', 'finish', 'open', 'broken', 'incoming'],
  strip: ['auto', 'warded', 'ready', 'incoming', 'never'],
  evade: ['auto', 'incoming', 'ready', 'never'],
  recover: ['auto', 'gauge', 'hurt', 'never'],
  sap: ['auto', 'ready', 'start', 'open', 'never'],
  // the roles of journal Passe SK5 (NK-15 « Ces conditions »: the automatic's condition and the plan's choices for each)
  hex: ['auto', 'ready', 'start', 'incoming', 'never'], mend: ['auto', 'hurt', 'ready', 'never'], thorns: ['auto', 'incoming', 'gauge', 'ready', 'never'],
  frenzy: ['auto', 'start', 'finish', 'hurt', 'ready', 'never'], rally: ['auto', 'ready', 'broken', 'open', 'never'], flurry: ['auto', 'ready', 'start', 'broken', 'never'],
  laststand: ['auto', 'hurt', 'finish', 'open', 'broken', 'ready'],
  // the conditional skills (journal Passe SC2): 'auto' waits for their moment; the others as any skill's
  counter: ['auto', 'ready', 'finish', 'never'], topple: ['auto', 'ready', 'foeGauge', 'finish', 'never'], allin: ['auto', 'ready', 'finish', 'never'], burst: ['auto', 'ready', 'finish', 'never'],
  chain: ['auto', 'ready', 'finish', 'never'], bash: ['auto', 'ready', 'finish', 'never'], first: ['auto', 'ready', 'start', 'never'], reprieve: ['auto', 'hurt', 'ready', 'never'],
  // the supers of journal Passes SU1 / SU2, as measured: the automatic's first, then as soon as ready, in an opening, at the start
  rend: ['auto', 'ready', 'open', 'start'], winded: ['auto', 'ready', 'open', 'start'], hobble: ['auto', 'ready', 'open', 'start'], crack: ['auto', 'ready', 'open', 'start'], daze: ['auto', 'ready', 'open', 'start'],
};
/** the conditions the plan's page offers for a skill: its role's (a skill without one: its family's) */
export function autoCondsFor(id: string): readonly AutoCond[] {
  const role = AUTO_ROLES[id]?.role, fam = AUTO_SKILLS[id]?.family;
  return role ? AUTO_CONDS_BY_ROLE[role] : fam ? AUTO_CONDS_OF[fam] : ['auto'];
}
// --------------------------------------------------------------------------------------------------------------------------------- the rivals

/** a rival's skill of its own (C3's, as the workshop read them): an offensive one's charge from its wind-up (its power by that charge, DB5-1), a ward's or a
 *  boost's effect; `gaugeK` its weight on the gauge against an ordinary skill's (GAUGE_SKILL; a breaker: the brawlers' big blows, journal Passe LC1) */
export interface AutoFoeSkill { id: string; family: AutoFamily; charge: number; ward?: AutoEffect; boost?: AutoEffect; gaugeK?: number }
/** a rival's kit (SY-01): its weapon (its combo of before made its light attack's enchaînement, its blows at the training sword's total, 2 × 0.55) and its skills */
export interface AutoFoeDef { weapon: { hits: readonly number[]; gap: number }; skills: AutoFoeSkill[] }
const offS = (id: string, charge: number, gaugeK = 1): AutoFoeSkill => ({ id, family: 'offensive', charge, ...(gaugeK !== 1 ? { gaugeK } : {}) });
const wardS = (id: string, dur: number): AutoFoeSkill => ({ id, family: 'defensive', charge: 2.5, ward: { dur, dmg: 0.6, gauge: 0.5 } });
const boostS = (id: string, dur: number): AutoFoeSkill => ({ id, family: 'support', charge: 2.5, boost: { dur, dmg: 1.25, gauge: 1.4 } });
const weaponOf = (n: number, gap: number) => ({ hits: Array(n).fill(+(1.1 / n).toFixed(4)) as readonly number[], gap });
export const AUTO_FOES: Record<string, AutoFoeDef> = {
  vessa: { weapon: weaponOf(4, 0.26), skills: [offS('m_lunge', 3), boostS('m_tempo', 7), wardS('m_brace', 6)] },
  tobin: { weapon: weaponOf(3, 0.38), skills: [offS('m_wild', 3.9, BREAKER), boostS('m_grit', 6)] },
  cassius: { weapon: weaponOf(3, 0.36), skills: [offS('m_riposte', 3.4), boostS('m_gild', 8), wardS('m_brace', 6)] },
  // her shoulder, an opener, at an ordinary weight on the gauge (the operator's SK-10 « Reçu », journal Passe SK2; ×2 before)
  orla: { weapon: weaponOf(3, 0.33), skills: [offS('m_shoulder', 3.7), wardS('m_brace', 6)] },
  ilse: { weapon: weaponOf(3, 0.33), skills: [offS('m_smite', 3.8), wardS('m_aegis', 7), boostS('m_prayer', 6)] },
  // his Iron Fall, an exploit, at an ordinary weight on the gauge (the operator's SK-10 « Reçu », journal Passe SK2: only a breaker weighs more; ×1.6 before)
  marek: { weapon: weaponOf(3, 0.33), skills: [offS('m_ironfall', 4.3), wardS('m_bulwark', 7), boostS('m_resolve', 8)] },
  rhosk: { weapon: weaponOf(3, 0.38), skills: [offS('m_cleave', 4.4, BREAKER), boostS('m_roar', 8), wardS('m_hide', 7)] },
};

/** a townsperson's blow weighs half a fighter's skill on the gauge (journal Passe JR3): at a fighter's weight Ren fell from 89 to 74 % of wins on day 1 with late reactions, out of the band of PN-3 below (tools/npc-lab.mjs) */
const TOWN_GAUGE = 0.5;
/** the townsfolk's kits (journal Passe PN1: the keepers, the watch and the passers-by who fight themselves, the operator's GP-04 note; src/narrative/npcFighters.ts), one
 *  per weapon: its light attack's enchaînement (the training sword's total, as every kit's), the brace and one blow of the weapon's (the operator's « Une technique
 *  par arme », journal Passe HB2: without it Ren beat every townsperson every time; no super, no ultimate: a townsperson has no cinematic; the blows' charges « proposé », set by tools/npc-lab.mjs on the
 *  band the operator approved, PN-3: day 1, 85 to 100 % of wins and a quarter to half of Ren's health left), with a style of its own (a dagger dodges, a hammer guards and spends its points as soon as it can); every number « proposé » */
export const AUTO_TOWN_KITS: Record<string, AutoFoeDef & { style: AutoStyle & { tactic: Record<string, AutoCond> } }> = {
  sword: { weapon: weaponOf(3, 0.36), skills: [wardS('m_brace', 6), offS('v_sword', 3.7, TOWN_GAUGE)], style: { dodge: 0.8, guard: 1, tactic: { m_brace: 'incoming', v_sword: 'auto' } } },
  dagger: { weapon: weaponOf(4, 0.28), skills: [wardS('m_brace', 5), offS('v_dagger', 4, TOWN_GAUGE)], style: { dodge: 1.4, guard: 0.6, tactic: { m_brace: 'incoming', v_dagger: 'auto' } } },
  axe: { weapon: weaponOf(2, 0.42), skills: [wardS('m_brace', 6), offS('v_axe', 3.4, TOWN_GAUGE)], style: { dodge: 0.5, guard: 0.8, greedy: true, tactic: { m_brace: 'incoming', v_axe: 'auto' } } },
  hammer: { weapon: weaponOf(2, 0.45), skills: [wardS('m_brace', 7), offS('v_hammer', 3.1, TOWN_GAUGE)], style: { dodge: 0.3, guard: 1.2, greedy: true, tactic: { m_brace: 'incoming', v_hammer: 'auto' } } },
  mace: { weapon: weaponOf(3, 0.4), skills: [wardS('m_brace', 6), offS('v_mace', 3.2, TOWN_GAUGE)], style: { dodge: 0.5, guard: 1.1, tactic: { m_brace: 'incoming', v_mace: 'auto' } } },
};
/** a kit's table and its style, a rival's or the townsfolk's (Marek's by default) */
const kitOfId = (k: string): AutoFoeDef => AUTO_FOES[k] ?? AUTO_TOWN_KITS[k] ?? AUTO_FOES.marek;
const styleOfId = (k: string) => AUTO_STYLES[k] ?? AUTO_TOWN_KITS[k]?.style ?? AUTO_STYLES.marek;

/** a rival's skills' level at a stage (PB-1: 1, 2, 3 at the pool, the bracket, the final) */
export const autoRivalLevel = (stage: Stage): number => AUTO_BRUTE.rivalLevel[stage] ?? 1;
/** a rival's actions on the common tables: its light attack with its weapon, its skills (at the cadence, under the model at the stage's level:
 *  autoBrute) in its order (the wards, the supports, then the offensive skills from the strongest) */
export function autoFoeActions(kitOf: string, stage: Stage = 0, viv = 10): Pick<AutoFighter, 'light' | 'skills'> {
  const K = kitOfId(kitOf), C = AUTO_CADENCE, c = C.charge, parry = (styleOfId(kitOf) as { parry?: readonly string[] }).parry ?? [];
  const skills = K.skills.map((s): AutoAction => {
    const a: AutoAction = { id: s.id, kind: 'skill', family: s.family, charge: s.charge * c };
    if (s.ward) a.ward = { ...s.ward, dur: +(s.ward.dur * C.effect).toFixed(2) };
    else if (s.boost) a.boost = { ...s.boost, dur: +(s.boost.dur * C.effect).toFixed(2) };
    else { a.power = POWER.thrust * (s.charge / autoCharge('t4', 1)) * C.power; a.gauge = GAUGE_SKILL * (s.gaugeK ?? 1); }
    return autoBrute(a, { parry: parry.includes(s.id) });
  });
  const off = skills.filter((s) => !s.ward && !s.boost).map((s, i) => ({ s, i })).sort((a, b) => (b.s.power ?? 0) - (a.s.power ?? 0) || a.i - b.i).map((z) => z.s);
  return { light: autoLight(null, 'm_light', K.weapon, viv), skills: [...skills.filter((s) => s.ward), ...skills.filter((s) => s.boost), ...off] };
}

/** a rival or a generic fighter as a fighter: its sheet for the bout (autoRaceSheet), its kit (`kitOf`: its own, a generic fighter's rival's) at the bout's stage
 *  (its skills' uses), its kit's style (AUTO_STYLES, or a townsperson's weapon kit's, AUTO_TOWN_KITS: its reactions, its spending), Speed 10 for its tables as every
 *  fighter's (SY-01); its plan (`plan`, GP-15: the index of AUTO_PLANS it plays now, the pool's by default; a generic fighter plays its rival's first plan, a
 *  townsperson its weapon kit's tactic) */
/** a rival's tempo once Speed follows the cadence (VIV-1, « rivaux ré-exprimés », journal Passe CC23): its sheets were written for a pace of 10 / Speed, so its tempo is 10 × cadence / Speed and it fights
 *  at the pace of its sheet whatever the rule's exponent; what its Speed buys beyond that pace (its critical hit, its chain, its dodge) follows the same rule as Ren's */
export const rivalPace = (viv: number): number => (10 * autoCadence(viv)) / Math.max(1, viv);
export function autoFoe(id: string, sheet: FighterStats, o: { kitOf?: string; brain?: AutoBrain; side?: 'ren' | 'foe'; stage?: Stage; plan?: number } = {}): AutoFighter {
  const kitOf = o.kitOf ?? (AUTO_FOES[id] ? id : 'marek'), acts = autoFoeActions(kitOf, o.stage ?? 0, sheet.viv), S = styleOfId(kitOf);
  const style: AutoStyle | undefined = S ? { dodge: S.dodge, guard: S.guard, ...(S.greedy ? { greedy: true } : {}), ...(S.react ? { react: S.react } : {}) } : undefined;
  const plan = AUTO_PLANS[kitOf] ? autoPlanOf(kitOf, o.plan ?? 0) : S.tactic;
  // a style's harmful state on its weapon's blows and its resistances (GE-6 « Ces porteurs et ces résistances »)
  const gfx: AutoGearFx | null = S && (S.inflict || S.resist) ? { ...(S.inflict ? { inflict: S.inflict } : {}), ...(S.resist ? { resist: S.resist } : {}) } : null;
  return { id, side: o.side ?? 'foe', hp: sheet.hp, atk: sheet.atk, def: sheet.def, end: sheet.end, viv: sheet.viv, tempo: rivalPace(sheet.viv), taken: 1, ...acts, brain: o.brain ?? 'rival', ...(S ? { style, tactic: acts.skills.map((s) => plan[s.id] ?? 'auto') } : {}), ...(gfx ? { gfx } : {}) };
}

// --------------------------------------------------------------------------------------------------------------------------------- the race

/** The race of the rivals (the operator's AC-16 « La course, niveau commun en poule, +10 % par tour (décision A3 : change DB7-5, DB7-6, DB11-2) », journal
 *  Passe AC4): each rival keeps the shape of its sheet (DB7-5's RIVAL_SHEETS), brought to a common level in the pool (`norm`: its health, Attack, Defence and
 *  Endurance × the same factor; its pool Speed kept the whole tournament), then a share more each round of the pool (`pool`: the rounds of days 2, 4, 5; +7.5 % a
 *  round, the operator's SL1-1 « +7,5 % par tour (décision A3 : change SY-05) », journal Passe SL2) and a lot at each stage of the final phase (`stage`: the bracket,
 *  the final); its preparation as visible Attack points, +1 per `prepPer` over `prepFrom` (AC-17). Fitted on the player of the middle since the model « La Brute »
 *  (the operator's PB-3 « Caler sur le joueur moyen », decision A3 of 13/11/2026 changing AC-16, journal Passe CF3; fitted in journal Passe BL1, tools/auto-lab.mjs
 *  fit): each rival's pool factor so that the planner's Ren of day 2 beats it 95 times in 100 (the bouts of 120 calibration games), the pool's slope of SL1-1, the
 *  bracket's and the final's factors on 200 whole games of the planner (seeds 1 to 100 and 301 to 400) for a semi-final and a final at 50 %, held out on seeds
 *  101 to 300; fitted again with the clash and the gauge of the operator's BL1-8 and BL1-9 (journal Passe BL1: the planner's semi-final 53 %, final 45 %), and with the
 *  blows' weights of journal Passe BE1 (AUTO_WEIGHT, the protections, the weapons, the opener's opening 4 s, every health ×3.6: the planner's semi-final 54 %, final 50 %), and
 *  with the skills' structure of journal Passe SK2 (an ultimate at full strength at least, the openers and Iron Fall at an ordinary weight on the gauge: the planner's
 *  semi-final 47 %, final 54 %, the reference's titles 41 %, held out); and with the harmful states (the operator's GE-11 « Recaler la course à la construction », journal
 *  Passe GP4-2: the rivals' states and resistances, on main f55f412 with the rivals' adapting plans: the planner's semi-final 43 %, final 47 %, titles 20 %; the reference's
 *  titles 33 %; held out, seeds 101 to 300); then again on main 5d46dd8 with the townsfolk's duels (journal Passe PN1) and the town's quests (journal Passe QE2, which cost the
 *  pool: the planner's day-2 bouts 91 % before this fit) underneath: the planner's semi-final 51 %, final 52 %, titles 24 %; the reference's titles 33 %, 109 / 178 / 190 s;
 *  held out, seeds 101 to 300); then once more, last, with the gold and the gear of the operator's chantier 5 (the sheet https://claude.ai/artifact/Eg4nNbYLtAaCfngnEKZLGs read
 *  back fourteen of fourteen at the recommendation, EQ-12 « Le planificateur, la référence et le curieux ; recaler la course (PB-3 appliquée) », journal Passes GP5-2 / GP5-3: the
 *  catalogue revised, the shops' prices by stage that make the planner's later purchases dearer, the pieces of the end and Clerk Odo's advance in the laboratory's policies): the
 *  pool's factors rose with the planner's day-2 gear, the bracket's and the final's fell with its dearer day-6 purchases; PB-3 applied, not changed); then once more with the winner's cards of the operator's CL-2 (journal Passe CV1: three cards offered, one taken, the planner taking it at random; only the bracket's and the final's factors moved, 1.164 to 1.232 and 1.464 to 1.554: the pool's day-2 fit reads the planner's bouts before any card and its slope is SL1-1's; 1.232 / 1.583 for two cards, 1.242 / 1.583 for four, `tools/auto-cards.mjs fit`; PB-3 applied, not changed); then once more with the breath of the operator's SF-1 to SF-3 (journal Passe SO2: 30 s for every fighter, the power per use kept, SF-4 A; `tools/auto-lab.mjs fit`, seeds 1 to 100 and 301 to 400: the pool's factors moved little, vessa 1.291 to 1.153, marek 0.928 to 0.885, rhosk 1.361 to 1.493, the bracket's and the final's 1.232 to 1.349 and 1.554 to 1.672; PB-3 applied, not changed); then once more with the stock of uses of the operator's NK-20 (journal Passe SK6: a use spent comes back one at a time, ×1.3, for every skill of every fighter, replacing the series and its breath, and the two spells at 12 s, NK-21; `tools/auto-lab.mjs fit`, seeds 1 to 100 and 301 to 400: the rivals use their skills more often too, so the pool's factors fell, vessa 1.153 to 1.047, tobin 1.487 to 1.182, rhosk 1.493 to 1.112, marek 0.885 to 0.723, the bracket's and the final's rose, 1.349 to 1.623 and 1.672 to 2.281, over those lower norms; PB-3 applied, not changed); then once more with the action points of the operator's PQ-16 (journal Passe CC10, lot L1: a skill costs points, no stock of uses, no gap; the light attack 1.25 s and a chain of three hits at most; `tools/auto-lab.mjs fit`, seeds 1 to 100 and 301 to 400: vessa 1.047 to 0.938, cassius 1.039 to 1.098, orla 0.824 to 0.75, ilse 0.808 to 0.973, marek 0.723 to 0.845, rhosk 1.112 to 1.232, tobin 1.182 unchanged, the bracket's and the final's 1.623 to 1.31 and 2.281 to 1.717; held out, seeds 101 to 200: the planner 47 % in the semi-final, 54 % in the final, 25 % of titles, the reference 20 %, the curious 38 %; the planner's bouts 90 / 154 / 185 s; PB-3 applied, not changed; the race is fitted again at lot L4 with the critical hit and the reactions); then once more at lot L4 (journal Passe CC23), the last time with the levels ×1.0 / ×1.15 / ×1.3, the permanent training, the winner's cards, the six places, the Speed's rule of the operator's VIV-1 (cadence ^0.3, critical hit and chain per point halved, the rivals' pace kept by `rivalPace`) and the draught of QT-2 (+20 for good): `tools/auto-lab.mjs fit --held=101..200`, seeds 1 to 100 and 301 to 400, the pool's factors vessa 0.906 to 0.964, tobin 1.311 to 1.494, cassius 1.027 to 1.11, orla 0.78 to 0.814, ilse 0.818 to 0.979, marek 0.74 to 0.85, rhosk 1.188 to 1.287, the bracket's and the final's 1.535 to 1.457 and 1.836 to 1.806; held out, seeds 101 to 200: the planner 53 % in the semi-final, 49 % in the final, 26 % of titles, the reference 33 %, the curious player 23 %; the planner's bouts 103 / 212 / 245 s; PB-3 applied, not changed).
 *  then once more with the critical hit in the place of the heavy blow and the hand alone for the player (the operator's PQ-9, lot L1 bis, journal Passe CC11): the pool's factors vessa 0.906, tobin 1.311,
 *  cassius 1.027, orla 0.78, ilse 0.818, marek 0.74, rhosk 1.188, the bracket's 1.535 and the final's 1.836 (1.31 and 1.717 before); held out, seeds 101 to 200: the planner 22 % of titles, 54 % in
 *  the semi-final, 41 % in the final, 90 / 192 / 226 s; the reference 22 % (89 / 192 / 213 s); the curious player 48 %. Then once more with the rivals' reactions (PQ-12, BN-7), the states'
 *  lengths and chances, the weapons and the health × 2.5 (the catch-up lot, journal Passe CC26), and for the first time against a player who reacts: the operator's RB-2 « A · Un joueur qui réagit tard » (the
 *  modelled hand `late`, src/combat/hands.ts; PB-3 unchanged, `tools/auto-rivals.mjs fit --hands=late`): the planner's semi-final 51 %, final 48 %, titles 25 %, 92 / 188 / 242 s on the games of the fit. Then once more with the gauge that
 *  empties × 10 / its fighter's Endurance (the operator's « Oui, les deux », journal Passe JR2: the rivals of the bracket and the final broken once a bout like the pool's, 98 bouts in 100 against 74 and 23),
 *  same player, on 500 games (seeds 1 to 100 and 301 to 700): the bracket 1.293 to 1.313, the final 1.602 to 1.639; held out, seeds 101 to 300: the planner's semi-final 52 %, final 47 %, titles 24 %, 89 / 187 / 223 s. Then once more with the skills' weight on
 *  the gauge (the operator's « Oui voila on devra avoir 2-3 ruptures par combat selon nos actions et etc... », 27/12/2026, journal Passe JR3), same player, same 500 games: the bracket 1.313 to 1.279, the
 *  final 1.639 to 1.535; held out, seeds 101 to 300: the planner's semi-final 47 %, final 48 %, titles 22 %, 88 / 179 / 208 s */
export const AUTO_RACE = {
  norm: { vessa: 0.88, tobin: 2.166, cassius: 1.312, orla: 0.906, ilse: 1.322, marek: 1.325, rhosk: 1.881 } as Record<string, number>,
  pool: [1, 1.075, 1.15] as readonly number[],
  stage: { 1: 1.279, 2: 1.535 } as Record<1 | 2, number>,
  prepFrom: 20, prepPer: 25,
  /** the health gap's ceiling (the operator's « ×3 au plus », decision A3 of 27/12/2026, journal Passe JR5): no opponent has more than `gap` times Ren's health in the bout, and what
   *  the ceiling takes from its bar comes back in its blows, their damage × (what is left)^-`blow` (autoGap) */
  gap: 3, blow: 1,
};
/** a bout's round of the pool by its day: day 2 the first, day 4 the second, day 5 the third (a challenge of the pool by its day) */
export const autoRound = (day: number): 0 | 1 | 2 => (day <= 2 ? 0 : day <= 4 ? 1 : 2);
/** the factor of a rival's sheet at a stage (and a round of the pool) */
export function autoRaceFactor(id: string, stage: Stage, round = 0): number {
  return (AUTO_RACE.norm[id] ?? 1) * (stage === 0 ? AUTO_RACE.pool[round] ?? 1 : AUTO_RACE.stage[stage]);
}
/** An opponent of Ren's under the gap's ceiling: `hp` Ren's health in the bout, his gear, his training and his vigour in it; an opponent under the ceiling is left as it is. Health Ren adds against one the
 *  ceiling cuts raises its bar with his and softens its blows (the exponent over 1: it is worth no less than without the ceiling). Ren's bouts alone: two rivals off screen keep their sheets */
export function autoGap(foe: AutoFighter, hp: number): AutoFighter {
  const left = (AUTO_RACE.gap * hp) / foe.hp;
  return left >= 1 ? foe : { ...foe, hp: AUTO_RACE.gap * hp, dealt: (foe.dealt ?? 1) * left ** -AUTO_RACE.blow };
}
/** a rival's preparation as Attack points (AC-17, shown on the match sheet) */
export const autoPrepPoints = (preparation: number): number => Math.max(0, (preparation - AUTO_RACE.prepFrom) / AUTO_RACE.prepPer);
/** a rival's sheet for a bout: its shape at its stage, its preparation's Attack points, an injury's share of its health (`hp`) */
export function autoRaceSheet(id: string, stage: Stage, round = 0, o: { preparation?: number; hp?: number } = {}): FighterStats {
  const b = RIVAL_SHEETS[id] ?? RIVAL_SHEETS.marek, k = autoRaceFactor(RIVAL_SHEETS[id] ? id : 'marek', stage, round);
  return { hp: b.hp * k * (o.hp ?? 1), atk: b.atk * k + autoPrepPoints(o.preparation ?? AUTO_RACE.prepFrom), def: b.def * k, end: b.end * k, viv: b.viv };
}
/** a generic fighter's sheet: the rival it fights like, at the race's level, lower by its own shares (src/narrative/generics.ts: its health, its blows) */
export function autoGenericSheet(profile: string, share: { hp: number; damage: number }, stage: Stage, round = 0): FighterStats {
  const r = autoRaceSheet(profile, stage, round);
  return { ...r, hp: r.hp * share.hp, atk: r.atk * share.damage };
}

// ------------------------------------------------------------------------------------------------------------------------- an off-screen bout

/** A bout the player does not fight, played by the same duel, the same automatic on both sides (the operator's AC-18 « La même simulation, l'IA des deux
 *  côtés », SY-11; TOURNAMENT § 6: « du même modèle de stats/règles »): both rivals at the bout's stage and round, their preparation in Attack points, an
 *  injury's share of their health. */
export function autoOffscreen(a: string, b: string, o: { stage: Stage; round?: number; seed: number; a?: { preparation?: number; hp?: number; plan?: number }; b?: { preparation?: number; hp?: number; plan?: number } }): AutoResult {
  // each rival with the plan it plays now (GP-15: changed at the cut and after a defeat against Ren)
  const A = autoFoe(a, autoRaceSheet(a, o.stage, o.round ?? 0, o.a ?? {}), { side: 'ren', stage: o.stage, plan: o.a?.plan }), B = autoFoe(b, autoRaceSheet(b, o.stage, o.round ?? 0, o.b ?? {}), { stage: o.stage, plan: o.b?.plan });
  return autoDuel(A, B, o.seed);
}
