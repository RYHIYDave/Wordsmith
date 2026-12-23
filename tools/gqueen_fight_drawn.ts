// THE QUEEN OF GLASS'S NEW FIGHT, DRAWN: the figures in it (tools/gqueen_fight_drawn.py lays them out over her hall). Nothing of this is in the game.
//   npx tsx tools/gqueen_fight_drawn.ts <out dir> [names]     one picture an actor, and actors.json: where its floor point is in it, and where her things are
// What is new on her is THE TRAIN: broken mirror, two squares and a half long, opening like a fan (`lies`, `sail`). The rest of her is her live painter's.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { QA_CANVAS, combIn, crownOf, drawQa, qaStage } from '../src/art/gqueen_anew';
import type { QaFrame } from '../src/art/gqueen_anew';
import { QA_MOVES, REST, beats, clothOf, frameOf } from '../src/art/gqueen_anew_moves';
import type { Beat, Pose, QaMove } from '../src/art/gqueen_anew_moves';
import { paintList } from '../src/art/gqueen_anew_glass';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { lerp3 } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { Solid7, paint7, ramp7, ring } from '../src/art/anew_solid';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
type Side = keyof typeof EIGHT_VIEW;
const D = Math.PI / 180, N = 11, GAIN = 1.0;
const last = <T>(a: readonly T[]): T => a[a.length - 1];
/** Her train on the floor: which way it leaves her (degrees from the way she faces), how it bends link by link, how long a link. */
const lies = (from: number, bend: number, link = 9.4, ripple = 0) => (hem: V3): { train: V3[]; wide: number[] } => {
  const train: V3[] = [], wide: number[] = [];
  let p = hem, a = from;
  for (let i = 0; i < N; i++) { p = [p[0] + Math.cos(a * D) * link, p[1] + Math.sin(a * D) * link, 0.9 + ripple * Math.max(0, Math.sin(i * 1.35 + 0.6)) * (1 - i / N * 0.4)]; a += bend; train.push(p); wide.push((15 + 27 * ((i + 1) / N) ** 1.25) * GAIN); }
  return { train, wide };
};
/** Her train through points of its own (a sail, a tug, a whip). */
const through = (pts: readonly V3[], w0 = 15, w1 = 42) => (_hem: V3): { train: V3[]; wide: number[] } => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2])), L = seg.reduce((a, b) => a + b, 0), train: V3[] = [], wide: number[] = [];
  for (let k = 1; k <= N; k++) { let d = (L * k) / N, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const q = lerp3(pts[i], pts[i + 1], Math.min(1, d / seg[i])); train.push(q); wide.push(w0 + (w1 - w0) * (k / N) ** 1.1); }
  return { train, wide };
};
interface Shot { side: Side; pose: Partial<Pose>; from?: Partial<Pose>; train: (hem: V3) => { train: V3[]; wide: number[] }; in?: number; hold?: number; x?: Partial<QaFrame['x']>; o?: Parameters<typeof drawQa>[2]; go?: number }
const LOOK = { cells: 8, bright: 0.74 };
function make(s: Shot): QaFrame {
  const a = s.in ?? 0.1, long = a + (s.hold ?? 0.03), list: Beat[] = [[0.3, { ...(s.from ?? {}) }], [0.3 + a, s.pose, 'lin']];
  const m: QaMove = { long: 0.3 + long, fps: 30, n: Math.round((0.3 + long) * 30) + 1, pose: beats(0.3 + long, list, {}, { start: s.from, end: s.pose }), ...(s.go ? { go: () => s.go as number } : {}) };
  const fr = frameOf(m, m.n - 1), c = last(clothOf(m)), hc = c.c[c.c.length - 1], t = s.train([hc[0] - 12 * Math.cos(last(c.turn) * D), hc[1] - 12 * Math.sin(last(c.turn) * D), Math.max(1, hc[2] - 2)]);
  return { ...fr, x: { ...fr.x, ...s.x }, cloth: { ...c, ...t } };
}
const T = Math.PI * 2; void T;
const COCK: Partial<Pose> = { pz: 24, px: -12, yaw: -38, twist: -40, pitch: -16, bend: -26, side: 4, faceTurn: 26, faceUp: -4, rhx: -20, rhy: -20, rhz: 27, re: 50, az: 150, el: 50, cr: 80, lhx: 28, lhy: 6, lhz: 6, le: -10, curl: 0, wrist: 34, eyes: 2, hot: 1 };
const RAKE: Partial<Pose> = { pz: -16, px: 44, yaw: 34, twist: 38, pitch: 30, bend: 30, faceTurn: -20, faceUp: 14, rhx: 28, rhy: -9, rhz: -16, re: 0, az: -4, el: -38, cr: 84, lhx: -24, lhy: 14, lhz: 18, le: 0, curl: 0, wrist: -10, eyes: 2, hot: 1 };
const TUG: Partial<Pose> = { pz: -4, px: -10, yaw: 14, twist: 26, pitch: -38, bend: -34, roll: 4, faceTurn: 10, faceUp: 34, faceTilt: 14, rhx: 18, rhy: -16, rhz: 26, re: 20, az: 10, el: 70, cr: 80, lhx: 14, lhy: 22, lhz: 22, le: 10, curl: 0, wrist: 40, eyes: 2 };
const STILL: Partial<Pose> = { pz: 6, faceTurn: 0, faceUp: 6, bend: -6, pitch: -3, lhx: 5, lhy: 9, lhz: -20, curl: 0.2, eyes: 2 };
const FLIES: Partial<Pose> = { pz: 2, px: 20, pitch: 58, bend: 14, twist: 24, yaw: 6, faceTurn: -4, faceUp: 44, rhx: 29, rhy: -8, rhz: 12, re: 0, az: 0, el: 6, cr: 80, lhx: -20, lhy: 14, lhz: 16, curl: 0, eyes: 2, hot: 1 };
const STEP: Partial<Pose> = { pz: 3, yaw: 40, twist: -14, pitch: 4, faceTurn: -30, faceUp: 2, lhx: 16, lhy: 12, lhz: -6, eyes: 1.6 };
const SAILS: Partial<Pose> = { pz: 14, px: -2, yaw: 12, twist: 30, pitch: -10, bend: -16, side: -8, faceTurn: 0, faceUp: 10, lhx: -6, lhy: 24, lhz: 24, le: 40, curl: 0.9, wrist: 0, rhx: 25, rhy: -14, rhz: 14, re: 0, az: 0, el: 30, cr: 80, eyes: 2, hot: 1 };
const BURNT: Partial<Pose> = { pz: -12, px: -12, yaw: -30, twist: -36, pitch: -6, bend: 18, side: 6, faceTurn: -34, faceUp: -20, lhx: 14, lhy: -2, lhz: 22, le: 40, curl: 0.2, wrist: 40, rhx: -10, rhy: -22, rhz: -6, re: 0, az: -120, el: -30, eyes: 1 };
const LIES: Partial<Pose> = { pz: -30, px: 20, pitch: 66, bend: 10, twist: 20, yaw: 10, faceTurn: 12, faceUp: 36, rhx: 27, rhy: -14, rhz: -4, re: 0, az: -20, el: -6, cr: 30, lhx: 24, lhy: 12, lhz: -10, le: -30, curl: 0.1, wrist: 60, eyes: 1, wide: 8 };
const FLICK: Partial<Pose> = { pz: 6, px: 8, yaw: -10, twist: -24, pitch: 12, bend: 14, faceTurn: 6, faceUp: 4, lhx: 30, lhy: 2, lhz: 9, le: 0, curl: 0, wrist: 20, turnh: 80, rhx: -14, rhy: -20, rhz: 0, az: -120, el: -30, eyes: 2 };
const POINT: Partial<Pose> = { pz: 8, yaw: 8, twist: 18, pitch: 4, bend: -6, faceTurn: 0, faceUp: 6, rhx: 30, rhy: -10, rhz: 10, re: 0, az: 0, el: 8, cr: 80, lhx: 4, lhy: 16, lhz: -14, eyes: 2 };
const SHOTS: Record<string, Shot> = {
  look1: { side: 'front', pose: { pz: 3 }, train: lies(150, 9) },
  look2: { side: 'back', pose: { pz: 3 }, train: lies(196, -5) },
  comb1: { side: 'side', pose: COCK, train: lies(176, 5) },
  comb2: { side: 'side', pose: RAKE, from: COCK, train: lies(178, 2, 9.8, 5) },
  comb3: { side: 'side', pose: TUG, from: { px: 20, pitch: 20 }, train: lies(180, 0, 11.4) },
  move1: { side: 'side', pose: STILL, train: lies(170, 7) },
  move2: { side: 'side', pose: FLIES, from: { px: -8, pitch: 10 }, in: 0.12, go: 420, train: (h) => through([h, [h[0] - 34, h[1], h[2] - 4], [h[0] - 72, h[1] + 4, h[2] * 0.7 + 6], [h[0] - 118, h[1] - 4, h[2] * 0.4 + 8]], 13, 34)(h) },
  move3: { side: 'frontL', pose: STEP, train: lies(150, 8) },
  point: { side: 'side', pose: POINT, train: lies(168, 6) },
  into: { side: 'back', pose: { pz: 3, pitch: 10, lhx: 24, lhy: 8, lhz: 8, faceUp: 4, eyes: 2 }, train: lies(182, -3) },
  image: { side: 'frontL', pose: { ...STILL, rhx: 8, rhy: -22, rhz: 6, az: 10, el: 40, hot: 1 }, train: lies(180, 0) },
  falls: { side: 'frontL', pose: LIES, from: { pitch: 30 }, train: lies(182, 4, 9, 4) },
  sail: { side: 'front', pose: SAILS, train: (h) => through([h, [h[0] - 18, h[1] + 6, 20], [h[0] - 26, h[1] + 14, 66], [h[0] - 44, h[1] + 22, 124]], 17, 60)(h), x: { flash: 0.8 } },
  burnt: { side: 'side', pose: BURNT, from: { pz: 10 }, train: lies(178, -4, 8.6, 6), x: { flash: 0.5 } },
  flick: { side: 'side', pose: FLICK, train: lies(172, 6) },
  asks: { side: 'side', pose: { ...BURNT, pz: -8, bend: 4, pitch: 4, faceUp: 22, faceTurn: 0, yaw: 0, twist: 0, lhx: 26, lhy: 6, lhz: 16, le: 0, curl: 0, wrist: 40, crown: 0.4 }, train: lies(176, 6, 8) },
};
interface At { ax: number; ay: number; w: number; h: number; keys: Record<string, [number, number]> }
const J: Record<string, At> = existsSync(`${out}/actors.json`) ? JSON.parse(readFileSync(`${out}/actors.json`, 'utf8')) : {};
function save(name: string, p: { w: number; h: number; d: Uint8ClampedArray | Uint8Array }, ax: number, ay: number, keys: Record<string, [number, number]> = {}): void {
  let x0 = p.w, x1 = -1, y0 = p.h, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === p.w - 1 || y1 === p.h - 1) console.log(`CUT by its canvas: ${name}`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(p.d.buffer, p.d.byteOffset + ((y0 + y) * p.w + x0) * 4, w * 4).copy(b, y * w * 4);
  writeFileSync(`${out}/${name}.png`, encodePng(w, h, b));
  J[name] = { ax: Math.round(ax - x0), ay: Math.round(ay - y0), w, h, keys: Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, [Math.round(v[0] - ax), Math.round(v[1] - ay)]])) };
}
for (const [name, s] of Object.entries(SHOTS)) {
  if (only && !only.includes(name)) continue;
  const fr = make(s), d = drawQa(fr, EIGHT_VIEW[s.side], { ...LOOK, ...s.o }), P = (v: V3): [number, number] => d.st.at(v) as [number, number];
  edge(d.px, ENEMY_RIM);
  const cm = combIn(fr.s);
  save(name, d.px, d.ax, d.ay, { head: P(fr.s.head), handL: P(fr.s.handL), handR: P(fr.s.handR), tip: P(cm.tip), chest: P(fr.s.chest ? fr.s.ribs : fr.s.waist), end: P(last(fr.cloth.train)), mid: P(fr.cloth.train[6]), crown: P(crownOf(fr.s)[4]?.tip ?? fr.s.head) });
}
// her end as the owner passed it (art/gqueen_anew_glass.ts), with her new train
for (const [name, i] of [['die1', 24], ['die2', 34], ['die3', 47]] as const) {
  if (only && !only.includes(name)) continue;
  for (const c of clothOf(QA_MOVES.die)) { const hc = last(c.c); Object.assign(c, lies(158, 8, 8.4)([hc[0] - 12, hc[1], 1])); }
  const p = paintList('die', i, EIGHT_VIEW.front);
  save(name, p.px, p.ax, p.ay);
}
// HER PIECES: a chess pawn of glass, as high as his chest; standing, and toppling on whoever stands slantwise before it
const PAWN = ramp7('#1a1c48', '#30386c', '#4c5c98', '#7488c4', '#a8bce8', '#dce8ff', '#ffffff');
const PROFILE: readonly (readonly [number, number])[] = [[0, 15], [4, 15.5], [6, 12.5], [9, 12], [13, 8.6], [22, 5.8], [31, 4.8], [33, 9], [35.5, 9], [37, 4.6], [39, 6.6], [42, 8.6], [46, 9.2], [50, 8.2], [53, 5.2], [54.6, 0.6]];
for (const [name, tilt] of [['pawn', 0], ['pawnfall', 52]] as const) {
  if (only && !only.includes(name)) continue;
  const st = qaStage(EIGHT_VIEW.side), b = new Solid7(), c = Math.cos(tilt * D), n = Math.sin(tilt * D);
  const lean = (p: V3): V3 => { const x = p[0] - 14, z = p[2]; return tilt ? [14 + x * c + z * n, p[1], Math.max(0.4, z * c - x * n)] : p; };
  const g = b.stuff({ ramp: PAWN, gain: 1.7, lift: -0.06, gloss: 0.82, shine: 2, edge: true });
  b.loft('pawn', g, PROFILE.map(([z, r]) => ring([0, 0, z], [r, 0, 0], [0, r, 0], 10).map(lean)), { cap: [true, true], dk: (i, j) => 0.16 * (hash(i, j, 7) - 0.5) });
  const d = paint7(b, st, [], QA_CANVAS.w, QA_CANVAS.h, null);
  edge(d.px, ENEMY_RIM);
  save(name, d.px, QA_CANVAS.ax, QA_CANVAS.ay, { head: st.at(lean([0, 0, 46])) as [number, number] });
}
void REST;
writeFileSync(`${out}/actors.json`, JSON.stringify(J));
