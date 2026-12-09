// THE UNFINISHED MADE AGAIN, WHAT HE THROWS AND SENDS ROLLING (his word, 8 Dec 2026: “Redo means redo, not reuse”): the hurled block,
// a slab cut out of the cliff's own stone, tumbling (an eighth of a turn a picture), then lying as cover; a boulder of the same stone
// rolling (an eighth of a turn a picture). Sculpted as he is (art/unfinished2_sculpt.ts: his rubble), lit and coloured as he is.
// Each picture a PNG of its own with its floor point, for tools/godot_bake_unfinished2_fx.py to lay on his effects' sheet.
//   tsx tools/unfinished2_fx_pics.ts <out dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { sculptUnfinished2 } from '../src/art/unfinished2_sculpt';
import type { Rubble } from '../src/art/unfinished2_sculpt';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const out = process.argv[2] ?? '/tmp/uf2fx';
mkdirSync(out, { recursive: true });
const C = { w: 160, h: 160, ax: 80, ay: 120 };
const info: Record<string, { ax: number; ay: number }> = {};
const shot = (name: string, rubble: Rubble[]): void => {
  const d = sculptUnfinished2('front', { gone: true, rimless: true, glow: 0, rubble }, 45, C);
  writeFileSync(`${out}/${name}.png`, Buffer.from(encodePng(d.px.w, d.px.h, d.px.d)));
  info[name] = { ax: C.ax, ay: C.ay };
};
/** The block: a tile across (its half 19 of his lengths), hung from 44 up as it flies (unfinished_marks.gd BLOCK_FLY_Z). */
const H = 19;
for (let k = 0; k < 8; k++) {
  shot(`block_fly${k}`, [{ c: [0, 0, 44], half: [H, H * 1.05, H * 0.95], axis: [0.35, 1, 0.15], deg: k * 45, kind: 'wall', seed: 41, yaw: 12, chamfer: [{ n: [0.3, 0.2, 1], d: H * 0.86 }, { n: [1, -1, 0.2], d: H * 1.2 }] }]);
}
// (lying where it came down, sunk a little into the terrace; then cracked through, about to crumble)
shot('block_lie', [{ c: [0, 0, H * 0.9], half: [H, H * 1.05, H * 0.95], axis: [0, 0, 1], deg: 0, kind: 'wall', seed: 41, yaw: 12, chamfer: [{ n: [0.3, 0.2, 1], d: H * 0.86 }, { n: [1, -1, 0.2], d: H * 1.2 }] }]);
shot('block_split', [
  { c: [-4, -6, H * 0.85], half: [H * 0.95, H * 0.55, H * 0.9], axis: [1, 0, 0], deg: -8, kind: 'wall', seed: 41, yaw: 12 },
  { c: [5, 12, H * 0.8], half: [H * 0.9, H * 0.45, H * 0.85], axis: [1, 0, 0], deg: 10, kind: 'wall', seed: 42, yaw: 18 },
  { c: [16, -14, 4], half: [5, 4, 4], axis: [0, 0, 1], deg: 30, kind: 'brk', seed: 43 },
]);
/** The boulder: round, rough, as big as a man is tall (its half 22), rolling along the floor's y: an eighth of a turn a picture. */
for (let k = 0; k < 8; k++) {
  shot(`boulder${k}`, [{ c: [0, 0, 22], half: [22, 21, 20], axis: [1, 0, 0], deg: k * 45, kind: 'raw', seed: 77, ball: true }]);
}
/**
 * (his word, 8 Dec 2026: “Give him so fucking oomph.”) CHUNKS OF THE TERRACE flung up out of the crater where he strikes, tumbling (an
 * eighth of a turn a picture): broken slabs of its pale stone, hung from 20 up (unfinished_marks.gd CHUNK_Z); and smaller bits.
 */
for (let k = 0; k < 8; k++) {
  shot(`chunk${k}`, [{ c: [0, 0, 20], half: [12, 9, 6], axis: [0.4, 1, 0.3], deg: k * 45, kind: 'brk', seed: 91, yaw: 20, chamfer: [{ n: [1, 0.6, 0.5], d: 9 }, { n: [-0.6, -1, 0.4], d: 8 }] }]);
  shot(`bit${k}`, [{ c: [0, 0, 20], half: [6, 5, 4], axis: [1, 0.3, 0.5], deg: k * 45, kind: 'brk', seed: 92, yaw: 40, chamfer: [{ n: [1, 1, 1], d: 6 }] }]);
}
writeFileSync(`${out}/info.json`, JSON.stringify(info));
console.log(Object.keys(info).length, 'pictures in', out);
