/** The mock-up's fights on the game's rules (src/combat/tactique/rules.ts since lot E1, journal Passe TM26): its trials, its heroes and what each brings. */
import { begin, type State } from '../../src/combat/tactique/rules';
import { FOES, HEROES, TRIALS, fits, type Load, type Scout, type Trial } from './data';
export * from '../../src/combat/tactique/rules';

export function start(trial: Trial | Trial['id'], seed: number, scout: Scout = 1, load: Load | null = null): State {
  const T = typeof trial === 'string' ? TRIALS[trial] : trial;
  return begin(T, T.heroes.map((h) => { const g = load?.[h]; if (g && !fits(h, g)) throw new Error(`rules: ${h} cannot bring this`); return g ? { ...HEROES[h], kit: g.kit } : HEROES[h]; }), T.foes.map((f) => ({ ...FOES[f], hp: Math.round((FOES[f].hp * T.hp) / 10) * 10 })), seed, scout);
}
