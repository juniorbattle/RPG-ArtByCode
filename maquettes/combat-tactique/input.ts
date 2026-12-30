import { BTN, Repeater, edges, navDir, ownPresses, padFamily, type Btn, type Dir, type PadFamily, type PadSnapshot } from '../../src/input/pad';
import { capOf } from '../../src/input/glyphs';
/** The mock-up's commands (journal Passe TM7), keyboard and pad: a shortcut only puts the choice forward, « confirm » plays it. Nothing repeats but the arrows. */
export type Cmd = 'confirm' | 'undo' | 'back' | 'pause' | 'guard' | 'dodge' | 'wait' | 'mate1' | 'mate2' | 'call1' | 'call2' | 'target' | 'target-' | `move${number}` | Dir;

const KEYS: Record<string, Cmd> = { Enter: 'confirm', ' ': 'confirm', Escape: 'pause', Backspace: 'undo', g: 'guard', e: 'dodge', t: 'wait', a: 'mate1', z: 'mate2', q: 'call1', s: 'call2', Tab: 'target', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const PAD: Partial<Record<Btn, Cmd>> = { [BTN.A]: 'confirm', [BTN.B]: 'guard', [BTN.X]: 'dodge', [BTN.Y]: 'wait', [BTN.LB]: 'mate1', [BTN.RB]: 'mate2', [BTN.LT]: 'target-', [BTN.RT]: 'target', [BTN.START]: 'pause' };
/** the second rules' pad: the round button takes the first action back */
const PAD2: Partial<Record<Btn, Cmd>> = { ...PAD, [BTN.B]: 'undo', [BTN.X]: 'guard', [BTN.Y]: 'dodge' };
const CAP2: Partial<Record<Cmd, Btn>> = { undo: BTN.B, guard: BTN.X, dodge: BTN.Y };
/** the cap a command shows: the key, or the pad's button */
const CAP: Partial<Record<Cmd, { key: string; btn: Btn }>> = {
  confirm: { key: 'Entrée', btn: BTN.A }, pause: { key: 'Échap', btn: BTN.START }, guard: { key: 'G', btn: BTN.B }, dodge: { key: 'E', btn: BTN.X }, wait: { key: 'T', btn: BTN.Y },
  mate1: { key: 'A', btn: BTN.LB }, mate2: { key: 'Z', btn: BTN.RB }, target: { key: 'Tab', btn: BTN.RT }, call1: { key: 'Q', btn: BTN.LS }, call2: { key: 'S', btn: BTN.RS }, back: { key: 'Échap', btn: BTN.B }, undo: { key: 'Retour', btn: BTN.B },
};
export class Input {
  pad: PadFamily | null = null;
  onCmd: (c: Cmd, from: 'key' | 'pad') => void = () => {};
  /** the device changed: the caps are drawn again */
  onDevice: () => void = () => {};
  /** the second rules' layout */
  chain = false;
  /** a menu is up: the pad's round button goes back */
  menu = false;
  private prev = new Map<number, boolean[]>(); private seen = new Map<number, { pad: number; at: number }>(); private dir: Dir | null = null; private rep = new Repeater();
  constructor() {
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const digit = /^Digit([1-9])$/.exec(e.code)?.[1], c: Cmd | undefined = digit ? `move${Number(digit)}` : KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!c) return;
      e.preventDefault();
      if (e.repeat && !['up', 'down', 'left', 'right'].includes(c)) return;
      this.device(null); this.onCmd(c === 'target' && e.shiftKey ? 'target-' : c, 'key');
    });
    window.addEventListener('pointerdown', () => this.device(null));
  }
  private device(p: PadFamily | null): void { if (this.pad === p) return; this.pad = p; this.onDevice(); }
  /** the buttons' state given up (a page that opens takes no press already held) */
  poll(dt: number, now = performance.now()): void {
    for (const p of navigator.getGamepads?.() ?? []) {
      if (!p?.connected) continue;
      const snap: PadSnapshot = { buttons: p.buttons.map((b) => b.pressed || b.value > 0.5), axes: [...p.axes] }, was = this.prev.get(p.index) ?? snap.buttons.map(() => false);
      const down = ownPresses(this.seen, p.index, edges(was, snap.buttons).down, now); this.prev.set(p.index, snap.buttons);
      const arrows: number[] = [BTN.UP, BTN.DOWN, BTN.LEFT, BTN.RIGHT];
      for (const b of down) { const c = arrows.includes(b) ? undefined : this.menu && b === BTN.B ? 'back' : (this.chain ? PAD2 : PAD)[b as Btn]; this.device(padFamily(p.id)); if (c) this.onCmd(c, 'pad'); }
      const d = navDir(snap, this.dir); this.dir = d;
      for (const s of this.rep.step(d, dt)) { this.device(padFamily(p.id)); this.onCmd(s.dir, 'pad'); }
      if (down.length || d) return;
    }
  }
  cap(c: Cmd): string {
    const k = CAP[c]; if (!k) return '';
    if (!this.pad) return c.startsWith('move') ? '' : `<kbd>${k.key}</kbd>`;
    if (c === 'call1' || c === 'call2') return '';
    const g = capOf(this.pad, (this.chain ? CAP2[c] : undefined) ?? k.btn); return `<kbd class="pad ${g.shape}" aria-label="${g.label}">${g.html}</kbd>`;
  }
}
