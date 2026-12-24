// WHAT STANDS WHERE ON FLOOR 3, by name, for its new place (src/art/iron_prison.ts): the floor's recorded look keeps pictures without names, so
// each laying is laid again here by the game's own map-maker, held against its layout.json tile by tile, and its things written down.
//   WS_OPEN_ROOMS=1 WS_LONGER=3,4,5 WS_OUT_SUFFIX=v4 npx tsx tools/iron_prison_things.ts      -> tools/iron_prison_things.json
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { paintWithoutCanvas } from '../tests/helpers';
import { Game } from '../src/game/game';
import { gameSwitches } from './godot_switches';

paintWithoutCanvas();
gameSwitches();
const out: Record<string, unknown> = {};
for (const name of ['floor3v4', 'floor3v4_n1', 'floor3v4_n2', 'floor3v4_n3']) {
  const f = `godot/assets/${name}/layout.json`, t = JSON.parse(existsSync(f) ? readFileSync(f, 'utf8') : gunzipSync(readFileSync(`${f}.gz`)).toString());
  const g = new Game('warrior', t.seed);
  g.depth = 3;
  g.enterDungeon();
  const l = g.level as any;
  if (t.tiles.some((v: number, i: number) => v !== l.floor.tiles[i]) || t.walk.some((v: number, i: number) => v !== l.walk[i])) throw new Error(`${name}: laid again it is another floor`);
  const own = new Set(['chest', 'barrel', 'urn', 'lever', 'body']);
  out[name] = {
    things: l.props.filter((p: any) => !own.has(p.kind)).map((p: any) => ({ what: p.name ?? p.kind, x: p.x, y: p.y, solid: p.solid })),
    story: l.dress.story,
    moments: l.dress.moments,
  };
  console.log(name, (out[name] as any).things.length);
}
writeFileSync('tools/iron_prison_things.json', JSON.stringify(out));
