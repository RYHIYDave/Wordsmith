// THE MAP OF THE CHAINED ONE'S SHORE: his hall alone, as large as the one he had (24 by 25 tiles), in the shape the game reads a floor in; one boss, as floor 3 has him.
//   npx tsx tools/shore_map.ts      writes godot/assets/shore/layout.json and monsters.json (from floor3v4's own, whatever is of the prison left out)
// AND THE WHOLE WAY TO HIM (`mooring`: src/art/shore_way.ts), his hall at its end where it is: godot/assets/mooring/. What stands in the way there is asked of the sculpture itself.
import fs from 'node:fs';
import { HALL, SHUT, inland } from '../src/art/ship_shore';
import { ROOMS, SIZE, WAYS, layMooring, stands } from '../src/art/shore_way';
import type { Layout } from '../src/art/solid/world';
import { h2 } from '../src/art/solid/shapes';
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

{
  const W = SIZE.w, H = SIZE.h, n = W * H, flat = (v: number): number[] => new Array(n).fill(v), walk = flat(0), tiles = flat(0);
  for (const [k, r] of Object.entries(ROOMS)) for (let j = r.y0; j < r.y1; j++) for (let i = r.x0; i < r.x1; i++) if (k === 'hall' || inland(i + 0.5, j + 0.5) > 0.7) walk[j * W + i] = 1;
  for (const w of WAYS) for (let k = 0; k + 1 < w.length; k++) { const [a, b] = w[k], [c, d] = w[k + 1], l = Math.hypot(c - a, d - b); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const u = Math.max(0, Math.min(1, ((i + 0.5 - a) * (c - a) + (j + 0.5 - b) * (d - b)) / (l * l))); if (Math.hypot(i + 0.5 - a - u * (c - a), j + 0.5 - b - u * (d - b)) < 1.7 && !(i < HALL.x1 && j >= HALL.y0 && j < HALL.y1)) walk[j * W + i] = 1; } }
  // (his gate is where it is in his hall alone: three tiles, and nothing beside them)
  for (let j = 24; j < 46; j++) for (let i = HALL.x1; i < HALL.x1 + 6; i++) walk[j * W + i] = j >= 33 && j < 36 ? 1 : 0;
  // (the sand goes as far as a phone ever sees from anywhere one can stand)
  const diag = new Map<number, [number, number]>();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (walk[j * W + i]) { const d = i - j, q = diag.get(d) ?? [1e9, -1e9]; diag.set(d, [Math.min(q[0], i + j), Math.max(q[1], i + j)]); }
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { let ok = false; for (let d = i - j - 23; d <= i - j + 23 && !ok; d++) { const q = diag.get(d); if (q && i + j > q[0] - 30 && i + j < q[1] + 26) for (let s = i + j - 26; s <= i + j + 30 && !ok; s++) if (((s + d) & 1) === 0) { const a = (s + d) / 2, b = (s - d) / 2; ok = a >= 0 && b >= 0 && a < W && b < H && walk[b * W + a] === 1; } } if (ok) tiles[j * W + i] = 1; }
  const base = { w: W, h: H, tiles, cut: flat(0), height: flat(0), stair: flat(0), walk, doors: [], rooms: [], props: [], stairs: [], ways: {} } as unknown as Layout;
  layMooring(base, false);
  // (a tile is shut where something stands on a good part of it; his own hall is as it was)
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if (walk[j * W + i] && !(i >= HALL.x0 && i < HALL.x1 + 6 && j >= HALL.y0 && j < HALL.y1)) { let k = 0; for (const a of [0.2, 0.5, 0.8]) for (const b of [0.2, 0.5, 0.8]) if (stands(i + a, j + b)) k++; if (k >= 2) walk[j * W + i] = 0; }
  // (only what one can come to from the first step)
  const start = { x: 43.5, y: 127.5, fx: 0, fy: -1 }, seen = new Uint8Array(n), q = [Math.floor(start.y) * W + Math.floor(start.x)]; seen[q[0]] = 1;
  for (let k = 0; k < q.length; k++) for (const o of [q[k] - 1, q[k] + 1, q[k] - W, q[k] + W]) if (walk[o] && !seen[o]) { seen[o] = 1; q.push(o); }
  const lost = walk.filter((v, k) => v && !seen[k]).length; walk.forEach((v, k) => { if (v && !seen[k]) walk[k] = 0; });
  const g = { ...gate, room: 4, tiles: [33, 34, 35].map((j) => j * W + HALL.x1), way: [33, 34, 35].map((j) => j * W + HALL.x1) };
  const rooms = Object.entries(ROOMS).map(([k, r], id) => ({ id, x: r.x0, y: r.y0, w: r.x1 - r.x0, h: r.y1 - r.y0, kind: k === 'hall' ? 'boss' : id === 0 ? 'start' : 'plain', path: id, name: r.name }));
  const V = { ...L, w: W, h: H, tiles, variant: flat(0), cut: flat(0), height: flat(0), walk, low: flat(0), stair: flat(0), step: tiles.map((t) => t * 15), open: tiles, start, rooms, doors: [g] };
  fs.mkdirSync('godot/assets/mooring', { recursive: true });
  fs.writeFileSync('godot/assets/mooring/layout.json', JSON.stringify(V));
  // WHO LIVES HERE: the four of godot/scripts/shorefolk/folk.gd (their numbers are read out of it), and two the game has: the ship's rat, the drowned man. As strong as this floor's own are.
  const folk = fs.readFileSync('godot/scripts/shorefolk/folk.gd', 'utf8'), own: Record<string, any> = JSON.parse('{' + [...folk.matchAll(/^\t("shore_\w+": \{.*\}),$/gm)].map((m) => m[1]).join(',') + '}');
  const base1 = { windup: 0.6, cooldown: 1.5, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99 }, defs: Record<string, any> = { ...M.defs };
  for (const [k, d] of Object.entries(own)) defs[k] = { kind: k, ...base1, ...d };
  for (const [k, f] of [['rat', 'floor12'], ['drowned', 'floor10v3']]) defs[k] = JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).defs[k];
  const plain = M.monsters.find((m: any) => m.kind === 'skeleton' && !m.elite && !m.champion && !m.words.length), life = plain.maxLife / M.defs.skeleton.life, dmg = plain.dmgMin / M.defs.skeleton.dmgMin, xp = plain.xp / M.defs.skeleton.xp;
  const PACKS: [string, number[][], number[]?][] = [
    ['rat', [[46.6, 121.4], [47.6, 122.2], [48.8, 121.8], [49.6, 120.6], [46.2, 120.2], [48.2, 122.9]]],
    ['shore_eel', [[37.4, 120.4], [40.2, 118.6], [36.4, 123.4], [42.6, 119.2], [39.4, 123.6]]],
    ['shore_gull', [[33.3, 98.4], [33.0, 93.4], [33.0, 88.6], [47.0, 93.4], [46.9, 88.5], [47.0, 98.4]], [130, 120, 128, 58, 50, 62]],
    ['drowned', [[43.2, 84.4], [38.6, 82.6], [41.6, 80.4], [36.6, 85.2]]],
    ['drowned', [[58.5, 78.5], [61.5, 83.5], [57.5, 84.5], [64.0, 79.0]]],
    ['drowned', [[69.0, 79.5], [71.5, 83.0], [67.5, 84.5], [73.0, 78.5]]],
    ['shore_eel', [[78.2, 63.6], [80.0, 66.4], [79.4, 61.0]]],
    ['shore_figurehead', [[72.6, 53.0], [76.2, 54.6], [80.0, 53.2]]],
    ['shore_eel', [[74.5, 43.0], [78.5, 40.5], [81.5, 44.5], [76.5, 47.0], [73.0, 39.5], [80.5, 48.0], [71.5, 45.0], [83.5, 41.5]]],
    ['shore_gull', [[86.0, 36.5], [87.5, 38.0], [86.5, 43.5], [88.0, 45.5], [81.5, 34.0], [83.0, 33.4], [73.5, 34.5], [75.5, 34.5]], [40, 44, 36, 38, 34, 36, 30, 30]],
    ['drowned', [[69.5, 38.0], [71.0, 36.5], [69.0, 41.0], [72.5, 38.5], [70.5, 43.0]]],
    ['shore_hulkback', [[85.6, 51.0]]],
  ];
  let id = 1;
  const all = PACKS.flatMap(([kind, at, up], packId) => at.map(([x, y], i) => {
    const d = defs[kind], a = h2(id, 3, 77) * 6.28; id++;
    return { ...plain, id: id - 1, kind, figure: kind, name: d.name, x, y, r: d.radius, fx: kind === 'shore_hulkback' ? 0 : Math.cos(a), fy: kind === 'shore_hulkback' ? 1 : Math.sin(a), life: Math.round(d.life * life), maxLife: Math.round(d.life * life), dmgMin: d.dmgMin * dmg, dmgMax: d.dmgMax * dmg, speed: d.speed, xp: Math.round(d.xp * xp), packId, words: [], half: [], carries: [],
      seed: h2(id, 5, 77), animT: 3 * h2(id, 6, 77), a1: kind === 'drowned' ? { under: 1 } : kind === 'rat' ? { look: -1, woke: 0 } : up ? { perch: up[i] } : null };
  }));
  fs.writeFileSync('godot/assets/mooring/monsters.json', JSON.stringify({ ...M, defs, monsters: [him, ...all] }));
  // (its recorded look: none, the painter's place stands in for it)
  fs.writeFileSync('godot/assets/looks/mooring.json', JSON.stringify({ ...JSON.parse(fs.readFileSync('godot/assets/looks/shore.json', 'utf8')), place: 'mooring', w: W, h: H }));
  console.log(`mooring: ${W} by ${H}, ${walk.filter(Boolean).length} tiles to walk on, ${tiles.filter(Boolean).length} painted, ${lost} not to be reached`);
  if (process.argv.includes('--show')) for (let j = 28; j < H - 12; j++) console.log(String(j).padStart(4) + ' ' + Array.from({ length: 66 }, (_, i) => (walk[j * W + i + 26] ? '.' : tiles[j * W + i + 26] ? (inland(i + 26.5, j + 0.5) < 0 ? '~' : ' ') : '-')).join(''));
}
