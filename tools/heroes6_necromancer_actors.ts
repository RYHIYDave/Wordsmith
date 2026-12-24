// THE NECROMANCER'S PAGES AND FILMS, HER FIGURES CUT OUT: npx tsx tools/heroes6_necromancer_actors.ts <out dir> <list.json>
//   list: [name, 'her', move, picture, side, {dead, scythe, fx, only}] | [name, 'dead', move, picture, side, who] | [name, 'wheel', turn, side, step, curl] | [name, 'giant', side, move, picture] | [name, 'bone', kind, turn] ; writes <name>.png and actors.json (ax, ay)
// @ts-ignore
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import type { Px } from '../src/engine/px';
import { paintMove, poseOf } from '../src/art/heroes6/necromancer_moves';
import { sweepInto } from '../src/art/heroes6/necromancer_sweep';
import { DEAD_CANVAS, GIANT_CANVAS, WHEEL_CANVAS, deadPose, paintBone, paintDead, paintGiant, paintWheel } from '../src/art/heroes6/necromancer_dead';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas();
const [dir, file] = process.argv.slice(2), list = JSON.parse(readFileSync(file, 'utf8')) as unknown[][], out: Record<string, { ax: number; ay: number; w: number; h: number }> = {};
mkdirSync(dir, { recursive: true });
const put = (name: string, px: Px, ax: number, ay: number): void => {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 1; }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) console.log(`CUT OFF BY ITS CANVAS: ${name}`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x0 + w) * 4), y * w * 4);
  writeFileSync(`${dir}/${name}.png`, encodePng(w, h, Buffer.from(d.buffer)));
  out[name] = { ax: ax - x0, ay: ay - y0, w, h };
};
for (const [name, kind, ...a] of list as [string, string, ...never[]][]) {
  if (kind === 'her') {
    const [mv, f, side, o0] = a as unknown as [string, number, 'front', Record<string, never> | undefined], o = (o0 ?? {}) as { dead?: number; fx?: number; scythe?: 'plain'; only?: 'her' }, big = poseOf(mv, f).grow > 0.02;
    const c = big ? { w: 520, h: 400, ax: 260, ay: 300 } : { w: 280, h: 240, ax: 140, ay: 165 }, p = paintMove(mv, f / 30, side, { dead: o.dead ?? 0, scythe: o.scythe, only: o.only }, c);
    if (o.fx) sweepInto(p, mv, f, c.w, c.h);
    put(name, p.px, c.ax, c.ay);
  } else if (kind === 'dead') { const [mv, f, side, who, size] = a as unknown as [string, number, 'front', number, number], c = DEAD_CANVAS; put(name, paintDead(deadPose(mv, f), side, who ?? 0, c, undefined, size ?? 1), c.ax, c.ay); }
  else if (kind === 'wheel') { const [turn, side, step, curl] = a as unknown as [number, 'front', number, number]; put(name, paintWheel(turn, side, step ?? 3, curl ?? 1), WHEEL_CANVAS.ax, WHEEL_CANVAS.ay); }
  else if (kind === 'giant') put(name, paintGiant(a[0] as unknown as 'front', deadPose((a[1] as unknown as string) ?? 'giant_stand', (a[2] as unknown as number) ?? 0)), GIANT_CANVAS.ax, GIANT_CANVAS.ay);
  else { const [k, turn] = a as unknown as [number, number]; put(name, paintBone(k, turn), 20, 20); }
}
writeFileSync(`${dir}/actors.json`, JSON.stringify(out));
console.log(Object.keys(out).length, 'figures');
