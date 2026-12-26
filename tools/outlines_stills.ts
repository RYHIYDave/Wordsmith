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
/** (those whose own bakes hand back a coloured picture, or a clip of numbers: the list and the picture of it) */
type Pic = { px: { w: number; h: number; d: Uint8ClampedArray } };
const PX: Record<string, () => Promise<[(l: string, f: number, v: number) => Pic, readonly (readonly [string, number])[]]>> = {
  hound: async () => [(l, f, v) => city.drawTwo('hound', l, f, v), [['idle', 0], ['attack', 20]]],
  hush: async () => [(l, f, v) => dance.drawDance('shape', l, f, v), [['idle', 0], ['attack', 14]]],
  rime: async () => [(l, f, v) => dance.drawDance('rime', l, f, v), [['idle', 0], ['attack', 14]]],
  drowned: async () => [clip(two.ALL.drowned, two.LOOKS.drowned[0]), [['idle', 0], ['attack', 22]]],
  jackal: async () => [(l, f, v) => ({ px: sand.desertFrame('jackal', l, f, v) }), [['stand', 0], ['attack', 14]]],
  raider: async () => [(l, f, v) => ({ px: sand.desertFrame('raider', l, f, v) }), [['stand', 0], ['attack', 14]]],
  dunearcher: async () => [(l, f, v) => ({ px: sand.desertFrame('archer', l, f, v) }), [['stand', 0], ['attack', 14]]],
  grub: async () => [(l, f, v) => ({ px: sand.desertFrame('grub', l, f, v) }), [['stand', 0], ['attack', 14]]],
  giant: async () => [(l, f, v) => ({ px: sand.desertFrame('giant', l, f, v) }), [['stand', 0]]],
  canyonbat: async () => [(l, f, v) => ({ px: rock.canyonFrame('bat', l, f, v) }), [['stand', 0], ['attack', 14]]],
  breachfm: async () => [mob(figs.BREACH_FM), [['stand', 0], ['attack', 0.5]]],
  canyongolem: async () => [(l, f, v) => ({ px: rock.canyonFrame('golem', l, f, v) }), [['stand', 0]]],
  climber: async () => [mob(wall.CLIMBER), [['stand', 0], ['attack', 0.4]]],
  spawn: async () => [clip(two.ALL.spawn, two.LOOKS.spawn[0]), [['idle', 0], ['attack', 20]]],
};
const sand = await use('desert_looks'), rock = await use('canyon_looks'), old = await use('skin');
if (old.PARTED) old.PARTED.on = true;
const mobs = await use('new_mobs3'), wall = await use('wall_cultist'), figs = await use('diggers_breach_figs'), VIEWS = ['front', 'rear', 'frontL', 'rearL'];
const mob = (m: any) => (l: string, f: number, v: number): Pic => { const c = mobs.canvasOf(m), st = old.stage(VIEWS[v], c.ax, c.ay, c); return { px: mobs.paintMobOn(m, l, f, st).px }; };
const clip = (clips: any, pal: number[][]) => (l: string, f: number, v: number): Pic => { const p = clips[l].pic(f, v), d = new Uint8ClampedArray(p.w * p.h * 4); p.d.forEach((c: number, i: number) => d.set(pal[c], i * 4)); return { px: { w: p.w, h: p.h, d } }; };
const wants = (k: string): boolean => !who.length || who.includes(k);
const city = wants('hound') ? await use('city_two_small') : null, dance = wants('hush') || wants('rime') ? await use('dancers_small') : null, two = wants('drowned') || wants('spawn') ? await use('mountain2_all') : null;
fs.mkdirSync(dir, { recursive: true });
for (const k of who.length ? who.filter((q) => PX[q]) : Object.keys(PX)) {
  const [draw, at] = await PX[k]();
  let n = 0;
  for (const [l, f] of at) for (let v = 0; v < 4; v++, n++) {
    const { w, h, d } = draw(l, f, v).px;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const W = x1 - x0 + 1, H = y1 - y0 + 1, b = Buffer.alloc(W * H * 4);
    for (let y = 0; y < H; y++) b.set(d.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + W) * 4), y * W * 4);
    fs.writeFileSync(`${dir}/${k}_${n}.png`, encodePng(W, H, b));
  }
}
for (const k of who.length ? who.filter((q) => WHO[q]) : Object.keys(WHO)) {
  const [paint, pal, at] = await WHO[k]();
  let n = 0;
  for (const [m, t] of at) for (let v = 0; v < 4; v++, n++) {
    const p = paint(m, t, v), b = Buffer.alloc(p.w * p.h * 4);
    for (let q = 0; q < p.w * p.h; q++) b.set(pal[p.d[q]] as number[], q * 4);
    fs.writeFileSync(`${dir}/${k}_${n}.png`, encodePng(p.w, p.h, b));
  }
}
