// THE GUESTS OF THE PRINCE'S NEW FIGHT: the palace's guests as they are painted anew (src/art/palace_folk.ts `guest`: hooded, masked, white gloves), a rapier in the
// hand: turning, standing, on guard, thrusting, falling; four of them, each in a cloak of another colour (tools/prince_fight_guests.py packs them):
//   npx tsx tools/prince_fight_thrust.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { BUILDS, PAL_CANVAS, PT, paintPalace, restOf } from '../src/art/palace_folk';
import type { PalPose } from '../src/art/palace_folk';
import { palacePose } from '../src/art/palace_moves';
import { edge } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
/** The eight sides: side, front, toward, frontL, sideL, backL, away, back. */
const YAW = [90, 45, 0, -45, -90, 225, 180, 135], C = PAL_CANVAS, K = BUILDS.guest.size, D = Math.PI / 180;
const R = restOf('guest');
const p = (q: Partial<PalPose>): PalPose => ({ ...R, ...q });
const TURN = (k: number): PalPose => p({ hip: [0, 0, 0.6 * Math.sin(k * Math.PI / 3)], chest: [-4, 0, 0], head: [-4, 0, 8], handR: [6, -19, 36], handL: [8, 18, 39], footR: [-3, -4, 2.2 + (k % 6 < 3 ? 2 : 0)], footL: [4, 4, 2.2 + (k % 6 < 3 ? 0 : 2)], openR: 0, openL: 0.8, whip: 0.5, trail: [-3, 2, 0] });
const GUARD = p({ hip: [-1, 0, -3], hips: [0, 0, 28], chest: [2, 0, 14], head: [0, 0, -30], handR: [17, -5, 37], handL: [-9, 14, 45], footR: [9, -3, 2.2], footL: [-7, 4, 2.2], openR: 0, openL: 0.8, trail: [-3, 0, 0] });
const LUNGE = p({ hip: [9, 0, -10], hips: [10, 0, 24], chest: [18, 0, 12], head: [-8, 0, -26], handR: [31, -3, 33], handL: [-12, 11, 34], footR: [22, -2, 2.2], footL: [-13, 4, 2.2], openR: 0, openL: 0.8, trail: [-9, 0, 0], lift: 3 });
const AFTER = p({ ...LUNGE, hip: [6, 0, -7], handR: [26, -4, 34], footR: [18, -2, 2.2], trail: [-3, 0, 0], lift: 1 });
const at: Record<string, [number, number]> = {};
const STEEL = [[92, 90, 120], [196, 198, 216], [255, 250, 240]], GILT = [232, 192, 74];
const COATS = [null, 'plum', 'green', 'blue'] as const;
const rgb = (c: unknown): number[] => (typeof c === 'string' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : [...(c as number[])]).slice(0, 3);
function save(name: string, yaw: number, q: PalPose, look: number, sword: number): void {
  const dr = paintPalace('guest', yaw, q, C), px = dr.px, d = px.d;
  const coat = COATS[look];
  if (coat) { const from = (PT.velvet as readonly unknown[]).map(rgb), to = ((PT as unknown as Record<string, readonly unknown[]>)[coat]).map(rgb); for (let k = 0; k < px.w * px.h; k++) { const j = from.findIndex((f) => f[0] === d[k * 4] && f[1] === d[k * 4 + 1] && f[2] === d[k * 4 + 2]); if (j >= 0) { const t = to[Math.max(0, Math.min(to.length - 1, Math.round(j * (to.length - 1) / (from.length - 1)) - 1))]; d.set(t, k * 4); } } }
  // (the blade: from the fist, level, the way he faces; behind him where he faces away)
  if (sword) {
    const f = dr.J.arm.R.fist as V3, k = K / 0.8660254, on = (x: number, y: number, z: number): [number, number] => { const a = yaw * D, wx = Math.cos(a) * x - Math.sin(a) * y, wy = Math.sin(a) * x + Math.cos(a) * y, u = (wx + wy) * Math.SQRT1_2, v = (-wx + wy) * Math.SQRT1_2; return [C.ax + (u + v) * Math.SQRT1_2 * k, C.ay - (-u + v) * Math.SQRT1_2 * 0.5 * k - z * k * 0.8660254]; };
    const away = Math.cos(yaw * D) < -0.2, dot = (x: number, y: number, c: number[]): void => { const X = Math.round(x), Y = Math.round(y), i = (Y * px.w + X) * 4; if (X < 0 || Y < 0 || X >= px.w || Y >= px.h || (away && d[i + 3])) return; d.set([...c, 255], i); };
    const L = 32, a = on(f[0] + 2, f[1], f[2] + 0.5), b = on(f[0] + L, f[1] + 1, f[2] + (sword === 2 ? -1.5 : 2)), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) + 1, flat = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
    for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; dot(x, y, STEEL[2]); if (i < n * 0.75) dot(flat ? x : x + 1, flat ? y + 1 : y, STEEL[i < n * 0.4 ? 1 : 0]); }
    for (const s of [-2, -1, 0, 1, 2]) dot(a[0] + (flat ? 0 : s), a[1] + (flat ? s : 0), GILT);
  }
  void edge; void ENEMY_RIM;
  let x0 = px.w, y0 = px.h, x1 = 0, y1 = 0;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) b[(y * w + x) * 4 + c] = d[((y + y0) * px.w + x + x0) * 4 + c];
  writeFileSync(`${out}/${name}.png`, encodePng(w, h, b)); at[name] = [C.ax - x0, C.ay - y0];
}
for (let look = 0; look < 4; look++) {
  for (let k = 0; k < 12; k++) save(`guest_${look}-turn-0-${k}`, 45 - k * 30, TURN(k), look, 0);
  for (let i = 0; i < 8; i++) [GUARD, LUNGE, AFTER].forEach((q, k) => save(`guest_${look}-thrust-${i}-${k}`, YAW[i], q, look, k + 1 > 1 ? 2 : 1));
  for (let k = 0; k < 8; k++) save(`guest_${look}-fall-0-${k}`, 45, palacePose('guest', 'die', Math.min(44, 3 + k * 5)), look, 0);
}
writeFileSync(`${out}/at.json`, JSON.stringify(at));
