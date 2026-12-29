// Ren's second silhouette in the arena (journal Passe PR16): her duel sheet, its colours and the weapon she wears, put in Ren's place IN THE TEST BROWSER'S MEMORY ONLY. The dev server's
// answers for his sheets are replaced on their way to the page; no file of the game changes and no address of the game shows her.
//   node tools/hero-f-duel.mjs shots <outDir> "<name>|<extra query>|<moment or t=seconds>" ...
//   node tools/hero-f-duel.mjs film <out.mp4> "<extra query>" [--cuts=<duel s>:<seconds>,...] [--fps=30] [--rate=5]   (Mbit/s; the arena without its HUD)
//   node tools/hero-f-duel.mjs walk - "<extra query>"      a whole duel stepped to its end: each of her frames the duel shows and when it first does, none a generated one, no error of the page
// `--ren` the same with Ren's own sheets (the comparison); `--size=1280x720`; `herolook=skin.hair.cloak[.eyes]` and `weapon=<piece>` in the query; DEV server (BASE_URL, CHROME_PATH), Chrome muted.
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const puppeteer = createRequire(import.meta.url)('puppeteer-core'), ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, 'art-lab/characters', p)), json = (p) => JSON.parse(read(p).toString('utf8'));
export const WEARS = { 'hero-x3-combat': 'hero-f-x3-combat', 'hero-x2-v5': 'hero-f-x2-v1' };

/** the page wears her sheets in place of his: the PNG, its frames, the pack that names its hash, his colour maps and his blade's lines */
export async function wearSecond(page) {
  const maps = json('variants/hero-f.json').sheets, hero = json('variants/hero.json'), blades = json('variants/blades.json'), js = (v) => ({ status: 200, contentType: 'text/javascript', body: `const v = ${JSON.stringify(v)};\nexport default v;\n${Object.keys(v).filter((k) => /^[a-z][A-Za-z0-9]*$/.test(k)).map((k) => `export const { ${k}: _${k} } = v; export { _${k} as ${k} };`).join('\n')}` });
  for (const [his, hers] of Object.entries(WEARS)) hero.sheets[his] = maps[hers];
  blades.sheets['hero-x3-combat'] = blades.sheets[WEARS['hero-x3-combat']];
  await page.setRequestInterception(true);
  page.on('request', (r) => {
    const u = r.url().split('?')[0], id = Object.keys(WEARS).find((k) => u.includes(`/${k}.`) || u.includes(`/${k}/`));
    if (u.endsWith('/variants/hero.json')) return void r.respond(js(hero));
    if (u.endsWith('/variants/blades.json')) return void r.respond(js(blades));
    if (!id) return void r.continue();
    const png = `exports/${WEARS[id]}.png`;
    // (an import of the image is Vite's module with its address, which stays his: the bytes behind it are hers)
    if (u.endsWith(`/${id}.png`)) return void (r.resourceType() === 'script' ? r.continue() : r.respond({ status: 200, contentType: 'image/png', body: read(png) }));
    if (u.endsWith(`exports/${id}.json`)) return void r.respond(js(json(`exports/${WEARS[id]}.json`)));
    if (u.endsWith('/PROVENANCE.json')) return void r.respond(js({ files: { [`art-lab/characters/exports/${id}.png`]: crypto.createHash('sha256').update(read(png)).digest('hex') } }));
    return void r.continue();
  });
}

/** H.264 pictures as Chrome gives them, in an MP4 a browser reads (one track, its index before the pictures) */
export function mp4(w, h, fps, avcC, frames) {
  const u32 = (...v) => { const b = Buffer.alloc(4 * v.length); v.forEach((x, i) => b.writeUInt32BE(x >>> 0, 4 * i)); return b; }, u16 = (...v) => { const b = Buffer.alloc(2 * v.length); v.forEach((x, i) => b.writeUInt16BE(x, 2 * i)); return b; };
  const box = (t, ...p) => { const d = Buffer.concat(p); return Buffer.concat([u32(d.length + 8), Buffer.from(t, 'latin1'), d]); }, n = frames.length, Z = (k) => Buffer.alloc(k), M = [u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000)];
  const moov = (at) => box('moov', box('mvhd', u32(0, 0, 0, fps, n, 0x10000), u16(0x100), Z(10), ...M, Z(24), u32(2)), box('trak', box('tkhd', u32(3, 0, 0, 1, 0, n), Z(16), ...M, u32(w << 16, h << 16)),
    box('mdia', box('mdhd', u32(0, 0, 0, fps, n), u16(0x55c4, 0)), box('hdlr', u32(0, 0), Buffer.from('vide'), Z(12), Buffer.from('film\0')), box('minf', box('vmhd', u32(1), Z(8)), box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))), box('stbl',
      box('stsd', u32(0, 1), box('avc1', Z(6), u16(1), Z(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), Z(32), u16(24, 0xffff), box('avcC', avcC))), box('stts', u32(0, 1, n, 1)), box('stss', u32(0, frames.filter((f) => f.key).length, ...frames.flatMap((f, i) => (f.key ? [i + 1] : [])))),
      box('stsc', u32(0, 1, 1, n, 1)), box('stsz', u32(0, 0, n, ...frames.map((f) => f.d.length))), box('stco', u32(0, 1, at)))))));
  const head = box('ftyp', Buffer.from('isom'), u32(512), Buffer.from('isomavc1mp41')), at = head.length + moov(0).length + 8;
  return Buffer.concat([head, moov(at), box('mdat', ...frames.map((f) => f.d))]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const args = process.argv.slice(2), [mode, out, ...rest] = args.filter((a) => !a.startsWith('--')), opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
  if (!mode || !out || !rest.length) { console.log('usage: node tools/hero-f-duel.mjs shots|film|walk <out> "<query>" ... [--ren] [--size=1280x720]'); process.exit(1); }
  const [W, H] = opt('size', '1280x720').split('x').map(Number), BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', FPS = +opt('fps', 30);
  const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
  const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio', `--window-size=${W},${H}`], defaultViewport: { width: W, height: H }, protocolTimeout: 300000 });
  let bad = 0;
  const open = async (query) => {
    const page = await b.newPage();
    page.on('pageerror', (e) => { bad++; console.log('[pageerror]', e.message); });
    await page.evaluateOnNewDocument(() => Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }));
    await page.evaluateOnNewDocument(`{ let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; } Object.defineProperty(window, '__arena', { configurable: true, get() { return undefined; }, set(v) { v.start = () => {}; Object.defineProperty(window, '__arena', { value: v, writable: true, configurable: true }); } });`);
    if (!args.includes('--ren')) await wearSecond(page);
    await page.goto(`${BASE}?scene=arena&vis=0&fps=off&tutorial=0&lang=en${query ? '&' + query : ''}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForFunction('window.__ready === true || window.__error', { timeout: 45000 });
    await new Promise((r) => setTimeout(r, 1200)); // the loading screen's fade
    const err = await page.evaluate(() => window.__error && String(window.__error)); if (err) { bad++; console.log('[error]', err); }
    return page;
  };
  const to = (page, at) => page.evaluate((t) => { const A = window.__arena; for (let n = 0; A.auto && A.auto.t < t && !A.auto.over && n < 120 * 600; n++) A.update(1 / 60); }, at);
  try {
    if (mode === 'shots') {
      fs.mkdirSync(out, { recursive: true });
      const pages = new Map();
      for (const spec of rest) {
        const [name, query, when] = spec.split('|'); if (!pages.has(query)) pages.set(query, await open(query));
        const page = pages.get(query); await page.bringToFront();
        if (when.startsWith('t=')) await to(page, +when.slice(2)); else await page.evaluate((m) => window.__arena.jump(m), when);
        await page.evaluate(() => { const A = window.__arena; A.update(0); A.render(); });
        await page.screenshot({ path: path.join(out, `${name}.png`) }); console.log(name);
      }
    } else if (mode === 'film') {
      const page = await open(rest[0]);
      // Chrome's own H.264 encoder on the arena's canvas (no HUD: it is drawn by the page), a picture at a time: no ffmpeg needed
      const got = await page.evaluate(async ({ cuts, fps, rate }) => {
        const A = window.__arena, cv = [...document.querySelectorAll('canvas')].sort((x, y) => y.width * y.height - x.width * x.height)[0], w = cv.width & ~1, h = cv.height & ~1, out = []; let conf = null, bad = null;
        const enc = new VideoEncoder({ output: (c, m) => { if (m?.decoderConfig?.description) conf = new Uint8Array(m.decoderConfig.description.slice(0)); const d = new Uint8Array(c.byteLength); c.copyTo(d); out.push({ key: c.type === 'key', d }); }, error: (e) => { bad = e.message; } });
        enc.configure({ codec: 'avc1.4d0028', width: w, height: h, bitrate: rate, framerate: fps, avc: { format: 'avc' } });
        let i = 0;
        for (const [from, secs] of cuts) {
          for (let k = 0; A.auto && A.auto.t < from && !A.auto.over && k < 120 * 600; k++) A.update(1 / 60);
          for (let k = 0; k < Math.round(secs * fps) && !bad; k++, i++) { A.update(0.5 / fps); A.update(0.5 / fps); A.render(); const f = new VideoFrame(cv, { timestamp: Math.round((i * 1e6) / fps), visibleRect: { x: 0, y: 0, width: w, height: h } }); enc.encode(f, { keyFrame: i % (2 * fps) === 0 }); f.close(); while (enc.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 1)); }
        }
        await enc.flush(); if (bad) throw new Error(bad);
        const b64 = (u) => { let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); };
        return { w, h, conf: b64(conf), frames: out.map((x) => [x.key, b64(x.d)]), t: A.auto?.t };
      }, { cuts: opt('cuts', '0:12').split(',').map((c) => c.split(':').map(Number)), fps: FPS, rate: +opt('rate', 5) * 1e6 });
      fs.writeFileSync(out, mp4(got.w, got.h, FPS, Buffer.from(got.conf, 'base64'), got.frames.map(([key, d]) => ({ key, d: Buffer.from(d, 'base64') }))));
      console.log(out, `${got.w}x${got.h}`, (fs.statSync(out).size / 1e6).toFixed(2), 'MB, the duel at', got.t?.toFixed(1), 's');
    } else {
      const page = await open(rest[0]);
      const got = await page.evaluate(() => {
        const A = window.__arena, frames = A.set.atlas.frames, seen = {}, off = new Set(), at = (t) => { const k = A.fighters.ren.anim; if (!seen[k]) seen[k] = +t.toFixed(2); if (!frames.get(`ren/side/${k}/0`)?.cell) off.add(k); };
        let n = 0; for (; A.auto && !(A.auto.over && A.auto.t - A.auto.end > 3) && n < 60 * 400; n++) { A.update(1 / 60); at(A.auto.t); }
        return { steps: n, over: A.auto?.over, winner: A.auto?.result?.winner, end: A.auto?.end, generated: [...off], seen };
      });
      console.log(JSON.stringify(got)); if (!got.over || got.generated.length) bad++;
    }
  } finally { await b.close(); }
  if (bad) { console.log(`${bad} error(s)`); process.exit(1); }
}
