// The tactical mock-up as a page to publish as an artifact (journal Passe TM7; the pattern of tools/arena-scene-page.mjs): a production build of combat-tactique.html alone, with relative paths,
// into <outDir>, and <outDir>/page.html the page itself without its document skeleton. Kept of the sound: what this page plays (the duel's and the three on three's pieces, the duel's sounds), in the
// game's first format (Opus in WebM: a browser that does not read it plays without sound).
//   node tools/combat-tactique/publish-page.mjs <outDir>
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';

const [out] = process.argv.slice(2); if (!out) throw new Error('usage: node tools/combat-tactique/publish-page.mjs <outDir>');
const root = path.resolve(import.meta.dirname, '../..');
// the glob of the game's sounds narrowed to this page's own, in this build only (src/ is not touched)
const GLOB = "import.meta.glob('./baked/*.{webm,m4a}', { query: '?url', import: 'default' })";
const sounds = { name: 'mockup-sounds', enforce: 'pre', transform(code, id) { if (!/src\/audio\/baked\.ts$/.test(id.replaceAll('\\', '/'))) return null; if (!code.includes(GLOB)) throw new Error('src/audio/baked.ts: its glob has changed'); return code.replace(GLOB, "Object.fromEntries(Object.entries(import.meta.glob('./baked/{duel,rival,sfx,victoire,defaite}*.webm', { query: '?url', import: 'default', eager: true })).map(([k, v]) => [k, () => Promise.resolve(v)]))"); } };
await build({ root, plugins: [sounds], base: './', logLevel: 'warn', publicDir: false, build: { outDir: path.resolve(out), emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 2000, rollupOptions: { input: path.join(root, 'combat-tactique.html'), output: { entryFileNames: 'assets/page.js', chunkFileNames: 'assets/[hash:6].js', assetFileNames: 'assets/[hash:6][extname]' } } } });
const html = fs.readFileSync(path.join(out, 'combat-tactique.html'), 'utf8'), src = html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/)?.[1], style = html.match(/<style>([^<]*)<\/style>/)?.[1];
if (!src || !style) throw new Error('combat-tactique.html: module script or style not found');
const dir = path.join(out, 'assets');
fs.writeFileSync(path.join(out, 'page.html'), `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Combat tactique : la maquette</title>
<meta name="claude:search" content="Maquette jouable d’un combat tactique en pixel art, dans une arène la nuit. Un duel et un 3 contre 3 où le temps s’arrête à chaque choix : une ligne de temps commune montre quand chaque coup tombera. Se joue au clavier, à la souris ou à la manette.">
<meta name="viewport" content="width=device-width, initial-scale=1"><style>:root{color-scheme:dark}${style}</style></head><body>
<canvas id="view"></canvas>
<script type="module" src="${src.replace(/^\.\//, '')}"></script>
</body></html>
`);
const files = fs.readdirSync(dir).map((f) => ({ f, n: fs.statSync(path.join(dir, f)).size })).sort((a, b) => b.n - a.n);
console.log(`${files.length} files in assets/, ${(files.reduce((u, x) => u + x.n, 0) / 1048576).toFixed(1)} MiB; the largest: ${files.slice(0, 8).map((x) => `${x.f} ${(x.n / 1024).toFixed(0)} K`).join(', ')}`);
