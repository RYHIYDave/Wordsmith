// WHAT STANDS ON FLOOR 19 AND WHERE, by name, for the place made solid (tools/solid_places.ts): as tools/floor5_things.ts does it: the level is
// made again as tools/godot_export.ts makes it, held to the layout in the game tile for tile, and what the game's own dresser laid is told:
// tools/floor19_things/floor19v2.json: things [name, x, y, solid, variant], walls [name, tile, side], flat [name, tile], zones (KP_ZONE, a digit a tile).
//   WS_LEVELS2=1 npx tsx tools/floor19_things.ts
import fs from 'node:fs';
import { Game } from '../src/game/game';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
gameSwitches();
const L = JSON.parse(fs.readFileSync('godot/assets/floor19v2/layout.json', 'utf8'));
const game = new Game('warrior', L.seed);
game.depth = 19;
game.enterDungeon();
const V = game.level as any, F = V.floor, D = V.dress as any;
const off = (a: ArrayLike<number>, b: number[]): number => b.reduce((n, v, i) => n + (Number(a[i]) === Number(v) ? 0 : 1), 0);
console.log('tiles that differ from the game:', L.w === F.w ? off(F.tiles, L.tiles) : `size! ${F.w}x${F.h}`, 'walk:', off(V.walk, L.walk));
const K = V.land.keep ?? V.land;
console.log(Object.keys(V.land), Object.keys(K), Object.keys(D ?? {}));
const out = {
  things: V.props.filter((p: any) => p.kind === 'piece' || !['chest', 'urn', 'barrel', 'lever'].includes(p.kind)).map((p: any) => [p.name ?? p.kind, p.x, p.y, p.solid ? 1 : 0, p.variant ?? 0]),
  walls: (D?.wall ?? []).map((w: any) => [w.name, w.i, w.side]),
  flat: (D?.tiles ?? []).map((t: any) => [t.name, t.i]),
  traps: (D?.traps ?? []).map((t: any) => [t.name, t.x, t.y, t.w, t.h]),
  zones: [...V.land.zones].map(Number).join(''),
};
fs.writeFileSync('tools/floor19_things/floor19v2.json', JSON.stringify(out));
for (const t of [...out.things, ...out.walls, ...out.flat, ...out.traps]) console.log(t.join(' '));
process.exit(0);
