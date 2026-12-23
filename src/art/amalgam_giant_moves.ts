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

const norm3 = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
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
    heat: mixn(a.heat, b.heat, k), drift: mixn(a.drift ?? 0, b.drift ?? 0, k), look: mixn(a.look ?? 0, b.look ?? 0, k), jaws: mixn(a.jaws ?? 0.3, b.jaws ?? 0.3, k), nod: mixn(a.nod ?? 0, b.nod ?? 0, k), ...(a.door || b.door ? { door: mixn(a.door ?? 0, b.door ?? 0, k) } : {}),
    arms: Object.fromEntries(Object.entries(b.arms).map(([n, q]) => [n, arm(a.arms[n], q)])),
    ...(shot ? { shot: shot.map(([d, r, z], i) => { const p = a.shot?.[i] ?? [d, 56, z * 0.4], q = b.shot?.[i] ?? [d, 56, z * 0.4]; void r; return [mixn(p[0], q[0], hands), mixn(p[1], q[1], hands), mixn(p[2], q[2], hands)] as const; }) } : {}),
    ...(loose ? { loose } : {}),
    ...(b.apart || a.apart ? { apart: mixn(a.apart ?? 0, b.apart ?? 0, k) } : {}),
  };
}
type Over = { trunk?: readonly (readonly [number, number, number, number, number])[]; mouth?: Partial<AgPose['mouth']>; heat?: number; arms?: Record<string, Partial<Arm>>; jaws?: number; look?: number; shot?: AgPose['shot']; apart?: number; nod?: number; door?: number };
/** A pose changed: `trunk` [forward, left, up, half height, half breadth] added ring by ring. */
const but = (a: AgPose, o: Over): AgPose => ({
  ...a, trunk: a.trunk.map((r, i) => { const t = o.trunk?.[i]; return t ? { p: [r.p[0] + t[0], r.p[1] + t[1], r.p[2] + t[2]] as V3, r: r.r + t[3], s: r.s + t[4] } : r; }),
  mouth: { ...a.mouth, ...o.mouth }, heat: o.heat ?? a.heat, jaws: o.jaws ?? a.jaws, look: o.look ?? a.look, nod: o.nod ?? a.nod, ...((o.door ?? a.door) ? { door: o.door ?? a.door } : {}), ...(o.shot ? { shot: o.shot } : {}), ...(o.apart !== undefined ? { apart: o.apart } : {}),
  arms: Object.fromEntries(Object.entries(a.arms).map(([n, v]) => [n, { ...v, ...(o.arms?.[n] ?? {}) }])),
});

/** DRAWN TOGETHER before the fan: hauled back and up on its hind hands, the mouth thrown high; the eight arms it will shoot out cocked four to a side of the mouth, its own great hands curled in under its breast. */
export const GATHERS: AgPose = but(STANDS, {
  trunk: [[4, 0, 0, 0, 0], [-2, 0, 6, 0, 0], [-8, 0, 16, 0, 0], [-14, 0, 30, 0, 2], [-18, 0, 44, 0, 2]],
  mouth: { p: [38, 0, 146], d: [0.86, 0, 0.5], open: 1 }, heat: 1.6, jaws: 0.9,
  shot: [[-104, 116, 66], [-84, 126, 104], [-66, 124, 138], [-50, 112, 164], [50, 112, 160], [66, 124, 142], [84, 126, 100], [104, 116, 70]],
  arms: {
    frontL: { hand: [46, 40, 74], pole: [-0.3, 0.9, 0], d: [0.5, -0.3, -0.7], n: [0.8, 0, 0.5], curl: 0.45, floor: false }, frontR: { hand: [46, -40, 74], pole: [-0.3, -0.9, 0], d: [0.5, 0.3, -0.7], n: [0.8, 0, 0.5], curl: 0.45, floor: false },
    reachL: { hand: [34, 98, 190], d: [0.1, 0.4, 0.9], n: [-1, 0, 0.2] }, reachR: { hand: [34, -98, 190], d: [0.1, -0.4, 0.9], n: [-1, 0, 0.2] },
    topL: { hand: [-6, 48, 226], d: [-0.1, 0.2, 1], n: [-1, 0, 0] }, topR: { hand: [-14, -56, 222], d: [-0.2, -0.2, 1], n: [-1, 0, 0] },
  },
});
/** The fan hauled in again BY TURNS, so that no hand lies on the next: first every other arm, its fingers furrowing the floor, then two of the four between them, then the last two. */
const HAULS = { trunk: [[0, 0, 0, 0, 0], [0, 0, 2, 0, 0], [-4, 0, 6, 0, 0], [-6, 0, 10, 0, 0], [-8, 0, 14, 0, 0]] as const, mouth: { p: [56, 0, 76] as V3, open: 0.55 }, heat: 1.1 };
const FAN_HALF: AgPose = but(FAN, { ...HAULS, shot: (FAN.shot ?? []).map(([d, r], i) => [d, i % 2 ? r : 70, 0] as const) });
const FAN_LAST: AgPose = but(FAN, { ...HAULS, shot: (FAN.shot ?? []).map(([d, r], i) => [d, i % 4 === 3 ? r * 0.8 : 70, 0] as const) });
const FAN_BACK: AgPose = but(FAN, { ...HAULS, shot: (FAN.shot ?? []).map(([d]) => [d, 70, 0] as const) });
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
const GULPS: AgPose = but({ ...GATHERS, shot: undefined }, { mouth: { p: [44, 0, 142], d: [0.8, 0, 0.6], open: 0.45 }, heat: 2, arms: { frontL: { hand: [52, 74, 34], d: [0.8, 0.2, -0.5], n: [0.6, 0, 0.8] }, frontR: { hand: [52, -74, 34], d: [0.8, -0.2, -0.5], n: [0.6, 0, 0.8] } } });
/** SOMETHING KICKS IT FROM WITHIN, behind its right flank: the breast there jumps out and it bends double round it; `k` how hard. */
const kicked = (k: number): AgPose => but(STANDS, { trunk: [[6 * k, -6 * k, 0, 4 * k, 8 * k], [2 * k, -30 * k, 8 * k, 14 * k, 22 * k], [-6 * k, -40 * k, 10 * k, 14 * k, 28 * k], [-14 * k, -34 * k, -14 * k, 4 * k, 8 * k], [-26 * k, -46 * k, -36 * k, 0, 0]],
  mouth: { p: [62 - 22 * k, -58 * k, 90 - 38 * k], open: 0.8 + 0.3 * k, d: norm3([0.93 - 0.35 * k, -0.95 * k, 0.36 - 0.3 * k]) }, heat: 1.1 + 0.8 * k, jaws: 0.3 + 0.6 * k, look: -40 * k, nod: 18 * k,
  arms: { hindR: { hand: [-46, -82 - 44 * k, 13] }, frontR: { hand: [54 - 6 * k, -80 - 26 * k, 15] }, backR: { hand: [-70 + 6 * k, -40 - 62 * k, 142 - 10 * k] }, topR: { hand: [-20 * k, -56 - 66 * k, 164 - 34 * k] }, reachR: { hand: [108 - 70 * k, -82 - 50 * k, 88 - 20 * k] }, topL: { hand: [36 - 20 * k, 40 + 10 * k, 166 + 6 * k] }, backL: { hand: [-54, 60 - 10 * k, 132 + 30 * k] } } });
/** and that much of it is gone: sunk in on that side, the rest of it thrown over to its left, its right hand flung up for its balance: the ribs hang open on their hinges. (The bones that fly from the hole: amalgam_giant.gd holed.) */
const HOLLOW: AgPose = but(STANDS, { door: 1, trunk: [[0, 18, -2, -3, -6], [2, 34, -4, -3, -6], [4, 42, -2, -2, -6], [2, 40, -2, -2, -4], [2, 30, -4, 0, -2]], mouth: { p: [62, 34, 84], open: 1.1, d: norm3([0.8, 0.5, 0.34]) }, heat: 1.7, jaws: 1, look: -50,
  arms: { hindR: { hand: [-66, -66, 13], pole: [-0.7, -0.5, 0.2] }, frontR: { hand: [96, -62, 15], pole: [0.3, -0.7, 0.5] }, backR: { hand: [-84, -6, 160] }, topR: { hand: [30, -44, 182], pole: [0.3, -0.5, 0.6] }, reachR: { hand: [122, -46, 100] }, reachL: { hand: [100, 104, 92] }, frontL: { hand: [60, 116, 14] }, hindL: { hand: [-44, 122, 12] } } });
/** IT SHUTS THE HOLE with a hand: the trunk back over it, its right hand pressed on the broken breast. */
const SHUTS: AgPose = but(STANDS, { door: 0.12, trunk: [[0, 4, 0, 0, 0], [0, 8, -4, -2, -4], [0, 6, -6, -2, -4], [-2, 2, -6, 0, 0], [-6, -8, -10, 0, 0]], mouth: { p: [56, -14, 78], open: 0.35, d: [0.9, -0.3, 0.3] }, heat: 0.7, look: -50, nod: 14, jaws: 0,
  arms: { backR: { hand: [-46, -74, 98], pole: [-0.5, -0.8, 0.6], d: [0.5, 0.5, -0.7], n: [0.2, -0.9, 0.3], curl: 0.3 }, topR: { hand: [-6, -88, 100], pole: [0.2, -1, 0.5], d: [-0.6, 0.35, -0.6], n: [0, -0.9, 0.3], curl: 0.3 } } });

/** IT RIPS ITSELF OPEN for the rain: half reared, its great hands sunk in its own breast, the others in its hump, hauling. */
export const RIPS: AgPose = but({ ...GATHERS, shot: undefined }, { trunk: [[4, 0, 0, 2, 4], [2, 0, 2, 0, 0], [0, 0, 6, -2, -2], [2, 0, 4, -3, -4], [4, 0, 2, 0, -4]], mouth: { p: [44, 0, 152], d: [0.82, 0, 0.56], open: 0.7 }, heat: 1.1, jaws: 1, arms: {
  frontL: { hand: [34, 66, 118], pole: [0.2, 1, -0.1], d: [-0.55, -0.8, 0.1], n: [0.7, -0.2, 0.7], curl: 0.75 }, frontR: { hand: [34, -66, 118], pole: [0.2, -1, -0.1], d: [-0.55, 0.8, 0.1], n: [0.7, 0.2, 0.7], curl: 0.75 },
  reachL: { hand: [-10, 70, 168], pole: [0.2, 0.9, 0.6], d: [-0.4, -0.75, -0.4], n: [0, 0.3, 1], curl: 0.6 }, reachR: { hand: [-10, -70, 168], pole: [0.2, -0.9, 0.6], d: [-0.4, 0.75, -0.4], n: [0, -0.3, 1], curl: 0.6 },
  topL: { hand: [-26, 36, 182], pole: [0, 0.6, 1], d: [-0.4, -0.5, -0.8], n: [-0.5, 0, 0.6], curl: 0.5 }, topR: { hand: [-34, -40, 178], pole: [0, -0.6, 1], d: [-0.4, 0.5, -0.8], n: [-0.5, 0, 0.6], curl: 0.5 },
} });
/** Flung open: the crown, thinner by what it threw. */
const THROWS: AgPose = but(CROWN, { trunk: [[0, 0, 0, 0, 0], [0, 0, 2, -3, -5], [-2, 0, 4, -4, -7], [-4, 0, 6, -4, -8], [-6, 0, 6, -2, -6]], mouth: { d: [0.88, 0, 0.48], p: [40, 0, 186], open: 1.12 }, heat: 2, jaws: 1 });
/** Its four arms buckle a moment after the slam: the elbows go out, the trunk drops between them. */
const BUCKLED: AgPose = but(PRESSED, { arms: { frontL: { pole: [-0.1, 1, 0.35] }, frontR: { pole: [-0.1, -1, 0.35] }, hindL: { pole: [-0.3, 0.9, 0.3] }, hindR: { pole: [-0.3, -0.9, 0.3] } }, jaws: 1 });
/** It heaves itself up again, one great arm first. */
const HEAVES: AgPose = but(SLAM, { trunk: [[-4, 0, 0, -8, -10], [0, 3, 2, -4, 0], [-2, 6, 4, -1, 2], [-6, 8, 4, 0, 0], [-10, 8, 6, -2, -2]], mouth: { p: [64, 6, 74], open: 0.75, d: [0.92, 0.1, 0.36] }, heat: 0.9, jaws: 0.4,
  arms: { frontL: STANDS.arms.frontL, reachL: { hand: [84, 90, 108] }, reachR: { hand: [92, -84, 92] } } });
/** THE LAST OF THE DEVOURING: it rears off the floor with its jaws at their widest, over what it dragged there. */
export const LOOMS: AgPose = but(GAPES, { trunk: [[-14, 0, 0, -20, -14], [-10, 0, 2, -6, -4], [-8, 0, 6, 0, 2], [-10, 0, 6, 0, 2], [-8, 0, 6, 0, 0]], mouth: { p: [10, 0, 206], d: [0.92, 0, 0.36], open: 1.35, s: 76 }, heat: 2 });
/** Its hands raking the floor in toward the mouth, one and then the other. */
const rakes = (k: number): AgPose => but(DEVOUR, { mouth: { p: [62, 3 * k, 60 + 2 * Math.abs(k)] }, arms: {
  frontL: { hand: [k > 0 ? 88 : 44, 120, k > 0 ? 16 : 11], curl: k > 0 ? 0.05 : 0.4 }, frontR: { hand: [k > 0 ? 44 : 88, -120, k > 0 ? 11 : 16], curl: k > 0 ? 0.4 : 0.05 } } });

/** UP ON ITS HIND HANDS for the floor arms: its four great arms hauled overhead, each hand shut to a spearhead and turned down. */
export const RAISED: AgPose = but(CROWN, {
  trunk: [[-52, 0, 13, -38, -24], [-36, 0, 22, -12, -6], [-20, 0, 10, 3, 11], [-6, 0, -4, 0, 2], [2, 0, -12, -5, -5]], mouth: { p: [46, 0, 156], d: [0.93, 0, 0.36], open: 0.95, s: 55 }, heat: 1.7, jaws: 0.8,
  arms: {
    frontL: { hand: [-14, 104, 238], pole: [-0.6, 0.9, 0.1], d: [0.86, -0.1, -0.35], n: [0.35, 0, 0.9], spread: 0.35 }, frontR: { hand: [-14, -104, 238], pole: [-0.6, -0.9, 0.1], d: [0.86, 0.1, -0.35], n: [0.35, 0, 0.9], spread: 0.35 },
    reachL: { hand: [24, 48, 252], pole: [-0.8, 0.5, 0.1], d: [0.88, 0, -0.3], n: [0.3, 0, 0.9], spread: 0.35 }, reachR: { hand: [24, -48, 252], pole: [-0.8, -0.5, 0.1], d: [0.88, 0, -0.3], n: [0.3, 0, 0.9], spread: 0.35 },
    hindL: { ...STANDS.arms.hindL, hand: [-34, 92, 13] }, hindR: { ...STANDS.arms.hindR, hand: [-34, -92, 13] },
    topL: { ...STANDS.arms.topL, hand: [-26, 52, 214] }, topR: { ...STANDS.arms.topR, hand: [-50, -60, 206] }, backL: { ...STANDS.arms.backL, hand: [-96, 62, 150] }, backR: { ...STANDS.arms.backR, hand: [-104, -44, 156] } },
});
/** DRIVEN IN LIKE STAKES, up to the shoulder: the trunk hung low between them, the skulls bowed to where they went. */
export const DRIVEN: AgPose = but(SLAM, {
  trunk: [[-4, 0, 10, -6, -12], [2, 0, 12, -2, 0], [2, 0, -6, 0, 2], [6, 0, -26, 0, 0], [6, 0, -22, -2, -2]], mouth: { p: [80, 0, 52], d: [0.97, 0, 0.18], open: 0.7, s: 55 }, heat: 1.7, jaws: 0.6, nod: 34,
  arms: {
    frontL: { hand: [92, 100, -44], pole: [-0.2, 0.8, 0.6], d: [0.45, 0.05, -0.89], n: [0.97, 0, 0.2], floor: false, spread: 0.35, u: 0.7 }, frontR: { hand: [92, -100, -44], pole: [-0.2, -0.8, 0.6], d: [0.45, -0.05, -0.89], n: [0.97, 0, 0.2], floor: false, spread: 0.35, u: 0.7 },
    reachL: { hand: [106, 64, -58], pole: [0.2, 0.9, 0.5], d: [0.2, 0.1, -0.97], n: [0.97, 0, 0.2], spread: 0.35, u: 0.76, up: 66, fore: 64 }, reachR: { hand: [106, -64, -58], pole: [0.2, -0.9, 0.5], d: [0.2, -0.1, -0.97], n: [0.97, 0, 0.2], spread: 0.35, u: 0.76, up: 66, fore: 64 },
    hindL: { ...STANDS.arms.hindL, hand: [-48, 100, 13] }, hindR: { ...STANDS.arms.hindR, hand: [-48, -100, 13] } },
});
/** It hauls at them and they hold: heaved up on one side (`k` 1 its left, -1 its right). */
const strains = (k: number): AgPose => but(DRIVEN, { trunk: [[-6, 0, 0, 0, 0], [-6, 2 * k, 4, 2, 0], [-6, 6 * k, 10, 2, 0], [-4, 9 * k, 9, 0, 2], [-4, 11 * k, 6, 0, 2]], mouth: { p: [74, 10 * k, 60], open: 0.45 }, heat: 1.2, look: 12 * k, jaws: 0.1, arms: { topL: { hand: [16, 60, 160 + 12 * k] }, topR: { hand: [10, -60, 160 - 12 * k] } } });
/** AND WRENCHES THEM OUT, one after the other. */
const freed = (P: AgPose, n: 'frontL' | 'frontR' | 'reachL' | 'reachR', o: Over): AgPose => { const g = n.endsWith('L') ? 1 : -1; return but(P, { nod: 10, ...o, arms: { ...o.arms, [n]: n.startsWith('front') ? { hand: [44, 116 * g, 112] as V3, pole: [-0.5, 0.8 * g, -0.4] as V3, d: [0.5, 0.4 * g, 0.75] as V3, n: [-0.8, 0, 0.5] as V3, curl: 0.35, spread: 1 } : { hand: [92, 84 * g, 118] as V3, pole: [-0.2, 0.7 * g, -0.4] as V3, d: [0.75, 0.2 * g, 0.6] as V3, n: [-0.6, 0, 0.8] as V3, curl: 0.35, spread: 1 } } }); };
const OUT1 = freed(strains(1), 'frontL', { trunk: [[0, 0, 0, 0, 0], [0, -4, 2, 0, 0], [-2, -8, 4, 0, 0], [-4, -12, 0, 0, 0], [-4, -12, -2, 0, 0]], mouth: { p: [70, -4, 62], open: 0.6 } });
const OUT2 = freed(but(OUT1, { arms: { frontL: STANDS.arms.frontL } }), 'frontR', { trunk: [[0, 0, 0, 0, 0], [0, 6, 0, 0, 0], [0, 14, 0, 0, 0], [0, 20, -2, 0, 0], [0, 20, -2, 0, 0]], mouth: { p: [68, 8, 62], open: 0.6 } });
const OUT3 = freed(freed(but(OUT2, { arms: { frontR: STANDS.arms.frontR } }), 'reachL', {}), 'reachR', { trunk: [[0, 0, 0, 0, 0], [0, -4, 0, 0, 0], [0, -8, 0, 0, 0], [-4, -12, 14, 0, 0], [-8, -12, 18, 0, 0]], mouth: { p: [64, 0, 88], open: 0.7 } });

type Key = readonly [frame: number, pose: AgPose, ease?: 'in' | 'out' | 'hit' | 'fall'];
const swayed = (P: AgPose, k: number): AgPose => but(P, { trunk: P.trunk.map((_, i) => [0, 0.5 * i * k, 0.4 * i * k, 0, 0] as const), heat: P.heat * (1 + 0.08 * k), arms: Object.fromEntries(Object.entries(P.arms).filter(([, a]) => !a.floor).map(([n, a]) => [n, { hand: [a.hand[0] + 4 * k * (hash(n.length, 1, 3) - 0.3), a.hand[1] + 3 * k, a.hand[2] + 5 * k] as V3 }])) });
/** From the rain's slam on: frames from it. */
const DOWN: readonly Key[] = [[0, SLAM, 'hit'], [4, BUCKLED, 'out'], [16, BUCKLED], [29, HEAVES], [44, STANDS]];
/** THE MOVES: whole poses at frames, 30 a second; the blow's frame is its rule's own. */
export const AG_MOVES: Readonly<Record<string, readonly Key[]>> = {
  attack: [[0, STANDS], [14, GATHERS, 'out'], [27, swayed(GATHERS, 1)], [32, FAN, 'hit'], [44, FAN], [54, FAN_HALF, 'in'], [62, FAN_LAST, 'in'], [69, FAN_BACK, 'in'], [78, STANDS, 'out']],
  rain: [[0, STANDS], [8, COILED, 'out'], [18, RIPS, 'out'], [27, swayed(RIPS, 1)], [32, THROWS, 'hit'], [40, swayed(THROWS, 1)], ...DOWN.map(([f, p, e]) => [f + 44, p, e] as const)],
  floorArms: [[0, STANDS], [10, COILED, 'out'], [22, RAISED, 'out'], [36, swayed(RAISED, -1)], [40, DRIVEN, 'hit'], [44, but(DRIVEN, { trunk: [[0, 0, 0, 0, 0], [0, 0, -4, 0, 4], [0, 0, -8, -2, 4], [2, 0, -8, -2, 4], [2, 0, -8, -2, 4]], mouth: { p: [82, 0, 44], open: 0.85 }, jaws: 1 }), 'out'], [50, strains(1), 'in'], [56, strains(-1)], [63, OUT1, 'in'], [69, OUT2, 'in'], [75, OUT3, 'in'], [84, STANDS, 'out']],
  devour: [[0, STANDS], [10, COILED, 'out'], [24, GAPES, 'out'], [34, swayed(GAPES, 1)], [38, DEVOUR, 'hit'], [44, rakes(1)], [50, rakes(-1)], [54, rakes(1)], [61, LOOMS, 'out'], [62, LOOMS], [66, BITES, 'hit'], [72, BITES], [82, GULPS, 'out'], [96, STANDS]],
  burst: [[0, STANDS], [4, kicked(0.6), 'hit'], [9, kicked(0.12), 'out'], [13, kicked(1), 'hit'], [15, kicked(1)], [18, HOLLOW, 'hit'], [29, HOLLOW], [37, SHUTS, 'out'], [40, SHUTS], [45, STANDS]],
  die: [[0, STANDS], [14, CROWN, 'out'], [30, swayed(CROWN, 1)], [31, but(CROWN, { apart: 0.02 }), 'fall'], [91, but(CROWN, { apart: 2.02 }), 'fall']],
};
/** STANDING IT IS NEVER STILL, `u` 0 to 1 round: its breath in the trunk and in the fire; a hand comes down and feels over the floor toward him, then the other; the skulls turn. */
export function idleAt(u: number): AgPose {
  const a = u * 2 * Math.PI, b = Math.sin(a), feel = (k: number): number => Math.max(0, Math.sin(a + k)) ** 0.8;
  const hand = (sg: number, k: number): Partial<Arm> => { const f = feel(k); return { hand: [108 - 14 * f, sg * (82 - 22 * f), 88 - 52 * f], d: [0.95, sg * (-0.25 + 0.2 * f), -0.2 - 0.15 * f], curl: 0.12 + 0.12 * f }; };
  return { ...but(STANDS, { trunk: [[0, 0, 0, 0, 0], [0, 0, 0.6 * b, 0.5 * b, 0.6 * b], [0, 0.6 * b, 1.6 * b, 1 * b, 1.4 * b], [0, 1.2 * b, 2.6 * b, 1.4 * b, 1.6 * b], [1 * b, 1.6 * b, 2.6 * b, 0.8 * b, 0.8 * b]],
    mouth: { p: [62 + 1.5 * b, 1.8 * b, 90 + 2.2 * b], open: 0.62 + 0.14 * Math.sin(a - 0.8) }, heat: 0.62 + 0.26 * Math.sin(a - 0.8), look: 16 * Math.sin(a + 1), jaws: 0.25 + 0.2 * b,
    arms: { reachL: hand(1, 0), reachR: hand(-1, Math.PI), topL: { hand: [36 + 6 * b, 40, 166 + 4 * Math.cos(a)] }, topR: { hand: [0 - 5 * b, -56, 164 + 4 * Math.sin(a + 2)] }, backL: { hand: [-58, 66 + 4 * b, 132 + 3 * Math.cos(a)] }, backR: { hand: [-70, -40 + 4 * b, 142 - 3 * b] } } }), t: u };
}
/** ITS CRAWL: 0.8 tiles a second, once round in WALK_FOR. */
export const WALK_FOR = 1.6;
const STRIDE = (0.8 * WALK_FOR * 39.19) / 0.82;
/** Four arms set down one after another, each with its weight: the trunk drops onto a hand as it lands and is hauled over it; the drift drags. A hand on the floor stays where it is. */
export function walkAt(u: number): AgPose {
  const SW = 0.22, at = { frontL: 0, hindR: 0.25, frontR: 0.5, hindL: 0.75 } as const;
  const arm = (n: keyof typeof at): Partial<Arm> => {
    const w = (((u - at[n]) % 1) + 1) % 1, A = STANDS.arms[n], half = (STRIDE * (1 - SW)) / 2;
    if (w >= SW) return { hand: [A.hand[0] + half - STRIDE * (w - SW), A.hand[1], A.hand[2]] };
    const k = w / SW, e = k * k * (3 - 2 * k), up = Math.sin(Math.PI * k ** 0.8);
    return { hand: [A.hand[0] - half + 2 * half * e, A.hand[1] * (1 + 0.05 * up), A.hand[2] + 34 * up], d: [A.d[0], A.d[1], A.d[2] - 0.55 * up], floor: k > 0.97, curl: 0.05 + 0.3 * up };
  };
  // (how far each hand has just landed: the drop onto it; and which side is off the floor)
  const drop = (n: keyof typeof at): number => { const w = (((u - at[n] - SW) % 1) + 1) % 1; return Math.exp(-w * 13); }, off = (n: keyof typeof at): number => { const w = (((u - at[n]) % 1) + 1) % 1; return w < SW ? Math.sin((Math.PI * w) / SW) : 0; };
  const fall = 13 * (drop('frontL') + drop('frontR')), hind = 11 * (drop('hindL') + drop('hindR')), side = 10 * (off('frontR') + off('hindR') - off('frontL') - off('hindL')), rise = 8 * (off('frontL') + off('frontR'));
  const go = 5 * (drop('frontL') + drop('frontR') - drop('hindL') - drop('hindR'));
  return { ...but(STANDS, { trunk: [[-go, 0, 0, 0, 0], [0, 0.3 * side, -0.6 * hind, 0, 0], [go * 0.4, 0.7 * side, -hind, 0, 1], [go, side, rise * 0.6 - 0.7 * fall - 0.3 * hind, 0, 1], [go, 1.2 * side, rise - fall, 0, 0]],
    mouth: { p: [62 + go, 1.3 * side, 90 + rise - 1.1 * fall], open: 0.6 + 0.02 * fall }, heat: 0.7 + 0.03 * fall, look: 1.6 * side, jaws: 0.2 + 0.06 * fall,
    arms: { frontL: arm('frontL'), frontR: arm('frontR'), hindL: arm('hindL'), hindR: arm('hindR'),
      reachL: { hand: [108 + go, 80 + side, 70 + 2 * rise - fall] }, reachR: { hand: [108 + go, -80 + side, 74 + 2 * rise - fall] }, topL: { hand: [36 - go, 40 + 1.6 * side, 166 - 1.4 * fall] }, topR: { hand: [0 - go, -56 + 1.6 * side, 164 - 1.4 * fall] }, backL: { hand: [-58, 66 + side, 132 - hind] }, backR: { hand: [-70, -40 + side, 142 - hind] } } }), t: u };
}
/** Along a line of whole poses, at frame `f`. */
function along2(K: readonly Key[], f: number): AgPose {
  let i = 0;
  while (i + 2 < K.length && f >= K[i + 1][0]) i++;
  const [f0, a] = K[i], [f1, b, e] = K[i + 1], x = clamp((f - f0) / (f1 - f0));
  const go = (y: number): number => (e === 'fall' ? y : e === 'hit' ? y * y : e === 'in' ? y ** 1.8 : e === 'out' ? 1 - (1 - y) ** 2.2 : y * y * (3 - 2 * y));
  // (the hands behind the trunk, and in a blow they come last and land with it)
  return mixAg(a, b, go(x), e === 'hit' ? x ** 2.4 : go(clamp(x * 1.15 - 0.15)));
}
const AG_ENTRANCE: [string, Key[]][] = [];
/** Its pose at frame `f` of a move. */
export function agAt(move: string, f: number): AgPose {
  if (move === 'idle') return idleAt(f);
  if (move === 'walk') return walkAt(f);
  return { ...along2(AG_MOVES[move], f), t: f / 30 };
}

// --- ITS ENTRANCE, on the clock of its scene (godot/scripts/boss_cines/amalgam.gd, amalgam_entrance_times.gd): the same body from a first handful of bones to its fight's stand ---
/** Seconds from when the heap begins. */
export const RISE = { half: 1.35, gather: 1.6, rears: 1.8, up: 2.2, us: 2.75, back: 3.72, throw: 4.0, hit: 4.2, settled: 4.85, heave: 1.2, heaves: 0.44, gapes: 0.6 } as const;
/** How far before where it stood up its fight stands, tiles, in its own lengths. */
const ON = (1.25 * 39.19) / 0.82;
const small = (P: AgPose, k: number): Record<string, Partial<Arm>> => Object.fromEntries(Object.entries(P.arms).map(([n, a]) => [n, { k: a.k * k, up: a.up * k, fore: a.fore * k, big: a.big * k }]));
/** THE FIRST HANDFUL: a drift no higher than a boot, its mouth shut and dark in it. */
const HANDFUL: AgPose = { ...but(CROWN, { arms: small(CROWN, 0.12) }), trunk: [{ p: [-4, 0, 1], r: 22, s: 24 }, { p: [-6, 0, 5], r: 18, s: 20 }, { p: [-4, 0, 9], r: 14, s: 16 }, { p: [0, 0, 11], r: 10, s: 12 }, { p: [4, 0, 11], r: 8, s: 10 }],
  mouth: { p: [8, 0, 10], d: [0.9, 0, 0.44], open: 0, s: 9 }, heat: 0, drift: 1, jaws: 0 };
Object.assign(HANDFUL.arms, Object.fromEntries(Object.entries(HANDFUL.arms).map(([n, a], i) => [n, { ...a, hand: [2 + 5 * Math.cos(i * 2.4), 6 * Math.sin(i * 2.4), 9] as V3, floor: false }])));
/** HALF MADE: a steep heap climbing on itself, two arms out of it already hauling up the rest. */
const HALF: AgPose = { ...but(CROWN, { arms: { ...small(CROWN, 0.55), ...Object.fromEntries((['frontL', 'frontR'] as const).map((n) => [n, { ...STANDS.arms[n], hand: [58, n === 'frontL' ? 84 : -84, 14] as V3 }])), hindL: { ...STANDS.arms.hindL, k: 6, big: 3.6 }, hindR: { ...STANDS.arms.hindR, k: 6, big: 3.6 } } }),
  trunk: [{ p: [-8, 0, 2], r: 58, s: 66 }, { p: [-12, 0, 22], r: 40, s: 48 }, { p: [-10, 0, 46], r: 33, s: 40 }, { p: [-2, 0, 68], r: 30, s: 38 }, { p: [10, 0, 80], r: 26, s: 34 }], mouth: { p: [22, 0, 82], d: [0.92, 0, 0.38], open: 0.12, s: 32 }, heat: 0.35, drift: 1, jaws: 0 };
for (const [i, n] of (['reachL', 'reachR', 'topL', 'topR', 'backL', 'backR'] as const).entries()) (HALF.arms as Record<string, Arm>)[n] = { ...HALF.arms[n], hand: [[40, 52, 96], [42, -50, 90], [20, 40, 124], [16, -44, 120], [-40, 40, 96], [-46, -36, 100]][i] as unknown as V3 };
/** Flung wider still on the last word of its line; and drawn back to fall. */
const FLUNG: AgPose = but(CROWN, { mouth: { open: 1.2, s: 60 }, heat: 2.1, jaws: 1, arms: { frontL: { hand: [34, 128, 238] }, frontR: { hand: [34, -128, 238] }, hindL: { hand: [62, 148, 168] }, hindR: { hand: [62, -148, 168] } } });
const LEANS: AgPose = but(CROWN, { trunk: [[-4, 0, 0, 0, 0], [-6, 0, 0, 0, 0], [-14, 0, 2, 0, 0], [-24, 0, 6, 0, 0], [-32, 0, 8, 0, 0]], mouth: { p: [10, 0, 192], d: [0.8, 0, 0.6], open: 1.15 }, heat: 2, arms: { frontL: { hand: [-26, 112, 246] }, frontR: { hand: [-26, -112, 246] }, reachL: { hand: [-14, 54, 278] }, reachR: { hand: [-14, -54, 278] } } });
/** Its last word: planted wide, the mouth heaved up at him, at its widest. */
const GLARES: AgPose = but(STANDS, { trunk: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [2, 0, 4, 0, 0], [4, 0, 12, 1, 2], [6, 0, 20, 2, 4]], mouth: { p: [70, 0, 118], d: [0.88, 0, 0.47], open: 1.15, s: 58 }, heat: 2, jaws: 1, arms: { reachL: { hand: [92, 96, 128] }, reachR: { hand: [92, -96, 128] }, topL: { hand: [30, 54, 196] }, topR: { hand: [6, -62, 192] } } });
const f30 = (s: number): number => s * 30;
AG_ENTRANCE.push(...[
  ['rise', [[0, HANDFUL], [f30(0.75), mixAg(HANDFUL, HALF, 0.5), 'in'], [f30(RISE.half), HALF], [f30(RISE.gather), COILED], [f30(RISE.rears), COILED], [f30(RISE.up), CROWN, 'out'], [f30(RISE.us) - 3, swayed(CROWN, 1)], [f30(RISE.us) + 3, FLUNG, 'out'], [f30(RISE.back) - 4, swayed(FLUNG, 0.6)], [f30(RISE.throw), LEANS], [f30(RISE.hit), SLAM, 'hit']]],
  ['down', [[0, SLAM], [4, BUCKLED, 'out'], [10, BUCKLED], [19.5, COILED]]],
  ['heave', [[0, COILED], [f30(RISE.heaves), COILED], [f30(RISE.gapes), GLARES, 'out'], [f30(0.95), swayed(GLARES, 1)], [f30(RISE.heave), idleAt(0)]]],
] as [string, Key[]][]);
/** Its pose at second `t` of a list of its entrance. */
export function entersAt(list: string, t: number): AgPose {
  const P = along2((AG_ENTRANCE.find(([n]) => n === list) as [string, Key[]])[1], t * 30);
  // (thrown down it goes on before where it stood up; its fight stands there)
  const on = list === 'rise' ? ON * clamp((t - RISE.throw) / (RISE.hit - RISE.throw)) ** 2 : 0, go = (v: V3): V3 => [v[0] + on, v[1], v[2]];
  return on ? { ...P, t, trunk: P.trunk.map((r) => ({ ...r, p: go(r.p) })), mouth: { ...P.mouth, p: go(P.mouth.p) }, arms: Object.fromEntries(Object.entries(P.arms).map(([n, a]) => [n, { ...a, hand: go(a.hand) }])) } : { ...P, t };
}
