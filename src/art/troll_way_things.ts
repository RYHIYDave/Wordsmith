// WHAT STANDS ALONG THE WAY TO THE TROLL CHIEFTAIN (troll_way.ts lays it): the trolls' old work (the stair's great steps, the terraces' walls and what is left of their parapets, a well one
// could drown an ox in, heads that have fallen), the stones over the ford; and what HE has done as he went by: a tree bitten through, a bone gnawed, a tusk broken off in a stone.
// Thick, clumsy, heavy, a little funny; no ornament, no sign. Told as everything in his hall is: on ground of height 0, where the game has it; `lower` sets it down where its ground lies.
import { capsule, h2, noise } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { UP } from './troll_way_plan';
import { BAMBOO, BARK, BONE, EARTH, EMBER, FIRE, GRASS, HEART, HIDE, LEAF, MOSS, PALM, PAVE, STONE, STRAW, TUSK, ab, at2, block, cutOut, egg, fr, hy, melt, mn, mossy, mx, round, turned, worn } from './troll_city_things';
import type { Put } from './troll_city_things';

/** A thing told on ground of height 0 at a place of the game, set down on ground of height `z`: it comes out on the same dot of the screen, at the same depth. */
export function lower(p: Put, z: number): Put {
  if (!z) return p;
  const s = z * UP, b = p.box, m = p.m, mv = (f: F3): F3 => (x, y, h) => f(x - s, y - s, h - z);
  return { ...p, f: mv(p.f), m: typeof m === 'number' ? m : mv(m), v: p.v && mv(p.v), paint: p.paint && ((x, y, h, a, c, d) => p.paint!(x - s, y - s, h - z, a, c, d)), slice: p.slice && ((x, y) => p.slice!(x - s, y - s)), box: [b[0] + s, b[1] + s, b[2] + z, b[3] + s, b[4] + s, b[5] + z], d: p.d ?? (b[0] + b[1] + b[3] + b[4]) / 2 };
}

// ------------------------------------------------------------------------------------------------------------------------------------------ the trolls' masonry
/** ROUGH BLOCKS IN COURSES, no two alike: `u` along the wall, `h` up it: [which course, which block, how far from its nearest edge]. */
const course = (u: number, h: number, H: number, L: number, s: number): [number, number, number] => {
  const q = h / H + 0.05 * Math.sin(u * 1.3 + s), j = Math.floor(q), k = u / L + (j & 1) * 0.47 + 0.34 * h2(j, s, 2) + 0.04 * (q - j), i = Math.floor(k);
  return [j, i, mn(mn(k - i, 1 - k + i) * L, mn(q - j, 1 - q + j) * H)];
};
/** A TERRACE'S WALL along x: its face at `y`, from x0 to x1, from height z0 up to z1; `gap`: left open for the flight, [middle, half]. */
export function terrace(x0: number, x1: number, y: number, z0: number, z1: number, gap: [number, number], s: number): Put[] {
  const H = 0.46, out: Put[] = [];
  const f: F3 = (x, Y, z) => {
    const [j, i, g] = course(x, z - z0, H, 1.12, s), w = 0.34 + 0.12 * h2(i, j, s + 3) - 0.1 * mx(0, 1 - g / 0.09) + 0.03 * noise(x * 5, z * 5, s), hole = gap[1] - ab(x - gap[0]);
    // (each course a little back from the one under it; its head not level)
    return mx(Y - y - w + 0.07 * (z - z0), y - 0.6 - Y, z - z1 - 0.02 - 0.07 * noise(x * 1.7, 3, s), hole, x0 - x, x - x1) * 0.8;
  };
  for (const [a, b] of [[x0, gap[0] - gap[1]], [gap[0] + gap[1], x1]]) {
    // (cut into stretches, so that a dot asks only the one it is at)
    const n = Math.ceil((b - a) / 3);
    for (let k = 0; k < n; k++) { const p = a + ((b - a) * k) / n, q = a + ((b - a) * (k + 1)) / n; out.push({ f, box: [p, y - 0.6, z0 - 0.05, q, y + 0.62, z1 + 0.12], stand: false, d: p + y - 2 * z0 * UP,
      m: (x, Y, z) => { const [j, i, g] = course(x, z - z0, H, 1.12, s), n1 = noise(x * 1.5 + 4, z * 1.8 + Y, s) * 0.7 + noise(x * 5, z * 5, s + 1) * 0.3 + (z > z1 - 0.12 ? 0.2 : 0) + mx(0, 0.35 - (z - z0)) * 0.55 + (g < 0.035 ? 0.1 : 0) + 0.12 * (h2(i, j, s + 9) - 0.5); return n1 > 0.72 ? MOSS : STONE; },
      v: (x, Y, z) => { const [j, i, g] = course(x, z - z0, H, 1.12, s); return worn(x, Y, z, s) + (h2(i, j, s + 5) - 0.5) * 1.0 + (g < 0.03 ? -1.6 : g < 0.07 ? 0.35 : 0) + (noise(x * 7, 3, s + 4) > 0.74 && z < z1 - 0.3 ? -0.5 : 0); } }); }
  }
  return out;
}
/** A FLIGHT FOR TROLLS: `n` steps from (y1, z0) up to (y0, z1), each as high as a man's thigh, their edges broken; down its middle, where everybody smaller has gone up, blocks laid as steps between. */
export function flight(x: number, half: number, y0: number, y1: number, z0: number, z1: number, n: number, s: number): Put[] {
  const R = (z1 - z0) / n, T = (y1 - y0) / n, out: Put[] = [];
  for (let k = 0; k < n; k++) {
    const front = y1 - k * T, top = z0 + (k + 1) * R;
    const seg = (u: number): [number, number] => { const q = u / 1.5 + 0.4 * h2(k, s, 1) + 0.5 * (k & 1), i = Math.floor(q); return [i, mn(q - i, 1 - q + i) * 1.5]; };
    out.push({
      f: (X, Y, z) => {
        const [i, g] = seg(X - x), back = 0.07 * h2(i, k, s + 2), low = 0.05 * h2(i, k, s + 3), e = 0.05 * mx(0, 1 - g / 0.08), broke = h2(i, k, s + 4) > 0.72 ? egg(X, Y, z, x + (i + 0.5 - 0.4 * h2(k, s, 1) - 0.5 * (k & 1)) * 1.5 + 0.5, front, top, 0.4, 0.26, 0.24) : 9;
        const a = Y - front + back + e, c = z - top + low + e;
        return mx(hy(mx(0, a + 0.05), mx(0, c + 0.05)) - 0.05 + mn(0, mx(a + 0.05, c + 0.05)), ab(X - x) - half, y0 - 0.3 - Y, -broke) * 0.85;
      }, box: [x - half, y0 - 0.3, z0 - 0.05, x + half, front + 0.05, top + 0.05], stand: false, d: x + front - 0.5 - 2 * z0 * UP,
      m: (X, Y, z) => { const [, g] = seg(X - x), rim = half - ab(X - x), n1 = noise(X * 1.6 + 4, Y * 1.6 + z * 2, s) * 0.7 + noise(X * 6, Y * 6 + z * 6, s + 1) * 0.3 + mx(0, 0.9 - rim) * 0.26 + (z < top - R + 0.12 ? 0.1 : 0) - (rim > 1.5 ? 0.06 : 0); return n1 > 0.74 ? MOSS : g < 0.02 ? EARTH : PAVE; },
      v: (X, Y, z) => { const [i, g] = seg(X - x); return -0.5 + (h2(i, k, s + 5) - 0.5) * 0.9 + (noise(X * 5, Y * 5 + z * 5, s + 6) - 0.5) * 0.9 + (g < 0.03 ? -1.5 : 0) + (z < top - 0.09 && z > top - 0.13 ? 0 : 0); },
    });
    // (the steps between: two flat blocks against each riser, never quite straight)
    for (let q = 0; q < 2; q++) {
      const cx = x - 0.62 + q * 1.24 + (h2(k, q, s + 7) - 0.5) * 0.2, w = 0.5 + 0.1 * h2(k, q, s + 8), t = (h2(k, q, s + 9) - 0.5) * 0.24, h = R * (0.44 + 0.12 * h2(k, q, s + 10)), D = 0.2, V = turned(cx, front + D * 0.55, t);
      out.push({ f: V((u, v, z) => block(u, v, z - (top - R), 0, 0, h / 2 - 0.1, w, D, h / 2 + 0.1, 0.05) * 0.9), m: (X, Y, z) => (noise(X * 3, Y * 3 + z * 3, s + 11) > 0.74 ? MOSS : PAVE), v: (X, Y, z) => -0.2 + worn(X, Y, z, s + 12) * 0.7, box: [cx - 0.75, front - 0.25, top - R - 0.05, cx + 0.75, front + 0.55, top - R + h + 0.08], stand: false, d: x + front - 2 * z0 * UP });
    }
  }
  return out;
}
/** WHAT IS LEFT OF A PARAPET along x: blocks on end, some gone, some over. */
export function parapet(x0: number, x1: number, y: number, z: number, s: number): Put[] {
  const out: Put[] = [];
  for (let x = x0 + 0.5, i = 0; x < x1 - 0.3; i++) {
    const w = 0.34 + 0.22 * h2(i, s, 1), h = 0.2 + 0.2 * h2(i, s, 2), gone = h2(i, s, 3) > 0.76, lean = (h2(i, s, 4) - 0.5) * 0.22, t = (h2(i, s, 5) - 0.5) * 0.2, X = x + w, Y = y + (h2(i, s, 6) - 0.5) * 0.08;
    if (!gone) out.push({ f: turned(X, Y, t)((u, v, q) => block(u, v, q - z - u * lean, 0, 0, h, w, 0.24, h, 0.07) * 0.88), m: (a, b, q) => (noise(a * 2.2, b * 2.2 + q * 2, s + i) + (q > z + h * 2 - 0.1 ? 0.22 : 0) > 0.7 ? MOSS : STONE), v: (a, b, q) => worn(a, b, q, s + i) + 0.2, box: [X - w - 0.12, Y - 0.4, z - 0.1, X + w + 0.12, Y + 0.4, z + h * 2 + 0.16], stand: true, d: X + Y - 2 * z * UP });
    x += w * 2 + 0.05 + (gone ? 0.1 : 0) + 0.22 * h2(i, s, 7);
  }
  return out;
}
/** THE WELL, one could drown an ox in it: a ring of blocks to a man's chest; two posts, a beam, a bucket as large as a barrel that hangs from it by a rope as thick as an arm. */
export function well(X: number, Y: number, s: number): Put[] {
  const R = 1.22, W = 0.33, H = 0.92, an = (x: number, y: number): number => (at2(x - X, y - Y) / 6.2832 + 1) * 9, top = (i: number): number => H - 0.16 * h2(i, s, 1);
  const cell = (x: number, y: number, z: number): [number, number, number] => { const j = Math.floor(z / 0.34), k = an(x, y) + 0.5 * (j & 1) + 0.3 * h2(j, s, 2), i = Math.floor(k); return [i, j, mn(mn(k - i, 1 - k + i) * 0.85, mn(fr(z / 0.34), 1 - fr(z / 0.34)) * 0.34)]; };
  const P: [number, number][] = [[-1.42 * 0.7071, 1.42 * 0.7071], [1.42 * 0.7071, -1.42 * 0.7071]], bx = 0.16, bucket = (x: number, y: number, z: number): number => { const r = hy(x - X - bx, y - Y + bx), q = z - 1.16; return mx(r - 0.36 - 0.05 * q, ab(q - 0.32) - 0.32, -mx(r - 0.3 - 0.05 * q, 0.06 - q)); };
  return [
    { f: (x, y, z) => { const r = hy(x - X, y - Y), [i, , g] = cell(x, y, z); return mx(ab(r - R) - W - 0.05 * h2(i, 5, s) + 0.06 * mx(0, 1 - g / 0.07), z - top(Math.floor(an(x, y))), -z) * 0.85; }, m: (x, y, z) => { const r = hy(x - X, y - Y); return r < R - W + 0.06 && z < H - 0.2 ? (z < 0.25 ? HEART : MOSS) : mossy(x, y, z, H, s); }, v: (x, y, z) => { const [i, j, g] = cell(x, y, z), r = hy(x - X, y - Y); return worn(x, y, z, s) + (h2(i, j, s + 5) - 0.5) * 0.9 + (g < 0.025 ? -1.5 : 0) - (r < R - W + 0.06 ? 1.6 + (H - z) * 2 : 0); }, box: round(X, Y, 1.72, H + 0.05), stand: false, d: X + Y },
    { f: (x, y, z) => mx(hy(x - X, y - Y) - R + W, ab(z - 0.1) - 0.05), m: HEART, v: (x, y) => 0.4 + (fr((x + y) * 1.7 + 0.3 * Math.sin((x - y) * 5)) < 0.16 ? 2.4 : 0), box: round(X, Y, R, 0.16), stand: false, d: X + Y - 0.1 },
    { f: (x, y, z) => { let e = capsule(x, y, z, [X + P[0][0] * 1.16, Y + P[0][1] * 1.16, 2.46], [X + P[1][0] * 1.14, Y + P[1][1] * 1.14, 2.56], 0.13, 0.11); for (const [a, b] of P) e = mn(e, capsule(x, y, z, [X + a, Y + b, 0], [X + a * 0.94, Y + b * 0.94, 2.5], 0.17, 0.13), capsule(x, y, z, [X + a * 0.94, Y + b * 0.94, 2.4], [X + a * 0.94 + 0.16, Y + b * 0.94 + 0.16, 2.78], 0.08, 0.05)); e = mn(e, hy(x - X - bx - 0.02 * Math.sin(z * 9), y - Y + bx) - 0.035 + mx(0, 1.72 - z) * 9 + mx(0, z - 2.5) * 9); return mn(e, mx(ab(hy(x - X - bx, y - Y + bx, (z - 2.5) * 0.9) - 0.17) - 0.045, ab((x - y) - (X - Y) - 2 * bx) - 0.2)) * 0.9; }, m: BARK, v: (x, y, z) => 0.3 + (fr((z + (x - y) * 0.6) * 5) < 0.2 ? -0.8 : 0), box: round(X, Y, 1.75, 2.9), stand: true, d: X + Y + 0.6 },
    { f: (x, y, z) => mn(bucket(x, y, z), mx(ab(hy(x - X - bx, y - Y + bx) - 0.38) - 0.02, mn(ab(z - 1.3), ab(z - 1.66)) - 0.035), capsule(ab((x - X - bx) - (y - Y + bx)) * 0.7071, x - X - bx + y - Y + bx, z, [0.38, 0, 1.7], [0, 0, 2.02], 0.025, 0.025)) * 0.85, m: (x, y, z) => (mn(ab(z - 1.3), ab(z - 1.66)) < 0.036 && hy(x - X - bx, y - Y + bx) > 0.36 ? BARK : PALM), v: (x, y) => (fr(an(x - bx, y + bx) * 1.6) < 0.16 ? -1.6 : 0.4), box: [X + bx - 0.5, Y - bx - 0.5, 1.1, X + bx + 0.5, Y - bx + 0.5, 2.1], stand: true, d: X + Y + 0.62 },
  ];
}

// ------------------------------------------------------------------------------------------------------------------------------------------ the ford
/** A STEPPING STONE: a boulder worn flat, its shoulders wet and dark, moss lying over its top like a cloth. */
export function stepStone(X: number, Y: number, r: number, s: number): Put {
  const t = h2(s, 1) * 3, k = 0.72 + 0.2 * h2(s, 2), H = 0.2 + 0.1 * h2(s, 3), V = turned(X, Y, t), bump = (u: number, w: number): number => { const a = at2(u, w); return 1 + 0.07 * Math.sin(a * 3 + s) + 0.05 * Math.sin(a * 5 + s * 2.3); };
  const at = (u: number, w: number, z: number): number => { const q = hy(u, w / k) / bump(u, w / k); return melt(mx(q - r + 0.16 * mx(0, z) * mx(0, z) * 6, z - H - 0.05 * noise(u * 3, w * 3, s)), 9, 0.01); };
  return { f: V((u, w, z) => mx(at(u, w, z), -z - 0.1) * 0.75), m: V((u, w, z) => (z > H - 0.09 + 0.12 * (noise(u * 4 + s, w * 4, s) - 0.5) && noise(u * 2.2 + 5, w * 2.2, s + 1) > 0.34 ? MOSS : STONE)), v: V((u, w, z) => (z < 0.1 ? -1.7 : z < 0.15 ? -0.7 : 0) + (noise(u * 3.4, w * 3.4 + z * 3, s + 2) - 0.5) * 1.3), box: round(X, Y, r * 1.15, H + 0.12), stand: false, d: X + Y };
}
/** A BOULDER at a bank or in the grass. */
export function boulder(X: number, Y: number, r: number, h: number, s: number, stand = false): Put {
  const t = h2(s, 1) * 3, V = turned(X, Y, t), n = (u: number, w: number, z: number): number => 0.16 * r * (noise(u * 2.4 / r + s, w * 2.4 / r + z * 2, s) - 0.5);
  return { f: V((u, w, z) => { let e = egg(u, w, z, 0, 0, h * 0.35, r, r * 0.78, h * 0.68) + n(u, w, z); e = mx(e, (u * 0.6 + z * 0.8) - h * 0.72 - 0.1 * r, (-w * 0.7 + z * 0.7) - h * 0.7, (w * 0.8 - u * 0.4) - r * 0.6); return e * 0.72; }), m: V((u, w, z) => (noise(u * 2.6 + 3, w * 2.6 + z, s) + (z > h * 0.72 ? 0.28 : 0) + mx(0, 0.14 - z) * 1.2 > 0.74 ? MOSS : STONE)), v: V((u, w, z) => (noise(u * 3, w * 3 + z * 4, s + 2) - 0.5) * 1.5 + (noise(u * 8, w * 8 + z * 8, s + 3) > 0.74 ? -0.6 : 0)), box: round(X, Y, r * 1.1, h * 1.08), stand, d: X + Y };
}
/** Reeds at the water: stiff stalks, a few with a brown head. */
export function reeds(X: number, Y: number, k: number, s: number): Put {
  const R = Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = 0.42 * k * Math.sqrt(h2(i, s, 1)); return { a: [X + Math.cos(a) * r, Y + Math.sin(a) * r, 0], b: [X + Math.cos(a) * r * 1.5 + (h2(i, s, 2) - 0.5) * 0.3, Y + Math.sin(a) * r * 1.5 + (h2(i, s, 3) - 0.5) * 0.3, k * (0.9 + 0.8 * h2(i, s, 4))], head: i % 3 === 0 }; });
  return { f: (x, y, z) => { let e = 9; for (const q of R) { e = mn(e, capsule(x, y, z, q.a, q.b, 0.036, 0.016)); if (q.head) e = mn(e, capsule(x, y, z, q.b.map((v, i) => q.a[i] + (v - q.a[i]) * 0.8), q.b, 0.055, 0.05)); } return e; }, m: (x, y, z) => { for (const q of R) if (q.head && capsule(x, y, z, q.b.map((v, i) => q.a[i] + (v - q.a[i]) * 0.8), q.b, 0.06, 0.055) < 0.02) return HIDE; return LEAF; }, v: (_x, _y, z) => -0.9 + z * 1.2, box: round(X, Y, 0.95 * k, 1.8 * k), stand: true, d: X + Y };
}

// ------------------------------------------------------------------------------------------------------------------------------------------ what he has done
/** (a bite out of something: scallops side by side along a bow, each tooth's groove) */
const bite = (a: number, b: number, r: number, n: number): number => { const t = (Math.atan2(b, a) / 3.1416) * n, q = fr(t) - 0.5; return hy(a, b) - r + 0.16 * r * q * q * 4; };
/** A TREE BITTEN THROUGH: its stump, half as high as he is, a bow of teeth gone out of it on the side of the way; its trunk lies as it fell, the other half of the same bite at its end. `t`: which way it fell. */
export function bitten(X: number, Y: number, t: number, s: number): Put[] {
  const R = 0.72, H = 1.5, skin = (u: number, w: number, s1: number): number => { const a = at2(u, w); return 1 + 0.06 * Math.sin(a * 7 + s1) + 0.04 * Math.sin(a * 13); }, V = turned(X, Y, t), long = 5.4, r1 = 0.62;
  const raw = (q: number): number => (fr(q * 9) < 0.3 ? -1.1 : 0.5);
  const stump = (u: number, w: number, z: number): number => { const f = 1 + 0.75 * mx(0, 0.45 - z) ** 1.5; return mx(hy(u, w) - R * f * skin(u, w, s), z - H - 0.5 * u - 0.16 * Math.sin(w * 11) - 0.08 * Math.sin(w * 23 + u * 9), -bite(u + 1.02, z - H + 0.12, 0.92, 4) * 1); };
  const log = (u: number, w: number, z: number): number => { const y = z - r1 * 0.86 + 0.02 * u, k = 1 - 0.05 * (u - 1); return mx(hy(w - 0.1 * Math.sin(u * 0.8), y) - r1 * k * skin(w, y, s + 3), 1.15 + 0.3 * Math.sin(w * 7) * 0.4 - u, u - long - 0.2 * Math.sin(w * 9 + y * 7), -bite(u - 0.72, y - 0.42, 0.86, 4)); };
  return [
    { f: V((u, w, z) => stump(u, w, z) * 0.75), m: V((u, w, z) => (bite(u + 1.02, z - H + 0.12, 0.92, 4) < 0.07 || z > H + 0.5 * u - 0.24 ? (hy(u, w) > R * 0.86 ? BARK : STRAW) : noise(u * 2.6, w * 2.6 + z, s) + mx(0, 0.4 - z) * 0.5 > 0.68 ? MOSS : BARK)), v: V((u, w, z) => (bite(u + 1.02, z - H + 0.12, 0.92, 4) < 0.07 || z > H + 0.5 * u - 0.24 ? raw(w * 0.8 + z * 0.1) - 0.9 : (fr(at2(u, w) * 3.3 + z * 0.3) < 0.24 ? -1.5 : 0.2))), box: round(X, Y, 1.35, H + 0.55), stand: true, d: X + Y },
    { f: V((u, w, z) => log(u, w, z) * 0.75), m: V((u, w, z) => { const y = z - r1 * 0.86; return bite(u - 0.72, y - 0.42, 0.86, 4) < 0.07 || u < 1.32 ? STRAW : u > long - 0.16 ? STRAW : noise(u * 1.4, w * 3 + z, s + 1) + (z > r1 * 1.4 ? 0.24 : 0) > 0.7 ? MOSS : BARK; }), v: V((u, w, z) => { const y = z - r1 * 0.86; return bite(u - 0.72, y - 0.42, 0.86, 4) < 0.07 || u < 1.32 ? raw(w * 0.9 + y * 0.3) - 0.8 : u > long - 0.16 ? (fr(hy(w, y) * 7) < 0.4 ? -1.2 : 0) - 0.8 : (fr(at2(w, y) * 3 + u * 0.1) < 0.24 ? -1.5 : 0.2); }), box: [X + mn(0.4 * Math.cos(t), long * Math.cos(t)) - 0.9, Y + mn(0.4 * Math.sin(t), long * Math.sin(t)) - 0.9, 0, X + mx(0.4 * Math.cos(t), long * Math.cos(t)) + 0.9, Y + mx(0.4 * Math.sin(t), long * Math.sin(t)) + 0.9, 1.35], stand: true, d: X + Y + (Math.cos(t) + Math.sin(t)) * long * 0.5 },
  ];
}
/** A GREAT BONE he has gnawed: a thigh as long as two men, grooves of teeth along it, one end cracked open. */
export function greatBone(X: number, Y: number, t: number, k: number, s: number): Put {
  const V = turned(X, Y, t), knob = (u: number, w: number, z: number, q: number): number => mn(egg(u, w, z, 1.42 * q, 0.2, 0.3, 0.32, 0.27, 0.27), egg(u, w, z, 1.4 * q, -0.19, 0.27, 0.3, 0.26, 0.26));
  const at = (u: number, w: number, z: number): number => { let e = melt(capsule(u, w, z, [-1.3, 0, 0.26], [1.3, 0, 0.28], 0.17 - 0.03 * Math.cos(u * 1.5), 0.17), mn(knob(u, w, z, 1), knob(u, w, z, -1)), 0.16); for (const q of [-0.72, -0.5, -0.26, 0.34, 0.56]) e = cutOut(e, hy(u - q - 0.1 * w, z - 0.46) - 0.055, 0.02); return cutOut(e, mx(hy(u - 1.5, w + 0.1, z - 0.42) - 0.2, 0), 0.04); };
  return { f: V((u, w, z) => at(u / k, w / k, z / k) * k * 0.85), m: V((u, w, z) => (z < 0.07 && noise(u * 3, w * 3, s) > 0.5 ? MOSS : BONE)), v: V((u, w, z) => 0.3 + (noise(u * 2.5 / k, w * 5 + z * 5, s) - 0.5) * 1.3 + (fr((z + w) * 4 + 0.2 * Math.sin(u * 3)) < 0.1 ? -0.7 : 0)), box: round(X, Y, 1.85 * k, 0.62 * k), stand: true, d: X + Y };
}
/** THE STONE WITH HIS TUSK IN IT: a standing block, as high as two men, split by it from above; it stuck, and he went on without. */
export function tuskStone(X: number, Y: number, s: number): Put[] {
  const lean = 0.1, own = (x: number, y: number, z: number): [number, number, number] => { const a = (x - X - y + Y) * 0.7071, b = (x - X + y - Y) * 0.7071; return [a - lean * z, b + 0.06 * z, z]; };
  const T = [[-0.16, 0.72, 1.86, 0.27], [0.12, 1.04, 2.02, 0.25], [0.52, 1.24, 2.34, 0.2], [0.8, 1.2, 2.82, 0.13], [0.84, 1.02, 3.2, 0.03]], root = [[-0.16, 0.72, 1.86, 0.27], [-0.42, 0.2, 1.72, 0.27]];
  const tusk = (a: number, b: number, z: number): number => { let e = capsule(a, b, z, root[0], root[1], 0.27, 0.27); for (let i = 1; i < T.length; i++) e = melt(e, capsule(a, b, z, T[i - 1], T[i], T[i - 1][3], T[i][3]), 0.05); return e; };
  const split = (a: number, z: number): number => ab(a + 0.18 + 0.12 * Math.sin(z * 4.1) + 0.05 * Math.sin(z * 11)) - 0.02 - 0.055 * mx(0, z - 0.7);
  const rock = (a: number, b: number, z: number): number => { let e = block(a, b, z, 0, 0, 1.2, 0.98 - 0.12 * z * 0.5, 0.62, 1.42, 0.2) + 0.09 * (noise(a * 2.1, z * 2.1 + b, s) - 0.5); e = mx(e, (a * 0.5 + z * 0.87) - 2.3, (-a * 0.75 + z * 0.66) - 2.0); return mx(e, -mx(split(a, z), 0.5 - z)); };
  return [
    { f: (x, y, z) => { const [a, b, c] = own(x, y, z); return mx(rock(a, b, c), -tusk(a, b, c) - 0.03) * 0.8; }, m: (x, y, z) => { const [a, b, c] = own(x, y, z); return split(a, c) < 0.05 && c > 0.5 ? HEART : noise(a * 2 + 3, c * 2 + b * 2, s) + (c > 2.2 ? 0.2 : 0) + mx(0, 0.5 - c) * 0.5 - (ab(a) < 0.5 && c > 1.2 ? 0.2 : 0) > 0.7 ? MOSS : STONE; }, v: (x, y, z) => { const [a, b, c] = own(x, y, z); return worn(x, y, z, s) + (ab(split(a, c) - 0.09) < 0.03 ? 0.7 : 0) + (fr(c * 1.3 + 0.2 * Math.sin(a * 3) + b) < 0.06 ? -0.8 : 0); }, box: round(X, Y, 1.35, 2.85), stand: true, d: X + Y },
    { f: (x, y, z) => { const [a, b, c] = own(x, y, z); return tusk(a, b, c) * 0.85; }, m: TUSK, v: (x, y, z) => { const [a, b, c] = own(x, y, z); return 0.5 + (ab(fr((c + a * 0.6) * 2.3) - 0.5) > 0.45 ? -1.1 : 0) + (noise(a * 4, b * 4 + c * 3, s + 1) - 0.5) * 1.0; }, box: round(X, Y, 1.7, 3.3), stand: true, d: X + Y + 0.5 },
  ];
}
/** A STONE HAND that stands up out of the ground, as if somebody were lying under it and asked for something: a broad palm, four thick fingers, one broken off. */
export function stoneHand(X: number, Y: number, yaw: number, k: number, s: number): Put {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), own = (x: number, y: number, z: number): [number, number, number] => { const a = (x - X - y + Y) * 0.7071, b = (x - X + y - Y) * 0.7071; return [(a * cy - b * sy) / k, (a * sy + b * cy) / k, z / k]; };
  const at = (a: number, b: number, z: number): number => {
    let e = melt(capsule(a, b, z, [0, -0.1, -0.3], [0, -0.06, 0.5], 0.4, 0.44), block(a, b, z, 0, 0, 0.98, 0.62, 0.27, 0.5, 0.2), 0.24);
    e = cutOut(e, egg(a, b, z, 0.04, 0.42, 1.0, 0.4, 0.24, 0.36), 0.1);
    const F = [[-0.46, 0, 1.36, -0.62, 0.12, 1.92, -0.56, 0.46, 2.22, 0.17], [-0.04, 0, 1.46, -0.06, 0.12, 2.14, -0.02, 0.5, 2.5, 0.18], [0.4, 0, 1.38, 0.52, 0.1, 1.84, 0.54, 0.16, 1.9, 0.17], [0.56, 0.05, 0.86, 1.0, 0.2, 1.1, 1.14, 0.5, 1.46, 0.17]];
    for (const q of F) e = melt(e, mn(capsule(a, b, z, q.slice(0, 3), q.slice(3, 6), q[9] + 0.02, q[9]), capsule(a, b, z, q.slice(3, 6), q.slice(6, 9), q[9], q[9] - 0.03)), 0.07);
    return e;
  };
  return { f: (x, y, z) => { const [a, b, c] = own(x, y, z); return at(a, b, c) * k * 0.8; }, m: (x, y, z) => { const [a, b, c] = own(x, y, z); return noise(a * 2.2 + 3, c * 2 + b * 2, s) + (c > 1.4 ? 0.1 : 0) + (at(a, b, c + 0.08) > at(a, b, c) + 0.05 ? 0.18 : 0) + mx(0, 0.5 - c) * 0.5 > 0.74 ? MOSS : STONE; }, v: (x, y, z) => { const [a, , c] = own(x, y, z); return worn(x, y, z, s) + 0.2 + (ab(fr(c * 1.35) - 0.5) > 0.475 && c < 1.4 ? -1.1 : 0) + (ab(a) < 0.03 && c < 1.3 ? -0.4 : 0); }, box: round(X, Y, 1.5 * k, 2.8 * k), stand: true, d: X + Y };
}

// ------------------------------------------------------------------------------------------------------------------------------------------ the hunters' camp
/** THE CAGE: trunks as thick as a leg for its posts, bamboo bars tied across, a lid of the same. Large enough for an ox. `t` which way it stands; `broken`: its front struck in, the lid hanging. */
export function cage(X: number, Y: number, t: number, s: number, broken = false): Put[] {
  const V = turned(X, Y, t), A = 1.15, B = 0.92, H = 1.62, rods: { a: number[]; b: number[]; r: number; k: number }[] = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) rods.push({ a: [a * A, b * B, -0.1], b: [a * A * 0.97 + 0.05 * h2(a, b, s), b * B * 0.98, H + 0.2 + 0.14 * h2(a, b, s + 1) - (broken && b > 0 && a > 0 ? 0.7 : 0)], r: 0.11, k: 1 });
  for (const z of [0.12, H]) {
    for (const b of [-1, 1]) if (!(broken && b > 0)) rods.push({ a: [-A - 0.16, b * (B + 0.06), z], b: [A + 0.2, b * (B + 0.04), z + 0.04], r: 0.08, k: 1 });
    for (const a of [-1, 1]) rods.push({ a: [a * (A + 0.07), -B - 0.18, z + 0.1], b: [a * (A + 0.05), B + 0.16, z + 0.08 - (broken && z > 1 && a > 0 ? 0.6 : 0)], r: 0.08, k: 1 });
  }
  for (let i = 0; i < 6; i++) for (const b of [-1, 1]) { const u = -A + 0.33 + i * 0.33, off = broken && b > 0; if (off && (i === 2 || i === 3)) continue; rods.push(off ? { a: [u, B, 0.05], b: [u + 0.3 * (h2(i, 5, s) - 0.5), B + 0.1 + 0.5 * h2(i, 6, s), 0.35 + 0.5 * h2(i, 7, s)], r: 0.05, k: 0 } : { a: [u + 0.04 * h2(i, b, s), b * B, 0.05], b: [u + 0.05 * (h2(i, b, s + 2) - 0.5), b * B, H], r: 0.05, k: 0 }); }
  for (let i = 0; i < 4; i++) for (const a of [-1, 1]) { const w = -B + 0.37 + i * 0.37; rods.push({ a: [a * A, w, 0.05], b: [a * A, w + 0.05 * (h2(i, a, s + 3) - 0.5), broken && a > 0 && i > 1 ? H - 0.6 : H], r: 0.05, k: 0 }); }
  for (let i = 0; i < 5; i++) { const u = -A + 0.38 + i * 0.4; rods.push({ a: [u, -B - 0.12, H + 0.1], b: [u + 0.06 * (h2(i, 3, s) - 0.5), broken ? B - 0.25 : B + 0.14, broken ? H - 0.12 * i - 0.1 : H + 0.1], r: 0.055, k: 0 }); }
  if (broken) for (let i = 0; i < 4; i++) rods.push({ a: [-0.7 + 0.45 * i, B + 0.5 + 0.3 * h2(i, 8, s), 0.05], b: [-0.3 + 0.45 * i, B + 0.35 + 0.7 * h2(i, 9, s), 0.07], r: 0.05, k: 0 });
  const all = (u: number, w: number, z: number): [number, number] => { let e = 9, k = 0; rods.forEach((q, i) => { const c = capsule(u, w, z, q.a, q.b, q.r, q.r * 0.9); if (c < e) (e = c), (k = i); }); return [e, k]; };
  const ties = (u: number, w: number, z: number): number => mn(hy(ab(u) - A, ab(w) - B - 0.02, (z - 0.14) * 0.8) - 0.17, broken && u > 0 && w > 0 ? 9 : hy(ab(u) - A, ab(w) - B - 0.02, (z - H - 0.04) * 0.8) - 0.17);
  return [{ f: V((u, w, z) => mn(all(u, w, z)[0], ties(u, w, z) + 0.015 * Math.sin((u + w + z) * 60)) * 0.9), m: V((u, w, z) => { const [e, k] = all(u, w, z); return ties(u, w, z) < e ? PALM : rods[k].k ? BARK : BAMBOO; }), v: V((u, w, z) => { const [e, k] = all(u, w, z); return ties(u, w, z) < e ? (fr((u + w + z * 2) * 8) < 0.4 ? -1 : 0.3) : rods[k].k ? 0.3 + (fr((u + w) * 5 + z * 2) < 0.2 ? -0.9 : 0) : (fr((rods[k].a[2] === rods[k].b[2] ? w : z) / 0.36 + h2(k, 3)) < 0.1 ? -1.5 : 0.1) + (h2(k, 7) - 0.5) * 0.9; }), box: round(X, Y, broken ? 2.1 : 1.75, H + 0.45), stand: true, d: X + Y }];
}
/** THE FRAME THE GREAT LOG HANGS IN: two pairs of poles crossed at their heads, a ridge across. The log itself is Godot's: it swings (jungle/hunters_traps.gd). `t` which way the ridge runs, `w` half as wide. */
export function gallows(X: number, Y: number, t: number, w: number, h: number, s: number): Put[] {
  const V = turned(X, Y, t), ends = [-1, 1].map((q) => ({ f: V((u, v, z) => mn(capsule(u, v, z, [q * w, -0.95, 0], [q * w * 0.98, 0.14, h + 0.3], 0.13, 0.09), capsule(u, v, z, [q * w, 0.95, 0], [q * w * 0.98, -0.14, h + 0.34], 0.13, 0.09), capsule(u, v, z, [q * w, -0.62, h * 0.36], [q * w, 0.62, h * 0.4], 0.07, 0.06), hy(u - q * w * 0.98, v, (z - h + 0.02) * 0.7) - 0.16) * 0.92), q }));
  const out: Put[] = ends.map(({ f, q }) => { const cx = X + Math.cos(t) * q * w, cy = Y + Math.sin(t) * q * w; return { f, m: V((u, v, z) => (hy(u - q * w * 0.98, v, (z - h + 0.02) * 0.7) < 0.18 ? PALM : BARK)), v: V((_u, v, z) => 0.4 + (fr(z * 2.3 + v) < 0.12 ? -1.1 : 0) + (noise(v * 9, z * 3, s) - 0.5) * 1.2), box: round(cx, cy, 1.15, h + 0.45), stand: true, d: cx + cy }; });
  out.push({ f: V((u, v, z) => capsule(u, v, z, [-w - 0.4, 0, h + 0.12], [w + 0.45, 0, h + 0.18], 0.12, 0.1) * 0.95), m: BARK, v: V((u) => 0.5 + (fr(u * 3) < 0.14 ? -1 : 0)), box: round(X, Y, w + 0.6, h + 0.4, h - 0.1), stand: true, d: X + Y + 0.02 });
  return out;
}
/** A LOG THEY SIT ON: a trunk, sat to a hollow in the middle. */
export function bench(X: number, Y: number, t: number, s: number): Put {
  const V = turned(X, Y, t), L = 1.7, R = 0.36;
  return { f: V((u, w, z) => mx(hy(w, z - R * 0.8) - R * (1 + 0.05 * Math.sin(at2(w, z - 0.3) * 6)), ab(u) - L, z - R * 1.72 + 0.3 * Math.exp(-((u / 0.62) ** 2))) * 0.8), m: V((u, _w, z) => (ab(u) > L - 0.03 ? STRAW : z > R * 1.5 - 0.3 * Math.exp(-((u / 0.62) ** 2)) && ab(u) < 0.8 ? HIDE : BARK)), v: V((u, w, z) => (ab(u) > L - 0.03 ? (fr(hy(w, z - 0.3) * 9) < 0.4 ? -1.6 : -0.6) : (fr(at2(w, z - 0.3) * 3 + u * 0.2) < 0.22 ? -1.3 : 0.3))), box: round(X, Y, L + 0.2, R * 2), stand: true, d: X + Y + noise(s, 1) * 0 };
}
/** SPEARS leaned together, their hooks up: a pole for a man's mast each. */
export function spears(X: number, Y: number, s: number): Put {
  const P = Array.from({ length: 5 }, (_, i) => { const a = i * 1.256 + 0.3; return { a: [X + Math.cos(a) * 0.62, Y + Math.sin(a) * 0.62, 0], b: [X - Math.cos(a) * 0.2, Y - Math.sin(a) * 0.2, 2.3 + 0.35 * h2(i, s, 1)], c: a }; });
  const tip = (q: typeof P[0]): [number[], number[], number[]] => { const u = [q.b[0] - q.a[0], q.b[1] - q.a[1], q.b[2]], l = hy(u[0], u[1], u[2]), n = u.map((v) => v / l), o = [-Math.cos(q.c), -Math.sin(q.c), 0]; return [q.b.map((v, i) => v + n[i] * 0.42), q.b.map((v, i) => v + n[i] * 0.05 + o[i] * 0.24), q.b.map((v, i) => v - n[i] * 0.16 + o[i] * 0.2)]; };
  const head = (x: number, y: number, z: number): number => { let e = 9; for (const q of P) { const [t, h1, h3] = tip(q); e = mn(e, capsule(x, y, z, q.b, t, 0.075, 0.012), capsule(x, y, z, q.b, h1, 0.05, 0.04), capsule(x, y, z, h1, h3, 0.04, 0.01)); } return e; };
  return { f: (x, y, z) => { let e = head(x, y, z); for (const q of P) e = mn(e, capsule(x, y, z, q.a, q.b, 0.05, 0.042)); return mn(e, mx(hy(x - X, y - Y) - 0.13, ab(z - 1.72) - 0.08)); }, m: (x, y, z) => (head(x, y, z) < 0.015 ? BONE : ab(z - 1.72) < 0.09 && hy(x - X, y - Y) < 0.15 ? HIDE : BARK), v: (_x, _y, z) => 0.5 + (fr(z * 2.7) < 0.1 ? -1 : 0), box: round(X, Y, 0.85, 3.2), stand: true, d: X + Y };
}
/** How the great log hangs: from the ridge of its frame (`gallows`), so high and so far below it. */
export const LOG = { up: 2.96, far: 2.16, half: 1.42, r: 0.3 };
/** THE GREAT LOG on its two ropes, swung `an` (0: it hangs; over 0: drawn back) out of its frame at (X, Y), whose ridge runs along `t`: bark, raw at its ends, stakes through it whose points are charred. */
export function log(X: number, Y: number, t: number, an: number, s: number): Put[] {
  const V = turned(X, Y, t), c = [0, -Math.sin(an) * LOG.far, LOG.up - Math.cos(an) * LOG.far], tilt = 0.05 * Math.sin(an * 2), P = Array.from({ length: 11 }, (_, i) => { const u = -LOG.half + 0.24 + i * 0.24, a = i * 2.2 + 0.4, k = 0.62 + 0.12 * h2(i, s, 1); return { a: [u, c[1], c[2]], b: [u + 0.05, c[1] + Math.cos(a) * k, c[2] + Math.sin(a) * k] }; });
  const body = (u: number, w: number, z: number): number => { const x = w - c[1], y = z - c[2] - tilt * u; return mx(hy(x, y) - LOG.r * (1 + 0.06 * Math.sin(at2(x, y) * 5 + s) + 0.05 * Math.sin(u * 3)), ab(u) - LOG.half); };
  const spike = (u: number, w: number, z: number): [number, number] => { let e = 9, k = 0; for (const q of P) { const d = capsule(u, w, z, q.a, q.b, 0.07, 0.012); if (d < e) (e = d), (k = hy(w - c[1], z - c[2])); } return [e, k]; };
  const rope = (u: number, w: number, z: number): number => { const q = ab(u) - 1.0; return mn(capsule(q, w, z, [0, 0, LOG.up], [0, c[1], c[2] + 0.2], 0.036, 0.036), mx(hy(w - c[1], z - c[2]) - LOG.r - 0.05, ab(q) - 0.09)); }, r = LOG.half + 0.4;
  const y0 = mn(0, c[1]) - 0.85, y1 = mx(0, c[1]) + 0.85, C = Math.cos(t), S1 = Math.sin(t), xs: number[] = [], ys: number[] = []; for (const u of [-r, r]) for (const w of [y0, y1]) { xs.push(X + u * C - w * S1); ys.push(Y + u * S1 + w * C); }
  return [{ f: V((u, w, z) => mn(body(u, w, z), spike(u, w, z)[0], rope(u, w, z)) * 0.88), box: [mn(...xs), mn(...ys), mx(0, c[2] - 0.8), mx(...xs), mx(...ys), LOG.up + 0.1], stand: true, d: X + Y + 0.04,
    m: V((u, w, z) => { const b = body(u, w, z), [k, q] = spike(u, w, z), r0 = rope(u, w, z); return r0 < b && r0 < k ? PALM : k < b ? (q > 0.56 ? HEART : STRAW) : ab(u) > LOG.half - 0.03 ? STRAW : noise(u * 1.6, at2(w - c[1], z - c[2]) * 1.4, s) > 0.72 ? MOSS : BARK; }),
    v: V((u, w, z) => { const b = body(u, w, z), [k, q] = spike(u, w, z), r0 = rope(u, w, z); return r0 < b && r0 < k ? (fr((z + u) * 9) < 0.4 ? -0.9 : 0.5) : k < b ? (q > 0.56 ? 1.0 : -0.4) : ab(u) > LOG.half - 0.03 ? (fr(hy(w - c[1], z - c[2]) * 11) < 0.4 ? -1.6 : -0.4) : (fr(at2(w - c[1], z - c[2]) * 2.6 + u * 0.2) < 0.24 ? -1.5 : 0.2); }) }];
}
/** WHAT HOLDS IT BACK: a stake in the ground and a rope from it to the log (`to`: from here, along x, y, up). `cut`: the rope lies there, the stake is split. */
export function stake(X: number, Y: number, to: number[], s: number, cut: boolean): Put[] {
  const top = [0.05, 0.05, 0.62], n = 8, R = cut ? [[0, 0, 0.3], [0.25, 0.2, 0.05], [0.55, 0.1, 0.04], [0.7, 0.45, 0.04], [0.45, 0.6, 0.04]] : Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [top[0] + (to[0] - top[0]) * t, top[1] + (to[1] - top[1]) * t, top[2] - 0.08 + (to[2] - top[2]) * t - 0.16 * Math.sin(t * 3.14)]; });
  const rope = (x: number, y: number, z: number): number => { let e = 9; for (let i = 1; i < R.length; i++) e = mn(e, capsule(x - X, y - Y, z, R[i - 1], R[i], 0.036, 0.036)); return mn(e, mx(hy(x - X - 0.02, y - Y - 0.02) - 0.16, ab(z - 0.42) - 0.09)); };
  const post = (x: number, y: number, z: number): number => mx(capsule(x, y, z, [X - 0.04, Y - 0.04, -0.1], [X + top[0], Y + top[1], cut ? 0.5 : top[2]], 0.12, 0.09), cut ? z - 0.44 + 0.6 * (x - X) : -9);
  const xs = R.map((q) => q[0]), ys = R.map((q) => q[1]), zs = R.map((q) => q[2]);
  return [{ f: (x, y, z) => mn(post(x, y, z), rope(x, y, z)) * 0.9, m: (x, y, z) => (rope(x, y, z) < post(x, y, z) ? PALM : z > 0.4 && cut ? STRAW : BARK), v: (x, y, z) => (rope(x, y, z) < post(x, y, z) ? (fr((x + y + z) * 9) < 0.4 ? -0.8 : 0.7) : 0.4), box: [X + mn(-0.25, ...xs) - 0.05, Y + mn(-0.25, ...ys) - 0.05, 0, X + mx(0.25, ...xs) + 0.05, Y + mx(0.25, ...ys) + 0.05, mx(0.75, ...zs) + 0.05], stand: true, d: X + Y + 0.3 }];
}
/** THE NET UNDER LEAVES: a heap of leaves a little too tidy, a rope running off it to a bamboo bent down like a bow. `up` 0: it lies in wait; 1: hauled up, a bag with its four corners together (nobody in it: whoever is, Godot draws behind its front). */
export function netTrap(X: number, Y: number, up: number, s: number): Put[] {
  const out: Put[] = [], B0 = [X + 1.9, Y - 1.5], tip = up ? [X + 0.15, Y - 0.12, 3.1] : [X + 0.75, Y - 0.62, 1.0], mid = up ? [X + 1.65, Y - 1.3, 2.3] : [X + 1.75, Y - 1.4, 1.75];
  const bow = [[...B0, 0], [B0[0] + 0.02, B0[1] - 0.02, 1.2], mid, tip], bend = (x: number, y: number, z: number): number => { let e = 9; for (let i = 1; i < 4; i++) e = melt(e, capsule(x, y, z, bow[i - 1], bow[i], 0.085 - 0.018 * (i - 1), 0.085 - 0.018 * i), 0.05); return e; };
  out.push({ f: (x, y, z) => bend(x, y, z) * 0.9, m: BAMBOO, v: (_x, _y, z) => (fr(z / 0.4) < 0.1 ? -1.5 : 0.2), box: [X - 0.1, Y - 1.8, 0, X + 2.2, Y + 0.2, 3.3], stand: true, d: B0[0] + B0[1] });
  // (leaves as they are thrown down in armfuls: each whole, its rib, its shade on the one under it)
  const LV = Array.from({ length: 74 }, (_, i) => { const a = i * 2.39996, r = 1.28 * Math.sqrt((i + 0.5) / 74); return [X + Math.cos(a) * r, Y + Math.sin(a) * r, h2(i, s, 1) * 6.283, 0.27 + 0.14 * h2(i, s, 2), h2(i, s, 3)]; }).sort((p, q) => h2(Math.round(p[0] * 90), Math.round(p[1] * 90), s) - h2(Math.round(q[0] * 90), Math.round(q[1] * 90), s));
  const leaf = (x: number, y: number): [number, number] => { for (const q of LV) { const c = Math.cos(q[2]), n = Math.sin(q[2]), u = ((x - q[0]) * c + (y - q[1]) * n) / q[3], w = (-(x - q[0]) * n + (y - q[1]) * c) / q[3], half = 0.42 * mx(0, 1 - u * u); if (ab(u) < 1 && ab(w) < half) return [q[4] > 0.62 ? LEAF : q[4] > 0.4 ? PALM : q[4] > 0.2 ? STRAW : MOSS, (q[4] * 7.3 % 1) * 1.2 - 1.3 + (ab(w) < 0.05 ? 0.9 : w > 0 ? 0.3 : -0.5) - (half - ab(w) < 0.07 ? 1.0 : 0)]; } return [EARTH, -3.4]; };
  if (!up) {
    out.push({ f: (x, y, z) => mn(capsule(x, y, z, tip, [X + 0.5, Y - 0.4, 0.05], 0.03, 0.03), mx(hy((x - X) / 1.25, (y - Y) / 1.15) - 1 + 0.12 * Math.sin(at2(x - X, y - Y) * 7), z - 0.09 - 0.05 * noise(x * 4, y * 4, s) + 0.06 * hy(x - X, y - Y))) * 0.7, m: (x, y, z) => (z > 0.2 ? PALM : leaf(x, y)[0]), v: (x, y) => leaf(x, y)[1], box: [X - 1.4, Y - 1.3, 0, X + 1.4, Y + 1.3, 1.15], stand: false, d: X + Y });
    // (whoever looks sees its rope: four corners, knotted, out from under the leaves)
    out.push({ f: (x, y, z) => { let e = 9; for (const [a, b] of [[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]]) e = mn(e, capsule(x, y, z, [X + a * 0.8, Y + b * 0.8, 0.05], [X + a * 1.25, Y + b * 1.25, 0.05], 0.035, 0.035), hy(x - X - a * 1.27, y - Y - b * 1.27, z - 0.06) - 0.08); return e; }, m: PALM, v: () => 0.9, box: [X - 1.45, Y - 1.35, 0, X + 1.45, Y + 1.35, 0.16], stand: false, d: X + Y });
  } else {
    const bag = (x: number, y: number, z: number): number => { const q = (z - 0.75) / 1.75, r = 0.56 * Math.sqrt(mx(0, 1 - (2 * mn(1, mx(0, q)) - 0.75) ** 2 * 0.62)) * (q > 0.75 ? mx(0.06, (1.02 - q) * 3.6) : 1); return mx(ab(hy(x - tip[0], y - tip[1]) - r) - 0.03, 0.72 - z, z - 2.5); }, line = (x: number, y: number, z: number): boolean => { const a = (at2(x - tip[0], y - tip[1]) / 6.2832) * 9, k = z * 2.6; return ab(fr(a + k) - 0.5) < 0.12 || ab(fr(a - k) - 0.5) < 0.12; };
    out.push({ f: (x, y, z) => mn(mx(bag(x, y, z), line(x, y, z) ? -9 : 0.03), capsule(x, y, z, [tip[0], tip[1], 2.42], tip, 0.035, 0.035)) * 0.55, m: PALM, v: () => 1.0, box: [tip[0] - 0.7, tip[1] - 0.7, 0.68, tip[0] + 0.7, tip[1] + 0.7, 3.15], stand: true, d: X + Y + 0.4 });
  }
  return out;
}
/** What the trolls kept things in, and the hunters: 0 a great clay pot, 1 a basket of split bamboo, 2 a gourd with a cork; whole, or what is left of it. */
export function kept(X: number, Y: number, kind: number, s: number, broken: boolean): Put[] {
  const t = h2(s, 1) * 6, H = [0.86, 0.7, 0.74][kind], M = [HIDE, BAMBOO, EMBER][kind], prof = (z: number): number => { const q = z / H; return kind === 0 ? 0.2 + 0.24 * Math.sin(mn(1, q * 1.12) * 2.75) + (q > 0.86 ? 0.05 : 0) : kind === 1 ? 0.3 + 0.07 * q : q < 0.62 ? 0.36 * Math.sqrt(mx(0, 1 - ((q - 0.34) / 0.36) ** 2) + 0.02) : 0.12 + 0.1 * mx(0, 0.72 - q) * 6; };
  const paint = (x: number, y: number, z: number): number => { const a = at2(x - X, y - Y) + t; return kind === 1 ? ((Math.floor((a / 6.2832) * 16) + Math.floor(z * 11)) & 1 ? 0.8 : -0.7) : kind === 0 ? (ab(z - 0.52) < 0.07 ? (fr((a / 6.2832) * 11) < 0.5 ? -1.9 : 0.6) : 0.3) + (noise(a * 2, z * 4, s) > 0.72 ? -0.7 : 0) : 0.5 + (fr(a * 1.1) < 0.12 ? -0.7 : 0); };
  if (!broken) return [{ f: (x, y, z) => { const r = hy(x - X, y - Y); return mn(mx(r - prof(mn(H, mx(0, z))), z - H, -z), kind === 1 ? mx(ab(r - 0.36) - 0.04, ab(z - H + 0.02) - 0.04) : kind === 2 ? mx(r - 0.09, ab(z - H - 0.04) - 0.06) : mx(ab(r - 0.25) - 0.05, ab(z - H + 0.03) - 0.05)) * 0.72; }, m: (_x, _y, z) => (kind === 2 && z > H - 0.03 ? BARK : M), v: paint, box: round(X, Y, 0.55, H + 0.14), stand: true, d: X + Y }];
  const P = Array.from({ length: 9 }, (_, i) => { const a = i * 0.72 + t, r = 0.16 + 0.42 * h2(i, s, 2); return [X + Math.cos(a) * r, Y + Math.sin(a) * r, h2(i, s, 3) * 3, 0.1 + 0.09 * h2(i, s, 4)]; });
  return [{ f: (x, y, z) => { const r = hy(x - X, y - Y), a = at2(x - X, y - Y) + t; let e = mx(ab(r - prof(0.1)) - 0.035, z - 0.16 - 0.13 * ab(fr(a * 1.3) - 0.5) * 2, -z); for (const q of P) { const c = Math.cos(q[2]), n = Math.sin(q[2]), u = (x - q[0]) * c + (y - q[1]) * n, w = -(x - q[0]) * n + (y - q[1]) * c; e = mn(e, mx(ab(z - 0.05 - 0.5 * u * u) - 0.025, ab(u) * 0.8 + ab(w) * 0.55 - q[3], ab(w) - q[3])); } return e * 0.7; }, m: M, v: (x, y, z) => (z < 0.06 ? -0.5 : 0.4) + 0.3 * paint(x, y, z), box: round(X, Y, 0.85, 0.34), stand: false, d: X + Y }];
}
/** A CHEST OF THE TROLLS' TIME: a box hewn of one trunk, bound with hide, a tusk through the hasp; `open`: its lid thrown back, gold in it, the tusk gone. */
export function chest(X: number, Y: number, t: number, s: number, open = false): Put {
  if (open) return chestOpen(X, Y, t, s);
  const V = turned(X, Y, t), lid = (u: number, w: number, z: number): number => mx(hy(w / 0.34, (z - 0.36) / 0.26) * 0.26 - 0.26, ab(u) - 0.5, 0.36 - z);
  return { f: V((u, w, z) => mn(block(u, w, z, 0, 0, 0.17, 0.5, 0.33, 0.19, 0.03), lid(u, w, z), capsule(u, w, z, [-0.13, 0.37, 0.3], [0.13, 0.38, 0.42], 0.04, 0.015)) * 0.85), m: V((u, w, z) => (ab(ab(u) - 0.36) < 0.05 ? HIDE : w > 0.33 && ab(u) < 0.16 && z > 0.26 && z < 0.46 ? TUSK : BARK)), v: V((u, w, z) => (ab(ab(u) - 0.36) < 0.05 ? (fr(z * 9 + w * 5) < 0.2 ? 1.6 : 0.7) : (fr((z + w * 0.6) * 6) < 0.2 ? -1.1 : 0.7)) + (noise(u * 6, z * 6, s) - 0.5) * 0.6), box: round(X, Y, 0.72, 0.7), stand: true, d: X + Y };
}
function chestOpen(X: number, Y: number, t: number, s: number): Put {
  const V = turned(X, Y, t), lid = (u: number, w: number, z: number): number => { const a = w + 0.42, b = z - 0.52, c = a * 0.42 + b * 0.91, d = -a * 0.91 + b * 0.42; return mx(ab(hy(c / 0.34, (d + 0.05) / 0.24) * 0.24 - 0.22) - 0.03, ab(u) - 0.5, -d - 0.05); }, wall = (u: number, w: number, z: number): number => mx(block(u, w, z, 0, 0, 0.17, 0.5, 0.33, 0.19, 0.03), -mx(ab(u) - 0.42, ab(w) - 0.25, 0.1 - z)), gold = (u: number, w: number, z: number): number => mx(ab(u) - 0.42, ab(w) - 0.25, z - 0.25 - 0.06 * noise(u * 9, w * 9, s));
  return { f: V((u, w, z) => mn(wall(u, w, z), lid(u, w, z), gold(u, w, z)) * 0.8), m: V((u, w, z) => (gold(u, w, z) < mn(wall(u, w, z), lid(u, w, z)) ? FIRE : ab(ab(u) - 0.36) < 0.05 ? HIDE : BARK)), v: V((u, w, z) => (gold(u, w, z) < mn(wall(u, w, z), lid(u, w, z)) ? -2.2 + (h2(Math.floor(u * 14), Math.floor(w * 14), s) - 0.5) * 3 : ab(ab(u) - 0.36) < 0.05 ? 0.7 : (fr((z + w * 0.6) * 6) < 0.2 ? -1.1 : 0.5))), box: round(X, Y, 0.95, 1.05), stand: true, d: X + Y };
}
void [GRASS];

/** A YOUNG BAMBOO HE HAS BROKEN IN PASSING: `part` 0, what still stands of it, its leaves; 1, the rest, that hangs from the break by a few threads. In the game both swing: the last he passed most. */
export const STEM = { up: 2.15 };
export function stem(X: number, Y: number, way: number, s: number, part: number): Put {
  const c = Math.cos(way), n = Math.sin(way), H = STEM.up + 0.2 * h2(s, 1, 2), L = 1.6 + 0.3 * h2(s, 2, 2), P = part ? [[0.12, 0, H - 0.05], [0.5, 0.06, H - 0.14], [0.78, 0.08, H - 0.55], [0.86, 0.1, H - L]] : [[0, 0, -0.05], [0.02, 0, H * 0.5], [0.1, 0, H]];
  const R = P.map(([u, w, z]) => [X + u * c - w * n, Y + u * n + w * c, z]), rod = (x: number, y: number, z: number): number => { let e = 9; for (let i = 1; i < R.length; i++) e = melt(e, capsule(x, y, z, R[i - 1], R[i], part ? 0.06 - 0.012 * i : 0.075, part ? 0.05 - 0.012 * i : 0.068), 0.04); return e; };
  // (long narrow leaves in threes, from its joints; those of the part that hangs hang)
  const V = Array.from({ length: part ? 12 : 6 }, (_, i) => { const k = part ? 0.35 + 0.65 * (Math.floor(i / 3) / 3) : 0.45 + 0.5 * (Math.floor(i / 3)), q = k * (R.length - 1), j = mn(R.length - 2, Math.floor(q)), t = q - j, a = R[j].map((v, m) => v + (R[j + 1][m] - v) * t), g = i * 2.1 + h2(i, s, 4) * 1.2, l = 0.55 + 0.25 * h2(i, s, 5); return { a, b: [a[0] + Math.cos(g) * l * 0.62, a[1] + Math.sin(g) * l * 0.62, a[2] - l * (part ? 0.62 : 0.15)] }; });
  const leaf = (x: number, y: number, z: number): number => { let e = 9; for (const q of V) { const u = q.b.map((v, i) => v - q.a[i]), l = hy(u[0], u[1], u[2]), t = mx(0, mn(1, ((x - q.a[0]) * u[0] + (y - q.a[1]) * u[1] + (z - q.a[2]) * u[2]) / (l * l))), wide = 0.075 * Math.sin(Math.PI * mn(1, t * 0.9 + 0.08)), dx = x - q.a[0] - u[0] * t, dy = y - q.a[1] - u[1] * t, dz = z - q.a[2] - u[2] * t, side = (dx * -u[1] + dy * u[0]) / (hy(u[0], u[1]) + 1e-6); e = mn(e, hy(mx(0, ab(side) - wide), hy(dx, dy, dz) * hy(dx, dy, dz) > side * side ? Math.sqrt(hy(dx, dy, dz) ** 2 - side * side) : 0) - 0.02); } return e; };
  const xs = [...R, ...V.map((q) => q.b)].map((q) => q[0]), ys = [...R, ...V.map((q) => q.b)].map((q) => q[1]), zs = [...R, ...V.map((q) => q.b)].map((q) => q[2]);
  return { f: (x, y, z) => mn(rod(x, y, z), leaf(x, y, z)) * 0.8, m: (x, y, z) => (leaf(x, y, z) < rod(x, y, z) ? (h2(Math.floor(z * 5), s, 7) > 0.7 ? STRAW : LEAF) : part ? (hy(x - R[0][0], y - R[0][1], z - R[0][2]) < 0.13 ? STRAW : BAMBOO) : z > H - 0.12 ? STRAW : BAMBOO), v: (x, y, z) => (leaf(x, y, z) < rod(x, y, z) ? 0.3 : fr(z / 0.34) < 0.12 ? -1.5 : 0.3), box: [mn(...xs) - 0.12, mn(...ys) - 0.12, mx(0, mn(...zs) - 0.1), mx(...xs) + 0.12, mx(...ys) + 0.12, mx(...zs) + 0.1], stand: true, d: X + Y + 0.02 * part };
}
