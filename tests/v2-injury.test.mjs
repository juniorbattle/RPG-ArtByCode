// The version 2 no longer wounds the player (the operator's BL-1 « A · La retirer : plus aucune blessure du joueur » and BL-3 « A · Les retirer » of 21/12/2026, confirmed on the sheet of the
// catch-up lot, RB-1 « Je confirme le retrait, et les cinq phrases changent comme écrit (décision A3) », journal Passe CC26; it replaces V2B1-1, V2B1-2 and RC-2): no outcome of any fight
// wounds, the rest, Sister Anwen's care and the salve are gone, a save with a wound is read without it. The rivals' wounds stay (BL-2), and today's game keeps its rule to the byte: a heavy
// knock-down, or a win under 15 % of the player's health. The oracles are written from the decisions, not from the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const G = await load('/src/simulation/index.ts');
const L = await load('/src/tournament/lab.ts');
const VG = await load('/src/simulation/v2gear.ts');

const MAX = 2200;
const won = (ratio, finisher = 'heavy') => ({ winner: 'player', playerHp: ratio * MAX, playerMaxHp: MAX, opponentHp: 0, opponentMaxHp: 6000, finisher });
const lost = (finisher, foeRatio = 0.5) => ({ winner: 'opponent', playerHp: 0, playerMaxHp: MAX, opponentHp: foeRatio * 6000, opponentMaxHp: 6000, finisher });
const fight = (st, outcome) => { const r = G.advance(st, { type: 'fight', outcome }); assert.ok(r.ok, r.reason); return r; };
const act = (st, a) => { const r = G.advance(st, a); assert.ok(r.ok, `${a.type}: ${r.reason}`); return r.state; };
const v2Bout = (injury = 0) => { const s = structuredClone(G.namedState('v2-day2-afternoon')); s.player.injury = injury; return s; };
/** today's game on its first bout's afternoon; `dynamic`: under the rules of the « tour par tour dynamique », which keep today's injuries */
const todayBout = (dynamic = false) => { const s = act(G.namedState('day2-morning'), { type: 'wait' }); if (dynamic) s.flags.combat = 'dynamic'; return s; };
const injured = (r) => r.events.filter((e) => e.id === 'player-injured');

test('no version 2 outcome wounds the player, a win or a defeat, whatever the blow that ended it', () => {
  for (const ratio of [1 / MAX, 0.01, 0.1499, 0.5, 1]) for (const finisher of ['ultimate', 'heavy', 'light', 'skill', 'state', null]) for (const o of [won(ratio, finisher), lost(finisher, ratio)]) {
    const r = fight(v2Bout(), o);
    assert.equal(r.state.player.injury, 0, `${o.winner} at ${ratio}, ${finisher}`);
    assert.equal(injured(r).length, 0, 'no word of a wound');
  }
});

test('the default game keeps its rule to the boundary, today\'s arena and the « tour par tour dynamique » alike', () => {
  for (const dynamic of [false, true]) {
    const at = (o) => fight(todayBout(dynamic), o);
    assert.equal(at(won(0.1499)).state.player.injury, 1, 'a win under 15 % wounds');
    assert.equal(at(won(0.1499)).events.filter((e) => e.id === 'player-injured').length, 1);
    assert.equal(at(won(0.15)).state.player.injury, 0, 'at 15 % exactly it does not');
    assert.equal(at(won(0.5)).state.player.injury, 0);
    assert.equal(at(lost('heavy')).state.player.injury, 1);
    assert.equal(at(lost('light')).state.player.injury, 0);
    assert.equal(at(lost('tech')).state.player.injury, 0);
  }
});

test('a version 2 game offers no rest, no care and no salve, and Sister Anwen speaks of no wound', () => {
  for (const name of Object.keys(G.NAMED_STATES).filter((n) => G.NAMED_STATES[n].v2)) {
    const st = structuredClone(G.namedState(name));
    assert.ok(!G.actions(st).some((o) => o.action.type === 'rest' || o.action.type === 'heal' || (o.action.type === 'shopBuy' && o.action.item === 'salve')), name);
  }
  for (const a of [{ type: 'rest' }, { type: 'heal' }, { type: 'shopBuy', shop: 'mara', item: 'salve' }]) assert.equal(G.advance(structuredClone(G.namedState('v2-forecourt-morning')), a).ok, false, a.type);
  // today's game keeps its rest
  const d = structuredClone(G.namedState('day1-morning')); d.player.injury = 1;
  assert.ok(G.actions(d).some((o) => o.action.type === 'rest' && o.ok));
});

test('a version 2 save with a wound is read without it, and fights at its full health; today\'s game keeps its wound', () => {
  const s = v2Bout(), hurt = v2Bout(2);
  const back = G.deserialize(G.serialize(hurt));
  assert.equal(back.player.injury, 0);
  assert.equal(G.hash(back), G.hash(s), 'nothing else is touched');
  assert.equal(VG.v2Mods(back).hp, 1);
  assert.equal(VG.healthParts(hurt).total, VG.healthParts(s).total, 'a wound takes nothing, read or not');
  const d = todayBout(); d.player.injury = 2;
  assert.equal(G.deserialize(G.serialize(d)).player.injury, 2);
});

test('whole version 2 games: the player is never wounded and the healer never writes; the rivals still are (BL-2)', () => {
  const S = Array.from({ length: 20 }, (_, i) => i + 1);
  for (const policy of [L.POLICIES.diligent, L.POLICIES.idle]) {
    const r = L.labReport(S, policy, 'v2');
    assert.equal(r.rates.playerInjured, 0);
    assert.ok(!r.eventCounts['healer-offer']);
    assert.ok(r.eventCounts['rival-injured'] > 0, 'the rivals are still hurt in their bouts');
  }
});
