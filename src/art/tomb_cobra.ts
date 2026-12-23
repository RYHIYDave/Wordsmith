// THE COBRAS OF THE TOMBS (small): the canyon's sand snake (art/canyon_snake.ts), grown. The same wedge of a head, the same bands of wine
// on old gold, its horns gone and a hood come: a spread as broad as a man's chest with an eye in it, made of its own scales, dark and
// gold. It lies wound on a jar or a step, still; then stands up out of its coils as high as his breast, its head at one place while the
// neck under it sways. It goes out in one straight line.
import { ENEMY_RIM, FLAME } from './mkit';
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { D, Fig, TAU, clamp01, dot3, hash, len3, lerp, mod, shadeOf } from './desert_kit';
import type { Canvas } from './desert_kit';
import { GILT, LAPIS, along } from './tomb_kit';

export const CO_CANVAS: Canvas = { w: 320, h: 250, ax: 160, ay: 165 };
const HIDE: Ramp = ['#2a1230', '#74423e', '#ba844a', '#ecc06c', '#fff2b8'];
const BAND: Ramp = ['#170a1e', '#34142e', '#5e2438', '#8c3c40', '#c06a50'];
const PALE: Ramp = ['#5e4252', '#a4806e', '#e0c492', '#faeac0', '#fffbe4'];
const FANG: Ramp = ['#7a6458', '#b09c7e', '#e6d8b4', '#fff6de', '#ffffff'];
const MAW: Ramp = ['#2c0618', '#5a0e2a', '#92203e', '#c8485a', '#ea8a84'];
const CLAY: Ramp = ['#2c1626', '#6a3834', '#a8643e', '#d8965a', '#f4c88c'];

export interface CoPose {
  /** Its body from its tail to the back of its head (f, l, u). */
  spine: readonly V3[];
  thick: number;
  look: number;
  turn: number;
  gape: number;
  /** Its hood, 0 folded to 1; which way the hood's breast faces (by itself: square to its neck, toward where it looks). */
  hood: number;
  tongue: number;
  jar: boolean;
  dead: number;
}
const coil = (r: number, turns: number, u0: number, rise: number, from: number, n: number, inward = 0.35): V3[] =>
  Array.from({ length: n }, (_, i) => { const k = i / (n - 1); const a = from + k * turns * TAU; const q = r * (1 - inward * k); return [Math.cos(a) * q, Math.sin(a) * q, u0 + rise * k] as V3; });
/** STOOD UP out of its coils, its neck a drawn bow, its head level and still. */
export const CO_REAR: CoPose = {
  spine: [[-34, 14, 2], [-25, 21, 3], [-12, 22, 4.4], ...coil(17, 1.55, 4.8, 5, 1.7, 13, 0.4), [3, -6, 13], [6, 0, 21], [4, 1, 30], [-2, 0.6, 39], [-7, 0, 47], [-5, 0, 53]],
  thick: 0.95, look: -10, turn: 0, gape: 0, hood: 1, tongue: 1, jar: false, dead: 0,
};
/** THE STRIKE: all of its neck gone out in one line at his chest, its mouth thrown open past level. */
export const CO_OUT: CoPose = {
  spine: [[-46, 10, 2], [-38, 17, 3], [-26, 18, 4.2], ...coil(14, 1, 4.8, 3, 2.4, 9, 0.2), [2, -6, 11], [18, -1, 18], [38, 0, 25], [58, 0, 31], [76, 0, 36], [92, 0, 40]],
  thick: 0.96, look: 10, turn: 0, gape: 1.15, hood: 0.9, tongue: 0, jar: false, dead: 0,
};
/** ON ITS JAR, still: wound about its shoulders, its head laid on its own back, its hood half folded. */
export const CO_JAR: CoPose = {
  spine: [[-9, 16, 14], [-2, 18, 20], [4, 17, 27], ...coil(14.5, 1.25, 33.5, 5, 1.2, 12, 0.35), [4, 2, 46], [2, 1, 52], [-3, 0, 59], [-6, 0, 65], [-4, 0, 70]],
  thick: 0.85, look: -14, turn: 0, gape: 0, hood: 0.8, tongue: 0, jar: true, dead: 0,
};

export function cobra(yaw: number, pose: Partial<CoPose> = {}, C: Canvas = CO_CANVAS): Drawn {
  const Q = { ...CO_REAR, ...pose };
  const g = new Fig(yaw);
  const S = Q.spine;
  const N = 92;
  const pts: V3[] = [];
  const far: number[] = [0];
  for (let i = 0; i <= N; i++) { pts.push(along(S, i / N)); if (i) far.push(far[i - 1] + len3(sub(pts[i], pts[i - 1]))); }
  const long = far[N];
  const e = pts[N];
  const cl = Math.cos(Q.look * D);
  const F: V3 = [cl * Math.cos(Q.turn * D), cl * Math.sin(Q.turn * D), Math.sin(Q.look * D)];
  const A = norm(cross([0, 0, 1], F), [0, 1, 0]);
  const U = cross(F, A);
  const wayAt = (i: number): V3 => norm(sub(pts[Math.min(N, i + 1)], pts[Math.max(0, i - 1)]), [0, 0, 1]);
  const back = (s: number): { p: V3; w: V3; i: number } => { let i = N; while (i > 0 && long - far[i] < s) i--; return { p: pts[i], w: wayAt(i), i }; };
  // THE HOOD's own lengths: down it from the nape, across it, through it
  const nape = back(0);
  const low = back(24);
  const hw = norm(sub(nape.p, low.p), [0, 0, 1]);
  const breast = norm(sub(add(F, [0, 0, -0.001]), mul(hw, dot3(F, hw))), norm(sub([0, 0, -1], mul(hw, -hw[2])), [1, 0, 0]));
  // (going out level, its breast is the floor's side of it)
  const hn = norm(add(mul(breast, 1), mul([0, 0, -1], Math.max(0, hw[0]) * 2)));
  const hb = norm(sub(hn, mul(hw, dot3(hn, hw))));
  const ha = cross(hw, hb);
  const scaled = (h: { tone: number }, r: Ramp, a: number, b: number): string => {
    // (scales: a darker edge between them, laid like tiles)
    const row = Math.floor(a / 1.9);
    const k = mod(b + (row % 2) * 1.05, 2.1);
    return mod(a, 1.9) < 0.5 || k < 0.42 ? shadeOf(r, h.tone - 1) : shadeOf(r, h.tone);
  };
  const hide = g.sc.mat({
    ramp: HIDE, crease: 0.3,
    paint: (h) => {
      const tag = h.prim.tag ?? '';
      const q = g.own(h);
      if (tag === 'head') {
        const v = sub(q, e);
        const [f, l, u] = [dot3(v, F), dot3(v, A), dot3(v, U)];
        if (u < -0.8) return shadeOf(PALE, h.tone);
        if (Math.abs(Math.abs(l) - 1.4 - (13 - f) * 0.16) < 0.9 && f < 12) return shadeOf(BAND, h.tone);
        return hash(Math.floor(f), Math.floor(l), 4) < 0.14 ? shadeOf(HIDE, h.tone - 1) : null;
      }
      const hv = sub(q, nape.p);
      const down = -dot3(hv, hw);
      if (tag === 'hood' || (Q.hood > 0.3 && tag === 'body' && down > -1 && down < 26 && len3(sub(hv, mul(hw, -down))) < 9)) {
        const v = hv;
        const a = down;
        const l = dot3(v, ha);
        const front = dot3(v, hb) > 0.3;
        // THE EYE IN IT, in its own scales: a lid of wine, gold round a dark slit, its corner drawn out to the hood's edge
        const x = l / 12.5;
        const y = (a - 14) / 7.4;
        const lid = 1 - Math.abs(x) ** 1.7 - Math.abs(y + 0.14 * Math.cos(x * 2.4)) ** 1.25;
        if (lid > 0) {
          // (three plain shapes, or it is lost at the phone's size)
          const iris = Math.hypot(x * 1.5, y * 0.95);
          if (iris > 0.62) return BAND[1];
          if (Math.abs(x) < 0.09 && iris < 0.5) return BAND[0];
          return iris > 0.46 || mod(a, 1.9) < 0.4 ? shadeOf(GILT, h.tone) : shadeOf(GILT, h.tone + 0.9);
        }
        if (a > 22 && Math.abs(l) < 3.4 && front) return mod(a, 2.6) < 0.8 ? shadeOf(PALE, h.tone - 1.3) : shadeOf(PALE, h.tone);
        if (Math.abs(l) > 12.6) return scaled(h, BAND, a, l);
        return scaled({ tone: h.tone + 0.4 }, HIDE, a, l);
      }
      let best = 1e9;
      let s = 0;
      let j = 0;
      for (let i = 0; i < N; i++) {
        const ab = sub(pts[i + 1], pts[i]);
        const k = clamp01(dot3(sub(q, pts[i]), ab) / (dot3(ab, ab) || 1));
        const d = len3(sub(q, add(pts[i], mul(ab, k))));
        if (d < best) { best = d; s = long - (far[i] + k * (far[i + 1] - far[i])); j = i; }
      }
      const w = wayAt(j);
      // (its belly: down, where it lies; in front, where it stands)
      const bel = norm(add(mul(norm(sub([0, 0, -1], mul(w, -w[2])), [0, 0, 0]), 1 - Math.abs(w[2])), mul(norm(sub(hb, mul(w, dot3(hb, w)))), Math.max(0, w[2]))), [0, 0, -1]);
      const under = dot3(sub(q, pts[j]), bel);
      if (under > 2.3) return mod(s, 2.6) < 0.8 ? shadeOf(PALE, h.tone - 1.2) : shadeOf(PALE, h.tone);
      const k = mod(s, 15);
      const b = 5.6 + Math.sin(under * 1.3) * 1.2;
      if (k < b) return shadeOf(BAND, h.tone + (k < 0.9 || k > b - 0.9 ? -1 : 0));
      return hash(Math.floor(s / 1.7), Math.floor(under * 1.1), 5) < 0.18 ? shadeOf(HIDE, h.tone - 1) : null;
    },
  });
  const pale = g.sc.mat({ ramp: PALE });
  const maw = g.sc.mat({ ramp: MAW });
  const fang = g.sc.mat({ ramp: FANG, crease: 0 });
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => (Q.dead > 0.5 ? BAND[0] : shadeOf(FLAME, h.tone >= 2 ? 4 : 3)) });
  // ITS BODY, thin at the tail, thickest in its coils
  for (let i = 0; i < N; i++) {
    const r = (n: number): number => { const t = far[n] / long; return 5.7 * Q.thick * Math.min(1, 0.16 + t * 3.4) * (t > 0.8 ? lerp(1, 0.74, (t - 0.8) / 0.2) : 1); };
    // (each turn of its coils a piece of its own, or they would run together)
    g.cone(hide, 'c' + Math.floor(i / 12), pts[i], pts[i + 1], r(i), r(i + 1), 1.1, 'body');
  }
  // ITS HOOD
  if (Q.hood > 0.05) {
    const O = (a: number, l: number, b: number): V3 => add(nape.p, add(add(mul(hw, -a), mul(ha, l)), mul(hb, b)));
    const w = Q.hood;
    g.ellOn(hide, 'hood', O(14, 0, -0.6), mul(hw, 15.4), mul(ha, 6 + 9.4 * w), mul(hb, 2.2), 1.6, 'hood');
    for (const s of [1, -1]) {
      // (its wings curl forward a little)
      g.ellOn(hide, 'hood', O(12.5, s * (4 + 6.6 * w), 0.9), mul(norm(add(hw, mul(ha, s * 0.12))), 12), mul(norm(add(ha, mul(hb, s * 0.42))), 6 * w + 1.5), mul(norm(add(hb, mul(ha, -s * 0.42))), 1.7), 2.6, 'hood');
    }
  }
  // ITS HEAD: the canyon snake's wedge, without its horns
  const P = (f: number, l: number, u: number): V3 => add(add(add(e, mul(F, f)), mul(A, l)), mul(U, u));
  const up = Q.gape * 32 * D;
  const HF = add(mul(F, Math.cos(up)), mul(U, Math.sin(up)));
  const HU = add(mul(U, Math.cos(up)), mul(F, -Math.sin(up)));
  const H = (f: number, l: number, u: number): V3 => add(add(add(P(1, 0, 1), mul(HF, f)), mul(A, l)), mul(HU, u));
  g.ellOn(hide, 'head', H(3, 0, 1), mul(HF, 6.8), mul(A, 6.8), mul(HU, 3.9), 1.4, 'head');
  g.ellOn(hide, 'head', H(10, 0, 0.6), mul(HF, 5.6), mul(A, 4.4), mul(HU, 3), 1.8, 'head');
  for (const s of [1, -1]) {
    g.ellOn(hide, 'brow' + s, H(6.2, s * 4.3, 3), mul(HF, 3.4), mul(A, 1.5), mul(HU, 1), 0.6, 'head');
    g.ellOn(eye, 'eye' + s, H(7.4, s * 4.7, 1.7), mul(HF, 1.9), mul(A, 1.1), mul(HU, 1.3), 0.1);
  }
  const dn = Q.gape * 54 * D;
  const JF = add(mul(F, Math.cos(dn)), mul(U, -Math.sin(dn)));
  const JU = add(mul(U, Math.cos(dn)), mul(F, Math.sin(dn)));
  const Jw = (f: number, l: number, u: number): V3 => add(add(add(P(0.5, 0, -0.8), mul(JF, f)), mul(A, l)), mul(JU, u));
  g.ellOn(pale, 'jaw', Jw(5, 0, -1), mul(JF, 7.8), mul(A, 4.7), mul(JU, 1.6), 0.8);
  if (Q.gape > 0.12) {
    g.ellOn(maw, 'maw', Jw(5, 0, 0.5), mul(JF, 6.8), mul(A, 3.7), mul(JU, 0.9), 0.2);
    g.ellOn(maw, 'maw', H(6, 0, -1.8), mul(HF, 7.2), mul(A, 3.7), mul(HU, 0.9), 0.2);
    for (const s of [1, -1]) {
      g.rod(fang, 'fang' + s, [H(12, s * 2.4, -1), H(11.4, s * 2.5, -1 - Q.gape * 5), H(9.6, s * 2.5, -1 - Q.gape * 9.4)], [1.25, 1, 0.2], 0.1);
      g.cone(fang, 'fang' + s, Jw(10.4, s * 2.2, 0), Jw(10.2, s * 2.2, 3), 0.7, 0.15, 0.05);
    }
  }
  if (Q.tongue > 0) {
    const t1 = P(14 + Q.tongue * 6, 0, -2);
    g.cone(maw, 'tongue', P(13.5, 0, -1), t1, 0.6, 0.5, 0.1);
    for (const s of [1, -1]) g.cone(maw, 'tongue', t1, P(14 + Q.tongue * 10, s * 2.2, -0.8), 0.5, 0.25, 0.1);
  }
  // THE JAR it keeps: old red clay, a painted band of eyes and strokes
  if (Q.jar) {
    const clay = g.sc.mat({
      ramp: CLAY, crease: 0.2,
      paint: (h) => {
        const q = g.own(h);
        const a = Math.atan2(q[1], q[0]) / TAU;
        if (q[2] > 21 && q[2] < 23.4) return shadeOf(LAPIS, h.tone);
        if (q[2] > 8 && q[2] < 9.6) return shadeOf(PALE, h.tone);
        if (q[2] > 11 && q[2] < 19 && Math.abs(mod(a * 9, 1) - 0.5) < 0.44 - Math.abs(q[2] - 15) * 0.11) return shadeOf(PALE, h.tone);
        return hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 2) < 0.06 ? shadeOf(CLAY, h.tone - 1) : null;
      },
    });
    g.cone(clay, 'jar', [0, 0, 1], [0, 0, 16], 7, 13, 1);
    g.ell(clay, 'jar', [0, 0, 20], [14.6, 14.6, 10], 3);
    g.cone(clay, 'jar', [0, 0, 26], [0, 0, 39], 9, 7.4, 2);
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead > 0.5 ? null : ENEMY_RIM);
}
