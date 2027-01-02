// THE RUNES, AS WELL PAINTED AS THE ITEMS. One shape for every one of them, the square slab with its small cut corners, of the slate the portal's great wheel is cut from:
// a lit upper left bevel, a face of three calm tones with a chip and a hairline, a deep lower right edge. The word's sign is CUT INTO it: the lip toward the light throws
// its shade into the cut, the word's own light stands in it in four clear steps, brightest in the middle, and falls a little on the stone round it. A melded one has the same
// slab of two slates with one clean seam, and its two words' marks at its foot.
// THE SIGNS are outlines (forty-eight to the slab's side), not pictures: the same signs as ever, drawn round where they are round and sharp where they are sharp, and carved
// anew in every size the game shows (`paintRune(word, side)`): nothing is blown up or squeezed. Switch: --runescarved=1 (godot/scripts/runes_carved.gd).
import { Px } from '../engine/px';
import { mix, rgb } from './runes_lines';
import type { Light, P2, Part } from './runes_lines';
import { RUNES } from './runes_signs';

/** The slate: from its deepest edge to its brightest; the second one of a melded slab is bluer. */
const SLATE = ['#17122f', '#241d47', '#352d60', '#453d76', '#544c88', '#6b639e', '#928bc0', '#c3bde4', '#efeaff'] as const;
const BLUE = ['#101634', '#19244e', '#25366a', '#31487f', '#3e5892', '#5472ac', '#7e9ccc', '#b4cdee', '#eaf5ff'] as const;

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

/** A word's light in its mark. */
const glow = (h: string): Light => [mix(SLATE[0], h, 0.1), mix(SLATE[0], h, 0.35), mix(SLATE[0], h, 0.8), h, mix(h, '#ffffff', 0.35), mix(h, '#ffffff', 0.7)];

/** What each size is painted with, in its own dots: how broad the lip's two shades, how far the light falls on the stone, the steps of the light in a stroke. */
const HAND: Record<number, { lip: P2; glow: readonly number[]; step: readonly number[]; bevel: number; foot: number; corner: number; marks: boolean }> = {
  24: { lip: [0, 0.9], glow: [1], step: [0.5, 1.1, 1.7], bevel: 2, foot: 3, corner: 2, marks: false },
  36: { lip: [0.8, 1.5], glow: [1, 1.9], step: [0.7, 1.5, 2.3], bevel: 3, foot: 4, corner: 3, marks: false },
  48: { lip: [1, 2], glow: [1.1, 2.3], step: [0.8, 1.7, 2.6], bevel: 4, foot: 5, corner: 4, marks: true },
  60: { lip: [1.2, 2.5], glow: [1.2, 2.8], step: [1, 2.1, 3.3], bevel: 5, foot: 6, corner: 5, marks: true },
  72: { lip: [1.4, 3], glow: [1.4, 3.3], step: [1.1, 2.5, 3.9], bevel: 6, foot: 7, corner: 6, marks: true },
  96: { lip: [1.8, 3.9], glow: [1.7, 4.2], step: [1.4, 3.2, 5.1], bevel: 8, foot: 10, corner: 8, marks: true },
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
  const holes = new Shape(fine, 48, (R.holes ?? []).join(' ') || null), sub = (d: string, out: readonly string[] = []): Shape => { const no = new Shape(fine, 48, out.join(' ') || null); return new Shape(fine, 48, d).with((o, x, y) => o && !holes.at(x, y) && !no.at(x, y)); };
  // (the marks at its foot: a meld's two words', each in the stone it came from; of a second rank two of its own light, side by side)
  const bar = (x: number, w: number): string => `M${x} 38.4 L${x + w} 38.4 L${x + w} 41.4 L${x} 41.4 Z`, own = R.parts[0].light, small: [string, Light][] = R.of ? [[bar(7.6, 8.4), glow(R.of[0])], [bar(32, 8.4), glow(R.of[1])]] : R.second ? [bar(15.6, 6.8), bar(25.6, 6.8)].map((d) => [d, [own[0], own[1], own[3], own[4], own[5], own[5]] as Light]) : [];
  const marks: Part[] = small.map(([d, light]) => ({ d, light }));
  const parts = [...R.parts, ...marks].map((q) => { const own = sub(q.d, q.out); let f: Float32Array | null = null; return { q, s: own, far: (): Float32Array => (f ??= own.with((o) => !o).deep()) }; }), all = new Shape(fine, 48, null).with((_, x, y) => parts.some((q) => q.s.at(x, y)));
  const back = (w: number) => (o: boolean, x: number, y: number): boolean => o && all.at(Math.round(x - w * FINE * 0.72), Math.round(y - w * FINE * 0.9)) && all.at(Math.round(x - w * FINE * 0.3), Math.round(y - w * FINE)) && all.at(Math.round(x - w * FINE * 0.8), Math.round(y - w * FINE * 0.2));
  const outer = all.with((o) => !o).deep(), mid = (x: number, y: number): number => (y * FINE + 2) * fine + x * FINE + 2;
  // (its light on the stone round it, in clear steps, and the far edge of the cut, which catches it)
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (on(x, y) && !all.dot(x, y)) {
    if (holes.dot(x, y)) { put(x, y, holes.dot(x - 1, y) && holes.dot(x, y - 1) ? parts[0].q.light[0] : SLATE[0]); if (!holes.dot(x + 1, y) || !holes.dot(x, y + 1)) put(x, y, parts[0].q.light[1]); continue; }
    const d = outer[mid(x, y)], i = H.glow.findIndex((g) => d <= g);
    if (i < 0) continue;
    // (of whose light: the part of the sign that lies nearest)
    let from = parts[0], near = 1e9; if (parts.length > 1) for (const q of parts) { const f = q.far()[mid(x, y)]; if (f < near - 1e-6) { near = f; from = q; } }
    const lit = i === 0 && (all.dot(x - 1, y) || all.dot(x, y - 1) || all.dot(x - 1, y - 1));
    put(x, y, lit ? mix(mix(got(x, y), '#efeaff', 0.25), from.q.light[3], 0.5) : mix(got(x, y), from.q.light[3], [side === 24 ? 0.26 : 0.34, 0.15][i] * (from.q.d === marks[0]?.d || from.q.d === marks[1]?.d ? 0.6 : 1)));
  }
  for (const { q, s } of parts) {
    const thin = q.thin ? 0.72 : 1, first = s.with(back(H.lip[0] * thin)), lit = s.with(back(H.lip[1] * thin)), e = lit.deep(), layers = (q.in ?? []).map(([d, n]) => ({ n, s: new Shape(fine, 48, d) })), zones = (q.zones ?? []).map(([d, l]) => ({ l, s: new Shape(fine, 48, d) }));
    let most = 0; for (let i = 0; i < e.length; i++) most = Math.max(most, e[i]);
    const st = q.broad ? [H.step[0], H.step[1] * 1.5, H.step[2] * 2.1] : H.step.map((v) => (v * Math.min(most, H.step[2] * 1.25)) / (H.step[2] * 1.12));
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
      if (!s.dot(x, y)) continue;
      if (!lit.dot(x, y)) { put(x, y, q.light[first.dot(x, y) ? 1 : 0]); continue; }
      const d = e[mid(x, y)]; let n = d < st[0] ? 2 : d < st[1] ? 3 : d < st[2] ? 4 : 5;
      n = Math.min(n, q.top ?? 5);
      if (layers.length) { n = Math.min(n, 3); for (const l of layers) if (l.s.dot(x, y)) n = Math.max(n, l.n); }
      const own = zones.find((v) => v.s.dot(x, y));
      put(x, y, own ? own.l[Math.max(n, 3)] : q.light[n]);
    }
  }
  // (in the two smallest a mark has no room for a cut's four steps: its shade, and its light plain)
  const low = side === 36 ? 28 : 18;
  if (side <= 36) small.forEach(([d, l]) => { const [x0, x1] = [d.match(/^M([\d.]+)/)!, d.match(/L([\d.]+)/)!].map((q) => Math.round(Number(q[1]) * z)); for (let x = x0; x < x1; x++) { put(x, low, l[0]); put(x, low + 1, R.of ? l[3] : l[4]); put(x, low + 2, l[x < x0 + 1 ? 3 : 4]); } });
  return p;
}

/** (too fine for cells: drawn in them) */
const BY_HAND: Record<string, string[]> = {
  web: ['XXXXXXXXXXXXXXX.', 'XX....X....X..X.', 'X.X...X....X.X..', 'X..X..X...X..X..', 'X...XX...X..X...', 'X...XX..X...X...', 'XXXX..XX...X....', 'X....X.X..X.....', 'X...X...XX......', 'XXXX...X.XX.....', 'X....XX....o....', 'X...X.....ooo...', 'XXXX.....o.o.o..', 'X.........ooo...', 'X........o...o..', '................'],
};
/** THE SIGN ALONE, IN CELLS, for where it burns in the air and is no stone (godot/assets/words/signs.json): `n` rows of `n`; 'X' the sign, 'o' its second light, '.' nothing.
 *  As large as it goes, and a stroke never thinner than a cell. */
export function signCells(k: string, n = 16): string[] {
  if (BY_HAND[k] && n === 16) return BY_HAND[k];
  const R = RUNES[k], side = 48, F = 384, u = F / side, holes = new Shape(F, side, (R.holes ?? []).join(' ') || null);
  const night = (i: number): string => R.parts.filter((q, j) => q.dark && j > i).map((q) => q.d).join(' ');
  const parts = R.parts.map((q, i) => { const no = new Shape(F, side, [...(q.out ?? []), night(i)].join(' ').trim() || null), s = new Shape(F, side, q.dark ? null : q.d); return s.with((o, x, y) => o && !holes.at(x, y) && !no.at(x, y)); });
  const second = R.parts.map((q, i) => (q.two ?? i > 0 ? parts[i] : q.two === false ? new Shape(F, side, null) : new Shape(F, side, (q.zones ?? []).map((z) => z[0]).join(' ') || null)));
  let [x0, y0, x1, y1] = [F, F, 0, 0]; const any = new Shape(F, side, null).with((_, x, y) => parts.some((s) => s.at(x, y)));
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) if (any.at(x, y)) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1); }
  const c = Math.max(x1 - x0, y1 - y0, 24 * u) / n, fx = (x0 + x1 - c * n) / 2, fy = (y0 + y1 - c * n) / 2, out: string[] = [];
  for (let j = 0; j < n; j++) { let row = ''; for (let i = 0; i < n; i++) {
    let on = 0, two = 0; for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) { const x = Math.floor(fx + (i + (a + 0.5) / 8) * c), y = Math.floor(fy + (j + (b + 0.5) / 8) * c); if (!any.at(x, y)) continue; on++; if (parts.some((s, q) => s.at(x, y) && (R.parts[q].two ?? (q > 0 || second[0].at(x, y))))) two++; }
    row += on < 27 ? '.' : two * 2 > on ? 'o' : 'X'; } out.push(row); }
  // (a part laid over another: a dark cell round it, as its cut has its lip)
  const over = (i: number, j: number): boolean => { if (out[j]?.[i] !== 'o') return false; const x = Math.floor(fx + (i + 0.5) * c), y = Math.floor(fy + (j + 0.5) * c); return R.parts.some((_, q) => q > 0 && parts[q].at(x, y) && parts.slice(0, q).some((s) => s.at(x, y))); };
  return out.map((row, j) => [...row].map((ch, i) => (ch === 'X' && (over(i - 1, j) || over(i + 1, j) || over(i, j - 1) || over(i, j + 1)) ? '.' : ch)).join(''));
}
