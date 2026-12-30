import { icon, type IconName } from '../../src/ui/design/icons';
import { PAD_CSS } from '../../src/input/glyphs';
import { MOVES } from './data';
import { COVER, RULES, able, alive, comes, foresee, gaugeOf, give, heavy, hidden, isBlow, isItem, kitOf, lean, maybe, refusal, seen, weigh, type Action, type Cell, type Cover, type Ev, type Fighter, type Look, type State } from './rules';
import type { Playback } from './view';
import type { Cmd, Input } from './input';
import { COVERS, HINTS, WHY, WHY_SHORT, moveName, type HintId } from './texts';

/** The mock-up's interface (journal Passes TM7 to TM10), in the game's own style (« HD-2D Ennobli »: src/ui/design): the cards at the top, the exchange to come above the commands at the
 *  foot. The exchange reads from left to right, in the order things will happen: the player's places, the opponents' blows, and under each what it will do. A place earned appears as soon
 *  as the action that earns it is under the hand; while the exchange plays, the blows that follow one another are counted large. */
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
.t-side.many .t-card{width:min(11.4em,15vw)}.t-card>div{min-width:0}.t-side.many .pl{display:none}.t-card.me{border-color:var(--ds-accent);box-shadow:0 0 0 1px var(--ds-accent)}
.t-card{pointer-events:auto}.t-card.dead{opacity:.45}.t-card.aim{border-color:var(--ds-harm)}.t-side.l .t-card.aim{border-color:var(--ds-heal);box-shadow:0 0 0 2px var(--ds-heal)}
.t-medal{display:grid;place-items:center;width:3.6em;height:3.6em;border-radius:50%;border:2px solid var(--side);background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--side) 34%,transparent),var(--ds-ink) 78%);overflow:hidden}
.many .t-medal{width:2.7em;height:2.7em}
.t-medal canvas,.t-lab canvas,.t-tile canvas{display:block;width:88%;height:88%;image-rendering:pixelated}
.t-side.l,.t-row.me{--side:var(--ds-accent)}.t-side.r,.t-row.foe{--side:var(--ds-harm-fill)}
.t-nm{display:flex;align-items:baseline;gap:.5em;font:400 1.18em/1.1 var(--ds-title);white-space:nowrap}.t-nm em{margin-left:auto;font:600 .85em/1 var(--ds-text);font-style:normal}
.many .t-nm{font-size:1.05em}
.t-hp{position:relative;height:.62em;margin-top:.32em;background:var(--ds-trough);border:1px solid var(--ds-rim)}.t-hp i,.t-hp u{position:absolute;inset:0 auto 0 0;display:block}.t-hp i{background:var(--ds-ivory)}.r .t-hp i{background:var(--ds-harm-fill)}.t-hp u{background:var(--ds-harm-fill);transition:width .6s .25s}.r .t-hp u{background:var(--ds-ivory)}
.t-meta{display:flex;align-items:center;gap:.5em;margin-top:.35em;min-height:1.25em;font-size:1em;white-space:nowrap}
.t-pa{display:flex;gap:.36em;align-items:center}.t-pa i{display:block;width:.62em;height:.62em;transform:rotate(45deg);border:1px solid var(--ds-accent);background:color-mix(in srgb,var(--ds-ink) 60%,transparent)}.t-pa i.on{background:linear-gradient(135deg,var(--ds-ivory) 0 28%,var(--ds-accent) 28%)}.t-pa i.kept{background:color-mix(in srgb,var(--ds-accent) 34%,transparent)}
.t-pa.gain::before{content:none!important}.t-pa.gain{gap:.5em;padding:0 .12em}.t-pa.gain i{position:relative;width:.86em;height:.86em;border-color:var(--ds-heal);background:var(--ds-heal-fill)}.t-pa.gain i::before,.t-pa.gain i::after{content:'';position:absolute;left:50%;top:50%;width:.62em;height:.17em;background:var(--ds-ivory);transform:translate(-50%,-50%) rotate(45deg)}.t-pa.gain i::after{transform:translate(-50%,-50%) rotate(-45deg)}.t-pop .t-pa.gain{display:inline-flex;margin-left:.15em}.t-pop .t-pa.gain i{border-width:2px}.t-cell .t-pa.gain{display:inline-flex;height:1.1em}
.t-pa b{margin-left:.25em;font-weight:600}.t-meta .pl{margin-left:-.25em;color:var(--ds-muted)}
.t-gauge{position:relative;height:.42em;margin-top:.18em;background:var(--ds-trough);border:1px solid var(--ds-rim)}.t-gauge i{position:absolute;inset:0 auto 0 0;background:var(--ds-arcane-fill)}.t-gauge.hot i{background:var(--ds-arcane)}.t-gauge.hot{box-shadow:0 0 0 2px var(--ds-arcane-fill)}
.t-tag{position:absolute;left:.6em;bottom:-1.35em;padding:.08em .5em;font-weight:600;background:var(--ds-ink);border:1px solid var(--tc,var(--ds-accent));color:var(--tc,var(--ds-accent));border-radius:3px;white-space:nowrap}
.t-tag u{text-decoration:none}.t-side.r .t-tag{left:auto;right:.6em}
/* over the fighters */
.t-heads{position:absolute;inset:0;overflow:hidden}
.t-head{position:absolute;left:0;top:0;display:flex;align-items:center;gap:.4em;padding:.12em .55em;font-weight:600;background:color-mix(in srgb,var(--ds-ink) 82%,transparent);border:1px solid var(--ds-harm-fill);border-radius:3px;white-space:nowrap;will-change:transform}
.t-head .ds-ic{color:var(--ds-harm)}.t-head.soon{background:var(--ds-harm-fill)}.t-head.soon .ds-ic{color:var(--ds-ivory)}
.t-head.aim{border:2px solid var(--ds-accent)}.t-head.aim::before{content:'';width:.55em;height:.55em;border:solid var(--ds-accent);border-width:0 3px 3px 0;transform:translateY(-.15em) rotate(45deg)}
.t-pop{position:absolute;left:0;top:0;text-align:center;font:700 1.9em/1 var(--ds-text);-webkit-text-stroke:4px color-mix(in srgb,var(--ds-ink) 92%,transparent);paint-order:stroke fill;white-space:nowrap;pointer-events:none}
.t-pop small{display:block;margin-bottom:.15em;font:600 .56em/1.1 var(--ds-text);letter-spacing:.03em}.t-pop.crit{font-size:2.9em;color:var(--ds-accent)}.t-pop.big{font-size:2.9em}.t-pop.big small{font-size:.44em}.t-pop.word{font-size:1.45em}.t-pop.harm{color:var(--ds-harm)}.t-pop.heal{color:var(--ds-heal)}.t-pop.gold{color:var(--ds-accent)}.t-pop.guard{color:var(--ds-guard)}.t-pop.arc{color:var(--ds-arcane)}
.t-head.mine{border:2px solid var(--ds-ivory)}.t-head.mine::before{content:'';width:.55em;height:.55em;border:solid var(--ds-ivory);border-width:0 3px 3px 0;transform:translateY(-.15em) rotate(45deg)}
/* the foot */
.t-foot{position:absolute;left:0;right:0;bottom:0;padding:2.6em calc(22px*var(--u)) calc(10px*var(--u));background:linear-gradient(to top,color-mix(in srgb,var(--ds-ink) 94%,transparent) 0,color-mix(in srgb,var(--ds-ink) 86%,transparent) 78%,transparent 100%)}
.t-row0{display:flex;justify-content:space-between;gap:1.2em;height:2em;margin-bottom:.35em}
.t-stop{display:flex;align-items:center;gap:.7em;min-width:0;white-space:nowrap;transition:opacity .15s}
.t-stop b{padding:.14em .75em;font:400 1.22em/1.25 var(--ds-title);color:var(--ds-ink);background:var(--sc,var(--ds-accent));border-radius:3px}.t-stop.menace{--sc:var(--ds-harm)}.t-stop.reaction{--sc:var(--ds-guard)}
.t-stop span{overflow:hidden;text-overflow:ellipsis;font-size:1.06em}
.t-stop.run b{background:transparent;color:var(--ds-muted);border:1px solid var(--ds-line)}
/* the commands */
.t-deck{display:grid;grid-template-columns:4fr 1.05fr;gap:.55em}.t-deck.team{grid-template-columns:1.75fr 4fr 1.05fr}.t-deck.team .t-pa::before{content:attr(data-n)}.t-deck.team .t-tile .t-pa i:nth-child(n+2){display:none}.t-deck.team .t-g.do b{font-size:.96em}
.t-g{display:grid;gap:.4em;grid-auto-rows:3.35em}.t-g.do{grid-template-columns:repeat(4,minmax(0,1fr))}.t-g.team{grid-template-columns:auto repeat(3,minmax(0,1fr)) auto;column-gap:.35em}.t-g.team>*{grid-row:1/3}.t-g.team>span{align-self:center;color:var(--ds-muted)}
.t-hero{display:grid;grid-template-rows:auto auto auto;align-content:center;justify-items:center;gap:.22em;min-width:0;padding:.25em .2em;pointer-events:auto;background:var(--ds-ink);border:1px solid var(--ds-line);border-bottom:4px solid var(--ds-muted);border-radius:4px;opacity:.78}.t-hero .t-mf{display:grid;place-items:center;width:2.7em;height:2.7em;border-radius:50%;border:1px solid var(--ds-muted);background:var(--ds-ink);overflow:hidden}.t-hero canvas{width:88%;height:88%;image-rendering:pixelated}.t-hero b{font:400 1.05em/1 var(--ds-title)}.t-hero small{font-size:1em;line-height:1.15;white-space:nowrap;color:var(--ds-muted)}.t-hero .t-pa{gap:.28em}.t-hero .t-pa b{display:none}
.t-hero.on{opacity:1;border-color:var(--ds-accent);background:color-mix(in srgb,var(--ds-accent) 24%,var(--ds-ink))}.t-hero.on .t-mf{border-color:var(--ds-accent)}.t-hero.off{filter:saturate(.2)}.t-deck.wait .t-hero{pointer-events:none}
.t-tile{--tint:var(--ds-harm-fill);position:relative;display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:1fr 1fr;align-items:center;column-gap:.45em;min-width:0;padding:.2em .5em;text-align:left;pointer-events:auto;background:linear-gradient(90deg,color-mix(in srgb,var(--tint) 26%,var(--ds-ink)),color-mix(in srgb,var(--tint) 7%,var(--ds-ink)));border:1px solid color-mix(in srgb,var(--tint) 60%,transparent);border-left:4px solid var(--tint);border-radius:4px}
.t-tile.ultime{--tint:var(--ds-accent)}.t-tile.super{--tint:var(--ds-arcane-fill)}.t-tile.def{--tint:var(--ds-guard-fill)}.t-tile.go{--tint:var(--ds-muted)}.t-tile.soin{--tint:var(--ds-heal-fill)}.t-tile.objet{--tint:color-mix(in srgb,var(--ds-accent) 45%,var(--ds-heal-fill))}.t-n{justify-self:end;font-weight:600;color:var(--ds-ivory)}.t-tile.base{--tint:color-mix(in srgb,var(--ds-ivory) 62%,var(--ds-ink))}
.t-tile>.ds-ic,.t-tile>.t-mf{grid-row:1/3;width:1.35em;height:1.35em;color:color-mix(in srgb,var(--tint) 45%,var(--ds-ivory))}.t-tile>.t-mf{display:grid;place-items:center;width:2.3em;height:2.3em;border-radius:50%;border:1px solid var(--tint);background:var(--ds-ink);overflow:hidden}
.t-tile>b{grid-column:2/4;font-weight:600;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t-tile.cap>b{padding-right:1.6em}.t-tile>small{font-size:1em;line-height:1.05;color:color-mix(in srgb,var(--ds-ivory) 80%,var(--ds-muted));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t-tile>.t-pa{justify-self:end}.t-tile small u{text-decoration:none}
.t-tile.num>b{padding-right:.85em}.t-tile>kbd{position:absolute;right:.3em;top:.25em;font-size:.94em!important}.t-tile>.dg{position:absolute;right:.5em;top:.22em;color:var(--ds-muted)}
.t-tile.off{filter:saturate(.25);background:var(--ds-ink);border-color:var(--ds-line);border-left-color:var(--ds-muted)}.t-tile.off>*{opacity:.62}
.t-tile.sel{outline:3px solid var(--ds-accent);outline-offset:1px;background:linear-gradient(90deg,color-mix(in srgb,var(--tint) 58%,var(--ds-ink)),color-mix(in srgb,var(--tint) 24%,var(--ds-ink)))}
.t-deck.wait .t-tile{pointer-events:none}.t-deck.wait{opacity:.4;transition:opacity .15s}
@keyframes t-no{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}.t-tile.no{animation:t-no .3s}html.cdt-reduced .t-tile.no{animation:none}
.t-keys{flex:none;display:flex;gap:1.1em;align-items:center;white-space:nowrap;color:var(--ds-muted)}.t-keys span{display:flex;gap:.4em;align-items:center}
/* the sequence */
.t-foot{transition:transform .26s cubic-bezier(.3,0,.2,1)}.t-row0,.t-say,.t-deck{transition:opacity .16s}.run .t-row0,.run .t-say,.run .t-deck{opacity:0!important}.run .t-seq{height:3.9em}@media(max-width:860px){.run .t-seq.many .t-cell>b,.run .t-seq.many .t-cell>small .m{display:none}.run .t-seq.many .t-cell>small{grid-row:1/3;align-self:center;white-space:normal;line-height:1.1}}.cdt-reduced .t-foot{transition:none}
.t-seq{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:.3em;height:5.5em}
.t-cell{--side:var(--ds-harm-fill);position:relative;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;align-content:center;align-items:center;column-gap:.55em;row-gap:.1em;min-width:0;padding:.3em 1.2em .3em 1.45em;background:linear-gradient(90deg,color-mix(in srgb,var(--side) 24%,var(--ds-ink)),color-mix(in srgb,var(--side) 9%,var(--ds-ink)));clip-path:polygon(0 0,calc(100% - .9em) 0,100% 50%,calc(100% - .9em) 100%,0 100%,.9em 50%);transition:filter .15s,opacity .15s}
.t-cell:first-child{clip-path:polygon(0 0,calc(100% - .9em) 0,100% 50%,calc(100% - .9em) 100%,0 100%);padding-left:.8em}
.t-cell.p{--side:var(--ds-accent)}.t-cell.none{opacity:.42;filter:saturate(.2)}.t-cell.later{--side:var(--ds-arcane-fill)}
.t-cell>span{grid-row:1/3;display:grid;place-items:center;width:2.05em;height:2.05em;border-radius:50%;border:2px solid var(--side);background:var(--ds-ink);overflow:hidden;font:400 1.5em/1 var(--ds-title);color:var(--ds-accent)}.t-cell>span canvas{width:88%;height:88%;image-rendering:pixelated}.t-cell>span .ds-ic{width:1em;height:1em;color:var(--ds-ivory)}
.t-cell>span em{font-style:normal}.t-cell>b{font:400 1.18em/1.1 var(--ds-title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t-cell.like>b{color:var(--ds-accent)}.t-cell>b .ds-ic{vertical-align:-.12em;margin-left:.3em}
.t-cell>small{font-size:1.02em;line-height:1.12;font-weight:600;max-height:2.26em;overflow:hidden;display:flex;flex-wrap:wrap;column-gap:.65em}.t-cell>small>span{white-space:nowrap}
.t-seq.many .t-cell{column-gap:.4em;padding:.3em .95em .3em 1.2em}.t-seq.many .t-cell:first-child{padding-left:.6em}.t-seq.many .t-cell>span{width:1.6em;height:1.6em;font-size:1.3em}.t-seq.many .t-cell>b{font-size:1em}
.t-cell.to{grid-template-columns:auto 1fr auto}.t-cell>i{grid-column:3;grid-row:1/3;display:grid;place-items:center;width:1.9em;height:1.9em;margin-left:-.2em;border-radius:50%;border:2px solid var(--ds-accent);background:var(--ds-ink);overflow:hidden}.t-cell>i canvas{width:88%;height:88%;image-rendering:pixelated}
.t-seq.many .t-cell.to{grid-template-columns:auto 1fr}.t-cell>span{grid-column:1}.t-cell>b{grid-column:2;grid-row:1}.t-cell>small{grid-column:2;grid-row:2}.t-seq.tight .t-cell>b,.t-seq.tight .t-cell>small{grid-column:1}.t-seq.many .t-cell>i{grid-column:1;align-self:end;justify-self:end;width:1.35em;height:1.35em;margin:0 -.3em 0 0;border-width:1.5px}
.t-seq.tight .t-cell{grid-template-columns:1fr}.t-seq.tight .t-cell>span,.t-seq.tight .t-cell>i{display:none}
.t-cell small .m{font-weight:400;color:color-mix(in srgb,var(--ds-ivory) 74%,var(--ds-muted))}.t-cell .g{color:var(--ds-accent)}.t-cell .v{color:var(--ds-heal)}.t-cell .h{color:var(--ds-harm)}.t-cell .s{color:var(--ds-guard)}.t-cell .a{color:var(--ds-arcane)}
.t-cell .or{width:100%;font-weight:400;overflow:hidden;text-overflow:ellipsis}.t-cell.may{background:repeating-linear-gradient(115deg,color-mix(in srgb,var(--side) 27%,var(--ds-ink)) 0 9px,color-mix(in srgb,var(--side) 15%,var(--ds-ink)) 9px 18px)}
.t-cell .by{margin-left:.35em;color:var(--ds-guard);font-size:.92em}.t-cell .by .ds-ic{margin:0 .12em 0 0!important}
.t-cell.set{background:linear-gradient(90deg,color-mix(in srgb,var(--side) 38%,var(--ds-ink)),color-mix(in srgb,var(--side) 16%,var(--ds-ink)))}.t-cell.now{background:linear-gradient(90deg,color-mix(in srgb,var(--side) 58%,var(--ds-ink)),color-mix(in srgb,var(--side) 30%,var(--ds-ink)))}.t-cell.past{opacity:.45}
@keyframes t-won{0%{filter:brightness(2.4)}100%{filter:none}}.t-cell.won{--side:var(--ds-heal-fill);animation:t-won .45s ease-out}.t-cell.won>span,.t-cell.won>b{color:color-mix(in srgb,var(--ds-heal-fill) 35%,var(--ds-ivory))}html.cdt-reduced .t-cell.won{animation:none}
.t-say{display:flex;align-items:center;gap:.9em;height:1.75em;margin:.35em 0 .4em;overflow:hidden;white-space:nowrap}
.t-say b{font-weight:600}.t-say .n{font:400 1.18em/1.1 var(--ds-title);color:var(--ds-ivory)}.t-say .m{color:var(--ds-muted);overflow:hidden;text-overflow:ellipsis}.t-say .g{color:var(--ds-accent)}.t-say .v{color:var(--ds-heal)}.t-say .h{color:var(--ds-harm)}.t-say .s{color:var(--ds-guard)}.t-say .a{color:var(--ds-arcane)}
.t-say .sum{flex:none;margin-left:auto;display:flex;gap:.8em;font-weight:600}
.t-card .t-plan{display:flex;align-items:center;gap:.35em;overflow:hidden;text-overflow:ellipsis}
/* the chain under way: how many blows in a row, their total */
.t-combo{position:absolute;left:50%;top:calc(24px*var(--u));display:grid;justify-items:center;font:400 1em/1 var(--ds-title);color:var(--ds-ivory);transform:translateX(-50%) scale(var(--k,1));transform-origin:50% 0;opacity:0;transition:opacity .25s}
.t-combo.on{opacity:1}.t-top:has(.many)~.t-combo{top:calc(104px*var(--u));font-size:.78em}.t-combo::before{content:'';position:absolute;inset:-.9em -4.5em;z-index:-1;background:radial-gradient(50% 50%,color-mix(in srgb,var(--ds-ink) 78%,transparent),transparent)}
.t-combo b{font:400 3em/1 var(--ds-title);color:var(--ds-accent)}.t-combo span{margin-top:.12em;font-size:2.1em}.t-combo small{margin-top:.35em;font:600 1.05em/1.2 var(--ds-text);color:var(--ds-ivory);white-space:nowrap}.t-combo.cut b{color:var(--ds-harm)}
@keyframes t-up{0%{transform:translateX(-50%) scale(calc(var(--k,1)*1.35))}100%{transform:translateX(-50%) scale(var(--k,1))}}.t-combo.up{animation:t-up .22s ease-out}html.cdt-reduced .t-combo.up{animation:none}
/* a great blow on its way: what it is, when it falls, what stops it */
.t-alarm{position:absolute;left:50%;top:calc(12px*var(--u));width:min(40em,calc(100vw - 46em));transform:translateX(-50%);padding:.45em .9em .55em;text-align:center;background:color-mix(in srgb,var(--ds-harm-fill) 34%,var(--ds-ink));border:2px solid var(--ds-harm);border-radius:5px;box-shadow:0 0 1.6em color-mix(in srgb,var(--ds-harm-fill) 60%,transparent);transition:opacity .2s}
.t-alarm b{font:400 1.55em/1.1 var(--ds-title);color:var(--ds-ivory)}.t-alarm em{display:inline-block;margin-left:.6em;padding:.05em .55em;font:600 1em/1.35 var(--ds-text);color:var(--ds-ink);background:var(--ds-harm);border-radius:3px;vertical-align:.18em;white-space:nowrap}.t-alarm p{margin:.15em 0 0;line-height:1.25}.t-alarm p u{text-decoration:none;font-weight:700;color:var(--ds-harm)}
.t-alarm .how{display:flex;justify-content:center;flex-wrap:wrap;gap:.2em .9em;font-weight:600}.t-alarm .how span{display:flex;align-items:center;gap:.3em}.t-alarm .how .x{color:var(--ds-muted);font-weight:400}.t-alarm .how .ds-ic{color:var(--ds-accent)}.t-alarm .how .x .ds-ic{color:var(--ds-muted)}
.t-alarm.off{border-color:var(--ds-heal);background:color-mix(in srgb,var(--ds-heal-fill) 30%,var(--ds-ink));box-shadow:none}.t-alarm.off em{background:var(--ds-heal)}
@keyframes t-alarm{0%{transform:translateX(-50%) scale(1.12);filter:brightness(1.8)}100%{transform:translateX(-50%);filter:none}}.t-alarm.new{animation:t-alarm .4s ease-out}html.cdt-reduced .t-alarm.new{animation:none}
.t-foot>.t-alarm{top:auto;bottom:calc(100% - 2.2em);width:min(52em,calc(100vw - 1.5em));padding:.3em .8em .4em}.t-foot>.t-alarm p{display:inline;margin-left:.7em}.t-foot>.t-alarm>div:first-child{display:inline}.t-foot>.t-alarm .pre{display:none}.t-foot>.t-alarm b{font-size:1.35em}.t-foot>.t-alarm .how{margin-top:.15em}
.t-g.def{grid-auto-rows:minmax(0,1fr);height:7.1em}.t-g.def .t-tile{grid-template-columns:auto auto 1fr auto auto;grid-template-rows:1fr}.t-g.def .t-tile>.ds-ic{grid-row:1}.t-g.def .t-tile>b{grid-column:2;padding:0}.t-g.def .t-tile>small{grid-column:3}.t-g.def .t-tile>.t-pa{grid-column:4}.t-g.def .t-tile>kbd{grid-column:5;position:static}.t-deck.team .t-g.def small{display:none}.t-deck.team .t-g.def .t-tile>.t-pa{justify-self:end}@media (max-width:1100px){.t-g.def small{display:none}.t-g.def .t-tile>.t-pa{justify-self:end}}
/* the hint */
.t-hint{display:none;align-items:center;min-width:0;padding:0 .8em;color:var(--ds-ivory);background:color-mix(in srgb,var(--ds-accent) 20%,var(--ds-ink));border:1px solid var(--ds-accent);border-radius:3px;font-size:1.04em;line-height:1.1}.t-row0.hinted .t-hint{display:flex}.t-row0.hinted .t-keys,.t-row0.hinted .t-stop span{display:none}.t-row0.hinted{justify-content:flex-start;gap:.7em}
/* a narrow window */
@media (max-width:1100px){
.t-top{gap:.5em;padding-inline:12px}.t-side.many{gap:.3em}.t-side.many .t-card{width:calc((100vw - 24px - 1.7em)/6);grid-template-columns:1fr;padding:.35em .45em}.many .t-medal{display:none}.many .t-tag{font-size:.88em;left:0}.t-side.r.many .t-tag{right:0}.many .t-plan .ds-ic{display:none}
.t-tile{column-gap:.35em;padding:.2em .4em}.t-tile small u,.t-tile.go>small{display:none}.t-tile.go>kbd{top:auto;bottom:.2em;right:auto;left:2.1em}.t-tile>b{font-size:.95em}.t-tile>small{font-size:.92em}.many .t-tag u{display:none}.t-tile>.t-pa::before{content:attr(data-n)}.t-tile>.t-pa i:nth-child(n+2){display:none}
}
@media (max-width:860px){
.t-g.do{grid-template-columns:repeat(3,minmax(0,1fr))}
.t-top{gap:.5em;padding-inline:12px}.t-card{width:min(21em,calc(50vw - 18px))}
.t-foot{padding-inline:12px}.t-row0{height:auto;min-height:2em}.t-hint{padding:.25em .7em}.t-keys span:not(:nth-last-child(-n+1)){display:none}
.t-cell{column-gap:.4em;padding:.3em .95em .3em 1.15em}.t-cell:first-child{padding-left:.55em}.t-cell>span{font-size:1.2em}.t-seq.many .t-cell>span{font-size:1em}.t-seq.many .t-cell{padding-right:.7em}.t-cell>small,.t-seq.many .t-cell>b{font-size:.94em}
.t-deck.team{grid-template-columns:3fr 1.1fr}.t-g.team{grid-column:1/-1;grid-auto-rows:1.35em}.t-hero{grid-template-columns:auto auto auto;grid-template-rows:auto;justify-content:center;align-items:center;column-gap:.6em}.t-hero .t-mf{width:1.9em;height:1.9em}
.t-top:not(:has(.many))~.t-combo{top:calc(128px*var(--u));font-size:.8em}.t-say{height:auto;min-height:1.75em}.t-say .m{white-space:normal;line-height:1.1}.t-figs{gap:.3em}
}
/* the preparation: what each hero brings */
.t-box.wide{width:min(74em,calc(100vw - 1.5em))}.t-prep{display:grid;grid-template-columns:repeat(4,1fr);gap:.5em;margin-top:.6em}.t-prep>div{display:flex;align-items:center;gap:.5em;min-width:0;min-height:2.5em;padding:.3em .6em;border:1px solid var(--tint,var(--ds-line));border-radius:4px;background:color-mix(in srgb,var(--tint,var(--ds-ink)) 24%,var(--ds-ink))}.t-prep>div.free{border-style:dashed;color:var(--ds-muted)}.t-prep b{font:400 1.08em/1.1 var(--ds-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.t-prep .ds-ic{flex:none;width:1.25em;height:1.25em}
.t-prep.sack>div{padding:.3em .6em}.t-prep.sack b{flex:none}.t-prep .t-n{margin-left:auto}.t-prep small{color:var(--ds-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t-prep+.t-opts{margin-top:.6em!important}.t-box.wide>div:last-of-type{margin-top:.9em!important}.t-prep>.bag{border-width:1px 1px 1px 4px}
.c-ultime{--tint:var(--ds-accent)}.c-super{--tint:var(--ds-arcane-fill)}.c-technique{--tint:var(--ds-harm-fill)}.c-def{--tint:var(--ds-guard-fill)}.c-soin{--tint:var(--ds-heal-fill)}.c-objet{--tint:color-mix(in srgb,var(--ds-accent) 45%,var(--ds-heal-fill))}
.t-opt.pick{border-left-color:color-mix(in srgb,var(--tint) 55%,var(--ds-ink))}.t-opt.pick b{display:flex;align-items:center;gap:.4em;font-size:1.1em}.t-opt.pick .ds-ic{flex:none;width:1.1em;height:1.1em}.t-opt.pick .t-pa,.t-opt.pick .t-n{margin-left:auto}.t-opt.pick.on{border-color:var(--tint);border-left-color:var(--tint);background:color-mix(in srgb,var(--tint) 34%,var(--ds-ink))}.t-opt.pick:not(.on) b,.t-opt.pick:not(.on) small{opacity:.82}.t-opt .ok{display:inline-block;width:1.1em;color:var(--ds-ivory)}
.t-opt.hero b{display:flex;align-items:center;gap:.5em}.t-opt.hero canvas{width:1.9em;height:1.9em;image-rendering:pixelated}
.t-box.wide .t-opts{margin-top:.25em}.t-box.wide h2{margin:.6em 0 .15em}.t-box.wide h2 small{font:400 .84em/1.2 var(--ds-text);color:var(--ds-muted);margin-left:.5em}.t-box.wide .t-opt{padding:.42em .7em}.t-box.wide .t-opt.go{margin-top:0}.t-warn{height:1.4em;margin:.35em 0 0!important;text-align:center;color:var(--ds-harm)}
@media (max-width:860px){.t-box.wide{padding:.8em .9em}.t-box.wide .t-opts:not(.heroes){grid-auto-flow:row;grid-template-columns:1fr 1fr;gap:.4em}.t-prep:not(.sack){display:none}.t-prep.sack{grid-template-columns:1fr 1fr}.t-box.wide .t-opts.last{grid-template-columns:1fr 1.4fr 1fr}.t-box.wide .t-opts.heroes{gap:.4em}}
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
.t-figs{display:grid;grid-template-columns:repeat(5,1fr);gap:.6em;margin:1em 0;text-align:center}.t-figs b{display:block;font:400 1.75em/1.1 var(--ds-title)}.t-figs span{color:var(--ds-muted)}
.t-black{position:fixed;inset:0;z-index:40;background:var(--ds-ink);transition:opacity .28s;pointer-events:none}.t-black.off{opacity:0}
.t-load{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:.7em}.t-load b{font:400 2.1em/1.1 var(--ds-title)}.t-load i{display:block;height:2px;background:var(--ds-line)}.t-load i::before{content:'';display:block;height:100%;width:calc(var(--p,0)*100%);background:var(--ds-accent)}
${PAD_CSS}
#tac kbd.pad{min-width:28px;line-height:26px}
`;

export interface Tile { id: string; group: 'do' | 'def'; cls: string; icon: IconName; name: string; small: string; /** the points it gives when it lands, or holds a blow */ gain?: number; cost: number; cap: Cmd | null; digit?: number; /** an item: how many are left; the bag: how many it holds */ left?: number; /** no action of its own: opens the bag, closes it, takes the last action back */ does?: 'sac' | 'fermer' | 'annuler'; choice: (tgt: number, ally?: number) => Action | null }
const ICON: Record<string, IconName> = { attaque: 'offensive', elan: 'swords', k_sunder: 'open', m_shoulder: 'open', k_feint: 'boost', t3: 'brk', b_daze: 'brk', c_topple: 'brk', t4: 'crown', m_smite: 'crown', m_aegis: 'ward', c_bash: 'ward', k_cry: 'boost', q_remedy: 'heal', c_brink: 'heart', m_prayer: 'support', n_wind: 'dawn', baume: 'heal', fiole: 'star', sels: 'dawn', huile: 'swords' };
export const iconOf = (id: string): IconName => ICON[id] ?? 'offensive';
/** the colour of a skill's card */
export const toneOf = (id: string): string => { const m = MOVES[id]; return m.rank === 'objet' ? 'objet' : m.ward ? 'def' : m.care ? (m.care.boost ? 'super' : 'soin') : m.rank; };
const el = (cls: string, html = ''): HTMLDivElement => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
const gems = (n: number): string => `<span class="t-pa">${[0, 1, 2, 3].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}<b>${n}</b></span>`;
/** the bag */
const SACK = '<svg class="ds-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1h6l-1 2.600H6zM5.600 4.600h4.800C13 6.600 14.500 9 14.500 11.400 14.500 14 12.500 15 8 15S1.500 14 1.500 11.400C1.500 9 3 6.600 5.600 4.600z"/></svg>';
/** the points an action gives, drawn as the ones it costs: a green square with a plus for each */
export const gain = (n: number): string => (n ? `<span class="t-pa gain" aria-label="rapporte ${n} PA">${'<i></i>'.repeat(n)}</span>` : '');
export const price = (n: number): string => (n ? `<span class="t-pa" data-n="${n}" aria-label="${n} PA">${'<i class="on"></i>'.repeat(n)}</span>` : '');
const ST: Record<string, { icon: IconName; text: string }> = { garde: { icon: 'defensive', text: 'Se garde' }, esquive: { icon: 'dodge', text: 'Esquive le 1er coup' }, ward: { icon: 'ward', text: 'Se protège' } };
/** the drawing of each way to meet a blow, on the commands and on the blows it answers */
const BY: Record<Cover, IconName> = { garde: 'defensive', parade: 'swords', esquive: 'dodge' };
const WON = { parade: 'Parade : +1', rupture: 'Rupture : +1', ko: 'K.O. : +1' } as const;
const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n > 1 ? many : one}`;
type Of<T extends Ev['type']> = Ev & { type: T };
const all = <T extends Ev['type']>(L: readonly Ev[], type: T): Of<T>[] => L.filter((e) => e.type === type) as Of<T>[];
/** how a doubtful blow may end */
const WAY: Record<string, string> = { touche: 'pris', garde: 'gardé', parade: 'paré', esquive: 'évité' };
/** a place of the strip: played, foreseen, or still to fill */
type Shown = { c: Cell; at: 'set' | 'hand' | 'next'; /** played or being played: nothing is hidden any more */ seen?: boolean };

export class Hud {
  readonly root = el(''); private play = el('t-play off'); private top = el('t-top'); private heads = el('t-heads'); private foot = el('t-foot'); private hint = el('t-hint'); private combo = el('t-combo', '<b></b><span></span><small></small>');
  private alarm = el('t-alarm hide'); private alarmSig = '';
  private stop = el('t-stop'); private seq = el('t-seq'); private say = el('t-say'); private deck = el('t-deck'); private keys = el('t-keys');
  private cards = new Map<string, HTMLElement>(); private over = new Map<string, HTMLElement>(); private tilesEl: HTMLElement[] = []; tiles: Tile[] = []; private sig = ''; private seqSig = '';
  private pops: Array<{ e: HTMLElement; key: string; t: number; n: number; h: number }> = []; private scale = 1; private hinted = new Set<HintId>(); private read = false; private hintNow: HintId | null = null;
  /** the actions given for this exchange, the exchange as they make it; the one being played, which place it has reached */
  given: Action[] = []; at: Look | null = null; private playing: Cell[] | null = null; private left: State['seq'] = []; private planned: State | null = null; private now = -1;
  /** the blows landed in a row, their damage; how long the counter stays */
  private run = { n: 0, dmg: 0, left: 0 }; last = '';
  /** the hero whose commands are shown */
  who = 0; /** the hero a care goes to */ ally = 0; /** a card pressed */ onCard: (side: string, i: number) => void = () => {}; onHero: (i: number) => void = () => {};
  onHover: (i: number) => void = () => {}; onClick: (i: number) => void = () => {};
  constructor(private input: Input, private face: (who: string) => HTMLCanvasElement | null, private head: (key: string, up?: number) => { x: number; y: number }) {
    this.root.id = 'tac'; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const row0 = el('t-row0'); row0.append(this.stop, this.hint, this.keys); this.foot.append(row0, this.seq, this.say, this.deck); this.play.append(this.heads, this.top, this.combo, this.alarm, this.foot); this.root.append(this.play); document.body.append(this.root);
    const size = (): void => { document.documentElement.style.setProperty('--u', Math.max(1, Math.min(1.7, Math.min(innerWidth / 1280, innerHeight / 720))).toFixed(3)); };
    size(); addEventListener('resize', () => { size(); this.sig = ''; });
  }
  portrait(who: string, mirror = false): HTMLCanvasElement { const c = document.createElement('canvas'), f = this.face(who); c.width = f?.width ?? 1; c.height = f?.height ?? 1; const x = c.getContext('2d')!; if (mirror) { x.translate(c.width, 0); x.scale(-1, 1); } if (f) x.drawImage(f, 0, 0); return c; }
  show(on: boolean): void { this.play.classList.toggle('off', !on); }
  /** the exchange plays: the commands leave, only its places stay, thin, at the very foot of the screen */
  watch(on: boolean): void { if (this.play.classList.contains('run') === on) return; this.play.classList.toggle('run', on); this.foot.style.transform = on ? `translateY(${this.foot.offsetHeight - this.seq.offsetTop - this.seq.offsetHeight - 12 * this.u()}px)` : ''; }
  refresh(): void { this.sig = ''; this.seqSig = ''; }
  refuse(i: number): void { const e = this.tilesEl[i]; if (!e) return; e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); }
  private u(): number { return Number(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 1; }

  /** the fighters of a trial */
  build(s: State): void {
    this.cards.clear(); this.over.clear(); this.top.innerHTML = ''; this.heads.innerHTML = ''; this.seq.innerHTML = ''; this.pops = []; this.hinted.clear(); this.read = false; this.chosen(); this.given = []; this.at = null; this.playing = null; this.run = { n: 0, dmg: 0, left: 0 }; this.last = ''; this.combo.className = 't-combo'; this.who = 0; this.refresh();
    const L = el(`t-side l${s.P.length > 1 ? ' many' : ''}`), R = el(`t-side r${s.E.length > 1 ? ' many' : ''}`); this.top.append(L, R);
    for (const f of [...s.P, ...s.E]) {
      const c = el('t-card', '<div class="t-medal"></div><div><div class="t-nm"><span></span><em></em></div><div class="t-hp"><u></u><i></i></div><div class="t-gauge" title="Rupture"><i></i></div><div class="t-meta"></div></div><div class="t-tag hide"></div>');
      c.querySelector('.t-medal')!.append(this.portrait(f.def.id, f.side === 'E')); c.querySelector('.t-nm span')!.textContent = f.def.name;
      c.addEventListener('click', () => this.onCard(f.side, f.i)); this.cards.set(`${f.side}${f.i}`, c); if (f.side === 'P') L.prepend(c); else R.append(c); // on the left as they stand: the one nearest the middle last
      const h = el('t-head hide'); this.over.set(`${f.side}${f.i}`, h); this.heads.append(h);
    }
  }
  /** a choice opens, after these actions, for this hero */
  open(s: State, given: Action[], who: number): void { this.bag = false; this.given = given; this.at = foresee(s, given); this.who = who; this.playing = null; this.planned = null; this.tiles = this.commands(); this.sig = ''; }
  /** the exchange leaves; `left`: the places still to come, when it stops before its end */
  leave(s: State, cells: Cell[], left: State['seq']): void { if (!s.cur) { this.run = { n: 0, dmg: 0, left: 0 }; this.sum = { dmg: 0, got: 0, hits: 0, words: [] }; this.now = -1; } this.playing = cells; this.left = left; this.planned = s; this.at = null; this.given = []; this.seqSig = ''; }
  private sum = { dmg: 0, got: 0, hits: 0, words: [] as string[] };

  /** the command under the hand */
  private hand = 0;
  /** the bag is open: its items stand where the skills were */
  bag = false;
  sack(on: boolean): void { this.bag = on; this.tiles = this.commands(); this.sig = ''; }
  /** the hero's commands, all of them: what cannot be done says why */
  commands(): Tile[] {
    const p = this.at!.s.P[this.who], by = p.i, bag = this.at!.s.bag, out: Tile[] = [];
    (this.bag ? Object.keys(bag) : kitOf(p)).forEach((id, i) => { const m = MOVES[id]; out.push({ id, group: 'do', cls: toneOf(id), icon: iconOf(id), left: bag[id], name: m.name, small: m.ward ? 'protège' : m.care ? m.short! : `${Math.round(m.dmg * p.def.atk)} dégâts`, gain: m.gain, cost: m.cost, cap: null, digit: i + 1, choice: (tgt, ally = by) => ({ k: 'coup', by, move: id, tgt: !m.care ? tgt : m.care.who === 'allie' ? ally : by }) }); });
    if (this.bag) out.push({ id: 'fermer', group: 'do', cls: 'go', icon: 'exit', name: 'Fermer', small: 'revenir', cost: 0, cap: 'undo', does: 'fermer', choice: () => null });
    else out.push({ id: 'sac', group: 'do', cls: 'objet', icon: 'support', name: 'Objets', small: 'ouvrir le sac', left: Object.values(bag).reduce((u, n) => u + n, 0), cost: 0, cap: 'bag', digit: 6, does: 'sac', choice: () => null });
    if (this.given.length && !this.bag) out.push({ id: 'annuler', does: 'annuler', group: 'do', cls: 'go', icon: 'exit', name: 'Reprendre', small: 'la dernière', cost: 0, cap: 'undo', choice: () => null });
    const how = (k: Cover, cap: Cmd, small: string): void => { out.push({ id: k, group: 'def', cls: 'def', icon: BY[k], name: COVERS[k].name, small, cost: COVER[k], gain: k === 'garde' ? RULES.guardGain : undefined, cap, choice: () => ({ k, by }) }); };
    // against a blow that may be one of two, a cover that answers one only says so
    const n = comes(this.at!), K = n && !hidden(this.at!.s) ? maybe(this.at!.s, n).map((m) => seen(this.at!.s, n, m)) : [], some = (f: (k: (typeof K)[number]) => boolean, word: string): string => (K.length > 1 && K.some(f) && !K.every(f) ? 'peut-être' : word);
    how('garde', 'guard', some((k) => k.guard, `retient ${Math.round(100 * (K.length && K.every((k) => MOVES[k.move].crush) ? 1 - RULES.guardGreat : p.def.cut))} %`)); how('parade', 'parry', some((k) => k.parry, 'arrête')); how('esquive', 'dodge', some((k) => k.dodge, 'évite'));
    return out;
  }
  /** the deck drawn for the choice at hand */
  private draw(s: State): void {
    this.deck.innerHTML = ''; this.deck.classList.toggle('team', s.P.length > 1); this.tilesEl = [];
    const G = { do: el('t-g do'), def: el('t-g def') }, L = this.at!, aim = alive(L.s.E)[0]?.i ?? 0;
    this.tiles.forEach((t, i) => {
      const a = t.choice(aim, this.ally), no = a ? refusal(L, a) : t.does === 'sac' && !t.left ? 'vide' : null, who = L.s.P[this.who], why = no === 'pa' ? `${who.pa} sur ${t.cost}` : no ? WHY_SHORT[no] : t.small, cap = t.cap ? this.input.cap(t.cap) : '';
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = `t-tile ${t.cls}${no ? ' off' : ''}${cap ? ' cap' : t.digit && !this.input.pad ? ' num' : ''}`; b.setAttribute('aria-disabled', String(!!no)); b.dataset.id = t.id;
      b.innerHTML = `${t.does === 'sac' ? SACK : icon(t.icon)}<b></b><small></small>${t.left === undefined ? (t.gain ? gain(t.gain) : price(t.cost)) : `<span class="t-n">×${t.left}</span>`}${cap || (t.digit && !this.input.pad ? `<span class="dg">${t.digit}</span>` : '')}`;
      b.querySelector('b')!.textContent = t.name; b.querySelector('small')!.textContent = why;
      b.addEventListener('pointermove', (e) => { if (e.movementX || e.movementY) this.onHover(i); }); b.addEventListener('click', () => this.onClick(i));
      G[t.group].append(b); this.tilesEl.push(b);
    });
    if (s.P.length > 1) {
      const T = el('t-g team', `<span>${this.input.cap('hero-')}</span>`);
      for (const f of [...L.s.P].reverse()) {
        const b = document.createElement('button'), up = able(f); b.type = 'button'; b.tabIndex = -1; b.className = `t-hero${f.i === this.who ? ' on' : ''}${up ? '' : ' off'}`; b.dataset.hero = String(f.i);
        b.innerHTML = `<span class="t-mf"></span><b>${f.def.name}</b>${up ? gems(f.pa) : `<small>${f.hp > 0 ? 'en rupture' : 'K.O.'}</small>`}`; b.querySelector('.t-mf')!.append(this.portrait(f.def.id)); b.addEventListener('click', () => this.onHero(f.i)); T.append(b);
      }
      T.insertAdjacentHTML('beforeend', `<span>${this.input.cap('hero')}</span>`); this.deck.append(T);
    }
    this.deck.append(G.do, G.def);
  }
  private keysFor(s: State, last: boolean): void { this.keys.innerHTML = `<span>${this.input.pad ? 'Croix directionnelle' : 'Flèches'} choisir</span><span>${this.input.cap('confirm')} ${last ? 'lancer' : 'valider'}</span>${s.P.length > 1 ? `<span>${this.input.cap('hero')} héros</span>` : ''}${s.E.length > 1 ? `<span>${this.input.cap('target')} cible</span>` : ''}<span>${this.input.cap('pause')} pause</span>`; }
  /** the tile a direction leads to, by the boxes on the screen */
  step(i: number, d: 'up' | 'down' | 'left' | 'right'): number {
    const from = this.tilesEl[i]?.getBoundingClientRect(); if (!from) return 0;
    let best = i, top = Infinity; const cx = (from.left + from.right) / 2, cy = (from.top + from.bottom) / 2;
    this.tilesEl.forEach((e, j) => { if (j === i) return; const r = e.getBoundingClientRect(), dx = (r.left + r.right) / 2 - cx, dy = (r.top + r.bottom) / 2 - cy, along = d === 'left' ? -dx : d === 'right' ? dx : d === 'up' ? -dy : dy, off = Math.abs(d === 'left' || d === 'right' ? dy : dx); if (along < 8) return; const v = along + off * 3; if (v < top) { top = v; best = j; } });
    return best;
  }

  // ---------------------------------------------------------------- every frame
  frame(pb: Playback, dt: number, c: { ready: boolean; sel: number; tgt: number }): void {
    const s = pb.shown, live = pb.live, ready = c.ready && !!this.at, sig = `${ready}|${live.count}|${live.round}|${this.input.pad}|${JSON.stringify(this.given)}|${this.who}|${this.ally}|${!!live.cur}`;
    if (sig !== this.sig) { this.sig = sig; if (ready) this.draw(live); this.deck.classList.toggle('wait', !ready); this.say.dataset.s = ''; }
    this.hand = c.sel; this.tilesEl.forEach((e, i) => e.classList.toggle('sel', ready && i === c.sel));
    const a = ready && this.tiles[c.sel] ? this.tiles[c.sel].choice(c.tgt, this.ally) : null, no = a ? refusal(this.at!, a) : null, tended = a?.k === 'coup' && s.P.length > 1 && MOVES[a.move].care?.who === 'allie' ? a.tgt : -1, aiming = a?.k === 'coup' && !MOVES[a.move].all && isBlow(MOVES[a.move]);
    for (const f of [...s.P, ...s.E]) this.card(pb, f, ready && (f.side === 'P' ? tended === f.i : aiming && c.tgt === f.i && s.E.length > 1), ready && s.P.length > 1 && f.side === 'P' && f.i === this.who);
    if (!ready) this.warn(live, null); if (ready) this.strip(live, a, no, c.tgt); else if (this.playing) this.played();
    this.scale = this.u(); this.headsOf(s, ready, c.tgt, aiming); this.count(dt);
    for (const p of this.pops) { p.t += dt; const h = this.head(p.key), k = p.t / 0.95, u = this.scale, y = Math.max(h.y + 74 * u, 236 * u) - p.n * 34 * u - 40 * u * (1 - Math.pow(1 - Math.min(1, k), 3)); p.e.style.transform = `translate(${h.x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; p.e.style.opacity = String(k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) / 0.3)); if (k >= 1) p.e.remove(); }
    this.pops = this.pops.filter((p) => p.t < 0.95);
    if (ready) this.hints(live);
  }
  private card(pb: Playback, f: Fighter, aim: boolean, me: boolean): void {
    const e = this.cards.get(`${f.side}${f.i}`)!, s = pb.shown, g = pb.gauge(f), team = s.E.length > 1;
    e.classList.toggle('me', me); e.classList.toggle('dead', f.hp <= 0); e.classList.toggle('aim', aim);
    e.querySelector('.t-nm em')!.textContent = f.hp > 0 ? String(f.hp) : 'K.O.'; const w = `${(100 * f.hp) / f.max}%`; for (const q of ['i', 'u']) (e.querySelector(`.t-hp ${q}`) as HTMLElement).style.width = w;
    const G = e.querySelector('.t-gauge') as HTMLElement; G.classList.toggle('hot', g >= 0.7); (G.firstElementChild as HTMLElement).style.width = `${(g * 100).toFixed(0)}%`;
    const meta = e.querySelector('.t-meta') as HTMLElement, P = f.side === 'E' ? s.plans[f.i] : null, n = P ? s.seq.filter((c) => c.side === 'E' && c.i === f.i).length : 0;
    const then = n && P?.stance && !hidden(s) ? (team ? `, ${plural(n, 'coup')}` : ', puis frappe') : '';
    const wait = RULES.read - s.count + (s.cur ? 1 : 0), idea = !P || f.hp <= 0 ? null : hidden(s) && !P.stance && f.broken <= 0 && !s.still.includes(f.i) ? (wait > 0 ? { icon: 'open' as IconName, text: team ? `Jeu lu dans ${wait}` : `Son jeu se lit dans ${plural(wait, 'échange')}` } : null) : P.stance ? { icon: ST[P.stance].icon, text: `${(team || then) && P.stance !== 'ward' ? (P.stance === 'garde' ? (team && then ? 'Garde' : 'Se garde') : 'Esquive') : team && then ? 'Protégé' : ST[P.stance].text}${then}` } : P.charge ? { icon: 'brk' as IconName, text: team ? 'Prépare' : `Prépare ${moveName(P.charge)}` } : n ? { icon: 'offensive' as IconName, text: team ? plural(n, 'coup') : n > 1 ? 'Frappe deux fois' : 'Frappe une fois' } : { icon: 'moon' as IconName, text: f.broken > 0 || s.still.includes(f.i) ? 'Hors jeu' : 'Observe' };
    const sig = idea ? idea.text : `${f.pa}`; if (meta.dataset.s !== sig) { meta.dataset.s = sig; meta.innerHTML = f.side === 'P' ? `${gems(f.pa)}<span class="pl">PA</span>` : idea ? `<span class="t-plan">${icon(idea.icon)}${idea.text}</span>` : ''; }
    const tag = e.querySelector('.t-tag') as HTMLElement, st = f.hp <= 0 ? null : f.broken > 0 ? ['Rupture', 'arcane'] : f.open > 0 ? [`À découvert : ${plural(f.open, 'coup')}`, 'accent'] : f.ward > 0 ? ['Protection', 'guard'] : f.mad && f.ward <= 0 && !f.boost ? ['Enragé', 'harm'] : f.boost ? [`${f.boost.x >= 1 ? 'Coups × 2' : 'Renfort'} : ${plural(f.boost.n, 'échange')}`, 'accent'] : f.regen ? [`Se soigne : ${plural(f.regen.n, 'échange')}`, 'heal'] : null;
    tag.classList.toggle('hide', !st); if (st) { const [a, z] = st[0].split(' : '); if (tag.dataset.s !== st[0]) { tag.dataset.s = st[0]; tag.innerHTML = z ? `${a}<u> : ${z}</u>` : a; } tag.style.setProperty('--tc', `var(--ds-${st[1]})`); }
  }
  private headsOf(s: State, ready: boolean, tgt: number, aiming: boolean): void {
    const put: Array<{ x: number; y: number; w: number }> = [], q = ready ? this.at!.run.q : [];
    for (const p of s.P) {
      const h = this.over.get(`P${p.i}`)!, mine = ready && s.P.length > 1 && p.i === this.who, hit = s.P.length > 1 && !hidden(s) && p.hp > 0 && q.some((c) => c.side === 'E' && !c.gone && c.tgt === p.i), busy = (!mine && !hit) || this.pops.some((x) => x.key === `P${p.i}`); h.classList.toggle('hide', busy); if (busy) continue;
      const sig = `${hit}|${mine}`; if (h.dataset.s !== sig) { h.dataset.s = sig; h.innerHTML = `${hit ? icon('offensive') : ''}<span>${hit ? 'en danger' : p.def.name}</span>`; h.classList.toggle('mine', mine); }
      const at = this.head(`P${p.i}`); h.style.transform = `translate(${at.x.toFixed(1)}px,${Math.max(at.y - 6, 158 * this.scale).toFixed(1)}px) translate(-50%,-100%)`;
    }
    for (const e of s.E) {
      const h = this.over.get(`E${e.i}`)!, P = s.plans[e.i], up = e.hp > 0 && e.broken <= 0, aim = ready && aiming && s.E.length > 1 && tgt === e.i && e.hp > 0, own = (hidden(s) ? [] : q.filter((c) => c.side === 'E' && c.i === e.i && !c.gone)) as Array<State['seq'][number] & { side: 'E' }>;
      const sure = own.filter((c) => !c.maybe), soon = !!P.charge && !hidden(s), big = soon || sure.some((c) => heavy(c.move)), text = !up || !ready ? '' : soon ? 'au prochain' : own.length ? (big ? 'gros coup' : own.length > sure.length ? 'coup incertain' : plural(own.length, 'coup')) : P.stance === 'garde' ? 'en garde' : P.stance === 'esquive' ? 'esquive' : '';
      const busy = (!text && !aim) || this.pops.some((p) => p.key === `E${e.i}`); h.classList.toggle('hide', busy); if (busy) continue;
      const sig = `${text}|${big}|${P.stance}`; if (h.dataset.s !== sig) { h.dataset.s = sig; h.innerHTML = `${text && (own.length || soon) ? icon(big ? 'brk' : 'offensive') : ''}${text && (P.stance === 'garde' || P.stance === 'esquive') ? icon(ST[P.stance].icon) : ''}<span>${text || 'cible'}</span>`; h.classList.toggle('soon', big); }
      h.classList.toggle('aim', aim); const at = this.head(`E${e.i}`), w = h.offsetWidth, x = Math.min(window.innerWidth - w / 2 - 8, Math.max(w / 2 + 8, at.x)); let y = Math.max(at.y - 6, 158 * this.scale);
      while (put.some((q) => Math.abs(q.x - x) < (q.w + w) / 2 + 4 && Math.abs(q.y - y) < 30 * this.scale)) y += 31 * this.scale;
      put.push({ x, y, w }); h.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
    }
  }

  // ---------------------------------------------------------------- the exchange, place by place
  private cell(cls: string, face: HTMLElement | string, name: string, sub: Array<[string, string]>, after = ''): HTMLElement {
    const d = el(`t-cell ${cls}`, '<span></span><b></b><small></small>'), sp = d.querySelector('span')!; if (typeof face === 'string') sp.innerHTML = face; else sp.append(face);
    d.querySelector('b')!.textContent = name; if (after) d.querySelector('b')!.insertAdjacentHTML('beforeend', after); const q = d.querySelector('small')!; sub.forEach(([c, t]) => { const x = document.createElement('span'); if (c) x.className = c; if (c === 'pa') x.innerHTML = gain(Number(t)); else x.textContent = t; q.append(x); }); return d;
  }
  private next(c: State['seq'][number]): Cell { return c.side === 'P' ? { side: 'P', bonus: c.bonus, a: null, lost: false, ev: [] } : { side: 'E', i: c.i, move: c.move, tgt: c.tgt, maybe: c.maybe, p: c.p, erased: !!c.gone, ev: [] }; }
  /** the strip while choosing: what has been played when the exchange has stopped, what is given, what is under the hand, what is still to come */
  private strip(s: State, a: Action | null, no: ReturnType<typeof refusal>, tgt: number): void {
    const sig = `${s.round}|${s.count}|${JSON.stringify(this.given)}|${JSON.stringify(a)}|${this.tiles[this.hand]?.does}|${no}|${this.input.pad}|${!!s.cur}`; if (sig === this.seqSig) return; this.seqSig = sig;
    const base = this.at!, L = a && !no ? give(base, a) : base, n = base.run.cells.length, past = s.cur?.cells.length ?? 0, now: Shown[] = L.run.cells.map((c, i) => ({ c, at: i === n ? 'hand' : 'set', seen: i < past }));
    for (const c of L.done ? [] : L.run.q) now.push({ at: 'next', c: this.next(c) });
    // places lost to come, on the first of the player's still to fill
    let lost = L.done ? 0 : L.run.lost; for (const x of now) if (x.at === 'next' && x.c.side === 'P' && lost > 0) { lost--; x.c.lost = true; }
    this.lay(s, L.s, now, a && !no ? -1 : n); [...this.seq.children].forEach((c, i) => c.classList.toggle('past', i < past));
    this.warn(s, L); this.header(s, L, now); this.words(s, a, no, tgt, L); this.keysFor(s, L.done);
  }
  /** the strip while it plays: what it was thought to be, then, place by place, what it is */
  private played(): void {
    const s = this.planned!, sig = `joue|${s.round}|${this.now}`; if (sig === this.seqSig) return; this.seqSig = sig;
    this.lay(s, s, [...this.playing!.map((c, i): Shown => (i <= this.now ? { c, at: 'set', seen: true } : { at: 'next', c: c.side === 'P' ? { ...c, a: c.a ?? c.miss ?? null, lost: false, ev: [] } : { ...c, erased: false, ev: [] } })), ...this.left.filter((c) => c.side === 'E' || !c.bonus || this.now >= this.playing!.length - 1).map((c): Shown => ({ at: 'next', c: this.next(c) }))], -1);
    this.stop.className = 't-stop run'; this.stop.innerHTML = '<b>Enchaînement</b>'; this.say.innerHTML = ''; this.keys.innerHTML = '';
    [...this.seq.children].forEach((c, i) => { c.classList.toggle('now', i === this.now); c.classList.toggle('past', i < this.now); });
  }
  private lay(s: State, f: State, L: Shown[], wait: number): void {
    this.seq.innerHTML = ''; let k = 0; const later = hidden(s) ? -1 : s.plans.findIndex((q, i) => q.charge && s.E[i].hp > 0), n = L.length + (later >= 0 ? 1 : 0); this.seq.classList.toggle('many', n > 5 || (n > (innerWidth <= 860 ? 3 : 4) && s.P.length > 1)); this.seq.classList.toggle('tight', n > 7);
    L.forEach((x, i) => { const c = x.c, d = c.side === 'P' ? this.mine(s, c, ++k, x.at, i === wait, f.over === 0 && !f.P.some(able), !!x.seen || !hidden(s) || !L.slice(0, i).some((y) => y.c.side === 'E' && !y.seen)) : this.theirs(s, c, x, L[i + 1]?.c); if (x.at === 'hand') d.classList.add('now'); this.seq.append(d); });
    if (later >= 0) { const e = s.E[later], w = seen(s, { i: later, tgt: 0 }, s.plans[later].charge!), gone = !f.charged[later]; this.seq.append(this.cell(`later${gone ? ' none' : ''}`, this.portrait(e.def.id, true), moveName(w.move), gone ? [['g', 'effacé']] : [['h', s.P.length > 1 ? `−${Math.round(MOVES[w.move].crush! * 100)} %` : `−${w.dmg}`], ['m', 'au prochain']])); }
  }
  private mine(s: State, c: Cell & { side: 'P' }, n: number, at: Shown['at'], wait: boolean, down: boolean, sure: boolean): HTMLElement {
    const team = s.P.length > 1, a = c.a, L = c.ev, won = c.bonus ? ' won' : '', face = (x: Action | null | undefined): HTMLElement | string => (team && x ? this.portrait(s.P[x.by].def.id) : `<em>${n}</em>`), called = (x: Action): string => (x.k === 'coup' ? moveName(x.move) : COVERS[x.k].name);
    if (c.lost) return this.cell('p none', face(c.miss), c.miss ? called(c.miss) : 'Perdue', [['h', c.miss ? 'action perdue' : down ? 'en rupture' : 'coup reçu']]);
    if (!a) return this.cell(`p${won}${wait || c.bonus ? '' : at === 'next' ? ' none' : ''}`, face(null), c.bonus ? WON[c.bonus] : `Action ${n}`, [['m', c.bonus ? 'une action de plus' : wait ? 'à choisir' : 'ensuite']]);
    if (at === 'next') return this.cell(`p set${won}`, face(a), called(a), [['m', 'ensuite']]);
    const sub: Array<[string, string]> = [], B = all(L, 'blow').filter((e) => e.side === 'P'), dmg = B.reduce((u, e) => u + e.dmg, 0), S = all(L, 'state').filter((e) => e.side === 'E'), link = Math.max(0, ...B.map((e) => (e.res === 'touche' ? e.link : 0)));
    if (B.length) { if (B.every((e) => e.res === 'esquive')) sub.push(['h', 'esquivé']); else { sub.push([B.some((e) => e.crit) ? 'g' : '', `−${dmg}`]); if (B.some((e) => e.res === 'garde')) sub.push(['s', 'gardé']); } }
    if (all(L, 'ko').some((e) => e.side === 'E')) sub.push(['g', 'K.O.']);
    // what a care gives, unless a blow nobody can judge may come before it
    const T = all(L, 'care'), M = a.k === 'coup' && MOVES[a.move].care ? MOVES[a.move] : null;
    if (M) { const hp = T.reduce((u, e) => u + e.hp, 0); if (sure) { if (hp) sub.push(['v', `+${hp} PV`]); if (T.some((e) => e.pa)) sub.push(['pa', String(T[0].pa)]); if (T.some((e) => e.raised)) sub.push(['v', 'relève']); if (T.some((e) => e.gauge)) sub.push(['v', 'jauge vidée']); } if (!sub.length) sub.push([T.length || !sure ? 'v' : 'm', T.length || !sure ? M.short! : 'pour rien']); }
    if (S.some((e) => e.what === 'break')) sub.push(['a', 'rupture']); else { if (S.some((e) => e.what === 'cut')) sub.push(['g', 'efface']); if (S.some((e) => e.what === 'open')) sub.push(['g', 'ouvre']); }
    if (link) sub.push(['g', `suite ×${(1 + RULES.link * Math.min(RULES.linkMax, link)).toFixed(2).replace('.', ',').replace(/0$/, '')}`]);
    const earned = B.reduce((u, e) => u + e.gain, 0); if (earned) sub.push(['pa', String(earned)]); if (B.some((e) => e.crit)) sub.push(['g', 'critique']);
    if (!sub.length) sub.push(['m', a.k === 'garde' ? (team ? (innerWidth <= 860 ? 'couvre tous' : 'couvre l’équipe') : 'reçoit ce qui suit') : a.k === 'parade' ? 'arrête ce qui suit' : a.k === 'esquive' ? 'évite ce qui suit' : 'protège l’équipe']);
    const d = this.cell(`p set${won}`, face(a), called(a), sub);
    if (team && M && M.care!.who === 'allie' && (a as { tgt: number }).tgt !== a.by) { const i = document.createElement('i'); i.append(this.portrait(s.P[(a as { tgt: number }).tgt].def.id)); d.classList.add('to'); d.append(i); }
    return d;
  }
  private theirs(s: State, c: Cell & { side: 'E' }, x: Shown, after: Cell | undefined): HTMLElement {
    // nobody has watched them: a blow falls there, nothing more
    if (hidden(s) && !x.seen) return this.cell(`dark${c.erased ? ' none' : ''}`, '<em>?</em>', '', [['m', c.erased ? 'effacé' : '']]);
    const b = all(c.ev, 'blow')[0], none = c.erased || (!b && x.at !== 'next'), who = all(c.ev, 'cover')[0]?.i ?? c.tgt, sub: Array<[string, string]> = [];
    const like = lean(s, c), can = (x.seen ? [c.move] : [...maybe(s, c)]).sort((p, q) => Number(q === like) - Number(p === like)), K = can.map((m) => seen(s, c, m));
    // what answers it
    const cant = (k: (typeof K)[number]): string => `<span class="by">${k.guard ? icon(BY.garde) : ''}${k.parry ? icon(BY.parade) : ''}${k.dodge ? icon(BY.esquive) : ''}</span>`;
    const D = K.map((k) => k.dmg), low = Math.min(...D), top = Math.max(...D), cost = low === top ? `−${low}` : `−${low} à ${top}`;
    if (none) sub.push(['g', 'effacé']);
    else if (!b) sub.push(['h', cost]);
    else if (x.seen) {
      if (b.res === 'parade') sub.push(['g', 'paré']); else if (b.res === 'esquive') sub.push(['s', 'esquivé']);
      else { sub.push(['h', `−${b.dmg}`]); if (b.res === 'garde') sub.push(['s', 'gardé']); if (all(c.ev, 'ko').some((e) => e.side === 'P')) sub.push(['h', 'K.O.']); else if (all(c.ev, 'state').some((e) => e.what === 'break' && e.side === 'P')) sub.push(['a', 'ta rupture']); else if (b.warded) sub.push(['s', 'protégé']); else if (heavy(c.move) && b.res === 'touche') sub.push(['h', 'action perdue']); }
    } else {
      const W = [...new Set(b.ways ?? [b.res])]; if (W.length > 1 || W[0] !== 'touche') sub.push([W.includes('touche') ? 'h' : W.includes('garde') && W.length === 1 ? 's' : 'g', W.map((w) => WAY[w]).join(s.P.length > 1 && innerWidth <= 860 ? '/' : ' ou ')]);
      if (W.length === 1 && W[0] === 'garde') { const n = b.top ?? b.dmg; sub.push(['h', n === b.dmg ? `−${n}` : `−${b.dmg} à ${n}`]); }
      if (W.length === 1 && W[0] === 'touche') { sub.push(['h', K.length === 1 ? `−${b.dmg}` : cost]); if (all(c.ev, 'ko').some((e) => e.side === 'P')) sub.push(['h', 'K.O.']); else if (b.warded) sub.push(['s', 'protégé']); else if (K.some((k) => k.heavy)) sub.push(['h', K.every((k) => k.heavy) ? 'coûte une action' : '']); }

      const alarm: [string, string] | null = all(c.ev, 'state').some((e) => e.what === 'break' && e.side === 'P') ? ['a', 'ta rupture'] : b.risk === 'ko' ? ['h', 'K.O. ?'] : b.risk ? ['a', 'rupture ?'] : null;
      // where a cell is narrow, what matters most takes the line
      if (alarm) { if (s.P.length > 1 && innerWidth <= 1100) sub.length = 0; sub.push(alarm); }
    }
    const pa = all(c.ev, 'gain').reduce((u, e) => u + e.n, 0); if (pa) sub.push(['pa', String(pa)]);
    const d = this.cell(none ? 'none' : c.maybe && !x.seen ? `may${like ? ' like' : ''}` : '', this.portrait(s.E[c.i].def.id, true), moveName(K[0].move), sub.filter(([, w]) => w), cant(K[0]));
    if (K[1] && !none) d.querySelector('small')!.insertAdjacentHTML('afterbegin', `<span class="or">ou ${moveName(K[1].move)}${cant(K[1])}</span>`);
    if (s.P.length > 1 && !none) { const i = document.createElement('i'); i.append(this.portrait(s.P[who].def.id)); d.classList.add('to'); d.append(i); }
    return d;
  }
  private header(s: State, L: Look, now: Shown[]): void {
    const H = this.stop, base = this.at!, n = base.run.cells.filter((c) => c.side === 'P').length + 1, more = now.filter((x) => x.at === 'next' && x.c.side === 'P' && !x.c.lost).length, p = base.s.P[this.who], here = base.run.q[0], won = here?.side === 'P' ? here.bonus : undefined, rest = L.done ? ' : la dernière, elle lance tout.' : more ? `, puis encore ${plural(more, 'action')}.` : '.';
    H.className = 't-stop'; H.innerHTML = '<b></b><span></span>'; H.querySelector('b')!.textContent = won ? WON[won] : `Action ${n}`;
    H.querySelector('span')!.textContent = `${won ? 'Une action de plus' : s.P.length > 1 ? 'À qui tu veux' : `${p.def.name} a la main`}${rest}${!this.given.length && !s.cur && this.last ? ` Échange précédent : ${this.last}.` : ''}`;
  }
  /** the choice under the hand, then what the whole exchange gives so far */
  private words(s: State, a: Action | null, no: ReturnType<typeof refusal>, tgt: number, L: Look): void {
    this.say.innerHTML = ''; const box = (to: HTMLElement) => (cls: string, text: string): void => { const b = document.createElement('span'); if (cls) b.className = cls; b.textContent = text; to.append(b); }, put = box(this.say);
    const m = a?.k === 'coup' ? MOVES[a.move] : null, team = s.P.length > 1, blow = comes(this.at!);
    const does = this.tiles[this.hand]?.does;
    if (!a && does === 'sac') { put('n', 'Objets'); put('m', team ? 'Le sac de toute l’équipe : un objet ne coûte aucun PA, seulement ta place.' : 'Ton sac : un objet ne coûte aucun PA, seulement ta place.'); }
    else if (!a) put('m', does === 'fermer' ? 'Referme le sac et revient à tes compétences.' : 'Reprend la dernière action donnée : rien n’est encore joué.');
    else {
      put('n', `${team ? `${s.P[a.by].def.name} : ` : ''}${m ? m.name : COVERS[(a as { k: Cover }).k].name}`);
      if (no) put('h', WHY[no]);
      if (m && isBlow(m) && s.E.length > 1 && !m.all) put('', `sur ${s.E[tgt].def.name}`); if (m && team && m.care?.who === 'allie' && a.k === 'coup') { const g = s.P[a.tgt]; put('v', `pour ${g.i === a.by ? 'soi' : g.def.name}`); }
      const cost = m ? m.cost : COVER[(a as { k: Cover }).k]; if (cost) put('g', `${cost} PA`); const back = m ? m.gain : a.k === 'garde' ? RULES.guardGain : 0; if (back) { const w = document.createElement('span'); w.innerHTML = gain(back); this.say.append(w); } if (m && isItem(m.id) && !no) put('g', `encore ${this.at!.s.bag[m.id]}, aucun PA`);
      const cover = !no && !hidden(s) && (a.k === 'garde' || a.k === 'parade') && blow && blow.tgt !== a.by ? s.P[blow.tgt] : null; if (cover) put('s', `s’interpose pour ${cover.def.name}`);
      put('m', a.k === 'coup' ? m!.what : COVERS[a.k].what);
    }
    const past = s.cur?.cells.length ?? 0, C = L.run.cells.slice(past), B = C.flatMap((c) => all(c.ev, 'blow')), out = B.filter((e) => e.side === 'P').reduce((u, e) => u + e.dmg, 0), E = B.filter((e) => e.side === 'E'), low = E.reduce((u, e) => u + e.dmg, 0), top = E.reduce((u, e) => u + (e.top ?? e.dmg), 0), q = el('sum'), add = box(q);
    if (out) add('g', `En tout −${out}`); if (top) add('h', low === top ? `tu perds ${low}` : `tu perds ${low} à ${top}`); if (q.childElementCount) this.say.append(q);
  }

  /** the great blow on its way, as it stands after these actions: charged now for the next exchange, or due in this one */
  great(s: State, L: Look): { i: number; move: string; tgt: number; soon: boolean; off: boolean } | null {
    if (hidden(s)) return null; const i = s.plans.findIndex((p, k) => !!p.charge && s.E[k].hp > 0);
    if (i >= 0) return { i, move: s.plans[i].charge!, tgt: 0, soon: true, off: !L.s.charged[i] };
    const big = (c: State['seq'][number] | Cell): boolean => c.side === 'E' && !!MOVES[c.move].crush, c = (s.cur?.q ?? s.seq).find(big); if (c?.side !== 'E') return null;
    const was = L.run.cells.find(big), to = L.run.q.find(big), e = L.s.E[c.i];
    return { i: c.i, move: c.move, tgt: c.tgt, soon: false, off: was?.side === 'E' ? was.erased : (to?.side === 'E' && !!to.gone) || e.hp <= 0 || e.broken > 0 };
  }
  private warn(s: State, L: Look | null): void {
    const g = L && this.great(s, L), A = this.alarm; if (!g || !L) { this.alarmSig = ''; A.classList.add('hide'); return; }
    const e = s.E[g.i], home = s.P.length > 1 || innerWidth <= 1100 ? this.foot : this.play; if (A.parentElement !== home) home.append(A); const m = MOVES[g.move], team = s.P.length > 1, sig = `${s.round}|${g.i}|${g.off}|${g.tgt}|${Math.round(gaugeOf(L.s, L.s.E[g.i]))}`; if (sig === this.alarmSig) return;
    const fresh = this.alarmSig.split('|')[0] !== String(s.round); this.alarmSig = sig; this.run.left = 0; this.combo.classList.remove('on', 'up'); A.className = `t-alarm${g.off ? ' off' : ''}${fresh ? ' new' : ''}`;
    const of = (hold: Cover | null): string => { const p = s.P[g.tgt], w = weigh(s, e, m, { ...p, hold: hold && { k: hold, since: 0 } }); return team && g.soon ? `${Math.round((100 * w.dmg) / p.max)} %` : String(w.dmg); }, whom = team && !g.soon ? s.P[g.tgt].def.name : '';
    const chip = (i: IconName, text: string, ok = true): string => `<span class="${ok ? '' : 'x'}">${icon(i)}${text}</span>`, wipe = [...new Set(s.P.filter((p) => p.hp > 0).flatMap((p) => kitOf(p).filter((x) => MOVES[x].erase)))];
    A.innerHTML = `<div><b>${m.name}</b><em>${g.off ? 'empêché' : g.soon ? 'au prochain échange' : 'dans cet échange'}</em></div>${g.off ? '<p>Cette action l’arrête.</p>' : `<p>${e.def.name} ${g.soon ? 'le prépare' : 'le lance'}${whom ? ` sur ${whom}` : ''} : <u>−${of(null)}</u>${team && g.soon ? ' de la vie d’un héros' : ` PV sur ${s.P[g.tgt].max}`}${g.soon ? '.<span class="pre"> Pour l’empêcher :</span>' : '.'}</p><div class="how">${wipe.map((x) => chip(iconOf(x), `${moveName(x)} l’efface`)).join('')}${chip('brk', `une rupture l’arrête (jauge ${Math.round(gaugeOf(L.s, L.s.E[g.i]))} %)`)}${g.soon ? '' : `${chip(BY.garde, `garde : −${of('garde')}`)}${m.undodge ? '' : chip(BY.esquive, 'esquive : l’évite')}${chip(BY.parade, 'ne se pare pas', false)}`}</div>`}`;
  }

  // ---------------------------------------------------------------- what happens, said large
  private pop(key: string, cls: string, text: string, small = ''): void { const d = el(`t-pop ${cls}`); if (small) { const q = document.createElement('small'); q.textContent = small; d.append(q); } if (/ pa$/.test(cls)) d.insertAdjacentHTML('beforeend', gain(Number(text))); else d.append(text); this.heads.append(d); const taken = this.pops.filter((p) => p.key === key && p.t < 0.8), n = Math.max(0, ...taken.map((p) => p.n + p.h)); this.pops.push({ e: d, key, t: 0, n: n > 5 ? 0 : n, h: cls === 'crit' || cls.includes('big') ? 2.6 : small ? 1.6 : 1 }); }
  /** the counter of the chain: `why` a word under it */
  private tally(why = '', cut = false): void { const C = this.combo, R = this.run; C.querySelector('b')!.textContent = cut ? 'Coupé' : R.n > 1 ? `${R.n} coups` : why.split(' : ')[0]; C.querySelector('span')!.textContent = cut || R.n < 2 ? '' : String(R.dmg); C.querySelector('small')!.textContent = R.n > 1 || cut ? why : why.split(' : ')[1] ?? ''; C.style.setProperty('--k', String(1 + Math.min(4, Math.max(0, R.n - 2)) * 0.12)); C.className = `t-combo on${cut ? ' cut' : ''}`; void C.offsetWidth; C.classList.add('up'); R.left = 1.5; }
  private count(dt: number): void { if (this.run.left > 0) { this.run.left -= dt; if (this.run.left <= 0) this.combo.classList.remove('on', 'up'); } }
  told(e: Ev): void {
    const T = this.sum, R = this.run;
    if (e.type === 'beat') this.now = e.n;
    else if (e.type === 'blow') {
      const to = `${e.side === 'P' ? 'E' : 'P'}${e.tgt}`;
      if (e.res === 'parade') this.pop(to, 'word gold', 'Parade !'); else if (e.res === 'esquive') this.pop(to, 'word guard', 'Esquive'); else this.pop(to, e.crit ? 'crit' : e.side === 'E' ? 'harm' : '', String(e.dmg), e.crit ? 'Critique' : e.res === 'garde' ? 'Garde' : '');
      if (e.gain) this.pop(`${e.side}${e.i}`, 'word pa', String(e.gain));
      if (e.side === 'P') { if (e.res === 'touche') { if (!e.link && R.n) { if (!(MOVES[e.move].all && R.n === 1)) { R.n = 0; R.dmg = 0; } } if (!MOVES[e.move].all || !R.n || e.link >= R.n) R.n = e.link + 1; R.dmg += e.dmg; T.hits++; if (R.n > 1) this.tally(e.crit ? 'critique' : ''); } T.dmg += e.dmg; }
      else { T.got += e.dmg; if (e.res === 'touche') { const was = R.n; R.n = 0; R.dmg = 0; if (heavy(e.move) && !e.warded) this.tally(was > 1 ? 'le gros coup arrête ta suite' : 'une action perdue', true); } }
    } else if (e.type === 'bonus') { if (e.why === 'parade') T.words.push('parade'); this.tally(`${e.why === 'parade' ? 'Parade !' : e.why === 'rupture' ? 'Rupture !' : 'K.O. !'} : une action de plus`); }
    else if (e.type === 'read') { this.read = true; R.n = 0; R.dmg = 0; this.tally(`Jeu percé à jour : ${this.cards.size > 2 ? 'leurs' : 'ses'} coups possibles s’affichent`); }
    else if (e.type === 'lost') this.pop(`P${e.i}`, 'word harm', 'Action perdue');
    else if (e.type === 'state') { const k = `${e.side}${e.i}`; if (e.what === 'break') { this.pop(k, 'word arc', 'Rupture !'); if (e.side === 'E') T.words.push('rupture'); } else if (e.what === 'cut') this.pop(k, 'word gold', 'Coup effacé'); else if (e.what === 'ward' && e.side === 'P') e.move && this.pop(k, 'word guard', 'Protection'); else if (e.what === 'open') this.pop(k, 'word gold', 'À découvert'); else if (e.what === 'rage') { this.pop(k, 'word harm', 'Rage !'); R.n = 0; R.dmg = 0; this.tally('Il enrage : plus de coups, il ne se garde plus'); } }
    else if (e.type === 'care') { const k = `P${e.i}`, m = MOVES[e.move], c = m.care!, big = isItem(m.id) ? ' big' : ''; if (e.hp) this.pop(k, `heal${big}`, `+${e.hp}`, e.tick ? '' : m.name); else if (big && e.pa) this.pop(k, 'heal big pa', String(e.pa), m.name); else if (big) this.pop(k, `${c.boost ? 'gold' : 'heal'}${big}`, c.boost ? 'Coups × 2' : 'Jauge vidée', m.name); else if (e.first && !e.pa) this.pop(k, 'word heal', m.name); if (e.pa && !big) this.pop(k, 'word pa', String(e.pa)); if (e.raised) this.pop(k, 'word heal', 'Debout !'); else if (e.gauge && (e.hp || !big)) this.pop(k, 'word heal', 'Jauge vidée'); if (c.boost && !e.first) this.pop(k, 'word gold', 'Renfort'); }
    else if (e.type === 'gain') this.pop(`P${e.i}`, 'word pa', String(e.n));
    else if (e.type === 'cover') this.pop(`P${e.i}`, 'word guard', 'S’interpose');
    else if (e.type === 'prepare') { if (e.side === 'E' && e.doubt) this.pop(`E${e.i}`, heavy(e.move) ? 'word harm' : 'word', moveName(e.move)); }
    else if (e.type === 'ko') { this.pop(`${e.side}${e.i}`, 'word harm', 'K.O.'); if (e.side === 'E') T.words.push('K.O.'); }
    this.last = [T.dmg ? `−${T.dmg}` : '', ...new Set(T.words), T.got ? `${T.got} PV perdus` : ''].filter(Boolean).join(', ');
  }
  /** the hint of the moment: one at a time, each once a fight, gone at the next choice */
  private hints(s: State): void {
    if (this.hintNow) return;
    const q = this.at!.run.q, E = q.filter((c) => c.side === 'E') as Array<State['seq'][number] & { side: 'E' }>, P = s.plans.filter((_, i) => s.E[i].hp > 0), next = q.find((c) => c.side === 'P') as { bonus?: string } | undefined, stance = (k: string): boolean => P.some((x) => x.stance === k), team = s.P.length > 1;
    const say = (id: HintId, when: boolean): boolean => { if (!when || this.hinted.has(id) || this.hintNow) return false; this.hinted.add(id); this.hintNow = id; this.hint.textContent = HINTS[id]; this.hint.parentElement!.classList.add('hinted'); return true; };
    if (s.cur && !this.given.length) { void say('stop', true); return; }
    if (this.given.length) { void (say('bonus', !!next?.bonus) || say('second', true) || say('link', s.count > 0) || say('cover', team && !!comes(this.at!))); return; }
    void (say('read', this.read) || say('start', true) || say('team', team) || say('dark', hidden(s) && E.length > 0) || (!hidden(s) && (say('doubt', E.some((c) => !!c.maybe)) || say('charge', P.some((x) => x.charge)) || say('great', E.some((c) => !c.maybe && !!MOVES[c.move].crush)) || say('heavy', E.some((c) => !c.maybe && heavy(c.move) && !MOVES[c.move].pierce && !MOVES[c.move].crush)))) || say('guard', s.count > 0 && E.length > 0) || say('worn', s.P.some((p) => p.hp > 0 && p.broken <= 0 && gaugeOf(s, p) >= RULES.gauge * 0.45)) || say('learn', s.count > 2) || say('foeGuard', stance('garde')) || say('foeDodge', stance('esquive')) || say('order', s.count > 1) || say('low', s.P.some((p) => p.hp > 0 && p.hp < p.max * 0.45) && s.P.some((p) => able(p) && kitOf(p).some((m) => !!MOVES[m].care?.hp))) || say('open', s.E.some((e) => e.hp > 0 && e.open > 0)));
  }
  /** the player has chosen: the hint goes */
  chosen(): void { this.hintNow = null; this.hint.parentElement?.classList.remove('hinted'); }
}
