/** The pages out of the fight in the duel's drawing (journal Passe HD2, the same trial as Passe HD1: the operator, « nous pouvons améliorer l'UI hors combat qui est encore trop
 *  terne », then on the pause repainted « nous devons adapter le reste de UI de la même manière »): a page's columns are plates with the double fine rule and four accent corners,
 *  floating over a city that shows through and catches a warm light; every choice (a menu line, an answer, a row) is a card with a band of its colour and its sign
 *  (src/ui/design/choice.ts); a title rests on a rule with a diamond; a face stands in a round medallion; a skill and a piece wear their family's colour, the two big ranks their frame;
 *  the town's figures, its prompt and its corner stand on plates of their own. Laid over the pages' own sheets (src/ui/style.ts and each page's), which it never rewrites: what changes
 *  a measure holds only on a window of 1001 x 481 and up, so a small screen keeps its layout and takes the colours. */

const WIDE = '@media (min-width:1001px) and (min-height:481px)';
const SHORT = '@media (max-height:480px)';
const gold = (pc: number) => `color-mix(in srgb,var(--ds-accent) ${pc}%,transparent)`;
const ink = (pc: number) => `color-mix(in srgb,var(--ds-ink) ${pc}%,transparent)`;
const tint = (pc: number, fallback = 'var(--ds-ivory)') => `color-mix(in srgb,var(--tint,${fallback}) ${pc}%,transparent)`;

/** four accent brackets, one a corner */
const MARK = 'linear-gradient(var(--ds-accent),var(--ds-accent))';
const CORNERS = ['left 6px top 6px/16px 2px', 'left 6px top 6px/2px 16px', 'right 6px top 6px/16px 2px', 'right 6px top 6px/2px 16px',
  'left 6px bottom 6px/16px 2px', 'left 6px bottom 6px/2px 16px', 'right 6px bottom 6px/16px 2px', 'right 6px bottom 6px/2px 16px'].map((at) => `${MARK} ${at} no-repeat`).join(',');
/** a plate: ink, the double fine rule, the corners, a warm light from its top */
const plate = `background:${CORNERS},linear-gradient(180deg,${gold(14)},transparent 150px),var(--ds-plate);border:1px solid var(--ds-rim);border-radius:6px;box-shadow:var(--ds-liser)`;
/** a plate too small for corners */
const chip = 'background:var(--ds-plate);border:1px solid var(--ds-rim);border-radius:4px;box-shadow:var(--ds-liser)';

/** the lines that are choices: an answer, a line of the menu or of the map, a row of a page's left column */
const CHOICES = ['.pm .opts .pm-btn', '.pm .pm-menu .pm-body .pm-btn', '.pm .pm-map .pm-body .pm-btn', '.pm .pm-two .pm-glist:not(.sk-tiles) .pm-btn'];
const choice = (state = '') => CHOICES.map((c) => `${c}${state}`).join(',');
const headers = (end = '') => ['.pm .pm-col>.pm-head .pm-h', '.pm .pm-body>h2.pm-h:first-child', '.pm .pm-goods>.pm-ghead .pm-h'].map((h) => `${h}${end}`).join(',');

export const PAGE_CSS = `
.pm .fam-offensive{--fam:var(--ds-harm-fill);--famt:var(--ds-harm)}
.pm .fam-defensive{--fam:var(--ds-guard-fill);--famt:var(--ds-guard)}
.pm .fam-support{--fam:var(--ds-heal-fill);--famt:var(--ds-heal)}
/* a choice's colour: its band and its light (--tint), its sign (--sign) */
.pm .tk-gold{--tint:var(--ds-accent);--sign:var(--ds-accent)}
.pm .tk-heal{--tint:var(--ds-heal-fill);--sign:var(--ds-heal)}
.pm .tk-harm{--tint:var(--ds-harm-fill);--sign:var(--ds-harm)}
.pm .tk-guard{--tint:var(--ds-guard-fill);--sign:var(--ds-guard)}
.pm .tk-arcane{--tint:var(--ds-arcane-fill);--sign:var(--ds-arcane)}
.pm .tk-plain{--sign:var(--ds-ivory)}

/* the choices are cards; the one the keyboard or the pointer is on is ringed in the accent and fills with its colour */
${choice()}{box-sizing:border-box;border:1px solid ${tint(36)};border-left:4px solid var(--tint,var(--ds-line));border-radius:4px;background:linear-gradient(90deg,${tint(20)},${tint(3)} 82%);margin:0 0 5px;padding:6px 10px}
${choice(':focus:not(:disabled)')},${choice('.on')}{color:var(--ds-ivory);border-color:var(--ds-accent);border-left-color:var(--tint,var(--ds-accent));box-shadow:0 0 0 1px var(--ds-accent);background:linear-gradient(90deg,${tint(34, 'var(--ds-accent)')},${tint(10, 'var(--ds-accent)')})}
/* on the card the keyboard is on, the quiet words are read on its light: they turn ivory, a day's number sits on ink */
.pm .pm-btn.on :is(.why,.me,.pm-who,small),.pm .pm-btn:focus:not(:disabled) :is(.why,.me,.pm-who,small){color:var(--ds-ivory)}
.pm .pm-btn.on>.pm-num,.pm .pm-btn:focus:not(:disabled)>.pm-num{color:var(--ds-ivory);background:var(--ds-ink)}
.pm .pm-settings .pm-detail .pm-btn:focus:not(:disabled){background:linear-gradient(90deg,${gold(24)},${gold(8)} 55%,transparent 92%)}
.pm .pm-btn>.ds-ic.lead{order:-1;flex:none;align-self:center;width:20px;height:20px;color:var(--sign,var(--ds-accent))}
/* a face, a day's number, at the head of a row */
.pm .pm-btn>.pm-face,.pm .pm-btn>.pm-num{order:-1;flex:none;align-self:center;box-sizing:content-box;width:32px;height:32px;border-radius:50%;border:1px solid var(--ds-rim);background:radial-gradient(circle at 50% 30%,${gold(34)},var(--ds-ink) 80%);overflow:hidden}
.pm .pm-face img{display:block;width:32px;height:32px;image-rendering:pixelated}
.pm .pm-btn>.pm-num{display:grid;place-items:center;font:400 var(--ds-fs-label)/1 var(--ds-title);color:var(--ds-accent);border-color:var(--ds-accent)}

/* the tiles and the places of the skills and of the gear */
.pm .sk-tile,.pm .sk-slot{border-color:var(--ds-line);background:linear-gradient(165deg,color-mix(in srgb,var(--ds-ivory) 10%,transparent),color-mix(in srgb,var(--ds-ivory) 2%,transparent) 70%)}
.pm .sk-tile[class*=fam-],.pm .sk-slot[class*=fam-]{border-top:3px solid var(--fam)}
.pm .sk-tile[class*=fam-][aria-pressed=true],.pm .sk-slot[class*=fam-]:not(.free){background:linear-gradient(165deg,color-mix(in srgb,var(--fam) 20%,transparent),transparent 72%)}
.pm .sk-tile.rk-super[class*=fam-],.pm .sk-slot.rk-super[class*=fam-]{background:linear-gradient(0deg,color-mix(in srgb,var(--ds-arcane-fill) 46%,transparent),transparent 76%)}
.pm .sk-tile.rk-ultimate[class*=fam-],.pm .sk-slot.rk-ultimate[class*=fam-]{background:linear-gradient(0deg,${gold(30)},transparent 76%)}
.pm .rk-super .rkw{color:var(--ds-arcane)}
.pm .rk-ultimate .rkw{color:var(--ds-accent)}
.pm .sk-tile .ds-ic,.pm .sk-slot .ds-ic{color:var(--famt,var(--ds-accent));margin-right:6px}
/* the name is the first thing in a button's markup, the sign is drawn before it */
.pm .sk-tile b:has(>.ds-ic),.pm .sk-places .sk-slot .sk-main b:has(>.ds-ic){display:flex;align-items:center}
.pm .sk-tile b>.ds-ic,.pm .sk-slot .sk-main b>.ds-ic{order:-1;flex:none}
.pm .sk-tile.on,.pm .sk-slot:has(.sk-main.on),.pm .sk-slot.armed,.pm .gp-case.hit{border-color:var(--ds-accent);box-shadow:0 0 0 1px var(--ds-accent)}
.pm .sk-slot.free{background:none}
@container (max-width:160px){.pm .sk-slot .sk-main b>.ds-ic{display:none}}
.pm .sk-chipf[aria-pressed=true]{background:${gold(22)}}
/* a winner's card */
.pm .sk-tiles .cd-tile{border-top:3px solid var(--tint);background:linear-gradient(165deg,${tint(30)},transparent 76%)}
.pm .cd-tile>.ds-ic{position:absolute;right:8px;bottom:6px;width:26px;height:26px;margin:0;color:var(--sign);opacity:.5;pointer-events:none}

/* words that carry a meaning: a gain, a loss, the coins, the section's name */
.pm .pm-cmp .a.up,.pm .pm-cmp .m.up{color:var(--ds-heal)}
.pm .pm-cmp .a.down,.pm .pm-cmp .m:not(.up):not(.h){color:var(--ds-harm)}
.pm .cost.gain{color:var(--ds-heal)}
.pm .pm-purse b .ds-ic{color:var(--ds-accent);width:.7em;height:.7em;margin-right:7px;vertical-align:0}
.pm .sk-lab,.pm .pm-stats .ttl,.pm .pm-dlg .opts .pm-sub,.pm .pm-col .pm-detail .pm-sub,.pm .pm-body>.pm-sub.pm-gap{color:var(--ds-accent)}
.pm .pm-stats dt .ds-ic{margin-right:8px}
.pm .st-hp .ds-ic{color:var(--ds-heal)}
.pm .st-atk .ds-ic{color:var(--ds-harm)}
.pm .st-def .ds-ic{color:var(--ds-guard)}
.pm .st-end .ds-ic,.pm .st-viv .ds-ic,.pm .st-effect .ds-ic{color:var(--ds-accent)}
.pm .pm-vs tbody tr:nth-child(odd) td{background:color-mix(in srgb,var(--ds-ivory) 6%,transparent)}
.pm .pm-vs th:nth-child(2){color:var(--ds-ivory)}
.pm .pm-vs th:nth-child(3){color:var(--ds-harm)}
.pm .pm-sub>.ds-ic{margin-right:8px;color:var(--ds-accent)}

/* the standings' faces; the player's line and the next opponent's */
.pm .pm-btn .pm-port{flex:none;align-self:center;width:32px;height:32px;border-radius:50%;border:1px solid var(--ds-rim);overflow:hidden;background:var(--ds-ink)}
.pm .pm-btn .pm-port img{display:block;width:32px;height:32px}
.pm .pm-btn.bd-me{--tint:var(--ds-accent);color:var(--ds-accent)}
.pm .pm-btn.bd-foe{--tint:var(--ds-harm-fill)}
.pm .pm-btn.bd-foe .pm-port{border:2px solid var(--ds-harm-fill)}
.pm .pm-btn.bd-foe .cost{color:var(--ds-harm)}

/* the end of a bout says which way it went; a question's two answers */
.pm .pm-big.won{color:var(--ds-accent)}
.pm .pm-big.lost{color:var(--ds-harm)}
.pm .pm-foot .pm-btn[data-confirm]{padding:3px 16px;border:1px solid var(--ds-guard-fill);border-radius:4px;background:color-mix(in srgb,var(--ds-guard-fill) 30%,transparent)}
.pm .pm-foot .pm-btn[data-confirm=no]{border-color:var(--ds-accent);background:${gold(22)}}

/* « Details » stands on the left, before a way out */
.pm .pm-foot:has(.out) [data-id=details]{order:-1}

/* a result in figures: a chip a change, a line a bout, one advice */
.pm .pm-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:4px 0 8px}
.pm .pm-chip{display:inline-flex;align-items:center;gap:8px;padding:3px 14px;border:1px solid var(--ds-rim);border-radius:999px;background:var(--ds-plate);font-size:var(--ds-fs-small);color:var(--ds-ivory);white-space:nowrap}
.pm .pm-chip .ds-ic{color:var(--ds-accent)}
.pm .pm-chip.good .ds-ic{color:var(--ds-heal)}
.pm .pm-chip.bad{border-color:var(--ds-harm-fill)}
.pm .pm-chip.bad .ds-ic{color:var(--ds-harm)}
.pm .pm-body .pm-lab{margin:14px 0 4px;color:var(--ds-accent);text-align:center}
.pm .pm-bouts{list-style:none;margin:0;padding:0;text-align:center}
.pm .pm-bouts li{margin:2px 0;font-size:var(--ds-fs-small);color:var(--ds-ivory)}
.pm .pm-bouts b{font-weight:600;color:var(--ds-accent)}
.pm .pm-advice{margin:0 auto;max-width:560px;text-align:center}
.pm .pm-more:not([hidden]){margin-top:14px;padding-top:6px;border-top:1px solid var(--ds-line)}
${SHORT}{.pm .pm-big{padding-bottom:0;margin:0}.pm .pm-big::before,.pm .pm-big::after{display:none}.pm .pm-chips{gap:4px;margin:2px 0 4px}.pm .pm-chip{padding:1px 8px;gap:5px}.pm .pm-body .pm-lab{margin:6px 0 2px}.pm .pm-bouts{display:flex;flex-wrap:wrap;justify-content:center;gap:0 16px}}

/* the two fighters at the head of a result: the winner ringed in the accent, the one beaten dimmed; the word under them on its rule */
.pm .pm-faceoff{display:flex;justify-content:center;align-items:flex-end;gap:64px;margin-bottom:4px}
.pm .pm-vf{display:flex;flex-direction:column;align-items:center;gap:4px}
.pm .pm-vf i{display:grid;place-items:center;padding:4px;border-radius:50%;border:2px solid var(--ds-rim);background:var(--ds-ink)}
.pm .pm-vf canvas{display:block;image-rendering:pixelated}
.pm .pm-vf small{font:400 var(--ds-fs-label)/1.15 var(--ds-title);color:var(--ds-ivory)}
.pm .pm-vf.won i{border-color:var(--ds-accent);box-shadow:0 0 0 3px ${gold(30)};background:radial-gradient(circle at 50% 30%,${gold(46)},var(--ds-ink) 80%)}
.pm .pm-vf.won small{color:var(--ds-accent)}
.pm .pm-vf.lost{opacity:.55}
.pm .pm-big{position:relative;padding-bottom:14px}
.pm .pm-big::after{content:'';position:absolute;left:50%;bottom:4px;width:200px;margin-left:-100px;height:2px;background:linear-gradient(90deg,transparent,currentColor,transparent)}
.pm .pm-big::before{content:'';position:absolute;left:50%;bottom:1px;width:8px;height:8px;margin-left:-4px;transform:rotate(45deg);background:currentColor}
${SHORT}{.pm .pm-faceoff{display:none}}

/* a setting: its range a track with a diamond to hold, its box a diamond */
.pm .pm-card input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px}
.pm .pm-card input[type=range]::-webkit-slider-thumb{width:13px;height:13px;margin-top:-5px;transform:rotate(45deg);border:2px solid var(--ds-ivory)}
.pm .pm-card input[type=range]::-moz-range-track{height:4px}
.pm .pm-settings .pm-check{transform:rotate(45deg) scale(.82);border-color:var(--ds-accent)}

/* a small screen: the cards are tighter, a face or a number leaves the row its room */
${SHORT}{${choice()}{margin-bottom:3px;padding:3px 8px}.pm .pm-btn>.ds-ic.lead{width:15px;height:15px}.pm .pm-btn>.pm-face,.pm .pm-btn>.pm-num{display:none}.pm .pm-dlg .opts .pm-btn{border-width:1px 1px 1px 2px;border-left-width:2px;padding:2px 4px}.pm .opts .pm-btn>.ds-ic.lead{display:none}}

${WIDE}{
  /* the city shows through, the light falls warm from a corner; what is read stands on plates */
  .pm-overlay{background:radial-gradient(75% 60% at 6% 0,${gold(20)},transparent 100%),radial-gradient(120% 100% at 50% 42%,${ink(46)} 0,${ink(70)} 100%)}
  .pm-overlay:not(.pm-band) .pm-card:not(.pm-two){padding:18px 28px 16px;${plate}}
  .pm-overlay .pm-card.pm-two{padding:0;height:min(880px,calc(100vh - 32px));column-gap:16px;grid-template-columns:minmax(0,544px) minmax(0,1fr)}
  /* the hero's column keeps its pieces' names on one line */
  .pm-overlay .pm-card.pm-two.pm-gear>.pm-self,.pm-overlay .pm-card.pm-two.pm-wares>.pm-self{padding-left:10px;padding-right:10px;column-gap:12px}
  .pm-overlay .pm-card.pm-two.pm-days{grid-template-columns:minmax(0,360px) minmax(0,1fr)}
  .pm-overlay .pm-card.pm-two>*{padding:12px 18px 12px;${plate}}
  .pm-overlay .pm-card.pm-two.pm-skills.pm-solo{grid-template-columns:minmax(0,1fr);width:min(1076px,100%)}
  /* a tile wears its family as a crest in its corner: beside the name it took the room a name needs */
  .pm .sk-tile b>.ds-ic{position:absolute;right:6px;bottom:5px;width:26px;height:26px;margin:0;opacity:.4;pointer-events:none}
  .pm-overlay.pm-band:not(.tu-band):not(.tu-hint) .pm-card{max-width:1180px;padding:18px 28px 16px;${plate}}
  .pm-overlay.pm-band.tu-band:not(.tu-duel):not(.tu-solid){padding-bottom:80px}
  .pm-overlay.pm-band.tu-band:not(.tu-duel):not(.tu-solid) .pm-card{max-width:1180px;padding:14px 28px 14px;${plate}}
  /* a title rests on a rule with a diamond at its head */
  /* (the rule is drawn in the title's own padding: a page's catalogue keeps its rows) */
  ${headers()}{position:relative;padding-bottom:5px}
  ${headers('::after')}{content:'';position:absolute;left:14px;bottom:0;width:150px;height:2px;background:linear-gradient(90deg,var(--ds-accent),transparent)}
  ${headers('::before')}{content:'';position:absolute;left:0;bottom:-3px;width:8px;height:8px;transform:rotate(45deg);background:var(--ds-accent)}
  /* the face at the head of a page's right side, in its ring */
  /* the opponent's ring is drawn outside the picture: it takes no room from the column */
  .pm .pm-foe .pm-port{flex:none;line-height:0;border-radius:50%;box-shadow:0 0 0 2px var(--ds-harm-fill);background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--ds-harm-fill) 44%,transparent),var(--ds-ink) 80%)}
  .pm .pm-foe .pm-port img{display:block;border-radius:50%}
  .pm .pm-who img{border-radius:50%;border:2px solid var(--ds-accent);padding:2px;background:radial-gradient(circle at 50% 30%,${gold(38)},var(--ds-ink) 80%)}
  .pm .pm-skills .pm-who img{border-color:var(--ds-harm-fill);background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--ds-harm-fill) 44%,transparent),var(--ds-ink) 80%)}
  .pm-foot .pm-btn.primary{padding:4px 14px 4px 8px;border:1px solid var(--ds-accent);border-radius:4px;background:${gold(16)}}
  .pm .pm-menu .pm-body .pm-btn{align-items:center;gap:14px;padding:2px 12px;margin-bottom:3px}
  .pm-talk .pm-foot{padding-top:10px}
}
@media (min-width:1001px) and (min-height:481px) and (max-height:900px){
  .pm-overlay .pm-card.pm-two{grid-template-columns:minmax(0,452px) minmax(0,1fr)}
  .pm-overlay .pm-card.pm-two.pm-gear{grid-template-columns:minmax(0,484px) minmax(0,1fr)}
}

/* the dialogue and the list on demand: the face in its medallion, the words and the answers on plates */
@media (min-width:1101px) and (min-height:481px){
  .pm-talk .pm-dlg{grid-template-columns:112px minmax(0,1fr) minmax(380px,440px);column-gap:18px}
  .pm-talk .pm-dlg.here{grid-template-columns:minmax(0,1fr) minmax(380px,440px)}
  .pm-talk .pm-dlg .port{display:grid;place-items:center;width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 50% 30%,${gold(40)},var(--ds-ink) 78%);border:2px solid var(--ds-accent);box-shadow:var(--ds-liser)}
  .pm-talk .pm-dlg .who{padding:14px 22px 16px;${plate}}
  .pm-talk .pm-dlg.here .who{justify-self:start;min-width:320px}
  .pm-talk .pm-dlg .side{padding:10px 14px 10px;${plate}}
}

/* the title: its choices are cards, each its colour; its name rests on a rule with a diamond */
body #title-menu{border-bottom:0}
#title-screen #title-menu .pm-btn{--tint:var(--ds-accent);align-items:center;gap:14px;margin:0 0 8px;padding:9px 16px;${chip};border-left:4px solid var(--tint);background:linear-gradient(90deg,${tint(26)},transparent 80%),var(--ds-plate)}
#title-screen #title-menu .pm-btn[data-id=new]{--tint:var(--ds-harm-fill)}
#title-screen #title-menu .pm-btn[data-id=explore]{--tint:var(--ds-guard-fill)}
#title-screen #title-menu .pm-btn[data-id=settings]{--tint:var(--ds-arcane-fill)}
#title-screen #title-menu .pm-btn::before{display:none}
#title-screen #title-menu .pm-btn>.ds-ic{order:-1;color:var(--ds-accent)}
#title-screen #title-menu .pm-btn:focus,#title-screen #title-menu .pm-btn:hover{border-color:var(--ds-accent);border-left-color:var(--tint);box-shadow:0 0 0 1px var(--ds-accent);background:linear-gradient(90deg,${tint(50)},${tint(10)}),var(--ds-plate)}
#title-screen .name{position:relative}
#title-screen .name::after{content:'';display:block;width:min(340px,80%);height:2px;margin:8px 0 0 16px;background:linear-gradient(90deg,var(--ds-accent),transparent)}
#title-screen .name::before{content:'';position:absolute;left:0;bottom:-3px;width:8px;height:8px;transform:rotate(45deg);background:var(--ds-accent)}
@media (max-height:480px){#title-screen #title-menu .pm-btn{margin:0 0 4px;padding:4px 10px}#title-screen .name::after{margin-top:4px}}

/* the town: the day, the figures, the keys, what there is to do and the prompt stand on plates */
#pm-status .clock .ds-ic,#pm-status .where .ds-ic{color:var(--ds-accent);margin-right:8px}
/* on a small screen the figures keep their two lines and the standings their names: no sign, no face takes their room */
#pm-figs .ds-ic{display:none;color:var(--ds-accent)}
@media (max-width:700px),(max-height:480px){.pm .pm-btn .pm-port{display:none}}
#pm-figs .hurt .ds-ic{color:var(--ds-harm)}
body #pm-figs .hurt b,body #pm-figs .hurt small{color:var(--ds-harm)}
${WIDE}{
  body #pm-veil-l,body #pm-veil-r{opacity:.5}
  body #pm-status{left:22px;top:18px;padding:10px 22px 12px 18px;${plate}}
  body #pm-status .ticks{margin:8px 0}
  body #pm-status .ticks i{width:26px;height:5px;border-radius:2px}
  body #pm-status .ticks i.on{background:color-mix(in srgb,var(--ds-accent) 48%,var(--ds-ink))}
  body #pm-status .ticks i.cur{height:5px;background:var(--ds-accent)}
  body #pm-figs{right:22px;top:18px;gap:10px}
  body #pm-figs>div{display:grid;grid-template-columns:auto auto;align-items:center;column-gap:10px;padding:6px 14px 6px 12px;${chip};border-top:2px solid var(--ds-accent)}
  body #pm-figs>div>.ds-ic{display:block;grid-row:1 / 3;width:22px;height:22px}
  body #pm-figs small{margin-top:2px;color:var(--ds-muted)}
  body #pm-hints{right:22px;bottom:20px;gap:10px;padding:0;background:none}
  body #pm-hints .pm-btn{padding:8px 16px 8px 10px;${chip}}
  body #pm-hints .pm-btn.primary,body #pm-hints .pm-btn.lit{border-color:var(--ds-accent)}
  body #pm-todo{right:22px;bottom:80px;padding:12px 20px 14px;${plate}}
  body #pm-todo h3{color:var(--ds-accent)}
  body #pm-prompt{padding:9px 24px;border-radius:999px;background:var(--ds-plate);border:1px solid var(--ds-accent);box-shadow:var(--ds-liser)}
  body .pm-exit{padding:4px 16px;border-radius:999px;background:var(--ds-plate);border:1px solid var(--ds-rim)}
  body .pm-exit.shut{border-color:var(--ds-line)}
}
`;
