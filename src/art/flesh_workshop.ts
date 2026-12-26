// THE FLESHMANCER'S WORKSHOP (his new fight's hall: godot/scripts/flesh_workshop.gd, behind FLESH_FIGHT, off; baked by tools/flesh_fight_hall.ts):
// what stands along the walls of the man who sews bodies. His unfinished giants, sitting against the wall, no heads on them, each waiting for its next part;
// a skin on its frame; spools of sinew; his needles; hooks on a rail; the table where he chalks a body out. Dry, grey, nothing bloody (his old word: "Nothing gory").
// Lengths are his (art/skeleton.ts): x the way a thing faces, away from its wall; y to its left; z up; one a picture dot.
import { hash } from './kit';
import { Solid7, along, ramp7, ring } from './anew_solid';
import { cross, lerp3, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { at3, boneOf } from './fleshmancer_anew';
import { cuffOf, greatHand, greyed, limb, sewn, stitch, through, wrap } from './fleshmancer_fight';
import { asFlesh } from './fleshmancer_hand';
import { fleshOf } from './fleshmancer_flesh';
import type { PropStuffs } from './fleshmancer_fight';

const UP: V3 = [0, 0, 1];
export interface Wares { wood: number; rope: number; hide: number; cloth: number; chalk: number; tallow: number; flame: number; steel: number }
export function wares(b: Solid7): Wares {
  return {
    wood: b.stuff({ ramp: ramp7('#100c1e', '#1f1728', '#352834', '#50403e', '#6c584a', '#87705a', '#a48c70'), gain: 1.4, edge: true, whole: 4 }),
    rope: b.stuff({ ramp: ramp7('#161024', '#2a2034', '#453744', '#665450', '#87725f', '#a6907a', '#c2ae92'), gain: 1.4, lift: 0.02, whole: 2 }),
    hide: b.stuff({ ramp: ramp7('#161026', '#2a2038', '#463848', '#685658', '#8a766a', '#a99580', '#c2b096'), gain: 1.2, lift: 0.04, edge: true, whole: 4 }),
    cloth: b.stuff({ ramp: ramp7('#0f0c20', '#1d1732', '#302745', '#483c58', '#63566c', '#7f7382', '#9e949a'), gain: 1.3, edge: true, whole: 4 }),
    chalk: b.stuff({ ramp: ramp7('#5a5668', '#777284', '#94909c', '#b0acb2', '#c6c2c2', '#d6d2ce', '#e4e0d8'), takes: 0, bold: 1.5 }),
    tallow: b.stuff({ ramp: ramp7('#2a1e30', '#4a3a40', '#6e5c54', '#94826c', '#b8a684', '#d4c49c', '#ecdfb8'), gain: 1.2, lift: 0.08, whole: 2 }),
    flame: b.stuff({ ramp: ramp7('#8a3a20', '#c0602a', '#e88a3a', '#f8b054', '#ffd47a', '#ffeaa8', '#fff8d8'), takes: 0, glows: true, bold: 1.4, paint: (u, _v, tn) => Math.round(u) - tn }),
    steel: b.stuff({ ramp: ramp7('#0d0e20', '#191b30', '#2a2d42', '#404456', '#5a5e6a', '#7a7c82', '#a0a09e'), gain: 1.5, edge: true, whole: 2 }),
  };
}
/** A thread hanging from `p` to the floor and lying there in a loop, a bone needle at its end. */
function thread(b: Solid7, p: V3, out: V3, needle = true): void {
  const S = sewn(b), q = through([p, at3(p, out, 4, UP, -p[2] * 0.35), at3(p, out, 5, UP, -p[2] * 0.8), at3([p[0], p[1], 0.8], out, 8), at3([p[0], p[1], 0.8], out, 15, cross(UP, out), 6), at3([p[0], p[1], 0.8], out, 20, cross(UP, out), -2)], 14);
  b.loft('hang', S.thread, along(q.map((v) => ({ p: v, x: 0.75, y: 0.75 })), [0.3, 0.8, 0.2], 4), { cap: [true, true] });
  if (needle) b.loft('needle', S.nail, along([{ p: q[14], x: 0.9, y: 0.9 }, { p: at3(q[14], out, 6, UP, 0.8), x: 1.0, y: 1.0 }, { p: at3(q[14], out, 13, UP, 1), x: 0.2, y: 0.2 }], UP, 4), { cap: [true, true] });
}
/** CANDLE STUMPS on the floor at `c`, `n` of them, run together at the foot; `t` the flame's moment. */
export function candles(b: Solid7, w: Wares, c: V3, n: number, seed: number, t: number): void {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, d = i ? 3.4 + 2.2 * hash(i, seed, 1) : 0, p: V3 = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d, c[2]], h = 3 + 7 * hash(i, seed, 2), r = 1.7 + 0.7 * hash(i, seed, 3);
    b.loft(`cn${seed}${i}`, w.tallow, [ring(p, [r * 1.7, 0, 0], [0, r * 1.7, 0], 7), ring(at3(p, UP, 1), [r * 1.1, 0, 0], [0, r * 1.1, 0], 7), ring(at3(p, UP, h), [r * 0.95, 0, 0], [0, r * 0.95, 0], 7)], { cap: [true, true] });
    if (hash(i, seed, 5) < 0.3 && i) continue;
    const f = at3(p, UP, h + 0.6), s = 0.6 * Math.sin(t * 6.28 + i * 2), H = 4.6 + 1.1 * Math.sin(t * 6.28 * 2 + i);
    for (const k of [[1, 0] as const, [0, 1] as const]) b.quad(`fl${seed}${i}`, w.flame, at3(f, [k[0], k[1], 0], -1.3), f, at3(f, [k[0], k[1], 0], 1.3), at3([f[0] + s, f[1] + s, f[2]], UP, H), 0, -1, [4, 0, 5, 0]);
  }
}
export type Giant = 'whole' | 'armless' | 'legless' | 'open' | 'begun';
/** THE TRUNK OF ONE OF THEM IN FLESH: one closed skin over great soft muscles, heavy in the belly; where two men meet, a seam across it, sewn with coarse thread; and the long one down the front, or that
 *  still open, its last thread hanging out. */
function fleshTrunk(b: Solid7, m: PropStuffs, kind: Giant, P: (x: number, y: number, z: number) => V3, seed: number): void {
  const F = fleshOf(b), D = Math.PI / 180, bell = (d: number, k: number): number => Math.exp(-((d / k) ** 2)), mix = (a: number, c: number, k: number): number => a + (c - a) * k;
  const T = [[-3, 14, 19, 1], [5, 18.5, 24.5, 2], [16, 20, 25.5, 3], [26, 18.8, 24, 2], [36, 17, 22.5, 0], [46, 18, 26, -2], [57, 20, 31, -4], [67, 19.5, 34, -5], [76, 15, 32, -6], [83, 10, 20, -6]] as const;
  const on = (z: number, g: number, o = 0): V3 => {
    let i = 0; while (i < T.length - 2 && T[i + 1][0] < z) i++;
    const k = Math.max(0, Math.min(1, (z - T[i][0]) / (T[i + 1][0] - T[i][0]))), a = Math.abs(((((g % 360) + 540) % 360) - 180));
    // (two broad slabs of a breast that hang over the belly; the belly, full and soft; the flanks)
    const r = 1 + 0.19 * bell(z - 57, 9.5) * bell(a - 34, 25) - 0.1 * bell(z - 46, 2.8) * bell(a - 32, 32) - 0.08 * bell(a, 8) * bell(z - 60, 13) + 0.13 * bell(z - 18, 12) * bell(a, 52) - 0.06 * bell(z - 33, 2.6) * bell(a, 46) + 0.08 * bell(z - 38, 12) * bell(a - 88, 24) + 0.07 * bell(z - 66, 9) * bell(a - 96, 30);
    return P(mix(T[i][3], T[i + 1][3], k) + Math.cos(g * D) * (mix(T[i][1], T[i + 1][1], k) * r + o), Math.sin(g * D) * (mix(T[i][2], T[i + 1][2], k) * r + o), z);
  };
  const L = [(): number => -3, (g: number): number => 29 + 4 * Math.cos((g - 70 * seed) * D) + 1.2 * Math.sin(g * 3 * D), (g: number): number => 49.5 + 4.5 * Math.cos((g + 50 * seed) * D) + Math.sin(g * 4 * D), (): number => 83], C = 22, whose = [[2, 1, 0], [1, 0, 2], [0, 2, 1]][seed % 3];
  for (let k = 0; k < 3; k++) {
    const M = [6, 5, 7][k];
    b.loft(`trunk${k}`, F.skin[whose[k]], Array.from({ length: M + 1 }, (_, i) => Array.from({ length: C }, (_q, j) => { const g = ((j + 0.34 * (hash(i, j, seed + k) - 0.5)) / C) * 360 + 5 * i, v = i / M + (i && i < M ? (0.3 * (hash(j, i, seed) - 0.5)) / M : 0), z = mix(L[k](g), L[k + 1](g), v), at = Math.min(k ? i : 9, k < 2 ? M - i : 9); return on(z, g, at === 0 ? -0.9 : 0.5 * (hash(i, j, seed + 5) - 0.5)); })), { cap: [k === 0, k === 2] });
  }
  for (const k of [1, 2]) {
    b.loft(`seam${k}`, F.seam, [-0.75, 0.75].map((q) => Array.from({ length: 30 }, (_, i) => on(L[k](i * 12) + q, i * 12, -0.3))));
    for (let i = 0; i < 17; i++) { const g = ((i + 0.4 * (hash(i, k, seed) - 0.5)) / 17) * 360; stitch(b, F.thread, on(L[k](g), g, 0), norm([0.2 * (hash(i, 4, seed) - 0.5), 0.5 * (hash(i, 7, seed) - 0.5), 1]), norm([Math.cos(g * D), Math.sin(g * D), 0]), 3.3 + 1.2 * hash(i, k, 9), 0.85); }
  }
  // THE SEAM down the front of it: sewn, or still open
  const open = kind === 'open', way = (z: number): number => 3 + 5 * Math.sin(z * 0.09 + seed), wide = (z: number): number => (open ? 19 * Math.max(0, 1 - ((z - 43) / 21) ** 2) : 0);
  const Z = Array.from({ length: 19 }, (_, i) => 6 + i * 4);
  b.loft('front', F.seam, [-1, 1].map((q) => Z.map((z) => on(z, way(z) + q * (2 + wide(z)), 0.2))), { open: true });
  if (open) {
    b.loft('gap', m.black, Z.filter((z) => wide(z) > 1).map((z) => [on(z, way(z) - wide(z), 0.5), on(z, way(z), -1.5), on(z, way(z) + wide(z), 0.5)]), { open: true });
    for (const q of [1, -1]) b.loft(`lip${q}`, F.skin[1], Z.filter((z) => wide(z) > 1).map((z) => [on(z, way(z) + q * (wide(z) - 1), 0.4), on(z, way(z) + q * (wide(z) + 2.5), 2.2), on(z, way(z) + q * (wide(z) + 6), 0.4)]), { open: true });
    for (const z of [30, 40, 52]) b.loft(`rib${z}`, m.old, [-1, -0.4, 0.3, 1].map((v) => { const c = on(z + 3 * v, way(z) + v * wide(z) * 0.95, -1); return [[c[0], c[1], c[2] - 1.5], [c[0] + 1.6, c[1], c[2]], [c[0], c[1], c[2] + 1.5]] as V3[]; }), { open: true });
  }
  Z.forEach((z, i) => { if (z > 80) return; const u = wide(z), n = norm([1, 0.02 * way(z), 0.1]); if (u < 1) stitch(b, F.thread, on(z + 1, way(z), 0.2), norm([0, 1, 0.4 * (hash(i, seed, 2) - 0.5)]), n, 3.6 + 1.6 * hash(i, 3, 1), 0.85); else if (i % 2) for (const q of [1, -1]) stitch(b, F.thread, on(z, way(z) + q * (u + 5), 0.8), [0, 1, 0.1 * q], n, 2.2, 0.8); });
}
/** ONE OF HIS UNFINISHED GIANTS, sitting with its back to the wall, its hands on its knees, no head: where a neck would be, a sewn cap. `up`: its left hand
 * lifted off the knee, 0 to 1. */
/** (`flesh`: in the one skin his great arm has: art/fleshmancer_flesh.ts) */
export function giant(b: Solid7, m: PropStuffs, w: Wares, kind: Giant, up = 0, seed = 1, flesh = false): void {
  if (flesh) asFlesh(b); else greyed(b, 0.25);
  const F = flesh ? fleshOf(b) : null, S = F ? { ...sewn(b), skin: [F.skin[0], F.skin[1], F.skin[0], F.skin[2]], tendon: F.skin[1], thread: F.thread, nail: F.nail } : sewn(b), D = Math.PI / 180;
  const seat: V3 = kind === 'legless' ? [2, 0, 30] : [0, 0, 11], P = (x: number, y: number, z: number): V3 => [seat[0] + x, seat[1] + y, seat[2] + z];
  // (the trunk: a barrel of flat planes; on it the breast, the belly in plates, the flanks: each of another man)
  const T = [[0, 17, 23, 1], [12, 17, 22, 0], [26, 16, 20, 0], [44, 19, 27, -2], [60, 20, 33, -4], [74, 16, 34, -6], [82, 11, 20, -6]] as const;
  const row = (i: number): V3[] => ring(P(T[i][3], 0, T[i][0]), [T[i][1], 0, 0], [0, T[i][2], 0], 14, (g) => 1 - 0.07 * Math.max(0, Math.cos(g * D)) ** 6, 0);
  if (kind !== 'begun' && F) fleshTrunk(b, m, kind, P, seed);
  if (kind !== 'begun' && !F) {
    b.loft('trunk', S.skin[1], T.map((_, i) => row(i)), { cap: [true, true], dk: (i, j) => (j % 3 === 0 ? -0.08 : 0.02) + (i % 2 ? -0.03 : 0.02) });
    const on = (z: number, g: number, o = 0): V3 => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < z) i++; const k = (z - T[i][0]) / (T[i + 1][0] - T[i][0]), rx = T[i][1] + (T[i + 1][1] - T[i][1]) * k + o, ry = T[i][2] + (T[i + 1][2] - T[i][2]) * k + o, cx = T[i][3] + (T[i + 1][3] - T[i][3]) * k; return P(cx + Math.cos(g * D) * rx, Math.sin(g * D) * ry, z); };
    const plate = (nm: string, sk: number, z0: number, z1: number, g0: number, g1: number, hi: number): void => b.loft(nm, S.skin[sk], [0, 0.3, 0.7, 1].map((v) => { const z = z0 + (z1 - z0) * v, h = hi * [0.3, 1, 0.9, 0.2][Math.round(v * 3)]; return [on(z, g0, 0.2), on(z, g0 + (g1 - g0) * 0.25, h), on(z, g0 + (g1 - g0) * 0.7, h * 1.1), on(z, g1, 0.2)]; }), { open: true, dk: (i, j) => [0.03, 0, -0.09][j] - (i === 0 ? 0.08 : 0) });
    for (const q of [1, -1]) {
      for (const [n, z0, z1, g0, g1, sk] of [['a', 47, 60, 8, 66, q > 0 ? 0 : 1], ['b', 57, 73, 8, 58, q > 0 ? 3 : 0]] as const) plate(`pec${q}${n}`, sk, z0, z1, q * g0, q * g1, n === 'a' ? 5 : 3.6);
      for (let r = 0; r < 3; r++) plate(`bel${q}${r}`, [2, 0, 1][(r + (q > 0 ? 1 : 0)) % 3], 8 + r * 12.5, 19 + r * 12.5, q * 6, q * 38, 2.6);
      for (let r = 0; r < 4; r++) plate(`flk${q}${r}`, (r + 2 + (q > 0 ? 1 : 0)) % 4, 14 + r * 10, 23 + r * 10, q * 44, q * 96, 2.2);
      // (the shoulder's cap)
      b.ball(`cap${q}`, S.skin[q > 0 ? 2 : 0], P(-5, q * 33, 70), [13, 0, 0], [0, 11, 0], [0, 0, 12], 5, 9);
    }
    // THE SEAM down the front of it: sewn, or still open, the last thread hanging out
    const open = kind === 'open';
    for (let k = 0; k < 13; k++) { const z = 10 + k * 5.2, p = on(z, 0, 4.2), undone = open && k > 3 && k < 11; if (!undone) stitch(b, S.thread, p, norm([0, 1, 0.3 * (hash(k, seed, 2) - 0.5)]), [1, 0, 0], 4 + 1.4 * hash(k, 3, 1), 0.75); else { stitch(b, S.thread, on(z, 24, 5.2), [0, 1, 0.1], [1, 0, 0], 2.4, 0.7); stitch(b, S.thread, on(z, -24, 5.2), [0, 1, -0.1], [1, 0, 0], 2.4, 0.7); } }
    if (open) { b.loft('gap', m.black, [28, 36, 46, 56, 64].map((z, i) => { const g = [2, 15, 20, 15, 2][i]; return [on(z, -g, 5.4), on(z, g, 5.4)]; }), { open: true }); for (const q of [1, -1]) b.loft(`lp${q}`, S.tendon, [28, 36, 46, 56, 64].map((z, i) => { const g = [2, 15, 20, 15, 2][i] * q; return [on(z, g, 5.8), on(z, g + q * 5, 5.6)]; }), { open: true, dk: () => -0.05 }); for (const z of [36, 48, 58]) b.loft(`lace${z}`, S.thread, along([on(z, -20, 5), on(z + 2, 0, 9), on(z + 4, 20, 5)].map((p) => ({ p, x: 0.8, y: 0.8 })), UP, 4), { cap: [true, true] }); thread(b, on(32, 0, 6), [1, 0, 0]); }
  }
  if (kind !== 'begun') {
    // THE NECK: cut square, a cap of cloth sewn over it
    const nk = P(-6, 0, 80);
    b.loft('neck', S.skin[1], [ring(nk, [11, 0, 0], [0, 13, 0], 10), ring(at3(nk, UP, 6), [9, 0, 0], [0, 10.5, 0], 10), ring(at3(nk, UP, 11), [8.6, 0, 0], [0, 10, 0], 10)], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.07 : 0.03) });
    b.loft('cap', w.cloth, [ring(at3(nk, UP, 7), [10, 0, 0], [0, 11.6, 0], 10, (g) => 1 + 0.08 * Math.cos(g * D * 5)), ring(at3(nk, UP, 11.5), [9.4, 0, 0], [0, 10.8, 0], 10), ring(at3(nk, UP, 13.6), [5, 0, 0], [0, 6, 0], 10), ring(at3(nk, UP, 13.2), [0.5, 0, 0], [0, 0.5, 0], 10)], { dk: (_i, j) => (j % 2 ? -0.1 : 0.03) });
    for (let k = 0; k < 9; k++) { const g = k * 40 * D, o: V3 = [Math.cos(g), Math.sin(g), 0]; stitch(b, S.thread, at3(at3(nk, UP, 7), [o[0] * 10.4, o[1] * 12, 0], 1), UP, o, 2.6, 0.7); }
    wrap(b, 'band', w.cloth, through([P(-4, 0, 40), P(-5, 0, 45), P(-5, 0, 50)], 4), 2, 0.1, [1, 0, 0], 0.1);
  }
  // THE LEGS, drawn up before it
  if (kind !== 'legless') for (const q of [1, -1]) {
    const hip: V3 = [5, q * 13, 13], knee: V3 = [42, q * 23, 47], foot: V3 = [50, q * 22, 8]; limb(b, `thigh${q}`, 0, [[-4, q * 9, 12], hip, lerp3(hip, knee, 0.5), knee], [13, 15, 14, 9.5], UP, q > 0 ? 2 : 3, 10);
    const s = limb(b, `shin${q}`, 0, [at3(knee, UP, 3), lerp3(knee, foot, 0.35), lerp3(knee, foot, 0.75), foot], [9.5, 11, 7.6, 6.4], [1, 0, 0], q > 0 ? 5 : 4, 10);
    b.ball(`knee${q}`, S.tendon, at3(knee, [1, 0, 0], 3, UP, 4), [6, 0, 0], [0, 6.5, 0], [0, 0, 6], 4, 7);
    if (q < 0 && kind !== 'begun') cuffOf(b, s, 8, 8, [1, 0, 0]);
    // (the foot, flat, five toes)
    b.loft(`foot${q}`, S.skin[q > 0 ? 0 : 2], [[-7, 5, 8], [2, 6, 9], [12, 7.5, 6], [19, 7, 3.6]].map(([x, y, h]) => [[-1, 0], [-0.9, 0.7], [0, 1], [0.9, 0.7], [1, 0]].map(([u, v]) => [foot[0] + x, foot[1] + u * y, Math.max(0, v * h)] as V3)), { cap: [true, true], dk: (_i, j) => (j === 1 ? 0.03 : -0.05) });
    for (let k = 0; k < 5; k++) b.block(`toe${q}${k}`, S.skin[(k + 1) % 4], [foot[0] + 21 - Math.abs(k - (q > 0 ? 3 : 1)) * 1.1, foot[1] + (k - 2) * 2.9, 1.9], [3, 0, 0], [0, 1.25, 0], [0, 0, 1.8]);
  }
  if (kind === 'begun') {
    // (no more of it yet than the hips and legs: the waist closed with cloth, bones standing out of it for what comes next)
    b.loft('hips', S.skin[3], [ring([0, 0, 0], [16, 0, 0], [0, 22, 0], 12), ring([0, 0, 14], [17, 0, 0], [0, 24, 0], 12), ring([0, 0, 25], [14, 0, 0], [0, 19, 0], 12)], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.06 : 0.03) });
    b.loft('waist', w.cloth, [ring([0, 0, 21], [16.5, 0, 0], [0, 22, 0], 12, (g) => 1 + 0.05 * Math.cos(g * D * 6)), ring([0, 0, 27], [14, 0, 0], [0, 19, 0], 12), ring([0, 0, 28], [1, 0, 0], [0, 1, 0], 12)], { dk: (_i, j) => (j % 2 ? -0.1 : 0.03) });
    boneOf(b, 'spine', m.old, [-3, 0, 26], [-6, 0, 47], 3, 1.5); for (const z of [31, 37, 43]) b.block(`vert${z}`, m.old, [-4.4, 0, z], [3.6, 0, 0], [0, 4.6, 0], [0, 0, 1.6]);
    thread(b, [13, 6, 27], [1, 0.2, 0]); return;
  }
  // THE ARMS, a hand on each knee
  for (const q of [1, -1]) {
    const sh = P(-5, q * 36, 70);
    if (kind === 'armless' && q < 0) {
      const st = limb(b, 'stump', 0, [P(-5, q * 28, 72), sh, at3(sh, [0, q, -0.3], 13)], [11, 12, 9], UP, 7, 6);
      wrap(b, 'stw', w.cloth, st, 5, 10.6, UP, 3); thread(b, at3(st[6], UP, -5), [0.5, q * 0.8, 0]); continue;
    }
    const low = kind === 'legless', wr: V3 = low ? [34, q * 30, 36] : [40, q * 24, 59], raised: V3 = [46, q * 34, 100], u = q > 0 ? up : 0, w1 = lerp3(wr, raised, u), el: V3 = lerp3(low ? [16, q * 46, 52] : [10, q * 47, 47], [22, q * 48, 62], u);
    limb(b, `upper${q}`, 0, [P(-5, q * 28, 72), sh, lerp3(sh, el, 0.55), el], [11, 12.5, 12, 8.4], UP, q > 0 ? 6 : 9, 10);
    const f = limb(b, `fore${q}`, 0, [el, lerp3(el, w1, 0.35), lerp3(el, w1, 0.75), w1], [8.6, 10, 7.4, 6.2], UP, q > 0 ? 8 : 11, 10);
    if (q > 0) wrap(b, 'wr', w.cloth, f, 9, 7.6, UP, 2);
    greatHand(b, `gh${q}`, { wax: 0, bone: 0 }, { w: w1, d: norm(lerp3([1, -q * 0.15, -0.5], [0.8, 0, 0.6], u)), n: norm(lerp3([0.5, 0, 1], [-0.5, 0, 1], u)), big: 17, curl: low ? 0.5 : 0.42 - 0.25 * u, side: q as 1 | -1, spread: 0.9 });
  }
  if (kind === 'legless') {
    // (it has been set on a trestle till its legs come; the hem of the trunk closed with cloth)
    for (const q of [1, -1]) { b.block(`tr${q}`, w.wood, [2, q * 17, 27], [20, 0, 0], [0, 3, 0], [0, 0, 2.6]); for (const x of [-14, 18]) b.loft(`tl${q}${x}`, w.wood, along([{ p: [x * 1.25, q * 19, 0], x: 2.4, y: 2.4 }, { p: [x * 0.8, q * 17, 27], x: 2.2, y: 2.2 }], [1, 0, 0], 4, 45), { cap: [true, true] }); }
    b.block('trb', w.wood, [2, 0, 12], [2, 0, 0], [0, 19, 0], [0, 0, 2]); b.loft('hem', w.cloth, [ring([2, 0, 29], [18, 0, 0], [0, 24, 0], 12), ring([2, 0, 37], [18.4, 0, 0], [0, 24, 0], 12, (g) => 1 + 0.05 * Math.cos(g * D * 7))], { dk: (_i, j) => (j % 2 ? -0.1 : 0.03) });
    thread(b, [21, -10, 30], [1, -0.3, 0]); thread(b, [21, 9, 30], [1, 0.4, 0], false);
  }
}
/** A SKIN STRETCHED on its frame, laced to it all round. */
export function skinFrame(b: Solid7, w: Wares): void {
  const S = sewn(b), W = 33, H = 98, at = (y: number, z: number, x = 0): V3 => [x - 6 + z * 0.1, y, z];
  for (const q of [1, -1]) { b.loft(`post${q}`, w.wood, along([{ p: at(q * W, 0), x: 3, y: 3 }, { p: at(q * W, H + 7), x: 2.6, y: 2.6 }], [1, 0, 0], 5), { cap: [true, true] }); b.loft(`strut${q}`, w.wood, along([{ p: [-24, q * W, 0], x: 2, y: 2 }, { p: at(q * W, H * 0.7, -2), x: 2, y: 2 }], [1, 0, 0], 4), { cap: [true, true] }); }
  for (const z of [11, H]) b.loft(`bar${z}`, w.wood, along([{ p: at(-W - 6, z, 2), x: 2.6, y: 2.6 }, { p: at(W + 6, z, 2), x: 2.6, y: 2.6 }], [1, 0, 0], 5), { cap: [true, true] });
  // (a man's skin, or what was several: arms and legs of it drawn out to the corners)
  const O = [[0, 90, 6], [9, 88, 0], [21, 92, 0], [24, 84, 0], [15, 72, 0], [14, 56, 0], [17, 44, 0], [25, 22, 0], [21, 17, 0], [8, 30, 0], [0, 38, 0]].map(([y, z]) => [y, z]);
  const E: [number, number][] = [...O.map(([y, z]) => [y, z] as [number, number]), ...O.slice(1, -1).reverse().map(([y, z]) => [-y * (1 + 0.06 * Math.sin(z)), z - 1] as [number, number])], c = at(0, 62, 1);
  E.forEach(([y, z], i) => { const [y2, z2] = E[(i + 1) % E.length], p = at(y, z, 1.5), q = at(y2, z2, 1.5), h = lerp3(p, c, 0.5), g = lerp3(q, c, 0.5), sk = [w.hide, S.skin[1], w.hide, S.skin[0], S.skin[3]][i % 5], dent = (v: V3, k: number): V3 => at3(v, [1, 0, 0], k * (hash(i, 2, 4) - 0.7) * 3); b.quad(`sk${i % 6}`, sk, p, q, dent(g, 1), dent(h, 1), i % 2 ? -0.06 : 0.03, w.hide); b.tri(`sk${i % 6}`, sk, dent(h, 1), dent(g, 1), c, i % 3 ? 0 : -0.05, w.hide); });
  for (const [i, [y, z]] of E.entries()) { const s = Math.abs(y) > 13 || z > 86 || z < 25; if (!s) continue; const to = z > 86 ? at(y * 1.25, H, 2) : z < 25 ? at(y * 1.2, 11, 2) : at(Math.sign(y) * W, z + 3); b.loft(`lace${i}`, w.rope, along([{ p: at(y, z, 1.8), x: 0.7, y: 0.7 }, { p: to, x: 0.7, y: 0.7 }], UP, 4), { cap: [true, true] }); }
  for (const z of [58, 70]) for (let k = 0; k < 4; k++) stitch(b, S.thread, at(-6 + k * 4, z + 2 * Math.sin(k), 2.4), [0, 0.2, 1], [1, 0, 0], 2.4, 0.65);
}
/** A SPOOL OF SINEW as high as a man, on its foot; `lie`: rolled on its side, its end run out over the floor. */
export function spool(b: Solid7, w: Wares, H: number, R: number, lie = false, seed = 1): void {
  const c: V3 = lie ? [0, -H / 2, R] : [0, 0, 0], u: V3 = lie ? [0, 1, 0] : UP, x: V3 = [1, 0, 0], y: V3 = cross(u, x), at = (h: number): V3 => at3(c, u, h);
  for (const [h, k] of [[0, 0], [H - 5, 1]] as const) b.loft(`disc${k}`, w.wood, [ring(at(h), mul(x, R), mul(y, R), 14), ring(at(h + 5), mul(x, R), mul(y, R), 14)], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.03) });
  if (!lie) for (let k = 0; k < 5; k++) b.quad('grain', w.rope, at3(at(H + 0.2), x, -R * 0.8 + k * R * 0.36, y, -R * 0.4), at3(at(H + 0.2), x, -R * 0.8 + k * R * 0.36 + 1.2, y, -R * 0.4), at3(at(H + 0.2), x, -R * 0.8 + k * R * 0.36 + 1.2, y, R * 0.4), at3(at(H + 0.2), x, -R * 0.8 + k * R * 0.36, y, R * 0.4), -0.25);
  const N = Math.round((H - 12) / 4);
  for (let i = 0; i < N; i++) { const h = 7 + ((H - 14) * (i + 0.5)) / N, r = R * (0.68 + 0.1 * Math.sin(i * 1.7 + seed) + 0.05 * hash(i, seed, 1)); b.loft(`w${i}`, i % 5 === 3 ? w.cloth : w.rope, [ring(at3(at(h - 2.3), x, 0), mul(x, r * 0.9), mul(y, r * 0.9), 12, undefined, i * 9), ring(at3(at(h), x, 0.6 * Math.sin(i * 2)), mul(x, r), mul(y, r), 12, undefined, i * 9), ring(at(h + 2.3), mul(x, r * 0.9), mul(y, r * 0.9), 12, undefined, i * 9)], { dk: (k, j) => (k ? -0.12 : 0.03) + 0.05 * (hash(i, j, 2) - 0.5) }); }
  const e = through(lie ? [[R * 0.6, 0, 5], [R + 6, 3, 1.4], [R + 20, -4, 1.4], [R + 30, 8, 1.4], [R + 22, 14, 1.4]] : [[R * 0.7, 3, H * 0.4], [R + 2, 5, 8], [R + 7, 4, 1.4], [R + 17, -6, 1.4], [R + 12, -14, 1.4]], 12);
  b.loft('end', w.rope, along(e.map((p, i) => ({ p, x: 1.5 + 0.3 * (i % 2), y: 1.5 })), UP, 5), { cap: [true, true] });
}
/** HIS NEEDLES, of bone, stuck in a post; thread through some. */
export function needles(b: Solid7, w: Wares): void {
  b.loft('post', w.wood, along([{ p: [0, 0, 0], x: 8, y: 8 }, { p: [0, 0, 30], x: 7, y: 7 }, { p: [0.5, 0, 62], x: 7.6, y: 7.6 }, { p: [0.5, 0, 66], x: 6, y: 6 }], [1, 0, 0], 8), { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.07 : 0.03) });
  for (let k = 0; k < 9; k++) { const z = 24 + k * 4.4, g = -1.2 + 2.6 * hash(k, 3, 3), o = norm([Math.cos(g), Math.sin(g), 0.5 + 0.4 * hash(k, 1, 1)] as V3), p = at3([0, 0, z], [o[0], o[1], 0], 6), L = 18 + 12 * hash(k, 5, 2); b.loft(`nd${k}`, w.chalk, along([{ p: at3(p, o, -2), x: 1, y: 1 }, { p: at3(p, o, L * 0.7), x: 1.6, y: 1.6 }, { p: at3(p, o, L), x: 1.2, y: 2 }], UP, 5), { cap: [true, true] }); if (k % 3 === 1) thread(b, at3(p, o, L * 0.9), norm([o[0], o[1], 0]), false); }
}
/** HOOKS ON A RAIL: what hangs there is dry: an arm sewn and finished, a leg's bones, empty hooks. */
export function rail(b: Solid7, m: PropStuffs, w: Wares): void {
  greyed(b, 0.25); const H = 108, W = 62;
  for (const q of [1, -1]) { b.loft(`p${q}`, w.wood, along([{ p: [-6, q * W, 0], x: 3.4, y: 3.4 }, { p: [-6, q * W, H + 6], x: 3, y: 3 }], [1, 0, 0], 5), { cap: [true, true] }); b.loft(`s${q}`, w.wood, along([{ p: [-6, q * W, H - 18], x: 1.8, y: 1.8 }, { p: [-6, q * (W - 16), H - 1], x: 1.8, y: 1.8 }], [1, 0, 0], 4), { cap: [true, true] }); }
  b.loft('rail', w.steel, along([{ p: [-6, -W - 4, H], x: 2.2, y: 2.2 }, { p: [-6, W + 4, H], x: 2.2, y: 2.2 }], UP, 5), { cap: [true, true] });
  const Y = [-46, -24, -2, 20, 44], L = [16, 26, 12, 30, 18];
  Y.forEach((y, i) => { const z = H - L[i]; for (let k = 0; k * 5 < L[i]; k++) b.loft(`ch${i}${k}`, w.steel, along([{ p: [-6 + (k % 2 ? 0.8 : 0), y - (k % 2 ? 0 : 1), H - k * 5], x: 0.9, y: 0.9 }, { p: [-6 + (k % 2 ? 0.8 : 0), y + (k % 2 ? 0 : 1), H - k * 5 - 5], x: 0.9, y: 0.9 }], UP, 4), { cap: [true, true] }); b.loft(`hk${i}`, w.steel, along(through([[-6, y, z], [-6, y, z - 7], [-4, y + 3, z - 12], [-3, y + 7, z - 10], [-3, y + 8, z - 5]], 8).map((p, k) => ({ p, x: 1.3 - k * 0.1, y: 1.3 - k * 0.1 })), [1, 0, 0], 4), { cap: [true, true] }); });
  const a = limb(b, 'arm', 0, [[-5, -22, H - 34], [-4, -20, H - 48], [-3, -22, H - 62], [-1, -21, H - 78]], [7.5, 9, 7, 5], [1, 0, 0], 6, 10); wrap(b, 'aw', w.cloth, a, 0, 8.4, [1, 0, 0], 3); greatHand(b, 'ah', { wax: 0, bone: 0 }, { w: a[10], d: [0.15, 0.05, -1], n: [1, 0, 0], big: 13, curl: 0.35, side: 1 });
  boneOf(b, 'lb1', m.old, [-5, 23, H - 40], [-5, 24, H - 64], 2.4, 1.6); boneOf(b, 'lb2', m.old, [-5, 24, H - 66], [-4, 25, H - 88], 1.9, 1.6); b.loft('sk', w.hide, [[-1, 40, H - 30], [0, 41, H - 44], [1, 39, H - 60], [0, 42, H - 74]].map(([x, y, z], i) => [[-1, 0], [0, 1], [1, 0]].map(([u, v]) => [x - 4 + v * 2, y + u * (4 + i * 2.2), z] as V3)), { open: true, back: w.hide, dk: (i, j) => (i + j) % 2 ? -0.08 : 0.03 });
}
/** HIS TABLE: a body chalked out on it, larger than a man; shears, a row of needles, a spool, candles. */
export function table(b: Solid7, m: PropStuffs, w: Wares, t: number): void {
  greyed(b, 0.25); const S = sewn(b), X = 34, Y = 76, H = 27;
  for (const x of [-26, 26]) for (const y of [-64, 0, 64]) b.loft(`lg${x}${y}`, w.wood, along([{ p: [x, y, 0], x: 4, y: 4 }, { p: [x, y, H], x: 3.4, y: 3.4 }], [1, 0, 0], 4, 45), { cap: [true, true] });
  for (let i = 0; i < 6; i++) b.block(`bd${i}`, w.wood, [-X + (i + 0.5) * (X / 3), (hash(i, 1, 1) - 0.5) * 6, H + 2.4], [X / 6 - 0.5, 0, 0], [0, Y - 2 * hash(i, 2, 2), 0], [0, 0, 2.4], (i % 2 ? -0.05 : 0.03));
  // (the chalk: a giant's outline, its head only a dotted ring, lines where the parts are to be joined)
  const C = H + 5.4, seg = (a: readonly [number, number], c: readonly [number, number], wd = 0.9): void => { const d = norm([c[0] - a[0], c[1] - a[1], 0]), s: V3 = [-d[1], d[0], 0]; b.quad('chalk', w.chalk, at3([a[0], a[1], C], s, -wd), at3([a[0], a[1], C], s, wd), at3([c[0], c[1], C], s, wd), at3([c[0], c[1], C], s, -wd)); };
  const O: [number, number][] = [[-5, -43], [-14, -40], [-25, -22], [-28, 6], [-23, 6], [-18, -18], [-12, -24], [-13, 6], [-15, 32], [-16, 60], [-7, 60], [-3, 34], [0, 14]]; for (const q of [1, -1]) for (let i = 0; i + 1 < O.length; i++) seg([O[i][0] * q, O[i][1]], [O[i + 1][0] * q, O[i + 1][1]]);
  for (let k = 0; k < 12; k += 2) { const p = (g: number): [number, number] => [Math.cos(g) * 8, -54 + Math.sin(g) * 9]; seg(p((k / 12) * 6.28), p(((k + 1) / 12) * 6.28)); }
  for (const [a, c] of [[[-27, -12], [-17, -10]], [[27, -12], [17, -10]], [[-13, 8], [13, 8]], [[-17, 36], [-2, 36]], [[17, 36], [2, 36]]] as const) for (let k = 0; k < 4; k++) if (k % 2 === 0) seg([a[0] + ((c[0] - a[0]) * k) / 3.4, a[1] + ((c[1] - a[1]) * k) / 3.4], [a[0] + ((c[0] - a[0]) * (k + 1)) / 3.4, a[1] + ((c[1] - a[1]) * (k + 1)) / 3.4], 0.8);
  // (what lies on it)
  for (let k = 0; k < 5; k++) b.loft(`tn${k}`, S.nail, along([{ p: [24, -62 + k * 4, C + 0.8], x: 0.8, y: 0.8 }, { p: [10 + 4 * hash(k, 1, 7), -61 + k * 4, C + 0.8], x: 0.3, y: 0.3 }], UP, 4), { cap: [true, true] });
  for (const q of [1, -1]) { b.loft(`sh${q}`, w.steel, [[[20, 40, C + 1], [23, 42, C + 1]], [[8 - q * 3, 50 + q * 4, C + 1.6], [10 - q * 3, 53 + q * 4, C + 1.6]], [[-6 - q * 4, 58 + q * 7, C + 1], [-5 - q * 4, 59 + q * 7, C + 1]]] as V3[][], { open: true, back: w.steel }); }
  const f = limb(b, 'ta', 0, [[-24, 34, C + 7], [-25, 46, C + 8], [-23, 58, C + 6]], [6, 8, 5], UP, 4, 8); wrap(b, 'tw', w.cloth, f, 0, 7, UP, 2); greatHand(b, 'th', { wax: 0, bone: 0 }, { w: f[8], d: [0.1, 1, -0.1], n: UP, big: 11, curl: 0.4, side: 1 });
  candles(b, w, [-28, -66, C - 0.6], 4, 3, t); candles(b, w, [28, 68, C - 0.6], 3, 8, t); void m;
}
/** Folded skins and cloth, a coil of sinew: what lies low along the near walls. */
export function folded(b: Solid7, w: Wares, seed: number): void {
  for (let i = 0; i < 5; i++) { const z = i * 3.6, s = 1 - 0.06 * i, a = (hash(i, seed, 1) - 0.5) * 0.3, x: V3 = [Math.cos(a), Math.sin(a), 0], y: V3 = [-Math.sin(a), Math.cos(a), 0]; b.loft(`f${i}`, i % 2 ? w.hide : w.cloth, [-1, -0.6, 0.6, 1].map((u) => [[-1, 0.4], [-0.9, 3.4], [0, 3.8 + 0.6 * hash(i, 3, seed)], [0.95, 3.2], [1.04, 0.2]].map(([v, h]) => at3([0, 0, z + h * (Math.abs(u) > 0.9 ? 0.8 : 1)], y, u * 15 * s, x, v * 10 * s))), { cap: [true, true], dk: (_i, j) => (j === 2 ? -0.05 : 0.02) }); }
  for (let k = 0; k < 4; k++) { const c: V3 = [4, 25, 1.6 + k * 2.6], r = 9 - k * 0.7; b.loft(`c${k}`, w.rope, Array.from({ length: 13 }, (_, i) => { const g = (i / 12) * Math.PI * 2, o: V3 = [Math.cos(g), Math.sin(g), 0]; return ring(at3(c, o, r), mul(o, 1.7), mul(UP, 1.7), 5); }), { dk: (i) => (i % 2 ? -0.08 : 0.03) }); }
}
