/** The black curtain before a page change (the operator's rule of 2026-11-03, « no hard cut between screens »; his AU-07 « Appliquer la règle : le même
 *  fondu au noir avant chaque changement de page », journal Passe AU2; built in journal Passe LC4): the fade the walk through a way out already draws
 *  (src/ui/exits.ts, `.pm-fade`, 0.35 s to the page's ink), then the next page, whose loading screen opens on that same ink and lifts once it is ready.
 *  A curtain already down (a way out walked) is not drawn twice; the version 2's sound goes down meanwhile (its own wait, SA-15). The fade is kept with the
 *  reduced motion (RG-5, « les fondus gardés »). Nothing else: no DOM read, the next page's own loading does the rest. */

/** the fade's length, as the way out's (ms), and how long a page change waits for it at most: a tab out of sight draws no frame, and the page must still leave */
export const CURTAIN_MS = 350, CURTAIN_WAIT_MS = 1000;

/** resolves once `f`'s fade is drawn whole: the end of its transition, then the frame that shows it (journal Passe AL3: a timer counted from the curtain's
 *  creation left before the end, the fade starting two frames later, the last frame drawn at 0.85 to 0.999); three frames, the end being told in the frame that reaches
 *  it, before that frame is painted; after CURTAIN_WAIT_MS whatever happens */
function drawnDown(f: HTMLElement): Promise<void> {
  return new Promise((r) => {
    let done = false;
    const end = (): void => { if (!done) { done = true; r(); } };
    const shown = (): void => { requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(end))); };
    if (getComputedStyle(f).opacity === '1') shown();
    else f.addEventListener('transitionend', shown);
    setTimeout(end, CURTAIN_WAIT_MS);
  });
}

/** draws the curtain (or finds the one a way out drew) and resolves once it is down */
export function curtainDown(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  const down = [...document.querySelectorAll<HTMLElement>('.pm-fade, .pm-curtain')].find((f) => f.style.opacity === '1');
  if (down) return drawnDown(down);
  const f = document.createElement('div');
  f.className = 'pm-curtain';
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = `position:fixed;inset:0;z-index:2147483000;background:var(--ds-ink,#0b0d14);opacity:0;transition:opacity ${CURTAIN_MS / 1000}s ease-in;pointer-events:all`;
  document.body.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = '1'; }));
  return drawnDown(f);
}

/** leaves for `url` without a curtain, once the sound's own fade has had its time: only where the next page carries this one's last picture and fades from it (the
 *  opening's survey into the quay, src/ui/openingCarry.ts; the operator's TR-1, journal Passe RT2, which took that one change of page out of AU-07's curtain) */
export function leaveCarried(url: string): void {
  const wait: number = (window as { __soundLeave?: () => number }).__soundLeave?.() ?? 0;
  setTimeout(() => location.assign(url), wait);
}

/** leaves for `url` (or reloads the page) behind the curtain, once the sound's own fade has had its time */
export function leavePage(url: string | 'reload'): void {
  const wait: number = (window as { __soundLeave?: () => number }).__soundLeave?.() ?? 0;
  const go = () => { if (url === 'reload') location.reload(); else location.assign(url); };
  const from = performance.now();
  void curtainDown().then(() => { const left = wait - (performance.now() - from); if (left > 0) setTimeout(go, left); else go(); });
}
