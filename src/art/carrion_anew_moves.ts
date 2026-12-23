// THE CARRION QUEEN PAINTED ANEW: HOW SHE MOVES. Her moves, their times, reaches and blows are today's to the frame (art/carrion_queen_action.ts QA_*, his
// picks at its head); the bodies are new wherever she only lifted a wing:
//   HER STAND: her head dead still in the air, one eye on him, while her body goes on under it; then it snaps to another place, laid over the other way.
//   HER HOP: both feet, and her wings as hands: her wrists come down on the rock before her and she swings through them.
//   HER RAKE (“The rakes are lackluster”): she throws herself BACK in the air, her wings a wall behind her, and comes feet first, all of her behind two open claws.
//   HER GUST slung as a slinger does; HER DIVE falls on its claws with all of her; HER CALL to three sides; THE ECLIPSE shuts her up and throws her open: at each one's keys.
//   HER DEATH, his pick, off the edge: one wing catches it, tears; she turns over once, dark against the light below, growing small; her feathers come up after.
// Her neck's two cords draw tight before every blow (`cord`). What swings (chain, feathers, skin) is stepped 120 times a second after the body (`loose`).
import { frameOf, mixn, paintCarrion, shackleOf } from './carrion_anew';
import type { CDrawn, CFall, CLoose, CPose } from './carrion_anew';
import { MANTLE, lifted, mixWing, standPose, wingBones } from './carrion_queen2';
import type { WingPose } from './carrion_queen2';
import { Q2_CALL, Q2_DIE, Q2_REEL } from './carrion_queen2_moves';
import { EIGHT_VIEW } from './facings_turn';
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

// --- HER STAND: 4.0 s ----------------------------------------------------------------------------------------------------------------------------------------
// (THE OWNER, 23 Dec 2026, of her walk: “it’s too much movement, really jerky in the wings”: her wings lie folded along her back and stay there; she watches, with one slow
// turn of her head)
export const STAND_T = 4.0;
/** Folded along her back, the tips crossed over her tail. */
const FOLD: WingPose = { arm: [-0.93, 0.14, -0.12], fore: [0.97, 0.03, 0.2], hand: [-0.92, -0.35, -0.16], top: [0.05, 0.8, 0.6], tipTop: [0.02, 0.45, 0.9], open: 0.04, fan: 0.03 };
/** Her wings folded, her left tip lying over her right; `up`: a breath at her shoulders, degrees. */
const folded = (up = 0): [WingPose, WingPose] => [lifted({ ...FOLD, hand: [-0.92, -0.35, -0.1] }, up), lifted(FOLD, up)];
const HEAD0: V3 = [86, 8, 132];
export function stand(t: number): CPose {
  const T = ((t % STAND_T) + STAND_T) % STAND_T, a = (T / STAND_T) * Math.PI * 2, br = Math.sin(a * 2);
  // (one eye on him; from 1.2 s slowly round to the other; back at 2.9)
  const k = sm((T - 1.2) / 0.8) - sm((T - 2.9) / 0.8);
  return { ...(standPose(0) as CPose), body: [-3, 0, 90 + 1.2 * br], pitch: 22 + 0.8 * br, yaw: 0, roll: 0,
    head: lerp3(HEAD0, [82, -20, 136], k), look: norm(lerp3([0.72, 0.62, -0.3], [0.72, -0.62, -0.3], k)), tilt: mixn(-16, 18, k), gape: 0, cord: 0.12, tail: 0.25, heat: 0.4 + 0.1 * br, lit: 1, ruffle: 0.14 + 0.08 * br,
    wings: folded(1.2 * br), feet: [[4, 20, 0], [-3, -20, 0]], grasp: [0.25, 0.25] };
}
const R = stand(0);

// --- HER WALK: two long steps in 28 pictures at 30 a second, the rock going by at 3.75 tiles a second ----------------------------------------------------------------------
export const HOP_T = 28 / 30, WALK_PACE = 3.75;
/** Down so much of a step's round. */
const DOWN_K = 0.6;
export function hop(t: number): CPose {
  const T = ((t % HOP_T) + HOP_T) % HOP_T, v = WALK_PACE * QA_TILE, ph = T / HOP_T, half = (v * HOP_T * DOWN_K) / 2;
  // (a foot: 0 under her, taking her weight; it goes back with the rock; lifted, folded shut, swung from the hip, opened wide as it comes down)
  const foot = (p0: number, y: number): { p: V3; g: number } => {
    const p = ((p0 % 1) + 1) % 1;
    if (p <= DOWN_K / 2 || p >= 1 - DOWN_K / 2) return { p: [-v * HOP_T * (p > 0.5 ? p - 1 : p), y, 0], g: 0 };
    const k = (p - DOWN_K / 2) / (1 - DOWN_K);
    return { p: [mixn(-half, half, sm(k)) + 5 * Math.sin(Math.PI * k), y * (1 - 0.18 * Math.sin(Math.PI * k)), 25 * Math.sin(Math.PI * k) ** 0.9], g: Math.sin(Math.PI * cl(k / 0.86)) };
  };
  const A = foot(ph, 19), B = foot(ph + 0.5, -19), side = Math.cos(ph * Math.PI * 2), dip = Math.cos(ph * Math.PI * 4);
  // (her head hangs still in the air through half of each step, the rest of her going on under it; then slides forward to its next place)
  const s2 = (ph * 2 + 0.275) % 1, far = (v * HOP_T * 0.55) / 4, hx = s2 < 0.55 ? far * (1 - (2 * s2) / 0.55) : far * (2 * sm((s2 - 0.55) / 0.45) - 1);
  return w_(R, { body: [1, 4.5 * side, 89 + 2 * dip], pitch: 16, yaw: 4 * Math.sin(ph * Math.PI * 2), roll: 3.5 * side, head: [HEAD0[0] + 2 + hx, HEAD0[1], HEAD0[2] - 6], look: norm([0.78, 0.5, -0.3]), tilt: -14, cord: 0.15 + 0.1 * (s2 > 0.55 ? Math.sin((Math.PI * (s2 - 0.55)) / 0.45) : 0),
    wings: folded(), feet: [A.p, B.p], grasp: [A.g, B.g], tail: 0.2, ruffle: 0.14 });
}
/** Her wings as hands: her wrists on the rock before her, her fingers folded back off it. */
const PROP = (x: number): WingPose => ({ arm: [0.3 + 0.35 * x, 0.88, -0.32], fore: [0.12 + 0.55 * x, 0.12, -0.95], hand: [-0.72, 0.5, 0.42], top: [-0.5, 0.75, 0.3], tipTop: [-0.3, 0.6, 0.7], open: 0.62, fan: 0.42 });
const SPRUNG: WingPose = { arm: [-0.15, 0.82, 0.55], fore: [-0.1, 0.96, 0.25], hand: [-0.4, 0.86, 0.1], top: [-0.62, 0, 0.8], tipTop: [-0.6, 0.1, 0.8], open: 1, fan: 0.85 };
// --- HER RAKE: thrown back, hung, feet first, all of her behind two open claws ----------------------------------------------------------------------------------------
const WALL: WingPose = { arm: [-0.28, 0.72, 0.66], fore: [-0.1, 0.9, 0.44], hand: [0.02, 0.86, 0.5], top: [-0.93, -0.05, 0.1], tipTop: [-0.95, 0, 0.12], open: 1, fan: 1 };
const HEAVE: WingPose = { arm: [0.4, 0.85, -0.25], fore: [0.55, 0.75, -0.35], hand: [0.72, 0.5, -0.45], top: [0, 0.35, 0.94], tipTop: [0.2, 0.4, 0.9], open: 1, fan: 1 };
const X = QA_RAKE.landX, FT = (dx: number, z: number, y = 19): [V3, V3] => [[4 + dx, y, z], [-3 + dx, -y, z]];
const RAKE: Beat[] = (() => {
  const [h0, h1] = QA_RAKE.hold;
  const HUNG = w_(R, { body: [-76, 0, 120], pitch: 74, yaw: 0, roll: 0, head: [-14, 0, 208], look: norm([1, 0, -0.5]), tilt: 0, cord: 1, gape: 0.8, wings: both(WALL), feet: [[6, 22, 124], [1, -22, 133]], grasp: [0, 0], tail: 1, heat: 1, ruffle: 0.9 });
  return [[0, R],
    // (down on her haunches, her wings forward over her: then the whole of her thrown back off the rock)
    [f(6), w_(R, { body: [4, 0, 58], pitch: 4, yaw: 0, roll: 0, head: [74, 0, 78], look: norm([1, 0, -0.1]), tilt: 0, cord: 0.7, wings: both(lifted(WALL, 10)), feet: R.feet, grasp: [0.9, 0.9], ruffle: 0.7 })],
    [f(12), w_(R, { body: [-34, 0, 104], pitch: 56, yaw: 0, roll: 0, head: [28, 0, 184], look: norm([1, 0, -0.4]), tilt: 0, cord: 0.9, gape: 0.4, wings: both(HEAVE), feet: [[8, 20, 42], [0, -20, 50]], grasp: [0.4, 0.4], tail: 1, heat: 0.8, ruffle: 0.7 }), 'out'],
    [h0, HUNG], [h1, w_(HUNG, { body: [-94, 0, 130], pitch: 80, head: [-34, 0, 218], feet: [[-14, 23, 142], [-19, -23, 151]] })],
    // (feet first: her claws flung out far before her, past him; then dragged in through him to where she comes down)
    [f(31), w_(HUNG, { body: [X - 8, 0, 112], pitch: 62, head: [X + 58, 0, 192], gape: 1, feet: FT(X + 46, 78, 20), wings: both(lifted(WALL, -8)) }), 'lin'],
    [QA_RAKE.hit, w_(HUNG, { body: [X - 26, 0, 72], pitch: 42, head: [X + 50, 0, 152], look: norm([1, 0, -0.6]), gape: 1, feet: FT(X, 0), grasp: [0.5, 0.5], wings: both(lifted(WALL, -14)) }), 'lin'],
    // (all of her comes down on them; her claws shut; her neck goes in over them)
    [f(35), w_(R, { body: [X - 4, 0, 60], pitch: 6, yaw: 0, roll: 0, head: [X + 88, 0, 50], look: norm([1, 0, -0.9]), tilt: 0, cord: 1, gape: 0.9, wings: both({ ...HEAVE, arm: [0.35, 0.8, 0.3], fore: [0.6, 0.78, -0.15] }), feet: FT(X, 0), grasp: [1, 1], tail: 1, heat: 1, ruffle: 0.9 }), 'out'],
    [f(40), w_(R, { body: [X - 10, 0, 66], pitch: 12, yaw: 0, roll: 0, head: [X + 58, 6, 88], look: norm([0.8, 0.5, -0.5]), tilt: -22, cord: 0.6, gape: 0.4, wings: both(mixWing(HEAVE, MANTLE, 0.5)), feet: FT(X, 0), grasp: [1, 1], heat: 0.7 })],
    [QA_RAKE.hop[0], w_(R, { body: [X - 12, 0, 64], pitch: 16, head: [X + 70, 4, 100], tilt: -18, wings: both(SPRUNG), feet: FT(X, 0), grasp: [0.7, 0.7] })],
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

// --- THE OTHERS, NEW FROM THE FIRST FRAME TO THE LAST (the owner, 23 Dec 2026, of another boss: “We’re getting new attack animations as well?”): what each is, when and
// where it lands are today's; the body is not. ---------------------------------------------------------------------------------------------------------------------------
const Pz = (body: V3, pitch: number, yaw: number, roll: number, head: V3, look: V3, W: WingPose | [WingPose, WingPose], feet: [V3, V3], o: Partial<CPose> = {}): CPose =>
  w_(R, { body, pitch, yaw, roll, head, look: norm(look), tilt: 0, cord: 0.8, gape: 0.4, wings: Array.isArray(W) ? W : both(W), feet, grasp: [0.7, 0.7], tail: 0.8, heat: 0.9, ruffle: 0.6, ...o });
const DOWNF: [V3, V3] = R.feet as [V3, V3];
/** Flat on the rock, both, every feather spread. */
const SLAMMED: WingPose = { arm: [0.12, 0.95, -0.38], fore: [0.3, 0.93, -0.3], hand: [0.4, 0.88, -0.05], top: [-0.12, 0.2, 0.97], tipTop: [0, 0.1, 1], open: 1, fan: 1 };
/** Shut to an arrow along her, going up. */
const ARROW: WingPose = { arm: [-0.45, 0.42, -0.78], fore: [-0.3, 0.2, -0.93], hand: [-0.25, 0.1, -0.96], top: [-0.8, 0.5, 0.2], tipTop: [-0.8, 0.5, 0.2], open: 0.45, fan: 0.12 };
/** Streaming up over her as she comes down. */
const STREAM: WingPose = { arm: [-0.35, 0.4, 0.85], fore: [-0.25, 0.25, 0.94], hand: [-0.3, 0.3, 0.9], top: [-0.85, 0.35, 0], tipTop: [-0.85, 0.4, 0], open: 0.6, fan: 0.35 };
/** Slung: the arm that does it wound back over her shoulder; before her, the other; and slung across. */
const WOUND: WingPose = { arm: [-0.62, 0.42, 0.66], fore: [-0.7, 0.3, 0.64], hand: [-0.5, 0.45, 0.74], top: [-0.35, -0.82, 0.45], tipTop: [-0.25, -0.85, 0.45], open: 1, fan: 1 };
const GUARD: WingPose = { arm: [0.4, 0.86, 0.3], fore: [0.72, 0.62, 0.3], hand: [0.72, 0.52, -0.42], top: [-0.72, 0.45, 0.5], tipTop: [-0.7, 0.5, 0.4], open: 1, fan: 0.9 };
const SLUNG: WingPose = { arm: [0.74, 0.62, 0.22], fore: [0.94, 0.28, 0.12], hand: [0.92, -0.1, -0.3], top: [-0.4, 0.8, 0.45], tipTop: [-0.35, 0.85, 0.35], open: 1, fan: 1 };
const FLUNGOUT: WingPose = { arm: [-0.05, 0.93, 0.36], fore: [0.2, 0.95, 0.22], hand: [0.35, 0.9, 0.1], top: [-0.9, 0.1, 0.4], tipTop: [-0.9, 0.2, 0.3], open: 1, fan: 1 };
/** Closed about her as a cloak is; and drawn up shut over her head. */
const SHUT: WingPose = { arm: [0.42, 0.84, 0.32], fore: [0.8, -0.58, -0.1], hand: [-0.1, -0.12, -0.98], top: [0.62, 0.62, 0.45], tipTop: [0.85, 0.45, 0.1], open: 0.95, fan: 0.35 };
const STEEPLE: WingPose = { arm: [0.22, 0.6, 0.77], fore: [0.25, -0.3, 0.92], hand: [0.05, -0.2, 0.98], top: [0.75, 0.6, 0.1], tipTop: [0.8, 0.55, 0.1], open: 0.95, fan: 0.4 };
/** Thrown open to their widest. */
const WIDEST: WingPose = { arm: [-0.05, 0.78, 0.62], fore: [0.12, 0.92, 0.36], hand: [0.1, 0.95, 0.3], top: [-0.95, 0.05, 0.25], tipTop: [-0.95, 0.1, 0.25], open: 1, fan: 1 };

/** HER GUST: she winds up as a slinger does, turned half away on wide feet, one wing over her shoulder, and slings the air out of it: feet, hips, back, neck, the wing last; it turns her
 * right round after it, and drags her back over the rock. */
const GUST: Beat[] = (() => {
  const wide: [V3, V3] = [[26, 24, 0], [-34, -24, 0]], in_: [V3, V3] = [[26, 24, 0], [44, -22, 0]];
  const W0 = Pz([-24, -6, 84], 36, -58, -14, [46, 14, 152], [1, 0.1, -0.35], [GUARD, WOUND], wide, { cord: 1, gape: 0.7, heat: 1, ruffle: 1, tail: 1 });
  return [[0, R],
    [f(7), Pz([-6, 0, 60], 6, -20, -4, [82, 6, 92], [1, 0.1, -0.3], [GUARD, mixWing(MANTLE, WOUND, 0.5)], [[16, 23, 8], [-14, -22, 0]])],
    [QA_GUST.hold[0], W0], [QA_GUST.hold[1], w_(W0, { body: [-30, -8, 78], yaw: -70, roll: -20, head: [36, 14, 148] })],
    [f(31), Pz([4, -2, 84], 26, -8, 2, [84, 4, 130], [1, 0, -0.2], [FLUNGOUT, mixWing(WOUND, SLUNG, 0.42)], [[26, 24, 0], [18, -26, 22]], { gape: 1, cord: 1, heat: 1 }), 'lin'],
    [QA_GUST.hit, Pz([26, 2, 74], 8, 34, 16, [108, 8, 146], [1, 0, -0.35], [FLUNGOUT, SLUNG], in_, { gape: 1, cord: 1, heat: 1, grasp: [1, 1], ruffle: 1, tail: 1 }), 'lin'],
    [f(37), Pz([24, 8, 58], -2, 74, 22, [100, -34, 70], [1, -0.35, -0.2], [WALL, mixWing(SLUNG, SLAMMED, 0.45)], in_, { gape: 0.8, cord: 0.8, grasp: [1, 1] }), 'out'],
    [f(45), Pz([0, 4, 66], 14, 30, 6, [84, -10, 104], [1, -0.2, -0.3], [SPRUNG, FLUNGOUT], [[12, 23, 0], [14, -22, 0]], { gape: 0.3, cord: 0.4, heat: 0.6 })],
    [QA_GUST.long, R]];
})();

/** Wide and still, as she glides; her hands a little up. */
const WIDE: WingPose = { arm: [0.02, 0.97, 0.2], fore: [0.16, 0.98, 0.1], hand: [-0.02, 0.98, 0.2], top: [-0.16, 0, 0.98], tipTop: [-0.12, -0.1, 0.98], open: 1, fan: 1 };
/** Thrown up over her back, before the beat. */
const HIGHUP: WingPose = { arm: [-0.12, 0.5, 0.86], fore: [-0.02, 0.62, 0.78], hand: [0.05, 0.5, 0.86], top: [-0.96, 0, 0.1], tipTop: [-0.96, 0, 0.1], open: 1, fan: 1 };
/** HER GLIDE (a way too long to walk): one great beat, and low over the rock on wide still wings, her feet hanging; braked, and folded as she lands. Off for 16 pictures; one held; down
 * for 18. */
export const GLIDE = { off: 16, land: 18, n: 36, touch: 27 } as const;
const GLIDEK: Beat[] = (() => {
  const on = Pz([4, 0, 98], 4, 0, 0, [98, 4, 112], [0.9, 0.35, -0.3], WIDE, [[-34, 15, 46], [-42, -15, 43]], { gape: 0, cord: 0.25, tail: 0.7, heat: 0.5, ruffle: 0.1, grasp: [0.75, 0.75], tilt: -10 });
  return [[0, R],
    [f(8), Pz([4, 0, 58], 8, 0, 0, [88, 4, 92], [0.9, 0.3, -0.2], HIGHUP, DOWNF, { gape: 0, cord: 0.3, ruffle: 0.2, grasp: [0.9, 0.9] })],
    [f(12), Pz([8, 0, 88], 20, 0, 0, [92, 4, 124], [0.9, 0.3, -0.2], lifted(WIDE, -34), [[-10, 18, 14], [-22, -18, 18]], { gape: 0, cord: 0.3 }), 'in'],
    [f(GLIDE.off), on], [f(GLIDE.land), on],
    [f(23), Pz([-10, 0, 88], 34, 0, 0, [72, 4, 142], [0.9, 0.3, -0.4], WALL, [[22, 19, 22], [14, -19, 25]], { gape: 0, cord: 0.3, tail: 1, grasp: [0, 0] })],
    [f(GLIDE.touch), Pz([-4, 0, 60], 14, 0, 0, [84, 6, 100], [0.8, 0.5, -0.3], mixWing(WALL, FOLD, 0.35), DOWNF, { gape: 0, cord: 0.2, grasp: [0.4, 0.4], tail: 0.6 })],
    [f(GLIDE.n - 1), R]];
})();

/** THE DROP (the owner, 23 Dec 2026: “I’d like a move where she flies way up and you see a small shadow that gets bigger as she dives and slams into the ground”). Her pictures: down on her
 * haunches, her whole wing up, ONE beat (`beat`), and straight up out of the picture (`gone`); then nothing of her, as long as the game likes; she comes in through the top of it feet first (`back`) and the ground
 * breaks (`hit`); to her knees in it, thrown open, she tears at it for a second; out (`free`), and folds. */
export const DROP = { beat: f(13), gone: f(24), back: f(26), hit: f(29), free: f(59), long: f(72) } as const;
const DIVEK: Beat[] = (() => {
  const up = (z: number, W: WingPose, roll = 0): CPose => Pz([0, 0, z], 82, 0, roll, [14, 0, z + 98], [0.15, 0, 1], W, [[-14, 11, z - 74], [-18, -11, z - 78]], { gape: 0.1, cord: 1, ruffle: 0, grasp: [1, 1], tail: 0.3 });
  const down = (z: number): CPose => Pz([-6, 0, z], 64, 0, 0, [30, 0, z + 84], [0.7, 0, -0.72], STREAM, [[14, 17, z - 78], [8, -17, z - 74]], { gape: 1, cord: 1, heat: 1, ruffle: 0, grasp: [0, 0], tail: 0.2 });
  const IN_: [V3, V3] = [[8, 20, -36], [0, -20, -36]], at = (b: V3, pitch: number, roll: number, head: V3, look: V3, W: WingPose | [WingPose, WingPose], o: Partial<CPose> = {}): CPose => Pz(b, pitch, 0, roll, head, look, W, IN_, { grasp: [1, 1], ...o });
  return [[0, R],
    [f(5), Pz([2, 0, 50], 2, 0, 0, [84, 0, 64], [0.9, 0, 0.3], mixWing(FOLD, HIGHUP, 0.55), DOWNF, { gape: 0, cord: 0.6, grasp: [1, 1] })],
    [f(9), Pz([0, 0, 54], 16, 0, 0, [70, 0, 98], [0.7, 0, 0.7], HIGHUP, DOWNF, { gape: 0.2, cord: 0.9, grasp: [1, 1], ruffle: 0.8, tail: 1 })],
    [DROP.beat, Pz([2, 0, 98], 44, 0, 0, [54, 0, 176], [0.4, 0, 0.9], lifted(WIDE, -42), [[-2, 18, 18], [-8, -18, 16]], { gape: 0.3, cord: 1, grasp: [1, 1], ruffle: 0.6, tail: 1 }), 'in'],
    [f(16), up(196, mixWing(lifted(WIDE, -42), ARROW, 0.7), 20), 'lin'], [f(20), up(450, ARROW, 100), 'in'], [DROP.gone, up(800, ARROW, 200), 'lin'], [f(25), up(800, ARROW, 200)],
    [DROP.back, down(690), 'lin'], [f(28), down(230), 'lin'],
    [DROP.hit, at([-4, 0, 60], 34, 0, [52, 0, 116], [0.9, 0, -0.6], mixWing(STREAM, WIDEST, 0.45), { gape: 1, heat: 1, ruffle: 1, tail: 1 }), 'lin'],
    // (all her weight comes after her: down to the breast, her wings flung wide on the ground; and up)
    [f(31), at([6, 0, 34], -4, 0, [96, 0, 22], [1, 0, -0.6], lifted(SLAMMED, 6), { gape: 0.8, heat: 1, ruffle: 1, tail: 1 }), 'out'],
    [f(36), at([-4, 0, 56], 42, 0, [50, 0, 136], [0.7, 0, 0.5], WIDEST, { gape: 0.9, heat: 1, ruffle: 0.9, tail: 1 })],
    // (stuck: she heaves to one side, and to the other, her neck thrashing)
    [f(42), at([-8, 9, 60], 34, 20, [54, 34, 124], [0.7, 0.6, -0.2], [lifted(WIDEST, 14), lifted(WIDEST, -34)], { gape: 0.5, cord: 0.7 })],
    [f(49), at([-4, -9, 60], 34, -20, [54, -34, 124], [0.7, -0.6, -0.2], [lifted(WIDEST, -34), lifted(WIDEST, 14)], { gape: 0.6, cord: 0.7 })],
    [f(55), at([0, 0, 48], 12, 0, [76, 0, 80], [0.9, 0, 0.1], HIGHUP, { gape: 0.3, cord: 0.9 })],
    [DROP.free, Pz([-4, 0, 82], 30, 0, 0, [62, 0, 136], [0.9, 0, -0.1], lifted(WIDE, -36), [[4, 19, 0], [-4, -19, 0]], { gape: 0.8, cord: 1, grasp: [1, 1] }), 'in'],
    [f(63), Pz([-6, 0, 100], 30, 0, 0, [62, 2, 146], [0.9, 0.2, -0.3], lifted(WIDE, 8), [[8, 19, 26], [-6, -19, 30]], { gape: 0.3 })],
    [f(67), Pz([-4, 0, 62], 14, 0, 0, [84, 5, 100], [0.8, 0.4, -0.3], mixWing(WALL, FOLD, 0.4), DOWNF, { gape: 0, cord: 0.3 })],
    [DROP.long, R]];
})();

/** HER CALL: to one side, to the other, to the sky. Before each she rears and draws breath, her neck in its crook; then breast, wings and neck go down and out together, her wings flat on
 * the rock with a slap (at today's three moments). */
const CALLK: Beat[] = (() => {
  const breath = (y: number): CPose => Pz([-14, 0, 88], 40, y, 0, [38 , y * 0.5, 162], [1, y / 60, 0.1], lifted(WALL, 6), DOWNF, { gape: 0.15, cord: 0.2, tilt: -y * 0.5 });
  const out = (y: number): CPose => Pz([12, 0, 56], -4, y * 0.8, y * 0.3, [104, y * 1.5, 84], [1, y / 34, 0.4], SLAMMED, DOWNF, { gape: 1, cord: 1, grasp: [1, 1], heat: 1, ruffle: 1, tail: 1 });
  const sky = Pz([-8, 0, 100], 66, 0, 0, [36, 0, 206], [0.2, 0, 0.98], WIDEST, DOWNF, { gape: 1, cord: 1, heat: 1, ruffle: 1, tail: 1 });
  return [[0, R], [f(8), breath(28)], [f(13), out(34), 'in'], [f(16), out(38)], [f(20), breath(-28)], [f(24), out(-34), 'in'], [f(27), out(-38)], [f(31), w_(breath(0), { body: [2, 0, 60], pitch: 10, head: [70, 0, 96], wings: both(PROP(0.5)) })],
    [f(35), sky, 'in'], [f(40), sky], [f(45), Pz([-2, 0, 76], 24, 0, 0, [82, 4, 122], [1, 0.2, -0.3], SPRUNG, DOWNF, { gape: 0.1, cord: 0.3, heat: 0.6 })], [Q2_CALL.long, R]];
})();

/** THE ECLIPSE: she goes down into herself and shuts her wings about her, and grows: a tall shut thing with fire at its top; then throws herself open, and the light goes. */
const ECLK: Beat[] = (() => {
  const curled = Pz([-8, 0, 58], 26, 0, 0, [30, 0, 84], [0.7, 0, -0.7], SHUT, DOWNF, { gape: 0, cord: 0.2, heat: 0.7, tail: 0.3, ruffle: 0.2 });
  const tall = Pz([-8, 0, 92], 70, 0, 0, [18, 0, 172], [0.8, 0, -0.6], STEEPLE, DOWNF, { gape: 0.1, cord: 0.6, heat: 1, tail: 0.4, ruffle: 0.4, grasp: [1, 1] });
  const open = Pz([-14, 0, 100], 66, 0, 0, [40, 0, 200], [0.25, 0, 0.97], WIDEST, DOWNF, { gape: 1, cord: 1, heat: 1, tail: 1, ruffle: 1, grasp: [1, 1] });
  return [[0, R],
    [QA_ECLIPSE.bow, Pz([6, 0, 56], -4, 0, 0, [84, 0, 48], [1, 0, -0.6], mixWing(MANTLE, SHUT, 0.45), DOWNF, { gape: 0.1 })],
    [f(17), curled], [QA_ECLIPSE.hold[0], w_(curled, { body: [-8, 0, 64], pitch: 38, head: [24, 0, 104], wings: both(mixWing(SHUT, STEEPLE, 0.25)) })],
    [f(44), tall], [QA_ECLIPSE.hold[1], w_(tall, { body: [-6, 0, 84], pitch: 60 })],
    [QA_ECLIPSE.hit, open, 'lin'], [f(55), w_(open, { body: [-18, 0, 102], wings: both(lifted(WIDEST, -7)) }), 'out'], [f(66), w_(open, { wings: both(lifted(WIDEST, -12)), gape: 0.8 })],
    [f(76), Pz([-2, 0, 74], 22, 0, 0, [88, -8, 112], [1, -0.3, -0.4], mixWing(WIDEST, MANTLE, 0.6), DOWNF, { gape: 0.4, cord: 0.4, heat: 0.8, tilt: 20 })], [QA_ECLIPSE.long, R]];
})();

/** STRUCK: spun off her line, one foot off the rock, a wing thrown out to catch herself. */
const REELK: Beat[] = [[0, R],
  [0.08, Pz([-16, 10, 78], 34, 30, 26, [40, 44, 136], [0.3, 0.9, 0.3], [SLAMMED, WALL], [[2, 26, 0], [-14, -26, 26]], { gape: 0.9, ruffle: 1, tail: 1, cord: 0.6 }), 'out'],
  [0.22, Pz([-8, 2, 66], 12, 8, 6, [92, 12, 92], [1, 0.1, -0.4], [SPRUNG, FLUNGOUT], [[2, 24, 0], [-16, -24, 0]], { gape: 0.6, ruffle: 0.8, cord: 0.8 })], [Q2_REEL, R]];

const OWN: Readonly<Record<string, { K: Beat[]; hold?: readonly [number, number]; shake: number }>> = {
  gust: { K: GUST, hold: QA_GUST.hold, shake: 2.6 }, dive: { K: DIVEK, hold: [f(33), f(57)], shake: 2.4 }, glide: { K: GLIDEK, shake: 0 }, call: { K: CALLK, hold: [f(35), f(40)], shake: 3 }, eclipse: { K: ECLK, hold: [f(28), f(50)], shake: 1.6 }, reel: { K: REELK, shake: 0 } };
function own(move: string, t: number): CPose {
  const { K, hold, shake } = OWN[move], P = beats(K, t);
  if (!hold) return P;
  if (move === 'dive' && t > DROP.hit - 1e-4 && t < DROP.free - 1e-4) P.sunk = true;
  // (held, she shakes: what is wound up in her; on her opened wings after the Eclipse too)
  const h = Math.max(sm((t - hold[0]) * 12) * (1 - sm((t - hold[1] + 0.05) * 18)), move === 'eclipse' ? bump(t, f(53), f(70)) * 1.6 : 0), s = Math.sin(t * 37) * shake * h;
  return { ...P, wings: [lifted(P.wings[0], s), lifted(P.wings[1], -s)], head: add(P.head, [0, 0, s * 0.5]) };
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
const LONG: Record<string, number> = { idle: STAND_T, walk: HOP_T, attack: QA_RAKE.long, reel: Q2_REEL, gust: QA_GUST.long, dive: DROP.long, glide: f(GLIDE.n), call: Q2_CALL.long, eclipse: QA_ECLIPSE.long, fall: DIE.long };
/** No leg longer than it is: a foot too far off is nearer. */
function sound(P: CPose): CPose {
  const [F, l, u] = frameOf(P), foot = (i: 0 | 1): V3 => { const hip = add(P.body, add(mul(F, -8), add(mul(l, i ? -11 : 11), mul(u, -10)))), a = add(P.feet[i], [0, 0, 6]), v = sub(a, hip), d = len(v); return d <= 89 ? P.feet[i] : add(add(hip, mul(v, 89 / d)), [0, 0, -6]); };
  return { ...P, feet: [foot(0), foot(1)] };
}
/** The same turned over, left for right (her body stays as it is made: only what each side does is changed about). */
const about = (P: CPose): CPose => {
  const m = (v: V3): V3 => [v[0], -v[1], v[2]];
  return { ...P, body: m(P.body), head: m(P.head), look: m(P.look), yaw: -P.yaw, roll: -P.roll, tilt: -P.tilt, wings: [P.wings[1], P.wings[0]], feet: [m(P.feet[1]), m(P.feet[0])], grasp: [P.grasp[1], P.grasp[0]] };
};
/** (`other`: her fall seen facing down and to the left, where the rock is on her right: it is her right wing that catches it) */
export function carrionPose(list: string, t: number, other = false): { P: CPose; fall?: CFall } {
  if (list === 'fall') { const q = die(t), P = sound(q.P); return { P: other ? about(P) : P, fall: q.fall }; }
  return { P: sound(list === 'idle' ? stand(t) : list === 'walk' ? hop(t) : list === 'attack' ? rake(t) : own(list, t)) };
}

/** Her lists as the game asks for them: pictures a second (today's), how many, and which of them are painted (each other one shows the painted one before it). */
export interface CList { fps: number; n: number; own: readonly number[] }
const every = (n: number, ...r: readonly (readonly [number, number])[]): number[] => { const o: number[] = []; let i = 0; for (const [to, by] of r) for (; i < to; i += by) o.push(i); return o.filter((v) => v < n); };
export const CQ_LISTS: Readonly<Record<string, CList>> = {
  // (her head turning, every picture; still, one in five)
  idle: { fps: 15, n: 60, own: every(60, [18, 5], [31, 1], [43, 5], [56, 1], [60, 5]) },
  walk: { fps: 30, n: 28, own: every(28, [28, 1]) },
  glide: { fps: 30, n: 36, own: every(36, [17, 1], [18, 2], [36, 1]) },
  attack: { fps: 30, n: 57, own: every(57, [18, 3], [30, 4], [37, 1], [57, 3]) },
  reel: { fps: 30, n: 15, own: every(15, [15, 2]) },
  gust: { fps: 30, n: 61, own: every(61, [14, 3], [29, 4], [38, 1], [61, 3]) },
  dive: { fps: 30, n: 73, own: every(73, [6, 2], [23, 1], [25, 3], [33, 1], [54, 2], [68, 1], [73, 2]) },
  call: { fps: 30, n: 52, own: [0, 3, 6, 8, 10, 11, 12, 13, 15, 17, 19, 21, 22, 23, 24, 26, 28, 30, 32, 33, 34, 35, 38, 41, 43, 45, 48, 50] },
  eclipse: { fps: 30, n: 91, own: every(91, [24, 3], [50, 4], [56, 1], [91, 4]) },
  fall: { fps: 20, n: 61, own: every(61, [16, 2], [22, 1], [32, 2], [61, 2]) },
};
/** The painted picture frame `i` of a list shows. */
export const shownAs = (list: string, i: number): number => { const o = CQ_LISTS[list].own; let k = 0; while (k + 1 < o.length && o[k + 1] <= i) k++; return o[k]; };

// --- WHAT SWINGS AFTER HER, stepped 120 times a second -------------------------------------------------------------------------------------------------------------------
const kept = new Map<string, CLoose[]>();
function loose(list: string, other = false): CLoose[] {
  const key = other ? `${list}L` : list, was = kept.get(key);
  if (was) return was;
  const { fps, n } = CQ_LISTS[list], loop = list === 'idle' || list === 'walk', per = 120 / fps, dt = 1 / 120, out: CLoose[] = [], at = (t: number): CPose => carrionPose(list, t, other).P;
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
  kept.set(key, out);
  return out;
}

/** HER, picture `i` of one of her lists, from one side. */
export function carrionPicture(list: string, i: number, view: PaintView): CDrawn {
  const t = i / CQ_LISTS[list].fps, other = list === 'fall' && view === EIGHT_VIEW.frontL, { P, fall } = carrionPose(list, t, other);
  return paintCarrion(P, loose(list, other)[i], t, view, list !== 'fall', fall);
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
  const T: CPose = { ...P, look: norm(lerp3(P.look, [0.62, other ? -0.75 : 0.75, -0.3], eye)), tilt: (other ? 20 : -20) * eye, cord: s < Q.SPREAD_AT ? 0.8 : Math.max(0.25, cry) };
  return sound(k >= 1 ? R : mixPose(T, { ...R, feet: T.feet }, k));
};
/** One moment of it, from the one front (`other`: the other). */
export function scenePicture(s: number, other: boolean): CDrawn {
  const L = loose('idle')[0], end = s >= Q.LONG - 1e-6, P = sceneP(s, other), was = sceneP(Math.max(0, s - 0.07), other), k = sm((s - Q.SETTLE) / 0.4);
  const v = mul(sub(P.body, was.body), 1 / 0.07), hang = norm(add(mul([0, 0, -1] as V3, 1), mul(v, -0.0016)), [0, 0, -1]), A = shackleOf(P), A0 = shackleOf(R);
  const chain = [1, 2, 3].map((n): V3 => { const q = add(A, mul(hang, 10.5 * n)), low: V3 = q[2] < 2 ? [A[0] - 5 * n, A[1] + 7 * n, 2] : q; return lerp3(low, add(A, sub(L.chain[n - 1], A0)), k); });
  const tr = ([1, -1] as const).map((sd, i) => wingBones(was, sd).trail.map((q, j) => (end ? L.trail[i][j] : q)));
  const d0 = Q.turnAt(s);
  return paintCarrion(end ? R : P, end ? L : { chain, trail: [tr[0], tr[1]], hang }, end ? 0 : s, `turn${other ? -90 - d0 : d0}` as PaintView);
}
