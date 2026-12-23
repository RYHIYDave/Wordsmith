// The oasis town's small pictures (src/art/town_fx.ts) for the game, each a row of its frames, and how each of the four moves (its lists' hits,
// and how far a move carries it, tiles): node --import tsx tools/town_fx.ts      into godot/assets/townfolk: fx_<name>.png, fx.json, moves.json
import fs from 'node:fs';
import { TOWN_FX } from '../src/art/town_fx';
import { TOWN } from '../src/art/town_looks';
import { TILE3 } from '../src/art/desert_kit';
import { encodePng } from './png.mjs';

const dir = 'godot/assets/townfolk';
fs.mkdirSync(dir, { recursive: true });
const said: Record<string, unknown> = {};
for (const [name, F] of Object.entries(TOWN_FX)) {
  const o = new Uint8ClampedArray(F.w * F.frames * F.h * 4);
  for (let f = 0; f < F.frames; f++) { const p = F.paint(f); for (let y = 0; y < F.h; y++) o.set(p.d.subarray(y * F.w * 4, (y + 1) * F.w * 4), (y * F.w * F.frames + f * F.w) * 4); }
  fs.writeFileSync(`${dir}/fx_${name}.png`, encodePng(F.w * F.frames, F.h, o));
  said[name] = { w: F.w, h: F.h, ax: F.ax, ay: F.ay, frames: F.frames, loop: F.loop, step: F.step };
}
fs.writeFileSync(`${dir}/fx.json`, JSON.stringify(said));
const NAMES: Record<string, string> = { stand: 'idle', hurt: 'reel' };
const r3 = (v: number): number => Math.round((v / TILE3) * 1000) / 1000;
fs.writeFileSync(`${dir}/moves.json`, JSON.stringify(Object.fromEntries(Object.entries(TOWN).map(([k, K]) => [`town_${k}`, Object.fromEntries(Object.entries({ ...K.clips, ...K.more }).map(([m, c]) => [NAMES[m] ?? m, { n: c.frames, loop: !!c.loop, hit: c.hit ?? -1, carry: c.carry ? Array.from({ length: c.frames + 1 }, (_, f) => c.carry!(f).map(r3)) : [] }]))]))));
