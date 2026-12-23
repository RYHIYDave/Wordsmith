// THE RIFT, THE OTHER PLACE SEEN THROUGH IT: THE FROZEN MERE (docs/gameplay: an encounter for any floor; godot/scripts/rift.gd, behind
// its switch RIFT, off). What of the mere shows through the torn page, in the mere's own colours (art/frozen_mere.ts), at the game's
// grain (two picture pixels to a game pixel):
//   riftGroundAt   the ground inside the circle, its middle the rift's: dark ice, long pale cracks, snow blown over it in drifts
//   riftWindowAt   what is seen through the tear standing in the air: the night sky, the far shore's pines, the ice below
//   riftPine       a pine heavy with snow, black under it: what stands about in there
import { bay, mixc, rnd } from './endless_splash';
import type { C } from './endless_splash';
import { CRACK, ICE, MERE_HORIZON, PINE, SKY, SNOW, band, shoreAt, skyAt, vn } from './frozen_mere';

/** The ground's reach, tiles from its middle, and its picture (picture pixels). */
export const RIFT_REACH = 8.6;
export const RIFT_GROUND = { w: 2 * Math.ceil(RIFT_REACH * Math.SQRT2 * 32), h: 2 * Math.ceil(RIFT_REACH * Math.SQRT2 * 16) } as const;

/** How deep the blown snow lies at (x, y), tiles from the middle: 0 bare ice. Long along the wind, which blows across the screen. */
function drift(x: number, y: number): number {
  const u = x - y;
  const v = x + y;
  const d = vn(u * 0.34 + 9, v * 0.8 + 3, 201) * 0.75 + vn(u * 0.9, v * 2.1, 202) * 0.35 + vn(u * 3, v * 5, 203) * 0.1;
  // (thinner toward the middle, where the fight is)
  return Math.max(0, d - 0.66 - 0.1 * Math.max(0, 1 - Math.hypot(x, y) / 5));
}
export function riftGroundAt(px: number, py: number): C {
  const U = (px + 0.5 - RIFT_GROUND.w / 2) / 32;
  const V = (py + 0.5 - RIFT_GROUND.h / 2) / 16;
  const x = (V + U) / 2;
  const y = (V - U) / 2;
  const s = drift(x, y);
  if (s > 0) {
    // (snow: its edge thin and torn by the wind, its back lit from the upper left, its lee in shade)
    if (s < 0.03 && vn(x * 7, y * 7, 204) > 0.5) return band(ICE, 0.75, px, py);
    const e = 0.07;
    const k = (drift(x + e, y) - drift(x - e, y)) * 0.6 + (drift(x, y + e) - drift(x, y - e)) * 1.0;
    const lit = Math.max(-0.4, Math.min(0.4, k * 5));
    return band(SNOW, 0.62 + lit + Math.min(0.16, s * 0.8) + (rnd(px >> 1, py >> 1, 205) > 0.96 ? 0.1 : 0), px, py);
  }
  // (the cracks: a few long ones, with finer ones off them; each with a pale lip under it)
  const c1 = vn(x * 0.55 + 3, y * 0.55 + 8, 206) + 0.12 * vn(x * 3, y * 3, 207) - 0.56;
  const c2 = vn(x * 1.2 + 4, y * 1.2, 208) + 0.1 * vn(x * 5, y * 5, 209) - 0.55;
  if (Math.abs(c1) < 0.012) return CRACK;
  if (Math.abs(c2) < 0.008 && vn(x * 0.8, y * 0.8, 210) > 0.45) return band(ICE, 1, px, py);
  if (c1 > 0 && c1 < 0.05) return band(ICE, 0.86, px, py);
  // (the ice: deep and clear, a sheen lying across it, bubbles held in it)
  const sheen = vn((x - y) * 0.25, (x + y) * 1.3, 211);
  const bubble = rnd(px >> 1, py >> 1, 212) > 0.992 ? 0.3 : 0;
  return band(ICE, 0.36 + 0.42 * sheen + bubble, px, py);
}

/** The picture behind the tear in the air (picture pixels): the horizon a third of the way up from its foot. */
export const RIFT_WINDOW = { w: 256, h: 384 } as const;
export function riftWindowAt(px: number, py: number): C {
  const gx = 40 + (px + 0.5) / 2;
  const gy = MERE_HORIZON - 128 + (py + 0.5) / 2;
  if (gy < MERE_HORIZON) {
    const far = shoreAt(gx, gy, px, py);
    if (far !== null) return far;
    // (a cold light along the shore, going up into the night)
    const up = (MERE_HORIZON - gy) / 128;
    if (up < 0.62) return mixc(band(SNOW, 0.8 - up * 1.25, px, py, 0.9), SKY[3], Math.max(0, up * 2 - 0.3) * 0.9);
    return skyAt(gx, gy, px, py);
  }
  const back = 1 - (gy - MERE_HORIZON) / 64;
  const streak = vn(gx / 34, gy / 2.6, 221);
  if (streak > 0.6) return band(SNOW, 0.5 + 0.35 * back, px, py);
  return band(ICE, 0.45 + 0.45 * back, px, py);
}

/** A PINE HEAVY WITH SNOW: 0 clear, else a colour, at picture pixel (px, py) of its w x h picture; its foot the bottom's middle. */
export const RIFT_PINE = { w: 76, h: 128 } as const;
export function riftPineAt(px: number, py: number, seed: number): C | null {
  const { w, h } = RIFT_PINE;
  const cx = w / 2 + 2 * Math.sin(py / 30 + seed);
  const X = px + 0.5 - cx;
  // (its boughs: seven skirts, each drooping at its ends, the lower the wider, one over the next)
  for (let i = 0; i < 7; i++) {
    const top = 4 + i * 15;
    const half = 8 + i * 4.4 + 3 * rnd(i, 1, seed);
    const deep = 20 + i * 1.6;
    const a = Math.abs(X) / half;
    if (a > 1) continue;
    const droop = a * a * 9;
    const y0 = top + a * deep * 0.72 + droop * 0.4;
    const y1 = top + deep * 0.62 + droop + 3 * (rnd(px >> 1, i, seed + 7) - 0.3);
    if (py < y0 || py > y1) continue;
    // (snow lying on its back, thick toward the light; black needles under it)
    const snow = (y1 - y0) * (X < 0 ? 0.66 : 0.46) + 2 * rnd(px >> 2, i, seed + 9);
    if (py - y0 < snow) return band(SNOW, 0.98 - 0.42 * (a * (X > 0 ? 1.3 : 0.25)) - 0.3 * ((py - y0) / snow), px, py);
    return PINE[rnd(px >> 1, py >> 1, seed + 3) > 0.7 ? 2 : X < 0 ? 1 : 0];
  }
  if (Math.abs(X) < 4 && py > 98 && py < h - 3) return PINE[X < 0 ? 2 : 0];
  // (the snow at its foot)
  const f = (X / 20) ** 2 + ((py - (h - 6)) / 5) ** 2;
  if (f < 1) return band(SNOW, 0.75 - 0.3 * (X / 20) - 0.2 * f, px, py);
  return null;
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE OTHER PLACE: THE OPEN DUNES (art/dunes.ts, its sand and its light), blazing, torn into the dark.

/** What is seen through the tear in the air onto the dunes: a white-hot sky, the sun in it, dune behind dune. */
export function riftDunesWindowAt(px: number, py: number, sand: readonly (readonly [number, number, number])[]): C {
  const { w, h } = RIFT_WINDOW;
  const c = (i: number): C => (sand[i][0] << 16) | (sand[i][1] << 8) | sand[i][2];
  const pick = (v: number): C => {
    const i = Math.floor(v);
    return c(Math.max(0, Math.min(9, i + (v - i > bay(px, py) ? 1 : 0))));
  };
  const x = px / w;
  const horizon = h * 0.6;
  // (dune behind dune: each its crest, lit on its back, violet in its lee)
  for (let k = 3; k >= 0; k--) {
    const at = horizon + (3 - k) * 0 + [92, 56, 26, 4][k === 3 ? 0 : k === 2 ? 1 : k === 1 ? 2 : 3];
    const top = at - 26 * vn(x * (1.4 + k * 0.7) + k * 7, k, 231) - 10 * vn(x * 5 + k, k, 232);
    if (py < top) continue;
    const lee = vn(x * 3.2 + k * 3 + (py - top) * 0.012, k * 3, 233) > 0.56 && py - top > 3;
    return lee ? pick(1.6 + 0.6 * (3 - k) * 0.4) : pick(py - top < 2 ? 9 : 6.2 + 1.2 * vn(x * 9, py / 9, 234) + (3 - k) * 0.4);
  }
  const d = Math.hypot(px - w * 0.36, (py - h * 0.3) * 1);
  if (d < 30) return 0xfffdf2;
  if (d < 44) return pick(9);
  const t = py / horizon;
  return pick(9 - 3.2 * Math.max(0, t - 0.35) + (d < 120 ? (120 - d) / 90 : 0) - (1 - t) * 1.4);
}
