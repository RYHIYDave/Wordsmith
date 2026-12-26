// THE MIST ON THE MIST WOLF'S LAKE, as his drawn page has it (docs/audit/2026-12-23/wolf-fight/fight_drawn.png, the first picture): banks that lie on the
// ice, knee-deep, each with a shape of its own and an end. What is painted here is no colour but HOW HIGH a bank stands over each spot of the floor;
// godot/scripts/snow/wolf_mist.gd lays it in terraces, dot by dot: along each step's upper left edge the moon, its flat top, its darker front, and at the foot the
// deep blue. (tools/wolf_mist_bake.ts bakes them: godot/assets/wolf_lake/mist.png.)
//   A BANK IS A FEW LONG ROLLS lying one before the other: steep behind, long before, their crests uneven; their ends are drawn out and torn into flat fingers,
//   long to the lee, short to windward; low tongues run out before it. No round heap (= dough, sheep), no even wave (= water), nothing smooth.
import { clamp, fbm, vn } from './wolf_lake';

/** One bank's field, in the game's dots (the floor's rows as the picture has them): its middle at `w / 2, h / 2`. */
export const BANK = { w: 512, h: 160, /** so high at most (a dot of 255) */ top: 36 } as const;
/** THE SIX: their seed, how long and how deep (half, dots), how many rolls, how high. The last two are the small ones. */
export const BANKS = [
  { s: 11, a: 176, b: 38, rolls: 3, high: 23 }, { s: 12, a: 166, b: 36, rolls: 3, high: 23 }, { s: 23, a: 180, b: 40, rolls: 3, high: 24 },
  { s: 34, a: 170, b: 34, rolls: 2, high: 22 }, { s: 45, a: 138, b: 31, rolls: 2, high: 21 }, { s: 56, a: 150, b: 36, rolls: 3, high: 22 },
] as const;
const rnd = (s: number, i: number): number => { const v = Math.sin(s * 127.1 + i * 311.7) * 43758.5453; return v - Math.floor(v); };
interface Roll { x: number; g: number; a: number; w: number; h: number; s: number; back: number; torn: number }
const rollsOf = (q: (typeof BANKS)[number]): Roll[] => {
  let n = 0; const r = (a: number, b: number): number => a + (b - a) * rnd(q.s, ++n), out: Roll[] = [];
  for (let i = 0; i < q.rolls; i++) {
    const y = (q.rolls === 2 ? [-0.42, 0.34] : [-0.66, -0.12, 0.42])[i] + r(-0.05, 0.05);
    out.push({ x: ([-0.12, 0.10, -0.10][i] + r(-0.08, 0.08)) * q.a, g: y * q.b, a: q.a * [0.92, 1.1, 0.98][i] * r(0.92, 1.05), w: q.b * [0.62, 0.74, 0.80][i] * r(0.9, 1.1), h: q.high * [0.86, 1.02, 0.95][i], s: r(0, 50) + i * 13, back: 0.26, torn: 0.62 });
  }
  // (the low tongues before it and to its lee)
  [[1, -0.70], [-1, -0.20], [1, 0.15], [-1, 0.50], [1, 0.80], [-1, 1.0]].forEach(([side, y]) => out.push({ x: side * q.a * r(0.35, 0.92), g: y * q.b, a: r(44, 84), w: r(5, 8.5), h: q.high * r(0.24, 0.38), s: r(0, 80), back: 0.6, torn: 0.3 }));
  return out;
};
/** How high bank `q` stands at `x`, `g` from its middle (dots). */
export function highOf(q: (typeof BANKS)[number], all: readonly Roll[], x: number, g0: number): number {
  const g = g0 - 0.05 * x, s0 = q.s * 17.3, finger = 0.62 * vn(x / 88 + s0, g / 5.6 + s0, 61) + 0.38 * vn(x / 36 + s0, g / 3.1 + s0, 63);
  let h = 0;
  for (const r of all) {
    const u = (x - r.x) / r.a, ul = Math.abs(u); if (ul > 1.25) continue;
    // (its ends torn into fingers, long to the lee, short to windward)
    const L = clamp(1.06 - ul ** (u < 0 ? 1.9 : 1.5) - r.torn * (1 - finger * 1.55) * clamp((ul - 0.18) / 0.5)); if (L <= 0) continue;
    const crest = r.g + 5 * Math.sin(x / 76 + r.s) + 10 * (vn(x / 64 + r.s * 3, r.s, 41) - 0.5) + 4.5 * (vn(x / 19 + r.s * 2, r.s + 5, 41) - 0.5);
    const w = 2.5 + r.w * (0.20 + 0.80 * clamp(1.05 - ul * ul)) * (0.72 + 0.62 * vn(x / 43 + r.s * 5, r.s + 9, 41)), v = (g - crest) / w, b = (crest - g) / (1.4 + w * r.back);
    const side = v >= 0 ? clamp(1 - v) ** 0.86 : Math.sqrt(clamp(1 - b * b)); if (side <= 0) continue;
    h = Math.max(h, r.h * L ** 0.55 * (0.70 + 0.60 * vn(x / 52 + r.s * 9, r.s + 3, 41)) * side);
  }
  if (h <= 0) return 0;
  // (and its shelves broken, along the wind)
  return Math.max(0, h + 8.5 * (fbm(x / 38 + s0, g / 4.8, 31 + q.s, 3) - 0.5) * clamp(h / 8) * clamp((30 - h) / 12 + 0.3, 0.3, 1));
}
/** All six on one sheet, two beside each other: red how high, green its grain (a cut's edge is torn by it). */
export function paintBanks(): { w: number; h: number; rgb: Uint8Array } {
  const W = BANK.w * 2, H = BANK.h * 3, rgb = new Uint8Array(W * H * 3);
  BANKS.forEach((q, n) => {
    const all = rollsOf(q), X = (n % 2) * BANK.w, Y = (n >> 1) * BANK.h, d = new Float32Array(BANK.w * BANK.h);
    for (let y = 0; y < BANK.h; y++) for (let x = 0; x < BANK.w; x++) {
      // (never as far as its field's own edge)
      const e = clamp(Math.min(x, BANK.w - 1 - x) / 26) * clamp(Math.min(y, BANK.h - 1 - y) / 10);
      d[y * BANK.w + x] = highOf(q, all, x - BANK.w / 2, y - BANK.h / 2) * e;
    }
    for (let y = 0; y < BANK.h; y++) for (let x = 0; x < BANK.w; x++) {
      const k = y * BANK.w + x, o = ((Y + y) * W + X + x) * 3;
      // (no lone dots: a spot higher than both its neighbours in the row is as high as the higher of them)
      const a = x ? d[k - 1] : 0, b = x < BANK.w - 1 ? d[k + 1] : 0, v = Math.min(d[k], Math.max(a, b));
      rgb[o] = Math.round(clamp(v / BANK.top) * 255);
      rgb[o + 1] = Math.round(clamp(0.6 * vn((x + n * 71) / 30, y / 4.2, 91) + 0.4 * vn((x + n * 31) / 12, y / 2.6, 93)) * 255);
    }
  });
  return { w: W, h: H, rgb };
}
