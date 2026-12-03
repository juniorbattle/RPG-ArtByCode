import { TIMES } from './opening';

/** The survey's last picture carried over the page change to the quay (the operator's TR-1 « A · Fondu enchaîné, sans écran de chargement », journal Passe RT2, after their
 *  « la transition lors de la cin introductif de la scene vers la scene marchande [...] est trop brutal ! »): the survey's page keeps its last frame as a picture in the tab's
 *  sessionStorage and leaves without a curtain; the next page paints it over the whole window from its first frame (the inline script of index.html, which reads the same key),
 *  with a very slight push-in (still under the game's reduced motion), while the quay builds behind it; once the quay has drawn, the picture fades into it as a shot of the
 *  survey fades into the next. No black, no title, no bar. A browser that cannot keep the picture leaves behind the curtain, as before. */

export const CARRY_KEY = 'cdt-op-still';
export const STILL_ID = 'op-still';

/** the picture of a canvas drawn in this task (before the browser clears it), no wider than `maxWidth` */
export function captureStill(canvas: HTMLCanvasElement, maxWidth = 2560): string | null {
  try {
    const w = Math.min(maxWidth, canvas.width), h = Math.round(canvas.height * (w / canvas.width));
    if (!(w > 0 && h > 0)) return null;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    if (!g) return null;
    g.drawImage(canvas, 0, 0, w, h);
    return c.toDataURL('image/jpeg', 0.92);
  } catch { return null; }
}

/** keeps the picture for the next page; false when the browser cannot */
export function keepStill(img: string, calm: boolean): boolean {
  try { sessionStorage.setItem(CARRY_KEY, JSON.stringify({ img, calm, at: Date.now() })); return true; } catch { return false; }
}

/** the picture on screen, when the page came with one */
export function still(): HTMLElement | null { return document.getElementById(STILL_ID); }

/** the page's own scene comes through the picture, which then leaves the page */
export function revealStill(secs: number = TIMES.cross): void {
  const s = still();
  if (!s) return;
  s.style.transition = `opacity ${secs}s ease-in-out`;
  s.style.opacity = '0';
  setTimeout(() => s.remove(), secs * 1000 + 100);
}

export function dropStill(): void { still()?.remove(); }
