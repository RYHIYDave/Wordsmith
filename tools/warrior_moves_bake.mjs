// THE WARRIOR MOVES ANEW, BAKED FOR GODOT: his great sword and each unique one, in a dungeon and in town, painted anew (art/warrior_anew.ts) in his new
// moves (art/warrior_moves_anew.ts): godot/assets/heroes/<group>-moves.json, its sheets -N.png and, of what is seen seldom (his fall, his three habits), a
// pack for each side, <group>-moves-<pack>-<side>.png (godot/scripts/baked_hero.gd takes one in as it is shown and lets it go). Each sheet is read back
// and checked dot for dot. godot/scripts/warrior_moves.gd shows them.      node tools/warrior_moves_bake.mjs [group,group,...]     (BAKE_JOBS: how many at once, 3)
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { RELEASE_DEFINES, ROOT, bundle, load } from './lib.mjs';
import { encodePng } from './png.mjs';
import { godotLayout } from './godot_layout.mjs';

const DIR = path.join(ROOT, 'godot/assets/heroes');
const SWORDS = ['warrior', 'warrior-millstone', 'warrior-windcutter', 'warrior-undertow', 'warrior-barndoor', 'warrior-whettededge'];
const code = await bundle('src/dev/bake_warrior_moves_page.ts', { define: RELEASE_DEFINES }), mark = createHash('sha256').update(code).digest('hex').slice(0, 12);
const { chromium } = load('playwright');
const OWN = '/opt/pw-browsers/chromium', t0 = Date.now(), browsers = [];
const launch = () => chromium.launch(fs.existsSync(chromium.executablePath()) || !fs.existsSync(OWN) ? {} : { executablePath: OWN });
async function bake(browser, g) {
  const page = await browser.newPage(), errors = [], name = `${g}-moves`;
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setContent('<!doctype html><html><body></body></html>');
  await page.addScriptTag({ content: code });
  if (errors.length) throw new Error(errors.join('\n'));
  const info = await page.evaluate((n) => window.bake.group(n), g), tails = await page.evaluate(() => window.bakeTails);
  if (info.dropped.length) throw new Error(`${g}: a frame has parts that cannot be kept (${info.dropped.join(', ')})`);
  const file = JSON.parse(await page.evaluate((n) => window.bake.file(n), g)), names = [];
  for (const f of fs.readdirSync(DIR)) if (f.startsWith(`${name}-`) && f.endsWith('.png')) fs.rmSync(path.join(DIR, f));
  let bytes = 0;
  for (let n = 0; n < info.sheets.length; n++) {
    const { w, h } = info.sheets[n], rgba = Buffer.from(await page.evaluate(([a, b]) => window.bake.sheet(a, b), [g, n]), 'base64'), png = encodePng(w, h, rgba);
    const ck = await page.evaluate(([a, b, c]) => window.bake.check(a, b, c), [g, n, png.toString('base64')]);
    if (rgba.length !== w * h * 4 || ck.differ) throw new Error(`${name} sheet ${n}: not as painted (${ck.differ})`);
    const as = n < info.held ? `${name}-${n}.png` : `${name}-${file.packs[n - info.held].name.replace(/[^a-zA-Z0-9]/g, '-')}.png`;
    fs.writeFileSync(path.join(DIR, as), png);
    if (n < info.held) names.push(as); else file.packs[n - info.held].sheet = as;
    bytes += png.length;
  }
  const out = { mark, ...file, group: name, sheets: names, tails };
  godotLayout(out);
  fs.writeFileSync(path.join(DIR, `${name}.json`), JSON.stringify(out));
  await page.close();
  console.log(`baked ${name}: ${info.frames} frames, ${names.length} sheets held (${(info.heldBytes / 1e6).toFixed(1)} MB of dots), ${info.packs} packs (${(info.packBytes / 1e6).toFixed(1)} MB in all), ${(bytes / 1e6).toFixed(2)} MB of files (${(info.ms / 1000).toFixed(0)} s to paint)`);
}
const want = process.argv[2] ? process.argv[2].split(',') : [...SWORDS], wrong = want.filter((g) => !SWORDS.includes(g));
if (wrong.length) throw new Error(`no such group: ${wrong.join(', ')}`);
try {
  for (let i = 0, n = Math.min(Number(process.env.BAKE_JOBS) || 3, want.length); i < n; i++) browsers.push(await launch());
  await Promise.all(browsers.map(async (b) => { for (let g = want.shift(); g; g = want.shift()) await bake(b, g); }));
  console.log(`BAKED in ${Math.round((Date.now() - t0) / 1000)} s`);
} finally {
  for (const b of browsers) await b.close();
}
