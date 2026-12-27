// THE CASTLE'S PAINTED GLASS (floor 19): high pointed windows, each a picture in lead and four colours of glass, AND THE SAME PICTURE ON THE FLOOR where the low sun
// throws it. One rule for both: `glassAt` says of a place in a window which piece of glass is there, or that it is lead or stone; the pane on the wall asks it for itself, and
// every dot the sun falls on asks it for the place in the window its light came through (`stained`, solid/world.ts Skin.stain). So a pool can never be anything but its window.
// The pictures are from the old song of the king by the sea: his goblet over the waves, the ship, the swan, his fathers' tower on its rock, a tree, the fish.
import * as A from './solid/world';
import { h2 } from './solid/shapes';
import { gate } from './solid/openings';
import { AMBER, ASHLAR, HONEY, IRON, PALE, VERT, swan } from './keep_things';

const mx = Math.max, mn = Math.min, ab = Math.abs;
export type Pic = 'goblet' | 'ship' | 'swan' | 'tower' | 'tree' | 'fish' | 'plain';
/** In the wall whose face is `p` (face 'y' looks to the lower left, 'x' to the lower right), its middle `c`, half its width, its foot and its head, how many lights side by side. */
export type Win = { face: 'x' | 'y'; p: number; c: number; r: number; z0: number; z1: number; lights: 1 | 2 | 3; pic: Pic; s: number };
const COLOURS = [AMBER, HONEY, VERT, PALE];
let wins: Win[] = [];
export const noWindows = (): void => { wins = []; };
/** (no light in the air over what lies in the thick of a wall: where a wall that comes and goes is gone, its light would else lie on the low wall's head) */
let over: (px: number, py: number) => boolean = () => true;
export const airOver = (f: typeof over): void => { over = f; };
export const windowsNow = (): Win[] => wins;

/** A pointed opening's outline: how far outside it. */
export const lancet = (u: number, z: number, r: number, z0: number, z1: number): number => { const sp = z1 - r * 1.55; return mx(ab(u) - r, z0 - z, z > sp ? Math.hypot(ab(u) + r * 0.7, z - sp) - r * 1.7 : -1); };
/** How far a place in the window is outside its glass (stone between the lights above 0). */
function lightsAt(w: Win, u: number, z: number): number {
  const { r, z0, z1 } = w, sp = z1 - r * 1.55, all = lancet(u, z, r, z0, z1);
  if (w.lights === 1) return all;
  if (w.lights === 2) {
    const q = r / 2 - 0.045, d = mn(lancet(ab(u) - r / 2, z, q, z0, sp + r * 0.42), Math.hypot(u, z - sp - r * 0.72) - r * 0.36);
    return mx(all + 0.02, d);
  }
  const q = r / 3 - 0.05, side = lancet(ab(u) - (r * 2) / 3, z, q, z0, sp + r * 0.62), mid = lancet(u, z, q, z0, sp + r * 1.32);
  return mx(all + 0.02, mn(side, mid));
}

// --- the pictures ---
/** Which piece of glass a place is (u, h in half breadths of the window; `top` its head): its colour (0 amber, 1 honey, 2 moss green, 3 pale blue) + 4 x the piece's own number. */
/** Diamond panes, and the evening sky in them: honey low down, amber over it, pale blue at the head (`t` 0 to 1 up the sky). */
const quarrel = (u: number, h: number, s: number): number => ((Math.floor((u + h * 0.6) / s) + 40) * 97 + Math.floor((h * 0.6 - u) / s) + 40) % 9000;
const sky = (u: number, h: number, from: number, top: number, s = 0.78): number => { const n = quarrel(u, h, s), t = (h - from) / (top - from) + (h2(n, 7) - 0.5) * 0.3; return (t < 0.42 ? 1 : t < 0.62 ? 0 : t < 0.86 ? 3 : 1) + 4 * (n + 300); };
/** Long low waves, one over another: which one a place is in. */
const wave = (u: number, h: number, tall: number, s: number): number => Math.floor(h / tall + 0.3 * Math.sin(u * 2.6 + Math.floor(h / tall) * 1.7 + s));
const water = (u: number, h: number, s: number, at = 0.42): number => { const n = wave(u, h, at, s); return (n % 3 === 1 ? 3 : 2) + 4 * (n * 3 + (u + 0.5 * Math.sin(n * 2.1 + s) > 0 ? 1 : 0) + 20); };
const pics: Record<Pic, (u: number, h: number, top: number, s: number) => number> = {
  // (his goblet, the low sun behind it, the sea below; it stands clear of the throne before it)
  goblet: (u, h, top) => {
    const a = ab(u), g = 1.36, v = h - g;
    const hw = v < 0 || v > 1.72 ? -1 : v < 0.16 ? 0.58 : v < 0.34 ? 0.58 - (v - 0.16) * 2.6 : v < 0.52 ? 0.1 : v < 0.7 ? 0.2 : v < 0.8 ? 0.11 : 0.14 + 0.7 * Math.sqrt((v - 0.8) / 0.92);
    if (a < hw) return (v > 1.44 ? 1 : v > 1.28 && v < 1.44 ? 2 : 0) + 4 * (102 + (v > 1.44 ? 0 : v > 1.28 ? 1 : v > 0.8 ? (u > 0.3 ? 2 : u < -0.3 ? 3 : 4) : v > 0.52 && v < 0.7 ? 5 : 6));
    if (h < g + 0.1) return water(u, h, 1, 0.36);
    const n = Math.floor((Math.atan2(v - 1.0, u) / 6.2832) * 16 + 50.5);
    return (h > top - 0.62 ? 3 : n & 1 ? 1 : 3) + 4 * (n + 300);
  },
  ship: (u, h, top) => {
    if (h < 1.5) return water(u, h, 2);
    const keel = 1.42 + 0.42 * u * u;
    if (h > keel && h < 1.9 + 0.36 * u * u && ab(u) < 0.78) return 0 + 4 * (60 + (h - keel > 0.25 ? 1 : 0));
    if (h > 2.06 && h < 3.3 && ab(u - 0.1 * Math.sin((h - 2.06) * 2.4)) < 0.6 - 0.12 * ab(h - 2.6)) return 1 + 4 * (70 + Math.floor((h - 2.06) / 0.63) * 2 + (u > 0 ? 1 : 0));
    if (ab(u) < 0.06 && h < 3.55) return 0 + 4 * 90;
    if (h > 3.42 && h < 3.76 && u > 0.06 && u < 0.6 - (h - 3.42)) return 2 + 4 * 91;
    return sky(u, h, 1.5, top);
  },
  swan: (u, h, top) => {
    if (h < 1.35) return water(u, h, 3);
    if (swan(u / 1.5, (h - 1.36) / 1.5) < 0) return 3 + 4 * (60 + (u < 0 ? 1 : 0));
    if (ab(u) > 0.66 + 0.06 * Math.sin(h * 3) && h < 2.9) return 2 + 4 * (80 + Math.floor(h / 0.8) + (u > 0 ? 9 : 0));
    const q = Math.hypot(u, h - 3.5);
    if (q < 0.45) return 0 + 4 * 100;
    return sky(u, h, 1.0, top);
  },
  tower: (u, h, top) => {
    if (h < 0.85) return water(u, h, 4);
    if (h < 1.75 && ab(u) < 0.96 - 0.5 * (h - 0.85)) return 2 + 4 * (40 + (h > 1.32 ? 2 : 0) + (u > 0.12 ? 1 : 0));
    const x = ab(u);
    if (h < 3.2 && x < 0.38) { if (x < 0.11 && h > 2.4 && h < 2.86) return 3 + 4 * 60; const n = Math.floor((h - 1.75) / 0.5); return (n & 1 ? 1 : 0) + 4 * (61 + n * 2 + (u > 0 ? 1 : 0)); }
    if (h < 3.44 && h >= 3.2 && x < 0.5) return 1 + 4 * 80;
    if (h >= 3.44 && h < 4.36 && x < 0.48 * (1 - (h - 3.44) / 0.92)) return 0 + 4 * (81 + (u > 0 ? 1 : 0));
    return sky(u, h, 1.0, top);
  },
  tree: (u, h, top) => {
    if (h < 0.7) return 2 + 4 * (20 + (u > 0 ? 1 : 0));
    const y = h - 0.7, x0 = 0.12 * Math.sin(y * 1.6);
    if (ab(u - x0) < 0.085 - y * 0.008 && h < top - 0.7) return 0 + 4 * 50;
    for (let i = 0; i < 6; i++) {
      const s = i & 1 ? 1 : -1, b = 0.55 + i * 0.6, x1 = 0.12 * Math.sin(b * 1.6) + s * 0.46;
      if (b > top - 1.6) break;
      if (Math.hypot(u - x1 - s * 0.06, y - b + 0.02) < 0.15) return 0 + 4 * (60 + i);
      if (Math.hypot((u - x1 + s * 0.06) * 0.9, (y - b - 0.32) * 0.7) < 0.24) return 2 + 4 * (70 + i);
    }
    return sky(u, h, -1.4, top);
  },
  fish: (u, h, top) => {
    for (let i = 0; i < 3; i++) {
      const s = i & 1 ? -1 : 1, x = (u * s) / 0.95, y = h - 1.1 - i * 1.12 - 0.2 * Math.cos(x * 1.7) + 0.2;
      if (ab(x) < 0.76 && ab(y) < 0.3 * Math.sqrt(mx(0, 1 - (x / 0.66) ** 2))) return (x > 0.3 ? 1 : 0) + 4 * (60 + i * 4 + (x > 0.3 ? 1 : 0));
      if (x < -0.42 && x > -0.82 && ab(y) < (-0.34 - x) * 0.62) return 1 + 4 * (63 + i * 4);
    }
    return h > top - 1.2 ? sky(u, h, top - 2.6, top) : water(u, h, 5, 0.5);
  },
  plain: (u, h) => { const q = quarrel(u, h, 0.62), a = h2(q, 3); return (a < 0.6 ? 1 : a < 0.8 ? 3 : 0) + 4 * q; },
};
/** What is at (u, z) of a window: -1 stone or lead, else its colour + 4 x its piece. `lead`: how thick a lead is (tiles). */
function glassAt(w: Win, u: number, z: number, lead: number): number {
  const d = lightsAt(w, u, z);
  if (d > -lead * 0.6) return -1;
  // (the iron bars that hold it, one to so many hands of height)
  const bar = (z - w.z0) / 1.18;
  if (ab(bar - Math.round(bar)) * 1.18 < lead * 0.6) return -1;
  const top = (w.z1 - w.z0) / w.r, cell = (a: number, b: number): number => {
    const e = lightsAt(w, a, b);
    // (each light in its own border of small panes)
    if (e > -0.1) { const k = Math.floor(b / 0.46 + 0.5); return (k & 1 ? 0 : k & 2 ? 2 : 1) + 4 * (k * 2 + (a > 0 ? 1 : 0) + Math.floor((a + w.r) / (w.r / 1.5)) * 512 + 20000); }
    return pics[w.pic](a / w.r, (b - w.z0) / w.r, top, w.s);
  };
  const c = cell(u, z), e = lead * 0.5;
  if (cell(u + e, z) !== c || cell(u - e, z) !== c || cell(u, z + e) !== c || cell(u, z - e) !== c) return -1;
  return c;
}
/** (each piece a little lighter or darker than its neighbour, as poured glass is) */
const pour = (c: number): number => (h2(c >> 2, c & 3, 88) - 0.5) * 0.9;

/** THE SUN'S OWN PICTURE (Skin.stain): of a dot it falls on, through which piece of which window. */
export function stained(x: number, y: number, z: number): number {
  let best: Win | null = null, bu = 0, bz = 0, bs = 1e9;
  for (const w of wins) {
    const s = w.face === 'y' ? (y - w.p) / A.AY : (x - w.p) / A.AX;
    if (s < -0.05 || s >= bs) continue;
    const zc = z + s, u = (w.face === 'y' ? x - A.AX * s : y - A.AY * s) - w.c;
    if (zc < w.z0 - 0.15 || zc > w.z1 + 0.15 || ab(u) > w.r + 0.12) continue;
    best = w; bu = u; bz = zc; bs = s;
  }
  if (!best) return 0;
  const c = glassAt(best, bu, bz, 0.043);
  if (c < 0) return -1;
  S.pane = pour(c) * 0.8 - 0.25;
  return A.rowOf(COLOURS[c & 3]);
}
const { S } = A;

/** A window set in a wall that is a thing of its own (`cut` it out of that wall): its glass, its lights' stone, the two mouldings round it, its sill, its light and the air in it. */
export const cutOf = (w: Win): ((u: number, z: number) => number) => (u, z) => lancet(u - w.c, z, w.r, w.z0, w.z1);
export function windowIn(w: Win, more: { stand: boolean; tag?: number; d?: number; stone?: number; air?: boolean }): void {
  const { face, p, c, r, z0, z1 } = w, T = A.onFace(face, p), B = (u0: number, w0: number, a: number, u1: number, w1: number, b: number): number[] => A.faceBox(face, p, u0, w0, a, u1, w1, b);
  const o = { stand: more.stand, tag: more.tag ?? 0 }, d = more.d ?? c + p + 0.3, stone = more.stone ?? ASHLAR;
  wins.push(w);
  A.add({ ...o, f: T((u, q, z) => mx(lancet(u - c, z, r + 0.02, z0 - 0.02, z1 + 0.02), ab(q + 0.3) - 0.03)), m: HONEY, d, box: B(c - r, -0.34, z0, c + r, -0.26, z1),
    paint: (x, y, z) => { const u = (face === 'y' ? x : y) - c, g = glassAt(w, u, z, 0.052); if (g < 0) { S.m = IRON; S.v = -0.6; S.glow = 0.4; return; } S.m = COLOURS[g & 3]; S.glow = 5.1 + pour(g) * 1.3 + ((z - z0) / (z1 - z0) - 0.4) * 0.5; } });
  if (w.lights > 1) A.add({ ...o, f: T((u, q, z) => mx(lancet(u - c, z, r + 0.02, z0, z1), -lightsAt(w, u - c, z), ab(q + 0.19) - 0.09 + mx(0, 0.05 + lightsAt(w, u - c, z) * -1) * 0.6)), m: stone, d: d + 0.02, box: B(c - r, -0.3, z0, c + r, -0.1, z1) });
  // (two orders of moulding, the inner deep, the outer proud of the wall)
  A.add({ ...o, f: T((u, q, z) => { const e = lancet(u - c, z, r, z0, z1); return mn(mx(ab(e - 0.04) - 0.045, q + 0.06, -q - 0.3), mx(ab(e - 0.15) - 0.06, q - 0.09, -q - 0.1), mx(ab(e - 0.27) - 0.03, q - 0.05, -q - 0.1)); }), m: stone, d: d + 0.04, box: B(c - r - 0.32, -0.3, z0 - 0.02, c + r + 0.32, 0.1, z1 + 0.55) });
  A.add({ ...o, f: T((u, q, z) => mn(mx(ab(u - c) - r - 0.3, ab(z - z0 + 0.07) - 0.07, q - 0.17, -q - 0.3), mx(ab(u - c) - r - 0.22, ab(z - z0 + 0.2) - 0.07, q - 0.09, -q - 0.1))), m: stone, d: d + 0.05, box: B(c - r - 0.32, -0.3, z0 - 0.28, c + r + 0.32, 0.18, z0 + 0.01) });
  const g = gate(face, p, c - r, c + r, z0, z1, (u, z) => lancet(u - c, z, r + 0.04, z0 - 0.04, z1 + 0.04) < 0);
  A.open(more.air === false ? g : { ...g, whole: true, hull: g.f, air: (_x, _y, _z, px, py) => over(px, py) });
}
