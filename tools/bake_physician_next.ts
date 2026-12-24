// THE PHYSICIAN'S ENTRANCE, THE NEXT BED, BAKED FOR GODOT (src/art/physician_next.ts, physician_beds.ts; played by
// godot/scripts/boss_cines/physician.gd): figures of their own beside his fight's, none of whose files is opened.
//   npx tsx tools/bake_physician_next.ts     (run again, the same bytes)
// Makes godot/assets/monsters/physician_next (him, his arms, the dead man, the lamp swinging: let go of as his fight begins), physician_bed (the
// empty table made ready and the lamp hung over it: kept through his fight) and godot/scripts/physician_next_times.gd. Then: godot --headless
// --path godot --import
import { writeFileSync } from 'node:fs';
import { Sheets } from './entrance_sheets';
import type { Px, Sprite } from '../src/engine/px';
import * as K from '../src/art/physician_beds';
import * as N from '../src/art/physician_next';

const FPS = 24;
const { T } = N;
const run = <X>(n: number, f: (i: number) => X): X[] => Array.from({ length: n }, (_, i) => f(i));
const all = new Sheets();
const him = (t: number, over = false): number => {
  const p = N.paintNext(N.himAt(t), over);
  return all.add(p.px, N.CANVAS.ax, N.CANVAS.ay, over ? [] : p.lights);
};
const thing = (to: Sheets, s: Sprite): number => to.add((s as unknown as { img: Px }).img, s.ax * 2, s.ay * 2);
const n = Math.round(T.OVER * FPS);
const round = Math.round(T.NOD * 2 * FPS);
const last = N.paintStand();
const lists: [string, number, number[]][] = [
  // (before you come: he counts, round and round)
  ['idle', FPS, run(round, (i) => him((i / round) * T.NOD * 2))],
  ['scene', FPS, [...run(n, (i) => him(i / FPS)), all.add(last.px, N.CANVAS.ax, N.CANVAS.ay, last.lights)]],
];
const TILT = 5;
const pics = {
  fps: FPS,
  // (his arms over the table, till he has the cane and stands up from it)
  arms: run(Math.round((T.TAKE + 0.15) * FPS), (i) => him(i / FPS, true)),
  dead: run(Math.round((T.TAKE + 0.1) * FPS), (i) => thing(all, K.deadBed(N.deadAt(i / FPS)))),
  lamp: run(15, (i) => thing(all, K.lampAlone((i - 7) * TILT))),
  tilt: TILT,
  // (where the end of the cane is, from his place on the floor, from TAKE on: the chain is caught on it)
  cane: run(n, (i) => N.caneEnd(N.himAt(i / FPS)).map((v) => Math.round(v * 10) / 10)),
  stands: [(N.AT_TABLE[0] - N.AT_TABLE[1]) * 0.8, (N.AT_TABLE[0] + N.AT_TABLE[1]) * 0.4],
};
all.write('physician_next', lists, { pics });

const bed = new Sheets();
bed.write('physician_bed', [], { pics: { empty: thing(bed, K.emptyBed()), lamp: thing(bed, K.lampAlone()) } });

writeFileSync('godot/scripts/physician_next_times.gd', `## WRITTEN BY tools/bake_physician_next.ts, never by hand: when each thing of the Physician's entrance happens, seconds from its beginning
## (src/art/physician_next.ts T).
extends RefCounted

${Object.entries(T).map(([k, v]) => `const ${k} := ${v}`).join('\n')}
`);
