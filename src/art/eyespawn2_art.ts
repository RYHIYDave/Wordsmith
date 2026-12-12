// THE EYESPAWN REDRAWN: ITS PICTURES (its sculpt, art/eyespawn2_sculpt.ts, at its moves' poses, art/eyespawn2_moves.ts), from each of
// its FOUR SIDES each truly turned (the art rulebook's Monsters 9): the slime of the fen dripping off it; its iris's gold light; ITS
// GOLD GAZE painted with it (spawn.gd: “its gaze's warning, its beam and the line it burns are painted with it (its own pictures, list
// `gaze`): nothing more is drawn”): a line of light flickering on the floor along its forward where it will burn, from 0.4 tiles to
// 2.6 (the game's line: its forward is the way its picture faces, spawn.gd picture_way), its beam from its iris to the floor, its
// point running out along the line as the game's does (beam_far), the line burnt behind it, flames licking up off it, fading; a smear
// through its lash (Movement 9); ichor where it is struck, its eye's gush as it bursts, slime as it hatches (Hits 4: what flies off it
// is its own). Nothing cyan.
import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import { FLAME } from './mkit';
import { EY_CANVAS, SCLERA, TILE3, VEIN, armSpine, sculptEyespawn } from './eyespawn2_sculpt';
import type { EyDrawn } from './eyespawn2_sculpt';
import { EY_CLIPS, GAZE, beamFar, poseAt } from './eyespawn2_moves';
import { MIST, ghost, smear } from './f9_bosses_paint';
import type { V3 } from './skeleton';

export const EY_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];
export const EY_AURA: Light = { x: EY_CANVAS.ax, y: EY_CANVAS.ay - 30, r: 30, color: '#ff3a78', a: 0.1 };

const TAU = Math.PI * 2;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const fr = (v: number): number => v - Math.floor(v);
const smoothK = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Slime of the fen: grey-green, wet. */
const SLIME = ['#1c2a1e', '#344a36', '#557058', '#7e987c', '#b4c8a8'] as const;
/** What gushes out of its eye as it bursts: its pale jelly, its dark ichor. */
const GUSH = ['#e2dab4', '#c2b88e', '#8a8058', VEIN[1], VEIN[0]] as const;

function put(px: Px, x: number, y: number, col: string): void {
  const X = Math.round(x);
  const Y = Math.round(y);
  if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) return;
  const i = (Y * px.w + X) * 4;
  px.d[i] = parseInt(col.slice(1, 3), 16);
  px.d[i + 1] = parseInt(col.slice(3, 5), 16);
  px.d[i + 2] = parseInt(col.slice(5, 7), 16);
  px.d[i + 3] = 255;
}
function blob(px: Px, x: number, y: number, col: string, w: number): void {
  for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(px, x + a - (w >> 1), y + b - (w >> 1), col);
}
function over(dst: Px, src: Px): void {
  for (let i = 0; i < src.d.length; i += 4) {
    if (!src.d[i + 3]) continue;
    for (let q = 0; q < 4; q++) dst.d[i + q] = src.d[i + q];
  }
}
const yawOf = (v: number): number => 45 + EY_SIDES[v].turn;

/** A point of it painted where it is seen: over its figure only where it stands nearer than its figure there. */
function seenPut(px: Px, d: EyDrawn, p: V3, col: string, w: number, pr: (p: V3) => readonly number[], nearOf: (p: V3) => number): void {
  const q = pr(p);
  const X = Math.round(q[0]);
  const Y = Math.round(q[1]);
  if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) return;
  const z = d.z[Y * px.w + X];
  if (z !== -Infinity && nearOf(p) < z - 1.5) return;
  blob(px, q[0], q[1], col, w);
}

/** ITS GOLD GAZE: under it, the warning and the burnt line on the floor; over it, its beam, flames off the line, sparks. */
function gazeMarks(out: Px, d: EyDrawn, t: number, pr: (p: V3) => readonly number[], nearOf: (p: V3) => number, lights: Light[], under: boolean): void {
  const G = GAZE;
  const x0 = G.near * TILE3;
  const x1 = G.reach * TILE3;
  if (under) {
    // THE WARNING: a line of light flickering on the floor where it will burn, pink to gold as it comes
    if (t > G.warn[0] && t < G.beam[0]) {
      const k = (t - G.warn[0]) / (G.beam[0] - G.warn[0]);
      const flick = hash(Math.floor(t * 20), 1, 915);
      for (let x = x0; x <= x1; x += 0.7) {
        if (hash(Math.floor(x * 2), Math.floor(t * 20), 916) > 0.5 + 0.48 * k) continue;
        const w = 0.5 * Math.sin(x * 0.7 + t * 9);
        const c = k > 0.6 && flick > 0.3 ? FLAME[3] : k > 0.3 ? FLAME[2] : FLAME[1];
        const q = pr([x, w, 0]);
        put(out, q[0], q[1], c);
        if (k > 0.45 && hash(Math.floor(x * 2), 3, 916) > 0.55) {
          const r = pr([x, w + (hash(Math.floor(x * 2), 4, 916) > 0.5 ? 1.8 : -1.8), 0]);
          put(out, r[0], r[1], FLAME[1]);
        }
      }
    }
    // THE BURNT LINE: scorched where its beam has run, embers glowing in it; fading by its end
    const far = beamFar(t);
    const ran = far >= 0 ? far * TILE3 : t >= G.beam[1] ? x1 : 0;
    if (ran > x0) {
      const cool = t > G.beam[1] ? clamp01((t - G.beam[1]) / (G.clear - G.beam[1])) : 0;
      for (let x = x0; x <= ran; x += 0.7) {
        for (const y of [-2.4, -1.2, 0, 1.2, 2.4]) {
          const h = hash(Math.floor(x * 3), y + 3, 917);
          if (h < cool || (Math.abs(y) > 2 && h < 0.5)) continue;
          const hot = x > ran - 9 && !cool;
          const glow = hash(Math.floor(x * 3), Math.floor(t * 12) + y, 918);
          const q = pr([x, y + 0.5 * Math.sin(x * 0.5), 0]);
          put(out, q[0], q[1], hot ? FLAME[4] : glow > 0.72 - 0.5 * cool ? '#1a1012' : glow > 0.4 ? FLAME[1] : FLAME[2]);
        }
      }
    }
    return;
  }
  const iris = d.iris;
  // (the warning: sparks drawn into its iris)
  if (t > G.warn[0] && t < G.beam[0]) {
    for (let i = 0; i < 12; i++) {
      const v = fr(t * 2.2 + i / 12);
      const from: V3 = [iris[0] + Math.cos(i * 2.3) * 20, iris[1] + Math.sin(i * 2.3) * 20, iris[2] + Math.sin(i * 1.7) * 12];
      const p: V3 = [from[0] + (iris[0] - from[0]) * v * v, from[1] + (iris[1] - from[1]) * v * v, from[2] + (iris[2] - from[2]) * v * v];
      seenPut(out, d, p, v > 0.6 ? FLAME[4] : FLAME[2], 1, pr, nearOf);
    }
  }
  const far = beamFar(t);
  const ran = far >= 0 ? far * TILE3 : t >= G.beam[1] ? x1 : 0;
  // (flames licking up off the burnt line)
  if (ran > x0) {
    const cool = t > G.beam[1] ? clamp01((t - G.beam[1]) / (G.clear - G.beam[1])) : 0;
    for (let x = x0; x <= ran; x += 1.4) {
      if (hash(Math.floor(x), 1, 919) < 0.45 || cool > 0.75) continue;
      const life = fr(t * 3 + hash(Math.floor(x), 2, 919));
      const p: V3 = [x, (hash(Math.floor(x), 3, 919) - 0.5) * 3, 1 + 9 * life * (1 - cool)];
      seenPut(out, d, p, life < 0.35 ? FLAME[4] : life < 0.7 ? FLAME[3] : FLAME[1], life < 0.3 ? 2 : 1, pr, nearOf);
    }
  }
  // ITS BEAM: from its iris to where it strikes, a white-gold core in a burning sheath; sparks and grit flung where it strikes
  if (far >= 0) {
    const hit: V3 = [far * TILE3, 0, 0];
    const dv: V3 = [hit[0] - iris[0], hit[1] - iris[1], hit[2] - iris[2]];
    const n = Math.ceil(Math.hypot(dv[0], dv[1], dv[2]) / 0.5);
    const a = pr(iris);
    const b = pr(hit);
    // (its sheath across the picture: square to the beam as the eye sees it)
    const sx = -(b[1] - a[1]);
    const sy = b[0] - a[0];
    const sl = Math.hypot(sx, sy) || 1;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const p: V3 = [iris[0] + dv[0] * k, iris[1] + dv[1] * k, iris[2] + dv[2] * k];
      const q = pr(p);
      const X = Math.round(q[0]);
      const Y = Math.round(q[1]);
      if (X >= 0 && Y >= 0 && X < out.w && Y < out.h) {
        const z = d.z[Y * out.w + X];
        if (z !== -Infinity && nearOf(p) < z - 1.5) continue;
      }
      const w = 1 + 1.6 * k;
      for (let o = -w - 1; o <= w + 1; o += 0.5) {
        const x = q[0] + (sx / sl) * o;
        const y = q[1] + (sy / sl) * o;
        const ao = Math.abs(o);
        const flick = hash(i, Math.floor(o * 2) + Math.floor(t * 30), 921);
        put(out, x, y, ao < 0.8 ? '#fff6d8' : ao < w ? FLAME[4] : flick > 0.5 ? FLAME[3] : FLAME[2]);
      }
    }
    for (let i = 0; i < 12; i++) {
      const v = fr(t * 4 + i / 12);
      const p: V3 = [hit[0] + (hash(i, 1, 923) - 0.5) * 16 * v, hit[1] + (hash(i, 2, 923) - 0.5) * 16 * v, 2 + 14 * v - 16 * v * v];
      const q = pr(p);
      blob(out, q[0], q[1], i % 3 ? FLAME[3] : '#3a3846', i % 4 ? 1 : 2);
    }
    const qh = pr(hit);
    lights.push({ x: qh[0], y: qh[1], r: 14, color: FLAME[3], a: 0.5 });
    lights.push({ x: a[0], y: a[1], r: 9, color: FLAME[4], a: 0.5 });
  }
}

export function eyPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const c = EY_CLIPS[which];
  const t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps);
  const yaw = yawOf(v);
  const Q = poseAt(c, t);
  const d = sculptEyespawn('front', Q, yaw);
  const pr = (p: V3): readonly number[] => d.at(p);
  const nearOf = (p: V3): number => {
    // (the stage's own nearness, of a point in its own lengths: found by the picture's turn, the same as its figure's)
    const a = (yaw * Math.PI) / 180;
    const F0: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0];
    const L0: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
    const F: V3 = [F0[0] * Math.cos(a) + L0[0] * Math.sin(a), F0[1] * Math.cos(a) + L0[1] * Math.sin(a), 0];
    const L: V3 = [-F0[0] * Math.sin(a) + L0[0] * Math.cos(a), -F0[1] * Math.sin(a) + L0[1] * Math.cos(a), 0];
    return d.st.near([F[0] * p[0] + L[0] * p[1], F[1] * p[0] + L[1] * p[1], p[2]]);
  };
  const out = new Px(d.px.w, d.px.h);
  const lights: Light[] = [];
  // (its iris's gold light)
  if (Q.dark < 0.6 && Q.lid < 0.9) {
    const p = pr(d.iris);
    lights.push({ x: p[0], y: p[1], r: 5 + 2 * Q.flare, color: FLAME[3], a: Math.min(0.6, 0.22 * Q.flare) * (1 - Q.dark) });
  }
  if (c.gaze) gazeMarks(out, d, t, pr, nearOf, lights, true);
  // (its eye's gush pooled on the floor before it, spreading, pale jelly marbled with dark ichor)
  for (const [at, what] of c.splash ?? []) {
    if (what !== 'gush' || t < at + 0.08) continue;
    const k = smoothK((t - at - 0.08) / 0.6);
    const cf = 13;
    for (let f = -4; f <= 30; f += 0.6) {
      for (let l = -18; l <= 18; l += 0.6) {
        const r = Math.hypot((f - cf) / (15 * k + 0.5), l / (13 * k + 0.5));
        const edge = 1 + 0.18 * Math.sin(Math.atan2(l, f - cf) * 5 + 1.3) + 0.1 * Math.sin(Math.atan2(l, f - cf) * 11);
        if (r > edge) continue;
        const q = pr([f, l, 0]);
        const n = hash(Math.floor(f * 0.7), Math.floor(l * 0.7), 931);
        put(out, q[0], q[1], r > edge - 0.12 ? GUSH[2] : n > 0.72 ? GUSH[3] : n > 0.55 ? GUSH[4] : n > 0.2 ? GUSH[1] : GUSH[0]);
      }
    }
  }
  // (its lash: after-images and a smear along its arm's tip)
  for (const [a, b] of c.strikes ?? []) {
    if (t < a - 1e-6 || t > b + 0.05) continue;
    for (const [dt, k] of [[0.05, 0.4], [0.025, 0.7]] as const) {
      const tg = Math.max(a, t - dt);
      if (tg >= t - 1e-6) continue;
      ghost(out, sculptEyespawn('front', poseAt(c, tg), yaw).px, MIST, k, 300 + Math.round(tg * 100));
    }
    const path: (readonly number[])[] = [];
    const inner: (readonly number[])[] = [];
    for (let n = 0; n <= 10; n++) {
      const tg = a + ((Math.min(t, b) - a) * n) / 10;
      const sp = armSpine(poseAt(c, tg), 0);
      path.push(pr(sp[sp.length - 1]));
      inner.push(pr(sp[Math.floor(sp.length * 0.6)]));
    }
    if (t - a > 0.01) smear(out, path, 3, MIST, 1, inner);
  }
  over(out, d.px);
  // SLIME DRIPPING off its weed and its tentacles: drops falling and splashing
  if (Q.slack < 0.5) {
    d.drips.forEach((p, n) => {
      const ph = fr(t / 0.9 + hash(n, 1, 3));
      if (hash(n, Math.floor(t / 0.9 + hash(n, 1, 3)), 5) < 0.5) return;
      const fall = Math.min(p[2], ph * ph * 40);
      const q = pr([p[0], p[1], p[2] - fall]);
      put(out, q[0], q[1], SLIME[ph < 0.25 ? 4 : 3]);
      if (ph < 0.6) put(out, q[0], q[1] - 1, SLIME[2]);
    });
  }
  if (c.gaze) gazeMarks(out, d, t, pr, nearOf, lights, false);
  // WHAT IS FLUNG OFF IT: ichor as it is struck; its eye's gush as it bursts; slime as it hatches
  for (const [at, what] of c.splash ?? []) {
    const a = t - at;
    if (a < 0 || a > 0.6) continue;
    const from = d.iris;
    const ramp = what === 'gush' ? GUSH : what === 'slime' ? SLIME : [VEIN[0], VEIN[1], VEIN[2], VEIN[3], SCLERA[2]];
    const N = what === 'gush' ? 70 : 26;
    for (let n = 0; n < N; n++) {
      const ang = hash(n, 2, at * 10) * TAU;
      const fwd = what === 'gush' ? 0.6 : 0;
      const sp = (what === 'gush' ? 18 : 12) + hash(n, 3, at * 10) * 22;
      const up = 6 + hash(n, 4, at * 10) * 18;
      const f = from[0] + (Math.cos(ang) + fwd) * sp * a;
      const l = from[1] + Math.sin(ang) * sp * a;
      const u = Math.max(0, from[2] + up * a - 70 * a * a);
      const q = pr([f, l, u]);
      blob(out, q[0], q[1], u <= 0.01 ? ramp[1] : ramp[[0, 2, 4][n % 3]], n % 3 === 0 ? 2 : 1);
    }
  }
  return { px: out, lights };
}

export function eySprite(which: string, i: number, v: number): Sprite {
  const f = eyPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, EY_AURA, EY_CANVAS.ax, EY_CANVAS.ay);
}
