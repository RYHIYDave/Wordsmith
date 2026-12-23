// THE SALT FLAT'S THREE BAKED FOR THE GAME, laid out as the dunes' six are (tools/godot_bake_desert.ts, baked_figure.gd), into
// godot/assets/saltfolk/: salt_<kind>.json, its sheets salt_<kind>-<n>.png, its colours salt_<kind>-pal.png; `lists` writes lists.json.
//   node --import tsx tools/godot_bake_saltfolk.ts <worm|crab|cultist|lists>
// ONE BYTE A DOT: a dot is a number, its place in the figure's own list of colours, how clear it is among them (saltfolk/salt_ink2.gd gives
// them back). STEP: how many frames a picture is held in each list; `sharp`: the frames of it that are all pictures of their own.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { SALTFOLK, saltFrame } from '../src/art/saltfolk_looks';
import type { Kind } from '../src/art/desert_looks';
import type { Clip } from '../src/art/desert_kit';
import type { Px } from '../src/engine/px';
import { encodePng } from './png.mjs';

const FIVE = [['idle', 'stand'], ['walk', 'walk'], ['attack', 'attack'], ['die', 'die'], ['reel', 'hurt']] as const;
const STEP: Record<string, Record<string, readonly [number, number?, number?]>> = {
  worm: { idle: [3], walk: [1], attack: [2, 17, 30], die: [2], reel: [2], strand: [1] },
  crab: { idle: [3], walk: [1], attack: [2, 20, 27], die: [2], reel: [2], heap: [1], rise: [2], burst: [1], bare: [1] },
  cultist: { idle: [4], walk: [2], attack: [2, 22, 28], die: [3], reel: [2], boom: [2, 17, 22], maw: [2, 17, 24], broken: [2] },
};
const SNAP: Record<string, readonly [number, number]> = { maw: [44, 51] };
const [name] = process.argv.slice(2);
const dir = path.resolve('godot/assets/saltfolk');
fs.mkdirSync(dir, { recursive: true });
const listsOf = (K: Kind<never>): (readonly [string, string])[] => [...FIVE, ...Object.keys(K.more ?? {}).map((m) => [m, m] as const)];
if (name === 'lists') {
  fs.writeFileSync(`${dir}/lists.json`, JSON.stringify(Object.fromEntries(Object.entries(SALTFOLK).map(([k, K]) => [`salt_${k}`, { sides: 4, lists: listsOf(K).map(([n]) => ({ name: n, fps: 30 })) }]))));
  process.exit(0);
}
const K = SALTFOLK[name] as unknown as Kind<unknown>;
const clip = (m: string): Clip<unknown> => K.clips[m as 'stand'] ?? (K.more as Record<string, Clip<unknown>>)[m];
const LISTS = listsOf(K as never);
const file = `salt_${name}`;
interface Pic { px: Px; x: number; y: number; w: number; h: number; sheet: number; sx: number; sy: number }
const pics: Pic[] = [];
const same = new Map<string, number>();
const at: number[] = [];
const count: Record<string, number> = {};
let cut = 0;
for (let v = 0; v < 4; v++) LISTS.forEach(([list, move], l) => {
  const n = clip(move).frames;
  const [st, a, b] = STEP[name][list];
  const had = new Map<number, number>();
  for (let f = 0; f < n; f++) {
    let q = f - (f % st);
    if ((a !== undefined && b !== undefined && f >= a && f <= b) || (SNAP[list] && f >= SNAP[list][0] && f <= SNAP[list][1]) || (!clip(move).loop && f === n - 1)) q = f;
    let i = had.get(q);
    if (i === undefined) {
      const px = saltFrame(name, move, q, v);
      const r = px.bounds(1) ?? { x: K.C.ax, y: K.C.ay, w: 2, h: 2 };
      if (r.x <= 0 || r.y <= 0 || r.x + r.w >= px.w || r.y + r.h >= px.h) { cut++; console.log(`CUT OFF: ${name} ${list} ${q} side ${v}`); }
      const rows: Buffer[] = [];
      for (let y = 0; y < r.h; y++) rows.push(Buffer.from(px.d.subarray(((r.y + y) * px.w + r.x) * 4, ((r.y + y) * px.w + r.x + r.w) * 4)));
      const key = `${r.x},${r.y},${r.w},${r.h}:${zlib.crc32(Buffer.concat(rows))}`;
      i = same.get(key);
      if (i === undefined) { i = pics.length; same.set(key, i); pics.push({ px, ...r, sheet: 0, sx: 0, sy: 0 }); }
      had.set(q, i);
      count[list] = (count[list] ?? 0) + 1;
    }
    at.push(v, l, f, i);
  }
});
const SHEET = 2048;
const shelves: { sheet: number; y: number; h: number; x: number }[] = [];
const high: number[] = [];
const wide: number[] = [];
for (const i of pics.map((_, k) => k).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w)) {
  const p = pics[i];
  let s = shelves.find((q) => q.h >= p.h && q.x + p.w <= SHEET);
  if (!s) {
    let k = high.findIndex((h) => h + p.h <= SHEET);
    if (k < 0) { k = high.length; high.push(0); wide.push(0); }
    s = { sheet: k, y: high[k], h: p.h, x: 0 };
    high[k] += p.h;
    shelves.push(s);
  }
  p.sheet = s.sheet; p.sx = s.x; p.sy = s.y;
  s.x += p.w;
  wide[s.sheet] = Math.max(wide[s.sheet], s.x);
}
for (const f of fs.readdirSync(dir)) if (new RegExp(`^${file}-\\d+\\.png(\\.import)?$`).test(f)) fs.rmSync(path.join(dir, f));
const pal = new Map<number, number>([[0, 0]]);
const word = (d: Uint8Array | Uint8ClampedArray, k: number): number => (d[k + 3] === 0 ? 0 : ((d[k] << 24) | (d[k + 1] << 16) | (d[k + 2] << 8) | d[k + 3]) >>> 0);
for (const p of pics) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) { const c = word(p.px.d, (y * p.px.w + x) * 4); if (!pal.has(c)) pal.set(c, pal.size); }
if (pal.size > 256) throw new Error(`${name}: ${pal.size} colours`);
const strip = Buffer.alloc(256 * 4);
for (const [c, i] of pal) strip.set([(c >>> 24) & 255, (c >>> 16) & 255, (c >>> 8) & 255, c & 255], i * 4);
fs.writeFileSync(path.join(dir, `${file}-pal.png`), encodePng(256, 1, strip));
const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
let bytes = 0;
let mem = 0;
const sheets = high.map((h, k) => {
  const w = wide[k];
  const raw = Buffer.alloc((w + 1) * h);
  for (const p of pics) if (p.sheet === k) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) raw[(p.sy + y) * (w + 1) + 1 + p.sx + x] = pal.get(word(p.px.d, ((p.y + y) * p.px.w + p.x + x) * 4)) as number;
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 0;
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
  bytes += png.length;
  mem += w * h;
  fs.writeFileSync(path.join(dir, `${file}-${k}.png`), png);
  return `${file}-${k}.png`;
});
const parts: object[] = [];
const partOf = new Map<string, number>();
const frames = pics.map((p) => {
  const q = { w: p.w / 2, h: p.h / 2, ax: (K.C.ax - p.x) / 2, ay: (K.C.ay - p.y) / 2, density: 2 };
  const key = JSON.stringify(q);
  if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(q); }
  return [p.sheet, p.sx, p.sy, p.w, p.h, partOf.get(key)];
});
fs.writeFileSync(path.join(dir, `${file}.json`), JSON.stringify({ mark: 'godot', figure: file, frames, parts, lens: [0, 1, 2, 3].map(() => LISTS.map(([, m]) => clip(m).frames)), at, sheets }));
console.log(`${name}: ${pics.length} pictures (${Object.entries(count).map(([k, v]) => `${k} ${v / 4}`).join(', ')} a side), ${pal.size} colours, ${sheets.length} sheets, IN MEMORY ${(mem / 1048576).toFixed(1)} MB, on disk ${(bytes / 1048576).toFixed(2)} MB${cut ? `, ${cut} CUT OFF` : ''}`);
