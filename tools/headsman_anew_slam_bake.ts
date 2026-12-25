// WHAT THE HEADSMAN'S VAULT DOES TO THE YARD, BAKED FOR GODOT (src/art/headsman_anew_slam.ts):  npx tsx tools/headsman_anew_slam_bake.ts [look <out.png>]
// godot/assets/fx/headsman_anew_slam.png and .json: `films`: name to [first, how many]; `pics`: [x, y, w, h, off x, off y] from the spot he strikes.
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { FLOOR_N, MARK_N, OVER_N, SLAM_CANVAS, SLAM_FPS, paintFire, paintFloor, paintMark, paintOver } from '../src/art/headsman_anew_slam';
import { broken, flying, gouge, leapAt, loose } from '../src/art/headsman_cobbles';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
const films: Record<string, [number, number]> = {}, all: Px[] = [];
const film = (n: string, k: number, f: (i: number) => Px): void => { films[n] = [all.length, k]; for (let i = 0; i < k; i++) all.push(f(i)); };
film('mark', MARK_N, (i) => paintMark(i / (MARK_N - 1)));
film('floor', FLOOR_N, (i) => paintFloor((i + 0.4) / SLAM_FPS));
film('over', OVER_N, (i) => paintOver((i + 0.4) / SLAM_FPS));
film('fire', 6, (i) => paintFire((i + 0.4) / SLAM_FPS));
// (his fight's, by the way the edge lies, eight of them half a turn round: a stroke's cut; a leap's trench as it opens, and lying; its stones in the air. Loose cobbles, turning)
const { w: Cw, h: Ch, ax: Cx, ay: Cy } = SLAM_CANVAS, LEAP_T = [0.02, 0.06, 0.11, 0.2, 0.5, 0.9];
for (let d = 0; d < 8; d++) { const a = (d / 8) * Math.PI; film(`cut${d}`, 1, () => gouge(a, 0.58, Cw, Ch, Cx, Cy)); film(`leap${d}`, LEAP_T.length, (i) => broken(leapAt(a), LEAP_T[i], Cw, Ch, Cx, Cy)); film(`up${d}`, 10, (i) => flying(leapAt(a), (i + 0.4) / SLAM_FPS, Cw, Ch, Cx, Cy)); }
film('loose', 8, (i) => loose(i, 0.1, Cw, Ch, Cx, Cy));
const cut = all.map((p) => { let x0 = p.w, x1 = -1, y0 = p.h, y1 = -1; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return x1 < 0 ? { p, x0: 0, y0: 0, w: 1, h: 1 } : { p, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; });
const order = cut.map((_, i) => i).sort((a, b) => cut[b].h - cut[a].h), W = 1500, pos: number[][] = [];
let x = 0, y = 0, row = 0;
for (const i of order) { const c = cut[i]; if (x + c.w > W) { x = 0; y += row + 1; row = 0; } pos[i] = [x, y]; x += c.w + 1; row = Math.max(row, c.h); }
const H = y + row, look = process.argv[2] === 'look', d = Buffer.alloc(W * H * 4);
if (look) for (let i = 0; i < W * H; i++) { d[i * 4] = 44; d[i * 4 + 1] = 42; d[i * 4 + 2] = 56; d[i * 4 + 3] = 255; }
cut.forEach((c, i) => { for (let yy = 0; yy < c.h; yy++) for (let xx = 0; xx < c.w; xx++) { const s = ((c.y0 + yy) * c.p.w + c.x0 + xx) * 4, o = ((pos[i][1] + yy) * W + pos[i][0] + xx) * 4; if (c.p.d[s + 3]) for (let q = 0; q < 4; q++) d[o + q] = c.p.d[s + q]; } });
// (one byte a dot, each a place in the list of colours beside it: 0 nothing)
const ink = Buffer.alloc(256 * 4), at = new Map<number, number>(), grey = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) {
  if (!d[i * 4 + 3]) continue;
  const c = d.readUInt32LE(i * 4);
  if (!at.has(c)) { at.set(c, at.size + 1); d.copy(ink, at.size * 4, i * 4, i * 4 + 4); }
  grey[i] = at.get(c)!;
}
if (at.size > 255) throw new Error(`${at.size} colours`);
const png = look ? encodePng(W, H, d) : encodeGrey(W, H, grey);
writeFileSync(look ? process.argv[3] : 'godot/assets/fx/headsman_anew_slam.png', png);
if (!look) writeFileSync('godot/assets/fx/headsman_anew_slam_ink.png', encodePng(256, 1, ink));
if (!look) writeFileSync('godot/assets/fx/headsman_anew_slam.json', JSON.stringify({ fps: SLAM_FPS, films, pics: cut.map((c, i) => [...pos[i], c.w, c.h, c.x0 - SLAM_CANVAS.ax, c.y0 - SLAM_CANVAS.ay]) }));
console.log(`${all.length} pictures, ${W} x ${H}: ${((W * H) / 1e6).toFixed(1)} MB in memory, ${(png.length / 1e6).toFixed(2)} on disk`);
