// WHAT FLIES FROM HIS BLOWS: one broad painted stroke along the way the thing that strikes really went (the blade, the shield's face, the tail of the net, the ball of the chain), the same hand as the Brawler's
// (brawler_air.ts): white at the weapon, clear cyan behind it, deeper strokes running out behind, combed along its length as a brush leaves it, no corner anywhere, to a point. Nothing see-through.
// It lies over the foe; where he himself is nearer to the eye it is not laid (`before`). No longer than the thing went: what one sees is what hits.
import { Px } from '../../engine/px';
import { tones } from './gladiator_paint';
import type { Cam } from './gladiator_paint';
import type { GfPosed } from './gladiator_bones';
import { poseAt } from './gladiator_keys';
import type { Move } from './gladiator_keys';
import { CROWD } from './gladiator_crowd';
import { add, mul } from '../skeleton';
import type { V3 } from '../skeleton';

/** The darkest first: the Brawler's own five. */
export const WIND = tones('#163a72', '#1b86ac', '#45cfdc', '#aef4f0', '#f6fffb');
const chance = (a: number, b = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x: number, a = 0, b = 1): number => Math.max(a, Math.min(b, x));

/** One stroke: the thing's way from picture `from` to `to`; `life`, how many pictures the last of it hangs; `broad`, dots across where it is newest; `mid`, how far its middle lies in from the thing's end (0.5: astride the way). */
export interface Stroke { from: number; to: number; life: number; broad: number; of: (p: GfPosed) => { out: V3; in: V3 }; mid?: number; longest?: number; round?: number; seed?: number; /** it runs so many pictures behind the thing (the net: its stroke ends before the mesh) */ behind?: number }
const blade = (which: number) => (p: GfPosed): { out: V3; in: V3 } => { const w = p.swords[Math.min(which, p.swords.length - 1)]; return { out: add(w.tip, mul(w.way, 1)), in: w.guard }; };
const face = (p: GfPosed): { out: V3; in: V3 } => { const h = p.shield as NonNullable<GfPosed['shield']>; return { out: add(h.c, mul(h.n, 3)), in: h.c }; };
const tail = (p: GfPosed): { out: V3; in: V3 } => { const n = p.arena?.[0]; if (n?.what !== 'net') throw new Error('no net'); const c = Array.from({ length: 8 }, (_, i) => n.of(0.92, (i * Math.PI) / 4)).reduce((a, q) => add(a, mul(q, 1 / 8)), [0, 0, 0] as V3); return { out: c, in: n.of(0, 0) }; };
const ball = (p: GfPosed): { out: V3; in: V3 } => { const n = p.arena?.[0]; if (n?.what !== 'chain') throw new Error('no chain'); return { out: n.line[n.line.length - 1], in: n.line[Math.floor(n.line.length * 0.5)] }; };
/** Move by move, its first picture with anything on the air and how many. */
export const SWEEPS: Record<string, { from: number; n: number; all: readonly Stroke[] }> = {
  tap1: { from: 7, n: 6, all: [{ from: 6.9, to: 8.6, life: 4.2, broad: 17, mid: 0.5, longest: 84, of: blade(0) }] },
  tap2: { from: 6, n: 8, all: [{ from: 5.2, to: 10, life: 4, broad: 27, of: blade(0) }] },
  tap3: { from: 6, n: 7, all: [{ from: 5.2, to: 8.4, life: 4.2, broad: 32, mid: 0.5, of: face }] },
  tap4: { from: 6, n: 8, all: [{ from: 5.2, to: 9, life: 4.6, broad: 21, mid: 0.5, of: blade(0) }] },
  two_tap1: { from: 7, n: 5, all: [{ from: 6.9, to: 8.6, life: 3.6, broad: 17, mid: 0.5, longest: 84, of: blade(0) }] },
  two_tap2: { from: 6, n: 7, all: [{ from: 5.2, to: 9.6, life: 3.6, broad: 25, of: blade(1), seed: 3 }] },
  two_tap3: { from: 6, n: 7, all: [{ from: 5.2, to: 9.8, life: 3.4, broad: 22, of: blade(1), seed: 3 }, { from: 5.2, to: 9.8, life: 3.4, broad: 22, of: blade(0) }] },
  two_tap4: { from: 6, n: 8, all: [{ from: 5.2, to: 9, life: 4.6, broad: 17, mid: 0.5, of: blade(0) }, { from: 5.2, to: 9, life: 4.6, broad: 17, mid: 0.5, of: blade(1), seed: 3 }] },
  ...Object.fromEntries(['', 'two_'].flatMap((w) => [
    [`${w}hold_net`, { from: 12, n: 10, all: [{ from: 10.5, to: 18, life: 3, broad: 24, longest: 150, behind: 0.9, of: tail }] }],
    [`${w}hold_chain`, { from: 16, n: 10, all: [{ from: 15.6, to: 21.4, life: 4, broad: 34, longest: 620, round: 250, of: ball }] }],
  ])),
};

type P3 = [number, number, number];
/** The way it went, as the picture sees it: evenly told, its corners drawn round, the newest last; what lies before a turning back is left out. */
function wayOf(m: Move, k: Stroke, T: number, cam: Cam): P3[] {
  const raw: P3[] = [], n = Math.max(8, Math.ceil((T - k.from) * 16)), seen = (t: number): P3 => { const p = k.of(poseAt(m, t)).out, q = cam.at(p); return [q[0], q[1], cam.near(p)]; };
  for (let i = 0; i <= n; i++) { const q = seen(k.from + ((T - k.from) * i) / n), l = raw[raw.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.4) raw.push(q); }
  const back: P3[] = [raw[raw.length - 1]]; let need = 2;
  for (let i = raw.length - 1; i > 0; i--) { let p = raw[i]; const q = raw[i - 1]; for (;;) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < need) { need -= d; break; } const u = need / d; p = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]; back.push(p); need = 2; } }
  if (back.length < 5) return [];
  let pts = back.slice(0, Math.ceil((k.longest ?? 130) / 2));
  for (let r = 0; r < 40; r++) pts = pts.map((p, i) => (i === 0 || i === pts.length - 1 ? p : [0, 1, 2].map((c) => (pts[i - 1][c] + 2 * p[c] + pts[i + 1][c]) / 4) as P3));
  const dir = (i: number): number => Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]), gap = (x: number, y: number): number => { let d = x - y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  let sum = 0, end = pts.length;
  for (let i = 1; i < pts.length - 1; i++) { sum += gap(dir(i), dir(i - 1)); const near = i >= 4 ? Math.abs(gap(dir(i), dir(i - 4))) : 0; if (Math.abs(sum) > ((k.round ?? 285) * Math.PI) / 180 || near > 1.5) { end = Math.max(5, i - 1); break; } }
  return pts.slice(0, end).reverse();
}
/** (its lanes, the outer edge first: from, to across it; how pale; how far back from the weapon it runs, of its whole length) */
const LANES: readonly (readonly [number, number, number, number])[] = [[0, 0.2, 0.45, 1], [0.2, 0.44, 0.95, 1], [0.44, 0.52, 0.05, 0.78], [0.52, 0.71, 0.35, 0.93], [0.71, 0.78, -0.6, 0.55], [0.78, 1.001, -0.4, 0.8]];

/** ONE STROKE OF THE BRUSH along `pts` (dots, the newest last). `gone`: how much of its tail is gone; `late`: how old it is, 0 to 1; `mid`: where the way runs across it. */
export function brush(px: Px, pts: readonly P3[], o: { wide: number; mid: number; gone: number; late: number; sign: number; own: number; seed: number; before: Float32Array | null }): void {
  const W = px.w, H = px.h, N = pts.length, { wide, mid, gone, late, sign } = o;
  const nor = pts.map((_, i) => { const p = pts[Math.max(0, i - 2)], q = pts[Math.min(N - 1, i + 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  const broad = (u: number): number => { const q = clamp((u - gone) / (1 - gone)), end = clamp(((1 - u) * (N - 1) * 2 + 1.5) / (wide * 0.7)); return wide * q ** 0.72 * Math.sqrt(1 - (1 - end) ** 2); };
  // (dot by dot: the nearest place along the way, how far across it; the younger over the older)
  const U = new Float32Array(W * H).fill(-1), V = new Float32Array(W * H), Z = new Float32Array(W * H);
  for (let i = 0; i < N - 1; i++) for (let q = 0; q < 3; q++) {
    const s = (i + q / 3) / (N - 1), w = broad(s), j = q / 3, p = pts[i], r = pts[i + 1], x = p[0] + (r[0] - p[0]) * j, y = p[1] + (r[1] - p[1]) * j, z = p[2] + (r[2] - p[2]) * j, nx = (nor[i][0] + (nor[i + 1][0] - nor[i][0]) * j) * sign, ny = (nor[i][1] + (nor[i + 1][1] - nor[i][1]) * j) * sign;
    if (s <= gone || w < 0.6) continue;
    for (let v = 0; v <= w; v += 0.34) { const X = Math.round(x + nx * (v - mid * w)), Y = Math.round(y + ny * (v - mid * w)); if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; const k = Y * W + X; if (U[k] > s) continue; U[k] = s; V[k] = v / w; Z[k] = z; }
  }
  for (let k = 0; k < W * H; k++) {
    if (U[k] < 0 || (o.before && o.before[k] > Z[k] + 1.5)) continue;
    const u = (U[k] - gone) / (1 - gone), li = Math.max(0, LANES.findIndex(([v0, v1]) => V[k] >= v0 && V[k] < v1)), [v0, v1, pale, long] = LANES[li], off = Math.abs((2 * (V[k] - v0)) / (v1 - v0) - 1), own = chance(li, o.seed + o.own);
    // (every lane, and every tone in it, runs out to a point, no two at the same place)
    if (1 - u > long - 0.07 * own - 0.1 * off) continue;
    const t = WIND[Math.round(clamp(1.45 + 2.7 * u ** 1.2 + pale - 1.2 * late - 0.5 * off * off + 0.3 * (own - 0.5), 0, 4))];
    px.d[k * 4] = t[0]; px.d[k * 4 + 1] = t[1]; px.d[k * 4 + 2] = t[2]; px.d[k * 4 + 3] = 255;
  }
}
/** The strokes of move `name` in its picture `f`. */
export function sweepsOf(name: string, f: number, cam: Cam, before: Float32Array | null): Px {
  const px = new Px(cam.w, cam.h), m = CROWD[name];
  for (const k of SWEEPS[name]?.all ?? []) {
    const T = Math.min(f, k.to) - (k.behind ?? 0), late = Math.max(0, f - k.to) / k.life;
    if (T <= k.from || late >= 1) continue;
    const pts = wayOf(m, k, T, cam), N = pts.length;
    if (N < 5) continue;
    const e = k.of(poseAt(m, T)), a0 = cam.at(e.out), b0 = cam.at(e.in), way = (i: number): readonly [number, number] => { const p = pts[Math.max(0, i - 2)], q = pts[Math.min(N - 1, i + 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
    // (to which side its inner edge lies: inside the bend; on a straight way toward his hand)
    let bend = 0;
    for (let i = 3; i < N - 3; i++) { const p = way(i - 3), q = way(i + 3); bend += p[0] * q[1] - p[1] * q[0]; }
    const l = way(N - 1), sign = Math.abs(bend) > 0.35 ? Math.sign(bend) : Math.sign(-l[1] * (b0[0] - a0[0]) + l[0] * (b0[1] - a0[1])) || 1;
    brush(px, pts, { wide: k.broad * (1 - 0.4 * late) * clamp(0.4 + (N * 2) / 60), mid: k.mid ?? 0.16, gone: clamp(late) ** 1.25 * 0.88, late, sign, own: Math.round(k.to), seed: k.seed ?? 0, before });
  }
  return px;
}
