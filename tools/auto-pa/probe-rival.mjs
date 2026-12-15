// a probe: what a rival does under the PA (its skills by id and price, its light hits a minute, its speed); RIVAL=vessa DAY=6 node tools/auto-pa/probe-rival.mjs
const { setPA, unsetPA, DEF, figures } = await import('./bench.mjs');
const LAB = await import('../auto-lab.mjs');
const { AD, AU, range } = LAB;
const rival = process.env.RIVAL, day = +(process.env.DAY ?? 6);
for (const [name, cfg] of [['aujourd’hui', null], ['banc', { rivals: 'table', hand: 'ontime', lightSec: 1.25, crit: { perViv: 0.015, m: 2.5 } }]]) {
  setPA(cfg); const cnt = {}; let mins = 0, lights = 0, earned = 0, n = 0, viv = 0;
  LAB.duelsOf({ day, seeds: range('1..30'), foes: [rival], log: true, each: (r) => { n++; const min = r.t / 60; mins += min; lights += r.n[1].lights; earned += r.pa?.[1].earned ?? 0;
    for (const e of r.log) if (e.who === rival && e.ev === 'charge') cnt[e.act] = (cnt[e.act] ?? 0) + 1; } });
  const B = AD.autoFoe(rival, AD.autoRaceSheet(rival, day >= 10 ? 2 : day >= 6 ? 1 : 0, 0, { preparation: 80 }), { stage: day >= 10 ? 2 : day >= 6 ? 1 : 0 });
  console.log(name.padEnd(12), 'viv', B.viv, 'light charge', (B.light.charge * AU.AUTO_RULES.lightCharge * 10 / B.viv).toFixed(2), 's', '| lights/min', (lights / mins).toFixed(1), 'PA gagnés/min', (earned / mins).toFixed(1), '|', Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / mins).toFixed(1)}`).join('  '));
  unsetPA();
}
console.log('prix :', AD.autoFoe(rival, AD.autoRaceSheet(rival, 1, 0), { stage: 1 }).skills.map((s) => `${s.id}(${AD.skillRank(s.id)}/${AD.AUTO_ROLES[s.id]?.gap})`).join(' '));
await LAB.server.close();
