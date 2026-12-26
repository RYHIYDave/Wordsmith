// THE MIST WOLF'S BREATH, in the brush of his lake's mist (src/art/wolf_mist.ts; godot/scripts/snow/wolf_breath.gd shows it; tools/wolf_breath_bake.ts bakes it: assets/wolf_lake/breath.png):
//   THE PLUME, as he howls on the ledge: out of his jaws narrow, up, wider and wider, bent over by the wind; it parts into threads, and its end tears off in rags that go with the wind.
//   THE TWO JETS, in the ring of eyes: out of his nostrils, thin to wide, torn at the end, gone within a second.
// It is smoke: thousands of small parcels, each blown out, slowed by the air, taken by the wind, turned by its eddies; a parcel is as strong as its place in the breath makes it, and the
// weak ones are gone first: so it tears. What is painted is how thick it is at each dot, in the mist's three steps: a veil, a paler one, white. Never a round puff, an underside, a line.
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const lattice = (x: number, y: number, s: number): number => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const ease = (k: number): number => k * k * k * (k * (k * 6 - 15) + 10);
const step = (a: number, b: number, v: number): number => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const noise = (x: number, y: number, s: number): number => {
  const ix = Math.floor(x), iy = Math.floor(y), u = ease(x - ix), v = ease(y - iy);
  return (lattice(ix, iy, s) * (1 - u) + lattice(ix + 1, iy, s) * u) * (1 - v) + (lattice(ix, iy + 1, s) * (1 - u) + lattice(ix + 1, iy + 1, s) * u) * v;
};
const fbm = (x: number, y: number, s: number, n: number): number => { let v = 0; for (let i = 0; i < n; i++) v += noise(x * 2 ** i, y * 2 ** i, s + i * 9) / 2 ** (i + 1); return v / (1 - 0.5 ** n); };

/** One breath: a cell `w` by `h` dots, its mouth at `x`, `y`; `n` pictures, `fps` a second. */
export interface Breath {
  w: number; h: number; x: number; y: number; n: number; fps: number; seed: number;
  /** the way out (dots a second), how the air slows it (a second), the wind (dots a second), how long it blows (seconds) */
  out: [number, number]; slow: number; wind: [number, number]; blows: number;
  /** half its width at the mouth, and what it gains in the first second; how strongly the eddies turn it (dots a second), how broad they are (dots) */
  thin: number; wide: number; eddy: number; broad: number;
  /** when it begins to tear, and when the last of it is gone (a parcel's age, seconds) */
  tears: number; gone: number; many: number; gain: number;
  /** how much of its thickness it has lost at the end of its life (0: none), how far its threads are spread (dots a second) */
  pales?: number; soft?: number;
  /** how many threads it has, times as many as the plume; how unlike in speed they are, so that its end is no edge */
  threads?: number; ragged?: number;
  /** how deep the slits between them are (1: as the plume's) */
  slits?: number;
  /** how far its scraps stay drawn out along the way they came from his nose (0: along the way each goes just now), and how long they are then (dots, for a second of age) */
  drawn?: number; long?: number;
}
/** Picture by picture, how thick it is at each dot (0 to 1). */
function thick(b: Breath): Float64Array[] {
  const N = b.many, sub = 4, dt = 1 / (b.fps * sub), px = new Float64Array(N), py = new Float64Array(N), vx = new Float64Array(N), vy = new Float64Array(N), from = new Float64Array(N), side = new Float64Array(N), own = new Float64Array(N);
  const L = Math.hypot(b.out[0], b.out[1]), ox = b.out[0] / L, oy = b.out[1] / L;
  for (let i = 0; i < N; i++) {
    const r = (k: number): number => lattice(i, k, b.seed);
    // (it begins with a thrust, goes on, lets go)
    from[i] = b.blows * r(1); const ends = step(0.55, 1, from[i] / b.blows); side[i] = (r(2) + r(3) + r(4) - 1.5) * (1 - 0.65 * ends);
    const push = (1.12 - 0.3 * from[i] / b.blows) * (0.94 + 0.12 * r(5)) * (1 - 0.16 * Math.abs(side[i])) * (1 + (b.ragged ?? 0) * (noise(side[i] * 3.4 + 11, from[i] * 5 + 7, b.seed + 91) - 0.62 + 0.35 * (r(7) - 0.5)));
    px[i] = b.x - oy * side[i] * b.thin; py[i] = b.y + ox * side[i] * b.thin;
    vx[i] = L * push * (ox - oy * side[i] * 0.05); vy[i] = L * push * (oy + ox * side[i] * 0.05);
    // (its threads: along the breath they are long, across it fine; and here and there a breath of it is weak from side to side: there it parts)
    const thread = fbm(from[i] * 1.7 + 7, side[i] * 5.5 * (b.threads ?? 1) + 3, b.seed + 31, 2), part = fbm(from[i] * 6.5 + side[i] * 2.4, side[i] * 1.4 + 20, b.seed + 47, 2);
    const fine = noise(from[i] * 2.6 + 50, side[i] * 13 * (b.threads ?? 1), b.seed + 71);
    own[i] = clamp(0.56 + 1.2 * (b.slits ?? 1) * (thread - 0.5) + 0.7 * (part - 0.5) + 0.55 * (fine - 0.5) - 0.12 * Math.abs(side[i]) + 0.08 * (r(6) - 0.5) - 0.34 * ends ** 2 - 0.22 * step(0.16, 0, from[i] / b.blows));
  }
  const eddies = (x: number, y: number, t: number, s: number): number => noise(x / b.broad + 40, y / b.broad + 40 + t * 0.9, s) + 0.45 * noise(x / b.broad * 2.3 + 9, y / b.broad * 2.3 + 60 - t * 1.4, s + 5);
  const out: Float64Array[] = [];
  for (let f = 0; f < b.n; f++) {
    for (let k = 0; k < sub; k++) {
      const t = (f * sub + k) * dt;
      for (let i = 0; i < N; i++) {
        const a = t + dt - from[i]; if (a < 0 || a > b.gone) continue;
        const h = Math.min(a, dt);
        const x = px[i] - b.wind[0] * t, y = py[i] - b.wind[1] * t, e = 0.6, turn = b.eddy * step(0.04, 0.7, a);
        const cx = (eddies(x, y + e, t, b.seed) - eddies(x, y - e, t, b.seed)) * b.broad / (2 * e), cy = -(eddies(x + e, y, t, b.seed) - eddies(x - e, y, t, b.seed)) * b.broad / (2 * e);
        // (the wind is stronger higher up: it draws what is up there out)
        const wind = b.wind[0] * (0.55 + 0.6 * clamp((b.y - py[i]) / 110, 0, 1.4));
        vx[i] += (wind - vx[i]) * b.slow * h; vy[i] += (b.wind[1] - vy[i]) * b.slow * h;
        // (it opens: every parcel goes from its middle at its own pace)
        const sp = Math.hypot(vx[i], vy[i]) || 1, open = b.wide * side[i] * Math.exp(-0.7 * a);
        px[i] += (vx[i] + cx * turn - vy[i] / sp * open) * h; py[i] += (vy[i] + cy * turn + vx[i] / sp * open) * h;
      }
    }
    const t = (f + 1) / b.fps, d = new Float64Array(b.w * b.h);
    for (let i = 0; i < N; i++) {
      const a = t - from[i]; if (a < 0 || a > b.gone) continue;
      const left = step(0, 0.13, own[i] - 0.26 * step(0, b.tears, a) - 0.66 * clamp((a - b.tears) / (b.gone - b.tears)) ** 1.1); if (left <= 0) continue;
      // (each is drawn out the way it goes: threads, no grains)
      const sp = Math.hypot(vx[i], vy[i]) || 1, fx = px[i] - b.x, fy = py[i] - b.y, fl = Math.hypot(fx, fy) || 1, dr = b.drawn ?? 0, wx = vx[i] / sp * (1 - dr) + fx / fl * dr, wy = vy[i] / sp * (1 - dr) + fy / fl * dr, wl = Math.hypot(wx, wy) || 1, ux = wx / wl, uy = wy / wl, long = 1.1 + (b.long ?? 4.6) * a, thin = 0.7 + (0.24 + (b.soft ?? 0)) * a, m = left * (1 - (b.pales ?? 0) * step(0.12, 0.8, a / b.gone)) * (0.35 + 0.85 * a) / (long * thin), R = Math.ceil(long * 1.9);
      for (let y = Math.max(1, Math.floor(py[i]) - R); y <= Math.min(b.h - 2, Math.floor(py[i]) + R); y++) for (let x = Math.max(1, Math.floor(px[i]) - R); x <= Math.min(b.w - 2, Math.floor(px[i]) + R); x++) {
        const X = x + 0.5 - px[i], Y = y + 0.5 - py[i], q = ((X * ux + Y * uy) / long) ** 2 + ((-X * uy + Y * ux) / thin) ** 2; if (q < 3.6) d[y * b.w + x] += m * Math.exp(-1.6 * q);
      }
    }
    const g = b.gain * 1000 / N;
    out.push(d.map((v) => 1 - Math.exp(-v * g)));
  }
  return out;
}
/** Breaths in one cell together, in the mist's steps: 0 nothing, 1 a veil, 2 paler, 3 white. */
export function paintBreath(all: Breath[]): Uint8Array[] {
  const b = all[0], T = all.map(thick), out: Uint8Array[] = [];
  for (let f = 0; f < b.n; f++) {
    const p = new Uint8Array(b.w * b.h);
    for (let j = 0; j < p.length; j++) { let v = 0; for (const q of T) v = 1 - (1 - v) * (1 - q[f][j]); p[j] = v > 0.62 ? 3 : v > 0.34 ? 2 : v > 0.14 ? 1 : 0; }
    // (no dot stands quite alone)
    for (let y = 1; y < b.h - 1; y++) for (let x = 1; x < b.w - 1; x++) { const j = y * b.w + x; if (p[j] && !p[j - 1] && !p[j + 1] && !p[j - b.w] && !p[j + b.w]) p[j] = 0; }
    out.push(p);
  }
  return out;
}
/** As he howls, his jaws up and to the right (`s` 1) or to the left (-1); the wind goes to the right. */
export const plume = (s: number): Breath[] => [{ w: 392, h: 268, x: s > 0 ? 30 : 84, y: 256, n: 54, fps: 15, seed: s > 0 ? 20 : 26, out: s > 0 ? [165, -290] : [-90, -304], slow: 1.55, wind: [112, -8], blows: 2.1, thin: 2.4, wide: 64, eddy: 16, broad: 32, tears: 0.5, gone: 2.2, many: 50000, gain: s > 0 ? 24 : 12, soft: 0.25 }];
/** Out of his nostrils, both; `k`: how far to our left the hero is from him: before him or behind him (0), half (1), quite (2); the other way they are turned over. Each is thin at the nostril and
 *  wide and torn into threads at its end, as the plume is; each goes out to its side and down, never up over his eyes; the further he looks to a side the more both turn there. */
export const JETS = 3;
export const jets = (k: number): Breath[] => [-1, 1].map((s, i) => {
  const a = (90 + [[53, -55], [72, -36], [84, 12]][k][i]) * Math.PI / 180, x = Math.cos(a), y = Math.sin(a), v = [[1, 1], [1.08, 0.86], [1.08, 0.86]][k][i] * 300;
  return { w: 212, h: 140, x: 106 + s * [4, 3, 2][k], y: 44 + s * [0, 1, 2][k], n: 20, fps: 20, seed: [[107, 143], [102, 124], [146, 126]][k][i], out: [x * v, y * v], slow: 3.6, wind: [16, -14], blows: 0.42, thin: 1.2, wide: 80, eddy: 60, broad: 10, tears: 0.14, gone: 0.86, many: 30000, gain: 2.4, pales: 0.88, soft: 2, threads: 1.8, ragged: 0.5, slits: 1.5, drawn: 0.8, long: 10 };
});
