// THE WARRIOR: HIS ROLL, HIS THREE BIG MOVES, AND HIS EVERYDAY BLOWS WITH AXE AND HAMMER, ANEW. (How a key is written: art/warrior_moves_anew_kit.ts.)
//   SWORD   his three cuts, whirl, struck and fall stay (art/warrior_moves_anew.ts). New: the roll, LUNGE: the sword couched, lower with each step; one line; a long low stop
//   AXE     an axe hooks and tears loose. ONE over the shoulder and down across, hooked, and hauled in; TWO torn loose and back low at the knees; THREE round
//           behind him and in from the side with a whole step. THROW: the body goes after it; it comes back with a jerk that turns him right round.
//           LEAPING CHOP: drawn back further with each step; he hangs with the blade behind his heels; the floor
//   HAMMER  a hammer falls, and it lifts HIM. ONE up from low, he is pulled onto his toes; TWO across at the chest, he turns after it; THREE down.
//           EARTHQUAKE: a full spin, a leap, down. BULL RUSH: head down, the hammer across him
// Each tap begins where the one before it ended, and lands when today's lands: axe and sword at picture 10, hammer at 13, the throw leaves at 11, the quake at 19.
import type { Bones, V3 } from './skeleton';
import { KNIGHT_RUN3, UNITS_PER_TILE } from './moves3';
import { bonesAt, solve } from './skeleton';
import type { Posed } from './skeleton';
import { WM_FALL, WM_LURCH, WM_REEL } from './warrior_moves_anew';
import type { Move3 } from './moves3';
import { BODY, BUTT, FR, HIP, L, Rf, SLID, STEP, TOWN_REST, at, held, k, left, posed, restOf, turned } from './warrior_moves_anew_kit';
import type { Arm, BigKey, BigMove, P } from './warrior_moves_anew_kit';
import { onToes } from './warrior_up_moves';

const D = Math.PI / 180, cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
const DOWN: V3 = [0, 0, -1], FWD: V3 = [1, 0, 0];
const guard = (arm: Arm): P => { const r = restOf(arm); return { rhIn: 2, rhx: r.rhx, rhy: r.rhy, rhz: r.rhz }; };
/** (his guard, the weapon told as pointing forward and past upright: it then goes over his head and never round his front) */
const guardOver = (arm: Arm): P => { const r = restOf(arm); return { ...guard(arm), wAz: r.wAz + 180, wEl: 180 - r.wEl }; };
/** The pose at a picture of a move, as a key of the next. */
function poseOf(m: BigMove, f: number): P {
  const { q, s } = posed(m, f, true), out = { ...q } as Record<string, unknown>;
  for (const n of ['from', 'to', 'mixK', 'lh2', 'rh2', 'wRoll', 'pt', 'le', 're']) delete out[n];
  Object.assign(out, { rhIn: 2, rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2] });
  if (q.lhIn !== 3) Object.assign(out, { lhIn: 2, lhx: s.handL[0], lhy: s.handL[1], lhz: s.handL[2] });
  return out as P;
}
const move = (arm: Arm, name: string, n: number, keys: BigKey[], more: Partial<BigMove> = {}): BigMove => ({ arm, name, n, keys, rest: restOf(arm), ...more });
/** A held pose, a little alive: he breathes twice, and `shakes`. */
function alive(arm: Arm, name: string, n: number, p: P, deep: P, shakes: number, grip = 0, edge?: V3, gale = 0): BigMove {
  const keys: BigKey[] = [];
  for (let i = 0; i <= n; i += 2) {
    const u = (1 - Math.cos((i / n) * Math.PI * 2)) / 2, sh = i === n ? 0 : shakes * [0, 1, -0.7, 0.8, -1, 0.5, -0.4][(i / 2) % 7], q: Record<string, number> = { ...(p as Record<string, number>) };
    for (const [f, d] of Object.entries(deep as Record<string, number>)) q[f] = (q[f] ?? 0) + d * u;
    q.wEl += sh * 1.2; q.rhz += sh * 0.25; q.px += sh * 0.15;
    keys.push(held(k(i, q as P), grip, edge));
  }
  return move(arm, name, n, keys, { round: true, ...(gale ? { gale: () => gale } : {}) });
}

// ---------------------------------------------------------------------------------------------
// THE ROLL: 13 pictures, over in 0.30 s, up in 0.12. A man in plate goes over his left shoulder, away from the blade: down onto the left hand's side, the
// shoulder, the back, and onto his feet. The weapon turns with him close by his right side; where it would go through the floor it slides round along it.
const OVER: readonly [number, number, number][] = [[0, 24, 0], [1, 62, 0], [2, 100, 0.7], [3, 140, 1], [4, 183, 1], [5, 226, 1], [6, 268, 1], [7, 306, 0.8], [8, 336, 0.35], [9, 356, 0]];
function rolling(arm: Arm, town = false): BigMove {
  const rest = town ? TOWN_REST : restOf(arm), reach = arm === 'sword' ? 37 : 34;
  const keys: BigKey[] = OVER.map(([f, a, tuck]) => {
    // (his legs in his own frame: the left tucked, the right after it and longer, so that he is a man going over and no ball)
    const t = Math.max(f > 5 ? 0.95 : 0.35, tuck), dive = Math.max(0, 1 - f / 3), up = f > 7 ? (f - 7) / 2 : 0;
    const leg = (fwd: number, down: number, y: number, foot: number): [number, number, number, number] => [fwd * cos(a) - down * sin(a), y, -fwd * sin(a) - down * cos(a), a + foot];
    const lf = leg(4 + 10 * t - 4 * dive, 24 - 8 * t + 3 * dive + 2 * up, 1.5, 16 * t), rt = leg(-4 + 10 * t - 9 * dive - 4 * up, 26 - 7 * t + 1.5 * dive - 3 * up, -0.5, 22 * t + 24 * dive + 20 * up);
    const yaw = -34 + 8 * up, bend = 26 + 26 * t, chest = a + bend * 0.75;
    // (the hilt before his right breast; the weapon's way goes round with him, a third of it out to his right)
    const hx = 9.5 * cos(chest) + 9 * sin(chest), hz = -9.5 * sin(chest) + 9 * cos(chest), phi = (172 - a) * D, out = 0.42;
    const hip = HIP - 11;
    const dir: [number, number, number] = [Math.cos(phi) * 0.9, -out, Math.sin(phi) * 0.9];
    const px = 2 - 3 * sin(a), hand: V3 = [px + hx, arm === 'sword' ? -10.5 : -12, 0];
    const least = -(Math.max(6, 10 + hz) - 2) / reach;
    if (dir[2] < least) { const r = Math.sqrt(Math.max(0.02, 1 - least * least)), x = Math.max(-0.95, Math.min(0.95, dir[0])) * r; dir[0] = x; dir[1] = -Math.sqrt(Math.max(0, r * r - x * x)); dir[2] = least; }
    const n = Math.hypot(...dir);
    return { f, pose: {
      px, py: 0, pz: -11, yaw, twist: -6, pitch: a, bend, roll: 10 * t, side: 4 * t, faceTurn: 0, faceUp: -(a + bend + 26),
      lfx: px + lf[0], lfy: lf[1], lfz: hip + lf[2] - BODY.ankle, lfp: lf[3], lft: 0, lk: 6, lkUp: 62 - a, rfx: px + rt[0], rfy: rt[1], rfz: hip + rt[2] - BODY.ankle, rfp: rt[3], rft: 0, rk: -8, rkUp: 50 - a,
      ...(town ? { lhIn: 0, lhx: 13, lhy: 3, lhz: -6, rhIn: 0, rhx: 13, rhy: -2, rhz: -6 } : { ...at(hand[0], hand[1], HIP + hz, 0, 0), wAz: 0, wEl: 0, dirs: dir.map((v) => v / n) }) } as unknown as P, grip: arm === 'sword' ? 0 : -2 };
  });
  // (the way of the weapon as round and up, each from the one before it by the short way)
  let az = -170;
  for (const x of keys) {
    const q = x.pose as Record<string, unknown>, d = q.dirs as V3 | undefined;
    if (!d) continue;
    delete q.dirs;
    let a = Math.atan2(d[1], d[0]) / D;
    while (a - az > 180) a -= 360; while (a - az < -180) a += 360;
    if (Math.hypot(d[0], d[1]) < 0.35) a = az;
    az = a;
    Object.assign(q, { wAz: a, wEl: Math.asin(Math.max(-1, Math.min(1, d[2]))) / D });
  }
  const round = az > -90 ? 0 : Math.round((az + 170) / 360) * 360;
  // (up out of it: on his front foot, the back one under him, and into his guard)
  const upright: P = { pitch: 360, faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 360 };
  const hands: P = town ? {} : { ...guard(arm), wAz: rest.wAz + round };
  keys.push(k(10.4, { ...upright, ...L(20, 1, 0, 0, 6, 8), ...Rf(-13, -2, 0, 34, -20, -12), lfp: 360, rfp: 394, px: 4, pz: -11, yaw: -30, twist: -20, pitch: 372, bend: 14 }, hands, town ? { lhIn: 0, lhx: 8, lhy: 3, lhz: -14, rhIn: 0, rhx: 8, rhy: -3, rhz: -14 } : { rhx: (rest.rhx) + 5, rhz: rest.rhz - 6 }));
  keys.push({ f: 12, pose: { ...upright, ...(town ? {} : { ...guard(arm), wAz: rest.wAz + round, wEl: rest.wEl }), ...(rest as P), ...upright, pitch: 360 + rest.pitch, lkUp: -360, rkUp: -360, ...(town ? {} : { rhIn: 2, wAz: rest.wAz + round }) } });
  return { arm, name: `${town ? 'the roll in town' : 'the roll'}: ${arm}`, n: 12, keys, rest, ground: [0, 10.4], carried: (f) => (3 * UNITS_PER_TILE * Math.min(9, f)) / 9, ...(town ? { sabatons: true } : {}) };
}

// ---------------------------------------------------------------------------------------------
// SWORD: LUNGE
const PLANT: P = { ...L(18.5, 0.5, 0, 0, 6, 6), ...Rf(-17, -1.5, 0, 0, -55, -40) };
const couch = (deep: number): P => ({ ...PLANT, rfx: -17 - 10 * deep, rfp: 6 + 50 * deep, rfz: onToes(6 + 50 * deep), rft: -48 + 20 * deep, rk: -36 + 14 * deep, px: -3 - 5.5 * deep, py: -0.5, pz: -6 - 13.5 * deep, yaw: -36 - 4 * deep, twist: -10 - 6 * deep, pitch: 2 + 20 * deep, bend: 2 + 14 * deep, faceUp: 0, faceTurn: 0,
  ...at(3 - 11 * deep, -13, 41 - 12.5 * deep, 5, 1 + 1.5 * deep), lhIn: 3, lhx: 10, lhy: 0, lhz: 0 });
const S1 = couch(0), S2 = couch(0.5), S3 = couch(1);
const lineOut: P = { px: 0, pz: 1, yaw: -8, pitch: 62, twist: -2, bend: -4, faceUp: 12, ...L(3, 1, 13, 40, 4, 10), ...Rf(-40, 0, 9, 74, -4, -6), rhIn: 1, rhx: 21, rhy: -1.5, rhz: 5, wAz: 0, wEl: 1 };
const lowStop: P = { px: 7, pz: -17.5, yaw: -8, twist: -2, pitch: 40, bend: 18, faceUp: 4, ...L(24, 1, 0, 0, 4, 12), ...Rf(-25, -1, 0, 62, -6, -6), rhIn: 1, rhx: 21.5, rhy: -1.5, rhz: -3, wAz: 0, wEl: -4 };
const wind = (g: number): Partial<BigMove> => ({ gale: () => g });
const S_IN = move('sword', 'LUNGE: couched', 10, [k(0, guardOver('sword')), k(3, { ...PLANT, px: -2, pz: -5, yaw: -50, twist: -28, bend: 2 }, at(-8, -15, 38, 14, 158)), k(6, { ...PLANT, px: -3, pz: -8, yaw: -56, twist: -22, pitch: 2, bend: 2 }, at(-8, -14, 43, 8, 74)), k(8, S1, { rhz: 44, wEl: 14 }), k(10, S1)], { gale: (f) => 0.35 * Math.min(1, f / 8) });
const S_1 = { ...alive('sword', 'LUNGE: step one', 20, S1, { pz: -1, bend: 1.4, rhz: -0.9 }, 0.3), ...wind(0.35) };
const S_2 = { ...alive('sword', 'LUNGE: step two', 20, S2, { pz: -1, bend: 1.6, rhz: -0.9 }, 0.6), ...wind(0.65) };
const S_3 = { ...alive('sword', 'LUNGE: step three', 16, S3, { pz: -0.8, bend: 1.4, rhz: -0.7 }, 1), ...wind(1) };
const S_GO = move('sword', 'LUNGE: the drive', 8, [k(0, S3, { px: -10, pz: -20, pitch: 26, yaw: -48, twist: -22, ...at(-18, -13, 27, 1, 1) }), k(1, { ...lineOut, pz: -8, yaw: -20, ...L(8, 1, 5, 30, 4, 16), ...Rf(-24, -1, 0, 72, -10, -6), px: 5, rhx: 21, pitch: 56 }), k(2, lineOut), k(5, lineOut, { pitch: 60, pz: 2, ...L(6, 1, 13, 30, 4, 12) }), k(7, { ...lineOut, px: 4, pz: -7, pitch: 52, bend: 8, ...L(17, 1, 5, -8, 4, 16), ...Rf(-28, 0, 6, 66, -6, -8), rhz: 1, wEl: -2 }), k(8, lowStop, { pz: -15 })],
  { carried: (f) => (7 * UNITS_PER_TILE * f) / 8, swept: [[1, 8]] });
const homeLow = (f0: number): BigKey[] => [
  k(f0, { px: 5, pz: -13, yaw: -26, twist: -22, pitch: 22, bend: 16, faceUp: 0, ...L(22, 1, 0, 0, 5, 8), ...Rf(-21, -1, 0, 40, -24, -18) }, at(18, -12, 27, -40, -10)),
  k(f0 + 4, { px: 2, pz: -8, yaw: -36, twist: -28, pitch: 10, bend: 11, ...L(20, 1, 1.4, 0, 6, 6), ...Rf(-18, -1.5, 1.4, 14, -46, -34) }, at(3, -16, 26, -108, -26)), k(f0 + 8, guard('sword'))];
const S_END = move('sword', 'LUNGE: the long low stop', 26, [k(0, lowStop, { pz: -15 }), k(2, lowStop, { px: 9, pz: -19.4, pitch: 43, bend: 21 }), k(8, lowStop, { px: 8.6, pz: -19, pitch: 42, bend: 20 }), k(12, lowStop, { px: 8, pz: -18.4, bend: 18 }), ...homeLow(18)], { carried: (f) => 14 * (1 - Math.max(0, 1 - f / 5) ** 2) });
// (his tree's turn of it, SKEWER: the first he ran through hangs on the blade; he takes the weight, heaves it up and over and slams it down before him)
const S_SLAM = move('sword', 'SKEWER: up and slammed down', 36, [k(0, lowStop, { pz: -15 }), k(3, lowStop, { px: 6, pz: -20, pitch: 34, bend: 22, wEl: -12 }),
  k(8, { px: -2, pz: -12, yaw: -14, twist: -6, pitch: -6, bend: -4, faceUp: 8, ...L(22, 1, 0.8, 0, 5, 8), ...Rf(-20, -1, 1.6, 24, -24, -18) }, at(17, -5, 42, 4, 34)), k(11, { px: -1, pz: 3, yaw: -10, pitch: -10, bend: -20, faceUp: 14, ...L(20, 1, 0, 34, 4, 5), ...Rf(-13, -1, 0, 44, -14, -8) }, at(4, -3, 70, 4, 92)),
  k(13, { px: 0, pz: 4.5, yaw: -10, pitch: -8, bend: -22, faceUp: 6, ...L(20, 1, 0, 38, 4, 5), ...Rf(-13, -1, 0, 44, -14, -8) }, at(1, -3, 71, 4, 112)), k(14, { px: 7, pz: -5, yaw: 0, pitch: 10, bend: 4, ...L(24, 1, 3, 0, 4, 10), ...Rf(-13, -1, 0, 50, -10, -6) }, at(26, -4, 58, 6, 48)),
  k(15, { ...L(27, 1, 0, 0, 4, 10), ...Rf(-13, -2, 0, 58, -6, -4), px: 12, pz: -16, yaw: 4, twist: 2, pitch: 18, bend: 28, faceUp: -10 }, at(36, -6, 21, 10, -28)), k(19, { ...L(27, 1, 0, 0, 4, 10), ...Rf(-13, -2, 0, 58, -6, -4), px: 13, pz: -18.5, yaw: 4, twist: 2, pitch: 18, bend: 33, faceUp: -10 }, at(36, -6, 19, 10, -26)),
  k(24, { ...L(27, 1, 0, 0, 4, 10), ...Rf(-14, -2, 0, 44, -16, -10), px: 8, pz: -14, yaw: -16, twist: -10, pitch: 14, bend: 24, faceUp: -4 }, at(21, -14, 25, -40, -14)), k(30, { ...L(22, 1, 1.4, 0, 5, 5), ...Rf(-16, -2, 0, 16, -44, -32), px: 2, pz: -7, yaw: -36, twist: -26, pitch: 7, bend: 11 }, at(3, -17, 26, -112, -24)), k(36, guard('sword'))], { hit: 15, swept: [[14, 16]] });

// ---------------------------------------------------------------------------------------------
// AXE
const HOOK: P = { ...L(30, 1, 0, 0, 8, 8), ...Rf(-13, -3, 0, 40, -14, -12) };
const A1 = move('axe', 'CLEAVE one: over the shoulder and down across, hooked', 42, [
  held(k(0, guardOver('axe')), 0, DOWN),
  held(k(3.5, { ...L(13, 1, 2.6, 20, 3, 8), ...Rf(-19, -2, 0.8, 20, -58, -40), px: -5, pz: 0, yaw: -42, twist: -30, bend: -6, pitch: -4 }, at(1, -14, 60, 14, 108)), -2, [-1, 0, 0]),
  held(k(6, { ...L(10, 1, 0, 26, 2, 12), ...Rf(-19, -3, 0, 0, -62, -40), px: -10, py: -2, pz: -9.5, yaw: -60, twist: -46, pitch: -8, bend: -8, side: 5 }, at(-14, -14, 54, 6, 184)), -3, [0, 0, -1]),
  held(k(8, { ...L(10, 1, 0, 26, 2, 12), ...Rf(-19, -3, 0, 0, -62, -40), px: -11, py: -2, pz: -10.8, yaw: -63, twist: -49, pitch: -8, bend: -10, side: 5 }, at(-17, -14, 51, 6, 208)), -3, [0, 0, -1]),
  held(k(9, { ...L(23, 1, 4.5, -8, 4, 8), ...Rf(-18, -3, 0.9, 34, -34, -20), px: 3, pz: -6, yaw: -14, twist: -48, pitch: 6, bend: 2, side: 2 }, at(-4, -12, 61, 6, 149)), SLID, [0.5, 0, 0.9]),
  held(k(10, HOOK, { px: 14, py: 4, pz: -13, yaw: 26, twist: 14, pitch: 18, bend: 26, side: -4, rfp: 52, rfz: onToes(52) }, at(36, -4, 27, 12, -22)), SLID, [0.3, 0.3, -1]),
  // (it has bitten: the arms go straight, he sinks on after it)
  held(k(11, HOOK, { px: 14, py: 4, pz: -15, yaw: 34, twist: 19, pitch: 18, bend: 29, side: -6 }, at(35, 4, 23, 30, -27)), SLID, [-0.3, 0.4, -1]),
  held(k(12.5, HOOK, { px: 12, py: 4, pz: -15.6, yaw: 40, twist: 24, pitch: 14, bend: 28, side: -6 }, at(31, 9, 22, 42, -26)), SLID, [-0.5, 0.4, -1]),
  // (and he throws his hips back and hauls it in)
  held(k(16, HOOK, { px: 3, py: 3, pz: -14, yaw: 48, twist: 30, pitch: 0, bend: 16, side: -6, rfp: 14, rfz: onToes(14) }, at(20, 16, 22, 62, -20)), SLID, [-1, 0.4, -0.4]),
  held(k(20, HOOK, { px: -3, py: 2, pz: -13.5, yaw: 56, twist: 36, pitch: -6, bend: 14, side: -6, rfp: 0, rfz: 0, rft: -40, rk: -30 }, at(8, 19, 24, 88, -14)), SLID, [-1, 0, -0.4]),
  held(k(29, HOOK, { px: -4, py: 2, pz: -14.5, yaw: 57, twist: 37, pitch: -5, bend: 16, side: -6, rfp: 0, rfz: 0, rft: -40, rk: -30 }, at(7, 19, 23, 91, -14)), SLID, [-1, 0, -0.4]),
  held(k(33, { ...L(27, 1, 1.4, 0, 7, 6), ...Rf(-14, -2, 0, 0, -44, -30), px: 0, pz: -8, yaw: 20, twist: 10, pitch: 4, bend: 8 }, at(22, 2, 30, 0, -4)), SLID, DOWN),
  held(k(37.5, { ...L(21, 1, 1, 0, 6, 5), ...Rf(-16, -2, 0.9, 6, -46, -34), px: 0, pz: -4.6, yaw: -30, twist: -22, pitch: 3, bend: 6 }, at(6, -18, 32, -96, 8)), -3, DOWN),
  held(k(42, guard('axe')), 0, DOWN),
], { hit: 10, swept: [[9, 12]], step: 'none' });
const E1 = poseOf(A1, 29), X2 = 30 - STEP;
const LOW2: P = { ...L(X2, 1, 0, 0, 8, 10) };
const A2 = move('axe', 'CLEAVE two: torn loose and back low', 42, [
  held({ f: 0, pose: E1 }, SLID, [-1, 0, -0.4]),
  // (hauled back past his left hip until it tears loose; he goes down behind it, his back to the mark)
  held(k(3, LOW2, { ...Rf(-20, -3, 2.4, 0, -30, -24), px: -1, py: 3, pz: -14, yaw: 68, twist: 44, pitch: 2, bend: 18, side: -6, faceTurn: 20 }, at(-1, 20, 24, 130, -8)), SLID, [0, -1, -0.5]),
  held(k(6, LOW2, { ...Rf(-17, -3, 0, 20, -20, -16), px: -4, py: 4, pz: -16, yaw: 80, twist: 50, pitch: 6, bend: 22, side: -6, faceTurn: 26 }, at(-12, 19, 33, 168, 40)), SLID, [0, -1, -0.6]),
  held(k(8, LOW2, { ...Rf(-17, -3, 0, 24, -20, -16), px: -5, py: 4, pz: -16.6, yaw: 84, twist: 52, pitch: 6, bend: 23, side: -6, faceTurn: 28 }, at(-18, 15, 45, 186, 80)), SLID, [0, -1, -0.6]),
  held(k(9, LOW2, { ...Rf(-16, -4, 1.2, 44, -10, -8), px: 3, py: 3, pz: -16.5, yaw: 42, twist: 46, pitch: 12, bend: 26, side: -2 }, at(-23, 16, 26, 171, 0)), SLID, [1, 0.6, 0]),
  held(k(10, LOW2, { ...Rf(-15, -5, 0, 56, -14, -10), px: 9, pz: -17.5, yaw: -4, twist: -4, pitch: 20, bend: 34, side: 6, faceUp: 4 }, at(37, -2, 15, -2, -4)), SLID, [0.2, -1, 0]),
  held(k(11, LOW2, { ...Rf(-15, -5, 0, 56, -14, -10), px: 9, pz: -17.5, yaw: -26, twist: -24, pitch: 18, bend: 32, side: 8 }, at(27, -13, 17, -42, -2)), SLID, [-0.7, -0.7, 0]),
  held(k(13, LOW2, { ...Rf(-15, -5, 0, 50, -24, -16), px: 7, pz: -16, yaw: -46, twist: -40, pitch: 12, bend: 26, side: 8 }, at(8, -24, 22, -92, 5)), SLID, [-1, 0, 0]),
  held(k(16, LOW2, { ...Rf(-15, -5, 0, 40, -30, -20), px: 5, pz: -14, yaw: -58, twist: -46, pitch: 8, bend: 20, side: 6 }, at(-7, -23, 29, -130, 12)), SLID, [-0.4, 0.8, -0.3]),
  held(k(20, LOW2, { ...Rf(-15, -5, 0, 36, -34, -22), px: 4, pz: -13.4, yaw: -62, twist: -48, pitch: 7, bend: 18, side: 6 }, at(-11, -21, 31, -146, 14)), SLID, DOWN),
  held(k(29, LOW2, { ...Rf(-15, -5, 0, 36, -34, -22), px: 3, pz: -14.6, yaw: -63, twist: -48, pitch: 8, bend: 20, side: 6 }, at(-12, -21, 30, -148, 13)), SLID, DOWN),
  held(k(36, { ...L(X2, 1, 0, 0, 6, 6), ...Rf(-16, -2, 1.6, 6, -46, -34), px: 0, pz: -7, yaw: -48, twist: -36, pitch: 4, bend: 10 }, at(-8, -16, 32, -158, 16)), -2, DOWN),
  held(k(42, guard('axe')), 0, DOWN),
], { hit: 10, swept: [[9, 13]], step: 'lfx' });
const E2 = poseOf(A2, 29), X3 = X2 - STEP;
const A3 = move('axe', 'CLEAVE three: round behind him and in from the side', 32, [
  held({ f: 0, pose: E2 }, SLID, DOWN),
  // (carried on round behind him, his weight on the front foot, the back one leaving the floor)
  held(k(3, { ...L(X3, 1, 0, 0, -10, -4), ...Rf(-22, -5, 1.5, 24, -44, -30), px: -3, pz: -10, yaw: -70, twist: -50, pitch: 2, bend: 8, side: 2 }, at(-9, -19, 50, -150, 52)), SLID, DOWN),
  held(k(6, { ...L(X3, 1, 0, 0, -14, -8), ...Rf(-19, -5, 5, 40, -44, -30), px: -4, pz: -8, yaw: -80, twist: -54, pitch: -4, bend: -4, side: 0 }, at(-20, -13, 50, -180, 30)), SLID, [0, 1, -0.3]),
  held(k(8, { ...L(X3, 1, 0, 0, -14, -8), ...Rf(-18, -5, 6, 40, -44, -30), px: -5, pz: -8.6, yaw: -84, twist: -56, pitch: -6, bend: -6, side: 0 }, at(-25, -8, 45, -200, 8)), SLID, [0, 1, 0]),
  // THE STRIKE: the right foot goes through, a whole step, and the hips with it
  held(k(9, { ...L(X3, 1, 0, 26, -4, 0), ...Rf(10, -6, 5, 0, -30, -14), px: 7, pz: -6, yaw: -26, twist: -52, pitch: 6, bend: 0 }, at(-19, -20, 43, -152, 7)), SLID, [0.9, -0.4, 0]),
  held(k(10, { ...L(X3, 1, 0, 52, 14, 8), ...Rf(31, -4, 0, 0, 4, 2), px: 18, pz: -11, yaw: 32, twist: 14, pitch: 14, bend: 12, side: -8 }, at(41, -8, 38, -4, 0)), SLID, [0, 1, 0]),
  held(k(11, { ...L(X3, 1, 0, 54, 18, 12), ...Rf(31, -4, 0, 0, 6, 4), px: 19, pz: -11.6, yaw: 54, twist: 32, pitch: 12, bend: 12, side: -12 }, at(37, 13, 37, 48, 2)), SLID, [-0.7, 0.7, 0]),
  held(k(13, { ...L(X3, 1, 0, 54, 24, 16), ...Rf(31, -4, 0, 0, 10, 8), px: 19, pz: -11.4, yaw: 74, twist: 44, pitch: 8, bend: 10, side: -12 }, at(17, 24, 38, 104, 6)), SLID, [-1, 0, 0]),
  held(k(16, { ...L(X3, 1, 0, 54, 26, 18), ...Rf(31, -4, 0, 0, 12, 10), px: 18, pz: -10.4, yaw: 84, twist: 48, pitch: 6, bend: 8, side: -10 }, at(5, 22, 40, 138, 12)), SLID, [-0.6, -0.8, 0]),
  held(k(20, { ...L(X3, 1, 0, 50, 24, 16), ...Rf(31, -4, 0, 0, 10, 8), px: 16, pz: -10, yaw: 78, twist: 44, pitch: 6, bend: 8, side: -8 }, at(4, 22, 40, 140, 14)), SLID, [-0.6, -0.8, 0]),
  // (the foot comes home, the axe over his left shoulder and behind him into his guard)
  held(k(22, { ...L(X3 + 3, 1, 2.2, 30, 16, 10), ...Rf(28, -4, 1.6, 0, 6, 4), px: 14, pz: -8, yaw: 60, twist: 34, pitch: 4, bend: 8 }, at(16, 18, 36, 100, 8)), SLID, DOWN),
  held(k(25, { ...L(12, 1, 2, 0, 8, 6), ...Rf(14, -5, 2.4, 0, -20, -12), px: 8, pz: -5, yaw: 14, twist: 4, pitch: 4, bend: 8 }, at(26, -1, 32, 8, 2)), SLID, DOWN),
  held(k(28.5, { ...L(18, 1, 1, 0, 6, 5), ...Rf(-8, -2, 2.4, 6, -46, -34), px: 2, pz: -4, yaw: -26, twist: -20, pitch: 3, bend: 4 }, at(8, -18, 32, -92, 8)), -3, DOWN),
  held(k(32, guard('axe')), 0, DOWN),
], { hit: 10, swept: [[9, 12]], step: 'lfx', pivot: [[4, 20, X3 + BODY.ball * cos(-10), 1 + BODY.stance + BODY.ball * sin(-10)]] });

// THE THROW: his whole body goes after it; the right leg comes off the floor behind him, the hand open; then low, the hand out for it
const BRACE: P = { ...L(27, 1, 0, 0, 6, 8), ...Rf(-9, -4, 0, 8, -50, -34), px: 6, pz: -12, yaw: -22, twist: -4, pitch: 10, bend: 10, faceUp: 0, faceTurn: 0, rhIn: 1, rhx: 19, rhy: 4, rhz: 1, ...left(-5, 13, -8, -10), wAz: 90, wEl: 0 };
const T_OUT = move('axe', 'AXE THROW: the throw', 20, [
  held(k(0, guard('axe')), 0, DOWN),
  held(k(3, { ...L(15, 1, 2.4, 0, 4, 8), ...Rf(-18, -2, 0, 0, -58, -40), px: -6, pz: -5, yaw: -52, twist: -38, pitch: -2, bend: 0 }, at(-14, -14, 42, -168, 30), left(14, 4, 0)), -4, DOWN),
  held(k(6, { ...L(11, 1, 3, 10, 4, 10), ...Rf(-19, -3, 0, 0, -66, -46), px: -12, pz: -10, yaw: -68, twist: -50, pitch: -12, bend: -10, faceUp: 0 }, at(-27, -10, 45, -180, 28), left(16, 3, 5)), SLID, [0, 0, -1]),
  held(k(9, { ...L(12, 1, 5, 6, 4, 10), ...Rf(-19, -3, 0, 0, -68, -48), px: -13, pz: -11, yaw: -72, twist: -52, pitch: -14, bend: -14, faceUp: 0 }, at(-29, -8, 44, -184, 34), left(16.5, 3, 7)), SLID, [0, 0, -1]),
  held(k(10, { ...L(24, 1, 3, -8, 4, 8), ...Rf(-18, -3, 1, 40, -30, -20), px: 4, pz: -7, yaw: -16, twist: -48, pitch: 6, bend: 0 }, at(-7, -21, 47, -152, 14), left(11, 9, 0)), SLID, [0.7, -0.7, 0.1]),
  held(k(11, { ...L(28, 1, 0, 0, 6, 8), ...Rf(-13, -3, 1, 58, -8, -6), px: 15, pz: -11, yaw: 32, twist: 22, pitch: 22, bend: 14 }, at(39, -6, 40, 4, 2), left(-2, 13, -4)), SLID, [0, 1, 0]),
  held(k(13, { ...L(28, 1, 0, 0, 8, 10), ...Rf(-22, -4, 15, 80, -8, -8), px: 18, pz: -9, yaw: 38, twist: 30, pitch: 48, bend: 14, faceUp: 6 }, { rhIn: 1, rhx: 19, rhy: 8, rhz: -6, wAz: 60, wEl: 0 }, left(-12, 12, 4)), SLID, [0, 1, 0]),
  held(k(15, { ...L(28, 1, 0, 0, 8, 10), ...Rf(-19, -5, 13, 76, -8, -8), px: 18, pz: -10, yaw: 34, twist: 26, pitch: 46, bend: 16, faceUp: 8 }, { rhIn: 1, rhx: 19, rhy: 7, rhz: -3, wAz: 70, wEl: 0 }, left(-12, 12, 3)), SLID, [0, 1, 0]),
  held(k(20, BRACE, L(28, 1, 0, 0, 6, 8)), SLID, [0, 1, 0]),
], { hit: 11, swept: [[10, 11]], empty: [11.5, 99] });
BRACE.lfx = 28;
const T_ON = { ...move('axe', 'AXE THROW: empty-handed, waiting for it', 30, [held(k(0, BRACE), SLID, [0, 1, 0]), held(k(8, BRACE, { px: 7.4, pz: -13, bend: 13, rhx: 20, rhz: 2.4 }), SLID, [0, 1, 0]), held(k(16, BRACE, { px: 5.4, pz: -11.6, yaw: -26, twist: -8, rhy: 2.4 }), SLID, [0, 1, 0]), held(k(23, BRACE, { px: 6.8, pz: -12.8, bend: 12, rhx: 20, rhz: 2.2, lhy: 14 }), SLID, [0, 1, 0]), held(k(30, BRACE), SLID, [0, 1, 0])], { empty: [-1, 99], round: true }) };
// THE CATCH: it smacks into the open hand and has not stopped: it takes the arm past his right side, the arm takes him, and he goes right round on his left foot
const spun = (f: number, deg: number, p: P, grip: number, edge: V3): BigKey => held({ f, pose: turned(p, deg) }, grip, edge);
const T_IN = move('axe', 'AXE THROW: the catch, and it turns him', 18, [
  held(k(0, BRACE, { px: 5 }, at(33, -5, 36, 84, 2)), SLID, FWD),
  held(k(1, BRACE, { px: 0, pz: -11, yaw: -44, twist: -30, pitch: 0, bend: 2 }, at(17, -21, 37, 6, 4)), SLID, [-0.6, -0.8, 0]),
  held(k(2.4, { ...L(26, 1, 0, -10, -10, -4), ...Rf(-16, -5, 2, 0, -80, -60), px: -8, pz: -10, yaw: -84, twist: -52, pitch: -8, bend: -6, faceTurn: -40 }, at(-22, -20, 39, -76, 6), left(12, 6, -2)), SLID, [-1, 0.2, 0]),
  held(k(5, { ...L(20, 2, 1.5, 0, -90, -80), ...Rf(-13, -3, 2.6, 10, -150, -140), px: -11, py: 0, pz: -11, yaw: -170, twist: -40, pitch: 4, roll: 10, bend: 2, faceTurn: -160 }, at(-30, 12, 36, -176, 4), left(3, 15, -3)), SLID, [0, 1, 0]),
  held(k(8, { ...L(8, 0, 2.6, 0, -210, -200), ...Rf(-12, -3, 1.6, 10, -230, -220), px: -5, py: 2, pz: -10, yaw: -262, twist: -30, pitch: 4, bend: 6, faceTurn: -255 }, at(-6, 24, 31, -266, 0), { lhIn: 3 }), SLID, [1, 0, 0]),
  held(k(11, { ...L(16, 0.5, 0, 0, -330, -330), ...Rf(-13, -3, 2, 0, -340, -330), px: 2, pz: -9, yaw: -350, twist: -20, pitch: 6, bend: 12, faceTurn: -350 }, at(21, 0, 28, -370, -4), { lhIn: 3 }), SLID, [0, -1, 0]),
  held(k(14.5, { ...L(18.5, 0.5, 0, 0, -354, -355), ...Rf(-16, -2, 0.6, 0, -410, -398), px: 0, pz: -7, yaw: -392, twist: -34, pitch: 6, bend: 12, faceTurn: -358 }, at(2, -17, 28, -478, 0), { lhIn: 3 }), -2, DOWN),
  held(k(18, { ...PLANT, lft: 6 - 360, lk: 5 - 360, rft: -55 - 360, rk: -40 - 360, yaw: -400, faceTurn: -360 }, guard('axe'), { wAz: -162 - 360 }), 0, DOWN),
], { hit: 0, swept: [[1, 6]] });

// LEAPING CHOP
const crouch = (d: number): P => ({ ...PLANT, rfx: -17 - 6 * d, rfp: 34 * d, rfz: d > 0 ? onToes(34 * d) : 0, px: -2 - 5 * d, pz: -8 - 13 * d, yaw: -42 - 20 * d, twist: -26 - 12 * d, pitch: 8 + 18 * d, bend: 10 + 14 * d, faceUp: 2, faceTurn: 0, ...at(-8 - 19 * d, -15 + 9 * d, 37 - 9 * d, -160 - 34 * d, 30 - 26 * d) });
const C1 = crouch(0), C2 = crouch(0.5), C3 = crouch(1), HIGH = 98;
const C_IN = move('axe', 'LEAPING CHOP: down, the axe drawn back', 10, [held(k(0, guard('axe')), 0, DOWN), held(k(5, crouch(0), { pz: -5, bend: 6 }), 0, DOWN), held(k(8, C1, { pz: -10 }), -2, DOWN), held(k(10, C1), -2, DOWN)]);
const C_1 = alive('axe', 'LEAPING CHOP: step one', 20, C1, { pz: -1, bend: 1.4, rhz: -0.7 }, 0.3, -2, DOWN), C_2 = alive('axe', 'LEAPING CHOP: step two', 20, C2, { pz: -1, bend: 1.5, rhz: -0.7 }, 0.5, -3, DOWN), C_3 = alive('axe', 'LEAPING CHOP: step three', 16, C3, { pz: -0.8, bend: 1.4, rhz: -0.5 }, 0.9, SLID, DOWN);
const SPLIT: P = { ...L(25, 1, 0, 0, 3, 8), ...Rf(-11, -2, 0, 52, -8, -6), px: 11, pz: -16, yaw: 2, twist: 2, pitch: 22, bend: 32, faceUp: -12 };
const C_GO = move('axe', 'LEAPING CHOP: he hangs, the blade behind his heels', 12, [
  held(k(0, C3, { px: -2, pz: -15, yaw: -56, twist: -36 }, at(-19, -13, 32, 0, 188)), SLID, DOWN),
  held(k(1.5, { ...L(10, 1, 0, 46, 4, 6), ...Rf(-16, -2, 0, 58, -24, -14), px: 1, pz: 1, yaw: -26, twist: -18, pitch: 8, bend: 0, faceUp: 4 }, at(-9, -12, 56, 2, 158)), SLID, [-0.4, 0, 1]),
  held(k(4, { ...L(2, 1, 4, 58, 4, 8), ...Rf(-15, -2, 9, 72, -10, -8), px: 2, pz: 2, yaw: -10, twist: -6, pitch: 0, bend: -18, faceUp: 4 }, at(-7, -3, 71, 0, 198)), SLID, [-1, 0, 0]),
  held(k(7, { ...L(-9, 1, 12, 74, 4, 8), ...Rf(-16, -2, 15, 82, -6, -6), px: 4, pz: 3, yaw: -6, twist: -2, pitch: -8, bend: -32, faceUp: 2 }, at(-13, -2, 68, 0, 236)), SLID, [-0.6, 0, -1]),
  held(k(10, { ...L(2, 1, 13, 50, 4, 10), ...Rf(-14, -2, 14, 74, -6, -6), px: 3, pz: 3, yaw: -4, twist: 0, pitch: -4, bend: -30, faceUp: -4 }, at(-11, -2, 70, 1, 232)), SLID, [-0.6, 0, -1]),
  held(k(11, { ...L(21, 1, 6, 0, 3, 8), ...Rf(-12, -2, 5, 60, -8, -6), px: 7, pz: -2, yaw: 0, pitch: 12, bend: 4, faceUp: -14 }, at(19, -3, 74, 2, 98)), SLID, [1, 0, 0.3]),
  held(k(12, SPLIT, at(35, -5, 21, 6, -26)), SLID, [0.2, 0, -1]),
], { hit: 12, swept: [[10, 12]], lift: (f) => (f <= 1.5 || f >= 12 ? 0 : HIGH * (1 - ((f - 6.4) / (f < 6.4 ? 4.9 : 5.6)) ** 2)), carried: (f) => (4 * UNITS_PER_TILE * f) / 12 });
const C_END = move('axe', 'LEAPING CHOP: down to the elbows in it, and torn out', 30, [
  held(k(0, SPLIT, at(35, -5, 21, 6, -26)), SLID, [0.2, 0, -1]), held(k(2, SPLIT, { px: 12, pz: -19.5, bend: 40, pitch: 24 }, at(35, -5, 18, 6, -24)), SLID, [0.2, 0, -1]), held(k(10, SPLIT, { px: 12, pz: -19, bend: 38, pitch: 24 }, at(35, -5, 18.4, 6, -24)), SLID, [0.2, 0, -1]),
  // (he pulls: hips back, arms straight, it does not come; it comes)
  held(k(14, SPLIT, { px: 0, pz: -14, bend: 26, pitch: 14, rfp: 20, rfz: onToes(20) }, at(25, -6, 22, 4, -28)), SLID, [0.2, 0, -1]),
  held(k(17, { ...L(24, 1, 0, -8, 4, 6), ...Rf(-13, -2, 0, 0, -30, -20), px: -5, pz: -9, yaw: -20, twist: -14, pitch: -6, bend: 4 }, at(14, -13, 34, -30, 4)), SLID, [-0.3, -1, 0]),
  held(k(23, { ...L(20, 1, 1.4, 0, 5, 5), ...Rf(-16, -2, 0, 0, -48, -36), px: -1, pz: -6, yaw: -38, twist: -28, pitch: 4, bend: 6 }, at(-1, -18, 33, -110, 8)), -2, DOWN),
  held(k(30, guard('axe')), 0, DOWN),
]);

// ---------------------------------------------------------------------------------------------
// HAMMER
const H1 = move('hammer', 'SMASH one: up from low, and it lifts him', 42, [
  held(k(0, guard('hammer')), 0, DOWN),
  // (it is let go down past his right side, swings up before him, over, and falls behind him: one whole round to gather way)
  held(k(2, { ...L(17, 1, 2.6, 0, 4, 8), ...Rf(-17.5, -2, 1.6, 0, -57, -40), px: -2, pz: -6, yaw: -34, twist: -24, pitch: 4, bend: 10, side: 4 }, at(2, -20, 30, -84, -26)), SLID, FWD),
  held(k(3.7, { ...L(15, 1, 2, 0, 4, 8), ...Rf(-18, -2, 0.7, 0, -58, -40), px: -4, pz: -4, yaw: -30, twist: -16, pitch: 0, bend: 2 }, at(16, -15, 40, -14, 14)), SLID, [0, 0, 1]),
  held(k(5.4, { ...L(14, 1, 0, 16, 4, 8), ...Rf(-18, -2, 0, 10, -58, -40), px: -5, pz: -1, yaw: -36, twist: -20, pitch: -6, bend: -8 }, at(9, -12, 60, -4, 68)), SLID, [-1, 0, 0]),
  held(k(7, { ...L(14, 1, 0, 12, 4, 8), ...Rf(-19, -2, 0, 0, -60, -42), px: -7, pz: -3, yaw: -48, twist: -32, pitch: -8, bend: -8 }, at(-6, -14, 60, -174, 50)), SLID, [-0.7, 0, -0.7]),
  held(k(9, { ...L(14, 1, 0, 0, 4, 12), ...Rf(-19, -3, 0, 0, -62, -44), px: -10, pz: -11, yaw: -62, twist: -44, pitch: 0, bend: 6, side: 6 }, at(-20, -14, 40, -178, 6)), SLID, DOWN),
  held(k(11, { ...L(14, 1, 0, 0, 4, 12), ...Rf(-19, -3, 0, 0, -64, -46), px: -11, pz: -16.4, yaw: -70, twist: -48, pitch: 4, bend: 16, side: 11 }, at(-24, -10, 28, -186, -10)), SLID, [0.3, 0, -1]),
  held(k(12, { ...L(22, 1, 3, -6, 4, 10), ...Rf(-18, -3, 1, 34, -34, -24), px: 1, pz: -15, yaw: -20, twist: -44, pitch: 10, bend: 20, side: 6 }, at(-3, -21, 17, -112, -15)), SLID, [1, -0.2, 0.2]),
  held(k(13, { ...L(27, 1, 0, 0, 6, 10), ...Rf(-13, -3, 0, 52, -12, -10), px: 13, pz: -9, yaw: 18, twist: 6, pitch: 6, bend: 6 }, at(35, -5, 30, 0, 12)), SLID, [0, 0.3, 1]),
  // (it climbs on, slower and slower, and he after it: onto the toes of one foot, the other off the floor)
  held(k(15, { ...L(27, 1, 0, 10, 6, 8), ...Rf(-11, -3, 1.4, 58, -10, -8), px: 14.5, pz: -4, yaw: 24, twist: 14, pitch: 0, bend: -2 }, at(35, 0, 43, 6, 32)), SLID, [-0.5, 0, 1]),
  held(k(18, { ...L(27, 1, 0, 40, 6, 6), ...Rf(-7, -4, 6, 66, -10, -8), px: 17, pz: 4, yaw: 28, twist: 18, pitch: -8, bend: -14, faceUp: 18 }, at(27, 4, 66, 10, 60)), SLID, [-1, 0, 0.4]),
  held(k(22, { ...L(27, 1, 0, 54, 6, 6), ...Rf(-2, -5, 12, 60, -12, -10), px: 17, pz: 8, yaw: 26, twist: 14, pitch: -12, bend: -22, faceUp: 26 }, at(14, 3, 79, 14, 88)), SLID, [-1, 0, 0]),
  held(k(26, { ...L(27, 1, 0, 34, 6, 6), ...Rf(-8, -4, 2, 30, -26, -18), px: 12, pz: 3.5, yaw: 6, twist: 0, pitch: -10, bend: -18, faceUp: 10 }, at(3, -3, 75, 186, 60)), SLID, [-0.7, 0, -0.7]),
  held(k(29, { ...L(27, 1, 0, 16, 6, 7), ...Rf(-10, -3, 0, 4, -40, -28), px: 8, pz: -1.5, yaw: -8, twist: -6, pitch: -8, bend: -14, faceUp: 4 }, at(-1, -5, 69, 186, 45)), SLID, [-0.7, 0, -0.7]),
  held(k(35, { ...L(22, 1, 1.4, 0, 6, 5), ...Rf(-14, -2, 0, 0, -50, -36), px: 0, pz: -6, yaw: -40, twist: -30, pitch: -2, bend: -2 }, at(-9, -14, 46, 194, 18)), -3, DOWN),
  held(k(42, guard('hammer')), 0, DOWN),
], { hit: 13, swept: [[12, 14]], step: 'none', free: true });
const F1 = poseOf(H1, 29), Y2 = 27 - STEP;
/** (his left foot's ball where he pivots on it) */
const piv = (x: number, toes: number, turn: number): P => { const b = BODY.ball; return { lfx: x + b - cos(turn) * b * cos(toes), lfy: 1 - sin(turn) * b * cos(toes), lfz: toes ? onToes(toes) : 0, lfp: toes, lft: turn, lk: turn + 4 }; };
const H2 = move('hammer', 'SMASH two: across at the chest, and he turns after it', 42, [
  held({ f: 0, pose: F1 }, SLID, [-0.7, 0, -0.7]),
  // (it topples forward, falls past his right side and swings up behind him; he lets it take the hips round)
  held(k(2, { ...L(Y2, 1, 0, 8, 2, 6), ...Rf(-20, -3, 1.5, 0, -50, -36), px: -3, pz: -1, yaw: -14, twist: -8, pitch: -4, bend: -8 }, at(11, -8, 69, -4, 78)), SLID, [1, 0, 0]),
  held(k(4, { ...L(Y2, 1, 0, 0, 0, 6), ...Rf(-19, -3, 0, 0, -56, -40), px: -3, pz: -5, yaw: -26, twist: -14, pitch: 4, bend: 4 }, at(17, -15, 45, -14, 12)), SLID, DOWN),
  held(k(6, { ...L(Y2, 1, 0, 0, 0, 6), ...Rf(-19, -4, 0, 0, -62, -44), px: -6, pz: -9, yaw: -46, twist: -34, pitch: 4, bend: 8, side: 6 }, at(-3, -23, 32, -100, -24)), SLID, [-1, 0, 0]),
  held(k(8, { ...L(Y2, 1, 0, 0, -4, 6), ...Rf(-19, -4, 0, 0, -66, -46), px: -10, pz: -11, yaw: -70, twist: -48, pitch: -2, bend: 0 }, at(-24, -12, 38, -174, 0)), SLID, [0, 1, 0]),
  held(k(11, { ...L(Y2, 1, 0, 0, -4, 6), ...Rf(-19, -4, 0, 0, -68, -48), px: -11, pz: -12, yaw: -80, twist: -52, pitch: -6, bend: -4 }, at(-28, -6, 44, -200, 20)), SLID, [0, 1, 0]),
  held(k(12, { ...L(Y2, 1, 0, 0, 4, 8), ...Rf(-17, -4, 1.2, 40, -30, -20), px: 1, pz: -9, yaw: -24, twist: -50, pitch: 4, bend: 2 }, at(-11, -25, 40, -122, 2)), SLID, [0.9, -0.4, 0]),
  held(k(13, { ...L(Y2, 1, 0, 0, 10, 10), ...Rf(-13, -5, 2, 54, -4, -4), px: 10, pz: -9, yaw: 28, twist: 10, pitch: 12, bend: 8, side: -8 }, at(33, -8, 37, -4, 0)), SLID, [0, 1, 0]),
  held(k(16, { ...piv(Y2, 20, 40), ...Rf(2, -12, 4, 40, 40, 40), px: 11, pz: -8, yaw: 66, twist: 28, pitch: 8, bend: 6, side: -12 }, at(29, 14, 37, 40, 0)), SLID, [-0.8, 0.6, 0]),
  held(k(20, { ...piv(Y2, 26, 92), ...Rf(20, -14, 4, 10, 90, 90), px: 9, py: -3, pz: -8, yaw: 116, twist: 40, pitch: 2, roll: 8, bend: 4, faceTurn: 90 }, at(5, 28, 37, 104, 0)), SLID, [-0.9, -0.4, 0]),
  held(k(24.4, { ...piv(Y2, 14, 150), ...Rf(27, 8, 0.8, 0, 150, 140), px: 12, py: 0, pz: -10, yaw: 166, twist: 34, pitch: -8, roll: 0, bend: 0, faceTurn: 150 }, at(-9, 13, 36, 168, 2)), SLID, [-0.3, -1, 0]),
  held(k(27, { ...piv(Y2, 4, 160), ...Rf(27, 8, 0, 0, 156, 146), px: 15, py: 1, pz: -11.4, yaw: 178, twist: 36, pitch: -12, bend: -2, faceTurn: 164 }, at(-9, 7, 35, 193, 3)), SLID, [0, -1, 0]),
  held(k(29, { ...piv(Y2, 0, 162), ...Rf(27, 8, 0, 0, 156, 146), px: 15.6, py: 1, pz: -12.4, yaw: 178, twist: 36, pitch: -12, bend: 0, faceTurn: 166 }, at(-9, 7, 34, 197, 2)), SLID, [0, -1, 0]),
  held(k(35, { ...piv(Y2, 10, 270), ...Rf(4, -14, 2.4, 0, 270, 270), px: 6, py: -2, pz: -8, yaw: 268, twist: 10, pitch: 0, bend: 6, faceTurn: 270 }, at(4, -21, 31, 280, 6)), -3, DOWN),
  held(k(39.5, { ...L(16, 0.5, 1.4, 0, 350, 350), ...Rf(-12, -4, 2, 0, 298, 312), px: 1, py: 0, pz: -5, yaw: 308, twist: -20, pitch: 4, bend: 6, faceTurn: 340 }, at(-3, -17, 32, 221, 16)), -1, DOWN),
  held(k(42, { ...PLANT, lft: 366, lk: 365, rft: 305, rk: 320, yaw: 320, faceTurn: 360 }, guard('hammer')), 0, DOWN),
], { hit: 13, swept: [[12, 17]], step: 'lfx', free: true, pivot: [[12, 35, Y2 + BODY.ball, 1 + BODY.stance]] });
const F2 = poseOf(H2, 29), Y3 = Y2 - STEP;
const FALLS: P = { ...L(27, 1, 0, 0, 364, 368), ...Rf(-13, -2, 0, 58, 352, 354), px: 12, pz: -15.5, yaw: 364, twist: 2, pitch: 18, bend: 28, faceTurn: 360, faceUp: -10 };
const H3 = move('hammer', 'SMASH three: round, up, and it falls', 38, [
  held({ f: 0, pose: F2 }, SLID, [0, -1, 0]),
  // (he goes on round the same way, and it climbs as it goes)
  held(k(3, { ...piv(Y3, 16, 214), ...Rf(16, -4, 3, 0, 214, 214), px: 4, py: -3, pz: -8, yaw: 226, twist: 26, pitch: -4, bend: 2, faceTurn: 220 }, at(-6, -13, 41, 256, 16)), SLID, [0.7, -0.4, 0.4]),
  held(k(5.5, { ...piv(Y3, 20, 300), ...Rf(-8, -10, 2, 10, 290, 290), px: 0, py: -1, pz: -3, yaw: 300, twist: 14, pitch: -4, bend: -6, faceTurn: 320 }, at(5, -13, 60, 320, 58)), SLID, [0.7, 0.7, 0]),
  held(k(8, { ...L(10, 1, 0, 40, 362, 364), ...Rf(-10, -2, 0, 46, 346, 352), px: 1, pz: 5.5, yaw: 348, twist: -4, pitch: -8, bend: -20, faceTurn: 360, faceUp: 2 }, at(-4, -3, 71, 183, 32)), SLID, [0, 0, 1]),
  held(k(11, { ...L(11, 1, 3, 40, 362, 364), ...Rf(-10, -2, 0, 52, 346, 352), px: 0, pz: 7, yaw: 348, twist: -4, pitch: -10, bend: -28, faceTurn: 360, faceUp: 2 }, at(-10, -2, 70, 182, -56)), SLID, [-0.5, 0, 0.8]),
  held(k(12, { ...L(21, 1, 5, 6, 363, 372), ...Rf(-11, -2, 0, 54, 350, 354), px: 8, pz: -1, yaw: 360, pitch: 10, bend: -6, faceTurn: 360, faceUp: -4 }, at(13, -2, 75, 3, 86)), SLID, [1, 0, 0.3]),
  held(k(13, FALLS, at(35, -5, 21, 9, -23)), SLID, DOWN),
  held(k(15, FALLS, { px: 13, pz: -19, bend: 35 }, at(35, -5, 19, 9, -21)), SLID, DOWN),
  held(k(20, FALLS, { px: 13, pz: -18.4, bend: 33 }, at(35, -5, 19.4, 9, -21.5)), SLID, DOWN),
  held(k(26, FALLS, { ...Rf(-13, -2, 0, 20, 330, 340), px: 0, pz: -11, yaw: 344, twist: -10, pitch: 4, bend: 16 }, at(18, -13, 28, -30, -10)), SLID, DOWN),
  held(k(32, { ...L(21, 1, 1.4, 0, 365, 365), ...Rf(-16, -2, 0, 0, 312, 324), px: 0, pz: -6, yaw: 324, twist: -28, pitch: 5, bend: 9, faceTurn: 360 }, at(0, -18, 32, -100, 2)), -3, DOWN),
  held(k(38, { ...PLANT, lft: 366, lk: 365, rft: 305, rk: 320, yaw: 320, faceTurn: 360 }, guard('hammer')), 0, DOWN),
], { hit: 13, swept: [[12, 14]], step: 'lfx', free: true, pivot: [[4, 6, Y3 + BODY.ball, 1 + BODY.stance]] });

// EARTHQUAKE: his pick, a full spin, then down; the spin a hammer thrower's, and out of it he leaves the floor
function quake(): BigMove {
  const keys: BigKey[] = [held(k(0, guard('hammer')), 0, DOWN), held(k(3.5, { ...L(18.5, 0.5, 0, 10, -10, -2), ...Rf(-17, -3, 0.9, 10, -90, -70), px: -6, pz: -13, yaw: -86, twist: -44, pitch: 4, bend: 12, side: 6, faceTurn: -30 }, at(-25, -8, 27, -196, -2)), SLID, [0, 1, 0])];
  // (on the ball of his left foot, leaning back from the pull of it, the hips ahead of it, the right foot carried round)
  const X = 24.5, Y = 5, turn = (f: number, head: number, ahead: number, lean: number, deep: number, tilt: number): BigKey => {
    const yaw = head + ahead, out = 24, p = -lean * cos(head), r = lean * sin(head), cx = 15 - cos(head) * lean * 0.3, cy = 2 - sin(head) * lean * 0.3, a = yaw - 100;
    return held({ f, pose: { lfx: X - cos(yaw + 14) * 5.6, lfy: Y - sin(yaw + 14) * 5.6 - BODY.stance, lfz: onToes(22), lfp: 22, lft: yaw + 14, lk: yaw + 20, rfx: X + cos(a) * 21 - 3, rfy: Y + sin(a) * 21 + BODY.stance, rfz: 4 + onToes(14), rfp: 14, rft: yaw - 24, rk: yaw - 20,
      px: cx, py: cy, pz: -deep, yaw: yaw + 10, twist: -14, pitch: p * 0.6, roll: r * 0.6, bend: p * 0.4, side: r * 0.4, faceTurn: yaw, faceUp: 0, ...at(cx + cos(head + ahead * 0.3) * out, cy + sin(head + ahead * 0.3) * out, 36 - deep * 0.6 - tilt * 0.1 * cos(head), head, -2 - tilt * cos(head)) } }, SLID, [-sin(head), cos(head), 0]);
  };
  for (const [f, a, h, l, d, t] of [[5, -150, 60, 8, 12, 8], [6, -88, 62, 16, 12, 10], [7, -26, 60, 22, 12, 12], [8, 38, 60, 26, 12, 13], [9, 102, 60, 26, 12, 13], [10, 166, 58, 24, 11, 12], [11, 228, 52, 20, 10, 8]] as const) keys.push(turn(f, a, h, l, d, t));
  const T = (p: P): P => ({ ...p, yaw: (p.yaw ?? 0) + 360, faceTurn: (p.faceTurn ?? 0) + 360, lft: (p.lft ?? 0) + 360, lk: (p.lk ?? 0) + 360, rft: (p.rft ?? 0) + 360, rk: (p.rk ?? 0) + 360, wAz: (p.wAz ?? 0) + 360 });
  const LAND: P = { ...L(25, 3, 0, 0, 10, 18), ...Rf(-9, -5, 0, 56, -20, -20), px: 9, pz: -18, yaw: 2, pitch: 24, bend: 34, faceUp: -12 };
  // (it climbs out of the turn and takes him off the floor)
  keys.push(held(k(13, T({ ...L(18, 1, 0, 50, 0, 4), ...Rf(-2, -3, 2, 56, -24, -16), px: 10, pz: 1, yaw: -34, twist: -14, pitch: -2, bend: -4, faceUp: 0, ...at(12, -15, 56, -58, 48) })), SLID, [0.4, 0.8, 0]));
  keys.push(held(k(15, T({ ...L(-2, 1, 8, 66, 2, 8), ...Rf(-12, -2, 11, 76, -10, -8), px: 4, pz: 3, yaw: -12, twist: -6, pitch: -8, bend: -24, faceUp: 4, ...at(-3, -4, 74, 0, 142) })), SLID, [-0.6, 0, -0.8]));
  keys.push(held(k(17, T({ ...L(-4, 1, 13, 74, 2, 8), ...Rf(-13, -2, 15, 82, -8, -8), px: 4, pz: 3, yaw: -8, twist: -4, pitch: -10, bend: -32, faceUp: 0, ...at(-11, -3, 71, 0, 218) })), SLID, [-0.6, 0, -0.8]));
  keys.push(held(k(18, T({ ...L(18, 2, 7, 14, 4, 12), ...Rf(-11, -2, 7, 60, -10, -8), px: 6, pz: 0, yaw: -2, pitch: 8, bend: -4, faceUp: -10, ...at(16, -3, 74, 2, 98) })), SLID, [1, 0, 0]));
  keys.push(held(k(19, T({ ...LAND, ...at(34, -5, 19, 4, -22) })), SLID, DOWN));
  keys.push(held(k(21, T({ ...LAND, pz: -22, bend: 42, ...at(34, -5, 16, 4, -18) })), SLID, DOWN));
  keys.push(held(k(29, T({ ...LAND, pz: -21.4, bend: 40, ...at(34, -5, 16, 4, -18) })), SLID, DOWN));
  keys.push(held(k(36, T({ ...L(25, 2, 0, 0, 8, 10), ...Rf(-12, -4, 0, 20, -30, -24), px: 0, pz: -12, yaw: -12, twist: -10, pitch: 4, bend: 18, ...at(20, -12, 26, -26, -14) })), SLID, DOWN));
  keys.push(held(k(43, T({ ...L(21, 1, 1.6, 0, 5, 5), ...Rf(-16, -2, 0, 0, -48, -36), px: 0, pz: -6, yaw: -36, twist: -28, pitch: 5, bend: 9, ...at(0, -18, 31, -104, 0) })), -3, DOWN));
  keys.push(held(k(49, T({ ...PLANT, yaw: -40, ...guard('hammer'), wAz: -162 })), 0, DOWN));
  return move('hammer', 'EARTHQUAKE: a hammer thrower’s turn, a leap, down', 49, keys, { hit: 19, pivot: [[4, 13, 24.5, 5]], swept: [[6, 12], [18, 20]], lift: (f) => (f <= 13 || f >= 19 ? 0 : 20 * (1 - ((f - 16) / 3) ** 2)) });
}
const H_Q = quake();

// BULL RUSH: the hammer across him, the left shoulder and the crown of the helm first
const ACROSS = (dx = 0, dz = 0, tip = 34): P => at(13 + dx, -11, 34 + dz, -152, tip + 14);
const RAM: P = { px: 4, pz: -11, yaw: -34, pitch: 42, twist: -10, bend: 14, faceUp: -10, faceTurn: 4 };
const B_IN = move('hammer', 'BULL RUSH: the head goes down', 10, [
  held(k(0, guard('hammer')), 0, DOWN),
  held(k(3, { ...PLANT, px: -4, pz: -6, yaw: -36, twist: -22, pitch: 4, bend: 6 }, at(4, -20, 33, -118, 8)), -2, DOWN),
  // (the back foot scrapes the floor once)
  held(k(5, { ...L(18.5, 1, 0, 0, 6, 8), ...Rf(-10, -2, 3, 0, -30, -16), px: -5, pz: -9, yaw: -34, twist: -12, pitch: 16, bend: 12, faceUp: 0 }, ACROSS(-8, 2)), 0, DOWN),
  held(k(8, { ...L(18.5, 1, 0, 0, 6, 10), ...Rf(-25, -2, 0, 40, -20, -14), px: -2, pz: -13, yaw: -36, twist: -10, pitch: 32, bend: 16, faceUp: -8 }, ACROSS(-3, -5)), 0, DOWN),
  held(k(10, { ...L(18.5, 1, 0, 0, 6, 10), ...Rf(-25, -2, 0, 58, -14, -10), px: 3, pz: -13, yaw: -36, twist: -10, pitch: 40, bend: 16, faceUp: -10 }, ACROSS(1, -7)), 0, DOWN)]);
function rush(name: string, roll: number, turn: number): BigMove {
  const run = KNIGHT_RUN3.motion.keys, n = run.length - 1, N = 16, keys: BigKey[] = [];
  for (let i = 0; i <= n; i++) {
    const p = run[i].pose, a = (i / n) * Math.PI * 4, leg: Record<string, number> = {};
    for (const l of ['lfx', 'lfy', 'lfz', 'lfp', 'lft', 'lk', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'rk'] as const) leg[l] = ((p[l] ?? (KNIGHT_RUN3.rest as Bones)[l]) as number) * (l === 'lfx' || l === 'rfx' ? 1.25 : 1);
    // (he ploughs: lower and longer than he runs, the shoulders driving with each step)
    leg.lfx -= 6; leg.rfx -= 6;
    keys.push(held(k((i / n) * N, leg as P, RAM, { pz: RAM.pz! + 1.2 * Math.sin(a), yaw: RAM.yaw! + turn * 0.4 + 5 * Math.sin(a / 2), roll, side: roll * 0.4, py: -roll * 0.22, faceTurn: 4 + turn }, ACROSS(0.8 * Math.sin(a), -7 + 1.0 * Math.sin(a) - Math.abs(roll) * 0.05, 34 - roll * 0.5)), 0, DOWN));
  }
  return move('hammer', name, N, keys, { round: true, carried: (f) => (6.5 * UNITS_PER_TILE * f) / 30 });
}
const B_ON = rush('BULL RUSH: head down, on and on', 0, 0), B_L = rush('BULL RUSH: leaning to his left', -20, 16), B_R = rush('BULL RUSH: leaning to his right', 20, -16);
const HEELS: P = { ...L(24, 3, 0, -22, 8, 10), ...Rf(17, -4, 0, -22, -14, -10), px: -7, pz: -12, yaw: -14, twist: -6, pitch: -22, bend: 8, faceUp: 0, faceTurn: 0 };
const B_END = move('hammer', 'BULL RUSH: on both heels, and they fly on', 28, [
  held(k(0, { ...L(14, 2, 2, 0, 6, 10), ...Rf(-10, -3, 0, 40, -14, -10), px: 3, pz: -10, yaw: -30, twist: -8, pitch: 30, bend: 12, faceUp: -6 }, ACROSS(0, -5)), 0, DOWN),
  held(k(2, HEELS, { px: -2, pz: -11, pitch: -8, bend: 12 }, at(25, -9, 40, -46, 40)), 0, DOWN), held(k(4, HEELS, at(21, -9, 44, -48, 46)), 0, DOWN),
  held(k(11, HEELS, { px: -6, pz: -13, pitch: -19 }, at(20, -9, 42, -50, 44)), 0, DOWN),
  held(k(16, { ...L(22, 1, 0, 0, 6, 8), ...Rf(2, -4, 3, 0, -34, -24), px: 1, pz: -9, yaw: -24, twist: -10, pitch: 6, bend: 12 }, at(14, -14, 40, -108, 56)), 0, DOWN),
  held(k(21, { ...L(19, 1, 0, 0, 6, 6), ...Rf(-15, -2, 1.5, 0, -50, -36), px: 0, pz: -6, yaw: -36, twist: -26, pitch: 5, bend: 9 }, at(2, -17, 36, -142, 34)), 0, DOWN),
  held(k(28, guard('hammer')), 0, DOWN)], { carried: (f) => 30 * (1 - Math.max(0, 1 - f / 9) ** 2) });

// ---------------------------------------------------------------------------------------------
// STRUCK AND HIS FALL WITH AXE AND HAMMER: his body as with the sword (art/warrior_moves_anew.ts), the heavier thing in his hands
function from(m: Move3, arm: Arm, name: string, n: number, more: Partial<BigMove> = {}, low = 0): BigMove {
  const r = restOf(arm), rs = solve(BODY, m.rest as Posed).handR, keys: BigKey[] = [];
  for (let f = 0; f <= n; f++) {
    const q = bonesAt(m.motion.keys, m.rest, f * FR), s = solve(BODY, q), stuck = more.stuck && f >= more.stuck.from, w = more.stuck ? Math.min(1, f / 13) : 0, p: Record<string, unknown> = { ...q };
    for (const x of ['from', 'to', 'mixK', 'lh2', 'rh2', 'wRoll', 'le', 're', 'pt']) delete p[x];
    const d = (i: 0 | 1 | 2): number => s.handR[i] + (([r.rhx, r.rhy, r.rhz][i] as number) - rs[i]) * (1 - w) - (i === 2 ? low * w : 0);
    Object.assign(p, { rhIn: 2, rhx: d(0) - (low ? 3 * w : 0), rhy: d(1), rhz: d(2), wAz: q.wAz + (r.wAz - m.rest.wAz) * (1 - w), wEl: q.wEl + (r.wEl - m.rest.wEl) * (1 - w) });
    if (q.lhIn !== 3) Object.assign(p, { lhIn: 2, lhx: s.handL[0] - (stuck && f < 38 ? 3 : 0), lhy: s.handL[1], lhz: s.handL[2] - (stuck ? low * 0.5 : 0) }); else for (const x of ['lhIn', 'lhx', 'lhy', 'lhz']) delete p[x];
    keys.push(held({ f, pose: p as P }, 0, stuck || f > 9 ? [0.6, 0.8, 0] : DOWN));
  }
  return { arm, name, n, keys, rest: r, ...more };
}
const fallen = (arm: Arm): BigMove => from(WM_FALL, arm, `his fall: ${arm}`, 74, { stuck: { from: 15, grip: [-28.5, 0, 31.6], point: [0, 0, -1], edge: [0.6, 0.8, 0] } }, 4.6);

export const BIG: Readonly<Record<Arm, Readonly<Record<string, BigMove>>>> = {
  sword: { roll: rolling('sword'), town_roll: rolling('sword', true), big_in: S_IN, big_1: S_1, big_2: S_2, big_3: S_3, big_go: S_GO, big_end: S_END, big_slam: S_SLAM },
  axe: { tap1: A1, tap2: A2, tap3: A3, hold: T_OUT, hold_on: T_ON, hold_end: T_IN, roll: rolling('axe'), town_roll: rolling('axe', true), big_in: C_IN, big_1: C_1, big_2: C_2, big_3: C_3, big_go: C_GO, big_end: C_END, struck_f: from(WM_REEL, 'axe', 'struck from in front: axe', 12), struck_b: from(WM_LURCH, 'axe', 'struck from behind: axe', 12), fall: fallen('axe') },
  hammer: { tap1: H1, tap2: H2, tap3: H3, hold: H_Q, roll: rolling('hammer'), town_roll: rolling('hammer', true), big_in: B_IN, big_on: B_ON, big_on_l: B_L, big_on_r: B_R, big_end: B_END, struck_f: from(WM_REEL, 'hammer', 'struck from in front: hammer', 12), struck_b: from(WM_LURCH, 'hammer', 'struck from behind: hammer', 12), fall: fallen('hammer') },
};
export { BUTT };
