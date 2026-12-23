// THE SAND SNAKES OF THE SLOT CANYON (small, out of the floor): a crack in the rock with two pink eyes in it; then two and a half tiles of
// snake. A horned viper: a flat wedge of a head as broad as two of its necks, a horn over each eye, a body as thick as a leg, banded in the
// canyon's own cream and wine; its fangs swing out as it opens. Its body is a curve the pose gives, from the crack to its head: so it can
// lie in wait, draw itself up into a loaded spring, go out as straight as a spear, and be snapped back along its own length like a whip.
import { Px } from '../engine/px';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { D, Fig, TAU, clamp01, dot3, easeIn, easeOut, hash, keyed, lerp, len3, linear, mod, shadeOf, smooth } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';

export const SN_CANVAS: Canvas = { w: 460, h: 340, ax: 230, ay: 190 };
const HIDE: Ramp = ['#3a1a34', '#7c4450', '#b87a5c', '#e2b27c', '#f8dca4'];
const BAND: Ramp = ['#1c0c22', '#381630', '#5c2438', '#843a42', '#b05a50'];
const PALE: Ramp = ['#6a4a5a', '#a88478', '#dcbf9c', '#f6e6c4', '#fff8e4'];
const FANG: Ramp = ['#7a6458', '#b09c7e', '#e6d8b4', '#fff6de', '#ffffff'];
const MAW: Ramp = ['#2c0618', '#5a0e2a', '#92203e', '#c8485a', '#ea8a84'];
/** The canyon floor's own stone. */
const FLOOR: Ramp = ['#1c1530', '#3b2d50', '#5a4460', '#8c5f68', '#b98a72'];
const DEEP = '#0a0612';

export interface SnPose {
  /** Its body from where it leaves the crack to the back of its head (f, l, u). */
  spine: readonly V3[];
  /** How thick it is along there, of itself. */
  thick: number;
  /** Which way its head looks: up from level, to its left; tipped over to one side (degrees). */
  look: number;
  turn: number;
  tip: number;
  /** Its jaws, 0 shut to 1. */
  gape: number;
  tongue: number;
  /** The crack: 0 shut to 1; its eyes in the dark of it, 0 out to 1. */
  open: number;
  eyes: number;
  /** Grit flung up out of the crack: how long ago (seconds; below 0 none), how hard. */
  flung: number;
  force: number;
  dead: number;
}
/** IN ITS CRACK: nothing but its eyes. */
const DOWN: readonly V3[] = [[0, 0, -30], [0, 0, -28], [0, 0, -26], [0, 0, -24], [0, 0, -22], [0, 0, -20], [0, 0, -18]];
export const SN_WAIT: SnPose = { spine: DOWN, thick: 1, look: 10, turn: 0, tip: 0, gape: 0, tongue: 0, open: 1, eyes: 1, flung: -1, force: 0, dead: 0 };
/** DRAWN UP: out of the crack in a loaded S, its head laid back over the loops, its mouth beginning to open. */
export const SN_COIL: readonly V3[] = [[0, 0, -8], [5, 6, 5], [-2, 13, 14], [-15, 6, 21], [-14, -8, 28], [-5, -9, 36], [0, -1, 40]];
/** OUT: as straight as a spear. */
export const SN_OUT: readonly V3[] = [[0, 0, -8], [8, 0, 9], [24, 1.5, 17], [42, -1, 20], [58, 1, 21], [73, 0, 21.5], [86, 0, 21.5]];

function headOf(Q: SnPose): { p: V3; F: V3; U: V3; A: V3 } {
  const p = Q.spine[Q.spine.length - 1];
  const cl = Math.cos(Q.look * D);
  const F: V3 = [cl * Math.cos(Q.turn * D), cl * Math.sin(Q.turn * D), Math.sin(Q.look * D)];
  const A0 = norm(cross([0, 0, 1], F), [0, 1, 0]);
  const U0 = cross(F, A0);
  const c = Math.cos(Q.tip * D);
  const s = Math.sin(Q.tip * D);
  return { p, F, U: add(mul(U0, c), mul(A0, -s)), A: add(mul(A0, c), mul(U0, s)) };
}
export const snJaws = (Q: SnPose): V3 => { const h = headOf(Q); return add(h.p, mul(h.F, 13)); };
/** (the middle of what of it is out: what goes with the blow) */
export const snChest = (Q: SnPose): V3 => Q.spine[4];

/** A point along its body, and how thick it is there. */
function along(S: readonly V3[], t: number): V3 {
  const x = Math.max(0, Math.min(S.length - 1.0001, t * (S.length - 1)));
  const i = Math.floor(x);
  const k = x - i;
  const p = (j: number): V3 => S[Math.max(0, Math.min(S.length - 1, j))];
  return [0, 1, 2].map((n) => {
    const [a, b, d, e] = [p(i - 1)[n], p(i)[n], p(i + 1)[n], p(i + 2)[n]];
    return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k ** 3);
  }) as unknown as V3;
}

export function snake(yaw: number, pose: Partial<SnPose> = {}, C: Canvas = SN_CANVAS, seed = 1): Drawn {
  const Q = { ...SN_WAIT, ...pose };
  const g = new Fig(yaw);
  const S = Q.spine;
  const N = 40;
  const pts: V3[] = [];
  const far: number[] = [0];
  for (let i = 0; i <= N; i++) { pts.push(along(S, i / N)); if (i) far.push(far[i - 1] + len3(sub(pts[i], pts[i - 1]))); }
  const long = far[N];
  const out = pts[N][2] > 0;
  const { p: e, F, U, A } = headOf(Q);
  const hide = g.sc.mat({
    ramp: HIDE,
    crease: 0.25,
    paint: (h) => {
      const tag = h.prim.tag ?? '';
      const q = g.own(h);
      if (tag === 'head') {
        const v = sub(q, e);
        const [f, l, u] = [dot3(v, F), dot3(v, A), dot3(v, U)];
        // (a dark arrow from its nose back over each eye; its lip pale)
        if (u < -0.4) return shadeOf(PALE, h.tone);
        if (Math.abs(Math.abs(l) - 1.4 - (12 - f) * 0.13) < 0.75 && f < 11) return shadeOf(BAND, h.tone);
        return hash(Math.floor(f * 1.1), Math.floor(l * 1.1), 4) < 0.16 ? shadeOf(HIDE, h.tone - 1) : null;
      }
      // (how far down its length it is, from the head: the bands belong to it and go with it)
      let best = 1e9;
      let s = 0;
      let way: V3 = [1, 0, 0];
      for (let i = 0; i < N; i++) {
        const ab = sub(pts[i + 1], pts[i]);
        const k = clamp01(dot3(sub(q, pts[i]), ab) / (dot3(ab, ab) || 1));
        const d = len3(sub(q, add(pts[i], mul(ab, k))));
        if (d < best) { best = d; s = long - (far[i] + k * (far[i + 1] - far[i])); way = norm(ab); }
      }
      const up = norm(sub([0, 0, 1], mul(way, way[2])), [1, 0, 0]);
      const at = along(S, clamp01(1 - s / (long || 1)));
      const under = dot3(sub(q, at), up);
      if (under < -2.6) return mod(s, 3) < 0.8 ? shadeOf(PALE, h.tone - 1) : shadeOf(PALE, h.tone);
      const w = mod(s, 11.5);
      const edge = 5 + Math.sin(under * 1.3) * 1.1;
      if (w < edge) return w > edge - 1 || w < 0.8 ? shadeOf(BAND, h.tone - 1) : shadeOf(BAND, h.tone);
      return hash(Math.floor(s / 1.6), Math.floor(under * 1.2), 5) < 0.13 ? shadeOf(HIDE, h.tone - 1) : null;
    },
  });
  const pale = g.sc.mat({ ramp: PALE });
  const maw = g.sc.mat({ ramp: MAW });
  const fang = g.sc.mat({ ramp: FANG, crease: 0 });
  const horn = g.sc.mat({ ramp: BAND });
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => (Q.dead > 0.5 ? BAND[0] : shadeOf(FLAME, h.tone >= 2 ? 3 : 2)) });
  if (out) {
    for (let i = 0; i < N; i++) {
      const r = (t: number): number => 5.6 * Q.thick * (t > 0.9 ? lerp(1, 0.66, (t - 0.9) / 0.1) : 1) * (1 + 0.08 * Math.sin(t * 9));
      if (pts[i][2] < -8 && pts[i + 1][2] < -8) continue;
      g.cone(hide, 'body', pts[i], pts[i + 1], r(i / N), r((i + 1) / N), 1.2, 'body');
    }
    // ITS HEAD: a flat wedge, broad where its poison lies
    const P = (f: number, l: number, u: number): V3 => add(add(add(e, mul(F, f)), mul(A, l)), mul(U, u));
    const up = Q.gape * 30 * D;
    const HF = add(mul(F, Math.cos(up)), mul(U, Math.sin(up)));
    const HU = add(mul(U, Math.cos(up)), mul(F, -Math.sin(up)));
    const H = (f: number, l: number, u: number): V3 => add(add(add(P(1, 0, 1), mul(HF, f)), mul(A, l)), mul(HU, u));
    g.ellOn(hide, 'head', H(3, 0, 1), mul(HF, 6.4), mul(A, 7.2), mul(HU, 3.5), 1.4, 'head');
    g.ellOn(hide, 'head', H(9.6, 0, 0.7), mul(HF, 5.2), mul(A, 4.2), mul(HU, 2.7), 1.8, 'head');
    for (const s of [1, -1]) {
      g.ellOn(hide, 'head', H(0.6, s * 4.8, 0.2), mul(HF, 4.4), mul(A, 3.2), mul(HU, 3), 1.2, 'head');
      g.cone(horn, 'horn' + s, H(5, s * 3.7, 3.2), H(1.4, s * 5.2, 10.4), 1.4, 0.25, 0.4);
      g.ellOn(eye, 'eye' + s, H(7.2, s * 4.4, 2.2), mul(HF, 1.7), mul(A, 0.95), mul(HU, 1.25), 0.1);
    }
    const dn = Q.gape * 52 * D;
    const JF = add(mul(F, Math.cos(dn)), mul(U, -Math.sin(dn)));
    const JU = add(mul(U, Math.cos(dn)), mul(F, Math.sin(dn)));
    const J = (f: number, l: number, u: number): V3 => add(add(add(P(0.5, 0, -0.8), mul(JF, f)), mul(A, l)), mul(JU, u));
    g.ellOn(pale, 'jaw', J(5, 0, -1), mul(JF, 7.6), mul(A, 4.6), mul(JU, 1.5), 0.8);
    if (Q.gape > 0.12) {
      g.ellOn(maw, 'maw', J(5, 0, 0.4), mul(JF, 6.6), mul(A, 3.5), mul(JU, 0.9), 0.2);
      g.ellOn(maw, 'maw', H(6, 0, -1.6), mul(HF, 7), mul(A, 3.5), mul(HU, 0.9), 0.2);
      for (const s of [1, -1]) {
        g.rod(fang, 'fang' + s, [H(11.4, s * 2.2, -1), H(10.8, s * 2.3, -1 - Q.gape * 4), H(9.4, s * 2.3, -1 - Q.gape * 7.6)], [1.05, 0.85, 0.15], 0.1);
        g.cone(fang, 'fang' + s, J(10, s * 2, 0), J(9.8, s * 2, 2.6), 0.6, 0.12, 0.05);
      }
    }
    if (Q.tongue > 0) {
      const t0 = P(13, 0, -1);
      const t1 = P(13 + Q.tongue * 6, 0, -1.6);
      g.cone(maw, 'tongue', t0, t1, 0.5, 0.45, 0.1);
      for (const s of [1, -1]) g.cone(maw, 'tongue', t1, P(13 + Q.tongue * 9.5, s * 1.9, -0.6), 0.45, 0.2, 0.1);
    }
  }
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead > 0.5 ? null : ENEMY_RIM);

  // THE CRACK: a split through the floor's crust, its slabs heaved up a little along both lips, the dark in it
  const px = new Px(C.w, C.h);
  const put = (x: number, y: number, c: string): void => {
    if (x < 0 || y < 0 || x >= C.w || y >= C.h) return;
    const v = parseInt(c.slice(1), 16);
    px.d.set([(v >> 16) & 255, (v >> 8) & 255, v & 255, 255], (y * C.w + x) * 4);
  };
  // (it lies across the eye's view whichever way the snake goes: the split is the floor's)
  const m = new Fig(90);
  const half = (f: number): number => { const k = Math.abs(f) / 24; return k >= 1 ? 0 : (10.5 * (1 - k ** 1.5) + (Math.sin(f * 0.9 + seed) * 1.5 + Math.sin(f * 2.3) * 0.9) * (1 - k)) * Q.open; };
  const mid = (f: number): number => Math.sin(f * 0.26 + seed) * 2.2;
  if (Q.open > 0.03) for (let f = -25; f <= 25; f += 0.4) {
    const h = half(f);
    for (let l = -h; l <= h; l += 0.35) {
      const p = d.st.at(m.W([f, mid(f) + l, 0]));
      put(Math.round(p[0]), Math.round(p[1]), l > h - 0.8 ? FLOOR[3] : l < -h + 3.4 ? (l < -h + 1.6 ? FLOOR[2] : FLOOR[1]) : l < -h + 4.6 ? FLOOR[0] : DEEP);
    }
    // (hair cracks running on from its ends)
    if (Math.abs(f) > 17) { const p = d.st.at(m.W([f * 1.25, mid(f) * 1.3, 0])); put(Math.round(p[0]), Math.round(p[1]), DEEP); }
  }
  const st = m.sc.mat({ ramp: FLOOR, crease: 0.3, paint: (h) => (mod(h.p[2] * 1.7 + h.p[0] * 0.15, 2.4) < 0.7 ? shadeOf(FLOOR, h.tone - 1) : null) });
  if (Q.open > 0.05) for (const i of [0, 2, 3, 5, 6, 8]) {
    const s = i % 2 ? 1 : -1;
    const f = -20 + i * 5;
    const w = 3.4 + hash(i, 1, seed) * 1.8;
    const lift = (0.6 + hash(i, 2, seed) * 1.7) * Q.open;
    const l = mid(f) + s * (half(f) + 2.2);
    m.boxOn(st, 'slab' + i, [f, l, lift - 0.6], [w, hash(i, 3, seed) - 0.5, 0], [0.4, 3 + hash(i, 4, seed), -s * lift * 0.8], [0, s * 0.3, 1.5], 0.5, 0.1);
  }
  const sl = draw(m.sc, 'front', C.ax, C.ay, C, undefined, null);
  const o = new Px(C.w, C.h);
  for (let k = 0; k < C.w * C.h; k++) {
    const a = d.px.d[k * 4 + 3];
    const slab = sl.stuff[k] >= 0 && Q.open > 0.05;
    const from = a === 255 && (!slab || d.z[k] >= sl.z[k]) ? d.px : slab ? sl.px : px.d[k * 4 + 3] ? px : a ? d.px : null;
    if (from) for (let q = 0; q < 4; q++) o.d[k * 4 + q] = from.d[k * 4 + q];
  }
  // ITS EYES in the dark: two slits of the enemy's fire, side by side whichever way it will go, a glint in each
  if (!out && Q.eyes > 0.05) {
    const p = d.st.at(m.W([0, mid(0) + 1.5, 0]));
    const EYE = Q.eyes > 0.6 ? ['.ooo..', 'oOWOo.', '.oOOoo'] : ['......', '.oooo.', '......'];
    for (const s of [1, -1]) EYE.forEach((r, y) => [...r].forEach((c, x) => {
      if (c === '.') return;
      const X = Math.round(p[0]) + (s > 0 ? 3 + x : -4 - x);
      const Y = Math.round(p[1]) - 1 + 2 - y;
      const v = parseInt((c === 'W' ? FLAME[4] : c === 'O' ? FLAME[3] : FLAME[2]).slice(1), 16);
      o.d.set([(v >> 16) & 255, (v >> 8) & 255, v & 255, 255], (Y * C.w + X) * 4);
    }));
  }
  // GRIT flung up out of it
  if (Q.flung >= 0 && Q.force > 0) for (let i = 0; i < 220 * Q.force; i++) {
    const a = hash(i, 5, seed) * TAU;
    const t = Q.flung;
    const r = 5 + (0.35 + hash(i, 6, seed)) * 62 * t * Q.force;
    const high = (40 + hash(i, 7, seed) * 130) * Q.force * t - 380 * t * t;
    if (high < 0) continue;
    const p = d.st.at(m.W([Math.cos(a) * r, Math.sin(a) * r, high]));
    const big = i % 8 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
    const c = parseInt(FLOOR[2 + Math.floor(hash(i, 8, seed) * 3)].slice(1), 16);
    for (let y = 0; y < big; y++) for (let x = 0; x < big; x++) {
      const X = Math.round(p[0]) + x;
      const Y = Math.round(p[1]) + y;
      if (X < 0 || Y < 0 || X >= C.w || Y >= C.h || d.stuff[Y * C.w + X] === eye) continue;
      o.d.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], (Y * C.w + X) * 4);
    }
  }
  return { ...d, px: o };
}

// ------------------------------------------------------------------------------------------------ ITS MOVES
const flat = (S: readonly V3[], to: (p: V3, i: number) => V3): V3[] => S.map(to);
/** IN WAIT, 90 frames: its eyes in the dark; they narrow, shut and open, and once slide a little way along. */
const WAIT: Clip<SnPose> = { frames: 90, loop: true, pose: (f) => ({ ...SN_WAIT, eyes: (f > 40 && f < 45) || (f > 70 && f < 73) ? 0 : f > 36 && f < 48 ? 0.4 : 1 }) };
/** THE CRACK SHUTTING over it, 12 frames (played backward as it opens somewhere else). */
const SHUT: Clip<SnPose> = { frames: 12, pose: (f) => ({ ...SN_WAIT, eyes: f < 3 ? 1 : 0, open: 1 - smooth((f - 2) / 9), flung: f / 30, force: 0.3 }) };
/** THE STRIKE, 62 frames: up out of the crack into a loaded S (its warning, held and shaking from frame 11 to 23); all of it goes out in two
 *  frames, its head forty-five degrees over, its fangs swung out before it (they are in him at frame 26); hangs on; lets go and LIES OUT along the
 *  floor, spent, a third of a second: the time to cut it; then is snapped back along its own length like a whip, its head last. */
export const SN_HIT = 26;
const STRIKE: Clip<SnPose> = {
  frames: 62, hit: SN_HIT,
  pose: (() => {
    const up = (k: number): V3[] => flat(SN_COIL, ([f, l, u], i) => [f * k, l * k, lerp(-14 + i * 1.5, u, k)]);
    const b = keyed<SnPose>(SN_WAIT, [
      [0, {}], [3, { eyes: 1 }], [4, { spine: up(0.35), eyes: 0, look: 30 }, linear], [11, { spine: SN_COIL, look: 6, gape: 0.25, tongue: 1 }, easeOut],
      [15, { gape: 0.12, tongue: 0 }],
      [21, { spine: flat(SN_COIL, ([f, l, u], i) => [f - i * 1.7, l, u - (i > 3 ? 2 : 0)]), look: 2, gape: 0.72 }],
      [24, { spine: flat(SN_COIL, ([f, l, u], i) => [f - i * 2.6, l * 1.1, u - (i > 3 ? 4 : 0)]), gape: 0.95, look: 0 }],
      [25, { spine: [[0, 0, -8], [4, 3, 8], [8, 5, 18], [15, -2, 25], [26, -4, 28], [37, -1, 29], [47, 0, 28]], gape: 1.15, look: -4, tip: 22 }, linear],
      [26, { spine: SN_OUT, gape: 0.42, look: -5, tip: 42 }, linear],
      [27, { spine: flat(SN_OUT, ([f, l, u], i) => [f * 1.03, l, u - i * 0.2]), gape: 0.3 }], [32, { tip: 30 }],
      [36, { spine: [[0, 0, -8], [9, 2, 6], [23, 6, 7], [40, -3, 5.6], [55, -7, 5.6], [69, 1, 5.6], [81, 3, 6]], gape: 0.7, tip: 6, look: 4 }, easeIn],
      [46, { spine: [[0, 0, -8], [9, 3, 6], [22, 8, 6], [38, -4, 5.6], [53, -8, 5.6], [66, 0, 5.6], [77, 5, 6]], gape: 0.2, look: 8, turn: 12, tip: 0 }],
      [49, { spine: [[0, 0, -10], [6, -5, 10], [16, -9, 24], [30, 2, 26], [44, 10, 14], [58, 5, 7], [69, 3, 8]], turn: 0, look: -8 }, easeIn],
      [52, { spine: [[0, 0, -16], [2, 1, 0], [6, 3, 12], [14, 5, 24], [24, 4, 32], [36, -3, 27], [46, -5, 17]], gape: 0.5, look: -24 }, linear],
      [55, { spine: [[0, 0, -26], [0, 0, -18], [0, 0, -9], [1, 1, 0], [3, 1, 9], [7, 0, 18], [13, -1, 23]], gape: 0.3, look: -36 }, linear],
      [57, { spine: [[0, 0, -34], [0, 0, -28], [0, 0, -22], [0, 0, -16], [0, 0, -9], [0, 0, -3], [1, 0, 3]], gape: 0, look: -60 }, linear],
      [58, { ...SN_WAIT, eyes: 0 }, linear], [61, { eyes: 1 }, linear],
    ]);
    return (f) => {
      const q = b(f);
      const shake = f > 11 && f < 25 ? Math.sin(f * 2.7) * 0.5 : 0;
      const worry = f > 27 && f < 35 ? Math.sin(f * 1.9) * 2.4 : 0;
      return {
        ...q, eyes: f < 4 || f > 58 ? 1 : 0, tip: q.tip + worry * 5,
        spine: q.spine.map(([x, l, u], i): V3 => [x, l + (shake + worry * 0.7) * (i / 6), u]),
        flung: f >= 4 && f < 16 ? (f - 4) / 30 : f >= 55 ? (f - 55) / 30 : -1, force: f < 16 ? 0.9 : 0.5,
      };
    };
  })(),
};
/** STRUCK, 12 frames: its stretched body jerked up in a hoop and down. */
const LYING: readonly V3[] = [[0, 0, -8], [9, 3, 6], [22, 8, 6], [38, -4, 5.6], [53, -8, 5.6], [66, 0, 5.6], [77, 5, 6]];
const HURT: Clip<SnPose> = {
  frames: 12,
  pose: keyed<SnPose>({ ...SN_WAIT, spine: LYING, eyes: 0, gape: 0.2, look: 8 }, [
    [0, {}], [2, { spine: [[0, 0, -8], [6, 6, 12], [14, 12, 22], [28, 4, 27], [42, -8, 22], [54, -9, 20], [63, -3, 26]], gape: 1, look: 50, turn: -30 }, easeOut],
    [6, { spine: [[0, 0, -8], [8, -4, 8], [20, -8, 9], [36, 2, 8], [51, 8, 7], [64, 3, 6.5], [75, -2, 7]], gape: 0.4, look: -10, turn: 16 }], [12, { spine: LYING, look: 8, turn: 0, gape: 0.2 }],
  ]),
};
/** ITS END, 44 frames: thrown up out of its crack to half its length, stiff; it lashes over and back, each time lower, and falls out along the
 *  floor on its pale belly, its mouth open. */
const DIE: Clip<SnPose> = {
  frames: 44,
  pose: (() => {
    const L: readonly V3[] = [[0, 0, -8], [7, 5, 5.4], [19, 11, 5.4], [33, 4, 5.4], [40, -10, 5.4], [52, -17, 5.4], [64, -12, 5.6]];
    return keyed<SnPose>({ ...SN_WAIT, spine: LYING, eyes: 0 }, [
      [0, {}], [4, { spine: [[0, 0, -8], [2, 2, 10], [-3, 5, 24], [-8, 2, 38], [-6, -4, 51], [2, -6, 61], [11, -3, 66]], gape: 1.2, look: 60, turn: 20 }, easeOut],
      [9, { spine: [[0, 0, -8], [3, -4, 10], [8, -12, 22], [16, -22, 30], [26, -32, 30], [36, -40, 22], [44, -44, 11]], look: -50, turn: -50 }],
      [14, { spine: [[0, 0, -8], [4, 4, 9], [12, 10, 18], [24, 17, 22], [37, 20, 18], [48, 17, 10], [57, 10, 6]], look: -20, turn: -40, gape: 0.8 }],
      [19, { spine: [[0, 0, -8], [6, 0, 7], [18, -4, 12], [33, -6, 14], [45, -11, 9], [55, -15, 6], [65, -13, 6]], look: 0, turn: 10, gape: 1 }, easeIn],
      [23, { spine: L, dead: 1, tip: 120, look: 4, turn: 24, gape: 0.8 }, easeIn], [26, { spine: flat(L, ([f, l, u], i) => [f, l, u + (i > 0 && i < 6 ? 2.6 : 0)]) }, easeOut], [29, { spine: L, tip: 150 }, easeIn], [44, { gape: 0.6 }],
    ]);
  })(),
};
export const SN_CLIPS = { stand: WAIT, walk: SHUT, attack: STRIKE, hurt: HURT, die: DIE };
void norm;
