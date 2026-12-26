// THE GREAT SHAFT ROUND THE RIM (rim_anew.ts): a works of iron and timber, not a village. The town is a round deck hung in the middle of a shaft far wider than itself, with the
// endless shaft going down through the deck. Round it, a storey lower, runs the works' own gallery, on beams let into the wall: winches, bales, coils of chain, a cart on its rails;
// on the far side the wall goes up out of sight, with a second gallery on it, lit doors, wheels as high as a house and cranes that reach out over the hole. On the near side there is
// only the gallery's edge, lamps let down on chains, and the dark. All of it is round (12, 12).
import * as A from './solid/world';
import type { RGB, Stuff } from './solid/world';
import { capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { CLOTH, EARTH, FIR, GLOW, ICE, IRON, O, PAVE, SNOW as PALE, STONE, STUFFS as YARD, WOOD, alive, at, barrel, crate, dim, glow, lamp, layGrounds, masonry, wheelF } from './yard_kit';
import type { Alive, Land } from './yard_kit';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, PI2 = 6.283185;
/** The deck's middle; the pit's edge and the deck's; the tongue out to the landing (the map's own: assets/rim/layout.json). */
export const C = 12, PIT = 3.82, DECK = 9.58, TONGUE = { at: (172 * Math.PI) / 180, out: 1.75, r: 1, half: 0.45 };
/** The lower gallery: how deep, from where to where; the wall. */
const LOW = -2.7, G0 = 10.15, G1 = 13.3, HIGH = 3.3;
const all = (t: RGB[], k = 0.86): RGB[] => t.map((c) => dim(c, k));
const RIM: Stuff[] = YARD.slice();
RIM[PALE] = { warm: true, tones: all([[22, 21, 48], [32, 32, 66], [45, 46, 86], [62, 65, 108], [83, 88, 134], [108, 116, 160], [138, 148, 184], [172, 182, 206], [206, 214, 224]]) };
RIM[EARTH] = { warm: true, tones: all([[14, 13, 36], [20, 20, 50], [28, 29, 66], [39, 42, 84], [53, 58, 104], [71, 78, 126], [94, 102, 150], [124, 134, 176], [162, 172, 200]]) };
RIM[FIR] = { warm: true, tones: all([[26, 14, 34], [40, 20, 42], [60, 29, 48], [84, 41, 52], [110, 56, 58], [138, 76, 68], [168, 102, 84], [198, 136, 110], [224, 176, 146]]) }; // (rust)
RIM[PAVE] = { warm: true, tones: all([[24, 16, 38], [36, 24, 50], [52, 34, 60], [70, 47, 70], [91, 63, 80], [116, 84, 92], [144, 110, 110], [174, 142, 134], [204, 178, 166]]) }; // (planks grey with age)
const LAND: Land = { h: () => -9, paths: [], banks: [], paved: () => 0, stuffs: RIM, reach: 84, top: 11, deep: 30, lie: (x, y) => deepDown(x, y) };
/** Far below: the shaft's own rings of stone, one under another, hardly to be told from the dark. */
function deepDown(x: number, y: number): number {
  const a = x - C, b = y - C, r = Math.hypot(a, b), n = Math.floor(r / 2.1), t = (Math.atan2(b, a) / PI2 + 1) * (n * 5 + 6), k = Math.floor(t), f = (r / 2.1) - n;
  S.m = EARTH;
  return f > 0.9 ? -3.6 : -9;
}

/** Hewn timber: `u` along it, `w` across. */
const timber = (u: number, w: number, s: number): number => { const n = noise(u * 1.5, w * 17 + s, 233), k = Math.floor(u / 0.42 + h2(Math.floor(s), 1, 234)); return (h2(k, Math.floor(s), 235) - 0.5) * 0.7 + (n > 0.68 ? -0.8 : n < 0.28 ? 0.45 : 0); };
/** A stretch of a round thing: from r0 to r1, z0 to z1, between two angles (degrees), cut into pieces so that each is asked for only where it is. `f`: more of its shape: (u along it in tiles at its middle, r, z). */
type Round = (u: number, r: number, z: number, an: number) => number;
export function arc(r0: number, r1: number, z0: number, z1: number, a0: number, a1: number, m: number | Round, o: { f?: Round; v?: Round; clear?: boolean; add?: typeof A.add; off?: number; cut?: number; stand?: boolean; d?: number; safe?: boolean } = {}): void {
  const n = mx(1, Math.ceil((a1 - a0) / (o.cut ?? 24))), off = o.off ?? O, rm = (r0 + r1) / 2;
  for (let i = 0; i < n; i++) {
    const p = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180, q = ((a0 + ((a1 - a0) * (i + 1)) / n) * Math.PI) / 180, mid = (p + q) / 2, half = (q - p) / 2, ends = i === 0 || i === n - 1;
    const P = (x: number, y: number): [number, number] => { const a = x - C - off, b = y - C - off, r = Math.hypot(a, b); let t = Math.atan2(b, a) - mid; t -= PI2 * Math.round(t / PI2); return [r, t]; };
    const F: F3 = (x, y, z) => { const [r, t] = P(x, y); return mx(r - r1, r0 - r, z - z1, z0 - z, (ab(t) - half) * r - (ends ? 0 : 0.02), o.f ? o.f((t + mid) * rm, r, z, t + mid) : -9); };
    const G = (g: Round): F3 => (x, y, z) => { const [r, t] = P(x, y); return g((t + mid) * rm, r, z, t + mid); };
    const X: number[] = [], Y: number[] = [];
    for (const r of [r0, r1]) for (let k = 0; k <= 6; k++) { const t = p + ((q - p) * k) / 6; X.push(C + off + Math.cos(t) * r); Y.push(C + off + Math.sin(t) * r); }
    (o.add ?? A.add)({ f: F, m: typeof m === 'number' ? m : G(m), v: o.v && G(o.v), clear: o.clear, stand: o.stand, lampSafe: o.safe, d: o.d ?? (o.stand ? 2 * C + (Math.cos(mid) + Math.sin(mid)) * rm : undefined), box: [mn(...X) - 0.1, mn(...Y) - 0.1, z0, mx(...X) + 0.1, mx(...Y) + 0.1, z1] });
  }
}
/** Dressed stone laid in rings: courses of `ch`, each stone its own tone. */
export const courses = (u: number, z: number, ch = 0.42, long = 0.95): number => masonry(u, z, ch, long).v * 1.05 + (noise(u * 0.4, z * 0.5, 172) - 0.5) * 1.1;
/** Planks along or across a round way: across it, each about `w` wide, no two of a width; nailed over the beams, one in nine newer than the rest, one split, one worn through at its end. */
const planks = (u: number, r: number, w = 0.34): number => {
  const at = (i: number): number => (i + (h2(i, 5, 173) - 0.5) * 0.46) * w; let i = Math.floor(u / w); if (at(i) > u) i--; else if (at(i + 1) <= u) i++;
  const a = u - at(i), e = at(i + 1) - u, W = a + e, t = h2(i, 3, 173), n = noise(r * 1.5, i * 3.1 + a * 9, 174), nail = ab((((r + 0.13 * h2(i, 6, 173)) / 0.98 + 9) % 1) - 0.5) < 0.026 && mn(ab(a - W * 0.24), ab(e - W * 0.24)) < 0.02;
  if (a < 0.028 + 0.03 * mx(0, noise(r * 3, i * 7, 176) - 0.6)) return -1.9;
  if (nail) return -1.6;
  if (t > 0.84 && ab(a - W * 0.55 - 0.04 * Math.sin(r * 4 + i)) < 0.012 && noise(r * 0.8, i * 5, 177) > 0.45) return -1.7;
  return (t - 0.5) * 1.2 + (h2(i, 7, 173) > 0.89 ? 1.1 : 0) + (n > 0.66 ? -0.6 : n < 0.28 ? 0.35 : 0) + (e < 0.03 ? 0.4 : 0) + (noise(r * 1.1, u * 0.7, 178) - 0.5) * 0.7;
};
const on = (r: number, deg: number): [number, number] => [C + r * Math.cos((deg * Math.PI) / 180), C + r * Math.sin((deg * Math.PI) / 180)];
/** A lantern let down on a chain from `top` to `z`. */
function let_down(x: number, y: number, z: number, top: number): void {
  at(x, y, z)((a, b, c) => mn(mx(oct(a, b, 0.13), ab(c) - 0.17), mx(oct(a, b, 0.17 - mx(0, c - 0.17) * 0.8), ab(c - 0.21) - 0.06)), (_a, _b, c) => (ab(c) < 0.14 ? GLOW : IRON), 0.2, 0.32, { z0: -0.24, safe: true, clear: true, v: (_a, _b, c) => (ab(c) < 0.14 ? glow(7) : 0) });
  at(x, y, z)((a, b, c) => mx(oct(a, b, 0.022 + 0.016 * Math.sin(c * 30)), 0.25 - c, c - (top - z)), IRON, 0.06, top - z, { z0: 0.2, safe: true, clear: true, v: () => 0.4 });
  lamp(x, y, z, 4.4, 1.15, 2.6); alive.lanterns.push([x, y, z]);
}
/** A wheel with teeth, standing flat against the wall at angle `deg`, its middle at `z`, facing the hole. */
function gear(deg: number, z: number, R: number, r: number, n: number, turn: number, m = FIR): void {
  const an = (deg * Math.PI) / 180, c = Math.cos(an), s = Math.sin(an), [X, Y] = on(r, deg);
  at(X, Y, z)((a, b, h) => { const w = a * c + b * s, u = b * c - a * s, q = Math.hypot(u, h), t = Math.atan2(h, u) + turn, tooth = ((t / PI2) * n + 90) % 1; return mx(mn(mx(q - R - (ab(tooth - 0.5) < 0.26 ? 0.13 : 0), R * 0.8 - q), q - R * 0.2, mx(ab(Math.sin(t * 3)) * q - 0.085, q - R * 0.85)), ab(w) - 0.11 - (q < R * 0.18 ? (w > 0 ? 0.32 : 0.1) : 0)); }, m, R + 0.2, R + 0.2, { z0: -R - 0.2, v: (a, b, h) => { const u = b * c - a * s, q = Math.hypot(u, h); return ab(q - R * 0.9) < 0.03 || q < R * 0.07 ? -1.6 : q < R * 0.2 ? 0.8 : ab(((((Math.atan2(h, u) + turn) / PI2) * 12 + 48) % 1) - 0.5) < 0.05 && q > R * 0.8 ? 1.4 : 0; } });
}
/** A winch: a drum of rope between two trestles, a crank at each end. `way`: how it is turned, degrees. */
function winch(r: number, deg: number, g: number, big = 1): void {
  const [X, Y] = on(r, deg), an = ((deg + 90) * Math.PI) / 180, c = Math.cos(an), s = Math.sin(an);
  at(X, Y, g)((a0, b0, z0) => { const a = a0 / big, b = b0 / big, z = z0 / big, u = a * c + b * s, w = b * c - a * s; return mn(mx(Math.hypot(w, z - 0.72) - 0.3 - 0.02 * Math.sin(u * 60), ab(u) - 0.5), mx(Math.hypot(w, z - 0.72) - 0.4, ab(ab(u) - 0.52) - 0.035), mx(ab(ab(u) - 0.64) - 0.05, ab(ab(w) - 0.42 * (1 - z / 0.9)) - 0.05, z - 0.86), mx(ab(ab(u) - 0.86) - 0.025, ab(w - 0.1) - 0.04, ab(z - 0.86) - 0.16)) * big; }, (a0, b0, z0) => { const u = (a0 * c + b0 * s) / big; return ab(u) < 0.49 && z0 / big > 0.38 ? PALE : ab(ab(u) - 0.52) < 0.04 ? IRON : WOOD; }, 1.0 * big, 1.25 * big, { v: (a0, b0) => (S.m === PALE ? (((((a0 * c + b0 * s) / big) * 11 + 40) % 1) < 0.35 ? -1.4 : 0.2) : 0) });
}
const bale = (X: number, Y: number, g: number, r = 0.3): void => crate(X, Y, r, g, true);
const cask = (X: number, Y: number, g: number): void => barrel(X, Y, g, true);
function coil(X: number, Y: number, g: number, r = 0.34): void { at(X, Y, g)((a, b, c) => { const q = Math.hypot(a, b); return mn(Math.hypot(q - r, c - 0.08) - 0.09, Math.hypot(q - r + 0.05, c - 0.22) - 0.085, Math.hypot(q - r + 0.02, c - 0.35) - 0.08); }, IRON, r + 0.12, 0.45, { z0: 0, v: (a, b) => (((Math.atan2(b, a) * 7 + 50) % 1) < 0.4 ? 1 : -0.8) }); }
/** One of the works' people, small and dark at a winch (their face lit by the lamp they work by). */
function hand(r: number, deg: number, g: number, coat: number, carries = false): void {
  const [X, Y] = on(r, deg), an = (deg * Math.PI) / 180 + Math.PI, c = Math.cos(an), s = Math.sin(an), T = (f: F3): F3 => (a, b, z) => f(a * c + b * s, b * c - a * s, z), put = at(X, Y, g);
  put(T((u, w, z) => mn(mx(Math.hypot(u * 1.2, w) - 0.21 - mx(0, 0.62 - z) * 0.14, z - 1.1 + ab(w) * 0.4, 0.3 - z) * 0.85, capsule(u, ab(w), z, [0, 0.24, 1.0], [0.36, 0.16, 0.86], 0.085, 0.07), capsule(u, ab(w), z, [0, 0.1, 0.4], [0.02, 0.12, 0.05], 0.1, 0.08))), coat, 0.5, 1.4, { z0: 0, v: T((_u, _w, z) => (z < 0.34 ? ((S.m = WOOD), -1) : ab(z - 0.66) < 0.03 ? -1.4 : 0)) });
  if (carries) put(T((u, w, z) => mx(ab(u - 0.42) - 0.17, ab(w) - 0.24, ab(z - 0.94) - 0.15)), WOOD, 0.75, 1.15, { z0: 0.7, v: T((u, w, z) => (mn(0.17 - ab(u - 0.42), 0.24 - ab(w)) < 0.03 || ab(ab(z - 0.94) - 0.11) < 0.03 ? 1 : -0.2)) });
  put(T((u, w, z) => Math.hypot(u - 0.02, w, (z - 1.25) * 0.94) - 0.145), WOOD, 0.25, 1.45, { z0: 1.0, v: T((u, w, z) => (z > 1.31 - u * 0.3 ? ((S.m = coat), -0.8) : u > 0.08 && ab(ab(w) - 0.055) < 0.022 && ab(z - 1.27) < 0.022 ? -3 : 2.2)) });
}

/** (the bay of the upper gallery's rail that is only rope) */
const ropeBay = (an: number): boolean => { const b = (((an * 180) / Math.PI + 720) % 360 - 146) / 13.16; return b > 7 && b < 8; };
/** What of it moves: the four wheels (steps of a sixth of a turn), the load of the right-hand crane (how far up). */
export const RIM_NOW = { wheel0: 0, wheel1: 0, wheel2: 0, wheel3: 0, load: 0 };
export const rimStill = (): void => { Object.assign(RIM_NOW, { wheel0: 0, wheel1: 0, wheel2: 0, wheel3: 0, load: 0 }); };
const wheelBox = (deg: number, z: number, R: number): number[] => { const [x, y] = on(G1 - 0.3, deg), k = R + 0.25; return [x - k * 0.75, y - k * 0.75, z - k, x + k * 0.75, y + k * 0.75, z + k]; };
export const RIM_PATCHES: { key: string; n: number; box: number[]; set: (k: number) => void }[] = [
  { key: 'wheel0', n: 18, box: wheelBox(196, HIGH + 2.5, 1.7), set: (k) => { RIM_NOW.wheel0 = k; } }, { key: 'wheel1', n: 12, box: wheelBox(206.9, HIGH + 1.35, 1.02), set: (k) => { RIM_NOW.wheel1 = k; } },
  { key: 'wheel2', n: 18, box: wheelBox(262, HIGH + 2.2, 1.35), set: (k) => { RIM_NOW.wheel2 = k; } }, { key: 'wheel3', n: 12, box: wheelBox(270.6, HIGH + 3.4, 0.86), set: (k) => { RIM_NOW.wheel3 = k; } },
  { key: 'load', n: 16, box: ((): number[] => { const [x, y] = on(G1 - 0.8 - 2.35 + 0.08, 292); return [x - 0.55, y - 0.55, HIGH - 1.6, x + 0.55, y + 0.55, HIGH + 1.6]; })(), set: (k) => { RIM_NOW.load = k; } },
];
export function rimGrounds(): Alive {
  return layGrounds(LAND, [], () => {
    // --- THE PIT that goes on for ever: its wall in courses, a stair winding down it, a lamp at every turn, doors now and then
    arc(PIT + 0.02, PIT + 0.7, -9, -0.02, 0, 360, EARTH, { v: (u, _r, z) => courses(u, z, 0.36, 0.8) - mx(0, -z - 1.2) * 0.75 });
    arc(PIT - 0.62, PIT + 0.05, -8, 0, 0, 360, (_u, r) => (r < PIT - 0.52 ? IRON : PALE), { f: (_u, _r, z, an) => { const t = ((an / PI2) % 1 + 1) % 1, w = 3.3, q = (z + 40) / w - t, h = (q - Math.floor(q)) * w; return (h > w * 0.5 ? w - h - 0.3 : h) * 0.93; }, v: (_u, r, z, an) => { const n = (((an / PI2) % 1 + 1) % 1) * 34, q = n % 1; return (r < PIT - 0.52 ? 0.8 : q < 0.24 ? -2 : q > 0.86 ? 1.1 : 0) - mx(0, -z - 1) * 0.7; }, cut: 30 });
    for (const [d, z] of [[196, -1.1], [262, -1.7], [228, -2.9], [300, -3.4]]) { const [x, y] = on(PIT - 0.34, d), ca = Math.cos((d * Math.PI) / 180), sa = Math.sin((d * Math.PI) / 180);
      // (each on an arm out of the wall, a stay under it)
      at(x, y, z)((a, b, c) => { const u = a * ca + b * sa, w = b * ca - a * sa; return mn(mx(ab(w) - 0.03, ab(c - 0.34) - 0.03, -0.05 - u, u - 0.4), capsule(u, w, c, [0.36, 0, 0.02], [0.08, 0, 0.32], 0.022, 0.022), mx(ab(w) - 0.09, ab(u - 0.36) - 0.03, ab(c - 0.18) - 0.24)); }, IRON, 0.5, 0.5, { z0: -0.1, clear: true, safe: true, v: () => 1.2 });
      at(x, y, z)((a, b, c) => mn(mx(ab(a), ab(b), ab(c)) - 0.075, mx(mx(ab(a), ab(b)) - 0.11, ab(c - 0.1) - 0.03), mx(ab(a), ab(b), ab(c - 0.2) - 0.1) - 0.02), (_a, _b, c) => (c < 0.07 ? GLOW : IRON), 0.16, 0.2, { z0: -0.2, safe: true, clear: true, v: (_a, _b, c) => (c < 0.07 ? glow(z < -2.5 ? 5 : 7) : 0) }); lamp(x + (C - x) * 0.12, y + (C - y) * 0.12, z, 2.6, z < -2.5 ? 0.7 : 1.05, 1.8); alive.lanterns.push([x, y, z]); }
    // --- WHAT THE DECK LIES ON: its edge bound in iron, beams under it out to the gallery and down
    arc(PIT + 0.1, DECK, -0.42, -0.03, 0, 360, (_u, r, z) => (r > DECK - 0.08 ? (z > -0.14 || z < -0.34 ? IRON : PAVE) : WOOD), { v: (u, r, z) => (r > DECK - 0.08 ? (z > -0.14 ? (((u * 1.6) % 1) < 0.2 ? 1.6 : 0.2) : planks(u, z * 6, 0.5)) : -2) });
    for (let i = 0; i < 24; i++) { const d = i * 15, an = (d * Math.PI) / 180, c = Math.cos(an), s = Math.sin(an), [X, Y] = on(DECK - 0.2, d); at(X, Y, 0)((a, b, z) => { const u = a * c + b * s, w = b * c - a * s; return mn(mx(ab(w) - 0.11, u - 0.42, -1.6 - u, ab(z + 0.62) - 0.15), capsule(u, w, z, [-0.4, 0, -0.7], [1.9, 0, LOW - 0.25], 0.11, 0.13), i % 2 ? 9 : capsule(u, w, z, [-0.9, 0, -0.7], [-0.4, 0, -6.5], 0.15, 0.15)); }, WOOD, 2.3, 0, { z0: -6.6, v: (a, b, z) => { const u = a * c + b * s; return ab(u - 0.36) < 0.05 || ab(z + 0.62) > 0.2 && ab(((z * 0.9 + 20) % 1) - 0.5) > 0.44 ? ((S.m = IRON), 0.6) : -0.4; } }); }
    // (the great crane's foot goes on down past the deck's edge: a post of its own to the gallery and below, stayed to both)
    at(18.55, 4.85, 0)((a, b, z) => { const u = (a - b) * 0.7071, w = (a + b) * 0.7071; return mn(mx(ab(a) - 0.2, ab(b) - 0.2, z), capsule(u, w, z, [0, 0, -1.4], [1.0, 0.05, LOW], 0.1, 0.11), capsule(u, w, z, [0, 0, -1.2], [-0.75, 0, -0.35], 0.09, 0.09)); }, (_a, _b, z) => (ab(((z / 1.3 + 9) % 1) - 0.5) < 0.05 || z > -0.12 ? IRON : WOOD), 1.2, 0, { z0: -6.6 });
    // (the tongue out over the pit and the landing at its end: iron, on two struts)
    { const c = Math.cos(TONGUE.at), s = Math.sin(TONGUE.at); at(C, C, 0)((a, b, z) => { const u = a * c + b * s, w = b * c - a * s; return mx(mn(Math.hypot(u - TONGUE.out, w) - TONGUE.r, mx(ab(w) - TONGUE.half, TONGUE.out - u, u - PIT - 0.2)), z + 0.03, -0.3 - z); }, IRON, 4.1, 0, { z0: -0.35, v: (_a, _b, z) => (z < -0.24 ? -1 : 0.4) }); for (const q of [-0.3, 0.3]) at(C, C, 0)((a, b, z) => { const u = a * c + b * s, w = b * c - a * s; return capsule(u, w, z, [TONGUE.out + 0.2, q, -0.3], [PIT + 0.1, q, -2.2], 0.07, 0.08); }, IRON, 4.1, 0, { z0: -2.4 }); }
    // --- THE LOWER GALLERY, all the way round: planks on beams, a rail of iron for the cart, its far edge at the wall
    arc(G0, G1, LOW - 0.3, LOW, 0, 360, (_u, r) => (r < G0 + 0.1 || r > G1 - 0.1 ? IRON : PAVE), { v: (u, r, z) => (z < LOW - 0.04 ? -1 : ab(ab(r - 12.35) - 0.24) < 0.045 ? ((S.m = IRON), 1.6) : planks(u, r, 0.42)) });
    for (let i = 0; i < 36; i++) { const [X, Y] = on(G0 + 0.12, i * 10); at(X, Y, LOW)((a, b, z) => mn(mx(oct(a, b, 0.045), z - 0.62), Math.hypot(a, b, z - 0.64) - 0.07), IRON, 0.1, 0.75, { z0: 0, clear: true }); }
    arc(G0 + 0.09, G0 + 0.14, LOW + 0.3, LOW + 0.56, 0, 360, IRON, { f: (_u, _r, z) => mn(ab(z - LOW - 0.33), ab(z - LOW - 0.54)) - 0.022, clear: true, v: () => 0.5 });
    // (toward the eye the gallery's outer edge is open too: under it the shaft goes on, a ledge deeper, and the lamps let down into it)
    arc(G1 - 0.1, G1 + 0.5, LOW - 6, LOW - 0.02, -50, 140, EARTH, { v: (u, _r, z) => courses(u, z) - 0.6 + (z + 6) * 0.1 });
    for (const [a0, a1, far] of [[-55, 6, 30], [6, 84, 17.4], [84, 145, 30]]) arc(G1 + 0.4, far, -7.2, -5.6, a0, a1, EARTH, { v: (u, r, z) => (z > -5.64 ? courses(u, r, 0.6, 1.1) - 1.2 - (far > 20 ? 0 : (r - G1) * 0.35) : -3) });
    for (const [d, r, z] of [[20, 15, -4.3], [62, 15.3, -4.4], [104, 14.8, -4.2], [-18, 15.2, -4.4]]) { const [x, y] = on(r, d); at(x, y, -5.6)((a, b, c) => mn(mx(oct(a, b, 0.05), c - 1.5), mx(oct(a, b, 0.14), c - 0.12), capsule(a, b, c, [0, 0, 1.42], [-0.3 * Math.sign(x - C), -0.3 * Math.sign(y - C), 1.55], 0.03, 0.03)), IRON, 0.45, 1.7, { z0: 0, safe: true, clear: true }); let_down(x - 0.3 * Math.sign(x - C), y - 0.3 * Math.sign(y - C), z, z + 0.45); }

    // --- THE WALL on the far side: out of sight above; at its two ends broken down, course by course
    // THE CUT FACE of the rock to both sides, looking at the eye: the works' own chambers in it, row over row
    const FACE = 0.3, ROW0 = -5.6, ROW = 3.2, COL0 = 15.75, COL = 3.25;
    const room = (v: number, z: number, w: number): number => { const n = Math.round((v - COL0) / COL), k = Math.floor((z - ROW0) / ROW); if (n < 0 || k < 0) return 9; const u = v - COL0 - n * COL, h = z - ROW0 - k * ROW; return mx(ab(u) - 1.22, Math.hypot(ab(u) < 0.6 ? 0 : ab(u) - 0.6, mx(0, h - 1.55)) - 0.62, -h, FACE - 3 - w); };
    const door = (an: number, z: number): [number, number, number] => { const d = ((an * 180) / Math.PI + 720) % 360, n = Math.round((d - 147) / 13), u = ((d - 147 - n * 13) * Math.PI * G1) / 180, low = z < HIGH, zz = low ? z - LOW : z - HIGH, k = h2(n, low ? 1 : 2, 176); return n < 0 || n > 12 || k < 0.3 ? [9, 9, 0] : [u, zz, k]; };
    const mouth = (u: number, zz: number): number => mx(ab(u) - 0.42, Math.hypot(u, mx(0, zz - 1.15)) - 0.42, -zz);
    arc(G1, 30, -9, 10.8, 98, 352, EARTH, { cut: 13, clear: true, f: (_u, r, z, an) => { const w = r * (Math.cos(an) + Math.sin(an)) * 0.7071, v = r * ab(Math.cos(an) - Math.sin(an)) * 0.7071, [u, zz] = r < G1 + 1 ? door(an, z) : [9, 9]; return mx(w - FACE, u < 5 ? -mx(mouth(u, zz), r - G1 - 0.34) : -9, -room(v, z, w)); }, v: (u0, r, z, an) => {
      // (behind the dressed stone, the hill's own rock, in layers; inside the chambers it is walled)
      if (r > G1 + 0.75) {
        const w = r * (Math.cos(an) + Math.sin(an)) * 0.7071, v = r * ab(Math.cos(an) - Math.sin(an)) * 0.7071, q = room(v, z, w - 0.05);
        if (w < FACE - 0.07 && q < 0.25) return (((z - ROW0) / ROW) % 1 + 1) % 1 < 0.02 ? planks(v, w, 0.36) - 2 : courses(v + w, z, 0.34, 0.7) - 0.7;
        if (room(v, z, FACE - 0.3) < 0.22) return (S.m = PALE), 0.2 + (h2(Math.floor(v * 2.6), Math.floor(z * 2.6), 177) - 0.5) * 0.9;
        const l = z * 0.9 + noise(v * 0.4, z * 0.3, 192) * 1.6; return (l - Math.floor(l) < 0.09 ? -1.3 : 0) + (noise(v * 1.1, z * 1.7, 193) - 0.5) * 2.2 + 0.5 + (h2(Math.floor(l), Math.floor(v * 0.6 + Math.floor(l) * 0.4), 194) - 0.5) * 1.1;
      }
      if (r > G1 + 0.6) return -2.6;
      const [u, zz, k] = door(an, z), q = u < 5 ? mouth(u, zz) : 9;
      if (q < 0.03 && r > G1 + 0.2) return k > 0.52 ? (ab(u) < 0.03 || ab(zz - 0.95) < 0.025 ? ((S.m = WOOD), -1) : glow(4 + (zz < 0.9 ? 1 : 0))) : ((S.m = WOOD), ((u * 5 + 9) % 1) < 0.14 ? -2 : -0.8);
      if (q < 0.17 && zz > -0.02) return (S.m = PALE), 0.4 + (h2(Math.floor(Math.atan2(zz - 1.1, u) * 4), 1, 177) - 0.5) * 0.6;
      // (great ribs of paler stone between the doors; damp running down from above)
      const d = ((an * 180) / Math.PI + 720) % 360, rib = ab((((d - 140.5) / 13) % 1 + 1) % 1 - 0.5) > 0.46; if (rib) S.m = PALE;
      return courses(u0, z, 0.42, rib ? 0.6 : 1.05) + (rib ? 0 : noise(u0 * 1.6, z * 0.18, 178) > 0.68 ? -0.9 : 0) - mx(0, z - 6) * 0.22; } });
    // (what is in the chambers: stores, bunks, a way in on rails, racks of tools, one boarded up; a lantern in most)
    const NAMES = [[3, 0, 1, 4, 0], [2, 4, 0, 1, 3], [0, 1, 3, 0, 4]], MORE = [[0, 2, 4, 0, 1], [1, 0, 3, 4, 0], [3, 4, 0, 2, 1]];
    for (const side of [-1, 1]) for (let n = 0; n < 3; n++) for (let k = 0; k < 5; k++) {
      const what = (side < 0 ? NAMES : MORE)[n][k], g = ROW0 + k * ROW, v0 = COL0 + n * COL, P = (v: number, w: number): [number, number] => [C + (w + side * v) * 0.7071, C + (w - side * v) * 0.7071], [X, Y] = P(v0, FACE), H = 1.4142, T = (f: F3): F3 => (a, b, z) => f(((a - b) / H) * side, (a + b) / H, z), put = at(X, Y, g);
      // (its timbers: two posts and a beam across)
      put(T((u, w, z) => mx(mn(mx(ab(ab(u) - 1.24) - 0.1, z - 2.05), mx(ab(u) - 1.5, ab(z - 2.12) - 0.12), what === 4 ? mx(ab(u) - 1.2, ab(((z / 0.44 + 0.2 * u + 9) % 1) - 0.5) * 0.44 - 0.17, z - 2, w - 0.02) : 9), ab(w - 0.05) - 0.11)), WOOD, 1.4, 2.3, { z0: 0, v: T((u, _w, z) => (what === 4 && ab(u) < 1.14 && z < 2 ? (h2(Math.floor(z / 0.44 + 0.2 * u + 9), n, 195) - 0.5) * 1.4 - 0.6 : 0.2)) });
      if (what === 4) continue;
      if (what === 0) { for (const [v, w, r] of [[-0.75, -1.5, 0.34], [-0.8, -0.75, 0.28], [0.1, -2.1, 0.36]]) { const [x, y] = P(v0 + v, FACE + w); bale(x, y, g, r); } const [x, y] = P(v0 - 0.78, FACE - 1.5); bale(x, y, g + 0.58, 0.24); for (const [v, w] of [[0.8, -1.5], [0.75, -0.8]]) { const [cx, cy] = P(v0 + v, FACE + w); cask(cx, cy, g); } }
      if (what === 1) put(T((u, w, z) => mn(mx(ab(ab(u - 0.2) - 0.88) - 0.05, ab(ab(w + 1.6) - 0.42) - 0.05, z - 1.6), mx(ab(u - 0.2) - 0.88, ab(w + 1.6) - 0.42, mn(ab(z - 0.42), ab(z - 1.22)) - 0.09))), WOOD, 2.6, 1.7, { z0: 0, v: T((u, _w, z) => { const q = mn(ab(z - 0.46), ab(z - 1.26)) < 0.07; return q && ab(u - 0.2) < 0.8 ? ((S.m = u < -0.35 ? PALE : z > 0.8 ? CLOTH : FIR), 0.4 + (ab(((u * 5 + 9) % 1) - 0.5) < 0.08 ? -0.9 : 0)) : 0; }) });
      if (what === 2) { put(T((u, w, z) => mx(ab(ab(u) - 0.34) - 0.05, z - 0.06, w - (k ? -0.12 : 3.4), -3 - w)), IRON, 3.6, 0.1, { z0: -0.02, v: () => 1 }); const [x, y] = P(v0, FACE - 1.3); at(x, y, g)(T((u, w, z) => mn(mx(ab(u) - 0.42 - z * 0.12, ab(w) - 0.6, ab(z - 0.6) - 0.27), mx(Math.hypot(ab(w) - 0.36, z - 0.24) - 0.18, ab(ab(u) - 0.34) - 0.06))), IRON, 0.9, 0.9, { z0: 0.04, v: T((u, _w, z) => (z > 0.8 ? ((S.m = EARTH), (h2(Math.floor(u * 7), 3, 196) - 0.4) * 3) : ab(z - 0.78) < 0.05 || ab(ab(u) - 0.3) < 0.03 ? 1.2 : 0)) }); }
      if (what === 3) { put(T((u, w, z) => mn(mx(ab(u) - 0.95, ab(w + 2.6) - 0.22, mn(ab(z - 0.55), ab(z - 1.05), ab(z - 1.5)) - 0.035), mx(ab(ab(u) - 0.95) - 0.05, ab(w + 2.6) - 0.22, z - 1.65), mx(ab(ab(((u + 4) % 0.36) - 0.18) - 0.0) - 0.09, ab(w + 2.55) - 0.1, z - 1.05 - 0.22 * h2(Math.floor((u + 4) / 0.36), 1, 197), 1.05 - z), mx(ab(((u + 4) % 0.42) - 0.21) - 0.12, ab(w + 2.55) - 0.13, z - 0.55 - 0.3 * h2(Math.floor((u + 4) / 0.42), 2, 197), 0.55 - z))), WOOD, 3, 1.7, { z0: 0, v: T((u, w, z) => (ab(ab(u) - 0.95) > 0.06 && ((z > 1.1 && z < 1.42) || (z > 0.6 && z < 0.98)) && w > -2.75 ? ((S.m = [PALE, FIR, IRON, CLOTH][Math.floor(h2(Math.floor((u + 4) / 0.36), z > 1 ? 5 : 6, 198) * 4)]), 0.6) : 0)) }); const [x, y] = P(v0 + 0.1, FACE - 1.15); at(x, y, g)(T((u, w, z) => mn(mx(ab(u) - 0.55, ab(w) - 0.3, ab(z - 0.62) - 0.05), mx(ab(ab(u) - 0.48) - 0.05, ab(ab(w) - 0.24) - 0.05, z - 0.6))), WOOD, 0.7, 0.75, { z0: 0, v: () => 0.8 }); }
      const [lx, ly] = P(v0 - 0.35, FACE - 0.75); at(lx, ly, g + 1.16)((a, b, c) => mn(mx(oct(a, b, 0.09), ab(c) - 0.11), mx(oct(a, b, 0.12 - mx(0, c - 0.12) * 0.8), ab(c - 0.14) - 0.04), mx(oct(a, b, 0.018), -c, c - 1)), (_a, _b, c) => (ab(c) < 0.09 ? GLOW : IRON), 0.14, 1, { z0: -0.15, safe: true, clear: true, v: (_a, _b, c) => (ab(c) < 0.09 ? glow(6) : 0) }); lamp(lx, ly, g + 1.05, 3.0, 0.95, 1.8); alive.lanterns.push([lx, ly, g + 1.16]);
    }
    // (and before it, on the lowest ledge: timber stacked between stakes, blocks of stone waiting for the crane, a cart, lamps, somebody going by)
    for (const [side, v, w] of [[-1, 15.6, 2.4], [-1, 20.8, 1.7], [1, 19.6, 2.6]]) { const [X, Y] = [C + (w + side * v) * 0.7071, C + (w - side * v) * 0.7071], r = 0.17; at(X, Y, ROW0)((a, b, z) => { const u = (a - b) * 0.7071, q = (a + b) * 0.7071, j = Math.floor(z / (r * 1.75)), o = j & 1 ? r : 0, i = Math.round((q - o) / (r * 2)); return mn(mx(Math.hypot(q - o - i * r * 2, z - (j + 0.5) * r * 1.75) - r * 0.96, ab(u) - 1.3 - 0.12 * h2(i, j, 199), ab(q) - 0.72 + z * 0.12, z - 0.98), mx(ab(ab(u) - 0.85) - 0.05, ab(ab(q) - 0.78) - 0.05, z - 1.2)); }, WOOD, 1.6, 1.25, { z0: 0, v: (a, b, z) => { const u = (a - b) * 0.7071, q = (a + b) * 0.7071, j = Math.floor(z / (r * 1.75)), o = j & 1 ? r : 0, i = Math.round((q - o) / (r * 2)); return ab(u) > 1.28 ? 1.4 : (h2(i, j, 200) - 0.5) * 1.2; } }); }
    for (const [side, v, w, n] of [[-1, 18.3, 3.3, 3], [1, 16.2, 3.1, 4], [1, 22.4, 1.6, 2], [-1, 23.2, 3.4, 3]]) for (let i = 0; i < n; i++) { const vv = v + (i % 2) * 0.95, ww = w - (i > 1 ? 0.35 : 0) + 0.3 * h2(i, n, 201), X = C + (ww + side * vv) * 0.7071, Y = C + (ww - side * vv) * 0.7071; at(X, Y, ROW0 + (i === 3 ? 0.52 : 0))((a, b, z) => mx(ab(a) - 0.36, ab(b) - 0.34, z - 0.52), PALE, 0.45, 0.55, { z0: 0, v: (a, b, z) => (mn(0.36 - ab(a), 0.34 - ab(b)) < 0.04 || z > 0.48 ? 0.6 : -0.3) - 0.6 }); }
    for (const [side, v, w] of [[-1, 17.2, 1.5], [-1, 21.9, 3.0], [1, 18.0, 1.4], [1, 21.2, 3.4]]) { const X = C + (w + side * v) * 0.7071, Y = C + (w - side * v) * 0.7071; at(X, Y, ROW0)((a, b, c) => mn(mx(oct(a, b, 0.045), c - 1.6), mx(oct(a, b, 0.12), c - 0.1), mx(oct(a, b, 0.125 - mx(0, c - 1.86) * 0.8), ab(c - 1.77) - 0.17)), (_a, _b, c) => (c > 1.62 && c < 1.88 ? GLOW : IRON), 0.2, 2.1, { z0: 0, safe: true, clear: true, v: (_a, _b, c) => (c > 1.62 && c < 1.88 ? glow(7) : 0) }); lamp(X + 0.3, Y + 0.3, ROW0 + 1.8, 4.4, 1.15, 2.4); alive.lanterns.push([X, Y, ROW0 + 1.75]); }
    { const X = C + (2.6 + 17.4) * 0.7071, Y = C + (2.6 - 17.4) * 0.7071; hand(Math.hypot(X - C, Y - C), (Math.atan2(Y - C, X - C) * 180) / Math.PI, ROW0, FIR, true); }
    // (ladders up the face from row to row, a pipe of iron along it, two of the works' people at home)
    for (const [side, v, z0, z1] of [[-1, 17.38, -5.6, 0.8], [-1, 20.62, -2.4, 4], [1, 17.38, -2.4, 4], [1, 20.62, -5.6, 0.8], [1, 14.0, -5.6, 4]]) { const X = C + (FACE + 0.16 + side * v) * 0.7071, Y = C + (FACE + 0.16 - side * v) * 0.7071; at(X, Y, z0)((a, b, z) => { const u = (a - b) * 0.7071, w = (a + b) * 0.7071 + z * 0.02; return mn(mx(ab(ab(u) - 0.2) - 0.035, ab(w) - 0.04, z - (z1 - z0) - 0.35), mx(ab(u) - 0.2, Math.hypot(w, ((z / 0.34 + 0.5) % 1 - 0.5) * 0.34) - 0.03, z - (z1 - z0))); }, WOOD, 0.4, z1 - z0 + 0.4, { z0: 0, clear: true, v: () => 1.2 }); }
    for (const [side, v, k] of [[-1, 16.2, 1], [1, 19.4, 0]]) { const w = FACE - 0.9, g = ROW0 + k * ROW, x = C + (w + side * v) * 0.7071, y = C + (w - side * v) * 0.7071; hand(Math.hypot(x - C, y - C), (Math.atan2(y - C, x - C) * 180) / Math.PI, g, k ? FIR : CLOTH, true); }
    // THE UPPER GALLERY on its brackets; posts and braces down to the lower one, ladders between
    arc(G1 - 1.5, G1, HIGH - 0.24, HIGH, 146, 304, (_u, r) => (r < G1 - 1.4 ? IRON : PAVE), { v: (u, r, z) => (z < HIGH - 0.04 ? -1.4 : planks(u, r, 0.4)) });
    // (its rail: bars between the posts, each hammered straight more or less; one bay of it is gone and tied with rope)
    arc(G1 - 1.47, G1 - 1.4, HIGH + 0.1, HIGH + 0.64, 146, 304, (_u, _r, _z, an) => (ropeBay(an) ? PALE : IRON), { f: (_u, _r, z, an) => { const n = ((an * 180) / Math.PI + 720) % 360, b = (n - 146) / 13.16, i = Math.floor(b), t = b - i, sag = (4 * t * (1 - t)) * (ropeBay(an) ? 0.17 : 0.022 * (h2(i, 1, 231) - 0.3)); return mn(ab(z - HIGH - 0.33 + sag * 0.9), ab(z - HIGH - 0.58 + sag)) - (mn(t, 1 - t) < 0.045 ? 0.036 : 0.021); }, clear: true, v: (u, _r, _z, an) => (ropeBay(an) ? (((u * 9 + 40) % 1) < 0.4 ? -1 : 0.6) : 0.5) });
    for (let d = 146; d <= 304; d += 13.16) {
      const an = (d * Math.PI) / 180, c = Math.cos(an), s = Math.sin(an), [X, Y] = on(G1 - 1.4, d);
      at(X, Y, LOW)((a, b, z) => { const u = a * c + b * s, w = b * c - a * s; return mn(mx(ab(u) - 0.09, ab(w) - 0.09, z - (HIGH - LOW) - 0.62), capsule(u, w, z, [0, 0, HIGH - LOW - 1.3], [1.3, 0, HIGH - LOW - 0.25], 0.07, 0.07), capsule(u, ab(w), z, [0, 0, HIGH - LOW - 1.2], [0, 0.95, HIGH - LOW - 0.25], 0.065, 0.065)); }, WOOD, 1.7, HIGH - LOW + 0.65, { z0: 0, v: (_a, _b, z) => (ab(((z / 1.9 + 9.3) % 1) - 0.5) < 0.03 ? ((S.m = IRON), ab(((z / 1.9 + 9.3) % 1) - 0.5) < 0.008 ? 1.8 : 0.4) : timber(z, _a - _b, d)) });
    }
    for (const d of [165, 247]) { const an = (d * Math.PI) / 180, c = Math.cos(an), s = Math.sin(an), [X, Y] = on(G1 - 1.75, d); at(X, Y, LOW)((a, b, z) => { const u = a * c + b * s - z * 0.045, w = b * c - a * s; return mn(mx(ab(ab(w) - 0.24) - 0.035, ab(u) - 0.045, z - (HIGH - LOW) - 0.7), mx(ab(w) - 0.24, Math.hypot(u, ((z / 0.32 + 0.5) % 1 - 0.5) * 0.32) - 0.03, z - (HIGH - LOW) - 0.5)); }, WOOD, 0.6, HIGH - LOW + 0.8, { z0: 0, v: () => 1 }); }
    // THE WHEELS that drive it all, on the wall over the upper gallery, the axle's shaft down between them; a belt of chain
    // (teeth in teeth: each pair turns against the other, as many teeth of the one as of the other go by)
    gear(196, HIGH + 2.5, 1.7, G1 - 0.3, 18, (-RIM_NOW.wheel0 / 18) * (PI2 / 6)); gear(206.9, HIGH + 1.35, 1.02, G1 - 0.3, 12, (RIM_NOW.wheel1 / 12) * (PI2 / 6) + 0.2, IRON); gear(262, HIGH + 2.2, 1.35, G1 - 0.3, 18, (RIM_NOW.wheel2 / 18) * (PI2 / 6)); gear(270.6, HIGH + 3.4, 0.86, G1 - 0.3, 12, (-RIM_NOW.wheel3 / 12) * (PI2 / 6) + 0.1, IRON);
    // THE CRANES: two of timber on the upper gallery, their arms out over the hole, each with its load on a chain
    for (const [d, out, z, load, k] of [[176, 2.35, HIGH, 0, 1], [292, 2.35, HIGH, 1, 1]] as const) {
      const an = (d * Math.PI) / 180, c = Math.cos(an), s = Math.sin(an), [X, Y] = on(G1 - 0.8, d), H = 3.1 * k;
      at(X, Y, z)((a, b, h) => { const u = -(a * c + b * s), w = b * c - a * s; return mn(mx(ab(u) - 0.13, ab(w) - 0.13, h - H), mx(ab(w) - 0.09, ab(h - H + 0.25 - u * 0.1) - 0.11, -0.8 - u, u - out), capsule(u, w, h, [0, 0, H - 1.5], [1.45, 0, H - 0.3], 0.08, 0.075), capsule(u, w, h, [-0.7, 0, H - 0.3], [0, 0, H + 0.4], 0.03, 0.03), capsule(u, w, h, [0, 0, H + 0.4], [out - 0.1, 0, H + 0.02], 0.03, 0.03), mx(Math.hypot(u - out + 0.08, h - H - 0.02) - 0.19, ab(w) - 0.06), mx(ab(u + 0.55) - 0.3, ab(w) - 0.26, ab(h - H + 0.5) - 0.3)); }, (a, b, h) => { const u = -(a * c + b * s); return Math.hypot(u - out + 0.08, h - H - 0.02) < 0.22 || (u < -0.2 && h < H - 0.18) ? IRON : WOOD; }, out + 0.3, H + 0.6, { z0: 0, v: (a, b, h) => {
        const u = -(a * c + b * s), w = b * c - a * s, q = Math.hypot(u - out + 0.08, h - H - 0.02);
        // (its weight: a box of iron plates full of stones, riveted along every edge, chalked with what it weighs; the wheel's groove; the arm bound twice)
        if (q < 0.22) return q > 0.15 ? 1.2 : q < 0.05 ? 1.8 : -1;
        if (S.m === IRON) { const p = u + 0.55, z0 = h - H + 0.5, e = [0.3 - ab(p), 0.26 - ab(w), 0.3 - ab(z0)].sort((x, y) => x - y)[1]; return e < 0.02 ? 1.4 : e < 0.075 ? (ab((((p + w + z0) / 0.12 + 20) % 1) - 0.5) < 0.16 && e > 0.03 && e < 0.06 ? 2.2 : -0.5) : z0 > 0.27 ? 0.5 : ab(z0 + 0.02) < 0.09 && ab(ab(p + w * 0.4) - 0.05) < 0.014 ? ((S.m = PALE), 0) : noise(p * 5 + w * 5, z0 * 5, 232) > 0.62 ? -0.7 : 0.1; }
        return mn(ab(u - 0.7), ab(u - 1.6)) < 0.05 && h > H - 0.25 ? ((S.m = IRON), 0.7) : ab(u) < 0.14 ? timber(h, w + u, d) : timber(u, h, d + 1);
      } });
      const [hx, hy] = on(G1 - 0.8 - out + 0.08, d), long = load ? 3.7 - RIM_NOW.load * 0.065 : 4.4, bz = z + H - 0.2 - long;
      at(hx, hy, bz)((a, b, h) => mx(oct(a, b, 0.024 + 0.016 * Math.sin(h * 30)), h - long, 0.5 - h), IRON, 0.08, long, { z0: 0.3, clear: true, v: () => 0.8 });
      if (load) at(hx, hy, bz)((a, b, h) => mn(mx(ab(a) - 0.42, ab(b) - 0.42, h - 0.1, -0.5 - h), mn(capsule(ab(a), ab(b), h, [0.38, 0.38, 0.1], [0, 0, 0.75], 0.02, 0.02))), WOOD, 0.5, 0.8, { z0: -0.55, clear: true, v: (a, b, h) => (ab(((h * 5 + 20) % 1) - 0.5) > 0.42 || mn(ab(ab(a) - 0.36), ab(ab(b) - 0.36)) < 0.03 ? -1.2 : 0.4) });
      else { at(hx, hy, bz)((a, b, h) => mn(mx(oct(a, b, 0.36 + h * 0.12), ab(h) - 0.3, -mx(oct(a, b, 0.3 + h * 0.12), -h)), capsule(ab(a), b, h, [0.38, 0, 0.28], [0, 0, 0.75], 0.022, 0.022)), IRON, 0.5, 0.8, { z0: -0.35, clear: true, v: (_a, _b, h) => (ab(ab(h) - 0.2) < 0.03 ? 1.2 : 0) }); }
    }
    // LIGHT on the far side: lamps along both galleries
    for (const [d, r, z, top] of [[152, 12.2, LOW + 1.5, HIGH - 0.3], [185, 12.2, LOW + 1.5, HIGH - 0.3], [226, 12.2, LOW + 2.3, HIGH - 0.3], [251, 12.2, LOW + 1.5, HIGH - 0.3], [284, 12.2, LOW + 1.5, HIGH - 0.3], [300, 12.3, LOW + 1.6, HIGH - 0.3]] as const) { const [x, y] = on(r, d); let_down(x, y, z, top); }
    for (const d of [158, 203, 232, 281]) { const [x, y] = on(G1 - 0.22, d); at(x, y, HIGH + 1.5)((a, b, c) => mn(mx(ab(a), ab(b), ab(c)) - 0.1, mx(mx(ab(a), ab(b)) - 0.14, ab(c - 0.13) - 0.03)), (_a, _b, c) => (c < 0.1 ? GLOW : IRON), 0.18, 0.2, { z0: -0.12, safe: true, clear: true, v: (_a, _b, c) => (c < 0.1 ? glow(7) : 0) }); const [lx, ly] = on(G1 - 0.6, d); lamp(lx, ly, HIGH + 1.5, 3.8, 1.0, 2.2); alive.lanterns.push([x, y, HIGH + 1.5]); }

    // --- WHAT STANDS ON THE LOWER GALLERY (toward the eye nothing higher than the deck)
    winch(11.4, 150, LOW); winch(11.3, 312, LOW); winch(11.5, 8, LOW, 1.1); winch(11.4, 84, LOW, 1.1); winch(11.5, 46, LOW);
    // (each at a crank, its handle in both hands)
    hand(11.5 + 0.5, 12.7, LOW, CLOTH); hand(11.4 + 0.5, 79.2, LOW, FIR); hand(11.4 + 0.46, 154.3, LOW, FIR);
    for (const [r, d, k] of [[12.8, 22, 0.32], [12.2, 25, 0.26], [12.9, 27.5, 0.28], [12.9, 58, 0.34], [12.95, 62, 0.28], [12.5, 95, 0.3], [12.95, 98.5, 0.34], [12.4, 118, 0.3], [12.9, 121, 0.26], [12.8, 330, 0.32], [12.9, 334, 0.27], [12.7, 140, 0.3]] as const) { const [x, y] = on(r, d); bale(x, y, LOW, k); }
    for (const [r, d] of [[12.95, 33], [12.5, 35], [12.95, 70], [12.9, 108], [12.45, 109.5], [12.9, 346], [12.95, 350], [12.9, 131]]) { const [x, y] = on(r, d); cask(x, y, LOW); }
    for (const [r, d] of [[11.0, 30], [10.9, 62], [11.0, 100], [11.1, 340], [10.9, 126]]) { const [x, y] = on(r, d); coil(x, y, LOW); }
    // (the cart on its rails, full of broken stone)
    { const d = 354, [X, Y] = on(12.35, 0), an = (d * Math.PI) / 180 + Math.PI / 2, c = Math.cos(an), s = Math.sin(an), T = (f: F3): F3 => (a, b, z) => f(a * c + b * s, b * c - a * s, z), put = at(X, Y, LOW); put(T((u, w, z) => mn(mx(ab(u) - 0.62 - z * 0.1, ab(w) - 0.36 - z * 0.12, ab(z - 0.58) - 0.3, -mx(ab(u) - 0.56 - z * 0.1, ab(w) - 0.3 - z * 0.12, 0.4 - z)), wheelF(ab(u) - 0.36, ab(w) - 0.28, z - 0.2, 0.2))), IRON, 0.9, 0.9, { z0: 0, v: T((u, _w, z) => (ab(z - 0.84) < 0.04 || ab(ab(u) - 0.4) < 0.03 ? 1.2 : 0)) }); put(T((u, w, z) => mx(ab(u) - 0.56, ab(w) - 0.32, z - 0.8 - 0.2 * noise(u * 5, w * 5, 179), 0.4 - z)), EARTH, 0.8, 1.1, { z0: 0.3, v: (a, b) => (h2(Math.floor(a * 6), Math.floor(b * 6), 180) - 0.4) * 2 }); }
    // (lamps on posts along it)
    for (const d of [2, 40, 70, 112, 336, 138]) { const [x, y] = on(G0 + 0.45, d); at(x, y, LOW)((a, b, c) => mn(mx(oct(a, b, 0.04), c - 1.25), mx(oct(a, b, 0.1), c - 0.1), mx(oct(a, b, 0.115 - mx(0, c - 1.5) * 0.8), ab(c - 1.42) - 0.16)), (_a, _b, c) => (c > 1.28 && c < 1.52 ? GLOW : IRON), 0.18, 1.65, { z0: 0, safe: true, clear: true, v: (_a, _b, c) => (c > 1.28 && c < 1.52 ? glow(7) : 0) }); const [lx, ly] = on(G0 + 0.8, d); lamp(lx, ly, LOW + 1.4, 3.6, 1.1, 2.2); alive.lanterns.push([x, y, LOW + 1.4]); }
    void STONE; void ICE; void CLOTH;
  });
}
