import type { TimeOfDay } from '../atmosphere/DayState';
import { fontsReady, installDesign } from '../ui/design/system';
import { CSS } from './ArenaHud';
import { DYN_CSS, DYN_TEXTS_EN, DYN_TEXTS_FR_GAME, type DynTexts } from './DynamicHud';
import type { AutoGauge, AutoHudModel, AutoReplay, ReplayEvent, Seat } from './autoView';
import { num, skillName, tx, word, type TextKey } from '../narrative/text';
import { FOE_SKILLS } from '../combat/v2duel';
import { AUTO_RULES } from '../combat/auto';
import { skillRank } from '../combat/autoData';
import { actName, bindCap, keyCap } from '../input/caps';
import { activates, BREATH_MS, breathe } from '../input/press';
import { actsOf } from '../settings/settings';
import { MIN_TEXT, PHONE_QUERY } from '../ui/design/tokens';
import { icon, type IconName } from '../ui/design/icons';

/** The HUD of the duel played by the computer (lot 2 of briefs/combat-auto.md § 17.3, journal Passe LC3): « deux barres de charge, les PV, les jauges, les PA,
 *  les quatre compétences et leurs recharges, ×2 et « Passer » » (§ 17.3). Built on the arena HUD's rules (ArenaHud.ts and DynamicHud.ts: direction A
 *  « Voile », the tone following the arena's day state, the embedded fonts, no text under 16 px on a computer or 14 px on a phone): each fighter's card holds
 *  its health, its gauge toward a break (DB5-4), its wards and boosts, and what it charges now on the timeline with the charge filling; Ren's card his AP;
 *  the foot of the screen Ren's four skills in his order (AC-09), each with its AP and its cooldown (DB5-3), the one charging lit; then ×2 and « Skip » (AC-13,
 *  « Garder DB5 : PV ×2, avec ×2 et Passer »). The player does nothing in the duel: the keys are the duel's own (the remapping, journal Passe RM3), the attack's
 *  key for ×2, the dodge's for « Skip », the pause's to pause; every DOM write goes through a cache. The model « La Brute » (PB-1, lot 2, briefs/combat-auto.md
 *  § 33.5): no AP; each skill's uses in the bout as pips under its name (a filled square a use left), the opening on a fighter's card with its seconds (« Open »,
 *  « Faille »), an interruption and a parry said over the fighter they leave open, a light attack's blows as one number (§ 35.6), a blow in a break or an
 *  opening saying it under its number, the duel's own multiplier. */

export interface AutoTexts extends DynTexts {
  speed: string; speedSub: string; speedOn: string; skip: string; skipSub: string;
  /** the pause's control on the foot (the operator's IA-09 « Tout dire là où le joueur décide », journal Passe IA2; C-02 of journal Passe IA1: its key was shown nowhere) */
  pauseBtn: string; pauseSub: string;
  /** the pause's menu (the operator's play-test of 04/12/2026, journal Passe MA1): no press skips a bout; its two questions, each saying what it does; `giveUpFree` the training's,
   *  `giveUpReview` a bout watched again; `cineSkip` a cinematic's own skip line, which skips the animation and never the bout */
  resumeBtn: string; skipBtn: string; giveUpBtn: string; skipAsk: string; skipWhat: string; giveUpAsk: string; giveUpWhat: string; giveUpFree: string; giveUpReview: string; yes: string; no: string; cineSkip: string;
  charging: (name: string) => string; order: string; secs: (n: number) => string; waiting: string; clash: string;
  /** lot 2 of « La Brute »: the opening's tag and float, an interruption, a parry, where a blow landed (the duel's multiplier), a skill's uses */
  openOn: string; opened: string; interrupted: string; parried: string; inBreak: (k: number) => string; inOpen: (k: number) => string;
  /** the action points (the operator's PQ-16, journal Passe CC10): a skill's price on its key, the points a fighter holds, a press that cannot be paid */
  price: (n: number) => string; points: (held: number, cap: number) => string; noPoints: string;
  /** the points said under the squares (the operator's L5-1 « A », journal Passe CC25): « 1 / 4 AP » */
  paCount: (held: number, cap: number) => string;
  /** the parry band's label on the opponent's charge bar (L5-7) and the half-line under a reaction that would do nothing against this blow (L5-8) */
  parryLabel: string; reactNoGuard: string; reactNoDodge: string;
  /** the player's reactions (the operator's PQ-1 to PQ-3, journal Passe CC12): the two controls' names, a press taken (a guard that is a parry), and why one was refused */
  reactGuard: string; reactDodge: string; reactParry: string; reactWhy: Record<'pa' | 'down' | 'none' | 'done' | 'cant', string>;
  /** an ultimate that failed, over its striker (the operator's note on SK-6, journal Passe SK2): guarded, dodged, parried, cut, lost in a clash */
  ultMiss: Record<UltMiss, string>;
  /** the new skills (the operator's NC-10 « Ainsi », journal Passe SK4): Disarm's lifting and Wrist Strike's wait, over the target */
  stripped: string; sapped: string; reflected: string;
  /** what a super breaks besides the gauge (journal Passes SU1 / SU2), over its target: the armour, the wind, the legs, the guard */
  marks: Record<string, string>;
  /** the harmful states (the operator's GE-8 « Ainsi », journal Passe GP4-2): each one's word over its fighter and on its card; a blow its striker's blindness made miss */
  states: Record<string, string>; missed: string; frozen: string; crit: string;
  /** the health at 30 % and under, said beside the action points (journal Passe HD1) */
  lowHp: string;
}
export type UltMiss = 'guarded' | 'dodged' | 'parried' | 'cut' | 'lost' | 'missed';
const EN_EXTRA = { speed: '×2', speedSub: 'twice as fast', speedOn: 'back to ×1', skip: 'Skip', skipSub: 'to the result', pauseBtn: 'Pause', pauseSub: 'the bout waits',
  resumeBtn: 'Resume', skipBtn: 'Skip the bout', giveUpBtn: 'Give up', skipAsk: 'Skip the bout?', skipWhat: 'The rest of the bout is played without you, straight to the result.',
  giveUpAsk: 'Give up?', giveUpWhat: 'Giving up is a defeat, as when the bout is left.', giveUpFree: 'Nothing is at stake in training: you go back to the Cité and lose nothing.', giveUpReview: 'Nothing changes: you go back to the training ground.', yes: 'Yes', no: 'No', cineSkip: 'Skip the animation', charging: (n: string) => `Charging ${n}`, order: 'Your order', secs: (n: number) => `${n} s`, waiting: 'At your next choice', clash: 'Clash',
  openOn: 'Open', opened: 'Open!', interrupted: 'Interrupted', parried: 'Parried', inBreak: (k: number) => `in the break ×${k}`, inOpen: (k: number) => `in the opening ×${k}`, price: (n: number) => `${n} AP`, paCount: (h: number, c: number) => `${h} / ${c} AP`, parryLabel: 'Parry', reactNoGuard: 'Goes through a guard', reactNoDodge: 'Cannot be dodged', points: (h: number, c: number) => `${h} of ${c} action points`, noPoints: 'Not enough AP', reactGuard: 'Guard', reactDodge: 'Dodge', reactParry: 'Parry!', reactWhy: { pa: 'Not enough AP', down: 'Cannot react now', none: 'Nothing to answer', done: 'Already answered', cant: 'No use against this blow' },
  ultMiss: { guarded: 'Ultimate guarded', dodged: 'Ultimate dodged', parried: 'Ultimate parried', cut: 'Ultimate cut', lost: 'Ultimate lost', missed: 'Ultimate missed' }, stripped: 'Disarmed', sapped: 'Sapped', reflected: 'Thorns', lowHp: 'Low health', marks: { rend: 'Armour rent', winded: 'Winded', hobble: 'Hobbled', crack: 'Guard broken' }, states: { poison: 'Poison', burn: 'Burn', blind: 'Blinded', bleed: 'Bleeding', curse: 'Cursed', paralysis: 'Paralysed' }, missed: 'Missed', frozen: 'Frozen', crit: 'Critical!' };
const comma = (k: number): string => String(k).replace('.', ',');
const FR_EXTRA = { speed: '×2', speedSub: 'deux fois plus vite', speedOn: 'retour à ×1', skip: 'Passer', skipSub: 'au résultat', pauseBtn: 'Pause', pauseSub: 'le combat attend',
  resumeBtn: 'Reprendre', skipBtn: 'Passer le combat', giveUpBtn: 'Abandonner', skipAsk: 'Passer le combat ?', skipWhat: 'La fin du combat se joue sans vous, jusqu’au résultat.',
  giveUpAsk: 'Abandonner ?', giveUpWhat: 'Abandonner est une défaite, comme quitter le combat.', giveUpFree: 'Rien n’est en jeu à l’entraînement : vous revenez à la Cité sans rien perdre.', giveUpReview: 'Rien ne change : vous revenez au terrain d’entraînement.', yes: 'Oui', no: 'Non', cineSkip: 'Passer l’animation', charging: (n: string) => `Charge : ${n}`, order: 'Votre ordre', secs: (n: number) => `${n} s`, waiting: 'À votre prochain choix', clash: 'Entrechoc',
  openOn: 'Faille', opened: 'Faille !', interrupted: 'Interrompu', parried: 'Paré', inBreak: (k: number) => `dans la rupture ×${comma(k)}`, inOpen: (k: number) => `dans la faille ×${comma(k)}`, price: (n: number) => `${n} PA`, paCount: (h: number, c: number) => `${h} / ${c} PA`, parryLabel: 'Parade', reactNoGuard: 'Perce la garde', reactNoDodge: 'Ne s’esquive pas', points: (h: number, c: number) => `${h} point${h > 1 ? 's' : ''} d’action sur ${c}`, noPoints: 'Pas assez de PA', reactGuard: 'Garde', reactDodge: 'Esquive', reactParry: 'Parade !', reactWhy: { pa: 'Pas assez de PA', down: 'Réaction impossible', none: 'Rien à contrer', done: 'Déjà contré', cant: 'Sans effet contre ce coup' },
  ultMiss: { guarded: 'Ultime gardée', dodged: 'Ultime esquivée', parried: 'Ultime parée', cut: 'Ultime coupée', lost: 'Ultime perdue', missed: 'Ultime manquée' }, stripped: 'Désarmement', sapped: 'Sape', reflected: 'Épines', lowHp: 'PV bas', marks: { rend: 'Armure fendue', winded: 'Souffle coupé', hobble: 'Jarret tranché', crack: 'Garde brisée' }, states: { poison: 'Poison', burn: 'Brûlure', blind: 'Aveuglement', bleed: 'Saignement', curse: 'Malédiction', paralysis: 'Paralysie' }, missed: 'Manqué', frozen: 'Immobile', crit: 'Critique !' };
export const AUTO_TEXTS_EN: AutoTexts = { ...DYN_TEXTS_EN, ...EN_EXTRA, restart: 'An official bout cannot be restarted' };
export const AUTO_TEXTS_FR: AutoTexts = { ...DYN_TEXTS_FR_GAME, ...FR_EXTRA };

/** the additions to the arena HUD's rules: each card's charge on the timeline, the foot's four skills in their order, ×2 and « Skip » */
const AUTO_CSS = `
/* journal Passe HD1, a trial on its branch: « HD-2D Ennobli + Accents patinés » (the operator judges it after a bout): plates on the ink framed by two thin lines, the portraits in medallions, the skills'
   families and the harmful states in their meaning's colour (src/ui/design/tokens.ts, SEMANTIC), the parry's zone unlike the health and the charge. Every rule of this duel's HUD is scoped here: the duels of
   before (ArenaHud.ts, DynamicHud.ts) keep theirs. */
/* the big skills' layer (journal Passe CC18): R1 held, the four techniques fall back and the two big places stand out */
#arena-hud.layer .ah-b.slot:not(.rk-super):not(.rk-ultimate){opacity:.4}
#arena-hud.layer .ah-b.slot.rk-super,#arena-hud.layer .ah-b.slot.rk-ultimate{outline:2px solid var(--ds-accent);outline-offset:3px}
#arena-hud .fam-offensive{--fam:var(--ds-harm-fill);--famt:var(--ds-harm)}
#arena-hud .fam-defensive{--fam:var(--ds-guard-fill);--famt:var(--ds-guard)}
#arena-hud .fam-support{--fam:var(--ds-heal-fill);--famt:var(--ds-heal)}
/* the pause (journal Passes MA1 and HD2): the arena stays in view under a soft vignette with a warm light; the card carries the two fighters face to face, then its choices, each a button in its own colour with its
   sign (a question takes their place, « No » first). No skill is listed here (the operator, « gardons cela épuré »): they are launched from the bar, by their keys in the pause too */
body.cdt-settings #ah-pause>div{visibility:hidden}
#arena-hud.auto #ah-pause{background:radial-gradient(50% 46% at 50% 36%,color-mix(in srgb,var(--ds-accent) 17%,transparent),transparent 100%),radial-gradient(78% 84% at 50% 50%,color-mix(in srgb,var(--ds-ink) 34%,transparent) 0,color-mix(in srgb,var(--ds-ink) 80%,transparent) 100%)}
#ah-pause .ah-pm{--mark:linear-gradient(var(--ds-accent),var(--ds-accent));display:flex;flex-direction:column;align-items:center;gap:9px;box-sizing:border-box;width:min(440px,calc(100vw - 16px));max-height:calc(100vh - 12px);overflow:auto;padding:22px 26px 24px;pointer-events:auto;
  background:var(--mark) left 7px top 7px/18px 2px no-repeat,var(--mark) left 7px top 7px/2px 18px no-repeat,var(--mark) right 7px top 7px/18px 2px no-repeat,var(--mark) right 7px top 7px/2px 18px no-repeat,var(--mark) left 7px bottom 7px/18px 2px no-repeat,var(--mark) left 7px bottom 7px/2px 18px no-repeat,var(--mark) right 7px bottom 7px/18px 2px no-repeat,var(--mark) right 7px bottom 7px/2px 18px no-repeat,
  linear-gradient(180deg,color-mix(in srgb,var(--ds-accent) 17%,transparent),transparent 44%),color-mix(in srgb,var(--ds-ink) 93%,transparent);border:1px solid var(--ds-rim);border-radius:6px;box-shadow:var(--ds-liser)}
#ah-pause .ah-pm p{margin:0 0 6px;max-width:34em;font-size:var(--ds-fs-body);color:var(--ds-ivory)}
#ah-pause .ah-pm>b{margin-bottom:4px}
/* the two fighters and the word between them, a rule with a diamond under it */
#ah-pause .ah-vs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;column-gap:12px;align-self:stretch;margin-bottom:10px}
#ah-pause .ah-vf{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;margin:0}
#ah-pause .ah-vf.l{--side:var(--ds-accent)}#ah-pause .ah-vf.r{--side:var(--ds-harm-fill)}
#ah-pause .ah-vf .ah-medal{display:grid;margin:0;background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--side) 46%,transparent),var(--ds-ink) 78%)}
#ah-pause .ah-vf canvas{display:block;width:var(--px);height:var(--px);image-rendering:pixelated}
#ah-pause .ah-vf small{font:400 var(--ds-fs-label)/1.15 var(--ds-title);color:var(--ds-ivory)}
#ah-pause .ah-vf.r small{color:var(--ds-harm)}
#ah-pause .ah-vs>b{position:relative;padding-bottom:18px}
#ah-pause .ah-vs>b::before{content:'';position:absolute;left:-6px;right:-6px;bottom:4px;height:1px;background:linear-gradient(90deg,transparent,var(--ds-accent),transparent)}
#ah-pause .ah-vs>b::after{content:'';position:absolute;left:50%;bottom:0;width:9px;height:9px;margin-left:-4.5px;transform:rotate(45deg);background:var(--ds-accent)}
/* a question's sign, in its ring */
#ah-pause .ah-qi{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:2px solid var(--ds-harm-fill);background:color-mix(in srgb,var(--ds-harm-fill) 26%,transparent);color:var(--ds-harm)}
#ah-pause .ah-qi .ds-ic{width:24px;height:24px}
#ah-pause .ah-pm button{--tint:var(--ds-accent);display:grid;grid-template-columns:26px 1fr auto;align-items:center;column-gap:12px;align-self:stretch;margin:0;padding:10px 14px;text-align:left;font:400 var(--ds-fs-label)/1.2 var(--ds-text);color:var(--ds-ivory);
  background:linear-gradient(90deg,color-mix(in srgb,var(--tint) 24%,transparent),color-mix(in srgb,var(--tint) 4%,transparent));border:1px solid color-mix(in srgb,var(--tint) 55%,transparent);border-left:4px solid var(--tint);border-radius:4px;cursor:pointer}
#ah-pause .ah-pm button.bad{--tint:var(--ds-harm-fill)}
#ah-pause .ah-pm button.ah-set{--tint:var(--ds-guard-fill)}
/* (the arena's first rule for a span of the pause, a second line under its title, is undone here) */
#ah-pause .ah-pm button>.lb{margin:0;font-size:inherit;color:inherit}#ah-pause .ah-pm>.ah-qi{margin:0}
#ah-pause .ah-pm button>.ds-ic{justify-self:center;width:21px;height:21px;color:var(--ds-accent)}
#ah-pause .ah-pm button.bad>.ds-ic{color:var(--ds-harm)}
#ah-pause .ah-pm button.ah-set>.ds-ic{color:var(--ds-guard)}
#ah-pause .ah-pm button:hover,#ah-pause .ah-pm button:focus{outline:0;border-color:var(--tint);background:linear-gradient(90deg,color-mix(in srgb,var(--tint) 52%,transparent),color-mix(in srgb,var(--tint) 16%,transparent));box-shadow:0 0 0 1px var(--tint)}
@media (max-height:480px){#ah-pause .ah-pm{width:min(420px,calc(100vw - 16px));gap:5px;padding:10px 16px 12px}#ah-pause .ah-vs{margin-bottom:2px}#ah-pause .ah-vf{gap:2px}#ah-pause .ah-vf canvas{width:var(--n);height:var(--n)}#ah-pause .ah-vf .ah-medal{padding:2px}#ah-pause .ah-vf small{font-size:var(--ds-fs-small)}#ah-pause .ah-pm b{font-size:var(--ds-fs-title)}#ah-pause .ah-vs>b{padding-bottom:12px}#ah-pause .ah-qi{display:none}#ah-pause .ah-pm p{margin:0 0 2px;font-size:var(--ds-fs-small)}#ah-pause .ah-pm button{padding:3px 12px;font-size:var(--ds-fs-body)}}
.ah-b.ctl.nocap{grid-template-columns:auto}.ah-b.ctl.nocap b,.ah-b.ctl.nocap em{grid-column:1}
/* the cards are taller than the other duels' (the gauge, the charge and its name on their own line, the state under them): the top veil reaches lower (journal Passe LC4: « Stunned » at 3.7:1 at the end of day) */
#arena-hud.auto .top{height:min(300px,42vh)}
/* the portrait in its medallion, ringed by its side's colour; the face's texels are drawn whole over it, never clipped */
#arena-hud.auto .ah-f{gap:10px}
.ah-f.l{--side:var(--ds-ivory)}.ah-f.r{--side:var(--ds-harm-fill)}
.ah-medal{flex:none;display:grid;place-items:center;padding:4px;border-radius:50%;background:var(--ds-plate);border:2px solid var(--side);box-shadow:var(--ds-liser)}
/* the plate: the name, the health, the action points and the break; its height does not move when a gauge breaks (the label keeps its line) */
#arena-hud.auto .ah-box{box-sizing:border-box;padding:5px 12px 7px;background:var(--ds-plate);border:1px solid var(--ds-rim);border-radius:3px;box-shadow:var(--ds-liser)}
#arena-hud.auto .ah-hp{height:10px;margin-top:6px;background:var(--ds-trough);border:1px solid var(--ds-rim)}
#arena-hud.auto .ah-hp i{background:var(--ds-ivory)}
#arena-hud.auto .ah-f.r .ah-hp i{background:var(--ds-harm-fill)}
/* the damage trail: what was just lost, crimson on the ivory health, ivory on the crimson one */
#arena-hud.auto .ah-hp u{background:var(--ds-harm-fill);opacity:.9}
#arena-hud.auto .ah-f.r .ah-hp u{background:var(--ds-ivory);opacity:.7}
#arena-hud.auto .ah-hp.healed{animation:ahheal .7s ease-out}
@keyframes ahheal{0%,40%{box-shadow:0 0 0 3px var(--ds-heal)}100%{box-shadow:0 0 0 0 transparent}}
/* low health (30 % and under): a crimson ring that beats, the figure in crimson, the words beside the action points */
#arena-hud.auto .ah-f.low .ah-hp{border-color:var(--ds-harm);animation:ahlow 1s ease-in-out infinite alternate}
#arena-hud.auto .ah-f.l.low .ah-hp i{background:var(--ds-harm-fill)}
#arena-hud.auto .ah-f.l.low .ah-hp u{background:var(--ds-ivory);opacity:.7}
#arena-hud.auto .ah-f.low .ah-nm em{color:var(--ds-harm)}
@keyframes ahlow{from{box-shadow:0 0 0 0 transparent}to{box-shadow:0 0 0 3px var(--ds-harm-fill)}}
#arena-hud.auto .ah-pa .lw{display:none;margin-left:auto;gap:5px;align-items:center;font:600 var(--ds-fs-small)/1 var(--ds-text);color:var(--ds-harm);white-space:nowrap}
#arena-hud.auto .ah-f.low .ah-pa .lw{display:inline-flex}
#arena-hud.auto .ah-f.r .ah-pa .lw{order:-2;margin:0 auto 0 0}
/* the action points held (journal Passe CC10): a gem each in the accent, the count beside them (the operator's L5-1 « A · « 1 / 4 PA » à droite des carrés »), a point gained (L5-2 « A »: the gem lights for 0.25 s)
   and a point lost at the cap (the four blink once): journal Passe CC25 */
#arena-hud .ah-pa{display:flex;align-items:center;gap:7px;min-height:18px;margin-top:7px}#arena-hud .ah-f.r .ah-pa{justify-content:flex-end}
#arena-hud .ah-pa i{display:block;width:10px;height:10px;margin:0 1px;transform:rotate(45deg);border:1px solid var(--ds-accent);background:color-mix(in srgb,var(--ds-ink) 60%,transparent)}
#arena-hud .ah-pa i.on{background:linear-gradient(135deg,var(--ds-ivory) 0 28%,var(--ds-accent) 28%)}
#arena-hud .ah-pa .pn{margin-left:4px;align-self:center;font:600 var(--ds-fs-small)/1 var(--ds-text);font-variant-numeric:tabular-nums;color:var(--ds-ivory);white-space:nowrap}
#arena-hud .ah-f.r .ah-pa .pn{order:-1;margin:0 4px 0 0}
#arena-hud .ah-pa i.gain{animation:ahpg .25s ease-out}
#arena-hud .ah-pa.full i{animation:ahpb .55s ease-in-out}
@keyframes ahpg{0%{background:var(--ds-ivory);transform:rotate(45deg) scale(1.6)}100%{transform:rotate(45deg) scale(1)}}
@keyframes ahpb{0%,100%{opacity:1}25%,75%{opacity:.15}50%{opacity:1}}
html.cdt-reduced #arena-hud .ah-pa i.gain,html.cdt-reduced #arena-hud .ah-pa.full i,html.cdt-reduced .ah-b.slot.refused,html.cdt-reduced #arena-hud .ah-rx button.refused{animation:none}
html.cdt-reduced #arena-hud.auto .ah-hp.healed{animation:none}
html.cdt-reduced #arena-hud.auto .ah-f.low .ah-hp{animation:none;box-shadow:0 0 0 2px var(--ds-harm-fill)}
/* the break gauge: its sign and its word on the gauge's own line, notched in five, full and in the accent while broken */
#arena-hud.auto .ah-rs{gap:7px;min-height:18px;margin-top:6px}
#arena-hud.auto .ah-rs>.ds-ic{font-size:var(--ds-fs-small);color:var(--ds-accent)}
#arena-hud.auto .ah-rs>span{display:block;min-width:4.4em;font:400 var(--ds-fs-small)/1.1 var(--ds-text);color:var(--ds-muted)}
#arena-hud.auto .ah-f.r .ah-rs>span{text-align:right}
#arena-hud.auto .ah-rb{height:7px;border:1px solid var(--ds-line)}
#arena-hud.auto .ah-rb i{background:color-mix(in srgb,var(--ds-accent) 80%,var(--ds-ink))}
#arena-hud.auto .ah-rb::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(20% - 2px),var(--ds-ink) calc(20% - 2px) 20%)}
#arena-hud.auto .ah-rs.brk>span{color:var(--ds-accent)}
#arena-hud.auto .ah-rs.brk .ah-rb{border-color:var(--ds-accent)}
#arena-hud.auto .ah-rs.brk .ah-rb i{background:var(--ds-accent)}
html.cdt-reduced #arena-hud.auto .ah-rs.brk .ah-rb i{animation:none}
/* the charge on the timeline, on its own strip (its height kept when nothing charges): the family's sign before the name, a skill's bar brighter than a plain blow's, a ward's in cobalt, a support's in emerald */
#arena-hud .ah-ch{display:flex;flex-direction:column;align-items:flex-start;gap:4px;margin-top:6px;padding:3px 8px 6px;background:var(--ds-plate);border:1px solid var(--ds-line);border-radius:3px}
#arena-hud .ah-f.r .ah-ch{align-items:flex-end}
#arena-hud .ah-ch>span{display:flex;align-items:center;gap:6px;min-height:1.3em;font-size:var(--ds-fs-small);line-height:1.3;color:var(--ds-muted);white-space:nowrap}
#arena-hud .ah-f.r .ah-ch>span{flex-direction:row-reverse}
#arena-hud .ah-ch.big>span{color:var(--ds-ivory)}
#arena-hud .ah-ch[data-fam="offensive"]>span .ds-ic{color:var(--ds-harm)}
#arena-hud .ah-ch[data-fam="defensive"]>span .ds-ic{color:var(--ds-guard)}
#arena-hud .ah-ch[data-fam="support"]>span .ds-ic{color:var(--ds-heal)}
#arena-hud .ah-cb{position:relative;align-self:stretch;height:6px;background:var(--ds-trough)}
#arena-hud .ah-cb i{position:absolute;top:0;bottom:0;left:0;width:0;background:var(--ds-muted)}
#arena-hud .ah-f.r .ah-cb i{left:auto;right:0}
#arena-hud .ah-ch.big .ah-cb i{background:var(--ds-ivory)}
#arena-hud .ah-ch.big[data-fam="defensive"] .ah-cb i{background:var(--ds-guard)}
#arena-hud .ah-ch.big[data-fam="support"] .ah-cb i{background:var(--ds-heal)}
#arena-hud .ah-ch.off{visibility:hidden}
/* the parry zone on the opponent's charge (journal Passe CC12): the last part of the bar, where a guard pressed is a parry, hatched in gold between two ivory lines, so that it reads apart from the health (crimson)
   and the charge (ivory); solid and ringed when the charge is in it. The fill of a right card grows from its right edge, so the end of the charge is the left edge there */
#arena-hud .ah-cb .zn{position:absolute;top:-3px;bottom:-3px;left:0;width:0;box-sizing:border-box;border:1px solid var(--ds-ivory);background:repeating-linear-gradient(135deg,var(--ds-accent) 0 3px,var(--ds-ink) 3px 6px);pointer-events:none}
#arena-hud .ah-f:not(.r) .ah-cb .zn{left:auto;right:0}
#arena-hud .ah-cb .zn.now{background:var(--ds-accent);box-shadow:0 0 0 1px var(--ds-accent),0 0 0 3px var(--ds-ivory);animation:ahzn .3s ease-in-out infinite alternate}
@keyframes ahzn{to{box-shadow:0 0 0 1px var(--ds-accent),0 0 0 2px var(--ds-ivory)}}
html.cdt-reduced #arena-hud .ah-cb .zn.now{animation:none}
/* the parry band's label (the operator's L5-7 « A · Bande étiquetée avec la touche, barre plus épaisse », journal Passe CC25): the word and the key over the band, only while a blow can be answered */
#arena-hud .ah-cb .zn:not(.on){visibility:hidden}
#arena-hud .ah-cb .zn u{position:absolute;bottom:calc(100% + 3px);left:0;display:flex;align-items:center;gap:6px;text-decoration:none;white-space:nowrap;font:600 var(--ds-fs-small)/1.1 var(--ds-text);color:var(--ds-accent);-webkit-text-stroke:3px var(--ds-ink);paint-order:stroke fill}
#arena-hud .ah-f:not(.r) .ah-cb .zn u{left:auto;right:0}
#arena-hud .ah-cb .zn u kbd{-webkit-text-stroke:0}
/* a short window: the key alone, under the bar, where the charge's name above it is not covered */
@media (max-height:480px),(max-width:1240px){#arena-hud .ah-cb .zn u .w{display:none}#arena-hud .ah-cb .zn u{bottom:auto;top:calc(100% + 3px)}}
/* Ren's two reactions under his charge (journal Passe CC12): the key, the sign, the name and the price on a raised button; framed in cobalt while the press would be taken, in the accent when held, a gold halo when a
   guard now is a parry (the word on it says so), muted when refused */
#arena-hud .ah-rx{display:flex;align-items:flex-start;gap:10px;margin-top:8px}
#arena-hud .ah-rx .rxc{display:flex;flex-direction:column;align-items:stretch}
/* the half-line under a reaction that would do nothing now (the operator's L5-8 « A », journal Passe CC25); its room is kept so that the card never jumps, and it never widens the button's column */
#arena-hud .ah-rx .why{width:0;min-width:100%;min-height:1.2em;margin-top:4px;font:400 var(--ds-fs-small)/1.2 var(--ds-text);color:var(--ds-muted)}
#arena-hud .ah-rx button{display:inline-flex;align-items:center;gap:7px;padding:4px 10px 4px 5px;font:400 var(--ds-fs-small)/1.2 var(--ds-text);color:var(--ds-muted);background:var(--ds-plate);border:1px solid var(--ds-line);border-radius:4px;cursor:pointer;pointer-events:auto}
#arena-hud .ah-rx button b{min-width:3.8em;font-weight:400;text-align:left}
#arena-hud .ah-rx button em{font-style:normal;font-variant-numeric:tabular-nums}
#arena-hud .ah-rx button.on{color:var(--ds-ivory);border-color:var(--ds-guard-fill)}
#arena-hud .ah-rx button.on .ds-ic{color:var(--ds-guard)}
#arena-hud .ah-rx button.held{color:var(--ds-accent);border-color:var(--ds-accent)}
#arena-hud .ah-rx button.parry{color:var(--ds-accent);border-color:var(--ds-accent);background:color-mix(in srgb,var(--ds-accent) 22%,var(--ds-ink));box-shadow:0 0 0 2px var(--ds-accent),0 0 0 6px color-mix(in srgb,var(--ds-accent) 34%,transparent);animation:ahhalo .34s ease-in-out infinite alternate}
#arena-hud .ah-rx button.parry b{font-weight:700}
#arena-hud .ah-rx button.parry .ds-ic{color:var(--ds-accent)}
@keyframes ahhalo{to{box-shadow:0 0 0 2px var(--ds-accent),0 0 0 3px color-mix(in srgb,var(--ds-accent) 60%,transparent)}}
html.cdt-reduced #arena-hud .ah-rx button.parry{animation:none}
/* a phone held sideways: the words « Guard » and « Dodge » stay, the key on their left and the price under them */
@media (max-height:480px),(max-width:1240px){#arena-hud .ah-rx{gap:4px;margin-top:3px}#arena-hud .ah-rx button{display:grid;grid-template-columns:auto auto;column-gap:5px;padding:3px 5px 2px 3px}#arena-hud .ah-rx button kbd{grid-row:1 / span 2;grid-column:1;min-width:20px;padding:0 3px;line-height:20px}#arena-hud .ah-rx button .ds-ic{display:none}#arena-hud .ah-rx button b{grid-row:1;grid-column:2;min-width:0;line-height:1.1;white-space:nowrap}#arena-hud .ah-rx button em{grid-row:2;grid-column:2;line-height:1.1;white-space:nowrap}#arena-hud .ah-rx .why{margin-top:2px;line-height:1.1;min-height:1.1em}}
/* « Parry! » beside Ren, where the eyes are, while a guard would be a parry: the key and the word ringed in gold */
#ah-cue{position:absolute;left:0;top:0;display:none;align-items:center;gap:8px;padding:4px 14px 4px 6px;transform:translate(-50%,-100%);font:700 var(--ds-fs-label)/1.2 var(--ds-text);color:var(--ds-accent);background:color-mix(in srgb,var(--ds-accent) 16%,var(--ds-ink));border:1px solid var(--ds-accent);border-radius:18px;box-shadow:0 0 0 2px var(--ds-accent),0 0 0 6px color-mix(in srgb,var(--ds-accent) 34%,transparent);white-space:nowrap;pointer-events:none}
#ah-cue.on{display:flex;animation:ahhalo .34s ease-in-out infinite alternate}
/* a phone held sideways: beside Ren's head, clear of his card */
@media (max-height:480px){#ah-cue{transform:translate(0,-100%);margin-left:12px;padding:2px 10px 2px 4px;font-size:var(--ds-fs-small)}}
html.cdt-reduced #ah-cue.on{animation:none}
/* the states and marks under the card, as pills: the sign, the word and the seconds, in their meaning's colour */
#arena-hud.auto .ah-tags{flex-wrap:wrap;gap:4px;min-height:24px;margin-top:5px}
#arena-hud.auto .ah-tags b{display:none;align-items:center;gap:5px;padding:1px 9px 1px 7px;font:600 var(--ds-fs-small)/1.3 var(--ds-text);color:var(--pc,var(--ds-ivory));background:var(--ds-plate);border:1px solid var(--pc,var(--ds-rim));border-radius:12px;white-space:nowrap}
#arena-hud.auto .ah-tags b.on{display:inline-flex}
#arena-hud.auto .ah-tags b.st.on{display:contents}
#arena-hud.auto .ah-tags b.st span{display:inline-flex;align-items:center;gap:5px;padding:1px 9px 1px 7px;color:var(--ds-harm);background:var(--ds-plate);border:1px solid var(--ds-harm-fill);border-radius:12px;white-space:nowrap}
#arena-hud.auto .ah-tags b.st span[data-st="curse"]{color:var(--ds-arcane);border-color:var(--ds-arcane-fill)}
#arena-hud.auto .ah-tags .op{--pc:var(--ds-accent)}
#arena-hud.auto .ah-tags .wd{--pc:var(--ds-guard)}
#arena-hud.auto .ah-tags .bs{--pc:var(--ds-heal)}
#arena-hud.auto #ah-bar{gap:10px;width:max-content;max-width:calc(100vw - 32px)}
/* the foot's skills as cards: the family on the top edge and its sign beside the price, the two thin lines inside; an ultimate in gold, a super in amethyst; the ready one ringed (by hand) */
.ah-b.slot{grid-template-columns:auto 1fr;cursor:default}#arena-hud.hand .ah-b.slot{cursor:pointer}
#arena-hud.auto .ah-b.slot{--ring:transparent;--liser:var(--ds-line);background:var(--ds-plate);border:1px solid var(--ds-rim);border-top:3px solid var(--fam,var(--ds-rim));border-radius:4px;box-shadow:inset 0 0 0 2px var(--ds-ink),inset 0 0 0 3px var(--liser),0 0 0 2px var(--ring)}
#arena-hud.auto .ah-b.slot.ready{--liser:var(--ds-ivory)}
.ah-b.slot em .cond{display:block;max-width:15em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ds-muted)}.ah-b.slot.cooling em .cond{display:none}
.ah-b.slot em .ds-ic{margin-right:5px;color:var(--famt,var(--ds-muted))}
.ah-mode{align-self:center;margin-right:10px;font:400 var(--ds-fs-label)/1 var(--ds-title);letter-spacing:.08em;text-transform:uppercase;color:var(--ds-muted)}
.ah-b.slot .ord{grid-row:1 / span 2;grid-column:1;font:400 var(--ds-fs-label)/1 var(--ds-title);color:var(--ds-muted);min-width:14px;text-align:center}
.ah-b.slot b{color:var(--ds-ivory)}
.ah-b.slot.charging b,.ah-b.slot.charging .ord{color:var(--ds-accent)}
.ah-b.slot.cooling b{color:var(--ds-muted)}
.ah-b.slot.noap em{color:var(--ds-accent)}
.ah-b.slot em .cdn{display:none;font-variant-numeric:tabular-nums}
.ah-b.slot.cooling em .cdn{display:inline}.ah-b.slot.cooling em q,.ah-b.slot.cooling em .fam{display:none}
.ah-b.slot .cdv{position:absolute;left:0;bottom:0;height:3px;width:0;background:var(--ds-muted)}
.ah-b.slot .price{margin-right:6px;font-variant-numeric:tabular-nums;color:var(--ds-ivory)}.ah-b.slot.spent .price{color:var(--ds-muted)}
.ah-b.slot em .fam{display:none}
/* a key the points do not pay is dimmed (L5-3 « A · Estomper (45 %) »); a press it refuses shakes it (L5-4 « A »): journal Passe CC25 */
.ah-b.slot.spent{opacity:.45}
.ah-b.slot.refused,#arena-hud .ah-rx button.refused{animation:ahsh .24s ease-in-out}
@keyframes ahsh{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}45%{transform:translateX(5px)}70%{transform:translateX(-3px)}}
#ah-dmg .hit.crit small:not(.cw){order:-1}
/* a critical hit (L5-5 « A · Grand chiffre en accent, le mot au-dessus »): the number larger in the accent, the word above it */
#ah-dmg .hit.crit{display:flex;flex-direction:column-reverse;align-items:center;color:var(--ds-accent);font-size:calc(var(--ds-fs-fig) * 1.45)}
#ah-dmg .hit.crit small.cw{order:1;margin:0 0 3px;font:600 var(--ds-fs-label)/1.1 var(--ds-text);letter-spacing:.1em;text-transform:uppercase;color:var(--ds-ivory)}
/* the floating words in their meaning's colour: a blow guarded or a ward in cobalt, a heal in emerald, a harmful state or a penalty in crimson, a curse in amethyst */
#arena-hud.auto #ah-dmg .guarded,#arena-hud.auto #ah-dmg .ward{color:var(--ds-guard)}
#arena-hud.auto #ah-dmg .heal{font-size:var(--ds-fs-label);color:var(--ds-heal)}
#arena-hud.auto #ah-dmg .harm{color:var(--ds-harm)}
#arena-hud.auto #ah-dmg .arcane{color:var(--ds-arcane)}
/* under the game's reduced motion a number or a word stays where it is and fades: the arena's rule cut its animation to 0.01 s, which ends unseen (journal Passe HD1) */
@keyframes ahfr{0%{opacity:0}8%,80%{opacity:1}100%{opacity:0}}
html.cdt-reduced #arena-hud.auto #ah-dmg div{animation:ahfr 1.05s linear forwards}
html.cdt-reduced #arena-hud.auto.still #ah-dmg div{animation-delay:-.22s;animation-play-state:paused}
.ah-b.slot.spent b,.ah-b.slot.spent .ord{color:var(--ds-muted)}
/* an ultimate and a super stand out on the bar (journal Passe SO2): the rank's tab standing on the card's top edge, a diamond before the name (filled for the ultimate, hollow for the super), the frame in gold for
   the ultimate and in amethyst for the super, a ring once it is ready (the ultimate's beats) */
.ah-b.slot .rk{display:none;position:absolute;bottom:calc(100% + 3px);left:8px;padding:1px 7px;font:400 var(--ds-fs-small)/1.1 var(--ds-title);letter-spacing:.12em;text-transform:uppercase;text-decoration:none;background:var(--ds-ink);border:1px solid currentColor}
.ah-b.slot.rk-ultimate .rk,.ah-b.slot.rk-super .rk{display:block}
.ah-b.slot.rk-ultimate,.ah-b.slot.rk-super{overflow:visible}
.ah-b.slot.rk-ultimate .rk{color:var(--ds-accent)}.ah-b.slot.rk-super .rk{color:var(--ds-arcane)}
#arena-hud.auto .ah-b.slot.rk-super{border-color:var(--ds-arcane-fill);border-top-color:var(--fam,var(--ds-arcane-fill))}
#arena-hud.auto .ah-b.slot.rk-ultimate{border-color:var(--ds-accent);border-top-color:var(--fam,var(--ds-accent))}
#arena-hud.auto .ah-b.slot.rk-ultimate:not(.spent){background:linear-gradient(0deg,color-mix(in srgb,var(--ds-accent) 24%,transparent),transparent 72%),var(--ds-plate)}
#arena-hud.auto .ah-b.slot.rk-super:not(.spent){background:linear-gradient(0deg,color-mix(in srgb,var(--ds-arcane-fill) 34%,transparent),transparent 72%),var(--ds-plate)}
.ah-b.slot.rk-ultimate b::before,.ah-b.slot.rk-super b::before{content:"";display:inline-block;width:7px;height:7px;margin-right:7px;vertical-align:1px;transform:rotate(45deg)}
.ah-b.slot.rk-ultimate b::before{background:var(--ds-accent)}.ah-b.slot.rk-super b::before{border:1px solid var(--ds-arcane)}
#arena-hud.auto .ah-b.slot.rk-ultimate.ready{--ring:var(--ds-accent);animation:ahu 1.4s ease-in-out infinite alternate}
#arena-hud.auto .ah-b.slot.rk-ultimate.ready.hit{animation:ahk .18s}
#arena-hud.auto .ah-b.slot.rk-super.ready{--ring:var(--ds-arcane-fill)}
#arena-hud.auto .ah-b.slot.waiting,#arena-hud.auto .ah-b.slot.charging{--liser:var(--ds-accent);--ring:var(--ds-accent)}
.ah-b.slot.waiting b{color:var(--ds-accent)}
#arena-hud.auto .ah-b.slot.spent{--ring:transparent}
.ah-b.slot.rk-ultimate.spent .rk,.ah-b.slot.rk-ultimate.cooling .rk,.ah-b.slot.rk-super.spent .rk,.ah-b.slot.rk-super.cooling .rk{color:var(--ds-muted)}
.ah-b.slot.rk-ultimate.spent b::before,.ah-b.slot.rk-ultimate.cooling b::before{background:var(--ds-muted)}.ah-b.slot.rk-super.spent b::before,.ah-b.slot.rk-super.cooling b::before{border-color:var(--ds-muted)}
@keyframes ahu{to{box-shadow:inset 0 0 0 2px var(--ds-ink),inset 0 0 0 3px var(--ds-ivory),0 0 0 4px color-mix(in srgb,var(--ds-accent) 34%,transparent)}}
/* a skill whose moment is there now (the operator's CS-10 « Oui, pour toutes les compétences sous condition », journal Passe SC2): what it counts more, on the card's top edge, the rank's tab's other side; inside the
   card on a phone, where nothing sits above it */
.ah-b.slot .mo{display:none;position:absolute;bottom:calc(100% + 5px);right:6px;padding:1px 6px;font:700 var(--ds-fs-small)/1.3 var(--ds-text);font-variant-numeric:tabular-nums;text-decoration:none;background:var(--ds-accent);color:var(--ds-ink)}
.ah-b.slot.met{overflow:visible}.ah-b.slot.met .mo{display:block}
@media (max-height:480px){.ah-b.slot .mo{right:1px;padding:0 3px}}
html.cdt-reduced #arena-hud.auto .ah-b.slot.rk-ultimate.ready,html.cdt-reduced .ah-b.slot.rk-ultimate.ready{animation:none}
@media (max-width:1240px){.ah-b.slot .rk{display:none!important}}
/* the rank tag hangs over its key and is wider than the key once the condition badge is gone (the hand alone, journal Passe CC11): the key is as wide as its tag where the tag shows */
@media (min-width:1241px){.ah-b.slot.rk-ultimate{min-width:122px}.ah-b.slot.rk-super{min-width:100px}.ah-b.slot.rk-ultimate .mo,.ah-b.slot.rk-super .mo{bottom:calc(100% + 29px)}}
/* a laptop window (journal Passe DA3): the bar's single row no longer holds the controls' second lines beside the four skills' (« Comme l'automatique », « deux fois plus vite »: 7 labels cut at 1280 px wide in French); the controls keep their key and their name, the sentence is in the guide and the tutorial */
@media (min-width:1241px) and (max-width:1500px){#arena-hud.auto .ah-b.ctl em{display:none}#arena-hud.auto .ah-b.ctl{grid-template-columns:auto auto}#arena-hud.auto .ah-b.ctl b{grid-row:1 / span 2;align-self:center}#arena-hud.auto .ah-b{column-gap:8px;padding:0 8px 0 4px}}
#ah-dmg div small{display:block;margin-top:2px;font:600 var(--ds-fs-small)/1.2 var(--ds-text);-webkit-text-stroke:4px var(--ds-ink);paint-order:stroke fill;color:var(--ds-accent);text-align:center}
/* the foot's controls, ×2 and the pause apart from the skills and from each other */
#arena-hud.auto .ah-b.ctl{background:var(--ds-plate);border:1px solid var(--ds-line);border-radius:4px}
#arena-hud.auto .ah-b.ctl.active{border-color:var(--ds-accent)}
.ah-b.ctl b{color:var(--ds-ivory)}
#arena-hud .ah-b.ctl kbd{width:max-content;min-width:30px;flex:none}
.ah-b.ctl.active b,.ah-b.ctl.active em{color:var(--ds-accent)}
#arena-hud .ah-b.ctl.active kbd{border-color:var(--ds-accent);color:var(--ds-accent)}
/* the end of a bout: a banner between two double lines, gold for a victory, crimson for a defeat, its sign over the word */
#arena-hud.auto #ah-ko{--end:var(--ds-accent)}#arena-hud.auto #ah-ko.lose{--end:var(--ds-harm-fill)}
#arena-hud.auto #ah-ko>div{display:flex;flex-direction:column;align-items:center;padding:0 16px;background:linear-gradient(to right,transparent 0,var(--ds-veil-strong) 22%,var(--ds-veil-strong) 78%,transparent 100%);-webkit-mask-image:none;mask-image:none}
#arena-hud.auto #ah-ko>div::before,#arena-hud.auto #ah-ko>div::after{content:"";display:block;width:min(820px,92vw);height:5px;background:linear-gradient(to bottom,var(--end) 0 2px,transparent 2px 4px,var(--end) 4px);-webkit-mask-image:linear-gradient(to right,transparent,#000 24%,#000 76%,transparent);mask-image:linear-gradient(to right,transparent,#000 24%,#000 76%,transparent)}
#arena-hud.auto #ah-ko .ko-ic{display:block;margin:20px 0 4px;font-size:var(--ds-fs-title-huge);line-height:1;color:var(--end)}
#arena-hud.auto #ah-ko b{padding:0 24px}
#arena-hud.auto #ah-ko.lose b{color:var(--ds-harm)}
#arena-hud.auto #ah-ko b::after{display:none}
#arena-hud.auto #ah-ko span{margin:6px 0 20px}
@media (max-height:480px){#arena-hud.auto #ah-ko .ko-ic{margin:8px 0 0;font-size:var(--ds-fs-title)}#arena-hud.auto #ah-ko span{margin:2px 0 8px}}
@media (max-width:1240px){#arena-hud.auto .ah-b.slot{grid-template-columns:auto;column-gap:0}}
@media (max-width:1240px){.ah-medal{padding:3px}#arena-hud.auto .ah-box{padding:3px 8px 5px}.ah-b.slot .ord{grid-row:1;margin-bottom:2px}}
/* a narrow window or a phone (journal Passe CC24, T11: « aucun chiffre caché »): the arena's rule hides the sub-label under 1240 px, and with it the price of each skill, the one number a player
   needs on the key; the price stays, the family stays away */
@media (max-width:1240px){#arena-hud .ah-b.slot em{display:block;grid-row:3;grid-column:1;line-height:1.2}#arena-hud .ah-b.slot.cooling em .cdn{display:inline}}
/* six skills (the kit of six places, journal Passe CC18): on a window of 900 px or less the names wrap and the buttons give up their side room, so that none is cut */
@media (max-width:900px){#arena-hud.auto #ah-bar{gap:3px}#arena-hud .ah-b{padding:2px 3px 4px}#arena-hud .ah-b b{white-space:normal;text-align:center;line-height:1.1}#arena-hud .ah-sep{margin:8px 0}#arena-hud .ah-b.ctl{flex:none}}
@media (max-width:700px){#arena-hud.auto .ah-b.slot{padding:2px 1px 3px}}
@media (max-width:700px){#arena-hud .ah-mode{display:none}#arena-hud .ah-b.ctl{padding:2px 1px 4px}#arena-hud .ah-b.ctl kbd{min-width:0;padding:0 3px;font-size:var(--ds-fs-small);letter-spacing:0}#arena-hud .ah-b.ctl b{font-size:var(--ds-fs-small)}}
@media (max-height:480px){#arena-hud.auto .ah-f{gap:5px}#arena-hud .ah-ch{gap:4px;margin-top:3px;padding:1px 5px 4px}#arena-hud .ah-cb .zn{top:-2px;bottom:-2px}#arena-hud .ah-cb .zn.now{box-shadow:0 0 0 2px var(--ds-ivory)}#arena-hud.auto .ah-hp{height:6px;margin-top:3px}#arena-hud .ah-pa{gap:5px;min-height:14px;margin-top:3px}#arena-hud .ah-pa i{width:8px;height:8px}#arena-hud.auto .ah-rs{gap:5px;min-height:14px;margin-top:3px}#arena-hud.auto .ah-rs>span{display:none}#arena-hud.auto .ah-rs.brk>span{display:block;min-width:0}#arena-hud.auto .ah-rb{height:5px}#arena-hud.auto .ah-tags{min-height:20px;margin-top:3px}}

#arena-hud.auto .ah-state{width:max-content;max-width:100%;margin-inline:auto;padding:1px 10px;background:var(--ds-plate);border:1px solid var(--ds-line);border-radius:999px}
/* a narrow window: a charge's plate grows toward the middle with its words, never under them */
@media (max-width:700px){#arena-hud.auto .ah-card{display:flex;flex-direction:column}#arena-hud.auto .ah-ch{align-self:flex-start;width:max-content;min-width:100%;box-sizing:border-box}#arena-hud.auto .ah-f.r .ah-ch{align-self:flex-end}#arena-hud.auto .ah-cb{align-self:flex-start;width:calc(min(30vw,250px) - 12px)}#arena-hud.auto .ah-f.r .ah-cb{align-self:flex-end}}`;

/** the font size that holds a name on one line (journal Passe DA1): its own (`base`) when it fits the `room` beside the health figure, else shrunk in proportion to its
 *  `natural` width, never under the interface's floor `min` (a name the floor cannot hold wraps) */
export function nameSize(natural: number, room: number, base: number, min: number): number {
  if (natural <= room || natural <= 0) return base;
  return Math.max(Math.min(min, base), Math.floor((10 * base * room) / natural) / 10);
}
/** a card's name sized by `nameSize`. The class sizes by the letters' count (`long`, `xlong`) are where it starts: « Nell Marrow's champion » still wrapped at 1280 x 720
 *  (22 letters, the card 1 px short), so the width is measured, against the widest health figure the card can show */
function fitName(card: HTMLElement): void {
  const nm = card.querySelector<HTMLElement>('.ah-nm'), em = nm?.querySelector('em'), text = nm?.firstChild;
  if (!nm || !em || !text || !nm.clientWidth) return;
  nm.style.fontSize = '';
  const shown = em.textContent, max = card.querySelector('.ah-hp')!.getAttribute('aria-valuemax')!;
  em.textContent = `${max} / ${max}`;
  const gap = getComputedStyle(em), room = nm.clientWidth - em.offsetWidth - parseFloat(gap.marginLeft) - parseFloat(gap.marginRight) - 1;
  em.textContent = shown;
  const range = document.createRange();
  range.selectNodeContents(text);
  nm.style.whiteSpace = 'nowrap';
  const natural = range.getBoundingClientRect().width;
  nm.style.whiteSpace = '';
  const base = parseFloat(getComputedStyle(nm).fontSize), size = nameSize(natural, room, base, matchMedia(PHONE_QUERY).matches ? MIN_TEXT.phone : MIN_TEXT.desktop);
  if (size < base) nm.style.fontSize = `${size}px`;
}

/** 30 % of the health and under is low (the music's rule F takes the same line) */
export const LOW_HP = 30;
/** the sign of a skill's family and of a harmful state (src/ui/design/icons.ts); a plain blow wears the attack's */
const familyIcon = (f: string | null | undefined): IconName => (f === 'defensive' ? 'defensive' : f === 'support' ? 'support' : 'offensive');
const stateIcon = (id: string): IconName => (id === 'burn' || id === 'blind' || id === 'curse' || id === 'paralysis' ? id : id === 'bleed' ? 'bleed' : 'poison');
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export class AutoHud {
  readonly el: HTMLDivElement;
  private c = new Map<string, unknown>();
  private btn = new Map<string, HTMLButtonElement>();
  private q = <T extends Element>(s: string) => this.el.querySelector(s) as T;
  onAction: (id: string, down: boolean) => void = () => {};
  project: (who: Seat) => { x: number; y: number } = () => ({ x: 0, y: 0 });
  readonly ready: Promise<void>;
  private names: Record<Seat, string>;
  /** the manual mode (the operator's CM-07): key caps on the skills, the ready one ringed; else the plan's conditions */
  private hand = false;

  /** the pause's menu (journal Passe MA1): shown or not, the menu or one of its two questions, a question asked from the bar's « Skip » while the duel ran (« No » then gives the
   *  duel back), the manual mode's skills in its row */
  private pane = false;
  private view: 'menu' | 'skip' | 'giveup' = 'menu';
  private fromBar = false;

  /** `name(id)`: an action's name in the page's language (Ren's skills, a rival's skills and blows) */
  constructor(replay: AutoReplay, portraits: Record<Seat, HTMLCanvasElement | null>, names: Record<Seat, string>, private name: (id: string) => string, private t: AutoTexts = AUTO_TEXTS_EN, time: TimeOfDay | null = null, rep?: { text: string; face: string | null }) {
    installDesign(time);
    this.ready = fontsReady();
    this.names = names;
    // each fighter's ultimates (an exploit's rank, journal Passe SK2): a failed one is said over its striker
    for (const k of ['ren', 'marek'] as Seat[]) this.ults[k] = new Set(replay.fighters[k].skills.filter((a) => a.role === 'exploit' || a.role === 'finisher' || a.role === 'laststand').map((a) => a.id));
    for (const [id, css] of [['arena-hud-css', CSS], ['arena-dyn-css', DYN_CSS], ['arena-auto-css', AUTO_CSS]] as const) {
      if (!document.getElementById(id)) { const st = document.createElement('style'); st.id = id; st.textContent = css; document.head.appendChild(st); }
    }
    this.el = document.createElement('div'); this.el.id = 'arena-hud'; this.el.classList.add('dyn', 'auto');
    if (replay.fighters.ren.hand) this.el.classList.add('hand');
    const M = replay.hud();
    // the two modes (the operator's CM-07, journal Passe CM2): manual, a key cap on each skill and the ready one ringed; auto, its place in the order and its condition (the plan), no key
    const hand = !!replay.fighters.ren.hand;
    this.hand = hand;
    // the six places in their order (the operator's KT-1, journal Passe CC18): the four techniques, the super, the ultimate; a skill without a place (a fifth technique, DEV) after them
    const placed = [...M.slots].sort((x, y) => (x.place < 0 ? 9 : x.place) - (y.place < 0 ? 9 : y.place));
    // an ultimate and a super stand out on the bar (the operator's request of 2026-12-01, « la mise en avant de la competences ultime en combat ( via le HUD ) car elles semblent se confondre avec
    // les autres competences .... pareil pour la competences super », journal Passe SO2): the rank's tab over the tile, its diamond before the name, a ring in the accent for the ultimate and in ivory for the super
    const slots = placed.map((s, i) => { const n = s.place >= 0 ? s.place + 1 : 0; const rk = skillRank(s.id), rankTxt = rk === 'technique' ? '' : tx(rk === 'ultimate' ? 'ui.rank.ultimate' : 'ui.rank.super'); return `<button class="ah-b slot wide fam-${s.family}${rk === 'technique' ? '' : ` rk-${rk}`}" type="button" tabindex="-1" data-slot="${s.id}" data-place="${s.place}" data-label="${n || i + 1}. ${this.name(s.id)}${rankTxt ? ` (${rankTxt})` : ''}" aria-label="${n || i + 1}. ${this.name(s.id)}${rankTxt ? ` (${rankTxt})` : ''}">${rankTxt ? `<u class="rk" aria-hidden="true">${rankTxt}</u>` : ''}<u class="mo" aria-hidden="true"></u><span class="ord">${hand && n ? bindCap(`skill${n}` as 'skill1') : n || i + 1}</span><b>${this.name(s.id)}</b><em>${icon(familyIcon(s.family))}<span class="price">${t.price(s.price)}</span><span class="fam">${t.families[s.family] ?? ''}</span></em><i class="pg"></i></button>`; }).join('');
    // « Skip » has no key of its own: it asks first, here and in the pause's menu (journal Passe MA1)
    const ctl = (id: 'speed' | 'skip' | 'pause', act: 'attack' | 'pause' | null, label: string, sub: string) => `<button class="ah-b ctl wide${act ? '' : ' nocap'}" type="button" data-act="${id}" aria-label="${label}${act ? ` (${actName(act)})` : ''}">${act ? bindCap(act) : ''}<b>${label}</b><em>${sub}</em></button>`;
    const card = (who: Seat, side: 'l' | 'r', sub: string) => `<div class="ah-f ${side}" id="ah-${who}" aria-label="${names[who]}, ${sub}"><span class="ah-medal"><canvas class="ah-port" width="24" height="24" aria-hidden="true"></canvas></span><div class="ah-card"><div class="ah-box"><div class="ah-nm${names[who].length > 22 ? ' xlong' : names[who].length > 16 ? ' long' : ''}">${names[who]}<em></em></div><div class="ah-hp" role="meter" aria-label="${t.health(names[who])}" aria-valuemin="0" aria-valuemax="${M[who].maxHp}"><u></u><i></i></div><div class="ah-pa" role="meter" aria-valuemin="0" aria-valuemax="${M[who].paCap}">${'<i></i>'.repeat(M[who].paCap)}<span class="pn"></span><span class="lw">${icon('low')}${t.lowHp}</span></div><div class="ah-rs" role="meter" aria-label="${t.breakBar}" aria-valuemin="0" aria-valuemax="100">${icon('brk')}<span>${t.breakBar}</span><div class="ah-rb"><i></i><s></s></div></div></div><div class="ah-ch off" aria-live="off"><span></span><div class="ah-cb"><i></i><s class="zn">${who === 'marek' ? `<u aria-hidden="true"><span class="w">${t.parryLabel}</span>${bindCap('guard')}</u>` : ''}</s></div></div>${who === 'ren' && hand ? `<div class="ah-rx"><div class="rxc"><button type="button" tabindex="-1" data-rx="guard" aria-label="${t.reactGuard} (${actName('guard')}) · ${t.price(AUTO_RULES.reaction.guard)}">${bindCap('guard')}${icon('ward')}<b>${t.reactGuard}</b><em>${t.price(AUTO_RULES.reaction.guard)}</em></button><small class="why" data-why="guard"></small></div><div class="rxc"><button type="button" tabindex="-1" data-rx="dodge" aria-label="${t.reactDodge} (${actName('dodge')}) · ${t.price(AUTO_RULES.reaction.dodge)}">${bindCap('dodge')}${icon('dodge')}<b>${t.reactDodge}</b><em>${t.price(AUTO_RULES.reaction.dodge)}</em></button><small class="why" data-why="dodge"></small></div></div>` : ''}<div class="ah-tags"><b class="op"></b><b class="wd"></b><b class="bs"></b><b class="st"></b></div><div class="ah-state"></div>${who === 'marek' && rep ? `<div class="ah-rep">${rep.face ? `<img src="${rep.face}" alt="" width="32" height="32">` : ''}<span>${rep.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span></div>` : ''}</div></div>`;
    this.el.setAttribute('aria-label', t.subtitle);
    this.el.innerHTML = `<div class="top"></div><div class="bot"></div>
      ${card('ren', 'l', t.subRen)}${card('marek', 'r', t.subMarek)}
      <div id="ah-dmg"></div>${hand ? `<div id="ah-cue" aria-hidden="true">${bindCap('guard')}<span>${t.reactParry}</span></div>` : ''}<div id="ah-bar" aria-label="${t.order}">${hand ? '' : `<span class="ah-mode">${tx('v2.mode.auto')}</span>`}${slots}<span class="ah-sep"></span>${ctl('speed', 'attack', t.speed, t.speedSub)}${hand ? '' : ctl('skip', null, t.skip, t.skipSub)}<span class="ah-sep"></span>${ctl('pause', 'pause', t.pauseBtn, t.pauseSub)}</div>
      <div id="ah-ko" role="status"><div><i class="ko-ic" aria-hidden="true"></i><b></b><span></span></div></div>
      <div id="ah-pause" aria-label="${t.pause}"><div class="ah-pm"></div></div>
      <div id="ah-rotate" role="alert"><div><b>${t.title}</b><span>${t.rotate}</span></div></div>`;
    document.body.appendChild(this.el);
    const pm = this.q<HTMLElement>('#ah-pause');
    pm.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-p]'); if (b) this.pauseAct(b.dataset.p!); });
    pm.addEventListener('keydown', (e) => this.pauseKey(e));
    for (const who of ['ren', 'marek'] as Seat[]) {
      const src = portraits[who], cv = this.q<HTMLCanvasElement>(`#ah-${who} .ah-port`);
      // a whole number of pixels per texel (L4): 2 or 1 times a baked 32 px face, 3 or 2 times a generated 24 px one
      if (src) { cv.width = src.width; cv.height = src.height; if (src.width > 24) { cv.style.setProperty('--ah-s', `${2 * src.width}px`); cv.style.setProperty('--ah-n', `${src.width}px`); } const x = cv.getContext('2d')!; x.imageSmoothingEnabled = false; if (who === 'marek') { x.translate(src.width, 0); x.scale(-1, 1); } x.drawImage(src, 0, 0); }
    }
    this.el.querySelectorAll<HTMLButtonElement>('.ah-b.ctl').forEach((b) => {
      const id = b.dataset.act!;
      this.btn.set(id, b);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.onAction(id, true); this.flash(id); });
    });
    // each fighter's name on one line (journal Passe DA1), measured on its card, again whenever the card's width changes
    for (const c of this.el.querySelectorAll<HTMLElement>('.ah-card')) {
      let w = -1;
      new ResizeObserver(() => { if (c.clientWidth !== w) { w = c.clientWidth; fitName(c); } }).observe(c);
      void document.fonts.ready.then(() => fitName(c));
    }
    // the reactions (journal Passe CC12): a click or a touch on a control reacts, as its key does
    this.el.querySelectorAll<HTMLButtonElement>('.ah-rx button').forEach((b) => {
      this.btn.set(`rx:${b.dataset.rx}`, b);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.onAction(b.dataset.rx!, true); });
    });
    // the hand (SY-09): a click on a skill's line presses it, as its key does
    this.el.querySelectorAll<HTMLButtonElement>('.ah-b.slot').forEach((b) => {
      const n = +(b.dataset.place ?? -1) + 1;
      this.btn.set(`slot:${b.dataset.slot}`, b);
      if (!n) return;
      this.btn.set(`skill${n}`, b);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.onAction(`skill${n}`, true); this.flash(`skill${n}`); });
    });
  }

  /** the pause's menu, or one of its questions, the line to hold the keyboard; the press that drew it never answers it (breathe) */
  private renderPause(focus?: string): void {
    const t = this.t, box = this.q<HTMLElement>('#ah-pause .ah-pm');
    // each choice its sign and its colour (src/ui/design/icons.ts): going on in the accent, leaving in crimson, the settings in cobalt
    const look: Record<string, [IconName, string]> = { resume: ['play', 'go'], skip: ['swords', ''], giveup: ['exit', 'bad'], settings: ['cog', 'ah-set'], no: ['play', 'go'], yes: ['exit', 'bad'] };
    const btn = (p: string, label: string, cap = '') => `<button type="button" data-p="${p}" class="${look[p][1]}">${icon(p === 'yes' && this.view === 'skip' ? 'swords' : look[p][0])}<span class="lb">${label}</span>${cap}</button>`;
    const face = (who: Seat, side: 'l' | 'r') => `<span class="ah-vf ${side}"><span class="ah-medal"><canvas data-who="${who}"></canvas></span><small>${this.names[who].replace(/&/g, '&amp;').replace(/</g, '&lt;')}</small></span>`;
    if (this.view === 'menu') {
      box.innerHTML = `<div class="ah-vs">${face('ren', 'l')}<b>${t.pause}</b>${face('marek', 'r')}</div>${btn('resume', t.resumeBtn, bindCap('pause'))}${this.hand ? '' : btn('skip', t.skipBtn)}${btn('giveup', t.giveUpBtn)}${btn('settings', tx('set.title'), keyCap('Esc'))}`;
      // the faces the two cards already hold, at a whole number of pixels per texel
      box.querySelectorAll<HTMLCanvasElement>('canvas[data-who]').forEach((cv) => {
        const src = this.q<HTMLCanvasElement>(`#ah-${cv.dataset.who} .ah-port`);
        cv.width = src.width; cv.height = src.height;
        cv.style.setProperty('--px', `${src.width * (src.width > 24 ? 2 : 3)}px`); cv.style.setProperty('--n', `${src.width}px`);
        const x = cv.getContext('2d')!; x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0);
      });
    } else {
      const skip = this.view === 'skip';
      box.innerHTML = `<span class="ah-qi" aria-hidden="true">${icon(skip ? 'swords' : 'exit')}</span><b>${skip ? t.skipAsk : t.giveUpAsk}</b><p>${skip ? t.skipWhat : t.giveUpWhat}</p>${btn('no', t.no)}${btn('yes', t.yes)}`;
    }
    box.querySelector<HTMLButtonElement>(`[data-p="${focus ?? (this.view === 'menu' ? 'resume' : 'no')}"]`)?.focus({ preventScroll: true });
    breathe(this.q<HTMLElement>('#ah-pause'), BREATH_MS, activates);
  }

  private showPause(on: boolean): void {
    if (on === this.pane) return;
    this.pane = on;
    const pm = this.q<HTMLElement>('#ah-pause');
    pm.classList.toggle('on', on);
    // a dialog only while it is up: one left in the page would keep the sound hooks from hearing any later page open (src/audio/hooks.ts)
    if (on) pm.setAttribute('role', 'dialog'); else pm.removeAttribute('role');
    if (on) this.renderPause();
    else { this.view = 'menu'; this.fromBar = false; const f = document.activeElement as HTMLElement | null; if (f && pm.contains(f)) f.blur(); }
  }

  /** a question asked: from the menu, or from the bar's « Skip » (`running`: the duel ran, « No » gives it back) */
  ask(what: 'skip' | 'giveup', running = false): void {
    this.view = what; this.fromBar = running;
    if (this.pane) this.renderPause(); else this.showPause(true);
  }

  /** the keyboard back on the menu (the settings page closed over it) */
  refocus(): void { if (this.pane) this.renderPause('settings'); }

  private pauseAct(p: string): void {
    if (p === 'resume') this.onAction('resume', true);
    else if (p === 'skip' || p === 'giveup') this.ask(p);
    else if (p === 'settings') window.dispatchEvent(new Event('cdt-open-settings'));
    else if (p === 'yes') this.onAction(this.view === 'skip' ? 'confirmSkip' : 'confirmGiveUp', true);
    else if (p === 'no') {
      if (this.fromBar) this.onAction('resume', true);
      else { const was = this.view; this.view = 'menu'; this.renderPause(was === 'menu' ? undefined : was); }
    }
  }

  /** the menu's keys: the arrows walk its lines; the pause's key resumes; Esc goes back one step from a question, opens the settings
   *  from the menu as before (RG-2), and from the pad (B or Start, a press the page did not make) resumes; the pad's Y the settings. Enter and Space press the line in focus */
  private pauseKey(e: KeyboardEvent): void {
    if (!this.pane || e.ctrlKey || e.metaKey || e.altKey) return;
    const done = (): void => { e.preventDefault(); e.stopPropagation(); };
    const dir = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (dir) {
      done();
      const box = this.q<HTMLElement>('#ah-pause .ah-pm'), rows: HTMLButtonElement[][] = [];
      for (const c of box.children) {
        const line = c.matches('button') ? [c as HTMLButtonElement] : [...c.querySelectorAll<HTMLButtonElement>('button')];
        if (line.length) rows.push(line);
      }
      const at = document.activeElement as HTMLButtonElement, r = Math.max(0, rows.findIndex((l) => l.includes(at))), c = Math.max(0, rows[r].indexOf(at));
      const to = dir[0] ? rows[(r + dir[0] + rows.length) % rows.length] : rows[r];
      to[dir[0] ? Math.min(c, to.length - 1) : (c + dir[1] + to.length) % to.length]?.focus({ preventScroll: true });
      return;
    }
    if (actsOf(e, 'duel').includes('pause')) { done(); if (!e.repeat) this.pauseAct(this.view === 'menu' ? 'resume' : 'no'); return; }
    if (e.key === 'Escape') { done(); if (e.repeat) return; this.pauseAct(this.view !== 'menu' ? 'no' : e.isTrusted ? 'settings' : 'resume'); return; }
    if (e.key === 'c' && !e.isTrusted && this.view === 'menu') { done(); this.pauseAct('settings'); }
  }

  still(on: boolean): void {
    this.el.classList.toggle('still', on);
    if (!on) this.q('#ah-dmg').textContent = '';
  }

  /** the big skills' layer (journal Passe CC18): R1 held, the bar lights the super and the ultimate the D-pad's up and down now launch and dims the four techniques */
  layer(on: boolean): void { this.cls('layer', this.el, 'layer', on); }

  flash(id: string): void {
    const b = this.btn.get(id === 'attack' ? 'speed' : id); if (!b) return;
    b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
  }

  private set(k: string, v: unknown, apply: () => void): void { if (this.c.get(k) !== v) { this.c.set(k, v); apply(); } }
  private cls(k: string, el: Element, c: string, on: boolean): void { this.set(`${k}|${c}`, on, () => el.classList.toggle(c, on)); }

  private card(id: Seat, g: AutoGauge, stateText: string): void {
    const root = this.q(`#ah-${id}`), t = this.t;
    this.set(`hp${id}`, g.hpPct, () => { (root.querySelector('.ah-hp i') as HTMLElement).style.width = `${g.hpPct}%`; (root.querySelector('.ah-hp u') as HTMLElement).style.width = `${g.hpPct}%`; root.querySelector('.ah-hp')!.setAttribute('aria-valuenow', String(g.hp)); });
    this.cls(`low${id}`, root, 'low', g.hp > 0 && g.hpPct <= LOW_HP);
    // the action points held: a filled square each, over the health (journal Passe CC10)
    const pa = root.querySelector('.ah-pa')!;
    const was = this.c.get(`pa${id}`);
    this.set(`pa${id}`, g.pa, () => {
      pa.querySelectorAll('i').forEach((q, k) => q.classList.toggle('on', k < g.pa));
      pa.setAttribute('aria-valuenow', String(g.pa)); pa.setAttribute('aria-label', t.points(g.pa, g.paCap));
      pa.querySelector('.pn')!.textContent = t.paCount(g.pa, g.paCap);
      // a point gained: its square lights for a moment (the operator's L5-2 « A », journal Passe CC25)
      if (typeof was === 'number' && g.pa > was) pa.querySelectorAll('i').forEach((q, k) => { if (k >= was && k < g.pa) this.restart(q, 'gain'); });
    });
    this.set(`hpt${id}`, g.hp, () => { root.querySelector('.ah-nm em')!.textContent = `${g.hp} / ${g.maxHp}`; });
    const rs = root.querySelector('.ah-rs')!, gp = Math.round(g.gaugePct);
    this.set(`rs${id}`, gp, () => { (rs.querySelector('i') as HTMLElement).style.width = `${gp}%`; rs.setAttribute('aria-valuenow', String(gp)); });
    const stun = g.broken ? Math.round(100 - (100 * g.stunLeft) / Math.max(0.01, g.stunDur)) : 0;
    this.set(`rss${id}`, stun, () => { (rs.querySelector('s') as HTMLElement).style.width = `${stun}%`; });
    this.cls(`rsb${id}`, rs, 'brk', g.broken);
    const label = g.broken ? t.brokenTag(Math.ceil(g.stunLeft)) : t.breakBar;
    this.set(`rsl${id}`, label, () => { rs.querySelector('span')!.textContent = label; });
    const wd = root.querySelector('.ah-tags .wd')!, bs = root.querySelector('.ah-tags .bs')!;
    // a pill: the sign, then the word (the sign holds no text: textContent stays the word)
    const pill = (el: Element, sign: IconName, text: string) => { el.innerHTML = text ? `${icon(sign)}${esc(text)}` : ''; el.classList.toggle('on', !!text); };
    // the skill's own name (lot 2 of « La Brute »: a rival's protection is its own, not Ren's Rampart)
    const w = g.ward > 0 ? `${g.wardId ? this.name(g.wardId) : t.wardOn} ${Math.ceil(g.ward)} s` : '', b = g.boost > 0 ? `${g.boostId ? this.name(g.boostId) : t.boostOn} ${Math.ceil(g.boost)} s` : '';
    this.set(`wd${id}`, w, () => pill(wd, 'ward', w));
    this.set(`bs${id}`, b, () => pill(bs, 'boost', b));
    // the opening (PB-1's faille): its seconds left, while it lasts
    const op = root.querySelector('.ah-tags .op')!, o = g.open > 0 ? `${t.openOn} ${Math.ceil(g.open)} s` : '';
    this.set(`op${id}`, o, () => pill(op, 'open', o));
    // the harmful states on it (GE-8): each one's word, its doses, its seconds left, a pill each
    const stEl = root.querySelector('.ah-tags .st')!, sts = (g.states ?? []).map((x) => ({ id: x.id, text: `${t.states[x.id] ?? x.id}${x.dose > 1 ? ` ×${x.dose}` : ''} ${Math.ceil(x.left)} s` })), sl = sts.map((x) => x.text).join(' · ');
    this.set(`st${id}`, sl, () => { stEl.innerHTML = sts.map((x) => `<span data-st="${x.id}">${icon(stateIcon(x.id))}${esc(x.text)}</span>`).join(''); stEl.classList.toggle('on', !!sl); });
    // the charge on the timeline: what it charges, filling until it leaves (a skill brighter than a plain blow), its family's sign before the name
    const ch = root.querySelector('.ah-ch') as HTMLElement, c = g.charge, big = !!c && c.kind !== 'light';
    this.cls(`cho${id}`, ch, 'off', !c);
    this.cls(`chb${id}`, ch, 'big', big);
    const nm = c ? t.charging(this.name(c.id)) : '', fam = c ? familyIcon(c.family) : null;
    this.set(`chn${id}`, `${fam}|${nm}`, () => { ch.dataset.fam = fam ?? ''; ch.querySelector('span')!.innerHTML = c ? `${icon(familyIcon(c.family))}${esc(nm)}` : ''; });
    const w2 = c ? Math.round(c.pct) : 0;
    this.set(`chw${id}`, w2, () => { (ch.querySelector('i') as HTMLElement).style.width = `${w2}%`; });
    const se = root.querySelector('.ah-state')!;
    this.set(`sta${id}`, stateText, () => { if (stateText) se.textContent = stateText; se.classList.toggle('on', !!stateText); });
  }

  /** per frame: the replay's state to the DOM (cached writes only) */
  update(M: AutoHudModel, visible: boolean, paused: boolean, fast: boolean, over: boolean): void {
    const t = this.t;
    this.cls('hud', this.el, 'off', !visible);
    this.card('ren', M.ren, M.ren.broken ? t.stunned : over && M.winner === 'marek' ? t.down : '');
    this.card('marek', M.marek, M.marek.broken ? t.stunned : over && M.winner === 'ren' ? t.down : '');
    for (const s of M.slots) {
      const b = this.btn.get(`slot:${s.id}`); if (!b) continue;
      this.cls(`c${s.id}`, b, 'charging', s.charging);
      // a skill the held points cannot pay: its price greyed (the press is refused with a signal); the price follows a rally's free skill
      this.cls(`a${s.id}`, b, 'spent', !s.usable && !s.charging);
      this.set(`ad${s.id}`, !s.usable && !s.charging, (() => { const off = !s.usable && !s.charging; b.setAttribute('aria-disabled', String(off)); }));
      this.set(`pr${s.id}`, s.price, () => { (b.querySelector('em .price') as HTMLElement).textContent = t.price(s.price); });
      // its moment is there (a conditional skill that can leave now): the tab says what it counts more
      const mo = s.met && !over ? `×${num(s.met)}` : '';
      this.cls(`m${s.id}`, b, 'met', !!mo);
      this.set(`mo${s.id}`, mo, () => { (b.querySelector('.mo') as HTMLElement).textContent = mo; });
      this.set(`u${s.id}`, `${s.price}|${s.usable}|${mo}`, () => { b.setAttribute('aria-label', `${b.dataset.label ?? ''} · ${t.price(s.price)}${s.usable ? '' : ` · ${t.noPoints}`}${mo ? ` · ${mo}` : ''}`); });
      this.cls(`w${s.id}`, b, 'waiting', s.waiting);
      // manual: the skill that can leave now (its points held, not charging) is ringed
      this.cls(`r${s.id}`, b, 'ready', this.hand && s.usable && !s.charging && !s.waiting && !over);
      this.set(`ti${s.id}|${s.waiting}`, s.waiting, () => { b.title = s.waiting ? t.waiting : ''; });
      const pg = s.charging && M.ren.charge ? Math.round(M.ren.charge.pct) : 0;
      this.set(`pg${s.id}`, pg, () => { (b.querySelector('.pg') as HTMLElement).style.width = `${pg}%`; });
    }
    // the parry zone on the opponent's charge, and what Ren's two reactions would do now (journal Passe CC12)
    const zn = this.el.querySelector<HTMLElement>('#ah-marek .zn'), mc = M.marek.charge, zone = mc ? mc.zone : 0;
    if (zn) { this.set('zn', zone, () => { zn.style.width = `${zone}%`; }); this.cls('znon', zn, 'on', zone > 0); this.cls('znnow', zn, 'now', zone > 0 && !!mc && mc.left <= AUTO_RULES.reaction.parryWin + 1e-6); }
    const rx = M.react;
    for (const how of ['guard', 'dodge'] as const) {
      const b = this.btn.get(`rx:${how}`); if (!b) continue;
      this.cls(`rxo${how}`, b, 'on', !!rx && rx[how]);
      this.cls(`rxp${how}`, b, 'parry', how === 'guard' && !!rx && rx.guard && rx.parry);
      this.cls(`rxh${how}`, b, 'held', !!rx && rx.held === how);
      // why it would do nothing, said before the press (the operator's L5-8 « A · Une demi-ligne sous la commande grisée », journal Passe CC25)
      const why = rx && !rx[how] ? rx[how === 'guard' ? 'whyGuard' : 'whyDodge'] : null, line = why === 'pierce' ? t.reactNoGuard : why === 'undodge' ? t.reactNoDodge : why ? t.reactWhy[why] : '';
      this.set(`rxw${how}`, line, () => { const w = this.el.querySelector(`.ah-rx [data-why="${how}"]`); if (w) w.textContent = line; });
    }
    // while a guard would be a parry: the button says « Parry! », and the same beside Ren (journal Passe HD1)
    const parryNow = !!rx && rx.guard && rx.parry && !over;
    this.set('rxt', parryNow, () => { const b = this.el.querySelector('.ah-rx [data-rx="guard"] b'); if (b) b.textContent = parryNow ? t.reactParry : t.reactGuard; });
    const cue = this.el.querySelector<HTMLElement>('#ah-cue');
    if (cue) {
      this.cls('cue', cue, 'on', parryNow);
      if (parryNow) { const p = this.project('ren'), x = Math.round(p.x), y = Math.round(p.y + 20); this.set('cuep', `${x},${y}`, () => { cue.style.left = `${x}px`; cue.style.top = `${y}px`; }); }
    }
    const sp = this.btn.get('speed')!;
    this.cls('fast', sp, 'active', fast);
    const sub = fast ? t.speedOn : t.speedSub;
    this.set('spsub', sub, () => { sp.querySelector('em')!.textContent = sub; });
    // (a bout fought by hand has no « Skip » control, the operator's PQ-9, journal Passe CC11: the controls it has only)
    for (const id of ['speed', 'skip', 'pause']) { const c = this.btn.get(id); if (c) this.cls(`on${id}`, c, 'on', !over); }
    // the pause's control: in the accent and saying how to go on while the bout waits
    const pb = this.btn.get('pause')!, ps = paused ? t.resumePad ?? t.resume : t.pauseSub;
    this.cls('ispaused', pb, 'active', paused && !over);
    this.set('pausesub', ps, () => { pb.querySelector('em')!.textContent = ps; });
    this.showPause(paused && !over);
  }

  /** the events' feedback: floating numbers, a dodge, a guard, a break, a ward or a boost taking hold, the K.O. screen */
  onEvents(evs: ReplayEvent[]): void {
    const t = this.t;
    for (const e of evs) {
      if (e.type === 'impact') this.impact(e);
      // an interruption over the fighter cut, a parry over the striker parried: both left open (the duel's seconds); an opener's or a whiff's opening
      else if (e.type === 'interrupt') { this.float(e.who as Seat, t.interrupted, 'ap', -34, this.openLine(AUTO_RULES.interrupt.open)); this.ultMiss(e.who as Seat, e.action, 'cut'); }
      else if (e.type === 'parry') { this.float(e.to as Seat, t.parried, 'ap', -34, this.openLine(AUTO_RULES.parry.open)); this.ultMiss(e.to as Seat, e.action, 'parried'); }
      else if (e.type === 'open' && (e.why === 'opener' || e.why === 'whiff') && !e.again) this.float(e.who as Seat, t.opened, 'ap', -34, t.secs(Math.round(Number(e.dur))));
      else if (e.type === 'clash') { this.float(e.who as Seat, t.clash, 'guarded'); this.float(e.to as Seat, t.clash, 'guarded'); this.ultMiss(e.who as Seat, e.action, 'lost'); this.ultMiss(e.to as Seat, e.vs, 'lost'); }
      // Disarm's lifting and Wrist Strike's wait over the target (NC-10), the wait's seconds below
      // a press the points could not pay: refused with a signal, nothing changes (journal Passe CC10)
      else if (e.type === 'refuse' && e.who === 'ren') this.refused(e);
      // a point lost at the cap: the four squares blink once (the operator's L5-2 « A », journal Passe CC25)
      else if (e.type === 'paLost') { const pa = this.el.querySelector(`#ah-${e.who as Seat} .ah-pa`); if (pa) this.restart(pa, 'full'); }
      // a reaction taken (journal Passe CC12): its name over the fighter who takes it, with what it cost, « Parry! » when the guard is a parry; a rival's too (PQ-12, journal
      // Passe CC26): the player sees why his blow is guarded, parried or dodged, and that it cost points
      else if (e.type === 'react') this.float(e.who as Seat, e.how === 'dodge' ? t.reactDodge : e.parry ? t.reactParry : t.reactGuard, e.how === 'dodge' || e.parry ? 'ap' : 'ap ward', -34, `-${t.price(Number(e.cost))}`);
      else if (e.type === 'strip') this.float(e.who as Seat, t.stripped, 'ap harm', -34);
      else if (e.type === 'mark') this.float(e.who as Seat, t.marks[e.role as string] ?? '', 'ap harm', -34, t.secs(Math.round(Number(e.dur))));
      else if (e.type === 'sap') this.float(e.who as Seat, t.sapped, 'ap harm', -34, t.secs(Math.round(Number(e.dur))));
      // Remedy's health given back as a number over its user, the thorns' return as a number over the one struck by it (journal Passe SK5)
      else if (e.type === 'heal') { this.float(e.who as Seat, `+${e.amount}`, 'heal', 4); const hp = this.el.querySelector(`#ah-${e.who as Seat} .ah-hp`); if (hp) this.restart(hp, 'healed'); }
      else if (e.type === 'reflect') this.float(e.who as Seat, `-${e.damage}`, 'hit', 4, t.reflected);
      // a harmful state over the fighter it takes hold of, its seconds below; a poison's, a burn's or a bleeding's damage as a number (GE-8)
      else if (e.type === 'state') this.float(e.who as Seat, `${t.states[e.state as string] ?? String(e.state)}${Number(e.dose) > 1 ? ` ×${e.dose}` : ''}`, e.state === 'curse' ? 'ap arcane' : 'ap harm', -34, t.secs(Math.round(Number(e.dur))));
      else if (e.type === 'stateTick') this.float(e.who as Seat, `-${e.damage}`, 'hit harm', 4);
      // an action frozen by a paralysis: the word over its fighter, the seconds it lasts below (GC-3, GC-5)
      else if (e.type === 'freeze') this.float(e.who as Seat, t.frozen, 'ap harm', -34, t.secs(Math.round(Number(e.dur) * 10) / 10));
      else if (e.type === 'break') this.float(e.who as Seat, t.breakFloat, 'guardbreak', -34);
      else if (e.type === 'effect') this.float(e.who as Seat, e.action ? this.name(e.action as string) : e.family === 'defensive' ? t.wardOn : t.boostOn, e.family === 'defensive' ? 'ap ward' : 'ap heal', -34);
      else if (e.type === 'ko') this.banner(e.who === 'marek', t.isDown(this.names[e.who as Seat]));
      else if (e.type === 'reset') { this.q('#ah-ko').classList.remove('on', 'win', 'lose'); this.el.classList.remove('ko'); this.q('#ah-dmg').textContent = ''; }
    }
  }

  /** given up on the arena's own page (no game to take it): the defeat on the K.O. screen, until the page's restart */
  gaveUp(name: string): void { this.banner(false, this.t.isDown(name)); }

  /** the end of a bout: its sign, its word and who is down, gold for a victory, crimson for a defeat (journal Passe HD1) */
  private banner(won: boolean, down: string): void {
    const ko = this.q('#ah-ko');
    ko.querySelector('.ko-ic')!.innerHTML = icon(won ? 'crown' : 'broken');
    ko.querySelector('b')!.textContent = won ? this.t.victory : this.t.defeat; ko.querySelector('span')!.textContent = down;
    ko.classList.remove('win', 'lose'); ko.classList.add('on', won ? 'win' : 'lose'); this.el.classList.add('ko');
  }

  /** each fighter's ultimates (their ids) */
  private ults: Partial<Record<Seat, Set<string>>> = {};
  /** an ultimate that failed: no cinematic, its use spent; said over its striker, its name below (presentation only, the operator's note on SK-6) */
  private ultMiss(who: Seat, action: unknown, how: UltMiss): void {
    if (typeof action !== 'string' || !this.ults[who]?.has(action)) return;
    this.float(who, this.t.ultMiss[how], 'ap', -60, this.name(action));
  }

  /** an interruption's or a parry's second line: the opening it leaves */
  private openLine(secs: number): string { return `${this.t.openOn} ${this.t.secs(secs)}`; }

  /** a critical hit's word, a line of its own over its number (the number is the float's first child: the later blows of a chain rewrite it) */
  private critWord(el: HTMLElement): void { const w = document.createElement('small'); w.className = 'cw'; w.textContent = this.t.crit; el.appendChild(w); }

  /** the float of each fighter's latest blow taken (an enchaînement's later blows add to it: one number for the action, § 35.6) */
  private last: Partial<Record<Seat, { action: string; el: HTMLElement }>> = {};
  private impact(e: ReplayEvent): void {
    const t = this.t, to = e.to as Seat, res = e.result as string, total = Number(e.total ?? e.damage);
    const sub0 = res === 'dodged' ? '' : e.inBreak ? t.inBreak(AUTO_RULES.brk.dmg) : e.inOpen ? t.inOpen(AUTO_RULES.open.dmg) : '';
    // a critical hit says so under its number (the operator's PQ-10, journal Passe CC11)
    // (since journal Passe CC25, L5-5 « A »: the word is its own line above a larger number in the accent, `.crit`)
    const crit = !!e.crit && res === 'hit', sub = sub0;
    const prev = this.last[to];
    // a later blow of the same action: the action's total so far in the float its first blow opened, drawn again so that it reads (a guarded first blow and a
    // later one landing read as a blow landing)
    if (e.follow === true && prev && prev.action === e.action && prev.el.isConnected && res !== 'dodged') {
      const guarded = res === 'guarded' && prev.el.className === 'guarded';
      prev.el.className = guarded ? 'guarded' : crit ? 'hit crit' : 'hit';
      if (crit && !prev.el.querySelector('.cw')) this.critWord(prev.el);
      prev.el.firstChild!.textContent = guarded ? t.guarded(total) : `-${total}`;
      if (sub && !prev.el.querySelector('small:not(.cw)')) { const x = document.createElement('small'); x.textContent = sub; prev.el.appendChild(x); }
      prev.el.style.animation = 'none'; void prev.el.offsetWidth; prev.el.style.animation = '';
      return;
    }
    // (a blow its striker's blindness made miss: « Missed », GE-8)
    const el = this.float(to, res === 'dodged' ? (e.miss ? t.missed : t.dodged) : res === 'guarded' ? t.guarded(total) : `-${total}`, crit ? 'hit crit' : res, 26, sub);
    if (crit) this.critWord(el);
    if (res === 'dodged' || res === 'guarded') this.ultMiss(e.from as Seat, e.action, e.miss ? 'missed' : res);
    this.last[to] = { action: e.action as string, el };
  }

  /** restart a one-shot CSS animation on `el` by its class */
  private restart(el: Element, cls: string): void { el.classList.remove(cls); void (el as HTMLElement).offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), cls === 'full' || cls === 'healed' ? 700 : 400); }

  /** a press the duel refused (the operator's L5-4 « A · Secousse de la touche + le mot près de la touche », journal Passe CC25): the key pressed shakes and the reason is said above it,
   *  where the player looks, not over the fighter */
  private refused(e: ReplayEvent): void {
    const t = this.t, how = e.how as string | undefined, key = how ? this.btn.get(`rx:${how}`) : this.btn.get(`slot:${String(e.action)}`);
    const text = how ? t.reactWhy[e.why as 'pa'] ?? t.noPoints : t.noPoints;
    if (!key) { this.float('ren', text, 'ap', -34); return; }
    this.restart(key, 'refused');
    const root = this.el.getBoundingClientRect(), r = key.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'ap'; el.textContent = text;
    el.style.left = `${Math.round(Math.min(Math.max(r.left + r.width / 2 - root.left, 70), Math.max(70, root.width - 70)))}px`;
    el.style.top = `${Math.round(r.top - root.top - 30)}px`;
    this.q('#ah-dmg').appendChild(el);
    setTimeout(() => { if (!this.el.classList.contains('still')) el.remove(); }, 1100);
  }

  /** the words (a reaction's name, a refusal, a mark) still on screen over each fighter: a new one stands above them, never over them (journal Passe CC24: « Guard » and « Already answered »
   *  were drawn on one another and neither could be read) */
  private words: Record<Seat, HTMLElement[]> = { ren: [], marek: [] };
  private float(who: Seat, text: string, cls: string, dy = 26, sub = ''): HTMLElement {
    const p = this.project(who), el = document.createElement('div');
    el.className = cls; el.appendChild(document.createTextNode(text));
    if (sub) { const s = document.createElement('small'); s.textContent = sub; el.appendChild(s); }
    // a word (an « ap » or « stun » float, drawn above the fighter, dy < 0) is lifted by the height of the ones still showing over the same fighter, three at most
    let up = 0;
    if (dy < 0) {
      this.words[who] = this.words[who].filter((o) => o.isConnected);
      for (const o of this.words[who].slice(-3)) up += (o.offsetHeight || 22) + 2;
    }
    el.style.left = `${Math.round(p.x)}px`; el.style.top = `${Math.round(p.y + dy - up)}px`;
    this.q('#ah-dmg').appendChild(el);
    if (dy < 0) this.words[who].push(el);
    setTimeout(() => { if (!this.el.classList.contains('still')) el.remove(); }, 1100);
    return el;
  }
}

/** an action's name on the cards and the foot (the page's language): Ren's light attack and his skills, a rival's blows and skills */
export function autoActionName(id: string, _t?: unknown): string {
  if (id === 'light' || id === 'm_light') return tx('auto.light');
  if (id === 'm_heavy') return tx('auto.heavy');
  const foe = FOE_SKILLS[id];
  return foe ? word(foe.name) : skillName(id);
}
