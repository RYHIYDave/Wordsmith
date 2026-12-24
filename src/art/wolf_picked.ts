// THE FOG WOLF AS PICKED (floor 9; behind MOUNTAIN_SMALL_ANEW, in place of the wolf of blue glass). HIS PICKS ARE THE DESIGN: “Wolves made of fog”; “A ghostly
// glide”; “Eyes burning in the fog”; “Not a friendly ghost dog”; and, once sent back, “More fog, less solid wolf”. THE BODY IS OCTOBER'S (fog_wolves.ts): its
// solids, its poses, its size. HERE IS ONLY THE PAINT (picked_paint.ts): grey fog with a little violet in it, thick as a pelt over head, chest and back, its
// locks combed back; toward haunch, belly and legs it thins in torn patches one sees the ground through; the legs run out in fog that pours down and streams
// back; two eyes, pink to gold, the first thing one sees. No glass, no shine, no blue.
import { legOf, headFrame, worldOf } from './fog_wolves';
import type { WolfPose } from './fog_wolves';
import { Figure, c01, h3, listOf, noise, paintFigure, step } from './picked_paint';
import type { Dot, Look, Painted } from './picked_paint';
import { stage } from './skin';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const INKS = {
  ink: Array.from({ length: 7 }, () => [22, 16, 40] as const),
  fog: [[58, 52, 78], [86, 80, 106], [120, 114, 136], [154, 148, 166], [186, 181, 194], [216, 212, 218], [242, 239, 236]],
  deep: [[24, 18, 38], [32, 25, 48], [44, 36, 60], [58, 49, 74], [76, 66, 90], [98, 88, 108], [124, 114, 130]],
  veil: [[92, 86, 112], [114, 108, 132], [140, 134, 154], [166, 160, 176], [190, 185, 197], [212, 208, 215], [234, 231, 230]],
  haze: [[110, 104, 128], [130, 124, 146], [152, 146, 164], [174, 168, 183], [194, 189, 200], [214, 210, 216], [232, 229, 228]],
  bone: [[58, 48, 62], [92, 78, 82], [132, 114, 106], [172, 154, 134], [208, 192, 164], [234, 222, 196], [250, 244, 226]],
  gum: [[40, 12, 32], [62, 18, 42], [92, 28, 56], [124, 42, 68], [156, 62, 82], [184, 90, 100], [208, 122, 122]],
  flame: [[96, 14, 58], [178, 28, 88], [240, 66, 120], [255, 134, 92], [255, 192, 84], [255, 230, 146], [255, 252, 228]],
} as const;
const THIN: Record<string, number> = { veil: 180, haze: 105 };
const L0 = listOf(INKS);
/** Its colours: fog going thin is seen through. */
export const LIST = { ...L0, pal: L0.pal.map((c, i) => (i < 3 ? c : [c[0], c[1], c[2], THIN[L0.names[Math.floor((i - 3) / 7)]] ?? 255]) as readonly [number, number, number, number]) };
export const inkOf = LIST.ink;
const SEAM = inkOf('ink', 0), TAU = Math.PI * 2;
/** Its eight sides, in the order the game counts them (mountain_solid.ts FW), as turns of its own body to its left. */
export const TURNS = [0, 90, -45, -90, -135, 180, 135, 45] as const;
const SMALL = { w: 240, h: 190, ax: 120, ay: 130 }, WIDE = { w: 460, h: 340, ax: 230, ay: 200 };

/** Its trunk as October built it: balls, by their middles and half lengths. */
const TRUNK: readonly (readonly [V3, V3])[] = [[[8.5, 0, 22], [7.5, 5, 7.4]], [[9, 0, 26.6], [6.6, 5.2, 4.4]], [[-2.5, 0, 22.8], [8.5, 4, 4.8]], [[-11.5, 0, 22.2], [6.2, 4.6, 5.8]], [[-16.5, 0, 23.6], [4.4, 3.4, 3.1]], [[-19.6, 0, 25], [3.2, 2.4, 2.2]], [[15.5, 0, 25.4], [3.6, 3.7, 4.6]]];
const X0 = -22.6, X1 = 18.9;
/** The one skin over all of them: how far out it stands at `x` along, `a` round. */
function skinAt(x: number, a: number): V3 {
  let zc = 0, w = 0;
  const cut = TRUNK.map(([c, r]) => { const k = 1 - ((x - c[0]) / r[0]) ** 2, s = Math.sqrt(Math.max(0, k)); zc += c[2] * s * r[2]; w += s * r[2]; return [c[2], r[1] * s, r[2] * s] as const; });
  zc = w > 0 ? zc / w : 24;
  const cy = Math.cos(a), cz = Math.sin(a);
  let sum = 0;
  for (const [z, ry, rz] of cut) {
    if (ry < 0.05) continue;
    const dz = zc - z, A = (cy / ry) ** 2 + (cz / rz) ** 2, B = (dz * cz) / rz ** 2, C = (dz / rz) ** 2 - 1, q = B * B - A * C;
    if (q > 0) sum += Math.max(0, (-B + Math.sqrt(q)) / A) ** 9;
  }
  const r = sum ** (1 / 9);
  return [x, cy * r, zc + cz * r];
}
/** Noise that streams: `s` runs on with the fog's churning and comes round whole every turn of it. */
function pour(s: number, a: number, b: number, churn: number, seed: number): number {
  const P = 6, q = (((s - churn * P) % P) + P) % P, k = step(P - 1.5, P, q), n = noise(q, a, b + seed * 7.3);
  return n * (1 - k) + noise(q - P, a, b + seed * 7.3) * k;
}
/** LOCKS of it, laid back like a pelt: `s` along the way they lie, `a` across: light at their roots, dark under their tips. */
function lock(s: number, a: number, seed: number): number {
  let best = 0, top = -9;
  for (let r = 0; r < 2; r++) {
    const row = Math.floor(s) - r, col = Math.floor(a + 0.5 * (row & 1)), f = s - row, x = a + 0.5 * (row & 1) - col - 0.5, h = h3(row, col, seed), long = 1.35 + 0.5 * h, edge = 0.52 * (1 - (f / long) ** 1.6);
    if (f < long && Math.abs(x + 0.12 * Math.sin(f * 3 + h * 6)) < edge && row > top) { top = row; best = f / long > 0.72 ? 1.05 : f / long < 0.25 ? -0.9 : 0.5 - 1.2 * Math.max(0, x) * 1.2; }
  }
  return top < -8 ? -1.1 : best;
}

export interface Ghost { P: WolfPose; /** How far the game has carried it, behind it now (its smear), in lengths; how strong. */ /** (its flat shape only, to be laid over October's: nothing torn out of it, nothing that leaves it) */ bare?: boolean; trail?: { at: (k: number) => WolfPose; k: number }; bursts?: { p: V3; age: number; n: number; seed: number; far: number; flat?: boolean }[]; seed?: number }
export function paintWolf(g: Ghost, side: number): Painted & { eyes: { p: readonly [number, number]; k: number }[] } {
  const P = g.P, size = g.trail ? WIDE : SMALL, st = stage('front', size.ax, size.ay, size), F = new Figure(), t = (TURNS[side] * Math.PI) / 180, ct = Math.cos(t), sn = Math.sin(t), ch = P.churn;
  const T = (p: V3): V3 => [p[0] * ct - p[1] * sn, p[0] * sn + p[1] * ct, p[2]], B = (p: V3): V3 => T(worldOf(P, p)), H0 = headFrame(P), H = (p: V3): V3 => T(H0.p(p));
  const gone = P.fade, whole = P.solid, torn = P.tear;
  // HOW THICK IT IS at a place of its own body: whole over head, chest and back; torn toward the haunch and under the belly
  const thick = (q: V3): number => g.bare ? 9 : 1.2 - 0.6 * step(4, -17, q[0]) - 0.36 * step(21, 16, q[2]) * step(10, 2, q[0]) - 0.2 * step(6, 0, Math.abs(q[2] - 23)) * step(4, -10, q[0]) + 0.5 * whole - 0.36 * torn - 1.7 * gone;
  const fog = (q: V3, o: number, d: Dot, s = 'fog'): Look => {
    const n = 0.5 + 1.55 * pour(-q[0] * 0.25, q[2] * 0.36, Math.abs(q[1]) * 0.1, ch, 1) + 0.3 * pour(-q[0] * 0.4, q[2] * 0.6, 3, ch, 2), k = thick(q) - n;
    if (k < 0 || (d.inside && (k < 0.45 || q[0] < 1))) return null;
    if (k < 0.075) return { s: 'veil', o: 0.2, soft: true };
    return { s: d.inside ? 'deep' : s, o: d.inside ? -0.5 : o + 1 - 0.8 * step(0.2, 0.08, k), soft: k < 0.2, hard: true };
  };
  // ITS TRUNK
  const N = 44, own = (u: number, v: number): V3 => { const x = X1 + (X0 - X1) * (0.5 - 0.5 * Math.cos(Math.PI * (0.004 + 0.992 * v))), q = skinAt(x, u * TAU); const up = Math.sin(u * TAU), mane = step(-3, 6, x) * step(-0.3, 0.5, up); return [q[0], q[1] * (1 + 0.03 * mane), q[2] + mane * 0.9 * (0.5 - Math.abs((((x * 0.32) % 1) + 1) % 1 - 0.5)) * 2 * Math.max(0, up)]; };
  F.grid('trunk', 'body', 28, N, (u, v) => B(own(u, v)), (d) => {
    const q = own(d.u, d.v), a = Math.atan2(q[2] - 23, q[1]), mane = step(-4, 5, q[0]) * step(-0.75, 0.1, Math.sin(a)), l = lock(-q[0] * 0.17 - 0.05 * q[2], (a / TAU) * 7 + 20, 3), drift = pour(-q[0] * 0.13 + q[2] * 0.05, q[2] * 0.4, q[1] * 0.2, ch, 5);
    return fog(q, l * (0.7 + 0.8 * mane) + 1.5 * drift, d);
  }, true, true, true);
  // ITS HACKLES
  for (let i = 0; i < 5; i++) { const x = 13 - i * 4.2, z = 29.9 - i * 0.75, up = (2.1 - 0.2 * i) * (1 + 0.55 * P.snarl); if (gone < 0.25) F.limb(`hackle${i}`, 'body', [B([x + 1.4, 0, z - 1.4]), B([x - 1, 0, z + up * 0.55]), B([x - 3.6, 0, z + up])], [2, 1.3, 0.25], (d) => fog([x, 0, z], 0.5 - 1.2 * d.v, d)); }
  // ITS NECK AND HEAD: whole, the muzzle long and low
  const n0 = B([13.2, 0, 24.6]), n1 = H([-0.6, 0, 0.6]), headFog = (o: (d: Dot) => number) => (d: Dot): Look => { const n = 0.5 + 1.2 * noise(d.u * 5, d.v * 5, 8); return 1.25 - 1.75 * gone + 0.4 * whole - 0.12 * torn < n ? null : { s: 'fog', o: o(d) + 1, hard: true }; };
  F.limb('neck', 'body', [n0, mix(n0, n1, 0.5), n1], [4.9, 4.4, 3.7], (d) => headFog((e) => 0.9 * lock(e.v * 3.4 + 4, e.u * 7 + 9, 5) + 0.1)(d), [0, 0, 1], 14);
  const ax = [T(H0.f), T(H0.l), T(H0.u)] as const, by = (a: number, b: number, c: number): readonly [V3, V3, V3] => [mul(ax[0], a), mul(ax[1], b), mul(ax[2], c)];
  F.ball('skull', 'head', H([1, 0, 1.2]), by(4.6, 3.4, 3.3), headFog((d) => 0.25 + 0.6 * lock(d.v * 4, d.u * 8 + 3, 6)));
  F.ball('cheek', 'head', H([2.4, 0, -0.6]), by(3.6, 3.1, 2.3), headFog(() => -0.5));
  // (its muzzle: the bridge flat and lit, the lips dark; its nose)
  F.limb('muzzle', 'head', [H([3.6, 0, 0.5]), H([7, 0, 0.05]), H([10.6, 0, -0.45])], [2.3, 1.75, 1.3], headFog((d) => (Math.cos(d.u * TAU) > 0.6 ? 0.8 : -0.3) - 0.7 * d.v), T(H0.u), 12);
  if (gone < 0.4) F.ball('nose', 'head', H([11, 0, -0.1]), by(1.05, 1.1, 0.95), () => ({ s: 'deep', o: 0.2 }), undefined, 0.6);
  // (its jaw on its hinge, as far open as October has it; its gums, its fangs)
  const J = (55 * P.gape * Math.PI) / 180, hinge = H0.p([3, 0, -1.6]), jd = norm(add(mul(H0.f, Math.cos(J)), mul(H0.u, -Math.sin(J)))), ju = norm(add(mul(H0.u, Math.cos(J)), mul(H0.f, Math.sin(J)))), bare = Math.max(P.snarl, c01((P.gape - 0.1) * 4));
  if (gone < 0.45) {
    F.limb('jaw', 'jaw', [T(hinge), T(add(hinge, mul(jd, 4))), T(add(hinge, mul(jd, 7.6)))], [1.7, 1.4, 0.9], headFog(() => -0.9), T(ju), 10);
    if (P.gape > 0.08) F.ball('mouth', 'jaw', mix(H([6.4, 0, -1.1]), T(add(hinge, mul(jd, 4))), 0.5), [T(mul(norm(add(H0.f, jd)), 3.4)), T(mul(H0.l, 1.25)), T(mul(ju, 0.5 + 1.7 * P.gape))], (d) => ({ s: 'gum', o: d.v > 0.6 ? 0.3 : -1.6 }), undefined, 0.8);
    if (bare > 0.15) for (const s of [1, -1]) {
      const big = 0.62 + 0.3 * c01(P.gape), up = H0.p([9.1, s * 1.0, -1]), lo = add(hinge, add(mul(jd, 6.5), mul(H0.l, s * 0.85)));
      F.limb(`fang${s}`, 'fang', [T(up), T(add(up, add(mul(H0.u, -(2 + 1.1 * c01(P.gape)) * bare), mul(H0.f, 0.2))))], [big, 0.2], () => ({ s: 'bone', o: 1.1 }), T(H0.f), 6);
      F.limb(`lfang${s}`, 'fang', [T(lo), T(add(lo, mul(ju, (1.5 + 0.9 * c01(P.gape)) * bare)))], [big * 0.9, 0.2], () => ({ s: 'bone', o: 0.7 }), T(H0.f), 6);
      if (P.gape > 0.25 || P.snarl > 0.6) for (const x of [5.2, 6.8]) { const q = H0.p([x, s * 1.5, -1]); F.limb(`tooth${s}${x}`, 'fang', [T(q), T(add(q, mul(H0.u, -1.1 * bare)))], [0.5, 0.15], () => ({ s: 'bone', o: 0.2 }), T(H0.f), 6); }
    }
    for (const s of [1, -1]) {
      const e0 = H0.p([-0.6, s * 2, 3]), dir = norm(add(add(mul(H0.f, -0.58 - P.ears / 60), mul(H0.l, s * 0.45)), mul(H0.u, 1 + P.ears / 80)));
      // (its ears: sharp, a hollow in front)
      const tip = add(e0, mul(dir, 5.1)), wide = norm(add(mul(H0.l, s), mul(H0.f, -0.35)));
      F.grid(`ear${s}`, 'ear', 6, 5, (u, v) => T(add(mix(e0, tip, v), add(mul(wide, (u - 0.5) * 4 * (1 - v ** 1.3)), mul(H0.f, -1.1 * (1 - v) * (1 - (2 * u - 1) ** 2))))), (d) => ({ s: Math.abs(d.u - 0.5) < 0.24 && d.v < 0.62 ? 'deep' : 'fog', o: d.u < 0.2 || d.u > 0.8 ? 0.6 : 0 }), false);
    }
  }
  // ITS LEGS: of its fog to the knee, then torn, then only what pours
  const swept = (k: number): V3 => T(mul(P.drag, -0.9 * k));
  for (let i = 0; i < 4; i++) {
    const [a, b, c] = legOf(P, i), fore = i < 2, near = i % 2 === 1;
    F.limb(`leg${i}`, `leg${i}`, [T(a), T(mix(a, b, 0.5)), T(b), T(mix(b, c, 0.5)), T(c)], fore ? [3, 2.5, 1.75, 1.4, 1] : [3.9, 3, 1.85, 1.4, 1], (d) => {
      const n = 0.5 + 1.2 * pour(d.v * 2.6 + i, d.u * 3, i, ch, 11 + i), k = g.bare ? 1.4 - 2 * step(0.7, 0.8, d.v) : 1.2 - 0.95 * step(0.42, 1, d.v) + 0.4 * whole * step(0.95, 0.75, d.v) - 0.3 * torn - 1.7 * gone - (fore ? 0 : 0.1) - n;
      if (k < 0 || d.inside) return null;
      return k < 0.1 ? { s: 'veil', o: 0, soft: true } : { s: 'fog', o: 0.7 * lock(d.v * 4 + i, d.u * 5 + 2, 21) + (near ? 0.8 : -0.2), soft: k < 0.22 || d.v > (whole > 0.7 ? 0.8 : 0.55), hard: true };
    });
  }
  // FOG THAT LEAVES IT: ragged tongues with a body, thick where they leave it, torn at their ends
  const live = g.bare ? 0 : 1 - step(0.35, 0.95, gone), tongue = (n: number, root: V3, way: V3, r: number, wave: number, dense: number, low = false): void => {
    // (lumps of it that swell, roll over and come apart as they go, not one smooth strand)
    const count = 7, off = h3(n, 1, 3);
    for (let i = 0; i < count; i++) {
      const id = Math.floor(i + ch + off), k = (i + 1 - (((ch + off) % 1) + 1) % 1) / count, age = 1 - k; void id;
      const g0 = 1 - age, seed = n * 13 + ((((i - Math.floor(ch + off)) % count) + count) % count), w = Math.sin(g0 * 5 + off * 9 + seed) * wave * g0;
      if (g0 <= 0.01 || g0 > 0.97) continue;
      const p = add(add(root, mul(way, g0 ** 0.85)), add([way[2] * 0.05 * w, w * 0.8, w * 0.9], swept(1.1 * g0))), R = r * (0.75 + 1.1 * g0 * (1 - g0) * 2) * (1 - 0.55 * g0 * g0) * (0.75 + 0.5 * h3(seed, 5, 2)) * (0.35 + 0.65 * live), c: V3 = [p[0], p[1], Math.max(low ? R * 0.45 : R * 0.7, p[2])], along = norm(way);
      F.ball(`fog${n}`, `fog${n}`, c, [mul(along, R * 1.55), [0, 0, 0], [0, 0, 0]].map((v, q) => (q === 0 ? v : q === 1 ? mul(norm([-along[1], along[0], 0.001]), R) : mul(norm([-along[0] * along[2], -along[1] * along[2], along[0] ** 2 + along[1] ** 2 + 0.001]), R))) as unknown as readonly [V3, V3, V3], (d) => {
        if (d.inside) return null;
        const q = 1.3 * noise(d.p[0] * 0.2 + seed, d.p[1] * 0.2, d.p[2] * 0.3 - g0 * 2) + 0.55 * noise(d.p[0] * 0.55, d.p[1] * 0.55 + seed, d.p[2] * 0.7), e = dense * live * (1 - 0.45 * whole) + 0.02 - 0.75 * g0 - q;
        return e < 0 ? null : { s: e > 0.5 ? 'veil' : 'haze', o: 1.9 - 1.3 * g0, soft: true, hard: true };
      }, undefined, 0.7);
    }
  };
  let n = 0;
  const back = (v: V3): V3 => { const q = sub(worldOf(P, add([0, 0, 22], v)), worldOf(P, [0, 0, 22])); return T(q); };
  if (live > 0.02) {
    for (let i = 0; i < 4; i++) { const [, b, c] = legOf(P, i); tongue(n++, T(mix(b, c, 0.35)), add(back([-9 - 3 * h3(i, 5, 1), 0, 0]), [0, 0, -9]), 2.7, 1.6, 0.92, true); }
    for (const [x, y, z, l, dz, r, k] of [[4, 0, 16, -9, -12, 3.2, 0.7], [-5, 1.5, 18.6, -11, -13, 3.2, 0.78], [-12, -1.5, 18, -12, -10, 3, 0.8], [-18, 0, 24, -18, 1, 2.6, 0.86], [-13, 0, 26.6, -17, 4, 2.1, 0.7], [2, 0, 29, -15, 4, 1.8, 0.55], [-20, 0, 22, -13, -9, 2.6, 0.82]] as const) tongue(n++, B([x, y, z]), add(back([l, 0, 0]), [0, 0, dz]), r, 2, k);
    // (what lies low on the ground under it)
    const mid = T([P.x - 4, P.y, 0]);
    F.grid('low', 'low', 24, 5, (u, v) => { const a = u * TAU, e = T([Math.cos(a) * 24 * v, Math.sin(a) * 13 * v, 0]); return [mid[0] + e[0], mid[1] + e[1], 0.7]; }, (d) => { const q = pour(d.p[0] * 0.09, d.p[1] * 0.14, 1, ch, 71) + 0.45 * pour(d.p[0] * 0.24, d.p[1] * 0.3, 2, ch, 72); return q * live > 0.1 + 0.26 * d.v ? { s: 'haze', o: -1.2, soft: true } : null; }, true, false);
  }
  // ITS TAIL: low, a brush of fog that streams out
  {
    let p = worldOf(P, [-18.4, 0, 23.8]);
    const pts: V3[] = [T(p)];
    for (let i = 0; i < 4; i++) { const a = (-P.tail * (i + 1)) / 4 / 57.3 - 0.5, w = 0.07 * Math.sin(TAU * (ch + i * 0.1)), d = sub(worldOf(P, add([0, 0, 22], [-Math.cos(a), w * 2, Math.sin(a)])), worldOf(P, [0, 0, 22])); p = add(add(p, mul(d, 2.7)), mul(P.drag, -0.2 * (i + 1) / 4)); pts.push(T(p)); }
    F.limb('tail', 'body', pts, [2.4, 2.9, 2.6, 1.9, 0.9], (d) => { const q = 0.5 + 1.2 * pour(d.v * 2.8, d.u * 3, 4, ch, 41), k = (g.bare ? 9 : 0.98) - 0.72 * d.v + 0.1 * whole - 0.3 * torn - 1.7 * gone - q; return k < 0 || d.inside ? null : k < 0.1 ? { s: 'veil', o: 0.2, soft: true } : { s: 'fog', o: 0.9 * lock(d.v * 4, d.u * 5, 43) + 0.5, soft: k < 0.25 || d.v > 0.5, hard: true }; });
  }
  // ITS SPRING: its fog drawn out behind it, and its eyes' fire in two torn lines
  if (g.trail && !g.bare) {
    // (all of it behind it: never across its own body)
    const fore = T([1, 0, 0]), behind = (p: V3): number => P.x - (p[0] * fore[0] + p[1] * fore[1]);
    const run = Array.from({ length: 9 }, (_, i) => g.trail!.at(i / 8));
    const drawn = (name: string, of: (Q: WolfPose) => V3, r: number, look: (k: number, d: Dot) => Look): void => F.limb(name, name, run.map((Q) => T(of(Q))), run.map((_, i) => r * (1 - 0.8 * (i / 8))), (d) => look(d.v, d), [0, 0, 1], 8);
    ([[14, 0, 27, 4.2], [2, 0, 24, 4.6], [-12, 0, 23, 4.8], [6, 0, 16, 3], [-8, 0, 17, 3]] as const).forEach(([x, y, z, r], i) => drawn(`smear${i}`, (Q) => worldOf(Q, [x, y, z]), r, (k, d) => { const q = noise(d.v * 16 + i * 3, d.u * 4, i) + 0.3; return d.inside || behind(d.p) < 13 + 6 * noise(d.u * 5, i, 3) || q > (0.62 - 0.55 * k) * g.trail!.k + 0.05 ? null : { s: k < 0.45 ? 'veil' : 'haze', o: 0.6, soft: true }; }));
    for (const s of [1, -1]) drawn(`fire${s}`, (Q) => headFrame(Q).p([4, s * 3.7, 2.2]), 0.85, (k, d) => (behind(d.p) < 11 || noise(d.v * 26, s, 5) + 0.3 > (0.68 - 0.6 * k) * g.trail!.k ? null : { s: 'flame', o: 5 - 3.6 * k, own: 1, soft: true }));
  }
  // FOG BLOWN OUT OF IT: torn puffs, slowing and thinning
  for (const b of g.bare ? [] : g.bursts ?? []) for (let i = 0; i < b.n; i++) {
    const L = 0.6 + 0.4 * h3(i, b.seed, 1), k = b.age / L;
    if (k >= 1) continue;
    const a = h3(i, b.seed, 2) * TAU, e = b.flat ? 0.05 : (h3(i, b.seed, 3) - 0.35) * 1.5, far = b.far * (0.45 + 0.75 * h3(i, b.seed, 4)) * (1 - (1 - k) ** 2.4), r = (1.4 + 2.7 * h3(i, b.seed, 5)) * (1 - k ** 2) * (0.7 + 0.8 * k), c = add(b.p, [Math.cos(a) * far, Math.sin(a) * far, Math.sin(e) * far + 5 * k]);
    F.ball(`puff${b.seed}.${i}`, `puff${b.seed}.${i}`, T([c[0], c[1], Math.max(r * 0.5, c[2])]), [[r * (1.2 + h3(i, 6, 6)), 0, 0], [0, r * 1.3, 0], [0, 0, r * 0.8]], (d) => (d.inside || noise(d.p[0] * 0.45 + i, d.p[1] * 0.45, d.p[2] * 0.55) + 0.5 * noise(d.u * 7, d.v * 7 + i, k * 2) > 0.2 - 0.42 * k ? null : { s: k < 0.4 ? 'veil' : 'haze', o: 0.6, soft: true }), undefined, 0.6);
  }
  const fire = P.eyes > 0.05 ? [1, -1].map((s) => ({ p: H([5.4, s * 4, 1.6]), r: 2.6, k: 0.75 * Math.min(1.5, P.eyes) })) : [], pic = paintFigure(F, st, size, inkOf, SEAM, { fires: fire, rim: P.alive });
  const eyes: { p: readonly [number, number]; k: number }[] = [], put = (x: number, y: number, c: number): void => { if (x >= 0 && y >= 0 && x < pic.w && y < pic.h) pic.d[y * pic.w + x] = c; };
  // (single dots of its fog that hang alone are nothing)
  for (let y = 1; y < pic.h - 1; y++) for (let x = 1; x < pic.w - 1; x++) { const k = y * pic.w + x; if (pic.d[k] < 3) continue; let m = 0; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (pic.d[k + i + j * pic.w] > 2) m++; if (!m) pic.d[k] = 0; }
  // ITS EYES: slits of fire that slant down to the muzzle, a dark hollow round them, seen from every side the skull does not hide
  if (P.eyes > 0.05) for (const s of [1, -1]) {
    const q = H([4, s * 3.1, 2]), a = pic.at(q), see = T(add(mul(H0.l, s), mul(H0.f, 0.75))), fr = pic.at(H([7, s * 2.6, 0.9]));
    const facing = (see[0] * st.eye[0] + see[1] * st.eye[1] + see[2] * st.eye[2]) / Math.hypot(...see);
    if (facing < 0.02 && gone < 0.3) continue;
    const X = Math.round(a[0]), Y = Math.round(a[1]), dir = fr[0] >= a[0] ? 1 : -1, hot = P.eyes > 1.7 ? 1 : 0, thin = facing < 0.35 && gone < 0.3;
    const stamp = thin ? ['ddd.', 'pGWd', '.pGd'] : ['.ddddd.', 'dppgGgd', 'dpGWWWG', '.dpgWGp', '..dddpd'];
    stamp.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.' || (gone > 0.3 && c === 'd')) return; put(X + (i - (thin ? 1 : 3)) * dir, Y + j - (thin ? 1 : 2), c === 'd' ? inkOf('deep', 0) : inkOf('flame', (c === 'p' ? 2 : c === 'g' ? 3.4 : c === 'G' ? 4.6 : 6) + hot * 0.8 - (P.eyes < 0.7 ? 1.6 : 0))); }));
    eyes.push({ p: a, k: Math.min(2, P.eyes) * (thin ? 0.4 : 1) });
  }
  return { ...pic, eyes };
}
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
