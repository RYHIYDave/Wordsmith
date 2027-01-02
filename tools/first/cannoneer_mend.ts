// THE CANNONEER'S MENDS, TO LOOK AT: him alone, painted, no effect but the flash at the gun's mouth in the picture it fires in, his shadow on the floor under him.
//   npx tsx tools/first/cannoneer_mend.ts strip <out.png> <move>:<a-b/step> <side> [times] [in a row] [box] [floor under him]      picture by picture, numbered by their place
//   npx tsx tools/first/cannoneer_mend.ts arms <out.mp4>      his two shots from the front right, the front left and behind, side by side: at the game's pace, then at a third of it (1368 x 498)
//   npx tsx tools/first/cannoneer_mend.ts film <out.mp4> [shots]                                           the bare motion film (1248 x 664, thirty a second); `shots`: his two shots alone
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { CF_CANVAS, paintCf } from '../../src/art/first/cannoneer';
import type { CfSide } from '../../src/art/first/cannoneer';
import { CF_SPIN } from '../../src/art/first/cannoneer_dummy';
import { CF_GUN, gunAt } from '../../src/art/first/cannoneer_bones';
import { CF_MOVES } from '../../src/art/first/cannoneer_stands';
import { CF_BLOWS, posed } from '../../src/art/first/cannoneer_moves';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
import { paintWithoutCanvas } from '../../tests/helpers';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
paintWithoutCanvas();
const ALL = { ...CF_MOVES, ...CF_BLOWS }, C = CF_CANVAS;
type Px = { w: number; h: number; d: Uint8ClampedArray };
const canvas = (w: number, h: number): Px => ({ w, h, d: new Uint8ClampedArray(w * h * 4) });
const dot = (p: Px, x: number, y: number, c: readonly number[], a = 1): void => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= p.w || y >= p.h) return; const i = (y * p.w + x) * 4; for (let k = 0; k < 3; k++) p.d[i + k] = p.d[i + k] * (1 - a) + c[k] * a; p.d[i + 3] = 255; };
/** A calm floor: one colour, a faint joint here and there. */
export function floorOf(w: number, h: number, ax = 0, ay = 0): Px {
  const p = canvas(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x - ax, Y = y - ay, u = X + Y * 2, v = X - Y * 2, m = (a: number, n: number): number => ((a % n) + n) % n, j = m(u, 90) < 1.5 || m(v, 90) < 1.5; dot(p, x, y, j ? [84, 82, 94] : [92, 90, 102]); }
  return p;
}
/** Him at picture `f` of a move, his foot's place at `x`, `y` (dots): his shadow, himself, the flash. */
export function him(p: Px, mv: string, f: number, side: CfSide, x: number, y: number, flash = true): void {
  const m = ALL[mv], o = posed(m, f), st = turnedStage(stage('front', 0, 0), CF_SPIN[side]), s = o.s;
  const on = (v: V3): [number, number] => { const q = st.at([v[0], v[1], 0]); return [x + q[0], y + q[1]]; };
  // (one soft shadow under his trunk and one under each boot; smaller and fainter the higher he is)
  const low = Math.min(s.heelL[2], s.heelR[2], s.toeL[2], s.toeR[2], s.pelvis[2] - 12, s.ribs[2] - 14), k = Math.max(0.42, 1 - Math.max(0, low) / 130);
  const shade = new Set<number>(), egg = (c: [number, number], r: number): void => { for (let j = -r / 2; j <= r / 2; j++) for (let i = -r; i <= r; i++) if ((i / r) ** 2 + ((2 * j) / r) ** 2 <= 1) shade.add(Math.floor(c[1] + j) * 10000 + Math.floor(c[0] + i)); };
  egg(on(lerp3(s.pelvis, s.ribs, 0.5)), 30 * k); egg(on(s.pelvis), 27 * k); if (low < 20) { egg(on(lerp3(s.heelL, s.toeL, 0.5)), 12); egg(on(lerp3(s.heelR, s.toeR, 0.5)), 12); }
  for (const q of shade) dot(p, q % 10000, Math.floor(q / 10000), [34, 30, 48], 0.5 * (0.5 + 0.5 * k));
  const { px } = paintCf(o, side, 3), d = px.d as unknown as Uint8ClampedArray, x0 = Math.round(x) - C.ax, y0 = Math.round(y) - C.ay;
  const fire = (): void => { if (!flash || f !== m.hit || !/^(tap|big_go)/.test(mv)) return; const q = st.at(gunAt(o.gun, CF_GUN.mouth)), t = st.at(gunAt(o.gun, CF_GUN.mouth + 30)), ux = t[0] - q[0], uy = t[1] - q[1], l = Math.hypot(ux, uy) || 1; for (let j = -34; j <= 34; j++) for (let i = -34; i <= 34; i++) { const a = (i * ux + j * uy) / l, b = Math.abs(-i * uy + j * ux) / l, spike = Math.abs(Math.sin(Math.atan2(j, i) * 4)), r = Math.hypot(i - (ux / l) * 9, j - (uy / l) * 9); if (r < 9 + spike * 11 || (a > 0 && a < 34 && b < 6 * (1 - a / 34))) dot(p, x + q[0] + i, y + q[1] + j, r < 9 + spike * 4 ? [255, 255, 255] : [140, 244, 255]); } };
  const before = !['front', 'toward', 'frontL', 'side', 'sideL'].includes(side); if (before) fire();
  for (let j = 0; j < C.h; j++) for (let i = 0; i < C.w; i++) { const q = (j * C.w + i) * 4; if (d[q + 3]) dot(p, x0 + i, y0 + j, [d[q], d[q + 1], d[q + 2]], d[q + 3] / 255); }
  if (!before) fire();
}
/** (small numbers, three dots by five) */
const NUM: Record<string, string[]> = { '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '111', '001', '111'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'], '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '001', '001', '001'], '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'] };
const say = (p: Px, t: string, x: number, y: number, k = 1): void => { [...t].forEach((c, n) => NUM[c]?.forEach((r, j) => [...r].forEach((b, i) => { if (b === '1') for (let a = 0; a < k; a++) for (let e = 0; e < k; e++) dot(p, x + (n * 4 + i) * k + a, y + j * k + e, [255, 236, 150]); }))); };
const bigger = (p: Px, k: number): Px => { const o = canvas(p.w * k, p.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = (((y / k) | 0) * p.w + ((x / k) | 0)) * 4, j = (y * o.w + x) * 4; o.d[j] = p.d[i]; o.d[j + 1] = p.d[i + 1]; o.d[j + 2] = p.d[i + 2]; o.d[j + 3] = 255; } return o; };
const lay = (o: Px, p: Px, x: number, y: number): void => { for (let j = 0; j < p.h; j++) o.d.set(p.d.subarray(j * p.w * 4, (j + 1) * p.w * 4), ((y + j) * o.w + x) * 4); };
const [how, out, what = '', side = 'front', times = '2', row = '8', box = '150x130', under = '32'] = process.argv.slice(2);
if (how === 'strip') {
  const [bw, bh] = box.split('x').map(Number), cells: Px[] = [];
  for (const sd of side.split(',') as CfSide[]) for (const w of what.split(',')) { const [mv, r] = w.split(':'), [a, b, c] = r.split(/[-/]/).map(Number); for (let f = a; f <= (b ?? a); f += c || 1) { const p = floorOf(bw, bh, bw / 2, bh - Number(under)); him(p, mv, f, sd, bw / 2, bh - Number(under)); say(p, String(f), 3, 3); cells.push(p); } }
  const n = Number(row), o = canvas(bw * Math.min(n, cells.length), bh * Math.ceil(cells.length / n)); cells.forEach((c, i) => lay(o, c, (i % n) * bw, Math.floor(i / n) * bh));
  const k = bigger(o, Number(times)); fs.writeFileSync(out, encodePng(k.w, k.h, Buffer.from(k.d.buffer))); console.log(k.w, k.h);
}
if (how === 'arms') {
  const W = 456, H = 166, K = 3, P = W / 3, ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', '30', '-i', '-', '-vf', `scale=${W * K}:${H * K}:flags=neighbor`, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  let n = 0; const put = async (mv: string, f: number, times_ = 1): Promise<void> => {
    const p = canvas(W, H); (['front', 'frontL', 'away'] as CfSide[]).forEach((sd, i) => { const q = floorOf(P, H, P / 2, 104), x = P / 2 + [14, 4, -6][i]; him(q, mv, f, sd, x, 104); for (let y = 0; y < H; y++) { p.d.set(q.d.subarray(y * P * 4, (y + 1) * P * 4), (y * W + i * P) * 4); if (i) dot(p, i * P, y, [44, 40, 60]); } });
    for (let i = 0; i < times_; i++) { n++; if (!ff.stdin.write(Buffer.from(p.d.buffer))) await new Promise<void>((r) => { ff.stdin.once('drain', () => r()); }); }
  };
  for (const slow of [1, 3]) { for (let f = 0; f < 10; f++) await put('stand', f); for (let f = 0; f < 33; f++) await put('tap1', f, slow); for (let f = 0; f <= 38; f++) await put('tap2', f, slow); await put('stand', 0, 8); }
  ff.stdin.end(); await new Promise((r) => { ff.on('close', r); }); console.log(n, 'pictures', (n / 30).toFixed(2), 's');
}
if (how === 'film') {
  const W = 312, H = 166, K = 4, CUT = 158, ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', '30', '-i', '-', '-vf', `scale=${W * K}:${H * K}:flags=neighbor`, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  let n = 0; const put = async (p: Px, times_ = 1): Promise<void> => { for (let i = 0; i < times_; i++) { n++; if (!ff.stdin.write(Buffer.from(p.d.buffer))) await new Promise<void>((r) => { ff.stdin.once('drain', () => r()); }); } };
  const two = (mv: string, f: number): Px => { const p = floorOf(W, H, 98, 122); him(p, mv, f, 'front', 98, 122); const q = floorOf(W, H, 220, 122); him(q, mv, f, 'frontL', 220, 122); for (let y = 0; y < H; y++) for (let x = CUT; x < W; x++) { const i = (y * W + x) * 4; p.d.set(q.d.subarray(i, i + 4), i); } for (let y = 0; y < H; y++) dot(p, CUT, y, [44, 40, 60]); return p; };
  // (both shots at the game's own pace, from the front right and the front left side by side; then at a third of it)
  for (let f = 0; f < 8; f++) await put(two('stand', f));
  for (let f = 0; f < 33; f++) await put(two('tap1', f)); for (let f = 0; f <= 38; f++) await put(two('tap2', f)); await put(two('stand', 0), 5);
  for (let f = 0; f < 24; f++) await put(two('tap1', f), 3); for (let f = 0; f <= 38; f++) await put(two('tap2', f), 3);
  if (what !== 'shots') {
  // (the flop from the side, over the floor as the game carries him: a metre in his run-up, three in the air)
  const F = CF_BLOWS.cannonball, hit = F.hit as number, M = (32 / (2 / Math.sqrt(3))) * 1, gone = (f: number): number => (f < 6 ? f / 6 : Math.min(4, 1 + ((f - 6) / (hit - 6)) * 3)) * M;
  for (let f = -5; f <= F.n + 6; f++) { const p = floorOf(W, H, 0, 140); him(p, f < 0 || f > F.n ? 'stand' : 'cannonball', f < 0 ? 30 + f : f > F.n ? f - F.n : f, 'side', 70 + gone(Math.max(0, f)), 148); await put(p); }
  for (const [mv, a, b] of [['big_go_3', 1, 18], ['big_end', 0, CF_BLOWS.big_end.n], ['stand', 0, 8]] as const) for (let f = a; f <= b; f++) { const p = floorOf(W, H, 156, 120); him(p, mv, f, 'front', 156, 120); await put(p); }
  }
  ff.stdin.end(); await new Promise((r) => { ff.on('close', r); }); console.log(n, 'pictures', (n / 30).toFixed(2), 's');
}
