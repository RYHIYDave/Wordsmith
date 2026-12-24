// WHAT STANDS WHERE ON FLOOR 4 (its look's files do not say what a piece is): each laying laid again by the game's own map-maker with its own
// seed, held against its layout.json tile for tile, and its pieces by name written to tools/floor4_things.json (read by tools/solid_places.ts).
//   WS_OPEN_ROOMS=1 WS_LONGER=3,4,5 WS_OUT_SUFFIX=v4 npx tsx tools/floor4_things.ts
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';
import { Game } from '../src/game/game';
paintWithoutCanvas();
gameSwitches();
const r2 = (v: number): number => Math.round(v * 1000) / 1000;
const out: Record<string, unknown> = {};
for (const [name, seed] of [['floor4v4', 2101], ['floor4v4_n1', 105], ['floor4v4_n2', 106], ['floor4v4_n3', 107]] as const) {
  const f = `godot/assets/${name}/layout.json`, own = JSON.parse(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : gunzipSync(fs.readFileSync(f + '.gz')).toString());
  const g = new Game('warrior', seed);
  g.depth = 4;
  g.enterDungeon();
  const L = g.level as any;
  const off = own.tiles.filter((t: number, i: number) => t !== L.floor.tiles[i]).length;
  const things = L.props.filter((p: any) => !['chest', 'urn', 'barrel', 'lever'].includes(p.kind)).map((p: any) => [p.kind === 'piece' ? p.name : p.kind, r2(p.x), r2(p.y), p.solid ? 1 : 0]);
  const d = L.dress ?? {};
  out[name] = { things, wall: d.wall.map((t: any) => [t.name, t.i, t.side]), tiles: d.tiles.map((t: any) => [t.name, t.i, t.frame ?? 0]), moments: d.moments, wayIn: L.chapel.wayIn, breaks: L.chapel.breaks };
  console.log(name, 'tiles that differ', off, 'walk', own.walk.filter((t: number, i: number) => t !== L.walk[i]).length, 'things', things.length, 'dress', 'wall', d.wall.length, 'tiles', d.tiles.length);
}
fs.writeFileSync('tools/floor4_things.json', JSON.stringify(out));
