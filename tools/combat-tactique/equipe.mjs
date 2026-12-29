import { fight, play, POL, thinker, threats, R } from './modele.mjs';
R.parry = 0.6; for (const kv of (process.env.SET ?? '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); R[k] = +v; } const only = process.env.ONLY;
const [N, what] = [+process.argv[2] || 30, process.argv[3]];
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)], pc = (x) => Math.round(100 * x);
const FMT = {
  '1c2': [['ren'], ['bretteur', 'mur'], 0.5, 1.0], '2c2': [['ren', 'bouclier'], ['bretteur', 'brute'], 0.75, 1.2],
  '3c3': [['ren', 'bouclier', 'masse'], ['bretteur', 'brute', 'mur'], 0.75, 1.45],
};
const [h, f] = FMT[what], foeHp = +(process.argv[4] ?? FMT[what][2]), foeDmg = +(process.argv[5] ?? FMT[what][3]);
const modes = h.length > 1 ? [['relais + appel', {}], ['relais seul', { call: false }], ['appel seul', { relay: false }], ['ni l’un ni l’autre', { relay: false, call: false }]] : [['seul', {}]];
for (const [mode, fl] of modes) for (const who of ['lecteur', 'reflechi']) { if (only && mode !== only) continue;
  if (who === 'lecteur' && mode !== modes[modes.length - 1][0]) continue;
  const rs = [], all = {}; let ann = 0, annN = 0, annMax = 0;
  const O = +(process.env.OFF ?? 0); for (let i = 1 + O; i <= N + O; i++) { const s = Object.assign(fight(h, f, i, { foeHp, foeDmg }), fl); const th = who === 'lecteur' ? POL.lecteur : thinker({ n: 8, horizon: 12 });
    const r = play(s, (st, o) => { const k = threats(st).length; ann += k; annN++; annMax = Math.max(annMax, k); return th(st, o); }); rs.push(r); for (const [k, v] of Object.entries(r.acts)) all[k] = (all[k] ?? 0) + v; }
  const T = Object.values(all).reduce((a, b) => a + b, 0);
  console.log(`${what} ${mode.padEnd(19)} ${who.padEnd(9)} ${pc(rs.filter((r) => r.win).length / N)} % ; ${med(rs.map((r) => r.n))} choix, ${Math.round(med(rs.map((r) => r.t)))} s ; PV restants ${pc(med(rs.map((r) => r.hp)))} % ; annonces en vue ${(ann / annN).toFixed(1)} (max ${annMax}) ; ` + Object.entries(all).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pc(v / T)}`).join(', '));
}
