// THE CENTIPEDE'S PICTURES, MADE OUTSIDE A BROWSER (art/centipede.ts): its frames as PNG, for its pictures and films (put together by
// tools/centipede_pictures.py). Nothing of the game imports it.
//   npx tsx tools/centipede_peek.ts <dir> <which> <i,...|all> [sides]
//     each frame of `which` (stand, walk, attack, reel, die, leap) at `i` from each side (art/centipede.ts CP_SIDES), on its whole canvas, as
//     cp-<which>-<side>-<i>.png and its alpha beside it (cp-<which>-<side>-<i>.a.png); `knight-<v>.png`: the knight standing, for size;
//     `meta`: meta.json, for each side where the target (the hero's shin) and its floor point are on the canvas and how far a length
//     forward goes on it, and for each list how far the rock is carried under it at each frame (its own lengths: groundOf).
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { CP_CANVAS, CP_LISTS, CP_SIDES, TARGET, bodyPainted, cpPainted, fpsOf, groundOf, standPose } from '../src/art/centipede';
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
} else if (which === 'meta') {
  const sides = CP_SIDES.map((S) => {
    const at = bodyPainted(standPose(0), S.turn).at;
    const o = at([0, 0, 0]);
    const f = at([1, 0, 0]);
    return { target: at(TARGET), foot: at([TARGET[0], TARGET[1], 0]), fwd: [f[0] - o[0], f[1] - o[1]] };
  });
  const ground: Record<string, number[]> = {};
  for (const L of CP_LISTS) {
    const w = L.name === 'idle' ? 'stand' : L.name;
    ground[w] = Array.from({ length: L.frames }, (_, i) => groundOf(w, i / fpsOf(w)));
  }
  const lists = Object.fromEntries(CP_LISTS.map((L) => [L.name === 'idle' ? 'stand' : L.name, { frames: L.frames, fps: L.fps }]));
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ sides, ground, lists }));
} else {
  const n = CP_LISTS.find((l) => l.name === (which === 'stand' ? 'idle' : which))!.frames;
  const frames = list === 'all' ? Array.from({ length: n }, (_, i) => i) : list.split(',').map(Number);
  for (const v of sides.split(',').map(Number)) for (const i of frames) save(cpPainted(which, i, v).px, `cp-${which}-${v}-${i}`);
}
fs.writeFileSync(path.join(dir, 'canvas.json'), JSON.stringify(CP_CANVAS));
console.log(`painted in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
