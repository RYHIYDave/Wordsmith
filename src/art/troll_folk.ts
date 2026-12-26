// THE PRISON'S TROLLS PAINTED ANEW: the troll brute, the red troll, the Troll Bannerman (floors 1 to 10). Behind the game's SMALL_TROLLS_ANEW, off
// (godot/scripts/small_trolls.gd); nothing of the game imports this but its bake and its pictures (tools/godot_bake_trolls.ts, tools/troll_look.ts).
// They are the Troll Chieftain's people (art/chieftain-anew): his hide of wet slate in flat pieces, his low heavy head before his breast, his hump the
// highest of him, his bones; but no hill grows on them: THE PRISON is on them, its iron at neck and wrists, its broken chains.
//   THE BRUTE: a mane of black bristles down his hump; a square balk of a cell's door post for a club, banded, spiked.
//   THE RED TROLL (a third bigger): the bars of the door he broke, torn out with their crossbar, stand over his hump like a crest; iron on his left
//     shoulder and over his jaw; his club an iron-flanged mace of a post.
//   THE BANNERMAN (as much bigger): antlers, and over him on a pole a torn hide with a troll's face in tar on it.
// How they stand, how long their arms are and how they strike is art/brute2_moves.ts (the owner's picks: the club over his shoulder; his swing): a
// pose here is a pose there. Lengths are his own, a length a picture dot, all of him made `K` times as big at the end.
import { BODY_ONLY } from './body_only';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import type { Px } from '../engine/px';
import { BR_STAND, CHIEF_K, GUARD_K, clubOf, frameOf, jointsOf, segsOf } from './brute2_sculpt';
import type { BrPose } from './brute2_sculpt';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export type Troll = 'brute' | 'guard' | 'chief';
export const TROLLS: readonly Troll[] = ['brute', 'guard', 'chief'];
export const TROLL_K: Record<Troll, number> = { brute: 1, guard: GUARD_K, chief: CHIEF_K };
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const hash = (a: number, b: number, s: number): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
const turned = (v: V3, k: V3, deg: number): V3 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); };

// --- WHAT THEY ARE MADE OF: seven tones each, darkest first (the bake lays other lists of colours over HIDE, CLOTH and MANE) ----------------------
export const TT: Record<string, readonly string[]> = {
  slate: ['#2a2348', '#3c3661', '#51537c', '#717d9c', '#9aa9b6', '#c5d0cc', '#f0f2e4'],
  moss: ['#26243e', '#363c50', '#4a5a60', '#6b8078', '#96a894', '#c4cdb2', '#eff0da'],
  clay: ['#2e2040', '#463252', '#625066', '#86747e', '#ac9c98', '#d2c6b8', '#f6eedc'],
  red: ['#2e1230', '#4c1c34', '#702e3a', '#964a44', '#b8705c', '#d89e80', '#f6d8b8'],
  rust: ['#321428', '#561e2c', '#7e3030', '#a64a38', '#c8704e', '#e49e76', '#f8d8b0'],
  wine: ['#28122e', '#421e3c', '#5e304a', '#80485c', '#a46a74', '#c89a98', '#ecd0c2'],
  mane: ['#0e0a20', '#1a142e', '#2a223e', '#40364e', '#5e5262', '#867a80', '#b8aea8'],
  hair2: ['#1a1024', '#2e1c30', '#48303a', '#684a46', '#8c6a58', '#b49274', '#dcc09a'],
  bone: ['#30263e', '#564a5a', '#857a78', '#b2a996', '#d8d0b6', '#f1ecd4', '#fffff2'],
  bark: ['#1a1224', '#2e2030', '#483438', '#684e44', '#8c6c56', '#b4946e', '#e0c69a'],
  wood: ['#3a2a38', '#5e4844', '#86684e', '#ac8a62', '#cfb081', '#ecd4a6', '#fff2d0'],
  iron: ['#16142c', '#2a2a46', '#444862', '#686e84', '#969cac', '#ccd2d8', '#fbfdfa'],
  leather: ['#1a1020', '#30202c', '#4c3638', '#6e5246', '#94745a', '#bc9a74', '#e4cca2'],
  flag: ['#2c1c30', '#4a3440', '#705450', '#987a64', '#bc9e7c', '#dac49c', '#f2e4c2'],
  cloth: ['#260f28', '#421830', '#662434', '#8a383c', '#ae5a4e', '#ce8a70', '#ecc4a0'],
  maw: ['#0c0614', '#180c1e', '#2a1228', '#46182e', '#662838', '#8c4448', '#b46e64'],
  eye: ['#6a2410', '#b0501a', '#ea8a1c', '#ffb428', '#ffd24a', '#ffec90', '#fffce4'],
  // (the prison's own floor, thrown up: cold grey stone)
  dust: ['#1c182c', '#302c40', '#4a4656', '#66626e', '#868288', '#a8a4a2', '#ccc8be'],
};
export const TROLL_COLOURS: Record<Troll, readonly Record<string, string>[]> = {
  brute: [{ slate: 'slate' }, { slate: 'moss', mane: 'hair2' }, { slate: 'clay' }],
  guard: [{ red: 'red' }, { red: 'rust', mane: 'hair2' }, { red: 'wine' }],
  chief: [{ slate: 'slate' }, { slate: 'moss', mane: 'hair2' }, { slate: 'clay' }],
};
const COLD: RGB = [206, 222, 222];
const NIGHT: RGB = [112, 132, 186];

export interface TrollFrame {
  q: BrPose;
  /** Where his club was, these last moments: its head's near end and its tip, oldest first. */
  smear?: readonly (readonly [V3, V3])[];
  /** How far that sheet is gone, 0 to 1. */
  gone?: number;
  /** What his club has struck out of the floor: where, and how long ago (0 to 1). */
  burst?: { at: V3; k: number };
  /** His seat: asleep on the floor, his head on his breast. */
  shut?: boolean;
}
type Row = { p: V3; x: number; y: number; o?: number };
const row = (p: V3, x: number, y = x, o = 0): Row => ({ p, x, y, o });

/** A hand closed round a shaft at `g` along `ax` (its thumb toward `ax`), come to it from `from`. */
function grip(b: Solid7, n: string, m: number, g: V3, ax: V3, from: V3, r: number, K: number): void {
  const o = sq(from, ax), t = cross(ax, o), P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r, -wd), P(deg, r, wd), P(deg, r + 2.4 * K, wd * 0.86), P(deg, r + 2.4 * K, -wd * 0.86)];
  b.loft(`${n}palm`, m, [pal(-62, 2.4 * K), pal(0, 3.2 * K), pal(58, 3.2 * K)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.62 * K, last = [206, 226, 222, 204][i];
    b.loft(`${n}f${i % 2}`, m, along([44, 98, 150, last].map((deg, j) => row(P(deg, r + [2.2, 1.9, 1.5, 1.0][j] * K ** 0.7, h), (1.1 - j * 0.1) * K ** 0.8)), ax, 4, 45), { cap: [true, true], dk: (k) => (k % 2 ? -0.05 : 0.07) });
  }
  b.loft(`${n}th`, m, along([P(-46, r + 1.9 * K, 1.8 * K), P(-104, r + 1.8, 3.2 * K), P(-162, r + 1.2, 3.6 * K)].map((p, j) => row(p, (1.5 - j * 0.24) * K ** 0.75)), ax, 4, 45), { cap: [true, true] });
}
/** An open hand from the wrist `w` along `d`, its back toward `n`; `curl` 0 spread, 1 half closed. */
function open(b: Solid7, nm: string, m: number, nail: number, w: V3, d: V3, n: V3, side: number, curl: number, K: number): void {
  const a = norm(cross(n, d));
  const pal = (h: number, wd: number, th: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => at3(w, d, h * K, a, u * wd * K, n, v * th * K));
  b.loft(`${nm}palm`, m, [pal(-0.8, 2.0, 1.6), pal(2.2, 3.1, 1.7), pal(4.6, 3.2, 1.2)], { cap: [true, true] });
  const finger = (q: string, base: V3, dir: V3, L: number, bd: number, r: number): void => {
    const ax = norm(cross(n, dir));
    let p = base, v = dir;
    const pts: V3[] = [p];
    for (const s of [0.5, 0.36]) { v = turned(v, ax, bd); p = at3(p, v, L * s); pts.push(p); }
    b.loft(q, m, along(pts.map((c, i) => row(c, (r - i * 0.22) * K ** 0.85)), n, 4, 45), { cap: [true, true] });
    b.loft(`${q}n`, nail, along([row(at3(p, v, -0.3), 0.95 * K ** 0.7), row(at3(p, turned(v, ax, 24), 2.6 * K), 0.15)], n, 4), { cap: [true, true] });
  };
  for (let i = 0; i < 3; i++) { const k = i - 1; finger(`${nm}f${i}`, at3(w, d, 4.2 * K, a, k * 2.0 * K), norm(at3(d, a, k * 0.4 * (1 - curl))), [5.2, 5.8, 5.0][i] * K, lerp(12, 62, curl), 1.6); }
  finger(`${nm}th`, at3(w, d, 1.4 * K, a, side * 2.4 * K), norm(at3(mul(d, 0.6), a, side * 0.9, n, -0.3)), 4.6 * K, lerp(8, 34, curl), 1.5);
}
/** A chain hanging: links by turns broadside and edge-on, from `p` down along `d`, `n` of them. */
function chain(b: Solid7, nm: string, m: number, p: V3, d: V3, sway: V3, n: number, k: number, broad: V3): void {
  let c = p;
  for (let i = 0; i < n; i++) {
    const w = norm(add(d, mul(sway, 0.05 * (i + 1)))), x = sq(broad, w), y = cross(w, x), e = i % 2 ? 0.42 : 1.35;
    const q: V3 = at3(c, w, 1.75 * k), fl: V3 = [q[0], q[1], Math.max(0.9, q[2])];
    b.block(`${nm}${i}`, m, fl, mul(w, 1.95 * k), mul(x, e * k), mul(y, 0.55 * k), i % 2 ? -0.1 : 0.05);
    c = at3(c, w, 3.1 * k);
  }
}

const TRUNK: readonly (readonly [number, number, number, number, number])[] = [
  // u, the middle's f, before, behind, to a side
  [20.5, 0, 5, 6, 8], [24, 0, 9.5, 9.5, 12.5], [28, 1, 12.5, 10, 14.2], [32, 1.5, 13, 10.5, 14.5], [37, 0.5, 10.5, 12, 14.6], [42, -1, 9.5, 13, 15.6], [47, -3, 9, 13, 16], [52, -5, 8, 12, 14.2], [56.5, -7, 6.5, 9, 10.4], [60, -8.6, 3.4, 4.6, 5], [61.2, -9, 0.6, 0.6, 0.6],
];

export function solidTroll(who: Troll, fr: TrollFrame): Solid7 {
  const Q: BrPose = { ...BR_STAND, ...fr.q }, b = new Solid7(), S = segsOf(Q), J = jointsOf(Q), guard = who === 'guard', chief = who === 'chief';
  b.fire = ramp7(...TT.eye);
  const creased = (n: number, k: number) => (u: number, v: number, t: number): number => {
    const w = Math.sin(v * 21 + k) * 0.035 + Math.sin(v * 8 + k * 2) * 0.05, x = (u + w) * n, q = x - Math.floor(x);
    if (hash(Math.floor(x), Math.floor(v * 4), 40 + k) > 0.55 && q < 0.13) return -1;
    return t > 1 && t < 5 && hash(Math.floor(x), Math.floor(v * 7), 60 + k) > 0.93 ? 1 : 0;
  };
  const R = (n: string) => ramp7(...TT[n]);
  const skin = guard ? 'red' : 'slate';
  const M = {
    hide: b.stuff({ ramp: R(skin), gain: 1.3, lift: -0.12, gloss: 0.985, shine: 1, whole: 5, paint: creased(6, 1) }),
    limb: b.stuff({ ramp: R(skin), gain: 1.28, lift: -0.1, gloss: 0.985, shine: 1, whole: 4 }),
    face: b.stuff({ ramp: R(skin), gain: 1.3, lift: -0.02, least: 1, whole: 3 }),
    mane: b.stuff({ ramp: R('mane'), gain: 1.15, lift: -0.1, edge: true, bold: 1.2 }),
    bone: b.stuff({ ramp: R('bone'), gain: 1.5, lift: 0.1, least: 1, bold: 1.5 }),
    bark: b.stuff({ ramp: R('bark'), gain: 1.6, lift: 0.05, edge: true, paint: (u, v) => { const g = (v * 8 + 0.5 * Math.sin(u * 13)) % 1; return g < 0.16 ? -1 : 0; } }),
    wood: b.stuff({ ramp: R('wood'), gain: 1.4, lift: 0.06 }),
    iron: b.stuff({ ramp: R('iron'), gain: 1.45, lift: -0.1, gloss: 0.94, shine: 1, bold: 1.2, paint: (u, v, t) => (t > 1 && hash(Math.floor(u * 6), Math.floor(v * 11), 17) > 0.88 ? -1 : 0) }),
    leather: b.stuff({ ramp: R('leather'), gain: 1.4, lift: -0.16, edge: true }),
    cloth: b.stuff({ ramp: R('cloth'), gain: 1.35, lift: 0.08, least: 1 }),
    dark: b.stuff({ ramp: ramp7('#0e0820', '#0e0820', '#150c28', '#1c1230', '#241838', '#2c1e40', '#362648'), takes: 0, bold: 1.2 }),
    flag: b.stuff({ ramp: R('flag'), gain: 1.2, lift: 0.04, least: 1 }),
    maw: b.stuff({ ramp: R('maw'), gain: 1.2, lift: 0.0, takes: 0.4 }),
    eye: b.stuff({ ramp: R('eye'), glows: true, takes: 0, bold: 3, paint: (u, _v, t) => Math.round(u) - t }),
    dust: b.stuff({ ramp: R('dust'), glows: true, takes: 0, paint: (u, _v, t) => Math.round(u) - t }),
  };
  const C = S.chest, w0 = C([0, 0, 0]), F = sub(C([1, 0, 0]), w0), Lf = sub(C([0, 1, 0]), w0), Up = sub(C([0, 0, 1]), w0);
  const T = (q: V3): V3 => { const k = sm((q[2] - 25) / 17); return k < 0.5 ? lerp3(S.hips(q), S.waist(q), k * 2) : lerp3(S.waist(q), C(q), k * 2 - 1); };
  const sw = Q.swing;

  // --- HIS LEGS: two stumps, folded at the knee, broad flat feet that grip the floor ----------------------------------------------------------------
  const caps: { a: V3; b: V3; r: number }[] = [];
  for (const s of [1, -1] as const) {
    const n = s > 0 ? 'L' : 'R', g = J.leg[s], toe = (s > 0 ? Q.toeL : Q.toeR) * 50 * D, out = s * 15 * D;
    const f: V3 = [Math.cos(out), Math.sin(out), 0], l: V3 = [-f[1], f[0], 0];
    // (up on its toes it turns about them, and no part of it goes under the floor)
    const ff: V3 = [f[0] * Math.cos(toe), f[1] * Math.cos(toe), -Math.sin(toe)], fu: V3 = [f[0] * Math.sin(toe), f[1] * Math.sin(toe), Math.cos(toe)];
    const sec = (a: V3, x: number, w: number, h: number): V3[] => [[-1, 0], [-0.95, 0.6], [-0.45, 1], [0.45, 1], [0.95, 0.6], [1, 0]].map(([q, z]) => at3(a, ff, x, l, q * w, fu, -3.9 + z * h));
    const low = (a: V3): number => Math.min(...sec(a, -5.5, 4, 1).map((p) => p[2]), ...sec(a, 9.8, 5, 1).map((p) => p[2]));
    const a: V3 = [g.ankle[0], g.ankle[1], g.ankle[2] + Math.max(0, 0.1 - low(g.ankle))];
    const th = norm(sub(g.knee, g.hip)), sh = norm(sub(a, g.knee)), kf = sq([1, s * 0.3, 0], th);
    b.loft(`thigh${n}`, M.limb, along([row(at3(g.hip, th, -3), 5.6, 6), row(at3(g.hip, th, 1.5), 7.4, 7.4), row(at3(g.hip, th, 7), 7.0, 7.0), row(at3(g.knee, th, 1), 5.4, 5.8)], kf, 8, 22), { cap: [true, true] });
    b.loft(`shin${n}`, M.limb, along([row(at3(g.knee, sh, -3), 3.6, 4.2), row(at3(g.knee, sh, -0.6), 6.4, 6.2, 0.6), row(at3(g.knee, sh, 2.6), 5.4, 5.8), row(at3(a, sh, -4.6), 6.4, 6.4), row(at3(a, sh, 0.8), 5.6, 5.6)], sq(kf, sh), 8, 22), { cap: [true, true], dk: (i) => (i === 1 ? -0.1 : 0) });
    b.loft(`foot${n}`, M.limb, [sec(a, -5.8, 3.4, 3.4), sec(a, -3.6, 5, 5.4), sec(a, 1.6, 5.6, 5.8), sec(a, 6.6, 6.4, 4.2), sec(a, 8.8, 6.4, 3.2)], { cap: [true, true] });
    for (const [y, x] of [[-4.2, 9.0], [0, 10.2], [4.3, 8.8]] as const) {
      const c = at3(a, ff, x, l, y, fu, -2.2);
      b.ball(`toe${n}${y}`, M.limb, c, mul(ff, 2.8), mul(l, 2.2), mul(fu, 1.75), 3, 6);
      b.loft(`nail${n}${y}`, M.bone, along([row(at3(c, ff, 1.8, fu, 0.2), 1.3, 0.9), row(at3(c, ff, 4.3, fu, -0.9), 0.4, 0.3)], l, 4), { cap: [true, true] });
    }
    caps.push({ a: g.hip, b: g.knee, r: 7.6 }, { a: g.knee, b: a, r: 6.6 });
  }
  // --- HIS TRUNK: a gut over the belt, a groove down his breast, and the hump over all ---------------------------------------------------------------
  const wide = guard ? 1.05 : 1;
  const on = (u: number, deg: number, o: number): V3 => {
    let i = 0;
    while (i < TRUNK.length - 2 && TRUNK[i + 1][0] < u) i++;
    const p = TRUNK[i], c = TRUNK[i + 1], k = clamp((u - p[0]) / (c[0] - p[0])), [, f, fr0, bk, sd] = p.map((v, j) => lerp(v, c[j], k));
    const a = deg * D, cs = Math.cos(a), sn = Math.sin(a), ad = Math.abs(((deg + 540) % 360) - 180), chest = clamp(1 - Math.abs(u - 44) / 10) * Q.breath * 1.2;
    const brst = u > 37 && u < 50 ? (ad < 14 ? -1.6 : ad < 60 ? 1.2 : 0) : 0, spine = ad > 162 && u < 50 ? -1.4 : 0, r = (cs > 0 ? fr0 : bk) + o + chest + brst + spine;
    const lag = clamp(1 - Math.abs(u - 29) / 8) * Math.max(0, cs) * 0.12;
    return T([f + Math.sign(cs) * Math.abs(cs) ** 0.86 * r + sw[0] * lag, Math.sign(sn) * Math.abs(sn) ** 0.86 * (sd * wide + o + chest * 0.5) + sw[1] * lag, u + sw[2] * lag]);
  };
  {
    const N = 16, us = [20.5, 24, 28, 31.5, 34, 38, 43, 47.5, 52, 56, 59.4, 61.2];
    b.loft('trunk', M.hide, us.map((u, i) => Array.from({ length: N }, (_, j) => on(u, (j / N) * 360 + 11, i === 4 ? -0.8 : (hash(i, j, 27) - 0.5) * 0.9))), { cap: [true, true], dk: (i, j) => (hash(i >> 1, j >> 1, 28) - 0.5) * 0.07 });
    // (his neck, two rolls round the root of his head)
  }
  // --- HIS HEAD: low before his breast, thrust forward, on a neck as thick as itself -----------------------------------------------------------------
  const pitch = Q.lean - Q.headUp, yaw = Q.twist * 0.6 + Q.headTurn, hd = (v: V3): V3 => {
    const cl = Math.cos(pitch * D), sl = Math.sin(pitch * D), ct = Math.cos(yaw * D), st = Math.sin(yaw * D), f1 = v[0] * cl + v[2] * sl, u1 = -v[0] * sl + v[2] * cl;
    return [f1 * ct - v[1] * st, f1 * st + v[1] * ct, u1];
  };
  const hf = hd([1, 0, 0]), hl = hd([0, 1, 0]), hu = hd([0, 0, 1]), root = C([4, 0, 47.5]), hc = at3(add(root, mul(hd([1, 0, 0.12]), 11.6)), Up, 0.6), HK = guard || chief ? 0.86 : 0.92;
  const H = (f: number, l: number, u: number): V3 => at3(hc, hf, f * HK, hl, l * HK, hu, u * HK);
  {
    const ax = norm(sub(hc, C([-2, 0, 46]))), x = sq(Up, ax), y = cross(ax, x);
    for (let k = 0; k < 2; k++) { const c = at3(root, ax, -1 + k * 4.6), r = 10.4 - k * 1.5; b.loft(`neck${k}`, M.limb, [ring(at3(c, ax, -3), mul(x, r * 0.8), mul(y, r), 10), ring(at3(c, ax, -0.6), mul(x, r * 0.95), mul(y, r * 1.14), 10), ring(at3(c, ax, 2), mul(x, r * 0.86), mul(y, r * 1.02), 10)], { cap: [true, true] }); }
    // THE PRISON'S COLLAR, still on him, and what is left of its chain
    const c = at3(root, ax, 1.8), O = (d: number, q: number): V3[] => ring(at3(c, ax, d, Up, -0.4), mul(x, 9.3 + q), mul(y, 10.8 + q), 12);
    b.loft('collar', M.iron, [O(-1.6, -0.4), O(-1.6, 1.1), O(1.6, 1.1), O(1.6, -0.4)], {});
    const hang = at3(at3(c, x, -10.6), F, 0.5);
    chain(b, 'chc', M.iron, hang, norm(add([0, 0, -1], mul(F, 0.16))), sw, chief ? 2 : 4, 1.05, Lf);
  }
  headOf(b, M, who, H, Q, hf, hl, hu, fr.shut === true);

  // --- HIS ARMS: a boulder of a shoulder, a forearm thicker than the arm, iron at the wrist ------------------------------------------------------------
  const club = clubOf(Q), two = Q.twoHand > 0.6 && !Q.dropped;
  for (const s of [1, -1] as const) {
    const n = s > 0 ? 'L' : 'R', g = J.arm[s], a = norm(sub(g.elbow, g.top)), c = norm(sub(g.wrist, g.elbow)), out = sq(mul(Lf, s), a), hinge = norm(cross(a, c), out), q0 = sq(cross(hinge, c), c);
    b.loft(`arm${n}`, M.limb, along([row(at3(g.top, Lf, -s * 6, Up, 0.6), 7, 7), row(at3(g.top, Lf, -s * 1, Up, 0.8), 8, 7.8), row(at3(g.top, a, 4, out, 0.6), 7.4, 7.2), row(at3(g.elbow, a, -5), 5.6, 5.6), row(at3(g.elbow, a, 0.6), 5.2, 5.2)], F, 8, 22), { cap: [true, true], dk: (i, j) => (hash(1, j, 33) - 0.5) * 0.06 });
    b.loft(`fore${n}`, M.limb, along([row(at3(g.elbow, c, -4), 2.6, 2.8), row(at3(g.elbow, c, -1.6), 5.4, 5.4), row(at3(g.elbow, c, 2.6), 7.2, 6.8), row(at3(g.elbow, c, 6), 6.8, 6.4), row(at3(g.wrist, c, 0.4), 4.2, 4)], q0, 8, 22), { cap: [true, true], dk: (i, j) => (hash(1, j, 34) - 0.5) * 0.06 });
    const cw = guard ? 6.6 : 3.4;
    b.loft(`cuff${n}`, M.iron, along([row(at3(g.wrist, c, -cw - 1.2), 5.2), row(at3(g.wrist, c, -cw - 1.2), guard ? 7.4 : 6.5), row(at3(g.wrist, c, -1), 5.6), row(at3(g.wrist, c, -1), 4)], q0, 9), {});
    if (s > 0 && !two) chain(b, 'chw', M.iron, at3(at3(g.wrist, c, -2), [0, 0, 1], -5), [0, 0, -1], sw, 3, 0.95, F);
    const K = 1.22;
    if (s < 0 && !Q.dropped) grip(b, 'handR', M.limb, g.fist, club.dir, sub(g.wrist, g.fist), 2.1, K);
    else if (s > 0 && two) grip(b, 'handL', M.limb, g.fist, club.dir, sub(g.wrist, g.fist), 2.1, K);
    else open(b, `hand${n}`, M.limb, M.bone, at3(g.wrist, c, 0.4), c, sq(at3(mul(Lf, 0.5 * s), Up, 1, F, -0.5), c), -s, s > 0 ? clamp(0.15 + 0.85 * Q.fist) : 0.3, K);
  }

  // --- ROUND HIS LOINS: a belt of rope, tongues of hide off it, kept off his legs --------------------------------------------------------------------
  {
    const belt = (o: number, u: number): V3[] => Array.from({ length: 14 }, (_, j) => on(u, (j / 14) * 360, o));
    b.loft('belt', guard ? M.iron : M.leather, [belt(0.2, 23.4), belt(1.7, 24), belt(1.7, 26.2), belt(0.2, 27)], { dk: (i, j) => (j % 2 ? -0.05 : 0.04) });
    const lie = Math.abs(Q.fall ?? 0) > 20;
    const free = (p: V3, w: V3): V3 => {
      let q = p;
      for (let i = 0; i < 16; i++) {
        let bad = false;
        for (const c of caps) { const ab = sub(c.b, c.a), t = clamp(dot(sub(q, c.a), ab) / (dot(ab, ab) || 1)); if (len(sub(q, add(c.a, mul(ab, t)))) < c.r + 0.6) bad = true; }
        if (!bad) break;
        q = add(q, mul(w, 0.9));
      }
      return [q[0], q[1], lie ? q[2] : Math.max(0.8, q[2])];
    };
    for (let j = 0; j < 11; j++) {
      const deg = j * (360 / 11) + 8, a = on(24.4, deg - 15, 1.4), c = on(24.4, deg + 15, 1.4), m = lerp3(a, c, 0.5), w0b = sub(m, S.hips([0, 0, 24])), w = norm([w0b[0], w0b[1], 0], [1, 0, 0]), sd = norm(cross([0, 0, 1], w));
      const back = Math.abs(((deg + 540) % 360) - 180) > 120, L = (back ? 15 : 12) + 5 * hash(j, 1, 51), wd = 4.6 - 0.8 * hash(j, 2, 51), dn: V3 = S.hips([0, 0, -1]) && [0, 0, -1];
      const P = (k: number, x: number): V3 => free(add(at3(at3(at3(m, w, 1 + 1.6 * k), dn, L * k), sd, x * wd * (1 - 0.18 * k)), mul(sw, 0.5 * k * k)), w);
      b.loft(`flap${j}`, chief && j % 3 === 0 ? M.cloth : M.leather, [[a, c], [P(0.5, -1), P(0.5, 1)], [P(0.95, -1), P(0.82, 0.9)]], { open: true, dk: () => (hash(j, 5, 41) - 0.5) * 0.22 });
      b.tri(`flap${j}`, chief && j % 3 === 0 ? M.cloth : M.leather, P(0.95, -1), P(0.82, 0.9), P(1.15, -0.45), -0.08);
    }
  }
  backOf(b, M, who, { C, F, Lf, Up, on, sw });
  clubOf7(b, M, who, club.end, club.dir);

  // --- WHAT HIS BLOW TEARS OUT OF THE AIR AND THE FLOOR: the sheet the club itself sweeps; dust and broken stone, gone in frames ------------------------
  const over = tipped(Q, b);
  const F1 = b.tris.length;
  if (fr.smear && fr.smear.length > 1 && !BODY_ONLY.on) {
    const s = fr.smear, n = s.length - 1, P = (q: number, z: number): V3 => { const c = clamp(q, 0, n - 0.001), i = Math.floor(c); return lerp3(lerp3(s[i][0], s[i][1], z), lerp3(s[i + 1][0], s[i + 1][1], z), c - i); };
    // (ONE TORN SHEET of air and grit: three broad pieces of it edge to edge along the club's own path, hard and dark where the wood runs, tattered behind; it goes from its tail)
    const gone = fr.gone ?? 0;
    const NQ = 16, NZ = 8, V = (i: number, j: number): V3 => P(n * clamp((i + (i < NQ ? 0.7 * (hash(i, j, 71) - 0.5) : 0)) / NQ), 0.02 + ((j + (j > 0 && j < NZ ? 0.6 * (hash(i, j, 72) - 0.5) : 0)) / NZ));
    for (let i = 0; i < NQ; i++) for (let j = 0; j < NZ; j++) {
      // (each of the three has its own tail; toward it bits of two or three together are gone out of the sheet)
      const k = (i + 0.5) / NQ, third = Math.min(2, Math.floor(j / 2.7)), tail = [0.44, 0.24, 0.32][third] + 0.16 * hash(j, 1, 75) + 0.7 * gone, age = clamp((k - tail) / (1 - tail));
      if (k < tail || hash(i >> 1, (j >> 1) + third * 5, 74) > 0.3 + age * 0.95 || hash(i, j, 76) > 0.62 + age * 0.75) continue;
      // (dark along the wood's own edge, all its length; paler inside; darker again as it thins)
      const tn = j === NZ - 1 ? 1 : j === NZ - 2 ? 2 : hash(i >> 1, j, 77) > 1 - 0.75 * age ? 4 : 3, uv = [tn, 0, tn, 0, tn, 0] as const, A = V(i, j), B = V(i, j + 1), c = V(i + 1, j + 1), d = V(i + 1, j);
      b.tri('sheet', M.dust, A, B, c, 0, -1, uv); b.tri('sheet', M.dust, A, c, d, 0, -1, uv);
    }
    for (let k = 0; k < 7; k++) { const c = add(P(n * (0.1 + 0.6 * hash(k, 1, 73)), 0.1 + hash(k, 2, 73)), [0, 0, 5 * (hash(k, 3, 73) - 0.3)]), z = 0.8 + 0.7 * hash(k, 4, 73); b.block('grit', M.dust, [c[0], c[1], Math.max(0.8, c[2])], [z, 0, 0], [0, z, 0], [0, 0, z]); for (const t of b.tris.slice(-12) as unknown as { uv: number[] }[]) t.uv = [k % 3 + 2, 0, k % 3 + 2, 0, k % 3 + 2, 0]; }
  }
  if (fr.burst && !BODY_ONLY.on) {
    const { at, k } = fr.burst, go = 1 - (1 - k) ** 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 360 + 14 * hash(i, 1, 81), w: V3 = [Math.cos(a * D), Math.sin(a * D), 0], sd = cross([0, 0, 1], w), r = 7 + (9 + 8 * hash(i, 2, 81)) * go, h = (3 + 5 * hash(i, 3, 81)) * Math.sin(Math.PI * clamp(0.25 + 0.75 * k)), wd = 5 + 3 * hash(i, 4, 81), c = at3([at[0], at[1], 0], w, r);
      if (hash(i, 5, 81) < k * 1.1 - 0.25) continue;
      const tn = clamp(Math.round(3.4 - 1.6 * k + hash(i, 6, 81)), 0, 6);
      b.tri(`du${i}`, M.dust, at3(c, sd, -wd, [0, 0, 1], 0.4), at3(c, sd, wd, [0, 0, 1], 0.4), at3(c, w, 4 * go, sd, wd * (hash(i, 7, 81) - 0.5), [0, 0, 1], h), 0, -1, [tn, 0, tn, 0, tn, 0]);
      b.tri(`du${i}`, M.dust, at3(c, sd, -wd * 0.2, [0, 0, 1], 0.4), at3(c, sd, wd * 1.5, [0, 0, 1], 0.4), at3(c, w, 5 * go, sd, wd * 0.9, [0, 0, 1], h * 0.55), 0, -1, [tn - 1, 0, tn - 1, 0, tn - 1, 0]);
    }
    for (let i = 0; i < 12; i++) {
      const a = hash(i, 1, 83) * 360, w: V3 = [Math.cos(a * D), Math.sin(a * D), 0], r = 6 + 20 * k * (0.5 + hash(i, 2, 83)), h = 20 * hash(i, 3, 83) * 4 * k * (1 - k) + 1, z = (1.3 + 1.9 * hash(i, 4, 83)), c = at3([at[0], at[1], 0], w, r, [0, 0, 1], h);
      b.block(`st${i}`, M.dust, c, turned([z, 0, 0], [0.3, 0.5, 0.8], a + k * 300), turned([0, z * 0.8, 0], [0.3, 0.5, 0.8], a + k * 300), turned([0, 0, z * 0.45], [0.3, 0.5, 0.8], a + k * 300));
      for (const t of b.tris.slice(-12) as unknown as { uv: number[] }[]) t.uv = [2 + (i % 4), 0, 2 + (i % 4), 0, 2 + (i % 4), 0];
    }
  }
  void over; void F1;
  return b;
}
type Mt = Record<string, number>;

/** HIS HEAD: a long low skull, a shelf of a brow, gold eyes deep under it; an underbite like a drawer, two tusks out of it. */
function headOf(b: Solid7, M: Mt, who: Troll, H: (f: number, l: number, u: number) => V3, Q: BrPose, hf: V3, hl: V3, hu: V3, shut: boolean): void {
  const jw = clamp(Q.jaw), JP: V3 = [-2, 0, -2], J = (f: number, l: number, u: number): V3 => { const a = jw * 32 * D, x = f - JP[0], z = u - JP[2]; return H(JP[0] + x * Math.cos(a) + z * Math.sin(a) - jw * 0.8, l, JP[2] - x * Math.sin(a) + z * Math.cos(a) - jw * 1.6); };
  const O = (f: number, w: number, top: number, bot: number): V3[] => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); return H(f, Math.sign(s) * Math.abs(s) ** 0.8 * w, c > 0 ? c ** 0.85 * top : -(Math.abs(c) ** 0.85) * bot); });
  b.loft('skull', M.face, [O(-9, 4.5, 4, 3), O(-6, 7.8, 7.4, 5), O(-0.5, 9.2, 8.4, 6), O(4.4, 8.8, 7.2, 5.4), O(6.8, 7.6, 5.4, 4)], { cap: [true, true], dk: (i, j) => (hash(i, j, 22) - 0.5) * 0.06 });
  // (the brow: a ledge of bone from side to side; over the eyes, dark under it)
  b.loft('brow', M.face, [-9.4, -6.4, -2.6, 0, 2.6, 6.4, 9.4].map((l) => { const a = Math.abs(l), f = 9.8 - a * a * 0.036, u = 3.4 + 0.22 * a, t = a > 8 ? 1.3 : a < 1 ? 1.8 : 2.2; return [H(f, l, u - t * 0.6), H(f + 1, l, u + 0.4), H(f - 0.8, l, u + t), H(f - 5, l, u + t * 1.1), H(f - 4.6, l, u - t * 0.7)]; }), { cap: [true, true], dk: (_i, j) => (j === 1 ? 0.07 : 0) });
  for (const S of [1, -1]) {
    b.quad(`sock${S}`, M.dark, H(7.8, S * 1.4, 3.6), H(5.8, S * 8.0, 4.2), H(6.6, S * 7.6, -1.6), H(8.3, S * 1.6, -1.4), 0, -1);
    if (Q.eyes > 0.3 && !shut) {
      b.quad(`eye${S}`, M.eye, H(9.2, S * 1.9, -1.2), H(8.2, S * 6.6, 0), H(7.9, S * 7.2, 2.9), H(9.0, S * 2.5, 1.1), 0, -1, [3, 0, 3, 0]);
      b.quad(`eyec${S}`, M.eye, H(9.5, S * 3.1, -0.5), H(9.2, S * 5.2, 0.1), H(9.1, S * 5.4, 1.9), H(9.4, S * 3.5, 1.2), 0, -1, [5, 0, 5, 0]);
    }
    b.loft(`cheek${S}`, M.face, along([row(H(5.6, S * 7.6, -1.4), 1.7), row(H(6.0, S * 8.0, -4.2), 2.6, 2.8), row(H(4.2, S * 7.8, -8), 1.6)], hf, 6), { cap: [true, true] });
    // (long ears, hanging out and back)
    const tip: V3 = H(-9.5, S * 17.5, -1.4), a = who === 'guard' && S < 0 ? 0.62 : 1;
    b.loft(`ear${S}`, M.face, [[H(-0.5, S * 8.2, 4.2), H(-4.2, S * 8, -0.6)], [H(-3.4, S * 12.6 * lerp(0.9, 1, a), 4.0), H(-6.4, S * 11.8 * lerp(0.9, 1, a), -1.2)], [a < 1 ? H(-5, S * 13.6, 2) : tip, a < 1 ? H(-6.4, S * 12.6, -0.4) : at3(tip, hu, -0.5)]], { open: true, back: M.maw });
  }
  b.loft('nose', M.face, [[H(8.4, -1.6, 2.2), H(9.4, 0, 2.4), H(8.4, 1.6, 2.2)], [H(8.8, -3.6, -2.4), H(11.8, 0.2, -2), H(8.8, 3.6, -2.4)], [H(8.0, -3.4, -4.2), H(10.4, 0.1, -4), H(8.0, 3.4, -4.2)]], { open: true, dk: () => -0.04 });
  b.loft('maw', M.maw, [[H(8.2, -5, -4.4), H(9, 0, -4.2), H(8.2, 5, -4.4), H(1, 5, -4), H(1, -5, -4)], [J(8.4, -5.4, -6.8), J(9.8, 0, -6.8), J(8.4, 5.4, -6.8), J(1, 5.4, -6), J(1, -5.4, -6)]], { cap: [true, true] });
  // (the jaw, thrust out beyond all of it; the red troll's shod with iron)
  const jm = who === 'guard' ? M.iron : M.face;
  b.loft('jaw', jm, [
    [J(-1, -8, -4.8), J(6.6, -8.2, -5.8), J(12.4, -5.0, -6.2), J(13.8, 0, -6.4), J(12.4, 5.0, -6.2), J(6.6, 8.2, -5.8), J(-1, 8, -4.8)],
    [J(-2, -8.2, -8), J(6.6, -8.6, -9.4), J(13, -5.2, -9.8), J(14.6, 0, -9.8), J(13, 5.2, -9.8), J(6.6, 8.6, -9.4), J(-2, 8.2, -8)],
    [J(-2, -6, -10.8), J(5.6, -5.8, -12.8), J(10.6, -3.4, -12.8), J(11.8, 0, -12.8), J(10.6, 3.4, -12.8), J(5.6, 5.8, -12.8), J(-2, 6, -10.8)],
  ], { cap: [true, true], dk: (i) => (i === 0 ? 0.05 : -0.05) });
  for (const l of [-1.9, 1.3]) b.loft(`tooth${l}`, M.bone, along([row(J(12, l, -6.4), 1.0), row(J(12.4, l, -3.8), 0.4)], hf, 4, 45), { cap: [true, true] });
  const tusk = (S: number, L: number): void => b.loft(`tusk${S}`, M.bone, along([row(J(10, S * 5.4, -7.6), 2.0), row(J(12.6, S * 8.0, -4.4), 1.9), row(J(12.6, S * 9.8, -4.4 + 4.4 * L), 1.4), row(J(10.6, S * 10.4, -4.4 + 8.4 * L), 0.25)], hf, 5), { cap: [true, true] });
  tusk(-1, 1); tusk(1, who === 'guard' ? 0.35 : 0.8);
  if (Q.eyes > 0.3 && !shut) b.glows.push({ a: H(9.6, 4.4, 1), b: H(9.6, -4.4, 1), r: 3.2, k: 0.66 });
  if (who === 'chief') {
    // THE ANTLERS, lashed on over his brow: a great beam out, back and up on each side, tines off its front edge
    const N = 12, B = (r: number, z: number): V3[] => Array.from({ length: N }, (_, j) => { const a = (j / N) * Math.PI * 2; return H(-1 + Math.cos(a) * (8.2 + r), Math.sin(a) * (8.8 + r), z + 6.4 + 0.8 * Math.cos(a)); });
    b.loft('crband', M.leather, [B(-0.5, -0.8), B(0.7, -0.6), B(0.7, 1), B(-0.4, 1.3)], {});
    for (const S of [1, -1]) {
      const V = (f: number, l: number, u: number): V3 => H(f, S * l, u), beam: V3[] = [V(0, 6, 7), V(-1.5, 11.5, 13), V(-4, 18.5, 18), V(-6, 22.5, 26), S > 0 ? V(-5, 21.5, 35) : V(-6, 20.5, 31)];
      b.loft(`ant${S}`, M.bone, along(beam.map((p, i) => row(p, [2.3, 2.1, 1.8, 1.5, 0.35][i])), hf, 5), { cap: [true, true] });
      const tine = (i: number, k: number, to: V3): void => { const p = lerp3(beam[i], beam[i + 1], k), e = add(p, add(add(mul(hf, to[0]), mul(hl, S * to[1])), mul(hu, to[2]))); b.loft(`tine${S}${i}`, M.bone, along([row(p, 1.45), row(at3(lerp3(p, e, 0.55), hu, -1), 1.2), row(e, 0.25)], hl, 4), { cap: [true, true] }); };
      tine(0, 0.6, [7, 1.5, 6.5]); tine(1, 0.6, [6, 1, 10]); if (S > 0) tine(2, 0.5, [4, -3, 11]);
    }
  }
}

interface Back { C: (q: V3) => V3; F: V3; Lf: V3; Up: V3; on: (u: number, deg: number, o: number) => V3; sw: V3 }
/** WHAT IS ON HIS BACK: what tells one from another as a black shape. */
function backOf(b: Solid7, M: Mt, who: Troll, r: Back): void {
  const { C, F, Lf, Up, on, sw } = r;
  if (who !== 'guard') {
    // THE MANE: a ridge of black bristles from his crown over the hump and down his back; big tongues, each over the one below
    const pts: readonly (readonly [number, number])[] = [[35, 180], [38.5, 180], [42, 180], [45.5, 180], [49, 180], [52, 180], [55, 180], [57.6, 180], [60, 180], [61, 180], [59, 0], [55.5, 0], [52, 0]];
    pts.forEach(([u, deg], i) => {
      const front = deg === 0, spread = front ? 15 : i > 6 ? 30 : 13;
      for (const s of [-1.6, -0.55, 0.55, 1.6]) {
        const p = on(u, deg + s * spread, -0.4), o = norm(sub(on(u, deg + s * spread, 4), p)), k = clamp((u - 40) / 20), h1 = hash(i, s * 5 + 9, 91);
        const way = norm(add(add(mul(o, 0.42 + 0.35 * k), mul(F, -0.45 - 0.5 * k)), add(mul(Up, lerp(-0.85, 0.5, k)), mul(sw, 0.03)))), sd = norm(cross(way, o), Lf), L = (Math.abs(s) > 1 ? 7 : 10.5) + 4 * h1;
        const a = at3(p, sd, -3.2), c = at3(p, sd, 3.2), e = at3(p, way, L, sd, s * 1.2), m = at3(p, way, L * 0.4, o, 1.6);
        b.tri(`man${i}`, M.mane, a, m, e, 0.05); b.tri(`man${i}`, M.mane, m, c, e, -0.12); b.tri(`man${i}`, M.mane, a, c, m, -0.04);
      }
    });
  }
  if (who === 'guard') {
    // THE DOOR HE BROKE: five bars and the crossbar they are still fast in, on straps over his hump; bent, no two of a height
    const P = (f: number, l: number, u: number): V3 => C([f, l, u]);
    b.loft('cross', M.iron, along([row(P(-19.5, -17, 45), 1.9, 1.5), row(P(-21, 0, 46.5), 1.9, 1.5), row(P(-19.5, 17, 45), 1.9, 1.5)], Up, 4, 45), { cap: [true, true] });
    b.loft('cross2', M.iron, along([row(P(-15.5, -14.5, 29), 1.9, 1.5), row(P(-16.5, 0, 28), 1.9, 1.5), row(P(-15.5, 14.5, 29), 1.9, 1.5)], Up, 4, 45), { cap: [true, true] });
    [[-14, 66, -19, -17], [-7, 76, -20, -11], [0, 71, -22, 1.5], [7, 80, -19, 10], [14, 63, -21, 20]].forEach(([l, top, f, l2], i) => {
      const a = P(-16.2, l * 0.98, 26), m = P(-20.6, l, 46), k = P(-19.5, l, 58), e = P(f, l2, top);
      b.loft(`bar${i}`, M.iron, along([row(a, 1.5), row(m, 1.6), row(k, 1.55), row(e, 1.3)], F, 5), { cap: [true, true] });
      b.loft(`bare${i}`, M.iron, along([row(e, 1.3), row(at3(e, norm(sub(e, k)), 4.4), 0.2)], F, 5), { cap: [true, true] });
    });
    // (the straps, crossed before him)
    for (const s of [1, -1]) b.loft(`strap${s}`, M.leather, [0, 1, 2, 3, 4].map((i) => { const u = 53 - i * 6, d = s * (58 - i * 26); return [on(u + 2.2, d, 1), on(u - 2.2, d, 1)]; }), { open: true });
    // THE IRON ON HIS LEFT SHOULDER: three plates over one another, two spikes
    const c = C([-1.5, 18.5, 48.5]);
    for (let i = 0; i < 3; i++) {
      const rr = 10.6 - i * 0.5, dn = i * 4.2;
      b.loft(`plate${i}`, M.iron, [0, 1, 2, 3].map((k) => Array.from({ length: 7 }, (_, j) => { const a = (-100 + j * 33.3) * D, e = (78 - k * 21 - i * 13) * D; return at3(at3(c, F, Math.sin(a) * Math.cos(e) * rr, Lf, Math.cos(a) * Math.cos(e) * rr + 1.6, Up, Math.sin(e) * rr), Up, -dn * 0.55); })), { open: true, dk: (k) => (k === 2 ? 0.08 : 0) });
    }
    for (const [f, l, u] of [[-3, 2, 9.5], [3.4, 6.4, 7.4]] as const) { const o = norm(at3(at3(mul(F, f), Lf, l), Up, u)); b.loft(`sp${f}`, M.iron, along([row(at3(c, o, 9), 2.1), row(at3(c, o, 18), 0.2)], F, 5), { cap: [true, true] }); }
  }
  if (who === 'chief') {
    // THE BANNER: a pole lashed to his back, a crossbar at its head, a hide hanging from it, torn; a troll's face in tar on it, mouth to mouth
    const base = C([-15, 7, 30]), up = norm(add([0, 0, 1], add(mul(Up, 0.5), mul(F, -0.08)))), P = (h: number): V3 => at3(base, up, h), top = 66, sway = mul(sw, 0.35);
    b.loft('pole', M.bark, along([row(P(0), 1.5), row(P(30), 1.5), row(P(top + 3), 1.2)], F, 6), { cap: [true, true] });
    b.ball('knob', M.bone, P(top + 5), mul(F, 2.8), mul(Lf, 2.6), mul(up, 3.0), 3, 7);
    for (const s of [1, -1]) { b.loft(`horn${s}`, M.bone, along([row(P(top + 4.4), 1.1), row(at3(P(top + 6), Lf, s * 4.4), 1), row(at3(P(top + 10), Lf, s * 5.4), 0.2)], F, 4), { cap: [true, true] }); }
    b.loft('yard', M.bark, along([row(at3(P(top - 1), Lf, -14, up, 1.5), 1.1), row(P(top - 1), 1.4), row(at3(P(top - 1), Lf, 14, up, -1), 1.1)], up, 5), { cap: [true, true] });
    for (const h of [6, 16]) b.loft(`lash${h}`, M.leather, along([row(P(h - 1.2), 2.7), row(P(h + 1.2), 2.7)], F, 7), { cap: [true, true] });
    const NX = 8, NY = 6, wide = 12.6, long = 30;
    const G = (i: number, j: number): V3 => { const x = (i / NX) * 2 - 1, y = j / NY, fold = 1.5 * Math.sin(i * 1.7 + y * 2.4) * (0.4 + y), rag = j === NY ? [-1, 4.5, -3, 1.5, 7, -2, 3.5, -4, 2][i] : 0; return add(at3(at3(P(top - 2 + 1.2 * -x), Lf, x * wide * (1 - 0.1 * y)), [0, 0, 1], -(long + rag) * y, F, -1.6 + fold - 3 * y), mul(sway, y * y * 1.6)); };
    const paint = b.stuff({ ...b.stuffs[M.flag], paint: (u, v, t) => {
      const x = v * 2 - 1, y = u;
      // (a troll's face in black tar: two slanting eyes, a saw of teeth from edge to edge)
      const e = Math.abs(x), saw = 0.6 + 0.09 * (Math.abs(((x * 3.6 + 40) % 1) - 0.5) * 4 - 1) - 0.05 * e;
      if (e > 0.14 && e < 0.66 && y > 0.36 - 0.2 * e && y < 0.24 + 0.24 * (1 - Math.abs(e - 0.42) * 2.6) - 0.2 * (e - 0.4)) return [M.dark, 2];
      if (e < 0.8 && Math.abs(y - saw) < 0.05) return [M.dark, 2];
      return y < 0.07 ? -1 : 0;
    } });
    b.loft('flag', paint, Array.from({ length: NY + 1 }, (_, j) => Array.from({ length: NX + 1 }, (_, i) => G(i, j))), { open: true });
    // (an old bear's pelt round his shoulders)
    for (let i = 0; i < 15; i++) {
      const deg = 60 + (i / 14) * 240, s0 = on(53, deg, 1.6), e0 = on(41 - 4 * hash(i, 1, 95), deg, 4.4), sd = norm(sub(on(50, deg + 9, 1), on(50, deg - 9, 1)));
      b.quad(`pelt${i % 3}`, M.mane, at3(s0, sd, -3.4), at3(s0, sd, 3.4), at3(e0, sd, 2.6), at3(e0, sd, -2.8), (hash(i, 2, 95) - 0.4) * 0.3);
      b.tri(`pelt${i % 3}`, M.mane, at3(e0, sd, -2.8), at3(e0, sd, 2.6), add(at3(e0, sd, 0.4, [0, 0, 1], -4.5), mul(sw, 0.2)), -0.1);
    }
  }
}

/** HIS CLUB from the end of its haft along `d`. The brute's and the Bannerman's: a balk of a door post, square, its corners split, banded, spiked. The red
 *  troll's: the same post shod with six flanges of iron. */
function clubOf7(b: Solid7, M: Mt, who: Troll, e: V3, d: V3): void {
  const x = sq([0.25, 0.5, 0.8], d), y = cross(d, x), P = (a: number, u = 0, v = 0): V3 => at3(e, d, a, x, u, y, v);
  b.loft('clgrip', M.leather, along([row(P(-1), 1.6), row(P(0), 2.3), row(P(6), 2.0), row(P(13), 2.1), row(P(17), 2.4)], x, 7), { cap: [true, true], dk: (i, j) => ((i + j) % 2 ? -0.09 : 0.06) });
  const box = (a: number, r: number, q = r): V3[] => [P(a, -r, -q), P(a, r, -q), P(a, r, q), P(a, -r, q)];
  if (who === 'guard') {
    b.loft('clhaft', M.iron, along([row(P(16), 2.4), row(P(28), 2.7), row(P(48), 3.4)], x, 7), { cap: [true, true] });
    for (let i = 0; i < 6; i++) {
      const a = i * 60 * D, o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), s = cross(d, o), Z = (h: number, k: number, t: number): V3 => at3(e, d, h, o, k, s, t);
      b.loft(`fl${i}`, M.iron, [[Z(28, 2.4, -0.9), Z(28, 2.4, 0.9), Z(28, 3, 0)], [Z(33, 2.4, -1), Z(33, 2.4, 1), Z(33, 9.6, 0)], [Z(41, 2.4, -1), Z(41, 2.4, 1), Z(42, 10.6, 0)], [Z(48, 2.4, -0.9), Z(48, 2.4, 0.9), Z(47, 4, 0)]], { cap: [true, true], dk: () => (i % 2 ? -0.05 : 0.05) });
    }
    b.loft('cltip', M.iron, along([row(P(48), 3.6), row(P(50), 3), row(P(55), 0.3)], x, 6), { cap: [true, true] });
    for (const h of [20, 25]) b.loft(`ringi${h}`, M.iron, along([row(P(h - 0.9), 3.5), row(P(h + 0.9), 3.5)], x, 7), { cap: [true, true] });
    return;
  }
  b.loft('clpost', M.bark, [box(15, 2.2), box(21, 3.0), box(27, 4.9, 4.5), box(36, 5.6, 5.2), box(45, 6.2, 5.9), box(46.6, 5.8, 5.4)], { cap: [true, false], dk: (_i, j) => (j % 2 ? -0.03 : 0.04) });
  // (its broken end: pale splinters)
  b.quad('clend', M.wood, P(46.5, -5.8, -5.4), P(46.5, 5.8, -5.4), P(46.5, 5.8, 5.4), P(46.5, -5.8, 5.4));
  [[-3.4, -2.6, 4.6], [2.6, -3, 2.6], [3.2, 2.8, 5.6], [-2.8, 3, 3.2]].forEach(([u, v, h], i) => b.loft(`spl${i}`, M.wood, [[P(46, u - 2.2, v - 2), P(46, u + 2.2, v - 2), P(46, u + 2.2, v + 2), P(46, u - 2.2, v + 2)], [P(46 + h, u + 0.6, v), P(46 + h, u + 1, v), P(46 + h, u + 1, v + 0.4), P(46 + h, u + 0.6, v + 0.4)]], { cap: [false, true] }));
  for (const [h, r] of [[28.5, 5.7], [41.5, 7]] as const) b.loft(`band${h}`, M.iron, [box(h - 1.5, r - 0.6), box(h - 1.5, r + 0.3), box(h + 1.5, r + 0.6), box(h + 1.5, r - 0.4)], {});
  for (const [h, a] of [[35, 0], [34.6, 90], [35.4, 180], [34.8, 270], [44.4, 45], [44.6, 225]] as const) { const o = add(mul(x, Math.cos(a * D)), mul(y, Math.sin(a * D))); b.loft(`spike${h}${a}`, M.iron, along([row(at3(P(h), o, 5), 1.7), row(at3(P(h), o, 11), 0.2)], d, 4, 45), { cap: [true, true] }); }
}

/** HIM GONE OVER (his death, a blow that threw him): all of him but a club let go turned about the floor under his toes, and laid on the floor. */
function tipped(Q: BrPose, b: Solid7): boolean {
  if (!Q.fall) return false;
  const th = Q.fall * D, c = Math.cos(th), s = Math.sin(th), p0 = Q.fallAt ?? 9, tr = (v: V3): V3 => { const f = v[0] - p0; return [f * c + v[2] * s + p0, v[1], -f * s + v[2] * c]; }, way = (v: V3): V3 => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  const names = b.partNames(), T = b.tris as unknown as { p: V3[]; n: V3; g: number }[], mine = T.filter((t) => !(Q.dropped && /^(cl|spl|band|spike|fl\d|ringi)/.test(names[t.g])));
  for (const t of mine) { t.p = t.p.map(tr); t.n = way(t.n); }
  let low = 1e9;
  for (const t of mine) if (/^(trunk|fore|shin|skull|foot|arm|thigh)/.test(names[t.g])) for (const p of t.p) low = Math.min(low, p[2]);
  const by = Math.max(0, -low - 1.5);
  for (const t of mine) t.p = t.p.map((p) => [p[0], p[1], Math.max(0.05, p[2] + by)] as V3);
  for (const g of b.glows as unknown as { a: V3; b: V3 }[]) { g.a = add(tr(g.a), [0, 0, by]); g.b = add(tr(g.b), [0, 0, by]); }
  return true;
}

export const TROLL_CANVAS: Record<Troll, { w: number; h: number; ax: number; ay: number }> = { brute: { w: 300, h: 270, ax: 150, ay: 175 }, guard: { w: 400, h: 350, ax: 200, ay: 225 }, chief: { w: 400, h: 350, ax: 200, ay: 225 } };
export interface TrollDrawn { px: Px; eyes: [number, number][] }
/** HIM, one moment, `turn` degrees to his left of facing down the screen and to the right. */
export function paintTroll(who: Troll, fr: TrollFrame, turn: number): TrollDrawn {
  const b = solidTroll(who, fr), K = TROLL_K[who], { P } = frameOf(45 + turn + (fr.q.turn ?? 0)), C = TROLL_CANVAS[who], G = (q: V3): V3 => mul(P(q[0], q[1], q[2]), K);
  for (const t of b.tris as unknown as { p: V3[]; n: V3 }[]) { t.p = t.p.map(G); t.n = P(t.n[0], t.n[1], t.n[2]); }
  const eyes: [number, number][] = [], DUST = b.stuffs.findIndex((q) => q.glows && q.bold === undefined);
  const st = stage('front', C.ax, C.ay, C);
  for (const g of b.glows as unknown as { a: V3; b: V3; r: number }[]) { g.a = G(g.a); g.b = G(g.b); g.r *= K; }
  const dr = paint7(b, st, [], C.w, C.h, null), { stuff, tone } = dr, W = C.w, d = dr.px.d;
  // (an eye's light only where an eye is seen)
  const names = dr.names, sum = new Map<string, number[]>();
  for (let k = 0; k < stuff.length; k++) { const n = stuff[k] >= 0 && stuff[k] < 1000 ? names[dr.piece[k]] : ''; if (n.startsWith('eye') && !n.startsWith('eyec')) { const s = sum.get(n) ?? [0, 0, 0]; s[0] += k % W; s[1] += Math.floor(k / W); s[2]++; sum.set(n, s); } }
  for (const s of sum.values()) if (s[2] > 0) eyes.push([s[0] / s[2] + 0.5, s[1] / s[2] + 0.5]);
  const line = (is: (k: number) => boolean, c: RGB, least: number): void => {
    const on = new Uint8Array(stuff.length), seen = new Uint8Array(stuff.length);
    for (let y = 1; y < C.h - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (stuff[k] >= 0 && !b.stuffs[stuff[k]].glows && is(k)) on[k] = 1; }
    for (let k0 = 0; k0 < on.length; k0++) if (on[k0] && !seen[k0]) {
      const own = [k0]; seen[k0] = 1;
      for (let i = 0; i < own.length; i++) for (const q of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) { const j = own[i] + q; if (on[j] && !seen[j]) { seen[j] = 1; own.push(j); } }
      if (own.length >= least) for (const k of own) d.set(c, k * 4);
    }
  };
  // THE EDGES OF LIGHT that part him from the dark: a cold line down his shadow side, a pale one along his hide where the light comes
  line((k) => tone[k] < 3 && stuff[k + 1] < 0, NIGHT, 4);
  line((k) => tone[k] > 2 && tone[k] < 5 && stuff[k - W] < 0 && stuff[k - 1] < 0, COLD, 3);
  if (!fr.q.rimless) edge(dr.px, ENEMY_RIM);
  // (dust has no edge, dark or lit: only what is his)
  if (fr.smear || fr.burst) for (let y = 2; y < C.h - 2; y++) for (let x = 2; x < W - 2; x++) {
    const k = y * W + x;
    if (stuff[k] >= 0 || !d[k * 4 + 3]) continue;
    let his = false;
    for (let j = -2; j <= 2 && !his; j++) for (let i = -2; i <= 2; i++) { const q = stuff[k + j * W + i]; if (q >= 0 && q !== DUST) { his = true; break; } }
    if (!his) d[k * 4 + 3] = 0;
  }
  return { px: dr.px, eyes };
}
