// THE UNFINISHED MADE AGAIN, HIS LOOK (art/unfinished2_sculpt.ts): him standing from in front and from behind, and the Brawler
// standing from in front and from behind, each a picture of its own with its anchor, for tools/unfinished2_sheet.py to lay out.
// Nothing of the game imports it.
//   tsx tools/unfinished2_look.ts <out dir> [pose json]
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { makeHeroArt3 } from '../src/art/heroes3';
import { frameAt } from '../src/dev/action_f1_scene';
import { UF2_CANVAS, UF2_STYLE, sculptUnfinished2 } from '../src/art/unfinished2_sculpt';
import type { UfPose } from '../src/art/unfinished2_sculpt';
import { encodePng } from './png.mjs';
const png = (px: Px): Buffer => Buffer.from(encodePng(px.w, px.h, px.d));

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const [out = '/tmp/uf2', poseArg = '{}', styleArg = '{}'] = process.argv.slice(2);
Object.assign(UF2_STYLE, JSON.parse(styleArg));
mkdirSync(out, { recursive: true });
const pose = JSON.parse(poseArg) as Partial<UfPose>;
const C = UF2_CANVAS;
const info: Record<string, { ax: number; ay: number }> = {};
for (const view of ['front', 'rear'] as const) {
  const t0 = Date.now();
  const d = sculptUnfinished2(view, pose, 45, C);
  writeFileSync(`${out}/uf_${view}.png`, png(d.px));
  info[`uf_${view}`] = { ax: C.ax, ay: C.ay };
  console.log(view, Date.now() - t0, 'ms');
}
const BRAWLER = makeHeroArt3().of('brawler' as never, {} as never) as never;
for (const view of ['front', 'back'] as const) {
  const b = frameAt(BRAWLER, view, 'stand', 0) as { px: Px; ax: number; ay: number };
  writeFileSync(`${out}/brawler_${view}.png`, png(b.px));
  info[`brawler_${view}`] = { ax: b.ax, ay: b.ay };
}
writeFileSync(`${out}/info.json`, JSON.stringify(info));
console.log(out);
