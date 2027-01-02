// THE SNOW'S SMALL ONES. THE HALF-THAWED: an officer to the belt, a block of ice below, who slides like a curling stone. THE CROSSBOWMAN:
// behind a bow of iron wider than he is tall, whose bolts stay standing in the snow. Their moves: snowfolk_moves.ts.
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Fig, hash, lerp3, seg } from './snow_kit';
import type { Canvas } from './snow_kit';
import { BRASS, COAT, FELT, HIDE, IRON, WOOD, buildMan, iced } from './snow_army';
import type { ManLook, Shot } from './snow_army';
import { bolt, clearIce, drip, end, ghostsOf, glass, spear } from './snowfolk_kit';

export const FOLK_CANVAS: Canvas = { w: 380, h: 320, ax: 190, ay: 225 };

/** THE HALF-THAWED in a moment: his upper body; `turn` how far he and his block are round (degrees); `tilt` the block's lean; where the pole
 *  stands in the snow (`stick`) or, held free, the way it points (`pole`), and how far it reaches past his fist. */
export interface HalfPose { man: Partial<ManLook>; turn: number; tilt: readonly [number, number]; lift?: number; stick?: V3; pole?: V3; drips?: boolean }
export function halfThawed(yaw0: number, P: HalfPose, seed = 7, C: Canvas = FOLK_CANVAS): Shot {
  const g = new Fig(yaw0 + P.turn);
  const all = seg([0, 0, 0], P.tilt[0], P.tilt[1], 0, [0, 0, P.lift ?? 0]);
  const handL = P.man.handL ?? [13, 13, 40];
  const way = norm(P.stick ? sub(handL as V3, P.stick) : P.pole ?? [0, 0, 1]);
  const b = buildMan(g, { kind: 'officer', hat: 'cap', seed, coat: 'red', ice: 0, plain: true, eyes: 'awake', girth: 1.08, hip: [0, 0, 1], footR: [-12, -4, 5], footL: [11, 4, 5], toeR: 40, wind: [-0.4, 0.1, 0.1], ...P.man, drips: !!P.drips, gripL: way }, seg([0, 0, 0], 0, 0, 0, [0, 0, 1.5], all));
  g.whole = all;
  const inIt = ghostsOf(g, { ...b.J, leg: { R: { ...b.J.leg.R }, L: { ...b.J.leg.L } } }, COAT.red, FELT, 7);
  // THE BLOCK: broken out of the ground with him in it: slabs at angles, polished below by the going
  const M = glass(g, inIt, seed, { snow: 0.8 });
  for (const [f, l, u, x, y, z, tw, le] of [[0, 0, 12.5, 15.5, 13, 11.5, 8, 0], [8, -5, 11, 11, 10.5, 10.5, 38, 6], [-9, 4, 13, 11, 11, 12, -28, -7], [3, 9, 10, 12, 8.5, 9.5, 62, 0], [-5, -9, 11.5, 10, 8.5, 10.5, 20, 8], [-3, 3, 20, 9.5, 9, 6, 45, -10]] as const) {
    g.box(M, 'block', [f, l, u], [x, y, z], 1.2, 0.3, undefined, seg([f, l, u], le, -le * 0.7, tw));
  }
  g.ell(M, 'block', [0, 0, 2.6], [22, 20, 2.8], 1.6);
  // (it climbs his coat on one side)
  for (let i = 0; i < 4; i++) g.ell(M, 'climb', [-5 + hash(i, 1, seed) * 8, 9 - i * 1.1, 24 + i * 2.3], [4.6 - i * 0.4, 3.4, 4], 1.2, undefined, b.J.hips);
  const fist = b.J.arm.L.fist, back = P.stick ? Math.hypot(...sub(fist, P.stick)) : 46;
  const pole = spear(g, fist, P.stick ? sub(fist, P.stick) : way, back, Math.max(10, 76 - back), P.drips ? 0.8 : 0, seed + 3);
  return end(g, C, true, { tip: b.tip, butt: pole.butt, chest: b.chest });
}

/** A GREAT CROSSBOW: the trigger hand at `R`, along `way`; `up0` its upper side; `span` 1 drawn, 0 loose. */
function greatBow(g: Fig, R: V3, way: V3, up0: V3, span: number, loaded: boolean, icy: boolean, seed: number): { nose: V3; nut: V3 } {
  const w = norm(way), side = norm(cross(up0, w)), up = norm(cross(w, side));
  const M = (r: Ramp): number => g.sc.mat({ ramp: r, paint: iced(r, 0, seed), crease: 0.2 });
  const at = (a: number, s = 0, u = 0): V3 => add(add(R, mul(w, a)), add(mul(side, s), mul(up, u + 2.4)));
  const wood = M(WOOD), iron = M(IRON), brass = M(BRASS), red = M(COAT.red);
  g.boxOn(wood, 'stock', at(8), mul(w, 25), mul(side, 2.1), mul(up, 2.3), 0.9);
  g.boxOn(wood, 'butt', at(-15, 0, -1.8), mul(w, 4), mul(side, 2.1), mul(up, 4.2), 1.2, 1.2);
  g.boxOn(brass, 'nut', at(3, 0, 2.4), mul(w, 2), mul(side, 2.5), mul(up, 1.3), 0.6);
  // (its bow of iron, bound to the stock with cord; drawn, it bends back)
  const tips: V3[] = [];
  for (const s of [1, -1]) {
    const pts = [0, 0.2, 0.42, 0.64, 0.84, 1].map((t) => at(31 - (3.5 + span * 13) * t * t + (t > 0.95 ? 2.5 : 0), s * t * (37 - span * 4), 0.4));
    g.rod(iron, 'bow' + s, pts, [3.2, 3.0, 2.7, 2.3, 1.9, 1.1], 0.6);
    tips.push(pts[5]);
    for (const t of [3, 6]) g.cone(red, 'bind' + s, at(31 - 0.6 * (3.5 + span * 13) * (t / 31) ** 2, s * t, 0.4), at(31 - (3.5 + span * 13) * ((t + 2) / 31) ** 2, s * (t + 2), 0.4), 3.7, 3.6, 0.2);
    if (icy) for (let i = 1; i < 5; i++) drip(g, clearIce(g), pts[i], 3 + hash(seed, i, s + 3) * 8, 1);
  }
  const nut = at(26 - 22 * span, 0, 1.8);
  const cord = g.sc.mat({ ramp: COAT.gold, crease: 0 });
  for (const t of tips) g.cone(cord, 'cord', t, nut, 0.6, 0.6, 0.05);
  const ring = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return at(33 + Math.sin(a) * 8, Math.cos(a) * 4.6, 0); });
  g.rod(iron, 'stirrup', ring, ring.map(() => 1.2), 0.3);
  if (loaded) bolt(g, at(4, 0, 3), w, 0, seed + 1);
  return { nose: at(33), nut };
}
/** THE CROSSBOWMAN in a moment: `nose` the way his bow points; `up` its upper side; `span` how far it is drawn; `off` the trigger hand's place
 *  on it moved (the bow head down before him, his foot in its stirrup). */
export interface BowPose { man: Partial<ManLook>; nose: V3; up: V3; off?: V3; span: number; bolt: boolean; drips?: boolean; fall?: readonly [number, number]; lift?: number }
export function crossbowman(yaw: number, P: BowPose, seed = 6, C: Canvas = FOLK_CANVAS): Shot & { nose: V3 } {
  const g = new Fig(yaw);
  const icy = !!P.drips, w = norm(P.nose), f = P.fall ?? [0, 0];
  const b = buildMan(g, { kind: 'empty', hat: 'hood', seed, coat: 'gold', ice: 0, plain: true, eyes: 'awake', girth: 1.05, arm: w, ...P.man, drips: icy }, [f[0], f[1], [0, 0, P.lift ?? 0]]);
  const A = b.J.arm;
  const bow = greatBow(g, add(A.R.fist, P.off ?? [0, 0, 0]), w, P.up, P.span, P.bolt, icy, seed);
  // A FAN OF BOLTS on his back, each as long as his arm
  const M = (r: Ramp): number => g.sc.mat({ ramp: r, paint: iced(r, 0, seed) });
  g.cone(M(HIDE), 'quiv', b.J.chest.to([-9, 6, 27]), b.J.chest.to([-10, -4, 45]), 3.8, 4.8, 0.3);
  g.cone(M(COAT.red), 'quivb', b.J.chest.to([-10, -3, 43]), b.J.chest.to([-10, -4, 45.6]), 5.2, 5.2, 0.3);
  for (let i = 0; i < 5; i++) { const t = (i - 2) * 0.17, e = b.J.chest.to([-10, -4 + (i - 2) * 1.6, 45]), o = b.J.chest.way(norm([-0.12, Math.sin(t - 0.35), Math.cos(t - 0.35)])); bolt(g, add(e, mul(o, 19 - Math.abs(i - 2) * 2)), mul(o, -1), 0, seed + i, 'qb' + i, 20); }
  void lerp3;
  return { ...end(g, C, true, { tip: bow.nose, butt: A.R.fist, chest: b.chest }), nose: bow.nose };
}
