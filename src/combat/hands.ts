import { AUTO_RULES, type AutoReactPolicy } from './auto';

/** The player's reactions in the laboratory's games (the operator's PQ-1 to PQ-3, journal Passe CC12; the bench's hands, briefs/combat-atb-pa.md § 16.4): the laboratory's players press nothing by
 *  default (the race of journal Passe CC11 stands); `tournament-lab.mjs --hand=perfect|ontime|late` gives Ren a modelled hand that answers the skills it sees being charged: `see` the share it
 *  sees, `lead` how long before the blow it presses (a draw, in seconds: under 0.4 a guard is a parry). The hand only answers a blow that would take at least 2 % of its health */
export type LabHand = 'none' | 'perfect' | 'ontime' | 'late';
export const LAB_REACT: { hand: LabHand } = { hand: 'none' };
const HAND_MODEL: Record<Exclude<LabHand, 'none'>, { see: number; lead: (u: number) => number }> = {
  perfect: { see: 1, lead: () => 0.2 },
  ontime: { see: 0.85, lead: (u) => 0.05 + 0.7 * u },
  late: { see: 0.7, lead: (u) => 0.3 + 0.9 * u },
};
export function labReactPolicy(hand: LabHand): AutoReactPolicy | undefined {
  if (hand === 'none') return undefined;
  const M = HAND_MODEL[hand], R = AUTO_RULES.reaction;
  return (c) => {
    const a = c.act, atk = c.foe.x.atk, def = c.me.x.def;
    const est = ((a.power ?? 0) * (a.hits ? a.hits.reduce((x, y) => x + y, 0) : 1) * ((2 * atk) / (atk + def)) * c.foe.form) / c.me.maxHp;
    if (est < 0.02 || c.draw(1) >= M.see) return null;
    const lead = M.lead(c.draw(2));
    let how: 'guard' | 'dodge' | null = null;
    if (!a.pierce && c.me.pa >= R.guard) how = 'guard';
    if (a.unparry && !a.undodge && c.me.pa >= R.dodge) how = 'dodge';
    if (!how && !a.undodge && c.me.pa >= R.dodge) how = 'dodge';
    return how ? { how, lead } : null;
  };
}

/** the player the tournament's race is fitted on (the operator's RB-2 « A · Un joueur qui réagit tard », journal Passe CC26): Master Corvin's rehearsal answers as
 *  this player does (src/simulation/v2prep.ts) */
export const RACE_HAND: LabHand = 'late';
