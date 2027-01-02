// THE MAGE: WHAT SHE DOES BESIDES STANDING AND CASTING (art/first/mage_moves.ts): her casts and her Beam as she goes, ahead, aside and back; her roll; how she is struck and how she falls.
import { about, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { MAGE_BUILD, PACE, RUN, RUN_HOLD, onToes, poseAt as bonesAtRun } from './mage_bones';
import { CASTS, FR, NEXT, POSER, orbNext } from './mage_moves';
import type { K, Move, N, P } from './mage_moves';

const { at, H, F, G, L, R, move, HOME, CALM, BRACE, STORM, HOSE } = POSER;
const D = Math.PI / 180, clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

// ---- AS SHE GOES. Four ways (heroes/kit.gd _way_of): 0 ahead, 1 to her left, 2 back, 3 to her right. Legs and hips are a run's, that way, at the game's own pace; from the waist up she is in the cast:
// her hips turn toward the way she goes as far as her waist lets them, and where the cast turns her farther than that they go with it.
const WAIST = 58, UP: V3 = [0, 0, 1];
interface Step { x: number; z: number; p: number }
/** One foot of a run at `ph` of a turn of it (0: it comes down). */
function stepOf(ph0: number, reach: number, kick: number, period: number, pace: number): Step {
  const ST = 0.38, push = pace * ST * period - reach, ph = ((ph0 % 1) + 1) % 1;
  if (ph < ST) { const u = ph / ST, p = u < 0.22 ? -10 * (1 - u / 0.22) : 42 * ((u - 0.22) / 0.78) ** 2; return { x: reach - (reach + push) * u, z: p > 0 ? onToes(p) : 0, p }; }
  const v = (ph - ST) / (1 - ST), go = v * v * (3 - 2 * v), p = v < 0.25 ? 42 + 26 * (v / 0.25) : Math.max(-10, 68 - 78 * ((v - 0.25) / 0.6));
  return { x: -push + (reach + push) * go, z: kick * Math.sin(Math.PI * v ** 0.72) + onToes(42) * Math.max(0, 1 - v * 3), p };
}
/** The pose `n` on the legs of a run at `ph`, going the way `way`. */
function going(n: N, way: number, ph: number, o: { reach: number; kick: number; period: number; pace: number; sink: number }): N {
  const q = { ...n }, back = way === 2, dir = [0, 90, 180, -90][way], turned = [-6, 42, 0, -42][way], chest = n.yaw + n.twist;
  // (the cast may turn her right round: her hips go round with it, the legs still go their way)
  const rounds = Math.round((chest - turned) / 360) * 0, hips = chest - clamp(chest - turned - rounds, -WAIST, WAIST), at0 = back ? -ph : ph, l = stepOf(at0, o.reach, o.kick, o.period, o.pace), r = stepOf(at0 + 0.5, o.reach, o.kick, o.period, o.pace);
  const go: V3 = about([1, 0, 0], UP, back ? 0 : dir), B = MAGE_BUILD, side = about([0, B.stance - 2.2, 0], UP, hips);
  const swing = 7 * Math.cos(at0 * Math.PI * 2);
  q.yaw = hips - swing; q.twist = chest - q.yaw; q.pitch = n.pitch * 0.55 + (way === 0 ? 7 : way === 2 ? -2 : 3); q.roll = 2.2 * Math.cos((at0 - 0.19) * Math.PI * 2);
  q.px = n.px * 0.25; q.py = n.py * 0.25; q.pz = -o.sink - 1.4 * Math.cos((2 * at0 - 0.38) * Math.PI * 2) + Math.min(0, n.pz + 9) * 0.25;
  // (a foot points between the way she goes and the way her hips look)
  const foot = way === 1 || way === 3 ? hips + (dir - hips) * 0.35 : hips;
  q.lfx = side[0] + go[0] * l.x; q.lfy = side[1] + go[1] * l.x - B.stance; q.lfz = l.z; q.lfp = l.p; q.lft = foot + 3; q.lk = foot + 4; q.lkUp = 0;
  q.rfx = -side[0] + go[0] * r.x; q.rfy = -side[1] + go[1] * r.x + B.stance; q.rfz = r.z; q.rfp = r.p; q.rft = foot - 3; q.rk = foot - 4; q.rkUp = 0;
  // (the air she goes through)
  const w = about([-o.pace, 0, 0], UP, dir);
  q.windX = n.windX + w[0]; q.windY = n.windY + w[1];
  return q;
}
const RUNS = { reach: 15, kick: 9, period: 32 / 60, pace: PACE, sink: 5.4 };
/** Cast `m` as she goes: till picture `n`. */
const asSheGoes = (m: Move, way: number, n: number, after?: Move['after']): Move => ({ name: `${m.name}_walk${way}`, long: (n - 1) * FR, fps: 30, hit: m.hit, next: m.next, after, pose: (t) => going(m.pose(t), way, 0.1 + t / RUNS.period, RUNS) });
const WALKS: Record<string, Move> = {};
for (let way = 0; way < 4; way++) {
  const [a, b, c] = [CASTS.tap1, CASTS.tap2, CASTS.tap3].map((m) => m);
  const one = asSheGoes(a, way, NEXT), two = asSheGoes(b, way, NEXT, () => ({ m: one, f: NEXT - 1 })), three = asSheGoes(c, way, NEXT, () => ({ m: two, f: NEXT - 1 }));
  for (const m of [one, two, three, ...(way % 2 ? [] : [asSheGoes(CASTS.orb, way, 20)])]) WALKS[m.name] = m;
}
for (const m of [asSheGoes(CASTS.ball, 0, NEXT), asSheGoes(CASTS.spear, 0, NEXT + 1)]) WALKS[m.name] = m;
// (and where one follows hard on another, both hands on it already: their first pictures)
for (const m of [...[0, 1, 2, 3].map((w) => asSheGoes(CASTS.tap1_next, w, 5)), asSheGoes(CASTS.ball_next, 0, 5), asSheGoes(CASTS.spear_next, 0, 5), ...[0, 2].map((w) => asSheGoes(orbNext([10, -7, -11]), w, 7))]) WALKS[m.name] = m;

// SHE RUNS ON AND HER LEFT LETS GO OF THE STAFF: one turn of the run, from both hands on it (RUN_HOLD) to the light before her (RUN): the hand comes up and round in ten pictures, then the light kindles.
const runN = (r: typeof RUN, t: number): N => { const { q, more } = bonesAtRun(r, t), p = { ...q, ...more, ...(q.lhIn === 3 ? { grip: q.lhx } : {}) } as P; return move('r', [at(0, p), at(1, p)]).pose(0); };
export const run_off: Move = { name: 'run_off', long: RUN.long - FR, fps: 30, pose: (t) => {
  const a = runN(RUN_HOLD, t), b = runN(RUN, t), u = clamp((t * 30) / 11), k = u * u * (3 - 2 * u), o = {} as N;
  for (const f of Object.keys(b) as (keyof N)[]) o[f] = a[f] + (b[f] - a[f]) * k;
  o.grip = a.grip; o.light = b.light * clamp((t * 30 - 9) / 5);
  return o;
} };

// THE BEAM AS SHE WALKS: the game takes the picture by how far she has gone, backwards as she backs away (godot/scripts/heroes/big/mage.gd PAINTED: one turn of it is 2.576 tiles); `big_walk1` and `big_walk3`
// are to her left and to her right.
const BEAM = { reach: 15, kick: 7, period: 0.8, pace: PACE * 0.7, sink: 9 };
const beamWalk = (way: number): Move => {
  const keys: K[] = [0, 4, 8, 12, 16, 20, 24].map((f) => { const u = (f / 24) * Math.PI * 2, x = -1 + 1.4 * Math.cos(2 * u), z = 1 + 1.2 * Math.sin(2 * u + 0.6); return at(f, BRACE, { px: 3, pitch: 24 + x, pz: -12, faceUp: 10 + 3 * Math.sin(u), mouth: 1, yaw: -24 }, STORM(1 + 0.1 * Math.sin(u)), ...HOSE(13 + x, 41 + z, 1.2 * Math.sin(u), 3 + 1.4 * Math.sin(2 * u))); });
  const m = move('b', keys, { round: true });
  return { name: way ? `big_walk${way}` : 'big_walk', long: 0.8, fps: 30, round: true, pose: (t) => going(m.pose(t), way, t / 0.8, BEAM) };
};
for (const way of [0, 1, 3]) { const m = beamWalk(way); WALKS[m.name] = m; }

// ---- HER ROLL, 13 pictures (godot/scripts/roll.gd: what it takes is the game's): over her left shoulder, the staff stretched out along her, hat in place by nothing but will, hair and tails flung round after
// her; out of it low on her front foot. `hips`: ahead, and over the floor; feet as she is tipped (`own`: ahead of her, to her left, down) or on the floor.
const HIPS = MAGE_BUILD.ankle + MAGE_BUILD.shank + MAGE_BUILD.thigh;
/** Her left hand as she is tipped by `a`: so far before her shoulder, to her left, up along her (it stays by her side and goes over with her). */
const tucked = (a: number, [x, y, z]: V3): P => ({ lhIn: 1, lhx: x * Math.cos(a * D) + z * Math.sin(a * D), lhy: y, lhz: z * Math.cos(a * D) - x * Math.sin(a * D), open: 0, le: -20 });
type Foot = { own: readonly [number, number, number, number] } | { on: readonly [number, number, number] };
function tumbled(f: number, a: number, hips: readonly [number, number], bend: number, face: number, l: Foot, r: Foot, hand: V3, way: readonly [number, number], free: V3, o: P = {}): K {
  const c = Math.cos(a * D), n = Math.sin(a * D), [px, z] = hips;
  const foot = (q: Foot, left: boolean): P => {
    const own = 'own' in q ? q.own : null, on = 'on' in q ? q.on : null, x = own ? px + own[0] * c - own[2] * n : on![0], y = own ? own[1] : on![1], up = own ? z - own[0] * n - own[2] * c - MAGE_BUILD.ankle : on![2] > 0 ? onToes(on![2]) : 0, tip = own ? a + own[3] : on![2] + (a > 180 ? 360 : 0), rise = own ? 58 - a : 0;
    return left ? { lfx: x, lfy: y - MAGE_BUILD.stance, lfz: up, lfp: tip, lft: 4, lk: 4, lkUp: rise } : { rfx: x, rfy: y + MAGE_BUILD.stance, rfz: up, rfp: tip, rft: -6, rk: -6, rkUp: rise };
  };
  return at(f, { px, py: 0, pz: z - HIPS, yaw: -16, twist: -14, pitch: a, bend, side: 0, roll: 0, hunch: 14, shrug: 1, faceTurn: 0, faceTilt: 0, faceUp: face, power: 1.6, light: 0, open: 0, eyes: 0, mouth: 0, windX: -420, windY: 0, windZ: 0, rise: 0 }, foot(l, true), foot(r, false), H(...hand, ...way, 2), tucked(a + bend * 0.7, free), o);
}
export const roll = move('roll', [
  at(0, HOME, { px: 2, pz: -15, pitch: 24, bend: 18 }, H(17, -14, 30, 4, -6), tucked(38, [6, 6, -14])),
  tumbled(1.2, 62, [-4, 31], 8, -30, { own: [2, 4, 32, 50] }, { own: [-12, -4, 32, 50] }, [20, -13, 30], [2, 4], [7, 6, -14]),
  tumbled(2.4, 124, [-4, 33], 36, -170, { own: [10, 4, 25, 40] }, { own: [-3, -4, 32, 46] }, [14, -15, 22], [4, 30], [9, 5, -13]),
  tumbled(3.6, 190, [5, 28], 50, -262, { own: [14, 4, 14, 20] }, { own: [8, -4, 20, 34] }, [10, -17, 21], [20, 50], [10, 4, -12]),
  tumbled(4.8, 250, [9, 14], 54, -318, { own: [12, 4, 19, 10] }, { own: [14, -4, 15, 20] }, [8, -18, 17], [60, 14], [10, 4, -12]),
  tumbled(6, 300, [6, 13], 46, -350, { own: [4, 5, 26, -6] }, { own: [0, -3, 14, 30] }, [6, -19, 17], [120, 0], [9, 4, -12]),
  tumbled(7.2, 338, [1, 21], 38, -364, { on: [-19, 5, 46] }, { on: [25, -6, 0] }, [3, -20, 22], [170, -4], [8, 5, -13]),
  tumbled(8.6, 360, [1, 23], 28, -360, { on: [-22, 6, 40] }, { on: [24, -7, 0] }, [1, -21, 27], [196, -2], [7, 5, -14], { windX: -260 }),
  at(10.4, HOME, { ...L(-18, 2, 0, 16, 46, 30), ...R(18, -3, 0, 0, -6, -8), lkUp: 0, rkUp: 0, pitch: 368, faceUp: -358, lfp: 376, rfp: 360, pz: -13, bend: 14, hunch: 4, shrug: 0.3 }, H(8, -19, 32, 300, -2), tucked(18, [6, 5.5, -14])),
  at(12, HOME, { pitch: 368, faceUp: -357, lfp: 360, rfp: 360 }),
]);

// ---- STRUCK, from before her and from behind: 13 pictures; nobody throws a hero: the foot it lifts comes down where it was. Hat and hair go on after her.
export const struck_f = move('struck_f', [
  at(0, HOME),
  at(1.2, HOME, { px: -9, pz: -9, yaw: -22, twist: -50, pitch: -8, bend: -16, side: 6, faceUp: -12, ...R(14, -2, 3, -10, -8, -8), eyes: 0, windX: -1500, windZ: 200 }, H(-2, -19, 38, -14, -18), F(6, 15, 37, 0)),
  at(3, HOME, { px: -14, pz: -11, yaw: -30, twist: -48, pitch: -14, bend: -24, side: 2, faceUp: 32, faceTilt: 14, ...R(8, -1, 8, -22, -10, -8), mouth: 0.8, light: 0, windX: -700, windZ: 200 }, H(-10, -23, 44, -30, 20), F(4, 19, 42, 0)),
  at(5, HOME, { px: -13, pz: -12, yaw: -26, twist: -46, pitch: -9, bend: -14, side: 4, faceUp: 20, faceTilt: 8, ...R(9, -1, 5, -14, -10, -8), mouth: 0.4, light: 0 }, CALM, H(-6, -22, 42, -24, 12), F(4, 18, 39, 0)),
  at(7.5, HOME, { px: -3, pz: -13, pitch: 14, bend: 16, side: 2, faceUp: -6, light: 0 }, CALM, H(10, -15, 30, 0, -12), F(11, 12, 31, 0)),
  at(10, HOME, { px: -4, pz: -10.5, pitch: 11, bend: 9, light: 0.3 }),
  at(12, HOME),
]);
export const struck_b = move('struck_b', [
  at(0, HOME),
  at(1.2, HOME, { px: 3, pz: -10, pitch: 2, bend: -18, faceUp: 26, ...L(-13, 2.5, 5, 40, 40, 26), windX: 300, windZ: 300 }, H(6, -20, 38, 10, 14), F(18, 15.5, 36.5, 0)),
  at(3, HOME, { px: 9, pz: -14, yaw: 4, twist: -30, pitch: 10, bend: -24, faceUp: 44, faceTilt: -12, ...L(-4, 2, 8, 54, 30, 20), mouth: 0.8, light: 0, windX: -500, windZ: 200 }, H(12, -24, 46, 14, 34), F(15, 20, 38, 0)),
  at(5, HOME, { px: 6, pz: -19, pitch: 22, bend: 22, faceUp: -18, ...L(-6, 2, 5, 46, 34, 24), light: 0, windX: -700 }, H(20, -17, 28, 4, -14), F(21, 13, 27, 0)),
  at(8, HOME, { px: -1, pz: -14, pitch: 16, bend: 14, faceUp: -6, ...L(-13, 2.5, 4, 26, 42, 28), light: 0, windX: -500 }, H(13, -15, 31, 2, -10), F(14, 11, 29, 0)),
  at(12, HOME),
]);

// ---- SHE FALLS, 31 pictures at 15 a second: it takes her from before; she goes back on her heels, arms flung wide, turns half round and looks for her footing; the knees go; she comes down on her back with
// her hair under her, the staff rolls out of her open hand; the light in it runs down and is gone.
const DOWN: P = { ...L(28, 4, 1, 0, 14, 20), ...R(33, -7, 1, 0, -20, -14), lfp: -62, rfp: -70, lkUp: 50, rkUp: 62, px: -4, py: 0, pz: 5.6 - HIPS, yaw: -6, twist: 0, pitch: -84, bend: -2, side: 4, faceTurn: 10, faceUp: 78, faceTilt: 8, light: 0, eyes: 0, mouth: 0, windX: 0, windY: 0, windZ: 0, rise: 0 };
export const fall = move('fall', [
  at(0, HOME),
  at(2, HOME, { px: -11, pz: -8, yaw: -20, twist: -40, pitch: -12, bend: -22, faceUp: 20, ...R(10, -2, 7, -20, -8, -8), mouth: 0.9, light: 0, power: 1.4, windX: -1600, windZ: 300 }, H(-4, -25, 48, -40, 30), F(3, 17, 40, 0)),
  at(7, HOME, { px: -15, pz: -7, yaw: -34, twist: -30, pitch: -14, bend: -18, side: -6, faceUp: 24, faceTilt: -12, ...L(-26, 3, 3, 10, 40, 30), ...R(6, -3, 0, 0, -26, -20), mouth: 0.5, light: 0, power: 1.8 }, CALM, H(-8, -28, 54, -60, 44), F(-4, 21, 42, 0)),
  at(13, HOME, { px: -12, pz: -17, yaw: -20, twist: -16, pitch: 4, bend: 10, side: 6, faceUp: -10, faceTilt: 10, ...L(-22, 3, 0, 30, 36, 26), ...R(10, -3, 0, 0, -20, -16), light: 0, power: 0.9 }, CALM, H(4, -25, 42, -20, 50), F(0, 19, 31, 0)),
  at(19, DOWN, { ...L(14, 4, 0, 0, 14, 16), ...R(18, -5, 0, 0, -18, -14), lfp: 0, rfp: 0, lkUp: 30, rkUp: 34, px: -14, pz: 15 - HIPS, pitch: -26, bend: -10, faceUp: 6, power: 1.2 }, CALM, H(-4, -27, 34, -14, 20), F(-12, 24, 26, 0)),
  at(23, DOWN, { px: -6, pz: 7 - HIPS, pitch: -74, faceUp: 60, power: 1, mouth: 0.5 }, H(-20, -25, 9, -8, 4), F(-26, 24, 11, 0)),
  at(25.5, DOWN, { px: -5, pz: 7.4 - HIPS, pitch: -78, bend: 4, faceUp: 66, power: 0.9 }, H(-19, -26, 7, -6, 2), F(-28, 25, 7, 0)),
  at(29, DOWN, { power: 0.7 }, H(-18, -27, 2.4, -6, 0), F(-28, 25, 3, 0)),
  at(40, DOWN, { faceTurn: 24, power: 0.35 }, H(-18, -27, 2.4, -6, 0), F(-28, 25, 3, 0)),
  at(50, DOWN, { faceTurn: 30, power: 0 }, H(-18, -27, 2.4, -6, 0), F(-28, 25, 3, 0)),
  at(60, DOWN, { faceTurn: 30, power: 0 }, H(-18, -27, 2.4, -6, 0), F(-28, 25, 3, 0)),
], { fps: 15 });

/** All she does, by the names the game knows (tools/first/bake.ts says them; `nova`, `ball`, `spear` and `big_walk1`, `big_walk3` are her own: godot/scripts/first/mage.gd). */
export const MOVES: Record<string, Move> = { ...CASTS, ...WALKS, run_off, roll, struck_f, struck_b, fall };
void sub; void G;
