// HIS FIGHT AS IT IS DRAWN BEFORE IT IS BUILT: npx tsx tools/chief_anew_fight.ts <out dir>     then: python3 tools/chief_anew_fight_drawn.py <that dir> <plates> <out.png>
// One picture a moment, clear round it, `<name>.png`, and `<name>_flat.png` its bare shape; spots.json where on each his floor point is.
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { STAND, STILL, paintCa, paintSolid } from '../src/art/chief_anew';
import type { CaFrame, Pose } from '../src/art/chief_anew';
import { CA_MOVES, frameOf, onHisFeet } from '../src/art/chief_anew_moves';
import { chiefAnewShot, haunchAnew } from '../src/art/chief_anew_scene';
import { hillSolid, pineInto, pineSolid, plantedClub } from '../src/art/chief_anew_things';
import { add, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import type { PaintView } from '../src/art/skin';
import { encodePng } from './png.mjs';
const out = process.argv[2], only = process.argv[3];
mkdirSync(out, { recursive: true });
const spots: Record<string, number[]> = {}, C = { w: 860, h: 900, ax: 430, ay: 640 };
interface Shown { px: Px; ax: number; ay: number }
function put(name: string, make: () => Shown): void {
  if (only && !only.split(',').some((k) => name.startsWith(k))) return;
  const s = make(), { w: W, h: H, d } = s.px;
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, a = new Uint8ClampedArray(w * h * 4), f = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * W + x + x0) * 4, j = (y * w + x) * 4; for (let c = 0; c < 4; c++) a[j + c] = d[i + c]; f[j + 3] = d[i + 3] ? 255 : 0; }
  writeFileSync(`${out}/${name}.png`, encodePng(w, h, a)); writeFileSync(`${out}/${name}_flat.png`, encodePng(w, h, f));
  spots[name] = [s.ax - x0, s.ay - y0];
}
const pose = (p: Partial<Pose>): Pose => onHisFeet({ ...STAND, ...p });
const him = (p: Partial<Pose>, view: PaintView, more: Partial<CaFrame> = {}): Shown => paintCa({ p: pose(p), hang: STILL, t: 0, ...more }, view, C);
const smear = (ps: Partial<Pose>[]): (readonly [V3, V3])[] => {
  const r: (readonly [V3, V3])[] = [];
  for (let i = 0; i < ps.length - 1; i++) for (let k = 0; k < 5; k++) { const A = { ...STAND, ...ps[i] }, B = { ...STAND, ...ps[i + 1] }, u = k / 5, f = add(A.fistR.map((v, c) => v + (B.fistR[c] - v) * u) as unknown as V3, B.hip), d = norm(A.dir.map((v, c) => v + (B.dir[c] - v) * u) as unknown as V3); r.push([add(f, d.map((v) => v * 24) as unknown as V3), add(f, d.map((v) => v * 66) as unknown as V3)]); }
  return r;
};
// a) THE SWIPE: off his shoulder, flat across at the height of a man's breast, and on round onto the other side
const SW0: Partial<Pose> = { lean: 14, twist: -44, roll: 4, hip: [-4, -5, -9], fistR: [-4, -56, 66], dir: norm([-0.55, -0.8, 0.2]), hu: 10, ht: 34, jaw: 0.4, footL: [16, 22, 5], footR: [-12, -24, 5], fistL: [38, 30, 62], open: 0.8 };
const SW1: Partial<Pose> = { lean: 26, twist: 2, roll: 0, hip: [8, 0, -13], fistR: [44, -22, 40], dir: norm([0.93, -0.36, -0.06]), hu: 6, ht: 6, jaw: 0.9, footL: [28, 22, 5], footR: [-14, -24, 5], fistL: [-8, 52, 60], open: 0.9, elR: [-0.2, -1, -0.2] };
const SW2: Partial<Pose> = { lean: 20, twist: 48, roll: -6, hip: [10, 6, -10], fistR: [40, 22, 52], dir: norm([0.12, 0.98, 0.14]), hu: 8, ht: -30, jaw: 0.6, footL: [28, 22, 5], footR: [-2, -22, 12], fistL: [-22, 50, 66], open: 0.7, elR: [0.2, -0.7, -0.7] };
put('swipe0', () => him(SW0, 'frontL')); put('swipe1', () => him(SW1, 'frontL', { smear: smear([SW0, { ...SW1, fistR: [24, -52, 48], dir: norm([0.3, -0.95, 0]) }, SW1]) })); put('swipe2', () => him(SW2, 'frontL', { smear: smear([SW1, { ...SW2, fistR: [48, 0, 46], dir: norm([0.85, 0.5, 0]) }, SW2]) }));
// b) THE HILL
put('hill0', () => him({ lean: 70, hip: [-14, 0, -24], fistL: [44, 26, 28], fistR: [22, -36, 42], dir: norm([-0.92, 0.1, 0.36]), hu: -34, jaw: 0, footL: [8, 18, 5], footR: [6, -18, 5], elL: [0, 1, 0], elR: [0, -1, 0] }, 'sideL'));
put('hillstill', () => paintSolid(hillSolid(0, 0.6), 'sideL', C)); put('hill1', () => paintSolid(hillSolid(150), 'sideL', C)); put('hillb', () => paintSolid(hillSolid(290), 'back', C));
put('hill2', () => him({ lean: -8, twist: 10, roll: -9, hip: [-10, 0, -27], hu: 26, ht: -16, hr: -20, jaw: 0.5, fistL: [2, 52, 34], open: 1, fistR: [4, -46, 34], dir: norm([0.5, -0.8, 0.3]), footL: [28, 26, 5], footR: [26, -25, 5], toeL: 30, toeR: -30, elL: [-0.6, 0.8, 0], elR: [-0.6, -0.8, 0] }, 'frontL', { bare: true }));
// c) THE UPROOTING: his back does it; up over his head; and gone
put('tree0', () => him({ lean: 44, twist: 0, two: 1, hip: [-4, 0, -20], fistR: [47, -4, 44], dir: norm([0.5, 0, 0.87]), hu: 16, jaw: 0.9, footL: [16, 24, 5], footR: [14, -25, 5], elL: [-0.3, 1, 0], elR: [-0.3, -1, 0] }, 'sideL', { bare: true, more: (b, M, r) => pineInto(b, M, add(r.fistR, [-6, 0, -26]), norm([0.5, 0, 0.87])) }));
put('tree1', () => him({ lean: -22, twist: -14, two: 1, hip: [-8, 0, -4], fistR: [-2, -10, 118], dir: norm([-0.93, 0.05, 0.3]), hu: 20, jaw: 1, footL: [24, 20, 5], footR: [-20, -22, 5], elL: [0.8, 1, 0.3], elR: [0.7, -1, 0.3] }, 'sideL', { bare: true, more: (b, M, r) => pineInto(b, M, add(r.fistR, [30, -2, -9]), norm([-0.93, 0.05, 0.3])) }));
put('tree2', () => him({ lean: 42, twist: 18, hip: [16, 0, -12], fistR: [56, -14, 58], dir: norm([0.9, 0, 0.2]), fistL: [50, 22, 50], open: 1, hu: 4, jaw: 1, footL: [36, 20, 5], footR: [-18, -22, 9] }, 'sideL', { bare: true }));
put('pine', () => paintSolid(pineSolid([0, 0, 60], norm([-0.72, -0.35, 0.6])), 'sideL', C)); put('club', () => paintSolid(plantedClub(), 'front', C));
// d) THE MEAL
put('meal0', () => chiefAnewShot(0, false, true, 0.2)); put('meal1', () => him({ hip: [-4, 0, -25], lean: 12, twist: 16, hu: 24, ht: 26, jaw: 1, footL: [27, 22, 5], footR: [27, -22, 5], fistR: [18, -46, 41], dir: norm([-0.62, -0.3, 0.72]), fistL: [16, 56, 88], open: 1, elL: [-0.2, 1, -0.4] }, 'frontL'));
put('meat', () => haunchAnew(150));
put('meal2', () => him({ lean: 34, twist: 14, roll: -4, hip: [10, 0, -10], hu: 12, hf: 6, jaw: 1.15, footL: [34, 20, 5], footR: [-22, -22, 9], fistR: [-2, -48, 100], dir: norm([-0.7, -0.4, 0.6]), fistL: [56, 28, 70], open: 1, elL: [-0.3, 1, 0], elR: [0.2, -1, 0.3] }, 'sideL'));
// e) THE SOMERSAULT SLAM and THE RUSH, as they are; in the rush his tree lies along his back
for (const [k, i] of [[0, 12], [1, 22], [2, 31]] as const) put(`slam${k}`, () => paintCa(frameOf(CA_MOVES.slam, i), 'sideL', C));
const BACK: Partial<Pose> = { fistR: [40, -32, 56], dir: norm([-0.93, 0.12, 0.34]), elR: [-0.5, -1, 0.1] };
const rush = (i: number, on: boolean): Shown => { const fr = frameOf(CA_MOVES.rush, i); return paintCa(on ? { ...fr, p: { ...fr.p, ...BACK }, smear: undefined } : fr, 'sideL', C); };
put('rush0', () => rush(23, true)); put('rush1', () => rush(39, true)); put('rush2', () => rush(49, false));
writeFileSync(`${out}/spots.json`, JSON.stringify(spots));
