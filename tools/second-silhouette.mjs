// Ren's second silhouette in a browser proof (journal Passe PR17). With SILHOUETTE=adventurer the proof plays with her: `LOOK` is the code its games carry. Until her two sheets are
// approved for production the pages do not offer her; `allowSecond` then serves their two manifests to the test browser as production ones, in its memory alone (no file changes),
// so that the page shows what the approval gives. Once the manifests say production it changes nothing.
export const SECOND = process.env.SILHOUETTE === 'adventurer';
export const LOOK = '3.tan.steel.ivory.own.adventurer';
const MANIFEST = /\/manifests\/hero-f-x(2-v1|3-combat)\.manifest\.json/;

/** the page's answers for her two manifests, with `runtimeUse` production (request interception: the page's only one) */
export async function allowSecond(page) {
  await page.setRequestInterception(true);
  page.on('request', async (r) => {
    if (!MANIFEST.test(r.url())) return void r.continue();
    try { const text = await (await fetch(r.url())).text(); await r.respond({ status: 200, contentType: 'text/javascript', body: text.replaceAll('"lab"', '"production"') }); } catch { await r.continue(); }
  });
}

/** the silhouette of the code a proof's game carries */
export const SILHOUETTE = SECOND ? 'adventurer' : 'ren';

/** from the name's Enter to the colours: when the page asks for the silhouette first (both sheets in production, or served so), take the proof's one and go on; true when it asked */
export async function passSilhouette(page, second = SECOND) {
  await page.waitForSelector('.lk-root[data-painted]', { timeout: 90000 });
  const asked = await page.$eval('.lk-root', (r) => r.dataset.step === 'silhouette');
  if (asked) {
    await new Promise((r) => setTimeout(r, 450));
    if (second) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.waitForSelector('.lk-root[data-step=colours][data-painted]', { timeout: 90000 });
  }
  await new Promise((r) => setTimeout(r, 450));
  return asked;
}

/** the sheets of Ren's a page fetches from now on (`clear` before a page change), and those that are not the proof's silhouette's: only the sheets worn are loaded */
export function watchSheets(page) {
  const seen = new Set();
  page.on('request', (r) => { const m = r.url().match(/\/exports\/(hero(?:-f)?-x\d[a-z0-9-]*)\.png$/); if (m) seen.add(m[1]); });
  return { clear: () => seen.clear(), seen: () => [...seen], wrong: () => [...seen].filter((id) => id.startsWith('hero-f-') !== SECOND) };
}
