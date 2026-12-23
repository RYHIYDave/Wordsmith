// THE FLESHMANCER'S ENTRANCE, ITS MOMENTS LOOKED AT (src/art/fleshmancer_sewing.ts): npx tsx tools/fleshmancer_sewing_look.ts <dir> [times as big]
// Makes a picture of each to look at, and in <dir>/pics what check_fleshmancer_poses.gd puts in his hall (WS_FM_PICS).
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { SEW_CANVAS, SHOTS, paintShot } from '../src/art/fleshmancer_sewing';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const dir = process.argv[2];
const K = Number(process.argv[3] ?? 3);
mkdirSync(`${dir}/pics`, { recursive: true });
const info: Record<string, unknown> = { ax_side: SEW_CANVAS.ax, ax_sideL: SEW_CANVAS.w - SEW_CANVAS.ax, ay: SEW_CANVAS.ay };
for (const view of ['side', 'sideL'] as const) for (const [name, shot] of Object.entries(SHOTS)) {
  const { slab, figures } = paintShot(shot(view, 0.4), view);
  if (slab) writeFileSync(`${dir}/pics/${name}_${view}_slab.png`, Buffer.from(encodePng(slab.px.w, slab.px.h, slab.px.d)));
  writeFileSync(`${dir}/pics/${name}_${view}_fig.png`, Buffer.from(encodePng(figures.px.w, figures.px.h, figures.px.d)));
  info[`${name}_${view}`] = figures.lights;
  const { w, h } = figures.px;
  const out = new Px(w * K, h * K);
  for (let y = 0; y < h * K; y++) for (let x = 0; x < w * K; x++) {
    const i = (Math.floor(y / K) * w + Math.floor(x / K)) * 4;
    let c = [44, 36, 52];
    for (const p of [slab, figures]) if (p && p.px.d[i + 3] > 0) { const a = p.px.d[i + 3] / 255; c = c.map((v, j) => v * (1 - a) + p.px.d[i + j] * a); }
    out.d.set([...c, 255], (y * w * K + x) * 4);
  }
  writeFileSync(`${dir}/${name}_${view}.png`, Buffer.from(encodePng(out.w, out.h, out.d)));
}
writeFileSync(`${dir}/pics/info.json`, JSON.stringify(info));
