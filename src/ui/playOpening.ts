import { PlazaApp } from '../world/PlazaApp';
import { placeName, type GameState } from '../simulation';
import { plazaPeople } from '../simulation/v2places';
import { PLAZA_CROWD_MAX } from '../simulation/v2react';
import { tx, shortName } from '../narrative/text';
import { reducedMotion } from '../settings/settings';
import { keyCap } from '../input/caps';
import { fontsReady, installDesign } from './design/system';
import { progressOn, toneLoading } from './loading';
import { go, installGameApi, type Boot } from './play';
import { writeSave } from './save';
import { showZoneCard } from './zoneCard';
import { el } from './style';
import { SURVEY, SURVEY_BUNTING, SURVEY_LOOK, TIMES, afterOpening, blackAt, cameraAt, cardsAt, shotOpacity, surveyState, timeline } from './opening';

/** The opening of the game, played (journal Passe OV2; the plan and its decisions are in src/ui/opening.ts): the festive Cité at midday seen over three of its districts, one
 *  shot each, the camera gliding from 14° down to 8°, each shot an actual scene of the game (the people who stand there at that hour, the crowd at the game's ceiling, the bunting at
 *  its highest tier) and each joined to the next by a cross-fade; the game's title at the start, each district's name on a card, no dialogue, « titre » playing throughout; then the
 *  curtain and the quay, whose arrival view comes down on Ren by itself (`welcome`, src/ui/playTown.ts). A square is built while the one before is on screen (the page's shared
 *  uniforms are given back to each before it draws: PlazaApp.bindShared); a shot that is not ready when its turn comes holds the timeline, one that fails ends the opening. Esc
 *  or the pad's B or the button passes it at any moment (the curtain, then the page it leads to); under the game's reduced motion the camera stays where each shot starts and
 *  the fades are kept. Nothing of the game is changed but the mark `$opening`. */

const CSS = `
.op-skip{position:fixed;z-index:45;right:var(--ds-gutter,24px);bottom:max(18px,env(safe-area-inset-bottom,0px));display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 14px;font:400 var(--ds-fs-small)/1 var(--ds-text);color:var(--ds-ivory);background:var(--ds-veil);border:0;border-radius:0;cursor:pointer;opacity:0;transition:opacity .6s}
.op-skip.on{opacity:.9}
.op-skip:hover,.op-skip:focus{opacity:1;outline:0;text-decoration:underline 1px var(--ds-accent);text-underline-offset:6px}
.op-title{position:fixed;z-index:30;left:50%;top:42%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;opacity:0;padding:34px 120px 38px;background:radial-gradient(closest-side,var(--ds-veil-strong) 70%,transparent 100%)}
.op-title b{display:block;font:400 var(--ds-fs-title-huge)/1.05 var(--ds-title);color:var(--ds-ivory);white-space:nowrap}
.op-title i{display:block;width:96px;margin:14px auto 12px;border-top:1px solid var(--ds-accent)}
.op-title small{display:block;font-size:var(--ds-fs-label);color:var(--ds-ivory);letter-spacing:.04em}
@media (max-width:700px),(max-height:480px){.op-title{padding:16px 36px 18px}.op-title b{font-size:var(--ds-fs-title-big)}}
`;

const CARD_KEY = { forecourt: 'open.card.forecourt', training: 'open.card.training', festival: 'open.card.festival' } as const;
/** how a card's opacity follows its time: a fade up and a fade down of `f` s inside `[at, at + for]` */
const envelope = (t: number, at: number, dur: number, f = 0.6): number => Math.max(0, Math.min(1, (t - at) / f, (at + dur - t) / f));

export async function startPlayOpening(b: Boot, st0: GameState, plan: 'first' | 'replay'): Promise<void> {
  const st = st0;
  const calm = reducedMotion();
  installGameApi(() => st, () => {}, () => false);
  installDesign(SURVEY_LOOK);
  toneLoading(b.label, SURVEY_LOOK);
  if (!document.getElementById('op-css')) { const s = document.createElement('style'); s.id = 'op-css'; s.textContent = CSS; document.head.appendChild(s); }
  const { slots, total: planned } = timeline();
  let total = planned;

  // the black over the picture: the ink from the first frame, lifting over `fadeIn`; at the end it is the curtain the page leaves behind (src/ui/curtain.ts reads a `.pm-curtain`
  // at opacity 1 as already down)
  const black = el('div', 'pm-curtain op-black');
  black.setAttribute('aria-hidden', 'true');
  black.style.cssText = 'position:fixed;inset:0;z-index:40;background:var(--ds-ink);opacity:1;pointer-events:none';
  document.body.appendChild(black);
  const title = el('div', 'pm op-title', `<b>Cité du Tournoi</b><i></i><small>${tx('ui.title.tag')}</small>`);
  document.body.appendChild(title);
  const skip = el('button', 'pm op-skip', `${keyCap('Esc')}<span>${tx('open.skip')}</span>`);
  // (out of the keyboard's reach: Enter, Space and the pad's A, which a player presses to go on, never pass it by mistake; Esc and the pad's B do, a click on the button too)
  skip.type = 'button'; skip.tabIndex = -1;
  document.body.appendChild(skip);

  // the squares, one canvas each (the first on the page's own), built one after another
  const apps: Array<PlazaApp | null> = SURVEY.map(() => null), canvases: Array<HTMLCanvasElement | null> = SURVEY.map(() => null);
  const building = new Set<number>(), failed = new Set<number>(), gone = new Set<number>();
  let error: string | null = null;
  const canvasFor = (i: number): HTMLCanvasElement => {
    if (i === 0) return b.canvas;
    const c = document.createElement('canvas');
    c.style.cssText = 'display:block;position:fixed;left:0;top:0;width:100vw;height:100vh;opacity:0';
    document.body.insertBefore(c, black);
    return c;
  };
  const build = async (i: number, onProgress: (phase: string, f: number) => void): Promise<void> => {
    if (building.has(i)) return;
    building.add(i);
    try {
      const shot = SURVEY[i], sst = surveyState(st, shot.place), canvas = canvasFor(i);
      canvases[i] = canvas;
      // no visibility bake (a free camera over a square: every part kept, a tenth more triangles), the people who stand there at that hour, the crowd at the game's ceiling
      const q = new URLSearchParams({ vis: '0' });
      for (const k of ['painters', 'cast', 'plazafog', 'plazadof', 'plazasun', 'res', 'msaa', 'refl']) if (b.params.has(k)) q.set(k, b.params.get(k)!);
      const app = new PlazaApp({ canvas, params: q, kind: shot.kind, time: SURVEY_LOOK, people: plazaPeople(sst), crowd: PLAZA_CROWD_MAX, bunting: SURVEY_BUNTING, onProgress });
      await app.init();
      // Ren stands out of every picture of the survey: he appears on the quay (OV-3)
      app.player.hidden = true; app.locked = true;
      app.cinema = cameraAt(shot, 0, calm);
      apps[i] = app;
    } catch (e) {
      failed.add(i); error = String((e as Error)?.message ?? e);
      console.warn('[opening] a shot failed to build:', e);
    }
  };

  const next = (): void => { go(b.params, afterOpening(plan)); };
  let ended = false;
  const finish = (): void => {
    if (ended) return;
    ended = true;
    window.removeEventListener('keydown', onKey, true);
    // the mark: the opening was seen or passed (a new game's only; a replay leaves the game as it stands)
    if (plan === 'first' && st.v2 && !st.v2.$opening) { st.v2.$opening = true; writeSave(st); }
    document.querySelectorAll('.pm-zone').forEach((e) => e.remove());
    next();
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape' || e.repeat) return;
    e.preventDefault(); e.stopPropagation();
    finish();
  };
  window.addEventListener('keydown', onKey, true);
  skip.addEventListener('click', finish);

  // the first two squares, under the loading screen (the second built while the black lifts froze the page for half a second; the third is built while the first is gone)
  const prog = progressOn(b.label, b.bar);
  await build(0, (p, f) => prog(p, f * 0.5));
  if (failed.has(0)) { finish(); return; }
  await build(1, (p, f) => prog(p, 0.5 + f * 0.5));
  b.loading.style.opacity = '0';
  setTimeout(() => b.loading.remove(), 900);
  await fontsReady();
  // « titre » takes up from the title screen and goes on through the three shots (OV-5); the ambience is the forecourt's, the first shot's
  void import('../audio/Sound').then((m) => m.sound().setScene('forecourt', SURVEY_LOOK, false, st.seed, { opening: true }));
  void import('../input/PadInput').then((m) => m.installPad({ sound: () => import('../audio/Sound').then((s) => s.sound()) }));

  // the director's clock and its frame
  let t = 0, last = performance.now(), cardShown: number | null = null, n = 0;
  const hook = {
    plan, calm, planned, get total() { return total; }, slots,
    t: () => t,
    skip: finish,
    /** what is on screen now, for the proofs (tools/opening-flow.mjs, tests): the clock, each shot's opacity and camera, the black, the cards, the people */
    state: () => ({
      t, ended, calm, black: Number(black.style.opacity), titleOpacity: Number(title.style.opacity), card: cardShown, error,
      shots: SURVEY.map((s, i) => { const a = apps[i], c = a?.cinema; return { index: i, kind: s.kind, built: !!a, gone: gone.has(i), opacity: Number(canvases[i]?.style.opacity ?? 0), pitchDeg: c ? +(c.pitch * 180 / Math.PI).toFixed(2) : null, dist: c ? +c.dist.toFixed(2) : null, yawDeg: c ? +(c.yaw * 180 / Math.PI).toFixed(2) : null, crowd: a ? a.people.filter((p) => p.role === 'crowd').length : 0, people: a ? a.people.length : 0, bunting: a?.place?.stats?.bunting ?? null }; }),
    }),
  };
  (window as unknown as { __opening: typeof hook }).__opening = hook;

  // the pad's B and Start pass it (the pad layer speaks in pages, dialogues and duels, not here: this page reads the two buttons itself, a press once; A, which goes on, passes nothing)
  let padWas = false;
  const padPassed = (): boolean => {
    const pads = (typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : []) as ArrayLike<Gamepad | null>;
    let down = false;
    for (let i = 0; i < pads.length; i++) { const g = pads[i]; if (g && (g.buttons[1]?.pressed || g.buttons[9]?.pressed)) down = true; }
    const edge = down && !padWas; padWas = down;
    return edge;
  };

  const step = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (padPassed()) { finish(); return; }
    // a shot whose turn has come and that is not built yet holds the clock; one that failed ends the opening
    let adv = dt;
    for (const s of slots) {
      if (s.index === 0 || apps[s.index] || gone.has(s.index)) continue;
      // a shot that could not be built ends the opening where the shot before it ends (no cross-fade into nothing): the game goes on
      if (failed.has(s.index)) { total = Math.min(total, slots[s.index - 1].end); continue; }
      if (t + adv >= s.start) adv = Math.max(0, s.start - 1e-3 - t);
    }
    t += adv;
    // the third square is prepared once the first has gone (two are alive at most, a context each)
    if (gone.has(0)) void build(2, () => {});
    // each live shot: its camera, its frame, its opacity
    for (const s of slots) {
      const app = apps[s.index];
      if (!app || gone.has(s.index)) continue;
      // a square built ahead of its turn waits unseen and undrawn (one scene at a time but for the cross-fades)
      if (t < s.start - 0.2) continue;
      app.cinema = cameraAt(s.shot, (t - s.start) / s.shot.secs, calm);
      app.update(dt);
      app.render();
      const c = canvases[s.index];
      if (c) c.style.opacity = String(shotOpacity(slots, s.index, t));
      // the next shot whole on top: this one goes (its context given back)
      const nx = slots[s.index + 1];
      if (nx && apps[nx.index] && t >= nx.start + TIMES.cross) {
        gone.add(s.index); apps[s.index] = null;
        app.dispose();
        if (s.index === 0) b.canvas.style.visibility = 'hidden'; else canvases[s.index]?.remove();
      }
    }
    // the black, the title, the districts' cards, the button
    black.style.opacity = String(blackAt(t, total));
    const cards = cardsAt(slots, t);
    title.style.opacity = String(cards.title ? envelope(t, TIMES.titleAt, TIMES.titleFor) : 0);
    if (cards.district !== null && cards.district !== cardShown) {
      const shot = SURVEY[cards.district];
      showZoneCard(shortName(placeName(shot.place, true)), tx(CARD_KEY[shot.kind]));
    }
    cardShown = cards.district ?? cardShown;
    skip.classList.toggle('on', t > 2.0 && t < total - 1.2);
    // ready to the tools once a few frames have been drawn
    if (++n === 4) (window as unknown as { __ready: boolean }).__ready = true;
    if (t >= total) { finish(); return; }
    if (!ended) requestAnimationFrame(step);
  };
  requestAnimationFrame((now) => { last = now; requestAnimationFrame(step); });
}
