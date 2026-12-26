// WHAT HIS FIGHT WITH ONE GREAT ARM HAS ABOUT IT, IN THE ONE SKIN (godot/scripts/flesh_onearm_fx.gd, off): the hand that walks, the very hand that was on his arm; it struck down; the hand that
// reaches out of a body as it swells; the rib as large as it is in his fist: flying, standing, broken.
//   npx tsx tools/flesh_onearm_props.ts [sheet]     -> godot/assets/fx/oneprops.png (one byte a dot), oneprops_ink.png, oneprops.json {films: {name: [first picture, how many]}, pics: [[x, y, w, h, from its
//     point, from its point], ...]}: a film of the same name as one of the fight's own (fleshfight.json) stands in its place. `sheet`: a picture of them to look at, there, and nothing else
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { BIG } from '../src/art/fleshmancer_fight_moves';
import { asFlesh, handNow } from '../src/art/fleshmancer_hand';
import { fleshLimb, fleshOf } from '../src/art/fleshmancer_flesh';
import { boneOf, greatRib, paintProp, stitch, wrap } from '../src/art/fleshmancer_fight';
import type { PropStuffs } from '../src/art/fleshmancer_fight';
import { paintRobed } from '../src/art/fleshmancer_dead_anew';
import type { Solid7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { hash } from '../src/art/kit';
import { add, cross, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
type Pic = { px: Px; ax: number; ay: number };
const films: Record<string, Pic[]> = {};
const C = { w: 420, h: 380, ax: 210, ay: 270 };
const prop = (side: keyof typeof EIGHT_VIEW, make: (b: Solid7, m: PropStuffs) => void, k = BIG): Pic => ({ px: paintProp(C, EIGHT_VIEW[side], (b, m) => { asFlesh(b); make(b, m); }, true, k).px, ax: C.ax, ay: C.ay });
const smooth = (k: number): number => { const v = Math.max(0, Math.min(1, k)); return v * v * (3 - 2 * v); };
const at = (p: V3, ...a: (V3 | number)[]): V3 => { let q = p; for (let i = 0; i < a.length; i += 2) q = add(q, mul(a[i] as V3, a[i + 1] as number)); return q; };

/** THE HAND THAT WALKS, his own of a moment ago: on its finger ends, the rest of its arm behind it like a neck cut short: a broken bone, the seam it was sewn on by, a strip of the robe. `ph`: its
 *  step; `up`: reared, its two foremost fingers over it. */
function walks(b: Solid7, m: PropStuffs, ph: number, up = 0): void {
  const B = 26, z = 27 + 9 * up + 1.4 * Math.cos(2 * ph), w: V3 = [-12 - 4 * up, 1.5 * Math.sin(ph), z + 3 - 8 * up], d = norm([1, 0, -0.12 + 0.85 * up]), n = norm([0.12 - 0.85 * up, 0.12 * Math.sin(ph), 1]);
  const tips = [0, 1, 2, 3].map((i): V3 => {
    const v = (1.5 - i) / 1.5, a = ph + i * 1.9, lift = Math.max(0, Math.cos(a)) * 7, fore = up * (i === 1 || i === 2 ? 1 : 0.15);
    return [w[0] + 41 - 9 * Math.abs(v) + 10 * Math.sin(a) - 5 * fore, -v * 30, lift + 48 * fore];
  });
  tips.push([w[0] + 8 + 8 * Math.sin(ph + 2.2), -34, Math.max(0, Math.cos(ph + 2.2)) * 7]);
  handNow(b, 'ghand', { w, d, n, big: B, side: 1, how: { tips }, spread: 1.1 });
  const e = [w, at(w, d, -6, [0, 0, 1], 3.5), at(w, d, -11.5, [0, 0, 1], 10), at(w, d, -14, [0, 0, 1], 17.5)];
  const P = fleshLimb(b, 'stump', e, [7.6, 8.6, 8.8, 7.2], [1, 0, 0.2], 9, 8, { cuts: [], whose: [1], shut: true, veins: false });
  boneOf(b, 'ulna', m.bone, P[5], at(e[3], norm(sub(e[3], e[2])), 9), 2.8, 2.1);
  boneOf(b, 'radius', m.bone, at(P[5], [0, 1, 0], 3), at(e[3], norm(sub(e[3], e[2])), 5, [0, 1, 0], 4), 2.2, 1.5);
  wrap(b, 'strip', m.robe, P as V3[], 3, 9.8, [0, 1, 0], 2.6);
  const F = fleshOf(b), v = norm(sub(P[6], P[4])), s: V3 = [0, 1, 0], u = norm(cross(s, v));
  for (let k = 0; k < 6; k++) { const g = (k / 6) * Math.PI * 2 + 0.3, o = norm(at(mul(u, Math.cos(g)), s, Math.sin(g))); stitch(b, F.thread, at(P[6], o, 8.6), v, o, 3.4, 0.6); }
  // (what is left of the robe's strip trails after it)
  for (let i = 0; i < 3; i++) { const q = (i - 1) * 4, k = 9 + 5 * hash(i, 3, 1), y = 2.2 * Math.sin(ph + i * 2); b.loft(`rag${i}`, m.robe, [[at(e[3], s, q - 1.6), at(e[3], s, q + 1.6)], [at(e[3], s, q * 1.2 - 1.4 + y * 0.5, d, -k * 0.6, [0, 0, 1], -3 - i), at(e[3], s, q * 1.2 + 1.4 + y * 0.5, d, -k * 0.6, [0, 0, 1], -4 - i)], [at(e[3], s, q * 1.5 + y, d, -k * 1.3, [0, 0, 1], -9 - 2 * i), at(e[3], s, q * 1.5 + 0.6 + y, d, -k * 1.3, [0, 0, 1], -9.6 - 2 * i)]], { open: true }); }
}
SIDES.forEach((side, si) => {
  films[`run${si}`] = Array.from({ length: 8 }, (_, k) => prop(side, (b, m) => walks(b, m, (k / 8) * Math.PI * 2)));
  films[`claw${si}`] = [0.15, 0.5, 0.85, 1.0, 1.02, 0.0, 0.0, 0.12].map((up, k) => prop(side, (b, m) => walks(b, m, 1.2 + k * 0.1, up)));
});
// (struck down under his own: on its back, its fingers drawn in by and by)
films.crushed = [0, 1, 2].map((k) => prop('front', (b, m) => {
  handNow(b, 'ghand', { w: [-14, -8, 9 - 1.5 * k], d: [1, 0.35, -0.02], n: [0.05, 0.1, -1], big: 26, side: 1, how: [0.15, 0.32, 0.5][k], each: [0.1 + 0.2 * k, 0.4, 0.2 + 0.1 * k, 0.6], spread: 1.7, thumb: 0.1 + 0.15 * k });
  const e: V3[] = [[-14, -8, 9 - 1.5 * k], [-23, -11, 8], [-33, -14, 7], [-41, -17, 6]], P = fleshLimb(b, 'stump', e, [7.6, 8.8, 9, 7], [0, 0, 1], 9, 8, { cuts: [], whose: [1], shut: true, veins: false });
  boneOf(b, 'ulna', m.bone, P[5], [-52, -21, 6], 2.8, 2.1); wrap(b, 'strip', m.robe, P as V3[], 3, 9.6, [0, 1, 0], 2.6);
}));
// (a piece of flesh thrown off)
films.lump = [0, 1, 2, 3].map((i) => prop('front', (b) => { fleshLimb(b, 'stumpl', [[-5, 0, 4], [0, 1, 6], [6, -1, 4]], [2, 4.4 + (i % 2), 2], [0, 0, 1], i * 3, 6, { cuts: [], whose: [i % 4], shut: true, veins: false }); }));
// --- a body as it swells: got up by itself, his hand out of its back
for (let i = 0; i < 3; i++) films[`swell${i}`] = Array.from({ length: 12 }, (_, k) => {
  const u = k / 11, body = paintRobed(i, 0.85 + 1.15 * smooth(u * 1.3)).px, g = smooth((u - 0.4) / 0.5), sh = u * 40, d = new Uint8ClampedArray(C.w * C.h * 4);
  const hand = g > 0.02 ? prop('front', (b) => { const w: V3 = [0, Math.sin(sh) * 1.5, 8 + 24 * g]; fleshLimb(b, 'great', [[2, 0, -8], [0, 1, 2 + 8 * g], w], [7, 8, 5.6], [1, 0, 0], 3, 8, { cuts: [], whose: [3, 1], veins: false }); handNow(b, 'ghand', { w, d: [0.1, 0.1, 1], n: [-0.8, 0.8, 0], big: 15, side: 1, how: 0.75 - 0.65 * g, spread: 1.25 }); }) : null;
  const put = (p: Pic, dx: number): void => { for (let y = 0; y < p.px.h; y++) for (let x = 0; x < p.px.w; x++) { const s = (y * p.px.w + x) * 4, X = x - p.ax + C.ax + dx, Y = y - p.ay + C.ay; if (p.px.d[s + 3] && X >= 0 && Y >= 0 && X < C.w && Y < C.h) d.set(p.px.d.subarray(s, s + 4), (Y * C.w + X) * 4); } };
  if (hand) put(hand, 7);
  put({ px: body, ax: 100, ay: 150 }, Math.round(Math.sin(sh) * 1.2));
  return { px: { w: C.w, h: C.h, d } as unknown as Px, ax: C.ax, ay: C.ay };
});
// --- the rib, as large as in his fist (art/fleshmancer_onearm.ts `bone`): flying, thirty-two ways round; standing; broken
films.spear = Array.from({ length: 32 }, (_, k) => { const a = (k / 32) * Math.PI * 2, u: V3 = [Math.cos(a), Math.sin(a), 0], P = (x: number, z: number): V3 => [u[0] * x, u[1] * x, z]; return prop('front', (b, m) => { greatRib(b, 'r', m.bone, [P(-44, 22), P(-23, 36), P(10, 39), P(50, 25)], 4.6, [0, 0, 1]); }); });
films.planted = [prop('front', (b, m) => { greatRib(b, 'r', m.bone, [[-46, -20, 52], [-42, -18, 66], [-22, -9, 56], [-4, -2, 26], [4, 2, -8]], 4.8, [0, 1, 0], 14, 0.4); })];
// (snapped: its foot stands on, slanting, its end in splinters; what was above it lies on the stones before it, well clear of it: laid behind, the two of them were a T)
films.broken = [prop('front', (b, m) => {
  greatRib(b, 'r', m.bone, [[-26, -13, 32], [-15, -8, 21], [-4, -2, 7], [4, 2, -8]], 4.8, [0, 1, 0], 6, 0.8);
  boneOf(b, 's0', m.bone, [-22, -11, 27], [-37, -18, 49], 3.4, 0.3); boneOf(b, 's1', m.bone, [-22, -8, 28], [-31, -11, 41], 2.6, 0.3); boneOf(b, 's4', m.bone, [-24, -15, 28], [-32, -21, 37], 2.4, 0.3);
  greatRib(b, 'q', m.bone, [[44, 50, 4], [56, 30, 10], [56, 6, 11], [46, -14, 4]], 4.4, [0, 0, 1], 8, 0.5);
  boneOf(b, 's2', m.bone, [47, -8, 5], [37, -31, 3], 3, 0.3); boneOf(b, 's3', m.bone, [48, -9, 6], [45, -25, 6], 2.2, 0.3);
})];
void lerp3;

if (process.argv[2]) {
  // (a picture of them, to look at: from every side one step and the hand reared; and the rest)
  const L: Pic[] = [...SIDES.map((_, i) => films[`run${i}`][i % 8]), ...SIDES.map((_, i) => films[`claw${i}`][3]), ...films.crushed, ...[3, 6, 8, 11].map((k) => films.swell1[k]), films.lump[1], ...films.run0, ...[0, 4, 8, 12, 20].map((k) => films.spear[k]), films.planted[0], films.broken[0]];
  const W = 210, H = 210, cols = 8, rows = Math.ceil(L.length / cols), d = Buffer.alloc(W * cols * H * rows * 4);
  for (let i = 0; i < W * cols * H * rows; i++) d.set([70, 60, 118, 255], i * 4);
  L.forEach((p, i) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = p.ax - W / 2 + x, Y = p.ay - H + 50 + y, s = (Y * p.px.w + X) * 4; if (X >= 0 && Y >= 0 && X < p.px.w && Y < p.px.h && p.px.d[s + 3]) d.set(p.px.d.subarray(s, s + 4), ((Math.floor(i / cols) * H + y) * W * cols + (i % cols) * W + x) * 4); } });
  writeFileSync(process.argv[2], encodePng(W * cols, H * rows, d)); process.exit(0);
}
const all: { w: number; h: number; ox: number; oy: number; d: Uint32Array }[] = [], out: Record<string, [number, number]> = {}, count = new Map<number, number>();
for (const [n, L] of Object.entries(films)) {
  out[n] = [all.length, L.length];
  for (const p of L) {
    const { w, h } = p.px, v = new Uint32Array(p.px.d.buffer.slice(p.px.d.byteOffset, p.px.d.byteOffset + w * h * 4)); let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) console.log('CUT', n);
    const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = v[(y + y0) * w + x + x0]; d[y * W + x] = c; if (c >>> 24) count.set(c, (count.get(c) ?? 0) + 1); }
    all.push({ w: W, h: H, ox: x0 - p.ax, oy: y0 - p.ay, d });
  }
}
const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map(INK.map((c, i) => [c, i + 1]));
const dist = (a: number, b: number): number => [0, 8, 16].reduce((s, k) => s + (((a >>> k) & 255) - ((b >>> k) & 255)) ** 2, 0);
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
const order = all.map((_, i) => i).sort((a, b) => all[b].h - all[a].h), W = 2048, pics: number[][] = []; let x = 0, y = 0, row = 0;
for (const i of order) { const p = all[i]; if (x + p.w > W) { x = 0; y += row + 1; row = 0; } pics[i] = [x, y, p.w, p.h, p.ox, p.oy]; x += p.w + 1; row = Math.max(row, p.h); }
const H = y + row, sheet = new Uint8Array(W * H), D = 'godot/assets/fx/';
for (const i of order) { const p = all[i], [X, Y] = pics[i]; for (let q = 0; q < p.h; q++) for (let r = 0; r < p.w; r++) { const c = p.d[q * p.w + r]; if (c >>> 24) sheet[(Y + q) * W + X + r] = near.get(c)!; } }
writeFileSync(`${D}oneprops.png`, encodeGrey(W, H, sheet));
const ink = new Uint8Array(1024);
INK.forEach((c, i) => { for (let k = 0; k < 4; k++) ink[(i + 1) * 4 + k] = (c >>> (8 * k)) & 255; });
writeFileSync(`${D}oneprops_ink.png`, encodePng(256, 1, Buffer.from(ink))); writeFileSync(`${D}oneprops.json`, JSON.stringify({ films: out, pics }));
console.log(`${all.length} pictures, ${cols.length} colours, ${W} by ${H}: ${((W * H) / 1e6).toFixed(2)} MB held`);
