// THE OASIS TOWN'S MONSTERS (the desert's third floor): WHAT THEIR FOUR PAINTERS SHARE beside the dunes' own kit (desert_kit.ts): their
// stuffs, and FIRE IN TORN TONGUES, smoke and scraps of them, laid on a sculpted figure with its own depth (what is nearer hides them).
//
// THE GROUND THEY STAND ON is blue stone at dusk with the lamps' peach on it: a cool middle tone. So the imps and the lizards are black
// with their fire on them, the guards warm brass and oxblood, the camel pale straw.
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Drawn } from '../dev/sculpt';
import { Fig, hash } from './desert_kit';
import type { Seg } from './desert_kit';
import type { Prim } from '../dev/sculpt';

/** SOOT AND CRUST: black with a violet edge to its light, so that it is seen on dark stone. */
export const SOOT: Ramp = ['#0b060e', '#1a0f1c', '#2e1e2c', '#4c3644', '#7c5e66'];
/** FIRE, from its torn rim to its heart: the enemy's pink, the embers' orange, gold. */
export const FIRE = ['#8a1444', '#e2374a', '#ff7a2c', '#ffb83c', '#ffe884', '#fffbe0'] as const;
export const EMBER: Ramp = ['#6a1030', '#c02a3a', '#ff6a2a', '#ffb040', '#ffe88a'];
export const COAL: Ramp = ['#14080e', '#2a121a', '#4a2024', '#74342c', '#a85038'];
export const BRASSY: Ramp = ['#2e160c', '#6a3a14', '#b0741f', '#e8b43c', '#fff09a'];
export const IRON: Ramp = ['#14121e', '#2c2a3c', '#4e4e64', '#82849a', '#c4c8d4'];
export const OXBLOOD: Ramp = ['#24060e', '#4c0e18', '#861c24', '#c03a32', '#e8705a'];
export const WOOD: Ramp = ['#1c0e10', '#3c2018', '#6a3e24', '#9c6838', '#cc9c5c'];

const rgb = (c: string): [number, number, number] => { const v = parseInt(c.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
/** A soft noise in the picture, 0 to 1. */
export function grain(x: number, y: number, s: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const f = (v: number): number => v * v * (3 - 2 * v);
  const u = f(x - i);
  const v = f(y - j);
  return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v;
}
/** One tongue: from a point of the figure, `way` it goes in the picture (dots, its whole length), so wide at its foot. */
export interface Tongue { at: V3; way: readonly [number, number]; w: number; bend?: number; seed?: number }
/** TONGUES OF FIRE as one body of flame: each its own length and bend, their edges torn, notches of dark between them, scraps torn off
 *  their ends. `t`: seconds. `near`: how much nearer the eye than its root it counts (so that hair lies over a brow). `heat` 1 as a rule. */
export function fire(d: Drawn, g: Fig, all: readonly Tongue[], t: number, o: { near?: number; heat?: number; seed?: number } = {}): void {
  const W = d.px.w;
  const H = d.px.h;
  const field = new Float32Array(W * H);
  const deep = new Float32Array(W * H).fill(-Infinity);
  const heat = o.heat ?? 1;
  all.forEach((T, n) => {
    const q = g.W(T.at);
    const [x0, y0] = d.st.at(q);
    const z = d.st.near(q) + (o.near ?? 0);
    const s = (T.seed ?? n) + (o.seed ?? 0) * 17;
    const L = Math.hypot(T.way[0], T.way[1]) * (0.88 + 0.24 * grain(t * 7, s, 3));
    if (L < 2) return;
    const ux = T.way[0] / Math.hypot(T.way[0], T.way[1]);
    const uy = T.way[1] / Math.hypot(T.way[0], T.way[1]);
    const R = L + T.w * 2 + 6;
    const bend = (T.bend ?? 0.16) * L;
    for (let y = Math.max(0, Math.floor(y0 - R)); y <= Math.min(H - 1, y0 + R); y++) for (let x = Math.max(0, Math.floor(x0 - R)); x <= Math.min(W - 1, x0 + R); x++) {
      const dx = x - x0;
      const dy = y - y0;
      const a = (dx * ux + dy * uy) / L;
      if (a < -0.25 || a > 1.25) continue;
      const k = Math.max(0, a);
      // (its spine: an S that runs up it; it does not leave its root)
      const sp = Math.sin(k * 4.2 - t * 13 + s * 2.1) * bend * k + Math.sin(s * 5.3) * bend * 1.3 * k * k;
      const across = -dx * uy + dy * ux - sp;
      const torn = (grain(x * 0.33 + s * 9, y * 0.33 + t * 22, 5) - 0.5) * (2.2 + T.w * 0.35) * (0.35 + k);
      // (a foot, a belly low down, a long point: and one side straighter than the other)
      const wide = T.w * (a < 0 ? Math.sqrt(Math.max(0, 1 - ((a * L) / (T.w * 1.1)) ** 2)) * 0.8 : (0.8 + 1.1 * k) * (1 - k) ** 1.15 * (1 + 0.25 * Math.sin(k * 9 + s))) + torn;
      if (wide <= 0.4 || a > 1) {
        // (a scrap torn off its end)
        const b = Math.abs(a - 1.12 - 0.08 * Math.sin(t * 9 + s)) * L;
        if (hash(s, Math.floor(t * 8), 6) < 0.55 && b + Math.abs(across) * 1.7 < 1.4 + T.w * 0.22) { const i = y * W + x; if (field[i] < 0.3) { field[i] = 0.3; deep[i] = Math.max(deep[i], z); } }
        continue;
      }
      const v = (1 - Math.abs(across) / wide) * (1.12 - 0.72 * k) * heat;
      if (v <= 0) continue;
      const i = y * W + x;
      if (v > field[i]) field[i] = v;
      if (z > deep[i]) deep[i] = z;
    }
  });
  for (let i = 0; i < W * H; i++) {
    const v = field[i];
    if (v <= 0 || d.z[i] > deep[i]) continue;
    const c = rgb(FIRE[v < 0.1 ? 0 : v < 0.24 ? 1 : v < 0.44 ? 2 : v < 0.64 ? 3 : v < 0.86 ? 4 : 5]);
    d.px.d.set([c[0], c[1], c[2], 255], i * 4);
  }
}
/** SMOKE that comes out of it: the same torn tongues, thin, dark and never quite closed (dots left out as they thin). */
export function smoke(d: Drawn, g: Fig, all: readonly Tongue[], t: number, colours: readonly [string, string, string], near = 0): void {
  const W = d.px.w;
  const H = d.px.h;
  const C = colours.map(rgb);
  all.forEach((T, n) => {
    const q = g.W(T.at);
    const [x0, y0] = d.st.at(q);
    const z = d.st.near(q) + near;
    const s = T.seed ?? n;
    const L = Math.hypot(T.way[0], T.way[1]);
    const ux = T.way[0] / L;
    const uy = T.way[1] / L;
    for (let y = Math.max(0, Math.floor(y0 - L * 1.3)); y <= Math.min(H - 1, y0 + L * 1.3); y++) for (let x = Math.max(0, Math.floor(x0 - L * 1.3)); x <= Math.min(W - 1, x0 + L * 1.3); x++) {
      const i = y * W + x;
      if (d.z[i] > z) continue;
      const k = ((x - x0) * ux + (y - y0) * uy) / L;
      if (k < 0 || k > 1) continue;
      const sp = Math.sin(k * 5 - t * 4 + s * 2.1) * L * 0.17 * k;
      const across = Math.abs(-(x - x0) * uy + (y - y0) * ux - sp);
      const wide = T.w * (0.5 + 1.3 * k) * (1 - k) ** 0.6 + (grain(x * 0.28 + s, y * 0.28 + t * 6, 8) - 0.5) * T.w * 1.5;
      if (across > wide) continue;
      if (k > 0.5 && ((x >> 1) + (y >> 1)) % 2 === 0 && k > 0.72) continue;
      const c = C[across > wide * 0.72 ? 0 : k < 0.35 ? 1 : 2];
      d.px.d.set([c[0], c[1], c[2], Math.round(235 - 110 * k)], i * 4);
    }
  });
}
/** A torn tongue's way in the picture for a way in its own lengths. */
export function wayOf(d: Drawn, g: Fig, at: V3, by: V3): [number, number] {
  const a = d.st.at(g.W(at));
  const b = d.st.at(g.W(add(at, by)));
  return [b[0] - a[0], b[1] - a[1]];
}
/** ALL OF IT A SIZE UP (`k`), its solids' own thickness with it: set before the first solid, and `thicken` before it is drawn. */
export const sized = (k: number): Seg => ({ to: (q) => mul(q, k), way: (v) => mul(v, k), back: (p) => mul(p, 1 / k) });
export function thicken(g: Fig, k: number): void {
  for (const q of g.sc.prims) {
    const w = q as unknown as Record<string, number>;
    for (const n of ['ra', 'rb', 'thick', 'round', 'blend']) if (w[n]) w[n] *= k;
  }
}
/** A loose end of cloth from `root`, blown along `way`, rippling (as the raiders' are). */
export function loose(g: Fig, m: number, piece: string, root: V3, way: V3, long: number, wide: number, across: V3, wave: number, torn: number, ph = 0): void {
  const pts: V3[] = [];
  const w: number[] = [];
  const up = norm(cross(way, across), [0, 0, 1]);
  for (let j = 0; j < 7; j++) {
    const k = j / 6;
    pts.push(add(add(root, mul(way, long * k)), add(mul(up, Math.sin(k * 6 + ph) * wave * k), [0, 0, -k * k * long * 0.16])));
    w.push(wide * (0.65 + 0.5 * k));
  }
  g.strip(m, piece, pts, w, across, 0.5, torn, 'loose');
}
/** A PART OF A FIGURE MOVED BY ITSELF after it was built (its solids from `from` on, up to `till`): fallen off, rolling. In its own lengths; `moved`
 *  keeps which way back, so that what is painted on it stays on it. */
export function apart(g: Fig, from: number, till: number, s: Seg, moved: Map<Prim, Seg>): void {
  const P = (p: V3): V3 => g.W(s.to(g.own({ p } as never)));
  for (const q of g.sc.prims.slice(from, till)) {
    const w = q as unknown as Record<string, unknown>;
    const c0 = (w.c ?? w.a) as V3;
    const V = (v: V3): V3 => sub(P(add(c0, v)), P(c0));
    if (w.axes) w.axes = (w.axes as V3[]).map(V);
    const was: Record<string, V3> = {};
    for (const k of ['a', 'b', 'c']) if (w[k]) was[k] = P(w[k] as V3);
    Object.assign(w, was);
    moved.set(q, s);
  }
}
/** DUST AND GRIT thrown up: broken dots along each tongue's way, thick at its root, scattering, falling as it goes (never a cloud with an edge). */
export function grit(d: Drawn, g: Fig, all: readonly Tongue[], colours: readonly string[], much: number): void {
  const C = colours.map(rgb);
  all.forEach((T, n) => {
    const q = g.W(T.at);
    const [x0, y0] = d.st.at(q);
    const z = d.st.near(q);
    const m = Math.round(T.w * 7 * much);
    for (let i = 0; i < m; i++) {
      const k = hash(i, n, 41) ** 1.4;
      const off = (hash(i, n, 42) - 0.5) * T.w * (1 + k * 4);
      const L = Math.hypot(T.way[0], T.way[1]) || 1;
      const x = Math.round(x0 + T.way[0] * k * 1.2 - (T.way[1] / L) * off);
      const y = Math.round(y0 + T.way[1] * k * 1.2 + (T.way[0] / L) * off * 0.6 - Math.sin(k * 3) * 5);
      const size = k < 0.35 && i % 3 ? 2 : 1;
      const c = C[Math.floor(hash(i, n, 43) * C.length)];
      for (let b = 0; b < size; b++) for (let a = 0; a < size; a++) {
        const X = x + a;
        const Y = y + b;
        if (X < 1 || Y < 1 || X >= d.px.w - 1 || Y >= d.px.h - 1 || d.z[Y * d.px.w + X] > z) continue;
        d.px.d.set([c[0], c[1], c[2], 255], (Y * d.px.w + X) * 4);
      }
    }
  });
}
