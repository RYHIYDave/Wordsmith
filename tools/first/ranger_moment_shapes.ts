// THE RANGER'S GREAT MOMENT AS FLAT BLACK SHAPES, before any of him is painted: a pose is good when one knows who he is and what he has just done from the
// shape alone. His bones (72 to the crown), dressed roughly: hat and feather, cloak, longbow, arrow.
//   npx tsx tools/first/ranger_shapes.ts <out.png> [names] [sides] [times]
import fs from 'node:fs';
import { about, add, cross, dot, heading, lerp3, mul, norm, solve, standing, sub } from '../../src/art/skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

import { FR_BODY, FR_BOW, FR_STAND } from '../../src/art/first/ranger_standin';
import { SHOTS, posedAt } from '../../src/art/first/ranger_moves';
export const BODY: Build = FR_BODY;
const B = BODY, D = Math.PI / 180, ARM = (B.upperArm + B.foreArm) * 0.985;
/** The longbow: half as long as he is tall, and how far the string stands from the grip. */
export const HALF = FR_BOW.half, BRACE = FR_BOW.brace, ARROW = FR_BOW.arrow - 5;

// --- seen as the game sees (art/skeleton.ts project, him turned `spin` first)
export const SPIN: Record<string, number> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
interface Cam { at: (p: V3) => [number, number] }
function camera(spin: number, ax: number, ay: number): Cam {
  const a = spin * D, c = Math.cos(a), s = Math.sin(a), K = 2 / Math.sqrt(3);
  const right: V3 = [(c + s) * Math.SQRT1_2, (c - s) * Math.SQRT1_2, 0], tow: V3 = [(c - s) * Math.SQRT1_2, (-s - c) * Math.SQRT1_2, 0];
  const up: V3 = [-tow[0] * 0.5, -tow[1] * 0.5, Math.sqrt(0.75)];
  return { at: (p) => [ax + K * dot(p, right), ay - K * dot(p, up)] };
}
class Ink {
  readonly d: Uint8Array;
  constructor(readonly w: number, readonly h: number, readonly k: number, readonly cam: Cam) { this.d = new Uint8Array(w * k * h * k); }
  private p(v: V3): [number, number] { const [x, y] = this.cam.at(v); return [x * this.k, y * this.k]; }
  /** A rod with round ends. */
  rod(a: V3, b: V3, ra: number, rb = ra, tone = 1): void {
    const [ax, ay] = this.p(a), [bx, by] = this.p(b), k = this.k * 1.1547, A = ra * k, C = rb * k, m = Math.max(A, C) + 1, W = this.w * this.k, H = this.h * this.k;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - m)); y < Math.min(H, Math.max(ay, by) + m); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - m)); x < Math.min(W, Math.max(ax, bx) + m); x++) {
      const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)), r = A + (C - A) * t;
      if ((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= r * r) this.d[y * W + x] = tone;
    }
  }
  poly(ps: readonly V3[], tone = 1): void {
    const q = ps.map((v) => this.p(v)), W = this.w * this.k, H = this.h * this.k, y0 = Math.max(0, Math.floor(Math.min(...q.map((v) => v[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...q.map((v) => v[1]))));
    for (let y = y0; y <= y1; y++) {
      const xs: number[] = [];
      for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (a[1] <= y !== b[1] <= y) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i])); x <= Math.min(W - 1, xs[i + 1]); x++) this.d[y * W + x] = tone;
    }
  }
}

/** A pose of his: his hands and elbows told on the floor's axes from each shoulder, as art/ranger_moves_anew.ts does. */
export interface Shape { p: Partial<Bones>; l: V3; r: V3; el?: V3; er?: V3; bow: [number, number, number]; draw: number; arrow?: boolean; /** where the cloak is blown (forward, left, up) */ cloak: V3; feather: V3; gone?: boolean; /** solved already */ s?: Skeleton }
const REST = standing(B);
export function pose(o: Shape): Skeleton {
  const q = { ...REST, ...o.p, wAz: o.bow[0], wEl: o.bow[1], wRoll: o.bow[2], draw: o.draw, lhIn: 1, lhx: o.l[0], lhy: o.l[1], lhz: o.l[2], rhIn: 1, rhx: o.r[0], rhy: o.r[1], rhz: o.r[2] } as Posed;
  return solve(B, q);
}
/** An elbow by the way it looks. */
const elbow = (s: V3, h: V3, look: V3): V3 => {
  const d = sub(h, s), L = Math.min(Math.hypot(...d), ARM), u = norm(d), run = (B.upperArm ** 2 - B.foreArm ** 2 + L * L) / (2 * L), rise = Math.sqrt(Math.max(0, B.upperArm ** 2 - run * run)), o = norm(sub(look, mul(u, dot(look, u))), [0, 0, -1]);
  return add(add(s, mul(u, run)), mul(o, rise));
};
export function shape(o: Shape, spin: number, k: number, W = 250, H = 170): Ink {
  const s = o.s ?? pose(o), I = new Ink(W, H, k, camera(spin, 125, 118)), u = s.point, ac = s.across;
  const hl = o.s ? s.handL : add(s.shoulderL, o.l), hr = o.s ? s.handR : add(s.shoulderR, o.r);
  // his cloak: off one shoulder, a sheet blown out
  const cl = norm(o.cloak), long = Math.hypot(...o.cloak), side = norm(cross(cl, [0, 0, 1]), [0, 1, 0]);
  const topA = add(s.shoulderR, mul(s.chest[0], -2)), topB = add(s.shoulderL, mul(s.chest[0], -3));
  const fall = (t: V3, f: number, w: number, dz: number): V3 => add(add(t, mul(cl, long * f)), add(mul(side, w), [0, 0, dz]));
  I.poly([topA, fall(topA, 0.5, 3, 3), fall(topA, 1.05, 8, 5), fall(topA, 0.86, 3, 0), fall(lerp3(topA, topB, 0.5), 1.12, 2, -6), fall(lerp3(topA, topB, 0.6), 0.88, -3, -9), fall(topB, 0.98, -7, -13), fall(topB, 0.5, -4, -8), topB]);
  // legs
  for (const [h, kn, an, to, he] of [[s.hipL, s.kneeL, s.ankleL, s.toeL, s.heelL], [s.hipR, s.kneeR, s.ankleR, s.toeR, s.heelR]] as const) {
    I.rod(h, kn, 4.4, 3.2); I.rod(kn, an, 3.5, 2.5); I.rod(add(an, [0, 0, -0.6]), add(to, [0, 0, 1.4]), 2.3, 1.7); I.rod(add(he, [0, 0, 1.6]), an, 1.9, 2.4);
    I.rod(lerp3(kn, an, 0.12), lerp3(kn, an, 0.3), 4.0, 3.7);
  }
  // trunk, a jerkin with a short skirt
  const cx = add(s.ribs, mul(s.chest[2], B.chest * 0.5));
  I.rod(add(cx, mul(s.chest[1], 3.4)), add(s.pelvis, mul(s.hips[1], 1.6)), 5.2, 4.4); I.rod(add(cx, mul(s.chest[1], -3.4)), add(s.pelvis, mul(s.hips[1], -1.6)), 5.2, 4.4);
  I.rod(s.shoulderL, s.shoulderR, 3.4);
  I.poly([add(s.pelvis, mul(s.hips[1], 5.5)), add(s.pelvis, mul(s.hips[1], -5.5)), add(add(s.pelvis, mul(s.hips[1], -7.5)), mul(s.hips[2], -10)), add(add(s.pelvis, mul(s.hips[0], -4)), mul(s.hips[2], -13)), add(add(s.pelvis, mul(s.hips[1], 7.5)), mul(s.hips[2], -10))]);
  // head, the hat and its feather
  I.rod(s.neck, s.head, 2.6, 3.2); I.rod(add(s.head, mul(s.face[2], -1)), add(s.head, mul(s.face[2], 1.6)), 4.4, 4.7);
  const hat = add(s.head, mul(s.face[2], 3.6)), f = s.face;
  const brim = (a: number, b: number, z: number): V3 => add(add(hat, mul(f[0], a)), add(mul(f[1], b), mul(f[2], z)));
  I.poly([brim(14, 0, -1.4), brim(8, 6.4, 1), brim(-4, 7.6, 3), brim(-10, 0, 4), brim(-4, -7.6, 3), brim(8, -6.4, 1)]);
  I.rod(brim(1, 0, 2), brim(-2, 0, 5.6), 5.2, 3.6);
  let at = brim(-3, 5.4, 3), way: V3 = norm(add(mul(f[2], 1), mul(f[0], -0.5)));
  const fe = norm(o.feather);
  for (let i = 0; i < 13; i++) { const next = add(at, mul(way, 2.9)); I.rod(at, next, 1.7 * Math.sin((0.25 + i / 13) * 2.4) + 0.3); at = next; way = norm(add(way, add(mul(fe, 0.2 + i * 0.018), [0, 0, i > 7 ? -0.13 : 0]))); }
  // arms
  const eL = o.s ? s.elbowL : elbow(s.shoulderL, hl, o.el ?? [0, 0.6, -1]), eR = o.s ? s.elbowR : elbow(s.shoulderR, hr, o.er ?? [-0.6, -0.5, 0.4]);
  I.rod(s.shoulderL, eL, 3.2, 2.6); I.rod(eL, hl, 2.7, 2.1); I.rod(s.shoulderR, eR, 3.2, 2.6); I.rod(eR, hr, 2.7, 2.1); I.rod(hl, hl, 2.7); I.rod(hr, hr, 2.7);
  // the bow
  const bend = o.draw, tip = (sg: number): V3 => add(hl, add(mul(ac, sg * HALF * (1 - 0.15 * bend)), mul(u, -(BRACE + 11 * bend))));
  for (const sg of [1, -1]) { const t = tip(sg), c = add(hl, add(mul(ac, sg * HALF * 0.55), mul(u, 2.5 + 2 * bend))); let a = hl; for (let i = 1; i <= 10; i++) { const q = i / 10, b = add(add(mul(hl, (1 - q) ** 2), mul(c, 2 * q * (1 - q))), mul(t, q * q)); I.rod(a, b, 1.5 - 0.7 * q); a = b; } I.rod(t, add(t, add(mul(u, 2.6), mul(ac, sg * 1.2))), 0.7); }
  const str = o.draw > 0.1 ? hr : add(hl, mul(u, -BRACE)); I.rod(tip(1), str, 0.28); I.rod(tip(-1), str, 0.28);
  if (o.arrow) { I.rod(hr, add(hr, mul(u, ARROW + 5)), 0.6); I.rod(add(hr, mul(u, ARROW + 1)), add(hr, mul(u, ARROW + 6)), 1.5, 0.4); }
  if (o.gone) { const a = add(hl, mul(u, 18)), b = add(hl, mul(u, 18 + ARROW + 14)); I.rod(a, b, 0.9); I.rod(add(b, mul(u, -7)), b, 2.4, 0.3); I.rod(a, add(a, mul(u, 7)), 2.0, 0.8); }
  return I;
}

const L = (x: number, y: number, z = 0, toes = 0, turn = 8, knee = 8): Partial<Bones> => ({ lfx: x, lfy: y, lfz: z + (toes > 0 ? B.ball * Math.sin(toes * D) + B.ankle * (Math.cos(toes * D) - 1) : 0), lfp: toes, lft: turn, lk: knee, lkUp: 0 });
const F = (x: number, y: number, z = 0, toes = 0, turn = -60, knee = -45): Partial<Bones> => ({ rfx: x, rfy: y, rfz: z + (toes > 0 ? B.ball * Math.sin(toes * D) + B.ankle * (Math.cos(toes * D) - 1) : 0), rfp: toes, rft: turn, rk: knee, rkUp: 0 });
const aimL = (az: number, el: number, k = 1): V3 => mul(heading(az, el), ARM * k);

export const SHAPES: Record<string, Shape> = {
  // ONE LONG LINE: he goes after the arrow: back heel, back, bow arm in one slanting line; the string arm torn out behind; the front knee deep.
  spear: { p: { ...L(27, 1, 0, 0, 4, 4), ...F(-29, -2, 0, 52, -40, -30), px: 6, pz: -17, yaw: -62, twist: -26, pitch: 14, roll: -8, bend: 4, side: -6, faceUp: 0 }, l: aimL(0, 4), r: [-24, -6, 6], er: [-0.2, -0.3, 1], bow: [0, 4, 14], draw: 0, gone: true, cloak: [34, 14, 12], feather: [1, 0.2, -0.1] },
  // THE BENT BOW OF A MAN: one knee on the floor, leaned far back from the mark, chest open to the sky, both arms one line across it.
  moon: { p: { ...L(26, 0, 0, -8, 4, 4), ...F(-14, -1, 0, 50, -34, -40), px: -8, pz: -19.5, yaw: -72, twist: -22, pitch: -4, roll: 24, bend: -10, side: 14, faceUp: 6 }, l: aimL(0, 20), r: [-25, -4, -3], er: [-0.2, -0.6, 1], bow: [0, 20, 8], draw: 0, gone: true, cloak: [30, 18, 18], feather: [1, 0.2, 0.1] },
  // THE CROUCHED SPRING: wide and low as a cat, the bow laid over, the front arm straight and low, the string hand flung high behind.
  hunter: { p: { ...L(25, 5, 0, 0, 10, 14), ...F(-24, -9, 0, 0, -84, -70), px: -1, pz: -20, yaw: -52, twist: -34, pitch: 10, roll: 6, bend: 12, side: 6, faceUp: 0 }, l: aimL(0, 0), r: [-17, -10, 17], er: [-0.6, -0.8, 0.6], bow: [0, 0, 48], draw: 0, gone: true, cloak: [30, 22, 10], feather: [1, 0.3, -0.2] },
};

/** What hangs on him, blown by how he goes: a weight on a spring, `ahead` of its rest. */
export function trailing(at: (t: number) => V3, rest: V3, secs: number, stiff = 90, damp = 9, drag = 0.55): V3[] {
  const dt = 1 / 240, out: V3[] = []; let x: V3 = [...rest], v: V3 = [0, 0, 0], was = at(0);
  for (let i = 0; i <= Math.round(secs * 240); i++) {
    if (i % 8 === 0) out.push([...x]);
    const now = at((i + 1) * dt), go = mul(sub(now, was), 1 / dt); was = now;
    const a = add(add(mul(sub(rest, x), stiff), mul(v, -damp)), mul(go, -drag * stiff * 0.12));
    v = add(v, mul(a, dt)); x = add(x, mul(v, dt));
    const l = Math.hypot(...x); if (l > 40) x = mul(x, 40 / l);
  }
  return out;
}
if (process.argv[1]?.endsWith('ranger_shapes.ts')) {
  const [out = 'shapes.png', names = 'spear,moon,hunter', sides = 'frontL,front,side,back,backL', times = '3', frames = ''] = process.argv.slice(2), k = Number(times), N = names.split(','), S = sides.split(',');
  const W = 250, H = 170, cells: Ink[][] = [];
  if (!frames) for (const n of N) cells.push(S.map((sd) => shape(SHAPES[n], SPIN[sd], k)));
  else for (const n of N) {
    // (a move, picture by picture)
    const m = SHOTS[n], secs = 28 / 30, tr = trailing((t) => { const s = solve(B, posedAt(m, t * 30)); return s.shoulderR; }, [-12, -4, -30], secs, 110, 8, 1.5), fs2 = frames.split(',').map(Number);
    const fe = trailing((t) => solve(B, posedAt(m, t * 30)).head, [-1, 0, 0.2], secs, 60, 8, 0.02);
    for (const sd of S) cells.push(fs2.map((f) => { const s = solve(B, posedAt(m, f)); return shape({ s, p: {}, l: [0, 0, 0], r: [0, 0, 0], bow: [0, 0, 0], draw: posedAt(m, f).draw, arrow: posedAt(m, f).draw > 0.19, gone: f === 10, cloak: tr[Math.round(f)], feather: fe[Math.round(f)] }, SPIN[sd], k); }));
  }
  const cols = cells[0].length, stride = W * cols * k, buf = Buffer.alloc(stride * H * cells.length * k * 4);
  cells.forEach((row, r) => row.forEach((I, c) => { for (let y = 0; y < H * k; y++) for (let x = 0; x < W * k; x++) { const v = I.d[y * W * k + x] ? 16 : (y === 118 * k || x === 0) ? 180 : 200, o = ((r * H * k + y) * stride + c * W * k + x) * 4; buf[o] = v; buf[o + 1] = v; buf[o + 2] = v + 6; buf[o + 3] = 255; } }));
  fs.writeFileSync(out, encodePng(stride, H * k * cells.length, buf));
}
void about; void FR_STAND;
