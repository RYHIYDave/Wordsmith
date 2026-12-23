// THE OASIS TOWN'S FOUR BAKED FOR THE GAME, and the raider on foot, as the dunes' six are (tools/godot_bake_desert.ts, whose way this is: numbers for
// colours, a palette beside, each picture cropped and held once): godot/assets/townfolk/town_<kind>.json, town_<kind>-<n>.png, -pal.png, lists.json.
//   node --import tsx tools/godot_bake_town.ts <kind> [folder]     one of them; prints what it takes in memory
//   node --import tsx tools/godot_bake_town.ts lists               the lists, once all are baked
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import type { Px } from '../src/engine/px';
import type { Clip } from '../src/art/desert_kit';
import { TOWN, townFrame } from '../src/art/town_looks';
import { encodePng } from './png.mjs';

/** The game's names for the lists, and the clip each is. */
const FIVE: readonly (readonly [string, string])[] = [['idle', 'stand'], ['walk', 'walk'], ['attack', 'attack'], ['die', 'die'], ['reel', 'hurt']];
/** How many frames a picture is held in each list (2 unless said), and the frames of a list that are all pictures of their own. */
const STEP: Record<string, Record<string, number | readonly [number, number, number]>> = {
  imp: { idle: 3, attack: [2, 17, 24], die: [2, 3, 14], squeal: 3, swing: 3, run: 1, walk: 1, quench: 3, tumble: 1, stone: 2 },
  lizard: { idle: 5, walk: 1, attack: [3, 22, 29], die: [3, 0, 12], whip: [2, 11, 17], reel: 1 },
  guard: { idle: 8, walk: 2, attack: [4, 24, 30], die: [3, 2, 24], reel: 2, block: 2, rise: 3, bent: 3 },
  camel: { idle: 10, walk: 5, attack: [3, 16, 20], die: [6, 6, 13], reel: 4, gallop: 2, spit: [5, 21, 25], kick: [5, 14, 18], wild: 4, buck: [4, 5, 10] },
  rider: { idle: 8, walk: 2, attack: [4, 17, 21], die: [4, 0, 4], reel: 3, fly: 2 },
};
const [name, dir0] = process.argv.slice(2);
const dir = path.resolve(dir0 ?? 'godot/assets/townfolk');
fs.mkdirSync(dir, { recursive: true });
if (name === 'lists') {
  fs.writeFileSync(path.join(dir, 'lists.json'), JSON.stringify(Object.fromEntries(Object.keys(TOWN).map((k) => [`town_${k}`, { sides: 4, lists: [...FIVE.map(([n]) => n), ...Object.keys(TOWN[k].more)].map((n) => ({ name: n, fps: 30 })) }]))));
  process.exit(0);
}
const K = TOWN[name];
const paint = (n: string, m: string, f: number, v: number): Px => townFrame(n, m, f, v);
const clip = (m: string): Clip<never> => K.clips[m] ?? K.more[m];
const LISTS: readonly (readonly [string, string])[] = [...FIVE, ...Object.keys(K.more).map((m) => [m, m] as const)];
const file = `town_${name}`;
interface Pic { px: Px; x: number; y: number; w: number; h: number; sheet: number; sx: number; sy: number }
const pics: Pic[] = [];
/** The pictures had already, by what is in them. */
const same = new Map<string, number>();
const at: number[] = [];
const count: Record<string, number> = {};
const t0 = Date.now();
let cut = 0;
for (let v = 0; v < 4; v++) LISTS.forEach(([list, move], l) => {
  const n = clip(move).frames;
  const had = new Map<number, number>();
  for (let f = 0; f < n; f++) {
    const sp = STEP[name][list] ?? 2;
    const st = typeof sp === 'number' ? sp : sp[0];
    let q = f - (f % st);
    if (typeof sp !== 'number' && f >= sp[1] && f <= sp[2]) q = f;
    // (what it ends on is its last picture: a body as it lies)
    if (!clip(move).loop && f === n - 1) q = f;
    let i = had.get(q);
    if (i === undefined) {
      const px = paint(name, move, q, v);
      const b = px.bounds(2) ?? { x: K.C.ax, y: K.C.ay, w: 2, h: 2 };
      if (b.x <= 0 || b.y <= 0 || b.x + b.w >= px.w || b.y + b.h >= px.h) { cut++; console.log(`CUT OFF: ${name} ${list} ${q} side ${v}`); }
      // (a trail's clearness in sixteenths, its colours in steps of 8: too fine to see, and they would eat up the colours)
      for (let k = 3; k < px.d.length; k += 4) if (px.d[k] > 0 && px.d[k] < 255 && px.d[k] !== 110) { px.d[k] = Math.min(240, Math.round(px.d[k] / 16) * 16); for (let c = 1; c < 4; c++) px.d[k - c] = Math.min(255, Math.round(px.d[k - c] / 8) * 8); }
      const rows: Buffer[] = [];
      for (let y = 0; y < b.h; y++) rows.push(Buffer.from(px.d.subarray(((b.y + y) * px.w + b.x) * 4, ((b.y + y) * px.w + b.x + b.w) * 4)));
      const key = `${b.x},${b.y},${b.w},${b.h}:${zlib.crc32(Buffer.concat(rows))}`;
      i = same.get(key);
      if (i === undefined) {
        i = pics.length;
        same.set(key, i);
        pics.push({ px, ...b, sheet: 0, sx: 0, sy: 0 });
      }
      had.set(q, i);
      count[list] = (count[list] ?? 0) + 1;
    }
    at.push(v, l, f, i);
  }
});
// laid tallest first, in shelves
const SHEET = 2048;
const order = pics.map((_, i) => i).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w);
interface Shelf { sheet: number; y: number; h: number; x: number }
const shelves: Shelf[] = [];
const high: number[] = [];
const wide: number[] = [];
for (const i of order) {
  const p = pics[i];
  let s = shelves.find((q) => q.h >= p.h && q.x + p.w <= SHEET);
  if (!s) {
    let k = high.findIndex((h) => h + p.h <= SHEET);
    if (k < 0) { k = high.length; high.push(0); wide.push(0); }
    s = { sheet: k, y: high[k], h: p.h, x: 0 };
    high[k] += p.h;
    shelves.push(s);
  }
  p.sheet = s.sheet;
  p.sx = s.x;
  p.sy = s.y;
  s.x += p.w;
  wide[s.sheet] = Math.max(wide[s.sheet], s.x);
}
for (const f of fs.readdirSync(dir)) if (new RegExp(`^${file}-\\d+\\.png(\\.import)?$`).test(f)) fs.rmSync(path.join(dir, f));
// its colours, nothing at all the first of them
const pal = new Map<number, number>([[0, 0]]);
const word = (d: Uint8Array | Uint8ClampedArray, k: number): number => (d[k + 3] === 0 ? 0 : ((d[k] << 24) | (d[k + 1] << 16) | (d[k + 2] << 8) | 255) >>> 0);
for (const p of pics) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) { const c = word(p.px.d, (y * p.px.w + x) * 4); if (!pal.has(c)) pal.set(c, pal.size); }
if (pal.size > 256) throw new Error(`${name}: ${pal.size} colours`);
const strip = Buffer.alloc(256 * 4);
for (const [c, i] of pal) strip.set([(c >>> 24) & 255, (c >>> 16) & 255, (c >>> 8) & 255, c & 255], i * 4);
fs.writeFileSync(path.join(dir, `${file}-pal.png`), encodePng(256, 1, strip));
/** A picture of two bytes a dot: grey, and how clear. */
const greyPng = (w: number, h: number, d: Buffer): Buffer => {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const raw = Buffer.alloc((w * 2 + 1) * h);
  for (let y = 0; y < h; y++) d.copy(raw, y * (w * 2 + 1) + 1, y * w * 2, (y + 1) * w * 2);
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 4;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};
let bytes = 0;
let mem = 0;
const sheets = high.map((h, k) => {
  const w = wide[k];
  const d = Buffer.alloc(w * h * 2);
  for (const p of pics) if (p.sheet === k) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const from = ((p.y + y) * p.px.w + p.x + x) * 4;
    const to = ((p.sy + y) * w + p.sx + x) * 2;
    d[to] = pal.get(word(p.px.d, from)) as number;
    d[to + 1] = p.px.d[from + 3];
  }
  const png = greyPng(w, h, d);
  bytes += png.length;
  mem += w * h * 2;
  fs.writeFileSync(path.join(dir, `${file}-${k}.png`), png);
  return `${file}-${k}.png`;
});
// (its parts: sizes and feet in game pixels, two dots each)
const parts: { w: number; h: number; ax: number; ay: number; density: number }[] = [];
const partOf = new Map<string, number>();
const frames = pics.map((p) => {
  const q = { w: p.w / 2, h: p.h / 2, ax: (K.C.ax - p.x) / 2, ay: (K.C.ay - p.y) / 2, density: 2 };
  const key = JSON.stringify(q);
  let i = partOf.get(key);
  if (i === undefined) { partOf.set(key, (i = parts.length)); parts.push(q); }
  return [p.sheet, p.sx, p.sy, p.w, p.h, i];
});
const lens = [0, 1, 2, 3].map(() => LISTS.map(([, m]) => clip(m).frames));
fs.writeFileSync(path.join(dir, `${file}.json`), JSON.stringify({ mark: 'godot', figure: file, frames, parts, lens, at, sheets }));
console.log(`${name}: ${pics.length} pictures (${Object.entries(count).map(([k, v]) => `${k} ${v / 4}`).join(', ')} a side), ${pal.size} colours, ${sheets.length} sheets, IN MEMORY ${(mem / 1048576).toFixed(1)} MB, on disk ${(bytes / 1048576).toFixed(2)} MB${cut ? `, ${cut} CUT OFF` : ''}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
