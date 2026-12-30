import { fontsReady, installDesign } from '../../src/ui/design/system';
import { icon } from '../../src/ui/design/icons';
import { SCOUTS, TRIALS, type Scout, type Trial } from './data';
import { advance, alive, apply, front, refusal, start, threats, type Choice, type State } from './rules';
import { Stage } from './stage';
import { Playback } from './view';
import { Hud } from './hud';
import { ChainHud } from './chain-hud';
import * as chain from './chain';
import type { Action, Chain } from './chain';
import { Input, type Cmd } from './input';
import { CHAIN_WHY, WHY, clock } from './texts';

/** The tactical fight's mock-up (journal Passe TM7; briefs/combat-tactique.md): a page of its own, /combat-tactique.html on the development server, no part of the game nor of its
 *  build. It reads src/ and changes nothing of it; it keeps nothing in the browser. Address: `essai=duel|equipe` starts at once, `reperage=0|1|2`, `graine=<n>`, `calme=1` the
 *  reduced motion, `regles=ligne` the first rules (the shared line of time; absent: « les enchaînements », journal Passe TM8), `son=0`. `window.__tac` drives it for the proofs. */
const q = new URLSearchParams(location.search), driven = navigator.webdriver;
const opt = { chain: q.get('regles') !== 'ligne', trial: (q.get('essai') === 'equipe' ? 'equipe' : 'duel') as Trial['id'], scout: (['0', '1', '2'].includes(q.get('reperage') ?? '') ? Number(q.get('reperage')) : 1) as Scout, calm: q.get('calme') === '1', sound: q.get('son') !== '0' && !(driven && q.get('son') !== '1') };
const canvas = document.getElementById('view') as HTMLCanvasElement;

const black = document.createElement('div'); black.className = 't-black'; black.innerHTML = '<div class="t-load"><b>Combat tactique</b><span>Chargement…</span><i></i></div>';
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

const li = (i: Parameters<typeof icon>[0], b: string, x: string): string => `<li>${icon(i)}<span><b>${b}</b> ${x}</span></li>`;
const INTRO1 = `<ul>${li('open', 'Une ligne de temps', 'montre quand chaque coup tombera. Ce qui est à gauche tombe d’abord.')}${li('swords', 'Préparer expose :', 'pas de garde pendant une préparation. Les coups qui touchent rapportent des PA.')}${li('defensive', 'La parade se calcule :', 'une garde prise juste avant un gros coup, dans la zone dorée.')}</ul>`;
const INTRO2 = `<ul>${li('swords', 'Tu choisis deux actions,', 'elles partent d’un trait. Pas de retour en arrière.')}${li('open', 'Tu vois ses coups', 'et leur place : après ta 1re action, ou après ta 2e.')}${li('defensive', 'Tout a une suite :', 'ouvrir puis frapper, garder juste avant un gros coup, briser pour effacer le sien.')}</ul>`;
const KNOWN2 = ['Ses gros coups restent sans nom ni dégâts.', 'Le nom de ses coups, et ce qui les arrête.', 'Leurs dégâts aussi.'];

async function boot(): Promise<void> {
  installDesign(null); await fontsReady();
  const input = new Input(), stage = new Stage(canvas), made: { line?: Hud; chain?: ChainHud } = {}, face = (w: string): HTMLCanvasElement | null => stage.face(w), head = (k: string, up?: number): { x: number; y: number } => stage.head(k, up);
  /** one interface a set of rules, the other out of the page */
  let hud: Hud;
  const use = (): void => {
    const next = opt.chain ? (made.chain ??= new ChainHud(input, face, head)) : (made.line ??= new Hud(input, face, head)); input.chain = opt.chain; stage.lift = opt.chain ? 0.3 : 0.35;
    if (hud === next) return; if (hud) { hud.show(false); hud.root.remove(); } hud = next; document.body.append(hud.root); hud.root.append(black);
    hud.onHover = (i) => { if (ready && !page) sel = i; }; hud.onClick = (i) => { if (ready && !page) { sel = i; if (performance.now() - readyAt > 250) commit(); } };
  };
  let sel = 0, tgt = 0, ready = false, readyAt = 0, page: Page | null = null;
  use(); hud = hud!;
  const calm = (): void => { stage.reduced = opt.calm; document.documentElement.classList.toggle('cdt-reduced', opt.calm); }; calm();
  await stage.load((_, k) => (black.querySelector('i') as HTMLElement).style.setProperty('--p', k.toFixed(2)));
  await stage.cast('duel', TRIALS.duel.heroes, TRIALS.duel.foes);

  // the band's sounds, after the first gesture (the engine waits for it by itself); nothing is written in the browser's settings
  let snd: { duelEvent(e: unknown): void; setScene(...a: unknown[]): void; settings: { muted: boolean } } | null = null;
  const sound = async (piece: 'duel' | 'rival'): Promise<void> => { if (!opt.sound && !snd) return; snd ??= (await import('../../src/audio/Sound')).sound() as never; mute(); snd!.setScene('arena', 'night', false, 1842, { bout: piece, maxHp: { ren: 1, marek: 1 }, tiers: 6 }); };
  const mute = (): void => { if (snd) { snd.settings.muted = !opt.sound; (snd as unknown as { apply(): void }).apply(); } };
  stage.onSound = (e) => snd?.duelEvent(e);

  // ---------------------------------------------------------------- the fight
  let s: State | null = null, pb: Playback | null = null, spent = 0, ended = false, seed = Number(q.get('graine')) || 0;
  const choice = (): Choice | null => hud.tiles[sel]?.choice(tgt) ?? null;
  const aim = (): void => { if (s && !(s.E[tgt]?.hp > 0)) tgt = alive(s.E)[0]?.i ?? 0; };
  /** the two actions of an exchange: the first is kept, the second plays them both */
  const two = (): { s: Chain; hud: ChainHud } | null => (opt.chain && s ? { s: s as Chain, hud: hud as ChainHud } : null);
  const pick = (): void => {
    const X = two()!, L = X.hud.commands(X.s), was = hud.tiles[sel]?.id; hud.tiles = L; ready = true; readyAt = performance.now(); aim();
    // the hand stays where it was when that can be done again, else on the plain attack
    const can = (id: string | undefined): number => L.findIndex((t) => t.id === id && t.id !== 'annuler' && !chain.refusal(X.s, t.choice(tgt) as Action, X.hud.first));
    sel = [was, 'attaque', ...L.map((t) => t.id)].map(can).find((i) => i >= 0) ?? 0;
  };
  const undo = (): void => { const X = two(); if (X?.hud.first && ready) { X.hud.first = null; hud.chosen(); pick(); } };
  const commit2 = (): void => {
    const X = two()!, t = hud.tiles[sel]; if (!t || !ready || !pb) return;
    if (t.id === 'annuler') { undo(); return; }
    const a = t.choice(tgt) as Action; if (chain.refusal(X.s, a, X.hud.first)) { hud.refuse(sel); stage.onSound({ type: 'refuse', who: 'ren' }); return; }
    hud.chosen();
    const one = X.hud.first; if (!one && !ChainHud.alone(X.s, a)) { X.hud.first = a; pick(); return; }
    const pair: chain.Pair = one ? [one, a] : [a, null]; X.hud.leave(chain.fork(X.s), pair[0], pair[1]); X.hud.first = null; ready = false; chain.play(X.s, pair); pb.take();
  };
  const open = (): void => {
    if (!s) return;
    if (opt.chain) { (hud as ChainHud).first = null; pick(); return; }
    ready = true; readyAt = performance.now(); aim();
    const L = hud.commands(s), was = s.stop!.kind; hud.tiles = L;
    // the answer that costs nothing comes first at « il annonce » and « il réagit », the attack at « à toi »
    sel = Math.max(0, L.findIndex((t) => t.id === (was === 'main' ? 'attaque' : 'continuer')));
  };
  const play = async (id: Trial['id']): Promise<void> => {
    black.querySelector('.t-load')?.remove(); black.classList.remove('off'); await wait(opt.calm ? 60 : 280);
    close(); opt.trial = id; const T = TRIALS[id]; seed = Number(q.get('graine')) || 1 + Math.floor(Math.random() * 99999);
    await stage.cast(id, T.heroes, T.foes); use();
    s = opt.chain ? chain.start(T, seed, opt.scout) : start(T, seed, opt.scout); pb = new Playback(s, stage, { name: (f) => f.def.name, skip: () => `Passer ${input.cap('confirm')}` }); pb.onTold = (e) => hud.told(e);
    if (!opt.chain) advance(s); pb.take(); hud.build(s); hud.show(true); spent = 0; ended = false; ready = false; tgt = 0; Object.assign(window, { __tac: api });
    void sound(id === 'duel' ? 'duel' : 'rival');
    black.classList.add('off');
  };
  const commit = (): void => {
    if (opt.chain) { commit2(); return; }
    const c = choice(); if (!s || !pb || !ready || !c) return;
    const no = refusal(s, c); if (no) { hud.refuse(sel); stage.onSound({ type: 'refuse', who: 'ren' }); return; }
    ready = false; hud.chosen(); apply(s, c); advance(s); pb.take();
  };

  const turn = (by: number): void => { if (!s) return; const L = alive(s.E).map((e) => e.i); tgt = L[(L.indexOf(tgt) + by + L.length) % L.length] ?? L[0]; };
  input.onCmd = (c: Cmd) => {
    if (page) { page.cmd(c); return; }
    if (!s || !pb) return;
    if (c === 'pause') { pause(); return; }
    if (stage.playing()) { if (c === 'confirm') stage.skip(); return; }
    // a page that has just opened takes no press meant for the moment before
    if (!ready) return; const fresh = performance.now() - readyAt < 220; if (fresh && !opt.chain) return;
    if (c === 'undo') { undo(); return; }
    if (c === 'confirm') { if (!fresh) commit(); }
    else if (c === 'up' || c === 'down' || c === 'left' || c === 'right') sel = hud.step(sel, c);
    else if (c === 'target') turn(1); else if (c === 'target-') turn(-1);
    else {
      const i = hud.tiles.findIndex((t) => (c.startsWith('move') ? t.digit === Number(c.slice(4)) : t.cap === c));
      // the same shortcut again plays the choice it had put forward
      if (i >= 0) { if (i !== sel) sel = i; else if (!fresh) commit(); }
    }
  };
  input.onDevice = () => { hud.refresh(); page?.draw(); };

  // ---------------------------------------------------------------- the pages
  interface Page { el: HTMLElement; cmd(c: Cmd): void; draw(): void }
  interface Item { html: string; cls?: string; on?: () => boolean; act: () => void }
  function open1(build: () => { head: string; groups: Array<{ title?: string; row?: boolean; items: Item[] }>; foot?: string; thin?: boolean }, back: (() => void) | null, first = 0): void {
    close(true); let at = first; const root = document.createElement('div'); root.className = 't-page';
    const draw = (): void => {
      const B = build(), box = document.createElement('div'); box.className = `t-box${B.thin ? ' thin' : ''}`; box.innerHTML = B.head; let n = 0;
      for (const g of B.groups) {
        if (g.title) box.insertAdjacentHTML('beforeend', `<h2>${g.title}</h2>`); const w = document.createElement('div'); if (g.row) w.className = 't-opts';
        for (const it of g.items) { const b = document.createElement('button'), i = n++; b.type = 'button'; b.tabIndex = -1; b.className = `t-opt ${it.cls ?? ''}${it.on?.() ? ' on' : ''}${i === at ? ' sel' : ''}`; b.innerHTML = it.html; b.addEventListener('click', () => { at = i; it.act(); if (page?.el === root) draw(); }); w.append(b); }
        box.append(w);
      }
      if (B.foot) box.insertAdjacentHTML('beforeend', B.foot);
      root.replaceChildren(box); all = B.groups.flatMap((g) => g.items); rows = B.groups;
    };
    let all: Item[] = [], rows: Array<{ row?: boolean; items: Item[] }> = [];
    draw(); hud.root.append(root); root.append(); if (hud.root.contains(black)) hud.root.append(black); void root.offsetWidth; root.classList.add('on'); input.menu = true;
    const born = performance.now();
    page = { el: root, draw, cmd(c) {
      if (performance.now() - born < 250) return;
      if (c === 'confirm') { all[at]?.act(); if (page?.el === root) draw(); return; }
      if ((c === 'pause' || c === 'back') && back) { back(); return; }
      if (c !== 'up' && c !== 'down' && c !== 'left' && c !== 'right') return;
      // a row is walked left and right, the groups up and down
      let r = 0, k = at; while (k >= rows[r].items.length) { k -= rows[r].items.length; r++; }
      const startOf = (i: number): number => rows.slice(0, i).reduce((u, g) => u + g.items.length, 0);
      if (rows[r].row && (c === 'left' || c === 'right')) at = startOf(r) + Math.max(0, Math.min(rows[r].items.length - 1, k + (c === 'right' ? 1 : -1)));
      else if (c === 'down' || c === 'up') {
        const by = c === 'down' ? 1 : -1;
        if (!rows[r].row && k + by >= 0 && k + by < rows[r].items.length) at += by;
        else if (rows[r + by]) { const to = rows[r + by], on = to.items.findIndex((i) => i.on?.()); at = startOf(r + by) + (to.row ? (on >= 0 ? on : Math.min(k, to.items.length - 1)) : by > 0 ? 0 : to.items.length - 1); }
      }
      draw();
    } };
  }
  function close(keep = false): void { if (page) { const e = page.el; page = null; e.classList.remove('on'); setTimeout(() => e.remove(), 260); } if (!keep) input.menu = false; }
  const toggles = (): Item[] => [
    { html: `<b>Mouvement réduit : ${opt.calm ? 'oui' : 'non'}</b>`, act: () => { opt.calm = !opt.calm; calm(); } },
    { html: `<b>Son : ${opt.sound ? 'oui' : 'non'}</b>`, act: () => { opt.sound = !opt.sound; if (opt.sound && s && !snd) void sound(opt.trial === 'duel' ? 'duel' : 'rival'); mute(); } },
  ];
  function menu(): void {
    hud.show(false); s = null; pb = null; ready = false; s = null;
    open1(() => ({
      head: `<h1>Combat tactique</h1><p class="c">Maquette à part du jeu. Le temps s’arrête à chacun de tes choix.</p>${opt.chain ? INTRO2 : INTRO1}`,
      groups: [
        { title: 'Le combat', row: true, items: (['duel', 'equipe'] as const).map((id) => ({ html: `<b>${TRIALS[id].name}</b><small>${id === 'duel' ? 'Ren contre Rhosk' : 'Ren, Orla et Ilse contre Vessa, Rhosk et Marek'}</small>`, on: () => opt.trial === id, act: () => { opt.trial = id; } })) },
        { title: 'Ce que tu sais des adversaires', row: true, items: SCOUTS.map((x, i) => ({ html: `<b>${x.name}</b><small>${opt.chain ? KNOWN2[i] : x.what}</small>`, on: () => opt.scout === i, act: () => { opt.scout = i as Scout; } })) },
        { title: 'Les règles', row: true, items: [{ html: '<b>Enchaînements</b><small>Deux actions par échange, jouées d’un trait</small>', on: () => opt.chain, act: () => { opt.chain = true; } }, { html: '<b>Ligne de temps</b><small>Le premier essai, un choix à la fois</small>', on: () => !opt.chain, act: () => { opt.chain = false; } }] },
        { row: true, items: toggles() },
        { items: [{ html: `<b>Commencer ${input.cap('confirm')}</b>`, cls: 'go', act: () => void play(opt.trial) }] },
      ],
    }), null, 9);
  }
  function pause(): void {
    open1(() => ({ thin: true, head: '<h1>Pause</h1>', groups: [{ items: [{ html: '<b>Reprendre</b>', act: () => close() }, ...toggles(), { html: '<b>Recommencer ce combat</b>', act: () => void play(opt.trial) }, { html: '<b>Revenir au début</b>', act: () => void leave() }] }] }), () => close());
  }
  const leave = async (): Promise<void> => { black.classList.remove('off'); await wait(opt.calm ? 60 : 280); close(); await stage.cast('duel', TRIALS.duel.heroes, TRIALS.duel.foes); menu(); black.classList.add('off'); };
  function end(): void {
    const S = s!, win = S.over > 0;
    open1(() => ({
      head: `<h1>${win ? 'Victoire' : 'Défaite'}</h1><p class="c">${TRIALS[opt.trial].name}, adversaires ${SCOUTS[opt.scout].name.toLowerCase()}. Combat n° ${seed}.</p>
<div class="t-figs"><div><b>${clock(spent)}</b><span>durée</span></div><div><b>${S.count}</b><span>${opt.chain ? 'enchaînements' : 'choix'}</span></div><div><b>${S.parries}</b><span>parades</span></div><div><b>${S.breaks}</b><span>ruptures</span></div></div>`,
      groups: [{ items: [{ html: '<b>Rejouer</b>', act: () => void play(opt.trial) }, { html: `<b>Essayer ${opt.trial === 'duel' ? 'le 3 contre 3' : 'le duel'}</b>`, act: () => void play(opt.trial === 'duel' ? 'equipe' : 'duel') }, { html: '<b>Revenir au début</b>', act: () => void leave() }] }],
    }), null);
  }

  // ---------------------------------------------------------------- the clock of the page
  const step = (dt: number): void => {
    if (!page) input.poll(dt); else input.poll(dt);
    const held = !!page && !ended;
    if (s && pb) {
      if (!held) {
        if (!ended) spent += dt;
        pb.update(dt);
        if (!ready && !ended && pb.idle && pb.clock >= s.t - 1e-9) { if (s.over) { ended = true; over = 1.5; } else open(); }
      }
      const T = threats(pb.shown)[0];
      stage.closerTo = ready ? 0 : opt.trial === 'duel' ? 0.5 : 0.8; stage.leanTo = ready || !T ? 0 : 0.15;
      hud.frame(pb, held ? 0 : dt, { ready: ready && !page, sel, tgt, choice: ready ? choice() : null });
    }
    // an ultimate's cinematic has the whole screen
    const cine = stage.playing(); if (cine !== cined) { cined = cine; if (s && !ended) hud.show(!cine); }
    if (over > 0) { over -= dt; if (over <= 0) { hud.show(false); end(); } }
    stage.update(held ? 0 : dt, pb?.clock ?? 0);
  };
  let over = 0, cined = false, last = performance.now();
  const loop = (t: number): void => { requestAnimationFrame(loop); if (api.held || !stage.cap.shouldRender(t)) return; const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; step(dt); stage.render(); };
  const api = {
    held: false, step: (secs: number, draw = true) => { for (let k = 0; k < secs - 1e-6; k += 1 / 60) step(1 / 60); if (draw) stage.render(); },
    state: () => s, ready: () => ready, playback: () => pb, front: () => (s ? front(s).def.id : null), sel: () => hud.tiles[sel]?.id ?? null, tiles: () => hud.tiles.map((t) => ({ id: t.id, no: !s || t.id === 'annuler' ? null : opt.chain ? chain.refusal(s as Chain, t.choice(tgt) as Action, (hud as ChainHud).first) : refusal(s, t.choice(tgt)), why: opt.chain ? CHAIN_WHY : WHY })), tgt: () => tgt, first: () => (opt.chain ? (hud as ChainHud).first : null), rules: () => (opt.chain ? 'enchainements' : 'ligne'), aimAt: (i: number) => { tgt = i; }, commit: () => commit(), hover: (i: number) => { sel = i; }, page: () => page?.el.textContent ?? null, stage, get hud() { return hud; }, choose: (c: Choice) => { if (!s || !pb) return; ready = false; hud.chosen(); apply(s, c); advance(s); pb.take(); }, play,
  };
  Object.assign(window, { __tac: api });
  requestAnimationFrame(loop);
  black.querySelector('.t-load')?.remove();
  if (q.has('essai')) await play(opt.trial); else { menu(); black.classList.add('off'); }
  Object.assign(window, { __ready: true });
}
boot().catch((e) => { console.error(e); const l = black.querySelector('.t-load span'); if (l) l.textContent = 'La page n’a pas pu se charger sur ce navigateur.'; });
