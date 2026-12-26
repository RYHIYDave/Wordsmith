// THE CHAINED ONE ON HIS SHORE, THE ANCHOR HIS WEAPON FROM THE FIRST BLOW TO THE LAST: how he moves with it, on his own painter's bones (chained_anew.ts) as his fight in the prison is
// (chained_fight_moves.ts). One chain, from his wrists to its ring, no other. While he holds the anchor it is painted into his picture (`held`, anchor_held.ts); while it flies the game
// draws it (godot/scripts/shore/shore_fight.gd) from where a picture says his fists are (`marks`). Baked by tools/anchor_fight_bake.ts.
import { at3, chainOn, clamp, mixRot, turnv } from './chained_anew';
import type { CoExtra, CoFrame } from './chained_anew';
import { DRAWN, boned, caFrame, ramp } from './chained_anew_moves';
import type { CaMove } from './chained_anew_moves';
import { G0, cfMoves, elbows, every, feet, move } from './chained_fight_moves';
import type { Extra } from './chained_fight_moves';
import { TILE_U } from './anchor_held';
import type { Held } from './anchor_held';
import { ANCHOR } from './shore_things';
import { add, lerp3, len, mul, norm, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
type P = Partial<Bones>;
export const BIG = 1.2;
/** Lists whose pictures turn him an eighth of a side each: what goes round without a jump. */
export const SPIN: readonly string[] = ['spin'];
export { TURNED } from './chained_fight_moves';
export interface AnMove extends CaMove { held?: (t: number, s: Skeleton) => Held | null; /** the chain his picture has itself: [points, how large its links are] */ chain?: (t: number, s: Skeleton) => [V3[], number][]; loose?: (t: number) => number }
const TAU = Math.PI * 2, A = (a: number): number => (a - ANCHOR.mid) * TILE_U;
/** The anchor by a place on its shank (`a` tiles from its crown) and the way it points. */
const by = (p: V3, a: number, u: V3): Held => { const n = norm(u); return { mid: at3(p, n, -A(a)), u: n }; };
const on = (h: Held, a: number): V3 => at3(h.mid, h.u, A(a));
const between = (a: Held, b: Held, k: number): Held => ({ mid: lerp3(a.mid, b.mid, k), u: norm(lerp3(a.u, b.u, k)) });

// --- how he carries it: over his right shoulder, his right fist on the shank before him, the slack of the chain looped in his left ---
const OVER_U: V3 = norm([0.80, 0.16, -0.58]);
const REST_A = 1.72, FIST_A = 2.86;
const RH = mul(OVER_U, (FIST_A - REST_A) * TILE_U);
const UPON: V3 = [-3, -3, 9.5];
const CARRY: P = elbows({ ...G0, px: 0, pz: -9, pitch: 12, bend: 12, hunch: 12, shrug: 0.25, twist: -10, side: -5, roll: 0, gale: 0.3, faceUp: 6, faceTurn: 6, rhIn: 1, rhx: UPON[0] + RH[0], rhy: UPON[1] + RH[1], rhz: UPON[2] + RH[2] - 2, lhIn: 1, lhx: 22, lhy: 14, lhz: -42, ...feet(18, 6, 0, 8, -18, -4, 12, -8) }, [0.1, 0.9, -0.4], [-0.3, -0.9, -0.5]);
const shouldered = (s: Skeleton): Held => by(add(s.shoulderR, UPON), REST_A, OVER_U);
/** What of the chain he has in his left fist: from the ring down and up to it in one slack bow; three turns of it hang from the fist; and an end to each of his wrists. */
function looped(s: Skeleton, h: Held, t = 0): [V3[], number][] {
  const r = on(h, ANCHOR.bow - 0.1), f = s.handL, out: [V3[], number][] = [], low = Math.min(r[2], f[2]) - 13;
  out.push([Array.from({ length: 13 }, (_, i) => { const k = i / 12, q = lerp3(r, f, k); return [q[0], q[1], q[2] - (((r[2] + f[2]) / 2 - low) * 4 * k * (1 - k))] as V3; }), 0.72]);
  for (let j = 0; j < 3; j++) {
    const a = 0.5 + j * 0.5 + 0.06 * Math.sin(t * TAU + j), R = 11 - j * 1.6, H = 15 + j * 3.4, c = at3(f, [0, 0, 1], -H), x: V3 = [Math.cos(a), Math.sin(a), 0];
    out.push([Array.from({ length: 15 }, (_, i) => { const g = (i / 14) * TAU; return at3(c, x, R * Math.sin(g), [0, 0, 1], H * Math.cos(g)); }), 0.6]);
  }
  return out;
}
/** Both his fists on it, the left at its ring's end, the right up toward its head: a great pick. */
const GRIP = { l: 2.9, r: 2.15 };
const picked = (s: Skeleton): Held => by(lerp3(s.handL, s.handR, 0.5), (GRIP.l + GRIP.r) / 2, sub(s.handL, s.handR));
/** (his hands' places for a shank that points `u` (crown to ring), the middle of his fists at `c` from between his shoulders, along his own ways) */
const pick = (c: V3, u0: V3): P => { const u = norm(u0), d = ((GRIP.l - GRIP.r) / 2) * TILE_U, W = 21; const l = at3(c, u, d), r = at3(c, u, -d); return { lhIn: 1, lhx: l[0], lhy: l[1] - W, lhz: l[2], rhIn: 1, rhx: r[0], rhy: r[1] + W, rhz: r[2] }; };
const tail = (s: Skeleton, h: Held): [V3[], number][] => {
  const r = on(h, ANCHOR.bow - 0.1), w = s.handL, m = lerp3(r, w, 0.5);
  return [[[r, at3(m, [0, 0, 1], -16), w].flatMap((p, i, q) => (i < 2 ? Array.from({ length: 7 }, (_, j) => { const k = (i * 7 + j) / 13, z = 4 * k * (1 - k); return at3(lerp3(q[0], q[2], k), [0, 0, 1], -20 * z); }) : [])), 0.72]];
};
const COCK: P = { ...G0, px: -16, pz: -4, pitch: -12, bend: -20, twist: -20, side: -6, faceUp: 10, faceTurn: 8, ...feet(26, 4, -6, 6, -26, -4, 40, -10), ...pick([-4, -6, 50], [0.72, 0.1, 0.42]) };
const TOP: P = { ...G0, px: 6, pz: 2, pitch: 6, bend: -14, twist: -4, faceUp: 6, ...feet(38, 4, 0, 4, -26, -2, 52, 0), ...pick([20, 0, 56], [0.05, 0.05, -1]) };
const CHOP: P = { ...G0, px: 6, pz: -34, pitch: 38, bend: 30, twist: 4, faceUp: 14, ...feet(46, 6, 0, 4, -36, -2, 60, 0), ...pick([27, 0, -24], [-0.62, 0, 0.78]) };

/** Heaved out again: level before him (0), upright over him (1), and so back to his shoulder. */
const HEAVED = (k: number): P => (k ? { ...G0, px: -2, pz: -10, pitch: 4, bend: 2, twist: -6, faceUp: 8, ...feet(34, 6, 0, 4, -26, -2, 40, 0), ...pick([22, -4, 26], [-0.1, 0, -1]) } : { ...G0, px: 2, pz: -22, pitch: 18, bend: 16, twist: 0, faceUp: 10, ...feet(42, 6, 0, 4, -32, -2, 52, 0), ...pick([34, 0, -2], [-1, 0, -0.05]) });

// --- round his head ---
/** Both arms up, his fists going round over him; the anchor is at `a` (radians to his left from before him): he leans away from it, and it pulls his arms out to it. */
export const WHIRL = (a: number): P => elbows({ ...G0, px: -7 * Math.cos(a), py: -5 * Math.sin(a), pz: -10, pitch: 2 - 9 * Math.cos(a), bend: -8 - 6 * Math.cos(a), side: 11 * Math.sin(a), twist: 12 * Math.sin(a), hunch: 0, faceUp: 14, faceTurn: 10 * Math.sin(a), rhIn: 1, rhx: 14 * Math.cos(a) + 3, rhy: 20 + 13 * Math.sin(a), rhz: 55, lhIn: 1, lhx: 14 * Math.cos(a) + 1, lhy: -16 + 13 * Math.sin(a), lhz: 47, ...feet(26, 10, 0, 14, -20, -10, 22, -16) }, [0.2, 0.9, -0.2], [0.2, -0.9, -0.2]);
// ... AND BROUGHT DOWN: the speed of the turn goes up over him with it; it pulls him onto his toes, his back a bow; and he hauls it down with all of him, heels, hips, back, shoulders, arms
/** Up on his toes under it, bent back as far as he goes. */
const BOW: P = { ...G0, px: 9, pz: 11, pitch: -16, bend: -42, twist: 0, faceUp: 44, lhIn: 1, lhx: -22, lhy: -14, lhz: 57, rhIn: 1, rhx: -26, rhy: 14, rhz: 57, ...feet(16, 6, 50, 6, -14, -6, 58, -6), lkUp: 0, rkUp: 0 };
/** His hips go first, forward and down; the back is a bow still, the arms are behind him. */
const HIPS: P = { ...G0, px: 24, pz: -9, pitch: -30, bend: -38, faceUp: 30, lhIn: 1, lhx: -26, lhy: -14, lhz: 52, rhIn: 1, rhx: -30, rhy: 14, rhz: 51, ...feet(40, 13, 0, 14, -22, -13, 46, -14), lk: 26, rk: -26 };
/** Then the back; the arms come over last. */
const OVER: P = { ...G0, px: 22, pz: -20, pitch: 16, bend: 2, faceUp: 14, lhIn: 1, lhx: 8, lhy: -14, lhz: 60, rhIn: 1, rhx: 4, rhy: 14, rhz: 60, ...feet(42, 17, 0, 20, -20, -17, 40, -20), lk: 40, rk: -40 };
/** Down: his chest on his thighs, his knees wide, both fists before his feet. */
const SLAMS: P = { ...G0, px: 14, pz: -41, pitch: 64, bend: 48, hunch: 10, faceUp: -6, lhIn: 1, lhx: 44, lhy: -14, lhz: -34, rhIn: 1, rhx: 41, rhy: 14, rhz: -36, ...feet(40, 20, 0, 26, -14, -20, 18, -28), lk: 58, rk: -58, lkUp: 14, rkUp: 14 };
/** Pulled down onto one knee by it, both arms drawn out to it. */
const PULLED: P = { ...G0, px: 12, pz: -37, pitch: 34, bend: 30, hunch: 12, faceUp: -4, lhIn: 1, lhx: 52, lhy: -12, lhz: -6, rhIn: 1, rhx: 50, rhy: 12, rhz: -10, ...feet(42, 10, 0, 8, -26, -8, 62, -10), lk: 22, rk: -24, lkUp: 30, rkUp: -40 };
/** A foot against its shaft, leant back on the chain (0), and all he has (1). */
const WRENCH = (k: number): P => ({ ...G0, px: -6 - 9 * k, pz: -14 - 9 * k, pitch: -14 - 20 * k, bend: 6 - 18 * k, twist: -5 * k, faceUp: 6 + 22 * k, lhIn: 1, lhx: 56, lhy: -11, lhz: 2 + 6 * k, rhIn: 1, rhx: 58, rhy: 12, rhz: 0 + 6 * k, ...feet(0, 0, 0, 0, -16, -14, 4, -18), lfx: 47, lfy: -3, lfz: 21, lfp: -58, lft: 0, lk: 8, rk: -30, lkUp: 34, rkUp: 10 });

// --- the spin: on his heel, leant back from it on two straight arms ---
export const TURN: P = { ...G0, px: -20, pz: -15, pitch: -22, bend: -8, twist: 0, faceUp: 20, lhIn: 1, lhx: 60, lhy: -17, lhz: -6, rhIn: 1, rhx: 60, rhy: 17, rhz: -4, ...feet(20, 9, -14, 14, 2, -12, 10, -14), lkUp: 12, rkUp: 8 };
const DIZZY = (a: number, k = 1): P => ({ ...G0, px: 2 + 9 * Math.cos(a) * k, py: 11 * Math.sin(a) * k, pz: -16 - 3 * Math.cos(2 * a), pitch: 14 + 13 * Math.cos(a) * k, roll: 12 * Math.sin(a) * k, bend: 14 + 10 * Math.cos(a + 0.6), side: 16 * Math.sin(a + 0.5) * k, twist: -14 * Math.sin(a), hunch: 14, gale: 0.9, faceTilt: 24 * Math.sin(a + 0.9), faceUp: -12, faceTurn: 20 * Math.cos(a + 0.4), lhIn: 1, lhx: 26 + 6 * Math.cos(a), lhy: 24, lhz: -44, rhIn: 1, rhx: 12 + 10 * Math.sin(a), rhy: -30, rhz: -48, ...feet(24 + 8 * Math.sin(a), 16, 0, 14, -20 - 6 * Math.sin(a), -14, 14, -14) });

// --- the smash: from behind him, over his head, down before him; it bites ---
const BACK: P = { ...G0, px: -14, pz: -14, pitch: -6, bend: -6, twist: -44, faceTurn: -10, faceUp: 8, lhIn: 1, lhx: -24, lhy: -46, lhz: 0, rhIn: 1, rhx: -44, rhy: -26, rhz: -10, ...feet(34, 8, -10, 4, -26, -6, 20, -16) };
const HIGH: P = { ...G0, px: -6, pz: 4, pitch: -16, bend: -28, twist: -8, faceUp: 22, lhIn: 1, lhx: -16, lhy: -12, lhz: 58, rhIn: 1, rhx: -20, rhy: 10, rhz: 58, ...feet(26, 2, 10, 0, -26, 0, 54, 0) };
const DOWN: P = { ...G0, px: 28, pz: -32, pitch: 54, bend: 34, twist: 0, faceUp: 14, lhIn: 1, lhx: 46, lhy: -14, lhz: -26, rhIn: 1, rhx: 43, rhy: 14, rhz: -28, ...feet(58, 4, 0, 0, -32, 0, 66, 6) };
const STUCK = (k: number): P => ({ ...G0, px: -14 - 12 * k, pz: -20 - 12 * k, pitch: -10 - 22 * k, bend: 4 - 8 * k, twist: -6 * k, faceUp: 6 + 12 * k, lhIn: 1, lhx: 58, lhy: -12, lhz: -18 + 8 * k, rhIn: 1, rhx: 60, rhy: 14, rhz: -14 + 8 * k, ...feet(40, 12, -18, 4, 2, -12, 0, -4), lkUp: 14, rkUp: 14 });
/** Its way back to him: up over his right shoulder his open hand goes to meet it; and it comes home on the shoulder and takes his knees half down. */
const REACH: P = { ...G0, px: -6, pz: -4, pitch: -8, bend: -14, twist: 10, faceUp: 24, lhIn: 1, lhx: 10, lhy: 24, lhz: -34, rhIn: 1, rhx: 46, rhy: 0, rhz: 40, ...feet(34, 6, 0, 6, -24, -6, 30, -8) };
const HOME: P = { ...CARRY, px: -14, pz: -26, pitch: 4, bend: 20, side: -14, twist: -22, faceUp: 0 };

// --- how he is found, and how he gets it ---
/** Both fists on the chain, leant back with all he weighs. */
const LEAN = (k: number): P => ({ ...G0, px: -18 - 16 * k, pz: -20 - 14 * k, pitch: -18 - 26 * k, bend: -4 - 8 * k, faceUp: 10 + 16 * k, lhIn: 1, lhx: 60, lhy: -14, lhz: -4, rhIn: 1, rhx: 58, rhy: 15, rhz: -2, ...feet(38, 12, -18, 0, 10, -12, -8, 0), lkUp: 20, rkUp: 20 });

/** Found: on his back in the wet sand, his feet to the anchor, both his wrists held up by the chain that goes to its ring. */
const BOUND = (k: number): P => ({ ...G0, px: -10, pz: -61, pitch: -86, bend: 6 + 3 * k, faceUp: 70, faceTilt: 14, faceTurn: 16, lhIn: 1, lhx: 44, lhy: -6, lhz: 26 + 3 * k, rhIn: 1, rhx: 46, rhy: 4, rhz: 20 + 3 * k, ...feet(56, 10, 0, 6, 78, -8, -40, -10), lkUp: 56, rkUp: 40 });
const SITS: P = { ...G0, px: -14, pz: -58, pitch: -8, bend: 30, hunch: 12, twist: 6, faceUp: 8, lhIn: 1, lhx: 52, lhy: -12, lhz: 6, rhIn: 1, rhx: 54, rhy: 10, rhz: 2, ...feet(50, 10, -10, 6, 40, -10, 0, -8), lkUp: 60, rkUp: 62 };
const STANDS: P = { ...G0, px: -6, pz: -40, pitch: 6, bend: 26, twist: -4, faceUp: 10, lhIn: 1, lhx: 56, lhy: -12, lhz: 0, rhIn: 1, rhx: 56, rhy: 12, rhz: -4, ...feet(40, 10, -4, 6, 6, -10, 24, -8), lkUp: 40, rkUp: 24 };

// --- his end: down on one knee, one breath, and over on his side, flat on the sand, the open iron by his hand ---
/** On his right side: head, shoulder, hip, knees and feet on the sand, the upper leg laid over the lower, one arm out before him. */
const LIES: P = elbows({ ...G0, px: 0, py: -34, pz: -60, roll: 88, pitch: 8, bend: 28, side: -15, twist: 0, hunch: 10, gale: 0.2, faceTilt: 100, faceUp: 0, faceTurn: 16, rhIn: 2, rhx: 34, rhy: -106, rhz: 3, lhIn: 2, lhx: 46, lhy: -42, lhz: 3, lfx: 10, lfy: 14, lfz: 2, lfp: 10, lft: 75, rfx: -2, rfy: 31, rfz: -1, rfp: 10, rft: 80, lk: 0, lkUp: -25, rk: 0, rkUp: 0 }, [0.75, 0.2, -0.55], [0, -1, 0.05]);
const KNEEL: P = { ...G0, px: -2, py: -3, pz: -31, pitch: 12, bend: 28, hunch: 16, gale: 0.7, side: 5, twist: 4, faceUp: -20, lhIn: 1, lhx: 16, lhy: 10, lhz: -46, rhIn: 1, rhx: 14, rhy: -10, rhz: -50, ...feet(24, 5, 0, 8, -32, -2, 62, -6), lkUp: 30, rkUp: -40 };
/** One breath, all of his chest, his face up. */
const BREATH: P = { ...KNEEL, pz: -29, pitch: -4, bend: -18, hunch: 0, gale: 0, side: 0, twist: 0, faceUp: 36, lhx: -8, lhy: 18, lhz: -48, rhx: -8, rhy: -18, rhz: -48 };
const TIPS: P = { ...KNEEL, px: 0, py: -12, pz: -36, pitch: 6, bend: 8, side: 16, roll: 28, faceUp: 0, faceTilt: 30, rhIn: 1, rhx: 26, rhy: -34, rhz: -34, lhx: 14, lhy: 6, lhz: -48 };
/** The other way about: what his right does his left does. */
const flip = (p: P): P => {
  const q = p as Record<string, number | undefined>, o: Record<string, number | undefined> = { ...q };
  for (const k of ['py', 'yaw', 'roll', 'twist', 'side', 'faceTurn', 'faceTilt']) if (q[k] !== undefined) o[k] = -q[k]!;
  for (const [a, b, m] of [['lhIn', 'rhIn', 1], ['lhx', 'rhx', 1], ['lhy', 'rhy', -1], ['lhz', 'rhz', 1], ['le', 're', 1], ['lfx', 'rfx', 1], ['lfy', 'rfy', -1], ['lfz', 'rfz', 1], ['lfp', 'rfp', 1], ['lft', 'rft', -1], ['lk', 'rk', -1], ['lkUp', 'rkUp', 1]] as const) { if (q[b] !== undefined) o[a] = m * q[b]!; if (q[a] !== undefined) o[b] = m * q[a]!; }
  return o as P;
};

/** (nothing in his hands) */
const EMPTY: P = { ...G0, px: -2, pz: -8, pitch: 6, bend: 18, hunch: 14, gale: 0.6, twist: 6, side: 4, faceUp: -16, lhIn: 1, lhx: 10, lhy: 12, lhz: -62, rhIn: 1, rhx: 14, rhy: -12, rhz: -60, ...feet(16, 6, 0, 10, -14, -6, 6, -12) };
/** Struck with his hands on the chain: it is gone from them. */
const FLUNG: P = { ...G0, px: -20, pz: -8, pitch: -20, bend: -20, twist: 16, side: 6, faceUp: 30, faceTurn: -8, lhIn: 1, lhx: 14, lhy: 56, lhz: 22, rhIn: 1, rhx: -8, rhy: -54, rhz: 38, ...feet(24, 12, -8, 6, -34, -8, 20, -12) };
/** (in the pictures of his going down: when what shut his mouth springs open; when the iron falls off his wrist) */
export const OPENS = 0.59, GIVES = 1.96;
/** (torn out of the sand: when it is on his shoulder) */
export const TORN = 2.88;

/** WHEN IT IS BROUGHT DOWN (anchor_fight.gd WHIRL has the same numbers): from the end of his last turn it goes up over him till `hangs`; hangs there till `hauls`; strikes at `hit`. */
export const SLAM = { hangs: 0.3, hauls: 0.48, hit: 0.7, long: 1.3 };

// --- the moves ---
type K4 = [number, P | null, ('in' | 'out' | 'io' | 'lin')?];
const R0 = CARRY;
function mv(list: string, long: number, ks: readonly K4[], e: Extra & Pick<AnMove, 'held' | 'chain'> = {}): AnMove {
  const m = move(2, `an_${list}`, long, ks.map(([a, p, z]) => [a, { ...G0, ...(p ?? R0) }, z] as K4), { fps: 15, ...e });
  return { ...m, held: e.held, chain: e.chain ?? (e.held ? (t, s) => { const h = e.held!(t, s); return h ? looped(s, h, t) : []; } : undefined) };
}
const breath = (t: number, long: number): P => { const a = (t / long) * TAU; return { ...R0, pz: (R0.pz ?? 0) - 1.4 * Math.sin(a), bend: (R0.bend ?? 0) + 2.2 * Math.sin(a), hunch: (R0.hunch ?? 0) + 2 * Math.sin(a + 0.5), faceTurn: 6 + 5 * Math.sin(a), rhz: (R0.rhz ?? 0) + 0.6 * Math.sin(a) }; };
/** His walk with it: the legs of his walk, a little lower; it rocks on his shoulder, and his head keeps still. */
function legs(): AnMove[] {
  const w = cfMoves(2).find((m) => m.list === 'walk')!, long = w.long, LOW = ['px', 'py', 'pz', 'yaw', 'roll', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp'] as const;
  const step = (t: number): Posed => { const q = w.pose(t) as unknown as Record<string, number>, o = { ...move(2, 'an_', 1, [[0, { ...G0, ...CARRY }], [1, { ...G0, ...CARRY }]]).pose(0) } as unknown as Record<string, number>, a = (t / long) * TAU * 3; for (const k of LOW) o[k] = q[k] ?? 0; o.pz += 1; o.pitch = 17; o.bend = 13 + 2 * Math.sin(2 * a); o.twist = -12 + 4 * Math.sin(a); o.side = -6 + 3 * Math.cos(a); o.faceUp = 8; return o as unknown as Posed; };
  const rest = MOVES0.pose, mix = (a: Posed, b: Posed, k: number): Posed => { const o: Record<string, number> = { ...(a as unknown as Record<string, number>) }; for (const [n, v] of Object.entries(b)) if (typeof v === 'number' && !n.endsWith('In')) o[n] = (o[n] ?? 0) + (v - (o[n] ?? 0)) * k; return o as unknown as Posed; };
  const x = (): Partial<CoExtra> => ({ eyes: 1.5, curlL: 1, curlR: 1, roar: 0.15 }), held = (_t: number, s: Skeleton): Held => shouldered(s), chain = (t: number, s: Skeleton): [V3[], number][] => looped(s, shouldered(s), t);
  const D = 0.389, base = { ...w, x, held, chain };
  return [{ ...base, list: 'an_walk', pose: step }, { ...base, list: 'an_setOff', loop: false, openEnd: true, long: D, fps: 18, n: 8, as: undefined, pose: (t) => mix(rest(0), step((t - D + long) % long), ramp(t, 0, D)) }, { ...base, list: 'an_halt', loop: false, openEnd: false, long: D, fps: 18, n: 8, as: undefined, after: undefined, pose: (t) => mix(step(t), rest(0), ramp(t, 0, D)) }];
}
const MOVES0 = mv('idle0', 2, [0, 2].map((t) => [t, breath(t, 2)] as K4), {});
export const MOVES: AnMove[] = [
  mv('idle', 2, [0, 0.5, 1, 1.5, 2].map((t) => [t, breath(t, 2)] as K4), { fps: 8, loop: true, held: (_t, s) => shouldered(s), x: () => ({ eyes: 1.5, curlL: 1, curlR: 1, roar: 0.15 }) }),
  mv('chop', 1.75, [[0, null], [0.16, { ...COCK, ...pick([14, -14, 20], OVER_U) }], [0.42, COCK, 'out'], [0.5, COCK], [0.6, TOP, 'in'], [0.7, CHOP, 'lin'], [0.78, { ...CHOP, pz: -38 }], [1.0, CHOP], [1.2, HEAVED(0), 'in'], [1.36, HEAVED(1), 'lin'], [1.52, { ...COCK, px: -6, pitch: 0, bend: -4, ...pick([14, -14, 20], OVER_U) }, 'lin'], [1.75, null]], { fps: 20, x: (t) => ({ eyes: 1.6, curlL: 1, curlR: 1, roar: ramp(t, 0.3, 0.6) - ramp(t, 0.8, 1.1) }),
    held: (t, s) => between(shouldered(s), picked(s), ramp(t, 0, 0.16) - ramp(t, 1.52, 1.73)), chain: (t, s) => { const h = between(shouldered(s), picked(s), ramp(t, 0, 0.16) - ramp(t, 1.52, 1.73)); return t < 0.08 || t > 1.66 ? looped(s, h) : tail(s, h); } }),
  // LET OUT: off his shoulder, round behind him and up; from then on it flies
  mv('out', 0.75, [[0, null], [0.2, { ...HOME, pz: -20, twist: -34 }, 'out'], [0.45, WHIRL(Math.PI * 1.15), 'in'], [0.75, WHIRL(Math.PI * 1.5), 'lin']], { fps: 20, open: true, x: () => ({ eyes: 1.9, curlL: 1, curlR: 1, roar: 0.6 }), held: (t, s) => (t < 0.24 ? shouldered(s) : null) }),
  mv('whirl', 1, Array.from({ length: 17 }, (_, i) => [i / 16, WHIRL((i / 16) * TAU), 'lin'] as K4), { fps: 16, loop: true, x: () => ({ eyes: 1.9, curlL: 1, curlR: 1, roar: 0.8 }) }),
  // BROUGHT DOWN: up with it, bent back under it; down with all of him; onto one knee (SLAM's times)
  mv('slam', SLAM.long, [[0, WHIRL(Math.PI)], [0.14, { ...BOW, pz: 2, bend: -26, pitch: -8 }, 'io'], [SLAM.hangs, BOW, 'out'], [SLAM.hauls, { ...BOW, pz: 13, bend: -46 }], [SLAM.hauls + 0.07, HIPS, 'in'], [SLAM.hauls + 0.15, OVER, 'lin'], [SLAM.hit, SLAMS, 'lin'], [SLAM.hit + 0.08, { ...SLAMS, pz: -44, bend: 54 }, 'out'], [SLAM.hit + 0.34, PULLED, 'io'], [SLAM.long, { ...PULLED, pz: -38, bend: 34 }]],
    { fps: 24, open: true, after: 'an_whirl', x: (t) => ({ eyes: 2.1, curlL: 1, curlR: 1, roar: t < SLAM.hit + 0.1 ? 1 : 0.4 }) }),
  // TORN OUT AGAIN: a foot against its shaft, two heaves, each with all he has
  mv('wrench', 1, [[0, { ...PULLED, pz: -38, bend: 34 }], [0.26, WRENCH(0), 'io'], [0.44, WRENCH(0.8), 'in'], [0.56, WRENCH(0.35)], [0.78, WRENCH(1), 'in'], [0.92, { ...WRENCH(1), px: -17 }], [1, STUCK(0.6), 'in']], { fps: 15, open: true, after: 'an_slam', afterLast: true, x: () => ({ eyes: 1.7, curlL: 1, curlR: 1, roar: 0.8 }), shake: (t) => 1.1 * ramp(t, 0.3, 0.44) * (t < 0.92 ? 1 : 0) }),
  // THE SPIN: it comes off his shoulder behind him, and he goes round after it
  mv('turn', 0.5, [[0, null], [0.2, { ...BACK, rhx: -30, lhx: -10 }, 'io'], [0.5, TURN, 'io']], { fps: 20, open: true, x: () => ({ eyes: 2, curlL: 1, curlR: 1, roar: 0.6 }), held: (t, s) => (t < 0.09 ? shouldered(s) : null) }),
  mv('spin', 0.2, [[0, TURN], [0.2, TURN]], { fps: 20, loop: true, x: () => ({ eyes: 2, curlL: 1, curlR: 1, roar: 1 }) }),
  mv('dizzy', 1.6, Array.from({ length: 9 }, (_, i) => [(i / 8) * 1.6, DIZZY((i / 8) * TAU), 'lin'] as K4), { fps: 10, loop: true, x: () => ({ eyes: 0.6, curlL: 0.9, curlR: 0.1, roar: 0.35 }) }),
  mv('smash', 1.2, [[0, null], [0.3, BACK, 'out'], [0.42, BACK], [0.6, HIGH], [0.66, HIGH], [0.78, DOWN, 'in'], [0.95, { ...DOWN, pz: -39 }], [1.2, STUCK(0)]], { fps: 20, open: true, x: () => ({ eyes: 2, curlL: 1, curlR: 1, roar: 0.8 }), held: (t, s) => (t < 0.14 ? shouldered(s) : null) }),
  mv('stuck', 0.6, [[0, STUCK(0)], [0.3, STUCK(0.6)], [0.6, STUCK(0)]], { fps: 10, loop: true, x: () => ({ eyes: 1.6, curlL: 1, curlR: 1, roar: 0.6 }) }),
  // JERKED OUT, and home through the air: his open hand goes up to meet it, and it takes his knees half down
  mv('back', 1, [[0, STUCK(0.3)], [0.14, STUCK(1), 'in'], [0.34, REACH, 'out'], [0.62, REACH], [0.72, HOME, 'in'], [1, null]], { fps: 20, after: 'an_stuck', x: (t) => ({ eyes: 1.7, curlL: 1, curlR: t > 0.2 && t < 0.64 ? 0.1 : 1, roar: 0.6 * (1 - ramp(t, 0.6, 0.9)) }), held: (t, s) => (t > 0.66 ? shouldered(s) : null) }),
  mv('reel', 0.5, [[0, null], [0.1, { ...CARRY, px: -10, pitch: -2, bend: 0, twist: -26, faceUp: 20 }, 'out'], [0.5, null]], { x: () => ({ eyes: 1.2, curlL: 1, curlR: 1, roar: 0.7 }), held: (_t, s) => shouldered(s) }),
  mv('bound', 3, [[0, BOUND(0)], [1.5, BOUND(1)], [3, BOUND(0)]], { fps: 8, loop: true, x: () => ({ eyes: 0.35, curlL: 0.3, curlR: 0.4, roar: 0.1 }), as: every([0, 23, 3]) }),
  mv('rise', 1.9, [[0, BOUND(0)], [0.3, { ...BOUND(1), faceUp: 40, faceTilt: 0, faceTurn: 0, bend: 20 }, 'out'], [0.5, { ...BOUND(1), faceUp: 34, faceTilt: 0, faceTurn: 0, bend: 24 }], [0.95, SITS, 'io'], [1.15, SITS], [1.55, STANDS, 'io'], [1.9, LEAN(0)]], { fps: 14, open: true, x: (t) => ({ eyes: 0.35 + 1.4 * ramp(t, 0.15, 0.4), curlL: 0.3 + 0.7 * ramp(t, 0.6, 0.9), curlR: 0.4 + 0.6 * ramp(t, 0.6, 0.9), roar: 0.7 * ramp(t, 1.0, 1.5) }) }),
  // TORN OUT: leant back on the chain with all he is, a hand's breadth at a time; then all at once, over his shoulder
  mv('tear', 3.6, [[0, LEAN(0)], [0.3, LEAN(0.5), 'in'], [0.5, LEAN(0.3)], [0.85, LEAN(0.8), 'in'], [1.05, LEAN(0.6)], [1.7, LEAN(1), 'io'], [2.2, { ...LEAN(0.9), px: -44, pz: -36 }], [2.45, { ...REACH, px: -16, pz: -14, bend: -20 }, 'io'], [2.8, REACH], [2.94, HOME, 'in'], [3.2, { ...HOME, pz: -22 }], [3.6, null]], { fps: 15, x: (t) => ({ eyes: 1 + ramp(t, 0.2, 1.6), curlL: 1, curlR: t > 2.4 && t < 2.84 ? 0.1 : 1, roar: ramp(t, 0.2, 0.8) - ramp(t, 2.9, 3.3) }), shake: (t) => 1.3 * ramp(t, 0.9, 1.5) * (t < 2.1 ? 1 : 0), held: (t, s) => (t > TORN ? shouldered(s) : null) }),
  // HIS END, where he stands. The blow fails half way up, and the iron falls away from him
  mv('slip', 0.86, [[0, null], [0.22, { ...COCK, ...pick([10, -14, 24], OVER_U) }], [0.5, { ...COCK, bend: -10, ...pick([4, -8, 40], [0.76, 0.1, 0.1]) }, 'out'], [0.62, { ...COCK, bend: -8, ...pick([4, -8, 38], [0.76, 0.1, 0.1]) }], [0.86, EMPTY]],
    { fps: 15, open: true, x: (t) => ({ eyes: 1.4 - 0.7 * ramp(t, 0.5, 0.86), curlL: 1 - 0.8 * ramp(t, 0.6, 0.85), curlR: 1 - 0.85 * ramp(t, 0.55, 0.8), roar: 0.8 * (1 - ramp(t, 0.5, 0.86)) }),
      held: (t, s) => (t < 0.6 ? between(shouldered(s), picked(s), ramp(t, 0, 0.2)) : null), chain: (t, s) => (t < 0.6 ? tail(s, between(shouldered(s), picked(s), ramp(t, 0, 0.2))) : []) }),
  // (the same, struck while it is out of his hands: the chain is torn from his fists, his arms fly up and wide)
  mv('bare', 0.86, [[0, STUCK(0)], [0.12, { ...FLUNG, px: -14 }, 'out'], [0.3, FLUNG], [0.86, { ...EMPTY }, 'io']], { fps: 15, open: true, x: (t) => ({ eyes: 1.4 - 0.7 * ramp(t, 0.4, 0.86), curlL: 0.9 - 0.75 * ramp(t, 0, 0.12), curlR: 0.9 - 0.75 * ramp(t, 0, 0.1), roar: 0.9 * (1 - ramp(t, 0.4, 0.86)) }) }),
  // AND DOWN: hard on one knee; what shut his mouth springs open; one breath; over on his side, one heavy bounce of the shoulder, still. To his right, and to his left: always away from where the anchor lies
  ...([['sinkR', (p: P) => p, false], ['sinkL', flip, true]] as const).map(([list, m, left]) => mv(list, 2.74, ([[0, EMPTY], [0.24, KNEEL, 'in'], [0.32, { ...KNEEL, pz: -34, bend: 38, faceUp: -34 }, 'out'], [0.52, KNEEL], [0.7, KNEEL], [1.04, BREATH, 'io'], [1.34, BREATH], [1.62, TIPS, 'io'], [1.92, { ...LIES, side: -8, pz: -61 }, 'in'], [2.02, { ...LIES, side: -27, pz: -58, faceTilt: 92 }, 'out'], [2.16, LIES, 'in'], [2.74, LIES]] as K4[]).map(([t, p, e]) => [t, p && t > 0 ? m(p) : p, e] as K4),
    { fps: 15, open: true, x: (t) => ({ eyes: 0.7 * (1 - ramp(t, 1.2, 1.95)), curlL: left && t > 1.6 ? 0.15 : 0.2, curlR: 0.15, roar: 0.9 * ramp(t, 0.72, 1.0) * (1 - ramp(t, 1.25, 1.75)), broken: t > OPENS, bareR: !left && t > GIVES, bareL: left && t > GIVES }), as: every([33, 41, 9]) })),
  ...legs(),
];
/** What shut his mouth, sprung open: off his face, and down on the sand before him. */
function sprung(t: number, s: Skeleton, left = false): CoExtra['cage'] {
  const k = clamp((t - OPENS) / 0.42), c0 = at3(s.head, s.face[0], 0.6, s.face[2], 0.2), end: V3 = [54, left ? 8 : -8, 7.5], p = lerp3(c0, end, k), up = 18 * 4 * k * (1 - k) * (1 - k);
  const r0 = s.face, a = 150 * k, side = r0[1], turned = [turnv(r0[0], side, a), side, turnv(r0[2], side, a)] as unknown as typeof r0, flat = [[0.55, 0.2, -0.81], [-0.34, 0.94, 0], [0.76, 0.28, 0.58]] as unknown as typeof r0;
  return { c: [p[0], p[1], Math.max(7.5, p[2] + up)], r: k < 0.6 ? turned : mixRot(turned, flat, (k - 0.6) / 0.4) };
}
/** The iron off his right wrist: its two halves open on their hinge, by his hand. */
function shackle(b: Parameters<NonNullable<CoFrame['also']>>[0], iron: number, at: V3): void {
  for (const S of [1, -1]) {
    const rows = Array.from({ length: 8 }, (_, i) => { const g = (S > 0 ? 0.35 : -0.35) + S * (i / 7) * 2.5, c: V3 = [at[0] + 9.5 * Math.cos(g) - 9, at[1] + S * 3.2 + 9.5 * Math.sin(g), at[2]], o: V3 = [Math.cos(g), Math.sin(g), 0]; return [at3(c, o, 1.5, [0, 0, 1], -2.6), at3(c, o, 1.5, [0, 0, 1], 2.6), at3(c, o, -1.5, [0, 0, 1], 2.6), at3(c, o, -1.5, [0, 0, 1], -2.6)]; });
    b.loft(`open${S}`, iron, rows, { cap: [true, true] });
  }
}
for (const m of MOVES) DRAWN.set(`2:${m.list}`, m);
export const nameOf = (m: AnMove): string => m.list.slice(3);
/** Picture `i` of a move. */
export function anFrame(m: AnMove, i: number): CoFrame & { held: Held | null } {
  const g = caFrame(2, m.list, i), t = i / m.fps, held = m.held?.(t, g.s) ?? null, runs = m.chain?.(t, g.s) ?? [];
  const x: CoExtra = { ...g.x, post: true, broken: g.x.broken ?? false };
  if (x.broken) x.cage = sprung(t, g.s, m.list === 'an_sinkL');
  return { ...g, held, flat: true, ball: null, ropes: {}, x,
    also: (b, q, eye) => { if (x.bareR || x.bareL) shackle(b, q.iron, [70, x.bareL ? 112 : -112, 2.8]); runs.forEach(([pts, k], j) => chainOn(b, `ac${j}`, { iron: q.iron, hot: q.hot }, pts, eye, { pitch: 15 * k, long: 21.5 * k, wide: 14.5 * k, r: 2.7 * k })); } };
}
/** Where his fists are: his right, his left, and the middle of the anchor and the way it points while he has it: of each tiles before him, tiles to his left, dots up. */
export function marksOf(g: CoFrame & { held: Held | null }): number[] {
  const T = (p: V3): number[] => [p[0] / TILE_U, p[1] / TILE_U, p[2] * BIG], h = g.held;
  return [...T(g.s.handR), ...T(g.s.handL), ...(h ? [...T(h.mid), ...h.u] : [0, 0, 0, 0, 0, 0])].map((v) => Math.round(v * 1000) / 1000);
}
void clamp; void boned; void len; void every;
export type { Posed };
