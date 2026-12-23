// THE WARDEN DRAWN ANEW: FROM ONE HOLD OF HIS MAUL TO THE NEXT (art/warden2_moves.ts; act1/warden2_holds.gd plays them). He has two holds that
// last: PLANTED (it stands on its head by him, his fist on it: `idle`, and every blow of his begun and ended so) and DRAGGED (`walk`); between
// them, and between the drag and his blows, there was no picture. Here they are, each a list of its own:
//   take     planted to dragged, as he walks off: the head stands where it stood while he goes on from it, tips over behind him, comes down
//            on the flags, his arm and his back pulled down by it; and only then it comes along
//   set      dragged to planted: he stops, it slides on by itself, he hauls the haft up, his left hand to it, his weight onto it last
//   hold     he stands with it lying behind him, for as long as he has no time to set it up
//   swingD, lockD   his blows begun out of the drag, till the picture where they are the same as from his stand (JOIN)
//   attackD, summonD   the iron and the call, whole, the maul left lying behind him
//   dieD, dieR, dieL, dieF   his death begun with it behind him, over him, up at his right side, before him, till he is down on his knee over it (JOIN)
// The head is said by where it is on the floor (`put`), the rest of the maul by it.
import { MAUL, wardenJoints } from './warden2_sculpt';
import type { WdPose } from './warden2_sculpt';
import type { V3 } from './skeleton';
import { D, E, SWING_BASE, STAND, TAU, TILE, WD_MOVES, WD_SPEED, boltRaw, boltShow, callRaw, callShow, clamp01, dieRaw, dieShow, flung, grind, hash, keyed, lockRaw, lowOf, made, mix, posed, smooth, swingRaw, walkRaw } from './warden2_moves';
import type { Dot, Key, Mv, WdMove } from './warden2_moves';

/** The maul's haft as his wheel has it. */
const haftOf = (th: number, az: number): V3 => [Math.cos(az * D) * Math.cos(th * D), Math.sin(az * D) * Math.cos(th * D), Math.sin(th * D)];
/** Where the middle of the maul's head is. */
export const headOf = (q0: Mv): V3 => { const q = posed(q0); const r = MAUL - q.gripR; return [q.grip[0] + q.haft[0] * r, q.grip[1] + q.haft[1] * r, q.grip[2] + q.haft[2] * r]; };
/** The maul lying or standing on the floor, its head over (x, y), `th` and `az` round, his fist where that has the haft; `up` off the floor. */
function put(x: number, y: number, th: number, az: number, gripR = 5, up = 0): Partial<Mv> {
  const h = haftOf(th, az);
  const r = MAUL - gripR;
  const z = -lowOf({ ...STAND, th, az, gripR, grip: [0, 0, 0] });
  return { grip: E(x - h[0] * r, y - h[1] * r, z + up), th, az, gripR };
}
/** The angle at which it lies on the floor behind him with his fist so high. */
function lies(q: Mv, jump = 0): number {
  let best = 200;
  let d = 1e9;
  for (let t = 184; t < 262; t += 0.5) { const e = Math.abs(lowOf({ ...q, th: t }) - jump); if (e < d) { d = e; best = t; } }
  return best;
}
/** Where the head lies as he drags it. */
const BACK: V3 = [-75, -45, 0];

/** HE STANDS WITH IT BEHIND HIM: his weight a little forward against it, his arm straight back to it. */
export const DRAG: Mv = (() => {
  const q: Mv = { ...SWING_BASE, hip: E(1, 1, -6), lean: 21, hipLean: 7, twist: -14, hipTwist: -3, roll: 1, hipRoll: 0, headUp: -2, headTurn: 0, footL: E(12, 18, 7), footR: E(-9, -17, 7), shR: E(-4, 1, -2), shL: E(2, 0, 0), elbowR: E(-0.3, -1, 0.2), handL: E(22, 32, 58), elbowL: E(-0.8, 1, -0.1), grip: E(-19, -39, 47), gripR: 5, th: 200, az: 6, heat: 0.38 };
  return { ...q, th: lies(q) };
})();

export const HOLD_N = 12;
const holdRaw = (f: number): Mv => {
  const k = f / HOLD_N;
  const b = 0.5 - 0.5 * Math.cos(TAU * k);
  const late = 0.5 - 0.5 * Math.cos(TAU * (k - 0.12));
  return { ...DRAG, breath: 1.5 * b, lean: DRAG.lean - 1.5 * b, shL: E(2, 0.3 * late, 1.3 * late), shR: E(-4, 1, -2 + 0.8 * late), headUp: DRAG.headUp + 1.2 * late, wave: k, heat: 0.36 + 0.1 * b, keySwing: E(0.09, 0.03 * Math.sin(TAU * k), 0) };
};

// =================================================================================================
// TAKEN ALONG. 28 pictures, 30 a second, he walking all the while; from the walk's own ninth picture on (TAKE_FROM), so that it ends in it
export const TAKE_N = 28;
export const TAKE_FROM = 9;
/** (the picture on which the head strikes the flags) */
export const TAKE_DOWN = 22;
const takeBody = keyed([
  [0, {}, 'lin'],
  // (his weight comes off it, his shoulder up; he turns from it and steps)
  [4, { hip: E(1, 2, -1), lean: 9, hipLean: 2, twist: 2, roll: 1, headUp: 0, shR: E(0, 0, 5), handL: E(27, 22, 64), heat: 0.35 }, 'io'],
  [10, { hip: E(3, 2, -4), lean: 17, hipLean: 6, twist: -8, hipTwist: -2, roll: 2, headTurn: 0, shR: E(-2, 0, 3), handL: E(25, 35, 58), elbowL: E(-0.8, 1, -0.1), elbowR: E(-0.4, -1, 0) }, 'io'],
  // (his arm out behind him to it; he leans against it, and it does not come)
  [17, { hip: E(6, 2, -7), lean: 29, hipLean: 10, twist: -20, hipTwist: -4, roll: 5, headUp: -4, shR: E(-7, -1, 0), handL: E(29, 36, 58), elbowR: E(-0.3, -1, 0.2), heat: 0.5 }, 'io'],
  // (it goes over: its weight pulls his arm down, and his back with it)
  [TAKE_DOWN, { hip: E(0, -2, -12), lean: 20, hipLean: 6, twist: -27, roll: -7, headUp: 2, shR: E(-7, -1, -6), handL: E(12, 42, 62), heat: 0.6 }, 'in'],
  [24, { hip: E(3, 0, -13), lean: 28, twist: -22, roll: -3, headUp: -6 }, 'out'],
  [TAKE_N, {}, 'lin'],
], SWING_BASE);
const V = WD_SPEED * TILE;
const takeRaw = (f: number): Mv => {
  const w = walkRaw(TAKE_FROM + f / 2);
  const k = smooth(clamp01((f - 23) / 5));
  const b = mix(takeBody(f), w, k);
  // (his feet: out of his stand into his stride)
  const s = smooth(clamp01(f / 7));
  const foot = (a: V3, c: V3): V3 => [a[0] + (c[0] - a[0]) * s, a[1] + (c[1] - a[1]) * s, a[2] + (c[2] - a[2]) * s];
  const q: Mv = { ...b, footL: foot(STAND.footL, w.footL), footR: foot(STAND.footR, w.footR), toeL: w.toeL * s, toeR: w.toeR * s, outL: STAND.outL + (w.outL - STAND.outL) * s, outR: STAND.outR + (w.outR - STAND.outR) * s, wave: w.wave };
  // (the head: it stands where it stood on the floor, and he goes on from it, till it lies as far behind him as he drags it)
  const wh = headOf(w);
  const x = Math.max(wh[0], 15 - V * (f / 30));
  const y = -47 + (wh[1] + 47) * smooth(clamp01(f / 24)) - 3 * Math.sin(Math.PI * clamp01((f - 6) / 16));
  // (tipping, slowly, then over)
  const lean = f < 17 ? 270 - 31 * smooth(f / 17) ** 0.8 : 239 - (239 - w.th) * clamp01((f - 17) / (TAKE_DOWN - 17)) ** 1.8;
  const bounce = f > TAKE_DOWN && f < TAKE_DOWN + 3 ? 1.6 * (TAKE_DOWN + 3 - f) / 2 : 0;
  const th = f >= TAKE_N ? w.th : lean;
  return { ...q, ...put(x, y, th, w.az * clamp01(f / 20), 5, bounce) };
};
/** DUST thrown out low from under it, in torn heaps of the flags' own colours, gone in `long` pictures. */
function puff(to: Dot[], at: V3, s: number, long: number, r: number, n: number, seed: number): void {
  if (s < 0 || s >= long) return;
  const u = (s + 1) / long;
  for (let i = 0; i < n; i++) {
    const a = hash(Math.floor(i / 5), 1, seed) * TAU + (hash(i, 2, seed) - 0.5) * 0.7;
    const d = 10 + (r * (0.35 + 0.65 * hash(Math.floor(i / 5), 3, seed)) + 7 * hash(i, 4, seed)) * Math.sqrt(u);
    if (hash(i, 5, seed) < u * u * 0.95) continue;
    to.push([[at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d, 1 + 9 * hash(i, 6, seed) * Math.sin(Math.PI * Math.min(1, u + 0.15))], i % 3 ? '#565068' : '#78728c', i % 2 ? 4 : 3]);
  }
}
function takeShow(q: Mv, f: number): Partial<WdPose> {
  const under: Dot[] = [];
  const over: Dot[] = [];
  const s = f - TAKE_DOWN;
  // (what it threw up stays where it fell, and he goes on from it)
  const h = headOf(takeRaw(TAKE_DOWN));
  const at: V3 = [h[0] - V * (Math.max(0, s) / 30), h[1], 1];
  if (s >= 0) { flung(over, at, (s + 0.7) / 30, 34, 120, 120, 101, true); flung(over, at, (s + 0.7) / 30, 16, 150, 110, 102); }
  puff(under, at, s, 6, 34, 90, 103);
  if (s > 1) { const g = grind(q, f / 2); if (s > 2) over.push(...(g.over as Dot[]).slice(0, 8 * s)); under.push(...(g.under as Dot[])); }
  return { under, over };
}

// =================================================================================================
// SET UP AGAIN, 40 pictures, 30 a second
export const SET_N = 40;
const setKeys: Key[] = [
  // (as the last step left him, leaning into the pull)
  [0, { ...DRAG, lean: 25, hip: E(4, 1, -8), ...put(BACK[0], BACK[1], 200, 6) }, 'lin'],
  // (he stops, rocked back on his heels; the iron slides on a hand's width by itself, against him)
  [5, { hip: E(-3, 0, -7), lean: 12, hipLean: 2, twist: -20, headUp: 2, handL: E(28, 26, 60), ...put(-64, -45, 203, 6) }, 'out'],
  // (he bends to it, and hauls: his legs, his back, his arm after)
  [9, { hip: E(-4, -3, -13), lean: 24, hipLean: 9, twist: -30, hipTwist: -10, roll: -4, headUp: -4, handL: E(24, 8, 60), elbowL: E(-0.3, 1, 0), ...put(-59, -46, 205, 4) }, 'io'],
  [15, { hip: E(4, 0, -9), lean: 25, hipLean: 9, twist: -24, hipTwist: -8, roll: 0, handL: E(40, -8, 60), shR: E(1, 0, 2), shL: E(8, -3, 0), elbowR: E(-0.5, -1, 0), ...put(-14, -52, 220, 5, 7) }, 'io'],
  // (his left hand on the haft under the right; between them they walk it upright)
  [20, { hip: E(5, 1, -5), lean: 18, hipLean: 7, twist: -20, handL: E(47, -28, 57), shL: E(10, -4, -1), elbowL: E(-0.5, 0.9, -0.6), ...put(20, -52, 243, 12, 9) }, 'io'],
  [25, { hip: E(6, -1, -2), lean: 10, hipLean: 3, twist: -18, roll: -2, headUp: 0, handL: E(51, -20, 62), elbowL: E(-0.4, 1, -0.3), shR: E(6, 0, 1), ...put(49, -33, 268, 6, 5) }, 'io'],
  // (the one hand laid over the other)
  [28, { hip: E(7, -1, -2), lean: 10, handL: E(54, -26, 77), shL: E(9, -4, 0), elbowL: E(-0.3, 1, -0.4), ...put(49, -31, 270, 0) }, 'io'],
  // (and his weight down onto it, last)
  [32, { hip: E(11, -1, -15), lean: 19, hipLean: 8, headUp: 4, headTurn: -8, shR: E(7, -1, 5), shL: E(9, -3, 4), breath: 1 }, 'io'],
  [34, { hip: E(11, -1, -14.5), lean: 18.5, breath: 0.6 }, 'lin'],
  // (his left hand lets go, and he stands as he stands)
  [37, { hip: E(4, 0, -4), lean: 16, hipLean: 5, twist: -6, hipTwist: 0, handL: E(44, 6, 66), shL: E(3, 0, 1), shR: E(3, 0, 3), elbowL: E(-0.6, 1, -0.2), footL: E(8, 18, 8.5), ...put(32, -50, 270, 0) }, 'io'],
  [SET_N - 1, { ...SWING_BASE }, 'io'],
];
const setRaw0 = keyed(setKeys, DRAG);
const onFloor = (q: Mv): Mv => { const l = lowOf(q); return l === 0 ? q : { ...q, grip: [q.grip[0], q.grip[1], q.grip[2] - l] }; };
const setRaw = (f: number): Mv => onFloor(setRaw0(f));
function setShow(q: Mv, f: number): Partial<WdPose> {
  const under: Dot[] = [];
  const over: Dot[] = [];
  const h = headOf(q);
  // (iron along stone while he hauls it; a dull knock as it stands)
  if ((f > 0 && f < 6) || (f > 10 && f < 23)) { flung(over, [h[0] - 12, h[1], 1], ((f * 2) % 5 + 1) / 30, 10, 90, 60, 110 + Math.floor(f / 3)); puff(under, [h[0] - 12, h[1], 1], f % 4, 5, 12, 24, 111 + Math.floor(f / 4)); }
  puff(under, [49, -31, 0.6], f - 26, 6, 22, 60, 140);
  return { under, over };
}

// =================================================================================================
// HIS BLOWS OUT OF THE DRAG, till they are the blow itself
export const JOIN: Readonly<Record<string, readonly [string, number]>> = { swingD: ['swing', 13], lockD: ['lockdown', 13], dieD: ['die', 9], dieR: ['die', 9], dieF: ['die', 9], dieL: ['die', 9] };
/** (the maul's wheel said the other way round: the same place, from his other side) */
const other = (q: Mv): Mv => ({ ...q, th: 540 - q.th, az: q.az - 180 });
const swingDRaw = keyed([
  [0, {}, 'lin'],
  // (he sinks and turns to it, his left hand coming over; it grinds a hand's width, and holds)
  [4, { hip: E(-3, -2, -14), lean: 24, hipLean: 9, twist: -30, hipTwist: -14, roll: -4, headUp: 0, handL: E(20, 14, 72), elbowL: E(-0.4, 1, 0), shR: E(-3, -1, -2), ...put(-70, -46, 202, 6), heat: 0.5 }, 'io'],
  // (torn off the floor behind him, his legs and his back first)
  [8, { hip: E(-3, -1, -7), lean: 9, hipLean: 3, twist: -28, hipTwist: -16, roll: 0, headUp: 0, headTurn: 3, grip: E(-14, -48, 72), th: 197, az: 4, handL: E(12, 32, 96), elbowR: E(-0.4, -1, 0.1), shR: E(-1, -1, 3), footR: E(-18, -18, 11), toeR: 8, outR: -36, heat: 0.65 }, 'io'],
  [11, { grip: E(-16, -44, 91), th: 198, az: 4, elbowR: E(-0.2, -1, -0.1) }, 'lin'],
  [13, swingRaw(13), 'lin'],
], DRAG);
const lockDRaw = keyed([
  [0, other(DRAG), 'lin'],
  [3, { hip: E(-2, 0, -13), lean: 25, hipLean: 9, twist: -26, hipTwist: -8, roll: -6, headUp: -4, handL: E(26, 18, 66), shR: E(-3, 0, -2), heat: 0.45, grip: E(-19, -43, 49), th: 338, az: -172 }, 'io'],
  // (swept out round his right side, low, the weight of it pulling him after)
  [8, { hip: E(-2, 3, -9), lean: 14, hipLean: 4, twist: -26, roll: 4, grip: E(-14, -50, 72), th: 332, az: -128, handL: E(18, 34, 82), elbowR: E(-0.3, -1, 0.1), shR: E(0, -2, 1), heat: 0.55 }, 'lin'],
  [13, lockRaw(13), 'lin'],
], other(DRAG));

/** A move made with his left hand, the maul lying behind him all through it: his right arm drawn out to it as far as it goes, the iron
 *  pulled along by what his arm has not. */
function behind(raw: (f: number) => Mv, from: number, last: number): (f: number) => Mv {
  return (f) => {
    const w = Math.min(smooth(clamp01(f / from)), 1 - smooth(clamp01((f - last + 7) / 7)));
    const b = mix(DRAG, raw(f), w);
    const q: Mv = { ...b, gripR: 5, az: 6, th: DRAG.th, shR: E(-4, 1, -2 + 2 * w), elbowR: E(-0.3, -1, 0.2), two: 0, grip: E(DRAG.grip[0] + b.hip[0] * 0.3, DRAG.grip[1], DRAG.grip[2]) };
    const top = wardenJoints(posed(q)).arm[-1].top;
    // (as near as his arm comes to it)
    const d: V3 = [q.grip[0] - top[0], q.grip[1] - top[1], q.grip[2] - top[2]];
    const l = Math.hypot(...d);
    const k = l > 52.5 ? 52.5 / l : 1;
    const g = E(top[0] + d[0] * k, top[1] + d[1] * k, Math.max(44, Math.min(66, top[2] + d[2] * k)));
    const o = { ...q, grip: g };
    return { ...o, th: lies(o) };
  };
}
export const BOLTD_N = 31;
const boltDIn = behind((f) => boltRaw(f), 5, BOLTD_N - 1);
export const CALLD_N = 58;
const callDIn = behind((f) => callRaw(f), 7, CALLD_N - 1);

// =================================================================================================
// HE FALLS, the maul where the blow found it: it comes down and he comes down onto it
const dying = (from: Mv, ways: Key[], wide = 23): ((f: number) => Mv) => {
  // (his body by his death's own pictures, out of the pose it found him in; the maul by its own way to where it stands under his fist)
  const maul = keyed([[0, from, 'lin'], ...ways, [9, { ...dieRaw(9) }, 'io']], from);
  return (f) => {
    const d = dieRaw(f);
    const b = mix(from, d, smooth(clamp01(f / 4)));
    const m = maul(f);
    // (his left hand, let go of the haft, goes out round his helm)
    const out = from.two > 0.5 ? Math.sin(Math.PI * clamp01(f / 4)) : 0;
    b.handL = [b.handL[0] + (from.grip[0] > 0 ? 8 : 10) * out, b.handL[1] + (from.grip[0] > 0 ? 8 : wide) * out, b.handL[2] - (from.grip[0] > 0 ? 8 : 0) * out];
    const o: Mv = { ...b, grip: m.grip, th: m.th, az: m.az, gripR: m.gripR, two: from.two * (from.grip[0] > 0 ? 1 - smooth(clamp01((f - 1) / 2.5)) : Math.max(0, 1 - f / 3)), great: d.great, greatWay: d.greatWay, keyAt: d.keyAt, greatY: d.greatY, greatHot: d.greatHot, cold: d.cold };
    return o;
  };
};
const END = dieRaw(9);
const dieDRaw = dying(DRAG, [
  [3, { ...put(-62, -46, 207, 5) }, 'in'],
  [6, { ...put(-20, -48, 232, 2) }, 'lin'],
]);
const RAISED = swingRaw(17);
// (from over him it goes back and round, out past his right side, and down)
const dieRRaw = dying(other(RAISED), [
  [2, { grip: E(-21, -24, 112), th: 336, az: -160 }, 'in'],
  [5, { grip: E(-6, -46, 92), th: 318, az: -120 }, 'lin'],
  [7, { grip: E(5, -50, 82), th: 294, az: -88 }, 'lin'],
  [9, { grip: END.grip, th: 270, az: 0 }, 'lin'],
]);
// (from up over his right side, where he holds it for the lockdown: straight down beside him)
const dieLRaw = dying(lockRaw(20), [
  [3, { grip: E(-10, -37, 106), th: 330, az: -106 }, 'io'],
  [6, { grip: E(4, -49, 88), th: 304, az: -92 }, 'lin'],
  [9, { grip: END.grip, th: 270, az: 0 }, 'lin'],
], 32);
const dieFRaw = dying({ ...swingRaw(24) }, [
  [4, { grip: E(40, -24, 60), th: -28, az: -4 }, 'io'],
  [7, { grip: E(23, -42, 74), th: -64, az: -2 }, 'io'],
  [9, { grip: END.grip, th: -90, az: 0 }, 'io'],
]);

/** (his cape kept back off his legs as he goes down) */
const calm = (m: WdMove): WdMove => ({ ...m, at: (f) => { const q = m.at(f); const less = (v: V3 = [0, 0, 0]): V3 => [Math.min(v[0], 0.25) * 0.6, v[1] * 0.6, v[2] * 0.6]; return { ...q, swing: less(q.swing), swingLow: less(q.swingLow) }; } });

export const HOLD_MOVES: readonly WdMove[] = [
  made('take', TAKE_N, 30, takeRaw, false, V, takeShow),
  made('set', SET_N, 30, setRaw, false, 0, setShow),
  made('hold', HOLD_N, 8, holdRaw, true, 0),
  made('swingD', 13, 30, swingDRaw, false, 0),
  made('lockD', 13, 30, lockDRaw, false, 0),
  made('attackD', BOLTD_N, 30, boltDIn, false, 0, (_q, f) => boltShow(f), 21),
  made('summonD', CALLD_N, 30, callDIn, false, 0, (_q, f) => callShow(f), 33),
  calm(made('dieD', 9, 20, dieDRaw, false, 0, (_q, f) => dieShow(f))),
  calm(made('dieR', 9, 20, dieRRaw, false, 0, (_q, f) => dieShow(f))),
  calm(made('dieF', 9, 20, dieFRaw, false, 0, (_q, f) => dieShow(f))),
  calm(made('dieL', 9, 20, dieLRaw, false, 0, (_q, f) => dieShow(f))),
];
/** All his lists, as they are baked: his moves, and what lies between them. */
export const ALL_MOVES: readonly WdMove[] = [...WD_MOVES, ...HOLD_MOVES];
