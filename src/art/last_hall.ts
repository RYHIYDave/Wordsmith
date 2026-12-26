// THE BOTTOM OF THE SHAFT, PAINTED ANEW: the warped wordsmith's arena, the last hall of the game (tools/solid_places.ts `last` bakes it, godot/scripts/last_hall.gd
// draws it, its switch LAST_ANEW). ONE GREAT ROUND SHAFT, seen from above: its wall goes round and up out of the picture, ring over ring of galleries; in its middle,
// on a pier of its own, the round floor he fights on, a ring of gratings about it, and far below a red glow.
//   NOT ON THE COMMON TOOL'S MAP: the shaft is 48 tiles across and the map 24, so its solids are here, found by the same eye (solid/world.ts ZPX, K), in its colours
//     (`colours`: a dot is one byte, its stuff x 9 + its tone + 1), and baked through its hands (`sky.pictures`). Four pictures: the wall; the floor and its pier; the rime
//     the wall grows; and what light falls on wall and floor from below and from high above (four bits each), so that no word he speaks needs a picture of its own.
//   TODAY'S FLOOR IS KEPT, STONE FOR STONE (art/final_arena.ts: rings of flags 0.9 deep about a seal: two rings, five spokes): his fight's rules and his entrance lift those very stones.
//   Units as in world.ts, about the floor's middle: a dot (sx, sy) is what is at ((X - Y) * 32, 384 + (X + Y) * 16 - z * ZPX).
import { K, ZPX, colours, rowOf } from './solid/world';
import type { RGB } from './solid/world';
import { h2, noise } from './solid/shapes';
import { rnd as RND } from './endless_splash';

const mx = Math.max, mn = Math.min, ab = Math.abs, fl = Math.floor, TAU = Math.PI * 2;
const NN = Math.sqrt(2 * K * K + 1), EX = -K / NN, EZ = -1 / NN;
const cl = (v: number, a = 0, b = 1): number => mx(a, mn(b, v));

// --- the stuffs ---
export const ST = { WALL: 0, JOINT: 1, LEDGE: 2, ROCK: 3, IRON: 4, HOLE: 5, FLOOR: 6, FJOINT: 7, SEAL: 8, RUNE: 9, GRATE: 10, EMBER: 11, PIER: 12, WOOD: 13, RIME: 14, PJOINT: 15 };
const ramp = (s: string): RGB[] => s.split(' ').map((q) => [0, 2, 4].map((i) => parseInt(q.slice(i, i + 2), 16)) as RGB);
const TONES: RGB[][] = [
  ramp('1e2536 262f41 2f3b4d 3a4a5a 485c69 5a7178 71898a 8fa49d b4c4b6'), // the wall: slate, cold green in the light
  ramp('1a2030 212a3b 293546 334253 405260 50666e 657c7f 829690 a3b4a6'),
  ramp('222b3d 2c384a 384959 465b67 587077 6f8887 8aa19b a9bcad cbd8c4'),
  ramp('1e2234 272d40 32394d 3f495b 4f5b69 647178 7f8b8a 9ea79d c0c6b6'),
  ramp('181a2a 212538 2d3246 3b4254 4d5564 636c78 818a90 a8b0b0 d8dcd4'),
  ramp('181d2f 1c2336 212a3e 283448 324154 405262 526670 6a7e80 879a92'),
  ramp('2a2f3f 393f4e 4a515e 5c636d 696f76 787d81 8a8e8e a3a49e c8c6b8'), // the floor: a middle grey
  ramp('252a3a 323847 404755 505762 5f666f 6e757b 7f8486 95978f b2b0a4'),
  ramp('2c3242 3d4453 4f5663 626972 70777e 80868a 949897 adaea7 cfcdbf'),
  ramp('1a1c2c 222536 2c3042 383d50 464b5e 575c6e 6c7181 888d98 b0b3b8'),
  ramp('16182a 1f2235 2a2e42 383d50 4a5061 616876 7e858f a4a9ac d2d3cc'),
  ramp('200f22 35121f 551a22 7c2726 a83c28 cf5f30 e88d48 f5bd74 fde8b4'),
  ramp('201f32 2a2b3e 36394b 454a5a 575d6a 6d747c 888d8f a7a99f cac7b6'),
  ramp('201c2a 2d2632 3c323b 4f4144 665450 7f6a5e 9b8570 b8a486 d6c6a4'),
  ramp('3e5470 53708a 6b8da4 88aabc a4c4d0 bedae0 d4eaec e8f7f6 fbffff'),
  ramp('1b1a2d 242437 2e3044 3b3e52 4b4f60 5f6472 767b85 92969a b0b0ae'),
];
export const lay = (): { movers: never[]; more: Record<string, unknown> } => { colours(TONES.map((tones) => ({ tones })), TONES[ST.EMBER], (c) => c); return { movers: [], more: {} }; };
export const rowsOf = (): Record<string, number> => Object.fromEntries(Object.entries(ST).map(([k, m]) => [k.toLowerCase(), rowOf(m)]));

// --- the wall ---
export const R = 24, BAYS = 60, BW = (TAU * R) / BAYS, RH = 3.2;
/** What is there: stuff, own lightness (set by `wall` for the place asked last). */
let sm = 0, sv = 0;
const course = 0.27;
/** Where the wall has fallen in: raw rock behind, its edge block by block. */
const raw = (s: number, z: number): number => {
  const q = (fl(s / 0.8) + 0.5) * 0.8, p = (fl(z / (2 * course)) + 0.5) * 2 * course;
  return noise(q * 0.115 + 40, p * 0.17 + 40, 7) * 0.8 + 0.2 * noise(q * 0.55, p * 0.6, 8) - 0.655;
};
/** How far gallery k stands out at half bay h: whole, broken short, gone. */
const out1 = new Map<number, number>();
function shelf(h: number, k: number): number {
  const key = h * 97 + k;
  let v = out1.get(key);
  if (v === undefined) {
    const n = noise(h * 0.19 + k * 5.3 + 90, k * 1.7, 11), s = (h + 0.5) * BW * 0.5;
    v = raw(s, k * RH - 0.2) > -0.03 ? 0 : n < 0.3 ? 0 : n < 0.4 ? 0.3 + 0.5 * h2(h, k, 12) : 1.1;
    for (const q of FLIGHTS) { const u = (s - q.s) * q.dir; if (k === q.k + 1 && u > 1.6 && u < q.n * 0.3 - 0.4) v = mn(v, 0.0); if (k === q.k + 1 && u >= q.n * 0.3 - 0.4 && u < q.n * 0.3 + 2) v = 1.1; if (k === q.k && u > -2 && u < 1) v = 1.1; }
    out1.set(key, v);
  }
  return v;
}
/** The flights of stairs from gallery k to the next: where they begin (along the wall from its back), which way; `to`: broken off after so many steps. */
export const FLIGHTS = [
  { s: -9.5, k: -4, dir: 1, n: 23, to: 23 }, { s: 6.4, k: -5, dir: -1, n: 23, to: 14 }, { s: 13, k: -3, dir: 1, n: 23, to: 23 }, { s: -22, k: -3, dir: 1, n: 23, to: 16 },
  { s: -15, k: -5, dir: -1, n: 23, to: 23 }, { s: 21, k: -5, dir: -1, n: 23, to: 23 }, { s: 3.5, k: -2, dir: 1, n: 23, to: 12 }, { s: -3, k: -6, dir: -1, n: 23, to: 23 },
  { s: -27, k: -2, dir: 1, n: 23, to: 23 }, { s: 29, k: -3, dir: -1, n: 23, to: 9 }, { s: 12, k: -7, dir: 1, n: 23, to: 23 },
];
/** The winches: arms of timber that stand out of the wall; from the end of each something hangs (godot swings it). */
export const WINCHES = [{ s: -11.5, k: -3, out: 3.6 }, { s: 10.2, k: -4, out: 3.4 }, { s: -20.5, k: -5, out: 3.6 }, { s: 19, k: -2, out: 3.2 }, { s: 1.8, k: -3, out: 3.0 }];
const bx = (a: number, b: number, c: number, x: number, y: number, z: number): number => mx(ab(a) - x, ab(b) - y, ab(c) - z);
/** How far (s along, w out of, z up) is from the wall's skin; `what`: its stuff is told too. */
function wallAt(s: number, w: number, z: number, what: boolean): number {
  const k = fl(z / RH), fz = z - k * RH, i = fl(s / BW), fs = s - (i + 0.5) * BW, h = fl((s / BW) * 2), hs = s - (h + 0.5) * BW * 0.5;
  const r = raw(s, z);
  let d: number, m = ST.WALL, v = 0;
  const put = (e: number, mm: number, vv = 0): void => { if (e < d) { d = e; m = mm; v = vv; } };
  if (r > 0) {
    // (the wall's own core: great broken lumps, leaning, a course gone here and there; no lines drawn on it)
    const row = fl(z / 0.54), n = fl(s / 0.95 + 0.5 * (row & 1)), q = h2(n, row, 21), fu = s / 0.95 + 0.5 * (row & 1) - n - 0.5, fv = z / 0.54 - row - 0.5;
    const back = 0.3 + 0.35 * noise(s * 0.4, z * 0.45, 22) + 0.3 * q + (h2(n, row, 23) - 0.5) * 0.45 * fu + (h2(n, row, 24) - 0.5) * 0.3 * fv + mn(0.25, r * 2);
    d = w + back; m = ST.ROCK; v = (q - 0.5) * 0.7;
  } else {
    d = w;
    // the arch of this bay
    const t = noise(i * 0.37 + k * 3.1, k * 2.3, 31), op = fz < 1.42 ? ab(fs) - 0.6 : Math.hypot(fs, fz - 1.42) - 0.6;
    if (t > 0.24 && r < -0.05) {
      const deep = t > 0.62 && t < 0.72 ? 0.2 : 0.95, o = mx(op, -fz + 0.02);
      if (o < 0.15 && o > 0) put(mx(w - 0.09, o - 0.15), ST.WALL, 0.55);
      const e = mx(d, -mx(o, -(w + deep)));
      if (e > d) { d = e; if (o < 0.02 && w < -0.03) { m = deep < 0.5 ? ST.WALL : ST.HOLE; v = deep < 0.5 ? -0.4 : 0; } }
      if (t > 0.4 && t < 0.62 && o < 0.05 && !(h2(i, k, 33) < 0.3 && fs > 0)) for (const q of [-0.4, -0.13, 0.13, 0.4]) put(mx(Math.hypot(fs - q, w + 0.2) - 0.045, -fz), ST.IRON, -0.6);
    }
    if (ab(fs) > BW / 2 - 0.3) put(mx(w - 0.15, BW / 2 - ab(fs) - 0.17), ST.WALL, 0.2);
  }
  // the galleries: this ring's floor under foot, the next one's over head
  for (const kk of [k, k + 1]) {
    const zz = z - kk * RH;
    if (zz < -1.1 || zz > 0.9) { put(mx(0.2, ab(zz) - 0.95), m, v); continue; }
    const o = shelf(h, kk), near = mx(shelf(h - 1, kk), shelf(h + 1, kk));
    if (o > 0) {
      const jag = o < 1 ? o - 0.24 * h2(fl(s / 0.31), kk, 13) : o;
      put(mx(w - jag, ab(zz + 0.15) - 0.15), zz > -0.02 ? ST.LEDGE : ST.WALL, 0.45);
      if (o >= 1.1) {
        if (noise(i * 0.7, kk * 4.1, 14) > 0.33) {
          const ps = s - (fl(s / (BW / 4)) + 0.5) * (BW / 4);
          put(mx(Math.hypot(ps, w - 1.0) - 0.04, zz - 0.52, -zz), ST.IRON, 0.5);
          put(mx(Math.hypot(w - 1.0, zz - 0.5) - 0.04, 0), ST.IRON, 0.8);
        }
      }
    } else if (near > 0) put(mx(0.12, ab(hs) > 0 ? BW * 0.25 - ab(hs) : 0), m, v);
    if (o > 0.25 || h2(h, kk, 15) < 0.55) { const u = -0.3 - zz; if (u > -0.05 && r < 0.02) put(mx(ab(hs) - 0.1, w - (o > 0.25 ? 0.85 : 0.5) * (1 - cl(u / 0.55)) - 0.08, -u, u - 0.55), ST.WALL, 0.25); }
  }
  for (const q of FLIGHTS) {
    const u = (s - q.s) * q.dir, zz = z - q.k * RH;
    if (u < -0.5 || u > q.to * 0.3 + 0.5 || zz < -0.9 || zz > RH + 0.6) { continue; }
    const n = cl(fl(u / 0.3), 0, q.to - 1);
    for (const j of [n - 1, n, n + 1]) if (j >= 0 && j < q.to) {
      const top = (RH / q.n) * (j + 1), broke = q.to < q.n && j > q.to - 4 ? 0.3 * h2(j, q.k, 17) : 0;
      put(mx(ab(u - (j + 0.5) * 0.3) - 0.15, w - 0.95 + broke, zz - top, top - 0.42 - zz), zz > top - 0.02 ? ST.LEDGE : ST.WALL, 0.6);
    }
  }
  for (const q of WINCHES) {
    const u = s - q.s, zz = z - q.k * RH - 1.7;
    if (ab(u) > 1.3 || ab(zz) > 2 || w > q.out + 0.5) { if (ab(u) < 2 && ab(zz) < 2.6) put(mx(0.25, ab(u) - 1, ab(zz) - 1.7, w - q.out - 0.2), m, v); continue; }
    put(bx(u, w - q.out / 2, zz, 0.11, q.out / 2, 0.13), ST.WOOD, 0.7);
    // (its strut from the wall up to it; the drum and its rims)
    const e = (w * 1.5 + (-1.5 - zz)) * 0.55;
    put(mx(ab(u) - 0.09, ab(e) - 0.1, w - 1.05, -w), ST.WOOD, 0.2);
    const a = Math.hypot(w - 0.62, zz + 0.0);
    put(mx(a - 0.3, ab(u) - 0.5), ST.WOOD, ab((Math.atan2(zz, w - 0.62) * 8 / TAU + 20) % 1 - 0.5) > 0.38 ? -0.8 : 0.1);
    put(mx(a - 0.52, ab(ab(u) - 0.52) - 0.06), ST.IRON, 0.7);
  }
  if (what) { sm = m; sv = v; }
  return d;
}
/** The two bridges to the back: a flat arch each, the left one fallen in its middle. Along -X and along -Y. */
function bridge(X: number, Y: number, z: number, what: boolean): number {
  let d = 9;
  for (const left of [true, false]) {
    const u = left ? -X : -Y, v = left ? Y : X;
    if (u < 8 || ab(v) > 1.6) continue;
    const t = (u - 9.4) / 13.4, th = 0.5 + 2.6 * (2 * t - 1) ** 2, top = -0.55;
    const j = 0.35 * h2(fl(v / 0.45), left ? 1 : 2, 51) + 0.35 * h2(fl(z / 0.27), 3, 52);
    let e = mx(ab(v) - 0.95, z - top, top - th - z, u - 23.4) * 0.75;
    if (left) e = mx(e, -mx(13.4 + j - u, u - 17.4 + j) * 0.8);
    const wh = mx(mx(ab(ab(v) - 0.84) - 0.12, z - top - 0.42 * (h2(fl(u / 0.7), ab(v) > 0 && v > 0 ? 1 : 0, 53) > 0.3 ? 1 : 0.3), top - z), left ? -mx(13.4 + j - u, u - 17.4 + j) : -9, u - 23.4) * 0.8;
    if (e < d || wh < d) { if (what) { sm = e < wh && z > top - 0.03 ? ST.LEDGE : ST.WALL; sv = 0.5; } d = mn(e, wh); }
  }
  return d;
}
/** All that is of the wall's picture. */
let hitB = false;
function shaft(X: number, Y: number, z: number, what = false): number {
  const r = Math.hypot(X, Y), b = bridge(X, Y, z, what), bm = sm, bv = sv;
  let a = Math.atan2(Y, X) + Math.PI * 0.75; // (0 at the back)
  if (a > Math.PI) a -= TAU;
  const w = wallAt(a * R, R - r, z, what);
  hitB = b < w;
  if (hitB && what) { sm = bm; sv = bv; }
  return mn(b, w) * 0.62;
}

// --- the floor and its pier ---
export const FLOOR = { r: 8, seal: 2.3, ring: 0.9 };
const rnd = (a: number, b: number, s: number): number => h2(a, b, s);
/** A place of the flat floor: its stuff and lightness. (RND: today's own numbers: each ring's stones and how it is turned are the ones his entrance lifts, scene.json `flags`.) */
function floorSkin(X: number, Y: number): void {
  const r = Math.hypot(X, Y), a = Math.atan2(Y, X);
  if (r < FLOOR.seal) {
    // (the way to the nearest of its five spokes: from the middle outward, never through it)
    const near = ab(((a / TAU + 1.05) * 5) % 1 - 0.5), axis = near > 0.25 ? 9 : r * Math.sin((near / 5) * TAU), rim = r > FLOOR.seal - 0.2;
    if (rim) { sm = ST.SEAL; sv = r > FLOOR.seal - 0.045 ? -1.6 : r < FLOOR.seal - 0.165 ? -0.9 : 0.5; return; }
    // (his seal: two rings and five straight spokes, a field to each of his five words: iron let into the stone)
    if (axis < 0.05 || ab(r - 0.85) < 0.05 || ab(r - 1.55) < 0.05) { sm = ST.RUNE; sv = -1.4; return; }
    if (axis < 0.085 || ab(r - 0.85) < 0.08 || ab(r - 1.55) < 0.08) { sm = ST.SEAL; sv = -0.6; return; }
    const g = r < 0.85 ? 0 : r < 1.55 ? 1 : 2, n = [4, 8, 12][g], p = (a / TAU + 1) * n, seg = fl(p), f = p - seg;
    sm = ST.SEAL; sv = (g && f < 0.03 ? -1.1 : 0) + (rnd(seg, g, 521) > 0.7 ? 0.5 : 0);
    return;
  }
  const rr = r - FLOOR.seal + (RND(fl(a * 9 + 50), 3, 511) - 0.5) * 0.08, ring = mx(0, fl(rr / FLOOR.ring)), fr = rr / FLOOR.ring - ring, n = 16 + ring * 5;
  const pos = (a / TAU + 1) * n + RND(ring, 1, 512) * n, col = fl(pos), fa = pos - col, wide = (TAU * r) / n, h = RND(col, ring, 514);
  sm = ST.FLOOR; sv = h < 0.1 ? -0.9 : h > 0.95 ? 0.7 : 0;
  const j = mn(fr * FLOOR.ring, fa * wide);
  if (j < 0.04) { sm = ST.FJOINT; sv = -0.75; return; }
  // (its edge toward the light, and away from it: thin; a chipped corner; one crack in five)
  if (fr * FLOOR.ring < 0.075) sv += 0.55;
  else if ((1 - fa) * wide < 0.03) sv -= 0.3;
  if (h > 0.6 && h < 0.72 && fr * FLOOR.ring + fa * wide < 0.26) sv -= 0.8;
  if (h > 0.2 && h < 0.34) { const c = fa - 0.5 - (fr - 0.5) * (h - 0.27) * 9 - 0.05 * (fl(fr * 4 + h * 9) % 2); if (ab(c) * wide < 0.02) { sm = ST.FJOINT; sv = -0.4; } }
}
const G0 = 8.3, G1 = 9.35, OUT = 9.62;
function disc(X: number, Y: number, z: number, what = false): number {
  const r = Math.hypot(X, Y), a = Math.atan2(Y, X), a1 = a / TAU + 1;
  let d = 99, m = ST.PIER, v = 0;
  const put = (e: number, mm: number, vv = 0): void => { if (e < d) { d = e; m = mm; v = vv; } };
  // the slab: the floor, the ring of gratings a hand lower, an iron hoop
  put(mx(r - G0, z, -1.3 - z), ST.FLOOR);
  put(mx(r - OUT, z + 0.07, -1.35 - z), ST.PIER, 0.3);
  put(mx(ab(r - OUT + 0.09) - 0.11, ab(z + 0.02) - 0.09), ST.IRON, 0.8);
  // the kerb the floor ends in, stone by stone
  const kp = a1 * 58, kn = fl(kp) % 58, kf = ab(kp - fl(kp) - 0.5), kh = h2(kn, 1, 61);
  if (r > 7.6) put(mx(ab(r - 8.17) - 0.13, z - (kh < 0.16 ? 0.02 : 0.13 + 0.05 * (kh > 0.7 ? 1 : 0)), -0.2 - z, ((kf - 0.475) * TAU * 8.17) / 58), ST.PIER, 0.55);
  // sixteen piers between the gratings; what is left of posts and stones upon them (never higher than his belt)
  const pp = a1 * 16, pn = fl(pp + 0.5) % 16, pf = ((pp - fl(pp + 0.5)) * TAU * r) / 16, ph = h2(pn, 2, 62);
  put(mx(ab(pf) - 0.27, r - OUT + 0.02, G0 - 0.1 - r, z + 0.0, -0.5 - z), ST.PIER, 0.4);
  if (ph < 0.62) put(mx(ab(pf + (ph - 0.3) * 0.1) - 0.23, ab(r - 8.98) - 0.27, z - 0.22 - 0.5 * ph * (1 + 0.4 * pf), -z - 0.1), ST.PIER, 0.7);
  if (ph > 0.3 && ph < 0.62) put(mx(ab(pf - 0.1) - 0.15, ab(r - 8.55) - 0.14, z - 0.2, -z - 0.1), ST.PIER, 0.5);
  // the corbels under it, and the pier that goes down into the glow
  if (z < -1) {
    const n = cl(fl((-1.3 - z) / 0.55), 0, 5), up = 9.3 - 0.62 * n, cp = (a1 * 44) % 1;
    put(mx(r - up, z + 1.25) * 0.8, ST.PIER, 0.2);
    put(mx(r - up - 0.62, z + 1.2, ((ab(cp - 0.5) - 0.24) * TAU * r) / 44, -4.4 - z) * 0.8, ST.PIER, 0.3);
    const f = a1 * 14, ff = ((f - fl(f) - 0.5) * TAU * 5.8) / 14, zr = z - fl(z / RH) * RH;
    let e = r - 5.75;
    const arch = mx(zr < 1.5 ? ab(ff) - 0.7 : Math.hypot(ff, zr - 1.5) - 0.7, -zr + 0.25, 4.85 - r);
    e = mx(e, -arch);
    put(mx(e, z + 3) * 0.85, arch < 0.03 && r < 5.7 ? ST.HOLE : ST.PIER, 0);
    put(mx(r - 6.05, ab(zr - 0.1) - 0.12, z + 3) * 0.85, ST.PIER, 0.5);
    put(mx(r - 6.0, ab(ab(ff) - 1.3) - 0.17, z + 3) * 0.85, ST.PIER, 0.3);
  }
  // the two near bridges, broken off short
  for (const q of [0, 1]) {
    const u = q ? Y : X, w = q ? X : Y, end = q ? 12.6 : 15.2;
    if (u < 8.8 || ab(w) > 1.6 || u > end + 1.4) { if (u > 7 && ab(w) < 2.6 && u < end + 2.4) put(0.4, m, v); continue; }
    const j = 0.8 * h2(fl((w + 3) / 0.48), q, 71) + 0.6 * h2(fl(z / 0.27), q, 72), t = (u - 9.4) / 13.4, top = -0.55, th = 0.5 + 2.6 * (2 * t - 1) ** 2;
    put(mx(ab(w) - 0.95, z - top, top - th - z, u - end + j) * 0.75, z > top - 0.03 ? ST.PIER : ST.PIER, 0.4);
    put(mx(ab(ab(w) - 0.84) - 0.12, z - top - (h2(fl(u / 0.7), w > 0 ? 1 : 0, 73) > 0.35 ? 0.42 : 0.1), top - z, u - end + j + 0.3) * 0.8, ST.PIER, 0.6);
  }
  if (what) { sm = m; sv = v; }
  return d * 0.92;
}

// --- a dot ---
type Solid = (X: number, Y: number, z: number, what?: boolean) => number;
let hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0;
function march(f: Solid, X: number, Y: number, z: number, dx: number, dy: number, dz: number, far: number): number {
  let t = 0, was = 0;
  for (let n = 0; n < 520 && t < far; n++) {
    const d = f(X + dx * t, Y + dy * t, z + dz * t);
    if (d < 0.005) {
      // (a broken edge is a jump: found again between the last step and this one, so that it is an edge and no crumbs)
      if (d < -0.02) for (let q = 0, a = was, b = t; q < 9; q++) { t = (a + b) / 2; if (f(X + dx * t, Y + dy * t, z + dz * t) < 0.005) b = t; else a = t; t = b; }
      return t;
    }
    was = t;
    t += mx(0.006, mn(d, 1.5));
  }
  return -1;
}
/** The eye's line of a dot to the first thing on it. */
function eye(f: Solid, sx: number, sy: number, z0: number, zEnd: number): boolean {
  const u = (sx + 0.5) / 32, S = (sy + 0.5 - 384 + ZPX * z0) / 16, X = (S + u) / 2, Y = (S - u) / 2, t = march(f, X, Y, z0, EX, EX, EZ, (z0 - zEnd) * NN);
  if (t < 0) return false;
  hx = X + EX * t; hy = Y + EX * t; hz = z0 + EZ * t;
  const e = 0.012;
  nx = f(hx + e, hy, hz) - f(hx - e, hy, hz); ny = f(hx, hy + e, hz) - f(hx, hy - e, hz); nz = f(hx, hy, hz + e) - f(hx, hy, hz - e);
  const l = Math.hypot(nx, ny, nz) || 1;
  nx /= l; ny /= l; nz /= l;
  f(hx, hy, hz, true);
  return true;
}
const hollow = (f: Solid): number => mn(1, 0.45 + 0.55 * mn(1, (f(hx + nx * 0.07, hy + ny * 0.07, hz + nz * 0.07) / 0.07) * 0.5 + (f(hx + nx * 0.3, hy + ny * 0.3, hz + nz * 0.3) / 0.3) * 0.6));
const edged = (f: Solid): number => cl(1 + f(hx - nx * 0.05, hy - ny * 0.05, hz - nz * 0.05) / 0.05 - 0.25);
/** Where the shaft's wall is met first by a dot's line, w tiles out from it: how high. */
const zOfWall = (sx: number, sy: number, w: number): number => { const u = sx / 32, q = 2 * (R - w) ** 2 - u * u; return q < 0 ? NaN : (384 - sy - 16 * Math.sqrt(q)) / ZPX; };
/** Courses and blocks: into sm (a joint) and sv. */
function blocks(s: number, z: number, mj: number): void {
  const c = fl(z / course), fz = z - c * course, long = 0.55 + 0.4 * h2(c, 5, 81), q = s / long + h2(c, 6, 82), n = fl(q), f = (q - n) * long, h = h2(n, c, 83);
  if (fz < 0.026 || f < 0.024) { if (h > 0.25) { sm = mj; sv -= 0.45; } return; }
  if (h < 0.12) sv -= 0.6; else if (h > 0.93) sv += 0.55;
  if (fz > course - 0.035) sv += 0.3;
}
const L = ((): number[] => { const l = [0.1, 0.75, 1.15], n = Math.hypot(...l); return l.map((q) => q / n); })();
/** THE LIGHT ON THE WALL: one great broad blade of day from the shaft's far mouth, down across the back; its edges are edges. 2 in it, 1 beside it, 0 away from it. */
function blade(s: number, z: number): number {
  const c = s - 1.5 - 0.62 * (z + 11), wide = 7.6 + 0.2 * (z + 16);
  if (ab(c) < wide && !(c > wide * 0.42 && c < wide * 0.62)) return z > -20 ? 2 : 1;
  return ab(c) < wide + 5.5 ? 1 : 0;
}
type Lit = { c: number; low: number; high: number; rime: number };
const out: Lit = { c: 0, low: 0, high: 0, rime: 0 };
const put = (m: number, v: number): number => rowOf(m) + cl(Math.round(v), 0, 8);
export function wallDot(sx: number, sy: number, more: boolean): Lit {
  out.c = out.low = out.high = out.rime = 0;
  const z0 = zOfWall(sx, sy, mn(3.9, R - ab(sx) / 45.2)), far = Number.isNaN(z0) ? -30 : z0;
  // (a bridge stands nearer than the wall: its line is begun higher)
  if (!eye(shaft, sx, sy, mx(far, mn(0.2, far + 9)), far - 12)) { out.c = put(ST.HOLE, 1); return out; }
  const r = Math.hypot(hx, hy);
  let a = Math.atan2(hy, hx) + Math.PI * 0.75;
  if (a > Math.PI) a -= TAU;
  const s = a * R, ox = -hx / r, oy = -hy / r, onB = hitB, m0 = sm, face = ab(nz) < 0.5;
  if ((sm === ST.WALL || sm === ST.LEDGE) && face) { const along = onB ? (ab(hx) > ab(hy) ? hx : hy) : ab(nx * ox + ny * oy) > 0.5 ? s : R - r; blocks(along, hz, ST.JOINT); }
  const ao = hollow(shaft), k = blade(onB ? s : s, hz), f = nx * L[0] + ny * L[1] + nz * L[2];
  let v = (sv * 0.75 + 1.75 + 1.3 * mx(0, nz) + 0.75 * mx(0, ny) + 0.2 * mx(0, nx) - 0.9 * mx(0, -nz) + 0.55 * k + edged(shaft) * 0.8) * ao;
  if (k && f > 0.03 && march(shaft, hx + nx * 0.03, hy + ny * 0.03, hz + nz * 0.03, L[0], L[1], L[2], 3.6) < 0) v += (k === 2 ? 2.5 : 1.0) * Math.sqrt(f);
  if (m0 === ST.HOLE) v = mn(v, 0.8 + 0.6 * k) + 0.5;
  out.c = put(sm, v);
  if (more) {
    // from below: straight up and a little toward the wall; from above: the same down
    const g = (dz: number): number => { const q = Math.hypot(0.45, 1), dx = (ox * 0.45) / q, dy = (oy * 0.45) / q, c = nx * dx + ny * dy + (nz * dz) / q; return c < 0.03 || march(shaft, hx + nx * 0.03, hy + ny * 0.03, hz + nz * 0.03, dx, dy, dz / q, 2.8) >= 0 ? 0.12 * ao : (0.3 + 0.7 * Math.sqrt(c)) * ao; };
    out.low = fl(cl(g(-1)) * 15.99); out.high = fl(cl(g(1)) * 15.99);
    // the rime: on every ledge, and in tongues down from under it; icicles from its lip
    const under = (hz / RH - fl(hz / RH)) * RH;
    let c = 0;
    if (nz > 0.6 && m0 !== ST.HOLE) c = 5.8 + (noise(hx * 2.2, hy * 2.2, 91) > 0.62 ? 0.8 : 0);
    else if (face && m0 !== ST.HOLE) {
      const t = noise(s * 1.5, 7, 92), long = 0.35 + 1.5 * t * t + 0.3 * h2(fl(s / 0.12), fl(hz / RH), 93);
      if (RH - under < long) c = 3.4 + (RH - under < long * 0.6 ? 1.2 : 0) + (k ? 0.8 : 0) + (h2(fl(s / 0.1), 4, 94) > 0.6 ? 0.8 : 0);
      else if (under < 0.25 + 0.5 * noise(s * 1.9, 3, 95)) c = 4 + (k ? 0.8 : 0);
    }
    out.rime = c ? put(ST.RIME, c * (0.6 + 0.4 * ao)) : icicle(sx, sy);
  }
  return out;
}
/** Icicles hang from a gallery's lip: on the screen's own dots, over whatever is behind. */
function icicle(sx: number, sy: number): number {
  const z = zOfWall(sx, sy, 1.08);
  if (Number.isNaN(z)) return 0;
  const k = fl(z / RH) + 1, down = k * RH - 0.28 - z, u = sx / 32, S = -Math.sqrt(mx(0, 2 * (R - 1.08) ** 2 - u * u));
  let a = Math.atan2((S - u) / 2, (S + u) / 2) + Math.PI * 0.75;
  if (a > Math.PI) a -= TAU;
  const s = a * R, h = fl((s / BW) * 2);
  if (down < 0 || down > 1.5 || shelf(h, k) < 1) return 0;
  const n = fl(sx / 7), f = (sx + 700) % 7 - 3, long = (h2(n, k, 96) < 0.25 ? 0 : 0.2 + 1.15 * h2(n, k, 97) ** 2) * (0.6 + 0.7 * noise(n * 0.2, k, 98));
  if (down > long) return 0;
  const w = 2.6 * (1 - down / long);
  return ab(f) <= w ? put(ST.RIME, f < 0 ? 7 : f > 1 ? 4 : 6) : 0;
}
export function floorDot(sx: number, sy: number, more: boolean): Lit {
  out.c = out.low = out.high = out.rime = 0;
  if (!eye(disc, sx, sy, 1.1, -27)) return out;
  const r = Math.hypot(hx, hy), a = Math.atan2(hy, hx), flat = nz > 0.8;
  if (flat && r < 8.04 && hz > -0.03) {
    floorSkin(hx, hy);
    // (the day comes down the shaft onto the middle: a tone less toward the edge, in two broad rings, uneven)
    const e = r + (noise(hx * 0.5, hy * 0.5, 63) - 0.5) * 1.6;
    out.c = put(sm, 5.1 + sv - (e > 7 ? 0.75 : e > 4.9 ? 0.4 : 0));
    out.high = 11; out.low = 0;
    return out;
  }
  if (flat && r > G0 && r < G1 + 0.2 && sm === ST.PIER && ab(hz + 0.07) < 0.02) {
    // THE GRATINGS: bars that run outward, two hoops across; between them, far down, the glow
    const n = 260, p = (a / TAU + 1) * n, f = p - fl(p), hoop = mn(ab(r - G0 - 0.12), ab(r - 8.83), ab(r - G1 - 0.02));
    if (f < 0.42 || hoop < 0.05) out.c = put(ST.GRATE, (hoop < 0.05 ? 4.6 : 3.8) + (f < 0.14 || (hoop < 0.05 && ab(r - 8.83) < 0.02) ? 1 : 0));
    else { const q = noise(hx * 0.8, hy * 0.8, 64) * 0.7 + 0.3 * noise(hx * 2.7, hy * 2.7, 65); out.c = put(ST.EMBER, 0.6 + 3.6 * q); }
    out.high = 8; out.low = 0;
    return out;
  }
  const m0 = sm;
  if (sm === ST.PIER && ab(nz) < 0.5 && hz < -0.1) blocks(ab(hx) > 9.7 || ab(hy) > 9.7 ? (ab(hx) > ab(hy) ? hx : hy) : a * mx(5.75, mn(OUT, r)), hz, ST.PJOINT);
  const ao = hollow(disc), up = mx(0, nz);
  let v = (sv * 0.75 + 2.1 + 1.9 * up + 0.9 * mx(0, ny) + 0.1 * mx(0, nx) - 1.0 * mx(0, -nz) + edged(disc) * 0.8) * ao;
  if (hz > -0.8) v += 0.8 + 0.5 * up;
  if (m0 === ST.HOLE) v = 1.2;
  out.c = put(sm, v);
  if (more) {
    const c = -nz * 0.9 + 0.25 * (nx + ny), o = c < 0.02 ? 0 : (0.3 + 0.7 * Math.sqrt(cl(c))) * ao;
    out.low = fl(cl(o) * 15.99); out.high = fl(cl((0.25 + 0.75 * up) * ao) * 13);
  }
  return out;
}

// --- what hangs: chains as thick as a man, and three things on lesser chains (godot swings them: each is drawn alone, its top at its picture's top) ---
export const HANG = { w: 520, h: 1180, big: [0, 60], small: [[60, 150], [210, 150], [360, 160]] };
export function hangDot(px: number, py: number): number {
  const which = px < 60 ? 0 : px < 210 ? 1 : px < 360 ? 2 : 3, mid = which ? HANG.small[which - 1][0] + HANG.small[which - 1][1] / 2 : 30, sx = px - mid, zt = 0, END = -9.6 - which * 1.1;
  const links = (X: number, Y: number, z: number, r: number): number => {
    const st = r * 3.3, n = fl(-z / st), f = -z - (n + 0.5) * st, U = (X - Y) * 0.7071, V = (X + Y) * 0.7071, a = n & 1 ? U : V, b = n & 1 ? V : U;
    const q = Math.hypot(mx(0, ab(f) - r * 1.0), a) ; // (a link: a long ring lying in one plane, square iron)
    return mx(ab(q - r * 0.78) - r * 0.24, ab(b) - r * 0.24) * 0.7;
  };
  const f: Solid = (X, Y, z, what) => {
    let d: number, m = ST.IRON, v = 0;
    if (!which) d = links(X, Y, z, 0.42);
    else {
      d = mx(links(X, Y, z, 0.13), END - z);
      const zz = z - END, r = Math.hypot(X, Y), oc = mx(ab(X), ab(Y), (ab(X) + ab(Y)) * 0.7071);
      const p = (e: number, mm: number, vv = 0): void => { if (e < d) { d = e; m = mm; v = vv; } };
      if (which === 1 || which === 3) {
        // a cage: roof, floor, bars, one hoop; the third hangs open, its floor half gone
        p(mx(oc - 0.62 + cl(zz + 0.55) * 0.8, ab(zz + 0.28) - 0.28) * 0.7, ST.IRON, 0.4);
        p(mx(oc - 0.64, ab(zz + 2.15) - 0.07, which === 3 ? X - 0.1 : -9), ST.WOOD, 0.4);
        const n = 10, an = (Math.atan2(Y, X) / TAU + 1) * n, af = ((an - fl(an) - 0.5) * TAU) / n, gone = which === 3 && fl(an) % n > 6;
        if (!gone) p(mx(Math.hypot(r * Math.sin(af), r * Math.cos(af) - 0.57) - 0.045, ab(zz + 1.3) - 0.85), ST.IRON, 0.5);
        p(mx(ab(oc - 0.57) - 0.05, ab(zz + 1.35) - 0.05), ST.IRON, 0.7);
      } else {
        // a stone still in its tongs
        p(mx(ab(X) - 0.5, ab(Y) - 0.42, ab(zz + 1.35) - 0.42), ST.ROCK, 0.9);
        p(mx(ab(Y) - 0.07, ab(ab(X) - 0.2 - 0.36 * cl(-zz / 0.95)) - 0.07, ab(zz + 0.62) - 0.62), ST.IRON, 0.4);
      }
    }
    if (what) { sm = m; sv = v; }
    return d * 0.85;
  };
  const u = (sx + 0.5) / 32;
  // (the eye's line, from in front of it to behind it)
  const zc = zt - (py + 0.5) / ZPX, z0 = zc + 1.1, X = u / 2 + K * 1.1, Y = -u / 2 + K * 1.1, t = march(f, X, Y, z0, EX, EX, EZ, 2.3 * NN);
  if (t < 0) return 0;
  hx = X + EX * t; hy = Y + EX * t; hz = z0 + EZ * t;
  if (hz > 0.4) return 0;
  const e = 0.012;
  nx = f(hx + e, hy, hz) - f(hx - e, hy, hz); ny = f(hx, hy + e, hz) - f(hx, hy - e, hz); nz = f(hx, hy, hz + e) - f(hx, hy, hz - e);
  const l = Math.hypot(nx, ny, nz) || 1;
  nx /= l; ny /= l; nz /= l;
  f(hx, hy, hz, true);
  const g = cl((nx * L[0] + ny * L[1] + nz * L[2]));
  return put(sm, (sv * 0.7 + 1.2 + 3.3 * g + 0.9 * edged(f)) * hollow(f));
}

// --- the pictures ---
/** Where each picture's first dot is on the floor's own screen (its middle is at (0, 384)). */
export const WALL_AT = [-1090, -270, 2180, 1190], FLOOR_AT = [-500, 160, 1000, 760];
/** (what falls on a dot and the rime on it are found with the dot itself, and kept till their own pictures are asked for) */
const kept = new Map<string, Uint32Array>();
const one = (name: string, at: number[], dot: (x: number, y: number, more: boolean) => Lit) => (x: number, y: number): Lit => {
  let k = kept.get(name);
  if (!k) kept.set(name, (k = new Uint32Array(at[2] * at[3])));
  const i = y * at[2] + x;
  if (!k[i]) { const q = dot(x + at[0], y + at[1], true); k[i] = 0x1000000 + (q.c | ((q.low * 16 + q.high) << 8) | (q.rime << 16)); if (q.rime > 255) throw new Error('rime'); return q; }
  const v = k[i] - 0x1000000;
  out.c = v & 255; out.low = (v >> 12) & 15; out.high = (v >> 8) & 15; out.rime = (v >> 16) & 255;
  return out;
};
const wallOne = one('wall', WALL_AT, wallDot), floorOne = one('floor', FLOOR_AT, floorDot);
export const PICTURES: [string, number, number, (x: number, y: number) => number][] = [
  ['wall', WALL_AT[2], WALL_AT[3], (x, y) => wallOne(x, y).c],
  ['wall_light', WALL_AT[2], WALL_AT[3], (x, y) => { const q = wallOne(x, y); return q.low * 16 + q.high; }],
  ['rime', WALL_AT[2], WALL_AT[3], (x, y) => wallOne(x, y).rime],
  ['floor', FLOOR_AT[2], FLOOR_AT[3], (x, y) => floorOne(x, y).c],
  ['floor_light', FLOOR_AT[2], FLOOR_AT[3], (x, y) => { const q = floorOne(x, y); return q.low * 16 + q.high; }],
  ['hang', HANG.w, HANG.h, hangDot],
];
