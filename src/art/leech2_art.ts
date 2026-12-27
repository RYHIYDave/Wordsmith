// THE BOG LEECH REDRAWN: ITS PICTURES (its sculpt, art/leech2_sculpt.ts, at its moves' poses, art/leech2_moves.ts), from each of its
// FOUR SIDES each truly turned (the art rulebook's Monsters 9): its eyes' light; a smear through its spring (Movement 9); a few drops
// where its mouth clamps on; mud thrown up as it drops off fat; a little of the blood it drank let out as it dies (Hits 1: a splash,
// then gone). Nothing cyan.
import { BODY_ONLY } from './body_only';
import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import { FLAME } from './mkit';
import { LC_CANVAS, sculptLeech } from './leech2_sculpt';
import { LC_CLIPS, poseAt } from './leech2_moves';
import { MIST, dust, ghost, smear } from './f9_bosses_paint';

export const LC_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];
export const LC_AURA: Light = { x: LC_CANVAS.ax, y: LC_CANVAS.ay - 6, r: 20, color: '#ff3a78', a: 0.1 };
export const LC_LISTS = ['idle', 'walk', 'attack', 'die', 'reel'] as const;

const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const BLOOD = ['#3a0610', '#5e0c18', '#861420', '#a8202a'];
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
const yawOf = (v: number): number => 45 + LC_SIDES[v].turn;

export function lcPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const c = LC_CLIPS[which];
  const t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps);
  const yaw = yawOf(v);
  const Q = poseAt(c, t);
  const d = sculptLeech('front', Q, yaw);
  const pr = (f: number, l: number, u: number): readonly number[] => d.at([f, l, u]);
  const out = new Px(d.px.w, d.px.h);
  const lights: Light[] = [];
  if (BODY_ONLY.on) return { px: d.px, lights };
  if (Q.eyes > 0.3) {
    const e = d.at(d.eyes[2]);
    lights.push({ x: e[0], y: e[1], r: 4, color: FLAME[2], a: 0.25 });
  }
  // (under it: mud thrown up as it drops off; its blood let out on the ground as it dies, a small stain)
  if (c.drop !== undefined) dust(out, pr, 10, 0, (t - c.drop + 0.02) / 0.4, 83, 6, 16);
  if (c.bleed !== undefined && t > c.bleed) {
    const k = Math.min(1, (t - c.bleed) / 0.35);
    for (let n = 0; n < 40; n++) {
      const a = hash(n, 1, 7) * Math.PI * 2;
      const r = Math.sqrt(hash(n, 2, 7)) * 7 * k;
      const p = pr(2 + Math.cos(a) * r, Math.sin(a) * r * 1.3, 0);
      put(out, p[0], p[1], BLOOD[n % 3]);
    }
  }
  for (const [a, b] of c.strikes ?? []) {
    if (t < a - 1e-6 || t > b + 0.034) continue;
    for (const [dt, k] of [[0.033, 0.45], [0.017, 0.7]] as const) {
      const tg = Math.max(a, t - dt);
      if (tg >= t - 1e-6) continue;
      ghost(out, sculptLeech('front', poseAt(c, tg), yaw).px, MIST, k, 300 + Math.round(tg * 100));
    }
    const path: (readonly number[])[] = [];
    for (let s = 0; s <= 8; s++) {
      const tg = a + ((Math.min(t, b) - a) * s) / 8;
      const h = sculptLeech('front', poseAt(c, tg), yaw).head;
      path.push(pr(h[0], h[1], h[2]));
    }
    if (t - a > 0.01) smear(out, path, 3, MIST, 1);
  }
  over(out, d.px);
  // (a few drops where its mouth clamps on)
  if (c.bite !== undefined && t >= c.bite && t < c.bite + 0.3) {
    const a = t - c.bite;
    const h = d.at(d.head);
    for (let n = 0; n < 7; n++) {
      const ang = -Math.PI / 2 + (hash(n, 3, 9) - 0.5) * 2.4;
      const sp = 10 + hash(n, 4, 9) * 10;
      put(out, h[0] + Math.cos(ang) * sp * a * 3, h[1] + Math.sin(ang) * sp * a * 3 + 60 * a * a, BLOOD[(n % 3) + 1]);
    }
  }
  return { px: out, lights };
}

export function lcSprite(which: string, i: number, v: number): Sprite {
  const f = lcPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, LC_AURA, LC_CANVAS.ax, LC_CANVAS.ay);
}
