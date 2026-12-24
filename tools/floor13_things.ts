// WHAT STANDS ON FLOOR 13 AND WHERE, by name, for the place made solid (tools/solid_places.ts), as tools/floor5_things.ts does for floor 5: the
// level is made again as tools/godot_export.ts makes it, held to the layout in the game tile for tile, and what the game's own dresser laid is told.
//   npx tsx tools/floor13_things.ts
import fs from 'node:fs';
import { Game } from '../src/game/game';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
gameSwitches();
const L = JSON.parse(fs.readFileSync('godot/assets/floor13/layout.json', 'utf8'));
const game = new Game('warrior', L.seed);
game.depth = 13;
game.enterDungeon();
const V = game.level as any, F = V.floor;
const off = (a: ArrayLike<number>, b: number[]): number => b.reduce((n, v, i) => n + (a[i] === v ? 0 : 1), 0);
console.log('tiles that differ from the game:', L.w === F.w ? off(F.tiles, L.tiles) : 'size!', 'walk:', off(V.walk, L.walk));
const { river, race, bridges, tracks, yards, bells } = V.land;
const out = { things: V.props.map((p: any) => [p.name ?? p.kind, p.x, p.y, p.solid ? 1 : 0, p.kind]), land: { river, race, bridges, tracks, yards, bells } };
fs.writeFileSync('tools/floor13_things.json', JSON.stringify(out));
const c: Record<string, number> = {};
for (const t of out.things) c[`${t[0]}${t[3] ? '' : ' (flat)'}`] = (c[`${t[0]}${t[3] ? '' : ' (flat)'}`] ?? 0) + 1;
console.log(JSON.stringify(c));
process.exit(0);
