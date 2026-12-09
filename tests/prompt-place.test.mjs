// Where the talk prompt goes next to the corner's keys (journal Passe AU7): centred while there is room, else to the left, else above.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ROOT, load } from './load.mjs';

const { promptPlace, PROMPT_GAP, PROMPT_EDGE } = await load('/src/ui/promptPlace.ts');

/** a 1280 x 720 window: the prompt's words 340 wide, centred, on the keys' rows */
const words = { left: 470, right: 810, top: 640, bottom: 662 };
const moved = (w, { shift, lift }) => ({ left: w.left - shift, right: w.right - shift, top: w.top - lift, bottom: w.bottom - lift });
const meet = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

test('the prompt stays centred while the keys leave it room', () => {
  assert.deepEqual(promptPlace(words, { left: 900, right: 1206, top: 650, bottom: 676 }), { shift: 0, lift: 0 });
  assert.deepEqual(promptPlace(words, { left: words.right + PROMPT_GAP, right: 1206, top: 650, bottom: 676 }), { shift: 0, lift: 0 });
});

test('it moves left of the day bout\'s long key, the clear space kept', () => {
  const keys = { left: 610, right: 1206, top: 650, bottom: 676 };
  assert.ok(meet(words, keys), 'the case is the defect: centred, it lies on the keys');
  const p = promptPlace(words, keys), after = moved(words, p);
  assert.equal(p.lift, 0);
  assert.equal(keys.left - after.right, PROMPT_GAP);
  assert.ok(after.left >= PROMPT_EDGE);
});

test('with no room on the left it stands above the keys', () => {
  const narrow = { left: 280, right: 620, top: 520, bottom: 542 }, keys = { left: 230, right: 826, top: 530, bottom: 556 };
  const p = promptPlace(narrow, keys), after = moved(narrow, p);
  assert.equal(p.shift, 0);
  assert.ok(after.bottom < keys.top);
  assert.ok(!meet(after, keys));
});

test('keys on other rows move nothing', () => {
  assert.deepEqual(promptPlace(words, { left: 0, right: 1280, top: 680, bottom: 706 }), { shift: 0, lift: 0 });
});

test('the town page places the prompt every frame, against its keys and their preview', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'src/ui/townUi.ts'), 'utf8');
  assert.match(ui, /this\.placePrompt\(\);/);
  assert.match(ui, /#pm-todo\.on/);
  assert.match(ui, /promptPlace\(words, corner\)/);
});
