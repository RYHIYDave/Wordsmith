// THE CENSOR PAINTED ANEW, HIS STILLS:  npx tsx tools/censor_anew_sheet.ts <out dir>
//   outline.png  one flat colour, eight sides, standing, gliding, in his cut and in his thrust, at one times, the Brawler beside him
//   look.png     today's above, him below, eight sides, four times;  look12.png  one of each, twelve times
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { makeHeroArt3 } from '../src/art/heroes3';
import { frameAt } from '../src/dev/action_f1_scene';
import { CENSOR2_CANVAS, CENSOR_STAND, sculptCensor2 } from '../src/art/censor2_sculpt';
import { CA_CANVAS, paintCa } from '../src/art/censor_anew';
import { CA_MOVES, frameOf } from '../src/art/censor_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const out = process.argv[2];
const SIDES = ['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL'] as const;
const BG = [92, 98, 112];
const sheet = (w: number, h: number): Px => { const p = new Px(w, h); for (let i = 0; i < w * h; i++) p.d.set([...BG, 255], i * 4); return p; };
/** `src`, its floor point (ax, ay), laid at (X, Y), `k` times; `flat`: in one colour. */
const lay = (to: Px, src: Px, ax: number, ay: number, X: number, Y: number, k: number, flat = false): void => {
  for (let y = 0; y < src.h * k; y++) for (let x = 0; x < src.w * k; x++) {
    const i = (Math.floor(y / k) * src.w + Math.floor(x / k)) * 4, a = src.d[i + 3] / 255, U = X + x - Math.round(ax * k), V = Y + y - Math.round(ay * k);
    if (!a || U < 0 || V < 0 || U >= to.w || V >= to.h || (flat && a < 0.9)) continue;
    const o = (V * to.w + U) * 4;
    for (let c = 0; c < 3; c++) to.d[o + c] = flat ? [236, 236, 240][c] : src.d[i + c] * a + to.d[o + c] * (1 - a);
  }
};
const save = (name: string, p: Px): void => writeFileSync(`${out}/${name}`, encodePng(p.w, p.h, Buffer.from(p.d.buffer)));
{
  const hero = makeHeroArt3().of('brawler' as never, {} as never) as never;
  const spr = frameAt(hero, 'front', 'stand', 0) as unknown as { px: Px; ax: number; ay: number };
  const rows = [['idle', 0], ['walk', 4], ['attack', 24], ['strike', 27]] as const, p = sheet(8 * 330, 4 * 290);
  rows.forEach(([m, i], r) => SIDES.forEach((s, c) => {
    lay(p, paintCa(frameOf(CA_MOVES[m], i), EIGHT_VIEW[s]).px, CA_CANVAS.ax, CA_CANVAS.ay, c * 330 + 150, r * 290 + 215, 1, true);
    lay(p, spr.px, spr.ax, spr.ay, c * 330 + 282, r * 290 + 225, 1, true);
  }));
  save('outline.png', p);
}
const old = (s: (typeof SIDES)[number]): Px => sculptCensor2(EIGHT_VIEW[s], CENSOR_STAND, 45, CENSOR2_CANVAS).px, now = (s: (typeof SIDES)[number]): Px => paintCa(frameOf(CA_MOVES.idle, 0), EIGHT_VIEW[s]).px;
{
  const w = 150, h = 205, p = sheet(w * 4 * 4, h * 4 * 4);
  SIDES.forEach((s, i) => {
    const X = ((i % 4) * w + w / 2) * 4, Y = (Math.floor(i / 4) * h + 178) * 4;
    lay(p, old(s), CENSOR2_CANVAS.ax, CENSOR2_CANVAS.ay, X, Y, 4);
    lay(p, now(s), CA_CANVAS.ax, CA_CANVAS.ay, X, Y + h * 8, 4);
  });
  save('look.png', p);
}
{
  const p = sheet(150 * 2 * 12, 205 * 12);
  lay(p, old('toward'), CENSOR2_CANVAS.ax, CENSOR2_CANVAS.ay, 75 * 12, 178 * 12, 12);
  lay(p, now('toward'), CA_CANVAS.ax, CA_CANVAS.ay, 225 * 12, 178 * 12, 12);
  save('look12.png', p);
}
