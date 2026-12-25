// THE FIREPOT THROWER AS HE PICKED HIM, PAINTED PROPERLY (docs/audit/2026-12-24/briefs/monsters-as-picked.md, number 4).
// October (docs/mockups/act1_cult): known by A RACK OF POTS ON ITS BACK: a stooped cultist in the violet robe girded with the pink cord, his shins bound in rags; a wooden
// frame of two poles and three bars; six clay pots in two rows of three, each with its rag; one lit pot swinging from a sling in his fist; his own pots go off as he
// falls. Body, poses, times are October's (act1_cultists.ts FIREPOT_THROWER, his big lob action_f6_cult.ts BLAZE_THROWER), dressed moment by moment.
import { POTS_BODY as B, POTS_DIES, SLING_LONG, lagOf, slungPot } from './act1_cultists';
import { BLAZE_THROWER, LOB_HIT } from './action_f6_cult';
import { momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { SIDES } from './dead_solid';
import type { Picture } from './dead_solid';
import { C, CULT_LOOK, TAU, cowled, hand, robe, sleeve, waysOf } from './cult_picked';
import type { F3, Hoop } from './cult_picked';
import { Figure, add, clamp, cross, dot, hash, len, lerp3, mul, noise, norm, paintPicked, plus, step, sub } from './picked_solid';
import type { V3 } from './picked_solid';

const WALL = { tall: [0, 0.16, 0.5, 0.95, 1.35, 1.62, 1.78, 1.98, 2.1], wide: [0.52, 0.72, 0.96, 1.0, 0.84, 0.56, 0.5, 0.64, 0.6] } as const;
/** A FIREPOT: a round belly, a drawn-in neck, a lip; its rag stuffed in and hanging over; its fuse. Standing on `c` (its foot), `up` its way. `lit`: burning (0 cold). */
function pot(o: Figure, group: string, c: V3, up: V3, face: V3, r: number, seed: number, lit: number, t: number, fire = true): void {
  const F = waysOf(face, up), { tall, wide } = WALL;
  const s = o.piece(C.Clay, group, { dk: (hash(seed, 1) - 0.5) * 0.1, paint: (u, v) => {
    const h = u / r;
    // (two lines scratched round its shoulder; soot above; a crack)
    if (h > 1.28 && h < 1.42) return { dk: -0.2 };
    if (h > 1.55) return { dk: -0.12 };
    if (Math.abs(v - hash(seed, 2) - 0.05 * Math.sin(u * 2)) < 0.022 && h > 0.4 && h < 1.2) return { dk: -0.26 };
    return noise(u * 0.8 + seed * 3, v * 7, 9) > 0.7 ? { dk: -0.1 } : null;
  } });
  o.tube(s, tall.map((h) => add(c, mul(F[2], h * r))), wide.map((w) => w * r), { n: 18 });
  const top = add(c, mul(F[2], 2.05 * r)), rag = o.piece(C.Linen, group, { dk: -0.02 }), hang = hash(seed, 4) * TAU;
  o.lump(rag, add(top, mul(F[2], 0.12 * r)), F, [0.46 * r, 0.46 * r, 0.36 * r], { nu: 10, nv: 6 });
  const over = add(top, add(mul(F[0], Math.cos(hang) * 0.62 * r), mul(F[1], Math.sin(hang) * 0.62 * r)));
  o.tube(rag, [add(top, mul(F[2], 0.2 * r)), add(over, mul(F[2], 0.12 * r)), add(over, [0, 0, -0.75 * r])], [0.3 * r, 0.26 * r, 0.12 * r], { n: 6, flat: [F[2], 0.6] });
  const f0 = add(top, mul(F[2], 0.4 * r)), f1 = add(f0, add(mul(F[2], 0.5 * r), mul(F[0], 0.18 * r)));
  if (lit <= 0.05) { const w = o.piece(C.Linen, group, { dk: -0.1 }); o.tube(w, [f0, f1], [0.3, 0.22], { n: 5 }); return; }
  if (!fire) return;
  // (burning: a small torn flame, pink at its edge, gold at its heart; its sparks)
  for (const [k, big] of [[0, 1], [1, 0.62], [2, 0.34]] as const) {
    const g = o.piece(C.Flame, 'fuse', { glow: true, noShade: true, behind: 3 - 1.5 * k, paint: () => ({ tone: [2, 4, 6][k] }) }), tallest = (2.6 + 2.4 * lit) * big, sw = Math.sin(t * 19 + seed) * 0.6;
    o.tube(g, [add(f0, mul(F[2], -0.3)), add(f0, [sw * 0.3, 0, tallest * 0.45]), add(f0, [sw, sw * 0.4, tallest])], [(0.85 + 0.35 * lit) * big, (0.75 + 0.3 * lit) * big, 0.14], { n: 8 });
  }
  for (let i = 0; i < 4; i++) { const k = (t * 2.6 + i / 4 + seed * 0.1) % 1, a = hash(i, Math.floor(t * 2.6 + i / 4), seed) * TAU, p = add(f0, [Math.cos(a) * 4 * k, Math.sin(a) * 4 * k, 3 + 3 * k - 5 * k * k]), e = o.piece(C.Flame, 'spark', { air: true, glow: true, bold: 1.6, paint: () => ({ tone: k < 0.5 ? 5 : 3 }) }); o.tube(e, [p, add(p, [0, 0, 0.7])], [0.42, 0.3], { n: 5 }); }
  o.fires.push({ p: add(f0, [0, 0, 1.6]), r: 9 + 6 * lit, k: 0.62 + 0.4 * lit });
  o.hearths.push({ p: add(f0, [0, 0, 1.2]), r: 11 + 8 * lit, a: 0.22 + 0.16 * lit, c: '#ff8a5a' });
}

/** A PIECE OF ONE, broken out of its wall between two heights and so far round: bent as the pot was, its scratched line on it, dark within. Its middle at `c`; F: along the wall,
 *  up the wall, out of it. */
function shard(o: Figure, group: string, c: V3, F: F3, r: number, seed: number, air = false): void {
  const h0 = 0.12 + 1.0 * hash(seed, 1, 61), h1 = Math.min(2.08, h0 + 0.5 + 0.35 * hash(seed, 2, 61)), round = 0.9 + 0.7 * hash(seed, 3, 61), N = 6, at = (h: number): number => { let i = 0; while (i < WALL.tall.length - 2 && WALL.tall[i + 1] < h) i++; const k = (h - WALL.tall[i]) / (WALL.tall[i + 1] - WALL.tall[i]); return WALL.wide[i] + (WALL.wide[i + 1] - WALL.wide[i]) * k; };
  const s = o.piece(C.Clay, group, { air, inside: C.Clay, insideDk: -0.3, dk: (hash(seed, 4, 61) - 0.5) * 0.14, paint: (h) => (h > 1.28 && h < 1.42 ? { dk: -0.2 } : h > 1.55 ? { dk: -0.12 } : null) }), mid = at((h0 + h1) / 2), rows: V3[][] = [];
  for (let i = 0; i <= N; i++) rows.push(Array.from({ length: N + 1 }, (_, j) => { const y = i / N, x = j / N - 0.5, cut = 1 - 0.45 * Math.abs(x) * hash(seed, i > 3 ? 6 : 5, 61) * 2, h = (h0 + h1) / 2 + (y - 0.5) * (h1 - h0) * cut, a = x * round * (1 - 0.3 * hash(seed, 7, 61) * y), w = at(h); return plus(c, F, Math.sin(a) * w * r, (h - (h0 + h1) / 2) * r, (Math.cos(a) * w - mid) * r + 0.35); }));
  o.net(s, rows, (i, j) => [h0 + ((h1 - h0) * i) / N, j / N]);
}

/** THE POT IN THE AIR, turning over (`k`, 0 to 1 once round), its fuse burning: the one out of his sling. Its middle at (0, 0). */
export function potInAir(k: number): Picture {
  const o = new Figure(), a = k * TAU, up = norm([Math.sin(a), 0.2, Math.cos(a)] as V3), r = 3.2;
  o.floorCut = false; o.part = 'pot';
  pot(o, 'pot', mul(up, -1.05 * r), up, [0.3, 1, 0], r, 7, 1.25, k * 2);
  // (the fuse's fire streaming back along the way it came: the picture is turned over for one flying the other way)
  const f0 = mul(up, 1.35 * r);
  for (const [j, w, long, tone] of [[0, 1.5, 15, 2], [1, 1.05, 11, 4], [2, 0.6, 7, 6]] as const) {
    const g = o.piece(C.Flame, 'tail', { air: true, glow: true, noShade: true, behind: -2 * j, paint: (u, x) => (u > long * 0.4 && noise(u * 0.7 - k * 24, x * 5 + j, 71) < (u / long - 0.4) * 1.1 ? { gone: true } : { tone: Math.max(1, Math.round(tone - (u / long) * 1.6)) }) });
    o.tube(g, Array.from({ length: 6 }, (_, i) => { const q = i / 5, sw = Math.sin(k * TAU * 2 - q * 5) * 1.3 * q; return add(f0, [-0.5 * long * q + sw * 0.4, -0.5 * long * q - sw * 0.4, 0.5 * long * q + sw]); }), [0.8, 1, 0.9, 0.7, 0.42, 0.1].map((v) => v * w), { n: 9 });
  }
  return paintPicked(o, 0, CULT_LOOK);
}
/** WHAT IS LEFT OF IT, thrown out over the floor and lying (`k`, 0 to 1): its foot, its neck with the rag still in it, eleven pieces of its wall. */
export function potBroken(k: number): Picture {
  const o = new Figure(), r = 3.4, go = 1 - (1 - k) ** 2.2;
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU + hash(i, 1, 31), far = (3 + 17 * hash(i, 2, 31)) * go + 1.2, h = Math.max(0.3, 22 * hash(i, 3, 31) * 4 * k * (1 - k)), c: V3 = [Math.cos(a) * far, Math.sin(a) * far, h], t = a * 3 + (1 - k) * 7, wild = 1 - k, x: V3 = [Math.cos(t), Math.sin(t), 0];
    o.part = `shard${i}`;
    if (i === 0) { const s = o.piece(C.Clay, o.part, { air: true, dk: -0.05, inside: C.Clay, insideDk: -0.3 }); o.tube(s, [c, add(c, [0, 0, 0.16 * r]), add(c, [0, 0, 0.5 * r])], [0.52 * r, 0.72 * r, 0.94 * r], { n: 14, caps: false }); continue; }
    if (i === 1) { const s = o.piece(C.Clay, o.part, { air: true, dk: -0.04, inside: C.Clay, insideDk: -0.3 }), q = add(c, [0, 0, 0.6 * r]), w = o.piece(C.Linen, o.part, { air: true }); o.tube(s, [q, add(q, mul(x, 0.3 * r)), add(q, mul(x, 0.5 * r)), add(q, mul(x, 0.66 * r))], [0.66 * r, 0.5 * r, 0.62 * r, 0.6 * r], { n: 12 }); o.tube(w, [add(q, mul(x, 0.6 * r)), add(q, add(mul(x, 1.1 * r), [0, 0, -0.45 * r]))], [0.34 * r, 0.16 * r], { n: 7 }); continue; }
    shard(o, o.part, add(c, [0, 0, 0.5]), waysOf(x, norm([wild * Math.sin(i * 2 + 9 * k) + 0.12, wild * Math.cos(i * 3), 1])), r * 1.35, i, true);
  }
  return paintPicked(o, 0, CULT_LOOK, { rim: false });
}

function legs(o: Figure, m: Moment): void {
  const { s } = m;
  for (const n of ['L', 'R'] as const) {
    const L = n === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, up = (p: V3): V3 => [p[0], p[1], Math.max(0, p[2])], heel = up(L ? s.heelL : s.heelR), toe = up(L ? s.toeL : s.toeR), fwd = norm(sub(toe, heel), [1, 0, 0]);
    o.part = `leg${n}`;
    const th = o.piece(C.Rag, o.part, { dk: -0.2 });
    o.tube(th, [hip, lerp3(hip, knee, 0.5), knee], [2.3, 2.1, 1.75], { n: 10 });
    // (the shin bound in strips, one lapping the next, their ends loose)
    const sh = o.piece(C.Rag, o.part, { dk: -0.08, paint: (u, v) => { const k = (u + v * 2.3) % 2.3; return k < 0.55 ? { dk: -0.24 } : k > 1.8 ? { dk: 0.1 } : null; } });
    o.tube(sh, [knee, lerp3(knee, ankle, 0.35), lerp3(knee, ankle, 0.8), ankle], [1.75, 1.95, 1.5, 1.4], { n: 12 });
    const side = norm(cross(sub(ankle, knee), fwd)), e = add(lerp3(knee, ankle, 0.32), mul(side, L ? -1.7 : 1.7)), w = o.piece(C.Rag, o.part, { dk: 0.0 });
    o.tube(w, [e, add(e, add(mul(side, L ? -0.7 : 0.7), [0, 0, -1.4])), add(e, add(mul(side, L ? -0.5 : 0.5), [0, 0, -3]))], [0.4, 0.45, 0.2], { n: 5 });
    // (a shoe of hide tied round with cord)
    o.part = `foot${n}`;
    const f = o.piece(C.Rag, o.part, { dk: -0.17, paint: (u) => (Math.abs(u - 2.4) < 0.4 ? { m: C.Linen, dk: -0.1 } : null) });
    o.tube(f, [add(heel, [0, 0, 1.3]), add(lerp3(heel, toe, 0.35), [0, 0, 1.5]), add(lerp3(heel, toe, 0.75), [0, 0, 1.05]), add(toe, [0, 0, 0.8])], [1.35, 1.5, 1.25, 0.85], { n: 11 });
  }
}

/** THE FRAME: its foot at his hips, its head over his. */
const FRAME = { wide: 7.4, apart: 5.0, pot: 2.5, bars: [0.2, 0.54, 0.9] } as const;
interface Rack { base: V3; top: V3; up: V3; back: V3; left: V3; long: number }
function rackOf(m: Moment): Rack {
  const { s } = m, [cf, cl, cu] = s.chest, back = norm(mul(cf, -1), [-1, 0, 0]);
  const base = add(add(s.pelvis, mul(back, B.pelvisDeep + 1.8)), [0, 0, -1]), top = add(add(s.neck, mul(back, B.ribDeep + 6)), mul(cu, 14));
  return { base, top, up: norm(sub(top, base), [0, 0, 1]), back: norm(sub(back, mul(norm(sub(top, base)), dot(back, norm(sub(top, base)))))), left: cl, long: len(sub(top, base)) };
}
function frame(o: Figure, m: Moment, pots: number): void {
  const { s } = m, K = rackOf(m), at = (k: number, y: number, b = 0): V3 => add(add(lerp3(K.base, K.top, k), mul(K.left, y)), mul(K.back, b)), W = FRAME.wide;
  o.part = 'rack';
  const grain = (seed: number) => (u: number, v: number) => (Math.abs(Math.sin(v * TAU * 1.5 + 0.5 * Math.sin(u * 0.5 + seed))) < 0.16 ? { dk: -0.2 } : noise(u * 0.5 + seed, v * 3, 4) > 0.76 ? { dk: -0.16 } : null);
  for (const y of [1, -1]) {
    const p = o.piece(C.Wood, `pole${y}`, { dk: 0.02, paint: grain(y + 3) });
    o.tube(p, [at(-0.04, y * W), at(0.3, y * W), at(0.65, y * (W + 0.2)), at(0.935, y * (W + 0.1))], [1.0, 1.05, 0.95, 0.95], { n: 9 });
  }
  FRAME.bars.forEach((k, i) => {
    const b = o.piece(C.Wood, `bar${i}`, { dk: 0.06, paint: grain(i + 7) });
    o.tube(b, [at(k, -W - 1.3), at(k, 0, 0.15), at(k, W + 1.3)], [0.8, 0.9, 0.8], { n: 8 });
    // (a shelf for the pots, a second bar behind the first)
    if (i < 2) { const c = o.piece(C.Wood, `bar${i}`, { dk: -0.02, paint: grain(i + 9) }); o.tube(c, [at(k, -W - 0.8, 4.4), at(k, 0, 4.6), at(k, W + 0.8, 4.4)], [0.65, 0.7, 0.65], { n: 7 }); for (const y of [1, -1]) o.tube(c, [at(k, y * W, 0), at(k, y * W, 4.6)], [0.6, 0.6], { n: 6 }); }
    // (lashed where they cross)
    for (const y of [1, -1]) { const q = o.piece(C.Linen, `lash${i}${y}`, { dk: -0.04, paint: (u) => (u % 0.9 < 0.32 ? { dk: -0.24 } : null) }); o.tube(q, [at(k - 0.03, y * W), at(k + 0.03, y * W)], [1.42, 1.42], { n: 9 }); }
  });
  // (what holds it to him: a strap over each shoulder and under the arm)
  o.part = 'strap';
  for (const y of [1, -1]) {
    const sh = y > 0 ? s.shoulderL : s.shoulderR, [cf, cl, cu] = s.chest, p = o.piece(C.Linen, 'strap', { dk: -0.16 }), breast = plus(s.ribs, [cf, cl, cu], B.ribDeep + 2.5, y * B.ribHalf * 0.62, 1);
    o.tube(p, [at(0.66, y * 4, -0.6), plus(sh, [cf, cl, cu], -1.4, -y * 1.6, 3.2), plus(sh, [cf, cl, cu], 1.8, -y * 2.0, 2.6), breast, plus(s.ribs, [cf, cl, cu], 0, y * (B.ribHalf + 2.5), -3.2), at(0.3, y * 5.4, -0.4)], [0.75, 0.85, 0.85, 0.8, 0.75, 0.7], { n: 7 });
  }
  // THE SIX: two rows of three, each on its bars, in order, a hand's breadth between them
  for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
    const i = row * 3 + col;
    if (i >= pots) continue;
    o.part = `pot${i}`;
    const jig = Math.sin(m.wind * TAU * 2 + col + row * 2), foot = add(at(FRAME.bars[row], (col - 1) * FRAME.apart, 2.6), mul(K.up, 0.85 + 0.16 * Math.max(0, jig))), up = norm(add(K.up, mul(K.left, 0.035 * jig)));
    pot(o, o.part, foot, up, K.back, FRAME.pot, 11 + i, 0, m.t);
  }
}

/** HIM, at a moment, seen from side `v`. `which`: the move. */
export function firepot(m: Moment, v: number, which = ''): Figure {
  const o = new Figure(), { s, q } = m, Cf = s.chest as F3, [cf, cl, cu] = Cf, lag = lagOf(m, 1.6, 3.2), lit = 1 - clamp(q.out);
  legs(o, m);
  // --- his robe, girded up to his knees with the cult's cord ---
  const f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), l: V3 = [-f[1], f[0], 0], be = s.belly, waist = add(s.pelvis, mul(s.hips[2], B.waist * 0.6)), kneeMid = lerp3(s.kneeL, s.kneeR, 0.5), spanF = Math.abs(dot(sub(s.kneeL, s.kneeR), f));
  const hemZ = Math.min(s.kneeL[2], s.kneeR[2]) + 0.2, hipC: V3 = [s.pelvis[0], s.pelvis[1], s.pelvis[2] - 1.2], hemC: V3 = [s.pelvis[0] + (kneeMid[0] - s.pelvis[0]) * 0.55, s.pelvis[1] + (kneeMid[1] - s.pelvis[1]) * 0.55, Math.min(hemZ, s.pelvis[2] - 3)];
  const deep = Math.max(B.pelvisDeep + 3.0, spanF / 2 + 2.7), wide = B.pelvisHalf + 3.2;
  const pts: [V3, V3, V3, number][] = [
    [add(s.neck, mul(cu, 0.8)), mul(cf, 3.6), mul(cl, 4.4), 0.1], [lerp3(s.ribs, s.neck, 0.7), mul(cf, B.ribDeep + 2.1), mul(cl, B.shoulderHalf + 0.7), 0.3], [s.ribs, mul(cf, B.ribDeep + 2.0), mul(cl, B.ribHalf + 2.2), 0.5],
    [waist, mul(be[0], B.waistDeep + 1.5), mul(be[1], B.waistHalf + 1.5), 0.35], [hipC, mul(f, B.pelvisDeep + 2.2), mul(l, B.pelvisHalf + 2.3), 0.7], [lerp3(hipC, hemC, 0.5), mul(f, (B.pelvisDeep + 2.2 + deep) / 2), mul(l, (B.pelvisHalf + 2.3 + wide) / 2), 1.0], [hemC, mul(f, deep), mul(l, wide), 1.25]];
  let at = 0;
  const hoops: Hoop[] = pts.map(([c, u, w, fold], i) => { if (i) at += Math.max(0.8, len(sub(c, pts[i - 1][0]))); return { c, u, v: w, fold, at }; });
  o.part = 'robe';
  robe(o, 'robe', hoops, { m: C.Violet, folds: 7, seed: 2.1, torn: 4.2, ph: m.wind, inside: C.Violet, lag: mul(lag, 1.2), skirt: hoops[4].at });
  // (the cord, twice round, knotted before, its two ends hanging)
  o.part = 'cord';
  const cw = add(waist, mul(cu, -0.3)), round = (h: number, out: number): V3[] => Array.from({ length: 25 }, (_, j) => { const a = (j / 24) * TAU; return add(add(cw, mul(be[2], h)), add(mul(be[0], Math.cos(a) * (B.waistDeep + out)), mul(be[1], Math.sin(a) * (B.waistHalf + out)))); });
  for (const h of [0.75, -0.75]) { const c = o.piece(C.Cord, 'cord', { dk: h > 0 ? 0.06 : -0.06, paint: (u, a) => ((u * 0.7 + a) % 1 < 0.3 ? { dk: -0.24 } : null) }); o.tube(c, round(h, 2.1), Array(25).fill(0.7), { n: 8, caps: false }); }
  const knot = plus(cw, be as F3, B.waistDeep + 2.9, 1.6, 0), sw = 0.8 * Math.sin(m.wind * TAU * 2), kn = o.piece(C.Cord, 'cord', { dk: 0.08 });
  o.lump(kn, knot, be as F3, [0.8, 1.1, 1.1], { nu: 10, nv: 6 });
  for (const [y, lg] of [[-0.8, 6.2], [1.1, 4.8]] as const) { const e = o.piece(C.Cord, 'cord', { dk: 0.02 }), a = add(knot, mul(be[1], y)), b: V3 = add(add(a, mul(f, 0.7)), [sw * 0.3 + lag[0] * 0.6, y + sw * 0.4 + lag[1] * 0.6, -lg]); o.tube(e, [a, lerp3(a, b, 0.5), b, add(b, [0, 0, -1.1])], [0.45, 0.4, 0.6, 0.3], { n: 7 }); }
  // --- his arms: the right fist shut on the sling's cords, the left hand out before him, open ---
  for (const n of ['L', 'R'] as const) {
    const L = n === 'L', h = L ? s.handL : s.handR, [fore] = sleeve(o, n, L ? s.shoulderL : s.shoulderR, L ? s.elbowL : s.elbowR, h, { m: C.Violet, up: 2.55, mouth: 2.9, reach: 3.3, hang: 2.1, lag, arm: 1.0 });
    hand(o, n, h, fore, L ? add(mul(cl, -1), [0, 0, -0.6]) : add(cl, [0, 0, -0.4]), L ? 0.3 : 0.95, 1.06);
  }
  const burst = !!m.dying && m.t >= POTS_DIES.burst;
  // (while he has none in his sling he is taking the next: a pot fewer in the frame, till it hangs in the sling)
  frame(o, m, burst ? 0 : which === 'attack' && m.t > LOB_HIT + 0.6 ? 5 : 6);
  // --- the sling: two cords and a cup of hide, the lit pot in it ---
  o.part = 'sling';
  if (m.bare) for (const y of [1, -1]) { const c = o.piece(C.Linen, 'sling', { dk: -0.05 }), way = which === 'attack' && m.t < LOB_HIT + 0.12 ? norm([0.8, 0, -0.2]) : ([0, 0, -1] as V3); o.tube(c, [s.handR, add(s.handR, mul(way, SLING_LONG * 0.45)), add(add(s.handR, mul(way, SLING_LONG * 0.85)), [0, y * 0.9, 0])], [0.45, 0.42, 0.4], { n: 6 }); }
  else if (!burst) {
    const fallen = !!m.dying && m.t > POTS_DIES.knees, r = 2.75, c: V3 = fallen ? [s.handR[0] + 2.5, s.handR[1] - 3, r] : add(slungPot(s, m) as V3, mul(cl, m.dying ? -2.6 * step(0.06, 0.16, m.t) : 0)), up = fallen ? norm([0.6, -0.5, 0.6]) : norm(sub(s.handR, c), [0, 0, 1]), F = waysOf(cl, up), foot = add(c, mul(up, -r));
    for (const y of [1, -1]) { const k = o.piece(C.Linen, 'sling', { dk: y > 0 ? 0.05 : -0.12 }); o.tube(k, [s.handR, add(add(foot, mul(F[0], y * r * 1.08)), mul(up, r * 1.1)), add(add(foot, mul(F[0], y * r * 0.72)), mul(up, 0.1)), add(foot, mul(up, -0.35))], [0.4, 0.42, 0.45, 0.45], { n: 6 }); }
    o.part = 'slung';
    pot(o, 'slung', foot, up, F[1], r, 7, Math.max(lit, m.dying ? 0 : 1) * (0.5 + 0.7 * clamp(m.glint)), m.t);
  }
  if (burst) goesOff(o, m);
  cowled(o, plus(s.head, s.face as F3, 1, 0, 1), s.face as F3, [5.6, 5.0, 5.8], { v, dk: -0.2, lag, ph: m.wind, glare: lit * (1 + 0.9 * clamp(m.glint)) });
  if (which === 'attack' && m.t > LOB_HIT - 0.05 && m.t < LOB_HIT + 0.08) torn(o, m, v);
  return o;
}
/** HIS OWN POTS GO OFF as he lies on his face: each cracks, the cult's fire whooshes up out of the frame on his back, roars and sinks to embers; the shards fly and lie. */
function goesOff(o: Figure, m: Moment): void {
  const K = rackOf(m), k = m.t - POTS_DIES.burst, end = POTS_DIES.out - POTS_DIES.burst, fierce = k < 0.1 ? 0.45 + 5.5 * k : Math.max(0, 1 - (k - 0.1) / (end - 0.1)), t = m.t;
  o.part = 'air';
  // (the shards: bent pieces of the clay, flung out all round, turning, lying where they fall)
  for (let i = 0; i < 22; i++) {
    const row = i % 6, from = add(add(lerp3(K.base, K.top, FRAME.bars[row > 2 ? 1 : 0] + 0.1), mul(K.left, ((row % 3) - 1) * FRAME.apart)), mul(K.back, 2.6)), a = hash(i, 3, 98) * TAU, far = 7 + 15 * hash(i, 4, 98), fly = 0.26 + 0.2 * hash(i, 5, 98), q = clamp(k / fly), z = Math.max(0.45, from[2] * (1 - q) + (7 + 10 * hash(i, 6, 98)) * 4 * q * (1 - q));
    const c: V3 = [from[0] + Math.cos(a) * far * q, from[1] + Math.sin(a) * far * q, z], F = waysOf([Math.cos(a * 3 + 9 * q), Math.sin(a * 3 + 9 * q), 0.4 * (1 - q)], q < 1 ? [Math.sin(q * 14 + i), 0.3, Math.cos(q * 14 + i)] : [0.1, 0.1, 1]);
    shard(o, `shard${i}`, c, F, 3, 20 + i, true);
  }
  if (fierce <= 0.03) return;
  const mid = lerp3(K.base, K.top, 0.52);
  o.fires.push({ p: add(mid, [0, 0, 7]), r: 20 + 16 * fierce, k: 0.7 * fierce + 0.2 });
  o.hearths.push({ p: add(mid, [0, 0, 10]), r: 22 + 30 * fierce, a: 0.5 * fierce, c: '#ff7a6a' });
  for (let i = 0; i < 9; i++) {
    const along = 0.12 + 0.8 * hash(i, 1, 99), y = (hash(i, 2, 99) - 0.5) * 14, tall = ((15 + 28 * hash(i, 3, 99)) * (0.2 + fierce) + 11 * Math.min(1, fierce * 5)) * (0.88 + 0.12 * Math.sin(t * 21 + i * 2)), r = (1.9 + 1.7 * hash(i, 4, 99)) * (0.6 + 0.6 * fierce), foot = add(add(lerp3(K.base, K.top, along), mul(K.left, y)), mul(K.back, 1)), s = o.piece(C.Flame, 'blaze', { glow: true, noShade: true, air: true, paint: (u, a) => { const q = u / tall, e = noise(u * 0.4 - t * 9 + i * 5, a * 5 + i, 71); return q > 0.3 && e < (q - 0.3) * 1.15 ? { gone: true } : { tone: Math.round(clamp(5.7 - q * 4.6 + (e - 0.5) * 2.2 - (1 - fierce) * 1.2, 1, 6)) }; } });
    o.tube(s, Array.from({ length: 6 }, (_, j) => { const q = j / 5; return add(foot, [Math.sin(t * 13 + i * 1.7 - q * 4) * 2.2 * q, Math.cos(t * 11 + i - q * 3) * 1.4 * q, q * tall]); }), [0.7, 1, 0.95, 0.68, 0.36, 0.06].map((w) => w * r), { n: 11 });
  }
}
/** THE SLING'S OWN AIR as it lets go: October's four bands, fanned from his fist out to where the pot went, white gold where they are newest, then the fuse's fire, then the clay's
 *  dull brown; each torn off at its own length, thinning the picture after. */
function torn(o: Figure, now: Moment, v: number): void {
  o.part = 'air';
  const N = 26, J = 16, t = now.t, age = Math.round(Math.max(0, t - LOB_HIT) * 30), to = Math.min(t, LOB_HIT - 0.002), rows: V3[][] = [], S = SIDES[v], shot = (p: V3): [number, number] => [(p[0] * S.f[0] + p[1] * S.l[0]) * 1.1547, (p[0] * S.f[1] + p[1] * S.l[1]) * 0.57735 - p[2]], [hx, hy] = shot(plus(now.s.head, now.s.face as F3, 1, 0, 0));
  for (let i = 0; i <= N; i++) { const m = momentOf(BLAZE_THROWER, BLAZE_THROWER.attack, to - 0.046 * (1 - i / N)), p = slungPot(m.s, m) as V3; rows.push(Array.from({ length: J + 1 }, (_, j) => lerp3(m.s.handR, p, -0.22 + (1.62 * j) / J))); }
  const s = o.piece(C.Flame, 'air', { air: true, bold: 1.7, behind: -40, paint: (u, x) => {
    const k = u / N, lane = Math.min(3, Math.floor(x * 4)), in4 = x * 4 - lane, old = 1 - k, long = [0.86, 1, 0.94, 0.8][lane] - age * 0.52;
    // (never across the opening of his cowl)
    const q = rows[Math.min(N, Math.round(u))][Math.min(J, Math.round(x * J))], [sx, sy] = shot(q);
    if ((S.f[1] > -0.1 && Math.hypot(sx - hx, sy - hy) < 8) || old > long + 0.05 * Math.sin(lane * 5 + in4 * 9) || Math.abs(in4 - 0.5) > 0.28 - 0.06 * step(0.35, 1, old) || (old > 0.62 && noise(u * 0.9, lane * 4, 9) > 0.62)) return { gone: true };
    const e = old + age * 0.3 + (lane === 3 ? 0.12 : 0);
    return e > 0.74 ? { m: C.Clay, tone: 2 } : { tone: e > 0.5 ? 1 : e > 0.3 ? 2 : e > 0.13 ? 4 : 6 };
  } });
  o.net(s, rows, (i, j) => [i, j / J]);
}

const MOVES: Record<string, MobMove> = { stand: BLAZE_THROWER.stand, walk: BLAZE_THROWER.walk!, attack: BLAZE_THROWER.attack, reel: BLAZE_THROWER.reel!, dying: BLAZE_THROWER.dying! };
export const firepotMoment = (which: string, t: number): Moment => ({ ...momentOf(BLAZE_THROWER, MOVES[which], t), dying: which === 'dying' });
export const firepotAt = (which: string, t: number, v: number): Figure => firepot(firepotMoment(which, t), v, which);
export function paintFirepot(which: string, t: number, v: number, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } {
  return paintPicked(firepotAt(which, t, v), v, CULT_LOOK, how);
}

/** As the game asks for them (small_trolls.gd). Not yet woken he stands as October has him, his cowl sunk, the sparks out; waking, they kindle and it comes up. */
export interface FClip { frames: number; fps: number; loop?: boolean; step: number; sharp?: readonly (readonly [number, number])[]; of: string; at: (f: number) => number; wakes?: (f: number) => number }
export const FIREPOT_CLIPS: Record<string, FClip> = {
  idle: { frames: 20, fps: 10, loop: true, step: 1, of: 'stand', at: (f) => f / 10 },
  walk: { frames: 16, fps: 16, loop: true, step: 1, of: 'walk', at: (f) => f / 16 },
  attack: { frames: 67, fps: 30, step: 2, sharp: [[8, 36]], of: 'attack', at: (f) => f / 30 },
  die: { frames: 39, fps: 20, step: 1, of: 'dying', at: (f) => f / 20 },
  fly: { frames: 39, fps: 20, step: 1, of: 'dying', at: (f) => f / 20 },
  reel: { frames: 10, fps: 30, step: 1, of: 'reel', at: (f) => Math.min(0.299, f / 30) },
  doze: { frames: 8, fps: 5, loop: true, step: 1, of: 'stand', at: (f) => f / 4, wakes: () => 0 },
  wake: { frames: 13, fps: 30, step: 1, of: 'stand', at: () => 0, wakes: (f) => f / 12 },
};
export function firepotFrame(list: string, f: number, v: number): Picture {
  const c = FIREPOT_CLIPS[list], m = firepotMoment(c.of, c.at(f));
  if (c.wakes) { const k = c.wakes(f), [a, b, u] = m.s.face as F3, n = (1 - k) * 0.5, cs = Math.cos(n), sn = Math.sin(n); m.q = { ...m.q, out: 1 - k }; m.s = { ...m.s, face: [add(mul(a, cs), mul(u, -sn)), b, add(mul(u, cs), mul(a, sn))] }; }
  const o = firepot(m, v, c.of);
  // (his light gone out: no enemy's edge on what lies)
  return paintPicked(o, v, CULT_LOOK, { rim: c.of !== 'dying' || c.at(f) < POTS_DIES.out });
}
