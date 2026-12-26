// THE MIST ON THE MIST WOLF'S LAKE (godot/scripts/snow/wolf_mist.gd lays it; tools/wolf_mist_bake.ts bakes it: godot/assets/wolf_lake/mist.png): LONG TORN TONGUES, six times as long as
// they are wide, all drawn out the same way by one slow wind: fuller behind, thinner to the front, there breaking off into single flakes; fine slits in them through which the ice shows.
// What is painted of one is how thick it is at each dot (0 to 1: as it goes it goes from its thin places in, so that its rim is never a line), and how much light lies on it.
//   Never a step, a dark underside or an edge drawn round it (= a ledge of rock); never round lumps (= foam, cotton); never one smooth sheet (= an ice floe).
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const lattice = (x: number, y: number, s: number): number => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const ease = (k: number): number => k * k * k * (k * (k * 6 - 15) + 10);
const step = (a: number, b: number, v: number): number => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const noise = (x: number, y: number, s: number): number => {
  const ix = Math.floor(x), iy = Math.floor(y), u = ease(x - ix), v = ease(y - iy);
  return (lattice(ix, iy, s) * (1 - u) + lattice(ix + 1, iy, s) * u) * (1 - v) + (lattice(ix, iy + 1, s) * (1 - u) + lattice(ix + 1, iy + 1, s) * u) * v;
};
const fbm = (x: number, y: number, s: number, n: number): number => { let v = 0; for (let i = 0; i < n; i++) v += noise(x * 2 ** i, y * 2 ** i, s + i * 9) / 2 ** (i + 1); return v / (1 - 0.5 ** n); };

/** One tongue's cell on the sheet, in the game's dots; the line it lies on goes through its middle at `foot`, `lean` dots down for each to the right: the wind's way. `kinds` of them. */
export const TONGUE = { w: 320, h: 96, foot: 60, lean: 0.1, kinds: 10, across: 3 } as const;
/** Tongue `n` at dot `x`, `y` of its cell: how thick, how light. */
function tongueAt(n: number, x: number, y: number): [number, number] {
  const T = TONGUE, long = 176 + 100 * lattice(n, 1, 7), x0 = (T.w - long) / 2, s = (x - x0) / long; if (s <= -0.04 || s >= 1.05) return [0, 0];
  // (from its own line up: its belly hangs a little under it; it winds)
  const up = T.foot + T.lean * (x - T.w / 2) - y + 5.5 * (fbm(s * 2.3 + n * 5, 3, 11, 2) - 0.5) * 2, wide = (long / 6.2) * (0.86 + 0.3 * lattice(n, 2, 7));
  // (fuller behind, its back rounded off and torn; thinner and thinner to the front)
  const body = clamp(s + 0.04) ** 0.42 * clamp(1.04 - s) ** 0.78 * 1.55, top = wide * 0.86 * body, low = -wide * 0.30 * body, mid = (top + low) / 2, half = Math.max(0.6, (top - low) / 2), t = (up - mid) / half;
  // (drawn along the wind: threads, long and fine; the further to the front, the more they part)
  const along = x + 0.9 * up, thread = fbm(along / 96 + n * 3, up / 7.5 + n * 7, 21, 2), fine = fbm(along / 40 + n * 5, up / 2.6 + n * 3, 47, 2), out = step(0.35, 1, s);
  const d = 0.92 - Math.abs(t) ** 1.5 * 0.92 + (1.05 + 0.9 * out) * (thread - 0.5) + (0.30 + 0.35 * out) * (fine - 0.5) - 0.30 * out - 0.55 * step(0.16, -0.04, s);
  // (its light: from above, along its upper threads; its belly in the pale blue shade of itself)
  const light = 0.50 + 0.36 * t + 0.85 * (fbm(along / 44 + n * 9, up / 4.2 + n, 83, 2) - 0.5) + 0.10 * clamp(d - 0.5);
  return [clamp(d), clamp(light)];
}
/** Where the tongues of a bank lie: how far from its middle, which kind, when in its way down the wind it begins (0 to 1), how fast (dots a second). `a`, `b`: half its length and depth. */
export interface MistBank { a: number; b: number; tongues: [number, number, number, number, number][] }
export const MIST_BANKS: MistBank[] = [[0, 178, 50], [1, 174, 48], [2, 180, 50], [3, 172, 47], [4, 150, 42], [5, 156, 44]].map(([k, a, b]) => {
  const n = 7;
  return { a, b, tongues: Array.from({ length: n }, (_, i) => {
    const v = ((i + 0.5) / n) * 2 - 1, room = Math.sqrt(1 - v * v * 0.8), x = (((i * 0.618 + k * 0.29) % 1) * 2 - 1) * a * 0.44 * room;
    return [Math.round(x), Math.round(v * b * 0.98 + 2 * (lattice(i, k, 5) - 0.5)), (i * 7 + k * 3) % TONGUE.kinds, (i * 0.38197 + k * 0.17) % 1, 13 + 9 * lattice(i, k, 9)] as [number, number, number, number, number];
  }) };
});
/** All kinds on one sheet: red how thick, green how light. */
export function paintTongues(): { w: number; h: number; rgb: Uint8Array } {
  const T = TONGUE, W = T.w * T.across, H = T.h * Math.ceil(T.kinds / T.across), rgb = new Uint8Array(W * H * 3);
  for (let n = 0; n < T.kinds; n++) for (let y = 1; y < T.h - 1; y++) for (let x = 1; x < T.w - 1; x++) {
    const [d, l] = tongueAt(n, x, y), o = ((Math.floor(n / T.across) * T.h + y) * W + (n % T.across) * T.w + x) * 3; if (d <= 0) continue;
    rgb[o] = Math.max(1, Math.round(d * 255)); rgb[o + 1] = Math.round(l * 255);
  }
  return { w: W, h: H, rgb };
}
