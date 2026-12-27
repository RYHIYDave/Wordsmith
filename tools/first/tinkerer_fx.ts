// WHAT BELONGS TO HER BLOWS AND NOT TO HER BODY, painted: the steam out of her machine's pipe (`plume`), a scrap of it left in the air behind the flying turret
// (`wisp`), the clang where the wrench meets the turret (`clang`, one for each of her eight sides), the burst where it comes down (`land`) (the floor itself is answers.gd's).   npx tsx tools/first/tinkerer_fx.ts <dir>      -> <dir>/fx.bin (RGBA, one after another), fx.json {name: [first, pictures, w, h, ax, ay]}
import { writeFileSync } from 'node:fs';
import { rgb } from '../../src/art/first/tinkerer_paint';
import type { RGB } from '../../src/art/first/tinkerer_paint';
import { TF_SIDES, tfCam } from '../../src/art/first/tinkerer';
import type { TfSide } from '../../src/art/first/tinkerer';
import type { V3 } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const T = (...c: string[]): RGB[] => c.map(rgb);
const STEAM = T('#5a6690', '#8e9cc4', '#c2d0e8', '#eaf2fc', '#ffffff'), SPARK = T('#8a3a1c', '#e08a24', '#ffd24a', '#fff6b8', '#ffffff'), DUST = T('#4a4358', '#6e6478', '#968a96', '#beb0b0', '#ded2c8'), STONE = T('#1c1a30', '#3a3650', '#625c74', '#948ca0', '#c8c0cc');
let seed = 1; const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, between = (a: number, b: number): number => a + (b - a) * rnd();
const hash = (x: number, y: number, z: number): number => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const soft = (x: number, y: number, z: number): number => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t: number): number => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), L = (a: number, b: number, k: number): number => a + (b - a) * k;
  const at = (i: number, j: number, k: number): number => hash(X + i, Y + j, Z + k); return L(L(L(at(0, 0, 0), at(1, 0, 0), u), L(at(0, 1, 0), at(1, 1, 0), u), v), L(L(at(0, 0, 1), at(1, 0, 1), u), L(at(0, 1, 1), at(1, 1, 1), u), v), w); };
interface Pic { d: Uint8Array; w: number; h: number; ax: number; ay: number }
const pic = (w: number, h: number, ax: number, ay: number): Pic => ({ d: new Uint8Array(w * h * 4), w, h, ax, ay });
const put = (p: Pic, x: number, y: number, c: RGB, a = 255): void => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < p.w && y < p.h) p.d.set([c[0], c[1], c[2], a], (y * p.w + x) * 4); };

/** STEAM out of heaps that roll: each heap a place, a size, an age; what is seen is cut from their sum in clear steps, lit from above and the left, and torn as it ages. */
interface Heap { x: number; y: number; r: number; age: number; life: number }
const fbm = (x: number, y: number, z: number): number => soft(x, y, z) * 0.55 + soft(x * 2.1, y * 2.1, z * 1.6 + 5) * 0.3 + soft(x * 4.3, y * 4.3, z * 2.2 + 11) * 0.15;
/** `roll`: how far the inside of it has rolled up through it by now. */
function steam(p: Pic, hs: Heap[], salt: number, roll = 0, low = false, ink = STEAM): void {
  const N = p.w * p.h, F = new Float32Array(N), O = new Float32Array(N), V = new Float32Array(N).fill(-1);
  for (const h of hs) { const k = h.age / h.life; if (k >= 1 || h.age < 0) continue; const R = h.r * 1.7; for (let y = Math.max(0, Math.floor(p.ay + h.y - R)); y <= Math.min(p.h - 1, p.ay + h.y + R); y++) for (let x = Math.max(0, Math.floor(p.ax + h.x - R)); x <= Math.min(p.w - 1, p.ax + h.x + R); x++) {
    const e = 1 - ((x - p.ax - h.x) ** 2 + (y - p.ay - h.y) ** 2) / (R * R); if (e <= 0) continue; const v = e * e; F[y * p.w + x] += v; O[y * p.w + x] += v * k; } }
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = y * p.w + x; if (F[i] <= 0) continue; const wx = soft(x / 11 + salt, y / 11, roll * 0.12) * 1.6, old = O[i] / F[i];
    V[i] = Math.min(1.3, F[i]) * 0.72 + (fbm((x - p.ax) / 10 + wx + salt * 3, (y - p.ay + roll) / (low ? 5.5 : 8) + wx, salt + roll * 0.02) - 0.5) * 1.75 - 0.16 - old * old * 1.05; }
  for (let y = 1; y < p.h - 1; y++) for (let x = 1; x < p.w - 1; x++) {
    const i = y * p.w + x, v = V[i]; if (v < 0) continue;
    // (a scrap of a dot or two is no steam)
    let near = 0; for (const j of [-1, 1, -p.w, p.w, -p.w - 1, p.w + 1, -p.w + 1, p.w - 1]) if (V[i + j] >= 0) near++; if (near < 4) continue;
    const g = (V[Math.min(N - 1, i + p.w * 2 + 2)] - V[Math.max(0, i - p.w * 2 - 2)]), l = 2.55 + Math.max(-1.1, Math.min(1.2, g * 1.9)) + Math.min(0.7, v * 0.8), t = Math.max(low ? 0 : 1, Math.min(4, Math.round(l)));
    put(p, x, y, ink[t], v < 0.12 ? 110 : low ? 190 : 215);
  }
}
/** The plume: a jet out of the pipe (its mouth at the anchor), that slows, widens, rolls and is torn away. */
function plume(n: number, power: number, salt: number): Pic[] {
  seed = 100 + salt; const hs: (Heap & { vx: number; vy: number; g: number })[] = [], out: Pic[] = [];
  for (let i = 0; i < n; i++) {
    if (i < 3) for (let k = 0; k < 6; k++) hs.push({ x: 0, y: -k * 2.6 * power, r: between(2.6, 3.6), age: 0, life: between(9, 15), vx: between(-1.9, 1.3) * power, vy: -between(4.5, 13) * power * (1 - i * 0.28), g: between(0.9, 1.7) * power });
    const p = pic(96, 116, 52, 104);
    steam(p, hs, salt, i * 2.4); out.push(p);
    for (const h of hs) { h.age++; h.x += h.vx + Math.sin(h.age * 0.7 + h.g * 9) * 0.5; h.y += h.vy; h.vy *= 0.74; h.vx = h.vx * 0.9 - 0.12; h.r += h.g * (h.age < 6 ? 1.05 : 0.35); }
  }
  return out;
}
/** A scrap of it behind what flies. */
function wisp(n: number, salt: number): Pic[] { seed = 40 + salt; const hs: Heap[] = Array.from({ length: 4 }, () => ({ x: between(-3, 3), y: between(-2, 2), r: between(3.4, 5), age: 0, life: between(5, n) })); return Array.from({ length: n }, (_, i) => { const p = pic(32, 32, 16, 16); steam(p, hs, salt, i * 2); for (const h of hs) { h.age++; h.r += 0.42; h.y -= 0.35; } return p; }); }

/** A chip: a short bright splinter, its head whiter than its tail. */
function splinter(p: Pic, x: number, y: number, dx: number, dy: number, long: number, thick: number, ramp: RGB[], hot: number): void {
  const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, n = Math.ceil(long * 1.4);
  for (let i = 0; i <= n; i++) { const k = i / n, w = thick * (1 - k * 0.8), c = ramp[Math.max(0, Math.min(4, Math.round(hot - k * 2.4)))]; for (let q = -w / 2; q <= w / 2; q += 0.5) put(p, p.ax + x - ux * k * long - uy * q, p.ay + y - uy * k * long + ux * q, c); }
}
/** THE CLANG: a hard star for two pictures, and splinters of brass and iron going the way the turret goes. `way`: that way on the picture. */
function clang(side: TfSide, big: number): Pic[] {
  seed = 7 + Math.abs(TF_SIDES[side]); const cam = tfCam(side), o = cam.at([0, 0, 0]), to = (v: V3): [number, number] => { const [x, y] = cam.at(v); return [x - o[0], y - o[1]]; }, out: Pic[] = [];
  const ch = Array.from({ length: Math.round(11 * big) }, () => { const a = between(-0.75, 0.75), b = between(-0.25, 0.9), v = between(7, 19) * big; return { v: [Math.cos(a) * Math.cos(b) * v, Math.sin(a) * v, Math.sin(b) * v] as V3, long: between(8, 16), life: between(3.5, 7), w: between(1.8, 3.4) }; });
  for (let f = 0; f < 8; f++) {
    const p = pic(170, 130, 85, 75);
    if (f < 2) { // (the star: five uneven points, longest the way it goes; white in the middle)
      const w = to([1, 0, 0.1]), a0 = Math.atan2(w[1], w[0]);
      for (const [d, l] of [[0, 1], [0.62, 0.62], [-0.7, 0.7], [1.9, 0.5], [-2.0, 0.42], [3.0, 0.34]] as const) { const a = a0 + d, L = l * (f ? 15 : 24) * big; for (let r = 0; r < L; r += 0.4) { const wd = (1 - r / L) * (f ? 1.6 : 3.4) * big; for (let q = -wd; q <= wd; q += 0.5) put(p, p.ax + Math.cos(a) * r - Math.sin(a) * q, p.ay + Math.sin(a) * r + Math.cos(a) * q, r < L * 0.55 ? SPARK[4] : Math.abs(q) < wd * 0.4 ? SPARK[3] : SPARK[2]); } }
    }
    for (const c of ch) { const t = f + 0.6, k = t / c.life; if (k >= 1) continue; const d = (1 - Math.exp(-t * 0.42)) / 0.42, q = to([c.v[0] * d, c.v[1] * d, c.v[2] * d - 0.55 * t * t]), v = to([c.v[0], c.v[1], c.v[2] - 1.1 * t]); splinter(p, q[0], q[1], v[0], v[1], c.long * (1 - k * 0.5), c.w * (1 - k * 0.5), SPARK, 4 - k * 2.2); }
    out.push(p);
  }
  return out;
}
/** THE BURST where it comes down: dust and grit thrown up and out along the floor, on ahead of it more than behind (`side`: the way it came). */
function land(side: TfSide): Pic[] {
  seed = 900 + Math.abs(TF_SIDES[side]); const cam = tfCam(side), o = cam.at([0, 0, 0]), to = (v: V3): [number, number] => { const [x, y] = cam.at(v); return [x - o[0], y - o[1]]; };
  const dust = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2 + between(-0.12, 0.12), v = between(9, 15) * (1 + 0.45 * Math.cos(a)); return { v: [Math.cos(a) * v, Math.sin(a) * v, between(0.6, 2.8)] as V3, r: between(4, 6.5), life: between(8, 13), g: between(0.8, 1.5) }; });
  const grit = Array.from({ length: 9 }, () => { const a = between(-1.2, 1.2), v = between(6, 15); return { v: [Math.cos(a) * v, Math.sin(a) * v, between(6, 13)] as V3, s: between(2.4, 5.4), life: between(7, 12) }; });
  return Array.from({ length: 12 }, (_, f) => {
    const p = pic(200, 140, 100, 92), t = f + 0.5, d = (1 - Math.exp(-t * 0.4)) / 0.4;
    steam(p, dust.map((q) => { const [x, y] = to([q.v[0] * d, q.v[1] * d, q.v[2] * d * 1.2]); return { x, y, r: q.r + q.g * Math.min(t, 6) * 0.9, age: t, life: q.life }; }), 5, t * 1.6, true, DUST);
    for (const g of grit) { const k = t / g.life; if (k >= 1) continue; const z = Math.max(0, g.v[2] * t - 0.95 * t * t); const [x, y] = to([g.v[0] * d, g.v[1] * d, z]); for (let j = 0; j < g.s; j++) for (let i = 0; i < g.s; i++) put(p, p.ax + x + i, p.ay + y + j, STONE[j === 0 ? 4 : i === 0 ? 3 : 2]); }
    return p;
  });
}
const all: Record<string, Pic[]> = { plume: plume(15, 0.95, 12), plume2: plume(17, 1.35, 11), wisp0: wisp(8, 1), wisp1: wisp(8, 2), wisp2: wisp(8, 3) };
for (const side of Object.keys(TF_SIDES) as TfSide[]) { all[`clang_${side}`] = clang(side, 1); all[`clang3_${side}`] = clang(side, 1.35); all[`land_${side}`] = land(side); }
const dir = process.argv[2], told: Record<string, number[]> = {}, raw: Uint8Array[] = []; let off = 0;
for (const [n, ps] of Object.entries(all)) { told[n] = [off, ps.length, ps[0].w, ps[0].h, ps[0].ax, ps[0].ay]; for (const p of ps) { raw.push(p.d); off += p.d.length; } }
writeFileSync(`${dir}/fx.bin`, Buffer.concat(raw)); writeFileSync(`${dir}/fx.json`, JSON.stringify(told));
// (a page to look at)
const rows = ['plume', 'plume2', 'wisp0', 'clang_side', 'clang3_frontL', 'land_side', 'land_frontL'], k = 1, W = 1800, H = rows.reduce((a, n) => a + all[n][0].h, 0), o = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) o.set([84, 78, 90, 255], i * 4); let y0 = 0;
for (const n of rows) { all[n].forEach((p, c) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = (y * p.w + x) * 4, a = p.d[i + 3] / 255, X = c * p.w + x; if (!a || X >= W) continue; const e = ((y0 + y) * W + X) * 4; for (let q = 0; q < 3; q++) o[e + q] = p.d[i + q] * a + o[e + q] * (1 - a); } }); y0 += all[n][0].h; } void k;
writeFileSync(`${dir}/fx_page.png`, encodePng(W, H, o)); console.log('bytes', off, W, H);
