// THE GODOT PORT (branch godot/port; the project is godot/): floor 1 as the Godot version needs it, painted by the game's
// own code so that it looks exactly as it does in Play.html.
//   1. godot/assets/floor1/ground.png + ground.json: the Crypt's first floor stone (art/ground.ts makeGroundArt with
//      art/crypt.ts CRYPT_FLOORS[0], as main.ts cryptGround(1) has it): its floor tiles, its wall faces, the shade a wall
//      casts on the floor at its foot and the floor's edges, packed in one sheet. Every rect and anchor in picture pixels,
//      two to a game pixel (the grain the heroes are baked at).
//   2. godot/assets/floor1/layout.json: a floor 1 laid out by the game's own map-maker (game/level.ts makeDungeon).
//   3. godot/assets/floor1/monsters.json: its monsters as the game spawns them.
//   npx tsx tools/godot_export.ts [seed] [floor]
// ANY FLOOR: the second number is the floor (1 if not given), written to godot/assets/floor<N>/: its layout as the game's
// map-maker lays it for that seed, where a new Warrior comes in, its ways on (the stairwell that opens in the boss's hall,
// the waypoint, floor 3's door out the back, floor 4's cave, floor 5's shaft), its traps, and every monster the game spawns.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import type { Sprite } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { makeGroundArt } from '../src/art/ground';
import { CRYPT_FLOORS } from '../src/art/crypt';
import { Game } from '../src/game/game';
import { MONSTERS, floorTitle } from '../src/game/defs';
import { doorFace, doorMiddle, doorPiers, doorTiles, doorWay } from '../src/game/doors';
import { PILLAR } from '../src/art/gates';
import { DOOR_OPENING, prisonDoorTiles } from '../src/game/prison_way';
import { figureOf } from '../src/art/bestiary';
import { bakeName } from '../src/render/monsters_bake_list';
import { PATIENT, bedPlace } from '../src/game/act1_rules/patient';
import { STOLEN_BOOK, censorGround } from '../src/game/act1_rules/censor';
import { CRIERS_JAR } from '../src/game/act2/undercity';
import { BELLS_TUNE, BELL_STILL } from '../src/game/bells';
import { ACT2_OWN, act2Ready } from '../src/game/act2_mobs';
import { cityFloor } from '../src/game/act1';
import { keyGateSpots } from '../src/game/temple_door';
import { longerPrison } from '../src/game/longer_floors';
import { RNG } from '../src/engine/rng';

declare const process: { argv: string[] };
paintWithoutCanvas();
// (the game's own switches, as it starts: tools/godot_switches.ts)
gameSwitches();
const seed = Number(process.argv[2] ?? 1) >>> 0;
const depth = Math.max(1, Number(process.argv[3] ?? 1) | 0);
// (WS_OUT_SUFFIX: written beside the floor as it is, godot/assets/floor<N><suffix>: the remade floors, game/levels2.ts)
// (WS_OUT_NAME: A FLOOR LAID NEW ON EACH VISIT, godot/scripts/new_floor.gd: one of the floor's other layings, written under a name of
// its own, godot/assets/<name> (floor1v4_n1, ...), the rest as WS_OUT_SUFFIX says: tools/godot_new_floors.mjs)
const OUT = process.env.WS_OUT_NAME ? `godot/assets/${process.env.WS_OUT_NAME}` : `godot/assets/floor${depth}${process.env.WS_OUT_SUFFIX ?? ""}`;
// (THE PRISON'S FLOORS OPENED UP, game/open_rooms.ts: WS_OPEN_ROOMS=1 WS_OUT_SUFFIX=v4, floors 1, 3, 4 and 5 laid with bigger rooms
// and fewer hallways, written as floor<N>v4. Floors 3 to 5 are longer floors as their v3 are (WS_LONGER): their pay held against
// today's floor, their boss and their own as today, as v3's. Floor 1 is its remade floor (WS_LEVELS2=1), its boss as its v2's)
const v4 = process.env.WS_OUT_SUFFIX === 'v4';
const longerOut = process.env.WS_OUT_SUFFIX === 'v3' || (v4 && !!process.env.WS_LONGER);
mkdirSync(OUT, { recursive: true });

// --- a PNG with its alpha (tools/px_png.ts lays pictures on a background; Godot wants them clear) ---
function png(w: number, h: number, rgba: Uint8ClampedArray): Uint8Array {
  const raw = new Uint8Array((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const be = (n: number): number[] => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const chunk = (type: string, data: Uint8Array): number[] => {
    const td = new Uint8Array(4 + data.length);
    for (let i = 0; i < 4; i++) td[i] = type.charCodeAt(i);
    td.set(data, 4);
    return [...be(data.length), ...td, ...be(crc32(td) >>> 0)];
  };
  const ihdr = new Uint8Array([...be(w), ...be(h), 8, 6, 0, 0, 0]);
  return new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, ...chunk('IHDR', ihdr), ...chunk('IDAT', deflateSync(raw, { level: 9 })), ...chunk('IEND', new Uint8Array(0))]);
}

// --- 1. the ground: every picture at two picture pixels to a game pixel, shelf-packed in one sheet ---
const g = makeGroundArt(CRYPT_FLOORS[Math.min(depth, CRYPT_FLOORS.length) - 1]);
// (the floor's tiles repeat every PERIOD tiles each way: art/ground.ts keeps PERIOD to itself, so find it)
let period = 1;
while (period < 64 && g.floor(period, 0) !== g.floor(0, 0)) period++;
const named: [string, Sprite][] = [];
for (let ty = 0; ty < period; ty++) for (let tx = 0; tx < period; tx++) named.push([`floor ${tx},${ty}`, g.floor(tx, ty)]);
g.faceLeft.forEach((s, i) => named.push([`face left ${i}`, s]));
g.faceRight.forEach((s, i) => named.push([`face right ${i}`, s]));
for (const k of ['shadeLeft', 'shadeRight', 'shadeCorner', 'edgeLeft', 'edgeRight'] as const) named.push([k, g[k]]);

const SHEET_W = 1024;
interface Placed { name: string; x: number; y: number; w: number; h: number; ax: number; ay: number }
const placed: Placed[] = [];
let cx = 0;
let cy = 0;
let rowH = 0;
for (const [name, s] of named) {
  const k = 2 / (s.density ?? 1);
  const p = paintingOf(s);
  const w = p.w * k;
  const h = p.h * k;
  if (cx + w > SHEET_W) { cx = 0; cy += rowH + 1; rowH = 0; }
  placed.push({ name, x: cx, y: cy, w, h, ax: s.ax * 2, ay: s.ay * 2 });
  cx += w + 1;
  rowH = Math.max(rowH, h);
}
const SHEET_H = cy + rowH;
const sheet = new Uint8ClampedArray(SHEET_W * SHEET_H * 4);
named.forEach(([, s], n) => {
  const at = placed[n];
  const k = 2 / (s.density ?? 1);
  const p = paintingOf(s);
  for (let j = 0; j < at.h; j++) for (let i = 0; i < at.w; i++) {
    const o = (Math.floor(j / k) * p.w + Math.floor(i / k)) * 4;
    const d = ((at.y + j) * SHEET_W + at.x + i) * 4;
    for (let c = 0; c < 4; c++) sheet[d + c] = p.d[o + c];
  }
});
writeFileSync(`${OUT}/ground.png`, png(SHEET_W, SHEET_H, sheet));
writeFileSync(`${OUT}/ground.json`, JSON.stringify({ theme: `crypt ${depth}`, period, sprites: placed }, null, 0));
console.log(`ground: ${placed.length} pictures (floor repeats every ${period} tiles; ${g.faceLeft.length} + ${g.faceRight.length} wall faces) in a ${SHEET_W}x${SHEET_H} sheet`);

// --- 2. a floor 1 as the game itself sets it up: a new Warrior's game, into the first dungeon (as tests/action_f1_game.test.ts
// does), its layout and every monster spawned on it ---
// (a Level, game/state.ts: its Floor, game/types.ts, and the grids made from it: `walk` where a body may stand, `low` the
// walls drawn cut down low because floor lies behind them)
const game = new Game('warrior', seed);
game.depth = depth;
game.enterDungeon();
// (THE WORDS: the same floor made for a hero whose wordsmith's ring is lit, as it is once the Master Rune-stone has been
// brought back from floor 1. Until it is, nothing in the game gives up a word (game.ts wordsFall): from this one, which of
// the monsters carry a word to give up. Everything else is taken from the floor above, made for a hero who has not found the
// stone: the game lays the fallen wordsmith on a floor only for him (`body`: where he lies, if he is still to be found), and
// the floor's look was recorded so. The two floors' monsters are the same monsters in the same places.)
const lit = new Game('warrior', seed);
lit.depth = depth;
lit.hero.ring = true;
lit.enterDungeon();
if (lit.monsters.length !== game.monsters.length || lit.monsters.some((m, i) => m.kind !== game.monsters[i].kind || m.x !== game.monsters[i].x || m.y !== game.monsters[i].y)) throw new Error('the floor made with the ring lit has other monsters');
const level = game.level;
const L = level.floor;
const arr = (a: ArrayLike<number> | undefined | null): number[] | null => (a ? Array.from(a) : null);
const count = (v: number): number => L.tiles.reduce((n, t) => n + (t === v ? 1 : 0), 0);
// (the ways on from this floor, game/ways.ts: the stairwell that opens in the boss's hall when he dies and the places it may
// open in, the waypoint by the way in, floor 3's door out the back of his hall, floor 4's cave, floor 5's shaft and the mouth
// he comes in by; each as the game keeps it)
const ways = level.ways ? (structuredClone(level.ways) as unknown as Record<string, any>) : null;
if (ways?.exit) {
  ways.exit.tiles = prisonDoorTiles(L, level.ways!.exit!);
  ways.exit.secs = DOOR_OPENING;
}
if (ways?.cave) ways.cave.tiles = doorTiles(L, level.ways!.cave!.spot);
// (THE PRISON'S FLOORS OPENED UP, floor 1: its own gate up to the town as he comes down the stairs, as tools/godot_town.ts writes
// today's floor's (town/floor1_gate.json): where he stands, its doorway's tiles, where its stairs-up picture is laid; main.gd
// takes it in place of today's while the floor is opened up)
if (depth === 1 && process.env.WS_OUT_SUFFIX === 'v4') {
  const down = new Game('warrior', seed);
  down.depth = 1;
  (down as unknown as { enterDungeon(by?: string): void }).enterDungeon('gate');
  const DL = down.level;
  const gate = DL.ways && DL.ways.gate >= 0 ? DL.doors[DL.ways.gate] : null;
  if (gate) {
    const s = gate.spot;
    const face = doorFace(s);
    const wide = PILLAR / 32;
    const [ux, uy] = s.alongX ? [s.a - wide, face] : [face, s.a - wide];
    writeFileSync(`${OUT}/gate.json`, JSON.stringify({
      hero: { x: down.hero.x, y: down.hero.y, fx: down.hero.fx, fy: down.hero.fy },
      tiles: doorTiles(DL.floor, s).map((i) => [i % DL.floor.w, Math.floor(i / DL.floor.w)]),
      alongX: s.alongX, up: { x: ux, y: uy }, pic: s.alongX ? 'stairs up x' : 'stairs up y',
    }));
    console.log(`floor 1's gate: ${s.alongX ? 'along x' : 'along y'} at ${s.a},${face}; he comes in at ${down.hero.x.toFixed(2)},${down.hero.y.toFixed(2)}`);
  }
}
writeFileSync(`${OUT}/layout.json`, JSON.stringify({
  depth, seed, w: L.w, h: L.h, title: floorTitle(depth),
  ways: ways ?? null,
  body: level.body ? { x: level.body.x, y: level.body.y } : null,
  tiles: arr(L.tiles), variant: arr(L.variant), cut: arr(L.cut), height: arr(L.height),
  walk: arr(level.walk), low: arr(level.low),
  // (LEDGES AND STAIRS, game/height.ts: which floor tiles are a flight of stairs and which way each goes up; the side steps a
  // body may take from each tile by the rules of height (null: a floor all of one height); the open grid: what sight, shots
  // and what flies pass over)
  stair: arr(L.stair), step: arr(level.step), open: arr(level.open),
  start: { x: game.hero.x, y: game.hero.y, fx: game.hero.fx, fy: game.hero.fy }, boss: L.boss,
  // (THE MIX, game/dungeon.ts: the room whose way in a lever's gate bars (`gated`), the nook its lever stands in, the room that
  // locks: only where the map-maker marked one)
  rooms: L.rooms.map((r) => ({ id: r.id, x: r.x, y: r.y, w: r.w, h: r.h, kind: r.kind, path: r.path, ...(r.gated ? { gated: true } : {}), ...(r.nook ? { nook: true } : {}), ...(r.locks ? { locks: true } : {}), ...(r.stoker ? { stoker: true } : {}), ...(r.temple ? { temple: true } : {}), ...(r.row ? { row: r.row } : {}), ...(r.breach ? { breach: r.breach } : {}) })),
  // (FLOOR 2 LONGER, WITH THE CELL ROW, game/cell_row_way.ts: the row, its rooms, cells, door and gate; godot/scripts/cell_row.gd)
  ...(L.cellRow ? { cellRow: structuredClone(L.cellRow) } : {}),
  // (FLOOR 4 LONGER, WITH THE DIGGERS' BREACH, game/diggers_breach_way.ts: its corner, rooms, mouth, packs and strongbox; godot/scripts/diggers_breach.gd)
  ...(L.breach ? { breach: structuredClone(L.breach) } : {}),
  // (the chests, barrels and urns: each by its place in the level's props (the looks' `props` go by it), where it stands, its
  // tile (solid: out of the walk grid until it is broken), and whether it is in a treasure vault; and THE MIX's levers, and
  // floor 3's forge crank, a lever by kind, named 'crank')
  props: level.props.map((p, i) => ({ i, kind: p.kind, x: p.x, y: p.y, tx: p.tx, ty: p.ty, state: p.state, solid: p.solid, ...(p.name ? { name: p.name } : {}) }))
    .filter((p) => p.kind === 'chest' || p.kind === 'barrel' || p.kind === 'urn' || p.kind === 'lever'),
  // (QUESTS1115, floor 12: THE CRIER'S JAR in the Rat King's nest, game/act2/undercity.ts CRIERS_JAR: its tile, solid until it is
  // taken (game.ts jarTick), and its place among the level's props (the look's state `jar<i>`); godot/scripts/act2/quest1115.gd)
  jar: (() => {
    const i = level.props.findIndex((p) => p.kind === 'piece' && p.name === CRIERS_JAR);
    if (i < 0) return null;
    const p = level.props[i];
    return { i, x: p.x, y: p.y, tx: p.tx, ty: p.ty, solid: p.solid };
  })(),
  // (QUESTS1620, floor 12: THE KNIGHT-CAPTAIN'S VOICE, the second jar of the sewers (the Crier's jar's picture, `variant` 1), laid in
  // the side chamber nearest the Rat King's cistern (game.ts quests1620Made): its tile, and its place among the level's props (the
  // look's state `jar<i>`); godot/scripts/act3/quest1620.gd)
  captainJar: (() => {
    const i = level.props.findIndex((p) => p.kind === 'piece' && p.name === CRIERS_JAR && p.variant === 1);
    if (i < 0) return null;
    const p = level.props[i];
    return { i, x: p.x, y: p.y, tx: p.tx, ty: p.ty };
  })(),
  // (QUESTS1620, floor 19: THE KNIGHT-CAPTAIN, silent at his post at the middle of the barracks, the knights' lair (game.ts
  // quests1620Made, Level.captain; his tile out of the walk grid))
  captain: (level as unknown as { captain?: { x: number; y: number } }).captain ?? null,
  // (THE MIX: each lever's tile and the room whose way in its gate bars: types.ts LeverSpot)
  levers: (L.levers ?? []).map((l) => ({ ...l })),
  // (the room each pack is of, by the pack's id: a room that locks counts the living of its own packs inside it, game.ts updateLocks)
  packs: (L.packs ?? []).map((q) => q.roomId),
  // (QUESTS15, floor 3 while its furnace burns: the furnace quest as the game keeps it (its crank's place among the props, its
  // keeper's id among the monsters, the gate its fire bars); the Stoker's arena (game/furnace_arena.ts); the fire channels)
  furnace: level.furnace ? { crank: level.props.indexOf(level.furnace.crank), keeper: level.furnace.keeper, gate: level.furnace.gate, room: level.furnace.room, spot: level.furnace.spot } : null,
  arena: level.arena ? structuredClone(level.arena) : null,
  channels: level.channels ? structuredClone(level.channels) : null,
  // (FLOOR 5: the temple's door and its keys (game/temple_door.ts), and the bone heaps of the Fleshmancer's hall)
  temple: level.temple ? structuredClone(level.temple) : null,
  // (FLOORS 3 AND 5 LONGER, floor 5: the keybearers' spots before the door, Design's laid from wherever the door stands:
  // game/temple_door.ts keyGateSpots; godot/scripts/key_gate.gd reads them where they are given, else today's)
  ...(longerPrison(depth) && level.temple ? { keyGate: keyGateSpots(level) } : {}),
  heaps: L.heaps ? L.heaps.map((q) => ({ ...q })) : null,
  // (game/doors.ts: each door and gate the map-maker laid, as the game keeps it (open, want), with its doorway's three tiles,
  // the tiles passed through (a door's middle one, a gate's three), the stone either side of a door, and its middle)
  doors: level.doors.map((d) => ({
    kind: d.spot.kind, room: d.spot.room, alongX: d.spot.alongX, near: d.spot.near, a: d.spot.a, plane: d.spot.plane, out: d.spot.out,
    tiles: doorTiles(L, d.spot), way: doorWay(L, d.spot), piers: doorPiers(L, d.spot), middle: doorMiddle(d.spot), open: d.open, want: d.want,
    ...(d.spot.word ? { word: d.spot.word } : {}),
  })),
  // (game/ways.ts: the places in the boss's hall where the stairwell down may open, the nearest his hall's middle first
  // (stairSpots; it opens in the first clear of where he fell: stairFor), and the floor's waypoint, where it has one)
  stairs: (level.ways?.stairs ?? []).map((s) => ({ x: s.x, y: s.y, way: s.way })),
  waypoint: level.ways?.way ? { x: level.ways.way.x, y: level.ways.way.y } : null,
  // (game/traps.ts: the floor's spike floors, {kind, x, y, w, h, phase}, and dart walls, {kind, x, y, w, h (the plate), slot})
  hazards: (L.hazards ?? []).map((h) => ({ ...h })),
  // (THE SWAMP COLOSSUS, game/colossus_fight.ts COLOSSUS, floor 10: his stone, the world point of its middle (game/act1_layout.ts
  // stoneAt), and the landing on the boss's ground the hero is carried across to it from (game.ts updateStone); null elsewhere)
  stone: level.land?.stone ? { cx: level.land.stone.cx, cy: level.land.stone.cy } : null,
  landing: level.land?.landing ? { x: level.land.landing.x, y: level.land.landing.y } : null,
  // (FLOORS 7, 8 AND 10 LONGER, game/longer_floors.ts: THE LEDGE ROAD'S LOOKOUTS, each its area (blob) and its room: the art lane's
  // hook for their dressing and the sky at each (LOOKOUT_ART); only where the floor has them)
  ...(level.land?.lookouts ? { lookouts: level.land.lookouts.map((k) => ({ ...level.land!.areas[k].blob, room: level.land!.areas[k].room })) } : {}),
}));

// --- 3. its monsters: each as game.ts spawn made it (life, damage and speed with the first floor's softening in them), its
// figure (art/bestiary.ts figureOf: the pictures it is drawn with) and its kind's numbers (game/defs.ts MONSTERS) ---
const plain = (o: object): Record<string, number | string | boolean> => {
  const out: Record<string, number | string | boolean> = {};
  for (const [k, v] of Object.entries(o)) if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') out[k] = v;
  return out;
};
const kinds = new Set<string>();
// (THE WORDS: `words`, the words it fights with (an elite's one, a guardian's, a boss's, its pack's; game.ts spawn); `half`, a
// pack's minion's, its leader's at half strength; `carries`, the word it gives up when it dies, the rune over its head)
const monsters = game.monsters.map((m, i) => {
  kinds.add(m.kind);
  // (`a1`: what its kind's rules keep about it as it comes into the world: floor 14's patients lying in their beds)
  // (THE CELL ROW: the dead in irons and the turnkey in the art lane's own figures, painted from all eight sides: monster.gd CELL_ROW_FIGURES)
  // (FLOOR 4 LONGER, THE DIGGERS' BREACH: the lesser fleshmancer at the heap in the art lane's own figure, his hem grey with its dust: breachfm)
  const figure = m.row === 'irons' ? 'irons8' : m.row === 'turnkey' ? 'turnkey8' : m.breach === 'fm' && m.kind === 'minifm' ? 'breachfm' : bakeName(figureOf(m));
  return { ...plain(m), figure, words: [...m.words], half: [...(m.half ?? [])], carries: [...lit.monsters[i].carries], a1: m.a1 ? plain(m.a1) : null };
});
// (ACT 2, THE BELLS, floors 11 to 15 (game/bells.ts, Game's "ACT 2: THE BELLS"; godot/scripts/act2/bells.gd): the plan (the
// Muffled Bell, the bells to ring, the Hush's circle), its numbers; THE TOUGH ONE each bell rung calls, as the game itself makes
// it on this floor for the k-th bell (game.ts bellTough: a yellow pack's leader of the floor's guard kind with its words, its
// life `tough` more for each bell before it); and WHAT THE HUSH RAISES, the floor's own kinds by their weights (act2Pack 'normal'),
// a plain one of each as the game makes it here, rising in the Hush (none of floor 14's lying down in a bed); none elsewhere)
const mon = (m: (typeof game.monsters)[number]) => ({ ...plain(m), figure: bakeName(figureOf(m)), words: [...m.words], half: [...(m.half ?? [])], carries: [] as string[], a1: m.a1 ? plain(m.a1) : null });
let bells: Record<string, unknown> | null = null;
if (level.bells) {
  const bg = new Game('warrior', seed);
  bg.depth = depth;
  bg.hero.ring = true;
  bg.enterDungeon();
  const BB = bg.level.bells!;
  BB.phase = 'on';
  const G = bg as unknown as { bellTough(x: number, y: number, k: number): void; spawn(...a: unknown[]): (typeof game.monsters)[number]; risingInHush: boolean };
  const n = BB.plan.bells.length;
  const tough = [];
  // (each the leader and what comes with it, the Hushed Watch's sergeant his brace of hounds: ARRIVALS, kept among the risers
  // until they are up out of their rifts)
  const R = (bg as unknown as { risers: { m: (typeof game.monsters)[number] }[] }).risers;
  for (let k = 1; k < n; k++) {
    const from = bg.monsters.length;
    const was = R.length;
    G.bellTough(BB.plan.bells[k - 1].x, BB.plan.bells[k - 1].y, k);
    const come = [...bg.monsters.slice(from), ...R.slice(was).map((r) => r.m)];
    come.sort((a, b) => (b.rarity === 'leader' ? 1 : 0) - (a.rarity === 'leader' ? 1 : 0));
    for (const m of come) kinds.add(m.kind);
    tough.push(come.map((m) => ({ ...mon(m), dx: m.x - come[0].x, dy: m.y - come[0].y })));
  }
  const own = (ACT2_OWN[cityFloor(depth) || 11] ?? []).filter((o) => o.kind !== 'rshade').map((o) => ({ kind: act2Ready(o.kind) ? o.kind : 'hushed', weight: o.weight }));
  const rise: Record<string, unknown> = {};
  const rng = new RNG(depth * 7919);
  for (const o of own) {
    if (rise[o.kind]) continue;
    G.risingInHush = true;
    const m = G.spawn(o.kind, BB.plan.muffled.x, BB.plan.muffled.y, 8000, 0, false, rng);
    G.risingInHush = false;
    kinds.add(m.kind);
    rise[o.kind] = mon(m);
  }
  const p = (k: number) => (k >= 0 ? { i: k, tx: level.props[k].tx, ty: level.props[k].ty, name: level.props[k].name } : null);
  bells = { plan: structuredClone(level.bells.plan), limit: level.bells.limit, props: level.bells.props.map(p), muffled: p(level.bells.muffled), tune: { ...BELLS_TUNE }, still: BELL_STILL, tough, own, rise };
  console.log(`the Bells: ${n} bells, the Hush ${level.bells.first} tiles; the tough ones ${tough.map((g) => g.map((m) => `${m.name} (${m.maxLife})`).join(' + ')).join(', ')}; it raises ${own.map((o) => `${o.kind} ${o.weight}`).join(', ')}`);
}
// (FLOOR 4 LONGER, THE DIGGERS' BREACH: what the lesser fleshmancer raises out of the heap, the Ossuary Golem, and the tide's dead out of
// the breach, skeletons: their kinds' numbers, though none of either is laid)
if (L.breach) {
  kinds.add('golem');
  kinds.add('skeleton');
}
const defs: Record<string, Record<string, number | string | boolean>> = {};
for (const k of kinds) defs[k] = plain(MONSTERS[k as keyof typeof MONSTERS]);
// (FLOOR 14, THE HOUSE OF QUIET: its ward beds, each where one lying in it lies, the way it faces (game/act1_rules/patient.ts
// bedPlace) and its key, `bt` (its tile, counted from 1): where the Physician's rounds lay new patients (freeBeds); none elsewhere)
const beds = level.props
  .filter((p) => p.kind === 'piece' && p.name === PATIENT.bed.piece)
  .map((p) => ({ ...bedPlace(p), bt: p.ty * L.w + p.tx + 1 }));
// (FLOOR 15, THE GREAT LIBRARY: the Censor's ground, the tiles of the Reading Room joined to where he stands (game/act1_rules/
// censor.ts censorGround: the Hush's reach, where his ink may lie and how much of it), and the book of stolen words on its lectern,
// which bursts as he dies; none elsewhere)
const censor = game.monsters.find((m) => m.kind === 'censor');
const book = level.props.find((p) => p.kind === 'piece' && p.name === STOLEN_BOOK);
const ground = censor ? { censor: { ground: censorGround(level, censor.x, censor.y), book: book ? { x: book.x, y: book.y } : null } } : {};
// (FLOORS 7, 8 AND 10 LONGER, THE FLOOR'S PAY HELD (docs/gameplay/levels_and_experience.md part f; godot/scripts/loot.gd PAY_HELD): a
// longer floor (WS_OUT_SUFFIX v3) carries its pay against the floor the game lays with its switch off (its remade floor's, floor<N>v2,
// where there is one; else its own): `old` that floor's monsters' `xp`, `new` these, the boss left out of both)
// (FLOORS 3 AND 5 LONGER: THE BOSS AND THE FLOOR'S OWN AS TODAY. The bosses “as now (they do not grow)” (floors_1_to_10.md): the
// Chained One and the Fleshmancer, and the floor's set pieces, the Stoker and the two keybearers, have the words, life and blows of
// floor 3 and floor 5 as the game lays them with the switch off (godot/assets/floor<N>/monsters.json), whatever this seed rolled;
// only where each stands is this floor's. As the floor 2 longer's exporter does for the Headsman)
if (longerOut && longerPrison(depth)) {
  const today = JSON.parse(readFileSync(`godot/assets/floor${depth}/monsters.json`, 'utf8')).monsters as Record<string, unknown>[];
  const fixed = (m: Record<string, unknown>): boolean => !!m.boss || ['stoker', 'keyblade', 'keyflame'].includes(String(m.kind));
  for (const m of monsters as Record<string, unknown>[]) {
    if (!fixed(m)) continue;
    const t = today.find((o) => fixed(o) && o.kind === m.kind);
    if (!t) continue;
    for (const k of ['name', 'life', 'maxLife', 'dmgMin', 'dmgMax', 'speed', 'r', 'xp', 'seed', 'animT', 'words', 'half', 'carries']) m[k] = t[k];
    console.log(`as today: ${String(m.kind)}, ${String(m.name)}, life ${String(m.life)}`);
  }
}
let payHeld: { from: string; old: number; new: number } | null = null;
if (longerOut) {
  const from = process.env.WS_PAY_FROM ?? (existsSync(`godot/assets/floor${depth}v2/monsters.json`) ? `floor${depth}v2` : `floor${depth}`);
  const pay = (ms: { boss?: boolean; xp?: number }[]): number => ms.reduce((s, m) => s + (m.boss ? 0 : Number(m.xp ?? 0)), 0);
  payHeld = { from, old: pay(JSON.parse(readFileSync(`godot/assets/${from}/monsters.json`, 'utf8')).monsters), new: pay(monsters as { boss?: boolean; xp?: number }[]) };
  console.log(`the pay held: ${from} ${payHeld.old}, this floor ${payHeld.new}: factor ${Math.min(1, (1.15 * payHeld.old) / payHeld.new).toFixed(3)}`);
}
// (THE BOSS AS TODAY on a longer floor (floors 7, 8 and 10 longer; floor 2 longer, with the cell row): the bosses “as now (they do
// not grow)” (docs/gameplay/floors_1_to_10.md), the Headsman “not touched” (docs/gameplay/cell_row_and_diggers_breach.md 1i). The
// longer floor rolls its monsters afresh, and its boss with them: other words, other life and blows. So he is the boss of the
// floor the game lays with the switch off (its remade floor's, floor<N>v2, where there is one; else its own: the pay held's
// `from`), all of him but where he stands (`KEEP_PLACE`: his number in this file, where he is, the way he faces, and his rules'
// own record, `a1`, which keeps the home he stands at). Made on branch build/cell-row-floor-2 for floor 2, here for every longer floor.)
const KEEP_PLACE = new Set(['id', 'x', 'y', 'fx', 'fy', 'a1']);
if ((longerOut && (process.env.WS_CELL_ROW === '1' || process.env.WS_LONGER)) || (v4 && existsSync(`godot/assets/floor${depth}v2/monsters.json`))) {
  // (THE PRISON'S FLOORS OPENED UP: the boss as the game lays him today: floor 1's remade floor's, floor<N>v2)
  const from = process.env.WS_PAY_FROM ?? (existsSync(`godot/assets/floor${depth}v2/monsters.json`) ? `floor${depth}v2` : `floor${depth}`);
  const today = (JSON.parse(readFileSync(`godot/assets/${from}/monsters.json`, 'utf8')).monsters as Record<string, unknown>[]).find((m) => m.boss);
  const boss = (monsters as Record<string, unknown>[]).find((m) => m.boss);
  if (today && boss && today.kind === boss.kind) {
    const was = `${String(boss.name)}, life ${String(boss.life)}`;
    for (const k of Object.keys(today)) if (!KEEP_PLACE.has(k)) boss[k] = structuredClone(today[k]);
    for (const k of Object.keys(boss)) if (!(k in today) && !KEEP_PLACE.has(k)) delete boss[k];
    console.log(`the boss as today (${from}): ${String(boss.name)}, life ${String(boss.life)} (this seed rolled ${was})`);
  } else if (today || boss) throw new Error(`the boss as today: ${from} has ${String(today?.kind)}, this floor ${String(boss?.kind)}`);
}
// (A FLOOR LAID NEW ON EACH VISIT, THE OPEN FLOORS 6 TO 10: a laying (WS_OUT_NAME, floor9_n1, ...) keeps the boss and the floor's own
// named ones as today's laying has them (godot/assets/<today's name>/monsters.json: the name less its _n<k>), all of each but where he
// stands (KEEP_PLACE), whatever this seed rolled: the boss; floor 6's Foreman (`carvers` foreman); floor 9's two side bosses, the
// troll chieftain and the mist wolf (game/quests610.ts PIECE_BOSSES). Floor 9 is no longer floor, so the boss-as-today above does
// not take it; the others' bosses come out the same either way)
const OWN_NAMED = (m: Record<string, unknown>): string | null => (m.boss ? 'boss' : m.carvers === 'foreman' ? 'foreman' : m.kind === 'warchief' || m.kind === 'mistwolf' ? String(m.kind) : null);
if (process.env.WS_OUT_NAME && depth >= 6 && depth <= 10) {
  const base = process.env.WS_OUT_NAME.replace(/_n\d+$/, '');
  const todays = JSON.parse(readFileSync(`godot/assets/${base}/monsters.json`, 'utf8')).monsters as Record<string, unknown>[];
  const mine = monsters as Record<string, unknown>[];
  const want = todays.filter((t) => OWN_NAMED(t)).map((t) => `${OWN_NAMED(t)}:${String(t.kind)}`).sort();
  const got = mine.filter((m) => OWN_NAMED(m)).map((m) => `${OWN_NAMED(m)}:${String(m.kind)}`).sort();
  // (and the pack he heads in this laying: the Foreman leads the carvers' pack, whose number is this laying's)
  const KEEP_OWN = new Set([...KEEP_PLACE, 'packId']);
  if (JSON.stringify(want) !== JSON.stringify(got)) throw new Error(`the named ones as today: ${base} has ${want.join(', ')}, this laying ${got.join(', ')}`);
  for (const m of mine) {
    const role = OWN_NAMED(m);
    if (!role) continue;
    const t = todays.find((o) => OWN_NAMED(o) === role && o.kind === m.kind)!;
    const was = `${String(m.name)}, life ${String(m.life)}`;
    for (const k of Object.keys(t)) if (!KEEP_OWN.has(k)) m[k] = structuredClone(t[k]);
    for (const k of Object.keys(m)) if (!(k in t) && !KEEP_OWN.has(k)) delete m[k];
    console.log(`as today (${base}): ${role}, ${String(m.name)}, life ${String(m.life)} (this seed rolled ${was})`);
  }
}
writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: plain(game.hero), monsters, defs, ...(beds.length ? { beds } : {}), ...ground, ...(bells ? { bells } : {}), ...(payHeld ? { payHeld } : {}) }, null, 1));
const tally: Record<string, number> = {};
for (const m of monsters) tally[`${m.kind}/${m.figure}`] = (tally[`${m.kind}/${m.figure}`] ?? 0) + 1;
console.log(`monsters: ${monsters.length}: ${Object.entries(tally).map(([k, n]) => `${n} ${k}`).join(', ')}`);
const cuts = L.cut ? Array.from(L.cut).filter((c) => c !== 0).length : 0;
const raised = L.height ? Array.from(L.height).filter((c) => c !== 0).length : 0;
const lows = Array.from(level.low).filter((c) => c !== 0).length;
console.log(`layout: seed ${seed}, ${L.w}x${L.h}, ${count(1)} floor / ${count(2)} wall / ${count(3)} pit tiles, ${L.rooms.length} rooms, ${cuts} cut tiles, ${raised} raised or sunken, ${lows} low walls; start ${L.start.x},${L.start.y}`);

// --- 4. THE DESCENT'S OPEN GROUND (floors 6 and down: game/act1_layout.ts Land): its areas, each its role ('start', 'boss',
// 'lair', ...), the room it stands for and its blob (an ellipse `rx` by `ry` round (x, y), turned `rot`, its edge wandering by
// `wob` from `seed`: blobDist). The boss waits on it till the hero comes into his ground (game.ts meetOutdoorBoss); the Hollow
// Stag's clearing is his area's (game/act1_rules/stag.ts own). Its lanes (`w` wide along `pts`): the Crier's call brings the Hushed
// out of their mouths into his square first (game/act1_rules/crier.ts spotsFor). Written beside the layout, only for a floor that
// has one. ---
if (level.land) {
  const areas = level.land.areas.map((a) => ({ role: a.role, room: a.room, blob: { ...a.blob }, ...(a.stretch !== undefined ? { stretch: a.stretch } : {}) }));
  // (FLOOR 6 LONGER, THE BIGGER QUARRY: its own places' rooms, the carvers' floor, the lookout and the spoil pit: act1/quarry_carvers.gd)
  const Q6 = level.land.quarry;
  const quarry = Q6 ? { carvers: level.land.areas[Q6.carvers].room, lookout: level.land.areas[Q6.lookout].room, spoil: level.land.areas[Q6.spoil].room } : null;
  const lanes = level.land.lanes.map((l) => ({ w: l.w, pts: l.pts.map(([x, y]) => [x, y]) }));
  // (THE HIGH CITY, FLOOR 16: the Swan Gardens' beds gone over to nettles, each [x0, y0, x1, y1] (x1, y1 not in it): godot/scripts/act3/garden.gd)
  const garden = level.land.garden ? { nettles: level.land.garden.nettles.map((r) => [...r]) } : null;
  // (FLOOR 17: the Masque's great ebony clock, where it stands (the Prince's Midnight rings roll out from it): act3/masque.gd, prince.gd)
  const masque = level.land.masque ? { clock: { x: level.land.masque.clock.x, y: level.land.masque.clock.y } } : null;
  // (FLOOR 18: the Glass Gallery's Mirror Hall, the Queen's (its middle, along x or y, her talking mirror), and its tall mirrors, each
  // its tile and its picture's `variant` (its face & 1, its frame >> 1): act3/gallery.gd, gqueen.gd)
  const G18 = level.land.gallery;
  const gallery = G18 ? { hall: G18.hall ? { x: G18.hall.x, y: G18.hall.y, alongX: G18.hall.alongX, mirror: { x: G18.hall.mirror.x, y: G18.hall.mirror.y } } : null, mirrors: level.props.filter((p) => p.kind === 'piece' && p.name === 'a tall mirror').map((p) => ({ tx: p.tx, ty: p.ty, variant: p.variant ?? 0 })) } : null;
  // (FLOOR 19: the Keep's portcullises, each a row of tiles right across a hall (its first tile, along x or y, how many), and the
  // throne hall's broken songbird: act3/keep.gd, gking.gd)
  const K19 = level.land.kind === 'keep' ? level.land.keep : null;
  const bird = level.props.find((p) => p.kind === 'piece' && p.name === 'the clockwork songbird, broken');
  const keep = K19 ? { portcullises: K19.portcullises.map((q) => ({ x: q.x, y: q.y, n: q.n, alongX: q.alongX })), bird: bird ? { x: bird.x, y: bird.y } : null } : null;
  // (FLOOR 20: the Quiet Tower's stair at the stairhead (its middle, where he stands coming back down), its top (middle, reach, the
  // trapdoor's tile, where he stands coming up), where the two grounds part: act3/tower.gd)
  const T20 = level.land.tower;
  const tower = T20 ? { split: T20.split, stair: { x: T20.stair.x, y: T20.stair.y, back: { ...T20.stair.back } }, top: { cx: T20.top.cx, cy: T20.top.cy, r: T20.top.r, trap: { ...T20.top.trap }, arrive: { ...T20.top.arrive } } } : null;
  writeFileSync(`${OUT}/land.json`, JSON.stringify({ kind: level.land.kind, areas, lanes, ...(garden ? { garden } : {}), ...(masque ? { masque } : {}), ...(gallery ? { gallery } : {}), ...(keep ? { keep } : {}), ...(tower ? { tower } : {}), ...(quarry ? { quarry } : {}) }, null, 1));
  console.log(`land: ${level.land.kind}, ${areas.length} areas (${areas.map((a) => a.role).join(', ')}), ${lanes.length} lanes`);
}
