// THE CANNONEER'S SHOTS, PAINTED, to look at: he and his fire together, a row a side.
//   npx tsx tools/first/cannoneer_shots.ts <out.png> <move>:<a-b/step | a,b,c>[;<move>:...] <sides> [times] [fire 0|1] [floor dark|pale|red]
import fs from 'node:fs';
import { CF_CANVAS, CF_SIDES, paintCf } from '../../src/art/first/cannoneer';
import type { CfSide } from '../../src/art/first/cannoneer';
import { CF_GUN, gunAt, poseCf } from '../../src/art/first/cannoneer_bones';
import { CF_REST } from '../../src/art/first/cannoneer_stands';
import { CF_BLOWS } from '../../src/art/first/cannoneer_moves';
import { camOf, muzzle, sheet } from './cannoneer_fx';
import type { Pic } from './cannoneer_fx';
import { paintWithoutCanvas } from '../../tests/helpers';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
paintWithoutCanvas();
const [out, what, sides = 'frontL', times = '1', fire = '1', floor = 'dark'] = process.argv.slice(2);
const FL: Record<string, [number, number, number]> = { dark: [44, 40, 60], pale: [176, 166, 150], red: [112, 44, 44], mid: [92, 90, 100] };
const C = CF_CANVAS;
/** Him and what is before and behind him, on one canvas. */
export function whole(mv: string, f: number, side: CfSide, withFire: boolean): Pic {
  const m = CF_BLOWS[mv], p = poseCf(m, CF_REST, f), pic = paintCf(p, side), P: Pic = { w: 520, h: 420, ax: 260, ay: 290, d: new Uint8ClampedArray(520 * 420 * 4) };
  const lay = (q: { w: number; h: number; d: Uint8ClampedArray }, x0: number, y0: number): void => { for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const i = (y * q.w + x) * 4; if (!q.d[i + 3]) continue; const X = x + x0, Y = y + y0; if (X < 0 || Y < 0 || X >= P.w || Y >= P.h) continue; const j = (Y * P.w + X) * 4, a = q.d[i + 3] / 255; for (let k = 0; k < 3; k++) P.d[j + k] = q.d[i + k] * a + P.d[j + k] * (1 - a) * (P.d[j + 3] ? 1 : 0); P.d[j + 3] = 255; } };
  const him = (): void => lay({ w: C.w, h: C.h, d: pic.px.d as unknown as Uint8ClampedArray }, P.ax - C.ax, P.ay - C.ay);
  const i = f - (m.hit ?? 1e9);
  if (withFire && i >= 0 && i < 15) {
    // (the fire stands where the mouth was as it went off)
    const h = poseCf(m, CF_REST, m.hit as number), [mx, my] = camOf(side)(gunAt(h.gun, CF_GUN.mouth)), q = muzzle(side, i, mv === 'tap3' ? 1.45 : 1, mv === 'tap1' ? 5 : mv === 'tap2' ? 11 : 17), under = !['front', 'toward', 'frontL', 'side', 'sideL'].includes(side);
    const lf = (): void => lay(q, Math.round(P.ax + mx - q.ax), Math.round(P.ay + my - q.ay));
    if (under) { lf(); him(); } else { him(); lf(); }
  } else him();
  return P;
}
if (process.argv[1]?.endsWith('cannoneer_shots.ts')) {
  const list = (sides === 'all' ? CF_SIDES : sides.split(',')) as CfSide[], t0 = Date.now();
  const rows = list.map((sd) => what.split(';').flatMap((w) => { const [mv, r] = w.split(':'); let fs_: number[]; if (r.includes('-')) { const [a, b, c] = r.split(/[-/]/).map(Number); fs_ = []; for (let f = a; f <= b; f += c || 1) fs_.push(f); } else fs_ = r.split(',').map(Number); return fs_.map((f) => whole(mv, f, sd, fire === '1')); }));
  const p = sheet(rows, Number(times), [FL[floor]]);
  fs.writeFileSync(out, encodePng(p.w, p.h, Buffer.from(p.buf))); console.log(p.w, p.h, Date.now() - t0, 'ms');
}
