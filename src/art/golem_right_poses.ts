// THE QUARRY GOLEM DONE RIGHT: HOW HE MOVES. His rules, times and reach are the game's (godot/scripts/act1/qgolem.gd): both fists down before him at 29
// thirtieths; the boulder torn out at 0.42 s, bowled at 1.6 s; his lists as long and as fast as they were. A HILL THAT WALKS: a fist comes down and the whole
// of him sinks onto it; the turf goes after him late, the pine later; grit runs out of him where a fist lands.
import { turned, WORLD } from './dead_solid';
import { TILE, add, clamp, cross, dot, hash, keyed, lerp, mix3, mul, norm, smooth, sub } from './mountain_solid';
import type { Pose, V3 } from './mountain_solid';
import { BLOCK, BOULDER, PIECES, REST, SIZE, STONE, X, flat, goes, golem, lump, moved, round, solid, took } from './golem_right';
import { heap, sliding } from './golem_right_heap';
import { BROKE, STILL, noise } from './golem_right_stone';
import type { Face, Go, Loose, Piece, Shape } from './golem_right_stone';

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
/** What shakes loose of him while he holds: bits of his turf, and grit with them, one after another for `long` seconds. */
const SOD: Piece[] = [0, 1, 2].map((i) => lump('loose', Array.from({ length: 7 }, (_, j): V3 => [(hash(i, j, 21) - 0.5) * 2.2, (hash(i, j, 22) - 0.5) * 2.2, (hash(i, j, 23) - 0.5) * 1.3]), X.turf, 330 + i, 0, 0));
const clods = (at: V3, t: number, long: number, n: number, seed: number): Loose[] => Array.from({ length: n }, (_, i) => { const L = crumb(add(at, [(hash(i, seed) - 0.5) * 30, (hash(i, seed, 1) - 0.5) * 16, 0]), [(hash(i, seed, 2) - 0.5) * 24, (hash(i, seed, 3) - 0.5) * 24, 0], t - (long * i) / n, 1 + 1.2 * hash(i, seed, 4), i + seed, 0.62); return i % 2 ? L : L.map((e) => ({ ...e, piece: scaled(SOD[(i / 2) % 3 | 0], 1.9 + 1.2 * hash(i, seed, 5)) })); }).flat();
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
    return { piece: { ...lump('loose', P, X.dust, seed + i, 0, 0), k: 0.2 * (hash(i, seed, 4) - 0.5) - 0.1 * t, skin: (p) => 0.86 - Math.hypot(p[0], p[1], p[2] * 1.6) / (s * 1.1) + 1.7 * (noise(add(p, [i * 9, 0, 0]), 2.8, seed) - 0.5) }, go: { ...STILL, o: c } };
  });
}
/** A slab of the paving, its point toward the middle, tipped up `k` (degrees) about its outer edge. */
function slab(a: number, r: number, k: number, seed: number, lift = 0): Loose {
  const w = 6 + 3 * hash(seed, 1), l = 9 + 5 * hash(seed, 2), t = 2.6, o = [[0, -w * 0.55], [l * 0.7, -w], [l, -w * 0.3], [l * 0.92, w * 0.8], [l * 0.2, w * 0.9]], P = [0, t].flatMap((z) => o.map(([x, y]): V3 => [x - l * 0.5, y, z - t]));
  const f = solid(round(P)).map((q) => (Math.abs(q.n[2]) > 0.9 ? q : { ...q, tag: BROKE })), piece: Piece = { faces: f, m: hash(seed, 4) > 0.75 ? X.rock : X.pave, bone: 'loose', rock: 950 + seed, lay: -1, k: 0.06 * (hash(seed, 3) - 0.5), seed: 400 + seed };
  return { piece, go: turned(turned(WORLD, [0, 0, 0], 0, 0, (a * 360) / TAU), [r, 0, 0.4 + lift + Math.abs(Math.sin((k * Math.PI) / 180)) * l * 0.5], -k, 0, 0) };
}
// --- what lies on the floor, and its shade ---
const posed = (e: Loose): V3[] => e.piece.faces.flatMap((f) => f.v).map((p) => took(e.go, p));
/** Set down on its lowest corner, `deep` into the dust, never lower than `z`. */
const laid = (e: Loose, z = -1e9, deep = 0.8): Loose => { const low = Math.min(...posed(e).map((p) => p[2])), up = Math.max(z - low, -deep - low); return { ...e, go: { ...e.go, o: add(e.go.o, [0, 0, up]) } }; };
/** THE SHADE these throw, along the quarry's own light (solid_place.gd FALL: a thing a tile high throws it 1.25 tiles one way, 0.52 the other). */
const shades = (L: Loose[]): Loose[] => L.flatMap((e) => {
  if (e.piece.lay === -2 || e.piece.m === X.dust) return [];
  const up = e.piece.faces.flatMap((q) => { const v = q.v.map((p) => took(e.go, p)); return v.flatMap((p, i): V3[] => { const w = v[(i + 1) % v.length], cut = p[2] > 0 !== w[2] > 0 ? [mix3(p, w, p[2] / (p[2] - w[2]))] : []; return p[2] > 0 ? [p, ...cut] : cut; }); });
  if (up.length < 3) return [];
  const P = up.map((p): [number, number] => { const u = Math.max(0, p[2]); return [p[0] + 1.25 * u, p[1] + 0.52 * u]; }).sort((p, q) => p[0] - q[0] || p[1] - q[1]), side = (Q: [number, number][]): [number, number][] => { const h: [number, number][] = []; for (const p of Q) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }, H = [...side(P), ...side([...P].reverse())];
  return H.length < 3 ? [] : [{ piece: flat('loose', H.slice(2).map((p, i) => [[H[0][0], H[0][1], 0.15] as V3, [H[i + 1][0], H[i + 1][1], 0.15] as V3, [p[0], p[1], 0.15] as V3]), X.cast, 0, 1), go: STILL }];
});
/** A ragged patch of the floor: `m`, its rim torn. */
const patch = (r: number, m: number, k: number, seed: number, z: number, long = 1): Loose => { const n = 15, q = (j: number): V3 => [Math.cos((j / n) * TAU) * r * long * (0.68 + 0.6 * hash(j % n, seed)), Math.sin((j / n) * TAU) * r * (0.68 + 0.6 * hash(j % n, seed)), z]; return { piece: flat('loose', Array.from({ length: n }, (_, i) => [[0, 0, z] as V3, q(i), q(i + 1)]), m, k, seed), go: STILL }; };
/** WHERE THE FLOOR IS TORN OPEN: honey stone with the blue shade in its hollows; no black. */
const torn = (r: number, seed: number): Loose[] => [patch(r, X.fresh, 0.02, seed, 0.3), patch(r * 0.6, X.hollow, 0, seed + 1, 0.45), ...[0, 1, 2, 3].map((i): Loose => ({ ...patch(r * 0.2, X.fresh, -0.06, seed + 2 + i, 0.6, 1.5), go: { ...STILL, o: [Math.cos(i * 1.7 + seed) * r * 0.36, Math.sin(i * 1.7 + seed) * r * 0.34, 0] } }))];
/** A great slab of the paving, its near edge in the hole, its far one prised up `tilt` degrees; under that the rubble it lies on. */
function prised(a: number, r: number, tilt: number, seed: number, up: number, size = 1): Loose[] {
  const l = (12.5 + 3 * hash(seed, 1)) * size, w = (9.5 + 3 * hash(seed, 2)) * size, t = 2.6 * size, o: [number, number][] = [[-l, -w * (0.5 + 0.4 * hash(seed, 3))], [l * 0.55, -w], [l, -w * 0.25 * hash(seed, 4)], [l * (0.7 + 0.25 * hash(seed, 5)), w], [-l * 0.75, w * (0.6 + 0.4 * hash(seed, 6))]];
  const f = solid(round([-t, t].flatMap((z) => o.map(([x, y]): V3 => [x * (z > 0 ? 1 : 0.94), y * (z > 0 ? 1 : 0.92), z])))).map((q) => (Math.abs(q.n[2]) > 0.9 ? q : { ...q, tag: BROKE }));
  const F = turned(turned(WORLD, [0, 0, 0], 0, 0, (a * 360) / TAU), [r, 0, 0], -tilt * up, 16 * (hash(seed, 7) - 0.5) * up, 50 * (hash(seed, 8) - 0.5)), S = laid({ piece: { faces: f, m: X.pave, bone: 'loose', rock: 960 + seed, lay: -1, k: 0.05 * (hash(seed, 9) - 0.5), seed: 430 + seed }, go: F }, -1e9, 1.4);
  const under = [0, 1, 2].map((i): Loose => { const h = l * Math.sin((tilt * up * Math.PI) / 180) * (0.5 + 0.22 * i); return laid({ piece: scaled(CRUMB[(seed * 2 + i) % 9], Math.max(1.2, h * 0.62)), go: turned(WORLD, [Math.cos(a) * (r + l * 0.42) + 6 * (i - 1) * -Math.sin(a), Math.sin(a) * (r + l * 0.42) + 6 * (i - 1) * Math.cos(a), 0], 40 * i, 20, 70 * i + seed * 31) }); });
  return [S, ...under];
}
/** Pale dust that stays in the joints. */
const settled = (r: number, n: number, seed: number, k: number): Loose[] => (k < 0.05 ? [] : Array.from({ length: n }, (_, i): Loose => { const a = (i / n) * TAU + hash(i, seed), d = r * (0.4 + 0.7 * hash(i, seed, 1)), e = patch((3.4 + 4 * hash(i, seed, 2)) * k, X.pave, 0.16, seed + 5 + i, 0.25, 1.7); return { ...e, go: turned(WORLD, [Math.cos(a) * d, Math.sin(a) * d, 0], 0, 0, 180 * hash(i, seed, 3)) }; }));

// --- standing and walking ---
/** HE GOT UP ON TWO LEGS: trunk raised, weight back over his feet, knees out; the great arms hang, the fists only rest on the floor. */
const upright = (P: Pose, k = 1): Pose => ({ ...P, lean: P.lean - 19 * k, h: P.h + 5 * k, sq: Math.max(P.sq, 0.6 * k), ra: Math.max(P.ra, 0.42 * k), al: P.al + 7 * k, bl: P.bl - 7 * k, af: P.af + 6 * k, bf: P.bf + 6 * k, lf: P.lf - 8 * k, rf: P.rf - 7 * k, lu: P.lu + k, ru: P.ru + k, ll: P.ll + 5 * k, rl: P.rl - 5 * k, pine: P.pine + 13 * k });
/** HE STANDS: his weight a little to one side. */
export const STANDS: Pose = { ...REST, lf: 31, ll: 33, rf: 17, rl: -37, twist: 5, roll: 2.5, look: -7, nod: 2, af: -20, bf: -19, bend: 2, pine: -4 };
// (he breathes as a hill would: the hump lifts and settles, the turf a moment after it, the jaw grinds once)
const idle = (f: number): Pose => { const a = (f / 16) * TAU, up = Math.sin(a), late = Math.sin(a - 0.9); return upright({ ...STANDS, h: 33 + 1.1 * up, lean: -1.2 * up, bend: 2 - 1.4 * up, roll: 2.5 + 0.7 * late, sz: 0.9 * (late - up), nod: 2 + 1.6 * late, grind: 1.6 * Math.max(0, Math.sin(a * 2 + 0.6)) - 0.5, pine: -4 + 2.2 * late, pines: 1.8 * Math.sin(a - 1.6) }); };
const FULL = 1.5 * U, HALF = FULL / 4;
/** A limb's step: on the floor half the round, then lifted, carried, let fall. `p` 0 as it lands. */
const step = (p: number, high: number): [number, number] => { const u = ((p % 1) + 1) % 1; if (u < 0.5) return [lerp(HALF, -HALF, u * 2), 0]; const k = u * 2 - 1; return [lerp(-HALF, HALF, smooth(Math.min(1, k * 1.12))), high * (k < 0.72 ? Math.sin((k / 0.72) * Math.PI * 0.5) : Math.cos(((k - 0.72) / 0.28) * Math.PI * 0.5))]; };
/** How far he is sunk, `p` of a round since a fist came down: at once, and slowly up again. */
const sunk = (p: number): number => { const u = (((p * 2) % 1) + 1) % 1; return u < 0.16 ? Math.sin((u / 0.16) * Math.PI * 0.5) : (1 - (u - 0.16) / 0.84) ** 1.6; };
const walkAt = (p: number): Pose => {
  const L = step(p, 15), R = step(p + 0.5, 15), A = step(p + 0.72, 8), B = step(p + 0.22, 8), a = p * TAU, s = sunk(p), late = sunk(p - 0.07), pine = sunk(p - 0.13), side = Math.cos(a - 0.5);
  return upright({ ...REST, x: 2.2 * Math.sin(2 * a - 0.7), h: 34.5 - 5.2 * s, lean: 3 + 4.5 * s, bend: 2 + 3 * s, roll: 5.5 * side, twist: -9 * Math.cos(a), nod: 4 - 7 * s, look: 7 * Math.cos(a), lf: 24 + L[0], ll: 32, lu: 15 + L[1], rf: 22 + R[0], rl: -34, ru: 15 + R[1], lt: -L[1] * 1.6, af: -17 + A[0] * 0.8, al: 20, au: A[1], bf: -19 + B[0] * 0.8, bl: -19, bu: B[1], sz: 5.2 * (s - late) + 0.4, sl: -1.8 * Math.sin(a - 0.5), sx: -1.2 * (late - s), pine: 16 * (pine - 0.45), pines: -7 * Math.cos(a - 1.5) }, 1.6);
};
const walk = (f: number): Shape => { const p = f / 12, P = walkAt(p), t = (u: number): number => (((u % 1) + 1) % 1) * 1.5; return golem(P, [...grit([14 + P.x, 27, 44], t(p) - 0.04, 7, 11), ...grit([2, 6, 38], t(p) - 0.1, 4, 14, 16), ...grit([13 + P.x, -28, 43], t(p + 0.5) - 0.04, 7, 17), ...grit([0, -8, 38], t(p + 0.5) - 0.1, 4, 23, 16), ...dust([26 + HALF, 32, 0], 13, t(p) / 0.42, 6, 31), ...dust([24 + HALF, -34, 0], 13, t(p + 0.5) / 0.42, 6, 37)]); };
const R0 = idle(0);
const setOffAt = keyed(R0, [[0, {}], [6, { h: 30, lean: 6, roll: -6, lf: 28, lu: 15, nod: -4 }], [12, { h: 35, lean: -2, roll: 5, lf: 40, lu: 30, twist: -8, af: -14, au: 6, bf: -22, sz: -1 }], [18, { ...walkAt(0) }, 'in']]);
const haltAt = keyed(walkAt(0), [[0, {}], [5, { h: 27, lean: 9, sz: 3, pine: 14, nod: -6, rf: 14, ru: 20 }, 'out'], [11, { h: 34, lean: -2, rf: 17, ru: 15, sz: -0.6, pine: -10, roll: 1, twist: 2, af: -20, bf: -19, au: 0, bu: 0 }], [18, { ...R0 }]]);

// --- BOTH FISTS ---
/** THE HILL RISES: feet level and wide, knees out, the belly off the floor; his face out between his arms; the fists beside the hump and just over it, turf and
 *  pine whole between them. He goes no higher. */
export const REARED: Pose = { ...REST, x: -2, h: 35, lean: -12, bend: -4, neck: 6, nod: 8, twist: 0, lf: -9, ll: 53, lu: 105, rf: -9, rl: -53, ru: 105, ra: 0.92, wd: 1, sq: 1, fi: 0.95, face: 1, af: -13, al: 37, bf: -13, bl: -37, pine: 12, pines: -7, sz: -0.5, glow: 1.2, eyes: 1.6, jaw: 13 };
/** (where both fists stand in the floor: 1.3 tiles before him; the wrists behind them) */
const DOWN: Pose = { lf: 1.3 * U - 11, ll: 16, rf: 1.3 * U - 11, rl: -16, lu: 22, ru: 22, lh: 0, rh: 0, open: 0 };
const slam = keyed(R0, [
  [0, {}],
  // (first down onto his fists, hips back and down, knees and feet out: he pushes himself off the floor)
  [4, { h: 26, lean: 8, bend: 6, x: -2, nod: -11, lf: 32, ll: 35, rf: 26, rl: -37, twist: 0, roll: 0, look: 0, sz: 2, pine: 14, pines: 0, af: -13, al: 32, bf: -13, bl: -32, sq: 0.6 }, 'io'],
  // (the hands leave the floor as fists, and go up and out, elbows first)
  [6, { h: 35, lean: -6, bend: -1, x: -5, fi: 0.3, lf: 30, ll: 45, lu: 36, rf: 27, rl: -46, ru: 36, ra: 0.3, wd: 0.7, sq: 0.8, al: 35, bl: -35, nod: 2, pine: -4, face: 0.4 }, 'lin'],
  [8, { h: 36, lean: -11, bend: -3, x: -4, fi: 0.7, lf: 14, ll: 53, lu: 72, rf: 13, rl: -53, ru: 72, ra: 0.75, wd: 1, sq: 1, al: 37, bl: -37, nod: 7, neck: 4, sz: -2.5, pine: -8, pines: -4, glow: 0.8, eyes: 1.3, face: 0.8, jaw: 6 }, 'lin'],
  // (AND THERE THEY STAY, beside the hump: he goes no higher; the turf and the pine come after him)
  [11, { ...REARED, h: 36, pine: -2, sz: 0.8 }, 'out'], [14, { h: 34, pine: 19, sz: -0.8, lu: 103, ru: 103 }, 'io'],
  // (held, and it lives: he sinks, the fists draw back and tighten, the jaw goes on opening, the eyes burn up)
  [20, { h: 33, lean: -15, x: -4, lf: -13, rf: -13, lu: 102, ru: 102, fi: 1, pine: 9, sz: 0.3, jaw: 18, eyes: 1.8, roll: 1 }, 'io'], [26, { h: 31.5, lean: -19, bend: -6, x: -6, nod: 12, neck: 8, lf: -19, rf: -19, ll: 51, rl: -51, lu: 101, ru: 101, pine: 14, sz: 0.4, glow: 1.4, jaw: 25, eyes: 2.1, roll: -0.6 }, 'io'],
  // (AND IT ALL FALLS, straight down from there, his feet where they are)
  [27, { h: 31, lean: -21, bend: -7, x: -7, lf: -22, rf: -22, lu: 100, ru: 100, pine: 6, sz: 1, roll: 0 }, 'lin'],
  [28, { lean: -5, bend: 0, x: 1, h: 36, lf: 32, rf: 32, ll: 31, rl: -31, lu: 78, ru: 78, ra: 0.9, wd: 0.7, nod: 2, neck: 5, pine: -26, sz: -5 }, 'lin'],
  [29, { ...DOWN, lean: 9, bend: 7, x: 2, h: 26, ra: 0.5, wd: 1, dn: 1, al: 35, bl: -35, nod: -16, neck: 3, pine: -20, pines: -2, sz: -3, jaw: 26 }, 'lin'],
  [31, { h: 23, lean: 8, bend: 6, x: 0, lu: 19, ru: 19, pine: 26, sz: 5, nod: -14 }, 'out'], [35, { h: 27, lean: 3, bend: 3, x: -3, nod: -7, pine: -8, sz: -1.4, glow: 0.8, eyes: 1.4, jaw: 8, face: 0.6 }, 'io'],
  // (his fists are in the floor: he needs a moment to have them out again)
  [41, { h: 26, lean: 4, bend: 4, nod: -7, pine: 6, sz: 0.6, glow: 0.45, eyes: 1, jaw: 3, face: 0.3 }, 'io'], [45, { h: 29, lean: 1, x: 0, lu: 27, ru: 27, ll: 24, rl: -25, bend: 4, nod: -8, sz: 1, ra: 0.2, wd: 0.6, sq: 0.6, al: 32, bl: -32, fi: 0.5, face: 0 }, 'io'], [50, { h: 34, lean: -4, x: 4, fi: 0, wd: 0, dn: 0, ra: 0, sq: 0, lf: 44, lu: 25, rf: 36, ru: 20, ll: 26, rl: -28, bend: 0, nod: 4, af: -11, al: 24, bf: -15, bl: -23, neck: 0, sz: -1.6, pine: -12, pines: 0 }, 'io'], [55, { h: 31, lean: 4, x: 1, lf: 33, lu: 15, rf: 22, ru: 15, ll: 32, rl: -35, sz: 1.6, pine: 6 }, 'in'], [60, { ...R0 }],
]);
// (what the floor does where they land is the mark's: `quake`)
const attack = (f: number): Shape => { const P = slam(f), t = f / 30; return golem(P, [...clods([6, 22, 66], t - 0.36, 0.55, 9, 61), ...clods([8, -22, 64], t - 0.4, 0.5, 9, 63), ...grit([6, 20, 74], t - 0.34, 9, 41, 22), ...grit([4, -20, 72], t - 0.4, 8, 43, 22), ...grit([12, 14, 60], t - 1.02, 8, 47, 18), ...grit([12, -14, 58], t - 1.06, 8, 53, 18), ...chips([P.lf + P.x, 12, 8], t - 1.52, 5, 67, 40, 60, 1.6)]); };

// --- THE BOULDER ---
/** THE BOULDER close over head and hump, a hand at each end of it, both arms bent under its weight. */
export const HOLDS: Pose = { ...REARED, x: -4, h: 33, lean: -18, nod: 12, fi: 0, gr: 1, glow: 1, jaw: 12, pine: -14, pines: 6, bo: 1, bx: 21, by: 0, bz: 114, br: -10 };
const PIT: V3 = [48, 0, 0];
const roll = keyed(R0, [
  [0, {}],
  // (both hands go up, and into the floor on either side of it, to the wrists)
  [2, { lf: 42, ll: 32, lu: 34, rf: 40, rl: -33, ru: 30, open: 0.8, lt: -20, h: 34, lean: -4, nod: 4, sz: -1, bx: 46, bz: -3, br: 0, twist: 0, roll: 0, look: 0, pines: 0 }, 'out'], [4, { gr: 1, wd: 0.5, sq: 0.7, open: 0.7, lt: 0, h: 26, lean: 11, bend: 8, nod: -12, x: 4, sz: 3, pine: 16, af: -13, al: 33, bf: -13, bl: -33 }, 'in'],
  // (he heaves, and it does not come)
  [7, { h: 32, lean: 2, bend: 2, x: -1, nod: 2, pine: -10, sz: -1.6, bz: -1 }, 'out'], [9, { h: 25, lean: 12, bend: 9, x: 4, pine: 12, sz: 2.4, bz: -3 }, 'in'], [11, { h: 31, lean: 2, x: -2, pine: -8, sz: -1.8, jaw: 14, bz: 0, face: 0.4 }, 'out'],
  // (now it comes: his back does it, then his legs)
  [12, { bo: 1, h: 34, lean: -4, bz: 2, x: -5, sq: 0.9, al: 37, bl: -37, nod: 2 }, 'lin'], [14, { h: 35, lean: -9, bend: -3, bz: 13, bx: 46, br: 4, x: -6, nod: 5, sz: -3, pine: -16, face: 0.7, glow: 0.7 }, 'lin'],
  // (to his breast; it bends him; and up over head and hump)
  [18, { h: 32, lean: -10, bend: -2, bx: 41, bz: 70, br: 0, ra: 0.5, wd: 1, sq: 1, al: 37, bl: -37, nod: 5, neck: 3, x: -6, jaw: 10, sz: 2, pine: 6 }, 'io'],
  [21, { h: 30, lean: -12, bend: -3, bx: 32, bz: 95, br: -6, ra: 0.85, al: 37, bl: -37, x: -5, nod: 7, neck: 5, sz: 1.5, pine: -4, pines: 4 }, 'io'],
  // (AND THERE IT STAYS, both arms bent under it: he goes no higher)
  [24, { ...HOLDS, h: 34 }, 'out'], [28, { h: 30.5, bz: 109, br: -14, roll: 2, sz: 1.4, pine: -6, jaw: 15, eyes: 1.8 }, 'io'], [33, { h: 32.5, bz: 112, bx: 19, br: -7, roll: -2.5, sz: -0.6, pine: -16 }, 'io'], [38, { h: 30.5, bz: 109, bx: 19, br: -13, roll: 2, sz: 1, pine: -8, jaw: 18 }, 'io'],
  // (once more back, down in his hind legs; and bowled along the floor, his chin nearly on it)
  [44, { h: 29, lean: -23, bend: -6, x: -8, bx: 12, bz: 107, roll: 0, br: -20, glow: 1.4, eyes: 2.1, pine: -14, nod: 15, jaw: 24 }, 'io'],
  [46, { h: 28.5, lean: -28, bend: -8, x: -9, bx: 4, bz: 105, br: -25, pine: -18 }, 'lin'], [47, { h: 34, lean: -3, bend: 2, x: 5, bx: 41, bz: 57, br: 40, nod: 0, pine: -34, sz: -4, wd: 0.7, sq: 0.8 }, 'lin'],
  [48, { bo: 0, gr: 0, h: 25, lean: 18, bend: 13, x: 17, lf: 52, ll: 27, lu: 34, rf: 50, rl: -28, ru: 33, lh: 0.4, rh: 0.4, open: 0.8, ra: 0.3, wd: 0.4, sq: 0.6, al: 34, bl: -34, nod: -20, neck: 3, pine: -26, pines: 0, jaw: 24, br: 0 }, 'lin'], [50, { h: 20, lean: 16, bend: 12, x: 17, lf: 55, ll: 30, lu: 15, rf: 51, rl: -33, ru: 14, lh: 0, rh: 0, open: 0, ra: 0.2, neck: 7, nod: -30, pine: 24, sz: 5 }, 'out'],
  [53, { h: 19.5, pine: -12, sz: -1.4, glow: 0.7, eyes: 1.4, face: 0.5 }, 'io'], [60, { h: 20.5, lean: 14, nod: -24, pine: 4, sz: 0.4, glow: 0.45, eyes: 1, jaw: 4, face: 0 }, 'io'], [67, { h: 27, lean: 9, bend: 6, x: 12, lf: 47, rf: 38, nod: -10, sz: 1, wd: 0, sq: 0, ra: 0, neck: 3, al: 27, bl: -27 }, 'io'], [73, { h: 34, lean: -3, bend: 0, x: 4, lf: 44, lu: 24, ll: 28, rf: 26, ru: 15, rl: -34, nod: 4, af: -14, al: 21, bf: -18, bl: -20, neck: 0, pine: -12, sz: -1.4 }, 'io'], [77, { h: 31, lean: 4, x: 1, lf: 33, lu: 15, ll: 33, sz: 1.4, pine: 6 }, 'in'], [81, { ...R0 }],
]);
const thrown = (f: number): Shape => {
  const P = roll(f), t = f / 30, L: Loose[] = [];
  // (the floor over it breaks up while he heaves; where it was a hole is left, till the throw is over)
  if (f >= 4 && f < 62) { const k = f < 12 ? 6 + 9 * Math.abs(Math.sin(f * 0.9)) : f < 16 ? 30 : 22, gone = clamp((f - 52) / 10); for (let i = 0; i < 9; i++) if (i !== 2 && i !== 6) L.push(slab((i / 9) * TAU + 0.5 * hash(i, 81), 16 + 8 * hash(i, 82), k * (0.4 + 1.1 * hash(i, 83)) * (1 - gone), 20 + i, -3.4 * gone)); L.forEach((e) => { e.go = { ...e.go, o: add(e.go.o, PIT) }; }); if (f >= 14 && gone < 0.8) L.push(...torn(20 * (1 - gone), 84).map((e) => ({ ...e, go: { ...STILL, o: PIT } })), ...Array.from({ length: 5 }, (_, i) => { const e = laid({ piece: scaled(CRUMB[(i * 2) % 9], 2 + 2 * hash(i, 85)), go: turned(WORLD, [0, 0, 0], 30 * i, 20, 67 * i) }); return { ...e, go: { ...e.go, o: add(e.go.o, add(PIT, [Math.cos(i * 1.9) * 7, Math.sin(i * 1.9) * 6, 0])) } }; })); }
  // (stones and grit run off it as it goes up; turf of his own falls while he stands under it)
  L.push(...clods([4, 18, 64], t - 0.85, 0.6, 9, 87), ...clods([4, -18, 62], t - 0.95, 0.5, 8, 89));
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
// (a block, not a ball: it goes over its corners, always on the floor with the lowest)
const rolling = (f: number): Shape => { const g0 = goes({ ...WORLD, o: [0, 0, 47] }, turned(WORLD, [0, 0, 0], f * 30, 0, 0)), low = Math.min(...STONE.flatMap((p) => p.faces.flatMap((q) => q.v.map((v) => took(g0, v)[2])))), g = { ...g0, o: add(g0.o, [0, 0, -low]) }; return bare(BLOCK.map((piece) => ({ piece, go: g })), SIZE, { rimless: false }); };
/** A piece turned, by `k`, onto the broad face that is nearest the floor: stone lies, it does not stand on a corner. */
const lying = (g: Go, faces: Face[], k: number): Go => {
  let best = 0, n: V3 = [0, 0, -1];
  for (const f of faces) { const q = norm(sub(took(g, f.n), g.o)), a = f.v.slice(2).reduce((w, v, i) => w + Math.hypot(...cross(sub(f.v[i + 1], f.v[0]), sub(v, f.v[0]))), 0) * Math.max(0, 0.25 - q[2]); if (a > best) { best = a; n = q; } }
  const ax = cross(n, [0, 0, -1]), sn = Math.hypot(...ax), w = Math.atan2(sn, -n[2]) * k, u = sn > 1e-6 ? mul(ax, 1 / sn) : ([1, 0, 0] as V3), rot = (v: V3): V3 => add(add(mul(v, Math.cos(w)), mul(cross(u, v), Math.sin(w))), mul(u, dot(u, v) * (1 - Math.cos(w))));
  return { ...g, x: rot(g.x), y: rot(g.y), z: rot(g.z) };
};
/** What goes back into the floor sinks as it stands. */
const sinks = (L: Loose[], gone: number, d = 26): Loose[] => (gone <= 0 ? L : L.map((e) => ({ ...e, go: { ...e.go, o: add(e.go.o, [0, 0, -d * gone]) } })));
const ring = (N: readonly (readonly [number, number, number])[], up: number, size = 1): Loose[] => N.flatMap(([a, r, tilt], i) => prised(a, r, tilt, i + Math.round(size * 10), up, size));
/** Bits of `n` thrown out low over the floor: they come down on a corner, skid a little, stay. */
const skids = (n: number, t: number, seed: number, from: number, v: number, size: number): Loose[] => Array.from({ length: n }, (_, i): Loose => { const a = (i / n) * TAU + 0.8 * hash(i, seed), w = 25 + 60 * hash(i, seed, 1), land = w / 230, u = Math.min(t, land), q = u + 0.09 * (1 - Math.exp(-Math.max(0, t - land) * 12)), s = v * (0.45 + 0.8 * hash(i, seed, 2)), k = size * (0.6 + 0.9 * hash(i, seed, 3) ** 2); return laid({ piece: scaled(CRUMB[(i * 4 + seed) % 9], k), go: turned(WORLD, [Math.cos(a) * (from + s * q), Math.sin(a) * (from + s * q), 0], u * 900 * (hash(i, seed, 4) - 0.4), u * 300, i * 53) }, w * u - 230 * u * u); });
/** WHERE HIS FISTS HAVE COME DOWN: the paving is prised up round them in great slabs that lie on their own rubble; torn stone between; all of it sinks back. */
const quake = (f: number): Shape => {
  const t = f / 30, gone = smooth((t - 1.12) / 0.45), up = f === 0 ? 0.7 : f === 1 ? 1.15 : f === 2 ? 1.1 : 1, L = sinks([...ring([[0.35, 25, 34], [1.5, 24, 21], [2.55, 26, 29], [3.75, 24, 24], [4.75, 26, 36], [5.65, 22, 15]], up), ...skids(11, t, 171, 26, 190, 2.6)], gone);
  return bare([...torn(17 * (1 - gone), 3), ...settled(34, 9, 177, Math.min(1, t * 6) * (1 - gone)), ...shades(L), ...L, ...dust([0, 0, 0], 50, (t + 0.03) / 0.5, 13, 173)], SIZE, { sunk: true });
};
/** THE BOULDER BURST: it breaks on the floor in its own beds; the great pieces fall over where they are, the small ones skid on; three slabs of the paving stand up round it. */
const smash = (f: number): Shape => {
  const t = f / 30, gone = smooth((t - 1.2) / 0.4), base = goes({ ...WORLD, o: [0, 0, 47] }, turned(WORLD, [0, 0, BOULDER * 0.9], 60, 0, 0));
  const bits = STONE.map((p0, i): Loose => {
    const piece: Piece = { ...p0, bone: 'loose', faces: p0.faces.map((q) => (hash(i, Math.round(q.n[0] * 9), Math.round(q.n[1] * 9)) > 0.45 ? { ...q, tag: BROKE } : q)) }, v = piece.faces.flatMap((q) => q.v), c = mul(v.reduce((a, b) => add(a, b)), 1 / v.length), c0 = took(base, c), big = Math.min(1, Math.hypot(...[0, 1, 2].map((a) => Math.max(...v.map((p) => p[a])) - Math.min(...v.map((p) => p[a])))) / 34);
    const a = (i / STONE.length) * TAU * 2.6 + 0.9 * hash(i, 181), s = (150 - 105 * big) * (0.7 + 0.6 * hash(i, 182)), w = 10 + 45 * hash(i, 183) * (1.2 - big), land = (w + Math.sqrt(w * w + 1000 * c0[2])) / 500, u = Math.min(t, land), q = u + 0.1 * (1 - big * 0.8) * (1 - Math.exp(-Math.max(0, t - land) * 12)), turn = Math.min(1, t / land), F = lying(turned(base, c, 80 * (hash(i, 185) - 0.3) * turn, 70 * (hash(i, 186) - 0.5) * turn, 50 * turn), piece.faces, turn * turn), o: V3 = [c0[0] * (1 + 0.5 * turn) + Math.cos(a) * s * q, c0[1] * (1 + 0.5 * turn) + Math.sin(a) * s * q, 0];
    const e: Loose = { piece, go: { ...F, o: sub(o, add(add(mul(F.x, c[0]), F.y, c[1]), F.z, c[2])) } }, low = Math.min(...posed(e).map((p) => p[2])), was = Math.min(...v.map((p) => took(base, p)[2]));
    return laid(e, Math.max(0, was) + w * u - 250 * u * u - (t >= land ? 1e9 : 0) + 0 * low);
  });
  const L = sinks([...ring([[0.75, 23, 33], [2.7, 24, 27], [4.6, 22, 38]], f === 0 ? 0.6 : f === 1 ? 1.12 : 1, 0.85), ...bits, ...skids(12, t, 187, 14, 210, 2.7)], gone, 30);
  return bare([...torn(13 * (1 - gone), 7), ...settled(30, 8, 197, Math.min(1, t * 6) * (1 - gone)), ...shades(L), ...L, ...dust([0, 0, 2], 46, (t + 0.03) / 0.5, 13, 191, 0.42)], SIZE, { sunk: true });
};
export { mix3, norm };

/** (what his blows are measured by: tools/golem_right_force.ts) */
export const POSES = { idle, slam, roll };
export { TILE };
export const GOLEM: Record<string, Clip> = {
  idle: { frames: 16, fps: 8, draw: (f) => golem(idle(f)), hold: steps([0, 4]) }, walk: { frames: 12, fps: 8, draw: walk },
  attack: { frames: 61, fps: 30, draw: attack, hold: steps([0, 2], [12, 4], [24, 3], [27, 1], [32, 3], [41, 4], [57, 3]) },
  die: { frames: 27, fps: 20, draw: die, hold: (f) => (f >= 25 ? 26 : steps([0, 2])(f)) }, reel: { frames: 10, fps: 30, draw: struck, hold: steps([0, 2], [2, 3]) },
  setOff: { frames: 19, fps: 30, draw: (f) => golem(setOffAt(f)), hold: steps([0, 4]) }, halt: { frames: 19, fps: 30, draw: (f) => golem(haltAt(f)), hold: steps([0, 4]) },
  throw: { frames: 82, fps: 30, draw: thrown, hold: steps([0, 2], [12, 2], [18, 3], [24, 5], [44, 1], [51, 3], [54, 6], [66, 5]) },
  rolling: { frames: 12, fps: 26.197812521451517, draw: rolling, hold: steps([0, 2]) },
  doze: { frames: 1, fps: 1, draw: () => golem(HEAP) }, wake: { frames: 13, fps: 30, draw: wake, hold: steps([0, 3]) },
  fly: { frames: 24, fps: 20, draw: fly, hold: (f) => (f >= 21 ? 23 : steps([0, 1], [3, 2], [9, 3])(f)) },
};
export const M_GOLEM: Record<string, Clip> = { smash: { frames: 48, fps: 30, one: true, draw: smash, hold: steps([0, 1], [3, 3], [15, 21], [36, 4]) }, quake: { frames: 48, fps: 30, one: true, draw: quake, hold: steps([0, 1], [3, 3], [15, 18], [33, 4]) } };
export const STILLS: Record<string, () => Shape> = { stand: () => golem(upright(STANDS)), step: () => golem(walkAt(2 / 12)), step2: () => golem(walkAt(8 / 12)), rear: () => golem(REARED), holds: () => golem(HOLDS), heap };
export type { Go };
