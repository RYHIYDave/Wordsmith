// THE CHAINED ONE'S NEW FIGHT: how he moves in it (his page: docs/audit/2026-12-23/chained-fight/fight_drawn.png), on his own painter's bones and worked-out chains
// (chained_anew.ts, chained_anew_moves.ts). As free as he is: 0 caged, fast by a great chain at his neck to a post; 1 the cage broken before his face, his left
// wrist's chain torn; 2 loose, the post's stone over his shoulder. The great chain, the post, the stone and the loose chain when it is flung are the game's to draw
// (godot/scripts/chained_fight_fx.gd): a picture gives only where they are held (`marksOf`). Baked by tools/chained_fight_bake.ts, `BIG` times as large as today's.
// SPIN lists: one pose turned an eighth of a side a picture, for what goes round without a jump.
import { CA_BONES, CK, at3, chainOn, clamp } from './chained_anew';
import type { CoExtra, CoFrame, CoRopeAt, Free } from './chained_anew';
import { CA_REST, DRAWN, L0, R0, REST_OF, SNAP_AT, boned, caFrame, collarRing, dieOf, feetAt, haltOf, idleOf, lashOf, ramp, reelOf, setOffOf, walkAt } from './chained_anew_moves';
import type { CaMove } from './chained_anew_moves';
import { CO_KIT, plantBy } from './bosses3';
import { TILE3 } from './new_mobs3';
import { add, bonesAt, lerp3 } from './skeleton';
import type { Bones, Key3, Posed, V3 } from './skeleton';
type P = Partial<Bones>;
export const BIG = 1.2;
export const SPIN: readonly string[] = ['swing', 'towed'];
export const SPIN_N = 4;
/** Each of his eight sides, the degrees he is turned to his left from the front. */
export const TURNED = { front: 0, back: 90, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, side: 45 } as const;
export const feet = (lx: number, ly: number, lp: number, ll: number, rx: number, ry: number, rp: number, rl: number): P => feetAt(plantBy(L0, lx, ly, 0, { pitch: lp }), plantBy(R0, rx, ry, 0, { pitch: rp }), ll, rl);
export const G0: P = { gale: 0, hunch: 0, shrug: 0, le: 0, re: 0, roll: 0, side: 0, faceTilt: 0, faceTurn: 0, lk: 14, rk: -14 };
export const elbows = (p: P, l: V3, r: V3): P => CO_KIT.coElbows(p, l, r);

// --- the poses, as the page has them ---------------------------------------------------------------------------------------------------------------------
const RUN: P = { ...G0, px: 16, pz: -20, pitch: 44, bend: 16, twist: -16, yaw: 6, hunch: 8, faceUp: 6, lhIn: 1, lhx: 58, lhy: 8, lhz: 6, rhIn: 1, rhx: 30, rhy: -16, rhz: -34, ...feet(50, 2, -8, 6, -42, 0, 62, 12) };
const RUN2: P = { ...RUN, twist: 14, yaw: -6, lhx: 28, lhy: 18, lhz: -34, rhx: 56, rhy: -8, rhz: 4, ...feet(-42, 0, 62, 12, 50, -2, -8, 6) };
/** (on his back at the chain's end, his left hand's fingers in the collar, hauling at it: `out` how far he has it from his throat) */
const claw = (out: number, up: number, turn = 0): P => ({ ...BACK, lhIn: 0, lhx: out - 6, lhy: -19, lhz: up - 2, faceTurn: turn, faceUp: 74 + (out - 16), bend: 6 + (out - 16) * 0.5, rhz: 22 - (out - 16) });
const YANK: P = { ...G0, px: 20, pz: 6, pitch: -62, bend: -16, twist: 12, faceUp: 58, lhIn: 1, lhx: 34, lhy: 34, lhz: 36, rhIn: 1, rhx: 44, rhy: -28, rhz: 18, ...feet(74, 6, -34, 62, 92, -2, -46, 38), lkUp: 30, rkUp: 30 };
const BACK: P = { ...G0, px: -4, pz: -61, pitch: -86, bend: 6, faceUp: 74, lhIn: 1, lhx: -20, lhy: 56, lhz: -6, rhIn: 1, rhx: 8, rhy: -40, rhz: 22, ...feet(46, 6, 0, 0, 74, 8, -60, 6), lkUp: 60, rkUp: 40 };
const GETUP: P = { ...G0, px: -4, pz: -48, pitch: 8, bend: 40, faceUp: -10, lhIn: 1, lhx: 8, lhy: 34, lhz: -30, rhIn: 1, rhx: 4, rhy: -34, rhz: -30, ...feet(26, 4, 0, 0, 2, -4, 30, 0), lkUp: 40, rkUp: 10 };
const BOUND: P = { ...G0, px: -4, pz: -30, pitch: 10, bend: 34, hunch: 20, gale: 0.5, twist: 14, side: 10, faceTurn: 20, lhIn: 1, lhx: 44, lhy: 26, lhz: -14, rhIn: 1, rhx: 30, rhy: -30, rhz: -28, ...feet(30, 6, 0, 0, -20, -6, 40, 0) };
const BOUND2: P = { ...BOUND, twist: -16, side: -8, bend: 28, faceTurn: -18, pz: -26, lhx: 26, lhy: 34, lhz: -30, rhx: 46, rhy: -20, rhz: -8 };
const ROUND: P = { ...G0, px: 6, pz: -14, pitch: 24, bend: 0, side: 22, twist: 20, faceUp: 10, faceTurn: 16, lhIn: 1, lhx: 30, lhy: 40, lhz: 16, rhIn: 1, rhx: 0, rhy: -46, rhz: -4, ...feet(44, 0, -8, 4, -44, -4, 62, 14) };
const ROUND2: P = { ...ROUND, twist: -4, lhx: 8, lhy: 48, rhx: 26, rhy: -40, ...feet(-44, 0, 62, 14, 44, -4, -8, 4) };
const GATHER: P = elbows({ ...G0, px: -6, pz: -18, pitch: 8, bend: 18, twist: -34, faceTurn: -20, faceUp: 2, lhIn: 1, lhx: 6, lhy: -14, lhz: 4, rhIn: 1, rhx: -14, rhy: -26, rhz: 2, ...feet(24, 4, 0, 0, -14, -2, 20, 0) }, [0.3, 0.8, -0.5], [-0.5, -0.8, 0]);
const HAUL: P = { ...G0, px: -20, pz: -20, pitch: -16, bend: -8, twist: -22, faceUp: 12, lhIn: 1, lhx: 40, lhy: -16, lhz: -4, rhIn: 1, rhx: 60, rhy: 6, rhz: 4, ...feet(34, 0, -18, 0, 4, 0, 0, 0) };
const HAUL2: P = { ...HAUL, px: -8, pz: -24, pitch: 6, bend: 12, twist: -12, faceUp: 4 };
const SWEEP: P = { ...G0, px: -14, pz: -17, pitch: -13, bend: -6, twist: -6, faceUp: 10, lhIn: 1, lhx: 52, lhy: -22, lhz: -2, rhIn: 1, rhx: 56, rhy: 18, rhz: 0, ...feet(28, 6, -14, 0, -6, -6, 26, 0) };
const OVER = (a: number): P => ({ ...G0, px: 3 * Math.cos(a), py: 3 * Math.sin(a), pz: -8, pitch: -2 + 7 * Math.cos(a), bend: -10, side: -8 * Math.sin(a), twist: -14, faceUp: 14, lhIn: 1, lhx: 18, lhy: 26, lhz: -34, rhIn: 1, rhx: 10 * Math.cos(a), rhy: 10 + 10 * Math.sin(a), rhz: 60, ...feet(18, 4, 0, 0, -16, -6, 18, 0) });
const REAR: P = { ...G0, px: -10, pz: -6, pitch: -8, bend: -22, twist: 18, faceUp: 16, lhIn: 1, lhx: -4, lhy: 26, lhz: 50, rhIn: 1, rhx: -8, rhy: -22, rhz: 52, ...feet(20, 2, 0, 0, -22, 0, 40, 0) };
const MAUL: P = { ...G0, px: 30, pz: -32, pitch: 56, bend: 34, twist: -6, faceUp: 4, lhIn: 1, lhx: 50, lhy: -4, lhz: -38, rhIn: 1, rhx: 48, rhy: 6, rhz: -40, ...feet(50, 2, 0, 0, -26, 0, 62, 6) };
const ROAR: P = { ...G0, px: 10, pz: -18, pitch: 10, bend: -8, shrug: 0.2, faceUp: 10, lhIn: 1, lhx: -22, lhy: 38, lhz: -40, rhIn: 1, rhx: -18, rhy: -42, rhz: -34, ...feet(34, 12, 0, 0, -30, -10, 40, 0) };
const CLUTCH0: P = { ...G0, px: -4, pz: -14, pitch: 22, bend: 30, hunch: 18, faceUp: -8, ...feet(10, 4, 0, 0, -14, -4, 0, 0) };
/** Both hands on the cage. */
const grabbed = (p: P): P => { const s = boned({ ...CA_REST[0], ...p } as Posed), [f, l, u] = s.face, h = (S: number): V3 => at3(at3(s.head, f, 8), l, S * 11, u, -6), L = h(1), R = h(-1); return elbows({ ...p, lhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2], rhIn: 2, rhx: R[0], rhy: R[1], rhz: R[2] }, [-0.3, 0.8, -0.6], [-0.3, -0.8, -0.6]); };
const SNIFF: P = { ...G0, px: -14, pz: -33, pitch: 74, bend: 22, hunch: 10, faceUp: -34, twist: -10, lhIn: 2, lhx: 66, lhy: 20, lhz: 5, rhIn: 2, rhx: 34, rhy: -22, rhz: 5, le: 40, re: 40, ...feet(-8, 6, 40, 0, -46, -4, 60, 0), lk: 34, rk: -34 };
const SNIFF2: P = { ...SNIFF, twist: 12, lhx: 34, rhx: 66, faceTurn: 10, ...feet(-46, 6, 60, 0, -8, -4, 40, 0) };
const TEAR = (k: number): P => ({ ...G0, px: 4 + 20 * k, pz: -16 - 10 * k, pitch: 26 + 20 * k, bend: 20 + 14 * k, hunch: 12, twist: -4, faceUp: 10, lhIn: 0, lhx: 12, lhy: -10, lhz: 8, rhIn: 0, rhx: 14, rhy: 12, rhz: 4, ...feet(20 + 30 * k, 0, 0, 0, -24 - 6 * k, 0, 30 + 26 * k, 0) });
const REEL2: P = { ...G0, px: 34, pz: -30, pitch: 54, bend: 30, faceUp: -4, lhIn: 1, lhx: 34, lhy: 26, lhz: -40, rhIn: 1, rhx: 30, rhy: -26, rhz: -44, ...feet(56, 4, 0, 0, 0, -4, 40, 0) };
/** Loose, his left fist at his shoulder on the chain the stone hangs by, down his back. */
const CARRY: P = { gale: 0.35, hunch: 18, shrug: 0.3, lhIn: 0, lhx: 12, lhy: -4, lhz: 3 };
const FIST: P = { lhIn: 0, lhx: 12, lhy: -4, lhz: 3 };
/** Of a whole pose: his left elbow down before his ribs, his right as it was. */
const down = (p: P): P => { const q = elbows({ ...p }, [0.35, 0.3, -0.9], [-0.6, -0.6, -0.5]); return { ...q, re: p.re }; };
const HIGH: P = { ...G0, px: -8, pz: -2, pitch: -14, bend: -26, faceUp: 20, lhIn: 1, lhx: -16, lhy: -8, lhz: 58, rhIn: 1, rhx: -20, rhy: 8, rhz: 58, ...feet(22, 0, 0, 0, -24, 0, 48, 0) };
const DOWN: P = { ...G0, px: 34, pz: -34, pitch: 62, bend: 38, faceUp: 8, lhIn: 1, lhx: 40, lhy: -8, lhz: -40, rhIn: 1, rhx: 36, rhy: 8, rhz: -42, ...feet(52, 2, 0, 0, -30, 0, 64, 8) };
const HEAVE: P = { ...G0, px: -12, pz: -14, pitch: 4, bend: 10, twist: -46, faceTurn: -30, faceUp: 4, lhIn: 1, lhx: -18, lhy: -50, lhz: -10, rhIn: 1, rhx: -26, rhy: -44, rhz: -16, ...feet(20, 8, 0, 0, -18, -4, 20, 0) };
/** (loose: the chain over his shoulder in both his fists, the stone on the floor behind him: `k` how deep he goes into it) */
const TUG = (k: number): P => ({ ...TEAR(0.3 + 0.7 * k), px: 6 + 22 * k, pz: -18 - 20 * k, pitch: 30 + 24 * k, bend: 22 + 16 * k });
/** (the stone out before him, and he hung back from it on straight arms, his heels in the floor) */
const LEAN = (k: number): P => ({ ...G0, px: -16 - 14 * k, pz: -18 - 14 * k, pitch: -16 - 24 * k, bend: -6 - 6 * k, twist: 0, faceUp: 10 + 16 * k, lhIn: 1, lhx: 58, lhy: -9, lhz: -2, rhIn: 1, rhx: 58, rhy: 9, rhz: 0, ...feet(32, 12, -16, 0, 4, -12, 0, 0), lkUp: 20, rkUp: 20 });
export const TOWED: P = { ...G0, px: 0, pz: 10, pitch: 74, bend: -10, faceUp: 40, lhIn: 1, lhx: 62, lhy: -8, lhz: 10, rhIn: 1, rhx: 62, rhy: 8, rhz: 4, ...feet(-50, 8, 60, 44, -74, -6, 70, 26), lkUp: -60, rkUp: -60 };
const SAT: P = { ...G0, px: -16, pz: -56, pitch: -14, bend: 26, hunch: 10, twist: 10, faceUp: -12, lhIn: 2, lhx: -40, lhy: 26, lhz: 4, rhIn: 1, rhx: 40, rhy: 6, rhz: -2, ...feet(48, 6, -20, 0, 34, -6, 0, 0), lkUp: 60, rkUp: 70 };
const FREEP: P = { ...G0, px: 0, pz: -1, pitch: -2, bend: -8, faceUp: 14, lhIn: 1, lhx: 12, lhy: 20, lhz: -58, rhIn: 1, rhx: 12, rhy: -20, rhz: -58, ...feet(16, 0, 0, 0, -16, 0, 24, 0) };
const STEP2: P = { ...FREEP, lhx: 2, rhx: 20, ...feet(-16, 0, 24, 0, 16, 0, 0, 0) };
const HELD: P = { ...G0, px: 24, pz: -18, pitch: 34, bend: 0, twist: -20, faceUp: 26, lhIn: 1, lhx: 64, lhy: 4, lhz: 20, rhIn: 1, rhx: -34, rhy: -20, rhz: -26, ...feet(36, 0, 0, 0, -36, 0, 52, 0) };

// --- the moves ---------------------------------------------------------------------------------------------------------------------------------------------
type K4 = [number, P | null, ('in' | 'out' | 'io' | 'lin')?];
export interface Extra { after?: string; afterLast?: boolean; fps?: number; loop?: boolean; open?: boolean; endFree?: Free; x?: (t: number) => Partial<CoExtra>; out?: boolean; ghosts?: (t: number) => number[]; as?: CaMove['as']; hot?: CaMove['hot']; heap?: CaMove['heap']; shake?: (t: number) => number }
const restOf = (free: Free): P => ({ ...CA_REST[free], ...REST_OF[free], ...(free === 2 ? CARRY : {}) });
const R2 = down(restOf(2));
export function move(free: Free, list: string, long: number, ks: readonly K4[], e: Extra = {}): CaMove {
  const R = (free === 2 ? R2 : restOf(free)) as Bones, E = e.endFree === 2 ? R2 : restOf(e.endFree ?? free), fps = e.fps ?? 15;
  const keys: Key3[] = ks.map(([at, p, ease], i) => ({ at, pose: { ...(i === ks.length - 1 && e.endFree !== undefined ? E : R), ...(p ?? {}) }, ease: ease ?? 'io' }));
  return {
    list, long, fps, n: Math.round(long * fps) + (e.loop ? 0 : 1), loop: e.loop, openEnd: e.open ?? !!e.loop, endFree: e.endFree, after: e.after, as: e.as, ghosts: e.ghosts, hot: e.hot, heap: e.heap,
    pose: (t) => { const q = bonesAt(keys, R, t) as Posed, s = e.shake?.(t) ?? 0; if (s) { q.pz += s * Math.sin(t * 61); q.pitch += 1.4 * s * Math.sin(t * 43 + 1); q.twist += 1.6 * s * Math.sin(t * 53 + 2); } return q; },
    x: e.x ?? (() => ({})), ball: () => null, hold: (n) => (n === 'ball' || (n === 'R' && e.out) ? 'out' : undefined), back: (n, s) => { const h = n === 'R' ? s.handR : collarRing(s); return [h, [h[0], h[1], h[2] - 40]]; },
  };
}
export const every = (...q: readonly (readonly [number, number, number])[]) => (i: number): number => { const r = q.find(([a, b]) => i >= a && i <= b); return r ? r[0] + Math.floor((i - r[0]) / r[2]) * r[2] : i; };
export const quiet = (m: CaMove): CaMove => ({ ...m, ball: () => null, hold: (n) => (n === 'ball' ? 'out' : undefined) });
/** Loose and laden, his left hand stays where the chain is. */
const laden = (m: CaMove): CaMove => { const p = m.pose; return { ...m, pose: (t) => { const q = p(t); return down({ ...q, ...CARRY, bend: (q.bend ?? 0) + 4 }) as Posed; } }; };
/** CALM: a long step from the hip, his head still; few things move (the haul of today's bowed walk; loose, the same man quicker under his stone). */
function walkOf2(free: Free): CaMove {
  const src: Free = free === 0 ? 0 : 1, C = src === 0 ? 2 : 3, long = 2, fps = 8;
  return quiet({ list: 'walk', long, fps, n: long * fps, loop: true, ground: 1.1 * TILE3, x: () => ({ eyes: [1, 1.3, 1.5][free], curlL: free === 1 ? 0.3 : 0.9, curlR: 0.8, roar: free ? 0.15 : 0 }),
    pose: (t) => {
      const w = walkAt(src, (t / long) * C), R = CA_REST[src];
      const still: P = free === 0 ? {} : { yaw: (w.yaw ?? 0) * 0.5, twist: (w.twist ?? 0) * 0.4, faceTilt: 0, faceTurn: 0, lhIn: 1, lhx: R.lhx * 0.5 + 8 * Math.cos((t / long) * 2 * Math.PI), lhy: 22, lhz: -48, rhIn: 1, rhx: -4 - 8 * Math.cos((t / long) * 2 * Math.PI) };
      return (free === 2 ? down({ ...w, ...still, ...CARRY, px: (w.px ?? 0) + 10, pz: (w.pz ?? 0) - 9, pitch: (w.pitch ?? 0) + 20, bend: (w.bend ?? 0) + 10, faceUp: 10 }) : { ...w, ...still }) as Posed;
    } });
}
/** The everyday blow: today's forehand and backhand, no finisher; he stands where he stood. */
function lash(free: Free): CaMove {
  const o = lashOf(free), end = 2.2, R = (free === 2 ? R2 : restOf(free)) as Posed;
  return quiet({ ...o, list: 'lash', long: end, n: 67, shift: 0, ball: undefined, openEnd: false,
    pose: (t) => { const q = o.pose(Math.min(t, 58 / 30)), k = ramp(t, 58 / 30, end - 0.02), out: Record<string, number> = { ...(q as unknown as Record<string, number>) }; for (const [n, v] of Object.entries(R)) if (typeof v === 'number' && !n.endsWith('In') && k > 0) out[n] = (out[n] ?? 0) + (v - (out[n] ?? 0)) * k; if (k > 0.5) { out.lhIn = (R as Bones).lhIn; out.rhIn = (R as Bones).rhIn; } return (free === 2 ? down({ ...(out as unknown as P), ...FIST }) : out) as unknown as Posed; },
    aim: (n, t) => (t < 58 / 30 ? o.aim!(n, t) : null), ghosts: (t) => (t < 58 / 30 ? o.ghosts!(t) : []),
    as: every([0, 21, 3], [27, 47, 4], [53, 66, 3]) });
}
const cageHot = (t: number): number => ramp(t, 0.3, 1.45);
const OUTS: Record<Free, () => CaMove[]> = {
  0: () => common(0).concat([
    // THE CAGE BREAKS: he tears at it with both hands; it bursts, and he roars
    move(0, 'cage', 3.0, [[0, null], [0.3, grabbed(CLUTCH0)], [0.6, grabbed({ ...CLUTCH0, twist: 14, side: 8, bend: 36 })], [0.85, grabbed({ ...CLUTCH0, twist: -14, side: -8, bend: 30 })], [1.1, grabbed({ ...CLUTCH0, twist: 10, bend: 40, pz: -20 })], [1.46, grabbed({ ...CLUTCH0, bend: 44, pz: -24, pitch: 30 }), 'io'], [1.58, { ...ROAR, bend: -20, pitch: 0, pz: -10 }, 'out'], [1.75, ROAR, 'io'], [2.45, { ...ROAR, bend: -10, px: 12 }, 'lin'], [3.0, null]],
      { endFree: 1, x: (t) => ({ eyes: 1 + ramp(t, 0.2, 1.4) - ramp(t, 2.5, 3), curlL: t < SNAP_AT ? 1 : 0.05, curlR: t < SNAP_AT ? 1 : 0.05, roar: t < SNAP_AT ? 0.8 : 1.15 * (1 - ramp(t, 2.45, 2.8)) }), shake: (t) => 1.5 * ramp(t, 0.6, 1.4) * (t < SNAP_AT ? 1 : 0) + (t > 1.7 && t < 2.45 ? 0.9 : 0), as: every([25, 36, 2]) }),
  ]),
  1: () => common(1).concat([
    move(1, 'sniff', 0.8, [[0, SNIFF], [0.4, SNIFF2], [0.8, SNIFF]], { fps: 10, loop: true, x: () => ({ eyes: 1.6, curlL: 0.1, curlR: 0.1, roar: 0.2 }) }),
    // THE POST TORN OUT: the great chain over his shoulder, three jerks, each deeper, the floor heaving with it; it comes, and he is thrown half a step and onto his hands
    move(1, 'tear', 2.6, [[0, null], [0.3, TEAR(0)], [0.5, TEAR(0.6), 'in'], [0.68, TEAR(0.2)], [0.9, TEAR(0.85), 'in'], [1.05, TEAR(0.45)], [1.48, TEAR(1), 'io'], [1.62, REEL2, 'out'], [1.9, { ...REEL2, bend: 34 }], [2.6, null]],
      { endFree: 2, x: (t) => ({ eyes: 2 - ramp(t, 2, 2.6), curlL: 1, curlR: 1, roar: ramp(t, 0.3, 0.6) - ramp(t, 1.7, 2.2) }), shake: (t) => 1.4 * ramp(t, 1.05, 1.4) * (t < SNAP_AT ? 1 : 0), as: every([25, 38, 2]) }),
  ]),
  2: () => common(2).concat([
    // THE STONE: up behind him, he on his toes under it; down; it is stuck, and he hangs on it
    // (it lies where it fell: the chain comes tight, his back and his knees go down, it scrapes up to him; slow up, all of him under it; quick down)
    move(2, 'slam', 2.4, [[0, null], [0.16, TUG(0)], [0.3, TUG(0.55), 'in'], [0.42, TUG(1)], [0.56, { ...TUG(1), px: 30, bend: 40, pitch: 58 }], [0.7, { ...HIGH, pz: -20, bend: -4, pitch: 6, px: 4, lhz: 44, rhz: 44 }], [0.83, HIGH], [0.88, { ...HIGH, bend: -30 }], [0.98, DOWN, 'in'], [1.1, { ...DOWN, pz: -38 }], [1.35, { ...DOWN, px: 26, pitch: 40, bend: 30, twist: 10 }], [1.55, DOWN], [1.75, { ...DOWN, px: 20, pitch: 34, bend: 22, twist: -10 }], [2.4, null]],
      { x: (t) => ({ eyes: 1.5 + 0.5 * ramp(t, 0.3, 0.8) - ramp(t, 1.2, 2), curlL: 1, curlR: 1, roar: ramp(t, 0.5, 0.8) - ramp(t, 1.05, 1.4) }), shake: (t) => 1.3 * ramp(t, 0.26, 0.4) * (t < 0.6 ? 1 : 0), as: every([18, 36, 2]) }),
    // THE THROW OF THE HAMMER: both hands in the chain, he sits back against it till it moves; then round and round, leant away from it as it is from him
    move(2, 'heave', 0.8, [[0, null], [0.2, HAUL], [0.36, LEAN(0.6), 'in'], [0.5, LEAN(0.35)], [0.68, LEAN(1), 'in'], [0.8, LEAN(1)]], { open: true, x: () => ({ eyes: 2, curlL: 1, curlR: 1, roar: 0.8 }), shake: (t) => 1.4 * ramp(t, 0.2, 0.4), as: every([4, 9, 2]) }),
    move(2, 'towed', 0.2, [[0, LEAN(1)], [0.2, LEAN(1)]], { fps: 20, loop: true, x: () => ({ eyes: 2, curlL: 1, curlR: 1, roar: 1 }) }),
    // HE SITS, and looks at what is left of it
    move(2, 'sat', 2.2, [[0, LEAN(1)], [0.16, SAT, 'in'], [0.5, { ...SAT, faceTurn: 22, side: 6 }], [0.85, { ...SAT, faceTurn: -20, side: -6 }], [1.2, { ...SAT, faceTurn: 14 }], [1.55, SAT], [1.85, { ...GETUP, twist: 10 }], [2.2, null]], { after: 'towed', x: (t) => ({ eyes: 0.8 + 0.6 * ramp(t, 1.5, 2.1), curlL: 0.4, curlR: 1, roar: 0.3 * (1 - ramp(t, 0.1, 0.5)) }), as: every([3, 23, 3]) }),
    dying(),
  ]),
};
function common(free: Free): CaMove[] {
  const e = [1.6, 1.9, 2][free], lx = (p: P): P => (free === 2 ? down({ ...restOf(2), ...p, ...FIST }) : p);
  const idle = quiet(idleOf(free)), list: CaMove[] = [
    { ...(free === 2 ? laden(idle) : idle), long: idle.long, fps: 8, n: Math.round(idle.long * 8), as: (i) => i - (i % 2) }, walkOf2(free),
    lash(free), free === 2 ? laden(quiet(reelOf(2))) : quiet(reelOf(free)),
    // THE LOOSE CHAIN CAUGHT ON A COLUMN: he hauls, and it holds
    move(free, 'caught', 0.8, [[0, HAUL], [0.25, HAUL2], [0.4, HAUL, 'in'], [0.62, { ...HAUL, twist: -30, pitch: -20 }], [0.8, HAUL]].map(([t, p]) => [t, { ...lx(p as P) }] as K4), { fps: 10, loop: true, out: true, x: () => ({ eyes: 1.4, curlL: 1, curlR: 1, roar: 0.5 }) }),
    // THE SWEEP: twice round over his head; then leant out against it, once round the hall (SPIN)
    move(free, 'wind', 1.1, [[0, null], [0.24, OVER(0)], [0.44, OVER(Math.PI)], [0.62, OVER(2 * Math.PI)], [0.8, OVER(3 * Math.PI)], [0.94, OVER(4 * Math.PI)], [1.1, lx(SWEEP), 'in']], { open: true, out: true, x: () => ({ eyes: e, curlL: 0.8, curlR: 1, roar: 0.4 }) }),
    move(free, 'swing', 0.2, [[0, lx(SWEEP)], [0.2, lx(SWEEP)]], { fps: 20, loop: true, out: true, x: () => ({ eyes: e, curlL: 1, curlR: 1, roar: 0.9 }) }),
    // ONE PLAIN BLOW, both fists: on whom he has dragged in, where a trail ends, at the end of his run
    move(free, 'maul', 1.0, [[0, null], [0.28, lx(REAR), 'out'], [0.36, lx(REAR)], [0.46, lx(MAUL), 'in'], [0.62, lx(MAUL)], [1.0, null]], { x: (t) => ({ eyes: e, curlL: 0.5, curlR: 0.5, roar: 0.8 * (1 - ramp(t, 0.6, 0.9)) }), as: every([7, 9, 3], [10, 15, 2]) }),
  ];
  if (free < 2) list.push(
    move(free, 'charge', 0.5, [[0, RUN], [0.125, { ...RUN, pz: -12 }], [0.25, RUN2], [0.375, { ...RUN2, pz: -12 }], [0.5, RUN]], { fps: 16, loop: true, x: () => ({ eyes: e + 0.3, curlL: 0.1, curlR: 0.15, roar: 0.8 }) }),
    // THE END OF THE CHAIN: his neck stops, the rest of him goes on; on his back; up again
    move(free, 'yank', 2.8, [[0, RUN], [0.1, YANK, 'out'], [0.2, { ...YANK, pz: 8 }], [0.36, BACK, 'in'], [0.46, { ...BACK, pz: -56, bend: 0 }, 'out'], [0.56, BACK], [0.84, claw(16, -3)], [1.0, claw(25, -9, -10)], [1.14, claw(16, -3, 10)], [1.36, claw(26, -11, 14)], [1.5, claw(16, -4, -8)], [1.76, claw(27, -12, -14)], [1.92, claw(17, -3)], [2.1, { ...claw(20, -5), bend: 24, faceUp: 40 }], [2.35, GETUP], [2.8, null]],
      { after: 'charge', x: (t) => ({ eyes: t < 0.36 ? 1.6 : 0.5 + 0.8 * ramp(t, 2, 2.6), curlL: 0.1 + 0.85 * ramp(t, 0.7, 0.9) - 0.7 * ramp(t, 2.1, 2.3), curlR: 0.2, roar: 1 - ramp(t, 0.3, 0.6) + 0.7 * ramp(t, 0.9, 1.1) * (1 - ramp(t, 1.8, 2)) }), as: every([9, 29, 5], [30, 41, 2]) }),
    move(free, 'bound', 0.9, [[0, BOUND], [0.45, BOUND2], [0.9, BOUND]], { fps: 80 / 9, loop: true, x: () => ({ eyes: 1.2, curlL: 0.1, curlR: 0.1, roar: 0.6 }) }),
    // ROUND THE POST: the chain taken over his shoulder; then he runs, leant out on the end of it
    move(free, 'gather', 0.8, [[0, null], [0.3, GATHER], [0.6, { ...GATHER, pz: -24, twist: -40 }], [0.8, ROUND, 'in']], { open: true, x: () => ({ eyes: e, curlL: 1, curlR: 1, roar: 0.4 }), as: every([4, 9, 2]) }),
    move(free, 'round', 0.5, [[0, ROUND], [0.125, { ...ROUND, pz: -8 }], [0.25, ROUND2], [0.375, { ...ROUND2, pz: -8 }], [0.5, ROUND]], { fps: 16, loop: true, x: () => ({ eyes: 2, curlL: 0.1, curlR: 0.2, roar: 1 }) }),
  );
  return list.concat([setOffOf(free), haltOf(free, 0)].map((m) => { const s = walkOf2(free), R = (free === 2 ? R2 : restOf(free)) as Posed, back = m.list === 'halt', mix = (a: Posed, b: Posed, k: number): Posed => { const o: Record<string, number> = { ...(a as unknown as Record<string, number>) }; for (const [n, v] of Object.entries(b)) if (typeof v === 'number' && !n.endsWith('In')) o[n] = (o[n] ?? 0) + (v - (o[n] ?? 0)) * k; return o as unknown as Posed; };
    // (free 1's walk says its left hand otherwise than its stand: the stand's by the figure too)
    return quiet({ ...m, ball: undefined, fps: 18, as: (i: number) => (i === 5 ? 4 : i), x: s.x, pose: (t) => (back ? mix(s.pose(t), R, ramp(t, 0, 0.389)) : mix(R, s.pose((t - 0.389 + 2) % 2), ramp(t, 0, 0.389))) }); }));
}
/** HIS END: upright, two steps to the gate; the chains come out of the floor after him, he strains against them; and they lay him down (today's). */
export const DIE = { up: 0.9, walk: 2.4, held: 3.3, long: 5.2 };
function dying(): CaMove {
  const o = dieOf(2), at = 0.86, D0 = DIE.held;
  const m = move(2, 'die', DIE.long, [[0, null], [0.35, { ...GETUP, pz: -26, bend: 34 }], [DIE.up, FREEP], [1.4, STEP2, 'lin'], [1.9, FREEP, 'lin'], [DIE.walk, { ...STEP2, bend: -4 }, 'lin'], [2.56, { ...HELD, px: 8, pitch: 6, bend: -24 }, 'out'], [2.8, HELD], [3.05, { ...HELD, px: 14, bend: 8 }], [D0, { ...HELD, pz: -24 }]], { fps: 10, open: true });
  const pose = m.pose, a = pose(D0) as unknown as Record<string, number>;
  return { ...m, heap: o.heap!.filter((h) => h.at > 0.7).map((h) => ({ ...h, at: Math.max(D0 - 0.1, h.at - at + D0) })),
    pose: (t) => { if (t <= D0) return pose(t); const b = o.pose(t - D0 + at) as unknown as Record<string, number>, k = ramp(t, D0, D0 + 0.16); if (k >= 1) return b as unknown as Posed; const q = { ...b }; for (const n of Object.keys(b)) if (typeof b[n] === 'number' && !n.endsWith('In') && !/^[lr]h/.test(n)) q[n] = (a[n] ?? 0) + (b[n] - (a[n] ?? 0)) * k; return q as unknown as Posed; },
    x: (t) => (t <= D0 ? { eyes: 1.2, curlL: 0.2, curlR: 0.2, roar: t < DIE.walk ? 0.1 : 0.9 } : o.x(t - D0 + at)), as: every([44, 52, 3]) };
}
/** The chains that take him, before they lie over him: out of the floor behind him, tight. */
const heldAlso = (t: number, g: CoFrame): CoFrame['also'] => {
  const k = ramp(t, DIE.walk, DIE.walk + 0.12), off = 1 - ramp(t, DIE.held + 0.05, DIE.held + 0.3);
  if (k <= 0 || off <= 0) return undefined;
  const s = g.s, E: [V3, V3][] = [[collarRing(s), [-132, 4, 2]], [at3(s.handR, [0, 0, 1], -4), [-128, -52, 2]], [at3(s.pelvis, s.hips[0], -9), [-140, 48, 2]], [at3(lerp3(s.shoulderL, s.elbowL, 0.6), [-1, 0, 0], 4), [-104, 84, 2]], [s.heelR, [-138, -18, 2]]];
  return (b, m, eye) => E.forEach(([a, z], i) => { const to = lerp3(z, a, k), pts = Array.from({ length: 16 }, (_, j) => { const q = lerp3(z, to, j / 15); return [q[0], q[1], Math.max(2, q[2])] as V3; }); chainOn(b, `hd${i}`, { iron: m.iron, hot: m.hot }, pts, eye, i ? { dk: -0.3, pitch: 9, long: 12.6, wide: 9, r: 1.7 } : { dk: -0.3, pitch: 15, long: 21.5, wide: 14.5, r: 2.7 }); });
};
const MADE: Partial<Record<Free, CaMove[]>> = {};
export function cfMoves(free: Free): CaMove[] {
  if (!MADE[free]) { MADE[free] = OUTS[free](); for (const m of MADE[free]!) DRAWN.set(`${free}:${m.list}`, m); if (free < 2 && !MADE[(free + 1) as Free]) cfMoves((free + 1) as Free); }
  return MADE[free]!;
}
/** Picture `i` of a move of the new fight. */
export function cfFrame(free: Free, m: CaMove, i: number): CoFrame {
  cfMoves(free);
  const g = caFrame(free, m.list, i), t = i / m.fps;
  const ropes = g.ropes as Record<string, CoRopeAt>;
  delete ropes.ball; delete ropes.stubBall;
  for (const n of Object.keys(g.ropes)) if (n.startsWith('ghost') && m.list === 'cage') delete ropes[n];
  if (free > 0 && g.ropes.stubL) g.ropes.stubL.hot = 1.0;
  const heat = m.list === 'cage' && t < SNAP_AT ? cageHot(t) : 0;
  return { ...g, flat: true, ball: null, x: { ...g.x, post: true, broken: g.free > 0 }, also: m.list === 'die' ? heldAlso(t, g) : heat > 0.1 ? (b, q) => { for (const [y, z] of [[6, 3], [-7, -2], [1, -9]] as const) { const p = at3(g.s.head, g.s.face[0], 12.4, g.s.face[1], y * 0.8, g.s.face[2], z * 0.8); if (heat > 0.5) b.glows.push({ a: p, b: p, r: 14 * heat, k: heat }); if (heat > 0.25) { const c = at3(p, g.s.face[0], 0.4); b.quad(`crk${y}`, q.hot, at3(c, g.s.face[1], 2 * heat, g.s.face[2], 1), at3(c, g.s.face[1], 0.6, g.s.face[2], 1.4), at3(c, g.s.face[1], -2 * heat, g.s.face[2], -1), at3(c, g.s.face[1], -0.6, g.s.face[2], -1.4)); } } } : undefined };
}
/** Where the game's own iron is held in a picture: his collar's ring, his right cuff, his two fists' middle, his back: [tiles before him, tiles to his left, game pixels up] each. */
export function marksOf(g: CoFrame): number[] {
  const s = g.s, T = (p: V3): number[] => [(p[0] / TILE3) * BIG, (p[1] / TILE3) * BIG, (p[2] / 2) * BIG], back = add(at3(lerp3(s.ribs, s.neck, 0.45), s.upper[0], -17), [0, 0, 0]);
  return [...T(collarRing(s)), ...T(s.handR), ...T(lerp3(s.handL, s.handR, 0.5)), ...T(back)].map((v) => Math.round(v * 1000) / 1000);
}
void CA_BONES; void CK; void clamp;
