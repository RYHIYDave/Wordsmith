// THE GIANT RAT KING'S SKIN: how what he is made of is painted (src/art/ratking_fight.ts says what is where). Made to the salt worm's bar:
//   ONE LIGHT, from the upper left, obeyed by the whole of him first and by each rat second (a rat's planes are turned by the great body's own);
//   HE THROWS HIS SHADOW ON HIMSELF, with an edge (his head's on his chest): seen from the light, what is hidden is dark;
//   SEVEN TONES A MATERIAL, the colour turning as it darkens, to violet and indigo; four coats, in patches as a pack has them;
//   A RAT IS A RAT: back, rump, head, ears, tail, flat pieces with edges, lying as fur lies; hardly any ink: the gaps between them are only dark.
// One dot of it to a picture pixel, no smoothing. Lengths the world's (39.19 to a tile), x, y on the floor, z up, seen as his cistern is seen.
import { Px } from '../engine/px';
import type { Bit } from './new_mobs3';
import { stage } from './skin';
import type { V3 } from './skeleton';
import { VIEW, add, cross, dot, mul, norm, sub } from './ratking_parts';

export type Ramp7 = readonly string[];
export const COATS: Ramp7[] = [
  ['#0f0c20', '#19142e', '#28203c', '#3b304a', '#554758', '#7c6a70', '#ab9a92'], // black
  ['#180e26', '#2a1732', '#442639', '#643a3c', '#875343', '#ab7654', '#d4a57c'], // chestnut
  ['#1b132b', '#33253e', '#524050', '#77615c', '#a1886e', '#cab089', '#eedcb0'], // dun
  ['#261c38', '#423454', '#69566e', '#968286', '#c2aea0', '#e4d4ba', '#fbf2dc'], // cream
];
export const FLESH: Ramp7 = ['#1e102a', '#3a1d3c', '#5f344a', '#8c565a', '#b98274', '#dcae98', '#f8dac2'];
export const IVORY: Ramp7 = ['#3a2a4c', '#665170', '#9a8690', '#c9b6a2', '#e9dab6', '#f9f0d4', '#fffcf0'];
export const MOUTH: Ramp7 = ['#14050f', '#2c0818', '#4e0c20', '#7c1428', '#a82430', '#cf4640', '#ec7c62'];
const CORDS: Ramp7 = ['#08070f', '#100e1c', '#1a1628', '#282236', '#3a3148', '#54485c', '#7a6a78'];
export const EARS: Ramp7 = ['#1c0d24', '#371932', '#5a2a3e', '#83464a', '#ad6e60', '#cf987e', '#eec4a4'];

const st = stage(VIEW, 0, 0, { w: 2, h: 2 });
const O = st.at([0, 0, 0]), ON = st.near([0, 0, 0]);
const BX = [st.at([1, 0, 0]), st.at([0, 1, 0]), st.at([0, 0, 1])];
const BN = [st.near([1, 0, 0]) - ON, st.near([0, 1, 0]) - ON, st.near([0, 0, 1]) - ON];
/** To the right of the screen along the floor; along the floor toward the eye. */
const RIGHT = norm([BX[0][0] - O[0], BX[1][0] - O[0], 0]);
const TOWARD: V3 = [RIGHT[1], -RIGHT[0], 0];
export const LIGHT: V3 = norm(add(add(mul(RIGHT, -0.6), mul(TOWARD, 0.34)), [0, 0, 0.76]));
const LX = norm(cross([0, 0, 1], LIGHT)), LY = cross(LIGHT, LX);

export interface Vtx { p: V3; n: V3; ao: number }
/** How the great body answers under a rat: its own way out, and how much of the light goes by it. */
export interface Lie { n: V3; k: number }
interface Glow { p: V3; r: number; c: V3; k: number }

export class Skin {
  readonly st = st;
  private T: number[] = [];
  private mats: { r: Ramp7; lit: boolean }[] = [];
  private of = new Map<Ramp7, number>();
  private glows: Glow[] = [];
  private spots: { p: V3; c: string; r: number }[] = [];
  /** (what is painted by its own light alone from here on: `lift`, tones up or down for all that follows) */
  lift = 0;
  constructor(readonly w: number, readonly h: number, readonly ax: number, readonly ay: number, readonly D = 1) {}
  private mat(r: Ramp7, lit = true): number {
    const was = this.of.get(r);
    if (was !== undefined) return was;
    this.mats.push({ r, lit });
    this.of.set(r, this.mats.length - 1);
    return this.mats.length - 1;
  }
  tri(a: Vtx, b: Vtx, c: Vtx, r: Ramp7, lit = true): void {
    const m = this.mat(r, lit);
    for (const v of [a, b, c]) this.T.push(v.p[0], v.p[1], v.p[2], v.n[0], v.n[1], v.n[2], v.ao + this.lift);
    this.T.push(m);
  }
  quad(a: Vtx, b: Vtx, c: Vtx, d: Vtx, r: Ramp7, lit = true): void { this.tri(a, b, c, r, lit); this.tri(a, c, d, r, lit); }
  /** A tapered round rod, `n` flat sides. */
  rod(a: V3, b: V3, ra: number, rb: number, r: Ramp7, lit = true, ao = 0, n = 7, lie?: Lie): void {
    const t = norm(sub(b, a));
    const x = norm(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), y = cross(t, x);
    const at = (p: V3, q: number, i: number): Vtx => { const w = (i / n) * Math.PI * 2; const o = add(mul(x, Math.cos(w)), mul(y, Math.sin(w))); return { p: add(p, mul(o, q)), n: lie ? norm(add(mul(lie.n, lie.k), mul(o, 1 - lie.k))) : o, ao }; };
    for (let i = 0; i < n; i++) this.quad(at(a, ra, i), at(b, rb, i), at(b, rb, i + 1), at(a, ra, i + 1), r, lit);
    if (rb > 0.8) for (let i = 1; i < n - 1; i++) { const f = (j: number): Vtx => ({ ...at(b, rb, j), n: t }); this.tri(f(0), f(i), f(i + 1), r, lit); }
    if (ra > 0.8) for (let i = 1; i < n - 1; i++) { const f = (j: number): Vtx => ({ ...at(a, ra, j), n: mul(t, -1) }); this.tri(f(0), f(i), f(i + 1), r, lit); }
  }
  /** A ball drawn out along three ways; `skin` its colour by where on it and how lit, or one ramp. */
  ball(c: V3, ax: readonly V3[], r: Ramp7 | ((u: V3) => Ramp7), lit = true, ao = 0, fine = 1): void {
    const R = Math.max(...ax.map((v) => Math.hypot(...v)));
    const N = Math.max(5, Math.min(22, Math.round((4 + R * 0.7) * fine))), M = Math.max(3, N >> 1);
    const inv = ax.map((v) => mul(v, 1 / (dot(v, v) || 1)));
    const at = (i: number, j: number): Vtx & { u: V3 } => {
      const a = (i / N) * Math.PI * 2, b = (j / M) * Math.PI - Math.PI / 2;
      const u: V3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
      return { p: add(c, add(add(mul(ax[0], u[0]), mul(ax[1], u[1])), mul(ax[2], u[2]))), n: norm(add(add(mul(inv[0], u[0]), mul(inv[1], u[1])), mul(inv[2], u[2]))), ao, u };
    };
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const [p, q, s, t] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const m = typeof r === 'function' ? r(norm([p.u[0] + s.u[0], p.u[1] + s.u[1], p.u[2] + s.u[2]])) : r;
      if (j > 0) this.tri(p, q, s, m, lit);
      if (j < M - 1) this.tri(p, s, t, m, lit);
    }
  }
  /** What the older painters hand over (rods, balls, threads), painted in this light. `by`: their pieces' materials here. */
  bits(bits: Bit[], by: (piece: string) => { r?: Ramp7; lit?: boolean } | null = pieceOf, ao = 0): void {
    for (const b of bits) {
      const s = b.shape;
      const own = by(b.piece);
      if (s.k === 'rod') this.rod(s.a, s.b, s.ra, s.rb, own?.r ?? seven(s.ramp), own?.lit ?? true, ao, s.ra > 5 ? 10 : 6);
      else if (s.k === 'ball') {
        const sk = s.skin;
        this.ball(s.c, s.ax, own?.r ?? (typeof sk === 'function' ? (u: V3) => skinned(sk as (u: V3, t: number) => string | null, u) : seven(sk)), own?.lit ?? true, ao);
      } else if (s.k === 'thread') this.rod(s.a, s.b, 0.45, 0.3, own?.r ?? FLESH, true, ao, 3);
    }
  }
  /** A bright dot that is seen if what is there is no more than `r` nearer the eye. */
  /** Where a point falls in the picture, and how near the eye it is. */
  project(p: V3): V3 {
    const g = (k: 0 | 1): number => (BX[0][k] - O[k]) * p[0] + (BX[1][k] - O[k]) * p[1] + (BX[2][k] - O[k]) * p[2];
    return [g(0) * this.D + this.ax, g(1) * this.D + this.ay, (BN[0] * p[0] + BN[1] * p[1] + BN[2] * p[2]) * this.D];
  }
  private Z: Float32Array | null = null;
  /** (once painted) how much nearer the eye than `p` is what is seen there: below 0, `p` is before it; far below, nothing is there. */
  over(p: V3): number {
    const [x, y, z] = this.project(p);
    const X = Math.floor(x), Y = Math.floor(y);
    return X < 0 || Y < 0 || X >= this.w || Y >= this.h ? -1e9 : this.Z![Y * this.w + X] - z;
  }
  spot(p: V3, c: string, r = 2.5): void { this.spots.push({ p, c, r }); }
  glow(p: V3, r: number, c: V3, k: number): void { this.glows.push({ p, r, c, k }); }

  /** Painted: `rim`, a line of so dark a colour round him (null: none). */
  done(rim: string | null): Px {
    const { w, h, D } = this;
    const T = this.T, S = 22, n = T.length / S;
    const Z = new Float32Array(w * h).fill(-1e9), M = new Int16Array(w * h).fill(-1), N = new Float32Array(w * h * 4);
    // --- as the light sees him ---
    let lx0 = 1e9, lx1 = -1e9, ly0 = 1e9, ly1 = -1e9;
    const lp = new Float32Array(n * 9);
    for (let t = 0; t < n; t++) for (let v = 0; v < 3; v++) {
      const o = t * S + v * 7, x = T[o], y = T[o + 1], z = T[o + 2];
      const a = (x * LX[0] + y * LX[1] + z * LX[2]) * D, b = (x * LY[0] + y * LY[1] + z * LY[2]) * D;
      lp[t * 9 + v * 3] = a; lp[t * 9 + v * 3 + 1] = b; lp[t * 9 + v * 3 + 2] = (x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]) * D;
      lx0 = Math.min(lx0, a); lx1 = Math.max(lx1, a); ly0 = Math.min(ly0, b); ly1 = Math.max(ly1, b);
    }
    const lw = Math.max(1, Math.ceil(lx1 - lx0) + 3), lh = Math.max(1, Math.ceil(ly1 - ly0) + 3);
    const LZ = new Float32Array(lw * lh).fill(-1e9);
    const fill = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, W: number, H: number, f: (i: number, u: number, v: number, q: number) => void): void => {
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(area) < 1e-9) return;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const X = x + 0.5, Y = y + 0.5;
        const u = ((bx - X) * (cy - Y) - (by - Y) * (cx - X)) / area, v = ((cx - X) * (ay - Y) - (cy - Y) * (ax - X)) / area, q = 1 - u - v;
        if (u < -1e-6 || v < -1e-6 || q < -1e-6) continue;
        f(y * W + x, u, v, q);
      }
    };
    for (let t = 0; t < n; t++) {
      if (!this.mats[T[t * S + 21]].lit) continue;
      const o = t * 9;
      fill(lp[o] - lx0 + 1, lp[o + 1] - ly0 + 1, lp[o + 3] - lx0 + 1, lp[o + 4] - ly0 + 1, lp[o + 6] - lx0 + 1, lp[o + 7] - ly0 + 1, lw, lh, (i, u, v, q) => { const z = u * lp[o + 2] + v * lp[o + 5] + q * lp[o + 8]; if (z > LZ[i]) LZ[i] = z; });
    }
    // --- as the eye does ---
    const px = (x: number, y: number, z: number): [number, number, number] => [(BX[0][0] - O[0]) * x * D + (BX[1][0] - O[0]) * y * D + (BX[2][0] - O[0]) * z * D + this.ax, (BX[0][1] - O[1]) * x * D + (BX[1][1] - O[1]) * y * D + (BX[2][1] - O[1]) * z * D + this.ay, (BN[0] * x + BN[1] * y + BN[2] * z) * D];
    const P = new Float32Array(w * h * 3);
    for (let t = 0; t < n; t++) {
      const o = t * S;
      const a = px(T[o], T[o + 1], T[o + 2]), b = px(T[o + 7], T[o + 8], T[o + 9]), c = px(T[o + 14], T[o + 15], T[o + 16]);
      fill(a[0], a[1], b[0], b[1], c[0], c[1], w, h, (i, u, v, q) => {
        const z = u * a[2] + v * b[2] + q * c[2];
        if (z <= Z[i]) return;
        Z[i] = z; M[i] = T[o + 21];
        for (let k = 0; k < 4; k++) N[i * 4 + k] = u * T[o + 3 + k] + v * T[o + 10 + k] + q * T[o + 17 + k];
        for (let k = 0; k < 3; k++) P[i * 3 + k] = u * T[o + k] + v * T[o + 7 + k] + q * T[o + 14 + k];
      });
    }
    this.Z = Z;
    const out = new Px(w, h);
    const d = out.d;
    const rgb = this.mats.map((m) => m.r.map((c) => { const v = parseInt(c.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }));
    for (let i = 0; i < w * h; i++) {
      const m = M[i];
      if (m < 0) continue;
      const R = rgb[m];
      let tone: number;
      const n0 = [N[i * 4], N[i * 4 + 1], N[i * 4 + 2]];
      const nl = Math.hypot(n0[0], n0[1], n0[2]) || 1;
      const x = i % w, y = (i / w) | 0;
      if (this.mats[m].lit) {
        const lam = (n0[0] * LIGHT[0] + n0[1] * LIGHT[1] + n0[2] * LIGHT[2]) / nl;
        const p0 = P[i * 3], p1 = P[i * 3 + 1], p2 = P[i * 3 + 2];
        const a = Math.floor((p0 * LX[0] + p1 * LX[1] + p2 * LX[2]) * D - lx0 + 1), b = Math.floor((p0 * LY[0] + p1 * LY[1] + p2 * LY[2]) * D - ly0 + 1);
        const deep = a >= 0 && b >= 0 && a < lw && b < lh ? LZ[b * lw + a] - (p0 * LIGHT[0] + p1 * LIGHT[1] + p2 * LIGHT[2]) * D : 0;
        const hid = deep > 7 * D;
        const sky = 0.5 + (0.5 * n0[2]) / nl;
        tone = hid || lam <= 0 ? 0.35 + 1.55 * sky : 1.0 + 0.6 * sky + 4.9 * lam ** 0.85;
        // (low on him, near the floor, less of it comes)
        tone -= Math.max(0, 1 - p2 / 26) * 0.7;
        tone += N[i * 4 + 3];
        // (the edge of him that is to the light)
        const ul = x > 0 && y > 0 ? M[i - w - 1] : -1, up = y > 0 ? M[i - w] : -1, lf = x > 0 ? M[i - 1] : -1;
        if (ul < 0 && (up < 0 || lf < 0) && lam > -0.1) tone += 1.3;
      } else tone = 3.2 + 3 * Math.max(0, (n0[0] * LIGHT[0] + n0[1] * LIGHT[1] + n0[2] * LIGHT[2]) / nl);
      const C = R[Math.max(0, Math.min(R.length - 1, Math.floor((tone * R.length) / 7)))];
      let [r, g, bl] = C;
      if (this.mats[m].lit) for (const G of this.glows) {
        const v = [G.p[0] - P[i * 3], G.p[1] - P[i * 3 + 1], G.p[2] - P[i * 3 + 2]];
        const l = Math.hypot(v[0], v[1], v[2]) || 1;
        if (l > G.r) continue;
        const face = Math.max(0, (v[0] * n0[0] + v[1] * n0[1] + v[2] * n0[2]) / (l * nl));
        const q = Math.round((1 - l / G.r) * (0.25 + 0.75 * face) * G.k * 4) / 4;
        r += G.c[0] * q * (0.35 + r / 255); g += G.c[1] * q * (0.35 + g / 255); bl += G.c[2] * q * (0.35 + bl / 255);
      }
      d[i * 4] = Math.min(255, r); d[i * 4 + 1] = Math.min(255, g); d[i * 4 + 2] = Math.min(255, bl); d[i * 4 + 3] = 255;
    }
    for (const s of this.spots) {
      const [x, y, z] = px(...s.p);
      const X = Math.floor(x), Y = Math.floor(y);
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const i = Y * w + X;
      if (M[i] < 0 || Z[i] > z + s.r) continue;
      const v = parseInt(s.c.slice(1), 16);
      d[i * 4] = v >> 16; d[i * 4 + 1] = (v >> 8) & 255; d[i * 4 + 2] = v & 255;
    }
    if (rim) {
      const v = parseInt(rim.slice(1), 16);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (M[i] >= 0) continue;
        if ((x > 0 && M[i - 1] >= 0) || (x < w - 1 && M[i + 1] >= 0) || (y > 0 && M[i - w] >= 0) || (y < h - 1 && M[i + w] >= 0)) { d[i * 4] = v >> 16; d[i * 4 + 1] = (v >> 8) & 255; d[i * 4 + 2] = v & 255; d[i * 4 + 3] = 255; }
      }
    }
    return out;
  }
}
const sevens = new Map<string, Ramp7>();
/** An older ramp of five, as it is. */
const seven = (r: readonly string[]): Ramp7 => { const k = r.join(); let v = sevens.get(k); if (!v) sevens.set(k, (v = [...r])); return v; };
const skins = new Map<string, Ramp7>();
const skinned = (sk: (u: V3, t: number) => string | null, u: V3): Ramp7 => { const r = [0, 1, 2, 3, 4].map((t) => sk(u, t) ?? '#0f0c20'); const k = r.join(); let v = skins.get(k); if (!v) skins.set(k, (v = r)); return v; };
/** What his own pieces are made of. */
export function pieceOf(piece: string): { r?: Ramp7; lit?: boolean } | null {
  switch (piece) {
    case 'tail': return { r: FLESH };
    case 'tooth': return { r: IVORY };
    case 'maw': return { r: MOUTH };
    case 'ear': return { r: EARS };
    case 'nose': return { r: FLESH };
    case 'cord': return { r: CORDS };
    case 'coat': return { r: COATS[0] };
    default: return null;
  }
}

// --- A RAT ---
/** Along it from its rump to its nose: how far, how broad, how high (its length 16.5 with its head, no tail). */
const LOFT: readonly (readonly [number, number, number])[] = [[-9.6, 0.5, 0.8], [-7.6, 2.1, 2.2], [-4, 3.0, 3.1], [0, 2.7, 2.9], [2.8, 1.9, 2.3], [4.4, 2.3, 2.8], [6.2, 1.6, 1.9], [9.6, 0.4, 0.5]];
export interface RatLie { c: V3; f: V3; u: V3; s: number; coat: Ramp7; lie: Lie; tail: V3[]; ears: boolean; eye: boolean; whole?: boolean; ao?: number; turn?: number }
export function ratInto(k: Skin, R: RatLie): void {
  const f = norm(R.f);
  const u = norm(sub(R.u, mul(f, dot(R.u, f))));
  const l = cross(u, f);
  const s = R.s;
  const from = R.whole ? -Math.PI * 0.35 : 0, to = R.whole ? Math.PI * 1.35 : Math.PI, A = R.whole ? 7 : 5;
  // (its head turned out of its line: `turn`, a share of its breadth to its left)
  const bend = (x: number): number => (x > 2.4 ? ((x - 2.4) / 6.2) ** 1.3 * (R.turn ?? 0) * 6 : 0);
  const at = (i: number, j: number): Vtx => {
    const [x, w, h] = LOFT[i];
    const a = from + ((to - from) * j) / A;
    const o = add(mul(l, Math.cos(a)), mul(u, Math.sin(a)));
    const p = add(add(R.c, mul(f, x * s)), add(mul(l, (Math.cos(a) * w + bend(x)) * s), mul(u, (Math.sin(a) * h - (x > 4 ? (x - 4) * 0.16 : 0)) * s)));
    const slope = i === 0 ? -0.8 : i >= LOFT.length - 2 ? 0.45 : i === 1 ? -0.35 : 0;
    return { p, n: norm(add(mul(R.lie.n, R.lie.k), mul(norm(add(o, mul(f, slope))), 1 - R.lie.k))), ao: (R.ao ?? 0) - 1.7 * (1 - Math.max(0, Math.sin(a))) ** 1.6 - (i <= 1 ? 0.5 : 0) + (i === 0 ? -1.2 : i === 2 ? 0.35 : i === 4 ? -0.9 : i === 5 ? 0.7 : i === 6 ? 0.4 : 0) };
  };
  for (let i = 0; i < LOFT.length - 1; i++) for (let j = 0; j < A; j++) k.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), R.coat);
  const h = (x: number, y: number, z: number): V3 => add(add(R.c, mul(f, x * s)), add(mul(l, (y + bend(x)) * s), mul(u, z * s)));
  if (R.ears) for (const sd of [1, -1]) {
    const n = norm(add(mul(R.lie.n, 0.4), add(mul(f, 0.5), mul(u, 0.4))));
    const v = (x: number, y: number, z: number, ao: number): Vtx => ({ p: h(x, y, z), n, ao });
    k.quad(v(4.0, sd * 1.0, 2.2, -0.2), v(3.6, sd * 3.2, 2.4, 0.6), v(3.0, sd * 3.3, 4.6, 1.3), v(3.4, sd * 1.2, 4.6, 0.6), EARS);
  }
  if (R.eye) for (const sd of [1, -1]) k.spot(h(6.2, sd * 1.35, 1.7), sd === 1 ? '#fff0a0' : '#ffb070', 3 * s);
  for (let i = 0; i < R.tail.length - 1; i++) { const q = i / (R.tail.length - 1); k.rod(R.tail[i], R.tail[i + 1], (1.05 - 0.6 * q) * s, (1.05 - 0.6 * (q + 1 / (R.tail.length - 1))) * s, FLESH, true, (R.ao ?? 0) - 0.9, 4, { n: R.lie.n, k: R.lie.k * 0.8 }); }
}
