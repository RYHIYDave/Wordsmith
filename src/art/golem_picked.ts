// THE OSSUARY GOLEM AS HE PICKED HIM, PAINTED PROPERLY (docs/audit/2026-12-24/briefs/monsters-as-picked.md, number 2).
// October (docs/mockups/new_mobs): “Hundreds of bones bound with iron bands and chain”; a cage of ribs with a pink to gold fire in it; skulls piled into its
// shoulders; one arm a club of fused skulls. Body, poses, times are October's (new_mobs3.ts GOLEM, action_f4_fx.ts HURL_GOLEM), dressed moment by moment.
// THE OWNER SINCE, of golems (24 Dec 2026): “They don't need a face at all”. So October's one skull with the burning eyes is gone: the skulls of both
// shoulders run together over the top of the cage, one ridge of old dead skulls turned every way, no eye lit, none in the middle. WHAT LOOKS AT ONE IS THE FIRE.
// NO ROUND BALLS: a knuckle is a knuckle. Every piece here is a bone one can name.
import { GOLEM, momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { HURL_GOLEM, heldRag, jointsOf } from './action_f4_fx';
import type { Picture } from './dead_solid';
import { P } from './picked_colours';
import { CHAMPION_LOOK } from './champion_picked';
import { SIDES } from './dead_solid';
import { Figure, add, clamp, cross, dot, hash, len, lerp3, mul, noise, norm, paintPicked, plus, step, sub } from './picked_solid';
import type { Touch, V3 } from './picked_solid';

const TAU = Math.PI * 2, D = Math.PI / 180, B = GOLEM.build;
type F3 = readonly [V3, V3, V3];
/** Ways of its own, `f` as near forward as `u` allows. */
const waysOf = (f: V3, u: V3): F3 => { const U = norm(u), F = norm(sub(f, mul(U, dot(f, U))), [1, 0, 0]); return [F, cross(U, F), U]; };
const turned = (F: F3, yaw: number, pitch: number, roll: number): F3 => {
  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  const at = (v: V3): V3 => { const a: V3 = [v[0], v[1] * cr - v[2] * sr, v[1] * sr + v[2] * cr], b: V3 = [a[0] * cp - a[2] * sp, a[1], a[0] * sp + a[2] * cp]; return plus([0, 0, 0], F, b[0] * cy - b[1] * sy, b[0] * sy + b[1] * cy, b[2]); };
  return [at([1, 0, 0]), at([0, 1, 0]), at([0, 0, 1])];
};

/** OLD BONE: stained in patches, worn pale at its ends, a crack along it here and there. */
const old = (seed: number, long: number) => (u: number, v: number): Touch | null => {
  if (hash(seed, 3) > 0.62 && Math.abs(v - 0.3 - 0.12 * Math.sin(u * 0.8)) < 0.045 && u > long * 0.25 && u < long * 0.7) return { dk: -0.3 };
  return { dk: (Math.min(u, long - u) < 1.4 ? 0.08 : 0) + (noise(u * 0.36 + seed * 7, v * 3, 3) > 0.68 ? -0.13 : 0) };
};
/** One long bone: a shaft that bows a little, a ball set off on a neck at its one end, two knuckles at the other. */
function longBone(o: Figure, group: string, a: V3, b: V3, r: number, seed: number, dk = 0, ends: readonly [boolean, boolean] = [true, true]): void {
  const w = sub(b, a), L = len(w), t = norm(w), x = norm(cross(t, [0.3 + hash(seed), hash(seed, 1) - 0.4, 0.8])), y = cross(t, x), bow = (hash(seed, 2) - 0.5) * L * 0.09;
  const s = o.piece(P.Old, group, { dk, paint: old(seed, L) }), at = (k: number, off = 0): V3 => add(lerp3(a, b, k), mul(x, bow * Math.sin(k * Math.PI) + off));
  o.tube(s, [at(0.04), at(0.14), at(0.35), at(0.62), at(0.84), at(0.95)], [r * 1.2, r * 0.98, r * 0.84, r * 0.82, r * 1.05, r * 1.3], { n: 8 });
  if (ends[0]) { const e = o.piece(P.Old, group, { dk: dk + 0.05 }); o.lump(e, add(at(0.02), mul(y, r * 0.75)), waysOf(x, t), [r * 1.05, r * 1.15, r * 1.0], { nu: 9, nv: 6 }); }
  if (ends[1]) for (const z of [-1, 1]) { const e = o.piece(P.Old, group, { dk: dk + (z > 0 ? 0.07 : -0.04) }); o.lump(e, add(at(0.98), mul(y, z * r * 0.72)), waysOf(x, t), [r * 1.15, r * 0.82, r * 1.05], { nu: 9, nv: 6 }); }
}
/** A sheaf of them round a line, their ends uneven. */
function sheaf(o: Figure, group: string, a: V3, b: V3, R: number, n: number, r: number, seed: number, dk = 0): void {
  const t = norm(sub(b, a)), x = norm(cross(t, [0.2, 0.4, 0.9])), y = cross(t, x);
  for (let i = 0; i < n; i++) {
    const g = (i / n) * TAU + hash(seed, i) * 0.7, rr = (R - r) * (0.86 + 0.2 * hash(seed, i, 1)), tw = g + (hash(seed, i, 2) - 0.5) * 0.55;
    const off = (h: number): V3 => add(mul(x, Math.cos(h) * rr), mul(y, Math.sin(h) * rr)), e0 = (hash(seed, i, 3) - 0.4) * 2.4, e1 = (hash(seed, i, 4) - 0.6) * 2.4, up = hash(seed, i, 5) > 0.5;
    const p = add(add(a, off(g)), mul(t, e0)), q = add(add(b, off(tw)), mul(t, e1));
    longBone(o, group, up ? p : q, up ? q : p, r * (0.88 + 0.26 * hash(seed, i, 6)), seed * 13 + i, dk + (hash(seed, i, 7) - 0.5) * 0.1);
  }
}

/** A SKULL, old, its jaw long gone: the long dome, the brow, two deep holes, the torn nose, the cheekbones, what teeth are left. F: the way it looks, its left, its crown. */
function skull(o: Figure, group: string, c: V3, F: F3, r: number, seed: number, dk = 0): void {
  const gap = hash(seed, 1), crack = hash(seed, 2) * 0.5 + 0.25;
  const dome = o.piece(P.Old, group, { dk, paint: (u, v) => {
    const a = u > 0.5 ? u - 1 : u;
    if (((Math.abs(a) - 0.108) / 0.074) ** 2 + ((v + 0.2) / 0.3) ** 2 < 1) return { m: P.Void, tone: 0 };
    if (Math.abs(a) < 0.034 && v < -0.42) return { m: P.Void, tone: 0 };
    if (Math.abs(a) < 0.19 && v > 0.08 && v < 0.27) return { dk: 0.12 };
    if (hash(seed, 3) > 0.45 && Math.abs(a - crack * 0.5 - 0.05 * Math.sin(v * 9)) < 0.014 && v > 0.1) return { dk: -0.34 };
    if (hash(seed, 4) > 0.72 && ((a + 0.27) / 0.07) ** 2 + ((v - 0.35) / 0.26) ** 2 < 1) return { m: P.Void, tone: 0 };
    return Math.abs(Math.abs(a) - 0.25) < 0.05 && v < 0.15 && v > -0.35 ? { dk: -0.12 } : noise(u * 9 + seed, v * 3, 5) > 0.7 ? { dk: -0.1 } : null;
  } });
  o.lump(dome, plus(c, F, -0.14 * r, 0, 0.14 * r), F, [1.12 * r, 0.88 * r, 0.9 * r], { nu: 22, nv: 12 });
  const face = o.piece(P.Old, group, { dk: dk - 0.02, paint: (u, v) => { const a = u > 0.5 ? u - 1 : u; if (Math.abs(a) < 0.05 && v > 0.25) return { m: P.Void, tone: 0 }; if (v < -0.12 && Math.abs(a) < 0.3) { const k = Math.floor((a + 0.5) * 17); return k % 2 || hash(seed, k) < gap * 0.4 ? { m: P.Void, tone: 1 } : { dk: 0.12 }; } return null; } });
  o.lump(face, plus(c, F, 0.5 * r, 0, -0.62 * r), F, [0.5 * r, 0.5 * r, 0.46 * r], { nu: 16, nv: 8 });
  for (const y of [1, -1]) { const k = o.piece(P.Old, group, { dk: dk + 0.05 }); o.tube(k, [plus(c, F, 0.78 * r, y * 0.38 * r, -0.5 * r), plus(c, F, 0.52 * r, y * 0.78 * r, -0.4 * r), plus(c, F, -0.05 * r, y * 0.9 * r, -0.3 * r)], [0.17 * r, 0.19 * r, 0.12 * r], { n: 6 }); }
}

/** An iron band round something: old, riveted, rust eaten in from its edges and out of its rivets. */
function band(o: Figure, group: string, c: V3, u: V3, v: V3, up: V3, high: number, seed: number): void {
  const R = (len(u) + len(v)) / 2, n = 28, s = o.piece(P.Iron, group, { dk: 0.04, paint: (a, k) => {
    const x = a * TAU * R, r = noise(x * 0.32 + seed * 5, k * 1.4 + seed, 7);
    if (k < 0.16) return { dk: 0.16 };
    if (r > 0.62 - (k > 0.8 ? 0.14 : 0)) return { m: P.Rust, dk: r > 0.76 ? -0.12 : 0.02 };
    return k > 0.84 ? { dk: -0.2 } : null;
  } });
  const rows = [1, 0.6, -0.6, -1].map((h, i) => Array.from({ length: n + 1 }, (_, j) => { const a = (j / n) * TAU, fat = i === 1 || i === 2 ? 1.03 : 1; return add(add(c, mul(up, (h * high) / 2)), add(mul(u, Math.cos(a) * fat), mul(v, Math.sin(a) * fat))); }));
  o.net(s, rows, (i, j) => [j / n, i / 3], { closed: true });
  const m = Math.max(5, Math.round((R * TAU) / 6.5));
  for (let i = 0; i < m; i++) { const a = ((i + 0.3 * hash(seed, i)) / m) * TAU, d = add(mul(u, Math.cos(a) * 1.05), mul(v, Math.sin(a) * 1.05)); o.mark(s, add(c, d), P.Iron, 6, { n: norm(d) }); }
}
/** A chain along points: its links by turns flat and on edge, each a loop of old iron. */
function chain(o: Figure, group: string, pts: readonly V3[], size: number, face: V3): void {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + len(sub(pts[i], pts[i - 1])));
  const at = (d: number): V3 => { let i = 1; while (i < pts.length - 1 && L[i] < d) i++; return lerp3(pts[i - 1], pts[i], clamp((d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]))); };
  const pitch = size * 1.5, n = Math.floor(L[L.length - 1] / pitch);
  for (let i = 0; i < n; i++) {
    const c = at((i + 0.5) * pitch), t = norm(sub(at((i + 1) * pitch), at(i * pitch))), out = norm(sub(face, mul(t, dot(face, t))), [0, 0, 1]), side = cross(t, out), wide = i % 2 ? out : side;
    const s = o.piece(P.Iron, group, { bold: 1.15, dk: i % 2 ? -0.1 : 0.1, paint: (u) => (hash(i, Math.floor(u / 2), 5) > 0.66 ? { m: P.Rust } : null) });
    o.tube(s, Array.from({ length: 9 }, (_, j) => { const a = (j / 8) * TAU; return add(c, add(mul(t, Math.cos(a) * size), mul(wide, Math.sin(a) * size * 0.58))); }), Array.from({ length: 9 }, () => size * 0.27), { n: 5, caps: false });
  }
}
/** HUNDREDS OF BONES: short ones laid over a lump, side by side and across each other, over the dark between them. `skip`: where there are none. */
function heap(o: Figure, group: string, c: V3, F: F3, R: V3, n: number, r: number, seed: number, dk = 0, skip?: (d: V3) => boolean): void {
  const base = o.piece(P.Old, group, { dk: dk - 0.34, paint: skip ? (u, v) => { const k = Math.sqrt(Math.max(0, 1 - v * v)); return skip([k * Math.cos(u * TAU), k * Math.sin(u * TAU), v]) ? { gone: true } : null; } : undefined, inside: P.Old, insideDk: -0.1 });
  o.lump(base, c, F, mul(R, 0.9), { nu: 24, nv: 12 });
  for (let i = 0; i < n; i++) {
    const z = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + hash(seed, i) * 0.5, k = Math.sqrt(1 - z * z), d: V3 = [k * Math.cos(a), k * Math.sin(a), z];
    if (skip && skip(d)) continue;
    const p = plus(c, F, d[0] * R[0], d[1] * R[1], d[2] * R[2]), nrm = norm(plus([0, 0, 0], F, d[0] / R[0], d[1] / R[1], d[2] / R[2])), e = norm(cross(F[2], nrm), F[1]), g = cross(nrm, e);
    const w = (hash(seed, i, 1) - 0.5) * 1.5 + (hash(seed, i, 2) > 0.82 ? 1.2 : 0), way = add(mul(e, Math.cos(w)), mul(g, Math.sin(w))), L = r * (3.2 + 2.6 * hash(seed, i, 3));
    const bend = mul(nrm, -L * L * 0.012);
    longBone(o, group, add(add(p, mul(way, -L)), bend), add(add(p, mul(way, L)), bend), r * (0.8 + 0.4 * hash(seed, i, 4)), seed * 31 + i, dk + (hash(seed, i, 5) - 0.5) * 0.14);
  }
}

function leg(o: Figure, n: 'L' | 'R', hip: V3, knee: V3, ankle: V3, heelAt: V3, toeAt: V3): void {
  const up = (p: V3): V3 => [p[0], p[1], Math.max(0, p[2])], heel = up(heelAt), toe = up(toeAt), fwd = norm(sub(toe, heel), [1, 0, 0]), out = norm(cross([0, 0, 1], fwd)), k = n === 'L' ? 1 : 2;
  o.part = `thigh${n}`;
  sheaf(o, o.part, add(hip, [0, 0, 1]), knee, 4.7, 5, 1.75, k + 40);
  o.part = `shin${n}`;
  sheaf(o, o.part, add(knee, [0, 0, -1]), add(ankle, [0, 0, 0.5]), 4.1, 5, 1.55, k + 50, -0.03);
  const t = norm(sub(ankle, knee)), kb = add(knee, mul(t, 2.4));
  band(o, `kb${n}`, kb, mul(norm(cross(t, out)), 4.3), mul(norm(sub(out, mul(t, dot(out, t)))), 4.3), mul(t, -1), 2.6, k);
  // the knee: its cap, broad and three-cornered, over the two knuckles of the thigh
  o.part = `thigh${n}`;
  const cap = o.piece(P.Old, `knee${n}`, { dk: 0.07, paint: (u, v) => (Math.abs(v - 0.1 - 0.3 * Math.cos(u * TAU)) < 0.09 ? { dk: -0.2 } : null) });
  o.lump(cap, add(knee, add(mul(fwd, 3.6), [0, 0, 0.6])), waysOf(fwd, [0, 0, 1]), [1.5, 2.7, 2.9]);
  // the foot: a heel bone, the arch, five long toes
  o.part = `foot${n}`;
  const h = o.piece(P.Old, o.part, {});
  o.tube(h, [add(heel, add(mul(fwd, -0.8), [0, 0, 1.6])), add(lerp3(heel, toe, 0.2), [0, 0, 2.3]), add(lerp3(heel, toe, 0.42), [0, 0, 3.3])], [1.7, 1.9, 2.3], { n: 9 });
  for (let i = 0; i < 5; i++) {
    const w = i - 2, a = add(add(lerp3(heel, toe, 0.4), mul(out, w * 1.35)), [0, 0, 2.4 - Math.abs(w) * 0.25]), b = add(add(toe, mul(out, w * 1.9)), add(mul(fwd, -Math.abs(w - 0.5) * 0.9), [0, 0, 0.95])), m = add(lerp3(a, b, 0.6), [0, 0, 0.5]);
    longBone(o, o.part, a, m, 1.0, k * 60 + i, i % 2 ? -0.1 : 0.04, [false, true]);
    const tip = o.piece(P.Old, o.part, { dk: i % 2 ? -0.05 : 0.08 });
    o.tube(tip, [m, b], [0.95, 0.7], { n: 7 });
  }
}

/** THE SKELETON IT HAULS OUT OF THE FLOOR to throw (its joints: action_f4_fx.ts): the prison's own dead, its skull lolling. */
function carried(o: Figure, t: number): void {
  const r = heldRag(t);
  if (!r) return;
  const j = jointsOf(r), { cf, cl, cu } = r;
  o.part = 'held';
  const rod = (a: V3, b: V3, k: number, dk = 0): void => { const s = o.piece(P.Bone, 'held', { dk }); o.tube(s, [a, lerp3(a, b, 0.12), lerp3(a, b, 0.5), lerp3(a, b, 0.88), b], [k * 1.35, k, k * 0.82, k, k * 1.4], { n: 7 }); };
  skullOf(o, 'heldskull', j.skull, j.face, 4.6);
  for (let i = 0; i < 9; i++) { const c = lerp3(r.neck, j.pelvis, (i + 0.5) / 9), s = o.piece(P.Bone, 'held', { dk: i % 2 ? -0.12 : 0.03 }); o.tube(s, [add(c, mul(cu, 0.8)), add(c, mul(cu, -0.8))], [1.25, 1.2], { n: 7 }); }
  for (let i = 0; i < 4; i++) for (const y of [1, -1]) {
    const c = add(r.neck, mul(cu, -2.4 - i * 2.3)), W = [3.4, 4.2, 4.2, 3.5][i], s = o.piece(P.Bone, 'held', {});
    o.tube(s, Array.from({ length: 8 }, (_, k) => { const th = 0.35 + ((Math.PI - 0.35) * k) / 7; return add(c, add(add(mul(cf, (Math.cos(th) + 0.7) * 2.7), mul(cl, y * W * Math.sin(th))), mul(cu, -1.1 * (1 + Math.cos(th)) * 0.5))); }), Array.from({ length: 8 }, () => 0.62), { n: 6 });
  }
  const pel = o.piece(P.Bone, 'held', { dk: -0.03 });
  o.lump(pel, j.pelvis, [cf, cl, cu], [1.7, 3.4, 2.1]);
  for (let k = 0; k < 2; k++) {
    rod(j.sh[k], j.el[k], 0.85); rod(j.el[k], j.hand[k], 0.75, -0.04); rod(j.hip[k], j.knee[k], 1.0); rod(j.knee[k], j.ankle[k], 0.85, -0.04); rod(j.ankle[k], j.toe[k], 0.75);
    const w = norm(sub(j.hand[k], j.el[k]));
    for (let i = -1; i <= 1; i++) { const s = o.piece(P.Bone, 'held', { dk: i ? -0.08 : 0.04 }); o.tube(s, [j.hand[k], add(j.hand[k], add(mul(w, 2.6), mul(cf, i * 0.9)))], [0.65, 0.4], { n: 5 }); }
  }
}
const skullOf = (o: Figure, g: string, c: V3, F: readonly V3[], r: number): void => skull(o, g, c, F as unknown as F3, r, 7, 0.08);

/** HIM, at a moment, seen from side `v`. */
export function golem(m: Moment, v: number, held = false): Figure {
  const o = new Figure(), { s, q } = m, C = s.chest as F3, [cf, cl, cu] = C, H = s.hips as F3;
  const S = SIDES[v], h = Math.sqrt(3) / 2, eye: V3 = [S.f[1] * h, S.l[1] * h, 0.5];
  const lit = 1 - clamp(q.out), burn = clamp(q.draw) * lit;
  leg(o, 'L', s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL);
  leg(o, 'R', s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR);

  // --- THE HIPS AND THE WAIST: a mass of short bones, two iron bands round it, a chain's end hanging ---
  const pel = plus(s.pelvis, H, 0, 0, 1.5), be = s.belly as F3, belly = lerp3(s.waist, s.ribs, 0.4);
  o.part = 'hips';
  heap(o, 'hips', pel, H, [B.pelvisDeep + 1, B.pelvisHalf + 1.5, 5.5], 34, 1.2, 41, -0.04);
  band(o, 'belt', plus(pel, H, 0, 0, 2.4), mul(H[0], B.pelvisDeep + 1.7), mul(H[1], B.pelvisHalf + 2.2), H[2], 3.6, 3);
  o.part = 'belly';
  heap(o, 'belly', belly, be, [B.waistDeep + 1.4, B.waistHalf + 2, 6], 30, 1.25, 61, -0.05);
  band(o, 'cinch', plus(belly, be, 0, 0, 1.2), mul(be[0], B.waistDeep + 2.0), mul(be[1], B.waistHalf + 2.6), be[2], 2.8, 5);

  // --- THE CAGE: a hulk of bones behind, open before; great ribs all round it; the fire within ---
  o.part = 'trunk';
  const cc = plus(s.ribs, C, -1.2, 0, B.chest * 0.42), R: V3 = [B.ribDeep + 1.4, B.ribHalf + 1.8, B.chest * 0.72];
  const open = (d: V3): boolean => d[0] > 0.16 && Math.abs(d[1]) < 0.8 && d[2] > -0.82 && d[2] < 0.8;
  heap(o, 'trunk', cc, C, R, 86, 1.3, 51, -0.06, open);
  // the backbone down it, each joint with its spur
  for (let i = 0; i < 6; i++) {
    const a = (0.72 - i * 0.29) * 1.25, p = plus(cc, C, -Math.cos(a) * (R[0] + 0.8), 0, Math.sin(a) * (R[2] + 0.4)), t: V3 = norm(plus([0, 0, 0], C, Math.sin(a) * R[0], 0, Math.cos(a) * R[2]));
    const d = o.piece(P.Old, 'spine', { dk: 0.02 }), n = norm(sub(p, cc));
    o.tube(d, [add(p, mul(t, 1.5)), p, add(p, mul(t, -1.5))], [2.3, 1.7, 2.3], { n: 10 });
    const sp = o.piece(P.Old, 'spur', { dk: 0.08 });
    o.tube(sp, [add(p, mul(n, 1.4)), add(add(p, mul(n, 3.6)), mul(t, -1.1))], [1.1, 0.7], { n: 7 });
  }
  const RIBS = [[2.6, 0.93, 0.6], [6.4, 1.04, 0.5], [10.2, 1.08, 0.46], [14.0, 1.03, 0.5], [17.6, 0.9, 0.62]] as const;
  RIBS.forEach(([down, w, gap], i) => {
    for (const y of [1, -1]) {
      const c = plus(s.neck, C, -1.8, 0, -down), pts: V3[] = [], n = 14, dp = R[0] * w + 0.6, wd = R[1] * w + 0.4, g = gap + 0.1 * hash(i, y + 3);
      for (let k = 0; k <= n; k++) { const th = g + ((Math.PI - g) * k) / n; pts.push(plus(c, C, dp * Math.cos(th), y * wd * Math.sin(th), -2.6 * (1 + Math.cos(th)) * 0.5)); }
      let L = 0;
      for (let k = 0; k < n; k++) L += len(sub(pts[k + 1], pts[k]));
      const rib = o.piece(P.Old, `rib${i}`, { dk: 0.03, paint: old(i * 3 + y + 90, L) });
      o.tube(rib, pts, pts.map((_, k) => 1.42 - 0.3 * Math.abs(k / n - 0.55) + (k === 0 ? 0.25 : 0)), { n: 9 });
    }
  });
  // THE FIRE: torn tongues, deep pink at their edges, gold at the heart, standing on the cage's floor; it breathes with him and flares as he winds up
  if (burn > 0.02) {
    const floor = plus(cc, C, R[0] * 0.3, 0, -R[2] * 0.72), big = 0.62 + 0.5 * burn, t = m.t * TAU;
    o.fires.push({ p: plus(cc, C, R[0] * 0.42, 0, -1), r: 15 + 11 * burn, k: 0.75 + 0.55 * burn });
    const F = [[0, 0, 1.0, 5.2, 0], [0.5, 4.2, 0.86, 4.3, 1], [0.5, -4.4, 0.9, 4.4, 1], [-1.8, 7.6, 0.62, 3.2, 2], [-1.8, -7.8, 0.66, 3.2, 2], [2.4, 1.9, 0.66, 3.6, 3], [2.4, -2.3, 0.58, 3.4, 3], [3.6, 0, 0.4, 3.3, 4]] as const;
    F.forEach(([x, y, tall, r, layer], i) => {
      const f = o.piece(P.Flame, 'fire', { glow: true, noShade: true, paint: (u, a) => {
        const k = u / (R[2] * 1.75 * tall * big), e = noise(u * 0.45 - m.t * 7 + i * 5, a * 5 + i, 71);
        const heat = [3.1, 4.0, 3.7, 2.6, 5.4][layer] + (layer === 0 ? 1.0 : 1.3) * (0.55 - k) * 2 + (e - 0.5) * 2.2 + (burn - 0.5) * 1.6;
        if (k > 0.55 && e < (k - 0.55) * 1.3) return { gone: true };
        return { tone: Math.round(clamp(heat, layer > 3 ? 4 : 1, 6)) };
      } });
      const pts: V3[] = [], rr: number[] = [], up = R[2] * 1.75 * tall * big;
      for (let k = 0; k <= 7; k++) { const g = k / 7, sw = Math.sin(t * (1 + (i % 2)) + i * 1.9 - g * 4) * 1.5 * g; pts.push(add(floor, plus([0, 0, 0], C, x - g * 1.4, y * (1 - 0.35 * g) + sw, g * up))); rr.push(r * big * [0.72, 1, 1.02, 0.9, 0.7, 0.48, 0.26, 0.06][k]); }
      o.tube(f, pts, rr, { n: 12, flat: [cf, 0.5] });
    });
    // embers off it
    for (let i = 0; i < 7; i++) { const g = (m.t * 0.9 + hash(i, 1, 5)) % 1; if (hash(i, 2, 5) > burn + 0.15) continue; const e = o.piece(P.Flame, 'spark', { glow: true, air: true, bold: 1.4, paint: () => ({ tone: g < 0.5 ? 4 : 2 }) }), p = plus(cc, C, R[0] * (0.95 + 0.3 * hash(i, 3, 5)), (hash(i, 4, 5) - 0.5) * 17, -4 + g * 20); o.tube(e, [p, add(p, [0, 0, 1.5 - g])], [0.5, 0.3], { n: 5 }); }
    const toward = dot(cf, eye) > -0.1 ? 1 : 0.35, fp = plus(cc, C, R[0] * 0.8, 0, -1.5);
    o.hearths.push({ p: fp, r: 40 + 28 * burn, a: (0.22 + 0.3 * burn) * toward, c: '#ff3a78' });
    if (toward === 1) o.hearths.push({ p: fp, r: 14 + 12 * burn, a: 0.18 + 0.3 * burn, c: '#ffb070' });
  }
  // the chain: down off his right shoulder, under the cage, round the waist, its end hanging at his left hip
  o.part = 'chain';
  const sway = Math.sin(m.wind * TAU) * 0.8;
  chain(o, 'chain', [plus(s.shoulderR, C, 5.6, 2.2, 1.5), plus(cc, C, R[0] * 0.98, -9.6, -3.5), plus(cc, C, R[0] * 1.02, -5.2, -R[2] * 0.86), plus(belly, be, B.waistDeep + 2.8, -1.5, 2.6), plus(belly, be, B.waistDeep + 1.4, 6.4, -1.0), plus(pel, H, 6.4, B.pelvisHalf - 0.4, 3.2)], 1.7, cf);
  chain(o, 'chain', [plus(pel, H, 7.6, B.pelvisHalf - 1.2, 3.4), plus(pel, H, 8.4, B.pelvisHalf - 1.0 + sway * 0.4, -3.4), plus(pel, H, 8.0 + sway, B.pelvisHalf - 1.2 + sway, -9.6)], 1.7, cf);
  chain(o, 'chain', [plus(s.shoulderR, C, -5.4, 2.4, 2.0), plus(cc, C, -R[0] * 1.12, -4.5, 3), plus(cc, C, -R[0] * 1.1, 4, -4.5), plus(cc, C, -R[0] * 0.8, 9.5, -R[2] * 0.8)], 1.7, mul(cf, -1));

  // --- THE RIDGE: shoulder to shoulder over the top of the cage, bones and dead skulls turned every way ---
  const mass = (n: 'L' | 'R'): V3 => { const y = n === 'L' ? 1 : -1; return plus(n === 'L' ? s.shoulderL : s.shoulderR, C, -0.8, y * -1.2, 2.6); };
  for (const n of ['L', 'R'] as const) {
    const y = n === 'L' ? 1 : -1, c = mass(n);
    o.part = `smass${n}`;
    heap(o, o.part, c, C, [6.6, 6.6, 5.6], 26, 1.35, n === 'L' ? 71 : 72, -0.02);
    // (skulls: forward, left, up; how big; the way each looks: turned, nodded, tilted)
    const pile = [[2.0, 1.4, 5.9, 4.2, 38, -8, 10], [-3.4, 3.6, 4.7, 3.7, 128, 12, -16], [4.9, 4.4, 1.9, 3.6, 62, -26, 24], [-1.8, -2.8, 6.2, 3.4, -78, 18, 8]] as const;
    pile.forEach(([a, b, u, r, yaw, nod, tilt], j) => {
      if (n === 'R' && j === 0 && m.bare) return;
      o.part = `sk${n}${j}`;
      skull(o, o.part, plus(c, C, a, y * b, u), turned(C, y * yaw, nod, y * tilt), r, (n === 'L' ? 10 : 20) + j);
    });
  }
  o.part = 'ridge';
  const nk = s.neck;
  const RIDGE = [[2.6, 6.0, 1.7, 3.8, 74, 14, -12], [4.6, 1.9, 0.6, 3.5, 112, -30, 20], [3.4, -3.0, 1.9, 3.7, -64, 20, 14], [1.6, -7.2, 1.5, 3.5, -122, -6, -18], [-2.2, 3.6, 3.5, 3.6, 158, 10, 12], [-2.6, -1.6, 4.0, 3.7, -146, -14, -10], [-3.4, -6.4, 2.6, 3.3, 170, 22, 6], [-3.6, 7.6, 2.2, 3.2, 100, -10, 26]] as const;
  RIDGE.forEach(([a, b, u, r, yaw, nod, tilt], j) => { o.part = `rk${j}`; skull(o, o.part, plus(nk, C, a, b, u), turned(C, yaw, nod, tilt), r, 30 + j, -0.02); });
  o.part = 'ridge';
  [[[5.6, 9.4, 0.2], [4.8, -2.4, -0.6]], [[5.2, 3.0, -1.4], [4.0, -10.2, 1.0]], [[-5.8, 10.4, 1.4], [-5.4, -2.0, 2.0]], [[-5.0, 3.2, 0.4], [-5.8, -10.0, 1.8]], [[0.4, 8.4, 4.4], [-0.4, -0.8, 5.6]], [[-0.6, 1.6, 6.0], [0.8, -8.8, 4.6]]].forEach(([a, b], i) => longBone(o, 'ridge', plus(nk, C, ...(a as [number, number, number])), plus(nk, C, ...(b as [number, number, number])), 1.4, 200 + i, i % 2 ? -0.06 : 0.02));

  // --- THE ARMS ---
  for (const n of ['L', 'R'] as const) {
    const L = n === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hand = L ? s.handL : s.handR, fore = norm(sub(hand, el), [0, 0, -1]), up = norm(sub(el, sh)), k = L ? 5 : 6;
    o.part = `uarm${n}`;
    sheaf(o, o.part, sh, el, L ? 4.5 : 3.9, L ? 5 : 4, L ? 1.7 : 1.6, k);
    // the elbow: the spur of the forearm's own bone behind it, the joint's two wheels
    o.part = `farm${n}`;
    const hinge = norm(cross(up, fore), cl), back = norm(sub(up, fore), mul(cf, -1));
    for (const y of [-1, 1]) { const e = o.piece(P.Old, `elbow${n}`, { dk: y > 0 ? 0.06 : -0.05 }); o.tube(e, [add(el, mul(hinge, y * 0.4)), add(el, mul(hinge, y * 3.3))], [2.3, 2.7], { n: 10 }); }
    const spur = o.piece(P.Old, `elbow${n}`, { dk: 0.08 });
    o.tube(spur, [add(el, mul(fore, 2)), add(el, mul(back, 1.6)), add(el, add(mul(back, 3.8), mul(up, 0.6)))], [2.0, 2.0, 1.2], { n: 8 });
    sheaf(o, o.part, add(el, mul(fore, 1)), add(hand, mul(fore, L ? 1 : -1)), L ? 5.6 : 4.0, L ? 6 : 4, L ? 1.8 : 1.6, k + 2);
    const x = norm(cross(fore, [0.1, 0.2, 1])), y2 = cross(fore, x);
    if (L) band(o, 'aband', lerp3(el, hand, 0.5), mul(x, 5.9), mul(y2, 5.9), mul(fore, -1), 3.2, 8);
    else band(o, 'wband', lerp3(el, hand, 0.8), mul(x, 4.2), mul(y2, 4.2), mul(fore, -1), 2.2, 9);
    if (L) {
      // THE CLUB: skulls driven together on the end of the arm, a band and a chain round their throats
      o.part = 'club';
      const c = add(hand, mul(fore, 7.6)), e1 = norm(cross(fore, Math.abs(fore[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = cross(fore, e1);
      const spots = [[3.2, 0, 0], [0.7, 4, 1], [0.2, 76, 1], [0.8, 148, 1], [0.1, 219, 1], [0.6, 291, 1], [-3.2, 38, 0.92], [-3.0, 110, 0.9], [-3.3, 184, 0.92], [-3.0, 256, 0.9], [-3.2, 326, 0.9]] as const;
      spots.forEach(([a, deg, far], j) => {
        const out = add(mul(e1, Math.cos(deg * D)), mul(e2, Math.sin(deg * D))), p = add(add(c, mul(fore, a)), mul(out, 4.9 * far)), look = j === 0 ? fore : norm(add(mul(out, 1), mul(fore, 0.45 - (j > 5 ? 0.6 : 0))));
        skull(o, `club${j}`, p, turned(waysOf(look, Math.abs(dot(look, fore)) > 0.8 ? out : mul(fore, j % 3 === 1 ? 1 : -1)), 0, 0, (hash(j, 9) - 0.5) * 90), j === 0 ? 5.0 : j > 5 ? 3.9 : 4.6 + hash(j, 2) * 0.6, 50 + j, 0.02);
      });
      band(o, 'clubband', add(hand, mul(fore, 1.6)), mul(e1, 6.3), mul(e2, 6.3), mul(fore, -1), 2.6, 11);
    } else {
      // THE HAND: a real one, great and thin: the wrist's small bones, four fingers of three joints, a thumb, half closed
      o.part = 'fist';
      const to = held ? 0.95 : 0.55, pal = norm(sub(cl, mul(fore, dot(cl, fore)))), wide = cross(pal, fore);
      for (let i = 0; i < 4; i++) { const w = o.piece(P.Old, 'wrist', { dk: i % 2 ? -0.1 : 0.04 }); o.lump(w, add(add(hand, mul(wide, (i - 1.5) * 1.5)), mul(fore, i % 2 ? 0.4 : -0.4)), waysOf(fore, wide), [1.3, 1.1, 1.0], { nu: 8, nv: 5 }); }
      for (let i = 0; i < 4; i++) {
        const w = i - 1.5, base = add(add(hand, mul(wide, w * 1.75)), mul(fore, 1)), kn = add(add(base, mul(fore, 3.6)), mul(wide, w * 0.35)), bend1 = norm(add(mul(fore, 1), mul(pal, to))), j1 = add(kn, mul(bend1, 3.0)), bend2 = norm(add(mul(fore, 1 - to), mul(pal, to * 1.7))), j2 = add(j1, mul(bend2, 2.3));
        longBone(o, 'fist', base, kn, 0.95, 300 + i, i % 2 ? -0.1 : 0.03, [false, true]);
        for (const [a, b, r] of [[kn, j1, 0.95], [j1, j2, 0.8]] as const) { const f = o.piece(P.Old, 'fist', { dk: i % 2 ? -0.08 : 0.06 }); o.tube(f, [a, lerp3(a, b, 0.5), b], [r * 1.15, r * 0.8, r * 1.1], { n: 7 }); }
      }
      const tb = add(add(hand, mul(wide, 2.6)), mul(fore, 0.4)), tm = add(tb, add(mul(wide, 1.8), add(mul(fore, 2.0), mul(pal, 1.2)))), th = o.piece(P.Old, 'fist', { dk: 0.08 });
      o.tube(th, [tb, tm, add(tm, add(mul(fore, 2.0), mul(pal, 1.4 + to)))], [1.05, 0.95, 0.7], { n: 7 });
    }
  }
  return o;
}

const MOVES: Record<string, MobMove> = { stand: GOLEM.stand, walk: GOLEM.walk, attack: HURL_GOLEM.attack, throw: HURL_GOLEM.more!.throw, slam: GOLEM.more!.slam, reel: GOLEM.reel, dying: GOLEM.dying };
export const golemMoment = (which: string, t: number): Moment => momentOf(GOLEM, MOVES[which], t);
export function golemAt(which: string, t: number, v: number): Figure {
  const m = golemMoment(which, t), has = which === 'throw' && heldRag(t) !== null, o = golem(m, v, has);
  if (has) carried(o, t);
  return o;
}
export function paintGolem(which: string, t: number, v: number, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } { return paintPicked(golemAt(which, t, v), v, CHAMPION_LOOK, how); }
void step;
