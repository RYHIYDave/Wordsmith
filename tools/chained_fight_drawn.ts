// THE CHAINED ONE'S NEW FIGHT, DRAWN: the figures in it (tools/chained_fight_drawn.py lays them out over his hall). Nothing of this is in the game.
//   npx tsx tools/chained_fight_drawn.ts <out dir> [names]     one picture an actor, and <name>.json: where its floor point is in it, and where his things are
// He is painted by his own painter (src/art/chained_anew.ts), his loose chains, hair and rags worked out as in his moves; the great chain at his neck, its post and the
// broken cage are new. SEEN: a picture dot of the pages is 1.5 of the game's, and he stands `BIG` times as tall as today's new figure.
import { mkdirSync, writeFileSync } from 'node:fs';
import { CK, IRON7, at3, chainOn, link, paintCo } from '../src/art/chained_anew';
import type { CoExtra, CoFrame, Free } from '../src/art/chained_anew';
import { CA_REST, DRAWN, L0, R0, boned, caFrame, collarRing, feetAt } from '../src/art/chained_anew_moves';
import type { CaMove } from '../src/art/chained_anew_moves';
import { CO_KIT, plantBy } from '../src/art/bosses3';
import { Solid7, along, ring } from '../src/art/anew_solid';
import { viewOf } from '../src/art/skin';
import type { PaintView } from '../src/art/skin';
import { add, bonesAt, cross, len, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from '../src/art/skeleton';
import { hash } from '../src/art/kit';
import { encodePng } from './png.mjs';

type P = Partial<Bones>;
const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const ZOOM = 1.5, BIG = 1.2, TAU = Math.PI * 2, TILE = 39.191835884530846;
const scaled = new Map<string, number>();
/** A view seen `k` times as large. */
function seen(view: string, k: number): PaintView {
  const v = viewOf(view as PaintView), was = scaled.get(view) ?? 1, q = k / was;
  if (q !== 1) { for (const r of v.rows as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] *= q; for (const r of v.back as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] /= q; scaled.set(view, k); }
  return view as PaintView;
}

// --- THE GREAT CHAIN, AND WHAT IT IS FAST TO ------------------------------------------------------------------------------------------------------------------------
type M = Record<string, number>;
const smooth = (pts: readonly V3[], n = 8): V3[] => {
  const o: V3[] = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)], u = j / n;
    o.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)) as unknown as V3);
  }
  return [...o, pts[pts.length - 1]];
};
const HEAVY = { pitch: 15, long: 21.5, wide: 14.5, r: 2.7 };
const great = (b: Solid7, m: M, eye: V3, pts: readonly V3[], hot?: (k: number) => number): void => { chainOn(b, 'great', { iron: m.iron, hot: m.hot }, pts, eye, { ...HEAVY, hot }); };
/** Hanging from `a`, lying on the floor, and up to `z`. */
const slack = (a: V3, z: V3, bow = 14): V3[] => { const w = norm([z[0] - a[0], z[1] - a[1], 0]), s: V3 = [-w[1], w[0], 0], d = Math.hypot(z[0] - a[0], z[1] - a[1]); return smooth([a, at3([a[0], a[1], a[2] * 0.42], w, d * 0.09, s, 3), at3([a[0], a[1], 5], w, d * 0.26, s, bow), at3([a[0], a[1], 4], w, d * 0.52, s, -bow), at3([a[0], a[1], 4], w, d * 0.8, s, bow * 0.7), at3([z[0], z[1], z[2] * 0.5], w, -9), z]); };
const taut = (a: V3, z: V3, sag = 0): V3[] => Array.from({ length: 24 }, (_, i) => { const k = i / 23, p = lerp3(a, z, k); return [p[0], p[1], Math.max(3, p[2] - sag * 4 * k * (1 - k))]; });
const POST_R = 15, POST_H = 46;
/** Where the post of the picture being painted stands. */
let stands: V3 | null = null;
/** THE POST: a stump of stone bound in iron, a ring through its head; `c` where it stands, `u` its way up; `cake`: the lump of floor it has been torn out with (0 to 1 of it left); `worn`: how much of the stone is still on it. */
function post(b: Solid7, m: M, c: V3, u: V3 = [0, 0, 1], ringTo: V3 = [1, 0, 0], cake = 0, worn = 1, loose = 0): V3 {
  stands = c;
  const x = norm(sub(ringTo, mul(u, ringTo[0] * u[0] + ringTo[1] * u[1] + ringTo[2] * u[2])), [1, 0, 0]), y = cross(u, x), R = (z: number, r: number, k = 0, sd = 1): V3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i >> 1) + (i % 2 ? 0.07 : -0.07)) * TAU / 4 + 0.35, q = r * 1.3 * (1 + k * (hash(i, sd, 41) - 0.5)); return at3(at3(c, x, Math.cos(a) * q), y, Math.sin(a) * q, u, z); });
  if (worn > 0) {
    b.loft('pstone', m.stone, [R(0, POST_R + 3), R(5, POST_R + 2.4), R(8, POST_R), R(POST_H - 3, POST_R - 1.5, 0.06), R(POST_H, POST_R - 4, 0.2, 2)], { cap: [true, true], dk: (i, j) => 0.08 + (j % 2 ? -0.06 : 0.02) });
    for (const z of [31]) b.loft(`pband${z}`, m.iron, [R(z - 3, POST_R + 0.4), R(z - 3, POST_R + 2), R(z + 3, POST_R + 2), R(z + 3, POST_R + 0.4)], { dk: (i) => (i === 1 ? 0.04 : 0) });
  }
  if (cake > 0) {
    // (what came up with it: three courses of paving and the broken bed under them, no two edges alike)
    const g = 34 * cake, F = (z: number, r: number, k: number, sd: number): V3[] => Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU, q = r * (1 + k * (hash(i, sd, 43) - 0.5)); return at3(at3(c, x, Math.cos(a) * q), y, Math.sin(a) * q, u, z + 5 * k * (hash(i, sd, 47) - 0.5)); });
    b.loft('cake', m.stone, [F(-26 * cake, g * 0.3, 0.8, 5), F(-17 * cake, g * 0.72, 0.6, 6), F(-8, g * 0.95, 0.45, 7), F(-2, g * 1.02, 0.4, 8), F(2, g, 0.4, 8)], { cap: [true, true], dk: (i, j) => [-0.12, -0.04, 0.03, 0.12][i] + (j % 3 ? -0.03 : 0.06) });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, p = at3(at3(c, x, Math.cos(a) * g * 0.72), y, Math.sin(a) * g * 0.72, u, 4 + 2.4 * hash(i, 3, 9)); b.block(`flag${i}`, m.stone, p, at3(mul(x, 7.4), y, 1.4), at3(mul(y, 5.6), x, -1), mul(u, 2.4), 0.04 + 0.1 * hash(i, 8, 2)); }
  }
  const top = at3(c, u, worn > 0 ? POST_H + 2 : 0), Q = Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * TAU; return at3(at3(top, u, 5 + Math.sin(a) * 9), x, 4 + Math.cos(a) * 9); });
  b.loft('pring', loose ? m.hot : m.iron, along(Q.map((p) => ({ p, x: 2.7, y: 2.7 })), y, 6), {});
  return at3(top, x, 12, u, 6);
}
/** Round the post `n` times, from a point outside it: down its side, link over link. */
const wound = (a: V3, c: V3, n: number, z0 = 12, z1 = 36, dir = 1): V3[] => {
  const s0 = Math.atan2(a[1] - c[1], a[0] - c[0]), N = Math.round(n * 14), r = POST_R + 6;
  return [...taut(a, [c[0] + Math.cos(s0 + dir * 1.2) * r, c[1] + Math.sin(s0 + dir * 1.2) * r, z1]), ...Array.from({ length: N }, (_, i) => { const k = (i + 1) / N, q = s0 + dir * (1.2 + k * n * TAU); return [c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r, z1 + (z0 - z1) * k] as V3; })];
};
/** One of the hall's columns: stone bound in rusted iron. */
function column(b: Solid7, m: M, c: V3, h = 78, broken = false): void {
  const R = (z: number, r: number, k = 0): V3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * TAU; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z + k * (hash(i, 7, 3) - 0.3)]; });
  const sq4 = (z: number, r: number): V3[] => [45, 135, 225, 315].map((d) => [c[0] + Math.cos((d * Math.PI) / 180) * r, c[1] + Math.sin((d * Math.PI) / 180) * r, z]);
  b.loft('cobase', m.stone, [sq4(0, 19), sq4(5, 19), sq4(7, 15)], { cap: [true, true], dk: () => 0.02 });
  if (broken) { b.loft('coshaft', m.stone, [R(7, 10), R(20, 9.4), R(26, 9, 22)], { cap: [false, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.05) }); return; }
  b.loft('coshaft', m.stone, [R(7, 10), R(h - 12, 8.4), R(h - 6, 11)], { dk: (_i, j) => (j % 2 ? -0.05 : 0.05) });
  b.loft('cocap', m.stone, [sq4(h - 7, 14), sq4(h - 3, 19), sq4(h, 19)], { cap: [true, true], dk: () => 0.04 });
  for (const z of [22, h - 24]) b.loft(`coband${z}`, m.rust, [R(z - 2.5, 10), R(z - 2.5, 11.6), R(z + 2.5, 11.6), R(z + 2.5, 10)], {});
}

// --- HIS MOMENTS ----------------------------------------------------------------------------------------------------------------------------------------------------------
interface Shot { free: Free; view: string; big?: number; of?: [string, number]; keys?: Key3[]; long?: number; at?: number; x?: Partial<CoExtra>; aim?: CaMove['aim']; ghosts?: number[]; keep?: string[]; hot?: Record<string, number>; also?: (s: Skeleton, b: Solid7, m: M, eye: V3) => void; marks?: (s: Skeleton) => Record<string, V3>; heap?: boolean; grab?: boolean }
const feet = (lx: number, ly: number, lp: number, ll: number, rx: number, ry: number, rp: number, rl: number): P => feetAt(plantBy(L0, lx, ly, 0, { pitch: lp }), plantBy(R0, rx, ry, 0, { pitch: rp }), ll, rl);
const G0: P = { gale: 0, hunch: 0, shrug: 0, le: 0, re: 0, roll: 0, side: 0, faceTilt: 0, faceTurn: 0, lk: 14, rk: -14 };
const go = (free: Free, a: P, b: P, t = 0.2, stay = 0.4): Key3[] => [{ at: 0, pose: { ...CA_REST[free], ...a } }, { at: t, pose: { ...CA_REST[free], ...b }, ease: 'in' }, { at: t + stay, pose: { ...CA_REST[free], ...b }, ease: 'lin' }];
const POST_AT = (x: number, y = 0): V3 => [x * TILE / BIG, y * TILE / BIG, 0];

const RUN: P = { ...G0, px: 26, pz: -26, pitch: 52, bend: 16, twist: -16, yaw: 6, hunch: 8, faceUp: 6, lhIn: 1, lhx: 58, lhy: 8, lhz: 6, rhIn: 1, rhx: 40, rhy: -16, rhz: -30, ...feet(56, 2, -8, 6, -46, 0, 62, 10) };
// (his neck stops and the rest of him goes on: feet foremost, off the floor)
const YANK: P = { ...G0, px: 20, pz: 6, pitch: -62, bend: -16, twist: 12, side: 0, faceUp: 58, faceTurn: 0, lhIn: 1, lhx: 34, lhy: 34, lhz: 36, rhIn: 1, rhx: 44, rhy: -28, rhz: 18, ...feet(74, 6, -34, 62, 92, -2, -46, 38), lkUp: 30, rkUp: 30 };
const BACK: P = { ...G0, px: -4, pz: -61, pitch: -86, bend: 6, twist: 0, faceUp: 74, faceTurn: 0, lhIn: 1, lhx: -20, lhy: 56, lhz: -6, rhIn: 1, rhx: 8, rhy: -40, rhz: 22, ...feet(46, 6, 0, 0, 74, 8, -60, 6), lkUp: 60, rkUp: 40 };
const LEAN: P = { ...G0, px: 24, pz: -20, pitch: 40, bend: 20, hunch: 6, twist: -14, faceUp: 14, lhIn: 1, lhx: 62, lhy: 8, lhz: 12, rhIn: 1, rhx: 56, rhy: -14, rhz: -8, ...feet(38, 0, 0, 0, -44, 0, 52, 0) };
const BOUND: P = { ...G0, px: -4, pz: -30, pitch: 10, bend: 34, hunch: 20, gale: 0.5, twist: 14, side: 10, faceUp: 0, faceTurn: 20, lhIn: 1, lhx: 44, lhy: 26, lhz: -14, rhIn: 1, rhx: 30, rhy: -30, rhz: -28, ...feet(30, 6, 0, 0, -20, -6, 40, 0) };
// (he runs round it, leaning out against the pull, the chain flying off the post behind him)
const ROUND: P = { ...G0, px: 6, pz: -14, pitch: 22, bend: -6, roll: 0, side: 26, twist: 30, faceUp: 10, faceTurn: 20, lhIn: 1, lhx: 10, lhy: 52, lhz: 20, rhIn: 1, rhx: 8, rhy: -52, rhz: 4, ...feet(44, 0, -8, 4, -44, -4, 62, 14) };
const CLUTCH: P = { ...G0, px: -4, pz: -14, pitch: 22, bend: 30, hunch: 18, twist: 0, faceUp: -8, lhIn: 1, lhx: 34, lhy: -12, lhz: 8, rhIn: 1, rhx: 34, rhy: 12, rhz: 8, le: 40, re: 40, ...feet(10, 4, 0, 0, -14, -4, 0, 0) };
const ROAR: P = { ...G0, px: 10, pz: -18, pitch: 10, bend: -8, hunch: 0, shrug: 0.2, faceUp: 10, lhIn: 1, lhx: -22, lhy: 38, lhz: -40, rhIn: 1, rhx: -18, rhy: -42, rhz: -34, ...feet(34, 12, 0, 0, -30, -10, 40, 0) };
// (on all fours, his face at the floor)
const SNIFF: P = { ...G0, px: -14, pz: -33, pitch: 74, bend: 22, hunch: 10, faceUp: -34, twist: -10, lhIn: 2, lhx: 66, lhy: 20, lhz: 5, rhIn: 2, rhx: 40, rhy: -22, rhz: 5, le: 40, re: 40, ...feet(-8, 6, 40, 0, -46, -4, 60, 0), lk: 34, rk: -34 };
const PASS: P = { ...SNIFF, px: -8, twist: 14, pitch: 70, bend: 18, faceUp: -24, lhx: 44, rhx: 74, ...feet(-44, 6, 60, 0, -4, -4, 40, 0) };
const POUNCE: P = { ...G0, px: 30, pz: -26, pitch: 70, bend: 26, faceUp: 0, lhIn: 2, lhx: 116, lhy: 14, lhz: 6, rhIn: 2, rhx: 112, rhy: -10, rhz: 6, ...feet(-6, 6, 60, 44, -58, -4, 72, 22), lkUp: -20 };
const TEAR: P = { ...G0, px: 24, pz: -26, pitch: 46, bend: 34, hunch: 12, twist: -4, faceUp: 10, lhIn: 0, lhx: 12, lhy: -10, lhz: 8, rhIn: 0, rhx: 14, rhy: 12, rhz: 4, ...feet(50, 0, 0, 0, -30, 0, 56, 0) };
const HIGH: P = { ...G0, px: -8, pz: -2, pitch: -14, bend: -26, twist: 0, faceUp: 20, lhIn: 1, lhx: -16, lhy: -8, lhz: 58, rhIn: 1, rhx: -20, rhy: 8, rhz: 58, ...feet(22, 0, 0, 0, -24, 0, 48, 0) };
const DOWN: P = { ...G0, px: 34, pz: -34, pitch: 62, bend: 38, twist: 0, faceUp: 8, lhIn: 1, lhx: 40, lhy: -8, lhz: -40, rhIn: 1, rhx: 36, rhy: 8, rhz: -42, ...feet(52, 2, 0, 0, -30, 0, 64, 8) };
// (the stone goes round and he goes after it, off his feet)
const TOWED: P = { ...G0, px: 0, pz: 10, pitch: 74, bend: -10, twist: 0, faceUp: 40, lhIn: 1, lhx: 62, lhy: -8, lhz: 10, rhIn: 1, rhx: 62, rhy: 8, rhz: 4, ...feet(-50, 8, 60, 44, -74, -6, 70, 26), lkUp: -60, rkUp: -60 };
const SAT: P = { ...G0, px: -16, pz: -56, pitch: -14, bend: 26, hunch: 10, twist: 10, faceUp: -12, faceTurn: 0, lhIn: 2, lhx: -40, lhy: 26, lhz: 4, rhIn: 1, rhx: 40, rhy: 6, rhz: -2, ...feet(48, 6, -20, 0, 34, -6, 0, 0), lkUp: 60, rkUp: 70 };
const FREE: P = { ...G0, px: 0, pz: -1, pitch: -2, bend: -8, twist: 0, faceUp: 14, lhIn: 1, lhx: 12, lhy: 20, lhz: -58, rhIn: 1, rhx: 12, rhy: -20, rhz: -58, ...feet(16, 0, 0, 0, -16, 0, 24, 0) };
const HELD: P = { ...G0, px: 24, pz: -18, pitch: 34, bend: 0, twist: -20, faceUp: 26, lhIn: 1, lhx: 64, lhy: 4, lhz: 20, rhIn: 1, rhx: -34, rhy: -20, rhz: -26, ...feet(36, 0, 0, 0, -36, 0, 52, 0) };

const HAUL: P = { ...G0, px: -20, pz: -20, pitch: -16, bend: -8, twist: -22, faceUp: 12, faceTurn: 0, lhIn: 1, lhx: 40, lhy: -16, lhz: -4, rhIn: 1, rhx: 60, rhy: 6, rhz: 4, ...feet(34, 0, -18, 0, 4, 0, 0, 0) };

const V = 'turn28', toPost = (s: Skeleton, c: V3): V3 => norm(sub(collarRing(s), c));
const tie = (d: V3, mode: 'slack' | 'taut', o: { hot?: (k: number) => number; sag?: number; bow?: number } = {}) => (s: Skeleton, b: Solid7, m: M, eye: V3): void => { const w = toPost(s, d), z = post(b, m, d, [0, 0, 1], w), a = collarRing(s); great(b, m, eye, mode === 'slack' ? slack(a, z, o.bow) : taut(a, z, o.sag ?? 0), o.hot); };
const bareNow = { broken: true } as const;
/** The great chain, with a stone's weight at the end of it. */
const flail = (c: V3, u: V3, cake: number, o: { from?: 'hands'; worn?: number } = {}) => (s: Skeleton, b: Solid7, m: M, eye: V3): void => {
  const h = lerp3(s.handL, s.handR, 0.5), z = post(b, m, c, u, sub(h, c), cake, o.worn ?? 1);
  great(b, m, eye, taut(h, z, 0));
  great(b, m, eye, smooth([collarRing(s), at3(collarRing(s), [-1, 0, -0.6], 16), at3(lerp3(s.pelvis, h, 0.4), [0, 0, 1], -26), h]));
};
const SHOTS: Record<string, Shot> = {
  stand: { free: 0, view: 'front', of: ['idle', 0], also: (s, b, m, eye) => { const c = POST_AT(-2.0, -1.5); post(b, m, c, [0, 0, 1], toPost(s, c)); const z = add(at3(c, [0, 0, 1], POST_H + 8), mul(toPost(s, c), 12)); great(b, m, eye, slack(collarRing(s), z, 12)); } },
  lash1: { free: 0, view: V, of: ['attack', 24], also: tie(POST_AT(-2.4, 0.5), 'slack') },
  lash2: { free: 0, view: V, of: ['attack', 26], also: tie(POST_AT(-2.4, 0.5), 'slack'), ghosts: [1] },
  lash3: { free: 0, view: V, keys: go(0, LEAN, HAUL, 0.3), at: 0.5, x: { curlR: 1, curlL: 1, eyes: 1.6 }, keep: ['L'], also: (s, b, m, eye) => {
    const c: V3 = [128, -6, 0], w = 12.5, a = s.handR, s0 = Math.PI * 0.8, pts = [...taut(a, [c[0] + Math.cos(s0) * w, c[1] + Math.sin(s0) * w, 50]), ...Array.from({ length: 44 }, (_, i) => { const q = s0 - (i / 43) * TAU * 2.6; return [c[0] + Math.cos(q) * w, c[1] + Math.sin(q) * w, 50 - (i / 43) * 24] as V3; })];
    column(b, m, c); chainOn(b, 'wrap', { iron: m.iron, hot: m.hot }, pts, eye, { long: 11.5, wide: 8.2, r: 1.5 }); tie(POST_AT(-2.6, 0.4), 'slack')(s, b, m, eye);
  }, marks: () => ({ col: [128, -6, 0] }) },
  run: { free: 0, view: V, keys: go(0, { ...RUN, ...feet(-40, 2, 60, 8, 46, 0, 0, 0) }, RUN, 0.24), at: 0.24, x: { eyes: 1.8, curlL: 0.1, curlR: 0.15, roar: 0.8 }, also: tie(POST_AT(-1.7, 0.1), 'slack', { bow: 12 }) },
  yank: { free: 0, view: V, keys: go(0, RUN, YANK, 0.16), at: 0.17, x: { eyes: 1.4, curlL: 0, curlR: 0, roar: 1 }, also: tie(POST_AT(-3.2, 0), 'taut', { hot: (k) => (k < 0.3 ? 1.1 - 2.4 * k : 0) }), ghosts: [1] },
  flat: { free: 0, view: V, keys: go(0, YANK, BACK, 0.2), at: 0.5, x: { eyes: 0.5, curlL: 0.1, curlR: 0.2 }, also: tie(POST_AT(-3.3, 0.5), 'slack', { bow: 12 }) },
  wound1: { free: 0, view: V, keys: go(0, RUN, LEAN, 0.2), at: 0.4, x: { eyes: 1.6, curlL: 0.05, curlR: 0.1, roar: 0.7 }, also: (s, b, m, eye) => { const c = POST_AT(-1.75, 0.1), z = post(b, m, c, [0, 0, 1], [0, 1, 0]); void z; great(b, m, eye, wound(collarRing(s), c, 1.1)); } },
  wound2: { free: 0, view: 'turn10', keys: go(0, LEAN, BOUND, 0.24), at: 0.5, x: { eyes: 1.2, curlL: 0.1, curlR: 0.1, roar: 0.4 }, also: (s, b, m, eye) => { const c = POST_AT(-0.85, 0.12); post(b, m, c, [0, 0, 1], [0, 1, 0]); great(b, m, eye, wound(collarRing(s), c, 2.7, 8, 44)); } },
  round: { free: 0, view: 'turn-10', keys: go(0, { ...ROUND, ...feet(-40, 0, 60, 8, 40, -4, 0, 0) }, ROUND, 0.2), at: 0.2, x: { eyes: 2, curlL: 0.1, curlR: 0.2, roar: 1 }, also: (s, b, m, eye) => { const c = POST_AT(-0.7, 3.0), a = collarRing(s); post(b, m, c, [0, 0, 1], [0, -1, 0]); great(b, m, eye, wound(a, c, 0.6, 14, 34, -1)); }, ghosts: [1] },
  clutch: { free: 0, grab: true, keep: [], view: 'turn8', keys: go(0, LEAN, CLUTCH, 0.24), at: 0.5, x: { eyes: 2, curlL: 1, curlR: 1, roar: 1 }, also: (s, b, m, eye) => { for (const [y, z] of [[6, 3], [-7, -2], [1, -9]] as const) { const p = at3(s.head, s.face[0], 12.4, s.face[1], y * 0.8, s.face[2], z * 0.8); b.block(`h${y}`, m.hot, p, mul(s.face[0], 1.4), mul(s.face[1], 2.4), mul(s.face[2], 1.6)); b.glows.push({ a: p, b: p, r: 14, k: 1 }); } tie(POST_AT(-2.4, 0.4), 'taut', { sag: 8 })(s, b, m, eye); } },
  roar: { free: 0, view: 'turn-12', keys: go(0, CLUTCH, ROAR, 0.16), at: 0.3, x: { ...bareNow, eyes: 2, curlL: 0, curlR: 0, roar: 1.15 }, also: tie(POST_AT(-1.0, -2.6), 'taut', { sag: 6 }), marks: (s) => ({ mouth: at3(s.head, s.face[0], 10, s.face[2], -8) }) },
  sniff: { free: 1, view: 'turn24', keys: go(1, PASS, SNIFF, 0.3), at: 0.6, x: { ...bareNow, eyes: 1.6, curlL: 0.1, curlR: 0.1, roar: 0.2 }, also: tie(POST_AT(-2.7, 0.6), 'slack'), hot: { stubL: 1.1 } },
  pass: { free: 1, view: 'turn0', keys: go(1, SNIFF, PASS, 0.3), at: 0.6, x: { ...bareNow, eyes: 1.6, curlL: 0.1, curlR: 0.1, roar: 0.2 }, also: tie(POST_AT(-3.3, 0.9), 'slack'), hot: { stubL: 1.1 } },
  pounce: { free: 1, view: 'turn20', keys: go(1, { ...ROAR, pz: 0 }, POUNCE, 0.16), at: 0.2, x: { ...bareNow, eyes: 2, curlL: 0.4, curlR: 0.4, roar: 0.9 }, also: tie(POST_AT(-3.4, 0.5), 'slack'), hot: { stubL: 1.1 } },
  tear: { free: 1, view: V, keys: go(1, LEAN, TEAR, 0.24), at: 0.5, x: { ...bareNow, eyes: 2, curlL: 1, curlR: 1, roar: 0.9 }, hot: { stubL: 1.0 }, also: (s, b, m, eye) => { const c: V3 = [-96, 6, 12], u = norm([0.5, 0, 0.87] as V3), z = post(b, m, c, u, [1, 0, 0.2], 1, 1, 0), h = lerp3(s.handL, s.handR, 0.5); great(b, m, eye, taut(at3(h, [0, 0, 1], 1), z, 0), (k) => 0.9 * k); great(b, m, eye, smooth([h, at3(h, [0.4, 0, -1], 16), at3(collarRing(s), [-0.2, 0.7, -1], 22), collarRing(s)])); }, marks: () => ({ stone: [-96, 6, 0] }) },
  high: { free: 2, view: V, keys: go(2, TEAR, HIGH, 0.24), at: 0.34, x: { ...bareNow, eyes: 2, curlL: 1, curlR: 1, roar: 1 }, also: (s, b, m, eye) => flail([-118, 0, 128], norm([0.98, 0, 0.2] as V3), 0.95)(s, b, m, eye), marks: () => ({ stone: [-118, 0, 128] }) },
  slam: { free: 2, view: V, keys: go(2, HIGH, DOWN, 0.12), at: 0.13, x: { ...bareNow, eyes: 2, curlL: 1, curlR: 1, roar: 1 }, also: (s, b, m, eye) => flail([176, 0, 22], norm([-0.62, 0, 0.78] as V3), 0.95)(s, b, m, eye), marks: () => ({ stone: [178, 0, 0] }) },
  towed: { free: 2, view: 'turn14', keys: go(2, { ...HIGH, lhx: 50, rhx: 50, lhz: 0, rhz: 0 }, TOWED, 0.2), at: 0.22, x: { ...bareNow, eyes: 2, curlL: 1, curlR: 1, roar: 1 }, also: (s, b, m, eye) => flail([190, 4, 78], norm([-0.98, 0, 0.2] as V3), 0.9)(s, b, m, eye), marks: () => ({ stone: [190, 4, 78] }) },
  sat: { free: 2, view: 'turn8', keys: go(2, TOWED, SAT, 0.2), at: 0.55, x: { ...bareNow, eyes: 0.9, curlL: 0.4, curlR: 1, roar: 0.15 }, also: (s, b, m, eye) => { const h = s.handR, z: V3 = [104, 26, 5]; great(b, m, eye, smooth([h, at3(h, [0.5, 0.2, -1], 24), [70, 14, 4], [90, 8, 4], z])); great(b, m, eye, smooth([collarRing(s), at3(collarRing(s), [-0.4, -1, -0.6], 26), [-10, -34, 4], [22, -28, 5], h])); post(b, m, z, norm([0.2, 0.3, 1] as V3), [-1, 0, 0], 0, 0); } },
  face: { free: 2, big: 3, view: 'turn10', keys: go(2, SAT, FREE, 0.4, 2.2), at: 2.6, x: { ...bareNow, eyes: 1, curlL: 0.2, curlR: 0.2, roar: 0.7 } },
  free: { free: 2, view: 'turn24', keys: go(2, SAT, FREE, 0.4, 2.2), at: 2.6, x: { ...bareNow, eyes: 1, curlL: 0.2, curlR: 0.2, roar: 0.15 } },
  held: { free: 2, view: 'turn24', keys: go(2, FREE, HELD, 0.2), at: 0.4, x: { ...bareNow, eyes: 1.6, curlL: 0.1, curlR: 0.1, roar: 1 }, also: (s, b, m, eye) => { const E: [V3, V3][] = [[collarRing(s), [-132, 4, 4]], [at3(s.handR, [0, 0, 1], -4), [-128, -52, 4]], [at3(s.pelvis, s.hips[0], -9), [-140, 48, 4]], [at3(lerp3(s.shoulderL, s.elbowL, 0.6), [-1, 0, 0], 4), [-104, 84, 4]], [s.heelR, [-138, -18, 4]]]; E.forEach(([a, z], i) => chainOn(b, `hd${i}`, { iron: m.iron, hot: m.hot }, taut(a, z, 2), eye, i ? { pitch: 9, long: 12.6, wide: 9, r: 1.7 } : HEAVY)); } },
  down: { free: 2, view: 'turn24', of: ['die', 33], x: { ...bareNow, eyes: 0, lamp: 0 }, heap: true },
};
/** Things that stand alone. */
const ALONE: Record<string, (b: Solid7, m: M) => void> = { column: (b, m) => column(b, m, [0, 0, 0]), stump: (b, m) => column(b, m, [0, 0, 0], 78, true) };

// --- PAINTED ------------------------------------------------------------------------------------------------------------------------------------------------------------------
const told: Record<string, unknown> = {};

// (`name@1`: for a page's wide picture, the hall as large as the phone shows it)
for (const name of only ?? Object.keys(SHOTS)) {
  const alone = ALONE[name.replace('@1', '')], q = alone ? SHOTS.stand : SHOTS[name.replace('@1', '')], zoom = name.endsWith('@1') ? 1 : ZOOM;
  if (q.grab) for (const k of q.keys!.slice(1)) { const s = boned(k.pose as Posed), [f, l, u] = s.face, h = (S: number): V3 => at3(at3(s.head, f, 8), l, S * 11, u, -6), L = h(1), R = h(-1); Object.assign(k.pose, { lhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2], rhIn: 2, rhx: R[0], rhy: R[1], rhz: R[2] }); Object.assign(k.pose, CO_KIT.coElbows({ ...k.pose } as P, [-0.3, 0.8, -0.6], [-0.3, -0.8, -0.6])); }
  let fr: CoFrame;
  if (q.of) fr = caFrame(q.free, q.of[0], q.of[1]);
  else {
    const long = q.keys![q.keys!.length - 1].at;
    DRAWN.set(`${q.free}:${name}`, { list: name, long, fps: 100, n: Math.round(long * 100) + 1, openEnd: true, pose: (t) => bonesAt(q.keys!, q.keys![0].pose as Bones, t) as Posed, x: () => ({}), ball: () => null, hold: (n) => (n === 'ball' ? 'out' : undefined), aim: q.aim, ghosts: () => (q.ghosts ? [1 / 60, 2 / 60, 3 / 60] : []) });
    fr = caFrame(q.free, name, Math.round((q.at ?? 0) * 100));
  }
  delete fr.ropes.ball; if (!q.heap) delete fr.ropes.stubBall;
  if (q.keep) for (const k of Object.keys(fr.ropes)) if (!q.keep.includes(k)) delete fr.ropes[k];
  for (const [k, v] of Object.entries(q.hot ?? {})) if (fr.ropes[k]) fr.ropes[k].hot = v;
  stands = null;
  const pic = paintCo({ ...fr, ball: null, ...(alone ? { only: true } : {}), x: { ...fr.x, ...q.x }, also: alone ? (b, m) => alone(b, m) : q.also ? (b, m, eye) => q.also!(fr.s, b, m, eye) : undefined }, seen(q.view, zoom * BIG * (q.big ?? 1)));
  const v = viewOf(q.view as PaintView), spot = (p: V3): [number, number] => [Math.round(v.rows[0][0] * p[0] + v.rows[0][1] * p[1] + v.rows[0][2] * p[2]), Math.round(v.rows[1][0] * p[0] + v.rows[1][1] * p[1] + v.rows[1][2] * p[2])];
  writeFileSync(`${out}/${name}.png`, encodePng(pic.px.w, pic.px.h, pic.px.d));
  told[name] = { ax: pic.ax, ay: pic.ay, keys: Object.fromEntries(Object.entries({ head: fr.s.head, handL: fr.s.handL, handR: fr.s.handR, chest: fr.s.chest ? fr.s.ribs : fr.s.neck, ...(stands ? { post: stands } : {}), ...(q.marks?.(fr.s) ?? {}) }).map(([k, p]) => [k, spot(p as V3)])) };
  writeFileSync(`${out}/${name}.json`, JSON.stringify(told[name]));
  console.log(name, pic.px.w, pic.px.h);
}

void CK; void IRON7; void link; void len; void ring;
