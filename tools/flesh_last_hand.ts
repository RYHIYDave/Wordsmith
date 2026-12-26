// THE LAST OF THE FLESHMANCER, HIS GREAT HAND (src/art/fleshmancer_last_hand.ts; godot/scripts/flesh_onearm_end.gd), painted and laid on a sheet of its own, which is held only when he dies:
//   npx tsx tools/flesh_last_hand.ts                 -> godot/assets/fx/lasthand.png (one byte a dot), lasthand_ink.png, lasthand.json {films: {name: [first picture, how many]}, pics: [[x, y, w, h, from its place to its
//     corner x, y]...], times: {name: when each picture of it is, seconds}, step: how far a step takes it, tiles, and how long it is; rear, slides}: `drop` and `stand` as his arm let it go, all else from each of its
//     eight sides (`burn0` to `burn7`: 0 it goes +x on the floor, 1 between +x and +y, and on round), one of its knuckles rolling, and the fire of his staff's skull as it flares up
//   npx tsx tools/flesh_last_hand.ts look <out.png> [film:picture or film:all:side, ...]     a picture of them, to look at
import { writeFileSync } from 'node:fs';
import type { Solid7 } from '../src/art/anew_solid';
import type { Px } from '../src/engine/px';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { BIG } from '../src/art/fleshmancer_fight_moves';
import { paintProp } from '../src/art/fleshmancer_fight';
import type { PropStuffs } from '../src/art/fleshmancer_fight';
import { Flames, fireOn } from '../src/art/fleshmancer_anew';
import { asFlesh } from '../src/art/fleshmancer_hand';
import type { Hold } from '../src/art/fleshmancer_last_hand';
import { SLIDES, STEP, drops, heap, knuckle, lastHand, rears, slides, stands, steps } from '../src/art/fleshmancer_last_hand';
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
const TO: Record<Side, number> = { front: 0.72, toward: 0.8, frontL: 0.72, sideL: 0.1, backL: -0.7, away: -1, back: -0.7, side: 0.1 };
const YAW: Record<Side, number> = { front: -24, toward: 0, frontL: 24, sideL: -38, backL: 0, away: 0, back: 0, side: 16 };
/** How far it is seen from behind as it goes on its fingers. */
const AWAY: Record<Side, number> = { front: 0, toward: 0, frontL: 0, sideL: 0.2, backL: 0.75, away: 1, back: 0.75, side: 0.2 };
/** Toward who looks on, over the floor, as each side has it. */
const SEEN = Object.fromEntries(SIDES.map((s) => { const q = stage(EIGHT_VIEW[s], 0, 0).at, y0 = q([0, 0, 0])[1]; return [s, norm([q([1, 0, 0])[1] - y0, q([0, 1, 0])[1] - y0, 0])]; })) as unknown as Record<Side, V3>;
const HELD = Object.fromEntries(SIDES.map((s) => [s, rears(1, -1, TO[s], YAW[s])])) as Record<Side, Hold>, HEAP = Object.fromEntries(SIDES.map((s) => [s, heap(HELD[s], TIMES.fall)])) as Record<Side, ReturnType<typeof heap>>;
const MADE: Record<string, (b: Solid7, m: PropStuffs, i: number, s: Side) => void> = {
  drop: (b, m, i) => lastHand(b, m, drops(TIMES.drop[i] / 0.18)),
  stand: (b, m, i) => lastHand(b, m, stands(0, i)),
  burn: (b, m, i, s) => lastHand(b, m, stands(Math.min(1, i / 3), i, AWAY[s]), 0.12 + 0.26 * i, i),
  step: (b, m, i, s) => lastHand(b, m, steps(TIMES.step[i] / STEP_LONG, AWAY[s]), 1.3, i),
  rear: (b, m, i, s) => lastHand(b, m, rears(TIMES.rear[i] / REAR_LONG, -1, TO[s], YAW[s]), 1.3, i),
  shake: (b, m, i, s) => lastHand(b, m, rears(1, i, TO[s], YAW[s]), 1.3, i),
  slide: (b, m, i, s) => slides(b, m, HELD[s], TIMES.slide[i], SEEN[s], undefined, 1, TO[s] > 0.5),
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
const films: Record<string, Pic[]> = {}, EIGHT = ['burn', 'step', 'rear', 'shake', 'slide', 'bare', 'fall'];
for (const n of ['drop', 'stand']) films[n] = TIMES[n as keyof typeof TIMES].map((_, k) => pic('toward', (b, m) => MADE[n](b, m, k, 'toward')));
for (const n of EIGHT) SIDES.forEach((s, i) => { films[`${n}${i}`] = TIMES[n as keyof typeof TIMES].map((_, k) => pic(s, (b, m) => MADE[n](b, m, k, s))); });
films.knuckle = Array.from({ length: 8 }, (_, k) => pic('side', (b, m) => knuckle(b, m, (-k / 8) * Math.PI * 2)));
// THE FIRE OF HIS STAFF'S SKULL FLARES UP, once: higher than it ever was, white in its middle; its foot is the crown of the skull (as `flamebig`: tools/flesh_onearm_props.ts)
const FLARE = { at: [0, 0.04, 0.085, 0.13, 0.18, 0.24, 0.31, 0.39, 0.48], heat: [5.2, 8.6, 10, 9.6, 8.7, 7.6, 6.5, 5.5, 4.4], white: [0.3, 1, 1, 0.9, 0.7, 0.45, 0.2, 0, 0] };
films.flare = FLARE.heat.map((q, k) => { const W = 190, H = 210, px = { w: W, h: H, d: new Uint8ClampedArray(W * H * 4) } as unknown as Px, fl = new Flames(W, H), w = FLARE.white[k]; fireOn(fl, 95, 186, 17 + 12 * q, 15 + 3.6 * q, 9, k * 0.9, 0.96 + 0.035 * q + 0.1 * w, 0, 0, 2); if (w > 0) fireOn(fl, 95, 186, (17 + 12 * q) * 0.66, (15 + 3.6 * q) * 0.72, 7, k * 1.1 + 1, 1.15 + 0.5 * w, 0, 0, 5); fl.lay(px); return { px, ax: 95, ay: 180 }; });

const all: { w: number; h: number; ox: number; oy: number; d: Uint32Array }[] = [], out: Record<string, [number, number]> = {}, count = new Map<number, number>();
for (const [n, L] of Object.entries(films)) {
  out[n] = [all.length, L.length];
  for (const p of L) {
    const { w, h } = p.px, v = new Uint32Array(p.px.d.buffer.slice(p.px.d.byteOffset, p.px.d.byteOffset + w * h * 4)); let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) console.log('CUT', n);
    const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = v[(y + y0) * w + x + x0]; d[y * W + x] = c; if (c >>> 24) count.set(c, (count.get(c) ?? 0) + 1); }
    all.push({ w: W, h: H, ox: x0 - p.ax, oy: y0 - p.ay, d });
  }
}
const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map(INK.map((c, i) => [c, i + 1]));
const dist = (a: number, b: number): number => [0, 8, 16].reduce((s, k) => s + (((a >>> k) & 255) - ((b >>> k) & 255)) ** 2, 0);
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
const order = all.map((_, i) => i).sort((a, b) => all[b].h - all[a].h), W = 2048, pics: number[][] = []; let x = 0, y = 0, row = 0;
for (const i of order) { const p = all[i]; if (x + p.w > W) { x = 0; y += row + 1; row = 0; } pics[i] = [x, y, p.w, p.h, p.ox, p.oy]; x += p.w + 1; row = Math.max(row, p.h); }
const H = y + row, sheet = new Uint8Array(W * H), D = 'godot/assets/fx/lasthand';
for (const i of order) { const p = all[i], [X, Y] = pics[i]; for (let q = 0; q < p.h; q++) for (let r = 0; r < p.w; r++) { const c = p.d[q * p.w + r]; if (c >>> 24) sheet[(Y + q) * W + X + r] = near.get(c)!; } }
writeFileSync(`${D}.png`, encodeGrey(W, H, sheet));
const ink = new Uint8Array(1024); INK.forEach((c, i) => { for (let k = 0; k < 4; k++) ink[(i + 1) * 4 + k] = (c >>> (8 * k)) & 255; });
writeFileSync(`${D}_ink.png`, encodePng(256, 1, Buffer.from(ink)));
// (what the game must know of it, in tiles, to its left, and dots of height: where its nails are in each picture of a step, and how far its wrist has come; where the torn end of its arm is as it stands: there the fire goes in)
const r4 = (q: number): number => Math.round(q * 1e4) / 1e4, told3 = (p: V3): number[] => [r4(p[0] / 29.918), r4(p[1] / 29.918), r4(p[2] * BIG)], STAND = stands(0), GOES = TIMES.step.map((t) => steps(t / STEP_LONG));
writeFileSync(`${D}.json`, JSON.stringify({ films: out, pics, times: { ...TIMES, flare: FLARE.at }, step: { far: r4(STEP / 29.918), long: STEP_LONG, nails: GOES.map((H) => H.F.map((f) => told3(f.Q[3]))), on: GOES.map((H) => r4((H.w[0] - STAND.w[0]) / 29.918)) }, rear: REAR_LONG, slides: SLIDES, neck: told3(STAND.stump[3]) }));
console.log(`${all.length} pictures, ${cols.length} colours, ${W} by ${H}: ${((W * H) / 1e6).toFixed(2)} MB held`);
if (H > 4096) throw new Error('too high');
