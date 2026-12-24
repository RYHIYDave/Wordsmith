// WHERE THE TROLL CHIEFTAIN'S LIMBS ARE ON HIS PICTURES (art/chief_anew.ts), dots from the floor point under him: each of his parts as three points, so that a blow that lands
// lights only the one it struck (godot/scripts/chief_anew.gd struck). In this order: left arm, right arm (shoulder, elbow, fist), left leg, right leg (hip, knee, foot), his head
// (its back, its middle, his muzzle), his trunk (belt, belly, breast); last where the tip of his left antler is.
import { flipped, rigOf, turned } from './chief_anew';
import type { CaFrame } from './chief_anew';
import { CK } from './f9_bosses_sculpt';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, mul } from './skeleton';
import type { V3 } from './skeleton';

export function limbsOf(fr: CaFrame, view: PaintView): number[] {
  const { p } = fr, r = rigOf(p), st = stage(view, 0, 0, { w: 8, h: 8 }), over = flipped(p), h = r.head, H = (f: number, l: number, u: number): V3 => add(h.c, add(add(mul(h.f, f * 1.42), mul(h.l, l * 1.42)), mul(h.u, u * 1.42)));
  const [L, R] = r.legs[0].s > 0 ? r.legs : [r.legs[1], r.legs[0]];
  const all: V3[] = [r.shL, r.elL, r.fistL, r.shR, r.elR, r.fistR, L.hipJ, L.knee, L.ankle, R.hipJ, R.knee, R.ankle, H(-6, 0, 2), h.c, H(10, 0, -4), r.T([4, 0, 34]), r.T([12, 0, 50]), r.T([8, 0, 72]), H(-8, 27.5, 43)];
  return all.flatMap((q) => { const w = mul(turned(over(q), [0, 0, 1], p.turn), CK), [x, y] = st.at([w[0], w[1], Math.max(0, w[2])]); return [Math.round(x), Math.round(y)]; });
}
