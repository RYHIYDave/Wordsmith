// THE BOOKWARDEN AS HE PICKED HIM (docs/audit/2026-12-24/briefs/monsters-as-picked.md; floor 15): October's own (bookwardens.ts), PAINTED PROPERLY. His bones, his poses, his
// size, his times, his chain and where it swings are the live game's (action_f11_warden.ts: the slam and the barrage). New is the painting (picked_solid.ts): a coat of black
// lacquered plates, lame under lame, that shines as lacquer does; brass at its edges; the black tabard with its grey hem; an iron cap over the black hood; the blank white mask,
// two pink slits; iron gauntlets. NO BOOK: on the ten links hangs a marble head from the hall's busts, in two iron bands. The city's switch, off (city_two.gd).
import { BARRAGE_HIT, BARRAGE_STRIKE, BARRAGE_WARDEN, SLAM_HIT, SLAM_STRIKE, slamWarp } from './action_f11_warden';
import { TOME, WB_BODY as B, tomeAt } from './bookwardens';
import { WB_DIES, WB_WALK, tomeWayOf } from './bookwardens_moves';
import { momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import type { OClip } from './orderly_picked';
import type { Picture } from './dead_solid';
import { CITY_LOOK, M, eyeAt, fist } from './city_picked';
import { TAU, hand, robe, waysOf } from './cult_picked';
import type { F3, Hoop } from './cult_picked';
import { SIDES } from './dead_solid';
import { Figure, add, clamp, cross, dot, hash, len, lerp3, mul, noise, norm, paintPicked, plus, step, sub } from './picked_solid';
import type { V3 } from './picked_solid';

const MOVES: Record<string, MobMove> = { stand: BARRAGE_WARDEN.stand, walk: BARRAGE_WARDEN.walk!, attack: BARRAGE_WARDEN.attack, barrage: BARRAGE_WARDEN.more!.barrage as MobMove, reel: BARRAGE_WARDEN.reel!, dying: BARRAGE_WARDEN.dying! };
export const wardenMoment = (which: string, t: number): Moment => ({ ...momentOf(BARRAGE_WARDEN, MOVES[which], t), dying: which === 'dying' });

/** The flail at a moment: the haft's two ends, the links' ends in a row, the marble head's middle, its ways (its face, its left, its crown). */
export interface Flail { butt: V3; end: V3; chain: V3[]; head: V3; F: F3; held: boolean }
/** From the marble head's middle to the ring in its crown; how round it is. */
const CROWN = 8.6, ROUND = 6.4;
export function flailAt(which: string, t: number, m: Moment): Flail {
  const on = (w: string, q: number, n: Moment): Flail => {
    const k = tomeAt(n.s, w === 'attack' ? tomeWayOf('attack', slamWarp(q)) : tomeWayOf(w === 'barrage' ? 'stand' : w, q)), [bd, bs, bu] = k.frame;
    let c = add(k.end, add(sub(k.tie, k.end), mul(bd, CROWN - 0.6)));
    c = [c[0], c[1], Math.max(ROUND + 0.3, c[2])];
    // (its crown toward the haft; its face the way he goes, a little to his right)
    const U = norm(lerp3(mul(bd, -1), norm(sub(k.end, c)), 0.6)), F = waysOf(add(mul(bu, 0.9), mul(bs, -0.42)), U), tie = add(c, mul(U, CROWN));
    return { butt: k.butt, end: k.end, chain: Array.from({ length: TOME.links + 1 }, (_, i) => lerp3(k.end, tie, i / TOME.links)), head: c, F, held: true };
  };
  if (which !== 'dying' || t < WB_DIES.burst) return on(which, t, m);
  // THE CHAIN PARTS: the head goes on by itself, comes down, rolls away to his right and lies on its cheek; three links stay on the haft, which drops from his hand
  const q0 = WB_DIES.burst - 0.001, a = on('dying', q0, wardenMoment('dying', q0)), u = clamp((t - WB_DIES.burst) / 0.34), hop = clamp((t - WB_DIES.burst - 0.34) / 0.2), roll = 1 - (1 - clamp((t - WB_DIES.burst) / 0.9)) ** 2;
  const head: V3 = [a.head[0] + (30 - a.head[0]) * roll, a.head[1] + (-31 - a.head[1]) * roll, a.head[2] + (ROUND - 0.2 - a.head[2]) * u * u + 10 * hop * (1 - hop)];
  const th = 1.9 * roll, axis = norm([0.35, 1, 0]), spin = (v: V3): V3 => add(add(mul(v, Math.cos(th)), mul(cross(axis, v), Math.sin(th))), mul(axis, dot(axis, v) * (1 - Math.cos(th)))), F = a.F.map(spin) as unknown as F3;
  const links = (end: V3, d: V3): V3[] => [0, 1, 2, 3].map((i) => { const p = add(end, mul(d, i * 1.6)); return [p[0], p[1], Math.max(0.8, p[2])] as V3; });
  const hung = (n: Moment, q: number): [V3, V3] => { const k = tomeAt(n.s, tomeWayOf('dying', q)); return [k.butt, k.end]; };
  if (t < WB_DIES.drop) { const [butt, end] = hung(m, t); return { butt, end, chain: links(end, norm(sub(tomeAt(m.s, tomeWayOf('dying', t)).tie, end), [0, 0, -1])), head, F, held: true }; }
  const [b0, e0] = hung(wardenMoment('dying', WB_DIES.drop - 0.001), WB_DIES.drop - 0.001), k = clamp((t - WB_DIES.drop) / 0.3), h2 = clamp((t - WB_DIES.drop - 0.3) / 0.14), mid = lerp3(b0, e0, 0.5), half = len(sub(e0, b0)) / 2, d = norm(lerp3(norm(sub(e0, b0)), norm([0.55, -0.84, 0]), k));
  const c: V3 = [mid[0] + 9 * k, mid[1] - 9 * k, mid[2] + (1.2 - mid[2]) * k * k + 5 * h2 * (1 - h2)], end = add(c, mul(d, half));
  return { butt: add(c, mul(d, -half)), end, chain: links(end, norm(lerp3([0, 0, -1], [0.9, -0.2, -0.05], k))), head, F, held: false };
}

/** Lacquer's own lights: thin, hard, broken; a scratch or two; and at a plate's lower edge a line of light, or its brass. */
const glaze = (seed: number, high: number, brass: number) => (x: number, z: number): { dk?: number; m?: number } | null => {
  const left = high - z;
  if (brass > 0 && left < brass) return { m: M.Brass, dk: noise(x * 40, 0, seed) > 0.72 ? -0.14 : 0.02 };
  if (left < 0.5) return { dk: noise(x * 22, 1, seed) > 0.42 ? 0.3 : 0.06 };
  if (z < 0.7) return { dk: -0.12 };
  return noise(x * 34 + seed, z * 0.7, seed) > 0.66 ? { dk: -0.13 } : null;
};
/** A LAME: one plate bent round him, from hoop `a` down to hoop `b`, standing off at its lower edge; `from`, `to`: how much of the round it is (turns; 0 before him). */
function lame(o: Figure, group: string, a: { c: V3; u: V3; v: V3 }, b: { c: V3; u: V3; v: V3 }, how: { seed: number; brass?: number; from?: number; to?: number; out?: number; dk?: number }): void {
  const high = len(sub(a.c, b.c)) + 0.01, f0 = how.from ?? 0, f1 = how.to ?? 1, N = Math.max(8, Math.round(48 * (f1 - f0))), rows: V3[][] = [], whole = f1 - f0 > 0.999, q = 4;
  for (let i = q; i >= 0; i--) { const k = i / q, c = lerp3(a.c, b.c, k), u = lerp3(a.u, b.u, k), v = lerp3(a.v, b.v, k); rows.push(Array.from({ length: N + 1 }, (_, j) => { const an = (f0 + ((f1 - f0) * j) / N) * TAU, d = add(mul(u, Math.cos(an)), mul(v, Math.sin(an))); return add(c, mul(d, 1 + ((how.out ?? 0.9) * k * k) / Math.max(1, len(d)))); })); }
  const s = o.piece(M.Lacquer, group, { dk: how.dk ?? 0, inside: M.Black, insideDk: -0.1, paint: glaze(how.seed, high, how.brass ?? 0) });
  o.net(s, rows, (i, j) => [f0 + ((f1 - f0) * j) / N, (1 - i / q) * high], { closed: whole });
}

/** HIS HEAD: the iron cap over the black hood, and in the hood's black opening the blank white mask with its two slits. */
function head(o: Figure, m: Moment, v: number, lit: number, lag: V3): void {
  o.part = 'head';
  const { s } = m, eye = eyeAt(v), F = waysOf(s.face[0], s.face[2]), [ff, fl, fu] = F, R: V3 = [B.headR[0], B.headR[1] * 1.05, B.headR[2]], c = add(s.head, mul(fu, -0.3)), at = (f: number, l: number, u: number): V3 => plus(c, F, f * R[0], l * R[1], u * R[2]);
  // THE HOOD: off his head, open before the mask, its skirt down on the collar
  const h = o.piece(M.Black, 'hood', { dk: 0.02, inside: M.Black, insideDk: -0.3, paint: (a, z) => { const x = Math.abs(a > 0.5 ? a - 1 : a) * TAU; return x < 1.02 && z > -0.98 && z < 0.62 ? { gone: true } : x < 1.16 && z < 0.66 ? { dk: 0.12 } : noise(a * 14, z * 3, 12) > 0.7 ? { dk: -0.1 } : null; } });
  o.lump(h, at(-0.12, 0, 0.12), F, [R[0] * 1.3, R[1] * 1.36, R[2] * 1.24], { nu: 40, nv: 20 });
  const dark = o.piece(M.Black, 'hood', { dk: -0.4 });
  o.lump(dark, at(-0.16, 0, 0.02), F, [R[0] * 1.02, R[1] * 1.1, R[2] * 1.06], { nu: 20, nv: 12 });
  const cape = o.piece(M.Black, 'hood', { dk: 0.03, inside: M.Black, paint: (a, k) => (k > 0.9 ? { dk: 0.1 } : Math.sin(a * TAU * 6 + 1.3) > 0.7 ? { dk: -0.1 } : null) }), [cf, cl, cu] = s.chest, rows: V3[][] = [];
  for (let i = 4; i >= 0; i--) { const k = i / 4, mid = lerp3(at(-0.16, 0, -0.55), add(s.neck, mul(cu, -1.0)), k), a = 4.9 + 1.6 * k, b = 5.0 + 3.0 * k; rows.push(Array.from({ length: 33 }, (_, j) => { const an = (j / 32) * TAU, w = 1 + 0.05 * k * Math.sin(an * 6 + 1.3); return add(add(mid, add(mul(lerp3(ff, cf, k), Math.cos(an) * a * w), mul(lerp3(fl, cl, k), Math.sin(an) * b * w))), mul(lag, 0.1 * k)); })); }
  o.net(cape, rows, (i, j) => [j / 32, 1 - i / 4], { closed: true });
  // THE MASK: blank; smooth as an egg
  const k0 = at(0.42, 0, -0.08), mk = o.piece(M.Mask, 'mask', { paint: (a, z) => (Math.abs(a > 0.5 ? a - 1 : a) > 0.21 || z > 0.7 ? { gone: true } : z < -0.62 ? { dk: -0.14 } : z > 0.5 ? { dk: -0.1 } : null) });
  o.lump(mk, k0, F, [R[0] * 0.92, R[1] * 1.0, R[2] * 1.08], { nu: 24, nv: 14 });
  // THE CAP: iron, a low round crown and its rim
  const cap = o.piece(M.Cap, 'cap', { paint: (a, z) => (z < 0.04 ? { dk: -0.12 } : noise(a * 18, z * 6, 15) > 0.74 ? { dk: -0.1 } : null) }), top = at(-0.14, 0, 0.72);
  o.lump(cap, top, F, [R[0] * 1.32, R[1] * 1.38, R[2] * 0.74], { from: -0.1, nu: 32, nv: 12 });
  const rim = o.piece(M.Cap, 'cap', { dk: 0.1, paint: (u) => (u % 5.2 < 0.7 ? { dk: 0.14 } : null) });
  o.tube(rim, Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU; return plus(top, F, Math.cos(a) * R[0] * 1.3, Math.sin(a) * R[1] * 1.38, -0.08 * R[2]); }), Array(33).fill(0.45), { n: 8, caps: false });
  // (the slits)
  if (dot(ff, eye) < 0.05) return;
  const S = SIDES[v], r = S.f[0] * ff[0] + S.l[0] * ff[1] >= 0, on = lit > 0.4, x = (l: number): number => { const p = add(k0, add(mul(ff, 3), mul(fl, l))); return p[0] * S.f[0] + p[1] * S.l[0]; }, side = x(1) < x(-1) === r ? 1 : -1;
  for (const y of [1, -1]) { const near = y === side; o.stamps.push({ s: mk, p: plus(k0, F, R[0] * 0.8, y * R[1] * 0.4, R[2] * (near ? 0.2 : -0.12)), rows: [near ? 'pp' : 'p'], mid: [near ? (r ? 1 : 0) : 0, 0], through: near ? 2.4 : 3.2, ink: { p: on ? [M.Pink, 2] : [M.Black, 0] } }); }
}

function legs(o: Figure, m: Moment): void {
  const { s } = m, [rH, rK, rA] = B.legR;
  for (const n of ['L', 'R'] as const) {
    const L = n === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, up = (p: V3): V3 => [p[0], p[1], Math.max(0, p[2])], heel = up(L ? s.heelL : s.heelR), toe = up(L ? s.toeL : s.toeR), fwd = norm(sub(toe, heel), [1, 0, 0]), shin = norm(sub(ankle, knee), [0, 0, -1]);
    o.part = `leg${n}`;
    const th = o.piece(M.Black, o.part);
    o.tube(th, [hip, lerp3(hip, knee, 0.5), knee], [rH * 1.06, rH, rK * 1.1], { n: 14 });
    // (a greave, close to the shin, its edge at the ankle standing off; the poleyn over the knee)
    const g = o.piece(M.Lacquer, `greave${n}`, { paint: (u, x) => (noise(u * 0.6, x * 9, 22) > 0.7 ? { dk: -0.12 } : null) });
    o.tube(g, [add(knee, mul(shin, 1)), lerp3(knee, ankle, 0.3), lerp3(knee, ankle, 0.75), add(ankle, mul(shin, 0.6))], [rK * 1.26, rK * 1.24, rA * 1.34, rA * 1.56], { n: 14 });
    const p = o.piece(M.Lacquer, `greave${n}`, { dk: 0.05 }), kf = norm(sub(fwd, mul(shin, dot(fwd, shin))), [1, 0, 0]);
    o.lump(p, add(knee, mul(kf, 0.6)), [kf, cross(shin, kf), shin], [rK * 1.2, rK * 1.24, rK * 1.3], { nu: 14, nv: 9 });
    o.part = `foot${n}`;
    const f = o.piece(M.Boot, `boot${n}`, { dk: -0.04, paint: (u) => (u > 8 ? { dk: 0.08 } : null) }), sl = o.piece(M.Cord, `boot${n}`, { dk: -0.08 });
    o.tube(f, [add(heel, [0, 0, 2.2]), add(lerp3(heel, toe, 0.35), [0, 0, 2.7]), add(lerp3(heel, toe, 0.72), [0, 0, 2.0]), add(toe, [0, 0, 1.5])], [2.1, 2.45, 2.3, 1.45], { n: 13 });
    o.tube(sl, [add(heel, [0, 0, 0.5]), add(lerp3(heel, toe, 0.6), [0, 0, 0.5]), add(toe, [0, 0, 0.5])], [2.0, 2.35, 1.4], { n: 10, flat: [[0, 0, 1], 0.28] });
  }
}
/** THE COAT OF PLATES over the tabard: a breastplate and a backplate, four lames round his belly, a belt, a skirt of lames to the middle of his thighs; under it the tabard to his knees. */
function coat(o: Figure, m: Moment, lag: V3): void {
  const { s } = m, [cf, cl, cu] = s.chest, be = s.belly, f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), l: V3 = [-f[1], f[0], 0], waist = add(s.pelvis, mul(s.hips[2], B.waist * 0.6)), [rH, rK] = B.legR;
  const thigh = (k: number, pad: number): [V3, V3, V3] => { const a = lerp3(s.hipL, s.kneeL, k), b = lerp3(s.hipR, s.kneeR, k), c = lerp3(a, b, 0.5), F = Math.abs(dot(sub(a, b), f)), W = Math.abs(dot(sub(a, b), l)); return [add(c, mul(lag, 0.7 * k)), mul(f, Math.max(B.pelvisDeep + 1.9, F / 2 + rH + 1.2) + pad), mul(l, Math.max(B.pelvisHalf + 2.0, W / 2 + rH + 1.2) + pad)]; };
  // THE TABARD: black cloth, a few long folds, its hem bound in the Order's grey
  o.part = 'tabard';
  const pts: [V3, V3, V3, number][] = [[waist, mul(be[0], B.waistDeep + 1.2), mul(be[1], B.waistHalf + 1.2), 0.1], [add(s.pelvis, mul(s.hips[2], -1)), mul(s.hips[0], B.pelvisDeep + 1.6), mul(s.hips[1], B.pelvisHalf + 1.6), 0.3], [...thigh(0.55, 0), 0.8], [...thigh(1.06, 0.3), 1.0]];
  let at = 0;
  const hoops: Hoop[] = pts.map(([c, u, v, fold], i) => { if (i) at += Math.max(0.8, len(sub(c, pts[i - 1][0]))); return { c, u, v, fold, at }; });
  robe(o, 'tabard', hoops, { m: M.Black, folds: 7, seed: 5.1, torn: 0.2, ph: m.wind, inside: M.Black, lag: mul(lag, 0.6), skirt: hoops[1].at });
  const H = hoops[3], hm = o.piece(M.Hem, 'tabard', { bold: 1.1, paint: (u) => (noise(u * 0.5, 0, 24) > 0.72 ? { dk: -0.12 } : null) }), fold = (a: number): number => { const w = a + 0.12 * Math.sin(H.at * 0.16 + 5.1); return 0.62 * Math.sin(w * 7 + 5.1) + 0.38 * Math.sin(w * 10 + 5.1 * 2.3 + 0.8 * Math.sin(m.wind * TAU + a)); };
  o.tube(hm, Array.from({ length: 61 }, (_, i) => { const a = (i / 60) * TAU, d = add(mul(H.u, Math.cos(a)), mul(H.v, Math.sin(a))), r = len(d); return add(add(H.c, mul(d, 1 + fold(a) / r)), add(mul(mul(lag, 0.6), 0.55 + 0.45 * Math.max(0, -Math.cos(a))), [0, 0, 0.35])); }), Array(61).fill(0.5), { n: 6, caps: false });
  o.part = 'coat';
  const G = (c: V3, u: V3, v: V3): { c: V3; u: V3; v: V3 } => ({ c, u, v });
  // (under the plates, black)
  const un = o.piece(M.Black, 'under', { dk: -0.14 });
  o.tube(un, [s.pelvis, waist, s.ribs, lerp3(s.ribs, s.neck, 0.8)], [B.pelvisDeep + 0.6, B.waistDeep + 0.4, B.ribDeep + 0.4, 4], { n: 18 });
  // THE SKIRT OF LAMES: three, the lowest edged in brass, open before him and behind, where he strides
  const t0 = thigh(0.02, 0.5), t1 = thigh(0.24, 0.9), t2 = thigh(0.46, 1.2), sk = [G(add(s.pelvis, mul(s.hips[2], 1.2)), mul(s.hips[0], B.pelvisDeep + 1.7), mul(s.hips[1], B.pelvisHalf + 1.7)), G(...t0), G(...t1), G(...t2)];
  for (const [a, b] of [[0.035, 0.465], [0.535, 0.965]] as const) for (let i = 2; i >= 0; i--) lame(o, 'skirt', sk[i], sk[i + 1], { seed: 31 + i, brass: i === 2 ? 0.95 : 0, from: a + 0.008 * i, to: b - 0.008 * i, out: 0.8 });
  // THE BELLY: four lames, each over the one under it
  const lo = G(add(s.pelvis, mul(s.hips[2], 0.6)), mul(s.hips[0], B.pelvisDeep + 1.5), mul(s.hips[1], B.pelvisHalf + 1.5)), wa = G(waist, mul(be[0], B.waistDeep + 1.6), mul(be[1], B.waistHalf + 1.6)), ri = G(add(s.ribs, mul(cu, -1.2)), mul(cf, B.ribDeep + 1.7), mul(cl, B.ribHalf + 1.7)), mix = (a: typeof lo, b: typeof lo, k: number): typeof lo => G(lerp3(a.c, b.c, k), lerp3(a.u, b.u, k), lerp3(a.v, b.v, k));
  const bl = [ri, mix(ri, wa, 0.5), wa, mix(wa, lo, 0.5), lo];
  for (let i = 3; i >= 0; i--) lame(o, 'belly', bl[i], bl[i + 1], { seed: 41 + i, out: 0.7 });
  // THE BREASTPLATE and the backplate: one smooth shell each, a keel down his breast, brass at its lower edge
  const br = [G(add(s.neck, mul(cu, 0.2)), mul(cf, 4.1), mul(cl, 4.8)), G(lerp3(s.ribs, s.neck, 0.72), mul(cf, B.ribDeep + 1.6), mul(cl, B.shoulderHalf + 0.6)), G(lerp3(s.ribs, s.neck, 0.36), mul(cf, B.ribDeep + 2.7), mul(cl, B.ribHalf + 2.2)), G(add(s.ribs, mul(cu, -2.0)), mul(cf, B.ribDeep + 2.1), mul(cl, B.ribHalf + 2.0))], rows: V3[][] = [], ks: number[] = [];
  for (let i = 0; i < 3; i++) for (let q = i ? 1 : 0; q <= 4; q++) { const k = q / 4, e = i === 0 ? Math.sin(k * TAU * 0.25) : k, c = lerp3(br[i].c, br[i + 1].c, k), u = lerp3(br[i].u, br[i + 1].u, e), v = lerp3(br[i].v, br[i + 1].v, e); ks.push(i + k); rows.push(Array.from({ length: 49 }, (_, j) => { const a = (j / 48) * TAU, near = Math.min(a, TAU - a), d = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))); return add(c, mul(d, 1 + (0.9 * Math.exp(-((near / 0.2) ** 2)) * step(0.4, 1.4, i + k) * (i + k < 2.6 ? 1 : 0.6)) / Math.max(1, len(d)))); })); }
  const bp = o.piece(M.Lacquer, 'breast', { paint: (a, z) => {
    const w = Math.abs(((a * 2 + 0.5) % 1) - 0.5) * 2;
    if (z > 2.86) return { m: M.Brass, dk: noise(a * 40, 2, 47) > 0.72 ? -0.14 : 0.02 };
    // (where the two shells meet at his sides: a line, and two brass buckles)
    if (w > 0.95) return Math.abs(z - 2.2) < 0.13 || Math.abs(z - 1.6) < 0.13 ? { m: M.Brass, dk: 0.05 } : { dk: -0.2 };
    return noise(a * 30, z * 3.2, 46) > 0.7 ? { dk: -0.13 } : null;
  } });
  o.net(bp, rows.reverse(), (i, j) => [j / 48, ks[ks.length - 1 - i]], { closed: true });
  // THE COLLAR of plate, its brass edge; THE BELT and its buckle
  const co = o.piece(M.Lacquer, 'breast', { dk: 0.03 }), cb = o.piece(M.Brass, 'collar', { dk: -0.04 }), ring = (z: number, a: number, b: number): V3[] => Array.from({ length: 25 }, (_, i) => { const q = (i / 24) * TAU; return add(add(s.neck, mul(cu, z)), add(mul(cf, Math.cos(q) * a), mul(cl, Math.sin(q) * b))); });
  o.tube(co, ring(0.2, 5.2, 6.2), Array(25).fill(1.0), { n: 8, caps: false });
  o.tube(cb, ring(1.0, 5.5, 6.5), Array(25).fill(0.45), { n: 6, caps: false });
  const wb = o.piece(M.Boot, 'belt', { dk: 0.06, paint: (u) => (u % 4 < 0.5 ? { dk: -0.14 } : null) });
  o.tube(wb, Array.from({ length: 33 }, (_, i) => { const q = (i / 32) * TAU; return add(add(s.pelvis, mul(s.hips[2], 1.5)), add(mul(s.hips[0], Math.cos(q) * (B.pelvisDeep + 2.3)), mul(s.hips[1], Math.sin(q) * (B.pelvisHalf + 2.3)))); }), Array(33).fill(0.95), { n: 8, caps: false });
  const bu = o.piece(M.Brass, 'buckle', { paint: (a, z) => (Math.abs(z) < 0.3 && Math.abs(a - 0.5) > 0.42 ? { dk: -0.3 } : null) });
  o.lump(bu, add(add(s.pelvis, mul(s.hips[2], 1.5)), mul(s.hips[0], B.pelvisDeep + 3.0)), s.hips as F3, [0.7, 1.7, 1.4], { nu: 14, nv: 8 });
}
/** AN ARM: over the shoulder two lames, round, close to it, edged in brass; plate to the elbow, its cop, the vambrace; an iron gauntlet with its cuff. */
function arm(o: Figure, n: 'L' | 'R', m: Moment, k: Flail): void {
  const { s } = m, L = n === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, h = L ? s.handL : s.handR, [r0, r1, r2] = B.armR, fore = norm(sub(h, el), [0, 0, -1]), up = norm(sub(el, sh), [0, 0, -1]), [cf, cl, cu] = s.chest, out = L ? cl : mul(cl, -1);
  o.part = `arm${n}`;
  const scr = (seed: number) => (u: number, x: number): { dk: number } | null => (noise(u * 0.6, x * 8, seed) > 0.7 ? { dk: -0.12 } : null);
  const a = o.piece(M.Lacquer, `arm${n}`, { paint: scr(51) });
  o.tube(a, [sh, lerp3(sh, el, 0.5), el], [r0 * 1.14, r0 * 1.14, r1 * 1.14], { n: 16 });
  // (the lames of the shoulder: from under up, each laid over the next)
  const ax = norm(add(mul(cu, 0.9), add(mul(out, 0.42), mul(up, -0.25)))), W = waysOf(cf, ax);
  for (let i = 1; i >= 0; i--) {
    const q = o.piece(M.Lacquer, `paul${n}`, { dk: i ? -0.02 : 0.03, inside: M.Black, paint: (x, z) => (z < (i ? -1 : 0.2) ? { m: M.Brass, dk: z < 0.0 ? -0.12 : noise(x * 30, i, 53) > 0.74 ? -0.1 : 0.04 } : noise(x * 26, z * 4, 54 + i) > 0.72 ? { dk: -0.12 } : null) });
    const c = add(sh, add(mul(cu, 1.3 - i * 0.7), add(mul(out, 0.9), mul(up, i * 1.8))));
    o.lump(q, c, W, [r0 * (1.78 - 0.1 * i), r0 * (1.66 - 0.1 * i), r0 * 1.14], { from: i ? 0.02 : -0.14, nu: 30, nv: 8 });
  }
  o.part = `fore${n}`;
  const cop = o.piece(M.Lacquer, `fore${n}`, { dk: 0.05 });
  o.lump(cop, el, waysOf(norm(sub(up, fore), mul(cf, -1)), fore), [r1 * 1.36, r1 * 1.26, r1 * 1.3], { nu: 14, nv: 9 });
  const wrist = add(h, mul(fore, -2.2)), va = o.piece(M.Lacquer, `fore${n}`, { paint: scr(57) });
  o.tube(va, [add(el, mul(fore, 0.6)), lerp3(el, wrist, 0.35), wrist], [r1 * 1.22, r1 * 1.3, r2 * 1.34], { n: 16 });
  // (the gauntlet's cuff, flared; iron)
  const cu2 = o.piece(M.Cap, `cuff${n}`, { dk: -0.02, paint: (u) => (u < 0.5 ? { dk: 0.14 } : null) });
  o.tube(cu2, [add(wrist, mul(fore, -2.4)), add(wrist, mul(fore, -1)), add(wrist, mul(fore, 0.8))], [r2 * 1.8, r2 * 1.55, r2 * 1.2], { n: 14, caps: false });
  if (!L && k.held) { const w = norm(sub(k.end, k.butt)); fist(o, n, add(k.butt, mul(w, dot(sub(h, k.butt), w))), w, el, 1.05, 1.3, M.Cap); }
  else hand(o, n, h, fore, L ? add(mul(cl, -1), [0, 0, -0.3]) : add(cl, [0, 0, -0.3]), 0.4, 1.35, M.Cap);
}
/** THE FLAIL: the haft of iron, its grip bound in hide; the ten links; the marble head in its two bands. */
function flail(o: Figure, k: Flail, glint: number): void {
  o.part = 'flail';
  const w = norm(sub(k.end, k.butt)), L = len(sub(k.end, k.butt)), hf = o.piece(M.Iron, 'haft', { dk: -0.08, paint: (u, x) => (u > 1.4 && u < 8 ? { m: M.Boot, dk: Math.sin(u * 3 + x * TAU) > 0.3 ? 0.14 : -0.02 } : null) });
  o.tube(hf, [k.butt, add(k.butt, mul(w, 1.2)), add(k.butt, mul(w, 1.6)), add(k.butt, mul(w, L - 1.6)), add(k.butt, mul(w, L - 1.2)), k.end], [1.45, 1.4, 1.0, 1.0, 1.45, 1.35], { n: 10 });
  const n = k.chain.length - 1;
  for (let i = 0; i < n; i++) {
    const a = k.chain[i], b = k.chain[i + 1], q = o.piece(M.Iron, 'chain', { dk: i % 2 ? -0.12 : 0.14, bold: 1.25 });
    o.tube(q, [a, lerp3(a, b, 0.5), b], i % 2 ? [0.5, 0.62, 0.5] : [0.62, 1.05, 0.62], { n: 7 });
  }
  bust(o, k.head, k.F, glint);
}
/** A MARBLE HEAD from one of the hall's busts, broken off at the neck: a cap of carved locks, a level brow, a straight nose, blind eyes, a shut mouth; two flat bands of iron round it, one about the brow, one over the crown and under the jaw, a ring where they cross. */
function bust(o: Figure, c: V3, F: F3, glint: number): void {
  o.part = 'bust';
  const at = (f: number, l: number, u: number): V3 => plus(c, F, f, l, u), vein = (x: number, z: number): { dk: number } | null => (Math.abs(((x * 3 + z * 0.9 + 0.5 * Math.sin(z * 4 + x * 9)) % 1) - 0.5) < 0.04 ? { dk: -0.13 } : null), st = o.piece(M.Marble, 'bust', { paint: vein });
  // (a long oval, as a carver cuts one: the skull, the face straight down from it, the jaw square)
  o.lump(st, at(-0.7, 0, 2.6), F, [5.6, 4.9, 5.2], { nu: 26, nv: 14 });
  o.lump(st, at(0.9, 0, -1.4), F, [4.7, 4.5, 6.2], { nu: 24, nv: 16 });
  o.tube(st, [at(-0.4, 3.7, -3.4), at(2.4, 2.9, -5.6), at(4.0, 0, -6.4), at(2.4, -2.9, -5.6), at(-0.4, -3.7, -3.4)], [1.0, 1.3, 1.5, 1.3, 1.0], { n: 9 });
  const nose = o.piece(M.Marble, 'bust', { dk: 0.1 });
  o.tube(nose, [at(5.2, 0, 1.4), at(7.0, 0, -1.9), at(5.4, 0, -2.4)], [0.75, 1.15, 0.7], { n: 8 });
  o.tube(st, [at(3.6, 3.7, 1.5), at(5.4, 1.6, 1.9), at(5.4, -1.6, 1.9), at(3.6, -3.7, 1.5)], [0.6, 0.85, 0.85, 0.6], { n: 8 });
  const nk = o.piece(M.Marble, 'bust', { dk: -0.1, paint: (u, x) => (u > 4.0 + 1.6 * noise(x * 7, 1, 71) ? { gone: true } : null), inside: M.Marble, insideDk: -0.2 });
  o.tube(nk, [at(-1.4, 0, -3.4), at(-1.6, 0, -6.4), at(-1.8, 0, -10)], [3.0, 2.9, 3.2], { n: 16, caps: false });
  // (the locks: close to the skull, combed forward in a few broad ones)
  const hr = o.piece(M.Marble, 'locks', { dk: -0.12, paint: (a, z) => (Math.sin(a * TAU * 4 + 1.5 + 1.6 * z) > 0.8 && z < 0.5 ? { dk: -0.16 } : null) });
  o.lump(hr, at(-1.3, 0, 3.0), F, [5.7, 5.2, 5.1], { from: -0.5, nu: 40, nv: 12 });
  // (its blind eyes, two hollows under the brow; its mouth, shut; as he readies it a pink light stands in the eyes)
  const [f, l] = F, pink = glint > 0.3;
  for (const y of [-1, 1]) { o.mark(st, at(5.0, y * 2.0, 0.1), pink ? M.Pink : M.Marble, pink ? 2 : 0, { n: norm(add(f, mul(l, y * 0.35))), w: 2, h: 2, through: 2.6 }); }
  o.mark(st, at(5.2, 0, -4.2), pink ? M.Pink : M.Marble, pink ? 1 : 0, { n: f, w: 3, h: 1, through: 2.4 });
  // THE BANDS: flat iron, let into the stone: one round the head over the brow, one over the crown, down before the ears and under the jaw
  const bd = (pts: V3[]): void => { const q = o.piece(M.Hoop, 'bands', { dk: 0.02, paint: (u) => (u % 5 < 0.9 ? { dk: 0.26 } : noise(u * 0.7, 3, 74) > 0.72 ? { dk: -0.12 } : null) }); o.tube(q, pts, Array(pts.length).fill(0.8), { n: 8, caps: false }); };
  bd(Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * TAU; return at(-1.2 + 6.0 * Math.cos(a), 5.5 * Math.sin(a), 4.4); }));
  bd(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU, s = Math.sin(a), k = Math.cos(a); return at(-0.9 + (s < 0 ? 1.4 * -s : 0), 5.3 * k * (s < 0 ? 1 - 0.1 * s * s : 1), s > 0 ? 2.8 + 5.6 * s : 2.8 + 10.2 * s); }));
  const rg = o.piece(M.Iron, 'ring', { dk: 0.1 });
  o.lump(rg, at(-0.3, 0, CROWN - 0.2), F, [1.5, 1.5, 1.1], { nu: 10, nv: 7 });
  if (glint > 0.05) o.hearths.push({ p: at(4, 0, 0), r: 6 + 5 * glint, a: 0.4 * glint, c: '#c0206a' });
}
/** THE HUSH out of his raised hand, that tears the marble up: grey breath and pink sparks, drifting out and up. */
function breath(o: Figure, m: Moment, t: number): void {
  if (t < 0.2 || t > 1.8) return;
  o.part = 'air';
  const h = m.s.handL;
  for (let i = 0; i < 14; i++) {
    const k = t * 2 + i / 14, u = k % 1, a = hash(i, Math.floor(k), 95) * TAU, pink = i % 2 === 0, c: V3 = [h[0] + Math.cos(a) * 10 * u, h[1] + Math.sin(a) * 10 * u, h[2] + 3 + 8 * u], r = (pink ? 0.75 : 0.85) * (1.15 - 0.6 * u), p = o.piece(pink ? M.Pink : M.Air, `spark${i}`, { air: true, bold: 1.5, paint: () => ({ tone: pink ? (u < 0.4 ? 4 : u < 0.75 ? 2 : 1) : u < 0.5 ? 4 : 2 }) });
    o.tube(p, [c, add(c, [0, 0, 1.1])], [r, r * 0.7], { n: 5 });
  }
}
/** THE AIR the marble head tears as it comes over (and his hand, as he flings): a thin torn sheet behind it, gone in three pictures. */
function torn(o: Figure, which: string, t: number, v: number): void {
  const slam = which === 'attack', hit = slam ? SLAM_HIT : BARRAGE_HIT, [from] = slam ? SLAM_STRIKE : BARRAGE_STRIKE, late = t - hit, wide = slam ? ROUND * 1.05 : 3.4, span = slam ? 0.043 : 0.05;
  if (t <= from + 1e-6 || late > 0.075) return;
  o.part = 'air';
  const N = 26, age = Math.max(0, Math.round(late * 30)), to = Math.min(t, hit), rows: V3[][] = [], eye = eyeAt(v), at = (q: number): V3 => { const m = wardenMoment(which, q); return slam ? flailAt(which, q, m).head : m.s.handL; };
  let across: V3 = [0, 0, 1];
  for (let i = 0; i <= N; i++) { const q = to - span * (1 - i / N), c = at(q); across = norm(cross(sub(at(q + 0.002), at(q - 0.004)), eye), across); rows.push(Array.from({ length: 9 }, (_, j) => add(c, mul(across, ((j / 8) * 2 - 1) * wide)))); }
  const s = o.piece(M.Air, 'air', { air: true, bold: 1.4, paint: (u, x) => { const old = 1 - u / N, lane = Math.floor(x * 7), long = 0.62 + 0.38 * hash(lane, 7, 81) - age * 0.3; if (old > long || old < 0.03 || noise(u * 1.1, lane * 3.1, 82) < 0.3 + 0.45 * old || (x * 7) % 1 < 0.14 + 0.5 * old) return { gone: true }; return lane === 4 ? { m: M.Pink, tone: old < 0.25 ? 4 : old < 0.5 ? 2 : 1 } : { tone: Math.round(clamp(5.4 - old * 5 - age, 0, 6)) }; } });
  o.net(s, rows, (i, j) => [i, j / 8]);
}
/** WHERE IT COMES DOWN: dust and chips of stone flung up and out from under it. */
function struck(o: Figure, t: number): void {
  const u = (t - SLAM_HIT) / 0.55;
  if (u < 0 || u >= 1) return;
  o.part = 'air';
  const low = flailAt('attack', SLAM_HIT, wardenMoment('attack', SLAM_HIT)).head;
  for (let i = 0; i < 28; i++) {
    const a = i * 2.39996, far = (7 + 21 * hash(i, 1, 91)) * (1 - (1 - u) ** 2), z = (10 + 28 * hash(i, 2, 91)) * 4 * Math.max(0, u + 0.06) * (1 - u) * 0.8, chip = i % 3 === 0, c: V3 = [low[0] + Math.cos(a) * far, low[1] + Math.sin(a) * far * 0.9, Math.max(0.4, z)], r = (chip ? 0.6 : 0.75) * (1.25 - 0.6 * u);
    const p = o.piece(chip ? M.Marble : M.Dust, `grit${i}`, { air: true, bold: 1.5, paint: () => ({ tone: chip ? 5 : 5 - Math.floor(u * 3) - (i % 2) }) });
    o.tube(p, [c, add(c, [Math.cos(a) * 1.4, Math.sin(a) * 1.4, chip ? 1.4 : 0.5])], [r, r * 0.6], { n: 5 });
  }
}

/** HIM, at a moment, seen from side `v`. */
export function warden(which: string, t: number, v: number, asleep = 0): Figure {
  const m = wardenMoment(which, t), o = new Figure(), raw = mul(m.come, -1.3), lag: V3 = len(raw) > 2.8 ? mul(raw, 2.8 / len(raw)) : raw, lit = Math.min(1 - clamp(m.q.out), 1 - asleep), k = flailAt(which, t, m);
  if (asleep > 0) { const [a, b, u] = m.s.face as F3, n = asleep * 0.5; m.s = { ...m.s, face: [add(mul(a, Math.cos(n)), mul(u, -Math.sin(n))), b, add(mul(u, Math.cos(n)), mul(a, Math.sin(n)))] }; }
  legs(o, m);
  coat(o, m, lag);
  arm(o, 'L', m, k); arm(o, 'R', m, k);
  head(o, m, v, lit, lag);
  flail(o, k, which === 'attack' || which === 'barrage' ? clamp(m.glint) : 0);
  if (which === 'attack' || which === 'barrage') torn(o, which, t, v);
  if (which === 'attack') struck(o, t);
  if (which === 'barrage') breath(o, m, t);
  return o;
}
export const paintWarden = (which: string, t: number, v: number, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } => paintPicked(warden(which, t, v), v, CITY_LOOK, how);

/** As the game asks for them (city_two.gd): the live lists, their lengths and times; his walk twice as many pictures. Not yet woken he stands asleep on his feet, chin on his breast. */
const WALK_LONG = WB_WALK.frames / WB_WALK.fps, WALK_N = WB_WALK.frames * 2;
export const WARDEN_CLIPS: Record<string, OClip> = {
  idle: { frames: 32, fps: 10, loop: true, step: 2, of: 'stand', at: (f) => f / 10 },
  walk: { frames: WALK_N, fps: WALK_N / WALK_LONG, loop: true, step: 1, of: 'walk', at: (f) => (f / WALK_N) * WALK_LONG },
  attack: { frames: 64, fps: 30, step: 5, sharp: [[8, 31]], of: 'attack', at: (f) => f / 30 },
  barrage: { frames: 76, fps: 30, step: 5, sharp: [[29, 35]], of: 'barrage', at: (f) => f / 30 },
  die: { frames: 53, fps: 20, step: 2, sharp: [[6, 13], [33, 37]], of: 'dying', at: (f) => f / 20 },
  fly: { frames: 53, fps: 20, step: 2, sharp: [[6, 13], [33, 37]], of: 'dying', at: (f) => f / 20 },
  reel: { frames: 13, fps: 30, step: 1, of: 'reel', at: (f) => Math.min(0.399, f / 30) },
  doze: { frames: 32, fps: 5, loop: true, step: 2, of: 'stand', at: (f) => f / 10, wakes: () => 0 },
  wake: { frames: 13, fps: 30, step: 1, of: 'stand', at: () => 0, wakes: (f) => f / 12 },
};
export function wardenFrame(list: string, f: number, v: number): Picture {
  const c = WARDEN_CLIPS[list], t = c.at(f);
  return paintPicked(warden(c.of, t, v, c.wakes ? 1 - c.wakes(f) : 0), v, CITY_LOOK, { rim: c.of !== 'dying' || t < WB_DIES.down });
}
