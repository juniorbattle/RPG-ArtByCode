import type { FxElement } from './fxPalettes';
import { ECLAT_SHAPES, type EclatShape } from './eclatShapes';
import { GUARD_SECONDS, type GuardShape } from './guardShapes';
import { SUPPORT_SECONDS, type SupportShape } from './supportShapes';
import { looksOf } from '../../combat/skillbook';
import { MOVE_OF } from '../cineMoves';
import type { BaseShape } from './baseShapes';

/**
 * The duel's FX recipes. A recipe is a timeline of primitive steps placed on anchors, the format of RPGThreeJS (dev@5cc6119e,
 * src/combat/fx/fxRecipes.ts, the operator's decision of journal Passe FX2); the recipes themselves are written for this duel. Pure data: the unit
 * tests read them in Node.
 *
 * A duel is not a turn: the simulation says when a blow lands, so a blow's recipe starts on that blow, at 0 (or `lead` before it, its drawing announcing
 * it). Ren owns gold and steel, the opponent
 * the fire of his forge-red blade, guards a cold sky blue: at night the amber stays the one warm accent. The rules of RPGThreeJS hold: a shock ring
 * appears once, on the blow, nothing circular fires after it; a seal belongs to spells, and no one in this duel casts any; a cut carries its dark
 * blade under it (the engine's slash). Both sides' plain blows, Ren's four attacks and the seven rivals' own are « L'éclat » instead, one light style and a
 * shape per attack (eclatShapes.ts, rivalShapes.ts; « Oui, construis-les », journal Passe VX11; « Oui, mets-les », Passe VX20). Slow motion only on the K.O.: « le temps ne s'arrête jamais », the operator's choice of journal Passe FX2.
 * Sizes are world units, set against fighters 2.9 m tall: a blow must leave the one who takes it readable. */

export type FxAnchor = 'source' | 'sourceChest' | 'sourceGround' | 'target' | 'targetChest' | 'targetGround' | 'contact' | 'contactGround' | 'sky';

export type FxStepKind = 'slash' | 'eclat' | 'guard' | 'support' | 'star' | 'burst' | 'ring' | 'pillar' | 'streak' | 'bolt' | 'shards' | 'dome' | 'orb' | 'motes' | 'smoke' | 'glow' | 'decal' | 'light'
  | 'converge' | 'orbit' | 'fissure' | 'shake' | 'flash' | 'slowmo' | 'speedLines' | 'punch';

export interface FxStep {
  at: number;
  kind: FxStepKind;
  anchor?: FxAnchor;
  /** second anchor of a streak or a bolt */
  to?: FxAnchor;
  element?: FxElement;
  p?: Record<string, number | string | boolean>;
}

export interface FxRecipe {
  id: string;
  element: FxElement;
  duration: number;
  steps: FxStep[];
  /** the seconds from the recipe's start to its contact: it starts that long before its blow lands, its steps timed from its start (journal Passe VX20) */
  lead?: number;
}

/** a step that strikes: laid on the one who is hit or where the blades meet, or running to them. It is drawn over the fighters, never behind a body (the
 *  operator's « ils devraient rester au premier plan sur les vfx offensifs », journal Passe VX15); what a fighter lays on itself (a ward, a boost, a
 *  charge) goes round its body */
export const strikes = (step: FxStep): boolean => [step.anchor ?? 'targetChest', step.to].some((a) => a !== undefined && !a.startsWith('source'));

const s = (at: number, kind: FxStepKind, anchor?: FxAnchor, p?: FxStep['p'], element?: FxElement): FxStep => ({ at, kind, anchor, p, element });
const recipe = (id: string, element: FxElement, duration: number, steps: FxStep[]): FxRecipe => ({ id, element, duration, steps });

const lit = (at: number, intensity: number, duration: number, anchor: FxAnchor = 'targetChest', element?: FxElement): FxStep => s(at, 'light', anchor, { intensity, duration }, element);

/** a drawing of the shared effects (baseShapes.ts) laid on an anchor, `kind` its variant: the whole picture of a blow stopped, a gauge broken, a charge, a state taking hold… */
const base = (shape: BaseShape, anchor: FxAnchor, kind = 0, at = 0): FxStep => s(at, 'eclat', anchor, { shape, kind });

/** what every landed blow shares: the star on the body, its sparks thrown on along the blow, the light */
function landed(at: number, size: number, sparks: number, light: number): FxStep[] {
  return [
    s(at, 'star', 'targetChest', { size }),
    s(at, 'burst', 'targetChest', { count: sparks, speed: 3.6 + size, size: 0.1 + size * 0.02, spray: 'through', cone: 1.4, gravity: 7 }),
    lit(at, light, 0.3 + size * 0.05),
  ];
}

/** « L'éclat » on the one it lands on (the whole drawing: eclatShapes.ts) and the light it casts. What stays beside it is what moves the camera: the shake,
 *  the push. No flash over the screen: the light is in the scene (on a veil, the Thrust washed out) */
function eclat(shape: EclatShape, lightElement?: FxElement): FxStep[] {
  const { light } = ECLAT_SHAPES[shape];
  return [s(0, 'eclat', 'target', { shape }), lit(light.at, light.intensity, light.duration, 'targetChest', lightElement)];
}

/** a rival's own attack: its drawing and its light, what moves the camera at its contact; `lead` when the drawing announces the blow */
const signature = (id: string, element: FxElement, shape: EclatShape, duration: number, moves: FxStep[], lead?: number): FxRecipe =>
  ({ ...recipe(id, element, duration, [...eclat(shape, ECLAT_SHAPES[shape].light.element), ...moves]), ...(lead ? { lead } : {}) });

const lightBlow = (id: string, element: FxElement): FxRecipe => recipe(id, element, 0.5, [
  ...eclat('simple'),
  s(0.02, 'shake', undefined, { magnitude: 0.35 }),
]);

const heavyBlow = (id: string, element: FxElement): FxRecipe => recipe(id, element, 0.85, [
  ...eclat('lourd', 'fire'),
  s(0.02, 'punch', 'targetChest', { duration: 0.32, amount: 0.7 }),
  s(0.02, 'shake', undefined, { magnitude: 1 }),
]);

/** a charge reached (1 the first skill's tier, 2 and 3 the later ones; before journal Passe CH1, 1 was the heavy attack's own tier): points drawn in on the fighter's chest,
 *  more of them at each level, a closing arc at the second, a column at the third (« L'éclat », journal Passe VX28; before it a converging cloud, a ring and a halo) */
const chargeTier = (level: 1 | 2 | 3): FxRecipe => {
  const element: FxElement = level === 1 ? 'sky' : level === 2 ? 'steel' : 'gold';
  return recipe(`charge${level}`, element, 0.8, [base('charge', 'source', level), lit(0.34, [7, 11, 16][level - 1], 0.4, 'sourceChest')]);
};

/** the charge held, a breath every 0.6 s: thin threads climbing round the fighter */
const chargeHold = (level: 1 | 2 | 3): FxRecipe => {
  const element: FxElement = level === 1 ? 'sky' : level === 2 ? 'steel' : 'gold';
  return recipe(`hold${level}`, element, 0.7, [base('attente', 'source', level)]);
};

/** a protection raised: its own drawing round the one who raises it, with its light and its tint (guardShapes.ts, drawn by guards.ts; « Oui, mets-les », journal
 *  Passe VX16: before it, one dome for all seven, its colour alone changing) */
const GUARD = (id: string, element: FxElement, shape: GuardShape): FxRecipe => recipe(id, element, GUARD_SECONDS, [s(0, 'guard', 'source', { shape })]);

/** a support taken: its own drawing round the one who takes it, with its light and its tint (supportShapes.ts, drawn by supports.ts; « Oui, mets-les », journal Passe VX23:
 *  before it, the nine shared one shape, `BOOST`, their colour alone changing). The ids and elements are those of before, so each keeps its sound. */
const SUPPORT = (id: string, element: FxElement, shape: SupportShape): FxRecipe => recipe(id, element, SUPPORT_SECONDS, [s(0, 'support', 'source', { shape })]);

/** the K.O. (« L'éclat », journal Passe VX28): a column of light from the floor, a great cross, the floor split, threads still climbing, needles falling back; the one recipe
 *  with a slow motion: the duel is over */
const KO: FxRecipe = recipe('ko', 'gold', 1.6, [
  s(0, 'slowmo', undefined, { scale: 0.32, duration: 0.65 }),
  s(0, 'punch', 'targetChest', { duration: 1, amount: 1 }),
  base('ko', 'target'),
  lit(0, 26, 0.9),
  s(0.12, 'smoke', 'targetGround', { count: 16, spread: 1.1, size: 1, life: 1.5 }),
]);

export const RECIPES: Record<string, FxRecipe> = Object.fromEntries([
  // ---- the two plain blows, each side its colour
  lightBlow('light', 'steel'), heavyBlow('heavy', 'steel'),
  lightBlow('m_slash', 'fire'), heavyBlow('m_heavy', 'fire'),
  // ---- Ren's offensive skills
  recipe('t1', 'lightning', 0.65, [ // Coup éclair: a broken bolt through the body
    ...eclat('taille'),
    s(0.03, 'shake', undefined, { magnitude: 0.6 }),
  ]),
  recipe('t2', 'sky', 0.6, [ // Fente: a lance through the body
    ...eclat('fente'),
    s(0.03, 'shake', undefined, { magnitude: 0.5 }),
  ]),
  recipe('t3', 'wind', 0.85, [ // Tourbillon: three blades round the body
    ...eclat('tourbillon'),
    s(0.14, 'shake', undefined, { magnitude: 0.8 }),
  ]),
  recipe('t4', 'gold', 1.15, [ // Estocade: the points close in, then it bursts (0.23 s)
    ...eclat('estoc'),
    s(0.23, 'punch', 'targetChest', { duration: 0.42, amount: 0.9 }),
    s(0.23, 'shake', undefined, { magnitude: 1.2 }),
  ]),
  recipe('k_sunder', 'earth', 0.8, [ // Brèche: a wedge goes in, the guard splits from top to bottom (its own drawing, journal Passe VX25)
    ...eclat('breche', 'earth'),
    s(0.05, 'shake', undefined, { magnitude: 1 }),
  ]),
  { ...recipe('k_feint', 'smoke', 0.7, [ // Feinte: a high dashed arc that is nothing, then the real blow from below, on time
    ...eclat('feinte', 'steel'),
    s(0.14, 'shake', undefined, { magnitude: 0.5 }),
  ]), lead: 0.14 },
  // ---- the rivals' own attacks, « L'éclat » too (« Oui, mets-les », journal Passe VX20): a structure each (rivalShapes.ts); three announce the blow before it lands
  signature('m_ironfall', 'fire', 'chute', 1.1, [s(0.15, 'punch', 'targetChest', { duration: 0.4, amount: 0.8 }), s(0.15, 'shake', undefined, { magnitude: 1.2 })], 0.15),
  signature('m_smite', 'holy', 'temple', 0.95, [s(0.12, 'shake', undefined, { magnitude: 0.8 })], 0.12),
  signature('m_riposte', 'gold', 'riposte', 0.75, [s(0.15, 'shake', undefined, { magnitude: 0.4 })], 0.15),
  signature('m_wild', 'blunt', 'sauvage', 0.7, [s(0.25, 'shake', undefined, { magnitude: 0.7 })]),
  signature('m_cleave', 'ice', 'nord', 0.9, [s(0.06, 'shake', undefined, { magnitude: 1.2 })]),
  signature('m_shoulder', 'blunt', 'epaule', 0.75, [s(0.06, 'shake', undefined, { magnitude: 0.9 })]),
  signature('m_lunge', 'ice', 'lame', 0.55, [s(0.02, 'shake', undefined, { magnitude: 0.3 })]),
  // ---- a blow stopped (« L'éclat », journal Passe VX28): a thread of light at the contact, slivers sent back to the one who struck; a heavy blow's pressure arcs and skid on the floor
  recipe('guard', 'sky', 0.5, [
    base('parade', 'contactGround', 0),
    lit(0, 8, 0.24, 'contact'),
  ]),
  recipe('guardHeavy', 'sky', 0.7, [
    base('parade', 'contactGround', 1),
    lit(0, 14, 0.3, 'contact'),
    s(0, 'shake', undefined, { magnitude: 0.5 }),
  ]),
  // ---- a gauge breaks: the guard shatters, its pieces fly apart, the floor takes them
  recipe('break', 'sky', 0.9, [
    base('rupture', 'target'),
    s(0, 'punch', 'targetChest', { duration: 0.42, amount: 0.8 }),
    lit(0, 20, 0.5),
    s(0, 'shake', undefined, { magnitude: 1.2 }),
  ]),
  KO,
  recipe('release', 'gold', 0.4, [
    base('lueur', 'source', 0),
    lit(0, 10, 0.24, 'sourceChest'),
  ]),
  chargeTier(1), chargeTier(2), chargeTier(3), chargeHold(1), chargeHold(2), chargeHold(3),
  // ---- the protections, a drawing each; the boosts, one shared shape in each caster's colour
  GUARD('d1', 'holy', 'rempart'), GUARD('m_bulwark', 'fire', 'porte'), GUARD('m_brace', 'blunt', 'appui'), GUARD('m_aegis', 'holy', 'egide'), GUARD('m_hide', 'earth', 'ours'),
  GUARD('k_iron', 'sky', 'fer'), GUARD('k_parry', 'steel', 'riposte'),
  SUPPORT('s1', 'gold', 'ferveur'), SUPPORT('k_cry', 'steel', 'cri'), SUPPORT('k_focus', 'sky', 'concentration'), SUPPORT('m_resolve', 'fire', 'determination'), SUPPORT('m_tempo', 'ice', 'tempo'),
  SUPPORT('m_gild', 'gold', 'couleurs'), SUPPORT('m_prayer', 'holy', 'veillee'), SUPPORT('m_grit', 'earth', 'cran'), SUPPORT('m_roar', 'blood', 'rugissement'),
].map((r) => [r.id, r]));

/** the skills that wore another's drawing have their own (journal Passe VX25; the operator's words of 09/12/2026: « il faut finaliser et s'assurer que tout les effets
 *  competences combat soient traites »): the attacks of skillShapes.ts, two wards, six supports. Apart from RECIPES, whose ids are the sounds' (one recipe, one
 *  sound): each of these keeps the sound of the skill whose look it borrowed (looksOf) */
const attack = (id: string, shape: EclatShape, moves: FxStep[], lead?: number): FxRecipe => signature(id, ECLAT_SHAPES[shape].light.element, shape, ECLAT_SHAPES[shape].duration + 0.15, moves, lead);
const jolt = (at: number, magnitude: number): FxStep => s(at, 'shake', undefined, { magnitude });
const push = (at: number, amount: number): FxStep => s(at, 'punch', 'targetChest', { duration: 0.4, amount });
export const OWN_RECIPES: Record<string, FxRecipe> = Object.fromEntries([
  attack('n_grace', 'grace', [push(0.07, 0.9), jolt(0.07, 1.2)], 0.07),
  attack('n_disarm', 'desarme', [jolt(0.07, 0.6)], 0.07),
  attack('n_wrist', 'poignet', [jolt(0.01, 0.4)]),
  attack('q_last', 'sursaut', [push(0.33, 0.9), jolt(0.33, 1.2)], 0.33),
  attack('c_counter', 'contre', [jolt(0.16, 0.6)], 0.15),
  attack('c_topple', 'bascule', [jolt(0.15, 0.9)], 0.15),
  attack('c_allin', 'tout', [push(0.27, 0.8), jolt(0.27, 1.1)], 0.27),
  attack('c_burst', 'detonation', [push(0.12, 0.7), jolt(0.12, 1.1)], 0.12),
  attack('c_chain', 'foulee', [jolt(0.22, 0.8)], 0.22),
  attack('c_bash', 'bouclier', [jolt(0.06, 1)]),
  attack('c_first', 'sang', [jolt(0.02, 0.5)]),
  // the five supers (journal Passe SU2): a heavier jolt than a technique's, they are breakers
  attack('b_rend', 'fendarmure', [push(0.05, 0.9), jolt(0.05, 1.2)], 0.05), attack('b_wind', 'haletant', [push(0.045, 1), jolt(0.045, 1.1)], 0.045),
  attack('b_hobble', 'jarret', [jolt(0.05, 0.9)], 0.05), attack('b_crack', 'brisegarde', [push(0.14, 0.8), jolt(0.14, 1.3)], 0.14),
  attack('b_daze', 'assomme', [push(0.045, 0.7), jolt(0.045, 1.1)], 0.045),
  GUARD('n_sidestep', 'ice', 'ecart'), GUARD('q_thorns', 'nature', 'ronces'),
  SUPPORT('n_wind', 'wind', 'souffle'), SUPPORT('q_remedy', 'nature', 'remede'), SUPPORT('q_fury', 'blood', 'furie'), SUPPORT('q_rally', 'gold', 'ralliement'), SUPPORT('q_flurry', 'lightning', 'rafale'), SUPPORT('c_brink', 'sky', 'repit'),
].map((r) => [r.id, r]));

/** the id whose drawing a skill wears: its own when it has one, else the one it borrows */
export const drawsOf = (id: string): string => (OWN_RECIPES[id] ? id : looksOf(id));
/** a skill's recipe: its own, else the one it borrows */
export const recipeOf = (id: string): FxRecipe | undefined => OWN_RECIPES[id] ?? RECIPES[looksOf(id)];

/** the form of the day's sign (the operator's LC6-7 « Les deux signes », journal Passe LC7; shown as a candidate on the sheet of journal Passe LC6): at the start of the
 *  bout, a fighter in good form rises in motes of its colour round a small warm glow (Ren's gold, the opponent's forge-red), one in poor form lets grey motes fall
 *  to a little smoke; under a second (FX4's exception), nothing circular. Apart from RECIPES: its sound is computed in the page (src/audio/formCue.ts), not one of the
 *  band's baked sounds one to one with the recipes */
const formUp = (id: string, element: FxElement): FxRecipe => recipe(id, element, 0.9, [
  base('signe', 'source', 0),
  lit(0.1, 5, 0.5, 'sourceChest'),
]);
export const FORM_RECIPES: Record<string, FxRecipe> = {
  formUp: formUp('formUp', 'gold'),
  formUpFoe: formUp('formUpFoe', 'fire'),
  formDown: recipe('formDown', 'smoke', 0.9, [base('signe', 'source', 1)]),
};
/** the sign's recipe for a fighter */
export const formRecipe = (sign: string, who: string): FxRecipe => FORM_RECIPES[sign === 'down' ? 'formDown' : who === 'ren' ? 'formUp' : 'formUpFoe'];

/** a harmful state taking hold (GE-9), in « L'éclat » since journal Passe VX28: a short gesture of its own, in its colour (the flames, an eye closing, the cut and its drops, a
 *  sign descending, locks of zigzag, bubbles), that the state's mark then carries on while it lasts (spellShapes.ts). Apart from RECIPES: the ids are those of the skills whose
 *  sounds the states keep (`STATE_SOUND`, src/audio/sfx.ts), and no support is drawn for them; the poison, whose sound is the form's sign going down, keeps that sign's id */
const STATE = (id: string, element: FxElement, kind: number): FxRecipe => recipe(id, element, 0.7, [base('etat', 'source', kind), lit(0.02, 8, 0.45, 'sourceChest')]);
export const STATE_RECIPES: Record<string, FxRecipe> = {
  burn: STATE('m_resolve', 'fire', 0), blind: STATE('m_prayer', 'holy', 1), bleed: STATE('m_roar', 'blood', 2), curse: STATE('k_cry', 'shadow', 3), paralysis: STATE('m_tempo', 'ice', 4),
  poison: STATE('formDown', 'poison', 5),
};

/** what a cinematic's choreography adds around its blow (journal Passe VX24), in the skill's element: a glint on a body about to move, dust where a body leaves or meets
 *  the floor, the `n`th cut of a flurry across the one struck. Apart from RECIPES: they deal nothing and have no sound of their own */
export function cineRecipe(kind: 'glint' | 'dust' | 'cut', element: FxElement, n = 0): FxRecipe {
  if (kind === 'glint') return recipe('cineGlint', element, 0.35, [base('lueur', 'source', 1), lit(0, 9, 0.28, 'sourceChest')]);
  if (kind === 'dust') return recipe('cineDust', element, 0.9, [base('poussiere', 'source'), s(0, 'smoke', 'sourceGround', { count: 12, spread: 0.9, size: 0.75, life: 0.8 })]);
  return recipe('cineCut', element, 0.35, [base('coupe', 'target', n % 4), lit(0, 10, 0.22)]);
}

/** a landed blow's recipe: its own (or the one it borrows, the town fighters' skills: NC-10, journal Passe SK4), else the plain blow of its weight and side */
export function blowRecipe(action: string, kind: string, from: string): FxRecipe {
  return recipeOf(action) ?? RECIPES[from === 'ren' ? (kind === 'heavy' ? 'heavy' : 'light') : kind === 'heavy' ? 'm_heavy' : 'm_slash'];
}

/** a blow on its way as the effects see it: who strikes, with what, when it lands on the duel's clock */
export interface ComingBlow { who: string; action: string; land: number }

/** one blow of the duel: its striker, its action, its line's time in the script */
export const blowKey = (who: string, action: string, line: number): string => `${who}|${action}|${line}`;

/** the blows whose drawing starts now, ahead of their landing: a recipe with a `lead` starts that long before its blow on the effects' clock, the duel's running
 *  `pace` times faster (×2). `done` the ones already started (`blowKey`) */
export function aheadOf(coming: readonly ComingBlow[], t: number, pace: number, done: ReadonlySet<string>): Array<{ blow: ComingBlow; recipe: FxRecipe }> {
  return coming.flatMap((blow) => {
    const r = recipeOf(blow.action);
    return r?.lead && t >= blow.land - r.lead * pace - 1e-9 && t < blow.land && !done.has(blowKey(blow.who, blow.action, blow.land)) ? [{ blow, recipe: r }] : [];
  });
}

/** the shapes of « L'éclat » a duel can draw: the plain blows' and Ren's four always, a rival's own only when a fighter brings its skill or one that borrows it
 *  (each is a program of its own, made ready under the loading screen) */
export function eclatsOf(skills: readonly string[]): EclatShape[] {
  const drawn = (r: FxRecipe | undefined): EclatShape[] => r?.steps.flatMap((x) => (x.kind === 'eclat' ? [x.p!.shape as EclatShape] : [])) ?? [];
  // the shared effects (baseShapes.ts): a blow stopped, a gauge broken, the K.O., a charge and its release, the sign of the form, a state taking hold; a cinematic's own only when a skill that plays one is brought
  const common: EclatShape[] = ['parade', 'rupture', 'ko', 'lueur', 'charge', 'attente', 'signe', 'etat'];
  const cine: EclatShape[] = skills.some((id) => MOVE_OF[id]) ? ['coupe', 'poussiere'] : [];
  return [...new Set<EclatShape>([...['light', 'heavy', 't1', 't2', 't3', 't4', ...skills].flatMap((id) => drawn(recipeOf(id))), ...common, ...cine])];
}

/** a ward's or a boost's recipe: its own (or the one it borrows), else Rempart's or the Fervour's */
export function effectRecipe(action: string, family: string): FxRecipe {
  return recipeOf(action) ?? RECIPES[family === 'defensive' ? 'd1' : 's1'];
}

/** the charge's level for a tier (0 the light attack: nothing; the first skill's tier 1; the tiers after it, the first half 2, the last 3; journal
 *  Passe CH1: the heavy attack, a skill, has no tier of its own, so the level 1 is the first of the four) */
export function chargeLevel(idx: number, tiers: number): 0 | 1 | 2 | 3 {
  if (idx <= 0) return 0;
  if (idx === 1) return 1;
  return idx - 2 < Math.ceil((tiers - 2) / 2) ? 2 : 3;
}
