// THE WANDS, ONE SHEET: him in the stance and at the shot from four sides, large, and one wand eight times enlarged:  THREAD=1 npx tsx tools/first/gunslinger_wands.ts <out folder>   (tools/first/gunslinger_wands.py lays it out)
import fs from 'node:fs';
import { paintWand } from '../../src/art/first/gunslinger';
import { GF_CANVAS as C } from '../../src/art/first/gunslinger_bones';
import { HERO } from './spellslinger_lists';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const dir = process.argv[2], BG = [96, 92, 104], [W, H, L, U] = [166, 124, 80, 102], SIDES = ['front', 'frontL', 'back', 'side'] as const;
const save = (n: string, w: number, h: number, k: number, lays: readonly { d: ArrayLike<number>; x: number; y: number }[]): void => { const b = Buffer.alloc(w * h * k * k * 4); for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const o = (y * w * k + x) * 4; BG.forEach((g, z) => (b[o + z] = g)); b[o + 3] = 255; for (const l of lays) { const sx = l.x + Math.floor(x / k), sy = l.y + Math.floor(y / k); if (sx < 0 || sy < 0 || sx >= C.w || sy >= C.h) continue; const i = (sy * C.w + sx) * 4, a = l.d[i + 3] / 255; for (let z = 0; z < 3; z++) b[o + z] = l.d[i + z] * a + b[o + z] * (1 - a); } } fs.writeFileSync(`${dir}/${n}.png`, encodePng(w * k, h * k, b)); };
const one = (n: string, list: string, i: number, side: (typeof SIDES)[number], l0 = L): void => { const l = HERO.lists[list], s = l.shot(side, i), o = l.over?.(side, i); save(n, W, H, 3, [{ d: s.d, x: C.ax - l0, y: C.ay - U }, ...(o ? [{ d: o.d, x: C.ax - l0, y: C.ay - U }] : [])]); };
SIDES.forEach((s) => { one(`stand_${s}`, 'stand', 10, s); one(`shot_${s}`, 'tap1', 8, s, s === 'side' ? 52 : L); one(`ring_${s}`, 'tap1', 9, s, s === 'side' ? 52 : L); });
[0, 1, 2, 3].forEach((k) => { one(`fire_${k}`, 'tap1', 8 + k, 'side', 32); one(`six_${k}`, 'tap6', 11 + k, 'side', 32); });
save('wand', 62, 26, 8, [{ d: paintWand().px.d, x: C.ax - 17, y: C.ay - 53 }]);
