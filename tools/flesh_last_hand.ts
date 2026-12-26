// THE LAST OF THE FLESHMANCER, HIS GREAT HAND (src/art/fleshmancer_last_hand.ts; godot/scripts/flesh_onearm_end.gd), painted and laid on a sheet of its own, which is held only when he dies:
//   npx tsx tools/flesh_last_hand.ts                 -> godot/assets/fx/lasthand.png (one byte a dot), lasthand_ink.png, lasthand.json {films: {name: [first picture, how many]}, pics: [[x, y, w, h, from its place to its corner x, y]...]}
//   npx tsx tools/flesh_last_hand.ts look <out.png> [what]     a picture of them, to look at
import { writeFileSync } from 'node:fs';
import type { Solid7 } from '../src/art/anew_solid';
import type { Px } from '../src/engine/px';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { BIG } from '../src/art/fleshmancer_fight_moves';
import { paintProp } from '../src/art/fleshmancer_fight';
import type { PropStuffs } from '../src/art/fleshmancer_fight';
import { asFlesh } from '../src/art/fleshmancer_hand';
import type { Hold } from '../src/art/fleshmancer_last_hand';
import { SLIDES, drops, heap, knuckle, lastHand, rears, slides, stands, steps } from '../src/art/fleshmancer_last_hand';
import { norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { shade } from './flesh_shade';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const, C = { w: 560, h: 460, ax: 280, ay: 300 };
type Side = (typeof SIDES)[number]; type Pic = { px: Px; ax: number; ay: number };
/** One picture: its shade with it, no dark line round it (art/anew_solid.ts `parted`). */
const pic = (side: Side, make: (b: Solid7, m: PropStuffs) => void): Pic => {
  let b0: Solid7 | null = null; const p = paintProp(C, EIGHT_VIEW[side], (b, m) => { b0 = b; b.parted = true; asFlesh(b); make(b, m); }, true, BIG).px, sh = shade(b0!, stage(EIGHT_VIEW[side], C.ax, C.ay, C).at as never, C, BIG);
  for (let k = 0; k < C.w * C.h; k++) if (!p.d[k * 4 + 3] && sh[k * 4 + 3]) p.d.set([18, 10, 40, 120], k * 4);
  return { px: p, ax: C.ax, ay: C.ay };
};
/** When each picture of a film is, seconds. */
export const TIMES = {
  drop: [0, 0.05, 0.1, 0.16], stand: [0, 0.4, 0.8, 1.2], burn: [0, 0.07, 0.14, 0.21, 0.28], step: [0, 0.045, 0.095, 0.145, 0.19, 0.235], rear: [0, 0.05, 0.1, 0.15, 0.2, 0.26], shake: [0, 1, 2, 3],
  slide: [0.02, 0.06, 0.1, 0.14, 0.18, 0.225, 0.275, 0.33, 0.4], bare: [0], fall: [0.04, 0.085, 0.13, 0.175, 0.22, 0.27, 0.33, 0.42],
};
export const STEP_LONG = 0.28, REAR_LONG = 0.3;
/** How far its palm is turned to who looks on, from each side. */
const TO: Record<Side, number> = { front: 0.75, toward: 1, frontL: 0.75, sideL: 0.1, backL: -0.7, away: -1, back: -0.7, side: 0.1 };
const YAW: Record<Side, number> = { front: -24, toward: 0, frontL: 24, sideL: -16, backL: 0, away: 0, back: 0, side: 16 };
/** Toward who looks on, over the floor, as each side has it. */
const SEEN = Object.fromEntries(SIDES.map((s) => { const q = stage(EIGHT_VIEW[s], 0, 0).at, y0 = q([0, 0, 0])[1]; return [s, norm([q([1, 0, 0])[1] - y0, q([0, 1, 0])[1] - y0, 0])]; })) as unknown as Record<Side, V3>;
const HELD = Object.fromEntries(SIDES.map((s) => [s, rears(1, -1, TO[s], YAW[s])])) as Record<Side, Hold>, HEAP = Object.fromEntries(SIDES.map((s) => [s, heap(HELD[s], TIMES.fall)])) as Record<Side, ReturnType<typeof heap>>;
const MADE: Record<string, (b: Solid7, m: PropStuffs, i: number, s: Side) => void> = {
  drop: (b, m, i) => lastHand(b, m, drops(TIMES.drop[i] / 0.18)),
  stand: (b, m, i) => lastHand(b, m, stands(0, i)),
  burn: (b, m, i) => lastHand(b, m, stands(Math.min(1, i / 3), i), 0.12 + 0.26 * i, i),
  step: (b, m, i) => lastHand(b, m, steps(TIMES.step[i] / STEP_LONG), 1.3, i),
  rear: (b, m, i, s) => lastHand(b, m, rears(TIMES.rear[i] / REAR_LONG, -1, TO[s], YAW[s]), 1.3, i),
  shake: (b, m, i, s) => lastHand(b, m, rears(1, i, TO[s], YAW[s]), 1.3, i),
  slide: (b, m, i, s) => slides(b, m, HELD[s], TIMES.slide[i], SEEN[s]),
  bare: (b, m, _i, s) => slides(b, m, HELD[s], SLIDES + 0.04, SEEN[s]),
  fall: (b, m, i, s) => slides(b, m, HELD[s], SLIDES + 0.2, SEEN[s], HEAP[s][i], 1 - 0.7 * Math.min(1, TIMES.fall[i] / 0.42)),
};
if (process.argv[2] === 'look') {
  const what = (process.argv[4] ?? 'shake:0').split(','), W = 190, H = 200, cols = 8, L: Pic[] = [];
  for (const q of what) { const [n, i] = q.split(':'); if (i === 'all') { const side = (q.split(':')[2] ?? 'front') as Side; TIMES[n as keyof typeof TIMES].forEach((_, k) => L.push(pic(side, (b, m) => MADE[n](b, m, k, side)))); while (L.length % cols) L.push({ px: { w: 1, h: 1, d: new Uint8ClampedArray(4) } as unknown as Px, ax: 0, ay: 0 }); } else for (const s of SIDES) L.push(pic(s, (b, m) => MADE[n](b, m, +i, s))); }
  const rows = L.length / cols, d = Buffer.alloc(W * cols * H * rows * 4); for (let i = 0; i < W * cols * H * rows; i++) d.set([84, 64, 128, 255], i * 4);
  L.forEach((p, i) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = p.ax - W / 2 + x, Y = p.ay - H + 50 + y, s = (Y * p.px.w + X) * 4; if (X >= 0 && Y >= 0 && X < p.px.w && Y < p.px.h && p.px.d[s + 3]) { const a = p.px.d[s + 3] / 255, e = ((Math.floor(i / cols) * H + y) * W * cols + (i % cols) * W + x) * 4; for (let c = 0; c < 3; c++) d[e + c] = d[e + c] * (1 - a) + p.px.d[s + c] * a; } } });
  // (the hero's height beside each, 58 dots)
  L.forEach((_, i) => { for (let y = 0; y < 58; y++) for (let x = 0; x < 3; x++) d.set([90, 220, 230, 255], ((Math.floor(i / cols) * H + H - 50 - y) * W * cols + (i % cols) * W + 6 + x) * 4); });
  writeFileSync(process.argv[3], encodePng(W * cols, H * rows, d)); process.exit(0);
}
void knuckle; void encodeGrey;
