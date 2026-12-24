// WHAT STANDS ON FLOOR 5 AND WHERE, by name, for the place made solid (tools/solid_places.ts): its recorded look has pictures only, so the
// level is made again as tools/godot_export.ts makes it, held to the layout in the game tile for tile, and what the game's own dresser laid is
// told: tools/floor5_things/<laying>.json: things [name, x, y, solid], walls [name, tile, side], flat [name, tile], rails and cracks [name, tile], ways into the temple.
//   WS_OPEN_ROOMS=1 WS_LONGER=3,4,5 WS_OUT_SUFFIX=v4 npx tsx tools/floor5_things.ts
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Game } from '../src/game/game';
import { gameSwitches } from './godot_switches';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
gameSwitches();
const layings = JSON.parse(fs.readFileSync('godot/assets/newfloor/layouts.json', 'utf8')).floor5v4.layings as { name: string; seed: number }[];
for (const { name, seed } of layings) {
  const game = new Game('warrior', seed);
  game.depth = 5;
  game.enterDungeon();
  const V = game.level, F = V.floor, f = `godot/assets/${name}/layout.json`;
  const L = JSON.parse((fs.existsSync(f) ? fs.readFileSync(f) : gunzipSync(fs.readFileSync(f + '.gz'))).toString());
  const off = (a: ArrayLike<number>, b: number[]): number => b.reduce((n, v, i) => n + (a[i] === v ? 0 : 1), 0);
  console.log(name, 'tiles that differ from the game:', L.w === F.w ? off(F.tiles, L.tiles) : 'size!', 'walk:', off(V.walk, L.walk));
  const D = V.dress as any, P = V.lair!;
  const out = {
    part: Buffer.from(P.part).toString('base64').length ? [...P.part].join('') : '',
    ways: P.thresholds,
    things: V.props.filter((p) => p.kind === 'piece' || !['chest', 'urn', 'barrel', 'lever'].includes(p.kind)).map((p) => [p.name ?? p.kind, p.x, p.y, p.solid ? 1 : 0]),
    walls: (D?.wall ?? []).map((w: any) => [w.name, w.i, w.side]),
    flat: (D?.tiles ?? []).map((t: any) => [t.name, t.i]),
    moments: (D?.moments ?? []).map((m: any) => [m.n, m.x, m.y]),
    rails: P.rails.map((r) => [r.name, r.i]),
    cracks: P.cracks.map((r) => [r.name, r.i]),
  };
  fs.writeFileSync(`tools/floor5_things/${name}.json`, JSON.stringify(out));
  const c: Record<string, number> = {};
  for (const t of out.things) c[`${t[0]}${t[3] ? '' : ' (flat)'}`] = (c[`${t[0]}${t[3] ? '' : ' (flat)'}`] ?? 0) + 1;
  const w: Record<string, number> = {};
  for (const t of [...out.walls, ...out.flat]) w[t[0]] = (w[t[0]] ?? 0) + 1;
  console.log(' things', JSON.stringify(c), '\n walls+flat', JSON.stringify(w), '\n ways', JSON.stringify(out.ways), 'rails', out.rails.length, 'moments', JSON.stringify(out.moments));
}
process.exit(0);
