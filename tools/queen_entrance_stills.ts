// THE CARRION QUEEN'S ENTRANCE, ITS STILLS' PICTURES painted into a folder (src/art/carrion_queen2_entrance.ts, src/art/queen_perch.ts), for
// godot/scripts/check_queen_poses.gd to lay in the game (nothing baked, nothing in the game's own folders):
//   npx tsx tools/queen_entrance_stills.ts <dir>
//   WS_LAYING=floor7v3 WS_QP=poses WS_QP_ART=<dir> xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- \
//     --only=queenposes --shots=<ABS dir> --phone=1266x585 --touch=1
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import * as Q from '../src/art/carrion_queen2_entrance';
import * as N from '../src/art/queen_perch';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const at: Record<string, number[]> = {};
const put = (name: string, h: N.Held): void => {
  writeFileSync(`${dir}/${name}.png`, Buffer.from(encodePng(h.px.w, h.px.h, h.px.d)));
  at[name] = [h.ax, h.ay];
};
put('cracks', N.cracks());
[46, 34, 28, 22, 16, 12, 9, 6].forEach((r, k) => put(`chunk_${k}`, N.chunk(k, r)));
put('dust_near', N.dust(true, 0.35));
put('dust_far', N.dust(false, 0.35));
const BLOWN: [number, number, number, number][] = [[190, -0.6, 0.14, 1], [120, 0.5, -0.12, 0.8], [84, -1.4, 0.1, 1], [60, 1.9, 0.16, 0.7], [46, 2.6, -0.1, 1]];
BLOWN.forEach(([len, turn, bow, flat], k) => put(`blown_${k}`, N.feather(len, turn, bow, flat, true)));
put('feather', N.feather(78, -0.3, 0.1, 0.9));
const C = Q.QE_CANVAS;
put('land', { px: Q.paintEntrance(Q.landPose()).px, ax: C.ax, ay: C.ay });
for (const v of ['front', 'frontL'] as const) put(`scream_${v}`, { px: Q.paintEntrance(Q.screamPose(), 0, v).px, ax: C.ax, ay: C.ay });
const plan = Q.shadowPlan();
const sh = new Px(760, 460);
plan.forEach((v, i) => sh.d.set([255, 255, 255, v], i * 4));
put('shadow', { px: sh, ax: 380, ay: 230 });
writeFileSync(`${dir}/art.json`, JSON.stringify(at));
