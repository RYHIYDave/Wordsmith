// THE BOOKWARDEN AS HE PICKED HIM (docs/audit/2026-12-24/briefs/monsters-as-picked.md; floor 15): October's own (bookwardens.ts), PAINTED PROPERLY. His bones, his poses, his
// size, his times, his chain and where it swings are the live game's (action_f11_warden.ts: the slam and the barrage). New is the painting (picked_solid.ts): a slim stern man in one
// long black fall: lacquered plates, their lames thin grey edges, two hard lights on all of him; dull brass at collar and shoulders; the tabard's folds to its grey hem; an iron cap over the black hood; the blank white mask,
// two pink slits; iron gauntlets. NO BOOK: on the ten links hangs a marble head from the hall's busts, in two iron bands. The city's switch, off (city_two.gd).
import { BODY_ONLY } from './body_only';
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
export const wardenMoment = (which: string, t: number): Moment => {
  const m = { ...momentOf(BARRAGE_WARDEN, MOVES[which], t), dying: which === 'dying' }, s = { ...m.s }, up = Math.min(s.heelL[2], s.toeL[2], s.heelR[2], s.toeR[2]) - 0.3;
  // (one foot is always on the floor)
  if (!m.dying && up > 0) for (const k of ['heelL', 'toeL', 'ankleL', 'heelR', 'toeR', 'ankleR'] as const) s[k] = add(s[k], [0, 0, -up]);
  return { ...m, s };
};

/** The flail at a moment: the haft's two ends, the links' ends in a row, the marble head's middle, its ways (its face, its left, its crown). */
export interface Flail { butt: V3; end: V3; chain: V3[]; head: V3; F: F3; held: boolean }
/** From the marble head's middle to the ring in its crown; how round it is. */
const CROWN = 8.6, ROUND = 6.4;
/** How far under its middle the lowest of the marble head is, turned so. */
const hangs = (F: F3): number => Math.max(...([[-0.7, 0, 2.6, 5.4], [1.5, 0, -3.6, 4.6], [3.4, 0, -6.6, 1.6], [-1.7, 0, -7.4, 3.1], [-0.6, 0, 8.4, 1.4]] as const).map(([f, l, u, r]) => r - (F[0][2] * f + F[1][2] * l + F[2][2] * u)));
export function flailAt(which: string, t: number, m: Moment): Flail {
  const on = (w: string, q: number, n: Moment): Flail => {
    const k = tomeAt(n.s, w === 'attack' ? tomeWayOf('attack', slamWarp(q)) : tomeWayOf(w === 'barrage' ? 'stand' : w, q)), [bd, bs, bu] = k.frame;
    let c = add(k.end, add(sub(k.tie, k.end), mul(bd, CROWN - 0.6)));
    c = [c[0], c[1], Math.max(ROUND + 0.3, c[2])];
    // (once round over him, over the cap; then HELD far out past his right shoulder, straining, clear of his own head from every side, till the blow takes it)
    const f = q * 30, on2 = w === 'attack' ? step(4, 6, f) * (f < 24 - 1e-6 ? 1 : 0) : 0, look = w === 'attack' ? step(0.2, 0.4, q) * (1 - step(0.8, 0.84, q)) : 0;
    if (on2 > 0) {
      const d = sub(c, k.end), L = len(d), r = clamp((f - 5) / 9), shake = f > 14 && f < 23 ? (Math.round(f) % 2 ? 1.6 : -1.6) : 0, az = (f < 14 ? -68 - 376 * (0.45 * r + 0.55 * step(0, 1, r)) : f < 22 ? -444 - 22 * ((f - 14) / 8) : -466 - 34 * ((f - 22) / 2) ** 2) + shake, el = f < 9 ? -58 + 74 * step(3, 9, f) : f < 14 ? 16 : f < 22 ? 16 - 14 * step(14, 22, f) : 2 - 41 * ((f - 22) / 2) ** 2, A = (az * TAU) / 360, E = (el * TAU) / 360;
      c = lerp3(c, add(k.end, [Math.cos(A) * Math.cos(E) * L, Math.sin(A) * Math.cos(E) * L, Math.sin(E) * L]), on2);
    }
    const down = w === 'attack' && q >= SLAM_HIT - 0.001 ? 1 - step(1.15, 1.45, q) : 0, back = norm(sub(k.end, c)), U = on2 > 0 ? back : norm(add(lerp3(mul(bd, -1), back, 0.6), [0, 0, 0.35 * down])), own = add(mul(bu, 0.9), mul(bs, -0.42)), F = waysOf(down > 0 ? lerp3(own, [0.35, -0.55, 0.8], down) : look > 0 ? lerp3(own, [1, 0, -0.15], look) : own, U), rests = hangs(F) - (w === 'attack' && q >= SLAM_HIT - 0.001 && q < 1.3 ? 0.9 : 0.1);
    if (c[2] < rests) c = [c[0], c[1], rests];
    const tie = add(c, mul(U, CROWN));
    return { butt: k.butt, end: k.end, chain: Array.from({ length: TOME.links + 1 }, (_, i) => lerp3(k.end, tie, i / TOME.links)), head: c, F, held: true };
  };
  if (which !== 'dying' || t < WB_DIES.burst) return on(which, t, m);
  // THE CHAIN PARTS: the head goes on by itself, comes down, rolls away to his right and lies on its cheek; three links stay on the haft, which drops from his hand
  const q0 = WB_DIES.burst - 0.001, a = on('dying', q0, wardenMoment('dying', q0)), u = clamp((t - WB_DIES.burst) / 0.34), hop = clamp((t - WB_DIES.burst - 0.34) / 0.2), roll = 1 - (1 - clamp((t - WB_DIES.burst) / 0.9)) ** 2;
  const head: [number, number, number] = [a.head[0] + (30 - a.head[0]) * roll, a.head[1] + (-45 - a.head[1]) * roll, a.head[2] + (ROUND - 0.2 - a.head[2]) * u * u + 10 * hop * (1 - hop)];
  const th = 3.45 * roll, axis = norm([0.35, 1, 0]), spin = (v: V3): V3 => add(add(mul(v, Math.cos(th)), mul(cross(axis, v), Math.sin(th))), mul(axis, dot(axis, v) * (1 - Math.cos(th)))), F = a.F.map(spin) as unknown as F3;
  head[2] = Math.max(head[2], hangs(F) - 0.1);
  const links = (end: V3, d: V3): V3[] => [0, 1, 2, 3].map((i) => { const p = add(end, mul(d, i * 1.6)); return [p[0], p[1], Math.max(0.8, p[2])] as V3; });
  const hung = (n: Moment, q: number): [V3, V3] => { const k = tomeAt(n.s, tomeWayOf('dying', q)); return [k.butt, k.end]; };
  if (t < WB_DIES.drop) { const [butt, end] = hung(m, t); return { butt, end, chain: links(end, norm(sub(tomeAt(m.s, tomeWayOf('dying', t)).tie, end), [0, 0, -1])), head, F, held: true }; }
  const [b0, e0] = hung(wardenMoment('dying', WB_DIES.drop - 0.001), WB_DIES.drop - 0.001), k = clamp((t - WB_DIES.drop) / 0.3), h2 = clamp((t - WB_DIES.drop - 0.3) / 0.14), mid = lerp3(b0, e0, 0.5), half = len(sub(e0, b0)) / 2, d = norm(lerp3(norm(sub(e0, b0)), norm([0.55, -0.84, 0]), k));
  const c: V3 = [mid[0] + 9 * k, mid[1] - 9 * k, mid[2] + (1.2 - mid[2]) * k * k + 5 * h2 * (1 - h2)], end = add(c, mul(d, half));
  return { butt: add(c, mul(d, -half)), end, chain: links(end, norm(lerp3([0, 0, -1], [0.9, -0.2, -0.05], k))), head, F, held: false };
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
    const p = o.piece(M.Lacquer, `greave${n}`), kf = norm(sub(fwd, mul(shin, dot(fwd, shin))), [1, 0, 0]);
    o.lump(p, add(knee, mul(kf, 0.6)), [kf, cross(shin, kf), shin], [rK * 1.12, rK * 1.2, rK * 1.3], { nu: 14, nv: 9 });
    o.part = `foot${n}`;
    const f = o.piece(M.Boot, `boot${n}`, { dk: -0.04, paint: (u) => (u > 8 ? { dk: 0.08 } : null) }), sl = o.piece(M.Cord, `boot${n}`, { dk: -0.08 });
    o.tube(f, [add(heel, [0, 0, 2.2]), add(lerp3(heel, toe, 0.35), [0, 0, 2.7]), add(lerp3(heel, toe, 0.72), [0, 0, 2.0]), add(toe, [0, 0, 1.5])], [2.1, 2.45, 2.3, 1.45], { n: 13 });
    o.tube(sl, [add(heel, [0, 0, 0.5]), add(lerp3(heel, toe, 0.6), [0, 0, 0.5]), add(toe, [0, 0, 0.5])], [2.0, 2.35, 1.4], { n: 10, flat: [[0, 0, 1], 0.28] });
  }
}
/** THE COAT: one long black fall from his collar to the grey hem. A breast and a back of black lacquer; from the ribs to the middle of his thighs narrow lames, flat one over the
 *  other, each no more than a thin grey edge, broken here and there; the tabard's long upright folds run down through them to the hem. */
function coat(o: Figure, m: Moment, lag: V3): void {
  const { s } = m, [cf, cl, cu] = s.chest, be = s.belly, f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), l: V3 = [-f[1], f[0], 0], waist = add(s.pelvis, mul(s.hips[2], B.waist * 0.6)), [rH] = B.legR;
  const thigh = (k: number, pad: number): [V3, V3, V3] => { const a = lerp3(s.hipL, s.kneeL, k), b = lerp3(s.hipR, s.kneeR, k), c = lerp3(a, b, 0.5), F = Math.abs(dot(sub(a, b), f)), W = Math.abs(dot(sub(a, b), l)); return [add(c, mul(lag, 0.7 * k)), mul(f, Math.max(B.pelvisDeep + 1.1, F / 2 + rH * 0.86) + pad), mul(l, Math.max(B.pelvisHalf + 1.0, W / 2 + rH * 0.86) + pad)]; };
  // FROM THE RIBS TO THE HEM
  o.part = 'tabard';
  const pts: [V3, V3, V3, number][] = [[add(s.ribs, mul(cu, -0.6)), mul(cf, B.ribDeep + 1.6), mul(cl, B.ribHalf + 1.6), 0], [waist, mul(be[0], B.waistDeep + 1.4), mul(be[1], B.waistHalf + 1.4), 0.12], [add(s.pelvis, mul(s.hips[2], -1)), mul(s.hips[0], B.pelvisDeep + 1.5), mul(s.hips[1], B.pelvisHalf + 1.5), 0.5], [...thigh(0.55, 0), 0.8], [...thigh(1.06, 0), 0.8]];
  let at = 0;
  const hoops: Hoop[] = pts.map(([c, u, v, fold], i) => { if (i) at += Math.max(0.8, len(sub(c, pts[i - 1][0]))); return { c, u, v, fold, at }; });
  robe(o, 'coat', hoops, { m: M.Black, folds: 7, seed: 5.1, torn: 0.2, ph: m.wind, inside: M.Black, lag: mul(lag, 0.6), skirt: hoops[2].at });
  const cloth = o.pieces[o.pieces.length - 1], bare = cloth.paint!, belt = hoops[2].at - 2.4, low = hoops[2].at + (hoops[3].at - hoops[2].at) * 0.86, turn = (a: number, z: number): number => { const w = a * TAU + 0.12 * Math.sin(z * 0.16 + 5.1); return 0.62 * Math.sin(w * 7 + 5.1) + 0.38 * Math.sin(w * 10 + 5.1 * 2.3 + 0.8 * Math.sin(m.wind * TAU + a * TAU)); };
  cloth.paint = (a, z, back) => {
    const was = bare(a, z, back);
    if (was?.gone) return was;
    // (a strap of hide where the skirt hangs from: dark, no gold)
    if (Math.abs(z - belt) < 0.85) return { m: M.Boot, dk: -0.02 + (Math.abs(z - belt) > 0.55 ? -0.1 : 0) };
    // (the folds: long, upright, dark in their hollows, from the ribs to the hem)
    const deep = step(2, belt + 4, z), fold = turn(a, z), hollow = fold < -0.4 ? -0.17 * deep : fold > 0.55 ? 0.07 * deep : 0;
    if (z < low) {
      const k = z / 3.3, i = Math.floor(k), q = (k - i) * 3.3;
      if (q > 2.7 && Math.abs(z - belt) > 1.6 && noise(a * 21 + i * 7, i, 47) > 0.44) return { m: M.Lacquer, dk: 0.23 + hollow };
      return { m: M.Lacquer, dk: hollow - 0.02 };
    }
    return { dk: hollow + (z - low < 0.7 ? 0.1 : 0) };
  };
  const H = hoops[4], hm = o.piece(M.Hem, 'coat', { bold: 1.1, paint: (u) => (noise(u * 0.5, 0, 24) > 0.72 ? { dk: -0.12 } : null) });
  o.tube(hm, Array.from({ length: 61 }, (_, i) => { const a = (i / 60) * TAU, d = add(mul(H.u, Math.cos(a)), mul(H.v, Math.sin(a))), r = len(d); return add(add(H.c, mul(d, 1 + (0.8 * turn(a / TAU, H.at)) / r)), add(mul(mul(lag, 0.6), 0.55 + 0.45 * Math.max(0, -Math.cos(a))), [0, 0, 0.35])); }), Array(61).fill(0.5), { n: 6, caps: false });
  // THE BREAST AND THE BACK: one smooth shell, a keel down his breast
  o.part = 'coat';
  const G = (c: V3, u: V3, v: V3): { c: V3; u: V3; v: V3 } => ({ c, u, v }), br = [G(add(s.neck, mul(cu, 0.2)), mul(cf, 4.1), mul(cl, 4.8)), G(lerp3(s.ribs, s.neck, 0.72), mul(cf, B.ribDeep + 1.4), mul(cl, B.shoulderHalf + 0.6)), G(lerp3(s.ribs, s.neck, 0.36), mul(cf, B.ribDeep + 2.2), mul(cl, B.ribHalf + 1.9)), G(add(s.ribs, mul(cu, -1.6)), mul(cf, B.ribDeep + 1.8), mul(cl, B.ribHalf + 1.8))], rows: V3[][] = [], ks: number[] = [];
  for (let i = 0; i < 3; i++) for (let q = i ? 1 : 0; q <= 4; q++) { const k = q / 4, e = i === 0 ? Math.sin(k * TAU * 0.25) : k, c = lerp3(br[i].c, br[i + 1].c, k), u = lerp3(br[i].u, br[i + 1].u, e), v = lerp3(br[i].v, br[i + 1].v, e); ks.push(i + k); rows.push(Array.from({ length: 49 }, (_, j) => { const a = (j / 48) * TAU, near = Math.min(a, TAU - a), d = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))); return add(c, mul(d, 1 + (0.9 * Math.exp(-((near / 0.2) ** 2)) * step(0.4, 1.4, i + k) * (i + k < 2.6 ? 1 : 0.6)) / Math.max(1, len(d)))); })); }
  const bp = o.piece(M.Lacquer, 'coat', { paint: (a, z) => {
    const w = Math.abs(((a * 2 + 0.5) % 1) - 0.5) * 2, mid = Math.abs(a > 0.5 ? a - 1 : a) * TAU;
    // (the one light of his breast: a hard narrow streak down beside the keel, broken twice)
    if (z > 1.12 && z < 2.6 && Math.abs(a - 0.052 - 0.006 * Math.sin(z * 5)) < 0.02 && Math.abs(z - 1.62) > 0.07 && Math.abs(z - 2.2) > 0.1) return { tone: z < 1.62 ? 6 : 5 };
    if (z > 2.84) return { dk: noise(a * 34, 2, 47) > 0.45 ? 0.15 : -0.02 };
    if (w > 0.96) return { dk: -0.16 };
    if (mid < 0.05 && z > 1) return { dk: -0.12 };
    return noise(a * 26, z * 1.4, 46) > 0.74 ? { dk: -0.08 } : null;
  } });
  o.net(bp, rows.reverse(), (i, j) => [j / 48, ks[ks.length - 1 - i]], { closed: true });
  // THE COLLAR, its thin dull brass
  const co = o.piece(M.Lacquer, 'coat', { dk: 0.02 }), cb = o.piece(M.Brass, 'collar', { dk: -0.06, paint: (u) => (noise(u * 0.6, 4, 48) > 0.62 ? { dk: -0.14 } : null) }), ring = (z: number, a: number, b: number): V3[] => Array.from({ length: 25 }, (_, i) => { const q = (i / 24) * TAU; return add(add(s.neck, mul(cu, z)), add(mul(cf, Math.cos(q) * a), mul(cl, Math.sin(q) * b))); });
  o.tube(co, ring(0.2, 5.0, 6.0), Array(25).fill(0.9), { n: 8, caps: false });
  o.tube(cb, ring(0.9, 5.2, 6.2), Array(25).fill(0.4), { n: 6, caps: false });
}
/** AN ARM: over the shoulder two lames, close to it, a thin edge of dull brass; plate to the elbow, its cop, the vambrace; an iron gauntlet with its cuff. */
function arm(o: Figure, n: 'L' | 'R', m: Moment, k: Flail, v: number): void {
  const { s } = m, L = n === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, h = L ? s.handL : s.handR, [r0, r1, r2] = B.armR, fore = norm(sub(h, el), [0, 0, -1]), up = norm(sub(el, sh), [0, 0, -1]), [cf, cl, cu] = s.chest, out = L ? cl : mul(cl, -1);
  o.part = `arm${n}`;
  const scr = (seed: number) => (u: number, x: number): { dk: number } | null => (noise(u * 0.6, x * 8, seed) > 0.7 ? { dk: -0.12 } : null);
  const a = o.piece(M.Lacquer, `arm${n}`, { paint: scr(51) });
  o.tube(a, [sh, lerp3(sh, el, 0.5), el], [r0 * 1.14, r0 * 1.14, r1 * 1.14], { n: 16 });
  // (the lames of the shoulder: from under up, each laid over the next; the one toward the light has the light)
  const S = SIDES[v], toward = (L ? 1 : -1) * (cl[0] * S.f[0] + cl[1] * S.l[0]) < 0;
  const ax = norm(add(mul(cu, 0.9), add(mul(out, 0.42), mul(up, -0.25)))), W = waysOf(cf, ax);
  for (let i = 1; i >= 0; i--) {
    const q = o.piece(toward && !i ? M.Gloss : M.Lacquer, `paul${n}`, { dk: i ? -0.02 : 0.03, inside: M.Black, paint: (x, z) => (z < (i ? -1 : 0.1) ? { m: M.Brass, dk: noise(x * 22, i, 53) > 0.6 ? -0.16 : -0.03 } : noise(x * 26, z * 4, 54 + i) > 0.72 ? { dk: -0.12 } : null) });
    const c = add(sh, add(mul(cu, 1.3 - i * 0.7), add(mul(out, 0.9), mul(up, i * 1.8))));
    o.lump(q, c, W, [r0 * (1.72 - 0.1 * i), r0 * (1.6 - 0.1 * i), r0 * 1.06], { from: i ? 0.02 : -0.14, nu: 30, nv: 8 });
  }
  o.part = `fore${n}`;
  const cop = o.piece(M.Lacquer, `fore${n}`);
  o.lump(cop, el, waysOf(norm(sub(up, fore), mul(cf, -1)), fore), [r1 * 1.26, r1 * 1.2, r1 * 1.24], { nu: 14, nv: 9 });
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
  const s = o.piece(M.Air, 'air', { air: true, bold: 1.4, paint: (u, x) => { const old = 1 - u / N, lane = Math.floor(x * 7); if (slam && old < 0.16) return { gone: true }; const long = 0.62 + 0.38 * hash(lane, 7, 81) - age * 0.3; if (old > long || old < 0.03 || noise(u * 1.1, lane * 3.1, 82) < 0.3 + 0.45 * old || (x * 7) % 1 < 0.14 + 0.5 * old) return { gone: true }; return lane === 4 ? { m: M.Pink, tone: old < 0.25 ? 4 : old < 0.5 ? 2 : 1 } : { tone: Math.round(clamp(5.4 - old * 5 - age, 0, 6)) }; } });
  o.net(s, rows, (i, j) => [i, j / 8]);
}
/** WHERE IT COMES DOWN: three cracks in the stone under it; the floor's own dark dust, low and torn, shoved out to either side; a few dark chips. */
function struck(o: Figure, t: number): void {
  const u = (t - SLAM_HIT) / 0.6, lies = t >= SLAM_HIT - 1e-6 && t < 1.32;
  if (!lies) return;
  o.part = 'air';
  const c = flailAt('attack', SLAM_HIT, wardenMoment('attack', SLAM_HIT)).head, open = clamp(0.55 + (t - SLAM_HIT) * 9), stone = (group: string, tone: number): number => o.piece(M.Cap, group, { air: true, noShade: true, bold: 1.3, paint: () => ({ tone }) });
  for (const [i, a0] of [[0, -0.35], [1, 1.75], [2, 3.5]] as const) {
    let p: V3 = [c[0] + Math.cos(a0) * 3, c[1] + Math.sin(a0) * 3, 0.15], a = a0;
    for (let n = 0; n < 4 * open; n++) { a = a0 + (hash(n, i, 97) - 0.5) * 1.3; const e: V3 = [p[0] + Math.cos(a) * 4.6, p[1] + Math.sin(a) * 4.6, 0.15], r = 0.95 - 0.2 * n; o.tube(stone(`crack${i}`, 0), [p, e], [r, r * 0.8], { n: 5, flat: [[0, 0, 1], 0.12] }); p = e; }
  }
  if (u >= 1) return;
  const go = 1 - (1 - clamp(u + 0.08)) ** 2.4;
  for (let i = 0; i < 26; i++) {
    // (to his left and his right of it, hardly before it; it keeps to the floor)
    const side = i % 2 ? 1 : -1, a = side * (TAU / 4 + (hash(i, 1, 91) - 0.5) * 1.5), far = 7.5 + (6 + 17 * hash(i, 2, 91)) * go, z = 0.8 + (1 + 5 * hash(i, 3, 91)) * 4 * u * (1 - u), p: V3 = [c[0] + Math.cos(a) * far, c[1] + Math.sin(a) * far, z], long = 1.4 + 3.6 * (1 - u) * hash(i, 4, 91), chip = i % 6 === 0, r = (chip ? 0.6 : 0.95) * (1.1 - 0.6 * u);
    if (hash(i, 5, 91) < u * 0.9 - 0.15) continue;
    o.tube(stone(`dust${i}`, chip ? 1 : 2 + (i % 3 === 0 ? 1 : 0)), [p, add(p, [Math.cos(a) * long, Math.sin(a) * long, chip ? 1.2 : 0.3])], [r, r * 0.5], { n: 5 });
  }
}

/** HIM, at a moment, seen from side `v`. */
export function warden(which: string, t: number, v: number, asleep = 0): Figure {
  const m = wardenMoment(which, t), o = new Figure(), raw = mul(m.come, -1.3), lag: V3 = len(raw) > 2.8 ? mul(raw, 2.8 / len(raw)) : raw, lit = Math.min(1 - clamp(m.q.out), 1 - asleep), k = flailAt(which, t, m);
  if (asleep > 0) { const [a, b, u] = m.s.face as F3, n = asleep * 0.5; m.s = { ...m.s, face: [add(mul(a, Math.cos(n)), mul(u, -Math.sin(n))), b, add(mul(u, Math.cos(n)), mul(a, Math.sin(n)))] }; }
  legs(o, m);
  coat(o, m, lag);
  arm(o, 'L', m, k, v); arm(o, 'R', m, k, v);
  head(o, m, v, lit, lag);
  flail(o, k, which === 'attack' || which === 'barrage' ? clamp(m.glint) : 0);
  if (!BODY_ONLY.on && (which === 'attack' || which === 'barrage')) torn(o, which, t, v);
  if (!BODY_ONLY.on && which === 'attack') struck(o, t);
  if (which === 'barrage') breath(o, m, t);
  return o;
}
export const paintWarden = (which: string, t: number, v: number, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } => paintPicked(warden(which, t, v), v, CITY_LOOK, how);

/** As the game asks for them (city_two.gd): the live lists, their lengths and times; his walk twice as many pictures. Not yet woken he stands asleep on his feet, chin on his breast. */
const WALK_LONG = WB_WALK.frames / WB_WALK.fps, WALK_N = WB_WALK.frames * 2;
export const WARDEN_CLIPS: Record<string, OClip> = {
  idle: { frames: 32, fps: 10, loop: true, step: 2, of: 'stand', at: (f) => f / 10 },
  walk: { frames: WALK_N, fps: WALK_N / WALK_LONG, loop: true, step: 1, of: 'walk', at: (f) => (f / WALK_N) * WALK_LONG },
  attack: { frames: 64, fps: 30, step: 5, sharp: [[4, 15], [23, 30]], of: 'attack', at: (f) => f / 30 },
  barrage: { frames: 76, fps: 30, step: 6, sharp: [[30, 34]], of: 'barrage', at: (f) => f / 30 },
  die: { frames: 53, fps: 20, step: 2, sharp: [[6, 13], [34, 37]], of: 'dying', at: (f) => f / 20 },
  fly: { frames: 53, fps: 20, step: 2, sharp: [[6, 13], [34, 37]], of: 'dying', at: (f) => f / 20 },
  reel: { frames: 13, fps: 30, step: 1, of: 'reel', at: (f) => Math.min(0.399, f / 30) },
  doze: { frames: 32, fps: 5, loop: true, step: 2, of: 'stand', at: (f) => f / 10, wakes: () => 0 },
  wake: { frames: 13, fps: 30, step: 1, of: 'stand', at: () => 0, wakes: (f) => f / 12 },
};
export function wardenFrame(list: string, f: number, v: number): Picture {
  const c = WARDEN_CLIPS[list], t = c.at(f);
  return paintPicked(warden(c.of, t, v, c.wakes ? 1 - c.wakes(f) : 0), v, CITY_LOOK, { rim: c.of !== 'dying' || t < WB_DIES.down });
}
