// THE CENTIPEDE'S PICTURES, MADE OUTSIDE A BROWSER (art/centipede.ts): its frames as PNG, for its pictures and films (put together by
// tools/centipede_pictures.py). Nothing of the game imports it.
//   npx tsx tools/centipede_peek.ts <dir> <which> <i,...|all> [sides]
//     each frame of `which` (stand, attack) at `i` from each side (art/centipede.ts CP_SIDES), on its whole canvas, as
//     cp-<which>-<side>-<i>.png and its alpha beside it (cp-<which>-<side>-<i>.a.png); `knight-<v>.png`: the knight standing, for size.
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { CP_CANVAS, CP_STAND, CP_STRIKE, cpPainted } from '../src/art/centipede';
import { knight } from '../src/dev/king_scene';
import { png } from './king_png';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const [dir, which = 'stand', list = '0', sides = '0,1,2,3'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const save = (px: Px, name: string): void => {
  const a = new Px(px.w, px.h);
  for (let k = 0; k < px.d.length; k += 4) a.d.set([px.d[k + 3], px.d[k + 3], px.d[k + 3], 255], k);
  fs.writeFileSync(path.join(dir, `${name}.png`), png(px));
  fs.writeFileSync(path.join(dir, `${name}.a.png`), png(a));
};
const t0 = Date.now();
if (which === 'knight') {
  for (const v of ['front', 'back'] as const) {
    const k = knight(v);
    save(k.px, `knight-${v}`);
    fs.writeFileSync(path.join(dir, `knight-${v}.json`), JSON.stringify({ ax: k.ax, ay: k.ay }));
  }
} else {
  const n = which === 'attack' ? Math.round(CP_STRIKE.long * CP_STRIKE.fps) + 1 : CP_STAND.frames;
  const frames = list === 'all' ? Array.from({ length: n }, (_, i) => i) : list.split(',').map(Number);
  for (const v of sides.split(',').map(Number)) for (const i of frames) save(cpPainted(which, i, v).px, `cp-${which}-${v}-${i}`);
}
fs.writeFileSync(path.join(dir, 'canvas.json'), JSON.stringify(CP_CANVAS));
console.log(`painted in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
