// The black curtain leaves once its fade is drawn whole (journal Passe AL3, the alignment audit's AL2): a timer counted from the curtain's creation left the page
// before the end of the fade. A fallback keeps a page change from ever hanging.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const C = await load('/src/ui/curtain.ts');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** a page with just what the curtain reads; `frames` are the callbacks waiting for the next frame */
function page(existing = []) {
  const frames = [], made = [];
  const element = () => ({ style: {}, on: {}, computed: '0', setAttribute() {}, addEventListener(t, f) { this.on[t] = f; } });
  globalThis.document = { createElement: () => { const e = element(); made.push(e); return e; }, querySelectorAll: () => existing, body: { appendChild() {} } };
  globalThis.getComputedStyle = (e) => ({ opacity: e.computed });
  globalThis.requestAnimationFrame = (f) => frames.push(f);
  return { made, element, frame: () => frames.splice(0).forEach((f) => f()) };
}
const after = () => { delete globalThis.document; delete globalThis.getComputedStyle; delete globalThis.requestAnimationFrame; };
const watch = (p) => { const s = { down: false }; void p.then(() => { s.down = true; }); return s; };

test('the curtain is down once its transition has ended and a frame has shown it, not on a timer from its creation', async () => {
  const d = page(), s = watch(C.curtainDown()), f = d.made[0];
  d.frame(); d.frame();
  assert.equal(f.style.opacity, '1', 'the fade starts two frames later');
  await wait(C.CURTAIN_MS + 50);
  assert.equal(s.down, false, 'the fade\'s own length gone by, its end not yet told: the page stays');
  f.on.transitionend(); d.frame(); d.frame(); await wait(0);
  assert.equal(s.down, false, 'two frames: the whole black is not yet painted for good');
  d.frame(); await wait(0);
  assert.equal(s.down, true);
  after();
});

test('a tab that draws no frame still leaves, after CURTAIN_WAIT_MS', async () => {
  page();
  const s = watch(C.curtainDown());
  await wait(C.CURTAIN_WAIT_MS - 150);
  assert.equal(s.down, false);
  await wait(300);
  assert.equal(s.down, true);
  assert.ok(C.CURTAIN_WAIT_MS <= 1500);
  after();
});

test('a way out\'s fade already drawn is not drawn twice, and is waited for if it is not whole yet', async () => {
  const fade = { style: { opacity: '1' }, on: {}, computed: '0.6', addEventListener(t, f) { this.on[t] = f; } };
  const d = page([fade]), s = watch(C.curtainDown());
  assert.equal(d.made.length, 0, 'no second curtain');
  d.frame(); d.frame(); await wait(0);
  assert.equal(s.down, false);
  fade.on.transitionend(); d.frame(); d.frame(); d.frame(); await wait(0);
  assert.equal(s.down, true);
  after();
});
