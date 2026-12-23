// THE WAYPOINT HOME (ONE FLOOR IS ONE RUN, godot/scripts/one_floor.gd, behind its switch): what stands at the end of a floor once
// its boss is dead, and takes the hero home. Its pictures, for godot/assets/home_way (tools/godot_home_way.ts):
//   THE RING STONE (`dais`): a round of dressed stone in two steps, three tiles across, its cuts the waypoint's own (art/crypt_ways.ts:
//     the ring, the eight marks, the small ring and the disc), bigger; `daisLit` those cuts alight, alone, the light going round.
//   THE THREE STANDING STONES round the far side of it (`stone`, a tall one and a lower one), leaning in a little, a cut down each of
//     the two faces the eye sees; `stoneLit` those cuts alight.
//   `cracks`: the floor split over what is coming up, the light in the splits; `broken`: the floor's stones heaved up round it, after.
//   `chunk`, `puff`: what is thrown up, and the dust.
//   `well`: the same ring, smaller, on the landing two steps down in the stairwell a boss's death opens (art/crypt_ways.ts makeStairwell:
//     laid over its picture), in that floor's stone; `small`: the ring by itself, for a cave's mouth and the other ways out.
// Everything cyan is the friend's light. Every pixel is what the eye's line meets, looking down as the game does.
import { Px } from '../engine/px';
import type { Sprite } from '../engine/px';
import { CYAN, GRAIN, SPARK, hash, mix } from './kit';
import type { Theme } from './ground';

const LIGHT = [CYAN[0], CYAN[2], CYAN[3], SPARK[4]] as const;
/** The road home's own stone: one stone on every floor, a cold grey, so that it is known again wherever it stands. */
const TOP = ['#23262f', '#3a3f4c', '#4c5362', '#626a7a', '#8891a1'] as const;
const LIT = ['#1c1f28', '#2f3440', '#424858', '#565e6f', '#7b8496'] as const;
const SHADE = ['#12141b', '#1d2029', '#282c38', '#343947', '#4a5162'] as const;
export const HOME_FRAMES = 12;
export const BIG_R = 1.5;
export const BIG_H = 14;
export const SMALL_R = 0.75;

type Hit = string | null;
/** Paint what the eye's line meets: `at` is asked at each point of it, from `top` picture pixels up down to the floor (or `floor`). */
function look(w: number, h: number, ox: number, oy: number, top: number, floor: number, at: (x: number, y: number, z: number, face: 't' | 'l' | 'r') => Hit, solid: (x: number, y: number, z: number) => boolean): Px {
  const p = new Px(w, h);
  const D = 1 / 128;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const sx = (px + 0.5 - ox) / 32;
    const sk = (py + 0.5 - oy + top) / 16;
    const fx = (sk + sx) / 2;
    const fy = (sk - sx) / 2;
    for (let d = 0; ; d += D) {
      const z = top - 32 * d;
      if (z < floor) break;
      const x = fx - d;
      const y = fy - d;
      if (!solid(x, y, z)) continue;
      // (which face it is: come in from above, from the right (+x) or from the left (+y))
      const face = !solid(x, y, z + 0.9) ? 't' : !solid(x + D * 1.5, y, z) ? 'r' : 'l';
      const c = at(x, y, z, face);
      if (c) p.set(px, py, c);
      break;
    }
  }
  return p;
}

function gap(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const S = (u: number, v: number): [number, number] => [(u - v) * 32, (u + v) * 16];
  const [px, py] = S(x, y);
  const [qx, qy] = S(ax, ay);
  const [rx, ry] = S(bx, by);
  const dx = rx - qx;
  const dy = ry - qy;
  const t = Math.max(0, Math.min(1, ((px - qx) * dx + (py - qy) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - qx - t * dx, py - qy - t * dy);
}
/** The waypoint's own cuts (art/crypt_ways.ts cutAt), at `k` times their size, their lines `w` picture pixels wide. */
function cut(x: number, y: number, k: number, w: number): 0 | 1 | 2 | 3 | 4 {
  const r = Math.hypot(x, y) / k;
  if (Math.abs(r - 0.55) < 0.034) return 1;
  if (r < 0.1) return 4;
  if (Math.abs(r - 0.17) < 0.024) return 3;
  if (r < 0.22 || r > 0.47) return 0;
  const n = Math.round((Math.atan2(y, x) / Math.PI) * 4);
  const ux = Math.cos((n * Math.PI) / 4) * k;
  const uy = Math.sin((n * Math.PI) / 4) * k;
  if (gap(x, y, ux * 0.25, uy * 0.25, ux * 0.42, uy * 0.42) < w) return 2;
  if (gap(x, y, ux * 0.42 - uy * 0.06, uy * 0.42 + ux * 0.06, ux * 0.42 + uy * 0.06, uy * 0.42 - ux * 0.06) < w) return 2;
  return 0;
}
const turn = (x: number, y: number): number => (Math.atan2(x - y, -(x + y)) + 2 * Math.PI) % (2 * Math.PI);
function litCut(c: 1 | 2 | 3 | 4, a: number, f: number): string {
  const head = (f / HOME_FRAMES) * 2 * Math.PI;
  const swell = 0.5 + 0.5 * Math.sin(head);
  if (c === 4) return swell > 0.6 ? LIGHT[3] : LIGHT[2];
  if (c === 3) return LIGHT[2];
  const behind = (head - a + 4 * Math.PI) % (2 * Math.PI);
  return behind < 0.5 ? LIGHT[3] : behind < 2.2 ? LIGHT[2] : LIGHT[1];
}

/** THE RING STONE: `f` < 0 the stone, its cuts dark; else the cuts alone, alight, at frame `f`. */
export function ringStone(f: number, big = true): Sprite {
  const R = big ? BIG_R : SMALL_R;
  const H = big ? BIG_H : 7;
  const IN = big ? 1.2 : SMALL_R;
  const k = big ? 2.0 : 1.12;
  const w = Math.ceil(R * 92) + 8;
  const h = Math.ceil(R * 46) + H + 8;
  const ox = w / 2;
  const oy = Math.ceil(R * 23) + H + 4;
  const solid = (x: number, y: number, z: number) => {
    const r = Math.hypot(x, y);
    return z <= (r < IN ? H : r < R ? H * 0.5 : -99);
  };
  const p = look(w, h, ox, oy, H, 0.01, (x, y, z, face) => {
    const r = Math.hypot(x, y);
    const a = turn(x, y);
    if (face === 't') {
      const c = z > H - 1.2 ? cut(x, y, k, big ? 1.6 : 1.05) : 0;
      if (f >= 0) return c ? litCut(c, a, f) : null;
      if (c) return mix(TOP[0], LIGHT[0], 0.22);
      const edge = r < IN ? IN : R;
      if (r > edge - 0.05) return x + y < 0 ? TOP[4] : TOP[3];
      if (r > IN && r < IN + 0.06) return TOP[0];
      const n = r < IN ? 8 : 14;
      const u = (a / (2 * Math.PI)) * n + 0.5;
      if (Math.abs(u - Math.round(u)) * r * (6.28 / n) < 0.022 && r > (big ? 0.62 * k : 0.6)) return TOP[0];
      const q = hash(Math.floor(u) % n, r < IN ? 1 : 2, 403);
      // (worn: a pit here and there)
      if (hash(Math.floor(x * 14), Math.floor(y * 14), 407) < 0.05) return TOP[1];
      return q < 0.35 ? TOP[3] : TOP[2];
    }
    if (f >= 0) return null;
    const v = (r < IN ? H : H * 0.5) - z;
    const s = (y - x) / Math.max(0.01, r);
    const F = s > 0.2 ? LIT : s < -0.2 ? SHADE : ([SHADE[0], mix(LIT[1], SHADE[1], 0.5), mix(LIT[2], SHADE[2], 0.5), LIT[3], LIT[4]] as const);
    const u = (a / (2 * Math.PI)) * 14 + 0.5;
    if (Math.abs(u - Math.round(u)) * r * 0.45 < 0.02) return F[0];
    return v < 1.3 ? F[4] : z < 1.2 ? F[0] : F[2];
  }, solid);
  return p.sprite(ox, oy, GRAIN);
}

/** A STANDING STONE, `tall` picture pixels: `f` < 0 the stone; else the cut down its two faces alone, alight. */
export function standingStone(tall: number, seed: number, f: number): Sprite {
  const w = 60;
  const h = tall + 40;
  const ox = w / 2;
  const oy = h - 18;
  const half = (z: number) => 0.33 - 0.12 * (z / tall) - (z > tall - 12 ? (z - tall + 12) * 0.012 : 0);
  const solid = (x: number, y: number, z: number) => {
    // (its top broken off aslant; its edges worn)
    const top = tall - 5 - (x - y) * 16 * (seed % 2 ? 1 : -0.7) - 4 * hash(Math.floor((x - y) * 9), seed, 71);
    if (z > top) return false;
    const c = half(z) - 0.02 * hash(Math.floor(z / 7), seed + (x > y ? 1 : 0), 73);
    return Math.abs(x) < c && Math.abs(y) < c && Math.abs(x) + Math.abs(y) < c * 1.75;
  };
  const p = look(w, h, ox, oy, tall, 0.01, (x, y, z, face) => {
    const u = face === 'l' ? x : y;
    // THE CUT: a line down the face, three strokes across it, a ring at its head
    const m = z / tall;
    const px = u * 32;
    const ring = Math.hypot(px, (m - 0.74) * tall * 0.9);
    const isCut = face !== 't' && ((Math.abs(px) < 1.1 && m > 0.16 && m < 0.66)
      || Math.abs(ring - 5) < 1.05 || ring < 1.4
      || [0.24, 0.38, 0.52].some((s, i) => Math.abs(m * tall - s * tall - Math.abs(px) * (i % 2 ? -0.7 : 0.7)) < 1.1 && Math.abs(px) < 5));
    if (f >= 0) return isCut ? (((m * HOME_FRAMES - f + 24) % HOME_FRAMES) < 3 ? LIGHT[3] : LIGHT[2]) : null;
    const F = face === 't' ? TOP : face === 'l' ? LIT : SHADE;
    if (isCut) return mix(F[0], LIGHT[0], 0.2);
    if (face === 't') return TOP[3];
    const c = half(z);
    if (u > c - 0.05) return F[4];
    const g = hash(Math.floor(z / 9 + hash(Math.floor(u * 7), seed, 5) * 2), Math.floor(u * 6), 77 + seed);
    if (hash(Math.floor(u * 22), Math.floor(z / 3), 79 + seed) < 0.05) return F[1];
    if (z < 5) return F[1];
    return g < 0.22 ? F[1] : g > 0.8 ? F[3] : F[2];
  }, solid);
  return p.sprite(ox, oy, GRAIN);
}

/** How far out the floor is split, tiles. */
export const SPLIT_R = 2.0;
/** The splits' lines: from near the middle out, forking. */
function splits(): [number, number, number, number, number][] {
  const out: [number, number, number, number, number][] = [];
  for (let i = 0; i < 11; i++) {
    let a = (i / 11) * 2 * Math.PI + 0.35 * hash(i, 1, 501);
    let x = Math.cos(a) * 0.15;
    let y = Math.sin(a) * 0.15;
    const long = 0.72 + 0.28 * hash(i, 2, 501);
    for (let s = 0; s < 6; s++) {
      a += (hash(i, s + 3, 503) - 0.5) * 0.9;
      const r0 = (s / 6) * SPLIT_R * long;
      const nx = x + Math.cos(a) * (SPLIT_R * long) / 6;
      const ny = y + Math.sin(a) * (SPLIT_R * long) / 6;
      out.push([x, y, nx, ny, r0]);
      if (hash(i, s, 505) < 0.4 && s > 1) out.push([nx, ny, nx + Math.cos(a + 0.9) * 0.3, ny + Math.sin(a + 0.9) * 0.3, r0 + 0.3]);
      x = nx;
      y = ny;
    }
  }
  return out;
}
/** THE FLOOR SPLIT, `k` (0 to 1) of the way out: dark splits with the light in them. */
export function cracks(k: number): Sprite {
  const w = 280;
  const h = 144;
  const ox = w / 2;
  const oy = h / 2;
  const p = new Px(w, h);
  const L = splits();
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const sx = (px + 0.5 - ox) / 32;
    const sk = (py + 0.5 - oy) / 16;
    const x = (sk + sx) / 2;
    const y = (sk - sx) / 2;
    let best = 9;
    let r = 0;
    for (const s of L) {
      if (s[4] > k * SPLIT_R) continue;
      const g = gap(x, y, s[0], s[1], s[2], s[3]) - 1.6 * k * (1 - s[4] / SPLIT_R / 1.2);
      if (g < best) { best = g; r = s[4]; }
    }
    if (best < 0.6) p.set(px, py, r < SPLIT_R * 0.35 * k ? LIGHT[3] : r < SPLIT_R * 0.7 * k ? LIGHT[2] : LIGHT[1]);
    else if (best < 1.9) p.set(px, py, '#0b0a10');
  }
  return p.sprite(ox, oy, GRAIN);
}

/** THE FLOOR HEAVED UP round it, once it is through: flags tipped up on their edges and lumps, in a ring; painted light, tinted by the floor. */
export function broken(): Sprite {
  const w = 300;
  const h = 170;
  const ox = w / 2;
  const oy = h / 2 + 8;
  const S: { x: number; y: number; r: number; z: number; tip: number; a: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 2 * Math.PI + 0.12 * hash(i, 1, 601);
    const r = 1.62 + 0.42 * hash(i, 2, 601);
    S.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, r: 0.1 + 0.13 * hash(i, 3, 601), z: 3 + 6 * hash(i, 4, 601), tip: 9 + 12 * hash(i, 5, 601), a });
  }
  const heightAt = (x: number, y: number): number => {
    let z = -99;
    for (const s of S) {
      const dx = x - s.x;
      const dy = y - s.y;
      const out = dx * Math.cos(s.a) + dy * Math.sin(s.a);
      const side = -dx * Math.sin(s.a) + dy * Math.cos(s.a);
      if (Math.abs(out) < s.r && Math.abs(side) < s.r * 1.25) z = Math.max(z, s.z - out * s.tip);
    }
    return z;
  };
  const p = look(w, h, ox, oy, 14, 0.01, (x, y, z, face) => {
    const F = face === 't' ? ['#5a5660', '#8b8792', '#a9a5b0', '#bfbbc6', '#dcd8e2'] : face === 'l' ? ['#3c3942', '#625e69', '#7a7682', '#8d8995', '#a8a4b0'] : ['#26242b', '#3d3a43', '#4c4953', '#5a5662', '#6f6b77'];
    const g = hash(Math.floor(x * 9), Math.floor(y * 9), 611);
    return g < 0.18 ? F[1] : g > 0.85 ? F[3] : F[2];
  }, (x, y, z) => z <= heightAt(x, y));
  return p.sprite(ox, oy, GRAIN);
}

/** A LUMP of the floor thrown up (`n` 0 to 5), light, tinted by the floor. */
export function chunk(n: number): Sprite {
  const R = 3 + (n % 3) * 2;
  const s = R * 2 + 4;
  const p = new Px(s, s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const dx = x + 0.5 - s / 2;
    const dy = (y + 0.5 - s / 2) * 1.2;
    const a = Math.atan2(dy, dx);
    if (Math.hypot(dx, dy) > R * (0.72 + 0.28 * hash(Math.floor((a + 3.2) * 1.4), n, 701))) continue;
    p.set(x, y, dy < -R * 0.25 ? '#cfcbd6' : dx < 0 ? '#8f8b97' : '#56525d');
  }
  return p.sprite(s / 2, s / 2, GRAIN);
}

/** A PUFF of dust at a stage of its life (`n` 0 to 4: thick and small, to wide and torn). */
export function puff(n: number): Sprite {
  const R = 9 + n * 4;
  const s = R * 2 + 4;
  const p = new Px(s, s);
  for (let y = 0; y < s; y += 2) for (let x = 0; x < s; x += 2) {
    const dx = x + 1 - s / 2;
    const dy = (y + 1 - s / 2) * 1.35;
    const r = Math.hypot(dx, dy) / R;
    const edge = 0.7 + 0.3 * hash(Math.floor((Math.atan2(dy, dx) + 3.2) * 1.9), n, 711);
    if (r > edge) continue;
    if (hash(x, y, 713 + n) < n * 0.17 + (r > edge * 0.7 ? 0.15 : 0)) continue;
    p.rect(x, y, 2, 2, dy < -R * 0.2 ? '#c9c4cf' : dy < R * 0.25 ? '#a39eab' : '#7d7886');
  }
  return p.sprite(s / 2, s / 2, GRAIN);
}

/** THE LANDING IN THE STAIRWELL: two steps down (`WELL_DOWN` picture pixels), the ring let into it; the stairwell's own measures. */
export const WELL_DOWN = 12;
export const WELL_AT = [1.42, 0.62] as const;
export function well(theme: Theme, way: 'x' | 'y', f: number): Sprite {
  const LONG = 2.4;
  const WIDE = 1.25;
  const KH = 6;
  const w = 180;
  const h = 110;
  const ox = 70;
  const oy = 24;
  const p = new Px(w, h);
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const sx = (px + 0.5 - ox) / 32;
    const sk = (py + 0.5 - oy + KH) / 16;
    const fx = (sk + sx) / 2;
    const fy = (sk - sx) / 2;
    for (let d = 0; d < 0.8; d += 1 / 256) {
      const al = way === 'x' ? fx - d : fy - d;
      const ac = way === 'x' ? fy - d : fx - d;
      const z = KH - 32 * d;
      const inside = al >= 0 && al < LONG && ac >= 0 && ac < WIDE;
      if (!inside && z <= KH && z > 0 && al < LONG + 0.18 && ac < WIDE + 0.18 && al >= 0 && ac >= -0.18) break;
      if (!inside && z <= 0) break;
      const u = al - WELL_AT[0];
      const v = ac - WELL_AT[1];
      const r = Math.hypot(u, v);
      const top = r < 0.6 ? -WELL_DOWN + 3 : al >= 0.5 ? -WELL_DOWN : al >= 0.25 ? -12 : -6;
      if (al < 0.5) { if (z <= top) break; continue; }
      if (z > top) continue;
      const x = way === 'x' ? u : v;
      const y = way === 'x' ? v : u;
      if (r < 0.6) {
        const c = top - z < 0.3 ? cut(x, y, 0.94, 1.0) : 0;
        if (f >= 0) { if (c) p.set(px, py, litCut(c, turn(x, y), f)); }
        else p.set(px, py, top - z >= 0.3 ? (y > x ? LIT[1] : SHADE[1]) : c ? mix(TOP[0], LIGHT[0], 0.22) : r > 0.565 ? (x + y < 0 ? TOP[3] : TOP[1]) : TOP[2]);
      } else if (f < 0) {
        const j = Math.abs(al * 2 - Math.round(al * 2)) < 0.05 || Math.abs(ac * 1.6 - Math.round(ac * 1.6)) < 0.04;
        p.set(px, py, j ? theme.mortar : mix(theme.slab[hash(Math.floor(al * 2), Math.floor(ac * 1.6), 801) < 0.4 ? 1 : 2], '#000000', 0.25));
      }
      break;
    }
  }
  return p.sprite(ox, oy, GRAIN);
}
