// TODAY'S RANGER, cut out as the game has him (his feather hung as the game hangs it), for a page NOW | NEW:      npx tsx tools/first/ranger_now.ts <folder>
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../../src/engine/px';
import { FEATHER, Tails } from '../../src/engine/tails';
import { RANGER_TAILS } from '../../src/art/hero_ranger';
import { RANGER_ANEW } from '../../src/art/ranger_anew';
import { RANGER_CALM } from '../../src/art/ranger_calm';
import { paintRuMove } from '../../src/art/ranger_up_art';
import { RU_MOVES } from '../../src/art/ranger_up_moves';
import type { RuSide } from '../../src/art/ranger_up';
import { CANVAS3 } from '../../src/art/skin';
import { paintWithoutCanvas } from '../../tests/helpers';
import { pngOf } from '../ranger_anew_pics';
paintWithoutCanvas();
const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
RANGER_ANEW.on = RANGER_CALM.on = FEATHER.barbs = FEATHER.calm = true;
const feet: Record<string, [number, number]> = {};
const runs = Number(process.argv[3] ?? 9);
for (const [move, i, side] of [['rstand', 0, 'frontL'], ['rstand', 0, 'back'], ['rrun', runs, 'frontL']] as const) {
  const f = paintRuMove(RU_MOVES[move], i, side as RuSide), tails = new Tails(RANGER_TAILS), left = (side as string) === 'frontL' ? -1 : 1, out = new Px(CANVAS3.w, CANVAS3.h);
  for (let k = 0; k < 90; k++) tails.step(1 / 60, f.tails!.map((r) => ({ ...r, x: r.x / 2, y: r.y / 2 })), f.ax / 2, f.ay / 2, left, move === 'rrun' ? left * 2 * k : 0, move === 'rrun' ? k : 0);
  const lay = (over: boolean): void => {
    const buf = new Uint8ClampedArray(192 * 152 * 4);
    if (!tails.paint(buf, over)) return;
    for (let y = 0; y < 152; y++) for (let x = 0; x < 192; x++) { const s = (y * 192 + x) * 4, X = x + f.ax - 96, Y = y + f.ay - 112; if (buf[s + 3] && X >= 0 && Y >= 0 && X < out.w && Y < out.h) out.d.set([buf[s], buf[s + 1], buf[s + 2], 255], (Y * out.w + X) * 4); }
  };
  lay(false);
  for (let k = 0; k < f.px.d.length; k += 4) if (f.px.d[k + 3]) out.d.set(f.px.d.subarray(k, k + 4), k);
  lay(true);
  writeFileSync(`${dir}/now_${move}_${side}.png`, pngOf(out.w, out.h, out.d));
  feet[`now_${move}_${side}.png`] = [f.ax, f.ay];
}
writeFileSync(`${dir}/feet.json`, JSON.stringify(feet));
