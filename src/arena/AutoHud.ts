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
  resumeBtn: string; skipBtn: string; giveUpBtn: string; launch: string; skipAsk: string; skipWhat: string; giveUpAsk: string; giveUpWhat: string; giveUpFree: string; giveUpReview: string; yes: string; no: string; cineSkip: string;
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
}
export type UltMiss = 'guarded' | 'dodged' | 'parried' | 'cut' | 'lost' | 'missed';
const EN_EXTRA = { speed: '×2', speedSub: 'twice as fast', speedOn: 'back to ×1', skip: 'Skip', skipSub: 'to the result', pauseBtn: 'Pause', pauseSub: 'the bout waits',
  resumeBtn: 'Resume', skipBtn: 'Skip the bout', giveUpBtn: 'Give up', launch: 'Launch a skill', skipAsk: 'Skip the bout?', skipWhat: 'The rest of the bout is played without you, straight to the result.',
  giveUpAsk: 'Give up?', giveUpWhat: 'Giving up is a defeat, as when the bout is left.', giveUpFree: 'Nothing is at stake in training: you go back to the Cité and lose nothing.', giveUpReview: 'Nothing changes: you go back to the training ground.', yes: 'Yes', no: 'No', cineSkip: 'Skip the animation', charging: (n: string) => `Charging ${n}`, order: 'Your order', secs: (n: number) => `${n} s`, waiting: 'At your next choice', clash: 'Clash',
  openOn: 'Open', opened: 'Open!', interrupted: 'Interrupted', parried: 'Parried', inBreak: (k: number) => `in the break ×${k}`, inOpen: (k: number) => `in the opening ×${k}`, price: (n: number) => `${n} AP`, paCount: (h: number, c: number) => `${h} / ${c} AP`, parryLabel: 'Parry', reactNoGuard: 'Goes through a guard', reactNoDodge: 'Cannot be dodged', points: (h: number, c: number) => `${h} of ${c} action points`, noPoints: 'Not enough AP', reactGuard: 'Guard', reactDodge: 'Dodge', reactParry: 'Parry!', reactWhy: { pa: 'Not enough AP', down: 'Cannot react now', none: 'Nothing to answer', done: 'Already answered', cant: 'No use against this blow' },
  ultMiss: { guarded: 'Ultimate guarded', dodged: 'Ultimate dodged', parried: 'Ultimate parried', cut: 'Ultimate cut', lost: 'Ultimate lost', missed: 'Ultimate missed' }, stripped: 'Disarmed', sapped: 'Sapped', reflected: 'Thorns', marks: { rend: 'Armour rent', winded: 'Winded', hobble: 'Hobbled', crack: 'Guard broken' }, states: { poison: 'Poison', burn: 'Burn', blind: 'Blinded', bleed: 'Bleeding', curse: 'Cursed', paralysis: 'Paralysed' }, missed: 'Missed', frozen: 'Frozen', crit: 'Critical!' };
const comma = (k: number): string => String(k).replace('.', ',');
const FR_EXTRA = { speed: '×2', speedSub: 'deux fois plus vite', speedOn: 'retour à ×1', skip: 'Passer', skipSub: 'au résultat', pauseBtn: 'Pause', pauseSub: 'le combat attend',
  resumeBtn: 'Reprendre', skipBtn: 'Passer le combat', giveUpBtn: 'Abandonner', launch: 'Lancer une compétence', skipAsk: 'Passer le combat ?', skipWhat: 'La fin du combat se joue sans vous, jusqu’au résultat.',
  giveUpAsk: 'Abandonner ?', giveUpWhat: 'Abandonner est une défaite, comme quitter le combat.', giveUpFree: 'Rien n’est en jeu à l’entraînement : vous revenez à la Cité sans rien perdre.', giveUpReview: 'Rien ne change : vous revenez au terrain d’entraînement.', yes: 'Oui', no: 'Non', cineSkip: 'Passer l’animation', charging: (n: string) => `Charge : ${n}`, order: 'Votre ordre', secs: (n: number) => `${n} s`, waiting: 'À votre prochain choix', clash: 'Entrechoc',
  openOn: 'Faille', opened: 'Faille !', interrupted: 'Interrompu', parried: 'Paré', inBreak: (k: number) => `dans la rupture ×${comma(k)}`, inOpen: (k: number) => `dans la faille ×${comma(k)}`, price: (n: number) => `${n} PA`, paCount: (h: number, c: number) => `${h} / ${c} PA`, parryLabel: 'Parade', reactNoGuard: 'Perce la garde', reactNoDodge: 'Ne s’esquive pas', points: (h: number, c: number) => `${h} point${h > 1 ? 's' : ''} d’action sur ${c}`, noPoints: 'Pas assez de PA', reactGuard: 'Garde', reactDodge: 'Esquive', reactParry: 'Parade !', reactWhy: { pa: 'Pas assez de PA', down: 'Réaction impossible', none: 'Rien à contrer', done: 'Déjà contré', cant: 'Sans effet contre ce coup' },
  ultMiss: { guarded: 'Ultime gardée', dodged: 'Ultime esquivée', parried: 'Ultime parée', cut: 'Ultime coupée', lost: 'Ultime perdue', missed: 'Ultime manquée' }, stripped: 'Désarmé', sapped: 'Sapé', reflected: 'Épines', marks: { rend: 'Armure fendue', winded: 'Souffle coupé', hobble: 'Jarret tranché', crack: 'Garde brisée' }, states: { poison: 'Poison', burn: 'Brûlure', blind: 'Aveuglé', bleed: 'Saignement', curse: 'Maudit', paralysis: 'Paralysé' }, missed: 'Manqué', frozen: 'Figé', crit: 'Critique !' };
export const AUTO_TEXTS_EN: AutoTexts = { ...DYN_TEXTS_EN, ...EN_EXTRA, restart: 'An official bout cannot be restarted' };
export const AUTO_TEXTS_FR: AutoTexts = { ...DYN_TEXTS_FR_GAME, ...FR_EXTRA };

/** the additions to the arena HUD's rules: each card's charge on the timeline, the foot's four skills in their order, ×2 and « Skip » */
const AUTO_CSS = `
/* the big skills' layer (journal Passe CC18): R1 held, the four techniques fall back and the two big places stand out */
#arena-hud.layer .ah-b.slot:not(.rk-super):not(.rk-ultimate){opacity:.4}
#arena-hud.layer .ah-b.slot.rk-super,#arena-hud.layer .ah-b.slot.rk-ultimate{outline:2px solid var(--ds-accent);outline-offset:2px}
/* the pause's menu (journal Passe MA1): the title, its buttons one under the other (the line in focus in the accent), the four skills in a row in the manual mode (CM-10: a press is taken in the pause too);
   a question takes its place, « No » first */
body.cdt-settings #ah-pause>div{visibility:hidden}
#ah-pause .ah-pm{display:flex;flex-direction:column;align-items:center;gap:4px;max-width:min(760px,calc(100vw - 32px));max-height:calc(100vh - 16px);overflow:auto;padding:8px 12px;pointer-events:auto}
#ah-pause .ah-pm p{margin:6px 0 10px;max-width:34em;font-size:var(--ds-fs-body);color:var(--ds-ivory)}
#ah-pause .ah-pm>b{margin-bottom:12px}
#ah-pause .ah-pm button{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-width:240px;padding:7px 16px 6px;font:400 var(--ds-fs-label)/1.2 var(--ds-text);color:var(--ds-ivory);background:none;border:0;border-bottom:1px solid transparent;cursor:pointer}
#ah-pause .ah-pm button:hover,#ah-pause .ah-pm button:focus{color:var(--ds-accent);border-bottom-color:var(--ds-accent);outline:0}
#ah-pause .ah-pm .ah-pm-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:2px 10px;margin:4px 0}
#ah-pause .ah-pm .ah-pm-row em{font-style:normal;font-size:var(--ds-fs-small);color:var(--ds-muted)}
#ah-pause .ah-pm .ah-pm-row button{min-width:0;padding:5px 8px 4px;font-size:var(--ds-fs-small)}
#ah-pause .ah-pm .ah-pm-row button.waiting{border-bottom-color:var(--ds-ivory)}
#ah-pause .ah-pm .ah-pm-row button[aria-disabled="true"]{color:var(--ds-muted)}
@media (max-height:480px){#ah-pause .ah-pm{gap:0;padding:4px 8px}#ah-pause .ah-pm>b{margin-bottom:4px;font-size:var(--ds-fs-title)}#ah-pause .ah-pm p{margin:2px 0 4px;font-size:var(--ds-fs-small)}#ah-pause .ah-pm button{padding:3px 12px 2px;font-size:var(--ds-fs-body)}#ah-pause .ah-pm .ah-pm-row{margin:1px 0}}
.ah-b.ctl.nocap{grid-template-columns:auto}.ah-b.ctl.nocap b,.ah-b.ctl.nocap em{grid-column:1}
/* the cards are taller than the other duels' (the gauge, the charge and its name on their own line, the state under them): the top veil reaches lower (journal Passe LC4: « Stunned » at 3.7:1 at the end of day) */
#arena-hud.auto .top{height:min(300px,42vh)}
#arena-hud .ah-ch{display:flex;flex-direction:column;align-items:flex-start;gap:4px;margin-top:8px}
#arena-hud .ah-f.r .ah-ch{align-items:flex-end}
#arena-hud .ah-ch>span{min-height:1.3em;font-size:var(--ds-fs-small);line-height:1.3;color:var(--ds-muted);white-space:nowrap}
#arena-hud .ah-ch.big>span{color:var(--ds-accent)}
#arena-hud .ah-cb{position:relative;align-self:stretch;height:6px;background:var(--ds-trough)}
#arena-hud .ah-cb i{position:absolute;top:0;bottom:0;left:0;width:0;background:var(--ds-muted)}
/* the parry zone on the opponent's charge (journal Passe CC12): the last part of the bar, where a guard pressed is a parry; it lights when the charge is in it. The fill of a right card grows from its right
   edge, so the end of the charge is the left edge there */
#arena-hud .ah-cb .zn{position:absolute;top:-3px;bottom:-3px;left:0;width:0;box-sizing:border-box;border:1px solid var(--ds-accent);background:color-mix(in srgb,var(--ds-accent) 22%,transparent);pointer-events:none}
#arena-hud .ah-f:not(.r) .ah-cb .zn{left:auto;right:0}
#arena-hud .ah-cb .zn.now{background:color-mix(in srgb,var(--ds-accent) 70%,transparent)}
/* the parry band's label (the operator's L5-7 « A · Bande étiquetée avec la touche, barre plus épaisse », journal Passe CC25): the word and the key over the band, only while a blow can be answered */
#arena-hud .ah-cb .zn:not(.on){visibility:hidden}
#arena-hud .ah-cb .zn u{position:absolute;bottom:calc(100% + 3px);left:0;display:flex;align-items:center;gap:6px;text-decoration:none;white-space:nowrap;font:400 var(--ds-fs-small)/1.1 var(--ds-text);color:var(--ds-accent);-webkit-text-stroke:3px var(--ds-ink);paint-order:stroke fill}
#arena-hud .ah-f:not(.r) .ah-cb .zn u{left:auto;right:0}
#arena-hud .ah-cb .zn u kbd{-webkit-text-stroke:0}
/* a short window: the key alone, under the bar, where the charge's name above it is not covered */
@media (max-height:480px){#arena-hud .ah-cb .zn u .w{display:none}#arena-hud .ah-cb .zn u{bottom:auto;top:calc(100% + 3px)}}
/* Ren's two reactions under his charge (journal Passe CC12): the key, the name and the price; ivory while the press would be taken, the accent when a guard now is a parry, muted when refused */
#arena-hud .ah-rx{display:flex;gap:12px;margin-top:6px}
#arena-hud .ah-rx .rxc{display:flex;flex-direction:column;align-items:flex-start}
/* the half-line under a reaction that would do nothing now (the operator's L5-8 « A », journal Passe CC25); its room is kept so that the card never jumps */
#arena-hud .ah-rx .why{min-height:1.2em;font:400 var(--ds-fs-small)/1.2 var(--ds-text);color:var(--ds-muted);white-space:nowrap}
#arena-hud .ah-rx button{display:inline-flex;align-items:baseline;gap:6px;padding:2px 6px 1px;font:400 var(--ds-fs-small)/1.2 var(--ds-text);color:var(--ds-muted);background:color-mix(in srgb,var(--ds-ink) 50%,transparent);border:0;border-bottom:1px solid var(--ds-muted);cursor:pointer;pointer-events:auto}
#arena-hud .ah-rx button b{font-weight:400}
#arena-hud .ah-rx button em{font-style:normal;font-variant-numeric:tabular-nums}
#arena-hud .ah-rx button.on{color:var(--ds-ivory);border-bottom-color:var(--ds-ivory)}
#arena-hud .ah-rx button.parry,#arena-hud .ah-rx button.held{color:var(--ds-accent);border-bottom-color:var(--ds-accent)}
@media (max-height:480px){#arena-hud .ah-rx b{display:none}#arena-hud .ah-rx{gap:8px;margin-top:3px}}
#arena-hud .ah-f.r .ah-cb i{left:auto;right:0}
#arena-hud .ah-ch.big .ah-cb i{background:var(--ds-accent)}
#arena-hud .ah-ch.off{visibility:hidden}
#arena-hud.auto #ah-bar{gap:10px;width:max-content;max-width:calc(100vw - 32px)}
.ah-b.slot{grid-template-columns:auto 1fr;cursor:pointer}
.ah-b.slot{cursor:default}#arena-hud.hand .ah-b.slot{cursor:pointer}
.ah-b.slot.ready{box-shadow:inset 0 0 0 1px var(--ds-ivory)}
.ah-b.slot em .cond{display:block;max-width:15em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ds-muted)}.ah-b.slot.cooling em .cond{display:none}
.ah-mode{align-self:center;margin-right:10px;font:400 var(--ds-fs-label)/1 var(--ds-title);letter-spacing:.08em;text-transform:uppercase;color:var(--ds-muted)}
.ah-b.slot.waiting{box-shadow:inset 0 0 0 1px var(--ds-accent)}.ah-b.slot.waiting b{color:var(--ds-accent)}
.ah-b.slot .ord{grid-row:1 / span 2;grid-column:1;font:400 var(--ds-fs-label)/1 var(--ds-title);color:var(--ds-muted);min-width:14px;text-align:center}
.ah-b.slot b{color:var(--ds-ivory)}
.ah-b.slot.charging b,.ah-b.slot.charging .ord{color:var(--ds-accent)}
.ah-b.slot.cooling b{color:var(--ds-muted)}
.ah-b.slot.noap em{color:var(--ds-accent)}
.ah-b.slot em .cdn{display:none;font-variant-numeric:tabular-nums}
.ah-b.slot.cooling em .cdn{display:inline}.ah-b.slot.cooling em q,.ah-b.slot.cooling em .fam{display:none}
.ah-b.slot .cdv{position:absolute;left:0;bottom:0;height:3px;width:0;background:var(--ds-muted)}
/* lot 2 of « La Brute »: a skill's uses, a filled square a use left; a skill spent in the muted grey; the opening's tag in the accent; a float's second line */
.ah-b.slot .price{margin-right:6px;font-variant-numeric:tabular-nums;color:var(--ds-ivory)}.ah-b.slot.spent .price{color:var(--ds-muted)}
.ah-b.slot em .fam{display:none}
/* the action points held (journal Passe CC10): a filled square each, under the health */
#arena-hud .ah-pa{display:flex;gap:4px;margin-top:5px}#arena-hud .ah-f.r .ah-pa{justify-content:flex-end}
#arena-hud .ah-pa i{display:block;width:10px;height:10px;border:1px solid var(--ds-muted);background:none}#arena-hud .ah-pa i.on{background:var(--ds-ivory);border-color:var(--ds-ivory)}
/* the count said (the operator's L5-1 « A · « 1 / 4 PA » à droite des carrés »), a point gained (L5-2 « A »: the square lights for 0.25 s) and a point lost at the cap (the four blink once): journal Passe CC25 */
#arena-hud .ah-pa .pn{margin-left:4px;align-self:center;font:400 var(--ds-fs-small)/1 var(--ds-text);font-variant-numeric:tabular-nums;color:var(--ds-muted);white-space:nowrap}
#arena-hud .ah-f.r .ah-pa .pn{order:-1;margin:0 4px 0 0}
#arena-hud .ah-pa i.gain{animation:ahpg .25s ease-out}
#arena-hud .ah-pa.full i{animation:ahpb .55s ease-in-out}
@keyframes ahpg{0%{background:var(--ds-accent);border-color:var(--ds-accent);transform:scale(1.5)}100%{transform:scale(1)}}
@keyframes ahpb{0%,100%{opacity:1}25%,75%{opacity:.15}50%{opacity:1}}
html.cdt-reduced #arena-hud .ah-pa i.gain,html.cdt-reduced #arena-hud .ah-pa.full i,html.cdt-reduced .ah-b.slot.refused,html.cdt-reduced #arena-hud .ah-rx button.refused{animation:none}
/* a key the points do not pay is dimmed (L5-3 « A · Estomper (45 %) »); a press it refuses shakes it (L5-4 « A »): journal Passe CC25 */
.ah-b.slot.spent{opacity:.45}
.ah-b.slot.refused,#arena-hud .ah-rx button.refused{animation:ahsh .24s ease-in-out}
@keyframes ahsh{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}45%{transform:translateX(5px)}70%{transform:translateX(-3px)}}
#ah-dmg .hit.crit small:not(.cw){order:-1}
/* a critical hit (L5-5 « A · Grand chiffre en accent, le mot au-dessus »): the number larger in the accent, the word above it */
#ah-dmg .hit.crit{display:flex;flex-direction:column-reverse;align-items:center;color:var(--ds-accent);font-size:calc(var(--ds-fs-fig) * 1.45)}
#ah-dmg .hit.crit small.cw{order:1;margin:0 0 3px;font:600 var(--ds-fs-label)/1.1 var(--ds-text);letter-spacing:.1em;text-transform:uppercase;color:var(--ds-ivory)}
.ah-b.slot.spent b,.ah-b.slot.spent .ord{color:var(--ds-muted)}
/* an ultimate and a super stand out on the bar (journal Passe SO2): the rank's tab standing on the tile's top edge, a diamond before the name (filled for the ultimate, hollow for the super), a ring
   (the accent for the ultimate, ivory for the super) that brightens, and for the ultimate pulses, once it is ready; muted again while it charges its breath */
.ah-b.slot .rk{display:none;position:absolute;bottom:100%;left:8px;padding:1px 7px;font:400 var(--ds-fs-small)/1.1 var(--ds-title);letter-spacing:.12em;text-transform:uppercase;text-decoration:none;background:var(--ds-ink);border:1px solid currentColor}
.ah-b.slot.rk-ultimate .rk,.ah-b.slot.rk-super .rk{display:block}
.ah-b.slot.rk-ultimate,.ah-b.slot.rk-super{overflow:visible}
.ah-b.slot.rk-ultimate{box-shadow:inset 0 0 0 1px var(--ds-accent)}.ah-b.slot.rk-ultimate .rk{color:var(--ds-accent)}
.ah-b.slot.rk-super{box-shadow:inset 0 0 0 1px var(--ds-ivory)}.ah-b.slot.rk-super .rk{color:var(--ds-ivory)}
.ah-b.slot.rk-ultimate b::before,.ah-b.slot.rk-super b::before{content:"";display:inline-block;width:7px;height:7px;margin-right:7px;vertical-align:1px;transform:rotate(45deg)}
.ah-b.slot.rk-ultimate b::before{background:var(--ds-accent)}.ah-b.slot.rk-super b::before{border:1px solid var(--ds-ivory)}
.ah-b.slot.rk-ultimate:not(.spent):not(.cooling){background:linear-gradient(0deg,color-mix(in srgb,var(--ds-accent) 16%,transparent),transparent 70%)}
.ah-b.slot.rk-ultimate.ready{box-shadow:inset 0 0 0 2px var(--ds-accent),0 0 16px color-mix(in srgb,var(--ds-accent) 45%,transparent);animation:ahu 1.4s ease-in-out infinite alternate}
.ah-b.slot.rk-super.ready{box-shadow:inset 0 0 0 2px var(--ds-ivory)}
.ah-b.slot.rk-ultimate.charging,.ah-b.slot.rk-super.charging{box-shadow:inset 0 0 0 2px var(--ds-accent)}
.ah-b.slot.rk-ultimate.spent,.ah-b.slot.rk-ultimate.cooling,.ah-b.slot.rk-super.spent,.ah-b.slot.rk-super.cooling{box-shadow:inset 0 0 0 1px var(--ds-muted);background:none}
.ah-b.slot.rk-ultimate.spent .rk,.ah-b.slot.rk-ultimate.cooling .rk,.ah-b.slot.rk-super.spent .rk,.ah-b.slot.rk-super.cooling .rk{color:var(--ds-muted)}
.ah-b.slot.rk-ultimate.spent b::before,.ah-b.slot.rk-ultimate.cooling b::before{background:var(--ds-muted)}.ah-b.slot.rk-super.spent b::before,.ah-b.slot.rk-super.cooling b::before{border-color:var(--ds-muted)}
@keyframes ahu{to{box-shadow:inset 0 0 0 2px var(--ds-accent),0 0 6px color-mix(in srgb,var(--ds-accent) 20%,transparent)}}
/* a skill whose moment is there now (the operator's CS-10 « Oui, pour toutes les compétences sous condition », journal Passe SC2): what it counts more, on the tile's top edge, the rank's tab's other side; shown at every width */
.ah-b.slot .mo{display:none;position:absolute;bottom:100%;right:6px;padding:1px 6px;font:700 var(--ds-fs-small)/1.15 var(--ds-text);font-variant-numeric:tabular-nums;text-decoration:none;background:var(--ds-accent);color:var(--ds-ink)}
.ah-b.slot.met{overflow:visible}.ah-b.slot.met .mo{display:block}
html.cdt-reduced .ah-b.slot.rk-ultimate.ready{animation:none}
@media (max-width:1240px){.ah-b.slot .rk{display:none!important}}
/* the rank tag hangs over its key and is wider than the key once the condition badge is gone (the hand alone, journal Passe CC11): the key is as wide as its tag where the tag shows */
@media (min-width:1241px){.ah-b.slot.rk-ultimate{min-width:122px}.ah-b.slot.rk-super{min-width:100px}}
/* a laptop window (journal Passe DA3): the bar's single row no longer holds the controls' second lines beside the four skills' (« Comme l’automatique », « deux fois plus vite »: 7 labels cut at 1280 px wide in French); the controls keep their key and their name, the sentence is in the guide and the tutorial */
@media (min-width:1241px) and (max-width:1500px){#arena-hud.auto .ah-b.ctl em{display:none}#arena-hud.auto .ah-b.ctl{grid-template-columns:auto auto}#arena-hud.auto .ah-b.ctl b{grid-row:1 / span 2;align-self:center}#arena-hud.auto .ah-b{column-gap:8px;padding:0 8px 0 4px}}
#arena-hud .ah-tags b.op{color:var(--ds-accent);border-color:var(--ds-accent)}
#ah-dmg div small{display:block;margin-top:2px;font:600 var(--ds-fs-small)/1.2 var(--ds-text);-webkit-text-stroke:4px var(--ds-ink);paint-order:stroke fill;color:var(--ds-accent);text-align:center}
.ah-b.ctl b{color:var(--ds-ivory)}
#arena-hud .ah-b.ctl kbd{width:max-content;min-width:30px;flex:none}
.ah-b.ctl.active b,.ah-b.ctl.active em{color:var(--ds-accent)}
#arena-hud .ah-b.ctl.active kbd{border-color:var(--ds-accent);color:var(--ds-accent)}
@media (max-width:1240px){.ah-b.slot .ord{grid-row:1;margin-bottom:2px}}
/* a narrow window or a phone (journal Passe CC24, T11: « aucun chiffre caché »): the arena's rule hides the sub-label under 1240 px, and with it the price of each skill, the one number a player
   needs on the key; the price stays, the family stays away */
@media (max-width:1240px){#arena-hud .ah-b.slot em{display:block;grid-row:3;grid-column:1;line-height:1.2}#arena-hud .ah-b.slot.cooling em .cdn{display:inline}}
/* six skills (the kit of six places, journal Passe CC18): on a window of 900 px or less the names wrap and the buttons give up their side room, so that none is cut */
@media (max-width:900px){#arena-hud #ah-bar{gap:3px}#arena-hud .ah-b{padding:2px 3px 4px}#arena-hud .ah-b b{white-space:normal;text-align:center;line-height:1.1}#arena-hud .ah-sep{margin:8px 0}#arena-hud .ah-b.ctl{flex:none}}
@media (max-width:700px){#arena-hud .ah-mode{display:none}#arena-hud .ah-b.ctl{padding:2px 1px 4px}#arena-hud .ah-b.ctl kbd{min-width:0;padding:0 3px;font-size:var(--ds-fs-small);letter-spacing:0}#arena-hud .ah-b.ctl b{font-size:var(--ds-fs-small)}}
@media (max-height:480px){#arena-hud .ah-ch{margin-top:3px;gap:2px}}
`;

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
  private handSkills: Array<{ id: string; name: string; place: number }> = [];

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
    this.handSkills = hand ? placed.map((s) => ({ id: s.id, name: name(s.id), place: s.place })) : [];
    // an ultimate and a super stand out on the bar (the operator's request of 2026-12-01, « la mise en avant de la competences ultime en combat ( via le HUD ) car elles semblent se confondre avec
    // les autres competences .... pareil pour la competences super », journal Passe SO2): the rank's tab over the tile, its diamond before the name, a ring in the accent for the ultimate and in ivory for the super
    const slots = placed.map((s, i) => { const n = s.place >= 0 ? s.place + 1 : 0; const rk = skillRank(s.id), rankTxt = rk === 'technique' ? '' : tx(rk === 'ultimate' ? 'ui.rank.ultimate' : 'ui.rank.super'); return `<button class="ah-b slot wide${rk === 'technique' ? '' : ` rk-${rk}`}" type="button" tabindex="-1" data-slot="${s.id}" data-place="${s.place}" data-label="${n || i + 1}. ${this.name(s.id)}${rankTxt ? ` (${rankTxt})` : ''}" aria-label="${n || i + 1}. ${this.name(s.id)}${rankTxt ? ` (${rankTxt})` : ''}">${rankTxt ? `<u class="rk" aria-hidden="true">${rankTxt}</u>` : ''}<u class="mo" aria-hidden="true"></u><span class="ord">${hand && n ? bindCap(`skill${n}` as 'skill1') : n || i + 1}</span><b>${this.name(s.id)}</b><em><span class="price">${t.price(s.price)}</span><span class="fam">${t.families[s.family] ?? ''}</span></em><i class="pg"></i></button>`; }).join('');
    // « Skip » has no key of its own: it asks first, here and in the pause's menu (journal Passe MA1)
    const ctl = (id: 'speed' | 'skip' | 'pause', act: 'attack' | 'pause' | null, label: string, sub: string) => `<button class="ah-b ctl wide${act ? '' : ' nocap'}" type="button" data-act="${id}" aria-label="${label}${act ? ` (${actName(act)})` : ''}">${act ? bindCap(act) : ''}<b>${label}</b><em>${sub}</em></button>`;
    const card = (who: Seat, side: 'l' | 'r', sub: string) => `<div class="ah-f ${side}" id="ah-${who}" aria-label="${names[who]}, ${sub}"><canvas class="ah-port" width="24" height="24" aria-hidden="true"></canvas><div class="ah-card"><div class="ah-nm${names[who].length > 22 ? ' xlong' : names[who].length > 16 ? ' long' : ''}">${names[who]}<em></em></div><div class="ah-hp" role="meter" aria-label="${t.health(names[who])}" aria-valuemin="0" aria-valuemax="${M[who].maxHp}"><u></u><i></i></div><div class="ah-pa" role="meter" aria-valuemin="0" aria-valuemax="${M[who].paCap}">${'<i></i>'.repeat(M[who].paCap)}<span class="pn"></span></div><div class="ah-rs" role="meter" aria-label="${t.breakBar}" aria-valuemin="0" aria-valuemax="100"><span>${t.breakBar}</span><div class="ah-rb"><i></i><s></s></div></div><div class="ah-ch off" aria-live="off"><span></span><div class="ah-cb"><i></i><s class="zn">${who === 'marek' ? `<u aria-hidden="true"><span class="w">${t.parryLabel}</span>${bindCap('guard')}</u>` : ''}</s></div></div>${who === 'ren' && hand ? `<div class="ah-rx"><div class="rxc"><button type="button" tabindex="-1" data-rx="guard" aria-label="${t.reactGuard} (${actName('guard')}) · ${t.price(AUTO_RULES.reaction.guard)}">${bindCap('guard')}<b>${t.reactGuard}</b><em>${t.price(AUTO_RULES.reaction.guard)}</em></button><small class="why" data-why="guard"></small></div><div class="rxc"><button type="button" tabindex="-1" data-rx="dodge" aria-label="${t.reactDodge} (${actName('dodge')}) · ${t.price(AUTO_RULES.reaction.dodge)}">${bindCap('dodge')}<b>${t.reactDodge}</b><em>${t.price(AUTO_RULES.reaction.dodge)}</em></button><small class="why" data-why="dodge"></small></div></div>` : ''}<div class="ah-tags"><b class="op"></b><b class="wd"></b><b class="bs"></b><b class="st"></b></div><div class="ah-state"></div>${who === 'marek' && rep ? `<div class="ah-rep">${rep.face ? `<img src="${rep.face}" alt="" width="32" height="32">` : ''}<span>${rep.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span></div>` : ''}</div></div>`;
    this.el.setAttribute('aria-label', t.subtitle);
    this.el.innerHTML = `<div class="top"></div><div class="bot"></div>
      ${card('ren', 'l', t.subRen)}${card('marek', 'r', t.subMarek)}
      <div id="ah-dmg"></div><div id="ah-bar" aria-label="${t.order}">${hand ? '' : `<span class="ah-mode">${tx('v2.mode.auto')}</span>`}${slots}<span class="ah-sep"></span>${ctl('speed', 'attack', t.speed, t.speedSub)}${hand ? '' : ctl('skip', null, t.skip, t.skipSub)}${ctl('pause', 'pause', t.pauseBtn, t.pauseSub)}</div>
      <div id="ah-ko" role="status"><div><b></b><span></span></div></div>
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
    const btn = (p: string, label: string, cap = '', cls = '') => `<button type="button" data-p="${p}"${cls ? ` class="${cls}"` : ''}>${cap}${label}</button>`;
    if (this.view === 'menu') {
      const row = this.handSkills.length ? `<div class="ah-pm-row"><em>${t.launch}</em>${this.handSkills.filter((s) => s.place >= 0).map((s) => btn(`sk${s.place + 1}`, s.name)).join('')}</div>` : '';
      box.innerHTML = `<b>${t.pause}</b>${btn('resume', t.resumeBtn, bindCap('pause'))}${row}${this.hand ? '' : btn('skip', t.skipBtn)}${btn('giveup', t.giveUpBtn)}${btn('settings', tx('set.title'), keyCap('Esc'), 'ah-set')}`;
    } else {
      const skip = this.view === 'skip';
      box.innerHTML = `<b>${skip ? t.skipAsk : t.giveUpAsk}</b><p>${skip ? t.skipWhat : t.giveUpWhat}</p>${btn('no', t.no)}${btn('yes', t.yes)}`;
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
    } else if (/^sk[1-6]$/.test(p)) this.onAction(`skill${p.slice(2)}`, true);
  }

  /** the menu's keys: the arrows walk its lines (left and right inside the skills' row); the pause's key resumes; Esc goes back one step from a question, opens the settings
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
    // the skill's own name (lot 2 of « La Brute »: a rival's protection is its own, not Ren's Rampart)
    const w = g.ward > 0 ? `${g.wardId ? this.name(g.wardId) : t.wardOn} ${Math.ceil(g.ward)} s` : '', b = g.boost > 0 ? `${g.boostId ? this.name(g.boostId) : t.boostOn} ${Math.ceil(g.boost)} s` : '';
    this.set(`wd${id}`, w, () => { wd.textContent = w; wd.classList.toggle('on', !!w); });
    this.set(`bs${id}`, b, () => { bs.textContent = b; bs.classList.toggle('on', !!b); });
    // the opening (PB-1's faille): its seconds left, while it lasts
    const op = root.querySelector('.ah-tags .op')!, o = g.open > 0 ? `${t.openOn} ${Math.ceil(g.open)} s` : '';
    this.set(`op${id}`, o, () => { op.textContent = o; op.classList.toggle('on', !!o); });
    // the harmful states on it (GE-8): each one's word, its doses, its seconds left
    const stEl = root.querySelector('.ah-tags .st')!, sl = (g.states ?? []).map((x) => `${t.states[x.id] ?? x.id}${x.dose > 1 ? ` ×${x.dose}` : ''} ${Math.ceil(x.left)} s`).join(' · ');
    this.set(`st${id}`, sl, () => { stEl.textContent = sl; stEl.classList.toggle('on', !!sl); });
    // the charge on the timeline: what it charges, filling until it leaves (a skill or a heavy blow in the accent)
    const ch = root.querySelector('.ah-ch')!, c = g.charge, big = !!c && c.kind !== 'light';
    this.cls(`cho${id}`, ch, 'off', !c);
    this.cls(`chb${id}`, ch, 'big', big);
    const nm = c ? t.charging(this.name(c.id)) : '';
    this.set(`chn${id}`, nm, () => { ch.querySelector('span')!.textContent = nm; });
    const w2 = c ? Math.round(c.pct) : 0;
    this.set(`chw${id}`, w2, () => { (ch.querySelector('i') as HTMLElement).style.width = `${w2}%`; });
    const se = root.querySelector('.ah-state')!;
    this.set(`st${id}`, stateText, () => { if (stateText) se.textContent = stateText; se.classList.toggle('on', !!stateText); });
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
    // the menu's skills: which one waits, which cannot be pressed (the points held fall short of its price)
    if (this.pane && this.view === 'menu') M.slots.forEach((s, i) => {
      const b = this.el.querySelector(`#ah-pause [data-p="sk${i + 1}"]`); if (!b) return;
      b.classList.toggle('waiting', s.waiting);
      b.setAttribute('aria-disabled', String(!s.usable));
    });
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
      else if (e.type === 'react') this.float(e.who as Seat, e.how === 'dodge' ? t.reactDodge : e.parry ? t.reactParry : t.reactGuard, 'ap', -34, `-${t.price(Number(e.cost))}`);
      else if (e.type === 'strip') this.float(e.who as Seat, t.stripped, 'ap', -34);
      else if (e.type === 'mark') this.float(e.who as Seat, t.marks[e.role as string] ?? '', 'ap', -34, t.secs(Math.round(Number(e.dur))));
      else if (e.type === 'sap') this.float(e.who as Seat, t.sapped, 'ap', -34, t.secs(Math.round(Number(e.dur))));
      // Remedy's health given back as a number over its user, the thorns' return as a number over the one struck by it (journal Passe SK5)
      else if (e.type === 'heal') this.float(e.who as Seat, `+${e.amount}`, 'ap', 4);
      else if (e.type === 'reflect') this.float(e.who as Seat, `-${e.damage}`, 'hit', 4, t.reflected);
      // a harmful state over the fighter it takes hold of, its seconds below; a poison's, a burn's or a bleeding's damage as a number (GE-8)
      else if (e.type === 'state') this.float(e.who as Seat, `${t.states[e.state as string] ?? String(e.state)}${Number(e.dose) > 1 ? ` ×${e.dose}` : ''}`, 'ap', -34, t.secs(Math.round(Number(e.dur))));
      else if (e.type === 'stateTick') this.float(e.who as Seat, `-${e.damage}`, 'hit', 4);
      // an action frozen by a paralysis: the word over its fighter, the seconds it lasts below (GC-3, GC-5)
      else if (e.type === 'freeze') this.float(e.who as Seat, t.frozen, 'ap', -34, t.secs(Math.round(Number(e.dur) * 10) / 10));
      else if (e.type === 'break') this.float(e.who as Seat, t.breakFloat, 'guardbreak', -34);
      else if (e.type === 'effect') this.float(e.who as Seat, e.action ? this.name(e.action as string) : e.family === 'defensive' ? t.wardOn : t.boostOn, 'ap', -34);
      else if (e.type === 'ko') { const ko = this.q('#ah-ko'); ko.querySelector('b')!.textContent = e.who === 'marek' ? t.victory : t.defeat; ko.querySelector('span')!.textContent = t.isDown(this.names[e.who as Seat]); ko.classList.add('on'); this.el.classList.add('ko'); }
      else if (e.type === 'reset') { this.q('#ah-ko').classList.remove('on'); this.el.classList.remove('ko'); this.q('#ah-dmg').textContent = ''; }
    }
  }

  /** given up on the arena's own page (no game to take it): the defeat on the K.O. screen, until the page's restart */
  gaveUp(name: string): void {
    const ko = this.q('#ah-ko');
    ko.querySelector('b')!.textContent = this.t.defeat; ko.querySelector('span')!.textContent = this.t.isDown(name); ko.classList.add('on'); this.el.classList.add('ko');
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
  private restart(el: Element, cls: string): void { el.classList.remove(cls); void (el as HTMLElement).offsetWidth; el.classList.add(cls); if (cls !== 'full') setTimeout(() => el.classList.remove(cls), 400); else setTimeout(() => el.classList.remove(cls), 700); }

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
