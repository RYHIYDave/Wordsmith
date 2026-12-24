// THE QUARRY GOLEM DONE RIGHT: HOW HE MOVES. His rules, times and reach are the game's (godot/scripts/act1/qgolem.gd): both fists down before him at 29
// thirtieths; the boulder torn out at 0.42 s, bowled at 1.6 s; his lists as long and as fast as they were. A HILL THAT WALKS: a fist comes down and the whole
// of him sinks onto it; the turf goes after him late, the pine later; grit runs out of him where a fist lands.
import { turned, WORLD } from './dead_solid';
import { TILE, add, clamp, hash, keyed, lerp, mix3, mul, norm, smooth, sub } from './mountain_solid';
import type { Pose, V3 } from './mountain_solid';
import { BOULDER, PIECES, REST, SIZE, STONE, X, flat, goes, golem, lump, moved, round, solid } from './golem_right';
import { heap, sliding } from './golem_right_heap';
import { BROKE, STILL, noise } from './golem_right_stone';
import type { Go, Loose, Piece, Shape } from './golem_right_stone';

export interface Clip { frames: number; fps: number; draw: (f: number) => Shape; hold?: (f: number) => number; one?: boolean }
/** Which picture each frame of a list shows: from a frame on, each held so long: [from, held], ... */
const steps = (...K: readonly (readonly [number, number])[]) => (f: number): number => { let k = K[0]; for (const q of K) if (f >= q[0]) k = q; return k[0] + Math.floor((f - k[0]) / k[1]) * k[1]; };
const TAU = Math.PI * 2, U = TILE / SIZE;

// --- what is loose: crumbs, slabs of the floor, rags of dust ---
const CRUMB: Piece[] = Array.from({ length: 9 }, (_, i) => { const p = Array.from({ length: 8 }, (_, j): V3 => [(hash(i, j, 1) - 0.5) * 2.2, (hash(i, j, 2) - 0.5) * 2, (hash(i, j, 3) - 0.5) * 1.7]), q = lump('loose', p, [X.rock, X.fresh, X.bed][i % 3], 300 + i, 0, 0); return i % 3 === 1 ? { ...q, faces: q.faces.map((f) => ({ ...f, tag: BROKE })) } : q; });
const scaled = (p: Piece, s: number): Piece => ({ ...p, faces: p.faces.map((f) => ({ ...f, v: f.v.map((v) => mul(v, s)) })) });
/** A crumb thrown from `p` at `v` (a second), `t` seconds since: it falls, lies, is gone after `life`. */
function crumb(p: V3, v: V3, t: number, size: number, i: number, life = 0.6): Loose[] {
  if (t < 0 || t > life) return [];
  const G = 420, a = (v[2] + Math.sqrt(v[2] * v[2] + 2 * G * Math.max(0, p[2] - size))) / G, u = Math.min(t, a), z = Math.max(size * 0.6, p[2] + v[2] * u - 0.5 * G * u * u), q = u + Math.min(0.06, Math.max(0, t - a)) * 0.6;
  return [{ piece: scaled(CRUMB[i % 9], size), go: turned(WORLD, [p[0] + v[0] * q, p[1] + v[1] * q, z], u * 700 * (hash(i, 5) - 0.3), u * 300, i * 47) }];
}
/** Grit out of his joints. */
const grit = (at: V3, t: number, n: number, seed: number, wide = 9): Loose[] => Array.from({ length: n }, (_, i) => crumb(add(at, [(hash(i, seed) - 0.5) * wide, (hash(i, seed, 1) - 0.5) * wide, (hash(i, seed, 2) - 0.5) * 6]), [(hash(i, seed, 3) - 0.5) * 34, (hash(i, seed, 4) - 0.5) * 34, 12 * hash(i, seed, 5)], t - 0.05 * hash(i, seed, 6), 0.8 + 1.1 * hash(i, seed, 7) ** 2, i + seed, 0.45)).flat();
/** Chips off a blow. */
const chips = (at: V3, t: number, n: number, seed: number, v: number, up: number, size = 1.8, way = 0, spread = TAU, life = 0.7): Loose[] => Array.from({ length: n }, (_, i) => { const a = way + (hash(i, seed) - 0.5) * spread, s = v * (0.35 + 0.85 * hash(i, seed, 1)); return crumb(at, [Math.cos(a) * s, Math.sin(a) * s, up * (0.35 + 0.8 * hash(i, seed, 2))], t, size * (0.5 + hash(i, seed, 3) ** 2), i + seed, life); }).flat();
/** Dust: torn rags in the floor's own colours, low, gone in half a second. `t` 0 to 1. */
function dust(at: V3, r: number, t: number, n: number, seed: number, high = 0.32): Loose[] {
  if (t <= 0 || t >= 1) return [];
  n = Math.round(n * 1.6);
  return Array.from({ length: n }, (_, i): Loose => {
    const a = ((i + 0.7 * hash(i, seed)) / n) * TAU, l = r * (0.3 + 0.7 * (1 - (1 - t) ** 2)) * (0.6 + 0.5 * hash(i, seed, 1)), s = r * 0.16 * (0.5 + 1.1 * hash(i, seed, 2) ** 2) * Math.min(1, t * 5) * (1 - t) ** 0.7 * 1.5, k = 7;
    // (a rag has a body: it is the same from every side)
    const c: V3 = add(at, [Math.cos(a) * l, Math.sin(a) * l, r * high * hash(i, seed, 3) * Math.sin(Math.PI * Math.min(1, t * 1.05)) + s * 0.4]), P = Array.from({ length: 10 }, (_, j): V3 => { const b = (j / 10) * TAU, h = (hash(i, j, seed + 1) - 0.5) * 1.5, q = s * (0.55 + 0.6 * hash(i, j, seed)); return [Math.cos(b) * q * 1.15, Math.sin(b) * q * 1.15, h * s * 0.62]; });
    return { piece: { ...lump('loose', P, X.dust, seed + i, 0, 0), k: 0.2 * (hash(i, seed, 4) - 0.5) - 0.1 * t, skin: (p) => 1.05 - Math.hypot(p[0], p[1], p[2] * 1.6) / (s * 1.1) + 1.7 * (noise(add(p, [i * 9, 0, 0]), 2.8, seed) - 0.5) }, go: { ...STILL, o: c } };
  });
}
/** A slab of the paving, its point toward the middle, tipped up `k` (degrees) about its outer edge. */
function slab(a: number, r: number, k: number, seed: number, lift = 0): Loose {
  const w = 6 + 3 * hash(seed, 1), l = 9 + 5 * hash(seed, 2), t = 2.6, o = [[0, -w * 0.55], [l * 0.7, -w], [l, -w * 0.3], [l * 0.92, w * 0.8], [l * 0.2, w * 0.9]], P = [0, t].flatMap((z) => o.map(([x, y]): V3 => [x - l * 0.5, y, z - t]));
  const f = solid(round(P)).map((q) => (Math.abs(q.n[2]) > 0.9 ? q : { ...q, tag: BROKE })), piece: Piece = { faces: f, m: hash(seed, 4) > 0.75 ? X.rock : X.pave, bone: 'loose', rock: 950 + seed, lay: -1, k: 0.06 * (hash(seed, 3) - 0.5), seed: 400 + seed };
  return { piece, go: turned(turned(WORLD, [0, 0, 0], 0, 0, (a * 360) / TAU), [r, 0, 0.4 + lift + Math.abs(Math.sin((k * Math.PI) / 180)) * l * 0.5], -k, 0, 0) };
}
/** Cracks in the floor from a point outward: few and broad where they begin, a lip of each in the light, paler as they run out. */
function cracks(r: number, n: number, seed: number, open: number): Loose[] {
  if (open < 0.05) return [];
  const deep: V3[][] = [], thin: V3[][] = [], lip: V3[][] = [];
  const run = (p0: V3, a0: number, l: number, w0: number, s: number, fork: boolean): void => {
    let p = p0, a = a0; const K = 4;
    for (let j = 0; j < K; j++) {
      a += (hash(j, s) - 0.5) * 0.8;
      const q = add(p, [Math.cos(a) * (l / K), Math.sin(a) * (l / K), 0]), w = w0 * (1 - j / K) ** 1.3 * open + 0.3, w1 = w0 * (1 - (j + 1) / K) ** 1.3 * open + 0.2, u: V3 = [-Math.sin(a), Math.cos(a), 0];
      (j < 2 ? deep : thin).push([add(p, u, -w), add(p, u, w), add(q, u, w1)], [add(p, u, -w), add(q, u, w1), add(q, u, -w1)]);
      lip.push([add(p, u, w), add(p, u, w + 1.2), add(q, u, w1 + 0.9)], [add(p, u, w), add(q, u, w1 + 0.9), add(q, u, w1)]);
      if (fork && j === 1) run(q, a + (hash(s, 6) > 0.5 ? 0.8 : -0.8), l * 0.36, w0 * 0.4, s + 50, false);
      p = q;
    }
  };
  for (let i = 0; i < n; i++) run([0, 0, 0.3], (i / n) * TAU + 0.7 * hash(i, seed), r * (0.55 + 0.5 * hash(i, seed, 1)), 3.6, seed * 10 + i, i % 2 === 0);
  return [{ piece: flat('loose', deep, X.void, 0, seed), go: STILL }, { piece: flat('loose', thin, X.pave, -0.42, seed + 2), go: STILL }, { piece: flat('loose', lip, X.pave, 0.18, seed + 1), go: STILL }];
}

// --- standing and walking ---
/** HE STANDS: his weight on his left arm, the head a little to one side. */
export const STANDS: Pose = { ...REST, lf: 31, ll: 33, rf: 17, rl: -37, twist: 5, roll: 2.5, look: -7, nod: 2, af: -20, bf: -19, bend: 2, pine: -4 };
// (he breathes as a hill would: the hump lifts and settles, the turf a moment after it, the jaw grinds once)
const idle = (f: number): Pose => { const a = (f / 16) * TAU, up = Math.sin(a), late = Math.sin(a - 0.9); return { ...STANDS, h: 33 + 1.1 * up, lean: -1.2 * up, bend: 2 - 1.4 * up, roll: 2.5 + 0.7 * late, sz: 0.9 * (late - up), nod: 2 + 1.6 * late, grind: 1.6 * Math.max(0, Math.sin(a * 2 + 0.6)) - 0.5, pine: -4 + 2.2 * late, pines: 1.8 * Math.sin(a - 1.6) }; };
const FULL = 1.5 * U, HALF = FULL / 4;
/** A limb's step: on the floor half the round, then lifted, carried, let fall. `p` 0 as it lands. */
const step = (p: number, high: number): [number, number] => { const u = ((p % 1) + 1) % 1; if (u < 0.5) return [lerp(HALF, -HALF, u * 2), 0]; const k = u * 2 - 1; return [lerp(-HALF, HALF, smooth(Math.min(1, k * 1.12))), high * (k < 0.72 ? Math.sin((k / 0.72) * Math.PI * 0.5) : Math.cos(((k - 0.72) / 0.28) * Math.PI * 0.5))]; };
/** How far he is sunk, `p` of a round since a fist came down: at once, and slowly up again. */
const sunk = (p: number): number => { const u = (((p * 2) % 1) + 1) % 1; return u < 0.16 ? Math.sin((u / 0.16) * Math.PI * 0.5) : (1 - (u - 0.16) / 0.84) ** 1.6; };
const walkAt = (p: number): Pose => {
  const L = step(p, 15), R = step(p + 0.5, 15), A = step(p + 0.72, 8), B = step(p + 0.22, 8), a = p * TAU, s = sunk(p), late = sunk(p - 0.07), pine = sunk(p - 0.13), side = Math.cos(a - 0.5);
  return { ...REST, x: 2.2 * Math.sin(2 * a - 0.7), h: 34.5 - 5.2 * s, lean: 3 + 4.5 * s, bend: 2 + 3 * s, roll: 5.5 * side, twist: -9 * Math.cos(a), nod: 4 - 7 * s, look: 7 * Math.cos(a), lf: 24 + L[0], ll: 32, lu: 15 + L[1], rf: 22 + R[0], rl: -34, ru: 15 + R[1], lt: -L[1] * 1.6, af: -17 + A[0] * 0.8, al: 20, au: A[1], bf: -19 + B[0] * 0.8, bl: -19, bu: B[1], sz: 5.2 * (s - late) + 0.4, sl: -1.8 * Math.sin(a - 0.5), sx: -1.2 * (late - s), pine: 16 * (pine - 0.45), pines: -7 * Math.cos(a - 1.5), jaw: 5 * s };
};
const walk = (f: number): Shape => { const p = f / 12, P = walkAt(p), t = (u: number): number => (((u % 1) + 1) % 1) * 1.5; return golem(P, [...grit([14 + P.x, 27, 44], t(p) - 0.04, 7, 11), ...grit([2, 6, 38], t(p) - 0.1, 4, 14, 16), ...grit([13 + P.x, -28, 43], t(p + 0.5) - 0.04, 7, 17), ...grit([0, -8, 38], t(p + 0.5) - 0.1, 4, 23, 16), ...dust([26 + HALF, 32, 0], 13, t(p) / 0.42, 6, 31), ...dust([24 + HALF, -34, 0], 13, t(p + 0.5) / 0.42, 6, 37)]); };
const R0 = idle(0);
const setOffAt = keyed(R0, [[0, {}], [6, { h: 30, lean: 6, roll: -6, lf: 28, lu: 15, nod: -4 }], [12, { h: 35, lean: -2, roll: 5, lf: 40, lu: 30, twist: -8, af: -14, au: 6, bf: -22, sz: -1 }], [18, { ...walkAt(0) }, 'in']]);
const haltAt = keyed(walkAt(0), [[0, {}], [5, { h: 27, lean: 9, sz: 3, pine: 14, nod: -6, rf: 14, ru: 20 }, 'out'], [11, { h: 34, lean: -2, rf: 17, ru: 15, sz: -0.6, pine: -10, roll: 1, twist: 2, af: -20, bf: -19, au: 0, bu: 0 }], [18, { ...R0 }]]);

// --- BOTH FISTS ---
/** REARED UP before the blow: on his short hind legs, back bent the other way, both fists over him, his face still on the hero, the pine hanging behind. */
export const REARED: Pose = { ...REST, x: 2, h: 34, lean: -58, bend: -22, neck: 9, nod: 40, twist: 4, lf: -16, ll: 19, lu: 119, rf: -19, rl: -21, ru: 117, lh: 1, rh: 1, open: -1, elb: 1.5, af: -6, al: 25, bf: -30, bl: -23, pine: -36, sz: -2, glow: 1.2, eyes: 1.4, jaw: 12 };
/** (where both fists stand in the floor: 1.3 tiles before him) */
const DOWN: Pose = { lf: 1.3 * U, ll: 12, rf: 1.3 * U - 1, rl: -13, lu: 14, ru: 14, lh: 0, rh: 0, open: 0 };
const slam = keyed(R0, [
  [0, {}],
  // (first down onto his fists: he pushes himself off the floor)
  [4, { h: 25, lean: 9, bend: 7, x: 1, nod: -12, lf: 30, ll: 30, rf: 24, rl: -33, sz: 2, pine: 14, glow: 0.45 }, 'io'],
  [8, { h: 34, lean: -26, bend: -10, x: 2, lf: 34, ll: 24, lu: 62, rf: 30, rl: -26, ru: 60, lh: 0.6, rh: 0.6, open: -0.6, af: -8, bf: -28, al: 24, bl: -23, nod: 16, neck: 4, sz: -3, pine: -14, glow: 0.7 }, 'in'],
  [12, { ...REARED, twist: 0 }, 'out'], [16, { lean: -61, bend: -24, lu: 120, ru: 118, pine: -46, sz: 1.4, h: 35 }, 'io'],
  // (held, and further back yet: all of him hangs over it)
  [26, { lean: -65, bend: -27, x: -1, lf: -23, rf: -26, lu: 117, ru: 115, pine: -40, sz: 0, h: 35.5, glow: 1.3, jaw: 17, nod: 44 }, 'io'],
  // (AND IT ALL FALLS: hind feet off the floor)
  [27, { lean: -67, bend: -28, x: -2, h: 36, pine: -46, sz: 1 }, 'lin'],
  [28, { lean: -8, bend: 4, x: 16, h: 37, lf: 47, rf: 45, lu: 84, ru: 82, ll: 15, rl: -16, au: 7, bu: 9, af: 2, bf: -14, nod: 6, neck: 5, pine: -50, sz: -5, lh: 0.8, rh: 0.8 }, 'lin'],
  [29, { ...DOWN, lean: 21, bend: 15, x: 17, h: 25, au: 0, bu: 4, af: 0, al: 24, bf: -12, bl: -22, nod: -22, neck: 2, twist: 0, roll: 0, pine: -30, sz: -3, jaw: 22, elb: 1 }, 'lin'],
  [31, { h: 20, lean: 25, bend: 18, lu: 11, ru: 11, bu: 0, pine: 34, sz: 5, nod: -27 }, 'out'], [35, { h: 22.5, lean: 22, bend: 14, pine: -12, sz: -1.4, glow: 0.8, jaw: 8 }, 'io'],
  // (his fists are in the floor: he needs a moment to have them out again)
  [41, { h: 21.5, lean: 23, bend: 15, pine: 6, sz: 0.6, glow: 0.45, eyes: 1, jaw: 3 }, 'io'], [45, { h: 26, lean: 8, x: 11, lu: 14, ru: 14, bend: 6, nod: -8, sz: 1, elb: 1.2 }, 'io'], [50, { h: 34, lean: -4, x: 4, lf: 44, lu: 25, rf: 36, ru: 20, ll: 26, rl: -28, bend: 0, nod: 4, af: -10, bf: -16, neck: 0, sz: -1.6, pine: -14 }, 'io'], [55, { h: 31, lean: 4, x: 1, lf: 33, lu: 15, rf: 22, ru: 15, ll: 32, rl: -35, sz: 1.6, pine: 6 }, 'in'], [60, { ...R0 }],
]);
// (what the floor does where they land is the mark's: `quake`)
const attack = (f: number): Shape => { const P = slam(f), t = f / 30; return golem(P, [...grit([6, 20, 74], t - 0.34, 9, 41, 22), ...grit([4, -20, 72], t - 0.4, 8, 43, 22), ...grit([12, 14, 60], t - 1.02, 8, 47, 18), ...grit([12, -14, 58], t - 1.06, 8, 53, 18), ...chips([P.lf + P.x, 12, 8], t - 1.52, 5, 67, 40, 60, 1.6)]); };

// --- THE BOULDER ---
/** THE BOULDER over his head, in both arms, his back under it. */
export const HOLDS: Pose = { ...REST, x: 0, h: 28, lean: -50, bend: -16, neck: 6, nod: 34, lf: 4, ll: 20, lu: 100, rf: 2, rl: -21, ru: 99, lh: 1, rh: 1, open: 0.7, elb: 1.1, af: -4, al: 25, bf: -30, bl: -23, pine: -26, glow: 0.9, eyes: 1.4, jaw: 12, bo: 1, bx: 6, by: 0, bz: 100 + BOULDER * 0.62, br: -55 };
const PIT: V3 = [50, 0, 0];
const roll = keyed(R0, [
  [0, {}],
  // (the left hand goes up, its fingers go into the floor to the knuckles)
  [2, { lf: 42, ll: 16, lu: 34, open: 0.8, lt: -20, h: 34, lean: -5, nod: 6, twist: -6, sz: -1 }, 'out'], [4, { lf: 46, ll: 10, lu: 8, open: 0.25, lt: 16, h: 26, lean: 12, bend: 8, twist: 0, roll: 0, nod: -10, x: 4, sz: 3, pine: 16, rf: 38, rl: -22, ru: 15 }, 'in'],
  // (he heaves, and it does not come)
  [7, { h: 32, lean: 3, bend: 2, x: 0, nod: 4, pine: -12, rf: 45, rl: -18, ru: 9, glow: 0.45, sz: -1.6 }, 'out'], [9, { h: 25, lean: 13, bend: 9, x: 5, pine: 12, sz: 2.4, lu: 7 }, 'in'], [11, { h: 31, lean: 4, x: 1, pine: -8, sz: -1.8, jaw: 12, lu: 8, ru: 9, bo: 0, bx: 49, bz: -14 }, 'out'],
  // (now it comes)
  [12, { bo: 1, h: 30, lean: 4, bx: 49, bz: -6, br: 4, lf: 47, ll: 19, lu: 12, rf: 47, rl: -20, ru: 12, open: 0.7 }, 'lin'], [14, { h: 34, lean: -6, bend: -2, bz: 16, bx: 47, br: 14, lu: 22, ru: 22, lf: 45, rf: 45, x: 0, sz: -3, pine: -22 }, 'lin'],
  [19, { h: 33, lean: -26, bend: -8, bx: 37, bz: 60, br: -10, lf: 32, ll: 22, lu: 56, rf: 31, rl: -23, ru: 55, lh: 0.6, rh: 0.6, nod: 14, neck: 3, af: -8, bf: -27, al: 24, bl: -23, glow: 0.7, jaw: 8 }, 'io'],
  [26, { ...HOLDS }, 'out'], [32, { h: 26.5, lean: -47, bz: 97 + BOULDER * 0.62, lu: 97, ru: 96, roll: 3, pine: -34, sz: 1.4 }, 'io'], [38, { h: 28.5, lean: -51, bz: 101 + BOULDER * 0.62, lu: 101, ru: 100, roll: -3, pine: -24, sz: -0.4 }, 'io'],
  // (once more back, right down in his hind legs; and bowled along the floor, his chin nearly on it)
  [44, { h: 27, lean: -60, bend: -24, x: -5, bx: -12, bz: 95 + BOULDER * 0.62, lf: -14, rf: -16, lu: 98, ru: 97, roll: 0, br: -95, glow: 1.3, pine: -44, nod: 44, jaw: 18 }, 'io'],
  [46, { h: 25.5, lean: -63, bend: -26, x: -7, bx: -16, bz: 92 + BOULDER * 0.62, lf: -18, rf: -20, lu: 95, ru: 94, br: -102, pine: -48 }, 'lin'], [47, { h: 33, lean: -6, bend: 4, x: 13, bx: 34, bz: 74, br: 10, lf: 38, ll: 20, lu: 80, rf: 37, rl: -21, ru: 79, lh: 0.8, rh: 0.8, nod: 4, af: 6, bf: -18, bu: 8, pine: -52, sz: -4 }, 'lin'],
  [48, { bo: 0, h: 25, lean: 20, bend: 14, x: 19, lf: 54, ll: 18, lu: 40, rf: 52, rl: -19, ru: 39, lh: 0.4, rh: 0.4, open: 0.8, nod: -20, bu: 6, pine: -34, jaw: 22 }, 'lin'], [50, { h: 18, lean: 30, bend: 21, x: 22, lf: 66, ll: 24, lu: 12, rf: 61, rl: -27, ru: 12, lh: 0, rh: 0, open: 0, nod: -34, bf: -14, bu: 0, pine: 30, sz: 5 }, 'out'],
  [53, { h: 17, pine: -14, sz: -1.4, glow: 0.7 }, 'io'], [60, { h: 18.5, lean: 28, pine: 4, sz: 0.4, glow: 0.45, eyes: 1, jaw: 4 }, 'io'], [67, { h: 27, lean: 9, bend: 6, x: 12, lf: 50, rf: 40, nod: -10, sz: 1 }, 'io'], [73, { h: 34, lean: -3, bend: 0, x: 4, lf: 44, lu: 24, ll: 28, rf: 26, ru: 15, rl: -34, nod: 4, af: -14, bf: -18, neck: 0, pine: -12, sz: -1.4 }, 'io'], [77, { h: 31, lean: 4, x: 1, lf: 33, lu: 15, ll: 33, sz: 1.4, pine: 6 }, 'in'], [81, { ...R0 }],
]);
const thrown = (f: number): Shape => {
  const P = roll(f), t = f / 30, L: Loose[] = [];
  // (the floor over it breaks up while he heaves; where it was a hole is left, till the throw is over)
  if (f >= 4 && f < 62) { const k = f < 12 ? 6 + 9 * Math.abs(Math.sin(f * 0.9)) : f < 16 ? 30 : 22, gone = clamp((f - 52) / 10); for (let i = 0; i < 9; i++) if (i !== 2 && i !== 6) L.push(slab((i / 9) * TAU + 0.5 * hash(i, 81), 16 + 8 * hash(i, 82), k * (0.4 + 1.1 * hash(i, 83)) * (1 - gone), 20 + i, -3.4 * gone)); L.forEach((e) => { e.go = { ...e.go, o: add(e.go.o, PIT) }; }); if (f >= 14 && gone < 0.8) L.push({ piece: flat('loose', Array.from({ length: 11 }, (_, i) => { const q = (j: number): V3 => [Math.cos((j / 11) * TAU) * 15 * (0.8 + 0.35 * hash(j % 11, 84)) * (1 - gone), Math.sin((j / 11) * TAU) * 15 * (0.8 + 0.35 * hash(j % 11, 84)) * (1 - gone), 0.4]; return [[0, 0, 0.4] as V3, q(i), q(i + 1)]; }), X.void, 0, 84), go: { ...STILL, o: PIT } }); }
  // (stones and grit run off it as it goes up)
  const at: V3 = [P.bx + P.x, 0, Math.max(8, P.bz - 16)];
  L.push(...chips(PIT, t - 3.6 / 30, 7, 91, 60, 90, 1.6), ...chips(PIT, t - 8.6 / 30, 7, 97, 50, 80, 1.6), ...chips([50, 0, 8], t - 11.6 / 30, 16, 101, 50, 130, 2.3, 0, TAU, 0.45), ...dust(PIT, 27, (t - 11.4 / 30) / 0.55, 11, 107));
  if (f >= 13 && f < 47) for (let i = 0; i < 12; i++) { const b = 13 + i * 2.6, q = roll(Math.min(46, b)); L.push(...crumb([q.bx + q.x + 22 * (hash(i, 111) - 0.5), 26 * (hash(i, 112) - 0.5), q.bz - 16], [0, 0, 0], (f - b) / 30, 0.9 + 1.1 * hash(i, 113), i, 0.7)); }
  void at;
  L.push(...dust([P.lf + 6, 0, 0], 32, (t - 48.6 / 30) / 0.5, 12, 117), ...chips([66, 0, 4], t - 48.4 / 30, 9, 119, 60, 80, 1.8, 0, 1.6, 0.3), ...grit([14, 16, 56], t - 50 / 30, 8, 121, 20), ...grit([14, -16, 56], t - 51 / 30, 8, 127, 20));
  return golem(P, L);
};

// --- STRUCK, ASLEEP, AND HIS END ---
const reel = keyed(R0, [[0, {}], [1.5, { x: -4, lean: -6, bend: -3, roll: 7, twist: -9, nod: 12, look: 12, sz: 4, sx: 4, pine: 24, lu: 18, eyes: 1.4 }, 'snap'], [5, { x: -3, lean: 2, h: 30, roll: 3, sz: -1.6, sx: -1, pine: -14, lu: 15 }], [9, { ...R0 }]]);
const struck = (f: number): Shape => golem(reel(f), chips([20, 10, 60], f / 30, 15, 131, 90, 90, 2.1, 0.4, 2.6, 0.4));
/** ASLEEP: folded over his arms, his head between them, no light in him: a piece of the wall that has come down, with grass on it. */
const HEAP: Pose = { ...REST, h: 24, lean: 9, bend: 12, x: 2, nod: 14, neck: -5, lf: 27, ll: 27, lu: 15, rf: 26, rl: -29, ru: 15, af: -7, al: 21, bf: -9, bl: -21, glow: 0, eyes: 0, elb: 1.5, pine: -6 };
const wakes = keyed(HEAP, [[0, {}], [3, { eyes: 1.2, h: 22.5, sz: 1.5 }], [7, { h: 28, lean: 3, bend: 4, nod: -6, neck: 0, sz: -3, pine: 14, eyes: 1.4 }, 'in'], [10, { h: 35, lean: -5, bend: -2, lf: 32, ll: 32, rf: 18, rl: -36, pine: -14, sz: 2 }, 'out'], [12, { ...R0, h: 34 }]]);
const wake = (f: number): Shape => golem(wakes(f), [...grit([4, 14, 62], f / 30 - 0.1, 12, 137, 34), ...grit([8, -16, 60], f / 30 - 0.14, 12, 139, 34)]);
// (THE LIGHT GOES OUT FIRST: the rune has it last. He sways, sinks on his arms; then nothing holds the layers together any more)
const FALLS = 8, sags = keyed(R0, [[0, {}], [1.5, { x: -3, lean: -5, nod: 14, glow: 1.2, eyes: 1.4, pine: 18, sz: 3, jaw: 14 }, 'snap'], [4, { glow: 0.55, eyes: 0, x: 0, lean: 3, h: 30, nod: 0, sz: -1, pine: -10 }], [6, { glow: 0, h: 27, lean: 7, bend: 6, nod: -16, jaw: 20, roll: 4 }], [8, { h: 25, lean: 9, bend: 9, nod: -20, roll: 6, pine: 8 }, 'in']]);
const collapse = (P: Pose, u: number, off: V3, L: Loose[]): Shape => { const at = moved(P), g = sliding((p) => at(p.m === X.turf && p.bone === 'chest' ? 'sod' : p.bone), u, off), n = PIECES.length; return { pieces: [...PIECES, ...L.map((e) => e.piece)], go: (_, i) => (i < n ? g[i] : L[i - n].go), at, dots: [], shines: [], size: SIZE, eyes: 0, glow: 0, rimless: u > 0.8 }; };
const die = (f: number): Shape => { const t = f / 20; if (f <= FALLS) return golem(sags(f), grit([8, 0, 50], t - 0.2, 16, 141, 44)); const u = Math.min(1, (f - FALLS) / 16); return collapse(sags(FALLS), u, [0, 0, 0], f >= 25 ? [] : [...dust([4, 0, 0], 52, (u - 0.2) / 0.78, 17, 149, 0.4), ...chips([4, 0, 20], (f - FALLS - 4) / 20, 16, 151, 90, 80, 2, 0, TAU, 0.5)]); };
// (STRUCK DOWN BY A GREAT BLOW: off his fists, over backwards; he sits down on the floor and goes to pieces there)
const flies = keyed(R0, [[0, {}], [2, { x: -8, lean: -24, bend: -10, h: 34, lf: 26, lu: 48, ll: 40, rf: 18, rl: -44, ru: 44, lh: 0.6, rh: 0.6, open: 0.8, nod: 20, pine: 40, sz: 5, sx: 4, eyes: 1.4, glow: 1.1, elb: 1.4 }, 'snap'], [5, { x: -20, lean: -50, bend: -16, h: 34, lf: -4, lu: 82, ll: 44, rf: -10, rl: -46, ru: 78, af: 4, au: 7, bf: -8, bu: 4, pine: 10, sz: -2, glow: 0.5, eyes: 0 }, 'lin'], [8, { x: -26, lean: -56, bend: -18, h: 19, lu: 60, ru: 56, lf: -14, rf: -18, au: 2, bu: 0, pine: -40, sz: 5, glow: 0, nod: 30 }, 'in']]);
const fly = (f: number): Shape => { if (f <= 8) return golem(flies(f), chips([22, 6, 58], f / 20, 14, 157, 60, 90, 2.3, 0.2, 2.6, 0.35)); const u = Math.min(1, (f - 8) / 14); return collapse(flies(8), u, [-24, 0, 0], f >= 22 ? [] : [...dust([-24, 0, 0], 54, (u + 0.04) / 0.86, 18, 163, 0.4), ...chips([-24, 0, 14], (f - 8) / 20, 14, 167, 70, 90, 2.2, 0, TAU, 0.4)]); };

// --- what he throws and leaves ---
const bare = (pieces: Loose[], size = SIZE, more: Partial<Shape> = {}): Shape => ({ pieces: pieces.map((e) => e.piece), go: (_, i) => pieces[i].go, at: () => STILL, dots: [], shines: [], size, eyes: 0, glow: 0, rimless: true, ...more });
const rolling = (f: number): Shape => { const g = goes({ ...WORLD, o: [0, 0, 47] }, turned(WORLD, [0, 0, BOULDER], f * 30, 0, 0)); return bare(STONE.map((piece) => ({ piece, go: g })), SIZE, { rimless: false }); };
/** Where his fists have come down: the paving stands up in slabs, cracks run out, all of it settles and closes. */
const quake = (f: number): Shape => { const t = f / 30, gone = smooth((t - 1.1) / 0.5), up = f === 0 ? 0.8 : f < 4 ? 1 : Math.max(0.34, 1 - (t - 0.12) * 3.2); return bare([...cracks(54, 6, 3, 1 - gone), ...Array.from({ length: 11 }, (_, i) => slab((i / 11) * TAU + 0.25 * hash(i, 2), 19 + 9 * hash(i, 4), 62 * up * (0.5 + 0.7 * hash(i, 5)) * (1 - gone), i, (f < 6 ? 5 * Math.sin((f / 6) * Math.PI) * hash(i, 6) : 0) - 3.4 * gone)), ...chips([0, 0, 4], t, 20, 171, 150, 200, 2.6, 0, TAU, 0.8), ...dust([0, 0, 0], 52, (t + 0.03) / 0.5, 15, 173)]); };
/** The boulder broken: its own pieces fly apart, lie, sink into the dust of the floor. */
const smash = (f: number): Shape => {
  const t = f / 30, gone = smooth((t - 1.2) / 0.4), base = goes({ ...WORLD, o: [0, 0, 47] }, turned(WORLD, [0, 0, BOULDER], 60, 0, 0));
  const bits = STONE.map((piece, i): Loose => { const v = piece.faces.flatMap((q) => q.v), c = mul(v.reduce((a, b) => add(a, b)), 1 / v.length), c0: V3 = add(add(add(base.o, base.x, c[0]), base.y, c[1]), base.z, c[2]), a = Math.atan2(c0[1], c0[0]) + (hash(i, 181) - 0.5), s = 120 + 110 * hash(i, 182), w = 20 + 75 * hash(i, 183), low = 4 + 3 * hash(i, 184), land = (w + Math.sqrt(w * w + 840 * Math.max(0, c0[2] - low))) / 420, u = Math.min(t, land), q = u + Math.min(0.08, Math.max(0, t - land)) * 0.7, z = Math.max(low, c0[2] + w * u - 210 * u * u) - gone * 16, F = turned(base, c, u * 260 * (hash(i, 185) - 0.3), u * 200 * (hash(i, 186) - 0.5), u * 160), o: V3 = [c0[0] + Math.cos(a) * s * q, c0[1] + Math.sin(a) * s * q, z]; return { piece, go: { ...F, o: sub(o, add(add(mul(F.x, c[0]), F.y, c[1]), F.z, c[2])) } }; });
  return bare([...cracks(44, 5, 7, 1 - gone), ...bits, ...chips([0, 0, 18], t, 22, 187, 140, 150, 2.6, 0, TAU, 1.2), ...dust([0, 0, 4], 50, (t + 0.03) / 0.55, 15, 191, 0.45)]);
};
export { mix3, norm };

/** (what his blows are measured by: tools/golem_right_force.ts) */
export const POSES = { idle, slam, roll };
export { TILE };
export const GOLEM: Record<string, Clip> = {
  idle: { frames: 16, fps: 8, draw: (f) => golem(idle(f)), hold: steps([0, 4]) }, walk: { frames: 12, fps: 8, draw: walk },
  attack: { frames: 61, fps: 30, draw: attack, hold: steps([0, 2], [12, 5], [27, 1], [32, 3], [41, 4], [57, 3]) },
  die: { frames: 27, fps: 20, draw: die, hold: (f) => (f >= 25 ? 26 : steps([0, 2])(f)) }, reel: { frames: 10, fps: 30, draw: struck, hold: steps([0, 2], [2, 3]) },
  setOff: { frames: 19, fps: 30, draw: (f) => golem(setOffAt(f)), hold: steps([0, 4]) }, halt: { frames: 19, fps: 30, draw: (f) => golem(haltAt(f)), hold: steps([0, 4]) },
  throw: { frames: 82, fps: 30, draw: thrown, hold: steps([0, 2], [12, 2], [20, 3], [26, 6], [44, 1], [51, 3], [54, 6], [66, 5]) },
  rolling: { frames: 12, fps: 26.197812521451517, draw: rolling, hold: steps([0, 2]) },
  doze: { frames: 1, fps: 1, draw: () => golem(HEAP) }, wake: { frames: 13, fps: 30, draw: wake, hold: steps([0, 3]) },
  fly: { frames: 24, fps: 20, draw: fly, hold: (f) => (f >= 21 ? 23 : steps([0, 1], [3, 2], [9, 3])(f)) },
};
export const M_GOLEM: Record<string, Clip> = { smash: { frames: 48, fps: 30, one: true, draw: smash, hold: steps([0, 1], [3, 3], [15, 21], [36, 4]) }, quake: { frames: 48, fps: 30, one: true, draw: quake, hold: steps([0, 1], [3, 3], [15, 18], [33, 4]) } };
export const STILLS: Record<string, () => Shape> = { stand: () => golem(STANDS), rear: () => golem(REARED), holds: () => golem(HOLDS), heap };
export type { Go };
