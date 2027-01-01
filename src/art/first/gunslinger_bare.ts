// THE GUNSLINGER BARE: a jointed figure on his own bones (art/first/gunslinger_bones.ts), for posing him before he is dressed and for looking at a pose as one
// flat shape: limbs, a wedge of a trunk, the hat, the scarf as a plain roll, his two tails as plain sheets, both wands. Not in the game.
import { Form, at3, add, camera, cross, lerp3, mul, norm, paint, ring, sub, tones } from './gunslinger_paint';
import type { Cam, Painted, Stuff } from './gunslinger_paint';
import { GF_BODY as B, GF_CANVAS, GF_SPIN, GF_WAND, wandsOf } from './gunslinger_bones';
import type { GfSide } from './gunslinger_bones';
import type { Bones, Skeleton, V3 } from '../skeleton';

const plain = (...c: string[]): Stuff => ({ tones: tones(...c), shade: (d) => 0.6 + 2.8 * d.nl * (d.sun > 0.4 ? 1 : 0.3), rim: 0.4, under: 0.6 });
const BLUE = plain('#161848', '#2a3c84', '#4a70c4', '#94bcf4'), FAR = plain('#12123a', '#1e2a60', '#34508e', '#5c80b8'), SKIN = plain('#4a2a4a', '#9a5a5a', '#d89a78', '#f8d8b0');
const HAT = plain('#140c20', '#2c2030', '#544048', '#8a7068'), BONE = plain('#5a4a5a', '#b09a88', '#ece0c4', '#ffffff'), SAND = plain('#4a3048', '#96705c', '#dcb880', '#fbe8bc'), CY = plain('#1295b2', '#22d0e0', '#7af0f0', '#d8fffa'), BOOT = plain('#1a1020', '#40282c', '#74503e', '#b08858');

export const gfCam = (side: GfSide): Cam => camera(GF_SPIN[side], GF_CANVAS.ax, GF_CANVAS.ay, GF_CANVAS.w, GF_CANVAS.h);
export function bareSlinger(s: Skeleton, q: Bones, o: { tails?: readonly (readonly (readonly V3[])[])[]; scarf?: readonly (readonly V3[])[] } = {}): Form {
  const f = new Form(), [cf, cl, cu] = s.upper, [ff, fl, fu] = s.face, [hf, hl] = s.hips;
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, heel = L ? s.heelL : s.heelR, toe = L ? s.toeL : s.toeR, st = L ? BLUE : FAR, [a, b, c] = B.legR;
    f.begin(`leg${S}`, st); f.tube([hip, lerp3(hip, knee, 0.5), knee, lerp3(knee, ankle, 0.4), ankle], [a, a * 0.95, b, b * 1.05, c], hf, 9);
    f.begin(`foot${S}`, BOOT); f.tube([add(heel, [0, 0, 1.6]), add(ankle, [0, 0, -0.6]), add(toe, [0, 0, 1.4]), add(add(toe, mul(norm(sub(toe, heel)), 2.6)), [0, 0, 1])], [1.9, [2.4, 2.1], [2.0, 1.4], 0.6], [0, 0, 1], 8);
    const sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, ha = L ? s.handL : s.handR, [d, e, g] = B.armR;
    f.begin(`arm${S}`, st); f.tube([sh, lerp3(sh, el, 0.5), el, lerp3(el, ha, 0.35), ha], [d + 0.6, d + 0.3, e + 0.4, e + 0.5, g + 0.4], cu, 8);
    f.begin(`hand${S}`, SKIN); f.ball(ha, mul(cf, 2.3), mul(cl, 2.3), mul(cu, 2.6), 5, 8);
  }
  f.begin('trunk', BLUE);
  const row = (c: V3, a: V3, x: number, b: V3, y: number): V3[] => ring(c, a, x, b, y, 14);
  f.loft([row(add(s.pelvis, [0, 0, -3]), hf, B.pelvisDeep, hl, B.pelvisHalf), row(s.waist, s.belly[0], B.waistDeep + 0.5, s.belly[1], B.waistHalf + 0.5), row(add(s.ribs, mul(cu, 3)), cf, B.ribDeep + 1, cl, B.ribHalf + 1), row(add(s.neck, mul(cu, -2)), cf, B.ribDeep * 0.9, cl, B.shoulderHalf * 0.86), row(add(s.neck, mul(cu, 0.6)), cf, 2.4, cl, 3.2)], { cap: [true, true] });
  f.begin('head', SKIN); f.tube([s.neck, s.skull], [2.3, 2.2], cf, 8); f.ball(s.head, mul(ff, B.headR[0]), mul(fl, B.headR[1]), mul(fu, B.headR[2]), 7, 12);
  f.begin('scarf', SAND); f.loft([row(at3(s.neck, cu, -2.2), cf, 6.6, cl, 7.4), row(at3(s.neck, cu, 1), cf, 6.8, cl, 6.4), row(at3(s.neck, cu, 3.8, cf, 0.8), cf, 5, cl, 4.6)], { cap: [true, true] });
  f.begin('hat', HAT);
  const brow = at3(s.head, fu, B.headR[2] * 0.4, ff, 0.2);
  f.loft([row(at3(brow, ff, 0.8, fu, -0.8), ff, 13, fl, 12), row(at3(brow, fu, 0.6), ff, 12.6, fl, 12), row(at3(brow, fu, 1.2), ff, 6.6, fl, 5.6), row(at3(brow, fu, 8, ff, -0.8), ff, 4.8, fl, 4.2)], { cap: [true, true] });
  for (const t of o.tails ?? []) { f.begin('tails', FAR); f.loft(t, { open: true }); }
  if (o.scarf) { f.begin('end', SAND); f.loft(o.scarf, { open: true }); }
  const { l, r } = wandsOf(s, q);
  for (const [n, w] of [['L', l], ['R', r]] as const) {
    f.begin(`wand${n}`, BONE);
    f.tube([at3(w.over, w.way, GF_WAND.back), w.over, at3(w.over, w.way, 12), at3(w.over, w.way, GF_WAND.mouth - 2), w.mouth], [1.5, 2.1, 1.7, 1.7, 2.2], w.up, 8);
    f.tube([at3(w.over, w.way, -1.5), w.hand, at3(w.hand, w.up, GF_WAND.butt, w.way, -2)], [1.8, 1.7, 1.9], w.way, 7);
    f.begin(`light${n}`, CY); f.ball(w.mouth, mul(w.way, 1.4), mul(w.up, 1.4), mul(w.left, 1.4), 4, 6);
  }
  void cross;
  return f;
}
export const paintBare = (s: Skeleton, q: Bones, side: GfSide, o: Parameters<typeof bareSlinger>[2] = {}): Painted => paint(bareSlinger(s, q, o), gfCam(side), { rim: null });
