// THE MAGE'S BEAM POSES AS BAKED (art/mage_up_art.ts: hold, holdStart, release; and her run with it, "beamrun"): stills, for a look.
//   node node_modules/tsx/dist/cli.mjs tools/mage_beam_stills.ts <out.png> "beam:0.2:front,..." [scale]
import fs from 'node:fs';
import type { Px } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { muSprite } from '../src/art/mage_up_art';
import { MU_MOVES } from '../src/art/mage_up_moves';
import { beamRun3 } from '../src/art/mage_beam_walk';
import { MU_WIND } from '../src/art/mage_up';
import type { MuSide } from '../src/art/mage_up';
import { encodePng } from './png.mjs';

paintWithoutCanvas();
gameSwitches();
// (her run with the beam pouring, art/mage_beam_walk.ts: "beamrun")
const MOVES: Record<string, unknown> = { ...MU_MOVES, beamrun: beamRun3() };
// (the beam's wind as the new Beam has it: --blow, as the bake paints her group aimed-mage)
if (process.argv.includes('--blow')) MU_WIND.blow = 1;
const out = process.argv[2];
const picks = (process.argv[3] ?? 'beam:0.2:front').split(',');
const S = Number(process.argv[4] ?? 2);
const cells = picks.map((p) => {
  const [m, t, side] = p.split(':');
  const s = muSprite((MOVES as Record<string, never>)[m], Number(t), side as MuSide);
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
