// THE MIST ON THE MIST WOLF'S LAKE, painted as his drawn page has it (docs/audit/2026-12-23/wolf-fight/fight_drawn.png, the first picture; its painter, tools/mist_wolf_fight_drawn.py,
// Panel: the same uneven field, the same few broad steps): banks that lie on the ice, knee-deep, each with a shape of its own and an end. What is painted here is no colour but HOW HIGH
// a bank stands over each spot of the floor; godot/scripts/snow/wolf_mist.gd lays it in steps six dots high, dot by dot: along each step's upper left edge the
// moon, its flat top, its darker face toward us. (tools/wolf_mist_bake.ts bakes them: godot/assets/wolf_lake/mist.png.)
//   LONG ROLLS with hollows between them, wandering, running into each other; their ends torn into flat tongues, long to the lee, short to windward. ITS FOOT is no edge: it thins out
//   over the ice in a few flat strips, broken, the fewer the further out.
//   No round heap (= dough, sheep), no even wave (= water), nothing smooth.
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const lattice = (x: number, y: number, s: number): number => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const ease = (k: number): number => k * k * k * (k * (k * 6 - 15) + 10);
const noise = (x: number, y: number, s: number): number => {
  const ix = Math.floor(x), iy = Math.floor(y), u = ease(x - ix), v = ease(y - iy);
  return (lattice(ix, iy, s) * (1 - u) + lattice(ix + 1, iy, s) * u) * (1 - v) + (lattice(ix, iy + 1, s) * (1 - u) + lattice(ix + 1, iy + 1, s) * u) * v;
};
const fbm = (x: number, y: number, s: number, n: number): number => { let v = 0; for (let i = 0; i < n; i++) v += noise(x * 2 ** i, y * 2 ** i, s + i * 9) / 2 ** (i + 1); return v / (1 - 0.5 ** n); };

/** One bank's field, in the game's dots (the floor's rows as the picture has them): its middle at `w / 2, h / 2`; so high at most (a value of 255). */
export const BANK = { w: 512, h: 160, top: 36, deep: 19 } as const;
/** THE SIX: their seed, how long and how deep (half, dots), how full, how they bend (dots). The last two are the small ones. */
export const BANKS = [
  { s: 3, a: 190, b: 56, full: 0.10, bend: 9 }, { s: 7, a: 186, b: 54, full: 0.12, bend: -8 }, { s: 14, a: 192, b: 56, full: 0.12, bend: 7 },
  { s: 31, a: 184, b: 53, full: 0.10, bend: -9 }, { s: 42, a: 156, b: 47, full: 0.14, bend: 6 }, { s: 19, a: 164, b: 50, full: 0.12, bend: -7 },
] as const;
/** How high bank `q` stands at dot `x`, `y` of its field; and the strip that lies there, if there is one. */
function mistAt(q: (typeof BANKS)[number], x: number, y: number): [number, number] {
  // (the floor's own lengths: it is seen from above, aslant)
  const X = x + q.s * 91, Y = y * 2.1 + q.s * 57, U = X + 60 * (fbm(X / 150, Y / 150, 3, 4) - 0.5), V = Y + 46 * (fbm(X / 130, Y / 130, 17, 4) - 0.5);
  const big = fbm(U / 118, V / 46, 5 + q.s, 3), fine = fbm(U / 34, V / 11, 31 + q.s, 3);
  const u = (x - BANK.w / 2) / q.a, v = (y - BANK.h / 2 - q.bend * (1 - 2.2 * u * u)) / q.b, au = Math.abs(u) * (u < 0 ? 1.12 : 0.94), av = Math.abs(v);
  // (its end, torn along the wind)
  const r = Math.sqrt(au ** 2.2 + av ** 2.2) + 0.9 * (fbm((x + q.s * 31) / 70, y / 7.5 + q.s, 71, 2) - 0.5) * clamp(au * 1.3, 0.15, 1) + 0.10 * (fine - 0.5);
  const edge = clamp(Math.min(x, BANK.w - 1 - x) / 14) * clamp(Math.min(y, BANK.h - 1 - y) / 6);
  const body = BANK.deep * clamp(q.full + 1.25 * 0.8 * (1.95 * big - 0.42) + 0.5 * (fine - 0.5), 0, 1.3) * clamp((1.02 - r) / 0.30) ** 0.8 * edge;
  // (the strips: long, two to four dots deep; more of them before it and to the lee than behind it)
  const strip = fbm((x + q.s * 13) / 58, y / 3.4 + q.s * 3, 91, 2), out = clamp((r - 0.90) / 0.26) + (v < 0 ? 0.35 : 0) + (u < 0 ? 0.12 : 0);
  return [body, strip > 0.52 + 0.20 * out && r < 1.2 ? 3.1 * edge : 0];
}
/** Bank `q` whole, line by line. What is only a line or two deep, or a few dots long, is evened out: a step's top so small would stand there like a little table. */
export function bank(q: (typeof BANKS)[number]): Float32Array {
  const { w, h } = BANK, body = new Float32Array(w * h), strips = new Float32Array(w * h), across = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) [body[y * w + x], strips[y * w + x]] = mistAt(q, x, y);
  const even = (from: Float32Array, to: Float32Array, K: number[], step: number, at: (i: number) => [number, number]): void => {
    const m = K.length >> 1, sum = K.reduce((a, b) => a + b, 0);
    for (let i = 0; i < w * h; i++) { const [p, n] = at(i); let v = 0; for (let k = -m; k <= m; k++) v += K[k + m]! * from[i + (Math.max(0, Math.min(n - 1, p + k)) - p) * step]!; to[i] = v / sum; }
  };
  even(body, across, [1, 2, 3, 4, 4, 4, 3, 2, 1], 1, (i) => [i % w, w]); even(across, out, [1, 2, 3, 2, 1], w, (i) => [Math.floor(i / w), h]);
  for (let i = 0; i < w * h; i++) out[i] = Math.max(out[i]!, strips[i]!);
  return out;
}
/** How uneven it is torn, over and over the same (GRAIN.w by GRAIN.h dots): where it is cut, and where it goes. */
export const GRAIN = { w: 256, h: 64 } as const;
const grainAt = (x: number, y: number): number => {
  // (its ends meet: four pictures of it, each a round further, faded into one another)
  const g = (a: number, b: number): number => fbm(a / 34, b / 5.2, 131, 3), u = x / GRAIN.w, v = y / GRAIN.h;
  return (g(x, y) * (1 - u) + g(x - GRAIN.w, y) * u) * (1 - v) + (g(x, y - GRAIN.h) * (1 - u) + g(x - GRAIN.w, y - GRAIN.h) * u) * v;
};
/** All six on one sheet, two beside each other, and under them the grain: red and green how high (green 256 times as fine), blue the highest of the eight lines from there on, rounded up. */
export function paintBanks(): { w: number; h: number; rgb: Uint8Array } {
  const W = BANK.w * 2, H = BANK.h * 3 + GRAIN.h, rgb = new Uint8Array(W * H * 3);
  BANKS.forEach((q, n) => {
    const X = (n % 2) * BANK.w, Y = (n >> 1) * BANK.h, field = bank(q);
    for (let y = 0; y < BANK.h; y++) for (let x = 0; x < BANK.w; x++) {
      const v = Math.round(clamp(field[y * BANK.w + x]! / BANK.top) * 65280), o = ((Y + y) * W + X + x) * 3;
      rgb[o] = v >> 8; rgb[o + 1] = v & 255;
    }
    for (let y = 0; y < BANK.h; y++) for (let x = 0; x < BANK.w; x++) { let m = 0; for (let k = 0; k < 8 && y + k < BANK.h; k++) m = Math.max(m, rgb[((Y + y + k) * W + X + x) * 3] + 1); rgb[((Y + y) * W + X + x) * 3 + 2] = m > 1 ? Math.min(255, m) : 0; }
  });
  for (let y = 0; y < GRAIN.h; y++) for (let x = 0; x < W; x++) rgb[((BANK.h * 3 + y) * W + x) * 3] = Math.round(clamp(grainAt(x % GRAIN.w, y)) * 255);
  return { w: W, h: H, rgb };
}
