import { icon, type IconName } from '../../src/ui/design/icons';
import { PAD_CSS } from '../../src/input/glyphs';
import { MOVES } from './data';
import { RULES, alive, front, isBlow, known, movesOf, preview, refusal, relayEffect, threats, type Choice, type Ev, type Fighter, type Preview, type State } from './rules';
import type { Playback } from './view';
import type { Cmd, Input } from './input';
import { HINTS, HOW, HOW_LONG, HOW_SHORT, CALL_WORD, WHY, WHY_SHORT, moveName, num, of, rankName, secs, type HintId } from './texts';

/** The mock-up's interface (journal Passe TM7), in the game's own style (« HD-2D Ennobli »: src/ui/design): the cards at the top, the shared line of time above the commands at
 *  the foot. Its line has one row a fighter: the opponents', then the player's; the same second is the same column for all, so that what lands first is what stands on the left. */
const CSS = `
#tac{--fs:calc(16px*var(--u,1));position:fixed;inset:0;z-index:20;pointer-events:none;font:400 var(--fs)/1.25 var(--ds-text);color:var(--ds-ivory);font-variant-numeric:tabular-nums}
#tac *{box-sizing:border-box}
#tac button{font:inherit;color:inherit;cursor:pointer}
#tac kbd,.ci-skip kbd{flex:none;display:inline-block;min-width:1.75em;padding:0 .42em;font:600 1em/1.55em var(--ds-text);text-align:center;color:var(--ds-ivory);background:linear-gradient(to bottom,color-mix(in srgb,var(--ds-ivory) 16%,var(--ds-ink)),var(--ds-ink));border:1px solid var(--ds-muted);border-radius:4px;box-shadow:0 2px 0 color-mix(in srgb,var(--ds-muted) 36%,var(--ds-ink))}
#tac .hide{display:none!important}
.t-play{transition:opacity .25s}.t-play.off{opacity:0}
/* the cards */
.t-top{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;gap:1em;padding:calc(12px*var(--u)) calc(22px*var(--u)) 3em;background:linear-gradient(to bottom,color-mix(in srgb,var(--ds-ink) 62%,transparent),transparent)}
.t-side{display:flex;gap:.6em;align-items:flex-start}.t-side.r{justify-content:flex-end}
.t-card{position:relative;display:grid;grid-template-columns:auto 1fr;column-gap:.6em;align-items:center;width:21em;padding:.45em .7em .5em .5em;background:var(--ds-plate);border:1px solid var(--ds-rim);border-radius:4px;box-shadow:var(--ds-liser);transition:opacity .25s,border-color .2s}
.t-card.small{width:10.4em}.t-side.team .t-card:not(.small){width:15.5em}.t-side.r.many .t-card{width:11.4em}
.t-card.dead{opacity:.45}.t-card.aim{border-color:var(--ds-harm)}
.t-medal{display:grid;place-items:center;width:3.6em;height:3.6em;border-radius:50%;border:2px solid var(--side);background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--side) 34%,transparent),var(--ds-ink) 78%);overflow:hidden}
.t-card.small .t-medal,.many .t-medal{width:2.7em;height:2.7em}
.t-medal canvas,.t-lab canvas,.t-tile canvas{display:block;width:88%;height:88%;image-rendering:pixelated}
.t-side.l,.t-row.me{--side:var(--ds-accent)}.t-side.r,.t-row.foe{--side:var(--ds-harm-fill)}
.t-nm{display:flex;align-items:baseline;gap:.5em;font:400 1.18em/1.1 var(--ds-title);white-space:nowrap}.t-nm em{margin-left:auto;font:600 .85em/1 var(--ds-text);font-style:normal}
.t-card.small .t-nm{font-size:1.05em}
.t-hp{position:relative;height:.62em;margin-top:.32em;background:var(--ds-trough);border:1px solid var(--ds-rim)}.t-hp i,.t-hp u{position:absolute;inset:0 auto 0 0;display:block}.t-hp i{background:var(--ds-ivory)}.r .t-hp i{background:var(--ds-harm-fill)}.t-hp u{background:var(--ds-harm-fill);transition:width .6s .25s}.r .t-hp u{background:var(--ds-ivory)}
.t-meta{display:flex;align-items:center;gap:.5em;margin-top:.35em;min-height:1.25em;font-size:1em;white-space:nowrap}
.t-pa{display:flex;gap:.36em;align-items:center}.t-pa i{display:block;width:.62em;height:.62em;transform:rotate(45deg);border:1px solid var(--ds-accent);background:color-mix(in srgb,var(--ds-ink) 60%,transparent)}.t-pa i.on{background:linear-gradient(135deg,var(--ds-ivory) 0 28%,var(--ds-accent) 28%)}.t-pa i.kept{background:color-mix(in srgb,var(--ds-accent) 34%,transparent)}
.t-pa b{margin-left:.25em;font-weight:600}.t-meta .pl{margin-left:-.25em;color:var(--ds-muted)}
.t-gauge{position:relative;height:.42em;margin-top:.18em;background:var(--ds-trough);border:1px solid var(--ds-rim)}.t-gauge i{position:absolute;inset:0 auto 0 0;background:var(--ds-arcane-fill)}.t-gauge.hot i{background:var(--ds-arcane)}.t-gauge.hot{box-shadow:0 0 0 2px var(--ds-arcane-fill)}
.t-tag{position:absolute;left:.6em;bottom:-1.35em;padding:.08em .5em;font-weight:600;background:var(--ds-ink);border:1px solid var(--tc,var(--ds-accent));color:var(--tc,var(--ds-accent));border-radius:3px;white-space:nowrap}
.t-side.r .t-tag{left:auto;right:.6em}
/* over the fighters */
.t-heads{position:absolute;inset:0;overflow:hidden}
.t-head{position:absolute;left:0;top:0;display:flex;align-items:center;gap:.4em;padding:.12em .55em;font-weight:600;background:color-mix(in srgb,var(--ds-ink) 82%,transparent);border:1px solid var(--ds-harm-fill);border-radius:3px;white-space:nowrap;will-change:transform}
.t-head .ds-ic{color:var(--ds-harm)}.t-head.soon{background:var(--ds-harm-fill)}.t-head.soon .ds-ic{color:var(--ds-ivory)}
.t-head.aim{border:2px solid var(--ds-accent)}.t-head.aim::before{content:'';width:.55em;height:.55em;border:solid var(--ds-accent);border-width:0 3px 3px 0;transform:translateY(-.15em) rotate(45deg)}
.t-pop{position:absolute;left:0;top:0;text-align:center;font:700 1.9em/1 var(--ds-text);-webkit-text-stroke:4px color-mix(in srgb,var(--ds-ink) 92%,transparent);paint-order:stroke fill;white-space:nowrap;pointer-events:none}
.t-pop small{display:block;margin-bottom:.15em;font:600 .56em/1.1 var(--ds-text);letter-spacing:.03em}.t-pop.crit{font-size:2.9em;color:var(--ds-accent)}.t-pop.word{font-size:1.45em}.t-pop.harm{color:var(--ds-harm)}.t-pop.gold{color:var(--ds-accent)}.t-pop.guard{color:var(--ds-guard)}.t-pop.arc{color:var(--ds-arcane)}
/* the foot */
.t-foot{position:absolute;left:0;right:0;bottom:0;padding:2.6em calc(22px*var(--u)) calc(10px*var(--u));background:linear-gradient(to top,color-mix(in srgb,var(--ds-ink) 94%,transparent) 0,color-mix(in srgb,var(--ds-ink) 86%,transparent) 78%,transparent 100%)}
.t-row0{display:flex;justify-content:space-between;gap:1.2em;height:2em;margin-bottom:.35em}
.t-stop{display:flex;align-items:center;gap:.7em;min-width:0;white-space:nowrap;transition:opacity .15s}
.t-stop b{padding:.14em .75em;font:400 1.22em/1.25 var(--ds-title);color:var(--ds-ink);background:var(--sc,var(--ds-accent));border-radius:3px}.t-stop.menace{--sc:var(--ds-harm)}.t-stop.reaction{--sc:var(--ds-guard)}
.t-stop span{overflow:hidden;text-overflow:ellipsis;font-size:1.06em}
.t-stop.run b{background:transparent;color:var(--ds-muted);border:1px solid var(--ds-line)}
/* the shared line */
.t-line{position:relative;background:color-mix(in srgb,var(--ds-ink) 76%,transparent);border:1px solid var(--ds-rim);border-radius:4px;box-shadow:var(--ds-liser)}
.t-row{position:relative;display:flex;height:var(--rh,2em);border-bottom:1px solid var(--ds-line)}.t-row.me{background:color-mix(in srgb,var(--ds-accent) 9%,transparent);border-bottom:0;height:calc(var(--rh,2em)*1.12)}
.t-lab{flex:none;display:flex;align-items:center;gap:.45em;width:7.6em;padding-left:.55em;font:400 1.06em/1 var(--ds-title);border-right:2px solid var(--ds-ivory);white-space:nowrap;overflow:hidden}.t-lab>span{display:grid;place-items:center;width:1.55em;height:1.55em;border-radius:50%;border:1px solid var(--side);background:var(--ds-ink);overflow:hidden}
.t-track{position:relative;flex:1;min-width:0}
.t-ticks{position:absolute;inset:0 0 0 calc(7.6em*1.06)}.t-ticks i{position:absolute;top:0;bottom:0;border-left:1px dotted color-mix(in srgb,var(--ds-ivory) 22%,transparent)}
.t-scale{position:relative;height:1.3em;margin-left:calc(7.6em*1.06);color:var(--ds-muted)}.t-scale span{position:absolute;top:.05em;transform:translateX(-50%);white-space:nowrap}.t-scale span:first-child{transform:none;color:var(--ds-ivory)}.t-scale span:last-child{transform:translateX(-110%)}
.t-bar{position:absolute;left:0;top:50%;height:.46em;margin-top:-.23em;background:linear-gradient(90deg,color-mix(in srgb,var(--side) 16%,transparent),color-mix(in srgb,var(--side) 78%,transparent));transform-origin:0 50%}
.t-bar.window{top:auto;bottom:0;height:.24em;margin:0;background:var(--ds-accent)}.t-bar.brk{background:repeating-linear-gradient(115deg,color-mix(in srgb,var(--ds-arcane-fill) 90%,transparent) 0 6px,transparent 6px 11px);height:.9em;margin-top:-.45em}.t-bar.hold{background:repeating-linear-gradient(90deg,var(--ds-guard-fill) 0 7px,transparent 7px 11px)}
.t-mark{position:absolute;left:0;top:0;bottom:0;display:flex;align-items:center;white-space:nowrap;will-change:transform}
.t-mark>s{flex:none;display:block;width:.95em;height:.95em;margin-left:-.475em;transform:rotate(45deg);background:var(--side);border:1px solid var(--ds-ivory)}
.t-mark.lourd>s{width:1.35em;height:1.35em;margin-left:-.675em;box-shadow:0 0 0 3px color-mix(in srgb,var(--side) 45%,transparent)}
.t-mark.ward>s{background:var(--ds-guard-fill);transform:none;border-radius:50% 50% 50% 50%/30% 30% 70% 70%}
.t-mark>span{display:flex;align-items:center;gap:.4em;margin-left:.6em;font-weight:600}.t-mark.left>span{position:absolute;right:100%;margin:0 .6em 0 0;padding:0 .3em;background:color-mix(in srgb,var(--ds-ink) 82%,transparent)}
.t-mark em{font-style:normal;color:var(--ds-harm)}.t-mark .no{position:relative;display:inline-grid;color:var(--ds-ivory)}.t-mark .no::after{content:'';position:absolute;left:-10%;top:45%;width:120%;height:2px;background:var(--ds-harm);transform:rotate(-45deg)}
.t-row.thru .t-mark>s{background:var(--ds-ivory);border-color:var(--ds-harm-fill);box-shadow:0 0 0 4px var(--ds-harm-fill)}.t-row.thru .t-lab{color:var(--ds-harm)}
.t-row.me .t-mark>s{background:var(--ds-accent)}.t-mark.ghost>s{background:transparent;border:2px solid var(--ds-accent)}.t-mark.ghost>span{color:var(--ds-accent)}
.t-mark .t-mf{display:grid;place-items:center;width:1.5em;height:1.5em;border-radius:50%;border:1px solid var(--ds-accent);background:var(--ds-ink);overflow:hidden}
.t-mark.mate{z-index:1}.t-mark.mate>.t-mf{margin-left:-.75em;border-width:2px;transform:none}
.t-parry{position:absolute;left:0;top:0;bottom:0;background:color-mix(in srgb,var(--ds-accent) 26%,transparent);border:1px solid var(--ds-accent);border-width:0 1px;overflow:hidden;will-change:transform}.t-parry b{white-space:nowrap;position:absolute;inset:0;display:grid;place-items:center;font-weight:600;line-height:1.1;color:var(--ds-accent)}
.t-parry.lit{background:var(--ds-accent)}.t-parry.lit b{color:var(--ds-ink)}
.t-cut{position:absolute;top:0;bottom:0;left:0;width:0;border-left:2px solid var(--ds-accent);will-change:transform;z-index:2}
/* what the choice would do */
.t-say{display:flex;flex-wrap:wrap;align-content:center;align-items:center;gap:.15em .9em;height:2.75em;margin:.2em 0;overflow:hidden}
.t-say b{font-weight:600}.t-say .n{font:400 1.18em/1.1 var(--ds-title);color:var(--ds-ivory)}.t-say .m{color:var(--ds-muted)}.t-say .g{color:var(--ds-accent)}.t-say .h{color:var(--ds-harm)}.t-say .s{color:var(--ds-guard)}.t-say .a{color:var(--ds-arcane)}
/* the commands */
.t-deck{display:grid;grid-template-columns:4fr 1fr;gap:.55em}.t-deck.team{grid-template-columns:4.5fr 1fr 2.1fr}
.t-g{display:grid;gap:.4em;grid-auto-rows:3.35em}.t-g.do{grid-template-columns:repeat(4,minmax(0,1fr))}.t-g.team{grid-template-columns:repeat(2,minmax(0,1fr))}
.t-tile{--tint:var(--ds-harm-fill);position:relative;display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:1fr 1fr;align-items:center;column-gap:.45em;min-width:0;padding:.2em .5em;text-align:left;pointer-events:auto;background:linear-gradient(90deg,color-mix(in srgb,var(--tint) 26%,var(--ds-ink)),color-mix(in srgb,var(--tint) 7%,var(--ds-ink)));border:1px solid color-mix(in srgb,var(--tint) 60%,transparent);border-left:4px solid var(--tint);border-radius:4px}
.t-tile.ultime{--tint:var(--ds-accent)}.t-tile.super{--tint:var(--ds-arcane-fill)}.t-tile.def{--tint:var(--ds-guard-fill)}.t-tile.go{--tint:var(--ds-heal-fill)}.t-tile.base{--tint:color-mix(in srgb,var(--ds-ivory) 62%,var(--ds-ink))}
.t-tile>.ds-ic,.t-tile>.t-mf{grid-row:1/3;width:1.35em;height:1.35em;color:color-mix(in srgb,var(--tint) 45%,var(--ds-ivory))}.t-tile>.t-mf{display:grid;place-items:center;width:2.3em;height:2.3em;border-radius:50%;border:1px solid var(--tint);background:var(--ds-ink);overflow:hidden}
.t-tile>b{grid-column:2/4;font-weight:600;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t-tile.cap>b{padding-right:1.6em}.t-g.team .t-tile{column-gap:.35em;padding-left:.35em}.t-g.team .t-tile>.t-mf{width:1.95em;height:1.95em}.t-tile>small{font-size:1em;line-height:1.05;color:color-mix(in srgb,var(--ds-ivory) 80%,var(--ds-muted));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t-tile>.t-pa{justify-self:end}
.t-tile.num>b{padding-right:.85em}.t-tile>kbd{position:absolute;right:.3em;top:.25em;font-size:.94em!important}.t-tile>.dg{position:absolute;right:.5em;top:.22em;color:var(--ds-muted)}
.t-tile.off{filter:saturate(.25);background:var(--ds-ink);border-color:var(--ds-line);border-left-color:var(--ds-muted)}.t-tile.off>*{opacity:.62}
.t-tile.sel{outline:3px solid var(--ds-accent);outline-offset:1px;background:linear-gradient(90deg,color-mix(in srgb,var(--tint) 58%,var(--ds-ink)),color-mix(in srgb,var(--tint) 24%,var(--ds-ink)))}
.t-deck.wait .t-tile{pointer-events:none}.t-deck.wait{opacity:.4;transition:opacity .15s}
@keyframes t-no{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}.t-tile.no{animation:t-no .3s}html.cdt-reduced .t-tile.no{animation:none}
.t-keys{flex:none;display:flex;gap:1.1em;align-items:center;white-space:nowrap;color:var(--ds-muted)}.t-keys span{display:flex;gap:.4em;align-items:center}
/* the hint */
.t-hint{display:none;align-items:center;min-width:0;padding:0 .8em;color:var(--ds-ivory);background:color-mix(in srgb,var(--ds-accent) 20%,var(--ds-ink));border:1px solid var(--ds-accent);border-radius:3px;font-size:1.04em;line-height:1.1}.t-row0.hinted .t-hint{display:flex}.t-row0.hinted .t-keys,.t-row0.hinted .t-stop span{display:none}.t-row0.hinted{justify-content:flex-start;gap:.7em}
/* the pages: the start, the pause, the end */
.t-page{position:absolute;inset:0;display:grid;place-items:center;pointer-events:auto;background:radial-gradient(80% 90% at 50% 50%,color-mix(in srgb,var(--ds-ink) 58%,transparent),color-mix(in srgb,var(--ds-ink) 88%,transparent));opacity:0;visibility:hidden;transition:opacity .25s,visibility 0s .25s}.t-page.on{opacity:1;visibility:visible;transition:opacity .25s}
.t-box{width:min(52em,calc(100vw - 2em));max-height:calc(100vh - 1.5em);overflow:auto;padding:1.1em 1.8em 1.2em;background:color-mix(in srgb,var(--ds-ink) 93%,transparent);border:1px solid var(--ds-rim);border-radius:6px;box-shadow:var(--ds-liser)}
.t-box.thin{width:min(27em,calc(100vw - 2em))}
.t-box h1{margin:0 0 .15em;font:400 2.3em/1.1 var(--ds-title);text-align:center;color:var(--ds-ivory)}.t-box h2{margin:.75em 0 .3em;font:400 1.2em/1.2 var(--ds-title);color:var(--ds-accent)}.t-box p{margin:.3em 0;font-size:1.06em;line-height:1.4}.t-box p.c{text-align:center;color:var(--ds-muted)}
.t-box ul{margin:.5em 0 0;padding:0;list-style:none;display:grid;gap:.45em}.t-box li{display:grid;grid-template-columns:1.6em 1fr;font-size:1.06em;line-height:1.35}.t-box li .ds-ic{margin-top:.18em;color:var(--ds-accent)}
.t-opts{margin-top:.6em;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:.6em}
.t-opt{display:block;width:100%;padding:.55em .8em;text-align:left;pointer-events:auto;background:color-mix(in srgb,var(--ds-ivory) 6%,var(--ds-ink));border:1px solid var(--ds-line);border-left:4px solid var(--ds-muted);border-radius:4px}.t-opt b{display:block;font:400 1.15em/1.25 var(--ds-title)}.t-opt small{font-size:1em;color:color-mix(in srgb,var(--ds-ivory) 78%,var(--ds-muted))}
.t-opt.on{border-left-color:var(--ds-accent);background:color-mix(in srgb,var(--ds-accent) 20%,var(--ds-ink))}.t-opt.sel{outline:3px solid var(--ds-accent);outline-offset:1px}.t-opt.go{margin-top:1.1em;text-align:center;border-left-width:1px;border-color:var(--ds-accent);background:color-mix(in srgb,var(--ds-accent) 32%,var(--ds-ink))}
.t-box .t-opt+.t-opt:not(.t-opts .t-opt){margin-top:.5em}
.t-figs{display:grid;grid-template-columns:repeat(4,1fr);gap:.6em;margin:1em 0;text-align:center}.t-figs b{display:block;font:400 1.75em/1.1 var(--ds-title)}.t-figs span{color:var(--ds-muted)}
.t-black{position:fixed;inset:0;z-index:40;background:var(--ds-ink);transition:opacity .28s;pointer-events:none}.t-black.off{opacity:0}
.t-load{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:.7em}.t-load b{font:400 2.1em/1.1 var(--ds-title)}.t-load i{display:block;height:2px;background:var(--ds-line)}.t-load i::before{content:'';display:block;height:100%;width:calc(var(--p,0)*100%);background:var(--ds-accent)}
${PAD_CSS}
#tac kbd.pad{min-width:28px;line-height:26px}
`;

export interface Tile { id: string; group: 'do' | 'def' | 'team'; cls: string; icon: IconName | null; face?: string; name: string; small: string; cost: number; cap: Cmd | null; digit?: number; choice: (tgt: number) => Choice }
export const ICON: Record<string, IconName> = { attaque: 'offensive', elan: 'swords', k_sunder: 'open', m_shoulder: 'open', k_feint: 'boost', t3: 'brk', b_daze: 'brk', c_topple: 'brk', t4: 'crown', m_smite: 'crown', m_aegis: 'ward', c_bash: 'ward', t1: 'offensive' };
export const el = (cls: string, html = ''): HTMLDivElement => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
export const gems = (n: number, kept = 0): string => `<span class="t-pa">${[0, 1, 2, 3].map((i) => `<i class="${i < n - kept ? 'on' : i < n ? 'kept' : ''}"></i>`).join('')}<b>${n}</b></span>`;
export const price = (n: number): string => (n ? `<span class="t-pa" aria-label="${n} PA">${'<i class="on"></i>'.repeat(n)}</span>` : '');

export class Hud {
  readonly root = el(''); protected play = el('t-play off'); protected top = el('t-top'); protected heads = el('t-heads'); protected foot = el('t-foot'); protected hint = el('t-hint');
  protected stop = el('t-stop'); protected line = el('t-line'); protected say = el('t-say'); protected deck = el('t-deck'); protected keys = el('t-keys');
  protected cards = new Map<string, HTMLElement>(); protected rows = new Map<string, { row: HTMLElement; track: HTMLElement; sig: string }>(); protected over = new Map<string, HTMLElement>(); 
  protected cut = el('t-cut'); protected parry: HTMLElement[] = []; protected ghost = el('t-mark ghost', '<s></s>'); protected ghostBar = el('t-bar');
  protected tilesEl: HTMLElement[] = []; tiles: Tile[] = []; protected sig = ''; protected W = 900; protected span = 7;
  protected pops: Array<{ e: HTMLElement; key: string; t: number; n: number }> = [];
  protected scale = 1; protected hinted = new Set<HintId>(); protected hintNow: HintId | null = null;
  onHover: (i: number) => void = () => {}; onClick: (i: number) => void = () => {};
  constructor(protected input: Input, protected face: (who: string) => HTMLCanvasElement | null, protected head: (key: string, up?: number) => { x: number; y: number }) {
    this.root.id = 'tac'; const st = document.createElement('style'); st.textContent = CSS + this.css(); document.head.append(st);
    const row0 = el('t-row0'); row0.append(this.stop, this.hint, this.keys); this.foot.append(row0, this.line, this.say, this.deck); this.play.append(this.heads, this.top, this.foot); this.root.append(this.play); document.body.append(this.root);
    const size = (): void => { document.documentElement.style.setProperty('--u', Math.max(1, Math.min(1.7, Math.min(innerWidth / 1280, innerHeight / 720))).toFixed(3)); this.W = this.ghost.parentElement?.clientWidth ?? this.W; };
    size(); addEventListener('resize', () => { size(); this.sig = ''; });
  }
  /** a second set of rules adds its own */
  protected css(): string { return ''; }
  protected portrait(who: string, mirror = false): HTMLCanvasElement { const c = document.createElement('canvas'), f = this.face(who); c.width = f?.width ?? 1; c.height = f?.height ?? 1; const x = c.getContext('2d')!; if (mirror) { x.translate(c.width, 0); x.scale(-1, 1); } if (f) x.drawImage(f, 0, 0); return c; }
  show(on: boolean): void { this.play.classList.toggle('off', !on); }

  /** the fighters of a trial */
  build(s: State): void {
    this.cards.clear(); this.rows.clear(); this.over.clear(); this.top.innerHTML = ''; this.heads.innerHTML = ''; this.line.innerHTML = ''; this.sig = ''; this.pops = []; this.hinted.clear(); this.hintNow = null; this.hint.parentElement!.classList.remove('hinted');
    const L = el(`t-side l${s.P.length > 1 ? ' team' : ''}`), R = el(`t-side r${s.E.length > 1 ? ' many' : ''}`); this.top.append(L, R);
    for (const f of [...s.P, ...s.E]) {
      const c = el('t-card', '<div class="t-medal"></div><div><div class="t-nm"><span></span><em></em></div><div class="t-hp"><u></u><i></i></div><div class="t-gauge" title="Rupture"><i></i></div><div class="t-meta"></div></div><div class="t-tag hide"></div>');
      c.querySelector('.t-medal')!.append(this.portrait(f.def.id, f.side === 'E')); c.querySelector('.t-nm span')!.textContent = f.def.name;
      this.cards.set(`${f.side}${f.i}`, c); (f.side === 'P' ? L : R).append(c);
      if (f.side === 'E') { const h = el('t-head hide'); this.over.set(`E${f.i}`, h); this.heads.append(h); }
    }
    this.span = s.trial.id === 'duel' ? 7 : 9.5; this.line.style.setProperty('--rh', s.E.length > 1 ? '1.95em' : '2.5em');
    const ticks = el('t-ticks'), scale = el('t-scale');
    for (let i = 0; i <= this.span; i++) { const a = document.createElement('i'), b = document.createElement('span'); a.style.left = b.style.left = `${(100 * i) / this.span}%`; b.textContent = i ? `${i} s` : 'maintenant'; if (i) ticks.append(a); scale.append(b); }
    this.line.append(ticks);
    const row = (key: string, who: string, name: string, cls: string): void => { const r = el(`t-row ${cls}`, '<div class="t-lab"><span></span><b style="font-weight:400"></b></div><div class="t-track"></div>'); r.querySelector('.t-lab span')!.append(this.portrait(who, cls === 'foe')); r.querySelector('.t-lab b')!.textContent = name; this.line.append(r); this.rows.set(key, { row: r, track: r.querySelector('.t-track')!, sig: '' }); };
    for (const e of s.E) row(`E${e.i}`, e.def.id, e.def.name, 'foe');
    row('me', front(s).def.id, front(s).def.name, 'me');
    this.line.append(scale);
    const me = this.rows.get('me')!.track; this.parry = [0, 1, 2].map(() => el('t-parry hide', '<b>Parade</b>')); me.append(...this.parry, this.ghostBar, this.ghost);
    this.cut.style.left = 'calc(7.6em*1.06)'; this.line.append(this.cut);
    this.W = me.clientWidth;
  }
  protected x(t: number): number { return (Math.max(0, t) / this.span) * this.W; }
  protected at(e: HTMLElement, x: number): void { e.style.transform = `translateX(${x.toFixed(1)}px)`; }

  /** the commands of the one in front, all of them: what cannot be done says why */
  commands(s: State): Tile[] {
    const p = front(s), kind = s.stop?.kind ?? 'main', out: Tile[] = [];
    movesOf(p).forEach((id, i) => { const m = MOVES[id], prep = m.prep * (p.haste && isBlow(m) ? RULES.relayHaste : 1); out.push({ id, group: 'do', cls: m.ward ? 'def' : m.rank, icon: ICON[id] ?? 'offensive', name: m.name, small: secs(prep) + (m.gain ? ` · +${m.gain} PA` : ''), cost: m.cost, cap: null, digit: i + 1, choice: (tgt) => ({ k: 'coup', move: id, tgt }) }); });
    out.push(kind === 'main' ? { id: 'attendre', group: 'do', cls: 'go', icon: 'moon', name: 'Attendre', small: 'une annonce', cost: 0, cap: 'wait', choice: () => ({ k: 'attendre' }) } : { id: 'continuer', group: 'do', cls: 'go', icon: 'play', name: 'Continuer', small: moveName(p.act?.move ?? ''), cost: 0, cap: 'wait', choice: () => ({ k: 'continuer' }) });
    out.push({ id: 'garde', group: 'def', cls: 'def', icon: 'defensive', name: 'Garde', small: 'aussitôt', cost: RULES.guardCost, cap: 'guard', choice: () => ({ k: 'garde' }) });
    out.push({ id: 'esquive', group: 'def', cls: 'def', icon: 'dodge', name: 'Esquive', small: 'aussitôt', cost: RULES.dodgeCost, cap: 'dodge', choice: () => ({ k: 'esquive' }) });
    const mates = s.P.filter((f) => f.i !== s.front);
    mates.forEach((f, n) => out.push({ id: `relais${n}`, group: 'team', cls: 'go', icon: null, face: f.def.id, name: `${f.def.name} entre`, small: f.hp <= 0 ? 'hors de combat' : s.t < s.relayAt - 1e-9 ? `dans ${secs(s.relayAt - s.t)}` : HOW_SHORT[relayEffect(s)], cost: 0, cap: n ? 'mate2' : 'mate1', choice: () => ({ k: 'relais', to: f.i }) }));
    mates.forEach((f, n) => { const m = MOVES[f.def.call!]; out.push({ id: `appel${n}`, group: 'team', cls: m.rank === 'technique' ? '' : m.rank, icon: null, face: f.def.id, name: `${f.def.name} frappe`, small: CALL_WORD[f.def.call!] ?? m.name, cost: m.cost, cap: n ? 'call2' : 'call1', choice: (tgt) => ({ k: 'appel', to: f.i, tgt }) }); });
    return out;
  }
  /** the deck drawn for the choice at hand */
  protected draw(s: State): void {
    this.tiles = this.commands(s); this.deck.innerHTML = ''; this.deck.classList.toggle('team', s.P.length > 1); this.tilesEl = [];
    const G = { do: el('t-g do'), def: el('t-g def'), team: el('t-g team') };
    this.tiles.forEach((t, i) => {
      const b = document.createElement('button'), no = refusal(s, t.choice(alive(s.E)[0]?.i ?? 0)), c0 = t.choice(0), who = c0.k === 'appel' ? s.P[c0.to] : front(s), why = no && no !== 'arret' && !/^dans|^hors/.test(t.small) ? (no === 'pa' ? `${who.pa} sur ${t.cost + (s.stop?.kind === 'reaction' && c0.k !== 'appel' ? RULES.changeCost : 0)}` : WHY_SHORT[no] ?? WHY[no]) : t.small;
      b.type = 'button'; b.tabIndex = -1; b.className = `t-tile ${t.cls}${no ? ' off' : ''}${t.cap && this.input.cap(t.cap) ? ' cap' : t.digit && !this.input.pad ? ' num' : ''}`; b.setAttribute('aria-disabled', String(!!no)); b.dataset.id = t.id;
      b.innerHTML = `${t.icon ? icon(t.icon) : '<span class="t-mf"></span>'}<b></b><small></small>${t.group === 'team' && t.cost ? `<span class="t-pa one">${t.cost}<i class="on"></i></span>` : price(t.cost)}${t.cap ? this.input.cap(t.cap) : t.digit && !this.input.pad ? `<span class="dg">${t.digit}</span>` : ''}`;
      b.querySelector('b')!.textContent = t.name; b.querySelector('small')!.textContent = why; if (t.face) b.querySelector('.t-mf')!.append(this.portrait(t.face));
      b.addEventListener('pointermove', (e) => { if (e.movementX || e.movementY) this.onHover(i); }); b.addEventListener('click', () => this.onClick(i));
      G[t.group].append(b); this.tilesEl.push(b);
    });
    this.deck.append(G.do, G.def); if (s.P.length > 1) this.deck.append(G.team);
    this.keys.innerHTML = `<span>${this.input.pad ? 'Croix directionnelle' : 'Flèches'} choisir</span><span>${this.input.cap('confirm')} jouer</span>${s.E.length > 1 ? `<span>${this.input.cap('target')} changer de cible</span>` : ''}<span>${this.input.cap('pause')} pause</span>`;
  }
  refresh(): void { this.sig = ''; }
  refuse(i: number): void { const e = this.tilesEl[i]; if (!e) return; e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); }
  /** the tile a direction leads to, by the boxes on the screen */
  step(i: number, d: 'up' | 'down' | 'left' | 'right'): number {
    const from = this.tilesEl[i]?.getBoundingClientRect(); if (!from) return 0;
    let best = i, top = Infinity; const cx = (from.left + from.right) / 2, cy = (from.top + from.bottom) / 2;
    this.tilesEl.forEach((e, j) => { if (j === i) return; const r = e.getBoundingClientRect(), dx = (r.left + r.right) / 2 - cx, dy = (r.top + r.bottom) / 2 - cy, along = d === 'left' ? -dx : d === 'right' ? dx : d === 'up' ? -dy : dy, off = Math.abs(d === 'left' || d === 'right' ? dy : dx); if (along < 8) return; const v = along + off * 3; if (v < top) { top = v; best = j; } });
    return best;
  }

  // ---------------------------------------------------------------- every frame
  frame(pb: Playback, dt: number, c: { ready: boolean; sel: number; tgt: number; choice: Choice | null }): void {
    const s = pb.shown, t = pb.clock, live = pb.live, stop = c.ready ? live.stop : null, sig = `${c.ready}|${live.count}|${s.t}|${s.front}|${this.input.pad}|${stop?.kind}`;
    if (sig !== this.sig) { this.sig = sig; if (c.ready) this.draw(live); this.deck.classList.toggle('wait', !c.ready); this.W = this.ghost.parentElement!.clientWidth; this.header(live, c.ready); }
    this.tilesEl.forEach((e, i) => e.classList.toggle('sel', c.ready && i === c.sel));
    for (const f of [...s.P, ...s.E]) this.card(pb, f, c);
    const v = c.ready && c.choice ? preview(live, c.choice) : null, no = c.choice && c.ready ? refusal(live, c.choice) : null;
    for (const e of s.E) this.foeRow(s, e, t, v);
    this.mine(s, t, v, c.choice, !!no); this.saying(live, c, v, no);
    this.scale = this.u(); this.overheads(pb, c);
    for (const p of this.pops) { p.t += dt; const h = this.head(p.key), k = p.t / 0.95, u = this.scale, y = Math.max(h.y + 74 * u, 236 * u) - p.n * 34 * u - 40 * u * (1 - Math.pow(1 - Math.min(1, k), 3)); p.e.style.transform = `translate(${h.x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; p.e.style.opacity = String(k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) / 0.3)); if (k >= 1) p.e.remove(); }
    this.pops = this.pops.filter((p) => p.t < 0.95);
    if (c.ready) this.hints(live, c, v);
  }
  protected header(s: State, ready: boolean): void {
    const st = s.stop, p = front(s), H = this.stop;
    H.className = `t-stop ${ready ? st?.kind ?? '' : 'run'}`;
    if (!ready || !st) { H.innerHTML = '<b>Action</b>'; return; }
    const e = st.foe >= 0 ? s.E[st.foe] : null, k = e ? known(s, e) : null;
    H.innerHTML = '<b></b><span></span>';
    H.querySelector('b')!.textContent = st.kind === 'main' ? 'À toi' : st.kind === 'menace' ? 'Il annonce' : 'Il réagit';
    H.querySelector('span')!.textContent = st.kind === 'main' ? `${p.def.name} est libre${p.haste ? ' : son premier coup part 40 % plus vite' : ''}. ${threats(s).length ? `Prochain coup adverse dans ${secs(threats(s)[0].act!.land - s.t)}.` : 'Rien n’est annoncé.'}`
      : st.kind === 'menace' ? `${e!.def.name} : ${k?.move ? moveName(k.move) : k?.weight === 'lourd' ? 'un gros coup' : 'un coup vif'}, ${secs(p.act!.land - e!.act!.land)} avant ${moveName(p.act!.move)}. Continuer, ou renoncer pour te défendre ?`
        : `${e!.def.name} ${e!.hold?.k === 'esquive' ? 'va esquiver' : 'se garde'}. Continuer ${moveName(p.act!.move)}, ou changer (1 PA de plus) ?`;
  }
  protected card(pb: Playback, f: Fighter, c: { tgt: number; ready: boolean; choice: Choice | null }): void {
    const e = this.cards.get(`${f.side}${f.i}`)!, s = pb.shown, t = pb.clock, lead = f.side === 'E' || f.i === s.front, kept = f.act ? MOVES[f.act.move].cost : 0, g = pb.gauge(f);
    e.classList.toggle('small', !lead); e.classList.toggle('dead', f.hp <= 0); e.style.order = f.side === 'P' ? (lead ? '0' : String(1 + f.i)) : '0';
    e.classList.toggle('aim', f.side === 'E' && s.E.length > 1 && c.ready && c.tgt === f.i && !!c.choice && 'tgt' in c.choice);
    e.querySelector('.t-nm em')!.textContent = f.hp > 0 ? String(f.hp) : 'K.O.';
    const w = `${(100 * f.hp) / f.max}%`; (e.querySelector('.t-hp i') as HTMLElement).style.width = w; (e.querySelector('.t-hp u') as HTMLElement).style.width = w;
    const G = e.querySelector('.t-gauge') as HTMLElement; G.classList.toggle('hot', g >= 0.7); (G.firstElementChild as HTMLElement).style.width = `${(g * 100).toFixed(0)}%`;
    const meta = e.querySelector('.t-meta') as HTMLElement, sig = `${f.pa}|${kept}`;
    if (meta.dataset.s !== sig) { meta.dataset.s = sig; meta.innerHTML = `${gems(f.pa, Math.min(kept, f.pa))}<span class="pl">PA</span>`; }
    const tag = e.querySelector('.t-tag') as HTMLElement, st = f.hp <= 0 ? null : f.broken > t ? ['Rupture', 'arcane', f.broken] : f.open > t ? ['À découvert', 'accent', f.open] : f.ward > t ? ['Protection', 'guard', f.ward] : null;
    tag.classList.toggle('hide', !st); if (st) { tag.textContent = `${st[0]} ${secs((st[2] as number) - t)}`; tag.style.setProperty('--tc', `var(--ds-${st[1]})`); }
  }
  protected foeRow(s: State, e: Fighter, t: number, v: Preview | null): void {
    const r = this.rows.get(`E${e.i}`)!, k = known(s, e), sig = `${k?.at ?? ''}|${k?.move}|${e.hold?.k}|${e.broken > t}|${e.open > t}|${e.hp > 0}|${s.front}|${k?.dmg}|${this.W}`;
    if (sig !== r.sig) {
      r.sig = sig; r.track.innerHTML = ''; r.row.classList.toggle('hide', e.hp <= 0 && s.E.length > 1);
      const bar = (cls: string, to: number): void => { const b = el(`t-bar ${cls}`); b.dataset.to = String(to); r.track.append(b); };
      if (e.open > t) bar('window', e.open);
      if (e.broken > t) { bar('brk', e.broken); const m = el('t-mark', '<span>En rupture</span>'); m.dataset.to = String(t); r.track.append(m); }
      else if (e.hold) { bar('hold', e.free); const m = el('t-mark', `<span>${icon(e.hold.k === 'garde' ? 'defensive' : 'dodge')} ${e.hold.k === 'garde' ? 'En garde' : 'Va esquiver'}</span>`); m.dataset.to = String(e.free); r.track.append(m); }
      else if (k) {
        bar('', k.at);
        const name = k.move ? moveName(k.move) : k.weight === 'lourd' ? 'Gros coup' : 'Coup vif', m = el(`t-mark ${k.blow ? k.weight : 'ward'}`, '<s></s><span></span>'), sp = m.querySelector('span')!;
        sp.append(name); if (k.dmg !== null) { const d = document.createElement('em'); d.textContent = `−${k.dmg}`; sp.append(d); }
        if (k.blow && k.weight === 'lourd') sp.insertAdjacentHTML('beforeend', `${k.guard === false ? `<span class="no" title="Traverse la garde">${icon('defensive')}</span>` : ''}${k.dodge === false ? `<span class="no" title="Ne s’esquive pas">${icon('dodge')}</span>` : ''}`);
        if (k.next) { const n = document.createElement('small'); n.style.cssText = 'font-size:1em;font-weight:400;color:var(--ds-muted)'; n.textContent = `puis ${moveName(k.next)}`; sp.append(n); }
        m.dataset.to = String(k.at); r.track.append(m);
      }
    }
    for (const x of r.track.children as unknown as HTMLElement[]) { const to = Number(x.dataset.to); if (x.classList.contains('t-bar')) x.style.width = `${Math.min(this.W, this.x(to - t)).toFixed(1)}px`; else { const px = Math.min(this.W, this.x(to - t)); this.at(x, px); x.classList.toggle('left', px > this.W * 0.62); } }
    r.row.classList.toggle('thru', !!v?.before.some((b) => b.foe === e.i) || !!v?.meets && v.meets.blow.foe === e.i && v.meets.works === false);
  }
  protected mine(s: State, t: number, v: Preview | null, c: Choice | null, no: boolean): void {
    const r = this.rows.get('me')!, p = front(s), calls = s.P.filter((f) => f.i !== s.front && f.act), sig = `${s.front}|${p.act?.land}|${p.hold?.since}|${p.broken > t}|${calls.map((f) => f.act!.land)}|${p.open > t}`;
    if (sig !== r.sig) {
      r.sig = sig; for (const x of [...r.track.children]) if (!this.parry.includes(x as HTMLElement) && x !== this.ghost && x !== this.ghostBar) x.remove();
      const L = r.row.querySelector('.t-lab')!; L.querySelector('b')!.textContent = p.def.name; const f0 = L.querySelector('span')!; f0.innerHTML = ''; f0.append(this.portrait(p.def.id));
      const mark = (to: number, cls: string, text: string, face?: string): void => { const b = el('t-bar'), m = el(`t-mark ${cls}`, '<s></s><span></span>'); b.dataset.to = m.dataset.to = String(to); if (face) { const q = el('t-mf'); q.append(this.portrait(face)); m.classList.add('mate'); m.replaceChildren(q); } else m.querySelector('span')!.append(text); r.track.append(b, m); };
      if (p.broken > t) { const b = el('t-bar brk'), m = el('t-mark', '<span>En rupture : hors jeu</span>'); b.dataset.to = String(p.broken); m.dataset.to = String(t); r.track.append(b, m); }
      else if (p.act) mark(p.act.land, MOVES[p.act.move].ward ? 'ward' : MOVES[p.act.move].weight, moveName(p.act.move));
      else if (p.hold) { const T = threats(s)[0]; if (T) mark(T.act!.land, 'ward', p.hold.k === 'garde' ? 'Garde tenue' : 'Prêt à esquiver'); }
      if (p.open > t) { const b = el('t-bar window'); b.dataset.to = String(p.open); r.track.append(b); }
      for (const f of calls) mark(f.act!.land, MOVES[f.act!.move].weight, moveName(f.act!.move), f.def.id);
    }
    for (const x of r.track.children as unknown as HTMLElement[]) { if (x.dataset.to === undefined) continue; const px = Math.min(this.W, this.x(Number(x.dataset.to) - t)); if (x.classList.contains('t-bar')) x.style.width = `${px.toFixed(1)}px`; else { this.at(x, px); x.classList.toggle('left', px > this.W * 0.7); } }
    // the parry's zone before each heavy blow that a guard answers
    const Z = threats(s).filter((e) => MOVES[e.act!.move].weight === 'lourd' && known(s, e)!.guard !== false);
    this.parry.forEach((z, i) => {
      const e = Z[i], to = e ? e.act!.land - t : 0, from = Math.max(0, to - RULES.parry), on = !!e && from < this.span && p.broken <= t; z.classList.toggle('hide', !on); if (!on) return;
      this.at(z, this.x(from)); z.style.width = `${Math.max(2, Math.min(this.W, this.x(to)) - this.x(from)).toFixed(1)}px`; (z.firstElementChild as HTMLElement).textContent = known(s, e)!.guard === null ? 'Parade ?' : 'Parade';
      // no word where the line already says the player's own blow
      const own = p.act ? this.x(p.act.land - t) : -999; (z.firstElementChild as HTMLElement).style.visibility = this.x(from) < own + 170 * this.scale && this.x(to) > own - 10 ? 'hidden' : '';
      z.classList.toggle('lit', v?.parryNext?.foe === e.i || !!v?.meets?.parry && v.meets.blow.foe === e.i);
    });
    // where the choice at hand would land
    const on = !!v && !no && !!c && (c.k !== 'attendre') && !(c.k === 'relais' && !v.meets), at = v?.meets ? v.meets.blow.at : v?.at ?? 0;
    this.ghost.classList.toggle('hide', !on || c?.k === 'continuer'); this.ghostBar.classList.toggle('hide', !on || c?.k === 'continuer'); this.cut.classList.toggle('hide', !on);
    if (on) {
      const px = Math.min(this.W, this.x(at - t)); this.at(this.ghost, px); this.ghostBar.style.width = `${px.toFixed(1)}px`; this.ghostBar.style.opacity = '.55'; this.at(this.cut, px);
    }
  }
  protected saying(s: State, c: { ready: boolean; choice: Choice | null; tgt: number }, v: Preview | null, no: ReturnType<typeof refusal>): void {
    if (!c.ready || !c.choice || !v) { if (this.say.dataset.s) { this.say.dataset.s = ''; this.say.innerHTML = ''; } return; }
    const ch = c.choice, sig = `${this.sig}|${JSON.stringify(ch)}`; if (this.say.dataset.s === sig) return; this.say.dataset.s = sig;
    const S: Array<[string, string]> = [], put = (cls: string, text: string): void => { S.push([cls, text]); }, p = front(s), many = s.E.length > 1;
    const move = ch.k === 'coup' ? ch.move : ch.k === 'appel' ? s.P[ch.to].def.call! : ch.k === 'continuer' ? p.act!.move : null, m = move ? MOVES[move] : null;
    if (no && no !== 'arret') put('h', WHY[no]);
    if (ch.k === 'garde' || ch.k === 'esquive' || (ch.k === 'relais' && v.meets)) {
      put('n', ch.k === 'garde' ? 'Garde' : ch.k === 'esquive' ? 'Esquive' : `Relais : ${s.P[ch.to].def.name}`);
      if (ch.k === 'relais') put('s', HOW_LONG.garde);
      const k = v.meets?.blow, who = k ? s.E[k.foe].def.name : '';
      if (k) {
        const what = k.move ? `${moveName(k.move)} ${of(who)}` : `${k.weight === 'lourd' ? 'le gros coup' : 'le coup vif'} ${of(who)}`;
        if (v.meets!.works === false) put('h', `Ne sert à rien : ${what} ${ch.k === 'esquive' ? 'ne s’esquive pas' : 'traverse la garde'}.`);
        else if (v.meets!.parry) put('g', `Parade${v.meets!.works === null ? ' s’il ne traverse pas la garde' : ''} : ${what} ne passe pas, et ${who} reste à découvert ${secs(RULES.parryOpen)}.`);
        else if (ch.k === 'esquive') put('s', `Évite ${what}${v.meets!.works === null ? ', s’il s’esquive' : ''} ; ${who} reste à découvert ${secs(RULES.dodgeOpen)}.`);
        else put('s', `Reçoit ${what} dans ${secs(k.at - s.t)}${v.meets!.through !== null ? ` : ${v.meets!.through} passent` : ', réduit'}. Ta jauge de rupture monte.`);
      }
      if (v.cost) put('m', `${v.cost} PA`);
    } else if (ch.k === 'relais') { put('n', `Relais : ${s.P[ch.to].def.name}`); put('g', HOW_LONG[v.how!]); put('m', `Puis ${secs(RULES.relayWait)} avant de rechanger.${v.cost ? ` ${v.cost} PA.` : ''}`); }
    else if (ch.k === 'attendre') { put('n', 'Attendre'); put('m', 'Jusqu’à la prochaine annonce. Ne rapporte rien.'); }
    else if (m) {
      put('n', ch.k === 'appel' ? `Appel : ${m.name}` : ch.k === 'continuer' ? `Continuer : ${m.name}` : m.name);
      put('', `tombe dans ${secs(v.at - s.t)}`);
      for (const h of v.hits) {
        const e = s.E[h.tgt], to = many ? ` à ${e.def.name}` : '';
        put(h.crit ? 'g' : '', `${h.crit ? 'critique : ' : ''}${h.dmg} dégâts${to}${h.res === 'garde' ? ' (en garde)' : h.res === 'esquive' ? ' (esquivé)' : ''}`);
        if (h.kills) put('g', `met ${e.def.name} K.O.`); else if (h.breaks) put('a', `rupture ${of(e.def.name)}${e.act && e.act.land > v.at + 1e-9 ? ' : son coup est effacé' : ''}`);
      }
      const gain = v.gain, cost = v.cost; put(cost ? 'm' : 'g', [cost ? `${cost} PA` : '', gain ? `+${gain} PA s’il touche` : ''].filter(Boolean).join(', '));
      for (const b of v.before) put('h', `laisse passer ${b.move ? moveName(b.move) : b.weight === 'lourd' ? 'un gros coup' : 'un coup vif'}${many ? ` ${of(s.E[b.foe].def.name)}` : ''}${b.dmg !== null ? ` (−${b.dmg})` : ''}`);
      if (v.parryNext) put('g', `puis ta garde serait une parade`);
      if (ch.k !== 'continuer') put('m', m.what);
    }
    this.say.innerHTML = ''; for (const [cls, text] of S) if (text) { const b = document.createElement('span'); if (cls) b.className = cls; b.textContent = text; this.say.append(b); }
  }
  protected overheads(pb: Playback, c: { ready: boolean; tgt: number; choice: Choice | null }): void {
    const s = pb.shown, t = pb.clock, u = this.scale, aiming = c.ready && s.E.length > 1 && !!c.choice && 'tgt' in c.choice;
    for (const e of s.E) {
      const h = this.over.get(`E${e.i}`)!, k = e.hp > 0 && e.broken <= t ? known(s, e) : null, aim = aiming && c.tgt === e.i && e.hp > 0, blow = !!k?.blow, left = k ? k.at - t : 0; h.classList.toggle('hide', !blow && !aim); if (!blow && !aim) continue;
      const text = blow ? secs(left) : 'cible', sig = text + (k?.weight ?? ''); if (h.dataset.s !== sig) { h.dataset.s = sig; h.innerHTML = blow ? `${icon(k!.weight === 'lourd' ? 'brk' : 'offensive')}<span>${text}</span>` : `<span>${text}</span>`; h.classList.toggle('soon', blow && left < 1); }
      h.classList.toggle('aim', aim);
      const at = this.head(`E${e.i}`); h.style.transform = `translate(${at.x.toFixed(1)}px,${Math.max(at.y - 6, 152 * u).toFixed(1)}px) translate(-50%,-100%)`;
    }
  }
  protected u(): number { return Number(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 1; }
  /** what an event says over a fighter */
  told(e: Ev): void {
    const pop = (key: string, cls: string, text: string, small = ''): void => { const d = el(`t-pop ${cls}`); if (small) { const q = document.createElement('small'); q.textContent = small; d.append(q); } d.append(text); this.heads.append(d); this.pops.push({ e: d, key, t: 0, n: this.pops.filter((p) => p.key === key && p.t < 0.45).length }); };
    if (e.type === 'blow') {
      const to = `${e.side === 'P' ? 'E' : 'P'}${e.tgt}`;
      if (e.res === 'parade') pop(to, 'word gold', 'Parade !'); else if (e.res === 'esquive') pop(to, 'word guard', 'Esquive'); else pop(to, e.crit ? 'crit' : e.side === 'E' ? 'harm' : '', String(e.dmg), e.crit ? 'Critique' : e.res === 'garde' ? 'Garde' : '');
      if (e.gain) pop(`${e.side}${e.i}`, 'word gold', `+${e.gain} PA`);
    } else if (e.type === 'state') { const k = `${e.side}${e.i}`; if (e.what === 'break') pop(k, 'word arc', 'Rupture !'); else if (e.what === 'cut') pop(k, 'word gold', 'Coup effacé'); else if (e.what === 'daze') pop(k, 'word gold', 'Immobile'); else if (e.what === 'ward') pop(k, 'word guard', 'Protection'); else if (e.what === 'open') pop(k, 'word gold', 'À découvert'); }
    else if (e.type === 'hold' && e.side === 'E') pop(`E${e.i}`, 'word guard', e.k === 'garde' ? 'Se garde' : 'Va esquiver');
    else if (e.type === 'switch') pop(`P${e.to}`, 'word gold', e.how === 'ko' ? 'Prend la relève' : HOW[e.how]);
    else if (e.type === 'ko') pop(`${e.side}${e.i}`, 'word harm', 'K.O.');
  }
  /** the hint of the moment: one at a time, each once a fight, gone at the next choice */
  protected hints(s: State, c: { tgt: number }, v: Preview | null): void {
    if (this.hintNow) return;
    const p = front(s), T = threats(s), big = T.find((e) => MOVES[e.act!.move].weight === 'lourd'), kind = s.stop!.kind, mates = s.P.filter((f) => f.i !== s.front && f.hp > 0);
    const say = (id: HintId, when: boolean): boolean => { if (!when || this.hinted.has(id) || this.hintNow) return false; this.hinted.add(id); this.hintNow = id; this.hint.textContent = HINTS[id]; this.hint.parentElement!.classList.add('hinted'); return true; };
    void (say('start', true) || say('menace', kind === 'menace') || say('reaction', kind === 'reaction') || say('heavy', !!big && kind === 'main') || say('open', kind === 'main' && s.E.some((e) => e.hp > 0 && (e.open > s.t + 1.2 || e.broken > s.t + 1.2)))
      || say('relay', kind === 'main' && mates.length > 0 && !refusal(s, { k: 'relais', to: mates[0].i }) && relayEffect(s) === 'frappe' && s.count > 2) || say('relayGuard', mates.length > 0 && !refusal(s, { k: 'relais', to: mates[0].i }) && relayEffect(s) === 'garde')
      || say('call', mates.some((f) => !refusal(s, { k: 'appel', to: f.i, tgt: c.tgt })) && s.count > 4) || say('points', kind === 'main' && p.pa >= 2 && s.count > 1) || say('gauge', p.gauge > 55) || say('before', !!v?.before.length));
  }
  /** the player has chosen: the hint goes */
  chosen(): void { this.hintNow = null; this.hint.parentElement!.classList.remove('hinted'); }
}
export { num, rankName };
