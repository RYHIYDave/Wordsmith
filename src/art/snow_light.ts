// ONE LIGHT OVER THE SNOW'S FIGURES (23 Dec 2026): what a sculpt of dev/sculpt.ts is painted by here, in place of its own `draw`. The same
// solids, found by the same march; but
//   - ONE LIGHT, low, from the upper left (the evening), and THE FIGURE'S OWN SHADOW on itself with a sharp edge: the light has its own view
//     of the solids (`shadowMap`), and what it does not see is in shadow;
//   - SEVEN TONES a stuff, their colour turning as they darken (`seven`: snow_kit.ts), the three lowest only in the shade;
//   - FLAT PIECES: a limb is seven planes round, a ball a cut stone (`facet`): no tubes, no balloons;
//   - NO INK inside him: what lies behind goes dark along what stands before it. A dark line only outside, on the side away from the light.
// Same call and same answer as `draw`. `SEVEN.on` stands while its paints are asked: a material's `tone` is then a share of 0 to 4 in thirds.
import { draw } from '../dev/sculpt';
import type { Drawn, Hit, Prim, Sculpt } from '../dev/sculpt';
import { Px, rgba } from '../engine/px';
import { INK, edge } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { SEVEN, dot3, len3, seven, shadeOf } from './snow_kit';

type View = Parameters<typeof draw>[1];
/** The way to the light as the eye sees it: right, down, toward the eye. */
const TO_LIGHT: V3 = norm([-0.7, -0.5, 0.42]);
const CELL = 0.8;
/** A plane for every way a skin may face: the nearest of a cut stone's 26, or of `n` round a rod. */
function facet(p: Prim, n: V3, ready: Map<Prim, V3[] | null>): V3 {
  let ax = ready.get(p);
  if (ax === undefined) {
    ax = null;
    if (p.k === 'cone' && Math.max(p.ra, p.rb) > 1.7) {
      const a = norm(sub(p.b, p.a), [0, 0, 1]), s = norm(cross(a, Math.abs(a[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
      ax = [a, s, cross(a, s)];
    } else if (p.k === 'ell') {
      const l = p.axes.map(len3);
      if (Math.max(...l) > 1.8) ax = p.axes.map((v) => norm(v)) as V3[];
    }
    ready.set(p, ax);
  }
  if (!ax) return n;
  const q = ax.map((v) => dot3(n, v));
  if (p.k === 'cone') {
    const r = Math.hypot(q[1], q[2]);
    if (Math.abs(q[0]) > 0.86) return n;
    const s = Math.PI / 3.5, a = (Math.floor(Math.atan2(q[2], q[1]) / s) + 0.5) * s;
    return norm(add(mul(ax[0], q[0] * 0.6), add(mul(ax[1], Math.cos(a) * r), mul(ax[2], Math.sin(a) * r))));
  }
  const c = q.map((v) => (Math.abs(v) > 0.38 ? Math.sign(v) : 0));
  return norm(add(mul(ax[0], c[0]), add(mul(ax[1], c[1]), mul(ax[2], c[2]))), n);
}
/** How near the light the figure comes, over a sheet square to it. */
function shadowMap(sc: Sculpt, L: V3): (p: V3) => number {
  const U = norm(cross(L, [0, 0, 1])), V = cross(U, L), m = new Map<number, number>();
  const put = (u: number, v: number, d: number): void => { const k = Math.floor(u / CELL) * 4096 + Math.floor(v / CELL); if (!((m.get(k) ?? -1e9) >= d)) m.set(k, d); };
  const ball = (c: V3, r: number): void => {
    const u = dot3(c, U), v = dot3(c, V), d = dot3(c, L);
    for (let i = -r; i <= r; i += CELL) for (let j = -r; j <= r; j += CELL) { const h = r * r - i * i - j * j; if (h >= 0) put(u + i, v + j, d + Math.sqrt(h)); }
  };
  for (const p of sc.prims) {
    if (p.carve || p.tag === 'drip') continue;
    const cut = p.cuts?.length ? (q: V3): boolean => p.cuts!.every((c) => dot3(q, c.n) <= c.o) : null;
    if (p.k === 'cone') {
      const n = Math.max(1, Math.ceil(len3(sub(p.b, p.a)) / Math.max(0.6, Math.min(p.ra, p.rb) * 0.7)));
      for (let i = 0; i <= n; i++) { const t = i / n, c = add(mul(p.a, 1 - t), mul(p.b, t)); if (!cut || cut(c)) ball(c, p.ra + (p.rb - p.ra) * t); }
    } else if (p.k === 'tri') {
      const e = sub(p.b, p.a), f = sub(p.c, p.a), n = Math.ceil(Math.max(len3(e), len3(f), len3(sub(p.c, p.b))) / 0.6) + 1;
      for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const q = add(p.a, add(mul(e, i / n), mul(f, j / n))); put(dot3(q, U), dot3(q, V), dot3(q, L)); }
    } else if (p.k === 'ell') {
      const s = Math.max(...p.axes.map(len3)), n = Math.min(26, Math.ceil(s * 2.4) + 3);
      for (let i = 0; i <= n; i++) for (let j = 0; j < 2 * n; j++) {
        const a = (i / n) * Math.PI, b = (j / n) * Math.PI, w: V3 = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)];
        const q = add(p.c, add(mul(p.axes[0], w[0]), add(mul(p.axes[1], w[1]), mul(p.axes[2], w[2]))));
        if (!cut || cut(q)) put(dot3(q, U), dot3(q, V), dot3(q, L));
      }
    } else {
      const n = p.axes.map((a) => Math.ceil(len3(a) / 0.35)) as [number, number, number];
      for (let k = 0; k < 3; k++) { const a = (k + 1) % 3, b = (k + 2) % 3; for (const s of [1, -1]) { if (dot3(p.axes[k], L) * s <= 0) continue; for (let i = 0; i <= n[a]; i++) for (let j = 0; j <= n[b]; j++) { const q = add(p.c, add(mul(p.axes[k], s), add(mul(p.axes[a], (i / n[a]) * 2 - 1), mul(p.axes[b], (j / n[b]) * 2 - 1)))); put(dot3(q, U), dot3(q, V), dot3(q, L)); } } }
    }
  }
  return (p) => { const k = Math.floor(dot3(p, U) / CELL) * 4096 + Math.floor(dot3(p, V) / CELL); return (m.get(k) ?? -1e9) - dot3(p, L); };
}

/** (for who asks only where the joints are, the force card: nothing is drawn) */
export const POINTS = { only: false };

export function draw7(sc: Sculpt, view: View, ax: number, ay: number, size: { readonly w: number; readonly h: number }, _extras?: undefined, rim: string | null = null): Drawn {
  if (POINTS.only) return { px: new Px(1, 1), z: new Float32Array(1), stuff: new Int32Array(1), st: undefined as never };
  const W = size.w, H = size.h, N = W * H;
  const hit: (Hit | undefined)[] = new Array(N);
  const mats = sc.mats.slice();
  sc.mats.forEach((m, i) => { sc.mats[i] = { ...m, paint: (h) => { hit[h.y * W + h.x] = { ...h, p: [...h.p] as V3, n: [...h.n] as V3 }; mo[h.y * W + h.x] = i; return m.ramp[0]; } }; });
  const mo = new Int16Array(N).fill(-1);
  const D = draw(sc, view, ax, ay, size);
  mats.forEach((m, i) => { sc.mats[i] = m; });
  const B = D.st.back, L = norm([0, 1, 2].map((i) => B[i][0] * TO_LIGHT[0] + B[i][1] * TO_LIGHT[1] + B[i][2] * TO_LIGHT[2]) as unknown as V3);
  const eye = norm([B[0][2], B[1][2], B[2][2]]);
  const away = norm([-L[0], -L[1], 0]);
  const nearer = shadowMap(sc, L), axes = new Map<Prim, V3[] | null>();
  const z = new Float32Array(N).fill(-Infinity), names = new Map<string, number>(), piece = new Int32Array(N).fill(-1), tone = new Int8Array(N).fill(-1), sun = new Uint8Array(N);
  for (let k = 0; k < N; k++) {
    const h = hit[k];
    if (!h) continue;
    z[k] = D.st.near(h.p);
    const key = mo[k] + ':' + h.prim.piece;
    let q = names.get(key);
    if (q === undefined) names.set(key, (q = names.size));
    piece[k] = q;
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x, h = hit[k];
    if (!h) continue;
    const n = facet(h.prim, h.n, axes), l = dot3(n, L), mat = mats[mo[k]];
    const lit = l > 0.06 && nearer(add(h.p, mul(h.n, 0.7))) < 1.5;
    let t = lit ? 3.1 + l * 3.5 : 1.0 + n[2] * 0.95 - Math.max(0, dot3(n, away)) * 0.75 + Math.max(0, dot3(n, eye)) * 0.75;
    let occ = 0;
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236, r = i % 2 ? 2.4 : 4.6, X = x + Math.round(Math.cos(a) * r), Y = y + Math.round(Math.sin(a) * r);
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const dz = z[Y * W + X] - z[k];
      if (dz > 1.2 && dz < 12) occ += 1 / 12;
    }
    t -= occ * 1.7 * Math.min(1, (mat.crease ?? 0.5) * 2 + 0.3) + (mat.shade ?? 0) * 3;
    let under = 0;
    for (const j of [k - 1, k + 1, k - W, k + W]) {
      if (piece[j] < 0) continue;
      const dz = z[j] - z[k];
      if (piece[j] !== piece[k] && dz > 0.7) under = Math.max(under, dz > 3 ? 2 : 1);
      else if (dz > 3.4) under = Math.max(under, 1);
    }
    if (under) t = Math.min(t - under * 1.1, lit ? 3 : 1);
    // (an edge that catches the light)
    else if (lit && t >= 3.6 && (piece[k - W] !== piece[k] || piece[k - 1] !== piece[k])) t += 0.7;
    tone[k] = Math.max(0, Math.min(6, Math.floor(t)));
    sun[k] = lit ? 1 : 0;
  }
  // NO CRUMBS: a scrap of a tone of fewer than three dots takes the tone it touches most
  for (let pass = 0; pass < 2; pass++) {
    const seen = new Uint8Array(N);
    for (let k0 = 0; k0 < N; k0++) {
      if (tone[k0] < 0 || seen[k0]) continue;
      const own = [k0];
      seen[k0] = 1;
      for (let i = 0; i < own.length; i++) for (const j of [own[i] - 1, own[i] + 1, own[i] - W, own[i] + W]) if (!seen[j] && piece[j] === piece[k0] && tone[j] === tone[k0]) { seen[j] = 1; own.push(j); }
      if (own.length > 3) continue;
      const votes = new Map<number, number>();
      for (const k of own) for (const j of [k - 1, k + 1, k - W, k + W]) if (piece[j] === piece[k] && tone[j] !== tone[k0]) votes.set(tone[j], (votes.get(tone[j]) ?? 0) + 1);
      let to = -1, most = 0;
      for (const [t, c] of votes) if (c > most) { most = c; to = t; }
      if (to >= 0) for (const k of own) tone[k] = to;
    }
  }
  const out = new Px(W, H), o = out.d, dark = rgba(INK);
  SEVEN.on = true;
  for (let k = 0; k < N; k++) {
    const h = hit[k];
    if (!h || tone[k] < 0) continue;
    const m = mats[mo[k]];
    h.tone = (tone[k] * 2) / 3;
    const v = rgba((m.paint && m.paint(h)) || shadeOf(m.ramp, h.tone));
    o[k * 4] = v[0]; o[k * 4 + 1] = v[1]; o[k * 4 + 2] = v[2]; o[k * 4 + 3] = 255;
  }
  SEVEN.on = false;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (tone[k] < 0 && (tone[k - 1] >= 0 || tone[k - W] >= 0)) { o[k * 4] = dark[0]; o[k * 4 + 1] = dark[1]; o[k * 4 + 2] = dark[2]; o[k * 4 + 3] = 255; }
  }
  void seven;
  if (rim) edge(out, rim);
  return { ...D, px: out };
}
