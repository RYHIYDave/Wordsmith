// THE WORST PICTURE OF EVERY LIST FROM ALL EIGHT SIDES, four times enlarged: where iron or chain comes nearest to her, as cleric_clip.ts finds it (JSON=).
//   npx tsx tools/first/cleric_clip_sheet.ts <out.png> <worst.json> <lists ...>       a row a list; the sides: front toward frontL sideL backL away back side
import fs from 'node:fs';
import { CF_CANVAS as C, CF_SIDES } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { frame } from '../../src/art/first/cleric_frames';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, json, ...lists] = process.argv.slice(2), W = JSON.parse(fs.readFileSync(json, 'utf8')) as Record<string, { i: number; free: number; near: string; deep: number; what: string }>, K = 4, GAP = 2;
const rows = lists.map((n) => { const shots = CF_SIDES.map((s) => frame(n, W[n].i, s as CfSide).px.d); let [x0, y0, x1, y1] = [1e9, 1e9, 0, 0]; for (const d of shots) for (let k = 0; k < C.w * C.h; k++) if (d[k * 4 + 3]) { const x = k % C.w, y = (k / C.w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } console.log(`${n} picture ${W[n].i}: ${W[n].what || `free by ${W[n].free.toFixed(1)}, nearest ${W[n].near}`}`); return { shots, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; });
const cw = Math.max(...rows.map((r) => r.w)) + GAP, w = cw * 8 * K, h = rows.reduce((a, r) => a + (r.h + GAP) * K, 0), b = Buffer.alloc(w * h * 4, 255); let top = 0;
for (const r of rows) { r.shots.forEach((d, c) => { for (let y = 0; y < (r.h + GAP) * K; y++) for (let x = 0; x < cw * K; x++) { const X = ((x / K) | 0) - ((cw - r.w) >> 1), Y = (y / K) | 0, o = ((top + y) * w + c * cw * K + x) * 4, j = ((Y + r.y0) * C.w + X + r.x0) * 4, a = X >= 0 && X < r.w && Y < r.h ? d[j + 3] / 255 : 0, line = y < 2 || x < 2; for (let q = 0; q < 3; q++) b[o + q] = line ? 130 : Math.round([88, 86, 96][q] * (1 - a) + (a ? d[j + q] * a : 0)); } }); top += (r.h + GAP) * K; }
fs.writeFileSync(out, encodePng(w, h, b)); console.log(out, w, h);
