// HOW THE GIANT AMALGAMATION MOVES (art/amalgam_giant.ts), on the clocks of its fight as they stand today (godot/scripts/amalgam.gd ACTS: the fan
// 78 frames, its blow at 32; the bone rain 90, 44; the floor arms 84, 40; devour 96, its rake at 38, its bite at 66; the burst 45, 18; 30 a second).
// Each move is a line of whole poses; between two of them all of it goes over, trunk, mouth and hands. Every big move goes up into THE CROWN or
// draws itself together first: the trunk leads, the shoulders follow, the hands come last.
import { CROWN, DEVOUR, FAN, SLAM, STANDS } from './amalgam_giant';
import type { AgPose, Arm } from './amalgam_giant';
import { clamp, mixn } from './amalgam_bones';
import { hash } from './kit';
import { lerp3 } from './skeleton';
import type { V3 } from './skeleton';

const l3 = (a: V3, b: V3, k: number): V3 => lerp3(a, b, k);
/** From one pose to another: `k` 0 to 1; its hands `late` behind its trunk (0 none). */
export function mixAg(a: AgPose, b: AgPose, k: number, hands = k): AgPose {
  const arm = (p: Arm, q: Arm): Arm => ({
    ...q, u: mixn(p.u, q.u, k), v: mixn(p.v, q.v, k), hand: l3(p.hand, q.hand, hands), pole: l3(p.pole, q.pole, hands), d: l3(p.d, q.d, hands), n: l3(p.n, q.n, hands),
    curl: mixn(p.curl ?? 0.05, q.curl ?? 0.05, hands), spread: mixn(p.spread ?? 1, q.spread ?? 1, hands), k: mixn(p.k, q.k, k), up: mixn(p.up, q.up, k), fore: mixn(p.fore, q.fore, k), big: mixn(p.big, q.big, k),
    floor: !!(p.floor && q.floor) || (!!p.floor && hands < 0.12) || (!!q.floor && hands > 0.88),
  });
  const shot = b.shot ?? a.shot, loose = k > 0.6 ? b.loose : a.loose;
  return {
    trunk: b.trunk.map((r, i) => ({ p: l3(a.trunk[i].p, r.p, k), r: mixn(a.trunk[i].r, r.r, k), s: mixn(a.trunk[i].s, r.s, k) })),
    mouth: { p: l3(a.mouth.p, b.mouth.p, k), d: l3(a.mouth.d, b.mouth.d, k), open: mixn(a.mouth.open, b.mouth.open, k), s: mixn(a.mouth.s, b.mouth.s, k) },
    heat: mixn(a.heat, b.heat, k), drift: mixn(a.drift ?? 0, b.drift ?? 0, k), look: mixn(a.look ?? 0, b.look ?? 0, k), jaws: mixn(a.jaws ?? 0.3, b.jaws ?? 0.3, k),
    arms: Object.fromEntries(Object.entries(b.arms).map(([n, q]) => [n, arm(a.arms[n], q)])),
    ...(shot ? { shot: shot.map(([d, r], i) => [d, mixn(a.shot?.[i][1] ?? 60, b.shot?.[i][1] ?? 60, k)] as const) } : {}),
    ...(loose ? { loose } : {}),
    ...(b.apart || a.apart ? { apart: mixn(a.apart ?? 0, b.apart ?? 0, k) } : {}),
  };
}
type Over = { trunk?: readonly (readonly [number, number, number, number, number])[]; mouth?: Partial<AgPose['mouth']>; heat?: number; arms?: Record<string, Partial<Arm>>; jaws?: number; look?: number; shot?: AgPose['shot']; apart?: number };
/** A pose changed: `trunk` [forward, left, up, half height, half breadth] added ring by ring. */
const but = (a: AgPose, o: Over): AgPose => ({
  ...a, trunk: a.trunk.map((r, i) => { const t = o.trunk?.[i]; return t ? { p: [r.p[0] + t[0], r.p[1] + t[1], r.p[2] + t[2]] as V3, r: r.r + t[3], s: r.s + t[4] } : r; }),
  mouth: { ...a.mouth, ...o.mouth }, heat: o.heat ?? a.heat, jaws: o.jaws ?? a.jaws, look: o.look ?? a.look, ...(o.shot ? { shot: o.shot } : {}), ...(o.apart !== undefined ? { apart: o.apart } : {}),
  arms: Object.fromEntries(Object.entries(a.arms).map(([n, v]) => [n, { ...v, ...(o.arms?.[n] ?? {}) }])),
});

/** DRAWN TOGETHER before the fan: hauled back and up on its hind hands, the mouth thrown high, its great hands curled in under its breast. */
export const GATHERS: AgPose = but(STANDS, {
  trunk: [[4, 0, 0, 0, 0], [-2, 0, 6, 0, 0], [-8, 0, 16, 0, 0], [-14, 0, 30, 0, 2], [-18, 0, 44, 0, 2]],
  mouth: { p: [38, 0, 146], d: [0.86, 0, 0.5], open: 1 }, heat: 1.6, jaws: 0.9,
  arms: {
    frontL: { hand: [46, 40, 74], pole: [-0.3, 0.9, 0], d: [0.5, -0.3, -0.7], n: [0.8, 0, 0.5], curl: 0.45, floor: false }, frontR: { hand: [46, -40, 74], pole: [-0.3, -0.9, 0], d: [0.5, 0.3, -0.7], n: [0.8, 0, 0.5], curl: 0.45, floor: false },
    reachL: { hand: [34, 98, 190], d: [0.1, 0.4, 0.9], n: [-1, 0, 0.2] }, reachR: { hand: [34, -98, 190], d: [0.1, -0.4, 0.9], n: [-1, 0, 0.2] },
    topL: { hand: [-6, 48, 226], d: [-0.1, 0.2, 1], n: [-1, 0, 0] }, topR: { hand: [-14, -56, 222], d: [-0.2, -0.2, 1], n: [-1, 0, 0] },
  },
});
/** The fan's arms still out, hauling back in: their fingers furrow the floor. */
const FAN_BACK: AgPose = but(FAN, { trunk: [[0, 0, 0, 0, 0], [0, 0, 2, 0, 0], [-4, 0, 6, 0, 0], [-6, 0, 10, 0, 0], [-8, 0, 14, 0, 0]], mouth: { p: [56, 0, 76], open: 0.55 }, heat: 1.1, shot: (FAN.shot ?? []).map(([d, r]) => [d, r * 0.62] as const) });
/** COILED before it goes up: sunk on all four, the whole heap gathered low over its foot. */
export const COILED: AgPose = but(STANDS, {
  trunk: [[22, 0, 0, 14, 12], [16, 0, 0, 6, 6], [10, 0, -14, 4, 6], [2, 0, -28, 0, 6], [-6, 0, -34, 0, 4]],
  mouth: { p: [46, 0, 56], d: [0.96, 0, 0.26], open: 0.35 }, heat: 0.7, jaws: 0,
  arms: { frontL: { hand: [48, 84, 14], pole: [-0.6, 0.7, 0.8] }, frontR: { hand: [48, -84, 14], pole: [-0.6, -0.7, 0.8] }, topL: { hand: [20, 44, 122] }, topR: { hand: [-10, -56, 120] }, backL: { hand: [-54, 60, 104] }, backR: { hand: [-62, -40, 108] } },
});
/** At the top of it, tipping: the crown goes over forward, its hands last. */
const TIPS: AgPose = but(CROWN, { trunk: [[-4, 0, 0, 0, 0], [0, 0, 2, 0, 0], [6, 0, 6, 0, 0], [16, 0, 4, 0, 0], [28, 0, -2, 0, 0]], mouth: { p: [80, 0, 170], d: [0.98, 0, 0.05] }, heat: 2 });
/** Pressed flat by its own weight. */
const PRESSED: AgPose = but(SLAM, { trunk: [[0, 0, 0, 0, 6], [0, 0, -8, 0, 6], [2, 0, -16, -3, 6], [4, 0, -20, -4, 7], [4, 0, -14, -3, 6]], mouth: { p: [80, 0, 58], open: 0.85 },
  arms: { reachL: { hand: [74, 100, 112] }, reachR: { hand: [74, -100, 112] }, topL: { hand: [30, 50, 142] }, topR: { hand: [30, -50, 142] }, backL: { hand: [-58, 78, 118] }, backR: { hand: [-66, -60, 122] } } });
/** THROWN BACK before it devours: the mouth to the vault, wider and wider. */
export const GAPES: AgPose = but(CROWN, { mouth: { p: [34, 0, 186], d: [0.72, 0, 0.7], open: 1.25, s: 66 }, heat: 1.9, jaws: 1, arms: { frontL: { hand: [60, 122, 196] }, frontR: { hand: [60, -122, 196] } } });
/** THE BITE: lunged over what it dragged in, the jaws shut on it. */
export const BITES: AgPose = but(DEVOUR, { trunk: [[8, 0, 0, 0, 0], [10, 0, -2, 0, 0], [14, 0, -6, 0, 0], [20, 0, -12, 0, 0], [28, 0, -14, -8, -10]], mouth: { p: [92, 0, 44], d: [0.95, 0, 0.3], open: 0.1, s: 74 }, heat: 1.2, jaws: 0,
  arms: { frontL: { hand: [96, 92, 12], pole: [-0.5, 0.6, 0.9] }, frontR: { hand: [96, -92, 12], pole: [-0.5, -0.6, 0.9] } } });
/** It swallows: the head thrown up, the fire flaring in it. */
const GULPS: AgPose = but(GATHERS, { mouth: { p: [44, 0, 142], d: [0.8, 0, 0.6], open: 0.45 }, heat: 2, arms: { frontL: { hand: [52, 74, 34], d: [0.8, 0.2, -0.5], n: [0.6, 0, 0.8] }, frontR: { hand: [52, -74, 34], d: [0.8, -0.2, -0.5], n: [0.6, 0, 0.8] } } });
/** A BEAST BURSTS OUT behind its right flank: it swells there, */
const SWELLS: AgPose = but(STANDS, { trunk: [[0, -4, 2, 8, 12], [-6, -30, 14, 18, 26], [-4, -38, 18, 18, 32], [0, -20, 10, 6, 12], [0, -4, 0, 0, 0]], mouth: { p: [62, 0, 100], open: 1.05, d: [0.85, 0.3, 0.55] }, heat: 1.9, jaws: 0.9, look: -40,
  arms: { hindR: { hand: [-40, -128, 13] }, backR: { hand: [-60, -96, 170] }, topR: { hand: [10, -84, 190] }, backL: { hand: [-54, 60, 170] } } });
/** and that much of it is gone: sunk in on that side, the rest of it thrown over to its left, its right hand flung up for its balance, bones flying out of the hole. */
const HOLLOW: AgPose = { ...but(STANDS, { trunk: [[0, 18, -2, -3, -10], [2, 44, -12, -9, -18], [4, 50, -18, -9, -18], [2, 36, -10, -4, -8], [2, 18, -4, 0, -2]], mouth: { p: [62, 22, 82], open: 1, d: [0.86, 0.42, 0.3] }, heat: 1.6, look: -60,
  arms: { hindR: { hand: [-34, -52, 13] }, frontR: { hand: [64, -92, 96], pole: [-0.4, -0.8, -0.3], d: [0.6, -0.6, 0.5], n: [-0.6, 0, 0.8], floor: false }, backR: { hand: [-78, -62, 128] }, topR: { hand: [-6, -56, 160] }, frontL: { hand: [62, 108, 14] }, hindL: { hand: [-44, 122, 12] } } }),
  loose: Array.from({ length: 22 }, (_, i) => { const h = (k: number): number => hash(i, k, 641), r = 70 + 100 * h(1); return [[-46 - r * 0.62 + 50 * (h(2) - 0.5), -40 - r * 0.8 + 50 * (h(3) - 0.5), 14 + 110 * h(4)] as V3, 0.8 + 0.5 * h(5), i] as const; }) };

type Key = readonly [frame: number, pose: AgPose, ease?: 'in' | 'out' | 'hit'];
const swayed = (P: AgPose, k: number): AgPose => but(P, { trunk: P.trunk.map((_, i) => [0, 0.5 * i * k, 0.4 * i * k, 0, 0] as const), heat: P.heat * (1 + 0.08 * k), arms: Object.fromEntries(Object.entries(P.arms).filter(([, a]) => !a.floor).map(([n, a]) => [n, { hand: [a.hand[0] + 4 * k * (hash(n.length, 1, 3) - 0.3), a.hand[1] + 3 * k, a.hand[2] + 5 * k] as V3 }])) });
/** THE MOVES: whole poses at frames, 30 a second; the blow's frame is its rule's own. */
export const AG_MOVES: Readonly<Record<string, readonly Key[]>> = {
  fan: [[0, STANDS], [14, GATHERS, 'out'], [27, swayed(GATHERS, 1)], [32, FAN, 'hit'], [44, FAN], [64, FAN_BACK, 'in'], [78, STANDS, 'out']],
  rain: [[0, STANDS], [11, COILED, 'out'], [25, CROWN, 'out'], [38, swayed(CROWN, 1)], [41, TIPS, 'in'], [44, SLAM, 'hit'], [50, PRESSED, 'out'], [66, PRESSED], [90, STANDS]],
  floorArms: [[0, STANDS], [10, COILED, 'out'], [22, CROWN, 'out'], [34, swayed(CROWN, -1)], [37, TIPS, 'in'], [40, SLAM, 'hit'], [46, PRESSED, 'out'], [62, PRESSED], [84, STANDS]],
  devour: [[0, STANDS], [10, COILED, 'out'], [24, GAPES, 'out'], [33, swayed(GAPES, 1)], [38, DEVOUR, 'hit'], [52, swayed(DEVOUR, 1)], [62, DEVOUR], [66, BITES, 'hit'], [72, BITES], [82, GULPS, 'out'], [96, STANDS]],
  burst: [[0, STANDS], [12, SWELLS, 'in'], [18, HOLLOW, 'hit'], [21, HOLLOW], [30, { ...HOLLOW, loose: undefined }], [45, STANDS]],
  falls: [[0, STANDS], [14, CROWN, 'out'], [30, swayed(CROWN, 1)], [31, but(CROWN, { apart: 0.02 })], [72, but(CROWN, { apart: 1.4 })]],
};
/** Its pose at frame `f` of a move. */
export function agAt(move: string, f: number): AgPose {
  const K = AG_MOVES[move];
  let i = 0;
  while (i + 2 < K.length && f >= K[i + 1][0]) i++;
  const [f0, a] = K[i], [f1, b, e] = K[i + 1], x = clamp((f - f0) / (f1 - f0));
  const go = (y: number): number => (e === 'hit' ? y * y : e === 'in' ? y ** 1.8 : e === 'out' ? 1 - (1 - y) ** 2.2 : y * y * (3 - 2 * y));
  // (the hands behind the trunk, but for a blow, which they land with it)
  const P = mixAg(a, b, go(x), go(clamp(x * 1.15 - 0.15)));
  return { ...P, t: f / 30 };
}
