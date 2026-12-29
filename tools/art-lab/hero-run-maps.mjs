// The colour maps of hero-x2-v5 (journal Passe PR14), Ren's run that alternates: its heads are hero-x2-v4's, moved by a few rows, so every frame's entries of
// art-lab/characters/variants/hero.json (the head, the face, the ear, the neck, the irises, the texels put by eye) are taken from the frame its head comes from
// and moved by as much; under a mirrored body, what lies below the head is mirrored with it. The rig says where each head comes from (`HEADS`).
//   node tools/art-lab/hero-run-maps.mjs [--write]
// Prints the fingerprint and the texels of each material beside the source frame's; --write writes art-lab/characters/variants/hero-x2-v5.json (approved: false,
// read by no page of the game until the operator approves the sheet).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import * as RIG from '../../art-lab/characters/rigs/hero-x2-v5.rig.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), ID = RIG.id, BASE = 'hero-x2-v4', OUT = 'art-lab/characters/variants/hero-x2-v5.json';
const read = (f) => fs.readFileSync(path.join(ROOT, f)), json = (f) => JSON.parse(read(f).toString('utf8'));
RIG.frames(null);
const FRAME = /^\w+\/(idle|walk)\.\d+$/;
/** one entry ([x, y, ...] or [x0, y0, x1, y1, ...]) moved with its head */
function moved(e, h) {
  const point = e.length < 4, q = [...e]; q[1] += h.dy; if (!point) q[3] += h.dy;
  if (h.axis !== undefined && q[1] >= h.low) { if (point) q[0] = h.axis - e[0]; else { q[0] = h.axis - e[2]; q[2] = h.axis - e[0]; } }
  return q;
}
/** an object keyed by frame names rewritten for the new sheet; any other value as it is */
function remap(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return o;
  const ks = Object.keys(o); if (!ks.some((k) => FRAME.test(k))) return Object.fromEntries(ks.map((k) => [k, remap(o[k])]));
  const out = {};
  for (const k of ks) if (!RIG.HEADS[k] && !/^(down|up|downSide|upSide)\/walk/.test(k)) out[k] = o[k];
  for (const [k, h] of Object.entries(RIG.HEADS)) { const v = o[h.from]; if (v) out[k] = Array.isArray(v[0]) ? v.map((e) => moved(e, h)) : v.length ? moved(v, h) : v; }
  return out;
}
const his = json('art-lab/characters/variants/hero.json'), sheet = remap(his.sheets[BASE]); delete sheet.fingerprint;
const s = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const { decodePng } = await s.ssrLoadModule('/src/characters/BakedDecode.ts'), { namedFrames } = await s.ssrLoadModule('/src/characters/FighterSkins.ts'), { sheetMaterials, lookFingerprint } = await s.ssrLoadModule('/src/characters/HeroLook.ts');
  const maps = async (id, sh) => { const { fw, fh, frames } = namedFrames(await decodePng(new Uint8Array(read(`art-lab/characters/exports/${id}.png`))), json(`art-lab/characters/exports/${id}.json`), false), m = sheetMaterials(frames, fw, fh, sh); return { all: m, by: Object.fromEntries(frames.map((f, i) => [f.name, m[i]])) }; };
  const count = (m) => { const n = new Array(11).fill(0); for (const v of m) n[v]++; return n.slice(1).join(' '); };
  const own = await maps(ID, sheet), old = await maps(BASE, his.sheets[BASE]); sheet.fingerprint = lookFingerprint(own.all);
  console.log(`${ID}: ${own.all.length} frames, fingerprint ${sheet.fingerprint}`);
  for (const [k, h] of Object.entries(RIG.HEADS)) console.log(k.padEnd(16), count(own.by[k]).padEnd(44), h.from.padEnd(16), count(old.by[h.from]));
} finally { await s.close(); }
if (process.argv.includes('--write')) {
  const doc = { $comment: `Ren's colour maps on ${ID} (journal Passe PR14), written by tools/art-lab/hero-run-maps.mjs from hero.json's entries of ${BASE}; the ramps, the look and the ranges stay hero.json's. heads: the frame of ${BASE} each running head comes from and the rows it moved by. Read by no page of the game while it waits for the operator.`, approved: false, approval: null, heads: RIG.HEADS, sheets: { [ID]: sheet } };
  fs.writeFileSync(path.join(ROOT, OUT), JSON.stringify(doc, null, 1).replace(/\{\s+("from"[^{}]*?)\s+\}/g, (_, l) => `{ ${l.replace(/\s*\n\s*/g, ' ')} }`).replace(/\[\s+(-?\d[^\[\]]*?)\s+\]/g, (_, l) => `[${l.replace(/\s+/g, '')}]`) + '\n'); console.log(`written ${OUT}`);
}
