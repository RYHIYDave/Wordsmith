// THE BORROWED ARMS, BARE: one panel of their film, 308 by 195 dots, he alone on a calm floor, no light, no trail, nobody struck.
//   npx tsx tools/first/gladiator_borrowed_film.ts <folder> <trident|chain|net> <side> <slow: 0|1>     (tools/first/gladiator_borrowed_film.sh lays the panels side by side, three times as large)
// Every panel is 150 pictures (5 s). `slow` 0: he stands a moment, the four blows at the game's own pace, he stands. 1: a third of it: each blow from four pictures before it to eight after.
import fs from 'node:fs';
import type { Cam, Form } from '../../src/art/first/gladiator_paint';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { borrowed } from './gladiator_borrowed_him';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const W = 308, H = 195, [dir, what, side, slow] = process.argv.slice(2), AT: Record<string, Record<string, readonly [number, number]>> = { trident: { front: [106, 116], backL: [204, 168] }, chain: { front: [148, 118], backL: [160, 156] }, net: { front: [126, 118], backL: [180, 166] } }, [ax, ay] = AT[what][side];
/** Everything of `f` down on the floor, a little aside from the light. */
function shade(d: Uint8Array, f: Form, cam: Cam): void {
  const m = new Uint8Array(W * H), P = f.P, n = f.part.length;
  for (let t = 0; t < n; t++) {
    const [A, B, C] = [0, 1, 2].map((i) => cam.at([P[t * 9 + i * 3] + 0.25 * P[t * 9 + i * 3 + 2], P[t * 9 + i * 3 + 1] - 0.1 * P[t * 9 + i * 3 + 2], 0])), den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
    if (Math.abs(den) < 0.05) { const x = Math.round(A[0]), y = Math.round(A[1]); if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = 1; continue; }
    for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))); y <= Math.min(H - 1, Math.ceil(Math.max(A[1], B[1], C[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))); x <= Math.min(W - 1, Math.ceil(Math.max(A[0], B[0], C[0]))); x++) { const u = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / den, v = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / den; if (u >= -0.05 && v >= -0.05 && u + v <= 1.05) m[y * W + x] = 1; }
  }
  for (let i = 0; i < W * H; i++) if (m[i]) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(d[i * 4 + k] * 0.68);
}
const floor = new Uint8Array(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = ((x - ax) / 2 + y) / 45.2, v = (y - (x - ax) / 2) / 45.2, e = Math.min(u - Math.floor(u), v - Math.floor(v)), h = Math.sin(Math.floor(u) * 12.9 + Math.floor(v) * 78.2) * 43758.5, t = 3 * (h - Math.floor(h) - 0.5), k = e < 0.024 ? -6 : e < 0.05 ? 3 : 0, i = (y * W + x) * 4; floor[i] = 92 + t + k; floor[i + 1] = 89 + t + k; floor[i + 2] = 100 + t + k; floor[i + 3] = 255; }
fs.mkdirSync(dir, { recursive: true });
/** What is shown in picture `i` of the panel: a list and its picture. */
const show = (i: number): readonly [string, number] => { if (slow === '1') { const j = Math.min(49, Math.floor(i / 3)), b = Math.min(3, Math.floor(j / 12.5)); return [`${what}_chain`, [8, 38, 68, 98][b] - 4 + Math.floor(j - b * 12.5)]; } return i < 8 ? [`${what}_stand`, (i + 88) % 96] : i <= 138 ? [`${what}_chain`, i - 8] : [`${what}_stand`, i - 138]; };
let was = '', png: Buffer | null = null;
for (let i = 0; i < 150; i++) {
  const [list, f] = show(i), id = `${list}${f}`;
  if (id !== was || !png) { const d = new Uint8Array(floor), { drawn, form, cam } = borrowed(list, f, side as GfSide, { canvas: { w: W, h: H, ax, ay } }), s = drawn.px.d; shade(d, form, cam); for (let k = 0; k < W * H; k++) { const q = s[k * 4 + 3] / 255; if (q) for (let c = 0; c < 3; c++) d[k * 4 + c] = Math.round(d[k * 4 + c] * (1 - q) + s[k * 4 + c] * q); } png = encodePng(W, H, Buffer.from(d.buffer)) as Buffer; was = id; }
  fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}.png`, png);
}
