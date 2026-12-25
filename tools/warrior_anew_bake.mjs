// THE WARRIOR PAINTED ANEW, ALL OF HIM, BAKED FOR GODOT beside today's: every group of his (his great sword, axe, hammer and each unique weapon), his class
// card and his three reflections, by the heroes' and the monsters' own bake pages with the new painter's switch on, each sheet read back and checked dot
// for dot against what was painted. His groups go to godot/assets/heroes/<group>-anew.json and -N.png (the class card's group is `cards-anew`), with his
// new tails' colours in them (`tails`); the reflections, and the Ranger's and the Mage's, to godot/assets/monsters/<name>_anew.json and -N.png. godot/scripts/hero.gd WARRIOR_ANEW shows them.
//   node tools/warrior_anew_bake.mjs [group,group,...]      (a reflection: reflection, reflection:1 the Ranger's, :2 the Mage's, :4 the Tinkerer's, :6, :7; none named: all. BAKE_JOBS: how many at once, 3)
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { RELEASE_DEFINES, ROOT, bundle, load } from './lib.mjs';
import { encodePng } from './png.mjs';
import { godotLayout } from './godot_layout.mjs';

const HEROES = path.join(ROOT, 'godot/assets/heroes'), MONSTERS = path.join(ROOT, 'godot/assets/monsters');
// (the Warrior's three; the Ranger's, the Mage's, the Tinkerer's and the Brawler's, painted anew too)
const REFLECTIONS = ['reflection', 'reflection:1', 'reflection:2', 'reflection:4', 'reflection:5', 'reflection:6', 'reflection:7'];
const [code, mirror] = await Promise.all(['bake_warrior_anew_page', 'bake_reflection_anew_page'].map((p) => bundle(`src/dev/${p}.ts`, { define: RELEASE_DEFINES })));
const markOf = (c) => createHash('sha256').update(c).digest('hex').slice(0, 12);
const { chromium } = load('playwright');
// (a machine whose browser is not the one this Playwright came with: its own)
const OWN = '/opt/pw-browsers/chromium', launch = () => chromium.launch(fs.existsSync(chromium.executablePath()) || !fs.existsSync(OWN) ? {} : { executablePath: OWN });
const browsers = [], t0 = Date.now();
const open = async (browser, c) => {
  const page = await browser.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setContent('<!doctype html><html><body></body></html>');
  await page.addScriptTag({ content: c });
  if (errors.length) throw new Error(errors.join('\n'));
  return page;
};
/** The sheets already there under this name, taken away before the new ones are written (a group baked again may have fewer). */
const clear = (dir, name) => { for (const f of fs.readdirSync(dir)) if (f.startsWith(`${name}-`) && /^\d+\.png$/.test(f.slice(name.length + 1))) fs.rmSync(path.join(dir, f)); };
async function sheets(page, of, info, dir, name, args) {
  const names = [];
  let bytes = 0;
  clear(dir, name);
  for (let n = 0; n < info.sheets.length; n++) {
    const { w, h } = info.sheets[n];
    const rgba = Buffer.from(await page.evaluate(([o, a]) => window[o].sheet(...a), [of, [...args, n]]), 'base64');
    if (rgba.length !== w * h * 4) throw new Error(`${name} sheet ${n}: ${rgba.length} bytes, want ${w * h * 4}`);
    const png = encodePng(w, h, rgba);
    const ck = await page.evaluate(([o, a]) => window[o].check(...a), [of, [...args, n, png.toString('base64')]]);
    if (ck.differ) throw new Error(`${name} sheet ${n}: ${ck.differ} pixels of its ${ck.frames} frames are not as painted`);
    fs.writeFileSync(path.join(dir, `${name}-${n}.png`), png);
    names.push(`${name}-${n}.png`);
    bytes += png.length;
  }
  return { names, bytes };
}
async function hero(browser, g, tails) {
  const page = await open(browser, code), info = await page.evaluate((n) => window.bake.group(n), g);
  if (info.dropped.length || info.packs) throw new Error(`${g}: a frame has parts that cannot be kept, or packs (${info.dropped.join(', ')}; ${info.packs})`);
  const file = JSON.parse(await page.evaluate((n) => window.bake.file(n), g)), name = `${g}-anew`;
  const { names, bytes } = await sheets(page, 'bake', info, HEROES, name, [g]);
  const out = { mark: markOf(code), ...file, group: name, sheets: names, tails };
  godotLayout(out);
  fs.writeFileSync(path.join(HEROES, `${name}.json`), JSON.stringify(out));
  await page.close();
  console.log(`baked ${name}: ${info.frames} frames for ${info.places} places, ${names.length} sheets, ${(bytes / 1e6).toFixed(2)} MB (${(info.ms / 1000).toFixed(0)} s to paint)`);
}
async function reflection(browser, figure) {
  const page = await open(browser, mirror), info = await page.evaluate((f) => window.bakeMob.figure(f, { trueBack: true }), figure);
  if (info.dropped.length) throw new Error(`${figure}: a frame has parts that cannot be kept (${info.dropped.join(', ')})`);
  const file = JSON.parse(await page.evaluate(() => window.bakeMob.file())), name = `${figure.replace(':', '_')}_anew`;
  const { names, bytes } = await sheets(page, 'bakeMob', info, MONSTERS, name, []);
  fs.writeFileSync(path.join(MONSTERS, `${name}.json`), JSON.stringify({ mark: markOf(mirror), figure, ...file, sheets: names }));
  await page.close();
  console.log(`baked ${name}: ${info.frames} frames for ${info.places} places, ${names.length} sheets, ${(bytes / 1e6).toFixed(2)} MB (${(info.ms / 1000).toFixed(0)} s to paint)`);
}
try {
  browsers.push(await launch());
  const first = await open(browsers[0], code);
  const all = [...(await first.evaluate(() => window.bake.groups())).filter((g) => g === 'cards' || g === 'warrior' || g.startsWith('warrior-')), ...REFLECTIONS];
  const tails = await first.evaluate(() => window.bakeTails);
  await first.close();
  if (!tails) throw new Error('no tails');
  const want = process.argv[2] ? process.argv[2].split(',') : all, wrong = want.filter((g) => !all.includes(g));
  if (wrong.length) throw new Error(`no such group: ${wrong.join(', ')}`);
  const jobs = Math.min(Number(process.env.BAKE_JOBS) || 3, want.length);
  while (browsers.length < jobs) browsers.push(await launch());
  await Promise.all(browsers.map(async (b) => { for (let g = want.shift(); g; g = want.shift()) await (g.startsWith('reflection') ? reflection(b, g) : hero(b, g, tails)); }));
  console.log(`BAKED in ${Math.round((Date.now() - t0) / 1000)} s`);
} finally {
  for (const b of browsers) await b.close();
}
