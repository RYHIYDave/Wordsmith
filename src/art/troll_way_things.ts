// WHAT STANDS ALONG THE WAY TO THE TROLL CHIEFTAIN (troll_way.ts lays it): the trolls' old work (the stair's great steps, the terraces' walls and what is left of their parapets, a well one
// could drown an ox in, heads that have fallen), the stones over the ford; and what HE has done as he went by: a tree bitten through, a bone gnawed, a tusk broken off in a stone.
// Thick, clumsy, heavy, a little funny; no ornament, no sign. Told as everything in his hall is: on ground of height 0, where the game has it; `lower` sets it down where its ground lies.
import { capsule, h2, noise } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { UP } from './troll_way_plan';
import { BAMBOO, BARK, BONE, CRIMSON, EARTH, EMBER, FIRE, GRASS, HEART, HIDE, LEAF, MOSS, PALM, PAVE, STONE, STRAW, TUSK, ab, at2, block, cutOut, egg, fr, hy, melt, mn, mossy, mx, round, turned, worn } from './troll_city_things';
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

// ------------------------------------------------------------------------------------------------------------------------------------------ the hunters' camp: weapons, trophies
type P3 = [number, number, number];
const len3 = (a: number[]): number => hy(a[0], a[1], a[2]), sub3 = (a: number[], b: number[]): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a: number[], b: number[], k = 1): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix3 = (a: number[], b: number[], k: number): P3 => add3(a, sub3(b, a), k), dot3 = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: number[]): P3 => { const l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross3 = (a: number[], b: number[]): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A limb through points, each with its own thickness; how far along it (0 to 1) a place is. */
const limb = (P: number[][], R: number[], k = 0.05): F3 => (x, y, z) => { let e = 9; for (let i = 0; i + 1 < P.length; i++) e = melt(e, capsule(x, y, z, P[i], P[i + 1], R[i], R[i + 1]), k); return e; };
const far = (P: number[][], x: number, y: number, z: number): number => { let e = 9, t = 0; const n = P.length - 1; for (let i = 0; i < n; i++) { const d = sub3(P[i + 1], P[i]), q = sub3([x, y, z], P[i]), k = mn(1, mx(0, dot3(q, d) / (dot3(d, d) + 1e-9))), f = len3(sub3(q, [d[0] * k, d[1] * k, d[2] * k])); if (f < e) (e = f), (t = (i + k) / n); } return t; };
const boxOf = (P: number[][], r: number): number[] => [...[0, 1, 2].map((k) => mn(...P.map((p) => p[k])) - r), ...[0, 1, 2].map((k) => mx(...P.map((p) => p[k])) + r)];
/** A CUSHION OF LEAVES, flat, each leaf whole and with its rib, the upper over the lower: [how far, how light]. */
function cushion(C: number[], r: number[], s: number, size = 0.4): (x: number, y: number, z: number) => [number, number] {
  const N = Math.round((70 * r[0] * r[1]) / (size * size * 6.2) + 26), L = Array.from({ length: N }, (_, i) => {
    const z = 1 - 1.45 * ((i + 0.5) / N), a = i * 2.39996 + s, q = Math.sqrt(mx(0, 1 - z * z)), n = [q * Math.cos(a), q * Math.sin(a), z], g = unit([n[0] / r[0], n[1] / r[1], n[2] / r[2]]), t0 = unit([Math.cos(a) * 0.6 + 0.4 * (h2(i, 1, s) - 0.5), Math.sin(a) * 0.6 + 0.4 * (h2(i, 2, s) - 0.5), -0.75]), d = unit(add3(t0, g, -dot3(t0, g))), up = unit(add3(g, d, -0.32));
    return { c: add3([C[0] + n[0] * r[0] * 0.95, C[1] + n[1] * r[1] * 0.95, C[2] + n[2] * r[2] * 0.95], up, 0.05 * h2(i, 3, s)), n: up, d: unit(add3(d, up, -dot3(d, up))), w: cross3(up, d), l: size * (0.85 + 0.35 * h2(i, 4, s)), t: (h2(i, 5, s) - 0.5) * 1.5 };
  });
  return (x, y, z) => {
    const core = egg(x, y, z, C[0], C[1], C[2], r[0] * 0.88, r[1] * 0.88, r[2] * 0.85);
    if (core > size * 1.9) return [core - size * 1.2, 0];
    let e = core, t = -2.8;
    for (const q of L) { const a = x - q.c[0], b = y - q.c[1], c = z - q.c[2]; if (a * a + b * b + c * c > size * size * 3) continue; const X = a * q.d[0] + b * q.d[1] + c * q.d[2], Y = a * q.w[0] + b * q.w[1] + c * q.w[2], Z = a * q.n[0] + b * q.n[1] + c * q.n[2], g = X / q.l, wide = size * 0.42 * mx(0.05, 1 - Math.pow(ab(g + 0.12), 2.2)), f = mx(ab(Z + (Y * Y) / size + 0.25 * X * X / size) - 0.02, ab(Y) - wide, ab(X) - q.l) * 0.8; if (f < e) (e = f), (t = q.t + (ab(Y) < 0.022 ? 1.2 : Y > 0 ? 0.35 : -0.45) - (g < -0.45 ? 1 : 0)); }
    return [e, t];
  };
}
/** THE TREE A LOG HANGS FROM: its trunk, that goes on up into the forest's roof, and the bough that reaches out over the lane, each through points and so thick; leaves in cushions at `C` ([middle, size]), dark as the roof they
 *  belong to, so that nobody sees where the ropes are tied. `d`: how deep the leaves lie (over the lane). */
export function boughTree(trunk: number[][], R0: number[], bough: number[][], R1: number[], C: [number[], number[]][], d: number, s: number): Put[] {
  const X = trunk[0][0], Y = trunk[0][1], f0 = limb(trunk, R0, 0.2), f1 = limb(bough, R1, 0.2), out: Put[] = [];
  const root = (x: number, y: number, z: number): number => (z < 1.1 ? 0.55 * ((1.1 - z) / 1.1) ** 2 * (1.0 + 0.8 * Math.sin(at2(x - X, y - Y) * 5 + s)) : 0);
  const m: F3 = (x, y, z) => (noise(x * 1.6 + 3, y * 1.6 + z * 0.9, s) + 0.1 > 0.72 ? MOSS : BARK);
  out.push({ f: (x, y, z) => (melt(f0(x, y, z) - 0.05 * Math.sin(at2(x - X, y - Y) * 8 + z * 0.5) - root(x, y, z), f1(x, y, z), 0.3)) * 0.68, m, v: (x, y, z) => (f1(x, y, z) < f0(x, y, z) ? (fr((x - y) * 0.9 + z * 1.6) < 0.22 ? -1.5 : 0) : fr(at2(x - X, y - Y) * 2.9 + 0.12 * Math.sin(z * 2)) < 0.24 ? -1.7 : 0.1), box: boxOf([...trunk, ...bough], mx(...R0) + 0.8).map((v, i) => (i === 2 ? 0 : v)), stand: true, d: X + Y + 0.6 });
  C.forEach(([c, r], i) => { const q = cushion(c, r, s + 11 * i, 0.46 + 0.12 * h2(i, s, 5)); out.push({ f: (x, y, z) => q(x, y, z)[0] * 0.75, m: LEAF, v: (x, y, z) => q(x, y, z)[1] - 1.5 - 0.6 * h2(i, s, 6), box: [c[0] - r[0] - 0.7, c[1] - r[1] - 0.7, c[2] - r[2] - 0.8, c[0] + r[0] + 0.7, c[1] + r[1] + 0.7, c[2] + r[2] + 0.6], stand: true, d: d + 0.01 * i }); });
  // (creepers that hang from it over the lane's edges)
  C.slice(0, 4).forEach(([c, r], i) => { const a = i * 2.2 + s, x = c[0] + Math.cos(a) * r[0] * 0.7, y = c[1] + Math.sin(a) * r[1] * 0.7, l = 0.9 + 1.3 * h2(i, s, 7), P = [[x, y, c[2]], [x + 0.05, y - 0.03, c[2] - l * 0.6], [x + 0.02, y + 0.02, c[2] - r[2] - l]], g = limb(P, [0.045, 0.04, 0.02], 0.02); out.push({ f: (p, q, z) => mn(g(p, q, z), hy(p - x - 0.05, q - y + 0.03, (fr(z * 2.3) - 0.5) * 0.44) - 0.11 * (z < c[2] - 0.2 && z > c[2] - r[2] - l + 0.1 ? 1 : 0)) * 0.7, m: LEAF, v: (_p, _q, z) => -0.6 + (fr(z * 2.3) < 0.5 ? 0.9 : -0.6), box: boxOf(P, 0.18), stand: true, d: d + 0.005 }); });
  return out;
}
/** THE RAM: a trunk as thick as a man's body on two ropes, its front a crown of long sharpened stakes, burnt at their points. It swings the way it points (`t`). `up`: how high its ropes are tied, `far`: how long they are. */
export const RAM = { up: 4.7, far: 3.7, half: 1.5, r: 0.42, crown: 1.25, tie: 0.9 };
/** `an`: how far it is drawn back; it hangs aslant then, its points low, its tail up. */
export function ram(X: number, Y: number, t: number, an: number, s: number): Put[] {
  const w = -Math.sin(an) * RAM.far, h = RAM.up - Math.cos(an) * RAM.far, tilt = 0.2 * mx(0, Math.sin(an)), c = Math.cos(tilt), n = Math.sin(tilt), V = turned(X, Y, t), L = (f: F3): F3 => V((u, b, z) => { const a = u - w, q = z - h; return f(a * c - q * n, b, a * n + q * c); });
  const ST = Array.from({ length: 7 }, (_, i) => { const a = i * 1.0472 + 0.3, k = i ? 0.27 : 0.0, o = 0.24 + 0.2 * h2(i, s, 1); return { a: [RAM.half - 0.35, Math.cos(a) * k, Math.sin(a) * k], b: [RAM.half + RAM.crown * (0.78 + 0.3 * h2(i, s, 2)), Math.cos(a) * (k + o * (i ? 1 : 0.1)), Math.sin(a) * (k + o * (i ? 1 : 0.1))] }; });
  const body = (u: number, b: number, z: number): number => { const a = at2(b, z); return mx(hy(b, z) - RAM.r * (1 + 0.05 * Math.sin(a * 5 + s) + 0.035 * Math.sin(u * 4 + a)) * (1 - 0.05 * u / RAM.half), u - RAM.half + 0.02, -u - RAM.half - 0.05 * Math.sin(b * 11 + z * 7)); };
  const spike = (u: number, b: number, z: number): [number, number] => { let e = 9, k = 0; for (const q of ST) { const d = capsule(u, b, z, q.a, q.b, 0.13, 0.014); if (d < e) (e = d), (k = mn(1, mx(0, (u - q.a[0]) / (q.b[0] - q.a[0])))); } return [e, k]; };
  const ring = (u: number, b: number, z: number): number => mn(...[-RAM.tie, RAM.tie, RAM.half - 0.16].map((q, i) => mx(ab(hy(b, z) - RAM.r - 0.03) - 0.05, ab(u - q) - (i === 2 ? 0.13 : 0.12))));
  const all: F3 = (u, b, z) => mn(body(u, b, z), spike(u, b, z)[0], ring(u, b, z)), R = RAM.half + RAM.crown + 0.5, cx = X + Math.cos(t) * w, cy = Y + Math.sin(t) * w;
  return [{ f: L((u, b, z) => all(u, b, z) * 0.85), box: [cx - R, cy - R, mx(0, h - 1.1), cx + R, cy + R, h + 1.1], stand: true, d: cx + cy + 0.04,
    m: L((u, b, z) => { const e = body(u, b, z), [k, q] = spike(u, b, z), r = ring(u, b, z); return r < e && r < k ? PALM : k < e ? (q > 0.8 ? HEART : STRAW) : u < -RAM.half + 0.05 ? STRAW : noise(u * 1.5, at2(b, z) * 1.3, s) > 0.7 ? MOSS : BARK; }),
    v: L((u, b, z) => { const e = body(u, b, z), [k, q] = spike(u, b, z), r = ring(u, b, z); return r < e && r < k ? (fr(u * 14) < 0.4 ? -1.0 : 0.6) : k < e ? (q > 0.8 ? 0.6 : 0.9 - 1.6 * q) : u < -RAM.half + 0.05 ? (fr(hy(b, z) * 10) < 0.4 ? -1.5 : -0.2) : fr(at2(b, z) * 2.4 + u * 0.15) < 0.24 ? -1.6 : 0.2; }) }];
}
/** ONE OF ITS ROPES as it hangs straight (the game leans it): from where it is tied down to the log. `q`: the fore one 1, the hind one -1. */
export function ramRope(X: number, Y: number, t: number, q: number): Put[] {
  const x = X + Math.cos(t) * RAM.tie * q, y = Y + Math.sin(t) * RAM.tie * q, z0 = RAM.up - RAM.far + RAM.r - 0.04;
  return [{ f: (a, b, z) => (mx(hy(a - x, b - y) - 0.062 - 0.012 * Math.sin((z * 9 + at2(a - x, b - y)) * 3), z0 - z, z - RAM.up)) * 0.8, m: PALM, v: (a, b, z) => (fr(z * 4.6 + at2(a - x, b - y) / 6.2832) < 0.36 ? -1.2 : 0.6), box: round(x, y, 0.12, RAM.up + 0.02, z0), stand: true, d: X + Y }];
}
/** THE CAGE: the ribs of something very large, set in a ring, their ends brought together over it and tied with sinew; a tusk for a bolt across the gap in front. `broken`: struck in there: three of them burst out, the bolt lies. */
export function ribCage(X: number, Y: number, s: number, broken: boolean): Put[] {
  const N = 10, A0 = Math.PI / 4, ribs: { P: number[][]; k: number }[] = [];
  for (let i = 0; i < N; i++) {
    const a = A0 + ((i + 0.5) / N) * 6.2832, c = Math.cos(a), n = Math.sin(a), k = 0.92 + 0.16 * h2(i, s, 1), front = i === 0 || i === N - 1 || (broken && i === 1), up = 2.3 + 0.12 * h2(i, s, 2);
    if (broken && front) { const o = a + (h2(i, s, 3) - 0.5) * 0.5, C1 = Math.cos(o), N1 = Math.sin(o); ribs.push({ P: [[X + c * 0.95, Y + n * 0.95, 0.06], [X + C1 * 1.35, Y + N1 * 1.35, 0.2], [X + C1 * 1.75 - N1 * 0.35, Y + N1 * 1.75 + C1 * 0.35, 0.12]], k }); ribs.push({ P: [[X + c * 0.98, Y + n * 0.98, 0], [X + c * 1.08, Y + n * 1.08, 0.42]], k }); continue; }
    ribs.push({ P: [[X + c * 1.0 * k, Y + n * 1.0 * k, -0.05], [X + c * 1.2 * k, Y + n * 1.2 * k, 0.62], [X + c * 1.08 * k, Y + n * 1.08 * k, 1.28], [X + c * 0.62, Y + n * 0.62, 1.86], [X + c * 0.1 - n * 0.08, Y + n * 0.1 + c * 0.08, up]], k });
  }
  const R = ribs.map((q) => limb(q.P, q.P.length > 3 ? [0.105, 0.1, 0.088, 0.07, 0.045] : q.P.length > 2 ? [0.09, 0.08, 0.03] : [0.1, 0.075], 0.06)), near = (x: number, y: number, z: number): [number, number] => { let e = 9, k = 0; R.forEach((f, i) => { const d = f(x, y, z); if (d < e) (e = d), (k = i); }); return [e, k]; };
  const out: Put[] = ribs.map((q, i) => ({ f: (x: number, y: number, z: number): number => R[i](x, y, z) * 0.9, m: (_x: number, _y: number, z: number): number => (z < 0.16 && noise(i, z * 4, s) > 0.4 ? MOSS : BONE), v: (x: number, y: number, z: number): number => { const t = far(q.P, x, y, z); return 0.5 - 0.9 * mx(0, 0.3 - z) / 0.3 + (fr(t * 5 + i * 0.37) < 0.1 ? -1.0 : 0) + (noise(x * 9, y * 9 + z * 3, s + i) > 0.72 ? -0.8 : 0); }, box: boxOf(q.P, 0.16), stand: true, d: X + Y + (Math.cos(A0 + ((i % N + 0.5) / N) * 6.2832) + Math.sin(A0 + ((i % N + 0.5) / N) * 6.2832)) * 0.5 }));
  void near;
  // (the sinew over it, wound many times, its ends hanging; hoops of it half way down)
  out.push({ f: (x, y, z) => { const a = x - X, b = y - Y, r = hy(a, b); let e = mx(r - 0.17 - 0.03 * Math.sin(z * 40), ab(z - 2.16) - 0.13); e = mn(e, capsule(a, b, z, [0.12, 0.1, 2.1], [0.26, 0.16, 1.72], 0.03, 0.015), capsule(a, b, z, [-0.05, 0.16, 2.1], [0.02, 0.28, 1.6], 0.028, 0.014)); return e * 0.8; }, m: HIDE, v: (_x, _y, z) => (fr(z * 13) < 0.35 ? -1.4 : 0.5), box: round(X, Y, 0.42, 2.4, 1.5), stand: true, d: X + Y + 0.6 });
  // (the bolt)
  { const T: number[][] = broken ? [[X + 1.5, Y + 0.7, 0.13], [X + 1.0, Y + 1.35, 0.17], [X + 0.3, Y + 1.7, 0.12], [X - 0.2, Y + 1.75, 0.06]] : [[X + 1.24, Y + 0.12, 0.5], [X + 1.12, Y + 0.86, 0.72], [X + 0.6, Y + 1.24, 1.12], [X - 0.02, Y + 1.24, 1.62]], f = limb(T, [0.16, 0.145, 0.1, 0.02], 0.08); out.push({ f: (x, y, z) => f(x, y, z) * 0.9, m: TUSK, v: (x, y, z) => 0.7 + (fr(far(T, x, y, z) * 6) < 0.12 ? -1.1 : 0), box: boxOf(T, 0.2), stand: true, d: X + Y + 1.9 });
    if (!broken) for (const k of [0.12, 0.72]) { const c = mix3(T[0], T[3], k), q = k < 0.5 ? [X + 1.14, Y + 0.3, 0.55] : [X + 0.28, Y + 1.12, 1.36]; out.push({ f: (x, y, z) => (hy(x - q[0], y - q[1], z - q[2]) - 0.2 + 0.02 * Math.sin((x + y + z) * 40)) * 0.8, m: HIDE, v: (x, y, z) => (fr((x - y + z) * 9) < 0.35 ? -1.2 : 0.5), box: [q[0] - 0.24, q[1] - 0.24, q[2] - 0.24, q[0] + 0.24, q[1] + 0.24, q[2] + 0.24], stand: true, d: X + Y + 1.95 }); void c; } }
  return out;
}
/** THE OTHER CAGE, as HE left it: he stepped on it. Its ribs lie round his print, broken, all pointing away from it. */
export function ribsTrodden(X: number, Y: number, s: number): Put[] {
  const out: Put[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.2832 + 0.5 * h2(i, s, 1), c = Math.cos(a), n = Math.sin(a), r = 1.3 + 0.12 * h2(i, s, 2), l = 0.8 + 0.6 * h2(i, s, 3), b = (i & 1 ? 1 : -1) * (0.35 + 0.35 * h2(i, s, 4)), at = (k: number, w: number, z: number): number[] => [X + c * (r + l * k) - n * w, Y + n * (r + l * k) + c * w, z];
    const P = [at(0, 0, 0.0), at(0.3, b * 0.18, 0.2), at(0.68, b * 0.5, 0.26), at(1, b * 1.05, 0.06)], f = limb(P, i % 3 ? [0.13, 0.125, 0.1, 0.035] : [0.13, 0.125, 0.115, 0.1], 0.08);
    out.push({ f: (x, y, z) => mx(f(x, y, z), -z) * 0.9, m: (x, y, z) => (far(P, x, y, z) < 0.05 || (i % 3 === 0 && far(P, x, y, z) > 0.97) ? HEART : z < 0.08 ? EARTH : BONE), v: (x, y, z) => { const t = far(P, x, y, z); return t < 0.07 ? 0.6 : 0.5 + (fr(t * 3.4 + i * 0.3) < 0.1 ? -1.1 : 0); }, box: boxOf(P, 0.16), stand: false, d: X + Y + (c + n) });
  }
  // (what still stands of the ring: stumps, split where they gave)
  for (let i = 0; i < 8; i++) { const a = ((i + 0.4) / 8) * 6.2832, c = Math.cos(a), n = Math.sin(a), h = 0.2 + 0.26 * h2(i, s, 6), P = [[X + c * 1.12, Y + n * 1.12, -0.05], [X + c * 1.26, Y + n * 1.26, h]], f = limb(P, [0.13, 0.115]); out.push({ f: (x, y, z) => mx(f(x, y, z), z - h + 0.5 * ((x - X) * c + (y - Y) * n - 1.2) + 0.05 * Math.sin((x - y) * 30)) * 0.85, m: (x, y, z) => (z > h - 0.06 + -0.4 * ((x - X) * c + (y - Y) * n - 1.22) ? HEART : BONE), v: () => 0.4, box: boxOf(P, 0.18), stand: false, d: X + Y + 1.1 * (c + n) }); }
  // (the bolt, snapped; the sinew that held them)
  const T: number[][] = [[X - 1.5, Y + 0.75, 0.14], [X - 1.05, Y + 1.3, 0.16], [X - 0.45, Y + 1.55, 0.1]], g = limb(T, [0.15, 0.13, 0.09], 0.08);
  out.push({ f: (x, y, z) => mx(g(x, y, z), -z) * 0.9, m: (x, y, z) => (far(T, x, y, z) > 0.96 ? STRAW : TUSK), v: () => 0.6, box: boxOf(T, 0.2), stand: false, d: X + Y + 0.6 });
  return out;
}
/** WHO CAMPS HERE: a finback's skull as tall as a man, on a trunk rammed into the ground, its jaw hanging, a few spines of its sail still on its neck; spears lean on the trunk. It looks along `t`. */
export function trophy(X: number, Y: number, t: number, s: number): Put[] {
  const V = turned(X, Y, t), Z = 1.62, out: Put[] = [], bone = (u: number, w: number, z: number): number => 0.7 + (noise(u * 5, w * 5 + z * 4, s) > 0.7 ? -0.9 : 0) + (z < Z - 0.3 ? -0.4 : 0.2);
  // (the post, split at its head where the skull is driven on; leather round it)
  out.push({ f: (x, y, z) => { const a = at2(x - X, y - Y); return mn(mx(hy(x - X + 0.05 * z, y - Y + 0.03 * z) - 0.21 - 0.02 * Math.sin(a * 5) - 0.12 * mx(0, 0.3 - z), z - Z - 0.1), mx(ab(hy(x - X + 0.05 * z, y - Y + 0.03 * z) - 0.23) - 0.05, ab(z - 1.12) - 0.13)) * 0.85; }, m: (_x, _y, z) => (ab(z - 1.12) < 0.14 ? HIDE : BARK), v: (x, y, z) => (ab(z - 1.12) < 0.14 ? (fr(z * 12) < 0.35 ? -1.2 : 0.5) : fr(at2(x - X, y - Y) * 2.6) < 0.25 ? -1.4 : 0.3), box: round(X, Y, 0.5, Z + 0.2), stand: true, d: X + Y });
  // (the skull: long, low, a high crest over the eyes, a hole one could put one's head in for each eye, one before it for the nose)
  const holes = (u: number, w: number, z: number): number => mn(egg(u, ab(w), z, 0.0, 0.34, Z + 0.4, 0.21, 0.26, 0.17), egg(u, ab(w), z, 0.52, 0.32, Z + 0.24, 0.17, 0.22, 0.1), egg(u, ab(w), z, 1.3, 0.16, Z + 0.24, 0.1, 0.1, 0.06));
  const skull = (u: number, w: number, z: number): number => {
    let e = melt(egg(u, w, z, -0.05, 0, Z + 0.36, 0.52, 0.42, 0.38), capsule(u, w * 0.86, z, [0.2, 0, Z + 0.24], [1.42, 0, Z + 0.1], 0.3, 0.155), 0.18);
    e = melt(e, capsule(u, ab(w), z, [-0.32, 0.24, Z + 0.72], [0.34, 0.2, Z + 0.56], 0.1, 0.07), 0.08);
    e = melt(e, egg(u, w, z, 1.4, 0, Z + 0.1, 0.22, 0.2, 0.15), 0.08);
    return cutOut(mx(e, Z + 0.02 - z - 0.04 * Math.sin(u * 9)), holes(u, w, z), 0.03);
  };
  const teeth = (lo: boolean) => (u: number, w: number, z: number): number => { let e = 9; for (let i = 0; i < 9; i++) { const q = 0.28 + i * 0.145, r = 0.245 - 0.075 * ((q - 0.28) / 1.2), l = (i % 3 === 1 ? 0.27 : 0.16) * (lo ? 0.8 : 1); e = mn(e, lo ? capsule(u, ab(w), z, [q, r * 0.92, 0], [q + 0.03, r, l], 0.044, 0.008) : capsule(u, ab(w), z, [q, r, Z + 0.06], [q - 0.03, r + 0.015, Z - l], 0.05, 0.008)); } return e; }, up = teeth(false), dn = teeth(true);
  out.push({ f: V((u, w, z) => mn(skull(u, w, z), up(u, w, z)) * 0.85), m: V((u, w, z) => (up(u, w, z) < skull(u, w, z) ? TUSK : holes(u, w, z) < 0.05 ? HEART : BONE)), v: V((u, w, z) => (up(u, w, z) < skull(u, w, z) ? 1.2 : holes(u, w, z) < 0.05 ? -2.2 : bone(u, w, z))), box: round(X, Y, 1.75, Z + 0.95, Z - 0.3), stand: true, d: X + Y + 0.05 });
  // (the lower jaw hangs open from its hinge)
  const J = (f: F3): F3 => V((u, w, z) => { const a = u + 0.12, q = z - Z + 0.05, c = Math.cos(0.42), n = Math.sin(0.42); return f(a * c - q * n, w, a * n + q * c); });
  const jaw = (u: number, w: number, z: number): number => { const r = 0.27 - 0.1 * mx(0, u) / 1.4; return mx(melt(capsule(u, ab(w), z, [0, 0.29, 0], [1.3, 0.13, -0.05], 0.1, 0.075), capsule(u, w, z, [1.3, -0.1, -0.05], [1.34, 0.1, -0.05], 0.09, 0.09), 0.06), -(r + 9)); };
  out.push({ f: J((u, w, z) => mn(jaw(u, w, z), dn(u, w, z - 0.02)) * 0.85), m: J((u, w, z) => (dn(u, w, z - 0.02) < jaw(u, w, z) ? TUSK : BONE)), v: J((u, w, z) => (dn(u, w, z - 0.02) < jaw(u, w, z) ? 1.1 : bone(u, w, Z) - 0.5)), box: round(X, Y, 1.7, Z + 0.3, Z - 1.1), stand: true, d: X + Y + 0.04 });
  // (what is left of its neck and sail: three joints, their spines like a hand of blades, a rag of the skin between two)
  const SP = [0, 1, 2, 3].map((i) => ({ a: [-0.42 - 0.2 * i, 0, Z + 0.42 - 0.13 * i], b: [-0.62 - 0.42 * i, 0.03 * (i % 2), Z + 1.55 - 0.2 * i - (i === 2 ? 0.5 : 0)] }));
  out.push({ f: V((u, w, z) => { let e = 9; SP.forEach((q, i) => { e = mn(e, melt(egg(u, w, z, q.a[0], 0, q.a[2], 0.15, 0.2, 0.14), capsule(u, w, z, q.a, q.b, 0.09, 0.03), 0.05)); void i; }); return e * 0.85; }), m: BONE, v: V((u, w, z) => bone(u, w, z) - (z < Z + 0.4 ? 0.6 : 0)), box: round(X, Y, 2.0, Z + 1.7, Z - 0.3), stand: true, d: X + Y - 0.02 });
  out.push({ f: V((u, w, z) => { const a = SP[0], b = SP[1], k = mn(1, mx(0, (z - Z - 0.3) / 1.05)), p = mix3(a.a, a.b, k), q = mix3(b.a, b.b, k); return mx(ab(w - 0.02 * Math.sin(z * 9)) - 0.022, u - p[0], q[0] - u, Z + 0.45 - z, z - Z - 1.12 - 0.12 * Math.sin(u * 14)) * 0.8; }), m: CRIMSON, v: V((u, _w, z) => 0.4 + (fr((u + z * 0.2) * 9) < 0.3 ? -1.1 : 0)), box: round(X, Y, 1.4, Z + 1.4, Z + 0.3), stand: true, d: X + Y - 0.01 });
  // (three spears against the post, broad blades of bone)
  for (let i = 0; i < 3; i++) { const a = t + 1.9 + i * 0.62, A1 = [X + Math.cos(a) * 0.95, Y + Math.sin(a) * 0.95, 0], B1 = [X - 0.06 + Math.cos(a) * 0.17, Y - 0.05 + Math.sin(a) * 0.17, 1.5], d = unit(sub3(B1, A1)), T = add3(B1, d, 0.75), H = add3(B1, d, 0.28), sd = unit(cross3(d, [Math.cos(a), Math.sin(a), 0.2])); out.push({ f: (x, y, z) => { const q = sub3([x, y, z], H), l = dot3(q, d), w = dot3(q, sd), rest = Math.sqrt(mx(0, dot3(q, q) - l * l - w * w)), g = mn(1, mx(0, l / 0.47)); return mn(capsule(x, y, z, A1, H, 0.052, 0.046), mx(ab(w) - 0.12 * Math.sin(Math.PI * mn(1, 0.25 + 0.75 * g)), rest - 0.03, -l, l - 0.47), hy(x - H[0], y - H[1], z - H[2]) - 0.085) * 0.85; }, m: (x, y, z) => { const l = dot3(sub3([x, y, z], H), d); return l > 0.07 ? BONE : l > -0.09 ? HIDE : BARK; }, v: (x, y, z) => (dot3(sub3([x, y, z], H), d) > 0.07 ? 1.0 : 0.4), box: boxOf([A1, T], 0.18), stand: true, d: X + Y + Math.cos(a) + Math.sin(a) }); }
  return out;
}
