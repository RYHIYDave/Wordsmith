// THE PRINCE'S ENTRANCE, BAKED FOR GODOT (src/art/prince_scene.ts, prince_entrance.ts, prince_mask.ts; played by
// godot/scripts/boss_cines/prince.gd). As the Carrion Queen's: figures of their own, let go of as his fight begins; nothing of his fight's
// files is opened.   npx tsx tools/bake_prince_entrance.ts   (run again, the same bytes)
// Makes godot/assets/monsters/prince_entrance (him), prince_entrance_props (the light and the shadows on the floor, the mask in the air, from
// the inside, what is seen through it, its halves) and godot/scripts/prince_entrance_times.gd. Then: godot --headless --path godot --import
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { CANVAS, paintHim } from '../src/art/prince_entrance';
import * as K from '../src/art/prince_mask';
import * as S from '../src/art/prince_scene';
import { Sheets, cut } from './scene_sheets';

const run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));

const him = new Sheets();
const ROUND = Math.round(S.ROUND * 30);
const waltz = run(ROUND, (i) => { const w = S.waltzAt(i / 30); return him.add(cut(paintHim(w.pose, w.say, S.TURN, i / 30), CANVAS.ax, CANVAS.ay)); });
const offer = run(Math.round(S.LONG * 30), (i) => { const w = S.offerAt(i / 30); return him.add(cut(paintHim(w.pose, w.say, S.TURN, i / 30), CANVAS.ax, CANVAS.ay)); });
him.save('prince_entrance', [['idle', 30, waltz], ['waltz', 30, waltz], ['offer', 30, offer]], {});

const props = new Sheets();
const L = K.windowLight();
const floor = (p: Px): number => props.add(cut(p, K.POOL.ax, K.POOL.ay));
const FLIGHT = 22;
const seen: number[] = [];
const pics: Record<string, number[]> = {
  light: [floor(L)],
  // (the shadows at 15 a second: the floor's own slow time)
  dance: run(ROUND / 2, (i) => floor(S.waltzShadow(i / 15))),
  leave: run(Math.round((S.LETGO + 0.3) * 15), (i) => floor(S.offerShadow(i / 15))),
  flight: run(FLIGHT, (i) => { const f = K.flightAt(i / (FLIGHT - 1)); const tall = Math.min(K.PAINTED, f.tall); const w = Math.ceil(tall * 1.15) + 8; return props.add(cut(K.greatMask(w, w, tall, f.yaw, f.pitch, f.roll), w / 2, w / 2)); }),
  view: [props.add({ px: K.throughIt(), ax: K.INSIDE.w / 2, ay: 150 })],
  seen: (() => {
    const at: number[] = [];
    for (let t = 0.2; t < K.LOOK.back - 1e-6; t += 1 / 15) at.push(t);
    for (let t = K.LOOK.back; t <= K.LOOK.hit + 1e-6; t += 1 / 30) at.push(t);
    seen.push(...at);
    return at.map((t) => props.add({ px: K.seenAt(t), ax: K.INSIDE.w / 2 - K.SEEN.x, ay: 150 - K.SEEN.y }));
  })(),
  whole: [props.add(cut(K.insideOut(), K.INSIDE.w / 2, K.INSIDE.h / 2))],
  inside: K.halves().map((p) => props.add(cut(p, K.INSIDE.w / 2, K.INSIDE.h / 2))),
  // (its halves on the floor, face up, rocking: from tipped one way to tipped the other)
  half0: run(9, (i) => props.add(cut(K.greatMask(80, 80, 35, -10, -26 + (i - 4) * 6, -26 + (i - 4) * 4, 'L'), 40, 44))),
  half1: run(9, (i) => props.add(cut(K.greatMask(80, 80, 35, 12, -26 - (i - 4) * 6, 38 + (i - 4) * 4, 'R'), 40, 44))),
};
props.save('prince_entrance_props', [], pics);
const PALM0 = S.PALM_FROM;
const palm: (readonly [number, number])[] = [];
for (let i = Math.round(PALM0 * 30); ; i++) {
  const q = S.palmAt(i / 30);
  if (!q) break;
  palm.push(q);
}
const T: [string, number, string][] = [
  ['ROUND', S.ROUND, 'one round of the waltz, four steps'], ['REACH', S.REACH, 'his hand into his coat'], ['BOW', S.BOW, 'he begins to bow'], ['HELD', S.HELD, 'the bow, held'],
  ['LETGO', S.LETGO, 'the mask leaves his hand'], ['SALUTE', K.LOOK.there, 'through its eyes: his blade before his face'], ['GO', K.LOOK.go, 'he lunges'], ['HIT', K.LOOK.hit, 'the point at our eye'],
];
writeFileSync('godot/scripts/prince_entrance_times.gd', `## WRITTEN BY tools/bake_prince_entrance.ts, never by hand: the times of the Prince's entrance as drawn: from the clock's stroke, then from when the
## mask has closed over us (src/art/prince_scene.ts, prince_mask.ts).
extends RefCounted

${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${v.toFixed(4)}`).join('\n')}
## (how tall the mask in the air stands on the screen, dots, picture by picture; and how tall it is ever painted)
const TALL := [${run(FLIGHT, (i) => Math.round(K.flightAt(i / (FLIGHT - 1)).tall)).join(', ')}]
const PAINTED := ${K.PAINTED}
## (where the mask lies on his palm, dots from his feet, every thirtieth of a second from PALM_FROM till he lets it go)
const PALM_FROM := ${PALM0.toFixed(4)}
const PALM := [${palm.map((q) => `Vector2(${q[0].toFixed(1)}, ${q[1].toFixed(1)})`).join(', ')}]
## (when each picture of what is seen through it comes)
const SEEN_AT := [${seen.map((t) => t.toFixed(3)).join(', ')}]
`);
