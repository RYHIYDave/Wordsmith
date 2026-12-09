// THE UNFINISHED MADE AGAIN, A LIST OF HIS AS PICTURES (art/unfinished2_moves.ts): each frame a picture of its own, and where his feet
// are, for tools/unfinished2_film.py to lay on the quarry and film. Nothing of the game imports it.
//   tsx tools/unfinished2_film.ts <list> <out dir> [front|rear] [from] [to]
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { UF2_CANVAS, UF2_LAST, sculptUnfinished2 } from '../src/art/unfinished2_sculpt';
import { UF2_LISTS } from '../src/art/unfinished2_moves';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const [name = 'tearFree', out = '/tmp/uf2f', view = 'front', from = '0', to = '9999'] = process.argv.slice(2);
const L = UF2_LISTS.find((l) => l.name === name);
if (!L) throw new Error(`no list ${name}`);
mkdirSync(out, { recursive: true });
const C = UF2_CANVAS;
const t0 = Date.now();
// (where his mark and his eye are in each picture, and how strong the fire in him: the game's lights about him, the bake's `parts`)
const meta: Record<string, number[]> = {};
for (let i = Number(from); i < Math.min(L.n, Number(to)); i++) {
  const pose = L.at(i);
  const d = sculptUnfinished2(view as 'front' | 'rear', pose, 45, C);
  writeFileSync(`${out}/${String(i).padStart(3, '0')}.png`, Buffer.from(encodePng(d.px.w, d.px.h, d.px.d)));
  const m = UF2_LAST.mark ? d.st.at(UF2_LAST.mark) : [-1, -1];
  const e = UF2_LAST.eye ? d.st.at(UF2_LAST.eye) : [-1, -1];
  meta[String(i)] = [m[0], m[1], e[0], e[1], pose.glow ?? 1, pose.gone ? 1 : 0];
}
writeFileSync(`${out}/meta_${from}.json`, JSON.stringify(meta));
writeFileSync(`${out}/info.json`, JSON.stringify({ name, fps: L.fps, n: L.n, ax: C.ax, ay: C.ay, w: C.w, h: C.h }));
console.log(name, L.n, 'frames', Date.now() - t0, 'ms');
