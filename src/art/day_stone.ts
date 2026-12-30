// THE DAY STONE (THE DAILY FLOOR, godot/scripts/daily/daily.gd, behind its switch): the standing stone in the middle of the town's
// square, where the Lexicon stood. Its pictures, for godot/assets/daily (tools/godot_day_stone.ts):
//   `stone`   a broad old slab, half as tall again as a man, grown into the paving, its head broken aslant, riven from foot to head;
//             moss in its lee and grass at its foot, as on the town's pillars. The rift is dark and empty: the day is over.
//   `light n` what is lit while today's floor is open, alone: the rift full of the friend's cyan, brightest deep in it, the light
//             climbing it and lying on the torn edges either side.
//   `seal`, `clean`  what a day leaves on it, let into the cups down either side of the rift: a round stud of bronze; for a day without
//             a fall a cut stone alight. No letter and no number stands on it.
// Every pixel is what the eye's line meets, looking down as the game does (home_way.ts has the same way of painting).
import { Px } from '../engine/px';
import type { Sprite } from '../engine/px';
import { CYAN, GRAIN, SPARK, hash, mix } from './kit';

const LIGHT = [CYAN[0], CYAN[2], CYAN[3], SPARK[4]] as const;
// (the darker, colder grey of the ring's stones, that it
// stands off the pale floor)
const TOP = ['#2b282d', '#4a464d', '#625d66', '#7c7681', '#a29ba6'] as const;
const FACE = ['#1a181c', '#322e35', '#443f48', '#57515c', '#7f7785'] as const;
const SIDE = ['#0f0e11', '#1d1b20', '#29262d', '#36323b', '#4a4550'] as const;
const MOSS = ['#2c3a1c', '#43572a', '#5f7a38', '#7f9a4a'] as const;
export const STONE_FRAMES = 12;
export const TALL = 164;
const W = 1.4;
const D = 0.36;
type F = 't' | 'l' | 'r';

const wob = (z: number, k: number, s: number): number => {
  const i = Math.floor(z / k);
  const f = z / k - i;
  const a = hash(i, s, 911);
  const b = hash(i + 1, s, 911);
  return a + (b - a) * f;
};
/** The middle of the rift at height z, tiles along the face; it leans and jogs as rock splits. */
const riftAt = (z: number): number => -0.03 + 0.3 * (wob(z, 23, 3) - 0.5) + 0.12 * (wob(z, 7, 4) - 0.5) + 0.05 * (z / TALL);
/** Half its width there: a hand wide in the middle, closing to a hair at the foot, open at the head. */
const riftHalf = (z: number): number => {
  const m = z / TALL;
  return m < 0.07 ? 0 : 0.02 + 0.095 * Math.sin(Math.min(1, (m - 0.07) * 1.5) * Math.PI * 0.5) * (0.7 + 0.6 * wob(z, 5, 6));
};
const halfW = (z: number): number => W / 2 - 0.05 * (z / TALL) - 0.03 * hash(Math.floor(z / 9), 1, 73) + 0.05 * Math.max(0, 1 - z / 16);
const headAt = (x: number): number => {
  const u = x / (W / 2);
  // (two heads: the left the higher, each broken aslant; the rift comes out between them)
  return x < riftAt(TALL * 0.9) ? TALL - 6 - 26 * Math.max(0, -u - 0.35) - 9 * (u + 0.5) * (u + 0.5) - 5 * hash(Math.floor(x * 11), 2, 71)
    : TALL - 25 - 30 * Math.max(0, u - 0.3) - 6 * hash(Math.floor(x * 9), 3, 71);
};

function solid(x: number, y: number, z: number): boolean {
  // (the rubble it was wedged with, at its foot)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 2 * Math.PI + hash(i, 1, 601);
    const cx = Math.cos(a) * 0.76;
    const cy = Math.sin(a) * 0.38;
    const r = 0.12 + 0.07 * hash(i, 3, 601);
    if (z < 5 + 7 * hash(i, 2, 601) && Math.abs(x - cx) + 0.6 * Math.abs(y - cy) < r && Math.abs(y - cy) < r) return true;
  }
  if (z > headAt(x)) return false;
  if (Math.abs(x) > halfW(z)) return false;
  // (its face not flat: a little thicker low down, a flake gone here and there)
  const t = D / 2 + 0.03 * (1 - z / TALL) - 0.02 * hash(Math.floor(z / 19), Math.floor(x * 5), 77);
  return Math.abs(y) < t;
}

/** Where a seal lies: down either side of the rift, the newest lowest on the right: [tiles along the face, height]. */
export const SEATS: [number, number][] = [
  [-0.45, 118], [-0.45, 97], [-0.45, 76], [-0.45, 55], [-0.45, 34],
  [0.45, 112], [0.45, 92], [0.45, 72], [0.45, 52], [0.45, 32],
];

const PW = 150;
const PH = TALL + 60;
const OX = 75;
const OY = PH - 30;
/** Where on the picture (from its foot's place) a point of the face lies, picture pixels. */
export const onFace = (x: number, z: number): [number, number] => [(x - D / 2) * 32, (x + D / 2) * 16 - z];

/** The slab; `f` < 0 the stone, its rift dark; else the light alone at frame `f`. */
export function dayStone(f: number): Sprite {
  const p = new Px(PW, PH);
  const S = 1 / 128;
  for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
    const sx = (px + 0.5 - OX) / 32;
    const sk = (py + 0.5 - OY + TALL) / 16;
    const fx = (sk + sx) / 2;
    const fy = (sk - sx) / 2;
    for (let d = 0; ; d += S) {
      const z = TALL - 32 * d;
      if (z < 0.01) break;
      const x = fx - d;
      const y = fy - d;
      if (!solid(x, y, z)) continue;
      const face: F = !solid(x, y, z + 0.9) ? 't' : !solid(x + S * 1.5, y, z) ? 'r' : 'l';
      const c = f < 0 ? stoneAt(x, y, z, face) : lightAt(x, z, face, f);
      if (c) p.set(px, py, c);
      break;
    }
  }
  if (f < 0) grass(p);
  return p.sprite(OX, OY, GRAIN);
}

function stoneAt(x: number, y: number, z: number, face: F): string {
  const P = face === 't' ? TOP : face === 'l' ? FACE : SIDE;
  const low = z < 13 && (Math.abs(x) > halfW(z) || Math.abs(y) > D / 2 + 0.035);
  if (low) return face === 't' ? (hash(Math.floor(x * 30), Math.floor(y * 30), 5) < 0.4 ? MOSS[2] : TOP[2]) : P[2];
  if (face === 'l') {
    const r = Math.abs(x - riftAt(z));
    const h = riftHalf(z);
    if (h > 0 && r < h) return r < h * 0.55 ? '#08080b' : '#121116';
    // (the torn edge: its lit lip on the right, its shade on the left)
    if (h > 0 && r < h + 0.035) return x > riftAt(z) ? FACE[4] : FACE[1];
    for (const [sx, sz] of SEATS) {
      const u = (x - sx) * 32;
      const v = z - sz;
      const q = Math.hypot(u, v);
      if (q < 5.2) return q > 4.1 ? (v < 0 ? FACE[4] : FACE[0]) : v > 1.5 ? FACE[0] : FACE[1];
    }
    if (x > halfW(z) - 0.035) return FACE[4];
    if (x < -halfW(z) + 0.03) return FACE[3];
    if (z > headAt(x) - 2.2) return FACE[4];
  }
  // (moss in its lee: low on the face, and on the heads)
  const m = hash(Math.floor(x * 16), Math.floor(z / 3), 31) + (face === 't' ? 0.16 : 0.34 * Math.max(0, 1 - z / 46)) + (face === 'l' ? 0.22 * Math.max(0, -x - 0.2) : 0);
  if (m > 1.0) return face === 'r' ? MOSS[0] : m > 1.12 ? MOSS[2] : MOSS[1];
  // (the beds of the rock run aslant across it)
  const bed = Math.floor((z + (face === 'l' ? x : y) * 34 + 5 * hash(Math.floor(z / 21), 4, 17)) / 13);
  if (Math.abs((z + (face === 'l' ? x : y) * 34) / 13 - Math.round((z + (face === 'l' ? x : y) * 34) / 13)) < 0.05 && hash(bed, 8, 19) < 0.6) return P[1];
  const g = hash(bed, Math.floor((face === 'l' ? x : y) * 7 + hash(bed, 1, 23) * 3), 29);
  if (hash(Math.floor((x + y) * 26), Math.floor(z / 2), 37) < 0.05) return P[1];
  if (z < 3) return P[1];
  return g < 0.24 ? P[1] : g > 0.78 ? P[3] : P[2];
}

function lightAt(x: number, z: number, face: F, f: number): string | null {
  if (face !== 'l') return null;
  const h = riftHalf(z);
  if (h <= 0) return null;
  const r = Math.abs(x - riftAt(z));
  // (it climbs: a brighter stretch going up it, torn, another behind)
  const up = ((z / TALL) * 2 - f / STONE_FRAMES + 4 + 0.12 * hash(Math.floor(z / 4), 2, 41)) % 1;
  const hot = up < 0.34;
  if (r < h) return r < h * (hot ? 0.75 : 0.4) ? (hot ? LIGHT[3] : LIGHT[2]) : hot ? LIGHT[2] : LIGHT[1];
  const e = (r - h) * 32;
  if (e < 1.2) return hot ? LIGHT[1] : mix(LIGHT[1], FACE[2], 0.35);
  // (what falls on the stone beside it, in broken dots)
  if (e < (hot ? 7 : 4.5) && hash(Math.floor(x * 32), Math.floor(z), 47) > 0.32 + e * 0.1) return mix(LIGHT[0], FACE[2], 0.25 + e * 0.06);
  return null;
}

/** Tufts at its foot, before it. */
function grass(p: Px): void {
  for (let i = 0; i < 34; i++) {
    const a = hash(i, 1, 811) * 2 * Math.PI;
    const x = Math.cos(a) * (0.74 + 0.2 * hash(i, 2, 811));
    const y = Math.sin(a) * (0.32 + 0.18 * hash(i, 3, 811));
    if (x + y < -0.05) continue;
    const bx = Math.round(OX + (x - y) * 32);
    const by = Math.round(OY + (x + y) * 16);
    const tall = 3 + Math.floor(6 * hash(i, 4, 811));
    const lean = hash(i, 5, 811) - 0.5;
    for (let k = 0; k < tall; k++) p.set(bx + Math.round(lean * k), by - k, MOSS[k > tall - 2 ? 3 : k > 1 ? 2 : 1]);
  }
}

/** A SEAL let into its cup: `clean` a cut stone alight, aslant as the face is; else a round stud of bronze, its raised rim lit from the upper left and
 *  dark at the lower right, a low boss in the middle of it. */
export function seal(clean: boolean): Sprite {
  const p = new Px(16, 18);
  for (let py = 0; py < 18; py++) for (let px = 0; px < 16; px++) {
    const u = px + 0.5 - 8;
    const v = -(py + 0.5 - 9 - u * 0.5);
    if (clean) {
      const q = Math.abs(u) * 1.15 + Math.abs(v) * 0.85;
      if (q > 5.4) continue;
      p.set(px, py, q > 4.3 ? '#0c6a80' : v > 0.6 && u < 0 ? LIGHT[3] : v > 0.6 ? LIGHT[2] : u < 0 ? LIGHT[1] : LIGHT[0]);
    } else {
      // (round on the screen, not aslant: at a glance no cut stone)
      const y = py + 0.5 - 9;
      const q = Math.hypot(u, y);
      if (q > 5.1) continue;
      const lit = -(u + y) / Math.SQRT2;
      if (q > 3.7) p.set(px, py, lit > 2.6 ? '#ffdf9c' : lit > 0.4 ? '#e09a4e' : lit > -2.6 ? '#7c4a22' : '#3c200e');
      else if (q > 2.5) p.set(px, py, lit > 0 ? '#5e3516' : '#94592a');
      else p.set(px, py, lit > 0.9 ? '#ffd48a' : lit > -0.9 ? '#cf8640' : '#8e5426');
    }
  }
  return p.sprite(8, 9, GRAIN);
}
