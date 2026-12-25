// THE PAIR'S ENTRANCE, BAKED FOR GODOT (src/art/pair_scene.ts, pair_portraits.ts; played by godot/scripts/boss_cines/scraper.gd). As the Queen's
// (tools/bake_queen_entrance.ts): pictures of their own, read only as the scene needs them and let go of as the fight begins; nothing of the
// two bosses' fight's files is opened.
//   npx tsx tools/bake_pair_entrance.ts     (run again, the same bytes)     then: godot --headless --path godot --import
// Makes godot/assets/monsters/pair_entrance.json and -<n>.png (the two of them, the hole, the shavings), pair_entrance_{sheet,gouge,when,left}.png
// (the floor), pair_entrance_ink_<hero>.png, and godot/scripts/pair_entrance_times.gd.
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { PORTRAITS } from '../src/art/pair_portraits';
import type { HeroOf } from '../src/art/pair_portraits';
import * as S from '../src/art/pair_scene';
import { encodePng } from './png.mjs';

const DIR = 'godot/assets/monsters';
const NAME = 'pair_entrance';
const SHEET = 2048;
let raw = 0;
const png = (file: string, px: Px): void => {
  writeFileSync(`${DIR}/${file}`, Buffer.from(encodePng(px.w, px.h, px.d)));
};

type Cut = { px: Px; ox: number; oy: number };
const cuts: Cut[] = [];
const seen = new Map<string, number>();
/** A picture cut to what is on it, its place kept from its floor point. */
const add = (h: S.Held): number => {
  const { px } = h;
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++)
    for (let x = 0; x < px.w; x++)
      if (px.d[(y * px.w + x) * 4 + 3]) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  if (x1 < 0) [x0, y0, x1, y1] = [0, 0, 0, 0];
  if (x0 === 0 && px.w > 1 && x1 > 0) console.log('  touches the left of its canvas');
  if (y0 === 0 && y1 > 0) console.log('  touches the top of its canvas');
  const c = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < c.h; y++) c.d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x0 + c.w) * 4), y * c.w * 4);
  const key = `${c.w}:${x0 - h.ax}:${y0 - h.ay}:${Buffer.from(c.d).toString('base64')}`;
  const was = seen.get(key);
  if (was !== undefined) return was;
  cuts.push({ px: c, ox: x0 - h.ax, oy: y0 - h.ay });
  seen.set(key, cuts.length - 1);
  return cuts.length - 1;
};
const run = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const lists: Record<string, { t: number[]; f: number[]; nib?: [number, number][] }> = {};
const list = (name: string, t: number[], f: (t: number) => S.Held, nib = false): void => {
  const hs = t.map(f);
  lists[name] = { t: t.map((v) => +v.toFixed(4)), f: hs.map(add), ...(nib ? { nib: hs.map((h) => (h as unknown as { nib: [number, number] }).nib.map((v) => +v.toFixed(2)) as [number, number]) } : {}) };
};
/** Moments from `a` to `b`, thirty a second where it is quick (`fast`), half as many where it is not. */
const moments = (a: number, b: number, fast: readonly (readonly [number, number])[]): number[] => {
  const out: number[] = [];
  for (let i = 0; a + i / 30 <= b + 1e-6; i++) {
    const t = a + i / 30;
    if (i % 2 === 0 || fast.some(([f, g]) => t >= f && t <= g)) out.push(t);
  }
  return out;
};
const blows: [number, number][] = [[0, 0.66], ...S.RAKES.map(([f, g]): [number, number] => [f - 0.02, g + 0.04])];
list('body', run(Math.floor(S.RAKED * 15) + 1).map((i) => i / 15), S.bodyAt);
list('arms', moments(0, S.RAKED, blows), S.armsAt);
list('hole', [0], S.holeAlone);
const cutTo = S.STOOD - S.CUT;
const [t0, t1] = [S.TURN - S.CUT, S.TURNED_BY - S.CUT];
list('wide', moments(0, cutTo, [[t0, t1], ...S.KLAK.map((k): [number, number] => [k - S.CUT - 0.12, k - S.CUT + 0.2])]), S.scraperWide);
list('writes', run(12).map((i) => i / 12), S.heronWrites, true);
list('lifts', run(9).map((i) => i / 8), S.heronLifts, true);
list('backs', run(12).map((i) => i / 12), S.heronBacks);
list('turns', run(13).map((i) => i / 12), S.heronTurns);
list('settles', run(9).map((i) => i / 8), S.heronSettles);
for (const [n, w] of [['R', 1], ['L', -1]] as const) {
  list(`rolled${n}`, run(10).map((i) => i / 9), (k) => S.rolled(w, k));
  list(`lain${n}`, run(9).map((i) => i / 8), (k) => S.lain(w, k));
}
list('flat', run(9).map((i) => i / 8), S.flat);
list('small', run(9).map((i) => i / 8), S.small);
list('flung', run(12).map((i) => i / 12), S.flung);
list('scrap', run(4), S.scrap);

// (laid in rows on sheets, the tallest first)
const order = cuts.map((_, i) => i).sort((a, b) => cuts[b].px.h - cuts[a].px.h || a - b);
const sheets: { rows: { y: number; h: number; x: number }[]; at: [number, number, number][]; high: number }[] = [];
const frames: number[][] = [];
for (const i of order) {
  const { w, h } = cuts[i].px;
  for (let k = 0; ; k++) {
    if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
    const sh = sheets[k];
    let row = sh.rows.find((r) => r.h >= h && r.x + w <= SHEET);
    if (!row && sh.high + h <= SHEET) {
      row = { y: sh.high, h, x: 0 };
      sh.rows.push(row);
      sh.high += h;
    }
    if (!row) continue;
    frames[i] = [k, row.x, row.y, w, h, cuts[i].ox, cuts[i].oy];
    sh.at.push([i, row.x, row.y]);
    row.x += w;
    break;
  }
}
const names = sheets.map((sh, k) => {
  const px = new Px(Math.max(...sh.at.map(([i, x]) => x + cuts[i].px.w)), sh.high);
  for (const [i, x, y] of sh.at) {
    const p = cuts[i].px;
    for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * px.w + x) * 4);
  }
  raw += px.d.length;
  png(`${NAME}-${k}.png`, px);
  return `${NAME}-${k}.png`;
});
for (let k = names.length; existsSync(`${DIR}/${NAME}-${k}.png`); k++) unlinkSync(`${DIR}/${NAME}-${k}.png`);

const sheet = S.pulpSheet();
const g = S.furrows();
png(`${NAME}_sheet.png`, sheet.px);
png(`${NAME}_gouge.png`, g.px);
png(`${NAME}_when.png`, g.when);
raw += sheet.px.d.length + g.px.d.length + g.when.d.length;
// (where the claw that goes furthest in each rake has its lower point, for the shaving before it)
const tracks = S.RAKES.map(([f, g], n) => run(9).map((i) => S.tipsOf(S.rakingAt(f + ((g - f) * i) / 8))[n === 1 ? 3 : 1].map((v) => +v.toFixed(1))));
const heroes: Record<string, unknown> = {};
let one = 0;
for (const who of Object.keys(PORTRAITS) as HeroOf[]) {
  const { px, nib } = S.inkForGame(who, S.S0);
  png(`${NAME}_ink_${who}.png`, px);
  const left = S.gouges(S.scraped(who));
  png(`${NAME}_left_${who}.png`, left.px);
  one = px.d.length + left.px.d.length;
  heroes[who] = { hole: S.holeOf(who), nib: nib.map((n) => n.map((v) => +v.toFixed(3))) };
}
raw += one;
writeFileSync(`${DIR}/${NAME}.json`, JSON.stringify({ sheets: names, frames, lists, heroes, tracks }));
const T: [string, number, string][] = [
  ['WROTE', S.WROTE, 'the line done'], ['LIFTED', S.LIFTED, "the heron's beak up off it"], ['DROP', S.DROP, 'the drop on the floor'], ['BACK', S.BACK, 'the heron stood back'],
  ['HEAVE', S.HEAVE, 'the floor gives under his head (the three rakes by the clock from here)'], ['RAKED', S.RAKED, 'so long after that, the three done'], ['CUT', S.CUT, 'the cut to the wide picture'],
  ['TURN', S.TURN, 'they turn to him'], ['TURNED', S.TURNED_BY, 'they are turned'], ['SETTLE', S.SETTLE, "into their fight's own stand"], ['STOOD', S.STOOD, 'in it'], ['LONG', S.LONG, 'the fight'],
];
writeFileSync('godot/scripts/pair_entrance_times.gd', `## WRITTEN BY tools/bake_pair_entrance.ts, never by hand: the times of the pair's entrance as drawn, seconds from its first picture
## (src/art/pair_scene.ts).
extends RefCounted

${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${v.toFixed(4)}`).join('\n')}
## each rake, from and to, by the clock from HEAVE
const RAKES := [${S.RAKES.map(([a, b]) => `[${a}, ${b}]`).join(', ')}]
## its claws knock
const KLAK := [${S.KLAK.map((k) => k.toFixed(4)).join(', ')}]
`);
console.log(`${cuts.length} pictures on ${sheets.length} sheets; held in memory for one hero, ${(raw / 1e6).toFixed(1)} MB`);
