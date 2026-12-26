// THE PICKED ONES' STILLS, one dot a dot, for laying before beside after (docs/audit/2026-12-26/outlines-out): node --import tsx tools/outlines_stills.ts <out dir> [who ...]
// Writes <who>_<n>.png, <n> a moment and a side; WS_SRC another tree's src (the painter as it was).
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
const src = path.resolve(process.env.WS_SRC ?? 'src'), use = (f: string) => import(`${src}/art/${f}.ts`);
const [dir, ...who] = process.argv.slice(2);
const { PALETTE } = await use('dead_solid'), { CITY_PALETTE } = await use('city_picked'), { CULT_PALETTE } = await use('cult_picked');
const WHO: Record<string, () => Promise<[(m: string, t: number, v: number) => { w: number; h: number; x: number; y: number; d: Uint8Array }, readonly (readonly number[])[], readonly (readonly [string, number])[]]>> = {
  champion: async () => [(await use('champion_picked')).paintChampion, PALETTE, [['stand', 0], ['attack', 0.6]]],
  golem: async () => [(await use('golem_picked')).paintGolem, PALETTE, [['stand', 0], ['attack', 0.7]]],
  firepot: async () => [(await use('firepot_picked')).paintFirepot, CULT_PALETTE, [['stand', 0.3], ['walk', 0.25]]],
  minifm: async () => [(await use('minifm_picked')).paintMini, CULT_PALETTE, [['stand', 0.3], ['attack', 0.6]]],
  orderly: async () => [(await use('orderly_picked')).paintOrderly, CITY_PALETTE, [['stand', 0], ['attack', 0.7]]],
  bookwarden: async () => [(await use('bookwarden_picked')).paintWarden, CITY_PALETTE, [['stand', 0], ['attack', 0.7]]],
  xbow: async () => [(await use('xbow_picked')).paintCrossbowman, CITY_PALETTE, [['stand', 0], ['walk', 0.25]]],
};
fs.mkdirSync(dir, { recursive: true });
for (const k of who.length ? who : Object.keys(WHO)) {
  const [paint, pal, at] = await WHO[k]();
  let n = 0;
  for (const [m, t] of at) for (let v = 0; v < 4; v++, n++) {
    const p = paint(m, t, v), b = Buffer.alloc(p.w * p.h * 4);
    for (let q = 0; q < p.w * p.h; q++) b.set(pal[p.d[q]] as number[], q * 4);
    fs.writeFileSync(`${dir}/${k}_${n}.png`, encodePng(p.w, p.h, b));
  }
}
