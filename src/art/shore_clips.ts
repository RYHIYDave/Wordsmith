// HOW THE SHORE'S FOUR MOVE (src/art/shore_mobs.ts are their bodies): every list of theirs, thirty frames a second, each frame a pose. tools/shore_mobs_bake.ts bakes them,
// tools/shore_mobs_sheet.ts lays them out to look at. `hold`: how many frames a picture stands; `sharp`: the frames between which each is a picture of its own.
import type { Put } from './ship_shore';
import * as M from './shore_mobs';
import type { EelPose, GullPose, HulkPose, LionPose, V } from './shore_mobs';

export type Clip = { n: number; hold: number; sharp?: [number, number]; loop?: boolean; at: (f: number, yaw: number, o: V) => Put[] };
const sin = Math.sin, PI = Math.PI;
type Keys<T> = readonly (readonly [number, T])[];
const ease = (k: number): number => k * k * (3 - 2 * k);
/** Between its keys: [frame, value] ... ; smooth, or straight (`line`). */
export function key(K: Keys<number>, f: number, line = false): number {
  if (f <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const k = (f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (line ? k : ease(k)); }
  return K[K.length - 1][1];
}
/** The same for whole poses of numbers and places. */
export function between<T extends object>(K: Keys<T>, f: number, line = false): T {
  if (f <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (f <= K[i][0]) {
    let k = (f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); if (!line) k = ease(k);
    const mix = (a: unknown, b: unknown): unknown => (typeof b === 'number' ? (a as number ?? 0) + (b - ((a as number) ?? 0)) * k : Array.isArray(b) ? b.map((q, n) => mix((a as unknown[])[n], q)) : b);
    const A = K[i - 1][1] as Record<string, unknown>, B = K[i][1] as Record<string, unknown>;
    return Object.fromEntries(Object.keys({ ...A, ...B }).map((q) => [q, mix(A[q], B[q] ?? A[q])])) as T;
  }
  return K[K.length - 1][1];
}

// --- THE SAND EEL: a heap that runs; it stops, the sand goes in over it, two eyes in the hole; up, and down on him with its jaws; then it is up, and has to get under again ---
type N4 = [V, V, V, V];
const E = {
  low: { neck: [[-0.62, 0, -0.5], [-0.62, 0, -0.35], [-0.6, 0, -0.2], [-0.55, 0, -0.05]] as N4, aim: 1.2, turn: 0, gape: 1.3, hump: 0, crown: 0.5 },
  up: { neck: [[-0.62, 0, -0.35], [-0.66, 0, 0.5], [-0.62, 0, 1.05], [-0.42, 0, 1.6]] as N4, aim: 1.05, turn: 0, gape: 1.7, hump: 0, crown: 1.8 },
  over: { neck: [[-0.7, 0, -0.3], [-0.84, 0, 0.95], [-0.45, 0, 1.75], [0.12, 0, 1.5]] as N4, aim: 0.15, turn: 0, gape: 1.9, hump: 0.3, crown: 1.7 },
  shut: { neck: [[-0.74, 0, -0.28], [-0.78, 0, 1.15], [0.05, 0, 1.45], [0.52, 0, 0.36]] as N4, aim: -0.62, turn: 0, gape: 0.12, hump: 0.9, crown: 1.4 },
  sway: { neck: [[-0.74, 0, -0.28], [-0.86, 0.02, 1.15], [-0.2, 0.05, 1.45], [0.2, 0.03, 0.82]] as N4, aim: -0.1, turn: 0, gape: 1, hump: 1, crown: 1 },
  side: { neck: [[-0.7, 0, -0.25], [-0.75, 0.35, 0.75], [-0.35, 1.0, 0.85], [0.12, 1.12, 0.14]] as N4, aim: -0.5, turn: 0.35, gape: 0.5, hump: 0.7, crown: 1 },
  in: { neck: [[-0.55, 0.1, -0.2], [-0.45, 0.35, 0.95], [0.05, 1.05, 0.8], [0.3, 1.3, -0.45]] as N4, aim: -1.2, turn: 0.35, gape: 0.1, hump: 0, crown: 0.9 },
  under: { neck: [[-0.55, 0.1, -0.3], [-0.4, 0.4, 0.42], [0.1, 1.05, 0.34], [0.3, 1.3, -0.5]] as N4, aim: -1.2, turn: 0.35, gape: 0.1, hump: -0.4, crown: 0.8, thick: 0.95 },
  gone: { neck: [[-0.55, 0.1, -0.6], [-0.4, 0.45, -0.12], [0.1, 1.05, -0.2], [0.3, 1.3, -0.8]] as N4, aim: -1.2, turn: 0.35, gape: 0.1, hump: -0.5, crown: 0.6, thick: 0.85 },
  mast: { neck: [[-0.62, 0, -0.35], [-0.63, 0, 0.55], [-0.6, 0, 1.2], [-0.58, 0, 1.85]] as N4, aim: 1.5, turn: 0, gape: 2, hump: 0, crown: 1.3 },
  falls: { neck: [[-0.62, 0, -0.3], [-0.35, 0, 0.42], [0.02, 0, 0.9], [0.5, 0, 1.3]] as N4, aim: 0.72, turn: 0, gape: 1.8, hump: 0, crown: 1.1 },
  flat: { neck: [[-0.72, 0, -0.12], [-0.3, 0.03, 0.2], [0.35, -0.03, 0.16], [1.1, 0.02, 0.17]] as N4, aim: 0.02, turn: 0, gape: 1.2, hump: -0.3, crown: 0.9 },
  hops: { neck: [[-0.72, 0, -0.2], [-0.35, 0, 0.42], [0.3, 0.02, 0.5], [1.05, 0, 0.3]] as N4, aim: -0.15, turn: 0, gape: 1.6, hump: -0.3, crown: 0.9 },
};
const sways = (f: number, n: number): EelPose => { const a = (f / n) * 2 * PI, q = structuredClone(E.sway) as EelPose; const k = q.neck!; k[2][1] += 0.16 * sin(a); k[3][1] += 0.3 * sin(a - 0.5); k[3][2] += 0.07 * sin(2 * a); q.turn = 0.3 * sin(a - 0.8); q.gape = 0.65 + 0.45 * Math.max(0, sin(3 * a)); return q; };
const eel: Record<string, Clip> = {
  idle: { n: 48, hold: 6, loop: true, at: (f, y, o) => M.eel(o, y, { ridge: 0.5, fin: 0.3 + 0.16 * sin((f / 48) * 2 * PI) }) },
  walk: { n: 12, hold: 1, loop: true, at: (f, y, o) => M.eel(o, y, { ridge: 1, fin: 1, run: (f / 12) * M.RAN }) },
  attack: { n: 36, hold: 2, sharp: [15, 28], at: (f, y, o) => f < 17
    ? M.eel(o, y, { ridge: key([[0, 1], [5, 0.75], [12, 0.35]], f), fin: key([[0, 1], [4, 0]], f), sink: key([[2, 0], [10, 1]], f), eyes: key([[6, 0], [12, 1], [16, 1.5]], f) })
    : M.eel(o, y, between<EelPose>([[17, E.low], [19, E.up], [21, E.over], [24, E.shut], [27, E.shut], [35, E.sway]], f)) },
  sway: { n: 36, hold: 2, loop: true, at: (f, y, o) => M.eel(o, y, sways(f, 36)) },
  dive: { n: 24, hold: 1, at: (f, y, o) => M.eel(o, y, between<EelPose>([[0, E.sway], [8, E.side], [10, E.side], [15, E.in], [19, E.under], [23, E.gone]], f)) },
  reel: { n: 10, hold: 1, at: (f, y, o) => { const b = structuredClone(E.sway) as EelPose, k = b.neck!; k[2] = [-0.75, 0.1, 1.5]; k[3] = [-0.75, 0.3, 1.05]; b.aim = 0.5; b.turn = 0.9; b.gape = 1.8; return M.eel(o, y, between<EelPose>([[0, E.sway], [2, b], [9, E.sway]], f)); } },
  die: { n: 40, hold: 2, sharp: [8, 24], at: (f, y, o) => M.eel(o, y, { ...between<EelPose>([[0, E.sway], [5, E.mast], [11, E.mast], [16, E.falls], [18, E.flat], [21, E.hops], [24, E.flat], [39, { ...E.flat, gape: 0.7 }]], f), turn: f < 11 && f > 4 ? 0.12 * sin(f * 3) : 0 }) },
};

// --- THE WRECK GULL: it circles; it hangs, screaming, folds, and is stone; it is broad again over his head. Struck, it comes down, and is a bird on one leg ---
const G: Record<string, GullPose> = {
  glide: { heel: 0.12, pitch: -0.1, beat: [0, 0], sweep: [0, 0], close: [0, 0] },
  high: { heel: 0, pitch: 0.42, beat: [0.42, 0.42], sweep: [-0.1, -0.1], close: [0, 0], gape: 1, head: -0.35 },
  low: { heel: 0, pitch: 0.36, beat: [-0.7, -0.7], sweep: [-0.2, -0.2], close: [0, 0], gape: 1, head: -0.35 },
  tips: { heel: 0, pitch: -0.72, beat: [0, 0], sweep: [0.2, 0.2], close: [0, 0], gape: 1 },
  fold: { heel: 0, pitch: -0.98, beat: [-0.5, -0.5], sweep: [1.3, 1.3], close: [0.75, 0.75], gape: 0, head: -0.12 },
  broad: { heel: 0, pitch: 0.3, beat: [0.3, 0.3], sweep: [-0.25, -0.25], close: [0, 0], gape: 1, head: -0.2 },
  stand: { heel: 0, pitch: 0.2, beat: [-0.42, -0.42], sweep: [1.32, 1.32], close: [1, 1], legs: [1, 1], head: 0.1 },
  hurt: { heel: 0.24, pitch: 0.16, beat: [-0.82, -0.3], sweep: [0.62, 1.3], close: [0.2, 1], legs: [0, 1], head: 0.2 },
  // (dead: on its side, the wing under it open over the sand, the other shut, its feet down)
  back: { heel: 7.43, pitch: 0.04, beat: [0.48, -0.35], sweep: [0.15, 1.3], close: [0, 1], legs: [0.3, 0.55], head: 0.3, gape: 0.6 },
};
const flap = (f: number, n: number, k = 1): GullPose => { const a = (f / n) * 2 * PI, b = 0.42 * k * sin(a) - 0.18 * k; return { ...G.glide, beat: [b, b], sweep: [-0.16 * k * Math.cos(a), -0.16 * k * Math.cos(a)] }; };
export const GULL_UP = 0.66;
const gull: Record<string, Clip> = {
  idle: { n: 60, hold: 6, loop: true, at: (f, y, o) => M.gull(o, y, GULL_UP + 0.012 * sin((f / 30) * 2 * PI), false, { ...G.stand, head: key([[0, 0.1], [18, 0.1], [22, -0.25], [34, -0.25], [38, 0.35], [52, 0.35], [59, 0.1]], f) }) },
  walk: { n: 48, hold: 2, loop: true, at: (f, y, o) => M.gull(o, y, 0.9, false, f < 27 ? flap(f % 9, 9) : { ...G.glide, heel: 0.12 + 0.1 * sin(((f - 27) / 21) * PI), beat: [-0.02, 0.05 * sin(((f - 27) / 21) * PI)] }) },
  attack: { n: 44, hold: 1, at: (f, y, o) => M.gull(o, y, 0.9, false, f < 13 ? between<GullPose>([[0, G.glide], [3, G.high], [5, G.low], [7, G.high], [9, G.low], [12, G.high]], f) : between<GullPose>([[12, G.high], [14, G.tips], [17, G.fold], [24, G.fold], [27, G.broad], [31, { ...G.broad, beat: [-0.6, -0.6] }], [35, { ...G.broad, beat: [0.3, 0.3], gape: 0.6 }], [39, { ...G.glide, beat: [-0.5, -0.5] }], [43, G.glide]], f)) },
  tumble: { n: 16, hold: 1, at: (f, y, o) => M.gull(o, y, key([[0, 0.9], [16, 0.72]], f), false, { heel: (f / 16) * 2 * PI + 0.24, pitch: 0.3 * sin(f * 0.7), beat: [0.4 * sin(f * 1.3), 0.4 * sin(f * 1.3 + 2)], sweep: [0.4 + 0.3 * sin(f), 0.5 + 0.3 * sin(f + 1)], close: [0.1, 0.1], legs: [0.5, 0.6], gape: 1, head: -0.3 }) },
  hop: { n: 18, hold: 1, loop: true, at: (f, y, o) => { const k = f < 5 ? 0 : sin(((f - 5) / 13) * PI); return M.gull(o, y, GULL_UP - 0.02 + (f < 5 ? -0.09 * sin((f / 5) * PI) : 0.34 * k), false, { ...G.hurt, beat: [-0.82 + 0.75 * k, -0.3], legs: [0.1, 1 - 0.55 * k], head: 0.2 - 0.3 * k }); } },
  reel: { n: 8, hold: 1, at: (f, y, o) => M.gull(o, y, GULL_UP, false, between<GullPose>([[0, G.hurt], [2, { ...G.hurt, heel: 0.62, pitch: 0.4, beat: [0.2, -0.3], gape: 1, head: -0.4 }], [7, G.hurt]], f)) },
  rise: { n: 16, hold: 1, at: (f, y, o) => M.gull(o, y, key([[0, GULL_UP], [4, GULL_UP - 0.1], [7, 0.72], [16, 0.9]], f), false, between<GullPose>([[0, G.hurt], [4, { ...G.high, legs: [1, 1] }], [7, { ...G.low, legs: [0.6, 0.6] }], [10, G.high], [13, G.low], [15, G.glide]], f)) },
  die: { n: 40, hold: 1, at: (f, y, o) => M.gull(o, y, key([[0, 0.9], [14, 0.5], [17, 0.62], [22, 0.27]], f), false, f < 14 ? { heel: 0.5 + f * 0.36, pitch: -0.5 - 0.6 * (f / 14), beat: [0.5, -0.3 + 0.5 * sin(f)], sweep: [0.2, 0.9], close: [0, 0.4], legs: [0.3, 0.5], gape: 1 } : between<GullPose>([[14, { heel: 5.6, pitch: -1.25, beat: [0.6, 0.1], sweep: [0.1, 0.8], close: [0, 0.3], legs: [0.4, 0.6], gape: 1 }], [18, { heel: 6.6, pitch: -0.7, beat: [0.2, 0.2], sweep: [0.2, 0.8], close: [0, 0.3], legs: [0.6, 0.8], gape: 1 }], [23, G.back], [28, { ...G.back, legs: [1, 0.6] }], [33, { ...G.back, legs: [0.75, 0.3] }], [39, { ...G.back, legs: [0.7, 0.25], gape: 0.5 }]], f)) },
};


// --- THE FIGUREHEAD: it has no hind legs. It throws both claws out, digs them in and heaves; the beam it was bolted to comes after. It lunges with its whole weight, and the beam swings round after it ---
/** A leg: its elbow, its paw. `s` how far out the paw, `u` how far to the side, `h` how high. */
const leg = (k: number, s: number, u: number, h: number, es = s * 0.45 + 0.04, eh = 0.5): [V, V] => [[es, k * (u + 0.07), eh], [s, k * u, h]];
const pair = (s: number, u: number, h: number, es?: number, eh?: number): Pick<LionPose, 'L' | 'R'> => ({ L: leg(1, s, u, h, es, eh), R: leg(-1, s, u, h, es, eh) });
const LION: Record<string, LionPose> = {
  rest: { rear: 0.04, hx: 0.82, hz: 1.24, gape: 0.4, tip: 0.02, look: 0, L: leg(1, 1.2, 0.66, 0.14, 0.48), R: leg(-1, 0.86, 0.66, 0.14, 0.28), beam: -0.12, high: 0.6, droop: 0.2, bristle: 1, clods: 1, roll: 0, low: 0 },
  reach: { rear: 0.16, hx: 0.96, hz: 1.2, gape: 0.8, tip: -0.1, look: 0, ...pair(1.52, 0.6, 0.3, 0.8, 0.62), beam: -0.05, high: 0.56, droop: 0.2, bristle: 1, clods: 0, roll: 0, low: 0 },
  digs: { rear: 0.0, hx: 0.94, hz: 1.06, gape: 0.9, tip: -0.16, look: 0, ...pair(1.5, 0.62, 0.13, 0.78, 0.36), beam: 0.0, high: 0.54, droop: 0.18, bristle: 1, clods: 1.2, roll: 0, low: 0.02 },
  heave: { rear: 0.06, hx: 0.78, hz: 1.32, gape: 0.55, tip: 0.1, look: 0, ...pair(0.72, 0.7, 0.13, 0.16, 0.62), beam: 0.1, high: 0.66, droop: 0.24, bristle: 1, clods: 1.5, roll: 0, low: 0 },
  coil: { rear: -0.16, hx: 0.56, hz: 1.08, gape: 1.35, tip: 0.26, look: 0, ...pair(0.62, 0.78, 0.13, -0.02, 0.62), beam: 0.36, high: 0.46, droop: 0.12, bristle: 1.3, clods: 1.5, roll: 0, low: 0 },
  leap: { rear: 0.46, hx: 1.06, hz: 1.26, gape: 1.4, tip: -0.1, look: 0, ...pair(1.5, 0.6, 0.72, 0.8, 0.74), beam: 0.12, high: 0.66, droop: 0.34, bristle: 1.2, clods: 0, roll: 0, low: -0.12 },
  lands: { rear: -0.06, hx: 1.02, hz: 0.9, gape: 0.2, tip: -0.42, look: 0, ...pair(1.36, 0.78, 0.12, 0.66, 0.3), beam: 0.1, high: 0.56, droop: 0.02, bristle: 1, clods: 1.6, roll: 0, low: 0.04 },
  round: { rear: 0.02, hx: 0.9, hz: 1.02, gape: 0.5, tip: -0.2, look: -0.5, ...pair(1.2, 0.8, 0.13, 0.5, 0.34), beam: 1.5, high: 0.62, droop: -0.02, bristle: 1.1, clods: 1.4, roll: 0.06, low: 0.02 },
  past: { rear: 0.02, hx: 0.86, hz: 1.1, gape: 0.7, tip: -0.1, look: 0.4, ...pair(1.12, 0.76, 0.13, 0.44, 0.4), beam: -1.5, high: 0.62, droop: 0.02, bristle: 1.1, clods: 1.4, roll: -0.06, low: 0 },
  spent: { rear: 0.0, hx: 0.84, hz: 0.98, gape: 1, tip: -0.3, look: 0.1, ...pair(1.06, 0.72, 0.13, 0.42, 0.36), beam: -0.7, high: 0.52, droop: 0.2, bristle: 0.9, clods: 1.2, roll: 0, low: 0.03 },
  winds: { rear: 0.02, hx: 0.74, hz: 1.16, gape: 1, tip: 0, look: 1.0, ...pair(0.92, 0.82, 0.13, 0.3, 0.44), beam: -1.25, high: 0.62, droop: 0.08, bristle: 1.2, clods: 1.4, roll: -0.05, low: 0 },
  struck: { rear: 0.2, hx: 0.6, hz: 1.34, gape: 1.3, tip: 0.5, look: 0.7, L: leg(1, 1.0, 0.8, 0.3, 0.36, 0.6), R: leg(-1, 0.8, 0.72, 0.13, 0.24), beam: 0.15, high: 0.6, droop: 0.2, bristle: 1.2, clods: 0.6, roll: 0.1, low: 0 },
  split: { rear: 0.3, hx: 0.72, hz: 1.42, gape: 1.6, tip: 0.55, look: 0, ...pair(0.9, 0.86, 0.5, 0.3, 0.7), beam: 0.05, high: 0.62, droop: 0.2, bristle: 1.3, clods: 0, roll: 0, low: 0, off: [0, 0, 1.55, 0] },
  drops: { rear: -0.08, hx: 0.72, hz: 1.0, gape: 1.2, tip: -0.3, look: 0, ...pair(1.3, 0.95, 0.22, 0.66, 0.34), beam: 0.12, high: 0.46, droop: 0.06, bristle: 1, clods: 0, roll: 0.0, low: 0.1, off: [0.62, 0.12, 0.56, 0.9] },
  rolls: { rear: -0.12, hx: 0.72, hz: 0.9, gape: 0.9, tip: -0.12, look: 0, ...pair(1.42, 1.0, 0.36, 0.74, 0.46), beam: 0.3, high: 0.48, droop: 0.02, bristle: 1, clods: 0, roll: 0.0, low: 0.24, off: [1.05, 0.5, 0.42, 1.75] },
  lies: { rear: -0.12, hx: 0.72, hz: 0.88, gape: 0.8, tip: -0.05, look: 0, ...pair(1.44, 1.04, 0.4, 0.76, 0.48), beam: 0.34, high: 0.5, droop: 0.02, bristle: 1, clods: 0, roll: 0.0, low: 0.28, off: [1.12, 0.56, 0.4, 1.55] },
};
const lion = (K: Keys<LionPose>, line = false) => (f: number, y: number, o: V): Put[] => M.figurehead(o, y, 0, between(K, f, line));
const figurehead: Record<string, Clip> = {
  idle: { n: 60, hold: 6, loop: true, at: (f, y, o) => M.figurehead(o, y, 0, { ...LION.rest, gape: 0.4 + 0.14 * sin((f / 60) * 2 * PI), hz: 1.24 + 0.03 * sin((f / 60) * 2 * PI), look: key([[0, 0], [16, 0], [21, 0.34], [34, 0.34], [40, -0.3], [52, -0.3], [59, 0]], f) }) },
  walk: { n: 40, hold: 2, loop: true, at: lion([[0, LION.heave], [5, LION.heave], [12, LION.reach], [15, LION.digs], [18, LION.digs], [29, LION.heave], [40, LION.heave]]) },
  attack: { n: 66, hold: 2, sharp: [20, 40], at: lion([[0, LION.rest], [8, LION.coil], [20, LION.coil], [23, LION.leap], [25, LION.leap], [28, LION.lands], [31, { ...LION.lands, beam: 0.9 }], [34, LION.round], [38, LION.past], [42, { ...LION.past, beam: -1.2 }], [50, LION.spent], [56, LION.spent], [65, LION.rest]]) },
  // (one of the wreckers' row: five ways to look)
  look: { n: 5, hold: 1, at: lion([[0, { ...LION.rest, look: -0.85 }], [4, { ...LION.rest, look: 0.85 }]]) },
  swing: { n: 52, hold: 2, sharp: [18, 28], at: lion([[0, LION.rest], [9, LION.winds], [18, LION.winds], [21, { ...LION.lands, beam: 0.1, look: 0.2 }], [24, LION.round], [28, { ...LION.round, beam: 1.75 }], [36, { ...LION.spent, beam: 1.1 }], [51, LION.rest]]) },
  reel: { n: 12, hold: 1, at: lion([[0, LION.rest], [3, LION.struck], [11, LION.rest]]) },
  die: { n: 44, hold: 2, sharp: [4, 26], at: lion([[0, { ...LION.rest, off: [0, 0, 1.24, 0] }], [6, LION.split], [10, LION.split], [16, LION.drops], [18, { ...LION.drops, off: [0.72, 0.2, 0.72, 1.15] }], [23, LION.rolls], [30, LION.lies], [43, LION.lies]]) },
};

// --- THE HULKBACK: a wreck with a lamp in it, till it stands up. Six legs, a hammer for a right claw, a slim left one; hurt, it shuts itself in; at its end the lamp goes out last ---
type Leg = number[];
const six = (out: number, up = 0, on = 0): Leg[] => [0, 1, 2, 3, 4, 5].map(() => [out, up, on] as Leg);
const HK: Record<string, HulkPose> = {};
HK.stand = { high: 0, tilt: 0.2, lean: 0.13, slew: 0, ahead: 0, legs: six(1), sit: 0, ham: [[1.5, -1.6, 1.62], [2.0, -1.62, 1.42], [0.72, 0.34, -0.66], 0.25], slim: [[1.45, 1.5, 1.35], [1.93, 1.62, 1.56], [0.8, -0.2, 0.62], 0.42], eyes: 1, glow: 1, lamp: 0, load: 0, mound: 0, back: 0 };
HK.wreck = { ...HK.stand, high: -0.78, tilt: 0.2, legs: six(0), sit: 0.62, ham: [[1.15, -0.8, 0.5], [1.1, -0.4, 0.5], [0.1, 0.95, 0.05], 0], slim: [[1.0, 0.5, 0.5], [0.9, 0.3, 0.5], [0.2, -0.9, 0.1], 0], eyes: 0, load: 1, mound: 1, back: 2.3 };
HK.shut = { ...HK.wreck, load: 0, mound: 0.7, back: 0.95, sit: 0.6, ham: [[1.55, -1.15, 0.7], [1.75, -0.85, 0.72], [0.12, 1, 0.02], 0.02], slim: [[1.2, 0.7, 0.4], [1.1, 0.4, 0.4], [0.2, -0.9, 0], 0], eyes: 0.25, tilt: 0.12, lean: 0.05 };
/** (its legs come out one by one: which, and at which frame) */
const COMES: readonly (readonly [number, number])[] = [[0, 10], [4, 17], [2, 23], [3, 28], [1, 32], [5, 35]];
const rises = (f: number): HulkPose => {
  const legs = six(0); for (const [n, at] of COMES) legs[n] = [key([[at, 0], [at + 4, 1.06], [at + 7, 1]], f), key([[at, 0.2], [at + 3, 1.1], [at + 6, 0]], f), key([[at, 0.3], [at + 6, 0]], f)];
  const b = between<HulkPose>([[0, HK.wreck], [8, { ...HK.wreck, eyes: 0.1 }], [14, { ...HK.wreck, back: 1.15, eyes: 0.7 }], [37, { ...HK.wreck, back: 0.9, eyes: 0.8 }], [50, { ...HK.stand, high: 0.2, tilt: 0.34, load: 0.45, mound: 0.6, sit: 0.05, ham: [[1.7, -1.5, 1.0], [2.1, -1.2, 0.62], [0.8, 0.5, -0.1], 0.1], slim: [[1.6, 1.3, 1.0], [2.0, 1.2, 0.8], [0.9, -0.3, 0.1], 0.2] }], [57, { ...HK.stand, high: 0.06, tilt: 0.12, load: 0.2, mound: 0.45, ham: [[1.1, -1.95, 2.1], [1.25, -1.8, 3.0], [0.5, 0.15, 0.85], 0.8], slim: [[1.3, 1.7, 1.9], [1.6, 2.0, 2.5], [0.4, 0.3, 0.86], 0.9] }], [68, { ...HK.stand, high: 0.04, tilt: 0.24, load: 0.1, mound: 0.35, ham: [[1.1, -1.95, 2.2], [1.25, -1.8, 3.1], [0.5, 0.15, 0.85], 0.95], slim: [[1.3, 1.7, 1.9], [1.6, 2.0, 2.5], [0.4, 0.3, 0.86], 1] }], [79, { ...HK.stand, mound: 0.3 }]], f);
  const shake = f < 40 ? 0.05 * sin(f * 1.7) * key([[2, 0], [6, 1], [38, 1]], f) : 0;
  return { ...b, legs, lean: b.lean! + shake + key([[37, 0], [43, -0.12], [50, 0.1], [57, 0]], f), lamp: 1.3 * sin(f * 0.36) * key([[0, 0.2], [10, 0.6], [44, 1], [79, 0.35]], f) };
};
const walks = (f: number, n: number): HulkPose => {
  const at = (k: number): Leg => { const u = (((f / n + k) % 1) + 1) % 1; return u < 0.62 ? [1, 0, 0.55 - 1.1 * (u / 0.62)] : [1 - 0.1 * sin(((u - 0.62) / 0.38) * PI), 0.62 * sin(((u - 0.62) / 0.38) * PI), -0.55 + 1.1 * ease((u - 0.62) / 0.38)]; };
  const a = (f / n) * 2 * PI; return { ...HK.stand, legs: [at(0), at(0.5), at(0.08), at(0.55), at(0.04), at(0.46)], high: 0.05 * Math.abs(sin(a)), lean: 0.13 + 0.07 * sin(a), slew: 0.05 * sin(a + 0.6), tilt: 0.2 + 0.03 * sin(2 * a), lamp: 0.9 * sin(a - 0.7), ham: [[1.5 + 0.06 * sin(a), -1.6, 1.62 + 0.07 * sin(2 * a)], [2.0 + 0.08 * sin(a), -1.62, 1.42 + 0.1 * sin(2 * a)], [0.72, 0.34, -0.66], 0.25] };
};
const UPS: HulkPose = { ...HK.stand, high: 0.1, tilt: 0.36, lean: 0.24, slew: -0.12, legs: [[1, 0.25, 0.3], [1, 0, -0.1], [1, 0, -0.2], [1, 0.1, 0.3], [1, 0, -0.1], [1, 0, -0.2]], ham: [[0.95, -1.9, 2.35], [1.05, -1.6, 3.4], [0.42, 0.22, 0.88], 1], slim: [[1.6, 1.4, 1.1], [2.1, 1.3, 1.0], [0.9, -0.2, 0.2], 0.2], lamp: -1.2 };
const DOWNS: HulkPose = { ...HK.stand, high: -0.12, tilt: 0.02, lean: 0.02, slew: 0.1, ahead: 0.12, sit: 0.12, legs: [[1.08, 0, -0.1], [1.05, 0, 0], [1, 0, 0.2], [1.08, 0, -0.1], [1.05, 0, 0], [1, 0, 0.2]], ham: [[1.9, -1.1, 1.35], [2.35, -0.8, 1.05], [0.78, 0.24, -0.58], 0.02], slim: [[1.4, 1.6, 1.6], [1.7, 1.9, 2.0], [0.5, 0.2, 0.8], 0.7], lamp: 1.4 };
const WIDE: HulkPose = { ...HK.stand, slew: 0.2, lean: 0.24, tilt: 0.24, legs: [[1.05, 0, -0.3], [1.02, 0, -0.2], [1, 0, -0.1], [1, 0.12, 0.3], [1, 0, 0.2], [1, 0, 0.1]], ham: [[0.75, -2.0, 1.35], [0.35, -2.75, 1.05], [-0.25, -0.95, 0.08], 0.7], slim: [[1.5, 1.35, 1.3], [1.95, 1.2, 1.5], [0.85, -0.4, 0.4], 0.3], lamp: -1 };
const hulkback: Record<string, Clip> = {
  rest: { n: 1, hold: 1, at: (_f, y, o) => M.hulkback(o, y, false, false, HK.wreck) },
  idle: { n: 60, hold: 10, loop: true, at: (f, y, o) => { const a = (f / 60) * 2 * PI; return M.hulkback(o, y, false, false, { ...HK.stand, high: 0.03 * sin(a), tilt: 0.2 + 0.015 * sin(a), lamp: 0.5 * sin(a), slim: [[1.45, 1.5, 1.35], [1.93, 1.62, 1.56 + 0.05 * sin(a)], [0.8, -0.2, 0.62], 0.42 + 0.3 * sin(2 * a)] }); } },
  walk: { n: 36, hold: 3, loop: true, at: (f, y, o) => M.hulkback(o, y, false, false, walks(f, 36)) },
  rise: { n: 80, hold: 3, at: (f, y, o) => M.hulkback(o, y, false, false, rises(f)) },
  attack: { n: 72, hold: 4, sharp: [30, 37], at: (f, y, o) => M.hulkback(o, y, false, false, between<HulkPose>([[0, HK.stand], [18, UPS], [30, { ...UPS, tilt: 0.42, ham: [[0.85, -1.9, 2.4], [0.8, -1.65, 3.5], [0.25, 0.2, 0.95], 1] }], [34, DOWNS], [38, { ...DOWNS, high: -0.04, tilt: 0.12 }], [48, DOWNS], [71, HK.stand]], f)) },
  sweep: { n: 64, hold: 4, sharp: [22, 34], at: (f, y, o) => M.hulkback(o, y, false, false, between<HulkPose>([[0, HK.stand], [14, WIDE], [23, { ...WIDE, slew: 0.28, ham: [[0.6, -2.0, 1.4], [0.05, -2.7, 1.1], [-0.45, -0.88, 0.1], 0.9] }], [27, { ...HK.stand, slew: 0, lamp: 0.2, ham: [[1.6, -1.6, 1.1], [2.25, -1.5, 0.8], [0.9, -0.42, -0.06], 0.3] }], [30, { ...HK.stand, slew: -0.16, lean: 0.04, lamp: 1.1, ham: [[1.9, -0.7, 1.05], [2.45, -0.05, 0.8], [0.72, 0.7, -0.05], 0.15] }], [33, { ...HK.stand, slew: -0.28, lean: 0, lamp: 1.4, ham: [[1.8, -0.3, 1.1], [2.2, 0.55, 0.85], [0.2, 0.98, 0], 0.1], slim: [[1.1, 1.7, 1.8], [1.1, 2.1, 2.4], [0.3, 0.3, 0.9], 0.8] }], [42, { ...HK.stand, slew: -0.2, lamp: -0.6, ham: [[1.8, -0.4, 1.1], [2.2, 0.35, 0.9], [0.35, 0.92, 0], 0.15] }], [63, HK.stand]], f)) },
  shut: { n: 26, hold: 2, at: (f, y, o) => M.hulkback(o, y, false, false, { ...between<HulkPose>([[0, HK.stand], [5, { ...HK.stand, high: 0.1, tilt: 0.3, eyes: 0.5, ham: [[1.5, -1.5, 1.3], [1.9, -1.1, 1.1], [0.5, 0.8, 0], 0.2] }], [13, { ...HK.shut, high: -0.5, legs: six(0.5, 0.3), back: 0.5, mound: 0.2 }], [17, { ...HK.shut, high: -0.86, legs: six(0) }], [21, { ...HK.shut, high: -0.72 }], [25, HK.shut]], f), lamp: 1.2 * sin(f * 0.6) }) },
  closed: { n: 48, hold: 8, loop: true, at: (f, y, o) => M.hulkback(o, y, false, false, { ...HK.shut, lean: 0.05 + 0.012 * sin((f / 48) * 4 * PI), lamp: 0.5 * sin((f / 48) * 2 * PI), eyes: f >= 16 && f < 32 ? 0.75 : 0.25 }) },
  jolt: { n: 10, hold: 2, at: (f, y, o) => M.hulkback(o, y, false, false, { ...HK.shut, high: -0.78 + key([[0, 0], [2, 0.1], [5, 0]], f), lean: 0.05 + key([[0, 0], [2, -0.13], [5, 0.07], [9, 0]], f), lamp: key([[0, 0], [3, 1.4], [6, -0.9], [9, 0]], f) }) },
  open: { n: 34, hold: 2, at: (f, y, o) => M.hulkback(o, y, false, false, between<HulkPose>([[0, HK.shut], [3, { ...HK.shut, high: -0.6, lean: -0.1 }], [8, { ...HK.stand, high: 0.24, tilt: 0.44, lean: -0.05, lamp: 1.4, legs: six(1, 0.2), ham: [[1.0, -2.0, 2.0], [0.9, -2.4, 2.9], [0.1, -0.4, 0.9], 1], slim: [[1.0, 1.9, 1.9], [0.9, 2.4, 2.6], [0.1, 0.4, 0.9], 1] }], [15, { ...HK.stand, high: -0.3, sit: 0.24, tilt: 0.05, lean: 0.3, lamp: -1.2, eyes: 0.8, ham: [[1.7, -1.7, 0.9], [2.1, -1.8, 0.62], [0.9, 0.1, -0.1], 0.5], slim: [[1.6, 1.7, 0.8], [2.0, 1.8, 0.4], [0.9, 0, -0.05], 0.6] }], [33, { ...HK.stand, high: -0.26, sit: 0.2, tilt: 0.1, lean: 0.22, lamp: 0.4, eyes: 0.8, ham: [[1.7, -1.7, 0.9], [2.1, -1.8, 0.62], [0.9, 0.1, -0.1], 0.3], slim: [[1.6, 1.7, 0.8], [2.0, 1.8, 0.4], [0.9, 0, -0.05], 0.4] }]], f)) },
  jab: { n: 40, hold: 4, sharp: [15, 20], at: (f, y, o) => M.hulkback(o, y, false, false, between<HulkPose>([[0, HK.stand], [12, { ...HK.stand, slew: 0.08, tilt: 0.24, lamp: -0.6, slim: [[1.0, 1.75, 1.75], [1.15, 1.85, 2.5], [0.75, -0.25, 0.6], 1.1] }], [16, { ...HK.stand, slew: 0.1, tilt: 0.26, lamp: -0.7, slim: [[0.95, 1.8, 1.8], [1.05, 1.9, 2.55], [0.8, -0.25, 0.55], 1.2] }], [19, { ...HK.stand, slew: -0.08, tilt: 0.1, ahead: 0.06, lamp: 0.8, slim: [[1.7, 1.2, 1.2], [2.4, 0.75, 0.9], [0.95, -0.2, -0.15], 0.0] }], [24, { ...HK.stand, slew: -0.06, tilt: 0.13, lamp: 0.4, slim: [[1.7, 1.2, 1.2], [2.35, 0.78, 0.92], [0.95, -0.2, -0.12], 0.05] }], [39, HK.stand]], f)) },
  up: { n: 14, hold: 2, at: (f, y, o) => M.hulkback(o, y, false, false, between<HulkPose>([[0, { ...HK.stand, high: -0.26, sit: 0.2, tilt: 0.1, lean: 0.22, lamp: 0.4, eyes: 0.8, ham: [[1.7, -1.7, 0.9], [2.1, -1.8, 0.62], [0.9, 0.1, -0.1], 0.3], slim: [[1.6, 1.7, 0.8], [2.0, 1.8, 0.4], [0.9, 0, -0.05], 0.4] }], [8, { ...HK.stand, high: 0.1, tilt: 0.26 }], [13, HK.stand]], f)) },
  reel: { n: 12, hold: 2, at: (f, y, o) => M.hulkback(o, y, false, false, between<HulkPose>([[0, HK.stand], [3, { ...HK.stand, high: 0.06, tilt: 0.33, lean: 0.02, eyes: 0.55, lamp: 1.2, ham: [[1.4, -1.6, 1.8], [1.75, -1.5, 1.9], [0.6, 0.4, 0.3], 0.7] }], [11, HK.stand]], f)) },
  die: { n: 100, hold: 4, sharp: [36, 44], at: (f, y, o) => {
    const goes: readonly (readonly [number, number])[] = [[1, 12], [5, 18], [3, 23], [2, 28], [4, 32], [0, 35]], legs = six(1); let down = 0, over = 0;
    for (const [n, t] of goes) { const k = key([[t, 0], [t + 5, 1]], f); legs[n] = [1 + 0.1 * k, 0, (n % 3 === 0 ? 0.35 : n % 3 === 2 ? -0.4 : 0) * k, k]; down += k * 0.1; over += k * (n < 3 ? 0.07 : -0.07); }
    const b = between<HulkPose>([[0, HK.stand], [4, { ...HK.stand, high: 0.14, tilt: 0.4, eyes: 1, ham: [[1.1, -1.9, 2.1], [1.2, -1.9, 3.0], [0.3, 0.1, 0.92], 1], slim: [[1.2, 1.8, 1.9], [1.3, 2.1, 2.6], [0.3, 0.2, 0.9], 1] }], [34, { ...HK.stand, tilt: 0.24, eyes: 0.8, ham: [[1.6, -1.8, 1.5], [2.0, -2.0, 1.2], [0.8, -0.1, -0.5], 0.6], slim: [[1.5, 1.7, 1.2], [1.9, 1.9, 0.9], [0.8, 0.1, -0.5], 0.6] }], [41, { ...HK.stand, high: -0.74, tilt: 0.02, lean: -0.3, sit: 0.42, eyes: 0.5, ham: [[1.8, -1.6, 0.62], [2.2, -1.9, 0.42], [0.9, -0.2, -0.06], 0.3], slim: [[1.6, 1.6, 0.5], [2.0, 1.8, 0.28], [0.9, 0.15, -0.02], 0.5], mound: 0.4 }], [46, { ...HK.stand, high: -0.64, tilt: 0.07, lean: -0.22, sit: 0.4, eyes: 0.4, ham: [[1.8, -1.6, 0.66], [2.2, -1.9, 0.46], [0.9, -0.2, -0.06], 0.3], slim: [[1.6, 1.6, 0.5], [2.0, 1.8, 0.28], [0.9, 0.15, -0.02], 0.5], mound: 0.5 }], [54, { ...HK.stand, high: -0.74, tilt: 0.02, lean: -0.3, sit: 0.44, eyes: 0.12, ham: [[1.8, -1.6, 0.6], [2.2, -1.9, 0.4], [0.9, -0.2, -0.06], 0.2], slim: [[1.6, 1.6, 0.48], [2.0, 1.8, 0.27], [0.9, 0.15, -0.02], 0.35], mound: 0.6 }], [99, { ...HK.stand, high: -0.74, tilt: 0.02, lean: -0.3, sit: 0.44, eyes: 0.1, ham: [[1.8, -1.6, 0.6], [2.2, -1.9, 0.4], [0.9, -0.2, -0.06], 0.15], slim: [[1.6, 1.6, 0.48], [2.0, 1.8, 0.27], [0.9, 0.15, -0.02], 0.3], mound: 0.6 }]], f);
    const glow = f < 64 ? 1 : f < 68 ? 0.45 : f < 72 ? 0.9 : f < 76 ? 0.35 : f < 84 ? 0.6 : f < 88 ? 0.25 : 0;
    return M.hulkback(o, y, false, false, { ...b, legs, high: f < 36 ? b.high! - down : b.high, lean: b.lean! + (f < 40 ? over : 0), lamp: 1.5 * sin(f * 0.42) * key([[0, 0.5], [38, 1], [62, 0]], f), glow });
  } },
};

export const CLIPS: Record<string, Record<string, Clip>> = { eel, gull, figurehead, hulkback };
/** From how many sides each is painted. */
export const SIDES: Record<string, 4 | 8> = { eel: 4, gull: 4, figurehead: 4, hulkback: 8 };
