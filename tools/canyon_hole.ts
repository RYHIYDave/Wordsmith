// THE SANDSTONE GOLEM'S SHAPE IN THE ROCK: godot/assets/canyonfolk/canyon_hole.png, for canyonfolk/wall_hole.gd, which cuts it out of the canyon's
// own wall. Him seen square on, his arms down, as he lay there. Red: the hole he leaves (255 in it, its edge broken by the beds). Green: how far
// the rock stands out over him while he is still in it (0 to 255), smooth, his arms and legs run together: a bulge, not a man.
//   node --import tsx tools/canyon_hole.ts
import fs from 'node:fs';
import { canyonGolem, CG_CANVAS, CG_MORE } from '../src/art/canyon_golem';
import { hash } from '../src/art/desert_kit';
import { encodePng } from './png.mjs';

// (his arms a little off his sides and his legs apart, so that it is a man's shape that is left)
const px = canyonGolem(0, { ...CG_MORE.bulge.pose(0), handR: [0, -80, 30], handL: [0, 80, 30], footR: [0, -30, 7], footL: [0, 30, 7], hip: [0, 0, 5], head: [-34, 0, 0] }).px;
const b = px.bounds(2) as { x: number; y: number; w: number; h: number };
const M = 26;
const W = b.w + M * 2;
const H = b.h + M * 2;
const on = new Uint8Array(W * H);
for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (px.d[((b.y + y) * px.w + b.x + x) * 4 + 3] > 200) on[(y + M) * W + x + M] = 1;
/** Grown (or, less than 0, worn away) by `r` dots. */
const grown = (m: Uint8Array, r: number): Uint8Array => {
  const o = new Uint8Array(m.length);
  const R = Math.abs(r);
  const want = r > 0 ? 1 : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = m[y * W + x];
    for (let j = -R; j <= R && v !== want; j++) for (let i = -R; i <= R; i++) {
      if (i * i + j * j > R * R) continue;
      const X = x + i;
      const Y = y + j;
      if ((X < 0 || Y < 0 || X >= W || Y >= H ? 0 : m[Y * W + X]) === want) { v = want; break; }
    }
    o[y * W + x] = v;
  }
  return o;
};
const hole = on;
const lump = grown(grown(on, 22), -16);
// (how far in from its edge)
const deep = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (!lump[y * W + x]) continue;
  let d = 26;
  for (let j = -26; j <= 26; j++) for (let i = -26; i <= 26; i++) {
    const X = x + i;
    const Y = y + j;
    // (its foot runs on into the wall's: no edge there)
    if (Y >= H - M - 2) continue;
    if (X < 0 || Y < 0 || X >= W || !lump[Y * W + X]) d = Math.min(d, Math.hypot(i, j));
  }
  deep[y * W + x] = Math.sin((d / 26) * Math.PI * 0.5);
}
const out = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  // (each bed broken off at its own place along the edge)
  const bed = Math.floor((y + x * 0.06) / 7);
  const s = Math.round((hash(bed, 1, 9) - 0.5) * 6);
  const X = x + s;
  out.set([X >= 0 && X < W && hole[y * W + X] ? 255 : 0, Math.round(deep[y * W + x] * 255), 0, 255], (y * W + x) * 4);
}
fs.writeFileSync('godot/assets/canyonfolk/canyon_hole.png', encodePng(W, H, out));
console.log(`${W} x ${H}, its foot at ${M + b.h}, its middle at ${W / 2}; of his canvas ${CG_CANVAS.w}`);
