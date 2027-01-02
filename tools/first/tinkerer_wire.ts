// THE TINKERER'S BONES AS A BARE JOINTED FIGURE (tubes, a ball for a head, the pack, the wheel, the wrench): poses as flat black shapes, from any side.
//   node --import tsx tools/first/tinkerer_wire.ts <out.png> <pose,pose..> <side,side..> [times] [shape|bare]
import fs from 'node:fs';
import { TF_BODY as B, TF_STANDS, TF_WRENCH as W, TF_PACK, onPack, wrenchAt } from '../../src/art/first/tinkerer_bones';
import { Form, at3, bump, camera, cross, lerp3, mul, norm, paint, ring, sub, tones, add } from '../../src/art/first/tinkerer_paint';
import type { Stuff, V3 } from '../../src/art/first/tinkerer_paint';
import { solve, trunkOf } from '../../src/art/skeleton';
import type { Bones, Posed, Skeleton } from '../../src/art/skeleton';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';

/** The eight sides by name: turned so many degrees to her left (art/warrior_up.ts WU_SPIN). */
export const SIDES: Record<string, number> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
const gray = (...c: string[]): Stuff => ({ tones: tones(...c), shade: (d) => 0.4 + 3.4 * d.nl * d.sun + 0.8 * (0.5 + 0.5 * d.ny), rim: 1, under: 1 });
const SKIN = gray('#3a3040', '#6a5a66', '#a08a8a', '#d0bcae', '#f4e6d4'), IRON = gray('#22243c', '#4a5070', '#8a94b4', '#c4cede', '#ffffff'), BLUE = gray('#141a3c', '#26376e', '#4668a8', '#86aada', '#cfe0f0'), RED = gray('#3a0c24', '#7a1a26', '#c43a22', '#f47a38', '#ffc080');
export function bare(s: Skeleton): Form {
  const f = new Form(), t = (n: string, m: Stuff, a: V3, b: V3, r0: number, r1: number): void => { f.begin(n, m); f.tube([a, b], [r0, r1], [0.3, 0.2, 1], 8); };
  const [rib, bel, pel] = trunkOf(B, s);
  f.begin('trunk', BLUE);
  f.loft([ring(at3(pel.c, s.hips[2], -4), s.hips[0], 3.2, s.hips[1], 4.6, 12), ring(pel.c, s.hips[0], 4.6, s.hips[1], 6, 12), ring(bel.c, s.belly[0], 3.6, s.belly[1], 4.3, 12), ring(rib.c, s.chest[0], 4.8, s.chest[1], 6, 12), ring(at3(s.neck, s.upper[2], -1.4), s.upper[0], 3, s.upper[1], 7, 12), ring(s.neck, s.upper[0], 1.6, s.upper[1], 2, 12)], { cap: [true, true] });
  for (const L of [true, false]) {
    const [sh, el, ha, hi, kn, an, he, to] = L ? [s.shoulderL, s.elbowL, s.handL, s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL] : [s.shoulderR, s.elbowR, s.handR, s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR], n = L ? 'L' : 'R';
    t('arm' + n, BLUE, sh, el, 2.8, 2.3); t('fore' + n, SKIN, el, lerp3(el, ha, 0.8), 2.2, 2.6);
    f.begin('fist' + n, SKIN); f.ball(ha, [3.2, 0, 0], [0, 3, 0], [0, 0, 3]);
    t('thigh' + n, BLUE, hi, kn, 4.6, 3.6); t('shin' + n, BLUE, kn, an, 3.7, 2.8);
    f.begin('foot' + n, SKIN); f.tube([at3(he, [0, 0, 1], 2), at3(lerp3(he, to, 0.6), [0, 0, 1], 2.2), at3(to, [0, 0, 1], 1.6)], [2.4, 2.8, 2.2], [0, 0, 1], 8);
  }
  t('neck', SKIN, s.neck, s.skull, 2, 2);
  f.begin('head', SKIN); f.ball(s.head, mul(s.face[0], B.headR[0]), mul(s.face[1], B.headR[1]), mul(s.face[2], B.headR[2]));
  // (the way she looks: a nose)
  f.begin('nose', RED); f.ball(at3(s.head, s.face[0], B.headR[0]), mul(s.face[0], 1.6), mul(s.face[1], 0.9), mul(s.face[2], 1.2), 5, 6);
  // (her hair, only its great shape)
  for (const [az, el, L, r] of [[180, 38, 24, 4.2], [160, 14, 21, 3.8], [204, 18, 22, 3.8], [178, -8, 19, 3.6]] as const) {
    const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, d = at3([0, 0, 0], s.face[0], Math.cos(a) * Math.cos(e), s.face[1], Math.sin(a) * Math.cos(e), [0, 0, 1], Math.sin(e)), o = at3(s.head, s.face[2], 1.5);
    f.begin('hair', RED); f.tube([o, at3(o, d, L * 0.35), at3(at3(o, d, L * 0.7), [0, 0, 1], -0.6), at3(at3(o, d, L), [0, 0, 1], 1.4)], [r, r * 1.15, r * 0.7, 0.3], [0, 0, 1], 8);
  }
  const u = s.upper, c = onPack(s, TF_PACK.c), h = TF_PACK.h, hub = onPack(s, TF_PACK.hub);
  f.begin('pack', IRON); f.loft([-1, -0.8, 0.8, 1].map((k) => ring(at3(c, u[2], k * h[2]), u[0], h[0] * (Math.abs(k) === 1 ? 0.7 : 1), u[1], h[1] * (Math.abs(k) === 1 ? 0.7 : 1), 12, { square: 2.6 })), { cap: [true, true] });
  f.begin('wheel', IRON); f.loft([[-1.2, 1], [1.2, 1], [1.2, 0.74], [-1.2, 0.74], [-1.2, 1]].map(([y, k]) => ring(at3(hub, u[1], y), u[0], TF_PACK.wheel * k, u[2], TF_PACK.wheel * k, 16)), { hard: true });
  t('hub', IRON, at3(hub, u[1], -2), at3(hub, u[1], 1.5), 1.6, 1.6); t('spoke', IRON, at3(hub, u[2], 8), at3(hub, u[2], -8), 0.8, 0.8); t('spoke', IRON, at3(hub, u[0], 8), at3(hub, u[0], -8), 0.8, 0.8);
  t('stack', IRON, onPack(s, [-10, -4, 0]), onPack(s, [-15, -7, 11]), 1.8, 2.4);
  // (the wrench: its shaft, its ring, its two jaws)
  const w = wrenchAt(s), p = s.point, ac = s.across, th = norm(cross(p, ac));
  t('shaft', IRON, w.butt, w.neck, W.shaft, W.shaft);
  const plate = (n: string, pts: readonly (readonly [number, number])[]): void => { const row = (k: number): V3[] => pts.map(([a, b]) => at3(at3(s.handR, p, a), ac, b, th, k)); f.begin(n, IRON); f.flat(row(W.thick / 2)); f.flat([...row(-W.thick / 2)].reverse()); f.loft([row(W.thick / 2), row(-W.thick / 2)], { hard: true }); };
  const H = W.half, N = W.neck, J = W.jaws;
  plate('head0', [[N - 3, -2], [N + 3, -H * 0.8], [N + 7, -H * 0.6], [N + 7, H * 0.6], [N + 3, H * 0.8], [N - 3, 2]]);
  plate('jaw1', [[N + 3, H * 0.8], [N + 9, H], [J, H * 0.72], [J - 1, H * 0.36], [N + 6.5, H * 0.36]]);
  plate('jaw2', [[N + 3, -H * 0.8], [N + 9, -H], [J, -H * 0.72], [J - 1, -H * 0.36], [N + 6.5, -H * 0.36]]);
  f.begin('ring', IRON); f.loft([[1, 1.4], [1, -1.4], [0.5, -1.4], [0.5, 1.4], [1, 1.4]].map(([k, z]) => ring(at3(w.butt, th, z), p, 4.4 * k, ac, 4.4 * k, 12)), { hard: true });
  void bump; void sub; void add;
  return f;
}
if (process.argv[1]?.endsWith('tinkerer_wire.ts')) {
  const [out, poses, sides, times = '4', how = 'shape'] = process.argv.slice(2);
  const P = poses.split(','), Q = sides.split(','), k = Number(times), CW = 150, CH = 130, W0 = CW * Q.length * k, H0 = CH * P.length * k, buf = Buffer.alloc(W0 * H0 * 4);
  P.forEach((n, r) => { const s = solve(B, (TF_STANDS as Record<string, Bones>)[n] as Posed), f = bare(s); Q.forEach((sd, c) => {
    const px = paint(f, camera(SIDES[sd], 75, 104, CW, CH), { rim: null }).px;
    for (let y = 0; y < CH * k; y++) for (let x = 0; x < CW * k; x++) { const i = (Math.floor(y / k) * CW + Math.floor(x / k)) * 4, o = ((r * CH * k + y) * W0 + c * CW * k + x) * 4, a = px.d[i + 3] > 0; for (let q = 0; q < 3; q++) buf[o + q] = a ? (how === 'shape' ? 12 : px.d[i + q]) : [168, 164, 170][q]; buf[o + 3] = 255; }
  }); });
  fs.writeFileSync(out, encodePng(W0, H0, buf));
}
