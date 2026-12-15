// The bench of the consolidated combat (briefs/combat-atb-pa.md § 14.5, lot L0): the game's own duel (src/combat/auto.ts) with the PA economy, the reactions and the
// critical hit laid over it by a laboratory transform. Nothing in src/ reads this file and src/ is not edited: the transform rewrites the module as the Vite loader
// reads it. Every change is guarded by `P = globalThis.__PA`; with `__PA` unset the duel is the game's own, event for event (tools/auto-pa/bench.mjs identity).
//
// What the transform adds (the spec's sections in brackets):
//  - PA (§ 4): +1 PA to the striker for each hit of a light attack that lands (neither guarded, dodged, parried nor missed), a cap, a start; a skill costs its price,
//    checked when it is chosen and PAID WHEN IT LEAVES (§ 4.3); a skill has no uses, no gap, no breath; the heavy blow is gone (§ 8.2).
//  - reactions (§ 5, § 3 bis): a fighter that decides to react presses at a time before the impact of a charged blow; the press pays, cancels what its fighter was doing,
//    holds until the impact; a guard pressed in the last `parryWin` s is a parry (the charge is cut, the striker open 6 s); a dodge dodges; the next light attack is
//    quicker (the riposte); a reaction replaces the draw of the background (« le fond », § 5.5) for that blow.
//  - the critical hit (§ 4.4): a draw per light hit that lands; × the multiplier, two blows on the gauge; a K.O. by one is told 'heavy' (the wound's rule, U-50).
//  - the chain (§ 17.3, his note on BN-3): the number of hits of a light attack is not the weapon's but drawn from the fighter's Speed, the same for everyone (one hit, then a chance of a second, then of a third);
//  - the simple attack (§ 4.2 ter): its charge in seconds at Speed 10 (`lightSec`), its weight and its gauge scaled so that it is worth the same a second.
//  - the skills that read pauses and uses (§ 7.6): sap slows the target's skills, rally brings haste and a free next skill, allin reads « the last PA », chain « a skill of 2 or 3 PA ».
// The decisions of a hand (what to react to, when to press) and of a rival (a rate) are the harness's (`P.decide`), keyed draws only: the duel stays a pure function.
export const paPlugin = {
  name: 'pa-bench', enforce: 'pre',
  transform(code, id) {
    if (!id.replace(/\\/g, '/').endsWith('/src/combat/auto.ts')) return null;
    code = code.replace(/\r\n/g, '\n');
    const swap = (from, to) => { const n = code.split(from).length - 1; if (n !== 1) throw new Error(`pa-plugin: ${n} occurrences of «${from.slice(0, 70)}»`); code = code.replace(from, () => to); };

    // --- the duel's prologue: the lab's switch, the fighters prepared
    swap("  const R = o.rules ?? AUTO_RULES, s0 = seed >>> 0 || 1, log: AutoEvent[] | null = o.log ? [] : null;",
      "  const R = o.rules ?? AUTO_RULES, s0 = seed >>> 0 || 1, log: AutoEvent[] | null = o.log ? [] : null;\n  const P: any = (globalThis as any).__PA ?? null;\n  if (P) { A = P.prepare(A, R); B = P.prepare(B, R); }");
    swap("hp, maxHp: hp, g: 0, gT: 0,",
      "...(P ? { pa: P.start, pas: { earned: 0, lost: 0, spent: 0, tcap: 0, tzero: 0, last: 0, under: 0, rx: { guard: 0, dodge: 0, parry: 0, refused: 0, cancel: 0, hold: 0 }, crit: 0, critKo: 0, critDmg: 0, lightHit: 0 }, rxq: [], rxOn: null, riposte: false, free: false, sapUntil: 0, skillPrice: 0 } : {}), hp, maxHp: hp, g: 0, gT: 0,");

    // --- a skill's use: the PA instead of the uses, the gap and the breath; the heavy blow is gone
    swap("const usable = (f: AutoSide, a: AutoAction): boolean => { if (a.regen) refill(f, a);",
      "const usable = (f: AutoSide, a: AutoAction): boolean => { if (P) { if (a.kind === 'heavy') return false; if (a.kind === 'skill') return (f as any).pa >= ((f as any).free ? 0 : P.price(a)); return true; } if (a.regen) refill(f, a);");
    swap("R.flurry.k : 1);", "R.flurry.k : 1) * (P && a.kind === 'skill' && ((f as any).sapUntil ?? 0) > t ? P.sapK : 1);");
    swap("    if (a.kind === 'skill') f.used[a.id] = (f.used[a.id] ?? 0) + 1;", "    if (!P && a.kind === 'skill') f.used[a.id] = (f.used[a.id] ?? 0) + 1;");
    swap("    if (a.kind === 'skill' && a.regen) {", "    if (!P && a.kind === 'skill' && a.regen) {");
    swap("    if (a.cooldown) f.cd[a.id] = t + a.cooldown * (f.gfx.cd ?? 1);", "    if (a.cooldown && !(P && a.kind === 'skill')) f.cd[a.id] = t + a.cooldown * (f.gfx.cd ?? 1);");
    swap("    if (a.kind === 'skill' && a.breath && a.uses && f.used[a.id] >= a.uses) {", "    if (!P && a.kind === 'skill' && a.breath && a.uses && f.used[a.id] >= a.uses) {");
    // the riposte (§ 5.4): the next light attack after a reaction charges at half; the reaction scheduled when a blow starts its charge
    swap("    f.act = a; f.at = t + ch; f.n.acts++;",
      "    if (P && a.kind === 'light' && (f as any).riposte) { ch *= P.riposteK; (f as any).riposte = false; }\n    f.act = a; f.at = t + ch; f.n.acts++;\n    if (P) schedReact(f, a);");

    // --- the PA helpers and the reactions, declared once inside the duel (after the `start` function's helpers: before `function start`)
    swap("  function start(f: AutoSide, a: AutoAction): void {", `  // ---- the bench: PA, reactions
  const paSet = (f: any, v: number): void => { const s = f.pas, dt = t - s.last; if (dt > 0) { if (f.pa >= P.cap - 1e-9) s.tcap += dt; if (f.pa <= 1e-9) s.tzero += dt; } s.last = t; f.pa = v; };
  const paGain = (f: any): void => { f.pas.earned++; if (f.pa >= P.cap - 1e-9) { f.pas.lost++; paSet(f, f.pa); } else paSet(f, f.pa + 1); };
  const paPay = (f: any, a: AutoAction): void => { const c = f.free ? 0 : P.price(a); f.free = false; if (f.pa + 1e-9 < c) { f.pas.under++; paSet(f, 0); return; } f.pas.spent += c; paSet(f, f.pa - c); };
  /** a blow starts its charge: its defender may decide to react (a hand's model or a rival's rate), one press at a time per blow */
  function schedReact(f: AutoSide, a: AutoAction): void {
    if (a.kind !== 'skill' || !isBlow(a)) return;
    const g: any = other(f);
    const est = (a.power ?? 0) * (a.hits ? a.hits.reduce((x, y) => x + y, 0) : 1) * hitFactor(atkOf(f), defOf(g)) * f.form / g.maxHp;
    const d = P.decide({ def: g, atk: f, a, est, t, impact: f.at, pa: g.pa, charging: g.act && g.act.kind === 'skill' ? g.at : 0, draw: (n: number) => autoDraw(s0, g.i, (f as any).n.acts, n, 11) });
    if (d) g.rxq.push({ t: Math.max(t + 1e-6, f.at - d.lead), how: d.how, act: a, impact: f.at, force: !!d.force });
  }
  /** a press: validated against the duel as it is now (the blow still on the timeline, the defender able), paid, its own action cancelled, held until the impact */
  function pressReact(f: any): void {
    const e = f.rxq.shift(), atk: any = other(f), a = e.act;
    if (!e || atk.act !== a || Math.abs(atk.at - e.impact) > 1e-6) return;
    if (f.broken || f.openUntil > t || (f.frozenUntil ?? 0) > t) { f.pas.rx.refused++; return; }
    if (e.how === 'dodge' && (a.undodge || (f.hobbleUntil ?? 0) > t)) return;
    if (e.how === 'guard' && ((f.crackUntil ?? 0) > t || a.pierce)) return;
    const cost = e.how === 'dodge' ? P.dodgePrice : P.guardPrice;
    if (f.pa + 1e-9 < cost) { f.pas.rx.refused++; return; }
    // a skill of its own that leaves before the blow: the press waits for it; one that leaves after: only a forced press cancels it
    if (f.act && f.act.kind === 'skill') { if (f.at <= atk.at - 0.05 && !f.combo) { f.rxq.unshift({ ...e, t: f.at + 0.01 }); return; } if (!e.force) return; }
    paSet(f, f.pa - cost); f.pas.spent += cost;
    if (f.act || f.combo) { f.pas.rx.cancel++; }
    f.act = null; f.combo = null; f.pending = true; f.at = atk.at + 1e-6;
    const parry = e.how === 'guard' && atk.at - t <= P.parryWin + 1e-9 && !a.unparry && !a.pierce;
    f.rxOn = { how: e.how, parry, atk, act: a };
    f.pas.rx.hold += atk.at - t;
    log && put({ t: T(), who: f.x.id, ev: 'react', act: a.id, how: e.how, parry: parry ? 1 : 0, at: +atk.at.toFixed(2) } as any);
  }
  function start(f: AutoSide, a: AutoAction): void {`);

    // --- an action leaves: the price is paid, the blow meets the reaction held against it
    swap("    const a = f.act!; f.act = null;\n    settle(f); settle(other(f));",
      "    const a = f.act!; f.act = null;\n    settle(f); settle(other(f));\n    if (P && a.kind === 'skill') paPay(f, a);");
    swap("    // the clash (BL1-8): the opponent's blow leaves within w s of this one",
      `    if (P) {
      const g1: any = other(f), rx = g1.rxOn;
      (f as any).rxNow = null;
      if (rx && rx.atk === f && rx.act === a) {
        g1.rxOn = null; g1.riposte = true; g1.defAt = t;
        if (rx.parry) {
          f.openUntil = Math.max(f.openUntil, t + R.parry.open); g1.n.parried++; g1.n.opened++; g1.pas.rx.parry++;
          log && put({ t: T(), who: g1.x.id, ev: 'parry', act: a.id });
          return false;
        }
        (g1.pas.rx as any)[rx.how]++; (f as any).rxNow = rx.how;
      }
    }
    // the clash (BL1-8): the opponent's blow leaves within w s of this one`);
    swap("    f.combo = { a, hits: a.hits ?? [1], i: 0, k: f.n.acts, load };", "    f.combo = { a, hits: P && P.chain && a.kind === 'light' ? (a.hits ?? [1]).slice(0, P.chainN(f, (n: number) => autoDraw(s0, f.i, f.n.acts, n, 13))) : (a.hits ?? [1]), i: 0, k: f.n.acts, load, ...(P ? { rx: (f as any).rxNow ?? null } : {}) } as any;");

    // --- a hit: the reaction replaces the background's draws; the background's variant; the critical hit; the PA of a light hit that lands
    swap("    const evading = !!g.ward?.evade && g.ward.until > t;",
      "    const evading = !!g.ward?.evade && g.ward.until > t;\n    const rxHow = P ? (c as any).rx ?? null : null, bgK = P ? P.bg(a, rxHow) : 1;");
    swap("    if (!g.broken && (!exposed || evading) && !open) {",
      "    if (P && rxHow) { if (rxHow === 'dodge' && !a.undodge) res = 'dodged'; else if (rxHow === 'guard' && !a.pierce && !lastPierce && (g.crackUntil ?? 0) <= t) res = 'guarded'; }\n    else if (bgK > 0 && !g.broken && (!exposed || evading) && !open) {");
    swap("autoDraw(s0, f.i, c.k, c.i, DRAW.dodge) < R.react.dodge * ratio(", "autoDraw(s0, f.i, c.k, c.i, DRAW.dodge) < R.react.dodge * bgK * ratio(");
    swap("autoDraw(s0, f.i, c.k, c.i, DRAW.guard) < Math.min(R.react.cap, R.react.guard * ratio(", "autoDraw(s0, f.i, c.k, c.i, DRAW.guard) < Math.min(R.react.cap, R.react.guard * bgK * ratio(");
    swap("    // the most one action takes (CO-5)",
      "    let crit = false;\n    if (P && a.kind === 'light' && res === 'hit') { const cp = P.critP(f); if (cp > 0 && autoDraw(s0, f.i, c.k, c.i, 9) < cp) { crit = true; k *= P.critM; (c as any).crit = true; } }\n    // the most one action takes (CO-5)");
    swap("    g.hp = Math.max(0, g.hp - dmg); f.n.dmg += dmg;", "    if (P && a.kind === 'light' && res === 'hit') { (f as any).pas.lightHit++; if (crit) { (f as any).pas.crit++; (f as any).pas.critDmg += dmg; } paGain(f); }\n    g.hp = Math.max(0, g.hp - dmg); f.n.dmg += dmg;");
    swap("    if (a.kind === 'skill') { f.skillAt = t; f.skillRole = a.role; }", "    if (a.kind === 'skill') { f.skillAt = t; f.skillRole = a.role; if (P) (f as any).skillPrice = P.price(a); }");
    swap("hit: c.i, ...(o.trace ?", "hit: c.i, ...(crit ? { crit: 1 } : {}), ...(o.trace ?");
    swap("    if (g.hp <= 0) { over = true; winner = f === F[0] ? 0 : 1; finisher = a.kind; return; }",
      "    if (g.hp <= 0) { over = true; winner = f === F[0] ? 0 : 1; finisher = P && crit ? 'heavy' : a.kind; if (P && crit) (f as any).pas.critKo++; return; }");
    swap("(f.gfx.gauge ?? 1) * (wh ? wh.gauge : 1));", "(f.gfx.gauge ?? 1) * (wh ? wh.gauge : 1) * (crit ? 2 : 1));");

    // --- the riposte stance (§ 17.11, his note on PQ-4: a longer stance that parries every attack, the simple ones first; bench only, nothing in src/)
    //     postureLight: the stance parries the first hit of a light attack too; postureOpenLight: what such a parry opens (s); postureMax: the stance ends after that many parries;
    //     postureDur: its length in seconds on the bar; postureAlways: the plan casts it as soon as it is ready and affordable
    swap("    if (wardOn && g.ward!.parry && a.kind !== 'light' && c.i === 1 && !a.unparry) {\n      f.openUntil = Math.max(f.openUntil, t + R.parry.open); c.i = c.hits.length; g.n.parried++; g.n.opened++; g.defAt = t;",
      "    if (wardOn && g.ward!.parry && (a.kind !== 'light' || (P && P.postureLight)) && c.i === 1 && !a.unparry) {\n      f.openUntil = Math.max(f.openUntil, t + (P && a.kind === 'light' && P.postureOpenLight != null ? P.postureOpenLight : R.parry.open)); c.i = c.hits.length; g.n.parried++; g.n.opened++; g.defAt = t;\n      if (P && P.postureMax) { (g.ward as any).n = ((g.ward as any).n ?? 0) + 1; if ((g.ward as any).n >= P.postureMax) g.ward = null; }");
    swap("    if (a.ward) { f.ward = { until: t + a.ward.dur, dmg:", "    if (a.ward) { f.ward = { until: t + (P && P.postureDur != null && a.role === 'parry' ? P.postureDur : a.ward.dur), dmg:");
    swap("    case 'parry': return condHolds('incoming', v, x, s);", "    case 'parry': return (globalThis as any).__PA?.postureAlways ? true : condHolds('incoming', v, x, s);");

    // --- the skills that read pauses and uses (§ 7.6)
    swap("else if (a.role === 'rally') { for (const s of", "else if (a.role === 'rally' && P) { (f as any).free = true; f.hasteUntil = Math.max(f.hasteUntil, t + R.rally.haste); }\n      else if (a.role === 'rally') { for (const s of");
    swap("      for (const s of [...g.x.skills, g.x.heavy]) g.cd[s.id] = Math.max(g.cd[s.id] ?? 0, t + R.sap.delay);",
      "      if (P) (g as any).sapUntil = t + R.sap.delay; else for (const s of [...g.x.skills, g.x.heavy]) g.cd[s.id] = Math.max(g.cd[s.id] ?? 0, t + R.sap.delay);");
    swap("  const dry = f.x.skills.some(", "  const dry = (globalThis as any).__PA ? (f as any).pa - (globalThis as any).__PA.priceOfId(f, id) <= 0 : f.x.skills.some(");
    swap("skillAt: f.skillAt, skillRole: f.skillRole, dry,", "skillAt: f.skillAt, skillRole: f.skillRole, skillPrice: (f as any).skillPrice, dry,");
    swap("!!x.skillRole && AUTO_BIG_ROLES.includes(x.skillRole);", "(globalThis as any).__PA ? ((x as any).skillPrice ?? 0) >= 2 : !!x.skillRole && AUTO_BIG_ROLES.includes(x.skillRole);");
    swap("  if (!v.usable(x.heavy)) return false;", "  if ((globalThis as any).__PA || !v.usable(x.heavy)) return false;");

    // --- the main loop: a press is an event; the result carries the PA's counts
    swap("    // a poison's or a burn's tick comes before an action at the same time",
      `    if (P) {
      let rf: any = null, rt = Infinity;
      for (const f of F as any[]) { const e = f.rxq[0]; if (e && e.t < rt - 1e-12) { rt = e.t; rf = f; } }
      if (rf && rt <= nt + 1e-12) { t = rt; if (t > R.maxT) break; pressReact(rf); if (over) break; continue; }
    }
    // a poison's or a burn's tick comes before an action at the same time`);
    swap("  return { winner, finisher, t: T(), hp:", "  if (P) for (const f of F as any[]) paSet(f, f.pa);\n  return { winner, finisher, t: T(), ...(P ? { pa: [(F[0] as any).pas, (F[1] as any).pas] } : {}), hp:");
    return code;
  },
};
