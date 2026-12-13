import { AUTO_BIG_TRIAL, AUTO_RULES, type AutoRole, type AutoRoleSup } from '../combat/auto';
import { AUTO_BRUTE, AUTO_CONDS_BY_ROLE, AUTO_ROLES, AUTO_SKILLS, RANK_OF_ROLE, type AutoSkillDef } from '../combat/autoData';
import type { Times } from '../combat/skills';

/** LABORATORY ONLY — the candidate supers of journal Passe SU1 (the operator's words of 13/12/2026, « je pense qu'il faudra ajouter d'autres super ( avec choregraphie genere ) »,
 *  after his question « Nous n'avons que 3 supers ? 5 ultimes ? cela parait peu surtout pour les super »). Five skills, each a blow that BREAKS something of the opponent for a
 *  time other than its gauge, which the three supers of the game (Tourbillon, the Wild blow, the Northern Cleave) break: its armour, its wind, its legs, its guard, its head.
 *  The mechanics are the duel's (src/combat/auto.ts, `AUTO_RULES.supers`, neutral while no skill carries their roles); this file adds the skills to the game's tables for ONE
 *  process (tools/auto-supers.mjs) and takes them out again: nothing of the game reads it. */

/** the candidates: id, its role, its name, what it breaks, its numbers (charge at level 1, power ×, weight on the gauge ×, a blow through the guard or that cannot be dodged) */
export interface SuperSpec { id: string; role: AutoRoleSup; name: string; charge: number; powerK: number; gaugeK?: number; pierce?: boolean; undodge?: boolean }
export const SUPER_SPECS: readonly SuperSpec[] = [
  { id: 'b_rend', role: 'rend', name: 'Rend armour', charge: 4.6, powerK: 1.3 },
  { id: 'b_wind', role: 'winded', name: 'Winding blow', charge: 4.2, powerK: 1 },
  { id: 'b_hobble', role: 'hobble', name: 'Hamstring', charge: 4.0, powerK: 1, undodge: true },
  { id: 'b_crack', role: 'crack', name: 'Shieldbreaker', charge: 4.4, powerK: 1, pierce: true },
  { id: 'b_daze', role: 'daze', name: 'Concussion', charge: 4.8, powerK: 1 },
];
const times = (b: number): Times => [b, +(b * 0.93).toFixed(2), +(b * 0.86).toFixed(2), +(b * 0.8).toFixed(2), +(b * 0.74).toFixed(2)];

const KEEP = JSON.stringify({ rules: AUTO_RULES.supers, rank: RANK_OF_ROLE });
/** put the candidates in the game's tables (after reset), each at `over[id]` numbers when given */
export function applySupers(only?: readonly string[], over: Record<string, Partial<SuperSpec>> = {}): void {
  resetSupers();
  const rank = RANK_OF_ROLE as Record<string, string>;
  for (const s0 of SUPER_SPECS) {
    if (only && !only.includes(s0.id)) continue;
    const s = { ...s0, ...(over[s0.id] ?? {}) };
    const def: AutoSkillDef = { family: 'offensive', powerK: s.powerK, charge: times(s.charge), ...(s.gaugeK ? { gaugeK: s.gaugeK } : {}), ...(s.pierce ? { pierce: true } : {}) };
    AUTO_SKILLS[s.id] = def;
    AUTO_ROLES[s.id] = { role: s.role as unknown as AutoRole, gap: 'M', ...(s.undodge ? { undodge: true } : {}), ...(s.pierce ? { pierce: true } : {}) };
    rank[s.role] = 'super';
    if (!AUTO_BIG_TRIAL.includes(s.role)) AUTO_BIG_TRIAL.push(s.role);
    (AUTO_CONDS_BY_ROLE as Record<string, readonly string[]>)[s.role] = ['auto', 'ready', 'open', 'start'];
  }
  void AUTO_BRUTE;
}
/** the game's tables as they were */
export function resetSupers(): void {
  const k = JSON.parse(KEEP) as { rules: Record<string, unknown>; rank: Record<string, string> };
  const R = AUTO_RULES.supers as unknown as Record<string, unknown>;
  for (const [key, v] of Object.entries(k.rules)) R[key] = typeof v === 'object' ? { ...(v as object) } : v;
  AUTO_BIG_TRIAL.length = 0;
  const rank = RANK_OF_ROLE as Record<string, string>;
  for (const key of Object.keys(rank)) if (!(key in k.rank)) delete rank[key];
  for (const s of SUPER_SPECS) { delete AUTO_SKILLS[s.id]; delete AUTO_ROLES[s.id]; delete (AUTO_CONDS_BY_ROLE as Record<string, unknown>)[s.role]; }
}
