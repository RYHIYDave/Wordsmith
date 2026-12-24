// THE PHYSICIAN OF THE NEW FIGHT IN HIS ENTRANCE, HIS NEEDLE IN THE CANE'S PLACE, BAKED (src/art/physician_fight_next.ts; as tools/bake_physician_next.ts bakes today's):
//   npx tsx tools/physician_fight_next_bake.ts          `look=<out.png>,<times>,<frame>[,...]`: only pictures to look at
// Makes godot/assets/monsters/physician_fight_next: him, his arms over the table, the dead man, the lamp swinging. physician_bed is today's.
import { writeFileSync } from 'node:fs';
import { Sheets } from './entrance_sheets';
import { encodePng } from './png.mjs';
import type { Px, Sprite } from '../src/engine/px';
import * as K from '../src/art/physician_beds';
import { AT_TABLE, deadAt } from '../src/art/physician_next';
import { PA_CANVAS } from '../src/art/physician_anew';
import { T, hookAt as caneEndAt, paintFightNext as paintAnewNext } from '../src/art/physician_fight_next';

const FPS = 24, n = Math.round(T.OVER * FPS), round = Math.round(T.NOD * 2 * FPS);
const run = <X>(m: number, f: (i: number) => X): X[] => Array.from({ length: m }, (_, i) => f(i));
const deadNow = (i: number): Sprite => K.deadBed({ ...deadAt(i / FPS), cane: undefined });
const look = process.argv.find((a) => a.startsWith('look='))?.slice(5).split(',');
if (look) {
  const [out, k0, ...fs] = look, k = Number(k0), W = 250, H = 200, cols = Math.min(5, fs.length), rows = Math.ceil(fs.length / cols);
  const d = Buffer.alloc(W * cols * k * H * rows * k * 4);
  for (let i = 0; i < d.length; i += 4) { d[i] = 40; d[i + 1] = 40; d[i + 2] = 48; d[i + 3] = 255; }
  fs.forEach((f, m) => {
    const lay = (p: Px, ax: number, ay: number, ox: number, oy: number): void => {
      for (let y = 0; y < H * k; y++) for (let x = 0; x < W * k; x++) {
        const X = Math.floor(x / k) - 125 + ax - ox, Y = Math.floor(y / k) - 140 + ay - oy;
        if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue;
        const i = (Y * p.w + X) * 4, q = ((Math.floor(m / cols) * H * k + y) * W * cols * k + (m % cols) * W * k + x) * 4;
        if (p.d[i + 3] > 128) { d[q] = p.d[i]; d[q + 1] = p.d[i + 1]; d[q + 2] = p.d[i + 2]; }
      }
    };
    const i = Number(f), him = paintAnewNext(i), dx = -(AT_TABLE[0] - AT_TABLE[1]) * 0.8, dy = -(AT_TABLE[0] + AT_TABLE[1]) * 0.4;
    lay(him.px, him.ax, him.ay, 0, 0);
    if (i < (T.TAKE + 0.1) * FPS) { const b = deadNow(i) as unknown as { img: Px; ax: number; ay: number }; lay(b.img, b.ax * 2, b.ay * 2, Math.round(dx), Math.round(dy)); }
    if (i < (T.TAKE + 0.15) * FPS) { const a = paintAnewNext(i, true); lay(a.px, a.ax, a.ay, 0, 0); }
  });
  writeFileSync(out, encodePng(W * cols * k, H * rows * k, d));
  process.exit(0);
}
const all = new Sheets();
const him = (i: number, over = false): number => { const p = paintAnewNext(i, over); return all.add(p.px, p.ax, p.ay, []); };
const thing = (s: Sprite): number => all.add((s as unknown as { img: Px }).img, s.ax * 2, s.ay * 2);
const TILT = 5;
const lists: [string, number, number[]][] = [['idle', FPS, run(round, (i) => him(i))], ['scene', FPS, run(n + 1, (i) => him(i))]];
const pics = {
  fps: FPS, arms: run(Math.round((T.TAKE + 0.15) * FPS), (i) => him(i, true)), dead: run(Math.round((T.TAKE + 0.1) * FPS), (i) => thing(deadNow(i))),
  lamp: run(15, (i) => thing(K.lampAlone((i - 7) * TILT))), tilt: TILT, cane: run(n, (i) => caneEndAt(i).map((v) => Math.round(v * 10) / 10)),
  stands: [(AT_TABLE[0] - AT_TABLE[1]) * 0.8, (AT_TABLE[0] + AT_TABLE[1]) * 0.4],
};
all.write('physician_fight_next', lists, { pics });
void PA_CANVAS;
