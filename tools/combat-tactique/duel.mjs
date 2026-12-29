import { fight, play, POL, thinker, R } from './modele.mjs'; R.parry = 0.6;
for (const kv of (process.env.SET ?? '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); R[k] = +v; }
const N = +process.argv[2], H = +process.argv[3], D = +process.argv[4], who = process.argv[5].split(','); const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const w of who) { let L = `${(process.env.SET ?? '').padEnd(22)} ${w.padEnd(9)}`; const all = {}; let fe = 0, tot = 0;
  for (const foe of ['bretteur', 'brute', 'mur']) { const rs = []; for (let i = 1; i <= N; i++) { const s = fight(['ren'], [foe], i, { foeHp: H, foeDmg: D }), r = play(s, POL[w] ?? thinker({ n: 8, horizon: 11 })); fe += s.feints ?? 0; tot++; rs.push(r); for (const [k, v] of Object.entries(r.acts)) all[k] = (all[k] ?? 0) + v; }
    L += ` | ${foe} ${Math.round(100 * rs.filter((r) => r.win).length / N)} % ${med(rs.map((r) => r.n))} ch ${Math.round(med(rs.map((r) => r.t)))} s`; }
  const T = Object.values(all).reduce((a, b) => a + b, 0); console.log(L + ` | feintes ${(fe / tot).toFixed(1)} | ` + Object.entries(all).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(100 * v / T)}`).join(' ')); }
