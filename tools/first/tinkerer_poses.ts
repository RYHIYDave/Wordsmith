// THE TINKERER'S POSES, cut out for the page of them (tinkerer_rows.py).   npx tsx tools/first/tinkerer_poses.ts <dir> <row=move:picture:side,...> ...     SHAPE=1: as black shapes
import fs from 'node:fs';
import { TF_CANVAS as C, paintTinkerer } from '../../src/art/first/tinkerer';
import type { TfSide } from '../../src/art/first/tinkerer';
import { shown } from '../../src/art/first/tinkerer_deeds';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [dir, ...rows] = process.argv.slice(2), P: Record<string, unknown[]> = {};
fs.mkdirSync(dir, { recursive: true });
for (const r of rows) {
  const [row, list] = r.split('=');
  P[row] = list.split(',').map((w) => {
    const [mv, i, side = 'frontL'] = w.split(':'), z = shown(mv)[Number(i)], p = paintTinkerer(z.s, side as TfSide, z.around).drawn.px;
    if (process.env.SHAPE) for (let k = 0; k < C.w * C.h; k++) if (p.d[k * 4 + 3]) p.d.set([14, 12, 22, 255], k * 4);
    let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (let k = 0; k < C.w * C.h; k++) if (p.d[k * 4 + 3]) { const x = k % C.w, y = Math.floor(k / C.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const ww = x1 - x0 + 1, hh = y1 - y0 + 1, b = Buffer.alloc(ww * hh * 4), file = `${mv}_${i}_${side}.png`;
    for (let y = 0; y < hh; y++) for (let x = 0; x < ww * 4; x++) b[y * ww * 4 + x] = p.d[((y + y0) * C.w + x0) * 4 + x];
    fs.writeFileSync(`${dir}/${file}`, encodePng(ww, hh, b));
    return { file, w: ww, h: hh, ax: C.ax - x0, ay: C.ay - y0 };
  });
}
fs.writeFileSync(`${dir}/poses.json`, JSON.stringify(P));
