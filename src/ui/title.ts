import { readSave } from './save';
import { cleanName } from '../simulation';
import { arrowKeys, el, esc, injectStyle } from './style';
import { tx } from '../narrative/text';
import type { Look } from '../audio/score';
import { keysOf, LANGS, onSettings, type Lang } from '../settings/settings';
import type { KeyTable } from '../settings/keys';
import { actName, slotName } from '../input/caps';
import { chooseLanguage, pageLang } from '../settings/language';
import { icon } from './design/icons';
import { leavePage } from './curtain';
import { drawSeed, newGameUrl } from './seed';
import { DEFAULT_LOOK, lookCode, type Appearance } from '../characters/appearance';

/** The title screen (choice P2, journal Passe L4; the operator's decisions UM-R4 « La vraie ville derrière » and UM2-4 « Le titre d'abord, la ville apparaît
 *  derrière », journal Passe UM3): « New game » (it asks the player's name, choice K2; a version 2 game, the default game since the operator's decision
 *  of journal Passe VD1), « Explore the district » (the town at midday and the DEV panel: the operator's decision L7-6a, journal Passes D8 / D9; the
 *  version 2's look, gamepad and sound since VD-3, journal Passe VD2) and « Continue » when a save exists (a save of today's game marked « the earlier
 *  version », VD-2). It shows at once on the page's ink, before anything is generated; the town at midday comes up behind it (`live`), and its buttons
 *  answer from the start; its music, « titre », from the first key or click (VD-5). DOM, English (choice K1). Shown on the bare address only (main.ts),
 *  and forced by `?title=1`. Keys pressed on it stay on it: the town behind does not walk. */

/** the walking keys and the talk key, the player's (the remapping, journal Passe RM2, RM-6; at the start WASD on QWERTY, ZQSD on AZERTY, and the arrows) */
export function keysLine(t: KeyTable = keysOf()): string {
  const dirs = ['up', 'left', 'down', 'right'] as const, ARROW = { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight' };
  const names = (xs: string[]) => xs.join(xs.every((x) => x.length === 1) ? '' : ' ');
  // each of the two slots as a name when it holds a key for all four directions (the second one: « arrows » when it is the arrows); a cleared first slot
  // is not said twice (A-14, journal Passe IA1: « arrows or Up Left Down Right » once the first keys were emptied)
  const slot = (i: 0 | 1): string | null => dirs.every((d) => t[d][i]) ? (i === 1 && dirs.every((d) => t[d][1]?.k === ARROW[d]) ? tx('ui.title.arrows') : names(dirs.map((d) => slotName(t[d][i])))) : null;
  const s0 = slot(0), s1 = slot(1);
  const move = s0 && s1 ? (dirs.every((d) => t[d][1]?.k === ARROW[d]) ? tx('ui.title.move', { a: s1, b: s0 }) : tx('ui.title.move', { a: s0, b: s1 })) : (s0 ?? s1 ?? names(dirs.map((d) => actName(d))));
  return tx('ui.title.keys', { move, talk: actName('talk') });
}

/** each language named in its own words (the title's line, RG-10) */
const LANG_NAME: Record<Lang, string> = { fr: 'Français', en: 'English' };

/** `look`: the day state of the town behind the screen (its ambience under the title's music) */
export interface TitleChoice { explore: () => void; look?: Look }

/** to another page behind the black curtain (AU-07, journal Passe LC4), once the title's music went down (the engine's fade; at once when it never started) */
function leaveTo(url: string): void { leavePage(url); }

const CSS = `
#title-screen{inset:0;z-index:60;background:var(--ds-ink);transition:background-color .9s}
#title-screen.live{background-color:transparent}
#title-screen:focus{outline:0}
#title-screen .wrap{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,520px);column-gap:48px;align-items:end;padding:96px var(--ds-gutter) 48px;background:linear-gradient(to top,var(--ds-veil-strong) 0,var(--ds-veil) calc(100% - 96px),transparent 100%)}
#title-screen .wrap{animation:ds-in .24s ease-out}
#title-screen.under .wrap{visibility:hidden}
#title-screen .name{font:400 var(--ds-fs-title-huge)/1.05 var(--ds-title);color:var(--ds-ivory)}
#title-screen .tag{margin-top:8px;font-size:var(--ds-fs-label);color:var(--ds-ivory)}
#title-screen .keys{margin:6px 0 0}
#title-menu{min-width:0;background:none;border-bottom:1px solid var(--ds-line)}
#title-menu .pm-h{padding-bottom:6px}
#title-menu .line{display:block;color:var(--ds-muted)}
#title-menu .pm-btn:hover .line,#title-menu .pm-btn:focus .line,#title-menu .pm-btn.primary .line{color:inherit}
#title-menu input{width:100%;margin:6px 0 10px;padding:8px 10px;font:inherit;color:var(--ds-ivory);background:none;border:1px solid var(--ds-line);border-radius:0}
#title-menu input::placeholder{color:var(--ds-muted)}
#title-menu .warn{color:var(--ds-accent)}
#title-menu .langs{display:flex;align-items:center;gap:2px;padding:4px 0 6px;color:var(--ds-muted);font-size:var(--ds-fs-label)}
#title-menu .langs button{min-height:44px;padding:0 10px;font:inherit;color:var(--ds-muted);background:none;border:0;border-radius:0;cursor:pointer}
#title-menu .langs button:first-child{padding-left:0}
#title-menu .langs button[aria-pressed=true]{color:var(--ds-ivory)}
#title-menu .langs button:hover,#title-menu .langs button:focus{color:var(--ds-ivory);outline:0;text-decoration:underline 1px var(--ds-accent);text-underline-offset:6px}
@media (max-width:900px){#title-screen .wrap{grid-template-columns:minmax(0,1fr);row-gap:18px;padding:72px 18px 18px}}
@media (max-height:480px) and (min-width:600px){#title-screen .wrap{grid-template-columns:minmax(0,1fr) minmax(280px,420px);column-gap:28px;padding:44px 18px 10px;background:linear-gradient(to top,var(--ds-veil-strong) 0,var(--ds-veil) calc(100% - 36px),transparent 100%)}#title-menu .langs{padding:0}}
/* a phone held sideways, narrower than 600 px (568 x 320; A-05, journal Passe IA5): the one column of the narrow rule put the game's name above the top of the screen; the name and the keys stand beside the menu */
@media (max-height:480px) and (max-width:599px){#title-screen .wrap{grid-template-columns:minmax(0,0.78fr) minmax(0,1.22fr);column-gap:18px;row-gap:0;padding:20px 18px 8px;background:linear-gradient(to top,var(--ds-veil-strong) 0,var(--ds-veil) calc(100% - 28px),transparent 100%)}#title-screen .name{font-size:var(--ds-fs-title-big)}#title-screen .tag{margin-top:4px}#title-menu .pm-btn{padding:6px 0}#title-menu .langs{padding:0}#title-menu .langs button{min-height:36px}#title-menu input{margin:4px 0 6px;padding:5px 8px}}
`;

/** `live()`: the town stands behind the screen, the ink fades out */
export function showTitle(c: TitleChoice): { live(): void } {
  injectStyle();
  if (!document.getElementById('pm-title-css')) { const st = document.createElement('style'); st.id = 'pm-title-css'; st.textContent = CSS; document.head.appendChild(st); }
  const save = readSave().state, root = el('div', 'pm');
  root.id = 'title-screen'; root.tabIndex = -1;
  root.innerHTML = `<div class="wrap">
    <div><div class="name">Cité du Tournoi</div><div class="tag">${tx('ui.title.tag')}</div><p class="pm-sub keys">${keysLine()}</p></div>
    <div id="title-menu"></div></div>`;
  document.body.appendChild(root);
  // a change of keyboard (the settings, or the one the browser announces once asked) shows its keys at once
  onSettings(() => { const k = root.querySelector('.keys'); if (k) k.textContent = keysLine(); });
  // the title's music (the operator's VD-5 « Le titre joue « titre » au premier geste », journal Passe VD2; SA-16 waited for the version 2 to become
  // the default): the engine loaded on demand, nothing heard before the first key or click (the browsers' rule; the files fetched after it, SA-17),
  // then « titre » over the town's ambience; the new game's first page takes it up where it stands (SA-15), Explore turns to the town's piece
  const snd = import('../audio/Sound').then((m) => { const s = m.sound(); s.setScene('district', c.look ?? 'midday', false, 1842, { opening: true }); return s; });
  // keys pressed on the screen stay on it (the town behind does not walk, the engine's own listener does not hear them): a key starts the sound here
  root.addEventListener('keydown', (e) => { e.stopPropagation(); void snd.then((s) => s.unlock()); });
  const menu = root.querySelector('#title-menu')!;
  const menuButtons = (): void => {
    menu.innerHTML = '';
    const add = (id: string, label: string, sub: string, f: () => void, primary = false) => {
      const b = el('button', `pm-btn${primary ? ' primary' : ''}`, `<span>${esc(label)}<span class="why line">${esc(sub)}</span></span>${icon(({ continue: 'play', new: 'swords', explore: 'map', settings: 'cog' } as const)[id as 'new'], 'lead')}`);
      b.dataset.id = id; b.addEventListener('click', f); menu.appendChild(b);
      return b;
    };
    // a save of today's game (no version 2 flag) is taken up as it is, marked « the earlier version »: « New game » opens the version 2 (the operator's
    // VD-2 « La reprendre, marquée « version d’avant » », journal Passe VD2)
    const earlier = save && save.flags.v2 !== true;
    const first = save ? add('continue', tx('ui.title.continue'), tx('ui.title.save', { name: save.player.name, day: save.day, slot: save.slot, over: (save.over ? (earlier ? tx('ui.title.over') : tx('v2.title.over')) : '') + (earlier ? tx('ui.title.earlier') : '') }), () => leaveTo('?play=1'), true) : null;
    add('new', tx('ui.title.new'), tx('ui.title.newSub'), askName, !save);
    // « Explore the district » leaves the title screen to the town, which the gamepad now walks (VD-3, journal Passe VD2: main.ts adds the walk to
    // the same layer) and where the town's piece takes over from « titre »
    add('explore', tx('ui.title.explore'), tx('ui.title.exploreSub'), () => { root.remove(); c.explore(); });
    // the settings (the operator's RG-1 « Une page « Réglages », quatre parties, titre et menu », journal Passe RG2): over the title, back to this button
    const set = add('settings', tx('set.open'), tx('set.openSub'), () => {
      void import('./settings').then((m) => {
        root.classList.add('under');
        const p = m.settingsPage({ close: () => { root.classList.remove('under'); set.focus(); } });
        document.body.appendChild(p.root); p.focus();
      });
    });
    // the language's line (the operator's RG-10 « Réglages et ligne de l’écran titre », journal Passe RG4): each language in its own words, the page
    // reloaded to speak the one chosen (the settings' language part does the same)
    const langs = el('div', 'langs');
    (['fr', 'en'] as const).filter((l) => LANGS.includes(l)).forEach((l, i) => {
      if (i) langs.appendChild(el('span', '', '·'));
      const b = el('button', '', LANG_NAME[l]);
      b.setAttribute('lang', l); b.dataset.id = `lang-${l}`; b.setAttribute('aria-pressed', String(pageLang() === l));
      b.addEventListener('click', () => chooseLanguage(l));
      langs.appendChild(b);
    });
    langs.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const all = [...langs.querySelectorAll('button')], i = all.indexOf(document.activeElement as HTMLButtonElement);
      e.preventDefault(); all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length].focus();
    });
    menu.appendChild(langs);
    ((first ?? menu.querySelector('.pm-btn')) as HTMLButtonElement).focus();
  };
  // what the new game's two pages keep while the player goes from one to the other
  let named = '', look: Appearance = { ...DEFAULT_LOOK };
  /** Ren's colours after his name (journal Passe PR7, src/ui/lookPage.ts); Enter there begins the game, on a seed drawn for it and shown in its journal (AU-06, src/ui/seed.ts) */
  const askLook = (name: string): void => {
    void import('./lookPage').then((m) => {
      if (root.classList.contains('under')) return;
      root.classList.add('under');
      const p = m.lookPage({ name, start: look, begin: (a) => leaveTo(newGameUrl(name, drawSeed(), lookCode(a))), back: (a) => { look = a; root.classList.remove('under'); askName(); } });
      document.body.appendChild(p.root); p.focus();
    });
  };
  const askName = (): void => {
    menu.innerHTML = `<h2 class="pm-h">${tx('ui.title.new')}</h2><label for="title-name" class="pm-sub">${tx('ui.title.name')}</label>
      <input id="title-name" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Ren">
      ${save ? `<p class="pm-sub warn">${tx('ui.title.replaces')}</p>` : ''}`;
    const input = menu.querySelector('input') as HTMLInputElement;
    input.value = named;
    const go = el('button', 'pm-btn primary', ''), back = el('button', 'pm-btn', tx('ui.title.back'));
    // the gamepad's B goes back as this button does (journal Passe MN2: the keyboard's Esc answers in the field only)
    back.dataset.padBack = '';
    // a save is replaced only after a question (the operator's IA-01, journal Passe IA2; A-09 of journal Passe IA1: Enter in the name's field erased it, the
    // warning being text only): the first press asks, naming the game, the button then says what it does; the keyboard goes to « Back » (the operator's « « Non » partout »
    // of 04/12/2026, journal Passe DA2), so a second press that has not moved keeps the saved game; replacing it is an arrow up, then a press
    let asked = 0;
    // the button says whose look comes next (A-13, journal Passe IA1: at the pad nothing can be typed, and an empty field starts « Ren » without a word of it), the next page's whose game it starts
    const sayGo = () => { if (!asked) go.textContent = tx('look.next', { name: cleanName(input.value) }); };
    input.addEventListener('input', sayGo); sayGo();
    const breath = (): boolean => !!asked && performance.now() - asked < 400;
    const start = () => {
      if (save && !asked) {
        asked = performance.now();
        menu.querySelector('.warn')!.textContent = tx('ui.title.replaceAsk', { name: save.player.name, day: save.day });
        go.textContent = tx('ui.title.replaceYes'); input.readOnly = true;
        // the accent says the one the keyboard is on
        go.classList.remove('primary'); back.focus();
        return;
      }
      // the press that asked never answers, nor a second one within a breath
      if (breath()) return;
      named = input.value;
      askLook(cleanName(named));
    };
    go.addEventListener('click', start); back.addEventListener('click', () => { if (!breath()) menuButtons(); });
    // a key held down repeats Enter: it never answers the question the first one asked; the key is consumed, so the button the focus moves to is not pressed by it
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start(); } if (e.key === 'Escape') menuButtons(); });
    (menu as HTMLElement).addEventListener('keydown', (e) => { if (e.key === 'Escape' && asked) { e.stopPropagation(); menuButtons(); } });
    menu.append(go, back);
    input.focus();
  };
  // the gamepad navigates the title screen (the operator's MN-1 « La version 2 et la navigation de l’écran titre », journal Passe MN2): « New game » and
  // « Continue » open a version 2 game; its layer is loaded on demand and does nothing until a pad is used; its press tries to start the music (MN-10)
  void import('../input/PadInput').then((m) => m.installPad({ sound: () => snd }));
  menuButtons();
  arrowKeys(menu as HTMLElement);
  return { live: () => root.classList.add('live') };
}
