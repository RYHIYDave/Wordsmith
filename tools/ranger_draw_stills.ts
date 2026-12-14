// THE RANGER'S POWER DRAW AS BAKED (src/art/ranger_power_draw.ts): stills, for a look. "walk<level><way>:t:side" (walk03: at his cheek, to his right), or a move of his.
//   node node_modules/tsx/dist/cli.mjs tools/ranger_draw_stills.ts <out.png> "hold:0.5:front,walk00:0.1:sideL,..." [scale]
import fs from 'node:fs';
import type { Px } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { ruSprite } from '../src/art/ranger_up_art';
import { RU_SNIPE_HOLD3, RU_SNIPE_LOOSE3, RU_SNIPE_START3 } from '../src/art/swap_moves_art';
import { drawWalks } from '../src/art/ranger_power_draw';
import type { RuSide } from '../src/art/ranger_up';
import { encodePng } from './png.mjs';

paintWithoutCanvas();
gameSwitches();
const MOVES: Record<string, unknown> = { start: RU_SNIPE_START3, hold: RU_SNIPE_HOLD3, loose: RU_SNIPE_LOOSE3 };
([0, 1] as const).forEach((lv) => drawWalks(lv).forEach((m, w) => (MOVES[`walk${lv}${w}`] = m)));
const out = process.argv[2];
const picks = (process.argv[3] ?? 'hold:0.5:front').split(',');
const S = Number(process.argv[4] ?? 2);
const cells = picks.map((p) => {
  const [m, t, side] = p.split(':');
  const s = ruSprite((MOVES as Record<string, never>)[m], Number(t), side as RuSide);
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
      d.set([c.px.d[j], c.px.d[j + 1], c.px.d[j + 2], 255], k);
    }
  }
});
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
console.log(`wrote ${out}: ${cells.length}`);
