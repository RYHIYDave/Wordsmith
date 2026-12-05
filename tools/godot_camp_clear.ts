// THE GODOT PORT: THE CITY TOWN CLEARED (art/hub2_camp.ts CITY_TOWN_CLEAR), the camp inside Vellum's gate as the game makes it
// with the switch on: godot/assets/campclear/layout.json, laid as tools/godot_town.ts lays the camp's (godot/assets/camp/), for
// godot/scripts/town.gd with the Godot version's CITY_TOWN_CLEAR on (main.gd). Its look: node tools/godot_record.mjs camp
// --suffix clear (godot/assets/looks/campclear*).
//   npx tsx tools/godot_camp_clear.ts [seed]
import { mkdirSync, writeFileSync } from 'node:fs';
import { gameSwitches } from './godot_switches';
import { Game } from '../src/game/game';
import { CITY_TOWN_CLEAR } from '../src/art/hub2_camp';

gameSwitches();
CITY_TOWN_CLEAR.on = true;
const seed = Number(process.argv[2] ?? 1) >>> 0;
const cg = new Game('warrior', seed);
(cg as unknown as { wayDepth: number }).wayDepth = 11;
cg.depth = 10;
(cg as unknown as { enterTown(by?: string): void }).enterTown('gate');
const CL = cg.level;
const cf = CL.floor;
mkdirSync('godot/assets/campclear', { recursive: true });
writeFileSync('godot/assets/campclear/layout.json', JSON.stringify({
  depth: 0, camp: true, seed, w: cf.w, h: cf.h, tiles: Array.from(cf.tiles), variant: Array.from(cf.variant), walk: Array.from(CL.walk),
  start: { x: cg.hero.x, y: cg.hero.y, fx: cg.hero.fx, fy: cg.hero.fy },
  rooms: cf.rooms.map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h })),
  props: CL.props.map((p) => ({ kind: p.kind, name: (p as unknown as { name?: string }).name ?? null, x: p.x, y: p.y, variant: p.variant, solid: p.solid })),
  stair: null, shaft: null, gate: null, ring: null,
  stations: CL.stations,
  way: CL.ways?.way ? { x: CL.ways.way.x, y: CL.ways.way.y } : null,
  onward: CL.ways?.onward ? { x: CL.ways.onward.x, y: CL.ways.onward.y } : null,
}));
console.log(`campclear: ${cf.w}x${cf.h}, ${CL.props.length} pieces, ${CL.stations.length} services; he comes in at ${cg.hero.x},${cg.hero.y}; its waypoint ${CL.ways?.way ? `${CL.ways.way.x},${CL.ways.way.y}` : 'none'}; its way on ${CL.ways?.onward ? `${CL.ways.onward.x},${CL.ways.onward.y}` : 'none'}`);
