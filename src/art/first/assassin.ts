// THE ASSASSIN DRAWN LARGE (rough)
import { AF_BODY, AF_CANVAS, AF_DAGGER, AF_SPIN, daggersOf } from './assassin_bones';
import type { AfSide, Held } from './assassin_bones';
import { ALONG, Cloak, LINES, POINTS, ROWS, WHOLE } from './assassin_cloth';
import type { Hang, Now, Rod } from './assassin_cloth';
import { Form, add, at3, bump, camera, clamp, cross, dot, len, lerp3, mul, norm, paint, ring, sq, step, sub, tones } from './assassin_paint';
import type { Cam, Look, Painted, Stuff, V3 } from './assassin_paint';
import { FRIEND_RIM } from '../hero3_knight';
import type { Posed, Skeleton } from '../skeleton';

const B = AF_BODY, D = Math.PI / 180;
const NIGHT = tones('#0a0a1c', '#101c30', '#183440', '#275450', '#5c9486');
const JADE = tones('#063038', '#0a5a54', '#12936e', '#34d08e', '#a4f8c0');
const SUIT = tones('#141632', '#2a3a58', '#4a6a7c', '#7c9ea2', '#b8d0c4');
const BONE = tones('#2e2848', '#6c6480', '#aea6a8', '#ece4d2', '#fffaea');
const BLADE = tones('#1b1a4a', '#40568c', '#86a8c2', '#dcebee', '#fffef6');
const HILT = tones('#0c0a22', '#22203e', '#42405e', '#7a7488', '#b8aeb0');
const cloth = (k = 0) => (d: Look): number => {
  const lit = 1.2 + 2.3 * d.nl, dark = 0.55 + 0.6 * clamp(d.ny) + 0.4 * clamp(-d.nx) + 0.2 * d.nz;
  return k + dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.8 * d.occ;
};
const night: Stuff = { tones: NIGHT, shade: cloth(), rim: 0.6, under: 0.8, whole: 5 };
const jade: Stuff = { tones: JADE, shade: cloth(-0.3), rim: 0.3, under: 0.8, whole: 5 };
const suit: Stuff = { tones: SUIT, shade: cloth(), rim: 0.5, under: 0.8, whole: 4 };
const linen: Stuff = { tones: BONE, shade: cloth(-0.2), rim: 0.4, under: 0.8, whole: 4 };
const bone: Stuff = { tones: BONE, shade: cloth(0.4), rim: 0.3, under: 0.6, whole: 3 };
const blade: Stuff = { tones: BLADE, shade: (d) => 1.5 + 2.6 * d.nl - (d.sun > 0.4 ? 0 : 0.3), rim: 0.8, under: 0.4, whole: 3, bold: 1.5 };
const hilt: Stuff = { tones: HILT, shade: cloth(), rim: 0.5, under: 0.6, whole: 3 };
const gloom: Stuff = { tones: NIGHT, shade: () => 0, under: 0, whole: 2 };

export function sideCam(side: AfSide): Cam { return camera(AF_SPIN[side], AF_CANVAS.ax, AF_CANVAS.ay, AF_CANVAS.w, AF_CANVAS.h); }

/** Where the cloak hangs from: behind the points of his shoulders, over his back. */
export function edgeOf(s: Skeleton): { top: V3[]; out: V3[] } {
  const [cf, cl, cu] = s.upper, top: V3[] = [], out: V3[] = [];
  for (const k of ALONG) {
    const a = (78 + 204 * k) * D, c = Math.cos(a), n = Math.sin(a), side = n > 0 ? s.shoulderL : s.shoulderR, w = Math.abs(n) ** 3;
    const p = at3(s.neck, cl, n * (B.shoulderHalf + 1), cf, c * (B.ribDeep + 1.5), cu, -1.5);
    top.push(lerp3(p, add(side, at3([0, 0, 0], cl, Math.sign(n) * 3.2, cf, c * 4 - 1.5, cu, 1)), w * 0.8));
    out.push(norm(at3([0, 0, 0], cf, c - 0.3, cl, n * 0.8)));
  }
  return { top, out };
}
export function clothNow(s: Skeleton, wind: V3, floor = 0.8): Now {
  const { top, out } = edgeOf(s), rods: Rod[] = [
    { a: at3(s.neck, s.chest[2], -5), b: lerp3(s.waist, s.ribs, 0.3), ra: B.ribDeep + 2.2, rb: B.waistDeep + 2.2 },
    { a: at3(s.ribs, s.chest[1], 4, s.chest[2], 5), b: at3(s.ribs, s.chest[1], -4, s.chest[2], 5), ra: B.ribDeep + 1.8, rb: B.ribDeep + 1.8 },
    { a: add(s.hipL, mul(s.hips[2], 1.5)), b: add(s.hipR, mul(s.hips[2], 1.5)), ra: B.pelvisDeep + 2.6, rb: B.pelvisDeep + 2.6 },
    { a: s.hipL, b: s.kneeL, ra: B.legR[0] + 1.6, rb: B.legR[1] + 1.6 }, { a: s.hipR, b: s.kneeR, ra: B.legR[0] + 1.6, rb: B.legR[1] + 1.6 },
    { a: s.kneeL, b: s.ankleL, ra: B.legR[1] + 1.6, rb: B.legR[2] + 1.4 }, { a: s.kneeR, b: s.ankleR, ra: B.legR[1] + 1.6, rb: B.legR[2] + 1.4 },
    { a: s.shoulderL, b: s.elbowL, ra: B.armR[0] + 1.2, rb: B.armR[1] + 1.2 }, { a: s.shoulderR, b: s.elbowR, ra: B.armR[0] + 1.2, rb: B.armR[1] + 1.2 },
  ];
  return { top, out, rods, wind, floor };
}
/** The cloak as it has settled on a pose that is held, in a light wind. */
export function settled(s: Skeleton, wind: V3 = [-26, 10, 0], secs = 2.5): Hang {
  const c = new Cloak(clothNow(s, wind)), n = Math.round(secs * 240);
  for (let i = 0; i < n; i++) { const g = 1 + 0.5 * Math.sin(i * 0.012); c.step(clothNow(s, mul(wind, g)), 1 / 240); }
  return c.rows();
}

export interface AfAround { cloak?: Hang; with?: (f: Form, cam: Cam) => void }
export interface AfFrame { drawn: Painted; cam: Cam; held: { r: Held; l: Held }; form: Form }

export function paintAssassin(q: Posed, s: Skeleton, side: AfSide, around: AfAround = {}, rim: string | null = FRIEND_RIM): AfFrame {
  const cam = sideCam(side), f = new Form(), eye = cam.eye;
  const [cf, cl, cu] = s.upper;
  const far = (p: V3): number => -0.7 * step(2, 12, dot(sub(add(s.pelvis, [0, 0, p[2] - s.pelvis[2]]), p), eye));
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR, dk = far(knee);
    const td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), foot = norm(sub(toe, heel)), tf = sq(foot, td), sf = sq(foot, sd);
    f.begin(`thigh${S}`, suit, dk);
    f.tube([lerp3(hip, knee, -0.1), lerp3(hip, knee, 0.35), lerp3(hip, knee, 0.8), lerp3(hip, knee, 1.04)], [B.legR[0] * 1.15, B.legR[0] * 1.2, B.legR[1] * 1.15, B.legR[1]], tf, 12);
    f.begin(`shin${S}`, linen, dk);
    f.tube([lerp3(knee, ankle, 0.02), lerp3(knee, ankle, 0.35), lerp3(knee, ankle, 0.75), lerp3(knee, ankle, 1)], [B.legR[1], B.legR[1] * 1.1, B.legR[2], B.legR[2] * 0.9], sf, 12);
    f.begin(`foot${S}`, suit, dk - 0.5);
    f.tube([at3(heel, [0, 0, 1], 1.6), at3(lerp3(heel, toe, 0.5), [0, 0, 1], 2.4), at3(toe, [0, 0, 1], 1.2), at3(toe, foot, 3, [0, 0, 1], 0.9)], [2, [2.6, 2.4], [1.7, 2.3], 0.6], [0, 0, 1], 10);
    const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, ha = left ? s.handL : s.handR, da = far(el);
    f.begin(`arm${S}`, suit, da);
    f.tube([sh, lerp3(sh, el, 0.5), el], [B.armR[0] * 1.2, B.armR[0] * 1.15, B.armR[1] * 1.05], cl, 10);
    f.begin(`fore${S}`, linen, da);
    f.tube([el, lerp3(el, ha, 0.3), lerp3(el, ha, 0.85)], [B.armR[1] * 1.1, B.armR[1] * 1.25, B.armR[2] * 1.0], cl, 10);
    f.begin(`hand${S}`, hilt, da);
    f.ball(ha, mul(norm(sub(ha, el)), 2.8), mul(cl, 2.3), mul(cu, 2.3));
  }
  f.begin('trunk', suit);
  f.loft([
    ring(at3(s.neck, cu, 0.4), cf, 3, cl, 4, 20), ring(at3(s.neck, cu, -2), cf, B.ribDeep * 0.9, cl, B.shoulderHalf * 0.86, 20),
    ring(at3(s.ribs, s.chest[2], B.chest * 0.5), s.chest[0], B.ribDeep + 0.8, s.chest[1], B.ribHalf + 1.2, 20), ring(s.waist, s.belly[0], B.waistDeep + 0.6, s.belly[1], B.waistHalf + 0.5, 20),
    ring(s.pelvis, s.hips[0], B.pelvisDeep + 0.8, s.hips[1], B.pelvisHalf + 0.8, 20), ring(at3(s.pelvis, s.hips[2], -4.5), s.hips[0], B.pelvisDeep * 0.6, s.hips[1], B.pelvisHalf * 0.7, 20)], { cap: [true, true] });
  // the mantle
  f.begin('mantle', night);
  const N = 32, m = (r: number, dz: number, pts: number): V3[] => Array.from({ length: N }, (_, i) => {
    const a = (i / N) * 360, c = Math.cos(a * D), n = Math.sin(a * D), sh = n > 0 ? s.shoulderL : s.shoulderR, w = Math.abs(n) ** 2;
    const lo = pts * Math.abs(((i / N) * 8) % 1 - 0.5) * 2;
    const mid = at3(s.neck, cf, c * (B.ribDeep + 2.4) * r, cl, n * (B.shoulderHalf * 0.8) * r, cu, dz - lo);
    const over = add(sh, at3([0, 0, 0], cl, Math.sign(n) * 4.6 * r, cf, c * 5.6 * r, cu, 3.6 + dz * 1.0 - lo));
    return r < 0.6 ? mid : lerp3(mid, over, w);
  });
  f.loft([m(0.5, 2, 0), m(0.95, 0, 0), m(1.14, -3, 0), m(1.2, -5, 5)], { back: jade });
  // the hood and the mask
  const [x, y, z] = s.face, c = s.head, [rx, ry, rz] = B.headR, hp = (a: number, l: number, u: number): V3 => at3(c, x, a, y, l, z, u);
  f.begin('hood', night);
  f.loft([ring(hp(-1, 0, -rz * 1.1), x, rx * 1.0, y, ry * 1.25, 20), ring(hp(-0.6, 0, -rz * 0.3), x, rx * 1.18, y, ry * 1.42, 20), ring(hp(-0.4, 0, rz * 0.45), x, rx * 1.25, y, ry * 1.35, 20), ring(hp(-1, 0, rz * 1.0), x, rx * 0.95, y, ry * 0.9, 20), ring(hp(-2, 0, rz * 1.3), x, rx * 0.2, y, ry * 0.2, 20)], { cap: [true, true] });
  f.begin('mask', bone);
  const mk = (u: number, w: number, a: number): V3[] => [-1, -0.6, 0, 0.6, 1].map((l) => hp(rx * 1.05 + a - Math.abs(l) * 2.2, l * w, u));
  f.loft([mk(rz * 0.7, 3.2, 0.6), mk(rz * 0.3, 4, 1.2), mk(-rz * 0.3, 3.8, 1.4), mk(-rz * 0.9, 2.4, 1.4), mk(-rz * 1.35, 0.6, 1.0)], { open: true });
  // the cloak
  const rows = around.cloak ?? settled(s);
  f.begin('cloak', night);
  f.loft(rows.slice(0, WHOLE + 1), { open: true, back: jade });
  POINTS.forEach((_, i) => {
    f.begin(`point${i}`, night);
    const strip = Array.from({ length: ROWS - WHOLE }, (_2, r) => { const row = rows[WHOLE + r].slice(i * LINES, i * LINES + LINES), k = 1 - (r / (ROWS - 1 - WHOLE)) ** 1.5 * 0.97; return row.map((p) => lerp3(row[1], p, k)); });
    f.loft(strip, { open: true, back: jade });
  });
  // the daggers
  const held = daggersOf(s, q);
  for (const [S, h] of [['R', held.r], ['L', held.l]] as const) {
    const n = cross(h.way, h.edge), P = (d: number, e: number, o: number): V3 => at3(h.at, h.way, d, h.edge, e, n, o), W = AF_DAGGER.wide, L = AF_DAGGER.tip, g = AF_DAGGER.guard;
    f.begin(`blade${S}`, blade);
    f.loft([[g, 0.8], [g + 6, 1], [L - 10, 0.95], [L - 4, 0.55], [L, 0.02]].map(([d, k]) => [P(d, W * k, 0), P(d, 0, 0.9 * k), P(d, -W * 0.7 * k, 0), P(d, 0, -0.9 * k)]), { cap: [true, true], hard: true });
    f.begin(`hilt${S}`, hilt);
    f.tube([P(-AF_DAGGER.grip, 0, 0), P(g, 0, 0)], [1.3, 1.2], h.edge, 8);
    f.loft([ring(P(g - 0.8, 0, 0), h.edge, 3.4, n, 1.6, 8), ring(P(g + 0.6, 0, 0), h.edge, 3.4, n, 1.6, 8)], { cap: [true, true] });
  }
  around.with?.(f, cam);
  const drawn = paint(f, cam, { rim, form: { c: lerp3(s.pelvis, s.neck, 0.55), r: 42, k: 0.25 }, depth: { c: s.pelvis, r: 16, k: 0.25 } });
  return { drawn, cam, held, form: f };
}
export { gloom, bump, len };
