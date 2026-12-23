// THE OPEN DUNES' SIX BAKED FOR THE GAME, as the other monsters are (godot/scripts/baked_figure.gd): godot/assets/dunefolk/dune_<kind>.json,
// its sheets dune_<kind>-<n>.png, from their four true sides; and lists.json beside them (sides, lists, paces).
//   node --import tsx tools/godot_bake_desert.ts <kind> [folder]        one of them; prints what it takes in memory
//   node --import tsx tools/godot_bake_desert.ts lists                  the lists.json of both folders, once all are baked
// AND THE SLOT CANYON'S FOUR (bat, snake, golem, vulture) into godot/assets/canyonfolk/canyon_<kind>: the first three painted (art/
// canyon_looks.ts); the vulture is floor 7's own pictures (godot/assets/monsters/vulture), read back and turned to dust. And `slabs`, what the
// golem brings down (art/canyon_slabs.ts): its lists `whole` and `cracked`, a frame a slab, its eight sides the ways a slab may lie, 22.5
// degrees apart (canyonfolk/canyon_marks.gd draws them).
// MEMORY: every list plays at 30 a second, but not every frame of it is a picture of its own: a slow stretch holds each picture two, three
// or more frames (STEP), the frames round the blow never. A picture is cropped to what is drawn in it, laid tallest first, and held once
// however often it comes. AND A SHEET IS A SHEET OF NUMBERS, two bytes a dot, not four: which of the figure's own colours (dune_<kind>-pal.png,
// 256 at most) each dot is, and how clear it is; dunefolk/folk.gd's shader gives the colours back, dot for dot.
import fs from 'node:fs';
import path from 'node:path';
import type { Px } from '../src/engine/px';
import { DESERT, desertFrame } from '../src/art/desert_looks';
import type { Kind, Move } from '../src/art/desert_looks';
import { CANYON, canyonFrame } from '../src/art/canyon_looks';
import { SLABS, SLAB_CANVAS, slab } from '../src/art/canyon_slabs';
import { Px as Pixels } from '../src/engine/px';
import { execFileSync } from 'node:child_process';
import type { Clip } from '../src/art/desert_kit';
import zlib from 'node:zlib';
import { encodePng } from './png.mjs';

/** The game's names for the lists, and the clip each is. */
const FIVE: readonly (readonly [string, Move])[] = [['idle', 'stand'], ['walk', 'walk'], ['attack', 'attack'], ['die', 'die'], ['reel', 'hurt']];
/** How many frames a picture is held in each list; `sharp`: the frames of the attack that are all pictures of their own. */
const STEP: Record<string, { idle: number; walk: number; attack: number; die: number; reel: number; sharp: readonly [number, number] }> = {
  jackal: { idle: 3, walk: 1, attack: 1, die: 1, reel: 1, sharp: [25, 34], ...{ lie: 10, lieup: 2 } },
  devil: { idle: 2, walk: 2, attack: 3, die: 3, reel: 2, sharp: [19, 26] },
  grub: { idle: 2, walk: 1, attack: 1, die: 2, reel: 1, sharp: [16, 32] },
  raider: { idle: 3, walk: 1, attack: 1, die: 2, reel: 1, sharp: [21, 28], ...{ sit: 6, hone: 3, lie: 10, situp: 2, honeup: 2, lieup: 2 } },
  archer: { idle: 3, walk: 1, attack: 1, die: 2, reel: 1, sharp: [34, 40], ...{ sit: 6, situp: 2 } },
  giant: { idle: 9, walk: 4, attack: 6, die: 8, reel: 4, sharp: [50, 54] },
  bat: { idle: 3, walk: 1, attack: 1, die: 1, reel: 1, sharp: [0, 24] },
  snake: { idle: 1, walk: 1, attack: 1, die: 1, reel: 1, sharp: [0, 62] },
  golem: { idle: 8, walk: 3, attack: 5, die: 5, reel: 3, sharp: [44, 49], ...{ peel: 2 } },
  vulture: { idle: 1, walk: 1, attack: 1, die: 1, reel: 1, sharp: [0, 99] },
};
const [name, dir0] = process.argv.slice(2);
const canyon = name in CANYON || name === 'vulture' || name === 'slabs';
const dir = path.resolve(dir0 ?? `godot/assets/${canyon ? 'canyonfolk' : 'dunefolk'}`);
fs.mkdirSync(dir, { recursive: true });
if (name === 'lists') {
  const of = (all: typeof DESERT, p: string): Record<string, unknown> => Object.fromEntries(Object.keys(all).map((k) => [`${p}_${k}`, { sides: 4, lists: [...FIVE.map(([n]) => n), ...Object.keys(all[k].more ?? {})].map((n) => ({ name: n, fps: 30 })) }]));
  fs.writeFileSync('godot/assets/dunefolk/lists.json', JSON.stringify(of(DESERT, 'dune')));
  // (the vulture's own lists and paces, floor 7's)
  const floors = JSON.parse(fs.readFileSync('godot/assets/monsters/lists.json', 'utf8'));
  fs.mkdirSync('godot/assets/canyonfolk', { recursive: true });
  fs.writeFileSync('godot/assets/canyonfolk/lists.json', JSON.stringify({ ...of(CANYON, 'canyon'), canyon_vulture: floors.vulture }));
  process.exit(0);
}
/** FLOOR 7'S VULTURE IN DUST: its pictures read back out of its sheets (python's reader, as bytes), each colour of its black coat turned. */
function dusty(): { K: Kind<unknown>; frame: (n: string, m: string, f: number, v: number) => Px } {
  const M = 'godot/assets/monsters';
  const j = JSON.parse(fs.readFileSync(`${M}/vulture.json`, 'utf8'));
  const sheet = j.sheets.map((s: string) => execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGBA");sys.stdout.buffer.write(i.width.to_bytes(4,"little")+i.tobytes())', `${M}/${s}`], { maxBuffer: 1 << 28 }));
  const LISTS7: string[] = JSON.parse(fs.readFileSync(`${M}/lists.json`, 'utf8')).vulture.lists.map((l: { name: string }) => l.name);
  const at7 = new Map<string, number>();
  for (let i = 0; i < j.at.length; i += 4) at7.set(j.at.slice(i, i + 3).join(), j.at[i + 3]);
  const C = { w: 260, h: 260, ax: 130, ay: 170 };
  /** Its black feathers' greys to dust, by how light each is; its pink edge, its horn and its blue shanks left warm. */
  const DUST = [[0x24, 0x14, 0x1e], [0x4e, 0x30, 0x34], [0x86, 0x5a, 0x4a], [0xb8, 0x88, 0x62], [0xdc, 0xb4, 0x84], [0xf4, 0xdc, 0xb0]];
  const turn = (r: number, g: number, b: number): number[] => {
    const hi = Math.max(r, g, b);
    if (hi - Math.min(r, g, b) > 60) return [r, g, b];
    const v = Math.min(4.999, Math.max(0, (hi - 12) / 15));
    const i = Math.floor(v);
    return DUST[i].map((c, n) => Math.round(c + (DUST[Math.min(5, i + 1)][n] - c) * (v - i)));
  };
  const frame = (_n: string, m: string, f: number, v: number): Px => {
    const q = j.frames[at7.get([v, LISTS7.indexOf(m), f].join()) as number];
    const p = j.parts[q[5]];
    const px = new Pixels(C.w, C.h);
    const w = sheet[q[0]].readUInt32LE(0);
    const x0 = Math.round(C.ax - p.ax * 2);
    const y0 = Math.round(C.ay - p.ay * 2);
    for (let y = 0; y < q[4]; y++) for (let x = 0; x < q[3]; x++) {
      const o = 4 + ((q[2] + y) * w + q[1] + x) * 4;
      const a = sheet[q[0]][o + 3];
      if (a) px.d.set([...turn(sheet[q[0]][o], sheet[q[0]][o + 1], sheet[q[0]][o + 2]), a], ((y0 + y) * C.w + x0 + x) * 4);
    }
    return px;
  };
  const clips = Object.fromEntries(FIVE.map(([l, m]) => [m, { frames: j.lens[0][LISTS7.indexOf(l)], loop: true, pose: () => 0 }]));
  return { K: { C, clips } as unknown as Kind<unknown>, frame: (n, m, f, v) => frame(n, (FIVE.find(([, x]) => x === m) as readonly [string, string])[0], f, v) };
}
const slabs = (): { K: Kind<unknown>; frame: (n: string, m: string, f: number, v: number) => Px } => {
  const c = { frames: SLABS.length, loop: true, pose: () => 0 };
  return { K: { C: SLAB_CANVAS, clips: { whole: c, cracked: c } } as unknown as Kind<unknown>, frame: (_n, m, f, v) => slab(f, v * 22.5, m === 'cracked') };
};
const dust = name === 'vulture' ? dusty() : name === 'slabs' ? slabs() : null;
const WAYS = name === 'slabs' ? 8 : 4;
const K = (dust?.K ?? CANYON[name] ?? DESERT[name]) as unknown as Kind<unknown>;
const paint = dust?.frame ?? (canyon ? canyonFrame : desertFrame);
const S = STEP[name];
const clip = (m: string): Clip<unknown> => K.clips[m as Move] ?? (K.more as Record<string, Clip<unknown>>)[m];
const LISTS: readonly (readonly [string, string])[] = name === 'slabs' ? [['whole', 'whole'], ['cracked', 'cracked']] : [...FIVE, ...Object.keys(K.more ?? {}).map((m) => [m, m] as const)];
const file = `${canyon ? 'canyon' : 'dune'}_${name}`;
interface Pic { px: Px; x: number; y: number; w: number; h: number; sheet: number; sx: number; sy: number }
const pics: Pic[] = [];
/** The pictures had already, by what is in them. */
const same = new Map<string, number>();
const at: number[] = [];
const count: Record<string, number> = {};
const t0 = Date.now();
let cut = 0;
for (let v = 0; v < WAYS; v++) LISTS.forEach(([list, move], l) => {
  const n = clip(move).frames;
  const had = new Map<number, number>();
  for (let f = 0; f < n; f++) {
    const st = S?.[list as 'idle'] ?? 1;
    let q = f - (f % st);
    // (the first of his peeling is not drawn: he is still the rock's own: canyonfolk/wall_hole.gd)
    if (name === 'golem' && list === 'peel') q = Math.max(10, q);
    if (list === 'attack' && f >= S.sharp[0] && f <= S.sharp[1]) q = f;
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
const lens = Array.from({ length: WAYS }, (_, v) => v).map(() => LISTS.map(([, m]) => clip(m).frames));
fs.writeFileSync(path.join(dir, `${file}.json`), JSON.stringify({ mark: 'godot', figure: file, frames, parts, lens, at, sheets }));
console.log(`${name}: ${pics.length} pictures (${Object.entries(count).map(([k, v]) => `${k} ${v / WAYS}`).join(', ')} a side), ${pal.size} colours, ${sheets.length} sheets, IN MEMORY ${(mem / 1048576).toFixed(1)} MB, on disk ${(bytes / 1048576).toFixed(2)} MB${cut ? `, ${cut} CUT OFF` : ''}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
