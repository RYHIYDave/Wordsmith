// THE FLOOD'S WALL OF INK, BAKED FOR GODOT (godot/scripts/act2/censor_flood.gd stands it up in a ring):  npx tsx tools/censor_flood_bake.ts [look.png]
// Makes godot/assets/fx/censor_flood.png, 1024 by 8 rows of 128, each row a stretch of the wall that joins its own beginning, its foot at the row's lower edge, a dot
// for a dot of the game:
//   0 to 3   as it comes toward us: dark at the foot, hollow, lines of ink running up its face, the lip thrown forward with one broken line of light along it, and
//            THE HALL'S BARS OF LIGHT MIRRORED IN IT, each a column of short strokes; torn tongues in clumps, that go up, tear and fall from picture to picture
//   4 to 7   the same going from us: its long back, the ink running down it
import { writeFileSync } from 'node:fs';
import { hash } from '../src/art/kit';
import { encodePng } from './png.mjs';
const W = 1024, H = 128, d = Buffer.alloc(W * H * 8 * 4);
const INK = ['#04050c', '#080c17', '#0e1626', '#1a2a44', '#4c6888', '#b4cadf', '#ffffff'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const mod = (a: number, n: number): number => ((a % n) + n) % n;
/** Smooth chance along the wall, going round: `n` knots to its whole length. */
const wave = (x: number, n: number, s: number): number => { const v = (mod(x, W) / W) * n, i = Math.floor(v), f = v - i, k = f * f * (3 - 2 * f); return hash(i % n, s, 7) * (1 - k) + hash((i + 1) % n, s, 7) * k; };
const wave2 = (x: number, n: number, y: number, s: number): number => { const i = Math.floor(y), f = y - i, k = f * f * (3 - 2 * f); return wave(x, n, s + i * 13) * (1 - k) + wave(x, n, s + (i + 1) * 13) * k; };
// WHAT IT THROWS UP: torn sheets of ink off the lip, broad at the foot, their upper edge ragged, each bent over its own way, each with a time of its own; low stretches between
interface Sheet { u: number; w: number; h: number; lean: number; curl: number; ph: number; s: number }
const sheets: Sheet[] = Array.from({ length: 11 }, (_, c) => {
  const way = hash(c, 4, 91) > 0.3 ? 1 : -1;
  return { u: (c + 0.1 + 0.8 * hash(c, 1, 91)) * (W / 11), w: 22 + 34 * hash(c, 2, 91), h: 26 + 52 * hash(c, 3, 91) ** 1.2, lean: way * (0.2 + 0.4 * hash(c, 5, 91)), curl: way * (0.006 + 0.009 * hash(c, 6, 91)), ph: hash(c, 7, 91) * 4, s: c };
});
const RISE = [0.45, 1, 0.94, 0.62];
for (let f = 0; f < 4; f++) for (const back of [false, true]) {
  const row = (back ? 4 : 0) + f, body = new Float32Array(W), tone = new Int8Array(W * H).fill(-1);
  for (let x = 0; x < W; x++) body[x] = 40 + 20 * wave(x, 6, 1) + 11 * wave(x + f * 5, 19, 2) + 5 * wave(x - f * 7, 57, 3) + 2 * wave(x + f * 3, 170, 4);
  const at = (x: number, z: number): number => { const X = mod(Math.round(x), W), y = Math.round(z); return y < 0 || y >= H ? -1 : tone[y * W + X]; };
  const put = (x: number, z: number, t: number): void => { const X = mod(Math.round(x), W), y = Math.round(z); if (y >= 0 && y < H) tone[y * W + X] = t; };
  for (let x = 0; x < W; x++) for (let z = 0; z < body[x]; z++) {
    const v = z / body[x];
    // (lines of it, running up the face and bending over with it; down the back, long)
    const s = x + (back ? -0.3 * z : 0.35 * z + 17 * v * v), run = wave2(s, 250, z / (back ? 40 : 26) - f * 0.35, 200), wide = wave2(s, 62, z / 60, 300);
    // (the shade under the lip: deep here, shallow there, gone in places)
    const hang = 0.42 * wave(x + f * 6, 23, 31) - 0.06;
    let t = back ? (wide > 0.6 ? 2 : 1) : v < 0.1 + 0.12 * wave(x, 40, 33) ? 0 : wide > 0.55 ? 2 : 1;
    if (!back && v > 0.93 - hang && v < 0.93) t = 0;
    else if (run > 0.75 && v > 0.12) t = run > 0.87 && wide > 0.5 ? 4 : 3;
    if (!back && v >= 0.93) t = 2;
    put(x, z, t);
  }
  // THE HALL'S BARS OF LIGHT, MIRRORED: each a long slanting pane that bends as the face bends, parted by lines of dark, torn at both ends; brightest under the lip
  for (let b = 0; b < 8; b++) {
    const c = (b + 0.1 + 0.8 * hash(b, 1, 81)) * (W / 8), w = 5 + 15 * hash(b, 2, 81) ** 1.5, long = 0.4 + 0.5 * hash(b, 3, 81), from = back ? 0.12 + 0.2 * hash(b, 4, 81) : 0.18 + 0.2 * hash(b, 4, 81);
    for (let x = -w; x <= w; x++) for (let z = 0; z < H; z++) {
      const B = body[mod(Math.round(c), W)], v = z / B, X = c + x + (back ? 0.3 * z : -0.35 * z - 17 * v * v) + 3 * Math.sin(z * 0.11 + b + f * 0.9);
      const hair = Math.floor((x + w) / 2.4), lo = from + 0.24 * hash(hair, b, 84), hi = Math.min(back ? 0.97 : 0.9, from + long - 0.3 * hash(hair, b, 85)), gap = wave2(X * 3, 90, z / 6 + f * 0.6, 400 + b);
      if (v < lo || v > hi || hash(hair, b, 86) < 0.24 || gap > 0.72) continue;
      if (at(X, z) >= 0) put(X, z, hash(hair, b, 87) > 0.72 && gap < 0.42 ? 6 : gap < 0.55 ? 5 : 4);
    }
  }
  for (const t of [...sheets].sort((p, q) => q.h - p.h)) {
    const q = mod(t.ph + f, 4), i = Math.floor(q), k = q - i, a = t.h * (RISE[i] * (1 - k) + RISE[(i + 1) % 4] * k);
    // (its upper edge at each place across: points and notches, none as high as the next; some hairs parted right down)
    const rag = (v: number): number => { const g = v * 1.25 + t.s * 7.3 + 0.35 * Math.sin(v * 5 + t.s), j = Math.floor(g), e = g - j, m = 0.3 + 0.4 * hash(j, t.s, 52), up_ = e < m ? e / m : (1 - e) / (1 - m); return 0.1 + (0.35 + 0.65 * hash(j, t.s, 51)) * (up_ * up_ * (3 - 2 * up_)) ** 0.8; };
    const edge = (v: number): number => (Math.abs(v) >= 1 ? 0 : a * (1 - Math.abs(v) ** 2.2) * rag(v) * 1.15 + 1.2 * hash(Math.floor((v * t.w) / 2), t.s + f, 53));
    const has = (X: number, z: number): number => { const dz = z - body[mod(Math.round(X), W)] + 4; if (dz < 0) return 0; const x = X - t.u - t.lean * dz - t.curl * dz * dz; return edge(x / t.w) - dz; };
    for (let z = 34; z < H; z++) for (let X = Math.floor(t.u - t.w - 50); X < t.u + t.w + 50; X++) {
      const h = has(X, z);
      if (h <= 0) continue;
      const v = (X - t.u - t.lean * (z - 50)) / t.w, over = z - body[mod(X, W)] > 2, hair = hash(Math.floor((v + 2) * t.w * 0.28), t.s, 57), rim = has(X - 1.5, z) <= 0 || has(X - 1, z + 1.5) <= 0;
      put(X, z, rim && over && hash(Math.floor(z / 9), Math.floor(X / 14), 59) > 0.5 ? 5 : hair > 0.8 && h > 3 ? 3 : hair > 0.45 ? 2 : has(X + 2, z) <= 0 ? 0 : 1);
    }
    // (what has torn off it: few, of three sizes, drawn out along their way)
    if (q > 0.8 && t.h > 20) for (let n = 0; n < 4; n++) {
      const u = 0.75 + 0.5 * hash(n, t.s, 71), z = 50 + a * u + 5 * Math.sin(q * 1.5), dz = a * u, x = t.u + t.lean * dz * 1.15 + t.curl * dz * dz + (hash(n, t.s, 73) - 0.5) * t.w, r = 0.9 + 2.2 * hash(n, t.s, 72) ** 2;
      if (z < H - 6) for (let b = -r * 1.8; b <= r; b++) for (let g = -r; g <= r; g++) if (g * g + (b < 0 ? (b / 1.8) ** 2 : b * b) <= r * r) put(x + g, z + b, g < -0.4 && b > 0 && r > 1.4 ? 5 : 1);
    }
  }
  // THE LIGHT ALONG THE LIP, one line, broken, thick and thin; none where a tongue stands
  for (let x = 0; x < W; x++) {
    const z = Math.ceil(body[x]) - 1, lip = wave(x + f * 9, 47, 11);
    if (at(x, z + 2) >= 0 || lip < 0.36) continue;
    put(x, z, lip > 0.62 ? 6 : 5);
    if (lip > 0.5) put(x, z - 1, lip > 0.72 ? 5 : 4);
    if (lip > 0.72) put(x, z - 2, 4);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = tone[y * W + x]; if (t < 0) continue; const o = ((row * H + H - 1 - y) * W + x) * 4; d[o] = INK[t][0]; d[o + 1] = INK[t][1]; d[o + 2] = INK[t][2]; d[o + 3] = 255; }
}
writeFileSync('godot/assets/fx/censor_flood.png', encodePng(W, H * 8, d));
// (to look at: the first picture of each, on the wet floor's colour)
if (process.argv[2]) { const L = Buffer.alloc(W * H * 3 * 4); [0, 1, 4].forEach((r, i) => { for (let k = 0; k < W * H; k++) { const o = (r * W * H + k) * 4, a = d[o + 3] / 255, q = (i * W * H + k) * 4, bg = [46, 58, 86]; for (let c = 0; c < 3; c++) L[q + c] = d[o + c] * a + bg[c] * (1 - a); L[q + 3] = 255; } }); writeFileSync(process.argv[2], encodePng(W, H * 3, L)); }
