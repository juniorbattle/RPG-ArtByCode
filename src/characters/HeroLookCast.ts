import heroFile from '../../art-lab/characters/variants/hero.json';
import herFile from '../../art-lab/characters/variants/hero-f.json';
import herPng from '../../art-lab/characters/exports/hero-f-x2-v1.png?url';
import herJson from '../../art-lab/characters/exports/hero-f-x2-v1.json';
import { id as herId, status as herStatus, approved as herApproved, runtimeUse as herUse } from '../../art-lab/characters/manifests/hero-f-x2-v1.manifest.json';
import { files as herFiles } from '../../art-lab/characters/provenance/hero-f-x2-v1/PROVENANCE.json';
import { status as herDuelStatus, approved as herDuelApproved, runtimeUse as herDuelUse } from '../../art-lab/characters/manifests/hero-f-x3-combat.manifest.json';
import { frameMaterials, MATERIALS, recolorLook, sheetLook, type HeroLookFile, type HeroMaterial, type LookPart } from './HeroLook';
import { OWN, rampsOf, wornLook, type Appearance, type Silhouette } from './appearance';
import type { NamedFrame } from './FighterSkins';
import type { BakedFrame } from './BakedSprites';
import { castSource, type CastEntry } from './BakedCast';
import { decodePng, sha256, sheetFrames } from './BakedDecode';

/** Ren's look in the game (journal Passe PR3; the rules: HeroLook.ts). Loaded by the version 2's pages only: the squares (PlazaApp), the duel (CombatCast and its
 *  HUD face), the portraits of a version 2 game, and the town page of a version 2 game, which asks for it by `herolook=1` (set by playTown.ts) and imports it on
 *  demand: today's game never reaches this module. In production only an approved file is applied, each sheet's maps at their approved fingerprint; while it
 *  waits for the operator nothing changes. The look worn is the game's own (journal Passe PR7: the page after the name, appearance.ts), the file's where the player chose nothing. DEV only: `herolook=candidate` shows the file's look whatever its approval, `herolook=<skin>.<hair>.<cloak>[.<eyes>]` another
 *  look of its ramps (`-` keeps a material), for the review.
 *
 *  Ren has two silhouettes (journal Passe PR17; the operator's S5 « Une étape avant les couleurs »): the second wears its own sheets, its own colour maps (variants/hero-f.json, under
 *  hero.json's ramps, ranges and eyes) and is offered only once both of its sheets are approved for production; only the sheets worn are fetched. */
const FILE = heroFile as unknown as HeroLookFile;
/** the second silhouette's maps under Ren's ramps, ranges and eyes; its own approval */
const HERS: HeroLookFile = { ...FILE, approved: herFile.approved, approval: herFile.approval, sheets: herFile.sheets as unknown as HeroLookFile['sheets'] };
const fileOf = (sheetId: string): HeroLookFile => (Object.hasOwn(HERS.sheets, sheetId) ? HERS : FILE);
/** Ren's town sheet; his combat sheet is named by CombatCast alone (tests/combat-sheet.test.mjs), which hands its frames to `heroSheetLook` */
export const HERO_TOWN = 'hero-x2-v5';
const HER_TOWN: CastEntry = { manifest: { id: herId, status: herStatus, approved: herApproved, runtimeUse: herUse }, png: herPng, json: herJson, files: herFiles, replaces: ['player'], scale: 0.9 };

/** the silhouettes a player can have: the second only once its town and duel sheets are both approved for production */
export function silhouettes(): Silhouette[] {
  const ok = (m: { status: string; approved: boolean; runtimeUse: string }): boolean => m.approved === true && m.status === 'approved' && m.runtimeUse === 'production';
  return ok(HER_TOWN.manifest) && ok({ status: herDuelStatus, approved: herDuelApproved, runtimeUse: herDuelUse }) ? ['ren', 'adventurer'] : ['ren'];
}
/** the silhouette this page wears: the game's, when its sheets are in production */
export const wornSilhouette = (): Silhouette => (silhouettes().includes(wornLook().silhouette) ? wornLook().silhouette : 'ren');
/** the town sheet of a silhouette */
export const townSheet = (s: Silhouette = wornSilhouette()): string => (s === 'adventurer' ? HER_TOWN.manifest.id : HERO_TOWN);
/** its export (the PNG's address, the frames, the SHA-256 of its provenance pack), or null when it is not in production */
function townSource(s: Silhouette): { png: string; json: unknown; sha256: string } | null {
  if (s === 'ren') return castSource(HERO_TOWN);
  return silhouettes().includes(s) ? { png: HER_TOWN.png, json: HER_TOWN.json, sha256: HER_TOWN.files[`art-lab/characters/exports/${townSheet(s)}.png`] } : null;
}

/** the DEV review's look, or null (production: always null) */
function review(): Partial<Record<LookPart, string>> | null {
  if (!import.meta.env.DEV || typeof location === 'undefined') return null;
  const p = new URLSearchParams(location.search).get('herolook');
  if (!p || p === '1') return null;
  if (p === 'candidate') return { ...FILE.look };
  const [skin, hair, cloak, eyes] = p.split('.').map((s) => (s && s !== '-' ? s : undefined));
  return { skin, hair, cloak, eyes };
}

/** a sheet's frames under Ren's look: a function giving frame n recoloured, or null when the sheet keeps its texels */
export function heroSheetLook(sheetId: string, frames: readonly NamedFrame[], fw: number, fh: number): ((n: number, rgba: Uint8Array) => Uint8Array) | null {
  const look = review(), file = fileOf(sheetId);
  return look ? sheetLook(file, sheetId, frames, fw, fh, 'candidate', look) : sheetLook(file, sheetId, frames, fw, fh, 'approved', rampsOf(wornLook()));
}

/** a few frames of one of Ren's sheets for the page where his colours are chosen (src/ui/lookPage.ts): their maps computed once, then painted under any look */
export function heroPainter(sheetId: string, frames: readonly NamedFrame[], fw: number, fh: number): (look: Appearance) => Uint8Array[] {
  const file = fileOf(sheetId), s = file.sheets[sheetId], maps = s ? frames.map((f) => frameMaterials(f, fw, fh, s)) : [];
  return (look) => frames.map((f, n) => (file.approved && maps[n] ? recolorLook(f.rgba, maps[n], file, rampsOf(look)) : f.rgba));
}

/** four of each material's own texels, dark to light (the approved combat sheet's, at the 28th, 50th, 75th and 95th percentile of its luminance) */
const OWN_TONES: Record<HeroMaterial, readonly string[]> = { skin: ['e28a5a', 'f6ad7a', 'f8ba8f', 'fcc89f'], hair: ['573229', '733e2c', '84482f', '9b5333'], cloak: ['2b304f', '32395d', '434d78', '4c5683'] };
/** the browns his eyes have on the sheets, the shaded one and the lit one */
const OWN_EYES: readonly [string, string] = ['#5f352b', '#9b5333'];
/** a choice's swatch: those four texels as the choice paints them, so that it shows what one sees on him and not the ramp's ends */
export function lookTones(m: LookPart, choice: string): string[] {
  if (m === 'eyes') {
    const [a, b] = (choice === OWN ? OWN_EYES : FILE.eyes?.[choice] ?? OWN_EYES).map((h) => [1, 3, 5].map((o) => parseInt(h.slice(o, o + 2), 16)));
    return [0, 1, 2, 3].map((i) => `rgb(${a.map((v, c) => Math.round(v + ((b[c] - v) * i) / 3)).join()})`);
  }
  const rgba = new Uint8Array(OWN_TONES[m].flatMap((h) => [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16)).concat(255)));
  const out = choice === OWN ? rgba : recolorLook(rgba, new Uint8Array(OWN_TONES[m].length).fill(MATERIALS.indexOf(m) + 1), FILE, { [m]: choice });
  return OWN_TONES[m].map((_, i) => `rgb(${out[i * 4]},${out[i * 4 + 1]},${out[i * 4 + 2]})`);
}

/** the town sheet's frames (BakedDecode's order) named as FighterSkins.namedFrames names them */
const named = (frames: readonly BakedFrame[]): NamedFrame[] => frames.map((f) => ({ name: `${f.dir}/${f.anim}.${f.i}`, rgba: f.rgba }));

/** a town sheet recoloured in place to Ren's look; false when it keeps its texels */
export function toneHeroTown(frames: BakedFrame[], fw: number, fh: number, sheetId: string = townSheet()): boolean {
  const look = heroSheetLook(sheetId, named(frames), fw, fh);
  if (!look) return false;
  frames.forEach((f, n) => { f.rgba = look(n, f.rgba); });
  return true;
}

/** the cast with the worn silhouette's town sheet under Ren's look in the hero's place (the town and the squares of a version 2 game); only that sheet is fetched */
export const heroEntries = (entries: readonly CastEntry[]): CastEntry[] => entries.map((e) => {
  if (e.manifest.id !== HERO_TOWN) return e;
  const id = townSheet();
  return { ...(id === HERO_TOWN ? e : HER_TOWN), tone: (frames: BakedFrame[], fw: number, fh: number) => { toneHeroTown(frames, fw, fh, id); } };
});

/** Ren's portrait source for a version 2 game's pages (portraits.ts: his face in the dialogues and his figure on the gear page, under his look) */
export function heroPortrait(): { id: string; png: string; json: unknown; sha256: string; tone: (frames: BakedFrame[], fw: number, fh: number) => void } {
  const id = townSheet(), src = townSource(wornSilhouette());
  if (!src) throw new Error(`${id}: not in the production cast`);
  return { id, ...src, tone: (frames, fw, fh) => { toneHeroTown(frames, fw, fh, id); } };
}

/** frames of a silhouette's town sheet by name (the pages where it and its colours are chosen), or null when it does not load or does not match its pack */
export async function heroTownFrames(names: readonly string[], silhouette: Silhouette = wornSilhouette()): Promise<{ id: string; fw: number; fh: number; frames: NamedFrame[] } | null> {
  const id = townSheet(silhouette), src = townSource(silhouette);
  if (!src) return null;
  const bytes = new Uint8Array(await (await fetch(src.png)).arrayBuffer()), got = await sha256(bytes);
  if (got !== null && got !== src.sha256) return null;
  const { k, frames } = sheetFrames(id, await decodePng(bytes), src.json), all = named(frames);
  return { id, fw: 32 * k, fh: 48 * k, frames: names.map((n) => all.find((f) => f.name === n)).filter((f): f is NamedFrame => !!f) };
}

/** the worn silhouette's front idle frame under Ren's look (the duel's HUD face), or null */
export function heroFace(frames: readonly BakedFrame[], fw: number, fh: number): Uint8Array | null {
  const all = named(frames), n = all.findIndex((f) => f.name === 'down/idle.0'), look = n < 0 ? null : heroSheetLook(townSheet(), all, fw, fh);
  return look ? look(n, all[n].rgba) : null;
}

/** the town sheet the duel's HUD reads Ren's face from */
export function heroHudSource(): { id: string; png: string; json: unknown; sha256: string; face: typeof heroFace } {
  const id = townSheet(), src = townSource(wornSilhouette());
  if (!src) throw new Error(`${id}: not in the production cast`);
  return { id, ...src, face: heroFace };
}
