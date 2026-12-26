// THE CAVE BAT REDRAWN: ITS PICTURES, a frame at a time (its sculpt, art/bat2_sculpt.ts, at its moves' poses, art/bat2_moves.ts), from
// each of its FOUR SIDES each truly turned (the art rulebook's Monsters 9), with what its moves throw about: AFTER-IMAGES and a SMEAR
// through its strike's two frames and SPEED LINES off its head (Movement 9); DUST where it falls onto the floor. Its eyes' light.
import { BODY_ONLY } from './body_only';
import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import { FLAME } from './mkit';
import { BT_CANVAS, sculptBat } from './bat2_sculpt';
import { BT_CLIPS, poseAt } from './bat2_moves';
import { MIST, dust, ghost, smear, speedLines } from './f9_bosses_paint';

/** Its sides, as Godot numbers a figure baked from four (scripts/baked_figure.gd frame). */
export const BT_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];
export const BT_AURA: Light = { x: BT_CANVAS.ax, y: BT_CANVAS.ay - 30, r: 22, color: '#ff3a78', a: 0.12 };
export const BT_LISTS = ['idle', 'walk', 'attack', 'die'] as const;

function over(dst: Px, src: Px): void {
  for (let i = 0; i < src.d.length; i += 4) {
    if (!src.d[i + 3]) continue;
    for (let q = 0; q < 4; q++) dst.d[i + q] = src.d[i + q];
  }
}
const yawOf = (v: number): number => 45 + BT_SIDES[v].turn;

export function btPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const c = BT_CLIPS[which];
  const t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps);
  const yaw = yawOf(v);
  const Q = poseAt(c, t);
  const d = sculptBat('front', Q, yaw);
  const pr = (f: number, l: number, u: number): readonly number[] => d.at([f, l, u]);
  const out = new Px(d.px.w, d.px.h);
  const lights: Light[] = [];
  if (BODY_ONLY.on) return { px: d.px, lights };
  if (Q.eyes > 0.3) for (const e of d.eyes) {
    const p = d.at(e);
    lights.push({ x: p[0], y: p[1], r: 3, color: FLAME[2], a: 0.3 * Q.eyes });
  }
  // (under it: the dust where it falls onto the floor)
  if (c.lands !== undefined) dust(out, pr, Q.body[0], Q.body[1], (t - c.lands + 0.02) / 0.35, 81, 6, 14);
  for (const [a, b] of c.strikes ?? []) {
    if (t < a - 1e-6 || t > b + 0.034) continue;
    for (const [dt, k] of [[0.033, 0.45], [0.017, 0.7]] as const) {
      const tg = Math.max(a, t - dt);
      if (tg >= t - 1e-6) continue;
      ghost(out, sculptBat('front', poseAt(c, tg), yaw).px, MIST, k, 300 + Math.round(tg * 100));
    }
    const path: (readonly number[])[] = [];
    const from = Math.max(a, t - 0.06);
    for (let s = 0; s <= 8; s++) {
      const ts = from + ((Math.min(t, b) - from) * s) / 8;
      const h = sculptBatHead(poseAt(c, ts));
      path.push(pr(h[0], h[1], h[2]));
    }
    if (t <= b + 1e-6 && t - from > 0.01) smear(out, path, 3, MIST, 1);
  }
  over(out, d.px);
  for (const [a, b] of c.strikes ?? []) {
    if (t < a + 0.01 || t > b + 0.04) continue;
    const h0 = sculptBatHead(poseAt(c, t - 0.02));
    const h1 = d.head;
    const p0 = pr(h0[0], h0[1], h0[2]);
    const p1 = pr(h1[0], h1[1], h1[2]);
    speedLines(out, p1[0], p1[1], p1[0] - p0[0], p1[1] - p0[1], 5, 6, 600 + Math.round(a * 10), MIST[3]);
  }
  return { px: out, lights };
}
/** The tip of its snout at a pose (its own lengths about the floor point). */
function sculptBatHead(q: ReturnType<typeof poseAt>): readonly [number, number, number] {
  // (its body's turn, its head's: the snout's tip as the sculpt sets it)
  const cp = Math.cos((q.pitch * Math.PI) / 180);
  const sp = Math.sin((q.pitch * Math.PI) / 180);
  const hu = (q.headUp * Math.PI) / 180;
  const n = [4.6, 0, 1.6];
  const v = [9.6 - n[0], 0, 1.6 - n[2]];
  const h = [n[0] + v[0] * Math.cos(hu) - v[2] * Math.sin(hu), 0, n[2] + v[0] * Math.sin(hu) + v[2] * Math.cos(hu)];
  return [h[0] * cp - h[2] * sp + q.body[0], q.body[1], h[0] * sp + h[2] * cp + q.body[2]];
}

export function btSprite(which: string, i: number, v: number): Sprite {
  const f = btPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, BT_AURA, BT_CANVAS.ax, BT_CANVAS.ay);
}
