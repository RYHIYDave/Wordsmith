// THE PHYSICIAN'S ENTRANCE, THE NEXT BED, BAKED FOR GODOT (src/art/physician_next.ts, physician_beds.ts; played by
// godot/scripts/boss_cines/physician.gd): one figure of its own beside his fight's, none of whose files is opened.
//   npx tsx tools/bake_physician_next.ts     (run again, the same bytes)
// Makes godot/assets/monsters/physician_next (.json, -0.png). Then: godot --headless --path godot --import
import { Sheets } from './entrance_sheets';
import type { Px, Sprite } from '../src/engine/px';
import * as K from '../src/art/physician_beds';
import * as N from '../src/art/physician_next';

const all = new Sheets();
const him = (q: N.Said, arm = false): number => {
  const p = N.paintNext(q, arm);
  const c = N.canvasFor(q.way);
  return all.add(p.px, c.ax, c.ay, arm ? [] : p.lights);
};
const thing = (s: Sprite): number => all.add((s as unknown as { img: Px }).img, s.ax * 2, s.ay * 2);
const lists: [string, number, number[]][] = [
  ['idle', 10, [him(N.counts)]],
  ['drags', 30, [him(N.drags)]],
  ['points', 30, [him(N.points)]],
];
const pics = {
  // (the arm he reaches over the table with, laid over it)
  arm: him(N.counts, true),
  held: thing(K.deadBed({ held: N.WRIST, over: 0 })),
  covered: thing(K.deadBed({ over: 1 })),
  empty: thing(K.emptyBed()),
  lamp: thing(K.lampAlone()),
  // (where the end of the cane is, from his place on the floor: the chain is caught on it)
  cane: N.caneEnd(N.drags),
  stands: [(N.AT_TABLE[0] - N.AT_TABLE[1]) * 0.8, (N.AT_TABLE[0] + N.AT_TABLE[1]) * 0.4],
};
all.write('physician_next', lists, { pics });
