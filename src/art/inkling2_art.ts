// THE INKLING REDRAWN: ITS PICTURES (its sculpt, art/inkling2_sculpt.ts, at its moves' poses, art/inkling2_moves.ts), from each of its
// FOUR SIDES each truly turned (the art rulebook's Monsters 9): ink forever dripping off its chin and its claws; ink flung where its
// claws strike, where it is struck and as it bursts (Hits 4: what flies off it is its own, ink); a smear through its rake (Movement 9);
// its eyes' light. Nothing cyan.
import { BODY_ONLY } from './body_only';
import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import { FLAME } from './mkit';
import { IK_CANVAS, INKR, armsOf, sculptInkling } from './inkling2_sculpt';
import { IK_CLIPS, poseAt } from './inkling2_moves';
import { MIST, ghost, smear } from './f9_bosses_paint';

export const IK_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];
export const IK_AURA: Light = { x: IK_CANVAS.ax, y: IK_CANVAS.ay - 20, r: 22, color: '#ff3a78', a: 0.12 };
export const IK_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'melt', 'rise'] as const;

const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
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
function over(dst: Px, src: Px): void {
  for (let i = 0; i < src.d.length; i += 4) {
    if (!src.d[i + 3]) continue;
    for (let q = 0; q < 4; q++) dst.d[i + q] = src.d[i + q];
  }
}
const yawOf = (v: number): number => 45 + IK_SIDES[v].turn;

export function ikPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const c = IK_CLIPS[which];
  const t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps);
  const yaw = yawOf(v);
  const Q = poseAt(c, t);
  const d = sculptInkling('front', Q, yaw);
  const pr = (f: number, l: number, u: number): readonly number[] => d.at([f, l, u]);
  const out = new Px(d.px.w, d.px.h);
  const lights: Light[] = [];
  if (BODY_ONLY.on) return { px: d.px, lights };
  if (Q.eyes > 0.3) for (const e of d.eyes) {
    const p = d.at(e);
    lights.push({ x: p[0], y: p[1], r: 3.5, color: FLAME[2], a: Math.min(0.5, 0.32 * Q.eyes) });
  }
  // (its stain, dried, at the last of its death)
  for (const [a, b] of c.strikes ?? []) {
    if (t < a - 1e-6 || t > b + 0.034) continue;
    for (const [dt, k] of [[0.033, 0.45], [0.017, 0.7]] as const) {
      const tg = Math.max(a, t - dt);
      if (tg >= t - 1e-6) continue;
      ghost(out, sculptInkling('front', poseAt(c, tg), yaw).px, MIST, k, 300 + Math.round(tg * 100));
    }
    for (const s of [1, -1] as const) {
      const path: (readonly number[])[] = [];
      for (let n = 0; n <= 8; n++) {
        const tg = a + ((Math.min(t, b) - a) * n) / 8;
        const h = armsOf(poseAt(c, tg))[s].hand;
        path.push(pr(h[0], h[1], h[2]));
      }
      if (t - a > 0.01) smear(out, path, 3, MIST, 1);
    }
  }
  over(out, d.px);
  // INK DRIPPING off its chin and its claws: drops falling and splashing
  if (Q.melt < 0.6) {
    d.drips.forEach((p, n) => {
      const ph = ((t / 0.7 + hash(n, 1, 3)) % 1 + 1) % 1;
      if (hash(n, Math.floor(t / 0.7 + hash(n, 1, 3)), 5) < 0.45) return;
      const fall = Math.min(p[2], ph * ph * 30);
      const q = pr(p[0], p[1], p[2] - fall);
      put(out, q[0], q[1], INKR[ph < 0.2 ? 3 : 2]);
      if (ph < 0.6) put(out, q[0], q[1] - 1, INKR[1]);
    });
  }
  // INK FLUNG: where its claws strike the floor, where it is struck, as it bursts
  for (const at of c.splash ?? []) {
    const a = t - at;
    if (a < 0 || a > 0.45) continue;
    const from = which === 'attack' ? (() => {
      const h = armsOf(poseAt(c, at))[1].hand;
      return [h[0], 0, 1] as const;
    })() : ([2, 0, 18] as const);
    for (let n = 0; n < 22; n++) {
      const ang = hash(n, 2, at * 10) * Math.PI * 2;
      const sp = 14 + hash(n, 3, at * 10) * 18;
      const up = 10 + hash(n, 4, at * 10) * 16;
      const f = from[0] + Math.cos(ang) * sp * a;
      const l = from[1] + Math.sin(ang) * sp * a;
      const u = Math.max(0, from[2] + up * a - 60 * a * a);
      const q = pr(f, l, u);
      put(out, q[0], q[1], u <= 0.01 ? INKR[1] : INKR[n % 2 ? 3 : 2]);
    }
  }
  return { px: out, lights };
}

export function ikSprite(which: string, i: number, v: number): Sprite {
  const f = ikPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, IK_AURA, IK_CANVAS.ax, IK_CANVAS.ay);
}
