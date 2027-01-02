// THE RANGER BARE: a jointed figure on his own bones (art/first/ranger_bones.ts), for posing him before he is dressed and for looking at a pose as one flat
// shape: limbs, a wedge of a trunk, a head with its hat and feather, his cloak as a plain wing, the longbow with its string and arrow. Not in the game.
import { Form, add, at3, cross, lerp3, mul, norm, sq, sub, tones } from './ranger_paint';
import type { Stuff } from './ranger_paint';
import { RF_BODY, RF_BOW, bowOf } from './ranger_bones';
import type { Posed, Skeleton, V3 } from './ranger_bones';

const B = RF_BODY;
const plain = (...c: string[]): Stuff => ({ tones: tones(...c), shade: (d) => 0.6 + 2.8 * d.nl * (d.sun > 0.4 ? 1 : 0.3), rim: 0.4, under: 0.6 });
const GREEN = plain('#10233a', '#1c4a44', '#2f7a50', '#6fae62'), FAR = plain('#10163a', '#1c2c50', '#2c4a68', '#4a7088'), SKIN = plain('#4a2a4a', '#9a5a5a', '#d89a78', '#f8d8b0');
const CLOTH = plain('#0c1c3a', '#123c54', '#1a6470', '#3a9a98'), WOOD = plain('#3a2038', '#7a4a3a', '#c08a58', '#f2d8a0'), CY = plain('#1295b2', '#22d0e0', '#7af0f0', '#d8fffa');

export interface BareLook { cloak?: readonly (readonly V3[])[]; feather?: readonly V3[]; arrow?: boolean }
export function bareRanger(s: Skeleton, q: Posed, look: BareLook = {}): Form {
  const f = new Form(), [cf, cl, cu] = s.upper, [ff, fl, fu] = s.face, [hf, hl] = s.hips;
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, heel = L ? s.heelL : s.heelR, toe = L ? s.toeL : s.toeR, st = L ? GREEN : FAR, [a, b, c] = B.legR;
    f.begin(`leg${S}`, st); f.tube([hip, lerp3(hip, knee, 0.5), knee, lerp3(knee, ankle, 0.4), ankle], [a, a * 0.95, b, b * 1.05, c], hf, 9);
    f.begin(`foot${S}`, WOOD); f.tube([add(heel, [0, 0, 1.6]), add(ankle, [0, 0, -0.6]), add(toe, [0, 0, 1.4]), add(add(toe, mul(norm(sub(toe, heel)), 2.6)), [0, 0, 1])], [1.9, [2.4, 2.1], [2.0, 1.4], 0.6], [0, 0, 1], 8);
    const sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, ha = L ? s.handL : s.handR, [d, e, g] = B.armR;
    f.begin(`arm${S}`, st); f.tube([sh, lerp3(sh, el, 0.5), el, lerp3(el, ha, 0.35), ha], [d + 0.5, d, e, e, g], cu, 8);
    f.begin(`hand${S}`, SKIN); f.ball(ha, mul(cf, 2.3), mul(cl, 2.3), mul(cu, 2.6), 5, 8);
  }
  f.begin('trunk', GREEN);
  const row = (c: V3, a: V3, x: number, b: V3, y: number): V3[] => Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return at3(c, a, Math.cos(t) * x, b, Math.sin(t) * y); });
  f.loft([row(add(s.pelvis, [0, 0, -3]), hf, B.pelvisDeep, hl, B.pelvisHalf), row(s.waist, s.belly[0], B.waistDeep, s.belly[1], B.waistHalf), row(add(s.ribs, mul(cu, 3)), cf, B.ribDeep, cl, B.ribHalf), row(add(s.neck, mul(cu, -2)), cf, B.ribDeep * 0.8, cl, B.shoulderHalf * 0.95), row(s.neck, cf, 2.4, cl, 3)], { cap: [true, true] });
  f.begin('head', SKIN); f.tube([s.neck, s.skull], [2.3, 2.2], cf, 8); f.ball(s.head, mul(ff, B.headR[0]), mul(fl, B.headR[1]), mul(fu, B.headR[2]), 7, 12);
  f.begin('hat', CLOTH);
  const brow = at3(s.head, fu, B.headR[2] * 0.42, ff, 0.4);
  f.loft([row(at3(brow, ff, 1.5), ff, B.headR[0] * 2.0, fl, B.headR[1] * 1.7), row(at3(brow, fu, 1.2), ff, B.headR[0] * 1.1, fl, B.headR[1] * 1.15), row(at3(brow, fu, 6, ff, -1.5), ff, B.headR[0] * 0.75, fl, B.headR[1] * 0.8)], { cap: [true, true] });
  if (look.feather) { f.begin('feather', CY); f.tube([...look.feather], look.feather.map((_, i, a) => 1.7 - (1.3 * i) / (a.length - 1)), [0, 0, 1], 6); }
  if (look.cloak) { f.begin('cloak', CLOTH); f.loft(look.cloak, { open: true }); }
  const bow = bowOf(s, q);
  f.begin('bow', WOOD); f.tube(bow.back, bow.back.map((_, i) => 1.7 - Math.abs(i - 6) * 0.17), bow.side, 6);
  f.begin('string', CY); for (const e of [bow.top, bow.foot]) f.tube([e, bow.nock], [0.45, 0.45], bow.side, 4);
  if (look.arrow !== false) { f.begin('arrow', WOOD); const tip = add(bow.nock, mul(bow.point, RF_BOW.arrow)); f.tube([bow.nock, add(tip, mul(bow.point, -4))], [0.55, 0.55], bow.side, 5); f.begin('point', SKIN); f.tube([add(tip, mul(bow.point, -5)), add(tip, mul(bow.point, -3.4)), tip], [0.4, 1.4, 0.1], bow.side, 5); }
  void cross; void sq;
  return f;
}
