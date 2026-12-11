// A FLOOR LAID NEW ON EACH VISIT (godot/scripts/new_floor.gd; docs/design/floor_each_visit.md): which seeds lay a floor as fit to
// play as today's. Each seed's floor laid by the game's own map-maker with the switches the Godot game lays it with (the caller's
// WS_* switches, as tools/godot_export.ts takes them: tools/godot_new_floors.mjs gives them), and held against today's floor's files
// (godot/assets/<base>/layout.json and monsters.json):
//   THE SAME PIECES: the same set rooms (the lever's gate and its nook, the room that locks, the Stoker's way, the temple, the cell
//     row, the diggers' breach), the same kinds of doors and gates, as many levers, the boss, the furnace and the Stoker's arena, the
//     temple's door, the fallen wordsmith, the waypoint, the stairwell's places, floor 1's gate up to the town;
//   ITS SIZE AND FIGHTS: the ground he may walk on within a fifth of today's, the monsters within a seventh, chests no fewer than
//     today's less one;
//   EVERYTHING REACHED from where he comes in, every door and gate as if open: every chest, every lever, the boss's point, the
//     waypoint, the fallen wordsmith, the stairwell's places.
//   A floor of its own: not today's tiles.
//   npx tsx tools/new_floor_screen.ts <floor> <base> <seeds, e.g. 1,2,3>    (one line of JSON a seed)
import { readFileSync } from 'node:fs';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';
import { Game } from '../src/game/game';
import { doorTiles, doorWay } from '../src/game/doors';
import { prisonDoorTiles } from '../src/game/prison_way';

declare const process: { argv: string[]; env: Record<string, string | undefined> };
paintWithoutCanvas();
gameSwitches();
const depth = Number(process.argv[2]);
const base = process.argv[3];
const seeds = process.argv[4].split(',').map(Number);
const today = JSON.parse(readFileSync(`godot/assets/${base}/layout.json`, 'utf8'));
const todayMon = JSON.parse(readFileSync(`godot/assets/${base}/monsters.json`, 'utf8')).monsters as { boss?: boolean }[];

type Sig = Record<string, unknown>;
const FLAGS = ['gated', 'nook', 'locks', 'stoker', 'temple', 'row', 'breach'];
/** The floor's pieces, as its layout file has them. */
function pieces(L: Record<string, any>): Sig {
  const flags: Record<string, number> = {};
  for (const r of L.rooms) for (const f of FLAGS) if (r[f]) flags[f] = (flags[f] ?? 0) + 1;
  const doors: Record<string, number> = {};
  for (const d of L.doors) doors[d.kind] = (doors[d.kind] ?? 0) + 1;
  // (a door's count may differ with the rooms; which kinds there are may not, nor the boss's gate)
  const kinds = Object.keys(doors).sort();
  const ways = L.ways ? Object.keys(L.ways).filter((k) => L.ways[k] !== null && !(Array.isArray(L.ways[k]) && L.ways[k].length === 0) && L.ways[k] !== -1).sort() : [];
  return {
    flags: Object.keys(flags).sort(), kinds, bossgates: doors.bossgate ?? 0, levers: (L.levers ?? []).length, boss: !!L.boss,
    furnace: !!L.furnace, arena: !!L.arena, temple: !!L.temple, body: !!L.body, waypoint: !!L.waypoint, stairs: (L.stairs ?? []).length > 0,
    cellRow: !!L.cellRow, breach: !!L.breach, ways,
  };
}

const todaySig = pieces(today);
const groundOf = (walk: ArrayLike<number>): number => { let n = 0; for (let i = 0; i < walk.length; i++) if (walk[i]) n++; return n; };
const todayGround = groundOf(today.walk);
const todayMonsters = todayMon.filter((m) => !m.boss).length;
const todayChests = today.props.filter((p: { kind: string }) => p.kind === 'chest').length;
let todayHash = 0;
for (const t of today.tiles) todayHash = (Math.imul(todayHash, 31) + t) | 0;

for (const seed of seeds) {
  const game = new Game('warrior', seed);
  game.depth = depth;
  game.enterDungeon();
  const level = game.level;
  const F = level.floor;
  const w = F.w;
  // (the layout as the exporter writes it, the parts held here)
  const ways = level.ways ? (structuredClone(level.ways) as unknown as Record<string, any>) : null;
  if (ways?.exit) ways.exit.tiles = prisonDoorTiles(F, level.ways!.exit!);
  if (ways?.cave) ways.cave.tiles = doorTiles(F, level.ways!.cave!.spot);
  const L = {
    rooms: F.rooms.map((r) => ({ ...(r as object) })), doors: level.doors.map((d) => ({ kind: d.spot.kind, way: doorWay(F, d.spot) })),
    levers: (F.levers ?? []).map((l) => ({ ...l })), boss: F.boss, furnace: level.furnace ?? null, arena: level.arena ?? null, temple: level.temple ?? null,
    body: level.body ?? null, waypoint: level.ways?.way ?? null, stairs: level.ways?.stairs ?? [], cellRow: F.cellRow ?? null, breach: F.breach ?? null, ways,
  } as Record<string, any>;
  const sig = pieces(L);
  const why: string[] = [];
  for (const k of Object.keys(todaySig)) if (JSON.stringify(sig[k]) !== JSON.stringify(todaySig[k])) why.push(`${k}: ${JSON.stringify(sig[k])} (today ${JSON.stringify(todaySig[k])})`);
  // (where he may walk, every door and gate open, the ways out too)
  const walk = Uint8Array.from(level.walk);
  for (const d of L.doors) for (const i of d.way) walk[i] = 1;
  for (const k of ['exit', 'cave']) for (const i of (ways?.[k]?.tiles ?? []) as number[]) walk[i] = 1;
  const ground = groundOf(level.walk);
  const monsters = game.monsters.filter((m) => !m.boss).length;
  const chests = level.props.filter((p) => p.kind === 'chest');
  if (Math.abs(ground / todayGround - 1) > 0.2) why.push(`ground ${ground} (today ${todayGround})`);
  if (Math.abs(monsters / todayMonsters - 1) > 1 / 7) why.push(`monsters ${monsters} (today ${todayMonsters})`);
  if (chests.length < todayChests - 1) why.push(`chests ${chests.length} (today ${todayChests})`);
  // (steps on foot from where he comes in)
  const got = new Int32Array(w * F.h).fill(-1);
  const s0 = Math.floor(game.hero.y) * w + Math.floor(game.hero.x);
  const q = [s0];
  got[s0] = 0;
  for (let i = 0; i < q.length; i++) {
    const t = q[i];
    const x = t % w;
    for (const n of [x + 1 < w ? t + 1 : -1, x > 0 ? t - 1 : -1, t + w < walk.length ? t + w : -1, t - w]) {
      if (n >= 0 && got[n] < 0 && walk[n]) { got[n] = got[t] + 1; q.push(n); }
    }
  }
  const near = (px: number, py: number, r: number): boolean => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const x = Math.floor(px) + dx;
      const y = Math.floor(py) + dy;
      if (x >= 0 && y >= 0 && x < w && y < F.h && got[y * w + x] >= 0) return true;
    }
    return false;
  };
  for (const c of chests) if (!near(c.tx + 0.5, c.ty + 0.5, 1)) why.push(`a chest out of reach at ${c.tx},${c.ty}`);
  for (const l of L.levers) if (!near(l.x + 0.5, l.y + 0.5, 1)) why.push(`a lever out of reach at ${l.x},${l.y}`);
  if (F.boss && !near(F.boss.x, F.boss.y, 3)) why.push("the boss's point out of reach");
  if (L.waypoint && !near(L.waypoint.x, L.waypoint.y, 2)) why.push('the waypoint out of reach');
  if (L.body && !near(L.body.x, L.body.y, 2)) why.push('the fallen wordsmith out of reach');
  for (const s of L.stairs) if (!near(s.x + 0.5, s.y + 0.5, 2)) why.push(`a stairwell's place out of reach at ${s.x},${s.y}`);
  let hash = 0;
  for (const t of F.tiles) hash = (Math.imul(hash, 31) + t) | 0;
  if (hash === todayHash) why.push("today's floor itself");
  console.log(JSON.stringify({ seed, ok: why.length === 0, why, w, h: F.h, ground, monsters, chests: chests.length, rooms: F.rooms.length }));
}
