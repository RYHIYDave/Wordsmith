// WHAT STANDS ON FLOOR 12 AND WHERE, by name, for the place made solid (tools/solid_places.ts): as tools/floor5_things.ts does it: the level is made
// again as tools/godot_export.ts makes it, held to the layout in the game tile for tile, and what the game's own dresser laid is told:
// tools/floor12_things/floor12.json: things [name, x, y, solid, variant], traps, water (one digit a tile), zones (its walkway, cistern, grate, planks, dug).
//   npx tsx tools/floor12_things.ts
import fs from 'node:fs';
import { Game } from '../src/game/game';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
gameSwitches();
const L = JSON.parse(fs.readFileSync('godot/assets/floor12/layout.json', 'utf8'));
const game = new Game('warrior', L.seed);
game.depth = 12;
game.enterDungeon();
const V = game.level as any, F = V.floor, D = V.dress as any;
const off = (a: ArrayLike<number>, b: number[]): number => b.reduce((n, v, i) => n + (Number(a[i]) === Number(v) ? 0 : 1), 0);
console.log('tiles that differ from the game:', L.w === F.w ? off(F.tiles, L.tiles) : 'size!', 'walk:', off(V.walk, L.walk));
const out = {
  things: V.props.filter((p: any) => p.kind === 'piece' || !['chest', 'urn', 'barrel', 'lever'].includes(p.kind)).map((p: any) => [p.name ?? p.kind, p.x, p.y, p.solid ? 1 : 0, p.variant ?? 0]),
  traps: (D?.traps ?? []).map((t: any) => [t.name, t.x, t.y, t.w, t.h, t.at.x, t.at.y]),
  water: [...V.land.water].map(Number).join(''),
  zones: [...V.land.zones].map(Number).join(''),
  bells: V.land.bells ?? null,
  exit: V.land.exit,
  moments: (D?.moments ?? []).map((m: any) => [m.n, m.x, m.y]),
};
fs.writeFileSync('tools/floor12_things/floor12.json', JSON.stringify(out));
for (const t of out.things) console.log(t.join(' | '));
console.log(JSON.stringify(out.traps), JSON.stringify(out.bells), JSON.stringify(out.exit), JSON.stringify(out.moments));
process.exit(0);
