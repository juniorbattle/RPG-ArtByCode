// Leads for the fights against the townsfolk (journal Passe HB1): how often Ren beats the people who fight themselves (src/narrative/npcFighters.ts) under candidate
// data, changed in memory only (nothing in src/ reads this tool). Three ways of playing Ren: `rien` by hand with no press (no skill, no reaction), `plan` his skills by
// the default plan without a reaction, `tard` the plan and the late reactions of the race's player (src/combat/hands.ts). Mornings of the planner's games.
//   node tools/npc-lab.mjs [--games=6] [--duels=8] [--only=aujourd’hui|sans les techniques] [--charge=v_dagger:4,...] [--per=1]
import { load } from '../tests/load.mjs';
const G = await load('/src/simulation/index.ts'), LAB = await load('/src/tournament/lab.ts'), AM = await load('/src/combat/autoMatch.ts'), A = await load('/src/combat/auto.ts');
const D = await load('/src/combat/autoData.ts'), NF = await load('/src/narrative/npcFighters.ts'), H = await load('/src/combat/hands.ts');
const opt = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const GAMES = +opt('games', 6), DUELS = +opt('duels', 8), DAYS = [1, 4, 7, 9];
const who = Object.keys(NF.NPC_FIGHTERS);
const mornings = [];
for (let seed = 1; seed <= GAMES; seed++) {
  let st = G.makeV2(G.newGame(seed, 'Ren')); const m = {};
  while (!st.over && st.day <= 9) {
    if (st.slot === 'morning' && DAYS.includes(st.day) && !m[st.day]) m[st.day] = structuredClone(st);
    const r = G.advance(st, LAB.POLICIES.planner.choose(st)); st = r.ok ? r.state : G.advance(st, { type: 'wait' }).state;
  }
  mornings.push({ seed, m });
}
// --charge=v_dagger:3.4,... a blow's charge for this run; --per=1 each townsperson's own share of wins on day 1
for (const [id, c] of (opt('charge', '') || '').split(',').filter(Boolean).map((x) => x.split(':'))) for (const k in D.AUTO_TOWN_KITS) for (const x of D.AUTO_TOWN_KITS[k].skills) if (x.id === id) x.charge = +c;
const PER = opt('per', null);
const F0 = structuredClone(NF.NPC_FIGHTERS), K0 = structuredClone(D.AUTO_TOWN_KITS);
const restore = () => { for (const k of who) Object.assign(NF.NPC_FIGHTERS[k], structuredClone(F0[k])); for (const k in K0) Object.assign(D.AUTO_TOWN_KITS[k], structuredClone(K0[k])); };
const sheet = (hp, dmg) => () => { for (const k of who) { NF.NPC_FIGHTERS[k].hp = F0[k].hp * hp; NF.NPC_FIGHTERS[k].damage = F0[k].damage * dmg; } };
// the kits of before the townsfolk had a blow of their weapon's (journal Passe HB2), and the blows' charge scaled (their power follows their charge)
const bare = () => { for (const k in K0) D.AUTO_TOWN_KITS[k].skills = K0[k].skills.filter((x) => x.ward); };
const slow = (c) => () => { for (const k in K0) D.AUTO_TOWN_KITS[k].skills = K0[k].skills.map((x) => (x.ward ? x : { ...x, charge: x.charge * c })); };
const react = () => { for (const k in K0) D.AUTO_TOWN_KITS[k].style.react = { guard: 0.35 }; };
const all = (...f) => () => f.forEach((x) => x());
const HANDS = { rien: { hand: true }, plan: {}, tard: { hand: false, react: 'late' } };
const noGear = (s) => { const c = structuredClone(s); if (c.v2.gear) c.v2.gear = { ...c.v2.gear, weapon: null, armour: null, acc: [null, null], tier: 0 }; c.player.items = c.player.items.filter((i) => i !== 'tempered-blade' && i !== 'whetstone'); return c; };
const VARIANTS = {
  'aujourd’hui': {},
  'sans les techniques': { data: bare },
  'techniques à 0,85 de charge': { data: slow(0.85) },
  'techniques à 1,15 de charge': { data: slow(1.15) },
  'techniques à 1,3 de charge': { data: slow(1.3) },
  'santé et coups x1,3 sans technique': { data: all(bare, sheet(1.3, 1.3)) },
  'ils gardent et parent (PA)': { data: react },
  'Ren sans équipement': { state: noGear },
};
const only = opt('only', null)?.split('|');
console.log(`${GAMES} parties x ${DUELS} duels x ${who.length} habitants ; case : % de victoires de Ren / santé qui lui reste quand il gagne / durée`);
console.log('variante'.padEnd(42), 'main'.padEnd(5), DAYS.map((d) => `jour ${d}`.padEnd(20)).join(''));
for (const [name, v] of Object.entries(VARIANTS)) {
  if (only && !only.includes(name)) continue;
  restore(); v.data?.();
  for (const [hn, h] of Object.entries(HANDS)) {
    const cells = [], worst = [];
    for (const d of DAYS) {
      let n = 0, won = 0, left = 0, secs = 0; const per = {};
      for (const { seed, m } of mornings) {
        if (!m[d]) continue;
        const base = v.state ? v.state(m[d]) : structuredClone(m[d]);
        for (const id of who) for (let k = 0; k < DUELS; k++) {
          const b = AM.autoFightersFor(base, id, d <= 5 ? 0 : d <= 8 ? 1 : 2, 0);
          if (h.hand) b.ren.hand = true;
          const r = A.autoDuel(b.ren, b.foe, (seed * 7919 + k * 104729 + d * 31 + id.length) >>> 0, h.react ? { reactPolicy: H.labReactPolicy(h.react) } : {});
          const w = A.autoWinner(r) === 0; n++; won += w; secs += r.t; if (w) left += r.hp[0] / r.maxHp[0]; const p = (per[id] ??= [0, 0]); p[0] += w; p[1]++;
        }
      }
      if (PER && d === 1 && hn !== 'rien') console.log(`  ${hn} jour 1 : ` + Object.entries(per).map(([id, [w, t]]) => `${id}(${NF.NPC_FIGHTERS[id].look.weapon}) ${(100 * w / t).toFixed(0)}`).join(', '));
      cells.push(`${(100 * won / n).toFixed(0).padStart(3)}% ${(100 * left / Math.max(1, won)).toFixed(0).padStart(2)}% ${(secs / n / 60).toFixed(1)}m`.padEnd(20));
      const low = Object.entries(per).map(([id, [w, t]]) => [id, w / t]).sort((a, b) => a[1] - b[1]); worst.push(`j${d} ${low[0][0]} ${(100 * low[0][1]).toFixed(0)}%`);
    }
    console.log(name.padEnd(42), hn.padEnd(5), cells.join(''), ' | le plus dur :', worst.join(', '));
  }
}
