// PICTURES OF THE RANGER'S AND THE MAGE'S MOVES SIDE BY SIDE, in today's paint or in the paint of the other ten (src/art/ranger_calm.ts, src/art/mage_calm.ts), with his feather and her braids hung as the game hangs them.
//   node --import tsx tools/ranger_mage_strips.ts <dir> <now|new|bare> <who:name:side:pictures[:bow or staff]> ...
//     pictures: 0,3,6 of the list `name` (of his or her lists, new moves or art/swap_moves_art.ts), or big_in@3,big_1@8 out of several; each on a canvas of 256 x 224 with the floor point at 128, 152, 1:1   -> <dir>/<who>_<name>_<side>_<now|new|bare>.png   (bare: without feather or braids)
// Nothing of the game imports it.
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { FEATHER, Tails } from '../src/engine/tails';
import { RANGER_TAILS } from '../src/art/hero_ranger';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { RANGER_CALM } from '../src/art/ranger_calm';
import { paintRuMove } from '../src/art/ranger_up_art';
import { RU_MOVES } from '../src/art/ranger_up_moves';
import { RM_MOVES, paintRm } from '../src/art/ranger_moves_anew';
import { BOW_SKIN_OF } from '../src/art/bow_skins';
import { ANEW_TAILS, MAGE_ANEW } from '../src/art/mage_anew';
import { CALM_TAILS, MAGE_CALM } from '../src/art/mage_calm';
import { paintMuMove } from '../src/art/mage_up_art';
import { MU_MOVES } from '../src/art/mage_up_moves';
import { MM_MOVES } from '../src/art/mage_moves_anew';
import { mmFrame } from '../src/art/mage_moves_anew_art';
import { STAFF_SKIN_OF } from '../src/art/staff_skins';
import * as SWAP from '../src/art/swap_moves_art';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngOf } from './ranger_anew_pics';
paintWithoutCanvas();
declare const process: { argv: string[] };
const [dir, how, ...specs] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
RANGER_ANEW.on = MAGE_ANEW.on = FEATHER.barbs = true;
RANGER_CALM.on = MAGE_CALM.on = FEATHER.calm = how === 'new' || how === 'bare';
const W = 256, H = 224, AX = 128, AY = 152;
for (const spec of specs) {
  const [who, name, side, pics, skin] = spec.split(':'), him = who === 'ranger', n0 = pics.split(',').map((v) => (v.includes('@') ? [v.split('@')[0], Number(v.split('@')[1])] : [name, Number(v)]) as [string, number]), out = new Uint8ClampedArray(W * n0.length * H * 4);
  const left = side === 'frontL' || side === 'sideL' || side === 'backL' ? -1 : 1, tails = new Tails(him ? RANGER_TAILS : how === 'now' ? ANEW_TAILS : CALM_TAILS);
  const at = (list: string, i: number): any => {
    if (him) return list in RM_MOVES ? paintRm(list, i / 30, side as any, skin ? (BOW_SKIN_OF as any)[skin] : undefined) : paintRuMove((RU_MOVES as any)[list] ?? (SWAP as any)[list], i / (list.includes('run') ? 60 : 30), side as any, undefined, skin ? (BOW_SKIN_OF as any)[skin] : undefined);
    const st = skin === 'bare' ? null : skin ? (STAFF_SKIN_OF as any)[skin] : undefined;
    return list in MM_MOVES ? mmFrame(MM_MOVES[list], i / MM_MOVES[list].fps, side as any, st, !/^wave/.test(list)) : paintMuMove((MU_MOVES as any)[list] ?? (SWAP as any)[list], i / (list.includes('run') ? 60 : 30), side as any, undefined, st);
  };
  let last = -1, lastList = '';
  n0.forEach(([list, i], col) => {
    const f = at(list, i);
    const lay = (d: Uint8ClampedArray | Uint8Array, w: number, h: number, ax: number, ay: number, solid: boolean): void => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (y * w + x) * 4, X = x - ax + AX + col * W, Y = y - ay + AY; if (d[s + 3] && x - ax + AX >= 0 && x - ax + AX < W && Y >= 0 && Y < H) out.set([d[s], d[s + 1], d[s + 2], solid ? 255 : d[s + 3]], (Y * W * n0.length + X) * 4); } };
    if (how !== 'bare' && f.tails) {
      const going = /run/.test(list) ? left * 5 : 0;
      // (the tails are stepped through the pictures between, two steps a picture)
      const from = last < 0 ? i - (going ? 50 : 40) : list === lastList ? last : Math.max(-1, i - 3);
      for (let k = from + 1; k <= i; k++) { const g = k === i || k < 0 ? f : at(list, k); for (let z = 0; z < 2; z++) tails.step(1 / 60, g.tails.map((r: any) => ({ ...r, x: r.x / 2, y: r.y / 2 })), g.ax / 2, g.ay / 2, left, going, 0); }
      last = i; lastList = list;
      const buf = new Uint8ClampedArray(192 * 152 * 4);
      if (tails.paint(buf, false)) lay(buf, 192, 152, 96, 112, true);
      lay(f.px.d, f.px.w, f.px.h, f.ax, f.ay, false);
      const b2 = new Uint8ClampedArray(192 * 152 * 4);
      if (tails.paint(b2, true)) lay(b2, 192, 152, 96, 112, true);
    } else lay(f.px.d, f.px.w, f.px.h, f.ax, f.ay, false);
  });
  writeFileSync(`${dir}/${who}_${name}_${side}_${how}${skin ? '_' + skin : ''}.png`, pngOf(W * n0.length, H, out));
}
