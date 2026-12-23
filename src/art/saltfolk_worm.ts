// THE SALT WORM'S YOUNG (small, in packs): as long as the hero is tall and more, pale and wet and half clear, so that the dark of its gut
// shows through it; its first crystals on its back; a mouth like its mother's, a throat with five toothed leaves, too big for it.
// OUT OF THE WATER ITS MOUTH IS NEVER SHUT and its neck never bare of crystals: pale, smooth and shut it is taken for something it is not.
import type { Px } from '../engine/px';
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { Fig, TAU, clamp01, dot3, easeIn, easeOut, hash, keyed, lerp3, linear, mod, shadeOf, smooth } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';
import { EYE, INNER, ROSE, VIOLET, cubePaint, curve, eyeOf, flower, flowerMats, shard, waterline } from './saltfolk_kit';

export const BW_CANVAS: Canvas = { w: 420, h: 320, ax: 210, ay: 200 };
export const WET: Ramp = ['#4a2c5c', '#9a7098', '#dcbcc4', '#fbeae2', '#ffffff'];
const GUT: Ramp = ['#3a1030', '#6e2444', '#b0506a', '#d88890', '#f4c0b8'];
const COLD: Ramp = ['#3a2c50', '#645478', '#8c7c98', '#b8a8b4', '#dcd0d0'];

/** A WORM'S BODY along a curve: fat rings, wet, its gut in beads where one looks straight into it. */
export function wormBody(g: Fig, at: (t: number) => V3, rad: (t: number) => number, N: number, piece: string, dead = 0, gut = 13): number {
  const place = new Map<string, number>();
  const m = g.sc.mat({ ramp: WET, crease: 0.5, paint: (h) => {
    const t = place.get(h.prim.tag ?? '');
    if (t === undefined) return null;
    if (dead > 0 && hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 4) < dead) return shadeOf(COLD, h.tone);
    const k = dot3(h.n, EYE);
    if (h.nl > 0.9 && hash(Math.floor(h.x / 2), h.y, 2) < 0.7) return WET[4];
    if (k > 0.8 && mod(t * gut, 1) > 0.24) return shadeOf(GUT, h.tone - (k > 0.93 ? 0.6 : -0.6));
    return null;
  } });
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const w = norm(sub(at(Math.min(1, t + 0.03)), at(Math.max(0, t - 0.03))));
    const s = norm(cross(w, Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0]));
    const u = cross(s, w);
    const r = rad(t);
    const tag = piece + i;
    place.set(tag, t);
    g.ellOn(m, piece, at(t), mul(w, Math.max(2.4, r * 0.62)), mul(s, r), mul(u, r), 0.5, tag);
  }
  return m;
}
export function crystals(g: Fig, at: (t: number) => V3, rad: (t: number) => number, back: V3, n: number, from: number, till: number, size: number, piece = 'c'): void {
  const rose = g.sc.mat({ ramp: ROSE, crease: 0, paint: cubePaint(ROSE) });
  const vio = g.sc.mat({ ramp: VIOLET, crease: 0, paint: cubePaint(VIOLET) });
  for (let i = 0; i < n; i++) {
    const t = from + ((till - from) * i) / (n - 1);
    const w = norm(sub(at(Math.min(1, t + 0.03)), at(Math.max(0, t - 0.03))));
    const b = norm(sub(back, mul(w, dot3(back, w))), [0, 0, 1]);
    const s = cross(w, b);
    const o = norm(add(b, add(mul(s, (hash(i, 1, 3) - 0.5) * 1.5), mul(w, -0.55))));
    const long = size * (0.45 + 0.75 * Math.sin(Math.min(1, t) * Math.PI)) * (0.65 + 0.55 * hash(i, 2, 3));
    shard(g, i % 3 ? vio : rose, piece + i, add(at(t), mul(o, rad(t) * 0.7)), o, long, 1.1 + long * 0.1);
  }
}

export interface BwPose {
  /** The way its body lies, tail to neck: seven points (f, l, u). */
  spine: readonly V3[];
  /** Which way its mouth looks, how far it is open (0 a bud, 1 as wide as it goes). */
  look: V3;
  open: number;
  /** Which side its back is. */
  back: V3;
  /** Its mouth's size. */
  head: number;
  /** How far it turns its mouth to the eye, when it does not go away from it. */
  show: number;
  dead: number;
  swim?: boolean;
}
/** UP OUT OF THE WATER, scenting for him: its neck an S, its mouth three quarters on, high and small over it. */
export const BW_UP: BwPose = {
  spine: [[-2, 0, -26], [-6, 0, -12], [-13, 1, 4], [-17, 1, 20], [-10, 0, 34], [0, -1, 44], [8, -2, 55]],
  look: [1, -0.1, 0.2], open: 0.85, back: [-0.9, 0, 0.6], head: 0.82, show: 0.1, dead: 0,
};
/** SWIMMING: two high humps of it, its head and its tail under. */
export const BW_SWIM: BwPose = { ...BW_UP, spine: [[-46, 0, -12], [-35, 0, 6], [-24, 0, 5], [-14, 0, -8], [-2, 0, 9], [11, 0, 12], [24, 0, -13]], open: 0, back: [0, 0, 1], look: [1, 0, -0.6], show: 0, swim: true };
/** THE LEAP as it strikes: all of it one line behind its mouth. */
export const BW_LEAP: BwPose = { spine: [[-22, 0, 2], [-10, 0, 20], [4, 0, 34], [19, 0, 42], [34, 0, 44], [48, 0, 41], [61, 0, 34]], look: [1, 0, -0.12], open: 1, back: [0, 0, 1], head: 1.08, show: 0.22, dead: 0 };
export const BW_STRANDED: BwPose = { spine: [[-32, -9, 20], [-28, -3, 7], [-18, 6, 6.5], [-6, 3, 13], [5, -7, 7.5], [16, -5, 8], [24, 2, 17]], look: [0.7, 0.3, 0.6], open: 0.9, back: [0.1, -0.4, -1], head: 1, show: 0.25, dead: 0 };

const RAD = (t: number): number => (2.2 + 4.9 * Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.5)) * (t > 0.9 ? 1 - (t - 0.9) * 1.4 : 1);
const LIP = 4.6;
export const bwJaws = (Q: BwPose): V3 => add(Q.spine[Q.spine.length - 1], mul(norm(Q.look), 8));
export const bwChest = (Q: BwPose): V3 => Q.spine[3];

export function babyWorm(yaw: number, pose: Partial<BwPose> = {}, C: Canvas = BW_CANVAS): Drawn {
  const Q = { ...BW_UP, ...pose };
  const g = new Fig(yaw);
  const at = curve(Q.spine);
  const rad = Q.swim ? (t: number): number => 7 * Math.sin(Math.PI * (0.1 + 0.8 * t)) ** 0.5 : RAD;
  wormBody(g, at, rad, Q.swim ? 48 : 23, 'body', Q.dead, Q.swim ? 11 : 13);
  // (its tail: two small torn fins)
  const t0 = at(0);
  const tw = norm(sub(at(0), at(0.06)));
  const ts = norm(cross(tw, Q.back), [0, 1, 0]);
  const fin = g.sc.mat({ ramp: WET });
  for (const s of [1, -1]) g.tri(fin, 'fin', t0, add(t0, add(mul(tw, 9), mul(ts, s * 6))), add(t0, mul(tw, 4)), 0.7, 0.6);
  if (Q.swim) crystals(g, at, rad, Q.back, 5, 0.2, 0.8, 12);
  else crystals(g, at, RAD, Q.back, 11, 0.2, 0.9, 11);
  const eye = eyeOf(g);
  const look = eye[0] > 0 ? norm(add(norm(Q.look), mul(eye, Q.show))) : norm(Q.look);
  const M = flowerMats(g, WET, INNER);
  flower(g, M, { at: add(at(1), mul(look, LIP)), F: look, U: Q.back, r: 8.4 * Q.head, long: (12 + 8 * Q.open) * Q.head, open: Q.open, turn: 0.5, dead: Q.dead });
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead > 0.8 ? null : ENEMY_RIM);
}

// ------------------------------------------------------------------------------------------------ ITS MOVES
type Spine = BwPose['spine'];
const move = (S: Spine, by: V3): Spine => S.map((p) => add(p, by));
const UP: Clip<BwPose> = {
  frames: 48, loop: true,
  pose: (f) => {
    const a = (f / 48) * TAU;
    return { ...BW_UP, spine: BW_UP.spine.map((p, i): V3 => { const k = (i / 6) ** 1.6; return [p[0] + Math.sin(a - i * 0.5) * 5 * k, p[1] + Math.sin(a * 2 - i * 0.5) * 6 * k, p[2] + Math.sin(a * 2 - i * 0.8) * 1.6 * k]; }), open: 0.82 + 0.16 * Math.sin(a * 2), look: [1, -0.1 + 0.4 * Math.sin(a * 2 - 2.6), 0.2 + 0.15 * Math.sin(a)] };
  },
};
/** Swimming, 20 frames a wave: the two humps go back along it as it goes forward (so each stands nearly still over the floor). */
const SWIM: Clip<BwPose> = {
  frames: 20, loop: true,
  carry: (f) => [f * (3.4 * 39.19) / 30, 0],
  pose: (f) => {
    const a = (f / 20) * TAU;
    return { ...BW_SWIM, spine: Array.from({ length: 10 }, (_, i): V3 => [-64 + i * 12.4, 0, i > 8 ? -20 : i < 1 ? -18 : -8 + 27 * Math.sin(a + i * 1.26 + 1)]) };
  },
};
/** THE LEAP, 38 frames: it comes up bent back like a drawn bow, mouth spread, and is still a beat; shot out flat at his throat (its jaws
 *  there at frame 20); on over him in one arc, and into the water again. It is carried 92 of its own lengths by the end. */
export const BW_HIT = 20;
const LEAP: Clip<BwPose> = {
  frames: 38, hit: BW_HIT,
  pose: (() => {
    const T = BW_LEAP.spine;
    const k = keyed<BwPose>({ ...BW_UP, spine: move(BW_UP.spine, [0, 0, -78]), open: 0.4, head: 1.08 }, [
      [0, {}],
      [8, { spine: [[-2, 0, -50], [-5, 0, -36], [-9, 0, -20], [-11, 0, -5], [-7, 0, 9], [0, 0, 19], [7, 0, 28]], open: 0.7 }, easeOut],
      [15, { spine: [[4, 0, -34], [-2, 0, -18], [-12, 0, -4], [-24, 0, 10], [-33, 0, 25], [-33, 0, 41], [-24, 0, 53]], look: [0.8, 0, 0.45], open: 1, back: [-0.8, 0, -0.2] }],
      [18, { spine: [[5, 0, -32], [-2, 0, -16], [-14, 0, -3], [-28, 0, 10], [-38, 0, 25], [-38, 0, 42], [-28, 0, 54]] }],
      [20, { ...BW_LEAP }, easeIn],
      [23, { spine: [[2, 0, 28], [16, 0, 40], [31, 0, 47], [46, 0, 46], [60, 0, 40], [73, 0, 30], [83, 0, 17]], look: [0.8, 0, -0.6], open: 0.55 }, linear],
      [29, { spine: [[38, 0, 42], [54, 0, 40], [68, 0, 30], [79, 0, 16], [87, 0, 0], [92, 0, -17], [95, 0, -34]], look: [0.3, 0, -1], open: 0.2 }, linear],
      [34, { spine: [[80, 0, 15], [87, 0, 1], [91, 0, -14], [93, 0, -28], [94, 0, -40], [95, 0, -54], [95, 0, -68]], show: 0 }, linear],
      [37, { spine: move(T, [40, 0, -110]), open: 0 }, linear],
    ]);
    return (f) => { const q = k(f); return f > 9 && f < 18 ? { ...q, spine: q.spine.map((p, i): V3 => [p[0], p[1] + (f % 2 ? 0.5 : -0.5) * (i / 6), p[2]]) } : q; };
  })(),
};
const HURT: Clip<BwPose> = {
  frames: 12,
  pose: keyed<BwPose>(BW_UP, [[0, {}], [2, { spine: [[-2, 0, -26], [-6, 0, -12], [-15, 2, 3], [-24, 4, 16], [-27, 6, 30], [-24, 8, 43], [-15, 9, 52]], open: 1, look: [0.8, 0.5, 0.7] }, easeOut], [7, { spine: [[-2, 0, -26], [-5, 0, -12], [-10, 0, 4], [-12, -2, 19], [-5, -3, 31], [6, -4, 38], [16, -4, 45]], open: 0.6 }], [12, { ...BW_UP }]]),
};
/** CAUGHT ON THE SALT, beating: bent like a hoop one way, flung over, bent the other, off the floor between. Twice a round, never alike. */
const BEAT_A = BW_STRANDED.spine;
const BEAT_B: Spine = [[-28, 12, 5.5], [-20, 5, 14], [-9, -3, 19], [3, -4, 17], [13, 2, 8], [22, 8, 6.5], [27, 14, 9]];
const BEAT_C: Spine = [[-22, 15, 7], [-24, 3, 6], [-16, -6, 6.5], [-3, -6, 6.5], [10, -1, 7], [19, -8, 13], [21, -14, 24]];
const STRAND: Clip<BwPose> = {
  frames: 30, loop: true,
  pose: (() => {
    const k = keyed<BwPose>(BW_STRANDED, [
      [0, {}], [4, { spine: move(BEAT_B, [0, 0, 13]), look: [0.9, 0.6, 0.3], back: [0, 0.3, 1], open: 1 }, easeOut], [8, { spine: BEAT_C, look: [0.3, -0.7, 0.8], open: 0.7 }, easeIn], [14, { open: 1 }],
      [17, { spine: move(BEAT_B, [2, -3, 8]), look: [0.9, 0.4, 0.5] }, easeOut], [21, { ...BW_STRANDED, open: 0.6 }, easeIn], [30, { ...BW_STRANDED }],
    ]);
    return k;
  })(),
};
const DIE: Clip<BwPose> = {
  frames: 40,
  pose: (() => {
    const k = keyed<BwPose>(BW_STRANDED, [
      [0, { spine: move(BEAT_B, [0, 0, 10]), open: 1 }], [5, { spine: BEAT_C, look: [0.3, -0.7, 0.8] }, easeIn], [11, { spine: move(BEAT_B, [0, 0, -1]), look: [0.9, 0.5, 0.1], open: 0.8 }],
      [17, { spine: [[-30, 8, 4.5], [-21, 4, 5.5], [-10, -2, 6], [2, -4, 6.5], [13, -1, 6.5], [22, 4, 6.5], [29, 10, 6]], look: [0.8, 0.6, 0.1], open: 0.55 }], [40, {}],
    ]);
    // (its colour goes; then the water takes it)
    return (f) => { const q = k(f); return { ...q, dead: 0.95 * clamp01((f - 9) / 12), spine: move(q.spine, [0, 0, -easeIn(clamp01((f - 24) / 16)) * 15]) }; };
  })(),
};
export const BW_CLIPS = { stand: UP, walk: SWIM, attack: LEAP, hurt: HURT, die: DIE };
export const BW_MORE = { strand: STRAND };
/** As it is baked: where it breaks the water, the water's own dots. */
export function bwFrame(yaw: number, move: string, f: number, Q: BwPose): Px {
  const { px } = babyWorm(yaw, Q);
  const at = curve(Q.spine);
  if (move !== 'strand' && move !== 'die') for (let i = 1; i <= 40; i++) {
    const [a, b] = [at((i - 1) / 40), at(i / 40)];
    if (a[2] > 0 !== b[2] > 0) { const m = lerp3(a, b, 0.5); waterline(px, BW_CANVAS.ax, BW_CANVAS.ay, yaw, m[0] - 6, m[0] + 6, move === 'walk' ? 4 : 7, f + i); }
  }
  return px;
}
void smooth;
