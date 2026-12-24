// THE DROWNED EYE'S FIGHT, "HE EATS THE FLOOR": what its pictures are of (floor 10; godot/scripts/act1/eye_feast*.gd, behind EYE_FIGHT). He himself is
// eye_bog.ts's, in flat pieces; here are his poses, frame by frame, and all that belongs to him by the same hand: the stone he bites off and its broken
// edge, what he spits, the water he throws up, the swamp drunk dry with all of him lying in it.
// The space is eye_eats.ts's: X across, Y up from the stone, Z toward the camera, in lengths of which UNIT are a tile of the stone. The water lies at SEA.
// A picture's own place (0, 0, 0) is named in each group's head line; the game sets it down where it wants it.
import { add3, axes, h3, spline, vn, type V } from './eye_eats';
import { ARM_EYES, MORE } from './eye_feast_more';
import { arm, eye, head, Heap, SIZE, worm, type BogHead, type HeapView, type Stuff } from './eye_bog';

import { HULK } from './eye_hulks';
export const UNIT = 640 / 17, SEA = -24;
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sm = (a: number, b: number, v: number): number => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const at = (p: V, ...q: (V | number)[]): V => { let r = p; for (let i = 0; i < q.length; i += 2) r = add3(r, q[i] as V, q[i + 1] as number); return r; };
const TAU = Math.PI * 2;
/** `x`, `z` how far he leans to a side and toward us; `yaw` which way he looks. */
const lean = (x: number, z: number, yaw = 0): [V, V, V] => axes([x, 1, z], [Math.sin(yaw), 0, Math.cos(yaw)]);

/** One picture: what stands in it; the lamps under the water; where it is cut off below; in how many layers (0 before, 1 behind the plane z = `front`). */
export interface Shot { H: Heap; lamps: HeapView['lamps']; sea?: number | null; front?: number; /** a hole he comes up through: only in it is he seen under the stone's face */ hole?: { rx: number; rz: number } }
export interface Group { fps: number; n: number; shot: (i: number) => Shot; k?: number }

const lamp = (x: number, z: number, r = 150, k = 1): { p: V; r: number; k: number } => ({ p: [x, -70, z], r, k });
const him = (a: BogHead, lamps = [lamp(a.p[0], a.p[2] + 20)], more?: (H: Heap) => void): Shot => { const H = new Heap(); head(H, a); more?.(H); return { H, lamps }; };

// --- stone ---------------------------------------------------------------------------------------------------------------------------------------------
/** One of his hall's setts: corner to the camera, 33 dots across. */
const sett = (H: Heap, ax: [V, V, V], o: V, i: number, j: number, sd: number, up = 0, tilt = 0): void => {
  const S = 23.4, x = ((i - j) * S) * 0.7071, z = ((i + j) * S) * 0.7071, e = S * 0.7071 - 0.9, go = (a: number, y: number, b: number): V => at(o, ax[0], a, ax[1], y, ax[2], b), t1 = (h3(i, j, sd + 1) - 0.5) * tilt, t2 = (h3(i, j, sd + 2) - 0.5) * tilt, y = up + (h3(i, j, sd) - 0.5) * 2.4, c = (a: number, b: number): V => go(x + a, y + a * t1 + b * t2, z + b);
  const gone = h3(i, j, sd + 3) > 0.9, P: V[] = gone ? [c(0, -e), c(e, 0), c(0, e), c(-e * 0.4, e * 0.6), c(-e, 0)] : [c(0, -e), c(e, 0), c(0, e), c(-e, 0)];
  H.slab(P, ax[1], h3(Math.floor(i / 2), Math.floor(j / 2), sd + 4) > 0.93 ? 'moss' : 'stone', { high: 0.5, thick: 13, dk: h3(i, j, sd + 5) > 0.72 ? 0 : h3(i, j, sd + 5) < 0.3 ? -2 : -1 });
};
/** A piece of the floor, as big as he bit it: its setts on top, its broken courses under it. */
export function chunk(H: Heap, o: V, ax: [V, V, V], r: number, sd: number, o2: { loose?: number; deep?: number } = {}): void {
  const n = Math.ceil(r / 16) + 1, edge = (a: number): number => r * (0.8 + 0.26 * vn(Math.cos(a) * 2.2 + 5, Math.sin(a) * 2.2 + 5, sd));
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = (i - j) * 16.55, z = (i + j) * 16.55, d = Math.hypot(x, z); if (d > edge(Math.atan2(z, x))) continue; sett(H, ax, o, i, j, sd, (o2.loose ?? 0) * 26 * Math.max(0, h3(i, j, 60) - 0.55), 0.06 + (o2.loose ?? 0) * 0.7); }
  const go = (a: number, y: number, b: number): V => at(o, ax[0], a, ax[1], y, ax[2], b), deep = o2.deep ?? 46;
  // (the courses under: rough blocks, each ring of them smaller)
  for (let q = 0; q < 3; q++) { const m = 13 - q * 2, y0 = -9 - q * deep / 3.2, h = deep / 2.9; for (let e = 0; e < m; e++) { const a0 = (e + 0.4 * h3(e, q, sd)) / m * TAU, a1 = (e + 1 - 0.12 + 0.4 * h3(e + 1, q, sd) * (e + 1 < m ? 1 : 0)) / m * TAU, am = (a0 + a1) / 2, rr = (1 - q * 0.2) * (0.94 + 0.16 * h3(e, q, sd + 9)), R = (a: number): number => edge(a) * rr, lo = y0 - h * (0.8 + 0.5 * h3(e, q, sd + 8)), ou: V = at([0, 0, 0], ax[0], Math.cos(am), ax[2], Math.sin(am), ax[1], -0.35); H.slab([go(Math.cos(a0) * R(a0), y0, Math.sin(a0) * R(a0)), go(Math.cos(am) * R(am) * 1.03, y0 + 1, Math.sin(am) * R(am) * 1.03), go(Math.cos(a1) * R(a1), y0, Math.sin(a1) * R(a1)), go(Math.cos(a1) * R(a1) * 0.88, lo, Math.sin(a1) * R(a1) * 0.88), go(Math.cos(am) * R(am) * 0.84, lo - 6 * h3(e, q, 3), Math.sin(am) * R(am) * 0.84), go(Math.cos(a0) * R(a0) * 0.87, lo, Math.sin(a0) * R(a0) * 0.87)], ou, 'stone', { high: 3, thick: 12, dk: -q }); } }
}
/** One loose block, turning over. */
const block = (H: Heap, o: V, s: number, turn: number, sd: number, m: Stuff = 'stone'): void => { const ax = axes([Math.sin(turn), Math.cos(turn), 0.3 * Math.sin(turn * 0.7 + sd)], [Math.sin(sd), 0.2, Math.cos(sd)]), g = (a: number, b: number, c: number): V => at(o, ax[0], a * s, ax[1], b * s * 0.62, ax[2], c * s), q = (z: number): number => 0.75 + 0.4 * h3(z, sd, 5), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c], i) => [a * q(i), c * q(i + 4)]); H.slab(C.map(([a, c]) => g(a, 1, c)), ax[1], m, { high: 1, thick: 0 }); H.slab(C.map(([a, c]) => g(a, -1, c)), at([0, 0, 0], ax[1], -1), m, { high: 0, thick: 0, dk: -1 }); for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4], n = at([0, 0, 0], ax[0], a[0] + b[0], ax[2], a[1] + b[1]); H.slab([g(a[0], 1, a[1]), g(b[0], 1, b[1]), g(b[0] * 0.92, -1, b[1] * 0.92), g(a[0] * 0.92, -1, a[1] * 0.92)], n, m, { high: 1, thick: 0, dk: -1 }); } };

// --- where he bites ------------------------------------------------------------------------------------------------------------------------------------
/** THE FIVE PLACES he can take a piece from (tiles of the stone, how wide, how deep): the far side and the near corners; never beside an obelisk, and no
 *  three of them cut the stone in two. */
export const BITES = [{ u: 2.6, v: 1.5, ru: 3.5, rv: 3.3 }, { u: 8.5, v: 1.1, ru: 3.3, rv: 3.4 }, { u: 14.4, v: 1.5, ru: 3.5, rv: 3.3 }, { u: 2.2, v: 9.9, ru: 3.5, rv: 2.9 }, { u: 14.8, v: 9.9, ru: 3.5, rv: 2.9 }] as const;
/** How far (in half widths) a place is outside a bite: scalloped as his teeth went in. The game's own rule (eye_feast.gd `out_of`) and the water's shader say the same. */
export const TEETH = 11, IN = 0.13;
export function outOf(b: { u: number; v: number; ru: number; rv: number }, u: number, v: number): number { const x = (u - b.u) / b.ru, y = (v - b.v) / b.rv, a = Math.atan2(y, x), f = (a / TAU + 0.5) * TEETH; return Math.hypot(x, y) - 1 - IN * (Math.abs((f - Math.floor(f)) * 2 - 1) - 0.5); }
/** The broken edge of a bite: blocks of the courses under the paving, along all of it that is on the stone; and those broken loose. */
function rim(b: (typeof BITES)[number], sd: number, near: boolean): Heap {
  const H = new Heap(), O: V = [(b.u - 8.5) * UNIT, 0, (b.v - 5.5) * UNIT], n = 58;
  for (let i = 0; i < n; i++) {
    const a = (i + 0.3 * h3(i, 1, sd)) / n * TAU - Math.PI, f = (a / TAU + 0.5) * TEETH, r = 1 + IN * (Math.abs((f - Math.floor(f)) * 2 - 1) - 0.5), u = b.u + Math.cos(a) * b.ru * r, v = b.v + Math.sin(a) * b.rv * r;
    if (u < 0.15 || u > 16.85 || v < 0.15 || v > 10.85 || (Math.sin(a) > 0) !== near) continue;
    const c: V = [(u - 8.5) * UNIT - O[0], -4, (v - 5.5) * UNIT - O[2]], ou: V = [Math.cos(a), 0, Math.sin(a)], al: V = [-Math.sin(a), 0, Math.cos(a)], w = 11 + 8 * h3(i, 2, sd), l = 6 + 9 * h3(i, 3, sd), up = 3 * h3(i, 4, sd), tl = (h3(i, 5, sd) - 0.35) * 5;
    // (a paving stone broken across, tipped to the water; its thickness; a course under it on the far side, which looks at us)
    H.slab([at(c, al, -w, ou, 10, [0, 1, 0], 5), at(c, al, w * 0.9, ou, 11, [0, 1, 0], 5), at(c, al, w, ou, -l * 0.4, [0, 1, 0], up - tl), at(c, al, w * 0.25, ou, -l, [0, 1, 0], up - tl * 2), at(c, al, -w * 0.7, ou, -l * 0.6, [0, 1, 0], up - tl)], at([0, 1, 0], ou, -0.16 - 0.05 * tl), h3(i, 6, sd) > 0.84 ? 'moss' : 'stone', { high: 0.8, thick: 10, dk: h3(i, 7, sd) > 0.6 ? 1 : h3(i, 7, sd) < 0.25 ? -1 : 0 });
    if (!near) for (let q = 0; q < 2; q++) H.slab([at(c, al, -w * 1.05, ou, 5 - q * 3, [0, 1, 0], -5 - q * 11), at(c, al, w * 1.05, ou, 5 - q * 3, [0, 1, 0], -5 - q * 11), at(c, al, w, ou, 3 - q * 3, [0, 1, 0], -16 - q * 11), at(c, al, -w * 0.9, ou, 3 - q * 3, [0, 1, 0], -15 - q * 11)], at([0, 0.1, 0], ou, -1), 'stone', { high: 1.5, thick: 3, dk: -1 - q });
    if (h3(i, 8, sd) > 0.8) block(H, at(c, ou, -14 - 10 * h3(i, 9, sd), [0, 1, 0], -12), 5 + 5 * h3(i, 10, sd), h3(i, 11, sd) * 6, i);
  }
  return H;
}

// --- what he spits: his own timber and iron ---------------------------------------------------------------------------------------------------------------
export type Wreck = 'wagon' | 'ram' | 'mast';
export function wreck(H: Heap, kind: Wreck, o: V, ax: [V, V, V], k = 1): void {
  const g = (x: number, y: number, z: number): V => at(o, ax[0], x * k, ax[1], y * k, ax[2], z * k), dir = (x: number, y: number, z: number): V => at([0, 0, 0], ax[0], x, ax[1], y, ax[2], z);
  const beam = (a: V, b: V, r: number, m: Stuff, sd: number, sides = 5): void => H.shaft([0, 0.24, 0.5, 0.76, 1].map((t) => g(lerp(a[0], b[0], t), lerp(a[1], b[1], t) + (h3(t * 10, sd, 1) - 0.5) * r * 0.3, lerp(a[2], b[2], t))), [r * k, r * k * 0.94], m, { seed: sd, sides });
  const board = (x0: number, x1: number, y0: number, y1: number, z: number, n: V, sd: number, dk = 0): void => { const e = (q: number): number => (h3(q, sd, 2) - 0.5) * 9; H.slab([g(x0 + e(1), y0, z), g(x1 + e(2), y0 + 0.6, z), g(x1 + e(3), y1, z), g((x0 + x1) / 2, y1 + e(4) * 0.2, z), g(x0 + e(5), y1, z)], n, 'wood', { high: 1, thick: 3, dk }); };
  if (kind === 'wagon') {
    for (let i = 0; i < 6; i++) { const z = -26 + i * 9.4, a = (h3(i, 1, 5) - 0.5) * 12; H.slab([g(-54 + a, 0, z - 4.4), g(54 - a, 0, z - 4.4), g(52, 0.5, z + 4.2), g(-52, -0.4, z + 4.2)], dir(0, 1, 0), 'wood', { high: 0.6, thick: 4, dk: i % 3 === 1 ? -1 : 0 }); }
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) if (!(s < 0 && i === 2)) board(-52, s > 0 && i === 2 ? 14 : 52, 3 + i * 9.4, 10.6 + i * 9.4, s * 27, dir(0, 0, s), i + s * 7, i % 2 ? -1 : 0); for (const x of [-46, -14, 18, 47]) beam([x, -4, s * 29.5], [x + (h3(x, s, 3) - 0.5) * 5, 34, s * 29.5], 2.6, 'wood', x + s, 4); for (const y of [0, 1]) H.slab([g(s * 53, 3 + y * 11, -25), g(s * 53, 3 + y * 11, 25), g(s * 53, 12 + y * 11, 25), g(s * 53, 12 + y * 11, -25)], dir(s, 0, 0), 'wood', { high: 1, thick: 3, dk: y ? 0 : -1 }); }
    // (wheels: one is gone)
    for (const [x, s] of [[-31, 1], [31, -1], [-31, -1]] as const) { const R = 23, c = (a: number, r: number, z = 0): V => g(x + Math.cos(a) * r, -5 + Math.sin(a) * r, s * 36 + z); for (let e = 0; e < 10; e++) { const a0 = e * 0.628 + 0.03, a1 = a0 + 0.58; H.slab([c(a0, R - 5), c(a0, R), c(a1, R), c(a1, R - 5)], dir(0, 0, 1), 'wood', { high: 1, thick: 4, dk: e % 3 ? 0 : 1 }); H.slab([c(a0, R, -4), c(a0, R, 1), c(a1, R, 1), c(a1, R, -4)], dir(Math.cos(a0 + 0.3), Math.sin(a0 + 0.3), 0), 'iron', { high: 0.5, thick: 0, dk: 0 }); if (e % 2) beam([x + Math.cos(a0) * 4, -5 + Math.sin(a0) * 4, s * 36], [x + Math.cos(a0) * (R - 4), -5 + Math.sin(a0) * (R - 4), s * 36], 1.9, 'wood', e, 4); } beam([x, -5, s * 28], [x, -5, s * 40], 4, 'iron', 9, 5); }
    beam([54, 2, 10], [116, -9, 7], 3.2, 'wood', 4); beam([54, 2, -10], [98, -11, -9], 3.2, 'wood', 6);
    for (let i = 0; i < 4; i++) H.hang(g(-40 + i * 27, 28, 30), 22 + 18 * h3(i, 3, 8), 7, i + 40, 'weed', 0, dir(0, 0, 1));
  } else {
    const L = kind === 'ram' ? 92 : 132, r = kind === 'ram' ? 12.5 : 9;
    H.shaft(Array.from({ length: 12 }, (_, i) => g(lerp(-L, L * 0.92, i / 11), (vn(i * 0.8, 2, 3) - 0.5) * 3, (vn(i * 0.7, 5, 3) - 0.5) * 3)), [r * k, r * 1.05 * k, r * 0.92 * k, r * 0.86 * k], 'wood', { seed: kind === 'ram' ? 3 : 8, sides: 6 });
    const band = (x: number, w: number, m: Stuff): void => { for (let e = 0; e < 6; e++) { const a0 = e * 1.047, a1 = a0 + 1.047, p = (a: number, d: number): V => g(x + d, Math.cos(a) * (r + 2.2), Math.sin(a) * (r + 2.2)); H.slab([p(a0, -w), p(a1, -w), p(a1, w), p(a0, w)], dir(0, Math.cos(a0 + 0.52), Math.sin(a0 + 0.52)), m, { high: 0.6, thick: 2, dk: e % 2 }); } };
    if (kind === 'ram') { for (const x of [-68, -26, 20, 60]) band(x, 4, 'iron'); // (its head: a beast's, of iron, worn blunt)
      const c = (a: number, q: number, x: number): V => g(x, Math.cos(a) * q, Math.sin(a) * q); for (let e = 0; e < 6; e++) { const a0 = e * 1.047, a1 = a0 + 1.047, n = dir(0.3, Math.cos(a0 + 0.52), Math.sin(a0 + 0.52)); H.slab([c(a0, 14, 80), c(a1, 14, 80), c(a1, 17, 98), c(a0, 17, 98)], n, 'iron', { high: 1, thick: 3, dk: 1 }); H.slab([c(a0, 17, 98), c(a1, 17, 98), c(a1, 8, 118), c(a0, 8, 118)], n, 'iron', { high: 1.4, thick: 3, dk: e % 2 }); } H.slab([0, 1, 2, 3, 4, 5].map((e) => c(e * 1.047, 8, 118)), dir(1, 0, 0), 'iron', { high: 2, thick: 0, dk: 1 });
      for (const x of [-46, 38]) beam([x, 0, -32], [x + 2, 0, 32], 3.2, 'wood', x); }
    else { for (const x of [-80, 82]) band(x, 4.4, 'iron'); beam([50, 2, -66], [56, -1, 68], 5, 'wood', 21); // (what is left of its sail: three torn sheets fallen over the mast)
      for (let i = 0; i < 4; i++) { const z = -44 + i * 26, q = (e: number): number => (h3(i, e, 14) - 0.5) * 9; H.slab([g(51, 6, z - 15), g(55, 5, z + 16), g(36 + q(1), 4, z + 18), g(16 + q(3), -5 - 3 * i, z + 14), g(13 + q(4), -8 - 3 * i, z - 11), g(33, 3, z - 17)], dir(-0.35, 1, 0.1), 'pale', { high: 1.5, thick: 2, dk: -2 + (i & 1) }); } }
    for (let i = 0; i < 5; i++) H.hang(g(lerp(-L, L, (i + 0.6) / 5), -r * 0.6, r * 0.8), 16 + 20 * h3(i, 5, 2), 7, i + 70, 'weed', 0, dir(0, 0, 1));
  }
}

// --- the water he throws up: sheets of it, torn, with edges ---------------------------------------------------------------------------------------------
/** A crown of water round a place, `k` through its life (0 to 1): sheets of it go up and out, flat, torn at their edges like his own hide, each in one
 *  piece from the water to its broken top; then they let go of the water, split, arch over and fall. */
export function crown(H: Heap, rx: number, rz: number, up: number, k: number, sd: number, n = 26, m: Stuff = 'water', broad = 1): void {
  const z = Math.sqrt(rx / 100);
  for (let i = 0; i < n; i++) {
    const q = h3(i, 2, sd), a0 = (i + 0.8 * h3(i, 1, sd)) / n * TAU, vy = up * (2.5 + 3.4 * q * q), vo = 0.45 + 1.2 * h3(i, 4, sd), late = 0.1 * h3(i, 3, sd), g = up * 7.2, turn = (h3(i, 5, sd) - 0.5) * 0.7, L = 6, half = (9 + 15 * h3(i, 6, sd)) * z * broad;
    const pos = (t: number, b = 0): V => { const o = 1 + vo * t, w = a0 + b + turn * t; return [Math.cos(w) * rx * o, SEA + vy * t - g * t * t, Math.sin(w) * rz * o]; };
    // (its two edges from its top down; torn: each step in or out by itself)
    const row = (e: number): { l: V; r: V; m: V; t: number } => { const t = k - late - e * 0.05, u = e / L, w = half * (0.1 + 1.15 * u) * (1.1 - 0.5 * k), j = (y: number): number => 0.5 + 0.8 * h3(i * 17 + e, y, sd), m = pos(Math.max(0, t)), s: V = [-Math.sin(a0), 0.25 * (h3(i, 8, sd) - 0.5), Math.cos(a0) * 0.8]; const sw = norm3(s); return { l: at(m, sw, -w * j(1), [0, 1, 0], (h3(i + e, 9, sd) - 0.5) * 9 * z), r: at(m, sw, w * j(2), [0, 1, 0], (h3(i + e, 10, sd) - 0.5) * 9 * z), m, t }; };
    for (let e = 0; e < L; e++) {
      const A = row(e), B = row(e + 1); if (A.t < 0.01 || A.m[1] < SEA + 2) continue;
      // (it comes apart as it falls: whole pieces of it are gone)
      if (h3(i * 11 + e, 7, sd) < 1.15 * k - 0.42) continue;
      const low = (p: V): V => [p[0], Math.max(SEA, p[1]), p[2]], out: V = [Math.cos(a0) * 0.35 - 0.3, 0.5, 0.7], gap = k > 0.45 ? 0.16 : 0, pin = (p: V, c: V): V => at(p, [c[0] - p[0], c[1] - p[1], c[2] - p[2]], gap), c = low([(A.m[0] + B.m[0]) / 2, (A.m[1] + B.m[1]) / 2, (A.m[2] + B.m[2]) / 2]);
      const P = e === 0 ? [low(A.l), at(low(A.m), [0, 1, 0], -9 * z), low(A.r), low(B.r), low(B.l)] : [low(A.l), low(A.r), low(B.r), low(B.l)];
      H.slab(P.map((p) => pin(p, c)), out, m, { high: 2, thick: 1.5, mid: e, dk: (e === 0 ? 2 : 1) + (h3(i, e + 80, sd) < 0.35 ? -1 : 0) });
    }
  }
}
const norm3 = (v: V): V => { const d = Math.hypot(...v) || 1; return [v[0] / d, v[1] / d, v[2] / d]; };

// --- his poses ---------------------------------------------------------------------------------------------------------------------------------------------
const loopA = (i: number, n: number, p = 0): number => Math.sin((i / n) * TAU + p);
/** BEFORE THE FAR SIDE, his face to us. Its place: his middle at z = -330. */
const FRONT: V = [0, -128, 0], SHUT: V = [0, -140, -12];
const front = (i: number, n: number, o: number, q: Partial<BogHead> = {}): BogHead => ({ p: [2 * loopA(i, n), FRONT[1] + 5 * loopA(i, n, 1), 0], ax: lean(0.012 * loopA(i, n, 2), 0.06 + 0.014 * loopA(i, n)), open: [o, o - 4], face: 32, to: [0, -60, 420], ...q });
const shut = (i: number, n: number, q: Partial<BogHead> = {}): BogHead => ({ p: [0, SHUT[1] + 6 * loopA(i, n), SHUT[2]], ax: lean(0.02 + 0.02 * loopA(i, n, 1), 0.04), open: [5, 5], hill: 1, face: 40, to: [0, -60, 420], ...q });

/** A BITE, up through the stone: its place the hole's middle, the stone's face y = 0. `way`: the side he falls back to. */
const N_BITE = 33;
type Way = 'far' | 'left' | 'right';
const DOWN: Record<Way, [number, number]> = { far: [0.16, -0.5], left: [-0.62, 0.1], right: [0.62, 0.1] };
/** At a frame of it: how high, how open, how far he hangs over, how far he has gone back under. */
const biteOf = (j: number): { y: number; open: number; over: number; gone: number; bit: number } => { const Y = [-395, -292, -186, -88, -14, 34, 62, 70, 64, 56, 42, 16, -30, -96, -186, -290, -396], O = [30, 40, 45, 40, 27, 9, 7, 12, 15, 9, 13, 9, 7, 7, 6, 6, 6], V0 = [0, 0, 0, 0.04, 0.12, 0.3, 0.44, 0.55, 0.62, 0.7, 0.78, 0.9, 1.08, 1.3, 1.5, 1.66, 1.8]; const i = j / 2, L = (a: number[]): number => lerp(a[Math.floor(i)], a[Math.min(16, Math.ceil(i))], i % 1); return { y: L(Y), open: L(O), over: L(V0), gone: sm(11, 16, i), bit: i < 3 ? 0 : i < 6 ? 1 : 2 }; };
const bite = (w: Way) => (j: number): Shot => {
  const i = j / 2, b = biteOf(j), [dx, dz] = DOWN[w], H = new Heap(), a = lean(dx * b.over, dz * b.over * 0.8, 0.05), off = 34 * b.over, p: V = [Math.sign(dx) * off + dx * 90 * b.gone, b.y - 18, dz * 60 * b.over - 6], sh = i > 5 && i < 12 ? (j & 2 ? 3 : -3) : 0;
  head(H, { p: at(p, [1, 0, 0], sh), ax: a, open: [b.open, b.open * 0.94], hill: lerp(0.15, 0.5, sm(2, 6, i)), base: 0.62, face: 60, wide: 2, to: [-60, 0, 300], neck: p[1] > -330 ? [at(p, a[1], 40), at(p, a[1], -40, [0, -1, 0], 20), [p[0] * 0.5 - dx * 20, Math.min(-120, p[1] - 150), p[2] * 0.6], [-dx * 30, Math.min(-260, p[1] - 280), 0]] : undefined, neckR: [88, 80, 86, 100] });
  // (the stone in his teeth: whole as he comes up round it, then broken across)
  const cy = b.bit === 0 ? 4 + Math.max(0, i - 1) * 14 : 0, up = b.bit === 0 ? 0 : ((q: number[]) => lerp(q[Math.floor(i)], q[Math.min(16, Math.ceil(i))], i % 1))([0, 0, 0, 108, 162, 205, 214, 214, 210, 206, 200, 190, 180, 176, 170, 166, 160]);
  if (i < 13) { const c: V = b.bit === 0 ? [0, cy, 0] : at(p, a[1], up, a[2], 22), tilt = axes(at(a[1], a[2], 0.42 * sm(3, 6, i), a[0], 0.2 * sm(4, 8, i)), a[2]); if (i < 6) chunk(H, c, tilt, 104 - Math.max(0, i - 2) * 3, 3, { loose: 0.25 + 0.12 * i }); else { const s = 10 + 3 * (i - 6); chunk(H, at(c, a[0], -30 - s, a[1], -(i - 6) * 3), axes(at(tilt[1], a[0], 0.3), a[2]), 58, 5, { loose: 0.5, deep: 40 }); chunk(H, at(c, a[0], 34 + s * 0.6, a[1], 14 - (i - 6) * 4), axes(at(tilt[1], a[0], -0.45), a[2]), 48, 7, { loose: 0.7, deep: 34 }); } }
  // (blocks torn loose, and what falls out of his jaws)
  if (i > 0 && i < 13) for (let e = 0; e < 16; e++) { const t = (i - 1 - (e % 4) * 0.7) / 9; if (t < 0) continue; const s = h3(e, 1, 6) * TAU, r = 90 + 130 * t * (0.5 + h3(e, 2, 6)), y = 20 + 520 * t * (0.5 + 0.7 * h3(e, 3, 6)) - 640 * t * t; if (y > SEA) block(H, [Math.cos(s) * r, y, Math.sin(s) * r * 0.8], 6 + 9 * h3(e, 4, 6), t * 9 + e, e); }
  return { H, lamps: [lamp(10, 10, 170, 1.1)], hole: { rx: 128, rz: 118 } };
};
/** JAMMED: he came up round a beam and cannot shut. Its place as a bite's. Frames 0 to 2 he comes, 3 to 10 he strains, 11 to 13 it breaks. */
const jam = (i: number): Shot => {
  const H = new Heap(), come = [-250, -130, -92][i] ?? -104, n = 8, k = i - 3, w = i > 2 && i < 11 ? loopA(k, n) : 0, o = i < 3 ? [42, 44, 34][i] : i < 11 ? 37 + 2.4 * w : [30, 17, 7][i - 11], a = lean(i > 2 && i < 11 ? 0.03 * loopA(k, n, 1) : 0, 0.02);
  const p: V = [0, come + (i > 2 && i < 11 ? 5 * loopA(k, n, 2) : 0) - (i > 11 ? 26 * (i - 11) : 0), -26]; head(H, { p, ax: a, open: [o, o], hill: 0.12, base: 0.84, face: 44, wide: 3, to: [0, -80, 300] });
  if (i < 12) { const h = 292, r = Math.sin(o * Math.PI / 180) * h + 74; wreck(H, 'mast', at(p, a[1], h - 40, a[2], 34), axes([0.1, 1, 0.12 + 0.06 * w], [0, 0, 1]), r / 128); }
  else for (const s of [-1, 1]) { const L = 70; H.shaft(Array.from({ length: 5 }, (_, e) => at(p, a[1], 210 - (i - 11) * 40, [s, 0.5 * (i - 11), 0.5], 30 + e * L / 4)), [9, 8, 7], 'wood', { seed: 4 + s, sides: 5 }); }
  return { H, lamps: [lamp(0, 0, 190, 1.2)], hole: { rx: 142, rz: 128 } };
};
/** AT THE STONE'S END, his open mouth to it, for his arms to rake into. Its place: his middle, in the water beyond the end. */
const N_SIDE = 19, SIDE_UP = +(process.env.WS_UP ?? 30);
const side = (s: 1 | -1) => (i: number): Shot => {
  // 0-5 he comes up and splits, 6-13 he gapes, 14-18 he shuts on what is there
  const n = 8, k = i - 6, up = (i < 6 ? [-430, -300, -190, -140, -120, -124][i] : i < 14 ? -126 + 5 * loopA(k, n) : -126) + SIDE_UP, o = i < 6 ? [6, 8, 22, 44, 60, 58][i] : i < 14 ? 57 + 2 * loopA(k, n, 1) : [62, 34, 9, 6, 7][i - 14], fw = i < 14 ? 0.06 : [-0.02, 0.12, 0.2, 0.18, 0.15][i - 14];
  return him({ p: [i < 14 ? 0 : s * [-10, -8, 4, 2, 0][i - 14], up, 0], ax: lean(s * fw, 0.03, s * 1.02), open: [o, o], hill: i < 14 ? 0.06 : 0.2, face: 24, base: 0.96, wide: 1, to: [s * 300, 0, 90] }, [lamp(0, 0, 170), lamp(s * 90, 0, 120)]);
};
/** HE CLOSES OVER THE LAST ISLAND: its place the island's middle. Two layers: what of him is behind it, what is before it. */
const swallow = (i: number): Shot => {
  const Y = [-430, -330, -240, -178, -150, -146, -142, -140, -138, -134, -130, -128], O = [48, 52, 55, 56, 54, 52, 48, 42, 33, 22, 12, 4], H = new Heap();
  head(H, { p: [0, Y[i], -10], ax: lean(0, 0.02), open: [O[i], O[i]], hill: 0, face: 12, base: 1.16, wide: 2, to: [0, -100, 200] });
  return { H, lamps: [lamp(-150, 20, 130), lamp(150, 20, 130)], front: 6 };
};
/** HIS END: the eye is gone; the two halves slide apart and down like wax. Its place as FRONT's. */
const N_MELT = 16;
const N_LOOM = 20;
const melt = (i: number): Shot => {
  const k = i / (N_MELT - 1), s = him(front(0, 8, lerp(56, 84, sm(0.05, 0.8, k)), { p: [0, FRONT[1] - 95 * sm(0.55, 1, k), 0], lids: 1 - sm(0, 0.4, k) }), [lamp(0, 20, 150, 1 - k)]);
  // (what is high runs down, the more the longer; it widens as it comes to the water)
  const g = sm(0.08, 1, k), run = (p: V): V => { const h = Math.max(0, p[1] - SEA), w = vn(p[0] * 0.022, p[2] * 0.03, 4), d = cl(g * (0.12 + 1.0 * w) + sm(0.72, 0.97, k)), y = SEA + h * (1 - d) * (1 - 0.35 * g), out = 1 + 0.2 * g * (1 - h / 460); return [p[0] * out, p[1] < SEA ? p[1] : y, p[2] * (1 + 0.1 * g)]; };
  for (const t of s.H.tris) { t.a = run(t.a); t.b = run(t.b); t.c = run(t.c); if (t.m !== 'slime' && t.m !== 'eye' && h3(t.id, 3, 9) < g * 0.55) t.m = h3(t.id, 4, 9) > 0.6 ? 'weed' : 'slime'; }
  // (and it hangs off him in ropes, wherever he still stands out of the water)
  const T = s.H.tris.filter((t) => t.a[1] > SEA + 26 && t.n[2] > 0.2);
  for (let e = 0; e < 44 * sm(0, 0.3, k) && T.length; e++) { const p = T[Math.floor(h3(e, 1, 30) * T.length)].a; s.H.hang(at(p, [0, 0, 1], 5), Math.min(p[1] - SEA, (24 + 70 * h3(e, 2, 30)) * (0.5 + g)), 7 + 9 * h3(e, 4, 30), e + 500, e % 4 ? 'slime' : 'flesh', h3(e, 5, 30) > 0.7 ? 1 : 0); }
  s.H.flat();
  return s;
};

/** ALL OF HIM, once: the swamp without its water. One picture; its place the stone's middle. He lies wound round the pillars it stands on. */
export const MUD = { deep: -168, w: 1960, h: 1180 };
const lies = (): Shot => {
  const H = new Heap(), D = MUD.deep;
  // (the bed: pale wet silt in broad low banks, all one way, and a few long mirrors of water left standing between them)
  const bank = (x: number, z: number): number => 26 * vn(x * 0.0024 + 3, z * 0.0062, 5) + 9 * vn(x * 0.008, z * 0.02, 6);
  for (let i = 0; i < 30; i++) for (let j = 0; j < 44; j++) { const r = (z: number): number => h3(i, j, z), x = -1060 + i * 73 + (j & 1 ? 36 : 0) + 24 * (r(1) - 0.5), z = -1640 + j * 60 + 20 * (r(2) - 0.5), P = [[-1, -0.5], [-0.2, -1], [0.9, -0.7], [1.05, 0.4], [0.3, 1], [-0.8, 0.7]].map(([a, b], e): V => { const X = x + a * 62 * (0.9 + 0.3 * r(e + 5)), Z = z + b * 50 * (0.9 + 0.3 * r(e + 20)); return [X, D - 34 + bank(X, Z), Z]; }); H.slab(P, [0.9 * (bank(x - 30, z) - bank(x + 30, z)) / 30, 1, 0.9 * (bank(x, z - 30) - bank(x, z + 30)) / 30], 'silt', { high: 1.2, thick: 5, dk: 0 }); }
  for (const [x, z, l, w, a] of [[-640, -900, 250, 40, 0.05], [560, -1010, 300, 46, -0.04], [-150, -760, 170, 30, 0.02], [800, -520, 190, 44, 0.06], [-900, -160, 160, 52, -0.05], [330, 210, 170, 40, 0.03], [-470, 640, 260, 60, -0.03], [900, 560, 200, 52, 0.05], [-80, 330, 150, 34, 0]] as const) {
    const y = D + 1, g = (u: number, v: number, k = 1): V => [x + Math.cos(a) * u * l * k, y, z + Math.sin(a) * u * l + v * w * k], O = Array.from({ length: 14 }, (_, e): V => { const q = e / 14 * TAU, f = 0.86 + 0.26 * h3(e, Math.round(x), 77); return g(Math.cos(q) * f, Math.sin(q) * f); });
    for (const [k, m, d] of [[1.09, 'silt', -2], [1, 'pool', -1]] as const) { const id0 = H.tris.length; H.slab(O.map((p): V => [x + (p[0] - x) * k, y + (m === 'pool' ? 1 : 0), z + (p[2] - z) * k]), [0, 1, 0], m, { high: 0, thick: 0, dk: d }); void id0; }
    for (const [u0, u1, v] of [[-0.5, 0.1, -0.3], [-0.1, 0.55, 0.12], [-0.62, -0.2, 0.36]] as const) H.slab([g(u0, v - 0.04), g(u1, v - 0.05), g(u1, v + 0.04), g(u0, v + 0.05)].map((p): V => [p[0], y + 2, p[2]]), [0, 1, 0], 'pool', { high: 0, thick: 0, dk: 3 });
  }
  // (the pillars under the stone: drums of the hall's own stone)
  for (const [x, z] of [[-262, 150], [-96, 176], [92, 176], [264, 150], [-292, -90], [292, -90]] as const) for (let c = 0; c < 7; c++) { const n = 8, y0 = D - 20 + c * 24, r = 33 - (c === 6 ? -6 : c * 0.6); for (let e = 0; e < n; e++) { const a0 = (e + 0.13 * c) / n * TAU, a1 = a0 + TAU / n - 0.05, am = (a0 + a1) / 2, p = (a: number, y: number): V => [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; if (Math.sin(am) > -0.5) H.slab([p(a0, y0 + 22), p(am, y0 + 23), p(a1, y0 + 22), p(a1, y0), p(a0, y0 + 1)], [Math.cos(am), 0, Math.sin(am)], h3(e, c, x) > 0.84 ? 'moss' : 'stone', { high: 1.5, thick: 4, dk: h3(e, c, z) > 0.6 ? 0 : -1 }); } }
  // HE: his body goes out behind the stone, round it, under his own neck, and out of the picture
  const coil: V[] = [[250, D + 40, -640], [400, D + 74, -520], [600, D + 62, -300], [660, D + 60, 20], [520, D + 58, 330], [120, D + 56, 432], [-340, D + 58, 400], [-620, D + 60, 180], [-690, D + 62, -130], [-600, D + 66, -420], [-880, D + 66, -620], [-1300, D + 60, -640]];
  worm(H, coil, [118, 112, 104, 100, 98, 96, 92, 88, 84, 78, 70, 62], 41, { size: 40, weed: 0.05 });
  worm(H, [[1300, D + 40, -260], [1000, D + 44, -120], [860, D + 44, 180], [700, D + 40, 470], [300, D + 36, 640], [-300, D + 30, 660], [-900, D + 30, 560], [-1300, D + 30, 420]], [62, 70, 74, 74, 72, 66, 60, 50], 47, { size: 34, weed: 0.05 });
  // (eyes, opening along him by the dozen)
  const eyes = (pts: V[], r: number[], n: number, sd: number): void => { const P = spline(pts, 160); for (let e = 0; e < n; e++) { const u = (e + 0.8 * h3(e, 1, sd)) / n, k = Math.min(158, Math.floor(u * 160)), c = P[k], R = lerp(r[0], r[1], u) * 0.97, a = 0.28 + 0.62 * h3(e, 2, sd), w: V = [P[k + 1][0] - c[0], 0, P[k + 1][2] - c[2]], l = Math.hypot(w[0], w[2]) || 1, s = w[0] > 0 ? 1 : -1, ou: V = [-w[2] / l * s, 0, w[0] / l * s], n1: V = at([0, Math.sin(a * 1.57), 0], ou, Math.cos(a * 1.57)), z = 11 + 13 * h3(e, 3, sd) ** 2; smallEye(H, at(c, n1, R + 19), n1, z * 1.25, 0.5 + 0.4 * h3(e, 4, sd), e + sd); } };
  eyes(coil, [112, 74], 34, 11);
  // (and his arms, every one of them bare: flung out over the silt)
  const lies2 = (P: [number, number, number?][], r0: number, sd: number): void => arm(H, P.map(([x, z, y]): V => [x, D + (y ?? 26), z]), [r0, r0 * 0.94, r0 * 0.8, r0 * 0.62, r0 * 0.4, r0 * 0.16], sd, [0, -1, 0], { weed: 0.1 });
  lies2([[-180, -560, 60], [-420, -700], [-640, -640], [-800, -760], [-960, -700], [-1010, -600]], 52, 3);
  lies2([[260, -600, 60], [480, -800], [720, -760], [860, -900], [1000, -860], [980, -760]], 50, 5);
  lies2([[-120, -480, 50], [-330, -430], [-440, -300], [-360, -190], [-420, -90], [-500, -120]], 40, 7);
  lies2([[150, -470, 50], [330, -400], [430, -250], [370, -120], [420, -10], [500, -30]], 40, 9);
  // (his head, high over the far side, wide open, drinking)
  head(H, { p: [0, D + 96, -480], ax: lean(0, 0.16), open: [58, 56], face: 26, base: 0.9, wide: 4, to: [0, 0, 200], neck: [[0, D + 60, -500], [90, D + 50, -545], [230, D + 40, -620]], neckR: [90, 104, 112], neckM: 'peat' });
  return { H, lamps: [], sea: null };
};
/** One of the small eyes along him: a ball in two lids, cut out of the hide. */
function smallEye(H: Heap, p: V, look: V, r: number, op: number, sd: number): void {
  const w = look, l = Math.hypot(w[2], w[0]) || 1, x: V = [w[2] / l, 0, -w[0] / l], y: V = [w[1] * x[2], w[2] * x[0] - w[0] * x[2], -w[1] * x[0]], Y: V = y[1] < 0 ? [-y[0], -y[1], -y[2]] : y, E = H.eyes.length;
  H.eyes.push({ p: at(p, w, 2), side: x, up: Y, look: w, r: r * 1.1, ir: r * 0.62, slit: r * 0.13 }); H.quad(at(p, x, -r, Y, -r * 0.6), at(p, x, r, Y, -r * 0.6), at(p, x, r, Y, r * 0.6), at(p, x, -r, Y, r * 0.6), 'eye', 0, w, undefined, E);
  for (const s of [1, -1]) H.slab([at(p, x, -r * 1.5, w, 2), at(p, x, -r * 0.5, Y, s * r * op * 0.62, w, 5), at(p, x, r * 0.5, Y, s * r * op * 0.62, w, 5), at(p, x, r * 1.5, w, 2), at(p, x, r * 0.7, Y, s * r * 1.35, w, 1), at(p, x, -r * 0.8, Y, s * r * 1.35, w, 1)], at(w, Y, s * 0.5), h3(sd, s + 2, 3) > 0.5 ? 'bark' : 'peat', { high: 2, thick: 4, dk: s > 0 ? 1 : 0 });
}

// --- THE EYE ON HIS TONGUE -----------------------------------------------------------------------------------------------------------------------------------
/** Its pictures: turned to seven sides, in three heights; then shut by steps; then its pupil a thread; then lying on its side in the stone. Its place: its middle. */
export const LOOKS = { yaw: [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9], pitch: [0.12, -0.28, -0.75], lids: [0.7, 0.4, 0.08], slits: [2.6, 1.1] };
const eyes = (): { look: V; lids: number; slit: number; roll?: number }[] => {
  const L = (y: number, p: number): V => [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)], out: { look: V; lids: number; slit: number; roll?: number }[] = [];
  for (const p of LOOKS.pitch) for (const y of LOOKS.yaw) out.push({ look: L(y, p), lids: 1, slit: 5 });
  for (const l of LOOKS.lids) out.push({ look: L(0, -0.28), lids: l, slit: 5 });
  for (const s of LOOKS.slits) for (const y of LOOKS.yaw) out.push({ look: L(y, -0.42), lids: 1.12, slit: s });
  for (const r of [-0.5, 0.5]) for (const l of [1.15, 0.5]) out.push({ look: L(r * 0.7, 0.2), lids: l, slit: 9, roll: r });
  return out;
};
export const EYES = eyes();

/** ALL HIS PICTURES. */
export const GROUPS: Record<string, Group> = {
  // under the water to up, shut (played back: he goes down)
  rise: { fps: 14, n: 8, shot: (i) => { const y = [-440, -350, -262, -186, -122, -76, -30, 8][i]; return him(shut(0, 8, { p: [0, SHUT[1] + y, SHUT[2]], ax: lean(0.02, 0.04 + 0.05 * Math.sin(i * 0.5)), lids: i < 5 ? 0.3 : 1 })); } },
  shut: { fps: 8, n: 8, shot: (i) => him(shut(i, 8, { lids: i === 5 ? 0.25 : 1 })) },
  // he chews: the halves grind over each other
  chew: { fps: 10, n: 8, shot: (i) => him(shut(i, 8, { open: [6 + 5 * Math.max(0, loopA(i, 8)), 6 + 5 * Math.max(0, loopA(i, 8, 2))], ax: lean(0.05 * loopA(i, 8, 0.6), 0.05), lids: 0.6 })) },
  // he splits: a tear, then all at once, past his measure and back
  split: { fps: 15, n: 8, shot: (i) => { const o = [7, 10, 19, 34, 52, 67, 66, 62][i]; return him({ ...front(0, 8, o), hill: 1 - sm(4, 34, o), face: lerp(40, 32, i / 7), p: [0, lerp(SHUT[1], FRONT[1], i / 7), lerp(SHUT[2], 0, i / 7)] }); } },
  // (his entrance, boss_cines/eye_anew.gd) what one took for the far bank rises, slowly: a low hump of it, higher, and near its height it tears open; its
  // last is `gape`'s first
  looms: { fps: 10, n: N_LOOM, shot: (i) => { const k = i / (N_LOOM - 1), o = lerp(5, 58, sm(0.52, 1, k) ** 1.4), y = lerp(-236, 0, 1 - (1 - k) ** 1.35), q = sm(0.52, 1, k), w = Math.sin(i * 0.8) * (1 - k);
    return him({ ...front(0, 8, o), hill: 1 - sm(4, 34, o), face: lerp(40, 32, q), p: [2 * w, lerp(SHUT[1], FRONT[1], q) + 5 * Math.sin(1) * q + y, lerp(SHUT[2], 0, q)], ax: lean(0.03 * w + 0.012 * Math.sin(2) * q, 0.06), lids: k < 0.6 ? 0.15 : 1 }); } },
  gape: { fps: 8, n: 8, shot: (i) => him(front(i, 8, 58 + 1.6 * loopA(i, 8, 0.7), { lids: i === 3 ? 0.2 : 1 })) },
  // he throws up what he does not like: drawn back and up, then thrown forward, both halves flat
  spit: { fps: 14, n: 11, shot: (i) => { const g = [0.2, 0.6, 0.95, 1, 0.4, 0, 0, 0, 0, 0, 0][i], o = [0, 0, 0, 0, 0.6, 1, 1, 0.8, 0.5, 0.25, 0][i]; return him(front(0, 8, 60 - 26 * g + 12 * o, { hill: 0.1 * g, ax: lean(0, 0.06 - 0.16 * g + 0.34 * o), p: [0, FRONT[1] + 26 * g - 34 * o, -20 * g + 26 * o] })); } },
  bite_far: { fps: 28, n: N_BITE, shot: bite('far') },
  bite_left: { fps: 28, n: N_BITE, shot: bite('left') },
  bite_right: { fps: 28, n: N_BITE, shot: bite('right') },
  jam: { fps: 12, n: 14, shot: jam },
  left: { fps: 12, n: N_SIDE, shot: side(1) },
  right: { fps: 12, n: N_SIDE, shot: side(-1) },
  swallow: { fps: 10, n: 12, shot: swallow },
  melt: { fps: 8, n: N_MELT, shot: melt },
  eye: { fps: 0, n: EYES.length, shot: (i) => { const H = new Heap(), e = EYES[i]; eye(H, [0, 0, 0], e.look, { lids: e.lids, slit: e.slit, roll: e.roll }); return { H, lamps: [], sea: null }; } },
  // its place: the middle of its own bite
  rim: { fps: 0, n: BITES.length * 2, shot: (i) => ({ H: rim(BITES[i >> 1], 7 + (i >> 1), (i & 1) === 1), lamps: [], sea: SEA + 1 }) },
  // the wrecks: as they lie (one to a kind), then turning as they fly (six to a kind)
  wreck: { fps: 12, n: 21, shot: (i) => { const H = new Heap(), kind = (['wagon', 'ram', 'mast'] as const)[i % 3], f = Math.floor(i / 3); if (f === 0) wreck(H, kind, [0, kind === 'wagon' ? 27 : kind === 'ram' ? 13 : 10, 0], axes([kind === 'wagon' ? 0.1 : 0.02, 1, kind === 'wagon' ? 0.12 : 0], [kind === 'ram' ? 0.24 : -0.2, 0, 1])); else { const a = (f - 1) / 6 * TAU; wreck(H, kind, [0, 0, 0], axes([Math.sin(a), Math.cos(a), 0.35], [0.3, 0.3, 1])); } return { H, lamps: [], sea: f ? null : 0 }; } },
  // what is left of a wreck: planks, a wheel's half, lying
  bits: { fps: 0, n: 6, shot: (i) => { const H = new Heap(); if (i < 3) for (let e = 0; e < 7; e++) { const a = h3(e, i, 1) * 3.1, x = (h3(e, i, 2) - 0.5) * 120, z = (h3(e, i, 3) - 0.5) * 80; H.shaft([0, 1, 2].map((q) => [x + Math.cos(a) * q * 15, 4 + q * 2 * h3(e, i, 4), z + Math.sin(a) * q * 15] as V), [5, 3], 'wood', { seed: e + i * 9, sides: 4 }); } else for (let e = 0; e < 6; e++) block(H, [(h3(e, i, 5) - 0.5) * 110, 5, (h3(e, i, 6) - 0.5) * 70], 5 + 8 * h3(e, i, 7), h3(e, i, 8), e + i); return { H, lamps: [], sea: 0 }; } },
  // a block turning over (8), a shard of water (4), a scrap of hide (4), a scrap of raw flesh (4), a shard of his eye (4)
  fly: { fps: 0, n: 24, shot: (i) => { const H = new Heap(); if (i < 8) block(H, [0, 0, 0], 11, i / 8 * TAU, 3); else if (i < 12) { const s = 9; H.slab([[-s, 0, 0], [0, -s * 1.2, 0], [s * 0.8, 1, 0], [s * 0.2, s * 2, 0]].map((p) => { const a = i * 1.3; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), 0] as V; }), [0.2, 0.4, 0.8], 'water', { high: 2, thick: 3, dk: 1 }); } else block(H, [0, 0, 0], 12, i * 1.9, i, i < 16 ? 'bark' : i < 20 ? 'flesh' : 'gold'); return { H, lamps: [], sea: null }; } },
  // the piece of floor, for his stomach: as it floats there
  piece: { fps: 0, n: 5, shot: (i) => { const H = new Heap(); chunk(H, [0, 0, 0], axes([0.05 * (i % 3 - 1), 1, 0.06], [0, 0, 1]), 92 - (i > 2 ? 8 : 0), 20 + i, { loose: 0.2, deep: 26 }); return { H, lamps: [], sea: -30 }; } },
  splash: { fps: 18, n: 12, shot: (i) => { const H = new Heap(); crown(H, 112, 88, 118, (i + 0.8) / 12, 4, 34); return { H, lamps: [lamp(0, 0, 150, 1.2)] }; } },
  spray: { fps: 15, n: 8, shot: (i) => { const H = new Heap(); crown(H, 38, 28, 60, (i + 0.8) / 9, 9, 13); return { H, lamps: [lamp(0, 0, 70, 1)] }; } },
  bed: { fps: 0, n: 1, shot: lies },
  // (the fen's water anew, godot/scripts/act1/fen_water.gd)
  hulk: { fps: 0, n: 8, shot: (i) => HULK.shot(i) },
  ...MORE,
};

/** HIS ARM AND HIS TONGUE, laid out straight, for the shader that bends them: how thick along them, in lengths, and how long they were painted. */
export const LIMB = { arm: { r: [46, 42, 38, 33, 27, 20, 12, 4], len: 700 }, tongue: { r: [42, 34, 28, 25, 23, 22], len: 420 } } as const;
export function limb(k: keyof typeof LIMB): Heap { const H = new Heap(), q = LIMB[k]; arm(H, Array.from({ length: 9 }, (_, i) => [0, 0, (i / 8) * q.len] as V), [...q.r], k === 'arm' ? 2 : 5, [0, -1, 0], { flesh: k === 'tongue', weed: 0 });
  // (roots that hang from his arm, bark and weed, along both lower sides: long ones near the water, short toward the tip)
  if (k === 'arm') for (let i = 0; i < 46; i++) {
    const u = 0.05 + 0.8 * (i + 0.7 * h3(i, 1, 61)) / 46, f = u * (q.r.length - 1), e = Math.floor(f), r = lerp(q.r[e], q.r[e + 1], f - e), s = i & 1 ? 1 : -1, a = s * (0.75 + 0.6 * h3(i, 2, 61)), c: V = [Math.sin(a) * r * 1.02, -Math.cos(a) * r * 1.02, u * q.len], L = r * (0.7 + 0.95 * h3(i, 3, 61)), sw = (h3(i, 4, 61) - 0.3) * 0.8;
    if (i % 5 === 2) { H.hang(c, L, 7, i + 300, 'weed', 0, [s, 0, 0]); continue; }
    H.shaft(Array.from({ length: 5 }, (_, j): V => { const t = j / 4; return [c[0] + s * L * (0.24 * t - 0.2 * t * t) + 3 * Math.sin(i + 4 * t), c[1] - L * t, c[2] + L * sw * t * t]; }), [3.6, 2.8, 2, 0.9], h3(i, 5, 61) > 0.5 ? 'bark' : 'peat', { sides: 4, seed: i + 7, dk: 1 });
  }
  // (his eyes, opening along the back of it)
  H.last = H.n;
  if (k === 'arm') for (const [u, a, z] of ARM_EYES) { const f = u * (q.r.length - 1), e = Math.floor(f), r = lerp(q.r[e], q.r[e + 1], f - e), n: V = [Math.sin(a), Math.cos(a), 0], s: V = [Math.cos(a), -Math.sin(a), 0], c: V = [n[0] * r * 1.16, n[1] * r * 1.16, u * q.len], w: V = [0, 0, 1], g = (x: number, y: number, up = 0): V => at(c, w, x * z, s, y * z, n, up);
    H.slab([g(-1.5, 0), g(-0.6, -0.95), g(0.6, -0.95), g(1.5, 0), g(0.6, 0.95), g(-0.6, 0.95)], n, 'peat', { high: 1, thick: 5, dk: -2 }); H.slab([g(-1.0, 0, 3), g(-0.4, -0.62, 3), g(0.4, -0.62, 3), g(1.0, 0, 3), g(0.4, 0.62, 3), g(-0.4, 0.62, 3)], n, 'gold', { high: 1.5, thick: 0, dk: 0 }); H.slab([g(-0.15, -0.6, 5), g(0.15, -0.6, 5), g(0.15, 0.6, 5), g(-0.15, 0.6, 5)], n, 'peat', { high: 0.3, thick: 0, dk: -4 });
    for (const d of [-1, 1]) H.slab([g(-1.6, d * 0.1, 3), g(-0.5, d * 0.62, 6), g(0.5, d * 0.62, 6), g(1.6, d * 0.1, 3), g(0.6, d * 1.3, 1), g(-0.7, d * 1.3, 1)], at(n, s, d * 0.4), 'bark', { high: 2, thick: 3, dk: 1 }); }
  return H; }
void SIZE;
