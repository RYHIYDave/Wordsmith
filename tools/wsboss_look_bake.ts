// WHAT HIS WORDS MAKE, BAKED (src/art/wsboss_look.ts):  npx tsx tools/wsboss_look_bake.ts     godot/assets/act3/ws_look.png and .json: {name: [[x, y, w, h, ax, ay], ...]}, a picture each,
// two dots to a game pixel, its anchor its floor point (or its middle, for what flies); moved, grown and thrown live (godot/scripts/act3/ws_anew_paint.gd), never in his own pictures.
import { writeFileSync } from 'node:fs';
import { FIRE1, HOT7, LAMP5, WORD7 } from '../src/art/wsboss_anew';
import { HEAT7, ICE7, ROCK7, ROT7, SAC7, core, crystal, great, lampOf, slab, stone, trap, tree } from '../src/art/wsboss_look';
import { Solid7, along, paint7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { hash } from '../src/art/kit';
import { stage } from '../src/art/skin';
import { mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { BURST_X, BURST_Y, LEFT, SIGN_HEATS, SIGN_SIZES, paintBurst } from '../src/art/wsboss_end';
import { burningSign } from '../src/art/wsboss_runes';
import { SIGN_NAMES } from '../src/art/wsboss_signs';
import { encodePng } from './png.mjs';
const TAU = Math.PI * 2, T: Record<string, ((b: Solid7) => void)[]> = {}, view = EIGHT_VIEW.side;
const seq = (n: number, f: (b: Solid7, i: number, u: number) => void): ((b: Solid7) => void)[] => Array.from({ length: n }, (_, i) => (b: Solid7) => f(b, i, i / n));
// (Power's hammer: hung in the air, falling, down; each glowing more; and what he and his shade hold of it)
T.ham = [[-0.62, 0.5], [-0.54, 0.65], [-0.44, 0.85], [-0.36, 1]].map(([z, h]) => (b: Solid7) => great(b, [0, 0, 31], norm([0.9, 0.06, z]), [0, 0, -1], h, 1, 88));
T.hambolt = seq(3, (b, i) => great(b, [0, 0, 22], [0, 0, -1], norm([1, -0.25 + 0.1 * i, 0]), 1 - 0.3 * i, 1.25, 30, WORD7.lightning));
T.w_power = seq(1, (b) => great(b, [0, 0, 0], norm([-0.35, 0, 0.94]), [1, 0, 0.2], 0.8, 0.5, 56));
const burnt = (b: Solid7): void => { b.bulb = { at: [-18, 6, 26], r: 34, k: 1.6, ramp: LAMP5 }; }, cold = (b: Solid7): void => { b.bulb = { at: [20, 24, 6], r: 40, k: 1.0, ramp: lampOf('frost') }; };
for (let v = 0; v < 4; v++) { T[`met${v}`] = seq(5, (b, _i, u) => { stone(b, [0, 0, 0], [15, 19, 12, 22][v], v, ROCK7, 1, norm([-0.45, 0, 0.9]), HEAT7, u * TAU); burnt(b); }); T[`rock${v}`] = seq(5, (b, _i, u) => { stone(b, [0, 0, 0], [16, 22, 12, 28][v], v + 5, ROCK7, 0, [0, 0, 1], HEAT7, u * TAU); cold(b); }); }
for (let v = 0; v < 6; v++) T[`ice${v}`] = [1, -1].map((s) => (b: Solid7) => slab(b, [20, 34, 54, 42, 70, 96][v], s, v + 6));
for (let v = 0; v < 4; v++) T[`slab${v}`] = [1, -1].map((d) => (b: Solid7) => slab(b, [205, 150, 112, 78][v], d, v + 1));
T.w_frost = seq(1, (b) => { const m = b.stuff({ ramp: ICE7, gain: 1.5, lift: 0.08, gloss: 0.86, shine: 2, edge: true, takes: 1 }); for (let i = 0; i < 15; i++) { const z = 1 - (2 * (i + 0.5)) / 15, a = i * 2.4, q = Math.sqrt(1 - z * z); crystal(b, m, `ice${i}`, [0, 0, 0], [Math.cos(a) * q, Math.sin(a) * q, z], 17 + 11 * hash(i, 1, 36), 4.4, i); } b.bulb = { at: [0, 0, 0], r: 30, k: 1.6, ramp: lampOf('frost'), skip: /^ice/ }; });
T.hail = seq(6, (b, i) => { stone(b, [0, 0, 0], [6, 9, 13][i % 3], (i % 3) + 11, ICE7, 0, [0, 0, 1], HEAT7, i > 2 ? 2 : 0); b.bulb = { at: [-8, 8, 14], r: 24, k: 0.8, ramp: lampOf('frost') }; });
// (a trap: shut and small as it grows; laid open; swelling; snapped over)
T.trap = [[0.1, 0, 0.35], [0.45, 0, 0.55], [0.8, 0.05, 0.72], [1, 0.1, 0.8], [0.8, 0.5, 0.86], [0.55, 1, 0.92], [0.12, 0.5, 0.92], [0, 0.1, 0.9]].map(([o, s, k]) => (b: Solid7) => trap(b, o, s, k));
const pod = (b: Solid7, u: number, k: number): void => { const m = b.stuff({ ramp: SAC7, gain: 1.2, lift: 0.02, takes: 0, glows: true }), t = b.stuff({ ramp: ROT7, gain: 1.5, lift: 0.1, edge: true }), c = Math.cos(u * TAU), s = Math.sin(u * TAU), R = (v: V3): V3 => mul([v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c], k); b.ball('sac', m, [0, 0, 0], [6 * k, 0, 0], [0, 5 * k, 0], [0, 0, 6 * k], 5, 8); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; b.loft(`t${i}`, t, along([{ p: R([Math.cos(a) * 4, Math.sin(a) * 4, -4]), x: 1.6 * k, y: 1.6 * k }, { p: R([Math.cos(a) * 7, Math.sin(a) * 7, 2]), x: 1.2 * k, y: 1.2 * k }, { p: R([Math.cos(a) * 5, Math.sin(a) * 5, 9]), x: 0.2, y: 0.2 }], [0.1, 0.2, 1], 5), {}); } };
T.pod = seq(5, (b, _i, u) => pod(b, u, 1)); T.w_poison = seq(1, (b) => pod(b, 0.03, 2.3));
for (let v = 0; v < 4; v++) T[`tree${v}`] = [1, -1].map((s) => (b: Solid7) => tree(b, [74, 56, 40, 92][v], [0.28, 0.2, 0.3, 0.16][v] * s, [0, 2, 4, 5][v]));
T.core = seq(8, (b, _i, u) => core(b, 13, u * TAU));
interface Pic { name: string; i: number; w: number; h: number; ax: number; ay: number; d: Buffer }
const pics: Pic[] = [];
for (const [name, L] of Object.entries(T)) L.forEach((f, i) => {
  const b = new Solid7(); b.fire = FIRE1; f(b);
  const st0 = stage(view, 0, 0, { w: 8, h: 8 }); let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [x, y] = st0.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 6), ay = on(Math.ceil(-y0) + 6), W = ax + Math.ceil(x1) + 7, H = ay + Math.ceil(y1) + 7, d = paint7(b, stage(view, ax, ay, { w: W, h: H }), [], W, H, null, null, HOT7).px.d;
  let l = W, r = 0, t = H, m = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); m = Math.max(m, y); }
  const w = r - l + 1, h = m - t + 1, o = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((t + y) * W + l) * 4, w * 4).copy(o, y * w * 4);
  pics.push({ name, i, w, h, ax: ax - l, ay: ay - t, d: o });
});
// (his end: the burst in eight pictures; his own signs, six by three sizes by four heats, going out; and where the sixty hang)
const flat = (name: string, i: number, p: { w: number; h: number; d: ArrayLike<number> }, ax: number, ay: number): void => { let l = p.w, r = 0, t = p.h, m = 0; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); m = Math.max(m, y); } const w = r - l + 1, h = m - t + 1, o = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w * 4; x++) o[y * w * 4 + x] = p.d[((t + y) * p.w + l) * 4 + x]; pics.push({ name, i, w, h, ax: ax - l, ay: ay - t, d: o }); };
for (let i = 0; i < 8; i++) flat('burst', i, paintBurst((i + 0.6) / 8), BURST_X, BURST_Y);
SIGN_NAMES.forEach((n, k) => SIGN_SIZES.forEach((z, s) => SIGN_HEATS.forEach((q, i) => { const p = burningSign(n, z, q, i); flat(`sign${k}_${s}`, i, p, p.w / 2, p.h / 2); })));
const SW = 1024, out: Record<string, number[][]> = { left: LEFT.map((q) => q.map((v) => Math.round(v * 1000) / 1000)) }, at: [Pic, number, number][] = []; let x = 0, y = 0, row = 0;
for (const p of [...pics].sort((a, b) => b.h - a.h)) { if (x + p.w > SW) { x = 0; y += row + 1; row = 0; } at.push([p, x, y]); (out[p.name] ??= [])[p.i] = [x, y, p.w, p.h, p.ax, p.ay]; x += p.w + 1; row = Math.max(row, p.h); }
const SH = y + row, s = Buffer.alloc(SW * SH * 4); for (const [p, X, Y] of at) for (let j = 0; j < p.h; j++) p.d.copy(s, ((Y + j) * SW + X) * 4, j * p.w * 4, (j + 1) * p.w * 4);
const png = encodePng(SW, SH, s); writeFileSync('godot/assets/act3/ws_look.png', png); writeFileSync('godot/assets/act3/ws_look.json', `${JSON.stringify(out)}\n`);
console.log(`${pics.length} pictures on ${SW} x ${SH}: ${((SW * SH * 4) / 1e6).toFixed(1)} MB held, ${(png.length / 1e6).toFixed(2)} MB on disk`);
