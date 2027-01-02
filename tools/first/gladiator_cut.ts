// THE GLADIATOR CUT OUT, one dot to a dot, on a clear ground; today's too: node --import tsx tools/first/gladiator_cut.ts <folder> [--old] [--all]
//   his stand and his run from the eight sides (--all), or the four that are shown: the front left, from behind, running, the great turn is BLOWS' work
import fs from 'node:fs';
import { GF_SIDES } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { paintGladiator } from '../../src/art/first/gladiator';
import { GF_RUN, GF_STAND, GF_TOWN, gfLoop } from '../../src/art/first/gladiator_gait';
import { MOVES, poseAt } from '../../src/art/heroes6/gladiator_moves';
import { paintGladiator as paintOld } from '../../src/art/heroes6/gladiator';
import type { Px } from '../../src/engine/px';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const dir = process.argv[2] ?? '.', has = (s: string): boolean => process.argv.includes(s);
fs.mkdirSync(dir, { recursive: true });
/** Cut to him, two dots clear all round; tells where the floor point under him lies. */
function cut(px: Px, ax: number, ay: number, name: string): void {
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (let i = 0; i < px.w * px.h; i++) if (px.d[i * 4 + 3]) { const x = i % px.w, y = Math.floor(i / px.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 -= 2; y0 -= 2; x1 += 3; y1 += 3;
  const w = x1 - x0, h = y1 - y0, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let q = 0; q < 4; q++) b[(y * w + x) * 4 + q] = px.d[((y + y0) * px.w + x + x0) * 4 + q];
  fs.writeFileSync(`${dir}/${name}.png`, encodePng(w, h, b));
  foot[name] = [ax - x0, ay - y0];
}
const foot: Record<string, readonly [number, number]> = {};
const stand = gfLoop(GF_STAND), run = gfLoop(GF_RUN), town = gfLoop(GF_TOWN);
const now = (l: typeof stand, i: number, side: GfSide, name: string): void => { const f = paintGladiator(l[i].p, side, { loose: l[i].loose }); cut(f.drawn.px, f.cam.ax, f.cam.ay, name); };
if (has('--all')) for (const s of Object.keys(GF_SIDES) as GfSide[]) { now(stand, 0, s, `stand_${s}`); now(run, 0, s, `run_${s}`); now(town, 0, s, `town_${s}`); }
else { now(stand, 0, 'frontL', 'stand'); now(stand, 0, 'back', 'behind'); now(run, 0, 'frontL', 'run'); now(run, 0, 'sideL', 'run_side'); now(town, 0, 'frontL', 'town'); }
if (has('--old')) {
  const old = (m: string, i: number, side: GfSide, name: string): void => { const mv = MOVES[m], p = poseAt(mv, i), f = paintOld(p, side, { prev: poseAt(mv, Math.max(0, i - 1)), past: poseAt(mv, Math.max(0, i - 4)) }) as unknown as { px: Px }; cut(f.px, 104, 134, name); };
  old('stand', 0, 'frontL', 'now_stand'); old('stand', 0, 'back', 'now_behind'); old('run', 1, 'frontL', 'now_run'); old('run', 1, 'sideL', 'now_run_side');
}
fs.writeFileSync(`${dir}/foot.json`, JSON.stringify(foot));
