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
//   FLOOR 4, THE OSSUARY: the diggers' breach (its pass-by and gallery, its mouth in the host's wall, the miners' strongbox), the room
//     that locks, the lever's gate, the cave out of the boss's hall; each there and reached.
//   FLOOR 5, THE FLESHMANCER'S LAIR: the temple's chained door and the keys it needs, the two keybearers' ground before it (their
//     spots, layout.json `keyGate`), the cult's temple's rooms, the Fleshmancer's bone heaps, the cage up the shaft, the room that
//     locks; each there and reached.
//   THE OPEN FLOORS, 6 TO 10 (game/act1_layout.ts Land; today's floor laid here by its own seed, layout.json `seed`, with the caller's
//   switches, and held to today's tiles first): the same kind of ground, as many areas of each role (start, boss, side, lair, yard;
//   the way's own as its size wants), as many strongholds, the same named ones (the boss, floor 6's Foreman, floor 9's troll chieftain and mist wolf), and
//   each floor's own places, each there and reached on foot from where he comes in:
//     6 THE QUARRY: the carvers' floor (and the Foreman in it), the spoil pit, the lookout before the boss's cut (Land.quarry);
//     7 THE LEDGE ROAD: its three lookouts (Land.lookouts);
//     8 ECHO CANYON: its second hollow (the lair grown last: act1_layout.ts, LONGER's hollow);
//     9 THE PINEWOOD: the chieftain's camp (its lair, LAIR9) and the troll chieftain in it, the mist wolf's glade (its side area) and
//       the mist wolf in it;
//     10 THE SUNKEN FEN: the landing he is carried across from, the Colossus's stone and its jetty (all their ground one, from where
//       he is set down on the jetty: game.ts acrossToStone), the boss and the way on on the stone; the sunken shrine (the side area
//       grown last);
//     EVERY STRONGHOLD: its gate's foot, its altar, its guards' places and its yard; through its gate, its hall (from where he comes
//       in, its hallway, to where its fight stands).
//   A floor of its own: not today's tiles.
//   npx tsx tools/new_floor_screen.ts <floor> <base> <seeds, e.g. 1,2,3>    (one line of JSON a seed)
import { readFileSync } from 'node:fs';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';
import { Game } from '../src/game/game';
import { doorTiles, doorWay } from '../src/game/doors';
import { prisonDoorTiles } from '../src/game/prison_way';
import { keyGateSpots } from '../src/game/temple_door';
import { blobDist } from '../src/game/act1_layout';
import type { Land } from '../src/game/act1_layout';
import { JETTY, STONE, onStoneOrJetty, stoneToWorld, worldToStone } from '../src/game/colossus_fight';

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
    // (floors 4 and 5: the breach's two rooms, the rooms that lock, the keys the temple's door needs, the keybearers' ground, the heaps)
    breachRooms: L.rooms.filter((r: { breach?: string }) => r.breach).map((r: { breach: string }) => r.breach).sort(),
    locks: L.rooms.filter((r: { locks?: boolean }) => r.locks).length, templeNeed: L.temple?.need ?? 0, keyGate: !!L.keyGate,
    heaps: (L.heaps ?? []).length,
  };
}

const todaySig = pieces(today);

// THE OPEN FLOORS (6 to 10): their own places, as the map-maker lays them (Land): what each is, by its place in `areas`
type Mon = { kind: string; boss?: boolean; x: number; y: number; carvers?: string };
/** The floor's named ones: the boss, the Foreman, the troll chieftain, the mist wolf. */
const namedOf = (m: Mon): string | null => (m.boss ? 'boss' : m.carvers === 'foreman' ? 'foreman' : m.kind === 'warchief' || m.kind === 'mistwolf' ? m.kind : null);
/** An open floor's own places, each [what it is, its area's place in land.areas]. */
function places(land: Land): [string, number][] {
  const out: [string, number][] = [];
  const last = (role: string): number => land.areas.map((a) => a.role).lastIndexOf(role as never);
  if (land.quarry) out.push(["the carvers' floor", land.quarry.carvers], ['the spoil pit', land.quarry.spoil], ["the quarry's lookout", land.quarry.lookout]);
  (land.lookouts ?? []).forEach((k, i) => out.push([`lookout ${i + 1}`, k]));
  if (land.kind === 'canyon' && depth === 8) out.push(['the second hollow', last('lair')]);
  if (depth === 9) out.push(["the chieftain's camp", last('lair')], ["the mist wolf's glade", last('side')]);
  if (land.kind === 'fen' && depth === 10) out.push(['the sunken shrine', last('side')]);
  return out;
}
/** What an open floor is made of, to be the same as today's. */
function outdoorSig(land: Land, mons: Mon[]): Sig {
  const roles: Record<string, number> = {};
  // (the way's own areas, `path`, as many as its size wants: its ground is held above)
  for (const a of land.areas) if (a.role !== 'path') roles[a.role] = (roles[a.role] ?? 0) + 1;
  return {
    land: land.kind, roles, holds: land.holds.length, lookouts: (land.lookouts ?? []).length, quarry: !!land.quarry, stone: !!land.stone,
    landing: !!land.landing, places: places(land).map(([w, k]) => `${w}${k >= 0 ? '' : ' (none)'}`), named: mons.map(namedOf).filter(Boolean).sort(),
  };
}
let todayOut: Sig | null = null;
if (depth >= 6 && depth <= 10) {
  // (today's floor laid again here by its own seed: the caller's switches must lay it as today's)
  const g0 = new Game('warrior', today.seed);
  g0.depth = depth;
  g0.enterDungeon();
  let h0 = 0;
  for (const t of g0.level.floor.tiles) h0 = (Math.imul(h0, 31) + t) | 0;
  let hf = 0;
  for (const t of today.tiles) hf = (Math.imul(hf, 31) + t) | 0;
  if (h0 !== hf) throw new Error(`today's ${base} laid here by its seed ${today.seed} is not its layout.json: the switches (WS_LONGER, ...) not as it was made with`);
  if (!g0.level.land) throw new Error(`floor ${depth}: no open ground`);
  todayOut = outdoorSig(g0.level.land, g0.monsters as unknown as Mon[]);
}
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
    keyGate: today.keyGate && level.temple ? keyGateSpots(level) : null, heaps: F.heaps ?? null,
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
  // (the open floors: each stronghold's doorway, its two tiles, open as its door is once its words are burned: game.ts updateHolds)
  const land = level.land;
  for (const h of land?.holds ?? []) for (const x of [h.gx - 1, h.gx]) walk[h.gy * w + x] = 1;
  // (steps on foot from where he comes in; and on from where he is set down beyond a way across: flood(x, y))
  const got = new Int32Array(w * F.h).fill(-1);
  const flood = (px: number, py: number): void => {
    const s0 = Math.floor(py) * w + Math.floor(px);
    if (s0 < 0 || s0 >= walk.length || got[s0] >= 0 || !walk[s0]) return;
    const q = [s0];
    got[s0] = 0;
    for (let i = 0; i < q.length; i++) {
      const t = q[i];
      const x = t % w;
      for (const n of [x + 1 < w ? t + 1 : -1, x > 0 ? t - 1 : -1, t + w < walk.length ? t + w : -1, t - w]) {
        if (n >= 0 && got[n] < 0 && walk[n]) { got[n] = got[t] + 1; q.push(n); }
      }
    }
  };
  flood(game.hero.x, game.hero.y);
  const near = (px: number, py: number, r: number): boolean => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const x = Math.floor(px) + dx;
      const y = Math.floor(py) + dy;
      if (x >= 0 && y >= 0 && x < w && y < F.h && got[y * w + x] >= 0) return true;
    }
    return false;
  };
  // THE OPEN FLOORS: through each stronghold's gate into its hall (game.ts updateHolds: set down where he comes in), and from the
  // Fen's landing across onto the Colossus's stone's jetty (acrossToStone); then what is reached so is reached
  const holdIn: boolean[] = [];
  for (const h of land?.holds ?? []) {
    const at = near(h.gx, h.gy + 0.5, 1);
    holdIn.push(at);
    if (at) flood(h.entry.x, h.entry.y);
  }
  let setDown: { x: number; y: number } | null = null;
  if (land?.stone && land.landing && near(land.landing.x, land.landing.y, 1)) {
    setDown = stoneToWorld(land.stone, STONE.w / 2, STONE.d + JETTY.in);
    flood(setDown.x, setDown.y);
  }
  for (const c of chests) if (!near(c.tx + 0.5, c.ty + 0.5, 1)) why.push(`a chest out of reach at ${c.tx},${c.ty}`);
  for (const l of L.levers) if (!near(l.x + 0.5, l.y + 0.5, 1)) why.push(`a lever out of reach at ${l.x},${l.y}`);
  if (F.boss && !near(F.boss.x, F.boss.y, 3)) why.push("the boss's point out of reach");
  if (L.waypoint && !near(L.waypoint.x, L.waypoint.y, 2)) why.push('the waypoint out of reach');
  if (L.body && !near(L.body.x, L.body.y, 2)) why.push('the fallen wordsmith out of reach');
  for (const s of L.stairs) if (!near(s.x + 0.5, s.y + 0.5, 2)) why.push(`a stairwell's place out of reach at ${s.x},${s.y}`);
  // (the set pieces' rooms: some tile of each reached)
  const roomReached = (r: { x: number; y: number; w: number; h: number }): boolean => {
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (got[y * w + x] >= 0) return true;
    return false;
  };
  for (const r of F.rooms) {
    const set = r.locks ? 'the room that locks' : r.gated ? "the lever's gated room" : r.breach ? `the breach's ${r.breach}` : r.temple ? 'a room of the temple' : r.nook ? "the lever's nook" : r.stoker ? "a room of the Stoker's way" : '';
    if (set && !roomReached(r)) why.push(`${set} out of reach (room ${r.id})`);
  }
  // THE OPEN FLOORS' OWN
  if (land && todayOut) {
    const mons = game.monsters as unknown as Mon[];
    const sig = outdoorSig(land, mons);
    for (const k of Object.keys(todayOut)) if (JSON.stringify(sig[k]) !== JSON.stringify(todayOut[k])) why.push(`${k}: ${JSON.stringify(sig[k])} (today ${JSON.stringify(todayOut[k])})`);
    // (each own place: there, and its middle's ground reached)
    for (const [what, k] of places(land)) {
      const a = land.areas[k];
      if (!a) { why.push(`no ${what}`); continue; }
      if (!near(a.blob.x, a.blob.y, 2)) why.push(`${what} out of reach (its middle ${a.blob.x.toFixed(1)},${a.blob.y.toFixed(1)})`);
    }
    // (the named ones reached; floor 9's side bosses each in his own place, the Foreman in the carvers' floor)
    for (const m of mons) {
      const role = namedOf(m);
      if (!role) continue;
      // (the Colossus stands in the water off his stone's back edge, not on ground: by his stone)
      if (land.stone && m.boss) {
        if (Math.hypot(m.x - land.stone.cx, m.y - land.stone.cy) > 16) why.push(`the boss (${m.kind}) not by his stone`);
      } else if (!near(m.x, m.y, 2)) why.push(`the ${role} (${m.kind}) out of reach at ${m.x.toFixed(1)},${m.y.toFixed(1)}`);
      const home = role === 'warchief' ? "the chieftain's camp" : role === 'mistwolf' ? "the mist wolf's glade" : role === 'foreman' ? "the carvers' floor" : '';
      const hk = places(land).find(([w2]) => w2 === home)?.[1];
      if (home && (hk === undefined || hk < 0 || blobDist(land.areas[hk].blob, m.x, m.y) > 1.2)) why.push(`the ${role} not in ${home}`);
    }
    // (every stronghold: its gate's foot, its altar, its guards' places, its yard; its hall from where he comes in to its fight)
    land.holds.forEach((h, i) => {
      const nm = `stronghold ${h.n}`;
      if (!holdIn[i]) why.push(`${nm}'s gate out of reach at ${h.gx},${h.gy}`);
      if (!near(h.altar.x, h.altar.y, 1)) why.push(`${nm}'s altar out of reach`);
      for (const q of h.guards) if (!near(q.x, q.y, 1)) why.push(`${nm}'s guards' place out of reach at ${q.x.toFixed(1)},${q.y.toFixed(1)}`);
      const yard = F.rooms[h.yard];
      if (!yard || !roomReached(yard)) why.push(`${nm}'s yard out of reach`);
      if (!near(h.entry.x, h.entry.y, 1)) why.push(`${nm}'s hall: where he comes in not on its ground`);
      if (!near(h.fight.x, h.fight.y, 1)) why.push(`${nm}'s hall: its fight out of reach from where he comes in`);
    });
    // (the Fen: the landing, the stone and its jetty, all one ground from where he is set down; the boss and the way on on it)
    if (land.stone) {
      if (!land.landing || !setDown) why.push("the Colossus's landing out of reach");
      else {
        const S = land.stone;
        for (const [u, v, what] of [[STONE.w / 2, STONE.d / 2, "the stone's middle"], [1, 1, "the stone's far corner"], [STONE.w - 1, 1, "the stone's other far corner"], [STONE.w / 2, STONE.d + JETTY.out, "the jetty's end"]] as [number, number, string][]) {
          const p = stoneToWorld(S, u, v);
          if (!near(p.x, p.y, 1)) why.push(`${what} out of reach from the jetty`);
        }
      }
      if (level.ways?.onward && !near(level.ways.onward.x, level.ways.onward.y, 2)) why.push('the way on out of reach');
    }
  }
  // (floor 4: the breach's mouth in its host's wall and the miners' strongbox; the cave out of the boss's hall)
  if (L.breach) {
    if (!near(L.breach.mouth[0] + 1.5, L.breach.mouth[1] + 0.5, 1)) why.push("the breach's mouth out of reach");
    if (!near(L.breach.box[0] + 0.5, L.breach.box[1] + 0.5, 1)) why.push("the miners' strongbox out of reach");
  }
  if (ways?.cave && !(ways.cave.tiles as number[]).some((i) => got[i] >= 0)) why.push('the cave out of reach');
  // (floor 5: the temple's door, the keybearers' spots before it, the heaps, the shaft's cage)
  if (L.temple) {
    const door = level.doors.find((d) => d.spot.kind === 'templedoor');
    if (!door || !doorWay(F, door.spot).some((i) => got[i] >= 0)) why.push("the temple's door out of reach");
  }
  if (L.keyGate) for (const k of ['knife', 'flame', 'mid'] as const) if (!near(L.keyGate[k].x, L.keyGate[k].y, 1)) why.push(`the keybearers' ${k} spot out of reach`);
  if (today.keyGate && !L.keyGate) why.push("no keybearers' ground before the temple's door");
  for (const q of L.heaps ?? []) if (!near(q.x, q.y, 2)) why.push(`a bone heap out of reach at ${q.x},${q.y}`);
  if (ways?.shaft && !near(ways.shaft.x + 0.5, ways.shaft.y + 0.5, 2)) why.push("the shaft's cage out of reach");
  let hash = 0;
  for (const t of F.tiles) hash = (Math.imul(hash, 31) + t) | 0;
  if (hash === todayHash) why.push("today's floor itself");
  console.log(JSON.stringify({ seed, ok: why.length === 0, why, hash, w, h: F.h, ground, monsters, chests: chests.length, rooms: F.rooms.length }));
}
