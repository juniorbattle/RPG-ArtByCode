import { CHOICES, type Appearance, type Silhouette } from '../characters/appearance';
import type { LookPart } from '../characters/HeroLook';
import { heroPainter, heroTownFrames, lookTones, silhouettes } from '../characters/HeroLookCast';
import { tx, type TextKey } from '../narrative/text';
import { breathe } from '../input/press';
import { el, esc, fillFoot, footBtn, injectStyle } from './style';

/** Ren's colours, on the page after the name (the operator's sheet of journal Passe PR6: R1 « Elles tiennent telles quelles », E1 « La faire, défauts nettoyés d’abord », V1 « Oui, purement
 *  visuel »; built in journal Passe PR7; the eyes and the close-up of his face, journal Passe PR9): the skin, the hair, the eyes and the cloak in four rows, Ren's face beside them, then Ren as he walks the town and as he stands in the duel, repainted at once.
 *  Chosen once, before the game begins: nothing of it changes a rule. The keyboard: ↑ ↓ the rows, ← → a row's colour, taken as it is reached; Enter goes on, Esc goes back to the name;
 *  the gamepad presses the same keys (src/input/PadInput.ts). Shown by the title screen (title.ts), loaded on demand with the sheets it draws.
 *  A step before it, since journal Passe PR17 (the operator's S5 « Une étape avant les couleurs »), once the second silhouette's sheets are in production: Ren's two silhouettes side by
 *  side, at the same scale and on the same feet, in the colours kept; ← → one of them, Enter to the colours (which then show it), Esc back to the name; Esc on the colours comes back here. */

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
const SIL_KEY: Record<Silhouette, TextKey> = { ren: 'look.sil.first', adventurer: 'look.sil.second' };
/** the frames of the two steps: the face's and the town's idles, the duel's guard */
const FACE_IDLE = ['down/idle.0', 'down/idle.1', 'down/idle.2', 'down/idle.3'], TOWN_IDLE = ['downSide/idle.0', 'downSide/idle.1', 'downSide/idle.2', 'downSide/idle.3'], DUEL_IDLE = ['idle.0', 'idle.1'];
type Frames = Awaited<ReturnType<typeof heroTownFrames>>;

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
.pm-overlay .pm-card.ls{width:min(880px,100%);--hs:3}
.ls .ls-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;min-height:0;margin:4px 0 0}
.ls .ls-opt{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:10px;box-sizing:border-box;min-width:0;padding:20px 6px 10px;font:400 var(--ds-fs-label)/1.2 var(--ds-text);color:var(--ds-ivory);background:radial-gradient(ellipse 62% 66% at 50% 58%,color-mix(in srgb,var(--ds-accent) 26%,var(--ds-ink)),color-mix(in srgb,var(--ds-ivory) 4%,transparent));border:1px solid var(--ds-line);border-radius:4px;cursor:pointer}
.ls .ls-opt:hover{border-color:var(--ds-muted)}
.ls .ls-opt[aria-checked=true]{border-color:var(--ds-accent);box-shadow:inset 0 0 0 1px var(--ds-accent)}
.ls .ls-opt:focus{outline:0;border-color:var(--ds-accent);box-shadow:0 0 0 2px var(--ds-accent)}
.ls .ls-figs{display:flex;align-items:flex-end;justify-content:center;gap:16px}
.ls .pm-hero{--hs:3}
.ls .pm-hero[data-fig=duel]{--hs:2}
@media (min-width:1200px) and (min-height:900px){.pm-overlay .pm-card.ls{width:min(1100px,100%)}.ls .pm-hero{--hs:4}.ls .pm-hero[data-fig=duel]{--hs:3}}
@media (max-height:640px),(max-width:839px){.ls .pm-hero{--hs:2}.ls .pm-hero[data-fig=duel]{--hs:1}.ls .ls-opt{padding:10px 4px 8px;gap:6px}}
@media (max-width:499px){.ls .pm-hero{--hs:3}.ls .pm-hero[data-fig=duel]{display:none}.ls .ls-opts{gap:8px}}
@media (max-height:480px){.pm-overlay .pm-card.ls{max-height:calc(100vh - 16px)}.ls .pm-head p{display:none}.ls .pm-head{padding-bottom:2px}.ls .ls-opt{padding:6px 4px;gap:4px;min-height:0}.ls .pm-foot{padding-top:6px}}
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
  const look: Appearance = { ...o.start }, offered = silhouettes(), two = offered.length > 1;
  // a silhouette kept from a page that offered it and no longer does is the first
  if (!offered.includes(look.silhouette)) look.silhouette = 'ren';
  const root = el('div', 'pm pm-overlay lk-root'), card = el('div', 'pm-card pm-two lk'), title = tx('look.title', { name: o.name });
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', title);
  card.innerHTML = `<section class="pm-col"><div class="lk-stage pm-grow">${FIGURES.map((f) => `<figure class="lk-fig" data-fig="${f.id}"><i class="pm-hero"></i><figcaption>${esc(tx(f.label))}</figcaption></figure>`).join('')}</div></section>`
    + `<section class="pm-col"><header class="pm-head"><h2 class="pm-h">${esc(title)}</h2><p>${esc(tx('look.sub'))}</p></header><div class="lk-rows pm-grow"></div><div class="pm-foot"></div></section>`;

  let step: 'silhouette' | 'colours' = two ? 'silhouette' : 'colours';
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
  for (const m of ROWS) for (const b of options(m)) {
    const t = lookTones(m, b.dataset.c!);
    (b.firstChild as HTMLElement).style.background = `linear-gradient(90deg,${t.map((h, i) => `${h} ${(i * 100) / t.length}% ${((i + 1) * 100) / t.length}%`).join(',')})`;
  }

  // the step before (two silhouettes in production): each of them, the town figure and the duel guard
  const pick = two ? el('div', 'pm-card ls') : null, pickTitle = tx('look.sil.title', { name: o.name });
  if (pick) {
    pick.setAttribute('role', 'dialog'); pick.setAttribute('aria-label', pickTitle);
    pick.innerHTML = `<header class="pm-head"><h2 class="pm-h">${esc(pickTitle)}</h2><p>${esc(tx('look.sub'))}</p></header>`
      + `<div class="ls-opts pm-grow" role="radiogroup" aria-label="${esc(pickTitle)}">${offered.map((s) => `<button type="button" class="ls-opt" role="radio" data-s="${s}"><span class="ls-figs"><i class="pm-hero" data-fig="town"></i><i class="pm-hero" data-fig="duel"></i></span><span>${esc(tx(SIL_KEY[s]))}</span></button>`).join('')}</div><div class="pm-foot"></div>`;
  }
  const silOptions = (): HTMLButtonElement[] => [...(pick?.querySelectorAll<HTMLButtonElement>('.ls-opt') ?? [])];
  const markSil = (): void => { for (const b of silOptions()) { const on = b.dataset.s === look.silhouette; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; } };
  const chooseSil = (s: Silhouette): void => { look.silhouette = s; markSil(); };
  for (const b of silOptions()) b.addEventListener('click', () => { chooseSil(b.dataset.s as Silhouette); b.focus(); });

  let done = false;
  const leave = (f: (a: Appearance) => void): void => { if (done) return; done = true; f({ ...look }); };
  const begin = (): void => leave(o.begin), back = (): void => leave((a) => { root.remove(); o.back(a); });

  // each silhouette's frames, fetched once
  const duelFrames = async (s: Silhouette): Promise<Frames> => (await import('../arena/CombatCast')).heroDuelFrames(DUEL_IDLE, s);
  const cache = new Map<Silhouette, Promise<{ face: Frames; town: Frames; duel: Frames }>>();
  const framesOf = (s: Silhouette): Promise<{ face: Frames; town: Frames; duel: Frames }> => {
    let f = cache.get(s);
    if (!f) cache.set(s, f = Promise.all([heroTownFrames(FACE_IDLE, s), heroTownFrames(TOWN_IDLE, s), duelFrames(s)]).then(([face, town, duel]) => ({ face, town, duel })));
    return f;
  };
  /** an idle figure on the page: its box, the frames side by side, and what repaints it under the look */
  const figure = (i: HTMLElement | null, ms: number, s: Frames, box: { x0: number; y0: number; x1: number; y1: number }): (() => void) | null => {
    if (!i || !s?.frames.length) return null;
    const w = box.x1 - box.x0, h = box.y1 - box.y0, n = s.frames.length, under = heroPainter(s.id, s.frames, s.fw, s.fh);
    const c = document.createElement('canvas'); c.width = w * n; c.height = h;
    for (const [k, v] of [['--fw', w], ['--fh', h], ['--fn', n]] as const) i.style.setProperty(k, String(v));
    i.style.setProperty('--fd', `${ms * n}ms`);
    return () => {
      under(look).forEach((rgba, f) => c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(rgba), s.fw, s.fh), f * w - box.x0, -box.y0, box.x0, box.y0, w, h));
      i.style.backgroundImage = `url(${c.toDataURL()})`;
    };
  };
  /** the colours' page: the face, the town and the duel of the silhouette chosen */
  const loadColours = (): void => {
    const s = look.silhouette;
    delete root.dataset.painted; paint = null;
    void framesOf(s).then(({ face, town, duel }) => {
      if (look.silhouette !== s || step !== 'colours') return;
      const draws = [face, town, duel].map((f, n) => (f ? figure(card.querySelector<HTMLElement>(`[data-fig=${FIGURES[n].id}] .pm-hero`), FIGURES[n].ms, f, bounds(f.frames, f.fw, f.fh, n === 0 ? FACE_ROWS : Infinity)) : null));
      paint = () => draws.forEach((d) => d?.());
      paint();
      root.dataset.painted = '1';
    }).catch((e) => console.warn(`Ren's look: ${(e as Error).message}`));
  };
  /** the step before: both silhouettes, in the look's colours, in one box for each kind so that they stand at one scale on the same feet */
  const loadSilhouettes = (): void => {
    delete root.dataset.painted;
    void Promise.all(offered.map(async (s) => ({ s, ...(await framesOf(s)) }))).then((all) => {
      if (step !== 'silhouette') return;
      const box = (pick: 'town' | 'duel') => {
        const boxes = all.flatMap((a) => { const f = a[pick]; return f ? [{ f, b: bounds(f.frames, f.fw, f.fh) }] : []; });
        const y0 = Math.min(...boxes.map((x) => x.b.y0)), y1 = Math.max(...boxes.map((x) => x.b.y1));
        return (f: NonNullable<Frames>) => { const b = bounds(f.frames, f.fw, f.fh); return { x0: b.x0, x1: b.x1, y0, y1 }; };
      };
      const town = box('town'), duel = box('duel');
      for (const a of all) {
        const b = silOptions().find((x) => x.dataset.s === a.s)!;
        if (a.town) figure(b.querySelector('[data-fig=town]'), FIGURES[1].ms, a.town, town(a.town))?.();
        if (a.duel) figure(b.querySelector('[data-fig=duel]'), FIGURES[2].ms, a.duel, duel(a.duel))?.();
      }
      root.dataset.painted = '1';
    }).catch((e) => console.warn(`Ren's silhouettes: ${(e as Error).message}`));
  };

  const focusRow = (m: LookPart): void => options(m).find((b) => b.dataset.c === look[m])?.focus();
  const focus = (): void => (step === 'silhouette' ? silOptions().find((b) => b.dataset.s === look.silhouette)?.focus() : focusRow('skin'));
  const show = (to: typeof step): void => {
    step = to; root.dataset.step = to;
    root.replaceChildren(to === 'silhouette' ? pick! : card);
    if (to === 'silhouette') { markSil(); loadSilhouettes(); } else loadColours();
    // the press that opened this step never answers it (a held Enter on the silhouettes does not begin the game)
    breathe(root);
  };
  const toColours = (): void => { show('colours'); focus(); };
  const toSilhouettes = (): void => { show('silhouette'); focus(); };
  if (pick) fillFoot(pick.querySelector('.pm-foot') as HTMLElement, footBtn('Enter', tx('look.sil.next'), toColours, true), footBtn('Esc', tx('ui.title.back'), back));
  fillFoot(card.querySelector('.pm-foot') as HTMLElement, footBtn('Enter', tx('ui.title.enter', { name: o.name }), begin, true), footBtn('Esc', tx('ui.title.back'), two ? toSilhouettes : back));
  root.addEventListener('keydown', (e) => {
    // the town behind hears nothing of it, as under the title screen
    e.stopPropagation();
    if (step === 'silhouette') {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.ls-opt'), all = silOptions();
      if (e.key === 'Escape') { e.preventDefault(); back(); return; }
      if (!b) { if (e.key.startsWith('Arrow')) { e.preventDefault(); focus(); } return; }
      if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) toColours(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const n = all[(all.indexOf(b) + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]; chooseSil(n.dataset.s as Silhouette); n.focus();
      } else if (e.key.startsWith('Arrow')) e.preventDefault();
      return;
    }
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.lk-opt'), m = b?.closest<HTMLElement>('.lk-row')?.dataset.m as LookPart | undefined;
    if (e.key === 'Escape') { e.preventDefault(); if (two) toSilhouettes(); else back(); return; }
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

  // the first step drawn; title.ts gives it the keyboard once it is in the page
  show(step);
  return { root, focus };
}

/** the box every frame's figure stands in, its feet on the same line; or the box of its first `only` rows */
function bounds(frames: ReadonlyArray<{ rgba: Uint8Array }>, fw: number, fh: number, only = Infinity): { x0: number; y0: number; x1: number; y1: number } {
  const b = { x0: fw, y0: fh, x1: 0, y1: 0 };
  for (const f of frames) for (let i = 3; i < f.rgba.length; i += 4) if (f.rgba[i]) { b.y0 = Math.min(b.y0, Math.floor(i / 4 / fw)); break; }
  for (const f of frames) for (let y = b.y0; y < Math.min(fh, b.y0 + only); y++) for (let x = 0; x < fw; x++) if (f.rgba[(y * fw + x) * 4 + 3]) { b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y); b.x1 = Math.max(b.x1, x + 1); b.y1 = Math.max(b.y1, y + 1); }
  return b;
}
