// The supers' second route of journal Passe SU4 (the operator's note on SU-8, « mais il faudrait que'elles soient aussi gagne lors de Defi ( peut etre pas les combattants de la ville ) ou les
// rivaux elimines qui sont encore en ville pour un dernier defi ... a determiner », then his sheet https://claude.ai/artifact/GvRMPoE7x7mpizh4qJYPBT, SR-1 to SR-6 read back six of six at the
// recommendation, no note, no A3 decision): a rival out of the title, still in town, offers once a « last challenge » that teaches its super (Marek Fend-armure, Tobin Souffle coupé, Vessa
// Jarret tranché, Rhosk Brise-garde, Orla Assommoir; Cassius and Ilse none), after the ordinary challenge of the second half (which teaches the signature as before), a slot, the stake of any
// challenge; Master Corvin still sells the five. Each decision against its words, the rule on real states of the game, the words in both languages, the laboratory's curious player.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const G = await load('/src/simulation/index.ts');
const SB = await load('/src/combat/skillbook.ts'), K = await load('/src/simulation/v2skills.ts'), T = await load('/src/simulation/v2town.ts'), O = await load('/src/simulation/v2offers.ts');
const TX = await load('/src/narrative/text/index.ts');
const L = await load('/src/tournament/lab.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR } = await load('/src/narrative/text/fr.ts');

const SHEET = 'https://claude.ai/artifact/GvRMPoE7x7mpizh4qJYPBT';
// the rival who gives it, the super, its price at Master Corvin's, English and French names
const ROUTE = { marek: ['b_rend', 55, 'Rend Armour', 'Fend-armure'], tobin: ['b_wind', 55, 'Winding Blow', 'Souffle coupé'], vessa: ['b_hobble', 60, 'Hamstring', 'Jarret tranché'], rhosk: ['b_crack', 60, 'Guardbreaker', 'Brise-garde'], orla: ['b_daze', 70, 'Concussion', 'Assommoir'] };
const inFrench = (f) => { TX.useLanguage('fr', FR); try { return f(); } finally { TX.useLanguage('en'); } };
const joined = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r?\n\s*(\*|\/\/)\s*/g, ' ');
const act = (st, a) => { const r = G.advance(st, a); assert.ok(r.ok, `${a.type}: ${r.reason}`); return r; };
const WIN = { winner: 'player', playerHp: 900, playerMaxHp: 2200, opponentHp: 0, opponentMaxHp: 3000, finisher: 'heavy' };
const LOSS = { winner: 'opponent', playerHp: 0, playerMaxHp: 2200, opponentHp: 900, opponentMaxHp: 3000, finisher: 'heavy' };

/** a game on day 7 at the training ground: Marek, Tobin, Rhosk and Cassius out of the title (the cut's four others), the rest in it; Vessa and Orla in it too */
function day7(out = ['rhosk', 'tobin', 'marek', 'cassius'], at = 'training') {
  const s = G.makeV2(G.namedState('day1-morning')); s.day = 7; s.place = at; s.player.coins = 100;
  for (const id of Object.keys(s.competitors)) s.competitors[id].phaseStatus = out.includes(id) ? 'gate' : 'semi';
  return s;
}
const lasts = (s) => G.actions(s).filter((o) => o.action.type === 'challenge' && o.action.last);
const ordinary = (s, who, stake = 'coins') => G.actions(s).find((o) => o.action.type === 'challenge' && !o.action.last && o.action.who === who && o.action.stake === stake);
const lastOf = (s, who, stake = 'coins') => lasts(s).find((o) => o.action.who === who && o.action.stake === stake);
const later = (s) => { const x = structuredClone(s); x.slot = 'morning'; x.day = 7; return x; };

test('the decisions of the sheet, word for word, and what they write into the catalogue', () => {
  const book = joined('src/combat/skillbook.ts'), town = joined('src/simulation/v2town.ts');
  for (const w of [SHEET, 'SR-1 « A · Les rivaux sortis du titre, encore en ville, seuls »', 'SR-2 « A · Par le coup emprunté : Marek Fend-armure, Tobin Souffle coupé, Vessa Jarret tranché, Rhosk Brise-garde, Orla Assommoir ; Cassius et Ilse aucune »']) assert.ok(book.includes(w), w);
  for (const w of [SHEET, '« A · Un dernier défi à part, une fois par rival sorti du titre : après le défi ordinaire (qui enseigne toujours la signature), le même rival en propose un dernier qui enseigne la super (un créneau, même lieu et même heure) »']) assert.ok(town.includes(w), w);
  // SR-2: one super a rival, by the blow it borrows; Cassius and Ilse none
  assert.deepEqual(SB.LAST_SKILL, Object.fromEntries(Object.entries(ROUTE).map(([who, r]) => [who, r[0]])));
  for (const [who, [id, price]] of Object.entries(ROUTE)) {
    const k = SB.SKILL_BOOK[id];
    assert.equal(k.lastBy, who); assert.equal(k.source, 'buy', 'SR-5: Master Corvin still sells it'); assert.equal(k.price, price, 'at the same price');
    assert.ok(SB.looksOf(id) === k.looks && SB.SIGNATURES[who], `${id} borrows ${who}'s own blow`);
  }
  assert.ok(!SB.LAST_SKILL.cassius && !SB.LAST_SKILL.ilse);
  // SK-7 stands: the signature is taught by the ordinary challenge as before
  assert.equal(SB.SIGNATURES.marek, 'm_ironfall'); assert.equal(SB.SIGNATURES.rhosk, 'm_cleave');
});

test('SR-1 and SR-3: listed with a rival out of the title, from day 6, once the ordinary challenge of the second half is fought; never before, never in the title, never the town\'s fighters', () => {
  const s = day7();
  // out of the title and not fought yet: listed, refused with its reason; the ordinary one is offered as before
  const first = lastOf(s, 'rhosk'); assert.ok(first && !first.ok); assert.match(first.reason, /ordinary challenge first/);
  assert.ok(ordinary(s, 'rhosk').ok);
  // Cassius out of the title has no super: nothing listed; Ilse and the town's fighters neither
  assert.ok(!lasts(s).some((o) => ['cassius', 'ilse', 'aldric', 'ambrose', 'lucan', 'piers', 'kell', 'corra'].includes(o.action.who)));
  assert.match(T.lastChallengeWhy(s, 'cassius'), /no last challenge to give/); assert.match(T.lastChallengeWhy(s, 'ilse'), /no last challenge to give/);
  // in the title (Vessa, Orla): not listed, said why; out of it: listed
  assert.match(T.lastChallengeWhy(s, 'vessa'), /still in the title/);
  assert.ok(lastOf(day7(['vessa'], 'forecourt'), 'vessa') && lastOf(day7(['orla'], 'training'), 'orla'), 'out of the title, the three of the first day give one too');
  assert.ok(!lastOf(day7([], 'forecourt'), 'vessa'));
  // before day 6: none, even for a rival marked out of the title
  const early = day7(); early.day = 5; assert.equal(lasts(early).length, 0);
  assert.match(T.lastChallengeWhy(early, 'rhosk'), /still in the title/);
  // the ordinary challenge fought BEFORE the cut (phase 1) does not open it: Vessa (first half)
  const p1 = day7(['vessa'], 'forecourt'); p1.v2.challenged = { vessa: 3 }; assert.match(lastOf(p1, 'vessa').reason, /ordinary challenge first/);
  p1.v2.challenged = { vessa: 6 }; assert.ok(lastOf(p1, 'vessa').ok);
  // a bout of theirs that day: refused as any challenge is
  const fight = day7(); fight.v2.challenged = { rhosk: 6 }; fight.tournament.matches.push({ round: 5, a: 'rhosk', b: 'tobin', winner: null, close: false, day: 7, seen: false, stage: 'gateFinal' });
  assert.match(lastOf(fight, 'rhosk').reason, /fights in the tournament today/);
  // the default game offers none
  const old = G.namedState('day1-morning'); old.place = 'training'; assert.ok(!G.actions(old).some((o) => o.action.type === 'challenge' && o.action.last));
});

test('SR-3, SR-4: the ordinary challenge teaches the signature, the last one the super: one slot each, the stake of any challenge, the super at level 1, the signature kept', () => {
  let s = day7(); const c0 = s.player.coins;
  s = act(s, { type: 'challenge', who: 'rhosk', stake: 'name' }).state; s = act(s, { type: 'challengeResult', outcome: WIN }).state;
  assert.equal(s.v2.kit.levels.m_cleave, 1, 'the signature, as before'); assert.equal(s.v2.kit.levels.b_crack, undefined, 'and not the super');
  assert.equal(s.v2.challenged.rhosk, 7); assert.equal(s.v2.lastChallenged, undefined, 'the fingerprint of a game that never asks it: no key');
  // the same rival again, an ordinary one: once a phase; the last one: open, in the next slot
  assert.match(G.actions(s).find((o) => o.action.type === 'challenge' && o.action.who === 'rhosk' && !o.action.last).reason, /once since the cut/);
  const next = lastOf(s, 'rhosk'); assert.ok(next.ok, next.reason);
  // its line names the super and the stake (SR-4: 10 coins, or 5 of the name)
  assert.match(next.label, /^Last challenge: Rhosk, out of the title, 10 coins staked \(won: twice back, and Guardbreaker\)$/);
  assert.match(lastOf(s, 'rhosk', 'name').label, /5 of your name staked \(won: as much again, and Guardbreaker\)$/);
  // the same place, the same moment: the sand, a slot (the result spends it)
  const slot = s.slot, day = s.day, coins = s.player.coins;
  let w = act(s, next.action).state;
  assert.deepEqual(w.v2.challenge, { who: 'rhosk', day: 7, stake: 'coins', last: true }); assert.equal(w.player.coins, coins - 10, 'the stake is put on the table');
  assert.match(w.log.at(-1).text, /grants a last challenge/);
  assert.equal(G.actions(w).filter((o) => o.action.type === 'challenge' && o.ok).length, 0, 'one fight waiting at a time');
  w = act(w, { type: 'challengeResult', outcome: WIN }).state;
  assert.equal(w.v2.kit.levels.b_crack, 1, 'the super, at level 1'); assert.equal(w.v2.kit.levels.m_cleave >= 1, true, 'the signature kept');
  assert.equal(w.player.coins, coins + 10, 'the stake back twice'); assert.equal(w.v2.lastChallenged.rhosk, 7); assert.equal(w.v2.challenged.rhosk, 7, 'the ordinary count untouched');
  assert.ok(w.slot !== slot || w.day !== day, 'the bout takes its slot'); assert.equal(w.v2.challenge, undefined);
  assert.ok(w.log.some((e) => e.id === 'skill:learnt' || /Guardbreaker/.test(e.text)), 'said');
  // once per rival: never a second last challenge, listed no more
  assert.ok(!lasts(later(w)).some((o) => o.action.who === 'rhosk'), 'given, not listed again');
  assert.match(T.lastChallengeWhy(later(w), 'rhosk'), /already given you a last challenge/);
  // a super already bought (level 1) is raised by the win, as any skill a challenge teaches
  let b = day7(); b.v2.challenged = { tobin: 6 }; b.v2.kit.levels.b_wind = 1;
  assert.match(lastOf(b, 'tobin').label, /and Winding Blow\)/);
  b = act(act(b, lastOf(b, 'tobin').action).state, { type: 'challengeResult', outcome: WIN }).state; assert.equal(b.v2.kit.levels.b_wind, 2);
  // held at the training's cap, it promises none: the line says so, the win teaches nothing more (Master Corvin's lessons go further)
  let c = day7(); c.v2.challenged = { tobin: 6 }; c.v2.kit.levels.b_wind = K.TRAIN_CAP;
  assert.ok(!/Winding Blow/.test(lastOf(c, 'tobin').label)); assert.equal(K.lastSkill(c, 'tobin'), null);
  c = act(act(c, lastOf(c, 'tobin').action).state, { type: 'challengeResult', outcome: WIN }).state; assert.equal(c.v2.kit.levels.b_wind, K.TRAIN_CAP);
  assert.ok(c.player.coins >= 0 && c0 === 100);
});

test('SR-4: a name staked is won again, a defeat costs the stake and teaches nothing and still uses the last challenge; calling it off gives the coins back and keeps it', () => {
  const base = day7(); base.v2.challenged = { tobin: 6, orla: 6 };
  const rep0 = base.player.reputation, coins0 = base.player.coins;
  // won on the name: +5 reputation
  let n = act(base, lastOf(base, 'tobin', 'name').action).state; n = act(n, { type: 'challengeResult', outcome: WIN }).state;
  assert.equal(n.player.reputation, rep0 + 5); assert.equal(n.v2.kit.levels.b_wind, 1); assert.equal(n.player.coins, coins0, 'no coins staked');
  // lost on the coins: the stake gone, nothing learnt, never a wound, the last challenge spent
  let l = act(base, lastOf(base, 'tobin').action).state; l = act(l, { type: 'challengeResult', outcome: LOSS }).state;
  assert.equal(l.player.coins, coins0 - 10); assert.equal(l.v2.kit.levels.b_wind, undefined); assert.equal(l.v2.lastChallenged.tobin, 7); assert.equal(l.player.injury ?? 0, 0);
  assert.ok(!lasts(later(l)).some((o) => o.action.who === 'tobin'));
  // called off: the coins back, nothing spent
  let o = act(base, lastOf(base, 'tobin').action).state; assert.equal(o.player.coins, coins0 - 10);
  o = act(o, { type: 'cancelChallenge' }).state; assert.equal(o.player.coins, coins0); assert.equal(o.v2.challenge, undefined); assert.equal(o.v2.lastChallenged, undefined);
  assert.ok(lastOf(o, 'tobin').ok);
  // too poor to stake: refused as any challenge (the name serves)
  const poor = structuredClone(base); poor.player.coins = 5; assert.match(lastOf(poor, 'tobin').reason, /10 coins/); assert.ok(lastOf(poor, 'tobin', 'name').ok);
});

test('SR-3 / the second half: a challenge won gives what it gives, the rival\'s plan and the cards too; the offers name it apart (a new diamond), the once-a-phase tag says once a rival', () => {
  let s = day7(); s.v2.challenged = { rhosk: 6 };
  const a = lastOf(s, 'rhosk').action, ord = ordinary(s, 'tobin').action;
  assert.notEqual(O.offerKey(s, a), O.offerKey(s, { ...a, last: undefined }), 'the last challenge is another offer than the ordinary one');
  assert.match(O.offerKey(s, a), /:last$/); assert.ok(!/:last$/.test(O.offerKey(s, ord)));
  s = act(act(s, a).state, { type: 'challengeResult', outcome: WIN }).state;
  assert.ok(s.v2.cards?.offers?.some((c) => c.stage === 'challenge' && c.foe === 'rhosk'), 'the three cards of stats of a challenge won');
  const src = joined('src/ui/townUi.ts');
  for (const w of ["'ui.onceRival'", "'ui.oncePhase'", "'v2.challenge.lastTitle'", 'lastSkill(s, who)']) assert.ok(src.includes(w), w);
});

test('the skills page says whom a super is also won from, in both languages; the words, slots and refusals of the route', () => {
  const sk = joined('src/ui/skills.ts'); assert.ok(sk.includes("tx('ui.skill.lastBy'") && sk.includes('k?.lastBy'));
  const keys = ['v2.challenge.lastCoins', 'v2.challenge.lastCoinsPlain', 'v2.challenge.lastName', 'v2.challenge.lastNamePlain', 'v2.challenge.lastLogCoins', 'v2.challenge.lastLogName', 'v2.challenge.lastTitle', 'v2.last.none', 'v2.last.notOut', 'v2.last.first', 'v2.last.done', 'ui.onceRival', 'ui.skill.lastBy'];
  const slots = (t) => [...t.matchAll(/\{(\w+)(?:\|\w+)?\}/g)].map((m) => m[1]).sort().join();
  for (const k of keys) { assert.ok(EN[k] && FR[k], k); assert.equal(slots(FR[k]), slots(EN[k]), `${k}: the same slots`); }
  assert.equal(TX.tx('ui.skill.lastBy', { name: 'Marek', day: 6 }), 'Also won in a last challenge against Marek, once out of the title (from day 6).');
  inFrench(() => assert.match(TX.tx('ui.skill.lastBy', { name: 'Marek', day: 6 }), /dernier défi contre Marek/));
  // the French lines of a last challenge name the super in French
  const s = day7(['vessa'], 'forecourt'), s2 = day7(['orla'], 'training'); s.v2.challenged = { vessa: 6 }; s2.v2.challenged = { orla: 6 };
  inFrench(() => { assert.match(lastOf(s, 'vessa').label, /Dernier défi : .*hors de la course au titre, 10 pièces en jeu \(victoire : le double, et Jarret tranché\)/); assert.match(lastOf(s2, 'orla', 'name').label, /réputation en jeu \(victoire : autant en plus, et Assommoir\)/); });
  // the guide's chapter says it, once, with no digit of its own
  assert.match(EN['tut.ch.challenges.body'], /offers, once, a last challenge/); assert.match(FR['tut.ch.challenges.body'], /offre, une fois, un dernier défi/);
  for (const [who, r] of Object.entries(ROUTE)) assert.ok(EN[`skill.${r[0]}`] === r[2] && FR[`skill.${r[0]}`] === r[3], who);
});

test('the save keeps it and a game that never uses it keeps its fingerprint', () => {
  let s = day7(); s.v2.challenged = { rhosk: 6 };
  const before = G.hash(s);
  s = act(act(s, lastOf(s, 'rhosk').action).state, { type: 'challengeResult', outcome: WIN }).state;
  assert.notEqual(G.hash(s), before);
  const back = G.deserialize(G.serialize(s)); assert.deepEqual(back.v2.lastChallenged, { rhosk: 7 }); assert.equal(G.hash(back), G.hash(s));
  // a game with the ordinary challenge alone has no `lastChallenged` key (an older save reads as it was)
  let o = day7(); o = act(act(o, ordinary(o, 'rhosk').action).state, { type: 'challengeResult', outcome: WIN }).state;
  assert.ok(!('lastChallenged' in o.v2)); assert.ok(!JSON.stringify(G.canonical ? G.canonical(o) : o).includes('lastChallenged'));
});

test('the laboratory\'s curious player takes a last challenge and brings the super it won in place of its support; the switch turns it off (journal Passe SU4)', () => {
  assert.equal(L.LAB_LAST.on, true);
  const policy = L.POLICIES.curious;
  // (seed 101 again since the Speed's rule and the race fitted at lot L4, journal Passe CC23: seed 109 no longer brings a super)
  // (seed 109 since the critical hit in the heavy blow's place and the race fitted again, journal Passe CC11: seed 101 takes a last challenge against Vessa but brings no super; seed 101 since the action points, journal Passe CC10)
  // (seed 109 since the rivals react and the race fitted again, journal Passe CC26: seed 101 takes none; 11, 16, 19, 109 and 117 among others do)
  // (seed 1 since the skills weigh more on the gauge and the race fitted again, journal Passe JR3: most games take one now; 1, 4, 6 and 14 among others)
  const on = L.autoplay(1, policy, 'Ren', 200, 'v2').state;
  assert.ok(on.v2.lastChallenged?.vessa !== undefined, 'a last challenge taken');
  assert.ok(on.v2.kit.loadout.some((id) => SB.SKILL_BOOK[id]?.lastBy), 'a super brought');
  assert.equal(on.v2.kit.loadout.filter((id) => SB.SKILL_BOOK[id]?.lastBy).length, 1, 'one super at most (SK-2)');
  L.LAB_LAST.on = false;
  try { const off = L.autoplay(1, policy, 'Ren', 200, 'v2').state; assert.ok(!off.v2.lastChallenged, 'none with the switch off'); assert.ok(!off.v2.kit.loadout.some((id) => SB.SKILL_BOOK[id]?.lastBy)); }
  finally { L.LAB_LAST.on = true; }
});
