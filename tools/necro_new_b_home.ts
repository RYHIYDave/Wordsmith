// HER WAY HOME LOOKED AT BEFORE IT IS BAKED (art/necro_new_moves.ts HOME): each picture laid where she is then, on a picture of the hall without her (godot/scripts/check_necro_new.gd `--part=wayhome`: hall.png).
//   node --import tsx tools/necro_new_b_home.ts <hall.png> <out.png> <from> <to> <step> <times> <columns> [arm]
//   node --import tsx tools/necro_new_b_home.ts check      how near she and her scythe come, in every picture, to the floor, the beam before the wheel, the wheel itself and the two heaps
import { readFileSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { NB_ROOM, lookOf, paintB, solidOf } from '../src/art/necro_new_b';
import { QUEEN, TILE_DOTS, armed, homeWay } from '../src/art/necro_new_moves';
import type { Arm } from '../src/art/necro_new_arms';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import { stage } from '../src/art/skin';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import { decodePng } from './png_read';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const L = QUEEN.home, SIDE = 'frontL', LOOK = lookOf(45), { spin, camera } = WU_SPIN[SIDE], st = turnedStage(stage(camera, NB_ROOM.ax, NB_ROOM.ay, NB_ROOM), spin);
/** (where the wheel's foot is in that picture) */
const FOOT = [738.6, 277.0];
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [x - NB_ROOM.ax, y - NB_ROOM.ay]; };
if (process.argv[2] === 'check') {
  // (dots from the wheel's foot: the way she goes, to her left, up; the hall as src/art/portal_anew.ts has it: the wheel's middle 2.42 tiles up, its mouth 1.47 wide, its hoop 2.3; the beam before it; the stones)
  const T = TILE_DOTS, HEAP: [number, number, number, number][] = [[16.17, 7.57, 0.135, 0.25], [16.77, 7.52, 0.135, -0.35], [16.37, 8.0, 0.135, 1.2], [15.87, 7.94, 0.135, -0.5], [16.5, 7.6, 0.4, 0.1], [16.3, 7.84, 0.4, -0.45], [16.62, 8.42, 0.135, 0.2], [16.14, 8.34, 0.2, 0.8], [12.2, 7.4, 0.135, 0.15], [11.7, 7.55, 0.135, -0.5], [12.35, 7.8, 0.135, 0.9], [11.9, 7.95, 0.135, 0.35], [11.98, 7.55, 0.4, 0.5], [12.32, 7.6, 0.42, -0.25], [12.8, 7.62, 0.2, 0.3], [12.15, 8.35, 0.135, -0.2]];
  const stone = (p: V3): number => Math.max(...HEAP.map(([x, y, z, t]) => { const a = p[1] / T + 14 - x, b = p[0] / T + 6.4 - y, c = Math.cos(t), s = Math.sin(t); return Math.min(0.36 - Math.abs(a * c + b * s), 0.24 - Math.abs(b * c - a * s), 0.16 - Math.abs(p[2] / T - z)) * T; }));
  for (const arm of ['', 'field', 'bone', 'grave'] as Arm[]) {
    const worst: Record<string, [number, number, string]> = { floor: [-99, 0, ''], beam: [-99, 0, ''], wheel: [-99, 0, ''], stones: [-99, 0, ''] };
    for (let f = 0; f < L.n; f++) {
      const w = homeWay(f), pose = armed(L, f, LOOK, arm), { b } = solidOf(pose, st.eye), names = b.parts();
      for (const t of b.tris) for (const q of [...t.p, ...[0, 1, 2].map((i) => t.p[i].map((v, k) => (v + t.p[(i + 1) % 3][k]) / 2) as unknown as V3)]) {
        const p: V3 = [q[0] + w[0], q[1] + w[1], q[2] + w[2]], r = Math.hypot(p[1], p[2] - 2.42 * T); if (p[0] < 0) continue;
        const deep: Record<string, number> = { floor: -p[2], beam: Math.min(p[0] - 0.35 * T, 0.65 * T - p[0], 0.48 * T - p[2]), wheel: Math.min(0.21 * T - p[0], r - 1.47 * T), stones: stone(p) };
        for (const k in deep) if (deep[k] > worst[k][0]) worst[k] = [deep[k], f, names[t.g]];
      }
    }
    console.log(`${arm || 'own'}: ${Object.entries(worst).map(([k, [d, f, n]]) => `${k} ${d > 0.05 ? 'IN' : 'clear'} by ${Math.abs(d).toFixed(1)} (picture ${f}, ${n})`).join('; ')}`);
  }
} else {
  const [hall, out, a, b, step, kk, cc, arm] = process.argv.slice(2), k = Number(kk), cols = Number(cc), H = decodePng(readFileSync(hall)), X0 = 520, Y0 = 90, W = 330, T = 280, fs: number[] = [];
  for (let f = Number(a); f <= Math.min(L.n - 1, Number(b)); f += Number(step)) fs.push(f);
  const rows = Math.ceil(fs.length / cols), o = new Uint8Array(W * k * cols * T * k * rows * 4), OW = W * k * cols;
  fs.forEach((f, n) => {
    const px = paintB(SIDE, { canvas: NB_ROOM, pose: armed(L, f, LOOK, (arm ?? '') as Arm) }).px, w = homeWay(f), g = at([w[0], w[1], w[2]]), cell = new Uint8Array(W * T * 4);
    const fx = Math.round(FOOT[0] + g[0]) - NB_ROOM.ax - X0, fy = Math.round(FOOT[1] + g[1]) - NB_ROOM.ay - Y0;
    for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) {
      const h = ((y + Y0) * H.w + x + X0) * 4, j = (y * W + x) * 4, px0 = x - fx, py0 = y - fy; let c = [H.rgba[h], H.rgba[h + 1], H.rgba[h + 2]];
      if (px0 >= 0 && py0 >= 0 && px0 < px.w && py0 < px.h) { const q = (py0 * px.w + px0) * 4, al = px.d[q + 3] / 255; c = c.map((v, i) => Math.round(v * (1 - al) + px.d[q + i] * al)); }
      cell.set([...c, 255], j);
    }
    const cx = (n % cols) * W * k, cy = Math.floor(n / cols) * T * k;
    for (let y = 0; y < T * k; y++) for (let x = 0; x < W * k; x++) { const q = (Math.floor(y / k) * W + Math.floor(x / k)) * 4, j = ((cy + y) * OW + cx + x) * 4; for (let i = 0; i < 4; i++) o[j + i] = cell[q + i]; }
  });
  writeFileSync(out, Buffer.from(encodePng(OW, T * k * rows, o))); console.log(out, OW, T * k * rows, fs.join(' '));
}
