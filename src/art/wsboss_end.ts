// WHAT HE LEAVES BY (the Warped Wordsmith's end, src/art/wsboss_anew_moves.ts END): the bolts that climb his body; the burst, long torn tongues of light out of a small white-gold heart, some toward us and
// some behind, with the hall's paving stones thrown up among them; and the strokes of his own signs, burning, that hang over the floor and go out one by one. Each picture is a canvas, its anchor his breast.
import { Px } from '../engine/px';
import { hash } from './kit';
import { HOT7 } from './wsboss_anew';
import { boltLine, burningSign, drawBolt } from './wsboss_runes';
import { SIGN_NAMES } from './wsboss_signs';

const c01 = (v: number): number => Math.max(0, Math.min(1, v));
const put = (p: Px, x: number, y: number, c: readonly number[], a = 255): void => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= p.w || y >= p.h) return; const i = (y * p.w + x) * 4; p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = a; };
const PALE = [255, 250, 232] as const;

/** THE BOLTS THAT CLIMB HIM: three, each up out of the floor beside a foot, round his legs and his body and out along his arm. `front` those before him, else those behind. */
export function climbing(t: number, k: number, front: boolean): Px {
  const p = new Px(120, 170), f = Math.floor(t * 15);
  if (k <= 0.05) return p;
  for (let n = 0; n < 3; n++) {
    const a0 = n * 2.1 + Math.floor(f / 3) * 0.9, top = c01(k * 1.5 - n * 0.2);
    let was: [number, number] | null = null;
    for (let j = 0; j <= 9 * top; j++) {
      const v = j / 9, a = a0 + v * 5.6, wide = v < 0.1 ? 24 : 8 + 7 * Math.sin(v * 3.4), to: [number, number] = [60 + Math.cos(a) * wide + 3 * (hash(j, f, n + 41) - 0.5), 132 - v * 96 + Math.sin(a) * 3];
      if (was && Math.sin(a - 0.3) > 0 === front) drawBolt(p, boltLine(was[0], was[1], to[0], to[1], f * 7 + j * 3 + n, 0.16), HOT7, front ? 0.62 : 0.5, j + n * 11 + f, 0.1);
      was = to;
    }
  }
  return p;
}

/** THE BURST, `u` 0 to 1 (half a second): its tongues shoot out, tear from the heart, thin and break. */
export const BURST_W = 460, BURST_H = 330, BURST_X = 230, BURST_Y = 176;
export function paintBurst(u: number): Px {
  const p = new Px(BURST_W, BURST_H), N = 34, reach = 1 - (1 - c01(u * 1.15)) ** 3;
  type Tongue = { a: number; far: number; w: number; near: number; i: number };
  const T: Tongue[] = Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2 + 0.36 * (hash(i, 1, 51) - 0.5), big = i % 3 === 0 ? 1 : i % 3 === 1 ? 0.62 : 0.4; return { a, far: (60 + 150 * big * (0.7 + 0.5 * hash(i, 2, 51))) * reach, w: (4.5 + 8 * big) * (1 - 0.72 * u), near: Math.sin(a), i }; }).sort((x, y) => x.near - y.near);
  const stones = Array.from({ length: 17 }, (_, i) => { const a = hash(i, 1, 52) * Math.PI * 2, r = (34 + 120 * hash(i, 2, 52)) * (0.25 + 0.75 * reach), h = (26 + 86 * hash(i, 3, 52)) * Math.sin(Math.PI * c01(0.12 + u * 0.62)), z = (i % 4 === 0 ? 12 : i % 4 === 1 ? 8 : 4.5) * (Math.sin(a) > 0 ? 1.15 : 0.85); return { x: BURST_X + Math.cos(a) * r * 1.15, y: BURST_Y + 46 + Math.sin(a) * r * 0.55 - h, z, near: Math.sin(a), s: hash(i, 4, 52) * 6.28 + u * 3 * (hash(i, 5, 52) - 0.5) * 2, a }; });
  // (one tongue: from its root out, bent, tapering to a torn point; its heart line hot, its under side darker)
  const noise = (x: number, y: number, k: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e); return (hash(i, j, k) * (1 - A) + hash(i + 1, j, k) * A) * (1 - E) + (hash(i, j + 1, k) * (1 - A) + hash(i + 1, j + 1, k) * A) * E; };
  const tongue = (q: Tongue): void => {
    const root = 4 + 74 * u ** 1.5 * (0.6 + 0.6 * hash(q.i, 3, 51)), bend = (hash(q.i, 4, 51) - 0.5) * 0.6, wave = 0.03 + 0.05 * hash(q.i, 5, 51), L = Math.max(0, q.far - root), back = q.near < -0.25;
    if (L < 4) return;
    const at = (v: number): [number, number] => { const r = root + L * v, a = q.a + bend * v * v + wave * Math.sin(v * 7 + q.i) * v; return [BURST_X + Math.cos(a) * r * 1.08, BURST_Y + Math.sin(a) * r * (q.near > 0 ? 0.6 : 0.92) - 14 * v * (1 - v) - 16 * v * v * Math.abs(Math.cos(a))]; };
    const n = Math.ceil(L * 1.5);
    // (streaks laid side by side, each breaking off at its own length: together they come to a torn point)
    for (let j = 0; j <= n; j++) {
      const v = j / n, [x, y] = at(v), [x1, y1] = at(v + 0.02), l = Math.hypot(x1 - x, y1 - y) || 1, nx = -(y1 - y) / l, ny = (x1 - x) / l, w = q.w * (0.3 + 1.5 * v) * Math.max(0, 1 - v) ** 0.7 * 1.25 + 0.5;
      for (let o = -w; o <= w; o += 0.55) {
        const e = Math.abs(o) / w, s0 = noise(o * 0.42 + q.i * 9, v * L * 0.035 - u * 2, 53), s1 = noise(o * 0.8 + q.i * 5, v * L * 0.06, 54);
        if (s0 < 0.1 + 0.5 * Math.max(0, v - 0.35) + 0.34 * u + 0.24 * e * e) continue;
        const heat = 7.6 - 4.2 * v - 1.9 * u - 1.9 * e * e + 2.6 * (s1 - 0.5) - (back ? 0.9 : 0) - (ny * o > w * 0.3 ? 0.8 : 0);
        put(p, x + nx * o, y + ny * o, heat > 6.3 ? PALE : HOT7[Math.max(1, Math.min(6, Math.floor(heat)))]);
      }
    }
    // (sparks off its tip)
    for (let j = 0; j < 4; j++) { const v = 1.02 + 0.22 * hash(q.i, j, 55), [x, y] = at(v), d = Math.round(3 * (1 - u)); for (let o = 0; o <= d; o++) put(p, x + Math.cos(q.a) * o + 7 * (hash(j, q.i, 56) - 0.5), y + Math.sin(q.a) * o * 0.7, HOT7[o > 1 ? 5 : 3]); }
  };
  // (one paving stone, a flat slab turning over: its top, two sides, lit by the heart behind or before it)
  const stone = (s: typeof stones[number]): void => {
    const e = 0.55 + 0.3 * Math.sin(s.s * 1.7), c = Math.cos(s.s), n = Math.sin(s.s), Q = ([[-1, -0.8], [0.9, -1], [1, 0.75], [-0.7, 1]] as const).map(([x, y]) => [s.x + (x * c - y * n) * s.z, s.y + (x * n + y * c) * s.z * e] as const), th = Math.max(2, s.z * 0.42), inside = (x: number, y: number): boolean => { let k = false; for (let i = 0, j = 3; i < 4; j = i++) if (Q[i][1] > y !== Q[j][1] > y && x < ((Q[j][0] - Q[i][0]) * (y - Q[i][1])) / (Q[j][1] - Q[i][1]) + Q[i][0]) k = !k; return k; };
    const hx = BURST_X - s.x, hy = BURST_Y - s.y, hl = Math.hypot(hx, hy) || 1;
    for (let y = Math.floor(s.y - s.z * 1.5); y <= s.y + s.z * 1.5 + th; y++) for (let x = Math.floor(s.x - s.z * 1.5); x <= s.x + s.z * 1.5; x++) {
      const top = inside(x, y), side = !top && (() => { for (let o = 1; o <= th; o++) if (inside(x, y - o)) return true; return false; })();
      if (!top && !side) continue;
      const toward = ((x - s.x) * hx + (y - s.y) * hy) / hl / s.z, lit = toward > 0.55 ? 2 : toward > 0.1 ? 1 : 0;
      put(p, x, y, top ? (lit === 2 ? HOT7[5] : lit ? [176, 150, 150] : [128, 126, 138]) : lit === 2 ? HOT7[3] : lit ? [98, 62, 84] : [46, 42, 58]);
    }
  };
  T.filter((q) => q.near < 0).forEach(tongue); stones.filter((s) => s.near < 0).forEach(stone);
  // (its heart: small, white-gold, pointed all round, gone first)
  const R = 21 * (1 - u) ** 0.7 * (0.6 + 0.4 * reach);
  if (R > 3) for (let y = -R * 1.5; y <= R * 1.5; y++) for (let x = -R * 1.5; x <= R * 1.5; x++) { const a = Math.atan2(y, x), r = Math.hypot(x, y * 1.15) / (R * (0.78 + 0.34 * Math.abs(Math.sin(a * 4.5 + 1)) + 0.12 * hash(Math.floor(a * 6), 2, 57))); if (r < 1) put(p, BURST_X + x, BURST_Y + y, r < 0.55 ? [255, 255, 255] : r < 0.8 ? PALE : HOT7[5]); }
  T.filter((q) => q.near >= 0).forEach(tongue); stones.filter((s) => s.near >= 0).forEach(stone);
  return p;
}

/** THE SIGNS HE COMES APART INTO: sixty, in three sizes, thrown out by the burst, sinking a little, each going out in its turn: [way, how far, when it is out, how high, which sign, how great]. The game
 * reads the same list (tools/wsboss_look_bake.ts `left`; ws_anew_paint.gd _he_is_gone). */
export const SIGN_SIZES = [7, 11, 17] as const, SIGN_HEATS = [1, 0.7, 0.4, 0.15] as const;
export const LEFT: readonly (readonly [number, number, number, number, number, number])[] = Array.from({ length: 60 }, (_, i) => [i * 2.39996 + 0.5 * hash(i, 2, 61), Math.sqrt((i + 0.6) / 60) * 196, 0.95 + (0.75 * ((i * 37) % 60)) / 60, 8 + 74 * hash(i, 4, 61) ** 1.3, i % 3 === 0 ? 0 : i % SIGN_NAMES.length, i % 6 === 0 ? 2 : i % 6 < 3 ? 1 : 0]);
/** `u` seconds since the burst: where each is from his breast, and how it burns. */
export function leftSigns(u: number): { px: Px; x: number; y: number }[] {
  const sp = 1 - (1 - c01(u / 0.8)) ** 3;
  return LEFT.filter((q) => q[2] > u).map(([a, r, off, z, n, size], i) => { const left = off - u; return { px: burningSign(SIGN_NAMES[n], SIGN_SIZES[size], SIGN_HEATS[left < 0.12 ? 3 : left < 0.3 ? 2 : left < 0.55 ? 1 : 0], Math.floor(u * 10) + i), x: Math.cos(a) * r * sp, y: 38 + Math.sin(a) * r * 0.5 * sp - z * sp + 5 * u - 2.5 * Math.sin(u * 2 + a) }; });
}
