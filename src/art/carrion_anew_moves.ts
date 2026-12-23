// THE CARRION QUEEN PAINTED ANEW: HOW SHE MOVES. Her moves, their times, reaches and blows are today's to the frame (art/carrion_queen_action.ts QA_*, his
// picks at its head); the bodies are new wherever she only lifted a wing:
//   HER STAND: her head dead still in the air, one eye on him, while her body goes on under it; then it snaps to another place, laid over the other way.
//   HER HOP: both feet, and her wings as hands: her wrists come down on the rock before her and she swings through them.
//   HER RAKE (“The rakes are lackluster”): she throws herself BACK in the air, her wings a wall behind her, and comes feet first, all of her behind two open claws.
//   HER DEATH, his pick, off the edge: one wing catches it, tears; she turns over once, dark against the light below, growing small; her feathers come up after.
// Her neck's two cords draw tight before every blow (`cord`). What swings (chain, feathers, skin) is stepped 120 times a second after the body (`loose`).
import { frameOf, mixn, paintCarrion, shackleOf } from './carrion_anew';
import type { CDrawn, CFall, CLoose, CPose } from './carrion_anew';
import { FLARE, MANTLE, lifted, mixWing, standPose, wingBones } from './carrion_queen2';
import type { WingPose } from './carrion_queen2';
import { Q2_CALL, Q2_DIE, Q2_HOP, Q2_PACE, Q2_REEL } from './carrion_queen2_moves';
import * as Q from './queen_scene';
import { QA_DIVE, QA_ECLIPSE, QA_GUST, QA_RAKE, QA_TILE, queenActionPose } from './carrion_queen_action';
import type { PaintView } from './skin';
import { add, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180, f = (n: number): number => n / 30;
const cl = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => { const k = cl(v); return k * k * (3 - 2 * k); };
const bump = (t: number, a: number, b: number): number => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)) ** 2);
const both = (W: WingPose): [WingPose, WingPose] => [W, W];

type Ease = 'io' | 'lin' | 'out' | 'in';
type Beat = readonly [number, CPose, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: sm, lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u * u };
function mixPose(A: CPose, B: CPose, k: number): CPose {
  const v = (a: V3, b: V3): V3 => lerp3(a, b, k), n = (a: number, b: number): number => mixn(a, b, k);
  return { body: v(A.body, B.body), pitch: n(A.pitch, B.pitch), yaw: n(A.yaw, B.yaw), roll: n(A.roll, B.roll), head: v(A.head, B.head), look: norm(v(A.look, B.look), [1, 0, 0]), gape: n(A.gape, B.gape),
    wings: [mixWing(A.wings[0], B.wings[0], k), mixWing(A.wings[1], B.wings[1], k)], feet: [v(A.feet[0], B.feet[0]), v(A.feet[1], B.feet[1])], grasp: [n(A.grasp[0], B.grasp[0]), n(A.grasp[1], B.grasp[1])],
    tail: n(A.tail, B.tail), heat: n(A.heat, B.heat), lit: n(A.lit, B.lit), ruffle: n(A.ruffle, B.ruffle), wingPitch: n(A.wingPitch ?? 0, B.wingPitch ?? 0), tilt: n(A.tilt, B.tilt), cord: n(A.cord, B.cord), drop: A.drop && B.drop };
}
function beats(K: readonly Beat[], t: number): CPose {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return mixPose(K[i - 1][1], K[i][1], EASE[K[i][2] ?? 'io'](cl((t - K[i - 1][0]) / Math.max(1e-9, K[i][0] - K[i - 1][0]))));
  return K[K.length - 1][1];
}
const w_ = (P: CPose, o: Partial<CPose>): CPose => ({ ...P, ...o });

// --- HER STAND: 2.0 s ----------------------------------------------------------------------------------------------------------------------------------------
export const STAND_T = 2.0;
/** Where her head is held, from when: where, the way her face points (one eye is on him), how far it is laid over. */
const HEADS: readonly (readonly [number, V3, V3, number])[] = [
  [0, [92, 4, 122], [0.9, 0.42, -0.3], 24],
  [0.6, [101, -9, 111], [0.86, -0.5, -0.36], -34],
  [1.3, [86, 9, 132], [0.93, 0.3, -0.2], 13],
];
const SNAP = 0.1;
export function stand(t: number): CPose {
  const T = ((t % STAND_T) + STAND_T) % STAND_T, a = (T / STAND_T) * Math.PI * 2;
  let i = HEADS.length - 1;
  while (i > 0 && T < HEADS[i][0]) i--;
  const A = HEADS[(i + HEADS.length - 1) % HEADS.length], B = HEADS[i], k = sm((T - B[0]) / SNAP);
  const rouse = T > 1.45 && T < 1.9 ? sm(Math.min((T - 1.45) / 0.12, (1.9 - T) / 0.16)) : 0, sh = rouse * Math.sin(T * 70) * 1.4;
  const W = { ...MANTLE, open: mixn(0.9, 1, rouse), fan: mixn(0.75, 1, rouse) }, tw = Math.max(0, Math.sin(a * 5)) ** 6;
  // (her body: a slow heavy sway from foot to foot under a head that does not move)
  return { ...(standPose(0) as CPose), body: [-3 + 5 * Math.sin(a), 5 * Math.sin(a + 0.8), 79 + 4 * Math.sin(2 * a)], pitch: 25 + 5 * Math.sin(a + 2), yaw: 5 * Math.sin(a + 0.8), roll: 5 * Math.sin(a + 0.8) + sh,
    head: lerp3(A[1], B[1], k), look: norm(lerp3(A[2], B[2], k)), tilt: mixn(A[3], B[3], k), gape: 0.45 * rouse, cord: 0.1, tail: 0.35 + 0.6 * rouse, heat: 0.35 + 0.5 * rouse, lit: 1, ruffle: 0.2 + 0.8 * rouse,
    wings: [lifted(W, 4 * tw + 4 * Math.sin(a * 2) + sh), lifted(W, 4 * tw + 4 * Math.sin(a * 2 + 1.4) - sh)], feet: [[4, 20, 0], [-3, -20, 0]], grasp: [0.3, 0.3] };
}
const R = stand(0);

// --- HER HOP: 0.6 s, at today's pace -----------------------------------------------------------------------------------------------------------------------------
export const HOP_T = 0.6;
/** Her wings as hands: her wrists on the rock before her, her fingers folded back off it. */
const PROP = (x: number): WingPose => ({ arm: [0.3 + 0.35 * x, 0.88, -0.32], fore: [0.12 + 0.55 * x, 0.12, -0.95], hand: [-0.72, 0.5, 0.42], top: [-0.5, 0.75, 0.3], tipTop: [-0.3, 0.6, 0.7], open: 0.62, fan: 0.42 });
const SPRUNG: WingPose = { arm: [-0.15, 0.82, 0.55], fore: [-0.1, 0.96, 0.25], hand: [-0.4, 0.86, 0.1], top: [-0.62, 0, 0.8], tipTop: [-0.6, 0.1, 0.8], open: 1, fan: 0.85 };
export function hop(t: number): CPose {
  const T = ((t % HOP_T) + HOP_T) % HOP_T, L = Q2_PACE * QA_TILE * HOP_T, v = L / HOP_T, { off, land } = Q2_HOP;
  const foot = (x0: number, y: number): V3 => {
    if (T >= land) return [x0 + L / 4 - v * (T - land), y, 0];
    if (T < off) return [x0 + L / 4 - v * (T + HOP_T - land), y, 0];
    const k = (T - off) / (land - off);
    return [mixn(x0 - L / 4, x0 + L / 4, sm(k)) + 14 * Math.sin(Math.PI * k), y, 24 * Math.sin(Math.PI * k) ** 0.8];
  };
  // (her hands come down as her feet leave the rock, she swings through between them, and they are off again as her feet land)
  const p0 = -0.06, p1 = 0.3, on = Math.max(bump(T, p0 - 0.12, p1 + 0.1), bump(T - HOP_T, p0 - 0.12, p1 + 0.1)) ** 0.5, tt = T > 0.45 ? T - HOP_T : T, x = 1 - 1.5 * cl((tt - p0) / (p1 - p0));
  const air = bump(T, off - 0.03, land + 0.02), gather = Math.max(bump(T, -0.12, off + 0.04), bump(T - HOP_T, -0.12, off + 0.04));
  const W = mixWing(SPRUNG, PROP(x), on);
  return w_(R, { body: [-2 + 9 * air - 6 * gather, 0, 72 + 24 * air - 6 * gather], pitch: 10 + 14 * air - 6 * gather, yaw: 0, roll: 0, head: [94 + 8 * gather, 4, 104 + 8 * air], look: norm([1, 0.34, -0.3]), tilt: 16, cord: 0.3 + 0.4 * gather, gape: 0.25 * gather,
    wings: both(W), feet: [foot(8, 19), foot(2, -19)], grasp: [0.2 + 0.7 * air, 0.2 + 0.7 * air], tail: 0.4 + 0.5 * air, ruffle: 0.3 + 0.4 * air });
}

// --- HER RAKE: thrown back, hung, feet first, all of her behind two open claws ----------------------------------------------------------------------------------------
const WALL: WingPose = { arm: [-0.28, 0.72, 0.66], fore: [-0.1, 0.9, 0.44], hand: [0.02, 0.86, 0.5], top: [-0.93, -0.05, 0.1], tipTop: [-0.95, 0, 0.12], open: 1, fan: 1 };
const HEAVE: WingPose = { arm: [0.4, 0.85, -0.25], fore: [0.55, 0.75, -0.35], hand: [0.72, 0.5, -0.45], top: [0, 0.35, 0.94], tipTop: [0.2, 0.4, 0.9], open: 1, fan: 1 };
const X = QA_RAKE.landX, FT = (dx: number, z: number, y = 19): [V3, V3] => [[4 + dx, y, z], [-3 + dx, -y, z]];
const RAKE: Beat[] = (() => {
  const [h0, h1] = QA_RAKE.hold;
  const HUNG = w_(R, { body: [-40, 0, 166], pitch: 74, yaw: 0, roll: 0, head: [20, 0, 262], look: norm([1, 0, -0.5]), tilt: 0, cord: 1, gape: 0.8, wings: both(WALL), feet: [[40, 21, 158], [36, -21, 166]], grasp: [0, 0], tail: 1, heat: 1, ruffle: 0.9 });
  return [[0, R],
    // (down on her haunches, her wings forward over her: then the whole of her thrown back off the rock)
    [f(6), w_(R, { body: [4, 0, 58], pitch: 4, yaw: 0, roll: 0, head: [74, 0, 78], look: norm([1, 0, -0.1]), tilt: 0, cord: 0.7, wings: both(lifted(WALL, 10)), feet: R.feet, grasp: [0.9, 0.9], ruffle: 0.7 })],
    [f(12), w_(R, { body: [-26, 0, 124], pitch: 56, yaw: 0, roll: 0, head: [34, 0, 204], look: norm([1, 0, -0.4]), tilt: 0, cord: 0.9, gape: 0.4, wings: both(HEAVE), feet: [[14, 20, 58], [6, -20, 66]], grasp: [0.4, 0.4], tail: 1, heat: 0.8, ruffle: 0.7 }), 'out'],
    [h0, HUNG], [h1, w_(HUNG, { body: [-47, 0, 172], pitch: 80, head: [12, 0, 270], feet: [[34, 22, 170], [30, -22, 178]] })],
    // (feet first: her claws far before her, her wings still a wall behind)
    [f(31), w_(HUNG, { body: [X - 40, 0, 104], pitch: 66, head: [X + 26, 0, 196], gape: 1, feet: FT(X - 2, 62, 20), wings: both(lifted(WALL, -8)) }), 'lin'],
    [QA_RAKE.hit, w_(HUNG, { body: [X - 34, 0, 74], pitch: 46, head: [X + 40, 0, 160], look: norm([1, 0, -0.6]), gape: 1, feet: FT(X, 0), grasp: [0.5, 0.5], wings: both(lifted(WALL, -14)) }), 'lin'],
    // (all of her comes down on them; her claws shut; her neck goes in over them)
    [f(35), w_(R, { body: [X - 4, 0, 60], pitch: 6, yaw: 0, roll: 0, head: [X + 88, 0, 50], look: norm([1, 0, -0.9]), tilt: 0, cord: 1, gape: 0.9, wings: both({ ...HEAVE, arm: [0.35, 0.8, 0.3], fore: [0.6, 0.78, -0.15] }), feet: FT(X, 0), grasp: [1, 1], tail: 1, heat: 1, ruffle: 0.9 }), 'out'],
    [f(40), w_(R, { body: [X - 10, 0, 66], pitch: 12, yaw: 0, roll: 0, head: [X + 58, 6, 88], look: norm([1, 0.3, -0.5]), tilt: 22, cord: 0.6, gape: 0.4, wings: both(mixWing(HEAVE, MANTLE, 0.5)), feet: FT(X, 0), grasp: [1, 1], heat: 0.7 })],
    [QA_RAKE.hop[0], w_(R, { body: [X - 12, 0, 64], pitch: 16, head: [X + 70, 4, 100], tilt: 18, wings: both(SPRUNG), feet: FT(X, 0), grasp: [0.7, 0.7] })],
    [f(48), w_(R, { body: [X / 2 - 8, 0, 102], pitch: 30, head: [X / 2 + 74, 4, 138], wings: both(HEAVE), grasp: [0.6, 0.6] })],
    [QA_RAKE.hop[1], w_(R, { body: [-6, 2, 70], pitch: 16, head: [86, 4, 114], wings: both(mixWing(SPRUNG, MANTLE, 0.4)) })],
    [QA_RAKE.long, R]];
})();
function rake(t: number): CPose {
  const P = beats(RAKE, t), [h0, h1] = QA_RAKE.hold, q = sm((t - h0) * 12) * (1 - sm((t - h1 + 0.06) * 16)), s = Math.sin(t * 34) * q;
  const W: [WingPose, WingPose] = [lifted(P.wings[0], 3 * s), lifted(P.wings[1], -3 * s)];
  if (t < f(6)) return { ...P, wings: W, feet: R.feet };
  if (t > QA_RAKE.hop[0]) {
    const [a, c] = QA_RAKE.hop, k = sm((t - a) / (c - a)), hopFoot = (i: 0 | 1): V3 => { const p = lerp3(FT(X, 0)[i], R.feet[i], k); return [p[0], p[1], 26 * Math.sin(Math.PI * k)]; };
    return { ...P, wings: W, feet: [hopFoot(0), hopFoot(1)] };
  }
  return { ...P, wings: W, feet: [add(P.feet[0], [0, 0, 3 * s]), add(P.feet[1], [0, 0, -3 * s])] };
}

// --- HER GUST, HER DIVE, HER CALL, THE ECLIPSE, STRUCK: today's, more of her body in each; her neck's cords; one eye on him as she comes back to her stand ----------------------
function own(move: string, t: number): CPose {
  const P = queenActionPose(move, t), long = LONG[move], ends = 1 - Math.min(sm(t / 0.18), sm((long - t) / 0.3));
  let Q: CPose = { ...P, tilt: 0, cord: 0.3 };
  if (move === 'gust') {
    const [h0] = QA_GUST.hold, back = sm(t / h0) * (1 - cl((t - f(30)) / f(2))), on = cl((t - f(30)) / f(2)) * (1 - sm((t - f(34)) / f(10)));
    // (her weight goes back onto her tail, one foot off the rock, and stamps down with the clap)
    const up = 20 * back;
    Q = { ...Q, body: add(P.body, [-13 * back + 16 * on, 0, 5 * back - 12 * on]), head: add(P.head, [-14 * back + 26 * on, 0, 8 * back - 16 * on]), pitch: P.pitch + 9 * back - 6 * on, cord: Math.max(back, on), feet: [[4 + 14 * on + 12 * back, 20, up], [-3 - 8 * on, -20, 0]], grasp: [0.4 + 0.6 * on, 0.7] };
  } else if (move === 'dive') {
    Q.cord = t > QA_DIVE.hold[0] && t < f(54) ? 1 : 0.4;
  } else if (move === 'eclipse') {
    const h = QA_ECLIPSE.hold, on = cl((t - h[1]) / f(2)) * (1 - sm((t - f(56)) / f(14)));
    Q = { ...Q, cord: sm((t - 0.3) / 0.3) * (1 - sm((t - 2) / 0.5)), body: add(P.body, [14 * on, 0, -14 * on]), head: add(P.head, [22 * on, 0, -18 * on]) };
  } else if (move === 'call') Q.cord = bump(t, 0.1, Q2_CALL.long - 0.2) ** 0.4;
  else if (move === 'reel') { const b = bump(t, 0, Q2_REEL); Q = { ...Q, tilt: -38 * b, cord: 0.6 * b, roll: P.roll - 14 * b, body: add(P.body, [-8 * b, 0, 0]) }; }
  return ends > 0 ? mixPose(Q, { ...R, feet: Q.feet }, ends) : Q;
}

// --- HER DEATH: off the edge; one wing catches it --------------------------------------------------------------------------------------------------------------------
/** Over the edge (today's), caught by one wing, torn loose, gone (seconds). The edge is 60 of her lengths behind her. */
export const DIE = { over: Q2_DIE.over, caught: 1.1, torn: 1.62, long: 3.0, edge: -60 } as const;
/** A wing whose wrist is at `to`: its arm and forearm bent as they must be. */
function reachWing(P: CPose, sd: 1 | -1, to: V3, W: WingPose): WingPose {
  const B = wingBones({ ...P, wings: [W, W] }, sd), v = sub(to, B.sh), d = Math.min(len(v), 131.5), u = norm(v), y = P.yaw * D, a = (58 * 58 + d * d - 74 * 74) / (2 * d), h = Math.sqrt(Math.max(0, 58 * 58 - a * a));
  const o = norm(sub([-1, 0, 0.2] as V3, mul(u, dot([-1, 0, 0.2], u)))), arm = norm(add(mul(u, a), mul(o, h))), fore = norm(sub(mul(u, d), mul(arm, 58)));
  const own_ = (q: V3): V3 => { const x = q[0] * Math.cos(y) + q[1] * Math.sin(y), l = -q[0] * Math.sin(y) + q[1] * Math.cos(y); return [x, l * sd, q[2]]; };
  return { ...W, arm: own_(arm), fore: own_(fore) };
}
const LIMP: WingPose = { arm: [-0.1, 0.62, 0.78], fore: [0.1, 0.5, 0.86], hand: [0.05, 0.3, 0.95], top: [-0.9, 0.1, 0.2], tipTop: [-0.9, 0.2, 0.1], open: 0.75, fan: 0.55 };
function die(t: number): { P: CPose; fall?: CFall } {
  if (t < DIE.over) { const P = queenActionPose('dying', t); return { P: mixPose({ ...P, tilt: 30 * Math.sin(t * 9), cord: 0.9 }, R, 1 - sm(t / 0.15)) }; }
  const O = queenActionPose('dying', DIE.over), from: CPose = { ...O, tilt: 20, cord: 0.6 };
  const hang = (b: V3, pitch: number, roll: number): CPose => w_(R, { body: b, pitch, yaw: 0, roll, head: add(b, [44, 10, 62]), look: norm([0.6, 0.3, 0.7]), tilt: 30, cord: 0.9, gape: 1, wings: both(LIMP), feet: [add(b, [26, 16, -52]), add(b, [-4, -18, -66])], grasp: [0.1, 0.1], tail: 0.9, heat: 0, lit: 0, ruffle: 1, drop: true });
  const sw = Math.sin((t - DIE.caught) * 9) * 9, H = hang([-96 + sw, -6, -104], 52, -16 + sw * 0.6);
  if (t < DIE.torn) {
    const k = cl((t - DIE.over) / (DIE.caught - DIE.over)), P = { ...mixPose(from, H, k * k), drop: true };
    // (her left wing thrown up, and hooked over the edge by its wrist)
    const g = sm((t - DIE.over) / 0.14);
    return { P: { ...P, wings: [mixWing(P.wings[0], { ...reachWing(P, 1, [DIE.edge + 3, 10, 4], LIMP), hand: [0.75, 0.5, 0.1], top: [-0.6, 0.6, 0.2], tipTop: [0, 0, 1], open: 0.9, fan: 0.8 }, g), P.wings[1]] } };
  }
  const s = t - DIE.torn, k = s / (DIE.long - DIE.torn), b: V3 = [-98 - 26 * k, -6, -110 - 60 * s - 170 * s * s];
  return { P: { ...hang(b, 40, -10), wings: [lifted(LIMP, 10 * Math.sin(s * 13)), lifted(LIMP, 12 * Math.sin(s * 15 + 1))] }, fall: { spin: -360 * k ** 0.85, size: 1 - 0.74 * sm(k * 0.95) - 0.05 * k, dark: Math.floor(3.99 * cl(0.25 + k)) * 0.24 } };
}

// --- BY NAME ------------------------------------------------------------------------------------------------------------------------------------------------------
const LONG: Record<string, number> = { idle: STAND_T, walk: HOP_T, attack: QA_RAKE.long, reel: Q2_REEL, gust: QA_GUST.long, dive: QA_DIVE.long, call: Q2_CALL.long, eclipse: QA_ECLIPSE.long, fall: DIE.long };
/** No leg longer than it is: a foot too far off is nearer. */
function sound(P: CPose): CPose {
  const [F, l, u] = frameOf(P), foot = (i: 0 | 1): V3 => { const hip = add(P.body, add(mul(F, -8), add(mul(l, i ? -11 : 11), mul(u, -10)))), a = add(P.feet[i], [0, 0, 6]), v = sub(a, hip), d = len(v); return d <= 89 ? P.feet[i] : add(add(hip, mul(v, 89 / d)), [0, 0, -6]); };
  return { ...P, feet: [foot(0), foot(1)] };
}
export function carrionPose(list: string, t: number): { P: CPose; fall?: CFall } {
  if (list === 'fall') { const q = die(t); return { ...q, P: sound(q.P) }; }
  return { P: sound(list === 'idle' ? stand(t) : list === 'walk' ? hop(t) : list === 'attack' ? rake(t) : own(list, t)) };
}

/** Her lists as the game asks for them: pictures a second (today's), how many, and which of them are painted (each other one shows the painted one before it). */
export interface CList { fps: number; n: number; own: readonly number[] }
const every = (n: number, ...r: readonly (readonly [number, number])[]): number[] => { const o: number[] = []; let i = 0; for (const [to, by] of r) for (; i < to; i += by) o.push(i); return o.filter((v) => v < n); };
export const CQ_LISTS: Readonly<Record<string, CList>> = {
  idle: { fps: 15, n: 30, own: [0, 1, 3, 5, 7, 9, 10, 12, 14, 16, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28] },
  walk: { fps: 20, n: 12, own: every(12, [12, 1]) },
  attack: { fps: 30, n: 57, own: every(57, [18, 2], [30, 3], [37, 1], [57, 2]) },
  reel: { fps: 30, n: 15, own: every(15, [15, 2]) },
  gust: { fps: 30, n: 61, own: every(61, [14, 2], [29, 3], [37, 1], [61, 3]) },
  // (up out of sight, frames 25 to 45, she is not in the picture)
  dive: { fps: 30, n: 85, own: [...every(25, [25, 2]), 27, 30, 33, 36, 39, 42, 45, 46, 47, 48, 49, 51, 53, ...every(85, [55, 55], [85, 2]).filter((v) => v > 54)] },
  call: { fps: 30, n: 52, own: every(52, [12, 2], [38, 3], [52, 2]) },
  eclipse: { fps: 30, n: 91, own: every(91, [26, 2], [50, 3], [57, 1], [91, 3]) },
  fall: { fps: 20, n: 61, own: every(61, [22, 1], [32, 2], [61, 1]) },
};
/** The painted picture frame `i` of a list shows. */
export const shownAs = (list: string, i: number): number => { const o = CQ_LISTS[list].own; let k = 0; while (k + 1 < o.length && o[k + 1] <= i) k++; return o[k]; };

// --- WHAT SWINGS AFTER HER, stepped 120 times a second -------------------------------------------------------------------------------------------------------------------
const kept = new Map<string, CLoose[]>();
function loose(list: string): CLoose[] {
  const was = kept.get(list);
  if (was) return was;
  const { fps, n } = CQ_LISTS[list], loop = list === 'idle' || list === 'walk', per = 120 / fps, dt = 1 / 120, out: CLoose[] = [], at = (t: number): CPose => carrionPose(list, t).P;
  const P0 = at(0), A0 = shackleOf(P0), LINK = 10.5, floor = (P: CPose): number => (P.drop ? -1e9 : 1.8);
  const cur: V3[] = [1, 2, 3].map((k) => [A0[0] - k * 2, A0[1] + k * 3, Math.max(2, A0[2] - k * LINK)]), old = cur.slice();
  const tr = ([1, -1] as const).map((s) => wingBones(P0, s).trail.map((v) => ({ x: v as V3, v: [0, 0, 0] as V3 })));
  let hang: V3 = [0, 0, -1], hv: V3 = [0, 0, 0], prev = P0.body, vel: V3 = [0, 0, 0];
  const run = (t: number): void => {
    const P = at(t), A = shackleOf(P);
    const V = mul(sub(P.body, prev), 120); prev = P.body;
    vel = lerp3(vel, len(V) > 1600 ? mul(V, 1600 / len(V)) : V, 0.2);
    for (let k = 0; k < 3; k++) { const q = cur[k], d = mul(sub(q, old[k]), 0.985); old[k] = q; cur[k] = add(add(q, len(d) > 9 ? mul(d, 9 / len(d)) : d), [0, 0, -900 * dt * dt]); }
    for (let it = 0; it < 6; it++) for (let k = 0; k < 3; k++) {
      const a = k ? cur[k - 1] : A, d = sub(cur[k], a), g = LINK / (len(d) || 1), fix = mul(d, g - 1);
      if (k) { cur[k - 1] = sub(cur[k - 1], mul(fix, 0.5)); cur[k] = add(cur[k], mul(fix, 0.5)); } else cur[k] = add(cur[k], fix);
      if (cur[k][2] < floor(P)) { cur[k] = [mixn(cur[k][0], old[k][0], 0.3), mixn(cur[k][1], old[k][1], 0.3), floor(P)]; }
    }
    ([1, -1] as const).forEach((s, i) => wingBones(P, s).trail.forEach((goal, j) => { const q = tr[i][j]; q.v = add(mul(q.v, 1 - 26 * dt), mul(sub(goal, q.x), 900 * dt)); q.x = norm(add(q.x, mul(q.v, dt)), goal); }));
    const want = norm(add([0, 0, -1], mul(vel, -0.0035)), [0, 0, -1]);
    hv = add(mul(hv, 1 - 14 * dt), mul(sub(want, hang), 340 * dt)); hang = norm(add(hang, mul(hv, dt)), [0, 0, -1]);
  };
  for (let i = loop ? -2 * n * per : -60; i < 0; i++) run(loop ? i * dt + 2 * n / fps : 0);
  for (let i = 0; i < n; i++) { for (let q = 0; q < per; q++) if (i || q === per - 1) run((i - 1 + (q + 1) / per) / fps); out.push({ chain: cur.slice(), trail: [tr[0].map((q) => q.x), tr[1].map((q) => q.x)], hang }); }
  kept.set(list, out);
  return out;
}

/** HER, picture `i` of one of her lists, from one side. */
export const CAN: Readonly<Record<string, { w: number; h: number; ax: number; ay: number }>> = { dive: { w: 1000, h: 1200, ax: 500, ay: 760 }, fall: { w: 900, h: 1500, ax: 450, ay: 520 } };
export function carrionPicture(list: string, i: number, view: PaintView): CDrawn {
  const t = i / CQ_LISTS[list].fps, { P, fall } = carrionPose(list, t);
  return paintCarrion(P, loose(list)[i], t, view, list !== 'fall', CAN[list], fall);
}

// --- HER ENTRANCE (art/queen_scene.ts: the same scene, beats and times), her new figure in it ------------------------------------------------------------------------------
/** Its lists, as tools/bake_queen_entrance.ts lays them: [name, pictures a second, the moment of each]. */
export function sceneLists(): [string, number, number[]][] {
  const run = (name: string, from: number, to: number, fps: number): [string, number, number[]] => [name, fps, Array.from({ length: Math.max(1, Math.round((to - from) * fps)) }, (_, i) => from + i / fps)];
  const last = run('settle', Q.SETTLE, Q.LONG, 30);
  last[2].push(Q.LONG);
  return [['idle', 10, [-1]], run('fall', 0, Q.SPREAD_AT, 30), run('hold', Q.SPREAD_AT, Q.BEATS, 8), run('beats', Q.BEATS, Q.FOLD, 20), run('fold', Q.FOLD, Q.SCREAM, 20), run('scream', Q.SCREAM, Q.SETTLE, 15), last];
}
const sceneP = (s: number, other: boolean): CPose => {
  const P = Q.sceneBody(s, other), k = sm((s - Q.SETTLE - 0.12) / (Q.LONG - Q.SETTLE - 0.14)), cry = s > Q.SCREAM ? 1 - sm((s - Q.SETTLE + 0.1) / 0.3) : sm((s - Q.FOLD) / 0.5);
  // (in the great pose one eye is on him: her head laid over; in the scream her neck runs out taut)
  const eye = s < Q.FOLD ? sm((s - Q.SPREAD_AT) / 0.1) : 1 - sm((s - Q.FOLD) / 0.4);
  const T: CPose = { ...P, look: norm(lerp3(P.look, [0.62, other ? -0.75 : 0.75, -0.3], eye)), tilt: s < Q.FOLD ? 20 * sm((s - Q.SPREAD_AT) / 0.1) : 20 * (1 - sm((s - Q.FOLD) / 0.4)), cord: s < Q.SPREAD_AT ? 0.8 : Math.max(0.25, cry) };
  return sound(k >= 1 ? R : mixPose(T, { ...R, feet: T.feet }, k));
};
/** One moment of it, from the one front (`other`: the other). */
export function scenePicture(s: number, other: boolean): CDrawn {
  const L = loose('idle')[0], end = s >= Q.LONG - 1e-6, P = sceneP(s, other), was = sceneP(Math.max(0, s - 0.07), other), k = sm((s - Q.SETTLE) / 0.4);
  const v = mul(sub(P.body, was.body), 1 / 0.07), hang = norm(add(mul([0, 0, -1] as V3, 1), mul(v, -0.0016)), [0, 0, -1]), A = shackleOf(P), A0 = shackleOf(R);
  const chain = [1, 2, 3].map((n): V3 => { const q = add(A, mul(hang, 10.5 * n)), low: V3 = q[2] < 2 ? [A[0] - 5 * n, A[1] + 7 * n, 2] : q; return lerp3(low, add(A, sub(L.chain[n - 1], A0)), k); });
  const tr = ([1, -1] as const).map((sd, i) => wingBones(was, sd).trail.map((q, j) => (end ? L.trail[i][j] : q)));
  const d0 = Q.turnAt(s), can = end ? undefined : { w: 1500, h: 1100, ax: 750, ay: 800 };
  return paintCarrion(end ? R : P, end ? L : { chain, trail: [tr[0], tr[1]], hang }, end ? 0 : s, `turn${other ? -90 - d0 : d0}` as PaintView, true, can);
}
