import { fontsReady, installDesign } from '../../src/ui/design/system';
import { icon } from '../../src/ui/design/icons';
import { HEROES, MOVES, OBJETS, PLACES_KIT, SCOUTS, SOINS, TRIALS, basic, type Gear, type Scout, type Trial } from './data';
import { able, alive, fork, give, look, play as run, refusal, start, type Action, type State } from './rules';
import { Stage } from './stage';
import { Playback } from './view';
import { Hud, iconOf, price, toneOf } from './hud';
import { Input, type Cmd } from './input';
import { clock } from './texts';

/** The tactical fight's mock-up (journal Passes TM7 to TM10; briefs/combat-tactique.md): a page of its own, /combat-tactique.html on the development server, no part of the game nor of its
 *  build. It reads src/ and changes nothing of it; it keeps nothing in the browser. Address: `essai=duel|equipe|boss` starts at once, `reperage=0|1|2`, `graine=<n>`, `calme=1` the
 *  reduced motion, `son=0`. `window.__tac` drives it for the proofs. */
const q = new URLSearchParams(location.search), driven = navigator.webdriver;
const opt = { trial: (q.get('essai')! in TRIALS ? q.get('essai') : 'duel') as Trial['id'], scout: (['0', '1', '2'].includes(q.get('reperage') ?? '') ? Number(q.get('reperage')) : 1) as Scout, calm: q.get('calme') === '1', sound: q.get('son') !== '0' && !(driven && q.get('son') !== '1') };
const canvas = document.getElementById('view') as HTMLCanvasElement;

const black = document.createElement('div'); black.className = 't-black'; black.innerHTML = '<div class="t-load"><b>Combat tactique</b><span>Chargement…</span><i></i></div>';
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** what the heroes bring, kept from one fight to the next as long as the page is open */
const load: Record<string, Gear> = basic();
const li = (i: Parameters<typeof icon>[0], b: string, x: string): string => `<li>${icon(i)}<span><b>${b}</b> ${x}</span></li>`;
const INTRO = `<ul>${li('swords', 'Remplis tes places,', 'une, deux ou trois : la dernière lance tout, d’un trait.')}${li('open', 'Plus tu connais l’adversaire, plus tu vois ses coups :', 'rien du tout, deux possibilités, ou le coup exact. Il s’adapte à ce que tu viens de faire.')}${li('defensive', 'Bien jouer rapporte des actions :', 'une parade, une rupture ou un K.O. en donne une de plus. Garde, parade, esquive : les icônes d’un coup disent ce qui y répond.')}${li('heal', 'Avant de te battre, prépare-toi :', 'par héros, quatre places de compétences ou de soins. Les objets sont dans un sac commun.')}</ul>`;

async function boot(): Promise<void> {
  installDesign(null); await fontsReady();
  const input = new Input(), stage = new Stage(canvas), hud = new Hud(input, (w) => stage.face(w), (k, up) => stage.head(k, up)); stage.lift = 0.3; hud.root.append(black);
  let sel = 0, tgt = 0, ready = false, readyAt = 0, page: Page | null = null;
  let who = 0; hud.onHero = (i) => { if (ready && !page) hero(i); };
  hud.onHover = (i) => { if (ready && !page) sel = i; }; hud.onCard = (side, i) => { if (!ready || page || !s) return; const f = s[side as 'P' | 'E'][i]; if (!(f?.hp > 0)) return; if (side === 'E') tgt = i; else if (tending()) hud.ally = i; else hero(i); }; hud.onClick = (i) => { if (ready && !page) { sel = i; if (performance.now() - readyAt > 250) commit(); } };
  const calm = (): void => { stage.reduced = opt.calm; document.documentElement.classList.toggle('cdt-reduced', opt.calm); }; calm();
  await stage.load((_, k) => (black.querySelector('i') as HTMLElement).style.setProperty('--p', k.toFixed(2)));
  await stage.cast('duel', TRIALS.duel.heroes, TRIALS.duel.foes);

  // the band's sounds, after the first gesture (the engine waits for it by itself); nothing is written in the browser's settings
  let snd: { duelEvent(e: unknown): void; setScene(...a: unknown[]): void; settings: { muted: boolean } } | null = null;
  const sound = async (piece: 'duel' | 'rival'): Promise<void> => { if (!opt.sound && !snd) return; snd ??= (await import('../../src/audio/Sound')).sound() as never; mute(); snd!.setScene('arena', 'night', false, 1842, { bout: piece, maxHp: { ren: 1, marek: 1 }, tiers: 6 }); };
  const mute = (): void => { if (snd) { snd.settings.muted = !opt.sound; (snd as unknown as { apply(): void }).apply(); } };
  stage.onSound = (e) => snd?.duelEvent(e);

  // ---------------------------------------------------------------- the fight
  /** seconds before the body that charges its great blow glows again */
  let aura = 0;
  let s: State | null = null, pb: Playback | null = null, spent = 0, ended = false, seed = Number(q.get('graine')) || 0;
  /** the next place to fill, after these actions, by the hero at hand if they can act: the hand stays where it was when that can be done again, else on the plain attack */
  const pick = (given: Action[], to = who): void => {
    if (!s) return; const was = hud.tiles[sel]?.id, P = given.reduce((L, a) => give(L, a), look(s)).s.P; who = P[to] && able(P[to]) ? to : P.find(able)?.i ?? to;
    hud.open(s, given, who); ready = true; readyAt = performance.now(); pb!.acting = s.P.length > 1 ? who : -1; const L = hud.at!, up = alive(L.s.E); if (!(L.s.E[tgt]?.hp > 0)) tgt = up[0]?.i ?? 0;
    // a care goes first to whoever is the worse for wear
    if (!given.length) { aura = 0; const g = hud.great(s, L); if (g) stage.onSound({ type: 'sequenceStart', who: 'marek' }); }
    if (!given.length) hud.ally = alive(L.s.P).reduce((b, p) => (p.hp / p.max < b.hp / b.max ? p : b)).i; else if (!(L.s.P[hud.ally]?.hp > 0)) hud.ally = who;
    const can = (id: string | undefined): number => hud.tiles.findIndex((t) => { const a = t.id === id ? t.choice(tgt, hud.ally) : null; return !!a && !refusal(L, a); });
    sel = [was, 'attaque', ...hud.tiles.map((t) => t.id)].map(can).find((i) => i >= 0) ?? 0;
  };
  /** another hero takes the hand; the next one is the one on the right on the screen, nearer the middle */
  const hero = (to: number): void => { if (!s || !hud.at || to === who || !hud.at.s.P[to] || !able(hud.at.s.P[to])) return; hud.chosen(); const at = readyAt, bag = hud.bag; pick(hud.given, to); if (bag) sack(true); readyAt = at; };
  /** the bag opened on its first item that serves, or closed on its own command */
  const sack = (on: boolean): void => { hud.sack(on); const L = hud.at!, first = on ? hud.tiles.findIndex((t) => { const a = t.choice(tgt, hud.ally); return a?.k === 'coup' && !refusal(L, a); }) : hud.tiles.findIndex((t) => t.id === 'sac'); sel = first >= 0 ? first : 0; };
  /** the command under the hand is a care that goes to one of the heroes */
  const tending = (): boolean => { const a = hud.tiles[sel]?.choice(tgt, hud.ally); return !!s && s.P.length > 1 && a?.k === 'coup' && MOVES[a.move].care?.who === 'allie'; };
  const next = (by: number): void => { const L = (hud.at?.s ?? s)?.P.filter(able).map((p) => p.i) ?? []; if (L.length > 1) hero(L[(L.indexOf(who) - by + L.length) % L.length]); };
  const undo = (): void => { if (ready && hud.bag) { hud.chosen(); sack(false); return; } if (ready && hud.given.length) { hud.chosen(); pick(hud.given.slice(0, -1), hud.given.at(-1)!.by); } };
  /** the action under the hand is given; the one that fills the last place plays the exchange */
  const commit = (): void => {
    const t = hud.tiles[sel]; if (!t || !ready || !s || !pb || !hud.at) return;
    if (t.does === 'sac' && t.left) { hud.chosen(); sack(true); readyAt = performance.now(); return; }
    const a = t.choice(tgt, hud.ally); if (!a && t.does !== 'sac') { undo(); return; }
    if (!a || refusal(hud.at, a)) { hud.refuse(sel); stage.onSound({ type: 'refuse', who: 'ren' }); return; }
    hud.chosen(); const given = [...hud.given, a]; if (!give(hud.at, a).done) { pick(given); return; }
    const was = fork(s); ready = false; pb.acting = -1; const L = run(s, given); hud.leave(was, L.run.cells, s.cur ? [...s.cur.q] : []); pb.take();
  };
  const play = async (id: Trial['id']): Promise<void> => {
    black.querySelector('.t-load')?.remove(); black.classList.remove('off'); await wait(opt.calm ? 60 : 280);
    close(); opt.trial = id; const T = TRIALS[id]; seed = Number(q.get('graine')) || 1 + Math.floor(Math.random() * 99999);
    await stage.cast(id, T.heroes, T.foes);
    s = start(T, seed, opt.scout, load); pb = new Playback(s, stage, { name: (f) => f.def.name, skip: () => `Passer ${input.cap('confirm')}` }); pb.onTold = (e) => hud.told(e);
    pb.take(); hud.build(s); hud.show(true); spent = 0; ended = false; ready = false; tgt = who = 0; Object.assign(window, { __tac: api });
    void sound(id === 'duel' ? 'duel' : 'rival');
    black.classList.add('off');
  };
  const turn = (by: number): void => { if (!s) return; if (tending()) { const P = alive((hud.at?.s ?? s).P).map((p) => p.i); hud.ally = P[(P.indexOf(hud.ally) + by + P.length) % P.length] ?? P[0]; return; } const L = alive((hud.at?.s ?? s).E).map((e) => e.i); tgt = L[(L.indexOf(tgt) + by + L.length) % L.length] ?? L[0]; };
  input.onCmd = (c: Cmd) => {
    if (page) { page.cmd(c); return; }
    if (!s || !pb) return;
    if (c === 'pause') { pause(); return; }
    if (stage.playing()) { if (c === 'confirm') stage.skip(); return; }
    // a page that has just opened takes no press meant for the moment before
    if (!ready) return; const fresh = performance.now() - readyAt < 220;
    if (c === 'undo') { undo(); return; }
    if (c === 'confirm') { if (!fresh) commit(); }
    else if (c === 'up' || c === 'down' || c === 'left' || c === 'right') sel = hud.step(sel, c);
    else if (c === 'hero' || c === 'hero-') next(c === 'hero' ? 1 : -1);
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
  interface Item { html: string; face?: string; cls?: string; on?: () => boolean; act: () => void }
  function open1(build: () => { head: string; groups: Array<{ title?: string; row?: boolean; cls?: string; /** under its title */ pre?: string; items: Item[] }>; foot?: string; thin?: boolean; wide?: boolean }, back: (() => void) | null, first = 0): void {
    close(true); let at = first; const root = document.createElement('div'); root.className = 't-page';
    const draw = (): void => {
      const B = build(), box = document.createElement('div'); box.className = `t-box${B.thin ? ' thin' : ''}${B.wide ? ' wide' : ''}`; box.innerHTML = B.head; let n = 0;
      for (const g of B.groups) {
        if (g.title) box.insertAdjacentHTML('beforeend', `<h2>${g.title}</h2>${g.pre ?? ''}`); const w = document.createElement('div'); if (g.row) w.className = `t-opts ${g.cls ?? ''}`;
        for (const it of g.items) { const b = document.createElement('button'), i = n++; b.type = 'button'; b.tabIndex = -1; b.className = `t-opt ${it.cls ?? ''}${it.on?.() ? ' on' : ''}${i === at ? ' sel' : ''}`; b.innerHTML = it.html; if (it.face) b.querySelector('b')?.prepend(hud.portrait(it.face)); b.addEventListener('click', () => { at = i; it.act(); if (page?.el === root) draw(); }); w.append(b); }
        box.append(w);
      }
      if (B.foot) box.insertAdjacentHTML('beforeend', B.foot);
      root.replaceChildren(box); if (page?.el === root || !root.isConnected) box.querySelector('.t-opt.sel')?.scrollIntoView({ block: 'nearest' }); all = B.groups.flatMap((g) => g.items); rows = B.groups;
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
      head: `<h1>Combat tactique</h1><p class="c">Maquette à part du jeu. Un arrêt par échange, puis tout s’enchaîne.</p>${INTRO}`,
      groups: [
        { title: 'Le combat', row: true, items: (['duel', 'equipe', 'boss'] as const).map((id) => ({ html: `<b>${TRIALS[id].name}</b><small>${{ duel: 'Ren contre Rhosk', equipe: 'Ren, Orla et Ilse contre Vessa, Rhosk et Marek', boss: 'Les trois contre un colosse, qui enrage à mi-vie' }[id]}</small>`, on: () => opt.trial === id, act: () => { opt.trial = id; } })) },
        { title: 'Ce que tu sais des adversaires', row: true, items: SCOUTS.map((x, i) => ({ html: `<b>${x.name}</b><small>${x.what}</small>`, on: () => opt.scout === i, act: () => { opt.scout = i as Scout; } })) },
        { row: true, items: toggles() },
        { items: [{ html: `<b>Commencer ${input.cap('confirm')}</b>`, cls: 'go', act: () => prepare(menu) }] },
      ],
    }), null, 8);
  }
  /** what each hero brings: four places, their own skills or cares. A press puts one in or takes it out. The bag is everyone's, and nothing is to be chosen there */
  function prepare(back: () => void): void {
    const T = TRIALS[opt.trial]; let at = T.heroes[0], warn = ''; const mine = (): boolean => !!page?.el.querySelector('.t-prep');
    if (T.heroes.length > 1) void stage.faces(T.heroes).then(() => { if (mine()) page!.draw(); });
    const card = (id: string, on: boolean): string => { const m = MOVES[id]; return `<b>${icon(iconOf(id))}${m.name}${price(m.cost)}</b><small>${m.what}</small>`; };
    const tone = (id: string): string => `pick c-${toneOf(id)}`;
    const swap = (id: string): void => {
      const g = load[at], has = g.kit.includes(id); warn = '';
      if (has) load[at] = { ...g, kit: g.kit.filter((m) => m !== id) };
      else if (g.kit.length >= PLACES_KIT) warn = 'Les quatre places sont prises : retire d’abord une compétence.';
      else load[at] = { ...g, kit: [...g.kit, id] };
    };
    const one = (id: string): Item => ({ html: card(id, load[at].kit.includes(id)), cls: tone(id), on: () => load[at].kit.includes(id), act: () => swap(id) });
    const slot = (id: string | undefined, n = 0): string => (id ? `<div class="c-${toneOf(id)}${n ? ' bag' : ''}">${icon(iconOf(id))}<b>${MOVES[id].name}</b>${n ? `<small>${MOVES[id].short}</small><span class="t-n">×${n}</span>` : ''}</div>` : '<div class="free"><b>Place libre</b></div>');
    open1(() => {
      const H = HEROES[at], g = load[at];
      return {
        wide: true,
        head: `<h1>Préparation</h1>`,
        groups: [
          ...(T.heroes.length > 1 ? [{ row: true, cls: 'heroes', items: T.heroes.map((h): Item => ({ html: `<b>${HEROES[h].name}</b>`, cls: 'hero', face: h, on: () => at === h, act: () => { at = h; warn = ''; } })) }] : []),
          { title: `Les compétences de ${H.name} <small>${g.kit.length} place${g.kit.length > 1 ? 's' : ''} sur ${PLACES_KIT}</small>`, pre: `<div class="t-prep">${Array.from({ length: PLACES_KIT }, (_, i) => slot(g.kit[i])).join('')}</div>`, row: true, items: H.own.map(one) },
          { title: `Les soins <small>en option : dans le jeu, chez le marchand</small>`, row: true, items: SOINS.map(one) },
          { title: `${T.heroes.length > 1 ? 'Le sac de l’équipe' : 'Ton sac'} <small>rien à choisir : l’action « Objets » l’ouvre pendant le combat</small>`, pre: `<div class="t-prep sack">${OBJETS.map((id) => slot(id, T.bag[id])).join('')}</div>`, row: true, cls: 'last', items: [{ html: `<b>${input.cap('back')} Retour</b>`, act: back }, { html: '<b>Équipement conseillé</b>', act: () => { load[at] = basic()[at]; warn = ''; } }, { html: `<b>Combattre ${input.cap('confirm')}</b>`, cls: 'go', act: () => void play(opt.trial) }] },
        ],
        foot: `<p class="t-warn">${warn}</p>`,
      };
    }, back, (T.heroes.length > 1 ? T.heroes.length : 0) + HEROES[at].own.length + SOINS.length + 2);
  }
  function pause(): void {
    open1(() => ({ thin: true, head: '<h1>Pause</h1>', groups: [{ items: [{ html: '<b>Reprendre</b>', act: () => close() }, ...toggles(), { html: '<b>Recommencer ce combat</b>', act: () => void play(opt.trial) }, { html: '<b>Revenir au début</b>', act: () => void leave() }] }] }), () => close());
  }
  const leave = async (): Promise<void> => { black.classList.remove('off'); await wait(opt.calm ? 60 : 280); close(); await stage.cast('duel', TRIALS.duel.heroes, TRIALS.duel.foes); menu(); black.classList.add('off'); };
  function end(): void {
    const S = s!, win = S.over > 0;
    open1(() => ({
      head: `<h1>${win ? 'Victoire' : 'Défaite'}</h1><p class="c">${TRIALS[opt.trial].name}, adversaires ${SCOUTS[opt.scout].name.toLowerCase()}. Combat n° ${seed}.</p>
<div class="t-figs"><div><b>${clock(spent)}</b><span>durée</span></div><div><b>${S.count}</b><span>échanges</span></div><div><b>${S.parries}</b><span>parade${S.parries > 1 ? 's' : ''}</span></div><div><b>${S.breaks}</b><span>rupture${S.breaks > 1 ? 's' : ''}</span></div><div><b>${S.longest}</b><span>plus longue suite</span></div></div>`,
      groups: [{ items: [{ html: '<b>Rejouer</b>', act: () => void play(opt.trial) }, { html: '<b>Changer l’équipement</b>', act: () => prepare(end) }, ...(['duel', 'equipe', 'boss'] as const).filter((id) => id !== opt.trial).map((id) => ({ html: `<b>Essayer le ${id === 'duel' ? 'duel' : TRIALS[id].name}</b>`, act: () => { opt.trial = id; prepare(menu); } })), { html: '<b>Revenir au début</b>', act: () => void leave() }] }],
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
        if (!ready && !ended && pb.idle && pb.clock >= s.t - 1e-9) { if (s.over) { ended = true; over = 1.5; } else pick([]); }
      }
      hud.watch(!ready);
      if (ready && !page) { aura -= dt; const g = aura <= 0 && hud.at ? hud.great(s, hud.at) : null; if (aura <= 0) aura = 1.7; if (g && !g.off) stage.sign(`E${g.i}`, 'prepare', g.move); }
      hud.frame(pb, held ? 0 : dt, { ready: ready && !page, sel, tgt });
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
    state: () => s, ready: () => ready, playback: () => pb, who: () => who, hero: (i: number) => hero(i), sel: () => hud.tiles[sel]?.id ?? null, given: () => hud.given, tgt: () => tgt, aimAt: (i: number) => { tgt = i; }, ally: () => hud.ally, load: () => load, tend: (i: number) => { hud.ally = i; }, commit: () => commit(), undo: () => undo(), hover: (i: number) => { sel = i; }, page: () => page?.el.textContent ?? null, stage, hud, play,
  };
  Object.assign(window, { __tac: api });
  requestAnimationFrame(loop);
  black.querySelector('.t-load')?.remove();
  if (q.has('essai')) await play(opt.trial); else { menu(); black.classList.add('off'); }
  Object.assign(window, { __ready: true });
}
boot().catch((e) => { console.error(e); const l = black.querySelector('.t-load span'); if (l) l.textContent = 'La page n’a pas pu se charger sur ce navigateur.'; });
