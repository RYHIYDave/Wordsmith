// ONE MOVE OF HER DEAD COURT (src/art/necro_dead_court_moves.ts) as a sheet of its pictures, their floor's points in one grid: for whoever draws them.
//   node --import tsx tools/necro_dead_court_strip.ts <out.png> <kind> <list> <side> [every n-th, or: 0,3,6] [how many in a row] [how many times larger] [left,right,up,down of the floor's point]
import { writeFileSync } from 'node:fs';
import { COURT_LOOK, COURT_PALETTE } from '../src/art/necro_dead_court';
import type { Kind } from '../src/art/necro_dead_court';
import { courtLists } from '../src/art/necro_dead_court_moves';
import { paintSoft } from '../src/art/necro_court_paint';
import { encodePng } from './png.mjs';

const [out, kind, list, side, ev = '1', row = '8', zz = '3', room = '52,52,96,30'] = process.argv.slice(2), L = courtLists(kind as Kind)[list], v = Number(side), Z = Number(zz), [l, r, u, d] = room.split(',').map(Number), W = l + r, H = u + d;
const is = ev.includes(',') ? ev.split(',').map(Number) : Array.from({ length: L.n }, (_, i) => i).filter((i) => i % Number(ev) === 0), C = Math.min(Number(row), is.length), R = Math.ceil(is.length / C), px = new Uint8Array(W * C * Z * H * R * Z * 4);
for (let q = 0; q < px.length; q += 4) { px[q] = 58; px[q + 1] = 57; px[q + 2] = 70; px[q + 3] = 255; }
is.forEach((i, k) => {
  const p = paintSoft(L.draw(i, v), v, COURT_LOOK), x0 = (k % C) * W + l, y0 = Math.floor(k / C) * H + u;
  // (the floor under him: a line; the picture's number: so many dots along it)
  const dot = (x: number, y: number, c: readonly number[]): void => { if (x < 0 || y < 0 || x >= W * C || y >= H * R) return; for (let b = 0; b < Z; b++) for (let a = 0; a < Z; a++) { const q = ((y * Z + b) * W * C * Z + x * Z + a) * 4, k2 = c[3] / 255; for (let e = 0; e < 3; e++) px[q + e] = Math.round(px[q + e] * (1 - k2) + c[e] * k2); } };
  for (let x = -l; x < r; x++) dot(x0 + x, y0, [84, 82, 100, 255]);
  for (let y = 0; y < H; y++) dot((k % C) * W, Math.floor(k / C) * H + y, [84, 82, 100, 255]);
  for (let n = 0; n < i; n++) dot((k % C) * W + 3 + n * 2, Math.floor(k / C) * H + 2, L.hit === i ? [255, 120, 160, 255] : [150, 148, 168, 255]);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.d[y * p.w + x]; if (c && x + p.x >= -l && x + p.x < r) dot(x0 + x + p.x, y0 + y + p.y, COURT_PALETTE[c]); }
});
writeFileSync(out, Buffer.from(encodePng(W * C * Z, H * R * Z, px)));
console.log(`${kind} ${list} side ${side}: ${is.length} of ${L.n} pictures, ${W * C * Z} x ${H * R * Z}`);
