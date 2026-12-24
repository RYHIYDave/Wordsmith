// THE CRIER'S COLOURS QUIETED (24 Dec 2026): his brass a quarter darker, only its edges shine; his red a little toward wine. It is done to his LIST OF COLOURS, so nothing of
// him is painted again: tools/crier_fight_bake.ts puts every colour of his through `quiet` as it writes the list.
//   node --import tsx tools/crier_quiet.ts <a list as baked before, .png> <out .png>     the same, done once to a list that is there
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { encodePng } from './png.mjs';

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** One colour, red, green and blue from 0 to 255. */
export function quiet(r: number, g: number, b: number): [number, number, number] {
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), s = (hi - lo) / 255, grey = 0.3 * r + 0.55 * g + 0.15 * b;
  // the lemon white of polished brass, nearly without colour: a quarter down, and back toward gold
  if (hi > 225 && lo > 110 && r >= g && g > b + 24) return [r * 0.79, g * 0.755, b * 0.66];
  if (s < 0.1) return [r, g, b];
  // brass and gold: red over green over blue, green not far under red: the lighter the more is taken
  if (r >= g && g > b && g > 0.6 * r) {
    const k = Math.min(1, s / 0.3), down = mix(1, hi > 170 ? 0.78 : 0.9, k), q = [r, g, b].map((v) => mix(v, grey, 0.22 * k) * down);
    return [q[0], q[1], q[2]];
  }
  // the red of his coat: toward wine. (The fire in his trumpet is lighter than any cloth, and stays.)
  if (r > g && r > b && r < 215 && g < 0.6 * r) { const k = Math.min(1, s / 0.3); return [mix(r, mix(r, grey, 0.22) * 0.95, k), mix(g, mix(g, grey, 0.08), k), mix(b, b + 5, k)]; }
  return [r, g, b];
}
export const quietInk = (c: number): number => { const q = quiet(c & 255, (c >> 8) & 255, (c >> 16) & 255).map((v) => Math.max(0, Math.min(255, Math.round(v)))); return ((c & 0xff000000) | (q[2] << 16) | (q[1] << 8) | q[0]) >>> 0; };

if (process.argv[1]?.endsWith('crier_quiet.ts')) {
  // (such a list is one row of at most 256 colours, and png.mjs writes that as places in a palette)
  const f = readFileSync(process.argv[2]), w = f.readUInt32BE(16), got: Record<string, Buffer> = {};
  for (let p = 8; p < f.length;) { const n = f.readUInt32BE(p); got[f.toString('latin1', p + 4, p + 8)] = f.subarray(p + 8, p + 8 + n); p += n + 12; }
  if (f.readUInt32BE(20) !== 1 || f[25] !== 3) throw new Error('not a list of colours of this kind');
  const at = inflateSync(got.IDAT).subarray(1), o = Buffer.alloc(w * 4);
  for (let i = 0; i < w; i++) { const [r, g, b] = got.PLTE.subarray(at[i] * 3, at[i] * 3 + 3), a = got.tRNS?.[at[i]] ?? 255; o.writeUInt32LE(a ? quietInk(((a << 24) | (b << 16) | (g << 8) | r) >>> 0) : 0, i * 4); }
  writeFileSync(process.argv[3], encodePng(w, 1, o));
}
