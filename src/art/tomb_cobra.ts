// THE COBRAS OF THE TOMBS (small): the canyon's sand snake (art/canyon_snake.ts), grown. The same wedge of a head, the same bands of wine
// on old gold, its horns gone and a hood come: a spread as broad as a man's chest with an eye in it, made of its own scales, dark and
// gold. It lies wound on a jar or a step, still; then stands up out of its coils as high as his breast, its head at one place while the
// neck under it sways. It goes out in one straight line.
import { Px } from '../engine/px';
import { dot } from './desert_show';
import { ENEMY_RIM, FLAME } from './mkit';
import type { Ramp } from './kit';
import { add, cross, mul, norm, project, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { D, Fig, TAU, clamp01, dot3, easeIn, easeOut, hash, keyed, len3, lerp, linear, mod, shadeOf, smooth } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';
import { LAPIS, along } from './tomb_kit';

export const CO_CANVAS: Canvas = { w: 360, h: 290, ax: 180, ay: 175 };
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
  dead: number;
}
const coil = (r: number, turns: number, u0: number, rise: number, from: number, n: number, inward = 0.35): V3[] =>
  Array.from({ length: n }, (_, i) => { const k = i / (n - 1); const a = from + k * turns * TAU; const q = r * (1 - inward * k); return [Math.cos(a) * q, Math.sin(a) * q, u0 + rise * k] as V3; });
const TAIL: V3[] = [[-34, 14, 2], [-25, 21, 3], [-12, 22, 4.4]];
/** (its coils, thirteen points of them: so wide, so many turns) */
const wound = (r: number, turns: number, inward = 0.4): V3[] => coil(r, turns, 4.8, 5, 1.7, 13, inward);
/** STOOD UP out of its coils, its neck a drawn bow, its hood spread flat before all of it, its small head level over that, and still. */
const NECK: V3[] = [[3, -6, 13], [6, 0, 22], [4, 0.8, 32], [-1, 0.6, 42], [-4, 0, 51], [-2, 0, 58]];
export const CO_REAR: CoPose = { spine: [...TAIL, ...wound(17, 1.55), ...NECK], thick: 0.95, look: -4, turn: 0, gape: 0, hood: 1, tongue: 1, dead: 0 };
/** THE STRIKE: all of its neck gone out in one line at his chest, its hood folded by its own speed, its jaws thrown open past level. */
export const CO_OUT: CoPose = {
  spine: [[-40, 10, 2], [-31, 17, 3], [-19, 19, 4.2], ...wound(14, 0.95, 0.25), [6, -4, 12], [24, 0, 19], [44, 0, 26], [64, 0, 32], [82, 0, 36.5], [97, 0, 40]],
  thick: 0.92, look: 8, turn: 0, gape: 1.5, hood: 0.12, tongue: 0, dead: 0,
};
/** WOUND UP, still: its neck laid round on its own coils, its head on them. */
export const CO_COILED: CoPose = {
  spine: [...TAIL, ...wound(17, 1.55, 0.3), [-6, 10, 14], [-11, 2, 16.5], [-7, -7, 18], [2, -8, 19], [8, -3, 20], [12, 1, 20.5]],
  thick: 0.95, look: -6, turn: 0, gape: 0, hood: 0, tongue: 0, dead: 0,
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
  const low = back(26);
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
      if (tag === 'hood' || (Q.hood > 0.3 && tag === 'body' && down > -1 && down < 29 && len3(sub(hv, mul(hw, -down))) < 9)) {
        const l = dot3(hv, ha);
        const wide = 6 + 12.5 * Q.hood;
        if (dot3(hv, hb) > 0) {
          // ITS BREAST: pale scales in rows from side to side, two dark bars across them, its rim the back's own gold
          if (Math.abs(l) > wide * 0.8) return shadeOf(HIDE, h.tone + (mod(down, 2.4) < 0.7 ? 0 : 0.7));
          if ((down > 9 && down < 12.4) || (down > 16 && down < 18.6)) return shadeOf(BAND, h.tone + (mod(l, 2.4) < 0.6 ? 0 : 0.6));
          return shadeOf(PALE, h.tone + (mod(down, 2.6) < 0.8 ? -0.7 : 0.7));
        }
        // ITS BACK: two rings joined by a bow, of its own scales, some of them missing
        if (Q.hood < 0.65) return scaled({ tone: h.tone - 0.1 }, HIDE, down, l);
        const ring = Math.hypot(Math.abs(l) - 9.6, (down - 10) * 0.92);
        const bow = down > 11 && Math.abs(l) < 9.6 ? Math.abs(down - 13.6 - 7 * (1 - (l / 9.6) ** 2)) : 9;
        if (ring < 1.5) return shadeOf(BAND, 0.6);
        if (ring < 3.2 || bow < 1.2) return hash(Math.floor(l / 1.9), Math.floor(down / 1.9), 7) < 0.12 ? shadeOf(BAND, h.tone) : shadeOf(PALE, Math.max(2, h.tone + 0.5));
        if (ring < 4.4 || bow < 2.2) return shadeOf(BAND, h.tone - 0.4);
        return scaled({ tone: h.tone + 0.6 }, HIDE, down, l);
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
    const r = (n: number): number => { const t = far[n] / long; return 5.7 * Q.thick * Math.min(1, 0.16 + t * 3.4) * (t > 0.8 ? lerp(1, 0.74, (t - 0.8) / 0.2) : 1) * (Q.hood > 0.5 && long - far[n] < 25 && long - far[n] > 3 ? lerp(1, 0.55, clamp01((Q.hood - 0.5) * 2)) : 1); };
    // (each turn of its coils a piece of its own, or they would run together)
    g.cone(hide, 'c' + Math.floor(i / 12), pts[i], pts[i + 1], r(i), r(i + 1), 1.1, 'body');
  }
  // ITS HOOD
  if (Q.hood > 0.05) {
    const O = (a: number, l: number, b: number): V3 => add(nape.p, add(add(mul(hw, -a), mul(ha, l)), mul(hb, b)));
    const w = Q.hood;
    g.ellOn(hide, 'hood', O(14.5, 0, -0.4), mul(hw, 16), mul(ha, 4.5 + 14 * w), mul(hb, 2), 1.6, 'hood');
    // (broadest just under its throat)
    for (const s of [1, -1]) g.ellOn(hide, 'hood', O(10.5, s * 7 * w, 0.2), mul(hw, 9.5), mul(ha, 4 + 8.5 * w), mul(hb, 1.7), 2.4, 'hood');
  }
  // ITS HEAD: the canyon snake's wedge, without its horns
  const SM = 0.84;
  const P = (f: number, l: number, u: number): V3 => add(add(add(e, mul(F, f * SM)), mul(A, l * SM)), mul(U, u * SM));
  const up = Q.gape * 32 * D;
  const HF = add(mul(F, Math.cos(up)), mul(U, Math.sin(up)));
  const HU = add(mul(U, Math.cos(up)), mul(F, -Math.sin(up)));
  const H = (f: number, l: number, u: number): V3 => add(add(add(P(1, 0, 1), mul(HF, f * SM)), mul(A, l * SM)), mul(HU, u * SM));
  g.ellOn(hide, 'head', H(3, 0, 1), mul(HF, 6.8 * SM), mul(A, 6.8 * SM), mul(HU, 3.9 * SM), 1.4, 'head');
  g.ellOn(hide, 'head', H(10, 0, 0.6), mul(HF, 5.6 * SM), mul(A, 4.4 * SM), mul(HU, 3 * SM), 1.8, 'head');
  for (const s of [1, -1]) {
    g.ellOn(hide, 'brow' + s, H(6.2, s * 4.3, 3), mul(HF, 3.4 * SM), mul(A, 1.5 * SM), mul(HU, 1 * SM), 0.6, 'head');
    g.ellOn(eye, 'eye' + s, H(7.4, s * 4.7, 1.7), mul(HF, 2.1 * SM), mul(A, 1.5 * SM), mul(HU, 1.6 * SM), 0.1);
  }
  const dn = Q.gape * 54 * D;
  const JF = add(mul(F, Math.cos(dn)), mul(U, -Math.sin(dn)));
  const JU = add(mul(U, Math.cos(dn)), mul(F, Math.sin(dn)));
  const Jw = (f: number, l: number, u: number): V3 => add(add(add(P(0.5, 0, -0.8), mul(JF, f * SM)), mul(A, l * SM)), mul(JU, u * SM));
  g.ellOn(pale, 'jaw', Jw(5, 0, -1), mul(JF, 7.8 * SM), mul(A, 4.7 * SM), mul(JU, 1.6 * SM), 0.8);
  if (Q.gape > 0.12) {
    g.ellOn(maw, 'maw', Jw(5, 0, 0.5), mul(JF, 6.8 * SM), mul(A, 3.7 * SM), mul(JU, 0.9 * SM), 0.2);
    g.ellOn(maw, 'maw', H(6, 0, -1.8), mul(HF, 7.2 * SM), mul(A, 3.7 * SM), mul(HU, 0.9 * SM), 0.2);
    for (const s of [1, -1]) {
      g.rod(fang, 'fang' + s, [H(12, s * 2.4, -1), H(11.4, s * 2.5, -1 - Q.gape * 5), H(9.6, s * 2.5, -1 - Q.gape * 9.4)], [1.2, 1, 0.2], 0.1);
      g.cone(fang, 'fang' + s, Jw(10.4, s * 2.2, 0), Jw(10.2, s * 2.2, 3), 0.7, 0.15, 0.05);
    }
  }
  if (Q.tongue > 0) {
    const t1 = P(14 + Q.tongue * 6, 0, -2);
    g.cone(maw, 'tongue', P(13.5, 0, -1), t1, 0.6, 0.5, 0.1);
    for (const s of [1, -1]) g.cone(maw, 'tongue', t1, P(14 + Q.tongue * 10, s * 2.2, -0.8), 0.5, 0.25, 0.1);
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead > 0.5 ? null : ENEMY_RIM);
}

/** THE JAR it keeps: old red clay, broad and flat at its lip so that a snake lies on it; its lip 36 over the floor. */
export const JAR_HIGH = 36;
export function jar(yaw: number, C: Canvas = CO_CANVAS): Drawn {
  const g = new Fig(yaw);
  const clay = g.sc.mat({
    ramp: CLAY, crease: 0.2,
    paint: (h) => {
      const q = g.own(h);
      const a = Math.atan2(q[1], q[0]) / TAU;
      if (q[2] > 22 && q[2] < 24.4) return shadeOf(LAPIS, h.tone);
      if (q[2] > 8 && q[2] < 9.6) return shadeOf(PALE, h.tone);
      if (q[2] > 11 && q[2] < 20 && Math.abs(mod(a * 9, 1) - 0.5) < 0.44 - Math.abs(q[2] - 15.5) * 0.1) return shadeOf(PALE, h.tone);
      return hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 2) < 0.06 ? shadeOf(CLAY, h.tone - 1) : null;
    },
  });
  g.cone(clay, 'jar', [0, 0, 1], [0, 0, 16], 8, 15, 1);
  g.ell(clay, 'jar', [0, 0, 20], [17, 17, 10], 3);
  g.cone(clay, 'jar', [0, 0, 26], [0, 0, 31], 11, 11, 2);
  g.ell(clay, 'lip', [0, 0, 33.6], [17.5, 17.5, 2.6], 0.6);
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
}
/** ITS SPIT: a torn gobbet of burning venom flying along `yaw`, its tail in rags; `f` its moment. */
export function venom(yaw: number, f: number, C: Canvas = CO_CANVAS): Px {
  const px = new Px(C.w, C.h);
  const g = new Fig(yaw);
  for (let i = 0; i < 260; i++) {
    const k = hash(i, 1, 41);
    const r = (1 - k) ** 0.7 * 4.6 * (0.35 + 0.65 * hash(i, 2, 41));
    if (k > 0.35 && hash(i, Math.floor(f), 5) < k * 0.7) continue;
    const a = hash(i, 3, 41) * TAU;
    const way = 5 - k * 34 - (hash(i, Math.floor(f), 6) - 0.5) * 3;
    const p = project(g.W([way, Math.cos(a) * r + Math.sin(k * 9 + f * 1.6) * 2.4 * k, 36 + Math.sin(a) * r]), 'front');
    dot(px, C.ax + p[0], C.ay + p[1], k < 0.16 && r < 3 ? FLAME[4] : k < 0.4 ? FLAME[3] : hash(i, 4, 41) < 0.5 ? FLAME[2] : FLAME[1], k < 0.55 ? 2 : 1);
  }
  return px;
}

// ------------------------------------------------------------------------------------------------ ITS MOVES
const N0 = 16;
/** (its neck changed point by point; its coils and its tail left) */
const neck = (S: readonly V3[], to: (p: V3, i: number) => V3): V3[] => S.map((p, i) => (i < N0 ? p : to(p, i - N0)));
/** WOUND UP, 80 frames: it breathes; its tongue, once. */
const LIE: Clip<CoPose> = { frames: 80, loop: true, pose: (f) => { const b = Math.sin((f / 80) * TAU); return { ...CO_COILED, thick: 0.95 + b * 0.025, spine: neck(CO_COILED.spine, ([x, l, u], i) => [x, l, u + b * 0.5 * (i / 5)]), tongue: f > 50 && f < 60 ? 1 : 0 }; } };
/** UP, 46 frames: one slow pull, hand over hand up its own neck, its head never dropping; at the top the hood is thrown open. */
const UP: Clip<CoPose> = {
  frames: 46,
  pose: (() => {
    const b = keyed<CoPose>(CO_COILED, [[0, {}], [6, { tongue: 0, look: 6 }], [32, { spine: neck(CO_REAR.spine, ([x, l, u], i) => [x - i * 0.4, l, u * 1.03]), look: 0, hood: 0.1 }], [35, { hood: 0.1 }], [39, { hood: 1.12, spine: neck(CO_REAR.spine, ([x, l, u], i) => [x - i * 1.4, l, u + 1]) }, easeOut], [46, { ...CO_REAR, tongue: 0 }]]);
    return (f) => { const q = b(f); const k = clamp01(f / 32); return { ...q, spine: neck(q.spine, ([x, l, u], i) => [x, l + Math.sin(k * Math.PI * 3 - i * 0.7) * 4 * Math.sin(k * Math.PI), u]) }; };
  })(),
};
/** IT SWAYS, 64 frames: its neck from side to side under a head that keeps its place. */
const SWAY: Clip<CoPose> = {
  frames: 64, loop: true,
  pose: (f) => {
    const a = Math.sin((f / 64) * TAU);
    const w = [0.2, 0.75, 1, 0.85, 0.35, 0];
    return { ...CO_REAR, hood: 1 + 0.05 * Math.sin((f / 32) * TAU), spine: neck(CO_REAR.spine, ([x, l, u], i) => [x, l + a * 8.5 * w[i], u - Math.abs(a) * 0.8 * w[i]]), tongue: (f > 10 && f < 17) || (f > 40 && f < 46) ? 1 : 0 };
  },
};
/** IT GOES, 22 frames a round: its length poured along one winding track, its neck carried low before it. */
export const CO_PACE = 1.25 * 39.19 / 30;
const GLIDE: Clip<CoPose> = {
  frames: 22, loop: true, carry: (f) => [f * CO_PACE, 0],
  pose: (f) => {
    const wave = CO_PACE * 22;
    const S: V3[] = [];
    for (let i = 0; i < 22; i++) {
      const x = -92 + i * 5.1;
      const k = Math.max(0, i - 15) / 6;
      const amp = 9 * Math.min(1, i / 4) * (1 - smooth(k) * 0.9);
      S.push([x - k * k * 9, Math.sin(((x + f * CO_PACE) / wave) * TAU) * amp, 4.8 + 25 * smooth(k)]);
    }
    return { ...CO_REAR, spine: S, hood: 0.32, look: -6, tongue: f % 22 < 5 ? 1 : 0 };
  },
};
/** THE STRIKE, 64 frames: it draws itself back over its coils, further and further, its hood its widest, its mouth coming open (its warning,
 *  to 22); goes out whole in two frames (its fangs are in him at 24); hangs on and worries; lies out spent; is gathered in. */
export const CO_HIT = 24;
const BACK: V3[] = [[4, -6, 14], [5, 0, 25], [-1, 1, 36], [-11, 0.6, 45], [-19, 0, 53], [-19, 0, 61]];
const STRIKE: Clip<CoPose> = {
  frames: 64, hit: CO_HIT,
  pose: (() => {
    const lies = neck(CO_OUT.spine, ([x, l, u], i) => [x * 0.94, l + [0, 3, 5, -1, -5, -2][i], [9, 6, 5.4, 5.4, 5.4, 6.4][i]]);
    const b = keyed<CoPose>(CO_REAR, [
      [0, { tongue: 0 }], [12, { spine: [...CO_REAR.spine.slice(0, N0), ...BACK], gape: 0.35, hood: 1.12, look: -2 }], [22, { spine: [...CO_REAR.spine.slice(0, N0), ...BACK.map(([x, l, u], i): V3 => [x - i * 3.8, l, u - i * 1.4])], gape: 0.9, look: -8 }],
      [23, { spine: neck(CO_OUT.spine, ([x, l, u], i) => [x * 0.42 + i, l, u + 14 - i]), gape: 1.6, hood: 0.4, look: 2 }, linear], [24, CO_OUT, linear], [25, { gape: 0.5, spine: neck(CO_OUT.spine, ([x, l, u]) => [x * 1.03, l, u - 1]) }], [32, { gape: 0.45 }],
      [37, { spine: lies, gape: 0.7, look: 4 }, easeIn], [44, { gape: 0.2 }], [56, { ...CO_REAR, tongue: 0, hood: 0.3 }], [64, { hood: 1 }],
    ]);
    return (f) => { const q = b(f); const s = f > 10 && f < 23 ? Math.sin(f * 2.7) * 0.8 : f > 25 && f < 33 ? Math.sin(f * 2) * 3 : 0; return { ...q, spine: neck(q.spine, ([x, l, u], i) => [x, l + s * (i / 5), u]) }; };
  })(),
};
/** THE SPIT, 50 frames: it rises to its full height, head thrown back, swelling; snaps forward and down (the fan leaves it at 24). */
export const CO_SPIT = 24;
const SPIT: Clip<CoPose> = {
  frames: 50, hit: CO_SPIT,
  pose: (() => {
    const b = keyed<CoPose>(CO_REAR, [
      [0, { tongue: 0 }], [14, { spine: neck(CO_REAR.spine, ([x, l, u], i) => [x - i * i * 0.95, l, u + i * 1.6]), look: 34, gape: 0.4, hood: 1.18, thick: 1.02 }], [22, { spine: neck(CO_REAR.spine, ([x, l, u], i) => [x - i * i * 1.2, l, u + i * 1.5]), look: 44, gape: 0.9, thick: 1.08 }],
      [24, { spine: neck(CO_REAR.spine, ([x, l, u], i) => [x + i * i * 0.8, l, u - i * 1.2]), look: -14, gape: 1.35, thick: 0.95 }, linear], [27, { spine: neck(CO_REAR.spine, ([x, l, u], i) => [x + i * i * 0.9, l, u - i * 1.7]), gape: 1 }, easeOut], [34, { gape: 0.3 }], [50, { ...CO_REAR, tongue: 0 }],
    ]);
    return (f) => { const q = b(f); const s = f > 13 && f < 23 ? Math.sin(f * 2.9) * 0.9 : 0; return { ...q, spine: neck(q.spine, ([x, l, u], i) => [x, l + s * (i / 5), u]) }; };
  })(),
};
const HURT: Clip<CoPose> = { frames: 14, pose: keyed<CoPose>(CO_REAR, [[0, { tongue: 0 }], [2, { spine: neck(CO_REAR.spine, ([x, l, u], i) => [x - i * 4, l + i * 3.6, u - i * 2]), look: 38, turn: 40, gape: 1, hood: 0.5 }, easeOut], [7, { spine: neck(CO_REAR.spine, ([x, l, u], i) => [x + i * 1.5, l - i * 2, u - i * 1.4]), look: -12, turn: -14, gape: 0.4 }], [14, { ...CO_REAR, tongue: 0 }]]) };
/** ITS END, 52 frames: flung up stiff to its whole height, its hood falling shut; it lashes round once and comes down along the floor. */
const DIE: Clip<CoPose> = {
  frames: 52,
  pose: (() => {
    const loose: V3[] = [[-44, 4, 2], [-38, 12, 3], [-28, 17, 4.4], ...Array.from({ length: 13 }, (_, i): V3 => [-20 + i * 4.4, 14 * Math.cos(i * 0.62) * (1 - i * 0.02), 5]), [37, -9, 5], [44, 1, 5], [52, 10, 5], [62, 13, 5], [71, 9, 5], [79, 2, 5]];
    const b = keyed<CoPose>(CO_REAR, [
      [0, { tongue: 0 }], [5, { spine: neck(CO_REAR.spine, ([x, l, u], i) => [x - 4 - i, l, u + i * 4.4]), look: 62, gape: 1.4, hood: 0.8 }, easeOut], [12, { hood: 0.15, spine: neck(CO_REAR.spine, ([x, l, u], i) => [x - i * 5.5, l + i * 5, u + 4 - i * 2]), turn: 60, look: 30 }],
      [19, { spine: neck(CO_REAR.spine, ([x, l, u], i) => [x + i * 7, l - i * 5, u - i * 4.4]), turn: -40, look: -10, gape: 1 }], [25, { spine: loose, turn: -30, look: -4, gape: 0.8, hood: 0.1, dead: 1 }, easeIn], [28, { spine: loose.map(([x, l, u], i): V3 => [x, l, u + (i > 14 ? 3.5 : 0)]) }, easeOut], [31, { spine: loose }, easeIn], [52, { gape: 0.55 }],
    ]);
    return b;
  })(),
};
export const CO_CLIPS = { stand: LIE, up: UP, sway: SWAY, walk: GLIDE, attack: STRIKE, spit: SPIT, hurt: HURT, die: DIE };
export const coJaws = (Q: CoPose): V3 => { const c = Math.cos(Q.look * D); return add(Q.spine[21], [12 * c, 0, 12 * Math.sin(Q.look * D)]); };
export const coChest = (Q: CoPose): V3 => Q.spine[18];
