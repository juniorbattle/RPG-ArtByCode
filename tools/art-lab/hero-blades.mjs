// The weapon Ren wears in his duels (journal Passe PR12, src/characters/HeroBlades.ts, art-lab/characters/variants/blades.json): review pages and the masks' fingerprint.
//   node tools/art-lab/hero-blades.mjs <outDir> [--sheet=hero-x3-combat] [--weapons=a,b] [--only=<frame,...>] [--scale=2] [--per=5] [--look=skin,hair,cloak,eyes] [--close] [--bg=404858]
//   node tools/art-lab/hero-blades.mjs --fingerprints
// Pages of frames, one row a pose: the sheet as it is, what is taken out of it (the old blade in magenta, the guard's and the pommel's metal in cyan), then each weapon. `--close` crops the
// weapon's own surroundings; `--look` paints Ren's colours first, as the game does. `--fingerprints` writes the masks' hash of each sheet into the file (it is pinned with the operator's approval).
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { encodePng } from './png.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..'), FILE = path.join(ROOT, 'art-lab/characters/variants/blades.json');
const args = process.argv.slice(2), outDir = args.find((a) => !a.startsWith('--')), opt = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3), flag = (n) => args.includes(`--${n}`);
if (!outDir && !flag('fingerprints')) throw new Error('usage: node tools/art-lab/hero-blades.mjs <outDir> [--weapons=a,b] [--only=<frame,...>] [--scale=2] [--per=5] [--look=skin,hair,cloak,eyes] [--close] | --fingerprints');
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const mod = (f) => server.ssrLoadModule(f);
  const { decodePng } = await mod('/src/characters/BakedDecode.ts'), { namedFrames } = await mod('/src/characters/FighterSkins.ts'), { sheetMaterials, recolorLook } = await mod('/src/characters/HeroLook.ts');
  const { bladeMask, bladeFrame, bladesFingerprint, fitBlade } = await mod('/src/characters/HeroBlades.ts');
  let text = fs.readFileSync(FILE, 'utf8');
  const file = JSON.parse(text);
  for (const id of opt('sheet') ? [opt('sheet')] : Object.keys(file.sheets)) {
    const s = file.sheets[id], read = (e) => fs.readFileSync(path.join(ROOT, `art-lab/characters/exports/${id}.${e}`));
    const { fw, fh, frames } = namedFrames(await decodePng(new Uint8Array(read('png'))), JSON.parse(read('json').toString('utf8')), true);
    const masks = frames.map((f) => (s.frames[f.name] ? bladeMask(f.rgba, fw, fh, s.frames[f.name], s) : null)), fp = bladesFingerprint(masks);
    if (flag('fingerprints')) {
      const nl = text.includes('\r\n') ? '\r\n' : '\n', had = s.fingerprint;
      text = had ? text.replace(`"fingerprint": "${had}"`, `"fingerprint": "${fp}"`) : text.replace(new RegExp(`("${id}": \\{\\r?\\n)`), `$1      "fingerprint": "${fp}",${nl}`);
      console.log(`${id}: ${had ?? 'none'} -> ${fp}`);
      continue;
    }
    fs.mkdirSync(outDir, { recursive: true });
    const lookArg = opt('look')?.split(','), hero = JSON.parse(fs.readFileSync(path.join(ROOT, 'art-lab/characters/variants/hero.json'), 'utf8'));
    const look = lookArg ? { skin: lookArg[0] || undefined, hair: lookArg[1] || undefined, cloak: lookArg[2] || undefined, eyes: lookArg[3] || undefined } : null, maps = look ? sheetMaterials(frames, fw, fh, hero.sheets[id] ?? JSON.parse(fs.readFileSync(path.join(ROOT, 'art-lab/characters/variants/hero-f.json'), 'utf8')).sheets[id]) : null;
    const weapons = opt('weapons')?.split(',') ?? Object.keys(file.weapons), only = opt('only')?.split(','), scale = Number(opt('scale') ?? 2), per = Number(opt('per') ?? 5), bg = parseInt(opt('bg') ?? '404858', 16);
    const list = frames.map((f, n) => ({ f, n })).filter(({ f }) => s.frames[f.name] && (!only || only.includes(f.name))), gap = 4;
    for (let p = 0; p * per < list.length; p++) {
      const part = list.slice(p * per, (p + 1) * per), rows = part.map(({ f, n }) => {
        const base = maps ? recolorLook(f.rgba, maps[n], hero, look) : f.rgba, m = masks[n], F = s.frames[f.name], seen = Uint8Array.from(f.rgba);
        for (let j = 0; j < fw * fh; j++) if (m.old[j] || m.metal[j]) seen.set(m.old[j] ? [255, 0, 220, 255] : [0, 230, 255, 255], j * 4);
        const cells = [base, seen, ...weapons.map((w) => bladeFrame(base, fw, fh, F, m, file.weapons[w], s))];
        if (flag('fits')) console.log(f.name.padEnd(14), weapons.map((w) => { const q = fitBlade(F, file.weapons[w], s, fw); return `${w.split('-')[0]} ${((q.turn * 180) / Math.PI).toFixed(1)}/${q.scale}`; }).join('  '));
        const L = F.line, g = F.guard, xs = [...L, ...g].filter((_, i) => i % 2 === 0), ys = [...L, ...g].filter((_, i) => i % 2);
        let box = [0, 100, fw - 1, s.foot + 2];
        if (flag('close')) box = [Math.max(0, Math.min(...xs) - 9), Math.max(0, Math.min(...ys) - 9), Math.min(fw - 1, Math.max(...xs) + 9), Math.min(s.foot + 2, Math.max(...ys) + 9)];
        else { let a = fw, b = fh, c = 0, d = 0; for (const q of cells) for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) if (q[(y * fw + x) * 4 + 3] >= 128) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } box = [a - 2, b - 2, c + 2, d + 2]; }
        return { cells, box };
      });
      const cw = Math.max(...rows.map((r) => (r.box[2] - r.box[0] + 1) * scale)), hs = rows.map((r) => (r.box[3] - r.box[1] + 1) * scale), cols = rows[0].cells.length;
      const W = gap + cols * (cw + gap), H = gap + hs.reduce((q, h) => q + h + gap, 0), px = Buffer.alloc(W * H * 4);
      for (let i = 0; i < W * H; i++) px.set([20, 22, 28, 255], i * 4);
      let oy = gap;
      rows.forEach((r, k) => {
        r.cells.forEach((c, n) => { const ox = gap + n * (cw + gap); for (let y = r.box[1]; y <= r.box[3]; y++) for (let x = r.box[0]; x <= r.box[2]; x++) { const i = (y * fw + x) * 4, on = x >= 0 && y >= 0 && x < fw && y < fh && c[i + 3] >= 128, col = on ? [c[i], c[i + 1], c[i + 2]] : y > s.foot || x < 1 || x > fw - 2 ? [30, 32, 30] : [bg >> 16, (bg >> 8) & 255, bg & 255]; for (let v = 0; v < scale; v++) for (let u = 0; u < scale; u++) px.set([...col, 255], ((oy + (y - r.box[1]) * scale + v) * W + ox + (x - r.box[0]) * scale + u) * 4); } });
        oy += hs[k] + gap;
      });
      const name = `${id}-blades-${String(p + 1).padStart(2, '0')}.png`;
      fs.writeFileSync(path.join(outDir, name), encodePng(W, H, px));
      console.log(`${name}: ${part.map(({ f }) => f.name).join(' ')} | ${weapons.join(' ')} | ${W} x ${H}`);
    }
  }
  if (flag('fingerprints')) fs.writeFileSync(FILE, text);
} finally { await server.close(); }
