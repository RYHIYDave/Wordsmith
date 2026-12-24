// THE CHAINED ONE WITH HIS CHAIN AND HIS STONE, cut out, to be set beside the other bosses:  node --import tsx tools/chained_fight_lineup.ts <out.png> [list] [side] [frame]
import { writeFileSync } from 'node:fs';
import { paintCo } from '../src/art/chained_anew';
import { cfFrame, cfMoves } from '../src/art/chained_fight_moves';
import { paintChain, paintStone } from '../src/art/chained_fight_fx';
import type { Pic } from '../src/art/chained_fight_fx';
import { encodePng } from './png.mjs';
const [out, list = 'idle', side = 'turn315', fr = '0'] = process.argv.slice(2);
const W = 420, H = 300, ox = 150, oy = 250, o = Buffer.alloc(W * H * 4);
const put = (p: Pic, x: number, y: number): void => { const { w, h, d } = p.px; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const s = (j * w + i) * 4, X = Math.round(x) - p.ax + i, Y = Math.round(y) - p.ay + j; if (!d[s + 3] || X < 0 || Y < 0 || X >= W || Y >= H) continue; for (let k = 0; k < 4; k++) o[(Y * W + X) * 4 + k] = d[s + k]; } };
const chain = (pts: [number, number][]): void => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = cum[cum.length - 1], n = Math.round(L / 15), at = (s: number): [number, number] => { let j = 1; while (j < pts.length - 1 && cum[j] < s) j++; const k = (s - cum[j - 1]) / (cum[j] - cum[j - 1]); return [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * k, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * k]; }; for (let i = 0; i < n; i++) { const a = at(((i + 0.08) / n) * L), b = at(((i + 0.92) / n) * L), w = ((Math.round((Math.atan2(b[1] - a[1], b[0] - a[0]) / Math.PI) * 24) % 24) + 24) % 24; put(paintChain(0, w, i % 2 === 0, (i * 7 + Math.floor(i / 3)) % 5), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } };
const m = cfMoves(2).find((q) => q.list === list)!, f = paintCo(cfFrame(2, m, Number(fr)), side as 'front');
put(paintStone(4, 4, 0), ox + 150, oy + 2);
put({ px: f.px, ax: f.ax, ay: f.ay }, ox, oy);
const bez = (a: number[], b: number[], c: number[], d: number[]): [number, number][] => Array.from({ length: 14 }, (_, i) => { const t = i / 13, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) as [number, number]; });
chain([...bez([ox + 30, oy - 128], [ox + 58, oy - 80], [ox + 50, oy + 22], [ox + 78, oy + 30]), ...bez([ox + 80, oy + 30], [ox + 112, oy + 38], [ox + 92, oy + 8], [ox + 104, oy + 4])]);
writeFileSync(out, encodePng(W, H, o));
