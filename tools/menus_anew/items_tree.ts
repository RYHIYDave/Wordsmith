// THE THINGS IN THE BAG, PAINTED ANEW: the same solids the heroes hold, the same light, the same seven tones (art/items_bench.ts). LOOKS ONLY: nothing of the
// game reads this file yet (docs/audit/2026-12-24/items/one_page.png is made of it by tools/items_anew_page.ts).
//   A thing's quality (0 plain, 1 blue, 2 yellow, 3 orange): plain is worn iron and cord, blue better steel, yellow brass and a cut stone; orange a thing of its own.
//   THE WEAPONS are laid by the heroes' own painters where these give them out (art/heroes6), else by the same numbers and the same colours.
import { add, cross, norm, frame, inset, mul, paintThing, poly, ramp7, RIMS, turned, V } from './items_bench';
import type { Frame, P2, Smith, Thing, V3 } from './items_bench';
import { AXE_B_BIT, mirrorY } from './warrior_up_weapons';
import { dagger } from './heroes6/assassin';
import { layGun } from './heroes6/cannoneer';
import { shieldOn, stuffsOfThings, sword as gladius } from './heroes6/gladiator';
import { scytheOf, stuffs as scytheStuffs } from './heroes6/necromancer';
import { wand } from './heroes6/spellslinger';

// --- THE HEROES' OWN COLOURS (their painters')
const STEEL = ramp7('#17123a', '#2f2864', '#4a4390', '#7d76c4', '#aca6e2', '#dcd8f8', '#fffdf2');
const IRON = ramp7('#120f2a', '#232144', '#3a3860', '#5a5882', '#8482a6', '#b6b4cc', '#f2f0f4');
const BRASS = ramp7('#2a1230', '#54262c', '#86501e', '#bc8424', '#e6b640', '#fbe084', '#fffbe0');
const RED = ramp7('#260a2c', '#4c0f36', '#821830', '#b8222e', '#dc302c', '#f8543e', '#ff9468');
const WINE = ramp7('#140420', '#260728', '#3f0b32', '#5e103a', '#821a42', '#ae2c4c', '#d45462');
const MAIL = ramp7('#120e2c', '#1f1a48', '#332d6a', '#4b458c', '#6c66ae', '#9590ce', '#c8c4ea');
const CORD = ramp7('#1e0f20', '#40202a', '#6a3830', '#965a3a', '#c08450', '#e2b276', '#f8dca8');
const LEATHER = ramp7('#1c0c22', '#38182a', '#5a2c2a', '#824a30', '#aa6e40', '#d09a62', '#f0cc98');
const DARKHIDE = ramp7('#140a22', '#26102e', '#3e1a3e', '#5a284c', '#7c405c', '#a4647a', '#d49c9c');
const OAK = ramp7('#20122a', '#3e2230', '#663a2e', '#8f5a34', '#b88046', '#dcac6c', '#f6dca4');
const BOWWOOD = ramp7('#12103a', '#221d62', '#342d8c', '#4a42b0', '#6a62d0', '#8e86ea', '#bab2fa');
const STAFFWOOD = ramp7('#151236', '#241f58', '#373080', '#504aa6', '#726cc4', '#a09cdc', '#d4cced');
const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const WOOL = ramp7('#101638', '#143a4a', '#185a44', '#258242', '#50aa46', '#94d05a', '#e2f3a0');
const LINING = ramp7('#0c0a24', '#120e2e', '#1a143c', '#241c4c', '#30265c', '#403470', '#584a88');
const LINEN = ramp7('#22183a', '#483a56', '#7c6c78', '#a89890', '#d0bfa2', '#ecdcba', '#fff8e0');
const STRAP = ramp7('#1c0e22', '#301826', '#46262a', '#6a3f30', '#8a5a3c', '#b08050', '#d8ac78');
const BONE = ramp7('#2a1e46', '#4a3a68', '#7a6688', '#ac9a9e', '#d6cab4', '#f4ecd0', '#fffef0');
const BLUE = ramp7('#101440', '#1a2468', '#263a9c', '#3a5cd0', '#6890f0', '#a8c8fc', '#f0f8ff');
const AMBER = ramp7('#2c0f28', '#58241c', '#8e4a14', '#c87c1c', '#eeb03c', '#fbdc80', '#ffffff');
const EMBER = ramp7('#3a0c28', '#6c161c', '#a83214', '#e05c18', '#f88c34', '#fcc070', '#fff4d8');
const GARNET = ramp7('#30081e', '#5c0c26', '#94142e', '#cc2634', '#ee5248', '#fc9880', '#fff0e4');
const ICE = ramp7('#1c3470', '#2c5aa0', '#4a8ccc', '#7ebce8', '#b0e0f8', '#dcf6ff', '#ffffff');
const BRONZE = ramp7('#1c1230', '#3a2436', '#62403a', '#8e6638', '#b88e48', '#dcba74', '#f8e6b4');
const PEAT = ramp7('#0e1426', '#182a34', '#28443e', '#416246', '#658454', '#94a872', '#ccd2a4');
const INK = ramp7(...Array.from({ length: 7 }, () => '#0e0a22'));
/** What a quality's fittings and its stone are made of. */
const TRIM = [IRON, STEEL, BRASS, BRONZE] as const, STONE = [GARNET, BLUE, AMBER, EMBER] as const;
const D = Math.PI / 180;

/** THE GREAT SWORD, the Warrior's own: a white ground edge, a broad plane, a dark hollow, a darker plane. */
function greatsword(s: Smith, q: number): void {
  const f = frame(90, 0, -20), b = s.b;
  const light = s.told(LIGHT, true), dark = s.told(STEEL), trim = s.metal(TRIM[q], { spark: undefined }), grip = b.stuff({ ramp: q === 1 ? BLUE : q === 2 ? RED : CORD, takes: 0, seam: 0.5, paint: (u, _v, t) => (Math.floor(u * 4) % 2 ? 1 : -1) + (t < 2 ? 1 : 0) });
  const w = q ? 4.1 : 3.8, u0 = 9.6, u1 = 44.5, sh = u1 - 6;
  // (toward the light its ground edge, then a broad plane, the hollow, the dark side; the plain one's edges are nicked and its hollow short)
  const nick = q ? [] : [[31, 0.95], [22, 0.7]] as const;
  const up: P2[] = [[u0, w], [16, w], ...[...nick].reverse().flatMap(([u, d]) => [[u - 0.9, w], [u, w - d * 1.3], [u + 1.1, w]] as P2[]), [sh, w], [u1, 0]];
  s.tone(f, q ? light : dark, [...up, [sh, w * 0.45], [u0, w * 0.45]], 6, 0.6, 'blade');
  s.tone(f, light, [[u0, w * 0.45], [sh, w * 0.45], [u1, 0], [sh, 0.5], [u0, 0.5]], q ? 4 : 3, 0.6, 'blade');
  s.tone(f, dark, [[u0, 0.5], [q ? sh - 3 : 27, 0.5], [q ? sh - 1 : 29, -0.3], [q ? sh - 3 : 27, -0.9], [u0, -0.9]], q ? 1 : 2, 0.7, 'blade');
  s.tone(f, dark, [[u0, -0.9], [sh, -0.9], [sh, 0.5], [u1, 0], [sh, -w], [u0, -w]], 3, 0.6, 'blade');
  if (q === 2) for (const u of [14, 18.5, 23]) s.tone(f, s.told(BRASS), [[u, 0.9], [u + 1.7, -0.2], [u, -1.3], [u - 1.7, -0.2]], 5, 0.9, 'inlay');
  // the guard: plain a bar, blue flared, yellow swept toward the point with a stone in it
  const G: P2[] = q === 0 ? [[6.8, 8], [9.6, 8], [9.8, 0], [9.6, -8], [6.8, -8], [6.4, 0]] : q === 1 ? [[6.6, 9], [10.2, 9.4], [9.4, 3], [10.4, 0], [9.4, -3], [10.2, -9.4], [6.6, -9], [5.6, 0]] : [[8.6, 10.4], [12.4, 9.6], [10.2, 4], [11.4, 0], [10.2, -4], [12.4, -9.6], [8.6, -10.4], [6.2, -4], [5.2, 0], [6.2, 4]];
  s.plate(f, trim, G, 1.1, 2.6, 0.7);
  s.stack(grip, (a, h, c) => f.P(h, a, c), [[-3.4, 1.7, 1.5], [6.6, 1.9, 1.6]], 6);
  s.plate(f, trim, poly(6, 3.1, 3.0, -5, 0), 1.2, 2.2, 0);
  if (q) s.gem(f, s.told(STONE[q]), poly(6, 2.3, 2.3, 8, 0), 0.9, 0.8, 2.7);
}

/** WINDCUTTER: a pale blade bowed like a wing, three holes through it, wings swept back for a guard, two white ribbons. */
function windcutter(s: Smith): void {
  const f = frame(45, -14.6, -14.6), pale = s.told(ICE), steel = s.metal(ramp7('#17123a', '#2f3468', '#4c6098', '#7c9cc4', '#aecce2', '#dcf0f8', '#ffffff'), { gain: 1.7 }), grip = s.mat(CORD);
  const bow = (u: number): number => -2.4 + 5.6 * Math.pow(Math.max(0, (u - 9) / 34), 2), N = 9, us = Array.from({ length: N + 1 }, (_, i) => 8 + (36 * i) / N), hw = (u: number): number => (u > 34 ? Math.max(0.05, (44 - u) / 10) * 4 : 4);
  for (let i = 0; i < N; i++) {
    const [a, c] = [us[i], us[i + 1]], row = (k0: number, k1: number, t: number): void => s.tone(f, pale, [[a, bow(a) + hw(a) * k0], [c, bow(c) + hw(c) * k0], [c, bow(c) + hw(c) * k1], [a, bow(a) + hw(a) * k1]], t, 0.6, 'blade');
    row(1, 0.5, 6); row(0.5, -0.2, 3); row(-0.2, -1, 1);
  }
  for (const u of [16, 23, 30]) s.tone(f, s.told(INK), [[u - 2.2, bow(u) + 0.9], [u + 1.8, bow(u) + 1.3], [u + 2.8, bow(u) - 0.3], [u - 1, bow(u) - 0.9]], 0, 1, 'hole');
  // (one swept wing a side for a guard, a lit edge and a dark one, and a stub under it)
  for (const g of [1, -1]) s.plate(f, steel, [[11.4, g * 1], [11.6, g * 5], [9, g * 10.4], [4.4, g * 13.6], [6, g * 9], [6.6, g * 5], [5.8, g * 1]], 1.5, 3.6, 0.4);
  s.stack(grip, (a, h, c) => f.P(h, a, c + 1.4), [[-5.6, 1.9, 1.7], [6.4, 2, 1.8]], 6);
  s.plate(f, steel, poly(6, 2.9, 2.9, -6.4, 0), 1.1, 3, 0);
}

/** THE WAR AXE, his own outline (warrior_up_weapons.ts AXE_B): two flared bits, a spike, an eye. */
function battleaxe(s: Smith, q: number): void {
  const f0 = frame(90, 0, -34), f = frame(90, 0, -4), iron = s.metal(q ? STEEL : ramp7('#17152c', '#2a2842', '#44425e', '#6c6a88', '#9694ac', '#c4c2d0', '#f0ecec')), wood = s.mat(OAK), trim = s.metal(TRIM[q]), hone = s.told(LIGHT, true);
  s.stack(wood, (a, h, c) => f0.P(h, a, c), [[-1, 2, 1.8], [64, 2, 1.8]], 6);
  for (const bit of [AXE_B_BIT, mirrorY(AXE_B_BIT)]) {
    s.plate(f, iron, bit, 2.1, 2.0, 0.2);
    const y = Math.sign(bit[4][1]), e: P2[] = [[36.4, 10.2], [35.2, 11.8], [32, 13.1], [27, 13.5], [22, 13.1], [18.8, 11.8], [17.6, 10.2]].map(([a, c]) => [a, c * y] as P2);
    const i: P2[] = e.map(([a, c], k) => [27 + (a - 27) * 0.94, c - y * (k === 0 || k === 6 ? 0.2 : 1.35)] as P2);
    s.tone(f, hone, [...e, ...i.reverse()], y > 0 ? 5 : 3, 1.4, 'hone');
  }
  s.plate(f, iron, [[23, 2.6], [31, 2.6], [31, -2.6], [23, -2.6]], 0.9, 3.6, 1);
  s.plate(f, iron, [[31, 1.7], [37, 0], [31, -1.7]], 0.5, 2.6, 1);
  s.plate(f, trim, [[21, 2], [23, 2], [23, -2], [21, -2]], 0.5, 2.8, 1);
  const cord = s.mat(CORD);
  for (const u of [2, 4.6, 7.2, 9.8, 12.4]) s.stack(cord, (a, h, c) => f0.P(h, a, c), [[u, 2.5, 2.3], [u + 1.8, 2.5, 2.3]], 6);
  s.plate(f0, trim, poly(6, 3.4, 3.4, -1.4, 0), 1, 2.2, 0);
}

/** THE MAUL: a great squared head, its two faces bound, across a stout haft. */
function warhammer(s: Smith, q: number): void {
  const f0 = frame(90, 0, -36), f = frame(90, 0, -3), iron = s.metal(q ? STEEL : IRON), wood = s.mat(OAK), trim = s.metal(TRIM[q]), cord = s.mat(q ? BLUE : CORD);
  s.stack(wood, (a, h, c) => f0.P(h, a, c), [[-2, 2.1, 1.9], [68, 2.1, 1.9]], 6);
  // (the head is a block seen from a little above its end: a broad cheek, a lit top, the striking face)
  s.plate(f, iron, [[20.5, 9.5], [33.5, 9.5], [33.5, -9.5], [20.5, -9.5]], 2.4, 5, 0.5);
  for (const g of [1, -1]) {
    s.plate(f, trim, [[18.8, g * 8.2], [35.2, g * 8.2], [35.6, g * 13], [33.6, g * 14.4], [20.4, g * 14.4], [18.4, g * 13]], 1.6, 6.2, 0.6);
    s.plate(f, iron, [[23.6, g * 3.2], [30.4, g * 3.2], [30.4, g * 6.2], [23.6, g * 6.2]], 0.9, 6, 5);
  }
  s.plate(f, trim, [[34, 2.4], [38, 1.4], [38, -1.4], [34, -2.4]], 0.8, 3.4, 1);
  if (q) s.gem(f, s.told(STONE[q]), poly(8, 2.6, 2.6, 27, 0, 22), 1, 1, 5);
  for (const u of [0.6, 3.2, 5.8, 8.4, 11, 13.6]) s.stack(cord, (a, h, c) => f0.P(h, a, c), [[u, 2.7, 2.5], [u + 1.8, 2.7, 2.5]], 6);
  s.plate(f0, trim, poly(6, 3.6, 3.6, -2.4, 0), 1, 2.4, 0);
}

/** THE RANGER'S BOW: two limbs of indigo wood, horn nocks on curled tips, cord, a leather grip; its string his light. */
function bow(s: Smith, q: number): void {
  const wood = s.mat(BOWWOOD, { bold: 1.4, lift: 0.1 }), trim = s.metal(q > 1 ? BRASS : q ? STEEL : ramp7('#221538', '#412146', '#683650', '#92525a', '#b87866', '#dcaa82', '#fae0b2')), grip = s.mat(q > 1 ? RED : LEATHER), str = s.told(LIGHT, true);
  const f = frame(45, -1.5, 1.5), at = (t: number): P2 => [t * 24.5 - Math.sign(t) * 1.6 * Math.max(0, Math.abs(t) - 0.9) * 10, 13.4 * (1 - Math.pow(Math.abs(t), 1.9)) - 5 + (Math.abs(t) > 0.86 ? (Math.abs(t) - 0.86) * 26 : 0)];
  for (const g of [1, -1]) {
    const ts = [0.05, 0.22, 0.4, 0.58, 0.74, 0.87, 0.94, 1];
    s.b.loft(`limb${g}`, wood, ts.map((t) => {
      const [u, v] = at(g * t), [u1, v1] = at(g * Math.min(1, t + 0.02)), [u0, v0] = at(g * (t - 0.02)), l = Math.hypot(u1 - u0, v1 - v0), n: P2 = [-(v1 - v0) / l * g, (u1 - u0) / l * g], w = t > 0.9 ? 1.2 : 2.7 - 1.1 * t;
      return [f.P(u + n[0] * w, v + n[1] * w, 0), f.P(u + n[0] * w * 0.1, v + n[1] * w * 0.1, 1.9), f.P(u - n[0] * w, v - n[1] * w, 0), f.P(u, v, -1.4)];
    }), { cap: [true, true] });
    for (const t of q > 1 ? [0.2, 0.44, 0.68] : [0.2]) { const [u, v] = at(g * t), a = -g * 26 * t * 1.4; const r = frame(45 + a, f.P(u, v)[0], 0); void r; s.plate(frame(45 + a, -1.5 + (u - v) * Math.SQRT1_2, 1.5 + (u + v) * Math.SQRT1_2), trim, [[-1.2, 3.1], [1.2, 3.1], [1.2, -3.1], [-1.2, -3.1]], 0.6, 2.6, 0.4); }
    const [u, v] = at(g * 0.97);
    s.plate(f, trim, poly(6, 2, 2, u, v), 0.7, 2.4, 0.4);
  }
  const [a] = [at(0.93)], z = at(-0.93);
  s.tone(f, str, [[z[0], z[1] - 0.2], [a[0], a[1] - 0.2], [a[0], a[1] - 1.3], [z[0], z[1] - 1.3]], 4, -0.5, 'string');
  s.plate(f, grip, [[-4.2, 11.4], [4.2, 11.4], [4.2, 5.6], [-4.2, 5.6]], 1.2, 3.2, 0.4);
  for (const u of [-1.6, 1.6]) s.plate(f, trim, [[u - 0.6, 11.6], [u + 0.6, 11.6], [u + 0.6, 5.4], [u - 0.6, 5.4]], 0.3, 3.6, 3);
}

/** THE MAGE'S STAFF: indigo wood, not quite straight, a crescent of steel, the long cut stone between its horns. */
function staff(s: Smith, q: number): void {
  const f = frame(52, -13.4, -18.6), wood = s.mat(STAFFWOOD, { bold: 1.3, lift: 0.06 }), trim = s.metal(q > 1 ? BRASS : STEEL), cord = s.mat(q === 1 ? BLUE : CORD), gem = s.told(ramp7('#0b4a7c', '#0f78a4', '#18a8c4', '#34d8ec', '#86f2f4', '#d2fff8', '#ffffff'), true);
  s.stack(wood, (a, h, c) => f.P(h, a + 0.6 * Math.sin(h * 0.32), c), [[-3, 1.2, 1.2], [2, 1.7, 1.6], [6, 1.4, 1.4], [11, 1.9, 1.7], [16, 1.5, 1.5], [24, 1.9, 1.8]], 6);
  for (const g of [1, -1]) s.plate(f, trim, [[22.4, 0], [22.8, g * 3.4], [25.4, g * 7], [30, g * 8.6], [35.4, g * 7.4], [31.4, g * 5.6], [28.2, g * 3.6], [26.6, 0]], 1, 2.4, 0.2);
  s.plate(f, trim, [[20, 2.6], [23.6, 3.2], [23.6, -3.2], [20, -2.6]], 0.9, 3, 0.6);
  // (the stone: a long point and a short one, four faces to the eye)
  const P: P2[] = [[25.4, 0], [30, 4.3], [36, 3.9], [44.4, 0], [36, -3.9], [30, -4.3]];
  s.tone(f, gem, [P[0], P[1], [30.4, 1.2]], 5, 3, 'gem'); s.tone(f, gem, [P[1], P[2], [36.6, 1], [30.4, 1.2]], 6, 3, 'gem'); s.tone(f, gem, [P[2], P[3], [36.6, 1]], 4, 3, 'gem');
  s.tone(f, gem, [P[0], [30.4, 1.2], P[5]], 2, 3, 'gem'); s.tone(f, gem, [[30.4, 1.2], [36.6, 1], P[4], P[5]], 3, 3, 'gem'); s.tone(f, gem, [[36.6, 1], P[3], P[4]], 1, 3, 'gem');
  s.b.glows.push({ a: f.P(28, 0, 4), b: f.P(38, 0, 4), r: 7, k: 0.8 });
  for (const u of [6.4, 8.8, 11.2, 13.6]) s.stack(cord, (a, h, c) => f.P(h, a + 0.6 * Math.sin(h * 0.32), c), [[u, 2.2, 2.1], [u + 1.7, 2.2, 2.1]], 6);
  s.plate(f, trim, [[-5, 0], [-2, 2], [0, 1.9], [0, -1.9], [-2, -2]], 0.6, 1.9, 0.2);
}

/** THE TINKERER'S WRENCH: a forged bar with a groove along it, an open jaw one could turn a ship's bolt with (her own outline). */
function wrench(s: Smith, q: number): void {
  const f = frame(52, -12.6, -17.6), steel = s.metal(q ? STEEL : IRON), grip = s.mat(q === 1 ? BLUE : LEATHER), trim = s.metal(TRIM[Math.max(1, q)]), dark = s.told(INK);
  s.plate(f, steel, [[-3, 3], [2, 2.6], [12, 2.5], [22, 3.6], [22, -3.6], [12, -2.5], [2, -2.6], [-3, -3]], 1, 2.2, 0);
  s.tone(f, s.told(STEEL), [[12.6, 0.9], [21.4, 1], [21.4, -0.9], [12.6, -0.8]], 1, 2.5);
  const J = 4.6, o = 22.6;
  const jaw: P2[] = [[-0.7, 1.0], [0.3, 2.05], [1.3, 2.2], [2.6, 2.0], [3.35, 1.15], [1.15, 0.72], [0.7, 0], [1.15, -0.72], [3.1, -1.2], [2.45, -2.05], [1.3, -2.2], [0.3, -2.05], [-0.7, -1.0]].map(([u, v]) => [o + u * J, v * J] as P2);
  s.plate(f, steel, jaw, 1.4, 3.8, 0.2);
  s.plate(f, trim, poly(8, 2, 2, o + 1, 0, 22), 0.8, 4.8, 3.8);
  for (const u of [-1.6, 1.4, 4.4, 7.4]) s.plate(f, grip, [[u - 1.2, 3.5], [u + 1.3, 3.5], [u + 1.9, -3.5], [u - 0.6, -3.5]], 0.9, 3.1, 1);
  s.plate(f, steel, poly(8, 4, 4, -5.4, 0, 22), 1.2, 2.4, 0);
  s.tone(f, dark, poly(8, 1.5, 1.5, -5.4, 0, 22), 0, 2.6);
}

/** THE BRAWLER'S WRAPS: a fist bound in linen, turned three quarters, a strap over the knuckles, the loose end flying. */
function wraps(s: Smith, q: number): void {
  const linen = s.mat(LINEN, { gain: 1.6, lift: -0.09 }), strap = s.mat(q === 1 ? BLUE : q > 1 ? RED : STRAP), stud = s.metal(TRIM[Math.max(1, q)]), hand = s.mat(ramp7('#2a0e30', '#541a3e', '#8a363e', '#bd6446', '#e0935f', '#f7c48c', '#fff0cf'), { gain: 1.6 });
  const f = frame(-24, 0.4, 0.6), dark = s.told(ramp7('#2a0e30', '#2a0e30', '#541a3e', '#541a3e', '#541a3e', '#541a3e', '#541a3e'));
  // (the wrist, wound: bands that lie over each other)
  for (let i = 0; i < 4; i++) { const v = -19.4 + i * 3.3, h = 6.4 + i * 0.7; s.plate(f, i === 2 ? strap : linen, [[-h, v - 0.6], [-h, v + 3], [h, v + 4.6], [h, v + 0.8]], 1.2, 4 + i * 0.7, 0.2, i % 2 ? -0.08 : 0); }
  // (the back of the hand, bound, seen over the knuckles)
  s.plate(f, linen, [[-13, 3], [-12.4, 11], [-8, 16.6], [6, 17.6], [12, 14], [13.4, 4]], 2.6, 6, 0);
  for (const [a, b] of [[-9.4, -5], [0.6, 4.4]]) s.plate(f, linen, [[a, 17], [b, 17.6], [b + 3.4, 7], [a + 3, 6]], 0.9, 7.6, 5.4, 0.04);
  // (four bare fingers curled down, a dark gap between each, the thumb across them)
  s.tone(f, dark, [[-13, 6], [13.4, 7], [12.6, -8], [-12, -8]], 0, 5);
  for (let i = 0; i < 4; i++) { const u = -9.6 + i * 6.4, h = [8.4, 9.6, 9.4, 8][i], d = [-6.4, -7.4, -7.2, -5.8][i]; s.plate(f, hand, [[u - 2.6, h - 2], [u - 1.4, h], [u + 1.4, h], [u + 2.6, h - 2], [u + 2.6, d + 1.6], [u + 1.4, d], [u - 1.4, d], [u - 2.6, d + 1.6]], 1.4, 10, 5); }
  s.plate(f, hand, [[-13.6, -5], [-10, -2.4], [2, -4.4], [6, -7], [3.6, -10.4], [-7, -11], [-12.6, -9.4]], 1.8, 14, 7);
  s.plate(f, linen, [[-14, -4.8], [-10.4, -2], [-6, -2.6], [-6.4, -11.2], [-9, -11.2], [-13.2, -9.4]], 1.2, 15, 8);
  // (the strap over the knuckles; studs on a better pair)
  s.plate(f, strap, [[-13, 9.4], [0, 11.4], [13.4, 9.8], [13.4, 5.2], [0, 6.8], [-13, 5]], 1.1, 12.4, 9.6);
  if (q) for (let i = 0; i < 4; i++) s.plate(f, stud, poly(6, 1.9, 1.9, -9.6 + i * 6.4, [7.8, 8.9, 8.9, 7.8][i]), 0.8, 14, 12);
}

// --- WHAT THE SIX NEW HEROES HOLD: their painters' own solids
function scythe(s: Smith, q: number): void {
  const m = scytheStuffs(s.b), f = frame(62, -4.6, -20.4), top = 38, gone = ['haft', 'butt'].map((n) => s.b.named(n));
  scytheOf(s.b, m, { butt: f.P(top - 58, 0), top: f.P(top, 0), way: f.u, blade: f.v }, 0, q > 1 ? 'thorn' : 'plain', { long: 33, wide: 9.4, round: 74 });
  // (its haft shortened to go in the bag's square: the same wood, the same steel foot)
  for (let i = s.b.tris.length - 1; i >= 0; i--) if (gone.includes(s.b.tris[i].g)) s.b.tris.splice(i, 1);
  s.stack(m.haft, (a, h, c) => f.P(h, a + 0.9 * Math.sin(h * 0.19), c), [[1, 1.7, 1.6], [12, 1.5, 1.5], [24, 1.7, 1.6], [38, 1.6, 1.5]], 5);
  const cord = s.mat(DARKHIDE);
  for (const u of [15, 17.4, 19.8]) s.stack(cord, (a, h, c) => f.P(h, a + 0.9 * Math.sin(h * 0.19), c), [[u, 2.2, 2.1], [u + 1.7, 2.2, 2.1]], 6);
  s.plate(f, m.steel, [[-2.6, 0], [0.4, 2.2], [3, 2], [3, -2], [0.4, -2.2]], 0.7, 2.4, 0.4);
}
function daggers(s: Smith, q: number): void {
  const blades = [ramp7('#0c2836', '#17505c', '#2c8288', '#5cbab4', '#a4e6d8', '#e4fff6', '#ffffff'), ramp7('#07061a', '#131236', '#242658', '#38447e', '#4f74a4', '#a4f0fa', '#ffffff'), ramp7('#2a1f3c', '#54455e', '#8a7780', '#bca99a', '#e2d6ba', '#fbf5de', '#ffffff')];
  const steel = s.b.stuff({ ramp: blades[q], gain: 1.7, lift: 0.14, steps: [2, 2, 3, 3, 5, 5, 6], bold: 1.3, takes: 0, seam: 0.5 }), hilt = s.mat(q === 2 ? ramp7('#062430', '#0a3f4a', '#0f665f', '#1a9577', '#36c08e', '#78e0ac', '#c4fbd6') : ramp7('#0a0d22', '#141d38', '#22324c', '#365064', '#5a7a86', '#98bcba', '#e0f6ec'), { gain: 1.4, lift: 0.08 });
  for (const [deg, x, z, n] of [[126, 6.6, -3, 'a'], [54, -6.6, 3, 'b']] as const) { const f = frame(deg, x, -9.6, z); dagger(s.b, `dag${n}`, steel, hilt, f.P(0, 0), f.u, f.v, 1); }
}
function gun(s: Smith, q: number): void {
  const I = ramp7('#0c0a20', '#16152e', '#26284a', '#3a4062', '#58607e', '#8e98ac', '#e2ecec');
  const m = { iron: s.metal(I, { lift: -0.06, whole: 6, takes: 0.6 }), brass: s.metal(BRASS, { whole: 3 }), rope: s.b.stuff({ ramp: CORD, gain: 1.2, lift: 0.02, seam: 0.5, takes: 0.3, paint: (u, v) => ((((u * 3 + v * 2) % 1) + 1) % 1 < 0.42 ? -2 : 0) }), oak: s.mat(OAK), bore: s.told(INK), glow: s.told(LIGHT, true) };
  void q;
  const o = V(-14.4, -11.8, -14), u = norm(V(0.66, 0.5, 0.5)), up = norm(cross(cross(u, V(0.1, 1, 0)), u));
  layGun(s.b, m as unknown as Parameters<typeof layGun>[1], { p: o, u, up }, 0.35, 'gun', false);
}
function swordshield(s: Smith, q: number): void {
  void q;
  const m = stuffsOfThings(s.b), f = frame(45, -15.6, -11.2, -4);
  gladius(s.b, { hilt: f.P(4.6, 0), way: f.u, edge: f.v, long: 35, hand: 'R' }, m as unknown as Parameters<typeof gladius>[2]);
  const t = turned(-22, 12), o = t(0, 0, 0), n = t(0, 0, 1), u = t(0, 1, 0), c = V(6, -6.6, 7);
  shieldOn(s.b, { c, n: [n[0] - o[0], n[1] - o[1], n[2] - o[2]], up: [u[0] - o[0], u[1] - o[1], u[2] - o[2]], r: 12 }, m as unknown as Parameters<typeof shieldOn>[2]);
}
function flailOf(s: Smith, q: number): void {
  const BLACK = ramp7('#0c0a1e', '#191731', '#29274a', '#3f3d64', '#5e5c86', '#9290b4', '#dcdaec');
  const iron = s.b.stuff({ ramp: BLACK, gain: 1.6, lift: 0.06, steps: [1, 1, 2, 3, 3, 4, 5], seam: 0.4, whole: 3, takes: 0.9 }), roof = s.b.stuff({ ramp: q > 1 ? BRASS : BLACK, gain: 1.4, lift: 0.06, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 4, takes: 0.5 }), link = s.metal(IRON, { lift: 0.14 });
  // (THE BLOCK: a crown and a foot of black iron, one broad band of coals round its middle, upright bars before it: nothing on it that could be a face)
  const coal = s.told(LIGHT, true), c = V(5.6, -6.6), w = turned(27, 18, -6, 5.6, -6.6), S8 = (h: number, r: number): V3[] => [[1, 0.72], [0.72, 1], [-0.72, 1], [-1, 0.72], [-1, -0.72], [-0.72, -1], [0.72, -1], [1, -0.72]].map(([x, z]) => w(x * r, h, z * r)), from = s.b.tris.length;
  s.b.loft('coals', coal, [S8(-3.4, 6.2), S8(0, 6.5), S8(3.4, 6.2)]);
  for (const x of s.b.tris.slice(from)) (x.uv as unknown as number[]).fill(4);
  s.b.loft('foot', iron, [S8(-9.4, 5.2), S8(-8, 7.6), S8(-3.4, 8), S8(-3, 6)], { cap: [true, false] });
  s.b.loft('crown', roof, [S8(3, 6), S8(3.4, 8), S8(7.4, 7.6), S8(9, 4.6)], { cap: [false, true] });
  { const g = frame(-6, 5.6, -6.6, 11), strap = s.told(q > 1 ? BRASS : IRON); for (const x of [-5.4, -1.2, 3, 7]) s.tone(g, strap, [[x - 0.8, 3.6], [x + 0.8, 3.6], [x + 0.8, -6], [x - 0.8, -6]], x < 0 ? 3 : 2, 0, `bar${x}`); }
  s.b.loft('ring', link, [S8(8.6, 2.2), S8(11, 2.2)], { cap: [false, true] });
  s.b.glows.push({ a: c, b: c, r: 8, k: 0.7 });
  // (its chain, a link broadside and the next on its edge, up to the loop of hide that goes round her wrist)
  const P: P2[] = [[5.6, 5.6], [4.6, 10.4], [0.6, 13.8], [-4.6, 13.8], [-9, 11.4]];
  for (let i = 0; i + 1 < P.length; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0) / 2, g = frame(Math.atan2(y1 - y0, x1 - x0) / D, (x0 + x1) / 2, (y0 + y1) / 2, 0.4);
    if (i % 2) { s.plate(g, link, [[-l - 1.6, 1.1], [l + 1.6, 1.1], [l + 1.6, -1.1], [-l - 1.6, -1.1]], 0.5, 3.4, 0.6); continue; }
    s.b.loft(s.name('link'), link, Array.from({ length: 11 }, (_, k) => { const an = (k / 10) * 2 * Math.PI, r = (d: number, z: number): V3 => g.P(Math.cos(an) * (l + 0.7 + d), Math.sin(an) * (2.2 + d), z); return [r(1, 0.4), r(0, 1.6), r(-0.9, 0.4), r(0, -0.6)]; }));
  }
  const hide = s.mat(LEATHER);
  s.b.loft('loop', hide, Array.from({ length: 13 }, (_, k) => { const an = (k / 12) * 2 * Math.PI, r = (d: number, z: number): V3 => V(-12 + Math.cos(an) * (4 + d), 2.8 + Math.sin(an) * (7.6 + d), z); return [r(1.7, 1), r(0, 2.6), r(-1.6, 1), r(0, -0.6)]; }));
  s.plate(frame(0, -11.4, 9.6), link, [[-2.6, 2], [2.6, 2], [2.6, -1.8], [-2.6, -1.8]], 0.7, 4, 1);
}
function wands(s: Smith, q: number): void {
  const bone = s.b.stuff({ ramp: ramp7('#241c3e', '#463a5e', '#74657c', '#a8967e', '#d2c09a', '#efe2bc', '#fffbe6'), gain: 1.3, lift: 0.14, steps: [1, 2, 3, 4, 5, 5, 6], least: 2, bold: 1.3, takes: 0, seam: 0.5 }), glow = s.told(LIGHT, true);
  void q;
  for (const [deg, x, z, n] of [[122, 4, -3.4, 'a'], [58, -4, 3.4, 'b']] as const) { const f = frame(deg, x, -8.8, z, 1); wand(s.b, bone, glow, f.P(0, 0), f.u, f.v, 'claw', 0, 1, n); const c = frame(deg, f.P(15.6, 0)[0], -8.8 + 15.6 * Math.sin(deg * D), z + 4); s.gem(c, glow, poly(6, 2.9, 2.3), 0.9, 0.8); for (const g of [1, -1]) s.plate(c, bone, [[-5, g * 0.8], [-2.6, g * 3.6], [2.4, g * 4], [6, g * 1.6], [2.6, g * 2.4], [-1.4, g * 2.1], [-3.4, g * 0.2]], 0.5, 1.4, -0.6); }
}

// --- WHAT IS WORN
/** THE HELM, the Warrior's: a steel bascinet with a snouted visor, a red scarf wound at its neck. */
function helm(s: Smith, q: number): void {
  const steel = s.metal(STEEL, { gain: 1.6 }), mail = s.mat(q === 1 ? ramp7('#101440', '#182058', '#222f7c', '#3048a4', '#4a68c8', '#7c9ce8', '#b8d0fc') : WINE), trim = s.metal(TRIM[q]), dark = s.told(INK), w = turned(-24, 10);
  s.stack(steel, w, [[-9, 11.6, 12], [-3, 12.8, 13.4], [5, 12.6, 13.2], [10.4, 11, 11.8], [14.4, 7.6, 8.4], [16.6, 2.6, 3]], 8, { turn: 0, dk: (i) => (i === 1 ? 0.03 : 0) });
  s.plate(frame(-3, -0.6, 0), trim, [[-3, 18.6], [1.4, 18.8], [3.4, 16], [2.6, 8.6], [-1.6, 8.6]], 1.1, 15.6, 6);
  // the visor: two planes that meet in a ridge and come to a snout
  const a = w(-12.6, 5.6, 6.4), b = w(12.6, 5.6, 6.4), c = w(0, 6.2, 14.6), sn = w(0, -2.6, 22), la = w(-11.6, -8, 7), lb = w(11.6, -8, 7), lc = w(0, -11.4, 14.6), ma = w(-12.8, -1, 7), mb = w(12.8, -1, 7);
  s.face(steel, [a, c, sn, ma], 0.03, 'visor'); s.face(steel, [ma, sn, lc, la], -0.12, 'visor'); s.face(steel, [c, b, mb, sn], -0.02, 'visor'); s.face(steel, [sn, mb, lb, lc], -0.14, 'visor');
  // the slits of its eyes, and its breaths
  const L = (p: V3, r: V3, k: number): V3 => add(mul(p, 1 - k), mul(r, k)), slit = (p: V3, r: V3, m: V3, o: V3, k0: number, k1: number, h0: number, h1: number): void => { const at = (k: number, h: number): V3 => add(L(L(p, r, k), L(m, o, k), h), V(0, 0, 1)); s.b.quad('slit', dark, at(k0, h0), at(k1, h0), at(k1, h1), at(k0, h1), 0, -1, [0, 0, 0, 0]); };
  slit(a, c, ma, sn, 0.2, 0.82, 0.2, 0.5); slit(c, b, sn, mb, 0.18, 0.78, 0.2, 0.5);
  for (const k of [0.35, 0.6]) slit(ma, sn, la, lc, k, k + 0.12, 0.3, 0.62);
  s.stack(trim, w, [[5.2, 13.2, 13.8], [7.8, 12.4, 13]], 8, { turn: 0, cap: [false, false] });
  // the scarf
  s.stack(mail, w, [[-17, 15.4, 13], [-13.4, 15.8, 13.6], [-8.4, 12, 11.8]], 9, { dk: (i, j) => (j % 2 ? -0.06 : 0.04) });
  s.stack(mail, w, [[-12.4, 13.6, 13], [-9.6, 14.4, 14.2], [-7, 12.2, 12.4]], 8, { dk: (_, j) => (j % 2 ? 0.05 : -0.05), turn: 10 });
}

/** THE HOOD: heavy cloth that hangs, its mouth dark, a short cape of four folds, a clasp. */
function hood(s: Smith, q: number): void {
  const cloth = s.mat(q === 1 ? ramp7('#101638', '#12304e', '#135066', '#187c86', '#36a4a0', '#7cd0b8', '#d2f2d0') : WOOL, { gain: 1.6, lift: -0.09 }), inside = s.mat(LINING), trim = s.metal(TRIM[q]);
  const mouth: P2[] = [[-2, 9], [3.6, 8.6], [7.2, 4], [7.4, -2], [4.6, -7.4], [-1, -9], [-6.4, -7], [-8.8, -1.4], [-7, 5]], out: P2[] = [[-1.4, 18], [8, 15.4], [14.4, 7], [15, -3], [11.6, -10], [0, -12], [-11, -10.4], [-14.8, -2.4], [-11.4, 11]];
  const f = frame(0), mid = mouth.map(([x, y], i) => [x * 0.42 + out[i][0] * 0.58, y * 0.42 + out[i][1] * 0.58] as P2);
  // the cape first, lowest, then the cowl that lies on it
  const top: P2[] = [[-9, -6], [-4, -8], [2, -8.4], [8, -7], [11, -5]], bot: P2[] = [[-18, -14.6], [-10, -18.4], [-1, -17.4], [8, -18.8], [18, -14]];
  for (let i = 0; i < 4; i++) { const m = [(bot[i][0] + bot[i + 1][0]) / 2, (bot[i][1] + bot[i + 1][1]) / 2 + 0.6] as const, t = [(top[i][0] + top[i + 1][0]) / 2, (top[i][1] + top[i + 1][1]) / 2] as const; s.face(cloth, [f.P(...top[i], 4), f.P(...bot[i], 2), f.P(...m, 6), f.P(...t, 7)], 0, `cape${i}`); s.face(cloth, [f.P(...t, 7), f.P(...m, 6), f.P(...bot[i + 1], 1), f.P(...top[i + 1], 3)], -0.05, `cape${i}`); }
  const Z = (p: readonly P2[], z: number): V3[] => p.map(([x, y]) => f.P(x, y, z));
  s.b.loft('cowl', cloth, [Z(out, 5), Z(mid, 11.4), Z(mouth, 13)].map((r) => r.reverse()));
  s.b.loft('lining', inside, [Z(mouth, 13), Z(inset([...mouth].reverse(), 3).reverse(), 7)].map((r) => r.reverse()));
  s.tone(f, s.told(INK), inset([...mouth].reverse(), 2.4), 0, 7.4);
  // (two great folds that fall from its crown; an edge turned back round its mouth)
  s.plate(f, trim, [[10, 6.2], [15, 0], [10, -6.2], [4.5, -4.2], [2, 0], [4.5, 4.2]], 1.5, 6.4, 3.4);
  const lip = inset(mouth, 1.7 * Math.sign(-1));
  void lip;
  s.gem(f, q ? s.told(STONE[q]) : s.told(IRON), poly(6, 2.8, 2.8, 0, -11.4), 1, 1.2, 14);
  s.plate(f, trim, poly(6, 3.8, 3.8, 0, -11.4), 1, 14, 9);
}

/** THE BREASTPLATE, the Warrior's: two planes that meet in a keel, shoulders of three lames, his red coat under it. */
function armour(s: Smith, q: number): void {
  const steel = s.metal(STEEL, { gain: 1.6 }), coat = s.mat(q === 1 ? BLUE : RED), mail = s.mat(MAIL), trim = s.metal(TRIM[q]), belt = s.mat(DARKHIDE), f = frame(0);
  // the coat's skirt, four folds, open at the front
  const X = [-9, -5.2, -1.6, 2.2, 5.8, 9], B = [-14, -9, -3, 3.4, 9, 14];
  for (let i = 0; i < 5; i++) s.face(coat, [f.P(X[i], -7, 5), f.P(B[i], -18 - (i % 2), 4 + (i % 2) * 3), f.P(B[i + 1], -18 - ((i + 1) % 2), 4 + ((i + 1) % 2) * 3), f.P(X[i + 1], -7, 6)], [0.02, -0.14, 0.03, -0.16, -0.08][i], `skirt${i}`);
  // neck: mail in shade, a standing collar
  s.plate(f, mail, [[-6, 16], [6, 16], [7, 9], [-7, 9]], 1, 1, -3);
  s.plate(f, trim, [[-7.6, 17.4], [-4.6, 17.8], [-3.6, 13.4], [0, 11.8], [3.6, 13.4], [4.6, 17.8], [7.6, 17.4], [6.6, 11], [0, 8.4], [-6.6, 11]], 1, 8.6, 5);
  // the breast: two broad planes to a keel, two lower ones that turn under it, the flanks
  const K = 13, a = f.P(-7, 12, 5), b = f.P(0, 10.4, 9), c = f.P(7, 12, 5), l = f.P(-11.4, 4, 4), m = f.P(0.8, 1, K), r = f.P(11.4, 4, 4), lo = f.P(-8.8, -5.6, 5), mo = f.P(0.4, -6.4, 9), ro = f.P(8.8, -5.6, 5);
  s.face(steel, [a, l, m, b], 0.02, 'breast'); s.face(steel, [b, m, r, c], -0.08, 'breast'); s.face(steel, [l, lo, mo, m], -0.1, 'breast'); s.face(steel, [m, mo, ro, r], -0.16, 'breast');
  if (q) s.plate(f, trim, [[-1.3, 9.6], [1.3, 9.6], [1.8, 1.4], [1, -5], [-0.6, -5], [-0.4, 1.4]], 0.5, 14, 11);
  s.plate(f, belt, [[-9.6, -4.8], [9.6, -4.8], [9.8, -9], [-9.8, -9]], 1.1, 11, 5);
  s.plate(f, trim, [[-3.4, -3.6], [3.4, -3.6], [3.8, -9.8], [-3.8, -9.8]], 1.1, 13.4, 10);
  if (q) s.gem(f, s.told(STONE[q]), poly(6, 2, 2, 0, -6.8), 0.8, 0.8, 13.5);
  // the shoulders: a broad cap that slopes away, two lames under it
  for (const g of [-1, 1]) {
    const M = (p: readonly P2[]): P2[] => p.map(([x, y]) => [x * g, y] as P2);
    // (`the lames`: each narrower, stepped, with its own dark under the one over it)
    s.plate(f, steel, M([[11, 0.6], [17.6, -0.4], [16.6, -4.4], [11.4, -3.8]]), 1.1, 5, 1, g > 0 ? -0.2 : -0.12);
    s.plate(f, q > 1 ? trim : steel, M([[9.4, 4], [18.6, 3], [18, -1], [10.6, -0.4]]), 1.1, 8, 3.4, g > 0 ? -0.12 : -0.05);
    s.plate(f, steel, M([[5.8, 12.6], [9.4, 16], [14.6, 14.6], [19.4, 8.4], [19.2, 3], [8.6, 3.6], [6.6, 7.6]]), 2.6, 12, 5, g > 0 ? -0.06 : 0.02);
    s.plate(f, trim, M([[8.6, 4.6], [19.2, 4], [19, 2], [9, 2.6]]), 0.6, 12.6, 9);
  }
}

/** THE GAUNTLET: a flared cuff, a plate over the back of the hand, four fingers of lames half closed, a thumb. */
function gloves(s: Smith, q: number): void {
  const f = frame(66, -4.2, -5.4), steel = s.metal(STEEL, { gain: 1.6 }), hide = s.mat(LEATHER), trim = s.metal(TRIM[q]);
  s.stack(steel, (a, h, c) => f.P(h, a, c), [[-12.6, 10, 7], [-11, 10, 7.2], [-2.6, 5.8, 5]], 8, { turn: 0 });
  s.stack(trim, (a, h, c) => f.P(h, a, c), [[-14, 10.8, 7.8], [-11.4, 10.8, 8]], 8, { turn: 0 });
  s.stack(hide, (a, h, c) => f.P(h, a, c), [[-3.6, 6.4, 5.6], [-0.4, 6.2, 5.4]], 8, { turn: 0 });
  // the thumb, out to the side: two lames
  s.plate(f, steel, [[1, -4], [4, -9.4], [8.4, -11.6], [11, -9], [7, -3]], 1.5, 4, 0.2);
  s.plate(f, steel, [[7.4, -11.8], [13.4, -14], [16.4, -12.6], [15.4, -9.8], [10, -8]], 1.4, 5, 1);
  // four fingers, a little apart, each a long lame and a shorter one that bends over it
  for (let i = 0; i < 4; i++) {
    const g = frame(66 + [9, 3, -3, -10][i], -4.2, -5.4), v = 5.2 - i * 3.9, l = [20.4, 23, 22.6, 19.4][i];
    s.plate(g, steel, [[l - 7, v + 2], [l - 2, v + 1.9], [l, v], [l - 2, v - 1.9], [l - 7, v - 2]], 1.2, 3.8, 0);
    s.plate(g, steel, [[8, v + 2.1], [l - 6, v + 2.1], [l - 5, v], [l - 6, v - 2.1], [8, v - 2.1]], 1.2, 5, 0.6);
  }
  // the back of the hand: one plate, a lame of knuckles over it
  s.plate(f, steel, [[-1, 6], [4, 8.6], [10, 8.8], [10.4, -8], [4, -7.6], [-1, -6]], 2.4, 7.4, 1);
  s.plate(f, q > 1 ? trim : steel, [[7.6, 9], [11.6, 8.4], [12.8, 3], [12.6, -4], [10.6, -8.4], [7.2, -8], [8.6, 0]], 1.2, 9.4, 5);
  if (q) s.gem(f, s.told(STONE[q]), poly(6, 2.9, 2.6, 3.4, 0.4), 1, 1, 7.6);
}

/** THE BOOT, seen from its side: a tall shaft folded over, a strap, a heavy sole with a heel. */
function boots(s: Smith, q: number): void {
  const f = frame(0, 2.4, 0), hide = s.mat(q === 1 ? ramp7('#140c2e', '#241a52', '#382c78', '#5246a0', '#7468c4', '#a49ae2', '#dcd6fa') : LEATHER, { gain: 1.5 }), fold = s.mat(q === 1 ? BLUE : CORD), sole = s.mat(DARKHIDE), trim = s.metal(TRIM[q]), strap = s.mat(STRAP);
  // the shaft, leaning back a little; three planes: lit front, side, dark back
  const row = (y: number, x0: number, x1: number, z: number): V3[] => [f.P(x0, y, 0), f.P(x0 + (x1 - x0) * 0.3, y, z), f.P(x0 + (x1 - x0) * 0.72, y, z * 0.92), f.P(x1, y, 0)];
  s.b.loft('shaft', hide, [row(13, -7, 9.6, 6), row(4, -5.6, 8.6, 5.6), row(-4, -6.4, 8.8, 5.8), row(-9, -8, 10, 6.4), row(-14, -8, 10.4, 6)], { open: true });
  // the foot
  s.b.loft('foot', hide, [[2.4, -2.6, 6.6], [-5, -4.4, 6.8], [-10.6, -7.4, 6], [-15.4, -9.6, 4.4], [-18, -12, 1]].map(([x, y, z]) => [f.P(x, -14, z * 0.7), f.P(x, (y - 14) / 2 - 1.4, z), f.P(x + 0.6, y, z * 0.34), f.P(x + 0.8, y + 0.4, -1)]), { open: true, cap: [false, false] });
  s.plate(f, trim, [[-18.6, -14], [-18, -11], [-14.8, -8.6], [-11.4, -8.2], [-10.6, -14]], 1.2, 7, 3);
  // the sole and the heel
  s.plate(f, sole, [[-19, -13.6], [-1, -13.6], [2.4, -14.4], [10.8, -14.2], [11.2, -18.6], [2.6, -18.6], [1.8, -16.6], [-17.6, -16.8]], 0.8, 8.4, 4);
  // the fold at the top
  s.b.loft('fold', fold, [row(17, -7.4, 10.6, 6), row(16, -8.6, 11.4, 7.6), row(9.6, -9.4, 12.2, 8.2)], { open: true, dk: (_, j) => (j === 1 ? 0.04 : 0) });
  s.plate(f, fold, [[-9.4, 9.8], [-3.6, 9.8], [-6.2, 6.4]], 0.6, 7, 3); s.plate(f, fold, [[-3.8, 9.8], [5.4, 9.8], [1, 5.8]], 0.7, 8.6, 5, 0.03); s.plate(f, fold, [[5.2, 9.8], [12.2, 9.8], [9, 6.4]], 0.6, 7, 2, -0.05);
  // two straps, a buckle
  s.plate(f, strap, [[-7.4, -2.4], [9.6, -5.6], [9.8, -9], [-8.8, -6]], 0.9, 8, 5);
  s.plate(f, trim, [[-3, -2.4], [2, -3.2], [2.2, -8.2], [-2.8, -7.2]], 1, 9.6, 7.8);
  s.tone(f, s.told(STRAP), [[-1.4, -4.2], [0.6, -4.5], [0.7, -6.5], [-1.3, -6]], 1, 9.8);
}

/** THE BELT, coiled: two turns of broad leather seen a little from above, its buckle at the front, its tongue lying out. */
function belt(s: Smith, q: number): void {
  const hide = s.mat(q === 1 ? ramp7('#101440', '#182058', '#263484', '#3a50b0', '#5c78d4', '#94aef0', '#d8e6fe') : LEATHER, { gain: 1.6 }), inn = s.mat(DARKHIDE), trim = s.metal(TRIM[q]), stitch = s.told(CORD), w = turned(0, 38);
  const N = 30, H = 4.2, at = (i: number): [number, number] => { const a = (-100 + (i / N) * 640) * D, r = 17.2 - 7.6 * (i / N); return [Math.cos(a) * r, -Math.sin(a) * r * 0.94]; };
  for (let i = 0; i < N; i++) { const [x0, z0] = at(i), [x1, z1] = at(i + 1), t = 1.3; const out = (x: number, z: number, y: number): V3 => w(x, y, z), k = (x: number, z: number, y: number): V3 => { const l = Math.hypot(x, z); return w(x * (1 - t / l), y, z * (1 - t / l)); };
    s.b.quad('strap', hide, out(x0, z0, -H), out(x1, z1, -H), out(x1, z1, H), out(x0, z0, H)); s.b.quad('inn', inn, k(x0, z0, -H), k(x1, z1, -H), k(x1, z1, H), k(x0, z0, H)); s.b.quad('lip', hide, out(x0, z0, H), out(x1, z1, H), k(x1, z1, H), k(x0, z0, H), 0.1); }
  // the buckle on the outer turn, toward the eye; its tongue through it and out to the right
  const f = frame(-3, -3, -9.6, 21);
  s.plate(f, hide, [[2, 3.6], [15, 4.6], [19.6, 1.6], [15.6, -2.2], [2, -3.8]], 1, 1, -0.6);
  for (const u of [8.6, 11.8, 15]) s.tone(f, s.told(INK), poly(4, 0.9, 0.9, u, 0.6, 45), 0, 1.2);
  s.plate(f, trim, [[-6.6, 6.4], [4.6, 6.4], [6.2, 4.8], [6.2, -4.8], [4.6, -6.4], [-6.6, -6.4], [-8.2, -4.8], [-8.2, 4.8]], 1.3, 3.2, 0.4);
  s.tone(f, s.told(q === 1 ? BLUE : LEATHER), [[-5, 3.4], [3.2, 3.4], [3.2, -3.4], [-5, -3.4]], 2, 3.4);
  s.plate(f, trim, [[-6.4, 1], [4.6, 1], [4.6, -1], [-6.4, -1]], 0.5, 4.6, 3.6);
  void stitch;
}

/** THE RING, stood up: a heavy band, claws, and a great cut stone. */
function ringOf(s: Smith, q: number): void {
  const band = s.metal(TRIM[Math.max(1, q)], { gain: 1.7 }), stone = s.told(STONE[q]), w = turned(-30, 12, 0, 0, -6.4);
  const N = 14, R = 10, sec = (a: number): V3[] => { const c = Math.cos(a), n = Math.sin(a), th = 1.8 + 0.9 * Math.max(0, n), wd = 3; return [[th, -wd * 0.7], [th * 1.15, 0], [th, wd * 0.7], [-th * 0.8, wd], [-th * 0.8, -wd]].map(([r, z]) => w((R + r) * c, (R + r) * n, z)); };
  s.b.loft('band', band, Array.from({ length: N + 1 }, (_, i) => sec((i / N) * 2 * Math.PI)));
  const f = frame(-8, 0.4, 9.4, 4);
  s.plate(f, band, [[-7.6, 2], [-4.4, -7.4], [4.4, -7.4], [7.6, 2], [4.4, 7], [-4.4, 7]], 1.2, 4.4, -4);
  s.gem(f, stone, poly(8, 9.8, 8.4, 0, 0.8, 22.5), 3.4, 3.6, 4.4);
  for (const a of [45, 135, 225, 315]) s.plate(f, band, poly(5, 1.5, 1.5, Math.cos(a * D) * 9.4, 0.8 + Math.sin(a * D) * 8), 0.6, 8.6, 3);
}

/** THE AMULET: a great drop of stone in a broad setting, its chain gone up both sides. */
function amulet(s: Smith, q: number): void {
  const metal = s.metal(TRIM[Math.max(1, q)], { gain: 1.6 }), stone = s.told(STONE[q]);
  for (const g of [1, -1]) {
    const P: P2[] = [[3, 3.4], [6.2, 6.4], [9.4, 9.6], [12, 13], [12.6, 17]];
    for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0), f = frame(Math.atan2(y1 - y0, (x1 - x0) * g) / D, (g * (x0 + x1)) / 2, (y0 + y1) / 2, i % 2 ? 1 : 0); s.plate(f, metal, i % 2 ? [[-l * 0.7, 1], [l * 0.7, 1], [l * 0.7, -1], [-l * 0.7, -1]] : [[-l * 0.7, 0], [-l * 0.4, 2], [l * 0.4, 2], [l * 0.7, 0], [l * 0.4, -2], [-l * 0.4, -2]], 0.7, 2, 0); }
  }
  const f = frame(0, 0, -6);
  s.plate(f, metal, [[-3.2, 11], [3.2, 11], [4, 7], [-4, 7]], 1, 3.4, 0.6);
  s.plate(f, metal, [[0, 9.6], [6.6, 7], [11, 0.6], [9, -6.4], [0, -13], [-9, -6.4], [-11, 0.6], [-6.6, 7]], 1.9, 3.6, 0);
  s.gem(f, stone, [[0, 6.6], [5.6, 4.6], [8, 0], [6.4, -4.8], [0, -9.8], [-6.4, -4.8], [-8, 0], [-5.6, 4.6]], 2.8, 2.8, 3.8);
}

// --- SIX THINGS OF THEIR OWN
/** DEATH KNELL: a bell of old bronze for a hammer's head, its mouth toward the blow, its clapper in it (warrior's hands: art/heavy_skins.ts). */
function deathknell(s: Smith): void {
  const f = frame(58, -13.6, -19), bronze = s.metal(BRONZE, { gain: 1.7 }), wood = s.mat(OAK), band = s.mat(IRON), dark = s.told(INK), cord = s.mat(CORD);
  s.stack(wood, (a, h, c) => f.P(h, a, c), [[-2, 1.7, 1.7], [38, 1.7, 1.7]], 6);
  // the bell lies across the haft: its crown to the left, its mouth to the right and turned toward the eye
  const y = (v: number, r: number): readonly number[] => [v, r, r], C = 0.93, S = 0.37;
  const w = (a: number, h: number, c: number): V3 => f.P(27 + a, -h * C + c * S, c * C + h * S);
  s.stack(bronze, w, [y(-12.6, 2.4), y(-11.8, 5.6), y(-9, 8), y(-2, 8.6), y(3.4, 9), y(7, 10.6), y(9.4, 12.8)], 12, { nm: 'bell', cap: [true, false] });
  s.stack(bronze, w, [y(8.4, 12.4), y(11.4, 14), y(11.6, 11)], 12, { nm: 'lip', cap: [false, false], dk: (i) => (i ? -0.12 : 0.05) });
  s.b.loft('throat', dark, [Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * 2 * Math.PI; return w(Math.cos(a) * 11.2, 11.4, Math.sin(a) * 11.2); }), Array.from({ length: 12 }, () => w(0, 9.4, 0))]);
  s.stack(band, w, [y(-6.4, 8.9), y(-3.6, 9.2)], 12, { nm: 'hoop', cap: [false, false] });
  s.b.ball('clapper', s.metal(ramp7('#120f2a', '#232144', '#3a3860', '#5a5882', '#8482a6', '#b6b4cc', '#f2f0f4'), { lift: 0.06 }), w(-0.4, 14, 0), mul(f.u, 3.6), mul(f.v, 3.6), mul(f.z, 3.6), 4, 7);
  for (const u of [0.6, 3.2, 5.8, 8.4]) s.stack(cord, (a, h, c) => f.P(h, a, c), [[u, 2.1, 2.1], [u + 1.8, 2.1, 2.1]], 6);
  s.plate(f, bronze, poly(6, 2.8, 2.8, -2.6, 0), 1, 2.4, 0);
}
/** THE RIME CROWN: an iron cap frozen over; great splinters of ice stand up all round its brow. */
function rimecrown(s: Smith): void {
  const iron = s.metal(ramp7('#101a3c', '#1c2c5a', '#2e4a7c', '#4c74a0', '#7ca6c4', '#b4d4e4', '#f0fcff')), ice = s.told(ICE), snow = s.mat(ICE, { lift: 0.16 }), dark = s.told(INK), w = turned(-14, 8, 0, 0, -2);
  s.stack(iron, w, [[-9, 11.6, 11], [-2, 12.4, 12], [4, 11.4, 11], [8.6, 7, 7], [10.4, 1, 1]], 8, { turn: 0 });
  const f = frame(0, 0, -2);
  const shard = (x: number, b: number, h: number, lean: number, y: number, z: number): void => { const t: P2 = [x + lean, y + h], k: P2 = [x + lean * 0.3 + b * 0.14, y - 1]; s.tone(f, ice, [[x - b, y], [x - b * 0.8 + lean * 0.45, y + h * 0.5], t, k], 5, z, 'ice'); s.tone(f, ice, [k, t, [x + b * 0.9 + lean * 0.5, y + h * 0.42], [x + b, y]], 2, z, 'ice'); };
  for (const [x, b, h, l] of [[-7, 2.6, 13, -2.4], [6.6, 2.6, 12, 3], [0, 2.6, 15, 0.6]] as const) shard(x, b, h, l, 5.4, 6 + (x ? 0 : 0.4));
  for (const [x, b, h, l, y] of [[-12.6, 2.6, 12.4, -4.2, 1.4], [12.4, 2.8, 14.4, 4, 1.4], [-6.2, 3.3, 16.4, -2, 0], [6.4, 3.2, 14, 1.6, 0], [0, 3.6, 20, -0.4, -0.6]] as const) shard(x, b, h, l, y, 16);
  s.plate(f, snow, [[-13.6, 2.6], [13.6, 2.4], [13.2, -2.4], [9, -1.6], [7, -4.6], [4, -2], [0, -3.4], [-4, -1.8], [-7.6, -5], [-9.6, -2], [-13.2, -2.6]], 1.2, 17.6, 14);
  // the face of it: two dark holes and a nose bar; ice hangs from its cheeks
  for (const g of [-1, 1]) s.tone(f, dark, [[g * 2.2, -5], [g * 8.4, -4.2], [g * 8.8, -8], [g * 3, -9]], 0, 14.4);
  s.plate(f, iron, [[-1.7, -2], [1.7, -2], [2.2, -12.6], [0, -14.6], [-2.2, -12.6]], 0.8, 16.4, 13);
  for (const g of [-1, 1]) { s.plate(f, iron, [[g * 2.8, -9.6], [g * 11.4, -8.6], [g * 11, -13], [g * 5, -16.4], [g * 3, -13]], 1.2, 13.4, 9); shard(g * 9, 1.8, -8, g * 0.4, -12, 14); }
}
/** THE VAULT DOOR: a breastplate that is a strongroom's round door: its rim of bolts, its wheel with five spokes. */
function vaultdoor(s: Smith): void {
  const steel = s.metal(STEEL, { gain: 1.6, lift: -0.16 }), iron = s.metal(IRON, { lift: -0.08 }), bronze = s.metal(BRASS, { lift: -0.04 }), dark = s.told(IRON), f = frame(0);
  for (const g of [-1, 1]) { const M = (p: readonly P2[]): P2[] => p.map(([x, y]) => [x * g, y] as P2);
    s.plate(f, iron, M([[12, 2], [19, 1], [18, -5.4], [13, -6]]), 1.4, 3, 0);
    s.plate(f, iron, M([[5.6, 14], [11, 17], [16.4, 14.6], [19.4, 8], [18.4, 3], [12, 2], [7, 6]]), 2.6, 5, 0); }
  s.plate(f, iron, [[-10, -10], [10, -10], [13, -18], [-13, -18]], 1.8, 4, 0);
  // the door: a rim with six bolts, a ring of shade, the leaf
  s.plate(f, steel, poly(14, 14.6, 14.6, 0, -0.6), 2.6, 8, 2);
  s.tone(f, dark, poly(14, 10.4, 10.4, 0, -0.6), 0, 8.2);
  s.plate(f, steel, poly(14, 9.4, 9.4, 0, -0.6), 2, 10, 8.3, -0.1);
  for (let i = 0; i < 6; i++) { const a = (i * 60 + 30) * D; s.plate(frame(0, Math.cos(a) * 12, -0.6 + Math.sin(a) * 12), iron, poly(6, 1.5, 1.5), 0.6, 10, 7.8); }
  // the wheel: a round of brass, one long bar through it with a knob at each end
  s.b.loft('wheel', bronze, Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI, p = (d: number, z: number): V3 => V(Math.cos(a) * (6.6 + d), -0.6 + Math.sin(a) * (6.6 + d), z); return [p(1.5, 11.6), p(0, 13.2), p(-1.3, 11.6), p(0, 10.6)]; }));
  { const g = frame(34, 0, -0.6); s.plate(g, bronze, [[-11.4, 1.4], [11.4, 1.4], [11.4, -1.4], [-11.4, -1.4]], 0.8, 14, 11.4); for (const u of [-11.2, 11.2]) s.plate(g, bronze, poly(6, 2.4, 2.4, u, 0), 1, 15, 11); }
  s.plate(frame(0, 0, -0.6), bronze, poly(8, 3, 3, 0, 0, 22), 1.2, 16, 12);
}
/** THE WARDEN'S KEYS: a stub of black belt, an iron hoop through it, three great prison keys. */
function wardenskeys(s: Smith): void {
  const hide = s.mat(DARKHIDE, { gain: 1.6, lift: 0.02 }), iron = s.metal(IRON, { lift: 0 }), steel = s.metal(STEEL), bronze = s.metal(BRONZE), f = frame(0);
  s.plate(f, hide, [[-18.6, 20], [18.6, 18.6], [18.6, 13], [-18.6, 14.4]], 1.3, 3, 0);
  for (const x of [-16.4, 0.2, 16.4]) s.plate(f, iron, poly(6, 1.7, 1.7, x, 16.5 - x * 0.04), 0.7, 5, 3);
  const hoop = (nm: string, k: Frame, m: number, x: number, y: number, r: number, th: number, z: number): void => s.b.loft(nm, m, Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 2 * Math.PI, p = (d: number, h: number): V3 => k.P(x + Math.cos(a) * (r + d), y + Math.sin(a) * (r + d), z + h); return [p(th, 0), p(0, th), p(-th, 0), p(0, -th)]; }));
  // two keys as long as a hand: the one iron, the one bronze; a third behind them
  const key = (nm: string, k: Frame, m: number, L: number, teeth: readonly P2[]): void => {
    s.plate(k, m, [[5, 1.4], [L, 1.4], [L, -1.4], [5, -1.4]], 0.8, 2.4, 0, 0, nm);
    s.plate(k, m, teeth.map(([u, v]) => [L + u, v] as P2), 0.8, 2.6, 0, 0, `${nm}t`);
    s.plate(k, m, [[6.4, 2.6], [8.2, 2.6], [8.2, -2.6], [6.4, -2.6]], 0.7, 3.4, 0.4, 0, `${nm}c`);
    hoop(`${nm}b`, k, m, 0.4, 0, 4.9, 1.6, 0.4);
  };
  key('kb', frame(-95, -8.8, 5.8, 5, 1.13), steel, 23, [[-7.4, 1], [-7.4, 6], [-5, 6], [-5, 1.2], [-2.6, 1.2], [-2.6, 7], [0, 7], [0, 1]]);
  key('ka', frame(-85, 9, 5.2, 1, 1.13), bronze, 22, [[-6.4, 1], [-6.4, 6.4], [0, 6.4], [0, 3.8], [-3.4, 3.8], [-3.4, 1]].map(([u, v]) => [u, -v] as P2));
  for (const x of [-9, 9]) s.plate(f, hide, [[x - 2, 20.4], [x + 2, 20], [x + 2, 11.4], [x, 10.2], [x - 2, 11.6]], 0.9, 8.6, 4);
}
/** THE DROWNED ARM: an arm of the thing in the fen, coiled on itself like a sleeping snake, its suckers outward, a cord through it. */
function drownedarm(s: Smith): void {
  const skin = s.mat(PEAT, { gain: 1.7, lift: -0.02 }), cup = s.mat(ramp7('#1c1630', '#3a2c44', '#625058', '#927a70', '#bca488', '#dccaa8', '#f6ecd0'), { lift: 0.04 }), cord = s.mat(CORD), cap = s.metal(BRONZE);
  for (const g of [1, -1]) s.tube(cord, [[g * 1, 12, -2, 1.2], [g * 6, 15, -2, 1.2], [g * 9.4, 20, -2, 1.2]], 5);
  const N = 34, at = (i: number): readonly [number, number, number, number] => { const t = i / N, a = (100 - t * 640) * D, r = 14.4 * Math.pow(1 - t, 0.86) + 0.8; return [Math.cos(a) * r + 0.4, -4 + Math.sin(a) * r, 2 + t * 3, 3.7 * Math.pow(1 - t, 0.8) + 0.9]; };
  s.tube(skin, Array.from({ length: N + 1 }, (_, i) => [...at(i)]), 6, { nm: 'arm', turn: 30, dk: (i) => (i % 4 === 0 ? -0.1 : 0.02) });
  // (its suckers stand along the inner side of the coil)
  for (let i = 2; i < 27; i += 2) { const [x, y, z, r] = at(i), l = Math.hypot(x - 0.4, y + 4) || 1; s.plate(frame(0, x - ((x - 0.4) / l) * r * 0.62, y - ((y + 4) / l) * r * 0.62, z + r * 0.7), cup, poly(6, 0.7 + r * 0.27, 0.7 + r * 0.27), 0.5, 1.4, 0); }
  s.plate(frame(0, 0, 11), cap, [[-4.6, 4], [4.6, 4], [5.4, -3.4], [-5.4, -3.4]], 1.4, 7, 0);
}
/** THICK SKULL: an old brow of bone worn for a helm: a heavy ridge, deep holes, a jaw gone, an iron patch riveted over its crack. */
function thickskull(s: Smith): void {
  const bone = s.mat(BONE, { gain: 1.6, lift: -0.13 }), dark = s.told(ramp7('#120a24', '#1e1236', '#30204a', '#30204a', '#30204a', '#30204a', '#30204a')), iron = s.metal(IRON, { lift: 0.04 }), strap = s.mat(LEATHER), w = turned(-20, 6, 0, 0, 0);
  s.stack(bone, w, [[-3, 12, 12], [3, 14.6, 15], [9, 14, 14.6], [14, 10, 11], [17.4, 4.4, 5]], 9, { turn: 10 });
  const f = frame(0, 2.4, 0);
  // the face: cheeks and jaw in one, the brow two ridges with a dip between, never one bar
  s.plate(f, bone, [[-14.6, 4], [12.6, 4], [12.8, -4], [11, -8.6], [7.8, -11.4], [7.4, -16], [-7.8, -16], [-8.8, -11.4], [-13, -8.6], [-14.8, -4]], 1.6, 16, 9);
  s.plate(f, bone, [[-14, 3.6], [-11, 6.6], [-6, 6.6], [-2.6, 3.4], [-6.4, 4.4], [-11, 3.6]], 0.9, 18, 13); s.plate(f, bone, [[1.2, 3], [4.4, 5.8], [9, 5.6], [12, 2.4], [9, 2.8], [4.6, 3.6]], 0.9, 18, 13, -0.04);
  // two round holes, set apart, the one a little lower and larger; a dim far wall in each
  for (const [x, y, r] of [[-8, -1.2, 4.5], [6.6, -2, 4]]) { s.tone(f, dark, poly(10, r, r * 1.04, x, y, 12), 0, 17); s.tone(f, dark, poly(7, r * 0.5, r * 0.42, x + r * 0.26, y - r * 0.42), 2, 17.2); }
  s.tone(f, dark, [[-0.9, -5.6], [1.4, -9.8], [-0.7, -8.8], [-2.8, -9.8]], 0, 17);
  // (its teeth, one chipped)
  [18.2, 17.6, 14.9, 18, 17.4].forEach((d, i) => s.plate(f, bone, i === 2 ? [[-7.6 + i * 3, -13], [-5 + i * 3, -13], [-5.2 + i * 3, -d], [-7.4 + i * 3, -d - 1.6]] : [[-7.6 + i * 3, -13], [-5 + i * 3, -13], [-5.2 + i * 3, -d], [-7.4 + i * 3, -d]], 0.7, 18, 15));
  s.plate(f, iron, [[1, 15.4], [9.4, 12.6], [11.4, 7.4], [5, 8.4], [0.6, 11]], 1, 17.6, 12);
  for (const [x, y] of [[3, 12.8], [8.8, 9.2]]) s.plate(f, s.metal(BRONZE), poly(5, 1.2, 1.2, x, y), 0.5, 18.6, 17.4);
  s.plate(f, strap, [[-15.6, -7], [-12.6, -7.6], [-11.6, -17.4], [-14.4, -17]], 0.7, 12, 9);
}
/** THE FLASK: a round belly of thick glass, red to two thirds, a cork, a cord round its neck. */
function flask(s: Smith): void {
  const f = frame(8, 0, -5.4), glass = s.told(ramp7('#26204a', '#3e3a70', '#6462a0', '#9698c8', '#c4cce8', '#ecf4ff', '#ffffff')), red = s.told(ramp7('#2c0626', '#560a30', '#8c1434', '#c02434', '#e64a42', '#fc8a68', '#ffd0b0')), cork = s.mat(CORD), cord = s.mat(STRAP);
  // the neck, its lip
  s.tone(f, glass, [[-4, 9], [-3.6, 16], [0.4, 16], [0.4, 9]], 4, 1); s.tone(f, glass, [[0.4, 9], [0.4, 16], [3.6, 16], [4, 9]], 2, 1);
  s.plate(f, cork, [[-3.4, 16], [-3.8, 22], [3.8, 22], [3.4, 16]], 1, 3.6, 0);
  s.plate(f, s.metal(ramp7('#26204a', '#3e3a70', '#6462a0', '#9698c8', '#c4cce8', '#ecf4ff', '#ffffff')), [[-5.6, 15], [-5.2, 17.6], [5.2, 17.6], [5.6, 15]], 0.9, 4.4, 1);
  // the belly: a thick wall of glass, in it the red, in planes
  const O = poly(12, 14, 13.4, 0, -1.4, 15);
  O.forEach((p, i) => { const n = O[(i + 1) % 12], k = (q: P2): P2 => [q[0] * 0.86, -1.4 + (q[1] + 1.4) * 0.86], a = Math.atan2((p[1] + n[1]) / 2 + 1.4, (p[0] + n[0]) / 2) / D, d = Math.cos((a - 135) * D); s.tone(f, glass, [p, n, k(n), k(p)], d > 0.7 ? 6 : d > 0.1 ? 4 : d > -0.6 ? 2 : 1, 1.4, 'wall'); });
  s.tone(f, glass, poly(12, 12.2, 11.6, 0, -1.4, 15), 2, 1);
  s.tone(f, glass, [[-9.6, 4.4], [-5, 8.8], [-1.6, 9.6], [-2.6, 4.4]], 4, 1.2);
  const L = 3.6;
  s.tone(f, red, [[-11.4, 2.6], [11.4, L], [12, -1.4], [10.4, -7], [6, -11.4], [0, -13], [-6, -11.4], [-10.4, -7], [-12, -1.4]], 3, 1.6);
  s.tone(f, red, [[-11.4, 2.6], [-3, 3], [-4.8, -4], [-9.6, -7.6], [-12, -1.4]], 4, 1.8);
  s.tone(f, red, [[-10.2, 1.2], [-6.8, 1.4], [-7.4, -3.6], [-9.8, -4.6], [-10.8, -1]], 5, 2);
  s.tone(f, red, [[11.7, 1], [12, -1.4], [10.4, -7], [6, -11.4], [0, -13], [-5, -12], [1.6, -8.4], [6.4, -4]], 2, 1.8);
  s.tone(f, red, [[-11.4, 2.6], [11.4, L], [8, 5.2], [-6, 4.6]], 5, 1.9);
  s.plate(f, cord, [[-5.2, 9.4], [-5, 12.6], [5, 12.6], [5.4, 9.4]], 0.9, 4, 1.6);
  s.plate(f, cord, [[4, 11.8], [9.6, 8.6], [12, 3.4], [10, 3.8], [7.6, 7], [3.6, 9.6]], 0.6, 4.6, 3);
}

// --- THE STONES THE WORDS ARE CUT IN, AND THE BUTTONS
/** A stone of 24 dots, chipped at its corners; `meld`: two stones run together, the seam still to be seen. The sign is laid on it as it is today (`cutIn`). */
function runestone(s: Smith, meld: boolean): void {
  const stone = s.mat(ramp7('#120e26', '#1e1838', '#2e274a', '#423a5e', '#5e5474', '#8a7f96', '#bcb2bc'), { gain: 1.7, lift: -0.2, whole: 3 }), f = frame(0);
  if (!meld) s.plate(f, stone, [[-9.4, -10.6], [8, -10.6], [10.6, -8], [10.6, 9], [9, 10.6], [-7.6, 10.6], [-10.6, 8.4], [-10.6, -9]], 2, 3.4, 0);
  else { s.plate(f, stone, [[-10.6, -10.6], [1.6, -10.6], [-0.6, -5], [1.4, 0], [-1, 5.4], [0.4, 10.6], [-8, 10.6], [-10.6, 8]], 2, 3.4, 0, 0.04); s.plate(f, stone, [[1.8, -10.6], [8.4, -10.6], [10.6, -8.4], [10.6, 10.6], [0.6, 10.6], [-0.8, 5.4], [1.6, 0], [-0.4, -5]], 2, 3.4, 0, -0.06); }
}
export const STONES: Record<string, Thing> = { stone: { rim: '#0e0a22', size: 24, build: (s) => runestone(s, false) }, meldstone: { rim: '#0e0a22', size: 24, build: (s) => runestone(s, true) } };

/** One torn sheet of light along a round: broad at the weapon (`a1`), tattered behind (`a0`). */
function sheet(s: Smith, m: number, x: number, y: number, R: number, a0: number, a1: number, w: number, z: number): void {
  const N = 14, f = frame(0, x, y), P = (a: number, r: number): P2 => [Math.cos(a * D) * r, Math.sin(a * D) * r];
  for (let i = 0; i < N; i++) {
    const k0 = i / N, k1 = (i + 1) / N, A = a0 + (a1 - a0) * k0, B = a0 + (a1 - a0) * k1, W = (k: number): number => w * Math.pow(k, 0.8), torn = i < 6 && i % 2 ? 0.45 : 1;
    for (const [o, n, t] of [[0, 0.3, 6], [0.3, 0.66, 4], [0.66, 1, 2]] as const) if (torn === 1 || o < 0.5) s.tone(f, m, [P(A, R - W(k0) * o), P(B, R - W(k1) * o), P(B, R - W(k1) * n * torn - (torn < 1 ? W(k1) * o * 0.4 : 0)), P(A, R - W(k0) * n * torn)], t, z, 'sheet');
  }
}
/** His great sword small, for a button. */
function blade(s: Smith, f: Frame, L: number, z: number): void {
  const steel = s.told(STEEL), grip = s.mat(CORD), trim = s.metal(BRASS);
  s.tone(f, steel, [[2, 2.7], [L - 4, 2.7], [L, 0], [L - 4, 0.4], [2, 0.4]], 6, z, 'b'); s.tone(f, steel, [[2, 0.4], [L - 4, 0.4], [L, 0], [L - 4, -2.7], [2, -2.7]], 3, z, 'b');
  s.plate(f, trim, [[-0.6, 5.4], [2.4, 5.4], [2.4, -5.4], [-0.6, -5.4]], 0.9, z + 2.4, z + 0.6);
  s.plate(f, grip, [[-6, 1.4], [0, 1.4], [0, -1.4], [-6, -1.4]], 0.6, z + 1.6, z); s.plate(f, trim, poly(6, 2.2, 2.2, -6.8, 0), 0.8, z + 2, z);
}
const BUTTON = '#100e1e';
export const BUTTONS: Record<string, Thing> = {
  lunge: { rim: BUTTON, size: 32, build: (s) => { const f = frame(12, -3, -1), m = s.told(LIGHT, true); s.tone(f, m, [[-11, 5.4], [6, 7.6], [15, 1], [4, 4.6]], 4, -2); s.tone(f, m, [[-12, -4], [4, -7.4], [15, -1], [3, -4.4]], 3, -2); s.tone(f, m, [[-13, 1.4], [-7, 2.2], [-7, 0.4]], 5, -2); blade(s, frame(12, -7, -2.4), 23, 5); } },
  // (the blow: the blade come down from the left, all the way it came still in the air)
  strike: { rim: BUTTON, size: 32, build: (s) => { sheet(s, s.told(LIGHT, true), -5, -9, 22, 142, 54, 10, 0); blade(s, frame(40, -6.6, -7), 24, 4); } },
  // (the whirl: two sheets that chase each other round him, the blade the one of them ends in)
  whirl: { rim: BUTTON, size: 32, build: (s) => { const m = s.told(LIGHT, true); sheet(s, m, 0, 0, 14.4, 205, 48, 6.4, 0); sheet(s, m, 0, 0, 14.4, 25, -132, 6.4, 0); blade(s, frame(45, -4.2, -4.2), 17, 4); } },
};

/** (so that the largest of them, rim and all, stands clear of its slot's frame: 37 dots in the 40 of a slot) */
const FIT = 0.925;
const Q = (build: (s: Smith, q: number) => void, k = 1, at: P2 = [0, 0]) => (q: number): Thing => ({ k: k * FIT, at, rim: RIMS[q], build: (s) => build(s, q) });
const U = (build: (s: Smith) => void, k = 1, at: P2 = [0, 0]): Thing => ({ k: k * FIT, at, rim: RIMS[3], build });
/** The things there are till now, by the names the game has for their pictures (icons.json; six_arms.png by its rows). */
export const KINDS: Record<string, (q: number) => Thing> = {
  greatsword: Q(greatsword, 0.97), battleaxe: Q(battleaxe), warhammer: Q(warhammer, 0.9), bow: Q(bow), staff: Q(staff, 0.95), wrench: Q(wrench, 0.97), wraps: Q(wraps, 0.95),
  scythe: Q(scythe, 0.76, [0.6, -2]), daggers: Q(daggers, 1.52), gun: Q(gun, 1.02), swordshield: Q(swordshield), flail: Q(flailOf, 1.05), wands: Q(wands, 1.55),
  helm: Q(helm, 0.97), hood: Q(hood), armor: Q(armour, 0.94), gloves: Q(gloves, 0.95), boots: Q(boots), belt: Q(belt), ring: Q(ringOf), amulet: Q(amulet),
};
export const UNIQUES: Record<string, Thing> = { windcutter: U(windcutter, 0.86, [0.6, 0.4]), deathknell: U(deathknell), rimecrown: U(rimecrown, 0.92), vaultdoor: U(vaultdoor, 0.95), wardenskeys: U(wardenskeys, 0.95), drownedarm: U(drownedarm, 0.95), thickskull: U(thickskull) };
export const FLASK: Thing = { k: FIT, rim: '#0e0a22', build: flask };
export type { Frame };
export { paintThing };

function kite(s: Smith): void {
  const f = frame(90, 0, 0), iron2 = s.metal(MAIL), iron = s.metal(MAIL), dk = s.metal(IRON), cloth = s.mat(WINE), trim = s.metal(IRON);
  const o: P2[] = [[27, 0], [25, 7.5], [20, 12], [4, 12.5], [-10, 9], [-21, 4], [-28, 0], [-21, -4], [-10, -9], [4, -12.5], [20, -12], [25, -7.5]];
  s.plate(f, dk, o, 1.6, 2.4, 0);
  const i = inset(o.map(p => p), 0) as P2[];
  void i;
  const L: P2[] = [[23.5, 0.4], [21.5, 6], [18, 9.4], [4.5, 9.8], [-9, 7], [-19.5, 3], [-24, 0.4]], R: P2[] = L.map(([a, b]) => [a, -b] as P2);
  s.plate(f, iron, L, 1.2, 3.6, 2.2); s.plate(f, iron2, R, 1.2, 3.6, 2.2);
  s.plate(f, trim, [[24.5, 1.7], [-25.5, 1.1], [-25.5, -1.1], [24.5, -1.7]], 0.6, 5, 3);
  s.plate(f, trim, [[10, 6.2], [15, 0], [10, -6.2], [4.5, -4.2], [2, 0], [4.5, 4.2]], 1.5, 6.4, 3.4);
  for (const [u, v] of [[21, 9], [3, 10.8], [-11, 7.6], [21, -9], [3, -10.8], [-11, -7.6]] as P2[]) s.plate(f, trim, poly(6, 0.9, 0.9, u, v), 0.4, 4.6, 3);
}
export const TREE: Record<string, Thing> = {
  axe: { k: 2.3, size: 180, rim: null, build: (s) => battleaxe(s, 0) },
  sword: { k: 3.1, size: 180, rim: null, at: [0,-6], build: (s) => greatsword(s, 1) },
  hammer: { k: 2.15, size: 180, rim: null, build: (s) => warhammer(s, 0) },
  kite: { k: 2.75, size: 180, rim: null, build: kite },
};
