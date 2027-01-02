// TODAY'S WARRIOR, CUT OUT, for the page now and new: his pictures as the game has them baked (godot/assets/heroes/warrior-moves), his scarf's two ends hung and moved by the game's own
// rules for them (src/engine/tails.ts), the friend's light round both. One dot to a dot.
//   npx tsx tools/first/warrior_now.ts <folder>      -> now_<what>_<side>.png, and what it prints: where the floor point under him lies on each
import fs from 'node:fs';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
import { edge } from '../../src/art/kit';
import { FRIEND_RIM } from '../../src/art/hero3_knight';
import { WA_TAILS } from '../../src/art/warrior_anew';
import { Px } from '../../src/engine/px';
import { TAIL_PATCH, Tails } from '../../src/engine/tails';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

/** A baked sheet, read: eight bits a channel or a list of colours. */
function decode(b: Buffer): { w: number; h: number; d: Uint8Array } {
  let w = 0, h = 0, kind = 0, pal = Buffer.alloc(0), clear = Buffer.alloc(0);
  const parts: Buffer[] = [];
  for (let i = 8; i < b.length;) { const n = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8), q = b.subarray(i + 8, i + 8 + n); if (t === 'IHDR') { w = q.readUInt32BE(0); h = q.readUInt32BE(4); kind = q[9]; if (q[8] !== 8) throw new Error('eight bits only'); } if (t === 'PLTE') pal = Buffer.from(q); if (t === 'tRNS') clear = Buffer.from(q); if (t === 'IDAT') parts.push(q); i += n + 12; }
  const raw = inflateSync(Buffer.concat(parts)), c = ({ 3: 1, 6: 4, 2: 3 } as Record<number, number>)[kind], row = w * c, d = new Uint8Array(w * h * 4), line = new Uint8Array(row), was = new Uint8Array(row);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) { const v = raw[y * (row + 1) + 1 + x], a = x >= c ? line[x - c] : 0, u = was[x], e = x >= c ? was[x - c] : 0, p = a + u - e, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - e); line[x] = v + (f === 1 ? a : f === 2 ? u : f === 3 ? (a + u) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? u : e) : 0); }
    for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) d[(y * w + x) * 4 + k] = kind === 3 ? (k < 3 ? pal[line[x] * 3 + k] : line[x] < clear.length ? clear[line[x]] : 255) : k < c ? line[x * c + k] : 255;
    was.set(line);
  }
  return { w, h, d };
}
const dir = process.argv[2] ?? '.', A = path.join(path.dirname(process.argv[1]), '../../godot/assets/heroes/');
fs.mkdirSync(dir, { recursive: true });
const J = JSON.parse(fs.readFileSync(A + 'warrior-moves.json', 'utf8')), sheets = (J.sheets as string[]).map((n) => decode(fs.readFileSync(A + n)));
const SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
/** Which way each side goes on the screen, in the game's own dots for a length (two of the picture's). */
const WAY: Record<string, [number, number]> = { front: [0.408, 0.204], back: [0.408, -0.204], toward: [0, 0.289], frontL: [-0.408, 0.204], sideL: [-0.577, 0], backL: [-0.408, -0.204], away: [0, -0.289], side: [0.577, 0] };
const at = new Map<string, number>();
{ const k = (J.keys as { place: string; at: number[] }[]).find((q) => q.place === 'dungeon')!; for (let i = 0; i < k.at.length; i += 4) at.set(`${k.at[i]}:${k.at[i + 1]}:${k.at[i + 2]}`, k.at[i + 3]); }
const town = new Map<string, number>();
{ const k = (J.keys as { place: string; at: number[] }[]).find((q) => q.place === 'town')!; for (let i = 0; i < k.at.length; i += 4) town.set(`${k.at[i]}:${k.at[i + 1]}:${k.at[i + 2]}`, k.at[i + 3]); }
const N: Record<string, [number, number]> = { stand: [0, 60], run: [2, 15], town: [0, 12] };
const list: [string, number, string][] = [['stand', 0, 'frontL'], ['stand', 0, 'front'], ['stand', 0, 'backL'], ['stand', 0, 'sideL'], ['run', 0, 'frontL'], ['run', 0, 'sideL'], ['run', 0, 'front'], ['town', 0, 'frontL'], ['town', 0, 'front']];
for (const [what, f, side] of list) {
  const [l, n] = N[what], frames = what === 'town' ? town : at, s = SIDES.indexOf(side as (typeof SIDES)[number]), pic = (i: number) => J.frames[frames.get(`${s}:${l}:${((i % n) + n) % n}`)!], fps = what === 'town' ? 6 : 30;
  const tails = new Tails(WA_TAILS), face = side.endsWith('L') ? -1 : 1, pace = what === 'run' ? 180 : 0, W = 260, H = 240, ax = 130, ay = 170;
  let part = J.parts[0];
  // (three seconds of it first, so that his scarf lies as it does in the game)
  for (let i = -90; i <= 0; i++) { const q = pic(f + Math.round((i / 30) * fps)); part = J.parts[q[5]]; const x = (WAY[side][0] * pace * i) / 30, y = (WAY[side][1] * pace * i) / 30; tails.step(1 / 30, part.tails, part.ax, part.ay, face, x, y); }
  const out = new Px(W, H), d = out.d, q = pic(f), im = sheets[q[0]];
  const lay = (over: boolean): void => { const buf = new Uint8ClampedArray(TAIL_PATCH.w * TAIL_PATCH.h * 4); if (!tails.paint(buf, over)) return; for (let y = 0; y < TAIL_PATCH.h; y++) for (let x = 0; x < TAIL_PATCH.w; x++) { const i = (y * TAIL_PATCH.w + x) * 4, X = ax - TAIL_PATCH.hw + x, Y = ay - TAIL_PATCH.up + y; if (buf[i + 3] < 128 || X < 0 || Y < 0 || X >= W || Y >= H) continue; const o = (Y * W + X) * 4; for (let c = 0; c < 4; c++) d[o + c] = c === 3 ? 255 : buf[i + c]; } };
  lay(false);
  // (what the sheet has of the light round him is taken off, and laid round him and his scarf together)
  for (let y = 0; y < q[4]; y++) for (let x = 0; x < q[3]; x++) { const i = ((q[2] + y) * im.w + q[1] + x) * 4; if (im.d[i + 3] < 250) continue; const o = ((ay - part.ay * 2 + y) * W + ax - part.ax * 2 + x) * 4; for (let c = 0; c < 4; c++) d[o + c] = im.d[i + c]; }
  lay(true);
  edge(out, FRIEND_RIM);
  let [x0, y0, x1, y1] = [W, H, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y + y0) * W + x0) * 4, w * 4).copy(b, y * w * 4);
  fs.writeFileSync(path.join(dir, `now_${what}_${side}.png`), encodePng(w, h, b));
  console.log(`now_${what}_${side}.png ${w} ${h} floor ${ax - x0} ${ay - y0}`);
}
