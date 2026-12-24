import { installDesign } from './design/system';
import { PAGE_CSS } from './design/pages';
import { keyCap } from '../input/caps';
import { PHONE_QUERY } from './design/tokens';
import { installPageKeys, moreBelow, topModal, zoneFor } from '../input/zone';
import { tx } from '../narrative/text';

/** The play mode's interface style, built from the design system (journal Passes UI3 / UM1, direction A « Voile »): the tone's colours (`--ds-*`,
 *  src/ui/design/tokens.ts), sheets of ink without a frame, one-pixel rules between the rows, square corners, keys in outline, no drop shadow;
 *  the embedded title font for titles, names and numbers and the embedded text font for sentences, no text under 16 px on a computer or 14 px on
 *  a phone. DOM over the canvas, keyboard reachable. On a phone (L3) a modal sheet stands at the bottom of the screen. Every page shares one foot (the page's
 *  action with Enter, the way out with Esc), what scrolls fades out at its edges, and a page that chooses is a list with the detail of the line selected: the
 *  gear's page (journal Passe UM9), the skills, the tournament and the journal (journal Passe UM11). */

const CSS = `
.pm{position:fixed;z-index:30;color:var(--ds-ivory);font:400 var(--ds-fs-body)/1.35 var(--ds-text);font-variant-numeric:tabular-nums}
.pm,.pm *{box-sizing:border-box;scrollbar-color:var(--ds-muted) transparent;scrollbar-width:thin}
.pm-h{margin:0 0 8px;font:400 var(--ds-fs-title)/1.1 var(--ds-title);color:var(--ds-ivory)}
.pm-sub{font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-num{font:400 var(--ds-fs-label)/1 var(--ds-title);color:var(--ds-ivory)}
.pm-btn{display:flex;align-items:baseline;gap:12px;width:100%;margin:0;padding:9px 0;text-align:left;font:inherit;font-size:var(--ds-fs-label);line-height:1.25;color:var(--ds-ivory);background:none;border:0;border-top:1px solid var(--ds-line);border-radius:0;outline:0;cursor:pointer}
.pm-btn:hover:not(:disabled),.pm-btn:focus{color:var(--ds-accent)}
.pm-btn:disabled{cursor:default;color:var(--ds-muted)}
.pm-btn .why{display:block;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-btn .pm-who{display:block;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-btn .cost{margin-left:auto;flex:none;font-size:var(--ds-fs-body);white-space:nowrap;color:var(--ds-muted)}
.pm-btn .cost+.cost{margin-left:0}
.pm-btn:hover:not(:disabled) .cost,.pm-btn:focus .cost,.pm-btn.primary .cost{color:var(--ds-accent)}
.pm-btn.primary{color:var(--ds-accent)}
.pm-btn:hover:not(:disabled) kbd,.pm-btn:focus kbd,.pm-btn.primary kbd{border-color:var(--ds-accent)}
.pm input:focus-visible{outline:1px solid var(--ds-accent);outline-offset:1px}
.pm-line{margin:8px 0 0;font-size:var(--ds-fs-line);line-height:1.35}
.pm-line q{display:block;margin:0 0 6px;quotes:none}
.pm-overlay{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:var(--ds-veil);padding:16px}
.pm-overlay .pm-card{display:flex;flex-direction:column;width:min(680px,100%);max-height:calc(100vh - 32px);overflow:hidden;padding:6px 4px 0}
.pm-body{flex:0 1 auto}
.pm-overlay .pm-card p{margin:6px 0}
.pm-overlay.pm-band{inset:auto 0 0 0;display:block;padding:72px var(--ds-gutter) 40px;background:linear-gradient(to top,var(--ds-veil-strong) 0,var(--ds-veil) calc(100% - 72px),transparent 100%)}
.pm-band .pm-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,300px);gap:28px;width:auto;max-width:1620px;margin:0 auto;overflow:visible;padding:0}
.pm-band .pm-foot{align-self:start;padding-top:0}
.pm-big{font:400 var(--ds-fs-title-big)/1.2 var(--ds-title);color:var(--ds-ivory);text-align:center;margin:6px 0 4px}
.pm-check{flex:none;align-self:center;width:12px;height:12px;border:1px solid var(--ds-muted)}
.pm-btn[aria-pressed=true] .pm-check{background:currentColor;border-color:currentColor}
.pm-table{width:100%;border-collapse:collapse}
.pm-table td{padding:6px 4px;border-top:1px solid var(--ds-line)}
.pm-table td:first-child{width:2.6em}
.pm-table tr.me{color:var(--ds-accent)}
.pm-table tr.me .pm-num{color:var(--ds-accent)}
.pm-table td.pts{text-align:right;white-space:nowrap}
.pm-gap{margin-top:12px!important}
/* the question before an action that spends, fights or cannot be undone (src/ui/confirm.ts, journal Passe MA1): what is asked about, large, over its consequences */
.pm-ask-what{margin:2px 0 6px;font-size:var(--ds-fs-label);color:var(--ds-ivory)}
.pm-center{text-align:center}
.pm-toggle{cursor:pointer}
.pm-overlay .pm-card.pm-two{display:grid;grid-template-columns:minmax(0,520px) minmax(0,1fr);column-gap:72px;width:min(1280px,100%);height:min(880px,calc(100vh - 64px));max-height:none;overflow:hidden;padding:6px 0 0;--hs:4}
.pm-col{display:flex;flex-direction:column;min-height:0;min-width:0}
.pm-col>.pm-grow{flex:1 1 auto;min-height:0}
.pm-overlay .pm-card.pm-two.pm-days{grid-template-columns:minmax(0,340px) minmax(0,1fr)}
.pm-self{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);column-gap:24px;align-content:start;min-height:0}
.pm-fig{grid-row:1;position:relative}
.pm-hero{display:block;transform:scaleX(-1);width:calc(var(--fw)*var(--hs)*1px);height:calc(var(--fh)*var(--hs)*1px);background-repeat:no-repeat;background-size:calc(var(--fn)*100%) 100%;image-rendering:pixelated;animation:pm-hero var(--fd) steps(var(--fn),end) infinite}
@keyframes pm-hero{to{background-position-x:calc(var(--fw)*var(--fn)*var(--hs)*-1px)}}
.pm-fig .pm-h{margin:6px 0 0;text-align:center;padding-top:6px;border-top:1px solid var(--ds-line)}
.pm-worn{grid-row:1;min-width:0;align-self:start}
.pm-worn .row{padding:8px 0 10px;border-top:1px solid var(--ds-line);min-width:0}
.pm-worn .row:first-child{border-top:0;padding-top:0}
.pm-worn .row small{display:block;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-worn .row b{display:block;font:400 var(--ds-fs-label)/1.2 var(--ds-title)}
.pm-worn .row span{display:block;font-size:var(--ds-fs-small);line-height:1.25;color:var(--ds-muted)}
.pm-worn .row.empty b{color:var(--ds-muted)}
.pm-worn .row.hit small,.pm-worn .row.hit b{color:var(--ds-accent)}
.pm-stats{grid-column:1 / 3;grid-row:2;margin:18px 0 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:32px;align-content:start}
.pm-stats .ttl{grid-column:1 / 3;margin:0 0 4px;font:400 var(--ds-fs-label)/1.2 var(--ds-title)}
.pm-stats div{display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-top:1px solid var(--ds-line);font-size:var(--ds-fs-small)}
.pm-stats dt{color:var(--ds-muted)}
.pm-stats dd{margin:0;white-space:nowrap}
.pm-vs{width:100%;border-collapse:collapse;margin:12px 0 6px;font-size:var(--ds-fs-small);font-variant-numeric:tabular-nums}
.pm-vs th{font-weight:400;color:var(--ds-muted);text-align:right;padding:2px 0 4px 12px;white-space:nowrap}
.pm-vs td{text-align:right;padding:4px 0 4px 12px;border-top:1px solid var(--ds-line);white-space:nowrap}
.pm-vs td:first-child,.pm-vs th:first-child{text-align:left;padding-left:0;color:var(--ds-muted);white-space:normal}
/* C-12 (journal Passe IA1): on a window of 800 px or less the table's rows tighten, so that the sheet of a challenge, with its stake and what a win gives, holds in its column */
.pm-port.pm-rep{display:inline-block;vertical-align:middle;margin-right:8px;line-height:0}
.pm-port.pm-rep img{image-rendering:pixelated}
@media (max-height:800px){.pm-vs{margin-top:6px}.pm-vs td{padding-top:1px;padding-bottom:1px}.pm-skills .pm-self .pm-foe .pm-port img{width:48px;height:48px}.pm-skills .pm-self p.pm-sub{margin:1px 0}.pm-vs{margin:4px 0 2px}.pm-vs th{padding-top:0;padding-bottom:2px}}
/* C-12 again (journal Passe PV1): the line saying the training is not done yet and the line on a win's cards came after, and the foot of the column went under its fade (40 px at
   1280 x 720), where no key read it then (Page ↓ reads it after the detail since journal Passe PV2): the column's lines tighten too */
@media (max-height:800px){.pm-skills .pm-self p.pm-sub{line-height:1.25}.pm-skills .pm-self .pm-vs td,.pm-skills .pm-self .pm-vs th{line-height:1.2}}
.pm-goods{display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;min-height:0;min-width:0}
.pm-ghead{display:flex;align-items:center;gap:16px;padding-bottom:12px}
.pm-ghead img{display:block;width:64px;height:64px;image-rendering:pixelated}
.pm-ghead .pm-h{margin:0}
.pm-ghead .pm-h small{display:block;margin-top:4px;font:400 var(--ds-fs-small)/1.2 var(--ds-text);color:var(--ds-muted)}
.pm-purse{margin-left:auto;text-align:right;white-space:nowrap}
.pm-purse b{display:block;font:400 var(--ds-fs-fig)/1 var(--ds-title)}
.pm-purse small{font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-glist{overflow:auto;min-height:0;border-bottom:1px solid var(--ds-line)}
.pm-glist .pm-sub{margin:12px 0 4px}
.pm-glist .pm-sub:first-child{margin-top:0}
.pm-glist .pm-btn{padding:7px 0}
.pm-where{margin:0;max-width:640px;font-size:var(--ds-fs-body);line-height:1.35}
.pm-btn[aria-disabled=true]{color:var(--ds-muted);cursor:default}
.pm-btn[aria-disabled=true]:hover,.pm-btn[aria-disabled=true]:focus{color:var(--ds-muted)}
.pm-btn[aria-disabled=true]:hover .cost,.pm-btn[aria-disabled=true]:focus .cost{color:var(--ds-muted)}
.pm-btn.on{box-shadow:inset 3px 0 0 var(--ds-accent);padding-left:12px}
.pm-goods .pm-detail{min-height:236px;padding:14px 0 0}
/* the skills page (the operator's CM-02 « A · Quatre places et un catalogue » in the look of the sheet's mock-up, journal Passe CM2): the four places in a row of cards, the catalogue of tiles under them */
.pm-overlay .pm-card.pm-two.pm-skills.pm-solo{grid-template-columns:minmax(0,1fr);width:min(1040px,100%)}
/* IA-05 (the operator's « Deux rangées au moins, le détail se replie », journal Passe IA2): the catalogue's row is never under two rows of tiles, whatever the window; on a short one the detail folds to its first lines (the rest by Page ↓, the line says so) and the places tighten */
.pm-skills{--sk-tile:84px;--sk-two:calc(var(--sk-tile)*2 + 14px)}
.pm-skills .pm-goods{grid-template-rows:auto auto auto auto auto minmax(var(--sk-two),1fr) auto auto}
.pm-skills .pm-goods .pm-detail{min-height:0;max-height:min(23vh,220px);padding-top:10px}
.sk-foe{display:none}
.sk-lab{margin:0;font-size:var(--ds-fs-small);letter-spacing:.1em;text-transform:uppercase;color:var(--ds-muted)}
.sk-modebox{margin-left:auto;display:flex;align-items:center;gap:10px;flex:none}
.sk-places-lab{padding:2px 0 8px}
.sk-places{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}@media (min-width:700px){.sk-places{grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}}
.sk-slot{position:relative;display:flex;flex-direction:column;gap:8px;min-width:0;border:1px solid var(--ds-line);padding:10px 12px 9px}
.sk-slot:has(.sk-main.on),.sk-slot.armed{border-color:var(--ds-accent)}
.sk-slot.free{border-style:dashed}
.sk-slot{container-type:inline-size}
.sk-slot .sk-main{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:0;text-align:left;width:100%;border-top:0}
.sk-slot .sk-main.on,.sk-tile.on{box-shadow:none;padding-left:0}
.sk-slot .sk-main .n{position:absolute;top:2px;right:11px;font:400 var(--ds-fs-small)/1 var(--ds-title);color:var(--ds-muted)}
.sk-slot .sk-main b{padding-right:40px}
.sk-slot .sk-main .n kbd{min-width:22px;height:22px;padding:0 6px;font-size:var(--ds-fs-small);line-height:20px;box-sizing:border-box;vertical-align:top}
.sk-slot .sk-main b{font:400 var(--ds-fs-label)/1.2 var(--ds-title);color:var(--ds-ivory)}
.sk-slot .sk-main small,.sk-tile small{display:block;font-size:var(--ds-fs-small);line-height:1.3;color:var(--ds-muted)}
.sk-slot .cd{margin:0;font-size:var(--ds-fs-small);line-height:1.3;color:var(--ds-ivory)}
.sk-slot .cd.chip{font:inherit;font-size:var(--ds-fs-small);text-align:left;color:var(--ds-ivory);background:none;border:1px solid var(--ds-line);padding:3px 8px;cursor:pointer}
.sk-slot .cd.chip:hover{border-color:var(--ds-ivory)}
.sk-slot .cd.chip::after{content:"";display:inline-block;margin-left:8px;vertical-align:2px;border:4px solid transparent;border-top-color:currentColor;border-bottom:0}
.sk-ctl{display:flex;flex-wrap:wrap;gap:6px}
.sk-ctl button{font:inherit;font-size:var(--ds-fs-small);color:var(--ds-muted);background:none;border:1px solid var(--ds-line);padding:2px 9px;cursor:pointer}
.sk-ctl button:hover{color:var(--ds-ivory);border-color:var(--ds-ivory)}
.sk-ctl button:disabled{opacity:.35;cursor:default}
.sk-conds{grid-column:1 / -1;display:flex;flex-direction:column;padding:6px 0 4px}
.sk-conds .pm-sub{margin:0 0 4px}
.sk-conds .pm-btn{padding:5px 0}
.sk-note{padding:8px 0 2px}
.sk-note p{margin:0 0 2px;font-size:var(--ds-fs-small);line-height:1.3;color:var(--ds-muted)}
.sk-note .sk-say{min-height:1.3em;color:var(--ds-accent)}
.sk-note .sk-say.sk-modeline{color:var(--ds-muted)}
/* the one line that offers the computer, or gives the hand back (AU-1, journal Passe RT2): discreet, a box and its words, no rule above it */
.sk-note .sk-hand{display:inline-flex;align-items:center;gap:10px;width:auto;padding:2px 0 4px;border-top:0;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.sk-note .sk-hand[aria-checked=true] .pm-check{background:currentColor;border-color:currentColor}
.sk-note .sk-hand small{margin-left:8px;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.sk-note .sk-hand.on,.sk-note .sk-hand:hover{color:var(--ds-ivory)}
.sk-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:8px 0 6px}
.sk-filters{display:flex;flex-wrap:wrap;gap:6px}
.sk-chipf{width:auto;padding:2px 12px;border:1px solid var(--ds-line);border-radius:12px;font-size:var(--ds-fs-small)}
.sk-chipf[aria-pressed=true]{border-color:var(--ds-accent);color:var(--ds-ivory)}
.sk-chipf.on{box-shadow:none;padding-left:12px;border-color:var(--ds-ivory)}
.pm-glist.sk-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:8px;align-content:start;border-bottom:0;padding-bottom:6px}
.sk-tile{display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:auto;padding:7px 10px;border:1px solid var(--ds-line);text-align:left}
.sk-tile.on{border-color:var(--ds-accent)}
.sk-tile[aria-pressed=true]{border-color:var(--ds-muted)}
.sk-tile[aria-pressed=true].on{border-color:var(--ds-accent)}
.sk-tile b{font-weight:600}
.sk-tile .st{font-size:var(--ds-fs-small);line-height:1.25;color:var(--ds-accent)}
.sk-tile.warn{opacity:.65}.sk-tile.warn .st{color:var(--ds-muted)}
/* the winner's card (the operator's CL-2, journal Passe CV1): the cards of the offer in the skills page's tiles, on the result page */
.pm-cardrow{margin:6px 0 10px}
/* (a tile is no .pm-btn: the first .pm-btn of the result page stays its foot's, where the tools and the player find the way out) */
.cd-tile{margin:0;font:inherit;font-size:var(--ds-fs-label);line-height:1.25;color:var(--ds-ivory);background:none;border-radius:0;outline:0;cursor:pointer}
.cd-tile:hover,.cd-tile:focus{color:var(--ds-accent)}
.pm-cardrow .sk-tile{min-height:88px}
.pm-cardrow .sk-tile:focus-visible,.pm-cardrow .sk-tile:focus{border-color:var(--ds-accent)}
.pm-cards-slot{margin:4px 0 6px}
/* the gear page (journal Passes EP1 to EP3): the hero and his four places on the left, a catalogue of tiles on the right, in the skills page's drawing */
.pm-gear .pm-goods{grid-template-rows:auto auto minmax(0,1fr) auto auto}
/* B-07 (journal Passe IA1: the tiles' box went from 242 to 448 px as the focus moved, the detail taking what its text needed): the detail has the one height, its text scrolling inside it */
.pm-gear .pm-goods .pm-detail{min-height:0;max-height:min(30vh,250px);padding-top:10px}
@media (min-height:481px){.pm-gear .pm-goods .pm-detail{height:min(30vh,250px)}}
.sk-lab.say{color:var(--ds-accent)}
.gp-casebox{grid-column:2;grid-row:1;min-width:0;align-self:start;display:flex;flex-direction:column;gap:6px}
.gp-lab{padding:2px 0}
.gp-cases{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
.gp-case{gap:3px;padding:6px 10px 6px}
.gp-case .sk-main{gap:1px}
.gp-case .sk-ctl button{padding:1px 8px}
.pm-gear .pm-stats{margin-top:10px}
.pm-gear .pm-stats div{padding:3px 0}
.gp-case .sk-main .gp-k{display:flex;gap:8px;align-items:baseline;width:100%;font-size:var(--ds-fs-small);letter-spacing:.1em;text-transform:uppercase;color:var(--ds-muted)}
.gp-case .sk-main .gp-k i{margin-left:auto;font-style:normal;letter-spacing:0;text-transform:none}
.gp-case.hit,.gp-case:has(.sk-main.on),.gp-case.armed{border-color:var(--ds-accent)}
.gp-case.armed{outline:1px solid var(--ds-accent)}
.gp-case.hand .sk-main b{color:var(--ds-muted)}
.gp-case.free .sk-main small.hint{color:var(--ds-accent)}
.sk-ctl button.sell{color:var(--ds-accent)}
.gp-panels{display:inline-flex;margin-right:18px;border:1px solid var(--ds-line)}
.gp-panels+.pm-purse{margin-left:0}
.gp-seg{font:inherit;font-size:var(--ds-fs-small);padding:4px 16px;border:0;background:none;color:var(--ds-muted);cursor:pointer}
.gp-seg[aria-pressed=true]{background:var(--ds-ivory);color:var(--ds-ink)}
.gp-seg:focus{outline:0;box-shadow:inset 0 0 0 1px var(--ds-accent)}
.pm-glist.sk-tiles.gp-tiles{grid-template-columns:repeat(auto-fill,minmax(164px,1fr))}
.gp-tiles .gp-sub,.gp-tiles .gp-empty{grid-column:1 / -1;margin:6px 0 -2px}
.gp-tiles .pm-where{grid-column:1 / -1}
.gp-tiles .sk-tile .st{display:flex;justify-content:space-between;align-items:baseline;gap:8px;width:100%}
.gp-tiles .sk-tile .st em{font-style:normal;color:var(--ds-ivory)}
.gp-tiles .sk-tile.warn{opacity:.8}
.gp-tiles .sk-tile .st .cost{margin-left:0}
.gp-confirm .nm{color:var(--ds-accent)}
/* a keeper's article on a short wide window (journal Passe HD1: at 1280 x 720 the « Attack » row of the before / after sat under the fold): the words on the left, the table on the right */
@media (min-width:1001px) and (max-height:800px){.pm-gear.gp-shop .pm-detail:has(>.pm-cmp){display:flex;align-items:flex-start;gap:28px}.pm-gear.gp-shop .pm-detail>.gp-words{flex:1;min-width:0}.pm-gear.gp-shop .pm-detail>.pm-cmp{flex:none;margin-top:0;grid-template-columns:max-content 64px 64px max-content}.pm-gear.gp-shop .pm-detail>.pm-cmp .l{padding-right:16px}}
@media (max-height:900px){.pm-overlay .pm-card.pm-two.pm-gear{grid-template-columns:minmax(0,480px) minmax(0,1fr)}.pm-gear .gp-lab{display:none}.pm-gear .pm-ghead img{width:48px;height:48px}}
@media (max-width:1000px){.pm-gear .gp-casebox{grid-column:1}}
@media (max-height:760px){.sk-legend{display:none}.pm-skills .pm-goods .pm-detail{max-height:18vh}.sk-slot{padding:7px 10px 6px;gap:5px}}
@media (min-width:701px){.pm-skills:not(.pm-solo) .sk-places{grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.pm-skills:not(.pm-solo) .sk-slot .cd.chip .pre{display:none}}
@media (max-height:800px){.pm-skills .pm-goods .pm-detail{max-height:min(14vh,104px);--fade:22px;scroll-padding-block:22px}.pm-skills:not(.pm-solo) .sk-tile small .fam{display:none}.pm-skills .sk-note{padding:4px 0 0}.pm-skills .sk-bar{padding:4px 0}.pm-skills .sk-places-lab{padding:0 0 4px}.pm-skills .pm-ghead{padding-bottom:6px}.pm-skills:not(.pm-solo) .sk-slot .sk-main small{display:none}}
/* IA-05 « le pied reste » (journal Passe PV1): on a window of 700 px of height or less two rows of tiles and the foot no longer fit together (the breath's line, the hand's lines and
   the rank rule came after the rows were set), so the catalogue may shrink to one row, as G does there, with a shorter fade; on a narrow match sheet (the rival's column beside it)
   a place's repeated line and its two arrows leave (A, D, the triggers and the foot keep the order) and its name gives the key's cap its room.
   Journal Passe PV3: in French the foot still left the window from 1024 x 600 to 1200 x 768, the detail crushed. A narrow sheet is now every one under 1280 px wide; the two titles that
   repeat the line beside them leave (the places': hidden by its height, so that the grid keeps its cell; the catalogue's, the filters kept) and the foot tightens. The two rows stay */
@media (max-height:700px){.pm-skills{--sk-two:var(--sk-tile)}.pm-skills .sk-tiles{--fade:18px;scroll-padding-block:18px}}
@media (min-width:701px) and (max-width:1279px){.pm-skills:not(.pm-solo) .sk-places-lab{height:0;padding:0;overflow:hidden;visibility:hidden}.pm-skills:not(.pm-solo) .sk-bar .sk-lab{display:none}.pm-skills:not(.pm-solo) .pm-foot{column-gap:16px;padding-top:8px}.pm-skills:not(.pm-solo) .pm-foot .pm-btn{gap:8px;font-size:var(--ds-fs-body)}.pm-skills:not(.pm-solo) .sk-slot .cd:not(.chip),.pm-skills:not(.pm-solo) .sk-ctl [data-mv]{display:none}.pm-skills:not(.pm-solo) .sk-slot .sk-main b{padding-right:24px;font-size:var(--ds-fs-body)}.pm-skills:not(.pm-solo) .sk-slot .sk-main .n{top:3px;right:6px}.pm-skills:not(.pm-solo) .sk-slot .sk-main .n kbd{min-width:18px;height:18px;padding:0 4px;line-height:16px}}
/* Journal Passe PV4: on a window taller than 800 px a sheet's tile says its family, and that line broke on a narrow tile: the row grew from 84 to 105 px and one row only held in the box of
   two (801 to 900 px high; in French from 1280 px wide on, in English at 1280, both at 1100 x 900). A sheet's tile is never narrower than its longest line: 186 px in English
   (« Support · technique · level 1 »), 198 px in French (« Défense · technique · niveau 1 »), and 2 px of border */
@media (min-width:1001px) and (min-height:801px){.pm-skills:not(.pm-solo) .pm-glist.sk-tiles{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}:root:lang(fr) .pm-skills:not(.pm-solo) .pm-glist.sk-tiles{grid-template-columns:repeat(auto-fill,minmax(202px,1fr))}}
/* Journal Passe PV5: a sheet that would crush its skill's detail or push its foot off the card folds, measured by the page (src/ui/skills.ts, fold): the places' long line leaves (the detail
   says it), the detail's fade shortens as on a short window, and above 800 px the rank rule's line leaves too, as under 760 (the blocked tile and its detail still say the rule) */
.pm-skills.sk-tight .sk-slot .sk-main small{display:none}
.pm-skills.sk-tight .pm-goods .pm-detail{--fade:22px;scroll-padding-block:22px}
@media (min-height:801px){.pm-skills.sk-tight .sk-legend{display:none}}
/* B-16(journal Passe IA1: the foot of « When does X leave? » fell under the card, by 11 px at 1920 x 1080 and 137 px at 1280 x 720): while the conditions are open they take the catalogue's place, at every window, as they do on a phone held sideways; the row of the places gives the room */
.pm-skills .pm-goods:has(.sk-conds){grid-template-rows:auto auto minmax(0,1fr) auto auto}.pm-skills .pm-goods:has(.sk-conds) .sk-bar,.pm-skills .pm-goods:has(.sk-conds) .sk-tiles,.pm-skills .pm-goods:has(.sk-conds) .pm-detail{display:none}.pm-skills .pm-goods:has(.sk-conds) .sk-places{min-height:0;overflow:auto;align-content:start}
.pm-detail .nm{margin:0;font:400 var(--ds-fs-label)/1.2 var(--ds-title)}
.pm-detail .what{margin:2px 0 0;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-detail .ab{margin:6px 0 0;font-size:var(--ds-fs-body);line-height:1.3}
.pm-detail .no{margin:10px 0 0;font-size:var(--ds-fs-body);color:var(--ds-accent)}
.pm-detail .news{margin:0 0 8px;font-size:var(--ds-fs-body);color:var(--ds-accent)}
.pm-cmp{display:grid;grid-template-columns:minmax(0,1fr) 92px 92px max-content;margin:10px 0 0;font-size:var(--ds-fs-body)}
.pm-cmp>*{padding:3px 0;border-top:1px solid var(--ds-line);text-align:right;white-space:nowrap}
.pm-cmp .l{text-align:left;color:var(--ds-muted)}
.pm-cmp .h{border-top:0;padding-top:0;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-cmp .v{color:var(--ds-muted)}
.pm-cmp .a{color:var(--ds-ivory)}
.pm-cmp .a.up{color:var(--ds-accent)}
.pm-cmp .m{padding-left:12px;font-size:var(--ds-fs-small);line-height:1.5;color:var(--ds-muted)}
.pm-cmp .m.up{color:var(--ds-accent)}
.pm-two.still .pm-btn::before{animation:none}
@media (max-height:900px){.pm-overlay .pm-card.pm-two{--hs:3;column-gap:56px;grid-template-columns:minmax(0,440px) minmax(0,1fr)}.pm-goods .pm-detail{min-height:216px}}
@media (max-height:640px){.pm-overlay .pm-card.pm-two{--hs:2}.pm-stats{margin-top:10px}.pm-worn .row{padding:5px 0 6px}.pm-worn .row span{display:none}.pm-goods .pm-detail{min-height:196px}.pm-ghead img{width:48px;height:48px}}
@media (max-width:1000px){.pm-overlay .pm-card.pm-two{column-gap:32px;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}.pm-self{grid-template-columns:minmax(0,1fr)}.pm-fig{display:none}.pm-stats{grid-column:1}.pm-stats div{font-size:var(--ds-fs-small)}.pm-cmp{grid-template-columns:minmax(0,1fr) 72px 72px max-content}}
@media (max-width:700px){
  .pm-overlay .pm-card.pm-two{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);height:calc(100vh - 26px);row-gap:10px}
  .pm-self{display:block}
  .pm-fig,.pm-stats{display:none}
  .pm-worn{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:14px}
  .pm-worn .row,.pm-worn .row:first-child{padding:4px 0;border-top:1px solid var(--ds-line)}
  .pm-worn .row span{display:none}
  .pm-glist .pm-btn .why{display:block}
  .pm-col .pm-glist{flex:0 1 auto;max-height:36vh}
  .pm-overlay .pm-card.pm-two.pm-days{grid-template-columns:minmax(0,1fr)}
  .pm-ghead{padding-bottom:6px}
  .pm-ghead img{width:48px;height:48px}
  .pm-goods .pm-detail{min-height:0;padding-top:8px}
  .pm-cmp{grid-template-columns:minmax(0,1fr) 64px 64px max-content}
}
@media (max-height:480px) and (min-width:701px){
  .pm-overlay .pm-card.pm-two{display:block;height:calc(100vh - 26px)}
  .pm-self{display:none}
  .pm-goods{height:100%;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);grid-template-rows:auto minmax(0,1fr) auto;column-gap:24px}
  .pm-ghead{grid-column:1 / 3;padding-bottom:4px}
  .pm-ghead img{width:48px;height:48px}
  .pm-glist{grid-column:1;grid-row:2}
  .pm-goods .pm-detail{grid-column:2;grid-row:2;min-height:0;padding-top:0}
  .pm-goods .pm-foot{grid-column:1 / 3;grid-row:3;padding-top:4px}
  .pm-cmp{grid-template-columns:minmax(0,1fr) 64px 64px max-content;margin-top:4px}
}
/* a phone both narrow and short (568 x 320: the width rule stacked the hero's column over the list, leaving the list and the detail no height and the foot's second line
   under the card, journal Passe PF1): the skills' and the gear's pages as the short screens above, the list and the detail side by side, the foot below */
@media (max-height:480px) and (max-width:700px){
  .pm-overlay .pm-card.pm-two.pm-skills,.pm-overlay .pm-card.pm-two.pm-wares{display:block;height:calc(100vh - 26px)}
  .pm-skills .pm-self,.pm-skills .pm-self.pm-match,.pm-wares .pm-self{display:none}
  .pm-wares .pm-goods{height:100%;grid-template-columns:minmax(0,0.9fr) minmax(0,1.1fr);grid-template-rows:auto minmax(0,1fr) auto;column-gap:18px}
  .pm-wares .pm-ghead{grid-column:1 / 3;padding-bottom:4px}
  .pm-wares .pm-glist{grid-column:1;grid-row:2}
  .pm-wares .pm-detail{grid-column:2;grid-row:2;min-height:0;padding-top:0}
  .pm-wares .pm-foot{grid-column:1 / 3;grid-row:3;padding-top:4px;column-gap:18px}
}
@media (max-height:480px){
  .pm-overlay .pm-card.pm-two.pm-gear{display:flex;flex-direction:column;height:calc(100vh - 26px)}
  .pm-gear .pm-self{display:block;flex:none;padding-bottom:6px}
  .pm-gear .pm-fig,.pm-gear .pm-stats,.pm-gear .gp-lab,.pm-gear .sk-note,.pm-gear .sk-bar,.pm-gear .gp-case small,.pm-gear .sk-ctl{display:none}
  .pm-gear .gp-casebox{grid-column:auto}
  .pm-gear .gp-cases{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
  .pm-gear .gp-case{padding:3px 8px;gap:0}
  .pm-gear .gp-case .sk-main{gap:0}
  .pm-gear .gp-case .sk-main b{font-size:var(--ds-fs-small);line-height:1.15}
  .pm-gear .gp-case:not(.free) .gp-k{display:none}
  .pm-gear .pm-goods{flex:1 1 auto;height:auto;min-height:0;grid-template-columns:minmax(0,0.9fr) minmax(0,1.1fr);grid-template-rows:auto minmax(0,1fr) auto;column-gap:18px}
  .pm-gear .pm-ghead{grid-column:1 / 3;padding-bottom:2px}
  .pm-gear .pm-glist{grid-column:1;grid-row:2;max-height:none}
  .pm-gear .pm-detail{grid-column:2;grid-row:2;max-height:none;padding-top:0}
  .pm-gear .pm-foot{grid-column:1 / 3;grid-row:3;padding-top:4px;column-gap:18px}
  .pm-gear .pm-glist.sk-tiles{grid-template-columns:minmax(0,1fr);gap:4px}
  .pm-gear .sk-tile{flex-direction:row;flex-wrap:wrap;column-gap:8px;align-items:baseline;padding:4px 8px}
  .pm-gear .sk-tile small{display:none}
  .pm-gear .gp-tiles .sk-tile .st{width:auto;margin-left:auto}
}
@media (max-height:480px) and (min-width:701px){
  .pm-notebook .pm-card.pm-two{display:grid;grid-template-columns:minmax(0,0.8fr) minmax(0,1.2fr);column-gap:24px}
  .pm-notebook .pm-head p{display:none}
  .pm-notebook .pm-who img{width:48px;height:48px}
}
@media (max-width:700px){
  .pm-notebook .pm-head p{display:none}
  .pm-notebook .pm-col .pm-glist{max-height:22vh}
  .pm-notebook .pm-who img{display:none}
  .pm-notebook .pm-who{padding-bottom:4px}
}
.pm-col .pm-glist{border-bottom:0}
.pm-col .pm-head{padding-bottom:12px}
.pm-col .pm-head .pm-h{margin:0}
.pm-col .pm-head p{margin:4px 0 0;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-col .pm-head p.nx{font-size:var(--ds-fs-body);color:var(--ds-ivory)}
.pm-col .pm-detail{padding:0}
.pm-col .pm-detail .pm-sub{margin:16px 0 4px}
.pm-col .pm-detail .pm-sub:first-child{margin-top:0}
.pm-col .pm-detail p{margin:6px 0}
.pm-who{display:flex;gap:16px;align-items:center;padding-bottom:10px}
.pm-who img{display:block;width:64px;height:64px;image-rendering:pixelated}
.pm-who .pm-h{margin:0}
.pm-who .pm-h small{display:block;margin-top:4px;font:400 var(--ds-fs-small)/1.2 var(--ds-text);color:var(--ds-muted)}
.pm-rec{margin-left:auto;text-align:right;white-space:nowrap}
.pm-rec b{display:block;font:400 var(--ds-fs-fig)/1 var(--ds-title)}
.pm-rec small{font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-bout{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-top:1px solid var(--ds-line)}
.pm-bout b{font-weight:400}
.pm-bout small{display:block;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-bout .d{flex:none;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-bout.next b{color:var(--ds-muted)}
.pm-btn .rk{flex:none;width:1.6em;color:var(--ds-muted)}
.pm-btn .me{margin-left:8px;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-entry{margin:6px 0}
.pm-entry .why{display:block;font-size:var(--ds-fs-small);color:var(--ds-muted)}
.pm-card label{display:block;font-size:var(--ds-fs-label)}
.pm-card label b{float:right;font-weight:400;color:var(--ds-muted)}
.pm-card input[type=range]{-webkit-appearance:none;appearance:none;display:block;width:100%;height:24px;margin:2px 0 0;background:none;cursor:pointer;--v:0%}
.pm-card input[type=range]::-webkit-slider-runnable-track{height:1px;background:linear-gradient(to right,var(--ds-accent) var(--v),var(--ds-line) var(--v))}
.pm-card input[type=range]::-moz-range-track{height:1px;background:linear-gradient(to right,var(--ds-accent) var(--v),var(--ds-line) var(--v))}
.pm-card input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:8px;height:18px;margin-top:-9px;background:var(--ds-accent);border:0;border-radius:0}
.pm-card input[type=range]::-moz-range-thumb{width:8px;height:18px;background:var(--ds-accent);border:0;border-radius:0}
@media ${PHONE_QUERY}{.pm-overlay{place-items:end center;padding:12px 18px 14px}.pm-overlay .pm-card{width:100%;max-height:calc(100vh - 26px)}.pm-overlay.pm-band{padding:48px 18px 14px;background:linear-gradient(to top,var(--ds-veil-strong) 0,var(--ds-veil) calc(100% - 48px),transparent 100%)}.pm-band .pm-card{grid-template-columns:minmax(0,1fr);gap:10px}}
.pm-overlay{animation:ds-fade .16s ease-out}
.pm-overlay .pm-card{animation:ds-in .16s ease-out}
.pm-overlay.pm-band,.pm-talk{animation:ds-rise .2s ease-out}
.pm-overlay.pm-band .pm-card{animation:none}
.pm-scroll{overflow:auto;min-height:0;scroll-padding-block:44px}
#pm-more{z-index:45;display:none;justify-content:flex-end;pointer-events:none}
#pm-more.on{display:flex}
#pm-more span{padding:2px 10px;font-size:var(--ds-fs-small);color:var(--ds-ivory);background:color-mix(in srgb,var(--ds-ink) 90%,transparent);border:1px solid var(--ds-line)}
body.pm-pad #pm-more .k,body:not(.pm-pad) #pm-more .p{display:none}
.pm-scroll[data-more=b]{-webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - var(--fade,44px)),transparent);mask-image:linear-gradient(to bottom,#000 calc(100% - var(--fade,44px)),transparent)}
.pm-scroll[data-more=t]{-webkit-mask-image:linear-gradient(to top,#000 calc(100% - var(--fade,44px)),transparent);mask-image:linear-gradient(to top,#000 calc(100% - var(--fade,44px)),transparent)}
.pm-scroll[data-more=tb]{-webkit-mask-image:linear-gradient(to bottom,transparent,#000 var(--fade,44px),#000 calc(100% - var(--fade,44px)),transparent);mask-image:linear-gradient(to bottom,transparent,#000 var(--fade,44px),#000 calc(100% - var(--fade,44px)),transparent)}
.pm-foot{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:6px 28px;padding-top:12px}
.pm-foot .pm-btn{width:auto;gap:10px;padding:4px 0;border-top:0;white-space:nowrap}
.pm-foot .pm-btn::before{display:none}
.pm-foot .out{margin-left:auto}
.pm-btn{position:relative}
.pm-btn::before{content:'';position:absolute;left:0;right:0;top:-1px;height:1px;background:var(--ds-line);transform-origin:left center;animation:ds-rule .24s ease-out backwards}
.pm-btn{border-top-color:transparent}
.pm-btn:nth-of-type(2)::before{animation-delay:.03s}.pm-btn:nth-of-type(3)::before{animation-delay:.06s}.pm-btn:nth-of-type(4)::before{animation-delay:.09s}.pm-btn:nth-of-type(n+5)::before{animation-delay:.12s}
html.cdt-reduced .pm,html.cdt-reduced .pm *,html.cdt-reduced .pm *::before,html.cdt-reduced .pm *::after{transition-property:opacity,color,border-color,background-color!important}
html.cdt-reduced .pm-hero{animation:none}
@media (max-height:480px){
  /* K and the match sheet (IA-03, B-05, C-07, journal Passe IA5): the four places in one row of pastilles, the family chips, the catalogue as one column of lines beside the detail,
     the line that says what was done, the foot below and whole; the keys do what the chip and the small buttons of a place do (Space, C, A, D: they are on the foot) */
  .pm-overlay .pm-card.pm-skills .pm-self,.pm-overlay .pm-card.pm-skills .pm-self.pm-match{display:none}
  .pm-overlay .pm-card.pm-skills .pm-goods{height:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);grid-template-rows:auto auto auto minmax(0,1fr) auto auto;column-gap:14px;overflow:hidden}
  .pm-overlay .pm-card.pm-skills .pm-ghead{grid-column:1 / 3;grid-row:1;padding:3px 0 4px;gap:10px}
  .pm-overlay .pm-card.pm-skills .pm-ghead .pm-h{font-size:var(--ds-fs-label)}
  .pm-overlay .pm-card.pm-skills .pm-ghead .pm-h small{display:inline;margin:0 0 0 10px}
  .pm-overlay .pm-card.pm-skills.pm-solo .pm-ghead .pm-h small{display:none}
  .pm-overlay .pm-card.pm-skills .sk-foe{display:inline;margin-left:10px;font:400 var(--ds-fs-body)/1 var(--ds-text);color:var(--ds-muted)}
  .pm-overlay .pm-card.pm-skills .sk-places-lab,.pm-overlay .pm-card.pm-skills .sk-slot .sk-main small,.pm-overlay .pm-card.pm-skills .sk-slot .cd,.pm-overlay .pm-card.pm-skills .sk-ctl,.pm-overlay .pm-card.pm-skills .sk-note p:not(.sk-say),.pm-overlay .pm-card.pm-skills .sk-bar .sk-lab,.pm-overlay .pm-card.pm-skills .sk-tile small,.pm-overlay .pm-card.pm-skills .sk-tile .st{display:none}
  .pm-overlay .pm-card.pm-skills .sk-note .sk-hand{padding:1px 0}
  .pm-overlay .pm-card.pm-skills .sk-note .sk-hand small{display:none}
  .pm-overlay .pm-card.pm-skills .sk-places{grid-column:1 / 3;grid-row:2;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
  .pm-overlay .pm-card.pm-skills .sk-slot{padding:3px 8px 4px;gap:0}
  .pm-overlay .pm-card.pm-skills .sk-slot .sk-main b{padding-right:22px;font-size:var(--ds-fs-body);line-height:1.2}
  .pm-overlay .pm-card.pm-skills .sk-slot .sk-main .n{top:3px;right:6px}
  .pm-overlay .pm-card.pm-skills .sk-slot .sk-main .n kbd{min-width:18px;height:18px;padding:0 4px;line-height:16px}
  .pm-overlay .pm-card.pm-skills .sk-bar{grid-column:1 / 3;grid-row:3;padding:5px 0 3px;flex-wrap:nowrap}
  .pm-overlay .pm-card.pm-skills .sk-chipf{padding:1px 10px}
  .pm-overlay .pm-card.pm-skills .pm-glist.sk-tiles{grid-column:1;grid-row:4;grid-template-columns:minmax(0,1fr);gap:3px;padding-bottom:0}
  .pm-overlay .pm-card.pm-skills .sk-tile{flex-direction:row;flex-wrap:nowrap;align-items:baseline;gap:8px;padding:3px 8px}
  .pm-overlay .pm-card.pm-skills .sk-tile b{font-size:var(--ds-fs-body);line-height:1.2}
  .pm-overlay .pm-card.pm-skills .pm-goods .pm-detail{grid-column:2;grid-row:4;display:block;min-height:0;max-height:none;padding:0}
  .pm-overlay .pm-card.pm-skills .sk-note{grid-column:1 / 3;grid-row:5;padding:3px 0 0}
  .pm-overlay .pm-card.pm-skills .sk-note .sk-say{min-height:0;margin:0}
  .pm-overlay .pm-card.pm-skills .pm-goods .pm-foot{grid-column:1 / 3;grid-row:6;padding-top:3px;gap:0 14px}
  .pm-overlay .pm-card.pm-skills .pm-goods .pm-foot .pm-btn{padding:2px 0;gap:6px}
  .pm-overlay .pm-card.pm-skills .pm-goods .pm-foot kbd{min-width:26px;padding:0 5px}
  /* the conditions of a place (C) take the room of the catalogue while they are open */
  .pm-overlay .pm-card.pm-skills .pm-goods:has(.sk-conds) .sk-bar,.pm-overlay .pm-card.pm-skills .pm-goods:has(.sk-conds) .sk-tiles,.pm-overlay .pm-card.pm-skills .pm-goods:has(.sk-conds) .pm-detail{display:none}
  .pm-overlay .pm-card.pm-skills .pm-goods:has(.sk-conds) .sk-places{grid-row:2 / 5;align-self:stretch;overflow:auto;align-content:start}
  .pm-overlay .pm-card.pm-skills .sk-conds .pm-btn{padding:3px 0}
}
/* IA-03 (the operator's « Les pages du parcours d’abord », journal Passe IA2; B-21, A-03, C-06, B-05 of journal Passe IA1, journal Passe IA5): a phone held sideways (568 x 320) is
   narrow AND short, and the rules above knew a narrow screen (everything stacked, the detail left with 15 px) or a short wide one, never both. Here every page of two columns keeps
   its two columns (the list on the left, the detail and the foot on the right), and a dialogue keeps its answers beside its words, in a box that scrolls and keeps the focused line in view */
@media (max-height:480px){
  .pm-overlay .pm-card.pm-two:not(.pm-skills):not(.pm-wares):not(.pm-gear){display:grid;grid-template-columns:minmax(0,0.78fr) minmax(0,1.22fr);grid-template-rows:minmax(0,1fr);column-gap:16px;row-gap:0;height:calc(100vh - 26px)}
  .pm-overlay .pm-card.pm-two.pm-days:not(.pm-skills){grid-template-columns:minmax(0,0.78fr) minmax(0,1.22fr)}
  .pm-two:not(.pm-skills):not(.pm-wares):not(.pm-gear) .pm-glist .why,.pm-two:not(.pm-skills):not(.pm-wares):not(.pm-gear) .pm-col .pm-head p:not(.nx){display:none}
  .pm-two:not(.pm-skills):not(.pm-wares):not(.pm-gear) .pm-col .pm-head{padding-bottom:6px}
  .pm-two:not(.pm-skills):not(.pm-wares):not(.pm-gear) .pm-col .pm-head p.nx{margin-top:0;font-size:var(--ds-fs-small)}
  .pm-two:not(.pm-skills):not(.pm-wares):not(.pm-gear) .pm-col .pm-foot{padding-top:6px;column-gap:16px}
  .pm-two:not(.pm-skills):not(.pm-wares):not(.pm-gear) .pm-col .pm-glist{flex:1 1 auto;max-height:none}
  .pm-two:not(.pm-skills):not(.pm-wares):not(.pm-gear) .pm-h{font-size:var(--ds-fs-title);margin-bottom:4px}
}
/* six narrow place cards (KT-1): the key goes before the name instead of over its end */
@container (max-width:160px){.pm-skills .sk-places .sk-slot .sk-main{display:block}.pm-skills .sk-places .sk-slot .sk-main .n{position:static;float:left;margin:0 5px 0 0}.pm-skills .sk-places .sk-slot .sk-main b{display:block;padding-right:0}.pm-skills .sk-places .sk-slot .sk-main small{clear:both;padding-top:2px}.pm-skills .sk-places .sk-slot .cd:not(.chip){display:none}}
`;

export function injectStyle(): void {
  installDesign();
  if (document.getElementById('pm-css')) return;
  const st = document.createElement('style');
  st.id = 'pm-css'; st.textContent = CSS + PAGE_CSS;
  document.head.appendChild(st);
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

export const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** the up and down arrows walk a list of options (the buttons that can be pressed), around its ends; the keyboard's Tab keeps working */
export function arrowKeys(list: HTMLElement): void {
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = [...list.querySelectorAll<HTMLButtonElement>('button:not(:disabled):not([data-nostop])')];
    if (!all.length) return;
    e.preventDefault(); e.stopPropagation();
    const i = all.indexOf(document.activeElement as HTMLButtonElement), down = e.key === 'ArrowDown';
    all[i < 0 ? (down ? 0 : all.length - 1) : (i + (down ? 1 : -1) + all.length) % all.length].focus();
  });
}

/** the line « Page ↓ for more » (« Right stick » with a pad) at the foot of the topmost page's reading zone, while there is more below (IA-02): the text a page lets
 *  the player read (its detail, its body, then the match sheet's column), never a list (its arrows walk it and the focus keeps its line in view) */
let hintEl: HTMLElement | null = null, hintQueued = false, watching = false;
function updateHint(): void {
  const root = topModal(), zone = root ? zoneFor<HTMLElement>(root, true) : null;
  // a page's body that is a list of buttons (the menu) is a list: the arrows walk it, and its last line is not covered by a pill (IA-03: it was, on a short screen)
  if (!zone || !zone.matches('.pm-detail, .pm-body, .pm-match') || zone.querySelector(':scope > .pm-btn') || !moreBelow(zone)) { hintEl?.classList.remove('on'); return; }
  if (!hintEl) { hintEl = el('div', 'pm'); hintEl.id = 'pm-more'; hintEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(hintEl); }
  const html = `<span class="k">${esc(tx('ui.more.key'))}</span><span class="p">${esc(tx('ui.more.pad'))}</span>`;
  if (hintEl.innerHTML !== html) hintEl.innerHTML = html;
  const r = zone.getBoundingClientRect();
  hintEl.style.left = `${r.left}px`; hintEl.style.width = `${r.width}px`; hintEl.style.top = `${r.bottom - 34}px`;
  // a page rises into place in 0.2 s (`ds-rise`): placed again once it has settled
  if (!hintEl.classList.contains('on')) setTimeout(queueHint, 280);
  hintEl.classList.add('on');
}
function queueHint(): void {
  if (hintQueued || typeof requestAnimationFrame === 'undefined') return;
  hintQueued = true;
  requestAnimationFrame(() => { hintQueued = false; updateHint(); });
}
/** a page opening or closing changes which zone is the topmost's: the body's children are watched, the line follows */
function watchPages(): void {
  if (watching || typeof MutationObserver === 'undefined') return;
  watching = true;
  new MutationObserver(queueHint).observe(document.body, { childList: true });
  window.addEventListener('resize', queueHint);
}

/** a list or a text taller than its box (journal Passe UM11): what goes on beyond the edge fades out, above and below, so that a line is never read as cut
 *  in two and one sees that there is more; the keyboard keeps the selected line clear of the fade (`scroll-padding-block`). Returns what a page calls when
 *  it fills the box again. */
export function scrollFade(box: HTMLElement): () => void {
  box.classList.add('pm-scroll');
  // one rule for every zone that scrolls (IA-02, src/input/zone.ts): Page ↓ / Page ↑ / Home / End at the keyboard, and a line that says so while there is more
  installPageKeys(); watchPages();
  const sync = (): void => {
    const v = `${box.scrollTop > 1 ? 't' : ''}${box.scrollHeight - box.clientHeight - box.scrollTop > 1 ? 'b' : ''}`;
    if (v) box.dataset.more = v; else delete box.dataset.more;
    queueHint();
  };
  box.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(box);
  // a row is never left as a fragment under the top edge (A-16 of journal Passe IA1: « them », the last words of the guide's row above the first, read under the header): once the
  // keyboard has brought a line into view, a row cut by the top edge shows whole, unless that would push the line that has the keyboard out of the bottom
  box.addEventListener('focusin', () => requestAnimationFrame(() => {
    // the room given to the box's end by an earlier run is taken back first: the focus moved, the box measures itself again
    if (box.dataset.endPad) { delete box.dataset.endPad; box.style.paddingBottom = ''; }
    const f = document.activeElement as HTMLElement | null, st = box.scrollTop;
    // a box too short to hold two rows and the 44 px the fade keeps clear (the list of a dialogue on a window of 375 px, 95 px tall) is left to the browser: there it treats a row
    // that covers the padded view as seen, and a row placed by this rule can leave the next one out of the box
    if (!f || !box.contains(f) || st < 2 || box.clientHeight < 200) return;
    const bt = box.getBoundingClientRect().top, top = (r: Element): number => r.getBoundingClientRect().top - bt + st, bottom = (r: Element): number => r.getBoundingClientRect().bottom - bt + st;
    const cut = [...box.children].filter((r) => (r as HTMLElement).offsetHeight > 0 && !r.contains(f) && top(r) < st - 1 && bottom(r) > st + 1);
    if (!cut.length) return;
    const to = Math.min(...cut.map(top));
    if (bottom(f) <= to + box.clientHeight) { box.scrollTop = to; return; }
    // the row cannot be shown whole without pushing the focused line out: it is let go under the edge instead (the focused line, below it, only moves up by what was shown of it);
    // near the end of the list, where the box cannot scroll that far, the box is given the room it lacks
    const c = Math.max(...cut.map(bottom)) - st, room = box.scrollHeight - box.clientHeight;
    if (st + c > room + 0.5) { box.style.paddingBottom = `${parseFloat(getComputedStyle(box).paddingBottom) + (st + c - room)}px`; box.dataset.endPad = '1'; }
    box.scrollTop = st + c;
  }));
  sync();
  return sync;
}

/** the foot's button: its key, then what it does (journal Passe UM11: one form on every page, Enter for the page's action, Esc for the way out) */
export function footBtn(key: string, label: string, act: () => void, primary = false): HTMLButtonElement {
  // the key's name in the page's language, its English name kept in data-key (the remapping, journal Passe RM2: RM-7)
  const b = el('button', `pm-btn${primary ? ' primary' : ''}`, `${keyCap(key)}<span>${esc(label)}</span>`);
  b.addEventListener('click', act);
  return b;
}

/** a button whose key is Esc is the way out, on the right */
export function fillFoot(f: HTMLElement, ...actions: Array<HTMLElement | null>): void {
  const all = actions.filter((a): a is HTMLElement => !!a);
  f.replaceChildren(...all);
  // a cap names its key in data-key (src/input/caps.ts)
  for (const a of all) { const k = a.querySelector('kbd'); a.classList.toggle('out', (k?.dataset.key ?? k?.textContent) === 'Esc'); }
}

/** the foot of a page or a band: what the page does on the left, the way out on the right, outside what scrolls */
export function footOf(...actions: Array<HTMLElement | null>): HTMLElement {
  const f = el('div', 'pm-foot');
  fillFoot(f, ...actions);
  return f;
}

/** the label of a page's way out: « Close », or « Back to the menu » for a page opened from the menu, where Esc goes back one step (the operator's IA-08 « Entrée dite
 *  partout, Échap d’un cran, la carte plus parlante », journal Passe IA2; A-11 of journal Passe IA1); set by the town's interface while it builds such a page */
let outLabel: string | null = null;
export const setOutLabel = (label: string | null): void => { outLabel = label; };
export const closeLabel = (): string => outLabel ?? tx('ui.close');

/** the foot's Enter for a list the arrows walk (a dialogue, the list Q, the map, the menu: B-22 of journal Passe IA1): it says that Enter does the focused line's
 *  action, and does it when clicked. Not a stop of the arrows: they walk the lines. `list` holds the lines only, not the foot. */
export function enterFoot(list: HTMLElement, label: string): HTMLButtonElement {
  let last: HTMLButtonElement | null = null;
  list.addEventListener('focusin', (e) => { const t = (e.target as HTMLElement).closest<HTMLButtonElement>('.pm-btn'); if (t && list.contains(t)) last = t; });
  const b = footBtn('Enter', label, () => { const t = last && last.isConnected && !last.disabled ? last : list.querySelector<HTMLButtonElement>('button:not(:disabled)'); t?.click(); }, true);
  b.tabIndex = -1; b.dataset.nostop = '1';
  return b;
}

/** a line of a list with its detail beside it (the gear's page, journal Passe UM9): selected by the keyboard or the mouse, pressed by Enter or a click; a line
 *  out of reach stays selectable */
export function pickRow(html: string, on: { select(b: HTMLButtonElement): void; press(): void; off?: boolean }): HTMLButtonElement {
  const b = el('button', 'pm-btn', html);
  if (on.off) b.setAttribute('aria-disabled', 'true');
  b.addEventListener('focus', () => { b.parentElement?.querySelectorAll('.pm-btn.on').forEach((x) => x.classList.remove('on')); b.classList.add('on'); on.select(b); });
  b.addEventListener('mouseenter', () => b.focus({ preventScroll: true }));
  b.addEventListener('click', () => on.press());
  return b;
}

/** a page on the full-screen veil: the card, what scrolls in it, its foot */
export function pageShell(label: string, cls = ''): { root: HTMLElement; card: HTMLElement; body: HTMLElement; foot: HTMLElement } {
  injectStyle();
  const root = el('div', 'pm pm-overlay'), card = el('div', `pm-card${cls ? ` ${cls}` : ''}`), body = el('div', 'pm-body'), foot = el('div', 'pm-foot');
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', label);
  card.append(body, foot); root.appendChild(card);
  scrollFade(body);
  return { root, card, body, foot };
}

/** a modal page over the scene, on a full-screen veil, or `band`: a band at the foot of the screen, the scene kept above it (what is read in
 *  passing, the news); resolves with the id of the button pressed. A primary button is the page's action (Enter), another its way out (Esc). */
export function overlay(html: string, buttons: Array<{ id: string; label: string; primary?: boolean }>, band = false): { root: HTMLElement; done: Promise<string> } {
  injectStyle();
  const root = el('div', `pm pm-overlay${band ? ' pm-band' : ''}`), card = el('div', 'pm-card'), body = el('div', 'pm-body', html), acts = footOf();
  card.setAttribute('role', 'dialog');
  card.append(body, acts); arrowKeys(acts);
  root.appendChild(card);
  const done = new Promise<string>((res) => {
    fillFoot(acts, ...buttons.map((b) => { const x = footBtn(b.primary ? 'Enter' : 'Esc', b.label, () => { root.remove(); res(b.id); }, b.primary); x.dataset.id = b.id; return x; }));
  });
  // the way out answers its key, on a page with no listener of its own too
  root.addEventListener('keydown', (e) => { const out = acts.querySelector<HTMLElement>('.out'); if (e.key === 'Escape' && out) { e.stopPropagation(); out.click(); } });
  document.body.appendChild(root);
  if (!band) scrollFade(body);
  // the sheet opens at its top (a long journal is read from its title), its button focused
  (card.querySelector('.pm-btn.primary') as HTMLButtonElement | null ?? card.querySelector('.pm-btn') as HTMLButtonElement | null)?.focus({ preventScroll: true });
  return { root, done };
}
