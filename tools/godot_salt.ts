// THE SALT FLAT baked for Godot (art/salt_flat.ts, art/salt_worm.ts; read by godot/scripts/salt.gd): godot/assets/salt/
//   layout.json, monsters.json   the floor's walk grid and what stands on it, as every floor's
//   sky.png, salt_<n>.png, pyramid.png, land.json   the sky, the patches of bare salt, the pyramid far off; where they lie
//   worm_<piece>.png, worm_<piece>_m.png, worm.json   the worm's pieces and what the water shows of each
//   npx tsx tools/godot_salt.ts [--sky] [--salt] [--data] [--worm [piece]]   (nothing given: all of it)
import fs from 'node:fs';
import { SKY, paintPyramid, paintSalt, paintSky, vn } from '../src/art/salt_flat';
import { Solid, arch, body, broken, crown, head, paint, thrown, way } from '../src/art/salt_worm';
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
  [0, 32, 21], [1, 20, 37], [2, 38, 36], [1, 50.5, 37.5], [0, 38, 50.5], [2, 53, 52], [1, 13, 60], [0, 30.5, 73], [2, 22, 78], [0, 60, 14], [2, 78, 21], [1, 68, 34], [1, 56, 71], [0, 74, 58], [2, 70, 76],
];
const SIZES: [number, number][] = [[760, 380], [560, 300], [900, 440]];

if (has('--sky')) {
  fs.writeFileSync(`${OUT}/sky.png`, encodePng(SKY.w, SKY.h, paintSky()));
  fs.writeFileSync(`${OUT}/pyramid.png`, encodePng(150, 70, paintPyramid(150, 70)));
}
if (has('--salt')) SIZES.forEach(([w, h], n) => fs.writeFileSync(`${OUT}/salt_${n}.png`, encodePng(w, h, paintSalt(w, h, 3 + n * 10))));

if (has('--worm')) {
  // (each piece's place: across the screen and toward the eye from the hero, tiles; `at`: the depth it stands at among the figures)
  const pieces: Record<string, { at: number; make: (o: Solid) => void }> = {
    burst: { at: 0.5, make: (o) => {
      const w = way([[4.3, 0.4, -2], [3.9, 0.4, 0], [3.8, 0.4, 2.6], [3.1, 0.5, 5.1]], [1, 0.1, 0]);
      body(o, w, () => 1.6, 0.3, 9, [[0.5, 0.1, 1.15], [0.72, -0.5, 0.95], [0.9, 0.3, 0.95]]);
      head(o, w, 1.72, [0, 0, 0, 0, 0], 0.4, 11);
      broken(o, 3.9, 0.4, 1.75, 11, 5, 1.4);
      thrown(o, 3.9, 0.4, 5.6, 7.6, 34, 8, [0, -30, 62]);
      crown(o, 3.9, 0.4, 1.8, 4.6, 6500, 4);
    } },
    open: { at: -6.2, make: (o) => {
      const w = way([[3.4, -6.4, -2], [3.6, -6.4, 0], [3.5, -6.3, 2.8], [2.7, -5.6, 5.2], [1.4, -4.2, 6.1], [0.3, -2.7, 5.6]], [0.7, -0.8, 0.8]);
      body(o, w, (k) => 1.6 + 0.1 * k, 0.3, 9, [[0.3, 0.2, 1], [0.5, 0.5, 1.15], [0.66, -0.3, 1.15], [0.84, 0.3, 1.05]]);
      head(o, w, 1.75, [1, 0.94, 1, 0.88, 1], 0.3, 11);
      broken(o, 3.6, -6.4, 1.75, 11, 5, 1.2);
    } },
  };
  const gate = (k: string, a0: number, b0: number, a1: number, b1: number, h: number, r: number, seed: number): void => {
    pieces[k] = { at: (b0 + b1) / 2, make: (o) => {
      body(o, arch(a0, b0, a1, b1, h), () => r, (seed * 0.37) % 1, seed, [[0.26, 0.15, 0.85 * r / 1.4], [0.45, -0.3, 1.15 * r / 1.4], [0.6, 0.35, 0.95 * r / 1.4], [0.76, 0, 0.8 * r / 1.4]]);
      broken(o, a0, b0, r * 1.06, 9, seed + 5);
      broken(o, a1, b1, r * 1.06, 9, seed + 6);
    } };
  };
  gate('gate1', 6.6, -5.6, 12.2, -4.0, 4.4, 1.42, 3);
  gate('gate2', -5.2, -7.6, -10.3, -6.4, 4.1, 1.28, 4);
  gate('gate3', -11.6, -5.2, -15.6, -2.4, 3.4, 1.12, 6);
  const one = args[args.indexOf('--worm') + 1];
  const file = `${OUT}/worm.json`;
  for (const [k, p] of Object.entries(pieces)) {
    if (args.includes('--worm') && one && !one.startsWith('--') && one !== k) continue;
    const o = new Solid();
    p.make(o);
    const a = paint(o), m = paint(o, true, false);
    fs.writeFileSync(`${OUT}/worm_${k}.png`, encodePng(a.w, a.h, a.d));
    fs.writeFileSync(`${OUT}/worm_${k}_m.png`, encodePng(m.w, m.h, m.d));
    fs.writeFileSync(`${file}.${k}`, JSON.stringify({ at: p.at, x: a.x, y: a.y, mx: m.x, my: m.y }));
    console.log(`${k}: ${a.w} x ${a.h}, in the water ${m.w} x ${m.h}; ${o.tris.length} pieces`);
  }
  const parts = Object.keys(pieces).filter((k) => fs.existsSync(`${file}.${k}`));
  fs.writeFileSync(file, JSON.stringify(Object.fromEntries(parts.map((k) => [k, JSON.parse(fs.readFileSync(`${file}.${k}`, 'utf8'))]))));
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
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({ far: FAR * 16, spots: SPOTS, patches: PATCHES, sizes: SIZES }));
  // (the game's own monsters standing in for the desert's: as they are laid on their own floors, set round each spot)
  const from = (f: string, k: string): Record<string, unknown> => {
    const list: Record<string, unknown>[] = JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).monsters.filter((m: Record<string, unknown>) => m.kind === k);
    const m = list.find((e) => !e.elite && !e.champion) ?? list[0];
    if (!m) throw new Error(`no ${k} on ${f}`);
    return { ...m, elite: false, champion: false, rarity: undefined };
  };
  const defs = Object.assign({}, ...['floor1', 'floor2', 'floor7', 'floor8', 'floor10'].map((f) => JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).defs));
  const KIND: Record<string, Record<string, unknown>> = { skeleton: from('floor1', 'skeleton'), archer: from('floor1', 'archer'), brute: from('floor1', 'brute'), scorpion: from('floor8', 'scorpion'), vulture: from('floor7', 'vulture'), dagger: from('floor10', 'dagger') };
  const PACK = ['skeleton', 'skeleton', 'brute', 'skeleton', 'dagger', 'scorpion', 'skeleton', 'archer', 'skeleton', 'dagger', 'skeleton', 'scorpion', 'brute', 'skeleton', 'archer', 'skeleton', 'dagger', 'skeleton', 'brute', 'vulture'];
  // (how many at each spot, and round which way on the screen, degrees from the right going down: from, to; how near and far, tiles)
  const COME: Record<string, [number, number, number, number, number]> = {
    flat: [20, -8, 62, 5.5, 12], horde: [20, 0, 360, 3.6, 9.5], warning: [20, 100, 330, 4.6, 10.5], burst: [12, 95, 215, 4.5, 11], open: [10, 30, 150, 6, 11],
  };
  const monsters: unknown[] = [];
  for (const [k, [n, a0, a1, near, far]] of Object.entries(COME)) {
    const [cx, cy] = SPOTS[k];
    for (let i = 0; i < n; i++) {
      const t = ((a0 + (a1 - a0) * ((i * 0.618 + 0.1) % 1)) * Math.PI) / 180;
      const r = near + (far - near) * ((i * 0.37 + 0.2 * vn(i, 0.5, 5)) % 1);
      // (across the screen and down it, to the floor's own x and y)
      const a = Math.cos(t) * r, b = Math.sin(t) * r * 1.25;
      const x = cx + (a + b) / Math.SQRT2, y = cy + (b - a) / Math.SQRT2;
      monsters.push({ ...KIND[PACK[i]], id: monsters.length + 1, x, y, packId: monsters.length + 1, state: 'chase', words: [], carries: [], half: [] });
    }
  }
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: SPOTS.flat[0], y: SPOTS.flat[1] }, monsters, defs }));
}
