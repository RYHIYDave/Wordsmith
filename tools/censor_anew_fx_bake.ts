// THE CENSOR'S STROKES, BAKED FOR GODOT (godot/scripts/act2/censor_anew_marks.gd lays them on the floor):  npx tsx tools/censor_anew_fx_bake.ts
// Makes godot/assets/fx/censor_anew_ink.png: one stroke of his brush a row, lying along x, the place the brush was set down at the left.
//   0 to 3   WET: fat where it was set down, thinner as it runs, out into bristles; drops thrown to one side of it. All of one black, so that strokes
//            that cross are one pool.
//   4 to 7   the light on each of them: along its upper edge only, broken, and on a drop here and there (laid only where no other stroke lies).
//   8, 9     WHAT IS TO BE STRUCK, told beforehand: a thin first wash with a burning edge, as wide as it strikes.
//   10, 11   SOAKED IN: only what the hairs left.
// IN THE LIGHT (`light` said: censor_ink_light.png, the same rows; godot/scripts/censor_anew.gd IN_LIGHT): the stroke swells twice as the hand leans on it, runs dry sooner and longer,
// and the wet of it shines: long broken lines along its hairs, white near its upper edge, blue further in.
// A row's own stroke takes up 1 / ROOM of its height: the rest is for its drops.
import { writeFileSync } from 'node:fs';
import { hash } from '../src/art/kit';
import { INKY } from '../src/art/censor_anew';
import { encodePng } from './png.mjs';
const WETTER = process.argv[2] === 'light';
const W = 768, H = 96, ROOM = 1.6, ROWS = 12, d = Buffer.alloc(W * H * ROWS * 4);
const wave = (x: number, s: number): number => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s, 7) * (1 - k) + hash(i + 1, s, 7) * k; };
const PINK = [[192, 32, 106], [255, 79, 138], [255, 176, 112]];
const half = H / 2 / ROOM;
const put = (r: number, x: number, y: number, c: readonly number[], a: number): void => { const o = ((r * H + y) * W + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = a; };
for (let r = 0; r < 4; r++) {
  const own = new Uint8Array(W * H);
  // (each its own hand: how fat it begins, where it is thinnest, which way it leans, how soon it parts into hairs)
  const fat = [1.2, 1.12, 1.24, 1.16][r], thin = [0.8, 0.88, 0.76, 0.84][r], waist = [0.55, 0.42, 0.62, 0.5][r], part = [0.76, 0.82, 0.72, 0.79][r] - (WETTER ? 0.16 : 0), lean = [0.1, -0.12, 0.06, -0.08][r], side = r % 2 ? 1 : -1;
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const u = x / W, mid = lean * Math.sin(u * Math.PI) + 0.07 * Math.sin(u * 7 + r * 2);
    const v = (y + 0.5 - H / 2) / half - mid, a = Math.abs(v);
    // (the blot of its beginning, round; from it the stroke)
    const k = Math.min(1, u / waist), body = fat + (thin - fat) * (k * k * (3 - 2 * k)) + 0.1 * Math.max(0, u - waist) + (WETTER ? 0.2 * Math.exp(-(((u - 0.62 - 0.05 * r) / 0.13) ** 2)) - 0.14 * Math.exp(-(((u - 0.34) / 0.1) ** 2)) : 0);
    const wide = body + 0.1 * (wave(x / 34, r * 2 + (v > 0 ? 1 : 0) + 20) - 0.5) + 0.05 * (wave(x / 9, r * 2 + (v > 0 ? 1 : 0) + 30) - 0.5);
    const cap = x < 44 ? Math.sqrt(Math.max(0, 1 - ((44 - x) / 44) ** 2)) : 1;
    if (a > wide * cap) continue;
    // (out into its bristles: hairs that run on by themselves, each as far as it had ink)
    if (u > part) {
      const w = (u - part) / (1 - part), hair = Math.floor((v * 0.5 + 0.8) * 13), to = (WETTER ? 0.3 : 0.42) + 0.7 * hash(hair, r, 13) - 0.14 * a;
      if (w > to) continue;
      const f = (v * 0.5 + 0.8) * 13 - hair, slit = Math.max(0, w - 0.12) * 0.9 * (0.4 + hash(hair, r, 17));
      if (Math.abs(f - 0.5) > 0.5 * (1 - slit) + 0.02) continue;
    }
    own[y * W + x] = 1;
  }
  // THE DROPS thrown to one side: longest near where it was set down, drawn out the way the brush went
  for (let i = 0; i < 26; i++) {
    const cx = 50 + 560 * hash(i, r, 41) ** 1.3, far = hash(i, r, 42), cy = H / 2 + side * half * (1.08 + 0.46 * far), s = (1 - 0.6 * far) * (1.5 + 3.4 * hash(i, r, 43) ** 2), l = s * (1.5 + 2.2 * hash(i, r, 44));
    for (let x = Math.floor(cx - l); x <= cx + l; x++) for (let y = Math.floor(cy - s); y <= cy + s; y++) {
      const p = (x + 0.5 - cx) / l, q = (y + 0.5 - cy) / s;
      if (x >= 0 && y >= 1 && x < W && y < H - 1 && p * p + q * q <= 1) own[y * W + x] = 2;
    }
  }
  const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? 0 : own[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!at(x, y)) continue;
    put(r, x, y, INKY[0], 255);
    // THE LIGHT: how far this dot lies under the stroke's own upper edge
    let up = 0;
    while (up < 14 && at(x, y - up - 1)) up++;
    if (at(x, y) === 2) { if (up === 1 && at(x - 1, y) && at(x + 1, y)) put(4 + r, x, y, INKY[5], 255); continue; }
    if (WETTER) {
      // (its hairs, each its own line: where it is wet it holds the light, long and broken; none on the blot's middle, none where it has run dry)
      const v = (y + 0.5 - H / 2) / half, u = x / W, hair = Math.floor((v + 2) * 9), f = ((v + 2) * 9) % 1, on = wave(x / 64 + hair * 7.3, hair + r * 31 + 90), near = Math.exp(-(((v + 0.62) / 0.3) ** 2)), low = Math.exp(-(((v - 0.28) / 0.22) ** 2));
      const need = 0.86 - 0.34 * near - 0.12 * low + 0.3 * Math.max(0, u - 0.7);
      if (on > need && f > 0.2 && f < 0.75 && up > 1) put(4 + r, x, y, INKY[on > need + 0.16 && near > 0.5 ? 6 : on > need + 0.07 ? 5 : 4], 255);
      else if (hash(hair, r, 77) > 0.45 && f > 0.4 && f < 0.7 && on > 0.4) put(4 + r, x, y, INKY[3], 255);
      if (up >= 1 && up < 3 && v < 0.2 && u < part - 0.02 && wave(x / 52, r + 60) > 0.4) put(4 + r, x, y, INKY[5], 255);
      continue;
    }
    if ((y + 0.5 - H / 2) / half > -0.35) continue;
    const on = wave(x / 52, r + 60), n = on > 0.62 ? 5 : on > 0.36 ? 3 : on > 0.24 ? 2 : 0;
    if (up >= 2 && up < 2 + n) put(4 + r, x, y, INKY[up < 5 && on > 0.62 ? 6 : 5], 255);
    else if (up >= 2 && up < 5 + n && n > 0) put(4 + r, x, y, INKY[4], 170);
  }
}
for (let r = 8; r < 12; r++) {
  const warn = r < 10, own = new Int8Array(W * H).fill(-1);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const v = (y + 0.5 - H / 2) / half, a = Math.abs(v), hair = Math.floor((v * 0.5 + 0.5) * 26), u = x / W;
    if (a > 1) continue;
    const from = 4 + 12 * hash(hair, r, 11) * (0.4 + a), to = W - 4 - (70 * hash(hair, r, 13) ** 1.4 + 40 * a * a) * (warn ? 0.35 : 1);
    if (x < from || x > to) continue;
    if (a > 0.9 + 0.1 * wave(x / 40 + (warn ? 0 : hair * 2.7), r + 20)) continue;
    if (!warn && wave(x / 60 + hair * 5.1, r + 40) < 0.55 + 0.25 * u) continue;
    own[y * W + x] = wave(x / 110 + hair * 3.7, r + 50) > 0.6 ? 2 : 1;
  }
  const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? -1 : own[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = at(x, y);
    if (t < 0) continue;
    if (!warn) { put(r, x, y, INKY[t], 150); continue; }
    const rim = at(x, y - 1) < 0 || at(x, y + 1) < 0 || at(x, y - 2) < 0 || at(x, y + 2) < 0 || at(x - 1, y) < 0 || at(x + 1, y) < 0;
    put(r, x, y, rim ? PINK[hash(x >> 3, y >> 2, r) > 0.8 ? 2 : 1] : INKY[1], rim ? 255 : 84 + (t === 2 ? 44 : 0));
  }
}
writeFileSync(`godot/assets/fx/${WETTER ? 'censor_ink_light' : 'censor_anew_ink'}.png`, encodePng(W, H * ROWS, d));
