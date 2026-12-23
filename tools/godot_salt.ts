// THE SALT FLAT baked for Godot (art/salt_flat.ts, art/salt_worm.ts; read by godot/scripts/salt.gd): godot/assets/salt/
//   layout.json   the floor's walk grid (what stands on it, monsters.json: tools/godot_salt_packs.ts)
//   sky.bin, sky_inks.png, salt_<n>.png, pyramid.png, land.json   the sky, the patches of bare salt, the pyramid far off; where they lie
//   worm_<group>.bin, worm_<group>.json, worm_inks.png   the worm's frames and what the water shows of each (at half the grain)
//   worm_deep.bin   him under the mirror, straight, his head to the left
//   npx tsx tools/godot_salt.ts [--sky] [--salt] [--data] [--worm [group]] [--deep]   (nothing given: all of it)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { SKY, paintPyramid, paintSalt, paintSky } from '../src/art/salt_flat';
import { GROUPS, deep, frames } from '../src/art/salt_moves';
import { INKS, PXZ, RIM_A, Solid, paint } from '../src/art/salt_worm';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/salt';
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const all = args.length === 0;
const has = (k: string): boolean => all || args.includes(k);

/** The grid's side; the horizon stands at x + y = FAR, and he walks from NEAR on. */
const LAND = 96, FAR = 40, NEAR = 45;
const SPOTS: Record<string, [number, number]> = { flat: [26.5, 26.5], horde: [45, 45], warning: [23, 67], burst: [67, 23], open: [65, 65] };
/** The patches of bare salt: which picture, its middle (tiles). */
const PATCHES: [number, number, number][] = [
  [0, 36.5, 23.5], [1, 22, 37], [2, 37, 39.5], [1, 53, 44], [1, 45, 54.5], [0, 17, 66], [1, 34, 70], [0, 47, 9], [1, 61, 30.5], [2, 80, 26], [1, 60, 73], [1, 73.5, 64], [2, 78, 78],
];
const SIZES: [number, number][] = [[620, 300], [400, 200], [760, 360]];

if (has('--sky')) {
  fs.writeFileSync(`${OUT}/pyramid.png`, encodePng(150, 70, paintPyramid(150, 70)));
}
if (has('--salt')) SIZES.forEach(([w, h], n) => fs.writeFileSync(`${OUT}/salt_${n}.png`, encodePng(w, h, paintSalt(w, h, 3 + n * 10))));

// ONE BYTE A DOT: each picture's dots are places in a list of colours; raw, packed (deflate), read by salt_ink.gd
const pack = (name: string, w: number, h: number, d: Uint8Array): void => {
  const head = Buffer.alloc(8);
  head.writeUInt32LE(w, 0);
  head.writeUInt32LE(h, 4);
  fs.writeFileSync(`${OUT}/${name}.bin`, Buffer.concat([head, zlib.deflateSync(d, { level: 9 })]));
};
const listOf = (colours: readonly (readonly number[])[]): { at: Map<number, number>; row: Uint8Array } => {
  const row = new Uint8Array(256 * 4), at = new Map<number, number>();
  colours.forEach((c, i) => {
    row.set([c[0], c[1], c[2], c[3] ?? 255], (i + 1) * 4);
    const k = ((c[0] << 16) | (c[1] << 8) | c[2]) * 256 + (c[3] ?? 255);
    if (!at.has(k)) at.set(k, i + 1);
  });
  return { at, row };
};
const inks = (d: Uint8Array, L: ReturnType<typeof listOf>): Uint8Array => {
  const out = new Uint8Array(d.length / 4);
  for (let i = 0; i < out.length; i++) {
    if (d[i * 4 + 3] === 0) continue;
    const v = L.at.get(((d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]) * 256 + d[i * 4 + 3]);
    if (v === undefined) throw new Error('a colour that is not in the list');
    out[i] = v;
  }
  return out;
};
if (has('--sky')) {
  const d = paintSky(), seen = new Map<number, number[]>();
  for (let i = 0; i < d.length; i += 4) seen.set((d[i] << 16) | (d[i + 1] << 8) | d[i + 2], [d[i], d[i + 1], d[i + 2]]);
  const L = listOf([...seen.values()]);
  pack('sky', SKY.w, SKY.h, inks(d, L));
  fs.writeFileSync(`${OUT}/sky_inks.png`, encodePng(256, 1, L.row));
  console.log(`sky: ${seen.size} colours`);
}
if (has('--deep')) {
  const o = new Solid();
  deep(o);
  const p = paint(o, false, false, 1), L = listOf([...INKS.flat(), [255, 79, 138, RIM_A]]);
  pack('worm_deep', p.w, p.h, inks(p.d, L));
  console.log(`deep: ${p.w} x ${p.h}, his point at ${-p.x}, his middle ${Math.round(-p.y - 3 * PXZ)} down`);
}
if (has('--worm')) {
  const rows = INKS.flat(), L = listOf([...rows, [255, 79, 138, RIM_A]]);
  fs.writeFileSync(`${OUT}/worm_inks.png`, encodePng(256, 1, L.row));
  // (where each colour's family begins and ends in the list: the crystals and the fire are lit up by it)
  let n = 1;
  fs.writeFileSync(`${OUT}/worm_inks.json`, JSON.stringify(Object.fromEntries(['plate', 'flesh', 'inner', 'fire', 'rose', 'violet', 'salt', 'sky', 'drops', 'ink'].map((k, i) => { const e = [n, n + INKS[i].length - 1]; n += INKS[i].length; return [k, e]; }))));
  const one = args[args.indexOf('--worm') + 1] ?? '';
  for (const g of GROUPS) {
    if (!all && one && !one.startsWith('--') && one !== g) continue;
    const t0 = Date.now(), W = 2048, STRIP = 48, PAD = 4;
    type P = { list: string; m: boolean; w: number; h: number; x: number; y: number; d: Uint8Array; sx: number; sy: number };
    const pics: P[] = [];
    for (const f of frames(g)) {
      const o = new Solid();
      f.make(o);
      for (const m of g === 'broken' || g === 'maw' ? [false] : [false, true]) {
        const p = paint(o, m, !m && g !== 'broken' && g !== 'maw', m ? 0.5 : 1);
        pics.push({ list: f.list, m, w: p.w, h: p.h, x: p.x, y: p.y + ((g === 'broken' && /slab|bit/.test(f.list)) || g === 'maw' ? Math.round(20 * PXZ) : 0), d: inks(p.d, L), sx: 0, sy: 0 });
      }
    }
    // (each cut into strips STRIP wide, each strip to what is painted in it: an arch is mostly air. The water's have PAD dots of their
    // neighbours on either side, for its shiver to reach into; a list is [sheet x, y, width, height, place x, y] a strip, one after another)
    type Q = { d: Uint8Array; w: number; h: number; sx: number; sy: number };
    const strips: Q[] = [];
    const cut = new Map<P, [Q, number, number, number][]>();
    for (const p of pics) {
      const list: [Q, number, number, number][] = [];
      const pad = p.m ? PAD : 0, wide = p.m ? STRIP / 2 : STRIP;
      const from = Math.floor(p.x / wide) * wide;
      for (let X = from; X < p.x + p.w; X += wide) {
        let y0 = 1e9, y1 = -1, x0 = 1e9, x1 = -1;
        for (let y = 0; y < p.h; y++) for (let x = Math.max(0, X - p.x); x < Math.min(p.w, X - p.x + wide); x++) if (p.d[y * p.w + x]) (y0 = Math.min(y0, y)), (y1 = y), (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x));
        if (y1 < 0) continue;
        const w = x1 - x0 + 1 + 2 * pad, h = y1 - y0 + 1, d = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = x + x0 - pad; if (q >= 0 && q < p.w) d[y * w + x] = p.d[(y + y0) * p.w + q]; }
        const q: Q = { d, w, h, sx: 0, sy: 0 };
        strips.push(q);
        list.push([q, p.x + x0, p.y + y0, pad]);
      }
      cut.set(p, list);
    }
    let x = 0, y = 0, row = 0;
    for (const p of [...strips].sort((a, b) => b.h - a.h)) {
      if (x + p.w > W) (x = 0), (y += row + 1), (row = 0);
      p.sx = x; p.sy = y;
      x += p.w + 1;
      row = Math.max(row, p.h);
    }
    const H = y + row, sheet = new Uint8Array(W * H);
    if (H > 4096) throw new Error(`${g}: ${H} rows`);
    for (const p of strips) for (let j = 0; j < p.h; j++) sheet.set(p.d.subarray(j * p.w, (j + 1) * p.w), (p.sy + j) * W + p.sx);
    pack(`worm_${g}`, W, H, sheet);
    const lists: Record<string, number[][]> = {}, water: Record<string, number[][]> = {};
    for (const p of pics) ((p.m ? water : lists)[p.list] ??= []).push(cut.get(p)!.flatMap(([q, X, Y, pad]) => [q.sx + pad, q.sy, q.w - 2 * pad, q.h, X, Y]));
    fs.writeFileSync(`${OUT}/worm_${g}.json`, JSON.stringify({ lists, water }));
    console.log(`${g}: ${Object.entries(lists).map(([k, v]) => `${k} ${v.length}`).join(', ')}; ${((W * H) / 1e6).toFixed(1)} MB; ${Math.round((Date.now() - t0) / 1000)} s`);
  }
}
if (has('--data')) {
  const walk: number[] = [];
  for (let y = 0; y < LAND; y++) for (let x = 0; x < LAND; x++) walk.push(x > 1 && y > 1 && x < LAND - 2 && y < LAND - 2 && x + y >= NEAR ? 1 : 0);
  const zero = walk.map(() => 0);
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({
    depth: 7, seed: 1, w: LAND, h: LAND, title: { name: 'The Salt Flat', level: '' }, ways: null, body: null, tiles: walk.map(() => 1), variant: zero, cut: null, height: null, walk, low: zero,
    stair: null, step: null, open: walk, start: { x: SPOTS.flat[0], y: SPOTS.flat[1], fx: 0.7071, fy: 0.7071 }, boss: { x: SPOTS.open[0], y: SPOTS.open[1] },
    rooms: [{ id: 0, x: 2, y: 2, w: LAND - 4, h: LAND - 4, kind: 'start', path: 0 }], props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null,
  }));
  // (its packs are laid by tools/godot_salt_packs.ts: run it after this; how each waits is kept in this file)
  const waits = fs.existsSync(`${OUT}/land.json`) ? JSON.parse(fs.readFileSync(`${OUT}/land.json`, 'utf8')).waits : undefined;
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({ far: FAR * 16, spots: SPOTS, patches: PATCHES, sizes: SIZES, waits }));
}
