// THE PHYSICIAN'S ORDERLY AS HE PICKED HIM, PAINTED PROPERLY (docs/audit/2026-12-24/briefs/monsters-as-picked.md, number 11).
// The live game's (orderlies.ts, action_f11_orderly.ts; page docs/mockups/act2_housequiet): a big, heavy man, a head over the knight, thick in shoulder, arm and belly; a long coat of
// grey-white canvas, its sleeves rolled over bare forearms; a heavy black apron of oilcloth from chest to shins; a white cap, a gauze mask tied with black cord; a ring of
// iron keys; THE QUIETING MALLET, a head of dark wood in two black iron hoops, on his right shoulder. Body, poses, times are the game's, dressed moment by moment.
// Two things of the pose are put right: the mallet's handle ran through the joint of his shoulder, it lies on the shoulder now, his fist nearer its head; and the apron
// covers him whole, where the coat came through it at the knees.
import { GURNEY_ORDERLY, BLOW_HIT, BLOW_STRIKE, GURNEY_HIT, GURNEY_STRIKE } from './action_f11_orderly';
import { MALLET, ORDERLY_BODY as B } from './orderlies';
import { OD_DIES, OD_WALK } from './orderlies_moves';
import { momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { SIDES } from './dead_solid';
import type { Picture } from './dead_solid';
import { CITY_LOOK, M, eyeAt, fist, hung } from './city_picked';
import { TAU, hand, robe, waysOf } from './cult_picked';
import type { F3, Hoop } from './cult_picked';
import { Figure, add, clamp, cross, dot, hash, len, lerp3, mul, noise, norm, paintPicked, plus, step, sub } from './picked_solid';
import type { Stamp, V3 } from './picked_solid';

const MOVES: Record<string, MobMove> = { stand: GURNEY_ORDERLY.stand, walk: GURNEY_ORDERLY.walk!, attack: GURNEY_ORDERLY.attack, gurney: GURNEY_ORDERLY.more!.gurney as MobMove, reel: GURNEY_ORDERLY.reel!, dying: GURNEY_ORDERLY.dying! };
const RIDE = 4.5;
/** How much of it lies on his shoulder at a moment, 1 to 0. */
const carried = (which: string, t: number): number => (which === 'attack' || which === 'gurney' ? Math.max(1 - step(0, 0.15, t), step(1.86, 2.28, t)) : which === 'dying' ? 1 - step(0, 0.2, t) : 1);
/** HIM AT A MOMENT, the mallet's handle on his shoulder and not in it. */
export function orderlyMoment(which: string, t: number): Moment {
  const m = { ...momentOf(GURNEY_ORDERLY, MOVES[which], t), dying: which === 'dying' }, s = { ...m.s }, w = carried(which, t);
  if (w > 0) {
    // (its head carried out over the shoulder, clear of his own)
    s.point = norm(add(s.point, [0, -0.26 * w, 0]));
    const p = s.point, d = sub(s.shoulderR, s.handR), off = sub(add(s.handR, mul(p, dot(d, p))), s.shoulderR), n = norm(sub([0, 0, 1], mul(p, p[2])), [1, 0, 0]), need = Math.max(0, 5.1 - dot(off, n)) * w;
    s.handR = add(s.handR, mul(n, need)); s.elbowR = add(s.elbowR, mul(n, need * 0.45));
  }
  return { ...m, s };
}
interface Mal { butt: V3; neck: V3; head: V3; p: V3; a: V3 }
/** THE MALLET at a moment: its butt, where the handle goes into the head, the head's middle, the way of the handle, the way of its two faces. */
export function malletAt(which: string, t: number, m: Moment): Mal {
  const at = (q: Moment, w: number): Mal => { const { s } = q, p = s.point, a = norm(sub(s.across, mul(p, dot(s.across, p))), [0, 0, 1]), up = MALLET.neck - RIDE * w, head = add(s.handR, mul(p, up)); return { butt: add(s.handR, mul(p, MALLET.butt - RIDE * w)), neck: add(head, mul(p, -MALLET.r)), head, p, a }; };
  if (which !== 'dying' || t < OD_DIES.drop) return at(m, carried(which, t));
  // (it slips from him, falls behind him to his right, and lies)
  const from = at(orderlyMoment('dying', OD_DIES.drop - 0.001), 0), k = clamp((t - OD_DIES.drop) / 0.36), hop = clamp((t - OD_DIES.drop - 0.36) / 0.16), p1 = norm([-0.8, -0.6, 0.02]), e = k * k, p = norm(lerp3(from.p, p1, k)), a1 = norm(cross(p1, [0, 0, 1])), a = norm(sub(lerp3(from.a, a1, k), mul(p, dot(lerp3(from.a, a1, k), p))));
  const h1: V3 = [-24, -22, MALLET.r + 0.4], head: V3 = [from.head[0] + (h1[0] - from.head[0]) * k, from.head[1] + (h1[1] - from.head[1]) * k, from.head[2] + (h1[2] - from.head[2]) * e + 1.6 * 4 * hop * (1 - hop)];
  const low = 1.2, dip = k >= 1 ? norm([p1[0], p1[1], (MALLET.r + 0.4 - low) / 33]) : p;
  return { head, p: dip, a, neck: add(head, mul(dip, -MALLET.r)), butt: add(head, mul(dip, MALLET.butt - MALLET.neck)) };
}
function mallet(o: Figure, k: Mal, glint: number): void {
  o.part = 'mallet';
  const w = o.piece(M.Ash, 'haft', { paint: (u, v) => (u > 5 && u < 17 ? { dk: 0.07 } : Math.abs(Math.sin(v * TAU * 1.5 + 0.4 * Math.sin(u * 0.4))) < 0.14 ? { dk: -0.16 } : noise(u * 0.4, v * 3, 14) > 0.74 ? { dk: -0.12 } : null) });
  o.tube(w, [k.butt, add(k.butt, mul(k.p, 1.4)), add(k.butt, mul(k.p, 3)), lerp3(k.butt, k.neck, 0.5), k.neck], [1.55, 1.6, 1.02, 1.05, 1.3], { n: 10 });
  // (the head: one block of dark lignum turned round, a little fuller in its middle, its two faces beaten flat and pale at their edges)
  const L = MALLET.head / 2 + 0.6, r = MALLET.r + 0.15, X = k.a, h = o.piece(M.Lignum, 'maul', { paint: (u, v) => {
    const e = Math.min(u, 2 * L - u);
    if (e < 0.02) return { dk: 0.02 };
    if (e < 1.0) return { dk: noise(v * 14, u, 31) > 0.45 ? 0.16 : 0.03 };
    if (Math.abs(v - 0.3 - 0.02 * Math.sin(u)) < 0.012 && u > L) return { dk: -0.26 };
    return Math.abs(Math.sin(v * TAU * 4 + 0.7 * Math.sin(u * 0.5 + v * 9))) < 0.2 ? { dk: -0.12 } : noise(u * 0.4, v * 9, 32) > 0.72 ? { dk: 0.07 } : null;
  } });
  const c = (x: number): V3 => add(k.head, mul(X, x));
  o.tube(h, [c(-L), c(-L), c(-L + 0.7), c(-L * 0.4), c(L * 0.4), c(L - 0.7), c(L), c(L)], [0.05, r * 0.86, r * 0.97, r * 1.04, r * 1.04, r * 0.97, r * 0.86, 0.05], { n: 22, caps: false });
  for (const q of [-1, 1]) {
    const m0 = q * L * 0.62, b = o.piece(M.Hoop, `hoop${q}`, { paint: (u, v) => { const n = (v * 7) % 1; return Math.abs(u - 1.3) < 0.55 && Math.abs(n - 0.5) < 0.09 ? { dk: 0.3 } : u < 0.35 || u > 2.3 ? { dk: 0.1 } : noise(u, v * 12, 33 + q) > 0.75 ? { dk: -0.1 } : null; } });
    o.tube(b, [c(m0 - 1.3), c(m0 - 1.3), c(m0 + 1.3), c(m0 + 1.3)], [r * 0.9, r + 0.62, r + 0.62, r * 0.9], { n: 22, caps: false });
    if (glint > 0.05) o.hearths.push({ p: c(m0), r: 4 + 4 * glint, a: 0.3 * glint, c: '#c0206a' });
  }
}

/** HIS HEAD: the drained face of the Hushed between a white linen cap and the gauze over his nose and mouth; the gauze tied behind with black cord. */
function head(o: Figure, m: Moment, v: number, lit: number, lag: V3): void {
  o.part = 'head';
  const { s } = m, eye = eyeAt(v), U0 = s.face[2], tip = norm(sub(eye, mul(U0, dot(eye, U0))), [1, 0, 0]), F = waysOf(s.face[0], norm(add(mul(U0, 0.99), mul(tip, -0.139)))), [ff] = F, R: V3 = [B.headR[0] * 1.06, B.headR[1] * 1.2, B.headR[2] * 1.12], c = plus(s.head, F, 0.3, 0, 0.2), at = (f: number, l: number, u: number): V3 => plus(c, F, f * R[0], l * R[1], u * R[2]);
  const sk = o.piece(M.Skin, 'head', { paint: (a, z) => (Math.abs(a > 0.5 ? a - 1 : a) < 0.3 && z > -0.3 ? { dk: -0.34 } : z > 0.3 ? { dk: -0.2 } : null) });
  o.lump(sk, c, F, R, { nu: 26, nv: 16 });
  // (the nape, thick; the brow; the ears)
  o.tube(sk, [plus(s.neck, s.chest as F3, -0.5, 0, -1), at(-0.25, 0, -0.35)], [3.7, 3.3], { n: 14 });
  o.tube(sk, [at(0.72, 0.62, 0.3), at(0.95, 0.2, 0.33), at(0.95, -0.2, 0.33), at(0.72, -0.62, 0.3)], [0.5, 0.6, 0.6, 0.5], { n: 8 });
  for (const y of [-1, 1]) { const e = o.piece(M.Skin, 'head', { dk: 0.02 }); o.lump(e, at(-0.05, y * 1.0, -0.1), F, [1.25, 0.75, 1.7], { nu: 10, nv: 7 }); }
  // THE CAP: linen, full over his crown, gathered into a band that sits low on his brow
  const cap = o.piece(M.Linen, 'cap', { paint: (a, z) => (Math.sin(a * TAU * 9 + 0.6 * Math.sin(z * 5)) > 0.72 && z < 0.72 ? { dk: -0.12 } : null) });
  o.lump(cap, at(-0.12, 0, 0.5), F, [R[0] * 1.1, R[1] * 1.1, R[2] * 0.76], { from: -0.12, nu: 34, nv: 12 });
  const band = o.piece(M.Linen, 'cap', { dk: -0.03, paint: (u) => (u % 2.6 < 0.4 ? { dk: -0.1 } : null) });
  o.tube(band, Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return at(-0.12 + 1.06 * Math.cos(a), 1.08 * Math.sin(a), 0.44 + 0.02 * Math.cos(a)); }), Array(25).fill(0.62), { n: 8, caps: false });
  // THE GAUZE: folded in three over nose, mouth and chin, sucked in where he breathes
  const g = o.piece(M.Gauze, 'gauze', { paint: (a, z) => { const q = Math.abs(a > 0.5 ? a - 1 : a); if (q > 0.24 || z > 0.86) return { gone: true }; return (Math.abs(z - 0.3) < 0.1 || Math.abs(z + 0.25) < 0.1) && q < 0.2 ? { dk: -0.13 } : q > 0.19 ? { dk: -0.12 } : null; } });
  o.lump(g, at(0.22, 0, -0.6), F, [R[0] * 0.9, R[1] * 0.98, R[2] * 0.5], { nu: 34, nv: 14 });
  for (const y of [-1, 1]) for (const [z0, z1] of [[-0.34, -0.2], [-0.78, -0.36]] as const) { const q = o.piece(M.Cord, 'cords', { dk: 0.05 }); o.tube(q, [at(0.3, y * 0.95, z0), at(-0.15, y * 1.1, (z0 + z1) / 2), at(-0.7, y * 0.75, z1), at(-1.06, y * 0.1, -0.2)], [0.42, 0.42, 0.42, 0.42], { n: 6 }); }
  const kn = o.piece(M.Cord, 'cords', { dk: 0.08 }), k0 = at(-1.12, 0, -0.2);
  o.lump(kn, k0, F, [0.7, 1.0, 0.8], { nu: 8, nv: 6 });
  for (const y of [-1, 1]) o.tube(kn, [k0, add(k0, add(mul(F[1], y * 0.9), add([0, 0, -2.2], mul(lag, 0.3)))), add(k0, add(mul(F[1], y * (1.3 + 0.4 * Math.sin(m.wind * TAU + y))), add([0, 0, -4.6], mul(lag, 0.8))))], [0.45, 0.42, 0.3], { n: 6 });
  // (his eyes as the Hushed have them: sunk, a dull pink dot in each)
  if (dot(ff, eye) < 0.05) return;
  const S = SIDES[v], r = S.f[0] * ff[0] + S.l[0] * ff[1] >= 0, x = (l: number): number => { const p = at(0.84, l, 0); return p[0] * S.f[0] + p[1] * S.l[0]; }, side = x(0.3) < x(-0.3) === r ? 1 : -1, d = [M.Mark, 0] as const;
  const ink: Stamp['ink'] = { d, b: [M.Mark, 2], s: [M.Mark, 3], p: lit > 0.4 ? [M.Mark, 1] : d };
  for (const y of [1, -1]) { const near = y === side; o.stamps.push({ s: sk, p: at(near ? 0.83 : 0.93, y * (near ? 0.6 : 0.34), 0.08), rows: lit < 0.3 ? ['..', 'dd', 'ss'] : r ? ['bb', 'dp', 'ss'] : ['bb', 'pd', 'ss'], mid: [1, 1], through: near ? 2.4 : 4, ink }); }
}

function legs(o: Figure, m: Moment): void {
  const { s } = m, [rH, rK, rA] = B.legR;
  for (const n of ['L', 'R'] as const) {
    const L = n === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, up = (p: V3): V3 => [p[0], p[1], Math.max(0, p[2])], heel = up(L ? s.heelL : s.heelR), toe = up(L ? s.toeL : s.toeR);
    o.part = `leg${n}`;
    const th = o.piece(M.Trouser, o.part, { paint: (u, v) => (noise(u * 0.3, v * 6, 21) > 0.7 ? { dk: -0.08 } : null) });
    o.tube(th, [hip, lerp3(hip, knee, 0.5), knee, lerp3(knee, ankle, 0.4), lerp3(knee, ankle, 0.62)], [rH * 1.08, rH * 1.02, rK * 1.14, rK * 1.16, rK * 1.1], { n: 14 });
    // (the boot: a stiff shaft, a strap round it, creased at the ankle; sole and toe-cap)
    const b = o.piece(M.Boot, `boot${n}`, { paint: (u, v) => (u < 0.7 ? { dk: 0.12 } : Math.abs(u - 2.6) < 0.5 ? { m: M.Cord, dk: 0.06 } : u > 5 && Math.sin(u * 3 + v * 6) > 0.6 ? { dk: -0.12 } : null) });
    o.tube(b, [lerp3(knee, ankle, 0.5), lerp3(knee, ankle, 0.75), ankle, add(ankle, [0, 0, -1])], [rA * 1.52, rA * 1.42, rA * 1.2, rA * 1.2], { n: 14 });
    o.part = `foot${n}`;
    const f = o.piece(M.Boot, `boot${n}`, { dk: 0.02, paint: (u) => (u > 8 ? { dk: 0.08 } : null) }), sl = o.piece(M.Cord, `boot${n}`, { dk: -0.08 });
    o.tube(f, [add(heel, [0, 0, 2.2]), add(lerp3(heel, toe, 0.35), [0, 0, 2.6]), add(lerp3(heel, toe, 0.72), [0, 0, 1.9]), add(toe, [0, 0, 1.5])], [2.1, 2.4, 2.3, 1.45], { n: 13 });
    o.tube(sl, [add(heel, [0, 0, 0.5]), add(lerp3(heel, toe, 0.6), [0, 0, 0.5]), add(toe, [0, 0, 0.5])], [2.0, 2.35, 1.4], { n: 10, flat: [[0, 0, 1], 0.28] });
  }
}
/** THE COAT AND THE APRON: hoops from his throat to over his knees; the apron hung before them, a bib to the breast, a skirt to the shins, tied behind. */
function clothes(o: Figure, m: Moment, lag: V3): void {
  const { s } = m, [cf, cl, cu] = s.chest, be = s.belly, f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), l: V3 = [-f[1], f[0], 0], waist = add(s.pelvis, mul(s.hips[2], B.waist * 0.6)), [rH, rK] = B.legR;
  const thigh = (k: number, pad: number): [V3, V3, V3] => { const a = lerp3(s.hipL, s.kneeL, k), b = lerp3(s.hipR, s.kneeR, k), c = lerp3(a, b, 0.5), F = Math.abs(dot(sub(a, b), f)), W = Math.abs(dot(sub(a, b), l)); return [add(c, mul(lag, 0.7 * k)), mul(f, Math.max(B.pelvisDeep + 2.6, F / 2 + rH + 1.8) + pad), mul(l, Math.max(B.pelvisHalf + 2.8, W / 2 + rH + 1.8) + pad)]; };
  const pts: [V3, V3, V3, number][] = [
    [add(s.neck, mul(cu, 0.6)), mul(cf, 4.2), mul(cl, 4.9), 0.05], [lerp3(s.ribs, s.neck, 0.74), mul(cf, B.ribDeep + 2.0), mul(cl, B.shoulderHalf + 1.3), 0.12], [s.ribs, mul(cf, B.ribDeep + 2.7), mul(cl, B.ribHalf + 2.8), 0.25],
    [add(waist, mul(be[0], 0.9)), mul(be[0], B.waistDeep + 3.3), mul(be[1], B.waistHalf + 2.6), 0.3], [add(s.pelvis, mul(s.hips[2], -1.4)), mul(s.hips[0], B.pelvisDeep + 3.0), mul(s.hips[1], B.pelvisHalf + 3.1), 0.45], [...thigh(0.5, 0.4), 0.7], [...thigh(0.94, 1.4), 1.0]];
  let at = 0;
  const hoops: Hoop[] = pts.map(([c, u, v, fold], i) => { if (i) at += Math.max(0.8, len(sub(c, pts[i - 1][0]))); return { c, u, v, fold, at }; });
  o.part = 'coat';
  robe(o, 'coat', hoops, { m: M.Canvas, folds: 6, seed: 3.3, torn: 0.35, ph: m.wind, inside: M.Canvas, lag: mul(lag, 0.6), skirt: hoops[4].at });
  // (its collar, stood up and buttoned; the seam of the hem)
  const col = o.piece(M.Canvas, 'collar', { dk: 0.05 });
  o.tube(col, Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU; return add(add(s.neck, mul(cu, 0.9)), add(mul(cf, Math.cos(a) * 4.0), mul(cl, Math.sin(a) * 4.6))); }), Array(21).fill(1.0), { n: 8, caps: false });
  // THE APRON
  o.part = 'apron';
  const belly = hoops[3], hem = hoops[6], under = Math.min(lerp3(s.kneeL, s.ankleL, 0.5)[2], lerp3(s.kneeR, s.ankleR, 0.5)[2]) - hem.c[2], down = Math.min(-3, under);
  // (over the coat all the way to its hem, then plumb from there to his shins)
  const over = (i: number, k: number): { c: V3; u: V3; v: V3; half: number; out: number } => ({ c: add(lerp3(hoops[i].c, hoops[i + 1].c, k), mul(lag, 0.6 * step(4, 6, i + k))), u: lerp3(hoops[i].u, hoops[i + 1].u, k), v: lerp3(hoops[i].v, hoops[i + 1].v, k), half: 0.98 - 0.05 * (i + k - 3), out: 1.3 + 0.9 * step(3, 5, i + k) });
  const bib = (k: number, half: number): { c: V3; u: V3; v: V3; half: number; out: number } => ({ c: lerp3(hoops[1].c, hoops[2].c, k), u: lerp3(hoops[1].u, hoops[2].u, k), v: lerp3(hoops[1].v, hoops[2].v, k), half, out: 0.75 });
  const rows = [bib(0.25, 0.5), bib(0.6, 0.56), bib(1, 0.7), { c: lerp3(hoops[2].c, belly.c, 0.5), u: lerp3(hoops[2].u, belly.u, 0.5), v: lerp3(hoops[2].v, belly.v, 0.5), half: 0.92, out: 0.8 }, { c: belly.c, u: belly.u, v: belly.v, half: 1.12, out: 0.9 }, over(3, 0.5), over(4, 0), over(4, 0.5), over(5, 0), over(5, 0.5), over(5, 1), ...[0.35, 0.7, 1].map((k) => ({ c: add(hem.c, add(mul(lag, 0.6 + 0.4 * k), [0, 0, down * k])), u: mul(hem.u, 1 - 0.1 * k), v: mul(hem.v, 1 - 0.07 * k), half: 0.83, out: 2.0 }))];
  const n = rows.length - 1, wn = 4 / n, ap = o.piece(M.Oil, 'apron', { behind: -1.9, inside: M.Cord, insideDk: -0.05, paint: (x, k) => {
    // (hemmed all round; the thin hard lights of oilcloth, broken where it creases; old stains, dull)
    const e = Math.min(x, 1 - x), w = x * 2 - 1;
    if (e < 0.022 || k < 0.02 || k > 0.985) return { dk: 0.12 };
    if (k > wn + 0.03 && k < wn + 0.12 && Math.sin(w * 26 + 2 * Math.sin(w * 7)) > 0.55) return { dk: -0.1 };
    const c = noise(w * 7 + 3, k * 5, 41);
    return noise(w * 24, k * 5, 44) > 0.42 ? { dk: -0.17 } : c > 0.77 ? { dk: -0.1 } : noise(w * 5, k * 16, 43) > 0.8 ? { dk: 0.08 } : null;
  } });
  hung(o, ap, rows, { n: 46, fold: (w, k) => { const dn = step(wn, 1, k); return dn * (0.95 * Math.sin(w * 7.5 + 0.9 + 0.5 * Math.sin(k * 5) + 0.3 * Math.sin(m.wind * TAU)) + 0.5 * Math.sin(w * 13 + 2)) + (k < wn ? 0.18 * Math.sin(w * 9 + k * 12) : 0); } });
  // (its ties: round him under the belly's fall and knotted behind, two ends hanging; the strap over his neck)
  const tie = o.piece(M.Cord, 'tie', { dk: 0.05 }), tz = (a: number): V3 => add(add(belly.c, mul(be[2], -0.6)), add(mul(belly.u, Math.cos(a) * 1.0), mul(belly.v, Math.sin(a) * 1.0)));
  o.tube(tie, Array.from({ length: 29 }, (_, i) => { const a = 1.05 + (i / 28) * (TAU - 2.1), p = tz(a), d = norm(sub(p, belly.c)); return add(p, mul(d, 0.7)); }), Array(29).fill(0.75), { n: 7, caps: false });
  const kn = add(tz(Math.PI), mul(be[0], -1.2)), bk = mul(f, -1);
  o.lump(tie, kn, be as F3, [1.0, 1.5, 1.2], { nu: 10, nv: 6 });
  for (const y of [-1, 1]) {
    o.tube(tie, [kn, add(kn, add(mul(l, y * 2.8), add(mul(bk, 0.6), [0, 0, 1.0]))), add(kn, add(mul(l, y * 3.2), [0, 0, -1.2])), kn], [0.5, 0.6, 0.6, 0.45], { n: 6 });
    o.tube(tie, [kn, add(kn, add(mul(l, y * 1.0), add(mul(bk, 0.8), [0, 0, -3.4]))), add(kn, add(mul(l, y * 1.7), add(add(mul(bk, 0.7), mul(lag, 0.7)), [0, 0, -7.5 - y])))], [0.55, 0.55, 0.42], { n: 6 });
    const b0 = rows[0], c0 = add(b0.c, mul(add(mul(b0.u, Math.cos(0.42)), mul(b0.v, y * Math.sin(0.42))), 1.12)), st = o.piece(M.Oil, 'strap', { dk: 0.04 });
    o.tube(st, [c0, add(add(s.neck, mul(cu, 0.9)), add(mul(cf, 3.2), mul(cl, y * 4.6))), add(add(s.neck, mul(cu, 1.2)), add(mul(cf, -2.4), mul(cl, y * 4.2))), add(add(s.neck, mul(cu, 0.6)), mul(cf, -4.9))], [0.8, 0.85, 0.85, 0.8], { n: 7 });
  }
}
/** THE KEYS of the wards at his left hip: an iron ring, five on it, each its bow, its stem and its bit. */
function keys(o: Figure, m: Moment, lag: V3): void {
  o.part = 'keys';
  const { s } = m, waist = add(s.pelvis, mul(s.hips[2], B.waist * 0.3)), hook = add(add(waist, mul(s.hips[1], B.pelvisHalf + 4.3)), mul(s.hips[0], 0.4)), c = add(add(hook, [0, 0, -2.6]), mul(lag, 0.4)), ir = o.piece(M.Iron, 'keys', { dk: 0.1 }), f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
  o.tube(ir, Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * TAU; return add(c, add(mul(f, Math.cos(a) * 2.1), [0, 0, Math.sin(a) * 2.1])); }), Array(15).fill(0.42), { n: 6, caps: false });
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.34 + 0.14 * Math.sin(m.wind * TAU * 2 + i), t = add(c, add(mul(f, Math.sin(a) * 2.1), [0, 0, -Math.cos(a) * 2.1])), d = norm(add(add(mul(f, Math.sin(a) * 0.9), [0, 0, -1]), mul(lag, 0.12))), lg = 4 + 1.3 * hash(i, 1, 51), e = add(t, mul(d, lg)), k = o.piece(M.Iron, `key${i}`, { dk: i % 2 ? -0.08 : 0.12 }), x = norm(cross(d, s.hips[1]), f);
    o.tube(k, [t, add(t, mul(d, 0.8)), e], [0.62, 0.36, 0.36], { n: 6 });
    o.tube(k, [add(e, mul(d, -0.5)), add(add(e, mul(d, -0.5)), mul(x, 1.3))], [0.5, 0.45], { n: 5 });
  }
}
function arm(o: Figure, n: 'L' | 'R', m: Moment, k: Mal, held: boolean): void {
  const { s } = m, L = n === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, h = L ? s.handL : s.handR, [r0, r1, r2] = B.armR, fore = norm(sub(h, el), [0, 0, -1]), up = norm(sub(el, sh), [0, 0, -1]);
  o.part = `arm${n}`;
  const sl = o.piece(M.Canvas, `sleeve${n}`, { dk: 0.02, paint: (u, v) => (Math.sin(u * 1.1 + 2.2 * Math.sin(v * TAU + 0.6)) > 0.78 ? { dk: -0.12 } : null) });
  o.tube(sl, [add(sh, mul(up, -1.6)), sh, lerp3(sh, el, 0.4), lerp3(sh, el, 0.82)], [r0 * 0.9, r0 * 1.34, r0 * 1.32, r1 * 1.42], { n: 18 });
  // (rolled over and over above his elbow, thick)
  const rl = o.piece(M.Canvas, `roll${n}`, { dk: 0.07, paint: (u) => (Math.abs(u - 1.5) < 0.28 || Math.abs(u - 2.9) < 0.25 ? { dk: -0.24 } : null) });
  o.tube(rl, [lerp3(sh, el, 0.74), lerp3(sh, el, 0.84), lerp3(sh, el, 0.98)], [r1 * 1.62, r1 * 1.76, r1 * 1.66], { n: 18 });
  // THE FOREARM, bare: thickest under the elbow, the long muscle, the tendons at the wrist
  o.part = `fore${n}`;
  const wrist = add(h, mul(fore, -2.0)), side = norm(cross(fore, s.chest[2]), s.chest[1]), a = o.piece(M.Arm, `fore${n}`, { paint: (u, v) => (Math.abs(v - 0.3) < 0.05 && u > 3 ? { dk: -0.12 } : Math.abs(v - 0.62) < 0.035 && u > 4 ? { dk: -0.08 } : null) });
  o.tube(a, [add(el, mul(fore, -0.6)), add(lerp3(el, wrist, 0.28), mul(side, L ? 0.35 : -0.35)), lerp3(el, wrist, 0.62), wrist, add(wrist, mul(fore, 0.8))], [r1 * 1.16, r1 * 1.36, r1 * 1.1, r2 * 0.98, r2 * 0.95], { n: 16 });
  if (held && (!L || len(sub(h, add(k.butt, mul(k.p, dot(sub(h, k.butt), k.p))))) < 2.2)) { const on = add(k.butt, mul(k.p, dot(sub(h, k.butt), k.p))); fist(o, n, on, k.p, el, 1.05, 1.36, M.Arm); }
  else hand(o, n, h, fore, L ? add(mul(s.chest[1], -1), [0, 0, -0.3]) : add(s.chest[1], [0, 0, -0.3]), 0.42, 1.42, M.Arm);
}

/** THE AIR the mallet tears as it comes down: a thin torn sheet behind its head, and gone in three pictures. */
function torn(o: Figure, which: string, t: number, v: number): void {
  const [from, hit] = which === 'attack' ? [BLOW_STRIKE[0], BLOW_HIT] : [GURNEY_STRIKE[0], GURNEY_HIT], late = t - hit;
  if (t <= from + 1e-6 || late > 0.075) return;
  o.part = 'air';
  const N = 24, age = Math.max(0, Math.round(late * 30)), to = Math.min(t, hit), rows: V3[][] = [], eye = eyeAt(v), span = which === 'attack' ? 0.043 : 0.06, headAt = (q: number): V3 => malletAt(which, q, orderlyMoment(which, q)).head;
  let across: V3 = [0, 0, 1];
  for (let i = 0; i <= N; i++) { const q = to - span * (1 - i / N), c = headAt(q); across = norm(cross(sub(headAt(q + 0.002), headAt(q - 0.004)), eye), across); rows.push(Array.from({ length: 9 }, (_, j) => add(c, mul(across, ((j / 8) * 2 - 1) * MALLET.r * 1.3)))); }
  const s = o.piece(M.Air, 'air', { air: true, bold: 1.4, paint: (u, x) => { const old = 1 - u / N, lane = Math.floor(x * 7), long = 0.62 + 0.38 * hash(lane, 7, 61) - age * 0.3; if (old > long || old < 0.03 || noise(u * 1.1, lane * 3.1, 62) < 0.3 + 0.45 * old || (x * 7) % 1 < 0.14 + 0.5 * old) return { gone: true }; return lane === 2 ? { m: M.Pink, tone: old < 0.25 ? 4 : old < 0.5 ? 2 : 1 } : { tone: Math.round(clamp(5.4 - old * 5 - age, 0, 6)) }; } });
  o.net(s, rows, (i, j) => [i, j / 8]);
}
/** WHERE IT GOES INTO THE FLOOR: grit and splinters flung up and out from under it. */
function struck(o: Figure, m: Moment, t: number): void {
  const u = (t - BLOW_HIT) / 0.55;
  if (u < 0 || u >= 1) return;
  o.part = 'air';
  const k = malletAt('attack', BLOW_HIT, orderlyMoment('attack', BLOW_HIT)), low = add(k.head, mul(k.a, k.a[2] > 0 ? -MALLET.head / 2 : MALLET.head / 2));
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996, far = (6 + 20 * hash(i, 1, 71)) * (1 - (1 - u) ** 2), z = (10 + 26 * hash(i, 2, 71)) * 4 * Math.max(0, u + 0.06) * (1 - u) * 0.8, chip = i % 3 === 0, c: V3 = [low[0] + Math.cos(a) * far, low[1] + Math.sin(a) * far * 0.9, Math.max(0.4, z)], r = (chip ? 0.55 : 0.75) * (1.25 - 0.6 * u);
    const p = o.piece(chip ? M.Lignum : M.Dust, `grit${i}`, { air: true, bold: 1.5, paint: () => ({ tone: chip ? 3 : 5 - Math.floor(u * 3) - (i % 2) }) });
    o.tube(p, [c, add(c, [Math.cos(a) * 1.4, Math.sin(a) * 1.4, chip ? 1.6 : 0.5])], [r, r * 0.6], { n: 5 });
  }
  void m;
}

/** HIM, at a moment, seen from side `v`. */
export function orderly(which: string, t: number, v: number, asleep = 0): Figure {
  const m = orderlyMoment(which, t), o = new Figure(), raw = mul(m.come, -1.5), lag: V3 = len(raw) > 3 ? mul(raw, 3 / len(raw)) : raw, lit = Math.min(1 - clamp(m.q.out), 1 - asleep), k = malletAt(which, t, m), held = which !== 'dying' || t < OD_DIES.drop;
  if (asleep > 0) { const [a, b, u] = m.s.face as F3, n = asleep * 0.55; m.s = { ...m.s, face: [add(mul(a, Math.cos(n)), mul(u, -Math.sin(n))), b, add(mul(u, Math.cos(n)), mul(a, Math.sin(n)))] }; }
  legs(o, m);
  clothes(o, m, lag);
  keys(o, m, lag);
  arm(o, 'L', m, k, held); arm(o, 'R', m, k, held);
  head(o, m, v, lit, lag);
  mallet(o, k, held ? clamp(m.glint) : 0);
  if (which === 'attack' || which === 'gurney') torn(o, which, t, v);
  if (which === 'attack') struck(o, m, t);
  return o;
}
export const paintOrderly = (which: string, t: number, v: number, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } => paintPicked(orderly(which, t, v), v, CITY_LOOK, how);

/** As the game asks for them (city_two.gd): the live lists, their lengths and times; his walk twice as many pictures. Not yet woken he stands asleep on his feet, chin on his breast. */
export interface OClip { frames: number; fps: number; loop?: boolean; step: number; sharp?: readonly (readonly [number, number])[]; of: string; at: (f: number) => number; wakes?: (f: number) => number }
const WALK_LONG = OD_WALK.frames / OD_WALK.fps, WALK_N = OD_WALK.frames * 2;
export const ORDERLY_CLIPS: Record<string, OClip> = {
  idle: { frames: 32, fps: 10, loop: true, step: 2, of: 'stand', at: (f) => f / 10 },
  walk: { frames: WALK_N, fps: WALK_N / WALK_LONG, loop: true, step: 1, of: 'walk', at: (f) => (f / WALK_N) * WALK_LONG },
  attack: { frames: 70, fps: 30, step: 5, sharp: [[22, 31]], of: 'attack', at: (f) => f / 30 },
  gurney: { frames: 70, fps: 30, step: 5, sharp: [[25, 34]], of: 'gurney', at: (f) => f / 30 },
  die: { frames: 53, fps: 20, step: 2, sharp: [[0, 3], [27, 34]], of: 'dying', at: (f) => f / 20 },
  fly: { frames: 53, fps: 20, step: 2, sharp: [[0, 3], [27, 34]], of: 'dying', at: (f) => f / 20 },
  reel: { frames: 13, fps: 30, step: 1, of: 'reel', at: (f) => Math.min(0.399, f / 30) },
  doze: { frames: 32, fps: 5, loop: true, step: 2, of: 'stand', at: (f) => f / 10, wakes: () => 0 },
  wake: { frames: 13, fps: 30, step: 1, of: 'stand', at: () => 0, wakes: (f) => f / 12 },
};
export function orderlyFrame(list: string, f: number, v: number): Picture {
  const c = ORDERLY_CLIPS[list], t = c.at(f);
  return paintPicked(orderly(c.of, t, v, c.wakes ? 1 - c.wakes(f) : 0), v, CITY_LOOK, { rim: c.of !== 'dying' || t < OD_DIES.down });
}
