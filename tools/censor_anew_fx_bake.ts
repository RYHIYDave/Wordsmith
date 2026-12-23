// THE CENSOR'S STROKES, BAKED FOR GODOT (godot/scripts/act2/censor_anew_marks.gd lays them on the floor):  npx tsx tools/censor_anew_fx_bake.ts
// Makes godot/assets/fx/censor_anew_ink.png: one stroke of his brush a row, lying along x, its beginning at the left: 0 to 2 wet; 3, 4 what is to be struck,
// told beforehand: a thin first wash with a burning edge; 5 dry: only what the hairs left. Everything he lays is one of these, bent to where it lies.
import { writeFileSync } from 'node:fs';
import { hash } from '../src/art/kit';
import { INKY } from '../src/art/censor_anew';
import { encodePng } from './png.mjs';
const W = 768, H = 72, ROWS = 6, d = Buffer.alloc(W * H * ROWS * 4);
const wave = (x: number, s: number): number => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s, 7) * (1 - k) + hash(i + 1, s, 7) * k; };
const PINK = [[122, 16, 88], [192, 32, 106], [255, 79, 138], [255, 176, 112]];
for (let r = 0; r < ROWS; r++) {
  const warn = r === 3 || r === 4, dry = r === 5;
  const own = new Int8Array(W * H).fill(-1);
  const half = H / 2 - 5;
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const v = (y + 0.5 - H / 2) / half, a = Math.abs(v), hair = Math.floor((v * 0.5 + 0.5) * 30), u = x / W;
    // (its ends hair by hair; it begins blunt and leaves ragged)
    const from = 5 + 16 * hash(hair, r, 11) * (0.4 + a) + 26 * Math.max(0, a - 0.55), to = W - 4 - (70 * hash(hair, r, 13) ** 1.4 + 40 * a * a) * (warn ? 0.35 : 1);
    if (x < from || x > to) continue;
    if (a > 0.82 + 0.18 * wave(x / 40 + hair * 2.7, r + 20) - 0.07 * wave(x / 13, r + 30)) continue;
    // (where the hairs part: long thin gaps, more of them toward its end)
    const gap = wave(x / 60 + hair * 5.1, r + 40);
    if (gap < (dry ? 0.62 : warn ? 0 : 0.3 * Math.max(0, u - 0.6) / 0.4 + 0.05 * a) && a > 0.12) continue;
    // (combed by the hairs: every hair its own dark, long streaks of a wetter one)
    const c0 = wave(x / 110 + hair * 3.7, r + 50);
    let t = c0 > 0.7 ? 3 : c0 > 0.5 ? 2 : c0 > 0.26 ? 1 : 0;
    // (wet: the light catches here and there on a ridge between two hairs, thin, never in one line)
    const ridge = (v * 0.5 + 0.5) * 30 - hair < 0.45;
    if (!warn && ridge && v < 0.35 && wave(x / 46 + hair * 9.1, r + 70) > 0.8) t = wave(x / 21 + hair * 2.3, r + 75) > 0.66 && v < 0 ? 5 : 4;
    own[y * W + x] = dry ? Math.min(2, t) : t;
  }
  const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? -1 : own[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = ((r * H + y) * W + x) * 4, t = at(x, y);
    const rim = t >= 0 && (at(x, y - 1) < 0 || at(x, y + 1) < 0 || at(x, y - 2) < 0 || at(x, y + 2) < 0 || at(x - 1, y) < 0 || at(x + 1, y) < 0), out = Math.abs((y + 0.5 - H / 2) / half) > 0.72 || x < 40 || x > W - 90;
    if (t < 0) continue;
    if (warn) {
      const c = rim && out ? PINK[hash(x >> 3, y >> 2, r) > 0.75 ? 3 : 2] : INKY[1];
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2];
      d[o + 3] = rim && out ? 255 : 96 + (t === 2 ? 60 : 0);
      continue;
    }
    const c = !dry && rim && out && hash(x >> 4, y >> 3, r + 90) > 0.22 ? PINK[hash(x >> 2, r, 5) > 0.6 ? 2 : 1] : INKY[t];
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = dry ? 200 : 255;
  }
}
writeFileSync('godot/assets/fx/censor_anew_ink.png', encodePng(W, H * ROWS, d));
