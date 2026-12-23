// THE WARDEN DRAWN ANEW: HIS MOVES (art/warden2_sculpt.ts; 23 Dec 2026). The same list names, lengths and moments of the blow as the
// old Warden's (godot/assets/monsters/lists.json `warden`), so that his fight does not change: `idle` 1.5 s round, `walk` 0.8 s round
// at the game's 2.5 tiles a second, `swing` 43 frames at 30 a second, its blow on the 21st (monster_moves.gd: 0.7 s).
//
// The maul is said as a thing on a wheel: `th`, how far round it stands from his right fist (0 straight ahead, 90 up, 180 behind,
// 270 down), in a plane turned `az` to his left. So a blow is one number going round, and the block goes with its haft.

import { FLAME } from './mkit';
import { WD_STAND, MAUL, MAUL_HEAD, wardenJoints } from './warden2_sculpt';
import type { WdPose } from './warden2_sculpt';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
const TAU = Math.PI * 2;
const E = (f: number, l: number, u: number): V3 => [f, l, u];
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => k * k * (3 - 2 * k);
const hash = (a: number, b: number, s: number): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };

/** His own lengths to a tile of the floor (art/new_mobs3.ts TILE3). */
export const TILE = 39.191835884530846;
/** What the game walks him at: tiles a second (the export's own `speed`). */
export const WD_SPEED = 2.5;

/** A pose as a move says it: the maul by its wheel. */
export type Mv = Omit<WdPose, 'haft' | 'strike' | 'kneeL' | 'kneeR'> & { th: number; az: number };
const STAND: Mv = (() => { const { haft: _h, strike: _s, ...q } = WD_STAND; return { ...q, elbowL: q.elbowL ?? E(-0.55, 0.75, -0.45), elbowR: q.elbowR ?? E(-0.55, -0.75, -0.45), swingLow: E(0, 0, 0), wave: 0, keysBig: 1, th: 270, az: 0 }; })();

const ways = (q: Mv): { haft: V3; strike: V3 } => {
  const a = norm([Math.cos(q.az * D), Math.sin(q.az * D), 0]);
  const w = (g: number): V3 => add(mul(a, Math.cos(g * D)), [0, 0, Math.sin(g * D)]);
  return { haft: w(q.th), strike: w(q.th - 90) };
};
/** How low the maul's head reaches. */
const lowOf = (q: Mv): number => {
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
function mix(a: Mv, b: Mv, k: number): Mv {
  const o: Record<string, unknown> = { ...a };
  for (const [n, v] of Object.entries(b)) {
    const was = (a as unknown as Record<string, unknown>)[n];
    if (typeof v === 'number' && typeof was === 'number') o[n] = was + (v - was) * k;
    else if (Array.isArray(v) && Array.isArray(was) && typeof v[0] === 'number') o[n] = v.map((x: number, i) => (was as number[])[i] + (x - (was as number[])[i]) * k);
    else o[n] = k < 0.5 ? was : v;
  }
  return o as unknown as Mv;
}
type Key = readonly [number, Partial<Mv>, Ease];
/** A move by its keys (frames), each whole: what one does not say is as the last had it. */
function keyed(keys: readonly Key[], base: Mv): (f: number) => Mv {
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
const WALK_S = 0.8;
const STRIDE = WD_SPEED * TILE * WALK_S;
const DOWN = 0.62;
const walkFoot = (k0: number, s: 1 | -1): { at: V3; toe: number; out: number } => {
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
const walkRaw = (f: number): Mv => {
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
function grind(q: Mv, f: number): Partial<WdPose> {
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
  [16, { hip: E(-10, -2, -8), lean: -25, hipLean: -13, twist: -12, hipTwist: -14, headUp: -7, headTurn: 4, grip: E(-22, -8, 120), th: 208, az: 5, two: 1, handL: E(-24, 8, 120), elbowL: E(0.1, 1, 0.5), elbowR: E(0.3, -1, 0.6), footL: E(9, 17, 8.2), toeL: 12, jaw: 0.5, heat: 0.95 }, 'out'],
  [18, { hip: E(-11, -2, -9), lean: -28, hipLean: -15, grip: E(-24, -7, 119), th: 212, jaw: 0.7, heat: 1 }, 'io'],
  [19, { hip: E(-3, -1, -4), lean: -14, hipLean: 0, twist: -6, hipTwist: 0, headTurn: 0, grip: E(-8, -6, 127), th: 158, az: 4, footL: E(20, 15, 14), toeL: 0 }, 'lin'],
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
const SWING_BASE: Mv = { ...STAND, hipLean: STAND.lean * 0.3, hipTwist: STAND.twist * 0.35, hipRoll: STAND.roll * 0.3 };
const swingRaw0 = keyed(swingKeys, SWING_BASE);
const swingRaw = (f: number): Mv => {
  const q = swingRaw0(f);
  // (his arms shake with the weight while he holds it over his back)
  if (f >= 15 && f <= 18) { const s = Math.round(f) % 2 ? 0.7 : -0.5; return { ...q, grip: [q.grip[0] + s, q.grip[1], q.grip[2] + s], th: q.th + s }; }
  return q;
};
export const maulAt = (q: Mv): V3 => { const p = posed(q); return add(p.grip, mul(p.haft, MAUL - p.gripR)); };

/** THE SHOW of the swing: the fire his rune leaves in the air as it comes over; and where it lands the flags broken, their cracks burning, stone and sparks thrown up. */
function swingShow(f: number): Partial<WdPose> {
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
  return { under, over };
}
/** The body alone, every effect off (the attack standard's bare film). */
export const WD_BARE = { on: false };

function made(name: string, n: number, fps: number, raw: (f: number) => Mv, loop: boolean, ground: number, show?: (q: Mv, f: number) => Partial<WdPose>, hit?: number): WdMove {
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
/** His moves so far, in the old one's order of lists. */
export const WD_MOVES: readonly WdMove[] = [
  made('idle', IDLE_N, 8, idleRaw, true, 0),
  made('walk', WALK_N, 15, walkRaw, true, WD_SPEED * TILE, grind),
  made('swing', SWING_N, 30, swingRaw, false, 0, (_q, f) => swingShow(f), SWING_HIT),
];
export const moveOf = (name: string): WdMove => { const m = WD_MOVES.find((x) => x.name === name); if (!m) throw new Error(`no move ${name}`); return m; };
