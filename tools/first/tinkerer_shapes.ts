// THE TINKERER'S BLOWS AS BARE SHAPES while they are being posed: a jointed figure of round pieces, flat black (`shape`) or in plain colours (`bare`).
// It knows nothing of how she is painted (art/first/tinkerer.ts does); it shows whether the BODY alone says the blow.
import type { Build, Skeleton, V3 } from '../../src/art/skeleton';
import { add, cross, mul, norm, sub, trunkOf } from '../../src/art/skeleton';
import { writeFileSync } from 'node:fs';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const R2 = Math.SQRT1_2, SQ = 2 / Math.sqrt(3);
/** The game's eye: `spin` degrees she is turned to her left. */
export function eyeOf(spin: number): { at: (p: V3) => [number, number, number] } {
  const a = (spin * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return { at: ([x, y, z]) => {
    const X = x * c - y * s, Y = x * s + y * c, r = (X + Y) * R2, t = (X - Y) * R2;
    return [SQ * r, -SQ * (z * Math.sqrt(0.75) - t * 0.5), t * Math.sqrt(0.75) + z * 0.5];
  } };
}
export type RGB = [number, number, number];
export interface Piece { ps: V3[]; rs: number[]; col: RGB }
export interface Shape { w: number; h: number; ax: number; ay: number; d: Uint8Array; z: Float32Array }
export const blank = (w = 260, h = 210, ax = 130, ay = 160): Shape => ({ w, h, ax, ay, d: new Uint8Array(w * h * 4), z: new Float32Array(w * h).fill(-1e9) });
/** Round pieces, laid by how near they are. */
export function lay(o: Shape, eye: ReturnType<typeof eyeOf>, pieces: Piece[], black: RGB | null, dx = 0, dy = 0): void {
  for (const { ps, rs, col } of pieces) for (let i = 0; i < Math.max(1, ps.length - 1); i++) {
    const a = eye.at(ps[i]), b = eye.at(ps[Math.min(ps.length - 1, i + 1)]), ra = rs[Math.min(i, rs.length - 1)], rb = rs[Math.min(i + 1, rs.length - 1)];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.6));
    for (let k = 0; k <= n; k++) {
      const u = k / n, x = a[0] + (b[0] - a[0]) * u + o.ax + dx, y = a[1] + (b[1] - a[1]) * u + o.ay + dy, z = a[2] + (b[2] - a[2]) * u, r = ra + (rb - ra) * u;
      for (let yy = Math.ceil(y - r); yy <= y + r; yy++) for (let xx = Math.ceil(x - r); xx <= x + r; xx++) {
        if (xx < 0 || yy < 0 || xx >= o.w || yy >= o.h) continue;
        const ex = xx - x, ey = yy - y, e = r * r - ex * ex - ey * ey;
        if (e < 0) continue;
        const nz = Math.sqrt(e), q = yy * o.w + xx;
        if (z + nz <= o.z[q]) continue;
        o.z[q] = z + nz;
        const li = black ? 1 : [0.5, 0.75, 1, 1.25][Math.max(0, Math.min(3, Math.floor(((-0.56 * ex - 0.58 * ey + 0.62 * nz) / r + 0.45) * 2.6)))], c = black ?? col;
        o.d[q * 4] = Math.min(255, c[0] * li); o.d[q * 4 + 1] = Math.min(255, c[1] * li); o.d[q * 4 + 2] = Math.min(255, c[2] * li); o.d[q * 4 + 3] = 255;
      }
    }
  }
}
const SKIN: RGB = [232, 170, 130], BLUE: RGB = [70, 104, 176], GLOVE: RGB = [120, 74, 44], BOOT: RGB = [96, 56, 40], HAIR: RGB = [226, 84, 40], IRON: RGB = [176, 184, 206], BRASS: RGB = [214, 160, 60], PACK: RGB = [124, 84, 58];
export interface Held { grip: V3; way: V3; long: number; butt: number; flat?: V3 }
/** Her body in round pieces: her bones, her mane (a few ropes), her wrench, the machine on her back. */
export function herPieces(b: Build, s: Skeleton, w: Held, mane: V3[][], pack = { up: 0, back: 0 }): Piece[] {
  const out: Piece[] = [], P = (ps: V3[], rs: number[], col: RGB): void => void out.push({ ps, rs, col });
  const [ribs, belly, pel] = trunkOf(b, s), H = b.tall / 72;
  P([add(ribs.c, mul(s.chest[2], 4 * H)), belly.c, pel.c], [8.6 * H, 6 * H, 7.2 * H], BLUE);
  P([s.shoulderL, s.shoulderR], [4 * H, 4 * H], BLUE);
  P([s.neck, s.head], [2.4 * H, 2.4 * H], SKIN);
  P([add(s.head, mul(s.face[2], 1)), add(s.head, mul(s.face[2], -1.6))], [5.6 * H, 4.8 * H], SKIN);
  P([add(s.head, add(mul(s.face[0], 5 * H), mul(s.face[2], 3 * H)))], [2.2 * H], BRASS);
  for (const k of ['L', 'R'] as const) {
    const o = k === 'L' ? 1 : 0;
    P([o ? s.shoulderL : s.shoulderR, o ? s.elbowL : s.elbowR], [3.6 * H, 2.8 * H], BLUE);
    P([o ? s.elbowL : s.elbowR, o ? s.handL : s.handR], [2.8 * H, 3.2 * H], GLOVE);
    P([o ? s.handL : s.handR], [3.8 * H], GLOVE);
    P([o ? s.hipL : s.hipR, o ? s.kneeL : s.kneeR, o ? s.ankleL : s.ankleR], [5.2 * H, 4 * H, 3.6 * H], BLUE);
    P([o ? s.heelL : s.heelR, o ? s.toeL : s.toeR], [2.6 * H, 3 * H], BOOT);
  }
  // the mane
  for (const r of mane) P(r, r.map((_, i) => (4.6 - (i / (r.length - 1)) * 3.6) * H), HAIR);
  // the pack: a fat drum of a machine, its mouth on top, two pipes, the wheel at her right side
  const [f, l, u] = s.chest, c = add(ribs.c, add(mul(f, (-13 - pack.back) * H), mul(u, (3 + pack.up) * H)));
  P([add(c, mul(u, -6 * H)), add(c, mul(u, 6 * H))], [7.6 * H, 7.6 * H], PACK);
  P([add(c, mul(u, 12 * H)), add(c, mul(u, 17 * H))], [4 * H, 4.8 * H], BRASS);
  P([add(c, mul(l, -9 * H))], [5.6 * H], IRON);
  P([add(c, add(mul(l, 6 * H), mul(u, 6 * H))), add(c, add(mul(l, 8 * H), mul(u, 19 * H)))], [1.8 * H, 1.8 * H], BRASS);
  // the wrench: a shaft that thickens, a heavy head, two jaws with a gap
  const head = add(w.grip, mul(w.way, w.long)), butt = add(w.grip, mul(w.way, -w.butt)), side = norm(w.flat ?? cross(w.way, [0.2, 0.3, 1])), J = (a: number, q: number): V3 => add(head, add(mul(w.way, a), mul(side, q)));
  P([butt, add(w.grip, mul(w.way, w.long - 5))], [2.0 * H, 2.4 * H], IRON);
  P([butt], [2.9 * H], IRON);
  P([J(-4, 0), J(0, 0)], [4.4 * H, 6.2 * H], IRON);
  P([J(2, -5.4 * H), J(9 * H, -6.2 * H)], [3.2 * H, 2.4 * H], IRON);
  P([J(2, 5.4 * H), J(7 * H, 6.4 * H)], [3.2 * H, 2.2 * H], IRON);
  return out;
}
/** The folded turret: a fat brass ball with its legs tucked. */
export function turretPieces(c: V3, a: number, k = 1): Piece[] {
  const q = (d: number, r: number): V3 => add(c, [Math.cos(((a + d) * Math.PI) / 180) * r * k, 0, Math.sin(((a + d) * Math.PI) / 180) * r * k]);
  return [{ ps: [c], rs: [6 * k], col: BRASS }, { ps: [q(0, 4), q(0, 11)], rs: [3 * k, 2.6 * k], col: IRON }, ...[110, 180, 250].map((d) => ({ ps: [q(d, 5), q(d + 14, 10)], rs: [1.9 * k, 1.5 * k], col: BRASS }))];
}
/** Pictures in rows on one page, each `k` times enlarged. */
export function page(file: string, rows: Shape[][], k: number, bg: RGB, cut?: [number, number, number, number]): void {
  const s0 = rows[0][0], [x0, y0, x1, y1] = cut ? [s0.ax + cut[0], s0.ay + cut[1], s0.ax + cut[2], s0.ay + cut[3]] : [0, 0, s0.w, s0.h], w = x1 - x0, h = y1 - y0;
  const W = Math.max(...rows.map((r) => r.length)) * w * k, H = rows.length * h * k, o = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { o[i * 4] = bg[0]; o[i * 4 + 1] = bg[1]; o[i * 4 + 2] = bg[2]; o[i * 4 + 3] = 255; }
  rows.forEach((r, j) => r.forEach((p, c) => { for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const xx = x0 + Math.floor(x / k), yy = y0 + Math.floor(y / k), q = (yy * p.w + xx) * 4;
    if (xx < 0 || yy < 0 || xx >= p.w || yy >= p.h || !p.d[q + 3]) continue;
    const e = ((j * h * k + y) * W + c * w * k + x) * 4; o[e] = p.d[q]; o[e + 1] = p.d[q + 1]; o[e + 2] = p.d[q + 2];
  } }));
  writeFileSync(file, encodePng(W, H, o));
  console.log(file, W, H);
}
void sub;
