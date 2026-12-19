// THE RED TROLL'S HANDS AT 8x (for his yes; docs/audit/2026-12-18/guardian/hands_8x.png): his two fists at chosen frames of his
// lists, from each side, cut out of his picture as it is painted (art/brute2_art.ts brPainted) round where each fist is (his
// joints, art/brute2_sculpt.ts jointsOf, through his sculpt's own projection), at eight times.
//   npx esbuild tools/guardian_hands.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs && node <tmp>.mjs <out.png>
import fs from 'node:fs';
import { brPainted, BR_SIDES } from '../src/art/brute2_art';
import { jointsOf, sculptBrute } from '../src/art/brute2_sculpt';
import { GD_CLIPS, poseAt } from '../src/art/brute2_moves';
import { encodePng } from './png.mjs';

const PICKS: [string, number][] = [['idle', 0], ['swing', 12], ['swing', 18], ['attack', 14], ['attack', 25], ['chargeWind', 20]];
const S = 8;
const R = 11;
const tiles: Uint8ClampedArray[] = [];
for (const [which, i] of PICKS) for (let v = 0; v < 4; v++) {
  const c = GD_CLIPS[which];
  const q = poseAt(c, i / c.fps);
  const yaw = 45 + BR_SIDES[v].turn;
  const d = sculptBrute('front', q, yaw);
  const px = brPainted(which, i, v, 'guard').px;
  const J = jointsOf(q);
  for (const s of [-1, 1] as const) {
    const [cx, cy] = d.at(J.arm[s].fist).map(Math.round);
    const t = new Uint8ClampedArray((2 * R * S) * (2 * R * S) * 4);
    for (let y = 0; y < 2 * R * S; y++) for (let x = 0; x < 2 * R * S; x++) {
      const sx = cx - R + Math.floor(x / S);
      const sy = cy - R + Math.floor(y / S);
      const o = (y * 2 * R * S + x) * 4;
      const ok = sx >= 0 && sy >= 0 && sx < px.w && sy < px.h && px.d[(sy * px.w + sx) * 4 + 3];
      const k = (sy * px.w + sx) * 4;
      t[o] = ok ? px.d[k] : 30; t[o + 1] = ok ? px.d[k + 1] : 27; t[o + 2] = ok ? px.d[k + 2] : 38; t[o + 3] = 255;
    }
    tiles.push(t);
  }
}
const T = 2 * R * S;
const cols = 8;
const rows = Math.ceil(tiles.length / cols);
const W = cols * (T + 4);
const H = rows * (T + 4);
const out = new Uint8ClampedArray(W * H * 4).fill(60);
tiles.forEach((t, n) => {
  const ox = (n % cols) * (T + 4);
  const oy = Math.floor(n / cols) * (T + 4);
  for (let y = 0; y < T; y++) out.set(t.subarray(y * T * 4, (y + 1) * T * 4), ((oy + y) * W + ox) * 4);
});
fs.writeFileSync(process.argv[2], encodePng(W, H, Buffer.from(out.buffer)));
console.log('hands', PICKS.map(([w, i]) => `${w} ${i + 1}`).join(', '), '; each row: the right fist then the left, sides 0 to 3');
