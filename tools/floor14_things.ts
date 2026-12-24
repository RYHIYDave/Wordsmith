// WHAT STANDS ON FLOOR 14 AND WHERE, by name, for the place made solid (tools/solid_places.ts): its recorded look has pictures only, so the level is
// made again as tools/godot_export.ts makes it and held to the layout in the game tile for tile: tools/floor14_things.json: things [name, x, y, solid,
// frame], walls [name, tile, side, frame], flat [name, tile], moments, bells, zones (HOUSE_ZONE, a figure a tile), areas.
//   npx tsx tools/floor14_things.ts
import fs from 'node:fs';
import { Game } from '../src/game/game';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
gameSwitches();
const game = new Game('warrior', 1);
game.depth = 14;
game.enterDungeon();
const V = game.level, F = V.floor, L = JSON.parse(fs.readFileSync('godot/assets/floor14/layout.json', 'utf8'));
const off = (a: ArrayLike<number>, b: number[]): number => b.reduce((n, v, i) => n + (a[i] === v ? 0 : 1), 0);
console.log('tiles that differ from the game:', L.w === F.w ? off(F.tiles, L.tiles) : 'size!', 'walk:', off(V.walk, L.walk));
const D = V.dress as any, land = (F as any).land;
const out = {
  things: V.props.map((p: any) => [p.name ?? p.kind, p.x, p.y, p.solid ? 1 : 0, p.variant ?? 0, p.state ?? 0]),
  walls: (D?.wall ?? []).map((w: any) => [w.name, w.i, w.side, w.frame ?? 0]),
  flat: (D?.tiles ?? []).map((t: any) => [t.name, t.i]),
  moments: D?.moment ?? D?.moments ?? null,
  bells: land?.bells ?? null,
  zones: land?.zones ? [...land.zones].join('') : '',
  areas: land?.areas ?? [],
};
fs.writeFileSync('tools/floor14_things.json', JSON.stringify(out));
const c: Record<string, number> = {};
for (const t of [...out.things.map((t: any) => `${t[0]} s${t[3]} v${t[4]}`), ...out.walls.map((t: any) => `WALL ${t[0]} side ${t[2]} f${t[3]}`), ...out.flat.map((t: any) => `FLAT ${t[0]}`)]) c[t] = (c[t] ?? 0) + 1;
console.log(c, out.moments, JSON.stringify(out.bells), JSON.stringify(out.areas));
process.exit(0);
