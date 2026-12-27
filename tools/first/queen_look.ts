// LOOKING AT THE TWO QUEENS OF THIS BRANCH (src/art/first/queen_c.ts, queen_d.ts): one dot to a dot, each side a file.
//   npx tsx tools/first/queen_look.ts <c|d> <dir> [front,rear,side,swing] [--parts] [--bare] [--cut]
// --parts: each part in a colour of its own, its name told; --bare: without the edge of light; --cut: cut out to her own size, two clear dots round her edge of light
// (the eight pictures shown: --cut into docs/audit/2026-12-26/heroes-first/queen)
import { mkdirSync } from 'node:fs';
import { png } from './queen_png';
import { paint } from '../../src/art/first/queen_solid';
import type { Clay, Light, Stamp } from '../../src/art/first/queen_solid';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), [who, dir, which = 'front'] = args, has = (f: string): boolean => process.argv.includes(`--${f}`);
mkdirSync(dir, { recursive: true });
export const SIZE = { w: 300, h: 250, ax: 140, ay: 195 };
const SPIN: Record<string, number> = { front: -90, rear: 90, side: -135, away: 180, right: 0, toward: -45, sideR: 45, awayR: 135, swing: -90 };
type Queen = (view: string) => { clay: Clay; stamps: Stamp[]; light: Light };
const load = async (): Promise<Queen> => { const m = await import(`../../src/art/first/queen_${who}`) as { build: Queen }; return m.build; };
const queen = await load();
for (const v of which.split(',')) {
  const t0 = Date.now(), { clay, stamps, light } = queen(v), t1 = Date.now(), p = paint(clay, { spin: SPIN[v], ...SIZE }, has('parts') ? [] : stamps, light, has('bare') ? null : undefined), d = p.px.d;
  if (has('parts')) {
    const n = new Map<number, number>();
    for (let k = 0; k < p.part.length; k++) { const a = p.part[k]; if (a < 0) continue; n.set(a, (n.get(a) ?? 0) + 1); const h = (a * 137.5) % 360, f = (q: number): number => { const c = (q + h / 30) % 12; return Math.round(255 * (0.55 - 0.4 * Math.max(-1, Math.min(c - 3, 9 - c, 1)))); }; d.set([f(0), f(8), f(4), 255], k * 4); }
    console.log([...n].sort((a, b) => b[1] - a[1]).map(([a, c]) => `${p.names[a]} ${c}`).join(', '));
  }
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let y = 0; y < SIZE.h; y++) for (let x = 0; x < SIZE.w; x++) if (d[(y * SIZE.w + x) * 4 + 3] === 255) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const name = `${dir}/${who}_${has('cut') && v === 'rear' ? 'behind' : v}${has('parts') ? '_parts' : ''}.png`;
  if (has('cut')) { const w = x1 - x0 + 7, h = y1 - y0 + 7, q = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = ((y0 - 3 + y) * SIZE.w + x0 - 3 + x) * 4; q.set(d.subarray(k, k + 4), (y * w + x) * 4); } png(name, w, h, q); } else png(name, SIZE.w, SIZE.h, d);
  console.log(`${who} ${v}: ${clay.count} pieces, ${x1 - x0 + 1} x ${y1 - y0 + 1} dots (x ${x0 - SIZE.ax}..${x1 - SIZE.ax}, up ${SIZE.ay - y1}..${SIZE.ay - y0}), built ${t1 - t0} ms, painted ${Date.now() - t1} ms`);
}
