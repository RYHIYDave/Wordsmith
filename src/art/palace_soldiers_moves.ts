// THE PALACE'S SOLDIERS ANEW, HOW THEY MOVE: every list the game plays, as long as it has always been and with its blow on its own moment
// (godot/scripts/act3/pguard.gd, footman.gd, qguard.gd, xbow.gd, kknight.gd), and three the old have not: `doze` (not yet woken), `wake`, `fly`
// (struck down and thrown). The body does the move; cloth, feathers and tails come after it by a sum of their own (city_moves.ts cloth).
import { TAU, TILE3, clamp01, easeIn, easeOut, jointsOf, keyed, lerp, lerp3, linear, mod, planted, smooth } from './desert_kit';
import type { Key } from './desert_kit';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { clip, cloth, doze, fly, reel, steps, wake } from './city_moves';
import type { CityClip } from './city_moves';
import type { CityPose, Folk } from './city_folk';
import { BODY, frameOfSoldier, heldRight, isGuard, isKnight, restOfSoldier } from './palace_soldiers';
import type { SolPose, Soldier } from './palace_soldiers';
import { breathing } from './hushed_head';

type P = SolPose;
type K = Key<P>;
type C = CityClip<P>;
const as = (c: CityClip<CityPose>): C => c as unknown as C;
const F = (w: Soldier): Folk => w as unknown as Folk;
const more = (c: C, q: Partial<C>): C => ({ ...c, ...q });
const over = (c: C, f: (f: number, p: P) => Partial<P>): C => ({ ...c, pose: (i) => { const p = c.pose(i); return { ...p, ...f(i, p) }; } });
const N = (x: number, y: number, z: number): V3 => norm([x, y, z]);
const at = (v: V3, x: number, y = 0, z = 0): V3 => [v[0] + x, v[1] + y, v[2] + z];

/** (the moves all people of the city share are for hips 28 off the floor: these are longer or shorter in the leg, or thicker) */
const settled = (w: Soldier, c: C): C => { const d = 28 - frameOfSoldier(w).hipU + (isKnight(w) ? 3 : 0); return over(c, (_f, p) => ({ hip: at(p.hip, 0, 0, d * clamp01((-p.hip[2] - 5) / 13)) })); };
/** WHAT HE HELD falls from his hand from frame `a`, and lies from `b`: in the fist's own place to begin with. */
const lets = (w: Soldier, c: C, a: number, b: number, lie: V3, way: V3, flat: V3): C => {
  const p0 = heldRight(w, c.pose(Math.max(0, a - 1))), f0 = jointsOf(frameOfSoldier(w), p0).arm.R.fist;
  const w0 = p0.tool ?? restOfSoldier(w).tool as V3, l0 = p0.flat;
  return over(c, (f) => { if (f < a) return {}; const k = clamp01((f - a) / (b - a)); return { loose: 1, both: 0, at: [lerp(f0[0], lie[0], k), lerp(f0[1], lie[1], k), lerp(f0[2], lie[2], k * k) + 2.4 * Math.sin(clamp01((f - b) / 3) * Math.PI)] as V3, aw: norm(lerp3(w0, way, smooth(k))), af: norm(lerp3(l0, flat, k), flat) }; });
};
const lets2 = (w: Soldier, c: C, a: number, b: number, lie: V3, way: V3, flat: V3): C => {
  const p0 = heldRight(w, c.pose(Math.max(0, a - 1))), f0 = jointsOf(frameOfSoldier(w), p0).arm.L.fist;
  const glass = w === 'mirror';
  const w0 = glass ? p0.left : p0.shield, l0: V3 = glass ? p0.lflat : [0, 0, 1];
  return over(c, (f) => { if (f < a) return {}; const k = clamp01((f - a) / (b - a)); return { loose2: 1, at2: [lerp(f0[0], lie[0], k), lerp(f0[1], lie[1], k), lerp(f0[2], lie[2], k * k)] as V3, aw2: norm(lerp3(w0, way, smooth(k))), af2: norm(lerp3(l0, flat, k), flat) }; });
};

// ================================================================================================ STANDING, WALKING, STRUCK
interface Gait { frames: number; fps: number; step: number; pace: number; high: number; sway: number; lean: number; twist: number; bob: number }
/** A WALK IS CALM: the legs go, the shoulders turn a little against the hips, the head is still; what he carries stays where it is. */
const walks = (w: Soldier, o: Gait, more2: (a: number, p: P) => Partial<P> = () => ({})): C => {
  const R = restOfSoldier(w), go = (o.pace * TILE3 * (o.frames / o.fps)) / BODY[w].size, out = Math.abs(R.footL[1]) * 0.86;
  return clip(o.frames, o.fps, o.step, (f) => {
    const q = f / o.frames, a = q * TAU, r = steps(q, go, o.high), l = steps(q + 0.5, go, o.high);
    const p: P = { ...R, hip: [1, o.sway * Math.sin(a), R.hip[2] - 0.6 - o.bob * Math.cos(a * 2)], hips: [o.lean, 2 * Math.sin(a), 5 * Math.cos(a)], chest: [R.chest[0] + o.lean * 0.6, -2 * Math.sin(a), R.chest[2] * 0.6 - (o.twist + 5) * Math.cos(a)], head: [R.head[0] - o.lean * 1.4, 0, R.head[2] * 0.5 + o.twist * Math.cos(a)],
      footR: [r[0], -out, r[2]], footL: [l[0], out, l[2]], toeR: r[2] > 2.3 ? 22 : 0, toeL: l[2] > 2.3 ? 22 : 0, handR: at(R.handR, 1 + 1.2 * Math.cos(a), 0, 0.8 * Math.cos(a * 2)), handL: at(R.handL, 1 - 1.2 * Math.cos(a), 0, 0.8 * Math.cos(a * 2)), flick: q };
    return { ...p, ...more2(a, p) };
  }, { loop: true, carry: (f) => [(f / o.frames) * go, 0] });
};
/** STANDING: a breath, a slow look round. */
const stands = (w: Soldier, frames: number, step: number, f2: (a: number, R: P) => Partial<P> = () => ({})): C => clip(frames, 10, step, (f) => {
  const R = restOfSoldier(w), a = (f / frames) * TAU, b = Math.sin(a * 2);
  return { ...R, hip: at(R.hip, 0, 0.7 * Math.sin(a), -0.3 * b), chest: [R.chest[0] + 1.6 * b, R.chest[1] - 1.2 * Math.sin(a), R.chest[2] + 2 * Math.cos(a)] as V3, head: [R.head[0] - 1.6 * b, R.head[1], R.head[2] + 9 * Math.sin(a)] as V3, handR: at(R.handR, 0, 0, 0.7 * b), handL: at(R.handL, 0, 0, 0.7 * b), hush: 0, flick: f / frames, trail: [R.trail[0] + 0.8 * Math.sin(a), 0.8 * Math.cos(a), 0] as V3, ...f2(a, R) };
}, { loop: true });
const struck = (w: Soldier, more2: Partial<P> = {}): C => more(over(as(reel(F(w), 13)), (_f, p) => ({ hush: p.hush * 0.7, ...more2 })), { step: 4, sharp: [[1, 2]] });
const PRONE: Partial<P> = { hip: [3, 0, -22.6], hips: [86, 0, 6], chest: [3, 0, -4], head: [-10, 6, 48], footR: [-23, -6, 2.4], footL: [-24, 5, 2.4], toeR: 64, toeL: 64, kneeR: [0.2, -0.3, -1], kneeL: [0.2, 0.3, -1], handR: [25, -17, 2.4], handL: [31, 12, 2.4], openR: 0.4, openL: 0.4, elbowR: [0, -1, 0.1], elbowL: [0, 1, 0.1] };
const shared = (w: Soldier): Record<string, C> => ({ doze: more(over(as(doze(F(w))), () => ({ hush: 0 })), { step: 10 }), wake: more(as(wake(F(w))), { step: 3 }) });
const thrown = (w: Soldier): C => settled(w, more(over(as(fly(F(w))), (_f, p) => (isGuard(w) ? { hatOff: 0 } : { hatOff: p.hatOff })), { step: 4, sharp: [[0, 1], [9, 11]] }));

// ================================================================================================ THE PALACE GUARD
/** THE LONG THRUST, 58 frames, on 20: down level and drawn right back behind him, all of him over his hind leg, held shaking; then hips, back,
 *  shoulder, and the whole length of it goes out on a lunge; carried on; drawn back and stood again. */
const thrust = (w: Soldier): C => {
  const R = restOfSoldier(w), pk = w === 'partisan';
  const fl = planted(R.footL, [[2, 7, [6, 6, 2.2], 3], [17, 21, [43, 5, 2.2], 8], [38, 48, R.footL, 4]]);
  const fr = planted(R.footR, [[3, 9, [-15, -7, 2.2], 3], [42, 52, R.footR, 4]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [4, { hip: [-2, 0, -2], handR: pk ? [8, -13, 38] : [6, -15, 38], tool: pk ? N(0.7, 0, 0.7) : N(0.8, -0.1, 0.6), both: pk ? 0.8 : 0, apart: -15 }],
    [9, { hip: [-9, 0, -8], hips: [2, 0, -30], chest: [6, 0, -34], head: [-8, 0, 58], handR: [-19, -14, 36], tool: N(1, 0.08, 0.05), flat: [0, 0.3, 1], both: pk ? 1 : 0, handL: [16, 13, 38], shield: N(0.7, 0.7, 0), elbowR: [-1, -0.5, 0.2], eyes: 2 }, easeOut],
    [18, { hip: [-12, 0, -10], chest: [8, 0, -40], head: [-8, 0, 64], handR: [-24, -13, 36] }],
    [19, { hip: [0, 0, -9], hips: [14, 0, -10], chest: [12, 0, -14], head: [-22, 0, 20], handR: [-4, -13, 37], handL: [2, 19, 34], shield: N(0.2, 1, 0) }, linear],
    [20, { hip: [15, 0, -11], hips: [30, 0, 8], chest: [18, 0, 14], head: [-40, 0, -14], handR: [50, -4, 38], tool: N(1, 0, 0), handL: [-4, 20, 34], elbowR: [0, -1, -0.2] }, linear],
    [24, { hip: [29, 0, -15], hips: [42, 0, 18], chest: [24, 0, 34], head: [-54, 0, -32], handR: [80, 1, 32], tool: N(1, 0, -0.03) }, easeOut], [26, { handR: [80, 1, 31] }],
    [32, { hip: [18, 0, -12], hips: [30, 0, 10], chest: [20, 0, 16], head: [-36, 0, -14], handR: [54, -3, 32], eyes: 1 }],
    [46, { hip: [3, 0, -4], hips: [6, 0, -4], chest: [6, 0, -4], head: [-6, 0, 6], handR: [15, -13, 35], tool: pk ? N(0.4, 0, 1) : N(0.7, -0.1, 0.9), both: pk ? 0.3 : 0, handL: [12, 14, 33], flat: R.flat }],
    [57, { ...R, eyes: 1 }],
  ]);
  return clip(58, 30, 5, (f) => { const p = k(f), t = f > 9 && f < 17 ? (f % 4 < 2 ? 0.8 : -0.8) : 0; return { ...p, handR: at(p.handR, t, 0, t * 0.5), footL: fl(f), footR: fr(f), toeR: f > 18 && f < 44 ? 46 : 0, hush: f > 19 && f < 27 ? 0.9 : 0, flick: mod(f / 15, 1), way: [-0.8, -0.3] as const }; }, { hit: 20, sharp: [[18, 21]] });
};
/** HE HURLS IT: `off` the frame it leaves his hand. */
const hurl = (w: Soldier, frames: number, off: number): C => {
  const R = restOfSoldier(w), pk = w === 'partisan';
  const fl = planted(R.footL, [[off - 24 > 2 ? off - 24 : 2, off - 18, [3, 6, 2.2], 3], [off - 5, off - 1, [26, 5, 2.2], 9], [off + 18, off + 28, R.footL, 4]]);
  const fr = planted(R.footR, [[off - 21, off - 15, [-14, -7, 2.2], 3], [off + 1, off + 7, [6, -8, 2.2], 5], [off + 20, off + 30, R.footR, 4]]);
  const up = pk ? 0 : 21;
  const pre: K[] = pk ? [[0, {}] as K, [6, { handR: [6, -17, 50], tool: N(0.2, 0, 1), chest: [0, 0, -14] }]] : [
    [0, {}] as K,
    // (the sword goes over into the shield's hand; his own goes up over his shoulder to the javelin)
    [8, { handR: [17, 6, 34], handL: [16, 8, 32], tool: N(0.3, 0.2, 1), chest: [8, 0, 14], left: N(0.3, 0.2, 1) }],
    [9, { fore: 1, tool: N(-0.05, 0.5, 1) }, linear],
    [17, { handR: [-5, -9, 60], chest: [-4, 0, -14], openR: 1, elbowR: [0.2, -1, 0.4], head: [-4, 0, 10] }],
    [18, { bolt: 1, openR: 0, tool: N(0.06, -0.5, 1) }, linear],
  ];
  const k = keyed<P>({ ...R, left: N(0.3, 0.2, 1) }, [
    ...pre,
    [Math.max(up + 3, off - 15), { hip: [-9, 0, -6], hips: [-10, 0, -30], chest: [-18, 0, -44], head: [-2, 0, 66], handR: [-19, -17, 55], tool: N(1, 0.12, 0.3), flat: [0, 1, 0], handL: [25, 9, 48], openL: 1, shield: N(0.9, 0.5, 0.2), elbowR: [-0.8, -0.8, -0.2], eyes: 2 }, easeOut],
    [off - 4, { hip: [-12, 0, -8], chest: [-26, 0, -50], handR: [-24, -16, 53], head: [0, 0, 72] }],
    [off - 1, { hip: [6, 0, -5], hips: [16, 0, 6], chest: [-6, 0, 0], head: [-12, 0, 0], handR: [-1, -14, 70], handL: [6, 19, 40], shield: N(0.4, 1, 0) }, easeIn],
    [off, { hip: [14, 0, -9], hips: [32, 0, 22], chest: [26, 0, 26], head: [-42, 0, -30], handR: [42, -8, 53], tool: N(1, 0, 0.04), handL: [-8, 20, 36], elbowR: [0, -1, 0] }, linear],
    [off + 4, { hip: [22, 0, -11], hips: [40, 0, 26], chest: [34, 0, 36], head: [-50, 0, -40], handR: [62, 2, 34], tool: N(1, 0.06, -0.3) }, easeOut],
    [off + 9, { hip: [21, 0, -13], hips: [40, 0, 28], chest: [40, 0, 42], head: [-46, 0, -44], handR: [42, 18, 16], handL: [-14, 18, 40] }, easeOut],
    [off + 16, { hip: [14, 0, -9], hips: [26, 0, 18], chest: [30, 0, 24], head: [-36, 0, -24], handR: [30, 12, 22], eyes: 1 }],
    ...(pk ? [[off + 30, { hip: [1, 0, -2], hips: [2, 0, 0], chest: [8, 0, 14], head: [-4, 0, -8], handR: [13, 5, 34], handL: [8, 14, 31], openR: 0 }] as K, [frames - 1, { hip: [0, 0, -1], chest: [4, 0, 8], handR: [10, 7, 35] }] as K]
      : [[off + 28, { hip: [2, 0, -2], hips: [2, 0, -4], chest: [8, 0, 10], head: [-4, 0, 0], handR: [16, 7, 34], handL: [16, 9, 32], openR: 0, shield: N(0.95, 0.3, 0) }] as K, [off + 29, { fore: 0, tool: N(0.3, 0.2, 1) }, linear] as K, [frames - 1, { ...R, bolt: 2 }] as K]),
  ]);
  return clip(frames, 30, 5, (f) => { const p = k(f), t = f > off - 14 && f < off - 4 ? (f % 4 < 2 ? 0.8 : -0.8) : 0; const st = (v: number): number => (v > 0.999 ? (v > 1.999 ? 2 : 1) : 0); return { ...p, handR: at(p.handR, t, 0, 0), fore: st(p.fore), bolt: f > off ? (pk ? 0 : 2) : st(p.bolt), none: f > off && pk ? 1 : 0, openR: f > off && f < off + 24 ? 0.8 : pk ? 0 : p.openR, footL: fl(f), footR: fr(f), toeR: f > off - 3 && f < off + 3 ? 50 : 0, flick: mod(f / 20, 1), hush: f >= off && f < off + 7 ? 0.9 : 0, way: [-0.8, -0.3] as const }; }, { hit: off, sharp: [[off - 2, off + 1]] });
};
/** HE WRENCHES IT OUT, 81 frames, free on 44: the sword away at his hip; both hands on the haft, three heaves, his heels ploughing; it comes with a
 *  jerk that throws him back a step, over his head and round, and it is stood at his side. */
const STUCK_TIP: V3 = [(1.1226963 * TILE3) / 1.12, 0, -3];
const pullOut = (): C => {
  const R = restOfSoldier('drawn'), E = restOfSoldier('partisan');
  const way = N(0.5, 0, -0.86), grip = add(STUCK_TIP, mul(way, -47));
  const fl = planted(R.footL, [[8, 13, [13, 7, 2.2], 3], [44, 50, [-6, 6, 2.2], 6], [64, 72, E.footL, 3]]);
  const fr = planted(R.footR, [[10, 16, [-4, -8, 2.2], 3], [46, 52, [-16, -7, 2.2], 5], [66, 75, E.footR, 3]]);
  const k = keyed<P>({ ...R, fore: 1 }, [
    [0, {}] as K,
    [8, { handR: [7, 8, 34], tool: N(-0.6, 0.2, -0.6), chest: [6, 0, 16], head: [4, 0, 0], handL: [14, 8, 38] }],
    [15, { hip: [-2, 0, -6], hips: [6, 0, 0], chest: [14, 0, 0], head: [6, 0, 0], handR: at(grip, 0, 0, 0), tool: way, both: 1, apart: 9 }],
    [22, { hip: [-8, 0, -10], hips: [-8, 0, 0], chest: [4, 0, 0], head: [-6, 0, 0] }], [25, { hip: [-4, 0, -8], hips: [2, 0, 0], chest: [12, 0, 0] }],
    [32, { hip: [-10, 0, -11], hips: [-12, 0, 0], chest: [2, 0, 0] }], [35, { hip: [-5, 0, -9], hips: [0, 0, 0], chest: [12, 0, 0] }],
    [43, { hip: [-13, 0, -12], hips: [-20, 0, 0], chest: [-4, 0, 0], head: [-16, 0, 0], eyes: 2 }],
    [44, { hip: [-14, 0, -8], hips: [-20, 0, -6], chest: [-14, 0, -6], handR: at(grip, -14, -2, 10), tool: N(0.8, 0, -0.5) }, linear],
    [49, { hip: [-14, 0, -2], hips: [-10, 0, -10], chest: [-20, 0, -14], head: [-20, 0, 10], handR: [-3, -10, 58], tool: N(0.7, 0, 0.7), both: 0.6 }, easeOut],
    [58, { hip: [-10, 0, -2], hips: [0, 0, -10], chest: [-4, 0, -10], head: [-6, 0, 10], handR: [-2, -18, 48], tool: N(0.2, -0.1, 1), both: 0, handL: [10, 16, 36], eyes: 1, flat: E.flat }],
    [72, { ...E, fore: 1, hip: [0, 0, -1.6], ban: 0 }], [80, { ...E, fore: 1 }],
  ]);
  return clip(81, 30, 5, (f) => { const p = k(f), t = f > 16 && f < 43 ? (f % 6 < 3 ? 0.4 : -0.4) : 0; const sh = f >= 10; return { ...p, fore: 1, none: sh ? 1 : 0, loose2: f < 44 ? 1 : 0, at2: at(grip, t - Math.max(0, f - 24) * 0.08, t, Math.max(0, f - 24) * 0.12), aw2: norm(add(way, [t * 0.02, t * 0.02, 0])), footL: fl(f), footR: fr(f), flick: mod(f / 20, 1), hush: 0 }; }, { hit: 44, sharp: [[43, 45]] });
};
/** TO ONE KNEE, THEN A CRASH (his pick): 57 frames, `fps` 20. */
const kneels = (w: Soldier): C => {
  const R = restOfSoldier(w);
  const KN: Partial<P> = { hip: [-2, 0, -14.4], hips: [4, 0, 0], footR: [-17, -5, 2.6], footL: [9, 6, 2.2], toeR: 58, kneeR: [1, -0.2, -0.5], kneeL: [1, 0.4, 0.2] };
  const k = keyed<P>(R, [
    [0, { hip: [-3, 0, -1], hips: [-8, 0, -10], chest: [-12, -4, -14], head: [-16, -4, -8], eyes: 2 }] as K,
    [4, { hip: [-4, 0, -0.6], hips: [-10, 0, 0], chest: [-20, 0, 0], head: [-34, 0, 0], handR: [-4, -20, 36], handL: [-3, 20, 38], openR: 1, openL: 1, hush: 2.6, shield: N(0.3, 1, 0.2) }, easeOut],
    [9, { hush: 2.8, eyes: 1 }],
    [15, { ...KN, chest: [18, 0, 0], head: [22, 0, 0], handR: [10, -12, 18], handL: [13, 9, 22], openR: 0.3, openL: 0.3, hush: 1 }, easeIn],
    [18, { chest: [24, 3, 0], head: [30, 4, 0], hip: [-2, 0, -15.4] }, easeOut],
    [27, { chest: [16, -6, 0], head: [24, -6, 0], hip: [-1, -1, -14.6], hush: 0 }],
    [33, { hip: [0, 0, -16], hips: [30, 0, 4], chest: [26, 0, 0], head: [20, 0, 8], handR: [22, -13, 8], handL: [26, 11, 9] }, easeIn],
    [37, { ...PRONE, hip: [4, 0, -21.6] }, easeIn], [38, { ...PRONE, hip: [4, 0, -20.4] }, easeOut], [41, { ...PRONE }, easeIn], [56, {}],
  ]);
  let c: C = clip(57, 20, 4, (f) => ({ ...k(f), dead: f >= 14 ? 1 : 0, both: 0, flick: mod(f / 14, 1), way: [-0.12, -1.15] as const }), { sharp: [[0, 1], [33, 38]] });
  c = settled(w, c);
  c = w === 'partisan' ? lets(w, c, 3, 11, [2, -23, 1.4], N(1, 0.3, 0), [0.3, -1, 0]) : lets(w, c, 3, 9, [4, -21, 1.2], N(1, -0.4, 0), [0.4, 1, 0]);
  if (w === 'sworder' || w === 'bare') c = lets2(w, c, 5, 13, [-2, 24, 1.8], N(0.02, 0.05, 1), N(-0.6, 0.8, 0));
  return c;
};

// ================================================================================================ THE FOOTMAN
/** THE TRAY FLUNG, 70 frames, gone on 26, in his hand again on 55: brought down off his palm by its rim, all of him wound up round it over his
 *  right hip and held; and then he comes round from the feet up like a top, one leg off the floor. */
const flings = (): C => {
  const R = restOfSoldier('footman');
  const fl = planted(R.footL, [[4, 10, [5, 2, 2.2], 3], [21, 25, [17, 10, 2.2], 6], [58, 66, R.footL, 3]]);
  const fr = planted(R.footR, [[2, 9, [-9, -6, 2.2], 3], [26, 31, [4, -14, 9], 7], [31, 36, [2, -8, 2.2], 3], [60, 68, R.footR, 3]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [5, { handL: [15, 8, 56], openL: 0.2, trayC: [-2, -2, 9], trayN: N(0.7, 0.3, 0.5), chest: [2, 0, -10] }],
    [11, { hip: [-4, -1, -9], hips: [10, 0, -36], chest: [20, 0, -56], head: [-14, 0, 84], handL: [-6, -20, 30], trayC: [-8, -4, 0], trayN: N(0.1, 0.3, 1), handR: [-16, -13, 40], elbowL: [0.7, 0.6, 0.5], eyes: 2 }, easeOut],
    [24, { hip: [-6, -1, -11], hips: [12, 0, -44], chest: [24, 0, -64], head: [-14, 0, 94], handL: [-12, -18, 28] }],
    [25, { hip: [-1, 0, -8], hips: [12, 0, -22], chest: [18, 0, -34], head: [-12, 0, 50], handL: [6, -18, 32], trayC: [2, -9, 0], handR: [-8, -18, 40], elbowL: [0.4, 0.8, 0.2] }, linear],
    [26, { hip: [8, 0, -4], hips: [16, 0, 28], chest: [10, 4, 40], head: [-20, 0, -44], handL: [34, 22, 44], openL: 1, handR: [-6, -24, 42], tool: N(-0.2, -0.6, 1) }, linear],
    [31, { hip: [8, 1, -3], hips: [10, 0, 52], chest: [4, 8, 62], head: [-10, 0, -86], handL: [6, 36, 50], handR: [6, -24, 46] }, easeOut],
    [42, { hip: [4, 0, -2], hips: [2, 0, 12], chest: [0, 0, 14], head: [-6, 0, -16], handL: [20, 20, 48], handR: [12, -14, 38], tool: R.tool as V3, eyes: 1 }],
    [54, { hip: [4, 0, -3], chest: [4, 0, 4], head: [-8, 0, 0], handL: [24, 13, 50] }],
    [55, { openL: 0.2, trayC: [4, -2, 7], trayN: N(0.8, 0.2, 0.3) }, linear],
    [58, { hip: [-3, 0, -3], hips: [-6, 0, 10], chest: [-8, 0, 16], handL: [8, 18, 50] }, easeOut],
    [66, { ...R, trayC: [0, 0, 7.6], trayN: [0, 0, 1] }], [69, {}],
  ]);
  return clip(70, 30, 5, (f) => ({ ...k(f), openL: f >= 26 && f < 55 ? 0.9 : f > 62 || f < 3 ? 1 : 0.2, footL: fl(f), footR: fr(f), tray: f >= 26 && f < 55 ? 0 : 1, flick: mod(f / 10, 1), hush: 0 }), { hit: 26, sharp: [[24, 27], [55, 55]] });
};
/** THE LIGHTS BROUGHT DOWN, 64 frames, on 28. */
const fires = (): C => {
  const R = restOfSoldier('footman');
  const fl = planted(R.footL, [[3, 9, [4, 5, 2.2], 3], [23, 27, [24, 5, 2.2], 9], [46, 55, R.footL, 3]]);
  const fr = planted(R.footR, [[5, 11, [-10, -5, 2.2], 3], [48, 58, R.footR, 3]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [6, { hip: [0, 0, -4], chest: [14, 0, 10], handR: [17, -3, 28], handL: [6, 18, 40], openL: 0.2, trayC: [-2, 4, -8], trayN: N(0.2, 1, 0.2) }],
    [13, { hip: [-7, 0, 1.4], hips: [-10, 0, -20], chest: [-24, 0, -28], head: [-2, 0, 40], handR: [-9, -13, 67], tool: N(-0.7, -0.2, 0.8), handL: [20, 16, 44], trayC: [3, 3, -8], eyes: 2 }, easeOut],
    [24, { hip: [-9, 0, 1.4], hips: [-14, 0, -22], chest: [-30, 0, -30], handR: [-14, -12, 65], tool: N(-0.9, -0.2, 0.55) }],
    [27, { hip: [8, 0, -4], hips: [18, 0, 0], chest: [8, 0, 0], head: [-16, 0, 0], handR: [20, -8, 62], tool: N(0.6, 0, 0.8), handL: [0, 21, 38] }, easeIn],
    [28, { hip: [15, 0, -11], hips: [40, 0, 14], chest: [34, 0, 16], head: [-52, 0, -14], handR: [47, -1, 17], tool: N(1, 0.1, -0.12), handL: [-14, 20, 44], trayC: [-5, 3, -6] }, linear],
    [30, { hip: [16, 0, -12.4], hips: [42, 0, 14], handR: [47, -1, 15] }, easeOut], [34, { hip: [16, 0, -12.6], handR: [46, 0, 14] }],
    [42, { hip: [13, 0, -10], hips: [34, 0, 12], chest: [32, 0, 14], head: [-44, 0, -10], handR: [38, 4, 16], tool: N(0.9, 0.3, 0.3), eyes: 1 }],
    [56, { ...R, hip: [0, 0, -1] }], [63, {}],
  ]);
  return clip(64, 30, 5, (f) => { const p = k(f), t = f > 13 && f < 24 ? (f % 4 < 2 ? 0.7 : -0.7) : 0; return { ...p, handR: at(p.handR, t, 0, t), openL: f > 3 && f < 54 ? 0.2 : 1, footL: fl(f), footR: fr(f), toeR: f > 24 && f < 50 ? 54 : 0, burn: f < 13 ? 1 : f < 28 ? 1.5 : f < 44 ? 0.35 : Math.min(1, 0.35 + (f - 44) / 20), flick: mod(f / 8, 1) }; }, { hit: 28, sharp: [[26, 29]] });
};
/** LIKE A PLANK (his pick): rigid; over backwards in one piece; the tray comes down on its rim and runs round and round, lower, till it lies. */
const planks = (): C => {
  const R = restOfSoldier('footman');
  const k = keyed<P>(R, [
    [0, { hip: [-1, 0, 0], chest: [-6, 0, -8], head: [-10, 0, 0], eyes: 2, handL: [2, 16, 62] }] as K,
    [3, { hip: [0, 0, 0.4], hips: [0, 0, 0], chest: [-2, 0, 0], head: [-6, 0, 0], handR: [0, -9, 25], handL: [0, 9, 25], openR: 0, openL: 0.4, footR: [0, -3, 2.2], footL: [0, 3, 2.2] }, easeOut],
    [12, {}],
    [14, { over: -8 }, easeIn], [22, { over: -88, by: [-26, 0, -23] }, easeIn], [24, { over: -84, by: [-26, 0, -21.6] }, easeOut], [26, { over: -88, by: [-26, 0, -23] }, easeIn],
    [32, { eyes: 0, openR: 0.5, openL: 0.5, head: [-6, 0, 20], jaw: 0.4, gag: 0, hush: 2.4 }], [44, { hush: 1.2 }], [52, { hush: 0, jaw: 0.2 }], [58, {}],
  ]);
  let c: C = clip(59, 20, 5, (f) => {
    const p = k(f);
    // (the tray, by itself: up, down on its rim at 14, then round)
    let tr: Partial<P>;
    if (f < 2) tr = {};
    else if (f < 13) { const q = (f - 2) / 11; tr = { tray: 2, trayC: [lerp(3, 16, q), lerp(15, 22, q), 69 + 26 * q - 86 * q * q] as V3, trayN: N(Math.sin(q * 7), 0.3, Math.cos(q * 7)) }; } else {
      const q = clamp01((f - 13) / 34), low = (1 - q) ** 1.4, a = f * 1.15 + q * q * 16; const h = Math.sin(low * 1.2) * 10.4;
      tr = { tray: 2, trayC: [16 + 4 * low * Math.cos(a * 0.5), 22 + 4 * low * Math.sin(a * 0.5), 1 + h] as V3, trayN: N(Math.cos(a) * Math.sin(low * 1.2), Math.sin(a) * Math.sin(low * 1.2), Math.cos(low * 1.2)) };
    }
    return { ...p, ...tr, dead: f >= 24 ? 1 : 0, burn: f < 5 ? 1 : 0, flick: mod(f / 12, 1), way: [-0.1, -1.15] as const };
  }, { sharp: [[0, 0], [14, 15], [20, 24]] });
  c = lets('footman', c, 3, 10, [14, -14, 2.4], N(0.35, -1, 0.02), [1, 0.3, 0]);
  return c;
};

// ================================================================================================ THE QUEEN'S GUARD
/** THE DOUBLE SLASH, 52 frames, on 29 and 32: both blades up behind the shoulders like wings; a step; the right down across; the left across it. */
const slashes = (): C => {
  const R = restOfSoldier('mirror');
  const fl = planted(R.footL, [[3, 9, [4, 7, 2.2], 3], [24, 28, [27, 5, 2.2], 8], [41, 48, R.footL, 4]]);
  const fr = planted(R.footR, [[5, 11, [-14, -7, 2.2], 3], [29, 32, [8, -8, 2.2], 5], [42, 50, R.footR, 4]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [5, { hip: [0, 0, -7], chest: [16, 0, 0], handR: [12, -9, 32], handL: [13, 9, 33], tool: N(0.4, 0.7, -0.4), left: N(0.4, -0.7, -0.4) }],
    [14, { hip: [-8, 0, -4], hips: [-8, 0, -10], chest: [-20, 0, -14], head: [-8, 0, 20], handR: [-12, -20, 66], tool: N(-0.6, -0.55, 0.6), flat: [0.8, 0, 0.6], handL: [-9, 20, 67], left: N(-0.6, 0.55, 0.6), lflat: [0.8, 0, 0.6], elbowR: [-0.4, -1, 0.2], elbowL: [-0.4, 1, 0.2], eyes: 2 }, easeOut],
    [25, { hip: [-11, 0, -6], chest: [-26, 0, -20], handR: [-16, -20, 65] }],
    [28, { hip: [8, 0, -8], hips: [18, 0, 2], chest: [6, 0, -4], head: [-18, 0, 4], handR: [16, -20, 66], tool: N(0.7, -0.5, 0.6), flat: [0.4, 0.6, -0.4] }, easeIn],
    [29, { hip: [15, 0, -13], hips: [30, 0, 24], chest: [24, 0, 24], head: [-42, 0, -34], handR: [43, 4, 34], tool: N(0.85, 0.45, -0.4), flat: [0.4, -1, -0.2], handL: [-2, 24, 66] }, linear],
    [30, { hip: [16, 0, -13], chest: [25, 0, 16], handR: [36, 13, 28], tool: N(0.6, 0.75, -0.4), handL: [-6, 23, 67] }, linear],
    [31, { hip: [17, 0, -13], hips: [32, 0, 10], chest: [26, 0, 4], head: [-42, 0, -10], handR: [30, 20, 24], tool: N(0.3, 0.9, -0.4), handL: [18, 20, 64], left: N(0.7, 0.5, 0.6), lflat: [0.4, -0.6, -0.4] }, linear],
    [32, { hip: [21, 0, -15], hips: [36, 0, -22], chest: [28, 0, -24], head: [-48, 0, 36], handL: [48, -4, 32], left: N(0.85, -0.45, -0.4), lflat: [0.4, 1, -0.2], handR: [20, 14, 28] }, linear],
    [36, { hip: [21, 0, -16], hips: [38, 0, -26], chest: [32, 0, -32], handL: [36, -18, 22], left: N(0.3, -0.9, -0.4), handR: [14, 9, 32] }, easeOut],
    [42, { hip: [14, 0, -11], hips: [24, 0, -14], chest: [22, 0, -12], head: [-32, 0, 14], eyes: 1 }],
    [51, { ...R }],
  ]);
  return clip(52, 30, 10, (f) => { const p = k(f), t = f > 14 && f < 25 ? (f % 4 < 2 ? 0.7 : -0.7) : 0; return { ...p, handR: at(p.handR, t, 0, t), handL: at(p.handL, -t, 0, t), footL: fl(f), footR: fr(f), toeR: f > 25 && f < 30 ? 48 : 0, flick: mod(f / 15, 1), hush: 0 }; }, { hit: 29, sharp: [[27, 33]] });
};
/** THE SPLINTERS THROWN, 54 frames, on 26: crossed high before the glass; and flung wide apart, breast first. */
const fan = (): C => {
  const R = restOfSoldier('mirror');
  const fl = planted(R.footL, [[20, 25, [18, 7, 2.2], 7], [42, 50, R.footL, 4]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [10, { hip: [-6, 0, -9], hips: [6, 0, 0], chest: [22, 0, 0], head: [-4, 0, 0], handR: [15, 7, 60], tool: N(0.2, 0.7, 1), flat: [1, 0, 0], handL: [17, -6, 61], left: N(0.2, -0.7, 1), lflat: [1, 0, 0], elbowR: [0.4, -0.8, -0.4], elbowL: [0.4, 0.8, -0.4], eyes: 2 }, easeOut],
    [23, { hip: [-9, 0, -12], chest: [30, 0, 0], handR: [11, 10, 58], handL: [13, -9, 59] }],
    [25, { hip: [5, 0, -6], hips: [12, 0, 0], chest: [4, 0, 0], head: [-18, 0, 0], handR: [28, -6, 60], handL: [29, 7, 60], tool: N(0.9, 0, 0.5), left: N(0.9, 0, 0.5) }, easeIn],
    [26, { hip: [13, 0, -7], hips: [20, 0, 0], chest: [-12, 0, 0], head: [-26, 0, 0], handR: [16, -29, 52], tool: N(0.5, -1, 0.1), flat: [1, 0.4, 0], handL: [17, 29, 52], left: N(0.5, 1, 0.1), lflat: [1, -0.4, 0], elbowR: [-0.6, -0.6, 0.4], elbowL: [-0.6, 0.6, 0.4] }, linear],
    [30, { hip: [15, 0, -8], chest: [-18, 0, 0], handR: [0, -31, 46], tool: N(-0.3, -1, -0.1), handL: [1, 31, 46], left: N(-0.3, 1, -0.1) }, easeOut],
    [39, { hip: [10, 0, -6], chest: [-6, 0, 0], eyes: 1 }], [53, { ...R }],
  ]);
  return clip(54, 30, 9, (f) => { const p = k(f), t = f > 11 && f < 23 ? (f % 4 < 2 ? 0.8 : -0.8) : 0; return { ...p, handR: at(p.handR, 0, t, 0), handL: at(p.handL, 0, -t, 0), footL: fl(f), toeR: f > 24 && f < 44 ? 44 : 0, flick: mod(f / 15, 1), hush: 0 }; }, { hit: 26, sharp: [[25, 27]] });
};
const COIL: Partial<P> = { hip: [0, 3, -12], hips: [14, 6, 30], chest: [22, 0, 20], head: [-10, 0, -10], handR: [16, 2, 34], handL: [10, 24, 44], tool: N(0.2, 0.6, 0.6), left: N(0.3, 0.8, 0.5) };
const glassIn = (): C => { const k = keyed<P>(restOfSoldier('mirror'), [[0, {}] as K, [6, { gate: 1, ...COIL, eyes: 2 }, easeOut], [9, { into: 0.1 }], [12, { into: 1, by: [2, 12, 4] }, easeIn], [14, { gate: 0.9 }], [18, { gate: 0 }]]); return clip(19, 30, 4, (f) => ({ ...k(f), flick: mod(f / 9, 1) }), { sharp: [[9, 12]] }); };
const glassOut = (): C => { const R = restOfSoldier('mirror'); const k = keyed<P>({ ...R, ...COIL, into: 1, by: [2, 12, 4] }, [[0, {}] as K, [6, { gate: 1 }, easeOut], [8, { into: 0.96 }], [10, { into: 0, by: [0, 0, 0], hip: [6, -2, -13], handR: [22, -20, 40], handL: [16, 22, 44], tool: N(0.7, -0.7, -0.1), left: N(0.7, 0.7, 0.1) }, linear], [12, { gate: 0.7 }], [17, { gate: 0 }], [18, { ...R, gate: 0 }]]); return clip(19, 30, 4, (f) => ({ ...k(f), flick: mod(f / 9, 1) }), { sharp: [[8, 10]] }); };
/** THEY SHATTER LIKE A MIRROR (his pick), 57 frames, `fps` 20. */
const shatters = (): C => {
  const R = restOfSoldier('mirror');
  const k = keyed<P>(R, [[0, { hip: [-3, 0, 0], chest: [-12, 0, -14], head: [-16, 0, 0], eyes: 2 }] as K, [3, { hip: [-4, 0, 1], hips: [-6, 0, 0], chest: [-22, 0, 0], head: [-26, 0, 0], handR: [-6, -24, 46], handL: [-5, 24, 48], tool: N(0.1, -1, 0.5), left: N(0.1, 1, 0.5), hush: 1.6 }, easeOut], [11, { crack: 1, hush: 2.6 }], [12, { hush: 0, eyes: 0 }, linear], [56, {}]]);
  return clip(57, 20, 9, (f) => ({ ...k(f), crack: f < 2 ? 0 : clamp01((f - 1) / 9), burst: f < 12 ? 0 : (f - 11) / 45, dead: f >= 12 ? 1 : 0, flick: mod(f / 14, 1), way: [-0.1, -1.1] as const }), { sharp: [[0, 0], [12, 12], [14, 14], [16, 16]] });
};
const flungGlass = (): C => { const k = keyed<P>(restOfSoldier('mirror'), [[0, { hip: [-4, 0, 2], chest: [22, 0, 0], head: [16, 0, 0], handR: [18, -16, 44], handL: [18, 16, 46], crack: 0.7 }] as K, [4, { by: [-14, 0, 9], over: -34, crack: 1 }, linear], [5, {}], [23, {}]]); return clip(24, 30, 4, (f) => ({ ...k(f), burst: f < 5 ? 0 : (f - 4) / 19 * 0.86, dead: 1 }), { sharp: [[0, 0], [5, 6]] }); };

// ================================================================================================ THE CROSSBOWMAN
const LOW: Partial<P> = { hip: [-1, 0, -3], hips: [6, 0, 0], chest: [18, 0, 0], head: [4, 0, 0], handL: [21, 4, 34], tool: N(0.8, 0, 0.42), flat: N(-0.42, 0, 0.8), fore: 1, both: 0, elbowL: [-0.4, 1, -0.3], elbowR: [-0.3, -1, 0.1] };
const AIM: Partial<P> = { hip: [2, 0, -3], hips: [8, 0, -22], chest: [10, 0, -22], head: [-8, 4, 40], handR: [11, -5, 42], tool: N(1, 0, 0.02), flat: [0, 0, 1], both: 1, apart: -10, fore: 0, elbowR: [-0.5, -1, 0.1], elbowL: [0, 0.4, -1], footR: [-11, -7, 2.2], footL: [7, 6, 2.2] };
/** THE AIMED SHOT, 64 frames, loosed on 41, there on 43. */
const shoots = (): C => {
  const R = restOfSoldier('bowman');
  const k = keyed<P>(R, [
    [0, {}] as K, [4, { ...LOW }], [14, {}], [15, { crank: 0 }],
    [19, { ...AIM, eyes: 2 }, easeOut], [36, { hip: [3, 0, -4], chest: [13, 0, -23] }], [40, {}],
    [41, { hip: [-1, 0, -2], chest: [2, 0, -28], handR: [7, -6, 44], tool: N(1, 0, 0.2) }, linear],
    [43, { hip: [-6, 0, -3], hips: [-6, 0, -30], chest: [-14, 0, -32], head: [-10, 0, 52], handR: [0, -8, 50], tool: N(0.8, 0, 0.7), flat: N(-0.7, 0, 0.8), hush: 2 }, linear],
    [47, { hip: [-8, 0, -5], hips: [-10, 0, -30], chest: [-18, 0, -34], handR: [-3, -9, 50], tool: N(0.7, 0, 0.8), hush: 1.2 }, easeOut],
    [55, { hip: [-2, 0, -4], hips: [4, 0, -4], chest: [10, 0, -4], head: [0, 0, 6], handR: [11, -7, 34], hush: 0, eyes: 1, footR: R.footR, footL: R.footL }],
    [63, { ...LOW, fore: 0, both: 1, apart: -10, handR: [12, -2, 30] }],
  ]);
  return clip(64, 30, 6, (f) => { const p = k(f); const cr = f >= 5 && f <= 14; const t = f > 20 && f < 36 ? (f % 6 < 3 ? 0.35 : -0.35) : 0; return { ...p, handR: at(p.handR, 0, 0, t), fore: f >= 3 && f < 16 ? 1 : 0, both: f >= 16 ? 1 : 0, crank: cr ? 0.1 + ((f - 5) / 9) * 2 : 0, span: f < 5 ? 0.7 : f < 14 ? 0.7 + 0.3 * ((f - 5) / 9) : f < 41 ? 1 : 0, bolt: f < 41 ? 1 : 0, flick: mod(f / 15, 1), way: [-0.8, -0.4] as const }; }, { hit: 41, sharp: [[40, 44]] });
};
/** THE RELOAD, 67 frames: five hard turns, his back in each of them; a bolt out of the case, laid on; and the bow up on his shoulder again. */
const reloads = (): C => {
  const R = restOfSoldier('bowman');
  const k = keyed<P>({ ...R, ...LOW }, [
    [0, {}] as K, [4, { hip: [-2, 0, -5], chest: [24, 0, 0], head: [8, 0, 0], handL: [20, 4, 30] }], [39, {}],
    [40, { crank: 0, handR: [16, -6, 30] }], [46, { handR: [-2, -13, 26], chest: [14, 0, -14], head: [10, 0, -10] }], [53, { handR: [25, 2, 38], chest: [22, 0, 6], head: [8, 0, 0] }], [56, { handR: [18, -2, 33] }], [66, { ...R }],
  ]);
  return clip(67, 30, 4, (f) => { const p = k(f); const cr = f >= 5 && f <= 39; const s = Math.sin(((f - 5) / 34) * 5 * TAU); const b = f > 57; return { ...p, chest: cr ? [p.chest[0] + 4 * s, p.chest[1], p.chest[2] - 3 * s] as V3 : p.chest, hip: cr ? at(p.hip, 0, 0, -1.2 * s) : p.hip, crank: cr ? 0.1 + ((f - 5) / 34) * 5 : 0, fore: b ? 0 : 1, both: 0, span: f < 5 ? 0 : clamp01((f - 5) / 34) * (b ? 1 - 0.3 * clamp01((f - 57) / 9) : 1), bolt: f >= 53 ? 1 : 0, none: 0, flick: mod(f / 15, 1) }; }, {});
};
const plants = (): C => { const R = restOfSoldier('bowman'); const k = keyed<P>(R, [[0, { chest: [16, 0, 0], handL: [-2, 12, 50] }] as K, [9, { hip: [-2, 0, 1], chest: [-6, 0, 10], handL: [18, 12, 56], pav: [20, 8, 18], pavLean: -6 }], [14, { hip: [2, 0, -6], chest: [24, 0, 0], handL: [22, 5, 34], pav: R.pav, pavLean: 7 }, easeIn], [24, { ...R }]]); return clip(25, 30, 6, (f) => ({ ...k(f), wall: f < 5 ? 2 : 1 }), { sharp: [[13, 14]] }); };
/** THROWN BACK OVER, THE LAST BOLT UP INTO THE AIR (his pick), 53 frames, `fps` 20; and his wall goes over after him, on its face. */
const topples = (c0: C, frames: number, k: number, step: number): C => {
  let c: C = clip(frames, frames === 24 ? 30 : 20, step, (f) => { const p = c0.pose(Math.min(23, f * k)); const q = f * k; const l = clamp01((q - 5) / 9); return { ...p, wall: 1, pav: R0.pav, pavLean: lerp(7, -90, l * l) + (q > 14 && q < 19 ? 7 * Math.sin(((q - 14) / 5) * Math.PI) : 0), bolt: q < 4 ? 1 : 0, span: q < 4 ? 0.8 : 0, fore: 0, crank: 0, both: 0 }; }, frames === 24 ? { sharp: [[0, 1], [9, 11]] } : { sharp: [[0, 2], [6, 9]] });
  c = lets('bowman', c, 1, Math.round(13 / k), [-16, -26, 2.6], N(0.5, -0.8, 0), [0.3, 0.2, 1]);
  return c;
};
const R0 = restOfSoldier('bowman');

// ================================================================================================ THE KING'S KNIGHT
/** THE CLEAVE, 70 frames, on 34: the plank heaved off his shoulder in both fists, up over the crown, all of him stretched and bent back under it;
 *  held; hips, back, and it comes down with his whole weight on a stamped foot, and stays where it fell. */
const cleaves = (w: Soldier): C => {
  const R = restOfSoldier(w);
  const fl = planted(R.footL, [[5, 12, [5, 9, 2.4], 3], [29, 33, [24, 8.4, 2.4], 8], [54, 63, R.footL, 4]]);
  const fr = planted(R.footR, [[8, 15, [-13, -9, 2.4], 3], [56, 66, R.footR, 4]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [8, { hip: [1, 0, -5], chest: [16, 0, -14], head: [-10, 0, 10], handR: [16, -9, 34], tool: N(-0.2, -0.1, 1), both: 1 }],
    [19, { hip: [-7, 0, 0.6], hips: [-12, 0, 0], chest: [-20, 0, 0], head: [-6, 0, 0], handR: [-1, -3, 70], tool: N(-0.72, 0, 0.7), flat: [0, 1, 0], elbowR: [0.3, -1, 0], elbowL: [0.3, 1, 0], eyes: 2 }, easeOut],
    [30, { hip: [-9, 0, 0.6], hips: [-15, 0, 0], chest: [-25, 0, 0], handR: [-7, -3, 69], tool: N(-0.93, 0, 0.36) }],
    [33, { hip: [7, 0, -3], hips: [16, 0, 0], chest: [6, 0, 0], head: [-16, 0, 0], handR: [18, -3, 66], tool: N(0.35, 0, 0.94) }, easeIn],
    [34, { hip: [14, 0, -11], hips: [36, 0, 0], chest: [30, 0, 0], head: [-50, 0, 0], handR: [43, -2, 19], tool: N(0.94, 0, -0.34), elbowR: [0, -1, 0.2], elbowL: [0, 1, 0.2] }, linear],
    [37, { hip: [15, 0, -13], hips: [40, 0, 0], chest: [33, 0, 0], handR: [42, -2, 15], tool: N(0.96, 0, -0.27) }, easeOut],
    [50, { hip: [13, 0, -12], hips: [36, 0, 0], chest: [30, 0, 0], head: [-46, 0, 0], eyes: 1 }],
    [57, { hip: [4, 0, -7], hips: [14, 0, -6], chest: [18, 0, -10], head: [-22, 0, 8], handR: [24, -8, 26], tool: N(0.6, -0.1, 0.7), both: 0.8 }],
    [69, { ...R }],
  ]);
  return clip(70, 30, 6, (f) => { const p = k(f), t = f > 20 && f < 30 ? (f % 4 < 2 ? 0.5 : -0.5) : 0; return { ...p, handR: at(p.handR, t, 0, 0), footL: fl(f), footR: fr(f), toeR: f > 31 && f < 56 ? 44 : 0, flick: mod(f / 20, 1), hush: 0 }; }, { hit: 34, sharp: [[32, 35]] });
};
/** THE LOW SWEEP (the owner's pick of 26 December: "Both hands low on the sword, he mows a wide half circle in front of him at knee height."), 76
 *  frames, on 33. He sets his left foot wide and sinks; hips and shoulders go round until his back is seen, the blade low and flat behind him, its
 *  point over the stones; all of it settles. The hips go first, the shoulders, the arms, the blade last: a half circle at a man's knee, its point
 *  kissing the floor, so heavy that it drags his right foot round after it. It runs on past him; he catches it, steps, and straightens.
 *  The sword is said by its way round him (`A`, degrees, to his left), its fall (`E`) and the lie of its flat (`T`): so it goes round him, never through. */
type Mow = P & { A: number; E: number; T: number };
const wayRound = (A: number, E: number): V3 => { const a = (A * Math.PI) / 180, e = (E * Math.PI) / 180; return [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]; };
const flatRound = (A: number, E: number, T: number): V3 => { const a = (A * Math.PI) / 180, e = (E * Math.PI) / 180, t = (T * Math.PI) / 180; return [-Math.sin(a) * Math.cos(t) - Math.cos(a) * Math.sin(e) * Math.sin(t), Math.cos(a) * Math.cos(t) - Math.sin(a) * Math.sin(e) * Math.sin(t), Math.cos(e) * Math.sin(t)]; };
export const SWEEP_HIT = 33;
const sweeps = (w: Soldier): C => {
  const R = restOfSoldier(w);
  const fl = planted(R.footL, [[2, 9, [18, 12, 2.4], 5], [62, 71, R.footL, 4]]);
  // (dragged: it hardly leaves the floor)
  const fr = planted(R.footR, [[7, 14, [-12, -11, 2.4], 3], [33, 39, [2, -15, 2.4], 1.2], [52, 60, R.footR, 4]]);
  const k = keyed<Mow>({ ...R, A: -148, E: 62, T: 20 }, [
    [0, { both: 0 }] as unknown as Key<Mow>,
    [9, { hip: [3, 1, -6], hips: [6, 0, -18], chest: [14, 0, -28], head: [-8, 0, 36], handR: [8, -19, 27], both: 1, A: -140, E: 24, elbowR: [-0.7, -1, -0.1], elbowL: [0.3, 0.8, -0.8] }],
    [21, { hip: [-2, -1, -10], hips: [8, 0, -46], chest: [20, -4, -60], head: [-14, 0, 76], handR: [-8, -22, 20], A: -146, E: -18, T: 6, eyes: 2 }, easeOut],
    [24, { hip: [-2.6, -1, -11.2], chest: [23, -4, -62] }],
    [28, { hip: [-3, -1, -11.4], hips: [8, 0, -48], chest: [23, -4, -64], handR: [-9, -22, 19], A: -150, E: -17.6 }],
    // (THE HIPS FIRST)
    [31, { hip: [6, 0, -11], hips: [10, 0, -8], chest: [20, -4, -52], head: [-22, 0, 44], handR: [2, -23, 18.4], A: -142, E: -17 }, easeIn],
    [32, { hip: [10, 1, -11.4], hips: [14, 0, 6], chest: [24, -2, -18], head: [-28, 0, 10], handR: [22, -18, 17], A: -70, E: -18 }, linear],
    [33, { hip: [13, 2, -12.2], hips: [18, 0, 18], chest: [27, 0, 12], head: [-34, 0, -10], handR: [35, 1, 16.4], A: 2, E: -18.6 }, linear],
    [34, { hips: [18, 0, 26], chest: [26, 0, 26], head: [-34, 0, -8], handR: [31, 14, 17], A: 36, E: -18 }, linear],
    [35, { hip: [12, 3, -12], hips: [17, 0, 34], chest: [24, 0, 36], handR: [24, 23, 18], A: 66, E: -16 }, linear],
    [36, { hips: [16, 0, 40], chest: [22, 0, 44], head: [-30, 0, 0], handR: [17, 27, 19], A: 90, E: -13 }, linear],
    [38, { hip: [8, 4, -10], hips: [13, 0, 46], chest: [19, 0, 52], head: [-24, 0, -6], handR: [8, 27, 21], A: 121, E: -8 }, linear],
    [42, { hip: [4, 4, -8.8], hips: [10, 0, 48], chest: [16, 0, 56], head: [-18, 0, -24], handR: [1, 26, 23], A: 146, E: -4 }, easeOut],
    // (he has it; and hauls it home before him)
    [50, { hip: [3, 3, -8], hips: [10, 0, 40], chest: [16, 0, 46], head: [-14, 0, -40], A: 140, E: -6, eyes: 1 }],
    [59, { hip: [2, 0, -5.4], hips: [8, 0, 10], chest: [18, 0, 8], head: [-14, 0, -8], handR: [22, 2, 24], A: 62, E: 26, T: 60 }],
    [67, { hip: [0, 0, -3], hips: [5, 0, 0], chest: [13, 0, -4], head: [-10, 0, 2], handR: [18, -10, 28], A: -30, E: 70, T: 90, both: 0.5 }],
    [75, { ...R, both: 0 }],
  ]);
  const from = k(67), t0 = wayRound(from.A, from.E), f0 = flatRound(from.A, from.E, from.T);
  const rest = N(...(R.tool as [number, number, number]));
  return clip(76, 30, 4, (f) => {
    const p = k(f), a = clamp01(f / 9), z = clamp01((f - 67) / 8);
    const s = { ...p, tool: wayRound(p.A, p.E), flat: flatRound(p.A, p.E, p.T) };
    if (f < 9) { const q = smooth(a), t9 = wayRound(k(9).A, k(9).E), l9 = flatRound(k(9).A, k(9).E, k(9).T); s.tool = norm(lerp3(rest, t9, q)); s.flat = norm(lerp3(R.flat, l9, q)); }
    if (f > 67) { s.tool = norm(lerp3(t0, rest, smooth(z))); s.flat = norm(lerp3(f0, R.flat, smooth(z))); }
    // (he strains while it hangs there)
    const t = f > 22 && f < 28 ? (f % 4 < 2 ? 0.4 : -0.4) : 0;
    return { ...s, handR: at(s.handR, t), footL: fl(f), footR: fr(f), toeR: f > 28 && f < 54 ? 34 : 0, flick: mod(f / 20, 1), hush: 0 };
  }, { hit: SWEEP_HIT, sharp: [[28, 40]] });
};
/** THE BANNER, 79 frames, in the floor on 41: his left hand goes back over his shoulder for it; up it goes, and opens; he leans back under it, and
 *  drives it down. */
const FOOT: V3 = [(1.0799270656527187 * TILE3) / 1.97, (0.759948675829691 * TILE3) / 1.97, 0];
const plantsBanner = (): C => {
  const R = restOfSoldier('knight');
  const fl = planted(R.footL, [[35, 40, [15, 10, 2.4], 8], [62, 70, R.footL, 4]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [8, { hip: [-1, 0, -3], chest: [2, 0, 16], head: [-2, 0, 14], handL: [-5, 13, 60], elbowL: [0.2, 1, 0.3], left: N(-0.1, 0.34, 1) }],
    [10, { hip: [0, 0, -4] }],
    [18, { hip: [-3, 0, 0], hips: [-4, 0, 14], chest: [-12, 0, 16], head: [-14, 0, -10], handL: [8, 17, 66], left: N(0.05, 0.08, 1), lflat: [0.5, 1, 0], furl: 0.7, eyes: 2 }, easeOut],
    [26, { furl: 1 }], [36, { hip: [-6, 0, 1], hips: [-8, 0, 18], chest: [-18, 0, 20], handL: [1, 18, 70], left: N(-0.5, 0.1, 1) }],
    [39, { hip: [-6, 0, 2], chest: [-22, 0, 20], handL: [-2, 18, 70], left: N(-0.62, 0.1, 1) }],
    [40, { hip: [2, 0, 0], hips: [6, 0, 6], chest: [-8, 0, 10], head: [-10, 0, 0], handL: [6, 17, 69], left: N(-0.4, 0.06, 1) }, linear],
    [41, { hip: [8, 0, -10], hips: [24, 0, -4], chest: [24, 0, 0], head: [-34, 0, 0], handL: [FOOT[0], FOOT[1], 29], handR: [16, -16, 23], left: N(0, 0, 1) }, linear],
    [46, { hip: [8, 0, -11.4], hips: [27, 0, -4] }, easeOut], [56, { openL: 1, eyes: 1 }],
    [66, { hip: [1, 0, -3], hips: [6, 0, 0], chest: [12, 0, 0], head: [-10, 0, 0], handL: [15, 16, 28], openL: 0, handR: R.handR }], [78, { ...R }],
  ]);
  return clip(79, 30, 6, (f) => ({ ...k(f), footL: fl(f), toeR: f > 38 && f < 64 ? 36 : 0, ban: f < 10 ? 1 : f < 41 ? 2 : 0, flick: mod(f / 20, 1), hush: 0 }), { hit: 41, sharp: [[10, 10], [39, 42]] });
};
/** ON ONE KNEE BEHIND HIS SWORD, 73 frames, `fps` 20: he sets its point down, goes down behind it, bows his head on his fists; it goes out of him;
 *  his hands slip, the sword falls aside, and he goes over on his face. */
const bows = (w: Soldier): C => {
  const R = restOfSoldier(w);
  const KN: Partial<P> = { hip: [-3, 0, -13], hips: [6, 0, 0], footR: [-17, -8, 2.8], footL: [9, 9, 2.4], toeR: 56, kneeR: [1, -0.2, -0.5], kneeL: [1, 0.4, 0.2] };
  const k = keyed<P>(R, [
    [0, { hip: [-3, 0, -2], hips: [-6, 0, -10], chest: [-8, -4, -14], head: [-14, 0, -8], eyes: 2 }] as K,
    [6, { hip: [-2, 0, -4], hips: [4, 0, 0], chest: [12, 0, 0], head: [4, 0, 0], handR: [20, -2, 34], tool: N(0.5, 0, -0.8), flat: [0, 1, 0], both: 1, apart: 8, eyes: 1 }],
    [15, { ...KN, chest: [14, 0, 0], head: [8, 0, 0], handR: [17, -2, 27], tool: N(0.72, 0, -0.56) }, easeIn],
    [22, { chest: [26, 0, 0], head: [34, 0, 0], hush: 2.4 }], [34, { hush: 2.4 }], [42, { chest: [28, 0, 0], head: [38, 0, 0], hush: 0 }],
    [46, { both: 0, handR: [14, -8, 14], handL: [15, 9, 13] }],
    [52, { hip: [0, 0, -15], hips: [36, 0, 4], chest: [26, 0, 0], head: [16, 0, 8], handR: [24, -15, 7], handL: [28, 13, 8] }, easeIn],
    [55, { ...PRONE, hip: [4, 0, -21.4] }, easeIn], [57, { ...PRONE, hip: [4, 0, -20.2] }, easeOut], [60, { ...PRONE }, easeIn], [72, {}],
  ]);
  let c: C = clip(73, 20, 6, (f) => ({ ...k(f), dead: f >= 38 ? 1 : 0, flick: mod(f / 16, 1), way: [-0.12, -1.15] as const }), { sharp: [[0, 0], [52, 57]] });
  c = settled(w, c);
  return lets(w, c, 44, 52, [10, -26, 1.6], N(1, -0.24, 0), [0.24, 1, 0]);
};
const blend = (frames: number, a: P, b: P): C => { const k = keyed<P>(a, [[0, {}] as K, [frames - 1, b]]); return clip(frames, 30, 5, k); };

// ================================================================================================ ALL OF THEM
const LISTS: Record<Soldier, () => Record<string, C>> = (() => {
  const guard = (w: Soldier, extra: Record<string, C>): Record<string, C> => ({
    idle: stands(w, 32, 8),
    // (in step: the knee up, the boot stamped down, the weapon still)
    walk: walks(w, { frames: 12, fps: 10, step: 1, pace: 0.8, high: 7, sway: 0.8, lean: 2, twist: 2, bob: 0.9 }),
    attack: thrust(w), die: kneels(w), reel: struck(w), ...extra, ...shared(w),
    // (thrown: his weapon comes to lie half way between two of the eight sides he is seen from, so that it lies aslant from every one of them; at 45 degrees it stood in two of them like a cross on the lawn)
    fly: (() => { let c = thrown(w); c = lets(w, c, 1, 12, [-6, -27, 1.4], N(0.38, -0.92, 0), [0.92, 0.38, 0]); return w === 'sworder' || w === 'bare' ? lets2(w, c, 1, 13, [-4, 30, 1.8], N(0.05, 0.04, 1), N(-0.8, 0.5, 0)) : c; })(),
  });
  const knight = (w: Soldier): Record<string, C> => {
    const wk = walks(w, { frames: 36, fps: 30, step: 3, pace: 1.5, high: 5, sway: 2.2, lean: 6, twist: 3, bob: 1.5 });
    return { idle: stands(w, 32, 11), walk: wk, attack: cleaves(w), sweep: sweeps(w), die: bows(w), reel: struck(w), setOff: blend(10, restOfSoldier(w), wk.pose(0)), halt: blend(10, wk.pose(0), restOfSoldier(w)), ...(w === 'knight' ? { banner: plantsBanner() } : {}), ...shared(w), fly: lets(w, thrown(w), 1, 12, [-4, -32, 1.6], N(0.8, -0.6, 0), [0.6, 0.8, 0]) };
  };
  return {
    partisan: () => guard('partisan', { javelin: hurl('partisan', 69, 29) }), sworder: () => guard('sworder', { javelin: hurl('sworder', 78, 37) }),
    drawn: () => guard('drawn', { pullOut: pullOut() }), bare: () => guard('bare', {}),
    footman: () => ({
      idle: stands('footman', 30, 5), walk: walks('footman', { frames: 12, fps: 26, step: 2, pace: 2.8, high: 5, sway: 0.4, lean: 5, twist: 1, bob: 0.7 }), attack: flings(), die: planks(), reel: struck('footman', { tray: 1 }), candelabrum: fires(), ...shared('footman'),
      fly: lets('footman', over(thrown('footman'), (f) => ({ burn: f < 3 ? 1 : 0, tray: 2, trayC: [lerp(2, 20, f / 14), lerp(14, 26, Math.min(1, f / 14)), Math.max(1.4, 62 + 2.6 * f - 0.5 * f * f)] as V3, trayN: f < 13 ? N(Math.sin(f * 0.8), 0.3, Math.cos(f * 0.8)) : N(0.05, 0.05, 1) })), 1, 11, [-12, -26, 2.4], N(0.6, -0.8, 0), [0.8, 0.6, 0]),
    }),
    mirror: () => ({
      idle: stands('mirror', 32, 11), walk: walks('mirror', { frames: 20, fps: 20, step: 3, pace: 1.2, high: 3, sway: 0.6, lean: 5, twist: 1, bob: 0.4 }), attack: slashes(), die: shatters(), reel: more(struck('mirror'), { step: 6, sharp: [[2, 2]] }), stepIn: glassIn(), stepOut: glassOut(), fan: fan(), ...shared('mirror'), wake: more(as(wake(F('mirror'))), { step: 4, sharp: [] }), fly: flungGlass(),
    }),
    bowman: () => ({
      idle: stands('bowman', 24, 6, () => ({ span: 0.7, bolt: 1 })), walk: walks('bowman', { frames: 12, fps: 20, step: 2, pace: 2, high: 5, sway: 1, lean: 12, twist: 3, bob: 1 }, () => ({ wall: 2 })), attack: shoots(), die: topples(thrown('bowman'), 53, 1.5, 6), reel: struck('bowman', { wall: 1 }), plant: plants(), reload: reloads(), ...shared('bowman'), fly: topples(thrown('bowman'), 24, 1, 4),
    }),
    knight: () => knight('knight'), knightless: () => knight('knightless'),
  };
})();
const memo = new Map<string, Record<string, C>>();
const cloths = new Map<string, (f: number) => P>();
export function soldierLists(w: Soldier): Record<string, C> { let l = memo.get(w); if (!l) { l = LISTS[w](); memo.set(w, l); } return l; }
export function soldierPose(w: Soldier, list: string, f: number): P {
  const key = `${w}:${list}`;
  let c = cloths.get(key);
  if (!c) { c = cloth(F(w), soldierLists(w)[list] as unknown as CityClip<CityPose>) as unknown as (f: number) => P; cloths.set(key, c); }
  const p = c(f);
  return w === 'footman' || isGuard(w) ? { ...p, ...breathing(list, f, soldierLists(w)[list], p) } : p;
}
