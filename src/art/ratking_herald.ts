// THE SMALL ONE WITH THE CROWN, on his hind legs, as his entrance shows him close to (docs/audit/2026-12-23/ratking): the same rat that
// sits on the top of the knot in his fight (art/rat_king.ts RATS, the King: his size, his fur, his green glass), painted finely enough
// that one can see his face. Nothing of the game imports this file.
// HIS OWN LENGTHS: 1 is a rat's (art/rat_king.ts), `HERALD_S` of the world's to each. x before him, y to his left, z up; his feet at 0.

import type { Ramp } from './kit';
import { hash } from './kit';
import { BELLY, CORD, FUR, GLASS, SKIN, TEETH } from './rat_king';
import { FLAME } from './mkit';
import type { Bit, Put } from './new_mobs3';
import type { Skin } from './skin';
import type { V3 } from './skeleton';
import { RAD, about, add, cross, dot, len, lerp, lerpV, mul, norm, sub } from './ratking_parts';

export const HERALD_S = 1.32 * 2.0;

export interface HeraldPose {
  /** His hips (over his feet's middle), how far he leans from them (degrees, forward), and his chest more. */
  hips: V3;
  lean: number;
  hunch?: number;
  /** How far over to his left he leans. */
  side?: number;
  belly?: number;
  /** His head: turned to his left, up, laid over (degrees). */
  hy: number;
  hp: number;
  hr?: number;
  /** His mouth open; his lids down (0 wide, 1 shut); his brows: -1 up and grand, 1 down and cross. */
  gape: number;
  lids: number;
  brow: number;
  /** Where he looks, from his face (left, up; each about -0.5 to 0.5). */
  look?: [number, number];
  /** His hands (points), his elbows' way out; his feet: where, and how far the heel is lifted (degrees). */
  hands: [V3, V3];
  elbows?: [V3, V3];
  fists?: [boolean, boolean];
  feet: [V3, V3];
  heels?: [number, number];
  /** His crown: laid over (degrees), and up off his head. */
  crown?: { tilt: number; up: number };
  /** His tail, from his rump: points in his own lengths; and how thick where it ends. */
  tail: V3[];
  tailEnd?: number;
  /** The strip of cloth he reads from: its middle, its half-width and half-height ways, and how far it curls. */
  strip?: { c: V3; u: V3; v: V3; curl: number };
}

const lid = (r: Ramp, k: number): Ramp => [r[Math.max(0, 0 + k)], r[Math.min(4, 1 + k)], r[Math.min(4, 2 + k)], r[Math.min(4, 3 + k)], r[4]];
/** (close to, in the light he has come out to stand in: his fur's own colours, a step up) */
const COAT: Ramp = ['#242026', '#37302f', '#4c433e', '#655a52', '#8a7c70'];
const PALE: Ramp = ['#463e3c', '#605652', '#7a6e66', '#94877c', '#b8aa9c'];
const PINKS: Ramp = ['#4a3638', '#664c4c', '#8c6a66', '#b08a82', '#cfaaa0'];
/** The strip: old blue cloth off some rich man's curtain, a gold band at each end of it. */
const STRIP: Ramp = ['#141a34', '#22305a', '#345088', '#4c74ac', '#7aa0cc'];
const BAND: Ramp = ['#4a3014', '#7c5420', '#b0822e', '#d8b04a', '#f0d88a'];
const SHARD: Ramp = ['#16281c', '#28482f', '#3f7048', '#74a870', '#d2f0c0'];

/** Two lengths of a limb from `a` to `b`, bending toward `way`. */
function joint(a: V3, b: V3, l1: number, l2: number, way: V3): V3 {
  const d = Math.min(len(sub(b, a)), l1 + l2 - 0.01);
  const u = norm(sub(b, a));
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const w = norm(sub(way, mul(u, dot(way, u))));
  return add(add(a, mul(u, x)), mul(w, Math.sqrt(Math.max(0, l1 * l1 - x * x))));
}

/** His tail through points, in rings. */
export function tailOf(T: V3[], r0: number, r1: number, many = 14 * (T.length - 1)): Bit[] {
  const bits: Bit[] = [];
  const on = (q: number): V3 => {
    const x = q * (T.length - 1);
    const i = Math.min(T.length - 2, Math.floor(x));
    const k = x - i;
    const p0 = T[Math.max(0, i - 1)], p1 = T[i], p2 = T[i + 1], p3 = T[Math.min(T.length - 1, i + 2)];
    const cr = (a: number, b: number, cc: number, dd: number): number => 0.5 * (2 * b + (cc - a) * k + (2 * a - 5 * b + 4 * cc - dd) * k * k + (3 * b - a - 3 * cc + dd) * k * k * k);
    return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1]), cr(p0[2], p1[2], p2[2], p3[2])];
  };
  for (let i = 0; i < many; i++) {
    const r = lerp(r0, r1, i / many);
    bits.push({ part: 'tail', piece: 'tail', shape: { k: 'rod', a: on(i / many), b: on((i + 1) / many), ra: r * (i % 2 ? 1 : 0.88), rb: r * (i % 2 ? 1 : 0.88), ramp: i % 2 ? PINKS : SKIN } });
  }
  return bits;
}

/** The strip of cloth. */
export function stripBits(strip: NonNullable<HeraldPose['strip']>): Bit[] {
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
    const { c: pc, u, v, curl } = strip;
    const n = norm(cross(u, v));
    const M = 9;
    for (let j = 0; j < M; j++) {
      const q = ((j + 0.5) / M) * 2 - 1;
      const bow = curl * (q * q) * (q < 0 ? 1.4 : 1);
      put('strip', 'strip', { k: 'panel', c: add(add(pc, mul(v, q)), mul(n, bow)), u, v: mul(add(v, mul(n, 2 * curl * q * 0.9)), 1.25 / M), skin: ((ua: number, va: number) => {
        const uu = ua / len(u), vv = (va / len(v)) * (M / 1.25);
        const edge0 = 0.9 + 0.1 * hash(Math.floor((q + vv / M) * 9), uu > 0 ? 1 : 2, 93);
        if (Math.abs(uu) > edge0) return null;
        // (its foot torn to two tails; a band of gold thread by each end)
        if (j === 0 && Math.abs(uu) < 0.34 - 0.3 * (vv * 0.5 + 0.5)) return null;
        const k = Math.max(0, Math.min(4, 2 + (q > 0.6 ? 1 : 0) + (Math.sin(uu * 5 + q * 3) > 0.55 ? 1 : 0) - (Math.sin(uu * 5 + q * 3) < -0.6 ? 1 : 0)));
        return (j === 1 || j === M - 1) && Math.abs(vv) < 0.5 ? BAND[k] : STRIP[k];
      }) as never });
    }
  return bits;
}

/** HIM AS SOLIDS, in his own lengths. */
export function heraldBits(P: HeraldPose): Bit[] {
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  const swell = P.belly ?? 1;
  const L: V3 = [0, 1, 0];
  const spine = (deg: number): V3 => norm(add([Math.sin(deg * RAD), 0, Math.cos(deg * RAD)], [0, Math.tan((P.side ?? 0) * RAD), 0]));
  const d0 = spine(P.lean);
  const d1 = spine(P.lean + (P.hunch ?? 0));
  const f0 = norm(cross(L, d0));
  const f1 = norm(cross(L, d1));
  const l0 = cross(d0, f0);
  const l1 = cross(d1, f1);
  const hips = P.hips;
  // (his front is pale: where the skin of his belly and his chest looks forward)
  const wet = (seed: number, front: number): Skin => (u, t) => {
    const g = hash(Math.floor(u[1] * 9 + seed), Math.floor(u[2] * 7 - u[0] * 3), 91);
    if (u[0] > front + 0.1 * Math.sin(u[2] * 9 + seed) + 0.5 * u[1] * u[1]) return PALE[Math.max(0, Math.min(4, t - (g < 0.08 ? 1 : 0)))];
    return COAT[Math.max(0, Math.min(4, t - (g < 0.05 ? 1 : 0)))];
  };
  const mid = add(hips, add(mul(d0, 2.3), mul(f0, 0.7)));
  put('belly', 'belly', { k: 'ball', c: mid, ax: [mul(f0, 4.3 * swell), mul(l0, 4.4 * swell), mul(d0, 4.5)], skin: wet(1, 0.45) });
  const chest = add(add(hips, mul(d0, 5.2)), mul(d1, 1.9));
  put('belly', 'chest', { k: 'ball', c: chest, ax: [mul(f1, 3.0), mul(l1, 3.2), mul(d1, 3.6)], skin: wet(3, 0.35) });
  // --- his legs: a round haunch, a long pink foot ---
  P.feet.forEach((ft, i) => {
    const sd = i === 0 ? 1 : -1;
    const hip = add(hips, add(mul(l0, sd * 2.7), mul(f0, 0.4)));
    const part = `leg${i}`;
    const lift = P.heels?.[i] ?? 0;
    const fw: V3 = [Math.cos(lift * RAD), sd * 0.22, -Math.sin(lift * RAD)];
    const toe: V3 = [ft[0] + 2.6, ft[1] + sd * 0.55, ft[2] + 0.55];
    const heel = add(toe, mul(norm(fw), -4.2));
    const knee = joint(hip, heel, 3.4, 3.0, [1, sd * 0.5, 0.2]);
    put(part, 'haunch', { k: 'ball', c: lerpV(hip, knee, 0.45), ax: [mul(norm(sub(knee, hip)), 3.0), mul(l0, 2.0), mul(norm(cross(norm(sub(knee, hip)), l0)), 2.2)], skin: COAT });
    put(part, 'shin', { k: 'rod', a: knee, b: heel, ra: 1.25, rb: 0.75, ramp: COAT });
    put(part, 'foot', { k: 'rod', a: heel, b: toe, ra: 0.75, rb: 0.85, ramp: PINKS });
    for (const k of [-1, 0, 1]) put(part, 'toe', { k: 'rod', a: toe, b: add(toe, [1.4 - Math.abs(k) * 0.3, k * 0.8, -0.1]), ra: 0.5, rb: 0.3, ramp: PINKS });
  });
  // --- his head ---
  const neck = add(chest, mul(d1, 2.6));
  const hf = norm(about(about([1, 0, 0], [0, -1, 0], P.hp), [0, 0, 1], P.hy));
  let hl = norm(cross([0, 0, 1], hf));
  let hu = cross(hf, hl);
  hl = about(hl, hf, P.hr ?? 0);
  hu = about(hu, hf, P.hr ?? 0);
  const c = add(neck, add(mul(hu, 2.3), mul(hf, 0.7)));
  const h = (x: number, y: number, z: number): V3 => add(c, add(add(mul(hf, x), mul(hl, y)), mul(hu, z)));
  put('neck', 'neck', { k: 'rod', a: add(chest, mul(d1, 1.2)), b: h(-0.6, 0, -0.8), ra: 2.5, rb: 2.2, ramp: COAT });
  put('head', 'skull', { k: 'ball', c, ax: [mul(hf, 3.0), mul(hl, 2.9), mul(hu, 2.7)], skin: (u, t) => COAT[Math.max(0, Math.min(4, t))] });
  put('head', 'snout', { k: 'rod', a: h(1.4, 0, -0.1), b: h(4.7, 0, -0.55), ra: 2.0, rb: 1.05, ramp: COAT });
  for (const sd of [1, -1]) {
    put('head', 'cheek', { k: 'ball', c: h(1.0, sd * 1.75, -1.05), ax: [mul(hf, 1.7), mul(hl, 1.4), mul(hu, 1.5)], skin: (u, t) => (u[2] < 0.1 ? PALE : COAT)[t] });
    put('head', 'muzzle', { k: 'ball', c: h(4.4, sd * 0.62, -1.05), ax: [mul(hf, 1.1), mul(hl, 0.95), mul(hu, 0.85)], skin: PALE });
  }
  put('nose', 'nose', { k: 'ball', c: h(5.55, 0, -0.25), ax: [mul(hf, 0.75), mul(hl, 0.95), mul(hu, 0.75)], skin: PINKS });
  // (his jaw, and the dark of his mouth over it)
  const ja = P.gape * 42 * RAD;
  const jw = add(mul(hf, Math.cos(ja)), mul(hu, -Math.sin(ja)));
  const hinge = h(1.5, 0, -1.7);
  const chin = add(hinge, mul(jw, 3.1));
  put('jaw', 'jaw', { k: 'rod', a: hinge, b: chin, ra: 1.15, rb: 0.75, ramp: PALE });
  if (P.gape > 0.12) {
    put('head', 'mouth', { k: 'ball', c: lerpV(h(3.4, 0, -1.5), add(hinge, mul(jw, 2.1)), 0.5), ax: [mul(hf, 1.7), mul(hl, 1.05), mul(hu, 0.5 + 0.85 * P.gape)], skin: () => '#1c070e' });
    put('tongue', 'tongue', { k: 'ball', c: add(add(hinge, mul(jw, 2.0)), mul(hu, 0.75)), ax: [mul(jw, 1.1), mul(hl, 0.6), mul(hu, 0.3)], skin: ['#5a2030', '#7c3044', '#a24a5c', '#c06a78', '#d88c94'] });
  }
  for (const sd of [1, -1]) put('teeth', 'teeth', { k: 'rod', a: h(4.95, sd * 0.36, -1.5), b: h(5.1, sd * 0.33, -2.75), ra: 0.4, rb: 0.32, ramp: lid(TEETH, 1) });
  // his ears, his eyes, his brows, his whiskers
  for (const sd of [1, -1]) {
    const eu = norm(add(mul(hu, 1), mul(hl, sd * 0.75)));
    const ew = norm(cross(hf, eu));
    put(`ear${sd}`, 'ear', { k: 'ball', c: h(-0.9, sd * 3.0, 2.2), ax: [mul(hf, 0.55), mul(ew, 1.9), mul(eu, 2.25)], skin: (u, t) => (u[0] > 0.05 && Math.hypot(u[1], u[2]) < 0.78 ? PINKS[Math.max(0, t - 1)] : COAT[t]) });
    const [gl, gu] = P.look ?? [0, 0];
    const g = norm([0.8, sd * 0.42 + gl, 0.12 + gu]);
    const slope = P.brow * 0.42;
    put(`eye${sd}`, 'eye', { k: 'ball', c: h(1.95, sd * 1.6, 1.0), ax: [mul(hf, 1.15), mul(hl, 1.1), mul(hu, 1.15)], skin: (u, t) => {
      // (his lid, slanting in as he is cross, out as he is grand; the ball; his pink eye, its black slit of a middle, its glint)
      const top = lerp(0.95, -0.15, P.lids) + slope * (u[1] * sd) - Math.max(0, slope) * 0.55;
      if (u[2] > top) return u[2] < top + 0.22 ? '#1a1214' : COAT[Math.min(4, t + 1)];
      if (u[2] < -0.72) return COAT[t];
      const k = dot(u, g);
      const gx = u[1] - g[1], gz = u[2] - g[2];
      if (Math.hypot(gx + 0.2, gz - 0.24) < 0.17 && k > 0) return '#ffffff';
      if (k > 0.965) return '#26040f';
      if (k > 0.80) return gz > 0.05 ? FLAME[1] : FLAME[2];
      return t > 1 ? '#f0dcd4' : '#c4a8a4';
    } });
    const b0 = h(2.95, sd * 0.55, 2.0 - 0.55 * P.brow - 0.4 * P.lids);
    const b1 = h(1.9, sd * 2.7, 2.15 + 0.35 * P.brow - 0.3 * P.lids);
    const bm = add(lerpV(b0, b1, 0.5), mul(hu, 0.35));
    put(`eye${sd}`, 'brow', { k: 'rod', a: b0, b: bm, ra: 0.42, rb: 0.5, ramp: lid(FUR, 0) });
    put(`eye${sd}`, 'brow', { k: 'rod', a: bm, b: b1, ra: 0.5, rb: 0.25, ramp: lid(FUR, 0) });
    for (let i = 0; i < 3; i++) put(`whisk${sd}${i}`, 'whisker', { k: 'thread', a: h(4.5, sd * 1.3, -0.9 - i * 0.2), b: h(3.8 - i * 0.5, sd * (4.6 - 0.3 * i), 0.5 - i * 1.15), c: '#b8aca0', lift: 0.5 });
  }
  // HIS CROWN: a jar's broken neck of green glass, its jagged rim up
  const K = P.crown ?? { tilt: 8, up: 0 };
  const cu = norm(about(about(hu, hf, K.tilt), hl, -12));
  const cf = norm(sub(hf, mul(cu, dot(hf, cu))));
  const cl = cross(cu, cf);
  const c0 = add(h(-0.35, 0, 2.15), mul(cu, K.up));
  const R = 2.3;
  const N = 48;
  // (its broken edge: five great splinters, long and slanting, and the low snapped wall between them)
  const EDGE = Array.from({ length: N }, (_, i) => {
    let up = 1.5 + 0.7 * hash(i >> 1, 3, 92);
    for (const [m, tall, l, r] of [[1, 4.6, 3, 6], [11, 5.6, 5, 2], [21, 3.9, 2, 5], [31, 5.2, 4, 3], [40, 4.2, 5, 2]]) { const d = ((i - m + N + N / 2) % N) - N / 2; up = Math.max(up, tall * (1 - (d < 0 ? -d / l : d / r))); }
    return up;
  });
  const at = (i: number, up: number, r = R): V3 => { const a = (i / N) * Math.PI * 2; return add(c0, add(add(mul(cf, Math.cos(a) * r), mul(cl, Math.sin(a) * r)), mul(cu, up))); };
  for (let i = 0; i < N; i++) {
    // (its rolled lip; its wall, thick and dark, light caught down it here and there and along its edge)
    put('crown', 'crown', { k: 'rod', a: at(i, 0), b: at(i + 1, 0), ra: 0.72, rb: 0.72, ramp: SHARD });
    const lit = i % 11 === 3 || i % 11 === 4 || i % 17 === 9;
    const tall = EDGE[i];
    put('crown', 'crown', { k: 'rod', a: at(i, 0.4), b: at(i, tall * 0.8, R * 1.04), ra: 0.42, rb: 0.36, ramp: lit ? ['#4f8a58', '#74a870', '#a6d49c', '#d2f0c0', '#f2ffe6'] : i % 7 > 4 ? ['#142218', '#1c3222', '#28482f', '#3f7048', '#74a870'] : SHARD });
    put('crown', 'crown', { k: 'rod', a: at(i, tall * 0.8, R * 1.04), b: at(i, tall, R * 1.06), ra: 0.34, rb: 0.1, ramp: ['#3f7048', '#5c9460', '#8cc088', '#c4e8b4', '#f2ffe6'] });
  }
  void GLASS;
  // --- his arms, short, and his pink hands ---
  P.hands.forEach((hd, i) => {
    const sd = i === 0 ? 1 : -1;
    const sh = add(chest, add(mul(l1, sd * 2.6), add(mul(d1, 1.0), mul(f1, 0.5))));
    const reach = 7.6;
    const to = len(sub(hd, sh)) > reach ? add(sh, mul(norm(sub(hd, sh)), reach)) : hd;
    const el = joint(sh, to, 3.9, 3.9, P.elbows?.[i] ?? [-0.2, sd, -0.8]);
    const part = `arm${i}`;
    put(part, 'arm', { k: 'rod', a: sh, b: el, ra: 1.35, rb: 1.0, ramp: COAT });
    put(part, 'arm', { k: 'rod', a: el, b: lerpV(el, to, 0.82), ra: 1.0, rb: 0.65, ramp: COAT });
    const w = norm(sub(to, el));
    put(part, 'hand', { k: 'ball', c: to, ax: [mul(w, 0.95), mul(norm(cross(w, [0.3, 0.2, 0.9])), 0.85), mul(norm(cross(w, norm(cross(w, [0.3, 0.2, 0.9])))), 0.7)], skin: PINKS });
    if (P.fists?.[i]) return;
    const a = norm(cross(w, [0.3, 0.2, 0.9]));
    for (const k of [-1, -0.33, 0.33, 1]) {
      const q = norm(add(mul(w, 1), mul(a, k * 0.6)));
      put(part, 'finger', { k: 'rod', a: add(to, mul(q, 0.6)), b: add(to, mul(q, 2.0 - Math.abs(k) * 0.3)), ra: 0.36, rb: 0.24, ramp: PINKS });
    }
  });
  if (P.strip) bits.push(...stripBits(P.strip));
  if (P.tail.length > 1) bits.push(...tailOf(P.tail, 1.15, P.tailEnd ?? 0.6));
  void BELLY; void CORD;
  return bits;
}

// --- his poses for the stills ---
/** READING: chin up, chest out, the scrap held off at arm's length, the other arm flung out wide. */
export const READING: HeraldPose = {
  hips: [0, 0, 3.6], lean: -7, hunch: -6, belly: 1.05, hy: -6, hp: 14, hr: -5, gape: 0.95, lids: 0.38, brow: -0.8, look: [-0.05, 0.02],
  hands: [[6.9, 3.9, 12.8], [1.4, -10.4, 16.4]], elbows: [[0.1, 0.6, -1], [-0.2, -0.7, -1]], fists: [true, false],
  feet: [[0.2, 2.6, 0], [-0.6, -2.8, 0]], crown: { tilt: 11, up: 0 },
  tail: [[-3.4, 0, 3.4], [-6, 0.6, 1.4], [-10, 2.5, 0.8], [-15, 0.5, 0.8], [-21, -1.5, 0.8], [-34, 0, 1.6], [-60, 0, 4]], tailEnd: 0.9,
  strip: { c: [5.9, 4.1, 9.2], u: [-0.5, 2.7, 0.25], v: [0.2, -0.25, 3.9], curl: 0.8 },
};
/** THE PULL: his back to the iron, his tail over his shoulder in both fists, leaning out against it like a man at a barge's rope. */
export const pulling = (toGate: V3): HeraldPose => {
  const hips: V3 = [1.4, 0, 4.3];
  const hs: V3 = [12.2, -2.0, 8.2];
  const over: V3 = [6.0, -3.3, 12.6];
  return {
    hips, lean: 56, hunch: 4, belly: 1, hy: -26, hp: 4, hr: -6, gape: 0.36, lids: 0.42, brow: 1, look: [-0.1, -0.02],
    hands: [[hs[0] + 1.0, hs[1] + 0.4, hs[2] - 1.0], [hs[0] - 1.0, hs[1] - 0.5, hs[2] + 1.0]], elbows: [[0.1, 1, -0.9], [-0.2, -0.8, -0.9]], fists: [true, true],
    feet: [[-5.6, 2.2, 0], [0.8, -2.7, 0]], heels: [42, 10], crown: { tilt: 14, up: 0.1 },
    // (the slack of it from his rump round under his arm to his fists, over his shoulder, and away taut to the iron)
    tail: [[hips[0] - 3.6, 0, 5.4], [-6.8, 0.8, 1.9], [-7.6, 5.0, 0.9], [0.5, 8.0, 0.9], [8.0, 6.6, 0.9], [12.6, 2.6, 3.0], hs, [9.6, -3.1, 11.0], over, lerpV(over, toGate, 0.33), lerpV(over, toGate, 0.66), toGate], tailEnd: 1.15,
  };
};
/** FLUNG UP by his own tail. */
export const FLUNG: HeraldPose = {
  hips: [0, 0, 0], lean: 4, hunch: -14, hy: 0, hp: 20, gape: 1, lids: 0, brow: -1, look: [0, -0.2],
  hands: [[3, 8, 11], [2, -8.5, 10]], elbows: [[0, 1, 0.4], [0, -1, 0.4]], feet: [[4.4, 3.6, -3.2], [2.4, -3.6, -4.6]], heels: [-30, 10], crown: { tilt: 16, up: 2.6 },
  tail: [[-3, 0, -0.6], [-7, 1, -4], [-8, 1, -11], [-5, 0, -20]],
};
/** ON THE TOP: fists on his hips... no: one hand to his crown, setting it straight, the other on his hip. */
export const CROWNED: HeraldPose = {
  hips: [0, 0, 3.6], lean: -5, hunch: -4, belly: 1.05, hy: 0, hp: 4, hr: 4, gape: 0.05, lids: 0.45, brow: 0.7, look: [0, -0.1],
  hands: [[2.4, 4.6, 6.6], [-0.6, -4.3, 17.2]], elbows: [[-0.4, 1, 0.1], [-0.3, -1, 0.3]], fists: [true, true],
  feet: [[0.4, 2.8, 0], [-0.4, -2.8, 0]], crown: { tilt: -9, up: 0 },
  tail: [[-3.4, 0, 3], [-6, 2, 0], [-7, 3, -6], [-5, 2, -13]],
};
