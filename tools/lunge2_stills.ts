// THE WARRIOR'S NEW LUNGE: STILLS (src/art/warrior_lunge2.ts), chosen moments from chosen sides, for a look.
//   node node_modules/tsx/dist/cli.mjs tools/lunge2_stills.ts <out.png> "couch:0.27:front,drive:0.05:side,..." [scale]
import fs from 'node:fs';
import type { Px } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { wuSprite } from '../src/art/warrior_up_art';
import { WU_REAR3 } from '../src/art/warrior_up_moves';
import { WU_COUCH3, WU_DRIVE3 } from '../src/art/warrior_lunge2';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';

paintWithoutCanvas();
gameSwitches();
const MOVES = { couch: WU_COUCH3, drive: WU_DRIVE3, rest: WU_REAR3 } as const;
const out = process.argv[2];
const picks = (process.argv[3] ?? 'rest:0:front,couch:0.3:front').split(',');
const S = Number(process.argv[4] ?? 2);
const cells = picks.map((p) => {
  const [m, t, side] = p.split(':');
  const s = wuSprite(MOVES[m as keyof typeof MOVES], Number(t), side as WuSide);
  const k = (s as { density?: number }).density ?? 1;
  return { px: paintingOf(s) as Px, ax: Math.round(s.ax * k), ay: Math.round(s.ay * k) };
});
const AX = Math.max(...cells.map((c) => c.ax));
const AY = Math.max(...cells.map((c) => c.ay));
const cw = Math.max(...cells.map((c) => c.px.w - c.ax)) + AX;
const ch = Math.max(...cells.map((c) => c.px.h - c.ay)) + AY;
const W = cw * cells.length * S;
const H = ch * S;
const d = new Uint8ClampedArray(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([0x1e, 0x1c, 0x2a, 255], i * 4);
cells.forEach((c, n) => {
  const ox = n * cw + AX - c.ax;
  const oy = AY - c.ay;
  for (let y = 0; y < c.px.h; y++) for (let x = 0; x < c.px.w; x++) {
    const j = (y * c.px.w + x) * 4;
    if (!c.px.d[j + 3]) continue;
    for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) {
      const k = (((oy + y) * S + a) * W + (ox + x) * S + b) * 4;
      d[k] = c.px.d[j];
      d[k + 1] = c.px.d[j + 1];
      d[k + 2] = c.px.d[j + 2];
      d[k + 3] = 255;
    }
  }
});
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
console.log(`wrote ${out}: ${cells.length}`);
