// THE RUBBLING REDRAWN: ITS PICTURES (its sculpt, art/rubbling2_sculpt.ts, at its moves' poses, art/rubbling2_moves.ts), from each of
// its FOUR SIDES each truly turned (the art rulebook's Monsters 9): its spark's light (bright with its lid open), its eyes'; a smear
// through its spring (Movement 9); grit kicked up where it lands and as it rises out of its pile; its spark bursting as it dies (Hits 4:
// what flies off it is its own, chips of stone).
import { BODY_ONLY } from './body_only';
import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import { FLAME } from './mkit';
import { RB_CANVAS, sculptRubbling } from './rubbling2_sculpt';
import { RB_CLIPS, poseAt } from './rubbling2_moves';
import { MIST, burst, chips, dust, ghost } from './f9_bosses_paint';

export const RB_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];
export const RB_AURA: Light = { x: RB_CANVAS.ax, y: RB_CANVAS.ay - 10, r: 16, color: '#ff3a78', a: 0.12 };
export const RB_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'emerge'] as const;

function over(dst: Px, src: Px): void {
  for (let i = 0; i < src.d.length; i += 4) {
    if (!src.d[i + 3]) continue;
    for (let q = 0; q < 4; q++) dst.d[i + q] = src.d[i + q];
  }
}
const yawOf = (v: number): number => 45 + RB_SIDES[v].turn;

export function rbPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const c = RB_CLIPS[which];
  const t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps);
  const yaw = yawOf(v);
  const Q = poseAt(c, t);
  const d = sculptRubbling('front', Q, yaw);
  const pr = (f: number, l: number, u: number): readonly number[] => d.at([f, l, u]);
  const out = new Px(d.px.w, d.px.h);
  const lights: Light[] = [];
  if (BODY_ONLY.on) return { px: d.px, lights };
  if ((Q.scatter ?? 0) < 0.5) {
    const s = d.at(d.spark);
    if (Q.spark > 0.1) lights.push({ x: s[0], y: s[1], r: 5 + Q.lid * 10 + Q.spark * 3, color: FLAME[2], a: Math.min(0.6, 0.15 + Q.lid * 0.35 + Q.spark * 0.1) });
    if (Q.eyes > 0.3) for (const e of d.eyes) {
      const p = d.at(e);
      lights.push({ x: p[0], y: p[1], r: 2.5, color: FLAME[2], a: 0.3 * Q.eyes });
    }
  }
  // (under it: grit kicked up where it lands, and as it rises out of its pile)
  for (const at of c.lands ?? []) dust(out, pr, Q.ahead, 0, (t - at + 0.02) / 0.35, 91 + Math.round(at * 10), 5, 12);
  if (which === 'emerge') dust(out, pr, 0, 0, t / 0.7, 93, 6, 14);
  for (const [a, b] of c.strikes ?? []) {
    if (t < a - 1e-6 || t > b + 0.034) continue;
    for (const [dt, k] of [[0.033, 0.45], [0.017, 0.7]] as const) {
      const tg = Math.max(a, t - dt);
      if (tg >= t - 1e-6) continue;
      ghost(out, sculptRubbling('front', poseAt(c, tg), yaw).px, MIST, k, 300 + Math.round(tg * 100));
    }
  }
  over(out, d.px);
  if (c.burstAt !== undefined && t >= c.burstAt - 1e-6) {
    const a = t - c.burstAt;
    const p = pr(2, 0, 8);
    burst(out, p[0], p[1], a / 0.2, 12, 7);
    chips(out, pr, 2, 0, a * 1.3, 95, 12);
    dust(out, pr, 2, 0, a / 0.55, 97, 8, 18);
    if (a < 0.25) lights.push({ x: p[0], y: p[1], r: 22, color: '#ffb070', a: 0.45 * (1 - a / 0.25) });
  }
  return { px: out, lights };
}

export function rbSprite(which: string, i: number, v: number): Sprite {
  const f = rbPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, RB_AURA, RB_CANVAS.ax, RB_CANVAS.ay);
}
