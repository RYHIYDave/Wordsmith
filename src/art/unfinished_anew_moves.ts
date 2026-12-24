// THE UNFINISHED ANEW, HIS MOVES (his body: unfinished_anew.ts; drawn and passed first: docs/audit/2026-12-24/unfinished). Each list is his key poses
// in time, told in his own frame (x to his left, z the way he faces, dots of his own measure), and WHEN each of its pictures is shown: slow
// where he gathers, close together where he strikes (godot/scripts/act1/unfinished_fight.gd goes by the same times: `when`).
//   HIS FOUR BODIES: r raw; p with the cliff gone from his back, his chest and his face (raw still: the rock arm, the legs); h half done, both
//   arms free; d finished. A list's name ends in his body's letter.
import { Mat, TALL, add, app, hash, him, mix, mul, norm, rotX, rotY, rotZ, mm, stand } from './unfinished_anew';
import type { Bones, Grip, Hand, Pose, Solid, State, V } from './unfinished_anew';

export type Body = 'r' | 'p' | 'h' | 'd';
type Part = Partial<Omit<Pose, 'R' | 'L' | 'fr' | 'fl'>> & { R?: Hand; L?: Hand; fr?: Pose['fr']; fl?: Pose['fl']; /** what he holds: a block, a flat slab */ block?: number; slab?: number };
type Key = [number, Part, ('in' | 'out' | 'io' | 'lin')?];
type Full = Pose & { block: number; slab: number };
export interface Move { when: number[]; long: number; at: (t: number, b: Body) => Full; sides?: 1 }

const E = { in: (k: number): number => k * k * k, out: (k: number): number => 1 - (1 - k) ** 3, io: (k: number): number => k * k * (3 - 2 * k), lin: (k: number): number => k };
const STATE: Record<Body, State> = { r: 'raw', p: 'raw', h: 'half', d: 'done' };
/** What of the rock is gone from a body. */
export const GONE: Record<Body, string[]> = { r: [], p: ['hump', 'chest', 'face'], h: [], d: [] };
const O: V = [0, 0, 0];
const base = (b: Body): Full => { const s = stand(STATE[b], O, 0); if (b === 'p') Object.assign(s, { hip: 93, lean: 0.42, nod: 0.16 }); return { ...s, gone: GONE[b], block: 0, slab: 0, hipX: s.hipX ?? 0, hipZ: s.hipZ ?? 0, twist: s.twist ?? 0, side: s.side ?? 0, nod: s.nod ?? 0.1, look: s.look ?? 0, tip: 0 }; };
const NUM = ['hip', 'hipX', 'hipZ', 'lean', 'twist', 'side', 'nod', 'look', 'tip', 'block', 'slab'] as const;
const grip = (g: Grip, f?: V, b?: V, pole?: V) => ({ g, f, b, pole });
export const hand = (p: V, g: Grip = 'fist', f?: V, b?: V, pole?: V): Hand => ({ p, ...grip(g, f, b, pole) });
const DOWN: V = [0, -1, 0.15];
function lerpH(a: Hand, b: Hand, k: number, q: 1 | -1): Hand {
  const v = (x: V | undefined, y: V | undefined, d: V): V => norm(mix(norm(x ?? d), norm(y ?? d), k));
  return { p: mix(a.p, b.p, k), g: (k < 0.5 ? a : b).g, f: v(a.f, b.f, DOWN), b: v(a.b, b.b, [q, 0, 0.2]), pole: v(a.pole, b.pole, [q * 0.7, -0.3, -0.8]) };
}
/** Between two feet: planted, or carried over and set down. */
function lerpF(a: Pose['fr'], b: Pose['fr'], k: number, q: 1 | -1): Pose['fr'] {
  const far = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]), up = far > 5 ? Math.sin(Math.PI * k) * Math.min(16, far * 0.22) : 0;
  return { p: add(mix(a.p, b.p, k), [0, up, 0]), yaw: (a.yaw ?? q * 0.25) * (1 - k) + (b.yaw ?? q * 0.25) * k, pitch: (a.pitch ?? 0) * (1 - k) + (b.pitch ?? 0) * k, pole: norm(mix(norm(a.pole ?? [q * 0.35, 0.1, 1]), norm(b.pole ?? [q * 0.35, 0.1, 1]), k)) };
}
function tween(from: Full, keys: Key[], t: number): Full {
  let cur = from, t0 = 0;
  for (const [t1, p, e] of keys) {
    const next: Full = { ...cur, ...p } as Full;
    if (t < t1) {
      const k = E[e ?? 'io'](Math.max(0, Math.min(1, (t - t0) / Math.max(1e-6, t1 - t0)))), o: Full = { ...next };
      for (const n of NUM) o[n] = (cur[n] ?? 0) * (1 - k) + (next[n] ?? 0) * k;
      o.hipTwist = (cur.hipTwist ?? (cur.twist ?? 0) * 0.3) * (1 - k) + (next.hipTwist ?? (next.twist ?? 0) * 0.3) * k;
      // (in the hand from the moment the grip closes to the moment it lets go)
      o.block = cur.block; o.slab = cur.slab;
      o.pos = mix(cur.pos, next.pos, k); o.yaw = cur.yaw + (next.yaw - cur.yaw) * k;
      o.R = lerpH(cur.R, next.R, k, -1); o.L = lerpH(cur.L, next.L, k, 1); o.fr = lerpF(cur.fr, next.fr, k, -1); o.fl = lerpF(cur.fl, next.fl, k, 1);
      o.gone = cur.gone; o.state = cur.state; o.eyes = cur.eyes; o.mat = cur.mat;
      return o;
    }
    cur = next; t0 = t1;
  }
  return cur;
}
const move = (when: number[], long: number, keys: (b: Body) => Key[], start?: (b: Body) => Full): Move => ({ when, long, at: (t, b) => { const f = (start ?? base)(b); return tween(f, [...keys(b), [long, base(b)]], t); } });
const span = (a: number, b: number, n: number): number[] => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / n);
const P = (b: Body, r: Part, h: Part = {}, d: Part = {}): Part => (b === 'r' || b === 'p' ? r : b === 'h' ? { ...r, ...h } : { ...r, ...h, ...d });

export const MOVES: Record<string, Move> = {};

// --- he stands, he walks (a calm walk: the hips and the legs; the arms hang and swing a little, late) ---
export const IDLE = { n: 8, long: 2.6 };
MOVES.idle = { when: span(0, IDLE.long, IDLE.n), long: IDLE.long, at: (t, b) => { const q = base(b), u = Math.sin((t / IDLE.long) * 2 * Math.PI), d = Math.sin((t / IDLE.long) * 2 * Math.PI - 0.8); return { ...q, hip: q.hip + 1.2 * u, lean: q.lean - 0.022 * u, nod: q.nod! + 0.02 * d, R: { ...q.R, p: add(q.R.p, [0, 2.2 * d, 0]) }, L: { ...q.L, p: add(q.L.p, [0, 2 * d, 0]) } }; } };
/** How long a walk's round is, how far a foot goes over the floor while it stands (half of it before him): so its pace, dots of his measure a second. */
export const WALK: Record<Body, { long: number; s: number }> = { r: { long: 1.7, s: 30 }, p: { long: 1.6, s: 31 }, h: { long: 1.44, s: 33 }, d: { long: 1.26, s: 36 } };
const STANCE = 0.6;
export const PACE = Object.fromEntries((['r', 'p', 'h', 'd'] as Body[]).map((b) => [b, ((2 * WALK[b].s) / (STANCE * WALK[b].long)) * (TALL / 45.255)])) as Record<Body, number>;
const footAt = (u: number, s: number, x: number, up: number): Pose['fr'] => { const k = ((u % 1) + 1) % 1; if (k < STANCE) return { p: [x, 0, s - (2 * s * k) / STANCE], pitch: k > STANCE - 0.12 ? (0.35 * (k - STANCE + 0.12)) / 0.12 : 0 }; const v = (k - STANCE) / (1 - STANCE); return { p: [x, up * Math.sin(Math.PI * v) ** 0.8, -s + 2 * s * E.io(v)], pitch: 0.35 * (1 - v) * (1 - v) - 0.25 * Math.sin(Math.PI * v) * v }; };
const walker = (b: Body, u: number, s: number, up: number): Full => {
  const q = base(b), a = Math.sin(2 * Math.PI * u), late = Math.sin(2 * Math.PI * u - 0.6), big = b === 'r' || b === 'p';
  return { ...q, hip: q.hip - (big ? 3 : 4) + 2.6 * Math.cos(4 * Math.PI * (u - 0.05)), hipX: 5 * Math.cos(2 * Math.PI * (u - 0.3)) * (big ? -1.3 : -0.7), lean: q.lean + (big ? 0.06 : 0.05), twist: (q.twist ?? 0) - 0.13 * a, side: q.side! + 0.035 * Math.cos(2 * Math.PI * (u - 0.3)),
    fr: footAt(u, s, big ? -24 : -17, big ? 11 : 13), fl: footAt(u + 0.5, s, big ? 26 : 17, big ? 11 : 13), R: { ...q.R, p: add(q.R.p, [0, 2 * Math.abs(late), -13 * late]) }, L: { ...q.L, p: add(q.L.p, [0, 2 * Math.abs(late), (big ? 9 : 13) * late]) } };
};
MOVES.walk = { when: span(0, 1, 12), long: 1, at: (t, b) => walker(b, t, WALK[b].s, 1) };

// --- THE BACKHAND: the great fist down and back over his right side, flat round before him, its knuckles in the floor; it pulls him round ---
/** The arc its knuckles plough: how far from him, from where to where round him (from the way he faces, to his left), when. */
export const BACK = { r: 132, from: -1.05, to: 1.5, t0: 0.72, t1: 0.94 };
const sweep = (a: number, y = 33): V => [Math.sin(a) * 112, y, Math.cos(a) * 112];
MOVES.back = move([0, 0.1, 0.2, 0.3, 0.42, 0.56, 0.68, 0.725, 0.765, 0.805, 0.845, 0.885, 0.93, 1.0, 1.1, 1.22, 1.36], 1.45, (b) => [
  [0.4, P(b, { hip: 82, hipX: -10, hipZ: 0, lean: 0.5, twist: -0.85, side: 0, nod: -0.04, look: 0.05, L: hand([-52, 50, 48], 'fist', [-0.5, -0.8, -0.2], [0, 0, 1]), R: hand([-84, 88, -44], 'open', [-0.6, -0.3, -0.6], [-1, 0, 0]), fr: { p: [-46, 0, 8], yaw: -0.5 }, fl: { p: [38, 0, 12], yaw: 0.05 } }, { hip: 88, lean: 0.42 })],
  [0.66, { hip: 76, hipX: -13, twist: -1.05, lean: 0.58, L: hand([-62, 40, 34], 'fist', [-0.6, -0.8, -0.2], [0, 0, 1]) }],
  [0.735, { hip: 70, twist: -0.6, lean: 0.74, side: 0.05, L: hand(sweep(-0.8, 27), 'fist', [-0.3, -0.7, 0.6], [0.7, 0, 0.5]) }, 'in'],
  [0.79, { hipX: 0, twist: -0.1, lean: 0.8, side: 0.12, L: hand(sweep(-0.1, 27), 'fist', [0, -0.7, 0.7], [1, 0.1, 0]), R: hand([-90, 96, -62], 'open', [-0.8, 0.1, -0.6], [-1, 0, 0]) }, 'lin'],
  [0.85, { hipX: 8, twist: 0.5, lean: 0.74, L: hand(sweep(0.65, 29), 'fist', [0.4, -0.7, 0.6], [0.8, 0.1, -0.5]) }, 'lin'],
  [0.93, { hipX: 14, hip: 76, twist: 1.05, lean: 0.54, side: 0.14, L: hand([126, 52, 16], 'fist', [0.8, -0.5, 0.1], [0.3, 0.2, -1]), R: hand([-64, 74, 40], 'fist', [0, -1, 0.3], [-1, 0, 0.2]), fr: { p: [-40, 0, 30], pitch: 0.3 } }, 'out'],
  [1.12, { twist: 1.12, L: hand([118, 74, -8], 'fist', [0.8, -0.5, -0.1], [0.3, 0.2, -1]) }],
]);

// --- THE BLOCK: fingers in, up with it, right back, and away ---
const COCK: Part = { hip: 90, hipX: 0, hipZ: -14, lean: -0.2, twist: -0.86, side: -0.16, nod: 0.02, look: -0.02, R: hand([-96, 186, -56], 'hold', [-0.4, 0.75, -0.3], [0.3, -0.2, -1], [-0.8, -0.6, -0.2]), L: hand([62, 138, 90], 'fist', [0.1, -0.1, 1], [0, 1, 0]), fr: { p: [-36, 0, -40] }, fl: { p: [30, 0, 52], pitch: -0.3 }, block: 1 };
export const HURL = { rip: 0.55, up: 0.72, off: 1.44, from: [-20, 196, 96] as V, pit: [-30, 0, 118] as V };
MOVES.hurl = move([0, 0.12, 0.24, 0.36, 0.5, 0.58, 0.66, 0.76, 0.88, 1.0, 1.12, 1.26, 1.34, 1.38, 1.42, 1.46, 1.52, 1.6, 1.72, 1.88], 2.05, (b) => [
  [0.36, P(b, { hip: 68, hipZ: 6, lean: 0.86, twist: 0.3, nod: 0, look: 0, R: hand([-26, 40, 98], 'dig', [0.1, -1, 0.2], [-0.4, 0, 1]), L: hand([64, 44, 60], 'fist', [0, -1, 0.2]), fr: { p: [-40, 0, 24] }, fl: { p: [40, 0, -22], pitch: 0.2 } }, { hip: 74, L: hand([58, 70, 40]) })],
  [0.54, { hip: 64, lean: 0.92, block: 1 }],
  [0.74, { hip: 78, lean: 0.46, twist: 0, hipZ: -4, R: hand([-48, 104, 76], 'hold', [0.1, -0.6, 0.8], [-0.4, 0.8, 0.5]) }, 'in'],
  [1.02, { ...COCK, L: hand([66, 120, 66], 'fist', [0.1, -0.1, 1], [0, 1, 0]) }],
  [1.32, { ...COCK, hipZ: -18, lean: -0.28, twist: -0.94 }],
  [1.44, { hip: 86, hipZ: 16, lean: 0.3, twist: 0.1, side: 0, R: hand([-26, 184, 82], 'open', [0.1, 0.5, 1], [0, 0.9, -0.4], [-0.8, 0.2, -0.4]), L: hand([52, 104, 20], 'fist', [0.1, -0.4, 0.6], [1, 0, 0]), fl: { p: [30, 0, 56] }, fr: { p: [-34, 0, -40], pitch: 0.5 }, block: 0 }, 'in'],
  [1.58, { hip: 80, hipZ: 24, lean: 0.7, twist: 0.72, R: hand([22, 92, 112], 'open', [0.4, -0.5, 0.8], [-0.2, 0.9, 0.4]), L: hand([74, 100, -34], 'fist', [0.2, -0.6, -0.6]), fr: { p: [-34, 0, -40], pitch: 0.65 } }, 'out'],
  [1.74, { hip: 82, lean: 0.62, twist: 0.6 }],
]);

// --- BOTH HANDS: in front, over and back behind his head, over again and down ---
export const BOTH = { hit: 1.4, at: [6, 0, 132] as V };
MOVES.both = move([0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 1.0, 1.16, 1.26, 1.31, 1.35, 1.4, 1.48, 1.62, 1.82, 2.0, 2.16, 2.3], 2.45, (b) => [
  [0.34, P(b, { hip: 82, lean: 0.4, twist: 0, side: 0, nod: 0.05, look: 0, R: hand([-12, 100, 82], 'fist', [0.5, -0.3, 1], [-0.4, 1, 0]), L: hand([18, 98, 80], 'fist', [-0.5, -0.3, 1], [0.4, 1, 0]), fr: { p: [-38, 0, 18] }, fl: { p: [38, 0, -8] } })],
  [0.64, { hip: 92, lean: 0.0, nod: -0.05, R: hand([-14, 232, 40], 'fist', [0.3, 0.8, 0.2], [0, 0.4, -1], [-1, 0.4, 0]), L: hand([18, 230, 40], 'fist', [-0.3, 0.8, 0.2], [0, 0.4, -1], [1, 0.4, 0]) }],
  [0.98, { hip: 92, hipZ: 20, lean: -0.56, nod: -0.1, R: hand([-16, 214, -84], 'fist', [0.2, -0.1, -1], [0, 1, -0.2], [-1, 0.8, 0.5]), L: hand([22, 212, -84], 'fist', [-0.2, -0.1, -1], [0, 1, -0.2], [1, 0.8, 0.5]), fr: { p: [-38, 0, 36] }, fl: { p: [38, 0, -20], pitch: 0.3 } }],
  [1.24, { hipZ: 23, lean: -0.62 }],
  [1.325, { hip: 88, hipZ: 14, lean: -0.05, R: hand([-14, 240, 30], 'fist', [0.2, 0.8, 0.5], [0, 0.4, -1], [-1, 0.4, 0]), L: hand([20, 238, 30], 'fist', [-0.2, 0.8, 0.5], [0, 0.4, -1], [1, 0.4, 0]) }, 'in'],
  [1.4, { hip: 62, hipZ: 26, lean: 0.98, nod: 0, R: hand([-12, 26, 122], 'fist', [0.2, -1, 0.3], [-0.5, 0, 1]), L: hand([24, 30, 118], 'fist', [-0.2, -1, 0.3], [0.5, 0, 1]), fl: { p: [42, 0, -30], pitch: 0.4 } }, 'lin'],
  [1.9, { hip: 65, lean: 0.94 }],
]);

// --- THE SHOVE: his shoulder to the stone; a run of short hard steps; the cliff ---
const LOW: Part = { hip: 70, hipZ: 0, lean: 0.96, twist: 0.42, side: 0.1, nod: -0.02, look: 0.12, R: hand([-26, 74, 112], 'open', [0, 0.3, 1], [-0.6, 0.6, -0.2]), L: hand([40, 50, 88], 'fist', [0, -0.2, 1], [1, 0, 0]) };
/** Where the middle of the block is that he pushes, before him and to his left. */
export const SHOVE = { set: 0.62, long: 0.6, ahead: [18, 0, 146] as V, pace: 5.0 };
MOVES.shoveSet = { when: span(0, 0.62, 7), long: 0.62, at: (t, b) => tween(base(b), [[0.44, { ...LOW, fr: { p: [-22, 0, 26] }, fl: { p: [26, 0, -78], pitch: 0.7 } }], [0.62, { hipZ: -10, hip: 64 }]], t) };
MOVES.shove = { when: span(0, 1, 8), long: 1, at: (t, b) => { const q = { ...base(b), ...LOW } as Full, s = 40, f = (u: number, x: number): Pose['fr'] => { const g = footAt(u, s, x, 16); return { ...g, p: [g.p[0], g.p[1], g.p[2] - 26], pitch: (g.pitch ?? 0) + 0.3 * (g.p[2] < 0 ? 1 : 0) }; }; return { ...q, hip: 70 + 2.6 * Math.cos(4 * Math.PI * t), twist: 0.42 + 0.06 * Math.sin(2 * Math.PI * t), fr: f(t, -20), fl: f(t + 0.5, 24) }; } };
/** Into the cliff: thrown back off it, down on his knees, dazed; up again. */
export const CRASH = { sit: 0.5, up: 2.3, long: 2.8 };
const SIT: Part = { hip: 46, hipX: 0, hipZ: -14, lean: 0.36, twist: 0.2, side: 0.2, nod: 0.34, look: 0.1, R: hand([-60, 30, 26], 'open', [-0.4, -1, 0.3], [-1, 0.4, 0]), L: hand([88, 52, 28], 'fist', [0.2, -1, 0.1]), fr: { p: [-34, 0, 44], pitch: -0.25, pole: [-0.5, 1, 0.6] }, fl: { p: [42, 0, 32], pitch: -0.25, pole: [0.5, 1, 0.6] } };
MOVES.crash = { when: [0, 0.05, 0.12, 0.2, 0.3, 0.42, 0.56, 0.8, 1.05, 1.3, 1.55, 1.8, 2.05, 2.3, 2.42, 2.54, 2.68], long: 2.8, at: (t, b) => { const from = { ...base(b), ...LOW, fr: { p: [-22, 0, 26] as V }, fl: { p: [26, 0, -78] as V, pitch: 0.7 } } as Full; const q = tween(from, [[0.06, { hip: 66, hipZ: 14, lean: 1.02, nod: 0.3, twist: 0.6 }, 'out'], [0.26, { hip: 84, hipZ: -26, lean: -0.34, twist: -0.1, side: -0.12, nod: -0.3, R: hand([-104, 140, 10], 'open', [-0.8, 0.4, 0.2], [-0.3, 0, -1]), L: hand([112, 120, 10], 'fist', [0.8, 0.3, 0.2]), fr: { p: [-30, 0, 30] }, fl: { p: [36, 0, -30] } }, 'out'], [0.5, SIT, 'in'], [2.3, { hip: 47 }], [2.8, base(b)]], t); if (t > 0.5 && t < 2.3) { const w = Math.sin((t - 0.5) * 5.2) * Math.min(1, (2.3 - t) * 2); q.look = 0.1 + 0.3 * w; q.tip = 0.14 * Math.cos((t - 0.5) * 5.2); q.side = 0.2 + 0.05 * w; } return q; } };

// --- ROCK BREAKS OFF HIM: he rears, and it goes, piece after piece; then he stands as what he is now ---
const REAR: Part = { hip: 92, hipZ: 6, lean: -0.3, twist: 0, side: 0, nod: -0.36, look: 0, R: hand([-106, 136, 6], 'open', [-0.8, 0.4, 0.4], [-0.3, 0, -1]), L: hand([110, 132, 6], 'open', [0.8, 0.4, 0.4], [0.3, 0, -1]), fr: { p: [-40, 0, 12] }, fl: { p: [42, 0, -8] } };
const breaks = (to: Body, off: [number, string[]][], turn: number): Move => ({ when: [0, 0.1, 0.2, 0.32, 0.42, 0.5, 0.58, 0.66, 0.76, 0.88, 1.02, 1.18, 1.34, 1.46], long: 1.6, at: (t, b) => {
  const q = tween(base(b), [[0.18, { hip: 74, lean: (base(b).lean) + 0.3, nod: 0.3, twist: 0.1, R: hand([-34, 96, 66], 'fist', [0.5, -0.2, 0.8]), L: hand([44, 92, 62], 'fist', [-0.5, -0.2, 0.8]) }], [0.4, REAR, 'out'], [1.1, { nod: -0.42 }], [1.6, { ...base(to), state: base(b).state, gone: base(b).gone }]], t);
  // (from `turn` on he is drawn as the next body, what has not fallen yet still on him)
  q.gone = [...(q.gone ?? []), ...off.filter(([T]) => t >= T).flatMap(([, g]) => g)];
  if (t >= turn) { q.state = STATE[to]; q.gone = GONE[to]; }
  return q;
} });
/** Which rock goes when: seconds from its start (unfinished_fight.gd throws the pieces). */
export const FALLS: Record<string, [number, string[]][]> = { breakP: [[0.42, ['hump']], [0.54, ['chest']], [0.66, ['face']]], breakH: [[0.42, ['fist']], [0.52, ['arm']]], breakD: [[0.42, ['back']], [0.52, ['hips']], [0.64, ['legL']], [0.74, ['legR']]] };
MOVES.breakP = breaks('p', FALLS.breakP, 0.7);
MOVES.breakH = breaks('h', FALLS.breakH, 0.6);
MOVES.breakD = breaks('d', FALLS.breakD, 0.82);

// --- THE WEDGES: fingers in to the root; the slab heaved up; back it comes, on his hands ---
/** His fingers' line lies so far before him; the slab beyond it is so long and so wide (dots of his measure); its angle over time. */
export const WEDGE = { line: 104, long: 184, wide: 168, thick: 24, dig: 0.42, heave: 1.12, top: 1.36, drop: 1.86, down: 1.98, free: 2.7, tilt: 0.72, caught: 0.1 };
export const wedgeTilt = (t: number): number => (t < WEDGE.heave ? 0 : t < WEDGE.top ? WEDGE.tilt * E.out((t - WEDGE.heave) / (WEDGE.top - WEDGE.heave)) : t < WEDGE.drop ? WEDGE.tilt : t < WEDGE.down ? WEDGE.tilt + (WEDGE.caught - WEDGE.tilt) * E.in((t - WEDGE.drop) / (WEDGE.down - WEDGE.drop)) : t < WEDGE.free ? WEDGE.caught : t < WEDGE.free + 0.12 ? WEDGE.caught * (1 - (t - WEDGE.free) / 0.12) : 0);
/** Where the slab's near edge is with it tipped so far, before him and up. */
const edge = (a: number): [number, number] => { const far = WEDGE.line + WEDGE.long; return [far - Math.cos(a) * WEDGE.long, Math.sin(a) * WEDGE.long]; };
const under = (a: number, x: number, out = 15, dn = 26): V => { const [z, y] = edge(a); return [x, Math.max(8, y - dn), z - out]; };
MOVES.wedge = { when: [0, 0.14, 0.28, 0.4, 0.5, 0.75, 1.0, 1.12, 1.17, 1.22, 1.28, 1.36, 1.6, 1.86, 1.9, 1.94, 1.98, 2.08, 2.2, 2.35, 2.5, 2.7, 2.82, 2.96, 3.1], long: 3.2, at: (t, b) => {
  const dig: Part = { hip: 58, hipZ: 4, lean: 0.9, twist: 0.04, nod: -0.04, look: 0, R: hand([-42, 20, 92], 'dig', [0, -1, 0.35], [0, 0.4, 1]), L: hand([42, 20, 92], 'dig', [0, -1, 0.35], [0, 0.4, 1]), fr: { p: [-32, 0, 42], pole: [-0.5, 0.6, 1] }, fl: { p: [34, 0, -38], pitch: 0.6 } };
  const q = tween(base(b), [[0.4, dig, 'in'], [1.1, { hip: 54, hipZ: 0, lean: 0.94 }], [1.36, { hip: 86, hipZ: -8, lean: 0.24, nod: -0.02 }, 'out'], [1.86, { hip: 84, lean: 0.28 }], [1.98, { hip: 60, hipZ: -4, lean: 0.88, nod: -0.06 }, 'in'], [2.7, { hip: 62 }], [2.84, { hip: 78, hipZ: -10, lean: 0.4 }], [3.2, base(b)]], t);
  if (t > 1.1 && t < 2.72) { const a = wedgeTilt(t), pull = t > 2.05 ? 3 * Math.sin(t * 19) : 0; for (const [n, x] of [['R', -42], ['L', 42]] as const) q[n] = { ...hand(under(a, x, 15 + (t > 2.05 ? 4 + pull * (x > 0 ? 1 : -1) : 0), a > 0.2 ? 30 : 10), 'open', [0, a > 0.2 ? -0.25 : -0.12, 1], [0, a > 0.2 ? -1 : 1, 0.2], [x > 0 ? 0.6 : -0.6, a > 0.4 ? -0.8 : 0.3, -0.4]) }; }
  return q;
} };

// --- THE STOMP ---
export const STOMP = { hit: 0.92, at: [-28, 0, 68] as V };
MOVES.stomp = move([0, 0.12, 0.24, 0.38, 0.52, 0.68, 0.8, 0.84, 0.88, 0.92, 1.0, 1.12, 1.28, 1.46, 1.62], 1.75, () => [
  [0.5, { hip: 102, hipX: 16, hipZ: -8, lean: -0.24, twist: 0.3, side: 0.18, nod: 0.14, look: 0, R: hand([-92, 142, -30], 'open', [-0.8, 0.2, -0.3], [-0.2, 0, -1]), L: hand([98, 118, 26], 'open', [0.8, -0.2, 0.3], [0.2, 0, -1]), fr: { p: [-34, 74, 62], pitch: -0.5, pole: [-0.4, 1, 0.6] }, fl: { p: [24, 0, -8] } }],
  [0.8, { hip: 104, lean: -0.3, fr: { p: [-34, 84, 58], pitch: -0.55, pole: [-0.4, 1, 0.6] } }],
  [0.92, { hip: 72, hipX: 0, hipZ: 20, lean: 0.54, twist: -0.3, side: 0, nod: 0, R: hand([-76, 92, -34], 'fist', [-0.3, -0.8, -0.5]), L: hand([84, 84, 40], 'fist', [0.3, -0.8, 0.4]), fr: { p: [-28, 0, 68], pole: [-0.3, 0.4, 1] }, fl: { p: [34, 0, -36], pitch: 0.55 } }, 'in'],
  [1.2, { hip: 78 }],
]);

// --- SKIMMING: down for a flat piece, back with it low, round flat ---
export const SKIM = { grab: 0.36, off: 1.04, from: [58, 46, 104] as V };
MOVES.skim = move([0, 0.12, 0.24, 0.36, 0.46, 0.58, 0.7, 0.86, 0.94, 0.98, 1.01, 1.04, 1.1, 1.18, 1.32, 1.48], 1.65, () => [
  [0.36, { hip: 66, lean: 0.84, twist: -0.1, nod: 0, L: hand([48, 26, 84], 'hold', [0, -1, 0.3], [0, 0.4, 1]), R: hand([-60, 84, 20], 'fist'), fr: { p: [-28, 0, 34] }, fl: { p: [32, 0, -24], pitch: 0.2 }, slab: 1 }],
  [0.68, { hip: 76, hipX: 10, lean: 0.4, twist: 0.95, side: 0.3, nod: 0.02, look: 0.02, L: hand([112, 104, -40], 'hold', [0.9, -0.1, -0.5], [0, 1, 0], [0.6, 0.2, -1]), R: hand([-40, 124, 80], 'open', [-0.1, 0.1, 1], [0, 1, 0]), fl: { p: [44, 0, -40] }, fr: { p: [-28, 0, 54], pitch: -0.2 } }],
  [0.9, { hip: 72, hipX: 14, twist: 1.06 }],
  [1.04, { hip: 74, hipX: 0, hipZ: 14, lean: 0.62, twist: 0.0, side: 0.16, L: hand([52, 52, 96], 'open', [0.2, -0.1, 1], [0, 1, 0]), R: hand([-70, 104, -20], 'fist', [-0.3, -0.4, -0.7]), fr: { p: [-28, 0, 56] }, slab: 0 }, 'in'],
  [1.18, { hip: 80, hipZ: 18, lean: 0.55, twist: -0.8, side: -0.1, L: hand([-40, 92, 100], 'open', [-0.8, 0.1, 0.7], [0, 1, 0]), R: hand([-76, 108, -44], 'fist', [-0.3, -0.4, -0.7]), fl: { p: [38, 0, -42], pitch: 0.55 } }, 'out'],
]);

// --- THE STRAIGHT HAND: one measures, the other goes back; in, out; in, out; in to the elbow, and it sticks ---
export const HAND = { hits: [0.5, 1.12, 1.74], at: [2, 0, 166] as V, free: 2.95 };
const DRAW: Part = { hip: 98, hipX: 0, hipZ: -10, lean: -0.04, twist: 0.8, side: 0, nod: 0.04, look: 0, L: hand([66, 158, -56], 'chisel', [-0.3, -0.05, 1], [0.2, 1, 0], [0.9, 0, -0.7]), R: hand([-34, 146, 86], 'open', [0, 0.6, 1], [0, 0.9, -0.5]), fl: { p: [28, 0, -44], yaw: 0.7 }, fr: { p: [-22, 0, 42] } };
const THRUST: Part = { hip: 76, hipZ: 34, lean: 0.62, twist: -0.72, nod: 0, look: 0.05, L: hand([2, 40, 146], 'chisel', [-0.02, -0.8, 0.6], [0, 0.6, 0.8], [1, 0.5, 0]), R: hand([-66, 118, -52], 'chisel', [-0.3, -0.1, -1], [0, 1, 0]), fl: { p: [18, 0, 72], pole: [0.2, 0.3, 1] }, fr: { p: [-26, 0, -58], pitch: 0.7 } };
const RECOIL: Part = { ...DRAW, hip: 90, lean: 0.06, L: hand([64, 146, -30], 'chisel', [-0.3, -0.1, 1], [0.2, 1, 0], [0.9, 0, -0.7]) };
const STUCK: Part = { hip: 74, hipZ: 30, lean: 0.84, twist: -0.62, nod: 0, look: 0, L: hand([0, 14, 132], 'chisel', [0, -1, 0.1], [0, 0.1, 1], [1, 0.6, 0.2]), R: hand([-24, 84, 84], 'open', [0.3, -0.3, 1], [0, 1, 0.3], [-1, 0.6, 0]), fl: { p: [30, 0, -30], pitch: 0.4 }, fr: { p: [-26, 0, 62], pole: [-0.3, 0.5, 1] } };
MOVES.hand = { when: [0, 0.12, 0.24, 0.36, 0.42, 0.46, 0.5, 0.58, 0.7, 0.86, 1.02, 1.08, 1.12, 1.2, 1.34, 1.5, 1.64, 1.7, 1.74, 1.84, 2.0, 2.16, 2.32, 2.48, 2.64, 2.8, 2.95, 3.06, 3.2], long: 3.35, at: (t, b) => { const q = tween(base(b), [[0.34, DRAW], [0.42, { twist: 0.9 }], [0.5, THRUST, 'in'], [0.58, { hip: 75 }], [0.84, RECOIL], [1.04, DRAW], [1.12, THRUST, 'in'], [1.2, { hip: 75 }], [1.46, RECOIL], [1.66, { ...DRAW, hipZ: -16, lean: -0.12, twist: 0.95 }], [1.74, STUCK, 'in'], [2.95, { hip: 74 }], [3.06, { hip: 92, hipZ: -14, lean: -0.06, twist: 0.2, L: hand([40, 118, 60], 'chisel', [0, -0.5, 1], [0, 1, 0.3]) }, 'out'], [3.35, base(b)]], t); if (t > 1.85 && t < 2.95) { const w = Math.sin((t - 1.85) * 11.4); q.hipZ! -= 5 + 5 * w; q.hip += 3 * w; q.lean -= 0.08 + 0.06 * w; } return q; } };

// --- HE TAKES YOUR SHELTER: finger and thumb; up; he looks; down, exactly ---
export const TAKE = { grab: 0.42, up: 1.0, lock: 1.62, down: 1.84, at: [-32, 0, 146] as V };
const REACH: Part = { hip: 74, hipZ: 26, lean: 0.86, twist: 0.4, nod: 0.02, look: 0, R: hand([-30, 92, 142], 'hold', [0, -1, 0.1], [0, 0, 1], [-1, 0.5, 0]), L: hand([56, 104, -46], 'open', [0.4, -0.5, -0.8], [0.2, 1, 0]), fr: { p: [-20, 0, 56] }, fl: { p: [26, 0, -44], pitch: 0.5 } };
MOVES.take = move([0, 0.12, 0.24, 0.36, 0.46, 0.58, 0.7, 0.84, 1.0, 1.24, 1.5, 1.66, 1.73, 1.79, 1.84, 1.94, 2.08, 2.24, 2.38], 2.5, () => [
  [0.42, REACH],
  [0.5, { block: 1 }],
  [1.0, { hip: 100, hipZ: 8, lean: 0.14, twist: 0.32, nod: 0.2, R: hand([-28, 212, 98], 'hold', [0, -0.75, 0.5], [0, 0.6, 0.8], [-1, 0.3, 0]), L: hand([56, 92, 6], 'open', DOWN), fr: { p: [-20, 0, 40] }, fl: { p: [22, 0, -20] } }],
  [1.64, { hip: 101, lean: 0.12 }],
  [1.84, { ...REACH, block: 1 }, 'in'],
  [1.98, { block: 0 }],
]);

// --- HIS END: he turns, and stands in his own place, his fists before his breast; last his eyes go out ---
const NICHE: Part = { hip: 105, hipX: 0, hipZ: 0, lean: 0, twist: 0, side: 0, nod: 0.02, look: 0, R: hand([-14, 152, 34], 'fist', [1, 0.35, 0.15], [0, 0.1, 1], [-1, -0.7, 0.1]), L: hand([14, 136, 38], 'fist', [-1, 0.35, 0.15], [0, 0.1, 1], [1, -0.7, 0.1]), fr: { p: [-16, 0, 6] }, fl: { p: [16, 0, 4] } };
export const NICHE_LONG = 2.6;
MOVES.niche = { when: [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 2.4], long: NICHE_LONG, sides: 1, at: (t, b) => ({ ...tween(base(b), [[1.2, NICHE]], t), eyes: t < 2.4 }) };

/** Which moves each body has. */
export const HAS: Record<Body, string[]> = {
  r: ['sleep', 'tear', 'idle', 'walk', 'back', 'hurl', 'both', 'shoveSet', 'shove', 'crash', 'breakP'],
  p: ['idle', 'walk', 'back', 'hurl', 'both', 'shoveSet', 'shove', 'crash', 'breakH'],
  h: ['idle', 'walk', 'back', 'hurl', 'both', 'wedge', 'stomp', 'skim', 'breakD'],
  d: ['idle', 'walk', 'hurl', 'skim', 'hand', 'take', 'niche'],
};
export const HALF_BLOCK: V = [36, 31, 36];
/** A picture of a move: him, turned `yaw`, and what is in his hand. */
export function figure(s: Solid, name: string, b: Body, i: number, yaw: number, o: { bare?: boolean } = {}): { pose: Full; bones: Bones } {
  const M = MOVES[name], p = M.at(M.when[i], b), bones = him(s, { ...p, pos: app(rotY(yaw), p.pos), yaw: p.yaw + yaw });
  if (p.block && !o.bare) { const H = bones.handR, near = p.R.g === 'dig' || (p.R.f ?? DOWN)[1] < -0.55; if (near) s.block(add(H.o, [0, -56, 0]), HALF_BLOCK, Mat.Break, 0, 11, { r: rotY(yaw + Math.PI / 4), chip: 0.45, jit: 0.05 }); else s.block(add(H.o, app(H.m, [0, -30, -32])), mul(HALF_BLOCK, 0.96), Mat.Break, 0, 11, { r: mm(H.m, rotY(0.3)), chip: 0.45, jit: 0.05 }); }
  if (p.slab && !o.bare) { const H = bones.handL; s.block(add(H.o, app(H.m, [0, -38, -10])), [36, 28, 6.5], Mat.Break, 0, 9, { r: H.m, chip: 0.6 }); }
  return { pose: p, bones };
}
void rotX; void rotZ; void hash;

// --- HE COMES OUT OF THE CLIFF (seen from one side only: the way he was carved facing) ---
/** Where he lies in the wall, seen from where he stands once he is out: straight behind it (quarry_anew.ts `hole`). */
export const BED: V = [0, 0, -107];
export const TEAR = { burst: 2.42, lands: 3.86, roar: 4.7, long: 5.7 };
const IN_WALL: Part = { hip: 88, hipX: 0, hipZ: 0, lean: 0.3, twist: 0.08, side: 0, nod: 0.42, look: -0.42, R: hand([-36, 109, 60], 'open', [0.86, -0.12, 0.42], [0, 1, 0.1], [-0.9, -0.5, 0.2]), L: hand([30, 84, -46], 'fist'), fr: { p: [-24, 0, -20] }, fl: { p: [26, 0, -24] }, eyes: false };
const wallBase = (b: Body): Full => ({ ...base(b), ...IN_WALL, pos: add(BED, [0, 0, -34]), gone: ['chest', 'fist', 'arm', 'hump', 'hips', 'legL', 'legR'] }) as Full;
MOVES.sleep = { when: [0, 0.75, 1.5, 2.25], long: 3, sides: 1, at: (t, b) => { const q = wallBase(b), u = Math.sin((t / 3) * 2 * Math.PI); return { ...q, lean: 0.3 + 0.012 * u, nod: 0.42 - 0.02 * u }; } };
MOVES.tear = { when: [...span(0, 0.5, 2), ...span(0.5, 1.85, 12), ...span(1.85, 2.42, 8), ...span(2.42, 3.1, 14), ...span(3.1, 3.72, 8), 3.72, 3.77, 3.82, 3.86, 3.95, 4.12, 4.3, 4.44, 4.56, 4.66, 4.78, 4.92, 5.06, 5.2, 5.34, 5.46, 5.58], long: 5.7, sides: 1, at: (t, b) => {
  const full: string[] = [], q = tween(wallBase(b), [
    [0.5, {}],
    [0.95, { eyes: true, nod: 0.2, look: -0.2 }, 'out'],
    [1.85, { nod: 0.0, look: 0, lean: 0.36, R: hand([-40, 104, 66], 'open', [0.7, -0.5, 0.5], [0, 1, 0.1], [-0.9, -0.3, -0.3]) }],
    [2.4, { hip: 82, hipZ: 20, lean: 0.5, twist: -0.2, nod: -0.1, R: hand([-44, 100, 72], 'open', [0.6, -0.7, 0.4], [0, 1, 0.1], [-0.9, -0.1, -0.5]) }, 'in'],
    [2.72, { pos: add(BED, [22, 0, 20]), hip: 80, hipZ: 14, lean: 0.62, twist: -0.42, side: -0.1, nod: -0.16, R: hand([-92, 60, 88], 'open', [-0.3, -0.5, 1], [-0.3, 1, 0.4]), L: hand([112, 150, -6], 'fist', [0.8, 0.5, 0.2]), fr: { p: [-38, 0, 50] }, fl: { p: [34, 0, -40], pitch: 0.5 } }, 'out'],
    [3.2, { pos: add(mul(BED, 0.45), [0, 0, 0]), hip: 88, hipZ: 0, lean: 0.2, twist: 0.35, side: 0.05, nod: -0.05, R: hand([-84, 96, 40], 'open'), L: hand([84, 190, -30], 'fist', [0.3, 0.8, -0.3]), fr: { p: [-36, 0, -30], pitch: 0.4 }, fl: { p: [36, 0, 44] } }],
    [3.7, { pos: O, hip: 92, hipZ: 6, lean: -0.24, twist: 0.5, nod: 0, L: hand([64, 226, -30], 'fist', [0.1, 0.9, -0.3], [0, 0.2, -1], [1, 0.3, 0]), R: hand([-60, 120, 70], 'open', [0, 0.2, 1]), fr: { p: [-34, 0, 40] }, fl: { p: [40, 0, -18] } }],
    [3.86, { hip: 60, hipZ: 22, lean: 0.98, twist: -0.3, nod: -0.02, L: hand([14, 30, 116], 'fist', [0, -1, 0.2], [0.4, 0, 1]), R: hand([-78, 80, -30], 'open', [-0.5, -0.5, -0.5]), fl: { p: [42, 0, -34], pitch: 0.4 } }, 'in'],
    [4.3, { hip: 62, lean: 0.92 }],
    [4.7, { ...REAR, hip: 94, lean: -0.34, nod: -0.4 }, 'out'],
    [5.2, { nod: -0.44, lean: -0.36 }],
    [5.7, base(b)]], t);
  // (what still holds him trembles, harder and harder)
  if (t > 0.5 && t < 2.42) { const k = 0.5 + 2.2 * E.in((t - 0.5) / 1.9), w = Math.round(t * 14); q.pos = add(q.pos, [k * (hash(w, 1) - 0.5) * 2, 0, k * (hash(w, 2) - 0.5) * 2]); }
  q.gone = t < TEAR.burst ? ['chest', 'fist', 'arm', 'hump', 'hips', 'legL', 'legR'] : full;
  return q;
} };
/** The wall's plane and what stands out of it there, till it bursts: `Mat.Raw` here is the wall that the game paints, left clear by the baker. */
export function bed(s: Solid, yaw: number): void {
  const m = rotY(yaw), at0 = app(m, BED), f = s.frame({ o: at0, m }), w = (q: V): V => add(at0, app(m, q));
  s.hull(([[-190, -2, 0], [150, -2, 0], [-190, 300, 0], [150, 300, 0], [-190, -2, -90], [150, -2, -90], [-190, 300, -90], [150, 300, -90]] as V[]).map(w), Mat.Raw, 0, 1);
  s.block([-20, 97, 18], [36, 6, 28], Mat.Break, f, 5, { chip: 0.4, jit: 0.04 });
  for (const [u, y, a, h] of [[36, 122, 0.8, 40], [15, 62, 21.8, 0.8], [-7, 45, 0.8, 17]]) s.hull([[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([p, q]) => [[u + p * a, y + q * h, 0], [u + p * a, y + q * h, 0.8]] as V[]), Mat.Eye, f, 3);
}
