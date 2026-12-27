// FLOOR 18 ANEW, THE GLASS GALLERY: ITS STUFFS AND ITS PIECES (made solid: solid/world.ts knows how; gallery_anew.ts lays the floor with them).
//   SNOW LIGHT: it snows on the palace. The day comes in from behind, down through tall windows, and falls toward the eye: each window lays its own
//     picture on the marble, long and cut hard by its bars; everything else is deep blue shade. Candles burn in one place only, round the coffin in the chapel.
//   THE MIRRORS hand the white on: before each lies a leaning patch of it (gallery_anew.gd puts it out when the glass cracks).
//   ONE red thing on the whole floor: the apple in the coffin of glass (RED is used nowhere else).
import * as A from './solid/world';
import type { RGB, Skin, Stuff } from './solid/world';
import { box, capsule, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Look } from './high_windows';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;

export const FLOOR = 0, MARBLE = 1, WALL = 2, SILVER = 3, GLASS = 4, SNOW = 5, VIOLET = 6, WOOD = 7, DEAD = 8, RED = 9, PANE = 10, MIST = 11, STONE = 12, BYCANDLE = 13, FLAME = 14, VELVET = 15;
const T = (s: string): RGB[] => s.split(' ').map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB);
export const STUFFS: Stuff[] = [
  /* floor  */ { tones: T('20224a 363a61 4f5379 70759b 9196b4 b1b8ca cfd7e1 e6edf1 f9fcfb') },
  /* marble */ { tones: T('2c2c54 474a78 666b9a 868cb4 a6adc9 c4cbdb dce3ea eef3f4 fdfefc') },
  /* silk   */ { tones: T('1a1b40 252a5a 303870 424c87 57659d 7584b2 9babca c3d0df e6eef2') },
  /* silver */ { tones: T('23254c 3a3f6c 565e8c 7680aa 98a4c4 bac6da d6e0ea ecf3f6 ffffff') },
  /* glass  */ { tones: T('161c44 21305f 30487d 45669a 6188b2 86abc8 b0cedd d7eaf0 fafefe') },
  /* snow   */ { tones: T('3c4a80 5768a0 7488bb 90a4ce adbedd c8d5e8 dfe8f1 f0f5f8 ffffff') },
  /* violet */ { tones: T('1c1238 2a1a4e 3a2466 4c337a 62498e 7a68a6 988fc0 bcbcd9 e0e4f0') },
  /* wood   */ { tones: T('171736 232448 33345c 474a74 5f6489 8086a4 a6abc0 cac3d0 e9e6ec') },
  /* dead   */ { tones: T('241f3a 38314c 4f465c 6a5f6c 877c80 a59b98 c3bab2 ddd7cd f3f0e8') },
  /* red    */ { tones: T('3a0a2c 5c0d32 84112f a8182f cc2430 e6423e f47a62 fbb49c fff0e6') },
  /* pane   */ { tones: T('5b6c9e 7287b4 8ca2c9 a6bad8 c0d0e4 d6e2ee e8f0f5 f5f9fb ffffff') },
  /* mist   */ { tones: T('2e3563 3b4576 4b588a 5f6e9e 7888b4 95a5c9 b3c1da d0dbe9 e8eff5') },
  /* stone  */ { tones: T('20224a 2c305a 3a4069 4f5682 717aa2 9ba4c1 bcc4d6 dae0e8 f3f6f7') },
  /* flags by candlelight (the chapel, nowhere else) */ { tones: T('2a1e40 40304f 5c485c 7c6262 a08064 c49e68 e4c07c f4dca0 fdf2cc') },
  /* flame  */ { tones: T('5a2440 8f3440 c0502f e0772f f29a3c fabd58 ffdc88 fff0bc fffbe8') },
  /* velvet */ { tones: T('140a20 21102f 331840 482450 5e3462 7a4c78 98708f b697ac d8c6d2') },
];

// EVERYTHING BUILT KEEPS TODAY'S SIZE AGAINST THE HERO (docs/audit/2026-12-23/scale/THE_SCALE.md; he is 58 dots, 1.48 high): only the light is large.
// --- the day ---
/** A window's shape: `r` round-headed, `p` pointed (the chapel), `s` square (the glasshouse). Below 0 inside: u across from its middle, b up from its sill. */
export type Head = 'r' | 'p' | 's';
export function within(u: number, b: number, w: number, h: number, head: Head): number {
  const r = w / 2, a = ab(u);
  if (head === 's') return mx(a - r, -b, b - h);
  if (head === 'r') { const up = b - (h - r); return up > 0 ? hy(u, up) - r : mx(a - r, -b); }
  const R = w * 1.05, up = b - (h - Math.sqrt(R * R - (R - r) * (R - r))); // (two bows that meet)
  return up > 0 ? mx(hy(a + R - r, up) - R, a - r) : mx(a - r, -b);
}
/** Where the day comes through a window: not where its bars are, nor where snow lies on its sill and in the corners of its panes. */
export function comes(u: number, b: number, w: number, h: number, head: Head, seed: number, snow = 0.3, pane = 0.29): number {
  if (within(u, b, w, h, head) > -0.01) return 0;
  const cols = mx(2, Math.round(w / pane)), g = w / cols, rows = mx(2, Math.round(h / (pane * 1.35))), q = h / rows, th = mx(0.02, pane * 0.08);
  const du = ab(u / g - Math.round(u / g + (cols & 1 ? 0.5 : 0)) + (cols & 1 ? 0.5 : 0)) * g, db = ab(b / q - Math.round(b / q)) * q;
  if (du < (cols > 2 && ab(u) > g * 1.2 ? th * 0.8 : th) || db < th * 0.9) return 0;
  // (snow: heaped on the sill, higher to one side; a wedge of it in the foot of some panes)
  const side = h2(seed, 1) < 0.5 ? 1 : -1, heap = snow * (0.55 + 0.75 * (0.5 + (u * side) / w)) + (noise(u * 2.4, seed, 3) - 0.5) * 0.3;
  if (b < heap) return 2;
  const i = Math.floor(u / g + 20), j = Math.floor(b / q), k = h2(i, j, seed + 9), fb = b - j * q, fu = (u / g + 20 - i) * g;
  if (k < 0.45 && fb < q * (0.06 + 0.2 * k + 0.24 * mx(0, 1 - ((k < 0.22 ? fu : g - fu) / g) * 1.8))) return 2;
  return 1;
}
/** The light's way from a window on a wall (`face`, its line p, its middle c, its sill z) down to the floor: it falls there in its own picture. */
export function dayFrom(face: 'x' | 'y', p: number, c: number, z: number, w: number, h: number, f: (u: number, b: number) => boolean, head: Head = 's'): void {
  const at = (X: number, Y: number): [number, number] => { const k = face === 'y' ? (Y - p) / A.AY : (X - p) / A.AX; return [face === 'y' ? X - A.AX * k - c : Y - A.AY * k - c, k - z]; };
  const e = (k: number): [number, number] => (face === 'y' ? [c + A.AX * k, p + A.AY * k] : [p + A.AX * k, c + A.AY * k]), a = e(z), b = e(z + h), r = w / 2;
  const b4 = face === 'y' ? { x0: mn(a[0], b[0]) - r, x1: mx(a[0], b[0]) + r, y0: a[1], y1: b[1] } : { x0: a[0], x1: b[0], y0: mn(a[1], b[1]) - r, y1: mx(a[1], b[1]) + r };
  // (it begins at its own window or glass, and the air is lit from there down to its patch: nothing behind that wall is asked of)
  const one = hy(A.AX, A.AY, 1);
  A.open({ ...b4, whole: true, own: true, f: (X, Y) => { const [u, q] = at(X, Y); return ab(u) < r && q > 0 && q < h && f(u, q); }, hull: (X, Y) => { const [u, q] = at(X, Y); return q > 0 && within(u, q, w, h, head) < 0; },
    to: (x, y) => { const k = face === 'y' ? (y - p) / A.AY : (x - p) / A.AX; return k < -0.02 ? -1 : mx(0.02, k * one - 0.12); },
    air: (x, y, _z, px, py) => (face === 'y' ? py > p - 0.02 && y > p + 0.05 : px > p - 0.02 && x > p + 0.05) });
}
/** The light's own way through whatever wall is behind such a window. */
function through(face: 'x' | 'y', p: number, c: number, z: number, w: number, h: number): void {
  const far = 7, d = (a: number): number => a * far;
  A.carve((x, y, zz) => {
    const o = face === 'y' ? y : x, k = (p - o) / (face === 'y' ? A.AY : A.AX);
    if (k < -0.35) return 9;
    const u = (face === 'y' ? x + A.AX * k : y + A.AY * k) - c, b = zz - k - z;
    return mx(ab(u) - w / 2 - 0.03, -b - 0.03, b - h - 0.03, o - p - 0.35) * 0.5;
  }, face === 'y' ? [c - w / 2 - d(A.AX), p - d(A.AY), 0, c + w / 2 + 0.6, p + 0.35, 12] : [p - d(A.AX), c - w / 2 - d(A.AY), 0, p + 0.35, c + w / 2 + 0.6, 12], true);
}
/** A TALL WINDOW and the day through it: marble round it, silver bars, white day behind, snow on its sill; the shade round it a little lighter. */
export function window(face: 'x' | 'y', p: number, c: number, z: number, w: number, h: number, head: Head, seed: number, light = true): void {
  const W = A.onFace(face, p), B = (g: number, w0: number, w1: number, k = 0): number[] => A.faceBox(face, p, c - w / 2 - g, w0, z - g - k, c + w / 2 + g, w1, z + h + g);
  const inn = (u: number, zz: number): number => within(u - c, zz - z, w, h, head);
  A.carve(W((u, o, zz) => mx(inn(u, zz), -o - 0.3)), B(0, -0.34, 0.2));
  A.add({ f: W((u, o, zz) => mx(inn(u, zz) - 0.085, -inn(u, zz), o - 0.06, -o - 0.1)), m: MARBLE, box: B(0.18, -0.1, 0.12) });
  A.add({ f: W((u, o, zz) => mn(mx(ab(u - c) - w / 2 - 0.13, ab(zz - z + 0.045) - 0.045, o - 0.14, -o - 0.3), mx(ab(u - c) - 0.055, ab(zz - z - h - 0.05) - 0.09, o - 0.1, -o - 0.1))), m: MARBLE, box: A.faceBox(face, p, c - w / 2 - 0.27, -0.3, z - 0.17, c + w / 2 + 0.27, 0.25, z + h + 0.32) });
  A.add({ clear: true, f: W((u, o, zz) => mx(inn(u, zz), ab(o + 0.24) - 0.03)), m: (x, y, zz) => {
    const u = (face === 'y' ? x : y) - c, k = comes(u, zz - z, w, h, head, seed);
    if (!k) { S.glow = comes(u - 0.025, zz - z - 0.025, w, h, head, seed) ? 4.6 : 2.6; return SILVER; }
    // (the day itself: white, softer to its edges; the snow against the glass is in its own shade)
    if (k > 1) { S.glow = comes(u, zz - z + 0.06, w, h, head, seed) === 1 ? 5.4 : 3.6 + noise(u * 3, zz * 4, seed); return SNOW; }
    S.glow = inn((face === 'y' ? x : y), zz) > -0.12 ? 6 : 7; return PANE;
  }, box: B(0, -0.28, -0.2) });
  if (light) { through(face, p, c, z, w, h); dayFrom(face, p, c, z, w, h, (u, b) => comes(u, b, w, h, head, seed, 0.3, 0.42) === 1, head); }
  // (a little of it stays in the air round the window)
  const g = face === 'y' ? [c, p + 1.1] : [p + 1.1, c];
  A.lamp(g[0], g[1], z + h * 0.45, 3.1, 0.3, { dark: true, cold: true, fall: 5 });
}

// --- the mirrors ---
export type Mirror = { face: 'x' | 'y'; p: number; c: number; z: number; w: number; h: number; head: Head; seed: number; frost: boolean };
/** Rime on glass: crystals that lie across each other, flat, an edge of light between them. */
function rime(u: number, b: number, s: number): number {
  let d0 = 9, d1 = 9, k = 0;
  const U = u * 2.6, V = b * 1.7, i0 = Math.floor(U), j0 = Math.floor(V);
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const a = U - i - 0.1 - 0.8 * h2(i, j, s), c = V - j - 0.1 - 0.8 * h2(i, j, s + 1), t = h2(i, j, s + 2) * 3.1, d = ab(a * Math.cos(t) + c * Math.sin(t)) + 0.45 * ab(c * Math.cos(t) - a * Math.sin(t)); if (d < d0) { d1 = d0; d0 = d; k = h2(i, j, s + 4); } else if (d < d1) d1 = d; }
  return d1 - d0 < 0.05 ? 6 : 3 + Math.floor(k * 3) * 0.8;
}
/** What is seen in the silver when nobody is there: the room's own shade, broad gleams aslant, a bevel; frost out of its corners. */
function silvered(M: Mirror, u: number, b: number): number {
  const e = -within(u, b, M.w, M.h, M.head), s = M.seed;
  const fr = M.frost ? 0.2 : 1, q = mn(hy(ab(u) - M.w / 2, b) / 0.62, hy(ab(u) - M.w / 2, M.h - 0.4 - b) / 0.42) + (noise(u * 7, b * 7, s) - 0.5) * 0.8 + ab(noise(u * 3 + b * 9, b * 3 - u * 9, s + 1) - 0.5) * 0.9;
  if (q < fr * 0.62 || (M.frost && noise(u * 2.2, b * 1.4, s) + e * 0.7 < 1.05)) {
    // (ferns of it: spines that fork, paler along them)
    S.glow = rime(u, b, s); return SNOW;
  }
  if (e < 0.05) { S.glow = (u < 0) === (b < M.h * 0.6) ? 5.6 : 4; return GLASS; }
  const g = (((u * 0.9 + b * 0.62 + h2(s, 2) * 3 + 20) % 2.3) + 2.3) % 2.3;
  S.glow = 1.7 + 1.1 * mn(1, b / M.h) + (g < 0.42 ? 1.7 : g > 0.56 && g < 0.68 ? 1.2 : 0);
  return GLASS;
}
/** A TALL MIRROR, whole: a frame of silver, and over it a crown of splinters: hers. */
export function mirror(M: Mirror, light: boolean): void {
  const { face, p, c, z, w, h, head } = M, W = A.onFace(face, p), inn = (u: number, zz: number): number => within(u - c, zz - z, w, h, head);
  A.carve(W((u, o, zz) => mx(inn(u, zz), -o - 0.1)), A.faceBox(face, p, c - w / 2, -0.14, z, c + w / 2, 0.2, z + h));
  A.add({ clear: true, f: W((u, o, zz) => mx(inn(u, zz) - 0.01, ab(o + 0.08) - 0.03)), m: (x, y, zz) => silvered(M, (face === 'y' ? x : y) - c, zz - z), box: A.faceBox(face, p, c - w / 2, -0.11, z, c + w / 2, -0.05, z + h) });
  A.add({ f: W((u, o, zz) => { const e = inn(u, zz); return mx(e - 0.09, -e, o - 0.1 + ab(e - 0.04) * 0.9, -o - 0.1) * 0.9; }), m: SILVER, box: A.faceBox(face, p, c - w / 2 - 0.17, -0.1, z - 0.17, c + w / 2 + 0.17, 0.17, z + h + 0.17) });
  A.add({ f: W((u, o, zz) => {
    const top = z + h + 0.1;
    let d = mx(ab(u - c) - 0.17 + mx(0, zz - top) * 0.6, ab(zz - top) - 0.055, o - 0.17, -o - 0.1);
    for (const [a, l] of [[-0.62, 0.24], [-0.24, 0.38], [0.12, 0.3], [0.46, 0.35], [0.8, 0.2]]) { const cs = Math.cos(a), sn = Math.sin(a), q = (u - c) * cs - (zz - top) * sn, r = (u - c) * sn + (zz - top) * cs; d = mn(d, mx(ab(q) - 0.045 * (1 - r / l), -r, r - l, o - 0.1, -o - 0.1)); }
    return d * 0.8;
  }), m: SILVER, box: A.faceBox(face, p, c - 0.62, -0.1, z + h - 0.02, c + 0.62, 0.18, mn(4.3, z + h + 0.8)) });
  A.add({ f: W((u, o, zz) => mx(ab(u - c) - w / 2 - 0.13, ab(zz - z + 0.12) - 0.05, o - 0.15, -o - 0.1)), m: MARBLE, box: A.faceBox(face, p, c - w / 2 - 0.25, -0.1, z - 0.31, c + w / 2 + 0.25, 0.25, z - 0.09) });
  if (light) { through(face, p, c, z, w, h); dayFrom(face, p, c, z, w, h, (u, b) => within(u, b, w, h, head) < -0.07, head); }
}
type Add = Parameters<typeof A.add>[0];
/** The same glass cracked (1), its light gone; burst (2): a bare board, a few teeth of glass in the frame, the rest on the floor. */
export function broken(M: Mirror, how: 1 | 2): Add[] {
  const { face, p, c, z, w, h, head, seed } = M, W = A.onFace(face, p), hu = (h2(seed, 5) - 0.5) * w * 0.4, hb = h * (0.4 + 0.25 * h2(seed, 6));
  const cell = (u: number, b: number): [number, number] => {
    const r = hy(u - hu, b - hb), a = Math.atan2(b - hb, u - hu) + 0.16 * Math.sin(r * 5 + seed), n = 11, k = (a / 6.2832) * n + 40, i = Math.floor(k), f = ab(k - Math.round(k)) * ((r * 6.2832) / n);
    const rr = r / (0.42 + 0.2 * h2(i, seed)), j = Math.floor(rr), g = ab(rr - Math.round(rr)) * 0.45;
    return [mn(f, j < 5 && h2(i, j, seed) < 0.75 ? g : 9), h2(i, j, seed + 3)];
  };
  const plate = A.faceBox(face, p, c - w / 2, -0.06, z, c + w / 2, -0.02, z + h);
  if (how === 1) return [{ stand: false, d: 0, box: plate, f: W((u, o, zz) => mx(within(u - c, zz - z, w, h, head) - 0.005, ab(o + 0.04) - 0.015)), m: (x, y, zz) => {
    const u = (face === 'y' ? x : y) - c, [e, k] = cell(u, zz - z);
    if (e < 0.022) { S.glow = 7.6; return GLASS; }
    if (e < 0.05) { S.glow = 0.3; return GLASS; }
    S.glow = 0.7 + k * 1.9; return GLASS;
  } }];
  const out: Add[] = [{ stand: false, d: 0, box: plate, f: W((u, o, zz) => mx(within(u - c, zz - z, w, h, head) - 0.005, ab(o + 0.04) - 0.015)), m: (x, y, zz) => {
    const u = (face === 'y' ? x : y) - c, b = zz - z, [e, k] = cell(u, b), rim = -within(u, b, w, h, head);
    if (rim < 0.12 + 0.34 * k * k && k > 0.3) { S.glow = e < 0.025 ? 7.5 : 2.4 + k * 2; return GLASS; }
    S.glow = ab(((u * 3.2 + 20) % 1) - 0.5) < 0.045 ? 0.3 : 1.2 + (noise(u * 3, b * 0.8, seed) - 0.5); return WOOD;
  } }];
  const cx = face === 'y' ? c : p + 0.9, cy = face === 'y' ? p + 0.9 : c, R = 1.25;
  out.push(shards(cx, cy, R, seed, 15));
  return out;
}
/** Splinters of glass lying about a place. */
export function shards(cx: number, cy: number, R: number, seed: number, n: number): Add {
  const P = Array.from({ length: n }, (_, i) => { const a = h2(i, seed, 11) * 6.28, r = R * Math.sqrt(h2(i, seed, 12)) * 0.9; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, h2(i, seed, 13) * 3.1, 0.07 + 0.15 * h2(i, seed, 14) ** 2]; });
  return { stand: false, d: 0, box: [cx - R, cy - R, 0, cx + R, cy + R, 0.06], m: (x, y) => { S.glow = 4 + 4 * h2(Math.floor(x * 4), Math.floor(y * 4), seed); return GLASS; }, f: (x, y, z) => {
    let d = 9;
    for (const [a, b, t, l] of P) { const u = (x - a) * Math.cos(t) + (y - b) * Math.sin(t), v = (y - b) * Math.cos(t) - (x - a) * Math.sin(t); d = mn(d, mx(ab(v) - l * 0.42 * (1 - (u + l) / (2.3 * l)), ab(u) - l, z - 0.03 - u * 0.1)); }
    return d * 0.8;
  } };
}

// --- floor and walls ---
export type Rug = { x: number; y: number; w: number; h: number };
let rugs: Rug[] = [], drifts: { x: number; y: number; r: number; k: number }[] = [], hall = { x: 0, y: 0, a: 0, b: 0 }, near = new Uint8Array(0), panels = new Set<string>();
/** The candles on the floor round the coffin: where, how high. */
let candles: { x: number; y: number; h: number }[] = [];
export const fresh = (h: typeof hall): void => { rugs = []; drifts = []; candles = []; hall = h; panels = new Set(); };
export const rug = (r: Rug): void => { rugs.push(r); };
/** Snow that has blown in: `k` stretches it along x. */
export const drift = (x: number, y: number, r: number, k = 1): void => { drifts.push({ x, y, r, k }); };
export const told = (): void => { near = new Uint8Array(A.W * A.H); for (const d of drifts) for (let j = Math.floor(d.y - d.r * 1.8); j <= d.y + d.r * 1.8; j++) for (let i = Math.floor(d.x - d.r * 1.8 * d.k); i <= d.x + d.r * 1.8 * d.k; i++) if (i >= 0 && j >= 0) near[j * A.W + i] = 1; };
export const inHall = (x: number, y: number): boolean => ab(x - hall.x) <= hall.a && ab(y - hall.y) <= hall.b;
/** How the floor of each room is laid (gallery_anew.ts says which): 0 the galleries' marble, slabs of half a tile and at every tile's corner a small dark square; 1 the chapel's
 *  grey flags, a tile by a half; 2 the glasshouse's tiles, half a tile, worn joints; 3 the dressing rooms' violet, a small figure in it; 4 her hall's chequer. */
export let laidAt: (x: number, y: number) => number = () => 0;
export const setLaid = (f: typeof laidAt): void => { laidAt = f; };
function floorSkin(px: number, py: number, i: number, j: number): void {
  const how = laidAt(px, py);
  S.m = FLOOR; S.gloss = 0.25; S.mirror = 0.42;
  let v = 0;
  const cut = (nx: number, ny: number, off: number, deep: number): number => {
    const b = Math.floor(py / ny), o = (b & 1) * off, a = Math.floor((px + o) / nx), fx = px + o - a * nx, fy = py - b * ny, s = h2(a, b, 3);
    v = 0.1 + (s < 0.1 ? -0.7 : s > 0.88 ? 0.6 : (s - 0.5) * 0.24);
    // (one joint in five is lost in the shade; a lit edge, a dark one)
    if (mn(fx, fy) < 0.024) { if (h2(a, b, fx < fy ? 5 : 6) > 0.2) v -= deep; } else if (mn(fx, fy) < 0.055) v += 0.3; else if (mn(nx - fx, ny - fy) < 0.03) v -= 0.2;
    return s;
  };
  if (how === 3) {
    S.m = VIOLET; S.gloss = 0; S.mirror = 0;
    const b = Math.floor(py * 2), a = Math.floor(px * 2 + (b & 1) * 0.5), fx = ab(px * 2 + (b & 1) * 0.5 - a - 0.5), fy = ab(py * 2 - b - 0.5);
    v = 0.1 + (mx(fx, fy) < 0.09 ? 1 : ab(mx(fx, fy) - 0.32) < 0.045 ? -0.55 : 0);
  } else if (how === 4) {
    // (today's chequer, a tile to a square, its two marbles near each other so that no warning is lost on it)
    const k = (i + j) & 1, fx = px - i, fy = py - j, e = mn(fx, fy, 1 - fx, 1 - fy);
    S.mirror = 0.34; v = (k ? 0.42 : -0.62) + (h2(i, j, 3) - 0.5) * 0.25;
    if (e < 0.022) v -= 0.5; else if (k && ab(noise(px * 1.3 + py * 0.8, py * 1.5 - px * 0.5, 6) - 0.5) < 0.012) v -= 0.45;
  } else if (how === 1) cut(1, 0.5, 0.5, 1);
  else if (how === 2) { cut(0.5, 0.5, 0, 0.9); S.mirror = 0.3; }
  else {
    cut(0.5, 0.5, 0, 0.75);
    const qx = ab(px - Math.round(px)), qy = ab(py - Math.round(py)), q = mx(qx, qy);
    if (q < 0.145) v = q > 0.12 ? -1.8 : -1.5 - 0.2 * h2(Math.round(px), Math.round(py), 8);
    else if (ab(noise(px * 1.1 + py * 0.7, py * 1.4 - px * 0.4, 6) - 0.5) < 0.012) v += 0.45;
  }
  for (const r of rugs) {
    const a = mn(px - r.x, r.x + r.w - px), b = mn(py - r.y, r.y + r.h - py), d = mn(a, b);
    if (d < 0) { if (d > -0.03) v -= 0.7; continue; }
    // (a runner of violet: a silver line along its edge, a dark one within, worn along its middle)
    S.m = VIOLET; S.gloss = 0; S.mirror = 0;
    const along = r.w > r.h ? px : py, o = (r.w > r.h ? py - r.y - r.h / 2 : px - r.x - r.w / 2) / mn(r.w, r.h);
    v = 0.3 + (noise(along * 0.35, o * 2, 21) - 0.5) * 0.7;
    if (d < 0.04) v -= 0.5; else if (d < 0.075) { S.m = SILVER; v = -0.5; } else if (d < 0.2) { v -= 0.6; if (ab(d - 0.135) < 0.025 && ab(((along * 3 + 30) % 1) - 0.5) < 0.2) { S.m = SILVER; v = -0.4; } }
    else { const A = along * 2, C = (r.w > r.h ? py : px) * 2, k = Math.floor(C), g = ab(A + (k & 1) * 0.5 - Math.floor(A + (k & 1) * 0.5) - 0.5) + ab(C - k - 0.5); if (g < 0.16) v += 0.6; else if (g < 0.24) v -= 0.4; }
  }
  if (near[j * A.W + i]) for (const d of drifts) {
    const q = hy((px - d.x) / d.k, py - d.y) / d.r + (noise(px * 2.1, py * 2.1, 61) - 0.5) * 0.7 + (noise(px * 7, py * 7, 62) - 0.5) * 0.22;
    if (q < 1) { S.m = SNOW; S.v = 0.25 - q * 0.35 + (q > 0.86 ? 0.4 : 0); S.mirror = 0; S.gloss = 0; return; }
    if (q < 1.05) v -= 0.5;
  }
  // (candlelight on the flags: three steps, each stone still its own, its rim a little uneven)
  if (candles.length && ab(px - candles[0].x) < 5 && ab(py - candles[0].y) < 5) {
    let near_ = 9; for (const c of candles) near_ = mn(near_, hy(px - c.x, py - c.y));
    near_ += (noise(px * 1.7, py * 1.7, 81) - 0.5) * 0.35;
    if (near_ < 1.75) { S.m = BYCANDLE; S.mirror = 0; v += near_ < 0.5 ? 3.6 : near_ < 1.05 ? 2.4 : 1.1; }
  }
  S.v = v;
}
/** Where a wall's bay is taken by a window or a mirror no panel is drawn. */
export const bay = (face: 'x' | 'y', p: number, a: number, b: number): void => { for (let q = Math.floor(a * 4); q <= b * 4; q++) panels.add(`${face}${Math.round(p)},${q}`); };
function stoneSkin(px: number, py: number, pz: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what === 2 && ab(nz) < 0.5 && pz > 0) {
    const uu = Number.isNaN(u) ? px + py : u, inside = A.isTall(Math.floor(px - nx * 0.2), Math.floor(py - ny * 0.2));
    if (!inside) {
      // the palace's own outside: pale stone in big courses, blue in the shade
      const r = Math.floor(pz / 0.26), f = pz - r * 0.26, a = (uu + (r & 1) * 0.4 + 0.12 * h2(r, 5)) / 0.8, bl = h2(Math.floor(a), r, 7);
      S.m = STONE; S.v = (f < 0.028 ? -0.95 : f > 0.23 ? 0.45 : a - Math.floor(a) < 0.036 ? -0.95 : 0) + (bl < 0.09 ? -0.6 : bl > 0.93 ? 0.5 : 0);
      return;
    }
    if (pz < 0.42) { S.m = MARBLE; S.v = pz > 0.37 ? 0.8 : pz > 0.34 ? -0.7 : pz < 0.06 ? -0.4 : (ab(uu - Math.round(uu)) < 0.014 ? -0.9 : -0.1); return; }
    if (pz > 4.02) { S.m = MARBLE; S.v = pz > 4.12 ? 0.7 : pz < 4.05 ? -0.9 : 0; return; }
    // blue silk in tall panels, a thin silver line round each
    S.m = WALL;
    const n = Math.floor(uu / 0.95), f = uu - n * 0.95, e = mn(f, 0.95 - f, pz - 0.42, 4.02 - pz);
    S.v = 0.15 + (pz - 2) * 0.12;
    if (panels.has(`${ab(ny) > 0.5 ? 'y' : 'x'}${Math.round(ab(ny) > 0.5 ? py : px)},${Math.floor(uu * 4)}`)) return;
    if (ab(e - 0.09) < 0.014) { S.m = SILVER; S.v = -0.9; return; }
    if (e > 0.11) { const k = Math.floor((f - 0.11) / 0.243), a = ab((f - 0.11) / 0.243 - k - 0.5), b = ab((((pz + (k & 1) * 0.21) / 0.42) % 1) - 0.5), g = hy(a * 1.25, b); S.v += g < 0.12 ? 0.5 : ab(g - 0.36) < 0.05 ? 0.42 : 0; } else S.v -= 0.25;
    return;
  }
  if (what === 2 && pz < 1) { S.m = MARBLE; S.v = nz > 0.5 ? (mn(ab(px / 0.6 - Math.round(px / 0.6)), ab(py / 0.5 - Math.round(py / 0.5))) < 0.03 ? -1.2 : -0.6) : -0.3; return; }
  if (what === 2) { S.m = WALL; S.v = -0.9 + (mn(ab(px / 0.8 - Math.round(px / 0.8)), ab(py / 0.8 - Math.round(py / 0.8))) < 0.016 ? -0.5 : 0); return; }
  if (what === 1) { S.m = STONE; { const c = Math.floor(pz / 0.33), uu = Number.isNaN(u) ? px + py : u, a = (uu + (c & 1) * 0.5) / 1.0; S.v = pz - c * 0.33 < 0.028 || a - Math.floor(a) < 0.028 ? -0.9 : h2(Math.floor(a), c, 9) < 0.125 ? -0.5 : 0; } return; }
  S.v += nz > 0.75 ? 0.05 : 0;
}
export const SKIN: Skin = {
  airStep: 0.03, airTop: 8.6, airSteps: [[0.8, 1.7], [0.3, 0.95]],
  // (the air is lit within the rooms only; no light on the heads of the walls)
  air: (x, y) => A.isFloor(Math.floor(x), Math.floor(y)), within: (x, y) => A.isFloor(Math.floor(x + 0.07), Math.floor(y + 0.07)),
  water: GLASS, mist: MIST, worked: [WALL, STONE], floor: floorSkin, stone: stoneSkin, crisp: true, kerb: true,
  other: (m, x, y, z, nz) => {
    if (m === SILVER) { S.gloss = 1.1; S.v += 0.5 + 0.6 * (nz > 0.3 ? 1 : 0); }
    else if (m === MARBLE) { S.gloss = 0.4; S.v += 0.55 - mx(0, nz - 0.4) * 0.5; }
    else if (m === SNOW) S.v += 0.5;
    else if (m === GLASS) S.gloss = 1.2;
    else if (m === VIOLET) S.v += 0.35;
  },
  ripple: () => 0, mirrors: inHall, mirrorFrom: 8.6,
  // (the walls' foot goes down into the falling snow, darker first, then lost)
  foot: (k, _x, _y, _z, nx) => (k < 0.36 ? 9 : k < 0.62 ? (nx > 0.5 ? 1 : 2) : k < 0.86 ? (nx > 0.5 ? 2 : 3) : -1),
};

// --- what hangs and stands ---
export type Things = Add[];
const put = (o: Add): void => { A.add(o); };
const B = (x: number, y: number, r: number, h: number): number[] => [x - r, y - r, 0, x + r, y + r, h];
/** A flat pillar of marble on the wall. */
export function pilaster(face: 'x' | 'y', p: number, c: number, top = 4.02): void {
  put({ f: A.onFace(face, p)((u, w, z) => { const g = ab(u - c), k = mx(0, z - top + 0.2) * 0.25; return mn(mx(g - 0.08, w - 0.06, -w - 0.1, z - top), mx(g - 0.115, w - 0.1, -w - 0.1, z - 0.42), mx(g - 0.09 - k, w - 0.07 - k, -w - 0.1, ab(z - top + 0.1) - 0.1)); }), m: MARBLE, box: A.faceBox(face, p, c - 0.34, -0.1, 0, c + 0.34, 0.28, top + 0.02) });
}
/** A CANDELABRUM NOBODY HAS LIT: five arms of silver, stumps of wax, icicles under them. */
export function candelabrum(x: number, y: number, s: number): void {
  const H = 1.55 + 0.12 * h2(s, 1);
  put({ stand: true, d: x + y, box: B(x, y, 0.58, H + 0.4), m: (a, b, z) => { const r = hy(a - x, b - y); return z > H - 0.02 + 0.06 && r > 0.02 ? SNOW : z < H - 0.2 && r > 0.38 && z > 1 ? SNOW : SILVER; }, f: (a, b, z) => {
    const X = a - x, Y = b - y, r = hy(X, Y);
    let d = mn(mx(oct(X, Y, 0.3 - z * 0.9), z - 0.22), mx(oct(X, Y, 0.045 + 0.03 * (ab(((z * 1.6) % 1) - 0.5) < 0.12 ? 1 : 0)), z - H));
    for (let i = 0; i < 5; i++) {
      const t = (i / 5) * 6.2832 + 0.5, px = i === 4 ? 0 : Math.cos((i / 4) * 6.2832 + 0.4) * 0.42, py = i === 4 ? 0 : Math.sin((i / 4) * 6.2832 + 0.4) * 0.42, top = H + (i === 4 ? 0.16 : 0);
      if (i < 4) d = mn(d, capsule(X, Y, z, [0, 0, H - 0.42], [px * 0.8, py * 0.8, H - 0.36], 0.03, 0.03), capsule(X, Y, z, [px * 0.8, py * 0.8, H - 0.36], [px, py, H - 0.05], 0.03, 0.03));
      const q = hy(X - px, Y - py);
      d = mn(d, mx(q - 0.085, ab(z - top) - 0.028), mx(q - 0.04, z - top - 0.08 - 0.16 * h2(i, s, 4), top - z));
      if (i < 4) d = mn(d, mx(q - 0.028 * (1 - (H - 0.06 - z) / (0.16 + 0.2 * h2(i, s, 5))), z - H + 0.02, H - 0.24 - 0.2 * h2(i, s, 5) - z));
      void t;
    }
    void r;
    return d * 0.8;
  } });
}
/** A long low seat of violet velvet, buttoned, on six silver legs. */
export function banquette(x: number, y: number, alongX: boolean): void {
  put({ stand: true, d: x + y, box: alongX ? [x - 0.72, y - 0.27, 0, x + 0.72, y + 0.27, 0.5] : [x - 0.27, y - 0.72, 0, x + 0.27, y + 0.72, 0.5], m: (a, b, z) => { const w = alongX ? b - y : a - x, u = alongX ? a - x : b - y; if (z < 0.29) return SILVER; S.v = z > 0.42 && hy(ab(((u * 5 + 20) % 1) - 0.5), (w * 5 + 0.5 + 20) % 1 - 0.5) < 0.16 ? -0.9 : 0.25; return VIOLET; }, f: (a, b, z) => {
    const u = ab(alongX ? a - x : b - y), w = ab(alongX ? b - y : a - x);
    return mn(mx(u - 0.7, w - 0.24, ab(z - 0.37) - 0.09 + mx(0, w - 0.16) * 0.5), mx(u - 0.7, w - 0.25, ab(z - 0.27) - 0.02), mx(mn(ab(u - 0.64), u) - 0.03, ab(w - 0.2) - 0.03, z - 0.28));
  } });
}
/** A vase on its plinth, together as high as he is; a few twigs in it with ice on them. */
export function vase(x: number, y: number, s: number): void {
  const P = 0.62, tw = Array.from({ length: 5 }, (_, i) => { const a = h2(i, s, 1) * 6.28; return [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 1.42 + 0.3 * h2(i, s, 2)]; });
  put({ stand: true, d: x + y, box: B(x, y, 0.28, 1.75), m: (a, b, z) => (z < P ? STONE : z > 1.24 ? (h2(Math.floor(a * 18), Math.floor(z * 12), s) < 0.35 ? SNOW : DEAD) : z > 1.2 || ab(z - 0.8) < 0.02 ? SILVER : MARBLE), f: (a, b, z) => {
    const X = a - x, Y = b - y, q = z - P, r = q < 0.18 ? 0.07 + ab(q - 0.07) * 0.5 : q < 0.44 ? 0.11 + 0.1 * Math.sin(((q - 0.18) / 0.26) * 1.9) : 0.2 - (q - 0.44) * 0.8 + mx(0, q - 0.55) * 1.7;
    let d = mn(mx(ab(X) - 0.155, ab(Y) - 0.155, z - P), mx(ab(X) - 0.19, ab(Y) - 0.19, mn(z - 0.08, ab(z - P + 0.04) - 0.04)), mx(oct(X, Y, mx(0.03, r)), q - 0.6, -q) * 0.8);
    for (const t of tw) d = mn(d, capsule(X, Y, z, [t[0] * 0.15, t[1] * 0.15, 1.18], [t[0], t[1], t[2]], 0.018, 0.01));
    return d;
  } });
}
/** ONE OF THE COURT IN MARBLE, taller than a man, on her block: a long robe in few great folds, her hands before her; `bust`: only head and shoulders on a pillar.
 *  Frost has come down over her. */
export function statue(x: number, y: number, s: number, bust = false): void {
  const z0 = bust ? 0.92 : 0.55, K0 = 0.76, up = bust ? -1.12 : 0, side = h2(s, 1) < 0.5 ? 1 : -1;
  put({ stand: true, d: x + y, box: B(x, y, 0.42, bust ? 1.6 : 2.1), m: (a, b, z) => { S.v = 0.2; return z < z0 ? STONE : noise(a * 5, b * 5 + z * 3, s) + (z - z0) * 0.25 > 0.98 ? SNOW : MARBLE; }, f: (a, b, z) => {
    const u = (((a - x) - (b - y)) * 0.7071) / K0, w = (((a - x) + (b - y)) * 0.7071) / K0, q = (z - z0) / K0 - up;
    let d = (bust ? mn(mx(oct(a - x, b - y, 0.16), z - z0), mx(oct(a - x, b - y, 0.21), mn(ab(z - z0 + 0.04) - 0.04, z - 0.09))) : mx(ab(a - x) - 0.3, ab(b - y) - 0.3, z - z0)) / K0;
    const fold = 0.028 * Math.sin(Math.atan2(w, u) * 9 + q * 1.2);
    if (!bust) d = mn(d, mx(hy(u / 1.1, w) - (0.31 - q * 0.13 + mx(0, 0.25 - q) * 0.18) - fold, q - 1.15, -q) * 0.8);
    d = mn(d, mx(hy(u / 1.5, w * 1.15) - 0.17 - mx(0, q - 1.1) * 0.12, q - 1.5 + ab(u) * 0.35, 1.05 - q) * 0.8);
    d = mn(d, capsule(ab(u), w, q, [0.24, 0, 1.36], [0.27, 0.12, 1.02], 0.075, 0.06), bust ? 9 : capsule(ab(u), w, q, [0.27, 0.12, 1.02], [0.03, 0.27, 1.06], 0.06, 0.045));
    d = mn(d, mx(hy(u, w) - 0.065, ab(q - 1.52) - 0.12), (hy((u - side * 0.02) / 0.105, (w - 0.02) / 0.125, (q - 1.75) / 0.155) - 1) * 0.1, (hy(u / 0.1, (w + 0.1) / 0.08, (q - 1.82) / 0.09) - 1) * 0.08);
    return d * K0;
  } });
}
/** A dressing table: marble top, a glass in three leaves, little flasks. */
export function dressingTable(x: number, y: number, alongX: boolean, s: number): void {
  put({ stand: true, d: x + y, box: B(x, y, 0.56, 1.95), m: (a, b, z) => { const u = alongX ? a - x : b - y, w = alongX ? b - y : a - x; if (z > 0.92 && w > -0.3 && z < 1.12) return h2(Math.round(u * 6), s) < 0.5 ? GLASS : SILVER; if (z > 0.95) { const e = mn(ab(ab(u) - 0.2), 0.52 - ab(u), 1.88 - ab(u) * 0.4 - z, z - 0.97); if (e < 0.035) return SILVER; S.glow = 2 + (((u * 1.2 + z + 9) % 0.8) < 0.22 ? 2.6 : 0); return GLASS; } S.v = 0.1; return z > 0.82 ? MARBLE : ab(ab(u) - 0.3) < 0.18 && z > 0.3 && ab(((z * 3.8) % 1) - 0.5) < 0.42 ? VIOLET : WOOD; }, f: (a, b, z) => {
    const u = alongX ? a - x : b - y, w = alongX ? b - y : a - x;
    let d = mn(mx(ab(u) - 0.52, ab(w) - 0.32, ab(z - 0.87) - 0.04), mx(ab(ab(u) - 0.33) - 0.16, ab(w) - 0.27, z - 0.85), mx(ab(u) - 0.5 + 0, ab(w + 0.27 - mx(0, ab(u) - 0.2) * 0.45) - 0.03, z - 1.88 + ab(u) * 0.4, 0.86 - z));
    for (let i = 0; i < 4; i++) d = mn(d, mx(hy(u + 0.34 - i * 0.21, w - 0.08 + 0.1 * (i & 1)) - 0.045 + mx(0, z - 1.0) * 0.3, z - 1.02 - 0.08 * h2(i, s)));
    return d;
  } });
}
/** A wardrobe, its doors ajar, gowns hanging out of the dark. */
export function wardrobe(x: number, y: number, alongX: boolean): void {
  put({ stand: true, d: x + y, box: B(x, y, 0.56, 2.45), m: (a, b, z) => { const u = alongX ? a - x : b - y, w = alongX ? b - y : a - x; if (z > 2.2) return SILVER; if (w > 0.24 && ab(u) < 0.2 && z > 0.2 && z < 2) { S.v = 0.5 + 0.5 * Math.sin(u * 40); return u < 0 ? VIOLET : SNOW; } const e = mn(ab(ab(u) - 0.24), 9); S.v = e > 0.17 || ab(z - 1.2) < 0.03 ? 0.7 : 0; return WOOD; }, f: (a, b, z) => {
    const u = alongX ? a - x : b - y, w = alongX ? b - y : a - x;
    return mn(mx(ab(u) - 0.48, ab(w) - 0.3, z - 2.2, -mx(ab(u) - 0.17, 0.2 - w, 0.18 - z, z - 2.02)), mx(ab(u) - 0.54, ab(w) - 0.36, ab(z - 2.24) - 0.06), mx(ab(u) - 0.3 + mx(0, z - 2.26), ab(w - 0.2) - 0.06, z - 2.44, 2.2 - z), mx(ab(u) - 0.15, w - 0.36 + 0.03 * Math.sin(u * 40), 0.12 - w, z - 1.9, 0.12 - z) * 0.7);
  } });
}
/** A folding screen: three leaves of violet silk, a branch of silver over them. */
export function screen(x: number, y: number): void {
  put({ stand: true, d: x + y, box: B(x, y, 0.75, 1.95), m: (a, b, z) => { const u = ((a - x) - (b - y)) * 0.7071, f = (((u + 0.9) % 0.6) + 0.6) % 0.6; if (mn(f, 0.6 - f) < 0.04 || z > 1.82 || z < 0.18) return SILVER; const br = ab(z - 0.7 - u * 0.55 - 0.1 * Math.sin(u * 7)); S.v = 0.3; if (br < 0.025 || (br < 0.13 && h2(Math.floor(u * 12), Math.floor(z * 12), 5) < 0.3)) { S.v = 0; return SILVER; } return VIOLET; }, f: (a, b, z) => {
    const u = ((a - x) - (b - y)) * 0.7071, w = ((a - x) + (b - y)) * 0.7071, f = ab((((u + 0.9) / 0.6 + 20) % 2) - 1);
    return mx(ab(u) - 0.9, ab(w - (f - 0.5) * 0.36) - 0.035, z - 1.88, 0.05 - z) * 0.7;
  } });
}
/** A cheval glass: an oval that tilts in its stand. */
export function cheval(x: number, y: number, s: number): void {
  put({ stand: true, d: x + y, box: B(x, y, 0.55, 1.95), m: (a, b, z) => { const u = ((a - x) - (b - y)) * 0.7071, w = ((a - x) + (b - y)) * 0.7071 - (z - 1.08) * -0.18, q = hy(u / 0.36, (z - 1.08) / 0.72); if (q < 0.9 && w > 0) { S.glow = 1.9 + (z - 0.4) * 0.6 + ((((u + z * 0.7 + 9) % 0.9) < 0.2) ? 2.4 : 0) + h2(s, 1) * 0.3; return GLASS; } return SILVER; }, f: (a, b, z) => {
    const u = ((a - x) - (b - y)) * 0.7071, w = ((a - x) + (b - y)) * 0.7071, t = w + (z - 1.08) * 0.18, q = (hy(u / 0.36, (z - 1.08) / 0.72) - 1) * 0.36;
    return mn(mx(q, ab(t) - 0.035), mx(ab(ab(u) - 0.42) - 0.03, ab(w) - 0.03, z - 1.3), mx(ab(ab(u) - 0.42) - 0.035, ab(w) - 0.24, z - 0.09), mx(ab(u) - 0.42, ab(w) - 0.03, ab(z - 0.24) - 0.03)) * 0.85;
  } });
}
/** A pew of dark wood across the chapel (its people would look along +x), snow blown on some. */
export function pew(x: number, y: number, s: number): void {
  put({ stand: true, d: x + y, box: B(x, y, 0.51, 1.15), m: (a, b, z) => { S.v = 0.3; return h2(s, 3) < 0.5 && z > 0.47 && a - x > -0.16 && noise(b * 3, a * 3, s) > 0.42 && z < 0.6 ? SNOW : WOOD; }, f: (a, b, z) => mn(mx(ab(a - x - 0.06) - 0.26, ab(b - y) - 0.5, ab(z - 0.44) - 0.05), mx(ab(a - x + 0.26 + (z - 0.5) * 0.12) - 0.045, ab(b - y) - 0.5, z - 1.04), mx(ab(a - x + 0.3 + (z - 0.5) * 0.1) - 0.08, ab(b - y) - 0.5, ab(z - 1.04) - 0.045), mx(ab(a - x) - 0.3, ab(ab(b - y) - 0.46) - 0.04, z - 0.72 + mx(0, a - x) * 0.6)) });
}
/** THE COFFIN OF GLASS on its bier, two tiles long: nobody in it; on the pillow the apple. */
export function coffin(x: number, y: number): void {
  const z0 = 0.58, h = 0.52, L = 0.84, R = 0.33;
  // (a bier of stone under violet that hangs to the floor in folds; pale cushions)
  put({ stand: true, d: x + y - 0.02, box: [x - 0.6, y - 1.1, 0, x + 0.6, y + 1.1, z0 + 0.02], m: (a, b, z) => { S.v = 0.35; if (z > z0 - 0.1 && z < z0 - 0.04) return SILVER; if (z < 0.1) return MARBLE; return VIOLET; }, f: (a, b, z) => { const u = ab(a - x), w = ab(b - y), f = 0.022 * Math.sin((a + b) * 17); return mn(mx(u - 0.36 - f - (z0 - z) * 0.06, w - 0.88 - f - (z0 - z) * 0.06, z - z0, 0.05 - z) * 0.85, mx(u - 0.44, w - 0.96, z - 0.07)); } });
  put({ stand: true, d: x + y, box: [x - R, y - L, z0, x + R, y + L, z0 + 0.3], m: SNOW, f: (a, b, z) => { const u = ab(a - x), w = b - y; return mn(mx(u - R + 0.07, ab(w) - L + 0.07, z - z0 - 0.09 - 0.015 * Math.sin(w * 9 + u * 6)), taper(a - x, w + 0.5, z, z0, z0 + 0.18, 0.22, 0.17, 0.8)) * 0.8; } });
  put({ stand: true, d: x + y + 0.01, box: [x - 0.26, y - 0.78, z0 + 0.15, x + 0.26, y - 0.22, z0 + 0.7], m: (a, b, z) => { S.gloss = 0.8; S.v = 1.7 + (z > z0 + 0.27 ? 0.6 : 0); return hy(a - x, b - y + 0.5) < 0.025 && z > z0 + 0.36 ? WOOD : RED; }, f: (a, b, z) => { const r = hy(a - x, b - y + 0.5), q = z - z0 - 0.26; return mn((hy(r / 0.125, q / 0.11) - 1) * 0.1 + mx(0, 0.04 - r) * (q > 0 ? 0.9 : 0), mx(r - 0.012, q - 0.15, 0.06 - q)); } });
  // (its glass: only the silver that holds the panes, a lid like a low roof, and a gleam on two of them)
  const lid = (u: number): number => z0 + h - mx(0, u - 0.12) * 0.85;
  put({ stand: true, clear: true, d: x + y + 0.02, box: [x - R - 0.03, y - L - 0.03, z0, x + R + 0.03, y + L + 0.03, z0 + h + 0.05], m: (a, b, z) => { const u = ab(a - x), w = ab(b - y); if (mx(u - R + 0.04, w - L + 0.04) < 0 && z < lid(u) - 0.03) return SILVER; return (((b - y) * 1.0 + z + 9) % 0.7) < 0.09 && mn(L - w, 9) > 0.06 && z < lid(u) - 0.05 ? (S.glow = 7, GLASS) : SILVER; }, f: (a, b, z) => {
    const u = ab(a - x), w = ab(b - y), g = 0.018, top = lid(u);
    const e1 = mx(ab(u - R) - g, ab(w - L) - g, z - lid(R)), rail = mx(u - R - g, w - L - g, ab(z - z0 - 0.03) - 0.03, -mx(u - R + g, w - L + g)), eave = mx(u - R - g, w - L - g, ab(z - lid(R)) - g, -mx(u - R + g, w - L + g));
    const rib = mx(ab(z - top) - g, u - R, mn(ab(w - L) - g, ab(w - 0.28) - g * 0.8)), ridge = mx(ab(u - 0.12) - g, w - L, ab(z - z0 - h) - g);
    const streak = mx(ab(a - x - R) - 0.006, w - L + 0.05, ab(z - z0 - 0.12) - 0.09, ab((((b - y) + (z - z0) * 0.9 + 9.3) % 0.8) - 0.1) - 0.05), st2 = mx(ab(b - y - L) - 0.006, u - R + 0.05, ab(z - z0 - 0.12) - 0.09, ab((((a - x) + (z - z0) * 0.9 + 9.1) % 0.8) - 0.1) - 0.05);
    return mn(e1, rail, eave, rib, ridge, streak, st2);
  } });
}
/** A bench of the glasshouse: orchids in rows in their pots, every one dead, bowed, frost on them. */
export function orchids(x: number, y: number, s: number): void {
  const N = Array.from({ length: 6 }, (_, i) => { const a = h2(i, s, 2) * 6.28, r = 0.14 + 0.2 * h2(i, s, 3); return { x: -0.34 + 0.34 * (i % 3), y: -0.17 + 0.34 * Math.floor(i / 3), h: 0.42 + 0.5 * h2(i, s, 1), a: Math.cos(a) * r, b: Math.sin(a) * r }; });
  put({ stand: true, d: x + y, box: B(x, y, 0.72, 1.8), m: (a, b, z) => { if (z < 0.58) return ab(z - 0.52) < 0.05 ? MARBLE : STONE; if (z < 0.79) { S.v = 0.2; return WOOD; } const k = h2(Math.floor((a + b) * 9), Math.floor(z * 9), s); S.v = 0.5; return k < 0.24 ? SNOW : k < 0.5 ? VIOLET : DEAD; }, f: (a, b, z) => {
    const X = a - x, Y = b - y;
    let d = mn(mx(ab(X) - 0.52, ab(Y) - 0.38, ab(z - 0.52) - 0.05), mx(ab(ab(X) - 0.36) - 0.08, ab(Y) - 0.3, z - 0.5));
    for (const o of N) {
      const q = hy(X - o.x, Y - o.y);
      d = mn(d, mx(q - 0.075 - (z - 0.57) * 0.18, z - 0.78, 0.56 - z), capsule(X, Y, z, [o.x, o.y, 0.76], [o.x + o.a * 0.35, o.y + o.b * 0.35, 0.8 + o.h], 0.02, 0.015), capsule(X, Y, z, [o.x + o.a * 0.35, o.y + o.b * 0.35, 0.8 + o.h], [o.x + o.a * 1.5, o.y + o.b * 1.5, 0.74 + o.h * 0.75], 0.015, 0.013));
      // (what hangs from it: three shrivelled flowers; two leaves that lie over the pot)
      for (let i = 1; i < 4; i++) { const t = i / 3, px = o.x + o.a * (0.35 + 1.15 * t), py = o.y + o.b * (0.35 + 1.15 * t), pz = 0.8 + o.h - t * (0.06 + o.h * 0.25); d = mn(d, mx(ab(X - px) * 0.8 + ab(Y - py) * 0.8 + ab(z - pz + 0.05) * 0.7 - 0.066)); }
      d = mn(d, mx(ab((X - o.x) * o.b - (Y - o.y) * o.a) / 0.3 - 0.03, q - 0.21, ab(z - 0.82 + q * q * 2.4) - 0.018));
    }
    return d * 0.75;
  } });
}
/** THE CONE OF SNOW under the pane that is gone. */
export function heap(x: number, y: number, r: number, h: number): void {
  put({ stand: false, d: 0, m: SNOW, box: [x - r, y - r, 0, x + r, y + r, h], f: (a, b, z) => { const q = hy(a - x, b - y) / r + (noise(a * 2.2, b * 2.2, 71) - 0.5) * 0.28; return (z - h * mx(0, 1 - q) ** 1.35) * 0.55; } });
}
/** A pane that fell out of the roof: its bars, a sheet of glass in them, cracked. */
export function fallenPane(x: number, y: number, s: number): void {
  const t = h2(s, 1) * 1.4 + 0.2, cs = Math.cos(t), sn = Math.sin(t);
  put({ stand: false, d: 0, box: [x - 0.9, y - 0.9, 0, x + 0.9, y + 0.9, 0.2], m: (a, b) => { const u = (a - x) * cs + (b - y) * sn, v = (b - y) * cs - (a - x) * sn; if (mn(ab(ab(u) - 0.62), ab(ab(v) - 0.4), ab(u)) < 0.04) return SILVER; S.glow = ab(noise(u * 3, v * 3, s) - 0.5) < 0.03 ? 7.5 : (((u + v * 0.6 + 9) % 0.7) < 0.18 ? 5 : 3); return GLASS; }, f: (a, b, z) => { const u = (a - x) * cs + (b - y) * sn, v = (b - y) * cs - (a - x) * sn; return mx(ab(u) - 0.65, ab(v) - 0.43, z - 0.05, -mx(noise(u * 3, v * 3, s + 1) - 0.0, 9) ); } });
}

// --- the glasshouse ---
/** ITS WALL: thin silver ribs from a low kerb to the roof, great panes between them; the day white behind, snow leaning on it from without, frost. */
export function glassWall(face: 'x' | 'y', p: number, a: number, b: number, light: boolean): void {
  const W = A.onFace(face, p), z0 = 0.5, z1 = 3.82, n = mx(1, Math.round((b - a) / 0.52)), g = (b - a) / n, s = Math.round(a * 3 + p);
  const bar = (u: number, z: number): number => { const q = (u - a) / g, e = ab(q - Math.round(q)) * g, k = ab(ab(((q % 1) + 1) % 1 - 0.5)) * g; void k; const main = Math.round(q) % 4 === 0; return mn(e - (main ? 0.045 : 0.018), ab((z - z0) / 0.83 - Math.round((z - z0) / 0.83)) * 0.83 - 0.018, ab(z - 2.99) - 0.04); };
  const snow = (u: number): number => z0 + 0.3 + 0.75 * noise(u * 0.42, s, 3) + 0.2 * noise(u * 1.9, s, 4), gone = (u: number): boolean => h2(Math.floor((u - a) / g), s, 8) < 0.16;
  const clean = (u: number, z: number): boolean => u > a + 0.06 && u < b - 0.06 && z > snow(u) && z < z1 && bar(u, z) > 0;
  A.carve(W((u, o, z) => mx(a + 0.04 - u, u - b + 0.04, z0 - z, z - z1, -o - 0.24)), A.faceBox(face, p, a, -0.3, z0, b, 0.2, z1));
  put({ clear: true, stand: false, box: A.faceBox(face, p, a, -0.22, z0, b, -0.14, z1), f: W((u, o, z) => mx(a - u, u - b, z0 - z, z - z1, ab(o + 0.18) - 0.03)), m: (x, y, z) => {
    const u = face === 'y' ? x : y, t = snow(u);
    if (z < t) { S.glow = z > t - 0.07 ? 5.8 : 3.4 + noise(u * 2, z * 3, s); return SNOW; }
    if (noise(u * 1.3, z * 1.6, s + 5) > 0.7 && !gone(u)) { S.glow = 5 + noise(u * 6, z * 6, s); return SNOW; }
    S.glow = gone(u) ? 8 : z > 2.99 ? 5.6 : 6.6; return PANE;
  } });
  put({ clear: true, stand: false, m: SILVER, box: A.faceBox(face, p, a, -0.16, z0, b, 0.09, z1), f: W((u, o, z) => { const q = (u - a) / g, e = ab(q - Math.round(q)) * g; return mx(bar(u, z), a - u, u - b, z0 - z, z - z1, o - (e < 0.05 && Math.round(q) % 4 === 0 ? 0.05 : -0.08), -o - 0.16) * 0.8; }) });
  put({ stand: false, m: MARBLE, box: A.faceBox(face, p, a, -0.1, z0 - 0.1, b, 0.16, z0 + 0.02), f: W((u, o, z) => mx(a - u, u - b, ab(z - z0 + 0.02) - 0.035, o - 0.1, -o - 0.1)) });
  if (!light) return;
  // (two stretches in three let the day in on the floor; before the rest the snow lies too high without)
  const N = mx(1, Math.round((b - a) / 1.85)), G = (b - a) / N;
  for (let i = 0; i < N; i++) if (h2(i, s, 5) < 0.66) { const c = a + G * (i + 0.5); through(face, p, c, z0, G, z1 - z0); dayFrom(face, p, c, z0, G, z1 - z0, (u, q) => clean(c + u, z0 + q)); }
}

// --- the mirror hall ---
/** A GREAT GLASS LET INTO THE WALL, floor to cornice: it looks at the glass across from it, and that at this one: arch in arch, each a little
 *  smaller, dimmer and greener, down a hall that has no end. */
export function endless(face: 'x' | 'y', p: number, c: number, w: number, seed: number): void {
  const W = A.onFace(face, p), z = 0.46, h = 2.7, lean = face === 'y' ? 0.16 : -0.16;
  A.carve(W((u, o, zz) => mx(within(u - c, zz - z, w, h, 'r'), -o - 0.12)), A.faceBox(face, p, c - w / 2, -0.16, z, c + w / 2, 0.2, z + h));
  put({ clear: true, stand: false, box: A.faceBox(face, p, c - w / 2, -0.14, z, c + w / 2, -0.06, z + h), f: W((u, o, zz) => mx(within(u - c, zz - z, w, h, 'r') - 0.01, ab(o + 0.1) - 0.03)), m: (x, y, zz) => {
    const u = (face === 'y' ? x : y) - c, b = zz - z;
    if (-within(u, b, w, h, 'r') < 0.045) { S.glow = 6; return GLASS; }
    const kind = seed % 3; // (0 the halls, 1 the shade, 2 half blind)
    if (kind) {
      // (one looks only into the shade: broad gleams aslant; one is half blind with frost)
      const q = mn(b / 1.5, 9) + (noise(u * 3, b * 3, seed) - 0.5) * 0.7 + (kind === 2 ? -0.75 : 0.5) + ab(u) / w * -0.5;
      if (q < 0.42) { S.glow = rime(u, b, seed); return SNOW; }
      const t = (((u * 0.8 + b * 0.55 + h2(seed, 2) * 3 + 20) % 3.1) + 3.1) % 3.1;
      S.glow = 1.2 + b * 0.35 + (t < 0.62 ? 1.6 : t > 0.8 && t < 0.95 ? 1.1 : 0); return GLASS;
    }
    let k = 1;
    for (let n = 0; n < 4; n++, k *= 0.62) {
      // (the n-th hall: its floor, its arch; past the arch's edge its wall, a slab of day on its floor)
      const q = k * 0.68, cu = lean * (1 - k) * 4.4, zf = (1 - k) * 0.75, e = within((u - cu - lean * 0.6 * k) / q, (b - zf - 0.2 * k) / q, w, h, 'r') * q;
      if (e < -0.004) continue;
      if (e < 0.085 * k + 0.012) { S.glow = 4.4 - n * 0.5; return SILVER; }
      if (b - zf < 0.24 * k + ab(u - cu) * 0.2) { S.glow = 2.6 + ((((u - cu) / k + 0.9 * n + 9) % 1.3) < 0.42 ? 2.6 : 0); return FLOOR; }
      S.glow = 1.3 + n * 0.5; return WALL;
    }
    S.glow = 5.5; return GLASS;
  } });
  put({ stand: false, box: A.faceBox(face, p, c - w / 2 - 0.12, -0.1, z - 0.12, c + w / 2 + 0.12, 0.12, z + h + 0.12), f: W((u, o, zz) => { const e = within(u - c, zz - z, w, h, 'r'); return mx(e - 0.06, -e, o - 0.07, -o - 0.1); }), m: SILVER });
  void seed;
}

// --- the skylights ---
/** WHAT IS SEEN DOWN THERE through a skylight, from the place (x, y) of its glass: the Masque's floor, and on it people who stand still. */
function ball(x: number, y: number, cx: number, cy: number): number {
  const D = 3.5, F: number[][] = [[0.2, -0.1, 0], [0.62, 0.35, 1], [-0.7, 0.75, 0], [-0.45, 1.25, 1], [1.5, -0.7, 1], [1.2, 1.3, 0], [-1.5, -0.4, 1], [2.1, 0.5, 0], [0.3, -1.3, 1], [-1.2, 1.9, 0]];
  const mx0 = cx - A.K * D, my0 = cy - A.K * D;
  for (let d = D - 1.8; d < D; d += 0.045) {
    const px = x - A.K * d - mx0, py = y - A.K * d - my0, z = D - d;
    for (const [a, b, w] of F) {
      const u = px - a, v = py - b, r = z > 1.45 ? 0.12 - ab(z - 1.6) * 0.3 : z > 0.85 ? 0.17 + (z > 1.2 ? 0.03 : 0) : w ? 0.2 + (0.85 - z) * 0.42 : 0.16;
      if (hy(u, v) < r) { S.glow = (z > 1.45 ? 6 : w ? 5.2 : 1.4) - (u - v > 0 ? 0 : 1.4) - (w && z < 0.85 && ab(((Math.atan2(v, u) * 2.2 + 9) % 1) - 0.5) < 0.12 ? 0.8 : 0); return z > 1.45 ? MARBLE : w ? VIOLET : WOOD; }
    }
  }
  const px = x - A.K * D - mx0, py = y - A.K * D - my0, c = (Math.floor(px * 1.1 + 20) + Math.floor(py * 1.1 + 20)) & 1;
  for (const [a, b, w] of F) if (hy(px - a - 0.25, py - b - 0.12) < (w ? 0.5 : 0.26)) { S.glow = c ? 1.2 : 0.6; return VIOLET; }
  S.glow = c ? 3.6 : 2.3; return VIOLET;
}
/** A SKYLIGHT BROKEN THROUGH: silver round a hole, teeth of glass in it, and far below the ball. */
export function skylight(x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2, cy = y + h / 2;
  put({ stand: false, d: 0, box: [x - 0.02, y - 0.02, -0.16, x + w + 0.02, y + h + 0.02, -0.08], f: (a, b, z) => mx(ab(a - cx) - w / 2, ab(b - cy) - h / 2, ab(z + 0.12) - 0.03), m: (a, b) => {
    const e = mn(w / 2 - ab(a - cx), h / 2 - ab(b - cy)), k = h2(Math.floor((a + b) * 3.1), Math.floor((a - b) * 3.1), 5);
    if (e < 0.1 + 0.36 * k * noise(a * 4, b * 4, 9)) { S.glow = 4.6 + 2.4 * k; return GLASS; }
    return ball(a, b, cx, cy);
  } });
  rim(x, y, w, h);
}
function rim(x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2, cy = y + h / 2;
  put({ stand: false, d: 0, m: SILVER, box: [x - 0.12, y - 0.12, -0.1, x + w + 0.12, y + h + 0.12, 0.06], f: (a, b, z) => { const e = mx(ab(a - cx) - w / 2, ab(b - cy) - h / 2); return mx(e - 0.1, -e - 0.04, z - 0.05); } });
}
/** ONE STILL WHOLE (the floor's trap): a pane in the floor over a deep blue; `k` 0 whole, 1 and 2 cracking; then splinters stand up out of it. */
export function paneInFloor(x: number, y: number): void {
  rim(x + 0.06, y + 0.06, 0.88, 0.88);
  put({ stand: false, d: 0, box: [x, y, -0.05, x + 1, y + 1, 0.022], f: (a, b, z) => mx(ab(a - x - 0.5) - 0.46, ab(b - y - 0.5) - 0.46, z - 0.02), m: (a, b) => { const u = a - x, v = b - y; if (mn(ab(u - 0.5), ab(v - 0.5)) < 0.03) return SILVER; S.glow = ((u + v * 0.6 + 9) % 0.8) < 0.16 ? 5 : 1.8 + (u - v) * 0.4; return GLASS; } });
}
export function paneBreaks(x: number, y: number, k: number): Things {
  const flat: Add = { stand: false, d: 0, box: [x, y, 0, x + 1, y + 1, 0.05], f: (a, b, z) => mx(ab(a - x - 0.5) - 0.46, ab(b - y - 0.5) - 0.46, z - 0.04), m: (a, b) => {
    const u = a - x - 0.45, v = b - y - 0.55, r = hy(u, v), an = (Math.atan2(v, u) / 6.2832) * 9 + 20 + 0.3 * Math.sin(r * 9), e = mn(ab(an - Math.round(an)) * r * 0.7, k > 1 ? ab(r - 0.24) : 9, k > 1 ? ab(r - 0.44) : 9);
    S.glow = e < (k > 1 ? 0.035 : 0.022) ? 8 : k > 2 ? 0.5 : k > 1 ? 3.4 : 2.4; return GLASS;
  } };
  if (k < 3) return [flat];
  const up = [0.45, 0.85, 1.1, 1.2][k - 3], P = Array.from({ length: 9 }, (_, i) => [0.2 + 0.3 * (i % 3), 0.2 + 0.3 * Math.floor(i / 3), (h2(i, 3) - 0.5) * 0.5, (h2(i, 4) - 0.5) * 0.5, 0.65 + 0.35 * h2(i, 5)]);
  return [flat, { stand: true, d: x + y + 1, box: [x - 0.3, y - 0.3, 0, x + 1.3, y + 1.3, up + 0.02], m: (a, b) => { S.gloss = 1.4; S.v = 2 + (a - b - x + y > 0 ? 1.4 : 0); return GLASS; }, f: (a, b, z) => { let d = 9; for (const [p, q, l, m, h] of P) { const H = up * h, r = 0.1 * (1 - z / H); d = mn(d, mx(ab(a - x - p - l * z) * 0.9 + ab(b - y - q - m * z) * 0.7 - r, z - H, -z)); } return d * 0.7; } }];
}

// --- the rest ---
export function chest(X: number, Y: number, open: boolean): Things {
  return [{ stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.45, 1.0], m: (x, y, z) => { const a = x - X, b = y - Y; return open && ab(a) < 0.36 && ab(b) < 0.22 && z < 0.4 ? WOOD : ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? SILVER : VIOLET; }, f: (x, y, z) => {
    const a = x - X, b = y - Y, body = mx(ab(a) - 0.42, ab(b) - 0.28, z - 0.48, -z, open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
    return mn(body, open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.7 + ab(b) * 0.5));
  } }];
}
/** What he may break: a small console with a bell of glass on it (`table`), or an orchid in its pot, dead. */
export function breakable(X: number, Y: number, table: boolean, gone: boolean): Things {
  const s = Math.round(X * 31 + Y * 17);
  if (gone) return [{ ...shards(X, Y, 0.55, s, 9), m: (x, y) => { const k = h2(Math.floor(x * 4), Math.floor(y * 4), s); S.v = 1; return table ? (k < 0.5 ? WOOD : GLASS) : k < 0.6 ? MARBLE : DEAD; } }];
  if (table) return [{ stand: true, d: X + Y, box: B(X, Y, 0.45, 1.5), m: (a, b, z) => { if (z < 0.72) return z > 0.66 ? MARBLE : WOOD; const r = hy(a - X, b - Y); if (z > 1.38 || z < 0.78) return SILVER; S.glow = a - X < b - Y - 0.12 ? 6.4 : 2.6 + (r > 0.2 ? 1 : 0); return GLASS; }, f: (a, b, z) => { const u = ab(a - X), w = ab(b - Y), r = hy(u, w); return mn(mx(u - 0.4, w - 0.4, ab(z - 0.68) - 0.04), mx(ab(u - 0.31) - 0.045, ab(w - 0.31) - 0.045, z - 0.68), z < 1.1 ? mx(r - 0.24, 0.7 - z) : (hy(r / 0.24, (z - 1.1) / 0.3) - 1) * 0.22, hy(u, w, z - 1.43) - 0.045) * 0.9; } }];
  return [{ stand: true, d: X + Y, box: B(X, Y, 0.5, 1.5), m: (a, b, z) => (z < 0.5 ? (ab(z - 0.44) < 0.04 ? SILVER : MARBLE) : h2(Math.floor((a - b) * 9), Math.floor(z * 8), s) < 0.3 ? SNOW : DEAD), f: (a, b, z) => {
    const u = a - X, w = b - Y, q = hy(u, w);
    let d = mx(oct(u, w, 0.16 + z * 0.24), z - 0.5, -z) * 0.9;
    for (let i = 0; i < 4; i++) { const t = i * 1.6 + s, p = Math.cos(t), r = Math.sin(t), h = 1 + 0.3 * h2(i, s); d = mn(d, capsule(u, w, z, [p * 0.05, r * 0.05, 0.45], [p * 0.15, r * 0.15, h], 0.028, 0.02), capsule(u, w, z, [p * 0.15, r * 0.15, h], [p * 0.4, r * 0.4, h - 0.18], 0.02, 0.018), mx(ab(u - p * 0.4) + ab(w - r * 0.4) + ab(z - h + 0.24) * 0.6 - 0.09)); }
    void q;
    return d * 0.8;
  } }];
}
/** The empty dish on its pillar, by the hall's doorway (the apple is not here: she has laid it elsewhere). */
export function dish(x: number, y: number): void {
  put({ stand: true, d: x + y, box: B(x, y, 0.42, 1.35), m: (_a, _b, z) => (z > 1.0 ? SILVER : MARBLE), f: (a, b, z) => { const r = hy(a - x, b - y); return mn(mx(oct(a - x, b - y, 0.2), z - 1.0), mx(oct(a - x, b - y, 0.28), mn(z - 0.14, ab(z - 0.98) - 0.05)), mx(r - 0.09, z - 1.14, 1 - z), mx(ab(r - (z - 1.1) * 1.9 - 0.06) - 0.04, z - 1.26, 1.1 - z, r - 0.4)) * 0.8; } });
}
void box;

/** A window that rises over the wall's own head (high_windows.ts): the same marble, silver and day as every other of the floor. */
/** (`pane`: how broad a pane is) */
export const TALL = (head: Head, seed: number, pane = 0.42): Look => ({
  wall: WALL, frame: MARBLE, broad: 0.12,
  inn: (u, b, q) => within(u, b, q.w, q.h, head),
  comes: (u, b, q) => comes(u, b, q.w, q.h, head, seed + Math.round(q.c), 0.3, pane + 0.08) === 1,
  glass: (u, b, q) => {
    const s = seed + Math.round(q.c), k = comes(u, b, q.w, q.h, head, s, 0.3, pane);
    if (!k) { S.glow = comes(u - 0.03, b - 0.03, q.w, q.h, head, s, 0.3, pane) ? 4.6 : 2.6; return SILVER; }
    if (k > 1) { S.glow = comes(u, b + 0.07, q.w, q.h, head, s, 0.3, pane) === 1 ? 5.4 : 3.6 + noise(u * 3, b * 4, s); return SNOW; }
    S.glow = within(u, b, q.w, q.h, head) > -0.14 ? 6 : 7; return PANE;
  },
});

/** A CANDLE set down on the flags in its own wax, `h` high, burnt down on one side; godot draws its flame. */
export function candle(x: number, y: number, h: number): void {
  candles.push({ x, y, h });
  put({ stand: true, d: x + y, lampSafe: true, box: B(x, y, 0.2, h + 0.1), m: (_a, _b, z) => { if (z > h * 0.55) { S.glow = z > h - 0.05 ? 7 : 6; return FLAME; } S.v = 1.2; return SNOW; },
    f: (a, b, z) => { const u = a - x, w = b - y, r = hy(u, w); return mn(mx(r - 0.075 - 0.02 * noise(Math.atan2(w, u) * 2, z * 9, 82), z - h + (u - w) * 0.25), mx(hy(u * 0.9, w * 1.1) - 0.17 - 0.03 * Math.sin(Math.atan2(w, u) * 3), z - 0.035)) * 0.8; } });
  A.lamp(x, y, h + 0.02, 2.0, 0.0, { dark: false, cold: true });
}

// --- SHE HAS HAD EVERY WINDOW SHUT: what hangs before them ---
/** A CURTAIN DRAWN SHUT, from the cornice to the floor: two halves of heavy plum velvet that meet in the middle, in a few broad folds, a scalloped fall of the same over their
 *  rail, and a cord tied round both with its tassel hanging. Dust lies on its folds where they turn up and along its hem. */
export function curtain(face: 'x' | 'y', p: number, c: number, w: number, seed: number, top = 4.02): void {
  const W = A.onFace(face, p), n = mx(1, Math.round(w / 2 / 0.62)), g = w / 2 / n, zc = 1.72;
  // (a fold's own line leans a little as it falls, and the folds draw together where the cord holds them)
  const at = (u: number, z: number): [number, number] => {
    const a = ab(u - c), pull = 1 + 0.12 * mx(0, 1 - ab(z - zc) / 0.8), q = (a * pull) / g + 0.13 * Math.sin(z * 1.1 + seed + (u < c ? 2 : 0)) * mn(1, a / g), i = Math.floor(q);
    return [ab(q - i - 0.5) * 2, i];
  };
  const cord = (u: number): number => zc - 0.09 * (1 - ((u - c) / (w / 2)) ** 2) + 0.03;
  const fall = (u: number): number => { const k = (((u - c) / (w / 2)) * mx(1, Math.round(w / 1.3)) + 20.5) % 1; return top - 0.36 - 0.2 * Math.sin(k * Math.PI); };
  put({ stand: false, box: A.faceBox(face, p, c - w / 2 - 0.04, -0.1, 0, c + w / 2 + 0.04, 0.34, top + 0.08),
    m: (x, y, z) => {
      const u = face === 'y' ? x : y, o = (face === 'y' ? y : x) - p;
      if (z > top - 0.02) return SILVER;
      if (ab(z - cord(u)) < 0.045 && o > 0.14 && z < fall(u)) { S.v = ab(((u * 9 + z * 5 + 40) % 1) - 0.5) < 0.2 ? -0.6 : 0.5; return SILVER; }
      if (ab(u - c) < 0.07 && z < cord(u) && z > cord(u) - 0.52 && o > 0.2) { S.v = z > cord(u) - 0.24 ? 0.6 : ab(((u * 26 + 20) % 1) - 0.5) < 0.25 ? -0.8 : 0.1; return SILVER; }
      const over = z > fall(u), [f, i] = at(u, z);
      // (a crease is dark, a fold's back lit; over it dust, thicker toward the hem)
      const dust = noise(u * 3.1, z * 0.8, seed + 4) * 0.7 + mx(0, 0.5 - z) * 0.9;
      S.v = over ? 0.35 + (z - fall(u) < 0.05 ? 0.7 : 0) - (z - fall(u) > 0.05 && z - fall(u) < 0.09 ? 0.5 : 0) : (f > 0.82 ? -1.3 : f > 0.6 ? -0.5 : f < 0.25 ? 0.55 : 0.1) + (h2(i, seed, u < c ? 1 : 2) - 0.5) * 0.3 + (dust > 0.62 ? 0.45 : 0) - (ab(u - c) < 0.03 ? 1.2 : 0) - (z < fall(u) && z > fall(u) - 0.16 ? 0.8 : 0);
      return VELVET;
    },
    f: W((u, o, z) => {
      const [f] = at(u, z), deep = 0.1 + 0.15 * Math.sqrt(mx(0, 1 - f * f)) + mx(0, 0.18 - z) * 0.35, side = ab(u - c) - w / 2;
      let d = mx(side, o - deep, -o - 0.1, z - top, 0.015 - z) * 0.6;
      d = mn(d, mx(side - 0.02, o - 0.27 + 0.05 * f, -o - 0.1, z - top, fall(u) - z) * 0.7);
      d = mn(d, mx(side - 0.03, hy(o - 0.24, z - top - 0.02) - 0.045));
      d = mn(d, mx(side, hy(o - deep - 0.02, z - cord(u)) - 0.035) * 0.7);
      return mn(d, mx(hy(u - c, o - 0.26) - 0.055 - mx(0, cord(u) - 0.24 - z) * 0.12, z - cord(u), cord(u) - 0.5 - z) * 0.8);
    }) });
}
/** HER PLACE by the great glass: a low table skirted in velvet to the floor, its top of marble; on it her combs, a powder box, two flasks, a hand glass laid down; a stool drawn up. Its back to
 *  the wall that looks along x. */
export function herTable(x: number, y: number): void {
  const T0 = 0.8;
  put({ stand: true, d: x + y, box: [x - 0.3, y - 0.86, 0, x + 0.32, y + 0.86, 1.25], m: (a, b, z) => {
    const u = b - y, w = a - x;
    if (z > T0 + 0.045) return hy(u + 0.42, w) < 0.17 ? (z > T0 + 0.17 ? SILVER : VIOLET) : u > 0.4 ? SILVER : ab(u - 0.12) < 0.24 ? GLASS : SNOW;
    if (z > T0 - 0.03) { S.v = 0.3; return MARBLE; }
    const f = ab((((w > 0.22 ? u : w) * 4.2 + 20) % 1) - 0.5) * 2; S.v = z > T0 - 0.12 ? (z < T0 - 0.09 ? -0.8 : 0.7) : f > 0.8 ? -1.1 : f < 0.3 ? 0.6 : 0; return VELVET;
  }, f: (a, b, z) => {
    const u = b - y, w = a - x, f = 0.018 * Math.cos((w > 0.2 ? u : w) * 26.4);
    let d = mn(mx(ab(u) - 0.76 - f, ab(w) - 0.24 - f, z - T0) * 0.8, mx(ab(u) - 0.82, ab(w) - 0.29, ab(z - T0 - 0.01) - 0.035));
    d = mn(d, mx(hy(u + 0.42, w) - 0.13, z - T0 - 0.17, T0 - z), (hy(u + 0.42, w, (z - T0 - 0.22) * 1.3) - 0.06)); // (the powder box, its puff)
    for (const [q, r, h] of [[0.02, 0.05, 0.3], [0.2, 0.065, 0.2]]) d = mn(d, mx(hy(u - q, w + 0.08) - r + mx(0, z - T0 - h * 0.55) * 0.35, z - T0 - h, T0 - z)); // (flasks)
    d = mn(d, mx(hy((u - 0.56) / 0.13, (w - 0.02) / 0.1) * 0.1 - 0.1, z - T0 - 0.07, T0 - z), mx(ab(u - 0.38) - 0.09, ab(w - 0.02) - 0.022, z - T0 - 0.07, T0 - z)); // (the hand glass)
    return mn(d, mx(ab(u + 0.12) - 0.09, ab(w - 0.16) - 0.045 + (((u * 40 + 90) % 1) < 0.4 && w > 0.15 ? 0.03 : 0), z - T0 - 0.075, T0 - z)); // (a comb)
  } });
  const sx = x + 0.72, sy = y + 0.05;
  put({ stand: true, d: sx + sy, box: B(sx, sy, 0.3, 0.52), m: (_a, _b, z) => { S.v = z > 0.44 ? 0.8 : 0.2; return z > 0.3 ? VELVET : SILVER; }, f: (a, b, z) => { const X = a - sx, Y = b - sy, r = hy(X, Y); return mn(mx(r - 0.23, ab(z - 0.4) - 0.07 + mx(0, r - 0.12) * 0.25), mx(r - 0.24, ab(z - 0.31) - 0.02), mx(hy(ab(X) - 0.14, ab(Y) - 0.14) - 0.03, z - 0.32)); } });
}
/** One of her two tall candlesticks, lit: silver, as high as his eyes; godot draws the flame. */
export function candlestick(x: number, y: number, h = 1.62): void {
  put({ stand: true, d: x + y, lampSafe: true, box: B(x, y, 0.2, h + 0.2), m: (_a, _b, z) => { if (z > h) { S.glow = z > h + 0.1 ? 7 : 6; return FLAME; } return SILVER; }, f: (a, b, z) => {
    const r = hy(a - x, b - y);
    return mn(mx(r - 0.17 + z * 0.5, z - 0.22, -z) * 0.85, mx(r - 0.032 - 0.028 * mx(0, Math.cos(z * 9)), z - h + 0.06), mx(r - 0.1 + mx(0, h - z) * 0.5, z - h, h - 0.13 - z) * 0.85, mx(r - 0.045, z - h - 0.17, h - z)) * 0.9;
  } });
  A.lamp(x, y, h + 0.18, 1.7, 0.08, { dark: false, cold: true });
}
