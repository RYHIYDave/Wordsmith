// WHAT HIS BLOWS LEAVE ON THE AIR, painted dot by dot from the way his blades and his shield really go (gladiator_moves.ts): a wide cyan trail along the whole path, big and bright, gone in a blink. It lies over
// the foe; where he himself is nearer to the eye it is not laid (`before`: how near he is, dot by dot, from his own painting), so that he is always seen. As long as the blade, no longer: what one sees is what hits.
//   A THRUST    a lance of light along the blade, thin where it began, broad behind the point; splinters off the point
//   A SWING     the sheet the blade sweeps, white at the edge that cuts, torn into bands at its tail
//   THE BASH    what the shield's whole face sweeps, and before the face the clap of it, torn wedges
// Crisp shapes in five tones, nothing see-through.
import { Px } from '../../engine/px';
import { hash } from '../kit';
import { GF_CANVAS, GF_SHIELD, GF_SIDES } from './gladiator_bones';
import type { GfPosed, GfSide } from './gladiator_bones';
import { camera, tones } from './gladiator_paint';
import type { Cam, RGB } from './gladiator_paint';
import { MOVES, poseAt } from './gladiator_moves';
import { add, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

/** A friend's light, the brightest first. */
const LIGHT = tones('#ffffff', '#d2fffa', '#7af0f0', '#2ad0e2', '#1494b4');

/** Which pictures of a move have something on the air, and what. `kind`: a thrust (from picture `hit` on), a swing (`t0` to `t1`; each picture shows the last `life` pictures of it), the bash. */
interface Kind { from: number; n: number; lance?: readonly (readonly [which: 0 | 1, long: number, broad: number])[]; swing?: readonly (readonly [which: 0 | 1, t0: number, t1: number, life: number])[]; bash?: boolean; disc?: readonly [number, number, number] }
export const AIR: Readonly<Record<string, Kind>> = {
  tap1: { from: 5, n: 3, lance: [[0, 52, 1]] }, tap2: { from: 7, n: 5, swing: [[0, 6.3, 10, 3]] }, tap3: { from: 5, n: 4, bash: true }, tap4: { from: 8, n: 4, lance: [[0, 92, 1.5]] },
  hold: { from: 5, n: 10, swing: [[0, 4.2, 12, 2.6]] }, big_go: { from: 2, n: 7, disc: [0.6, 7.2, 2.4] },
  two_tap1: { from: 5, n: 3, lance: [[0, 52, 1]] }, two_tap2: { from: 7, n: 5, swing: [[1, 6.3, 10, 3]] }, two_tap3: { from: 7, n: 5, swing: [[1, 6.3, 10, 3], [0, 6.3, 10, 3]] }, two_tap4: { from: 8, n: 4, lance: [[0, 92, 1.1], [1, 92, 1.1]] },
  two_hold: { from: 7, n: 33, swing: [[0, 6.3, 28, 3.2], [1, 6.3, 28, 3.2], [0, 33.1, 37.5, 2.6], [1, 33.1, 37.5, 2.6]] },
  two_cut_a: { from: 2, n: 5, swing: [[0, 1.9, 5.4, 2.8]] }, two_cut_b: { from: 2, n: 5, swing: [[1, 1.9, 5.4, 2.8]] }, two_cut_c: { from: 2, n: 5, swing: [[0, 1.9, 5.4, 2.8], [1, 1.9, 5.4, 2.8]] },
};
type Before = Float32Array | null;
interface Air { px: Px; cam: Cam; before: Before }
const dot2 = (o: Air, x: number, y: number, z: number, c: RGB): void => {
  const X = Math.round(x), Y = Math.round(y), W = o.px.w;
  if (X < 1 || Y < 1 || X >= W - 1 || Y >= o.px.h - 1) return;
  const i = Y * W + X;
  if (o.before && o.before[i] > z) return;
  o.px.d[i * 4] = c[0]; o.px.d[i * 4 + 1] = c[1]; o.px.d[i * 4 + 2] = c[2]; o.px.d[i * 4 + 3] = 255;
};
/** A torn splinter: widest a third of the way along, a point at both ends. */
function shard(o: Air, a: readonly [number, number], b: readonly [number, number], wide: number, z: number, c: RGB, lit?: RGB, spike = false): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 1) return;
  const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, m = Math.ceil(wide) + 1;
  for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
    const px = x - a[0], py = y - a[1], t = (px * ux + py * uy) / L, s = px * -uy + py * ux;
    if (t < 0 || t > 1) continue;
    const w = (wide / 2) * (spike ? (t < 0.9 ? t / 0.9 : (1 - t) * 10) : t < 0.62 ? Math.sqrt(t / 0.62) : (1 - t) / 0.38);
    if (Math.abs(s) > Math.max(0.5, w)) continue;
    dot2(o, x, y, z, lit && s * (uy > 0 ? 1 : -1) * (ux > 0 ? -1 : 1) > w * 0.1 ? lit : c);
  }
}

interface Sheet { /** the edge that leads outward, and the other */ out: V3; in: V3 }
/** THE SHEET A THING SWEEPS from `t0` to `t1` (pictures of the move). `u` runs from the thing back to where it began, `v` from the outer edge in; `ink(u, v, row)` says the tone, or -1 for torn away. */
function swept(o: Air, at: (t: number) => Sheet, t0: number, t1: number, ink: (u: number, v: number) => RGB | null, core = 0): void {
  const { px, cam } = o, W = px.w, H = px.h, N = Math.max(8, Math.ceil((t1 - t0) * 28)), U = new Float32Array(W * H).fill(-1), V = new Float32Array(W * H), Z = new Float32Array(W * H).fill(-1e9);
  const row = Array.from({ length: N + 1 }, (_, i) => { const s = at(t1 + ((t0 - t1) * i) / N); return { o: [...cam.at(s.out), cam.near(s.out)], n: [...cam.at(s.in), cam.near(s.in)], u: i / N }; });
  const tri = (a: number[], b: number[], c: number[]): void => {
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y <= Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); x <= Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))); x++) {
      const p = x - c[0], q = y - c[1], k = ((b[1] - c[1]) * p + (c[0] - b[0]) * q) / den, l = ((c[1] - a[1]) * p + (a[0] - c[0]) * q) / den, m = 1 - k - l;
      if (k < -0.02 || l < -0.02 || m < -0.02) continue;
      const i = y * W + x, u = k * a[3] + l * b[3] + m * c[3];
      // (where it crosses itself the younger lies over the older)
      if (U[i] >= 0 && U[i] <= u) continue;
      U[i] = u; V[i] = k * a[4] + l * b[4] + m * c[4]; Z[i] = k * a[2] + l * b[2] + m * c[2];
    }
  };
  for (let i = 0; i < N; i++) {
    const a = row[i], b = row[i + 1], A = [a.o[0], a.o[1], a.o[2], a.u, 0], B = [b.o[0], b.o[1], b.o[2], b.u, 0], C = [b.n[0], b.n[1], b.n[2], b.u, 1], D = [a.n[0], a.n[1], a.n[2], a.u, 1];
    tri(A, B, C); tri(A, C, D);
  }
  // (seen edge on a sheet is a line: it keeps a body, thick at the thing, thin where it began)
  if (core) for (let n = 0; n < N; n++) {
    const p = row[n], q = row[n + 1], L = Math.hypot(q.o[0] - p.o[0], q.o[1] - p.o[1]), m = Math.max(1, Math.ceil(L * 1.5));
    for (let j = 0; j < m; j++) {
      const k = j / m, u = p.u + (q.u - p.u) * k, r = core * Math.pow(1 - u, 0.7), cx = p.o[0] + (q.o[0] - p.o[0]) * k, cy = p.o[1] + (q.o[1] - p.o[1]) * k, cz = p.o[2] + (q.o[2] - p.o[2]) * k;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const i = y * W + x, d = Math.hypot(x - cx, y - cy); if (d <= r && x > 0 && y > 0 && x < W && y < H && (U[i] < 0 || V[i] < 0)) { const v = -0.001 - (d / Math.max(1, r)) * 0.3; if (U[i] < 0 || v > V[i]) { U[i] = u; V[i] = v; Z[i] = cz; } } }
    }
  }
  for (let i = 0; i < W * H; i++) if (U[i] >= 0) { const c = ink(U[i], Math.abs(V[i])); if (c) dot2(o, i % W, Math.floor(i / W), Z[i] + 1.5, c); }
}
/** The tone of a torn sheet: `band` rows along it, each with a tail of its own; `gone` 0 whole to 1 nothing left; `thin`: how little of its breadth is left at the tail. */
const torn = (T: readonly RGB[], bands: number, gone: number, seed: number, thin: number) => (u: number, v: number): RGB | null => {
  const b = Math.min(bands - 1, Math.floor(v * bands)), tail = 0.62 + 0.38 * hash(b, seed, 3), edge = 1 - (1 - thin) * Math.pow(u, 0.8);
  if (v > edge || u > tail * (1 - gone * 0.75)) return null;
  // (older: long tears open in it, from the inside out)
  const tear = hash(b, seed, 11), hole = gone * 1.15 - (1 - v) * 0.35;
  if (tear < hole && u > 0.06 + 0.3 * hash(b, seed, 17) * (1 - gone)) return null;
  const k = (v / Math.max(0.2, edge)) * 2.5 + u * 2.3 + gone * 1.1 + (hash(b, seed, 23) - 0.5) * 0.9;
  return T[Math.max(0, Math.min(T.length - 1, Math.floor(k)))];
};

/** The sheet of one blade between two moments. */
const bladeSheet = (mv: string, which: 0 | 1) => (t: number): Sheet => { const p = poseAt(MOVES[mv], t), w = p.swords[Math.min(which, p.swords.length - 1)]; return { out: add(w.tip, mul(w.way, 1)), in: lerp3(w.tip, w.guard, 0.9) }; };
/** A lance of light along a blade that was driven in. `k`: 0 as it lands, to 1 gone. */
function lance(o: Air, mv: string, which: 0 | 1, long: number, broad: number, n: number, all: number): void {
  const p = poseAt(MOVES[mv], MOVES[mv].hit as number), w = p.swords[which], cam = o.cam, k = n / all, seed = 5 + which * 7;
  const A = cam.at(add(w.tip, mul(w.way, 1))), B = cam.at(add(w.tip, mul(w.way, -long))), L = Math.hypot(A[0] - B[0], A[1] - B[1]) || 1, u: [number, number] = [(A[0] - B[0]) / L, (A[1] - B[1]) / L], s: [number, number] = [-u[1], u[0]], z = cam.near(w.guard) + 1;
  // (each streak its own length and its own place across; the longest in the middle)
  for (let i = 0; i < 9; i++) {
    const off = (i - 4) * 2.1 * broad * (1 + 0.5 * k), far = 1 - Math.abs(i - 4) / 5.2, from = 0.04 + 0.5 * hash(i, seed, 2) * (1 - far) + 0.5 * k, to = 0.74 + 0.26 * far - 0.16 * hash(i, seed, 8) * (1 - far) - 0.1 * k;
    if (to - from < 0.1 || (n >= 2 && hash(i, seed, 13) < 0.25 * n)) continue;
    const at = (q: number): [number, number] => [B[0] + u[0] * L * q + s[0] * off, B[1] + u[1] * L * q + s[1] * off];
    shard(o, at(from), at(to), (2.4 + 4.4 * far) * broad * (1 - 0.6 * k), z, LIGHT[Math.min(4, Math.floor(Math.abs(i - 4) * 0.75 + n * 0.9 + 0.6))], Math.abs(i - 4) < 2 && n < 2 ? LIGHT[0] : undefined);
  }
  // (splinters off the point, thrown on and open)
  [[-0.74, 11], [-0.3, 19], [0.14, 25], [0.58, 14]].forEach(([a, far], i) => {
    const dx = u[0] * Math.cos(a) - u[1] * Math.sin(a), dy = u[0] * Math.sin(a) + u[1] * Math.cos(a), r0 = 1 + n * 7, r1 = r0 + far * broad * (1 - 0.3 * n);
    if (n < 3) shard(o, [A[0] + dx * r1, A[1] + dy * r1], [A[0] + dx * r0, A[1] + dy * r0], [5.5, 3, 1.8][n], z + 40, LIGHT[Math.min(4, n + (i % 2))], undefined, true);
  });
}
/** What there is on the air in picture `f` of a move, seen from `side`. */
export function airOf(mv: string, f: number, side: GfSide, before: Before = null): Px {
  const C = GF_CANVAS, cam = camera(GF_SIDES[side], C.ax, C.ay, C.w, C.h), o: Air = { px: new Px(C.w, C.h), cam, before }, K = AIR[mv];
  if (!K || f < K.from || f >= K.from + K.n) return o.px;
  const n = f - K.from;
  for (const [which, long, broad] of K.lance ?? []) lance(o, mv, which, long, broad, n, K.n);
  for (const [which, t0, t1, life] of K.swing ?? []) {
    // (the last `life` pictures of the way; after the end of it the tail comes in and it tears)
    const end = Math.min(f, t1), a = Math.max(t0, f - life), gone = Math.max(0, (f - t1) / 2.2);
    if (f < t0 || end - a < 0.05 || gone >= 1) continue;
    swept(o, bladeSheet(mv, which), a, end, torn(LIGHT, 9, gone, 77 + which * 5, 0.3), 2.6 * (1 - gone));
  }
  if (K.disc) {
    const [t0, t1, life] = K.disc, end = Math.min(f, t1), a = Math.max(t0, f - life), gone = Math.max(0, (f - t1) / 2.2);
    if (end - a > 0.05 && gone < 1) swept(o, (t) => { const p = poseAt(MOVES[mv], t), h = p.shield, c = h ? h.c : p.s.handL, out = h ? h.up : norm(sub(p.s.handL, p.s.elbowL)); return { out: add(c, mul(out, GF_SHIELD.r)), in: add(c, mul(out, -GF_SHIELD.r * 0.9)) }; }, a, end, torn(LIGHT, 9, gone, 31, 0.25), 2.2 * (1 - gone));
  }
  if (K.bash) {
    const hit = MOVES[mv].hit as number, up: V3 = [0, 0, 1], gone = n / K.n, wall = (t: number): Sheet => { const h = poseAt(MOVES[mv], t).shield as NonNullable<GfPosed['shield']>, v = norm(sub(up, mul(h.n, h.n[2]))), c = add(h.c, mul(h.n, 2)); return { out: add(c, mul(v, h.r * 0.98)), in: add(c, mul(v, -h.r * 0.98)) }; };
    // (as tall as the shield at its front; behind it torn into long tongues, each with an end of its own; the light is at the front)
    swept(o, wall, 4.05 + 0.3 * n, Math.min(7, f), (u, v) => {
      const b = Math.min(10, Math.floor(v * 11)), mid = 1 - Math.abs(v - 0.5) * 2, tail = (0.5 + 0.3 * mid + 0.2 * (hash(b, 41, 3) - 0.5)) * (1 - 0.75 * gone);
      if (u > tail || (u > 0.1 && hash(b, 41, 9) < gone * 0.9 - 0.12)) return null;
      return LIGHT[Math.min(4, Math.floor((u / tail) * 3.4 + gone * 1.4 + (hash(b, 41, 21) - 0.5) * 0.7 + 0.7)) * (u < 0.045 && n < 2 ? 0 : 1)];
    });
    if (n < 3) {
      // (THE CLAP: the air struck flat before the face bursts out past its rim, the way he struck: broad torn wedges, no two alike, behind the shield at first, then on ahead)
      const h = poseAt(MOVES[mv], hit).shield as NonNullable<GfPosed['shield']>, A = cam.at(h.c), B = cam.at(add(h.c, mul(h.n, 30))), way = Math.atan2(B[1] - A[1], B[0] - A[0]), z = cam.near(h.c) - 2;
      [[-1.2, 20, 11], [-0.62, 34, 13], [-0.12, 24, 10], [0.36, 38, 14], [1.02, 24, 11]].forEach(([g, long, wide], i) => {
        const x = Math.cos(way + g), y = Math.sin(way + g), r0 = GF_SHIELD.r * 0.55 + n * 14, r1 = r0 + long * (1 - 0.18 * n);
        shard(o, [A[0] + x * r1, A[1] + y * r1 * 0.86], [A[0] + x * r0, A[1] + y * r0 * 0.86], [wide, 4, 2][n], z + n * 20, LIGHT[Math.min(4, n + 1 + (i % 2))], LIGHT[n], true);
      });
    }
  }
  return o.px;
}
