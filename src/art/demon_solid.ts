// THE PAINTER UNDER THE DEMON PAINTED ANEW (art/demon_anew.ts): a heap of flat pieces (art/solid_anew.ts `Heap`) painted by TWO lights, and
// told as ONE BYTE A DOT: which colour of a list. The list may be another: the same picture with his ring burning hotter, with other talons on.
//   - from above and the left, the one cold light every hero has: seven tones a stuff, the figure's own shadow on itself with a sharp edge;
//   - FROM BELOW, HIS OWN FIRE: on every plane that looks down at it, in four steps with edges, the stronger the nearer the floor. The faintest
//     step is a colour of its own that is the bare stuff's while his fire is low, and lights up as his ring grows (`HOT`).
// Every colour in the list is a colour used for nothing else, so that a finished picture (effects laid over it and all) can be read back.
import { Px, rgba } from '../engine/px';
import { edge } from './kit';
import { FRIEND_RIM } from './hero3_knight';
import type { Stage } from './skin';
import { SEEN } from './skin';
import type { V3 } from './skeleton';
import { Heap, LIGHT, mixRGB, tones } from './solid_anew';
import type { RGB, Tones } from './solid_anew';

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** The fire on the floor round him, as the eye sees the way to it: down the picture, a little toward the eye (it burns before him too). */
export const FIRE_WAY: V3 = norm([0.12, 0.9, 0.42]);
const FIRE: Tones = tones('#0a3c54', '#0f6880', '#1eaec4', '#86ecea');
const FIRE_HOT: Tones = tones('#0f6880', '#20b8cc', '#6ae6e8', '#dcffff');

/** THE LIST: each colour, as it is with his ring at its least (`LOW`) and at its widest (`HOT`). */
export const LOW: RGB[] = [];
export const HOT: RGB[] = [];
export const NAMES: string[] = [];
const taken = new Set<number>();
const add1 = (name: string, low: RGB, hot: RGB): number => {
  // (each its own: a step aside in blue where another has it)
  let c: RGB = low;
  for (let k = 1; taken.has((c[0] << 16) | (c[1] << 8) | c[2]); k++) c = [low[0], Math.min(255, low[1] + (k >> 3)), low[2] > 127 ? low[2] - (k & 7) : low[2] + (k & 7)];
  taken.add((c[0] << 16) | (c[1] << 8) | c[2]);
  LOW.push(c); HOT.push(hot); NAMES.push(name);
  return LOW.length - 1;
};
/** A stuff's place in the list: its seven tones, then its three dark tones as the faintest fire finds them, then the fire's four steps on it. */
export interface Ink { at: number; rim: number; seam: number; dull: number; cracks: boolean }
export interface InkOf { tint?: RGB; by?: number; rim?: number; seam?: number; dull?: number; cracks?: boolean }
/** Its fourteen colours: seven tones, the three dark ones as the faintest fire finds them, the fire's four steps on it; as they are low, and hot. */
export function fourteen(t: Tones, o: InkOf = {}): { low: RGB[]; hot: RGB[] } {
  const tint = o.tint ?? t[4], by = o.by ?? 0.22, dark = [0, 1, 2];
  return { low: [...t, ...dark.map((i) => mixRGB(t[i], FIRE[0], 0.12)), ...FIRE.map((c) => mixRGB(c, tint, by))], hot: [...t, ...dark.map((i) => mixRGB(FIRE_HOT[0], t[i], 0.35)), ...FIRE_HOT.map((c) => mixRGB(c, tint, by * 0.7))] };
}
export function ink(name: string, t: Tones, o: InkOf = {}): Ink {
  const at = LOW.length, c = fourteen(t, o);
  c.low.forEach((low, i) => add1(`${name}${i}`, low, c.hot[i]));
  return { at, rim: o.rim ?? 1, seam: o.seam ?? 0.16, dull: o.dull ?? 0, cracks: o.cracks ?? false };
}
/** What burns: five tones. */
export function burn(name: string, low: Tones, hot: Tones): number {
  const at = LOW.length;
  low.forEach((c, i) => add1(`${name}${i}`, c, hot[i]));
  return at;
}
export const GAP_INK = add1('gap', [15, 11, 34], [12, 24, 48]);
export const LINE_INK = add1('line', [16, 12, 36], [14, 20, 46]);
const at4 = (c: RGB): number => (c[0] << 16) | (c[1] << 8) | c[2];
/** Which of the list a colour is (-1: none of it). */
let where: Map<number, number> | null = null;
export function inkOf(r: number, g: number, b: number): number {
  if (!where) where = new Map(LOW.map((c, i) => [at4(c), i]));
  return where.get((r << 16) | (g << 8) | b) ?? -1;
}

/** What a dot is told a stuff's painter: its place along and round its part (0 to 1), and in the figure. */
export type Own = (u: number, v: number, p: V3, tag: number, lit: number) => number | null;
export interface Skin4 { ink: Ink | null; glow?: number; paint?: Own; thin?: boolean }

const G = 3;
export interface Painted4 { px: Px; z: Float32Array; stuff: Int32Array }
/**
 * PAINTED. `skins`: what each of the heap's stuffs is. `tall`: how high he stands (his fire's light is gone at the top of it); `low`: how strongly his
 * own fire lights him (1; 0 as he burns out). `form`: the whole of him as one body, lighter toward the light.
 */
export function paintTwoLights(h: Heap, skins: readonly Skin4[], st: Stage, turn: (p: V3) => V3, W: number, H: number, o: { tall: number; low: number; form: { c: V3; r: number; k: number }; big: number }): Painted4 {
  const n = h.part.length;
  const X = new Float32Array(n * 3), Y = new Float32Array(n * 3), Z = new Float32Array(n * 3);
  let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
  for (let i = 0; i < n * 3; i++) {
    const p = turn([h.P[i * 3], h.P[i * 3 + 1], h.P[i * 3 + 2]]), [x, y] = st.at(p);
    X[i] = x; Y[i] = y; Z[i] = st.near(p);
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const x0 = Math.max(0, Math.floor(bx0) - 1), y0 = Math.max(0, Math.floor(by0) - 1);
  const w = Math.min(W, Math.ceil(bx1) + 2) - x0, hh = Math.min(H, Math.ceil(by1) + 2) - y0;
  const zOut = new Float32Array(W * H).fill(-Infinity), stuffOut = new Int32Array(W * H).fill(-1), out = new Px(W, H);
  if (w <= 0 || hh <= 0) return { px: out, z: zOut, stuff: stuffOut };
  // --- the light's own view of him, and the fire's
  const raster = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, RW: number, RH: number, each: (k: number, u: number, v: number) => void): void => {
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-7) return;
    const xa = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), xb = Math.min(RW - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    const ya = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), yb = Math.min(RH - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const px = x + 0.5 - cx, py = y + 0.5 - cy;
      const u = ((by - cy) * px + (cx - bx) * py) / den, v = ((cy - ay) * px + (ax - cx) * py) / den;
      if (u < -1e-5 || v < -1e-5 || u + v > 1 + 1e-5) continue;
      each(y * RW + x, u, v);
    }
  };
  const shadowOf = (L: V3): ((q: V3, bias: number) => boolean) => {
    const lx = norm(cross(Math.abs(L[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], L)), ly = cross(L, lx), LG = 2;
    const LU = new Float32Array(n * 3), LV = new Float32Array(n * 3), LD = new Float32Array(n * 3);
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n * 3; i++) {
      const q: V3 = [X[i] / SEEN, Y[i] / SEEN, Z[i]];
      LU[i] = dot(q, lx); LV[i] = dot(q, ly); LD[i] = dot(q, L);
      u0 = Math.min(u0, LU[i]); u1 = Math.max(u1, LU[i]); v0 = Math.min(v0, LV[i]); v1 = Math.max(v1, LV[i]);
    }
    const SW = Math.ceil((u1 - u0) * LG) + 6, SH = Math.ceil((v1 - v0) * LG) + 6, sz = new Float32Array(SW * SH).fill(-1e9);
    for (let t = 0; t < n; t++) {
      const sk = skins[h.parts[h.part[t]].stuff];
      if (sk.glow !== undefined) continue;
      const a = t * 3, b = a + 1, c = a + 2;
      raster((LU[a] - u0) * LG + 3, (LV[a] - v0) * LG + 3, (LU[b] - u0) * LG + 3, (LV[b] - v0) * LG + 3, (LU[c] - u0) * LG + 3, (LV[c] - v0) * LG + 3, SW, SH, (k, u, v) => {
        const d = u * LD[a] + v * LD[b] + (1 - u - v) * LD[c];
        if (d > sz[k]) sz[k] = d;
      });
    }
    return (q, bias) => {
      const i = Math.floor((dot(q, lx) - u0) * LG + 3), j = Math.floor((dot(q, ly) - v0) * LG + 3);
      return i >= 0 && j >= 0 && i < SW && j < SH && sz[j * SW + i] > dot(q, L) + bias;
    };
  };
  const shaded = shadowOf(LIGHT), unfired = shadowOf(FIRE_WAY);
  // --- him, three dots to a pixel each way
  const FW = w * G, FH = hh * G, F = FW * FH;
  const fz = new Float32Array(F).fill(-1e9), ft = new Int32Array(F).fill(-1), fu = new Float32Array(F), fv = new Float32Array(F);
  for (let t = 0; t < n; t++) {
    const a = t * 3, b = a + 1, c = a + 2;
    raster((X[a] - x0) * G, (Y[a] - y0) * G, (X[b] - x0) * G, (Y[b] - y0) * G, (X[c] - x0) * G, (Y[c] - y0) * G, FW, FH, (k, u, v) => {
      const z = u * Z[a] + v * Z[b] + (1 - u - v) * Z[c];
      if (z > fz[k]) { fz[k] = z; ft[k] = t; fu[k] = u; fv[k] = v; }
    });
  }
  const N1 = w * hh, part = new Int32Array(N1).fill(-1), z1 = new Float32Array(N1).fill(-1e9), k1 = new Float32Array(N1), f1 = new Float32Array(N1), lit1 = new Float32Array(N1);
  const own1 = new Int32Array(N1).fill(-1);
  // (the way each piece faces, once: every piece is one plane)
  const NN: V3[] = new Array(n);
  const facing = (t: number): V3 => {
    let v = NN[t];
    if (v) return v;
    const i = t * 9, m = turn([h.N[i] + h.N[i + 3] + h.N[i + 6], h.N[i + 1] + h.N[i + 4] + h.N[i + 7], h.N[i + 2] + h.N[i + 5] + h.N[i + 8]]), z0 = turn([0, 0, 0]);
    const e = st.seen([m[0] - z0[0], m[1] - z0[1], m[2] - z0[2]]);
    v = norm([e[0] / SEEN, e[1] / SEEN, e[2]]);
    if (v[2] < 0) v = [-v[0], -v[1], -v[2]];
    return (NN[t] = v);
  };
  const votes = new Map<number, number>();
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    votes.clear();
    let full = 0;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const t = ft[(y * G + j) * FW + x * G + i];
      if (t < 0) continue;
      full++;
      // (thin things that must not break up count for more)
      votes.set(h.part[t], (votes.get(h.part[t]) ?? 0) + (skins[h.parts[h.part[t]].stuff].thin ? 1.7 : 1));
    }
    let best = -1, most = 0;
    for (const [p, c] of votes) if (c > most) { most = c; best = p; }
    if (best < 0 || (full < 4 && most < 4)) continue;
    // (one plane owns the dot: the piece most of it shows; its shadow is asked of every one of its places)
    let diff = 0, fire = 0, lit = 0, zz = 0, c = 0, bt = -1;
    const seen = new Map<number, number>();
    let q0 = -1;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const q = (y * G + j) * FW + x * G + i, t = ft[q];
      if (t < 0 || h.part[t] !== best) continue;
      const m = (seen.get(t) ?? 0) + 1;
      seen.set(t, m);
      if (bt < 0 || m > (seen.get(bt) as number)) { bt = t; q0 = q; }
    }
    const N = facing(bt), d = Math.max(0, dot(N, LIGHT)), fd = dot(N, FIRE_WAY);
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const q = (y * G + j) * FW + x * G + i, t = ft[q];
      if (t < 0 || h.part[t] !== best) continue;
      const qi: V3 = [(x0 + (x * G + i + 0.5) / G) / SEEN, (y0 + (y * G + j + 0.5) / G) / SEEN, fz[q]];
      const at: V3 = [qi[0] + N[0] * 0.55, qi[1] + N[1] * 0.55, qi[2] + N[2] * 0.55];
      const L = shaded(at, 0.5 + 0.7 * (1 - d)) ? 0 : 1;
      diff += d * L; lit += L;
      if (fd > 0) fire += fd * (unfired(at, 0.8 + 1.0 * (1 - fd)) ? 0.25 : 1);
      zz += fz[q]; c++;
    }
    const k = y * w + x;
    part[k] = best;
    z1[k] = zz / c;
    lit /= c;
    lit1[k] = lit;
    k1[k] = 0.1 + 0.84 * (diff / c) + 0.12 * (0.5 - 0.5 * N[1]) + (1 - lit) * 0.26 * (0.5 + 0.5 * dot(N, LIGHT));
    const u = fu[q0], v = fv[q0], r = 1 - u - v, a = bt * 9, b = bt * 6;
    const P: V3 = [h.P[a] * u + h.P[a + 3] * v + h.P[a + 6] * r, h.P[a + 1] * u + h.P[a + 4] * v + h.P[a + 7] * r, h.P[a + 2] * u + h.P[a + 5] * v + h.P[a + 8] * r];
    // (the nearer the floor the stronger)
    f1[k] = (fire / c) * o.low * Math.max(0.1, 1.12 - 0.86 * (P[2] / o.tall));
    const got = skins[h.parts[best].stuff].paint?.(h.U[b] * u + h.U[b + 2] * v + h.U[b + 4] * r, h.U[b + 1] * u + h.U[b + 3] * v + h.U[b + 5] * r, P, h.tag[bt], k1[k]);
    if (got !== null && got !== undefined) own1[k] = got;
  }
  // --- the painting
  const col = new Int32Array(N1).fill(-1), level = new Int32Array(N1).fill(-99), heart = st.at(turn(o.form.c));
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, p = part[k];
    if (p < 0) continue;
    const sk = skins[h.parts[p].stuff];
    if (own1[k] >= 0) { col[k] = own1[k]; continue; }
    if (sk.glow !== undefined) { col[k] = sk.glow + (k1[k] > 0.62 ? 4 : k1[k] > 0.42 ? 3 : k1[k] > 0.26 ? 2 : 1); continue; }
    const I = sk.ink as Ink;
    let v = k1[k] - I.dull, occ = 0;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 2 : 3, a = i * 0.7854, xx = x + Math.round(Math.cos(a) * r), yy = y + Math.round(Math.sin(a) * r);
      if (xx < 0 || yy < 0 || xx >= w || yy >= hh || part[yy * w + xx] < 0) continue;
      const dz = z1[yy * w + xx] - z1[k];
      if (dz > 1 && dz < 12) occ += 0.125;
    }
    v -= 0.2 * occ;
    v += o.form.k * Math.max(-1, Math.min(1, ((x + x0 - heart[0]) * LIGHT[0] + (y + y0 - heart[1]) * LIGHT[1]) / o.form.r));
    const nb = (dx: number, dy: number): number => (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= hh ? -1 : (y + dy) * w + x + dx);
    let rim = false, under = 0, gap = false, foot = false;
    for (const [dx, dy] of [[-1, 0], [0, -1], [1, 0], [0, 1]] as const) {
      const j = nb(dx, dy), toward = dx + dy < 0;
      if (toward && (j < 0 || part[j] < 0 || (part[j] !== p && z1[k] - z1[j] > 0.8))) rim = true;
      if (dy === 1 && (j < 0 || part[j] < 0 || (part[j] !== p && z1[k] - z1[j] > 2))) foot = true;
      if (j < 0 || part[j] < 0 || part[j] === p) continue;
      const dz = z1[j] - z1[k];
      if (toward ? dz > 0.3 : dz > 1.6) under = Math.max(under, toward ? 1 : 0.8);
      if (dz > 4.5 && (toward || lit1[k] < 0.5)) gap = true;
    }
    if (rim && lit1[k] > 0.4 && !under) v += I.rim / 6;
    v -= under * I.seam;
    if (gap) { col[k] = GAP_INK; continue; }
    const i = Math.max(0, Math.min(6, Math.round(v * 6)));
    // HIS FIRE FROM BELOW: a step where it is stronger there than the cold light is; along an edge that ends downward, a step more
    const f = f1[k] * (1 - 0.7 * occ) + (foot && f1[k] > 0.1 ? 0.12 : 0) - Math.max(0, v - 0.5) * 0.5;
    const s = f > 0.94 ? 3 : f > 0.74 ? 2 : f > 0.5 ? 1 : f > 0.3 ? 0 : -1;
    level[k] = s >= 0 ? 20 + s : i;
    col[k] = s >= 0 ? I.at + 10 + s : f > 0.14 && i < 3 ? I.at + 7 + i : I.at + i;
  }
  for (let pass = 0; pass < 2; pass++) {
    const was = level.slice(), had = col.slice();
    for (let y = 1; y < hh - 1; y++) for (let x = 1; x < w - 1; x++) {
      const k = y * w + x;
      if (was[k] === -99) continue;
      const js = [k - 1, k + 1, k - w, k + w].filter((j) => part[j] === part[k] && was[j] !== -99);
      if (js.length < 2 || js.some((j) => was[j] === was[k])) continue;
      const to = js.find((j) => js.filter((i) => was[i] === was[j]).length >= Math.max(2, js.length - 1));
      if (to !== undefined) { col[k] = had[to]; level[k] = was[to]; }
    }
  }
  // (a dark gap is a line or it is nothing: a dot of it alone takes its neighbour's colour)
  for (let y = 1; y < hh - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = y * w + x;
    if (col[k] !== GAP_INK) continue;
    let m = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && col[k + j * w + i] === GAP_INK) m++;
    if (m === 0) { const j = [k + 1, k + w, k - 1, k - w].find((q) => part[q] === part[k] && col[q] >= 0); if (j !== undefined) col[k] = col[j]; }
  }
  const put = (i: number, c: RGB): void => { out.d[i * 4] = c[0]; out.d[i * 4 + 1] = c[1]; out.d[i * 4 + 2] = c[2]; out.d[i * 4 + 3] = 255; };
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, i = (y + y0) * W + x + x0;
    if (col[k] < 0) continue;
    zOut[i] = z1[k]; stuffOut[i] = h.parts[part[k]].stuff;
    put(i, LOW[col[k]]);
  }
  // (a dark line outside him only on the side away from the light, as the Ranger's; then the friend's edge)
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) {
    const i = y * W + x;
    if (stuffOut[i] < 0 && ((stuffOut[i - 1] >= 0 && x > 0) || stuffOut[i - W] >= 0)) put(i, LOW[LINE_INK]);
  }
  edge(out, FRIEND_RIM);
  return { px: out, z: zOut, stuff: stuffOut };
}
void rgba;
