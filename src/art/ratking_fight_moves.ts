// THE GIANT RAT KING'S MOVES, by his fight's own clocks (art/ratking_action.ts BITE9, WORDS9, ROLL9, UNKNOT9; godot/scripts/act2/ratking.gd):
// what pose he is in, `t` seconds into each. Painted and packed by tools/bake_ratking_fight.ts, measured by tools/ratking_fight_force.ts.
import type { V3 } from './skeleton';
import { add } from './ratking_parts';
import { mix } from './ratking_scene';
import { roll9Along } from './ratking_action';
import { BALL_R, FAR, HANGS, PROWL, SITS } from './ratking_fight';
import type { FightPose } from './ratking_fight';

const cl = (v: number): number => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, t: number): number => { const v = cl((t - a) / (b - a)); return v * v * (3 - 2 * v); };
type Key = readonly [number, FightPose, ('snap' | 'fall')?];
/** From key to key: eased; into a `snap` ever faster (it hits at full speed); into a `fall` a little so. */
function keyed(keys: readonly Key[], t: number): FightPose {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [a, b] = [keys[i], keys[i + 1]];
  const v = cl((t - a[0]) / (b[0] - a[0]));
  return mix(a[1], b[1], b[2] === 'snap' ? v : b[2] === 'fall' ? v * v : v * v * (3 - 2 * v));
}
const NO = [{ at: [10, 0, 58] as V3, r: 0 }, { at: [16, 0, 104] as V3, r: 0 }];
const P0: FightPose = { look: 0, tilt: 0, mound: 0, keep: 1, keepHead: 1, ...PROWL, swell: NO };
const of = (P: FightPose, o: Partial<FightPose>): FightPose => ({ look: 0, tilt: 0, mound: 0, keep: 1, keepHead: 1, ...P, swell: P.swell ?? NO, ...o });

// --- he stands; he scuttles ---
export const IDLE_FOR = 1.25;
export function idle(t: number): FightPose {
  const a = (t / IDLE_FOR) * Math.PI * 2;
  const T = PROWL.tail.map((p, i) => add(p, [0, 2.6 * i * Math.sin(a - i * 0.7), 0])) as V3[];
  return of(P0, { hips: add(PROWL.hips, [0, 0, 1.4 * Math.sin(a - 0.8)]), chest: add(PROWL.chest, [0, 0, 3 * Math.sin(a)]), head: add(PROWL.head, [2 * Math.sin(a - 0.6), 3 * Math.sin(a), 3.6 * Math.sin(a - 0.5)]), look: 5 * Math.sin(a), nod: 15 + 3 * Math.sin(a - 1), jaw: 22 + 7 * Math.sin(a - 0.4), tail: T });
}
/** THE SCUTTLE: `u` round his stride (0 to 1). A stride carries him STRIDE tiles; each foot flat on the floor for six tenths of it. */
const REACH = 27;
const DOWN = 0.6;
export const STRIDE = (2 * REACH) / DOWN / 39.19;
export function walk(u: number): FightPose {
  const step = (ph: number): [number, number] => { const q = (((u + ph) % 1) + 1) % 1; if (q < DOWN) return [REACH - 2 * REACH * (q / DOWN), 0]; const k = (q - DOWN) / (1 - DOWN); return [-REACH + 2 * REACH * (k * k * (3 - 2 * k)), 17 * Math.sin(Math.PI * k)]; };
  const [f0, f1, h0, h1] = [step(0.5), step(0), step(0.12), step(0.62)];
  const a = u * Math.PI * 2;
  // (his weight goes down on each forehand as it lands, his shoulders rolling to it, his rump after)
  const drop = 4.5 * Math.cos(2 * a + 1.2);
  const chest = add(PROWL.chest, [2 * Math.sin(2 * a), 5.5 * Math.sin(a + 0.8), drop - 1]);
  const arm = (sd: number, h: [number, number]): [V3, V3] => { const hd: V3 = [36 + h[0], sd * 39, 8 + h[1]]; return [[(chest[0] + 4 + hd[0]) / 2 - 8 + h[1] * 0.4, sd * 42, 32 + h[1] * 0.6], hd]; };
  return of(P0, {
    hips: add(PROWL.hips, [0, -5 * Math.sin(a + 0.8), 3.4 * Math.cos(2 * a + 2.6)]), chest, head: add(PROWL.head, [3 * Math.sin(2 * a), 4 * Math.sin(a + 0.2), 1.2 * drop]), look: 6 * Math.sin(a + 0.2), nod: 14 - 1.2 * drop, jaw: 20 + 5 * Math.sin(2 * a),
    arms: [arm(1, h0), arm(-1, h1)], feet: [[-33 + f0[0], 38, f0[1]], [-33 + f1[0], -38, f1[1]]], tail: PROWL.tail.map((p, i) => add(p, [0, 4.4 * i * Math.sin(a - i * 0.9), 0])) as V3[],
  });
}

// --- THE BITE ---
const CROUCH = of(P0, { hips: [-60, 0, 42], chest: [-12, 0, 48], head: [34, 0, 56], nod: 2, jaw: 8, arms: [[[16, 42, 24], [46, 40, 8]], [[8, -44, 24], [24, -42, 8]]] });
const HANG = of(HANGS, {});
const HANG2 = of(HANGS, { chest: [10, 0, 122], head: [66, 0, 160], nod: 20, jaw: 68, claws: 1.9 });
/** (drawn back and up as far as he goes, his mouth at its widest) */
export const COCK = of(HANGS, { hips: [-46, 0, 54], chest: [-22, 0, 124], head: [16, 0, 172], nod: -24, jaw: 80, claws: 2, arms: [[[2, 66, 146], [22, 92, 188]], [[-26, -70, 132], [-14, -104, 172]]] });
/** (thrown down before him with all he has: jaws shut, both hands spread flat at the edges of what he struck) */
export const SLAMS = of(HANGS, { hips: [6, 0, 60], chest: [79, 0, 44], head: [135, 0, 58], nod: 15, jaw: 9, claws: 2, arms: [[[104, 68, 32], [138, 86, 8]], [[104, -68, 32], [138, -86, 8]]], feet: [[30, 40, 0], [14, -42, 0]], tail: [[-32, 0, 46], [-64, -6, 52], [-94, -16, 44], [-120, -30, 26], [-138, -46, 12]] });
const SUNK = of(SLAMS, { hips: [10, 0, 54], chest: [81, 0, 38], head: [137, 0, 54], nod: 14, jaw: 4, tail: [[-30, 0, 34], [-62, -4, 22], [-92, -14, 12], [-116, -32, 7], [-128, -54, 5]] });
const GNAW = of(SUNK, { hips: [-8, 0, 54], chest: [64, 0, 46], head: [118, 6, 66], look: 9, tilt: 14, nod: 20, jaw: 3, arms: [[[92, 64, 30], [122, 82, 8]], [[92, -64, 30], [122, -82, 8]]] });
export const bite = (t: number): FightPose => keyed([[0, P0], [0.17, CROUCH], [0.42, HANG], [0.78, HANG2], [0.89, COCK], [0.9, COCK], [29 / 30, SLAMS, 'snap'], [1.0, SUNK], [1.18, SUNK], [1.42, GNAW], [2.2, P0]], t);

// --- STOLEN WORDS: his throat swells from the belly up; the word caught; himself thrown down after it ---
const S0 = of(SITS, { jaw: 16, swell: [{ at: [6, 0, 50], r: 26 }, { at: [16, 0, 96], r: 6 }] });
const S1 = of(SITS, { jaw: 30, nod: -14, head: [20, 0, 142], swell: [{ at: [12, 0, 62], r: 35 }, { at: [18, 0, 96], r: 20 }] });
const S2 = of(SITS, { swell: [{ at: [12, 0, 60], r: 28 }, { at: [22, 0, 104], r: 33 }] });
export const DRAWN = of(SITS, { hips: [-40, 0, 40], chest: [-40, 0, 100], head: [-8, 0, 148], nod: -34, jaw: 34, swell: [{ at: [-4, 0, 60], r: 27 }, { at: [-2, 0, 108], r: 35 }], arms: [[[-22, 60, 104], [-8, 88, 136]], [[-22, -60, 98], [-8, -90, 126]]] });
export const SPITS = of(SITS, { hips: [-13, 0, 48], chest: [51, 0, 54], head: [104, 0, 70], nod: 6, jaw: 72, swell: [{ at: [10, 0, 46], r: 12 }, { at: [58, 0, 54], r: 10 }], arms: [[[62, 56, 30], [92, 62, 8]], [[62, -56, 30], [92, -62, 8]]], tail: [[-46, 0, 36], [-76, -4, 34], [-104, -14, 24], [-126, -30, 12], [-138, -50, 6]] });
export const words = (t: number): FightPose => keyed([[0, P0], [0.4, S0], [0.68, S1], [1.0, S2], [1.18, S2], [1.29, DRAWN], [1.3, DRAWN], [41 / 30, SPITS, 'snap'], [1.62, of(SPITS, { jaw: 54, chest: [49, 0, 50], head: [100, 0, 64] })], [2.6, P0]], t);
/** (the word between his teeth: from when to when) */
export const WORD_IN = [0.82, 1.3] as const;

// --- THE ROLL ---
const TUCK = of(P0, { hips: [-34, 0, 52], chest: [4, 0, 72], head: [40, 0, 62], nod: 62, jaw: 6, arms: [[[24, 40, 44], [44, 26, 28]], [[18, -42, 44], [36, -28, 26]]], tail: [[-66, 0, 40], [-78, 10, 20], [-70, 34, 10], [-48, 50, 8], [-22, 56, 7]] });
const TUCK2 = of(TUCK, { hips: [-24, 0, 54], chest: [6, 0, 76], head: [30, 0, 56], nod: 92, arms: [[[24, 34, 50], [34, 18, 34]], [[20, -36, 50], [28, -20, 32]]], feet: [[-6, 32, 2], [-14, -32, 2]], tail: [[-52, 0, 40], [-60, 12, 20], [-48, 40, 12], [-22, 54, 12], [6, 54, 16]] });
/** (he comes up out of the ball still sliding, all four braced before him) */
export const SKID = of(P0, { hips: [-50, 0, 56], chest: [0, 0, 44], head: [44, 0, 62], nod: 2, jaw: 58, arms: [[[34, 50, 24], [70, 60, 8]], [[30, -52, 24], [64, -62, 8]]], claws: 1.9, feet: [[2, 44, 0], [-6, -46, 0]], tail: [[-82, 0, 44], [-108, -6, 40], [-132, -18, 28], [-150, -36, 14], [-158, -56, 6]] });
const SHAKES = of(P0, { chest: [8, 0, 66], head: [52, 10, 92], look: 16, tilt: 22, nod: 0, jaw: 48 });
export const ROLLED = 0.46, OPENS = 2.1;
export const rollBody = (t: number): FightPose => (t < OPENS ? keyed([[0, P0], [0.24, TUCK], [ROLLED, TUCK2]], t) : keyed([[OPENS, of(TUCK, { hips: [-44, 0, 50], chest: [-8, 0, 56], head: [14, 0, 72], jaw: 26, nod: 30 })], [2.2, SKID], [2.36, SKID], [2.72, SHAKES], [3.2, P0]], t));
export const SPIN_AT = BALL_R;

// --- UNKNOT ---
const FULL = of(SITS, { jaw: 40, nod: -10, swell: [{ at: [-4, 0, 58], r: 44 }, { at: [4, 0, 104], r: 32 }] });
export const FULLER = of(SITS, { hips: [-26, 0, 44], chest: [-10, 0, 104], head: [24, 0, 148], jaw: 78, nod: -26, claws: 2, swell: [{ at: [-4, 0, 62], r: 57 }, { at: [2, 0, 108], r: 43 }], arms: [[[0, 72, 104], [22, 98, 132]], [[0, -72, 98], [22, -100, 122]]] });
export function unknot(t: number): FightPose {
  const P = keyed([[0, P0], [0.4, FULL], [1.0, FULLER]], t);
  const q = t > 0.4 ? 2.4 * sm(0.4, 1, t) * (Math.floor(t * 15) % 2 ? 1 : -1) : 0;
  return { ...P, chest: add(P.chest, [0, q, 0]), head: add(P.head, [q * 0.6, -q, 0]) };
}
/** THE BURST, the same from every side: how far out they are and how far down again. */
export const BURST: readonly { t: number; k: number; fall: number; dive: number }[] = [{ t: 31 / 30, k: 1.25, fall: 0, dive: 0.3 }, { t: 32 / 30, k: 2.2, fall: 0.03, dive: 0.84 }, { t: 1.12, k: 2.35, fall: 0.14, dive: 0.93 }, { t: 1.2, k: 2.45, fall: 0.38, dive: 1 }, { t: 1.3, k: 2.5, fall: 0.68, dive: 1 }];

// --- HE HEAPS HIMSELF UP AGAIN: his head first out of the heap, his eyes burning, his jaw last ---
export const KNOTS = 0.95;
const LOW = of(P0, { hips: [-26, 0, 18], chest: [-4, 0, 16], head: [16, 0, 22], nod: -6, jaw: 0, arms: [[[14, 28, 12], [28, 30, 8]], [[14, -28, 12], [28, -30, 8]]], feet: [[-16, 28, 0], [-20, -28, 0]], tail: [[-46, 0, 14], [-66, 6, 8], [-80, 20, 6], [-84, 38, 5], [-76, 54, 4]], mound: 34 });
const PEERS = of(LOW, { hips: [-26, 0, 22], chest: [-2, 0, 30], head: [30, 0, 72], nod: 2, mound: 55 });
const CLIMBS = of(LOW, { hips: [-30, 0, 34], chest: [-6, 0, 66], head: [36, 0, 112], nod: 12, jaw: 3, arms: [[[24, 50, 56], [54, 60, 40]], [[20, -52, 54], [50, -62, 38]]], feet: [[4, 40, 0], [-4, -42, 0]], mound: 47, tail: SITS.tail });
const STANDS = of(LOW, { ...HANGS, chest: [4, 0, 112], head: [54, 0, 146], nod: 8, jaw: 66, mound: 0, swell: NO });
export const knot = (t: number): FightPose => keyed([[0, LOW], [0.26, PEERS], [0.36, PEERS], [0.62, CLIMBS], [0.8, STANDS], [KNOTS, of(STANDS, { ...PROWL, mound: 0, swell: NO, jaw: 50 })]], t);

// --- HIS ENTRANCE, from when he rears (godot/scripts/boss_cines/ratking.gd: T.REAR), so that he who comes in is he who fights ---
export const ENTERS_FOR = 2.1;
const UP1 = of(HANGS, { chest: [-2, 0, 116], head: [48, 0, 152], nod: 8, jaw: 64, claws: 1.4, arms: [[[34, 50, 84], [80, 56, 88]], [[20, -58, 78], [62, -76, 88]]] });
const UP2 = of(UP1, { chest: [4, 0, 120], head: [54, 0, 156], nod: 16, jaw: 72, claws: 1.7 });
const TALL = of(HANGS, { hips: [-30, 0, 54], chest: [2, 0, 126], head: [44, 0, 168], nod: -8, jaw: 54, arms: [[[34, 54, 132], [62, 64, 164]], [[22, -60, 126], [50, -72, 156]]] });
const LANDS = of(SUNK, { hips: [-36, 0, 48], chest: [30, 0, 40], head: [80, 0, 56], jaw: 26, arms: [[[62, 58, 28], [94, 74, 8]], [[60, -58, 28], [92, -74, 8]]], feet: [[2, 40, 0], [-14, -42, 0]], tail: SITS.tail });
export const enter = (t: number): FightPose => keyed([[0, of(P0, { hips: [-60, 0, 40], chest: [-16, 0, 48], head: [30, 0, 60], nod: -6, jaw: 44 })], [0.83, UP1], [1.02, UP2], [1.36, UP1], [1.55, TALL], [1.72, LANDS, 'snap'], [1.84, LANDS], [ENTERS_FOR, idle(0)]], t);

// --- STRUCK; AND HIS DEATH ---
export const REEL_FOR = 13 / 30;
export const reel = (t: number): FightPose => keyed([[0, of(P0, { hips: [-50, 2, 50], chest: [-4, 8, 66], head: [34, 20, 92], look: 26, tilt: 24, nod: -10, jaw: 52 })], [0.1, of(P0, { hips: [-52, 2, 48], chest: [-8, 8, 62], head: [30, 18, 86], look: 22, tilt: 18, nod: -2, jaw: 44 })], [REEL_FOR, P0]], t);
export const DIES_FOR = 85 / 30;
/** (from when there is only the small one) */
export const ALONE = 1.72;
const ARCHED = of(HANGS, { chest: [-14, 0, 122], head: [24, 0, 168], nod: -40, jaw: 78, claws: 2, keep: 1, keepHead: 1 });
const SAGS = of(HANGS, { hips: [-30, 0, 36], chest: [-2, 0, 82], head: [40, 0, 118], nod: 14, jaw: 60, keep: 0.62, keepHead: 1, arms: [[[24, 52, 62], [44, 58, 34]], [[18, -54, 58], [36, -60, 30]]] });
const SINKS = of(LOW, { hips: [-20, 0, 12], chest: [2, 0, 26], head: [34, 0, 48], nod: 16, jaw: 36, keep: 0.22, keepHead: 1, mound: 0 });
const GONE = of(LOW, { hips: [-16, 0, 6], chest: [0, 0, 10], head: [28, 0, 22], nod: 10, jaw: 10, keep: 0.03, keepHead: 0.1, mound: 0 });
export const dies = (t: number): FightPose => keyed([[0, reel(0)], [0.2, ARCHED], [0.52, ARCHED], [0.95, SAGS, 'fall'], [1.34, SINKS], [ALONE, GONE]], t);

/** How far round his ball is (degrees): rocked back as he winds up, let go as he sets off, then as the floor turns it. */
export function spinAt(t: number): number {
  const deg = (u: number): number => (((roll9Along(u) * 39.19) / BALL_R) * 180) / Math.PI;
  const own = deg(Math.min(t, 41 / 30)) - 118 * sm(0.5, 0.8, t) + 58 * cl((t - 39 / 30) / (2 / 30));
  // (so much of the floor's own turning that his face is before him again as he opens)
  return own + (deg(Math.max(t, 41 / 30)) - deg(41 / 30)) * (SPINS / (deg(OPENS) - deg(41 / 30)));
}
const SPINS = 392;
/** Where one of the foremost of him is, flung from `p` (the burst's own way, art/ratking_fight.ts cover). */
export function flungAt(p: V3, t: number): V3 {
  const from = BURST_FROM;
  const at = (k: number, dive: number): V3 => {
    const o: V3 = [p[0] - from[0], p[1] - from[1], (p[2] - from[2]) * 0.5];
    const l = Math.hypot(...o) || 1;
    const far = Math.min(farAt(t), Math.max(34, Math.min(74, l)) * k * 1.3) / l;
    return [from[0] + o[0] * far, from[1] + o[1] * far, Math.max(6, (from[2] + o[2] * far) * (1 - dive))];
  };
  if (t <= 1) return p;
  if (t < BURST[0].t) return p.map((v, i) => v + (at(BURST[0].k, BURST[0].dive)[i] - v) * ((t - 1) / (BURST[0].t - 1))) as unknown as V3;
  let i = 0;
  while (i < BURST.length - 2 && t > BURST[i + 1].t) i++;
  const k = cl((t - BURST[i].t) / (BURST[i + 1].t - BURST[i].t));
  const [a, b] = [at(BURST[i].k, BURST[i].dive), at(BURST[i + 1].k, BURST[i + 1].dive)];
  return a.map((v, j) => v + (b[j] - v) * k) as unknown as V3;
}
/** (thrown as far as the ring he strikes; then they are down, and running on) */
export const farAt = (t: number): number => FAR * (1 + 0.42 * cl((t - 32 / 30) / 0.24));
export const BURST_FROM: V3 = [-4, 0, 62];
/** (from when they are rats on the floor, each its own picture: godot/scripts/act2/ratking_rats.gd) */
export const BURST_OVER = 1.32;
