// THE RED TROLL'S SWING AT THREE STRENGTHS, for its film (the dispatcher's of 19 Dec 2026: “so he picks instead of sending back”):
// every frame of the swing at strengths 1, 2 and 3 (art/brute2_moves.ts gdSwing, GD_STRENGTH), from the two sides turned right
// (facing you, from behind), on his own canvas; and where his club's head is as the blow lands (where the hero stands struck), how
// high his club rises over his standing top in the wind-up, how long the arc it sweeps, how wide the flash where it lands and how
// many frames it is held. Written to a folder with meta.json, for make_pictures.py --three.
import fs from 'node:fs';
import { BR_BARE, BR_SIDES, brPainted } from '../src/art/brute2_art';
import { GD_STRENGTH, gdSwing, poseAt } from '../src/art/brute2_moves';
import { clubHead, sculptBrute } from '../src/art/brute2_sculpt';
import { encodePng } from './png.mjs';

const dir = process.argv[2];
// (BARE=1: every effect left out, for the bare film: the dispatcher's bare test)
BR_BARE.on = process.env.BARE === '1';
fs.mkdirSync(dir, { recursive: true });
// (SIDES=2: only that side, for the film of the three strengths from each other side; the main chat's of 19 Dec 2026)
const SIDES = process.env.SIDES ? process.env.SIDES.split(',').map(Number) : [0, 1];
const meta: Record<string, unknown> = { canvas: [380, 330], floor: [190, 230], sides: SIDES, strengths: {} };
const box = (px: { w: number; h: number; d: Uint8ClampedArray }): number[] => {
  let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); }
  return [l, t, r, b];
};
for (const k of [1, 2, 3]) {
  GD_STRENGTH.k = k;
  const c = gdSwing(k);
  const [a, b] = (c.strikes ?? [[0.53, 0.6]])[0];
  const m: Record<string, unknown> & { floorAt?: unknown } = { frames: c.frames, fps: c.fps, hit: Math.round(b * c.fps), contact: {} };
  // (his standing top, from the first side: the wind-up's rise over it)
  const stand = box(brPainted('idle', 0, 0, 'guard').px as never)[1];
  let rise = 0;
  for (let i = 0; i < Math.round(a * c.fps); i++) {
    const q = poseAt(c, i / c.fps);
    const d = sculptBrute('front', q, 45);
    rise = Math.max(rise, stand - box(d.px as never)[1]);
  }
  // (the arc's length: the club head's path across the strike, on the first side)
  let arc = 0;
  let prev: readonly number[] | null = null;
  for (let s = 0; s <= 40; s++) {
    const q = poseAt(c, a + ((b - a) * s) / 40);
    const p = sculptBrute('front', q, 45).at(clubHead(q));
    if (prev) arc += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
  }
  m.rise = rise;
  m.arc = Math.round(arc);
  // (the flash where it lands: how wide its painted burst at its widest, and how many frames it shows)
  let burst = 0;
  let held = 0;
  for (const v of SIDES) {
    const q = poseAt(c, b);
    const h = clubHead(q);
    const dv = sculptBrute('front', q, 45 + BR_SIDES[v].turn);
    (m.contact as Record<number, number[]>)[v] = dv.at(h).map(Math.round);
    // (where the struck stands: on the floor under where the club's head lands)
    ((m.floorAt ??= {}) as Record<number, number[]>)[v] = dv.at([h[0], h[1], 0]).map(Math.round);
    for (let i = 0; i < c.frames; i++) {
      const px = brPainted('swing', i, v, 'guard').px as unknown as { w: number; h: number; d: Uint8ClampedArray };
      fs.writeFileSync(`${dir}/k${k}_s${v}_${String(i).padStart(2, '0')}.png`, encodePng(px.w, px.h, Buffer.from(px.d.buffer)));
      if (v === 0 && i >= Math.round(b * c.fps)) {
        const bare = sculptBrute('front', poseAt(c, i / c.fps), 45).px as unknown as { w: number; h: number; d: Uint8ClampedArray };
        const fb = box(px);
        const bb = box(bare);
        const extra = Math.max(0, bb[0] - fb[0]) + Math.max(0, fb[2] - bb[2]);
        if (i / c.fps - b < 0.1 + 0.034 * (k - 1) - 1e-6) {
          held++;
          burst = Math.max(burst, extra);
        }
      }
    }
  }
  m.burst = burst;
  m.held = held;
  (meta.strengths as Record<number, unknown>)[k] = m;
  console.log(`strength ${k}: club's head over his head ${rise} px; arc ${m.arc} px; the flash past him ${burst} px; held ${held} frames; lands on frame ${m.hit as number + 1}`);
}
GD_STRENGTH.k = 1;
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify(meta));
