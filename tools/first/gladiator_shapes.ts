// THE GLADIATOR AS A FLAT BLACK SHAPE, on his bare bones, before a line of him is painted: poses side by side, from the sides asked for. LOOK=bones: his joints, each side of
// him in a colour of its own.     node --import tsx tools/first/gladiator_shapes.ts <out.png> [poses] [sides] [times]
import fs from 'node:fs';
import { GF_BODY as B, GF_CANVAS as C, GF_REST, GF_SHIELD, GF_SIDES, GF_SWORD, gfPosed } from '../../src/art/first/gladiator_bones';
import type { GfBones, GfPosed, GfSide } from '../../src/art/first/gladiator_bones';
import { Form, add, at3, camera, cross, lerp3, mul, norm, paint, ring, tones } from '../../src/art/first/gladiator_paint';
import type { Stuff, V3 } from '../../src/art/first/gladiator_paint';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const plain = (c: string, d: string, e: string): Stuff => ({ tones: tones(d, c, e), shade: (l) => (l.sun > 0.4 ? 0.8 + 1.2 * l.nl : 0.3) });
const MID = plain('#8a7f8c', '#4a4058', '#d6cdd0'), LEFT = plain('#c08a5a', '#6a4038', '#f0c890'), RIGHT = plain('#5a86b0', '#2c3c6c', '#a8d0e8'), RED = plain('#c03038', '#5c1030', '#f47050'), PALE = plain('#c8d8e0', '#5a6c94', '#fffef4');
/** Him in bare masses. */
export function rough(p: GfPosed): Form {
  const f = new Form(), s = p.s;
  const limb = (n: string, m: Stuff, a: V3, b: V3, ra: number, rm: number, rb: number, ref: V3): void => { f.begin(n, m); f.tube([a, lerp3(a, b, 0.35), b], [ra, rm, rb], ref, 10); };
  const [cf, cl, cu] = s.chest, [hf, hl] = s.hips;
  f.begin('trunk', MID);
  f.loft([ring(add(s.pelvis, [0, 0, -3]), hf, 5, hl, 6.5, 16), ring(s.pelvis, hf, B.pelvisDeep + 1, hl, B.pelvisHalf + 1, 16), ring(lerp3(s.waist, s.ribs, 0.4), s.belly[0], B.waistDeep, s.belly[1], B.waistHalf, 16), ring(at3(s.ribs, cu, B.chest * 0.5), cf, B.ribDeep + 1.6, cl, B.ribHalf + 1.4, 16), ring(at3(s.neck, cu, -2.5), cf, B.ribDeep * 0.8, cl, B.shoulderHalf * 0.8, 16), ring(s.neck, cf, 3.4, cl, 4, 16)], { cap: [true, true] });
  f.begin('skirt', RED);
  f.loft([ring(at3(s.pelvis, s.hips[2], 5), hf, B.pelvisDeep + 1.6, hl, B.pelvisHalf + 1.4, 16), ring(at3(s.pelvis, s.hips[2], -11), hf, B.pelvisDeep + 5, hl, B.pelvisHalf + 5, 16)], { cap: [true, true] });
  for (const [m, sh, el, ha, hi, kn, an, he, to, n] of [[LEFT, s.shoulderL, s.elbowL, s.handL, s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL, 'L'], [RIGHT, s.shoulderR, s.elbowR, s.handR, s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR, 'R']] as const) {
    f.begin(`delt${n}`, m); f.ball(sh, mul(cf, 6), mul(cl, 6), mul(cu, 6));
    limb(`upper${n}`, m, sh, el, 5, 5.2, 3.6, cf); limb(`fore${n}`, m, el, ha, 3.8, 4.9, 2.9, cf);
    f.begin(`fist${n}`, m); f.ball(ha, [3.4, 0, 0], [0, 3.4, 0], [0, 0, 3.4]);
    limb(`thigh${n}`, m, hi, kn, 6.6, 7.0, 4.4, hf); limb(`shin${n}`, m, kn, an, 4.6, 5.0, 3.0, hf);
    limb(`foot${n}`, m, add(he, [0, 0, 2]), add(to, [0, 0, 1.4]), 2.8, 3.0, 2.2, [0, 0, 1]);
  }
  const [x, y, z] = s.face, H = s.head, [rx, ry, rz] = B.headR;
  f.begin('neck', MID); f.tube([s.neck, s.skull], [4.4, 4.2], cf, 10);
  f.begin('head', PALE); f.ball(H, mul(x, rx * 1.12), mul(y, ry * 1.2), mul(z, rz * 1.12));
  f.begin('brim', PALE); f.loft([ring(at3(H, z, rz * 0.3), x, rx * 1.5, y, ry * 1.45, 16), ring(at3(H, z, rz * 0.12), x, rx * 1.55, y, ry * 1.5, 16)], { cap: [true, true] });
  // (the crest: a mane from the brow over the crown and down behind)
  f.begin('crest', RED);
  const arc = (r: number, w: number): V3[][] => Array.from({ length: 11 }, (_, i) => { const a = (25 + i * 17) * (Math.PI / 180), o = at3([0, 0, 0], x, Math.cos(a), z, Math.sin(a)), k = r * (0.75 + 0.35 * Math.sin((i / 10) * Math.PI) + (i > 6 ? 0.1 * (i - 6) : 0)); return [at3(H, o, rz, y, -w), at3(H, o, rz + k, y, -w * 0.6), at3(H, o, rz + k, y, w * 0.6), at3(H, o, rz, y, w)]; });
  f.loft(arc(9, 2.2), { cap: [true, true] });
  if (p.shield) {
    const { c, n, up, r } = p.shield, l = cross(n, up);
    f.begin('shield', RED);
    f.loft([[-1, 1], [0.4, 1], [1.2, 0.85], [GF_SHIELD.deep, 0.35], [GF_SHIELD.deep + 0.3, 0.02]].map(([d, k]) => ring(at3(c, n, d), up, r * k, l, r * k, 22)), { cap: [true, true] });
  }
  for (const w of p.swords) {
    const flat = norm(cross(w.way, w.edge));
    f.begin(`blade${w.hand}`, PALE);
    f.loft([[0, 0.8], [6, 0.72], [18, 1], [23, 0.86], [GF_SWORD.blade, 0.03]].map(([d, k]) => ring(at3(w.guard, w.way, d), w.edge, GF_SWORD.wide * k, flat, 1.1, 8)), { cap: [true, true] });
    f.begin(`hilt${w.hand}`, MID);
    f.tube([at3(w.guard, w.edge, -4.4), at3(w.guard, w.edge, 4.4)], [1.4, 1.4], w.way, 6); f.tube([w.guard, at3(w.fist, w.way, -GF_SWORD.grip - 2)], [1.4, 2.2], w.edge, 6);
  }
  return f;
}

/** The three he was tried in. */
export const TRIED: Record<string, GfBones> = {
  R: GF_REST,
  A: { ...GF_REST, px: -3.5, py: -1.5, pz: -6.2, yaw: -16, pitch: -2, roll: 3, twist: 22, bend: -5, side: -5, faceUp: 4, lhx: 7, lhy: 11.5, lhz: -20, le: -14, sAz: 42, sEl: 2, rhx: 5, rhy: -10.5, rhz: -21, re: -10, wAz: -8, wEl: -24, lfx: 14.5, lfy: 4.5, lft: 14, lk: 14, rfx: -13, rfy: -5.5, rft: -46, rk: -34 },
  // low behind the shield, the sword drawn back under it
  B: { ...GF_REST, px: -1, py: 0, pz: -10.5, lft: 6, lk: 14, rk: -34, faceUp: 0, yaw: -34, pitch: 5, roll: 0, twist: -14, bend: 9, side: 0, hunch: 6, lhx: 13, lhy: 4, lhz: -11, le: 6, sAz: 20, sEl: 4, rhx: -7, rhy: -9, rhz: -19, re: -12, wAz: -4, wEl: -8, lfx: 19, lfy: 3, rfx: -17, rfy: -5, rft: -52 },
  // both arms open to the crowd, a step taken toward whoever comes
  C: { ...GF_REST, px: 1.5, py: 1, pz: -5.4, yaw: 14, pitch: -3, roll: -3, twist: -22, bend: -8, side: 5, faceTurn: 0, faceUp: 6, lhx: 2, lhy: 15, lhz: -18.5, le: -24, sAz: 62, sEl: 6, rhx: 9, rhy: -13.5, rhz: -16.5, re: -16, wAz: -22, wEl: -14, lfx: -11.5, lfy: 5, lft: 38, lk: 30, rfx: 15, rfy: -4, rft: -10, rk: -10 },
};
if (process.argv[1]?.includes('gladiator_shapes')) {
  const [out = 'shapes.png', which = 'A,B,C', sides = 'frontL,front,back,sideL', times = '3'] = process.argv.slice(2);
  const k = Number(times), black = process.env.LOOK !== 'bones', list = sides.split(',') as GfSide[], x0 = 100, y0 = 56, w = 120, h = 156;
  const rows = which.split(','), W = w * k * list.length, H = h * k * rows.length, buf = Buffer.alloc(W * H * 4, 255);
  rows.forEach((n, r) => list.forEach((side, c) => {
    const d = paint(rough(gfPosed(TRIED[n])), camera(GF_SIDES[side], C.ax, C.ay, C.w, C.h));
    for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
      const i = ((y0 + Math.floor(y / k)) * C.w + x0 + Math.floor(x / k)) * 4, o = ((r * h * k + y) * W + c * w * k + x) * 4, a = d.px.d[i + 3] > 0;
      for (let q = 0; q < 3; q++) buf[o + q] = a ? (black ? 12 : d.px.d[i + q]) : 168;
    }
  }));
  fs.writeFileSync(out, encodePng(W, H, buf));
  console.log(`${W} x ${H}`);
}
void ({} as GfBones);
