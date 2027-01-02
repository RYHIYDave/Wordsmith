// HIS TAPS, BARE AND CLOSE: one panel of a film, 211 by 195 dots, he alone on a calm floor, the smear of the blade itself, no light, no flash (as he was: the trail he has in the game), nobody struck.   npx tsx tools/first/gladiator_slash_film.ts <folder> <chain|two_chain> <side> <from> <to> <times each picture is shown> <part> <of>
// tools/first/gladiator_slash_film.sh lays the panels side by side, three times as large.
import fs from 'node:fs';
import { paintGladiator } from '../../src/art/first/gladiator';
import { CROWD } from '../../src/art/first/gladiator_crowd';
import type { Cam, Form } from '../../src/art/first/gladiator_paint';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { poseAt } from '../../src/art/first/gladiator_keys';
import { sweepsOf } from '../../src/art/first/gladiator_air';
import { clothOf } from './gladiator_him';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const W = 211, H = 195, [dir, move, side, a, b, times, part, of] = process.argv.slice(2), AT: Record<string, readonly [number, number]> = { front: [84, 140], backL: [122, 158], frontL: [127, 140], away: [105, 165] };
const [ax, ay] = AT[side];
/** Everything of `f` down on the floor, a little aside from the light. */
function shade(d: Uint8Array, f: Form, cam: Cam): void {
  const m = new Uint8Array(W * H), P = f.P, n = f.part.length;
  for (let t = 0; t < n; t++) {
    if (f.names[f.part[t]].startsWith('smear')) continue;
    const q = [0, 1, 2].map((i) => cam.at([P[t * 9 + i * 3] + 0.25 * P[t * 9 + i * 3 + 2], P[t * 9 + i * 3 + 1] - 0.1 * P[t * 9 + i * 3 + 2], 0])), [A, B, C] = q, den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
    if (Math.abs(den) < 0.05) { const x = Math.round(A[0]), y = Math.round(A[1]); if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = 1; continue; }
    for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))); y <= Math.min(H - 1, Math.ceil(Math.max(A[1], B[1], C[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))); x <= Math.min(W - 1, Math.ceil(Math.max(A[0], B[0], C[0]))); x++) { const u = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / den, v = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / den; if (u >= -0.05 && v >= -0.05 && u + v <= 1.05) m[y * W + x] = 1; }
  }
  for (let i = 0; i < W * H; i++) if (m[i]) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(d[i * 4 + k] * 0.68);
}
const floor = new Uint8Array(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = ((x - ax) / 2 + y) / 45.2, v = (y - (x - ax) / 2) / 45.2, e = Math.min(u - Math.floor(u), v - Math.floor(v)), h = Math.sin(Math.floor(u) * 12.9 + Math.floor(v) * 78.2) * 43758.5, t = 3 * (h - Math.floor(h) - 0.5), k = e < 0.024 ? -6 : e < 0.05 ? 3 : 0, i = (y * W + x) * 4; floor[i] = 92 + t + k; floor[i + 1] = 89 + t + k; floor[i + 2] = 100 + t + k; floor[i + 3] = 255; }
fs.mkdirSync(dir, { recursive: true });
const m = CROWD[move], hits = m.order as readonly number[];
// (him as he was, in a folder without the smear: the trail he has in the game)
const smear: ((fm: Form, name: string, mv: typeof m, f: number) => void) | null = fs.existsSync(new URL('../../src/art/first/gladiator_smear.ts', import.meta.url)) ? (await import('../../src/art/first/gladiator_smear')).smear : null;
for (let f = Number(a) + Number(part); f <= Number(b); f += Number(of)) {
  const g = Math.min(m.n, Math.max(0, f)), d = new Uint8Array(floor), { drawn, form, cam } = paintGladiator(poseAt(m, g), side as GfSide, { loose: clothOf(move, g), eyes: 1, canvas: { w: W, h: H, ax, ay }, with: (fm) => smear?.(fm, move, m, g) }), s = drawn.px.d;
  shade(d, form, cam);
  for (let i = 0; i < W * H; i++) { const q = s[i * 4 + 3] / 255; if (q) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(d[i * 4 + k] * (1 - q) + s[i * 4 + k] * q); }
  if (!smear) hits.forEach((h, k) => { const t = sweepsOf(`${move.replace('chain', '')}tap${k + 1}`, g - h + 8, cam, drawn.z).d; for (let i = 0; i < W * H; i++) if (t[i * 4 + 3]) for (let c = 0; c < 3; c++) d[i * 4 + c] = t[i * 4 + c]; });
  const png = encodePng(W, H, Buffer.from(d.buffer));
  for (let r = 0; r < Number(times); r++) fs.writeFileSync(`${dir}/${String((f - Number(a)) * Number(times) + r).padStart(4, '0')}.png`, png);
}
