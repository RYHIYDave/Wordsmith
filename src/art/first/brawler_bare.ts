// THE BRAWLER, BARE: a jointed figure of clay on whatever bones he is given, to pose his blows on while his picture is being drawn (art/first/brawler.ts is his
// painter). Nothing of it reaches the game. Flat black it is the test of a pose: does one know from the shape alone what he is about to do?
import { Form, add, at3, camera, clamp, cross, dot, len, lerp3, mul, norm, paint, ring, sq, sub, tones } from './brawler_paint';
import type { Cam, Look, Painted, Stuff, V3 } from './brawler_paint';
import { BR_BODY, BR_FIST, fistOf } from './brawler_bones';
import type { BrPose } from './brawler_bones';
import type { Skeleton } from '../skeleton';

export const BARE_CANVAS = { w: 420, h: 340, ax: 210, ay: 230 };
export interface BareAround { /** the band's two tails, from the knot on */ band?: readonly (readonly V3[])[]; black?: boolean }

const clay = (c: string[]): Stuff => ({ tones: tones(...c), shade: (d: Look) => { const lit = 1.1 + 2.7 * d.nl, dark = 0.9 + 0.7 * clamp(d.ny) + 0.2 * d.nz; return dark + (lit - dark) * (d.sun > 0.5 ? 1 : 0) - 0.8 * d.occ; }, rim: 0.4, under: 0.9, whole: 4 });
const SKIN = clay(['#3c1c30', '#7c4038', '#bc7448', '#eaa468', '#ffd8a0']), WRAP = clay(['#3a3048', '#6c607c', '#a89ca4', '#ddd2c0', '#fffaea']), CLOTH = clay(['#141638', '#262e5e', '#3f4f84', '#6478a8', '#94a8cc']);
const GREY = clay(['#28283c', '#4c4c60', '#7e7e90', '#b4b4c0', '#e2e2e6']), BAND = clay(['#3c0a22', '#80122a', '#cc1f28', '#f7432c', '#ff8a4c']), BLACK: Stuff = { tones: tones('#0a0a12'), shade: () => 0 };

export function bareForm(s: Skeleton, q: Partial<BrPose> & { lBig?: number; rBig?: number }, o: BareAround = {}): Form {
  const b = BR_BODY;
  const f = new Form(), M = (x: Stuff): Stuff => (o.black ? BLACK : x), k = 1;
  // --- trunk: hips, waist, ribs, the great chest, the shoulders grown into the neck
  const [cf, cl, cu] = s.upper, [hf, hl, hu] = s.hips, [bf, bl] = s.belly;
  f.begin('trunk', M(SKIN));
  const mid = lerp3(s.shoulderL, s.shoulderR, 0.5);
  f.loft([
    ring(add(s.pelvis, mul(hu, 2 * k)), hl, b.pelvisHalf * 0.96, hf, b.pelvisDeep, 14),
    ring(s.waist, bl, b.waistHalf, bf, b.waistDeep, 14, { square: 2.3 }),
    ring(lerp3(s.waist, s.ribs, 0.6), bl, b.waistHalf * 1.08, bf, b.waistDeep * 1.12, 14, { square: 2.4 }),
    ring(add(s.ribs, mul(cu, b.chest * 0.18)), s.chest[1], b.ribHalf * 1.05, s.chest[0], b.ribDeep * 1.06, 14, { square: 2.5 }),
    ring(add(s.ribs, mul(cu, b.chest * 0.55)), cl, b.ribHalf * 1.2, cf, b.ribDeep * 1.2, 14, { square: 2.6 }),
    ring(add(mid, mul(cu, -2.2 * k)), cl, b.shoulderHalf * 0.98, cf, b.ribDeep * 1.0, 14, { square: 2.3 }),
    ring(add(mid, mul(cu, 2.6 * k)), cl, b.shoulderHalf * 0.62, cf, b.ribDeep * 0.66, 14),
    ring(add(s.neck, mul(cu, 3.2 * k)), cl, 4.6 * k, cf, 4.6 * k, 14),
  ], { cap: [true, true] });
  // --- the trousers: wide, gathered under the knee; bare feet
  f.begin('seat', M(CLOTH));
  f.loft([
    ring(add(s.waist, mul(hu, -1 * k)), hl, b.waistHalf * 1.1, hf, b.waistDeep * 1.16, 14),
    ring(s.pelvis, hl, b.pelvisHalf * 1.18, hf, b.pelvisDeep * 1.3, 14),
    ring(add(s.pelvis, mul(hu, -5 * k)), hl, b.pelvisHalf * 1.12, hf, b.pelvisDeep * 1.24, 14),
    ring(add(s.pelvis, mul(hu, -9 * k)), hl, b.pelvisHalf * 0.6, hf, b.pelvisDeep * 0.8, 14),
  ], { cap: [true, true] });
  for (const L of [true, false]) {
    const hip = L ? s.hipL : s.hipR, kn = L ? s.kneeL : s.kneeR, an = L ? s.ankleL : s.ankleR, he = L ? s.heelL : s.heelR, to = L ? s.toeL : s.toeR, n = L ? 'L' : 'R', r = b.legR;
    const bend = sq(sub(kn, lerp3(hip, an, 0.5)), norm(sub(an, hip)), hf);
    f.begin('leg' + n, M(CLOTH));
    f.tube([hip, lerp3(hip, kn, 0.4), lerp3(hip, kn, 0.8), at3(kn, bend, 1 * k), lerp3(kn, an, 0.3), lerp3(kn, an, 0.6), lerp3(kn, an, 0.74)], [r[0] * 1.35, r[0] * 1.42, r[1] * 1.6, r[1] * 1.5, r[1] * 1.5, r[1] * 1.36, r[2] * 1.05], bend, 10);
    f.begin('foot' + n, M(SKIN));
    f.tube([lerp3(kn, an, 0.66), an], [r[2] * 1.0, r[2] * 0.92], bend, 8);
    const fw = norm(sub(to, he)), up = sq(sub(an, he), fw, [0, 0, 1]), sd = cross(up, fw);
    f.loft([ring(at3(he, up, 2.2 * k), sd, 2.6 * k, up, 2.4 * k, 10), ring(at3(lerp3(he, to, 0.35), up, 2.6 * k), sd, 3.0 * k, up, 2.9 * k, 10), ring(at3(lerp3(he, to, 0.75), up, 1.8 * k), sd, 3.7 * k, up, 1.9 * k, 10), ring(at3(to, up, 1.4 * k, fw, 2.4 * k), sd, 3.0 * k, up, 1.3 * k, 10)], { cap: [true, true] });
  }
  // --- the arms: a shoulder like a stone, the forearm thicker than the arm, a fist like a mallet
  for (const L of [true, false]) {
    const sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, ha = L ? s.handL : s.handR, n = L ? 'L' : 'R', r = b.armR, out = mul(cl, L ? 1 : -1);
    const d = norm(sub(ha, el)), bend = sq(sub(el, lerp3(sh, ha, 0.5)), norm(sub(ha, sh)), cf);
    f.begin('arm' + n, M(SKIN));
    f.ball(at3(sh, out, 0.8 * k), mul(out, r[0] * 1.75), mul(cf, r[0] * 1.7), mul(cu, r[0] * 1.75), 7, 12);
    f.tube([sh, lerp3(sh, el, 0.45), lerp3(sh, el, 0.8), el, lerp3(el, ha, 0.2)], [r[0] * 1.45, r[0] * 1.42, r[1] * 1.2, r[1] * 1.12, r[1] * 1.35], bend, 10);
    f.begin('fore' + n, M(WRAP));
    f.tube([lerp3(el, ha, 0.16), lerp3(el, ha, 0.36), lerp3(el, ha, 0.7), lerp3(el, ha, 0.9)], [r[1] * 1.38, r[1] * 1.55, r[2] * 1.5, r[2] * 1.3], bend, 10);
    // (the fist: square, the knuckles a ridge, the thumb across)
    const F = fistOf(s, q, L), z = (L ? q.lBig : q.rBig) ?? 1, [fl0, fw, fd] = [BR_FIST[0] * z * 1.12, BR_FIST[1] * z * 1.12, BR_FIST[2] * z * 1.12], c = at3(F.wrist, F.out, fl0 * 0.9);
    f.begin('fist' + n, M(WRAP));
    f.loft([ring(at3(c, F.out, -fl0), F.thumb, fw * 0.66, F.palm, fd * 0.7, 12, { square: 2.6 }), ring(at3(c, F.out, -fl0 * 0.35), F.thumb, fw, F.palm, fd * 0.95, 12, { square: 3.2 }), ring(at3(c, F.out, fl0 * 0.5), F.thumb, fw * 1.04, F.palm, fd, 12, { square: 3.6 }), ring(at3(c, F.out, fl0 * 0.98), F.thumb, fw * 0.9, F.palm, fd * 0.76, 12, { square: 3.4 })], { cap: [true, true] });
    f.begin('thumb' + n, M(WRAP));
    f.tube([at3(c, F.thumb, fw * 0.9, F.palm, fd * 0.3, F.out, -fl0 * 0.4), at3(c, F.thumb, fw * 0.9, F.palm, fd * 0.9, F.out, fl0 * 0.2), at3(c, F.thumb, fw * 0.1, F.palm, fd * 1.12, F.out, fl0 * 0.45)], [1.6 * z, 1.7 * z, 1.4 * z], F.out, 8);
  }
  // --- the head: low, the jaw first; grey hair and beard; the band
  const [ff, fl, fu] = s.face, R = b.headR, H = s.head;
  f.begin('trunk', M(SKIN));
  f.tube([add(s.neck, mul(cu, -1)), lerp3(s.neck, s.head, 0.7)], [5.2 * k, 4.4 * k], cf, 10);
  f.begin('head', M(SKIN));
  f.loft([ring(at3(H, fu, -R[2] * 0.98, ff, R[0] * 0.3), fl, R[1] * 0.42, ff, R[0] * 0.5, 12), ring(at3(H, fu, -R[2] * 0.7, ff, R[0] * 0.18), fl, R[1] * 0.78, ff, R[0] * 0.8, 12), ring(at3(H, fu, -R[2] * 0.1), fl, R[1] * 1.0, ff, R[0] * 1.0, 12), ring(at3(H, fu, R[2] * 0.4), fl, R[1] * 1.02, ff, R[0] * 0.98, 12)], { cap: [true, true] });
  f.tube([at3(H, ff, R[0] * 0.95, fu, R[2] * 0.12), at3(H, ff, R[0] * 1.26, fu, -R[2] * 0.2)], [1.1 * k, 1.5 * k], fu, 6);
  f.begin('hair', M(GREY));
  f.loft([ring(at3(H, fu, R[2] * 0.36), fl, R[1] * 1.06, ff, R[0] * 1.02, 12), ring(at3(H, fu, R[2] * 0.8, ff, -R[0] * 0.08), fl, R[1] * 0.86, ff, R[0] * 0.84, 12), ring(at3(H, fu, R[2] * 1.06, ff, -R[0] * 0.1), fl, R[1] * 0.4, ff, R[0] * 0.4, 12)], { cap: [true, true] });
  f.begin('beard', M(GREY));
  f.loft([ring(at3(H, fu, -R[2] * 0.36, ff, R[0] * 0.62), fl, R[1] * 0.72, ff, R[0] * 0.5, 10), ring(at3(H, fu, -R[2] * 0.86, ff, R[0] * 0.66), fl, R[1] * 0.6, ff, R[0] * 0.44, 10), ring(at3(H, fu, -R[2] * 1.24, ff, R[0] * 0.62), fl, R[1] * 0.24, ff, R[0] * 0.22, 10)], { cap: [true, true] });
  f.begin('band', M(BAND));
  f.loft([ring(at3(H, fu, R[2] * 0.2), fl, R[1] * 1.1, ff, R[0] * 1.08, 12), ring(at3(H, fu, R[2] * 0.48), fl, R[1] * 1.1, ff, R[0] * 1.07, 12)]);
  const knot = knotOf(s);
  for (const t of o.band ?? [[knot, add(knot, [-20, 4, 2]), add(knot, [-40, 0, -2]), add(knot, [-58, 6, -8])], [knot, add(knot, [-16, 8, -4]), add(knot, [-30, 10, -10]), add(knot, [-42, 6, -18])]]) {
    f.begin('tail', M(BAND));
    f.tube(t, t.map((_, i) => [Math.max(0.8, (2.4 + (i / t.length) * 1.4) * k), 0.7] as const), [0, 0, 1], 6);
  }
  return f;
}
export const knotOf = (s: Skeleton): V3 => at3(s.head, s.face[0], -BR_BODY.headR[0] * 1.1, s.face[2], BR_BODY.headR[2] * 0.3);
/** Seen turned `spin` degrees to his left (the game's `front` is 0: he looks down and to the right of the picture). */
export function paintBare(s: Skeleton, q: Partial<BrPose>, spin: number, o: BareAround = {}): { drawn: Painted; cam: Cam; form: Form } {
  const cam = camera(spin, BARE_CANVAS.ax, BARE_CANVAS.ay, BARE_CANVAS.w, BARE_CANVAS.h), form = bareForm(s, q, o);
  return { drawn: paint(form, cam, o.black ? {} : { form: { c: s.ribs, r: 40, k: 0.4 }, depth: { c: s.pelvis, r: 26, k: 0.5 } }), cam, form };
}
void dot; void len;
