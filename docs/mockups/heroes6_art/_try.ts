import { writeFileSync } from 'node:fs';
import { Px } from '../../../src/engine/px';
import { png } from '../../../tools/king_png';
import { sculptBrawler } from '../../../src/dev/sculpt_classes';
import { sculptWarlock } from '../../../src/dev/sculpt_warlock';
import { sculptTinkerer } from '../../../src/dev/sculpt_tinkerer';

const t0 = Date.now();
const figs = [sculptBrawler('front'), sculptWarlock('front'), sculptTinkerer('front'), sculptBrawler('back')];
console.log('ms', Date.now() - t0, figs.map((f) => [f.px.w, f.px.h]));
const W = figs.reduce((a, f) => a + f.px.w, 0);
const H = Math.max(...figs.map((f) => f.px.h));
const out = new Px(W, H);
let x0 = 0;
for (const f of figs) {
  for (let y = 0; y < f.px.h; y++) {
    for (let x = 0; x < f.px.w; x++) {
      const i = (y * f.px.w + x) * 4;
      const j = (y * W + x0 + x) * 4;
      const a = f.px.d[i + 3] / 255;
      const bg = [42, 36, 54];
      for (let k = 0; k < 3; k++) out.d[j + k] = Math.round(f.px.d[i + k] * a + bg[k] * (1 - a));
      out.d[j + 3] = 255;
    }
  }
  x0 += f.px.w;
}
writeFileSync(process.argv[2], png(out));
