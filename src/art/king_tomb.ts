// THE KING'S TOMB ANEW: floor 1, made solid under one moon (solid/world.ts knows how; this file knows only the tomb). Its stuffs and how they
// are worked, what stands in it, and how each of its four layings is lit. Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd
// and prison_anew.gd. THE MODEL OF A PLACE: docs/audit/2026-12-23/prison/HOW.md says how another is made like it.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, chain, h2, limbs, noise, oct, taper } from './solid/shapes';
import type { F3, Limb } from './solid/shapes';
import { hangs, needs, ribOver, rootIn, vault, vaultAt } from './king_vault';
import type { Hole, Window } from './king_vault';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;

// --- the stuffs ---
export const FLAG = 0, MARBLE = 1, BARK = 2, MOSS = 3, BRONZE = 4, IRON = 5, CLOTH = 6, BONE = 7, WATER = 8, BRASS = 9, MIST = 10;
export const STUFFS: Stuff[] = [
  /* flag   */ { warm: true, tones: [[18, 18, 44], [26, 29, 64], [36, 43, 88], [50, 62, 112], [70, 88, 140], [102, 124, 170], [146, 168, 200], [194, 212, 226], [236, 244, 242]] },
  /* marble */ { warm: true, tones: [[22, 18, 46], [34, 29, 68], [49, 44, 94], [68, 65, 120], [94, 96, 150], [130, 136, 182], [174, 180, 208], [216, 218, 226], [248, 245, 236]] },
  /* bark   */ { warm: true, tones: [[24, 16, 38], [40, 25, 54], [60, 37, 66], [84, 54, 76], [112, 78, 86], [146, 110, 102], [184, 152, 126], [218, 196, 162], [242, 230, 202]] },
  /* moss   */ { tones: [[16, 24, 42], [20, 37, 54], [28, 54, 62], [40, 74, 66], [60, 98, 68], [92, 130, 76], [122, 148, 112], [162, 182, 146], [208, 218, 190]] },
  /* bronze */ { warm: true, tones: [[16, 26, 46], [22, 41, 62], [31, 60, 76], [44, 86, 90], [62, 116, 106], [94, 152, 128], [126, 170, 144], [168, 196, 162], [212, 222, 192]] },
  /* iron   */ { warm: true, tones: [[18, 16, 36], [25, 24, 50], [35, 35, 66], [48, 50, 84], [66, 70, 104], [92, 98, 132], [132, 140, 168], [184, 192, 210], [234, 240, 248]] },
  /* cloth  */ { warm: true, tones: [[28, 14, 44], [46, 20, 60], [70, 28, 72], [98, 38, 80], [128, 52, 84], [158, 76, 92], [190, 110, 110], [216, 154, 142], [238, 200, 182]] },
  /* bone   */ { warm: true, tones: [[32, 25, 50], [50, 41, 70], [74, 63, 92], [102, 92, 114], [134, 124, 134], [168, 158, 156], [200, 192, 178], [228, 222, 202], [250, 246, 228]] },
  /* water  */ { tones: [[16, 20, 48], [20, 30, 66], [27, 42, 86], [38, 60, 110], [56, 86, 138], [88, 124, 172], [136, 170, 206], [192, 216, 232], [242, 250, 252]] },
  /* brass  */ { warm: true, tones: [[26, 16, 40], [42, 26, 52], [64, 40, 58], [92, 58, 60], [128, 84, 60], [172, 122, 66], [216, 170, 92], [246, 214, 146], [255, 246, 214]] },
  /* mist   */ { tones: [[28, 29, 66], [33, 35, 76], [39, 42, 88], [46, 51, 101], [55, 62, 115], [67, 76, 130], [82, 93, 147], [102, 115, 166], [130, 144, 188]] },
];
const TORCH: RGB[] = [[40, 18, 40], [68, 28, 44], [102, 42, 44], [140, 62, 46], [178, 90, 52], [212, 124, 64], [236, 164, 88], [250, 204, 128], [255, 238, 184]];
/** The morning: the dark lifts and warms, what was moonlight is low sun. */
function day(c: RGB, i: number, m: number): RGB {
  const g = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2, sun = mn(1, mx(0, (i - 4) / 2));
  const shade: RGB = [c[0] * 0.8 + 46, c[1] * 0.8 + 38, c[2] * 0.62 + 46], k = m === MARBLE || m === FLAG || m === WATER ? 1 : 0.55;
  const gold: RGB = [g * 1.06 * k + c[0] * 1.02 * (1 - k) + 24, g * 0.95 * k + c[1] * 0.96 * (1 - k) + 14, g * 0.72 * k + c[2] * 0.76 * (1 - k)];
  if (m === MIST) return i > 5 ? [[176, 158, 150], [226, 200, 156], [252, 232, 184]][i - 6] as RGB : [c[0] * 0.95 + 50, c[1] * 0.9 + 44, c[2] * 0.62 + 62]; // (it is the sun that lies in the water)
  return [0, 1, 2].map((q) => mn(255, shade[q] * (1 - sun) + gold[q] * sun)) as RGB;
}

// --- how its floor and its stone are worked ---
const slabs = new Map<number, Int16Array>();
const M = 6;
/** The floor's slabs, in cells of half a tile: a tile each and nearly all alike, one in four of them halved, none larger (docs/audit/2026-12-23/scale/THE_SCALE.md). */
function slab(i: number, j: number): Int16Array {
  const bi = Math.floor(i / M), bj = Math.floor((j + (bi & 1) * 3) / M), key = bi * 4096 + bj;
  let g = slabs.get(key);
  if (!g) {
    const G = (g = new Int16Array(M * M * 4));
    const go = (x: number, y: number, w: number, h: number, s: number): void => {
      if (w <= 2 && h <= 2 && (w * h <= 2 || h2(s, key) < 0.76)) {
        for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) G.set([x, y, w, h], (b * M + a) * 4);
        return;
      }
      const v = w === h ? h2(s, key, 1) < 0.5 : w > h, l = v ? w : h, c = l <= 3 ? 1 + Math.floor(h2(s, key, 2) * (l - 1)) : h2(s, key, 3) < 0.12 ? 3 : 2 * (1 + Math.floor(h2(s, key, 2) * (l / 2 - 1)));
      if (v) (go(x, y, c, h, s * 2), go(x + c, y, w - c, h, s * 2 + 1)); else (go(x, y, w, c, s * 2), go(x, y + c, w, h - c, s * 2 + 1));
    };
    go(0, 0, M, M, 1);
    slabs.set(key, g);
  }
  return g;
}
type Brass = { x: number; y: number; alongX: boolean; k: number };
type Pool = { x: number; y: number; rx: number; ry: number; s: number };
let brasses: Brass[] = [], pools: Pool[] = [], sunk = new Uint8Array(0);

/** THE KING'S BRASS, let into the floor: how high its metal stands (u: feet -1.7, crown +1.6; v across). -1: not on it. */
function brassHigh(u: number, v: number): number {
  const a = ab(v);
  if (ab(u) > 2 || a > 0.95) return -1;
  if (ab(u) > 1.86 || a > 0.81) return 0.05 - 0.05 * mx(0, ab(mx((ab(u) - 1.93) / 0.07, (a - 0.88) / 0.07)) - 0.6);
  const robe = u < 0.5 ? 0.34 + (0.5 - u) * 0.08 : 0.46 - mx(0, u - 0.66) * 1.0;
  let h = 0;
  const arch = ab(Math.hypot(mx(0, u - 0.86), v) - 0.68);
  if (arch < 0.05 && u > -1.7) h = 0.045;
  if (u > -1.66 && u < 1.0 && a < robe) {
    h = 0.13 * Math.sqrt(1 - (a / robe) ** 2 * 0.92) + 0.02;
    if (u < 0.2) h += 0.035 * (ab(((v * (4.4 - u * 0.5) + 20.5) % 1) - 0.5) * 2 - 0.5); // (the robe's folds)
  }
  if (ab(u - 0.46) < 0.09 && a < 0.36) h = mx(h, 0.17 - ab(u - 0.46) * 0.5); // (his arms, crossed on the hilt)
  if (a < 0.06 && u < 0.4 && u > -1.35) h = mx(h, 0.21 - a * 1.1);
  if (ab(u - 0.3) < 0.05 && a < 0.24) h = mx(h, 0.2);
  const hd = Math.hypot((u - 1.17) * 0.88, v);
  if (hd < 0.23) {
    h = 0.24 * Math.sqrt(1 - (hd / 0.235) ** 2 * 0.8);
    if (a < 0.03 && u > 1.04 && u < 1.24) h += 0.05;
    if (ab(u - 1.22) < 0.035 && a > 0.05 && a < 0.13) h -= 0.09;
    if (ab(u - 1.03) < 0.02 && a < 0.08) h -= 0.06;
    if (u < 1.06) h += 0.02 * (ab(((v * 22 + 20) % 1) - 0.5) * 2);
  }
  if (u > 1.32 && u < 1.46 + 0.16 * ab(((v * 6 + 20.5) % 1) - 0.5) * 2 && a < 0.27) h = 0.23 - a * 0.2;
  return h;
}
const G1 = 2;
/** How a stone differs from the rest: one in eight by a tone, the others hardly. */
const tone = (s: number): number => (s < 0.0625 ? -0.62 : s > 0.9375 ? 0.62 : (s - 0.5) * 0.3);
function floorSkin(px0: number, py0: number, i0: number, j0: number): void {
  let px = px0 * G1, py = py0 * G1; const i = Math.floor(px), j = Math.floor(py);
  const bi = Math.floor(i / M), jj = j + (bi & 1) * 3, bj = Math.floor(jj / M), g = slab(i, j), q = ((jj - bj * M) * M + (i - bi * M)) * 4;
  const ax = bi * M + g[q], ay = bj * M + g[q + 1] - (bi & 1) * 3, w = g[q + 2], h = g[q + 3], fx = px - ax, fy = py - ay;
  const s = h2(ax, ay, 3), ed = mn(fx, fy, w - fx, h - fy);
  const chip = (0.026 + 0.04 * mx(0, noise(px * 3.1, py * 3.1, 7) - 0.62) * 4) * G1;
  let v = tone(s) + (noise(ax * 0.21, ay * 0.21, 2) - 0.5) * 0.9; // (a slab is of one tone; its neighbours are near it, so that the large patches are made of whole slabs)
  S.m = FLAG;
  if (ed < chip) { v -= 1.05; if (noise(px * 0.7, py * 0.7, 8) > 0.78) S.m = MOSS, (v += 0.7); }
  else if (fx < chip + 0.03 * G1 || h - fy < chip + 0.03 * G1) v += 0.6; // (the edge toward the moon)
  else if (w - fx < chip + 0.024 * G1 || fy < chip + 0.024 * G1) v -= 0.4;
  else {
    if (s > 0.8 && s < 0.89) { const cr = ab(fy - h * 0.5 - (noise(px * 2.3, ax, 5) - 0.5) * 0.9 - (fx - w / 2) * (s - 0.85) * 9); if (cr < 0.018) v -= 1.5; else if (cr < 0.045) v += 0.5; }
  }
  px = px0; py = py0;
  if (noise(px * 0.38 + 9, py * 0.38, 12) > 0.6 && S.m === FLAG) { v -= 0.12; S.gloss = 0.12; }
  S.v = v;
  for (const b of brasses) {
    const u = (b.alongX ? px - b.x : -(py - b.y)) / b.k, c = (b.alongX ? py - b.y : px - b.x) / b.k, z = brassHigh(u, c);
    if (z < 0) continue;
    // DARK METAL: the light catches hard on what is turned to it, his face, his edges; green only where it lies low
    const e = 0.02, gu = (brassHigh(u + e, c) - brassHigh(u - e, c)) / (2 * e), gc = (brassHigh(u, c + e) - brassHigh(u, c - e)) / (2 * e);
    const gx = b.alongX ? gu : gc, gy = b.alongX ? gc : -gu, turn = gx * 0.92 - gy * 0.38;
    S.m = z < 0.012 ? (noise(px * 2.2, py * 2.2, 3) > 0.62 ? BRONZE : IRON) : z < 0.05 && noise(px * 5, py * 5, 4) > 0.66 ? BRONZE : BRASS;
    S.v = z < 0.012 ? -1.7 : -0.7 + turn * 2.2 + z * 3;
    S.lit = z < 0.012 ? (S.m === BRONZE ? 3 : 2) : mx(1.6, mn(8, 3.0 + z * 7 + turn * 5.5));
    S.gloss = 0;
    return;
  }
  if (sunk[j0 * A.W + i0]) {
    let k = 9;
    for (const p of pools) if (ab(px - p.x) < 7 && ab(py - p.y) < 7) k = mn(k, Math.hypot((px - p.x) / p.rx, (py - p.y) / p.ry) + (noise(px * 1.1, py * 1.1, p.s) - 0.5) * 0.5);
    S.water = k;
    if (k < 1.12) { S.v -= 0.9; S.gloss = 0.6; }
  }
}
/** DRESSED STONE at (u along it, z up): courses 11 dots high, blocks of half a tile to a tile; under the edge a little larger. `left`: which end the moon is on. */
function course(u: number, z: number, left: boolean): number {
  const deep = z < 0, ch = deep ? 0.36 : 0.29, c = Math.floor(z / ch), len = (deep ? 0.75 : 0.56) + 0.3 * h2(c, 3, 11), q = u / len + h2(c, 5, 12), b = Math.floor(q);
  const fu = (q - b) * len, fv = z - c * ch, j = 0.02 + 0.04 * mx(0, noise(u * 3, z * 3, 14) - 0.66) * 3, v = tone(h2(b, c, 13));
  return v + (mn(fu, len - fu, fv, ch - fv) < j ? -1.05 : ch - fv < j + 0.03 ? 0.55 : fv < j + 0.02 ? -0.3 : (left ? fu : len - fu) < j + 0.03 ? 0.4 : 0);
}
/** The same on a thing that stands by itself, up to `top`: its two sides are one run of stones round its corner. */
const coursed = (top: number): F3 => (x, y, z) => (z > top - 0.02 || z < 0.01 ? 0 : course(x + y, z, true));
function stoneSkin(px: number, py: number, pz: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  let v = 0;
  const up = nz > 0.75;
  if (what !== 3 && !Number.isNaN(u)) {
    // DRESSED STONE: courses, each block's edges
    v += course(u, pz, ny > 0.5);
    // water has run down it: dark streaks, moss where they end
    const st = noise(u * 2.6, 3.3, 16) * 0.75 + noise(u * 8, pz * 0.4, 17) * 0.25;
    if (st > 0.66) { v -= 0.55; S.gloss = 0.4; if (pz < 0.55 + st * 0.6 && noise(u * 5, pz * 5, 18) > 0.58) (S.m = MOSS), (v += 0.6); }
  } else {
    v += (noise(px * 3 + pz * 2, py * 3 - pz * 2, 19) - 0.5) * 0.5 + 0.25;
    if (up && what !== 3 && noise(px * 2.1, py * 2.1, 20) > 0.8) (S.m = MOSS), (v -= 0.2);
  }
  if (up && what === 2) {
    // (a wall's head: coping stones of half a tile)
    const a = px * 2, b = py * 2, i = Math.floor(a), j = Math.floor(b);
    v += 0.3 + tone(h2(i, j, 21)) * 0.8 - (mn(a - i, b - j) < 0.07 ? 0.5 : 0);
    if (noise(px * 1.1, py * 1.1, 22) + (noise(px * 7, py * 7, 26) - 0.5) * 0.6 > 0.86) (S.m = MOSS), (v += (noise(px * 9, py * 9, 28) - 0.4) * 1.6);
  }
  S.v = v;
}
const SKIN: Skin = {
  water: WATER, mist: MIST, worked: [MARBLE, FLAG], floor: floorSkin, stone: stoneSkin,
  other: (m, x, y, z, nz) => {
    if (m === BARK) {
      S.v = (noise((x - y) * 15 + noise(z * 2, x, 27) * 3, z * 2.4 + (x + y) * 2, 23) - 0.5) * 2.1;
      if (nz > 0.5 && noise(x * 3, y * 3 + z, 24) > 0.74) (S.m = MOSS), (S.v += 0.2);
    } else if (m === CLOTH) S.v = (noise(x * 4 + y * 4, z * 2.2, 25) - 0.5) * 1.1;
    else if (m === IRON) (S.gloss = 0.3), (S.v = -0.7);
    else S.gloss = 0.6;
  },
  airTop: 11.7, airStep: 0.05, airSteps: [[3.6, 2.15], [1.7, 1.65], [0.25, 1.1]],
  ripple: (x, y) => { let r = 0; for (const p of pools) { const q = Math.hypot(x - p.x - 0.6, y - p.y + 0.4); if (q < 1.7) r += Math.sin(q * 15) * (1 - q / 1.7); } return r * 0.8; },
};

// --- its figures ---
/** A KING OF STONE, standing: (u across, w out of the wall, z up from his feet), 1.75 high; `bone`: dead in his armour. */
export function king(u: number, w: number, z: number, bone: number): number {
  const a = ab(u), fold = 0.028 * (ab(((u * 9 + 20) % 1) - 0.5) * 4 - 1);
  let d = taper(u, w, z, 0, 0.95, 0.29, 0.19, 0.72) + (z < 0.9 ? fold * (w > 0 ? 1 : 0) : 0);
  d = mn(d, taper(u, w, z, 0.85, 1.32, 0.25, 0.17, 1.12), mx(ab(z - 1.29) - 0.06, a - 0.34 + mx(0, z - 1.27) * 1.2, ab(w) - 0.17), box(a, w, z, 0.31, -0.04, 0.72, 0.055, 0.15, 0.6));
  d = mn(d, capsule(a, w, z, [0.33, 0.0, 1.22], [0.3, 0.13, 0.98], 0.07, 0.065), capsule(a, w, z, [0.3, 0.13, 0.98], [0.03, 0.25, 0.96], 0.062, 0.05));
  d = mn(d, box(u, w, z, 0, 0.27, 0.5, 0.038, 0.018, 0.5), box(u, w, z, 0, 0.27, 0.88, 0.15, 0.028, 0.026), box(u, w, z, 0, 0.27, 1.03, 0.03, 0.03, 0.035));
  const hw = w - 0.03, pt = 0.055 * (ab(((u * 11 + 20.5) % 1) - 0.5) * 2);
  d = mn(d, mx(a - 0.1, ab(hw) - 0.11, ab(z - 1.49) - 0.135, (a + ab(hw)) * 0.7071 - 0.12));
  if (!bone) d = mn(d, mx(a - 0.085 + mx(0, 1.42 - z) * 0.5, ab(hw - 0.1) - 0.045, ab(z - 1.36) - 0.12));
  d = mn(d, mx(oct(u, hw, 0.135), -oct(u, hw, 0.1), 1.56 - z, z - 1.66 - pt));
  return mx(d, -box(a, hw, z, 0.045, 0.12, 1.5, 0.026, 0.05, 0.02));
}
/** A KING LYING on his tomb, plain and large: u along him (feet at -1, crown at +1), w across, z up from the lid. */
function lying(u: number, w: number, z: number): number {
  const a = ab(w), wide = u < 0.3 ? 0.27 - (u + 0.95) * 0.03 : 0.31;
  let d = mx(ab(u + 0.22) - 0.68, a - wide, z - 0.33 + a * 0.62 + mx(0, -0.55 - u) * 0.2) * 0.82; // (his body, one roof from feet to breast)
  d = mn(d, box(u, a, z, -0.92, 0.1, 0.13, 0.06, 0.07, 0.17));
  d = mn(d, mx(ab(u - 0.16) - 0.085, a - 0.33, z - 0.4 + a * 0.45)); // (his arms, crossed)
  d = mn(d, mx(ab(u - 0.72) - 0.22, a - 0.31, z - 0.09)); // (the cushion)
  d = mn(d, mx(ab(u - 0.64) - 0.15, a - 0.13, ab(z - 0.22) - 0.15, (ab(u - 0.64) + a) * 0.7071 - 0.155));
  return mn(d, mx(ab(u - 0.83) - 0.07, a - 0.18, ab(z - 0.22) - 0.18, -(a - 0.12 + mx(0, 0.1 - z))));
}
/** The Warden's one chain over a lying king: heavy, from a ring in the floor on this side to one on that. */
const tombChain = (u: number, w: number, z: number, g: number, top: number, side: number): number => {
  const a = ab(w);
  return mn(chain(u, a, z, [g, 0, top], [g + 0.04, side, top - 0.38], 0.085), chain(u, a, z, [g + 0.04, side + 0.02, top - 0.38], [g + 0.02, side + 0.06, 0.1], 0.085), mx(ab(Math.hypot(u - g, a - side - 0.2) - 0.15) - 0.035, z - 0.07, -z));
};
function chest(u: number, w: number, z: number, rx: number, ry: number, h: number): number {
  const panel = mx(ab(ab(u) - rx * 0.5) - rx * 0.36, ry - 0.045 - ab(w), ab(z - h * 0.52) - h * 0.24), end = mx(ab(w) - ry * 0.62, rx - 0.045 - ab(u), ab(z - h * 0.52) - h * 0.24);
  return mn(mx(box(u, w, z, 0, 0, h / 2, rx, ry, h / 2), -panel, -end), box(u, w, z, 0, 0, 0.07, rx + 0.1, ry + 0.1, 0.07), box(u, w, z, 0, 0, h + 0.05, rx + 0.09, ry + 0.09, 0.06));
}

// --- what is of the walls ---
const fallenRoom: { x: number; y: number }[] = [];
let CELLS: [number, number, 'x' | 'y'][] = [];
let bossRoom = { x: 0, y: 0, w: 0, h: 0 };
const inBoss = (x: number, y: number): boolean => x > bossRoom.x - 2 && y > bossRoom.y - 2 && x < bossRoom.x + bossRoom.w + 1 && y < bossRoom.y + bossRoom.h + 1;

function bays(face: 'x' | 'y', p: number, a: number, b: number): void {
  const T = A.onFace(face, p);
  const put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): void => { A.add({ f: T(f), m, box: A.faceBox(face, p, u0, w0, z0, u1, w1, z1) }); };
  const hAt = (u: number): number => { const q = mx(a, mn(b - 1, Math.floor(u))); return face === 'y' ? A.wallHeight(q, p - 1) : A.wallHeight(p - 1, q); };
  const mid = (a + b) / 2, half = (b - a) / 2, boss = face === 'y' ? inBoss(mid, p) : inBoss(p, mid);
  const plinth = boss ? 0.24 : 0.3;
  put((u, w, z) => mx(ab(u - mid) - half, w - 0.09 + mx(0, z - plinth + 0.1) * 0.8, -w - 0.3, z - plinth), MARBLE, a, 0, 0, b, 0.12, plinth);
  put((u, w, z) => (h2(Math.floor(u * 1.5), p, 31) < 0.2 ? 0.2 : mx(ab(u - mid) - half, w - 0.04 - mx(0, z - (boss ? 1.8 : 2.7)) * 0.6, -w - 0.3, ab(z - (boss ? 1.87 : 2.78)) - 0.07)), MARBLE, a, 0, boss ? 1.7 : 2.6, b, 0.17, boss ? 2 : 2.92);
  if (boss) {
    // THE WARDEN'S HALL: his cells below (cellsIn), and over them the kings he keeps, each in irons
    for (let c = a + 1.5; c < b - 1; c += 2.1) {
      if (hAt(c) < 3.7 || h2(Math.round(c * 3), p, 71) < 0.25) continue;
      const nw = 0.4;
      A.carve(T((u, w, z) => mx(ab(u - c) - nw, -w - 0.5, 2.02 - z, z > 2.9 ? Math.hypot(u - c, z - 2.9) - nw : -1)), A.faceBox(face, p, c - 0.6, -0.6, 2, c + 0.6, 0.2, 3.6));
      put((u, w, z) => king(((u - c) * (face === 'x' ? -1 : 1)) / 0.7, (w + 0.2) / 0.7, (z - 2.02) / 0.7, 0) * 0.7, MARBLE, c - 0.4, -0.45, 2.02, c + 0.4, 0.15, 3.4);
      put((u, w, z) => chain(u, w, z, [c - 0.44, 0.05, 2.95], [c + 0.4, 0.05, 2.4], 0.042), IRON, c - 0.6, -0.05, 2.3, c + 0.6, 0.2, 3.2);
    }
    return;
  }
  const n = mx(1, Math.round((b - a) / 3.6)), wide = (b - a) / n;
  for (let i = 1; i < n; i++) {
    const c = a + i * wide, top = mn(hAt(c - 0.5), hAt(c + 0.5)) + 0.15;
    put((u, w, z) => {
      const g = ab(u - c);
      return mn(mx(g - 0.17, w - 0.14, -w - 0.2, z - top, (g + w) * 0.7071 - 0.2), mx(g - 0.23, w - 0.2, -w - 0.2, z - 0.36 + mx(0, w - 0.14) * 0.8), mx(g - 0.18 - mx(0, z - 2.6) * 0.35, w - 0.15 - mx(0, z - 2.6) * 0.35, -w - 0.2, ab(z - 2.74) - 0.14));
    }, MARBLE, c - 0.45, 0, 0, c + 0.45, 0.4, top);
    // (the vault's rib springs from it and is broken off)
    if (top > 3.4) put((u, w, z) => mx(ab(u - c) - 0.09, ab(Math.hypot(w - 2.1, z - 2.7) - 2.0) - 0.1, w - 0.5 - h2(i, p, 3) * 0.45, 2.8 - z) * 0.9, MARBLE, c - 0.15, 0, 2.8, c + 0.15, 1.1, 5.2);
  }
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * wide, r = h2(Math.round(c), p, face === 'y' ? 17 : 23), flip = face === 'x' ? -1 : 1;
    // (what stands in the wall at seven tenths, a man's own size; so of niches and of banners there are two to a bay)
    const KB = 0.7, two = wide > 2.9 ? wide * 0.215 : 0;
    const small = (c: number): Put => (f, m, u0, w0, z0, u1, w1, z1) => put((u, w, z) => f(c + (u - c) / KB, w / KB, z / KB) * KB, m, c + (u0 - c) * KB, w0 * KB, z0 * KB, c + (u1 - c) * KB, w1 * KB, z1 * KB);
    const hollow = (c: number, f: F3, B: number[]): void => { A.carve(T((u, w, z) => f(c + (u - c) / KB, w / KB, z / KB) * KB), A.faceBox(face, p, c + (B[0] - c) * KB, B[1] * KB, B[2] * KB, c + (B[3] - c) * KB, B[4] * KB, B[5] * KB)); };
    const what = wide < 2.6 || hAt(c) < 2.9 ? 'plain' : r < 0.36 ? 'king' : r < 0.56 ? 'tomb' : r < 0.72 ? 'bone' : r < 0.86 ? 'banner' : 'root';
    if (what === 'king' || what === 'bone') for (const s of two ? [-1, 1] : [0]) {
      const at = c + s * two, put = small(at), nw = 0.62, bone = what === 'bone' || h2(Math.round(at * 5), p, 29) < 0.2 ? 1 : 0;
      hollow(at, (u, w, z) => mx(ab(u - at) - nw, -w - 0.62, 0.5 - z, z > 1.85 ? Math.hypot(u - at, z - 1.85) - nw : -1), [at - 0.7, -0.7, 0.4, at + 0.7, 0.2, 2.6]);
      put((u, w, z) => mx(ab(Math.hypot(ab(u - at), z > 1.85 ? z - 1.85 : 0) - nw - 0.09) - 0.09, w - 0.08, -w - 0.1, 0.5 - z, z - 2.6), MARBLE, at - 0.85, 0, 0.5, at + 0.85, 0.1, 2.6);
      put((u, w, z) => king((u - at) * flip, w + 0.24, z - 0.5, bone), bone ? (_x, _y, z0) => { const z = z0 / KB; return z > 1.86 && z < 2.05 ? BONE : z > 2.05 ? BRONZE : z > 1.45 || z < 0.9 ? IRON : BONE; } : MARBLE, at - 0.45, -0.5, 0.5, at + 0.45, 0.2, 2.3);
      put((u, w, z) => mn(chain(u, w, z, [at - 0.6, 0.06, 1.75], [at + 0.34, 0.03, 1.22], 0.055), chain(u, w, z, [at + 0.6, 0.06, 1.6], [at - 0.34, 0.03, 1.02], 0.055)), IRON, at - 0.7, -0.1, 0.9, at + 0.7, 0.2, 1.9);
    } else if (what === 'tomb') {
      const nw = 1.28, put = small(c);
      hollow(c, (u, w, z) => mx(ab(u - c) - nw, -w - 0.85, 0.12 - z, z > 1.0 ? Math.hypot(u - c, (z - 1.0) * 1.05) - nw : -1), [c - 1.4, -0.9, 0.1, c + 1.4, 0.2, 2.5]);
      put((u, w, z) => mx(ab(Math.hypot(ab(u - c), z > 1 ? (z - 1) * 1.05 : 0) - nw - 0.11) - 0.11, w - 0.1, -w - 0.1, 0.42 - z, z - 2.6), MARBLE, c - 1.6, 0, 0.4, c + 1.6, 0.12, 2.6);
      put((u, w, z) => chest(u - c, w + 0.32, z, 1.06, 0.36, 0.72), (_x, _y, z) => (z > 0.7 * KB ? IRON : MARBLE), c - 1.2, -0.8, 0, c + 1.2, 0.16, 0.84);
      put((u, w, z) => lying((u - c) * flip, w + 0.32, z - 0.83), MARBLE, c - 1.05, -0.7, 0.83, c + 1.05, 0.05, 1.25);
      put((u, w, z) => tombChain((u - c) * flip, w + 0.32, z, -0.2, 1.22, 0.47), IRON, c - 0.6, -0.85, 0, c + 0.6, 0.45, 1.35);
    } else if (what === 'banner') for (const s of two ? [-1, 1] : [0]) banner(put, c + s * two, p);
    else if (what === 'root') rootFall(face, p, c, hAt);
  }
}
type Put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number) => void;
function banner(put: Put, c: number, p: number): void {
  put((u, w, z) => {
    const g = u - c, tear = 1.12 + 0.24 * noise(u * 9, p, 3) + (h2(Math.floor(u * 12), p, 4) < 0.25 ? 0.24 : 0);
    return mx(ab(g) - 0.43, ab(w - 0.1 - 0.026 * Math.sin(g * 15 + z * 1.6) * mn(1, 2.5 - z)) - 0.018, z - 2.44, tear - z) * 0.75;
  }, (_x, _y, z) => (ab(z - 1.5) < 0.036 || ab(z - 2.28) < 0.03 ? BONE : CLOTH), c - 0.5, 0, 1.1, c + 0.5, 0.18, 2.5);
  put((u, w, z) => mx(ab(u - c) - 0.52, oct(w - 0.1, z - 2.46, 0.03)), BRONZE, c - 0.55, 0, 2.4, c + 0.55, 0.16, 2.52);
}
/** ROOTS, thick as a man's thigh, through the wall's head and down over it; they fork, and end along its foot. */
function rootFall(face: 'x' | 'y', p: number, c: number, head: (u: number) => number): void {
  const T = A.onFace(face, p), L: Limb[] = [];
  const go = (u: number, w: number, z: number, r: number, du: number, seed: number, depth: number, ends: number): void => {
    let ra = r;
    for (let i = 0; i < 16 && ra > 0.024; i++) {
      const down = z > 0.22, sway = Math.sin(i * 1.15 + seed) * 0.24;
      const nu = u + (down ? du * 0.24 + sway : du * (0.42 + 0.12 * h2(i, seed, 1)));
      const nz = down ? mx(0.02 + ra * 0.2, z - 0.4 - h2(i, seed, 2) * 0.16) : mx(-0.02, ra * 0.25);
      const nw = down ? mx(w - 0.1, 0.05 + ra * 0.55 + (z < 1 ? (1 - z) * 0.22 : 0)) : mn(0.95, w + (h2(i, seed, 4) - 0.42) * 0.34);
      const rb = ra * (down ? 0.94 : 0.8);
      L.push({ a: [u, w, z], b: [nu, nw, nz], ra, rb });
      if (depth < 3 && z < ends && z > 0.3 && h2(i, seed, 5) < 0.75) go(nu, nw, nz, rb * 0.72, (h2(i, seed, 6) < 0.5 ? -1 : 1) * (0.9 + h2(i, seed, 7)), seed * 7 + i + 1, depth + 1, z);
      u = nu; w = nw; z = nz; ra = rb;
    }
  };
  const s = Math.round(c * 13 + p * 7);
  // (each lies over the wall's head and bends down its face)
  const over = (u: number, r: number, du: number, seed: number, depth: number, ends: number): void => {
    const h = head(u);
    L.push({ a: [u - du * 0.3, -0.7, h - r * 0.3], b: [u, -0.12, h + r * 0.45], ra: r * 0.8, rb: r }, { a: [u, -0.12, h + r * 0.45], b: [u, 0.05 + r * 0.6, h - 0.1], ra: r, rb: r });
    go(u, 0.05 + r * 0.6, h - 0.1, r, du, seed, depth, ends);
  };
  // (one great one and two thin ones that go their own ways: several alike that meet lower down read as a hand)
  over(c - 0.15, 0.2, 0.12, s, 0, 2.0);
  over(c - 1.15, 0.075, -0.2, s + 2, 2, 1.4);
  over(c + 0.95, 0.1, 0.35, s + 4, 1, 1.7);
  let x0 = 1e9, x1 = -1e9, w1 = 0;
  for (const l of L) (x0 = mn(x0, l.a[0], l.b[0])), (x1 = mx(x1, l.a[0], l.b[0])), (w1 = mx(w1, l.a[1], l.b[1]));
  // (cut into stretches of a tile, so that a dot asks only those near it)
  for (let q = Math.floor(x0 - 0.4); q <= x1 + 0.4; q++) {
    const N = L.filter((l) => mn(l.a[0], l.b[0]) - l.ra < q + 1 && mx(l.a[0], l.b[0]) + l.ra > q);
    if (N.length) A.add({ f: T((u, w, z) => limbs(N, u, w, z)), m: BARK, box: A.faceBox(face, p, q - 0.2, -0.95, 0, q + 1.2, w1 + 0.3, 4.9) });
  }
}
/** THE CELLS of the Warden's hall (where his entrance opens them: act1/warden2_hall.gd): an arch a tile wide, its dark, its bars. */
function cellsIn(): void {
  for (const [c, p, face] of CELLS) {
    const T = A.onFace(face, p), stand = face === 'y' ? !A.isTall(Math.floor(c), p - 1) : !A.isTall(p - 1, Math.floor(c)), d = c + p;
    A.carve(T((u, w, z) => mx(ab(u - c) - 0.5, -w - 0.7, 0.3 - z, z > 1.07 ? Math.hypot((u - c) * 0.72, z - 1.07) - 0.36 : -1)), A.faceBox(face, p, c - 0.6, -0.8, 0.2, c + 0.6, 0.2, 1.6));
    A.add({ f: T((u, w, z) => mx(ab(Math.hypot((u - c) * (z > 1.07 ? 0.8 : 1), z > 1.07 ? z - 1.07 : 0) - 0.5 - (z > 1.07 ? -0.06 : 0.06)) - 0.07, w - 0.05, -w - 0.08, 0.26 - z, z - 1.6)), m: MARBLE, stand, d, box: A.faceBox(face, p, c - 0.65, -0.05, 0.25, c + 0.65, 0.06, 1.62) });
    A.add({ f: T((u, w, z) => mx(mn(ab(((u - c) / 0.19 + 40.5) % 1 - 0.5) * 0.19 - 0.024, ab(z - 0.62) - 0.03, ab(z - 1.02) - 0.03), ab(u - c) - 0.5, ab(w + 0.06) - 0.03, 0.3 - z, z > 1.07 ? Math.hypot((u - c) * 0.72, z - 1.07) - 0.36 : -1)), m: IRON, stand, d: d + 0.01, box: A.faceBox(face, p, c - 0.5, -0.1, 0.3, c + 0.5, 0, 1.45) });
  }
}

// --- ways through ---
/** An arch over a way three tiles wide: two piers and what is left of its span. */
function archway(alongX: boolean, a: number, p: number): void {
  const T = A.onFace(alongX ? 'y' : 'x', p), c = a + 2.5, s = Math.round(a * 13 + p * 5), broken = h2(s, 3) < 0.4;
  const B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox(alongX ? 'y' : 'x', p, u0, w0, z0, u1, w1, z1);
  // (flatter than half a circle: its crown a man and a half up, and all three tiles of the way free under it)
  const KZ = 0.74, Z0 = 0.94;
  for (const q of [-1, 1]) {
    const u0 = c + q * 1.75, top = broken && q > 0 ? 1.36 : 1.8;
    A.add({ f: T((u, w, z) => mn(mx(ab(u - u0) - 0.25, ab(w + 0.5) - 0.36, z - top), mx(ab(u - u0) - 0.31, ab(w + 0.5) - 0.42, z - 0.28), mx(ab(u - u0) - 0.3, ab(w + 0.5) - 0.41, ab(z - Z0) - 0.06))), m: MARBLE, v: coursed(top), stand: true, d: u0 + p - 0.5, box: B(u0 - 0.33, -0.95, 0, u0 + 0.33, -0.05, top + 0.05) });
  }
  A.add({ f: T((u, w, z) => {
    const r = Math.hypot(u - c, (z - Z0) / KZ);
    let d = mx((ab(r - 1.68) - 0.18) * KZ, ab(w + 0.5) - 0.31, Z0 - z);
    if (broken) d = mx(d, u - c - 0.5 - 0.3 * noise(z * 5, w * 5, s));
    // (its stones, each cut to the arch)
    const an = Math.atan2((z - Z0) / KZ, u - c) * 5.1;
    return d + (ab(an - Math.round(an)) > 0.46 ? 0.02 : 0);
  }), m: MARBLE, stand: true, d: c + p - 0.3, box: B(c - 1.9, -0.9, Z0 - 0.02, c + 1.9, -0.1, 2.36) });
}
const HOLE = 0.47;
const doorHole = (v: number, z: number): number => mx(ab(v) - HOLE, z > 1.5 ? Math.hypot(v, z - 1.5) - HOLE : -1);
/** A doorway in a wall a tile thick: its frame. (tx, ty): the tile of the way through. */
function doorway(alongX: boolean, tx: number, ty: number): void {
  const X = tx + 0.5, Y = ty + 0.5;
  const L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z) : (x, y, z) => g(y - Y, x - X, z));
  const frame = (v: number, w: number, z: number): number => mx(mx(ab(v) - 0.66, ab(w) - 0.4, z - 2.2), mx(-doorHole(v, z), -9));
  const B = (v0: number, v1: number, z0: number, z1: number): number[] => (alongX ? [X + v0, Y - 0.5, z0, X + v1, Y + 0.5, z1] : [X - 0.5, Y + v0, z0, X + 0.5, Y + v1, z1]);
  for (const s of [-1, 1]) A.add({ f: L((v, w, z) => mx(frame(v, w, z), HOLE - s * v)), m: MARBLE, v: coursed(2.2), stand: true, d: X + Y + s * 0.6, box: s < 0 ? B(-0.7, -HOLE, 0, 2.25) : B(HOLE, 0.7, 0, 2.25) });
  A.add({ f: L((v, w, z) => mn(mx(frame(v, w, z), ab(v) - HOLE), mx(ab(v) - 0.11, ab(w) - 0.44, ab(z - 2.12) - 0.15))), m: MARBLE, stand: true, d: X + Y + 0.3, box: B(-HOLE, HOLE, 1.48, 2.3) });
}
/** Its leaf, `open` 0 to 1: oak and iron, swung away from the eye on its far side. */
function leaf(alongX: boolean, tx: number, ty: number, open: number): Parameters<typeof A.add>[0][] {
  const X = tx + 0.5, Y = ty + 0.5, an = open * 1.42, ca = Math.cos(an), sa = Math.sin(an);
  const to = (x: number, y: number): [number, number] => {
    const v = (alongX ? x - X : y - Y) + HOLE, w = -(alongX ? y - Y : x - X);
    return [v * ca + w * sa - HOLE, -v * sa + w * ca];
  };
  const f: F3 = (x, y, z) => { const [v, w] = to(x, y); return mn(mx(doorHole(v, z) + 0.01, ab(w) - 0.05, 0.02 - z), mx(doorHole(v, z) + 0.01, ab(w) - 0.075, mn(ab(z - 0.4), ab(z - 1.4)) - 0.05), mx(ab(Math.hypot(v - 0.28, z - 0.95) - 0.065) - 0.018, ab(w) - 0.11)) * 0.9; };
  const m: F3 = (x, y, z) => { const [v, w] = to(x, y); return ab(w) > 0.056 ? IRON : ab(((v / 0.19 + 20) % 1) - 0.5) > 0.43 ? IRON : BARK; };
  return [{ f, m, stand: true, d: X + Y - 0.7 * open - 0.05, box: [X - 1.1, Y - 1.1, 0, X + 0.6, Y + 0.6, 2.12] }];
}
/** THE WAY UP TO THE TOWN: steps behind an arch, two kings beside it. X: the wall's face toward the room. */
function gateUp(X: number, y0: number, y1: number): void {
  const c = (y0 + y1) / 2, r = 1.56, sp = 0.95, KZ = 0.8, K = 0.78;
  const hole = (y: number, z: number): number => (z > sp ? (Math.hypot(y - c, (z - sp) / KZ) - r) * KZ : ab(y - c) - r);
  A.add({ f: (x, y, z) => mx(ab(y - c) - 1.68, x - X + 0.25, X - 5 - x, z - mx(0, Math.floor((X - 0.25 - x) / 0.21) + 1) * 0.135) * 0.6, m: MARBLE, box: [X - 5, c - 1.68, 0, X, c + 1.68, 3.3] });
  A.add({ f: (x, y, z) => mx(box(x, y, z, X - 0.45, c, 1.7, 0.45, 2.43, 1.7), -hole(y, z)), m: MARBLE, v: coursed(3.4), box: [X - 0.9, c - 2.48, 0, X, c + 2.48, 3.5] });
  A.add({ f: (x, y, z) => { const an = z > sp ? Math.atan2((z - sp) / KZ, y - c) * 5.4 : z / 0.29 + 0.5; return mx(ab(hole(y, z) - 0.1) - 0.1, ab(x - X) - 0.08, z - 2.6) + (ab(an - Math.round(an)) > 0.46 ? 0.02 : 0); }, m: MARBLE, box: [X - 0.1, c - r - 0.24, 0, X + 0.1, c + r + 0.24, 2.6] });
  for (const s of [-1, 1]) {
    const q = c + s * (1.68 + 0.55);
    A.add({ f: (x, y, z) => mn(taper(x - X - 0.12, y - q, z, 0, 0.46, 0.27, 0.27, 0.9), king(-(y - q) / K, (x - X - 0.12) / K, (z - 0.46) / K, 0) * K), m: MARBLE, box: [X - 0.4, q - 0.4, 0, X + 0.45, q + 0.4, 1.9], stand: s > 0, d: X + q });
    torch(X + 0.02, q - s * 0.36, 1.75, 'x');
  }
}
function torch(x: number, y: number, z: number, face: 'x' | 'y'): void {
  const dx = face === 'x' ? 0.24 : 0, dy = face === 'y' ? 0.24 : 0;
  A.add({ f: (a, b, c) => mn(capsule(a, b, c, [x, y, z - 0.42], [x + dx, y + dy, z - 0.08], 0.035, 0.05), mx(oct(a - x - dx, b - y - dy, 0.09), ab(c - z + 0.05) - 0.05)), m: IRON, lampSafe: true, stand: true, d: x + y + 0.25, box: [x - 0.1, y - 0.1, z - 0.5, x + dx + 0.1, y + dy + 0.1, z + 0.02] });
  A.lamp(x + dx, y + dy, z + 0.12);
}
/** THE WARDEN'S GATE: an arch of iron-bound stone, his mauls crossed over it, seen from the side of it that faces the eye. (X, Y) its middle. */
/** (all of it at seven tenths, but for the way through, as wide as it was) */
const KG = 0.72;
const gateHole = (v: number, z: number): number => mx(ab(v) - 1.5, z > 1.9 * KG ? (Math.hypot(v, z / KG - 1.9) - 1.5) * KG : -1);
function bossGate(alongX: boolean, X: number, Y: number): void {
  const L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z) : (x, y, z) => g(-(y - Y), x - X, z));
  const B = (v0: number, w0: number, z0: number, v1: number, w1: number, z1: number): number[] => (alongX ? [X + v0, Y + w0, z0, X + v1, Y + w1, z1] : [X + w0, Y - v1, z0, X + w1, Y - v0, z1]);
  const put0 = (f: F3, m: number, v0: number, w0: number, z0: number, v1: number, w1: number, z1: number, d: number, lampSafe = false, v?: F3): void => { A.add({ f: L(f), m, v, box: B(v0, w0, z0, v1, w1, z1), stand: true, d: X + Y + d, lampSafe }); };
  for (const s of [-1, 1]) {
    const V = s * (1.5 + 0.5 * KG), v0 = 0, d = alongX ? V : -V;
    const put = (f: F3, m: number, a0: number, w0: number, z0: number, a1: number, w1: number, z1: number, dd: number, lampSafe = false): void => put0((v, w, z) => f((v - V) / KG, w / KG, z / KG) * KG, m, V + a0 * KG, w0 * KG, z0 * KG, V + a1 * KG, w1 * KG, z1 * KG, dd, lampSafe, m === MARBLE ? coursed(4 * KG) : undefined);
    put((v, w, z) => { const b = v - v0; return mn(mx(ab(w) - 0.5, ab(b) - 0.5, z - 4.0, (ab(w) + ab(b)) * 0.7071 - 0.62), mx(ab(w) - 0.64, ab(b) - 0.62, z - 0.5), mx(ab(w) - 0.62 + mx(0, 4.05 - z) * 0.6, ab(b) - 0.62 + mx(0, 4.05 - z) * 0.6, ab(z - 4.02) - 0.18)); }, MARBLE, v0 - 0.65, -0.65, 0, v0 + 0.65, 0.65, 4.22, d);
    for (const zb of [0.95, 2.35, 3.5]) put((v, w, z) => mn(mx(ab(w) - 0.54, ab(v - v0) - 0.54, ab(z - zb) - 0.1, (ab(w) + ab(v - v0)) * 0.7071 - 0.65), Math.hypot(w - 0.54, (((v - v0) * 3 + 30.5) % 1) / 3 - 0.16, z - zb) - 0.06), IRON, v0 - 0.55, -0.55, zb - 0.1, v0 + 0.55, 0.61, zb + 0.1, d);
    put((v, w, z) => { let q = mx(oct(w, v - v0, 0.36), ab(z - 4.27) - 0.07); for (let i = 0; i < 6; i++) q = mn(q, mx(oct(w - Math.cos(i * 1.047) * 0.29, v - v0 - Math.sin(i * 1.047) * 0.29, 0.085 * (1 - (z - 4.25) / (i & 1 ? 0.5 : 0.85))), 4.25 - z) * 0.8); return q; }, IRON, v0 - 0.42, -0.42, 4.2, v0 + 0.42, 0.42, 5.15, d);
    put((v, w, z) => mn(capsule(v, w, z, [v0, 0.45, 3.0], [v0, 0.86, 3.27], 0.045, 0.055), mx(oct(w - 0.86, v - v0, 0.17 - mx(0, 3.39 - z) * 0.5), ab(z - 3.35) - 0.09)), IRON, v0 - 0.2, 0.4, 2.9, v0 + 0.2, 1.05, 3.45, d + 0.4, true);
    A.lamp(alongX ? X + V : X + 0.86 * KG, alongX ? Y + 0.86 * KG : Y - V, 3.6 * KG, 3.9, 1.35);
  }
  const put = (f: F3, m: number, v0: number, w0: number, z0: number, v1: number, w1: number, z1: number, d: number): void => put0((v, w, z) => f(v, w, z / KG) * KG, m, v0, w0, z0 * KG, v1, w1, z1 * KG, d, false, m === MARBLE ? coursed(9) : undefined);
  put((v, w, z) => mx(ab(w) - 0.4, ab(v) - 1.55, z - 4.45 + ab(v) * 0.34, 1.9 - z, -gateHole(v, z * KG)), MARBLE, -1.55, -0.42, 1.9, 1.55, 0.42, 4.5, 0.2);
  put((v, w, z) => mx(ab(Math.hypot(v, z > 1.9 ? z - 1.9 : 0) - 1.58) - 0.08, ab(w) - 0.47, 1.4 - z), IRON, -1.7, -0.5, 1.4, 1.7, 0.5, 3.7, 0.22);
  put0((v0, w0, z0) => {
    const v = v0 / KG, w = 0.4 + (w0 - 0.4) / KG, z = z0 / KG, h = z - 3.75;
    let d = 9;
    for (const s of [-1, 1]) { const along = v * 0.82 * s + h * 0.57, off = -v * 0.57 * s + h * 0.82; d = mn(d, mx(ab(along) - 1.15, ab(off) - 0.06, ab(w - 0.47) - 0.06), mx(ab(along - 1.1) - 0.24, ab(off) - 0.33, ab(w - 0.5) - 0.15), mx(ab(ab(along - 1.1) - 0.2) - 0.035, ab(off) - 0.36, ab(w - 0.5) - 0.18)); }
    return d * KG;
  }, IRON, -1.5 * KG, 0.3, 2.6 * KG, 1.5 * KG, 0.64, 5 * KG, 0.3);
}
/** Its portcullis, raised so far (0 down, 1 up in the arch). */
function portcullis(alongX: boolean, X: number, Y: number, open: number): Parameters<typeof A.add>[0][] {
  const g = open * 2.85 * KG;
  const f = (v: number, w: number, z0: number): number => {
    if (gateHole(v, z0) > 0.03) return 0.3;
    const z = z0 - g, u = ab(((v / 0.3 + 40.5) % 1) - 0.5) * 0.3, h = ab((((z - 0.12) / 0.4 + 40.5) % 1) - 0.5) * 0.4;
    return mx(mn(mx(u - 0.042, ab(w) - 0.045, 0.02 - z), mx(h - 0.036, ab(w) - 0.036, 0.22 - z), mx(u - 0.066 + mx(0, 0.18 - z) * 0.38, ab(w) - 0.07, z - 0.19, -z)), z0 - 3.4 * KG, 0.02 - z0);
  };
  return [{ f: alongX ? (x, y, z) => f(x - X, y - Y, z) : (x, y, z) => f(-(y - Y), x - X, z), m: IRON, stand: true, d: X + Y, box: alongX ? [X - 1.5, Y - 0.1, 0, X + 1.5, Y + 0.1, 3.4 * KG] : [X - 0.1, Y - 1.5, 0, X + 0.1, Y + 1.5, 3.4 * KG] }];
}

// --- what stands on its floor ---
export type Thing = { what: string; x: number; y: number };
/** How large each is beside what is drawn below: as large as today's own picture of it (its dots measured). */
const SIZE: Record<string, number> = { pillar: 0.66, 'bone box': 0.68, "the king's throne": 0.84, "the statue's head": 0.62, 'rack of mauls': 0.9, 'fallen banner': 0.8, sarcophagus: 0.72, 'open sarcophagus': 0.72, "the king's tomb": 0.96 };
function thing(t: Thing): void {
  const { x: X, y: Y, what } = t, s = Math.round(X * 31 + Y * 17), d = X + Y, G = A.groundAt(X, Y);
  if (brasses.some((b) => ab(X - b.x) < 2.1 && ab(Y - b.y) < 4)) return; // (nothing lies on the king's brass)
  const K = SIZE[what] ?? 1;
  const put = (f: F3, m: A.Obj['m'], r: number, z1: number, dd = 0, lampSafe = false, flat = false): void => {
    A.add({ f: (x, y, z) => f((x - X) / K, (y - Y) / K, (z - G) / K) * K, m: typeof m === 'number' ? m : (x, y, z) => (m as F3)((x - X) / K, (y - Y) / K, (z - G) / K), stand: !flat, d: d + dd, lampSafe, box: [X - r * K, Y - r * K, G - 0.02, X + r * K, Y + r * K, G + z1 * K] });
  };
  if (what === 'pillar') {
    // (none stands over him where he comes in: a stump there)
    const low = fallenRoom.some((q) => Math.hypot(q.x - X, q.y - Y) < 5.2 && X + Y > q.x + q.y - 2), broken = low || h2(s, 1) < 0.35;
    const hh = low ? 0.62 : 2.7 + (broken ? -0.9 : h2(s, 2) * 0.35);
    put((a, b, z) => {
      let q = mx(oct(a, b, 0.29 + 0.018 * (ab((((a - b) * 6 + 30) % 1) - 0.5) * 4 - 1)), z - hh - (broken ? 0.4 * noise((X + a) * 4, (Y + b) * 4, s) : 0));
      q = mn(q, mx(ab(a) - 0.44, ab(b) - 0.44, z - 0.2), mx(oct(a, b, 0.4), z - 0.36));
      if (!broken) q = mn(q, mx(oct(a, b, 0.3 + mx(0, z - hh + 0.42) * 0.42), hh - 0.45 - z, z - hh), mx(ab(a) - 0.46, ab(b) - 0.46, ab(z - hh - 0.08) - 0.09));
      else if (!low) q = mn(q, mx(oct(a, b, 0.33), ab(z - 1.2) - 0.06));
      return q * 0.92;
    }, MARBLE, 0.5, hh + 0.5);
    if (!low && h2(s, 3) < 0.6) {
      const L: Limb[] = [];
      let an = h2(s, 4) * 6.28, z = hh + 0.1;
      for (let i = 0; z > 0.02 && i < 16; i++) {
        const an2 = an + 0.55, z2 = mx(0, z - 0.3), r = 0.05 + 0.055 * (1 - z / hh), k = z < 0.4 ? 0.52 : 0.34, k2 = z2 < 0.4 ? 0.52 : 0.34;
        L.push({ a: [Math.cos(an) * k, Math.sin(an) * k, z], b: [Math.cos(an2) * k2, Math.sin(an2) * k2, z2], ra: r, rb: r + 0.008 });
        an = an2; z = z2;
      }
      put((a, b, z1) => limbs(L, a, b, z1), BARK, 0.65, hh + 0.2, 0.02);
    }
  } else if (/tomb|sarcophagus/.test(what)) {
    const alongY = /along y/.test(what), great = what === "the king's tomb", open = /open/.test(what), k = SIZE[what] ? 1 : 0.88;
    const f = (g: F3): F3 => (alongY ? (a, b, z) => g(-b / k, a / k, z / k) * k : (a, b, z) => g(a / k, b / k, z / k) * k), r = 1.3 * k;
    if (open) {
      put(f((u, w, z) => mx(chest(u, w, z, 1.0, 0.45, 0.6), -mx(ab(u) - 0.86, ab(w) - 0.32, 0.16 - z))), MARBLE, r, 0.8);
      put(f((u, w, z) => mx(ab(u * 0.96 + w * 0.28 - 0.1) - 1.0, ab(w * 0.96 - u * 0.28 - 0.42) - 0.42, ab(z - 0.74 + w * 0.12) - 0.05)), MARBLE, r, 0.95, 0.3);
      put(f((u, w, z) => lying(u, w * 1.2, (z - 0.16) * 1.3)), (a, b, z) => (z > 0.3 && noise(a * 9, b * 9, s) > 0.45 ? IRON : BONE), r, 0.6, 0.01);
      return;
    }
    put(f((u, w, z) => chest(u, w, z, 1.02, 0.46, 0.7)), (_a, _b, z) => (z / k > 0.69 ? IRON : MARBLE), r, 0.84 * k);
    put(f((u, w, z) => lying(u, w, z - 0.81)), great ? BRASS : MARBLE, r, 1.25 * k, 0.01);
    if (what !== 'sarcophagus') put(f((u, w, z) => tombChain(u, w, z, -0.2, 1.22, 0.57)), IRON, r, 1.35 * k, 0.02);
  } else if (what === "the king's throne") {
    put((a, b, z) => mn(box(a, b, z, 0, 0.05, 0.3, 0.5, 0.5, 0.3), box(a, b, z, 0, -0.4, 1.1, 0.5, 0.12, 1.1), box(ab(a), b, z, 0.46, 0.05, 0.75, 0.1, 0.45, 0.16), mx(ab(a) - 0.5 + (z - 2.1) * 0.9, ab(b + 0.4) - 0.12, ab(z - 2.4) - 0.3)), MARBLE, 0.7, 2.75);
    put((a, b, z) => mx(king(a, b + 0.12, z - 0.12, 1), 0.6 - z), (_a, _b, z) => (z > 1.55 && z < 1.72 ? BONE : z > 1.72 ? BRASS : IRON), 0.6, 1.95, 0.02);
  } else if (what === 'cresset') {
    put((a, b, z) => { let q = mx(oct(a, b, 0.045), z - 0.95); for (const k of [0, 1, 2]) q = mn(q, capsule(a, b, z, [0, 0, 0.4], [Math.cos(k * 2.1 + 0.6) * 0.27, Math.sin(k * 2.1 + 0.6) * 0.27, 0.02], 0.03, 0.035)); return mn(q, mx(oct(a, b, 0.24 - mx(0, 1.12 - z) * 0.6), 0.88 - z, z - 1.12), mx(oct(a, b, 0.27), ab(z - 1.1) - 0.03)); }, IRON, 0.35, 1.2, 0, true);
    A.lamp(X, Y, G + 1.32, 4, 1.25);
  } else if (what === 'candles') {
    put((a, b, z) => { let q = 9; for (let i = 0; i < 5; i++) q = mn(q, mx(oct(a - (h2(i, s) - 0.5) * 0.6, b - (h2(i, s, 1) - 0.5) * 0.6, 0.05), z - 0.15 - h2(i, s, 2) * 0.3)); return q; }, BONE, 0.45, 0.5, 0, true);
    A.lamp(X, Y, G + 0.5, 2.4, 0.7);
  } else if (what === 'torch') torch(X, Y, 1.75, ab(Y - Math.round(Y)) < 0.05 ? 'y' : 'x');
  else if (what === 'bone box') {
    put((a, b, z) => mn(chest(a, b, z, 0.34, 0.24, 0.4), mx(Math.hypot(a, b, z - 0.6) - 0.13, 0.46 - z)), (_a, _b, z) => (z > 0.51 ? BONE : MARBLE), 0.5, 0.76);
  } else if (what === 'horned knight') {
    put((a, b, z) => mn(mx(oct(a, b, 0.44), z - 0.28), king((a - b) * 0.7071, (a + b) * 0.7071, z - 0.28, 1)), (_a, _b, z) => (z < 0.28 ? MARBLE : z > 1.64 && z < 1.82 ? BONE : IRON), 0.6, 2.1);
  } else if (what === "the statue's head") {
    put((a, b, z) => mx(king((a - b) * 0.7071 / 3, (a + b) * 0.7071 / 3 + 0.02, (z + 0.2) / 3 + 1.33, 0) * 2.6, -z), MARBLE, 0.8, 1.2);
  } else if (what === 'rack of mauls') {
    put((a, b, z) => { const u = (a - b) * 0.7071, w = (a + b) * 0.7071; let q = mn(box(ab(u), w, z, 0.5, 0, 0.55, 0.05, 0.08, 0.55), box(u, w, z, 0, 0, 0.95, 0.55, 0.05, 0.05), box(u, w, z, 0, 0, 0.3, 0.55, 0.05, 0.05)); for (const c of [-0.24, 0.22]) q = mn(q, mx(ab(u - c) - 0.035, ab(w - 0.1) - 0.035, z - 1.3), box(u, w, z, c, 0.1, 1.28, 0.17, 0.11, 0.12)); return q; }, (_a, _b, z) => (z > 1.14 ? IRON : BARK), 0.7, 1.45);
  } else if (what === 'fallen guard') {
    put((a, b, z) => mn(lying(a * 1.15, b * 1.15, z * 1.5) * 0.8, mx(ab(b - 0.42 - a * 0.3) - 0.03, ab(a) - 0.5, z - 0.05)), (a, b, z) => (a > 0.45 && z > 0.1 ? BONE : IRON), 1.1, 0.45, -0.4);
  } else if (what === 'horned helm') {
    put((a, b, z) => mn(mx(Math.hypot(a, b, z - 0.12) - 0.2, -z), capsule(ab(a - b) * 0.7071, (a + b) * 0.7071, z, [0.15, 0, 0.18], [0.36, 0, 0.42], 0.06, 0.02)), IRON, 0.45, 0.5);
  } else if (what === 'fallen banner') {
    // (a heap of the vault's own stones, a torn end of cloth under it)
    put((a, b, z) => { let q = 9; for (let i = 0; i < 6; i++) { const t = h2(i, s, 2) * 3, u = a - (h2(i, s) - 0.5) * 0.6, v = b - (h2(i, s, 1) - 0.5) * 0.6, r = 0.13 + 0.12 * h2(i, s, 3); q = mn(q, mx(ab(u * Math.cos(t) + v * Math.sin(t)) - r, ab(v * Math.cos(t) - u * Math.sin(t)) - r * 0.75, z - r * 1.5 - (i < 2 ? 0.2 : 0) - u * 0.3)); } return mn(q * 0.9, mx(ab(a - b * 0.4) - 0.5, ab(b) - 0.14, z - 0.04)); }, (_a, _b, z) => (z < 0.045 ? CLOTH : MARBLE), 0.7, 0.75);
  } else if (what === 'rubble') {
    for (let i = 0; i < 4; i++) {
      const p = (h2(s, i) - 0.5) * 0.9, q = (h2(s, i, 1) - 0.5) * 0.9, r = 0.06 + 0.08 * h2(s, i, 2) * h2(s, i, 5), k = h2(s, i, 3) - 0.5, t = h2(s, i, 4) * 0.8;
      A.add({ f: (x, y, z) => { const u = x - X - p, v = y - Y - q, a = u * Math.cos(t) - v * Math.sin(t), b = u * Math.sin(t) + v * Math.cos(t); return mx(ab(a) - r, ab(b) - r * 0.8, z - G - r * 0.9 - a * k * 0.6); }, m: MARBLE, box: [X + p - 0.25, Y + q - 0.25, G, X + p + 0.25, Y + q + 0.25, G + 0.3] });
    }
  } else if (what === 'chain') put((a, b, z) => mn(chain(a, b, z, [-0.5, -0.2, 0.04], [0, 0.1, 0.04], 0.055), chain(a, b, z, [0, 0.1, 0.04], [0.5, -0.05, 0.04], 0.055)), IRON, 0.6, 0.1, 0, false, true);
  else if (what === 'dropped keys (none: they read as letters)') put((a, b, z) => mn(mx(ab(Math.hypot(a, b) - 0.12) - 0.025, z - 0.05), mx(ab(b - 0.18) - 0.03, ab(a - 0.12) - 0.14, z - 0.05), mx(ab(a + 0.2) - 0.03, ab(b - 0.05) - 0.14, z - 0.05)), BRASS, 0.4, 0.07, 0, false, true);
}

// --- what moves ---
/** One thing of the place that changes: its pictures, step by step (`steps`: the things it is at each), and which of the game's it is. */
/** (`again`: at each of its steps the place itself is laid anew, and what differs within this box is its picture) */
/** (`own`: made by itself, unshaded by the place: world.ts withThings) */
export type Mover = { own?: boolean; again?: number[]; /** (what stands there, not the ground) */ tall?: boolean; kind: string; i: number; steps: (Parameters<typeof A.add>[0][] | null)[]; well?: Parameters<typeof A.withWell>[0]; x: number; y: number };
function chestOf(X: number, Y: number, G: number, open: boolean): Parameters<typeof A.add>[0][] {
  // (the king's coffer: pale stone bound in brass)
  const f = (a: number, b: number, z: number): number => {
    const body = mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
    const lid = open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.7 + ab(b) * 0.5);
    return mn(body, lid);
  };
  const m = (a: number, b: number, z: number): number => (open && ab(a) < 0.36 && ab(b) < 0.22 && z < 0.4 ? IRON : ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? BRASS : MARBLE);
  const k = 0.98; // (as wide as today's)
  return [{ f: (x, y, z) => f((x - X) / k, (y - Y) / k, (z - G) / k) * k, m: (x, y, z) => m((x - X) / k, (y - Y) / k, (z - G) / k), stand: true, d: X + Y, box: [X - 0.65, Y - 0.9, G, X + 0.65, Y + 0.55, G + 1.2] }];
}
function urnOf(X: number, Y: number, G: number, squat: boolean, broken: boolean): Parameters<typeof A.add>[0][] {
  const s = Math.round(X * 31 + Y * 17), k = squat ? 1.2 : 1, box0 = [X - 0.45, Y - 0.45, G, X + 0.45, Y + 0.45, G + 0.95];
  if (broken) {
    return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 7; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.7, b = y - Y - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.05 - 0.07 * h2(i, s, 3), ab(b * Math.cos(t) - a * Math.sin(t)) - 0.05, z - G - 0.05 - 0.07 * h2(i, s, 4) - a * 0.4)); } return q * 0.9; }, m: MARBLE, stand: false, d: X + Y, box: box0 }];
  }
  return [{ f: (x, y, z0) => { const z = (z0 - G) / (squat ? 0.62 : 1.12), r = (z < 0.42 ? 0.14 + 0.32 * z : z < 0.62 ? 0.275 - (z - 0.42) * 0.65 : 0.13 + (z > 0.7 ? 0.05 : 0)) * k; return mx(oct(x - X, y - Y, r), z - 0.78, -z) * 0.75; }, m: (_x, _y, z0) => { const z = (z0 - G) / (squat ? 0.62 : 1.12); return ab(z - 0.45) < 0.035 || z > 0.7 ? BRASS : MARBLE; }, stand: true, d: X + Y, box: box0 }];
}

// --- the layings ---
/** Where the Warden's cells are in his hall's two far walls (his entrance's own places: act1/warden2_hall.gd, monsters/warden_cells.json `hall`), in dots. */
const HALL_CELLS: Record<string, number[][]> = {
  floor1v4: [[-4000, 3632, -1], [-3936, 3600, -1], [-3808, 3536, -1], [-3744, 3504, -1], [-3552, 3408, -1], [-3488, 3376, -1], [-3104, 3376, 1], [-3040, 3408, 1], [-2848, 3504, 1], [-2784, 3536, 1]],
  floor1v4_n1: [[-640, 4160, -1], [-352, 4016, -1], [-288, 3984, -1], [-160, 3920, -1], [-96, 3888, -1], [224, 3888, 1], [288, 3920, 1], [416, 3984, 1], [480, 4016, 1], [672, 4112, 1], [736, 4144, 1]],
  floor1v4_n2: [[992, 4016, -1], [1056, 3984, -1], [1248, 3888, -1], [1312, 3856, -1], [1504, 3760, -1], [1568, 3728, -1], [1696, 3696, 1], [1760, 3728, 1], [1984, 3840, 1], [2048, 3872, 1], [2240, 3968, 1], [2304, 4000, 1]],
  floor1v4_n3: [[2752, 2496, -1], [2816, 2464, -1], [3008, 2368, -1], [3072, 2336, -1], [3264, 2240, -1], [3328, 2208, -1], [3520, 2208, 1], [3584, 2240, 1], [3776, 2336, 1], [3840, 2368, 1], [3968, 2432, 1], [4032, 2464, 1]],
};
export type Input = { name: string; layout: Layout; things: Thing[]; arches: { alongX: boolean; a: number; p: number }[]; up: { x: number; y0: number; y1: number } };
export type Laid = { movers: Mover[]; more: Record<string, unknown> };

/** One laying of floor 1, whole: stood, lit and sealed (solid/world.ts); what moves in it, and what Godot must know besides. */
export function layTomb(q: Input): Laid {
  const L = q.layout, at = { x: q.up.x + 1.2, y: (q.up.y0 + q.up.y1) / 2 };
  A.setLight(1.25, -0.52, 13.6, -5.2, 4.7);
  A.colours(STUFFS, TORCH, day);
  beams = [];
  brasses = []; pools = []; fallenRoom.length = 0;
  fallenRoom.push(at);
  const boss = L.rooms.find((r) => r.kind === 'boss')!;
  bossRoom = boss;
  CELLS = (HALL_CELLS[q.name] ?? []).map(([X, Y, way]) => { const x = (X / 32 + Y / 16) / 2, y = (Y / 16 - X / 32) / 2; return way < 0 ? [y, Math.round(x), 'x'] : [x, Math.round(y), 'y']; });
  // (a near wall over the deep stands, but for one stretch of some rooms' walls, where one can look down)
  A.begin(L, SKIN, 2, (i, j, along, line) => {
    const r = L.rooms.find((g) => i >= g.x - 1 && i <= g.x + g.w && j >= g.y - 1 && j <= g.y + g.h);
    if (!r || r.kind === 'boss') return 2;
    const down = line < 1000, first = at.x > r.x - 2 && at.x < r.x + r.w && at.y > r.y && at.y < r.y + r.h;
    if (!first && (h2(r.id, 5, 81) < 0.5) !== down) return 2;
    const len = down ? r.h : r.w, o = along - (down ? r.y : r.x), mid = len * (0.5 + 0.2 * (h2(r.id, 6, 82) - 0.5)), far = ab(o - mid) / mn(4.6, len * 0.3);
    return far < 0.8 ? 0.02 : far < 1.1 ? 0.95 : 2;
  });
  sunk = new Uint8Array(A.W * A.H);
  A.faces(bays);
  cellsIn();
  gateUp(q.up.x, q.up.y0, q.up.y1);
  const movers: Mover[] = [];
  L.doors.forEach((d, i) => {
    const way = (d.way as number[]).map((t) => [t % L.w, Math.floor(t / L.w)]), X = way.reduce((s, w) => s + w[0] + 0.5, 0) / way.length, Y = way.reduce((s, w) => s + w[1] + 0.5, 0) / way.length;
    if (d.kind === 'door') {
      doorway(d.alongX, way[0][0], way[0][1]);
      movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 7 }, (_, k) => leaf(d.alongX, way[0][0], way[0][1], k / 6)) });
    } else if (d.kind === 'bossgate') {
      bossGate(d.alongX, X, Y);
      movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 9 }, (_, k) => portcullis(d.alongX, X, Y, k / 8)) });
    }
  });
  for (const a of q.arches) archway(a.alongX, a.a, a.p);
  for (const r of L.rooms) roomLight(r, at);
  for (const t of q.things) thing(t);
  for (const p of L.props) {
    const G = A.groundAt(p.x, p.y);
    movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [chestOf(p.x, p.y, G, false), chestOf(p.x, p.y, G, true)] : [urnOf(p.x, p.y, G, p.kind === 'barrel', false), urnOf(p.x, p.y, G, false, true)] });
  }
  L.stairs.forEach((s, i) => { const x = s.way === 'x'; movers.push({ kind: 'stair', i, x: s.x + (x ? 1.2 : 0.62), y: s.y + (x ? 0.62 : 1.2), steps: [null], well: { x0: s.x, y0: s.y, x1: s.x + (x ? 2.4 : 1.25), y1: s.y + (x ? 1.25 : 2.4), down: s.way, deep: 0.27 } }); });
  A.seal();
  return { movers, more: { swing: { x: boss.x + boss.w * 0.74, y: boss.y + boss.h * 0.3 }, up: at, beams } };
}
/** (for godot: where each light comes in: king_vault.ts `vault`) */
let beams: number[][] = [];
const VAULT_STUFFS = { stone: MARBLE, iron: IRON, root: BARK, sky: MIST };
/** How many tiles are free behind a wall's tile, as the eye looks (up to 15). */
const freeBehind = (i: number, j: number): number => { for (let k = 1; k < 15; k++) for (const [a, b] of [[0, 0], [0, 1], [1, 0]]) if (A.isFloor(i - k + a, j - k + b)) return k; return 15; };
/** Stands a piece of vault on a room's far left wall; its height by `top`, over the wall's head. */
function stood(r: { id: number; x: number }, u0: number, u1: number, from: number, top: (u: number) => number, holes: Hole[], windows: Window[], over?: Stretch['over']): { stand?: boolean; tag?: number; wall?: number } {
  // (would it hide some other room's floor? then it is there only while he is in this one)
  let hides = !!over && over[2] < 3;
  for (let u = u0; u <= u1; u += 0.5) { let z = top(u); for (const h of holes) if (ab(u - h.u) < h.ru) z = mx(z, ribOver(r.x, from, h, u)[1] + 0.3); if (needs(z, from) > freeBehind(r.x - 1, mn(Math.ceil(u1) - 1, Math.floor(u)))) hides = true; }
  beams.push(...vault({ p: r.x, u0, u1, from, top, holes, windows, room: hides ? r.id : -1, over, stuffs: VAULT_STUFFS, course }));
  return hides ? { stand: true, tag: r.id * 2 + 2, wall: r.x } : {};
}
type Stretch = { a: number; b: number; from: number; over?: [number, number, number] };
/** The stretches of a room's far left wall: from, to, how high the wall is there (its least). `past`: over a way through as well, where there is wall on both its sides. */
function stretches(r: { x: number; y: number; h: number }, past = false): Stretch[] {
  const o: Stretch[] = [], is = (j: number): boolean => j < r.y + r.h && A.kindAt(r.x - 1, j) === 2 && !A.cutAt(r.x - 1, j) && A.isFloor(r.x, j);
  for (let j = r.y; j < r.y + r.h; j++) { if (!is(j)) continue; let e = j; while (is(e)) e++;
    // (where some of it is high and some low, the high part, if that is long enough)
    let best = [j, j], c = j; for (let q = j; q <= e; q++) if (q === e || A.wallHeight(r.x - 1, q) < 2.6) { if (q - c > best[1] - best[0]) best = [c, q]; c = q + 1; }
    const high = best[1] - best[0] >= 3 && (best[1] - best[0]) * 2 > e - j; o.push(high ? { a: best[0], b: best[1], from: 4 } : { a: j, b: e, from: 2 }); j = e; }
  if (past) for (let i = 0; i + 1 < o.length; i++) if (o[i + 1].a - o[i].b <= 4 && !o[i].over) { const [p, q] = o.splice(i, 2); o.splice(i, 0, { a: p.a, b: q.b, from: mx(p.from, q.from), over: [p.b, q.a, 2.55] }); }
  return o;
}
/** ONE GREAT HOLE in what stands of the vault from u0 to u1, its middle at U: high on one side of it, a horn of it on the other, between them only the rib. */
function greatHole(r: { id: number; x: number }, u0: number, u1: number, from: number, U: number, ru: number, high: number, windows: Window[], s: number, chains: [number, number, 'ring' | 'hook' | 'none'][], over?: Stretch['over']): void {
  const hole = { u: U, z: (from + 0.15 + high) / 2, ru, rz: (high - from - 0.15) / 2, s }, H = high - from;
  const top = (u: number): number => {
    const d = (u - U) / ru, n = (noise(u * 0.9, 3, 76 + s) - 0.5) * 1.2;
    return n + from + (d < -0.95 ? (u < u0 + 1.2 ? 0.34 : windows.length ? 0.66 : 0.6) * H : d < -0.5 ? H * 0.83 - (d + 0.95) * 3 : d < 0.6 ? 1.4 : d < 1 ? H * 0.77 - (d - 0.6) * 1.5 : H * 0.5 - (u - U - ru) * 1.5);
  };
  const more = stood(r, u0, u1, from, top, [hole], windows, over);
  for (const [u, long, end] of chains) { const [x, z] = ribOver(r.x, from, hole, U + u); hangs(x, U + u, z, z - long, end, IRON, 0.27, more); }
  rootIn(vaultAt(r.x, from, from + H * 0.66) + 0.42, U - ru * 0.72, from + H * 0.66, 0.12 + ru * 0.013, s + 2, BARK, more);
}
/** A row of barred windows from u0 to u1, or one great grate, in a gable of whole stones. */
function windowsIn(r: { id: number; x: number }, u0: number, u1: number, from: number, W: Window[], s: number, over?: Stretch['over']): void {
  const c = (u0 + u1) / 2, half = (u1 - u0) / 2, H = mx(...W.map((w) => w.z1 + w.rise)) + 0.75;
  stood(r, u0, u1, from, (u) => H + 0.35 - mx(0, ab(u - c) - half * 0.55) * (1.5 / mx(1, half)) + (noise(u * 1.1, s, 83) - 0.5) * 0.9, [], W, over);
}
const lancet = (u: number, from: number, tall = 1.9): Window => ({ u, r: 0.78, z0: from + 0.45, z1: from + 0.45 + tall, rise: 0.95, bars: 2, across: 2 });
/** A room's light, its water, and in the first the king's brass. ALL ITS LIGHT COMES THROUGH WHAT IS SEEN on its far left wall (king_vault.ts): in a large room a great
 *  hole in the fallen vault, a great grate or a row of windows; in a narrow one a window or two to each stretch of its wall. */
function roomLight(r: { id: number; x: number; y: number; w: number; h: number; kind: string }, at: { x: number; y: number }): void {
  const s = r.id * 101 + 7, k = Math.floor(h2(s, 2) * 3), large = mn(r.w, r.h) >= 14, R = stretches(r, large).filter((q) => q.b - q.a >= 3).sort((p, q) => q.b - q.a - p.b + p.a);
  if (mn(r.w, r.h) < 6) return;
  const first = at.x > r.x - 2 && at.x < r.x + r.w && at.y > r.y && at.y < r.y + r.h, boss = r.kind === 'boss';
  if (!boss && large) {
    const wx = r.x + r.w - 4.2, wy = r.y + (h2(s, 9) < 0.5 ? r.h * 0.62 : r.h * 0.3);
    for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) if (A.isFloor(i, j) && !A.raisedAt(i, j) && Math.hypot((i + 0.5 - wx) / 4.4, (j + 0.5 - wy) / 3.4) < 1.1) sunk[j * A.W + i] = 1;
    pools.push({ x: wx, y: wy, rx: 3.9, ry: 2.9, s });
  }
  if (first) {
    // (over the way up to the town one great grate, and in its light on the floor the king's brass)
    brasses.push({ x: at.x + 7.4, y: at.y + 0.4, alongX: false, k: 1.75 });
    windowsIn(r, at.y - 1.3, at.y + 9.1, 4, [{ u: at.y + 3.9, r: 4, z0: 4.7, z1: 7.5, rise: 1.9, bars: 7, across: 3 }], s, [at.y - 2.3, at.y + 2.6, 3.4]);
    return;
  }
  if (!R.length) return;
  const { a, b, from, over } = R[0], n = b - a;
  if (boss) {
    // THE WARDEN'S HALL: his chains hang from the rib, none as long as another; one ends in a hook. Toward the corner two barred windows
    const U = mn(r.y + 17.2, b - 7.6), W = [a + 1.9, a + 5.4].filter((u) => u < U - 7.9).map((u) => lancet(u, from));
    greatHole(r, a - (from > 3 ? 0.6 : 0), mn(b, U + 8.2), from, U, 6.9, from + 7.6, W, 5, [[-3.6, 2.7, 'ring'], [0.2, 4.0, 'hook'], [3.1, 2.0, 'ring']], over);
    return;
  }
  if (!large) {
    for (const { a, b, from } of R) { const c = (a + b) / 2, two = b - a >= 6.5; windowsIn(r, c - (two ? 3.1 : 1.45), c + (two ? 3.1 : 1.45), from, two ? [lancet(c - 1.45, from), lancet(c + 1.45, from)] : [lancet(c, from)], s + a); }
    return;
  }
  // (its light falls three tiles or so nearer the corner than it comes in)
  const mid = (wide: number): number => mx(a + wide, mn(b - wide, r.y + r.h * 0.5 + 3.4));
  if (n >= 11 && k !== 1) { const ru = mn(5.6, n / 2 - 1.2), U = mid(ru + 1.1); greatHole(r, mx(a, U - ru - 2.6), mn(b, U + ru + 1.4), from, U, ru, from + 3.9 + ru * 0.42, [], (s % 7) + 6, k ? [[-ru * 0.5, 1.6, 'none'], [ru * 0.3, 2.3, 'ring']] : [[ru * 0.42, 1.8, 'none']], over); }
  else if (n >= 7) { const g = mn(4, n / 2 - 1.1), U = mid(g + 1); windowsIn(r, U - g - 1, U + g + 1, from, [{ u: U, r: g, z0: from + (over ? 0.8 : 0.55), z1: from + 3.3, rise: 1.5 + g * 0.1, bars: Math.round(g * 1.8), across: 3 }], s, over); }
  else { const c = mid(mn(n / 2, 3.1)), two = n >= 6; windowsIn(r, c - (two ? 3 : n / 2), c + (two ? 3 : n / 2), from, two ? [lancet(c - 1.4, from, 2.4), lancet(c + 1.4, from, 2.4)] : [lancet(c, from, 2.4)], s, over); }
  // (and a window in what else there is of the wall)
  for (const { a, b, from } of R.slice(1, 3)) if (b - a >= 4) { const c = (a + b) / 2; windowsIn(r, c - 1.5, c + 1.5, from, [lancet(c, from)], s + a); }
}
