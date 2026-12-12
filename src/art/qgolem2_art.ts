// THE QUARRY GOLEM REDRAWN: ITS PICTURES, a frame at a time (its sculpt, art/qgolem2_sculpt.ts, at its moves' poses,
// art/qgolem2_moves.ts), from each of its FOUR SIDES each truly turned, never one of them flipped (the art rulebook's Monsters 9), with
// what its blows throw about: AFTER-IMAGES and a SMEAR through its strike's two frames (Movement 9), SPEED LINES off its fists; where
// its hammer lands, the FLASH of it, the floor CRACKED out from its fists, DUST thrown up and CHIPS of stone flung and falling back
// (Hits 4: what flies off a hit is the thing's, stone). Its rune's light. Nothing of it glows cyan.

import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import { QG_CANVAS, jointsOf, sculptGolem } from './qgolem2_sculpt';
import { RUNE } from './qgolem2_sculpt';
import type { V3 } from './skeleton';
import { QG_CLIPS, poseAt } from './qgolem2_moves';
import type { QgClip } from './qgolem2_moves';
import { MIST, burst, chips, crackRay, dust, ghost, smear, speedLines } from './f9_bosses_paint';

/** Its sides, as Godot numbers a figure baked from four (scripts/baked_figure.gd frame): 0 toward the eye facing right, 1 away facing
 *  right, 2 toward the eye facing left, 3 away facing left. `turn`: degrees to its left from the first. */
export const QG_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];

/** Its pool of light: the enemy's pink, dim, about its chest. */
export const QG_AURA: Light = { x: QG_CANVAS.ax, y: QG_CANVAS.ay - 52, r: 60, color: '#ff3a78', a: 0.12 };

function over(dst: Px, src: Px): void {
  for (let i = 0; i < src.d.length; i += 4) {
    if (!src.d[i + 3]) continue;
    dst.d[i] = src.d[i];
    dst.d[i + 1] = src.d[i + 1];
    dst.d[i + 2] = src.d[i + 2];
    dst.d[i + 3] = src.d[i + 3];
  }
}
const yawOf = (v: number): number => 45 + QG_SIDES[v].turn;
const timeOf = (c: QgClip, i: number): number => (c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps));
const xy = (p: readonly number[]): { x: number; y: number } => ({ x: p[0], y: p[1] });
const hashOf = (x: number, y: number): number => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** The middle of its two fists (its own lengths). */
const fistsOf = (q: ReturnType<typeof poseAt>): V3 => {
  const J = jointsOf(q);
  const a = J.arm[1].fist;
  const b = J.arm[-1].fist;
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
};

/** One frame of it: list `which` frame `i`, from side `v` (QG_SIDES). Its picture on its canvas, and its lights. */
export function qgPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const c = QG_CLIPS[which];
  const t = timeOf(c, i);
  const yaw = yawOf(v);
  const Q = poseAt(c, t);
  const d = sculptGolem('front', Q, yaw);
  const pr = (f: number, l: number, u: number): readonly number[] => d.at([f, l, u]);
  const out = new Px(d.px.w, d.px.h);
  const lights: Light[] = [];
  if (Q.eyes > 0.3) for (const e of d.eyes) lights.push({ ...xy(d.at(e)), r: 3, color: RUNE[2], a: 0.3 });
  if (Q.glow > 0.1) lights.push({ ...xy(d.at(d.rune)), r: 8 + Q.glow * 10, color: RUNE[2], a: 0.18 + Q.glow * 0.22 });

  const T3 = c.slam ?? 0;
  const land = c.slam !== undefined && t >= T3 - 1e-6 ? fistsOf(poseAt(c, T3)) : null;
  const life = Math.min(0.85, c.long - T3 - 0.04);
  // THE FLOOR CRACKED out from where its fists land (under it), thinning away before the blow's pictures end
  if (land) {
    const after = t - T3;
    const k = Math.min(1, after / 0.1);
    const cr = new Px(out.w, out.h);
    for (let n = 0; n < 8; n++) crackRay(cr, pr, land[0], land[1], (n / 8) * Math.PI * 2 + 0.2, 18 + (n % 3) * 8, k, 1, 91 + n);
    const left = 1 - Math.max(0, Math.min(1, (after - life * 0.55) / (life * 0.45)));
    for (let y = 0; y < cr.h; y++) for (let x = 0; x < cr.w; x++) {
      const j = (y * cr.w + x) * 4;
      if (!cr.d[j + 3] || hashOf(x, y) >= left) continue;
      for (let q = 0; q < 4; q++) out.d[j + q] = cr.d[j + q];
    }
    dust(out, pr, (Q.footL[0] + Q.footR[0]) / 2, (Q.footL[1] + Q.footR[1]) / 2, after / Math.min(0.5, life), 57, 6, 18);
  }
  // ITS STRIKE: after-images of where it was a third and two thirds of a frame ago, and the smear its fists swept, under it
  for (const [a, b] of c.strikes ?? []) {
    if (t < a - 1e-6 || t > b + 0.034) continue;
    for (const [dt, k] of [[0.033, 0.45], [0.017, 0.7]] as const) {
      const tg = Math.max(a, t - dt);
      if (tg >= t - 1e-6) continue;
      ghost(out, sculptGolem('front', poseAt(c, tg), yaw).px, MIST, k, 300 + Math.round(tg * 100));
    }
    const head: (readonly number[])[] = [];
    const from = Math.max(a, t - 0.075);
    for (let s = 0; s <= 10; s++) {
      const ts = from + ((Math.min(t, b) - from) * s) / 10;
      const f = fistsOf(poseAt(c, ts));
      head.push(pr(f[0], f[1], f[2]));
    }
    if (t <= b + 1e-6 && t - from > 0.01) smear(out, head, 5, MIST, 1);
  }
  // (under it: the floor's dust where its boulder is torn up and where it lands; the dust of its stones coming down)
  if (which === 'throw') {
    dust(out, pr, 31, 0, (t - 0.4) / 0.55, 61, 10, 26);
    dust(out, pr, 44, 0, (t - 1.6) / 0.5, 63, 10, 30);
  }
  if (c.burstAt !== undefined) dust(out, pr, 4, 0, (t - c.burstAt - 0.25) / 0.6, 65, 16, 44);
  over(out, d.px);
  // THE BOULDER TORN UP: rock flung up out of the floor round it
  if (which === 'throw' && t >= 0.4 && t < 1.0) chips(out, pr, 31, 0, (t - 0.4) * 1.6, 67, 14);
  // ITS RUNE LET GO: a flash out of its chest, chips of its stone flung
  if (c.burstAt !== undefined && t >= c.burstAt - 1e-6) {
    const a = t - c.burstAt;
    const p = d.at(d.rune);
    burst(out, p[0], p[1], a / 0.25, 22, 13);
    chips(out, pr, 6, 0, a * 1.2, 69, 20);
    if (a < 0.3) lights.push({ ...xy(p), r: 50, color: '#ffb070', a: 0.5 * (1 - a / 0.3) });
  }
  for (const [a, b] of c.strikes ?? []) {
    if (t < a + 0.02 || t > b + 0.04) continue;
    const f0 = fistsOf(poseAt(c, t - 0.02));
    const f1 = fistsOf(Q);
    const p0 = pr(f0[0], f0[1], f0[2]);
    const p1 = pr(f1[0], f1[1], f1[2]);
    speedLines(out, p1[0], p1[1], p1[0] - p0[0], p1[1] - p0[1], 8, 12, 500 + Math.round(a * 10), MIST[3]);
  }
  // THE BLOW LANDING: its flash, the dust thrown up, the chips of stone flung up and falling back
  if (land) {
    const after = t - T3;
    const p = pr(land[0], land[1], 2);
    burst(out, p[0], p[1], after / 0.22, 20, 9);
    dust(out, pr, land[0], land[1], after / life, 31, 14, 40);
    chips(out, pr, land[0], land[1], after * Math.max(1, 0.9 / life), 47, 18);
    if (after < 0.25) lights.push({ ...xy(p), r: 46, color: '#ffb070', a: 0.45 * (1 - after / 0.25) });
  }
  return { px: out, lights };
}

/** The same frame as the game holds a figure (cropped, its floor point kept; its pool of light behind it). */
export function qgSprite(which: string, i: number, v: number): Sprite {
  const f = qgPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, QG_AURA, QG_CANVAS.ax, QG_CANVAS.ay);
}
