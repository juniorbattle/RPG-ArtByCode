import * as THREE from 'three';
import type { App } from '../app/App';
import { el } from './style';
import { fontsReady } from './design/system';
import { curtainDown } from './curtain';
import { dropStill, revealStill } from './openingCarry';
import { TIMES, QUAY, quayDip, quayFocus, quayPlan, quayView, storyAt } from './opening';
import { passKeys, skipButton, storyLine, storySecs } from './storyLine';

/** The opening's last shot, on the quay itself (the operator's OR-3 « A · Un quatrième plan, le dernier : la quay, des façades à l’étal, jusqu’à Ren », journal Passe OV4; the
 *  plan is src/ui/opening.ts): the camera follows a point walking the quay from its bridge end to Ren (`App.tour`), so that the district frames it with its own framings (the
 *  frontage D, the forge C, the stalls B) and nothing its renderer culls goes missing; the last three lines of the narration over it. Under the game's reduced motion, three
 *  still views joined by a dip through the page's ink (OV-7). Esc, the pad's B or Start, or the button passes it: the ink, Ren, the ink lifts (OR-5); a replay leaves for
 *  the game behind that ink instead (`leaving`). Runs on the page's own loop (the district draws itself). When the page came with the survey's last picture over it
 *  (`carried`, TR-1, src/ui/openingCarry.ts), the clock starts once the district has drawn behind it, and the picture fades into the shot as a survey shot into the next. */

export interface QuayShotOptions {
  /** the player's name, in the last line */
  name: string;
  /** the game's reduced motion: nothing glides */
  calm: boolean;
  /** the page is left once the shot is over (a replay): the ink is not lifted on a pass */
  leaving?: boolean;
  /** the survey's last picture is over the page (TR-1): it fades into the shot */
  carried?: boolean;
  /** the player already asked to pass while the page was built */
  passed?: boolean;
}

export function playQuayShot(app: App, o: QuayShotOptions): Promise<{ passed: boolean }> {
  const ren = app.actors.player.pos, home: [number, number] = [ren.x, ren.z];
  const plan = quayPlan(storySecs(o.name), o.carried ? QUAY.leadCarried : QUAY.lead);
  const first = quayFocus(0, plan, home, o.calm);
  const focus = new THREE.Vector3(first[0], 0, first[1]);
  // the camera takes the first view at once, under the loading screen: the arrival hold (the district's establishing view) is not part of this shot
  app.graph.arrival = false;
  app.tour = focus;
  app.graph.snap(focus, app.rig);
  // E, Space: the district's own talk waits for the page's interface
  app.actors.interact = () => {};

  const black = el('div', 'pm-curtain op-black');
  black.setAttribute('aria-hidden', 'true');
  black.style.cssText = 'position:fixed;inset:0;z-index:40;background:var(--ds-ink);opacity:0;pointer-events:none';
  document.body.appendChild(black);

  let t = 0, last = 0, n = 0, view = 0, passed = false, done = false;
  let resolve!: (r: { passed: boolean }) => void;
  const over = new Promise<{ passed: boolean }>((r) => { resolve = r; });
  const line = storyLine(o.name);
  const settle = (): void => { app.tour = null; app.graph.snap(ren, app.rig); };
  const clear = (): void => { line.remove(); skip.remove(); keys.off(); };
  const end = (): void => {
    done = true;
    resolve({ passed });
  };
  /** the player passes: the ink comes up, then Ren stands in his framing under it */
  const pass = (): void => {
    if (passed || done) return;
    passed = true;
    keys.off();
    skip.classList.remove('on');
    if (o.leaving) { void curtainDown().then(() => { dropStill(); clear(); end(); }); return; }
    const secs = QUAY.dip;
    black.style.transition = `opacity ${secs}s ease-in`;
    black.style.opacity = '1';
    line.show(null, 0, 0);
    setTimeout(() => {
      dropStill();
      settle();
      clear();
      // two frames drawn on Ren's framing under the ink before it lifts
      requestAnimationFrame(() => requestAnimationFrame(() => {
        black.style.transition = `opacity ${secs}s ease-out`;
        black.style.opacity = '0';
        setTimeout(() => black.remove(), secs * 1000 + 50);
        end();
      }));
    }, secs * 1000 + 30);
  };
  const skip = skipButton(pass);
  const keys = passKeys(pass);

  const hook = {
    calm: o.calm, total: plan.total, cues: plan.cues,
    skip: pass,
    /** what is on screen now, for the proofs (tools/opening-flow.mjs): the clock, the point followed, the framing, the line */
    state: () => ({
      t, done, passed, calm: o.calm, black: Number(black.style.opacity), line: line.key, lineOpacity: line.opacity,
      focus: app.tour ? [+app.tour.x.toFixed(3), +app.tour.z.toFixed(3)] : null, ren: [+ren.x.toFixed(3), +ren.z.toFixed(3)],
      framing: app.graph.target, active: app.graph.activeIds(), camera: app.rig.camera.position.toArray().map((v) => +v.toFixed(3)), view,
    }),
  };
  (window as unknown as { __quay: typeof hook }).__quay = hook;

  const step = (now: number): void => {
    if (done || passed) return;
    const dt = last ? Math.min(0.05, Math.max(0, (now - last) / 1000)) : 0;
    last = now;
    keys.poll();
    if (passed) return;
    t = Math.min(plan.total, t + dt);
    const at = quayFocus(t, plan, home, o.calm);
    focus.set(at[0], 0, at[1]);
    if (o.calm) {
      const v = quayView(t, plan);
      // the change of view happens at the dip's darkest, the camera set there at once
      if (v !== view) { view = v; app.graph.snap(focus, app.rig); }
      black.style.opacity = String(quayDip(t, plan));
    }
    const said = storyAt(plan.cues, t);
    line.show(said.cue, said.opacity, said.veil);
    skip.classList.toggle('on', t > 2.0 && t < plan.total - TIMES.lineFade);
    // ready to the tools once a few frames have been drawn
    if (++n === 4) (window as unknown as { __ready: boolean }).__ready = true;
    if (t >= plan.total) { settleAtEnd(); clear(); black.remove(); end(); return; }
    requestAnimationFrame(step);
  };
  /** the walk has ended on Ren: the follow goes back to him where it stands (the camera is not snapped: it is already at rest on him) */
  const settleAtEnd = (): void => { app.tour = null; };
  // the first line waits for its fonts (never shown in a fallback); a carried picture also waits for the district to have drawn behind it (three frames), then
  // fades into it as the clock starts
  const frames = (n: number): Promise<void> => new Promise((r) => { const f = () => { if (--n < 0) r(); else requestAnimationFrame(f); }; f(); });
  void fontsReady().then(async () => {
    if (o.passed) { pass(); return; }
    if (o.carried) { await frames(3); if (passed || done) return; revealStill(); }
    requestAnimationFrame(step);
  });
  return over;
}
