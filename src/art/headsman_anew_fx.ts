// THE HEADSMAN PAINTED ANEW: HIS STRIKES IN THE AIR AND WHERE THEY BITE. STEEL, NOT A BAND OF FIRE: the blade itself seen at two or three
// places of the way it has come, torn, thinner the further back, the enemy's pink only at its cutting side; and where it bites the floor, broken
// stone thrown and low torn dust in the ground's own colours. Painted after him, behind what of him is nearer; no edge round any of it.
import { Px } from '../engine/px';
import type { Drawn7 } from './anew_solid';
import { AXE2_LEN, BLADE_OUT, BLADE_TALL } from './headsman2';
import type { Stage } from './skin';
import { hash } from './kit';
import { HOT7 } from './headsman_anew';
import { add, len, lerp3, mul, sub } from './skeleton';
import type { V3 } from './skeleton';

export interface AxeAt { butt: V3; pt: V3; out: V3; hand: V3 }
type RGB = readonly [number, number, number];
const h2 = (c: string): RGB => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as unknown as RGB;
const STEELS = ['#f2f6ee', '#b8c6d4', '#8494b4', '#56608e', '#363c68'].map(h2);
const EDGES = ['#fff4f0', '#ffb0c0', '#ff4f8a', '#c0206a', '#7a1058'].map(h2);
// (the yard's own: its cobbles' pale lip, their lit and their shaded side; src/art/yard_anew.ts RAMPS. In the baked pictures: the same four places of his ink sheets. A step warmer than the stones: the night's light on him is bluer than the floor's)
const STONES = ['#b3b5a3', '#8a9289', '#607075', '#40515b'].map(h2);

const eyeOf = (a: AxeAt): V3 => add(a.butt, mul(a.pt, AXE2_LEN));
/** A place on the blade: `x` out from the haft, `y` along it (-1 to 1 of its height there). */
function onBlade(a: AxeAt, u: number, y: number): V3 {
  const ex = BLADE_OUT + 1.5 - 5 * y * y, x = 3 + (ex - 3) * u, h = 5.4 + (BLADE_TALL / 2 - 5.4) * u ** 1.55;
  return add(eyeOf(a), add(mul(a.out, x), mul(a.pt, 1.5 + y * h)));
}

/** `way(b)`: where the axe was `b` seconds ago; `span`: how far back it is looked for; `most`: how many of it are seen at once. */
export function strikeThrough(px: Px, dr: Drawn7, st: Stage, way: (b: number) => AxeAt, span: number, most: number, seed: number): void {
  const W = px.w, H = px.h, N = 40;
  const at = Array.from({ length: N + 1 }, (_, i) => way((span * i) / N));
  const tip = at.map((a) => onBlade(a, 1, 0));
  const gone = [0];
  for (let i = 1; i <= N; i++) gone.push(gone[i - 1] + len(sub(tip[i], tip[i - 1])));
  const all = gone[N];
  if (all < 14) return;
  const long = Math.min(all, 250);
  const find = (d: number): AxeAt => {
    let i = 1;
    while (i < N && gone[i] < d) i++;
    const k = Math.max(0, Math.min(1, (d - gone[i - 1]) / Math.max(1e-6, gone[i] - gone[i - 1]))), a = at[i - 1], b = at[i];
    return { butt: lerp3(a.butt, b.butt, k), pt: lerp3(a.pt, b.pt, k), out: lerp3(a.out, b.out, k), hand: lerp3(a.hand, b.hand, k) };
  };
  const z = new Float32Array(W * H).fill(-Infinity);
  const dot1 = (p: V3, c: RGB): void => {
    const [x, y] = st.at(p), X = Math.floor(x), Y = Math.floor(y);
    if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) return;
    const k = Y * W + X, d = st.near(p);
    if (d < z[k] || (dr.stuff[k] >= 0 && dr.z[k] > d - 0.5)) return;
    z[k] = d;
    const i = k * 4;
    px.d[i] = c[0]; px.d[i + 1] = c[1]; px.d[i + 2] = c[2]; px.d[i + 3] = 255;
  };
  // --- the torn air between: single long shreds the outer half of the blade has pulled after it, each its own length, none a band
  const strips = 19;
  for (let s = 0; s < strips; s++) {
    const y = -0.94 + (1.88 * s) / (strips - 1), h = hash(s, seed, 11);
    if (h < 0.22) continue;
    const u = 1 - 0.34 * hash(s, seed, 12) * (s % 3 ? 1 : 0.1), L = long * (0.22 + 0.6 * hash(s, seed, 13)), cut = hash(s, seed, 14);
    const n = Math.ceil(L * 1.6), fat = s % 3 === 1 ? 4 : s % 3 === 2 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const k = i / n;
      // (torn through once, and frayed at its end)
      if (Math.abs(k - 0.35 - cut * 0.4) < 0.05 + 0.05 * h || (k > 0.6 && hash(i >> 2, s, seed) < (k - 0.6) * 2.2)) continue;
      const a = find(k * L), c = u > 0.97 ? EDGES[Math.min(4, 1 + Math.floor(k * 4))] : STEELS[Math.min(4, 1 + Math.floor(k * 4.4))];
      for (let f = 0; f < (k < 0.5 ? fat : 1); f++) dot1(onBlade(a, u - f * 0.02, y + f * 0.02), c);
    }
  }
  // --- the blade itself, where it was: nearly whole at first, then torn to fewer and thinner pieces; always darker than the blade he holds
  const gap = Math.max(40, Math.min(70, all / (most + 0.4)));
  for (let g = most; g >= 1; g--) {
    const d = g * gap;
    if (d > all) continue;
    const a = find(d), age = (g - 1) / most;
    // (its tears: some wide, some thin, each beginning at its own depth from the eye out)
    const tear: number[] = [];
    for (let iy = 0, b = 0, left = 0; iy <= 72; iy++) { if (left-- <= 0) { b++; left = 1 + Math.floor(7 * hash(b, g + seed, 24) ** 1.6); } tear.push(b); }
    for (let iy = 0; iy <= 72; iy++) {
      const y = -1 + iy / 36, band = tear[iy], from = (hash(band, g, 22) < 0.35 + age ? 0.1 + 0.85 * age * hash(band, g, 25) + 0.3 * hash(band, g, 26) : 0.02);
      if (hash(band, g + seed * 7, 21) < 0.1 + age * 0.62) continue;
      for (let iu = 0; iu <= 48; iu++) {
        const u = iu / 48;
        if (u < from) continue;
        const c = u > 0.955 ? EDGES[Math.min(4, g + 1)] : u > 0.86 ? STEELS[Math.min(3, g)] : STEELS[Math.min(4, g + 1 + (u < 0.5 ? 1 : 0))];
        dot1(onBlade(a, u, y), c);
      }
    }
  }
}

/** WHERE IT BITES: `since` seconds after, at the floor point `p`, thrown on along `dir` (the way the blade was going): slabs' edges, splinters, low torn dust. */
export function biteAt(px: Px, dr: Drawn7, st: Stage, p: V3, dir: V3, since: number, big = 1): void {
  const W = px.w, H = px.h;
  const put = (x: number, y: number, c: RGB, near: number): void => {
    const X = Math.floor(x), Y = Math.floor(y);
    if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) return;
    const k = Y * W + X;
    if (dr.stuff[k] >= 0 && dr.z[k] > near) return;
    const i = k * 4;
    px.d[i] = c[0]; px.d[i + 1] = c[1]; px.d[i + 2] = c[2]; px.d[i + 3] = 255;
  };
  const k = since / 0.42;
  if (k >= 1) return;
  // dust: low, rolling out, ragged; lighter on top; gone in shreds
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + hash(i, 4, 83), r = (7 + 26 * big * hash(i, 5, 83)) * (1 - (1 - k) ** 2.4), sz = (3 + 5.5 * hash(i, 6, 83)) * big * (0.6 + 0.8 * Math.min(1, k * 2.4));
    const c: V3 = [p[0] + Math.cos(a) * r + dir[0] * 16 * k, p[1] + Math.sin(a) * r + dir[1] * 16 * k, 1 + sz * 0.45 + 3 * k], [x, y] = st.at(c), near = st.near(c);
    // (laid by itself, then behind what of him is nearer)
    const box = new Px(W, H);
    puff(box, x, y, sz, k, i);
    for (let yy = Math.max(1, Math.floor(y - sz - 2)); yy < Math.min(H - 1, y + sz + 2); yy++) for (let xx = Math.max(1, Math.floor(x - sz * 2)); xx < Math.min(W - 1, x + sz * 2); xx++) { const q = (yy * W + xx) * 4; if (box.d[q + 3]) put(xx, yy, [box.d[q], box.d[q + 1], box.d[q + 2]], near); }
  }
  // broken stone: flat pieces with a lit edge, turning as they fly
  for (let i = 0; i < 17; i++) {
    const a = hash(i, 1, 83) * Math.PI * 2, sp = (34 + 70 * hash(i, 2, 83)) * big, vz = (70 + 120 * hash(i, 3, 83)) * big, z = vz * since - 0.5 * 560 * since * since;
    if (z < 0) continue;
    const c: V3 = [p[0] + (Math.cos(a) * sp + dir[0] * 60) * since, p[1] + (Math.sin(a) * sp + dir[1] * 60) * since, z + 1], [x, y] = st.at(c), sz = i % 5 === 0 ? 4.4 * big : i % 2 ? 1.6 : 2.6, rot = a + since * 14 * (i % 2 ? 1 : -1);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) {
      const u = xx * ca + yy * sa, v = (-xx * sa + yy * ca) * 1.7;
      if (Math.abs(u) + Math.abs(v) * 0.8 > sz * 1.25 || Math.abs(u) > sz || Math.abs(v) > sz) continue;
      put(x + xx, y + yy, STONES[v < -sz * 0.2 ? 0 : v < sz * 0.4 ? 2 : 3], st.near(c));
    }
  }
}

// --- FIRE in torn tongues (art/fleshmancer_anew.ts `Flames`, that branch's; his own colours) ----------------------------------------------------
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
/** A bed the tongues are laid in: for each dot how hot (0 to 1). */
export class Flames {
  readonly v: Float32Array;
  constructor(readonly w: number, readonly h: number) { this.v = new Float32Array(w * h); }
  /**
   * A tongue through `pts` (the picture's dots), `wide` across at its thickest; hot along its middle, torn at its edges; its tip `tail` of its
   * length thin. `hot`: how white its root is.
   */
  tongue(pts: readonly (readonly [number, number])[], wide: number, hot: number, seed: number, grip = 0.12): void {
    const n = pts.length - 1;
    let L = 0;
    const at: number[] = [0];
    for (let i = 1; i <= n; i++) at.push((L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])));
    if (L < 1) return;
    const R = wide * 0.7 + 1.5;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = Math.max(0, Math.floor(y0 - R)); y <= Math.min(this.h - 1, Math.ceil(y1 + R)); y++) for (let x = Math.max(0, Math.floor(x0 - R)); x <= Math.min(this.w - 1, Math.ceil(x1 + R)); x++) {
      let best = 0;
      const px = x + 0.5, py = y + 0.5;
      for (let i = 1; i <= n; i++) {
        const [ax, ay] = pts[i - 1], bx = pts[i][0] - ax, by = pts[i][1] - ay, bb = bx * bx + by * by || 1;
        const u = clamp(((px - ax) * bx + (py - ay) * by) / bb);
        const k = (at[i - 1] + u * (at[i] - at[i - 1])) / L;
        const off = ((px - ax) * by - (py - ay) * bx) / Math.sqrt(bb);
        const d = Math.hypot(px - ax - bx * u, py - ay - by * u);
        const w0 = k < grip ? 0.55 + 0.45 * Math.sqrt(k / grip) : (1 - ((k - grip) / (1 - grip)) ** 1.5) ** 0.9;
        // (its edge torn: notches that run back along it, different on its two sides)
        const c = Math.floor(k * L * 0.45 + (off > 0 ? 11 : 0));
        const tear = 0.62 + 0.55 * hash(c, seed * 7 + (off > 0 ? 3 : 0), 5) * (0.4 + 0.6 * k) + 0.25 * (1 - k);
        const hw = (wide / 2) * w0 * Math.min(1.12, tear);
        if (d > hw || hw < 0.35) continue;
        const v = (1 - (d / hw) ** 1.4 * 0.62) * (1 - 0.62 * k ** 1.2) * hot;
        if (v > best) best = v;
      }
      const j = y * this.w + x;
      if (best > this.v[j]) this.v[j] = best;
    }
  }
  /** Onto a layer: five tones, hard steps. `keep` says a dot stays as it is. */
  lay(p: Px, keep?: (x: number, y: number) => boolean): void {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const v = this.v[y * this.w + x];
      if (v < 0.2 || keep?.(x, y)) continue;
      const c = HOT7[v > 0.98 ? 6 : v > 0.78 ? 5 : v > 0.6 ? 4 : v > 0.4 ? 3 : v > 0.27 ? 2 : 1];
      const i = (y * this.w + x) * 4;
      p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = 255;
    }
  }
}

/** A heap of dust, `sz` high, at (x, y) of the picture: rolling, ragged, lighter on its upper left; `k` 0 to 1 as it thins to shreds. */
export function puff(px: Px, x: number, y: number, sz: number, k: number, seed: number, warm = 0): void {
  for (let yy = -Math.ceil(sz); yy <= sz * 0.75; yy++) for (let xx = -Math.ceil(sz * 1.8); xx <= sz * 1.8; xx++) {
    const lobes = 0.16 * Math.sin(Math.atan2(yy, xx) * 4 + seed) + 0.07 * Math.sin(Math.atan2(yy, xx) * 7 + seed * 2.3);
    const e = (xx / (sz * 1.75)) ** 2 + (yy / sz) ** 2 + lobes;
    const X = Math.floor(x + xx), Y = Math.floor(y + yy);
    if (e > 1 - 0.4 * k || X < 0 || Y < 0 || X >= px.w || Y >= px.h || hash(X >> 2, Y >> 1, seed) < k * k * 1.1) continue;
    const t = -xx / (sz * 2.6) - yy / (sz * 1.2) + 0.12 * Math.sin(xx * 0.7 + seed), c = warm > 0.3 && t < -0.25 ? HOT7[1] : STONES[t > 0.42 ? 1 : t > -0.28 ? 2 : 3], i = (Y * px.w + X) * 4;
    px.d[i] = c[0]; px.d[i + 1] = c[1]; px.d[i + 2] = c[2]; px.d[i + 3] = 255;
  }
}
