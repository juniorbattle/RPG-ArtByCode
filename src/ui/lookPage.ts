import { CHOICES, type Appearance } from '../characters/appearance';
import type { LookPart } from '../characters/HeroLook';
import { tx, type TextKey } from '../narrative/text';
import { breathe } from '../input/press';
import { el, esc, fillFoot, footBtn, injectStyle } from './style';

/** Ren's colours, on the page after the name (the operator's sheet of journal Passe PR6: R1 « Elles tiennent telles quelles », E1 « La faire, défauts nettoyés d’abord », V1 « Oui, purement
 *  visuel »; built in journal Passe PR7; the eyes and the close-up of his face, journal Passe PR9): the skin, the hair, the eyes and the cloak in four rows, Ren's face beside them, then Ren as he walks the town and as he stands in the duel, repainted at once.
 *  Chosen once, before the game begins: nothing of it changes a rule. The keyboard: ↑ ↓ the rows, ← → a row's colour, taken as it is reached; Enter goes on, Esc goes back to the name;
 *  the gamepad presses the same keys (src/input/PadInput.ts). Shown by the title screen (title.ts), loaded on demand with the sheets it draws. */

const ROWS: readonly LookPart[] = ['skin', 'hair', 'eyes', 'cloak'];
const ROW_KEY: Record<LookPart, TextKey> = { skin: 'look.skin', hair: 'look.hair', eyes: 'look.eyes', cloak: 'look.cloak' };
const NAMES: Record<LookPart, Record<string, TextKey>> = {
  skin: { own: 'look.skin.own', light: 'look.skin.light', medium: 'look.skin.medium', tan: 'look.skin.tan', brown: 'look.skin.brown', dark: 'look.skin.dark', ebony: 'look.skin.ebony' },
  hair: {
    own: 'look.hair.own', chestnut: 'look.hair.chestnut', auburn: 'look.hair.auburn', copper: 'look.hair.copper', ash: 'look.hair.ash', blond: 'look.hair.blond', silver: 'look.hair.silver',
    steel: 'look.hair.steel', grey: 'look.hair.grey', dark: 'look.hair.dark', blue: 'look.hair.blue', crimson: 'look.hair.crimson', violet: 'look.hair.violet', green: 'look.hair.green',
  },
  eyes: { own: 'look.eyes.own', amber: 'look.eyes.amber', green: 'look.eyes.green', blue: 'look.eyes.blue', grey: 'look.eyes.grey', violet: 'look.eyes.violet', red: 'look.eyes.red' },
  cloak: { ivory: 'look.cloak.ivory', own: 'look.cloak.own', black: 'look.cloak.black', crimson: 'look.cloak.crimson', forest: 'look.cloak.forest', brown: 'look.cloak.brown', ochre: 'look.cloak.ochre' },
};
const nameOf = (m: LookPart, c: string): string => tx(NAMES[m][c]);

/** what stands beside the choices: Ren's face from near (his eyes are two texels each on the sheets), Ren as he walks the town (his gear page's pose), and his guard in the duel;
 *  the texels shown so that both stand as tall */
const FIGURES = [{ id: 'face', label: 'look.face', ms: 588 }, { id: 'town', label: 'look.town', ms: 588 }, { id: 'duel', label: 'look.duel', ms: 588 }] as const;
/** the rows of the figure the close-up shows, from the top of his hair to his collar */
const FACE_ROWS = 34;

const CSS = `
.pm-overlay.lk-root{z-index:70}
.pm-overlay .pm-card.pm-two.lk{align-content:center;height:auto;max-height:calc(100vh - 64px)}
.lk .lk-stage{display:flex;justify-content:center;align-items:flex-end;align-content:center;flex-wrap:wrap;gap:36px;min-height:0;padding:26px 16px 16px;border-radius:4px;background:radial-gradient(ellipse 62% 72% at 50% 62%,color-mix(in srgb,var(--ds-accent) 34%,var(--ds-ink)),transparent 100%)}
.lk .lk-fig{display:flex;flex-direction:column;align-items:center;gap:8px;margin:0}
.lk .lk-fig figcaption{font-size:var(--ds-fs-small);color:var(--ds-ivory)}
.lk .pm-hero{--hs:3}
.lk .lk-fig[data-fig=duel] .pm-hero{--hs:2}
.lk .lk-fig[data-fig=face]{flex:1 0 100%}
.lk .lk-fig[data-fig=face] .pm-hero{--hs:4}
.lk .lk-row{margin:0 0 14px}
.lk .lk-row .pm-sub{display:flex;gap:10px;align-items:baseline;margin:0 0 6px;color:var(--ds-accent)}
.lk .lk-row .pm-sub b{font-weight:600;color:var(--ds-ivory)}
.lk .lk-opts{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
.lk .lk-opt{display:flex;flex-direction:column;align-items:stretch;gap:5px;box-sizing:border-box;min-width:0;min-height:44px;margin:0;padding:5px 5px 6px;font:400 var(--ds-fs-small)/1.2 var(--ds-text);color:var(--ds-ivory);text-align:center;background:color-mix(in srgb,var(--ds-ivory) 5%,transparent);border:1px solid var(--ds-line);border-radius:4px;cursor:pointer}
.lk .lk-opt i{display:block;height:34px;border-radius:2px}
.lk .lk-opt:hover{border-color:var(--ds-muted)}
.lk .lk-opt[aria-checked=true]{border-color:var(--ds-accent);background:color-mix(in srgb,var(--ds-accent) 22%,transparent)}
.lk .lk-opt:focus{outline:0;border-color:var(--ds-accent);box-shadow:0 0 0 2px var(--ds-accent)}
@media (min-width:1200px) and (min-height:900px){.lk .pm-hero{--hs:4}.lk .lk-fig[data-fig=duel] .pm-hero{--hs:3}.lk .lk-fig[data-fig=face] .pm-hero{--hs:5}.lk .lk-stage{gap:20px;padding-inline:0}.lk .lk-opt i{height:46px}}
@media (min-height:641px) and (max-height:899px){.lk .lk-row{margin-bottom:9px}.lk .lk-row .pm-sub{margin-bottom:4px}.lk .lk-opts{gap:6px}.lk .lk-opt{gap:3px;padding:4px 5px}.lk .lk-opt i{height:25px}.lk .lk-stage{row-gap:20px;padding-top:16px}}
@media (min-width:1200px) and (min-height:710px) and (max-height:899px){.lk .lk-opt i{height:33px}}
@media (max-width:1199px),(max-height:640px){.lk .lk-opt span{display:none}.lk .lk-row{margin-bottom:10px}}
@media (max-width:1000px){.lk .lk-fig[data-fig=duel]{display:none}}
@media (max-height:640px){.lk .pm-hero{--hs:2}.lk .lk-fig[data-fig=duel] .pm-hero{--hs:1}.lk .lk-fig[data-fig=face] .pm-hero{--hs:3}.lk .lk-stage{gap:16px;padding:12px 8px 8px}.lk .lk-row{margin-bottom:7px}.lk .lk-opts{gap:6px}.lk .lk-opt{min-height:36px;padding:4px}.lk .lk-opt i{height:26px}}
@media (max-width:700px) and (min-height:481px){.pm-overlay .pm-card.pm-two.lk{height:calc(100vh - 26px);max-height:none}.lk .pm-hero{--hs:2}.lk .lk-fig[data-fig=face]{flex:0 0 auto}.lk .lk-fig[data-fig=face] .pm-hero{--hs:3}.lk .lk-stage{gap:20px;padding:6px}.lk .lk-row{margin-bottom:6px}.lk .lk-row .pm-sub{margin-bottom:3px}.lk .lk-opts{gap:5px}.lk .lk-opt{min-height:36px;padding:4px}.lk .lk-opt i{height:26px}}
@media (max-height:480px){.pm-overlay .pm-card.pm-two.lk{grid-template-columns:minmax(0,150px) minmax(0,1fr);grid-template-rows:auto;column-gap:18px;height:auto;max-height:calc(100vh - 20px)}.lk .lk-fig[data-fig=duel],.lk .lk-fig figcaption{display:none}.lk .lk-stage{gap:2px;padding:4px}.lk .lk-fig[data-fig=face] .pm-hero{--hs:2}.lk .pm-head p{display:none}.lk .lk-row{display:grid;grid-template-columns:84px minmax(0,1fr);align-items:center;margin-bottom:4px}.lk .lk-row .pm-sub{flex-direction:column;gap:0;margin:0;line-height:1.05}.lk .lk-opts{gap:4px}.lk .lk-opt{min-height:28px;padding:3px}.lk .lk-opt i{height:20px}}
`;

export interface LookOptions {
  /** the fighter's name, as the game keeps it */
  name: string;
  start: Appearance;
  /** the game begins with this look */
  begin(a: Appearance): void;
  /** back to the name, the choice kept */
  back(a: Appearance): void;
}

export function lookPage(o: LookOptions): { root: HTMLElement; focus(): void } {
  injectStyle();
  if (!document.getElementById('pm-look-css')) { const s = document.createElement('style'); s.id = 'pm-look-css'; s.textContent = CSS; document.head.appendChild(s); }
  const look: Appearance = { ...o.start };
  const root = el('div', 'pm pm-overlay lk-root'), card = el('div', 'pm-card pm-two lk'), title = tx('look.title', { name: o.name });
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', title);
  card.innerHTML = `<section class="pm-col"><div class="lk-stage pm-grow">${FIGURES.map((f) => `<figure class="lk-fig" data-fig="${f.id}"><i class="pm-hero"></i><figcaption>${esc(tx(f.label))}</figcaption></figure>`).join('')}</div></section>`
    + `<section class="pm-col"><header class="pm-head"><h2 class="pm-h">${esc(title)}</h2><p>${esc(tx('look.sub'))}</p></header><div class="lk-rows pm-grow"></div><div class="pm-foot"></div></section>`;
  root.appendChild(card);

  let paint: (() => void) | null = null;
  const rows = card.querySelector('.lk-rows') as HTMLElement;
  const options = (m: LookPart): HTMLButtonElement[] => [...rows.querySelectorAll<HTMLButtonElement>(`[data-m="${m}"] .lk-opt`)];
  const mark = (m: LookPart): void => {
    for (const b of options(m)) { const on = b.dataset.c === look[m]; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }
    rows.querySelector(`[data-m="${m}"] .pm-sub b`)!.textContent = nameOf(m, look[m]);
  };
  const choose = (m: LookPart, c: string): void => { if (look[m] !== c) { look[m] = c; mark(m); paint?.(); } };
  for (const m of ROWS) {
    const row = el('div', 'lk-row', `<p class="pm-sub">${esc(tx(ROW_KEY[m]))}<b></b></p>`), list = el('div', 'lk-opts');
    row.dataset.m = m;
    list.setAttribute('role', 'radiogroup'); list.setAttribute('aria-label', tx(ROW_KEY[m]));
    for (const c of CHOICES[m]) {
      const b = el('button', 'lk-opt', `<i></i><span>${esc(nameOf(m, c))}</span>`);
      b.type = 'button'; b.dataset.c = c; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', nameOf(m, c));
      b.addEventListener('click', () => { choose(m, c); b.focus(); });
      list.appendChild(b);
    }
    row.appendChild(list); rows.appendChild(row); mark(m);
  }
  /** a swatch: four of his tones side by side, as the choice paints them */
  const swatches = (tones: (m: LookPart, c: string) => string[]): void => {
    for (const m of ROWS) for (const b of options(m)) {
      const t = tones(m, b.dataset.c!);
      (b.firstChild as HTMLElement).style.background = `linear-gradient(90deg,${t.map((h, i) => `${h} ${(i * 100) / t.length}% ${((i + 1) * 100) / t.length}%`).join(',')})`;
    }
  };

  let done = false;
  const leave = (f: (a: Appearance) => void): void => { if (done) return; done = true; f({ ...look }); };
  const begin = (): void => leave(o.begin), back = (): void => leave((a) => { root.remove(); o.back(a); });
  fillFoot(card.querySelector('.pm-foot') as HTMLElement, footBtn('Enter', tx('ui.title.enter', { name: o.name }), begin, true), footBtn('Esc', tx('ui.title.back'), back));
  root.addEventListener('keydown', (e) => {
    // the town behind hears nothing of it, as under the title screen
    e.stopPropagation();
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.lk-opt'), m = b?.closest<HTMLElement>('.lk-row')?.dataset.m as LookPart | undefined;
    if (e.key === 'Escape') { e.preventDefault(); back(); return; }
    if (!b || !m) {
      // from the foot (Tab, a click on nothing) the arrows go back to the rows
      if (e.key.startsWith('Arrow')) { e.preventDefault(); focusRow(ROWS[ROWS.length - 1]); }
      return;
    }
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) begin(); return; }
    const all = options(m), i = all.indexOf(b);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]; choose(m, n.dataset.c!); n.focus(); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); focusRow(ROWS[Math.max(0, Math.min(ROWS.length - 1, ROWS.indexOf(m) + (e.key === 'ArrowDown' ? 1 : -1)))]); }
  });
  const focusRow = (m: LookPart): void => options(m).find((b) => b.dataset.c === look[m])?.focus();

  // the two sheets, their maps once, then a repaint per choice (a few milliseconds); a sheet that does not load leaves its place empty and the choice stays possible
  void Promise.all([import('../characters/HeroLookCast'), import('../arena/CombatCast')]).then(async ([hero, combat]) => {
    swatches(hero.lookTones);
    const draws: Array<() => void> = [];
    const add = (id: string, ms: number, s: { id: string; fw: number; fh: number; frames: Array<{ name: string; rgba: Uint8Array }> } | null, only = Infinity): void => {
      const i = card.querySelector<HTMLElement>(`[data-fig=${id}] .pm-hero`);
      if (!i || !s?.frames.length) return;
      const box = bounds(s.frames, s.fw, s.fh, only), w = box.x1 - box.x0, h = box.y1 - box.y0, n = s.frames.length, under = hero.heroPainter(s.id, s.frames, s.fw, s.fh);
      const c = document.createElement('canvas'); c.width = w * n; c.height = h;
      for (const [k, v] of [['--fw', w], ['--fh', h], ['--fn', n]] as const) i.style.setProperty(k, String(v));
      i.style.setProperty('--fd', `${ms * n}ms`);
      draws.push(() => {
        under(look).forEach((rgba, f) => c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(rgba), s.fw, s.fh), f * w - box.x0, -box.y0, box.x0, box.y0, w, h));
        i.style.backgroundImage = `url(${c.toDataURL()})`;
      });
    };
    const [face, town, duel] = await Promise.all([hero.heroTownFrames(['down/idle.0', 'down/idle.1', 'down/idle.2', 'down/idle.3']), hero.heroTownFrames(['downSide/idle.0', 'downSide/idle.1', 'downSide/idle.2', 'downSide/idle.3']), combat.heroDuelFrames(['idle.0', 'idle.1'])]);
    add('face', FIGURES[0].ms, face, FACE_ROWS); add('town', FIGURES[1].ms, town); add('duel', FIGURES[2].ms, duel);
    paint = () => draws.forEach((d) => d());
    paint();
    root.dataset.painted = '1';
  }).catch((e) => console.warn(`Ren's look: ${(e as Error).message}`));

  // the press that opened the page never answers it
  breathe(root);
  return { root, focus: () => focusRow('skin') };
}

/** the box every frame's figure stands in, its feet on the same line; or the box of its first `only` rows */
function bounds(frames: ReadonlyArray<{ rgba: Uint8Array }>, fw: number, fh: number, only = Infinity): { x0: number; y0: number; x1: number; y1: number } {
  const b = { x0: fw, y0: fh, x1: 0, y1: 0 };
  for (const f of frames) for (let i = 3; i < f.rgba.length; i += 4) if (f.rgba[i]) { b.y0 = Math.min(b.y0, Math.floor(i / 4 / fw)); break; }
  for (const f of frames) for (let y = b.y0; y < Math.min(fh, b.y0 + only); y++) for (let x = 0; x < fw; x++) if (f.rgba[(y * fw + x) * 4 + 3]) { b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y); b.x1 = Math.max(b.x1, x + 1); b.y1 = Math.max(b.y1, y + 1); }
  return b;
}
