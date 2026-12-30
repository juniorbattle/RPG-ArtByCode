import { icon, type IconName } from '../../src/ui/design/icons';
import { MOVES } from './data';
import { RULES, isBlow, type Ev, type Fighter, type State } from './rules';
import { CHAIN, CMOVES, TUNE, actions, after, alive, foresee, front, left, movesOf, mv, refusal, seen, type Action, type Chain, type Slot } from './chain';
import { Hud, ICON, el, gems, price, type Tile } from './hud';
import type { Playback } from './view';
import { CALL_WORD, CHAIN_HINTS, CHAIN_SHORT, CHAIN_WHY, moveName, of, type ChainHint } from './texts';

/** The interface of the second rules, « les enchaînements » (journal Passe TM8): no seconds to read. An exchange is a sequence of four places read from left to right, the two actions the
 *  player gives and the blows that answer them; under each, what it will do. The commands below fill the first place, then the second, which plays it all. */
const CSS = `
.t-seq{display:grid;grid-template-columns:1.25fr 1fr 1.25fr 1fr;gap:.35em;height:5.1em}.t-seq.next{grid-template-columns:1.08fr .95fr 1.08fr .95fr 1fr}
.t-cell{--side:var(--ds-harm-fill);position:relative;display:grid;grid-template-columns:auto 1fr;grid-template-rows:1fr 1fr;align-items:center;column-gap:.6em;min-width:0;padding:.35em 1.3em .35em 1.5em;background:linear-gradient(90deg,color-mix(in srgb,var(--side) 24%,var(--ds-ink)),color-mix(in srgb,var(--side) 9%,var(--ds-ink)));clip-path:polygon(0 0,calc(100% - .9em) 0,100% 50%,calc(100% - .9em) 100%,0 100%,.9em 50%);transition:filter .15s,opacity .15s}
.t-cell:first-child{clip-path:polygon(0 0,calc(100% - .9em) 0,100% 50%,calc(100% - .9em) 100%,0 100%);padding-left:.8em}
.t-cell.p{--side:var(--ds-accent)}.t-cell.none{opacity:.38;filter:saturate(.2)}.t-cell.later{--side:var(--ds-arcane-fill)}
.t-cell>span{grid-row:1/3;display:grid;place-items:center;width:3em;height:3em;border-radius:50%;border:2px solid var(--side);background:var(--ds-ink);overflow:hidden;font:400 1.5em/1 var(--ds-title);color:var(--ds-accent)}.t-cell>span{width:2.05em;height:2.05em}.t-cell>span canvas{width:88%;height:88%;image-rendering:pixelated}.t-cell>span .ds-ic{width:1em;height:1em;color:var(--ds-ivory)}
.t-cell>span em{font-style:normal}.t-cell>b{align-self:end;font:400 1.22em/1.1 var(--ds-title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t-cell>b .ds-ic{vertical-align:-.12em;margin-left:.35em}
.t-cell>small{align-self:start;font-size:1.04em;line-height:1.15;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t-cell small .m{font-weight:400;color:color-mix(in srgb,var(--ds-ivory) 74%,var(--ds-muted))}.t-cell .g{color:var(--ds-accent)}.t-cell .h{color:var(--ds-harm)}.t-cell .s{color:var(--ds-guard)}.t-cell .a{color:var(--ds-arcane)}
.t-cell .no{position:relative;display:inline-grid;margin-left:.35em}.t-cell .no .ds-ic{margin:0}.t-cell .no::after{content:'';position:absolute;left:-10%;top:45%;width:120%;height:2px;background:var(--ds-harm);transform:rotate(-45deg)}
.t-cell.now{background:linear-gradient(90deg,color-mix(in srgb,var(--side) 52%,var(--ds-ink)),color-mix(in srgb,var(--side) 26%,var(--ds-ink)))}.t-cell.set{background:linear-gradient(90deg,color-mix(in srgb,var(--side) 38%,var(--ds-ink)),color-mix(in srgb,var(--side) 16%,var(--ds-ink)))}.t-cell.past{opacity:.45}
.t-chain .t-say{height:1.75em;margin:.35em 0 .4em;flex-wrap:nowrap;white-space:nowrap}
.t-chain .t-deck{grid-template-columns:3fr 1.1fr}.t-chain .t-deck.team{grid-template-columns:3fr 1.05fr 2.1fr}.t-chain .t-g.do{grid-template-columns:repeat(3,minmax(0,1fr))}
.t-card .t-plan{display:flex;align-items:center;gap:.35em;overflow:hidden;text-overflow:ellipsis}
`;
type Told = Record<string, unknown> & { type: string; slot: Slot };
const ST: Record<string, { icon: IconName; text: string }> = { garde: { icon: 'defensive', text: 'Se garde' }, esquive: { icon: 'dodge', text: 'Esquive le 1er coup' }, ward: { icon: 'ward', text: 'Se protège' } };
/** « Élan » is the first rules' word: here an opponent's strong plain blow */
const nameOf = (move: string | null): string => (!move || move === '?' ? 'Gros coup' : move === 'elan' ? 'Coup puissant' : moveName(move));

export class ChainHud extends Hud {
  /** the first action, once given; the pair being played */
  first: Action | null = null; private playing: [Action | null, Action | null] | null = null; private planned: Chain | null = null;
  private now: { slot: Slot; side: string } | null = null; private seq = el('t-seq'); private seqSig = ''; private told2 = new Set<ChainHint>();
  protected override css(): string { return CSS; }

  override build(s: State): void {
    super.build(s); this.root.classList.add('t-chain'); this.line.innerHTML = ''; this.line.className = ''; this.seq = el('t-seq'); this.line.append(this.seq); this.first = null; this.playing = null; this.now = null; this.told2.clear(); this.seqSig = '';
  }
  /** the exchange leaves: the sequence stays on the screen while it plays */
  leave(s: Chain, a: Action, b: Action | null): void { this.playing = [a, b]; this.planned = s; this.now = null; }

  override commands(st: State): Tile[] {
    const s = st as Chain, f = after(s, this.first), p = front(f), out: Tile[] = [];
    movesOf(p).forEach((id, i) => { const m = MOVES[id]; out.push({ id, group: 'do', cls: m.ward ? 'def' : m.rank, icon: ICON[id] ?? 'offensive', name: m.name, small: m.gain ? `+${m.gain} PA` : m.ward ? 'protège' : `${Math.round(mv(id).dmg * p.def.atk)} dégâts`, cost: m.cost, cap: null, digit: i + 1, choice: (tgt) => ({ k: 'coup', move: id, tgt }) }); });
    if (this.first) out.push({ id: 'annuler', group: 'do', cls: 'go', icon: 'exit', name: 'Reprendre', small: 'la 1re action', cost: 0, cap: 'undo', choice: () => ({ k: 'continuer' }) });
    out.push({ id: 'garde', group: 'def', cls: 'def', icon: 'defensive', name: 'Garde', small: 'contre un coup', cost: CHAIN.guardCost, cap: 'guard', choice: () => ({ k: 'garde' }) });
    out.push({ id: 'esquive', group: 'def', cls: 'def', icon: 'dodge', name: 'Esquive', small: 'évite un coup', cost: CHAIN.dodgeCost, cap: 'dodge', choice: () => ({ k: 'esquive' }) });
    const hit = !!this.first && foresee(s, [this.first, null]).filter((e) => e.slot === 1).reduce((u, e) => (e.type === 'blow' ? e.side === 'P' && e.res === 'touche' ? true : e.side === 'E' && e.res === 'touche' ? false : u : u), false);
    const mates = s.P.filter((x) => x.i !== s.front);
    mates.forEach((x, n) => out.push({ id: `relais${n}`, group: 'team', cls: 'go', icon: null, face: x.def.id, name: `${x.def.name} entre`, small: hit ? 'en frappant' : f.plans.some((q, i) => q[this.first ? 's2' : 's1'] && f.E[i].hp > 0) ? 'en garde' : 'prend la place', cost: 0, cap: n ? 'mate2' : 'mate1', choice: () => ({ k: 'relais', to: x.i }) }));
    mates.forEach((x, n) => { const m = MOVES[x.def.call!]; out.push({ id: `appel${n}`, group: 'team', cls: m.rank === 'technique' ? '' : m.rank, icon: null, face: x.def.id, name: `${x.def.name} frappe`, small: CALL_WORD[m.id] ?? m.name, cost: m.cost, cap: n ? 'call2' : 'call1', choice: (tgt) => ({ k: 'appel', to: x.i, tgt }) }); });
    return out;
  }
  private action(t: Tile, tgt: number): Action | null { const c = t.choice(tgt); return c.k === 'continuer' ? null : (c as Action); }
  why(s: Chain, i: number, tgt: number): ReturnType<typeof refusal> { const a = this.tiles[i] && this.action(this.tiles[i], tgt); return a ? refusal(s, a, this.first) : null; }
  protected override draw(st: State): void {
    const s = st as Chain; this.tiles = this.commands(s); this.deck.innerHTML = ''; this.deck.classList.toggle('team', s.P.length > 1); this.tilesEl = [];
    const G = { do: el('t-g do'), def: el('t-g def'), team: el('t-g team') }, f = after(s, this.first), aim = alive(f.E)[0]?.i ?? 0;
    this.tiles.forEach((t, i) => {
      const a = this.action(t, aim), no = a ? refusal(s, a, this.first, f) : null, who = a?.k === 'appel' ? f.P[a.to] : front(f), why = no === 'pa' ? `${who.pa} sur ${t.cost}` : no ? CHAIN_SHORT[no] : t.small, cap = t.cap ? this.input.cap(t.cap) : '';
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = `t-tile ${t.cls}${no ? ' off' : ''}${cap ? ' cap' : t.digit && !this.input.pad ? ' num' : ''}`; b.setAttribute('aria-disabled', String(!!no)); b.dataset.id = t.id;
      b.innerHTML = `${t.icon ? icon(t.icon) : '<span class="t-mf"></span>'}<b></b><small></small>${t.group === 'team' && t.cost ? `<span class="t-pa one">${t.cost}<i class="on"></i></span>` : price(t.cost)}${cap || (t.digit && !this.input.pad ? `<span class="dg">${t.digit}</span>` : '')}`;
      b.querySelector('b')!.textContent = t.name; b.querySelector('small')!.textContent = why; if (t.face) b.querySelector('.t-mf')!.append(this.portrait(t.face));
      b.addEventListener('pointermove', (e) => { if (e.movementX || e.movementY) this.onHover(i); }); b.addEventListener('click', () => this.onClick(i));
      G[t.group].append(b); this.tilesEl.push(b);
    });
    this.deck.append(G.do, G.def); if (s.P.length > 1) this.deck.append(G.team);
    this.keys.innerHTML = `<span>${this.input.pad ? 'Croix directionnelle' : 'Flèches'} choisir</span><span>${this.input.cap('confirm')} ${this.first ? 'lancer' : 'valider'}</span>${s.E.length > 1 ? `<span>${this.input.cap('target')} cible</span>` : ''}<span>${this.input.cap('pause')} pause</span>`;
  }

  override frame(pb: Playback, dt: number, c: { ready: boolean; sel: number; tgt: number; choice: unknown }): void {
    const s = pb.shown as Chain, live = pb.live as Chain, sig = `${c.ready}|${live.count}|${live.round}|${this.input.pad}|${JSON.stringify(this.first)}`;
    if (c.ready) { this.playing = null; this.planned = null; }
    if (sig !== this.sig) { this.sig = sig; if (c.ready) this.draw(live); this.deck.classList.toggle('wait', !c.ready); this.head2(live, c.ready); }
    this.tilesEl.forEach((e, i) => e.classList.toggle('sel', c.ready && i === c.sel));
    const cur = c.ready && this.tiles[c.sel] ? this.action(this.tiles[c.sel], c.tgt) : null, no = cur ? refusal(live, cur, this.first) : null;
    for (const f of [...s.P, ...s.E]) this.card2(pb, f, c.ready && c.tgt === f.i && s.E.length > 1 && !!cur && 'tgt' in cur);
    this.sequence(c.ready ? live : this.planned, c.ready ? (this.first ? [this.first, no ? null : cur] : [no ? null : cur, null]) : this.playing, c.ready);
    this.words(live, c, cur, no); this.scale = this.u(); this.heads2(s, c.ready, c.tgt, !!cur && 'tgt' in cur);
    for (const p of this.pops) { p.t += dt; const h = this.head(p.key), k = p.t / 0.95, u = this.scale, y = Math.max(h.y + 74 * u, 236 * u) - p.n * 34 * u - 40 * u * (1 - Math.pow(1 - Math.min(1, k), 3)); p.e.style.transform = `translate(${h.x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; p.e.style.opacity = String(k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) / 0.3)); if (k >= 1) p.e.remove(); }
    this.pops = this.pops.filter((p) => p.t < 0.95);
    if (c.ready) this.hints2(live);
  }
  private head2(s: Chain, ready: boolean): void {
    const H = this.stop; H.className = `t-stop ${ready ? (this.first ? 'reaction' : 'main') : 'run'}`; H.innerHTML = '<b></b><span></span>';
    H.querySelector('b')!.textContent = !ready ? 'Enchaînement' : this.first ? '2e action' : '1re action';
    const p = front(after(s, this.first)); H.querySelector('span')!.textContent = !ready ? '' : left(s, front(s)).broken > 0 && !this.first ? `${p.def.name} est en rupture.` : `${p.def.name}${this.first ? ' enchaîne, puis tout part.' : ' a la main.'}`;
  }
  private card2(pb: Playback, f: Fighter, aim: boolean): void {
    const e = this.cards.get(`${f.side}${f.i}`)!, s = pb.shown as Chain, lead = f.side === 'E' || f.i === s.front, g = pb.gauge(f), L = left(s, f);
    e.classList.toggle('small', !lead); e.classList.toggle('dead', f.hp <= 0); e.classList.toggle('aim', aim); e.style.order = f.side === 'P' ? (lead ? '0' : String(1 + f.i)) : '0';
    e.querySelector('.t-nm em')!.textContent = f.hp > 0 ? String(f.hp) : 'K.O.'; const w = `${(100 * f.hp) / f.max}%`; for (const q of ['i', 'u']) (e.querySelector(`.t-hp ${q}`) as HTMLElement).style.width = w;
    const G = e.querySelector('.t-gauge') as HTMLElement; G.classList.toggle('hot', g >= 0.7); (G.firstElementChild as HTMLElement).style.width = `${(g * 100).toFixed(0)}%`;
    const meta = e.querySelector('.t-meta') as HTMLElement, P = f.side === 'E' ? s.plans[f.i] : null, idea = P && f.hp > 0 ? (P.stance ? (s.E.length > 1 && P.stance === 'esquive' ? { icon: 'dodge' as IconName, text: 'Esquive' } : ST[P.stance]) : P.charge ? { icon: 'brk' as IconName, text: s.E.length > 1 ? 'Prépare' : 'Prépare un très gros coup' } : P.s1 || P.s2 ? { icon: 'offensive' as IconName, text: P.s1 && P.s2 ? (s.E.length > 1 ? '2 coups' : 'Frappe deux fois') : s.E.length > 1 ? '1 coup' : 'Frappe une fois' } : { icon: 'moon' as IconName, text: L.broken > 0 ? 'Hors jeu' : 'Observe' }) : null;
    const sig = idea ? idea.text : `${f.pa}`; if (meta.dataset.s !== sig) { meta.dataset.s = sig; meta.innerHTML = f.side === 'P' ? `${gems(f.pa)}<span class="pl">PA</span>` : idea ? `<span class="t-plan">${icon(idea.icon)}${idea.text}</span>` : ''; }
    const tag = e.querySelector('.t-tag') as HTMLElement, st = f.hp <= 0 ? null : L.broken > 0 ? ['Rupture', 'arcane'] : L.open > 0 ? [`À découvert : ${L.open} coup${L.open > 1 ? 's' : ''}`, 'accent'] : L.ward > 0 ? ['Protection', 'guard'] : null;
    tag.classList.toggle('hide', !st); if (st) { tag.textContent = st[0]; tag.style.setProperty('--tc', `var(--ds-${st[1]})`); }
  }
  private heads2(s: Chain, ready: boolean, tgt: number, aiming: boolean): void {
    const put: Array<{ x: number; y: number; w: number }> = [];
    for (const e of s.E) {
      const h = this.over.get(`E${e.i}`)!, P = s.plans[e.i], up = e.hp > 0 && left(s, e).broken <= 0, aim = ready && aiming && s.E.length > 1 && tgt === e.i && e.hp > 0;
      const text = !up || !ready ? '' : P.charge ? 'au prochain' : P.s1 && P.s2 ? 'après 1 et 2' : P.s1 ? 'après ta 1re' : P.s2 ? 'après ta 2e' : P.stance === 'garde' ? 'en garde' : P.stance === 'esquive' ? 'esquive' : '', mvs = P.s2 ?? P.s1 ?? P.charge, big = !!mvs && MOVES[mvs].weight === 'lourd';
      h.classList.toggle('hide', !text && !aim); if (!text && !aim) continue;
      const sig = `${text}|${big}|${P.stance}`; if (h.dataset.s !== sig) { h.dataset.s = sig; h.innerHTML = `${mvs && text ? icon(big ? 'brk' : 'offensive') : ''}${P.stance === 'garde' || P.stance === 'esquive' ? icon(ST[P.stance].icon) : ''}<span>${text || 'cible'}</span>`; h.classList.toggle('soon', big); }
      h.classList.toggle('aim', aim); const at = this.head(`E${e.i}`), w = h.offsetWidth, x = Math.min(window.innerWidth - w / 2 - 8, Math.max(w / 2 + 8, at.x)); let y = Math.max(at.y - 6, 158 * this.scale);
      while (put.some((q) => Math.abs(q.x - x) < (q.w + w) / 2 + 4 && Math.abs(q.y - y) < 30 * this.scale)) y += 31 * this.scale;
      put.push({ x, y, w }); h.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
    }
  }

  // ---------------------------------------------------------------- the sequence
  private cell(cls: string, face: HTMLElement | string, name: string, sub: Array<[string, string]>, after = ''): HTMLElement {
    const d = el(`t-cell ${cls}`, '<span></span><b></b><small></small>'), sp = d.querySelector('span')!; if (typeof face === 'string') sp.innerHTML = face; else sp.append(face);
    d.querySelector('b')!.textContent = name; if (after) d.querySelector('b')!.insertAdjacentHTML('beforeend', after); const q = d.querySelector('small')!; sub.forEach(([c, t], i) => { if (i) q.append(' · '); const x = document.createElement('span'); if (c) x.className = c; x.textContent = t; q.append(x); }); return d;
  }
  private sequence(s: Chain | null, pair: readonly [Action | null, Action | null] | null, ready: boolean): void {
    if (!s) return;
    const sig = `${JSON.stringify(pair)}|${s.round}|${s.count}|${ready}|${!!this.first}|${s.front}`;
    if (sig !== this.seqSig) {
      this.seqSig = sig; const E = this.before(s, pair ?? [null, null]); this.seq.innerHTML = '';
      const later = s.plans.findIndex((q) => q.charge); this.seq.classList.toggle('next', later >= 0);
      for (const slot of [1, 2] as Slot[]) this.seq.append(this.mine2(s, slot, pair?.[slot - 1] ?? null, E, ready), this.theirs(s, slot, E, pair));
      if (later >= 0) { const e = s.E[later], k = seen(s, later, s.plans[later].charge!), gone = E.some((x) => x.type === 'state' && x.what === 'cut' && x.i === later) || E.some((x) => x.type === 'ko' && x.side === 'E' && x.i === later); this.seq.append(this.cell(`later${gone ? ' none' : ''}`, this.portrait(e.def.id, true), k.move ? nameOf(k.move) : 'Très gros coup', [gone ? ['g', 'effacé'] : ['m', 'ensuite']])); }
    }
    const L = [...this.seq.children] as HTMLElement[], now = !ready && this.now ? (this.now.slot - 1) * 2 + (this.now.side === 'E' ? 1 : 0) : ready ? (this.first ? 2 : 0) : -1;
    L.forEach((c, i) => { if (i > 3) return; c.classList.toggle('now', i === now); c.classList.toggle('past', !ready && i < now); });
  }
  private before(s: Chain, pair: readonly [Action | null, Action | null]): Told[] { return foresee(s, pair) as Told[]; }
  private mine2(s: Chain, slot: Slot, a: Action | null, E: Told[], ready: boolean): HTMLElement {
    const no = `<em>${slot}</em>`, L = E.filter((e) => e.slot === slot), waiting = ready && (slot === 1 ? !a : !a && !!this.first);
    if (!a) return this.cell(`p${waiting ? '' : ' none'}`, no, slot === 1 ? 'Ta 1re action' : 'Ta 2e action', [['m', slot === 2 && ready && !this.first ? 'à choisir ensuite' : ready ? 'à choisir' : '']]);
    const sub: Array<[string, string]> = [], name = a.k === 'coup' ? moveName(a.move) : a.k === 'garde' ? 'Garde' : a.k === 'esquive' ? 'Esquive' : a.k === 'relais' ? `${s.P[a.to].def.name} entre` : `${s.P[a.to].def.name} : ${moveName(s.P[a.to].def.call!)}`;
    if (L.some((e) => e.type === 'lost')) sub.push(['h', 'perdue : le gros coup t’arrête']);
    const B = L.filter((e) => e.type === 'blow' && e.side === 'P'), dmg = B.reduce((u, e) => u + (e.dmg as number), 0);
    if (B.length) {
      if (B.every((e) => e.res === 'esquive')) sub.push(['h', 'esquivé']);
      else { sub.push([B.some((e) => e.crit) ? 'g' : '', `−${dmg}`]); if (B.some((e) => e.res === 'garde')) sub.push(['s', 'gardé']); else if (B.some((e) => e.linked) && !B.some((e) => e.crit)) sub.push(['g', 'enchaîné']); }
    }
    for (const e of L) { if (e.type === 'ko' && e.side === 'E') sub.push(['g', 'K.O.']); else if (e.type === 'state' && e.side === 'E') { if (e.what === 'break') sub.push(['a', 'rupture']); else if (e.what === 'cut' && !L.some((x) => x.type === 'state' && x.what === 'break')) sub.push(['g', 'efface']); else if (e.what === 'open' && a.k !== 'garde' && a.k !== 'esquive' && e.slot === slot && B.length) sub.push(['g', 'ouvre']); } }
    const gain = B.reduce((u, e) => u + (e.gain as number), 0); if (gain) sub.push(['g', `+${gain} PA`]); if (B.some((e) => e.crit)) sub.push(['g', 'critique']);
    if (!sub.length) sub.push(['m', a.k === 'garde' ? 'reçoit le coup qui suit' : a.k === 'esquive' ? 'évite le coup qui suit' : a.k === 'relais' ? 'prend le relais' : 'protège deux échanges']);
    return this.cell('p set', a.k === 'relais' || a.k === 'appel' ? this.portrait(s.P[a.to].def.id) : no, name, sub);
  }
  private theirs(s: Chain, slot: Slot, E: Told[], pair: readonly [Action | null, Action | null] | null): HTMLElement {
    const key = slot === 1 ? 's1' : 's2', i = s.plans.findIndex((q, j) => q[key] && s.E[j].hp > 0); if (i < 0) return this.cell('none', icon('moon'), 'Rien', [['m', 'aucun coup']]);
    const k = seen(s, i, s.plans[i][key]!), b = E.find((e) => e.type === 'blow' && e.side === 'E' && e.i === i && e.slot === slot), sub: Array<[string, string]> = [], a = pair?.[slot - 1] ?? null, sure = k.guard !== null || !k.heavy;
    if (!b) sub.push(['g', 'effacé']);
    else if (b.res === 'parade') sub.push(['g', sure ? 'paré : il s’ouvre' : 'paré, sauf surprise']); else if (b.res === 'esquive') sub.push(['s', sure ? 'esquivé' : 'esquivé, sauf surprise']);
    else { sub.push(['h', k.dmg === null ? 'dégâts inconnus' : `−${b.dmg}`]); if (b.res === 'garde') sub.push(['s', 'gardé']); else if (a && (a.k === 'garde' || a.k === 'esquive')) sub.push(['h', a.k === 'garde' ? 'percée' : 'inévitable']); if (E.some((e) => e.type === 'ko' && e.side === 'P' && e.slot === slot)) sub.push(['h', 'K.O.']); else if (E.some((e) => e.type === 'state' && e.what === 'break' && e.side === 'P' && e.slot === slot)) sub.push(['a', 'ta rupture']); else if (slot === 1 && k.heavy && b.res === 'touche') sub.push(['h', 'coupe ta 2e']); }
    const cant = `${k.guard === false ? `<span class="no" title="Traverse la garde">${icon('defensive')}</span>` : ''}${k.dodge === false ? `<span class="no" title="Ne s’esquive pas">${icon('dodge')}</span>` : ''}`;
    return this.cell(b ? '' : 'none', this.portrait(s.E[i].def.id, true), k.move ? nameOf(k.move) : 'Gros coup', sub, cant);
  }
  private words(s: Chain, c: { ready: boolean; tgt: number }, a: Action | null, no: ReturnType<typeof refusal>): void {
    const sig = `${this.sig}|${JSON.stringify(a)}|${no}`; if (this.say.dataset.s === sig) return; this.say.dataset.s = sig; this.say.innerHTML = ''; if (!c.ready || !a) return;
    const put = (cls: string, text: string): void => { const b = document.createElement('span'); if (cls) b.className = cls; b.textContent = text; this.say.append(b); };
    const m = a.k === 'coup' ? MOVES[a.move] : a.k === 'appel' ? MOVES[s.P[a.to].def.call!] : null;
    put('n', a.k === 'relais' ? `${s.P[a.to].def.name} entre` : a.k === 'appel' ? `${s.P[a.to].def.name} : ${m!.name}` : a.k === 'garde' ? 'Garde' : a.k === 'esquive' ? 'Esquive' : m!.name);
    if (no) put('h', CHAIN_WHY[no]);
    if (m && isBlow(m) && s.E.length > 1 && !m.all) put('', `sur ${s.E[c.tgt].def.name}`);
    put('m', a.k === 'garde' ? 'Arrête un coup vif, pare un gros coup. Remplit ta jauge de rupture.' : a.k === 'esquive' ? 'Évite le coup et laisse l’adversaire à découvert pour 1 coup.' : a.k === 'relais' ? 'Après un coup qui touche : elle frappe aussitôt. Sinon : elle se garde.' : CMOVES[m!.id].what);
    const cost = m ? m.cost : a.k === 'garde' ? CHAIN.guardCost : a.k === 'esquive' ? CHAIN.dodgeCost : 0; if (cost) put('g', `${cost} PA${a.k === 'appel' ? ` ${of(s.P[a.to].def.name)}` : ''}`);
  }

  override told(e: Ev): void {
    const x = e as unknown as { type: string; at?: Slot; side: string; i: number; linked?: boolean };
    if (x.type === 'beat') { this.now = { slot: x.at!, side: x.side }; return; }
    if (x.type === 'lost') { this.pop(`P${x.i}`, 'word harm', 'Action perdue'); return; }
    if (e.type === 'state' && e.what === 'ward' && e.side === 'E') return;
    super.told(e); if (e.type === 'blow' && x.linked && e.res === 'touche' && !e.crit) this.pop(`${e.side === 'P' ? 'E' : 'P'}${e.tgt}`, 'word gold', 'Enchaîné');
  }
  private pop(key: string, cls: string, text: string): void { const d = el(`t-pop ${cls}`); d.append(text); this.heads.append(d); this.pops.push({ e: d, key, t: 0, n: this.pops.filter((p) => p.key === key && p.t < 0.45).length }); }
  private hints2(s: Chain): void {
    if (this.hintNow) return;
    const P = s.plans.filter((_, i) => s.E[i].hp > 0), big = P.some((q) => [q.s1, q.s2].some((m) => m && MOVES[m].weight === 'lourd')), any = (k: string): boolean => P.some((q) => q.stance === k);
    const say = (id: ChainHint, when: boolean): boolean => { if (!when || this.told2.has(id) || this.hintNow) return false; this.told2.add(id); this.hintNow = id as never; this.hint.textContent = CHAIN_HINTS[id]; this.hint.parentElement!.classList.add('hinted'); return true; };
    if (this.first) { void (say('second', true) || say('link', s.count > 1) || say('team', s.P.length > 1 && s.count > 2)); return; }
    void (say('start', true) || say('charge', P.some((q) => q.charge)) || say('heavy', big) || say('foeGuard', any('garde')) || say('foeDodge', any('esquive')) || say('open', s.E.some((e) => e.hp > 0 && left(s, e).open > 0)));
  }
  /** nothing can follow the first action (the fight is won by it): it leaves alone */
  static alone(s: Chain, a: Action): boolean { return !alive(after(s, a).E).length || !actions(s, a).length; }
}
