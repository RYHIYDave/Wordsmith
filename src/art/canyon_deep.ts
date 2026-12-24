// WHAT LIES OVER ECHO CANYON'S RIMS (art/canyon_anew.ts is the canyon): one wide picture under everything, sliding a little as he goes, closing on itself
// from left to right: more of the same land in the last light: THREE DEPTHS of table rocks, each paler and simpler than the one before it, their heads
// burning, their feet in the violet haze that fills the canyons between them; one canyon runs away from us to where the sun has just gone.
import { h2, noise } from './solid/shapes';

export const PW = 1792, PH = 800;
type RGB = [number, number, number];
const COLOURS: RGB[] = [[0, 0, 0]];
const lerp = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((q) => Math.round(a[q] + (b[q] - a[q]) * t)) as RGB;
const ramp = (n: number, ...c: RGB[]): number => { const at = COLOURS.length; for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (c.length - 1), k = Math.min(c.length - 2, Math.floor(t)); COLOURS.push(lerp(c[k], c[k + 1], t - k)); } return at; };
const SKY = ramp(8, [92, 60, 118], [150, 82, 126], [214, 116, 112], [250, 170, 110], [255, 214, 146]);
/** Each depth: its shade (dark, less dark), its lit rock, its burning head. */
const NEAR = ramp(5, [62, 34, 80], [84, 46, 92], [118, 62, 98]), NEAR_LIT = ramp(3, [186, 84, 78], [230, 128, 80], [255, 186, 116]);
const MIDS = ramp(4, [112, 62, 108], [138, 76, 112]), MID_LIT = ramp(3, [198, 106, 100], [228, 142, 104], [246, 184, 128]);
const FARS = ramp(3, [158, 88, 122], [180, 102, 120]), FAR_LIT = ramp(2, [218, 134, 116], [238, 168, 126]);
const HAZE = ramp(6, [118, 66, 112], [146, 82, 118], [174, 100, 120], [198, 120, 122]);

const mx = Math.max, mn = Math.min;
const wrap = (x: number): number => ((x % PW) + PW) % PW;
/** One row of table rocks: broad, flat-headed, their cliffs upright to half their height and a skirt of scree spreading from there. [how far under its
 *  head, where across it (-1 to 1), how wide, which] */
function rockAt(x: number, y: number, n: number, s: number, base: number, high: number): number[] | null {
  const cell = PW / n;
  let best: number[] | null = null;
  for (let k = 0; k < n; k++) {
    const half = cell * (0.2 + 0.26 * h2(k, s, 1)), xc = (k + 0.3 + 0.4 * h2(k, s, 2)) * cell, u0 = wrap(x - xc + PW / 2) - PW / 2, tall = high * (0.5 + 0.5 * h2(k, s, 5));
    // (its head goes down by a bed or two toward one side)
    const lower = h2(k, s, 4) < 0.5 ? u0 > half * 0.45 : u0 < -half * 0.3, top = base - tall + (lower ? tall * 0.16 : 0) + (Math.abs(u0) > half * 0.86 ? tall * 0.1 : 0), d = y - top, skirt = Math.max(0, y - base + tall * 0.5) * 1.15;
    if (d < 0 || Math.abs(u0) > half + skirt) continue;
    if (!best || best[0] < 0 || h2(k, s, 6) > 0.5) best = [d, u0, half, k, tall];
  }
  return best;
}
/** A dot of a row: its bands, the third of it that the sun still has, its burning head; -1 where the row is not. */
function row(x: number, y: number, n: number, s: number, base: number, high: number, dark: number, darks: number, lit: number, lits: number, haze: number): number {
  const q = Math.floor((y - haze + (noise(wrap(x) * 0.01, y * 0.05, s + 11) - 0.5) * 36) / 34), r = rockAt(x, y, n, s, base, high);
  if (!r) return -1;
  if (q >= 0) return HAZE + mn(5, q);
  const [d, u, half, id, tall] = r, scree = d > tall * 0.5, i = Math.floor((u + 900) / 34), jut = h2(i, id, s + 9), band = Math.floor((d + noise(x * 0.012, s, 7) * 5) / 8), k = h2(band, s, 8);
  void half;
  if (d < 3) return lit + lits - 1;
  if (!scree && d < tall * (0.2 + 0.1 * jut)) return lit + (jut > 0.4 ? 0 : -1 + (k > 0.6 ? 1 : 1)) + (k > 0.62 ? mn(lits - 1, 1) : 0);
  return dark + mn(darks - 1, scree ? 1 + (noise(x * 0.03 + d * 0.02, d * 0.02, s) > 0.55 ? 1 : 0) : (jut > 0.6 ? 1 : 0) + (k > 0.7 ? 1 : 0));
}
export function dot(x: number, y: number): number {
  let c = row(x, y, 4, 3, 660, 330, NEAR, 5, NEAR_LIT, 3, 560);
  if (c < 0) c = row(x, y, 6, 5, 470, 220, MIDS, 4, MID_LIT, 3, 420);
  if (c < 0) c = row(x, y, 9, 8, 345, 130, FARS, 3, FAR_LIT, 2, 300);
  if (c >= 0) return c;
  if (y > 292 + (noise(wrap(x) * 0.01, 2, 24) - 0.5) * 8) return HAZE + mx(0, mn(5, Math.floor((330 - y) / 60) + 2 + Math.floor(noise(wrap(x) * 0.006, y * 0.05, 21) * 3)));
  // the sky: the glow low, torn bars of cloud lit from under
  const t = y / 300 + (noise(x * 0.003, y * 0.02, 22) - 0.5) * 0.12, bar = noise(wrap(x) * 0.004 + (y > 90 ? 3 : 0), y * 0.07, 23);
  return SKY + mx(0, mn(7, Math.floor(t * 8) + (bar > 0.7 ? 1 : bar < 0.24 ? -1 : 0)));
}
export const tones = (): { night: RGB[]; day: RGB[] } => ({ night: COLOURS, day: COLOURS });
