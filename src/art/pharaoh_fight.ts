// THE PHARAOH AS HE FIGHTS (art/pharaoh.ts is his first look; godot/scripts/pharaoh.gd plays him; tools/godot_pharaoh.ts bakes him).
// His body and his gold are pictures made here; HIS BANDS ARE NOT: they are laid live (pharaoh_band.gd), from the places told here.
// Lengths: a dot up; `f` toward where he faces, `l` to his left (the picture's right when he faces us), `u` up; 39.2 of them a tile.

import type { Ramp } from './kit';
import { FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { GOLD, INSIDE, KING_K, LAPIS, LINEN, MALACHITE, OCHRE, bend, face, hand, ribbon, sunDisc, ways, wound } from './pharaoh';
import { viewOf } from './skin';
import type { Stage } from './skin';

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const D = Math.PI / 180;

export interface Grip { at: V3; to: V3; palm: V3; open: number; hint: V3 }
export interface KingAs {
  /** 0 seated, 1 on his feet. */
  up: number;
  hip: V3;
  chest: V3;
  /** The head's place from the neck, its nod (forward) and its tilt (to his left), degrees. */
  head: V3;
  nod: number;
  tilt: number;
  mouth: number;
  /** His shoulders turned to his left (degrees): his right one comes forward. */
  twist: number;
  /** His right hand and his left. */
  hands: readonly [Grip, Grip];
  feet: readonly [V3, V3];
  /** His breast pulled open, and nobody in it: how far. */
  open: number;
}
/** Where his breast is torn open: a hollow this wide and deep, from the throat to the belt. */
const SLIT = { at: [13, 0, -7] as V3, r: [20, 12.5, 22] as V3 };
const SIT: KingAs = { up: 0, hip: [-9, 0, 40], feet: [[24, -11, 4.4], [24, 11, 4.4]], chest: [-6, 0, 83], head: [3, 0, 26], nod: 2, tilt: 0, mouth: 0, twist: 0, open: 0, hands: [-1, 1].map((s): Grip => ({ at: [9, s * 27, 52], to: [1, 0, -0.55], palm: [0, 0, -1], open: 0.75, hint: [-0.7, s * 0.9, 0] })) as unknown as readonly [Grip, Grip] };
const G = (at: V3, to: V3, palm: V3, open: number, hint: V3): Grip => ({ at, to, palm, open, hint });
const [RR, RL] = SIT.hands;
const HELD: readonly [Grip, Grip] = [G([24, -17, 80], [0.3, 0.85, -0.1], [-0.8, 0.3, 0.2], 0, [-0.4, -1, 0.1]), G([42, 22, 74], [0.3, 0.85, -0.1], [-0.8, 0.3, 0.3], 0, [-0.2, 0.7, -0.9])];
const STAND = { up: 1, hip: [-3, 0, 61] as V3, chest: [-3, 0, 103] as V3, feet: [[16, -31, 4.4], [2, 31, 4.4]] as readonly [V3, V3] };
const limp = (s: number, u = 56): Grip => G([8, s * 27, u], [0.2, 0, -1], [0.2, -s, 0], 0.55, [-0.6, s, 0]);
/** HIS POSES. */
export const KING = {
  sit: SIT,
  sit2: { ...SIT, chest: [-7.4, 0, 84.6], head: [2.6, 0.6, 26.4], nod: 0, tilt: 2.5, hands: [RR, { ...RL, open: 0.45 }] },
  // the whip: the arm flung back over his shoulder; and all of him thrown after it
  back: { ...SIT, chest: [-11, 4, 81], head: [3, -2, 26], nod: -4, tilt: -9, twist: -30, hands: [{ ...RR, open: 0.2 }, G([-10, 58, 130], [-0.5, 0.5, 0.8], [0.6, 0, 0.5], 0, [-0.2, 1, -0.5])] },
  back2: { ...SIT, chest: [-17, -12, 87], head: [2, -3, 26], nod: -8, tilt: -13, twist: -40, mouth: 0.3, hands: [{ ...RR, open: 0 }, G([-26, 44, 140], [-0.7, 0.5, 0.5], [0.6, 0, 0.5], 0, [-0.2, 1, -0.4])] },
  crack: { ...SIT, hip: [0, 6, 42], chest: [23, 27, 70], head: [9, 4, 24], nod: 6, tilt: 11, twist: 22, mouth: 0.6, hands: [G([-8, -30, 76], [-0.5, -0.8, 0.1], [0, 0, -1], 0.9, [-0.6, -0.7, 0.8]), G([84, 66, 56], [0.8, 0.62, -0.3], [0, 0, -1], 0.15, [0, 0.4, 0.9])], feet: [[12, -14, 4.4], [40, 22, 4.4]] },
  // the two that sweep: his arms thrown wide and high, and swept in across him
  wide: { ...SIT, chest: [-17, 0, 90], nod: -9, mouth: 0.4, hands: [G([2, -45, 140], [0, -0.4, 1], [0.8, 0.4, 0], 0.9, [0.1, -0.7, -1]), G([2, 45, 140], [0, 0.4, 1], [0.8, -0.4, 0], 0.9, [0.1, 0.7, -1])] },
  cross: { ...SIT, hip: [2, 0, 42], chest: [29, 0, 65], head: [11, 0, 21], nod: 17, mouth: 0.2, hands: [G([68, 5, 82], [0.6, 0.8, -0.2], [-0.4, 0.4, -0.7], 0.3, [0, -1, 0.2]), G([72, -5, 93], [0.6, -0.8, -0.2], [-0.4, -0.4, -0.7], 0.3, [0, 1, 0.3])] },
  part: { ...SIT, chest: [8, 0, 79], nod: 4, hands: [G([30, -36, 92], [0.7, -0.3, 0], [0, 0.3, -1], 0.8, [-0.3, -1, 0.2]), G([30, 36, 92], [0.7, 0.3, 0], [0, -0.3, -1], 0.8, [-0.3, 1, 0.2])] },
  // the catch: thrown from low, and hauled on with both fists
  low: { ...SIT, chest: [-6, 8, 80], tilt: 7, nod: 6, twist: -26, hands: [RR, G([-14, 50, 60], [-0.4, 0.5, -0.8], [0.5, 0, 0.6], 0.1, [-0.8, 0.6, 0.2])] },
  thrown: { ...SIT, chest: [9, 5, 80], head: [6, 3, 25], nod: 4, tilt: 7, twist: 18, mouth: 0.3, hands: [RR, G([66, 42, 84], [0.8, 0.5, 0.2], [0.1, -0.5, 0.8], 1, [0, 0.5, -0.9])] },
  reach: { ...SIT, chest: [5, 0, 80], head: [5, 1, 25], nod: 7, tilt: 3, twist: 8, hands: [{ ...HELD[0], at: [44, 0, 82] }, { ...HELD[1], at: [62, 26, 74] }], feet: [[30, -15, 4.4], [34, 17, 4.4]] },
  haul: { ...SIT, chest: [-11, -13, 79], head: [1, -3, 25], nod: -5, tilt: -13, twist: -10, mouth: 0.45, hands: HELD, feet: [[30, -15, 4.4], [34, 17, 4.4]] },
  freed: { ...SIT, chest: [-15, -5, 79], head: [-1, -2, 26], nod: -20, tilt: -12, mouth: 0.8, hands: [G([4, -36, 126], [0, -0.4, 1], [0.8, 0.2, 0], 1, [0, -0.7, -1]), G([12, 38, 134], [0, 0.4, 1], [0.8, -0.2, 0], 1, [0, 0.7, -1])] },
  // the throw: his right hand lifts it up, and brings it over
  lift: { ...SIT, chest: [-9, -3, 85], head: [3, -1, 26], nod: -7, tilt: -8, twist: 24, mouth: 0.2, hands: [G([-6, -40, 142], [0, -0.2, 1], [0.8, 0.3, 0.2], 0.35, [-0.3, -1, -0.4]), RL] },
  hurl: { ...SIT, chest: [13, -3, 78], head: [8, -2, 25], nod: 7, tilt: -8, twist: -20, mouth: 0.6, hands: [G([68, -36, 70], [0.8, -0.3, -0.4], [0, 0.2, -1], 1, [0, -0.5, 0.9]), RL] },
  // the light gone from him: he hangs in his own bandages
  sag: { ...SIT, chest: [0, 8, 75], head: [9, 11, 17], nod: 19, tilt: 34, hands: [G([20, -30, 30], [0.35, -0.1, -1], [0.3, 0.8, 0.2], 0.55, [-0.5, -0.9, 0.2]), G([30, 39, 28], [0.35, 0.2, -1], [0.3, -0.8, 0.2], 0.55, [-0.4, 0.9, 0.2])] },
  sag2: { ...SIT, chest: [2, 7, 73], head: [11, 10, 15], nod: 23, tilt: 29, hands: [G([21, -29, 27], [0.3, 0, -1], [0.3, 0.8, 0.2], 0.5, [-0.5, -0.9, 0.2]), G([31, 38, 25], [0.3, 0.1, -1], [0.3, -0.8, 0.2], 0.5, [-0.4, 0.9, 0.2])] },
  struck: { ...SIT, chest: [-12, -4, 78], head: [2, -5, 24], nod: -14, tilt: -20, twist: 20, mouth: 0.7, hands: [G([10, -42, 50], [0.4, -0.6, -0.6], [0.3, 0.8, 0.2], 0.9, [-0.5, -0.9, 0.3]), G([22, 52, 54], [0.4, 0.7, -0.5], [0.3, -0.8, 0.2], 0.9, [-0.4, 0.9, 0.3])] },
  // borne up off his throne by his own bands, his feet hanging; set down
  heavy: { ...SIT, chest: [2, 0, 84], head: [4, 0, 26], nod: 9, hands: [{ ...RR, open: 0.3 }, { ...RL, open: 0.3 }] },
  borne: { ...SIT, ...STAND, chest: [-4, 0, 102], head: [3, 0, 25], nod: 15, hands: [limp(-1), limp(1)], feet: [[8, -8, -7], [0, 9, -11]] },
  down: { ...SIT, ...STAND, hip: [-7, 0, 52], chest: [4, 0, 92], head: [6, 0, 24], nod: 18, hands: [limp(-1, 44), limp(1, 44)] },
  // THE GREAT MOMENT: both hands into his breast; he strains; it is torn open
  clutch: { ...SIT, ...STAND, hip: [-4, 0, 57], chest: [-1, 0, 98], head: [5, 0, 25], nod: 12, hands: [G([17, -8, 104], [0.1, 0.8, -0.5], [-1, 0, 0], 0.2, [-0.1, -1, 0.3]), G([17, 8, 98], [0.1, -0.8, -0.5], [-1, 0, 0], 0.2, [-0.1, 1, 0.3])] },
  strain: { ...SIT, ...STAND, hip: [-8, 0, 51], chest: [5, 0, 90], head: [9, 0, 21], nod: 30, tilt: 5, mouth: 0.3, open: 0.12, hands: [G([25, -12, 94], [0.1, 0.5, -0.4], [-1, 0, 0], 0, [-0.1, -1, 0.6]), G([25, 12, 88], [0.1, -0.5, -0.4], [-1, 0, 0], 0, [-0.1, 1, 0.6])] },
  tear: { ...SIT, up: 1, hip: [-3, 0, 61], chest: [-4, 0, 102], head: [-1, 0, 27], nod: -15, tilt: -6, mouth: 1, open: 1, hands: [G([26, -36, 114], [0.35, -0.75, 0.35], [-0.5, -0.5, -0.6], 0, [-0.3, -0.75, 1]), G([26, 37, 106], [0.35, 0.8, 0.25], [-0.5, 0.5, -0.6], 0, [-0.3, 0.75, 1])], feet: STAND.feet },
  tear2: { ...SIT, up: 1, hip: [-5, 0, 62], chest: [-9, 0, 104], head: [-3, 0, 27], nod: -21, tilt: 4, mouth: 0.75, open: 1.08, hands: [G([20, -43, 118], [0.25, -0.85, 0.35], [-0.5, -0.5, -0.6], 0, [-0.3, -0.75, 1]), G([20, 44, 110], [0.25, 0.9, 0.25], [-0.5, 0.5, -0.6], 0, [-0.3, 0.75, 1])], feet: STAND.feet },
  // THE GREAT BLOW, come together out of the whirl: both fists over his head, bent back like a bow; and down with all of him
  over: { ...SIT, up: 1, hip: [-4, 0, 65], chest: [-15, 0, 108], head: [-2, 0, 27], nod: -18, mouth: 1, hands: [G([-20, -9, 178], [-0.4, 0.15, 0.8], [0.2, 1, 0], 0, [0.2, -1, 0.2]), G([-20, 9, 178], [-0.4, -0.15, 0.8], [0.2, -1, 0], 0, [0.2, 1, 0.2])], feet: STAND.feet },
  over2: { ...SIT, up: 1, hip: [-7, 0, 66], chest: [-22, 0, 107], head: [-3, 0, 27], nod: -24, mouth: 1, hands: [G([-38, -9, 172], [-0.7, 0.15, 0.6], [0.2, 1, 0], 0, [0.2, -1, 0.2]), G([-38, 9, 172], [-0.7, -0.15, 0.6], [0.2, -1, 0], 0, [0.2, 1, 0.2])], feet: STAND.feet },
  slam: { ...SIT, up: 1, hip: [-14, 0, 47], chest: [27, 0, 71], head: [15, 0, 15], nod: 26, mouth: 1, hands: [G([74, -8, 12], [0.6, 0.1, -0.8], [-0.8, 0.4, -0.4], 0, [0, -1, 0.8]), G([74, 8, 12], [0.6, -0.1, -0.8], [-0.8, -0.4, -0.4], 0, [0, 1, 0.8])], feet: [[20, -30, 4.4], [6, 30, 4.4]] },
} satisfies Record<string, KingAs>;
type Pose = keyof typeof KING;
/** Between two poses, `k` of the way. */
export function between(a: KingAs, b: KingAs, k: number): KingAs {
  const n = (x: number, y: number): number => x + (y - x) * k;
  const g = (p: Grip, q: Grip): Grip => ({ at: lerp3(p.at, q.at, k), to: lerp3(p.to, q.to, k), palm: lerp3(p.palm, q.palm, k), open: n(p.open, q.open), hint: lerp3(p.hint, q.hint, k) });
  return { up: n(a.up, b.up), hip: lerp3(a.hip, b.hip, k), chest: lerp3(a.chest, b.chest, k), head: lerp3(a.head, b.head, k), nod: n(a.nod, b.nod), tilt: n(a.tilt, b.tilt), mouth: n(a.mouth, b.mouth), twist: n(a.twist, b.twist), open: n(a.open, b.open), hands: [g(a.hands[0], b.hands[0]), g(a.hands[1], b.hands[1])], feet: [lerp3(a.feet[0], b.feet[0], k), lerp3(a.feet[1], b.feet[1], k)] };
}
type Ease = 'io' | 'in' | 'out' | 'over';
const EASE: Record<Ease, (t: number) => number> = { io: (t) => t * t * (3 - 2 * t), in: (t) => t * t * t, out: (t) => 1 - (1 - t) ** 3, over: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 };
/** HIS MOVES: [seconds, pose, how it goes there]; pictures a second (`fast`: from, to, that many instead). `fists`: he holds a band. */
export const CLIPS: Record<string, { keys: [number, Pose, Ease?][]; fps: number; fast?: [number, number, number]; fists?: ('right' | 'left')[] }> = {
  rest: { fps: 9, keys: [[0, 'sit'], [1.4, 'sit2'], [2.8, 'sit']] },
  whip: { fps: 18, fast: [1.0, 1.24, 40], fists: ['left'], keys: [[0, 'sit'], [0.5, 'back'], [1.0, 'back2'], [1.12, 'crack', 'in'], [1.6, 'crack'], [2.5, 'sit']] },
  sweep: { fps: 18, fast: [1.0, 1.5, 28], keys: [[0, 'sit'], [0.6, 'wide'], [1.0, 'wide'], [1.42, 'cross', 'io'], [1.8, 'cross'], [2.15, 'part'], [2.6, 'sit']] },
  cast: { fps: 18, fast: [0.7, 0.9, 36], fists: ['left'], keys: [[0, 'sit'], [0.45, 'low'], [0.7, 'low'], [0.82, 'thrown', 'in'], [1.1, 'thrown'], [1.4, 'reach']] },
  heave: { fps: 18, fists: ['right', 'left'], keys: [[0, 'reach'], [0.2, 'haul', 'in'], [0.5, 'haul'], [0.95, 'reach']] },
  freed: { fps: 18, keys: [[0, 'haul'], [0.16, 'freed', 'out'], [0.5, 'freed'], [0.85, 'part'], [1.2, 'sit']] },
  hurl: { fps: 18, fast: [1.05, 1.25, 36], keys: [[0, 'sit'], [0.6, 'lift'], [1.05, 'lift'], [1.17, 'hurl', 'in'], [1.6, 'hurl'], [2.4, 'sit']] },
  slump: { fps: 18, keys: [[0, 'sit'], [0.14, 'struck', 'out'], [0.7, 'sag2', 'in'], [1.0, 'sag']] },
  sag: { fps: 9, keys: [[0, 'sag'], [1.1, 'sag2'], [2.2, 'sag']] },
  flinch: { fps: 24, keys: [[0, 'sag'], [0.08, 'struck', 'out'], [0.4, 'sag']] },
  wake: { fps: 18, keys: [[0, 'sag'], [0.5, 'struck'], [1.0, 'sit']] },
  rise: { fps: 18, keys: [[0, 'sit'], [0.4, 'heavy'], [1.1, 'borne'], [2.0, 'borne'], [2.2, 'down', 'out'], [2.6, 'clutch']] },
  blow: { fps: 18, fast: [1.0, 1.2, 40], keys: [[0, 'over'], [1.0, 'over2'], [1.12, 'slam', 'in'], [2.0, 'slam'], [2.5, 'strain']] },
  tear: { fps: 18, fast: [0.9, 1.06, 50], keys: [[0, 'clutch'], [0.9, 'strain', 'in'], [1.0, 'tear2', 'out'], [1.2, 'tear'], [1.6, 'tear2'], [2.1, 'tear'], [2.6, 'tear2']] },
};
export function clip(name: string): { t: number; as: KingAs }[] {
  const c = CLIPS[name], end = c.keys[c.keys.length - 1][0], out: { t: number; as: KingAs }[] = [];
  for (let t = 0; t < end - 1e-6; t += 1 / (c.fast && t >= c.fast[0] - 1e-6 && t < c.fast[1] ? c.fast[2] : c.fps)) {
    if (c.fast && out.length && out[out.length - 1].t < c.fast[0] - 1e-6 && t > c.fast[0]) t = c.fast[0];
    let i = 0;
    while (i < c.keys.length - 2 && c.keys[i + 1][0] <= t + 1e-6) i++;
    const [t0, a] = c.keys[i], [t1, b, e] = c.keys[i + 1];
    out.push({ t, as: between(KING[a], KING[b], EASE[e ?? 'io']((t - t0) / (t1 - t0))) });
  }
  out.push({ t: end, as: KING[c.keys[c.keys.length - 1][1]] });
  return out;
}
export const SEEN_AS = { w: 420, h: 380, ax: 210, ay: 300 } as const;
export interface Made { d: Drawn; at: Record<string, V3> }

/** THE KING in one of his poses; and where his bands come from. */
export function king(as: KingAs, size: { w: number; h: number; ax: number; ay: number } = SEEN_AS): Made {
  const k = KING_K, up = as.up > 0.45, open = as.open > 0.02;
  const sc = new Sculpt();
  const { F, L, P: P0 } = ways(0);
  const P = (f: number, l: number, u: number): V3 => P0(f * k, l * k, u * k);
  const V = (v: V3): V3 => P(v[0], v[1], v[2]);
  const W = (v: V3): V3 => P0(v[0], v[1], v[2]);
  const loc = (p: V3): V3 => [dot(p, F) / k, dot(p, L) / k, p[2] / k];
  const A = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(F, rf * k), mul(L, rl * k), [0, 0, ru * k]];
  const hip = as.hip, chest = as.chest;
  // the trunk's own way up, from his hips to his breast; its side
  const ax0 = norm(sub(chest, hip));
  const T = W(ax0);
  const tw = as.twist * D;
  const TL0 = add(mul(L, Math.cos(tw)), mul(F, -Math.sin(tw)));
  const TL = norm(sub(TL0, mul(T, dot(TL0, T))));
  const TF = cross(TL, T);
  const B = (f: number, l: number, u: number): V3 => add(V(chest), add(mul(TF, f * k), add(mul(TL, l * k), mul(T, u * k))));
  const BA = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(TF, rf * k), mul(TL, rl * k), mul(T, ru * k)];
  const R3 = SLIT.r.map((r, i) => (i === 2 ? r * Math.min(1, 0.6 + 0.4 * as.open) : r * as.open)) as unknown as V3;
  const inB = (p: V3): V3 => { const q = sub(p, V(chest)); return [dot(q, TF) / k, dot(q, TL) / k, dot(q, T) / k]; };

  const turns = wound((h) => inB(h.p)[2], (h) => Math.atan2(inB(h.p)[1], inB(h.p)[0] + 14) * 0.9, 5.6, 11);
  const linen = sc.mat({
    ramp: LINEN,
    crease: 0.4,
    paint: (h) => {
      if (open) {
        const q = inB(h.p);
        if (q.reduce((v, c, i) => v + ((c - SLIT.at[i]) / (R3[i] + 0.7)) ** 2, 0) < 1) {
          // (the back of his own wrappings, from within)
          const t = (q[2] + q[1] * 0.3 + 60) / 4.2;
          return t - Math.floor(t) < 0.3 ? '#0c0818' : INSIDE[clamp(h.tone - 1, 0, 2)];
        }
      }
      return turns(h);
    },
  });
  const limb = (a: V3, b: V3, seed: number): number => {
    const d = norm(sub(b, a));
    const ref = norm(cross(d, Math.abs(d[2]) > 0.8 ? L : [0, 0, 1]));
    const o = cross(d, ref);
    return sc.mat({ ramp: LINEN, crease: 0.35, paint: wound((h) => dot(sub(h.p, a), d) / k, (h) => Math.atan2(dot(sub(h.p, a), ref), dot(sub(h.p, a), o)) / Math.PI, 4.8, seed) });
  };
  const gold = sc.mat({ ramp: GOLD, crease: 0.3 });

  // THE TRUNK: a cage of ribs and no belly
  sc.ell(linen, 'body', V([hip[0], hip[1], hip[2] + 2]), A(6.8, 10.6, 8), 4);
  sc.cone(linen, 'body', V([hip[0], hip[1], hip[2] + 4]), B(-1.5, 0, -13), 5.6 * k, 6.4 * k, 6 * k);
  sc.ell(linen, 'body', B(0, 0, -3), BA(8.6 + 1.9 * as.open, 13 + 3 * as.open, 14.5 + 2.5 * as.open), 7 * k);
  sc.cone(linen, 'body', B(0, -15.5, 8), B(0, 15.5, 8), 4.6 * k, 4.6 * k, 7 * k);
  if (open) {
    // (cut open from the throat to the belt: the back of his own wrappings, from within, and a glow far down)
    sc.ell(linen, 'body', B(...SLIT.at), BA(...R3), 0.8 * k, { carve: true });
  }

  // THE COLLAR: rows of the four colours, lying on his shoulders
  const collar = sc.mat({
    ramp: GOLD,
    crease: 0.2,
    paint: (h) => {
      const [f, l, u] = inB(h.p);
      const r = Math.hypot(l * 0.9, (u - 15) * 1.15, (f - 1) * 0.8);
      const i = Math.floor(r / 3.1), v = r / 3.1 - i;
      if (v < 0.26) return GOLD[clamp(h.tone, 1, 4)];
      const a = Math.atan2(l, 18 - u);
      if (i % 2 === 0 && Math.floor(a * r * 0.42 + 40) % 2) return GOLD[clamp(h.tone, 1, 4)];
      return [GOLD, LAPIS, OCHRE, LAPIS, MALACHITE, LAPIS, GOLD][i % 7][clamp(h.tone, 1, 4)];
    },
  });
  sc.ell(collar, 'collar', B(2.6, 0, 6.5 + 2.5 * as.open), BA(9, 18.5, 10.5 - 1.5 * as.open), 0);
  if (open) sc.ell(collar, 'collar', B(12, 0, -3), BA(18 * as.open, 9.5 * as.open, 14), 0.5 * k, { carve: true });
  const belt = sc.mat({ ramp: GOLD, paint: (h) => (Math.floor((loc(h.p)[1] + 60) / 3) % 3 === 0 ? LAPIS[clamp(h.tone, 1, 3)] : null) });
  sc.ell(belt, 'belt', V([hip[0] + 0.4, hip[1], hip[2] + 8]), A(7.8, 9.8, 2.6), 0);

  // HIS LEGS
  ([-1, 1] as const).forEach((s, i) => {
    const h0 = V([hip[0], hip[1] + s * 6.4, hip[2]]);
    const ank = V(as.feet[i]);
    const len = up ? 38 : 36;
    const knee = bend(h0, ank, len * k, len * k, add(F, mul(L, s * (up ? 0.6 : 0.22))));
    sc.cone(limb(h0, knee, 20 + s), `leg${s}`, h0, knee, 5.2 * k, 3.7 * k, 2);
    sc.cone(limb(knee, ank, 30 + s), `leg${s}`, knee, ank, 3.9 * k, 2.7 * k, 1);
    sc.cone(gold, `foot${s}`, add(ank, [0, 0, -1.6 * k]), add(ank, add(mul(F, 11 * k), add(mul(L, s * 3 * k), [0, 0, -2 * k]))), 2.9 * k, 2 * k, 1);
    sc.cone(gold, `anklet${s}`, lerp3(knee, ank, 0.8), lerp3(knee, ank, 0.93), 3.7 * k, 3.7 * k, 0);
  });
  // HIS KILT: pleated, a gold hem
  const lowU = up ? hip[2] - 29 : hip[2] - 9;
  const kilt = sc.mat({
    ramp: LINEN,
    crease: 0.3,
    paint: (h) => {
      const [f, l, u] = loc(h.p);
      if (up ? u < lowU + 4 + Math.abs(l) * 0.1 : f > 24) return (Math.floor((l + 60) / 3.2) % 3 === 0 ? LAPIS : GOLD)[clamp(h.tone, 1, 4)];
      const q = (up ? l / (0.55 + (hip[2] + 6 - u) * 0.016) : l) / 3 + 40;
      return q - Math.floor(q) < 0.3 ? LINEN[clamp(h.tone - 2, 0, 4)] : null;
    },
  });
  if (up) for (const q of [-1, -0.5, 0, 0.5, 1]) sc.cone(kilt, 'kilt', P(hip[0], q * 3, hip[2] + 4), P(hip[0] + 5, q * 15, lowU - 8), 8.4 * k, 9 * k, 8 * k, { cuts: [{ n: [0, 0, -1] as V3, o: -lowU * k }] });
  else sc.box(kilt, 'kilt', V([hip[0] + 18, hip[1], hip[2] + 3]), [mul(norm(add(F, [0, 0, 0.06])), 18.5 * k), mul(L, 16.5 * k), [0, 0, 6.4 * k]], 5 * k, 0);

  // HIS ARMS: far too long
  const at: Record<string, V3> = {};
  ([-1, 1] as const).forEach((s, i) => {
    const g = as.hands[i];
    const a = B(0, s * 19, 8);
    const la = 34 * k, lb = 35 * k;
    const e = bend(a, V(g.at), la, lb, W(g.hint));
    const w = add(e, mul(norm(sub(V(g.at), e)), Math.min(lb, Math.hypot(...sub(V(g.at), e)))));
    sc.ell(gold, `pad${s}`, add(a, [0, 0, 1.5 * k]), BA(5.6, 6.2, 4.6), 0);
    sc.cone(limb(a, e, 40 + s), `arm${s}`, a, e, 4.2 * k, 3.3 * k, 1);
    sc.cone(limb(e, w, 50 + s), `arm${s}`, e, w, 3.4 * k, 2.6 * k, 1);
    sc.cone(gold, `cuff${s}`, lerp3(e, w, 0.6), lerp3(e, w, 0.9), 4.1 * k, 3.6 * k, 0);
    at[s < 0 ? 'right' : 'left'] = hand(sc, gold, `hand${s}`, w, W(norm(g.to)), W(norm(g.palm)), g.open, s < 0 ? 1 : -1, k * 1.3);
    at[s < 0 ? 'rcuff' : 'lcuff'] = lerp3(e, w, 0.6);
    if (open) {
      // (the breast of his wrappings in his fist, drawn out from its edge)
      const flap = sc.mat({ ramp: LINEN, crease: 0.3, paint: (h: Hit) => { const q = dot(sub(h.p, a), T) / k / 5 + 9; const v = q - Math.floor(q); return LINEN[clamp(h.tone - (v < 0.3 ? 1 : 0), 1, 4)]; } });
      const fist = at[s < 0 ? 'right' : 'left'];
      sc.tri(flap, `flap${s}`, B(6, s * 10.5 * as.open, 7), B(7.5, s * 11 * as.open, -13), fist, 1.1 * k, 1.5);
      sc.tri(flap, `flap${s}`, B(7.5, s * 11 * as.open, -13), B(4.5, s * 8 * as.open, -23), add(fist, mul(T, -4 * k)), 1.0 * k, 1.5);
    }
  });
  at.back = B(-9, 0, 4);
  at.chest = B(0, 0, 0);
  at.skull = [0, 0, 0];

  // HIS HEAD: the striped cloth, the face, the disc
  const hu = norm(add([0, 0, 1], add(mul(F, Math.tan(as.nod * D)), mul(L, Math.tan(as.tilt * D)))));
  const hl = norm(sub(L, mul(hu, dot(L, hu))));
  const hf = cross(hl, hu);
  const neck = B(1, 0, 15);
  const H = add(neck, V(as.head));
  const h3 = (f: number, l: number, u: number): V3 => add(H, add(mul(hf, f * k), add(mul(hl, l * k), mul(hu, u * k))));
  sc.cone(linen, 'neck', B(1, 0, 9), h3(-3, 0, -10), 4.4 * k, 3.8 * k, 4 * k);
  const hood = sc.mat({
    ramp: LAPIS,
    crease: 0.25,
    paint: (h) => {
      const v = sub(h.p, H);
      const u = dot(v, hu) / k, l = Math.abs(dot(v, hl) / k);
      const q = (u > 6 ? u * 0.55 + l * 0.9 : u + l * 0.35) / 3.5;
      return q - Math.floor(q) < 0.46 ? GOLD[clamp(h.tone, 1, 4)] : null;
    },
  });
  sc.ell(hood, 'hood', h3(-4, 0, 9), [mul(hf, 11 * k), mul(hl, 13.5 * k), mul(hu, 16 * k)], 0);
  for (const s of [1, -1]) {
    sc.tri(hood, 'hood', h3(-3, s * 9, 18), h3(-4, s * 21, -17), h3(-2, s * 8, -17), 2.4 * k, 4);
    if (as.open < 0.5) sc.box(hood, `lap${s}`, h3(5, s * 11, -26), [mul(hf, 1.7 * k), mul(hl, 3.7 * k), mul(hu, 11 * k)], 1.2, 2);
  }
  sc.cone(gold, 'brow', h3(4.6, -11, 15.5), h3(4.6, 11, 15.5), 1.7 * k, 1.7 * k, 0);
  sc.cone(gold, 'brow', h3(6.4, 0, 16), h3(9.5, 0, 22), 1.5 * k, 1.0 * k, 1);
  face(sc, h3(4, 0, -1), hf, hl, hu, k, false, as.mouth);
  for (const s of [1, -1]) {
    sc.cone(gold, 'horn', h3(-1, s * 4, 24), h3(-1, s * 12.5, 30), 1.8 * k, 1.6 * k, 1);
    sc.cone(gold, 'horn', h3(-1, s * 12.5, 30), h3(-1, s * 15.5, 41), 1.6 * k, 1.1 * k, 1.4);
    sc.cone(gold, 'horn', h3(-1, s * 15.5, 41), h3(-1, s * 13, 53), 1.1 * k, 0.5 * k, 1);
  }
  at.skull = h3(0, 0, 25);
  at.disc = h3(0, 0, 38);
  sunDisc(sc, at.disc, hf, hl, hu, k);
  return { d: draw(sc, 'front', size.ax, size.ay, size), at: Object.fromEntries(Object.entries(at).map(([n, p]) => [n, [dot(p, F), dot(p, L), p[2]] as V3])) };
}

// ---------------------------------------------------------------------------------------------------------------------------
// UNWOUND: what is left of him, each by itself. Their middles are the pictures' own.

export const PART = { w: 300, h: 300, ax: 150, ay: 150 } as const;
/** The gold face alone, `yaw` turned to its left, `nod` forward, laughing by `mouth`; nothing behind it. */
export function mask(yaw: number, nod: number, tilt: number, mouth: number): Drawn {
  const sc = new Sculpt();
  const { F, L } = ways(yaw);
  const hu = norm(add([0, 0, 1], add(mul(F, Math.tan(nod * D)), mul(L, Math.tan(tilt * D)))));
  const hl = norm(sub(L, mul(hu, dot(L, hu))));
  const hf = cross(hl, hu);
  const K = KING_K * 2.5;
  face(sc, mul(hu, 4 * K), hf, hl, hu, K, true, mouth, false);
  // (the band of his brow, broken off at either side, and the cobra on it)
  const gold = sc.mat({ ramp: GOLD, crease: 0.2 });
  const p = (f: number, l: number, u: number): V3 => add(mul(hu, (4 + u) * K), add(mul(hf, f * K), mul(hl, l * K)));
  sc.cone(gold, 'brow', p(5, -9, 13), p(8.2, 0, 13.6), 1.0 * K, 1.5 * K, 0);
  sc.cone(gold, 'brow', p(8.2, 0, 13.6), p(5, 9, 13), 1.5 * K, 1.0 * K, 0);
  sc.cone(gold, 'cobra', p(8, 0, 14), p(9.5, 0, 21), 1.6 * K, 1.9 * K, 1);
  sc.cone(gold, 'cobra', p(9.5, 0, 21), p(12.5, 0, 23), 1.5 * K, 0.9 * K, 1);
  return draw(sc, 'front', PART.ax, PART.ay, PART);
}
/** A hand alone, its cuff of gold, cut clean and dark at the wrist. */
export function loose(to: V3, palm: V3, open: number, thumb: 1 | -1): Drawn {
  const sc = new Sculpt();
  const { P } = ways(0);
  const K = KING_K * 3.1;
  const d = norm(P(...to)), n = norm(P(...palm));
  const gold = sc.mat({ ramp: GOLD, crease: 0.22 });
  const w = mul(d, -6 * K);
  hand(sc, gold, 'hand', w, d, n, open, thumb, K);
  const band = sc.mat({ ramp: LAPIS, paint: (h) => { const q = dot(sub(h.p, w), d) / K; return Math.floor((q + 40) / 1.7) % 2 ? GOLD[clamp(h.tone, 1, 4)] : null; } });
  sc.cone(band, 'cuff', add(w, mul(d, -7.4 * K)), add(w, mul(d, 0.4 * K)), 4.3 * K, 3.1 * K, 0, { cuts: [{ n: mul(d, -1), o: -dot(d, w) + 7 * K }] });
  const dark = sc.mat({ ramp: ['#0c0818', '#0c0818', '#1c1430', '#2a1e3c', '#43304c'] });
  sc.ell(dark, 'cut', add(w, mul(d, -7 * K)), [mul(d, 0.7 * K), mul(norm(cross(d, n)), 3.4 * K), mul(norm(cross(d, cross(d, n))), 3.4 * K)], 0);
  return draw(sc, 'front', PART.ax, PART.ay, PART);
}

/** THE WEIGHT at a band's end: a heavy bud of gold, its point the way the band runs; `a`: that way on the picture, from the right going down. */
export const WEIGHT = { w: 60, h: 60, ax: 30, ay: 30 } as const;
export function weight(a: number): Drawn {
  const sc = new Sculpt();
  const { back, eye } = viewOf('front');
  const col = (n: number): V3 => [back[0][n], back[1][n], back[2][n]];
  const X = norm(col(0)), Y = norm(cross(eye, X));
  const s = dot(Y, norm(col(1))) < 0 ? -1 : 1;
  const d = norm(add(mul(X, Math.cos(a)), add(mul(Y, Math.sin(a) * s), mul(eye, 0.22))));
  const q = norm(cross(d, eye)), r = cross(d, q);
  const paint = (h: Hit): string | null => {
    const t = dot(h.p, d), w = Math.atan2(dot(h.p, r), dot(h.p, q));
    if (t > -5.6 && t < -3.4) return LAPIS[clamp(h.tone, 1, 4)];
    if (t > -2.7 && t < -1.6) return OCHRE[clamp(h.tone, 1, 4)];
    const l = (w / (Math.PI * 2)) * 8 + 8.25;
    return t > -0.6 && l - Math.floor(l) < 0.17 ? GOLD[clamp(h.tone - 2, 0, 4)] : null;
  };
  const gold = sc.mat({ ramp: GOLD, crease: 0.2, paint });
  const z = 0.62;
  sc.cone(gold, 'w', mul(d, -8 * z), mul(d, 2 * z), 5.2 * z, 11.4 * z, 0);
  sc.cone(gold, 'w', mul(d, 2 * z), mul(d, 17 * z), 11.4 * z, 2.2 * z, 5 * z);
  sc.cone(gold, 'ring', add(mul(d, -12 * z), mul(q, -4 * z)), add(mul(d, -12 * z), mul(q, 4 * z)), 2.4 * z, 2.4 * z, 1);
  return draw(sc, 'front', WEIGHT.ax, WEIGHT.ay, WEIGHT);
}

/**
 * WHAT HE WINDS ROUND A HERO: three broad turns of linen, one after another from the hips to the ribs, each a picture of its own laid over the
 * hero's; head and arms stay out. The same for every hero. Its point is the hero's feet.
 */
export const WRAP = { w: 80, h: 100, ax: 40, ay: 84 } as const;
export function wrapTurn(i: number): Drawn {
  const sc = new Sculpt();
  const { P } = ways(0);
  const u = 19 + i * 8.6, r = [11.6, 12.6, 13.2][i], slant = (i % 2 ? -1 : 1) * 2.4;
  // (a strip laid round the near side of him, open above and below; its loose end hangs off one side)
  const hid = sc.mat({ ramp: LINEN });
  sc.ell(hid, 'x', P(0, 0, u), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 0);
  const E = (st: Stage): void => {
    const pts: V3[] = [];
    for (let q = 0; q <= 12; q++) {
      const a = (-104 + (208 * q) / 12) * D;
      pts.push(P(Math.cos(a) * r * 0.86, Math.sin(a) * r, u + (slant * Math.sin(a)) + (q % 3 ? 0 : 0.5)));
    }
    if (i % 2 === 0) pts.push(P(-4, r + 3, u - 3), P(-3, r + 5, u - 8));
    ribbon(st, { pts, w: 12.5, seed: 60 + i, torn: i % 2 === 0, across: () => [0, 0, 1], out: (_q, at) => [at[0], at[1], 0], lit: 0.22 });
  };
  return draw(sc, 'front', WRAP.ax, WRAP.ay, WRAP, E);
}

/** ONE OF HIS OWN DEAD lying on the floor, bound from head to foot, his arms crossed; `turn`: which way he lies. */
export const LAIN = { w: 130, h: 100, ax: 65, ay: 56 } as const;
export function lain(turn: number, wakes: boolean): Drawn {
  const sc = new Sculpt();
  const { F, L } = ways(turn);
  const PL: Ramp = ['#3c2c48', '#76606c', '#b49c88', '#dcc8a4', '#f6ead0'];
  const p = (f: number, l: number, u: number): V3 => add(mul(F, f * 1.06), add(mul(L, l * 1.06), [0, 0, u]));
  const body = sc.mat({ ramp: PL, crease: 0.4, paint: (h) => { const f = dot(h.p, F), l = dot(h.p, L); const q = (f + l * (Math.floor(f / 9) % 2 ? 0.7 : -0.7)) / 3.8, v = q - Math.floor(q); return PL[clamp(h.tone - (v < 0.26 ? 2 : 0), 0, 4)]; } });
  const dark = sc.mat({ ramp: ['#120a1c', '#120a1c', '#1c0f28', '#2a1836', '#2a1836'] });
  const lift = wakes ? 15 : 0;
  sc.cone(body, 'b', p(-34, 0, 4), p(-6, 0, 6), 4, 7.4, 0);
  sc.cone(body, 'b', p(-6, 0, 6), p(17, 0, 7 + lift * 0.7), 7.4, 9, 5);
  sc.ell(body, 'h', p(31, 0, 8 + lift * 1.35), [mul(F, 8), mul(L, 6.8), [0, 0, 7]], 2);
  sc.cone(body, 'f', p(-36, 0, 5), p(-37, 0, 11), 4, 3, 1);
  sc.cone(body, 'a1', p(12, -8, 11 + lift * 0.6), p(8, 5, 15 + lift * 0.5), 2.8, 2.3, 0.5);
  if (wakes) {
    sc.cone(body, 'a2', p(16, 9, 12 + lift * 0.7), p(20, 17, 26), 2.8, 2.4, 0.5);
    sc.cone(body, 'a2', p(20, 17, 26), p(29, 15, 38), 2.4, 1.9, 0.5);
    for (let i = -1; i <= 1; i++) sc.cone(body, `n${i}`, p(29, 15 + i, 38), p(32, 15 + i * 2.6, 44), 1.1, 0.6, 0.3);
  } else sc.cone(body, 'a2', p(12, 8, 11), p(8, -4, 15), 2.8, 2.3, 0.5);
  sc.ell(dark, 'm', p(31, 0, 14.6 + lift * 1.35), [mul(F, 2), mul(L, 2.6), [0, 0, 1.6]], 0);
  if (wakes) for (const s of [1, -1]) sc.mark(p(35, s * 2.8, 14 + lift * 1.35), FLAME[3], 2, 2, 0, 0, 5);
  return draw(sc, 'front', LAIN.ax, LAIN.ay, LAIN);
}
/**
 * HIS OWN DEAD ON THEIR FEET, till the game's own are in (art/tomb_mummy.ts, the pyramid's monsters): `turn` which way he goes (0 at
 * the eye), `k` how far through a step (0 to 1), `reach` how far through a blow (0 none; 0.45 drawn back; 0.6 to 1 it falls).
 */
export const DEAD = { w: 170, h: 170, ax: 85, ay: 130 } as const;
export function shamble(turn: number, k: number, reach: number): Drawn {
  const sc = new Sculpt();
  const { F, L, P: P0 } = ways(turn);
  const PL: Ramp = ['#3c2c48', '#76606c', '#b49c88', '#dcc8a4', '#f6ead0'];
  const e = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const back = e(0, 0.45, reach) * (1 - e(0.45, 0.6, reach)), down = e(0.45, 0.6, reach) * (1 - e(0.8, 1, reach));
  const w = k * Math.PI * 2, lurch = Math.sin(w * 2) * 1.4;
  const P = (f: number, l: number, u: number): V3 => P0(f * 1.08, l * 1.08, u * 1.08);
  const loc = (p: V3): V3 => [dot(p, F), dot(p, L), p[2]];
  const cloth = (along: (h: Hit) => number, sd: number) => (h: Hit): string | null => { const q = along(h) / 3.8 + 0.1 * loc(h.p)[1], v = q - Math.floor(q); return PL[clamp(h.tone - (v < 0.27 ? 2 : (Math.floor(q) * 7 + sd) % 5 === 0 ? 1 : 0), 0, 4)]; };
  const body = sc.mat({ ramp: PL, crease: 0.4, paint: cloth((h) => loc(h.p)[2], 1) });
  const limb = (a: V3, b: V3, sd: number): number => { const d = norm(sub(b, a)); return sc.mat({ ramp: PL, crease: 0.35, paint: cloth((h) => dot(sub(h.p, a), d), sd) }); };
  const dark = sc.mat({ ramp: ['#120a1c', '#1c0f28', '#2a1836', '#2a1836', '#3a2444'] });
  const A = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(F, rf * 1.08), mul(L, rl * 1.08), [0, 0, ru * 1.08]];
  const lean = 5 + Math.sin(w) * 1 - back * 6 + down * 9, sway = Math.cos(w) * 2.4, hu = 30 + lurch - down * 4;
  sc.ell(body, 'b', P(0, sway * 0.5, hu), A(5, 7, 5.5), 3);
  sc.cone(body, 'b', P(0, sway * 0.5, hu + 1), P(lean * 0.7, sway * 0.8, hu + 14), 4.8, 5.8, 4);
  sc.ell(body, 'b', P(lean, sway, hu + 17), A(6, 9.4, 7), 4);
  const hd: V3 = [lean + 4, sway + 2.4 * Math.cos(w + 0.8), hu + 32];
  sc.cone(body, 'h', P(lean + 1, sway, hu + 23), P(hd[0] - 1, hd[1], hd[2] - 5), 2.9, 2.9, 2);
  sc.ell(body, 'h', P(...hd), A(6.4, 6, 7.4), 2);
  sc.ell(dark, 'm', P(hd[0] + 5.4, hd[1], hd[2] - 4), A(2, 2.6, 3), 0);
  for (const s of [1, -1]) sc.mark(P(hd[0] + 6, hd[1] + s * 2.6, hd[2] + 1), FLAME[3], 2, 2, 0, 0, 4);
  for (const s of [1, -1] as const) {
    // (one leg steps, the other is dragged after it: the foot on the floor goes back as he goes on)
    const q = (((k + (s > 0 ? 0 : 0.5)) % 1) + 1) % 1, on = q < 0.62;
    const f = on ? 10 - (q / 0.62) * 20 : -10 + ((q - 0.62) / 0.38) * 20, up = on ? 0 : Math.sin(((q - 0.62) / 0.38) * Math.PI) * (s > 0 ? 5 : 2);
    const hip = P(0, s * 4 + sway * 0.5, hu), ank = P(f, s * 5, 3.4 + up), knee = bend(hip, ank, 17.4, 16.8, F);
    sc.cone(limb(hip, knee, 3 + s), `l${s}`, hip, knee, 4.2, 3.4, 2);
    sc.cone(limb(knee, ank, 13 + s), `l${s}`, knee, ank, 3.5, 2.5, 1);
    sc.cone(body, `l${s}`, ank, add(ank, add(mul(F, 7.4), [0, 0, -1.4])), 2.6, 1.9, 1);
    const sh = P(lean, sway + s * 9.6, hu + 21);
    const hang = s > 0 ? [lean + 15, 12, hu + 25 + lurch] : [lean + 9 + 3 * Math.sin(w), -14, hu + 12];
    const hit = s > 0 ? 1 : 0.7;
    const hand3 = P(hang[0] - 20 * back * hit + 12 * down * hit, hang[1] - s * 4 * down, hang[2] + 22 * back * hit - 14 * down * hit);
    const el = bend(sh, hand3, 14, 14, add(mul(L, s * 0.7), [0, 0, -1]));
    const d = norm(sub(hand3, el)), tip = add(el, mul(d, Math.min(14, Math.hypot(...sub(hand3, el)))));
    sc.cone(limb(sh, el, 23 + s), `a${s}`, sh, el, 3.1, 2.6, 1.5);
    sc.cone(limb(el, tip, 33 + s), `a${s}`, el, tip, 2.7, 2.1, 1);
    hand(sc, body, `f${s}`, tip, d, add(F, [0, 0, -0.6]), 0.8, s < 0 ? 1 : -1, 0.78);
  }
  const E = (st: Stage): void => {
    const B = (pts: V3[], sd: number): void => void ribbon(st, { pts, w: 3.6, seed: sd, torn: true, across: (q, _p, al) => add(cross(al, st.eye), mul(st.eye, 0.5 * Math.sin(q * 6 + sd))) });
    B([P(lean + 9, -14, hu + 10), P(lean + 6, -15, hu), P(lean + 3 + 2 * Math.sin(w - 1), -15, hu - 11)], 51);
    B([P(-3, 4, hu + 3), P(-7, 6, hu - 9), P(-11 + 2 * Math.sin(w - 1), 8, hu - 20)], 52);
  };
  return draw(sc, 'front', DEAD.ax, DEAD.ay, DEAD, E);
}
/** HIS GOLD GONE GREY: each colour of him, the light out of it. */
export function dead(c: string): [number, number, number] {
  const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const l = v[0] * 0.35 + v[1] * 0.5 + v[2] * 0.15;
  const warm = v[0] > v[2] + 40;
  const g = Math.min(178, l * (warm ? 0.74 : 0.8) + 6);
  return [Math.round(g * 0.97 + v[0] * 0.03), Math.round(g * 0.95), Math.round(Math.min(200, g * 1.06 + 9))];
}
