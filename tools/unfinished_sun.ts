// THE SUN IN THE UNFINISHED'S HALL, for his new fight (godot/scripts/quarry_anew.gd, only with act1/unfinished_fight.gd UNFINISHED_FIGHT):
//   npx tsx tools/unfinished_sun.ts          (all four layings, a minute; nothing of the floor itself is baked again)
// Floor 6's hall is baked in the shade of his cliff. This lays the sun into it, a picture a laying seen straight from above, FINE dots a tile: each dot
// is what the eye sees there (floor, ledge or wall), and whether the sun reaches it over the quarry's rim, cast from the land's own heights, with two
// pines and a crane that stand on the rim. The walls' faces look away from the sun and stay in blue shade.
//   (6, 7, 8: the stone at the end of the hole he leaves, sunlit, paler or darker, its joints: only its full day takes another colour)
//   Its numbers: 0 shade; 1 sun; 2 and 4 a tone and two darker (a slab of another bed, the saw's marks, a chip's shade); 3 lighter (dust, a chip); 5 the shade's own warm edge.
import { writeFileSync } from 'node:fs';
import * as A from '../src/art/solid/world';
import * as G from '../src/art/solid/land';
import { h2, noise } from '../src/art/solid/shapes';
import { bedAt, sunny } from '../src/art/quarry_anew';
import { PLACES } from './solid_places';
import { encodeGrey } from './png_grey';

const FINE = 44, SLOPE = 1.05, T = [1, 0.32].map((q) => q / Math.hypot(1, 0.32)), UP = A.ZPX / 32, X0 = -16, Y0 = -14, W = 34, H = 41, PAD = 8, at: Record<string, number[]> = {};
const key = Object.keys(PLACES).find((k) => /quarry/.test(k)) as string;
for (const name of PLACES[key].layings) {
  const p = PLACES[key].lay(name).more.perch as number[], ox = Math.floor(p[0]) + X0, oy = Math.floor(p[1]) + Y0, w = W * FINE, h = H * FINE, d = new Uint8Array(w * h);
  // (the land's heights once, half as fine)
  const F = 22, gw = (W + 2 * PAD) * F, gh = (H + 2 * PAD) * F, hs = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const x = ox - PAD + (i + 0.5) / F, y = oy - PAD + (j + 0.5) / F; hs[j * gw + i] = G.fromFloor(x, y) === 0 ? 0 : G.heightAt(x, y); }
  const high = (x: number, y: number): number => { const i = Math.floor((x - ox + PAD) * F), j = Math.floor((y - oy + PAD) * F); return i < 0 || j < 0 || i >= gw || j >= gh ? -9 : hs[j * gw + i]; };
  // (what stands on the rim: from the hall's left edge back to the first high ground there)
  const rim = (y: number): number[] => { let x = p[0]; while (G.fromFloor(x, y) === 0 && x > ox) x -= 0.25; for (let k = 0; k < 24 && high(x, y) < 4; k++) x -= 0.25; return [x - 0.4, y, Math.max(2, high(x - 0.4, y))]; };
  const crane = rim(p[1] + 5.2), pines = [[p[1] + 9.6, 3.6, 1.2], [p[1] + 11.3, 2.0, 0.85], [p[1] + 1.6, 2.8, 0.95]].map(([y, tall, wide]) => [...rim(y), tall, wide]);
  const land = (x: number, y: number, z: number, k: number): boolean => {
    for (let s = 0.06; s < 13; s += 0.07) if (high(x - T[0] * s, y - T[1] * s) > z + s * k) return true;
    return false;
  }, stands = (x: number, y: number, z: number, k: number): boolean => {
    const see = (q: number[]): number[] => { const a = x - q[0], b = y - q[1], s = a * T[0] + b * T[1]; return [s, a * -T[1] + b * T[0], z + s * k - q[2]]; };
    for (const q of pines) { const [s, u, v] = see(q); if (s > 0 && v > -0.4 && v < q[3] && Math.abs(u) < 0.07 + q[4] * (1 - v / q[3]) * (0.55 + 0.45 * (((q[3] - v) * 2.3) % 1)) * (v < 0.35 ? 0 : 1)) return true; if (s > 0 && v > -0.4 && v < 0.4 && Math.abs(u) < 0.09) return true; }
    const [s, u, v] = see(crane);
    if (s > 0 && v > -0.4) {
      if (Math.abs(u) < 0.16 && v < 4.1) return true;
      if (u > -1.3 && u < 3.6 && Math.abs(v - 2.9) < 0.13) return true; // (its arm)
      if (u > -1.4 && u < -0.7 && Math.abs(v - 2.75) < 0.36) return true; // (the weight on its short end)
      if ((u > 0 && u < 3.5 && Math.abs(v - 4.0 + u * 0.31) < 0.05) || (u < 0 && u > -1.2 && Math.abs(v - 4.0 - u * 0.9) < 0.05)) return true; // (its stays)
      if (Math.abs(u - 3.3) < 0.045 && v < 2.9 && v > 1.6) return true;
      if (Math.abs(u - 3.3) < 0.5 && v < 1.7 && v > 0.8) return true; // (the block on its rope)
    }
    return false;
  };
  let sun = 0, floor = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x0 = ox + (i + 0.5) / FINE, y0 = oy + (j + 0.5) / FINE;
    // (what the eye sees at this place of the glass: down its way till the land stops it)
    let z = 8.4, x = x0, y = y0, g = 0;
    for (; z > -5; z -= 0.05) { x = x0 + z * UP; y = y0 + z * UP; g = high(x, y); if (g >= z) break; }
    // (the broken stone at the end of his hole, once he is out of it: 6, its courses 7; only what is full day there takes another colour, quarry_anew.gd)
    // (its end stands at y = perch - 2.85: from this place of the glass, how high up it the eye's way meets it)
    const up = (p[1] - 2.85 - y0) / UP, along = x0 + up * UP - p[0];
    if (up > 0.05 && up < 12 && Math.abs(along) < 4.4) {
      const c = Math.floor(up / 0.62), f = up / 0.62 - c, wide = 0.9 + 0.7 * h2(c, 3, 311), q = along / wide + (c & 1) * 0.5, b = Math.floor(q), r = h2(b, c, 312);
      d[j * w + i] = f < 0.07 || q - b < 0.05 / wide ? 8 : (r > 0.62 && noise(along * 3, up * 2, 313) > 0.35) || along * 0.75 + up > 6.2 + 0.5 * h2(Math.floor(up * 2), 1, 314) ? 7 : 6;
      continue;
    }
    const onFloor = G.fromFloor(x0, y0) === 0 && Math.abs(z) < 0.06;
    if (onFloor) { z = 0; x = x0; y = y0; floor++; } else if (z <= -5 || g > z + 0.12 || z > 0.6) continue;
    if (sunny(x, y, z)) continue;
    if (stands(x, y, z, SLOPE)) continue;
    if (land(x, y, z, SLOPE)) { if (!land(x, y, z, SLOPE * 1.03)) d[j * w + i] = 5; continue; }
    let v = 0;
    if (Math.abs(z) < 0.06) {
      const b = bedAt(x, y), r2 = h2(Math.round(b.x0 * 2), Math.round(b.y0), 301), r3 = h2(Math.round(b.x0 * 2), Math.round(b.y0), 302), fx = x - b.x0, fy = y - b.y0, in_ = Math.min(fx, fy, b.x1 - x, b.y1 - y);
      // slab by slab: this one of a darker bed, that one paler
      v = r2 < 0.2 ? -1 : r2 > 0.86 ? 1 : 0;
      if (in_ > 0.05) {
        // the saw's marks, close and straight, along the slab or across it, worn away here and there
        if (r3 < 0.36) { const a = r3 < 0.24 ? fy : fx, c = r3 < 0.24 ? x : y, e = Math.floor(a / 0.115); if (a / 0.115 - e < 0.24 && noise(c * 1.5, e * 0.9 + r3 * 90, 303) > 0.44) v -= 1; }
      }
      // dust, blown together where the slabs are lowest, its edge torn
      const u = noise(x * 0.55 - y * 0.3, y * 0.7, 305) * 0.7 + noise(x * 5, y * 5, 306) * 0.3;
      if (u > 0.7) v = Math.max(v, 0) + 1;
      // chips, each with its own small shade
      const ci = Math.floor(x * 9), cj = Math.floor(y * 9), c = h2(ci, cj, 307), many = 0.985 - 0.05 * Math.max(0, noise(x * 0.4, y * 0.4, 308) - 0.5);
      if (c > many) { const a = x * 9 - ci, q = y * 9 - cj; if (a < 0.5 && q < 0.5) v = 1; else if (a < 0.85 && q < 0.5) v = -2; }
    }
    d[j * w + i] = v >= 1 ? 3 : v === 0 ? 1 : v === -1 ? 2 : 4;
    if (onFloor) sun++;
  }
  // (a scrap of shade no bigger than a tile, out in the sun, tells nobody what throws it: it is taken off; the crane and the pines are one with the rim's)
  const seen = new Uint8Array(w * h), dim = (q: number): boolean => d[q] === 0 || d[q] === 5; let off = 0;
  for (let q0 = 0; q0 < w * h; q0++) {
    if (seen[q0] || !dim(q0)) continue;
    const all = [q0]; seen[q0] = 1;
    for (let n = 0; n < all.length; n++) { const q = all[n], x = q % w; for (const o of [x ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w]) if (o >= 0 && o < w * h && !seen[o] && dim(o)) { seen[o] = 1; all.push(o); } }
    if (all.length < 2400) { off++; for (const q of all) d[q] = 1; }
  }
  at[name] = [X0, Y0, W, H];
  writeFileSync(`godot/assets/quarry_anew/sun_${name}.png`, encodeGrey(w, h, d));
  console.log(`${name}: ${w}x${h}, the sun on ${Math.round((100 * sun) / floor)} of 100 of the floor in it; scraps of shade taken off: ${off}`);
}
