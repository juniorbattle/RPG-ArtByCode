// The harmful spells of the duel (journal Passe VX13, the operator's « Oui, les néfastes »): the Blinding Powder, the Hex and the Numbing Touch leave their
// caster and take hold of the opponent, and each harmful state leaves a mark while it lasts. Proved here, in Node:
// - the three are the skills that only put a state (their role), each with its drawing, and every state has its mark;
// - the casts the arena draws, against an oracle written from the duel's script alone, on duels against every rival;
// - a spell takes hold at the duel's own moment; a charge too short only speeds the way there;
// - the marks are the states the fighters' cards show;
// - the drawings keep the scene's mask and never draw from Math.random; the bench reads the game's own shapes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const AV = await load('/src/arena/autoView.ts');
const ST = await load('/src/combat/stats.ts');
const S = await load('/src/arena/fx/spellShapes.ts');

const HEXES = Object.entries(AD.AUTO_ROLES).filter(([, r]) => r.role === 'hex').map(([id]) => id).sort();
const RIVALS = Object.keys(ST.RIVAL_SHEETS);
const KIT = ['q_hex', 'q_dust', 'q_palsy', 't1'];
const duel = (foe, seed, kit = KIT) => {
  const { result, ren, foe: f } = AV.sceneAutoDuel(foe, seed, { loadout: kit });
  return { result, ren, replay: new AV.AutoReplay(result, { ren, marek: f }) };
};

/** what the script says of the spells, read line by line: a spell is thrown when its line `boost` falls; it may be drawn from its charge's line, and never before
 *  the end of a stun that held its caster meanwhile */
function oracle(log, ids) {
  const casts = [], charging = {}, stunned = {};
  for (const e of log) {
    const seat = ids[e.who];
    if (e.ev === 'charge') charging[e.who] = e;
    if (e.ev === 'break') stunned[e.who] = e.t + (e.dur ?? AU.AUTO_RULES.brk.stun);
    if (e.ev === 'boost' && HEXES.includes(e.act)) {
      const c = charging[e.who];
      assert.equal(c?.act, e.act, `${e.act} at ${e.t}: its charge's line`);
      casts.push({ who: seat, action: e.act, from: Math.max(c.t, stunned[e.who] ?? -1e9), land: e.t });
    }
  }
  return casts;
}

test('the three harmful spells are the skills that only put a state: each its drawing, each state its mark', () => {
  assert.deepEqual(HEXES, ['q_dust', 'q_hex', 'q_palsy']);
  assert.deepEqual(Object.keys(S.SPELL_OF).sort(), HEXES);
  for (const id of HEXES) {
    const def = S.SPELLS[S.SPELL_OF[id]];
    assert.ok(def, id);
    assert.ok(def.land > 0 && def.land < def.duration, id);
    assert.equal(def.layers.length, 8, id);
    assert.ok(S.MARK_IDS.includes(AD.AUTO_SKILL_STATES[id].state), id);
    // every layer has a square, and a square never outlives its effect by more than a frame
    for (let n = 1; n <= 8; n++) assert.ok(def.windows.some((w) => w.from <= n && n <= w.to) || n === 8, `${id}: layer ${n}`);
    for (const w of def.windows) assert.ok(w.s[0] < w.s[1] && w.x[0] < w.x[1] && w.y[0] < w.y[1], id);
  }
  assert.deepEqual([...S.MARK_IDS].sort(), [...AU.AUTO_STATE_IDS].sort());
});

test('the casts the arena draws are the script\'s: every spell thrown, none else, from its charge to the moment it takes hold', () => {
  const seen = { q_dust: 0, q_hex: 0, q_palsy: 0 };
  for (const foe of RIVALS) for (const seed of [1337, 7, 99]) {
    const { result, ren, replay } = duel(foe, seed);
    const want = oracle(result.log, { [ren.id]: 'ren', [foe]: 'marek' });
    assert.deepEqual(replay.spellCasts, want, `${foe} ${seed}`);
    for (const c of want) {
      seen[c.action]++;
      // what it puts on the other is written at that same instant, unless the other kept it off (a resistance)
      const a = result.log.filter((e) => e.ev === 'afflict' && e.act === c.action && Math.abs(e.t - c.land) < 1e-9);
      assert.ok(a.length <= 1, `${foe} ${seed}: ${c.action}`);
      for (const e of a) assert.equal(e.state, AD.AUTO_SKILL_STATES[c.action].state);
    }
  }
  for (const [id, n] of Object.entries(seen)) assert.ok(n > 10, `${id}: ${n} casts`);
});

test('a spell takes hold when the duel says: the effect\'s own clock reaches its moment of contact at the line\'s time, however short the charge', () => {
  const def = S.SPELLS.hex;
  for (const charge of [0.1, 0.5, def.land, 3]) {
    const c = { from: 10 - charge, land: 10 };
    assert.equal(S.spellStart(c, def), 10 - Math.min(charge, def.land));
    assert.ok(Math.abs(S.spellClock(c, def, 10) - def.land) < 1e-9, `charge ${charge}`);
    assert.equal(S.spellClock(c, def, S.spellStart(c, def) - 0.01), -1);
    // it never runs backwards, and the way after the contact keeps its own pace
    let last = -1;
    for (let t = S.spellStart(c, def); t < 10 + def.duration - def.land - 1e-6; t += 0.01) { const s = S.spellClock(c, def, t); assert.ok(s >= last, `charge ${charge} at ${t}`); last = s; }
    assert.ok(Math.abs(S.spellClock(c, def, 10.2) - (def.land + 0.2)) < 1e-9);
    assert.equal(S.spellClock(c, def, 10 + def.duration - def.land + 0.01), -1);
  }
});

test('the marks are the states the cards show, at every step of a duel, and a state renewed does not come again', () => {
  let marked = 0, renewed = 0;
  for (const foe of RIVALS) for (const seed of [1337, 7, 1, 2, 3, 4]) {
    const { replay } = duel(foe, seed);
    const since = {};
    while (!replay.over) {
      replay.step(0.1);
      const hud = replay.hud(), marks = replay.marks();
      for (const seat of ['ren', 'marek']) {
        const cards = (hud[seat].states ?? []).map((x) => x.id).sort();
        assert.deepEqual(marks[seat].map((m) => m.id).sort(), cards, `${foe} ${seat} at ${replay.t}`);
        for (const m of marks[seat]) {
          marked++;
          assert.ok(m.since <= replay.t + 1e-9 && m.until > replay.t);
          const key = `${seat}:${m.id}`, was = since[key];
          if (was && was.until > replay.t) { assert.equal(m.since, was.since, `${foe}: ${key} keeps its start`); if (m.until > was.until + 1e-9) renewed++; }
          since[key] = { since: m.since, until: m.until };
        }
        for (const key of Object.keys(since)) if (key.startsWith(`${seat}:`) && !marks[seat].some((m) => key === `${seat}:${m.id}`)) delete since[key];
      }
    }
  }
  assert.ok(marked > 500, `${marked}`);
  assert.ok(renewed > 0, 'no state was renewed in these duels');
});

test('what a mark does to a fighter\'s colours stays gentle, fades with it, and never jolts under the reduced motion', () => {
  for (const id of S.MARK_IDS) for (let age = 0; age < 3; age += 0.013) {
    const c = S.markTint(id, age, 1, false);
    if (!c) continue;
    for (const v of c) assert.ok(v > 0.6 && v <= 2.4, `${id} ${v}`);
    const calm = S.markTint(id, age, 1, true);
    for (const v of calm) assert.ok(v > 0.6 && v <= 1.35, `${id} calm ${v}`);
    const none = S.markTint(id, age, 0, false);
    if (none) for (const v of none) assert.ok(Math.abs(v - 1) < 1e-9, id);
  }
});

test('the drawings keep the scene\'s mask, are not in the water\'s mirror, draw nothing from chance; the bench reads the game\'s shapes', () => {
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const game = read('src/arena/fx/spells.ts'), shapes = read('src/arena/fx/spellShapes.ts');
  assert.match(game, /maskSafeBlending\('normal', true\)/);
  assert.match(game, /LAYER_NOREFLECT/);
  assert.match(game, /depthWrite: false/);
  assert.doesNotMatch(game + shapes, /Math\.random/);
  // `atan(0, 0)` is undefined: the shapes go through angleOf, which guards it
  assert.doesNotMatch(shapes.replace(/Math\.atan2?\([^)]*\)/g, ''), /[^a-zA-Z]atan\(/);
  for (const f of ['art-lab/vfx/magie.mjs', 'art-lab/vfx/marques.mjs']) assert.match(read(f), /src\/arena\/fx\/spellShapes\.ts/, f);
  for (const [f, id] of [['sort-poudre', 'dust'], ['sort-malefice', 'hex'], ['sort-toucher', 'palsy']]) assert.match(read(`art-lab/vfx/${f}.mjs`), new RegExp(`duJeu\\('${id}'\\)`), f);
});

test('a spell is drawn over the fighters; only what lies on the floor passes behind them (the Hex\'s seal)', () => {
  const behind = Object.entries(S.SPELLS).flatMap(([id, d]) => d.windows.filter((w) => w.back).map((w) => [id, w.from, w.to]));
  assert.deepEqual(behind, [['hex', 3, 3]]);
  // a window without a plane behind draws both sides in its one square (uPass 0)
  assert.match(fs.readFileSync(path.join(ROOT, 'src/arena/fx/spells.ts'), 'utf8'), /back \? -1 : win\.back \? 1 : 0/);
});

test('a load costs only what the duel can show: a program per window and per state, and only the spells the fighters bring are made ready', () => {
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const game = read('src/arena/fx/spells.ts'), shapes = read('src/arena/fx/spellShapes.ts');
  // a window's program holds its own layers: the game gives the bounds at compile time, the bench by uniforms
  assert.match(shapes, /#ifdef WIN_FROM\r?\nbool shown\(int n, int L\) \{ return n >= WIN_FROM && n <= WIN_TO && n <= L; \}\r?\n#else/);
  assert.match(game, /\{ WIN_FROM: win\.from, WIN_TO: win\.to \}/);
  assert.match(game, /drawMark\(MARK, /);
  assert.match(game, /\{ MARK: MARK_IDS\.indexOf\(id\) \}/);
  assert.match(game, /for \(const id of brought\) if \(SPELL_OF\[id\]\)/);
  assert.match(read('src/arena/fx/combatFx.ts'), /createSpells\(scene, arena\.lights, FX_EXPOSURE, arena\.skills\)/);
  assert.match(read('src/arena/ArenaApp.ts'), /skills: this\.auto \? Object\.values\(this\.auto\.fighters\)\.flatMap\(\(f\) => f\.skills\.map\(\(a\) => a\.id\)\) : \[\]/);
  // no early way out of the seal far from it: Direct3D drew a dotted oval there once the programs were cut
  assert.doesNotMatch(shapes, /if \(r > R \* [\d.]+\) return;/);
  // the three are Ren's to bring: no rival's duel is one where a spell would come unprepared
  for (const foe of RIVALS) {
    const { foe: f } = AV.sceneAutoDuel(foe, 1337, { loadout: KIT });
    for (const a of f.skills) assert.ok(!HEXES.includes(a.id), `${foe}: ${a.id}`);
  }
});

test('nothing bursts on the caster when a spell takes hold: its events say it is a spell, and the charge\'s whip is still heard', () => {
  const SFX = fs.readFileSync(path.join(ROOT, 'src/audio/sfx.ts'), 'utf8');
  assert.match(SFX, /case 'chargeRelease':/);
  let spells = 0, others = 0;
  // (the three spells' kit, then a kit of one spell and two plain skills: the release of a skill that is no spell, the heavy blow's place now the critical hit's, journal Passe CC11)
  for (const [foe, kit] of ['marek', 'orla', 'tobin'].flatMap((f) => [[f, KIT], [f, ['q_hex', 't2', 't1', 'd1']]])) {
    const { replay } = duel(foe, 1337, kit);
    while (!replay.over) {
      replay.step();
      const evs = replay.drain();
      for (const e of evs) {
        if (e.type === 'effect') assert.equal(!!e.spell, HEXES.includes(e.action), e.action);
        if (e.type === 'chargeRelease') { if (e.spell) spells++; else others++; }
        // a release marked a spell goes with the effect of one of the three, in the same step
        if (e.type === 'chargeRelease' && e.spell) assert.ok(evs.some((x) => x.type === 'effect' && x.who === e.who && HEXES.includes(x.action)), foe);
      }
    }
  }
  assert.ok(spells > 5 && others > 5, `${spells} spells, ${others} others`);
  const fx = fs.readFileSync(path.join(ROOT, 'src/arena/fx/combatFx.ts'), 'utf8');
  assert.match(fx, /chargeRelease'\) \{ if \(e\.ok && e\.idx >= 1 && !\(e as \{ spell\?: boolean \}\)\.spell\) self\(warding \? haloless\(RECIPES\.release\) : RECIPES\.release/);
  assert.match(fx, /e\.type === 'effect' && SPELL_OF\[e\.action as string\]\) arena\.shake/);
});
