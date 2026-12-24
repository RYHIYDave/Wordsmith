// THE EYESPAWN AS PICKED: ITS PICTURES. Its paint (eyespawn_picked.ts) at the poses of its moves (eyespawn2_moves.ts, untouched), and what its moves throw, at the
// moments they always had: the sheet of bog water its lash whips up along the very way it went; its gold gaze, the line that flickers on the floor where it will
// burn, the beam from its iris, the scorched line and the flames on it; its eye's gush; ichor, slime, drops of the fen. A byte a dot (PAL).
import { EY_CANVAS, TILE3, armSpine } from './eyespawn2_sculpt';
import { EY_CLIPS, GAZE, beamFar, poseAt } from './eyespawn2_moves';
import { inkOf, paintEyespawn } from './eyespawn_picked';
import type { Painted, Stuff } from './eyespawn_picked';
import type { V3 } from './skeleton';
import { LEG_AT, LEG_OUT, EY_STAND } from './eyespawn2_sculpt';
import type { EyPose } from './eyespawn2_sculpt';
import { mix } from './eyespawn2_moves';
import type { EyClip } from './eyespawn2_moves';
import { looks } from './eyespawn_picked';
import { steps } from './mountain2_solid';
import type { Clip, Entry } from './mountain2_solid';
import { Body } from './mountain2_solid';

export interface Shine { x: number; y: number; r: number; color: string; a: number }
export interface Picture { w: number; h: number; d: Uint8Array; shines: Shine[] }
/** Its four sides, each truly turned: front, back, front to the left, back to the left. */
export const SIDES = [0, 90, -90, 180] as const;
const TAU = Math.PI * 2;
const c01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => { const v = c01(k); return v * v * (3 - 2 * v); };
const fr = (v: number): number => v - Math.floor(v);
const hash = (a: number, b: number, s: number): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** A curve through points, `u` from 0 to 1. */
const along = (p: readonly V3[], u: number): V3 => { const q = c01(u) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(q)); return mix3(p[i], p[i + 1], q - i); };

// --- THE THREE LISTS THE GAME ASKS FOR BESIDE OCTOBER'S (mountain_two.gd): asleep, waking, and struck down as it is thrown ---
const legs = (out: number, curl: number, up = 0, shift = 0): EyPose['legs'] => LEG_AT.map((a) => ({ tip: [Math.cos((a * Math.PI) / 180) * out + shift, Math.sin((a * Math.PI) / 180) * out, up] as V3, curl }));
const arms = (a: Partial<EyPose['arms'][0]>, b = a): EyPose['arms'] => [{ ...EY_STAND.arms[0], ...a }, { ...EY_STAND.arms[1], ...b, yaw: -(b.yaw ?? EY_STAND.arms[0].yaw) }];
/** ASLEEP: sunk between its tentacles, its lids shut, all of it curled in. */
const DOZE: EyPose = { ...EY_STAND, body: [0, 0, -9], pitch: 7, roll: 3, lid: 1, scowl: 0.7, legs: legs(18, 1.9), arms: arms({ rise: 18, coil: 1.9, lean: 190 }) };
const START: EyPose = { ...EY_STAND, body: [-2, 0, 5], pitch: -9, lid: 0, slit: 0.07, flare: 1.7, scowl: 0, legs: legs(LEG_OUT * 1.06, 0.3), arms: arms({ rise: 76, coil: 0.8 }) };
const wake = (t: number): EyPose => (t < 0.17 ? mix(DOZE, START, smooth(t / 0.17)) : mix(START, EY_STAND, smooth((t - 0.2) / 0.23)));
/** THROWN: flung back with its tentacles streaming after it, its eye wide; it strikes the floor, its eye bursts, and it lies the heap it always dies to. */
const FLUNG: EyPose = { ...EY_STAND, body: [-3, 0, 17], pitch: -30, roll: 10, lid: 0, slit: 0.07, flare: 2, scowl: 0, swell: 1.1, legs: legs(17, 1.3, 13, 13), arms: arms({ yaw: 40, rise: 30, coil: 0.5 }) };
const HIT = 0.36;
const fly = (t: number): EyPose => (t < 0.08 ? mix(EY_STAND, FLUNG, smooth(t / 0.08)) : t < HIT ? { ...FLUNG, body: [-3, 0, 17 - 13 * ((t - 0.08) / (HIT - 0.08)) ** 2], roll: 10 + 14 * ((t - 0.08) / (HIT - 0.08)) } : mix({ ...FLUNG, body: [-3, 0, 1], roll: 20, burst: smooth((t - HIT) / 0.07) }, poseAt(EY_CLIPS.die, 1.8), smooth((t - HIT) / 0.34)));
const CLIPS: Record<string, EyClip> = {
  ...EY_CLIPS,
  doze: { long: 1, frames: 1, fps: 1, fn: () => DOZE },
  wake: { long: 13 / 30, frames: 13, fps: 30, fn: wake },
  fly: { long: 25 / 30, frames: 25, fps: 30, fn: fly, splash: [[HIT, 'gush']] },
};

export function picture(which: string, i: number, side: number): Picture {
  const c = CLIPS[which], t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps), Q = poseAt(c, t), P: Painted = paintEyespawn(Q, 45 + SIDES[side], EY_CANVAS, which !== 'die' && which !== 'fly');
  const { w, h } = P, out = new Uint8Array(w * h), shines: Shine[] = [];
  // (0 on the floor, under all; 1 where it stands nearer than the figure there; 2 over all)
  const put = (p: V3, s: Stuff, tone: number, size = 1, how: 0 | 1 | 2 = 1): void => {
    const q = P.at(p), X = Math.round(q[0] - (size - 1) / 2), Y = Math.round(q[1] - (size - 1) / 2), n = P.near(p);
    for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) {
      const x = X + a, y = Y + b, k = y * w + x;
      if (x < 0 || y < 0 || x >= w || y >= h || (how === 0 && P.d[k]) || (how === 1 && P.d[k] && P.z[k] !== -Infinity && n < P.z[k] - 0.5)) continue;
      out[k] = inkOf(s, tone);
    }
  };
  // --- under it ---
  const G = GAZE, x0 = G.near * TILE3, x1 = G.reach * TILE3, far = c.gaze ? beamFar(t) : -1, ran = !c.gaze ? 0 : far >= 0 ? far * TILE3 : t >= G.beam[1] ? x1 : 0, cool = c.gaze && t > G.beam[1] ? c01((t - G.beam[1]) / (G.clear - G.beam[1])) : 0;
  if (c.gaze && t > G.warn[0] && t < G.beam[0]) {
    // THE WARNING: a crack of its light creeping along the floor where it will burn, pink to gold as it comes
    const k = (t - G.warn[0]) / (G.beam[0] - G.warn[0]), f = Math.floor(t * 20);
    for (let x = x0; x <= x1; x += 0.5) {
      const gone = hash(Math.floor(x / 2.4), f, 916) > 0.5 + 0.5 * k, y = 1.1 * Math.sin(x * 0.31) + 0.7 * Math.sin(x * 0.83 + 1);
      if (gone) continue;
      put([x, y, 0], 'flame', 1.6 + 3.2 * k + hash(Math.floor(x / 3), f, 4), 1, 0);
      if (k > 0.4) for (const e of [-1.5, 1.5]) if (hash(Math.floor(x / 2), e, 21) > 0.45) put([x, y + e, 0], 'flame', 0.6 + 1.6 * k, 1, 0);
    }
  }
  if (ran > x0) for (let x = x0; x <= ran; x += 0.5) for (let y = -4; y <= 4; y += 0.5) {
    // THE BURNT LINE: the floor scorched black, torn at its edge, its heart still glowing, then only embers
    const mid = 1.1 * Math.sin(x * 0.31) + 0.7 * Math.sin(x * 0.83 + 1), e = Math.abs(y - mid * 0.5) / (2.3 + 1.2 * hash(Math.floor(x / 2), Math.floor(y > 0 ? 1 : 0), 917));
    if (e > 1 || (cool > 0.35 && hash(Math.floor(x / 1.5), Math.floor(y / 1.5), 5) < (cool - 0.35) * 1.6)) continue;
    const hot = x > ran - 12 && !cool, glow = hash(Math.floor(x / 1.7), Math.floor(t * 12) + Math.floor(y), 918);
    if (e < 0.55 && glow > 0.1 + 0.95 * cool) put([x, y, 0], 'flame', hot ? 6 - 2.4 * e : 4.4 - 3.2 * e - 2.6 * cool - glow, 1, 0); else put([x, y, 0], 'char', 0.4 + 2 * hash(Math.floor(x), Math.floor(y), 3), 1, 0);
  }
  for (const [at, what] of c.splash ?? []) if (what === 'gush' && t >= at + 0.08) {
    // (its eye's gush pooled before it: pale jelly, the dark of it running through)
    const k = smooth((t - at - 0.08) / 0.6);
    for (let f = -4; f <= 31; f += 0.5) for (let l = -18; l <= 18; l += 0.5) {
      const a = Math.atan2(l, f - 13), r = Math.hypot((f - 13) / (15 * k + 0.5), l / (13 * k + 0.5)), edge = 1 + 0.18 * Math.sin(a * 5 + 1.3) + 0.1 * Math.sin(a * 11);
      if (r > edge) continue;
      const run = Math.sin(f * 0.45 + 2.2 * Math.sin(l * 0.28)) + 0.5 * Math.sin(l * 0.7 + f * 0.2);
      if (r > edge - 0.1) put([f, l, 0], 'white', 2.3, 1, 0); else if (run > 1.02) put([f, l, 0], 'gore', 1.6 + 1.2 * (run - 1), 1, 0); else put([f, l, 0], 'white', 4.2 + 0.9 * run - (l + f * 0.3 > 8 ? 1 : 0), 1, 0);
    }
  }
  for (let k = 0; k < P.d.length; k++) if (P.d[k]) out[k] = P.d[k];
  // --- its lash: a sheet of bog water torn along the way it went, thick and bright behind the arm, tattered at its tail ---
  for (const [a, b] of c.strikes ?? []) {
    if (t <= a + 0.01 || t > b + 0.1) continue;
    const from = Math.max(a, t - 0.115), to = Math.min(t, b), fade = c01((t - b) / 0.1);
    if (to <= from) continue;
    const S = Array.from({ length: 17 }, (_, n) => armSpine(poseAt(c, from + ((to - from) * n) / 16), 0));
    for (let u = 0; u <= 1; u += 0.0035) {
      const q = u * 16, n = Math.min(15, Math.floor(q)), A = S[n], B = S[n + 1];
      for (let v = 0.42; v <= 1.12; v += 0.012) {
        // (strings of it, each let go at its own time: the outermost longest; between them the air)
        const lane = Math.floor(v * 24 + 1.1 * Math.sin(u * 7)), torn = hash(lane, 7, 3), old = 1 - u, drop = hash(Math.floor(u * 26 + torn * 9), lane, 6);
        if (old > 0.32 + 0.95 * v * (0.45 + 0.75 * torn) - fade * 0.8 || v < 0.44 + 0.3 * old || drop < 0.05 + 0.6 * old * (1.15 - v) + 0.3 * fade) continue;
        const beyond = Math.max(0, v - 1), e0 = mix3(along(A, Math.min(1, v)), along(B, Math.min(1, v)), q - n), e1 = mix3(along(A, 0.8), along(B, 0.8), q - n), p: V3 = [e0[0] + (e0[0] - e1[0]) * beyond * 4, e0[1] + (e0[1] - e1[1]) * beyond * 4, e0[2]], xy = P.at(p), k = Math.round(xy[1]) * w + Math.round(xy[0]);
        // (never over the arm that throws it)
        if (u > 0.72 && P.d[k]) continue;
        put(p, 'spray', (v > 0.98 ? 6.9 : v > 0.84 ? 5.6 : 1.9 + 2.6 * v) - 2 * old + (torn > 0.72 ? 1.6 : torn < 0.3 ? -0.9 : 0));
      }
    }
    for (let n = 0; n < 16; n++) {
      const tg = from + (to - from) * hash(n, 1, 8), age = t - tg, tip = along(armSpine(poseAt(c, tg), 0), 0.85 + 0.15 * hash(n, 2, 8)), nx = along(armSpine(poseAt(c, tg + 0.01), 0), 1), was = along(armSpine(poseAt(c, tg - 0.01), 0), 1);
      const go: V3 = [(nx[0] - was[0]) * 9, (nx[1] - was[1]) * 9, 10 + 26 * hash(n, 3, 8)];
      put([tip[0] + go[0] * age, tip[1] + go[1] * age, Math.max(0, tip[2] + go[2] * age - 110 * age * age)], 'spray', 4 + 2.9 * hash(n, 4, 8), n % 4 ? 1 : 2);
    }
  }
  // --- the fen dripping off it ---
  if (Q.slack < 0.5) [Q.legs[0].tip, Q.legs[1].tip, Q.legs[3].tip, Q.legs[4].tip].forEach((tip, n) => {
    const ph = fr(t / 1.2 + n * 0.27), from: V3 = [tip[0] * 0.42, tip[1] * 0.42, 21 * Q.size], z = from[2] - ph * ph * 44;
    if (z > 0) { put([from[0], from[1], z], 'slime', 5); put([from[0], from[1], z + 1.2], 'slime', 3); } else if (z > -9) for (const e of [-1.6, 1.6]) put([from[0] + e, from[1] + e * 0.6, 0.6], 'slime', 3, 1, 0);
  });
  // --- its gaze ---
  if (c.gaze && t > G.warn[0] && t < G.beam[0]) for (let n = 0; n < 12; n++) {
    const v = fr(t * 2.2 + n / 12), e = P.iris, a: V3 = [e[0] + Math.cos(n * 2.3) * 20, e[1] + Math.sin(n * 2.3) * 20, e[2] + Math.sin(n * 1.7) * 12];
    put(mix3(a, e, v * v), 'flame', 2 + 4.5 * v, v > 0.25 && v < 0.7 && n % 3 === 0 ? 2 : 1);
  }
  if (ran > x0 && cool < 0.75) for (let x = x0; x <= ran; x += 1.1) {
    if (hash(Math.floor(x), 1, 919) < 0.5) continue;
    const life = fr(t * 3 + hash(Math.floor(x), 2, 919)), top = (4 + 9 * hash(Math.floor(x), 4, 919)) * (1 - cool);
    for (let u = 0; u < life * top; u += 0.8) put([x, (hash(Math.floor(x), 3, 919) - 0.5) * 3 + Math.sin(u * 0.8 + t * 9) * 0.6, u], 'flame', 6 - 4.4 * (u / top) - life, u < top * 0.3 ? 2 : 1);
  }
  if (far >= 0) {
    // ITS BEAM: white at its heart, gold about it, torn to pink at its edge; it widens to where it strikes; grit and sparks fly off the floor there
    const hit: V3 = [far * TILE3, 0, 0], e = P.iris, a = P.at(e), b = P.at(hit), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, f = Math.floor(t * 30);
    for (let s = 0; s <= L; s += 0.5) {
      const k = s / L, p = mix3(e, hit, k), n = P.near(p), wide = 2.1 + 2.6 * k + 0.9 * Math.sin(s * 0.5 - f * 2.1);
      for (let o = -wide - 1.5; o <= wide + 1.5; o += 0.5) {
        const X = Math.round(a[0] + (b[0] - a[0]) * k + nx * o), Y = Math.round(a[1] + (b[1] - a[1]) * k + ny * o), m = Y * w + X, r = Math.abs(o) / wide;
        if (X < 0 || Y < 0 || X >= w || Y >= h || (P.d[m] && P.z[m] !== -Infinity && n < P.z[m] - 1.5)) continue;
        if (r > 0.95 && hash(Math.floor(s / 3), Math.sign(o) + f, 921) > 0.5) continue;
        out[m] = inkOf('flame', r < 0.36 ? 6 : r < 0.6 ? 5 : r < 0.8 ? 4 : r < 1 ? 3 : 2);
      }
    }
    for (let n = 0; n < 18; n++) { const v = fr(t * 4 + n / 18), p: V3 = [hit[0] + (hash(n, 1, 923) - 0.5) * 24 * v, hit[1] + (hash(n, 2, 923) - 0.5) * 24 * v, 2 + 20 * v - 20 * v * v]; put(p, n % 3 ? 'flame' : 'char', n % 3 ? 6 - 4 * v : 3, n % 4 ? 1 : 2, 2); }
    shines.push({ x: b[0], y: b[1], r: 14, color: '#ffb070', a: 0.5 }, { x: a[0], y: a[1], r: 9, color: '#ffe490', a: 0.5 });
  } else if (Q.dark < 0.6 && Q.lid < 0.9) { const p = P.at(P.iris); shines.push({ x: p[0], y: p[1], r: 5 + 2 * Q.flare, color: '#ffb070', a: Math.min(0.6, 0.22 * Q.flare) * (1 - Q.dark) }); }
  // --- what is flung off it ---
  for (const [at, what] of c.splash ?? []) {
    const a = t - at;
    if (a < 0 || a > 0.6) continue;
    for (let n = 0; n < (what === 'gush' ? 84 : 26); n++) {
      const ang = hash(n, 2, at * 10) * TAU, sp = (what === 'gush' ? 20 : 12) + hash(n, 3, at * 10) * 24, up = 6 + hash(n, 4, at * 10) * 20, s: Stuff = what === 'slime' ? 'slime' : n % 5 === 0 ? 'gore' : what === 'gush' ? 'white' : 'vein';
      const p: V3 = [P.iris[0] + (Math.cos(ang) + (what === 'gush' ? 0.6 : 0)) * sp * a, P.iris[1] + Math.sin(ang) * sp * a, Math.max(0, P.iris[2] + up * a - 70 * a * a)];
      put(p, s, 3.4 + 3.4 * hash(n, 5, 1), n % 3 === 0 ? 2 : 1);
    }
  }
  return { w, h, d: out, shines };
}

/** As the bake takes it (tools/godot_bake_mountain2.ts): from its floor point. */
const HOLD: Record<string, (f: number) => number> = {
  idle: steps([0, 2]), attack: steps([0, 4], [12, 1], [19, 4]), die: steps([0, 2], [8, 1], [15, 3], [27, 9]), reel: steps([0, 1], [3, 2]), gaze: steps([0, 4], [28, 2], [34, 4], [50, 5]), hatch: steps([0, 3], [6, 3], [24, 5]), wake: steps([0, 3]), fly: steps([0, 3], [11, 1], [14, 3], [20, 4]),
};
export const SPAWN: Record<string, Clip> = Object.fromEntries(Object.entries(CLIPS).map(([l, c]) => [l, {
  frames: c.frames, fps: c.fps, hold: HOLD[l], draw: () => new Body(),
  pic: (f: number, s: number) => { const p = picture(l, f, s); return { w: p.w, h: p.h, x: -EY_CANVAS.ax, y: -EY_CANVAS.ay, d: p.d, shines: p.shines.map((e) => ({ ...e, x: Math.round(e.x - EY_CANVAS.ax), y: Math.round(e.y - EY_CANVAS.ay), r: Math.round(e.r) })) }; },
}]));
export const SPAWN_LOOKS = looks() as unknown as Entry[][];
