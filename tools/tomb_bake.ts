// THE PYRAMID'S FIVE BAKED, ONE BYTE A DOT: node --import tsx tools/tomb_bake.ts <kind> [out dir]
// godot/assets/tombfolk/<kind>-<n>.png: a grey picture whose every dot is a number, which of the figure's own colours it is (0: clear);
// <kind>-pal.png: those colours, 256 at most, with how clear each is; <kind>.json: for every move its frames, its hit, how far it carries, how
// many frames each picture is held, and for every side its pictures; and every picture's place: sheet, x, y, w, h, and from its foot point.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { TOMB, tombFrame } from '../src/art/tomb_looks';
import type { TombKind } from '../src/art/tomb_looks';
import { encodePng } from './png.mjs';

const [name, out = 'godot/assets/tombfolk'] = process.argv.slice(2);
const K = TOMB[name] as unknown as TombKind<unknown>;
fs.mkdirSync(out, { recursive: true });
const colours = new Map<number, number>([[0, 0]]);
interface Pic { w: number; h: number; x: number; y: number; d: Uint8Array; sheet: number; sx: number; sy: number }
const pics: Pic[] = [];
const same = new Map<string, number>();
const moves: Record<string, unknown> = {};
let cut = 0;
for (const [m, c] of Object.entries(K.clips)) {
  const hold = K.hold[m] ?? 1;
  const sharp = K.sharp?.[m] ?? [-1, -1];
  // (which frame's picture each frame shows)
  const shows = Array.from({ length: c.frames }, (_, f) => (f >= sharp[0] && f <= sharp[1]) || (!c.loop && f === c.frames - 1) ? f : f - (f % hold));
  const sides: Record<string, number[]> = {};
  for (const s of K.sides?.[m] ?? [0, 1, 2, 3]) {
    const had = new Map<number, number>();
    sides[s] = shows.map((q) => {
      const old = had.get(q);
      if (old !== undefined) return old;
      const px = tombFrame(name, m, q, s);
      let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
      for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) [x0, y0, x1, y1] = [K.C.ax, K.C.ay, K.C.ax, K.C.ay];
      if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) { cut++; console.log(`CUT: ${name} ${m} ${q} side ${s}`); }
      const [w, h] = [x1 - x0 + 1, y1 - y0 + 1];
      const d = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const o = ((y + y0) * px.w + x + x0) * 4;
        if (!px.d[o + 3]) continue;
        const v = px.d[o] * 0x1000000 + (px.d[o + 1] << 16) + (px.d[o + 2] << 8) + px.d[o + 3];
        let n = colours.get(v);
        if (n === undefined) { n = colours.size; colours.set(v, n); }
        d[y * w + x] = n;
      }
      const key = `${x0},${y0},${w}:${zlib.crc32(d)}`;
      let i = same.get(key);
      if (i === undefined) { i = pics.length; same.set(key, i); pics.push({ w, h, x: x0 - K.C.ax, y: y0 - K.C.ay, d, sheet: 0, sx: 0, sy: 0 }); }
      had.set(q, i);
      return i;
    });
  }
  moves[m] = { frames: c.frames, loop: !!c.loop, ...(c.hit !== undefined ? { hit: c.hit } : {}), ...(c.carry && !c.loop ? { carry: Array.from({ length: c.frames }, (_, f) => Math.round((c.carry as (f: number) => readonly [number, number])(f)[0] * 100) / 100) } : {}), ...(c.carry && c.loop ? { pace: c.carry(1)[0] } : {}), sides };
}
if (colours.size > 256) throw new Error(`${name}: ${colours.size} colours`);
// laid tallest first, in shelves, on sheets as wide as is needed and no more
const total = pics.reduce((a, p) => a + (p.w + 1) * (p.h + 1), 0);
type Sheets = { shelves: { y: number; h: number; x: number }[]; high: number }[];
const least = Math.max(...pics.map((p) => p.w + 1));
/** (all of them laid on sheets `W` wide) */
function laid(W: number): Sheets {
  const sheets: Sheets = [];
  for (const p of [...pics].sort((a, b) => b.h - a.h || b.w - a.w)) {
    let done = false;
    for (let s = 0; s < sheets.length && !done; s++) {
      const S = sheets[s];
      let shelf = S.shelves.find((q) => q.h >= p.h + 1 && q.x + p.w + 1 <= W);
      if (!shelf && S.high + p.h + 1 <= 4096) { shelf = { y: S.high, h: p.h + 1, x: 0 }; S.shelves.push(shelf); S.high += p.h + 1; }
      if (shelf) { [p.sheet, p.sx, p.sy] = [s, shelf.x, shelf.y]; shelf.x += p.w + 1; done = true; }
    }
    if (!done) { sheets.push({ shelves: [{ y: 0, h: p.h + 1, x: p.w + 1 }], high: p.h + 1 }); [p.sheet, p.sx, p.sy] = [sheets.length - 1, 0, 0]; }
  }
  return sheets;
}
// (of the widths there are, the one that wastes least)
const wide = 2 ** Math.ceil(Math.log2(Math.sqrt(total)));
const cost = (w: number): number => { const S = laid(w); return S.reduce((a, q) => a + q.high, 0) * w + S.length * 65536; };
const W = [wide / 2, wide, wide * 0.75, wide * 1.5, 4096].map((w) => Math.min(4096, Math.max(least, w))).sort((a, b) => cost(a) - cost(b))[0];
const sheets = laid(W);
/** A grey picture, eight bits a dot. */
function grey(w: number, h: number, d: Uint8Array): Buffer {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const chunk = (t: string, b: Buffer): Buffer => { const q = Buffer.concat([Buffer.from(t), b]); const o = Buffer.alloc(q.length + 8); o.writeUInt32BE(b.length, 0); q.copy(o, 4); o.writeUInt32BE(zlib.crc32(q) >>> 0, q.length + 4); return o; };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
for (const f of fs.readdirSync(out)) if (new RegExp(`^${name}-(\\d+|pal)\\.png$`).test(f)) fs.unlinkSync(`${out}/${f}`);
let bytes = 0;
let disk = 0;
sheets.forEach((S, s) => {
  const d = new Uint8Array(W * S.high);
  for (const p of pics) if (p.sheet === s) for (let y = 0; y < p.h; y++) d.set(p.d.subarray(y * p.w, (y + 1) * p.w), (p.sy + y) * W + p.sx);
  const b = grey(W, S.high, d);
  fs.writeFileSync(`${out}/${name}-${s}.png`, b);
  bytes += W * S.high;
  disk += b.length;
});
const pal = Buffer.alloc(256 * 4);
for (const [v, n] of colours) { pal[n * 4] = Math.floor(v / 0x1000000); pal[n * 4 + 1] = (v / 65536) & 255; pal[n * 4 + 2] = (v >> 8) & 255; pal[n * 4 + 3] = n ? v % 256 : 0; }
fs.writeFileSync(`${out}/${name}-pal.png`, encodePng(256, 1, pal));
const js = JSON.stringify({ sheets: sheets.length, moves, pics: pics.map((p) => [p.sheet, p.sx, p.sy, p.w, p.h, p.x, p.y]) });
fs.writeFileSync(`${out}/${name}.json`, js);
console.log(`BAKED ${name}: ${pics.length} pictures, ${sheets.length} sheets ${W} wide, ${colours.size} colours, ${(bytes / 1048576).toFixed(2)} MB in memory, ${((disk + js.length) / 1048576).toFixed(2)} MB on disk${cut ? `, ${cut} CUT` : ''}`);
