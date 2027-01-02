// HOW THE WARRIOR DRAWN LARGE STANDS, RUNS AND STRIKES (art/warrior_first.ts paints him; tools/warrior_first_bake.ts bakes him). Lengths are his own, 72 to
// his crown. WHEN things happen is today's to the picture (art/warrior_moves_anew.ts, godot/scripts/warrior_moves.gd): a turn of the run in 15 pictures,
// every blow landing on the tenth, 43, 43 and 30 pictures long, the rules' step given back in the first four. What is new is every pose.
//   THE STAND   the rear stance: side on, the left shoulder first, both hands low at his right hip, the blade trailing behind him
//   THE RUN     the game's own gait (“Just make him move like he used to.”), its angles as they are, its lengths his
//   THE CHAIN   three blows, each begun where the last one ended, round his body:
//     ONE    THE MOW        out of the tail guard, level, from behind his right hip through everything before him and round behind his left side
//     TWO    THE BACKHAND   out of that twist, a passing step, from low behind his left, rising across and up over his right shoulder
//     THREE  THE CLEAVER    from up there: both feet off the floor, all of him behind it, from high right down through to low left; it drags him round, he
//                           catches it, and wrenches it back into his guard. (It never strikes the floor: that is the maul's.)
import { TUNE } from '../game/defs';
import { Hung } from './first_cloth';
import { KNIGHT_RUN3, KNIGHT_TOWN_RUN3, UNITS_PER_TILE } from './moves3';
import { WU_TOWN_SHOD_REST } from './warrior_up_moves';
import { FLAPS, WF_BODY, WF_SWORD, clothNow, hangCoat, swordOf } from './warrior_first';
import type { Coat, FirstAround } from './warrior_first';
import type { Span } from './first_sweep';
import { bonesAt, solve, standing } from './skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from './skeleton';

const B0 = WF_BODY, FR = 1 / 30, D = Math.PI / 180;
/** From today's 58 to 72. */
export const K = 72 / 58;
type P = Partial<Bones>;

/** His guard: a bull about to go: low on a long stand, the back leg straight behind him on the ball of its foot, side on, the head down behind the great shoulder, the right shoulder low at the
 *  hilt, the blade trailing out behind him a little to his left, so that from either side of him one sees both his feet and the whole of the steel. */
export const WF_REST: Bones = {
  ...standing(B0),
  px: 1, pz: -10.8, yaw: -38, pitch: 7, twist: -25, bend: 9, side: 10, hunch: 4, shrug: 1,
  faceTurn: 2, faceUp: 1, faceTilt: 0,
  rhIn: 2, rhx: 1, rhy: -17.2, rhz: 27, re: 6, lhIn: 3, lhx: -8.2, lhy: 0, lhz: 0, le: 10,
  lfx: 26.4, lfy: 7, lft: 8, lk: 16, rfx: -28.5, rfy: -3, rfz: 3.75, rfp: 34, rft: -44, rk: -14,
  wAz: 167, wEl: -16, wRoll: 0,
};
const R = WF_REST;

/** A foot on its toes: how much higher its ankle is. */
const onToes = (deg: number): number => { const a = deg * D; return B0.ball * Math.sin(a) + B0.ankle * Math.cos(a) - B0.ankle; };
/** The hilt where it is on the figure's own floor; the blade's way: round (degrees to his left) and up. */
const hold = (x: number, y: number, z: number, az: number, el: number): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el });
const L = (x: number, y: number, z = 0, toes = 0, turn = 8, knee = 8): P => ({ lfx: x, lfy: y, lfz: z + (toes > 0 ? onToes(toes) : 0), lfp: toes, lft: turn, lk: knee });
const Q = (x: number, y: number, z = 0, toes = 0, turn = -44, knee = -32): P => ({ rfx: x, rfy: y, rfz: z + (toes > 0 ? onToes(toes) : 0), rfp: toes, rft: turn, rk: knee });
const at = (f: number, ...p: P[]): Key3 => ({ at: f * FR, pose: Object.assign({}, ...p) as P });

const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'wAz', 'wEl', 'wRoll', 'out'] as const;
/** Keys laid on one smooth curve that never overshoots (a key is reached exactly; nothing turns back between two that go on). His hilt on the floor's measure throughout. */
function flow(keys: readonly Key3[], step = FR / 2): Key3[] {
  const pose = keys.map((k) => ({ ...R, ...k.pose }) as Bones & Record<string, number>), T = keys.map((k) => k.at), n = pose.length, tan: Record<string, number[]> = {};
  for (const f of FIELDS) {
    const y = pose.map((p) => (p[f] as number) ?? 0), d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, T[i + 1] - T[i]));
    const m = y.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], r = a * a + b * b;
      if (r > 9) { const t = 3 / Math.sqrt(r); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    tan[f] = m;
  }
  const out: Key3[] = [], end = T[n - 1], N = Math.round(end / step);
  for (let j = 0; j <= N; j++) {
    const t = Math.min(end, j * step);
    let i = 0;
    while (i < n - 2 && t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = h > 0 ? (t - T[i]) / h : 0, a = 2 * u ** 3 - 3 * u ** 2 + 1, b = u ** 3 - 2 * u ** 2 + u, c = -2 * u ** 3 + 3 * u ** 2, e = u ** 3 - u ** 2, p: Record<string, number> = {};
    for (const f of FIELDS) p[f] = a * ((pose[i][f] as number) ?? 0) + b * h * tan[f][i] + c * ((pose[i + 1][f] as number) ?? 0) + e * h * tan[f][i + 1];
    out.push({ at: t, ease: 'lin', pose: { ...p, rhIn: pose[i].rhIn, lhIn: pose[i].lhIn } as P });
  }
  return out;
}

/** A move: its keys, how many pictures at how many a second, whether it goes round, when it lands (a picture). */
export interface WfMove { name: string; keys: readonly Key3[]; n: number; fps: number; loop?: boolean; hit?: number; /** the air he moves through (lengths a second), the same all along or by the time gone by */ wind?: V3 | ((t: number) => V3); /** how far the game has carried him at a picture, in his lengths */ way?: (f: number) => number; /** the pictures its sweep is seen in */ swept?: readonly [number, number]; /** the rules' step given back in its first four pictures */ stepped?: boolean; /** in town: the sword on his back, his arms folded or loose */ away?: 'folded' | 'loose'; /** how he stands as his coat is first hung on him (a flap may fall to either side of a thigh) */ hung?: P; /** what else the painter is told at a picture (his light, his sword out of his hands) */ more?: (f: number) => Partial<FirstAround> }
/** ALL THE PAINTER IS TOLD at a picture of a move, but the scarf: paintFirst(skeletonAt(m, f, m.fps), side, aroundAt(m, f, coats)), `coats` as drape(m) gives them. */
export const aroundAt = (m: WfMove, f: number, coats: readonly Coat[]): FirstAround => ({ coat: coats[f % m.n], ...(m.away ? { away: m.away } : {}), ...m.more?.(f) });

// --- STANDING: two breaths, deep ones, the shoulders rising with them; his weight goes over and back; the point stirs; once in the round his chin comes up
const stand: WfMove = {
  // (his coat falls as it always has, the front leg at its full stretch; then he sinks the last inch and both his soles lie on the floor)
  name: 'stand', n: 60, fps: 30, loop: true, wind: [-46, 8, 4], hung: { lfx: 29, pz: -9.6 },
  keys: flow([
    at(0), at(13, { pz: R.pz - 1.8, bend: R.bend + 3.4, hunch: 10, wEl: R.wEl + 3, rhz: R.rhz - 1.2, faceUp: 0 }), at(28, { px: 1.4, py: 1.2, pz: R.pz + 0.2, yaw: R.yaw + 4, twist: R.twist - 4, bend: R.bend - 1.6, side: R.side - 2, hunch: 4, wEl: R.wEl - 2, wAz: R.wAz + 3, rhz: R.rhz + 0.8, faceUp: 4 }),
    at(41, { px: 0.6, py: 0.8, pz: R.pz - 1.6, bend: R.bend + 3, hunch: 10, faceTurn: -10, faceUp: 6, wRoll: 6, wAz: R.wAz - 3, wEl: R.wEl + 4 }), at(50, { px: -0.8, pz: R.pz - 0.8, faceTurn: -5, faceUp: 3, bend: R.bend + 0.6, wRoll: 3 }), at(60),
  ]),
};

// --- RUNNING: the game's own gait, key for key: its angles, and its lengths by his size; bent a little further into it, the great shoulder first
const LONG = ['pz', 'lfx', 'lfy', 'lfz', 'rfx', 'rfy', 'rfz'] as const;
const running: WfMove = {
  name: 'run', n: 15, fps: 30, loop: true, wind: [-104, 0, 0],
  keys: KNIGHT_RUN3.motion.keys.map((k) => {
    const q = k.pose as Record<string, number>, p: Record<string, number> = { ...q };
    for (const f of LONG) p[f] = (q[f] ?? 0) * K;
    const swing = (q.rhx - 6.2) / 1.2;
    return { at: k.at, ease: 'lin' as const, pose: { ...p, pz: p.pz + 1.2, lfx: p.lfx * 1.12, rfx: p.rfx * 1.12, pitch: 19, bend: q.bend + 4, hunch: 8, side: 9, faceUp: 6, yaw: q.yaw - 12, twist: q.twist - 20,
      rhIn: 0, rhx: 9.5 + swing * 1.6, rhy: 4.4, rhz: -18.5, lhIn: 3, lhx: -8.2, lhy: 0, lhz: 0, wAz: 173 + swing * 5, wEl: -13 + 4 * Math.cos(((k.at / 0.25) % 1) * Math.PI * 2) } as unknown as P };
  }),
};

// --- IN TOWN: the game's own stance and run there (“Nothing about town needed to change.”), by his size: the great sword on his back, his arms folded, his feet apart, his head up; he
// breathes, his weight goes over from the one leg to the other, he looks along the street. Running, his arms swing loose.
const T0 = WU_TOWN_SHOD_REST as unknown as Record<string, number>, TALL = ['px', 'py', 'pz', 'lfx', 'lfy', 'lfz', 'rfx', 'rfy', 'rfz', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz'] as const;
const grown = (p: Record<string, number>): Record<string, number> => { const q = { ...p }; for (const f of TALL) if (q[f] !== undefined) q[f] *= K; return q; };
export const WF_TOWN: Bones = { ...standing(B0), ...grown(Object.fromEntries(Object.entries(T0))), pz: (T0.pz ?? 0) * K - 1.2 } as unknown as Bones;
const inTown = (keys: readonly Key3[]): Key3[] => flow(keys.map((k) => ({ ...k, pose: { ...WF_TOWN, ...k.pose } })));
const W = WF_TOWN;
const town: WfMove = {
  name: 'town', n: 90, fps: 30, loop: true, wind: [-20, 6, 2], away: 'folded',
  keys: inTown([
    at(0), at(20, { pz: W.pz - 0.7, bend: W.bend + 2, hunch: 2 }), at(42, { py: W.py + 1.2, yaw: W.yaw + 3, twist: W.twist - 2, side: W.side + 1, faceTurn: 10, faceUp: 4 }),
    at(64, { py: W.py + 0.9, pz: W.pz - 0.7, bend: W.bend + 2, hunch: 2, faceTurn: 14 }), at(90),
  ]),
};
const townrun: WfMove = {
  name: 'townrun', n: 15, fps: 30, loop: true, wind: [-104, 0, 0], away: 'loose',
  keys: KNIGHT_TOWN_RUN3.motion.keys.map((k) => { const p = grown({ ...(k.pose as unknown as Record<string, number>) }); return { at: k.at, ease: 'lin' as const, pose: { ...p, lfx: p.lfx * 1.12, rfx: p.rfx * 1.12 } as unknown as P }; }),
};

// --- THE ROLL, over his left shoulder: 13 pictures in 0.54 s, the first of them left out by the game (godot/scripts/free_roll.gd: 2.4 tiles in 0.38 s, quick at first and slowing, and
// then up). He turns as far as the floor goes by under him, so that nothing slides: one long line from his left hand to the point of the sword as he dives; on his shoulder with the legs flung
// up behind and the sword over him like a mast; a ball on his back; the sword down before him and round along the floor to his right; out on his right knee, his left foot down far ahead, and
// low out of that into his guard, where both feet already stand.
const ROLL = { secs: 0.38, up: 0.16, far: 4.6 * 0.54 * 0.95 * UNITS_PER_TILE } as const;
const ROLL_FPS = 12 / (ROLL.secs + ROLL.up);
/** How far the game has carried him at a picture, in his own lengths (dots). */
export const rolledTo = (f: number): number => { const k = Math.max(0, Math.min(1, (f - 0.5) / ROLL_FPS / ROLL.secs)); return ROLL.far * (1 - (1 - k) * (1 - k)); };
interface Tumble { f: number; /** his hips tipped over forward so far */ a: number; yaw?: number; twist?: number; bend: number; hunch?: number; side?: number; /** his hips: ahead, and over the floor */ hips: readonly [number, number]; /** an ankle: on the floor's measure, or `own`: ahead of him, to his left, down, as he is tipped; the foot's tip */ l: Foot; r: Foot; /** his face up */ face: number; hand: V3; /** the sword's way: round, and up */ way: readonly [number, number]; /** his left hand: a place, or on the grip */ free?: V3 }
type Foot = { own: readonly [number, number, number, number] } | { on: readonly [number, number, number]; turn?: number; knee?: number };
const TUMBLE: readonly Tumble[] = [
  { f: 1, a: 66, yaw: -42, twist: -26, bend: 4, side: 4, hips: [-8, 30], l: { own: [2, 4, 33, 50] }, r: { own: [-14, -4, 32, 50] }, face: -34, hand: [-6, -20, 34], way: [172, 8], free: [32, 9, 13] },
  { f: 2, a: 122, yaw: -40, twist: -16, bend: 38, hunch: 18, hips: [-6, 33.5], l: { own: [10, 4, 26, 40] }, r: { own: [-4, -4, 33, 46] }, face: -176, hand: [-8, -19, 24], way: [175, 62], free: [16, 10, 3] },
  { f: 3, a: 180, yaw: -36, twist: -10, bend: 52, hunch: 22, hips: [4, 29.3], l: { own: [14, 4, 14, 20] }, r: { own: [8, -4, 21, 34] }, face: -255, hand: [4, -20, 22], way: [-5, 60], free: [-6, 6, 20] },
  { f: 4, a: 232, yaw: -34, twist: -10, bend: 56, hunch: 22, hips: [9, 15.5], l: { own: [12, 4, 20, 10] }, r: { own: [14, -4, 16, 20] }, face: -308, hand: [2, -19, 16], way: [-12, -6], free: [-4, 8, 26] },
  { f: 5, a: 280, yaw: -32, twist: -12, bend: 50, hunch: 16, hips: [8, 10], l: { own: [2, 5, 28, -10] }, r: { own: [-3, -2, 12, 30] }, face: -345, hand: [6, -20, 15], way: [-50, -9], free: [6, 4, 26] },
  { f: 6, a: 322, yaw: -30, twist: -14, bend: 44, hunch: 10, hips: [-1, 22.6], l: { on: [31, 6, 5], turn: 10 }, r: { on: [-17, -3, 50] }, face: -368, hand: [-1, -20, 22], way: [-95, -11], free: [8, -8, 26] },
  { f: 7, a: 346, yaw: -32, twist: -18, bend: 38, hunch: 8, hips: [4, 20.6], l: { on: [31.3, 7, 0] }, r: { on: [-23.3, -3, 50] }, face: -362, hand: [-1, -19, 22], way: [-140, -12] },
  { f: 8, a: 360, yaw: -35, twist: -22, bend: 30, side: 4, hunch: 6, hips: [4, 21], l: { on: [27.6, 7, 0] }, r: { on: [-27, -3, 44] }, face: -360, hand: [0, -18, 23], way: [-170, -13] },
  { f: 9, a: 366, yaw: -37, twist: -24, bend: 25, side: 7, hunch: 5, hips: [3.5, 23.5], l: { on: [26.4, 7, 0] }, r: { on: [-28.2, -3, 40] }, face: -359, hand: [1, -17.5, 24], way: [-186, -15] },
  { f: 10, a: 368, yaw: -38, twist: -25, bend: 17, side: 9, hunch: 4, hips: [2.4, 26], l: { on: [26.4, 7, 0] }, r: { on: [-28.5, -3, 36] }, face: -359, hand: [1, -17.2, 25.6], way: [-192, -16] },
  { f: 11, a: 367.4, yaw: -38, twist: -25, bend: 11, side: 10, hunch: 4, hips: [1.4, 27.8], l: { on: [26.4, 7, 0] }, r: { on: [-28.5, -3, 34] }, face: -359, hand: [1, -17.2, 26.6], way: [-193, -16] },
];
const HIPS = B0.ankle + B0.shank + B0.thigh;
/** A place in his hands' measure made the floor's own (a key that follows may hold otherwise). */
const inHand = (p: P): P => { const s = solve(B0, { ...R, ...p } as Posed); return { ...p, rhIn: 2, rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2], lhIn: 2, lhx: s.handL[0], lhy: s.handL[1], lhz: s.handL[2] }; };
function tumbled(q: Tumble): P {
  const c = Math.cos(q.a * D), n = Math.sin(q.a * D), [px, z] = q.hips;
  const foot = (o: Foot, S: 'l' | 'r'): P => {
    const K1 = S === 'l' ? 8 : -14, own = 'own' in o ? o.own : null, on = 'on' in o ? o : null;
    const x = own ? px + own[0] * c - own[2] * n : on!.on[0], y = own ? own[1] : on!.on[1], up = own ? z - own[0] * n - own[2] * c - B0.ankle : on!.on[2] > 12 ? onToes(on!.on[2]) : on!.on[2], tip = own ? q.a + own[3] : (on!.on[2] > 12 ? on!.on[2] : -on!.on[2] * 3) + (q.a > 180 ? 360 : 0);
    const turn = own ? 0 : on!.turn ?? (S === 'l' ? 8 : -44), knee = own ? K1 : on!.knee ?? (S === 'l' ? 16 : -14), rise = own ? 58 - q.a : S === 'l' ? 0 : 0;
    return S === 'l' ? { lfx: x, lfy: y, lfz: up, lfp: tip, lft: turn, lk: knee, lkUp: rise } : { rfx: x, rfy: y, rfz: up, rfp: tip, rft: turn, rk: knee, rkUp: rise };
  };
  return inHand({
    px, py: 0, pz: z - HIPS, yaw: q.yaw ?? -38, twist: q.twist ?? -25, pitch: q.a, bend: q.bend, side: q.side ?? 0, hunch: q.hunch ?? 0, shrug: 1, roll: 0, faceTurn: 0, faceTilt: 0, faceUp: q.face,
    ...foot(q.l, 'l'), ...foot(q.r, 'r'), rhIn: 2, rhx: q.hand[0], rhy: q.hand[1], rhz: q.hand[2], wAz: q.way[0], wEl: q.way[1], ...(q.free ? { lhIn: 2 as const, lhx: q.free[0], lhy: q.free[1], lhz: q.free[2] } : {}),
  });
}
const roll: WfMove = {
  name: 'roll', n: 13, fps: ROLL_FPS, way: rolledTo,
  wind: (t) => [-(2 * ROLL.far / ROLL.secs) * Math.max(0, 1 - t / ROLL.secs) * 0.8, 0, 0],
  keys: [
    { at: 0, ease: 'lin' as const, pose: inHand({ pz: -14, pitch: 24, bend: 20, px: 4, faceUp: -4, wEl: -6 }) },
    ...TUMBLE.map((q): Key3 => ({ at: q.f / ROLL_FPS, ease: 'lin' as const, pose: tumbled(q) })),
    { at: 12 / ROLL_FPS, ease: 'lin' as const, pose: inHand({ pitch: 367, faceUp: -359, wAz: -193 }) },
  ],
};

// --- STRUCK, from before him and from behind: 13 pictures each. He takes it where he stands (nobody throws a hero): the foot it lifts comes down where it was. The body first, the head last.
const FORE = (x: number, y: number, z: number, tip = 0): P => ({ lfx: x, lfy: y, lfz: z, lfp: tip }), REAR = (x: number, y: number, z: number, tip = 0): P => ({ rfx: x, rfy: y, rfz: z, rfp: tip });
const struckF: WfMove = {
  name: 'struck_f', n: 13, fps: 30, wind: [0, 0, 0],
  keys: flow([
    at(0),
    at(1, { px: -4, pz: -9.4, yaw: -46, twist: -33, pitch: 0, bend: -6, side: 6, faceUp: -16, wEl: -20, ...FORE(27, 7, 1.5, -8), ...REAR(-28.5, -3, 1.6, 14) }, { rhx: -4, rhz: 29 }),
    at(2.6, { px: -11, pz: -11.6, yaw: -58, twist: -43, pitch: -11, bend: -23, side: 2, hunch: -4, faceUp: 40, faceTilt: 13, faceTurn: -8, ...FORE(19, 8, 6.5, -24), ...REAR(-28.5, -3, 0, 0) }, hold(-12, -16.5, 35, 158, -28)),
    at(4.2, { px: -12.4, pz: -13.4, yaw: -57, twist: -42, pitch: -10, bend: -19, side: 2, hunch: -2, faceUp: 32, faceTilt: 10, faceTurn: -6, ...FORE(18, 8, 5, -20), ...REAR(-28.5, -3, 0, 0) }, hold(-13, -16.5, 32, 158, -26)),
    at(6.4, { px: -6, pz: -13, yaw: -45, twist: -31, pitch: 2, bend: 1, side: 7, hunch: 4, faceUp: 6, ...FORE(25, 7, 3.4, -8), ...REAR(-28.5, -3, 0.6, 8) }, hold(-6, -17, 26, 164, -17)),
    at(8, { ...FORE(26.4, 7, 0), px: 3, pz: -13, yaw: -31, twist: -17, pitch: 12, bend: 21, side: 8, hunch: 12, faceUp: -8, faceTurn: 4 }, hold(3, -18, 22, 170, -11)),
    at(10, { ...FORE(26.4, 7, 0), px: 2, pz: -11, yaw: -35, twist: -22, pitch: 9, bend: 14, hunch: 8, faceUp: -2 }, hold(1.6, -17.4, 25, 168, -14)),
    at(12),
  ]),
};
/** His left hand lets go of the grip for a while: at each of `by` [a picture, how far off the grip (0 to 1), where to], one smooth way through them. */
function letGo(keys: readonly Key3[], by: readonly (readonly [number, number, V3])[]): Key3[] {
  return keys.map((k) => {
    const f = k.at / FR, i = Math.max(0, Math.min(by.length - 2, by.findIndex((_, j) => j === by.length - 1 || f < by[j + 1][0]))), a = by[i], b = by[i + 1], u = Math.max(0, Math.min(1, (f - a[0]) / (b[0] - a[0]))), e = u * u * (3 - 2 * u), w = a[1] + (b[1] - a[1]) * e;
    if (w <= 0) return k;
    const s = solve(B0, { ...R, ...k.pose } as Posed), h = [0, 1, 2].map((x) => s.handL[x] + (a[2][x] + (b[2][x] - a[2][x]) * e - s.handL[x]) * w);
    return { ...k, pose: { ...k.pose, lhIn: 2, lhx: h[0], lhy: h[1], lhz: h[2] } as P };
  });
}
const struckB: WfMove = {
  name: 'struck_b', n: 13, fps: 30, wind: [0, 0, 0],
  keys: letGo(flow([
    at(0),
    at(1, { ...FORE(26.4, 7, 0), px: 6, pz: -11, yaw: -31, twist: -17, pitch: 4, bend: -15, side: 6, hunch: -2, faceUp: 28, ...REAR(-26, -3, 6, 44) }, { rhx: -2, rhz: 29 }),
    at(2.6, { ...FORE(26.4, 7, 0), px: 14, pz: -15.4, yaw: -22, twist: -8, pitch: 8, bend: -27, side: 0, hunch: -8, faceUp: 58, faceTilt: -12, ...REAR(-16, -3, 9, 62) }, hold(-2, -19.5, 32, 176, -22)),
    at(4.6, { ...FORE(26.4, 7, 0), px: 7, pz: -19, yaw: -24, twist: -12, pitch: 18, bend: 22, side: 4, hunch: 12, faceUp: -28, faceTilt: -4, ...REAR(-18, -3, 6, 50) }, hold(3, -20, 21, 176, -7)),
    at(7, { ...FORE(26.4, 7, 0), px: 4.6, pz: -15.4, yaw: -34, twist: -24, pitch: 12, bend: 16, side: 8, hunch: 10, faceUp: -8, faceTurn: -44, ...REAR(-25, -3, 6, 42) }, hold(2, -18.4, 23.5, 171, -11)),
    at(9, { ...FORE(26.4, 7, 0), px: 3, pz: -11.4, yaw: -39, twist: -27, pitch: 9, bend: 12, hunch: 6, faceUp: -2, faceTurn: -20 }, hold(1.6, -17.4, 25.4, 168, -14)),
    at(12),
  ]), [[0.6, 0, [30, 18, 34]], [2.4, 1, [36, 22, 42]], [4.6, 1, [33, 14, 22]], [6.4, 0.6, [20, 2, 24]], [8.2, 0, [10, -8, 26]]]),
};

// --- HIS FALL, 75 pictures: never on his knees and never on his face. The blow throws him back and spins him right round to his own trailing blade; he hoists the hilt over his head and drives it
// into the floor; he hangs on it, sinking; his left hand slips, and he reels off it a step backwards, the right hand last to let go; he drops, and lies flat on his back, that arm still out towards
// the sword; the light behind his slit goes out. He lies by picture 45 of the 75 (the game plays them over 1.55 s and stops the world 1.03 s after the blow that killed him:
// godot/scripts/first/whole.gd --plan=falls). THE SWORD STANDS CLEAR OF HIM, grass between the two from every one of the eight sides: his feet, where he is slimmest, are towards it, a good step
// off, and he lies between two of the ways he is looked at (24 degrees), never along one.
const DRIVEN: V3 = [-46, 0, 47.6];
const fall: WfMove = (() => {
  const [gx, gy, gz] = DRIVEN, own = B0.stance;
  const feet = (l: V3, r: V3, turn: number, tips: readonly [number, number] = [0, 0]): P => ({ lfx: l[0], lfy: l[1] - own, lfz: l[2] + (tips[0] > 0 ? onToes(tips[0]) : 0), lfp: tips[0], lft: turn + 12, lk: turn + 12, rfx: r[0], rfy: r[1] + own, rfz: r[2] + (tips[1] > 0 ? onToes(tips[1]) : 0), rfp: tips[1], rft: turn - 12, rk: turn - 12 });
  // (the blade a little turned, so that its guard is not at its broadest where he lies nearest to it)
  const TURN = 14;
  const grip = (z = gz, el = -90): P => ({ ...hold(gx, gy, z, -180, el), wRoll: 90 - TURN });
  // (hung on it: from here his hips only go down)
  const hang: P = { ...feet([gx + 17, -11, 0], [gx + 27, 10, 0], -184, [8, 30]), px: gx + 20.6, pz: -11, yaw: -180, twist: 0, pitch: -6, bend: -16, side: 0, hunch: 8, faceTurn: -180, faceUp: -30, ...grip() };
  const R1 = (x: number, y: number, z: number): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z }), sword: P = { wAz: -180, wEl: -90, wRoll: 90 - TURN };
  // (off it: so far from the sword along the line he falls on, and so far to the left of that line)
  const LINE = 24 * D, off = (far: number, left = 0): readonly [number, number] => [gx + far * Math.cos(LINE) + left * Math.sin(LINE), gy + far * Math.sin(LINE) - left * Math.cos(LINE)];
  const hips = (far: number, z: number, left = 0): P => { const [x, y] = off(far, left); return { px: x, py: y, pz: z }; };
  const soles = (l: readonly [number, number, number, number], r: readonly [number, number, number, number], turn = -158): P => { const a = off(l[0], l[1]), b = off(r[0], r[1]); return { lfx: a[0], lfy: a[1] - own, lfz: l[2] + (l[3] > 0 ? onToes(l[3]) : 0), lfp: l[3], lft: turn + 10, lk: turn + 8, rfx: b[0], rfy: b[1] + own, rfz: r[2] + (r[3] > 0 ? onToes(r[3]) : 0), rfp: r[3], rft: turn - 14, rk: turn - 10 }; };
  const hand = (far: number, left: number, z: number): P => { const [x, y] = off(far, left); return R1(x, y, z); }, palm = (far: number, left: number, z: number): V3 => { const [x, y] = off(far, left); return [x, y, z]; };
  const FLAT: P = { ...sword, ...hips(99, -29.6), yaw: -158, pitch: 87, roll: 0, twist: 4, bend: 3, side: -2, le: -88, hunch: 2, shrug: 0, faceTurn: -112, faceUp: 42, faceTilt: 0, ...soles([67, 5, 1.5, -48], [69, -4, 1.5, -52]), lkUp: 60, rkUp: 70, ...hand(94, -16, 2.4) };
  const keys = letGo(flow([
    at(0, { wAz: -193 }),
    at(1, { px: -4, pz: -9.4, yaw: -48, twist: -34, pitch: 0, bend: -8, faceUp: -14, ...FORE(27, 7, 1.5, -8), ...REAR(-28.5, -3, 1.6, 14) }, hold(-4, -17, 30, -194, -20)),
    at(3, { px: -15, pz: -11, yaw: -66, twist: -46, pitch: -12, bend: -24, side: 2, faceUp: 38, faceTilt: 12, faceTurn: -20, ...FORE(17, 8, 8, -22), ...REAR(-28.5, -3, 0, 0) }, hold(-17, -17, 36, -194, -27)),
    // (it spins him, and he goes back before it: the left foot is carried across)
    at(6, { px: -23, pz: -10, yaw: -108, twist: -38, pitch: -5, bend: -6, side: 5, faceTurn: -92, faceUp: 6, lfx: -4, lfy: 0, lfz: 5, lfp: 6, lft: -80, lk: -78, rfx: -28, rfy: 4, rfz: 2.2, rfp: 24, rft: -116, rk: -112 }, hold(-33, -15, 47, -189, -36), { wRoll: 30 }),
    at(9, { ...feet([gx + 17, -11.2, 0.6], [gx + 25, 10.6, 1], -172, [0, 26]), px: gx + 19, pz: -4.6, yaw: -164, twist: -12, pitch: 2, bend: 5, side: 0, faceTurn: -168, faceUp: 6 }, hold(gx + 1, -1, 69, -182, -72), { wRoll: 76 }),
    // (over his head: a moment, all of him drawn up under it)
    at(11, { ...feet([gx + 17, -11, 0], [gx + 27, 10, 0], -183, [0, 30]), px: gx + 19, pz: -2.4, yaw: -179, twist: 0, pitch: 4, bend: 9, hunch: 0, faceTurn: -180, faceUp: 14 }, grip(76, -89)),
    // (DRIVEN IN, and he goes down on it)
    at(12.4, hang, { pz: -9, pitch: -8, bend: -22, hunch: 14, faceUp: -36 }),
    at(13.6, hang, { pz: -13, pitch: -9, bend: -24, hunch: 16, faceUp: -44 }),
    at(16, hang, { pz: -11.4, faceUp: -26 }),
    at(18, hang, { pz: -13, side: -4, bend: -15, faceUp: -10 }),
    at(20.5, hang, { pz: -15.4, bend: -20, hunch: 12, faceUp: -38 }),
    // (the left hand slips, and he swings off it: a foot goes back to catch him, the right arm at its full length)
    at(23.5, hang, hips(25, -15.4), { yaw: -168, pitch: 2, bend: -10, side: 4, hunch: 8, faceTurn: -176, faceUp: -6, lfx: gx + 30, lfy: -4 - own, lfz: 6, lfp: 18 }),
    at(27, sword, hips(38, -14.6), { yaw: -156, twist: 8, pitch: 13, bend: -4, side: 4, hunch: 6, faceTurn: -170, faceUp: 8, faceTilt: 0 }, soles([51, 6, 1, 10], [29, -6, 2, 24], -160), R1(gx + 2, 0, gz + 2)),
    // (it does not hold him: that knee goes, and he drops)
    at(31.5, sword, hips(57, -19), { yaw: -156, twist: 8, pitch: 29, bend: -6, side: 2, hunch: 10, faceTurn: -166, faceUp: 2, faceTilt: -6 }, soles([57, 6, 0, 0], [37, -6, 5, 4], -158), { rkUp: 30, lkUp: 30 }, hand(28, -4, 44)),
    at(36, sword, hips(80, -26.4), { yaw: -157, twist: 6, pitch: 52, bend: -14, side: 0, hunch: 12, faceTurn: -164, faceUp: 10, faceTilt: -4 }, soles([65, 6, 1, -16], [57, -5, 6, -24], -158), { rkUp: 60, lkUp: 60 }, hand(58, -8, 32)),
    // (his back strikes, then the helm; his heels jump, and lie)
    at(40, FLAT, hips(96, -29), { pitch: 80, bend: -4, hunch: 6, faceUp: 60, faceTurn: -150 }, soles([69, 5, 6, -40], [69, -4, 9, -44], -158), hand(89, -16, 12)),
    at(41.8, FLAT, { pz: -28.4, pitch: 89, bend: 6, faceUp: 66, faceTurn: -134 }),
    at(43.8, FLAT, { faceUp: 46, faceTurn: -118 }), at(45.5, FLAT), at(74, FLAT),
  ]), [[0, 0, [0, 0, 0]], [20.5, 0, [gx, 0, gz + 8.2]], [23.5, 1, palm(28, 16, 30)], [27, 1, palm(44, 26, 30)], [31.5, 1, palm(71, 34, 34)], [36, 1, palm(99, 36, 30)], [40, 1, palm(131, 28, 9)], [43, 1, palm(130, 26, 2.4)], [74, 1, palm(130, 26, 2.4)]]);
  const free = (f: number, a: number, b: number): number => Math.max(0, Math.min(1, (f - a) / (b - a)));
  return { name: 'fall', n: 75, fps: 30, wind: [0, 0, 0], keys, more: (f) => ({
    burn: 1 - free(f, 44, 60),
    glow: 1 - free(f, 46, 64),
    ...(f > 20.5 ? { stands: { guard: [gx, gy, gz - WF_SWORD.guard] as V3, point: [0, 0, -1] as V3, across: [-Math.sin(TURN * D), Math.cos(TURN * D), 0] as V3 }, limp: [free(f, 21, 25) * 0.8 + 0.2 * free(f, 37, 43), free(f, 27.4, 32) * 0.8 + free(f, 40, 45) * 0.2] as const } : {}),
  }) };
})();

// --- THE CHAIN --------------------------------------------------------------------------------------------------------------------------------
export const HIT = 10;
/** How far the point of his blade is from him as each blow lands, in tiles: what the rules strike with (godot/scripts/heroes_first.gd REACH; today's is 1.7, his blade 1.71). */
export const WF_REACH = [2.7, 2.75, 3.0] as const;
/** What the rules' step has carried him, in his own lengths, not yet given back at a picture. */
export const STEP = TUNE.swingStep * UNITS_PER_TILE;
export const stepLeft = (f: number): number => STEP * Math.max(0, 1 - f / 4);
const back = (p: P, far: number): P => ({ ...p, px: (p.px ?? R.px) - far, lfx: (p.lfx ?? R.lfx) - far, rfx: (p.rfx ?? R.rfx) - far, ...(p.rhIn === undefined || p.rhIn === 2 ? { rhIn: 2 as const, rhx: (p.rhx ?? R.rhx) - far } : {}) });
const stepped = (keys: readonly Key3[]): Key3[] => keys.map((k) => ({ ...k, pose: back(k.pose, stepLeft(k.at / FR)) }));
/** A pose of a move at a picture, as a key of another. */
const poseOf = (keys: readonly Key3[], f: number): P => { const q = { ...bonesAt(keys, R, f * FR) } as Record<string, unknown>; for (const x of ['from', 'to', 'mixK', 'lh2', 'rh2']) delete q[x]; return q as P; };
/** (his guard, its blade told as it is reached from the left) */
const home = (turns: number): P => ({ wAz: R.wAz + 360 * turns });

const oneKeys = ((): Key3[] => {
  // (wound right round away from the mark, sunk on the back leg, the hilt drawn back past his hip; the blade rises behind his back as a batter's does)
  const coil: P = { ...L(19, 1, 1, 22, 4, 12), ...Q(-27, -3, 0, 0, -66, -46), px: -14, py: -2, pz: -13.5, yaw: -62, twist: -46, pitch: 1, bend: 6, side: -9, hunch: 8, faceTurn: 4, faceUp: 4, ...hold(-22, -14, 41, 146, 20) };
  const low: P = { ...L(45, 1, 0, 0, 10, 8), ...Q(-9, -3, 0, 52, -10, -8), px: 22, py: 2, pz: -15.5, hunch: 4, faceUp: 2 };
  return [
    at(0), at(2.5, { ...L(23, 1, 3, 0, 5, 10), ...Q(-26.5, -2.5, 0, 0, -60, -43), px: -7, pz: -9.6, yaw: -50, twist: -36, bend: 8 }, hold(-15, -15.5, 33, 168, -6)),
    at(6, coil), at(8, coil, { px: -16, pz: -14.6, yaw: -66, twist: -50 }, hold(-24, -13, 43, 138, 28)),
    // THE STRIKE: the hips first, the front foot in the air, the blade still behind him ...
    at(9, { ...L(35, 1, 5, -8, 6, 10), ...Q(-22, -3, 0.9, 34, -36, -24), px: 5, pz: -11, yaw: -8, twist: -50, pitch: 8, bend: 9, side: -4, hunch: 6, faceUp: 2 }, hold(4, -19, 36, 234, 3)),
    // ... and level through whatever stands there, his whole length behind it
    at(10, low, { yaw: 30, twist: 10, pitch: 19, bend: 18, side: 0 }, hold(49, 1, 33, 361, -3)),
    // (it bites, and from there his own weight drags it on round him)
    at(11, low, { px: 24, pz: -16.5, yaw: 38, twist: 17, pitch: 18, bend: 19, side: 1 }, hold(47, 9, 32.5, 388, -3)),
    at(12.5, low, { px: 24.5, pz: -17, yaw: 48, twist: 27, pitch: 15, bend: 18, side: 2 }, hold(41, 19, 32, 419, -3)),
    at(15, low, { px: 23, pz: -16.6, yaw: 58, twist: 38, pitch: 11, bend: 16, side: 3 }, hold(29, 28, 32, 457, -4)),
    at(18, low, { px: 21, pz: -15.4, yaw: 65, twist: 44, pitch: 8, bend: 14, side: 3 }, hold(18, 31, 32, 482, -7)),
    at(23, low, { px: 19, pz: -14.4, yaw: 67, twist: 46, pitch: 7, bend: 14 }, hold(13, 31, 31, 492, -9)),
    at(29, low, { px: 18, pz: -15, yaw: 68, twist: 46, pitch: 7, bend: 15 }, hold(12, 31, 30.6, 494, -10)),
    // (nothing follows: the blade is lifted round before him and over, and laid back into his guard)
    at(33.5, { ...L(41, 1, 0, 0, 9, 8), ...Q(-13, -2.5, 0, 42, -16, -14), px: 13, pz: -10, yaw: 36, twist: 26, pitch: 5, bend: 9 }, hold(26, 18, 43, 512, 34)),
    at(36.5, { ...L(34, 1, 1.4, 0, 9, 9), ...Q(-18, -2.5, 0, 26, -28, -22), px: 6, pz: -6.5, yaw: 4, twist: 4, pitch: 4, bend: 4 }, hold(24, -4, 50, 526, 66)),
    at(40, { ...L(29, 1, 0.8, 0, 8, 10), ...Q(-22, -2, 0.9, 8, -44, -34), px: 0, pz: -7, yaw: -26, twist: -16, pitch: 5, bend: 6 }, hold(4, -19, 41, 531, 18)),
    at(43, home(1)),
  ];
})();
const ONE = flow(oneKeys), END1 = poseOf(ONE, 25);

const twoKeys = ((): Key3[] => {
  // (sunk deeper into the twist, his back to the mark, the blade let round behind him, its point low; the right foot comes past)
  const coil: P = { ...L(26, 2, 0, 0, 24, 18), ...Q(-6, -4, 2, 26, 10, 4), px: 2, py: 3, pz: -16.5, yaw: 82, twist: 50, pitch: 3, bend: 15, side: 4, hunch: 8, faceTurn: 24, faceUp: 4, ...hold(-11, 18, 25, 530, -19) };
  const up: P = { ...L(14, 2, 0, 50, 6, 4), ...Q(41, -2, 0, 0, -14, -12), px: 27, py: -1, pz: -10, hunch: 0, faceUp: 6 };
  return [
    at(0, END1), at(2.5, coil, { ...L(33, 1.5, 0, 0, 16, 12), ...Q(-13, -3, 1, 46, 0, 0), px: 11, pz: -15, yaw: 75, twist: 49, bend: 15 }, hold(1, 26, 28, 508, -14)),
    at(6, coil), at(8, coil, { ...Q(6, -5, 5, 10, 0, 0), px: -1, pz: -17.4, yaw: 86, twist: 54, pitch: 0 }, hold(-18, 14, 24, 540, -20)),
    // THE STRIKE: he comes up off the bent leg over the right foot, hips and back unwinding, the blade the last of him
    at(9, coil, { ...L(18, 2, 0, 26, 14, 10), ...Q(30, -3, 3.4, -10, -6, -6), px: 13, pz: -14.6, yaw: 36, twist: 48, pitch: 10, bend: 14, faceTurn: 6 }, hold(6, 27, 25.6, 492, -23.5)),
    at(10, up, { px: 27, pz: -11, yaw: -8, twist: -6, pitch: 15, bend: 10, side: -4 }, hold(52.5, 5, 36, 363, 2)),
    // (and up: the blade climbs off to his right, his chest opens after it)
    at(11, up, { px: 28, pz: -9.4, yaw: -21, twist: -16, pitch: 10, bend: 4, side: -6 }, hold(49.5, -6, 44, 330, 19)),
    at(12.5, up, { px: 27.6, pz: -7.6, yaw: -34, twist: -26, pitch: 3, bend: -3, side: -8 }, hold(41, -14, 52.6, 299, 34)),
    at(15, up, { px: 26, pz: -6.2, yaw: -46, twist: -36, pitch: -2, bend: -9, side: -8 }, hold(25, -20, 64, 255, 48)),
    at(18, up, { px: 24, pz: -6, yaw: -52, twist: -40, pitch: -3, bend: -12, side: -7 }, hold(12.5, -19, 69.6, 224, 48)),
    at(22, up, { px: 22.6, pz: -6.8, yaw: -52, twist: -40, pitch: -2.4, bend: -11, side: -6 }, hold(7.4, -17.4, 69.6, 209, 43)),
    at(25, up, { px: 22, pz: -7.2, yaw: -52, twist: -40, pitch: -2, bend: -10, side: -6 }, hold(6, -17, 69, 206, 40)),
    at(30, up, { px: 21, pz: -7.6, yaw: -52, twist: -40, pitch: -2, bend: -9, side: -6 }, hold(5, -17, 68, 205, 39)),
    // (nothing follows: the right foot goes back, and it sinks behind his shoulder into his guard)
    at(36.5, { ...L(25, 1, 0, 10, 8, 8), ...Q(2, -4, 4, 20, -30, -20), px: 8, pz: -8, yaw: -46, twist: -34, pitch: 2, bend: 0 }, hold(-3, -19, 50, 190, 8)),
    at(43),
  ];
})();
const TWO = flow(twoKeys), END2 = poseOf(TWO, 25);

const threeKeys = ((): Key3[] => {
  // (from up there he gathers and goes: off both feet, his back a bow, his hands behind his head and the blade hung down behind it, his face free under his arms)
  const hang: P = { ...L(24, 2, 11, 24, 6, 14), ...Q(6, -4, 9, 52, -14, -8), px: 14, py: 0, pz: 5, yaw: -10, twist: -11, pitch: -8, bend: -13, side: 7, hunch: 0, faceTurn: 0, faceUp: 4, ...hold(-9, -14, 80, 193, -14) };
  const down: P = { ...L(56, 1, 0, 0, 8, 14), ...Q(-8, -2, 0, 58, -8, -6), px: 32, pz: -20, hunch: 10, faceUp: -2 };
  return [
    at(0, END2), at(2.5, { ...L(20, 2, 1, 40, 6, 6), ...Q(38, -2, 0, 0, -14, -10), px: 20, pz: -14, yaw: -50, twist: -40, pitch: 3, bend: 0, side: -6, faceUp: 4 }, hold(5, -21, 66, 204, 26)),
    at(6, hang), at(8, hang, { ...L(36, 2, 10, 4, 6, 16), ...Q(0, -4, 11, 64, -12, -6), px: 17, pz: 6.4, yaw: -10, twist: -16, pitch: -10, bend: -18, side: 10 }, hold(-13, -14, 80, 188, -38)),
    // THE STRIKE: he comes down on the left foot; hips, back, arms, and the blade over his right shoulder ...
    at(9, { ...L(51, 1, 4, -10, 6, 16), ...Q(-4, -3, 6, 66, -10, -4), px: 28, pz: -6, yaw: 0, twist: -30, pitch: 14, bend: 2, side: -4, hunch: 4, faceUp: 4 }, hold(26, -13, 80, 208, 72)),
    // ... and all he weighs goes through, down across, his whole length one line from the back heel to the point
    at(10, down, { yaw: 24, twist: 6, pitch: 25, bend: 26, side: 2 }, hold(62, 1, 32, 368, -13)),
    // (it bites; then it drags him down and round, the point tearing along the floor for a moment)
    at(11, down, { px: 34, pz: -21.6, yaw: 33, twist: 14, pitch: 25, bend: 28, side: 4 }, hold(60, 10, 26, 397, -22.5)),
    at(12.5, down, { ...Q(-6, -1, 0.6, 54, 4, 2), px: 35, pz: -22, yaw: 47, twist: 27, pitch: 22, bend: 28, side: 7 }, hold(53.6, 19.8, 23.6, 422, -23.6)),
    at(14.5, down, { ...L(56, 1, 0, 0, 20, 20), ...Q(-1, 3, 2.4, 34, 28, 22), px: 34, pz: -21, yaw: 62, twist: 37, pitch: 16, bend: 24, side: 8, faceTurn: 12 }, hold(44, 28, 24.4, 447, -20.6)),
    // (the back foot comes round and catches him; there he hangs on it, low)
    at(17, down, { ...L(56, 1, 0, 0, 26, 24), ...Q(5, 7, 0.6, 8, 42, 34), px: 32, pz: -19.6, yaw: 68, twist: 39, pitch: 11, bend: 20, side: 7, faceTurn: 18 }, hold(33, 32, 27.6, 472, -9)),
    // (and he wrenches it back: up before him, over, and down into his guard)
    at(19.5, { ...L(53, 1, 0, 0, 18, 18), ...Q(1, 4, 1, 20, 20, 16), px: 26, pz: -14, yaw: 42, twist: 26, pitch: 6, bend: 10, faceTurn: 10 }, hold(34, 20, 44, 496, 32)),
    at(22, { ...L(47, 1, 1, 0, 11, 13), ...Q(-7, 1, 1, 24, -10, -6), px: 17, pz: -8.6, yaw: 6, twist: 5, pitch: 4, bend: 2 }, hold(27, -3, 51, 514, 52)),
    at(25, { ...L(37, 1, 1.6, 0, 9, 11), ...Q(-17, -1, 1.4, 14, -38, -28), px: 6, pz: -8.4, yaw: -24, twist: -15, pitch: 5, bend: 6 }, hold(8, -18, 43, 526, 28)),
    at(29.4, { ...home(1), pz: R.pz - 1 }),
  ];
})();
const THREE = flow(threeKeys);

export const WF_MOVES = {
  stand, run: running, town, townrun, roll, struck_f: struckF, struck_b: struckB, fall,
  cut1: { name: 'cut1', keys: flow(stepped(oneKeys)), n: 43, fps: 30, hit: HIT, swept: [9, 13], stepped: true } as WfMove,
  cut2: { name: 'cut2', keys: flow(stepped(twoKeys)), n: 43, fps: 30, hit: HIT, swept: [9, 13], stepped: true } as WfMove,
  cut3: { name: 'cut3', keys: flow(stepped(threeKeys)), n: 30, fps: 30, hit: HIT, swept: [9, 13], stepped: true } as WfMove,
} as const;
/** (as the force card reads them: the rules' step left out, as it was for the measures) */
export const WF_BARE = { cut1: ONE, cut2: TWO, cut3: THREE };
export const bonesOf = (m: { keys: readonly Key3[] }, f: number, fps = 30): Posed => bonesAt(m.keys, R, f / fps);
export const skeletonAt = (m: { keys: readonly Key3[] }, f: number, fps = 30): Skeleton => solve(B0, bonesOf(m, f, fps));

// --- WHAT COMES AFTER HIM: his coat, stepped through a whole move 240 times a second ------------------------------------------------------------
const copy = (h: readonly Hung[]): Coat => h.map((x) => x.rows());
const blend = (a: Coat, b: Coat, k: number): Coat => a.map((f, i) => f.map((r, j) => r.map((p, q) => [0, 1, 2].map((x) => p[x] + (b[i][j][q][x] - p[x]) * k) as unknown as V3)));
/** The coat at every picture of a move. `from`: how it hangs when the move begins (a loop finds its own). */
export function drape(m: WfMove, from?: Coat): Coat[] {
  // (240 steps a second, or a little more, so that every picture falls on one)
  const each1 = Math.ceil(240 / m.fps - 1e-6), DT = 1 / (m.fps * each1), long = m.n / m.fps, air = m.wind ?? [0, 0, 0], base = typeof air === 'function' ? air(0) : air, H = hangCoat(skeletonAt(m, 0, m.fps), [0, 0, 0]);
  if (from) H.forEach((h, i) => h.lay(from[i]));
  const wind = (t: number): V3 => { if (typeof air === 'function') return air(Math.max(0, t)); const g = m.loop ? 1 + 0.22 * Math.sin((t / long) * Math.PI * 2 * (m.name === 'stand' ? 2 : 1)) + 0.12 * Math.sin((t / long) * Math.PI * 2 * 3 + 1) : 1; return [base[0] * g, base[1] * g, base[2] * g]; };
  const go = (t0: number, t1: number, each?: (f: number) => void): void => {
    const N = Math.round((t1 - t0) / DT), from1 = Math.round(t0 / DT);
    for (let i = 0; i < N; i++) {
      const t = t0 + (i + 1) * DT, u = m.loop ? ((t % long) + long) % long : t, runs = m.name.endsWith('run'), now = clothNow(solve(B0, bonesAt(m.keys, R, u)), wind(t), 0.7, runs ? 4 : 5.4, runs ? 0.25 : 0.6, runs ? 2.6 : 0, m.away ? 'back' : m.more?.(u * m.fps).stands ?? (m.hit === undefined && (!m.way || u * m.fps < 1.2 || u * m.fps > 8) ? 'hip' : null));
      H.forEach((h, n) => h.step(now[n], DT));
      if (each && (from1 + i + 1) % each1 === 0) each((from1 + i + 1) / each1);
    }
  };
  const out: Coat[] = [];
  if (m.hung && !from) {
    const q = bonesAt(m.keys, R, 0) as unknown as Record<string, number>, h = m.hung as Record<string, number>, stood = (k: number): Skeleton => solve(B0, { ...q, ...Object.fromEntries(Object.entries(h).map(([f, v]) => [f, v + (q[f] - v) * k])) } as unknown as Posed);
    hangCoat(stood(0), [0, 0, 0]).forEach((x, i) => H[i].lay(x.rows()));
    for (let i = 0; i * DT < 2.5; i++) { const now = clothNow(stood(Math.max(0, Math.min(1, (i * DT - 1.8) / 0.5))), wind(0), 0.7, 5.4, 0.6, 0, 'hip'); H.forEach((x, n) => x.step(now[n], DT)); }
  }
  if (m.loop) {
    const rounds = Math.max(2, Math.ceil(2 / long));
    go(0, rounds * long);
    const begin = copy(H);
    out.push(begin);
    let last: Coat = begin;
    go(rounds * long, (rounds + 1) * long, (f) => { const c = copy(H); if (f - rounds * m.n < m.n) out.push(c); else last = c; });
    // (what is left between its end and its beginning is spread over the round)
    return out.map((c, f) => blend(c, blend(c, addDiff(c, begin, last), 1), f / m.n));
  }
  if (!from) go(-1, 0);
  out.push(copy(H));
  go(0, (m.n - 1) / m.fps, () => out.push(copy(H)));
  return out;
}
const addDiff = (c: Coat, a: Coat, b: Coat): Coat => c.map((f, i) => f.map((r, j) => r.map((p, q) => [0, 1, 2].map((x) => p[x] + a[i][j][q][x] - b[i][j][q][x]) as unknown as V3)));

// --- THE SWEEP: where his blade has been, for the stroke it leaves (art/first_sweep.ts) ----------------------------------------------------------
/** By picture of a blow: since when it is seen, and how much of it is left. (9: as it comes; 10: it goes through; then it tears) */
const STROKE: Readonly<Record<number, readonly [number, number]>> = { 9: [8.05, 1], 10: [8.6, 1], 11: [9.05, 0.92], 12: [9.4, 0.6], 13: [9.75, 0.32] };
export function strokeOf(m: WfMove, f: number): { path: Span[]; left: number } | null {
  const q = m.hit === undefined ? undefined : STROKE[f - m.hit + 10];
  if (!q) return null;
  const from = q[0] + m.hit! - 10, N = 26;
  return { left: q[1], path: Array.from({ length: N + 1 }, (_, i) => { const s = skeletonAt(m, f + ((from - f) * i) / N, m.fps), w = swordOf(s); return { root: w.guard, tip: w.tip }; }) };
}
/** The splinters it throws, from the moment it lands. */
export function splintersOf(m: WfMove, f: number): { at: V3; way: V3; t: number } | null {
  if (m.hit === undefined || f < m.hit || f > m.hit + 5) return null;
  const a = swordOf(skeletonAt(m, m.hit - 0.12, m.fps)).tip, b = swordOf(skeletonAt(m, m.hit + 0.12, m.fps)).tip, d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
  return { at: b, way: [(d[0] / l) * 420, (d[1] / l) * 420, (d[2] / l) * 420 + 40], t: (f - m.hit + 0.35) / m.fps };
}
void FLAPS; void WF_SWORD;

/** HIS LISTS, by the numbers the game asks for them (godot/scripts/baked_hero.gd); `after`: how his coat hangs as a blow begins, which follows another. */
export const WF_LISTS: readonly { move: WfMove; list: number; after?: { move: string; at: number } }[] = [
  { move: WF_MOVES.stand, list: 0 }, { move: WF_MOVES.run, list: 2 }, { move: WF_MOVES.cut1, list: 14, after: { move: 'stand', at: 0 } }, { move: WF_MOVES.cut2, list: 19, after: { move: 'cut1', at: 25 } }, { move: WF_MOVES.cut3, list: 20, after: { move: 'cut2', at: 25 } },
];
