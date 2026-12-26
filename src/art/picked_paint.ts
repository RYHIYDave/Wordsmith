// THE PAINTING OF A FIGURE AS HE PICKED IT (the brief of 24 December; first of the Drowned, drowned_picked.ts): October's own solids, at October's own poses, made
// into real surfaces (a robe with its folds, a hood with its opening), then painted dot by dot: what lies there, how the one hard light from the upper left
// meets it, what stands in that light, how hollow it is; seven tones a stuff out of the floor's own inks; the seam of deep indigo. A byte a dot.
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Stage } from './skin';
import { partForms } from './parting';

export type RGB = readonly [number, number, number];
export type Inks = Record<string, readonly RGB[]>;
export type Entry4 = readonly [number, number, number, number];
/** The list of colours: 0 nothing, 1 and 2 the enemy's edge, then seven a stuff (as mountain_two.gd reads them). */
export function listOf(inks: Inks): { pal: Entry4[]; ink: (s: string, tone: number) => number; names: string[] } {
  const names = Object.keys(inks), at = new Map(names.map((n, i) => [n, 3 + i * 7]));
  return { names, pal: [[0, 0, 0, 0], [255, 79, 138, 110], [255, 79, 138, 110], ...names.flatMap((n) => inks[n].map((c): Entry4 => [c[0], c[1], c[2], 255]))], ink: (s, tone) => (at.get(s) as number) + Math.max(0, Math.min(6, Math.floor(tone))) };
}
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const c01 = (v: number): number => Math.max(0, Math.min(1, v));
export const step = (a: number, b: number, v: number): number => { const k = c01((v - a) / (b - a)); return k * k * (3 - 2 * k); };
export const h3 = (x: number, y: number, z: number): number => { let v = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
export function noise(x: number, y: number, z: number): number {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t: number): number => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), l = (a: number, b: number, k: number): number => a + (b - a) * k;
  return l(l(l(h3(X, Y, Z), h3(X + 1, Y, Z), u), l(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v), l(l(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), l(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v), w) - 0.5;
}
export const fbm = (x: number, y: number, z: number): number => noise(x, y, z) + 0.5 * noise(x * 2.1 + 7, y * 2.1 + 3, z * 2.1 + 11);

/** Where a ray met it: the point, the way its skin faces (toward the eye), its own two places on its surface, whether its inside is seen. */
export interface Dot { p: V3; n: V3; u: number; v: number; inside: boolean; x: number; y: number }
/** What lies there: its stuff, how much lighter or darker its own drawing makes it (tones), its own light (1: the light does not matter), wet. Null: nothing (a hole). */
export type Look = { s: string; o: number; own?: number; wet?: number; /** Laid in few hard steps, as heavy cloth is. */ hard?: boolean; /** Along a ridge: a thin wet light where the light falls on it. */ streak?: boolean; /** Fog: no seam in it, no edge round it. */ soft?: boolean } | null;
interface Surface { name: string; piece: string; P: V3[]; N: V3[]; U: [number, number][]; T: [number, number, number][]; look: (d: Dot) => Look; hides: boolean; dots?: readonly Given[] }
/** A dot of a body another tool has shaped (a sculpt): where on the picture, where on the body, how its skin faces, what lies there, whether light reaches it. */
export interface Given { x: number; y: number; p: V3; n: V3; look: Look; lit: boolean }

export class Figure {
  readonly parts: Surface[] = [];
  /** A surface out of a grid of points, `nu` round and `nv` along (round: closed). `hides`: it throws a shadow; `turned`: it runs the other way, its outside is what else were its inside. */
  grid(name: string, piece: string, nu: number, nv: number, at: (u: number, v: number) => V3, look: (d: Dot) => Look, closed = true, hides = true, turned = false): void {
    const P: V3[] = [], U: [number, number][] = [], T: [number, number, number][] = [], N: V3[] = [], w = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(at(closed && i === nu ? 0 : i / nu, j / nv)); U.push([i / nu, j / nv]); }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const l = closed ? (i + nu - 1) % nu : Math.max(0, i - 1), r = closed ? (i + 1) % nu : Math.min(nu, i + 1);
      const n = norm(cross(sub(P[j * w + r], P[j * w + l]), sub(P[Math.min(nv, j + 1) * w + i], P[Math.max(0, j - 1) * w + i])), [0, 0, 1]);
      N.push(turned ? mul(n, -1) : n);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * w + i; T.push([k, k + 1, k + w + 1], [k, k + w + 1, k + w]); }
    this.parts.push({ name, piece, P, N, U, T, look, hides });
  }
  /** A part given dot by dot. */
  given(name: string, piece: string, dots: readonly Given[]): void { this.parts.push({ name, piece, P: [], N: [], U: [], T: [], look: () => null, hides: false, dots }); }
  /** A ball by its three half lengths; `out` how far a place of it stands out or in (1 as it is). */
  ball(name: string, piece: string, c: V3, ax: readonly [V3, V3, V3], look: (d: Dot) => Look, out: (q: V3) => number = () => 1, fine = 1): void {
    const s = Math.sign(dot(cross(ax[0], ax[1]), ax[2])) || 1;
    this.grid(name, piece, Math.round(18 * fine), Math.round(12 * fine), (u, v) => { const a = u * 2 * Math.PI * s, b = (0.5 - v) * Math.PI * 0.998, q: V3 = [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)], k = out(q); return add(c, add(mul(ax[0], q[0] * k), add(mul(ax[1], q[1] * k), mul(ax[2], q[2] * k)))); }, look, true, true, true);
  }
  /** A limb along points, its radius at each; round ends. */
  limb(name: string, piece: string, pts: readonly V3[], r: readonly number[], look: (d: Dot) => Look, ref: V3 = [0, 0, 1], sides = 10): void {
    const C: V3[] = [], R: number[] = [], n = pts.length;
    const d0 = norm(sub(pts[0], pts[1]), [0, 0, 1]), d1 = norm(sub(pts[n - 1], pts[n - 2]), [0, 0, 1]);
    for (const [k, q] of [[1, 0.02], [0.8, 0.6]] as const) { C.push(add(pts[0], mul(d0, r[0] * k))); R.push(r[0] * q); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 3; j++) { const k = j / 3; C.push(add(pts[i], mul(sub(pts[i + 1], pts[i]), k))); R.push(r[i] + (r[i + 1] - r[i]) * k); }
    C.push(pts[n - 1]); R.push(r[n - 1]);
    for (const [k, q] of [[0.8, 0.6], [1, 0.02]] as const) { C.push(add(pts[n - 1], mul(d1, r[n - 1] * k))); R.push(r[n - 1] * q); }
    const m = C.length - 1;
    const F = C.map((_, i) => { const t = norm(sub(C[Math.min(m, i + 1)], C[Math.max(0, i - 1)]), [0, 0, 1]), x = norm(sub(ref, mul(t, dot(ref, t))), [1, 0, 0]); return [x, cross(t, x)] as const; });
    this.grid(name, piece, sides, m, (u, v) => { const i = Math.round(v * m), a = u * 2 * Math.PI; return add(C[i], add(mul(F[i][0], Math.cos(a) * R[i]), mul(F[i][1], Math.sin(a) * R[i]))); }, look);
  }
}

export interface Painted { w: number; h: number; ax: number; ay: number; d: Uint8Array; z: Float32Array; name: (string | null)[]; at: (p: V3) => readonly [number, number]; near: (p: V3) => number }
/** The way the one light comes from, as a figure on `st` has it. */
export const lightOf = (st: Stage): V3 => norm([0, 1, 2].map((i) => st.back[i][0] * -0.66 + st.back[i][1] * -0.6 + st.back[i][2] * 0.45) as unknown as V3);
export interface Light { /** Its own fires: what they light, warm. */ fires?: { p: V3; r: number; k: number }[]; /** What of it is under this height is not seen (rising, sinking). */ floor?: number; rim: boolean; /** The list of colours the numbers stand in: given, forms part by light and shade and no seam is laid (parting.ts; 26 December 2026). */ colours?: readonly Entry4[] }

/** ALL OF IT, seen from the stage's side, lit and painted. */
export function paintFigure(F: Figure, st: Stage, size: { w: number; h: number; ax: number; ay: number }, ink: (s: string, tone: number) => number, seamOf: number, L0: Light): Painted {
  const { w, h } = size, N = w * h, zb = new Float32Array(N).fill(-Infinity), who = new Int16Array(N).fill(-1), looks: Look[] = new Array(N).fill(null), nrm: V3[] = new Array(N), pos: V3[] = new Array(N), dim = new Uint8Array(N);
  const back = (v: V3): V3 => norm([0, 1, 2].map((i) => st.back[i][0] * v[0] + st.back[i][1] * v[1] + st.back[i][2] * v[2]) as unknown as V3);
  const E = back([0, 0, 1]), L = back([-0.66, -0.6, 0.45]), half = norm(add(L, E));
  const fill = (A: readonly number[], B: readonly number[], C: readonly number[], W: number, H: number, dotAt: (x: number, y: number, a: number, b: number, c: number) => void): void => {
    const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
    if (Math.abs(den) < 1e-9) return;
    for (let y = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)); y <= Math.min(H - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5)); y++) for (let x = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)); x <= Math.min(W - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5)); x++) {
      const a = ((B[1] - C[1]) * (x + 0.5 - C[0]) + (C[0] - B[0]) * (y + 0.5 - C[1])) / den, b = ((C[1] - A[1]) * (x + 0.5 - C[0]) + (A[0] - C[0]) * (y + 0.5 - C[1])) / den, c = 1 - a - b;
      if (a >= -1e-6 && b >= -1e-6 && c >= -1e-6) dotAt(x, y, a, b, c);
    }
  };
  const mixv = (A: V3, B: V3, C: V3, a: number, b: number, c: number): V3 => [A[0] * a + B[0] * b + C[0] * c, A[1] * a + B[1] * b + C[1] * c, A[2] * a + B[2] * b + C[2] * c];
  F.parts.forEach((s, m) => {
    for (const g of s.dots ?? []) { const at = g.y * w + g.x, z = st.near(g.p); if (!g.look || g.x < 0 || g.y < 0 || g.x >= w || g.y >= h || z <= zb[at]) continue; zb[at] = z; who[at] = m; looks[at] = g.look; nrm[at] = g.n; pos[at] = g.p; dim[at] = g.lit ? 0 : 1; }
    const Q = s.P.map((p) => { const q = st.at(p); return [q[0], q[1], st.near(p)]; });
    for (const [i, j, k] of s.T) fill(Q[i], Q[j], Q[k], w, h, (x, y, a, b, c) => {
      const z = Q[i][2] * a + Q[j][2] * b + Q[k][2] * c, at = y * w + x;
      if (z <= zb[at]) return;
      const p = mixv(s.P[i], s.P[j], s.P[k], a, b, c);
      if (L0.floor !== undefined && p[2] < L0.floor) return;
      let n = norm(mixv(s.N[i], s.N[j], s.N[k], a, b, c), [0, 0, 1]);
      const inside = dot(n, E) < 0;
      if (inside) n = mul(n, -1);
      const l = s.look({ p, n, u: s.U[i][0] * a + s.U[j][0] * b + s.U[k][0] * c, v: s.U[i][1] * a + s.U[j][1] * b + s.U[k][1] * c, inside, x, y });
      if (!l) return;
      zb[at] = z; who[at] = m; looks[at] = l; nrm[at] = n; pos[at] = p; dim[at] = 0;
    });
  });
  // WHAT STANDS IN THE LIGHT: the same surfaces as the light sees them
  const SW = 220, X = norm(cross([0, 0, 1], L)), Y = cross(L, X), K = 1.35, sm = new Float32Array(SW * SW).fill(-Infinity), toL = (p: V3): [number, number, number] => [dot(p, X) * K + SW / 2, dot(sub(p, [0, 0, 26]), Y) * K + SW / 2, dot(p, L)];
  for (const s of F.parts) if (s.hides) { const Q = s.P.map(toL); for (const [i, j, k] of s.T) fill(Q[i], Q[j], Q[k], SW, SW, (x, y, a, b, c) => { const at = y * SW + x, z = Q[i][2] * a + Q[j][2] * b + Q[k][2] * c; if (z > sm[at] && s.look({ p: mixv(s.P[i], s.P[j], s.P[k], a, b, c), n: L, u: s.U[i][0] * a + s.U[j][0] * b + s.U[k][0] * c, v: s.U[i][1] * a + s.U[j][1] * b + s.U[k][1] * c, inside: false, x: -9, y: -9 })) sm[at] = z; }); }
  const t = new Float32Array(N), shine = new Float32Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x;
    if (who[k] < 0) continue;
    const n = nrm[k], q = toL(add(pos[k], mul(n, 0.5)));
    let lit = dim[k] ? 0 : Math.max(0, dot(n, L));
    if (lit > 0) { const X0 = Math.round(q[0] - 0.5), Y0 = Math.round(q[1] - 0.5); if (X0 >= 0 && Y0 >= 0 && X0 < SW && Y0 < SW && sm[Y0 * SW + X0] > q[2] + 1.0) lit = 0; }
    // (how hollow: what stands up round it nearer the eye)
    let ao = 0, m = 0;
    for (const [r, g] of [[2, 1], [4, 0.9], [7, 0.6]] as const) for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + r, X1 = Math.round(x + Math.cos(a) * r), Y1 = Math.round(y + Math.sin(a) * r); if (X1 < 0 || Y1 < 0 || X1 >= w || Y1 >= h) continue; const dz = zb[Y1 * w + X1] - zb[k]; m += g; if (dz > 0.3) ao += g * c01(dz / (r * 0.9)) * (dz > r * 3.5 ? 0.45 : 1); }
    const open = 1 - Math.min(1, (1.5 * ao) / m);
    let fire = 0;
    for (const f of L0.fires ?? []) { const to = sub(f.p, pos[k]), d = Math.hypot(...to); fire += (f.k * Math.max(0, dot(n, to) / d) * f.r * f.r) / (d * d + f.r * f.r); }
    t[k] = 0.6 + 4.5 * lit * (0.5 + 0.5 * open) + 1.35 * open + 0.45 * Math.max(0, n[2]) * open + fire;
    shine[k] = lit > 0 ? Math.max(0, dot(n, half)) : 0;
  }
  // (smoothed within each part: clean patches)
  const out = new Uint8Array(N), g3 = [0.25, 0.5, 0.25];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x;
    if (who[k] < 0) continue;
    const l = looks[k] as NonNullable<Look>, me = F.parts[who[k]];
    let a = 0, b = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X1 = x + i, Y1 = y + j, q = Y1 * w + X1; if (X1 < 0 || Y1 < 0 || X1 >= w || Y1 >= h || who[q] < 0 || F.parts[who[q]].piece !== me.piece || Math.abs(zb[q] - zb[k]) > 3) continue; const e = g3[i + 1] * g3[j + 1]; a += e * t[q]; b += e; }
    let T = a / b;
    if (l.hard) T = T < 1.5 ? 0.8 : T < 2.6 ? 1.9 : T < 3.9 ? 3.05 : T < 5.4 ? 4.05 : 4.9;
    // THE SEAM: where another piece stands before it
    let seam = false;
    for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) { const X1 = x + i, Y1 = y + j, q = Y1 * w + X1; if (X1 < 0 || Y1 < 0 || X1 >= w || Y1 >= h || who[q] < 0) continue; const dz = zb[q] - zb[k]; if (F.parts[who[q]].piece !== me.piece ? dz > 0.9 : dz > 5) seam = true; }
    if (l.soft || L0.colours) seam = false;
    out[k] = seam && !l.own ? seamOf : l.own ? ink(l.s, l.o) : ink(l.s, Math.max(0, T + l.o * (0.35 + 0.11 * T)));
    if (!seam && l.streak && T > 2.9) out[k] = ink('wet', T > 4 ? 1.5 : 0.5);
    // (wet: small broken lights, never one smooth patch)
    if (!seam && l.wet && shine[k] > 1 - 0.05 * l.wet && fbm(pos[k][0] * 0.9, pos[k][1] * 0.9, pos[k][2] * 0.9) > 0.2) out[k] = ink('wet', 1.5 + 2 * l.wet);
  }
  const body = out.slice();
  // (round all of it the seam, and outside that the enemy's edge)
  const ring = (from: Uint8Array, c: number): void => { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; if (!out[k] && (from[k - 1] || from[k + 1] || from[k - w] || from[k + w])) out[k] = c; } };
  // (what is fog has no edge: only what is whole)
  for (let k = 0; k < N; k++) if (looks[k]?.soft) body[k] = 0;
  if (L0.colours) {
    const own = Array.from(who), first = new Int16Array(N), tone = new Int8Array(N);
    for (let k = 0; k < N; k++) if (own[k] >= 0) { first[k] = 3 + Math.floor((out[k] - 3) / 7) * 7; tone[k] = out[k] - first[k]; }
    partForms({ w, h, d: out, own, near: zb, first, tone, colours: L0.colours, apart: (e, q) => { const dz = zb[e] - zb[q]; return F.parts[who[e]].piece !== F.parts[who[q]].piece ? dz > 0.9 : dz > 5; }, air: (q) => !!looks[q]?.soft, kept: (q) => !!looks[q]?.own });
    for (let k = 0; k < N; k++) if (who[k] < 0 && out[k]) body[k] = out[k];
    if (L0.rim) ring(body, 1);
  } else ring(body, seamOf);
  if (L0.rim && !L0.colours) { for (let k = 0; k < N; k++) if (out[k] === seamOf && who[k] < 0) body[k] = seamOf; ring(body, 1); }
  return { w, h, ax: size.ax, ay: size.ay, d: out, z: zb, name: Array.from(who, (m) => (m < 0 ? null : F.parts[m].name)), at: (p) => { const q = st.at(p); return [q[0], q[1]]; }, near: st.near };
}
