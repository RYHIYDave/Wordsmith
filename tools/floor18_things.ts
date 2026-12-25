// WHAT STANDS ON FLOOR 18 AND WHERE, by name, for the place made solid (tools/solid_places.ts): its recorded look has pictures only, so the
// level is made again as tools/godot_export.ts makes it and held to the layout in the game tile for tile. Writes tools/floor18_things.json.
//   npx tsx tools/floor18_things.ts
import fs from 'node:fs';
import { Game } from '../src/game/game';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
gameSwitches();
const game = new Game('warrior', 1);
game.depth = 18;
game.enterDungeon();
const V = game.level, F = V.floor, L = JSON.parse(fs.readFileSync('godot/assets/floor18/layout.json', 'utf8')), G = V.land!.gallery!;
const off = (a: ArrayLike<number>, b: number[]): number => b.reduce((n, v, i) => n + (a[i] === v ? 0 : 1), 0);
console.log('tiles that differ from the game:', off(F.tiles, L.tiles), 'walk:', off(V.walk, L.walk));
const holes: [number, number][] = [];
for (let i = 0; i < F.w * F.h; i++) if (G.holes[i]) holes.push([i % F.w, Math.floor(i / F.w)]);
const out = {
  things: V.props.filter((p) => p.kind === 'piece').map((p) => [p.name, p.x, p.y, p.solid ? 1 : 0, p.variant ?? 0]),
  flat: ((V.dress as any)?.tiles ?? []).map((t: any) => [t.name, t.i % F.w, Math.floor(t.i / F.w)]),
  rooms: G.rooms, runners: G.runners, ways: G.ways, holes,
};
fs.writeFileSync('tools/floor18_things.json', JSON.stringify(out));
console.log(JSON.stringify(out.things), '\n', JSON.stringify([out.flat, out.rooms, out.runners, out.ways, holes]));
process.exit(0);
