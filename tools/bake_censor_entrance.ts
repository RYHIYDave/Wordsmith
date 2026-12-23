// THE CENSOR'S ENTRANCE, BAKED FOR GODOT (src/art/censor_scene.ts, censor_page.ts; played by godot/scripts/boss_cines/censor.gd): figures of
// their own, as the Queen's are (tools/bake_queen_entrance.ts): nothing of his fight's files is opened.
//   npx tsx tools/bake_censor_entrance.ts        (run again, the same bytes)
// Makes godot/assets/monsters/censor_entrance (him) and censor_entrance_props (the page, its writing, his bars, the stroke over his name).
// Then: godot --headless --path godot --import
// AS IT STANDS: HIS POSES, a picture each; the motion goes in their place.
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { brushOf, censorAt, CENSOR_STAND, sculptCensor2 } from '../src/art/censor2_sculpt';
import { INKS, bar, lit, page, stroke } from '../src/art/censor_page';
import type { Piece } from '../src/art/censor_page';
import { POSES, SCENE_CANVAS as C } from '../src/art/censor_scene';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const DIR = 'godot/assets/monsters';
type Pic = { px: Px; part: Record<string, unknown> };
const picOf = (p: Piece): Pic => {
  const s = toSprite({ px: p.px, lights: [] } as never, null as never, p.ax, p.ay) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number };
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights: [] } };
};
/** Each picture under the one before, on one sheet. */
function save(name: string, pics: Pic[], more: Record<string, unknown>, lists: [string, number[]][]): void {
  const w = Math.max(...pics.map((p) => p.px.w));
  const h = pics.reduce((a, p) => a + p.px.h, 0);
  if (w > 4096 || h > 4096) throw new Error(`${name}: ${w} x ${h}`);
  const px = new Px(w, h);
  let y = 0;
  const frames = pics.map((p, i) => {
    for (let r = 0; r < p.px.h; r++) px.d.set(p.px.d.subarray(r * p.px.w * 4, (r + 1) * p.px.w * 4), (y + r) * w * 4);
    y += p.px.h;
    return [0, 0, y - p.px.h, p.px.w, p.px.h, i];
  });
  writeFileSync(`${DIR}/${name}-0.png`, Buffer.from(encodePng(w, h, px.d)));
  const info = { [name]: { sides: 8, lists: lists.map(([n]) => ({ name: n, fps: 30 })) } };
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[1].length) : []));
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets: [`${name}-0.png`], frames, parts: pics.map((p) => p.part), lens, at: lists.flatMap(([, fr], li) => fr.flatMap((f, i) => [0, li, i, f])), info, ...more }));
  console.log(`${name}: ${pics.length} pictures, ${w} x ${h}, ${((w * h * 4) / 1e6).toFixed(1)} MB raw`);
}

/** THE INK RUNNING OFF THE BRUSH IN ROPES: from along its bristles, each drawn out thin and swelling to its drop, some still joined to the floor. */
function ropes(px: Px, from: readonly number[], to: readonly number[], floor: number): void {
  const N = 6;
  for (let k = 0; k < N; k++) {
    const u = 0.1 + (0.8 * k) / (N - 1);
    const x0 = from[0] + (to[0] - from[0]) * u;
    const y0 = from[1] + (to[1] - from[1]) * u + 3;
    const long = [70, 112, 200, 52, 150, 84][k];
    const wide = [2, 3, 4, 2, 3, 2][k];
    const end = Math.min(floor + 6 - k, y0 + long);
    for (let y = Math.round(y0); y <= end; y++) {
      const s = (y - y0) / Math.max(1, end - y0);
      const x = x0 + Math.sin(s * 5 + k * 1.7) * 1.8 * s;
      const half = (wide * (s < 0.1 ? 1.5 : 1 - 0.45 * Math.sin(Math.PI * s)) + (s > 0.94 ? 1.5 : 0)) / 2;
      for (let a = Math.floor(-half - 1); a <= Math.ceil(half + 1); a++) {
        const X = Math.round(x + a);
        const d = Math.abs(a) - half;
        if (d > 0.6 || X < 0 || y < 0 || X >= px.w || y >= px.h) continue;
        px.set(X, y, INKS[a <= -half + 0.8 ? 4 : a <= -half + 1.6 && k % 2 ? 5 : 0]);
      }
    }
  }
}
const him: Pic[] = [];
const lists: [string, number[]][] = [];
const tips: Record<string, number[]> = {};
for (const [name, P] of Object.entries(POSES)) {
  const d = sculptCensor2('front', P.pose, P.yaw, C);
  const B = brushOf({ ...CENSOR_STAND, ...P.pose });
  const base = censorAt(d, P.yaw, B.base);
  const tip = censorAt(d, P.yaw, B.tip);
  tips[name] = [Math.round(tip[0] - C.ax), Math.round(tip[1] - C.ay)];
  if (name === 'turn') ropes(d.px, base, tip, C.ay);
  him.push(picOf({ px: d.px, ax: C.ax, ay: C.ay }));
  lists.push([name, [him.length - 1]]);
}
lists.unshift(['idle', [0]]);
save('censor_entrance', him, { tips }, lists);
console.log(JSON.stringify(tips));
const props = [page(), ...[4, 5, 6].map(lit), ...[4, 5, 6].map(bar), stroke(0.62)];
save('censor_entrance_props', props.map(picOf), { pics: { page: [0], lit: [1, 2, 3], bar: [4, 5, 6], stroke: [7] } }, []);
