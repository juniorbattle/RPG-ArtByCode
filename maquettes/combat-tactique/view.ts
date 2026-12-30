import { MOVES } from './data';
import { RULES, alive, front, gaugeOf, isBlow, type Ev, type Fighter, type State, type Told } from './rules';
import type { Pose, Stage } from './stage';
import { moveName } from './texts';

/** What the page shows between two stops (journal Passe TM7): the rules have already played to the next stop; their events are told here on the fight's own clock, a little faster
 *  than the line's seconds, slowed where a blow lands, held a moment on each impact. `shown` is the fight as it stands at that clock: the HUD and the stage read nothing else. */
/** the line's seconds a second of the screen plays: at rest, far from anything, and just before a blow */
const PACE = { base: 2.1, far: 3.4, near: 1.5 };
/** a run-up starts this long before its blow (s of the line) */
export const RUN = 0.5;
/** the moment left to see an impact (s of the screen) */
const HOLD = { blow: 0.26, crit: 0.4, break: 0.55, ko: 0.9, sign: 0.12, switch: 0.3 };

export class Playback {
  shown: State; clock = 0; hold = 0;
  private queue: Told[] = []; private ahead = new Set<string>(); private cined = new Set<string>();
  /** what a told event asks of the HUD (numbers, words) */
  onTold: (e: Ev) => void = () => {};
  constructor(readonly live: State, private stage: Stage, private words: { name(f: Fighter): string; skip(): string }) { this.shown = { ...live, P: live.P.map((f) => ({ ...f })), E: live.E.map((f) => ({ ...f })), trace: null, log: null }; live.trace = []; }

  /** takes what the rules just told */
  take(): void { this.queue.push(...this.live.trace!); this.live.trace = []; }
  get idle(): boolean { return !this.queue.length && this.hold <= 0 && !this.stage.playing(); }
  private unit = (side: string, i: number): string => `${side}${i}`;

  /** the next blow told, for its run-up */
  private nextOf(side: string, i: number): (Ev & { type: 'blow' }) | null { return (this.queue.find((q) => q.type === 'blow' && q.side === side && q.i === i) as (Ev & { type: 'blow' }) | undefined) ?? null; }

  update(dt: number): void {
    if (this.stage.playing()) { this.poses(); return; }
    if (this.hold > 0) this.hold -= dt;
    else if (this.queue.length) {
      const next = this.queue.find((q) => q.t > this.clock + 1e-9)?.t ?? this.live.t, blow = this.queue.find((q) => q.type === 'blow' && q.t >= this.clock - 1e-9);
      const left = next - this.clock, near = blow ? blow.t - this.clock : 9;
      let to = this.clock + dt * (near < RUN ? PACE.near : left > 1.1 ? PACE.far : PACE.base);
      // an ultimate that will land in full: the cinematic takes over where its run-up would start
      const cine = this.cinema(to);
      if (cine) { this.clock = Math.max(this.clock, cine.at); this.playCinema(cine.e); this.poses(); return; }
      while (this.queue.length && this.queue[0].t <= to + 1e-9) {
        const q = this.queue.shift()!;
        this.clock = Math.max(this.clock, q.t);
        if (q.type === 'snap') this.shown = q.s; else { this.tell(q); if (this.hold > 0) { to = this.clock; this.drainSnap(); break; } }
      }
      this.clock = this.queue.length ? Math.max(this.clock, to) : Math.max(this.clock, Math.min(to, this.live.t));
    } else if (this.clock < this.live.t) this.clock = Math.min(this.live.t, this.clock + dt * PACE.base);
    this.leads(); this.poses();
  }
  /** after a held event, the events of the same instant follow at once, then the fight as it stands */
  private drainSnap(): void {
    while (this.queue.length && this.queue[0].t <= this.clock + 1e-9) { const q = this.queue.shift()!; if (q.type === 'snap') { this.shown = q.s; if (!this.queue.length || this.queue[0].t > this.clock + 1e-9) break; } else this.tell(q); }
  }

  /** the blows whose drawing announces them (the recipe's lead) */
  private leads(): void {
    for (const q of this.queue) {
      if (q.type !== 'blow') continue;
      if (q.t - this.clock > 0.6) break;
      const lead = this.stage.leadOf(q.move), key = `${q.side}${q.i}@${q.t.toFixed(4)}>${q.tgt}`;
      if (lead > 0 && q.res === 'touche' && q.t - this.clock <= lead * PACE.near && !this.ahead.has(key) && !this.cined.has(key)) { this.ahead.add(key); this.stage.ahead(this.unit(q.side, q.i), this.unit(q.side === 'P' ? 'E' : 'P', q.tgt), q.move); }
    }
  }

  private cinema(to: number): { at: number; e: Ev & { type: 'blow' } } | null {
    for (const q of this.queue) {
      if (q.type !== 'blow') continue;
      if (q.t - RUN > to) return null;
      const key = `${q.side}${q.i}@${q.t.toFixed(4)}>${q.tgt}`;
      if (MOVES[q.move].rank === 'ultime' && q.res === 'touche' && !this.cined.has(key)) {
        // another blow lands during its run-up: that one first
        if (this.queue.some((o) => o.type === 'blow' && o.t < q.t - 1e-9)) return null;
        return { at: q.t - RUN, e: q };
      }
    }
    return null;
  }
  private playCinema(e: Ev & { type: 'blow' }): void {
    const from = this.unit(e.side, e.i), to = this.unit(e.side === 'P' ? 'E' : 'P', e.tgt), key = `${from}@${e.t.toFixed(4)}>${e.tgt}`, f = e.side === 'P' ? this.shown.P[e.i] : this.shown.E[e.i];
    this.cined.add(key);
    const ko = this.queue.some((q) => q.type === 'ko' && Math.abs(q.t - e.t) < 1e-9 && q.side !== e.side && q.i === e.tgt);
    this.stage.cinematic(from, to, e.move, e.dmg, { name: moveName(e.move), fighter: this.words.name(f), place: e.crit ? 'Critique' : '', crit: e.crit, ko, skip: this.words.skip() }, () => {
      this.clock = e.t;
      while (this.queue.length && this.queue[0].t <= e.t + 1e-9) { const q = this.queue.shift()!; if (q.type === 'snap') this.shown = q.s; else this.tell(q, q === e); }
      this.hold = Math.max(this.hold, 0.25);
    });
  }

  private tell(e: Ev, shown = false): void {
    const S = this.stage;
    if (e.type === 'prepare') { S.sign(this.unit(e.side, e.i), 'prepare', e.move); if (e.call) S.callIn(this.unit('P', e.i), true, this.bench()); if (e.side === 'E' && isBlow(MOVES[e.move]) && MOVES[e.move].weight === 'lourd') S.onSound({ type: 'sequenceStart', who: 'marek' }); }
    else if (e.type === 'blow') {
      const other = e.side === 'P' ? 'E' : 'P', ko = this.queue.some((q) => q.type === 'ko' && Math.abs(q.t - e.t) < 1e-9 && q.side === other && q.i === e.tgt), key = `${e.side}${e.i}@${e.t.toFixed(4)}>${e.tgt}`;
      const b = { from: this.unit(e.side, e.i), to: this.unit(other, e.tgt), move: e.move, res: e.res, crit: e.crit, ko: ko && !shown, last: this.queue.some((q) => q.type === 'end') };
      if (!shown) S.blow(b, this.ahead.has(key));
      this.hold = Math.max(this.hold, ko ? HOLD.ko : e.crit || e.res === 'parade' ? HOLD.crit : HOLD.blow);
    } else if (e.type === 'state') {
      const key = this.unit(e.side, e.i);
      if (e.what === 'break') { S.sign(key, 'break'); this.hold = Math.max(this.hold, HOLD.break); }
      else if (e.what === 'ward') { const act = (e.side === 'P' ? this.shown.P[e.i] : this.shown.E[e.i]).act; S.sign(key, 'ward', act?.move ?? (e as { move?: string }).move ?? 'm_hide', e.until, e.t); this.hold = Math.max(this.hold, HOLD.sign); }
      else if (e.what === 'cut' || e.what === 'daze') { S.sign(key, e.what); this.hold = Math.max(this.hold, HOLD.sign); }
    } else if (e.type === 'switch') { S.seats(e.to, this.live.P.map((f) => f.i).filter((i) => i !== e.to)); S.sign(this.unit('P', e.to), 'enter'); this.hold = Math.max(this.hold, HOLD.switch); }
    this.onTold(e);
  }
  bench(): number[] { return this.shown.P.map((f) => f.i).filter((i) => i !== this.shown.front); }

  /** each fighter's pose at this clock */
  private poses(): void {
    const s = this.shown, t = this.clock, over = this.live.over && !this.queue.length ? this.live.over : 0;
    for (const f of [...s.P, ...s.E]) {
      const u = this.stage.units.get(this.unit(f.side, f.i)); if (!u) continue;
      const lead = f.side === 'P' && f.i === s.front, resting = f.side === 'P' && !lead;
      let p: Pose = { k: 'stand' };
      if (f.hp <= 0) p = { k: 'down' };
      else if (over && (over > 0) === (f.side === 'P')) p = { k: 'win' };
      else if (f.broken > t + 1e-9) p = { k: 'broken' };
      else if (f.act) {
        const e = this.nextOf(f.side, f.i), cine = e && this.cined.has(`${f.side}${f.i}@${e.t.toFixed(4)}>${e.tgt}`), run = isBlow(MOVES[f.act.move]) ? Math.max(0, Math.min(1, 1 - (f.act.land - t) / RUN)) : 0;
        const many = MOVES[f.act.move].all ? alive(s.E)[0]?.i ?? 0 : f.act.tgt;
        p = { k: 'prepare', move: f.act.move, run: cine ? 0 : run, tgt: f.side === 'P' ? this.unit('E', s.E[many]?.hp > 0 ? many : alive(s.E)[0]?.i ?? 0) : this.unit('P', s.front) };
      } else if (f.hold) p = { k: f.hold.k === 'garde' ? 'guard' : 'dodge' };
      u.pose = p;
      if (f.hp > 0) u.downAt = -1; else if (u.downAt < 0) u.downAt = this.stage.time - 2;
      u.dimTo = f.hp <= 0 ? 0.55 : resting && !f.act ? 0.5 : 1;
      if (resting && u.homeX === undefined) u.homeX = u.x;
      // a call over: the ally goes back to the reserve
      if (resting && !f.act && this.called.has(f.i)) { this.called.delete(f.i); if (f.hp > 0) this.stage.callIn(u.key, false, this.bench()); }
      if (resting && f.act) this.called.add(f.i);
      if (u.ward && (f.ward <= t || f.hp <= 0)) { u.ward = u.ward.end === null ? { ...u.ward, end: t } : t - u.ward.end > 0.5 ? null : u.ward; }
    }
  }
  private called = new Set<number>();
  gauge(f: Fighter): number { return Math.min(1, gaugeOf(this.shown, f, Math.max(this.clock, f.gaugeAt)) / RULES.gauge); }
  frontUnit(): string { return this.unit('P', front(this.shown).i); }
}
