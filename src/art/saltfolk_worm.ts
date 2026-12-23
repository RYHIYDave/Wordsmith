// THE SALT WORM'S YOUNG (small, in packs): as long as the hero is tall, pale and wet and half clear, so that the dark of its gut shows
// through it; its first crystals on its back; a mouth that opens like its mother's, a flower of five toothed leaves, far too big for it.
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { Fig, dot3, hash, mod, shadeOf } from './desert_kit';
import type { Canvas } from './desert_kit';
import { INNER, ROSE, VIOLET, cubePaint, flower, flowerMats, shard } from './saltfolk_kit';

export const BW_CANVAS: Canvas = { w: 260, h: 240, ax: 130, ay: 170 };
const WET: Ramp = ['#4a2c5c', '#9a7098', '#dcbcc4', '#fbeae2', '#ffffff'];
const GUT: Ramp = ['#3a1030', '#6e2444', '#b0506a', '#d88890', '#f4c0b8'];

export interface BwPose {
  /** The way its body lies, tail to neck: points (f, l, u). */
  spine: readonly V3[];
  /** Which way its mouth looks, how far it is open (0 a bud, 1 a flower), how far the flower is turned. */
  look: V3;
  open: number;
  turn: number;
  /** Which side its back is. */
  back: V3;
  fat: number;
  /** How far it turns its mouth to the eye, when it does not go away from it (0 not at all). */
  show?: number;
}
/** SWIMMING, the hump of it over the water: its back and its crystals, no more. */
export const BW_SWIM: BwPose = { spine: [[-34, 0, -12], [-22, 0, -3], [-9, 0, 7], [4, 0, 6], [15, 0, -4], [23, 0, -14]], look: [1, 0, -0.4], open: 0, turn: 0, back: [0, 0, 1], fat: 1 };
/** REARED OUT OF THE WATER, scenting for him, its mouth spread. (OUT OF THE WATER ITS MOUTH IS NEVER SHUT, and its neck never bare of
 *  crystals: pale, smooth and shut it is taken for something it is not.) */
export const BW_REAR: BwPose = { spine: [[-10, 0, -12], [-15, 2, 1], [-12, 5, 14], [-2, 4, 22], [6, -1, 30], [15, -4, 39]], look: [1, -0.2, 0.15], open: 0.92, turn: 0.5, back: [-0.8, 0, 0.8], fat: 1.0, show: 0.6 };
/** THE LEAP at its top: all of it out of the water, bent like a bow, its mouth thrown open down on him. */
export const BW_LEAP: BwPose = { spine: [[-39, 0, 9], [-29, 3, 25], [-15, 2, 38], [2, -1, 43], [18, -2, 40], [30, -1, 32]], look: [0.95, 0, -0.35], open: 1, turn: 0.5, back: [0, 0, 1], fat: 1.12, show: 0.75 };
/** CAUGHT OUT OF THE WATER: on its side, bent double, beating. */
export const BW_STRANDED: BwPose = { spine: [[-31, -9, 17], [-27, -3, 6], [-17, 6, 6.5], [-5, 3, 13], [5, -7, 7.5], [16, -5, 8], [22, 2, 17]], look: [0.6, 0.3, 0.75], open: 0.85, turn: 0.2, back: [0.1, -0.4, -1], fat: 1.12, show: 0.5 };

export function babyWorm(yaw: number, pose: Partial<BwPose> = {}, C: Canvas = BW_CANVAS): Drawn {
  const Q = { ...BW_SWIM, ...pose };
  const g = new Fig(yaw);
  const S = Q.spine;
  const n = S.length - 1;
  const at = (t: number): V3 => {
    const x = Math.max(0, Math.min(n - 1e-4, t * n));
    const i = Math.floor(x);
    const k = x - i;
    const p = (j: number): V3 => S[Math.max(0, Math.min(n, j))];
    return [0, 1, 2].map((c) => {
      const [a, b, d, e] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]];
      return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k ** 3);
    }) as unknown as V3;
  };
  const rad = (t: number): number => Q.fat * (2.2 + 4.9 * Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.5)) * (t > 0.9 ? 1 - (t - 0.9) * 1.6 : 1);
  const EYE = norm([1, -1, Math.SQRT2 * Math.tan(Math.PI / 6)]);
  const place = new Map<string, number>();
  const hide = g.sc.mat({ ramp: WET, crease: 0.5, paint: (h) => {
    const t = place.get(h.prim.tag ?? '');
    if (t === undefined) return null;
    // (half clear: where one looks straight into it, its gut, in beads; at its edges only light in wet skin)
    const k = dot3(h.n, EYE);
    if (h.nl > 0.9 && hash(Math.floor(h.x / 2), h.y, 2) < 0.7) return WET[4];
    if (k > 0.8 && mod(t * 13, 1) > 0.24) return shadeOf(GUT, h.tone - (k > 0.93 ? 0.6 : -0.6));
    return null;
  } });
  const N = 17;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const w = norm(sub(at(Math.min(1, t + 0.03)), at(Math.max(0, t - 0.03))));
    const s = norm(cross(w, Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0]));
    const u = cross(s, w);
    const r = rad(t);
    const tag = 'b' + i;
    place.set(tag, t);
    g.ellOn(hide, 'body', at(t), mul(w, Math.max(2.4, r * 0.62)), mul(s, r), mul(u, r), 0.5, tag);
  }
  // (its tail: two small torn fins)
  const t0 = at(0);
  const tw = norm(sub(at(0), at(0.06)));
  const ts = norm(cross(tw, Q.back), [0, 1, 0]);
  for (const s of [1, -1]) g.tri(hide, 'fin', t0, add(t0, add(mul(tw, 9), mul(ts, s * 6))), add(t0, mul(tw, 4)), 0.7, 0.6);
  // ITS FIRST CRYSTALS, biggest behind the neck
  const rose = g.sc.mat({ ramp: ROSE, crease: 0, paint: cubePaint(ROSE) });
  const vio = g.sc.mat({ ramp: VIOLET, crease: 0, paint: cubePaint(VIOLET) });
  for (let i = 0; i < 11; i++) {
    const t = 0.2 + 0.07 * i;
    const w = norm(sub(at(Math.min(1, t + 0.03)), at(t - 0.03)));
    const b = norm(sub(Q.back, mul(w, dot3(Q.back, w))));
    const s = cross(w, b);
    const o = norm(add(b, add(mul(s, (hash(i, 1, 3) - 0.5) * 1.5), mul(w, -0.55))));
    const long = (3.5 + 7 * Math.sin(Math.min(1, t) * Math.PI)) * (0.65 + 0.55 * hash(i, 2, 3));
    shard(g, i % 3 ? vio : rose, 'c' + i, add(at(t), mul(o, rad(t) * 0.7)), o, long, 1.1 + long * 0.1);
  }
  const M = flowerMats(g, WET, INNER);
  const e0 = at(1);
  const eye: V3 = [dot3(EYE, g.F), dot3(EYE, g.L), EYE[2]];
  const look = eye[0] > 0 ? norm(add(norm(Q.look), mul(eye, Q.show ?? 0))) : Q.look;
  // (its lips a little before the last ring, so that nothing of its neck stands in its throat)
  flower(g, M, { at: add(e0, mul(look, 5.2)), F: look, U: Q.back, r: 7.4 * Q.fat, long: 13 + 8 * Q.open, open: Q.open, turn: Q.turn });
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
}
