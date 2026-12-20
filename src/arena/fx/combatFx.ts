/** The version 2's duel effects, in the manner of RPGThreeJS (the operator's decisions of journal Passes FX2 / FX4, H-7 « Tâche à part, derrière flags.v2 »): live
 *  geometry at full resolution, white-hot cores that bloom, light on the arena, recipes written per action. Reached only through the dynamic import
 *  `ArenaApp` makes for a duel under the version 2's rules (`fxOn`, dynamicView.ts): today's arena never loads this module, `fx=off` keeps the former frames.
 *  It binds the engine to the arena: the events of the duel pick the recipes, and the hooks of the engine land on this renderer's own means (LightRig,
 *  the arena's shake and framing, two overlays for the flash and the speed lines). No slow motion but the K.O.'s.
 *  DEV server only, `window.__fx`: `play(recipe, who)`, `step(seconds)`, `clear()`, `stress()` (the cost's worst case: the heaviest recipes one after
 *  another), `recipes`. */
import * as THREE from 'three';
import { parseTime } from '../../atmosphere/DayState';
import type { LightRig, LightSource } from '../../atmosphere/LightRig';
import type { Actor } from '../../characters/SpriteRenderer';
import type { ChargeView } from '../../combat/charge';
import type { FighterId } from '../CombatSim';
import { FX_EXPOSURE, FxEngine, type FxHooks } from './FxEngine';
import { FxDirector, type FxUnitRef } from './FxDirector';
import { onSettings, reducedMotion } from '../../settings/settings';
import { FX_PALETTES } from './fxPalettes';
import { eclatTint } from './eclat';
import type { EclatShape } from './eclatShapes';
import { SPELL_OF } from './spellShapes';
import { createSpells, type SpellView } from './spells';
import { createGuards, type WardView } from './guards';
import { GUARD_OF, type GuardShape } from './guardShapes';
import { createSupports } from './supports';
import type { SupportShape } from './supportShapes';
import { FORM_RECIPES, OWN_RECIPES, RECIPES, STATE_RECIPES, aheadOf, blowKey, blowRecipe, chargeLevel, cineRecipe, drawsOf, eclatsOf, effectRecipe, formRecipe, recipeOf, type ComingBlow, type FxRecipe } from './fxRecipes';
/** the harmful states' looks, borrowed (no new art: the operator's GE-9 « Ces emprunts », journal Passe GP4-2): the poison the form's grey motes sinking, the burn
 *  Marek's fire, the blindness the holy light of Ilse's prayer, the bleeding Rhosk's blood; since journal Passe VX23 those four are the shape the supports shared before
 *  they had one each (`STATE_RECIPES`): a state taking hold is no boon */
const STATE_LOOKS: Record<string, FxRecipe | undefined> = { poison: STATE_RECIPES.poison, burn: STATE_RECIPES.burn, blind: STATE_RECIPES.blind, bleed: STATE_RECIPES.bleed, curse: STATE_RECIPES.curse, paralysis: STATE_RECIPES.paralysis };

/** the figure's height (m), and how far before a fighter the blades meet on generated art (`cast=generated`): Ren holds his sword close, Marek's art at arm's length, Vessa on Ren's clips
 *  (the other rivals wear Marek's there, FighterArt's `FOES`); on the baked sheets, what the guard's frame reaches (`guardReach`) */
const FIGURE_H = 2.75;
const RENS_GUARD = 0.7, MAREKS_GUARD = 1;
export const guardContact = (foe: string): Record<FighterId, number> => ({ ren: RENS_GUARD, marek: foe === 'vessa' ? RENS_GUARD : MAREKS_GUARD });
/** a fighter on a baked sheet: how far its guard's frame reaches, measured on the sheet (m), else its art's value */
const measured = (foe: string, guardReach: FxArena['guardReach']): Record<FighterId, number> => { const c = guardContact(foe); return { ren: guardReach('ren') ?? c.ren, marek: guardReach('marek') ?? c.marek }; };
/** the effects' exposure, the night's stronger bloom on a dark ground, the day's on a light one */
const EXPOSURE = { night: 0.5, day: 0.72 };
/** the charge held: a breath of motes every so many seconds */
const HOLD_BREATH = 0.6;
const STRESS = ['heavy', 'm_ironfall', 't4', 'break', 'guardHeavy', 'charge3', 'ko'];

/** a recipe without its halos: the charge or the release of a skill must not wash out a protection being drawn (journal Passe VX16) */
export const haloless = (r: FxRecipe): FxRecipe => ({
  ...r,
  steps: r.steps.filter((s) => s.kind !== 'star' && s.kind !== 'glow' && s.kind !== 'pillar')
    // the shared drawings of a charge and of its release leave their cross and column out (kind + 10, baseShapes.ts)
    .map((s) => (s.kind === 'eclat' && (s.p?.shape === 'charge' || s.p?.shape === 'lueur') ? { ...s, p: { ...s.p, kind: Number(s.p.kind ?? 0) + 10 } } : s)),
});

/** the blows about to land, as the duel shows them (the replay's `strikes`, src/arena/autoView.ts) */
export interface StrikeView {
  t: number;
  strikes: readonly ComingBlow[];
  /** the duel's clock against the effects' (×2) */
  pace: number;
  off: boolean;
}

/** what the effects reach of the arena */
export interface FxArena {
  /** who sits in the opponent's seat */
  foe: string;
  /** the skills both fighters bring: a spell or a protection among them is ready before the duel */
  skills: readonly string[];
  /** how far a fighter's guard reaches on its baked sheet (m), null on generated art */
  guardReach(who: FighterId): number | null;
  /** how far behind its place the body of the frame a fighter shows stands (m, positive away from the opponent) */
  bodyBehind(who: FighterId): number;
  lights: LightRig;
  shake(amount: number): void;
  /** the simulation's speed (the K.O.'s slow motion: the duel is over) */
  timeScale(scale: number): void;
  renderHeight(): number;
}

export interface CombatFx {
  /** the duel's events: what plays */
  onEvents(evs: ReadonlyArray<{ type: string } & Record<string, any>>, fighters: Record<FighterId, Actor>, tiers: number): void;
  /** every presentation step; `duel`: the harmful spells and marks the duel shows now (spells.ts) and the protections held (guards.ts), drawn on its own clock,
   *  and the blows about to land, for the drawings that announce theirs */
  present(dt: number, fighters: Record<FighterId, Actor>, charge: ChargeView | null, duel?: (SpellView & WardView & StrikeView) | null): void;
  /** what a fighter's tint is multiplied by while a blow of « L'éclat », a spell, a mark or Iron Skin (raised or held) colours it (null: nothing) */
  tint(who: FighterId): [number, number, number] | null;
  /** the framing's push onto a blow */
  pose(p: { dist: number; tx: number; ty: number }): void;
  /** a recipe played by hand on a fighter (a cinematic's beats, src/arena/cineDirector.ts): a blow's on the one it lands on, from the other; a charge's or a release's on
   *  the fighter itself */
  play(id: string, on: FighterId, from: FighterId, fighters: Record<FighterId, Actor>): void;
  /** what a cinematic's choreography adds round its blow (`cineRecipe`): a glint or dust on `on`, the `n`th cut of a flurry on it from `from`, in the skill's colour */
  cue(kind: 'glint' | 'dust' | 'cut', on: FighterId, from: FighterId, action: string, n: number, fighters: Record<FighterId, Actor>): void;
  /** how long before its blow a skill's drawing starts (0: on the blow): a cinematic plays it that much earlier */
  lead(id: string): number;
  /** a skill's colours (its recipe's element; the side's gold or forge-red without one of its own): a cinematic's void takes them */
  palette(action: string, who: FighterId): { edge: string; light: string };
}

interface Slot { src: LightSource; t: number; dur: number }

function overlay(css: string): HTMLDivElement {
  const el = document.createElement('div');
  el.style.cssText = `position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;${css}`;
  document.body.append(el);
  return el;
}

export function installCombatFx(scene: THREE.Scene, camera: THREE.Camera, params: URLSearchParams, arena: FxArena): CombatFx {
  FX_EXPOSURE.value = parseTime(params) ? EXPOSURE.day : EXPOSURE.night;
  const contact = measured(arena.foe, arena.guardReach);
  const flashEl = overlay(''), linesEl = overlay('-webkit-mask:radial-gradient(circle,transparent 38%,#000 72%);mask:radial-gradient(circle,transparent 38%,#000 72%)');
  const slots: Slot[] = [0, 1].map(() => {
    const src = arena.lights.add({ pos: [0, -5, 0], color: [1, 1, 1], intensity: 2, radius: 8, kind: 'steady', priority: 11 }, 'fx', 0);
    src.scale = src.targetScale = 0;
    return { src, t: 0, dur: 0 };
  });
  let flash = { t: 0, dur: 0, peak: 0 }, lines = { t: 0, dur: 0 }, punch = { t: 0, dur: 0, x: 0, amount: 0 }, slowLeft = 0, fxScale = 1, holdIn = 0, stress = -1, stressIn = 0;
  const hooks: FxHooks = {
    shake: (magnitude) => arena.shake(magnitude),
    flash: (color, opacity, duration = 0.18) => { flashEl.style.background = color; flash = { t: 0, dur: duration, peak: opacity }; },
    light: (position, color, intensity, duration, distance) => {
      const s = slots.reduce((a, b) => (a.dur <= 0 ? a : b.dur <= 0 ? b : a.t / a.dur > b.t / b.dur ? a : b));
      s.src.pos.copy(position); s.src.color.set(color); s.src.intensity = Math.min(2.8, intensity / 7); s.src.radius = distance * 0.8;
      s.t = 0; s.dur = duration;
    },
    slowmo: (scale, duration) => { fxScale = scale; slowLeft = duration; arena.timeScale(scale); },
    speedLines: (duration, color) => {
      linesEl.style.background = `repeating-conic-gradient(${color} 0 0.5deg,transparent 0.5deg 5deg,${color} 5deg 5.3deg,transparent 5.3deg 11deg)`;
      lines = { t: 0, dur: duration };
    },
    punch: (point, duration, hold) => { punch = { t: 0, dur: duration, x: point.x, amount: hold ? 1.5 : 1 }; },
  };
  const engine = new FxEngine(scene, camera, hooks), director = new FxDirector(engine);
  const spells = createSpells(scene, arena.lights, FX_EXPOSURE, arena.skills);
  const guards = createGuards(scene, arena.lights, FX_EXPOSURE, arena.skills, arena.bodyBehind);
  const supports = createSupports(scene, arena.lights, FX_EXPOSURE, arena.skills, arena.bodyBehind);
  // fewer particles and less light under the reduced motion, the game's own setting, never the system's (the operator's rule of 2026-11-03; RG-5,
  // journal Passe RG2: the operator's Windows, animations off, played every duel reduced until then)
  engine.reduced = reducedMotion();
  onSettings((s) => { engine.reduced = s.reducedMotion; });
  // drawn once under the loading screen (the boot's frame), hidden at the first step
  let warm = true;
  engine.warm(new THREE.Vector3(0, -3, 0), eclatsOf(arena.skills));
  const unit = (a: Actor): FxUnitRef => ({ position: a.pos, height: FIGURE_H });
  const other = (who: FighterId): FighterId => (who === 'ren' ? 'marek' : 'ren');
  // a recipe from one fighter toward another: the engine's steps through the director, a protection's to guards.ts, on the one who raises it, a support's to supports.ts
  const run = (r: FxRecipe, F: Record<FighterId, Actor>, source: FighterId, target: FighterId, reach?: number) => {
    for (const step of r.steps) {
      if (step.kind === 'guard') guards.cast(step.p!.shape as GuardShape, source);
      else if (step.kind === 'support') supports.cast(step.p!.shape as SupportShape, source);
    }
    director.play(r, { source: unit(F[source]), target: unit(F[target]), contact: reach });
  };
  // the one a blow of « L'éclat » lands on lights up in its colour (eclat.ts): the last blow on each fighter, on the effects' clock
  const lit: Partial<Record<FighterId, { shape: EclatShape; element: string; t: number }>> = {};
  const blow = (r: FxRecipe, F: Record<FighterId, Actor>, to: FighterId) => {
    const mark = r.steps.find((s) => s.kind === 'eclat');
    if (mark) lit[to] = { shape: mark.p!.shape as EclatShape, element: r.element, t: 0 };
    run(r, F, other(to), to, contact[to]);
  };
  /** what a fighter does on itself (a ward, a boost, a sign): every step of such a recipe is laid on the source */
  const self = (r: FxRecipe, F: Record<FighterId, Actor>, who: FighterId) => run(r, F, who, who);
  let fighters: Record<FighterId, Actor> | null = null;
  // nothing of the guards shows in a cinematic's void nor once the duel is over; what each fighter holds
  let veiled = false, holding: WardView | null = null;
  // the blows whose drawing already started, ahead of their landing
  const ahead = new Set<string>();

  const advance = (dt: number, charge: ChargeView | null, F: Record<FighterId, Actor>) => {
    if (slowLeft > 0) { slowLeft -= dt; if (slowLeft <= 0) { fxScale = 1; arena.timeScale(1); } }
    engine.pointScale = arena.renderHeight() * 0.83;
    engine.update(dt * fxScale);
    guards.update(dt * fxScale, F, camera, engine.reduced, veiled, holding);
    supports.update(dt * fxScale, F, camera, engine.reduced, veiled);
    for (const l of Object.values(lit)) l.t += dt * fxScale;
    // the charge held breathes, at the level of the tier a release launches (or of the one that waits, V2-2)
    const idx = charge ? (charge.held ? charge.launch : charge.waiting) : -1, level = charge ? chargeLevel(idx, charge.tiers.length) : 0;
    if (level > 0) { holdIn -= dt; if (holdIn <= 0) { holdIn = HOLD_BREATH; self(RECIPES[`hold${level}`], F, 'ren'); } } else holdIn = 0;
    for (const s of slots) {
      if (s.dur <= 0) continue;
      s.t += dt * fxScale;
      const k = s.t / s.dur, v = k >= 1 ? 0 : k < 0.12 ? k / 0.12 : Math.pow(1 - (k - 0.12) / 0.88, 1.6);
      s.src.scale = s.src.targetScale = v;
      if (k >= 1) s.dur = 0;
    }
    if (flash.dur > 0) { flash.t += dt; const k = flash.t / flash.dur; flashEl.style.opacity = String(k >= 1 ? 0 : flash.peak * (1 - k)); if (k >= 1) flash.dur = 0; }
    if (lines.dur > 0) { lines.t += dt; const k = lines.t / lines.dur; linesEl.style.opacity = String(k >= 1 ? 0 : 0.5 * (1 - k * k)); linesEl.style.transform = `rotate(${Math.floor(lines.t * 30) * 7}deg) scale(1.6)`; if (k >= 1) lines.dur = 0; }
    if (punch.dur > 0) { punch.t += dt; if (punch.t >= punch.dur) punch.dur = 0; }
  };

  const fx: CombatFx = {
    onEvents(evs, F, tiers) {
      // a protection Ren raises on this step: the release that casts it and the charge that starts with it are told without their halos
      const warding = evs.some((e) => e.type === 'effect' && e.who === 'ren' && !!GUARD_OF[drawsOf(e.action as string)]);
      for (const e of evs) {
        if (e.type === 'impact') {
          const to = e.to as FighterId, heavy = e.kind === 'heavy' || e.damage >= 20;
          // an enchaînement's later blows (the duel played by the computer: `follow`) draw their side's plain light blow, the action's own recipe on its first
          // blow only (a shock ring appears once, on the blow: lot 4, journal Passe LC6)
          if (e.result === 'hit') { if (e.follow || !ahead.delete(blowKey(e.from, e.action, e.line))) blow(e.crit ? blowRecipe(e.from === 'ren' ? 'heavy' : 'm_heavy', 'heavy', e.from) : e.follow ? blowRecipe('', 'light', e.from) : blowRecipe(e.action, e.kind, e.from), F, to); }
          else if (e.result === 'guarded') blow(RECIPES[heavy ? 'guardHeavy' : 'guard'], F, to);
          else if (e.result === 'guardbreak') blow(RECIPES.break, F, to);
        } else if (e.type === 'clash') blow(RECIPES[e.kind === 'light' ? 'guard' : 'guardHeavy'], F, e.to as FighterId);
        // a parry (lot 2 of « La Brute »): a big blow guarded on the parrier, the guard's recipe
        else if (e.type === 'parry') blow(RECIPES.guardHeavy, F, e.who as FighterId);
        else if (e.type === 'break') blow(RECIPES.break, F, e.who);
        else if (e.type === 'ko') blow(RECIPES.ko, F, e.who);
        // a harmful spell has gone from its caster to its target while the charge ended (spells.ts, on the duel's clock): where it takes hold, the arena shakes a little
        else if (e.type === 'effect' && SPELL_OF[e.action as string]) arena.shake(0.35);
        else if (e.type === 'effect') self(effectRecipe(e.action, e.family), F, e.who as FighterId);
        // the form of the day's sign at the start of the bout (LC6-7 « Les deux signes », journal Passe LC7)
        else if (e.type === 'formSign') self(formRecipe(e.sign, e.who), F, e.who as FighterId);
        // a harmful state taking hold (GE-9): an approved recipe borrowed on the fighter it takes hold of; a spell's state is its own drawing's (spells.ts)
        else if (e.type === 'state') { const r = SPELL_OF[e.action as string] ? undefined : STATE_LOOKS[e.state as string]; if (r) self(r, F, e.who as FighterId); }
        else if (e.type === 'chargeTier') { const level = chargeLevel(e.idx, tiers); if (e.open && level > 0) { const r = RECIPES[`charge${level}`]; director.play(warding || guards.rising('ren') ? haloless(r) : r, { source: unit(F.ren), target: unit(F.marek) }); } }
        else if (e.type === 'chargeRelease') { if (e.ok && e.idx >= 1 && !(e as { spell?: boolean }).spell) self(warding ? haloless(RECIPES.release) : RECIPES.release, F, 'ren'); }
        else if (e.type === 'reset') { engine.clear(); guards.clear(); supports.clear(); ahead.clear(); delete lit.ren; delete lit.marek; flash.dur = lines.dur = punch.dur = 0; flashEl.style.opacity = linesEl.style.opacity = '0'; slowLeft = 0; fxScale = 1; arena.timeScale(1); for (const s of slots) { s.dur = 0; s.src.scale = s.src.targetScale = 0; } }
      }
    },
    present(dt, F, charge, view = null) {
      fighters = F;
      spells.update(view, F, camera, engine.reduced);
      veiled = !!view?.off;
      holding = view;
      if (warm) { warm = false; engine.settle(); }
      if (import.meta.env.DEV && stress >= 0) {
        dt = 1 / 60; stressIn -= dt;
        if (stressIn <= 0) { stressIn = 0.3; const r = RECIPES[STRESS[stress++ % STRESS.length]]; if (r.id.startsWith('charge')) director.play(r, { source: unit(F.ren), target: unit(F.marek) }); else blow(r, F, 'marek'); }
      }
      advance(dt, charge, F);
      if (view && !view.off) for (const { blow: b, recipe } of aheadOf(view.strikes, view.t, view.pace, ahead)) { ahead.add(blowKey(b.who, b.action, b.land)); blow(recipe, F, other(b.who as FighterId)); }
    },
    lead: (id) => recipeOf(id)?.lead ?? 0,
    play(id, on, from, F) {
      // a cinematic names its skill: its own recipe, or the one it borrows (without that second half a borrower drew nothing, journal Passe VX21)
      const r = recipeOf(id); if (!r) return;
      if (/^(charge|hold|release)/.test(id)) director.play(r, { source: unit(F[on]), target: unit(F[on === 'ren' ? 'marek' : 'ren']) });
      else if (on !== from) blow(r, F, on);
      else self(r, F, on);
    },
    cue(kind, on, from, action, n, F) {
      const r = cineRecipe(kind, recipeOf(action)?.element ?? (from === 'ren' ? 'gold' : 'fire'), n);
      if (kind === 'cut') run(r, F, from, on, contact[on]);
      else self(r, F, on);
    },
    palette(action, who) { const P = FX_PALETTES[recipeOf(action)?.element ?? (who === 'ren' ? 'gold' : 'fire')]; return { edge: P.edge, light: P.light }; },
    tint(who) {
      const l = lit[who];
      let out = l ? eclatTint(l.shape, l.element, l.t, engine.reduced) : null;
      for (const c of [spells.tint(who), guards.tint(who), supports.tint(who)]) if (c) out = out ? [out[0] * c[0], out[1] * c[1], out[2] * c[2]] : c;
      return out;
    },
    pose(p) {
      if (punch.dur <= 0) return;
      const k = punch.t / punch.dur, e = (k < 0.14 ? k / 0.14 : 1 - (k - 0.14) / 0.86) * punch.amount;
      p.dist -= 1.5 * e; p.tx += punch.x * 0.12 * e; p.ty -= 0.1 * e;
    },
  };
  if (import.meta.env.DEV) Object.assign(window, { __fx: {
    recipes: [...Object.keys(RECIPES), ...Object.keys(OWN_RECIPES)],
    /** a recipe by hand, on the fighter it lands on (the charge's and a fighter's own on that fighter) */
    play: (id: string, who: FighterId = 'marek') => { const r = RECIPES[id] ?? OWN_RECIPES[id] ?? FORM_RECIPES[id] ?? (id.startsWith('state:') ? STATE_RECIPES[id.slice(6)] : undefined) ?? (id === 'cineGlint' ? cineRecipe('glint', 'gold') : id === 'cineDust' ? cineRecipe('dust', 'gold') : id.startsWith('cineCut') ? cineRecipe('cut', 'gold', Number(id.slice(7) || 0)) : undefined); if (!r) throw new Error(`no recipe "${id}"`); if (fighters) { if (r.steps.some((step) => step.kind === 'guard' || step.kind === 'support' || (step.anchor ?? '').startsWith('source')) || /^(charge|hold|release)/.test(id)) self(r, fighters, who); else blow(r, fighters, who); } },
    /** fixed steps, for captures */
    step: (seconds: number) => { if (!fighters) return; for (let t = 0; t < seconds - 1e-6; t += 1 / 120) advance(1 / 120, null, fighters); },
    clear: () => { engine.clear(); guards.clear(); supports.clear(); delete lit.ren; delete lit.marek; stress = -1; },
    stress: () => { stress = 0; },
    active: () => engine.activeCount,
    /** the form of the day's sign on a fighter (journal Passe LC7), for captures */
    form: (sign: 'up' | 'down', who: FighterId = 'ren') => { if (fighters) self(formRecipe(sign, who), fighters, who); },
  } });
  return fx;
}
