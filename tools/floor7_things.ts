// WHAT STANDS ON FLOOR 7 AND WHERE, by name, for the place made solid (tools/solid_places.ts): as tools/floor5_things.ts does it: the level is made
// again as the game's exporter made it, held to the layout in the game tile for tile. tools/floor7_things.json: laying -> [name, x, y, solid, frame].
//   WS_LONGER=7 WS_OUT_SUFFIX=v3 npx tsx tools/floor7_things.ts
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Game } from '../src/game/game';
import { LOOKOUT_ART } from '../src/game/longer_floors';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
gameSwitches();
LOOKOUT_ART.on = true;
const layings = JSON.parse(fs.readFileSync('godot/assets/newfloor/layouts.json', 'utf8')).floor7v3.layings as { name: string; seed: number }[];
const all: Record<string, unknown> = {};
for (const { name, seed } of layings) {
  const game = new Game('warrior', seed);
  game.depth = 7;
  game.enterDungeon();
  const V = game.level as any, F = V.floor, f = `godot/assets/${name}/layout.json`;
  const L = JSON.parse((fs.existsSync(f) ? fs.readFileSync(f) : gunzipSync(fs.readFileSync(f + '.gz'))).toString());
  const off = (a: ArrayLike<number>, b: number[]): number => b.reduce((n, v, i) => n + (a[i] === v ? 0 : 1), 0);
  console.log(name, 'tiles that differ from the game:', L.w === F.w ? off(F.tiles, L.tiles) : 'size!', 'walk:', off(V.walk, L.walk));
  const T = V.props.filter((p: any) => p.kind === 'piece').map((p: any) => [p.name, +p.x.toFixed(3), +p.y.toFixed(3), p.solid ? 1 : 0, p.frame ?? p.f ?? 0]);
  // (every tile that is shut must show why)
  let bare = 0;
  const at: number[][] = [];
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
    const c = j * L.w + i;
    if (L.tiles[c] !== 1 || L.walk[c]) continue;
    if (V.props.some((p: any) => Math.abs(p.x - i - 0.5) < 1.6 && Math.abs(p.y - j - 0.5) < 1.6)) continue;
    bare++;
    at.push([i, j]);
  }
  console.log(' shut tiles with no thing near:', bare, JSON.stringify(at.slice(0, 40)));
  all[name] = T;
  const c: Record<string, number> = {};
  for (const t of T) c[t[0]] = (c[t[0]] ?? 0) + 1;
  console.log(' ', JSON.stringify(c));
  if (name === 'floor7v3') console.log(JSON.stringify(V.props.find((p: any) => p.kind === 'piece')), JSON.stringify(T.filter((t: any) => t[1] < 45)), JSON.stringify(T.filter((t: any) => Math.hypot(t[1] - 229.3, t[2] - 90.3) < 8)));
}
fs.writeFileSync('tools/floor7_things.json', JSON.stringify(all));
process.exit(0);
