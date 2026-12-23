// THE FLOOD SPIRIT's solids and its water's grain baked for Godot (src/art/flood_solids.ts; read by godot/scripts/flood_spirit.gd):
// godot/assets/flood/solids.json.gz (each mesh: its dots, their ways out, their stuff, its corners), grain.png
//   npx tsx tools/godot_flood.ts [--only grain|solids]
import fs from 'node:fs';
import zlib from 'node:zlib';
import { FORE, SOLIDS, UPPER, WHEEL_R, grain, sculpt } from '../src/art/flood_solids';
import { HALL, from, way } from '../src/art/canyon_slot';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/flood';
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '';
if (only !== 'solids') fs.writeFileSync(`${OUT}/grain.png`, encodePng(256, 256, grain()));
// THE HALL'S FLOOR as the flood runs over it (floor.png): how far each place is from the rock, 32 to a tile, 128 the rock's foot; from
// 24 tiles left of its middle (the way in, which the flood comes down) to 16 right (the cleft it leaves by), 10 behind to 10 before, 10
// dots a tile
if (only !== 'solids') {
  const W = 400, H = 200, d = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const [x, y] = from(HALL.u - 24 + (i + 0.5) / 10, HALL.v - 10 + (j + 0.5) / 10);
    const v = Math.max(0, Math.min(255, Math.round(128 - way(x, y) * 32)));
    d.set([v, v, v, 255], (j * W + i) * 4);
  }
  fs.writeFileSync(`${OUT}/floor.png`, encodePng(W, H, d));
}
if (only !== 'grain') {
  // (packed as the game's other big data is, `.json.gz`, the one kind of loose file the release carries: each list its raw bytes in
  // base64, rounded finer than any dot shows so that it packs)
  const parts: Record<string, Record<string, string>> = {};
  const raw = (a: Float32Array | Uint32Array, k = 0): string => {
    if (k) a = a.map((v) => Math.round(v * k) / k) as Float32Array;
    return Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
  };
  for (const [k, s] of Object.entries(SOLIDS)) {
    const m = sculpt(s);
    parts[k] = { pos: raw(m.pos, 512), nor: raw(m.nor, 64), col: raw(m.col, 32), idx: raw(m.idx) };
    console.log(`${k}: ${m.pos.length / 3} dots, ${m.idx.length / 3} corners`);
  }
  const z = zlib.gzipSync(JSON.stringify({ fore: FORE, upper: UPPER, wheel: WHEEL_R, parts }), { level: 9 });
  fs.writeFileSync(`${OUT}/solids.json.gz`, z);
  console.log(`${(z.length / 1e6).toFixed(2)} MB`);
}
