// WHAT THE NEW NECROMANCER AND HER DEAD ARE BOTH MADE WITH (art/necro_new_b.ts, she; art/necro_new_dead.ts, they): the sums, the stuffs, and the picture without lone dots. One paint for
// all of them: the bone in their hands is bone of the same dragon as the skull on her head.
import { ramp7 } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { add, cross, dot, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
/** A point so far along up to three ways from another. */
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
/** A value by its place on a line of points, eased a little between them. */
export const by = (t: number, k: readonly (readonly [number, number])[]): number => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [a, x] = k[i - 1], [b, y] = k[i], q = (t - a) / (b - a); return x + (y - x) * (0.5 * q + 0.5 * sm(q)); }
  return k[k.length - 1][1];
};

// --- SEVEN TONES EACH, darkest first; violet, blue and wine in the shade ----------------------------------------------------------------------------
/** Heavy silk, all but black; plum where the light takes it, and one hard white sheen on the back of a fold. */
export const CLOAK = ramp7('#070312', '#100820', '#1e102e', '#331f45', '#543a64', '#a28eb4', '#f8f2fa');
/** Its inside: wine. */
export const WINE = ramp7('#14061a', '#2a0a26', '#4c1434', '#7a2242', '#a83e52', '#d07a74', '#f2c4ac');
/** Her gown: slate. */
export const GOWN = ramp7('#0a081c', '#17142f', '#29264a', '#434068', '#68668e', '#a2a2c2', '#e8e8f4');
/** Old dry bone: the dragon's. */
export const BONE = ramp7('#1f1536', '#463048', '#7e6064', '#b49478', '#dcc698', '#f8eecb', '#fffdf2');
/** What is seen in its holes. */
export const HOLLOW = ramp7('#0b0720', '#0b0720', '#120b2a', '#1c1236', '#2a1c44', '#3c2a52', '#544060');
/** Winter fur. */
export const FUR = ramp7('#191738', '#38365e', '#66648c', '#9c9ab8', '#cdcbda', '#f0eef0', '#ffffff');
export const SKIN = ramp7('#33204e', '#664868', '#a07c94', '#d2acb4', '#f0d6d0', '#fdf2ea', '#ffffff');
export const HAIR = ramp7('#05041a', '#090822', '#0f0e30', '#181a44', '#262c5e', '#3e4a86', '#7084b8');
/** Forged steel. */
export const STEEL = ramp7('#0d1030', '#20284e', '#3e4a74', '#6c7c9e', '#a4b4ca', '#dfeaf2', '#ffffff');
/** The haft: wood that has lain in a bog. */
export const WOOD = ramp7('#0e0920', '#1d142e', '#35263e', '#54404e', '#7e6462', '#b09480', '#e6d2b0');
export const CYAN = ramp7('#0a3a5c', '#0f6484', '#189cb8', '#28d8ea', '#74f2f4', '#c8fffa', '#ffffff');
export const INK = ramp7(...Array.from({ length: 7 }, () => '#0d0820'));
export const LIPS = ramp7('#30102c', '#541a3a', '#7e2c48', '#a84a5c', '#cc7478', '#eaa49c', '#fcd4c4');

/** NO LONE DOTS: a dot none of whose four neighbours has its colour takes the one most of them have. What `keep` names (eyes, a mouth, what glows) is left alone. */
export function calm(d: Drawn7, keep: RegExp): Drawn7 {
  const { w: W, h: H, d: o } = d.px, was = o.slice(), col = (k: number): number => ((was[k * 4] << 16) | (was[k * 4 + 1] << 8) | was[k * 4 + 2]) >>> 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x, g = d.piece[k];
    if (g < 0 || g >= 100000 || keep.test(d.names[g])) continue;
    const c = col(k), n = [k - 1, k + 1, k - W, k + W].filter((j) => d.piece[j] >= 0 && d.piece[j] < 100000);
    if (n.length < 2 || n.some((j) => col(j) === c)) continue;
    let best = n[0], most = 0;
    for (const j of n) { const m = n.reduce((s, i) => s + (col(i) === col(j) ? 1 : 0), 0) + (d.piece[j] === g ? 0.5 : 0) - (keep.test(d.names[d.piece[j]]) ? 9 : 0); if (m > most) { most = m; best = j; } }
    if (most > 0) for (let i = 0; i < 3; i++) o[k * 4 + i] = was[best * 4 + i];
  }
  return d;
}
