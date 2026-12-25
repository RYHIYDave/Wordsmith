// THE GUNSLINGER IS DECEMBER'S, PROVED: his films painted by the game's painter, from in front and from behind, raw, for tools/heroes6_spellslinger_proof.py to lay on December's sheet.
//   node --import tsx tools/heroes6_spellslinger_proof.ts <dir> idle|walk|run|tap|reload [wide]     (wide: on the wider canvas, as he is baked)
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { CANVAS3 } from '../src/art/skin';
import { FR, RELOAD_CANVAS, onCanvas, paintSl } from '../src/art/heroes6/spellslinger';
import type { Halo, Moment } from '../src/art/heroes6/spellslinger';
import { idleAt, reload2At, runAt, tap3At, walkAt } from '../src/art/heroes6/spellslinger_moves';
declare const process: { argv: string[] };
declare const Buffer: { from(b: ArrayBufferLike): Uint8Array };
const FILMS: Record<string, [number, (t: number) => Moment]> = { idle: [78, idleAt], walk: [30, walkAt], run: [14, runAt], tap: [47, tap3At], reload: [58, reload2At] };
const [dir, name, wide] = process.argv.slice(2), [n, at] = FILMS[name], W = wide === 'wide' || name === 'reload', cv = W ? RELOAD_CANVAS : CANVAS3;
mkdirSync(dir, { recursive: true });
onCanvas(W);
const halos: Record<string, Halo[][]> = { front: [], back: [] };
for (const [view, deg] of [['front', 0], ['back', 90]] as const) for (let i = 0; i < n; i++) {
  const f = paintSl(at(i * FR), deg);
  halos[view].push(f.halos);
  writeFileSync(`${dir}/${name}_${view}_${i}.raw`, Buffer.from(f.d.px.d.buffer));
}
writeFileSync(`${dir}/${name}.json`, JSON.stringify({ w: cv.w, h: cv.h, ax: cv.ax, ay: cv.ay, n, halos }));
console.log(`${name}: ${n} pictures, two sides`);
