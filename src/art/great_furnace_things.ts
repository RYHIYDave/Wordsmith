// THE GREAT FURNACE's things (great_furnace.ts stands them): the furnace itself with its three mouths, the bellows, hills of coal, tubs on their rails, the chute, and
// what the Stoker has about him. Everything at a wall is told in the wall's own measure (great_furnace_kit.ts `frame`): u along it, w out of it, z up.
import * as A from './solid/world';
import { box, capsule, chain, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { Heap } from './coals';
import * as G from './great_furnace_kit';
import type { Frame, Obj } from './great_furnace_kit';

const { S } = A;
const { IRON, BRICK, RUST, WOOD, ASH, COAL } = G, { put, part, rivet } = G;
const mx = Math.max, mn = Math.min, ab = Math.abs;

// --- coals, laid ---
/** A heap in a wall's own measure: `high` and `hot` told in u, w. */
export function heapAt(F: Frame, b: [number, number, number, number], q: { z?: number; high: (u: number, w: number) => number; hot: (u: number, w: number, z: number) => number; seed: number; size?: number; ash?: number; thick?: number; within?: F3; d?: number; stand?: boolean; many?: number }): Heap {
  const B = F.B(b[0], b[1], 0, b[2], b[3], 0);
  const H = new Heap({
    x0: B[0], y0: B[1], x1: B[3], y1: B[4], z: (q.z ?? 0) + F.lift, seed: q.seed, size: q.size, ash: q.ash, thick: q.thick, many: q.many,
    high: (x, y) => { const [u, w] = F.of(x, y); return u < b[0] || u > b[2] || w < b[1] || w > b[3] ? 0 : q.high(u, w); },
    hot: (x, y, z) => { const [u, w] = F.of(x, y); return q.hot(u, w, z - F.lift); },
    within: q.within ? F.T(q.within) : undefined,
  });
  A.add({ f: H.f, m: COAL, box: H.box(), stand: q.stand ?? true, d: F.c + F.p + (q.d ?? (b[0] + b[2] + b[1] + b[3]) / 2), paint: H.paint });
  return H;
}
/** A HILL of it on the floor, round (cu, cw): how high at its top, how hot at its heart. */
export function hill(F: Frame, cu: number, cw: number, ru: number, rw: number, high: number, heat: number, seed: number, more: { size?: number; ash?: number; many?: number; rim?: number; thick?: number } = {}): void {
  const e = (u: number, w: number): number => Math.hypot((u - cu) / ru, (w - cw) / rw), e1 = (u: number, w: number): number => e(u, w) * (1 + (noise(u * 1.3 + 50, w * 1.3 + 50, seed) - 0.5) * 0.4);
  // (it lies on its floor alone: against a wall, never over one, not over a corner that is cut off either)
  const on = (u: number, w: number): boolean => [[0.1, 0.1], [0.1, -0.1], [-0.1, 0.1], [-0.1, -0.1]].every(([a, b]) => { const [x, y] = F.at(u + a, w + b); return A.isFloor(Math.floor(x), Math.floor(y)); });
  heapAt(F, [cu - ru * 1.2, cw - rw * 1.2, cu + ru * 1.2, cw + rw * 1.2], {
    seed, ...more, high: (u, w) => { const t = e1(u, w); return t > 1 || !on(u, w) ? 0 : high * (1 - t ** 1.6) ** 0.9; }, d: cu + cw,
    hot: (u, w, z) => (heat <= 0 ? 0 : mx(0, mn(1, heat * (1.22 - e1(u, w) * 0.85 + 0.15 * (1 - z / high)) * (0.8 + 0.45 * noise(u * 0.7 + 9, w * 0.7 + 9, seed + 1))))),
  });
  if (heat > 0.12) { const [x, y] = F.at(cu, cw), rx = F.face === 'y' ? ru : rw, ry = F.face === 'y' ? rw : ru; G.rim({ x0: x - rx, y0: y - ry, x1: x + rx, y1: y + ry, d: (a, b) => (Math.hypot((a - x) / rx, (b - y) / ry) - 1) * mn(rx, ry), r: more.rim ?? 0.3 + heat * 0.55, k: 1, z: high * 0.4 + F.lift }); }
}
/** Crumbs of it strewn about: cold ones, and a few that still burn. */
export const crumbs = (F: Frame, cu: number, cw: number, r: number, seed: number, many = 0.16, heat = 0.25): void => {
  heapAt(F, [cu - r, cw - r, cu + r, cw + r], { seed, size: 0.8, many, ash: 0.3, stand: false, high: (u, w) => (Math.hypot(u - cu, w - cw) < r * (0.7 + 0.3 * noise(u * 2 + 30, w * 2 + 30, seed)) ? 0.12 : 0), hot: () => (heat) });
};

// --- a mouth ---
/** An arched opening: how far outside it a place of the wall is (its sill at `z0`, straight to `z1`, then round). */
export type Arch = { c: number; half: number; z0: number; z1: number };
export const arch = (q: Arch, u: number, z: number, r = 0): number => {
  const a = u - q.c;
  return mx(ab(a) - q.half + r, q.z0 + r - z, z > q.z1 ? Math.hypot(a, z - q.z1) - q.half + r : -9);
};
const top = (q: Arch): number => q.z1 + q.half;
/** ONE MOUTH OF THE FURNACE: a ring of iron bound and riveted round its arch, brick within burnt to glass; coals heaped to its sill; its two leaves of iron stand open.
 *  `deep` how far in it goes; `k` its light (1 to 4), `far` how far that goes over the floor; `leaves`: whether it has doors, and how far they stand open (radians). */
export function mouth(F: Frame, q: Arch, o: { deep: number; k: number; far: number; wide: number; ring: number; out: number; leaves?: number; heat?: number; seed: number; box?: boolean; /** (its wall warm round it; the great furnace's front stays black) */ wash?: boolean }): void {
  const { c, half, z0 } = q, H = top(q), heat = o.heat ?? 1;
  // (`box`: in a stove's own side, which has its throat already)
  if (!o.box) A.carve(F.T((u, w, z) => mx(arch(q, u, z, -0.08), -w - o.deep - 0.3)), F.B(c - half - 0.2, -o.deep - 0.4, z0 - 0.2, c + half + 0.2, 0.6, H + 0.2));
  // (its throat: brick, lit from the bed up)
  if (!o.box) put(F, (u, w, z) => mx(arch(q, u, z, -0.3), -arch(q, u, z, 0), w - 0.02, -w - o.deep - 0.3), BRICK, [c - half - 0.3, -o.deep - 0.3, z0 - 0.3, c + half + 0.3, 0.02, H + 0.3], { paint: (u, w, z) => throat(u, w, z) });
  if (!o.box) put(F, (u, w, z) => mx(arch(q, u, z, -0.3), ab(w + o.deep + 0.15) - 0.15), BRICK, [c - half - 0.3, -o.deep - 0.3, z0 - 0.3, c + half + 0.3, -o.deep, H + 0.3], { paint: (u, w, z) => throat(u, w, z) });
  const throat = (u: number, w: number, z: number): void => {
    const h = 0.24, n = Math.floor(z / h), l = 0.52, f = ((w < -o.deep + 0.05 ? u : w) + (n & 1) * 0.26 + 40) % l;
    S.m = BRICK; S.v = (h2(Math.floor(((w < -o.deep + 0.05 ? u : w) + (n & 1) * 0.26 + 40) / l), n, o.seed) - 0.5) * 0.9 - (mn(f, l - f) < 0.025 || (z / h) % 1 < 0.1 ? 0.9 : 0);
    const up = (z - z0) / (H - z0) + mx(0, w + 0.5) * 0.4;
    G.lit(mn(o.k, up < 0.42 ? 4 : up < 0.72 ? 3 : up < 0.92 ? 2 : 1));
  };
  // THE COALS in it, heaped to the sill and rising toward the back; white at the heart, black crust above
  const rise = (w: number): number => mn(H - z0 - 0.5, 0.18 + mx(0, -w) * 0.62);
  heapAt(F, [c - half, -o.deep, c + half, 0.1], { z: z0 - 0.35, seed: o.seed, size: 0.85 + half * 0.2, ash: 0.12, stand: !!o.box, d: o.box ? c - 0.5 : undefined, high: (u, w) => (0.35 + rise(w)) * (1 - 0.25 * ((u - c) / half) ** 4), hot: (u, w, z) => heat * mx(0.25, mn(1, 1.16 - mx(0, z - z0 - 0.1) * 0.3 - ab(u - c) / half * 0.14 + (noise(u * 1.1 + 40, w * 1.1 + z + 40, o.seed) - 0.5) * 0.8)), within: (u, _w, z) => arch(q, u, mx(z, z0 + 0.1), 0.02) });
  // THE RING: heavy plates end to end, a rivet in each joint's two sides
  const R = o.ring;
  put(F, (u, w, z) => {
    const a = u - c, e = arch(q, u, z, 0), th = z > q.z1 ? Math.atan2(z - q.z1, a) : a > 0 ? (z - q.z1) / half : Math.PI - (z - q.z1) / half, s = th * half, g = ab(((s / 0.86 + 40.5) % 1) - 0.5) * 0.86;
    const body = mx(e - R, -e, w - o.out, -w - 0.3, z0 - 0.42 - z), lip = mx(ab(e - R) - 0.055, w - o.out - 0.07, -w, z0 - 0.42 - z);
    return mn(mx(body, 0.03 - g < 0 ? -9 : mn(0.03 - g + 0.02, body + 0.05)), lip, mx(Math.hypot(mn(ab(g - 0.16), ab(g - 0.36)), ab(e - R * 0.5) - R * 0.2) - 0.05, w - o.out - 0.045, -w));
  }, IRON, [c - half - R - 0.1, -0.3, z0 - 0.42, c + half + R + 0.1, o.out + 0.1, H + R + 0.1], o.box ? { stand: true, d: c } : {});
  // (its sill: one great bar, worn hollow where the coals are raked over it)
  put(F, (u, w, z) => mx(ab(u - c) - half - R - 0.12, z - z0 - 0.02 + 0.1 * mx(0, 1 - ((u - c) / half) ** 2), w - o.out - 0.28, -w - 0.4), IRON, [c - half - R - 0.12, -0.4, 0, c + half + R + 0.12, o.out + 0.28, z0 + 0.04], { v: (_u, w, z) => (z < z0 - 0.12 && ab(w - o.out - 0.28) < 0.03 && ab(z - z0 + 0.16) < 0.03 ? -1 : 0), ...(o.box ? { stand: true, d: c + 0.1 } : {}) });
  G.fan({ face: F.face, p: F.p + 0.1, c: F.c + c, half: half * 0.96, far: o.far, wide: o.wide, k: o.k, high: H - z0, from: z0 + F.lift });
  if (o.wash !== false) G.wash({ face: F.face, p: F.p, c: F.c, at: c, out: o.out + 0.35, e: (u, z) => arch(q, u, z - F.lift, 0), r: 0.5 + half * 0.55, k: 1 });
  if (o.leaves) for (const s of [-1, 1]) leaf(F, q, s, o.leaves, o.out, o.k);
}
/** A STOVE THAT STANDS BY ITSELF, where no wall is high enough for a mouth: a block of riveted plate, its door toward the room, a flue up from it. 4 by 1.7 tiles. */
export function stove(F: Frame, o: { k: number; far: number; seed: number; heat?: number }): void {
  const q: Arch = { c: 2, half: 0.95, z0: 0.36, z1: 0.9 }, D = 1.55, N = shifted(F, D);
  put(F, (u, w, z) => {
    const a = ab(u - 2), b = mx(a - 1.55, ab(w - D / 2) - D / 2, z - 2.35, (a + z - 1.55 - 2.35 + 0.35) * 0.7071), hole = mx(arch(q, u, z, 0), D - 1.3 - w);
    let d = mx(b, -hole);
    d = mn(d, mx(b - 0.06, mn(ab(z - 0.12), ab(z - 1.95)) - 0.07, -hole), mx(Math.hypot(ab(((u / 0.34 + 40.5) % 1) - 0.5) * 0.34, z - 1.95) - 0.045, b - 0.09));
    return mn(d, mx(ab(a - 1.35) - 0.14, ab(ab(w - D / 2) - 0.55) - 0.14, z - 0.12));
  }, (u, w, z) => (arch(q, u, z, -0.05) < 0 && w < D - 0.02 ? BRICK : IRON), [0.3, -0.1, 0, 3.7, D + 0.1, 2.45], { stand: true, d: 2 + 0.7, paint: (u, w, z) => { if (arch(q, u, z, -0.06) < 0 && w < D - 0.02) { S.m = BRICK; S.v = (noise(u * 6 + w * 4 + 40, z * 5, o.seed) - 0.5) * 0.8; G.lit(mn(o.k, z < 1.1 ? 4 : 3)); } else { S.m = IRON; S.v = (noise(u * 2 + 40, z * 2 + w, o.seed) - 0.5) * 0.8 + 0.1; } } });
  mouth(N, q, { deep: 1.2, k: o.k, far: o.far, wide: 0.36, ring: 0.24, out: 0.16, leaves: 2.15, heat: o.heat ?? 1, seed: o.seed, box: true });
  flue(F, 1.5, 0.75, 0.3, 2.3, 4.6);
}
const shifted = (F: Frame, d: number): Frame => G.frame(F.face, F.p + d, F.c, F.lift);
/** A leaf of its door: half an arch of riveted plate, hung on two straps, stood open. */
function leaf(F: Frame, q: Arch, s: number, open: number, out: number, k: number): void {
  const L = q.half, hu = q.c + s * (L + 0.16), hw = out + 0.12, cu = -s * Math.cos(open), cw = Math.sin(open), H = top(q);
  // (t: along the leaf from its hinge; n: through it, its inner side below 0)
  const to = (u: number, w: number): [number, number] => { const a = u - hu, b = w - hw; return [a * cu + b * cw, (a * cw - b * cu) * -s]; };
  const f: F3 = (u, w, z) => {
    const [t, n] = to(u, w), e = mx(-t, t - L, q.z0 - 0.1 - z, z > q.z1 ? Math.hypot(L - t, z - q.z1) - L : -9);
    let d = mx(e, ab(n) - 0.055);
    d = mn(d, mx(e, ab(e + 0.1) - 0.1, ab(n) - 0.1), mx(-t - 0.1, t - L * 0.86, mn(ab(z - q.z0 - 0.45), ab(z - q.z1 + 0.1)) - 0.09, ab(n) - 0.11));
    return mn(d, mx(Math.hypot(ab(((t / 0.3 + 40.5) % 1) - 0.5) * 0.3, mn(ab(z - q.z0 - 0.45), ab(z - q.z1 + 0.1))) - 0.04, ab(n) - 0.14, e)) * 0.9;
  };
  const e1 = [hu + cu * L, hw + cw * L];
  put(F, f, IRON, [mn(hu, e1[0]) - 0.2, mn(hw, e1[1]) - 0.2, 0, mx(hu, e1[0]) + 0.2, mx(hw, e1[1]) + 0.2, H + 0.1], { stand: true, d: hu + hw + (cu + cw) * L * 0.5, paint: (u, w, z, nu, nw) => {
    const [t, n] = to(u, w), in1 = (nu * cw - nw * cu) * -s;
    S.m = IRON; S.v = (noise(t * 2.3, z * 2.3, 7) - 0.5) * 0.9 + 0.1;
    // (its inner side looks into the mouth: lit whole, less toward its lip and its head)
    if (n < 0 && in1 < -0.4) { const e = t / L * 0.55 + mx(0, z - q.z0) / (H - q.z0) * 0.75; G.lit(mn(k, e < 0.5 ? 4 : e < 0.95 ? 3 : 2)); } else G.lit(0);
  } });
}

// --- the front of the furnace ---
/** A flue up the front: round, banded, `r` thick, from z0 up into the dark; `w0` how far out its middle is. */
export function flue(F: Frame, u0: number, w0: number, r: number, z0: number, z1: number, m = IRON): void {
  put(F, (u, w, z) => {
    const e = Math.hypot(u - u0, w - w0), b = ab(((z - z0) / 1.35 + 40.5) % 1 - 0.5) * 1.35;
    return mn(mx(e - r, z0 - z, z - z1), mx(e - r - 0.07, b - 0.09, z0 - z, z - z1), mx(e - r - 0.12, z0 - z, z - z0 - 0.16)) * 0.95;
  }, m, [u0 - r - 0.14, w0 - r - 0.14, z0, u0 + r + 0.14, w0 + r + 0.14, z1], { v: (u, w, z) => (noise(Math.atan2(w - w0, u - u0) * 2.4, z * 0.35, 11) > 0.62 ? -0.7 : 0) + (ab(((z - z0) / 1.35 + 40.5) % 1 - 0.5) < 0.07 ? 0.35 : 0) });
}
/** A pipe from place to place, its elbows round. */
export function pipe(F: Frame, P: number[][], r: number, m = IRON): void {
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const f: F3 = (u, w, z) => { const t = mn(1, mx(0, ((u - a[0]) * (b[0] - a[0]) + (w - a[1]) * (b[1] - a[1]) + (z - a[2]) * (b[2] - a[2])) / (l * l))), e = Math.hypot(u - a[0] - (b[0] - a[0]) * t, w - a[1] - (b[1] - a[1]) * t, z - a[2] - (b[2] - a[2]) * t), g = ab(((t * l) / 1.5 + 40) % 1 - 0.5) * 1.5; return mn(e - r, mx(e - r - 0.05, g - 0.07)); };
    put(F, f, m, [mn(a[0], b[0]) - r - 0.06, mn(a[1], b[1]) - r - 0.06, mn(a[2], b[2]) - r - 0.06, mx(a[0], b[0]) + r + 0.06, mx(a[1], b[1]) + r + 0.06, mx(a[2], b[2]) + r + 0.06]);
  }
}
/** A plate of the front standing out from it: |u - c| < half, up to z1, its shoulders cut; rivets all round. `holes`: what is cut out of it. */
export function plate(F: Frame, c: number, half: number, z1: number, out: number, holes: Arch[]): void {
  put(F, (u, w, z) => {
    const a = ab(u - c), cut = (a + z - half - z1 + 0.8) * 0.7071, e = mx(a - half, z - z1, cut);
    let d = mx(e, w - out, -w);
    for (const q of holes) d = mx(d, -arch(q, u, z, 0));
    d = mn(d, mx(ab(e + 0.1) - 0.1, w - out - 0.07, -w, holes.length ? -arch(holes[0], u, z, 0) : -9));
    // (rivets along its edge and its seams)
    const seam = mn(ab(z - 2.0), ab(z - 4.0)), rv = mn(Math.hypot(e + 0.3, ab(((ab(cut + 0.3) < 0.1 ? u * 1.414 : ab(a - half + 0.3) < 0.1 ? z : u) / 0.42 + 400.5) % 1 - 0.5) * 0.42), Math.hypot(ab(seam - 0.13), ab((u / 0.42 + 400.5) % 1 - 0.5) * 0.42));
    let r = mx(rv - 0.05, w - out - 0.05, -w, e);
    for (const q of holes) r = mx(r, 0.55 - arch(q, u, z, 0));
    return mn(d, r);
  }, IRON, [c - half, 0, 0, c + half, out + 0.12, z1], { v: (u, w, z) => { const seam = mn(ab(z - 2.0), ab(z - 4.0), ab(ab(u - c) - 1.35 - (z < 2 ? 1.1 : z < 4 ? 1.6 : 0.2))); return (seam < 0.025 ? -1.0 : seam < 0.055 ? 0.5 : 0) + (h2(Math.floor((u - c) / 2.4 + 9), Math.floor(z / 2), 21) - 0.5) * 0.5 + (noise(u * 1.7 + 40, z * 0.35, 22) > 0.66 && w > out - 0.1 ? -0.5 : 0); } });
}

// --- the bellows ---
/** A BELLOWS as large as a wagon, its nose toward u0: two boards of oak bound in iron, leather in folds between; `k` how far it is open. */
export function bellows(F: Frame, u0: number, L: number, w0: number, k: number, W = 1.55): Obj[] {
  const z0 = 0.62, lift = 0.4 + 1.55 * k;
  // (t: 0 at its nose, 1 at its tail)
  const wide = (t: number): number => { const s = mn(1, mx(0, t)); return W * (0.24 + 0.76 * Math.sin(mn(1, s * 1.25) * 1.5708)) * (s > 0.8 ? Math.sqrt(mx(0.02, 1 - ((s - 0.8) / 0.26) ** 2)) : 1); };
  const topAt = (t: number): number => z0 + 0.2 + (lift - 0.06) * mx(0, t) ** 0.92;
  const d = u0 + L * 0.55 + w0;
  const out: Obj[] = [];
  out.push(part(F, (u, w, z) => { const t = (u - u0) / L, e = mx(ab(w - w0) - wide(t), -t * L, (t - 1.01) * L); return mn(mx(e, ab(z - z0) - 0.09), mx(e - 0.05, mn(ab(t - 0.3), ab(t - 0.62), ab(t - 0.9)) * L - 0.09, ab(z - z0) - 0.13)) * 0.8; }, (u, _w, z) => { const t = (u - u0) / L; return mn(ab(t - 0.3), ab(t - 0.62), ab(t - 0.9)) * L < 0.1 || ab(z - z0) > 0.1 ? IRON : WOOD; }, [u0 - 0.05, w0 - W - 0.1, z0 - 0.16, u0 + L * 1.02, w0 + W + 0.1, z0 + 0.16], { stand: true, d }));
  // (its leather, folded: broad folds that open as it heaves)
  out.push(part(F, (u, w, z) => {
    const t = (u - u0) / L, h = topAt(t) - z0 - 0.08, s = (z - z0 - 0.08) / mx(0.05, h), n = 4, f = ab(((s * n + 40) % 1) - 0.5) * 2;
    return mx(ab(w - w0) - wide(t) * 0.97 + 0.02 + (0.1 + 0.14 * (1 - k)) * f, -t * L + 0.1, (t - 0.985) * L + (0.08 + 0.12 * (1 - k)) * f, z0 + 0.05 - z, z - topAt(t)) * 0.55;
  }, RUST, [u0, w0 - W, z0, u0 + L, w0 + W, z0 + lift + 0.3], { stand: true, d: d + 0.02, v: (u, w, z) => { const t = (u - u0) / L, s = (z - z0 - 0.08) / mx(0.05, topAt(t) - z0 - 0.08), f = ab(((s * 4 + 40) % 1) - 0.5) * 2; return (f - 0.5) * -1.3 + (noise(u * 3 + w * 2 + 50, z * 5, 31) - 0.5) * 0.7; } }));
  // (its upper board, a rib of iron down its back, a ring to haul it by)
  out.push(part(F, (u, w, z) => {
    const t = (u - u0) / L, y = topAt(t), e = mx(ab(w - w0) - wide(t), -t * L, (t - 1.01) * L), h = z - y - 0.08;
    return mn(mx(e, ab(h) - 0.09), mx(e - 0.05, mn(ab(t - 0.3), ab(t - 0.62), ab(t - 0.9)) * L - 0.09, ab(h) - 0.13), mx(ab(w - w0) - 0.1, -t * L + 0.2, (t - 0.98) * L, ab(h - 0.13) - 0.05), mx(ab(Math.hypot(u - u0 - L * 0.9, h - 0.3) - 0.17) - 0.05, ab(w - w0) - 0.05)) * 0.75;
  }, (u, w, z) => { const t = (u - u0) / L; return mn(ab(t - 0.3), ab(t - 0.62), ab(t - 0.9)) * L < 0.1 || ab(w - w0) < 0.11 || z > topAt(t) + 0.19 ? IRON : WOOD; }, [u0 - 0.05, w0 - W - 0.1, z0, u0 + L * 1.03, w0 + W + 0.1, z0 + lift + 0.95], { stand: true, d: d + 0.04, v: (u, w) => (ab(((w - w0) / 0.42 + 40.5) % 1 - 0.5) < 0.06 ? -0.8 : (h2(Math.floor((w - w0) / 0.42 + 40.5), 3, 33) - 0.5) * 0.6) }));
  return out;
}
/** What it lies on and what works it: iron trestles, the nose's pipe, the beam over it on its post (`k` as above), the chain from the beam to its ring. */
export function bellowsFrame(F: Frame, u0: number, L: number, w0: number): void {
  for (const t of [0.24, 0.66, 0.94]) put(F, (u, w, z) => mn(mx(ab(u - u0 - t * L) - 0.09, ab(w - w0) - 1.05, ab(z - 0.44) - 0.08), mx(ab(u - u0 - t * L) - 0.09, ab(ab(w - w0) - 0.86 - (0.44 - z) * 0.3) - 0.1, z - 0.46)), IRON, [u0 + t * L - 0.12, w0 - 1.2, 0, u0 + t * L + 0.12, w0 + 1.2, 0.54], { stand: true, d: u0 + t * L + w0 });
}
export function beam(F: Frame, u0: number, L: number, w0: number, k: number): Obj[] {
  const px = u0 + L * 0.42, pz = 3.5, ring = 0.62 + 0.2 + (0.34 + 1.55 * k) * 0.9 ** 0.92 + 0.42, an = Math.atan2(ring + 0.75 - pz, L * 0.48), c = Math.cos(an), s = Math.sin(an);
  const to = (u: number, z: number): [number, number] => { const a = u - px, b = z - pz; return [a * c + b * s, b * c - a * s]; };
  return [part(F, (u, w, z) => {
    const [t, h] = to(u, z), e = ab(w - 0.42);
    // (an oak beam, thick at its pivot, a block of iron for a weight at its far end)
    return mn(mx(ab(t - 0.1) - L * 0.42, ab(h) - 0.17 + ab(t) * 0.02, e - 0.13), mx(ab(t + L * 0.33) - 0.3, ab(h + 0.12) - 0.33, e - 0.26), mx(Math.hypot(t, h) - 0.15, e - 0.3), mx(mn(ab(t - 1.2), ab(t - 2.0), ab(t + 0.6)) - 0.07, ab(h) - 0.2, e - 0.16)) * 0.9;
  }, (u, _w, z) => { const [t, h] = to(u, z); return t < -L * 0.33 + 0.32 || Math.hypot(t, h) < 0.17 || mn(ab(t - 1.2), ab(t - 2.0), ab(t + 0.6)) < 0.08 ? IRON : WOOD; }, [u0 - 0.6, 0.1, 1.4, u0 + L + 0.4, 0.75, 5.4]),
  part(F, (u, w, z) => chain(u, w, z, [px + L * 0.5 * c, 0.42, pz + L * 0.5 * s], [u0 + L * 0.9, w0, ring - 0.02], 0.075), RUST, [u0 + L * 0.7, 0.3, 1.0, u0 + L * 1.05, w0 + 0.1, 5.4], { stand: true, d: u0 + L * 0.9 + w0 + 0.1 })];
}

// --- tubs, rails ---
/** AN IRON TUB on four wheels, along u: dented, riveted, heaped with coals; `tip`: over on its side, its load out before it. */
export function tub(F: Frame, cu: number, cw: number, seed: number, heat: number, more: { along?: 'u' | 'w'; tip?: boolean; load?: number } = {}): void {
  const al = more.along ?? 'u', K = 1.0, dent = (h2(seed, 3) - 0.5) * 0.5;
  // (a: along it; b: across; in its own measure)
  const L = (f: F3): F3 => { const g: F3 = al === 'u' ? (u, w, z) => f((u - cu) / K, (w - cw) / K, z / K) * K : (u, w, z) => f((w - cw) / K, (u - cu) / K, z / K) * K; return more.tip ? (u, w, z) => { const h = al === 'u' ? w - cw : u - cu; return al === 'u' ? g(u, cw + (z - 0.62), 0.62 - h + 0.0) : g(cu + (z - 0.62), w, 0.62 - h); } : g; };
  const side = (a: number, b: number, z: number): number => { const s = 0.62 + (z - 0.34) * 0.26, t = 0.44 + (z - 0.34) * 0.24, q = mx(ab(a) - s, ab(b) - t, (ab(a) + ab(b) - s - t + 0.16) * 0.7071); return q + 0.05 * mx(0, 1 - Math.hypot(a - dent, z - 0.75) * 2.6) * (b > 0 ? 1 : 0); };
  const body: F3 = (a, b, z) => {
    const q = side(a, b, z);
    let d = mx(q, 0.32 - z, z - 1.12, -mx(q + 0.075, 0.42 - z));
    d = mn(d, mx(ab(q - 0.01) - 0.05, ab(z - 1.1) - 0.06), mx(ab(q) - 0.035, ab(z - 0.62) - 0.04));
    d = mn(d, mx(rivet(a, z - 0.62, 0.22) - 0.035, ab(q) - 0.055), mx(rivet(b, z - 0.62, 0.22) - 0.035, ab(q) - 0.055));
    // (wheels, their axles, a hook at each end)
    for (const x of [-0.42, 0.42]) d = mn(d, mx(ab(Math.hypot(a - x, z - 0.2) - 0.1) - 0.1, ab(ab(b) - 0.42) - 0.045), mx(Math.hypot(a - x, z - 0.2) - 0.05, ab(b) - 0.5));
    return mn(d, mx(ab(a) - 0.62, ab(b) - 0.2, ab(z - 0.31) - 0.05), mx(ab(Math.hypot(ab(a) - 0.86, z - 0.36) - 0.09) - 0.03, ab(b) - 0.04)) * 0.92;
  };
  const r = 1.15;
  put(F, L(body), (u, w, z) => { void u; void w; return z < 0.4 && !more.tip ? RUST : IRON; }, [cu - r, cw - r, 0, cu + r, cw + r, 1.25], { stand: true, d: cu + cw, v: (u, w, z) => (noise(u * 2.2 + 50, w * 2.2 + z * 2 + 50, seed) - 0.5) * 1.1 });
  if (more.tip) {
    hill(F, cu + (al === 'u' ? 0 : 1.75), cw + (al === 'u' ? 1.75 : 0), al === 'u' ? 1.15 : 1.5, al === 'u' ? 1.5 : 1.15, 0.62, heat, seed, { size: 0.75, rim: 0.7 });
    return;
  }
  const lo = more.load ?? 0.42;
  const inT = L((a, b, z) => mx(side(a, b, mn(z, 1.0)) + 0.07, 0.42 - z)) as F3;
  heapAt(F, al === 'u' ? [cu - 0.85, cw - 0.65, cu + 0.85, cw + 0.65] : [cu - 0.65, cw - 0.85, cu + 0.65, cw + 0.85], { z: 0.8, seed, size: 0.72, ash: 0.2, d: cu + cw + 0.01, high: (u, w) => { const a = al === 'u' ? (u - cu) / 0.8 : (w - cw) / 0.8, b = al === 'u' ? (w - cw) / 0.6 : (u - cu) / 0.6, t = Math.hypot(a, b); return t > 1.05 ? 0 : 0.2 + lo * (1 - t * t) + 0.08; }, hot: (u, w, z) => heat * mx(0.2, mn(1, 1.15 - Math.hypot(u - cu, w - cw) * 0.45 - (z - 1.0) * 0.4)), within: inT });
  if (heat > 0.2) { const [x, y] = F.at(cu, cw), rx = (F.face === 'y') === (al === 'u') ? 0.8 : 0.6, ry = rx === 0.8 ? 0.6 : 0.8; G.rim({ x0: x - rx, y0: y - ry, x1: x + rx, y1: y + ry, d: (a, b) => mx(0.0, Math.hypot(mx(0, ab(a - x) - rx + 0.2), mx(0, ab(b - y) - ry + 0.2)) - 0.2), r: 0.75, k: 1, z: 1.0 + F.lift }); }
}
/** Rails for them: two bars of iron on sleepers, along u from a to b (or along w). */
export function rails(F: Frame, a: number, b: number, at: number, along: 'u' | 'w' = 'u'): void {
  const L = (f: F3): F3 => (along === 'u' ? (u, w, z) => f(u, w - at, z) : (u, w, z) => f(w, u - at, z)), B = (r: number, z: number): [number, number, number, number, number, number] => (along === 'u' ? [a, at - r, 0, b, at + r, z] : [at - r, a, 0, at + r, b, z]);
  put(F, L((s, t, z) => mx(ab(((s / 0.8 + 400.5) % 1) - 0.5) * 0.8 - 0.13, ab(t) - 0.72 + 0.06 * h2(Math.floor(s / 0.8 + 400.5), 4, 51), z - 0.05, a - s, s - b)), WOOD, B(0.75, 0.06));
  put(F, L((s, t, z) => mx(ab(ab(t) - 0.42) - 0.045, z - 0.13, a - s, s - b)), IRON, B(0.5, 0.14), { v: (_u, _w, z) => (z > 0.11 ? 1.5 : -0.3) });
}

/** A LONG TROUGH OF COALS on the floor, from (a, at) along u or w to b: an iron kerb, riveted, coals heaped in it; its light a band beside it, `r` broad. */
export function trough(F: Frame, a: number, b: number, at: number, seed: number, heat: number, more: { along?: 'u' | 'w'; r?: number; half?: number; high?: number; k?: number } = {}): void {
  const al = more.along ?? 'u', half = more.half ?? 0.5, H = more.high ?? 0.36, L = (f: F3): F3 => (al === 'u' ? (u, w, z) => f(u, w - at, z) : (u, w, z) => f(w, u - at, z));
  const B = (s0: number, t0: number, z0: number, s1: number, t1: number, z1: number): [number, number, number, number, number, number] => (al === 'u' ? [s0, at + t0, z0, s1, at + t1, z1] : [at + t0, s0, z0, at + t1, s1, z1]);
  // (its two sides and its ends, by lengths, each sorted by itself)
  for (let s = a; s < b - 0.01; s += 2) {
    const e = mn(b, s + 2);
    put(F, L((q, t, z) => { const o = mx(ab(t) - half, a - q, q - b), g = ab(((q + 400.5) % 1) - 0.5); return mx(mn(mx(o, -mx(ab(t) - half + 0.12, a + 0.12 - q, q - b + 0.12), z - H), mx(ab(o + 0.03) - 0.07, ab(z - H + 0.02) - 0.05), mx(o - 0.05, g - 0.06, z - H + 0.04, -o - 0.05)), s - q, q - e); }), IRON, B(s, -half - 0.1, 0, e, half + 0.1, H + 0.05), { stand: true, d: al === 'u' ? (s + e) / 2 + at : at + (s + e) / 2, v: (u, w, z) => (rivet(al === 'u' ? u : w, z - H * 0.45, 0.25) < 0.035 ? 1 : 0) });
    heapAt(F, al === 'u' ? [s, at - half, e, at + half] : [at - half, s, at + half, e], { z: 0.06, seed: seed + Math.round(s), size: 0.78, ash: 0.18, d: (s + e) / 2 + at + 0.01, high: (u, w) => { const q = al === 'u' ? u : w, t = (al === 'u' ? w : u) - at; return q < a + 0.1 || q > b - 0.1 || ab(t) > half - 0.09 ? 0 : H + 0.12 + 0.24 * noise(q * 0.9 + 60, 3, seed) * (1 - (t / half) ** 2); }, hot: (u, w, z) => { const q = al === 'u' ? u : w; return heat * mx(0.15, mn(1, 0.72 + (noise(q * 0.55 + 60, 7, seed) - 0.5) * 1.1 - (z - H) * 0.3)); } });
  }
  const [x0, y0] = al === 'u' ? F.at(a, at - half) : F.at(at - half, a), [x1, y1] = al === 'u' ? F.at(b, at + half) : F.at(at + half, b);
  G.rim({ x0: mn(x0, x1), y0: mn(y0, y1), x1: mx(x0, x1), y1: mx(y0, y1), d: (x, y) => Math.hypot(mx(0, mn(x0, x1) - x, x - mx(x0, x1)), mx(0, mn(y0, y1) - y, y - mx(y0, y1))) - 0.01, r: more.r ?? 1.6, k: more.k ?? 1, z: 0.4 + F.lift });
}

// --- the chute ---
/** A SLIDE of iron from above: out of the wall high up, down over the heap at (u1, w1), its flap hanging. */
export function chute(F: Frame, u0: number, z0: number, u1: number, w1: number, z1: number): void {
  const a = [u0, 0.1, z0], b = [u1, w1, z1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), D = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l];
  // (across it: level; up from it: the third)
  const h = Math.hypot(D[0], D[1]), X = [-D[1] / h, D[0] / h, 0], Y = [X[1] * D[2] - X[2] * D[1], X[2] * D[0] - X[0] * D[2], X[0] * D[1] - X[1] * D[0]], up = Y[2] < 0 ? -1 : 1;
  const f: F3 = (u, w, z) => {
    const p = [u - a[0], w - a[1], z - a[2]], t = p[0] * D[0] + p[1] * D[1] + p[2] * D[2], x = p[0] * X[0] + p[1] * X[1], y = (p[0] * Y[0] + p[1] * Y[1] + p[2] * Y[2]) * up;
    const g = ab(((t / 1.1 + 40.5) % 1) - 0.5) * 1.1;
    return mn(mx(ab(x) - 0.62, ab(y) - 0.05, -t, t - l), mx(ab(ab(x) - 0.6) - 0.05, ab(y - 0.22) - 0.27, -t, t - l), mx(ab(x) - 0.7, y - 0.05, -y - 0.16, g - 0.08, -t, t - l), mx(ab(x) - 0.55, ab(t - l - 0.06) - 0.04, y - 0.1, -y - 0.45)) * 0.9;
  };
  put(F, f, IRON, [mn(a[0], b[0]) - 0.8, 0, mn(a[2], b[2]) - 0.6, mx(a[0], b[0]) + 0.8, mx(a[1], b[1]) + 0.6, mx(a[2], b[2]) + 0.6], { stand: false, v: (u, w, z) => (noise(u * 2 + 20, w * 2 + z + 20, 61) - 0.5) * 1.0 });
  // (it hangs from the wall by two chains)
  const m = [(a[0] + b[0]) / 2 + D[0], (a[1] + b[1]) / 2 + D[1], (a[2] + b[2]) / 2 + D[2] + 0.3];
  for (const s of [-0.55, 0.55]) put(F, (u, w, z) => chain(u, w, z, [m[0] + X[0] * s, m[1] + X[1] * s, m[2]], [m[0] + X[0] * s, 0.08, m[2] + 2.3], 0.06), RUST, [m[0] - 0.8, 0, m[2] - 0.1, m[0] + 0.8, m[1] + 0.7, m[2] + 2.4]);
}

// --- what is his ---
/** HIS SHOVELS, spare ones, leaning on the wall: each as tall as he is, its blade as broad as a door; and a rake. */
export function shovels(F: Frame, cu: number, seed: number, n = 2, rake = true): void {
  for (let i = 0; i < n + (rake ? 1 : 0); i++) {
    const u0 = cu + (i - (n - 1) / 2) * 1.35, lean = (h2(seed, i) - 0.5) * 0.5, H = 3.1 + 0.3 * h2(seed, i, 2), r = rake && i === n;
    // (its foot out from the wall, its head on it)
    const to = (u: number, w: number, z: number): [number, number, number] => { const t = z / H; return [u - u0 - lean * t, w - 0.95 + 0.8 * t, z]; };
    put(F, (u, w, z) => {
      const [a, b, h] = to(u, w, z);
      const shaft = mx(Math.hypot(a, b) - 0.075, 0.8 - h, h - H);
      if (r) return mn(mx(Math.hypot(a, b) - 0.07, h - H, 0.2 - h), mx(ab(a) - 0.62, ab(b) - 0.08, ab(h - 0.35) - 0.09), mx(ab(((a / 0.31 + 40.5) % 1) - 0.5) * 0.31 - 0.06, ab(a) - 0.62, ab(b + 0.02) - 0.05, h - 0.35, 0.02 - h)) * 0.9;
      // (the blade: a plate drawn in at its shoulders, its lip worn)
      const W = h > 0.95 ? 0.56 - (h - 0.95) * 1.3 : 0.56 - mx(0, 0.18 - h) * 0.7, c = -0.1 * (1 - (a / 0.6) ** 2);
      return mn(shaft, mx(ab(a) - W, ab(b + c) - 0.045, h - 1.2, 0.02 - h) * 0.8, mx(ab(a) - 0.13, ab(b) - 0.1, ab(h - 1.15) - 0.32), mx(ab(a) - 0.3, ab(b) - 0.075, ab(h - H) - 0.075)) * 0.9;
    }, (u, w, z) => { const h = to(u, w, z)[2]; return r ? (h < 0.5 ? IRON : WOOD) : h > 1.45 ? WOOD : IRON; }, [u0 - 0.95, 0, 0, u0 + 0.95, 1.25, H + 0.12], { stand: true, d: u0 + 0.8, v: (u, w, z) => { const [a, , h] = to(u, w, z); return h < 1.1 && !r ? (h < 0.16 ? 1.3 : 0.3) + (noise(a * 6 + 20, h * 2.2, 71) - 0.5) * 1.1 : 0; } });
  }
}
// --- his door ---
/** HIS GATEWAY: two piers of riveted iron with a hood over them, and between them a sill of iron with holes in it: what stands in the way there is fire (godot draws it). */
export function gateway(alongX: boolean, X: number, Y: number): void {
  const L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z) : (x, y, z) => g(-(y - Y), x - X, z));
  const B = (v0: number, w0: number, z0: number, v1: number, w1: number, z1: number): number[] => (alongX ? [X + v0, Y + w0, z0, X + v1, Y + w1, z1] : [X + w0, Y - v1, z0, X + w1, Y - v0, z1]);
  for (const s of [-1, 1]) {
    const v0 = s * 1.88, H1 = 2.75;
    A.add({ f: L((v, w, z) => {
      const b = v - v0, a = mx(ab(b), ab(w)), r = z > 2.3 ? 0.36 + (z - 2.3) * 0.25 : 0.34;
      let q = mx(a - r, (ab(b) + ab(w)) * 0.7071 - r * 1.2, z - H1);
      q = mn(q, mx(a - 0.46, z - 0.3), mx(a - 0.4, ab(z - 1.25) - 0.09), mx(a - 0.4, ab(z - 2.2) - 0.09));
      return mn(q, mx(rivet(b, z - 1.25, 0.24) - 0.035, a - 0.435), mx(rivet(b, z - 2.2, 0.24) - 0.035, a - 0.435)) * 0.95;
    }), m: IRON, stand: true, d: X + Y + (alongX ? v0 : -v0), box: B(v0 - 0.5, -0.5, 0, v0 + 0.5, 0.5, H1 + 0.02) });
  }
  A.add({ f: L((v, w, z) => { const h = mx(ab(((v / 0.3 + 40.5) % 1) - 0.5) * 0.3 - 0.075, ab(ab(w) - 0.17) - 0.07); return mx(ab(v) - 1.55, ab(w) - 0.42, z - 0.07, -mx(h, -z - 0.05)); }), m: (x, y, z) => (z < 0.03 ? COAL : IRON), box: B(-1.55, -0.45, 0, 1.55, 0.45, 0.08) });
}
void box; void capsule; void oct; void ASH;
