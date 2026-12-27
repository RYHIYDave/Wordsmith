// WHAT STANDS IN THE TOWN (town_anew.ts), by the names the game's own list gives it (assets/town/layout.json `props`), each on its square and at today's size:
// the forge, the anvil with its hot iron, the rack; the mystic's tent, table and rug; the ring's six stones and the slab; the stash, the cage, the gate and its
// bar; and THE CARAVAN, in the bays behind the walls: two wagons, a horse, bedrolls, a pot over its fire, washing. Its four people are here only as shadows
// (`ghost`): they are figures of their own (townsfolk_anew.ts).
import * as A from './solid/world';
import { box, capsule, chain, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { sign } from './town_anew';
import { WARES, boarded, boots, boxed, bucket, candle, chest, counter, firewood, potted, sacking, staved, stock, stump, washtub } from './town_made';

export const FLAG = 0, STONE = 1, WOOD = 2, IRON = 3, CANVAS = 4, TEAL = 5, PURPLE = 6, SNOW = 7, EMBER = 8, LEAF = 9;
const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
type More = { tag?: number; d?: number; ry?: number; z0?: number; safe?: boolean; v?: F3; clear?: boolean; ghost?: boolean; lies?: boolean };
/** A thing round (X, Y): its shape told from there (a to the lower right, b to the lower left, z up), its stuff, how far it reaches, how high. */
export const at = (X: number, Y: number) => (f: F3, m: number | F3, r: number, z1: number, o: More = {}): void => {
  const ry = o.ry ?? r, T = (g: F3): F3 => (x, y, z) => g(x - X, y - Y, z);
  add({ f: T(f), m: typeof m === 'number' ? m : T(m), stand: !o.lies, d: X + Y + (o.d ?? 0), lampSafe: o.safe, clear: o.clear, ghost: o.ghost, tag: o.tag, v: o.v && T(o.v), box: [X - r, Y - ry, o.z0 ?? 0, X + r, Y + ry, z1] });
};
/** What is stood from here goes into the place, or, while `take` runs, into a list of its own: a step of something that moves. */
export type Step = Parameters<typeof A.add>[0];
let into: Step[] | null = null;
const add = (o: Step): void => { if (into) into.push(o); else A.add(o); };
export function take(f: () => void): Step[] { const was = into, mine: Step[] = (into = []); f(); into = was; return mine; }
/** The ring's own fire: rows nobody else uses, so that Godot can put it out, and let it run round. */
const rune = (tone: number): number => { S.m = STONE; S.row = 4; S.glow = tone; return 0; };
export const light = (m: number, tone: number): number => { S.m = m; S.glow = tone; return 0; };
const seg = (u: number, v: number, a: number, b: number, c: number, d: number): number => { const x = c - a, y = d - b, t = mn(1, mx(0, ((u - a) * x + (v - b) * y) / (x * x + y * y))); return Math.hypot(u - a - x * t, v - b - y * t); };
/** Every fire of the place: where its flame stands, how thick and high. Each burns through eight pictures (`flame`), at a pace of its own (godot). */
export const FIRES: { x: number; y: number; z: number; r: number; h: number; d: number; lies: boolean }[] = [];
export const flames = (x: number, y: number, z: number, r: number, h: number, d = 0, lies = false): void => { FIRES.push({ x, y, z, r, h, d, lies }); };
/** Fire, one picture of eight: torn tongues, white at the root, copper at the tips; now and then a rag of it goes up by itself. */
export function flame(q0: (typeof FIRES)[number], n: number): void {
  const { x: X, y: Y, z, r, h, d } = q0, s = Math.round(X * 7 + Y * 13), a0 = (n / 8) * 6.2832;
  const T = Array.from({ length: 6 }, (_, i) => { const w = h2(i, s) * 6.28, e = i ? r * 0.6 : 0, p = a0 * (i % 2 ? 1 : 2) + h2(i, s, 2) * 6.28; return { x: Math.cos(w) * e, y: Math.sin(w) * e, h: h * (i ? 0.42 + 0.3 * h2(i, s, 1) : 0.85) * (1 + 0.28 * Math.sin(p)), k: r * (i ? 0.42 : 0.62), l: 0.5 * r * Math.sin(p + 1.3), up: i === 5 }; });
  at(X, Y)((a, b, c) => {
    let q = 9;
    for (const f of T) {
      if (f.up) { const g = ((n + (s % 8)) % 8) / 8, zz = z + h * (0.55 + 0.75 * g); q = mn(q, mx(oct(a - f.x * 0.5 - f.l * 0.6, b - f.y * 0.5, r * 0.26 * (1 - g)), ab(c - zz) - h * 0.11 * (1 - g))); continue; }
      const t = mx(0, (c - z) / f.h); q = mn(q, mx(oct(a - f.x * (1 - 0.7 * t) - f.l * t * t, b - f.y * (1 - 0.7 * t) + f.l * t * t * 0.6, f.k * mx(0.02, 1 - t) * (0.8 + 1.7 * t * (1 - t))), z - c, c - z - f.h));
    }
    return q * 0.55;
  }, EMBER, r * 1.9, z + h * 1.5, { z0: z, d, safe: true, clear: true, lies: q0.lies, v: (a, b, c) => { const t = (c - z) / h, e = Math.hypot(a, b) / r; return light(EMBER, mx(3, mn(8, 8.7 - t * 5 - e * 2.3))); } });
}
/** What burns: coals in a heap, some white. */
export const coals: F3 = (a, b) => light(EMBER, [2, 3, 5, 6, 4, 7][Math.floor(h2(Math.floor(a * 14), Math.floor(b * 14), 9) * 6)]);
/** The pots nobody sees but through the tent as it lets him be seen behind it: they are of the floor's picture (a piece hidden by another is cut away). */
export const HIDDEN: number[][] = [];
export const barrel = (X: number, Y: number, k = 1, d = 0, z0 = 0): void => staved(X, Y, k, d, z0);
/** Who stands there, for his shadow alone. */
function shade(X: number, Y: number, tall: number, robe: boolean, arms: [number[], number[], number][]): void {
  const k = tall / 1.5;
  at(X, Y)((a, b, z0) => {
    const z = z0 / k;
    let d = robe ? taper(a, b, z, 0, 1.25, 0.25, 0.22, 0.7) : mn(mx(ab(ab(a - b) * 0.7071 - 0.12) - 0.085, ab(a + b) * 0.7071 - 0.1, z - 0.7), taper(a, b, z, 0.55, 1.26, 0.24, 0.22, 1.05));
    d = mn(d, Math.hypot(a, b, z - 1.36) - 0.135);
    for (const [p, q, r] of arms) d = mn(d, capsule(a, b, z, p, q, r, r));
    return d;
  }, FLAG, 1.0, 2.3 * k, { ghost: true });
}

/** THE MYSTIC'S CLOTH: how high the roof of his tent is at y (from its middle line), its stripes. */
const roofAt = (a: number, b: number): number => (b < -0.62 ? 2.5 - (-0.62 - b) * 0.75 : 2.5 - (b + 0.62) * 0.72) - 0.07 * (1 - (a / 1.5) ** 2);
const stripe = (a: number): number => (Math.floor((a + 30.15) / 0.3) & 1 ? TEAL : CANVAS);
function tent(X: number, Y: number): void {
  // (X, Y: where he stands; the roof over him and behind him, open to the lower left)
  const put = at(X, Y), glow: F3 = (a, b, z) => { const q = Math.hypot(a + 0.55, b + 0.3, (z - 1.7) * 1.2); S.through = mx(0, 1.75 - q * 0.8); S.v = -0.5 + (ab(ab(a) - 1.5) < 0.05 ? 0.5 : 0); return 0.25 * Math.sin(a * 6.3 + 1); };
  put((a, b, z) => mx(ab(z - roofAt(a, b)) * 0.8 - 0.022, ab(a) - 1.56, -1.56 - b, b - 0.06), (a) => stripe(a), 1.6, 2.6, { z0: 1.6, d: -0.9, v: glow, clear: true });
  // (its hem, in tongues, front and side)
  put((a, b, z) => mn(mx(ab(b - 0.07) - 0.02, ab(a) - 1.56, z - roofAt(a, 0.06), roofAt(a, 0.06) - 0.12 - 0.09 * ab(Math.sin((a + 0.15) * 10.47)) - z), mx(ab(ab(a) - 1.57) - 0.02, -1.56 - b, b - 0.08, z - roofAt(1.5, b), roofAt(1.5, b) - 0.12 - 0.08 * ab(Math.sin(b * 10.47)) - z)) * 0.8, (a, b) => (ab(b - 0.07) < 0.03 ? stripe(a) : Math.floor((b + 30) / 0.3) & 1 ? TEAL : CANVAS), 1.62, 2.6, { z0: 1.5, d: -0.85, v: glow, clear: true });
  // (its back, its far side and half of its near one)
  put((a, b, z) => mn(mx(ab(b + 1.5) - 0.025, ab(a) - 1.5), mx(ab(a + 1.5) - 0.025, b + 0.2, -1.5 - b), mx(ab(a - 1.5) - 0.025, b + 0.72 - (1.9 - z) * 0.12, -1.5 - b), 9) < 9 ? mx(mn(mx(ab(b + 1.5) - 0.025, ab(a) - 1.5), mx(ab(a + 1.5) - 0.025, b + 0.2, -1.5 - b), mx(ab(a - 1.5) - 0.025, b + 0.72 - (1.9 - z) * 0.12, -1.5 - b)), z - roofAt(a, b)) * 0.9 : 9,
    (a, b) => (ab(b + 1.5) < 0.05 ? stripe(a) : Math.floor((b + 30) / 0.3) & 1 ? TEAL : CANVAS), 1.56, 2.5, { d: -1.4, v: (a, b, z) => { S.through = mx(0, 1.7 - Math.hypot(a + 0.55, b + 0.3, z - 1.4) * 0.75); return -0.4; }, clear: true });
  put((a, b, z) => mx(mn(oct(ab(a) - 1.48, b - 0.02, 0.035), oct(ab(a) - 1.48, b + 0.62, 0.035)), z - 2.5), WOOD, 1.55, 2.5, { d: 0.05, safe: true });
  // THE LAMP, on the front pole's side, before him
  put((a, b, z) => mn(mx(oct(a + 0.95, b - 0.1, 0.012), 1.66 - z, z - 1.95), mx(oct(a + 0.95, b - 0.1, 0.085), ab(ab(z - 1.56) - 0.1) - 0.02), mx(oct(a + 0.95, b - 0.1, 0.06), ab(z - 1.56) - 0.09)), (a, b, z) => (ab(z - 1.56) < 0.08 ? EMBER : IRON), 1.1, 2, { z0: 1.4, d: 0.2, safe: true, v: (a, b, z) => (ab(z - 1.56) < 0.08 && z < 1.7 ? light(EMBER, 8) : 0) });
  A.lamp(X - 0.95, Y + 0.12, 1.5, 4.4, 1.15, { fall: 2.6, dark: true });
}
/** His table: purple to the floor, a gold hem; what he sells on it. */
/** (`half`: how far it reaches to each side) */
export function table(X: number, Y: number, half = 1.26): void {
  // (as high as the mystic's hand that rests on it, and as near)
  const put = at(X, Y - 0.18), H = 0.755, k = half / 1.26, short = k < 0.8;
  counter(X, Y - 0.18, half, H);
  const ware = (f: F3, m: number | F3, z1: number, v?: F3): void => put(f, m, 1.3, z1, { ry: 0.42, d: 0.05, z0: H, v });
  const flask = (a: number, b: number, z: number, c: number, e: number, r: number): number => mn(mx(Math.hypot(a - c, b - e, z - H - r) - r, H - z), mx(oct(a - c, b - e, r * 0.36), z - H - r * 3.1, H - z));
  const FL: [number, number, number, number, number][] = [[-1.08, 0.06, 0.105, PURPLE, 6], [-0.82, -0.1, 0.085, TEAL, 7], [-0.62, 0.12, 0.075, EMBER, 5], [-0.42, -0.08, 0.1, TEAL, 5]];
  for (const [c, e, r, m, t] of short ? [FL[0], FL[2]] : FL) ware((a, b, z) => flask(a, b, z, c * k, e, r), CANVAS, H + 0.4, (_a, _b, z) => (z < H + r * 1.6 ? light(m, z > H + r * 1.35 ? t + 1 : t) : 0));
  // (rings on a cushion; a chain on a stand; a crystal on its foot; a scale)
  ware((a, b, z) => mx(ab(a + 0.05) - 0.17, ab(b - 0.08) - 0.13, z - H - 0.09 + ab(a + 0.05) * 0.2), TEAL, H + 0.14, (a, b) => (h2(Math.floor(a * 14), Math.floor(b * 14), 3) > 0.66 ? light(EMBER, 6) : 0));
  ware((a, b, z) => mn(mx(ab(a - 0.38 * k) - 0.12 + (z - H) * 0.12, ab(b + 0.06) - 0.05, z - H - 0.38), 9), WOOD, H + 0.4, (a, _b, z) => (ab(Math.hypot((a - 0.38 * k) * 1.3, z - H - 0.34) - 0.13) < 0.022 && z < H + 0.34 ? light(EMBER, 7) : 0));
  ware((a, b, z) => mn(mx(oct(a - 0.78 * k, b, 0.1 - (z - H) * 0.5), z - H - 0.12), mx(oct(a - 0.78 * k, b, 0.105 - ab(z - H - 0.25) * 0.45), ab(z - H - 0.27) - 0.19)), (_a, _b, z) => (z > H + 0.12 ? TEAL : EMBER), H + 0.48, (a, b, z) => (z > H + 0.12 ? light(TEAL, a - 0.78 * k + b > 0.02 ? 6 : 8) : 0));
  ware((a, b, z) => mn(mx(oct(a - 1.1 * k, b, 0.018), z - H - 0.34), mx(ab(a - 1.1 * k) - 0.16, ab(b) - 0.015, ab(z - H - 0.33) - 0.014), mx(oct(ab(a - 1.1 * k) - 0.14, b, 0.06), ab(z - H - 0.13) - 0.015), mx(oct(a - 1.1 * k, b, 0.07), z - H - 0.03)), EMBER, H + 0.38);
}
function forge(X: number, Y: number): void {
  const put = at(X, Y);
  // (a hearth of stone to his hip, open to him on two sides; a hood of iron on two posts; its chimney up the wall)
  put((a, b, z) => mn(mx(ab(a) - 0.46, ab(b) - 0.46, z - 0.6, -mx(ab(a) - 0.22, 0.2 - b, z - 0.36 + a * a)), mx(ab(a) - 0.5, ab(b) - 0.5, ab(z - 0.6) - 0.05, -mx(ab(a) - 0.34, ab(b) - 0.34, 0.58 - z)), mx(ab(ab(a) - 0.42) - 0.06, b - 0.05, -0.5 - b, z - 1.3)), STONE, 0.52, 1.32, { v: (a, b, z) => (z > 0.64 ? 0.6 : (ab(((z / 0.22 + 20) % 1) - 0.5) > 0.42 || ab((((a - b) / 0.42 + (Math.floor(z / 0.22) & 1) * 0.5 + 20) % 1) - 0.5) > 0.45 ? -0.9 : 0.1)) });
  put((a, b, z) => mx(ab(a) - 0.36, ab(b) - 0.36, z - 0.66 - 0.05 * h2(Math.floor(a * 14), Math.floor(b * 14), 9), 0.5 - z), EMBER, 0.38, 0.74, { d: 0.01, z0: 0.5, v: coals, safe: true });
  flames(X, Y - 0.05, 0.68, 0.2, 0.42, 0.02);
  // (the hood beaten out of four plates, riveted, one dent in it; over it the stack: stones of its own, a collar, black where the smoke has come out)
  put((a, b, z) => { const t = mn(1, mx(0, (z - 1.3) / 0.85)), r = 0.54 - 0.32 * t, stack = z > 2.15 ? 0.014 * (h2(Math.floor(z / 0.24), Math.floor((a + b + 9) / 0.23), 640) - 0.5) + (ab(z - 4.02) < 0.09 ? -0.045 : 0) : 0.03 * mx(0, 1 - Math.hypot(a + 0.1, z - 1.62) / 0.14); return mx(ab(a) - r + stack, b - (0.54 - 0.62 * t) + stack, -0.52 - b, 1.26 - z, z - 4.27 + 0.05 * h2(Math.floor(a * 9), Math.floor(b * 9), 641), -mx(ab(a) - r + 0.05, b - 0.48 + 0.6 * t, 1.2 - z, z - 1.34 - 0.3), -mx(ab(a) - 0.13, ab(b + 0.3) - 0.13, 3.9 - z)) * 0.8; }, (_a, _b, z) => (z > 2.15 ? STONE : IRON), 0.6, 4.3, { d: 0.03, z0: 1.2, v: (a, b, z) => {
    if (z > 2.15) { const u = b > -0.085 ? a : b, c = Math.floor(z / 0.24), q = u / 0.27 + (c & 1) * 0.5 + 0.3 * h2(c, 7, 642), top = mx(0, z - 3.55) * 2.1 * (0.6 + 0.8 * noise(u * 7, z * 3, 643)); return (z > 4.1 && ab(a) < 0.135 && ab(b + 0.3) < 0.135 ? -3 : 0) - top + (ab(z - 4.02) < 0.085 ? 0.7 : A_course(u, z) < 0 ? -0.95 : (h2(Math.floor(q), c, 644) - 0.5) * 1.1); }
    const t = mn(1, mx(0, (z - 1.3) / 0.85)), side = b > 0.5 - 0.62 * t ? a : b, r = 0.54 - 0.32 * t, edge = r - ab(side);
    return z < 1.37 ? (ab((((side + 9) / 0.13) % 1) - 0.5) < 0.12 && z > 1.3 ? 2 : 0.8) : ab(side + 0.02) < 0.012 ? -1.3 : edge < 0.05 ? (ab((((z + 9) / 0.14) % 1) - 0.5) < 0.13 ? 1.7 : -0.5) : ab(ab(side + 0.02) - 0.05) < 0.014 && ab((((z + 9) / 0.14) % 1) - 0.5) < 0.12 ? 1.5 : -0.25 - t * 0.7 + (noise(side * 6, z * 5, 645) > 0.62 ? -0.5 : 0);
  } });
  A.lamp(X - 0.1, Y + 0.12, 0.98, 6.2, 1.35, { fall: 3.2, dark: true });
}
const A_course = (u: number, z: number): number => (ab(((z / 0.24 + 20) % 1) - 0.5) > 0.44 || ab(((u / 0.3 + (Math.floor(z / 0.24) & 1) * 0.5 + 20) % 1) - 0.5) > 0.45 ? -0.9 : 0.1);
export function anvil(X: number, Y: number): void {
  const put = at(X, Y);
  put((a, b, z) => mn(mx(oct(a, b, 0.205 + 0.02 * noise(Math.atan2(b, a) * 3, 1, 646) + mx(0, 0.09 - z) * 0.25), z - 0.4), mx(oct(a, b, 0.222), ab(z - 0.27) - 0.025)), WOOD, 0.26, 0.42, { safe: true, v: (a, b, z) => (z > 0.385 ? -1.9 - (ab(((Math.hypot(a, b) / 0.055) % 1) - 0.5) < 0.15 ? 0.6 : 0) : ab(z - 0.27) < 0.027 ? ((S.m = IRON), -1.6) : -2.6 + (noise(Math.atan2(b, a) * 6, z * 2, 647) > 0.58 ? -0.8 : 0.2)) });
  put((a, b, z) => mn(mx(ab(a) - 0.13, ab(b) - 0.09, ab(z - 0.47) - 0.1), mx(ab(a - 0.05) - 0.26 - mx(0, -a) * 0.2, ab(b) - 0.11 + mx(0, -a - 0.1) * 0.42, ab(z - 0.6) - 0.06)), IRON, 0.42, 0.68, { d: 0.01, safe: true, v: (_a, _b, z) => (z > 0.64 ? -1.6 : -3) });
  // (his shadow falls from here on the wall between his wagon and the forge)
  A.lamp(X + 0.78, Y + 1.4, 0.5, 6, 1.9, { fall: 8, dark: true });
  add({ f: (x, y, z) => mx(ab(x - 21.7) - 0.05, ab(y - 9.5) - 2.6, ab(z - 0.6) - 0.6), m: IRON, ghost: true, clear: true, box: [21.6, 6.8, 0, 21.8, 12.2, 1.2] }); // (kept off the snow on the near wall)
  A.lamp(X + 0.1, Y - 0.1, 0.95, 2.2, 0.8, { fall: 1, dark: true });
}
/** The hot iron as it lies on the anvil (while he has it in his tongs it does not). */
export const hotIron = (X = 19.5, Y = 8.5): void => at(X, Y)((a, b, z) => mx(ab(a + 0.02) - 0.24, ab(b - 0.01) - 0.035, ab(z - 0.685) - 0.03), EMBER, 0.3, 0.74, { d: 0.02, z0: 0.62, safe: true, v: (a) => light(EMBER, a < 0.08 ? 8 : a < 0.16 ? 6 : 4) });
function rack(X: number, Y: number): void {
  const put = at(X, Y);
  put((u, w, z) => mn(mx(ab(ab(u) - 0.46) - 0.04, ab(w + 0.2) - 0.05, z - 1.02), mx(ab(u) - 0.5, ab(w + 0.2) - 0.035, mn(ab(z - 0.92), ab(z - 0.28)) - 0.035), mx(ab(ab(u) - 0.46) - 0.05, ab(w + 0.1) - 0.24, z - 0.06)), WOOD, 0.55, 1.05, { ry: 0.45 });
  // (a long sword and a falchion hung by their guards, a bearded axe, a round shield that has been used)
  const sword = (u: number, z: number): number => mn(mx(ab(u + 0.35) - 0.036 + mx(0, 0.3 - z) * 0.12, 0.08 - z, z - 0.9), mx(ab(u + 0.35) - 0.105, ab(z - 0.9 - ab(u + 0.35) * 0.25) - 0.02), mx(ab(u + 0.35) - 0.02, ab(z - 1.0) - 0.1), Math.hypot(u + 0.35, z - 1.12) - 0.036);
  const falchion = (u: number, z: number): number => { const v = u - 0.02 - 0.09 * (0.9 - z) ** 2; return mn(mx(v - 0.03, -0.032 - 0.05 * mx(0, 0.75 - z) - v, 0.2 - z + mx(0, v + 0.05) * 1.1, z - 0.88), mx(ab(u - 0.02) - 0.075, ab(z - 0.88 + (u - 0.02) * 0.3) - 0.02), mx(ab(u - 0.02) - 0.021, ab(z - 0.97) - 0.09)); };
  const axe = (u: number, z: number): number => mn(mx(ab(u + 0.17 - z * 0.03) - 0.02, 0.06 - z, z - 1.34), mx(u + 0.12, -0.31 - u, ab(z - 1.17 + (u + 0.17) * 0.35) - 0.05 - 0.55 * mx(0, -0.17 - u) - (z < 1.17 ? 0.5 * mx(0, -0.2 - u) : 0)));
  put((u, w, z) => mx(mn(sword(u, z), falchion(u, z), axe(u, z)), ab(w + 0.08) - 0.016) * 0.8, IRON, 0.55, 1.4, { ry: 0.45, d: 0.03, v: (u, _w, z) => {
    const a = sword(u, z), b = falchion(u, z), c = axe(u, z);
    if (c < a && c < b) return u + 0.17 - z * 0.03 > -0.024 && ab(u + 0.17 - z * 0.03) < 0.024 && !(z > 1.1 && z < 1.24) ? ((S.m = WOOD), z < 0.5 && z > 0.36 ? -0.8 : 0.7) : u < -0.27 ? 2.6 : 0.4;
    if (a < b) return z > 1.08 ? ((S.m = EMBER), -1.6) : z > 0.92 ? ((S.m = PURPLE), ((z * 22) % 1) < 0.4 ? -0.8 : 0.6) : z > 0.87 ? ((S.m = EMBER), -1.8) : ab(u + 0.35) < 0.009 && z > 0.4 ? -1 : u < -0.35 ? 2 : 0.8;
    return z > 0.9 ? ((S.m = WOOD), ((z * 20) % 1) < 0.35 ? -1.4 : 0) : z > 0.85 ? 0 : u - 0.02 - 0.09 * (0.9 - z) ** 2 < -0.045 ? 2.6 : 0.5;
  } });
  put((u, w, z) => mx(Math.hypot(u - 0.3, z - 0.66) - 0.235, ab(w + 0.05) - 0.022 - mx(0, 0.07 - Math.hypot(u - 0.3, z - 0.66)) * 0.8, -(Math.hypot(u - 0.17, z - 0.88) - 0.045)), WOOD, 0.6, 0.95, { ry: 0.45, d: 0.04, v: (u, _w, z) => {
    const a = u - 0.3, b = z - 0.66, q = Math.hypot(a, b);
    if (q > 0.2) return (S.m = IRON), ab(((Math.atan2(b, a) * 1.6 + 9) % 1) - 0.5) < 0.09 ? 2.6 : 0.8;
    if (q < 0.066) return (S.m = IRON), a < 0 ? 2.6 : 0.2;
    if (ab(a * 0.86 + b * 0.5 + 0.03) < 0.012 && b > 0.02) return -2.6; // (a cut across it)
    const t = ab(ab(a) - ab(b)) < 0.0 ? 0 : (a > 0) === (b > 0); S.m = t ? TEAL : CANVAS;
    return (((a + 9) * 13) % 1 < 0.13 ? -1.3 : t ? 0.5 : -0.7) + (noise(a * 13, b * 13, 654) > 0.7 ? ((S.m = WOOD), 0.4) : 0);
  } });
}
/** THE CHILD'S CHALK, over the bar: a wagon and its horse, five hand in hand, the last one small, snow. How far from a stroke (0.017 thick) at half its size. */
export function chalk(u: number, v: number): number {
    let q = 9;
    q = mn(q, seg(u, v, -1.34, -0.05, -0.86, -0.05), seg(u, v, -1.34, -0.05, -1.34, 0.02), seg(u, v, -0.86, -0.05, -0.86, 0.02), ab(Math.hypot((u + 1.1) * 0.62, v - 0.0) - 0.125) + (v < 0 ? 1 : 0), ab(Math.hypot(u + 1.24, v + 0.09) - 0.045), ab(Math.hypot(u + 0.96, v + 0.09) - 0.045));
    q = mn(q, seg(u, v, -0.7, 0.0, -0.46, 0.0), seg(u, v, -0.7, 0, -0.72, -0.13), seg(u, v, -0.64, 0, -0.63, -0.13), seg(u, v, -0.5, 0, -0.5, -0.13), seg(u, v, -0.46, 0, -0.43, -0.13), seg(u, v, -0.46, 0, -0.38, 0.1), seg(u, v, -0.38, 0.1, -0.28, 0.06));
    for (let i = 0; i < 5; i++) {
      const c = -0.06 + i * 0.22, k = i === 4 ? 0.65 : i === 1 ? 0.85 : 1, f = -0.13;
      q = mn(q, ab(Math.hypot(u - c, v - f - 0.22 * k) - 0.032), seg(u, v, c, f + 0.18 * k, c, f + 0.08 * k), seg(u, v, c, f + 0.08 * k, c - 0.04, f), seg(u, v, c, f + 0.08 * k, c + 0.04, f), i < 4 ? seg(u, v, c, f + 0.15 * k, c + 0.22, f + 0.12) : 9);
    }
    for (const [a, b] of [[1.08, 0.08], [1.24, -0.04], [1.42, 0.07], [1.5, -0.08]]) q = mn(q, seg(u, v, a - 0.03, b, a + 0.03, b), seg(u, v, a, b - 0.03, a, b + 0.03));
    return q;
}
/** THE GREAT GATE: two leaves of planks in an arch of stone, a wagon's beam across them, and over the beam a child has drawn the way they came. */
function gate(): void {
  const X = 14.5, r = 1.5, hole = (u: number, z: number): number => mx(ab(u) - r, z > 1.5 ? (Math.hypot(ab(u) + 0.7, (z - 1.5) * 1.55) - 2.2) * 0.8 : -1);
  A.carve((x, y, z) => mx(hole(x - X, z), 4.6 - y, -z), [X - 1.6, 4.5, 0, X + 1.6, 6.2, 2.8]);
  const put = (f: F3, m: number | F3, b: number[], d: number, v?: F3): void => { add({ f, m, stand: false, d, box: b, v }); };
  put((x, y, z) => mn(mx(ab(ab(x - X) - 1.72) - 0.05, ab(y - 6.12) - 0.13, ab(z - 0.86) - 0.04), mx(ab(ab(x - X) - 1.72) - 0.05, ab(y - 6.23) - 0.025, ab(z - 0.94) - 0.1)), IRON, [X - 1.8, 5.98, 0.8, X + 1.8, 6.27, 1.06], 20.05);
  // (beyond it the mountain road, under snow, two ruts in it, a rail)
  put((x, y, z) => mx(ab(x - X) - 1.75, y - 4.9, -9 - y + 9.6, ab(z + 0.24) - 0.22), SNOW, [X - 1.8, 0.6, -0.5, X + 1.8, 4.92, 0], 10, (x) => (ab(ab(x - X) - 0.52) < 0.09 ? -1.6 : 0.3));
  put((x, y, z) => mx(mn(mx(ab(ab(y - 3) - 1.1) - 0.05, z - 0.5), mx(ab(y - 3) - 1.9, ab(z - 0.42) - 0.04)), ab(ab(x - X) - 1.62) - 0.05, -z), WOOD, [X - 1.7, 1, 0, X + 1.7, 4.92, 0.55], 10);
  put((x, y, z) => mx(ab(hole(x - X, z) - 0.13) - 0.13, ab(y - 6.02) - 0.1, -z), STONE, [X - 1.8, 5.9, 0, X + 1.8, 6.14, 2.95], 20, (x, _y, z) => { const u = ab(x - X), a = z > 1.5 ? Math.atan2(z - 1.5, u) * 4.4 : z / 0.3; return ab(a - Math.floor(a) - 0.5) > 0.42 ? -1 : 0.4 + (h2(Math.floor(a), u > 0 ? 1 : 0) - 0.5) * 0.6; });
}
const GX = 14.5, holeOf = (u: number, z: number): number => mx(ab(u) - 1.5, z > 1.5 ? (Math.hypot(ab(u) + 0.7, (z - 1.5) * 1.55) - 2.2) * 0.8 : -1);
/** Its two leaves, `up` lifted (they go up into the wall as one, as today's does). */
export function gateLeaves(up: number): void {
  const X = GX;
  add({ f: (x, y, z0) => { const z = z0 - up; return mx(holeOf(x - X, z), holeOf(x - X, z0), ab(y - 5.62) - 0.06 - (ab(z - 0.42) < 0.06 || ab(z - 0.76) < 0.05 ? 0.03 : 0), 0.03 - z); }, m: (x, _y, z0) => { const z = z0 - up; return ab(z - 0.42) < 0.06 || ab(z - 0.76) < 0.05 ? IRON : WOOD; }, stand: false, d: 19.9, box: [X - 1.55, 5.5, up, X + 1.55, 5.75, 2.85], v: (x, _y, z0) => { const z = z0 - up; const q = (x - X) / 0.25 + 40, i = Math.floor(q); if (z > 1.24 && z < 2.35 && (z > 1.8 ? chalk((x - X + 0.36) / 1.55 - 0.82, (z - 2.02) / 1.55) : chalk((x - X + 0.12) / 1.95 + 0.4, (z - 1.52) / 1.95)) < 0.012) return (S.m = CANVAS), 2.6; return ab(x - X) < 0.022 || q - i < 0.1 ? -1.6 : z < 0.85 && (ab(z - 0.42) < 0.06 || ab(z - 0.76) < 0.05) ? 0.2 : (h2(i, 7) - 0.5) * 0.9 + 0.2; } });
}
/** THE BAR: the pole of a wagon, iron at its ends, in two hooks. `k` 0 whole; then it bends, breaks in the middle, its halves swing down off the hooks and come to
 *  lean on the wall to both sides (1). */
export function gateBar(k: number): void {
  const X = GX, BZ = 1.06, HH = 0.17, e = k < 0.25 ? 0 : (k - 0.25) / 0.75, t = e * e * (3 - 2 * e);
  for (const s of [-1, 1]) {
    // (each half: its middle, how it is turned; the inner end drops first)
    const cx = s * (0.93 + 1.12 * t), cz = BZ - 0.12 * t + 0.32 * Math.sin(t * 3.14) - (k < 0.25 ? 0 : 0), an = s * (k < 0.25 ? 0.28 * k : 0.07 + (1.42 - 0.07) * t), ca = Math.cos(an), sa = Math.sin(an);
    const L = (x: number, z: number): [number, number] => { const u = (x - X - cx) * s, w = z - cz; return [u * ca + w * sa * s, -u * sa * s + w * ca]; };
    add({ f: (x, y, z) => { const [u, w] = L(x, z); return mn(mx(ab(u) - 0.93 + (k > 0.2 ? 0.05 * noise(y * 40, z * 30, 3) : 0), ab(y - 6.08) - 0.1, ab(w) - HH), mx(ab(u - 0.79) - 0.06, ab(y - 6.08) - 0.13, ab(w) - HH - 0.04)) * 0.95; }, m: (x, _y, z) => (L(x, z)[0] > 0.71 ? IRON : WOOD), stand: false, d: 20.4,
      box: [X + cx - 1.05, 5.94, mx(0, cz - 1.05), X + cx + 1.05, 6.24, cz + 1.05], v: (x, y, z) => { const [u, w] = L(x, z); return y < 6.12 ? 0.6 : u < -0.86 && k > 0.2 ? 2 : -0.3 + (ab(w) > HH - 0.03 ? 0.5 : 0); } });
  }
}
/** Which of the ring's six it is, in the layout's own order (its `ring.stones`). */
const STONES = [[-2, -1], [-1, -2], [1, -2], [-2, 1], [2, -1], [-1, 2]];
/** (where the ring is: another town has it elsewhere) */
let ringAt = [9.5, 14.5];
export const setRing = (x: number, y: number): void => { ringAt = [x, y]; };
const stoneNo = (X: number, Y: number): number => STONES.findIndex(([a, b]) => ab(X - ringAt[0] - a) < 0.1 && ab(Y - ringAt[1] - b) < 0.1);
export let smithShade = 0;
export const setSmith = (n: number): void => { smithShade = n; };
/** (what is made of many parts and stands on one square is one piece to godot: each piece more is dearer to draw) */
const ONE_PIECE = ['barrel', 'stash', 'piece', 'pillar', 'anvil', 'rack', 'trough', 'tentTable', 'forge', 'brazier'];
let pieces = 0;
export function asOne(f: () => void): void {
  const n = A.objsNow().length, m = into?.length ?? 0, id = 900000 + (pieces++ % 90000); f();
  const mine: { stand?: boolean; ghost?: boolean; tag?: number; id?: number; d?: number; box?: number[] }[] = (into ? into.slice(m) : A.objsNow().slice(n)).filter((o) => o.stand && !o.ghost && !o.tag);
  const d = mine[0]?.d; for (const o of mine) (o.id = id), (o.d = d);
}
export function thing(kind: string, X: number, Y: number): void { if (!ONE_PIECE.includes(kind)) stood(kind, X, Y); else asOne(() => stood(kind, X, Y)); }
function stood(kind: string, X: number, Y: number): void {
  const put = at(X, Y);
  if (portalHere && kind === 'piece' && X === 12.45 && Y === 6.45) return; // (the bush by the gate: the wheel stands there then)
  if (kind === 'armourer') {
    // (HIS SHADOW goes with him: the wall behind him is baked once for each of these; 0 at rest, 1 the hammer up, 2 down, 3 turned to the coals)
    const TRUNK: [number[], number[], number] = [[0, 0, 0.85], [0, 0, 1.1], 0.27], tongs: [number[], number[], number] = [[0.22, 0.05, 1.15], [0.26, 0.25, 0.86], 0.08];
    shade(X, Y, 1.56, false, smithShade === 1 ? [[[-0.2, 0, 1.18], [-0.46, -0.04, 1.3], 0.07], [[-0.46, -0.04, 1.3], [-0.44, 0, 1.66], 0.055], [[-0.44, 0, 1.6], [-0.36, 0, 1.94], 0.025], [[-0.5, 0, 1.97], [-0.2, 0, 1.92], 0.075], tongs, TRUNK]
      : smithShade === 2 ? [[[-0.2, 0.1, 1.14], [-0.2, 0.4, 0.98], 0.08], [[-0.2, 0.4, 0.98], [-0.16, 0.66, 0.84], 0.03], [[-0.24, 0.7, 0.82], [-0.06, 0.7, 0.8], 0.08], tongs, [[0, 0.1, 0.85], [0, 0.14, 1.12], 0.28]]
      : smithShade === 3 ? [[[0.1, -0.1, 1.15], [0.42, -0.2, 0.98], 0.08], [[0.42, -0.2, 0.98], [0.85, -0.4, 0.86], 0.025], [[-0.1, 0.1, 1.1], [-0.05, 0.3, 0.8], 0.08], TRUNK] : [[[-0.22, 0, 1.16], [-0.38, 0.05, 0.92], 0.08], [[-0.38, 0.05, 0.92], [-0.34, 0.32, 0.84], 0.07], [[-0.4, 0.42, 0.86], [-0.26, 0.42, 0.84], 0.08], tongs, TRUNK]);
  } else if (kind === 'brazier') {
    put((a, b, z) => { let q = 9; for (const k of [0, 1, 2]) q = mn(q, capsule(a, b, z, [Math.cos(k * 2.1 + 0.6) * 0.1, Math.sin(k * 2.1 + 0.6) * 0.1, 0.66], [Math.cos(k * 2.1 + 0.6) * 0.25, Math.sin(k * 2.1 + 0.6) * 0.25, 0.02], 0.025, 0.03)); return mn(q, mx(oct(a, b, 0.27 - mx(0, 0.84 - z) * 0.8), ab(z - 0.74) - 0.1, -mx(oct(a, b, 0.2), 0.78 - z))); }, IRON, 0.32, 0.86, { safe: true });
    put((a, b, z) => mx(oct(a, b, 0.2), z - 0.82, 0.7 - z), EMBER, 0.24, 0.84, { z0: 0.7, d: 0.01, safe: true, v: coals });
    flames(X, Y, 0.8, 0.17, 0.42, 0.02);
    A.lamp(X, Y, 1.05, Y > 15 ? 3.0 : 2.7, 0.8, { dark: true });
  } else if (kind === 'pillar') {
    // (shot off, a candle on what is left of it; the other, at 10.5, 9.5, is gone: nobody saw it behind the stone and everybody walked into it, 26 Dec 2026)
    stump(X, Y, 0.86, -0.5); candle(X + 0.03, Y + 0.02, 0.86, 0.04);
  }
  else if (kind === 'barrel') barrel(X, Y);
  else if (kind === 'urn') put((a, b, z) => mx(oct(a, b, z < 0.36 ? 0.12 + 0.34 * z : z < 0.55 ? 0.242 - (z - 0.36) * 0.7 : 0.1 + (z > 0.62 ? 0.05 : 0)), z - 0.7) * 0.8, TEAL, 0.27, 0.72);
  else if (kind === 'stash') {
    // THE STASH: his chest, bound in iron, a lantern on its lid
    chest(X, Y);
    lantern(X - 0.12, Y - 0.05, 0.57, 0.03);
    A.lamp(X - 0.12, Y - 0.02, 0.98, 2.9, 0.85, { fall: 2, dark: true });
  } else if (kind === 'anvil') anvil(X, Y);
  else if (kind === 'forge') forge(X, Y);
  else if (kind === 'rack') rack(X, Y);
  else if (kind === 'trough') {
    // (the quench: thick boards let into each other at the corners, two straps; water with ash on it, and the tongs over its edge)
    put((a, b, z) => mn(mx(ab(a) - 0.3, ab(b) - 0.42, z - 0.42, 0.04 - z, -mx(ab(a) - 0.235, ab(b) - 0.355, 0.33 - z)), mx(ab(ab(b) - 0.3) - 0.035, ab(a) - 0.316, z - 0.425, 0.285 - ab(a)), mx(ab(a) - 0.33, ab(ab(b) - 0.32) - 0.05, z - 0.05)) * 0.92, WOOD, 0.36, 0.44, { ry: 0.45, v: (a, b, z) => {
      if (z > 0.3 && z < 0.4 && ab(a) < 0.235 && ab(b) < 0.355) return (S.m = SNOW), noise(a * 6, b * 9, 655) > 0.66 ? 0.2 : noise(a * 4 + 3, b * 11, 656) > 0.62 ? 2.6 : 1.3;
      if (ab(ab(b) - 0.3) < 0.036 && ab(a) > 0.29) return (S.m = IRON), ab(z - 0.12) < 0.015 || ab(z - 0.32) < 0.015 ? 2.4 : 0.5;
      const u = ab(a) > 0.29 ? b : a, r = Math.floor(z / 0.135), n = noise(u * 3, z * 25 + r * 5, 657);
      return z > 0.4 ? 0.9 : ((z / 0.135) % 1) < 0.11 ? -1.8 : (h2(r, ab(a) > 0.29 ? 1 : 2, 658) - 0.5) * 0.8 + (n > 0.66 ? -0.7 : n < 0.25 ? 0.4 : 0) + (0.42 - ab(b) < 0.045 && r & 1 && ab(a) > 0.29 ? 0.6 : 0) + (z < 0.1 ? -0.6 : 0);
    } });
    put((a, b, z) => mn(capsule(a, b, z, [0.05, 0.1, 0.36], [0.44, 0.2, 0.6], 0.016, 0.018), capsule(a, b, z, [0.05, 0.16, 0.34], [0.42, 0.27, 0.62], 0.016, 0.018)), IRON, 0.5, 0.68, { ry: 0.45, z0: 0.3, d: 0.03, v: () => 1.4 });
  } else if (kind === 'rug') {
    put((a, b, z) => mx(ab(a) - 1.42, ab(b - 0.25) - 1.72, z - 0.022), PURPLE, 1.46, 0.03, { ry: 2.0, lies: true, v: (a, b) => {
      const e = mn(1.42 - ab(a), 1.72 - ab(b - 0.25)), u = (a + b) / 0.5, w = (a - b) / 0.5;
      if (e < 0.05) return ab(((a + b) * 12) % 1) < 0.5 ? ((S.m = CANVAS), 0) : -0.6;
      if (e < 0.2) return (S.m = TEAL), 0.6;
      if (e < 0.24) return (S.m = EMBER), -0.6;
      return ab(u - Math.round(u)) + ab(w - Math.round(w)) < 0.24 ? ((S.m = CANVAS), 0) : 0;
    } });
  } else if (kind === 'mystic') { tent(X, Y); shade(X, Y, 1.5, true, [[[-0.2, 0, 1.15], [-0.3, 0.25, 0.95], 0.08]]); }
  else if (kind === 'tentTable') table(X, Y);
  else if (kind === 'wordsmith') shade(X, Y, 1.5, true, []);
  else if (kind === 'runeSlab') {
    put((a, b, z) => mn(mx(ab(ab(a) - 0.32) - 0.11, ab(b) - 0.24, z - 0.46), mx(ab(a) - 0.52, ab(b) - 0.33, ab(z - 0.53) - 0.09, -mx(oct(a, b, 0.17), 0.57 - z))), STONE, 0.56, 0.64, { tag: 14, v: (a, b, z) => {
      if (z > 0.54 && oct(a, b, 0.18) < 0) return rune(8);
      if (z > 0.6) return ab(oct(a, b, 0.24)) < 0.02 ? rune(7) : 0.6;
      if (z > 0.46) { const s = b > 0.3 ? a : b, i = Math.floor(s / 0.24 + 40); if (sign(i, (s / 0.24 + 40 - i - 0.5) * 3, (z - 0.53) / 0.055, 0.28)) return rune(7); }
      return 0;
    } });
  } else if (kind === 'runeStone') {
    // (as tall as today's, its edge toward the ring, a sign on each side that is seen)
    const s = Math.round(X * 3 + Y * 5), H = 2.15 + 0.35 * h2(s, 1), lean = (h2(s, 2) - 0.5) * 0.1;
    put((a0, b, z) => { const a = a0 - lean * z, t = z / H, w = (0.3 - 0.1 * t) * (t > 0.78 ? 1 - (t - 0.78) * 3.4 : 1); return mx(ab(a) - w, ab(b) - w * 0.9, (ab(a) + ab(b)) * 0.7071 - w * 1.08, z - H + a * 0.4) * 0.85; }, STONE, 0.46, H + 0.1, { tag: 2 + 2 * stoneNo(X, Y), v: (a0, b, z) => {
      const a = a0 - lean * z, u = b > a ? a : b;
      for (let i = 0; i < 3; i++) if (sign(s + i * 2, u / 0.11, (z - 0.62 - i * 0.42) / 0.13, 0.2)) return rune(7);
      return (noise(u * 5, z * 3, s) - 0.5) * 0.9 + (h2(Math.floor(z * 2.3 + u), s, 4) - 0.5) * 0.5;
    } });
  } else if (kind === 'stranger') shade(X - 0.27, Y, 1.5, true, []);
  else if (kind === 'piece') {
    // (two of them plants; the others what people who camp here have set down)
    if (X === 17.35) { HIDDEN.length || HIDDEN.push([X, Y]); stock(X, Y); } else if (Y === 19.45) boots(X - 0.05, Y - 0.2); else if (X === 8.7) potted(X, Y, 1); else if (X === 21.55) firewood(X, Y);
    else if (Y === 13) washtub(X, Y); else if (Y === 16) bucket(X, Y); else staved(X, Y, 0.82);
  }
}
/** What hangs flat on a wall's face (x = p), from u0 to u1 along y: a quilt of patches, or harness on its pegs. */
function hung(p: number, u0: number, u1: number, z0: number, z1: number, quilt: boolean): void {
  const c = (u0 + u1) / 2, h = (u1 - u0) / 2;
  if (quilt) return void add({ f: (x, y, z) => mx(ab(y - c) - h, z - z1 + 0.08 * (1 - ((y - c) / h) ** 2), z0 + 0.05 * Math.sin(y * 9) - z, ab(x - p - 0.05 - 0.02 * Math.sin(y * 11)) - 0.02) * 0.9, m: (_x, y, z) => [TEAL, CANVAS, PURPLE, WOOD, CANVAS][Math.floor(h2(Math.floor((y - u0) / 0.3), Math.floor((z - z0) / 0.3), 77) * 5)], box: [p - 0.02, u0, z0 - 0.06, p + 0.12, u1, z1 + 0.02],
    v: (_x, y, z) => (ab((((y - u0) / 0.3) % 1) - 0.5) > 0.44 || ab((((z - z0) / 0.3) % 1) - 0.5) > 0.44 ? -0.9 : Math.sin(y * 11) * 0.4) });
  // (reins slung from peg to peg in two bows, a saddle cloth folded over the rail beside them: nothing round next to something straight, which read as a number)
  const bow = (y: number, z: number, deep: number): number => { const u = (y - c + 0.28) / 0.3; return mx(ab(z - z1 + 0.04 + deep * (1 - u * u)) * 0.55 - 0.022, ab(u) * 0.3 - 0.3); }, cloth = (y: number, z: number): number => mx(ab(y - c - 0.33) - 0.24, z - z1 - 0.06, z1 - 0.62 - 0.1 * (y - c) - z);
  add({ f: (x, y, z) => mn(mx(mn(bow(y, z, 0.62), bow(y, z, 0.3)), ab(x - p - 0.05) - 0.03), mx(cloth(y, z), ab(x - p - 0.08) - 0.06), mx(ab(y - c) - 0.62, ab(z - z1) - 0.035, ab(x - p - 0.06) - 0.05)) * 0.9, m: (_x, y, z) => (cloth(y, z) < 0.02 ? TEAL : WOOD), box: [p - 0.02, c - 0.66, z1 - 0.8, p + 0.16, c + 0.66, z1 + 0.08], v: (_x, y, z) => (cloth(y, z) < 0.02 && z < z1 - 0.44 && z > z1 - 0.52 ? 1.4 : 0.4) });
}
export function lantern(X: number, Y: number, z0: number, d: number): void {
  at(X, Y)((a, b, z) => mn(mx(oct(a, b, 0.08), mn(ab(z - z0 - 0.02), ab(z - z0 - 0.22)) - 0.022), mx(oct(a, b, 0.055), ab(z - z0 - 0.12) - 0.1), mx(ab(Math.hypot(a, z - z0 - 0.25) - 0.06) - 0.012, ab(b) - 0.012, z0 + 0.24 - z)), (_a, _b, z) => (ab(z - z0 - 0.12) < 0.08 ? EMBER : IRON), 0.1, z0 + 0.34, { z0, d, safe: true, v: (_a, _b, z) => (ab(z - z0 - 0.12) < 0.08 ? light(EMBER, 8) : 0) });
}

// --- the caravan ---
type Face = (f: F3) => F3;
/** A covered wagon: u along it (its pole toward +u), w across, z up; `alongY`: it stands along y. `store`: open behind, shelves in it. */
export function wagon(X: number, Y: number, alongY: boolean, g: number, long: number, store: boolean, cloth = CANVAS): void {
  const T: Face = (f) => (alongY ? (a, b, z) => f(b, a, z - g) : (a, b, z) => f(a, b, z - g)), rx = alongY ? 0.8 : long + 0.35, ry = alongY ? long + 0.35 : 0.8;
  const put = (f: F3, m: number | F3, z1: number, d = 0, v?: F3): void => at(X, Y)(T(f), typeof m === 'number' ? m : T(m), rx, z1 + g, { ry, d, v: v && T(v), lies: true });
  const wheel = (u: number, w: number, z: number, c: number, r: number): number => { const q = Math.hypot(u - c, z - r), a = Math.atan2(z - r, u - c); return mx(mn(ab(q - r + 0.045) - 0.045, q - 0.075, mx(ab(Math.sin(a * 5)) * q * 0.32 - 0.022, q - r)), ab(ab(w) - 0.63) - 0.035); };
  // (ten spokes and a hub to each, an iron tyre in two pieces, mud still on the lower half)
  const at2 = (u: number): [number, number] => (u < 0 ? [-long * 0.58, 0.42] : [long * 0.62, 0.34]);
  put((u, w, z) => mn(wheel(u, w, z, -long * 0.58, 0.42), wheel(u, w, z, long * 0.62, 0.34), ...[[-long * 0.58, 0.42], [long * 0.62, 0.34]].map(([c, r]) => mx(Math.hypot(u - c, z - r) - 0.062, ab(ab(w) - 0.64) - 0.075)), mx(Math.hypot(u + long * 0.58, z - 0.42) - 0.03, ab(w) - 0.6), mx(Math.hypot(u - long * 0.62, z - 0.34) - 0.03, ab(w) - 0.6)), (u, _w, z) => { const [c, r] = at2(u); return Math.hypot(u - c, z - r) > r - 0.028 ? IRON : WOOD; }, 0.86, 0.02, (u, w, z) => {
    const [c, r] = at2(u), q = Math.hypot(u - c, z - r), an = Math.atan2(z - r, u - c), mud = z < 0.13 + 0.06 * noise(u * 9, 1, 650) ? -0.9 : 0;
    return q > r - 0.03 ? (ab(ab(an) - 1.2) < 0.06 ? 2 : 0.3) + mud : q < 0.07 && ab(w) > 0.66 ? (q < 0.03 ? ((S.m = IRON), 1.8) : 0.9) : q > r - 0.1 ? 0.55 + (ab(((an * 0.955 + 9) % 1) - 0.5) > 0.47 ? -2 : 0) + mud : -0.1;
  });
  // (its box of boards, flaring, strapped; a chest of tools slung under it; its hoops and its cloth)
  put((u, w, z) => mn(mx(ab(u) - long, ab(w) - 0.5 - (z - 0.5) * 0.18, ab(z - 0.72) - 0.24, -mx(ab(u) - long + (store ? -0.2 : 0.06), ab(w) - 0.44, 0.56 - z)), mx(ab(ab(u) - long * 0.5) - 0.03, ab(w) - 0.525 - (z - 0.5) * 0.18, ab(z - 0.72) - 0.245, 0.46 - ab(w)), mx(ab(u) - long - 0.02, ab(ab(w) - 0.55) - 0.025, ab(z - 0.955) - 0.022)), WOOD, 1, 0.01, (u, w, z) => {
    if (z > 0.93) return 1.1;
    if (ab(w) > 0.5 + (z - 0.5) * 0.18 + 0.008) return (S.m = IRON), ab(((z / 0.13 + 20) % 1) - 0.5) < 0.13 && ab(ab(u) - long * 0.5) < 0.014 ? 2.4 : 0.4;
    const r = Math.floor(z / 0.155), f = z / 0.155 - r, x = ab(w) > 0.42 ? u : w, n = noise(x * 2.2, z * 24 + r * 7, 651), k = Math.floor((x + (r & 1) * 0.6 + 9) / 1.25);
    return f < 0.1 || ab((x + (r & 1) * 0.6 + 9) / 1.25 - k) < 0.012 ? -1.7 : (h2(r, k, 652) - 0.5) * 1.1 + (f > 0.86 ? 0.55 : 0) + (n > 0.68 ? -0.7 : n < 0.24 ? 0.4 : 0);
  });
  const hoops = 4, bow = (u: number): number => { const q = ((u + long) / (2 * long)) * hoops; return q - Math.round(q); };
  const arch = (u: number, w: number, z: number): number => { const e = ab(bow(u)) * 2, sag = 0.07 * e * e * (0.6 + 0.6 * mn(1, mx(0, z - 0.95) * 2)) + 0.007 * Math.sin(ab(w) * 40 + z * 26 + u * 3) * e, W = 0.62 - sag * 0.6, H = 1.07 - sag, q = (ab(w) / W) ** 2.6 + (mx(0, z - 0.92) / H) ** 2.6; return (Math.pow(q, 1 / 2.6) - 1) * 0.6; };
  const hem = (u: number): number => 0.88 - 0.045 * (1 - ab(bow(u)) * 2) + 0.02 * Math.sin(u * 19);
  put((u, w, z) => mx(ab(arch(u, w, z)) - 0.024, ab(u) - long - 0.12, hem(u) - z) * 0.75, cloth, 2.05, 0.03, (u, w, z) => {
    // (`flat`: the cloth's own working, in place of its stuff's)
    const own = S.v, e = bow(u), side = ab(e) * 2;
    if (u > -0.3 && u < 0.12 && z > 1.05 && z < 1.4 && !store) { const a = ab(u + 0.09 + (z - 1.22) * 0.12), b = ab(z - 1.225 + (u + 0.09) * 0.1); if (a < 0.17 && b < 0.135) return a > 0.145 || b > 0.112 ? ((S.m = CANVAS), ((u + z) * 13 + 20) % 1 < 0.45 ? 0.6 - own : -1.6 - own) : ((S.m = TEAL), 0.2 - own); }
    if (z < hem(u) + 0.035) return -1.2 - own;
    if (ab(e) < 0.035) return 1.0 - own;
    if (ab(e) < 0.075) return -0.75 - own;
    const run = noise(u * 9, z * 1.1 + ab(w), 653), fold = Math.sin(ab(w) * 40 + z * 26 + u * 3);
    return (side > 0.6 ? -0.4 : 0.1) + (fold > 0.6 && z < 1.75 ? 0.6 : fold < -0.6 && z < 1.75 ? -0.55 : 0) + (run > 0.68 ? -0.5 : run < 0.26 ? 0.35 : 0) - (z < 1.02 ? 0.5 : 0) - own;
  });
  // (its cords, made fast along the box)
  put((u, w, z) => mx(ab(ab(bow(u)) - 0) * (2 * long) / hoops - 0.012, ab(ab(w) - 0.585) - 0.014, ab(z - 0.84) - 0.075), CANVAS, 1, 0.035, () => 1);
  if (store) {
    // (open to the smith: two shelves, helms, shields and bars on them; a lamp within)
    put((u, w, z) => mn(mx(ab(u - long * 0.3) - 0.03, ab(w) - 0.5, z - 1.8, 0.6 - z), mx(ab(u - long * 0.55) - long * 0.35, ab(w) - 0.5, mn(ab(z - 1.02), ab(z - 1.42)) - 0.025)), WOOD, 1.85, 0.0, (u, _w, z) => (u < long * 0.36 ? -3.2 : mn(ab(z - 1.02), ab(z - 1.42)) < 0.03 && u > long * 0.86 ? 0.9 : -0.6));
    for (const q of WARES) put((u, w, z) => mx(q.f(w - q.w, z - q.z), ab(u - long * 0.84) - q.deep) * 0.8, IRON, q.z + q.h + 0.05, 0.01, (_u, w, z) => q.v(w - q.w, z - q.z));
  } else {
    // (its two ends drawn in round a dark mouth; its pole down; a bucket, a coil of rope)
    put((u, w, z) => mx(arch(u, w, z), ab(ab(u) - long + 0.03) - 0.03, 0.9 - z, -mx(oct(w, z - 1.3, 0.24), 0)), cloth, 2, 0.02, () => -0.9);
    put((u, w, z) => mn(mx(oct(u + 0.15, ab(w) - 0.68, 0.1), ab(z - 0.44) - 0.12), mx(ab(Math.hypot(u - 0.35, z - 0.72) - 0.1) - 0.035, ab(ab(w) - 0.62) - 0.05)), (u) => (u < 0.1 ? WOOD : CANVAS), 0.95, 0.04, () => 0.5);
  }
}
/** THE HORSE, asleep on its feet under a blanket: u along it (its head toward +u). */
/** (`q`: how far its weight has gone over, its head lifted, its near ear laid back, its tail swung) */
export type Rest = { lean?: number; head?: number; ear?: number; tail?: number };
export function horse(X: number, Y: number, g: number, q: Rest = {}): void {
  const W = q.lean ?? 0, HU = (q.head ?? 0) * 0.16, TL = q.tail ?? 0;
  const legs: number[][][] = [[[0.42, 0.13, 0.92, 0.12], [0.45, 0.13, 0.5, 0.062], [0.43, 0.13, 0.16, 0.045], [0.47, 0.13, 0.03, 0.065]], [[0.36, -0.13, 0.92, 0.12], [0.38, -0.13, 0.5, 0.062], [0.37, -0.13, 0.16, 0.045], [0.41, -0.13, 0.03, 0.065]],
    [[-0.48, 0.13, 0.94, 0.19], [-0.38, 0.13, 0.66, 0.1], [-0.6, 0.13, 0.42, 0.062], [-0.53, 0.13, 0.15, 0.045], [-0.48, 0.13, 0.03, 0.065]], [[-0.52, -0.13, 0.94, 0.19], [-0.46, -0.13, 0.66, 0.1], [-0.68, -0.13, 0.42, 0.062], [-0.62, -0.13, 0.15, 0.045], [-0.57, -0.13, 0.03, 0.065]]];
  const bone = (u: number, w: number, z: number, L: number[][]): number => { let d = 9; for (let i = 0; i + 1 < L.length; i++) d = mn(d, capsule(u, w, z, L[i], L[i + 1], L[i][3], L[i + 1][3])); return d; };
  const trunk = (u: number, w0: number, z: number, w = w0 - W * mx(0, z - 0.3) * 0.12): number => mn(capsule(u, w * 1.05, z, [-0.46, 0, 1.0], [0.36, 0, 0.98], 0.245, 0.255), capsule(u, w * 1.1, z, [0.36, 0, 1.06], [0.44, 0, 0.9], 0.2, 0.19));
  // (its neck low, its head hanging)
  const neck = (u: number, w: number, z: number): number => mn(capsule(u, w * 1.35, z, [0.42, 0, 1.08], [0.82, 0, 1.34 + HU], 0.2, 0.125), capsule(u, w * 1.15, z, [0.84, 0, 1.36 + HU], [1.02 + HU * 0.5, 0, 1.0 + HU * 1.6], 0.115, 0.07), capsule(u, w - 0.05, z, [0.82, 0, 1.44 + HU], [0.8 - 0.12 * (q.ear ?? 0), 0.02 + 0.05 * (q.ear ?? 0), 1.55 + HU - 0.05 * (q.ear ?? 0)], 0.035, 0.012), capsule(u, w + 0.05, z, [0.82, 0, 1.44 + HU], [0.8, -0.02, 1.55 + HU], 0.035, 0.012));
  const T = (f: F3): F3 => (a, b, z) => f(b, a, z - g), put = (f: F3, m: number, d: number, v?: F3): void => at(X, Y)(T(f), m, 0.45, 1.75 + g, { ry: 1.2, d, lies: true, v: v && T(v) });
  put((u, w, z) => { let d = mn(trunk(u, w, z), neck(u, w, z)); for (const L of legs) d = mn(d, bone(u, w, z, L)); return d * 0.9; }, WOOD, 0, (_u, _w, z) => (z < 0.09 ? -1.6 : z < 0.22 ? 1.4 : 0.25));
  put((u, w, z) => mn(mx(ab(w) - 0.028, capsule(u, w, z, [0.44, 0, 1.3], [0.86, 0, 1.5 + HU], 0.09, 0.05)), capsule(u, w, z, [-0.7, 0, 1.08], [-0.78, 0.09 * TL, 0.8], 0.06, 0.07), capsule(u, w, z, [-0.78, 0.09 * TL, 0.8], [-0.77 - 0.04 * ab(TL), 0.26 * TL, 0.5], 0.07, 0.06)), WOOD, 0.02, () => -1.7);
  put((u, w, z) => mx(ab(mn(trunk(u, w, z), z < 1 ? ab(w) * 1.05 - 0.255 : 9) - 0.035) - 0.02, ab(u + 0.1) - 0.44 - 0.03 * Math.sin(z * 9), 0.6 + 0.04 * Math.sin(u * 12) - z) * 0.8, PURPLE, 0.03, (u, _w, z) => (z < 0.7 ? ((S.m = CANVAS), 0) : ab(((u + 0.1) / 0.29 + 20.5) % 1 - 0.5) < 0.13 ? ((S.m = CANVAS), -0.2) : 0.5));
}
/** (`breath` 0 to 1; `turn` 0 to 1: he turns over, his back to us) */
export function bedroll(X: number, Y: number, g: number, alongY: boolean, m: number, asleep: boolean, breath = 0, turn = 0): void {
  const up = 0.035 * breath + 0.09 * Math.sin(turn * 3.14), roll = 0.1 * Math.sin(turn * 3.14) + 0.05 * turn;
  const T: Face = (f) => (alongY ? (a, b, z) => f(b, a, z - g) : (a, b, z) => f(a, b, z - g));
  const put = (f: F3, k: number, d: number, v?: F3): void => at(X, Y)(T(f), k, alongY ? 0.36 : 0.86, 0.5 + g, { ry: alongY ? 0.86 : 0.36, d, lies: true, v: v && T(v) });
  put((u, w, z) => mx(ab(u) - 0.78, ab(w) - 0.28, z - 0.07), CANVAS, 0, () => -0.4);
  put((u, w, z) => mx(ab(u + 0.6) - 0.15, ab(w) - 0.2, z - 0.17 + w * w * 1.5), CANVAS, 0.01, () => 0.8);
  if (!asleep) return put((u, w, z) => mx(ab(u - 0.25) - 0.5, ab(w) - 0.3, z - 0.12 - 0.03 * Math.sin(u * 9 + w * 4)), m, 0.02);
  put((u, w, z) => mx(ab(u - 0.18) - 0.6, ab(w - roll) - 0.31, z - 0.3 - up + ab(w - roll) * 0.55 + mx(0, u - 0.1) * 0.12 - 0.05 * mx(0, 1 - ab(u - 0.3) * 5) + ab(u - 0.15) * 0.05) * 0.8, m, 0.02, (u, w) => (Math.sin(u * (14 - 3 * turn) + w * (6 - 11 * turn)) > 0.72 ? -0.8 : 0.2));
  put((u, w, z) => mx(oct(u + 0.56, w - roll, 0.125), z - 0.33) * 0.8, WOOD, 0.03, (u) => (u > -0.52 + 0.3 * turn ? 2 : -0.8));
}
export const crate = (X: number, Y: number, g: number, s: number, d = 0): void => boxed(X, Y, g, s, d);
export const sack = (X: number, Y: number, g: number, k: number): void => sacking(X, Y, g, k);
/** Washing on a rope from (y0) to (y1) before the wall x = 6. */
export function washing(x: number, y0: number, y1: number, z: number, sway = 0): void {
  const mid = (y0 + y1) / 2, half = (y1 - y0) / 2, sagAt = (y: number): number => z - 0.2 * (1 - ((y - mid) / half) ** 2);
  const put = (f: F3, m: number, a: number, b: number, v?: F3): void => { add({ f, m, box: [x - 0.12 - mx(0, -sway) * 0.4, a, z - 1.0, x + 0.12 + mx(0, sway) * 0.4, b, z + 0.05], stand: false, v }); };
  put((a, b, c) => mx(Math.hypot(a - x, c - sagAt(b)) - 0.016, ab(b - mid) - half), CANVAS, y0, y1);
  const ONE: [number, number, number, number, number][] = [[0.13, 0.27, 0.62, CANVAS, 1], [0.34, 0.15, 0.55, TEAL, 0], [0.52, 0.3, 0.48, PURPLE, 2], [0.72, 0.16, 0.6, CANVAS, 0], [0.88, 0.12, 0.34, TEAL, 2]];
  ONE.forEach(([t, w, h, m, kind], i) => {
    const c = y0 + (y1 - y0) * t;
    put((a, b, q) => {
      const u = b - c, d = sagAt(b) - q, wave = 0.025 * Math.sin(u * 14 + i * 2 + d * 3) + sway * d * (0.75 + 0.25 * h2(i, 3)) * 0.5;
      // (a shirt by its arms, hose by the waist, a sheet)
      const cut = kind === 1 ? mn(mx(ab(u) - 0.17, d - h), mx(ab(u) - w - 0.08, d - 0.2 + ab(u) * 0.12)) : kind === 0 ? mx(ab(u) - w, d - h, -mx(ab(u) - 0.02 - d * 0.03, 0.2 - d)) : mx(ab(u) - w, d - h - 0.04 * Math.sin(u * 11 + i));
      return mx(cut, -d - 0.01, ab(a - x - wave) - 0.016) * 0.8;
    }, m, c - w - 0.14, c + w + 0.14, (_a, b, q) => (Math.sin((b - c) * 14 + i * 2 + (sagAt(b) - q) * 3) > 0.4 ? 0.5 : -0.35));
  });
}
/** A waypoint's disc of stone; its lines burn in the floor's own row of the ring's light. */
export function waypoint(X: number, Y: number, asleep = false): void {
  at(X, Y)((a, b, z) => mn(mx(oct(a, b, 0.78), z - 0.05), mx(oct(a, b, 0.62), z - 0.1)), STONE, 0.82, 0.12, { lies: true, v: (a, b, z) => { const q = Math.hypot(a, b); if (z > 0.08 && (ab(q - 0.5) < 0.026 || (q < 0.44 && ab(Math.sin(Math.atan2(b, a) * 3)) * q < 0.03) || q < 0.08)) { if (asleep) return -1.6; S.m = FLAG; S.row = 4; S.glow = 7; return 0; } return 0.3; } });
}
/** THE PORTAL IN PLACE OF THE GATE (portal_anew.ts; for its own pictures alone, tools/godot_portal.ts): what stands there then, and no round pad. */
let portalHere: (() => void) | null = null;
export const setPortal = (f: (() => void) | null): void => { portalHere = f; };
export const portalOn = (): boolean => portalHere !== null;
export const standPortal = (): void => portalHere?.();
export function caravan(): void {
  const K = 0.14;
  if (portalHere) { portalHere(); boarded(14, 17, 17, 19); } else { gate(); waypoint(9.5, 7.5); }
  // THE STAIRS' KERB; THE CAGE
  add({ f: (x, y, z) => mx(ab(x - 15.55) - 1.57, ab(y - 18) - 1.14, z - 0.13, -mx(13 - x, x - 17, ab(y - 18) - 1)), m: STONE, box: [13.96, 16.84, 0, 17.14, 19.16, 0.14], v: (x, y) => (ab((((ab(y - 18) > 1 ? x : y) / 0.55 + 20) % 1) - 0.5) > 0.46 ? -1 : 0.4) });
  // (the shaft's kerb; what stands in it: `hatch`, `cage`)
  at(20.5, 18.5)((a, b, z) => mx(mx(ab(a), ab(b)) - 0.62, 0.46 - mx(ab(a), ab(b)), z - 0.09), STONE, 0.64, 0.1, { lies: true, v: (a, b) => (ab(((((ab(a) > ab(b) ? b : a) / 0.41 + 20.5) % 1) - 0.5)) > 0.45 ? -1 : 0.3) });
  alcove(K);
  // the cell where they sleep, washing on a rope before it
  lantern(5.72, 14.74, K, 0); A.lamp(5.72, 14.7, 0.7, 2.4, 0.6, { dark: true });
  // the horse, its hay; the pot over the fire, a place to lie by it
  at(5.62, 18.0)((a, b, z) => mx(Math.hypot(a, b) - 0.34 + (z - K) * 0.9, z - K - 0.32) - 0.05 * noise(a * 12, b * 12 + z * 9, 3), WOOD, 0.45, 0.55, { lies: true, v: (a, b, z) => 1.4 + (h2(Math.floor((a - b) * 20), Math.floor((a + b) * 7 + z * 9), 3) - 0.5) * 2 });
  sack(5.5, 16.35, K, 0.9); sack(5.1, 16.3, K, 0.75);
  const FX = 4.75, FY = 19.3, F = at(FX, FY);
  F((a, b, z) => { let q = 9; for (const k of [0.3, 2.4, 4.5]) q = mn(q, capsule(a, b, z, [Math.cos(k) * 0.32, Math.sin(k) * 0.32, K], [0, 0, 1.05], 0.022, 0.02)); return mn(q, mx(oct(a, b, 0.17 - mx(0, 0.5 - z) * 0.4), ab(z - 0.56) - 0.12, -mx(oct(a, b, 0.13), 0.62 - z)), mx(oct(a, b, 0.012), ab(z - 0.85) - 0.2)); }, IRON, 0.4, 1.1, { safe: true, lies: true });
  F((a, b, z) => mx(Math.hypot(a, b) - 0.2, z - K - 0.07), EMBER, 0.22, 0.24, { safe: true, lies: true, v: coals });
  flames(FX, FY, K + 0.05, 0.16, 0.26, 0.01, true);
  A.lamp(FX + 0.1, FY - 0.05, 0.55, 4.2, 1.0, { fall: 2.2, dark: true });
  hung(3, 17.6, 19.4, 1.25, 2.75, true); hung(3, 16.2, 17.3, 1.5, 2.6, false); hung(4, 13.2, 14.6, 1.5, 2.6, true);
  // the cell by the gate
  lantern(11.78, 4.4, K, 0); A.lamp(11.75, 4.5, 0.6, 2.4, 0.6, { dark: true });
  // the smith's own wagon, open to him
  wagon(17.0, 4.55, true, K, 1.0, true);
  A.lamp(17.0, 5.3, 1.72, 2.6, 0.8, { dark: true });
  void chain; void box;
}

/** THE TRIAL STONE'S ALCOVE (town_anew.ts ALCOVE): two worn steps under the stone, and what people have left before it: candles burnt down, a bowl, a cup, a folded cloth. Low, off the hall's floor. */
function alcove(K: number): void {
  const X = 4.75, Y = 9.55;
  const slab = (hx: number, y0: number, y1: number, z1: number, s: number): void => add({ f: (x, y, z) => mx(ab(x - X) - hx, y - y1 + 0.05 * noise(x * 2.2, s, 701), y0 - y, z - z1 + 0.035 * mx(0, 1 - Math.hypot((x - X - 0.15) / 0.6, (y - y1) / 0.3)), (x - X) + (y - y1) * 0.8 - hx + 0.1) * 0.9, m: STONE, box: [X - hx, y0, 0, X + hx, y1 + 0.02, z1 + 0.01], lies: true,
    v: (x, y, z) => { const u = (x - X) / 0.62 + (s & 1) * 0.5 + 20, f = ab((u % 1) - 0.5); return (f > 0.47 ? -1.1 : 0) + (h2(Math.floor(u), s, 702) - 0.5) * 0.5 + (y1 - y < 0.06 && z > z1 - 0.05 ? 0.7 : 0) + (noise(x * 6, y * 6 + z * 5, 703) > 0.72 ? -0.5 : 0) + (z > K + 0.18 ? -2.2 * mx(0, 1 - mx(0, mx(ab(x - X) - 0.7, ab(y - Y) - 0.2)) / 0.1) : 0); } } as Step);
  slab(1.1, 9.0, 10.42, K + 0.1, 1); slab(0.92, 9.0, 10.12, K + 0.2, 2);
  // (candles, each a round of wax in what has run off it; none burns: the light on them is the stone's; of the stone's stuff, pale, for that has rows for the cyan)
  const wax = (x: number, y: number, g: number, h: number, s: number): void => at(x, y)((a, b, z) => mn(mx(Math.hypot(a, b) - 0.05 - 0.012 * noise(Math.atan2(b, a) * 3, z * 9, s), z - g - h + 0.03 * mx(0, 0.05 - Math.hypot(a, b)) * 20), mx(Math.hypot(a, b) - 0.1 - 0.05 * noise(Math.atan2(b, a) * 2, 1, s) + (z - g) * 0.9, z - g - 0.07), mx(Math.hypot(a, b) - 0.012, z - g - h - 0.045)) * 0.8, STONE, 0.2, g + h + 0.06, { lies: true, v: (a, b, z) => (z > g + h ? -4 : z > g + h - 0.03 ? 4 : noise(Math.atan2(b, a) * 4, z * 4, s) > 0.6 ? 3.2 : 2.3) });
  wax(5.7, 10.0, K, 0.3, 1); wax(5.82, 9.72, K, 0.17, 2); wax(5.62, 10.28, K, 0.12, 3); wax(5.45, 10.3, K + 0.1, 0.22, 4); wax(5.78, 11.42, K, 0.2, 5); wax(5.62, 11.62, K, 0.11, 6);
  // (the bowl, a few coins in it; a cup; a cloth folded twice)
  at(5.3, 10.72)((a, b, z) => mx(Math.hypot(a, b) - 0.08 - mx(0, z - K) * 0.75, z - K - 0.12, -mx(Math.hypot(a, b) - 0.04 - mx(0, z - K) * 0.75, K + 0.07 - z)) * 0.8, IRON, 0.2, K + 0.14, { lies: true, v: (a, b, z) => (z < K + 0.09 && Math.hypot(a, b) < 0.13 && h2(Math.floor(a * 22), Math.floor(b * 22), 5) > 0.5 ? 2.6 : 0.6) });
  at(5.68, 10.85)((a, b, z) => mx(ab(a) - 0.17, ab(b) - 0.12, z - K - 0.06 - 0.02 * noise(a * 8, b * 8, 9)) * 0.9, PURPLE, 0.2, K + 0.1, { lies: true, v: (a, b) => (ab(ab(a) - 0.12) < 0.015 ? 1.6 : ab(b) < 0.012 ? -1 : 0) });
}

/** Those who sleep, where: godot lets each breathe, and turn over now and then. */
export const SLEEPERS: [number, number, boolean, number][] = [[4.95, 13.4, false, TEAL], [4.95, 14.2, false, PURPLE], [3.7, 18.6, true, TEAL], [10.95, 4.6, false, TEAL], [10.95, 5.35, false, PURPLE]];
export const KERB = 0.14;
/** THE HATCH over the shaft: two leaves of oak bound in iron, a bolt across; `k` 0 shut, 1 slid apart under the kerb: then one looks down the shaft. */
export function hatch(k: number): void {
  const R = 0.46, G = 0.8164; // (a dot's way over the floor for each dot down the shaft: the eye's line)
  at(20.5, 18.5)((a, b, z) => mx(mx(ab(a), ab(b)) - R, z - 0.05, -z), IRON, R + 0.02, 0.06, { lies: true, v: (a, b) => {
    const w = ab(a) - k * R;
    if (w > 0) {
      const band = ab(ab(b) - 0.26) < 0.05, bolt = k < 0.02 && ab(b) < 0.035 && ab(a) < 0.2;
      if (band || bolt) return ab(a - 0.12) < 0.02 && bolt ? 1.4 : 0.4;
      S.m = WOOD; return ab(((ab(a) - k * R) / 0.115) % 1) < 0.12 ? -1.6 : 0.1;
    }
    // (down it: its two far sides in courses, then the dark)
    const da = (a + R) / G, db = (b + R) / G, t = mn(da, db);
    if (t > 2.2) return light(SNOW, 0);
    S.m = STONE; const u = da < db ? b - t * G : a - t * G, c = ab((((t / 0.27 + 20) % 1) - 0.5)) > 0.42 || ab((((u / 0.5 + (Math.floor(t / 0.27) & 1) * 0.5 + 20) % 1) - 0.5)) > 0.45;
    return (da < db ? 0.2 : -0.6) - t * 1.6 - (c ? 0.8 : 0);
  } });
}
/** THE CAGE, its floor `z0` over the hall's, its gate `open` (0 to 1, slid aside): what of it is behind him who stands in it, and what is before him. */
export function cage(z0: number, open: number): void {
  const R = 0.4, bar = (u: number): number => ab((((u / 0.13 + 40.5) % 1) - 0.5)) * 0.13 - 0.016, put = at(20.5, 18.5);
  const side = (a: number, b: number, z: number, front: boolean): number => {
    const w = front ? mx(a, b) - R : mx(-a, -b) - R, far = front ? a > b : -a > -b, u = far ? b : a, gate = front && !far;
    const rails = mn(ab(z - 0.95) - 0.022, ab(z - 1.6) - 0.045, ab(z - 0.06) - 0.03), gone = gate && u < R - 0.06 && u > -R + 0.06 + (1 - open) * 0.68 - 0.0001 && z < 1.55 && z > 0.1 ? 9 : 0;
    return mx(ab(w) - 0.02, mn(rails + gone, bar(u) + gone), ab(u) - R - 0.02, z - 1.64, -z);
  };
  const cut = (f: F3): F3 => (a, b, zz) => mx(f(a, b, zz - z0), 0.02 - zz) ;
  put(cut((a, b, z) => mn(side(a, b, z, false), mx(mx(ab(a), ab(b)) - R, ab(z - 0.03) - 0.03), mx(ab(a + R) - 0.035, ab(b + R) - 0.035, z - 1.64))), IRON, 0.46, 2.3 + mx(0, z0), { d: -0.34 });
  put(cut((a, b, z) => mn(side(a, b, z, true), mx(mn(mx(ab(a - R) - 0.035, ab(b - R) - 0.035), mx(ab(a + R) - 0.035, ab(b - R) - 0.035), mx(ab(a - R) - 0.035, ab(b + R) - 0.035)), z - 1.64), mx(mx(ab(a), ab(b)) - R - 0.03 + (z - 1.64) * 1.1, 1.6 - z, -(mx(ab(a), ab(b)) - R + 0.03 + (z - 1.64) * 1.1)) * 0.7, mx(mx(ab(a), ab(b)) - 0.07, ab(z - 1.98) - 0.06), mx(ab(Math.hypot(a, z - 2.1) - 0.075) - 0.02, ab(b) - 0.02))), IRON, 0.46, 2.3 + mx(0, z0), { d: 0.34 });
}
/** THE STAIRS FALLEN IN: the well full of its own stones, treads among them, heaped a little over the kerb. */
export function fallen(): void {
  for (let i = 0; i < 40; i++) {
    const x = 14.18 + 2.64 * h2(i, 71), y = 17.16 + 1.68 * h2(i, 72), mid = 1 - mx(ab(x - 15.5) / 1.5, ab(y - 18) / 1.0), s = 0.12 + 0.16 * h2(i, 73), tr = i % 5 === 0, t = h2(i, 74) * 3.14, tilt = (h2(i, 75) - 0.5) * 0.9, z = mid * 0.34 * h2(i, 76);
    at(x, y)((a, b, c) => { const u = a * Math.cos(t) + b * Math.sin(t), w = -a * Math.sin(t) + b * Math.cos(t), q = c - z - u * tilt; return mx(ab(u) - (tr ? 0.38 : s), ab(w) - s * 0.75, ab(q) - (tr ? 0.07 : s * 0.62), (ab(u) + ab(w)) * 0.7 - s * (tr ? 1.6 : 1.15)) * 0.8; }, i % 3 ? STONE : FLAG, 0.5, z + 0.5, { z0: 0, v: (a) => (h2(i, 77) - 0.5) * 1.2 + (tr && ab(a) < 0.02 ? 0.5 : 0) });
  }
  at(15.5, 18)((a, b, z) => mx(ab(a) - 1.48, ab(b) - 0.98, z - 0.1 - 0.16 * noise(a * 3, b * 3, 5)) * 0.7, STONE, 1.5, 0.3, { ry: 1, d: -1.2, v: (a, b) => (noise(a * 6, b * 6, 9) - 0.5) * 2.2 - 0.6 });
}
