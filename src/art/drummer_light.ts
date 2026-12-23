// ONE LIGHT ON THE DRUMMER, and it is obeyed (the bar of 23 Dec: the salt worm): the picture dev/sculpt.ts draws is painted again dot by dot
// from what it knows of each (which way the skin faces, how near the eye it is, what it is made of): seven tones to a stuff, their colour
// turning to violet as they darken; the shadows he throws on himself, hard at the edge; the low sun's orange along his upper edge; and the
// ink only where one thing really stands before another. Pictures and bakes only.
import type { Drawn, Hit, Mat, Sculpt } from '../dev/sculpt';

type RGB = readonly [number, number, number];
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
/** Seven tones, the darkest first; and what the low sun makes of its edge. */
export const SEVEN = {
  hide: ['#1a1238', '#2b1f54', '#443464', '#68526e', '#8e7276', '#b69686', '#e2c4a4', '#ff9c56'],
  pale: ['#2a1a40', '#4a3058', '#74506a', '#a27a78', '#c8a088', '#e6c6a2', '#fbe6c4', '#ffb870'],
  iron: ['#100e2a', '#1e1f48', '#343a6c', '#545e8c', '#8288a8', '#bcb8c4', '#f8ecdc', '#ff9c56'],
  tusk: ['#38244c', '#6a4a66', '#a07a78', '#cca48a', '#ecd0a4', '#fcecca', '#fffaec', '#ffc888'],
  drum: ['#4c2c50', '#7e4c5e', '#b47e70', '#e0b48c', '#f6d8ac', '#ffeccc', '#fffbec', '#ffd090'],
  dark: ['#0e0a20', '#1c1430', '#302038', '#4a3240', '#6a4a48', '#90684e', '#bc905e', '#f08848'],
  wood: ['#1a1030', '#341e40', '#5c3444', '#8a5442', '#b87e4c', '#dcac68', '#f6d898', '#ffa04c'],
  rope: ['#221632', '#40283e', '#664446', '#8e664e', '#b48c5e', '#d6b47e', '#f2dcac', '#ffa860'],
  cloth: ['#180e2c', '#2e1a3c', '#4e2e46', '#744a4a', '#9e6c54', '#c69466', '#e6c08c', '#ff9850'],
  ice: ['#2a2668', '#4a4690', '#746eb8', '#a298d8', '#ccbcea', '#ead8f0', '#fff4ec', '#ffc8a0'],
  snow: ['#3a3678', '#5c5296', '#8a74b0', '#ba94b8', '#e2b4b2', '#f8d6bc', '#fff2de', '#ffd0a0'],
  maw: ['#1c0820', '#341030', '#561a38', '#80303e', '#aa4c48', '#cc7468', '#e8a08c', '#f08060'],
} as const satisfies Record<string, readonly string[]>;
export type Stuff = keyof typeof SEVEN;
const TONES = Object.fromEntries(Object.entries(SEVEN).map(([k, v]) => [k, v.map(hex)])) as unknown as Record<Stuff, readonly RGB[]>;
/** What a dot was told as it was painted: its stuff (or none: it keeps its colour), how much light, and a painter's own word (folds, seams: less than 0 darker). */
export interface Told { stuff: Stuff | null; word: number }
export type Teller = (h: Hit) => Told;

export class Light {
  private nl: Float32Array;
  private up: Float32Array;
  private word: Float32Array;
  private of: Int8Array;
  private names = Object.keys(SEVEN) as Stuff[];
  constructor(readonly w: number, readonly h: number) {
    const n = w * h;
    this.nl = new Float32Array(n); this.up = new Float32Array(n); this.word = new Float32Array(n); this.of = new Int8Array(n).fill(-1);
  }
  /** A stuff for the sculpture that tells this light what it needs. */
  mat(sc: Sculpt, stuff: Stuff, ramp: Mat['ramp'], tell?: (h: Hit) => Told | number | null, more: Partial<Mat> = {}): number {
    return sc.mat({ ramp, ...more, paint: (h) => {
      const t = tell?.(h), k = h.y * this.w + h.x;
      const s = t && typeof t === 'object' ? t.stuff : stuff, w = typeof t === 'number' ? t : t ? t.word : 0;
      if (h.x < 0 || h.y < 0 || h.x >= this.w || h.y >= this.h) return null;
      this.nl[k] = h.nl; this.up[k] = h.n[2]; this.word[k] = w; this.of[k] = s === null ? -1 : this.names.indexOf(s);
      // (its creases are the sculpture's: how far the tone was drawn down under what the light alone gives)
      return ramp[h.tone];
    } });
  }
  paint(d: Drawn, rim: RGB | null, rimA = 110): void {
    const { w, h } = this, z = d.z, px = d.px.d, n = w * h, LX = -0.66, LY = -0.5, LZ = 0.56;
    const out = new Uint8ClampedArray(n * 4), shade = new Uint8Array(n);
    // HIS OWN SHADOWS: from each dot toward the light, over the depths of the picture itself
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x;
      if (!(z[k] > -1e8) || d.stuff[k] < 0) continue;
      for (let s = 3; s < 92; s += s < 14 ? 1 : 2) {
        const X = Math.round(x + LX * s), Y = Math.round(y + LY * s);
        if (X < 0 || Y < 0 || X >= w || Y >= h) break;
        const q = z[Y * w + X], here = z[k] + LZ * s;
        if (q > here + 1.6 && q < here + 46) { shade[k] = 1; break; }
      }
    }
    // (no lone dots of shade, none of light)
    const sh = shade.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x, s = shade[k - 1] + shade[k + 1] + shade[k - w] + shade[k + w] + shade[k - w - 1] + shade[k + w + 1] + shade[k - w + 1] + shade[k + w - 1]; sh[k] = s >= 5 ? 1 : s <= 3 ? 0 : shade[k]; }
    const inkAt = (k: number): boolean => px[k * 4 + 3] > 0 && px[k * 4] === 14 && px[k * 4 + 1] === 12 && px[k * 4 + 2] === 36;
    const level = (k: number): number => {
      const l = this.nl[k];
      // (the light falls off steeply past the edge of the day: a third of him is dark)
      let v = l > 0.62 ? 5.2 + (l - 0.62) * 2.4 : l > 0.3 ? 4 + (l - 0.3) * 3.75 : l > -0.05 ? 2.5 + (l + 0.05) * 4.3 : 1.2 + Math.max(-1, l + 0.05) * 1.5;
      if (sh[k]) v = Math.min(v * 0.45, 1.7);
      return v + this.word[k];
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, i = k * 4;
      if (!px[i + 3]) continue;
      if (d.stuff[k] < 0) { out[i] = 0; out[i + 3] = 1; continue; } // (the ink round him: below)
      if (this.of[k] < 0) { for (let c = 0; c < 4; c++) out[i + c] = px[i + c]; continue; }
      const T = TONES[this.names[this.of[k]]];
      let v = level(k);
      // (a seam between two of his parts: the stuff's own dark, two tones under it, no black)
      if (inkAt(k)) v = Math.min(1.2, v - 2.2);
      let c = T[Math.max(0, Math.min(6, Math.round(v)))];
      // THE LOW SUN: a dot wide and a second broken one, where he turns away from it over his upper edge
      if (!sh[k] && !inkAt(k)) {
        const free = (X: number, Y: number): boolean => { if (X < 0 || Y < 0) return true; const q = z[Y * w + X]; return !(q > -1e8) || q < z[k] - 26; };
        const one = free(x - 2, y - 1) || free(x - 1, y - 2), two = !one && free(x - 3, y - 2);
        if (one && this.nl[k] > 0.05) c = T[7]; else if (two && this.nl[k] > 0.2) c = T[Math.min(6, Math.round(v) + 1)];
      }
      out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = 255;
    }
    for (let k = 0; k < n; k++) { const i = k * 4; if (out[i + 3] === 1) { if (rim) { out[i] = rim[0]; out[i + 1] = rim[1]; out[i + 2] = rim[2]; out[i + 3] = rimA; } else { out[i] = 26; out[i + 1] = 18; out[i + 2] = 56; out[i + 3] = 255; } } }
    px.set(out);
  }
}
