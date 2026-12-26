// THE MAP OF THE CHAINED ONE'S SHORE: his hall alone, as large as the one he had (24 by 25 tiles), in the shape the game reads a floor in; one boss, as floor 3 has him.
//   npx tsx tools/shore_map.ts      writes godot/assets/shore/layout.json and monsters.json (from floor3v4's own, whatever is of the prison left out)
import fs from 'node:fs';
import { HALL, SHUT } from '../src/art/ship_shore';
const from = JSON.parse(fs.readFileSync('godot/assets/floor3v4/layout.json', 'utf8')), W = 84, H = 84, n = W * H;
const flat = (v: number): number[] => new Array(n).fill(v), tiles = flat(0), walk = flat(0);
// (the sand goes as far as a phone ever sees from anywhere in the hall; he walks only in it)
for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if (i - j > -47 && i - j < 46 && i + j > 27 && i + j < 126) tiles[j * W + i] = 1;
for (let j = HALL.y0; j < HALL.y1; j++) for (let i = HALL.x0; i < HALL.x1; i++) if (!SHUT.some(([a, b, c, d]) => i >= a && i < c && j >= b && j < d)) walk[j * W + i] = 1;
// (the way in: a gap at the east, between the bow and the fallen mast's head; it is his gate, though nothing of it is seen)
for (let j = 33; j < 36; j++) for (let i = HALL.x1; i < HALL.x1 + 6; i++) walk[j * W + i] = 1;
const gate = { kind: 'bossgate', quiet: true, deep: 6.2, room: 0, alongX: false, near: true, a: 33, plane: HALL.x1, out: 1, tiles: [33, 34, 35].map((j) => j * W + HALL.x1), way: [33, 34, 35].map((j) => j * W + HALL.x1), piers: [], middle: { x: HALL.x1 + 0.5, y: 34.5 }, open: 1, want: 1 };
const mid = { x: (HALL.x0 + HALL.x1) / 2, y: (HALL.y0 + HALL.y1) / 2 }, room = { id: 0, x: HALL.x0, y: HALL.y0, w: HALL.x1 - HALL.x0, h: HALL.y1 - HALL.y0, kind: 'boss', path: 0 };
const L = { ...from, seed: 1, w: W, h: H, tiles, variant: flat(0), cut: flat(0), height: flat(0), walk, low: flat(0), stair: flat(0), step: tiles.map((t) => t * 15), open: tiles,
  title: { name: "The Last Mooring", level: from.title.level }, start: { x: HALL.x1 + 3.5, y: 34.5, fx: -1, fy: 0 }, boss: { x: mid.x + 0.5, y: mid.y }, body: null, rooms: [room],
  ways: { stair: null, stairs: [], way: null, gate: -1, shaft: null, exit: null }, props: [], levers: [], packs: [], furnace: null, arena: null, channels: [], doors: [gate], stairs: [], waypoint: null, hazards: [] };
fs.mkdirSync('godot/assets/shore', { recursive: true });
fs.writeFileSync('godot/assets/shore/layout.json', JSON.stringify(L));
const M = JSON.parse(fs.readFileSync('godot/assets/floor3v4/monsters.json', 'utf8')), him = M.monsters.find((m: any) => m.boss);
him.id = 0; him.x = mid.x + 1.4; him.y = mid.y - 0.9;
fs.writeFileSync('godot/assets/shore/monsters.json', JSON.stringify({ ...M, monsters: [him] }));
console.log(`shore: ${W} by ${H}, ${walk.filter(Boolean).length} tiles to walk on`);
