// THE RUNES, AS WELL PAINTED AS THE ITEMS. One shape for every one of them, the square slab with its small cut corners, of the slate the portal's great wheel is cut from:
// a lit upper left bevel, a face of three calm tones with a chip and a hairline, a deep lower right edge. The word's sign is CUT INTO it: the lip toward the light throws
// its shade into the cut, the word's own light stands in it in four clear steps, brightest in the middle, and falls a little on the stone round it. A melded one has the same
// slab of two slates with one clean seam, and its two words' marks at its foot.
// THE SIGNS are outlines (forty-eight to the slab's side), not pictures: the same signs as ever, drawn round where they are round and sharp where they are sharp, and carved
// anew in every size the game shows (`paintRune(word, side)`): nothing is blown up or squeezed. Switch: --runescarved=1 (godot/scripts/runes_carved.gd).
import { Px } from '../engine/px';

type P2 = readonly [number, number];
/** What stands in a cut: the lip's shade (two), then its light, from the edge to the middle. */
type Light = readonly [string, string, string, string, string, string];
export interface Part { d: string; light: Light; /** a broad pool of light, not a stroke */ broad?: boolean; /** a thin stroke: a narrower lip, or no light were left in it */ thin?: boolean; /** its brightest step */ top?: number; /** lights drawn into it by hand: [outline, step] */ in?: readonly (readonly [string, number])[] }
export interface Rune { parts: readonly Part[]; holes?: readonly string[]; of?: readonly [string, string] }

const RED: Light = ['#1a0514', '#470b22', '#a51b36', '#e03c44', '#ff8a80', '#ffe4da'];
const FLAME: Light = ['#1c0614', '#521016', '#c43c10', '#ff8a2a', '#ffc64e', '#fff6cc'];
const ICE: Light = ['#06102c', '#12305e', '#2b68ba', '#58a8f0', '#b0e0ff', '#ffffff'];
const BOLT: Light = ['#1c1208', '#544010', '#c4921a', '#ffdc34', '#fff082', '#fffde0'];
const LIME: Light = ['#0c1406', '#2a3e0c', '#6a8a14', '#b4cc24', '#def066', '#f8ffc4'];
const LEAF: Light = ['#07180c', '#16441e', '#3a8a34', '#84c84c', '#d0f080', '#f8ffde'];
const LAVA: Light = ['#1a0710', '#481410', '#8c350e', '#c25a12', '#ee8430', '#ffc866'];
const SPARK: Light = ['#1e0a0a', '#6a280e', '#ec8c20', '#ffbe40', '#ffe490', '#fff9dc'];
const CLOUD: Light = ['#120830', '#2e1a66', '#7444c8', '#bc84ff', '#d8b8ff', '#f6ecff'];
const PALE: Light = ['#1a1038', '#46367c', '#a48cdc', '#dccefa', '#f6eeff', '#ffffff'];

const mirror = (d: string): string => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${48 - Number(x)} ${y}`);
const spoke = (deg: number, r0: number, r1: number, w0: number, w1: number, off: P2 = [24, 24]): string => {
  const a = (deg * Math.PI) / 180, [c, s] = [Math.cos(a), Math.sin(a)], q = (r: number, w: number): string => `${off[0] + c * r - s * w} ${off[1] + s * r + c * w}`;
  return `M${q(r0, -w0)} L${q(r1 - w1 * 1.1, -w1)} L${q(r1, 0)} L${q(r1 - w1 * 1.1, w1)} L${q(r0, w0)} Z`;
};
const EYE = 'M13.4 22.6 C13.2 19.6 15.4 18.2 18 18.8 C20.6 19.4 22 21 21.8 23.6 C21.6 26 19.8 27.4 17.2 27.2 C14.8 27 13.6 25.2 13.4 22.6 Z';

export const RUNES: Record<string, Rune> = {
  power: { parts: [{ light: RED, d: 'M24 6.6 L39 19.4 L33.8 25.4 L24 17 L14.2 25.4 L9 19.4 Z M24 21.4 L39 34.2 L33.8 40.2 L24 31.8 L14.2 40.2 L9 34.2 Z' }] },
  fire: { parts: [{ light: FLAME, broad: true, d: 'M24 40 C15 40 9.4 34.6 9.4 27.6 C9.4 23.4 11.6 20.2 13 16 C15 18.4 16.2 20 17.4 21.6 C17.2 16.4 20.2 11.4 26.6 7 C26 11.4 27.4 14 30.2 16.6 C32.4 18.6 33.4 20.4 33.6 23 C34.6 21.8 35.2 20.2 35.4 18 C38 21.2 39 24.6 38.5 28.4 C37.7 35.2 32.4 40 24 40 Z',
    in: [['M24 40 C17.6 40 13.6 36.2 13.8 31.2 C13.9 28 15.6 26.4 16.4 23.4 C18.2 24.6 19.4 25.8 20.2 27.4 C20.6 22.8 22.6 19.4 26 16.4 C26.6 20.2 28.6 22.2 30.6 24.8 C33.4 28.4 34 31 32.6 34.4 C31.2 38 28.4 40 24 40 Z', 4], ['M24.2 40 C20.4 40 18 37.8 18.3 34.8 C18.6 32.2 20.6 31.2 21.6 28.6 C23.4 29.4 24.6 28.6 25.6 26.4 C27.8 29 29.6 31.6 29.2 35 C28.8 38.4 27 40 24.2 40 Z', 5]] }] },
  frost: { parts: [{ light: ICE, thin: true, d: [0, 90, 180, 270].map((a) => { const p: P2 = [24 + Math.cos((a * Math.PI) / 180) * 8.4, 24 + Math.sin((a * Math.PI) / 180) * 8.4]; return [spoke(a, 0, 17.4, 3.1, 2.3), spoke(a + 45, 0, 7.6, 1.9, 1.7, p), spoke(a - 45, 0, 7.6, 1.9, 1.7, p), spoke(a + 45, 0, 16, 2.7, 2.2)].join(' '); }).join(' ') }] },
  lightning: { parts: [{ light: BOLT, d: 'M23 7 L35.4 7 L28.6 18.6 L37.4 18.6 L14.6 41 L20.8 26.8 L11.4 26.8 Z' }] },
  poison: { holes: [EYE, mirror(EYE), 'M24 26.6 L26.6 31.6 L21.4 31.6 Z', 'M19.4 35 L21 35 L21 41 L19.4 41 Z', 'M27 35 L28.6 35 L28.6 41 L27 41 Z'],
    parts: [{ light: LIME, broad: true, d: 'M24 7.6 C33 7.6 39 13.6 39 21.8 C39 26.6 37 29.8 33.8 31.4 L33.2 38.2 C33 39.6 32.2 40.2 31 40.2 L17 40.2 C15.8 40.2 15 39.6 14.8 38.2 L14.2 31.4 C11 29.8 9 26.6 9 21.8 C9 13.6 15 7.6 24 7.6 Z' }] },
  swift: { parts: [{ light: LEAF, d: 'M8.6 10 L16.6 10 L26 24 L16.6 38 L8.6 38 L18 24 Z M22 10 L30 10 L39.4 24 L30 38 L22 38 L31.4 24 Z' }] },
  eruption: { of: ['#e03c44', '#ff8a2a'], parts: [
    { light: LAVA, broad: true, top: 4, d: 'M18 18.4 L21 20.8 L24 19.4 L27 20.8 L30 18.4 C31 24.4 34.6 30 39.6 36 L8.4 36 C13.4 30 17 24.4 18 18.4 Z', in: [['M18.6 18.6 L21 20.8 L24 19.4 L27 20.8 L29.4 18.6 L29.6 21.6 L28.4 23 L29.6 27 L32 31 L30.8 33.6 L28.4 30 L27 26.4 L25.8 28.6 L25.8 36 L22.4 36 L22.8 29.6 L21.4 25.8 L19.6 27.6 L18 32.4 L16.4 31.6 L18.4 26 Z', 4], ['M20 20.4 L21 21.4 L24 20.2 L27 21.4 L28 20.4 L27.6 22.4 L25.6 24 L25 28 L24.6 33.6 L23.8 33.6 L23.8 27.6 L22 23.6 Z', 5]] },
    { light: SPARK, thin: true, d: 'M20.6 17.4 C21.4 13.4 22.4 9.8 24 5.8 C25.6 9.8 26.6 13.4 27.4 17.4 L24 18.6 Z M18.8 17.6 L15.4 20.2 C13.8 16 11.2 12.4 7.8 9.6 C12.6 10.8 16.2 13.4 18.8 17.6 Z M29.2 17.6 L32.6 20.2 C34.2 16 36.8 12.4 40.2 9.6 C35.4 10.8 31.8 13.4 29.2 17.6 Z' }] },
  thunder: { of: ['#e03c44', '#fff060'], parts: [
    { light: CLOUD, broad: true, top: 4, d: 'M14 21 C10.4 21 8.2 19 8.4 16.4 C8.6 14 10.6 12.6 13 12.6 C13.4 8.8 16.6 6.2 20.6 6.4 C23.4 6.5 25.6 7.8 26.8 9.8 C28 9 29.4 8.6 31 8.8 C33.8 9.2 35.8 10.8 36 13 C38.4 13.2 40 14.8 39.8 17 C39.6 19.4 37.6 21 34.8 21 Z' },
    { light: PALE, thin: true, d: 'M23 22.6 L34.2 22.6 L29.6 27.8 L35 27.8 L19.4 40.2 L23 32.4 L16.4 32.4 Z' }] },
};

/** The slate: from its deepest edge to its brightest; the second one of a melded slab is bluer. */
const SLATE = ['#17122f', '#241d47', '#352d60', '#453d76', '#544c88', '#6b639e', '#928bc0', '#c3bde4', '#efeaff'] as const;
const BLUE = ['#101634', '#19244e', '#25366a', '#31487f', '#3e5892', '#5472ac', '#7e9ccc', '#b4cdee', '#eaf5ff'] as const;

const rgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const mix = (a: string, b: string, k: number): string => { const [p, q] = [rgb(a), rgb(b)]; return `#${p.map((v, i) => Math.round(v * (1 - k) + q[i] * k).toString(16).padStart(2, '0')).join('')}`; };

/** An outline's rounds told as short straight pieces. */
function outline(d: string): P2[][] {
  const out: P2[][] = []; let at: P2[] = [];
  for (const [, c, rest] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
    if (c === 'M') { at = [[n[0], n[1]]]; out.push(at); } else if (c === 'L') for (let i = 0; i < n.length; i += 2) at.push([n[i], n[i + 1]]);
    else if (c === 'C') for (let i = 0; i < n.length; i += 6) {
      const p = [at[at.length - 1], [n[i], n[i + 1]], [n[i + 2], n[i + 3]], [n[i + 4], n[i + 5]]] as P2[];
      for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; at.push([w.reduce((s, v, j) => s + v * p[j][0], 0), w.reduce((s, v, j) => s + v * p[j][1], 0)]); }
    }
  }
  return out;
}
const inside = (p: readonly P2[], x: number, y: number): boolean => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };

const FINE = 4;
/** A shape in fine cells, four to a dot each way: whatever lies in any one of its outlines. */
class Shape {
  readonly m: Uint8Array;
  constructor(readonly n: number, side: number, d: string | null) {
    this.m = new Uint8Array(n * n);
    if (d) for (const p of outline(d)) {
      const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), k = n / side, lo = (v: number): number => Math.max(0, Math.floor(v * k) - 1), hi = (v: number): number => Math.min(n, Math.ceil(v * k) + 1);
      for (let y = lo(Math.min(...ys)); y < hi(Math.max(...ys)); y++) for (let x = lo(Math.min(...xs)); x < hi(Math.max(...xs)); x++) if (inside(p, (x + 0.5) / k, (y + 0.5) / k)) this.m[y * n + x] = 1;
    }
  }
  at(x: number, y: number): boolean { return x >= 0 && y >= 0 && x < this.n && y < this.n && this.m[y * this.n + x] === 1; }
  /** Of the dot (x, y) at least half. */
  dot(x: number, y: number): boolean { let c = 0; for (let j = 0; j < FINE; j++) for (let i = 0; i < FINE; i++) c += this.at(x * FINE + i, y * FINE + j) ? 1 : 0; return c * 2 >= FINE * FINE; }
  with(f: (on: boolean, x: number, y: number) => boolean): Shape { const s = new Shape(this.n, 1, null); for (let y = 0; y < this.n; y++) for (let x = 0; x < this.n; x++) s.m[y * this.n + x] = f(this.at(x, y), x, y) ? 1 : 0; return s; }
  /** How far each cell lies from the nearest that is not in it, in dots. */
  deep(): Float32Array {
    const n = this.n, g = new Float32Array(n * n), one = (f: Float64Array): Float64Array => {
      const v = new Int32Array(n), z = new Float64Array(n + 1), o = new Float64Array(n); let k = 0; z[0] = -1e20; z[1] = 1e20;
      for (let q = 1; q < n; q++) { let s = 0; for (;;) { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); if (s > z[k] || k === 0) break; k--; } if (s <= z[k]) { v[0] = q; k = 0; z[0] = -1e20; z[1] = 1e20; continue; } k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
      for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; o[q] = (q - v[j]) ** 2 + f[v[j]]; }
      return o;
    };
    const t = new Float64Array(n * n);
    for (let x = 0; x < n; x++) { const c = one(Float64Array.from({ length: n }, (_, y) => (this.m[y * n + x] ? 1e9 : 0))); for (let y = 0; y < n; y++) t[y * n + x] = c[y]; }
    for (let y = 0; y < n; y++) { const r = one(t.slice(y * n, y * n + n)); for (let x = 0; x < n; x++) g[y * n + x] = Math.sqrt(r[x]) / FINE; }
    return g;
  }
}

/** What each size is painted with, in its own dots: how broad the lip's two shades, how far the light falls on the stone, the steps of the light in a stroke. */
const HAND: Record<number, { lip: P2; glow: readonly number[]; step: readonly number[]; bevel: number; foot: number; corner: number; marks: boolean }> = {
  36: { lip: [0.8, 1.5], glow: [1, 1.9], step: [0.7, 1.5, 2.3], bevel: 3, foot: 4, corner: 3, marks: false },
  48: { lip: [1, 2], glow: [1.1, 2.3], step: [0.8, 1.7, 2.6], bevel: 4, foot: 5, corner: 4, marks: true },
  60: { lip: [1.2, 2.5], glow: [1.2, 2.8], step: [1, 2.1, 3.3], bevel: 5, foot: 6, corner: 5, marks: true },
  144: { lip: [2.6, 5.6], glow: [2.2, 6], step: [2, 4.6, 7.6], bevel: 12, foot: 15, corner: 12, marks: true },
};
/** Four ways a face has been lived with: where its tones part, its hairline, its chips; in forty-eighths. */
const LIFE = [
  { light: 'M4 4 L30 4 L26 9 L21 12 L17 19 L11 24 L9 31 L4 34 Z', dark: 'M44 20 L44 44 L18 44 L22 40 L30 37 L34 31 L39 28 Z', hair: [[44, 13], [40, 14], [38, 17], [35, 18], [33, 21]], chips: ['M33 1 L41 1 L39 4 L36 5.4 Z', 'M1 33 L1 39 L4.6 37 L4 34.4 Z'] },
  { light: 'M4 4 L36 4 L31 8 L25 9 L20 15 L13 17 L9 25 L4 27 Z', dark: 'M44 24 L44 44 L12 44 L19 41 L27 40 L33 34 L40 31 Z', hair: [[12, 43], [13, 39], [16, 37], [16, 33], [19, 30]], chips: ['M42.6 9 L47 7 L47 15 L44 13.4 Z', 'M14 1 L20 1 L18.4 4.4 L16 3.6 Z'] },
  { light: 'M4 4 L25 4 L23 10 L18 14 L16 21 L10 26 L10 37 L4 40 Z', dark: 'M44 16 L44 44 L22 44 L25 38 L32 35 L35 28 L41 25 Z', hair: [[5, 14], [9, 15], [11, 18], [14, 18], [16, 21]], chips: ['M26 47 L34 47 L32 43.6 L28 43 Z', 'M36 1 L42 1 L41 3.6 L38 4.6 Z'] },
  { light: 'M4 4 L32 4 L29 7 L22 11 L18 17 L12 20 L8 28 L4 30 Z', dark: 'M44 22 L44 44 L15 44 L20 41 L29 38 L32 33 L40 29 Z', hair: [[35, 5], [34, 9], [31, 11], [31, 14], [28, 16]], chips: ['M1 18 L1 25 L4.4 23.4 L4 20 Z', 'M43 30 L47 28 L47 35 L44.4 34 Z'] },
] as const;

export function paintRune(k: string, side: number): Px {
  const R = RUNES[k], H = HAND[side], p = new Px(side, side), z = side / 48, fine = side * FINE, meld = R.of !== undefined;
  const put = (x: number, y: number, h: string): void => { const o = (y * side + x) * 4; [p.d[o], p.d[o + 1], p.d[o + 2]] = rgb(h); p.d[o + 3] = 255; };
  const got = (x: number, y: number): string => { const o = (y * side + x) * 4; return `#${[0, 1, 2].map((i) => p.d[o + i].toString(16).padStart(2, '0')).join('')}`; };
  const life = LIFE[Object.keys(RUNES).indexOf(k) % LIFE.length];
  // THE SLAB: every rune's the same: one dot of air, its corners cut, each side a plane of its own to the light
  const a = Math.round(z), b = side - 1 - a, c = H.corner, one = (x: number, y: number): number => (x - a) + (y - a);
  const on = (x: number, y: number): boolean => x >= a && y >= a && x <= b && y <= b && one(x, y) >= c && (b - x) + (y - a) >= c && (x - a) + (b - y) >= c && (b - x) + (b - y) >= c;
  const [lightS, darkS] = [life.light, life.dark].map((d) => new Shape(fine, 48, d)), chips = life.chips.map((d) => new Shape(fine, 48, d));
  const seam = (y: number): number => side / 2 + (y < side * 0.3 ? 1 : y < side * 0.62 ? 0 : -1) * Math.max(1, Math.round(z));
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    if (!on(x, y)) continue;
    const S = meld && x >= seam(y) ? BLUE : SLATE;
    const dt = y - a, dl = x - a, dr = b - x, db = b - y, w = H.bevel, f = H.foot;
    let t = lightS.dot(x, y) ? 4 : darkS.dot(x, y) ? 2 : 3;
    const cutUL = dl + dt - c, cutUR = dr + dt - c, cutLL = dl + db - c, cutLR = dr + db - c;
    const near = [[dt / w, 0], [dl / w, 1], [dr / w, 2], [db / f, 3], [cutUL / (w * 1.25), 4], [cutUR / (w * 1.25), 5], [cutLL / (w * 1.3), 6], [cutLR / (w * 1.3), 7]].sort((m, n) => m[0] - n[0])[0];
    if (near[0] < 1) {
      t = [7, 6, 2, 1, 8, 5, 4, 0][near[1]];
      // (the very edge: the light along the upper left, the dark along the foot; and one fine line where a plane meets the face)
      const first = near[0] * (near[1] === 3 ? f : w) < Math.max(1, z), last = near[0] >= 1 - 1.05 / (near[1] === 3 ? f : w);
      if (near[1] === 0 && first && x < side * 0.72) t = 8;
      if (near[1] === 1 && first && y < side * 0.6) t = 7;
      if (near[1] === 3 && first) t = 0;
      if (near[1] === 2 && last) t = 3;
      if (near[1] === 3 && last) t = 2;
    }
    put(x, y, S[t]);
  }
  if (H.marks) {
    // (a chip: broken out of the edge, its upper rim in the shade, its far one in the light)
    for (const s of chips) for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (s.dot(x, y) && on(x, y)) { const S = meld && x >= seam(y) ? BLUE : SLATE; const low = b - x < H.bevel || b - y < H.foot; put(x, y, S[!s.dot(x - 1, y) || !s.dot(x, y - 1) ? (low ? 0 : 1) : !s.dot(x + 1, y) || !s.dot(x, y + 1) ? (low ? 4 : 6) : low ? 2 : 3]); }
    const h = life.hair; for (let i = 0; i + 1 < h.length; i++) { const [p0, p1] = [h[i], h[i + 1]], n = Math.ceil(Math.max(Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1])) * z);
      for (let j = 0; j <= n; j++) { const x = Math.round((p0[0] + ((p1[0] - p0[0]) * j) / n) * z), y = Math.round((p0[1] + ((p1[1] - p0[1]) * j) / n) * z), S = meld && x >= seam(y) ? BLUE : SLATE; if (!on(x + 1, y + 1)) continue; put(x, y, S[1]); if (i < h.length - 2) put(x, y + 1, S[5]); } }
  }
  if (meld) for (let y = a; y <= b; y++) { const x = seam(y); if (on(x, y)) { put(x - 1, y, SLATE[y - a < H.bevel ? 3 : 0]); put(x, y, BLUE[y - a < H.bevel ? 8 : b - y < H.foot ? 4 : 6]); } }

  // THE CUT
  const holes = new Shape(fine, 48, (R.holes ?? []).join(' ') || null), sub = (d: string): Shape => new Shape(fine, 48, d).with((o, x, y) => o && !holes.at(x, y));
  const marks: Part[] = R.of ? R.of.map((h, i) => ({ d: i ? 'M32 38.4 L40.4 38.4 L40.4 41.4 L32 41.4 Z' : 'M7.6 38.4 L16 38.4 L16 41.4 L7.6 41.4 Z', light: [mix(SLATE[0], h, 0.1), mix(SLATE[0], h, 0.35), mix(SLATE[0], h, 0.8), h, mix(h, '#ffffff', 0.35), mix(h, '#ffffff', 0.7)] as Light })) : [];
  const parts = [...R.parts, ...marks].map((q) => ({ q, s: sub(q.d) })), all = new Shape(fine, 48, null).with((_, x, y) => parts.some((q) => q.s.at(x, y)));
  const back = (w: number) => (o: boolean, x: number, y: number): boolean => o && all.at(Math.round(x - w * FINE * 0.72), Math.round(y - w * FINE * 0.9)) && all.at(Math.round(x - w * FINE * 0.3), Math.round(y - w * FINE)) && all.at(Math.round(x - w * FINE * 0.8), Math.round(y - w * FINE * 0.2));
  const outer = all.with((o) => !o).deep(), mid = (x: number, y: number): number => (y * FINE + 2) * fine + x * FINE + 2;
  // (its light on the stone round it, in clear steps, and the far edge of the cut, which catches it)
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (on(x, y) && !all.dot(x, y)) {
    if (holes.dot(x, y)) { put(x, y, holes.dot(x - 1, y) && holes.dot(x, y - 1) ? parts[0].q.light[0] : SLATE[0]); if (!holes.dot(x + 1, y) || !holes.dot(x, y + 1)) put(x, y, parts[0].q.light[1]); continue; }
    const d = outer[mid(x, y)], i = H.glow.findIndex((g) => d <= g);
    if (i < 0) continue;
    // (of whose light: the part of the sign that lies nearest)
    let from = parts[0], near = 1e9; const R0 = Math.ceil(H.glow[H.glow.length - 1]) + 1;
    for (const q of parts) { let best = 1e9; for (let v = -R0; v <= R0; v++) for (let u = -R0; u <= R0; u++) if (u * u + v * v < best && q.s.dot(x + u, y + v)) best = u * u + v * v; if (best < near) { near = best; from = q; } }
    const lit = i === 0 && (all.dot(x - 1, y) || all.dot(x, y - 1) || all.dot(x - 1, y - 1));
    put(x, y, lit ? mix(mix(got(x, y), '#efeaff', 0.25), from.q.light[3], 0.5) : mix(got(x, y), from.q.light[3], [0.34, 0.15][i] * (from.q.d === marks[0]?.d || from.q.d === marks[1]?.d ? 0.6 : 1)));
  }
  for (const { q, s } of parts) {
    const thin = q.thin ? 0.72 : 1, first = s.with(back(H.lip[0] * thin)), lit = s.with(back(H.lip[1] * thin)), e = lit.deep(), layers = (q.in ?? []).map(([d, n]) => ({ n, s: new Shape(fine, 48, d) }));
    let most = 0; for (let i = 0; i < e.length; i++) most = Math.max(most, e[i]);
    const st = q.broad ? [H.step[0], H.step[1] * 1.5, H.step[2] * 2.1] : H.step.map((v) => (v * Math.min(most, H.step[2] * 1.25)) / (H.step[2] * 1.12));
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
      if (!s.dot(x, y)) continue;
      if (!lit.dot(x, y)) { put(x, y, q.light[first.dot(x, y) ? 1 : 0]); continue; }
      const d = e[mid(x, y)]; let n = d < st[0] ? 2 : d < st[1] ? 3 : d < st[2] ? 4 : 5;
      n = Math.min(n, q.top ?? 5);
      if (layers.length) { n = Math.min(n, 3); for (const l of layers) if (l.s.dot(x, y)) n = Math.max(n, l.n); }
      put(x, y, q.light[n]);
    }
  }
  return p;
}
