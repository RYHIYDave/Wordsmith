// THE PRISON'S BAT IN THE DEAD'S LIGHT (behind DEAD_ANEW, off): the cave bat's own moves and joints (bat2_moves.ts, bat2_sculpt.ts), frame for frame;
// only its skin and its light are new: a body with weight in dark brown fur, big ears, two coals; wings of thin red skin the light shines
// through, stretched on fingers that are bone. dead_solid.ts paints it.
import { M, Solid, add, at, mix3, sub } from './dead_solid';
import type { Fr, V3 } from './dead_solid';
import { BT_K, bodyOf, wingOf } from './bat2_sculpt';
import { BT_CLIPS, poseAt } from './bat2_moves';

export const BAT = Object.fromEntries(['idle', 'walk', 'attack', 'die'].map((n) => [n, { frames: BT_CLIPS[n].frames, fps: BT_CLIPS[n].fps }]));
export function bat(move: string, i: number): Solid {
  const c = BT_CLIPS[move], t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps), Q = poseAt(c, t), B = bodyOf(Q) as (q: V3) => V3;
  const o = new Solid(), g = (p: V3): V3 => [p[0], p[1], Math.max(0.4, p[2])], b = (q: V3): V3 => g(B(q));
  let piece = 0;
  const next = (k = 0): void => { o.s = ++piece; o.k = k; };
  const o0 = B([0, 0, 0]), F: Fr = { o: o0, x: sub(B([1, 0, 0]), o0), y: sub(B([0, 1, 0]), o0), z: sub(B([0, 0, 1]), o0) };
  // ITS BODY: a barrel of fur, the ruff thick at its shoulders, a lighter belly; its legs tucked
  next(-0.02);
  o.ball(F, [-1.4, 0, -0.2], [5.6, 3.3, 3.2], M.Fur, 10, 7);
  next(0.06);
  o.ball(F, [2.4, 0, 0.7], [3.7, 3.7, 3.5], M.Fur, 10, 7);
  for (const s of [-1, 1]) { next(0); o.rod([b([-5, s * 1.4, -0.8]), b([-6.4 - Q.legs, s * 1.9, -2 - 2.4 * Q.legs]), b([-6 - Q.legs, s * 2, -3.6 - 3 * Q.legs])], [0.9, 0.7, 0.4], M.Fur, 5); }
  // ITS HEAD, turned on its neck: broad, a pug snout, a leaf of a nose, the jaw, four fangs; ears as tall as itself
  const hu = (Q.headUp * Math.PI) / 180, n0: V3 = [4.6, 0, 1.6], h = (q: V3): V3 => { const v = sub(q, n0); return [n0[0] + v[0] * Math.cos(hu) - v[2] * Math.sin(hu), q[1], n0[2] + v[0] * Math.sin(hu) + v[2] * Math.cos(hu)]; };
  const H0 = B(h([7, 0, 2.4])), H: Fr = { o: H0, x: sub(B(h([8, 0, 2.4])), H0), y: F.y, z: sub(B(h([7, 0, 3.4])), H0) };
  next(0.1);
  o.ball(H, [0, 0, 0], [3.2, 3.1, 2.9], M.Fur, 9, 7);
  next(0.02);
  o.ball(H, [2.5, 0, -0.9], [1.7, 1.7, 1.3], M.Skin, 7, 5);
  o.tri(at(H, [3.9, -0.9, -0.4]), at(H, [3.9, 0.9, -0.4]), at(H, [3.4, 0, 1.7]), M.Skin);
  next(-0.12);
  const j = 0.5 + 2.6 * Q.jaw;
  o.rod([at(H, [0.4, -1.3, -1.9]), at(H, [3.2, 0, -1.9 - j]), at(H, [0.4, 1.3, -1.9])], [0.8, 0.9, 0.8], M.Fur, 5);
  if (Q.jaw > 0.25) o.ball(H, [2, 0, -1.9 - j * 0.4], [1.2, 1.2, j * 0.42], M.Void, 6, 4);
  for (const y of [-0.9, 0.9]) o.mark(at(H, [4, y, -2]), M.Tooth, 6, 1, 1, 2);
  for (const s of [-1, 1]) {
    // (the ear: a broad leaf, its inside red, its rim fur)
    const e = (f: number, l: number, u: number): V3 => at(H, [f, s * l, u]), tip = e(-1.6, 4.2, 9.4), a = e(1.2, 0.9, 2.2), d = e(-1.4, 3.1, 1.2), m = e(0.7, 3.4, 5.4);
    next(0.08);
    o.tri(a, m, tip, M.Skin); o.tri(a, d, m, M.Skin); o.tri(d, m, tip, M.Skin);
    next(0.02);
    o.rod([a, mix3(a, tip, 0.55), tip], [0.8, 0.6, 0.15], M.Fur, 4);
    o.rod([d, add(mix3(d, tip, 0.5), H.y, s * 0.6), tip], [0.8, 0.6, 0.15], M.Fur, 4);
    if (Q.eyes > 0.3) o.mark(at(H, [2.9, s * 1.6, 0.7]), M.Pink, 3, 1, 1, 2.2);
  }
  // ITS WINGS: the skin first, thin, each web of it a flat of its own, scalloped between the fingers; then the bones over it
  for (const s of [1, -1] as const) {
    const w = wingOf(s > 0 ? Q.wingL : Q.wingR, s), W = (p: V3): V3 => b(p), sh = W(w.shoulder as V3), el = W(w.elbow as V3), wr = W(w.wrist as V3), th = W(w.thumb as V3);
    const kn = w.knuckles.map((p) => W(p as V3)), tp = w.tips.map((p) => W(p as V3)), hip = b([-5, s * 1.6, -0.4]);
    const web = (k: number, ...p: V3[]): void => { next(k); for (let q = 1; q + 1 < p.length; q++) o.tri(p[0], p[q], p[q + 1], M.Skin); };
    const sag = (p: V3, q: V3, to: V3, k: number): V3 => mix3(mix3(p, q, 0.5), to, k);
    web(0.02, sh, el, wr);
    for (let q = 0; q < 2; q++) { web(q ? 0.05 : -0.05, wr, kn[q], kn[q + 1]); web(q ? 0.05 : -0.05, kn[q], tp[q], sag(tp[q], tp[q + 1], wr, 0.24), kn[q + 1]); web(q ? 0.05 : -0.05, kn[q + 1], sag(tp[q], tp[q + 1], wr, 0.24), tp[q + 1]); }
    web(-0.02, wr, kn[2], el); web(-0.02, el, kn[2], tp[2], sag(tp[2], hip, el, 0.26)); web(-0.08, el, sag(tp[2], hip, el, 0.26), hip, sh);
    next(0.02);
    o.rod([sh, el, wr], [1.25, 1, 0.95], M.Fur, 5);
    next(-0.16);
    for (let q = 0; q < 3; q++) o.rod([wr, kn[q], tp[q]], [0.72, 0.6, 0.35], M.Bone, 4);
    o.rod([wr, th], [0.7, 0.2], M.Tooth, 4);
  }
  if (c.lands !== undefined && Q.eyes < 0.3) o.dead = true;
  return o.grow(BT_K);
}
