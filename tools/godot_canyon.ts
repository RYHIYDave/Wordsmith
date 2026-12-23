// THE SLOT CANYON baked for Godot (art/canyon_slot.ts; read by godot/scripts/canyon.gd): godot/assets/canyon/
//   rock_<k>.png     a piece of it: red the rock (x 20), green how light (x 21), blue how high (x 26), alpha a runnel's bed (8 to 255)
//   colours.png      what those come to, by day and in the rain
//   layout.json, monsters.json, land.json   the walk grid, what stands on it, the pieces and the sun's shafts
//   npx tsx tools/godot_canyon.ts [--only narrow|bottle|hall] [--data] [--spirit]   (nothing given: all of it)
import fs from 'node:fs';
import { HALL, LAND, ROW, SPOTS, TONES, clearAt, colours, dotAt, from, way } from '../src/art/canyon_slot';
import { VIEW as SPIRIT, LAMP, spirit } from '../src/art/flood_spirit';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/canyon';
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const all = args.length === 0;
/** The pieces painted: picture pixels round each spot. */
const VIEW = { w: 1664, h: 1024 };
/** (the hall's wider: the camera draws back there, for the spirit) */
const wide = (k: string): number => (k === 'hall' ? 2048 : VIEW.w);
const pieceOf = (at: readonly [number, number], w: number): { x: number; y: number } => ({ x: Math.round((at[0] - at[1]) * 32) - w / 2, y: Math.round((at[0] + at[1]) * 16) - VIEW.h / 2 - 60 });
for (const [k, at] of Object.entries(SPOTS)) {
  if (!(all || only === k)) continue;
  const t0 = Date.now();
  const W = wide(k);
  const o = pieceOf(at, W);
  const d = new Uint8Array(W * VIEW.h * 4);
  // (--rough: a dot in four, for a quick look)
  const G = args.includes('--rough') ? 2 : 1;
  for (let j = 0; j < VIEW.h; j++)
    for (let i = 0; i < W; i++) {
      if (i % G || j % G) {
        d.copyWithin((j * W + i) * 4, ((j - (j % G)) * W + i - (i % G)) * 4, ((j - (j % G)) * W + i - (i % G)) * 4 + 4);
        continue;
      }
      const c = dotAt(o.x + i, o.y + j);
      const q = (j * W + i) * 4;
      d[q] = c.row * 20; d[q + 1] = Math.round(c.tone * 21); d[q + 2] = Math.min(255, Math.round(c.z * 26)); d[q + 3] = 8 + Math.round(c.run * 247);
    }
  fs.writeFileSync(`${OUT}/rock_${k}.png`, encodePng(W, VIEW.h, d));
  console.log(`${k}: painted in ${Math.round((Date.now() - t0) / 1000)} s`);
}
if (all || args.includes('--spirit')) {
  fs.writeFileSync(`${OUT}/spirit.png`, encodePng(SPIRIT.w, SPIRIT.h, spirit()));
  console.log('the spirit: painted');
}
if (all || args.includes('--data')) {
  fs.writeFileSync(`${OUT}/colours.png`, encodePng(TONES * 2, ROW.rows, colours()));
  const { w, h } = LAND;
  const walk: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) walk.push(x > 1 && y > 1 && x < w - 2 && y < h - 2 && [[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.2], [0.5, 0.8]].every(([a, b]) => clearAt(x + a, y + b)) ? 1 : 0);
  const zero = walk.map(() => 0);
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({
    depth: 7, seed: 1, w, h, title: { name: 'The Slot Canyon', level: '' }, ways: null, body: null, tiles: walk, variant: zero, cut: null, height: null, walk, low: zero,
    stair: null, step: null, open: walk, start: { x: SPOTS.narrow[0], y: SPOTS.narrow[1], fx: 0.7071, fy: -0.7071 }, boss: { x: SPOTS.hall[0], y: SPOTS.hall[1] },
    rooms: [{ id: 0, x: 2, y: 2, w: w - 4, h: h - 4, kind: 'start', path: 0 }], props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null,
  }));
  // THE SUN'S SHAFTS: where each stands on the floor, how wide, how strong (tiles)
  const B = (u: number, v: number, r: number, k = 1): number[] => [...from(u, v), r, k];
  const beams = { narrow: [B(-10.6, 2.6, 0.95), B(-1.6, 0.5, 1.25), B(5.2, 0.9, 0.7), B(11.2, -5.0, 1.05)], bottle: [B(28, 0.2, 0.8), B(35, -3.0, 0.9), B(40.2, 1.0, 2.0), B(46.4, -0.6, 0.8)], hall: [B(69.4, 0.4, 0.9), B(HALL.u, HALL.v, 2.9, 1.2)] };
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({ w, h, view: VIEW, pieces: Object.fromEntries(Object.entries(SPOTS).map(([k, at]) => [k, pieceOf(at, wide(k))])), spots: SPOTS, beams, hall: { x: SPOTS.hall[0], y: SPOTS.hall[1], r: HALL.r }, spirit: { ax: SPIRIT.ax, ay: SPIRIT.ay, lamp: LAMP } }));
  // (the game's own monsters standing in for the canyon's: a stream of them down the way at each spot)
  const fromF = (f: string, k: string): Record<string, unknown> => {
    const ms: Record<string, unknown>[] = JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).monsters.filter((m: Record<string, unknown>) => m.kind === k);
    const m = ms.find((e) => !e.elite && !e.champion) ?? ms[0];
    return { ...m, elite: false, champion: false, rarity: undefined };
  };
  const defs = Object.assign({}, ...['floor1', 'floor2', 'floor7', 'floor8', 'floor10'].map((f) => JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).defs));
  const KIND: Record<string, Record<string, unknown>> = { skeleton: fromF('floor1', 'skeleton'), archer: fromF('floor1', 'archer'), brute: fromF('floor1', 'brute'), scorpion: fromF('floor8', 'scorpion'), dagger: fromF('floor10', 'dagger') };
  const PACK = ['skeleton', 'scorpion', 'brute', 'skeleton', 'dagger', 'scorpion', 'skeleton', 'archer', 'skeleton', 'dagger', 'skeleton', 'scorpion', 'brute', 'skeleton', 'archer', 'skeleton', 'dagger', 'skeleton', 'skeleton', 'scorpion'];
  const monsters: unknown[] = [];
  /** Set as thick as they come, `gap` apart, on the floor between u0 and u1. */
  const pour = (n: number, u0: number, u1: number, gap: number, keep: readonly [number, number], off: number, pack = PACK): void => {
    const put: [number, number][] = [];
    for (let i = 0; put.length < n && i < 20000; i++) {
      const a = (i * 0.7548776662) % 1, b = (i * 0.5698402909) % 1;
      const p = from(u0 + (u1 - u0) * a, -12 + 24 * b);
      if (way(p[0], p[1]) > -0.65 || !clearAt(p[0], p[1]) || Math.hypot(p[0] - keep[0], p[1] - keep[1]) < off) continue;
      if (put.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < gap)) continue;
      put.push(p);
      monsters.push({ ...KIND[pack[(put.length - 1) % pack.length]], id: monsters.length + 1, x: p[0], y: p[1], packId: monsters.length + 1, state: 'chase', words: [], carries: [], half: [] });
    }
  };
  // (no spitting in the narrow place: its picture is of the rock)
  const DRY = PACK.map((k) => (k === 'scorpion' ? 'dagger' : k));
  pour(16, 3.4, 12.6, 1.15, SPOTS.narrow, 3.2, DRY);
  pour(4, -11.5, -6, 1.3, SPOTS.narrow, 5, DRY);
  pour(20, 30, 47, 1.5, SPOTS.bottle, 3.2);
  pour(20, HALL.u - 8, HALL.u + 8, 1.45, SPOTS.hall, 4.2);
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: SPOTS.narrow[0], y: SPOTS.narrow[1] }, monsters, defs }));
  console.log(`data: ${walk.reduce((a, b) => a + b, 0)} tiles to walk on, ${monsters.length} monsters`);
}
