// THE ASSASSIN'S BONES, BARE: a jointed figure of rods with a mask and two blades, to pose his blows on while his painter grows, and to measure and film
// them without cloth or light (docs/art/ATTACK_STANDARD.md, the body first). Any body, any pose, any of the eight sides; or all of it one flat black shape.
import { Px, rgba } from '../../engine/px';
import { add, dot, heading, len, lerp3, mul, norm, project, sub } from '../skeleton';
import type { Bones, Build, Skeleton, V3 } from '../skeleton';

export const SPIN = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 } as const;
export type Side = keyof typeof SPIN;
export type See = (p: V3) => readonly [number, number, number];
/** Where a point is seen from a side: across, down, how near. */
export const seer = (side: Side, ax: number, ay: number): See => {
  const d = SPIN[side];
  return (p) => { const q = project(p, d ? (`turn${d}` as `turn${number}`) : 'front'); return [q[0] + ax, q[1] + ay, q[2]]; };
};
type RGB = readonly [number, number, number];
const C = (h: string): RGB => rgba(h).slice(0, 3) as unknown as RGB;
export interface Look { flat?: string; /** a strip of the cloak: its points from the shoulder to its tip, how broad at each */ strips?: readonly { p: readonly V3[]; w: readonly number[] }[]; blade?: number; noBlades?: boolean }

export class Bare {
  readonly px: Px;
  readonly z: Float32Array;
  constructor(readonly w: number, readonly h: number, readonly see: See, readonly flat: RGB | null = null) { this.px = new Px(w, h); this.z = new Float32Array(w * h).fill(-1e9); }
  private put(x: number, y: number, z: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    if (z <= this.z[i]) return;
    this.z[i] = z;
    const k = this.flat ?? c;
    this.px.d[i * 4] = k[0]; this.px.d[i * 4 + 1] = k[1]; this.px.d[i * 4 + 2] = k[2]; this.px.d[i * 4 + 3] = 255;
  }
  rod(a: V3, b: V3, ra: number, rb: number, c: RGB, lift = 0): void {
    const A = this.see(a), B = this.see(b), dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy, R = Math.max(ra, rb) + 1;
    for (let y = Math.floor(Math.min(A[1], B[1]) - R); y <= Math.max(A[1], B[1]) + R; y++) for (let x = Math.floor(Math.min(A[0], B[0]) - R); x <= Math.max(A[0], B[0]) + R; x++) {
      const X = x + 0.5 - A[0], Y = y + 0.5 - A[1], t = L < 1e-6 ? 0 : Math.max(0, Math.min(1, (X * dx + Y * dy) / L)), r = ra + (rb - ra) * t, ox = X - dx * t, oy = Y - dy * t, d = Math.hypot(ox, oy);
      if (d > r) continue;
      const up = Math.sqrt(Math.max(0, r * r - d * d)), s = r > 0 ? (-0.6 * ox - 0.62 * oy + 0.5 * up) / r : 1, k = s > 0.5 ? 1.25 : s > 0 ? 1 : 0.68;
      this.put(x, y, A[2] + (B[2] - A[2]) * t + up + lift, [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]);
    }
  }
  /** A flat piece of corners (fan). */
  poly(p: readonly V3[], c: RGB, lift = 0): void {
    const s = p.map(this.see);
    for (let i = 1; i < s.length - 1; i++) {
      const [A, B, D] = [s[0], s[i], s[i + 1]], d = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]);
      if (Math.abs(d) < 1e-9) continue;
      for (let y = Math.floor(Math.min(A[1], B[1], D[1])); y <= Math.max(A[1], B[1], D[1]); y++) for (let x = Math.floor(Math.min(A[0], B[0], D[0])); x <= Math.max(A[0], B[0], D[0]); x++) {
        const X = x + 0.5 - A[0], Y = y + 0.5 - A[1], u = (X * (D[1] - A[1]) - (D[0] - A[0]) * Y) / d, v = ((B[0] - A[0]) * Y - X * (B[1] - A[1])) / d;
        if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
        this.put(x, y, A[2] + (B[2] - A[2]) * u + (D[2] - A[2]) * v + lift, c);
      }
    }
  }
}
export const BLADE = 27;
const INK = { r: C('#d8743c'), l: C('#4a8ad0'), body: C('#8a8696'), hood: C('#3c3a52'), mask: C('#f0e8d4'), eye: C('#141020'), cloak: C('#2c3350'), blade: C('#f4fbff'), hilt: C('#5a5468') };
/** The blade's outline: from the hand along `w`, its flat turned to `f`: broad below the guard, one straight edge, one that runs to the point. */
export function bladeOf(h: V3, w: V3, f: V3, long = BLADE): V3[] {
  const s = norm(sub(f, mul(w, dot(f, w))), Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]), at = (a: number, b: number): V3 => add(add(h, mul(w, a)), mul(s, b));
  return [at(4, -1.7), at(5, 1.9), at(long * 0.62, 2.0), at(long, 0.2), at(long * 0.8, -1.6)];
}
export function paintBare(b: Build, s: Skeleton, q: Bones, side: Side, W: number, H: number, ax: number, ay: number, o: Look = {}): Px {
  const g = new Bare(W, H, seer(side, ax, ay), o.flat ? C(o.flat) : null), B = b;
  const limb = (a: V3, m: V3, e: V3, r: readonly [number, number, number], c: RGB): void => { g.rod(a, m, r[0], r[1], c); g.rod(m, e, r[1], r[2], c); };
  limb(s.hipR, s.kneeR, s.ankleR, B.legR, INK.r); limb(s.hipL, s.kneeL, s.ankleL, B.legR, INK.l);
  g.rod(s.heelR, s.toeR, 2.2, 1.7, INK.r); g.rod(s.heelL, s.toeL, 2.2, 1.7, INK.l);
  g.rod(s.ankleR, s.toeR, 2.5, 1.7, INK.r); g.rod(s.ankleL, s.toeL, 2.5, 1.7, INK.l);
  limb(s.shoulderR, s.elbowR, s.handR, B.armR, INK.r); limb(s.shoulderL, s.elbowL, s.handL, B.armR, INK.l);
  g.rod(s.handR, s.handR, 3, 3, INK.r); g.rod(s.handL, s.handL, 3, 3, INK.l);
  g.rod(s.pelvis, s.waist, B.pelvisHalf * 0.8, B.waistHalf * 0.9, INK.body); g.rod(s.waist, s.neck, B.waistHalf * 0.9, B.ribHalf * 0.86, INK.body);
  g.rod(s.shoulderL, s.shoulderR, 3.4, 3.4, INK.body); g.rod(s.neck, s.skull, 2.6, 2.4, INK.body);
  const [ff, fl, fu] = s.face, R = B.headR;
  g.rod(add(s.head, mul(fu, 2)), add(s.head, mul(fu, -2.5)), R[2] * 0.98, R[2] * 0.7, INK.hood);
  g.rod(add(s.head, add(mul(fu, R[2] * 0.5), mul(ff, -3))), add(s.head, add(mul(fu, R[2] * 0.7), mul(ff, -R[0] * 1.25))), R[2] * 0.6, 1.2, INK.hood);
  if (!o.flat) {
    const at = (x: number, y: number, z: number): V3 => add(s.head, add(mul(ff, x), add(mul(fl, y), mul(fu, z))));
    g.poly([at(R[0] * 1.08, -4, 4), at(R[0] * 1.08, 4, 4), at(R[0] * 1.05, 3.4, -4), at(R[0], 0, -9), at(R[0] * 1.05, -3.4, -4)], INK.mask, 2);
    for (const y of [-2.4, 2.4]) g.rod(at(R[0] * 1.15, y - 0.9, 0.9 + Math.abs(y - 0.9) * 0.2), at(R[0] * 1.15, y + 0.9, 0.9 + Math.abs(y + 0.9) * 0.2), 0.7, 0.7, INK.eye, 4);
  }
  if (!o.noBlades) for (const [h, w] of [[s.handR, heading(q.wAz, q.wEl)], [s.handL, heading(q.pAz, q.pEl)]] as const) {
    g.rod(add(h, mul(w, -4.5)), add(h, mul(w, 4)), 1.4, 1.4, INK.hilt, 1);
    // (its flat turned to the eye as far as a thing of two edges can be: it is never a hair)
    const eye: V3 = norm(sub(eyeOf(side), [0, 0, 0])), f = norm([w[1] * eye[2] - w[2] * eye[1], w[2] * eye[0] - w[0] * eye[2], w[0] * eye[1] - w[1] * eye[0]]);
    g.poly(bladeOf(h, w, f, o.blade ?? BLADE), INK.blade, 1.5);
  }
  for (const t of o.strips ?? []) for (let i = 0; i < t.p.length - 1; i++) g.rod(t.p[i], t.p[i + 1], t.w[i], t.w[i + 1], INK.cloak, -1.5);
  return g.px;
}
/** The way to the eye from a side, in his own space. */
export function eyeOf(side: Side): V3 { const d = (-SPIN[side] * Math.PI) / 180, e: V3 = [0.612, -0.612, 0.5]; return norm([e[0] * Math.cos(d) - e[1] * Math.sin(d), e[0] * Math.sin(d) + e[1] * Math.cos(d), e[2]]); }
export { add, len, lerp3, mul, norm, sub };
