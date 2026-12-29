// A small model of the proposed fight: one shared line of time, the clock held at each of the player's choices, nothing automatic. Illustrative numbers, not the game's.
export const R = { parry: 0.7, parryOpen: 4, dodgeOpen: 1.5, broken: 6, brokenDmg: 1.4, openDmg: 1.25, gauge: 100, decay: 1.2, paMax: 4, paStart: 1, guardCost: 1, dodgeCost: 2, parryPa: 0, guardG: 1.1, skill: 1.7, guardCut: 0.6, relayCd: 3, bench: 6, relay: 0.6, react: true, wait: 0, feint: 0, tagIn: 0, teamSlow: 1.7 };
export const A = { // the player's actions
  attaque: { prep: 2.0, dmg: 12, g: 9, cost: 0, gain: 1 },
  elan: { prep: 3.7, dmg: 30, g: 22, cost: 0, gain: 2 }, // the attack carried on: more for the time, exposed longer
  breche: { prep: 2.6, dmg: 12, g: 12, cost: 2, open: 4 },
  contretemps: { prep: 1.5, dmg: 9, g: 8, cost: 2, push: 2.2 },
  tourbillon: { prep: 4.0, dmg: 28, g: 34, cost: 3, breaker: 1 },
  ultime: { prep: 4.6, dmg: 62, g: 18, cost: 4, exploit: 1.5 },
};
export const F = { // the opponents' actions
  coup: { prep: 2.3, dmg: 15, g: 9, cost: 0, gain: 1 },
  fente: { prep: 3.3, dmg: 34, g: 16, cost: 2, pierce: 1 },            // goes through a guard: dodge it
  taille: { prep: 5.2, dmg: 58, g: 34, cost: 3, undodge: 1, breaker: 1 }, // cannot be dodged: guard it, or be faster
  revers: { prep: 3.8, dmg: 40, g: 20, cost: 2 },                      // guard or dodge
};
export const FOES = {
  bretteur: { hp: 560, w: { coup: 5, fente: 4, revers: 2 }, guard: 0.35, dmg: 1 },
  brute: { hp: 680, w: { coup: 4, taille: 5, revers: 2 }, guard: 0.15, dmg: 1 },
  mur: { hp: 600, w: { coup: 5, revers: 3, taille: 1 }, guard: 0.7, dmg: 0.9 },
};
export const HEROES = {
  ren: { hp: 330, dmg: 1, g: 1, cut: 0.6, kit: ['attaque', 'elan', 'breche', 'contretemps', 'tourbillon', 'ultime'] },
  bouclier: { hp: 380, dmg: 0.75, g: 0.9, cut: 0.82, kit: ['attaque', 'elan', 'breche', 'tourbillon'] },
  masse: { hp: 280, dmg: 0.9, g: 1.6, cut: 0.5, kit: ['attaque', 'elan', 'contretemps', 'tourbillon'] },
};
const rnd = (s) => { s.r = (Math.imul(s.r, 1664525) + 1013904223) >>> 0; let x = s.r; x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
const mk = (id, d, k = 1) => ({ id, d, hp: d.hp * k, max: d.hp * k, g: 0, gt: 0, pa: R.paStart, act: null, at: 0, open: 0, broken: 0, hold: null, rel: 0, bt: 0 });
export function fight(heroes, foes, seed, { foeHp = 1, foeDmg = 1, slow } = {}) {
  const s = { t: 0, r: (seed * 2654435761) >>> 0 || 1, P: heroes.map((h) => mk(h, HEROES[h])), E: foes.map((f) => mk(f, FOES[f], foeHp)), front: 0, over: 0, ev: null, dec: 0, slow: slow ?? (foes.length > 1 ? R.teamSlow : 1), fd: foeDmg };
  s.E.forEach((e, i) => { e.at = 0.4 + 1.1 * i + rnd(s) * 0.5; }); return s;
}
const cl = (s) => ({ ...s, P: s.P.map((f) => ({ ...f, act: f.act && { ...f.act }, hold: f.hold && { ...f.hold } })), E: s.E.map((f) => ({ ...f, act: f.act && { ...f.act }, hold: f.hold && { ...f.hold } })) });
const cool = (f, t) => { f.g = Math.max(0, f.g - (t - f.gt) * R.decay); f.gt = t; };
const me = (s) => s.P[s.front], alive = (l) => l.filter((f) => f.hp > 0);
/** the blows announced against the one in front, the soonest first */
export const threats = (s) => s.E.filter((e) => e.hp > 0 && e.act && e.act.blow).sort((a, b) => a.act.land - b.act.land);
function strike(s, a, f, g, foeSide) { // f strikes g with a
  cool(g, s.t); const d = foeSide ? F[a] : A[a]; let dmg = d.dmg * (!foeSide && d.cost ? R.skill : 1) * (foeSide ? f.d.dmg * s.fd : f.d.dmg), gg = d.g * (foeSide ? 1 : f.d.g), full = true;
  const down = g.broken > s.t, open = g.open > s.t;
  if (g.hold && !down) {
    if (g.hold.k === 'esquive' && !d.undodge) { f.open = s.t + R.dodgeOpen; f.at = s.t + 0.8; g.hold = null; g.at = s.t + 0.05; return; }
    if (g.hold.k === 'garde' && !d.pierce) {
      full = false;
      if (d.cost && s.t - g.hold.since <= R.parry && !d.unparry) { if (d.cost) { f.open = s.t + R.parryOpen; f.at = s.t + 1.6; } g.pa = Math.min(R.paMax, g.pa + R.parryPa); g.hold = null; g.at = s.t + 0.05; s.parries = (s.parries ?? 0) + 1; return; }
      const cut = (g.d.cut ?? 0.6) * (d.breaker ? 0.75 : 1); dmg *= 1 - cut; gg *= R.guardG;
    }
  }
  if (down) dmg *= R.brokenDmg; else if (open) dmg *= R.openDmg;
  if ((down || open) && d.exploit) dmg *= d.exploit;
  g.hp -= dmg; if (!down) g.g += gg;
  if (d.gain && full) f.pa = Math.min(R.paMax, f.pa + d.gain);
  if (full && d.open) g.open = Math.max(g.open, s.t + d.open);
  if (full && d.push) { if (g.act) g.act.land += d.push; else g.at += d.push * 0.6; }
  if (g.hold) { g.hold = null; g.at = s.t + 0.05; }
  if (g.hp <= 0) { g.act = null; return; }
  if (!down && g.g >= R.gauge) { g.g = 0; g.broken = s.t + R.broken; g.act = null; g.hold = null; g.at = g.broken; s.breaks = (s.breaks ?? 0) + 1; }
}
function foeChoose(s, e) { // the opponent's hand: guard a blow it sees coming by its style, else a move by its weights
  const p = me(s), inc = p.act && p.act.tgt === s.E.indexOf(e) && A[p.act.k].prep > 2.2 && p.act.land > s.t;
  if (inc && p.act.land - s.t < 3 && rnd(s) < e.d.guard) { e.hold = { k: 'garde', since: s.t - 1 }; e.at = p.act.land + 0.1; e.act = null; if (R.feint) s.reacted = true; return; }
  const l = Object.entries(e.d.w).filter(([k]) => F[k].cost <= e.pa); let x = rnd(s) * l.reduce((u, [, w]) => u + w, 0), k = l[0][0]; for (const [n, w] of l) { x -= w; if (x <= 0) { k = n; break; } }
  let land = s.t + F[k].prep * s.slow; // two big blows never land together (the announced line stays readable)
  for (const o of s.E) if (o !== e && o.act && Math.abs(o.act.land - land) < 0.7) land = o.act.land + 0.7;
  e.hold = null; e.act = { k, start: s.t, land, blow: true }; s.newT = e; if (p.waits) { p.waits = 0; p.at = s.t; }
}
/** play on to the player's next choice: 'main' (the hand is theirs) or 'menace' (a blow announced that would land before their own) */
export function advance(s) {
  for (let i = 0; i < 4000; i++) {
    if (!alive(s.E).length) { s.over = 1; return s; }
    if (me(s).hp <= 0) { const n = s.P.findIndex((f) => f.hp > 0); if (n < 0) { s.over = -1; return s; } s.front = n; const f = s.P[n]; f.at = s.t + 0.8; f.act = null; f.hold = null; }
    if (s.t > 600) { s.over = -1; return s; }
    const p = me(s); let bt = Infinity, who = null, kind = '';
    const see = (f, side) => { const T = f.act ? f.act.land : f.hold && side === 'P' ? Infinity : f.at; if (T < bt - 1e-9) { bt = T; who = f; kind = side; } };
    see(p, 'P'); for (const a of s.P) if (a !== p && a.hp > 0 && a.act) see(a, 'P'); for (const e of s.E) if (e.hp > 0) see(e, 'E');
    if (!who) { p.hold = null; p.at = s.t; continue; }
    s.t = Math.max(s.t, bt);
    for (const f of s.P) if (f !== p && f.hp > 0 && !f.act) while (s.t - f.bt >= R.bench) { f.bt += R.bench; f.pa = Math.min(R.paMax, f.pa + 1); }
    if (kind === 'P') {
      if (who.act) { const { k, tgt } = who.act; who.act = null; const g = s.E[tgt].hp > 0 ? s.E[tgt] : alive(s.E)[0]; who.pa -= A[k].cost; strike(s, k, who, g, false); who.at = s.t + 0.05; if (who === p) s.hitAt = s.t; if (who !== p) who.bt = s.t; continue; }
      s.ev = 'main'; return s;
    }
    if (who.act) { const k = who.act.k; who.act = null; who.pa -= F[k].cost; strike(s, k, who, me(s), true); if (who.at < s.t + 0.3) who.at = s.t + 0.3; continue; }
    who.broken = who.broken > s.t ? who.broken : 0; foeChoose(s, who);
    if (R.react && s.newT && who.act && p.act && p.broken <= s.t && who.act.land < p.act.land - 1e-6) { s.newT = null; s.ev = 'menace'; return s; }
    s.newT = null;
    if (s.reacted) { s.reacted = null; if (p.act && p.broken <= s.t) { s.ev = 'reaction'; return s; } }
  }
  s.over = -1; return s;
}
export function options(s) {
  const p = me(s), T = threats(s), o = [], foes = s.E.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
  if (s.ev !== 'main') o.push({ k: 'continuer' });
  if (s.ev !== 'menace') for (const k of p.d.kit) if (A[k].cost + (s.ev === 'reaction' ? R.feintCost ?? 0 : 0) <= p.pa) for (const i of foes) o.push({ k, tgt: i });
  if (R.wait && s.ev === 'main' && !T.length) o.push({ k: 'attendre' });
  if (R.tagIn && s.relay !== false && s.ev === 'main' && s.t - (s.hitAt ?? -9) < 0.2 && s.t >= (s.rcd ?? 0)) s.P.forEach((f, i) => { if (i !== s.front && f.hp > 0 && !f.act) for (const k of f.d.kit) if (A[k].cost <= f.pa) for (const t of foes) o.push({ k: 'enchaine', to: i, a: k, tgt: t }); });
  if (T.length) { if (p.pa >= R.guardCost) o.push({ k: 'garde' }); if (p.pa >= R.dodgeCost) o.push({ k: 'esquive' }); }
  if (s.relay !== false && s.t >= (s.rcd ?? 0)) s.P.forEach((f, i) => { if (i !== s.front && f.hp > 0 && !f.act) o.push({ k: 'relais', to: i }); });
  if (s.call !== false && s.ev === 'main') s.P.forEach((f, i) => { if (i !== s.front && f.hp > 0 && !f.act) for (const k of f.d.kit) if (A[k].cost > 0 && A[k].cost <= f.pa) for (const t of foes) o.push({ k: 'appel', to: i, a: k, tgt: t }); });
  return o;
}
export function apply(s, o) {
  const p = me(s); s.ev0 = s.ev; s.ev = null;
  if (o.k === 'continuer') return s;
  p.waits = 0; if (s.ev0 === 'reaction' && A[o.k]) { s.feints = (s.feints ?? 0) + 1; p.pa -= R.feintCost ?? 0; }
  if (o.k === 'attendre') { p.at = s.t + 2.5; p.waits = 1; return s; }
  if (o.k === 'enchaine') { p.act = null; p.hold = null; p.bt = s.t; s.front = o.to; const n = me(s); n.hold = null; n.act = { k: o.a, start: s.t, land: s.t + A[o.a].prep * R.tagIn, tgt: o.tgt }; s.rcd = s.t + R.relayCd; return s; }
  if (o.k === 'garde' || o.k === 'esquive') { p.act = null; p.pa -= o.k === 'garde' ? R.guardCost : R.dodgeCost; p.hold = { k: o.k, since: s.t }; return s; }
  if (o.k === 'relais') { p.act = null; p.hold = null; p.bt = s.t; s.front = o.to; const n = me(s); n.act = null; const T = threats(s); s.rcd = s.t + R.relayCd; if (T.length && T[0].act.land - s.t < 1.6) n.hold = { k: 'garde', since: s.t - 1 }; else { n.hold = null; n.at = s.t + R.relay; } return s; }
  if (o.k === 'appel') { const f = s.P[o.to]; f.act = { k: o.a, land: s.t + A[o.a].prep + 0.5, tgt: o.tgt }; f.bt = s.t; p.at = s.t; s.called = (s.called ?? 0) + 1; return s; }
  if (!A[o.k]) throw new Error(JSON.stringify([o, s.ev, options(s).map((x) => x.k)]));
  p.act = { k: o.k, start: s.t, land: s.t + A[o.k].prep, tgt: o.tgt }; return s;
}
const weakest = (s) => { let b = -1, v = 1e9; s.E.forEach((e, i) => { if (e.hp > 0 && e.hp < v) { v = e.hp; b = i; } }); return b; };
export const POL = {
  hasard: (s, o) => o[Math.floor(rnd(s) * o.length)],
  martele: (s, o) => o.find((x) => x.k === 'attaque') ?? o.find((x) => x.k === 'continuer') ?? o[0],
  tortue: (s, o) => o.find((x) => x.k === 'garde') ?? o.find((x) => x.k === 'attaque') ?? o[0],
  competences: (s, o) => { const w = weakest(s); for (const k of ['continuer', 'ultime', 'tourbillon', 'attaque']) { const x = o.find((y) => y.k === k && (y.tgt === undefined || y.tgt === w)); if (x) return x; } return o[0]; },
  // reads the announced blow and answers it with the plain rule, one step ahead only
  contre: (s, o) => o.find((x) => x.k === 'attendre') ?? POL.lecteur(s, o),
  lecteur: (s, o) => {
    if (s.ev === 'reaction') return o[0];
    const p = me(s), T = threats(s)[0], w = weakest(s), pick = (k) => o.find((y) => y.k === k && (y.tgt === undefined || y.tgt === w));
    const big = pick('ultime') ?? pick('tourbillon'), e = s.E[w], fast = pick('contretemps');
    if (T) { const left = T.act.land - s.t, d = F[T.act.k], serious = d.dmg > 20;
      if (left > A.attaque.prep + 0.1 && s.ev === 'main') { if (big && left > A[big.k].prep) return big; return (left > A.elan.prep + 0.1 ? pick('elan') : pick('attaque')) ?? o[0]; }
      if (!serious && s.ev === 'menace') return pick('continuer');
      if (d.pierce) return pick('esquive') ?? fast ?? pick('garde') ?? o[0];
      if (serious || p.hp < 90) return pick('garde') ?? o[0]; }
    if (s.ev !== 'main') return pick('continuer');
    if (big && (e.broken > s.t || e.open > s.t || !T)) return big;
    return pick('elan') ?? pick('attaque') ?? o[0];
  },
};
const value = (s) => { if (s.over) return s.over > 0 ? 1.4 : -1.4; const h = (l) => l.reduce((u, f) => u + Math.max(0, f.hp), 0) / l.reduce((u, f) => u + f.max, 0); const kills = s.E.filter((e) => e.hp <= 0).length / s.E.length; return h(s.P) - h(s.E) * 1.1 + 0.25 * kills + 0.02 * me(s).pa + 0.0006 * s.E.reduce((u, e) => u + e.g, 0) - 0.0008 * me(s).g; };
/** the one who thinks: each option tried against several possible futures. `blind`: does not know which blows go through a guard or cannot be dodged, nor the rival's habits */
export const thinker = ({ n = 10, horizon = 11, blind = false, close = null } = {}) => (s, o) => {
  if (o.length === 1) return o[0];
  let L = o; if (L.length > 14) { const w = weakest(s); L = o.filter((x) => x.tgt === undefined || x.tgt === w || x.k === 'attaque' || s.E[x.tgt].act?.k === 'taille'); }
  const keep = blind && { f: { ...F.fente }, t: { ...F.taille } };
  if (blind) { delete F.fente.pierce; delete F.taille.undodge; F.fente.dmg = F.taille.dmg = F.revers.dmg; }
  const v = L.map((x) => { let u = 0; for (let i = 0; i < n; i++) { const c = cl(s); c.r = ((s.r ^ (i * 7919 + 13)) * 2654435761) >>> 0 || 1; if (blind) c.E = c.E.map((e) => ({ ...e, d: { ...e.d, guard: 0.35, w: { coup: 5, revers: 2, fente: 2, taille: 2 } } })); apply(c, x); advance(c); const T = s.t + horizon; while (!c.over && c.t < T) { apply(c, POL.lecteur(c, options(c))); advance(c); } u += value(c); } return u / n; });
  if (blind) { Object.assign(F.fente, keep.f); Object.assign(F.taille, keep.t); }
  let b = 0; v.forEach((x, i) => { if (x > v[b]) b = i; });
  if (close) { const kinds = {}; L.forEach((x, i) => { const k = x.k === 'appel' ? 'appel' : x.k; kinds[k] = Math.max(kinds[k] ?? -9, v[i]); }); const r = Object.values(kinds).sort((x, y) => y - x); close.push(r.length > 1 ? r[0] - r[1] : 1); }
  return L[b];
};
export function play(s, pol, log) {
  advance(s); const acts = {}; let n = 0;
  while (!s.over) { const o = options(s), x = pol(s, o); acts[x.k] = (acts[x.k] ?? 0) + 1; n++; if (log) log.push({ t: +s.t.toFixed(2), ev: s.ev, x, hp: s.P.map((f) => Math.round(f.hp)), e: s.E.map((f) => [Math.round(f.hp), Math.round(f.g), f.act?.k, f.act && +(f.act.land - s.t).toFixed(1)]) }); apply(s, x); advance(s); if (n > 900) break; }
  return { win: s.over > 0, t: s.t, n, acts, breaks: s.breaks ?? 0, parries: s.parries ?? 0, called: s.called ?? 0, hp: s.P.reduce((u, f) => u + Math.max(0, f.hp), 0) / s.P.reduce((u, f) => u + f.max, 0) };
}
