// The kit of six places (the operator's KT-1 « B · Six places (4 + 2), R1 tenu ouvre les grosses (croix haut = super, bas = ultime) », the sheet https://claude.ai/artifact/XRy3c5RSDRYiwvqnrFezAi,
// journal Passes CC17 / CC18): four places of techniques (the keys 1 to 4, the D-pad), one of super (the key 5, R1 + up), one of ultimate (the key 6, R1 + down). Each rule against an
// oracle written from the decision, on the game's own state, tables and sources; the older four-place saves read as they stood, the pad's layer never touches the attack, the guard or the dodge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from './load.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const AD = await load('/src/combat/autoData.ts');
const G = await load('/src/simulation/index.ts');
const K = await load('/src/settings/keys.ts');
const PD = await load('/src/input/pad.ts');
const GL = await load('/src/input/glyphs.ts');
const AV = await load('/src/arena/autoView.ts');
const LAB = await load('/src/tournament/lab.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS: FR } = await load('/src/narrative/text/fr-texts.ts');

const v2 = (name = 'day1-morning') => G.makeV2(G.namedState(name));
const act = (st, a) => { const r = G.advance(st, a); assert.equal(r.ok, true, `${a.type}: ${r.reason}`); return r.state; };
const refused = (st, a, re) => { const r = G.advance(st, a); assert.equal(r.ok, false, a.type); if (re) assert.match(r.reason, re); };
const slots = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v]));

// ---------------------------------------------------------------------------------------------------------------------------------- the places
test('KT-1: six places, four of techniques, one of super, one of ultimate; the places follow the rank of the skills brought', () => {
  assert.equal(AD.KIT_PLACES, 6);
  assert.deepEqual([...AD.PLACE_RANKS], ['technique', 'technique', 'technique', 'technique', 'super', 'ultimate']);
  // the rank of the catalogue the oracle reads: t4 (the Thrust) an ultimate, t3 (the Whirlwind) a super, the rest techniques
  assert.deepEqual(['t1', 't3', 't4', 'd1', 's1'].map(AD.skillRank), ['technique', 'super', 'ultimate', 'technique', 'technique']);
  // the start kit: the three techniques in the order given, the fourth place empty, no super, the Thrust in the sixth place
  assert.deepEqual(AD.kitPlaces(['t1', 't4', 'd1', 's1']), ['t1', 'd1', 's1', null, null, 't4']);
  // the full kit
  assert.deepEqual(AD.kitPlaces(['k_cry', 't4', 't3', 'd1', 's1', 't1']), ['k_cry', 'd1', 's1', 't1', 't3', 't4']);
  // a place of techniques closes up, the super and the ultimate stay where they are (the keys 5 and 6)
  assert.deepEqual(AD.kitPlaces(['t3', 'd1']), ['d1', null, null, null, 't3', null]);
  // never the heavy blow, a base attack of every fighter
  assert.deepEqual(AD.kitPlaces(['heavy', 'd1']), ['d1', null, null, null, null, null]);
  assert.equal(AD.kitPlaceOf(['t1', 't4', 'd1', 's1'], 't4'), 5); assert.equal(AD.kitPlaceOf(['t1', 't4', 'd1', 's1'], 's1'), 2); assert.equal(AD.kitPlaceOf(['t1', 't4', 'd1', 's1'], 'k_cry'), -1);
  // a fifth technique holds no place
  assert.equal(AD.kitPlaceOf(['t1', 'd1', 's1', 'k_cry', 'k_focus'], 'k_focus'), -1);
});

test('KT-1: the rank rule is the nature of the places: four techniques, one super, one ultimate; the older kits of four read as they stood', () => {
  assert.deepEqual(AD.KIT_RANK_MAX, { ultimate: 1, super: 1, technique: 4 });
  assert.equal(AD.kitRankFault(['t1', 'k_cry', 'k_focus', 'd1', 's1']), 'technique');
  assert.equal(AD.kitRankFault(['t1', 'k_cry', 'k_focus', 'd1', 't3', 't4']), null);
  assert.equal(AD.kitRankFault(['t4', 'm_ironfall']), 'ultimate'); assert.equal(AD.kitRankFault(['t3', 'm_wild']), 'super');
  // every older kit (at most four skills, one ultimate and one super at most) is a kit of the new places, whatever its order
  for (const kit of [['t1', 't4', 'd1', 's1'], ['t3', 'm_ironfall', 'd1', 's1'], ['t4', 't3', 'k_cry', 'd1']]) assert.equal(AD.kitRankFault(kit), null, kit.join());
});

// ---------------------------------------------------------------------------------------------------------------------- the action and the saves
test('KT-1: setLoadout takes one to six different skills in the places of their rank; an older save of four reads as it was, nothing migrated', () => {
  const st = v2();
  assert.deepEqual(st.v2.kit.loadout, ['t1', 't4', 'd1', 's1'], 'the start kit is unchanged');
  // a kit of six: four techniques, a super, an ultimate (skills owned)
  for (const id of ['k_cry', 'k_focus', 't3']) st.v2.kit.levels[id] = 1;
  const six = ['t1', 'd1', 's1', 'k_cry', 't3', 't4'];
  const s6 = act(st, { type: 'setLoadout', skills: six });
  assert.deepEqual(s6.v2.kit.loadout, six);
  assert.deepEqual(AD.kitPlaces(s6.v2.kit.loadout), ['t1', 'd1', 's1', 'k_cry', 't3', 't4']);
  // five techniques, two ultimates, two supers, none, a repeat, seven, a skill not owned and the heavy blow are refused with their words
  const five = ['t1', 'd1', 's1', 'k_cry', 'k_focus'];
  refused(st, { type: 'setLoadout', skills: five }, /^Four techniques at most: they have the first four places\.$/);
  st.v2.kit.levels.m_ironfall = 1; st.v2.kit.levels.m_wild = 1;
  refused(st, { type: 'setLoadout', skills: ['t1', 't4', 'm_ironfall'] }, /^One ultimate at most: it has the sixth place\.$/);
  refused(st, { type: 'setLoadout', skills: ['t3', 'm_wild', 'd1'] }, /^One super at most: it has the fifth place\.$/);
  refused(st, { type: 'setLoadout', skills: [] }, /one to six/); refused(st, { type: 'setLoadout', skills: ['d1', 'd1'] }, /one to six/);
  refused(st, { type: 'setLoadout', skills: [...six, 'k_focus'] }, /one to six/);
  refused(st, { type: 'setLoadout', skills: ['t1', 'q_last'] }, /do not know/); refused(st, { type: 'setLoadout', skills: ['heavy', 't1'] }, /takes no place among the six/);
  // three skills only: a place stays empty
  assert.deepEqual(act(st, { type: 'setLoadout', skills: ['t1', 't4', 'd1'] }).v2.kit.loadout, ['t1', 't4', 'd1']);
  // the order of the skills (the techniques' order): the same set, any order; a different set refused
  const ord = act(s6, { type: 'setOrder', skills: ['k_cry', 's1', 'd1', 't1', 't3', 't4'] });
  assert.deepEqual(AD.kitPlaces(ord.v2.kit.loadout.length ? ord.v2.kit.order : []), ['k_cry', 's1', 'd1', 't1', 't3', 't4']);
  refused(s6, { type: 'setOrder', skills: ['k_cry', 's1', 'd1', 't1', 't3'] }, /Order the skills you bring/);
  // an older save: four places, an order that put the ultimate first: it reads, its techniques keep their order, no skill is lost, the state's text is the one it had
  const old = JSON.parse(G.serialize(v2())), root = old.state ?? old; root.v2.kit.order = ['t4', 's1', 'd1', 't1'];
  const back = G.deserialize(JSON.stringify(old));
  assert.deepEqual(back.v2.kit.loadout, ['t1', 't4', 'd1', 's1']);
  assert.deepEqual(AD.kitPlaces(AD.autoOrderOf({ loadout: back.v2.kit.loadout, levels: back.v2.kit.levels, order: back.v2.kit.order })), ['s1', 'd1', 't1', null, null, 't4']);
  assert.deepEqual(back.v2.kit.order, ['t4', 's1', 'd1', 't1'], 'the order of the save is kept as written');
});

test('KT-1: a game that never touches its kit keeps its fingerprint: nothing is added to the state', () => {
  const a = v2(), b = G.deserialize(G.serialize(a));
  assert.equal(G.hash(a), G.hash(b));
  assert.equal('order' in a.v2.kit, false, 'no order kept until one is set');
  assert.deepEqual(Object.keys(a.v2.kit).sort(), ['levels', 'loadout']);
});

// ---------------------------------------------------------------------------------------------------------------------------------------- the keys
test('KT-1: the keys 5 and 6 launch the super and the ultimate, remappable like the four before, on both keyboards', () => {
  assert.deepEqual([...K.HAND_ACTS], ['skill1', 'skill2', 'skill3', 'skill4', 'skill5', 'skill6']);
  for (const a of ['skill5', 'skill6']) { assert.ok(K.DUEL_ACTS.includes(a)); assert.deepEqual([...K.momentsOf(a)], ['duel']); assert.ok(K.ACTS.includes(a)); }
  for (const lay of ['qwerty', 'azerty']) {
    const t = K.DEFAULT_KEYS[lay];
    assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => t[`skill${n}`][0].c), ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'], lay);
    assert.equal(K.conflicts(t).length, 0, `${lay}: no clash`);
    assert.deepEqual(K.actsOfId('Digit5', 'duel', t), ['skill5']); assert.deepEqual(K.actsOfId('Digit6', 'duel', t), ['skill6']);
  }
  // the keys 5 and 6 are rebound like another: the swap takes the old key, a reserved key refuses
  const t = K.DEFAULT_KEYS.qwerty, r = K.rebind(t, 'skill5', 0, { c: 'KeyU', k: 'u' });
  assert.equal(r.ok, true); assert.equal(r.table.skill5[0].c, 'KeyU');
  const sw = K.rebind(t, 'skill5', 0, { c: 'Digit6', k: '6' });
  assert.equal(sw.ok, true); assert.deepEqual(sw.table.skill6[0], { c: 'Digit5', k: '5' }, 'the action that had the key takes the old one');
  assert.equal(K.rebind(t, 'skill6', 0, { c: 'Escape', k: 'Escape' }).ok, false);
  // a stored table with the new actions is read back, an older one (without them) has their starting keys
  assert.equal(K.readKeys({ skill5: [{ c: 'KeyU', k: 'u' }, null] }, 'qwerty').skill5[0].c, 'KeyU');
  assert.equal(K.readKeys({ attack: [{ c: 'KeyJ', k: 'j' }, null] }, 'qwerty').skill6[0].c, 'Digit6');
  // the controls part names both
  for (const a of ['skill5', 'skill6']) assert.ok(src('src/ui/settings.ts').includes(`'set.keys.${a}'`) && EN[`set.keys.${a}`] && FR[`set.keys.${a}`], a);
  assert.match(src('src/ui/settings.ts'), /own\('skill5', cap\(fam, BTN\.RB, BTN\.UP\)\) \+ own\('skill6', cap\(fam, BTN\.RB, BTN\.DOWN\)\)/, 'the pad shows R1 and the direction beside each');
  assert.match(src('src/arena/ArenaApp.ts'), /\/\^skill\[1-6\]\$\/\.test\(id\)\) this\.press\(\+id\.slice\(5\) - 1/, 'the arena presses the place the key names');
});

// ---------------------------------------------------------------------------------------------------------------------------------- the pad's layer
test('KT-1: R1 held turns the D-pad into the big skills\' layer (up the super, down the ultimate); the four techniques without it; LB free; nothing else touched', () => {
  const B = PD.BTN, down = (...bs) => Array.from({ length: 17 }, (_, i) => bs.includes(i));
  const cmds = (prev, now) => PD.duelCommands(prev, now).map((c) => `${c.id}${c.down ? '+' : '-'}`);
  // the four techniques as before
  assert.deepEqual(cmds(down(), down(B.UP)), ['skill1+']); assert.deepEqual(cmds(down(), down(B.RIGHT)), ['skill2+']);
  assert.deepEqual(cmds(down(), down(B.DOWN)), ['skill3+']); assert.deepEqual(cmds(down(), down(B.LEFT)), ['skill4+']);
  // the layer: R1 held, up is the super, down the ultimate, left and right nothing (a technique is never launched by a press meant for a big one)
  assert.deepEqual(cmds(down(B.RB), down(B.RB, B.UP)), ['skill5+']); assert.deepEqual(cmds(down(B.RB), down(B.RB, B.DOWN)), ['skill6+']);
  assert.deepEqual(cmds(down(B.RB), down(B.RB, B.LEFT)), []); assert.deepEqual(cmds(down(B.RB), down(B.RB, B.RIGHT)), []);
  // R1 alone is no command, and letting it go gives the four back
  assert.deepEqual(cmds(down(), down(B.RB)), []); assert.deepEqual(cmds(down(B.RB), down()), []);
  assert.deepEqual(cmds(down(B.RB), down(B.UP)), ['skill1+'], 'R1 let go at the same time: the press is a technique\'s');
  // the guard, the dodge, the attack and the pause never wait for the layer (R1 held or not)
  for (const held of [[], [B.RB]]) {
    assert.deepEqual(cmds(down(...held), down(...held, B.LT)), ['guard+']); assert.deepEqual(cmds(down(...held, B.LT), down(...held)), ['guard-']);
    assert.deepEqual(cmds(down(...held), down(...held, B.A)), ['dodge+']); assert.deepEqual(cmds(down(...held), down(...held, B.B)), ['guard+']);
    assert.deepEqual(cmds(down(...held), down(...held, B.X)), ['attack+']); assert.deepEqual(cmds(down(...held), down(...held, B.RT)), ['attack+']);
    assert.deepEqual(cmds(down(...held), down(...held, B.START)), ['pause+']); assert.deepEqual(cmds(down(...held), down(...held, B.Y)), ['settings+']);
  }
  assert.equal(PD.DUEL[B.LB], undefined, 'LB stays free'); assert.equal(PD.LAYER, B.RB);
  assert.deepEqual(PD.DUEL_BIG, { [B.UP]: 'skill5', [B.DOWN]: 'skill6' });
  // the caps: the big skills' pad cap is the two buttons, never one
  assert.deepEqual(PD.bindCombo('skill5'), [B.RB, B.UP]); assert.deepEqual(PD.bindCombo('skill6'), [B.RB, B.DOWN]); assert.equal(PD.bindCombo('skill1'), null);
  assert.equal(PD.bindButton('skill5', 'arena'), null); assert.equal(PD.bindButton('skill1', 'arena'), B.UP);
  for (const fam of ['xbox', 'ps', 'nintendo']) {
    for (const [a, dir] of [['skill5', B.UP], ['skill6', B.DOWN]]) {
      const c = GL.comboCap(fam, PD.bindCombo(a), 'outline');
      assert.equal(c.shape, 'pill'); assert.match(c.html, new RegExp(GL.capOf(fam, B.RB).html.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); assert.ok(c.html.includes(GL.capOf(fam, dir).html), `${fam} ${a}`);
      assert.match(c.label, /\+/);
    }
  }
  // the poller tells the layer, the arena's HUD shows it
  assert.match(src('src/input/PadInput.ts'), /snap\.buttons\[LAYER\] !== !!was\[LAYER\]/); assert.match(src('src/input/PadInput.ts'), /this\.hooks\.layer\?\.\(this\.layerOn\)/);
  assert.match(src('src/arena/ArenaApp.ts'), /layer: \(on\) => \{ if \(this\.hud instanceof AutoHud\) this\.hud\.layer\(on\); \}/);
  assert.match(src('src/arena/AutoHud.ts'), /#arena-hud\.layer \.ah-b\.slot:not\(\.rk-super\):not\(\.rk-ultimate\)\{opacity:\.4\}/);
});

// ------------------------------------------------------------------------------------------------------------------------------------- the duel's bar
test('KT-1: the HUD gives each skill its place (1 to 4 the techniques, 5 the super, 6 the ultimate) and the arena presses by place', () => {
  const kit = ['t1', 'd1', 's1', 'k_cry', 't3', 't4'];
  const d = AV.sceneAutoDuel('marek', 1337, { loadout: kit });
  const rp = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
  const M = rp.hud();
  assert.equal(M.slots.length, 6);
  const placeOf = Object.fromEntries(M.slots.map((s) => [s.id, s.place]));
  // the order the game keeps when the player set none: the wards, the supports, then the offensive skills from the strongest (autoDefaultOrder); the super and the ultimate on their own places
  assert.deepEqual(placeOf, { d1: 0, s1: 1, k_cry: 2, t1: 3, t3: 4, t4: 5 });
  // the start kit: three techniques, no super, the Thrust in the sixth place
  const s = AV.sceneAutoDuel('marek', 1337), M2 = new AV.AutoReplay(s.result, { ren: s.ren, marek: s.foe }).hud();
  assert.deepEqual(Object.fromEntries(M2.slots.map((x) => [x.id, x.place])), { d1: 0, s1: 1, t1: 2, t4: 5 });
  // the bar draws them in the order of their places, the key of each its place's, the rank on the big two
  const hud = src('src/arena/AutoHud.ts');
  assert.match(hud, /const placed = \[\.\.\.M\.slots\]\.sort\(/); assert.match(hud, /data-place="\$\{s\.place\}"/);
  assert.match(hud, /bindCap\(`skill\$\{n\}` as 'skill1'\)/);
  // the pause lists no skill (the operator, journal Passe HD2: « pas besoin la section sélection compétences »); the six are launched from the bar and by their keys
  assert.doesNotMatch(hud, /ah-pm-row|data-p="sk/, 'no skill row in the pause');
  // an empty place presses nothing; a skill is pressed by its place, not by its place in the order
  const app = src('src/arena/ArenaApp.ts');
  assert.match(app, /const id = kitPlaces\(a\.fighters\.ren\.skills\.map\(\(x\) => x\.id\)\)\[place\]/);
});

// ----------------------------------------------------------------------------------------------------------------------------------- the others
test('KT-1: the rivals keep their kits of four, and the laboratory\'s players keep theirs (the race is not refitted here, lot L4\'s)', () => {
  for (const id of ['marek', 'vessa', 'orla', 'cassius', 'ilse', 'rhosk', 'tobin']) {
    const f = AD.autoFoe(id, 0);
    assert.ok(f.skills.length <= 4, `${id}: a rival's kit stays at four at most`);
  }
  // a laboratory player's kit is built by `setLoadout` of the same size as before: it swaps a skill for another of its family and rank, never adding one
  const lab = src('src/tournament/lab.ts');
  assert.match(lab, /four\[i\] = k\.id/); assert.match(lab, /four\[i\] = sup\.id/);
  assert.equal(v2().v2.kit.loadout.length, 4, 'the start kit is four');
  assert.ok(LAB);
});

test('KT-1: the words, in both languages with the same slots; nothing left that said four', () => {
  for (const k of ['v2.loadout.label', 'v2.loadout.four', 'v2.loadout.technique', 'v2.loadout.ultimate', 'v2.loadout.super', 'ui.sk.placesManual', 'ui.sk.legend', 'ui.sk.freeTech', 'ui.sk.freeSuper', 'ui.sk.freeUlt',
    'ui.sk.pick', 'ui.sk.placed', 'ui.sk.out', 'ui.sk.fullTech', 'ui.sk.replaces', 'ui.sk.pickTech', 'ui.sk.remove', 'set.keys.skill5', 'set.keys.skill6', 'v2.skills.sub', 'v2.skills.pick', 'v2.skills.keep']) {
    assert.ok(EN[k] && FR[k], `${k} in both languages`);
    assert.equal(EN[k].match(/\{[a-z|A-Z]+\}/g)?.sort().join() ?? '', FR[k].match(/\{[a-z|A-Z]+\}/g)?.sort().join() ?? '', `${k}: the same slots`);
  }
  // the player's pages no longer say « four skills »
  for (const k of ['v2.loadout.label', 'v2.skills.sub', 'v2.skills.pick', 'prep.sheet.pick', 'prep.sheet.ahead', 'ui.sk.placesManual', 'train.s2.title', 'train.s3.title', 'train.sheet.pick']) {
    assert.doesNotMatch(EN[k], /\bfour skills\b|\byour four\b|these four\b/i, k); assert.doesNotMatch(FR[k], /quatre compétences|vos quatre\b|ces quatre\b/i, k);
  }
  assert.match(EN['tut.duel.hand.body'], /\[Hand\] launch the four techniques, \[Big\] the super and the ultimate/); assert.match(FR['tut.duel.hand.body'], /\[Hand\] lancent les quatre techniques, \[Big\] la super et l’ultime/);
  assert.match(src('src/ui/tutorial.ts'), /Big: \(\) => \(\['skill5', 'skill6'\] as const\)/);
  assert.ok(slots);
});
