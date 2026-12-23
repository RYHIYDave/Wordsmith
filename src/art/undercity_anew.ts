// FLOOR 12 ANEW, THE UNDERCITY, made solid (solid/world.ts knows how; the model of a place is king_tomb.ts).
//   THE LIGHT: jars of stolen voices, corked, set in pigeonholes in the wet brick by the hundred, a grain of honey in each. They stand low, so the
//     light goes along the floor and up the walls and lies in the water in long broken gleams. Each lit row is a `vein` (world.ts): one light along
//     a wall's foot. Where the rats have been the holes are smashed and dark.
//   THE WHISPERING WALL (its jars WHISPER, its light the torches' own rows, nothing else on the floor uses them): godot dims those rows as he comes near.
//   THE RIVER OF RATS runs in a trough high along the far walls, from hood to hood, all one way, toward the King (`more.river`; godot draws the rats).
//   THE CISTERN: his hall's far wall is an arcade, and behind it the vault goes on: real water, real pillars, seen through the arches.
// What stands where: the game's own dresser (tools/floor12_things.ts). Baked by tools/godot_solid.ts, drawn by godot/scripts/undercity_anew.gd.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, chain, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, fl = Math.floor;
const mod = (a: number, n: number): number => a - fl(a / n) * n;

// --- the stuffs ---
export const BRICK = 0, PAVE = 1, WATER = 2, IRON = 3, TIMBER = 4, SLIME = 5, GLASS = 6, HONEY = 7, WHISPER = 8, BONE = 9, MIST = 10;
/** (the black in a hole; the cork; the order's pale mark) */
const PIT = 0.5, CORK = 4.5, RAG = 9.5;
export const STUFFS: Stuff[] = [
  /* brick  */ { warm: true, glow: true, tones: [[27, 15, 32], [42, 22, 42], [62, 32, 52], [86, 45, 60], [114, 61, 66], [148, 84, 78], [186, 118, 98], [222, 164, 132], [246, 216, 186]] },
  /* paving */ { warm: true, glow: true, tones: [[24, 20, 38], [37, 30, 52], [54, 43, 66], [76, 60, 80], [102, 82, 94], [134, 112, 114], [170, 148, 140], [208, 190, 172], [242, 230, 210]] },
  /* water  */ { glow: true, tones: [[9, 24, 32], [13, 37, 43], [19, 54, 55], [28, 76, 68], [44, 103, 82], [76, 136, 98], [124, 172, 120], [184, 208, 154], [236, 240, 206]] },
  /* iron   */ { glow: true, tones: [[17, 18, 32], [26, 27, 46], [38, 39, 62], [54, 54, 80], [76, 74, 100], [106, 102, 126], [146, 142, 160], [194, 190, 202], [238, 236, 240]] },
  /* timber */ { glow: true, tones: [[25, 17, 32], [40, 26, 42], [60, 38, 50], [84, 54, 56], [112, 76, 66], [146, 106, 84], [182, 142, 110], [216, 184, 148], [242, 224, 192]] },
  /* slime  */ { glow: true, tones: [[14, 24, 30], [21, 37, 38], [32, 54, 46], [47, 74, 52], [68, 98, 58], [98, 126, 70], [138, 158, 92], [184, 192, 130], [228, 226, 180]] },
  /* glass  */ { tones: [[10, 20, 28], [15, 30, 36], [22, 44, 46], [33, 63, 58], [50, 88, 74], [80, 120, 96], [124, 158, 126], [180, 202, 168], [236, 244, 220]] },
  /* honey  */ { tones: [[52, 24, 34], [88, 40, 36], [130, 62, 36], [174, 90, 36], [212, 124, 42], [238, 160, 58], [252, 198, 92], [255, 228, 146], [255, 248, 212]] },
  /* whisper*/ { tones: [[52, 24, 34], [88, 40, 36], [130, 62, 36], [174, 90, 36], [212, 124, 42], [238, 160, 58], [252, 198, 92], [255, 228, 146], [255, 248, 212]] },
  /* bone   */ { tones: [[34, 26, 44], [54, 42, 58], [80, 64, 74], [110, 90, 92], [144, 122, 112], [178, 156, 136], [208, 190, 164], [232, 220, 196], [250, 244, 226]] },
  /* mist   */ { tones: [[10, 22, 32], [14, 32, 41], [20, 45, 51], [30, 62, 62], [50, 84, 72], [98, 104, 70], [160, 126, 66], [220, 166, 84], [254, 222, 150]] },
];
const HONEYED: RGB[] = [[48, 22, 34], [80, 38, 40], [118, 58, 42], [160, 84, 46], [200, 116, 54], [232, 152, 70], [250, 190, 104], [255, 224, 156], [255, 246, 214]];
/** Down here it is never day. */
const day = (c: RGB): RGB => c;

/** How deep the water lies under the quays. */
export const SUNK = 0.56;
let zones: Uint8Array, dist: Int32Array, far0 = 1, LW = 0, LH = 0;
const zoneAt = (i: number, j: number): number => (i < 0 || j < 0 || i >= LW || j >= LH ? 0 : zones[j * LW + i]);
/** How far along the way to the King a place is, 0 to 1 (by the nearest floor). */
function along(x: number, y: number): number {
  let b = 1e9;
  for (let r = 0; r < 5 && b > 1e8; r++) for (let j = fl(y) - r; j <= fl(y) + r; j++) for (let i = fl(x) - r; i <= fl(x) + r; i++) if (i >= 0 && j >= 0 && i < LW && j < LH && dist[j * LW + i] >= 0) b = mn(b, dist[j * LW + i]);
  return b > 1e8 ? 0.5 : mn(1, b / far0);
}
let hall = { x: 0, y: 0, w: 1, h: 1 };
const inHall = (x: number, y: number, g = 0): boolean => x > hall.x - g && x < hall.x + hall.w + g && y > hall.y - g && y < hall.y + hall.h + g;

// --- the floors ---
/** Flat sheets with edges, 0 to 1. */
function facet(u: number, v: number, s: number): number {
  const i = fl(u), j = fl(v), a = u - i, b = v - j, p = h2(i, j, s), q = h2(i + 1, j, s), r = h2(i, j + 1, s), t = h2(i + 1, j + 1, s);
  return h2(i, j, s + 1) < 0.5 ? (a + b < 1 ? p + (q - p) * a + (r - p) * b : t + (r - t) * (1 - a) + (q - t) * (1 - b)) : a > b ? p + (q - p) * a + (t - q) * b : p + (r - p) * b + (t - r) * a;
}
const wetBy = (x: number, y: number): number => {
  // (wet where the water laps over, and in long low places)
  let d = 9;
  for (let j = fl(y) - 1; j <= fl(y) + 1; j++) for (let i = fl(x) - 1; i <= fl(x) + 1; i++) if (A.kindAt(i, j) === 4) d = mn(d, Math.hypot(mx(0, ab(x - i - 0.5) - 0.5), mx(0, ab(y - j - 0.5) - 0.5)));
  const p = facet(x * 0.23 + 3, y * 0.23, 72) + (facet(x * 0.9, y * 0.9, 73) - 0.5) * 0.22;
  return p > 0.66 || d < 0.75 + 0.5 * (p - 0.4) ? 1 : 0;
};
function floorSkin(x: number, y: number, i: number, j: number): void {
  const z = zoneAt(i, j);
  if (z === 2 || z === 3) return crossing(x, y, i, j, z === 2);
  S.m = PAVE;
  const quay = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]].some(([a, b]) => A.kindAt(i + a, j + b) === 4);
  if (quay) {
    // THE QUAY: long worn stones, paler, their edge toward the water worn round
    const X = A.kindAt(i, j - 1) === 4 || A.kindAt(i, j + 1) === 4, u = X ? x : y, len = 1.9, n = fl(u / len + 0.37), f = (u / len + 0.37 - n) * len;
    let e = 9;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (A.kindAt(i + a, j + b) === 4) e = mn(e, mx(ab(x - i - a - 0.5), ab(y - j - b - 0.5)) - 0.5);
    S.v = 0.85 + (h2(n, X ? j : i, 21) - 0.5) * 0.7;
    if (mn(f, len - f) < 0.03 || (e > 0.94 && e < 1)) S.v = -0.5;
    else if (e < 0.1) S.v += 1.2;
    else if (h2(n, X ? j : i, 22) < 0.2 && ab(f - 0.7 - 0.35 * noise(e * 3, n, 23)) < 0.02) S.v -= 1.1;
  } else if (inHall(x, y)) {
    // HIS HALL: rings of worn courses about its middle, as a vault's own seen upside down, with pale ribs between them; very quiet
    const u = x - hall.x - hall.w / 2, v = y - hall.y - hall.h / 2, r = Math.hypot(u, v), n = fl(r / 1.7), f = r - n * 1.7, an = Math.atan2(v, u) / 6.2832 + 0.5, m = mx(5, Math.round(n * 2.6)), q = an * m + h2(n, 3, 24), k = fl(q), fr = ((q - k) * 6.2832 * r) / m, lw = (6.2832 * r) / m;
    S.v = 0.12 + (h2(k, n, 25) - 0.5) * 0.55 + (n % 4 === 3 ? 0.55 : 0);
    if (r < 1.7) S.v = 0.5;
    if (f < 0.035 || (r > 1.7 && mn(fr, lw - fr) < 0.028)) S.v -= 0.85; else if (f > 1.6) S.v += 0.35;
  } else if (z === 4) {
    // (the Order's tunnel: dug earth, trodden)
    S.m = BRICK; S.v = -0.5 + fl(facet(x * 0.5, y * 0.4, 26) * 4) * 0.35;
  } else {
    // BRICK LAID IN BROAD COURSES across the way, worn into one another; only here and there a patch where one brick can still be told from the next
    S.m = BRICK;
    const X = z === 0 && !A.isFloor(i, j - 4) !== !A.isFloor(i - 4, j) ? !A.isFloor(i, j - 4) : true, u = X ? x : y, v = X ? y : x, cw = 0.95, c = fl(u / cw), f = u - c * cw, len = 2.6, q = v / len + h2(c, 1, 27), b = fl(q), g = (q - b) * len;
    S.v = 0.35 + (h2(c, b, 28) - 0.5) * 0.75;
    if (f < 0.03 || mn(g, len - g) < 0.026) S.v -= 0.7; else if (f > cw - 0.07) S.v += 0.35;
    if (h2(c, b, 29) < 0.14) { const h = fl(f / 0.237), o = mod(g + (h % 2) * 0.24, 0.48); if (mod(f, 0.237) < 0.026 || o < 0.026) S.v -= 0.6; else S.v += (h2(h + c * 7, fl((g + (h % 2) * 0.24) / 0.48) + b * 9, 30) - 0.5) * 0.9; }
  }
  const w = wetBy(x, y);
  if (w) { S.wet = 0.8; S.v -= 0.45; S.mirror = 0.55; }
}
/** An iron grate over the water, or the Order's planks across it. */
function crossing(x: number, y: number, i: number, j: number, iron: boolean): void {
  const X = A.kindAt(i, j - 1) === 4 || A.kindAt(i, j + 1) === 4 || zoneAt(i, j - 1) === zoneAt(i, j) && A.kindAt(i - 1, j) === 4 === false && A.kindAt(i + 1, j) !== 4, u = X ? x : y, v = X ? y : x;
  if (iron) {
    const a = mod(u, 0.25), b = mod(v, 0.5), rim = mod(u, 1) < 0.07 && zoneAt(i - 1, j) !== 2;
    S.m = IRON; S.v = 0.9; S.gloss = 0.5;
    if (!(a < 0.09 || b < 0.09 || rim)) { S.m = WATER; S.raw = 1.4 + (noise(x * 2, y * 9, 31) > 0.62 ? 1.4 : 0); } else if (a < 0.03 || b < 0.03) S.v = 2;
    return;
  }
  const n = fl(v / 0.34), f = v - n * 0.34;
  S.m = TIMBER; S.v = 0.5 + (h2(n, X ? j : i, 32) - 0.5) * 1.2 + (noise(u * 1.4, n * 5, 33) - 0.5) * 0.6;
  if (f < 0.035) S.v = -1.8; else if (f > 0.3) S.v += 0.6;
}

// --- the walls ---
/** Broad courses, three of brick to each that is seen, their edges soft; a patch of single bricks where the face has come off; slime at the foot. */
function stoneSkin(x: number, y: number, z: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  S.m = BRICK;
  if (what === 3) { S.v = 0.1; return; }
  if (Number.isNaN(u) || nz > 0.7) {
    // (a wall's head: a coping of pale stone, a stone to each tile and a half)
    S.m = PAVE; S.v = 0.35;
    const c = fl(x / 1.6), e = fl(y / 1.6);
    if (mod(x, 1.6) < 0.045 || mod(y, 1.6) < 0.045) S.v = -0.5; else S.v += (h2(c, e, 34) - 0.5) * 0.5;
    // (moss in the joints and where the wet stands: small and torn, never a sheet)
    if (noise(x * 0.55, y * 0.55, 35) + (noise(x * 4.5, y * 4.5, 36) - 0.5) * 0.55 > 0.78) { S.m = SLIME; S.v = noise(x * 9, y * 9, 37) > 0.6 ? 0.6 : -0.2; }
    return;
  }
  const ch = 0.42, c = fl(z / ch), len = 1.7, q = u / len + h2(c, 2, 36), b = fl(q), g = (q - b) * len, f = z - c * ch;
  S.v = (h2(b, c, 37) - 0.5) * 0.95 - 0.05;
  if (f < 0.03 || mn(g, len - g) < 0.022) S.v -= 0.75; else if (f > ch - 0.06) S.v += 0.45;
  if (facet(u * 0.42 + 9, z * 0.55, 38) > 0.7) { const h = fl(z / 0.14), o = mod(u + (h % 2) * 0.17, 0.34); if (mod(z, 0.14) < 0.03 || o < 0.028) S.v -= 0.7; else S.v += (h2(h, fl((u + (h % 2) * 0.17) / 0.34), 39) - 0.5) * 1.1; }
  if (z < -0.02 && z > -SUNK - 0.05) {
    // (the quay's own side: slime to a hand under its edge)
    if (z > -0.13) { S.m = PAVE; S.v = 0.9; } else { S.m = SLIME; S.v = (h2(b, c, 40) - 0.5) * 0.7 - (z < -SUNK + 0.07 ? -1 : 0.2); S.gloss = 0.6; }
    return;
  }
  const run = facet(u * 1.4, 2.5, 41), low = 0.16 + 0.5 * facet(u * 0.7, 4.5, 42);
  if (z >= -0.02 && (z < low * 0.7 || (run > 0.8 && z < 2.4 * run))) { S.m = SLIME; S.v = S.v * 0.6 - 0.1; }
  if (z < -0.7) feet(u, z);
}
/** THE OUTSIDE OF IT ALL, going down into the old cistern: here and there a ragged handful of pigeonholes with a jar in each, most still burning; and
 *  between them the mouths of old pipes, a thin fall out of each that catches the light. */
function feet(u: number, z: number): void {
  const span = 8.4, k = fl(u / span), r = h2(k, 5, 43), mid = (k + 0.3 + 0.4 * h2(k, 6, 43)) * span;
  if (r < 0.36) {
    // (a pipe, its lip of stone, its fall)
    const v = u - mid, q = Math.hypot(v, z + 1.35);
    if (q < 0.3) { S.m = BRICK; S.raw = 0.2; if (z < -1.5 && ab(v) < 0.14) { S.m = WATER; S.raw = 5 + 2 * noise(u * 30, z * 6, 46); } return; }
    if (q < 0.43) { S.m = PAVE; S.raw = z > -1.35 ? 4.4 : 2.6; return; }
    const w = 0.085 + 0.03 * noise(z * 3, k, 47) + 0.02 * ab(z + 1.5);
    if (z < -1.5 && ab(v + 0.03 * Math.sin(z * 4)) < w) { const n = noise(v * 40, z * 2.2, 48), low = mx(0, (-z - 2.6) * 0.9); S.m = WATER; S.raw = mx(1.6, (n > 0.62 ? 7.4 : n > 0.38 ? 5.6 : 4) - low); }
    return;
  }
  const w = 0.56, h = 0.74, i = fl(u / w), j = fl((z + 0.8) / h), a = u - (i + 0.5) * w, b = z + 0.8 - (j + 0.1) * h;
  if (j > -1 || j < -4 || b < 0) return;
  // (ragged: the nearer its middle the surer; no row whole)
  const far = Math.hypot((u - mid) * 0.75, (j + 1.9 + h2(k, 7, 43)) * 1.1);
  if (h2(i, j, 44) > 1.25 - far * 0.62 || mx(ab(a) - 0.22, b > 0.34 ? Math.hypot(a, b - 0.34) - 0.22 : -b) > 0) return;
  S.m = BRICK; S.raw = 0.4;
  // (the jar: its belly, its shoulder, its neck, its cork)
  const half = b < 0.3 ? 0.155 : b < 0.38 ? 0.155 - (b - 0.3) * 1.1 : 0.062, on = h2(i, j, 45) < 0.72, full = 0.12 + 0.24 * h2(j, i, 45);
  if (ab(a) > half || b < 0.02 || b > 0.5) return;
  if (b > 0.42) { S.m = BONE; S.raw = 3.4; return; }
  if (on && b < full) { S.m = HONEY; S.raw = 7 - ab(a) * 17 - (b < 0.05 ? 1.5 : 0); } else { S.m = GLASS; S.raw = ab(a + 0.07) < 0.025 ? 4 : 1.8; }
}
const SKIN: Skin = {
  water: WATER, mist: MIST, worked: [BRICK, BRICK], floor: floorSkin, stone: stoneSkin, footLies: true, canal: SUNK, clean: true,
  // (nothing here is behind these: as high as the scene of the King's coming wants its wall)
  high: (k) => (k >= 6 ? 3.9 : k === 5 ? 3.2 : k === 4 ? 2.86 : 0),
  other: (m, x, y, z, nz) => {
    if (m === PIT) { S.m = BRICK; S.raw = 0.3; }
    else if (m === CORK) { S.m = BONE; S.v = 0.2; }
    else if (m === RAG) { S.m = BONE; S.v = -1.1 + (facet((x - y) * 3, z * 2, 50) - 0.5) * 1.2; }
    else if (m === TIMBER) S.v = (facet((x - y) * 7, z * 1.4 + (x + y), 51) - 0.5) * 1.3;
    else if (m === PAVE) S.v = 0.5 + (facet((x - y) * 1.3, z * 1.1 + (x + y) * 0.2, 52) - 0.5) * 0.7;
    else if (m === IRON) { S.v = -0.1 + (facet((x - y) * 4, z * 4, 53) - 0.5) * 0.7; S.gloss = 0.6; }
    else if (m === GLASS) { S.v = -0.4; S.gloss = 1; if (nz < 0.3 && mod((x - y) * 6, 1) < 0.16) S.v = 2.4; }
    else if (m === SLIME) S.v = (facet(x * 4, y * 4 + z, 54) - 0.5) * 1.2;
  },
  ripple: (x, y) => { const r = Math.sin((x * 1.1 + y * 1.9) * 2.1 + noise(x * 0.8, y * 0.8, 55) * 5); return r > 0.93 ? 0.8 : 0; },
};

// --- jars ---
/** A corked jar on z 0: its glass; with its cork. */
const jarAt = (a: number, b: number, z: number, r: number, h: number): number => mn(mx(oct(a, b, z < h * 0.62 ? r : mx(r * 0.42, r - (z - h * 0.62) * 1.5)), -z, z - h * 0.86), mx(oct(a, b, r * 0.52), ab(z - h * 0.92) - h * 0.08));
/** What a dot of a jar is: burning (its bright middle, darker toward its skin), as full as `full`; or empty glass. */
let jars: number[][] = [];
type Put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number, safe?: boolean) => void;
const putOn = (face: 'x' | 'y', p: number): Put => {
  const T = A.onFace(face, p);
  return (f, m, u0, w0, z0, u1, w1, z1, safe) => { A.add({ f: T(f), m: typeof m === 'number' ? m : T(m), box: A.faceBox(face, p, u0, w0, z0, u1, w1, z1), lampSafe: safe }); };
};
/** The raw honey tones cannot be told by a number alone (a stuff's own number is all a thing gives), so a jar has bands: HONEY + 0.1 x its tone. */
const HON = (t: number): number => HONEY + 0.1 + 0.1 * mx(0, mn(8, Math.round(t)));
const WHI = (t: number): number => WHISPER + 0.1 + 0.1 * mx(0, mn(8, Math.round(t)));
const other0 = SKIN.other;
SKIN.other = (m, x, y, z, nz) => {
  if (m > HONEY && m < BONE && m !== WHISPER) { const w = m > WHISPER ? WHISPER : HONEY; S.m = w; S.raw = (m - w - 0.1) * 10; return; }
  other0(m, x, y, z, nz);
};
const jarStuff = (a: number, z: number, r: number, h: number, on: boolean, full: number, whisper: boolean): number => {
  if (z > h * 0.84) return CORK;
  if (!on || z > h * 0.8 * full) return GLASS;
  const t = 7.6 - (ab(a) / r) * 3.4 - (z < h * 0.1 ? 1.5 : 0) - (z / h) * 1.6;
  return whisper ? WHI(t) : HON(t);
};
/** How a stretch of wall is kept: 'full' of voices, 'half' drunk, 'whisper', 'smashed' by the rats, 'bare'. */
type Kept = 'full' | 'half' | 'whisper' | 'smashed' | 'bare';
const CW = 0.62, CH = 0.78;
/** THE PIGEONHOLES: `cols` by `rows` cut in the wall from u0, z0 up, a jar in each; gives the share that burns. */
function holes(face: 'x' | 'y', p: number, u0: number, z0: number, cols: number, rows: number, kept: Kept, s: number, inside: (u: number, z: number) => boolean): number {
  const put = putOn(face, p), T = A.onFace(face, p), u1 = u0 + cols * CW, z1 = z0 + rows * CH, back = -0.36;
  const is = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < cols && j < rows && inside(u0 + (i + 0.5) * CW, z0 + (j + 0.5) * CH);
  const gone = (i: number, j: number): boolean => kept === 'smashed' ? h2(i, j, s) < 0.72 : h2(i, j, s) < 0.05;
  const on = (i: number, j: number): boolean => !gone(i, j) && (kept === 'full' || kept === 'whisper' ? h2(i, j, s + 1) < 0.93 : kept === 'half' ? h2(i, j, s + 1) < 0.72 : false);
  const cell = (u: number, z: number): [number, number, number, number] => { const i = mx(0, mn(cols - 1, fl((u - u0) / CW))), j = mx(0, mn(rows - 1, fl((z - z0) / CH))); return [i, j, u - u0 - (i + 0.5) * CW, z - z0 - j * CH - 0.09]; };
  A.carve(T((u, w, z) => {
    const [i, j, a, b] = cell(u, z);
    if (!is(i, j)) return 0.3;
    // (where they have been the edge is bitten out, wider than it was)
    const g = kept === 'smashed' ? 0.07 * facet(u * 5, z * 5, s) + (gone(i, j) ? 0.04 : 0) : 0;
    return mx(b > 0.36 ? Math.hypot(a, b - 0.36) - 0.24 - g : mx(ab(a) - 0.24 - g, -b - g), back - w);
  }), A.faceBox(face, p, u0, back - 0.05, z0, u1, 0.25, z1));
  let n = 0;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (is(i, j) && on(i, j)) {
    n++;
    const u = u0 + (i + 0.5) * CW, z = z0 + j * CH + 0.27;
    jars.push(face === 'y' ? [u, p - 0.05, z, kept === 'whisper' ? 1 : 0] : [p - 0.05, u, z, kept === 'whisper' ? 1 : 0]);
  }
  const full = (i: number, j: number): number => (kept === 'half' ? 0.25 + 0.6 * h2(i, j, s + 2) : 1);
  put((u, w, z) => {
    const [i, j, a, b] = cell(u, z);
    if (!is(i, j)) return 0.25;
    // (broken: a jagged foot of glass left standing, or nothing)
    if (gone(i, j)) return h2(i, j, s + 3) < 0.55 ? mx(ab(oct(a, w + 0.17, 0.15)) - 0.02, -b, b - 0.09 - 0.16 * facet(a * 9 + i, w * 9, s + 4)) : 0.25;
    return jarAt(a, w + 0.17, b, 0.185, 0.56);
  }, (u, _w, z) => { const [i, j, a, b] = cell(u, z); return gone(i, j) ? GLASS : jarStuff(a, b, 0.185, 0.56, on(i, j), full(i, j), kept === 'whisper'); }, u0, back, z0, u1, 0.05, z1);
  return n / mx(1, cols * rows);
}

// --- the walls dressed ---
type River = { face: 'x' | 'y'; p: number; a: number; b: number; z: number; rows: number; way: number };
let river: River[] = [], mouths: number[][] = [], falls: number[][] = [], whisper: number[][] = [];
type Named = [string, number, number, number, number];
let things: Named[] = [], busy: [number, number, number][] = [];
/** (what hangs on the walls by name keeps its place: no pigeonholes there) */
const onWall = ['an iron sewer door', "a door into the Order's store", "the Silent Order's banner", 'rat holes', 'roots through the vault'];
const TROUGH = 2.22;
/** One light along a wall's foot, from u0 to u1. */
function row(face: 'x' | 'y', p: number, u0: number, u1: number, k: number, z = 0.75, out = 0.42, r = 6.6, fall = 4.2): void {
  A.vein(face === 'y' ? { ax: u0, ay: p + out, bx: u1, by: p + out, wa: 0, wb: 0, r, k, z, fall } : { ax: p + out, ay: u0, bx: p + out, by: u1, wa: 0, wb: 0, r, k, z, fall });
}
let side: { x: number; y: number; w: number; h: number }[] = [];
const offWay = (x: number, y: number): boolean => side.some((r) => x > r.x - 1 && x < r.x + r.w + 1 && y > r.y - 1 && y < r.y + r.h + 1);
function keptAt(x: number, y: number, s: number): Kept {
  if (whisper.some((q) => x > q[0] - 1.2 && x < q[2] + 1.2 && y > q[1] - 1.2 && y < q[3] + 1.2)) return 'whisper';
  // (off the way to the King they have hardly been)
  const k = offWay(x, y) ? 0 : along(x, y), r = h2(s, fl(x) + fl(y) * 31, 61);
  return r < 0.08 + 0.24 * k ? 'smashed' : r < 0.28 + 0.5 * k ? 'half' : 'full';
}
function bays(face: 'x' | 'y', p: number, a: number, b: number): void {
  const put = putOn(face, p), len = b - a, at = (u: number, w: number): [number, number] => (face === 'y' ? [u, p + w] : [p + w, u]);
  const high = (u: number): number => { const q = mx(a, mn(b - 1, fl(u))); return face === 'y' ? A.wallHeight(q, p - 1) : A.wallHeight(p - 1, q); };
  const [ix, iy] = at((a + b) / 2, 0.5), wet = A.kindAt(fl(ix), fl(iy)) === 4;
  if (inHall(ix, iy)) return hallWall(face, p, a, b);
  if (len < 1.5) return;
  const mid = (a + b) / 2;
  // (a plinth of pale stone, worn)
  if (!wet) put((u, w, z) => mx(ab(u - mid) - len / 2, w - 0.13 + mx(0, z - 0.1) * 0.8, -w - 0.2, z - 0.24), PAVE, a, 0, 0, b, 0.15, 0.24);
  const n = mx(1, Math.round(len / 3.6)), wide = len / n;
  for (let i = 0; i <= n; i++) {
    const c = a + i * wide;
    if ((i === 0 || i === n) && len < 5) continue;
    const top = mn(high(c - 0.5), high(c + 0.5)), up = river.some((q) => q.face === face && q.p === p) ? TROUGH - 0.1 : top + 0.12, z0 = wet ? -SUNK : 0;
    // (a buttress, broad at its foot, its shoulders sloped back)
    put((u, w, z) => { const g = ab(u - c); return mn(mx(g - 0.27, w - 0.3 + mx(0, z - up + 0.35) * 0.7, -w - 0.2, z - up), mx(g - 0.36, w - 0.42 + mx(0, z - 0.42) * 0.8, -w - 0.2, z - 0.55, z0 - z)); }, (_u, _w, z) => (z < 0.55 && z > 0.42 ? PAVE : BRICK), c - 0.4, -0.1, z0, c + 0.4, 0.45, up);
    if (up > 3.2) {
      // (and from it the rib of a vault that is no longer there, broken off)
      const q = 0.5 + 0.5 * h2(i, p, 62);
      put((u, w, z) => mx(mn(capsule(u, w, z, [c, 0.1, up - 0.9], [c, 0.42, up - 0.2], 0.2, 0.18), capsule(u, w, z, [c, 0.42, up - 0.2], [c, 0.42 + 0.6 * q, up + 0.35 * q], 0.18, 0.16)), ab(u - c) - 0.15) * 0.9, PAVE, c - 0.3, 0, up - 1.2, c + 0.3, 1.3, up + 0.7);
    }
  }
  let from = -1, to = -1, k = 0;
  const flush = (): void => { if (from >= 0) row(face, p, from, to, k); from = -1; };
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * wide, half = wide / 2 - 0.42, [cx, cy] = at(c, 0.1), hung = busy.some(([x, y, r]) => ab(x - cx) < half + r && ab(y - cy) < 0.6 || (face === 'x' && ab(y - cy) < half + r && ab(x - cx) < 0.6));
    if (hung || half < 0.6) { flush(); continue; }
    const cols = mx(1, fl((half * 2) / CW)), u0 = c - (cols * CW) / 2, s = Math.round(c * 7 + p * 13), kept = keptAt(cx, cy, s), rows = high(c) > 3 ? 2 : 2;
    // (a bay the rats have made their own: in place of the jars the pipe they come out of, two of the bays that have one never near each other)
    if (!wet && (kept === 'smashed' || h2(s, 7, 67) < 0.12 && kept !== 'whisper') && !mouths.some((m) => Math.hypot(m[0] - cx, m[1] - cy) < 13)) { mouth(face, p, c); flush(); continue; }
    const share = holes(face, p, u0, wet ? 0.12 : 0.3, cols, rows, kept, s, (u, z) => z < 1.2 || ab(u - c) < half - 0.1);
    // (the arch over them: a ring of brick on edge, standing out a little)
    put((u, w, z) => { const g = u - c, r = z > 1.0 ? Math.hypot(g / (half + 0.1), (z - 1.0) / 0.98) : ab(g) / (half + 0.1); return mx(ab(r - 1.04) * half - 0.1, ab(w) - 0.09, -z + 0.24, z - 2.12); }, PAVE, c - half - 0.4, -0.1, 0.24, c + half + 0.4, 0.1, 2.12);
    if (kept === 'smashed' && !wet) put((u, w, z) => { let q = 9; for (let e = 0; e < 7; e++) { const g = u - c - (h2(e, s, 63) - 0.5) * half * 1.8, d = w - 0.25 - h2(e, s, 64) * 0.5; q = mn(q, mx(ab(g + d * 0.6) - 0.09, ab(d - g * 0.4) - 0.05, z - 0.05 - 0.1 * h2(e, s, 65) + g * 0.4, -z)); } return q * 0.8; }, GLASS, c - half, 0.1, 0, c + half, 0.9, 0.2);
    if (kept === 'whisper') { for (let q = -1; q <= 1; q++) { const [lx, ly] = at(c + q * wide / 3, 0.5); A.lamp(lx, ly, 0.8, 5.5, 0.62, 3.2, 3); } flush(); continue; }
    if (share > 0.3) { if (from < 0) (from = u0), (k = 0.95 * (kept === 'half' ? 0.86 : 1.1)); to = u0 + cols * CW; } else flush();
  }
  flush();
}
/** THE TROUGH the river of rats runs in: a stone gutter on corbels along a far wall, a brick hood at each end out of which and into which it goes. */
function trough(q: River): void {
  const { face, p, a, b } = q, put = putOn(face, p), mid = (a + b) / 2, L = (b - a) / 2, top = q.z + 0.5 + 0.27 * q.rows;
  put((u, w, z) => mn(mx(ab(u - mid) - L, ab(w - 0.24) - 0.24, ab(z - q.z + 0.06) - 0.07), mx(ab(u - mid) - L, ab(w - 0.45) - 0.05, ab(z - q.z - 0.02) - 0.07), mx(ab(mod(u, 1.2) - 0.6) - 0.09, w - 0.36 + (q.z - z) * 0.7, -w, ab(z - q.z + 0.28) - 0.2)), PAVE, a, 0, q.z - 0.5, b, 0.52, q.z + 0.1);
  // (what the jars throw up the wall behind it, so that what runs there is seen dark against it)
  A.vein(face === 'y' ? { ax: a + 0.8, ay: p + 0.34, bx: b - 0.8, by: p + 0.34, wa: 0, wb: 0, r: 2.3, k: 0.62, z: q.z + 0.2, fall: 1.1 } : { ax: p + 0.34, ay: a + 0.8, bx: p + 0.34, by: b - 0.8, wa: 0, wb: 0, r: 2.3, k: 0.62, z: q.z + 0.2, fall: 1.1 });
  for (const [c, s] of [[a + 0.3, 1], [b - 0.3, -1]]) {
    put((u, w, z) => { const g = (u - c) * s, r = z > top - 0.3 ? Math.hypot(w - 0.2, z - top + 0.3) : ab(w - 0.2); return mn(mx(ab(g) - 0.3, r - 0.42, q.z - 0.42 - z + mx(0, w - 0.2) * 0.4, -mx(r - 0.3, q.z - z, 0.1 - g)), mx(ab(g - 0.27) - 0.07, r - 0.5, q.z - z, -(r - 0.3))); }, (u, w, z) => ((u - c) * s > -0.1 && ab(w - 0.2) < 0.31 && z > q.z && z < top && (u - c) * s < 0.18 ? PIT : BRICK), c - 0.45, -0.1, q.z - 0.5, c + 0.45, 0.8, top + 0.35);
  }
}
/** A PIPE'S MOUTH low in a wall, dry, black, worn round at its lip: big enough for what lives in it. */
function mouth(face: 'x' | 'y', p: number, c: number): void {
  const T = A.onFace(face, p), put = putOn(face, p), r = 0.36;
  A.carve(T((u, w, z) => mx(Math.hypot(u - c, z - 0.36) - r, -w - 0.9)), A.faceBox(face, p, c - r, -0.95, 0, c + r, 0.3, 0.8));
  put((u, w, z) => { const q = Math.hypot(u - c, z - 0.36); return mx(ab(q - r - 0.08 - 0.03 * Math.sin(Math.atan2(z - 0.36, u - c) * 9)) - 0.09, ab(w - 0.02) - 0.11 + mx(0, r + 0.04 - q) * 0.8, -z); }, PAVE, c - 0.6, -0.1, 0, c + 0.6, 0.16, 0.95);
  put((u, w, z) => mx(Math.hypot(u - c, z - 0.36) - r - 0.02, ab(w + 0.5) - 0.03), PIT, c - r, -0.55, 0, c + r, -0.45, 0.75);
  put((u, w, z) => mx(ab(Math.hypot(u - c, z - 0.36) - r) - 0.03, ab(w + 0.31) - 0.25, 0.02 - z), PIT, c - r - 0.05, -0.56, 0, c + r + 0.05, -0.05, 0.75);
  put((u, w, z) => mx(ab(u - c) - 0.2, ab(w + 0.3) - 0.24, z - 0.03), PIT, c - 0.25, -0.56, 0, c + 0.25, -0.05, 0.05);
  mouths.push(face === 'y' ? [c, p + 0.7, 0, 1] : [p + 0.7, c, 1, 0]);
}

// --- his hall ---
/** His sluices, where his fight has them (act2/ratking.gd lanes_for: five lanes over 26 tiles, the third the way in itself), the fourth his grating. */
const LANES = [0, 1, 3, 4].map((i) => 26 * 0 + (26 - 15) / 6 * (i + 1) + 3 * (i + 0.5));
function hallWall(face: 'x' | 'y', p: number, a: number, b: number): void {
  const put = putOn(face, p), T = A.onFace(face, p), mid = (a + b) / 2, L = (b - a) / 2;
  if (face === 'y') {
    // THE ARCADE: four great arches onto the cistern that goes on behind it; in the piers between them four pipes as high as a man
    const arches = [3.6, 8.5, 13.4, 18.3].map((q) => a + q), pipes = [6.05, 10.95, 15.85, 20.75].map((q) => a + q), R = 1.55, Z = 1.75;
    for (const c of arches) {
      A.carve(T((u, w, z) => mx(z > Z ? Math.hypot(u - c, z - Z) - R : ab(u - c) - R, 0.42 - z)), A.faceBox(face, p, c - R, -1.4, 0.4, c + R, 0.4, 3.4));
      put((u, w, z) => { const r = z > Z ? Math.hypot(u - c, z - Z) : ab(u - c); return mx(ab(r - R - 0.12) - 0.16, ab(w + 0.45) - 0.56, 0.42 - z, z - 3.55); }, PAVE, c - R - 0.35, -1.05, 0.4, c + R + 0.35, 0.15, 3.55);
      put((u, w, z) => mx(ab(u - c) - R, ab(w + 0.4) - 0.5, ab(z - 0.42) - 0.09), PAVE, c - R, -1, 0.3, c + R, 0.15, 0.55);
    }
    for (const c of pipes) {
      const zc = 1.95, r = 0.68;
      A.carve(T((u, w, z) => mn(mx(Math.hypot(u - c, z - zc) - r, -w - 0.8), mx(ab(u - c) - 0.5 + mx(0, z - 0.45) * 2, z - 0.62, -w - 0.7))), A.faceBox(face, p, c - r, -0.85, 0, c + r, 0.4, 2.6));
      put((u, w, z) => { const q = Math.hypot(u - c, z - zc); return mx(ab(q - r - 0.1) - 0.1, ab(w - 0.1) - 0.28 + (ab(mod(Math.atan2(z - zc, u - c) * 1.5915, 1) - 0.5) < 0.12 ? -0.05 : 0)); }, IRON, c - r - 0.25, -0.2, zc - r - 0.25, c + r + 0.25, 0.42, zc + r + 0.25);
      put((u, w, z) => mn(mx(Math.hypot(u - c, z - zc) - r, ab(w + 0.6) - 0.03), mx(ab(u - c) - 0.5, z - 0.6, ab(w + 0.55) - 0.03)), PIT, c - r, -0.65, 0, c + r, -0.5, 2.6);
      put((u, w, z) => mx(ab(Math.hypot(u - c, z - zc) - r + 0.02) - 0.04, ab(w + 0.2) - 0.42), PIT, c - r - 0.05, -0.65, zc - r - 0.05, c + r + 0.05, 0.25, zc + r + 0.05);
      put((u, w, z) => mx(ab(ab(u - c) - 0.58) - 0.09, ab(w - 0.05) - 0.1, z - 0.7, -z), PAVE, c - 0.7, -0.1, 0, c + 0.7, 0.15, 0.7);
      falls.push([c, p + 0.24, zc - 0.3, 0.05, 0.5]);
    }
    return;
  }
  // THE WALL HE COMES OUT OF: his sluices' mouths, iron let down in each; over them, out of the rats' reach, a row of voices still whole
  const doors = LANES.map((q) => hall.y + q).filter((c) => c > a + 1 && c < b - 1);
  for (const c of doors) {
    const R = 1.12, Z = 0.85;
    A.carve(T((u, w, z) => mx(z > Z ? Math.hypot(u - c, z - Z) - R : ab(u - c) - R, -w - 0.75)), A.faceBox(face, p, c - R, -0.8, 0, c + R, 0.3, 2.05));
    put((u, w, z) => { const r = z > Z ? Math.hypot(u - c, z - Z) : ab(u - c); return mx(ab(r - R - 0.14) - 0.16, ab(w) - 0.12 - (ab(mod(z > Z ? Math.atan2(z - Z, u - c) * 2.2 : z * 1.6, 1) - 0.5) < 0.42 ? 0.04 : 0), -z); }, PAVE, c - R - 0.35, -0.2, 0, c + R + 0.35, 0.2, Z + R + 0.35);
    put((u, w, z) => mx(z > Z ? Math.hypot(u - c, z - Z) - R : ab(u - c) - R, ab(w + 0.72) - 0.03, -z), PIT, c - R, -0.78, 0, c + R, -0.66, 2.0);
    put((u, w, z) => mx(ab(u - c) - R + 0.02, ab(w + 0.52) - 0.2, z - 0.02), PIT, c - R, -0.72, 0, c + R, -0.3, 0.04);
  }
  const free = (u: number): boolean => ab(u - (hall.y + LANES[2])) > 2.0;
  const cols = fl((b - a - 0.6) / CW), u0 = a + (b - a - cols * CW) / 2;
  let from = -1, to = 0;
  for (let i = 0; i <= cols; i++) {
    const u = u0 + (i + 0.5) * CW, ok = i < cols && A.wallHeight(p - 1, mn(b - 1, fl(u))) > 3 && free(u);
    if (ok) { if (from < 0) from = i; to = i; continue; }
    if (from >= 0 && to - from > 1) { holes(face, p, u0 + from * CW, 2.34, to - from + 1, 1, 'full', Math.round(p + from), () => true); row(face, p, u0 + from * CW, u0 + (to + 1) * CW, 1.15, 2.3, 0.7, 8, 5); }
    from = -1;
  }
  put((u, w, z) => mx(ab(u - mid) - L, ab(w - 0.1) - 0.12, ab(z - 2.27) - 0.06, free(u) ? -1 : 0.2), PAVE, a, 0, 2.18, b, 0.25, 2.36);
}
/** The iron let down in a sluice of his, so far up (0 to 1). */
type Things = Parameters<typeof A.add>[0][];
function shutter(c: number, up: number): Things {
  const p = hall.x, g = up * 1.5;
  return [{ f: (x, y, z) => { const u = y - c, r = z > 0.85 ? Math.hypot(u, z - 0.85) : ab(u); return mx(r - 1.12, ab(x - p + 0.22) - 0.05 - (mn(ab(mod(u, 0.56) - 0.28), ab(mod(z - g, 0.5) - 0.25)) < 0.05 ? 0.045 : 0), g + 0.03 - z); }, m: (_x, _y, z) => (z - g < 0.14 ? SLIME : IRON), stand: false, d: p + c, box: [p - 0.35, c - 1.12, 0, p - 0.08, c + 1.12, 2.0] }];
}

// --- what stands in the water, and in the way ---
/** A GREAT PILLAR of the old cistern, standing in the water: a foot of pale stone, a shaft of brick with jars set round it, its head broken where the
 *  vaults sprang from it. */
function pillar(X: number, Y: number, r: number, top: number, kept: Kept, k: number): void {
  const s = Math.round(X * 7 + Y * 13), z1 = -SUNK - 0.1;
  const add = (f: F3, m: A.Obj['m'], q: number, z0: number, zt: number, dd = 0): void => { A.add({ f: (x, y, z) => f(x - X, y - Y, z), m: typeof m === 'number' ? m : (x, y, z) => (m as F3)(x - X, y - Y, z), stand: true, d: X + Y + dd, box: [X - q, Y - q, z0, X + q, Y + q, zt] }); };
  add((a, b, z) => {
    let d = mx(oct(a, b, r), z - top + 0.5 * h2(fl((a + 9) * 2.4), fl((b + 9) * 2.4), s));
    d = mn(d, mx(oct(a, b, r + 0.26), z - 0.14), mx(oct(a, b, r + 0.14), z - 0.3), mx(oct(a, b, r + 0.12), ab(z - 2.02) - 0.1), mx(oct(a, b, r + 0.02 + mx(0, z - 3.0) * 0.5), 3.0 - z, z - top + 0.35, top < 4 ? 1 : -9));
    // (the holes: on each of its four sides two rows)
    const X1 = ab(a) > ab(b), u = X1 ? b : a, w = (X1 ? ab(a) : ab(b)) - r, n = mx(1, fl((r * 1.5) / 0.5)), i = Math.round(u / 0.5 - (n % 2 ? 0 : 0.5)) + (n % 2 ? 0 : 0.5), g1 = u - i * 0.5, j = z < 1.14 ? 0 : 1, zz = z - 0.42 - j * 0.72;
    if (ab(i) <= (n - 1) / 2 + 0.01 && zz > -0.1 && zz < 0.7) d = mx(d, -mx(zz > 0.32 ? Math.hypot(g1, zz - 0.32) - 0.19 : mx(ab(g1) - 0.19, -zz), -w - 0.3));
    return d;
  }, (_a, _b, z) => (z < 0.3 || ab(z - 2.02) < 0.12 || z > 3.05 ? PAVE : BRICK), r + 1.0, z1, top + 0.1);
  if (kept !== 'bare') {
    const n = mx(1, fl((r * 1.5) / 0.5)), q = (n - 1) / 2;
    add((a, b, z) => { const X1 = ab(a) > ab(b), u = X1 ? b : a, w = (X1 ? ab(a) : ab(b)) - r, i = mx(-q, mn(q, Math.round(u / 0.5 - (n % 2 ? 0 : 0.5)) + (n % 2 ? 0 : 0.5))), j = z < 1.14 ? 0 : 1; return jarAt(u - i * 0.5, w + 0.15, z - 0.42 - j * 0.72, 0.15, 0.48); },
      (a, b, z) => { const X1 = ab(a) > ab(b), u = X1 ? b : a, i = Math.round(u / 0.5 - (n % 2 ? 0 : 0.5)) + (n % 2 ? 0 : 0.5), j = z < 1.14 ? 0 : 1, id = (X1 ? 40 : 0) + (a + b > 0 ? 20 : 0) + i * 2 + j * 9; return jarStuff(u - i * 0.5, z - 0.42 - j * 0.72, 0.15, 0.48, h2(Math.round(id), s, 66) < (kept === 'full' ? 0.95 : 0.6), kept === 'half' ? 0.5 : 1, false); }, r + 0.1, 0.4, 1.72, 0.01);
    for (let j = 0; j < 2; j++) for (let i = -q; i <= q; i++) for (const [x, y] of [[X + i * 0.5, Y + r], [X + r, Y + i * 0.5]]) jars.push([x, y, 0.6 + j * 0.72, 0]);
    const e = r + 0.35;
    for (const [ax, ay, bx, by] of [[-1, 1, 1, 1], [1, -1, 1, 1], [-1, -1, 1, -1], [-1, -1, -1, 1]]) A.vein({ ax: X + ax * e, ay: Y + ay * e, bx: X + bx * e, by: Y + by * e, wa: 0, wb: 0, r: 6.5, k, z: 0.8, fall: 4 });
  }
}
/** A sluice across the far walkway: its frame of iron and stone from wall to quay; its board drawn up, or down. */
function sluice(X: number, Y: number, alongX: boolean, down: boolean): void {
  const f = (v: number, w: number, z: number): number => mn(mx(ab(ab(v) - 1.0) - 0.13, ab(w) - 0.17, z - 2.5), mx(ab(v) - 1.22, ab(w) - 0.2, ab(z - 2.5) - 0.13), mx(ab(ab(v) - 1.0) - 0.2, ab(w) - 0.26, z - 0.3), mx(Math.hypot(w, z - 2.86) - 0.13, ab(v) - 0.62), mx(ab(ab(v) - 0.5) - 0.035, ab(w) - 0.035, ab(z - (down ? 1.9 : 2.3)) - 0.7));
  const g = (v: number, w: number, z: number): number => { const z0 = down ? 0.02 : 1.72; return mx(ab(v) - 0.9, ab(w) - 0.06 - (mod(z - z0, 0.36) < 0.05 ? 0.03 : 0), z0 - z, z - z0 - (down ? 1.6 : 0.72)); };
  const L = (h: F3): F3 => (alongX ? (x, y, z) => h(y - Y, x - X, z) : (x, y, z) => h(x - X, y - Y, z)), box0 = alongX ? [X - 0.35, Y - 1.25, 0, X + 0.35, Y + 1.25, 3.1] : [X - 1.25, Y - 0.35, 0, X + 1.25, Y + 0.35, 3.1];
  A.add({ f: L(f), m: L((_v, _w, z) => (z > 2.68 ? TIMBER : z < 0.3 ? PAVE : IRON)), stand: true, d: X + Y + 0.6, box: box0 });
  A.add({ f: L(g), m: L((_v, _w, z) => (z < (down ? 0.2 : 1.86) ? IRON : TIMBER)), stand: true, d: X + Y + 0.55, box: box0 });
}
function thing(t: Named): void {
  const [what, X, Y, , variant] = t, s = Math.round(X * 31 + Y * 17), d = X + Y;
  const put = (f: F3, m: A.Obj['m'], r: number, z1: number, dd = 0, flat = false): void => { A.add({ f: (x, y, z) => f(x - X, y - Y, z), m: typeof m === 'number' ? m : (x, y, z) => (m as F3)(x - X, y - Y, z), stand: !flat, d: d + dd, box: [X - r, Y - r, -0.02, X + r, Y + r, z1] }); };
  const face: 'x' | 'y' = variant & 1 ? 'x' : 'y', p = variant & 1 ? X : Y, c = variant & 1 ? Y : X, wall = putOn(face, p);
  if (what === 'a chain hoist') {
    put((a, b, z) => mn(...[[0.55, 0.3], [-0.55, 0.3], [0, -0.6]].map(([q, r]) => capsule(a, b, z, [q, r, 0], [q * 0.12, r * 0.12, 2.5], 0.07, 0.06)), chain(a, b, z, [0, 0, 2.45], [0, 0, 0.9], 0.07), mx(ab(Math.hypot(a, z - 0.72) - 0.13) - 0.04, ab(b) - 0.05), mx(oct(a, b, 0.14), ab(z - 2.42) - 0.12)), (a, b, z) => (Math.hypot(a, b) < 0.18 && z < 2.6 ? IRON : TIMBER), 0.75, 2.6);
  } else if (what === "the Order's hooded lantern") {
    // (the Order's: a hood of iron over a jar of its own; what it burns is somebody's voice too)
    put((a, b, z) => mn(mx(oct(a, b, 0.05), z - 1.1), mx(oct(a, b, 0.24), z - 0.08), mx(oct(a, b, 0.26 - mx(0, z - 1.62) * 1.2), 1.6 - z, z - 1.86), mx(oct(a, b, 0.2), ab(z - 1.12) - 0.035), mx(ab(ab(a) - 0.15) - 0.02, ab(ab(b) - 0.15) - 0.02, 1.1 - z, z - 1.62)), IRON, 0.3, 1.9);
    put((a, b, z) => jarAt(a, b, z - 1.15, 0.13, 0.42), (a, b, z) => jarStuff(a - b, z - 1.15, 0.18, 0.42, true, 1, false), 0.2, 1.6, 0.01);
    A.vein({ ax: X - 0.05, ay: Y, bx: X + 0.05, by: Y, wa: 0, wb: 0, r: 5, k: 1.1, z: 1.0, fall: 3 });
    jars.push([X, Y, 1.35, 0]);
  } else if (what === 'a sluice gate') sluice(X, Y, variant >= 2, variant % 2 === 0);
  else if (what === "the sluice's winch") {
    put((a, b, z) => mn(mx(ab(ab(a) - 0.36) - 0.07, ab(b) - 0.24 + z * 0.12, z - 0.95), mx(Math.hypot(b, z - 0.72) - 0.17, ab(a) - 0.33), mx(ab(Math.hypot(b, z - 0.72) - 0.4) - 0.035, ab(a - 0.5) - 0.04), mx(mn(ab(b), ab(z - 0.72)) - 0.03, Math.hypot(b, z - 0.72) - 0.42, ab(a - 0.5) - 0.03), mx(ab(a) - 0.5, ab(b) - 0.34, z - 0.1)), (a, b, z) => (a > 0.44 ? IRON : Math.hypot(b, z - 0.72) < 0.19 && ab(a) < 0.29 && mod(a, 0.09) < 0.05 ? CORK : TIMBER), 0.62, 1.2);
  } else if (what === "a sewerman's lantern") {
    if (inHall(X, Y, 0.6)) return;
    // (nobody comes to light it any more: black iron, its glass blind, on its hook)
    wall((u, w, z) => mn(capsule(u, w, z, [c, 0, 2.0], [c, 0.42, 2.06], 0.035, 0.03), mx(oct(u - c, w - 0.38, 0.13 - mx(0, z - 1.78) * 0.7), ab(z - 1.82) - 0.06), mx(oct(u - c, w - 0.38, 0.13), ab(z - 1.42) - 0.035), mx(ab(ab(u - c) - 0.1) - 0.016, ab(ab(w - 0.38) - 0.1) - 0.016, ab(z - 1.6) - 0.18), mx(oct(u - c, w - 0.38, 0.012), ab(z - 1.95) - 0.1)), IRON, c - 0.2, 0, 1.36, c + 0.2, 0.6, 2.12);
  } else if (what === 'roots through the vault') {
    for (let e = 0; e < 4; e++) { const u0 = c + (h2(s, e) - 0.5) * 0.5, u1 = c + (h2(s, e, 1) - 0.5) * 1.5, u2 = u1 + (h2(s, e, 2) - 0.5) * 0.9, z2 = 0.5 + h2(s, e, 3) * 1.2; wall((u, w, z) => mn(capsule(u, w, z, [u0, -0.05, 3.2], [u1, 0.14, 2.2], 0.12, 0.085), capsule(u, w, z, [u1, 0.14, 2.2], [u2, 0.09, z2], 0.085, 0.03), capsule(u, w, z, [u1, 0.14, 2.0], [u1 * 2 - u2, 0.12, z2 + 0.5], 0.06, 0.02)), TIMBER, c - 1.5, -0.1, 0.4, c + 1.5, 0.3, 3.3); }
  } else if (what === 'rat holes') { if (!inHall(X, Y, 0.6)) mouth(face, p, c); }
  else if (what === 'an iron sewer door' || what === "a door into the Order's store") {
    const T = A.onFace(face, p), iron = what.startsWith('an'), arch = (u: number, z: number, r: number): number => (z > 1.35 ? Math.hypot(u - c, z - 1.35) - r : ab(u - c) - r);
    A.carve(T((u, w, z) => mx(arch(u, z, 0.62), -w - 0.3)), A.faceBox(face, p, c - 0.7, -0.35, 0, c + 0.7, 0.2, 2.0));
    wall((u, w, z) => mx(ab(arch(u, z, 0.62) - 0.12) - 0.13, ab(w) - 0.13, -z), PAVE, c - 0.95, -0.15, 0, c + 0.95, 0.15, 2.3);
    wall((u, w, z) => mn(mx(arch(u, z, 0.62), ab(w + 0.2) - 0.05), mx(arch(u, z, 0.6), ab(w + 0.14) - 0.05, mn(ab(z - 0.45), ab(z - 1.45)) - 0.07), mx(ab(Math.hypot(u - c - 0.3, z - 0.95) - 0.1) - 0.025, ab(w + 0.1) - 0.04)), iron ? IRON : (_u, w, z) => (w > -0.145 || mn(ab(z - 0.45), ab(z - 1.45)) < 0.07 ? IRON : TIMBER), c - 0.65, -0.3, 0, c + 0.65, 0, 2.0);
  } else if (what === "the Silent Order's banner") {
    // (a long cloth, dark as wine; on it a mouth, closed by one bar: no letter, no emblem of anybody's)
    const half = 0.52, top = 2.5, foot = 0.65, wave = (u: number, z: number): number => 0.1 + 0.055 * Math.sin((u - c) * 11 + z * 0.8) * mn(1, top - z);
    wall((u, w, z) => mx(ab(u - c) - half, ab(w - wave(u, z)) - 0.022, z - top, foot + 0.24 * ab(mod(u * 3, 1) - 0.5) - z) * 0.8, (u, _w, z) => { const q = Math.hypot((u - c) / 0.33, (z - 1.7) / 0.17); return (q < 1 && q > 0.66) || (ab(u - c) < 0.035 && ab(z - 1.7) < 0.32) ? CORK : ab(ab(u - c) - half + 0.07) < 0.02 ? CORK : BRICK; }, c - half - 0.05, 0, foot, c + half + 0.05, 0.25, top + 0.05);
    wall((u, w, z) => mx(ab(u - c) - half - 0.12, oct(w - 0.1, z - top, 0.04)), IRON, c - half - 0.2, 0, top - 0.1, c + half + 0.2, 0.2, top + 0.1);
  } else if (what === "the King's nest") {
    // THE NEST: jars carried here and drunk dry, rags, bones, a boat's ribs round it; a few still burn
    put((a, b, z) => mn(mx(Math.hypot(a, b) * 0.6 + z - 0.5, -z) * 0.8, mx(ab(Math.hypot(a, b) - 0.72) - 0.14, z - 0.34 - 0.2 * facet(Math.atan2(b, a) * 3, 2, 70))), RAG, 0.95, 0.65);
    for (let i = 0; i < 9; i++) { const an = i * 0.7 + 0.3, r = 0.5 + 0.35 * h2(s, i), a0 = Math.cos(an) * r, b0 = Math.sin(an) * r, z0 = 0.18 + 0.3 * h2(s, i, 1) * (1 - r * 0.6), on = i % 3 !== 1; put((a, b, z) => jarAt(a - a0 - (z - z0) * 0.4 * (h2(s, i, 2) - 0.5), b - b0 + (z - z0) * 0.4 * (h2(s, i, 3) - 0.5), z - z0, 0.13, 0.4), (a, b, z) => jarStuff(a - a0 - b + b0, z - z0, 0.18, 0.4, on, 0.8, false), 1.1, 1.0, 0.02 + (a0 + b0) * 0.3); if (on) jars.push([X + a0, Y + b0, z0 + 0.15, 0]); }
    A.vein({ ax: X - 0.2, ay: Y - 0.2, bx: X + 0.2, by: Y + 0.2, wa: 0, wb: 0, r: 5.5, k: 0.9, z: 0.9, fall: 3 });
  } else if (what === 'gnawed bones and rags') {
    put((a, b, z) => { let q = mx(oct(a * 0.8 + 0.1, b + 0.1, 0.3), z - 0.05 - 0.06 * facet(a * 6, b * 6, s)); for (let i = 0; i < 6; i++) { const u = (h2(s, i, 4) - 0.5) * 0.7, v = (h2(s, i, 5) - 0.5) * 0.7, t = h2(s, i, 6) * 6.28, l = 0.12 + 0.1 * h2(s, i, 7); q = mn(q, capsule(a, b, z, [u - Math.cos(t) * l, v - Math.sin(t) * l, 0.05], [u + Math.cos(t) * l, v + Math.sin(t) * l, 0.07], 0.035, 0.03)); } return q * 0.8; }, (a, b, z) => (z > 0.045 ? BONE : RAG), 0.6, 0.2, 0, true);
  } else if (what === "a sewerman's punt, hauled up") {
    const along0 = !A.isFloor(fl(X), fl(Y) - 1) || A.isFloor(fl(X) + 1, fl(Y));
    put((a0, b0, z) => { const a = along0 ? a0 : b0, b = along0 ? b0 : a0, w = 0.4 - mx(0, ab(a) - 0.6) * 0.3; return mn(mx(ab(b) - w - z * 0.15, ab(a) - 1.0, z - 0.42 - mx(0, ab(a) - 0.6) * 0.3, -z, -mx(ab(b) - w + 0.07 - z * 0.15, ab(a) - 0.92, 0.09 - z)), mx(ab(ab(a) - 0.35) - 0.09, ab(b) - w, ab(z - 0.33) - 0.03)); }, (a0, b0, z) => (z < 0.12 && ab(along0 ? b0 : a0) < 0.3 ? PIT : TIMBER), 1.05, 0.62);
  } else if (what === 'eel traps') {
    for (const [a0, b0, h] of [[-0.18, 0.1, 0.8], [0.22, -0.12, 0.62]]) put((a, b, z) => { const r = 0.2 * (1 - 0.35 * ab(z / h - 0.45)); return mx(ab(oct(a - a0, b - b0, r)) - 0.03, z - h, -z, mn(ab(mod(z, 0.14) - 0.07) - 0.045, ab(mod(Math.atan2(b - b0, a - a0) * 1.9, 1) - 0.5) * 0.2 - 0.05)); }, TIMBER, 0.55, 0.85, (a0 + b0) * 0.3);
  } else if (what === 'pale toadstools') {
    put((a, b, z) => { let q = 9; for (let i = 0; i < 6; i++) { const u = (h2(s, i, 8) - 0.5) * 0.6, v = (h2(s, i, 9) - 0.5) * 0.6, h = 0.1 + 0.16 * h2(s, i, 10), r = 0.06 + 0.06 * h2(s, i, 11); q = mn(q, mx(oct(a - u, b - v, 0.025), z - h), mx(oct(a - u, b - v, r - mx(0, z - h) * 1.2), h - z, z - h - 0.05)); } return q * 0.8; }, BONE, 0.45, 0.36, 0, true);
  } else if (what === 'rubble of the siege') {
    for (let i = 0; i < 6; i++) { const r = 0.3 - i * 0.03, a0 = (h2(s, i, 12) - 0.5) * 0.7, b0 = (h2(s, i, 13) - 0.5) * 0.7, z0 = i < 3 ? r * 0.6 : 0.3 + (i - 3) * 0.16, t = h2(s, i, 14) * 3; put((a, b, z) => { const u = (a - a0) * Math.cos(t) + (b - b0) * Math.sin(t), v = (b - b0) * Math.cos(t) - (a - a0) * Math.sin(t), h = z - z0; return mx(ab(u) - r, ab(v) - r * 0.7, ab(h + u * 0.3) - r * 0.6, ab(u + v * 0.7) - r) * 0.85; }, i % 2 ? PAVE : BRICK, 0.8, 0.95, (a0 + b0) * 0.4); }
  } else if (what === 'a sinkhole in the flags') {
    put((a, b, z) => mx(Math.hypot(a, b) - 0.46 - 0.12 * facet(Math.atan2(b, a) * 2 + 9, 1, s), ab(z) - 0.012), PIT, 0.7, 0.03, 0, true);
    for (let i = 0; i < 6; i++) { const an = i * 1.05 + h2(s, i, 15), a0 = Math.cos(an) * 0.58, b0 = Math.sin(an) * 0.58; put((a, b, z) => mx(box(a, b, z, a0, b0, 0.06, 0.18, 0.13, 0.08 + 0.05 * h2(s, i, 16)), ab(a - a0 + b - b0) - 0.2) + 0.2 * (z * 0.4), PAVE, 0.85, 0.25, 0, true); }
  } else if (what === "a sewerman's barrow") {
    put((a, b, z) => mn(mx(ab(a) - 0.42 - z * 0.2, ab(b) - 0.27 - z * 0.15, 0.3 - z, z - 0.62, -mx(ab(a) - 0.36 - z * 0.2, ab(b) - 0.21 - z * 0.15, 0.38 - z)), mx(Math.hypot(a + 0.52, z - 0.2) - 0.2, ab(b) - 0.05), capsule(ab(b), a, z, [0.24, 0.3, 0.42], [0.27, 0.85, 0.5], 0.035, 0.03), mx(ab(ab(b) - 0.22) - 0.03, ab(a - 0.35) - 0.03, z - 0.35)), TIMBER, 0.95, 0.75);
  } else if (what === "the Order's rack of jars") {
    // (two tiles wide, against the wall behind it, its front toward +y: three boards of voices, all burning: these are the Order's)
    put((a, b, z) => mn(mx(ab(ab(a) - 0.86) - 0.06, ab(b) - 0.24, z - 2.1), mx(ab(a) - 0.9, ab(b) - 0.24, ab(mod(z - 0.1, 0.66) - 0.05) - 0.05, z - 2.1)), TIMBER, 0.98, 2.15);
    put((a, b, z) => { const i = mx(-2, mn(2, Math.round(a / 0.33))), j = mx(0, mn(2, fl((z - 0.2) / 0.66))); return jarAt(a - i * 0.33, b - 0.02, z - 0.22 - j * 0.66, 0.125, 0.46); }, (a, _b, z) => { const i = Math.round(a / 0.33), j = fl((z - 0.2) / 0.66); return jarStuff(a - i * 0.33, z - 0.22 - j * 0.66, 0.125, 0.46, h2(i, j, s) < 0.86, 1, false); }, 0.85, 2.1, 0.01);
    for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) jars.push([X + i * 0.33, Y + 0.1, 0.4 + j * 0.66, 0]);
    row('y', Y + 0.2, X - 0.9, X + 0.9, 1.5, 0.9, 0.3, 6.5, 4);
  } else if (what === 'a crate of stolen voices' || what === 'a crate of jars, gnawed open') {
    const open = what.includes('gnawed');
    put((a, b, z) => mx(ab(a) - 0.46, ab(b) - 0.36, z - 0.46, -z, -mx(ab(a) - 0.4, ab(b) - 0.3, 0.1 - z), open ? -mx(Math.hypot(a - 0.1, z - 0.3) - 0.24, 0.2 - b) : -9, mod(z, 0.16) < 0.022 ? mx(ab(a) - 0.44, ab(b) - 0.34) : -9), TIMBER, 0.5, 0.5);
    put((a, b, z) => { const i = mx(-1, mn(1, Math.round(a / 0.27))), j = b > 0 ? 0.14 : -0.14; return jarAt(a - i * 0.27, b - j, z - 0.14, 0.11, 0.46); }, (a, b, z) => { const i = Math.round(a / 0.27); return jarStuff(a - i * 0.27, z - 0.14, 0.11, 0.46, !open || h2(i, b > 0 ? 1 : 0, s) < 0.35, open ? 0.6 : 1, false); }, 0.45, 0.62, 0.02);
    A.vein({ ax: X - 0.2, ay: Y, bx: X + 0.2, by: Y, wa: 0, wb: 0, r: 3.4, k: open ? 0.45 : 0.8, z: 0.9, fall: 1.8 });
    jars.push([X, Y + 0.2, 0.5, 0], [X + 0.27, Y + 0.2, 0.5, 0]);
  } else if (what === 'an ink spill') {
    put((a, b, z) => mx(Math.hypot(a, b * 1.3) - 0.35 - 0.2 * facet(Math.atan2(b, a) * 2 + 5, 3, s), ab(z) - 0.01), PIT, 0.6, 0.02, 0, true);
  }
}

// --- what moves ---
export type Mover = { kind: 'door' | 'prop' | 'trap' | 'bell' | 'muffled' | 'jar' | 'onward' | 'sluice'; i: number; steps: (Things | null)[]; x: number; y: number };
type Hazard = { kind: string; x: number; y: number; w: number; h: number };
const here = (X: number, Y: number, f: F3, m: A.Obj['m'], r: number, z1: number, dd = 0): Things[number] => ({ f: (x, y, z) => f(x - X, y - Y, z), m: typeof m === 'number' ? m : (x, y, z) => (m as F3)(x - X, y - Y, z), stand: true, d: X + Y + dd, box: [X - r, Y - r, 0, X + r, Y + r, z1] });
function spikes(h: Hazard, k: number): Things {
  const top = [0.1, 0.24, 0.5, 0.78, 0.95, 1.0][k - 1], L: Things = [];
  for (let j = h.y; j < h.y + h.h; j++) for (let i = h.x; i < h.x + h.w; i++) L.push({ f: (x, y, z) => { const a = ab(mod((x - i) * 3, 1) - 0.5) / 3, b = ab(mod((y - j) * 3, 1) - 0.5) / 3; return mx(mx(a, b) - 0.062 * mx(0, 1 - (z / top) * 0.96), z - top, x - i - 1, i - x, y - j - 1, j - y) * 0.7; }, m: (_x, _y, z) => (z > top * 0.55 ? BONE : IRON), stand: true, d: i + j + 1, box: [i, j, 0, i + 1, j + 1, top + 0.02] });
  return L;
}
function grid(h: Hazard): void {
  const X = h.x + h.w / 2, Y = h.y + h.h / 2;
  A.add({ f: (x, y, z) => { const a = ab(mod((x - h.x) * 3, 1) - 0.5) / 3, b = ab(mod((y - h.y) * 3, 1) - 0.5) / 3; return mx(ab(x - X) - h.w / 2 + 0.03, ab(y - Y) - h.h / 2 + 0.03, z - 0.045, -mx(mx(a, b) - 0.085, 0.012 - z)); }, m: (_x, _y, z) => (z < 0.03 ? PIT : IRON), box: [h.x, h.y, 0, h.x + h.w, h.y + h.h, 0.05] });
}
/** A sewerman's alarm bell on its post: asleep, awake, swung to either side. */
function smallBell(X: number, Y: number, swing: number): Things {
  return [here(X, Y, (a, b, z) => {
    const u = (a - b) * 0.7071, v = (a + b) * 0.7071, t = swing * 0.42, hz = z - 1.92, U = u * Math.cos(t) + hz * Math.sin(t), Z = hz * Math.cos(t) - u * Math.sin(t);
    return mn(mx(ab(ab(u) - 0.42) - 0.07, ab(v) - 0.08, z - 2.05), mx(ab(u) - 0.56, ab(v) - 0.1, ab(z - 2.08) - 0.08), mx(ab(ab(u) - 0.42) - 0.14, ab(v) - 0.3, z - 0.12), mx(Math.hypot(U, v) - (Z < -0.62 ? 0.32 : Z < -0.25 ? 0.24 + (-0.25 - Z) * 0.1 : 0.2 + Z * 0.3), Z + 0.02, -0.72 - Z) * 0.9, Math.hypot(U + t * 0.3, v, Z + 0.76) - 0.07);
  }, (a, b, z) => (ab(ab((a - b) * 0.7071) - 0.42) < 0.16 || z > 1.98 || z < 0.13 ? TIMBER : CORK), 0.65, 2.2)];
}
/** THE MUFFLED BELL: the diver's bell the Order dragged here, gagged with rope and rag; torn loose; rocking. */
function muffledBell(X: number, Y: number, gagged: boolean, rock: number): Things {
  return [here(X, Y, (a, b, z0) => {
    const u = (a - b) * 0.7071, v = (a + b) * 0.7071, t = rock * 0.12, z = z0 * Math.cos(t) - u * Math.sin(t), U = u * Math.cos(t) + z0 * Math.sin(t), r = Math.hypot(U, v);
    const R = z < 0.16 ? 0.74 : z < 1.05 ? 0.66 - (z - 0.16) * 0.09 : mx(0.2, 0.58 - (z - 1.05) * 0.85);
    let d = mn(mx(r - R, z - 1.55, -z), mx(ab(Math.hypot(U, z - 1.7) - 0.17) - 0.05, ab(v) - 0.06), mx(ab(Math.hypot(U - 0.05, z - 0.72) - 0.26) - 0.05, ab(v - 0.62) - 0.08));
    if (gagged) for (const q of [0.38, 0.92, 1.2]) d = mn(d, mx(ab(r - R) - 0.075, ab(z - q - U * 0.18 * (q > 1 ? -1 : 1)) - 0.075));
    else d = mn(d, mx(oct(a + 0.62, b + 0.3, 0.22), z0 - 0.12));
    return d * 0.85;
  }, (a, b, z) => { const u = (a - b) * 0.7071, r = Math.hypot(a, b), R = z < 0.16 ? 0.74 : z < 1.05 ? 0.66 - (z - 0.16) * 0.09 : 0.58 - (z - 1.05) * 0.85; return gagged && r > R + 0.012 && z > 0.25 && z < 1.4 ? CORK : z < 0.13 && r > 0.75 ? RAG : z > 0.05 && z < 0.16 ? CORK : Math.hypot(u - 0.05, z - 0.72) < 0.2 ? PIT : IRON; }, 0.95, 2.0)];
}
/** One of the two voices he is sent for: a jar taller than the others, on a stone; taken, the stone is left. */
function questJar(X: number, Y: number, taken: boolean): Things {
  const L: Things = [here(X, Y, (a, b, z) => mx(oct(a, b, 0.32 - z * 0.12), z - 0.34, -z), PAVE, 0.36, 0.36)];
  if (!taken) L.push(here(X, Y, (a, b, z) => jarAt(a, b, z - 0.34, 0.2, 0.68), (a, b, z) => (z < 0.44 || ab(z - 0.72) < 0.03 ? GLASS : jarStuff(a - b, z - 0.34, 0.27, 0.68, true, 1, false)), 0.3, 1.1, 0.02));
  return L;
}
function chestOf(X: number, Y: number, open: boolean): Things {
  return [{ f: (x, y, z) => { const a = x - X, b = y - Y; return mn(mx(box(a, b, z, 0, 0, 0.25, 0.45, 0.3, 0.25), open ? -mx(ab(a) - 0.37, ab(b) - 0.22, 0.12 - z) : -9), open ? mx(ab(a) - 0.47, ab((b + 0.38) * 0.94 + (z - 0.64) * 0.34) - 0.07, ab((z - 0.64) * 0.94 - (b + 0.38) * 0.34) - 0.27) : mx(ab(a) - 0.47, ab(b) - 0.32, 0.5 - z, z - 0.76 + ab(b) * 0.55)); },
    m: (x, y, z) => { const a = x - X, b = y - Y; return open && ab(a) < 0.38 && ab(b) < 0.24 && z < 0.42 ? PIT : ab(ab(a) - 0.3) < 0.055 || ab(z - 0.48) < 0.04 || (ab(a) < 0.1 && ab(z - 0.42) < 0.11) || ab(a) > 0.44 ? CORK : TIMBER; }, stand: true, d: X + Y, box: [X - 0.55, Y - 0.8, 0, X + 0.55, Y + 0.45, 1.02] }];
}
function vessel(X: number, Y: number, broken: boolean, keg: boolean): Things {
  const s = Math.round(X * 31 + Y * 17);
  if (broken) return [here(X, Y, (a0, b0, z) => { let q = 9; for (let i = 0; i < 7; i++) { const a = a0 - (h2(i, s) - 0.5) * 0.7, b = b0 - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - (keg ? 0.05 + 0.2 * h2(i, s, 3) : 0.07), ab(b * Math.cos(t) - a * Math.sin(t)) - 0.05, z - 0.05 - 0.05 * h2(i, s, 4) - a * 0.3)); } return q * 0.9; }, keg ? TIMBER : PAVE, 0.55, 0.2)];
  if (!keg) return [here(X, Y, (a, b, z) => mx(oct(a, b, z < 0.5 ? 0.14 + 0.34 * z : z < 0.68 ? 0.31 - (z - 0.5) * 0.9 : 0.15 + (z > 0.76 ? 0.05 : 0)), z - 0.86, -z) * 0.75, (_a, _b, z) => (ab(z - 0.5) < 0.04 ? SLIME : PAVE), 0.45, 0.95)];
  return [here(X, Y, (a, b, z) => mx(oct(a, b, 0.24 + 0.07 * (1 - ((z - 0.38) / 0.38) ** 2)), z - 0.76, -z, -mx(oct(a, b, 0.2), 0.7 - z)) * 0.85, (_a, _b, z) => (ab(ab(z - 0.38) - 0.22) < 0.045 ? IRON : TIMBER), 0.45, 0.95)];
}
/** THE OUTFALL, the way on: a round mouth in the wall as high as the room, its iron grating shut; as he falls it is burst out and lies before it. */
function outfall(p: number, c: number, k: number): Things {
  const bar = (u: number, z: number): number => mn(ab(mod(u, 0.36) - 0.18), ab(mod(z, 0.44) - 0.22)) - 0.05;
  if (k === 0) return [{ f: (x, y, z) => mx(Math.hypot(y - c, z - 1.25) - 1.3, ab(x - p + 0.15) - 0.06, bar(y - c, z), 0.02 - z), m: IRON, stand: false, d: p + c, box: [p - 0.3, c - 1.4, 0, p, c + 1.4, 2.6] }];
  // (it leans, further and further, then it is down on the floor to one side)
  const t = mn(1, k / 3) * 1.45, X = p + 0.1, y0 = c + (k > 2 ? 0.9 : 0.3 * k);
  return [{ f: (x, y, z) => { const a = x - X, h = z * Math.cos(t) + a * Math.sin(t), w = a * Math.cos(t) - z * Math.sin(t); return mx(Math.hypot(y - y0, h - 1.25) - 1.25, ab(w) - 0.06, bar(y - y0, h), -z); }, m: IRON, stand: true, d: p + c - 0.4, box: [p - 0.3, y0 - 1.4, 0, p + 2.7, y0 + 1.4, 2.6] }];
}
function outfallWall(p: number, c: number): void {
  const T = A.onFace('x', p), put = putOn('x', p);
  A.carve(T((u, w, z) => mx(Math.hypot(u - c, z - 1.25) - 1.3, -w - 1.5)), A.faceBox('x', p, c - 1.4, -1.6, 0, c + 1.4, 0.4, 2.6));
  put((u, w, z) => { const q = Math.hypot(u - c, z - 1.25); return mx(ab(q - 1.46) - 0.17, ab(w - 0.02) - 0.16 - (ab(mod(Math.atan2(z - 1.25, u - c) * 2.4, 1) - 0.5) < 0.42 ? 0.05 : 0), -z); }, PAVE, c - 1.75, -0.2, 0, c + 1.75, 0.25, 3.0);
  put((u, w, z) => mn(mx(Math.hypot(u - c, z - 1.25) - 1.32, ab(w + 0.96) - 0.03), mx(ab(Math.hypot(u - c, z - 1.25) - 1.3) - 0.05, ab(w + 0.6) - 0.36, z - 0.1 > 0 ? -1 : 1)), PIT, c - 1.36, -1.02, 0, c + 1.36, -0.2, 2.6);
  // (the river's own light, far down it: green water going out)
  put((u, w, z) => mx(Math.hypot(u - c, z - 1.25) - 1.3, z - 0.1, ab(w + 0.4) - 0.6), SLIME, c - 1.3, -1.0, 0, c + 1.3, 0.2, 0.1);
}

// --- the laying ---
/** What the last laying had to say of itself: the tiles that are shut and had no name, the river's stretches, how many lights (WS_TELL=1: solid_places.ts). */
export let told: unknown[] = [];
export type Dressed = { things: Named[]; water: string; zones: string };
export type Laid = { movers: Mover[]; more: Record<string, unknown> };
/** The rock between the ways is not there: only a wall about each; the great pillars that stand in the water are pillars; and behind his hall's far
 *  wall the cistern goes on. (What is SEEN; the walk grid is the game's and is not touched.) */
function opened(L: Layout): { L: Layout; pillars: [number, number, number][] } {
  const W = L.w, H = L.h, t = L.tiles.slice(), pillars: [number, number, number][] = [], seen = new Uint8Array(W * H), at = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? 2 : L.tiles[j * W + i]);
  for (let c = 0; c < t.length; c++) if (t[c] === 2 && !seen[c]) {
    const q = [c], S0: number[] = [];
    seen[c] = 1;
    while (q.length) { const k = q.pop()!; S0.push(k); for (const d of [1, -1, W, -W]) { const n = k + d; if (n >= 0 && n < t.length && ab((n % W) - (k % W)) < 2 && t[n] === 2 && !seen[n]) (seen[n] = 1), q.push(n); } }
    if (S0.length > 9) continue;
    let X = 0, Y = 0;
    for (const k of S0) (X += (k % W) + 0.5), (Y += fl(k / W) + 0.5), (t[k] = 3);
    pillars.push([X / S0.length, Y / S0.length, S0.length === 1 ? 0.62 : 0.86]);
  }
  for (let j = hall.y - 5; j < hall.y - 1; j++) for (let i = hall.x; i < hall.x + hall.w; i++) t[j * W + i] = 3;
  const out = t.slice(), o = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < W && j < H && (t[j * W + i] === 1 || t[j * W + i] === 3);
  void at;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (t[j * W + i] === 2) {
    let n = false;
    for (let b = -1; b <= 1 && !n; b++) for (let a = -1; a <= 1; a++) if (o(i + a, j + b)) { n = true; break; }
    if (!n) out[j * W + i] = 0;
  }
  return { L: { ...L, tiles: out, height: new Array(W * H).fill(0), stair: new Array(W * H).fill(0) }, pillars };
}
export function layUndercity(L0: Layout, D: Dressed): Laid {
  A.reach(5.3);
  A.colours(STUFFS, HONEYED, day, HONEYED);
  jars = []; river = []; mouths = []; falls = []; whisper = []; things = D.things;
  LW = L0.w; LH = L0.h;
  zones = Uint8Array.from(D.zones, Number);
  hall = L0.rooms.find((r) => r.kind === 'boss')!;
  const start = (L0 as any).start, boss = (L0 as any).boss, { L, pillars } = opened(L0);
  // (how far each place is along the ways)
  dist = new Int32Array(LW * LH).fill(-1);
  let q = [fl(start.y) * LW + fl(start.x)];
  dist[q[0]] = 0;
  while (q.length) { const n: number[] = []; for (const c of q) for (const d of [1, -1, LW, -LW]) if (dist[c + d] < 0 && L0.tiles[c + d] !== 2) (dist[c + d] = dist[c] + 1), n.push(c + d); q = n; }
  far0 = dist[fl(boss.y) * LW + fl(boss.x)];
  A.begin(L, SKIN, 2, () => 2);
  busy = things.filter((t) => onWall.includes(t[0])).map((t) => [t[1], t[2], t[0].includes('door') ? 0.9 : t[0].includes('banner') ? 0.6 : 0.55]);
  side = L0.rooms.filter((r) => r.path < 0);
  // THE WHISPERING WALL: the second tunnel's far side
  whisper = [[50, 55, 63, 55]];
  // THE RIVER OF RATS: along the far walls of the way to him, wherever one stands tall and long enough; it gets deeper all the way
  const main = L0.rooms.filter((r) => r.path >= 0 && r.kind !== 'boss');
  A.faces((face, p, a, b) => {
    const [x0, y0] = face === 'y' ? [a + 0.5, p + 0.5] : [p + 0.5, a + 0.5], [x1, y1] = face === 'y' ? [b - 0.5, p + 0.5] : [p + 0.5, b - 0.5], k0 = along(x0, y0), k1 = along(x1, y1);
    if (b - a < 6 || inHall(x0, y0) || inHall(x1, y1) || y0 < hall.y && y0 > hall.y - 6 && x0 > hall.x) return;
    const mid = [(x0 + x1) / 2, (y0 + y1) / 2], room = main.some((r) => mid[0] > r.x - 1 && mid[0] < r.x + r.w + 1 && mid[1] > r.y - 1 && mid[1] < r.y + r.h + 1), side = L0.rooms.some((r) => r.path < 0 && mid[0] > r.x - 1 && mid[0] < r.x + r.w + 1 && mid[1] > r.y - 1 && mid[1] < r.y + r.h + 1);
    if (side || (!room && (L0 as any).rooms.length && ab(k1 - k0) < 0.004)) return;
    for (let u = a; u < b; u++) if ((face === 'y' ? A.wallHeight(u, p - 1) : A.wallHeight(p - 1, u)) < 3.3) return;
    river.push({ face, p, a: a + 0.05, b: b - 0.05, z: TROUGH, rows: 1 + Math.round(2 * mn(1, mx(k0, k1) * 1.25)), way: k1 >= k0 ? 1 : -1 });
  });
  A.faces(bays);
  for (const r of river) trough(r);
  // THE NEAR WALLS HAVE THEIR JARS TOO: their faces are turned from us, their light lies on the floor before them
  for (const X of [true, false]) for (let l = 1; l < (X ? LH : LW) - 1; l++) for (let u = 1; u < (X ? LW : LH) - 1; u++) {
    const is = (n: number): boolean => (X ? A.kindAt(n, l) === 2 && !A.isTall(n, l) && A.isFloor(n, l - 1) : A.kindAt(l, n) === 2 && !A.isTall(l, n) && A.isFloor(l - 1, n));
    if (!is(u)) continue;
    let e = u;
    while (is(e)) e++;
    for (let a = u + 0.6; a < e - 1; a += 5.2) {
      const b = mn(e - 0.6, a + 3.2 + 1.2 * h2(l, fl(a), 90)), [x, y] = X ? [(a + b) / 2, l - 0.5] : [l - 0.5, (a + b) / 2];
      if (b - a < 0.8 || h2(l, fl(a), 91) < 0.08 || (x > 50 && x < 63 && y > 54 && y < 63)) continue;
      const k = inHall(x, y) ? 0.85 : offWay(x, y) ? 1.15 : 0.9;
      A.vein(X ? { ax: a, ay: l - 0.3, bx: b, by: l - 0.3, wa: 0, wb: 0, r: inHall(x, y) ? 6 : 5.2, k, z: 0.7, fall: inHall(x, y) ? 3.4 : 3.2 } : { ax: l - 0.3, ay: a, bx: l - 0.3, by: b, wa: 0, wb: 0, r: inHall(x, y) ? 6 : 5.2, k, z: 0.7, fall: inHall(x, y) ? 3.4 : 3.2 });
    }
    u = e;
  }
  // and on the near walls' heads some stand that somebody carried up out of the rats' reach: three to five together, a small light over the coping
  for (let j = 1; j < LH - 1; j++) for (let i = 1; i < LW - 1; i++) {
    if (A.kindAt(i, j) !== 2 || A.isTall(i, j) || !(A.isFloor(i - 1, j) || A.isFloor(i, j - 1)) || (i + j * 3) % 5 || h2(i, j, 96) > 0.62) continue;
    const X = i + 0.5, Y = j + 0.5, n = 3 + fl(h2(i, j, 97) * 3), at: number[][] = [];
    for (let q = 0; q < n; q++) at.push([(h2(i, j, 98 + q) - 0.5) * 0.62, (h2(j, i, 98 + q) - 0.5) * 0.62, 0.42 + 0.2 * h2(i + q, j, 99), h2(i, j + q, 100) < 0.85 ? 1 : 0]);
    const near = (a: number, b: number, z: number): [number, number] => { let d = 9, k = 0; for (let q = 0; q < n; q++) { const e = jarAt(a - at[q][0], b - at[q][1], z, 0.12, at[q][2]); if (e < d) (d = e), (k = q); } return [d, k]; };
    A.add({ f: (x, y, z) => near(x - X, y - Y, z - 2)[0], m: (x, y, z) => { const [, k] = near(x - X, y - Y, z - 2), q = at[k]; return jarStuff(((x - X - q[0]) - (y - Y - q[1])) * 0.8, z - 2, 0.12, q[2], q[3] === 1, 0.9, false); }, stand: true, d: X + Y + 0.45, box: [X - 0.46, Y - 0.46, 1.98, X + 0.46, Y + 0.46, 2.66] });
    A.vein({ ax: X - 0.15, ay: Y, bx: X + 0.15, by: Y, wa: 0, wb: 0, r: 3.6, k: 0.85, z: 2.5, fall: 1.6 });
    for (const q of at) if (q[3]) jars.push([X + q[0] + 0.08, Y + q[1] + 0.08, 2.2, 0]);
  }
  for (const [x, y, r] of pillars) pillar(x, y, r, 4.2 + 0.6 * h2(fl(x), fl(y), 92), h2(fl(x), fl(y), 93) < 0.3 + 0.4 * along(x, y) ? 'half' : 'full', 0.95);
  // (a pool that has none on the map has a slighter one, in the water: nobody walks there)
  for (const m of L0.rooms) {
    if (m.kind === 'boss' || pillars.some(([x, y]) => x > m.x && x < m.x + m.w && y > m.y && y < m.y + m.h)) continue;
    let n = 0, X = 0, Y = 0;
    for (let j = m.y; j < m.y + m.h; j++) for (let i = m.x; i < m.x + m.w; i++) if (L0.tiles[j * LW + i] === 3) n++, (X += i + 0.5), (Y += j + 0.5);
    if (n >= 30 && L0.tiles[fl(Y / n) * LW + fl(X / n)] === 3) pillar(X / n, Y / n, 0.6, 3.4 + h2(m.x, m.y, 95), 'half', 0.95);
  }
  // (the cistern behind his hall, and the pool in it)
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) pillar(hall.x + 1.6 + i * 4.7, hall.y - 2.6 - j * 1.9 + (i % 2) * 0.2, 0.46, 3.0 + 0.7 * h2(i, j, 94), (i + j) % 2 ? 'full' : 'half', 0.5);
  pillar(hall.x + 16.6, hall.y + 3.5, 0.6, 3.6, 'full', 0.85);
  for (const c of [5.75, 20.25]) mouth('x', hall.x, hall.y + c);
  const movers: Mover[] = [];
  let bell = 0;
  for (const t of things) {
    if (t[0] === 'an alarm bell at a sluice') { const [, x, y] = t; movers.push({ kind: 'bell', i: bell++, x, y, steps: [smallBell(x, y, 0), smallBell(x, y, 0.25), smallBell(x, y, 1), smallBell(x, y, -1)] }); }
    else if (t[0].startsWith("the diver's bell")) { const [, x, y] = t; movers.push({ kind: 'muffled', i: 0, x, y, steps: [muffledBell(x, y, true, 0), muffledBell(x, y, false, 0), muffledBell(x, y, false, 1), muffledBell(x, y, false, -1)] }); }
    else thing(t);
  }
  for (const j of [(L0 as any).jar, (L0 as any).captainJar]) if (j) movers.push({ kind: 'jar', i: j.i, x: j.x, y: j.y, steps: [questJar(j.x, j.y, false), questJar(j.x, j.y, true)] });
  // the waypoint's dais: worn stone, eight-sided; what glows in it is godot's, cyan
  const wp = (L0 as any).waypoint;
  if (wp) A.add({ f: (x, y, z) => { const a = x - wp.x, b = y - wp.y, r = Math.hypot(a, b); return mn(mx(oct(a, b, 1.02), z - 0.1), mx(oct(a, b, 0.88), z - 0.2, -mx(ab(r - 0.62) - 0.05, 0.16 - z))); }, m: PAVE, box: [wp.x - 1.05, wp.y - 1.05, 0, wp.x + 1.05, wp.y + 1.05, 0.21] });
  // the way on, and the one he came by: the river's outflow
  const on = (L0 as any).ways.a1.way.ref;
  outfallWall(on.x + 1, on.y + 0.5);
  movers.push({ kind: 'onward', i: 0, x: on.x + 1, y: on.y + 0.5, steps: [0, 1, 2, 3].map((k) => outfall(on.x + 1, on.y + 0.5, k)) });
  LANES.forEach((c, i) => { const y = hall.y + c; movers.push({ kind: 'sluice', i, x: hall.x, y, steps: [0, 0.25, 0.5, 0.75, 1].map((k) => shutter(y, k)) }); });
  // WHATEVER A TILE IS SHUT FOR IS SEEN THERE
  const named = new Set<number>([...things.filter((t) => t[3]).map((t) => fl(t[2]) * LW + fl(t[1])), ...L0.props.map((p) => p.ty * LW + p.tx), on.y * LW + on.x, (L0 as any).jar.ty * LW + (L0 as any).jar.tx, (L0 as any).captainJar.ty * LW + (L0 as any).captainJar.tx]);
  for (const t of things) if (t[0] === 'a sluice gate') for (const e of [-0.5, 0.5]) named.add(fl(t[2] + (t[4] >= 2 ? e : 0)) * LW + fl(t[1] + (t[4] >= 2 ? 0 : e)));
  const bare: string[] = [];
  for (let i = 0; i < L0.tiles.length; i++) if (L0.tiles[i] === 1 && !L0.walk[i] && !named.has(i)) { bare.push(`${i % LW},${fl(i / LW)}`); if (!(i % LW === on.x && ab(fl(i / LW) - on.y) < 2)) thing(['rubble of the siege', (i % LW) + 0.5, fl(i / LW) + 0.5, 1, 0]); }
  told = ['shut and not named:', bare.join(' '), 'river', JSON.stringify(river), 'veins', A.veinList().length, 'jars', jars.length, 'pillars', JSON.stringify(pillars)];
  for (const p of L0.props) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [chestOf(p.x, p.y, false), chestOf(p.x, p.y, true)] : [vessel(p.x, p.y, false, p.kind === 'barrel'), vessel(p.x, p.y, true, p.kind === 'barrel')] });
  (((L0 as any).hazards ?? []) as Hazard[]).forEach((h, i) => { grid(h); movers.push({ kind: 'trap', i, x: h.x + h.w / 2, y: h.y + h.h / 2, steps: [null, ...[1, 2, 3, 4, 5, 6].map((k) => spikes(h, k))] }); });
  A.seal();
  void taper;
  const rnd = (a: number[][]): number[][] => a.map((v) => v.map((n) => Math.round(n * 100) / 100));
  return { movers, more: { river: river.map((r) => ({ ...r })), falls: rnd(falls), mouths: rnd(mouths), jars: rnd(jars), whisper, sunk: SUNK, rowsOf: rnd(A.veinList().map((v) => [v.ax, v.ay, v.bx, v.by, v.k, v.z]).concat(A.lampList().map((l) => [l.x, l.y, l.x + 0.01, l.y, l.k, l.z]))), rows: { whisper: [A.rowOf(WHISPER), A.rowOf(BRICK, 1), A.rowOf(BRICK, 2), A.rowOf(PAVE, 1), A.rowOf(PAVE, 2)], dark: [A.rowOf(BRICK), A.rowOf(PAVE)], glass: A.rowOf(GLASS) } } };
}
