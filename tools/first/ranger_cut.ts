// HIS CUT-OUTS, one dot to a dot, on clear ground:      npx tsx tools/first/ranger_cut.ts <folder> [GUARD:frontL,GUARD:back,RUN0.3:frontL ...]
import fs from 'node:fs';
import { Dress, paintRanger } from '../../src/art/first/ranger';
import { RF_BODY, RF_CANVAS } from '../../src/art/first/ranger_bones';
import type { Bones, RfSide } from '../../src/art/first/ranger_bones';
import * as STAND from '../../src/art/first/ranger_stand';
import { solve } from '../../src/art/skeleton';
import { boxOf } from './ranger_sheet';
import { dress } from './ranger_dress';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [dir = '.', what = 'GUARD:frontL,GUARD:back,RUN0.42:frontL,GUARD:front,GUARD:toward,GUARD:side,TOWN:toward'] = process.argv.slice(2), T = 0.52, DT = 1 / 240;
fs.mkdirSync(dir, { recursive: true });
const foot: Record<string, [number, number]> = {};
for (const w of what.split(',')) {
  const [name, side] = w.split(':'), run = name.startsWith('RUN'), at = run ? Number(name.slice(3) || 0) : 0, q = run ? STAND.runAt(at) : (STAND as unknown as Record<string, Bones>)[`RF_${name}`], s = solve(RF_BODY, q);
  let around;
  if (run) { const d = new Dress(solve(RF_BODY, STAND.runAt(at)), STAND.runWind(at), 0, STAND.RF_RUN_BEAT); for (let t = 0; t < 3 * T; t += DT) d.step(solve(RF_BODY, STAND.runAt(at + t / T)), STAND.runWind(at + t / T), DT); around = { ...d.still(), arrow: false }; } else around = dress(s, 3, name === 'TOWN' ? 0.5 : 1);
  const px = paintRanger(s, q, side as RfSide, around).drawn.px, [x0, y0, x1, y1] = boxOf([px], 1), W = x1 - x0, H = y1 - y0, buf = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W * 4; x++) buf[y * W * 4 + x] = px.d[((y + y0) * px.w + x0) * 4 + x];
  const f = `${dir}/${name.toLowerCase().replace('.', '')}_${side}.png`; fs.writeFileSync(f, encodePng(W, H, buf)); foot[f.split('/').pop() as string] = [RF_CANVAS.ax - x0, RF_CANVAS.ay - y0]; console.log(f, W, H, 'floor point', ...foot[f.split('/').pop() as string]);
}
fs.writeFileSync(`${dir}/feet.json`, JSON.stringify(foot));
