// WHAT STANDS ON FLOOR 9 AND WHERE, by name, for the place made solid (tools/solid_places.ts), as tools/floor5_things.ts does for floor 5: the level
// is made again as tools/godot_export.ts makes it, held to the layout in the game tile for tile, and what the game's own dresser laid is told.
//   WS_OPEN_ROOMS=1 npx tsx tools/floor9_things.ts
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Game } from '../src/game/game';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
gameSwitches();
const all: Record<string, unknown> = {};
for (const { name, seed } of JSON.parse(fs.readFileSync('godot/assets/newfloor/layouts.json', 'utf8')).floor9.layings as { name: string; seed: number }[]) {
  const game = new Game('warrior', seed);
  game.depth = 9;
  game.enterDungeon();
  const V = game.level as any, F = V.floor, f = `godot/assets/${name}/layout.json`;
  const L = JSON.parse((fs.existsSync(f) ? fs.readFileSync(f) : gunzipSync(fs.readFileSync(f + '.gz'))).toString());
  const off = (a: ArrayLike<number>, b: number[]): number => b.reduce((n, v, i) => n + (a[i] === v ? 0 : 1), 0);
  console.log(name, seed, 'tiles that differ from the game:', L.w === F.w ? off(F.tiles, L.tiles) : 'size!', 'walk:', L.w === F.w ? off(V.walk, L.walk) : '');
  if (process.env.WS_TELL) for (const k of Object.keys(V)) { let s = ''; try { s = JSON.stringify(V[k])?.slice(0, 160) ?? String(V[k]); } catch { s = '(round)'; } console.log('  ', k, s); }
  const things = V.props.map((p: any) => [p.name ?? p.kind, +p.x.toFixed(3), +p.y.toFixed(3), p.solid ? 1 : 0, p.kind]);
  all[name] = { things, land: V.land ?? null };
  const c: Record<string, number> = {};
  for (const t of things) c[`${t[0]}${t[3] ? '' : ' (flat)'}`] = (c[`${t[0]}${t[3] ? '' : ' (flat)'}`] ?? 0) + 1;
  console.log(JSON.stringify(c));
}
fs.writeFileSync('tools/floor9_things.json', JSON.stringify(all));
process.exit(0);
