// THE MAGE AS A BARE JOINTED FIGURE: limbs, hat, hair, tails and staff as plain solids in a few flat colours, or all of it black. To pose her on, to measure a
// blow without any painting or light, and to see whether her outline alone says who she is. No picture of the game.
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from '../skeleton';
import type { Build, Skeleton, V3 } from '../skeleton';
import type { Hang } from './mage_hang';

/** The eight sides, in the game's order (godot/scripts/baked_hero.gd): how far each is turned to her left from the first. */
export const SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
export const SPIN: Record<(typeof SIDES)[number], number> = { front: 0, back: 90, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, side: 45 };
const GRID = Math.sqrt(2 / 3), UNIT = GRID * Math.SQRT2;
/** Where a point of hers is in the picture (dots from the floor under her: across, down) and how near the eye. */
export function see(p: V3, spin: number): V3 {
  const a = (spin * Math.PI) / 180, x = p[0] * Math.cos(a) - p[1] * Math.sin(a), y = p[0] * Math.sin(a) + p[1] * Math.cos(a);
  return [GRID * (x + y), GRID * 0.5 * (x - y) - p[2], 0.612 * (x - y) + 0.5 * p[2]];
}
export type Col = readonly [number, number, number];
const LIGHT = norm([-0.5, -0.72, 0.5]);

export class Bare {
  readonly d: Float32Array; readonly px: Uint8Array;
  constructor(readonly w: number, readonly h: number, readonly ax: number, readonly ay: number, readonly spin: number, readonly k = 1, readonly black = false) { this.d = new Float32Array(w * h).fill(-1e9); this.px = new Uint8Array(w * h * 4); }
  private put(x: number, y: number, z: number, c: Col, n: V3): void {
    const i = y * this.w + x;
    if (z <= this.d[i]) return;
    this.d[i] = z;
    const l = dot(n, LIGHT), m = this.black ? 0 : l > 0.5 ? 1.28 : l > -0.05 ? 1 : 0.6;
    this.px[i * 4] = Math.min(255, c[0] * m); this.px[i * 4 + 1] = Math.min(255, c[1] * m); this.px[i * 4 + 2] = Math.min(255, c[2] * m); this.px[i * 4 + 3] = 255;
  }
  at(p: V3): V3 { const [x, y, z] = see(p, this.spin); return [this.ax + x * this.k, this.ay + y * this.k, z * this.k]; }
  ball(p: V3, r: number, c: Col): void {
    const [cx, cy, cz] = this.at(p), R = r * UNIT * this.k, rz = r * this.k;
    for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(this.h - 1, Math.ceil(cy + R)); y++) for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(this.w - 1, Math.ceil(cx + R)); x++) {
      const u = (x + 0.5 - cx) / R, v = (y + 0.5 - cy) / R, q = u * u + v * v;
      if (q <= 1) { const w = Math.sqrt(1 - q); this.put(x, y, cz + w * rz, c, [u, v, w]); }
    }
  }
  limb(a: V3, b: V3, ra: number, rb: number, c: Col): void { const n = Math.max(1, Math.ceil((len(sub(b, a)) * this.k) / 0.8)); for (let i = 0; i <= n; i++) this.ball(lerp3(a, b, i / n), ra + ((rb - ra) * i) / n, c); }
  tri(a: V3, b: V3, c: V3, col: Col): void {
    const A = this.at(a), B = this.at(b), C = this.at(c), area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    if (Math.abs(area) < 1e-3) return;
    let n = norm(cross(sub(B, A), sub(C, A))); if (n[2] < 0) n = mul(n, -1);
    for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))); y <= Math.min(this.h - 1, Math.ceil(Math.max(A[1], B[1], C[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))); x <= Math.min(this.w - 1, Math.ceil(Math.max(A[0], B[0], C[0]))); x++) {
      const px = x + 0.5, py = y + 0.5, u = ((B[0] - px) * (C[1] - py) - (B[1] - py) * (C[0] - px)) / area, v = ((C[0] - px) * (A[1] - py) - (C[1] - py) * (A[0] - px)) / area, w = 1 - u - v;
      if (u >= -0.01 && v >= -0.01 && w >= -0.01) this.put(x, y, A[2] * u + B[2] * v + C[2] * w, col, n);
    }
  }
  /** A strip of cloth along a chain, `w` half as wide at each point, lying across `side`. */
  strip(pts: V3[], w: (u: number) => number, side: (i: number) => V3, c: Col): void {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = mul(side(i), w(i / n)), b = mul(side(i + 1), w((i + 1) / n));
      this.tri(add(pts[i], a), sub(pts[i], a), add(pts[i + 1], b), c); this.tri(sub(pts[i], a), sub(pts[i + 1], b), add(pts[i + 1], b), c);
    }
  }
}
const HAT: Col = [146, 98, 232], ROBE: Col = [110, 66, 200], BODY: Col = [70, 52, 140], HAIR: Col = [226, 62, 120], SKIN: Col = [240, 180, 146], BOOT: Col = [104, 54, 96], WOOD: Col = [116, 110, 200], GEM: Col = [120, 240, 244], GLOVE: Col = [96, 48, 92];

/** She, drawn bare. */
export function bareMage(g: Bare, b: Build, s: Skeleton, hang: Hang, staff: { stone: V3; foot: V3 }): void {
  const [ribs, belly, hips] = trunkOf(b, s), wide = (o: typeof ribs, c: Col): void => { const r = o.h[0], w = Math.max(0, o.h[1] - r); g.limb(add(o.c, mul(o.r[1], w)), add(o.c, mul(o.r[1], -w)), r, r, c); };
  wide(ribs, BODY); wide(belly, BODY); wide(hips, ROBE);
  g.limb(add(ribs.c, mul(s.chest[2], -2)), belly.c, b.ribDeep * 0.9, b.waistDeep, BODY);
  g.limb(s.neck, s.skull, 3, 3, SKIN);
  g.limb(s.shoulderL, s.shoulderR, b.armR[0], b.armR[0], BODY);
  for (const [sh, el, ha] of [[s.shoulderL, s.elbowL, s.handL], [s.shoulderR, s.elbowR, s.handR]] as const) { g.limb(sh, el, b.armR[0] * 1.25, b.armR[1] * 1.1, BODY); g.limb(el, ha, b.armR[1] * 1.15, b.armR[2] * 1.5, GLOVE); }
  for (const [hi, kn, an, he, to] of [[s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL], [s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR]] as const) {
    g.limb(hi, kn, b.legR[0], b.legR[1], BODY); g.limb(kn, an, b.legR[1] * 1.15, b.legR[2] * 1.2, BOOT);
    g.limb(add(he, [0, 0, 2]), add(to, [0, 0, 1.6]), 2.4, 1.8, BOOT);
  }
  // her hands: the right a fist round the staff; the left open, five fingers
  g.ball(s.handR, 3.1, GLOVE);
  const arm = norm(sub(s.handL, s.elbowL)), o = hang.open, across = norm(cross(arm, Math.abs(arm[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1])), up = cross(across, arm);
  g.ball(s.handL, 2.9, GLOVE);
  if (o > 0.15) for (let i = 0; i < 5; i++) { const a = ((i - 2) * 27 * o * Math.PI) / 180, w = add(mul(arm, Math.cos(a)), mul(up, Math.sin(a))); g.limb(add(s.handL, mul(w, 2.4)), add(s.handL, mul(w, i === 4 ? 6 : 7.6)), 1.15, 0.8, SKIN); }
  // head, hair, hat
  const [fx, fy, fz] = s.face, top = add(s.head, mul(fz, b.headR[2] * 0.62)), k = (hang.brim * Math.PI) / 180;
  g.ball(s.head, b.headR[1] * 1.12, SKIN); g.ball(add(s.head, mul(fx, -2)), b.headR[1] * 1.2, HAIR);
  for (const id of ['hairL', 'hairR', 'hairB']) { const c = hang.at[id], fat = id === 'hairB' ? 6 : 4.4; for (let i = 0; i < c.length - 1; i++) { const r = (u: number): number => fat * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.18 + u * 0.72))) * (1 - 0.82 * Math.max(0, u - 0.55) / 0.45); g.limb(c[i], c[i + 1], r(i / (c.length - 1)), r((i + 1) / (c.length - 1)), HAIR); } }
  const rim: V3[] = [], N = 28;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), r = 15.5 + 1.6 * Math.sin(a * 2 + 0.6);
    // (the brim is bent: up at the sides, down before her eyes unless the wind has it)
    const h = c > 0 ? c * (-3.2 + 17 * Math.sin(k)) : c * -c * -1 * (2 + 3 * Math.sin(k)), w = 3.4 * n * n;
    rim.push(add(top, add(add(mul(fx, c * r * (c > 0 ? Math.cos(k * 0.8) : 1)), mul(fy, n * r)), mul(fz, h + w))));
  }
  for (let i = 0; i < N; i++) g.tri(top, rim[i], rim[(i + 1) % N], HAT);
  const tip = hang.at.tip; g.limb(add(top, mul(fz, 1)), tip[0], b.headR[1] * 1.15, 4.4, HAT);
  for (let i = 0; i < tip.length - 1; i++) g.limb(tip[i], tip[i + 1], 4.4 - 3.6 * (i / (tip.length - 1)), 4.4 - 3.6 * ((i + 1) / (tip.length - 1)), HAT);
  // the robe's tails
  const T = [0, 1, 2, 3, 4, 5].map((i) => hang.at[`tail${i}`]);
  T.forEach((c, i) => {
    const mid = s.pelvis, sideOf = (j: number): V3 => { const run = norm(sub(c[Math.min(c.length - 1, j + 1)], c[Math.max(0, j - 1)])), out = norm(sub(c[0], mid)), w = cross(run, out); return len(w) < 0.2 ? s.hips[1] : norm(w); };
    g.strip(c, (u) => 4.6 + 3.6 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62) - (u > 0.8 ? (u - 0.8) * 30 : 0), sideOf, i % 2 ? ROBE : [124, 78, 214]);
  });
  // the staff
  g.limb(staff.foot, staff.stone, 1.5, 1.8, WOOD);
  const d = norm(sub(staff.stone, staff.foot)); g.limb(sub(staff.stone, mul(d, 3)), add(staff.stone, mul(d, 3)), 3.4, 3.8, GEM); g.limb(add(staff.stone, mul(d, 3)), add(staff.stone, mul(d, 10)), 3.8, 0.8, GEM);
}
