// THE EYESPAWN AS PICKED (floor 10; behind MOUNTAIN_TWO_ANEW, in place of the husk of bark). HIS PICKS ARE THE DESIGN: “An eye on tentacles”, a pale veined
// eyeball as big as a barrel on a cluster of short pale tentacles, the Drowned Eye's child; “Its one staring eye”; “Not a cartoon googly eye”; five it stands
// on, two it lashes with. THE BODY IS THE GAME'S OWN of 12 December (eyespawn2_sculpt.ts, eyespawn2_moves.ts): the same solids at the same poses, so its
// outline, its moves and their moments are what he said yes to. HERE IS ONLY THE PAINT, and it is his father's (docs/audit/2026-12-24/eye-look/approved.jpg):
// every dot is asked what lies there and how the light meets it, then painted out of the inks of floor 10 (fen_anew.ts). One hard light from the upper left
// with its shadows, thrown by each part on the next; seven tones a stuff; the seam of deep indigo where one part ends before another.
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { EY_CANVAS, EY_STAND, LEG_AT, armSpine as octoberArm, bodyOf, eyeOf, frameOf, legSpine } from './eyespawn2_sculpt';
import type { EyPose } from './eyespawn2_sculpt';
import { partForms } from './parting';
import { Field, Sculpt, draw, onBall, onCone } from '../dev/sculpt';
import type { Cone, Ell, Hit } from '../dev/sculpt';

type RGB = readonly [number, number, number];
/** WHAT IT IS MADE OF, seven tones each, dark to light, out of his father's tables (tools/eye3d/paint.py): violet in the dark, the evening's cream in the light. */
const INKS = {
  ink: [[14, 12, 36], [14, 12, 36], [14, 12, 36], [14, 12, 36], [14, 12, 36], [14, 12, 36], [14, 12, 36]],
  skin: [[18, 17, 38], [25, 28, 50], [35, 43, 62], [49, 61, 72], [70, 84, 82], [102, 112, 94], [150, 150, 118]],
  moss: [[20, 28, 44], [27, 42, 54], [38, 59, 62], [56, 79, 66], [84, 104, 72], [126, 134, 86], [184, 178, 118]],
  lid: [[22, 11, 34], [33, 15, 42], [49, 21, 50], [70, 29, 57], [98, 41, 63], [138, 64, 74], [198, 118, 106]],
  edge: [[62, 28, 58], [98, 48, 74], [140, 76, 92], [180, 112, 114], [214, 152, 140], [240, 194, 174], [253, 230, 212]],
  hide: [[32, 23, 48], [56, 40, 68], [86, 65, 88], [122, 98, 112], [162, 138, 140], [202, 180, 164], [236, 220, 192]],
  belly: [[40, 20, 46], [68, 36, 62], [104, 58, 80], [144, 88, 100], [184, 126, 124], [218, 166, 152], [246, 210, 188]],
  cup: [[24, 12, 34], [30, 16, 42], [44, 22, 50], [62, 32, 58], [84, 46, 68], [110, 66, 82], [140, 92, 100]],
  white: [[62, 44, 74], [100, 78, 102], [146, 122, 132], [188, 168, 158], [220, 204, 180], [241, 230, 206], [254, 249, 232]],
  vein: [[42, 20, 54], [64, 30, 72], [90, 42, 90], [116, 56, 104], [140, 76, 118], [164, 104, 132], [190, 138, 150]],
  iris: [[132, 34, 56], [196, 66, 50], [234, 112, 52], [250, 160, 72], [255, 196, 106], [255, 228, 158], [255, 246, 212]],
  ring: [[70, 14, 52], [122, 24, 74], [176, 36, 92], [226, 62, 112], [255, 92, 128], [255, 132, 126], [255, 176, 140]],
  slit: [[10, 6, 20], [10, 6, 20], [10, 6, 20], [10, 6, 20], [10, 6, 20], [10, 6, 20], [10, 6, 20]],
  weed: [[18, 28, 42], [24, 40, 50], [34, 58, 58], [50, 82, 64], [76, 108, 72], [110, 138, 84], [160, 172, 110]],
  wet: [[150, 146, 172], [172, 168, 188], [192, 190, 204], [212, 210, 218], [230, 228, 230], [244, 242, 240], [255, 253, 248]],
  flame: [[96, 14, 58], [166, 26, 84], [234, 62, 120], [255, 130, 92], [255, 188, 84], [255, 228, 146], [255, 250, 224]],
  spray: [[32, 38, 66], [42, 58, 80], [58, 82, 94], [86, 114, 108], [132, 156, 134], [190, 202, 170], [244, 244, 218]],
  slime: [[34, 48, 58], [54, 78, 74], [84, 112, 88], [120, 146, 100], [162, 180, 122], [206, 214, 160], [244, 246, 214]],
  char: [[12, 8, 20], [22, 14, 28], [36, 22, 38], [54, 34, 48], [76, 50, 58], [104, 74, 74], [140, 108, 98]],
  gore: [[20, 10, 30], [38, 14, 40], [66, 24, 50], [104, 40, 62], [146, 64, 76], [188, 100, 96], [226, 152, 134]],
} as const satisfies Record<string, readonly RGB[]>;
export type Stuff = keyof typeof INKS;
const NAMES = Object.keys(INKS) as Stuff[];
/** The colours by their places: 0 nothing, 1 and 2 the enemy's edge, then seven a stuff (as mountain_two.gd reads them). */
export const PAL: readonly (readonly [number, number, number, number])[] = [[0, 0, 0, 0], [255, 79, 138, 110], [255, 79, 138, 110], ...NAMES.flatMap((n) => INKS[n].map((c) => [c[0], c[1], c[2], 255] as const))];
/** THREE OF THEM, for nothing: the same pictures in other lists: as he is; greener with the bog; paler, more bloodless. */
export function looks(): (readonly [number, number, number, number])[][] {
  const turned = (to: RGB, how: Partial<Record<Stuff, number>>): (readonly [number, number, number, number])[] => PAL.map((c, i) => { const k = i < 3 ? 0 : how[NAMES[Math.floor((i - 3) / 7)]] ?? 0, l = (c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15) / 130; return [0, 1, 2].map((q) => Math.round(Math.min(255, c[q] * (1 - k) + to[q] * l * k))).concat(c[3]) as unknown as readonly [number, number, number, number]; });
  return [[...PAL], turned([128, 134, 104], { hide: 0.38, belly: 0.2, lid: 0.16, white: 0.12 }), turned([136, 128, 142], { hide: 0.4, lid: 0.22, skin: 0.3, moss: 0.3, white: 0.1 })];
}
export const inkOf = (s: Stuff, tone: number): number => 3 + NAMES.indexOf(s) * 7 + Math.max(0, Math.min(6, Math.floor(tone)));

const D = Math.PI / 180;
const TAU = Math.PI * 2;
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const c01 = (v: number): number => Math.max(0, Math.min(1, v));
const step = (a: number, b: number, v: number): number => { const k = c01((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const h3 = (x: number, y: number, z: number): number => { let v = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
function noise(x: number, y: number, z: number): number {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t: number): number => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), l = (a: number, b: number, k: number): number => a + (b - a) * k;
  return l(l(l(h3(X, Y, Z), h3(X + 1, Y, Z), u), l(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v), l(l(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), l(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v), w) - 0.5;
}
const fbm = (x: number, y: number, z: number): number => noise(x, y, z) + 0.5 * noise(x * 2.1 + 7, y * 2.1 + 3, z * 2.1 + 11);

/** ITS VEINS, as a real eye has them: they come in at the back, where the eye hangs on its nerve, and branch and thin as they run round toward the iris. On a ball of
 *  one: each a piece of an arc and how thick (1 a trunk, 0.3 a twig). Its frame: where it looks, its left, its up. */
const VEINS: { a: V3; b: V3; w: number }[] = [];
{
  let s = 5;
  const r = (): number => h3(s++, 17, 5);
  const on = (away: number, ang: number): V3 => [Math.cos(away), Math.sin(away) * Math.cos(ang), Math.sin(away) * Math.sin(ang)];
  const run = (away: number, ang: number, w: number, bend: number, deep: number): void => {
    const own = VEINS.length, start = on(away, ang);
    let end = 0.78 + 0.4 * r() + (1 - w) * 0.25;
    if (deep > 1) end = Math.max(end, away - 0.35 - 0.3 * r());
    let wob = bend * 1;
    while (away > end && w > 0.16) {
      const st = 0.13;
      const away1 = away - st * (0.75 + 0.5 * r());
      wob = wob * 0.7 + (r() - 0.5) * 0.9;
      const ang1 = ang + (wob * st) / Math.max(0.35, Math.sin(away)), p1 = on(away1, ang1);
      // (no vein crosses another: one that comes up to another ends there; so they branch, and never make a net)
      if (VEINS.some((v, i) => i < own && Math.hypot(...sub(v.b, start)) > 0.2 && Math.hypot(...sub(v.b, p1)) < 0.14)) return;
      VEINS.push({ a: on(away, ang), b: on(away1, ang1), w });
      if (deep < 2 && r() < 0.3) { const sd = r() < 0.5 ? -1 : 1; run(away1, ang1, w * 0.62, sd * (1.7 + r()), deep + 1); wob -= sd * 0.6; }
      away = away1; ang = ang1; w *= 0.955;
    }
  };
  for (let i = 0; i < 7; i++) run(2.9, (i / 7) * TAU + 0.6 * r(), 0.85 + 0.3 * r(), (r() - 0.5) * 1.5, 0);
}
/** The nearest vein to a way out from the eye's middle: how far (less its half thickness), and how thick. */
function veinAt(n: V3, thick: number): { d: number; w: number } {
  let d = 9, w = 0;
  for (const v of VEINS) {
    if (dot(n, v.a) < 0.93) continue;
    const ab = sub(v.b, v.a), t = c01(dot(sub(n, v.a), ab) / dot(ab, ab)), q = sub(n, add(v.a, mul(ab, t))), e = Math.hypot(q[0], q[1], q[2]) - thick * (0.62 + 0.38 * v.w);
    if (e < d) { d = e; w = v.w; }
  }
  return { d, w };
}

/** One of its arms as October has it, but never through its own eye: what of it lay inside the lids lies along them. */
export function armSpine(Q: EyPose, s: 0 | 1): V3[] {
  const sp = octoberArm(Q, s), { E, R } = eyeOf(Q), n = sp.length - 1;
  return sp.map((p, k) => { const v = sub(p, E), m = Math.hypot(...v) || 1, need = R + (1.7 + 0.4 + 2.8 * (1 - k / n) ** 1.35) * Q.size - 0.6; return k < 2 || m >= need ? p : add(p, mul(v, ((need - m) / m) * c01((k - 1) / 4) * (1 - Q.burst))); });
}

/** What a dot is: its stuff, how much lighter or darker its own drawing makes it (in tones), how much of its own light it has. */
interface Look { s: Stuff; o: number; own?: number; flat?: boolean }

export interface Painted { w: number; h: number; ax: number; ay: number; d: Uint8Array; z: Float32Array; at: (p: V3) => [number, number]; near: (p: V3) => number; iris: V3; arms: V3[][] }

/** THE EYESPAWN at `pose`, turned `yaw` degrees to its left of facing the lower right. A byte a dot: which colour of PAL. */
export function paintEyespawn(pose: Partial<EyPose> = {}, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = EY_CANVAS, edge = true): Painted {
  const Q: EyPose = { ...EY_STAND, ...pose };
  const sc = new Sculpt(), { P } = frameOf(yaw), W = (q: V3): V3 => P(q[0], q[1], q[2]), B = bodyOf(Q), z = Q.size, eye = eyeOf(Q), { E, look, R } = eye;
  const floor = { cuts: [{ n: [0, 0, -1] as V3, o: 0 }] }, more = (x: Record<string, unknown> = {}): Record<string, unknown> => ({ ...x, ...floor });
  const EW = W(E), way = (v: V3): V3 => sub(W(add(E, v)), EW), lookW = way(look), ef = way(eye.f), el = way(eye.l), eu = way(eye.u);
  const lh = norm(cross([0, 0, 1], look), eye.l), lhW = way(lh), lvW = way(cross(look, lh));
  const AX = (at: V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => { const o = W(B(at)), w = (v: V3): V3 => sub(W(B(add(at, v))), o); return [w([rf, 0, 0]), w([0, rl, 0]), w([0, 0, ru])]; };
  const seen: (Look | undefined)[] = [], nrm: V3[] = [], pos: V3[] = [];
  const keep = (h: Hit, l: Look): null => { const k = h.y * size.w + h.x; seen[k] = l; nrm[k] = h.n; pos[k] = h.p; return null; };
  /** A point as the eye's own flesh has it (forward, left, up of its middle, grown to one), so that what is drawn on it goes with it. */
  const own = (p: V3): V3 => { const q = sub(p, EW); return [dot(q, ef) / z, dot(q, el) / z, dot(q, eu) / z]; };
  const G = ['#101010', '#303030', '#505050', '#707070', '#909090'] as never;

  // ITS EYE
  const eyeM = sc.mat({ ramp: G, paint: (h) => {
    const w = sub(h.p, EW), r = Math.hypot(w[0], w[1], w[2]) || 1, n: V3 = [dot(w, lookW) / r, dot(w, lhW) / r, dot(w, lvW) / r], rr = Math.hypot(n[1], n[2]), ang = Math.atan2(n[2], n[1]);
    if (Q.burst > 0) {
      const rag = 0.1 * Math.sin(ang * 7 + 1.3) + 0.06 * Math.sin(ang * 17), c = n[0];
      if (c > 0.86 - 0.4 * Q.burst + rag) return keep(h, { s: 'gore', o: 2.2 * fbm(n[1] * 5, n[2] * 5, 3) - 0.8 });
      if (c > 0.76 - 0.5 * Q.burst + rag) return keep(h, { s: 'edge', o: 0.8 });
    }
    const IR = 0.5;
    if (n[0] > 0 && rr < IR && Q.dark < 0.55) {
      const k = rr / IR, half = Q.slit * IR * Math.pow(Math.max(0, 1 - (n[2] / (IR * 0.94)) ** 2), 0.75), a = Math.abs(n[1]);
      if (a < half) return keep(h, { s: 'slit', o: 0 });
      // (its fibres: they run out from the slit, no two alike, light and dark by turns; a paler collar halfway; the pink of the enemy's fire at its rim)
      const fib = noise(Math.cos(ang) * 5.5 + 9, Math.sin(ang) * 5.5 + 9, k * 1.3) * 3 + noise(Math.cos(ang) * 11, Math.sin(ang) * 11, 4) * 1.6, hot = (Q.flare - 1) * 0.8 - Q.dark * 6;
      if (k > 0.66) return keep(h, { s: 'ring', o: 4.9 - 3.4 * (k - 0.66) / 0.34 + fib * 0.5 + hot, own: 1 });
      const collar = 0.8 * Math.exp(-(((k - 0.5) / 0.1) ** 2));
      return keep(h, { s: 'iris', o: 5.6 - 4.9 * k + fib * (0.35 + 0.4 * k) + collar + hot - (a < half + 0.045 ? 1.4 : 0), own: 1 });
    }
    const away = Math.acos(Math.max(-1, Math.min(1, n[0]))), v = veinAt(n, 0.05), back = step(1.6, 2.9, away);
    if (v.d < 0 && away > 0.62) return keep(h, { s: 'vein', o: 1.2 - 1.9 * v.w });
    // (blood in it round its veins and at its back; the dark line round its iris)
    const o = 1.1 * fbm(n[0] * 2.2 + 5, n[1] * 2.2, n[2] * 2.2) - 0.5 * back - (n[0] > 0 && rr < IR + 0.07 ? 1.3 : n[0] > 0.3 ? -0.9 : 0) - (v.d < 0.035 ? 0.45 * v.w : 0);
    return keep(h, { s: Q.dark > 0.55 ? 'hide' : 'white', o: o + 0.3 });
  } });
  const sq = 1 - 0.5 * Q.slack;
  sc.ell(eyeM, 'eye', EW, [mul(ef, R), mul(el, R), mul(eu, R * 0.96 * sq)], 0.4, more({ tag: 'eye' }));
  if (Q.burst > 0) sc.ell(eyeM, 'eye', add(EW, mul(lookW, R * (1.05 - 0.15 * Q.burst))), [mul(lookW, R * 0.7 * Q.burst), mul(el, R * (0.35 + 0.5 * Q.burst)), mul(eu, R * (0.3 + 0.45 * Q.burst))], 1.0, { carve: true });

  // ITS FLESH: the cup of his father's hide, drowned and mossed; its lids of his red flesh, wet along their edge
  const open = 1 - c01(Q.lid);
  const flesh = (h: Hit): null => {
    const w = sub(h.p, EW), r = Math.hypot(w[0], w[1], w[2]), q = own(h.p), n = norm([q[0], q[1], q[2]], [1, 0, 0]), nz = h.n[2], tag = h.prim.tag, grow = Math.max(0.6, z);
    const nf = dot(h.n, ef), lids = q[0] > 1.5 && r > R * 0.8 && tag !== 'mantle';
    // (how far from the opening's edge, above it and below: his lids' folds run along it; shut, the two meet in one wet seam)
    const wide = Math.sqrt(Math.max(0, 1 - (q[1] / 13.4) ** 2)), gap = Math.abs(q[2] + (4.6 * wide - 3.2) * (1 - open)) - 9.8 * open * wide;
    if (tag === 'cup' && lids && q[0] > 5 && gap < 3.2 && r < R + 1.2 * grow) return keep(h, { s: 'edge', o: 2.0 + 1.2 * noise(q[1] * 0.9, q[2] * 0.9, 2) });
    const big = fbm(q[0] * 0.13 + 4, q[1] * 0.13, q[2] * 0.1), fine = fbm(q[0] * 0.55, q[1] * 0.55 + 6, q[2] * 0.4);
    // (his lids: red flesh in folds that follow the opening, how far from its edge)
    const d = Math.hypot(q[1] / 1.05, q[2] * 1.12), red = q[0] > 0 ? (tag === 'brow' || tag === 'lid' || tag === 'wart') && q[0] > 5 ? 1 : step(17.5, 13.5, d) * step(1, 5, q[0]) : 0;
    const moss = nz * 0.75 + big * 1.5 + fine * 0.8, top = red > 0.5 && q[2] > 0 ? (dot(h.n, eu) - 0.55 * nf) * 0.9 + fine * 1.5 + big * 0.9 : -9;
    if (top > 0.46) return keep(h, { s: 'moss', o: 1.9 * fine + 0.1 });
    if (open < 0.3 && q[0] > 2 && tag === 'cup' && Math.abs(q[1]) < 11.2 && gap < 1.4) return gap < 0.6 ? keep(h, { s: 'slit', o: 0 }) : keep(h, { s: 'edge', o: 1.4 });
    if (red + 0.7 * big > 0.55) { const fold = Math.sin(gap * 1.6 + 5 * big) * (0.25 + 1.1 * Math.exp(-Math.max(0, gap) / 3.4)); return keep(h, { s: 'lid', o: 1.9 * fine + fold + 0.1 }); }
    // (moss lies where it looks up; under it the hide hangs in folds)
    if (moss > 0.5) return keep(h, { s: 'moss', o: 1.9 * fine + 0.2 });
    const ang = Math.atan2(n[1], n[0]), fold = Math.sin(ang * 9 + 3.2 * big + q[2] * 0.1) * (1 - Q.slack) + Q.slack * 1.5 * Math.sin(q[2] * 1.5 + 4 * big + 1.6 * Math.sin(q[1] * 0.45)); // (emptied, it wrinkles)
    return keep(h, { s: 'skin', o: 1.5 * fine + 1.35 * fold + (tag === 'wart' ? 0.9 : 0) + 0.5 - 0.3 * nf });
  };
  const cupM = sc.mat({ ramp: G, paint: flesh }), browM = sc.mat({ ramp: G, meld: true, paint: flesh });
  sc.ell(cupM, 'body', add(add(EW, mul(eu, -0.42 * R)), mul(ef, -1.2 * z)), [mul(ef, R + 1.6 * z), mul(el, R + 1.3 * z), mul(eu, R * 0.78 * sq)], 2.2, { tag: 'cup', cuts: [...floor.cuts, { n: eu, o: dot(EW, eu) - 0.02 * R }] });
  const lidR = R + 1.7 * z;
  sc.ell(cupM, 'body', EW, [mul(ef, lidR), mul(el, lidR), mul(eu, lidR * sq)], 1.4, { tag: 'cup', cuts: [...floor.cuts, { n: mul(ef, -1), o: -dot(EW, ef) - R * 0.5 }] });
  if (open > 0.02) sc.ell(cupM, 'body', add(EW, mul(ef, R * 1.02)), [mul(ef, R * 0.92), mul(el, R * (0.78 + 0.08 * open)), mul(eu, R * 0.7 * open)], 1.1, { carve: true, tag: 'cup' });
  const br = 1 + Q.breath * 0.05;
  sc.ell(cupM, 'body', W(B([-2.5, 0, 25])), AX([-2.5, 0, 25], 11.5 * br, 11 * br, 9 * br), 3.0, more({ tag: 'mantle' }));
  sc.ell(cupM, 'body', W(B([-1, 0, 18])), AX([-1, 0, 18], 8.5, 8.5, 4.5), 2.4, more({ tag: 'mantle' }));
  const hash = (a: number, b: number, s: number): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  for (let k = 0; k < 9; k++) {
    const a = (k * 137 + 20) * D, up = 21 + (k % 3) * 6, rad = 10.5 - (k % 3) * 1.2, c: V3 = [-2.5 + Math.cos(a) * rad, Math.sin(a) * rad, up];
    if (c[0] > 6) continue;
    const s = 1.2 + hash(k, 1, 41);
    sc.ell(cupM, 'body', W(B(c)), AX(c, s, s, s * 0.8), 0.8, more({ tag: 'wart' }));
  }
  const bw = (q: V3): V3 => add(EW, add(add(mul(ef, q[0] * z), mul(el, q[1] * z)), mul(eu, (q[2] - Q.scowl * 2.4) * z)));
  const brow: V3[] = [[R * 0.42, R * 0.86, R * 0.66], [R * 0.66, R * 0.42, R * 0.84], [R * 0.72, 0, R * 0.86], [R * 0.66, -R * 0.42, R * 0.84], [R * 0.42, -R * 0.86, R * 0.66]];
  for (let k = 0; k < 4; k++) sc.cone(browM, 'brow', bw(brow[k]), bw(brow[k + 1]), (k === 0 || k === 3 ? (k ? 3 : 2.2) : 3) * z, (k === 0 || k === 3 ? (k ? 2.2 : 3) : 3) * z, 1.6, more({ tag: 'brow' }));
  for (const [k, q] of brow.slice(1, 4).entries()) sc.ell(browM, 'brow', bw([q[0] + 0.6, q[1] + (k - 1) * 1.2, q[2] + 1.3]), [mul(ef, 1.6 * z), mul(el, 1.8 * z), mul(eu, 1.4 * z)], 0.8, more({ tag: 'wart' }));
  for (const s of [1, -1]) sc.cone(browM, 'brow', bw([R * 0.62, s * R * 0.62, -R * 0.62]), bw([R * 0.8, 0, -R * 0.74]), 1.5 * z, 1.9 * z, 1.2, more({ tag: 'lid' }));

  // ITS TENTACLES: round, wet, tapering; pale hide above, his gum-red belly on the side they curl to, a row of suckers along it, each a ring about a dark cup
  const refs = new Map<unknown, { ref: V3; at: number; seed: number }>();
  const limb = sc.mat({ ramp: G, paint: (h) => {
    if (h.prim.tag === 'suck') { const q = onBall(h.prim as Ell, h.p); return keep(h, Math.hypot(q[1], q[2]) < 0.6 && q[0] > 0 ? { s: 'cup', o: 0.2, flat: true } : { s: 'belly', o: 0.8, flat: true }); }
    const m = refs.get(h.prim) as { ref: V3; at: number; seed: number }, c = onCone(h.prim as Cone, h.p, m.ref), s = m.at + c.t, a = c.around, ca = Math.cos(a), sa = Math.sin(a);
    const big = fbm(s * 0.33 + m.seed * 9, ca * 1.1, sa * 1.1 + 5), fine = fbm(s * 0.9 + m.seed * 5, ca * 2.1 + 3, sa * 2.1);
    if (ca > 0.4 + 0.3 * big) return keep(h, { s: 'belly', o: 1.1 * fine });
    // (his moss creeps down them from their roots; a vein winds along; soft rings where they bend)
    if (s < 5.5 && fine * 0.7 + big + h.n[2] * 0.3 - s * 0.11 > 0.22) return keep(h, { s: 'moss', o: 1.6 * fine + 0.2 });
    const wind = Math.PI + 0.9 * Math.sin(s * 0.85 + m.seed * 4), off = Math.atan2(Math.sin(a - wind), Math.cos(a - wind)), rad = (h.prim as Cone).ra;
    if (Math.abs(off) * rad < 0.42 && s < 9) return keep(h, { s: 'vein', o: 1.2 });
    return keep(h, { s: 'hide', o: 1.5 * fine + 1.0 * big + 0.35 * Math.sin(s * 4.2 + a) + 0.45 });
  } });
  const tube = (pts: V3[], inner: V3[], r0: number, r1: number, piece: string, seed: number): void => {
    const n = pts.length - 1, r = (k: number): number => (r1 + (r0 - r1) * (1 - k / n) ** 1.35) * z;
    for (let k = 0; k < n; k++) refs.set(sc.cone(limb, piece, W(pts[k]), W(pts[k + 1]), r(k), r(k + 1), 1.2, more({ tag: 'arm' })), { ref: W(inner[k]), at: k, seed });
    // (its suckers, large at the root, small at the tip)
    let gap = 1.2, k = 0, t = 0;
    const len = (i: number): number => Math.hypot(...sub(pts[i + 1], pts[i])) || 1e-6;
    while (k < n - 1) {
      if (gap > (1 - t) * len(k)) { gap -= (1 - t) * len(k); k++; t = 0; continue; }
      t += gap / len(k);
      const rad = r(k) * (1 - t) + r(k + 1) * t, tan = norm(sub(pts[k + 1], pts[k])), i0 = inner[k], to = norm(sub(i0, mul(tan, dot(i0, tan)))), sd = cross(tan, to), sr = 0.6 * rad + 0.25 * z;
      if (rad < 0.75 * z) break;
      const c = add(add(pts[k], mul(tan, t * len(k))), mul(to, rad * 0.86));
      if (c[2] > 0.6) sc.ell(limb, piece, W(c), [W(mul(to, sr * 0.62)), W(mul(tan, sr)), W(mul(sd, sr * 1.05))], 0.25, more({ tag: 'suck' }));
      gap = sr * 2.4;
    }
  };
  Q.legs.forEach((_, i) => {
    const sp = legSpine(Q, i), a = LEG_AT[i] * D, out: V3 = [Math.cos(a), Math.sin(a), 0], side: V3 = [-Math.sin(a) * (i % 2 ? 1 : -1), Math.cos(a) * (i % 2 ? 1 : -1), 0];
    tube(sp, sp.map((_q, k) => { const c = step(7, 12, k); return norm(add(mul(norm(add(mul(out, -0.45), add(mul(side, 0.9), [0, 0, 0.12])), out), 1 - c), mul(side, c))); }), 4.0, 0.4, 'leg' + i, i + 1);
  });
  const arms: V3[][] = [];
  for (const s of [0, 1] as const) {
    const sp = armSpine(Q, s), n = sp.length - 1;
    // (the side it curls to: from the bend of its own spine)
    const mid = sub(mul(add(sp[0], sp[n]), 0.5), sp[n >> 1]), t0 = norm(sub(sp[n], sp[0]), [0, 0, 1]), to = norm(sub(mid, mul(t0, dot(mid, t0))), [0, 0, -1]);
    tube(sp, sp.map((_q, k) => { const a = sp[Math.max(0, k - 1)], b = sp[Math.min(n, k + 1)], bend = sub(mul(add(a, b), 0.5), sp[k]), m = Math.hypot(...bend); return m > 0.05 && k > 0 && k < n ? norm(add(mul(bend, 1 / m), mul(to, 0.4))) : to; }), 3.2, 0.4, 'arm' + s, 7 + s);
    arms.push(sp);
  }
  // WEED OF THE FEN, hanging off its mantle
  const weedM = sc.mat({ ramp: G, paint: (h) => keep(h, { s: 'weed', o: 1.6 * noise(h.p[0], h.p[1], h.p[2] * 0.8) + 0.6 }) });
  for (let k = 0; k < 6 && Q.slack <= 0.6; k++) {
    const a = (k * 61 + 150) * D, top: V3 = [-3 + Math.cos(a) * 11, Math.sin(a) * 11, 30 - (k % 2) * 6], hang = 7 + hash(k, 2, 51) * 6;
    const m: V3 = add(top, [Math.cos(a) * 1.5, Math.sin(a) * 1.5, -hang * 0.55]), e: V3 = add(top, [Math.cos(a) * 2.2, Math.sin(a) * 2.2 + Math.sin(k + Q.breath) * 0.8, -hang]);
    sc.cone(weedM, 'weed', W(B(top)), W(B(m)), 0.8 * z, 0.75 * z, 0.4, more({ tag: 'weed' }));
    sc.cone(weedM, 'weed', W(B(m)), W(B(e)), 0.75 * z, 0.25 * z, 0.3, more({ tag: 'weed' }));
  }

  // (and rags of moss hanging off the back of its brow, over the bare white)
  for (let k = 0; k < 5 && Q.burst < 0.3; k++) {
    const y = (k - 2) * 0.33 * R + (hash(k, 3, 9) - 0.5) * 2, u = 0.93 * R - Math.abs(k - 2) * 1.5, l = 2.4 + 3.6 * hash(k, 5, 9), a = bw([R * 0.46 - Math.abs(k - 2) * 0.6, y, u]), b = add(a, add(mul(ef, -l * 0.75 * z), mul(eu, -0.16 * l * z)));
    const on = (q: V3): V3 => { const w = sub(q, EW), m = Math.hypot(...w); return m < R + 0.3 ? add(EW, mul(w, (R + 0.3) / m)) : q; };
    sc.cone(weedM, 'weed', on(a), on(b), 1.15 * z, 0.4 * z, 0.4, more({ tag: 'weed' }));
  }

  // --- WHERE THE LIGHT FALLS ---
  const d = draw(sc, 'front', size.ax, size.ay, size, undefined, edge ? '#ff4f8a' : null), st = d.st, f = new Field(sc), H = size.h, Wd = size.w, N = H * Wd;
  const back = (v: V3): V3 => norm([0, 1, 2].map((i) => st.back[i][0] * v[0] + st.back[i][1] * v[1] + st.back[i][2] * v[2]) as unknown as V3);
  const L = back([-0.66, -0.6, 0.45]), eyeWay = back([0, 0, 1]), half = norm(add(L, eyeWay)), IW = W(add(E, mul(look, R * 1.6)));
  const t = new Float32Array(N), shine = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    const l = seen[k];
    if (!l || d.stuff[k] < 0) continue;
    const n = nrm[k], p = pos[k], s0 = dot(n, L);
    let lit = Math.max(0, s0);
    if (lit > 0) {
      // (a hard shadow: whether anything of it stands between this dot and the light)
      let u = 0.7;
      const q0 = add(p, mul(n, 0.35));
      for (let i = 0; i < 40 && u < 46; i++) { const e = f.at(add(q0, mul(L, u))).d; if (e < 0.04) { lit = 0; break; } u += Math.max(0.35, e * 0.9); }
    }
    let ao = 0;
    for (const [r, w] of [[1.3, 0.4], [3, 0.35], [6, 0.25]] as const) ao += w * c01(f.at(add(p, mul(n, r))).d / r);
    // (its own fire on what stands before it: warm, near)
    const to = sub(IW, p), dist = Math.hypot(...to), fire = l.own || Q.dark > 0.5 || Q.lid > 0.8 ? 0 : (Math.max(0, dot(n, to) / dist) * 26 * Q.flare) / (dist * dist + 26);
    t[k] = 0.6 + 4.6 * lit * (0.5 + 0.5 * ao) + 1.25 * ao + 0.5 * Math.max(0, n[2]) * ao + 1.1 * fire * ao;
    shine[k] = lit > 0 ? Math.max(0, dot(n, half)) : 0;
  }
  // (smoothed within each stuff, so that its tones lie in clean patches)
  const g = [0.25, 0.5, 0.25], sm = new Float32Array(N);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < Wd - 1; x++) {
    const k = y * Wd + x, l = seen[k];
    if (!l || d.stuff[k] < 0) continue;
    let a = 0, w = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const m = k + j * Wd + i; if (seen[m] && d.stuff[m] === d.stuff[k] && Math.abs(d.z[m] - d.z[k]) < 3) { const e = g[i + 1] * g[j + 1]; a += e * t[m]; w += e; } }
    sm[k] = a / w;
  }
  const out = new Uint8Array(N), laid = new Uint8Array(N), px = d.px.d;
  for (let k = 0; k < N; k++) {
    if (!px[k * 4 + 3]) continue;
    const isInk = px[k * 4] === 14 && px[k * 4 + 1] === 12 && px[k * 4 + 2] === 36, l = seen[k];
    if (isInk) laid[k] = 1;
    if (d.stuff[k] < 0) { out[k] = isInk ? 0 : 1; continue; }
    if (!l) { out[k] = inkOf('ink', 0); continue; }
    // (a sucker's ring stands out light from its cup, in the light and in the shade)
    if (l.flat) { out[k] = inkOf(l.s, l.s === 'cup' ? 0.5 + 0.25 * sm[k] : 2.4 + 0.65 * sm[k]); continue; }
    if (l.own) { out[k] = inkOf(l.s, l.o - (sm[k] < 1.9 && Q.flare < 1.5 ? 1 : 0)); continue; }
    out[k] = inkOf(l.s, Math.max(0, sm[k] + l.o * (0.35 + 0.11 * sm[k])));
    if ((l.s === 'hide' || l.s === 'lid' || l.s === 'skin' || l.s === 'belly' || l.s === 'edge') && shine[k] > 0.986) out[k] = inkOf('wet', l.s === 'hide' ? 5 : 3);
  }
  // (its forms part by light and shade, where the sculpt had laid ink: parting.ts)
  {
    const own = new Int32Array(N).fill(-1), first = new Int16Array(N), tone = new Int8Array(N);
    for (let k = 0; k < N; k++) if (d.stuff[k] >= 0 && out[k]) { own[k] = d.stuff[k]; first[k] = 3 + Math.floor((out[k] - 3) / 7) * 7; tone[k] = out[k] - first[k]; }
    partForms({ w: Wd, h: H, d: out, own, near: d.z, first, tone, colours: PAL, kept: (k) => ['slit', 'iris', 'ring'].includes(seen[k]?.s ?? ''), apart: (e, k) => laid[k] > 0 && d.z[e] - d.z[k] > 0.4 });
  }
  // (the wet of its eye: one clear light, where the evening stands in it)
  if (Q.burst < 0.1 && Q.lid < 0.75) {
    const n = norm(add(mul(L, 0.55), mul(ef, 0.8))), q = st.at(add(EW, mul(n, R))), X = Math.round(q[0]), Y = Math.round(q[1]);
    for (const [i, j, c] of [[0, 0, 6], [1, 0, 6], [0, 1, 6], [1, 1, 5], [-1, 1, 4], [2, 0, 4]] as const) { const k = (Y + j) * Wd + X + i; if (seen[k] && ['iris', 'ring', 'white', 'slit', 'vein'].includes(seen[k]!.s) && out[k] !== inkOf('ink', 0)) out[k] = inkOf('wet', c); }
  }
  return { w: Wd, h: H, ax: size.ax, ay: size.ay, d: out, z: d.z, at: (p) => { const q = st.at(W(p)); return [q[0], q[1]]; }, near: (p) => st.near(W(p)), iris: add(E, mul(look, R * 1.02)), arms };
}
