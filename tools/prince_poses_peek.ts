// The Prince's entrance: his poses looked at from many sides, to choose from (nothing baked).  npx tsx tools/prince_poses_peek.ts <out dir>
// With `stills` after it: the pictures the stills check stands in the room (godot/scripts/check_prince_poses.gd), nothing of them kept.
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import * as E from '../src/art/prince_entrance';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const C = E.CANVAS;
const TURNS = [0, 45, 90, 135, 180, -135, -122, -90, -45];
/** The way the offered mask looks, his own forward, left and up: tipped up off his palm. */
const GIFT: [number, number, number] = [0.5, 0.45, 0.74];
const HOLD: Pick<E.Say, 'left' | 'right'> = { left: [[0.7, -0.6, -0.4], 0.6], right: [[-0.5, 0.86, 0], 0.25] };
const BOW: E.Say = { fling: 0, gift: GIFT, left: [[0, 0, 1], 0.2], right: [[0.3, -0.3, 0.9], 0.2] };
const TOSS: E.Say = { fling: 0, left: [[0.35, 0.2, 0.9], 0.1], right: [[0, 1, 0], 0.4] };
const rows: [Parameters<typeof E.paintHim>[0], E.Say][] = [[E.waltz(0.2, 0.6, -52), { fling: 0.95, ...HOLD }], [E.waltz(1, 1, 6), { fling: 1, ...HOLD }], [E.bow(), BOW], [E.tossed(), TOSS]];
const W = C.w * TURNS.length;
const sheet = new Px(W, C.h * rows.length);
for (let i = 3; i < sheet.d.length; i += 4) { sheet.d[i - 3] = 44; sheet.d[i - 2] = 26; sheet.d[i - 1] = 34; sheet.d[i] = 255; }
rows.forEach(([p, s], r) => TURNS.forEach((d, c) => {
  const px = E.paintHim(p, s, d);
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) { const i = (y * C.w + x) * 4; if (px.d[i + 3]) sheet.d.set(px.d.subarray(i, i + 4), ((r * C.h + y) * W + c * C.w + x) * 4); }
}));
writeFileSync(`${out}/peek.png`, Buffer.from(encodePng(sheet.w, sheet.h, sheet.d)));
import * as K from '../src/art/prince_mask';
const save = (n: string, p: Px): void => writeFileSync(`${out}/${n}.png`, Buffer.from(encodePng(p.w, p.h, p.d)));
save('mask', K.greatMask(400, 300, 272, 16, -8, 9));
save('light', K.windowLight());
const v = K.throughIt();
const ins = K.insideOut();
save('view', v);
save('inside', ins);
const both = new Px(v.w, v.h);
for (let i = 0; i < v.d.length; i += 4) both.d.set((ins.d[i + 3] ? ins : v).d.subarray(i, i + 4), i);
save('through', both);

if (process.argv[3] === 'stills') {
  save('him_waltz1', E.paintHim(E.waltz(0.2, 0.6, -52), { fling: 0.95, ...HOLD }, 45));
  save('him_waltz2', E.paintHim(E.waltz(1, 1, 6), { fling: 1, ...HOLD }, -45));
  save('him_bow', E.paintHim(E.bow(), BOW, -130));
  save('him_toss', E.paintHim(E.tossed(), TOSS, -118));
}
