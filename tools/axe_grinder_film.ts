// THE AXE GRINDER'S MOVES AS A FILM, BARE: one figure on a calm light floor, each move by itself, 30 pictures a second, in the true grain.
//   npx tsx tools/axe_grinder_film.ts <out.mp4> [scene,...]      (STILL=<out.png>,<frame>: one picture of it)
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { AG_SIZE, STONE_CANVAS, floorOf, paintAg, paintStone } from '../src/art/axe_grinder';
import type { AgPose } from '../src/art/axe_grinder';
import { AG_ROOM, MOVES, WALK_STEP } from '../src/art/axe_grinder_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const W = 1920, H = 1080, SX = 0.5, SY = 0.14;
/** A scene: which move, from which side, how many times enlarged, where his foot point is on the picture (in its own dots), from which frame to which; `goes`: how far he comes a picture. */
interface Scene { move: string; side: keyof typeof EIGHT_VIEW; k: number; at: [number, number]; from: number; to: number; goes?: number; hold?: number }
const SCENES: Record<string, Scene> = {
  stand: { move: 'stand', side: 'frontL', k: 5, at: [185, 152], from: 0, to: 71 },
  walk: { move: 'walk', side: 'frontL', k: 5, at: [250, 128], from: 0, to: 71, goes: WALK_STEP },
  hew: { move: 'hew', side: 'frontL', k: 4, at: [262, 212], from: 0, to: 103 },
  roll: { move: 'roll', side: 'sideL', k: 5, at: [292, 150], from: 0, to: 149 },
  sparks: { move: 'sparks', side: 'frontL', k: 5, at: [245, 127], from: 0, to: 91 },
  struck: { move: 'struck', side: 'frontL', k: 5, at: [185, 152], from: 0, to: 17, hold: 3 },
  fall: { move: 'fall', side: 'frontL', k: 5, at: [165, 140], from: 0, to: 66, hold: 8 },
};
const px = (p: V3, side: Scene['side']): [number, number, number] => project([p[0] * AG_SIZE, p[1] * AG_SIZE, p[2] * AG_SIZE], EIGHT_VIEW[side]) as [number, number, number];
/** The floor: pale flags, a faint seam. */
function ground(w: number, h: number, ox: number, oy: number): Uint8Array {
  const g = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = (x - ox) / 64 + (y - oy) / 32 + 100.5, b = (y - oy) / 32 - (x - ox) / 64 + 100.5, fa = a - Math.floor(a), fb = b - Math.floor(b), seam = fa < 0.022 || fb < 0.022, t = ((Math.floor(a) * 7 + Math.floor(b) * 13) % 5) - 2, c = seam ? [178, 173, 164] : [194 + t, 189 + t, 180 + t];
    g.set(c, (y * w + x) * 3);
  }
  return g;
}
export function picture(s: Scene, f: number): { d: Uint8Array; w: number; h: number } {
  const w = Math.floor(W / s.k), h = Math.floor(H / s.k), m = MOVES[s.move], ff = m.loop ? f % m.frames : Math.min(f, m.frames), q = m.pose(ff), view = EIGHT_VIEW[s.side], out = ground(w, h, s.at[0], s.at[1]);
  const go = s.goes ? px([s.goes * f, 0, 0], s.side) : [0, 0, 0], fx = s.at[0] + Math.round(go[0]), fy = s.at[1] + Math.round(go[1]);
  const shade = (fl: Uint8Array, c: typeof AG_ROOM, x0: number, y0: number, seen: Uint8Array): void => { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const v = fl[y * c.w + x], X = x + x0, Y = y + y0; if (!v || X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = Y * w + X; if (v > seen[i]) { const k = v === 2 ? 0.58 : 0.74, was = seen[i] === 1 ? 0.74 : 1; for (let n = 0; n < 3; n++) out[i * 3 + n] = (out[i * 3 + n] * k * (n === 2 ? 1.06 : 1)) / (was * (seen[i] && n === 2 ? 1.06 : 1)); seen[i] = v; } } };
  const lay = (d: Uint8ClampedArray | Uint8Array, c: typeof AG_ROOM, x0: number, y0: number): void => { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = (y * c.w + x) * 4, a = d[i + 3] / 255, X = x + x0, Y = y + y0; if (!a || X < 0 || Y < 0 || X >= w || Y >= h) continue; for (let n = 0; n < 3; n++) out[(Y * w + X) * 3 + n] = d[i + n] * a + out[(Y * w + X) * 3 + n] * (1 - a); } };
  const seen = new Uint8Array(w * h), hx = fx - AG_ROOM.ax, hy = fy - AG_ROOM.ay, st = m.loose?.(ff) ?? null;
  shade(floorOf(q, view, SX, SY, AG_ROOM), AG_ROOM, hx, hy, seen);
  const him = (): void => lay(paintAg(q, view, AG_ROOM).px.d as Uint8ClampedArray, AG_ROOM, hx, hy);
  if (!st) him();
  else {
    const g = px([st.c[0], st.c[1], 0], s.side), x0 = fx + Math.round(g[0]) - STONE_CANVAS.ax, y0 = fy + Math.round(g[1]) - STONE_CANVAS.ay, own: NonNullable<AgPose['stone']> = { ...st, c: [0, 0, st.c[2]] }, near = px(st.c, s.side)[1] + st.c[2] * AG_SIZE > px(q.pelvis, s.side)[1] + q.pelvis[2] * AG_SIZE;
    shade(floorOf(own, view, SX, SY, STONE_CANVAS), STONE_CANVAS, x0, y0, seen);
    const it = (): void => lay(paintStone(own, view, STONE_CANVAS, { ...own, c: [0, 0, own.r], ax: [0, 1, 0] }).px.d as Uint8ClampedArray, STONE_CANVAS, x0, y0);
    if (near) { him(); it(); } else { it(); him(); }
  }
  return { d: out, w, h };
}
function large(p: { d: Uint8Array; w: number; h: number }, k: number, n: 3 | 4): Buffer {
  const o = Buffer.alloc(W * H * n, 255);
  for (let y = 0; y < H; y++) { const v = Math.min(p.h - 1, Math.floor(y / k)); for (let x = 0; x < W; x++) { const i = (v * p.w + Math.min(p.w - 1, Math.floor(x / k))) * 3, j = (y * W + x) * n; o[j] = p.d[i]; o[j + 1] = p.d[i + 1]; o[j + 2] = p.d[i + 2]; } }
  return o;
}
const [out, which] = process.argv.slice(2), names = (which ?? Object.keys(SCENES).join(',')).split(',');
if (process.env.STILL) {
  const [to, f] = process.env.STILL.split(','), s = SCENES[names[0]], p = picture(s, Number(f)), o = Buffer.alloc(p.w * p.h * 4, 255);
  for (let i = 0; i < p.w * p.h; i++) for (let n = 0; n < 3; n++) o[i * 4 + n] = p.d[i * 3 + n];
  writeFileSync(to, encodePng(p.w, p.h, o));
} else {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const put = (b: Buffer): Promise<void> => new Promise((ok) => { if (ff.stdin.write(b)) ok(); else ff.stdin.once('drain', ok); });
  let n = 0;
  for (const name of names) { const s = SCENES[name], from = n; for (let f = s.from; f <= s.to + (s.hold ?? 0); f++) { await put(large(picture(s, f), s.k, 3)); n++; } console.log(name, 'from', (from / 30).toFixed(1), 's'); }
  ff.stdin.end(); await new Promise((ok) => ff.on('close', ok)); console.log(n, 'pictures,', (n / 30).toFixed(1), 's');
}
