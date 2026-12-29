import { ArenaApp } from '../arena/ArenaApp';
import { TEXTS_EN } from '../arena/ArenaHud';
import { DYN_TEXTS_EN, DYN_TEXTS_FR_GAME } from '../arena/DynamicHud';
import { challengeSheetFor, dynSheetData, dynSheetView, matchSheetFor, sheetData } from '../combat/match';
import { autoOutcome, leftOutcome } from '../combat/autoMatch';
import { AUTO_TEXTS_EN, AUTO_TEXTS_FR } from '../arena/AutoHud';
import { isV2 } from '../simulation/v2';
import { duelStats } from '../simulation/preview';
import { VIGOUR_HP } from '../combat/stats';
import { dynamicRules } from '../tournament/pool';
import { stageName } from '../tournament/v2calendar';
import { GENERICS } from '../narrative/generics';
import { PEOPLE } from '../narrative/people';
import { NPC_FIGHTERS } from '../narrative/npcFighters';
import { masterOf, championHead, championTitle } from '../narrative/champions';
import { boutPiece } from '../audio/plan';
import { PLAYER_ID, RIVALS } from '../narrative/roster';
import { icon, type IconName } from './design/icons';
import { ACTION_NAMES_EN } from '../narrative/texts';

/** a panel of the arena that comes up by itself (the gate, a result): a press under way never answers it (journal Passe MA1) */
const ready = (o: { root: HTMLElement; done: Promise<string> }): Promise<string> => { breathe(o.root); return o.done; };
/** a result shows its two fighters face to face, as the pause does (journal Passe HD2): the faces the duel's cards hold, the one beaten dimmed; nothing when the HUD is off */
function faceOff<O extends { root: HTMLElement }>(o: O, ren: string, foe: string, won: boolean): O {
  const faces = [['ren', ren, won], ['marek', foe, !won]] as const, row = document.createElement('div');
  row.className = 'pm-faceoff'; row.setAttribute('aria-hidden', 'true');
  for (const [who, name, up] of faces) {
    const src = document.querySelector<HTMLCanvasElement>(`#ah-${who} .ah-port`);
    if (!src) return o;
    const f = document.createElement('span'), medal = document.createElement('i'), cv = document.createElement('canvas'), label = document.createElement('small');
    f.className = `pm-vf${up ? ' won' : ' lost'}`; label.textContent = name;
    cv.width = src.width; cv.height = src.height; cv.style.width = cv.style.height = `${src.width * (src.width > 24 ? 2 : 3)}px`;
    const x = cv.getContext('2d')!; x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0);
    medal.appendChild(cv); f.append(medal, label); row.appendChild(f);
  }
  o.root.querySelector('.pm-body')?.prepend(row);
  return o;
}
/** a result page says what happened in a few figures and one piece of advice (journal Passe HD3: the operator, « les textes de résumés sont beaucoup trop long »); the whole text
 *  stands folded under them, shown and folded again by « Details » (C, the pad's Y) */
function withDetails<O extends { root: HTMLElement }>(o: O): O {
  const more = o.root.querySelector<HTMLElement>('.pm-more'), foot = o.root.querySelector<HTMLElement>('.pm-foot');
  if (!more || !foot) return o;
  const b = footBtn('C', tx('ui.result.details'), () => {
    more.hidden = !more.hidden;
    // the button's own words (a pad's cap holds spans of its own)
    b.querySelector(':scope > span')!.textContent = tx(more.hidden ? 'ui.result.details' : 'ui.result.brief');
    const zone = o.root.querySelector<HTMLElement>('.pm-body')!;
    zone.scrollTop = more.hidden ? 0 : more.offsetTop - zone.offsetTop;
    zone.dispatchEvent(new Event('scroll'));
  });
  b.dataset.id = 'details';
  // the page's own button stays the first of the foot; before a way out, the style draws « Details » first
  foot.appendChild(b);
  o.root.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'c' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); b.click(); } });
  return o;
}
/** Master Corvin's one piece of advice (the note's numbers are in the details and in his notebook) */
const adviceHtml = (note: ReturnType<typeof boutNote>, as?: string): string => `<p class="pm-sub pm-lab">${esc(tx('ui.result.advice'))}</p><p class="pm-advice">${esc(cap(adviceText(note.advice, note.foe, as)))}</p>`;
const chip = (sign: IconName, tone: 'good' | 'bad' | '', text: string): string => `<span class="pm-chip ${tone}">${icon(sign)}${esc(text)}</span>`;
const signed = (n: number): string => (n > 0 ? `+${n}` : `−${-n}`);
/** the actions' names in the page's language (journal Passe RG4: the English through the table's `word`) */
const actionNames = (): Record<string, string> => Object.fromEntries(Object.entries(ACTION_NAMES_EN).map(([k, v]) => [k, word(v)]));
import { cap, lang, num, said, tx, word, type TextRef } from '../narrative/text';
import { arenaQuery, lookOf, standings, type GameState } from '../simulation';
import { go, installGameApi, type Boot } from './play';
import { portraitUrl, preloadPortraits } from './portraits';
import { writeSave } from './save';
import { esc, footBtn, overlay } from './style';
import { markTold } from './news';
import { breathe } from '../input/press';
import type { DuelOutcome } from '../tournament/pool';
import { standingsHtml } from './board';
import { fontsReady, installDesign } from './design/system';
import { progressOn } from './loading';
import { DuelCoach } from './duelTutorial';
import { AUTO_RULES } from '../combat/auto';
import { titleOf } from '../narrative/people';
import { TRAIN_FOE, pickTrainingSeed, trainingFighters, trainingState } from './trainingBout';
import { boutNote } from '../combat/autoNotes';
import { adviceText, fighterName, noteLines } from './notebook';
import { boutPurse, matchId, rankOf } from '../tournament/pool';
import { REHEARSAL, reviewOf } from '../simulation/v2prep';
import { pendingOffer } from '../simulation/v2cards';
import { mountCards } from './cardsPage';

/** The official bout (journal Passe L3; choice G1: the arena as it is, played from a match sheet): the day's opponent in Marek's seat, the
 *  player's name and preparation in Ren's, the English HUD (choice K1). A scouting report before the first blow; once the KO has had its
 *  moment, the result goes to the simulation (`fight`), the game is saved and the player returns to the city, at the end of day (G2).
 *  A game under the rules of the « tour par tour dynamique » (`flags.combat`, journal Passe C2) fights its bout in DynamicSim with its HUD,
 *  the discreet assistance for every bout and the scouting report at the preparation screen (CB-7). A version 2 game's bout or challenge is the duel played by
 *  the computer (lot 2 of briefs/combat-auto.md, journal Passe LC3): decided here from the game's state (src/combat/autoMatch.ts), the arena plays its script, ×2 and
 *  « Skip » at hand, and the game takes the result the duel gave. */

export async function startPlayArena(b: Boot, st0: GameState): Promise<void> {
  let st = st0;
  // a rehearsed bout watched again (lot 3 of « La Brute », src/simulation/v2prep.ts): nothing of the game changes
  const review = b.params.get('review');
  if ((review === 'win' || review === 'loss') && isV2(st)) { await startReview(b, st, review); return; }
  // the training bout against Master Corvin (the operator's request of 2026-11-29, journal Passe EN1): nothing of the game changes but its mark
  if (b.params.get('train') === '1' && isV2(st)) { await startTraining(b, st); return; }
  // the version 2: a challenge in town is fought on the same sand (lot V4), from its own sheet
  const challenge = b.params.get('challenge') === '1' && isV2(st) ? challengeSheetFor(st) : null;
  const sheet = challenge ?? matchSheetFor(st), m = challenge ? undefined : st.tournament.matches.find((x) => x.day === st.day && (x.a === 'player' || x.b === 'player'));
  installGameApi(() => st, (s) => { st = s; }, (prev, next) => lookOf(prev) !== lookOf(next));
  // the interface's tone: the slot's day state, as the arena's (the afternoon's bout at midday)
  installDesign(lookOf(st));
  if (!sheet || (!challenge && (st.slot !== 'afternoon' || m?.winner))) {
    b.loading.remove();
    (window as any).__ready = true;
    const none = overlay(`<h2 class="pm-h">${tx('ui.arena.title')}</h2><p>${!sheet ? tx('ui.arena.noBout') : m?.winner ? tx('ui.arena.fought') : tx('ui.arena.afternoon')}</p>`, [{ id: 'back', label: tx('ui.arena.back'), primary: true }]);
    breathe(none.root);
    await none.done;
    go(b.params);
    return;
  }
  // a generic fighter of the version 2 (lot L2b): its name and epithet from its own table, the arena's generated fighter in its seat until its sheets
  // a townsperson's fight (journal Passe PN1: a thief caught, a passer-by's piece demanded): their champion when they are no fighter (« Mara's champion », « Representing Mara »,
  // journal Passe CH-PNJ), else their name and what they are
  const fid = sheet.sides[1].fighters[0].id, opp = RIVALS[fid] ?? (GENERICS[fid] ? { id: fid, name: GENERICS[fid].name, epithet: GENERICS[fid].epithet } : masterOf(fid) ? { id: fid, name: championHead(fid), epithet: championTitle(fid) } : { id: fid, name: PEOPLE[fid]?.name ?? NPC_FIGHTERS[fid]?.name ?? fid, epithet: PEOPLE[fid]?.title ?? '' });
  const reprisal = !!challenge && !!st.v2?.challenge?.reprisal, townKind = challenge ? st.v2?.challenge?.kind : undefined;
  // the champion's master (journal Passe CH-PNJ, the operator's « PNJ en bordure + portraits »): the keeper or the passer-by the fighter stands for, at the edge of the lists in their town sheet,
  // their face and « Representing … » on the fighter's card and on the gate; the town's approved portraits, no image of ours
  let master: { who: string; title: string; face: string | null } | undefined;
  if (challenge && masterOf(fid) && isV2(st)) { await preloadPortraits({ ...(await import('../characters/PlazaCast')).plazaFaces(), player: (await import('../characters/HeroLookCast')).heroPortrait() }); master = { who: fid, title: championTitle(fid), face: portraitUrl(fid) }; }
  // the slot's day state (the afternoon's bout at midday, journal Passe AD1)
  const q = new URLSearchParams(arenaQuery(st));
  for (const k of ['fps', 'freeze', 'painters', 'hud', 'gpuprof', 'input', 'fx']) if (b.params.has(k)) q.set(k, b.params.get(k)!);
  const dyn = dynamicRules(st), v2 = isV2(st), view = dyn ? dynSheetView(sheet, opp.name, opp.id) : { assist: sheet.assist, intel: sheet.intel };
  // the version 2: the duel played by the computer, decided from the state now (the same duel the match sheet prepared), its script for the arena
  const ao = v2 ? autoOutcome(st, challenge ? 'challenge' : 'bout', { log: true, hand: true }) : null;
  if (dyn && b.params.has('dyn')) q.set('dyn', b.params.get('dyn')!);
  const texts = { ...(v2 ? (lang() === 'fr' ? AUTO_TEXTS_FR : AUTO_TEXTS_EN) : dyn ? (lang() === 'fr' ? DYN_TEXTS_FR_GAME : DYN_TEXTS_EN) : TEXTS_EN), subtitle: challenge ? tx(reprisal ? 'v2.challenge.reprisal' : townKind === 'caught' ? 'v2.caught.title' : townKind === 'seize' ? 'v2.seize.title' : townKind === 'encounter' ? 'v2.encounter.fightTitle' : 'v2.challenge.title') : v2 && m ? stageName(m) : tx('ui.arena.subtitle', { round: sheet.round }), subMarek: opp.epithet };
  const app = new ArenaApp({
    canvas: b.canvas, params: q,
    onProgress: progressOn(b.label, b.bar),
    match: ao
      // a challenge or a reprisal in town (lot L2b, EV-5 « L’arène aux gradins vides »): the stands empty, no crowd, the lists' piece of the band
      // the duel's seed goes with its script: the manual mode's presses replay the duel with it (journal Passe CM2: until then a game's arena had none, `press` always refused and the hand
      // only worked on the arena's own page)
      ? { rules: 'auto', auto: { result: ao.duel, ren: ao.bout.ren, foe: ao.bout.foe, names: { ren: st.player.name, marek: opp.name }, seed: ao.bout.seed }, foe: opp.id, assist: 'subtle', texts, piece: challenge ? 'lices' : boutPiece(m?.stage), ...(challenge ? { empty: true } : {}), ...(master ? { master } : {}), onOver: (r) => void finish(r),
        // given up from the pause (journal Passe MA1): the defeat of a bout left (CM-13), whole, without a note of Master Corvin
        onGiveUp: () => void settle(leftOutcome(ao)) }
      : dyn
      ? { data: dynSheetData(sheet, actionNames()), rules: 'dynamic', foe: opp.id, assist: view.assist, texts, onOver: (r) => void finish(r) }
      : { data: sheetData(sheet, actionNames()), foe: opp.id, assist: sheet.assist, texts, onOver: (r) => void finish(r) },
  });
  (window as any).__arena = app;
  await app.init();
  b.loading.style.opacity = '0';
  setTimeout(() => b.loading.remove(), 900);
  (window as any).__stats = () => app.snapshot();
  // the bout waits for the player: the simulation holds (no pause screen) until « Fight »
  app.paused = true; app.moment = true;
  app.start();
  await fontsReady();
  let n = 0;
  const wait = () => { if (++n > 3) (window as any).__ready = true; else requestAnimationFrame(wait); };
  wait();
  const report = view.intel.length ? `<p class="pm-sub">${tx('ui.arena.report')}</p>${view.intel.map((x) => `<p>${esc(x)}</p>`).join('')}` : `<p class="pm-sub">${tx('ui.arena.noReport')}</p>`;
  const mods = sheet.sides[0].fighters[0].mods, prep = [mods.hp !== undefined && mods.hp < 1 ? tx('ui.arena.wounded', { pct: Math.round(mods.hp * 100) }) : '', mods.damage && mods.damage > 1 ? tx('ui.arena.damage', { pct: Math.round((mods.damage - 1) * 100), why: `${st.player.items.length ? tx('ui.arena.blade') : ''}${st.player.items.length && st.player.training ? ', ' : ''}${st.player.training ? tx('ui.arena.training') : ''}` }) : ''].filter(Boolean);
  // one preparation screen (journal Passe UM4): the version 2's is its match sheet in the town, here its stage and the name; today's game keeps its report
  // here, in the band at the foot of the screen, the fighters in view; the command bar says the keys
  const gate = `<p class="pm-sub">${challenge ? tx(reprisal ? 'v2.challenge.reprisal' : townKind === 'caught' ? 'v2.caught.title' : townKind === 'seize' ? 'v2.seize.title' : townKind === 'encounter' ? 'v2.encounter.fightTitle' : 'v2.challenge.title') : v2 && m ? tx('v2.arena.round', { stage: stageName(m), day: sheet.day }) : tx('ui.arena.round', { round: sheet.round, day: sheet.day })}</p><h2 class="pm-h">${esc(opp.name)}</h2><p class="pm-sub">${master?.face ? `<span class="pm-port pm-rep"><img src="${master.face}" alt="" width="32" height="32"></span>` : ''}${esc(opp.epithet)}</p>`;
  // the version 2's gate says that leaving the bout loses it (CM-13)
  const gateV2 = `${gate}<p class="pm-sub">${tx('v2.arena.leaveLoses')}</p>`;
  await ready(overlay(v2 ? gateV2 : `${gate}${report}${prep.length ? `<p class="pm-sub">${tx('ui.arena.prep')}</p><p>${esc(prep.join(' · '))}</p>` : ''}`, [{ id: 'fight', label: tx('ui.arena.fight'), primary: true }], true));
  app.paused = false; app.moment = false;
  // SY-10 (the operator's « Le résultat de la tactique écrit à l’ouverture », journal Passe SY2) as the operator's CM-13 changed it (« Un combat manuel quitté est perdu », his
  // note « je pense que un combat quitte doit etre perdu qu'importe le mode », journal Passe CM2): the fight under way, a duel the page leaves before its end is LOST, in both
  // modes (applied at the next page, src/ui/play.ts settlePending); the duel's own result replaces it at its end (finish). A defeat by leaving is whole (the opponent
  // untouched, no finisher: it never wounds)
  if (ao && st.v2) {
    st.v2.$pending = { kind: challenge ? 'challenge' : 'bout', outcome: leftOutcome(ao) };
    writeSave(st);
  }
  // the first duel's tutorial (TU-11), written for the duel played by the computer (lot 3, journal Passe LC5; the three-button duel's of journal Passe TU4 went
  // with lot 2): the replay holds the first time each thing comes up in the script, a lesson read at the foot of the screen, its numbers this bout's
  if (ao) {
    const duel = { ren: ao.bout.ren, foe: ao.bout.foe, form: ao.duel.form, names: { ren: st.player.name, marek: opp.name } };
    const coach = new DuelCoach({ hold: (on) => app.holdForLesson(on), data: () => duel }, b.params);
    (window as any).__coach = coach;
    app.onDuelEvents = (evs, t) => coach.onEvents(evs, t);
    coach.begin();
  }

  async function finish(r: { winner: 'ren' | 'marek'; hp: Record<string, number>; maxHp: Record<string, number>; finisher: string | null }): Promise<void> {
    // Master Corvin's note (lot 3 of « La Brute »): read from the duel the arena played (the presses of the hand in it), handed in with the result
    const note = ao && !reprisal ? boutNote(app.auto?.result ?? ao.duel, ao.bout.ren, ao.bout.foe, { day: st.day, foe: ao.bout.foeId, kind: challenge ? 'challenge' : 'bout' }) : undefined;
    await settle({ winner: r.winner === 'ren' ? 'player' : 'opponent', playerHp: r.hp.ren, playerMaxHp: r.maxHp.ren, opponentHp: r.hp.marek, opponentMaxHp: r.maxHp.marek, finisher: r.finisher, ...(note ? { note } : {}) }, note);
  }

  /** the result handed to the game, saved, and said */
  async function settle(outcome: DuelOutcome, note?: ReturnType<typeof boutNote>): Promise<void> {
    (window as any).__outcome = outcome;
    if (st.v2) delete st.v2.$pending;
    const before = { rep: st.player.reputation, fame: Number(st.flags['pulse:playerFame'] ?? 0) };
    const res = (window as any).__game.act(challenge ? { type: 'challengeResult', outcome } : { type: 'fight', outcome });
    if (!res.ok) { console.error(res.reason); return; }
    writeSave(st);
    type Said = { visible: boolean; text: string; kind: string; id: string; cause?: string; $t?: TextRef };
    const won = outcome.winner === 'player', events = (res.events as Said[]).filter((e) => e.visible && e.id !== 'cards:offered' && (e.kind === 'match' || e.kind === 'consequence' || (!!challenge && e.kind === 'action')));
    const line = (e: Said): string => `<p>${esc(said(e.text, e.$t))}</p>`, lines = events.map(line).join('');
    // the operator's DB11-5 « Le dire partout » (journal Passe DB13): a version 2 bout won says the vigour it gives and the health of the next bout; a challenge won
    // says it gives none (GP-14 « La vigueur pour les combats du tournoi seulement (décision A3 : précise DB7-4) », journal Passe GP2), a reprisal nothing
    const vigour = won && v2 && !challenge ? `<p class="pm-vigour">${esc(tx('v2.result.vigour', { n: VIGOUR_HP, hp: duelStats(st).hp ?? 0, k: num(AUTO_RULES.hpScale) }))}</p>`
      : won && v2 && !reprisal ? `<p class="pm-vigour">${esc(tx('v2.result.noVigour'))}</p>` : '';
    const corvin = note ? `<p class="pm-sub">${tx('note.title')}</p>${noteLines(note).slice(1).map((l) => `<p>${esc(l)}</p>`).join('')}` : '';
    // the winner's card (the operator's CL-2, journal Passe CV1; src/simulation/v2cards.ts): after a bout of the tournament won (and a challenge won in town, CV-3), the cards the game drew sit in a row on this page, the
    // player takes one (Enter, a click, its number); « Decide later » leaves them waiting in the list
    const offered = (res.events as Array<{ id: string }>).some((e) => e.id === 'cards:offered'), offer = won && v2 && offered ? pendingOffer(st) : null;
    // the whole text, as the page said it before; today's game shows it at once, a version 2 game folds it under its summary
    const full = `${lines}${offer && !v2 ? '<div class="pm-cards-slot"></div>' : ''}${vigour}${corvin}${challenge ? '' : `<p class="pm-sub">${tx('ui.pool')}</p>${standingsHtml(st, standings(st))}`}`;
    const big = `<p class="pm-big ${won ? 'won' : 'lost'}">${won ? tx('ui.arena.victory') : tx('ui.arena.defeat')}</p>`;
    let html = big + full;
    if (v2) {
      const matchOf = (e: Said) => st.tournament.matches.find((x) => `match:${matchId(x)}` === e.cause);
      const mine = events.find((e) => e.id === 'player-won' || e.id === 'player-lost'), bout = mine && matchOf(mine);
      const chips: string[] = [];
      if (!challenge) {
        // the purse the bout pays (what else moved the coins in the same moment is told as news)
        const rep = st.player.reputation - before.rep, coins = bout ? boutPurse(st, bout, won) : 0, fame = Number(st.flags['pulse:playerFame'] ?? 0) - before.fame;
        if (rep) chips.push(chip('laurel', rep > 0 ? 'good' : 'bad', tx('ui.result.rep', { n: signed(rep) })));
        if (coins) chips.push(chip('coin', coins > 0 ? 'good' : 'bad', tx('ui.result.coins', { n: signed(coins) })));
        if (fame) chips.push(chip('star', 'good', tx('ui.result.fame', { n: signed(fame) })));
        if (won) chips.push(chip('heart', 'good', tx('ui.result.vigour', { n: VIGOUR_HP, hp: duelStats(st).hp ?? 0 })));
        if (bout && !bout.stage) chips.push(chip('trophy', '', tx('ui.result.rank', { r: rankOf(st, PLAYER_ID), n: standings(st).length })));
      } else if (won && !reprisal) chips.push(chip('heart', '', tx('ui.result.noHp')));
      // what is not a figure and not another fighter's bout stays said: a challenge's lines, an advance given back, a tampering found
      const kept = events.filter((e) => !['player-won', 'player-lost', 'result', 'upset', 'flair'].includes(e.id));
      const others = events.filter((e) => e.id === 'result' || e.id === 'upset').flatMap((e) => {
        const x = matchOf(e);
        if (!x?.winner) return [];
        const w = RIVALS[x.winner].name, l = RIVALS[x.winner === x.a ? x.b : x.a].name;
        return [`<li>${esc(tx('ui.result.beat', { winner: w, loser: l })).replace(esc(w), `<b>${esc(w)}</b>`)}</li>`];
      });
      // the card back in town does not tell this bout again (src/ui/news.ts)
      if (mine?.cause) markTold(mine.cause);
      html = `${big}${bout?.close ? `<p class="pm-sub pm-center">${esc(tx('ui.result.close'))}</p>` : ''}${chips.length ? `<div class="pm-chips">${chips.join('')}</div>` : ''}${kept.map(line).join('')}${offer ? '<div class="pm-cards-slot"></div>' : ''}${others.length && !offer ? `<p class="pm-sub pm-lab">${esc(tx('ui.result.others'))}</p><ul class="pm-bouts">${others.join('')}</ul>` : ''}${note ? adviceHtml(note) : ''}<div class="pm-more" hidden>${full}</div>`;
    }
    if (offer) {
      const o = withDetails(faceOff(overlay(html, [{ id: 'later', label: tx('ui.card.later') }]), st.player.name, opp.name, won)), foot = o.root.querySelector<HTMLElement>('.pm-foot')!;
      breathe(o.root);
      mountCards({ slot: o.root.querySelector<HTMLElement>('.pm-cards-slot')!, foot, keep: foot.querySelector<HTMLElement>('[data-id=details]'), later: foot.querySelector<HTMLButtonElement>('[data-id=later]')!, state: () => st, act: (a) => (window as any).__game.act(a), backLabel: tx('ui.arena.back') });
      await o.done;
    } else await ready(withDetails(faceOff(overlay(html, [{ id: 'back', label: tx('ui.arena.back'), primary: true }]), st.player.name, opp.name, won)));
    go(b.params);
  }
}

/** The training bout (the operator's request of 2026-11-29 and his sheet EN-1 to EN-9, journal Passe EN1; src/ui/trainingBout.ts): one bout against Master Corvin on the lists' empty stands,
 *  played by the player's hand with nothing at stake (the operator's AU-2 « A · Tout à la main, un seul duel », journal Passe RT2), the game's pick of a seed where a hand that presses meets
 *  every lesson, the coach saying them all (EN-9). The game is never touched but for the mark `$trained`, written when the bout ends (EN-3: no action, no event, no card, no purse, nothing
 *  in the tournament, the log or the notebook; the kit the player set on the training's sheet is the tab's session, never the save). The arena plays the state of the game's slot (the
 *  morning's lists on day 1). */
async function startTraining(b: Boot, real: GameState): Promise<void> {
  installGameApi(() => real, () => {}, () => false);
  installDesign(lookOf(real));
  const st = trainingState(real), raw = word(PEOPLE[TRAIN_FOE].name), name = cap(raw), title = titleOf(PEOPLE[TRAIN_FOE], true);
  const { ren, foe } = trainingFighters(st);
  const { seed, reached, result } = pickTrainingSeed(st, ren, foe);
  const q = new URLSearchParams(arenaQuery(real));
  for (const k of ['fps', 'freeze', 'painters', 'hud', 'gpuprof', 'input', 'fx']) if (b.params.has(k)) q.set(k, b.params.get(k)!);
  const own = lang() === 'fr' ? AUTO_TEXTS_FR : AUTO_TEXTS_EN;
  const texts = { ...own, subtitle: tx('train.title'), subMarek: title, giveUpWhat: own.giveUpFree };
  (window as any).__training = { seed, foe: TRAIN_FOE, reached };
  const app = new ArenaApp({
    canvas: b.canvas, params: q, onProgress: progressOn(b.label, b.bar),
    // given up (journal Passe MA1): back to the Cité, nothing written, the training still offered (EN-3: nothing is at stake)
    match: { rules: 'auto', auto: { result, ren, foe, names: { ren: st.player.name, marek: name }, seed }, foe: TRAIN_FOE, assist: 'subtle', texts, piece: 'lices', empty: true, onOver: (r) => void end(r), onGiveUp: () => go(b.params) },
  });
  (window as any).__arena = app;
  await app.init();
  b.loading.style.opacity = '0';
  setTimeout(() => b.loading.remove(), 900);
  (window as any).__stats = () => app.snapshot();
  app.paused = true; app.moment = true;
  app.start();
  await fontsReady();
  let n = 0;
  const wait = () => { if (++n > 3) (window as any).__ready = true; else requestAnimationFrame(wait); };
  wait();
  await ready(overlay(`<p class="pm-sub">${esc(tx('train.title'))}</p><h2 class="pm-h">${esc(name)}</h2><p class="pm-sub">${esc(title)}</p><p class="pm-sub">${esc(tx('train.gate.hand'))}</p>`, [{ id: 'fight', label: tx('ui.arena.fight'), primary: true }], true));
  app.paused = false; app.moment = false;
  // the coach says every lesson, whatever this browser has seen (EN-9)
  const duel = { ren, foe, form: result.form, names: { ren: st.player.name, marek: name } };
  const coach = new DuelCoach({ hold: (on) => app.holdForLesson(on), data: () => duel }, b.params, { always: true, step: 'train.lesson.step' });
  (window as any).__coach = coach;
  app.onDuelEvents = (evs, t) => coach.onEvents(evs, t);
  coach.begin();

  async function end(r: { winner: 'ren' | 'marek' }): Promise<void> {
    // the mark of the training, the one thing it leaves in the game (outside its fingerprint): written when the bout ends, so a bout left or never begun costs nothing
    if (real.v2 && !real.v2.$trained) { real.v2.$trained = true; writeSave(real); }
    const note = boutNote(app.auto?.result ?? result, ren, foe, { day: st.day, foe: TRAIN_FOE, kind: 'rehearsal' });
    (window as any).__trainingOutcome = { winner: r.winner === 'ren' ? 'player' : 'opponent' };
    const lines = noteLines(note, raw).slice(1).map((l) => `<p>${esc(l)}</p>`).join('');
    await ready(withDetails(overlay(`<p class="pm-big ${r.winner === 'ren' ? 'won' : 'lost'}">${tx(r.winner === 'ren' ? 'train.result.won' : 'train.result.lost')}</p><p class="pm-sub">${esc(tx('train.result.nothing', { corvin: name }))}</p>${adviceHtml(note, raw)}<div class="pm-more" hidden><p class="pm-sub">${tx('note.title')}</p>${lines}</div>`,
      [{ id: 'back', label: tx('train.result.back'), primary: true }])));
    go(b.params);
  }
}
/** a rehearsed bout watched again (lot 3 of « La Brute », the proposition's « tu revois deux combats »): the shadow bout as rehearsed (src/simulation/v2prep.ts reviewOf),
 *  played by the arena on the empty stands with « Skip » and ×2 at hand; its end says the result and Master Corvin's reading of it, and the player goes back to the
 *  training ground; nothing of the game changes (no action, no save). The bout is the very one rehearsed (its fighters kept with the rehearsal). */
async function startReview(b: Boot, st: GameState, which: 'win' | 'loss'): Promise<void> {
  installGameApi(() => st, () => {}, () => false);
  installDesign(lookOf(st));
  const rv = reviewOf(st, which), name = rv ? fighterName(rv.foeId) : '';
  if (!rv) {
    b.loading.remove();
    (window as any).__ready = true;
    await ready(overlay(`<h2 class="pm-h">${tx('nb.rehearsal')}</h2><p>${esc(tx('prep.review.none'))}</p>`, [{ id: 'back', label: tx('prep.review.back'), primary: true }]));
    go(b.params);
    return;
  }
  const r0 = rv, opp = RIVALS[rv.foeId], q = new URLSearchParams(arenaQuery(st));
  for (const k of ['fps', 'freeze', 'painters', 'hud', 'gpuprof', 'input', 'fx']) if (b.params.has(k)) q.set(k, b.params.get(k)!);
  const own = lang() === 'fr' ? AUTO_TEXTS_FR : AUTO_TEXTS_EN;
  const texts = { ...own, subtitle: tx('prep.review.title', { name }), subMarek: opp?.epithet ?? '', giveUpWhat: own.giveUpReview };
  (window as any).__review = { which, seed: rv.seed, foe: rv.foeId };
  const app = new ArenaApp({
    canvas: b.canvas, params: q, onProgress: progressOn(b.label, b.bar),
    match: { rules: 'auto', auto: { result: rv.result, ren: rv.ren, foe: rv.foe, names: { ren: st.player.name, marek: name } }, foe: rv.foeId, assist: 'subtle', texts, piece: 'lices', empty: true, onOver: (r) => void end(r), onGiveUp: () => go(b.params) },
  });
  (window as any).__arena = app;
  await app.init();
  b.loading.style.opacity = '0';
  setTimeout(() => b.loading.remove(), 900);
  (window as any).__stats = () => app.snapshot();
  app.paused = true; app.moment = true;
  app.start();
  await fontsReady();
  let n = 0;
  const wait = () => { if (++n > 3) (window as any).__ready = true; else requestAnimationFrame(wait); };
  wait();
  await ready(overlay(`<p class="pm-sub">${esc(tx('prep.review.title', { name }))}</p><h2 class="pm-h">${esc(name)}</h2><p class="pm-sub">${esc(tx('prep.review.note', { n: REHEARSAL.n }))}</p>`, [{ id: 'fight', label: tx('ui.arena.fight'), primary: true }], true));
  app.paused = false; app.moment = false;
  async function end(r: { winner: 'ren' | 'marek' }): Promise<void> {
    const note = boutNote(app.auto?.result ?? r0.result, r0.ren, r0.foe, { day: st.day, foe: r0.foeId, kind: 'rehearsal' });
    (window as any).__reviewOutcome = { winner: r.winner === 'ren' ? 'player' : 'opponent' };
    const lines = noteLines(note).slice(1).map((l) => `<p>${esc(l)}</p>`).join('');
    await ready(withDetails(overlay(`<p class="pm-big ${r.winner === 'ren' ? 'won' : 'lost'}">${tx(r.winner === 'ren' ? 'prep.review.won' : 'prep.review.lost')}</p><p class="pm-sub">${esc(tx('prep.review.note', { n: REHEARSAL.n }))}</p>${adviceHtml(note)}<div class="pm-more" hidden><p class="pm-sub">${tx('note.title')}</p>${lines}</div>`, [{ id: 'back', label: tx('prep.review.back'), primary: true }])));
    go(b.params);
  }
}
