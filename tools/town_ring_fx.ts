// THE RING'S MOMENTS PAINTED ANEW (godot/scripts/town.gd _ring_moments): the signs of light that go round the wordsmith, the column over his slab, the
// master rune-stone turning and lying down, the burst as it is laid in. Every picture has today's name, size and foot (assets/town/ring_fx.json), so nothing
// of how they move is touched but when the rune lands in the slab (`lands`: townsfolk_anew_moves.ts wordAct).  npx tsx tools/town_ring_fx.ts   writes godot/assets/town_anew/ring_fx.png and .json
import fs from 'node:fs';
import { sign } from '../src/art/town_anew';
import { h2, noise } from '../src/art/solid/shapes';
import { encodePng } from './png.mjs';

type C = [number, number, number, number];
const Q = JSON.parse(fs.readFileSync('godot/assets/town/ring_fx.json', 'utf8')) as { tune: unknown; pics: { name: string; x: number; y: number; w: number; h: number; ax: number; ay: number }[] };
const HEAT: C[][] = [[[36, 150, 184, 255], [18, 92, 130, 255]], [[90, 212, 222, 255], [24, 126, 158, 255]], [[234, 255, 252, 255], [70, 196, 208, 255]]], NO: C = [0, 0, 0, 0];
const ab = Math.abs;
/** One picture's dot. */
function dot(name: string, w: number, h: number, x: number, y: number): C {
  const p = name.split(' '), n = Number(p[p.length - 1]), u = (x + 0.5 - w / 2) / (w / 2), v = -(y + 0.5 - h / 2) / (h / 2);
  if (p[0] === 'letter' || p[0] === 'big') {
    const k = p[0] === 'big' ? 0.15 : 0.2, on = (a: number, b: number): boolean => sign(n, a * 0.85, b * 1.05, k), q = HEAT[Number(p[1])];
    if (on(u, v)) return q[0];
    return p[0] === 'big' && (on(u - 2 / w, v) || on(u, v + 2 / h)) ? q[1] : NO; // (its own shade under it, no haze)
  }
  if (p[0] === 'col' || p[0] === 'rise') {
    // (blades of light, not a tube: broken in lengths, their edges torn, narrower as they go up; `rise`: so far up)
    const up = 1 - y / h, top = p[0] === 'rise' ? (n + 1) / 8 : 1, a = ab(x + 0.5 - w / 2), t = n * 0.9;
    if (up > top - 0.04 * h2(x >> 1, n, 5)) return NO;
    const reach = (1 - up) * 9 + 1.5, s = Math.floor((up * h + n * (p[0] === 'rise' ? 5 : 19)) / 11), wide = reach * (0.3 + 0.7 * h2(s, 3, 7)), side = x < w / 2 ? 0 : 1;
    if (a < 1.2) return h2(Math.floor((up * h + n * 13) / 17), 1, 9) < 0.12 + 0.5 * up ? NO : [234, 255, 252, 235];
    if (a < wide * (0.4 + 0.6 * h2(s, side, 8))) return h2(Math.floor(a / 2), s + side * 40, 10) < 0.35 + 0.5 * up ? NO : a < wide * 0.5 ? [120, 232, 234, 190] : [40, 168, 190, 130];
    void t;
    return NO;
  }
  if (p[0] === 'flash') {
    // (torn, two tones, no ring)
    const X = x + 0.5 - w / 2, Y = (y + 0.5 - h / 2) * 1.6, a = Math.atan2(Y, X), q = Math.hypot(X, Y), r = 11 + 19 * noise(a * 3.2 + 20, 1, 3) * (0.5 + 0.9 * h2(Math.floor((a + 7) * 5), 2, 4));
    return q < r * 0.45 ? [234, 255, 252, 255] : q < r * 0.75 ? [120, 232, 234, 235] : q < r ? [40, 168, 190, 190] : NO;
  }
  // THE MASTER RUNE-STONE, a slab of violet stone 13 by 19 and 5 thick, a sign of light on each face: `stone n` turning, `lay n` tipped over to lie flat
  const lay = p[0] === 'lay' ? (n / 5) * (Math.PI / 2) : 0, yaw = p[0] === 'stone' ? (n / 12) * Math.PI * 2 : 0.5, X = x + 0.5 - w / 2, Y = h / 2 - y - 0.5, el = 0.52;
  // (the eye's ray in the stone's own space: marched through a box)
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cl = Math.cos(lay), sl = Math.sin(lay), to = (a: number, b: number, c: number): number[] => {
    // (a: right on the glass, b: up on the glass, c: toward the eye)
    const z = b * Math.cos(el) + c * Math.sin(el), f = -b * Math.sin(el) + c * Math.cos(el), r = a, x1 = r * cy + f * sy, y1 = -r * sy + f * cy;
    return [x1, y1 * cl + z * sl, -y1 * sl + z * cl];
  };
  const o = to(X, Y, 40), d = to(0, 0, -1), R = [6.5, 2.6, 9.5];
  let t0 = -1e9, t1 = 1e9, ax = 0;
  for (let i = 0; i < 3; i++) { if (ab(d[i]) < 1e-6) { if (ab(o[i]) > R[i]) return NO; continue; } const a = (-R[i] - o[i]) / d[i], b = (R[i] - o[i]) / d[i], lo = Math.min(a, b), hi = Math.max(a, b); if (lo > t0) (t0 = lo), (ax = i); t1 = Math.min(t1, hi); }
  if (t0 > t1) return NO;
  const q = [0, 1, 2].map((i) => o[i] + d[i] * t0);
  if (ab(q[0]) / 6.5 + ab(q[2]) / 9.5 > 1.72) return NO; // (its corners knocked off)
  if (ax === 1) {
    if (sign(d[1] > 0 ? 0 : 3, (q[0] * (d[1] > 0 ? 1 : -1)) / 4.6, q[2] / 5.6, 0.19)) return [234, 255, 252, 255];
    const e = Math.max(ab(q[0]) / 6.5, ab(q[2]) / 9.5) > 0.82;
    return e ? [130, 136, 182, 255] : ab(d[1]) > 0.6 ? [94, 96, 150, 255] : [68, 65, 120, 255];
  }
  return ax === 2 ? [174, 180, 208, 255] : [49, 44, 94, 255];
}
const W = 512, pics: unknown[] = [];
let X = 0, Y = 0, row = 0;
for (const p of [...Q.pics].sort((a, b) => b.h - a.h || a.x - b.x)) { if (X + p.w > W) (X = 0), (Y += row + 1), (row = 0); (p as any).nx = X; (p as any).ny = Y; X += p.w + 1; row = Math.max(row, p.h); }
const H = Y + row, o = new Uint8Array(W * H * 4);
for (const p of Q.pics as any[]) { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) o.set(dot(p.name, p.w, p.h, x, y), ((p.ny + y) * W + p.nx + x) * 4); const { nx, ny, ...rest } = p; pics.push({ ...rest, x: nx, y: ny }); }
fs.writeFileSync('godot/assets/town_anew/ring_fx.png', encodePng(W, H, o));
fs.writeFileSync('godot/assets/town_anew/ring_fx.json', JSON.stringify({ tune: { ...(Q.tune as object), lands: 5.2 }, pics }));
console.log(`ring_fx ${W} x ${H}, ${pics.length} pictures`);
