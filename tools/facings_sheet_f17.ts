// FLOORS 17 TO 20 FROM EVERY SIDE (art Monsters 9; docs/art/facings.md): a sheet of each figure's sides, standing and mid-attack,
// at the game's size and at 3x, in node (the figures are sculpted: every pixel worked out here). Each row one moment; each column
// one side, in the game's order (4: front, back, frontL, backL; 8: art/sides.ts EIGHT_ORDER).
//   node node_modules/tsx/dist/cli.mjs tools/facings_sheet_f17.ts <figure>[,<figure>...] [out folder]
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { encodePng } from './png.mjs';
import { F17_FIGS } from './facings_f17_figs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const want = (process.argv[2] ?? Object.keys(F17_FIGS).join(',')).split(',').filter(Boolean);
const out = path.resolve(process.argv[3] ?? 'docs/mockups/facings/f17-20');
fs.mkdirSync(out, { recursive: true });

const BG = [24, 22, 34];
const BG2 = [34, 31, 46];

function sheet(cells: Px[][], scale: number): { w: number; h: number; d: Uint8ClampedArray } {
  // (each cell cut to what of the row is painted, so the sheet is tight)
  const rows = cells.length;
  const cols = Math.max(...cells.map((r) => r.length));
  const boxes = cells.map((r) => {
    let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
    for (const p of r) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x0: x0 - 4, y0: y0 - 4, x1: x1 + 4, y1: y1 + 4 };
  });
  const cw = Math.max(...boxes.map((b) => b.x1 - b.x0 + 1));
  const ch = boxes.map((b) => b.y1 - b.y0 + 1);
  const W = cols * cw * scale;
  const H = ch.reduce((a, b) => a + b, 0) * scale;
  const d = new Uint8ClampedArray(W * H * 4);
  let oy = 0;
  for (let r = 0; r < rows; r++) {
    const b = boxes[r];
    for (let c = 0; c < cols; c++) {
      const p = cells[r][c];
      const bg = (r + c) % 2 ? BG : BG2;
      for (let y = 0; y < ch[r] * scale; y++) for (let x = 0; x < cw * scale; x++) {
        const X = c * cw * scale + x;
        const Y = oy * scale + y;
        const k = (Y * W + X) * 4;
        const sx = b.x0 + Math.floor(x / scale);
        const sy = b.y0 + Math.floor(y / scale);
        let col = bg;
        let a = 0;
        if (p && sx >= 0 && sy >= 0 && sx < p.w && sy < p.h) {
          const i = (sy * p.w + sx) * 4;
          a = p.d[i + 3] / 255;
          col = [p.d[i] * a + bg[0] * (1 - a), p.d[i + 1] * a + bg[1] * (1 - a), p.d[i + 2] * a + bg[2] * (1 - a)];
        }
        d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255;
      }
    }
    oy += ch[r];
  }
  return { w: W, h: H, d };
}

for (const name of want) {
  const fig = F17_FIGS[name];
  if (!fig) throw new Error(`no figure ${name}`);
  const t0 = Date.now();
  const cells = fig.moments.map((m) => fig.sides.map((side) => fig.paint(m.move, m.t, side)));
  for (const scale of [1, 3]) {
    const s = sheet(cells, scale);
    fs.writeFileSync(path.join(out, `${name}${scale === 1 ? '' : '_3x'}.png`), encodePng(s.w, s.h, s.d));
  }
  console.log(`${name}: ${fig.sides.length} sides, ${fig.moments.length} moments (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
