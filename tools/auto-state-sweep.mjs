// The harmful states' durations and chances measured on the game's own duel (the operator's remarks of 21/12/2026, journal Passe CC15, the sheet briefs/fiche-simplification.html; Node only,
// tools/auto-lab.mjs as a library, nothing in src/ reads it).
//   node tools/auto-state-sweep.mjs [--seeds=1..16] [--days=4,6,10] [--durs=15,20,30] [--factors=0.15,0.25,0.35,0.5,0.7,1] [--only=poison,bleed,...] [--spells=0|1] [--json=f]
//       weapons: for each state, Ren (the reference of each day, the start kit) wearing the weapon of its family (viper-blade, serrated-cutlass, ember-sword, mirror-blade, hex-falchion,
//       torpor-rapier) against the seven rivals; the state's base length set to each of --durs, its weapon's chance AND its rival's own weapon's chance (Vessa's bleeding, Tobin's blinding,
//       Cassius's poison, Marek's burn) multiplied by each of --factors; the first row of a state is today's game. Each row: the share of the duel the state weighs on the opponent
//       (« cov », the union of the `afflict` lines' intervals), Ren's wins, the poses a duel, the duel's length, the wins by day. Every length written in AUTO_RULES.states is global, so
//       the rivals' signatures (Iron Fall, Smite, the Northern Cleave, the Golden Riposte, which carry a multiple of it) follow it.
//       spells: the three spells (Blinding Powder, Hex, Numbing Touch) in the start kit's support place at their own length and at each of --durs, against the same kit with its own
//       support (the control row); their chance is 100 % (their strength is their number), the length is the only knob here
// Quick bench: 16 seeds, not AC-12's test (tools/auto-catalogue.mjs is the one that decides a catalogue's price); it says where a state's presence goes, not what a piece is worth.
import fs from 'node:fs';
process.argv.splice(2, 0, 'lib');
const LAB = await import('./auto-lab.mjs');
const { AU, AD, range, duelsOf, server } = LAB;
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const list = (s) => String(s).split(',').filter(Boolean);
const RIV = ['vessa', 'tobin', 'cassius', 'orla', 'ilse', 'marek', 'rhosk'];
const W = { poison: 'viper-blade', bleed: 'serrated-cutlass', burn: 'ember-sword', blind: 'mirror-blade', curse: 'hex-falchion', paralysis: 'torpor-rapier' };
const RIVSTATE = { poison: 'cassius', bleed: 'vessa', burn: 'marek', blind: 'tobin' };
const SPELLS = { q_dust: 'blind', q_hex: 'curse', q_palsy: 'paralysis' };
const S = AU.AUTO_RULES.states;
const seeds = range(arg('seeds', '1..16')), DAYS = list(arg('days', '4,6,10')).map(Number), DURS = list(arg('durs', '15,20,30')).map(Number), FACTORS = list(arg('factors', '0.15,0.25,0.35,0.5,0.7,1')).map(Number);
const only = list(arg('only', Object.keys(W).join(',')));
const base0 = Object.fromEntries(Object.keys(W).map((k) => [k, S[k].dur]));
const wch0 = Object.fromEntries(Object.entries(W).map(([k, w]) => [k, AD.AUTO_GEAR_FX[w].inflict.chance]));
const rch0 = Object.fromEntries(Object.entries(RIVSTATE).map(([k, r]) => [k, AD.AUTO_STYLES[r].inflict.chance]));

/** the length of time the intervals cover inside [0, T] */
const union = (iv, T) => { iv.sort((a, b) => a[0] - b[0]); let tot = 0, cur = null; for (const [a, b0] of iv) { const b = Math.min(b0, T); if (a >= T) continue; if (!cur || a > cur[1]) { if (cur) tot += cur[1] - cur[0]; cur = [a, b]; } else cur[1] = Math.max(cur[1], b); } if (cur) tot += cur[1] - cur[0]; return tot; };
function run(state, weapon, loadout) {
  let cov = 0, T = 0, win = 0, n = 0, apps = 0; const byDay = {};
  for (const day of DAYS) {
    let w = 0, m = 0;
    duelsOf({ day, weapon, loadout, seeds, foes: RIV, log: true, each: (r) => {
      n++; m++; if (AU.autoWinner(r) === 0) { win++; w++; }
      const iv = []; for (const e of r.log ?? []) if (e.ev === 'afflict' && e.state === state && !RIV.includes(e.who)) { iv.push([e.t, e.t + e.len]); apps++; }
      cov += union(iv, r.t); T += r.t;
    } });
    byDay[day] = +(100 * w / m).toFixed(0);
  }
  return { cov: +(100 * cov / T).toFixed(1), win: +(100 * win / n).toFixed(1), apps: +(apps / n).toFixed(1), secs: +(T / n).toFixed(0), byDay };
}
const line = (x) => `${(x.state ?? x.id).padEnd(10)} ${String(x.D).padStart(5)} s ${x.f != null ? `x${String(x.f).padEnd(4)}` : '     '} présent ${String(x.cov).padStart(5)} %  Ren ${String(x.win).padStart(5)} %  ${String(x.apps).padStart(5)} poses  ${String(x.secs).padStart(4)} s  ${JSON.stringify(x.byDay)}`;

const res = { weapons: [], spells: [] };
for (const state of only.filter((k) => W[k])) {
  const weapon = W[state];
  const set = (D, f) => { S[state].dur = D; AD.AUTO_GEAR_FX[weapon].inflict.chance = wch0[state] * f; if (RIVSTATE[state]) AD.AUTO_STYLES[RIVSTATE[state]].inflict.chance = rch0[state] * f; };
  set(base0[state], 1); const t = { state, D: base0[state], f: 1, ...run(state, weapon) }; res.weapons.push(t); console.log(line(t));
  for (const D of DURS) for (const f of FACTORS) { set(D, f); const x = { state, D, f, ...run(state, weapon) }; res.weapons.push(x); console.log(line(x)); }
  set(base0[state], 1);
}
if (arg('spells', '1') !== '0') {
  const ctl = { id: 'control', D: 0, ...run('none', undefined, ['t1', 't4', 'd1', 's1']) }; res.spells.push(ctl); console.log(line(ctl));
  for (const [id, state] of Object.entries(SPELLS)) {
    const mul0 = AD.AUTO_SKILL_STATES[id].dur;
    for (const D of [+(S[state].dur * mul0).toFixed(1), ...DURS]) {
      AD.AUTO_SKILL_STATES[id].dur = D / S[state].dur;
      const x = { id, state, D, ...run(state, undefined, ['t1', 't4', 'd1', id]) }; res.spells.push(x); console.log(line(x));
    }
    AD.AUTO_SKILL_STATES[id].dur = mul0;
  }
}
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(res, null, 1));
await server.close();
process.exit(0);
