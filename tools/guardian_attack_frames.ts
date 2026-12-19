// THE RED TROLL'S ATTACKS, FRAME BY FRAME, for their pictures (docs/art/ATTACK_STANDARD.md section 6): every frame of one list,
// from his four sides, on his own canvas, as the bake paints it; BARE=1 leaves every effect out (the bare film). For the swing,
// STRENGTH=1|2|3 (gdSwing). Written to a folder with meta.json, for docs/art/attacks/guardian/make_attack_pictures.py.
//   npx esbuild tools/guardian_attack_frames.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs
//   BARE=1 STRENGTH=1 node <tmp>.mjs <list> <folder>
import fs from 'node:fs';
import { BR_BARE, brPainted } from '../src/art/brute2_art';
import { GD_CLIPS, GD_STRENGTH, gdSwing, poseAt } from '../src/art/brute2_moves';
import { BR_SIDES } from '../src/art/brute2_art';
import { jointsOf, sculptBrute } from '../src/art/brute2_sculpt';
import { encodePng } from './png.mjs';

const list = process.argv[2];
const dir = process.argv[3];
BR_BARE.on = process.env.BARE === '1';
GD_STRENGTH.k = Number(process.env.STRENGTH ?? '1');
fs.mkdirSync(dir, { recursive: true });
const c = list === 'swing' ? gdSwing(GD_STRENGTH.k) : GD_CLIPS[list];
const n = c.loop ? Math.round(c.long * c.fps) : c.frames;
for (let v = 0; v < 4; v++) for (let i = 0; i < n; i++) {
  const px = brPainted(list, i, v, 'guard').px as unknown as { w: number; h: number; d: Uint8ClampedArray };
  fs.writeFileSync(`${dir}/s${v}_${String(i).padStart(2, '0')}.png`, encodePng(px.w, px.h, Buffer.from(px.d.buffer)));
}
// (where the middle of his eyes is drawn, each frame and side: for the sheets of his face)
// (and where each fist is drawn: for the sheets of his hands)
const eyes: number[][][] = [];
const fists: number[][][][] = [];
for (let v = 0; v < 4; v++) {
  eyes.push([]);
  fists.push([]);
  for (let i = 0; i < n; i++) {
    const q = poseAt(c, c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps));
    const d = sculptBrute('front', q, 45 + BR_SIDES[v].turn);
    const e = d.eyes.map((x) => d.at(x));
    eyes[v].push([(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2]);
    const J = jointsOf(q);
    fists[v].push([d.at(J.arm[-1].fist), d.at(J.arm[1].fist)]);
  }
}
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({ list, frames: n, fps: c.fps, strength: GD_STRENGTH.k, bare: BR_BARE.on, canvas: [380, 330], floor: [190, 230], eyes, fists }));
console.log(list, n, 'frames, strength', GD_STRENGTH.k, BR_BARE.on ? 'bare' : 'full');
