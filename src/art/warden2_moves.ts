// THE WARDEN DRAWN ANEW: HIS MOVES (art/warden2_sculpt.ts; 23 Dec 2026). The same list names, lengths and moments of the blow as the
// old Warden's (godot/assets/monsters/lists.json `warden`), so that his fight does not change: `idle` 1.5 s round, `walk` 0.8 s round
// at the game's 2.5 tiles a second, `swing` 43 frames at 30 a second, its blow on the 21st (monster_moves.gd: 0.7 s).
//
// The maul is said as a thing on a wheel: `th`, how far round it stands from his right fist (0 straight ahead, 90 up, 180 behind,
// 270 down), in a plane turned `az` to his left. So a blow is one number going round, and the block goes with its haft.

import { FLAME } from './mkit';
import { SHARD } from './warden2_sculpt';
import { WD_STAND, MAUL, MAUL_HEAD, wardenJoints } from './warden2_sculpt';
import type { WdPose } from './warden2_sculpt';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';

export const D = Math.PI / 180;
export const TAU = Math.PI * 2;
export const E = (f: number, l: number, u: number): V3 => [f, l, u];
export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export const smooth = (k: number): number => k * k * (3 - 2 * k);
export const hash = (a: number, b: number, s: number): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };

/** His own lengths to a tile of the floor (art/new_mobs3.ts TILE3). */
export const TILE = 39.191835884530846;
/** What the game walks him at: tiles a second (the export's own `speed`). */
export const WD_SPEED = 2.5;

/** A pose as a move says it: the maul by its wheel. */
export type Mv = Omit<WdPose, 'haft' | 'strike' | 'kneeL' | 'kneeR'> & { th: number; az: number };
export const STAND: Mv = (() => { const { haft: _h, strike: _s, ...q } = WD_STAND; return { ...q, elbowL: q.elbowL ?? E(-0.55, 0.75, -0.45), elbowR: q.elbowR ?? E(-0.55, -0.75, -0.45), swingLow: E(0, 0, 0), wave: 0, keysBig: 1, great: 0, greatWay: E(0, 0, -1), greatTurn: 0, greatHot: 0, irons: 0, ironsWay: E(-0.6, 0, 0.8), cold: 0, th: 270, az: 0 }; })();

export const ways = (q: Mv): { haft: V3; strike: V3 } => {
  const a = norm([Math.cos(q.az * D), Math.sin(q.az * D), 0]);
  const w = (g: number): V3 => add(mul(a, Math.cos(g * D)), [0, 0, Math.sin(g * D)]);
  return { haft: w(q.th), strike: w(q.th - 90) };
};
/** How low the maul's head reaches. */
export const lowOf = (q: Mv): number => {
  const { haft, strike } = ways(q);
  const across = Math.hypot(haft[0] * strike[1] - haft[1] * strike[0]) < 2 ? Math.abs(haft[0] * strike[1] - haft[1] * strike[0]) : 0;
  const c = q.grip[2] + haft[2] * (MAUL - q.gripR);
  return c - (MAUL_HEAD[0] - 1.2) * Math.abs(strike[2]) - (MAUL_HEAD[1] - 1.2) * across - (MAUL_HEAD[2] - 1.2) * Math.abs(haft[2]) - 1.2;
};
export function posed(q: Mv): WdPose {
  // (the head never goes into the floor: where it would, his fists are carried up by as much)
  const low = lowOf(q);
  const { th: _t, az: _a, ...rest } = q;
  return { ...rest, grip: low < 0 ? [q.grip[0], q.grip[1], q.grip[2] - low] : q.grip, ...ways(q) };
}

type Ease = 'lin' | 'in' | 'out' | 'io';
const eased = (e: Ease, k: number): number => (e === 'lin' ? k : e === 'in' ? k * k : e === 'out' ? 1 - (1 - k) * (1 - k) : smooth(k));
/** The pose between two, every number of it. */
export function mix(a: Mv, b: Mv, k: number): Mv {
  const o: Record<string, unknown> = { ...a };
  for (const [n, v] of Object.entries(b)) {
    const was = (a as unknown as Record<string, unknown>)[n];
    if (typeof v === 'number' && typeof was === 'number') o[n] = was + (v - was) * k;
    else if (Array.isArray(v) && Array.isArray(was) && typeof v[0] === 'number') o[n] = v.map((x: number, i) => (was as number[])[i] + (x - (was as number[])[i]) * k);
    else o[n] = k < 0.5 ? was : v;
  }
  return o as unknown as Mv;
}
export type Key = readonly [number, Partial<Mv>, Ease];
/** A move by its keys (frames), each whole: what one does not say is as the last had it. */
export function keyed(keys: readonly Key[], base: Mv): (f: number) => Mv {
  const whole: [number, Mv, Ease][] = [];
  let last = base;
  for (const [f, p, e] of keys) { last = { ...last, ...p }; whole.push([f, last, e]); }
  return (f) => {
    if (f <= whole[0][0]) return whole[0][1];
    for (let i = 1; i < whole.length; i++) if (f <= whole[i][0]) return mix(whole[i - 1][1], whole[i][1], eased(whole[i][2], (f - whole[i - 1][0]) / (whole[i][0] - whole[i - 1][0])));
    return whole[whole.length - 1][1];
  };
}
/** A foot by the ball of it on the floor: rocked `toe` degrees onto it, `up` off the floor, turned out `out`. */
function foot(ball: number, l: number, toe: number, up: number, out: number): V3 {
  const t = Math.max(0, toe) * D;
  const back = -7 * Math.cos(t) + 7 * Math.sin(t);
  return [ball + back * Math.cos(out * D), l + back * Math.sin(out * D), 7 * Math.sin(t) + 7 * Math.cos(t) + up];
}

/**
 * WHAT HANGS FROM HIM FOLLOWS LATE: his cape and his keys, worked out through a move from where his chest goes (a weight on a spring,
 * dragged and overshooting), not said by hand. `at(t)` gives his pose a moment into the move; `ground`, how fast the floor goes by.
 */
function trailing(at: (t: number) => Mv, long: number, loop: boolean, ground: number): (t: number) => Partial<Mv> {
  const DT = 1 / 120;
  const n = Math.round(long / DT);
  const chest = (t: number): V3 => { const j = wardenJoints(posed(at(loop ? ((t % long) + long) % long : clamp01(t / long) * long))); return j.chest.at([0, 0, 82]); };
  const pts: V3[] = [];
  for (let i = 0; i <= n; i++) pts.push(chest(i * DT));
  const vel = (i: number): V3 => {
    const a = loop ? pts[((i - 1) % n + n) % n] : pts[Math.max(0, i - 1)];
    const b = loop ? pts[((i + 1) % n + n) % n] : pts[Math.min(n, i + 1)];
    return [(b[0] - a[0]) / (2 * DT) + ground, (b[1] - a[1]) / (2 * DT), (b[2] - a[2]) / (2 * DT)];
  };
  // (three things on springs: the cape's top, its hem, the keys: how stiff, how soon it stops, how far a speed throws it)
  const K = [{ w: 13, z: 0.75, g: 0.0036 }, { w: 7.5, z: 0.5, g: 0.0052 }, { w: 15, z: 0.16, g: 0.0021 }];
  const x: V3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const v: V3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const out: V3[][] = [];
  const run = (keep: boolean): void => {
    for (let i = 0; i <= n; i++) {
      if (keep) out.push(x.map((q) => q));
      const c = vel(i);
      K.forEach((k, m) => {
        const want: V3 = [-c[0] * k.g, -c[1] * k.g, Math.max(-0.15, -c[2] * k.g * 0.6)];
        v[m] = [0, 1, 2].map((j) => v[m][j] + (k.w * k.w * (want[j] - x[m][j]) - 2 * k.z * k.w * v[m][j]) * DT) as unknown as V3;
        x[m] = [0, 1, 2].map((j) => x[m][j] + v[m][j] * DT) as unknown as V3;
      });
    }
  };
  if (loop) for (let i = 0; i < 6; i++) run(false);
  run(true);
  const cap = (q: V3, m: number): V3 => { const L = Math.hypot(...q); return L > m ? mul(q, m / L) : q; };
  return (t) => {
    const q = out[Math.max(0, Math.min(n, Math.round((loop ? ((t % long) + long) % long : t) / DT)))];
    // (the keys swing across him and out from him, never into his pauldron)
    const k = cap(q[2], 0.75);
    return { swing: cap(q[0], 0.9), swingLow: cap(q[1], 1.5), keySwing: [Math.max(-0.06, k[0] + 0.02), k[1], 0] };
  };
}

export interface WdMove { name: string; n: number; fps: number; hit?: number; at: (f: number) => WdPose; raw: (f: number) => Mv }

// =================================================================================================
// HE STANDS: his hips still, he breathes in his chest and his shoulders; the cape stirs; now and then nothing at all moves but his fire
const IDLE_N = 12;
const idleRaw = (f: number): Mv => {
  const k = f / IDLE_N;
  const b = 0.5 - 0.5 * Math.cos(TAU * k);
  const late = 0.5 - 0.5 * Math.cos(TAU * (k - 0.12));
  return { ...STAND, breath: 1.5 * b, lean: STAND.lean - 1.3 * b, hipLean: STAND.lean * 0.3, shL: E(0, 0.3 * late, 1.3 * late), shR: E(1, -0.3 * late, 3 + 1.1 * late), headUp: STAND.headUp + 1.2 * late, wave: k, heat: 0.24 + 0.12 * b, keySwing: E(0.09, 0.03 * Math.sin(TAU * k), 0) };
};

// =================================================================================================
// HE WALKS, AND DRAGS IT: his right arm straight out behind him, the maul's head grinding along the flags; each step a weight that lands
export const WALK_N = 12;
export const WALK_S = 0.8;
const STRIDE = WD_SPEED * TILE * WALK_S;
const DOWN = 0.62;
export const walkFoot = (k0: number, s: 1 | -1): { at: V3; toe: number; out: number } => {
  const k = ((k0 % 1) + 1) % 1;
  const out = s > 0 ? 16 : -16;
  const l = s * 15.5;
  const front = 33;
  const back = front - STRIDE * DOWN;
  if (k <= DOWN) {
    const u = k / DOWN;
    const toe = u > 0.62 ? 42 * smooth((u - 0.62) / 0.38) : 0;
    return { at: foot(front - STRIDE * k, l, toe, 0, out), toe, out };
  }
  const u = (k - DOWN) / (1 - DOWN);
  const toe = 42 * (1 - smooth(clamp01(u / 0.55)));
  const go = smooth(u);
  return { at: foot(back + (front - back) * go, l + s * 1.5 * Math.sin(Math.PI * u), toe, 11 * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 1.2, out), toe, out };
};
export const walkRaw = (f: number): Mv => {
  const k = f / WALK_N;
  // (the left foot lands at 0, the right at a half; he drops onto each just after, and heaves up over it)
  const land = -Math.sin(TAU * 2 * (k + 0.055));
  const over = Math.cos(TAU * (k - 0.3));
  const L = walkFoot(k, 1);
  const R = walkFoot(k + 0.5, -1);
  const pull = 0.5 + 0.5 * Math.cos(TAU * 2 * (k - 0.32));
  const q: Mv = {
    ...STAND,
    hip: E(2 + 1.6 * pull, 3.6 * over, -6.4 + 3.4 * -land), lean: 24 + 3.5 * pull, hipLean: 8, twist: -13 - 5 * Math.cos(TAU * k), hipTwist: 5 * Math.cos(TAU * k), roll: -3.5 * over + 3, hipRoll: -2.5 * over,
    headUp: -3 + 2 * land, headTurn: 0, headTilt: 1.5 * over,
    footL: L.at, footR: R.at, toeL: L.toe, toeR: R.toe, outL: L.out, outR: R.out,
    // the arm that drags: straight, its shoulder pulled back and down by the weight, the fist jerked on at each heave
    grip: E(-20 + 2.4 * pull, -39 + 1.2 * over, 47 + 1.2 * -land), gripR: 5, th: 200, az: 6, two: 0,
    shR: E(-4, 1, -2 + land), shL: E(3, 0, 1 - land), elbowR: E(-0.3, -1, 0.2),
    // the other swings with his stride, closed, its elbow out
    handL: E(17 + 9 * Math.cos(TAU * (k + 0.5)), 38, 55 + 4 * Math.cos(TAU * (k + 0.5))), elbowL: E(-0.8, 1, -0.1),
    heat: 0.35 + 0.15 * pull, wave: k,
  };
  // (the head of it on the floor, wherever his fist has gone: the wheel turned till it lies there; and it jumps on the flags' edges)
  const jump = [0, 0.6, 0.1, 0, 0.9, 0.2, 0, 0.5, 0, 0.1, 0.8, 0.2][Math.round(f) % 12] ?? 0;
  let best = q.th;
  for (let t = 184; t < 232; t += 0.5) if (Math.abs(lowOf({ ...q, th: t }) - jump) < Math.abs(lowOf({ ...q, th: best }) - jump)) best = t;
  return { ...q, th: best };
};
/** Where the maul's head grinds on the floor at a pose. */
export function grindAt(q: Mv): V3 {
  const { haft } = ways(q);
  const c = add(q.grip, mul(haft, MAUL - q.gripR + 9));
  return [c[0], c[1], 0.8];
}
/** SPARKS off the flags, struck from the iron and left behind as he goes; dust ground off the stone. */
export function grind(q: Mv, f: number): Partial<WdPose> {
  const at = grindAt(q);
  const over: [V3, string, number][] = [];
  for (let i = 0; i < 46; i++) {
    const life = (f / WALK_N * 3 + hash(i, 1, 5)) % 1;
    const age = life * 0.3;
    const born = Math.floor(f / WALK_N * 3 + hash(i, 1, 5)) % 3;
    const sp = 40 + 90 * hash(i, born, 6);
    const side = (hash(i, born, 7) - 0.5) * 70;
    const up = 30 + 70 * hash(i, born, 8);
    const z = up * age - 0.5 * 330 * age * age;
    if (z < 0 || hash(i, born, 9) < 0.15) continue;
    const y = (hash(i, born, 10) - 0.5) * 20;
    over.push([[at[0] - (WD_SPEED * TILE * 0.5 + sp) * age, at[1] + y + side * age, at[2] + z], life < 0.3 ? FLAME[4] : life < 0.6 ? FLAME[3] : FLAME[2], life < 0.35 ? 3 : 2]);
  }
  const under: [V3, string, number][] = [];
  for (let i = 0; i < 10; i++) {
    const life = (f / WALK_N * 2 + hash(i, 2, 5)) % 1;
    const w = (hash(i, 3, 5) - 0.5) * 24;
    under.push([[at[0] - 8 - 30 * life, at[1] + w, 1 + 9 * life * hash(i, 4, 5)], life < 0.5 ? '#5a5470' : '#3a3650', 2]);
  }
  return { over, under };
}

// =================================================================================================
// HIS SWING, the great overhead blow: 43 frames, the blow on the 21st. The left hand takes the haft; he tears the maul off the floor
// behind him, sinks onto his back foot with it hung down his back, bent like a bow; three frames over the top; buried; hauled out
export const SWING_N = 43;
export const SWING_HIT = 21;
export const SWING_TOP = 18;
const swingKeys: Key[] = [
  [0, {}, 'lin'],
  [4, { hip: E(1, -1, -6), lean: 22, hipLean: 8, twist: -8, hipTwist: -6, roll: -3, headUp: -2, headTurn: 0, grip: E(17, -50, 71), th: 264, handL: E(24, 20, 68), shR: E(3, -2, -1), footR: E(-9, -15, 8), heat: 0.45 }, 'io'],
  // (torn off the floor with the one arm, back and up round his right side; the right foot goes back under it, the left hand up to meet it)
  [9, { hip: E(-3, 0, -8), lean: 12, hipLean: 4, twist: -26, hipTwist: -16, roll: 0, grip: E(-4, -52, 74), th: 224, az: 10, elbowR: E(-0.5, -0.9, 0.2), handL: E(17, 36, 80), elbowL: E(-0.4, 1, 0), shR: E(0, -2, 1), footR: E(-15, -17, 12), toeR: 10, outR: -40, heat: 0.6 }, 'io'],
  [13, { hip: E(-6, -2, -5), lean: -6, hipLean: -4, twist: -20, hipTwist: -14, headUp: 0, headTurn: 6, grip: E(-14, -34, 107), th: 196, az: 9, gripL: 20, handL: E(-6, 42, 116), elbowL: E(0.1, 1, 0.3), elbowR: E(0, -1, 0.4), shL: E(-1, 0, 6), shR: E(0, 1, 6), footR: E(-26, -19, 7), toeR: 0, heat: 0.8 }, 'io'],
  // (and there he hangs, both hands on it, all his weight on the back foot, straining: the warning)
  // (never still: the maul drags him further over all the while, his chest fills, the keys swing out from him)
  [15, { hip: E(-9, -2, -7), lean: -20, hipLean: -11, twist: -13, hipTwist: -14, headUp: -7, headTurn: 4, grip: E(-20, -9, 121), th: 203, az: 6, two: 1, handL: E(-24, 8, 120), elbowL: E(0.1, 1, 0.5), elbowR: E(0.3, -1, 0.6), footL: E(9, 17, 8.2), toeL: 12, jaw: 0.4, heat: 0.92, breath: 0.4 }, 'out'],
  [18, { hip: E(-12.5, -2, -10), lean: -30, hipLean: -16, grip: E(-28, -6, 118.5), th: 213, jaw: 0.9, heat: 1, breath: 2.4, keySwing: E(0.3, 0.12, 0), footL: E(10, 17, 10), toeL: 22 }, 'lin'],
  [19, { breath: 0, keySwing: E(0.1, 0, 0), hip: E(-3, -1, -4), lean: -14, hipLean: 0, twist: -6, hipTwist: 0, headTurn: 0, grip: E(-8, -6, 127), th: 158, az: 4, footL: E(20, 15, 14), toeL: 0 }, 'lin'],
  [20, { hip: E(9, 0, -4), lean: 22, hipLean: 14, twist: 2, grip: E(27, -5, 112), th: 70, az: 3, shL: E(4, -3, 4), shR: E(4, 3, 4), elbowL: E(-0.2, 1, 0), elbowR: E(-0.2, -1, 0), footL: E(32, 15, 11), footR: E(-27, -17, 8), toeR: 14 }, 'lin'],
  [21, { hip: E(16, 0, -13), lean: 54, hipLean: 26, twist: 0, headUp: -10, grip: E(58, -5, 38), th: -13, az: 3, shL: E(4, -2, 1), shR: E(4, 2, 1), elbowL: E(-0.5, 0.35, -1), elbowR: E(-0.5, -0.6, -0.6), keySwing: E(0.1, 0.2, 0), footL: E(36, 15, 7), outL: 8, footR: foot(-20, -16, 40, 0, -20), toeR: 40, outR: -20, jaw: 1 }, 'lin'],
  // (buried: he sinks onto it)
  [23, { hip: E(18, 0, -17), lean: 57, hipLean: 29, grip: E(59, -5, 36.8) }, 'out'],
  [27, { hip: E(17.5, 0, -16), lean: 56, hipLean: 28, jaw: 0.5, heat: 0.7 }, 'io'],
  // (wrenched once; then hauled out, dragged home and stood on its head again)
  [29, { hip: E(9, -1, -12), lean: 44, hipLean: 20, twist: -8, grip: E(49, -12, 44), th: -16, headUp: -4, jaw: 0.2 }, 'io'],
  [33, { hip: E(4, -1, -8), lean: 26, hipLean: 10, twist: -10, roll: 0, grip: E(39, -32, 62), th: -46, az: -5, elbowL: E(-0.3, 0.8, -0.8), footR: E(-12, -16, 11), toeR: 18, footL: E(28, 16, 7.6), toeL: 6, heat: 0.45, jaw: 0, two: 0.8, handL: E(34, 0, 60), keySwing: E(0.02, 0.1, 0) }, 'io'],
  [36, { hip: E(0, 0, -4), lean: 18, hipLean: 6, twist: -2, roll: -3, grip: E(25, -50, 72), th: -78, az: -3, two: 0, handL: E(25, 13, 69), elbowL: E(-0.75, 1, -0.25), keySwing: E(0.2, 0.05, 0), footR: E(-7, -16, 7), toeR: 0, outR: -30, footL: E(14, 18, 12), toeL: 0, outL: 24, heat: 0.32 }, 'io'],
  [40, { ...STAND, th: -90, hipLean: STAND.lean * 0.3, hipTwist: STAND.twist * 0.35, hipRoll: STAND.roll * 0.3 }, 'io'],
];
export const SWING_BASE: Mv = { ...STAND, hipLean: STAND.lean * 0.3, hipTwist: STAND.twist * 0.35, hipRoll: STAND.roll * 0.3 };
const swingRaw0 = keyed(swingKeys, SWING_BASE);
export const swingRaw = (f: number): Mv => {
  const q = swingRaw0(f);
  // (his arms shake with the weight while he holds it over his back)
  if (f >= 15 && f <= 18) { const s = Math.round(f) % 2 ? 0.7 : -0.5; return { ...q, grip: [q.grip[0] + s, q.grip[1], q.grip[2] + s], th: q.th + s }; }
  return q;
};
export const maulAt = (q: Mv): V3 => { const p = posed(q); return add(p.grip, mul(p.haft, MAUL - p.gripR)); };

/** How much of the maul's light falls on him from over him: none till `from`, the most at `top`, none again at the hit. */
const held = (f: number, from: number, top: number, hit: number): number => (f <= from || f >= hit ? 0 : f <= top ? 0.3 + 0.7 * ((f - from) / (top - from)) : 1 - ((f - top) / (hit - top)) ** 2);

/** THE SHOW of the swing: the fire his rune leaves in the air as it comes over; and where it lands the flags broken, their cracks burning, stone and sparks thrown up. */
export function swingShow(f: number): Partial<WdPose> {
  const under: [V3, string, number][] = [];
  const over: [V3, string, number][] = [];
  if (f > SWING_TOP && f <= SWING_HIT + 2) {
    // (a band along the way the block's face came, hottest at its newest)
    const t1 = Math.min(f, SWING_HIT);
    const t0 = Math.max(SWING_TOP, f > SWING_HIT ? SWING_TOP + 0.9 * (f - SWING_HIT) + 0.8 : f - 1.9);
    const thin = f > SWING_HIT ? 0.5 : 1;
    const N = 130;
    for (let i = 0; i <= N; i++) {
      const k = i / N;
      const q = posed(swingRaw0(t0 + (t1 - t0) * k));
      const age = 1 - k;
      const hub = q.grip;
      for (let j = 0; j <= 15; j++) {
        const r = MAUL - q.gripR + 11 - j * 1.9 * (1 - 0.35 * age);
        if (hash(Math.floor(i / 2), Math.floor(j / 2), 3 + Math.round(f)) < Math.max(0, age - 0.45) * 1.5 + (1 - thin)) continue;
        under.push([add(hub, mul(q.haft, r)), j < 1 ? FLAME[4] : j < 4 ? (age < 0.5 ? FLAME[4] : FLAME[3]) : j < 9 ? (age < 0.45 ? FLAME[3] : FLAME[2]) : age < 0.4 ? FLAME[2] : FLAME[1], 2]);
      }
    }
  }
  const s = f - SWING_HIT;
  if (s >= 0 && s < 19) {
    const c = maulAt(swingRaw0(SWING_HIT));
    const at: V3 = [c[0], c[1], 0.3];
    const grow = 1 - (1 - clamp01((s + 1) / 3)) ** 2;
    const cool = s / 19;
    // the cracks: nine of them, forked, run out over the floor from under the block, burning, then dark
    for (let i = 0; i < 9; i++) {
      let a = (i / 9) * TAU + (hash(i, 1, 21) - 0.5) * 0.4;
      const long = (54 + 34 * hash(i, 2, 21)) * grow;
      let p: V3 = at;
      for (let d = 0; d < long; d += 1.1) {
        if (Math.floor(d) % 11 === 0) a += (hash(i, Math.floor(d / 11), 22) - 0.5) * 1.1;
        p = [p[0] + Math.cos(a) * 1.1, p[1] + Math.sin(a) * 1.1, 0.3];
        const heat = 1 - cool * 1.5 - (d / 90) * 0.7;
        under.push([p, heat > 0.62 ? FLAME[4] : heat > 0.4 ? FLAME[3] : heat > 0.15 ? FLAME[2] : heat > -0.1 ? FLAME[0] : '#0e0c18', d < long * 0.55 && s < 12 ? 3 : 2]);
      }
    }
    // a ring of broken light along the floor, one breath long
    if (s < 5) for (let i = 0; i < 260; i++) {
      const a = (i / 260) * TAU;
      const r = 24 + 21 * (s + 1) - 7 * hash(i, s, 23);
      if (r > 98 || hash(i, s, 24) < 0.16 * s) continue;
      under.push([[at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * r, 0.4], s < 1 ? FLAME[4] : s < 3 ? FLAME[3] : FLAME[2], s < 3 ? 3 : 2]);
    }
    // slabs and chips of the floor, thrown up and out, turning cold as they come down; the sparks go higher
    const t = (s + 0.6) / 30;
    for (let i = 0; i < 74; i++) {
      const a = hash(i, 1, 25) * TAU;
      const big = i < 16;
      const sp = big ? 45 + 90 * hash(i, 2, 25) : 60 + 190 * hash(i, 2, 25);
      const up = big ? 85 + 90 * hash(i, 3, 25) : 90 + 170 * hash(i, 3, 25);
      const z = 3 + up * t - 0.5 * 520 * t * t;
      if (z < 0) continue;
      const p: V3 = [at[0] + Math.cos(a) * (10 + sp * t), at[1] + Math.sin(a) * (10 + sp * t), z];
      if (big) { over.push([p, i % 2 ? '#6a6480' : '#4a4660', 5 - (i % 3)]); over.push([[p[0], p[1], p[2] + 1.6], '#9a94b0', 2]); }
      else over.push([p, i % 3 === 0 ? '#8a849e' : t < 0.12 ? FLAME[4] : t < 0.25 ? FLAME[3] : FLAME[2], i % 3 === 0 ? 3 : 2]);
    }
    // dust rolling out low over the flags
    if (s < 15) for (let i = 0; i < 70; i++) {
      const a = (i / 70) * TAU + hash(i, 4, 25);
      const r = 14 + (26 + 44 * hash(i, 5, 25)) * Math.sqrt((s + 1) / 15);
      if (hash(i, 6, 25) < s / 15) continue;
      under.push([[at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * r, 1 + (4 + 12 * hash(i, 7, 25)) * Math.sin(Math.PI * Math.min(1, (s + 2) / 14))], i % 3 ? '#565068' : '#78728c', i % 2 ? 4 : 3]);
    }
  }
  // (the runes over him light him from above, the more the longer he holds it; and go down with the blow)
  return { under, over, overLight: held(f, 7, SWING_TOP, SWING_HIT) };
}

// =================================================================================================
// WHAT HIS OTHER BLOWS THROW ABOUT HIM, made of a few things: a ring run out along the floor, chips and sparks flung up, cracks
export type Dot = [V3, string, number];
export function ringOut(to: Dot[], at: V3, r: number, cols: readonly string[], seed: number, gone: number, size = 2): void {
  const n = Math.round(r * 4.4);
  for (let i = 0; i < n; i++) {
    if (hash(i, seed, 51) < gone) continue;
    const a = (i / n) * TAU;
    const q = r - 5 * hash(i, seed, 52);
    to.push([[at[0] + Math.cos(a) * q, at[1] + Math.sin(a) * q, at[2]], cols[Math.floor(hash(i, seed, 53) * cols.length)], size]);
  }
}
export function flung(to: Dot[], at: V3, t: number, n: number, speed: number, up: number, seed: number, cold = false): void {
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, seed) * TAU;
    const sp = speed * (0.3 + 0.7 * hash(i, 2, seed));
    const z = at[2] + up * (0.35 + 0.65 * hash(i, 3, seed)) * t - 260 * t * t;
    if (z < 0.5) continue;
    to.push([[at[0] + Math.cos(a) * sp * t, at[1] + Math.sin(a) * sp * t, z], cold || i % 3 === 0 ? (i % 2 ? '#8a849e' : '#5a5470') : t < 0.1 ? FLAME[4] : t < 0.24 ? FLAME[3] : FLAME[2], i % 4 === 0 ? 3 : 2]);
  }
}
function cracked(to: Dot[], at: V3, long: number, arms: number, heat: number, seed: number): void {
  for (let i = 0; i < arms; i++) {
    let a = (i / arms) * TAU + (hash(i, 1, seed) - 0.5) * 0.4;
    let p: V3 = at;
    const L = long * (0.65 + 0.35 * hash(i, 2, seed));
    for (let d = 0; d < L; d += 1.1) {
      if (Math.floor(d) % 11 === 0) a += (hash(i, Math.floor(d / 11), seed + 1) - 0.5) * 1.0;
      p = [p[0] + Math.cos(a) * 1.1, p[1] + Math.sin(a) * 1.1, 0.3];
      const h = heat - (d / long) * 0.6;
      to.push([p, h > 0.62 ? FLAME[4] : h > 0.4 ? FLAME[3] : h > 0.15 ? FLAME[2] : h > -0.1 ? FLAME[0] : '#0e0c18', d < L * 0.5 ? 3 : 2]);
    }
  }
}

// =================================================================================================
// THE LOCKDOWN: 66 frames, the bars down on the 36th. He takes the maul in both hands, heaves it up upright before him, dips, LEAPS with it,
// and drives it into the floor on its head with all of him behind it; the iron rings, and he hangs on it while it shakes
export const LOCK_N = 66;
export const LOCK_HIT = 36;
const lockKeys: Key[] = [
  [0, {}, 'lin'],
  [7, { hip: E(0, 1, -7), lean: 20, hipLean: 7, twist: -8, roll: -4, headUp: -4, headTurn: 0, grip: E(16, -50, 78), th: 284, az: -40, handL: E(28, 20, 74), elbowL: E(-0.5, 1, 0), elbowR: E(-0.3, -1, -0.1), shR: E(3, 0, 2), heat: 0.4 }, 'io'],
  // (heaved out sideways with the one arm; the left comes up to it over his horns)
  [13, { hip: E(-3, 3, -5), lean: 2, hipLean: 0, twist: -4, roll: 4, grip: E(2, -40, 106), th: 318, az: -80, gripR: 5, gripL: 17, handL: E(0, 46, 108), elbowL: E(-0.2, 1, 0.3), elbowR: E(-0.2, -1, 0.2), footL: E(8, 21, 7), footR: E(-8, -20, 7), shL: E(0, 0, 6), shR: E(0, 1, 6), heat: 0.6 }, 'io'],
  // (held over him, out past his right shoulder, all the weight of it hanging off him; he stands tall under it)
  [17, { grip: E(-10, -24, 121), th: 332, az: -98, handL: E(-16, 22, 124), two: 0, elbowR: E(0.35, -1, 0.1) }, 'io'],
  [20, { hip: E(-3, 2, 1), lean: -14, hipLean: -6, twist: 0, hipTwist: 0, roll: 3, headUp: -5, jaw: 0.6, grip: E(-16, -9, 127), th: 342, az: -104, two: 1, handL: E(-14, 4, 125), elbowL: E(-0.4, 1, 0.6), elbowR: E(0.4, -1, 0.05), heat: 0.85, breath: 1 }, 'io'],
  [27, { lean: -19, hipLean: -8, headUp: -3, jaw: 0.9, th: 350, grip: E(-21, -8, 127.5), breath: 2.4, heat: 1 }, 'io'],
  // (the dip, and off the floor)
  [30, { hip: E(-4, 0, -13), lean: -8, hipLean: -2, roll: 0, grip: E(-16, -8, 113.5), th: 344 }, 'io'],
  [33, { hip: E(5, 0, 27), lean: -14, hipLean: -8, headUp: -4, jaw: 1, th: 350, grip: E(-8, -7, 155.5), footL: foot(6, 20, 34, 27, 20), footR: foot(-12, -19, 44, 31, -20), toeL: 34, toeR: 44 }, 'out'],
  // (round over his front and down: these two found by measure, tools/warden2_clear.ts, so that no arm goes through his head)
  [34, { hip: E(8, 0, 24), lean: 20.4, hipLean: 0, twist: -8, headTurn: -16.7, headUp: 22.6, th: 360, az: -6, gripL: 20, grip: E(17.5, 5.3, 150), elbowL: E(-0.9, 1.18, 0.53), elbowR: E(-0.12, -1, -0.52), footL: foot(10, 21, 26, 22, 20), footR: foot(-14, -20, 40, 22, -20), toeL: 26, toeR: 40 }, 'lin'],
  [35, { hip: E(9, 0, 4), lean: 8.1, hipLean: 4, twist: -22.6, headTurn: 8.8, headUp: 8.2, th: 290, az: -67, gripL: 24, grip: E(49.8, -9.2, 108), elbowL: E(-0.11, 2.4, -1.2), elbowR: E(-1.14, -1.33, -0.65), footL: foot(16, 23, 12, 8, 24), footR: foot(-20, -22, 40, 6, -26), toeL: 12, toeR: 40 }, 'lin'],
  [LOCK_HIT, { hip: E(10, 0, -22), lean: 20, hipLean: 9, twist: -18, hipTwist: -4, headUp: 5, headTurn: -9, roll: 0, th: 270, az: -90, gripL: 27, grip: E(50, -26, 74.4), shL: E(9, 0, -3), shR: E(7, -2, 0), elbowL: E(-0.4, 1, -0.1), elbowR: E(-0.4, -1, 0.1), footL: E(14, 24, 7), toeL: 0, outL: 26, footR: foot(-16, -21, 30, 0, -26), toeR: 30, outR: -26, breath: 0 }, 'lin'],
  [39, { hip: E(11, 0, -26), lean: 22, hipLean: 11, headUp: 9 }, 'out'],
  [50, { hip: E(10, 0, -23), lean: 20, hipLean: 10, headUp: 6, jaw: 0.4, heat: 0.6 }, 'io'],
  [51, { two: 0, handL: E(53, -18, 50) }, 'lin'],
  // (he lets the left hand go and draws the maul home beside him, round outside his foot)
  [55, { hip: E(5, 0, -13), lean: 20, hipLean: 8, twist: -8, headUp: -4, jaw: 0.1, grip: E(45, -48, 75), headTurn: -8, two: 0, handL: E(50, 14, 54), elbowL: E(-0.4, 1, -0.4), elbowR: E(-0.5, -0.8, -0.3), shL: E(2, 0, 0) }, 'io'],
  [60, { hip: E(1, -1, -6), lean: 16, hipLean: 5, twist: 0, headTurn: 0, az: -20, grip: E(28, -57, 75), handL: E(28, 13, 68), elbowL: E(-0.75, 1, -0.25), shL: E(0, 0, 0), footR: E(-8, -17, 9), toeR: 0, outR: -30, jaw: 0, heat: 0.35 }, 'io'],
  [65, { ...STAND, hipLean: STAND.lean * 0.3, hipTwist: STAND.twist * 0.35, hipRoll: STAND.roll * 0.3 }, 'io'],
];
const lockRaw0 = keyed(lockKeys, SWING_BASE);
export const lockRaw = (f: number): Mv => {
  const q = lockRaw0(f);
  const s = f - LOCK_HIT;
  if (f >= 23 && f <= 27) { const j = Math.round(f) % 2 ? 0.6 : -0.5; return { ...q, grip: [q.grip[0] + j, q.grip[1], q.grip[2] + j] }; }
  // (THE IRON RINGS: the haft and his arms shake with it, less and less)
  if (s >= 0 && s < 15) { const j = 1.9 * Math.exp(-s / 5) * (Math.round(s) % 2 ? 1 : -1); return { ...q, grip: [q.grip[0], q.grip[1] + j, q.grip[2]], shL: [q.shL[0], q.shL[1] + j * 0.5, q.shL[2]], shR: [q.shR[0], q.shR[1] + j * 0.5, q.shR[2]] }; }
  return q;
};
export function lockShow(f: number): Partial<WdPose> {
  const under: Dot[] = [];
  const over: Dot[] = [];
  const s = f - LOCK_HIT;
  // (the way the block came down, left in the air behind it: cold iron, not fire)
  if (f > 33 && f <= LOCK_HIT + 1) {
    const t1 = Math.min(f, LOCK_HIT);
    const t0 = Math.max(33, f - 1.9);
    for (let i = 0; i <= 130; i++) {
      const age = 1 - i / 130;
      const q = posed(lockRaw0(t0 + (t1 - t0) * (1 - age)));
      for (let j = 0; j <= 12; j++) {
        if (hash(Math.floor(i / 2), Math.floor(j / 2), 64 + Math.round(f)) < Math.max(0, age - 0.4) * 1.5 + (s > 0 ? 0.5 : 0)) continue;
        under.push([add(q.grip, mul(q.haft, MAUL - q.gripR + 11 - j * 2)), j < 2 ? '#fffaff' : j < 6 ? (age < 0.5 ? '#cdc8f6' : '#8f89cc') : age < 0.4 ? '#8f89cc' : '#5a5492', 2]);
      }
    }
  }
  if (s < 0) return { under, over, overLight: held(f, 12, 28, LOCK_HIT) };
  if (s >= 22) return {};
  const at: V3 = [50, -26, 0.4];
  cracked(under, at, 62 * (1 - (1 - clamp01((s + 1) / 3)) ** 2), 8, 1 - s / 12, 61);
  // three rings, one after another, as a bell is heard: iron first, then the fire in it
  for (const [k, from] of [[0, 0], [1, 4], [2, 8]] as const) {
    const u = s - from;
    if (u < 0 || u > 8) continue;
    ringOut(under, at, 26 + 15.5 * u, u < 3 ? ['#fffaff', '#cdc8f6', FLAME[4]] : [FLAME[3], FLAME[2]], 70 + k, u * 0.07, u < 4 ? 3 : 2);
  }
  // (and the ringing itself, standing off the haft: short bows of light, up its length)
  if (s < 12) for (let k = 0; k < 4; k++) for (const side of [1, -1]) {
    const r = 9 + ((s * 3.4 + k * 6) % 22);
    for (let j = -5; j <= 5; j++) over.push([[at[0], at[1] + side * (r - 0.12 * j * j), 34 + k * 14 + j * 1.6], r < 18 ? '#fffaff' : '#8f89cc', 2]);
  }
  flung(over, [at[0], at[1], 2], (s + 0.6) / 30, 60, 210, 230, 62);
  return { under, over };
}

// =================================================================================================
// THE BOLTS (his list `attack`): 39 frames, loosed on the 21st. He tears a fistful of iron out from under his cape, winds all of him back
// on his planted maul, and hurls it from the shoulder, his whole left side coming through after it
export const BOLT_N = 39;
export const BOLT_HIT = 21;
const boltKeys: Key[] = [
  [0, {}, 'lin'],
  [5, { hip: E(-1, -2, -4), lean: 16, hipLean: 5, twist: 14, roll: -3, headUp: -3, handL: E(-2, 46, 98), elbowL: E(0.1, 1, 0.5), shL: E(-2, 0, 4), heat: 0.5 }, 'io'],
  [8, { hip: E(-3, -3, -6), lean: 20, hipLean: 6, twist: 24, hipTwist: 8, handL: E(-20, 36, 99), elbowL: E(0, 0.6, 1), irons: 0, ironsWay: E(-0.2, 0.3, -0.9), heat: 0.65 }, 'io'],
  [9, { irons: 1 }, 'lin'],
  // (torn free)
  [12, { hip: E(-7, -5, -6), lean: -2, hipLean: -2, twist: 40, hipTwist: 18, roll: -6, headUp: 0, headTurn: 0, handL: E(-26, 58, 104), elbowL: E(-0.3, 0.9, 0.3), ironsWay: E(-0.65, 0.5, 0.55), jaw: 0.5, heat: 0.85, footL: E(2, 21, 12), toeL: 12 }, 'out'],
  // (wound back over his right leg, the left foot off the floor)
  [18, { hip: E(-12, -7, -9), lean: -20, hipLean: -10, twist: 52, hipTwist: 26, roll: -10, handL: E(-40, 44, 110), ironsWay: E(-0.7, 0.2, 0.7), footL: E(14, 24, 24), toeL: 20, outL: 30, jaw: 0.9, heat: 1, shR: E(4, 0, 2), breath: 2 }, 'io'],
  // (and from there in two pictures: over his shoulder, and gone)
  [19, { lean: -21, twist: 53, breath: 2.2 }, 'lin'],
  [20, { hip: E(3, -2, -7), lean: 6, hipLean: 5, twist: 8, hipTwist: 2, roll: -2, handL: E(16, 38, 124), ironsWay: E(0.3, 0, 0.95), footL: E(33, 19, 11), toeL: 0, breath: 0 }, 'lin'],
  [BOLT_HIT, { hip: E(17, 2, -15), lean: 42, hipLean: 22, twist: -36, hipTwist: -22, headUp: -8, headTurn: 0, handL: E(74, 20, 68), ironsWay: E(1, -0.1, -0.05), irons: 0, footL: E(40, 17, 7), footR: foot(-12, -18, 34, 0, -24), toeR: 34, elbowL: E(-0.2, 1, 0.1), shL: E(6, 0, 0), shR: E(5, 0, 6) }, 'lin'],
  [24, { hip: E(19, 2, -17), lean: 48, hipLean: 25, twist: -44, handL: E(72, -8, 36), elbowL: E(0, 1, -0.2), jaw: 0.5 }, 'out'],
  [31, { hip: E(8, 0, -8), lean: 26, hipLean: 10, twist: -14, hipTwist: -6, headUp: -4, handL: E(44, 14, 52), elbowL: E(-0.5, 1, 0), jaw: 0, heat: 0.45, shL: E(1, 0, 0), footL: E(20, 18, 11), footR: E(-8, -17, 7), toeR: 0 }, 'io'],
  [38, { ...STAND, hipLean: STAND.lean * 0.3, hipTwist: STAND.twist * 0.35, hipRoll: STAND.roll * 0.3 }, 'io'],
];
const boltRaw0 = keyed(boltKeys, SWING_BASE);
// (the iron seen from the picture his hand is out from behind his pauldron)
export const boltRaw = (f: number): Mv => { const q = boltRaw0(f); return f < 11 ? { ...q, irons: 0 } : q; };
export function boltShow(f: number): Partial<WdPose> {
  const under: Dot[] = [];
  const over: Dot[] = [];
  if (f >= 9 && f < 13) flung(over, [-14, 34, 92], (f - 8) / 30, 30, 120, 120, 71);
  if (f > 19 && f <= BOLT_HIT + 1) {
    // (seven streaks, one behind each point)
    const t1 = Math.min(f, BOLT_HIT);
    for (let j = -3; j <= 3; j++) for (let i = 0; i <= 60; i++) {
      const k = i / 60;
      const q = boltRaw(Math.max(19, f - 1.8) + (t1 - Math.max(19, f - 1.8)) * k);
      const w = norm(q.ironsWay as V3);
      if (hash(i, j + 5, 72) < (1 - k) * 0.6) continue;
      under.push([add(q.handL, add(mul(w, 24 - Math.abs(j)), [0, j * 4.2 * w[0], j * 4.2 * (1 - Math.abs(w[2])) * 0.5])), k > 0.8 ? FLAME[3] : k > 0.5 ? SHARD[4] : k > 0.25 ? '#8a62e0' : SHARD[2], 2]);
    }
  }
  const s = f - BOLT_HIT;
  if (s >= 0 && s < 5) for (let j = -3; j <= 3; j++) for (let i = 0; i < 26; i++) {
    const d = 18 + s * 22 + i * 1.7;
    if (hash(i, j + 5, 73 + s) < s * 0.2) continue;
    over.push([[74 + d * Math.cos(j * 0.14), 16 + d * Math.sin(j * 0.14), 68 - d * 0.15], i > 20 ? SHARD[4] : i > 8 ? SHARD[1] : '#8a62e0', i > 14 ? 3 : 2]);
  }
  if (s >= 0 && s < 9) flung(under, [40, 17, 1], (s + 1) / 30, 26, 110, 90, 74, true);
  return { under, over };
}

// =================================================================================================
// CALLING THE DEAD (his list `summon`): 60 frames, the dead rise on the 33rd. He takes the great key from his ring, holds it up, then
// lunges and drives it into the empty air as into a lock, and TURNS it: a keyhole of light, and every cell in the hall gives
export const CALL_N = 60;
export const CALL_HIT = 33;
const callKeys: Key[] = [
  [0, {}, 'lin'],
  [7, { hip: E(0, -1, -4), lean: 18, hipLean: 6, twist: -6, headUp: -8, headTurn: 14, handL: E(40, 29, 60), elbowL: E(-0.8, 1, 0), heat: 0.35 }, 'io'],
  [8, { great: 0, greatWay: E(0.2, 0.1, -1) }, 'lin'],
  [9, { great: 1, greatHot: 0.05 }, 'lin'],
  [14, { hip: E(-1, -2, -2), lean: 4, hipLean: 0, twist: 4, roll: -6, headUp: 2, handL: E(38, 50, 98), elbowL: E(-0.4, 1, -0.2), greatWay: E(1, 0.3, 0.1), greatHot: 0.35 }, 'in'],
  // (up, over his horns, the bit catching fire)
  [20, { hip: E(-3, -3, 1), lean: -12, hipLean: -5, twist: 12, roll: -10, headUp: 14, headTurn: 8, handL: E(14, 45, 136), elbowL: E(-0.3, 1, -0.2), greatWay: E(0.12, 0.1, 1), greatHot: 0.7, shL: E(3, -2, 8), jaw: 0.6, heat: 0.8 }, 'io'],
  [25, { lean: -15, handL: E(11, 45, 138), greatHot: 0.9, jaw: 0.9, breath: 2 }, 'io'],
  // (drawn back, its bit toward you)
  [28, { hip: E(-8, -4, -5), lean: -8, hipLean: -5, twist: 34, hipTwist: 12, roll: -4, headUp: -2, headTurn: 0, handL: E(-14, 48, 106), elbowL: E(-0.7, 0.7, 0.3), greatWay: E(1, -0.05, 0.12), shL: E(0, 0, 3), footL: E(12, 22, 16), toeL: 10, breath: 0 }, 'io'],
  // (into the lock)
  [30, { hip: E(12, 0, -10), lean: 24, hipLean: 14, twist: -22, hipTwist: -14, headUp: -2, headTurn: 14, handL: E(62, 44, 80), elbowL: E(-0.3, 1, -0.1), greatWay: E(1, -0.12, 0.08), greatTurn: 0, greatHot: 1, shL: E(6, -3, 2), footL: E(34, 18, 7), toeL: 0, outL: 12, footR: foot(-12, -18, 30, 0, -24), toeR: 30, heat: 1 }, 'in'],
  // (and turned, his shoulder and his back in it)
  [CALL_HIT, { greatTurn: 104, elbowL: E(-0.2, 1, 0.35), twist: -30, roll: 8, shL: E(7, 0, 3), hip: E(14, 1, -13), lean: 28, jaw: 1 }, 'in'],
  [35, { greatTurn: 116 }, 'out'],
  [42, { greatTurn: 112, hip: E(13, 1, -12), jaw: 0.5, greatHot: 0.8 }, 'io'],
  [49, { hip: E(4, -1, -6), lean: 18, hipLean: 7, twist: -4, hipTwist: -2, roll: -2, headTurn: 10, headUp: -6, handL: E(48, 41, 58), elbowL: E(-0.8, 1, 0), greatWay: E(0.55, 0.1, -1), greatTurn: 20, greatHot: 0.2, shL: E(0, 0, 0), footL: E(20, 18, 11), footR: E(-7, -17, 7), toeR: 0, jaw: 0, heat: 0.45 }, 'io'],
  [50, { great: 0 }, 'lin'],
  [59, { ...STAND, hipLean: STAND.lean * 0.3, hipTwist: STAND.twist * 0.35, hipRoll: STAND.roll * 0.3 }, 'io'],
];
export const callRaw = keyed(callKeys, SWING_BASE);
export function callShow(f: number): Partial<WdPose> {
  const under: Dot[] = [];
  const over: Dot[] = [];
  const s = f - CALL_HIT;
  const lock: V3 = [94, 40, 83];
  // (the keyhole: a ring in the air square to the key, a slot under it)
  if (f >= 30 && f < 44) {
    const k = clamp01((f - 29) / 2) * (f > 38 ? 1 - (f - 38) / 6 : 1);
    const R = (s >= 0 ? 17 + 2 * Math.sin(s * 2) : 11) * k;
    for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU; over.push([[lock[0], lock[1] + Math.cos(a) * R, lock[2] + Math.sin(a) * R], s >= 0 && s < 4 ? FLAME[4] : i % 5 ? FLAME[3] : FLAME[4], 3]); }
    for (let u = 0; u < 26 * k; u += 1.2) for (const w of [-1, 0, 1]) over.push([[lock[0], lock[1] + w * (2 + u * 0.22), lock[2] - R - u], FLAME[u < 12 ? 3 : 2], 2]);
  }
  if (s >= 0 && s < 14) {
    // rays out of it, and the call run out along the floor to the cells
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.2; const r0 = 22 + s * 7; const long = 26 * (1 - s / 14); for (let d = 0; d < long; d += 1.6) over.push([[lock[0], lock[1] + Math.cos(a) * (r0 + d), lock[2] + Math.sin(a) * (r0 + d)], d < 8 ? FLAME[4] : FLAME[3], s < 5 ? 3 : 2]); }
    for (const [k, from] of [[0, 0], [1, 5]] as const) { const u = s - from; if (u >= 0 && u < 9) ringOut(under, [40, 4, 0.4], 30 + 14 * u, u < 3 ? [FLAME[4], FLAME[3]] : [FLAME[2], FLAME[1]], 80 + k, u * 0.09, 3); }
  }
  if (f >= 12 && f < 30) { const q = posed(callRaw(f)); const tip = add(q.handL, mul(norm(q.greatWay as V3), 30)); for (let i = 0; i < 9; i++) { const l = (f / 9 + hash(i, 1, 82)) % 1; over.push([[tip[0] + (hash(i, 2, 82) - 0.5) * 12, tip[1] + (hash(i, 3, 82) - 0.5) * 12, tip[2] + 18 * l], l < 0.4 ? FLAME[4] : FLAME[3], 2]); } }
  return { under, over };
}

// =================================================================================================
// STRUCK: a grunt of the shoulders, no more: he is a wall. STAGGERED: rocked onto his heels, he hangs on his maul, his head down
export const HURT_N = 10;
const hurtRaw = keyed([[0, {}, 'lin'], [2, { shL: E(5, -4, 5), shR: E(5, 2, 6), headUp: -16, lean: 20, hipLean: STAND.lean * 0.3, twist: 10, heat: 0.5, keySwing: E(0.24, 0.1, 0) }, 'out'], [9, { ...SWING_BASE }, 'io']], SWING_BASE);
export const STAG_N = 24;
/** Where its round begins, gone round for as long as he is staggered. */
export const STAG_LOOP = 12;
const stagRaw = (f: number): Mv => {
  const down = keyed([
    [0, {}, 'lin'],
    [3, { hip: E(-9, -4, -5), lean: -14, hipLean: -8, twist: 22, roll: -8, headUp: 18, headTilt: -8, jaw: 0.8, handL: E(-4, 60, 92), elbowL: E(-0.4, 1, 0.3), shR: E(4, 0, 6), footL: E(-6, 22, 12), heat: 0.7 }, 'out'],
    [7, { hip: E(-6, 1, -12), lean: 20, hipLean: 6, twist: -4, roll: -3, shR: E(4, -3, 8), headUp: -26, headTilt: 6, jaw: 0.4, handL: E(20, 28, 46), elbowL: E(-0.5, 1, 0.4), footL: E(2, 21, 7), heat: 0.35 }, 'io'],
    [STAG_LOOP, { hip: E(-6, 1, -14), lean: 24, hipLean: 8, headUp: -30, handL: E(19, 25, 43), heat: 0.25 }, 'io'],
    [STAG_N, {}, 'lin'],
  ], SWING_BASE)(f);
  if (f < STAG_LOOP) return down;
  const b = 0.5 - 0.5 * Math.cos(TAU * (f - STAG_LOOP) / (STAG_N - STAG_LOOP));
  return { ...down, breath: 2.2 * b, lean: down.lean - 3 * b, headUp: down.headUp + 4 * b };
};

// =================================================================================================
// HIS DEATH: 45 frames at 20 a second. Down on one knee, on his maul and on the great key driven into the floor; he tries to rise; the
// light goes out of him from his feet up; and there is nobody in the armour: it comes down round the key, which stands, and topples last
export const DIE_N = 45;
const OPENS = 19;
const KEY_FOOT: V3 = [51, 14, 0];
const dieKeys: Key[] = [
  [0, { heat: 1, great: 0 }, 'lin'],
  [3, { hip: E(-7, -2, -4), lean: -14, hipLean: -8, twist: 14, headUp: 18, jaw: 1, handL: E(26, 34, 76), elbowL: E(-0.4, 1, 0), shR: E(4, 0, 4), heat: 1, footR: E(-16, -14, 9), toeR: 10, outR: -8 }, 'out'],
  [4, { great: 1, greatWay: E(0.3, 0, -1), greatHot: 0.4 }, 'lin'],
  [7, { hip: E(4, 4, -20), lean: 22, hipLean: 6, twist: -4, headUp: -8, jaw: 0.6, handL: E(KEY_FOOT[0], KEY_FOOT[1], 33.5), greatWay: E(0, 0, -1), elbowL: E(-0.4, 1, 0.2), footL: E(20, 25, 7), outL: 22, footR: foot(-15, -10, 58, 0, 6), toeR: 58, outR: 6, shR: E(5, 0, 8), elbowR: E(-0.6, -1, 0), heat: 0.9 }, 'in'],
  [9, { hip: E(4, 4, -25), lean: 32, hipLean: 10, headUp: -18 }, 'out'],
  // (he tries)
  [13, { hip: E(7, 3, -15), lean: 24, hipLean: 7, headUp: 4, jaw: 0.9, heat: 0.7 }, 'io'],
  [15, { hip: E(7, 3, -16), headUp: 6 }, 'lin'],
  [OPENS, { hip: E(4, 4, -26), lean: 34, hipLean: 11, headUp: -34, jaw: 1, heat: 0, greatHot: 0.15 }, 'io'],
  [DIE_N - 1, { greatHot: 0 }, 'lin'],
];
const dieRaw0 = keyed(dieKeys, SWING_BASE);
export const dieRaw = (f: number): Mv => {
  const q = dieRaw0(f);
  const cold = 6 + 112 * smooth(clamp01((f - 7) / (OPENS - 8)));
  const shake = f > 9 && f < OPENS ? (Math.round(f) % 2 ? 0.7 : -0.7) : 0;
  const o: Mv = { ...q, cold: f < 6 ? 0 : cold, hip: [q.hip[0], q.hip[1], q.hip[2] + shake] };
  if (f >= 7) {
    // (the key where he drove it, from then on; the last thing standing; it leans, and goes over toward you)
    const t = clamp01((f - 36) / 6);
    const g = 90 * t * t * t + (f > 42 ? 0 : 0) + (f > 32 && f <= 36 ? 2.2 * Math.sin((f - 32) * 1.6) : 0);
    const up: V3 = [Math.sin(g * D), 0.12 * Math.sin(g * D), Math.cos(g * D)];
    const foot0: V3 = [KEY_FOOT[0], KEY_FOOT[1], 0.4 + 2.4 * Math.sin(g * D)];
    o.greatWay = mul(up, -1);
    o.keyAt = add(foot0, mul(up, 46));
    o.greatY = E(0, 1, 0);
  }
  if (f >= OPENS) o.apart = (f - OPENS) / 20 + 0.001;
  return o;
};
export function dieShow(f: number): Partial<WdPose> {
  const under: Dot[] = [];
  const over: Dot[] = [];
  const t = (f - OPENS) / 20;
  if (f >= 7 && f < 12) cracked(under, [KEY_FOOT[0], KEY_FOOT[1], 0.3], 26, 6, 1 - (f - 7) / 5, 91);
  // (what burned in him goes up out of the open helm, and is gone)
  if (t >= 0 && t < 1.1) for (let i = 0; i < 40; i++) {
    const born = 0.45 * hash(i, 1, 92);
    const l = t - born;
    if (l < 0 || l > 0.6) continue;
    const a = hash(i, 2, 92) * TAU;
    over.push([[14 + Math.cos(a + l * 5) * (5 + 14 * l), Math.sin(a + l * 5) * (5 + 14 * l), 66 + 120 * l * (0.6 + 0.4 * hash(i, 3, 92))], l < 0.2 ? FLAME[4] : l < 0.4 ? FLAME[2] : FLAME[1], l < 0.3 ? 3 : 2]);
  }
  // (dust, as the big pieces strike)
  for (const [at, when] of [[E(6, -60, 1), 0.45], [E(-14, 0, 1), 0.85], [E(46, -20, 1), 1.0], [E(80, 16, 1), 1.12]] as const) { const l = t - when; if (l >= 0 && l < 0.3) ringOut(under, at, 12 + 80 * l, ['#565068', '#78728c'], 93 + Math.round(when * 100), l * 2.6, 3); }
  return { under, over };
}

/** The body alone, every effect off (the attack standard's bare film). */
export const WD_BARE = { on: false };

export function made(name: string, n: number, fps: number, raw: (f: number) => Mv, loop: boolean, ground: number, show?: (q: Mv, f: number) => Partial<WdPose>, hit?: number): WdMove {
  let hang: ((t: number) => Partial<Mv>) | null = null;
  const long = (loop ? n : n - 1) / fps;
  return {
    name, n, fps, hit, raw,
    at: (f) => {
      hang ??= trailing((t) => raw(t * fps), long, loop, ground);
      const q = raw(f);
      const h = hang(f / fps);
      return { ...posed({ ...q, ...h, keySwing: add(q.keySwing, h.keySwing ?? [0, 0, 0]) }), ...(show && !WD_BARE.on ? show(q, f) : {}) };
    },
  };
}
/** His moves, in the old one's order of lists (his `heavy` left out: nothing plays it); and two that are pictures only (act1/warden2.gd shown). */
export const WD_MOVES: readonly WdMove[] = [
  made('idle', IDLE_N, 8, idleRaw, true, 0),
  made('walk', WALK_N, 15, walkRaw, true, WD_SPEED * TILE, grind),
  made('attack', BOLT_N, 30, boltRaw, false, 0, (_q, f) => boltShow(f), BOLT_HIT),
  made('die', DIE_N, 20, dieRaw, false, 0, (_q, f) => dieShow(f)),
  made('swing', SWING_N, 30, swingRaw, false, 0, (_q, f) => swingShow(f), SWING_HIT),
  made('summon', CALL_N, 30, callRaw, false, 0, (_q, f) => callShow(f), CALL_HIT),
  made('lockdown', LOCK_N, 30, lockRaw, false, 0, (_q, f) => lockShow(f), LOCK_HIT),
  made('hurt', HURT_N, 30, hurtRaw, false, 0),
  made('stagger', STAG_N, 15, stagRaw, false, 0),
];
export const moveOf = (name: string): WdMove => { const m = WD_MOVES.find((x) => x.name === name); if (!m) throw new Error(`no move ${name}`); return m; };
