// The version 2's duel effects, in the manner of RPGThreeJS (journal Passes FX2 / FX5): the recipes are data the tests read here, the director plays them on a
// recording engine; the engine's materials keep the scene's mask, and only a duel under the version 2's rules reaches them. Oracles are written here from
// the operator's decisions, not read from the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const R = await load('/src/arena/fx/fxRecipes.ts');
const D = await load('/src/arena/fx/FxDirector.ts');
const K = await load('/src/combat/skillbook.ts');
const V = await load('/src/combat/v2duel.ts');
const G = await load('/src/arena/dynamicView.ts');
const C = await load('/src/arena/fx/combatFx.ts');
const P = await load('/src/arena/fx/fxPalettes.ts');
const E = await load('/src/arena/fx/eclatShapes.ts');
const T = await load('/src/arena/fx/eclat.ts');
const THREE = await load('three');
const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const AV = await load('/src/arena/autoView.ts');
const CI = await load('/src/arena/cine.ts');
const ST = await load('/src/combat/stats.ts');
const SP = await load('/src/arena/fx/spellShapes.ts');

const STEP_KINDS = new Set(['slash', 'eclat', 'star', 'burst', 'ring', 'pillar', 'streak', 'bolt', 'shards', 'dome', 'orb', 'motes', 'smoke', 'glow', 'decal', 'light', 'converge', 'orbit', 'fissure', 'shake', 'flash', 'slowmo', 'speedLines', 'punch', 'guard', 'support']);
const recipes = Object.values(R.RECIPES);

/** an engine that records what the director asks of it, run at once */
function recorder() {
  const calls = [], hooks = {};
  for (const h of ['shake', 'flash', 'slowmo', 'speedLines', 'punch', 'light']) hooks[h] = (...a) => calls.push([h, ...a]);
  const engine = new Proxy({ hooks, palette: (e) => P.FX_PALETTES[e], after: (_t, fn) => fn() }, {
    get: (t, k) => (k in t ? t[k] : (...a) => { calls.push([k, ...a]); return undefined; }),
  });
  return { engine, calls };
}
const unit = (x) => ({ position: new THREE.Vector3(x, 0, 0), height: 2.75 });

test('every recipe is well formed: known steps, known colours, a positive length, every step before its end', () => {
  assert.ok(recipes.length >= 30, `${recipes.length} recipes`);
  for (const r of recipes) {
    assert.equal(R.RECIPES[r.id], r);
    assert.ok(P.FX_PALETTES[r.element], `${r.id}: ${r.element}`);
    assert.ok(r.duration > 0 && r.steps.length > 0, r.id);
    for (const s of r.steps) {
      assert.ok(STEP_KINDS.has(s.kind), `${r.id}: ${s.kind}`);
      assert.ok(s.at >= 0 && s.at < r.duration, `${r.id}: ${s.kind} at ${s.at}`);
      if (s.element) assert.ok(P.FX_PALETTES[s.element], `${r.id}: ${s.element}`);
    }
  }
});

test('every action of the duel plays its own recipe: each skill of the book and each rival\'s has one, the plain blows each side theirs', () => {
  // (a town fighter's skill borrowed another's recipe, the operator's NC-10, journal Passe SK4; since journal Passe VX25 each has a drawing of its own and keeps
  // the borrowed sound: the operator's VX-4 and « il faut finaliser et s'assurer que tout les effets competences combat soient traites »)
  for (const id of [...Object.keys(K.SKILL_BOOK), 't1', 't2', 't3', 't4', 'd1', 's1']) assert.ok(R.recipeOf(id), `no recipe for ${id}`);
  assert.deepEqual(['n_grace', 'n_disarm', 'n_wrist'].map((id) => R.blowRecipe(id, 'skill', 'ren').id), ['n_grace', 'n_disarm', 'n_wrist']);
  assert.deepEqual([R.effectRecipe('n_sidestep', 'defensive').id, R.effectRecipe('n_wind', 'support').id], ['n_sidestep', 'n_wind']);
  assert.ok(Object.keys(V.FOE_SKILLS).length >= 17);
  for (const id of Object.keys(V.FOE_SKILLS)) assert.ok(R.RECIPES[id], `no recipe for ${id}`);
  for (const [foe, f] of Object.entries(V.V2_FOES)) for (const k of f.skills.list) assert.ok(R.RECIPES[k.id], `${foe}: no recipe for ${k.id}`);
  assert.equal(R.blowRecipe('light', 'light', 'ren').id, 'light');
  assert.equal(R.blowRecipe('heavy', 'heavy', 'ren').id, 'heavy');
  assert.equal(R.blowRecipe('m_slash', 'light', 'marek').id, 'm_slash');
  // an action with no recipe falls back on the plain blow of its weight and side
  assert.equal(R.blowRecipe('unknown', 'heavy', 'marek').id, 'm_heavy');
  assert.equal(R.blowRecipe('unknown', 'light', 'ren').id, 'light');
  assert.equal(R.effectRecipe('unknown', 'defensive').id, 'd1');
  assert.equal(R.effectRecipe('unknown', 'support').id, 's1');
});

test('slow motion on the K.O. only: the time of the duel never stops', () => {
  assert.deepEqual(recipes.filter((r) => r.steps.some((s) => s.kind === 'slowmo')).map((r) => r.id), ['ko']);
});

test('a shock ring appears once, on the blow: nothing circular fires after it', () => {
  for (const r of recipes) {
    const blow = r.steps.find((s) => s.kind === 'star' || s.kind === 'eclat')?.at ?? 0;
    assert.deepEqual(r.steps.filter((s) => s.kind === 'ring' && !s.p?.inward && s.at > blow + 0.16), [], r.id);
    assert.ok(r.steps.filter((s) => s.kind === 'ring' && !s.p?.inward).length <= 1, `${r.id}: two rings`);
  }
});

// « L'éclat » (journal Passes VX10 / VX11): the operator's « je veux une style unique mais des vfx varies », « Oui ca j'aime beaucoup », « Oui, construis-les »
const RIVALS_OF = { m_ironfall: 'chute', m_smite: 'temple', m_wild: 'sauvage', m_cleave: 'nord', m_riposte: 'riposte', m_shoulder: 'epaule', m_lunge: 'lame' };
/** the shapes of the shared effects (src/arena/fx/baseShapes.ts, journal Passe VX28) */
const BASE_IDS = ['parade', 'rupture', 'ko', 'lueur', 'charge', 'attente', 'signe', 'etat', 'coupe', 'poussiere'];
const ECLAT_OF = { light: 'simple', m_slash: 'simple', heavy: 'lourd', m_heavy: 'lourd', t1: 'taille', t2: 'fente', t3: 'tourbillon', t4: 'estoc', ...RIVALS_OF };
// the attack skills that wore another's shape have their own (journal Passe VX25)
const SKILLS_OF = { k_sunder: 'breche', k_feint: 'feinte', n_grace: 'grace', n_disarm: 'desarme', n_wrist: 'poignet', q_last: 'sursaut', c_counter: 'contre', c_topple: 'bascule', c_allin: 'tout', c_burst: 'detonation', c_chain: 'foulee', c_bash: 'bouclier', c_first: 'sang',
  // the five supers of journal Passe SU2
  b_rend: 'fendarmure', b_wind: 'haletant', b_hobble: 'jarret', b_crack: 'brisegarde', b_daze: 'assomme' };

test('the plain blows of both sides and every attack skill are « L\'éclat »: one drawing on the blow, a shape per attack, nothing else drawn beside it', () => {
  const every = { ...ECLAT_OF, ...SKILLS_OF }, all = { ...R.RECIPES, ...R.OWN_RECIPES };
  // (the shared effects of baseShapes.ts, a blow stopped, a charge…, are in their own test below)
  const shared = (r) => r.steps.some((s) => s.kind === 'eclat' && BASE_IDS.includes(s.p.shape));
  assert.deepEqual(Object.values(all).filter((r) => r.steps.some((s) => s.kind === 'eclat') && !shared(r)).map((r) => r.id).sort(), Object.keys(every).sort());
  for (const [id, shape] of Object.entries(every)) {
    const steps = all[id].steps, drawn = steps.filter((s) => s.kind === 'eclat');
    assert.equal(drawn.length, 1, id);
    assert.deepEqual([drawn[0].p.shape, drawn[0].at, drawn[0].anchor], [shape, 0, 'target'], id);
    // what is left beside it lights the arena or moves the camera; no crescent, star, spark, ring, pillar, streak, bolt nor flash over the screen
    assert.deepEqual(steps.filter((s) => !['eclat', 'light', 'shake', 'punch'].includes(s.kind)), [], id);
    assert.equal(steps.filter((s) => s.kind === 'light').length, 1, id);
    assert.ok(all[id].duration >= E.ECLAT_SHAPES[shape].duration, `${id}: the recipe outlasts its drawing`);
  }
  // thirty-one attacks, thirty-one shapes: no skill wears another's
  assert.equal(new Set(Object.values(every)).size, 31);
  assert.deepEqual(Object.keys(E.ECLAT_SHAPES).filter((k) => !BASE_IDS.includes(k)).sort(), [...new Set(Object.values(every))].sort());
  for (const [id, shape] of Object.entries(SKILLS_OF)) assert.equal(R.blowRecipe(id, 'skill', 'ren').steps[0].p.shape, shape, id);
});

test('every skill of the duel has a drawing of its own: attack, ward, support or spell, no two the same', () => {
  const ids = [...new Set([...Object.keys(K.SKILL_BOOK), 't1', 't2', 't3', 't4', 'd1', 's1', ...Object.keys(V.FOE_SKILLS)])];
  const drawing = (id) => {
    if (SP.SPELL_OF[id]) return `spell ${SP.SPELL_OF[id]}`;
    const d = R.recipeOf(id)?.steps.find((s) => ['eclat', 'guard', 'support'].includes(s.kind));
    return d ? `${d.kind} ${d.p.shape}` : null;
  };
  const by = new Map();
  for (const id of ids) { assert.ok(drawing(id), `${id}: no drawing`); by.set(drawing(id), [...(by.get(drawing(id)) ?? []), id]); }
  assert.deepEqual([...by.values()].filter((v) => v.length > 1), []);
  assert.ok(ids.length >= 40, `${ids.length} skills`);
});

test('the skills\' own attacks: those that wind up before they land announce it, the shake on their contact', () => {
  const OWN_LEADS = { k_feint: 0.14, n_grace: 0.07, n_disarm: 0.07, q_last: 0.33, c_counter: 0.15, c_topple: 0.15, c_allin: 0.27, c_burst: 0.12, c_chain: 0.22, b_rend: 0.05, b_wind: 0.045, b_hobble: 0.05, b_crack: 0.14, b_daze: 0.045 };
  const all = { ...R.RECIPES, ...R.OWN_RECIPES };
  for (const id of Object.keys(SKILLS_OF)) {
    const r = all[id], shake = r.steps.filter((x) => x.kind === 'shake');
    assert.equal(r.lead ?? 0, OWN_LEADS[id] ?? 0, id);
    assert.equal(shake.length, 1, id);
    assert.ok(Math.abs(shake[0].at - (r.lead ?? 0)) <= 0.06 + 1e-9, `${id}: the shake on its contact`);
  }
});

test('« L\'éclat »: each shape its own gesture, a second at most, drawn in strands of light over the scene\'s mask, the same each time', () => {
  const defs = Object.entries(E.ECLAT_SHAPES);
  assert.equal(new Set(defs.map(([, d]) => d.glsl)).size, 31 + BASE_IDS.length);
  for (const [id, d] of defs) {
    // (the K.O.'s, the one drawing played in slow motion, lasts a second and a half: the duel is over)
    assert.ok(d.duration > 0 && d.duration <= (id === 'ko' ? 1.5 : 1) && d.size <= (id === 'ko' ? 6.5 : 6) && d.y > 0, id);
    assert.ok(/void drawFx\(vec2 p, float t, int L, float px\) \{\n\s*begin\(t, p, px\);/.test(d.glsl) && /shine\(/.test(d.glsl), `${id}: drawn by the common style`);
    assert.ok(!/paint\(|sampler2D/.test(d.glsl), `${id}: no flat fill, no sheet`);
    for (const [from, to] of d.flash) assert.ok(from >= 0 && to > from && to < d.duration, `${id}: the target lit within the effect`);
    assert.ok(d.light.at < d.duration && P.FX_PALETTES[d.light.element], id);
    for (const colours of [d.colours, d.foe ?? d.colours]) assert.ok(Object.values(colours).every((n) => Number.isInteger(n) && n >= 0 && n <= 0xffffff), id);
  }
  // one square, over whoever stands there: nothing of an attack goes behind a body (journal Passe VX15)
  for (const [id, d] of defs) {
    const m = T.eclatMaterial(id, 'steel', false, { value: 1 }, false);
    assert.ok(!('depth' in d) && m.depthTest === false && m.uniforms.uPass.value === 0, id);
  }
  // Ren's plain blows in the amber, a rival's in the forge red
  for (const id of ['simple', 'lourd']) {
    assert.equal(T.eclatColours(id, 'steel'), E.ECLAT_SHAPES[id].colours);
    assert.equal(T.eclatColours(id, 'fire'), E.ECLAT_SHAPES[id].foe);
  }
  const src = ['eclat', 'eclatShapes', 'rivalShapes', 'skillShapes'].map((f) => fs.readFileSync(path.join(ROOT, `src/arena/fx/${f}.ts`), 'utf8')).join('');
  assert.ok(/maskSafeBlending\('normal', true\)/.test(src) && !/THREE\.(Additive|Normal)Blending/.test(src), 'the scene\'s mask');
  assert.ok(!/Math\.random\(/.test(src), 'the same each time');
  assert.match(fs.readFileSync(path.join(ROOT, 'src/arena/fx/FxEngine.ts'), 'utf8'), /for \(const shape of shapes\) this\.eclat\(at, shape, 'steel'\);\r?\n\s*this\.held/, 'each program drawn once under the loading screen');
  assert.match(fs.readFileSync(path.join(ROOT, 'src/arena/fx/combatFx.ts'), 'utf8'), /engine\.warm\(new THREE\.Vector3\(0, -3, 0\), eclatsOf\(arena\.skills\)\)/, 'the shapes this duel can draw');
  for (const gone of ['src/arena/fx/inkBlow.ts', 'src/arena/fx/inkCut.ts']) assert.ok(!fs.existsSync(path.join(ROOT, gone)), `${gone} left the game`);
  assert.ok(!/fxtrial|createInkCuts/.test(fs.readFileSync(path.join(ROOT, 'src/arena/fx/combatFx.ts'), 'utf8')), 'the trial of the ink crescents is gone');
  // the strands' noise is read from an image built by code, one for every program (computed in each stroke it doubled the compile time)
  const [a, b] = ['simple', 'estoc'].map((id) => T.eclatMaterial(id, 'steel', false, { value: 1 }, false).uniforms.uNoise.value);
  assert.ok(a === b && a.image.width === 256 && a.image.height === 256 && a.image.data.length === 65536);
  assert.ok(new Set(a.image.data).size > 200, 'a noise, not a flat');
});

test('« L\'éclat »: the target lights up in the attack\'s colour while its spans last; milder and once under the reduced motion, which also thins what flies', () => {
  const on = T.eclatTint('simple', 'steel', 0.05, false), off = [T.eclatTint('simple', 'steel', 0, false), T.eclatTint('simple', 'steel', 0.2, false)];
  assert.deepEqual(off, [null, null]);
  assert.ok(on[0] > on[2] && on[0] > 1, 'warm for the plain blow');
  assert.ok(T.eclatTint('tourbillon', 'wind', 0.25, false) && !T.eclatTint('tourbillon', 'wind', 0.25, true), 'three flashes, one under the reduced motion');
  const calm = T.eclatTint('simple', 'steel', 0.05, true);
  assert.ok(calm[0] < on[0], 'milder');
  for (const id of ['simple', 'lourd', 'taille', 'tourbillon', 'estoc', ...Object.values(RIVALS_OF), ...Object.values(SKILLS_OF)]) assert.ok(/uFew/.test(E.ECLAT_SHAPES[id].glsl), `${id}: calmer under the reduced motion`);
});

test('« L\'éclat »: the director puts it at the target\'s feet, mirrored with the blow; a duel\'s arena lights its fighters with it', () => {
  const play = (id, from, to) => { const { engine, calls } = recorder(); new D.FxDirector(engine).play(R.RECIPES[id], { source: unit(from), target: unit(to) }); return calls.find((c) => c[0] === 'eclat'); };
  const right = play('heavy', -2, 2), left = play('m_heavy', 2, -2);
  assert.deepEqual([right[1].x, right[1].y, right[2], right[3], right[4].flip], [2, 0, 'lourd', 'steel', false]);
  assert.deepEqual([left[1].x, left[2], left[3], left[4].flip], [-2, 'lourd', 'fire', true]);
  assert.match(fs.readFileSync(path.join(ROOT, 'src/arena/ArenaApp.ts'), 'utf8'), /g = this\.combatFx\?\.tint\(id\) \?\? \[1, 1, 1\];\r?\n\s*a\.tint = \[/, 'the fighters\' own tint, multiplied');
});

// « Oui, mets-les » (journal Passe VX20): the trial of Passe VX19 in the game. Three drawings announce their blow: the mass falling, the halo and the lance
// coming down, the parry and the wrist's loop, so they start that long before it lands
const LEADS = { m_ironfall: 0.15, m_smite: 0.12, m_riposte: 0.15 };

test('the rivals\' attacks: the drawing\'s contact lights the target, the arena and shakes it; three announce their blow and start before it', () => {
  for (const [id, shape] of Object.entries(RIVALS_OF)) {
    const r = R.RECIPES[id], d = E.ECLAT_SHAPES[shape], lead = LEADS[id] ?? 0;
    assert.equal(r.lead ?? 0, lead, id);
    const shake = r.steps.filter((x) => x.kind === 'shake'), light = r.steps.find((x) => x.kind === 'light');
    assert.equal(shake.length, 1, id);
    if (lead) assert.deepEqual([shake[0].at, light.at, d.flash[0][0]], [lead, lead, lead], `${id}: the contact where the lead says`);
    else assert.ok(shake[0].at <= 0.25 && d.flash[0][0] <= 0.06, `${id}: on the blow`);
  }
  assert.deepEqual(recipes.filter((r) => r.lead).map((r) => r.id).sort(), [...Object.keys(LEADS), 'k_feint'].sort(), 'no other recipe announces but the Feint\'s false arc');
});

test('the shapes made ready under the loading screen: the blows both sides share, and those of the skills brought', () => {
  const ren = ['simple', 'lourd', 'taille', 'fente', 'tourbillon', 'estoc'];
  // and the shared effects every duel draws: a blow stopped, a gauge broken, the K.O., a charge, its release, the form's sign, a state; the cinematics' own only with a skill that plays one
  const common = ['parade', 'rupture', 'ko', 'lueur', 'charge', 'attente', 'signe', 'etat'];
  assert.deepEqual(R.eclatsOf([]).sort(), [...ren, ...common].sort());
  assert.deepEqual(R.eclatsOf(['m_cleave', 'd1', 'c_counter', 'm_cleave']).sort(), [...ren, ...common, 'nord', 'contre', 'coupe', 'poussiere'].sort());
  assert.deepEqual(R.eclatsOf(['c_counter']).sort(), [...ren, ...common, 'contre'].sort());
  for (const [id, shape] of Object.entries(RIVALS_OF)) assert.ok(R.eclatsOf([id]).includes(shape), id);
});

test('a drawing that announces starts its lead before the blow, once, on the effects\' clock at ×1 and ×2', () => {
  const coming = [{ who: 'marek', action: 'm_ironfall', land: 5 }, { who: 'marek', action: 'm_cleave', land: 5.05 }, { who: 'ren', action: 'c_counter', land: 5.02 }];
  const at = (t, pace, done = new Set()) => R.aheadOf(coming, t, pace, done).map((x) => [x.blow.action, x.recipe.id]);
  assert.deepEqual(at(4.84, 1), []);
  assert.deepEqual(at(4.851, 1), [['m_ironfall', 'm_ironfall']]);
  // a skill with a drawing of its own announces on its own lead
  assert.deepEqual(at(4.871, 1), [['m_ironfall', 'm_ironfall'], ['c_counter', 'c_counter']]);
  // at ×2 the duel runs twice as fast as the effects: twice as early on its clock
  assert.deepEqual(at(4.71, 2), [['m_ironfall', 'm_ironfall']]);
  assert.deepEqual(at(4.69, 2), []);
  assert.deepEqual(at(4.9, 1, new Set([R.blowKey('marek', 'm_ironfall', 5)])), [['c_counter', 'c_counter']]);
  assert.deepEqual(at(5.02, 1), [], 'a blow landed is no longer announced');
});

const duelOf = (foe, stage, seed, loadout) => {
  const ren = AD.autoRen({ ...ST.REN_BASE, hp: 324, atk: 17, def: 15 }, { loadout, levels: Object.fromEntries(loadout.map((id) => [id, 1])) }, { weapon: 'imported-blade' });
  const f = AD.autoFoe(foe, AD.autoRaceSheet(foe, stage, 1));
  return { ren, foe: f, result: AU.autoDuel(ren, f, seed, { log: true, trace: true }) };
};

test('the replay gives out each blow that lands before it lands, and tells it once with its line: the drawing announced is never drawn again', () => {
  const OWN = new Set(['charge', 'hit', 'guarded', 'dodged', 'ward', 'boost']);
  let announced = 0, onImpact = 0, doubles = 0;
  for (const [i, foe] of Object.keys(ST.RIVAL_SHEETS).entries()) for (const pace of [1, 2]) {
    const d = duelOf(foe, 1, 3 + i, i % 2 ? ['m_ironfall', 'c_counter', 'd1', 's1'] : ['m_smite', 't3', 'd1', 's1']), log = d.result.log;
    const rp = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
    // the oracle, from the script alone: a hit that is the first line of its fighter since its charge, and not missed
    const first = log.filter((e, k) => e.ev === 'hit' && !e.miss && log.slice(0, k).findLast((x) => x.who === e.who && OWN.has(x.ev))?.ev === 'charge');
    const seat = (who) => (who === d.ren.id ? 'ren' : 'marek');
    assert.deepEqual(rp.coming, first.map((e) => ({ who: seat(e.who), action: e.act, land: e.t })), foe);
    // the arena's frames (the replay's steps, then the effects), as combatFx plays them
    const done = new Set(), drawn = new Map();
    // each blow counted by what it is, whatever key the effects remember it by
    const blowOf = (who, action, line) => `${who} ${action} ${line}`;
    const draw = (id, how) => { if (drawn.has(id)) doubles++; else drawn.set(id, how); };
    for (let frame = 0; frame < 1e6 && !rp.over; frame++) {
      for (let k = 0; k < 2 * pace && !rp.over; k++) {
        rp.step(rp.D.dt);
        for (const e of rp.drain()) if (e.type === 'impact' && e.result === 'hit' && !e.follow) {
          if (!done.delete(R.blowKey(e.from, e.action, e.line))) draw(blowOf(e.from, e.action, e.line), 'impact');
        }
      }
      for (const s of rp.strikes()) assert.ok(s.land > rp.t, 'a blow told is no longer coming');
      if (!rp.over) for (const { blow, recipe } of R.aheadOf(rp.strikes(), rp.t, pace, done)) {
        done.add(R.blowKey(blow.who, blow.action, blow.land)); draw(blowOf(blow.who, blow.action, blow.land), 'ahead');
        assert.ok(blow.land - rp.t <= recipe.lead * pace + 1e-9 && blow.land - rp.t > recipe.lead * pace - 2.5 * pace / 120, `${blow.action}: ${(blow.land - rp.t).toFixed(3)} s ahead at ×${pace}`);
      }
    }
    for (const how of drawn.values()) how === 'ahead' ? announced++ : onImpact++;
    // a blow that announces is never left to its impact, in a duel played on without a cut
    for (const s of rp.coming) if (R.recipeOf(s.action)?.lead && s.land <= rp.t) assert.equal(drawn.get(blowOf(s.who, s.action, s.land)), 'ahead', `${foe} ${s.action} at ${s.land}`);
    // a cinematic's moment is one of these blows: the arena leaves it to the cinematic
    for (const m of CI.cineMoments(d.result, rp.fighters)) assert.ok(rp.coming.some((s) => s.who === m.who && Math.abs(s.land - m.t) < 1e-6), `${foe}: ${m.action} at ${m.t}`);
  }
  assert.equal(doubles, 0, 'each blow drawn once');
  // as the effects themselves do it
  const bound = fs.readFileSync(path.join(ROOT, 'src/arena/fx/combatFx.ts'), 'utf8');
  assert.ok(bound.includes('if (e.follow || !ahead.delete(blowKey(e.from, e.action, e.line))) blow('), 'a blow announced is not drawn again');
  assert.ok(bound.includes('aheadOf(view.strikes, view.t, view.pace, ahead)) { ahead.add(blowKey(b.who, b.action, b.land)); blow(recipe, F, other(b.who as FighterId)); }'), 'the announce');
  assert.ok(bound.includes('guards.clear(); supports.clear(); ahead.clear();'), 'a restarted duel forgets them');
  assert.ok(announced > 20 && onImpact > 200, `${announced} announced, ${onImpact} on impact`);
});

test('the arena leaves a cinematic its blow and announces nothing while one runs; the cinematic starts the drawing as early', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/arena/ArenaApp.ts'), 'utf8');
  assert.match(app, /const strikes = this\.cineRun \? \[\] : this\.auto\?\.strikes\(\)\.filter\(\(s\) => !\(this\.cineOn && this\.cineList\.some\(\(m\) => m\.who === s\.who && Math\.abs\(m\.t - s\.land\) < 1e-6\)\)\) \?\? \[\];/);
  assert.match(app, /strikes, pace: this\.speed/);
  assert.match(app, /lead: \(id\) => this\.combatFx\?\.lead\(id\) \?\? 0,/);
  const cine = fs.readFileSync(path.join(ROOT, 'src/arena/cineDirector.ts'), 'utf8');
  assert.match(cine, /if \(lead\) once\('announce', this\.hits\[0\] - lead, \(\) => host\.play\(m\.action, m\.to, m\.who\)\);/);
  assert.match(cine, /if \(i > 0 \|\| !lead\) host\.play\(/);
});

/** the effects as the arena installs them, on a page that only pretends: what they put in the scene is read there */
function installed(skills) {
  const had = { window: globalThis.window, document: globalThis.document };
  const any = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, set: () => true });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
  globalThis.document = { createElement: () => ({ style: {}, getContext: () => any }), body: { append() {} } };
  const scene = new THREE.Scene();
  const lamp = () => ({ pos: new THREE.Vector3(), color: new THREE.Color(), intensity: 0, radius: 0, scale: 0, targetScale: 0 });
  const fx = C.installCombatFx(scene, new THREE.PerspectiveCamera(), new URLSearchParams(), { foe: 'marek', skills, guardReach: () => null, bodyBehind: () => 0, lights: { add: lamp }, shake() {}, timeScale() {}, renderHeight: () => 720 });
  const drawings = () => { const out = []; scene.traverse((o) => { const u = o.material?.uniforms; if (u?.uNoise && u.uVif && u.uPass) out.push(o); }); return out; };
  const done = () => { for (const [k, v] of Object.entries(had)) if (v === undefined) delete globalThis[k]; else globalThis[k] = v; };
  return { fx, drawings, done };
}

// a cinematic plays its skill by name (src/arena/cineDirector.ts): the Finishing Blow and the Last Stand, which borrow the Estoc's drawing, drew nothing on
// their blow until journal Passe VX21
test('a cinematic\'s blow draws its skill, borrowed or not: every ultimate and every super', () => {
  const CINE = ['t3', 't4', 'm_ironfall', 'm_smite', 'm_wild', 'm_cleave', 'n_grace', 'q_last', 'b_rend', 'b_wind', 'b_hobble', 'b_crack', 'b_daze'];
  assert.deepEqual([...new Set([...Object.keys(K.SKILL_BOOK), 't1', 't2', 't3', 't4'])].filter((id) => ['ultimate', 'super'].includes(AD.skillRank(id))).sort(), [...CINE].sort(), 'those that can play one');
  const { fx, drawings, done } = installed(CINE);
  try {
    const F = { ren: { pos: new THREE.Vector3(-2.15, 0, 0) }, marek: { pos: new THREE.Vector3(2.15, 0, 0) } };
    for (const id of CINE) {
      const before = new Set(drawings());
      fx.play(id, 'marek', 'ren', F);
      const drawn = drawings().filter((o) => !before.has(o));
      assert.equal(drawn.length, 1, `${id}: its drawing`);
      const shape = R.recipeOf(id).steps.find((x) => x.kind === 'eclat').p.shape;
      assert.equal(drawn[0].material.uniforms.uVif.value.getHex(), E.ECLAT_SHAPES[shape].colours.vif, `${id}: the ${shape}'s`);
    }
  } finally { done(); }
});

test('the night\'s accent: Ren\'s blows and the opponent\'s stay in the amber, a guard stays cold', () => {
  assert.equal(R.RECIPES.light.element, 'steel'); assert.equal(R.RECIPES.heavy.element, 'steel');
  assert.equal(R.RECIPES.m_slash.element, 'fire'); assert.equal(R.RECIPES.m_heavy.element, 'fire');
  assert.equal(R.RECIPES.guard.element, 'sky'); assert.equal(R.RECIPES.guardHeavy.element, 'sky');
});

test('the charge grows with its level, and the tiers map to its levels', () => {
  // the drawing is one shape whose variant is the level: more points drawn in at each, a closing arc from the second, a column at the third (the shader says so)
  assert.deepEqual([1, 2, 3].map((n) => R.RECIPES[`charge${n}`].steps.find((s) => s.kind === 'eclat').p.kind), [1, 2, 3]);
  assert.deepEqual([1, 2, 3].map((n) => R.RECIPES[`hold${n}`].steps.find((s) => s.kind === 'eclat').p.kind), [1, 2, 3]);
  const g = E.ECLAT_SHAPES.charge.glsl;
  assert.ok(/lvl > 1\.5/.test(g) && /lvl > 2\.5/.test(g) && /fi > 4\.5 \+ 2\.0 \* \(lvl - 1\.0\)/.test(g));
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) => R.chargeLevel(i, 6)), [0, 1, 2, 2, 3, 3]);
  assert.deepEqual([0, 1, 2, 3].map((i) => R.chargeLevel(i, 4)), [0, 1, 2, 3]);
  assert.deepEqual([0, 1, 2].map((i) => R.chargeLevel(i, 3)), [0, 1, 2]);
  assert.equal(R.chargeLevel(-1, 6), 0);
});

test('the director places a recipe on the fighters: the chest of the target, a cut mirrored with the blow, the contact before the guard', () => {
  const play = (r, from, to, contact) => { const { engine, calls } = recorder(); new D.FxDirector(engine).play(typeof r === 'string' ? R.RECIPES[r] : r, { source: unit(from), target: unit(to), contact }); return calls; };
  // no skill's recipe draws a bare cut any more (the Breach has its own drawing since journal Passe VX25): one written here, a cut, a star and its sparks
  const CUT = { id: 'cut', element: 'earth', duration: 1, steps: [{ at: 0, kind: 'slash', anchor: 'targetChest', p: { size: 3.4, angle: 0 } }, { at: 0, kind: 'star', anchor: 'targetChest', p: {} }, { at: 0, kind: 'burst', anchor: 'targetChest', p: { count: 20, spray: 'through' } }] };
  const right = play(CUT, -2, 2), left = play(CUT, 2, -2);
  const star = right.find((c) => c[0] === 'impactStar'), cutR = right.find((c) => c[0] === 'slash'), cutL = left.find((c) => c[0] === 'slash');
  assert.equal(star[1].x, 2); assert.ok(Math.abs(star[1].y - 2.75 * 0.55) < 1e-9);
  assert.equal(cutR[3].flip, false); assert.equal(cutL[3].flip, true);
  // the contact stands before the guard, on the attacker's side, whichever side it is
  // (a blow stopped is the shared drawing of baseShapes.ts, laid on the floor at the contact: the square's centre is its own height above)
  const g = play('guard', 2, -2, 0.7).find((c) => c[0] === 'eclat'), h = play('guard', -2, 2, 1).find((c) => c[0] === 'eclat');
  assert.ok(Math.abs(g[1].x - (-2 + 0.7)) < 1e-9); assert.ok(Math.abs(h[1].x - (2 - 1)) < 1e-9);
  assert.deepEqual([g[2], g[4].flip, h[4].flip], ['parade', true, false]);
  // sparks are thrown on along the blow, and back from a guard
  assert.ok(right.find((c) => c[0] === 'burst')[3].direction.x > 0); assert.ok(left.find((c) => c[0] === 'burst')[3].direction.x < 0);
  // the light takes the palette's colour
  assert.equal(play('light', -2, 2).find((c) => c[0] === 'light')[2], P.FX_PALETTES.steel.light);
});

// the shared effects (journal Passe VX28; the operator's « le plus important est que tous les effets ont ete retravailler et son adapte a notre ligne directrice generale »)
test('the effects every duel shares are « L\'éclat » too: a blow stopped, a gauge broken, the K.O., a charge and its release, the form\'s sign, a state, a cinematic\'s additions', () => {
  const OLD = ['star', 'burst', 'ring', 'pillar', 'streak', 'bolt', 'shards', 'dome', 'orb', 'motes', 'glow', 'decal', 'converge', 'orbit', 'fissure', 'speedLines', 'flash', 'slash'];
  // each: its recipe's id (the sound's), the shape, the anchor, the variant
  const SHARED = [
    [R.RECIPES.guard, 'parade', 'contactGround', 0], [R.RECIPES.guardHeavy, 'parade', 'contactGround', 1], [R.RECIPES.break, 'rupture', 'target', 0], [R.RECIPES.ko, 'ko', 'target', 0],
    [R.RECIPES.release, 'lueur', 'source', 0], [R.RECIPES.charge1, 'charge', 'source', 1], [R.RECIPES.charge2, 'charge', 'source', 2], [R.RECIPES.charge3, 'charge', 'source', 3],
    [R.RECIPES.hold1, 'attente', 'source', 1], [R.RECIPES.hold2, 'attente', 'source', 2], [R.RECIPES.hold3, 'attente', 'source', 3],
    [R.FORM_RECIPES.formUp, 'signe', 'source', 0], [R.FORM_RECIPES.formUpFoe, 'signe', 'source', 0], [R.FORM_RECIPES.formDown, 'signe', 'source', 1],
    ...Object.values(R.STATE_RECIPES).map((r, i) => [r, 'etat', 'source', i]),
    [R.cineRecipe('glint', 'gold'), 'lueur', 'source', 1], [R.cineRecipe('dust', 'gold'), 'poussiere', 'source', 0], ...[0, 1, 2, 3, 4].map((n) => [R.cineRecipe('cut', 'gold', n), 'coupe', 'target', n % 4]),
  ];
  for (const [r, shape, anchor, kind] of SHARED) {
    const drawn = r.steps.filter((s) => s.kind === 'eclat');
    assert.equal(drawn.length, 1, r.id);
    assert.deepEqual([drawn[0].p.shape, drawn[0].anchor, drawn[0].p.kind, drawn[0].at], [shape, anchor, kind, 0], r.id);
    // nothing of the first primitives is left (a star, a ring, an orb, a cloud of points, a flash over the screen): the light, the push and the shake, and the smoke of a body that falls
    assert.deepEqual(r.steps.filter((s) => OLD.includes(s.kind)), [], r.id);
    assert.ok(r.duration >= E.ECLAT_SHAPES[shape].duration || ['ko', 'break'].includes(r.id), `${r.id}: the recipe outlasts its drawing`);
  }
  // the whole table: ten shapes, each with its own gesture, in its element's colours, and a variant read by the shader where there are several
  assert.deepEqual(BASE_IDS.every((id) => E.ECLAT_SHAPES[id].palette === 'element'), true);
  for (const id of ['parade', 'charge', 'attente', 'signe', 'etat', 'coupe', 'lueur']) assert.ok(/uKind/.test(E.ECLAT_SHAPES[id].glsl), id);
  // the colours are the recipe's element's: a state's gesture in its own, the sides' form signs gold and forge red
  assert.deepEqual(T.eclatColours('signe', 'gold'), { hot: 0xfffbe6, vif: 0xffb52a, vif2: 0xffe27a, deep: 0x8a5a10 });
  assert.notDeepEqual(T.eclatColours('etat', 'fire'), T.eclatColours('etat', 'ice'));
  assert.equal(R.FORM_RECIPES.formUp.element, 'gold'); assert.equal(R.FORM_RECIPES.formUpFoe.element, 'fire');
  // the bench reads the game's shapes, never a copy
  for (const id of BASE_IDS) assert.match(fs.readFileSync(path.join(ROOT, `art-lab/vfx/socle-${id}.mjs`), 'utf8'), new RegExp(`BASE_SHAPES\\.${id};`), id);
  // under the reduced motion nothing jerks: the paralysis's locks stop flickering, the slivers are thinned (the setting's rule, RG-5)
  assert.match(E.ECLAT_SHAPES.etat.glsl, /float flick = sec < 0\.14 && uFew < 0\.5/);
  assert.ok(BASE_IDS.filter((id) => /uFew > 0\.5/.test(E.ECLAT_SHAPES[id].glsl)).length >= 4, 'the shapes with many slivers thin them');
  assert.ok(!BASE_IDS.some((id) => /\bnoise\(|Math\.random|atan\(/.test(E.ECLAT_SHAPES[id].glsl)), 'no atan, no per-pixel noise: no NaN, no compile cost');
  // the variant reaches the shader
  assert.equal(T.eclatMaterial('charge', 'gold', false, { value: 1 }, false, 3).uniforms.uKind.value, 3);
  const { engine, calls } = recorder(); new D.FxDirector(engine).play(R.RECIPES.charge2, { source: unit(-2), target: unit(2) });
  assert.deepEqual(calls.filter((c) => c[0] === 'eclat').map((c) => [c[2], c[4].kind]), [['charge', 2]]);
});

// the operator's « les vfx […] devraient rester au premier plan sur les vfx offensifs » (journal Passe VX15)
test('what strikes is drawn over the fighters, what a fighter lays on itself goes round its body', () => {
  const DRAWS = (s) => !['shake', 'flash', 'slowmo', 'speedLines', 'punch', 'light'].includes(s.kind);
  const blows = ['light', 'heavy', 'm_slash', 'm_heavy', 't1', 't2', 't3', 't4', 'k_sunder', 'k_feint', 'm_ironfall', 'm_lunge', 'm_shoulder', 'm_riposte', 'm_smite', 'm_wild', 'm_cleave', 'guard', 'guardHeavy', 'break', 'ko'];
  const own = ['charge1', 'charge2', 'charge3', 'hold1', 'hold2', 'hold3', 'release', 'd1', 'k_iron', 'k_parry', 'm_brace', 'm_aegis', 'm_bulwark', 'm_hide', 's1', 'k_cry', 'k_focus', 'm_resolve', 'm_tempo', 'm_gild', 'm_prayer', 'm_grit', 'm_roar'];
  assert.deepEqual([...blows, ...own].sort(), Object.keys(R.RECIPES).sort(), 'every recipe is on one side');
  for (const id of blows) for (const s of R.RECIPES[id].steps.filter(DRAWS)) assert.equal(R.strikes(s), true, `${id}: ${s.kind}`);
  for (const r of Object.values(R.OWN_RECIPES)) for (const s of r.steps.filter(DRAWS)) assert.equal(R.strikes(s), r.steps.some((x) => x.kind === 'eclat'), `${r.id}: ${s.kind}`);
  for (const r of [...own.map((id) => R.RECIPES[id]), ...Object.values(R.FORM_RECIPES), ...Object.values(R.STATE_RECIPES)]) for (const s of r.steps.filter(DRAWS)) assert.equal(R.strikes(s), false, `${r.id}: ${s.kind}`);
  // the director says it to the engine before each drawing, and takes it back
  const said = [];
  const engine = new Proxy({ hooks: {}, palette: (e) => P.FX_PALETTES[e], after: (_t, fn) => fn(), over: false }, {
    get: (t, k) => (k in t ? t[k] : () => said.push([k, t.over])),
  });
  const director = new D.FxDirector(engine), ctx = { source: unit(-2), target: unit(2) };
  director.play({ id: 'x', element: 'gold', duration: 1, steps: [{ at: 0, kind: 'star', anchor: 'targetChest' }, { at: 0, kind: 'dome', anchor: 'sourceGround' }] }, ctx);
  assert.deepEqual(said, [['impactStar', true], ['dome', false]]);
  assert.equal(engine.over, false);
  // in the engine, what stands is lifted and the floor and the dust keep their depth
  const src = fs.readFileSync(path.join(ROOT, 'src/arena/fx/FxEngine.ts'), 'utf8');
  const body = (name) => src.slice(src.search(new RegExp(`^  (private )?${name}\\(`, 'm'))).split(/\r?\n {2}\}\r?\n/)[0];
  for (const name of ['burst', 'rampBillboard', 'slash', 'ring', 'pillar', 'streak', 'bolt', 'shards']) assert.match(body(name), /this\.lift\(/, name);
  for (const name of ['circle', 'fissure', 'decal', 'cellFlash', 'dome']) assert.doesNotMatch(body(name), /this\.lift\(/, name);
  assert.match(body('burst'), /if \(points\.renderOrder !== FX_LAYER\.smoke\) this\.lift\(material\)/);
  assert.match(body('ring'), /if \(options\.ground === false\) this\.lift\(material\)/);
  assert.match(body('after'), /const over = this\.over/, 'what comes later keeps its place');
});

test('the engine keeps the scene\'s mask and the mirror pass: no raw blending, no THREE light, no flames nor sheets', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/arena/fx/FxEngine.ts'), 'utf8');
  assert.ok(!/THREE\.(Additive|Normal)Blending/.test(src), 'raw blending writes the alpha the DOF reads');
  assert.ok(!/new THREE\.(Point|Spot|Directional)Light/.test(src), 'a THREE light touches none of this renderer\'s shaders');
  assert.ok(!/MeshStandardMaterial/.test(src), 'a lit material stays black here');
  assert.ok(/LAYER_NOREFLECT/.test(src));
  assert.ok(!/this\.root\.add\((?!object\))/.test(src), 'every effect goes through put()');
  assert.ok(!/Math\.random\(/.test(src));
  // one NaN pixel blacks the whole frame through the bloom: the dome's two traps, atan(0, 0) at its apex and a negative base under pow
  assert.ok(!/atan\(vP\.z, vP\.x\)/.test(src), 'atan(0, 0)');
  assert.ok(/pow\(max\(0\.0, 1\.0 - abs\(dot\(vN, vV\)\)\)/.test(src), 'pow of a negative base');
});

test('a blow leaves the one who takes it readable: no star, ring or cut wider than the figure allows', () => {
  for (const r of recipes) for (const s of r.steps) {
    if (s.kind === 'star') assert.ok(s.p.size <= 3.4, `${r.id}: star ${s.p.size}`);
    if (s.kind === 'slash') assert.ok(s.p.size <= 4.4, `${r.id}: cut ${s.p.size}`);
    if (s.kind === 'ring') assert.ok(s.p.radius <= 3.2, `${r.id}: ring ${s.p.radius}`);
    if (s.kind === 'pillar') assert.ok(s.p.radius <= 0.45, `${r.id}: pillar ${s.p.radius}`);
  }
});

test('the blades meet where the opponent in the seat holds its guard: Vessa on Ren\'s clips, every other rival in Marek\'s art', () => {
  const ren = C.guardContact('marek').ren;
  assert.equal(C.guardContact('vessa').marek, ren);
  for (const foe of ['marek', 'orla', 'cassius', 'ilse', 'tobin']) assert.ok(C.guardContact(foe).marek > ren, foe);
});

test('a duel under the version 2\'s rules alone reaches the effects: the rule, the one import, nothing of it left to production but the duel', () => {
  const on = (rules, q = '') => G.fxOn(rules, new URLSearchParams(q));
  assert.equal(on('v2'), true); assert.equal(on('v2', 'fx=new'), true);
  assert.equal(on('v2', 'fx=off'), false, 'fx=off keeps the former frames');
  for (const rules of ['classic', 'dynamic']) for (const q of ['', 'fx=new', 'fx=off']) assert.equal(on(rules, q), false, `${rules} ${q}`);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.ts$/.test(e.name) ? [path.join(d, e.name)] : []));
  const FX = path.join(ROOT, 'src/arena/fx'), ways = [];
  for (const f of walk(path.join(ROOT, 'src'))) {
    if (f.startsWith(FX)) continue;
    const src = fs.readFileSync(f, 'utf8').replace(/import type [^\n]*\n/g, '');
    for (const m of src.matchAll(/^.*(?:from|import\()\s*'[^']*\bfx\/[^']*'.*$/gm)) ways.push([path.relative(ROOT, f).replace(/\\/g, '/'), m[0]]);
  }
  assert.equal(ways.length, 1, JSON.stringify(ways.map((w) => w[0])));
  assert.equal(ways[0][0], 'src/arena/ArenaApp.ts');
  assert.match(ways[0][1], /if \(fxOn\(this\.rules, this\.opts\.params\)\).*import\('\.\/fx\/combatFx'\)/, 'a dynamic import behind the rule');
  const bound = fs.readFileSync(path.join(FX, 'combatFx.ts'), 'utf8');
  assert.match(bound, /if \(import\.meta\.env\.DEV\) Object\.assign\(window, \{ __fx/, 'window.__fx stays on the DEV server');
  assert.match(bound, /import\.meta\.env\.DEV && stress >= 0/, 'so does its stress');
  assert.ok(!fs.existsSync(path.join(ROOT, 'src/lab/combatFx.ts')) && !fs.existsSync(path.join(ROOT, 'src/lab/fx')), 'out of the lab');
  assert.ok(!fs.existsSync(path.join(ROOT, 'src/lab/fxPaint.ts')), 'the pixel effects are gone');
  for (const f of fs.readdirSync(FX)) {
    for (const m of fs.readFileSync(path.join(FX, f), 'utf8').matchAll(/from '([^']+)'/g)) assert.ok(m[1] === 'three' || m[1].startsWith('.'), `${f} imports ${m[1]}`);
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.ok(!Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).some((d) => /fx/i.test(d)));
});

test('the play mode carries the comparison into a game\'s duel', () => {
  for (const f of ['src/ui/play.ts', 'src/ui/playArena.ts']) assert.match(fs.readFileSync(path.join(ROOT, f), 'utf8'), /'fx'[\],]/, f);
});
