// THE HOLLOW STAG PAINTED ANEW, HOW HE MOVES (art/stag_anew.ts paints him). His moves, their times, his hooves' spots and the frames his blows land on are
// today's (art/hollow_stag.ts, art/stag_action.ts); laid over them: THE BODY DOES THE BLOW. He has a back now: it sinks and coils on the haunches, and
// whips; the roots pull taut first; his crown comes last in every turn of his head. What hangs from him is stepped 120 times a second.
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import { basePose, STAG_DIE, STAND0, STAG_FEET } from './hollow_stag';
import type { StagPose } from './hollow_stag';
import { CHARGE9, CHARGE9_STRIKE, CLOSE_STRIKE, GORE9_STRIKE, STOT9, charge9Carry, pose9, stareCarry } from './stag_action';
import type { Move9 } from './stag_action';
import { SA_CANVAS, bonesOf, clamp, crownOf, hangsOf, mixn, paintStag, rest, sm } from './stag_anew';
import type { Bones, SaDrawn, SaPose } from './stag_anew';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import type { PaintView } from './skin';
import { stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const T = TILE3, FR = 1 / 30;
/** His lists, in the game's order: how many pictures, how many a second. */
export const SA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'charge', 'bellow', 'close', 'stare'] as const;
export type SaList = (typeof SA_LISTS)[number];
export const SA_MOVES: Record<SaList, { n: number; fps: number }> = {
  idle: { n: 36, fps: 15 }, walk: { n: 36, fps: 30 }, attack: { n: 61, fps: 30 }, die: { n: 97, fps: 30 }, reel: { n: 19, fps: 30 }, charge: { n: 85, fps: 30 }, bellow: { n: 79, fps: 30 }, close: { n: 91, fps: 30 }, stare: { n: 55, fps: 30 },
};
/** Where a move is slow, two of its numbers show one picture: [from, to) painted at half the rate. */
const SLOW: Partial<Record<SaList, readonly (readonly [number, number])[]>> = {
  attack: [[2, 22], [36, 61]], charge: [[2, 28], [60, 85]], bellow: [[0, 20], [26, 79]], close: [[0, 38], [48, 91]], stare: [[14, 55]], die: [[24, 97]],
};
export const shownAs = (l: SaList, i: number): number => { for (const [a, b] of SLOW[l] ?? []) if (i >= a && i < b) return i - ((i - a) % 2); return l === 'die' ? Math.min(i, 84) : i; };

// --- what is laid over today's poses: each key a moment, its own ease on the way to it ---
interface Over { x?: number; z?: number; pitch?: number; roll?: number; yaw?: number; bend?: number; twist?: number; neck?: number; hp?: number; hy?: number; hr?: number; taut?: number }
type OKey = readonly [number, Over, ('s' | 'l' | 'i' | 'o')?];
const EASE = { s: sm, l: (v: number) => clamp(v), i: (v: number) => clamp(v) ** 2.2, o: (v: number) => 1 - (1 - clamp(v)) ** 2.2 };
function over(keys: readonly OKey[], t: number): Over {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const [t0, a] = keys[i - 1], [t1, b, e] = keys[i], k = EASE[e ?? 's']((t - t0) / (t1 - t0)), out: Over = {};
  for (const f of new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof Over>) out[f] = mixn(a[f] ?? 0, b[f] ?? 0, k);
  return out;
}
const [g0, g1] = GORE9_STRIKE, [c0, c1] = CHARGE9_STRIKE, [w0, w1] = CLOSE_STRIKE, E = CHARGE9.crash;
const OVER: Partial<Record<SaList, readonly OKey[]>> = {
  // THE GORE: down and back on his haunches, his forehand twisted away and under; the haunches drive, the back whips straight, then the neck, the crown last
  attack: [[0, {}], [0.34, { x: -5, z: -3.5, pitch: 3, roll: -5, bend: 15, twist: -15, hy: -8, hr: -12, taut: 0.8 }], [g0, { x: -7, z: -5, pitch: 4, roll: -7, bend: 19, twist: -19, hy: -10, hr: -16, neck: 3, taut: 1 }],
    [g0 + FR, { x: 3, z: -2, pitch: 0, bend: 4, twist: 4, taut: 1 }, 'l'], [g1, { x: 10, z: 1.5, pitch: -5, roll: 4, bend: -13, twist: 17, neck: -8, hp: -12, hy: 12, hr: 12, taut: 1 }, 'l'],
    [g1 + 0.16, { x: 11, z: 3, pitch: -9, roll: 6, bend: -17, twist: 20, neck: -12, hp: -14, hy: 14, hr: 16, taut: 0.8 }, 'o'], [1.36, { x: 7, z: 1.5, pitch: -4, roll: 3, bend: -8, twist: 10, neck: -5, hp: -4, hy: 6, hr: 6, taut: 0.4 }], [1.8, {}], [2, {}]],
  charge: [[0, {}], [0.25, { x: -4, z: -3, pitch: 2, bend: 12, taut: 0.8 }], [c0, { x: -7, z: -5, pitch: 3, bend: 19, taut: 1 }], [c0 + FR, { x: 6, z: 3, bend: -15, taut: 1 }, 'l'], [c1, { x: 3, bend: 4, taut: 1 }, 'l'], [E - 0.03, { taut: 1 }],
    [E, { x: 5, z: -3, pitch: 4, bend: 17, taut: 1 }, 'l'], [E + 0.12, { x: 6, z: -4, pitch: 5, bend: 20, taut: 1 }, 'o'], [E + 0.36, { x: -5, z: 2, pitch: -5, bend: -12, taut: 0.6 }, 'o'], [2.3, { bend: -2, taut: 0.2 }], [2.8, {}]],
  close: [[0, {}], [0.35, { z: -4, bend: 10, taut: 0.7 }], [0.72, { bend: -17, neck: -6, hp: -6, taut: 1 }, 'o'], [w0, { bend: -20, neck: -8, hp: -6, taut: 1 }], [w0 + FR, { bend: -4, taut: 1 }, 'l'], [w1, { z: -4, pitch: 4, bend: 19, neck: 27, hp: 17, taut: 1 }, 'l'],
    [w1 + 0.2, { z: -4, pitch: 3, bend: 20, neck: 8, taut: 0.8 }, 'o'], [2.1, { bend: 6, taut: 0.4 }], [3, {}]],
  bellow: [[0, {}], [0.4, { z: -3, x: -3, bend: 12, taut: 0.7 }], [0.75, { x: 1, bend: -11, neck: -4, taut: 1 }, 'o'], [0.9, { x: 5, z: -1, bend: -14, neck: 4, hp: 6, taut: 1 }, 'o'], [1.7, { x: 4, bend: -11, neck: 3, hp: 4, taut: 1 }], [2.1, { bend: 4, taut: 0.3 }], [2.6, {}]],
  stare: [[0, { taut: 0.4 }], [0.1, { z: -2, bend: 9, taut: 1 }, 'o'], [0.45, { bend: -7, taut: 0.6 }], [1.3, { bend: -6, taut: 0.5 }], [1.8, {}]],
  reel: [[0, {}], [0.06, {}], [0.16, { x: -3, bend: -10, twist: 8, roll: 3, taut: 0.8 }, 'o'], [0.6, {}]],
};
const plus = (P: StagPose, o: Over): SaPose => ({
  ...P, x: P.x + (o.x ?? 0), z: P.z + (o.z ?? 0), pitch: P.pitch + (o.pitch ?? 0), roll: P.roll + (o.roll ?? 0), yaw: P.yaw + (o.yaw ?? 0), neck: P.neck + (o.neck ?? 0),
  head: [P.head[0] + (o.hy ?? 0), P.head[1] + (o.hp ?? 0), P.head[2] + (o.hr ?? 0)], bend: o.bend ?? 0, twist: o.twist ?? 0, taut: o.taut ?? 0,
});
const crashed = (t: number): number => (t < E ? t : t < E + CHARGE9.freeze ? E : t - CHARGE9.freeze);
const wrap = (l: SaList, t: number): number => (l === 'idle' ? ((t % 2.4) + 2.4) % 2.4 : l === 'walk' ? ((t % 1.2) + 1.2) % 1.2 : Math.max(0, Math.min(t, (SA_MOVES[l].n - 1) / 30)));

// --- HIS FALL: the roots come up and take his legs one by one, then his antlers; his eye goes last, looking ---
/** When each leg is taken (right fore, left fore, right hind, left hind), and what follows. */
export const FALL = { legs: [0.62, 0.2, 0.36, 0.84] as const, back: 1.0, crown: 1.2, held: 1.85, down: 2.0, under: 2.72, shut: [2.3, 2.46] as const };
function fallPose(t0: number): SaPose {
  const t = Math.min(t0, STAG_DIE.still + 0.04), sunkBy = (k: number): number => 27 * clamp(k, 0, 1.12);
  const took = FALL.legs.map((a) => { const s = t - a - 0.08; return s <= 0 ? 0 : 1 - Math.exp(-s * 5.2) * Math.cos(s * 9); });
  const sunk = took.map(sunkBy), deep = 52 * sm((t - FALL.down) / (FALL.under - FALL.down)) ** 1.25;
  const F = STAG_FEET.map((f, i): V3 => [f[0], f[1], -sunk[i] - deep]);
  const [rf, lf, rh, lh] = sunk, front = (rf + lf) / 2, hind = (rh + lh) / 2;
  const cry = sm((t - 0.14) / 0.16) * (1 - sm((t - 1.0) / 0.3)), drag = sm((t - FALL.crown) / (FALL.held - FALL.crown)), strain = t > 0.2 && t < 2.4 ? Math.sin(t * 53) * 0.5 : 0;
  const thrash = Math.sin(t * 11) * sm((t - 0.3) / 0.2) * (1 - sm((t - 1.3) / 0.4));
  const shut = sm((t - FALL.shut[0]) / (FALL.shut[1] - FALL.shut[0]));
  return {
    ...STAND0, x: 2.2 * Math.sin(t * 7) * cry, y: 0, z: -(front + hind) / 2 * 0.98 - deep + strain, pitch: Math.atan2(front - hind, 47) * 57.3 + 2, roll: Math.atan2((rf + rh) / 2 - (lf + lh) / 2, 26) * 57.3 * 0.55, yaw: 5 * thrash,
    neck: -14 * cry + 62 * drag, head: [16 * thrash + 14 * drag, -26 * cry + 24 * drag, 10 * thrash + 34 * drag], ears: -34, tail: [30 * cry, 14 * thrash], feet: F, fold: took.map((k, i) => (i < 2 ? 34 : 16) * clamp(k)),
    breath: 1.5 * Math.sin(t * 13) * (1 - drag), look: [0, 0], lid: shut, glow: t < 0.12 ? 2 : 1.5 + 0.5 * sm((t - 1.6) / 0.5) - 2 * shut, jaw: 0.9 * cry + 0.25 * drag, alive: false, swallowed: true, chips: [], flares: [],
    bend: 8 * thrash * cry + 6 * drag, twist: 9 * thrash, taut: t > 0.12 ? 1 - shut : 0,
  };
}
/** His pose, the crown not yet behind. */
function posed(l: SaList, t0: number): SaPose {
  const t = wrap(l, t0);
  if (l === 'die') return fallPose(t);
  if (l === 'idle') { const P = basePose('stand', t), s = Math.sin((Math.PI * t) / 1.2); return plus(P, { bend: 3 * s, twist: 3 * Math.sin((Math.PI * t) / 1.2 + 1), taut: t > 0.86 && t < 1.6 ? sm((t - 0.86) / 0.1) * (1 - sm((t - 1.45) / 0.15)) * 0.8 : 0 }); }
  if (l === 'reel' || l === 'bellow') return plus(basePose(l, t), over(OVER[l]!, t));
  const P = pose9(l as Move9, t);
  if (l === 'walk') {
    // (down: his back gives, and springs; in the air it is a bow)
    const tt = (t + STOT9.down / 2) % STOT9.bound, dn = tt < STOT9.down, c = dn ? Math.sin((Math.PI * tt) / STOT9.down) : 0, v = dn ? 0 : (tt - STOT9.down) / (STOT9.bound - STOT9.down);
    return plus(P, { z: -3.5 * c, bend: 13 * c - 11 * Math.sin(Math.PI * v) + 7 * Math.sin(2 * Math.PI * v), taut: Math.max(c, 0.8 * (1 - v) * (dn ? 0 : 1), v > 0.75 ? (v - 0.75) * 3 : 0) });
  }
  const o = over(OVER[l]!, l === 'charge' ? crashed(t) : t);
  if (l === 'charge' && t > c1 && t < E - 0.02) { const ph = (2 * Math.PI * (charge9Carry(t) - CHARGE9.launch[1])) / 2.9; o.bend = (o.bend ?? 0) + 15 * Math.sin(ph + 0.6); o.z = (o.z ?? 0) + 2.4 * Math.cos(ph); }
  const Q = plus(P, o);
  if (l === 'close' && t > 0.37 && t < w1) {
    // (reared: his forelegs folded under his breast, wherever his back has taken it, and striking the air by turns)
    const B = bonesOf(Q), up = sm((t - 0.37) / 0.24), dn = t <= w0 ? 0 : (t - w0) / (w1 - w0);
    Q.feet = Q.feet.map((f, i) => { if (i > 1) return f; const beat = Math.sin((t - 0.7) * 15 + i * 2.6) * sm((t - 0.6) / 0.15), h = add(B.legs[i].j[0], [9 + 6 * beat + 5 * i, 0, -7 + 7 * beat + 5 * i]); return lerp3(lerp3(STAG_FEET[i], h, up), STAG_FEET[i], dn); });
    Q.fold = Q.fold.map((f, i) => (i > 1 ? f : (i ? 44 : 58) * up * (1 - dn)));
  }
  return Q;
}
const crown = (P: SaPose): V3 => [P.yaw + P.head[0] + (P.twist ?? 0), P.pitch + P.neck + P.head[1] + (P.bend ?? 0) * 0.5, P.roll + P.head[2]];
/** HIS POSE at `t` seconds of a list. */
export function poseAt(l: SaList, t: number): SaPose {
  const P = posed(l, t), a = crown(P), b = crown(posed(l, l === 'idle' || l === 'walk' ? t - 0.066 : Math.max(0, wrap(l, t) - 0.066)));
  const lag = (k: 0 | 1 | 2): number => { const d = (a[k] - b[k]) * 0.17; return -9 * Math.tanh(d / 9); };
  return { ...P, lag: l === 'die' || (l === 'close' && t > w1 - 1e-6 && t < w1 + 0.24) ? [0, 0, 0] : [lag(0), lag(1), lag(2)] };
}
/** How far the game has carried him, dots. */
export const carried = (l: SaList, t: number): number => T * (l === 'walk' ? STOT9.pace * t : l === 'charge' ? charge9Carry(crashed(t)) : l === 'stare' ? stareCarry(t) : 0);

// --- WHAT HANGS FROM HIM, stepped 120 times a second ---
const G = 330, DT = 1 / 120;
export function runChains(bonesAt: (t: number) => Bones, carry: (t: number) => number, from: number, times: readonly number[], floor = 0.8): V3[][][] {
  const on = (t: number): { h: ReturnType<typeof hangsOf>; c: number } => ({ h: hangsOf(bonesAt(t)), c: carry(t) });
  let A = on(from);
  const shift = (p: V3, x: number): V3 => [p[0] + x, p[1], p[2]];
  const P = A.h.map((h) => rest(h).map((p) => shift(p, A.c))), O = P.map((c) => c.map((p) => p));
  const out: V3[][][] = [], order = times.map((t, i) => [t, i] as const).sort((a, b) => a[0] - b[0]);
  let t = from, q = 0;
  const keep = (at: number, c: number): void => { while (q < order.length && order[q][0] <= at + 1e-6) { out[order[q][1]] = P.map((ch) => ch.map((p) => shift(p, -c))); q++; } };
  keep(t, A.c);
  while (q < order.length) {
    const B = on(t + 2 * DT);
    for (let s = 1; s <= 2; s++) {
      const k = s / 2, c = mixn(A.c, B.c, k);
      for (let i = 0; i < P.length; i++) {
        const h = B.h[i], ch = P[i], old = O[i], root = shift(lerp3(A.h[i].at, h.at, k), c), L = h.long / h.n, drag = h.kind === 'moss' ? 2.6 : h.kind === 'rag' ? 2.2 : 1.7;
        for (let j = 1; j <= h.n; j++) {
          const v = mul(sub(ch[j], old[j]), 1 - drag * DT), p = ch[j];
          old[j] = p;
          const sp = Math.min(1, len(v) / 9);
          ch[j] = [p[0] + v[0] * (1 - 0.2 * sp), p[1] + v[1] * (1 - 0.2 * sp), p[2] + v[2] * (1 - 0.2 * sp) - G * DT * DT];
        }
        ch[0] = root; old[0] = root;
        for (let it = 0; it < 5; it++) for (let j = 1; j <= h.n; j++) {
          const d = sub(ch[j], ch[j - 1]), l = len(d) || 1e-6, e = (l - L) / l;
          if (j === 1) ch[1] = sub(ch[1], mul(d, e)); else { ch[j] = sub(ch[j], mul(d, e * 0.5)); ch[j - 1] = add(ch[j - 1], mul(d, e * 0.5)); }
        }
        // (it lies against his side, not in it; it is stiff at its root; the floor)
        for (let j = 1; j <= h.n; j++) {
          if (len(h.out) > 0.1) { const o = dot(sub(ch[j], root), h.out), least = j === 1 ? 0.4 : 0.6; if (o < least) ch[j] = add(ch[j], mul(h.out, least - o)); }
          if (j === 1) { const w = add(root, mul(h.dir, L)); ch[1] = lerp3(ch[1], w, 0.06); }
          if (ch[j][2] < floor) ch[j] = [ch[j][0], ch[j][1], floor];
        }
      }
    }
    A = B; t += 2 * DT;
    keep(t, A.c);
  }
  return out;
}
const RUNS = new Map<SaList, V3[][][]>();
/** Every picture's chains, a list at a time. */
export function chainsOf(l: SaList): V3[][][] {
  const was = RUNS.get(l);
  if (was) return was;
  const m = SA_MOVES[l], loop = l === 'idle' || l === 'walk', pre = l === 'idle' ? 4.8 : l === 'walk' ? 6 : 1.2, times = Array.from({ length: m.n }, (_, i) => i / m.fps);
  // (before a move he stood; before a stare he bounded)
  const at = (t: number): Bones => bonesOf(loop || t >= 0 ? poseAt(l, t) : l === 'stare' ? poseAt('walk', t) : poseAt(l, 0));
  const go = (t: number): number => (loop || t >= 0 ? carried(l, t) : l === 'stare' ? carried('walk', t) : 0);
  const got = runChains(at, go, -pre, times, l === 'die' ? -200 : 0.8);
  RUNS.set(l, got);
  return got;
}

// --- WHAT HE THROWS UP: pieces of the ground, solid, few, gone at once ---
const EARTH = ramp7('#120c1e', '#22162a', '#382330', '#543738', '#765242', '#9c7450', '#c89e6c');
const TURF = ramp7('#0e1822', '#17242a', '#24342a', '#36482e', '#4c5e36', '#667640', '#8a9452');
const SPLIT = ramp7('#2a1c34', '#4a323e', '#745044', '#a27a54', '#cba66e', '#ecd49c', '#fff4d0');
const NEEDLE = ramp7('#1e1428', '#382430', '#5a3a30', '#805636', '#a87c40', '#ccaa58', '#ecd68c');
interface Throw { at: V3; t0: number; n: number; seed: number; of: 'earth' | 'wood' | 'leaf'; speed: number; up: number; ahead?: V3; life?: number; size?: number }
function thrown(b: Solid7, w: Throw, t: number, m: Record<string, number>, slip: number): void {
  const s = t - w.t0, L = w.life ?? 0.42;
  if (s < 0) return;
  for (let i = 0; i < w.n; i++) {
    const h = (k: number): number => hash(i, k, w.seed), life = L * (0.7 + 0.45 * h(1));
    if (s >= life) continue;
    const a = h(2) * Math.PI * 2, v = w.speed * (0.35 + 0.8 * h(3)), up = w.up * (0.35 + 0.8 * h(4)), o = w.ahead ?? [0, 0, 0], fall = w.of === 'leaf' ? 90 : 260;
    const p: [number, number, number] = [w.at[0] + (Math.cos(a) + o[0]) * v * s - slip, w.at[1] + (Math.sin(a) + o[1]) * v * s, w.at[2] + up * s - (fall / 2) * s * s];
    if (p[2] < 0.4) { if (s > 0.12) continue; p[2] = 0.4; }
    const z = (w.size ?? 1.9) * (0.55 + 0.9 * h(5) ** 2) * (1 - 0.4 * (s / life)), q = a + s * (6 + 9 * h(6)), x: V3 = norm([Math.cos(q), Math.sin(q) * 0.6, Math.sin(q * 1.3)]), y = norm(cross(x, [0.2, 0.4, 0.9])), n = cross(x, y);
    const mt = w.of === 'earth' ? (h(7) > 0.68 ? m.turf : m.earth) : w.of === 'wood' ? (h(7) > 0.75 ? m.rootw : m.split) : h(7) > 0.6 ? m.turf : m.needle;
    if (w.of === 'leaf') b.quad(`f${w.seed}_${i}`, mt, add(p, mul(x, -z * 1.2)), add(p, mul(y, z * 0.6)), add(p, mul(x, z * 1.2)), add(p, mul(y, -z * 0.6)));
    else b.block(`f${w.seed}_${i}`, mt, p, mul(x, w.of === 'wood' ? z * 2.4 : z * 1.1), mul(y, z * (w.of === 'wood' ? 0.55 : 0.9)), mul(n, z * 0.6));
  }
}
const foot = (i: number): V3 => [STAG_FEET[i][0] + 1, STAG_FEET[i][1], 0.6];
function throwsOf(l: SaList): Throw[] {
  const E0 = (at: V3, t0: number, n: number, seed: number, speed = 34, up = 62, more: Partial<Throw> = {}): Throw => ({ at, t0, n, seed, of: 'earth', speed, up, ...more });
  if (l === 'idle') return [E0(foot(0), 1.22, 7, 11, 24, 46), E0(foot(0), 1.54, 6, 12, 22, 40)];
  if (l === 'attack') { const f = foot(0); return [E0(f, 0.5, 7, 13, 24, 44), ...[-60, -30, 0, 30, 60].map((a, i) => { const r = a / 57.3; return E0([36 + Math.cos(r) * 24, Math.sin(r) * 34, 0.6], g1 - FR * (1 - i / 4), 4, 14 + i, 52, 92, { ahead: [Math.cos(r) * 0.8, Math.sin(r) * 0.8 + 0.5, 0], size: 2.6, life: 0.5 }); })]; }
  if (l === 'charge') return [E0(foot(0), 0.44, 7, 21, 24, 44), E0(foot(0), 0.66, 7, 22, 24, 44), E0(foot(2), c0, 10, 23, 48, 60, { ahead: [-1.3, 0, 0], size: 2.6 }), E0(foot(3), c0, 10, 24, 48, 60, { ahead: [-1.3, 0, 0], size: 2.6 }), ...[0, 1, 2, 3, 4].map((k) => E0([-20 + 14 * (k % 2), k % 2 ? 7 : -7, 0.6], c1 + 0.03 + k * 0.09, 6, 25 + k, 34, 52, { ahead: [-1.1, 0, 0], life: 0.3 })),
    { at: [64, 0, 40], t0: E, n: 26, seed: 31, of: 'wood', speed: 74, up: 90, ahead: [0.1, 0, 0], life: 0.62, size: 2.8 }, { at: [64, 0, 20], t0: E, n: 10, seed: 32, of: 'wood', speed: 56, up: 50, ahead: [0.1, 0, 0], life: 0.5, size: 3.6 }, { at: [58, 0, 60], t0: E, n: 14, seed: 33, of: 'leaf', speed: 40, up: 34, life: 0.7, size: 1.8 }];
  if (l === 'close') return [E0(foot(0), w1, 12, 41, 52, 84, { size: 2.8, life: 0.5 }), E0(foot(1), w1, 12, 42, 52, 84, { size: 2.8, life: 0.5 }), { at: [18, 0, 1], t0: w1, n: 12, seed: 43, of: 'leaf', speed: 66, up: 40, life: 0.5, size: 1.8 }];
  if (l === 'stare') return [0, 1, 2, 3].map((i) => E0([foot(i)[0] + 14, foot(i)[1], 0.6], 0, 5, 51 + i, 40, 56)).concat([{ at: [0, 0, 1], t0: 0, n: 10, seed: 55, of: 'leaf', speed: 60, up: 40, life: 0.5, size: 1.7 }, E0(foot(0), 1.16, 6, 56, 22, 40)]);
  if (l === 'die') return [...FALL.legs.map((a, i) => E0(foot(i), a, 8, 61 + i, 34, 78, { size: 2.6 })), E0([-6, 16, 0.6], FALL.back, 7, 66, 32, 70, { size: 2.6 }), E0([-6, -16, 0.6], FALL.back, 7, 67, 32, 70, { size: 2.6 }), E0([38, 10, 0.6], FALL.held, 9, 68, 34, 60, { size: 2.6 }), E0([-4, 0, 0.6], FALL.under - 0.1, 14, 69, 40, 74, { size: 3 })];
  return [];
}
const THROWS = new Map<SaList, Throw[]>();
/** What flies at `t`, as pieces of its own. */
function flying(l: SaList, t: number): Solid7 | null {
  let W = THROWS.get(l);
  if (!W) THROWS.set(l, (W = throwsOf(l)));
  const b = new Solid7(), m = { earth: b.stuff({ ramp: EARTH, gain: 1.2, lift: 0.06, bold: 1.5 }), turf: b.stuff({ ramp: TURF, gain: 1.2, lift: 0.06, bold: 1.5 }), split: b.stuff({ ramp: SPLIT, gain: 1.2, lift: 0.1, bold: 1.8 }), rootw: b.stuff({ ramp: ramp7('#150b2a', '#26133f', '#3c2058', '#573272', '#754c8c', '#9a72ac', '#dcc0e4'), bold: 1.8 }), needle: b.stuff({ ramp: NEEDLE, gain: 1.2, lift: 0.1, bold: 1.6 }) };
  const tc = l === 'charge' ? crashed(t) : t, now = carried(l, t);
  if (l === 'walk') {
    // (his landings: what flies stays where it was thrown, he goes on)
    const t1 = t + STOT9.down / 2;
    for (const q of [Math.floor(t1 / STOT9.bound), Math.floor(t1 / STOT9.bound) - 1]) for (let i = 0; i < 4; i++) { const w = { at: [foot(i)[0] + 14, foot(i)[1], 0.6] as V3, seed: 71 + i + (((q % 2) + 2) % 2) * 5, t0: q * STOT9.bound - STOT9.down / 2 }; thrown(b, { ...w, n: 3, of: 'earth', speed: 36, up: 54, life: 0.34 }, t, m, now - carried('walk', w.t0)); thrown(b, { ...w, n: 3, seed: w.seed + 20, of: 'leaf', speed: 44, up: 40, life: 0.36 }, t, m, now - carried('walk', w.t0)); }
  } else for (const w of W) thrown(b, w, tc, m, now - carried(l, l === 'charge' && w.t0 >= E ? E : w.t0));
  return b.tris.length ? b : null;
}

// --- HIS BREATH: the fog of the wood, torn, thinning as it goes ---
interface Puff { p: V3; r: number; k: number; s: number; w?: number }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const VAPOUR: readonly (readonly [number, number, number])[] = [[104, 104, 122], [142, 142, 156], [190, 188, 198]];
function breathOf(l: SaList, t: number): Puff[] {
  const out: Puff[] = [], snort = (at: number, life = 0.5): void => {
    const s = t - at;
    if (s < 0 || s > life) return;
    const H = bonesOf(poseAt(l, at)).H, k = s / life, e = 1 - (1 - k) ** 2;
    for (const q of [1, -1]) for (let i = 0; i < 4; i++) { const d = norm(add(add(H.f, [0, 0, -0.5]), add(mul(H.l, q * 0.35), [0, 0, 0.12 * i]))); const p = add(H.p([24, q * 1.6, -0.5]), mul(d, e * (12 + 8 * i))); out.push({ p: [p[0], p[1], Math.max(2, p[2])], r: 2.2 + 5 * e + i * 0.7, k: 1 - k, s: i + q * 9 }); }
  };
  const roar = (a: number, b: number, reach: number): void => {
    // (thrown out of his throat in heaps, one shouldering the other along)
    for (let i = 0; a + i * 0.07 < b; i++) {
      const at = a + i * 0.07, s = t - at, life = 0.55;
      if (s < 0 || s > life) continue;
      const H = bonesOf(poseAt(l, at)).H, k = s / life, e = 1 - (1 - k) ** 1.8, sd = i * 7, d = norm(add(H.f, add(mul(H.l, (hash(sd, 1, 95) - 0.5) * 0.5), mul(H.u, (hash(sd, 2, 95) - 0.62) * 0.5))));
      out.push({ p: add(H.p([18, 0, -5]), mul(d, 4 + reach * e)), r: 3 + 11 * e * (0.7 + 0.6 * hash(sd, 3, 95)), k: 1 - k, s: sd });
    }
  };
  const pour = (a: number, b: number): void => {
    // (and out of his open ribs, down, and away low over the ground)
    const s = t - a;
    if (s < 0 || t > b) return;
    const all = clamp(s / 0.25) * (1 - sm((t - a) / (b - a)));
    for (let i = 0; i < 26; i++) { const an = (i * 2.4) % (Math.PI * 2), g = 1 - Math.exp(-2.4 * s * (0.5 + 0.9 * hash(i, 2, 96))); out.push({ p: [-3 + Math.cos(an) * (8 + 52 * g), Math.sin(an) * (6 + 46 * g), 1.5 + 2 * hash(i, 3, 96)], r: 4.5 + 5 * g * (0.6 + 0.8 * hash(i, 4, 96)), k: all * 0.42, s: 40 + i, w: 3.0 }); }
  };
  if (l === 'idle') snort(1.84);
  if (l === 'attack') snort(0.54, 0.42);
  if (l === 'charge') snort(0.7, 0.42);
  if (l === 'stare') snort(1.24);
  if (l === 'bellow') { roar(0.75, 1.75, 46); pour(0.86, 2.5); }
  if (l === 'close') { roar(0.55, w0, 40); pour(w1, 2.8); }
  if (l === 'die') roar(0.22, 1.0, 30);
  return out;
}
function vapour(d: SaDrawn, puffs: readonly Puff[], C: { w: number; h: number }): void {
  if (!puffs.length) return;
  const { px, st, z } = d, at = puffs.map((p) => ({ ...p, at: st.at(p.p), n: st.near(p.p) }));
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of at) { x0 = Math.min(x0, p.at[0] - p.r * (p.w ?? 1.6)); x1 = Math.max(x1, p.at[0] + p.r * (p.w ?? 1.6)); y0 = Math.min(y0, p.at[1] - p.r * 1.2); y1 = Math.max(y1, p.at[1] + p.r * 1.2); }
  for (let y = Math.max(1, Math.floor(y0)); y < Math.min(C.h - 1, y1); y++) for (let x = Math.max(1, Math.floor(x0)); x < Math.min(C.w - 1, x1); x++) {
    let a = 0, top = 0, near = -1e9;
    for (const p of at) { const dx = (x - p.at[0]) / (p.w ?? 1.35), dy = y - p.at[1], v = (1 - Math.hypot(dx, dy) / p.r) * (0.5 + 1.1 * p.k); if (v > a) { a = v; top = -dy / p.r; near = p.n; } }
    if (a <= 0) continue;
    a = Math.min(0.95, a * 1.5) - (0.42 * hash(x >> 3, y >> 1, 97) + 0.24 * hash(x >> 1, y, 93)) * (1.25 - a);
    const k = y * C.w + x, i = k * 4, b = BAY[(y & 3) * 4 + (x & 3)] / 16;
    if (a <= b * 0.85 + 0.06 || (px.d[i + 3] > 200 && z[k] > near + 2)) continue;
    const c = VAPOUR[Math.max(0, Math.min(2, Math.floor(1.3 + 1.2 * top + (b - 0.5) * 0.8)))];
    px.d[i] = c[0]; px.d[i + 1] = c[1]; px.d[i + 2] = c[2]; px.d[i + 3] = 255;
  }
}

// --- THE BLOW'S OWN WAY THROUGH THE AIR: his crown where it was a moment ago, and a moment before that, torn and thinning, gone in frames ---
const TRAIL: readonly (readonly [number, number, number])[] = [[196, 150, 150], [150, 84, 118], [104, 40, 92], [62, 24, 68]];
function trail(d: SaDrawn, l: SaList, t: number, C: { w: number; h: number }): void {
  const S = l === 'attack' ? GORE9_STRIKE : l === 'close' ? CLOSE_STRIKE : l === 'charge' ? CHARGE9_STRIKE : null, run = l === 'charge' && t > c1 + 1e-6 && t < E;
  if (!S || !(run || (t > S[0] + 1e-6 && t < S[1] + 1.5 * FR))) return;
  const late = run ? 0.25 : Math.max(0, t - S[1]) / (1.5 * FR), back = run ? 0.03 : 0.045, end = run ? t : Math.min(t, S[1]), n = 16, now = carried(l, t), { px, st } = d;
  for (let j = 1; j <= n; j++) {
    const age = j / n, u = end - back * age, B = bonesOf(poseAt(l, Math.max(0, u))), dx = carried(l, u) - now, thin = 1.05 - 0.8 * age - 0.45 * late;
    const c = TRAIL[Math.min(3, Math.floor(age * 3.4 + late))];
    for (const s of [1, -1] as const) crownOf(s).boughs.forEach((g, q) => {
      let a = st.at(add(B.H.q(g.p[0]), [dx, 0, 0]));
      for (let k = 1; k < g.p.length; k++) {
        const b = st.at(add(B.H.q(g.p[k]), [dx, 0, 0])), L = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), w = Math.max(1, Math.round(g.r[k] * 1.6));
        for (let i = 0; i < L; i++) for (let o = 0; o < w; o++) {
          const X = Math.round(a[0] + ((b[0] - a[0]) * i) / L), Y = Math.round(a[1] + ((b[1] - a[1]) * i) / L) + o - (w >> 1), f = (Y * C.w + X) * 4;
          if (X < 1 || Y < 1 || X >= C.w - 1 || Y >= C.h - 1 || px.d[f + 3] > 90) continue;
          if (0.6 * hash(X >> 2, (Y >> 1) + q, 98) + 0.4 * (BAY[(Y & 3) * 4 + (X & 3)] / 16) > thin) continue;
          px.d[f] = c[0]; px.d[f + 1] = c[1]; px.d[f + 2] = c[2]; px.d[f + 3] = 255;
        }
        a = b;
      }
    });
  }
}

// --- THE ROOTS THAT TAKE HIM ---
function takers(b: Solid7, m: Record<string, number>, B: Bones, t: number): void {
  const bendy = (q: readonly V3[]): V3[] => { const o: V3[] = []; for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b0 = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)]; for (let k = 0; k < 3; k++) { const u = k / 3, w = 0.9 * Math.sin(i * 2.3 + k * 1.9); o.push([0, 1, 2].map((e) => 0.5 * (2 * b0[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b0[e] + 4 * c[e] - d[e]) * u * u + (3 * b0[e] - a[e] - 3 * c[e] + d[e]) * u ** 3) + (e < 2 ? w : 0)) as unknown as V3); } } o.push(q[q.length - 1]); return o; };
  const vine = (name: string, ps: readonly V3[], grown: number, r: number): void => {
    ps = bendy(ps);
    const n = ps.length - 1, k = clamp(grown) * n;
    if (k < 0.3) return;
    const q: { p: V3; x: number; y: number }[] = [];
    for (let i = 0; i <= Math.floor(k); i++) q.push({ p: ps[i], x: r * (1.1 - 0.75 * (i / Math.max(1, k))), y: r * (1 - 0.7 * (i / Math.max(1, k))) });
    if (k < n) { const f = Math.floor(k); q.push({ p: lerp3(ps[f], ps[f + 1], k - f), x: 0.35, y: 0.35 }); }
    b.loft(name, m.root, along(q, [1, 0, 0.2], 6), { cap: [true, true], dk: (i) => -0.1 - 0.12 * hash(i, name.length, 94) });
    // (its thorns)
    for (let i = 2; i < q.length - 1; i += 3) { const d = norm(sub(q[i + 1].p, q[i - 1].p)), o = norm(cross(d, [hash(i, 1, 99) - 0.5, 0.7, hash(i, 2, 99) - 0.3])); b.tri(name, m.root, add(q[i].p, mul(d, -1.1)), add(q[i].p, mul(d, 1.1)), add(q[i].p, mul(o, r * 2.1)), 0.1); }
  };
  // each leg: two of them up round it, out of the ground beside it
  B.legs.forEach((L, i) => {
    const g = sm((t - FALL.legs[i]) / 0.22);
    for (const k of [0, 1]) {
      const F = STAG_FEET[i], base: V3 = [F[0] + (k ? 11 : -9), F[1] * 1.9, -2], ps: V3[] = [base, [base[0] * 0.6 + F[0] * 0.4, F[1] * 1.7, 9]];
      for (let j = 1; j <= 8; j++) { const u = j / 8 * 0.86, c = u < 0.4 ? lerp3(L.j[4], L.j[2], u / 0.4) : lerp3(L.j[2], L.j[1], (u - 0.4) / 0.46), a = j * 1.25 * (k ? 1 : -1) + i, r = 3.6 + 1.6 * u; ps.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]]); }
      vine(`take${i}_${k}`, ps, g * (k ? 1 : 0.8), k ? 2.7 : 2.1);
    }
  });
  // over his back, from both sides; and into his crown: it is hauled down to the ground
  for (const [x, a, s] of [[14, 0, 1], [-26, 0.08, -1], [-14, 0.22, 1], [22, 0.3, -1]] as const) {
    const g = sm((t - FALL.back - a) / 0.3), top = B.W([x, 0, 68]), sd = B.W([x, s * 13, 56]), sf = B.W([x - 2, -s * 12.4, 55]), G0: V3 = [x + 6 * s, s * 34, -2];
    vine(`over${x}`, [G0, [G0[0], s * 33, 13], lerp3([G0[0], s * 28, 24], sd, 0.55), sd, add(top, [0, s * 4, 1.5]), add(top, [0, -s * 5, 1]), sf, add(sf, [0, 0, -9])], g, 3.1);
  }
  const hook = (s: 1 | -1, bough: number, at: number, G0: V3, a: number): void => { const p = B.H.q(crownOf(s).boughs[bough].p[at]), g = sm((t - FALL.crown + 0.1 - a) / 0.24), up: V3 = [G0[0], G0[1], 16]; vine(`crown${s}_${bough}`, [G0, lerp3(G0, up, 0.6), lerp3(up, p, 0.45), add(p, [2, 0, -2]), add(p, [-2, 2, 1.5]), add(p, [0, -3, 0])], g, 2.5); };
  hook(1, 0, 4, [58, 34, -2], 0); hook(-1, 0, 4, [62, -20, -2], 0.1); hook(1, 3, 2, [30, 40, -2], 0.2);
}
/** The ground he goes into: torn up in slabs that tilt, the dark between them. */
function torn(b: Solid7, t: number): void {
  const m = { earth: b.stuff({ ramp: EARTH, gain: 1.15, edge: true, seam: 1 }), turf: b.stuff({ ramp: TURF, gain: 1.1, edge: true }), pit: b.stuff({ ramp: EARTH, lift: -0.5 }) };
  const open = sm((t - 0.25) / 0.5), wide = open * (0.72 + 0.28 * sm((t - 1.0) / 0.8)), shut = sm((t - FALL.under + 0.08) / 0.12);
  if (wide < 0.05) return;
  for (let i = 0; i < 17; i++) {
    const a = (i / 17) * Math.PI * 2 + 0.24 * (hash(i, 1, 101) - 0.5), rr = (0.86 + 0.2 * hash(i, 2, 101)) * wide * (1 - 0.32 * shut), c: V3 = [-4 + Math.cos(a) * 40 * rr, Math.sin(a) * 21 * rr, 1.2], o: V3 = [Math.cos(a), Math.sin(a), 0], sd: V3 = [-o[1], o[0], 0];
    const tilt = (0.5 + 0.5 * hash(i, 3, 101)) * open * (1 - 0.5 * shut), x = norm(add(o, [0, 0, -tilt])), n = norm(cross(sd, x)), L = 4.2 + 4.2 * hash(i, 4, 101), w = 4.5 + 3.6 * hash(i, 5, 101);
    b.block(`slab${i}`, m.earth, add(c, [0, 0, 1.5 * tilt]), mul(x, L), mul(sd, w), mul(n, -1.5));
    if (hash(i, 6, 101) > 0.35) b.block(`sod${i}`, m.turf, add(add(c, [0, 0, 1.5 * tilt]), mul(n[2] > 0 ? n : mul(n, -1), 1.6)), mul(x, L * 0.86), mul(sd, w * 0.86), mul(n, 0.5));
  }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, c = ((i + 1) / 16) * Math.PI * 2, R = (q: number): V3 => [-4 + Math.cos(q) * 38 * wide, Math.sin(q) * 19.5 * wide, 0.15]; b.tri('pit', m.pit, [-4, 0, 0.1], R(a), R(c)); }
  if (shut > 0.05) for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.82 * Math.sqrt((i + 0.4) / 15), h = (k: number): number => hash(i, k, 103), q = h(1) * 3, u = 5 + 5 * h(2), x: V3 = [Math.cos(q) * u, Math.sin(q) * u, 1.6 * (h(3) - 0.5)], y: V3 = [-Math.sin(q) * u * 0.7, Math.cos(q) * u * 0.7, 2 * (h(4) - 0.5)]; b.block(`heap${i}`, h(5) > 0.7 ? m.turf : m.earth, [-4 + Math.cos(a) * 34 * r, Math.sin(a) * 17 * r, (0.4 + 4.2 * (1 - r)) * shut], x, y, [0.5, 0.4, 2 + 1.4 * h(6)]); }
}

/** ONE PICTURE OF HIM: list `l`, `t` seconds in, from one side. `slit`: painted (a still); none: the game's. */
/** (he falls with his flank toward whoever looks, so that his eye is seen to the last: seen from before him or behind him, the roots wrench him half round as they take him) */
const fallsTo = (view: PaintView, t: number): PaintView => { const k = Math.round(45 * sm((t - 0.24) / 0.75)); return view === 'turn-45' ? (`turn${-45 + k}` as PaintView) : view === 'turn135' ? (`turn${135 - k}` as PaintView) : view; };
export function stagAnew(l: SaList, t: number, seen: PaintView, slit: readonly [number, number] | null = null, flat = false): SaDrawn {
  const view = l === 'die' ? fallsTo(seen, t) : seen, i = Math.round(t * SA_MOVES[l].fps), chains = chainsOf(l)[Math.min(SA_MOVES[l].n - 1, i)], P = poseAt(l, t), B = bonesOf(P), die = l === 'die', C = SA_CANVAS;
  const d = paintStag(B, chains, view, { rim: !die && !flat, slit, swallow: die, floor: !flat && !(die && t > FALL.shut[0]), more: die ? (b, m) => takers(b, m, B, t) : undefined });
  if (die) {
    const g = new Solid7();
    torn(g, t);
    lay(d, g, view, C);
  }
  if (die && t > 1.9) crumbs(d, C);
  if (flat) return d;
  trail(d, l, t, C);
  const f = flying(l, t);
  if (f) lay(d, f, view, C);
  vapour(d, breathOf(l, t), C);
  return d;
}
/** (as he goes under, the ends of tines that stand out of the floor alone are nothing one can read: taken away) */
function crumbs(d: SaDrawn, C: { w: number; h: number }): void {
  const seen = new Uint8Array(C.w * C.h);
  for (let k0 = 0; k0 < seen.length; k0++) {
    if (seen[k0] || !d.px.d[k0 * 4 + 3]) continue;
    const own = [k0];
    seen[k0] = 1;
    for (let i = 0; i < own.length; i++) for (const e of [-1, 1, -C.w, C.w, C.w + 1, C.w - 1, -C.w + 1, -C.w - 1]) { const j = own[i] + e; if (j >= 0 && j < seen.length && !seen[j] && d.px.d[j * 4 + 3]) { seen[j] = 1; own.push(j); } }
    if (own.length < 30) for (const k of own) d.px.d[k * 4 + 3] = 0;
  }
}
/** Another solid laid into his picture, by what is nearer; it has no pink round it and no line. */
function lay(d: SaDrawn, b: Solid7, view: PaintView, C: { w: number; h: number; ax: number; ay: number }): void {
  if (!b.tris.length) return;
  const g = paint7(b, stage(view, C.ax, C.ay, C), [], C.w, C.h, null);
  for (let k = 0; k < C.w * C.h; k++) if (g.stuff[k] >= 0 && (d.px.d[k * 4 + 3] < 250 || g.z[k] > d.z[k])) { for (let c = 0; c < 4; c++) d.px.d[k * 4 + c] = g.px.d[k * 4 + c]; d.z[k] = g.z[k]; }
}
export { ENEMY_RIM };
