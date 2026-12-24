import type { ActionOption } from '../../simulation';
import type { IconName } from './icons';

/** The colour and the sign of a choice (journal Passe HD2, the operator's « adapter le reste de UI de la même manière »): a fight or a theft in crimson, a gain or care in emerald,
 *  a spend in the accent, training and watching in cobalt, the Cité's affairs in amethyst, the passing of time plain. A line of a list, a dialogue's answer and a question wear it
 *  (src/ui/design/pages.ts, `.tk-*`); it says nothing the line's words do not say already. */
export type Tint = 'gold' | 'heal' | 'harm' | 'guard' | 'arcane' | 'plain';
export type Look = [Tint, IconName];

const FIGHTS = new Set(['challenge', 'fight', 'fightCatch', 'faceMuscle', 'faceSharps', 'seize', 'taunt']);
const THEFTS = new Set(['steal', 'pickpocket', 'cutStrap']);
const CARE = new Set(['heal', 'rest', 'brewDraught']);
const TRAINING = new Set(['train', 'drillSkill', 'spar', 'rehearse', 'studyTreatise']);
const WATCHING = new Set(['scout', 'listen', 'keepWatch', 'askWatch', 'checkGear', 'lockGear']);
const TIME = new Set(['wait', 'nightfall']);
/** a way on the map, by where it leads */
const PLACE_SIGN: Record<string, IconName> = { district: 'coin', forecourt: 'trophy', training: 'swords', lanterns: 'laurel' };

export function choiceLook(o: Pick<ActionOption, 'action' | 'coins' | 'gain'>): Look {
  const t: string = o.action.type;
  if (t === 'move') return ['gold', PLACE_SIGN[(o.action as { to: string }).to] ?? 'map'];
  if (t === 'answer') return (o.action as { how?: string }).how === 'fight' ? ['harm', 'swords'] : ['arcane', 'note'];
  if (FIGHTS.has(t)) return ['harm', 'swords'];
  if (THEFTS.has(t)) return ['harm', 'dodge'];
  if (o.gain) return ['heal', 'coin'];
  if (CARE.has(t)) return ['heal', 'heart'];
  if (TRAINING.has(t)) return ['guard', 'boost'];
  if (WATCHING.has(t)) return ['guard', 'note'];
  if (TIME.has(t)) return ['plain', 'moon'];
  if (o.coins) return ['gold', 'coin'];
  return ['arcane', 'note'];
}
