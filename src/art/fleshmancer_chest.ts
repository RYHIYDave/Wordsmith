// THE HALL IS HIS BODY: what breaks out of its floor in the Fleshmancer's last act (docs/audit/2026-12-23/flesh-fight/fight_drawn_2.png): a chest, seen from
// its open end. Down the middle his SPINE, vertebra by vertebra through the paving; at either side of it three RIBS, each pair leaning together over it (they
// are drawn as they stand and bend by godot/scripts/flesh_heart_fx.gd, their stones are here); and THE VESSELS: one great trunk beside the spine, a branch from
// it to every rib and past it, forking as vessels fork. They lie in the breaks they made: along the paving's own joints, half a tile apart.
// Baked by tools/flesh_heart_bake.ts. Places are in tiles from the hall's middle: `r` to the picture's right, `u` up it (away from the eye).
// Solids: x toward the eye, y to the right, z up, 39.19 to a tile.
import { hash } from './kit';
import { Solid7, along, ramp7, ring } from './anew_solid';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { FIRE7, at3, clamp, mixn } from './fleshmancer_anew';
import { DEEP, TUBE } from './fleshmancer_heart';

export const T3 = 39.19;
const Q2 = Math.SQRT1_2;
/** Where each rib stands: [r, u], by twos from the far end: neck, breast, and the open end toward the eye, whose tips stand apart. */
export const ROOTS: readonly (readonly [number, number])[] = [[-3.55, 3.5], [3.55, 3.5], [-4.35, 0.75], [4.35, 0.75], [-4.95, -2.35], [4.95, -2.35],
  // (two smaller pairs behind the far one; two pairs of stumps at the near end: they are only seen, they bite nobody and stop nobody)
  [-3.0, 4.85], [3.0, 4.85], [-2.4, 5.95], [2.4, 5.95], [-4.9, -3.75], [4.9, -3.75], [-4.5, -4.95], [4.5, -4.95]];
/** Its beat runs out by the way from the heart, as before: whole at this many tiles. */
export const OUT = 7.3;

export interface Path { p: [number, number][]; k: number[]; r0: number; r1: number; main: boolean; from: number }
/** The vessels, as places a third of a tile apart. */
export function paths(): Path[] {
  const out: Path[] = [];
  /** Along the joints (world ways x, y; half a tile a step) from `a` toward `b`: runs of one to three halves, turned by turns; then the corners worn round. */
  const lay = (a: readonly [number, number], via: readonly (readonly [number, number])[], r0: number, r1: number, seed: number, from: number, main = false): number => {
    // (r, u) to the floor's own x, y: right is (1, -1), up is (-1, -1)
    const W = ([r, u]: readonly [number, number]): [number, number] => [(r - u) * Q2, (-r - u) * Q2];
    let c = W(a).map((v) => Math.round(v * 2)) as [number, number];
    const P: [number, number][] = [W(a)]; let n = 0;
    for (const q of via) {
      const e = W(q).map((v) => Math.round(v * 2)) as [number, number];
      let way = Math.abs(e[0] - c[0]) > Math.abs(e[1] - c[1]) ? 0 : 1;
      while (c[0] !== e[0] || c[1] !== e[1]) {
        const left = e[way] - c[way], other = e[1 - way] - c[1 - way];
        if (!left) { way = 1 - way; continue; }
        const L = Math.min(Math.abs(left), 1 + Math.floor(hash(n++, seed, 3) * (Math.abs(other) > 0 ? 2.6 : 9)));
        for (let k = 0; k < L; k++) { c = [...c] as [number, number]; c[way] += Math.sign(left); P.push([c[0] / 2, c[1] / 2]); }
        way = 1 - way;
      }
    }
    // (worn round, twice; and a slow wander of its own, so that it lies in its joint as flesh lies)
    let S = P;
    for (let t = 0; t < 2; t++) { const N: [number, number][] = [S[0]]; for (let i = 0; i + 1 < S.length; i++) { const [x, y] = S[i], [X, Y] = S[i + 1]; if (i) N.push([x * 0.75 + X * 0.25, y * 0.75 + Y * 0.25]); if (i + 2 < S.length) N.push([x * 0.25 + X * 0.75, y * 0.25 + Y * 0.75]); } N.push(S[S.length - 1]); S = N; }
    const R: [number, number][] = [S[0]]; let left = 0.2;
    for (let i = 0; i + 1 < S.length; i++) { const L = Math.hypot(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1]); let d = left; while (d <= L) { R.push([S[i][0] + ((S[i + 1][0] - S[i][0]) * d) / L, S[i][1] + ((S[i + 1][1] - S[i][1]) * d) / L]); d += 0.2; } left = d - L; }
    let was = 0; const k = R.map(([x, y]) => (was = Math.max(was + 0.004, Math.hypot(x, y) / OUT)));
    out.push({ p: R, k, r0, r1, main, from });
    return out.length - 1;
  };
  const near = (i: number, k: number): [number, number] => { const P = out[i], j = Math.min(P.p.length - 1, Math.round(k * (P.p.length - 1))), [x, y] = P.p[j]; return [(x - y) * Q2, (-x - y) * Q2]; };
  // ONE TREE, not legs: no two leave the trunk at one height; each goes with the trunk a way, then off, and forks, and forks again
  const up = lay([0.1, 0], [[0.95, 1.9], [0.75, 4.0], [1.1, 6.0]], 8.0, 3.4, 1, -1, true), down = lay([0.1, 0], [[0.6, -1.6], [0.75, -3.5]], 9.0, 6.6, 2, -1, true);
  type Way = readonly (readonly [number, number])[];
  const tree = (i: number, k: number, via: Way, r0: number, r1: number, sd: number): number => lay(near(i, k), via, r0, r1, sd, i);
  // left: one great one, that serves the whole of that side above; a lesser one low
  const A = tree(up, 0.2, [[-1.5, 2.1], [-3.0, 1.7], [-4.6, 2.5], [-6.3, 2.3]], 7.4, 2.2, 3);
  const A1 = tree(A, 0.24, [[-2.3, 3.4], [-3.0, 4.4], [-5.2, 4.9]], 5.0, 1.8, 4), A2 = tree(A, 0.42, [[-3.8, 0.5], [-5.0, 0.6], [-6.4, -0.1]], 5.2, 1.8, 5);
  tree(A1, 0.42, [[-1.4, 4.7], [-1.7, 6.0]], 3.2, 1.2, 6); tree(A2, 0.36, [[-3.6, -0.9], [-4.6, -1.5]], 3.2, 1.2, 7);
  const F = tree(down, 0.62, [[-1.4, -2.9], [-3.1, -2.6], [-4.6, -3.4], [-5.8, -3.2]], 6.2, 2.0, 10), F1 = tree(F, 0.3, [[-1.9, -4.6], [-3.0, -5.1]], 4.4, 1.6, 11);
  tree(F, 0.62, [[-5.0, -4.9], [-5.6, -4.8]], 2.8, 1.1, 12);
  // right: two, one high, one at the heart itself, that goes low
  const B = tree(up, 0.55, [[1.7, 3.1], [2.6, 4.0], [4.2, 3.5], [5.7, 3.7]], 6.0, 2.0, 15), B1 = tree(B, 0.45, [[3.2, 5.0], [3.0, 6.1]], 3.6, 1.3, 16);
  tree(B1, 0.4, [[4.4, 5.6]], 2.5, 1.1, 17);
  const G = tree(down, 0.1, [[1.7, -0.7], [2.9, 0.2], [4.6, 0.3], [5.5, -0.3], [6.6, 0.1]], 7.0, 2.0, 19);
  const G1 = tree(G, 0.2, [[2.3, -2.0], [4.1, -2.2], [5.0, -3.1], [5.9, -2.9]], 5.4, 1.9, 20);
  const I = tree(down, 1, [[1.2, -4.5], [2.2, -5.0], [2.4, -5.7]], 5.6, 1.8, 24); tree(I, 0.45, [[3.9, -4.6], [4.2, -4.9]], 3.4, 1.2, 25);
  return out;
}
/** A place on the floor (its x, y from the middle), as the solids have it. */
export const at = (p: readonly [number, number], z = 0): V3 => [(p[0] + p[1]) * Q2 * T3, (p[0] - p[1]) * Q2 * T3, z];
/** (r, u) the same. */
export const ru = (r: number, u: number, z = 0): V3 => [-u * T3, r * T3, z];

const STONE = ramp7('#0d0a20', '#1a1634', '#2a2548', '#3d375e', '#544c76', '#6f658e', '#9488a8');
const HOLE = ramp7('#07040f', '#07040f', '#0a0616', '#0e081e', '#0e081e', '#0e081e', '#0e081e');
const IVORY = ramp7('#1e1636', '#3a2c48', '#645058', '#947c6c', '#c0a686', '#e0cba2', '#f6ebcc');
export const HOTFLESH = ramp7('#5a1450', '#8c2058', '#b83062', '#dc4a6e', '#f86c80', '#ff9c8c', '#ffd2a4');
export interface ChestStuffs { tube: number; deep: number; hole: number; stone: number; bone: number; sunk: number; fire: number; dried: number }
export const chestStuffs = (b: Solid7, hot: boolean): ChestStuffs => ({
  tube: b.stuff({ ramp: hot ? HOTFLESH : TUBE, gain: 1.5, lift: 0.0, edge: true, whole: 4, takes: 0 }), deep: b.stuff({ ramp: hot ? HOTFLESH : DEEP, gain: 1.5, lift: hot ? -0.08 : 0.03, edge: true, whole: 3, takes: 0 }),
  hole: b.stuff({ ramp: hot ? ramp7('#2a0a30', '#2a0a30', '#3a0e3a', '#4c1244', '#4c1244', '#4c1244', '#4c1244') : HOLE, takes: 0, gain: 0.5 }), stone: b.stuff({ ramp: STONE, gain: 1.5, lift: hot ? 0.04 : 0, edge: true, whole: 3, takes: 0 }),
  bone: b.stuff({ ramp: IVORY, gain: 1.5, lift: 0, edge: true, whole: 3, takes: 0 }), fire: b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.4, paint: (u, _v, tn) => Math.round(u) - tn }),
  // (the ribs where they lie in the floor: earth-brown, in the shade of the break: they are walked over, nothing on them may be mistaken)
  sunk: b.stuff({ ramp: ramp7('#18122e', '#2a2040', '#43344c', '#5f4b55', '#7c6660', '#988070', '#b49c84'), gain: 1.35, lift: -0.05, whole: 4, takes: 0 }),
  dried: b.stuff({ ramp: DEEP, gain: 1.2, lift: -0.04, whole: 2, takes: 0 }),
});
/** A SLAB of the paving on its edge, at `c`, leaning away the way `o`: a broken piece of it, thick, no two alike. */
export function slab(b: Solid7, m: number, nm: string, c: V3, o: V3, w: number, h: number, lean: number, sd: number): void {
  const s = cross([0, 0, 1], o), up = norm(at3([0, 0, 0], [0, 0, 1], Math.cos(lean), o, Math.sin(lean))), n = norm(cross(up, s)), P = (x: number, y: number, z: number): V3 => at3(at3(c, s, x * w, up, y * h), n, z);
  const top = [[-1, 0.62 + 0.35 * hash(sd, 1, 1)], [-0.35, 0.8 + 0.3 * hash(sd, 2, 1)], [0.4, 0.75 + 0.35 * hash(sd, 3, 1)], [0.94, 0.45 + 0.4 * hash(sd, 4, 1)]] as const;
  const face = (z: number): V3[] => [P(-0.95, -0.25, z), ...top.map(([x, y]) => P(x, y, z)), P(0.9, -0.25, z)];
  b.loft(nm, m, [face(-1.7), face(1.7)], { cap: [true, true], dk: () => 0.06 * (hash(sd, 9, 2) - 0.5) });
}
/** THE FLOOR with all that has broken out of it; `beat`: as the beat passes: vessels swollen and lit, the slabs thrown up. */
export function chestFloor(b: Solid7, beat: boolean, L = paths()): void {
  const m = chestStuffs(b, beat), g = beat ? 1.5 : 1;
  L.forEach((q, i) => {
    const n = q.p.length - 1, P = q.p.map((p) => at(p)), R = (j: number): number => mixn(q.r0, q.r1, (j / n) ** 0.8) * (1 + 0.13 * Math.sin(j * 0.9 + i) + 0.1 * (hash(j >> 1, i, 6) - 0.5));
    const side = (j: number): V3 => { const t = norm(sub(P[Math.min(n, j + 1)], P[Math.max(0, j - 1)])); return [-t[1], t[0], 0]; };
    // (the break it lies in: torn edges, wider where a stone has gone)
    b.loft(`gash${i}`, m.hole, P.map((p, j) => { const w = (R(j) * 1.25 + 2.6) * (1 + 0.5 * (hash(j, i, 1) - 0.35)) * (j === n ? 0.2 : 1), v = (R(j) * 1.25 + 2.6) * (1 + 0.5 * (hash(j, i, 2) - 0.35)) * (j === n ? 0.2 : 1); return [at3(p, side(j), -w, [0, 0, 1], 0.05), at3(p, side(j), v, [0, 0, 1], 0.05)]; }), { open: true });
    // THE VESSEL: thick, uneven, half sunk; the great ones carry a second, darker, wound along them
    const lift = (j: number): number => R(j) * g * 0.35;
    b.loft(`vs${i}`, i % 3 === 1 && !q.main ? m.deep : m.tube, along(P.map((p, j) => ({ p: at3(at3(p, side(j), 0.16 * R(j) * Math.sin(j * 0.7 + i)), [0, 0, 1], lift(j)), x: R(j) * g * 0.86, y: R(j) * g })), [0, 0, 1], 8, 22), { cap: [true, true], dk: (j, k) => (j % 5 === 0 ? -0.07 : 0.015) + (k % 3 === 0 ? -0.04 : 0.02) + 0.05 * (hash(j >> 1, k, i) - 0.5) });
    if (R(0) > 5) { const J = Math.floor(n * 0.8); b.loft(`vv${i}`, i % 3 === 1 && !q.main ? m.tube : m.deep, along(Array.from({ length: J }, (_, j) => { const a = j * 0.33 + i * 2, r = R(j) * g; return { p: at3(at3(P[j], side(j), Math.cos(a) * r * 0.95), [0, 0, 1], lift(j) + Math.sin(a) * r * 0.62), x: r * 0.36, y: r * 0.4 }; }), [0, 0, 1], 6), { cap: [true, true], dk: (j) => (j % 4 === 0 ? -0.06 : 0.02) }); }
    // (where it is lit: his fire through its skin in short dry cracks, never one line)
    if (beat) for (let j = 1; j + 1 < n; j++) if (hash(j, i, 12) > 0.55 && R(j) > 2.2) { const r = R(j) * g, a = (hash(j, i, 13) - 0.5) * 1.1, e = (jj: number, w: number): V3 => at3(at3(P[jj], side(jj), (a + w) * r * 0.8), [0, 0, 1], lift(jj) + r * 0.92 * Math.cos(a)); b.quad(`fr${i}`, m.fire, e(j, -0.12), e(j, 0.12), e(j + 1, 0.3 * (hash(j, i, 14) - 0.5) + 0.05), e(j + 1, 0.3 * (hash(j, i, 14) - 0.5) - 0.05), 0, -1, [5, 0, 4, 0]); }
    // THE STONES IT LIFTED, beside it: leaning back from the break
    for (let j = 2; j < n - 1; j++) if (hash(j, i, 7) < (q.main ? 0.3 : R(0) > 5 ? 0.33 : 0.22)) {
      const S = hash(j, i, 8) < 0.5 ? 1 : -1, o = mul(side(j), S), far = R(j) * (beat ? 1.75 : 1.3) + 3.5 + 3 * hash(j, i, 9), p = at3(P[j], o, far, [0, 0, 1], beat ? 3 + 4 * hash(j, i, 19) : 0);
      slab(b, m.stone, `sl${i}_${j}`, p, o, 4.5 + 6 * hash(j, i, 10), 4 + 6 * hash(j, i, 11), (beat ? 0.35 : 0.75) + 0.5 * hash(j, i, 15), j * 7 + i);
    }
    // (and what crumbled)
    for (let j = 1; j < n; j++) if (hash(j, i, 16) < 0.3) { const S = hash(j, i, 17) < 0.5 ? 1 : -1, s = 1 + 1.7 * hash(j, i, 18), p = at3(P[j], side(j), S * (R(j) * 1.4 + 3 + 9 * hash(j, i, 20)), [0, 0, 1], s * 0.6 + (beat ? 8 * hash(j, i, 21) : 0)); b.block(`cr${i}_${j}`, m.stone, p, [s * 1.2, s * 0.5, 0], [-s * 0.5, s, 0], [0, 0, s * 0.7]); }
  });
  spine(b, m);
}
/** THE SPINE: vertebrae through the paving, no two as high or as straight; at each rib's height the neck of that rib, going down into the floor. */
function spine(b: Solid7, m: ChestStuffs): void {
  const U = Array.from({ length: 20 }, (_, i) => 6.55 - i * 0.625);
  const mid = (u: number): number => -0.32 - 0.1 * Math.sin(u * 0.8);
  U.forEach((u, i) => {
    const h = 0.72 + 0.5 * hash(i, 1, 41), tw = 0.3 * (hash(i, 2, 41) - 0.5), c = ru(mid(u), u, 0), B = 1.3 * (1 - 0.34 * clamp((u - 0.5) / 6) - 0.12 * clamp((-u - 3) / 3)), f = norm([Math.cos(tw), Math.sin(tw), 0]), s: V3 = [-f[1], f[0], 0], P = (x: number, y: number, z: number): V3 => at3(at3(c, f, x * B, s, y * B), [0, 0, 1], z * h * B);
    // (the hole it came out of, with its stones)
    b.loft(`vh${i}`, m.hole, [ring(at3(c, [0, 0, 1], 0.12), [11.5 * B, 0, 0], [0, 23 * B, 0], 11, (_g, j) => 0.8 + 0.42 * hash(j, i, 42)), ring(at3(c, [0, 0, 1], 0.12), [0.1, 0, 0], [0, 0.1, 0], 11)], {});
    for (const S of [1, -1]) if (hash(i, S + 2, 43) < 0.72) slab(b, m.stone, `vs_${i}${S}`, at3(c, [0, S, 0], (21 + 5 * hash(i, S + 2, 44)) * B), [0.3 * (hash(i, S + 2, 45) - 0.5), S, 0], 6 + 4 * hash(i, S + 2, 46), 6 + 6 * hash(i, S + 2, 47), 0.7 + 0.45 * hash(i, S + 2, 48), i * 3 + S);
    // (its drum: waisted, its rims standing out)
    b.loft(`dr${i}`, m.bone, [[-6.4, 1.0], [-5, 1.08], [0, 0.86], [5, 1.08], [6.4, 1.0]].map(([x, k]) => ring(P(x, 0, 2.5), mul(s, 8.6 * k * B), [0, 0, 7.6 * k * h * B], 10)), { cap: [true, true], dk: (q, j) => (q === 1 || q === 2 ? -0.07 : 0.03) + (j % 3 === 0 ? -0.03 : 0.01) });
    // (its wings, broad and flat, one lower, a tip gone here and there)
    for (const S of [1, -1]) { const L = 17 * (hash(i, S + 3, 49) < 0.25 ? 0.66 : 1), e = 6 + 3 * hash(i, S + 3, 50); b.loft(`wg${i}${S}`, m.bone, [[4, 5.2, 6.5, 3.2], [10, 4.4, 8.5, 2.5], [L * 0.86, 3.6, e + 3, 2.4], [L, 2.2, e + 1.5, 1.2]].map(([y, x, z, t]) => ring(P(-1, S * y, z), mul(f, x * B), [0, 0, t * B], 7)), { cap: [true, true], dk: (_q, j) => (j % 2 ? 0.02 : -0.05) }); }
    // (its thorn: up out of the middle, leaning down the row, worn blunt or broken)
    const T = hash(i, 5, 51) < 0.2 ? 11 : 17; b.loft(`th${i}`, m.bone, [[-3, 7, 4.6, 2.6], [0, 7 + T * 0.45, 3.8, 2.0], [3.5, 7 + T * 0.85, 3.4, 1.9], [4.6, 7 + T, 2.2, 1.2]].map(([x, z, a, w]) => ring(P(x, 0, z), mul(f, a * B), mul(s, w * B), 6)), { cap: [true, true], dk: (_q, j) => (j % 2 ? -0.05 : 0.03) });
    b.loft(`dd${i}`, m.dried, along([{ p: P(5, -7, 6), x: 1.4, y: 1.2 }, { p: P(8, -9, 1.5), x: 1.6, y: 1.2 }], [0, 0, 1], 5), { cap: [true, true] });
  });
  // (the necks of the ribs: out of the spine to either side and down under the stones again, on their way to where they stand)
  ROOTS.forEach(([r, u], q) => {
    const S = Math.sign(r), i = U.reduce((p, v, k) => (Math.abs(v - u - 0.35) < Math.abs(U[p] - u - 0.35) ? k : p), 0), c = ru(mid(U[i]), U[i], 0), e = ru(r, u, 0), w = (q < 6 ? 8.4 : q < 8 ? 7 : q < 10 ? 5.6 : 7.4);
    const P = Array.from({ length: 15 }, (_, k) => { const v = k / 14, far = 0.08 + v * 0.86; return [mixn(c[0], e[0], far) - 9 * Math.sin(Math.PI * far), mixn(c[1], e[1], far), 6.5 * Math.sin(Math.PI * Math.min(1, v * 1.25)) + 1.2 * Math.sin(v * 9 + q) - (v > 0.8 ? 26 * (v - 0.8) : 0)] as V3; });
    b.loft(`ngash${q}`, m.hole, P.map((p, k) => { const x = w * (1.3 + 0.6 * hash(k, q, 80)), y = w * (1.3 + 0.6 * hash(k, q, 81)), t = k === 14 ? 0.3 : 1; return [[p[0] - x * t, p[1], 0.08], [p[0] + y * t, p[1], 0.08]] as V3[]; }), { open: true });
    b.loft(`nk${q}`, m.sunk, along(P.map((p, k) => ({ p, x: 2.6, y: w * (1 - 0.12 * Math.sin(k * 0.6)) * (k === 0 ? 0.7 : 1) })), [0, 0, 1], 8, 22), { cap: [true, false], dk: (k, j) => (j % 4 === 0 ? -0.12 : -0.04) + 0.05 * (hash(k, q, 82) - 0.5) });
    for (let k = 1; k < 14; k++) if (hash(k, q, 83) < 0.42) { const d = hash(k, q, 84) < 0.5 ? 1 : -1; slab(b, m.stone, `ns${q}_${k}`, [P[k][0] + d * (w + 5), P[k][1], 0], [d, 0.3 * (hash(k, q, 85) - 0.5), 0], 5 + 6 * hash(k, q, 86), 4 + 6 * hash(k, q, 87), 0.7 + 0.5 * hash(k, q, 88), k * 5 + q); }
  });
}
/** THE STONES A RIB BROKE, round its foot; `far`: those behind it, or those before it. `n`: which of three; `bare`: the rib has fallen, nothing grows up it. */
export function burst(b: Solid7, n: number, far: boolean, bare = false): void {
  const m = chestStuffs(b, false);
  if (far) b.loft('bh', m.hole, [ring([0, 0, 0.1], [21, 0, 0], [0, 15, 0], 11, (_g, j) => 0.62 + 0.62 * hash(j, n, 60)), ring([0, 0, 0.1], [0.1, 0, 0], [0, 0.1, 0], 11)], {});
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + 0.9 * hash(i, n, 61), o: V3 = [Math.cos(a), Math.sin(a), 0]; if (o[0] < 0 !== far) continue;
    const big = hash(i, n, 62), d = 13 + 17 * hash(i, n, 63);
    slab(b, m.stone, `b${i}`, [o[0] * d * 1.35, o[1] * d, 0], norm([o[0] + 0.9 * (hash(i, n, 72) - 0.5), o[1], 0]), 4 + 9 * big, (far ? 7 : 4) + (far ? 9 : 5) * hash(i, n, 64), 0.55 + 0.75 * hash(i, n, 65), i + n * 20);
    b.block(`c${i}`, m.stone, [o[0] * (d + 14), o[1] * (d + 9), 1.4], mul(o, 1.4 + 2 * big), [-o[1] * 2, o[0] * 2, 0], [0, 0, 1.6]);
  }
  // (dried flesh about its foot, on the near side: strings of it from bone to stone)
  if (!far && !bare) for (let i = 0; i < 4; i++) { const a = -1.15 + i * 0.7 + 0.55 * hash(i, n, 66), o: V3 = [Math.cos(a), Math.sin(a), 0], h = 8 + 17 * hash(i, n, 67) ** 1.5; b.loft(`fl${i}`, i % 2 ? m.dried : m.deep, along([{ p: at3([0, 0, h], o, 9), x: 1.3, y: 1 + 2.6 * hash(i, n, 69) }, { p: at3([0, 0, h * 0.5], o, 10.5), x: 1.2, y: 1 + 1.4 * hash(i, n, 70) }, { p: at3([0, 0, 1], o, 15 + 9 * hash(i, n, 68)), x: 1.0, y: 1.6 + 1.6 * hash(i, n, 71) }], [0, 0, 1], 5), { cap: [true, true] }); }
}
void add;
