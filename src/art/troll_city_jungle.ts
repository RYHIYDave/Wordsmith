// THE JUNGLE ROUND THE TROLLS' CITY (troll_city.ts): the wall of trunks, creepers, ferns and great leaves that has eaten it, painted by the hand of the logging camp
// (jungle_camp.ts: its giants, bushes, fronds and lianas, as they are) in the city's own dots, and laid behind and round what is built there (`over`). It hides no ground
// anybody walks on: behind the clearing it is as high as the picture goes, before it no higher than a knee.
//   In dots, (0, 0) the middle of the clearing: right along the screen, down it.
import * as C from './jungle_camp';
import { hash } from './jungle_kit';
import { mul, norm, sub, dot, cross, add } from './skeleton';
import type { V3 } from './skeleton';
import { Solid7, along, ramp7 } from './anew_solid';
import { clumpAt, clumpLight, leafTuft, mats, paintSolid, row } from './chief_anew';

export const PW = 2560, PH = 1440, OX = 1280, OY = 820;
const mx = Math.max, mn = Math.min, hy = Math.hypot;
/** How far the clearing reaches, tiles; its edge goes in and out. */
export const REACH = 9.6;
const edgeAt = (a: number): number => REACH + 0.35 * Math.sin(a * 3 + 1.1) + 0.25 * Math.sin(a * 7 + 0.4) + 0.16 * Math.sin(a * 13 + 2);
/** The way in: a street of the old city, from below on the left (tiles from the middle; along y). */
export const STREET = { half: 1.55, end: 21 };
/** How far a place is inside the open, tiles (below 0 outside it). */
export function open(x: number, y: number): number {
  const r = hy(x, y), a = edgeAt(Math.atan2(y, x)) - r;
  const s = y > 5 ? mn(STREET.half + 0.25 * Math.sin(y * 1.9) - Math.abs(x - 0.35 * Math.sin(y * 0.45)), STREET.end - y) : -9;
  return mx(a, s);
}
/** (the same, by the dots of the picture) */
export const openAt = (sx: number, sy: number): number => open((sx / 32 + sy / 16) / 2, (sy / 16 - sx / 32) / 2);

const HAZE: C.RGB = [20, 50, 60], BLACK: C.RGB = [7, 14, 28];
const mix = (a: C.RGB, b: C.RGB, k: number): C.RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** What stands: [where its foot is, how thick, how far off in the haze]. */
const GIANTS: [number, number, number, number][] = [
  // (the farthest first: pale blue-green columns, one behind the other)
  ...Array.from({ length: 24 }, (_, i): [number, number, number, number] => [-1230 + i * 107 + (hash(i, 1, 5) - 0.5) * 60, -500 - 60 * hash(i, 2, 5) + Math.abs(-1230 + i * 107) * 0.12, 20 + 9 * hash(i, 3, 5), 0.8]),
  ...Array.from({ length: 17 }, (_, i): [number, number, number, number] => [-1210 + i * 151 + (hash(i, 1, 6) - 0.5) * 80, -405 - 45 * hash(i, 2, 6) + Math.abs(-1210 + i * 151) * 0.2, 28 + 12 * hash(i, 3, 6), 0.55]),
  [-438, -318, 42, 0.3], [-182, -334, 38, 0.34], [205, -338, 40, 0.34], [420, -318, 44, 0.3], [-640, -240, 50, 0.28], [655, -232, 50, 0.28], [-850, -150, 54, 0.28], [860, -140, 54, 0.28], [-1090, -60, 60, 0.28], [1100, -40, 60, 0.28],
  [-322, -262, 56, 0], [330, -266, 58, 0], [-548, -168, 80, 0], [560, -160, 84, 0], [-760, 30, 94, 0], [775, 50, 96, 0], [-1010, 150, 96, 0], [1030, 170, 98, 0], [-900, 400, 104, 0], [930, 420, 106, 0], [-1210, 360, 90, 0], [1220, 380, 90, 0],
];
/** THE HOST OF THE FIG: it stands on the great head, and its roots hang over it (troll_city_things.ts). */
const HOST: [number, number, number, number] = [-26, -334, 40, 0];

/** A SHRUB WITH HIS LEAVES: the same tufts, the same clumps, the same gold, orange and red as lie on his back (chief_anew_things.ts hillSolid), on a low dome over a few woody stems. */
export function shrub(seed: number, wide: number, high: number): { d: Uint8ClampedArray | Uint8Array; w: number; h: number; ax: number; ay: number } {
  const b = new Solid7(), M = mats(b), R = 41, spin = seed * 77 * Math.PI / 180;
  const bark = b.stuff({ ramp: ramp7('#1c1428', '#302234', '#4a3038', '#6a4440', '#86583e', '#a87a56', '#d0a67c'), gain: 1.5, lift: 0.02 });
  const turn = (d: V3): V3 => [d[0] * Math.cos(spin) - d[1] * Math.sin(spin), d[0] * Math.sin(spin) + d[1] * Math.cos(spin), d[2]];
  const on = (d: V3, off: number): V3 => { const q = R + 11 * clumpAt(turn(d)).high - 5 + off; return [d[0] * q * wide, d[1] * q * wide, mx(-1, (d[2] * q + 7) * high)]; };
  const dome = (i: number, j: number): V3 => { const a = (i / 8) * 1.75, l = (j / 20) * Math.PI * 2; return [Math.sin(a) * Math.cos(l), Math.sin(a) * Math.sin(l), Math.cos(a)]; };
  b.loft('sod', M.sod, Array.from({ length: 9 }, (_, i) => Array.from({ length: 20 }, (_, j) => on(dome(i + 0.01, j), -4))), { cap: [true, true] });
  for (let i = 0; i < 5; i++) { const a = i * 1.35 + seed, o: V3 = [Math.cos(a) * 6 * wide, Math.sin(a) * 6 * wide, -1], e: V3 = [Math.cos(a) * 30 * wide, Math.sin(a) * 30 * wide, 13 * high]; b.loft(`stem${i}`, bark, along([row(o, 2.6), row(e, 1.4)], [0, 0, 1], 5), { cap: [true, true] }); }
  const N = 620;
  for (let i = 0; i < N; i++) {
    const z = 1 - 1.22 * ((i + 0.5) / N), a = i * 137.508 * Math.PI / 180 + seed, s = Math.sqrt(mx(0, 1 - z * z)), d: V3 = [s * Math.cos(a), s * Math.sin(a), z], h1 = hash(i, 2, 187 + seed), h2 = hash(i, 3, 187 + seed), c = clumpAt(turn(d));
    const mid = [c.mid[0] * Math.cos(-spin) - c.mid[1] * Math.sin(-spin), c.mid[0] * Math.sin(-spin) + c.mid[1] * Math.cos(-spin), c.mid[2]] as V3;
    const fall = norm(cross(cross(d, [0, 0, -1]), d), [1, 0, 0]), side = mul(sub(d, mul(mid, dot(d, mid))), R), way = norm(add(add(mul(fall, 0.75), mul(norm(side, fall), 0.75)), mul(d, 0.25 + 0.2 * h1)));
    leafTuft(b, `gr${i % 7}`, M[c.leaf(h1)], on(d, 0.4 + 0.6 * h1), way, d, clumpLight(d, side, c), 10 + 4 * h2, 2.8 + 1.0 * h1, c.dark + (hash(i, 4, 187) - 0.5) * 0.14, i, -1e9);
  }
  const s = paintSolid(b, 'front');
  return { d: s.px.d as Uint8ClampedArray, w: s.px.w, h: s.px.h, ax: s.ax, ay: s.ay };
}
/** Where they stand: at the clearing's edge, some lower, some broader; he lies down among them. */
export const SHRUBS: [number, number, number, number, number][] = [[178, -206, 1, 1.0, 0.95], [-186, -212, 2, 0.8, 0.9], [-520, 128, 3, 1.0, 0.8], [506, -92, 4, 0.95, 0.95], [366, 186, 5, 0.8, 0.42]];
/** WHERE NOTHING GROWS UP before what is built: [middle, how far to each side, up and down]. */
const CLEAR: [number, number, number, number][] = [[-34, -226, 124, 42], [-424, -40, 90, 46], [-494, 66, 84, 44], [-400, 150, 60, 30], [448, 92, 60, 30], [-418, -176, 74, 26], [396, -166, 78, 26], [-158, -196, 30, 22], [324, -138, 34, 22], [-270, -130, 34, 20], [-186, -196, 50, 22], [258, -136, 34, 20], [404, 14, 34, 20], [104, -150, 100, 40]];
const clearOf = (x: number, y: number): boolean => CLEAR.some(([a, b, p, q]) => hy((x - a) / p, (y - b) / q) < 1);

export interface Painted { rgb: Uint8ClampedArray; near: Float32Array }
export function paintJungle(only?: { giants?: boolean }): Painted {
  const S = new C.Scene(PW, PH), X = (x: number): number => x + OX, Y = (y: number): number => y + OY, L = C.LEAF, all = [...GIANTS, HOST];
  // --- the deep of it: blue-green air between the farthest trunks, leaves in it, darker toward the ground and toward the eye
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const sx = x - OX, sy = y - OY, o = openAt(sx, sy);
    if (o > 0.35) continue;
    const up = C.step(-240, -430, sy - Math.abs(sx) * 0.1), n = C.vn(x / 34, y / 22, 3) * 0.6 + C.vn(x / 9, y / 7, 4) * 0.4, dt = C.dither(x, y) * 0.08;
    let c: C.RGB;
    if (up > 0.02) c = mix(L[1], n + dt > 0.62 ? [38, 82, 84] : n + dt > 0.42 ? HAZE : [14, 36, 50], up); else {
      // (its floor: black earth, moss, leaves that rot; lighter by the clearing)
      const near = C.step(-5, 0, o), k = 0.7 + near * 2.1 + (n - 0.5) * 3.2 + dt * 4;
      c = L[Math.max(0, Math.min(5, Math.round(k)))];
    }
    S.put(x, y, c);
  }
  // --- the trunks, far ones first
  for (const [x, y, r, fog] of all) {
    const seed = Math.round(x * 3 + y * 7 + r), t = C.giant(r, mx(120, Y(y) + 20), seed, undefined, fog ? 0.5 : 0.44);
    C.lay(S, { d: t.d, ax: t.C.ax, ay: t.C.ay, x: X(x), y: Y(y), fog, sink: 2 }, HAZE);
  }
  if (only?.giants) return { rgb: S.rgb, near: S.z };
  // --- what grows on the near trunks, high up: ferns in the forks of their bark, creepers wound down from them
  for (const [n, [x, y, r, fog]] of all.entries()) {
    if (fog > 0.4) continue;
    for (let q = 0; q < (fog ? 3 : 6); q++) {
      const h = 130 + 420 * hash(n, q, 81), u = (hash(n, q, 82) - 0.5) * 1.7 * r, k = 15 + 15 * hash(n, q, 83) + r * 0.08;
      for (let e = 0; e < 3; e++) C.bush(S, X(x + u + (e - 1) * k * 0.6), Y(y) + r * 0.4 - (e & 1) * 4, k, (fog ? 1.7 : 2.3) + (u < 0 ? 0.9 : 0) + 0.7 * hash(n, q, 84), n * 31 + q * 7 + e, h + r * 0.4);
      if (q & 1) C.liana(S, Array.from({ length: 10 }, (_, j): [number, number] => [X(x + u) + Math.sin(j * 0.8 + n) * 6 + j * (hash(n, q, 85) - 0.5) * 5, Y(y) - h + j * (12 + 10 * hash(n, q, 86))]), 1.4 + 1.2 * hash(n, q, 87), 2.4 + hash(n, q, 88), 1.5 * Y(y) + 0.5 * h + 6, 300 + n * 9 + q, 0.4);
    }
  }
  // --- creepers from trunk to trunk, and straight down out of the roof
  const hang: [number, number, number, number, number, number, number][] = [[-548, -470, -322, -430, 80, 3.4, 2.4], [-322, -420, -40, -470, 60, 2.6, 2.8], [330, -440, 20, -480, 70, 2.8, 2.6], [560, -430, 330, -400, 84, 3.4, 2.6], [-760, -330, -548, -360, 90, 3.8, 2.2], [775, -300, 560, -350, 90, 3.8, 2.2], [-1010, -240, -760, -220, 80, 4, 2], [1030, -220, 775, -210, 80, 4, 2], [-640, -520, -430, -540, 70, 2.4, 1.8], [420, -540, 655, -520, 70, 2.4, 1.8]];
  hang.forEach(([a, b, c, d, drop, r, tone], i) => C.liana(S, C.sag([X(a), Y(b)], [X(c), Y(d)], drop, 22), r, tone, 1.5 * Y(-170), 41 + i, 0.42));
  for (let i = 0; i < 46; i++) {
    const x = -1240 + i * 55 + (hash(i, 1, 21) - 0.5) * 50, foot = -290 + Math.abs(x) * 0.2, top = Y(foot) - 300 - 190 * hash(i, 2, 21), len = 90 + 190 * hash(i, 3, 21);
    C.liana(S, Array.from({ length: 12 }, (_, j): [number, number] => [X(x) + Math.sin(j * 0.9 + i) * 5 + j * (hash(i, 4, 21) - 0.5) * 3, mx(-20, top) + (j / 11) * len]), 1.3 + 1.4 * hash(i, 5, 21), 1.7 + 1.1 * hash(i, 6, 21), 1.5 * Y(foot - 40 * (i % 3)), 60 + i, 0.34);
  }
  // --- the roof of leaves, its underside: heaps of broad leaves that hang into the picture from above
  for (let i = 0; i < 260; i++) {
    const x = -1270 + (i * 0.618 % 1) * 2540, k = hash(i, 2, 31), y = -560 + 150 * k * k - 26 + Math.abs(x) * 0.09, tn = 1.1 + 1.5 * k + (hash(i, 7, 31) > 0.84 ? 1.7 : 0);
    for (let j = 0; j < 9; j++) { const a = Math.PI * (0.08 + 0.84 * ((j * 0.618 + k) % 1)), l = 26 + 26 * hash(i, j, 32); C.leaf(S, X(x) + Math.cos(a) * l * 0.2, Y(y), a, l, l * 0.27, tn + (hash(i, j, 33) - 0.5), 1.5 * Y(-190 - 90 * k), 0.45, i * 9 + j, j % 4 === 0 ? 6 : 0); }
  }
  // --- THE GREEN: ferns and bushes from the depth to the clearing's edge, brightest where the sun reaches in
  const trunk = (x: number, y: number, i: number): boolean => all.some(([a, b, r]) => hy((x - a) / r, (y - b - r * 0.35) / (r * 0.6)) < 0.8 + hash(i, 6, 71) * 0.35);
  let i = 0;
  for (let y = -400; y < 640; y += 12) for (let x = -1280; x < 1290; x += 25) {
    i++;
    const sx = x + (hash(i, 1, 71) - 0.5) * 22, sy = y + (hash(i, 2, 71) - 0.5) * 12, o = openAt(sx, sy);
    if (o > -0.12 || o < -30 || hash(i, 3, 71) < 0.26 || trunk(sx, sy, i) || clearOf(sx, sy)) continue;
    // (before the clearing nothing may stand up into it: as high as it is far from its edge)
    let gap = 99;
    for (let q = 4; q < 90; q += 5) if (openAt(sx, sy - q) > 0) { gap = q; break; }
    const size = mn(15 + hash(i, 5, 71) * 18 * (1 + mx(0, sy) / 700), gap * 0.62 + 3), lit = C.step(-3.2, -0.2, o);
    const patch = C.vn(sx / 120, sy / 60, 73), tone = 1.3 + 2.6 * lit + (patch > 0.6 ? 0.9 : 0) - (sy > 330 ? 0.7 : 0) - (sy < -300 ? 0.6 : 0) + (hash(i, 4, 71) - 0.5) * 0.8;
    C.bush(S, X(sx), Y(sy), size, tone, i);
  }
  // --- great leaves and ferns close to the eye along the picture's foot, dark
  for (let q = 0; q < 60; q++) {
    const x = -1240 + q * 42 + (hash(q, 1, 91) - 0.5) * 40, y = 430 + 150 * hash(q, 2, 91) + Math.abs(x) * 0.02, a = -Math.PI * (0.18 + 0.64 * hash(q, 3, 91)), l = 90 + 80 * hash(q, 4, 91);
    if (openAt(x, y - l * 0.9) > -1.2) continue;
    if (q % 3) C.frond(S, X(x), Y(y), a, l * 1.2, 1.3 + hash(q, 5, 91), 1.5 * Y(y) + 40, 0.9, 90 + q, 0.34); else C.leaf(S, X(x), Y(y), a, l, l * 0.24, 1.2 + 0.9 * hash(q, 5, 91), 1.5 * Y(y) + 40, 0.7, 90 + q, 0);
  }
  // --- the shrubs
  for (const [x, y, seed, wide, high] of SHRUBS) {
    const s = shrub(seed, wide, high);
    for (let v = 0; v < s.h; v++) for (let u = 0; u < s.w; u++) { const o = (v * s.w + u) * 4; if (s.d[o + 3] < 128) continue; const dy = v - s.ay; S.at(X(x) + u - s.ax, Y(y) + dy, 1.5 * Y(y) + 0.5 * mx(0, -dy) + 14, [s.d[o], s.d[o + 1], s.d[o + 2]]); }
  }
  void BLACK;
  return { rgb: S.rgb, near: S.z };
}
