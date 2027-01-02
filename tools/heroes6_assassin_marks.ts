// THE ASSASSIN'S MARKS ALONE, painted anew into his things (assassin_anew-things.png and the two lists `marks` and `tally` of assassin_anew.json), everything else there left dot for dot:
//   node --import tsx tools/heroes6_assassin_marks.ts
// A whole bake (heroes6_assassin_bake.ts) lays the same pictures; this one only saves the painting of his eight sides.
import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { MARK, TALLY, paintMarks, paintTally } from '../src/art/heroes6/assassin_fx';
import type { Px } from '../src/engine/px';

const F = 'godot/assets/heroes/assassin_anew', p = readFileSync(`${F}-things.png`), w = p.readUInt32BE(16), h = p.readUInt32BE(20), parts: Buffer[] = [];
for (let i = 8; i < p.length; ) { const n = p.readUInt32BE(i); if (p.toString('latin1', i + 4, i + 8) === 'IDAT') parts.push(p.subarray(i + 8, i + 8 + n)); i += n + 12; }
const r = inflateSync(Buffer.concat(parts)), D = JSON.parse(readFileSync(`${F}.json`, 'utf8')), T = D.things as Record<string, { at: number[][]; lit?: number[][]; what: string }>;
let d = new Uint8Array(w * h * 4);
for (let y = 0; y < h; y++) { if (r[y * (w * 4 + 1)] !== 0) throw new Error('not a sheet of this bake'); d.set(r.subarray(y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1)), y * w * 4); }
// (the old ones off the sheet; what is then empty at its foot is cut away, and the new ones go under what stays)
for (const q of [...T.marks.at, ...T.tally.at, ...T.tally.lit!]) for (let y = 0; y < q[3]; y++) d.fill(0, ((q[1] + y) * w + q[0]) * 4, ((q[1] + y) * w + q[0] + q[2]) * 4);
let top = h;
while (top > 0 && d.subarray((top - 1) * w * 4, top * w * 4).every((v) => !v)) top--;
let x = 0, y = top, tall = 0;
const grown = new Uint8Array(w * (top + 200) * 4);
grown.set(d.subarray(0, top * w * 4)); d = grown;
const put = (px: Px, ax: number, ay: number): number[] => {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let Y = 0; Y < px.h; Y++) for (let X = 0; X < px.w; X++) if (px.has(X, Y)) { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  const W = x1 - x0 + 1, H = y1 - y0 + 1;
  if (x + W > w) { x = 0; y += tall; tall = 0; }
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const k = ((Y + y0) * px.w + X + x0) * 4; if (px.d[k + 3]) d.set(px.d.subarray(k, k + 4), ((y + Y) * w + x + X) * 4); }
  const o = [x, y, W, H, ax - x0, ay - y0];
  x += W; tall = Math.max(tall, H);
  return o;
};
const all = (n: number, f: (n: number) => Px, ax: number, ay: number): number[][] => Array.from({ length: n }, (_, i) => put(f(i + 1), ax, ay));
T.marks = { what: 'one to ten cuts on somebody; its middle on his breast', at: all(MARK.most, paintMarks, MARK.ax, MARK.ay) };
T.tally = { what: T.tally.what, at: all(TALLY.most, (n) => paintTally(n), TALLY.w / 2, TALLY.ay), lit: all(TALLY.most, (n) => paintTally(n, true), TALLY.w / 2, TALLY.ay) };
const high = y + tall, raw = Buffer.alloc((w * 4 + 1) * high);
for (let Y = 0; Y < high; Y++) raw.set(d.subarray(Y * w * 4, (Y + 1) * w * 4), Y * (w * 4 + 1) + 1);
const part = (t: string, data: Buffer): Buffer => { const o = Buffer.alloc(data.length + 12); o.writeUInt32BE(data.length, 0); o.write(t, 4, 'latin1'); data.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + data.length)), 8 + data.length); return o; }, hd = Buffer.alloc(13);
hd.writeUInt32BE(w, 0); hd.writeUInt32BE(high, 4); hd[8] = 8; hd[9] = 6;
writeFileSync(`${F}-things.png`, Buffer.concat([p.subarray(0, 8), part('IHDR', hd), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))]));
writeFileSync(`${F}.json`, JSON.stringify(D));
console.log(`THE ASSASSIN'S MARKS: ${w} x ${h} is ${w} x ${high}`);
