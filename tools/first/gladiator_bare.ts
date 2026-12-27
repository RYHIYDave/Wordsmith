// THE GLADIATOR'S BLOWS, LOOKED AT BARE: a jointed figure without paint (each limb its own flat colour), and the same as one flat black shape. For posing on the bones before the painter stands, and for the
// bare film the attack standard asks for. It takes whatever `posed` gives: a skeleton, a shield, blades.
import type { Build, Skeleton, V3 } from '../../src/art/skeleton';
import { add, cross, lerp3, mul, norm } from '../../src/art/skeleton';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
import type { Stage } from '../../src/art/skin';

export type RGB = readonly [number, number, number];
export interface Pic { w: number; h: number; d: Uint8ClampedArray }
export interface BarePose { s: Skeleton; shield: { c: V3; n: V3; up: V3; r: number } | null; blades: readonly { hilt: V3; way: V3; edge: V3; long: number }[] }
export const TURN: Record<string, number> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };

/** One picture of him, dot for dot. `black`: one flat shape. */
export function bare(p: BarePose, B: Build, side: string, o: { w: number; h: number; ax: number; ay: number; black?: RGB; crest?: V3 } ): Pic {
  const { w, h, ax, ay } = o, d = new Uint8ClampedArray(w * h * 4), z = new Float32Array(w * h).fill(-1e9);
  const st: Stage = turnedStage(stage('front', ax, ay, { w, h }), TURN[side]);
  const put = (x: number, y: number, n: number, c: RGB): void => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x;
    if (n < z[i]) return;
    z[i] = n;
    const k = o.black ?? c;
    d[i * 4] = k[0]; d[i * 4 + 1] = k[1]; d[i * 4 + 2] = k[2]; d[i * 4 + 3] = 255;
  };
  const limb = (a: V3, b: V3, ra: number, rb: number, c: RGB): void => {
    const [x0, y0] = st.at(a), [x1, y1] = st.at(b), n0 = st.near(a), n1 = st.near(b), L = (x1 - x0) ** 2 + (y1 - y0) ** 2;
    const m = Math.max(ra, rb) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
      const px = x + 0.5, py = y + 0.5, t = L < 1e-6 ? 0 : Math.max(0, Math.min(1, ((px - x0) * (x1 - x0) + (py - y0) * (y1 - y0)) / L)), r = ra + (rb - ra) * t;
      const dx = px - (x0 + (x1 - x0) * t), dy = py - (y0 + (y1 - y0) * t), q = dx * dx + dy * dy;
      if (q > r * r) continue;
      const up = Math.sqrt(r * r - q), lit = (-dx * 0.55 - dy * 0.75 + up * 0.35) / r, k = lit > 0.35 ? 1.25 : lit > -0.25 ? 1 : 0.62;
      put(x, y, n0 + (n1 - n0) * t + up, [c[0] * k, c[1] * k, c[2] * k]);
    }
  };
  const poly = (ps: readonly V3[], c: RGB, lift = 0): void => {
    const q = ps.map((v) => [...st.at(v), st.near(v) + lift] as [number, number, number]);
    for (let i = 1; i < q.length - 1; i++) {
      const [A, C, D] = [q[0], q[i], q[i + 1]], det = (C[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (C[1] - A[1]);
      if (Math.abs(det) < 1e-6) continue;
      for (let y = Math.floor(Math.min(A[1], C[1], D[1])); y <= Math.max(A[1], C[1], D[1]); y++) for (let x = Math.floor(Math.min(A[0], C[0], D[0])); x <= Math.max(A[0], C[0], D[0]); x++) {
        const px = x + 0.5, py = y + 0.5, u = ((px - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (py - A[1])) / det, v = ((C[0] - A[0]) * (py - A[1]) - (px - A[0]) * (C[1] - A[1])) / det;
        if (u < -0.001 || v < -0.001 || u + v > 1.001) continue;
        put(x, y, A[2] + (C[2] - A[2]) * u + (D[2] - A[2]) * v, c);
      }
    }
  };
  const s = p.s, L: RGB = [86, 128, 190], R: RGB = [214, 134, 72], T: RGB = [196, 160, 128];
  const leg = (a: V3, b: V3, c: V3, heel: V3, toe: V3, k: RGB): void => { limb(a, b, B.legR[0], B.legR[1], k); limb(b, c, B.legR[1], B.legR[2], [k[0] * 0.9, k[1] * 0.9, k[2] * 0.9]); limb(heel, toe, B.legR[2] * 0.9, B.legR[2] * 0.7, [k[0] * 0.7, k[1] * 0.7, k[2] * 0.7]); };
  leg(s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL, L);
  leg(s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR, R);
  limb(s.pelvis, s.waist, B.pelvisHalf * 0.95, B.waistHalf * 0.95, [120, 60, 50]);
  limb(s.waist, s.ribs, B.waistHalf, B.ribHalf, T);
  limb(s.ribs, s.neck, B.ribHalf, B.ribHalf * 0.8, T);
  for (const [a, k] of [[s.shoulderL, L], [s.shoulderR, R]] as const) limb(s.neck, a, B.ribHalf * 0.6, B.armR[0] * 1.35, [T[0] * 0.95, T[1] * 0.95, k[2] * 0.6 + 40]);
  const arm = (a: V3, b: V3, c: V3, k: RGB): void => { limb(a, b, B.armR[0] * 1.2, B.armR[1], k); limb(b, c, B.armR[1], B.armR[2], k); limb(c, c, B.armR[2] * 1.35, B.armR[2] * 1.35, [240, 200, 160]); };
  arm(s.shoulderL, s.elbowL, s.handL, L);
  arm(s.shoulderR, s.elbowR, s.handR, R);
  // the head, a helm's grille before it, the crest: a mane from the brow over the crown and down behind
  const [ff, , fu] = s.face, H = s.head, [hd, hw, hh] = B.headR;
  limb(s.neck, H, B.armR[0], hw, T);
  limb(add(H, mul(fu, -hh * 0.35)), add(H, mul(fu, hh * 0.35)), hw * 1.12, hw * 1.12, [208, 164, 72]);
  limb(add(H, mul(ff, hd * 0.7)), add(add(H, mul(ff, hd * 0.8)), mul(fu, -hh * 0.5)), hw * 0.6, hw * 0.5, [48, 32, 58]);
  const lag = o.crest ?? ([0, 0, 0] as V3), rim = (deg: number, r: number): V3 => { const a = (deg * Math.PI) / 180, v = add(add(H, mul(ff, Math.cos(a) * r)), mul(fu, Math.sin(a) * r)); return add(v, mul(lag, Math.max(0, (deg - 50) / 150))); };
  for (let a = 40; a < 205; a += 11) poly([rim(a, hh * 0.95), rim(a, hh * 1.95 + (a > 90 ? 1.5 : 0)), rim(a + 12, hh * 1.95 + (a > 90 ? 1.5 : 0)), rim(a + 12, hh * 0.95)], [212, 48, 44], 2.2);
  if (p.shield) {
    const { c, n, up, r } = p.shield, x = norm(cross(up, n)), ring = (k: number, off: number): V3[] => Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return add(add(add(c, mul(x, Math.cos(a) * r * k)), mul(up, Math.sin(a) * r * k)), mul(n, off)); });
    const face = n[0] * st.eye[0] + n[1] * st.eye[1] + n[2] * st.eye[2] > 0, back = ring(1, 0), front = ring(0.86, 1.6);
    for (let i = 0; i < 20; i++) poly([back[i], back[(i + 1) % 20], front[(i + 1) % 20], front[i]], [206, 160, 70]);
    poly(front, [206, 60, 48], 0.2);
    poly(ring(0.22, 2.6), [236, 196, 96], 0.6);
    poly(back, face ? [120, 80, 50] : [128, 88, 60]);
  }
  for (const b of p.blades) {
    const at = (k: number, e: number): V3 => add(add(b.hilt, mul(b.way, k)), mul(b.edge, e)), W = b.long * 0.12;
    poly([at(2.5, -W), at(b.long * 0.8, -W), at(b.long + 3, 0), at(b.long * 0.8, W), at(2.5, W)], [226, 238, 250]);
    poly([at(2.5, 0), at(b.long * 0.8, 0), at(b.long + 3, 0), at(b.long * 0.8, W), at(2.5, W)], [148, 176, 214], 0.2);
    limb(at(2, -W * 2), at(2, W * 2), 1.2, 1.2, [206, 160, 70]);
    limb(at(-4, 0), at(2, 0), 1.3, 1.3, [96, 60, 44]);
    limb(at(-5, 0), at(-5, 0), 1.8, 1.8, [206, 160, 70]);
  }
  return { w, h, d };
}
/** How a pose reads in numbers: where the weapon's point is, and how much of the shape lies outside the body's own column. */
export const far = (p: BarePose): V3 => { const b = p.blades[0]; return lerp3(b.hilt, add(b.hilt, mul(b.way, b.long + 3)), 1); };
