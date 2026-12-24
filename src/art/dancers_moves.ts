// FLOOR 17'S MASKED DANCERS ANEW, HOW THEY MOVE: every list the game plays, as long as it has always been and with its blow on its own moment
// (godot/scripts/act3/dancer.gd), and two the old have not: `doze` (a dancer whose partner is gone, asleep on his feet), `fly` (struck down and
// thrown). His picks stay: they waltz in pairs, whirl as they come, stop dead at the chime, fling the lady down a lane, spin into you when alone, and
// die in one last pirouette, the mask rolling away.
import { D, TAU, TILE3, clamp01, easeIn, easeOut, jointsOf, keyed, lerp, linear, mod, planted, smooth } from './desert_kit';
import type { Key } from './desert_kit';
import type { V3 } from './skeleton';
import { clip, cloth, doze, fly, reel } from './city_moves';
import type { CityClip } from './city_moves';
import { YAWS } from './city_small';
import type { Drawn } from './city_small';
import type { CityPose, Folk } from './city_folk';
import { DANCE_CANVAS, DBUILD, PARTNER, dframe, drest, isLady, paintDancer } from './dancers_anew';
import type { DancePose, Dancer, Danced } from './dancers_anew';

type P = DancePose;
type K = Key<P>;
type C = CityClip<P>;
const F = (w: Dancer): Folk => w as unknown as Folk;
const as = (c: CityClip<CityPose>): C => c as unknown as C;
const rot = (v: readonly [number, number], deg: number): [number, number] => [v[0] * Math.cos(deg * D) - v[1] * Math.sin(deg * D), v[0] * Math.sin(deg * D) + v[1] * Math.cos(deg * D)];

// ------------------------------------------------------------------------------------------------ STANDING; WHIRLING AS THEY COME
const stands = (w: Dancer): C => clip(24, 10, 4, (f) => {
  const R = drest(w), a = (f / 24) * TAU;
  return { ...R, hip: [R.hip[0], 0.8 * Math.sin(a), R.hip[2]] as V3, chest: [R.chest[0] + 1.6 * Math.sin(a), R.chest[1], R.chest[2] + 2 * Math.cos(a)] as V3, head: [R.head[0], R.head[1] + 5 * Math.sin(a), R.head[2] + 8 * Math.sin(a)] as V3,
    handR: [R.handR[0], R.handR[1], R.handR[2] + 1.6 * Math.sin(a + 0.5)] as V3, handL: [R.handL[0], R.handL[1], R.handL[2] + 1.6 * Math.sin(a + 1.4)] as V3, trail: [0.8 * Math.sin(a), 0.8 * Math.cos(a), 0] as V3 };
}, { loop: true }) as unknown as C;
/** Their arms held out as they turn: low and wide, one a little higher. */
const WIDE: Partial<P> = { handR: [5, -22, 40], handL: [5, 21, 47], openR: 1, openL: 1, hips: [0, 0, 0], chest: [-3, 0, 0], hip: [0, 0, 0.4] };
/** THE WHIRL, once round in a second, 16 pictures a second: up on the balls of the feet, one foot past the other; the mask stays on you as long as the
 *  neck lets it, then snaps round (a dancer's spotting). */
const whirl = (w: Dancer): C => clip(16, 16, 1, (f) => {
  const R = drest(w), t = (f / 16) * 360, a = t * D;
  const to = mod(-t + 180, 360) - 180;
  const head = Math.abs(to) <= 90 ? to : Math.sign(to) * 90 * (1 - (Math.abs(to) - 90) / 90);
  const b = Math.cos(a * 4);
  return { ...R, ...WIDE, turn: t, head: [4, 0, head] as V3, hip: [0, 0, 0.6 + 0.8 * b] as V3, footR: [-1 - 2 * b, -3, 3.2 + 1.4 * Math.max(0, b)] as V3, footL: [1 + 2 * b, 3, 3.2 + 1.4 * Math.max(0, -b)] as V3, toeR: 26, toeL: 26,
    flare: isLady(w) ? 0.42 : 0.62, whip: -16, trail: [0, 0, 0] as V3, eyes: 1 };
}, { loop: true }) as unknown as C;

// ------------------------------------------------------------------------------------------------ THE WALTZ
/** In hold: his right hand on her back, hers on his shoulder, the other two joined high out to the side; `turn`: the way he faces; she faces him. */
const APART = 23;
const held = (w: Dancer, turn: number, bob: number): P => {
  const R = drest(w), lady = isLady(w), s = DBUILD[w].size;
  const [x, y] = rot([(lady ? 1 : -1) * APART / 2, 0], turn);
  const out: V3 = [APART / 2 / s, lady ? -20 : 20, 49];
  return { ...R, turn: turn + (lady ? 180 : 0), at: [x, y, 0], hips: [0, 0, 0], chest: lady ? [-12, -4, 0] : [-4, 4, 0], head: lady ? [-6, 0, 26] : [8, 0, 24], hip: [0, 0, -0.6 + 1.2 * bob], footR: [-1.4 - 2 * bob, -3.2, 2.6 + bob], footL: [1.4 + 2 * bob, 3.2, 2.6 + bob], toeR: 16, toeL: 16,
    handL: lady ? [17, 7, 46] : out, handR: lady ? out : [18, -7, 39], openR: 0.3, openL: 0.3, elbowR: [-0.2, -1, 0], elbowL: [-0.2, 1, 0], flare: lady ? 0.2 : 0.26, whip: -9 };
};
const waltz = (w: Dancer): C => clip(16, 16, 1, (f) => held(w, 80 + (f / 16) * 360, 0.5 + 0.5 * Math.cos((f / 16) * TAU * 4)), { loop: true }) as unknown as C;
/** THE CHIME, 58 frames: stopped dead in hold; the mask snaps round to you by 8, the eyes wide; held to 39; the arms sink and they stand, ready. */
const chime = (w: Dancer): C => {
  const R = drest(w), lady = isLady(w);
  // (the game puts each at 7.1 lengths from the pair's middle as the hold breaks; they stood a little further out: from there, and in to their place)
  const [ox, oy] = rot([(lady ? 1 : -1) * (APART / 2 - 7.1), 0], 80);
  const H = { ...held(w, 80, 0.5), at: [ox, oy, 0] as V3 };
  const turned = mod(H.turn + 180, 360) - 180;
  const S: P = { ...H, turn: turned };
  const look = Math.max(-96, Math.min(96, -turned));
  const k = keyed<P>(S, [
    [0, {}] as K, [2, { flare: 0.3, whip: -20 }], [4, { head: [4, 0, S.head[2]], flare: 0 }], [6, { head: [6, lady ? 9 : -9, look], eyes: 2, whip: 6 }, linear], [9, { whip: 0 }],
    [39, {}], [48, { ...R, turn: 0, eyes: 2, head: [6, 0, 0] }], [57, { ...R }],
  ]);
  return clip(58, 30, 5, (f) => k(f), { sharp: [[4, 6], [40, 47]] }) as unknown as C;
};

// ------------------------------------------------------------------------------------------------ THE PARTNER THROW
// (the game's own numbers, act3/dancer.gd THROW: she takes his hands by 0.3 s at 26 lengths to his right; flung in the frames to 1.2 s; the game
// carries her down the lane, 14 tiles a second, slowing, to 2.43 s)
const R_U = 0.6634034720037775 * TILE3;
const REL = 1.1333333;
const FAST = 0.6;
const OMEGA = 360 / (0.15 + (REL - FAST));
const sm = (a: number, b: number, t: number): number => smooth(clamp01((t - a) / (b - a)));
const pairTurn = (t: number): number => (t <= 0.3 ? -90 * sm(0, 0.22, t) : t <= FAST ? -90 + (OMEGA * (t - 0.3) ** 2) / 0.6 : t <= REL ? -90 + OMEGA * 0.15 + OMEGA * (t - FAST) : t <= 1.2 ? 270 + (t > 1.18 ? 90 : -12 * ((t - REL) * 30)) : 360 + 0 * sm(1.3, 1.7, t));
/** HIS: he turns to her, takes both her hands, leans back against her weight and hauls her round, faster; plants his feet and flings his arms open
 *  after her, the whole of him thrown forward by it; stands up out of it. 70 frames, she is gone on 36. */
const flings = (w: Dancer): C => {
  const R = drest(w), s = DBUILD[w].size;
  const grip: Partial<P> = { handR: [15 / s, -4, 42], handL: [15 / s, 4, 42], openR: 0, openL: 0, elbowR: [-0.3, -1, -0.3], elbowL: [-0.3, 1, -0.3] };
  const k = keyed<P>(R, [
    [0, {}] as K,
    [8, { ...grip, hip: [-1, 0, -2], hips: [-6, 0, 0], chest: [-4, 0, 0], head: [2, 0, 0], footR: [-3, -6, 2.4], footL: [4, 6, 2.4] }],
    [18, { hip: [-3, 0, -5], hips: [-14, 0, 0], chest: [-12, 0, 0], flare: 0.5, whip: -20, eyes: 2 }],
    [33, { hip: [-5, 0, -7], hips: [-20, 0, 0], chest: [-16, 0, 0], head: [10, 0, 0], flare: 0.8, whip: -34 }],
    [34, { handR: [11, -13, 31], handL: [15, -3, 35] }, linear],
    [35, { hip: [-3, 0, -8], hips: [-10, 0, -8], chest: [-10, 0, -14], head: [4, 0, 10], footL: [13, 6, 2.2], footR: [-9, -6, 2.4], toeR: 40 }, linear],
    [36, { hip: [17, 0, -8], hips: [30, 0, 20], chest: [26, 0, 30], head: [-36, 0, -30], handR: [47, 5, 62], handL: [10, 31, 62], openR: 1, openL: 1, elbowR: [-0.2, -1, 0.3], elbowL: [-0.2, 1, 0.3], flare: 0.9, whip: 24 }, linear],
    [41, { hip: [14, 0, -11], chest: [34, 0, 38], handR: [37, 24, 28], handL: [-12, 28, 50], flare: 0.6, whip: 34 }, easeOut],
    [50, { hip: [4, 0, -4], hips: [10, 0, 6], chest: [12, 0, 10], head: [-10, 0, -6], flare: 0.1, whip: 0, eyes: 1, toeR: 0, footL: [6, 5, 2.2], footR: [-5, -5, 2.2] }],
    [66, { ...R }], [69, {}],
  ]);
  return clip(70, 30, 2, (f) => { const p = k(f), t = f / 30; return { ...p, turn: pairTurn(t) - (t > REL ? 360 : 0) }; }, { hit: 36, sharp: [[33, 38]] }) as unknown as C;
};
/** HERS: she gives him her hands; swung round him off her feet, lying back in the air at the end of his arms, all her silk behind her; flung, she comes
 *  down on one point and spins like a top, arms up, the skirt flat out; it dies away and she stands. 88 frames. */
const SPIN_T = (2 * 990) / (4 * 360);
const flung = (w: Dancer): C => {
  const R = drest(w), s = DBUILD[w].size;
  const TOP: P = { ...R, hips: [0, 0, 0], chest: [-4, 0, 0], head: [-6, 0, 0], hip: [0, 0, 1.6], footR: [0, -0.6, 3.4], toeR: 50, footL: [4, 5, 16], toeL: 40, kneeL: [0.7, 1, 0.2], handR: [4, -6, 67], handL: [4, 6, 66], openR: 0.6, openL: 0.6, elbowR: [0, -1, 0], elbowL: [0, 1, 0], flare: 0.86, whip: -30, eyes: 2 };
  const reachd = R_U / s - 15 / s;
  const k = keyed<P>(R, [
    [0, {}] as K,
    [8, { handR: [reachd, -4, 42], handL: [reachd, 4, 42], openR: 0, openL: 0, hips: [-4, 0, 0], chest: [-6, 0, 0], head: [6, 0, 0], elbowR: [-0.3, -1, -0.3], elbowL: [-0.3, 1, -0.3] }],
    [18, { hip: [-4, 0, 2], hips: [-26, 0, 0], chest: [-14, 0, 0], head: [16, 0, 0], footR: [6, -3, 7], footL: [10, 3, 9], toeR: 40, toeL: 40, flare: 0.4, trail: [-6, 7, 0], eyes: 2 }],
    [33, { hip: [-9, 0, 5], hips: [-44, 0, 0], chest: [-16, 0, 0], head: [26, 0, 0], footR: [12, -3, 14], footL: [16, 3, 17], flare: 0.66, trail: [-9, 7, 0], whip: -18 }],
    [34, {}], [36, { ...TOP }, linear], [70, { ...TOP }], [76, { ...R, turn: 0, flare: 0.3, whip: 24, handR: [6, -21, 48], handL: [6, 21, 50] }], [87, { ...R }],
  ]);
  return clip(88, 30, 3, (f) => {
    const p = k(f), t = f / 30;
    if (t <= REL + 0.001) { const a = pairTurn(t); const q = rot([R_U, 0], a); const m = sm(0.22, 0.34, t); return { ...p, turn: a + 180 * sm(0, 0.3, t), at: [q[0] * m / 1, (q[1] + R_U) * m, 0] as V3 }; }
    const u = Math.min(SPIN_T, t - REL);
    const turn = 450 + 1440 * u - (1440 / (2 * SPIN_T)) * u * u;
    // (while she is a top one picture serves wherever she has turned to it: sixteen of them, all her sides share)
    const round = f >= 36 && f <= 70;
    return { ...p, at: [0, 0, 0] as V3, turn: round ? Math.round(turn / 22.5) * 22.5 : lerp(turn, 1440, clamp01((f - 70) / 6)) };
  }, { hit: 36, sharp: [[33, 70]] }) as unknown as C;
};

// ------------------------------------------------------------------------------------------------ THE WHIRLING SPIN, one alone
/** 55 frames, struck on 24, the game carrying them 1.25 tiles in the two before it: wound round backwards into a crouch, the arms coiled, the mask still
 *  on you; then up off the floor and round, everything thrown out by it; a second turn, lower, slower; a bow's end, and they stand. */
const spin = (w: Dancer): C => {
  const R = drest(w);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [4, { turn: 24, hip: [0, 0, 1], chest: [-8, 0, 12], handR: [8, -20, 60], handL: [4, 22, 56], openR: 1, openL: 1, head: [0, 0, -30] }],
    [9, { turn: -70, hip: [-2, 0, -8], hips: [6, 0, -14], chest: [16, 0, -30], head: [-10, 0, 94], handR: [10, 9, 34], handL: [-6, 14, 30], openR: 0.2, openL: 0.2, footR: [-6, -5.4, 2.2], footL: [6, 5, 2.2], whip: 22, eyes: 2 }],
    [21, { turn: -104, hip: [-3, 0, -11], hips: [10, 0, -16], chest: [22, 0, -38], head: [-14, 0, 112], handR: [9, 12, 32], handL: [-10, 14, 30], whip: 30 }],
    [22, { turn: 20, hip: [0, 0, 1], hips: [2, 0, 10], chest: [0, 0, 20], head: [-4, 0, -20], handR: [2, -26, 44], handL: [0, 26, 50], openR: 1, openL: 1, flare: 0.7, whip: -40, footR: [-6, -5, 9], footL: [7, 5, 8], toeR: 50, toeL: 50 }, linear],
    [24, { turn: 330, hip: [0, 0, 5], flare: 1, whip: -46, head: [-4, 0, 30], handR: [3, -28, 42], handL: [3, 28, 48] }, linear],
    [29, { turn: 520, hip: [1, 0, -4], hips: [8, 0, 10], chest: [10, 0, 16], footR: [-7, -6, 2.4], footL: [8, 6, 2.2], toeR: 30, toeL: 0, flare: 0.9 }, linear],
    [37, { turn: 672, hip: [2, 0, -6], flare: 0.4, whip: 20, handR: [8, -24, 34], handL: [-8, 24, 44], head: [-6, 0, 20], eyes: 1 }, easeOut],
    [45, { turn: 720, hip: [1, 0, -4], hips: [14, 0, 0], chest: [24, 0, 0], head: [6, 0, 0], flare: 0, whip: 34, handR: [18, -14, 28], handL: [-14, 18, 48], toeR: 0 }],
    [54, { ...R, turn: 720 }],
  ]);
  return clip(55, 30, 4, (f) => k(f), { hit: 24, sharp: [[20, 30]] }) as unknown as C;
};

// ------------------------------------------------------------------------------------------------ STRUCK; DOWN
/** THE LAST PIROUETTE (his pick of 30 Oct), 65 frames, `fps` 20: struck, up on one point and round, too fast, the mask flung off it; two lurches; down
 *  in a spiral, the skirts settling round them; the mask rolls away on its rim, wobbles and lies face up; the Hush goes up out of them. */
const pirouette = (w: Dancer): C => {
  const R = drest(w);
  const k = keyed<P>(R, [
    [0, { hip: [-2, 0, -1], hips: [-8, 0, -14], chest: [-16, -6, -20], head: [-20, -8, -14], handR: [-6, -20, 46], handL: [2, 18, 54], openR: 1, openL: 1, eyes: 2, turn: 0 }] as K,
    [3, { hip: [0, 0, 1.6], hips: [0, 0, 0], chest: [-6, 0, 0], head: [-10, 0, 0], footR: [0, -0.6, 3.4], toeR: 50, footL: [4, 5, 15], kneeL: [0.7, 1, 0.2], handR: [6, -15, 62], handL: [6, 15, 60], flare: 0.8, whip: -30, turn: 150 }, easeIn],
    [11, { turn: 830, flare: 1 }, linear],
    [14, { turn: 900, hip: [3, 3, -4], hips: [6, 16, 0], chest: [10, 18, 0], head: [6, 14, 0], handR: [2, -22, 50], handL: [6, 24, 32], footL: [2, 9, 2.4], footR: [-2, -5, 2.4], toeR: 20, flare: 0.6 }, easeOut],
    [17, { turn: 980, hip: [-2, -3, -6], hips: [-8, -16, 0], chest: [-12, -18, 0], head: [-10, -14, 0], handR: [4, -24, 28], handL: [2, 20, 52], flare: 0.46, kneeL: [1, 0.35, 0] }],
    [22, { turn: 1050, hip: [0, 0, -14], hips: [6, 0, 0], chest: [10, 0, 0], head: [14, 0, 0], footR: [-12, -4.6, 2.6], footL: [-11, 4.6, 2.6], toeR: 58, toeL: 58, kneeR: [1, -0.2, -0.4], kneeL: [1, 0.2, -0.4], handR: [6, -20, 26], handL: [6, 20, 28], flare: 0.3, whip: 26 }, easeIn],
    [27, { turn: 1074, hip: [0, 0, -15.4], hips: [20, 6, 0], chest: [34, 8, 0], head: [30, 8, 0], handR: [18, -12, 6], handL: [19, 13, 7], flare: 0.12, whip: 6, hush: 0.6 }, easeOut],
    [33, { turn: 1080, hip: [2, 0, -20.6], hips: [64, 0, 8], chest: [16, 0, -4], head: [0, 6, 30], handR: [26, -15, 3], handL: [30, 13, 3], footR: [-22, -6, 2.4], footL: [-23, 5, 2.4], toeR: 64, toeL: 64, flare: 0, whip: 0, hush: 1.8 }, easeIn],
    [36, { hip: [3, 0, -22.6], hips: [86, 0, 8], chest: [3, 0, -4], head: [-10, 6, 48], hush: 2.4 }, easeOut],
    [46, { hush: 1.6 }], [52, { hush: 0 }], [64, {}],
  ]);
  // (the mask: off at 8, thrown out to one side; down at 16, a bounce; rolls round in an arc, tips, lies)
  const m = keyed<{ p: V3; r: V3 }>({ p: [4, 0, 56], r: [0, 0, 0] }, [
    [8, { p: [6, 4, 58], r: [0, 40, 0] }], [12, { p: [16, 17, 50], r: [0, 160, 30] }, linear], [16, { p: [23, 24, 5.4], r: [0, 330, 60] }, easeIn], [19, { p: [27, 27, 12], r: [0, 450, 70] }, easeOut], [22, { p: [31, 29, 5.4], r: [0, 560, 80] }, easeIn],
    [32, { p: [38, 20, 5.4], r: [0, 760, 160] }, easeOut], [36, { p: [38, 18, 3.6], r: [-60, 780, 170] }, easeIn], [38, { p: [38, 18, 4.2], r: [-76, 780, 170] }], [40, { p: [38, 18, 3.4], r: [-88, 780, 170] }], [64, {}],
  ]);
  return clip(65, 20, 4, (f) => { const p = k(f), q = m(f); const T = p.turn * D; const [x, y] = [q.p[0] - 0, q.p[1]];
    // (it goes its own way over the floor, whichever way he has turned by then)
    const inv: V3 = [x * Math.cos(-T) - y * Math.sin(-T), x * Math.sin(-T) + y * Math.cos(-T), q.p[2]];
    return { ...p, off: f >= 8 ? 1 : 0, looseAt: inv, loose: [q.r[0], q.r[1], q.r[2] - p.turn] as V3, dead: f >= 20 ? 1 : 0, flick: mod(f / 14, 1), way: [0.12, -1.1] as const };
  }, { sharp: [[0, 1], [4, 11], [31, 33]] }) as unknown as C;
};
const thrown = (w: Dancer): C => { const c = as(fly(F(w))); const m = keyed<{ p: V3; r: V3 }>({ p: [6, 2, 56], r: [0, 0, 0] }, [[2, {}], [8, { p: [14, 12, 62], r: [40, 160, 0] }, easeOut], [16, { p: [20, 20, 4], r: [-60, 420, 60] }, easeIn], [19, { p: [22, 22, 8], r: [-80, 460, 70] }, easeOut], [22, { p: [23, 23, 3.4], r: [-88, 470, 80] }, easeIn], [23, {}]]); return { ...c, step: 4, sharp: [[0, 1], [9, 11]], pose: (f) => ({ ...c.pose(f), off: f >= 2 ? 1 : 0, looseAt: m(f).p, loose: m(f).r, flare: 0.3 * clamp01(1 - f / 11) }) }; };
/** Asleep with nobody to dance with: a bow that never ended. */
const alone = (w: Dancer): C => { const c = as(doze(F(w))); const R = drest(w); return { ...c, step: 10, pose: (f) => ({ ...R, hip: [0, 0, -2.4 + 0.3 * Math.sin((f / 30) * TAU)] as V3, hips: [14, 0, 0] as V3, chest: [30 + 1.6 * Math.sin((f / 30) * TAU), 0, 0] as V3, head: [26, 0, 0] as V3, footL: [7, 4, 2.2] as V3, handR: [20, -10, 24] as V3, handL: [-13, 14, 40] as V3, openR: 0.6, openL: 0.4, eyes: 0 }) }; };

const made = new Map<Dancer, Record<string, C>>();
export function dancerClips(w: Dancer): Record<string, C> {
  let L = made.get(w);
  if (!L) {
    const soft = (c: C): C => { const p = cloth(F(w), c as unknown as CityClip<CityPose>); return { ...c, pose: (f) => ({ ...c.pose(f), ...(({ trail, whip, lift }) => ({ trail, whip: Math.max(-60, Math.min(60, whip)), lift }))(p(f)) }) }; };
    L = { idle: stands(w), walk: whirl(w), attack: isLady(w) ? flung(w) : flings(w), die: pirouette(w), reel: { ...as(reel(F(w), 13)), step: 4 }, waltz: waltz(w), chime: chime(w), spin: spin(w), doze: alone(w), fly: thrown(w) };
    for (const n of ['idle', 'chime', 'die', 'reel', 'fly', 'spin']) L[n] = soft(L[n]);
    made.set(w, L);
  }
  return L;
}
const poseOf = (w: Dancer, list: string, f: number): P => ({ ...drest(w), ...dancerClips(w)[list].pose(f) });
export function drawnDancer(w: Dancer, list: string, f: number, side: number): Drawn {
  const q = poseOf(w, list, f), yaw = YAWS[side];
  const d: Danced = paintDancer(w, yaw, q);
  if (list === 'waltz') {
    // (what of him his partner hides is not drawn: the game lays the two pictures at one spot)
    const o = PARTNER[w], b = paintDancer(o, yaw, poseOf(o, list, f));
    // (each measured from his own middle: how much nearer the eye the one stands than the other)
    const near = (p: P): number => { const a = yaw * D; return (Math.cos(a) * p.at[0] - Math.sin(a) * p.at[1]) * 0.866; };
    const za = near(q) * DBUILD[w].size, zb = near(poseOf(o, list, f)) * DBUILD[o].size;
    const n = d.px.w * d.px.h;
    for (let k = 0; k < n; k++) if (d.px.d[k * 4 + 3] && b.px.d[k * 4 + 3] === 255 && b.lit.z[k] * DBUILD[o].size + zb > (d.lit.z[k] === -Infinity ? -1e9 : d.lit.z[k] * DBUILD[w].size + za)) d.px.d[k * 4 + 3] = 0;
    // (nor the enemy's edge where nothing of him is beside it any more)
    const { w: W, d: B } = d.px;
    for (let k = W; k < n - W; k++) if (B[k * 4 + 3] && d.lit.z[k] === -Infinity && ![k - 1, k + 1, k - W, k + W].some((j) => B[j * 4 + 3] && d.lit.z[j] !== -Infinity)) B[k * 4 + 3] = 0;
  }
  return { px: d.px, C: DANCE_CANVAS, eyes: d.eyes, dead: q.dead > 0.5 };
}
void jointsOf; void planted; void dframe;
