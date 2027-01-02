// THE BORROWED ARMS, BARE: one piece of their film, 310 by 170 dots, he alone on a calm floor, no light, no trail, nobody struck. Standing he fills more than half of its height, and nothing of him or what he holds leaves it: where
// a weapon goes higher than the picture is, the picture goes along, slowly.
//   npx tsx tools/first/gladiator_borrowed_film.ts <folder> <trident|chain|net> <side>     (tools/first/gladiator_borrowed_film.sh puts the pieces one after the other, six times as large)
// Every piece is 147 pictures (4.9 s): he stands a moment, the four blows at the game's own pace, he stands.
import fs from 'node:fs';
import type { Cam, Form } from '../../src/art/first/gladiator_paint';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { borrowed } from './gladiator_borrowed_him';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
/** What is painted, and the picture cut out of it. */
const W = 420, H = 300, ax = 210, ay = 190, w = 310, h = 170, N = 147, [dir, what, side] = process.argv.slice(2);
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
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = ((x - ax) / 2 + y) / 45.2, v = (y - (x - ax) / 2) / 45.2, e = Math.min(u - Math.floor(u), v - Math.floor(v)), q = Math.sin(Math.floor(u) * 12.9 + Math.floor(v) * 78.2) * 43758.5, t = 3 * (q - Math.floor(q) - 0.5), k = e < 0.024 ? -6 : e < 0.05 ? 3 : 0, i = (y * W + x) * 4; floor[i] = 92 + t + k; floor[i + 1] = 89 + t + k; floor[i + 2] = 100 + t + k; floor[i + 3] = 255; }
fs.mkdirSync(dir, { recursive: true });
const show = (i: number): readonly [string, number] => (i < 8 ? [`${what}_stand`, (i + 88) % 96] : i <= 138 ? [`${what}_chain`, i - 8] : [`${what}_stand`, i - 138]), all: Uint8Array[] = [], box: number[][] = [];
for (let i = 0; i < N; i++) {
  const [list, f] = show(i), d = new Uint8Array(floor), { drawn, form, cam } = borrowed(list, f, side as GfSide, { canvas: { w: W, h: H, ax, ay } }), s = drawn.px.d, b = [W, 0, H, 0]; shade(d, form, cam);
  for (let k = 0; k < W * H; k++) { const q = s[k * 4 + 3] / 255; if (!q) continue; const x = k % W, y = Math.floor(k / W); b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); for (let c = 0; c < 3; c++) d[k * 4 + c] = Math.round(d[k * 4 + c] * (1 - q) + s[k * 4 + c] * q); }
  all.push(d); box.push(b);
}
/** Where the picture is cut out, along one way: still if all of it goes in so; else as even a way as leaves nothing out. */
const way = (lo: number[], hi: number[], size: number): number[] => {
  const least = hi.map((v) => v + 4 - size), most = lo.map((v) => v - 3), a = Math.max(...least), z = Math.min(...most); if (a <= z) return lo.map(() => Math.round((a + z) / 2));
  let o = lo.map((_, i) => (least[i] + most[i]) / 2); for (let r = 0; r < 4000; r++) o = o.map((_, i) => Math.max(least[i], Math.min(most[i], (o[Math.max(0, i - 1)] + o[Math.min(N - 1, i + 1)]) / 2))); return o.map(Math.round);
};
const X = way(box.map((b) => b[0]), box.map((b) => b[1]), w), Y = way(box.map((b) => b[2]), box.map((b) => b[3]), h), high = box[0][3] - box[0][2] + 1;
let out = 0; box.forEach((b, i) => { if (b[0] < X[i] || b[1] >= X[i] + w || b[2] < Y[i] || b[3] >= Y[i] + h) out++; });
all.forEach((d, i) => { const o = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) o.set(d.subarray(((Y[i] + y) * W + X[i]) * 4, ((Y[i] + y) * W + X[i] + w) * 4), y * w * 4); fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}.png`, encodePng(w, h, Buffer.from(o.buffer)) as Buffer); });
console.log(`${what} ${side}: standing he is ${Math.round((high / h) * 100)}% of its height; something cut off in ${out} of ${N} pictures; the picture moves ${Math.max(...X) - Math.min(...X)} across, ${Math.max(...Y) - Math.min(...Y)} up`);
