// A line of the duel is played up to 1e-9 s before the clock reaches it (journal Passe SL1): a reaction drawn then had a clip time a hair below 0, and a looping clip
// (a combat sheet's block) gave the frame -1, which does not exist (journal Passe AL3, found by tools/auto-arena-proof.mjs: a rival blinking as it guarded).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const AV = await load('/src/arena/autoView.ts');

test('no clip starts before its own time 0, on the very instant a line is played early', () => {
  let reacts = 0;
  for (const foe of ['marek', 'vessa', 'orla', 'cassius', 'ilse', 'rhosk', 'tobin']) {
    const d = AV.sceneAutoDuel(foe);
    for (const e of d.result.log.filter((x) => x.ev === 'react' || x.ev === 'guarded' || x.ev === 'dodged')) {
      const v = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
      v.step(e.t - 1e-12);
      if (e.ev === 'react') reacts++;
      for (const seat of ['ren', 'marek']) assert.ok(v.f[seat].anim.t >= 0, `${foe}, ${e.ev} at ${e.t}: ${seat}'s ${v.f[seat].anim.name} at ${v.f[seat].anim.t}`);
    }
  }
  assert.ok(reacts > 5, `${reacts} reactions looked at`);
});
