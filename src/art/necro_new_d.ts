// THE NECROMANCER, DESIGNED NEW (letter D): A QUEEN IN A COWL OF RIBS. Headdress and cloak are one: a great beast's spine rises from the small of her back,
// swings up over her head and carries three pairs of broad ribs that close round her like an open hood; the cloak's own cloth is stretched under them and falls
// from their backs to the floor. Painted as the bosses are: a solid of flat pieces under one light (art/anew_solid.ts). She stands; she has no moves yet.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; 1 is a picture dot.
import type { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, RGB } from './anew_solid';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Build, Skeleton, V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));

const TALL = buildOf(69, 1.12, { shoulders: 0.86, chest: 0.8, depth: 0.84, waist: 0.56, hips: 0.8, legs: 1.04, arms: 0.98, trunk: 1.0, limbs: 0.62, pad: 1.2 });
/** Her body: tall, narrow, a long neck, a small head. */
export const ND_BODY: Build = { ...TALL, neck: TALL.neck * 1.36 };
export const ND_CANVAS = { w: 240, h: 200, ax: 100, ay: 158 };
export const ND_SPIN = { front: 0, back: 90, toward: -45, side: 45, frontL: -90, sideL: -135, backL: 180, away: 135 } as const;
export type NdSide = keyof typeof ND_SPIN;
export const ND_RIM = '#22d0e0';

/** ONE ROW of the great sheet, from the rim over her brow back and down to the hem: `top`, the row's middle (on the spine, or down her back); `foot`: how far forward and
 * how high its two ends are; `e`: how far each end is from her middle line; `th`: how far round from the middle the ends lie (degrees). */
export interface Row { top: readonly [number, number]; foot: readonly [number, number]; e: number; th: number; sharp?: number; cut?: number }
export interface Rib { row: number; broad: number; end: number }
export interface Halo { x: number; z: number; w: number; h: number; lean: number; to: number; broad: number }
export interface Shape { rows: readonly Row[]; ribs: readonly Rib[]; hem: { back: number; wide: number; front: number }; tall?: number; sunk?: number; spine?: readonly (readonly [number, number])[]; halo?: Halo }

/** A point of a row: `k` from -1 (her right end) by 0 (its middle) to 1 (her left end); `out`: so much further off. And which way is out there. */
export function rowAt(q: Row, k: number, out = 0): V3 {
  const [tx, tz] = q.top, [fx, fz] = q.foot, T = Math.hypot(tx - fx, tz - fz) || 1e-6, d: V3 = [(tx - fx) / T, 0, (tz - fz) / T];
  const c1 = Math.cos(q.th * D), s1 = Math.sin(q.th * D), r = T / (1 - c1), w = q.e / s1, a = k * q.th * D, c = Math.cos(a), s = Math.sin(a);
  const p: V3 = [tx - d[0] * r, 0, tz - d[2] * r], up = 1 + (q.sharp ?? 0) * Math.max(0, c) ** 5;
  return add(at3(p, d, (r * up + out) * c), [0, (w + out) * s, 0]);
}
export const rowMix = (a: Row, b: Row, k: number): Row => ({ top: [mixn(a.top[0], b.top[0], k), mixn(a.top[1], b.top[1], k)], foot: [mixn(a.foot[0], b.foot[0], k), mixn(a.foot[1], b.foot[1], k)], e: mixn(a.e, b.e, k), th: mixn(a.th, b.th, k), sharp: mixn(a.sharp ?? 0, b.sharp ?? 0, k), cut: mixn(a.cut ?? 1, b.cut ?? 1, k) });

/** HER BONES as she stands: very upright, her chin a little up; her left hand round the scythe at her breast, her right before her with the flame in it. */
export const REST: Bones = { ...standing(ND_BODY), px: 0.4, pitch: -1, bend: -2, faceTurn: 0, faceUp: 2, lhIn: 2, lhx: 12, lhy: 13.5, lhz: 53, rhIn: 2, rhx: 13, rhy: -5.5, rhz: 50, le: 6, re: 4, wAz: 0, wEl: 90, wRoll: 0 } as Bones;

export interface Mats { [k: string]: number }
const BONE = ramp7('#1b1230', '#3d2e52', '#6f5c74', '#a8947f', '#d9c7a0', '#f6ecd0', '#ffffff');
const VELVET = ramp7('#05030f', '#0c0820', '#191136', '#33265a', '#6a5796', '#b3a3d8', '#f1ebff');
const LINING = ramp7('#0b0a1e', '#142034', '#214238', '#4a6c2c', '#8ea236', '#d2d868', '#f8f8c4');
const GOWN = ramp7('#05040f', '#0b0a20', '#161534', '#2a2c58', '#50588e', '#a4b0da', '#ffffff');
const SKIN = ramp7('#2c2450', '#54487e', '#8f86ae', '#c6bfd2', '#e8e2e6', '#fbf8f4', '#ffffff');
const STEEL = ramp7('#0d0f24', '#1c2240', '#343f64', '#5b6d92', '#94a9c4', '#d6e4ee', '#ffffff');
const EDGE = ramp7('#0c3a62', '#0e6a8c', '#18a0b8', '#3cd4e0', '#8cf4f0', '#d4fffa', '#ffffff');
const WOOD = ramp7('#0e0818', '#1f1226', '#3a2230', '#5c3a3c', '#875c4a', '#b98a62', '#e8c894');

/** THE SCYTHE: its foot at `foot`, its haft's bend, its head; `way`: the way the blade goes. */
function scythe(b: Solid7, M: Mats, foot: V3, head: V3, way: V3, long: number): { hold: (z: number) => V3 } {
  const up = norm(sub(head, foot)), L = len(sub(head, foot)), fw = sq(way, up), sd = cross(up, fw);
  const bend = (k: number): number => 2.2 * Math.sin(k * Math.PI * 2 + 0.4) * (0.35 + 0.65 * k);
  const P = (k: number): V3 => at3(foot, up, L * k, fw, bend(k) - bend(0));
  b.loft('haft', M.wood, along([0, 0.12, 0.26, 0.4, 0.52, 0.64, 0.78, 0.9, 1].map((k) => ({ p: P(k), x: 2.0, y: 2.0 })), fw, 6, 0), { cap: [true, true] });
  // the blade: root, belly, point; its back a thick rib, its edge within the bow
  const top = P(1), B = [[-3, 2, 9], [6, 4.5, 11], [16, 5, 11], [27, 2.5, 9.4], [37, -4, 6.4], [45, -14, 2.6], [48, -20.5, 0.2]] as const, K = long / 48;
  const Q = (i: number, w: number, o: number): V3 => { const [x, z, wd] = B[i], a = B[Math.max(0, i - 1)], c = B[Math.min(B.length - 1, i + 1)], t = Math.atan2(c[1] - a[1], c[0] - a[0]), n = [-Math.sin(t), Math.cos(t)]; return at3(top, fw, (x + n[0] * w * wd) * K, up, (z + n[1] * w * wd) * K - 4, sd, o); };
  const n = B.length, rows = (a: number, c: number, oa: number, oc: number): V3[][] => Array.from({ length: n }, (_, i) => { const f = i === n - 1 ? 0.2 : 1; return [Q(i, a, oa * f), Q(i, c, oc * f), Q(i, c, -oc * f), Q(i, a, -oa * f)]; });
  b.loft('bladeback', M.steel, rows(0.5, 0.3, 1.2, 1.4), { cap: [true, true] });
  b.loft('blade', M.dark, rows(0.3, -0.34, 1.0, 0.7), { cap: [true, true] });
  b.loft('bladeedge', M.edge, rows(-0.34, -0.54, 0.7, 0.1), { cap: [true, true] });
  return { hold: (z) => P((z - foot[2]) / Math.max(1, head[2] - foot[2])) };
}

export function solidOf(sh: Shape): Solid7 {
  const b = new Solid7(), s = solve(ND_BODY, REST), B = ND_BODY;
  const M: Mats = {
    bone: b.stuff({ ramp: BONE, gain: 1.5, lift: 0.04, edge: true }), velvet: b.stuff({ ramp: VELVET, gain: 1.6, lift: -0.06 }), lining: b.stuff({ ramp: LINING, gain: 1.4, lift: 0.0 }),
    hollow: b.stuff({ ramp: VELVET, gain: 0.9, lift: -0.22, steps: [0, 0, 1, 1, 1, 2, 2] }), gown: b.stuff({ ramp: GOWN, gain: 1.6, lift: -0.08 }), skin: b.stuff({ ramp: SKIN, gain: 1.1, lift: 0.2, least: 2 }), steel: b.stuff({ ramp: STEEL, gain: 1.6, lift: 0.1 }), dark: b.stuff({ ramp: STEEL, gain: 1.6, lift: -0.02 }), edge: b.stuff({ ramp: EDGE, gain: 1.2, lift: 0.2, takes: 0 }), wood: b.stuff({ ramp: WOOD, gain: 1.4, lift: 0.02 }),
  };
  // --- THE GREAT SHEET: hood and cloak in one, from the rim to the hem
  const N = 33, at = (q: Row, j: number, out = 0): V3 => rowAt(q, (1 - (j / (N - 1)) * 2) * (q.cut ?? 1), out);
  const FOLDS = 8, fold = (j: number): number => { const u = (j / (N - 1)) * FOLDS, t = u - Math.floor(u); return t < 0.01 ? -1 : t < 0.3 ? 0.7 : t < 0.6 ? 1 : 0.5; };
  const nr = sh.rows.length, last = sh.ribs.length ? sh.ribs[sh.ribs.length - 1].row : 0, sunk = sh.sunk ?? 2.2;
  const sheet = sh.rows.map((q, i) => { const deep = i <= last ? 0 : ((i - last) / (nr - 1 - last)) ** 1.1 * 4.2; return Array.from({ length: N }, (_, j) => { const p = at(q, j, i <= last ? -(sh.ribs.some((r) => r.row === i) ? sunk * 0.6 : sunk) : deep * fold(j)); return [p[0], p[1], Math.max(0.4, p[2])] as V3; }); });
  if (last) b.loft('hollow', M.hollow, sheet.slice(0, last + 1), { open: true, back: M.hollow });
  b.loft('cloak', M.velvet, sheet.slice(last), { open: true, back: M.lining });
  // --- THE RIBS: a neck at the spine, broad at the turn, thinning, and a blunt end; a ridge along each, a light side and a dark one
  for (const [n, r] of sh.ribs.entries()) for (const S of [1, -1]) {
    const q = sh.rows[r.row], C = 12, rows: V3[][] = [];
    for (let i = 0; i <= C; i++) {
      const u = i / C, k = 0.05 + u * (r.end - 0.05), p = rowAt(q, S * k), o = norm(sub(rowAt(q, S * k, 1), p)), t = norm(sub(rowAt(q, S * (k + 0.02)), rowAt(q, S * (k - 0.02)))), w = mul(cross(t, o), S);
      const wd = r.broad * [0.6, 0.8, 1.0, 1.1, 1.08, 1.02, 0.96, 0.92, 0.88, 0.86, 0.9, 0.98, 0.66][i], hi = [1.4, 2.4, 3.2, 3.4, 3.2, 3, 2.8, 2.6, 2.4, 2.3, 2.3, 2.3, 1.2][i], f = (a: number, h: number): V3 => at3(p, w, a * wd * 0.5, o, h);
      rows.push([f(-1, 0.1), f(-0.72, hi * 0.8), f(0.05, hi), f(0.78, hi * 0.66), f(1, 0), f(0, -1.4)]);
    }
    b.loft(`rib${n}${S}`, M.bone, rows, { cap: [true, true] });
  }
  // --- THE SPINE over it all, one bone on the next, from over her brow down to the small of her back
  if (sh.spine) sh.spine.forEach(([x, z0], n) => {
    const p: V3 = [x, 0, z0], a0 = sh.spine![Math.max(0, n - 1)], c0 = sh.spine![Math.min(sh.spine!.length - 1, n + 1)], t = norm([c0[0] - a0[0], 0, c0[1] - a0[1]]), o: V3 = [t[2], 0, -t[0]], big = n < 2 ? 0.86 + n * 0.07 : n > sh.spine!.length - 5 ? 1 - 0.13 * (n - (sh.spine!.length - 5)) : 1;
    const y = (h: number, l: number, w: number): V3[] => [at3(p, o, h, t, -l), at3(p, o, h, t, -l)].map((q, i) => [q[0], (i ? -1 : 1) * w, q[2]] as V3);
    void y;
    b.loft(`vert${n}`, M.bone, [[-1.4, 2.4, 3.6], [1.2, 2.7, 4.0], [3.0, 2.2, 2.6]].map(([h, l, w]) => [at3(p, o, h * big, t, -l * big, [0, 1, 0], w * big), at3(p, o, h * big, t, l * big, [0, 1, 0], w * big), at3(p, o, h * big, t, l * big, [0, 1, 0], -w * big), at3(p, o, h * big, t, -l * big, [0, 1, 0], -w * big)]), { cap: [true, true] });
    b.loft(`spin${n}`, M.bone, [[2.4, 0, 2.0, 1.5], [6.2, 1.6, 1.5, 1.2]].map(([h, d, l, w]) => [at3(p, o, h * big, t, (d - l) * big, [0, 1, 0], w * big), at3(p, o, h * big, t, (d + l) * big, [0, 1, 0], w * big), at3(p, o, h * big, t, (d + l) * big, [0, 1, 0], -w * big), at3(p, o, h * big, t, (d - l) * big, [0, 1, 0], -w * big)]), { cap: [true, true] });
  });
  // --- (another shape: two great ribs that close to a ring round her head)
  if (sh.halo) {
    const H = sh.halo, C = 14;
    for (const S of [1, -1]) {
      const pt = (u: number): V3 => { const a = (-152 + u * (H.to + 152)) * D; return [H.x + H.lean * Math.sin(a), S * Math.cos(a) * H.w * (1 - 0.06 * Math.sin(a)), H.z + Math.sin(a) * H.h]; };
      void pt;
      const P2 = (u: number): V3 => { const a = (-90 + u * (H.to + 90)) * D; return [H.x + H.lean * (Math.sin(a) + 1), S * Math.cos(a) * H.w, H.z + Math.sin(a) * H.h]; };
      const rows: V3[][] = [];
      for (let i = 0; i <= C; i++) {
        const u = i / C, p = P2(u), t = norm(sub(P2(u + 0.01), P2(u - 0.01))), o = norm([0, p[1], (p[2] - H.z) * (H.w / H.h)], [0, 0, -1]), w = cross(t, o), wd = H.broad * (0.7 + 0.42 * Math.sin(Math.min(1, u * 1.25) * Math.PI) ** 0.6) * (i === C ? 0.6 : 1);
        const f = (a: number, h: number): V3 => at3(p, o, a * wd * 0.5, w, h);
        rows.push([f(-1, 0), f(-0.4, 1.9), f(0.5, 1.6), f(1, 0), f(0.5, -1.6), f(-0.4, -1.9)]);
      }
      b.loft(`halo${S}`, M.bone, rows, { cap: [true, true] });
    }
  }
  // --- SHE: gown, throat, head
  const [cf, cl, cu] = s.chest, [hf, hl] = s.hips;
  const row = (c: V3, rx: number, ry: number, f = 0): V3[] => ring(c, mul(hf, rx), mul(hl, ry), 12, (_d, j) => 1 + f * [1, 0.2, -0.8, 0.4][j % 4]);
  b.loft('gown', M.gown, [ring(at3(s.neck, cu, -2.6), mul(cf, 3.4), mul(cl, 6.6), 12), ring(at3(lerp3(s.neck, s.ribs, 0.6), cf, 0.8), mul(cf, 4.8), mul(cl, 5.6), 12), ring(s.ribs, mul(cf, 3.9), mul(cl, 4.6), 12), row(s.waist, 3.2, 3.8), row(s.pelvis, 4.4, 5.6), row([1, 0, 24], 5.2, 6.2, 0.08), row([2, 0, 10], 7.4, 8.2, 0.14), row([3, 0, 0.6], 10.5, 11, 0.18)], { cap: [true, false] });
  b.loft('neck', M.skin, [ring(at3(s.neck, cu, -2.8), mul(cf, 3.2), mul(cl, 6.0), 8), ring(at3(s.neck, cu, -0.6), mul(cf, 2.3), mul(cl, 2.6), 8), ring(at3(s.skull, s.face[2], 0.6), mul(s.face[0], 1.9), mul(s.face[1], 1.9), 8)]);
  const [ff, fl, fu] = s.face, R = B.headR;
  b.ball('head', M.skin, s.head, mul(ff, R[0]), mul(fl, R[1]), mul(fu, R[2]), 5, 8);
  // --- HER ARMS
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', a = left ? s.shoulderL : s.shoulderR, e = left ? s.elbowL : s.elbowR, h = left ? s.handL : s.handR;
    b.loft(`arm${S}`, M.gown, along([{ p: a, x: 2.4, y: 2.4 }, { p: lerp3(a, e, 0.5), x: 2.2, y: 2.2 }, { p: e, x: 1.9, y: 1.9 }, { p: lerp3(e, h, 0.8), x: 1.6, y: 1.6 }], cf, 6), { cap: [true, true] });
    b.ball(`hand${S}`, M.skin, h, [2.2, 0, 0], [0, 2.0, 0], [0, 0, 2.2], 3, 6);
  }
  const tall = sh.tall ?? 112;
  scythe(b, M, [s.handL[0] + 0.5, s.handL[1] + 1.5, 0.4], [s.handL[0] - 0.5, s.handL[1] + 1.2, tall], [1, 0, 0], 46);
  return b;
}
export interface NdPicture { px: Px; ax: number; ay: number; dr: Drawn7; b: Solid7; st: Stage }
export function paintNd(b: Solid7, side: NdSide, rim: string | null = ND_RIM): NdPicture {
  const { w, h, ax, ay } = ND_CANVAS, st = turnedStage(stage('front', ax, ay, ND_CANVAS), ND_SPIN[side]);
  const dr = paint7(b, st, [], w, h, rim);
  return { px: dr.px, ax, ay, dr, b, st };
}
export type { RGB };

// --- THREE SHAPES, as flat black only -----------------------------------------------------------------------------------------------------------------
const R = (tx: number, tz: number, fx: number, fz: number, e: number, th = 118, cut = 1, sharp = 0): Row => ({ top: [tx, tz], foot: [fx, fz], e, th, sharp, cut });
const SPINE: readonly (readonly [number, number])[] = [[6, 93.5], [0.6, 94.6], [-4.8, 93], [-9.4, 89.6], [-13, 85], [-15.4, 79.6], [-16.6, 73.8], [-16.8, 68], [-16.2, 62.2], [-15, 56.6], [-13.8, 51.4], [-13, 46.6], [-12.8, 42.2], [-13, 38.4]];
/** The niche: a beast's ribs opened at the breastbone, set back behind her ears; her head stands before it. */
export const NICHE: Shape = {
  rows: [R(6, 92, 5, 80, 8.4, 112, 0.8), R(1, 93, 3, 75, 9.8, 114, 0.76), R(-5, 91.4, 2, 71, 11.4, 114, 0.76), R(-10.4, 87, 1.4, 67.6, 12.8, 114, 0.76), R(-14, 81, 1, 63, 13.8, 114, 0.76), R(-15.8, 74.4, 1, 58, 14.6, 114, 0.76), R(-16, 67.4, 1, 53, 14.8, 114, 0.78), R(-15.4, 60.6, 1, 48, 14, 114, 0.84), R(-14, 52, 2, 41, 12, 116, 1), R(-13, 36, 5, 31, 11.8, 118, 1), R(-17, 18, 9, 16, 15.6, 118, 1), R(-28, 1, 13, 1, 20.5, 118, 1)],
  ribs: [{ row: 1, broad: 6, end: 1 }, { row: 3, broad: 6.4, end: 1 }, { row: 5, broad: 6.4, end: 1 }, { row: 7, broad: 5.8, end: 1 }], hem: { back: 26, wide: 24, front: 15 }, tall: 114, sunk: 4.4, spine: SPINE,
};
/** Three pairs, broader. */
export const NICHE3: Shape = {
  rows: [R(6, 92, 5, 80, 8.4, 112, 0.8), R(0, 93, 3, 73, 10.4, 114, 0.76), R(-7, 90, 1.6, 68, 12.6, 114, 0.76), R(-13, 83, 1, 62.6, 14.6, 114, 0.76), R(-16, 74, 1, 57, 15.4, 114, 0.76), R(-16, 64.6, 1, 50.6, 14.8, 114, 0.8), R(-14, 53, 2, 42, 12, 116, 1), R(-13, 36, 5, 31, 11.6, 118, 1), R(-17, 18, 9, 16, 15.6, 118, 1), R(-28, 1, 13, 1, 20.5, 118, 1)],
  ribs: [{ row: 1, broad: 7.4, end: 1 }, { row: 3, broad: 7.8, end: 1 }, { row: 5, broad: 7.2, end: 1 }], hem: { back: 26, wide: 24, front: 15 }, tall: 114, sunk: 4.8, spine: SPINE,
};
/** The ring: two great ribs that close over her head like a moon; the cloak falls from two short pairs on her shoulders. */
export const RING: Shape = {
  rows: [R(-6, 62, 3, 57, 8.6, 116, 1), R(-9, 56, 3, 50, 11.4, 116, 1), R(-11, 47, 3, 42, 11.2, 116, 1), R(-12, 34, 5, 31, 11.4, 118, 1), R(-17, 17, 9, 16, 15.6, 118, 1), R(-28, 1, 13, 1, 20.5, 118, 1)],
  ribs: [], hem: { back: 26, wide: 24, front: 15 }, tall: 116, halo: { x: -9, z: 77, w: 20, h: 21, lean: 2.4, to: 82, broad: 6.6 }, spine: [[-9, 60], [-11, 55], [-12, 50], [-12.4, 45], [-12.6, 40.4]],
};
