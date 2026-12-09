// THE PRISON'S FLOORS OPENED UP (src/game/open_rooms.ts): each walled floor's measures as the game lays it, today's beside the opened
// one, over several seeds. The same measures as the Godot game's check (godot/scripts/check_open_rooms.gd, `--only=openrooms`):
//   hallway   the share of the ground that is hallway: floor outside every room, no more than 3 tiles across;
//   front     the share of the ground within 2 tiles of a wall that faces the eye (a wall tile with floor behind it, at -x or -y),
//             the wall ahead of it toward the eye (+x, +y or both);
//   room      the rooms' average size (tiles), cells and the lever's nook left out;
//   walk      the steps from where he comes in to the boss's point (where the stairs open), on the walk grid;
//   and the floor's monsters, packs and chests.
//   npx tsx tools/open_rooms_measure.ts [seeds, e.g. 1,2,3] [floors, e.g. 1,3,4,5] [--write godot/checks/openrooms_check.json]
// --write: each floor as laid for each seed, today's and opened (its tiles and walk grid run-length coded, its rooms, where he comes
// in, the boss's point, its chests and solid things, its monsters, its own pieces), for the Godot check to measure and walk over the
// several seeds (check_open_rooms.gd); the file is a check's own (`*_check.json`: never in the app, export_presets.cfg).
// The seeds 1, 100 and 200 are far enough apart that no two lay the same floor: a floor laid again from the next seed when it lacks
// a piece (floors 4 and 5) goes up by 7919 in the game's seed each time, which is one of the seed's own steps.
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';
import { Game } from '../src/game/game';
import { OPEN_ROOMS } from '../src/game/open_rooms';
import { LEVELS2 } from '../src/game/levels2';
import { LONGER } from '../src/game/longer_floors';
import { CELL_ROW } from '../src/game/cell_row_way';
import { T_FLOOR } from '../src/game/types';
import { keyGateSpots } from '../src/game/temple_door';
import { doorTiles } from '../src/game/doors';
import { writeFileSync } from 'node:fs';

declare const process: { argv: string[]; env: Record<string, string | undefined> };
paintWithoutCanvas();
gameSwitches();
// (the floors as the Godot game lays them: floor 1 remade, floors 2 to 5 longer)
LEVELS2.on = true;
for (const n of [3, 4, 5]) LONGER.floors[n] = true;
CELL_ROW.on = true;
const seeds = (process.argv[2] ?? '1,100,200').split(',').map(Number);
const floors = (process.argv[3] ?? '1,3,4,5').split(',').map(Number);
const writeAt = process.argv.indexOf('--write');
const written: Record<string, unknown>[] = [];
/** Run-length: [value, count, value, count, ...]. */
function runs(a: ArrayLike<number>): number[] {
  const out: number[] = [];
  for (let i = 0; i < a.length; ) {
    let j = i;
    while (j < a.length && a[j] === a[i]) j++;
    out.push(a[i], j - i);
    i = j;
  }
  return out;
}

export interface Measures {
  ground: number;
  hallway: number;
  front: number;
  room: number;
  rooms: number;
  walk: number;
  monsters: number;
  packs: number;
  chests: number;
  vaults: number;
  lairs: number;
}

/** The measures of a laid floor (tiles w*h, its rooms, where he comes in and the boss's point; its walk grid). */
export function measure(w: number, h: number, tiles: ArrayLike<number>, walk: ArrayLike<number>, rooms: { x: number; y: number; w: number; h: number; kind?: string }[], start: { x: number; y: number }, boss: { x: number; y: number }): Omit<Measures, 'monsters' | 'packs' | 'chests' | 'vaults' | 'lairs'> {
  const fl = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && tiles[y * w + x] === T_FLOOR;
  const run = (x: number, y: number, dx: number, dy: number): number => {
    let n = 0;
    for (let k = 1; fl(x + k * dx, y + k * dy); k++) n++;
    return n;
  };
  const inRoom = (x: number, y: number): boolean => rooms.some((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
  const front = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && !fl(x, y) && (fl(x - 1, y) || fl(x, y - 1));
  const why: Record<string, [number, number]> = {};
  let ground = 0;
  let hall = 0;
  let near = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!fl(x, y)) continue;
      ground++;
      const across = Math.min(1 + run(x, y, 1, 0) + run(x, y, -1, 0), 1 + run(x, y, 0, 1) + run(x, y, 0, -1));
      if (across <= 3 && !inRoom(x, y)) hall++;
      let f = false;
      for (let dy = 0; dy <= 2 && !f; dy++) for (let dx = 0; dx <= 2 && !f; dx++) if ((dx || dy) && front(x + dx, y + dy)) f = true;
      if (f) near++;
      if (process.env.WS_WHY) {
        const r = rooms.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
        const k = r ? String(r.kind) : across <= 3 ? 'hall' : 'gap';
        why[k] ??= [0, 0];
        why[k][0]++;
        if (f) why[k][1]++;
      }
    }
  }
  if (process.env.WS_WHY) console.log(Object.entries(why).map(([k, [n, c]]) => `${k} ${n} (${((100 * c) / n).toFixed(0)}% near)`).join(', '));
  const real = rooms.filter((r) => r.kind !== 'cell' && r.kind !== 'nook' && !(r.w <= 7 && r.h <= 7));
  // (the steps along the walk grid, four ways)
  const dist = new Int32Array(w * h).fill(-1);
  const sx = Math.floor(start.x);
  const sy = Math.floor(start.y);
  const q: number[] = [sy * w + sx];
  dist[sy * w + sx] = 0;
  for (let k = 0; k < q.length; k++) {
    const i = q[k];
    const x = i % w;
    const y = (i / w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx;
      const Y = y + dy;
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const j = Y * w + X;
      if (dist[j] >= 0 || !walk[j]) continue;
      dist[j] = dist[i] + 1;
      q.push(j);
    }
  }
  // (the boss's point may stand on a tile out of the walk grid: the nearest walked tile to it)
  let best = -1;
  for (let r = 0; r <= 3 && best < 0; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const X = Math.floor(boss.x) + dx;
        const Y = Math.floor(boss.y) + dy;
        if (X >= 0 && Y >= 0 && X < w && Y < h && dist[Y * w + X] >= 0 && (best < 0 || dist[Y * w + X] < best)) best = dist[Y * w + X];
      }
    }
  }
  return { ground, hallway: hall / ground, front: near / ground, room: real.reduce((s, r) => s + r.w * r.h, 0) / Math.max(1, real.length), rooms: real.length, walk: best };
}

function laid(depth: number, seed: number): Measures {
  const g = new Game('warrior', seed);
  g.depth = depth;
  g.enterDungeon();
  const L = g.level.floor;
  // (walked: the floor less what stands solid on it; the doors and gates as if open, the lever's gate among them)
  const solid = new Set(g.level.props.filter((p) => p.solid).map((p) => p.ty * L.w + p.tx));
  const walk = Array.from(L.tiles, (t, i) => (t === T_FLOOR && !solid.has(i) && !(L.cut && L.cut[i]) ? 1 : 0));
  const m = measure(L.w, L.h, L.tiles, walk, L.rooms.map((r) => ({ ...r, kind: r.nook ? 'nook' : r.kind })), { x: g.hero.x, y: g.hero.y }, L.boss);
  // (the floor's own pieces, each there: the lever's gate, the room that locks, the side crypt (floor 1), the Stoker's way and arena
  // (floor 3), the diggers' breach (floor 4), the temple's door and its keybearers' ground (floor 5); and the seed it was laid from)
  const has: string[] = [];
  if (L.rooms.some((r) => r.gated)) has.push('gate');
  if (L.rooms.some((r) => r.locks)) has.push('locks');
  if (L.levers?.length) has.push('lever');
  if (L.rooms.some((r) => r.sealed)) has.push('sealed');
  if (depth === 3) has.push(L.stokerWay ? 'stokerWay' : 'NO-stokerWay', g.level.arena ? 'arena' : 'NO-arena');
  if (depth === 4) has.push(L.breach ? 'breach' : 'NO-breach');
  if (depth === 5) has.push(g.level.temple ? 'temple' : 'NO-temple', keyGateSpots(g.level) ? 'keyGate' : 'NO-keyGate');
  if (process.env.WS_HAS) console.log(`  floor ${depth} seed ${seed} ${OPEN_ROOMS.on ? 'open' : 'today'}: ${has.join(' ')}; laid from ${L.seed}`);
  if (writeAt > 0) {
    // (walked: the walk grid, and every door's and gate's tiles as if open)
    const w2 = Array.from(g.level.walk, (v) => (v ? 1 : 0));
    // (the level's doors: the floor's, and those the level lays itself, the temple's door on floor 5 among them)
    for (const d of L.doors ?? []) for (const i of doorTiles(L, d)) w2[i] = 1;
    for (const d of g.level.doors ?? []) for (const i of doorTiles(L, d.spot)) w2[i] = 1;
    written.push({
      floor: depth, seed, open: OPEN_ROOMS.on, w: L.w, h: L.h, tiles: runs(L.tiles), walk: runs(w2),
      rooms: L.rooms.map((r) => [r.x, r.y, r.w, r.h, r.nook ? 'nook' : r.kind]),
      start: [g.hero.x, g.hero.y], boss: [L.boss.x, L.boss.y],
      props: g.level.props.filter((p) => p.kind === 'chest' || p.solid).map((p) => [p.tx, p.ty, p.kind, p.solid ? 1 : 0]),
      monsters: g.monsters.map((o) => [Math.round(o.x * 10) / 10, Math.round(o.y * 10) / 10]),
      levers: (L.levers ?? []).map((v) => [v.x, v.y]),
      has,
    });
  }
  return { ...m, monsters: g.monsters.length, packs: L.packs.length, chests: g.level.props.filter((p) => p.kind === 'chest').length, vaults: L.rooms.filter((r) => r.kind === 'treasure').length, lairs: L.rooms.filter((r) => r.kind === 'guardian').length };
}

const f = (v: number): string => (v < 1 ? (100 * v).toFixed(1) + '%' : v.toFixed(0));
const rows: string[] = [];
for (const depth of floors) {
  const sum: Record<string, Measures[]> = { today: [], open: [] };
  for (const seed of seeds) {
    // (WS_ONLY_OPEN=1: the opened floors alone, to choose a seed among them)
    for (const on of process.env.WS_ONLY_OPEN ? [true] : [false, true]) {
      OPEN_ROOMS.on = on;
      const m = laid(depth, seed);
      sum[on ? 'open' : 'today'].push(m);
      rows.push(`floor ${depth} seed ${seed} ${on ? 'open ' : 'today'}: ${Object.entries(m).map(([k, v]) => `${k} ${f(v)}`).join(', ')}`);
    }
  }
  const avg = (ms: Measures[], k: keyof Measures): number => ms.reduce((s, m) => s + m[k], 0) / ms.length;
  const keys: (keyof Measures)[] = ['hallway', 'front', 'room', 'walk', 'monsters', 'packs', 'chests', 'ground'];
  if (!sum.today.length) continue;
  rows.push(`FLOOR ${depth} (${seeds.length} seeds) ` + keys.map((k) => `${k} ${f(avg(sum.today, k))} -> ${f(avg(sum.open, k))}`).join(', '));
}
OPEN_ROOMS.on = false;
console.log(rows.join('\n'));
if (writeAt > 0) {
  writeFileSync(process.argv[writeAt + 1], JSON.stringify({ made: 'tools/open_rooms_measure.ts', seeds, floors: written }));
  console.log(`written: ${process.argv[writeAt + 1]} (${written.length} floors)`);
}
