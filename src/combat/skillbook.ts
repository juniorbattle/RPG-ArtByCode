import type { DynActionDef, DynActionId } from './dynamic';
import { DYNAMIC_DATA } from './dynamic';

/** The skills' catalogue of the version 2 (lot V2 of briefs/cloud-session-v2-brief.md, C4; the operator's decision AV-9 « Achat, entraînement
 *  et défi », journal Passe V2): twelve skills at most, in the three families of the specification (offensive, defensive, support [G1]), each
 *  with its charge time and its AP (src/combat/skills.ts: the levels, AV-8), and how it is obtained:
 *  - `start`: the four the player arrives with (today's loadout);
 *  - `buy`: from the weapon master, dear (`price` coins);
 *  - `train`: a slot on the practice sand, the base skills;
 *  - `challenge`: beating a fighter in town teaches its skill (`teacher`), as in Octopath Traveler, and raises it on a later win.
 *  The six skills the version 2 adds (`k_*`) have their numbers « proposé ». Since the operator's sheet of the skills' structure (journal Passe SK2) the catalogue
 *  holds nineteen: the seven rivals' signature attacks (`signature`), learnt by a challenge won from day 6 (SK-12 « La lever : dix-neuf compétences »). Pure data. */

export type SkillSource = 'start' | 'buy' | 'train' | 'challenge';
/** `looks`: the skill whose effects' recipe and sound it borrows (no new art: the operator's NC-10 « Ainsi », journal Passe SK4) */
export interface SkillInfo { id: DynActionId; family: 'offensive' | 'defensive' | 'support'; source: SkillSource; price?: number; teacher?: string; signature?: string; lastBy?: string; looks?: string }

const ren = (o: Partial<DynActionDef> & Pick<DynActionDef, 'id' | 'name' | 'family'>): DynActionDef => ({
  owner: 'ren', kind: 'skill', prep: 0.35, impactAt: 0.16, follow: 0.26, recover: 0.12, damage: 0, resist: 0, anim: o.family === 'offensive' ? 'skillOff' : o.family === 'defensive' ? 'skillDef' : 'skillSup', ...o,
});

/** the six skills the version 2 adds, as actions of the player's seat (their numbers at level 1, before the charge's power: v2duel.ts) */
export const NEW_SKILLS: Record<string, DynActionDef> = {
  k_sunder: ren({ id: 'k_sunder', name: 'Breach', family: 'offensive', prep: 0.45, damage: 16, resist: 30, apCost: 2 }),
  k_feint: ren({ id: 'k_feint', name: 'Feint', family: 'offensive', prep: 0.25, damage: 14, resist: 8, apCost: 1, ignoreGuard: true }),
  k_iron: ren({ id: 'k_iron', name: 'Iron Skin', family: 'defensive', prep: 0.3, impactAt: 0.1, follow: 0.2, recover: 0.1, apCost: 2, ward: { dur: 8, damage: 0.8, resist: 0.3 } }),
  k_parry: ren({ id: 'k_parry', name: 'Riposte Stance', family: 'defensive', prep: 0.2, impactAt: 0.1, follow: 0.2, recover: 0.1, apCost: 1, ward: { dur: 3, damage: 0.35, resist: 0.6 } }),
  k_cry: ren({ id: 'k_cry', name: 'Battle Cry', family: 'support', prep: 0.4, impactAt: 0.1, follow: 0.2, recover: 0.1, apCost: 2, boost: { dur: 5, damage: 1.45, resist: 1.2 } }),
  k_focus: ren({ id: 'k_focus', name: 'Focus', family: 'support', prep: 0.4, impactAt: 0.1, follow: 0.2, recover: 0.1, apCost: 2, boost: { dur: 10, damage: 1.1, resist: 2.0 } }),
  // the five the town fighters teach (journal Passe SK4): their numbers are the duel played by the computer's (src/combat/autoData.ts); these actions name them
  // (their AP the skill each is measured against, under the three-button duel of before: AV-6)
  n_grace: ren({ id: 'n_grace', name: 'Finishing Blow', family: 'offensive', apCost: 4 }),
  n_disarm: ren({ id: 'n_disarm', name: 'Disarm', family: 'offensive', apCost: 2 }),
  n_sidestep: ren({ id: 'n_sidestep', name: 'Sidestep', family: 'defensive', apCost: 2 }),
  n_wind: ren({ id: 'n_wind', name: 'Second Wind', family: 'support', apCost: 3 }),
  n_wrist: ren({ id: 'n_wrist', name: 'Wrist Strike', family: 'offensive', apCost: 2 }),
  // the skills of journal Passe SK5 (their numbers are the duel played by the computer's, src/combat/autoData.ts)
  q_dust: ren({ id: 'q_dust', name: 'Blinding Powder', family: 'support', apCost: 2 }), q_hex: ren({ id: 'q_hex', name: 'Hex', family: 'support', apCost: 2 }),
  q_palsy: ren({ id: 'q_palsy', name: 'Numbing Touch', family: 'support', apCost: 2 }), q_remedy: ren({ id: 'q_remedy', name: 'Remedy', family: 'support', apCost: 3 }),
  q_thorns: ren({ id: 'q_thorns', name: 'Thorn Guard', family: 'defensive', apCost: 2 }), q_fury: ren({ id: 'q_fury', name: 'Reckless Fury', family: 'support', apCost: 3 }),
  q_rally: ren({ id: 'q_rally', name: 'Rally', family: 'support', apCost: 3 }), q_flurry: ren({ id: 'q_flurry', name: 'Flurry', family: 'support', apCost: 2 }),
  q_last: ren({ id: 'q_last', name: 'Last Stand', family: 'offensive', apCost: 4 }),
  // the conditional skills (journal Passe SC2; their numbers are the duel played by the computer's)
  c_counter: ren({ id: 'c_counter', name: 'Counterstroke', family: 'offensive', apCost: 2 }), c_topple: ren({ id: 'c_topple', name: 'Tipping Point', family: 'offensive', apCost: 2 }),
  c_allin: ren({ id: 'c_allin', name: 'All In', family: 'offensive', apCost: 2 }), c_burst: ren({ id: 'c_burst', name: 'Detonation', family: 'offensive', apCost: 2 }),
  c_chain: ren({ id: 'c_chain', name: 'Follow-through', family: 'offensive', apCost: 2 }), c_bash: ren({ id: 'c_bash', name: 'Shield Bash', family: 'offensive', apCost: 2 }),
  c_first: ren({ id: 'c_first', name: 'First Blood', family: 'offensive', apCost: 2 }), c_brink: ren({ id: 'c_brink', name: 'Reprieve', family: 'support', apCost: 3 }),
  // the five supers (journal Passes SU1 / SU2; their numbers are the duel played by the computer's, src/combat/autoData.ts)
  b_rend: ren({ id: 'b_rend', name: 'Rend Armour', family: 'offensive', apCost: 3 }), b_wind: ren({ id: 'b_wind', name: 'Winding Blow', family: 'offensive', apCost: 3 }),
  b_hobble: ren({ id: 'b_hobble', name: 'Hamstring', family: 'offensive', apCost: 3 }), b_crack: ren({ id: 'b_crack', name: 'Guardbreaker', family: 'offensive', apCost: 3 }),
  b_daze: ren({ id: 'b_daze', name: 'Concussion', family: 'offensive', apCost: 4 }),
};

/** every skill of the catalogue: the heavy attack (journal Passe CH1), today's six and the six new ones (thirteen: the brief's « une douzaine au
 *  plus » and the heavy attack, which was the command's own tier before); the seven signatures since journal Passe SK2; the town fighters' five since journal Passe SK4
 *  (twenty-four and the heavy attack) */
export const SKILL_BOOK: Record<string, SkillInfo> = {
  // the heavy attack, a skill since the operator's decision A3 of 2026-11-04 (journal Passe CH1): owned from the start, drilled as the others
  heavy: { id: 'heavy', family: 'offensive', source: 'start' },
  t1: { id: 't1', family: 'offensive', source: 'start' },
  t4: { id: 't4', family: 'offensive', source: 'start' },
  d1: { id: 'd1', family: 'defensive', source: 'start' },
  s1: { id: 's1', family: 'support', source: 'start' },
  t2: { id: 't2', family: 'offensive', source: 'train' },
  k_feint: { id: 'k_feint', family: 'offensive', source: 'train' },
  t3: { id: 't3', family: 'offensive', source: 'buy', price: 45 },
  k_sunder: { id: 'k_sunder', family: 'offensive', source: 'buy', price: 40 },
  k_iron: { id: 'k_iron', family: 'defensive', source: 'buy', price: 35 },
  k_cry: { id: 'k_cry', family: 'support', source: 'challenge', teacher: 'orla' },
  k_parry: { id: 'k_parry', family: 'defensive', source: 'challenge', teacher: 'ilse' },
  k_focus: { id: 'k_focus', family: 'support', source: 'challenge', teacher: 'vessa' },
  // the rivals' signature attacks (the operator's SK-7 and SK-12 « La lever : dix-neuf compétences », the sheet https://claude.ai/artifact/2KKiD7u2rzxtWc6NE9CfVX, journal Passe SK2): a challenge won against that rival from day 6
  m_ironfall: { id: 'm_ironfall', family: 'offensive', source: 'challenge', signature: 'marek' },
  m_smite: { id: 'm_smite', family: 'offensive', source: 'challenge', signature: 'ilse' },
  m_wild: { id: 'm_wild', family: 'offensive', source: 'challenge', signature: 'tobin' },
  m_cleave: { id: 'm_cleave', family: 'offensive', source: 'challenge', signature: 'rhosk' },
  m_riposte: { id: 'm_riposte', family: 'offensive', source: 'challenge', signature: 'cassius' },
  m_shoulder: { id: 'm_shoulder', family: 'offensive', source: 'challenge', signature: 'orla' },
  m_lunge: { id: 'm_lunge', family: 'offensive', source: 'challenge', signature: 'vessa' },
  // the town fighters' skills (the operator's NC-1 « Adopter ces cinq, enseignées par les combattants de la ville », NC-2 « L’écarter ; Corra n’enseigne rien », NC-8
  // « Ainsi », the sheet https://claude.ai/artifact/FJdfCEs4igBxqgtVeQj5pV, journal Passe SK4): a challenge won against the teacher teaches it in either phase (learnt,
  // then raised a level); each borrows another skill's recipe and sound (NC-10: the Thrust's gold, the Feint's smoke, the Rampart's ward, the Fervour's glow, the
  // Flash cut's lightning)
  n_grace: { id: 'n_grace', family: 'offensive', source: 'challenge', teacher: 'lucan', looks: 't4' },
  n_disarm: { id: 'n_disarm', family: 'offensive', source: 'challenge', teacher: 'aldric', looks: 'k_feint' },
  n_sidestep: { id: 'n_sidestep', family: 'defensive', source: 'challenge', teacher: 'piers', looks: 'd1' },
  n_wind: { id: 'n_wind', family: 'support', source: 'challenge', teacher: 'ambrose', looks: 's1' },
  n_wrist: { id: 'n_wrist', family: 'offensive', source: 'challenge', teacher: 'kell', looks: 't1' },
  // the skills of journal Passe SK5 (the operator's NK-11 « Cette répartition », the sheet https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF: six bought from Master Corvin at 30 to 50 coins, two
  // drilled on the practice sand, the Last Stand taught by Corra Dunmere; each borrows another skill's recipe and sound, NK-13 « Ces noms et ces emprunts »)
  q_dust: { id: 'q_dust', family: 'support', source: 'buy', price: 30, looks: 'k_feint' }, q_hex: { id: 'q_hex', family: 'support', source: 'buy', price: 35, looks: 'k_focus' },
  q_palsy: { id: 'q_palsy', family: 'support', source: 'buy', price: 35, looks: 'k_feint' }, q_remedy: { id: 'q_remedy', family: 'support', source: 'buy', price: 40, looks: 's1' },
  q_thorns: { id: 'q_thorns', family: 'defensive', source: 'buy', price: 40, looks: 'k_iron' }, q_fury: { id: 'q_fury', family: 'support', source: 'train', looks: 'k_cry' },
  q_rally: { id: 'q_rally', family: 'support', source: 'buy', price: 50, looks: 's1' }, q_flurry: { id: 'q_flurry', family: 'support', source: 'train', looks: 's1' },
  q_last: { id: 'q_last', family: 'offensive', source: 'challenge', teacher: 'corra', looks: 't4' },
  // the conditional skills (the operator's CS-11 « Maître Corvin les vend, 30 à 50 pièces » and CS-12 « Ces noms et ces emprunts », journal Passe SC2: the Golden Riposte's
  // effects for the counterstroke, the Docks' shoulder for the tipping point, the Wild blow for All In, Breach for the detonation, the Flash cut for the follow-through, the
  // Fervour for the reprieve, the Lunge's thrust for the shield bash and the first blood; each price « proposé » within his range)
  c_counter: { id: 'c_counter', family: 'offensive', source: 'buy', price: 40, looks: 'm_riposte' }, c_topple: { id: 'c_topple', family: 'offensive', source: 'buy', price: 45, looks: 'm_shoulder' },
  c_allin: { id: 'c_allin', family: 'offensive', source: 'buy', price: 45, looks: 'm_wild' }, c_burst: { id: 'c_burst', family: 'offensive', source: 'buy', price: 40, looks: 'k_sunder' },
  c_chain: { id: 'c_chain', family: 'offensive', source: 'buy', price: 35, looks: 't1' }, c_brink: { id: 'c_brink', family: 'support', source: 'buy', price: 40, looks: 's1' },
  // the five supers (the operator's SU-2 « A · Les cinq » and SU-8 « A · Maître Corvin les vend toutes (55 / 55 / 60 / 60 / 70) », his sheet https://claude.ai/artifact/Pk33qpvmnjrHSKEefZ2E2U, journal
  // Passes SU1 / SU2; his note on SU-8, a second way by the challenges won, answered on the sheet https://claude.ai/artifact/GvRMPoE7x7mpizh4qJYPBT, journal Passes SU3 / SU4: SR-1 « A · Les rivaux sortis du titre, encore en ville, seuls »,
  // SR-2 « A · Par le coup emprunté : Marek Fend-armure, Tobin Souffle coupé, Vessa Jarret tranché, Rhosk Brise-garde, Orla Assommoir ; Cassius et Ilse aucune » (`lastBy`: the rival who gives it in a last challenge)); each borrows another skill's sound
  b_rend: { id: 'b_rend', family: 'offensive', source: 'buy', price: 55, lastBy: 'marek', looks: 'm_ironfall' }, b_wind: { id: 'b_wind', family: 'offensive', source: 'buy', price: 55, lastBy: 'tobin', looks: 'm_wild' },
  b_hobble: { id: 'b_hobble', family: 'offensive', source: 'buy', price: 60, lastBy: 'vessa', looks: 'm_lunge' }, b_crack: { id: 'b_crack', family: 'offensive', source: 'buy', price: 60, lastBy: 'rhosk', looks: 'k_sunder' },
  b_daze: { id: 'b_daze', family: 'offensive', source: 'buy', price: 70, lastBy: 'orla', looks: 'm_shoulder' },
  c_bash: { id: 'c_bash', family: 'offensive', source: 'buy', price: 35, looks: 't2' }, c_first: { id: 'c_first', family: 'offensive', source: 'buy', price: 30, looks: 't2' },
};
/** the skill whose recipe and sound an action plays (its own, or the one it borrows: NC-10) */
export const looksOf = (id: string): string => SKILL_BOOK[id]?.looks ?? TOWN_LOOKS[id] ?? id;
/** the townsfolk's blows are no skill of the catalogue (nobody learns them): each borrows the recipe and the sound of a skill that looks like its weapon (journal Passe HB2) */
export const TOWN_LOOKS: Readonly<Record<string, string>> = { v_sword: 't2', v_dagger: 'm_lunge', v_axe: 'm_wild', v_hammer: 'm_shoulder', v_mace: 'm_wild' };

/** a skill's action at level 1 (today's and the heavy attack from DYNAMIC_DATA, the new ones from NEW_SKILLS) */
export function skillAction(id: string): DynActionDef {
  const a = (DYNAMIC_DATA.actions as Record<string, DynActionDef>)[id] ?? NEW_SKILLS[id];
  if (!a || a.owner !== 'ren' || (a.kind !== 'skill' && id !== 'heavy')) throw new Error(`no skill "${id}" in the catalogue`);
  // the heavy attack keeps its kind (its blow, its sound, its effect); as a skill it is an offensive one (journal Passe CH1)
  return { ...(JSON.parse(JSON.stringify(a)) as DynActionDef), ...(id === 'heavy' ? { family: 'offensive' as const } : {}) };
}

/** the day from which a challenge won teaches a rival's signature attack (the operator's SK-7 « Deux temps : le soutien au jour 1, la signature dès le jour 6 »,
 *  the sheet https://claude.ai/artifact/2KKiD7u2rzxtWc6NE9CfVX, journal Passe SK2): the second phase of the challenges (src/simulation/v2town.ts RIVALS_CHALLENGE_DAY, the day the rivals out of the title can be challenged). Before it,
 *  Orla, Ilse and Vessa teach their support or defence (`teacher`); from it, every rival its signature. LATE_TEACHER (Marek's Iron Skin, Cassius's Feint, Rhosk's
 *  Sunder, Tobin's Lunge) gave way to it: those four are bought or drilled, and no player of the laboratory carried them (journal Passe SK1) */
export const SIGNATURE_DAY = 6;
/** each rival's signature attack (SK-7) */
export const SIGNATURES: Record<string, string> = Object.fromEntries(Object.values(SKILL_BOOK).filter((k) => k.signature).map((k) => [k.signature!, k.id]));

/** the super each rival gives in a last challenge (the operator's SR-2, journal Passe SU4): Cassius and Ilse give none */
export const LAST_SKILL: Record<string, string> = Object.fromEntries(Object.values(SKILL_BOOK).filter((k) => k.lastBy).map((k) => [k.lastBy!, k.id]));

/** the skill a fighter teaches by a challenge won (null: none) */
export function taughtBy(fighter: string): string | null {
  return Object.values(SKILL_BOOK).find((s) => s.teacher === fighter)?.id ?? null;
}
