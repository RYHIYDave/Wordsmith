// THE THINGS THE TALENT TREES LIE ON (godot/scripts/talents_anew.gd; MENUS_ANEW): each tree's own, drawn from what its talents do, with the items' bench, the
// items' light and the items' colours (items_bench.ts, items_inks.ts). A place is told in the page's dots (574 by 437), as talents_anew.gd `places` gives them; a
// thing is painted at half of that and shown twice as large, so that its dots are the letters'. tools/menus_anew/trees.ts bakes them.
//   34 things for the twelve: the Warrior's axe, great sword, maul and shield; the Ranger's one great arrow; the Mage's three staves; the Demon's hand; the
//   Tinkerer's gear; the Brawler's fist, boot and greave; the Necromancer's bone, stitched arm and scythe; the Assassin's three knives; the Cannoneer's keg gun,
//   iron gun and shot gun; the Gladiator's shield, sword and two swords; the Cleric's haft and her three irons; the Gunslinger's cylinder and three barrels. And
//   the old Warlock's hand, for whoever still has him.
import { Px } from '../engine/px';
import { bench, frame, inset, paintLike, poly, ramp7, Smith } from './items_bench';
import type { Frame, P2, Ramp7 } from './items_bench';
import { AMBER, BLUE, BONE, BRASS, BRONZE, CORD, DARKHIDE, EMBER, ICE, INK, IRON, LEATHER, LIGHT, LINEN, MAIL, OAK, PEAT, RED, STAFFWOOD, STEEL, WINE } from './items_inks';
import { AXE_B_BIT, mirrorY } from './warrior_up_weapons';

export const SIZE = 292, OX = 2, OY = 36;
const X = (x: number): number => x / 2 + OX - SIZE / 2, Y = (y: number): number => SIZE / 2 - (y / 2 + OY);
/** A frame that runs from one place of the page to another (its u along the way), and how long that is. */
const way = (a: P2, b: P2, z = 0): { f: Frame; L: number } => {
  const dx = (b[0] - a[0]) / 2, dy = (a[1] - b[1]) / 2;
  return { f: frame((Math.atan2(dy, dx) * 180) / Math.PI, X(a[0]), Y(a[1]), z), L: Math.hypot(dx, dy) };
};
const VENOM = ramp7('#141c18', '#22341c', '#3c5a1c', '#64881e', '#98bc2c', '#ccdc58', '#f4fcb4');
const SHADE = ramp7('#120c2a', '#241650', '#3c287c', '#5c44a8', '#8468cc', '#b09cec', '#e8dcff');
const BOLT = ramp7('#38280c', '#6c4c10', '#a88018', '#dcb42c', '#f8e060', '#fff4a8', '#ffffff');
const FLESH = ramp7('#241428', '#40243c', '#643a4c', '#8c5a5e', '#b07c72', '#d0a48e', '#f0d4ba');
const HIDE = ramp7('#0e0e26', '#181a3c', '#262a58', '#383e78', '#50589a', '#747cbc', '#a8b0e0');
const EMBERHIDE = ramp7('#1a0c1e', '#321428', '#541e30', '#7c2c34', '#a84a3c', '#d07850', '#f4b884');

/** A straight blade of a dagger or a sword along `f`, from u0 to u1, `w` half as broad; its edge in `edge`. */
function blade(s: Smith, f: Frame, u0: number, u1: number, w: number, edge: Ramp7 = LIGHT, z = 0): void {
  const e = s.told(edge, true), d = s.told(STEEL), sh = u1 - w * 1.5;
  s.tone(f, e, [[u0, w], [sh, w], [u1, 0], [sh, w * 0.45], [u0, w * 0.45]], 6, 0.6 + z, 'blade');
  s.tone(f, e, [[u0, w * 0.45], [sh, w * 0.45], [u1, 0], [sh, w * 0.1], [u0, w * 0.1]], 4, 0.6 + z, 'blade');
  s.tone(f, d, [[u0, w * 0.1], [sh, w * 0.1], [u1, 0], [sh, -w], [u0, -w]], 3, 0.6 + z, 'blade');
  s.tone(f, d, [[u0, w * 0.12], [sh - w, w * 0.12], [sh - w * 0.4, -w * 0.1], [sh - w, -w * 0.28], [u0, -w * 0.28]], 1, 0.7 + z, 'blade');
}
function hilt(s: Smith, f: Frame, u: number, w: number, L: number, grip: Ramp7, trim: Ramp7 = STEEL, z = 0): void {
  const t = s.metal(trim), g = s.mat(grip);
  s.plate(f, g, [[u - L, w * 0.42], [u, w * 0.42], [u, -w * 0.42], [u - L, -w * 0.42]], w * 0.2, 3 + z, 0.4 + z);
  for (let i = 1; i < L / 4; i++) s.plate(f, g, [[u - i * 4 - 1, w * 0.5], [u - i * 4 + 1, w * 0.5], [u - i * 4 + 1, -w * 0.5], [u - i * 4 - 1, -w * 0.5]], 0.5, 4 + z, 2 + z);
  s.plate(f, t, [[u - 2, w * 1.5], [u + 2.6, w * 1.9], [u + 3.4, 0], [u + 2.6, -w * 1.9], [u - 2, -w * 1.5], [u - 3, 0]], 1.5, 5 + z, 1 + z);
  s.plate(f, t, poly(6, w * 0.7, w * 0.7, u - L - w * 0.3, 0), 1.6, 4.6 + z, 0.5 + z);
}
/** A long round bar told in five bands of light, `w` half as thick. */
function bar(s: Smith, f: Frame, m: number, u0: number, u1: number, w: number, hi = 5, w1 = w): void {
  const y = (k: number, u: number): number => (u === u0 ? w : w1) * k, N = 5;
  for (let i = 0; i < N; i++) { const a = Math.PI * (i / N) - Math.PI / 2, b = Math.PI * ((i + 1) / N) - Math.PI / 2; s.face(m, [f.P(u0, y(Math.sin(a), u0), Math.cos(a) * w), f.P(u1, y(Math.sin(a), u1), Math.cos(a) * w1), f.P(u1, y(Math.sin(b), u1), Math.cos(b) * w1), f.P(u0, y(Math.sin(b), u0), Math.cos(b) * w)].reverse(), 0, `bar${m}${u0}`); }
  void hi;
}
/** Tongues of flame out of (u, v), torn, `R` long, leaning the way of `f`. */
function flame(s: Smith, f: Frame, u: number, v: number, R: number, ramp: Ramp7 = EMBER, z = 4): void {
  const m = s.told(ramp, true);
  for (const [k, t, zz] of [[1, 3, 0], [0.72, 4, 0.5], [0.44, 5, 1]] as const) {
    const o: P2[] = [[-0.5, 0], [-0.42, 0.42], [-0.1, 0.62], [0.2, 0.44], [0.62, 0.66], [0.4, 0.26], [0.78, 0.2], [1.15, 0.02], [0.66, -0.12], [0.86, -0.44], [0.4, -0.36], [0.1, -0.6], [-0.36, -0.44]];
    s.tone(f, m, o.map(([a, b]) => [u + a * R * k, v + b * R * k] as P2), t, z + zz);
  }
}
function crystal(s: Smith, f: Frame, u: number, v: number, L: number, w: number, ramp: Ramp7, z = 2): void {
  const m = s.told(ramp, true);
  s.tone(f, m, [[u, v + w * 0.5], [u + L * 0.3, v + w], [u + L, v], [u + L * 0.3, v + w * 0.2], [u, v + w * 0.1]], 5, z); s.tone(f, m, [[u, v + w * 0.1], [u + L * 0.3, v + w * 0.2], [u + L, v], [u + L * 0.3, v - w * 0.4], [u, v - w * 0.2]], 3, z);
  s.tone(f, m, [[u, v - w * 0.2], [u + L * 0.3, v - w * 0.4], [u + L, v], [u + L * 0.3, v - w], [u, v - w * 0.5]], 1, z);
}

// --- THE WARRIOR (x 73, 216, 358, 501; from 100 down to 400)
function axe(s: Smith): void {
  const f0 = frame(90, X(73), Y(400)), f = frame(90, X(73), Y(400) + 62, 0, 2.35), iron = s.metal(ramp7('#17152c', '#2a2842', '#44425e', '#6c6a88', '#9694ac', '#c4c2d0', '#f0ecec')), wood = s.mat(OAK), trim = s.metal(IRON), hone = s.told(LIGHT, true), cord = s.mat(CORD);
  s.stack(wood, (a, h, c) => f0.P(h, a, c), [[0, 4.6, 4], [140, 4.6, 4]], 6);
  for (const bit of [AXE_B_BIT, mirrorY(AXE_B_BIT)]) {
    s.plate(f, iron, bit, 2.1, 2.0, 0.2);
    const y = Math.sign(bit[4][1]), e: P2[] = [[36.4, 10.2], [35.2, 11.8], [32, 13.1], [27, 13.5], [22, 13.1], [18.8, 11.8], [17.6, 10.2]].map(([a, c]) => [a, c * y] as P2);
    const i: P2[] = e.map(([a, c], k) => [27 + (a - 27) * 0.94, c - y * (k === 0 || k === 6 ? 0.2 : 1.35)] as P2);
    s.tone(f, hone, [...e, ...i.reverse()], y > 0 ? 5 : 3, 1.4, 'hone');
  }
  s.plate(f, iron, [[23, 2.6], [31, 2.6], [31, -2.6], [23, -2.6]], 0.9, 3.6, 1); s.plate(f, iron, [[31, 1.7], [37, 0], [31, -1.7]], 0.5, 2.6, 1); s.plate(f, trim, [[21, 2.6], [23, 2.6], [23, -2.6], [21, -2.6]], 0.5, 3, 1);
  for (let i = 0; i < 5; i++) s.stack(cord, (a, h, c) => f0.P(h, a, c), [[3 + i * 6.4, 5.8, 5.2], [7.4 + i * 6.4, 5.8, 5.2]], 6);
  s.plate(f0, trim, poly(6, 7.6, 7.6, -4, 0), 2.4, 5, 0);
}
function greatsword(s: Smith): void {
  const { f } = way([216, 400], [216, 84]);
  blade(s, f, 44, 158, 14); hilt(s, f, 40, 11, 32, BLUE);
  s.gem(f, s.told(BLUE), poly(6, 6.4, 6.4, 41, 0), 2.4, 2, 6);
}
function maul(s: Smith): void {
  const f0 = frame(90, X(358), Y(400)), f = frame(90, X(358), Y(400) + 66, 0, 2.2), iron = s.metal(IRON), wood = s.mat(OAK), trim = s.metal(IRON), cord = s.mat(CORD);
  s.stack(wood, (a, h, c) => f0.P(h, a, c), [[0, 4.6, 4.2], [146, 4.6, 4.2]], 6);
  s.plate(f, iron, [[20.5, 9.5], [33.5, 9.5], [33.5, -9.5], [20.5, -9.5]], 2.4, 5, 0.5);
  for (const g of [1, -1]) { s.plate(f, trim, [[18.8, g * 8.2], [35.2, g * 8.2], [35.6, g * 13], [33.6, g * 14.4], [20.4, g * 14.4], [18.4, g * 13]], 1.6, 6.2, 0.6); s.plate(f, iron, [[23.6, g * 3.2], [30.4, g * 3.2], [30.4, g * 6.2], [23.6, g * 6.2]], 0.9, 6, 5); }
  s.plate(f, trim, [[34, 2.4], [38, 1.4], [38, -1.4], [34, -2.4]], 0.8, 3.4, 1);
  for (let i = 0; i < 6; i++) s.stack(cord, (a, h, c) => f0.P(h, a, c), [[2 + i * 6, 5.9, 5.4], [6 + i * 6, 5.9, 5.4]], 6);
  s.plate(f0, trim, poly(6, 7.8, 7.8, -4, 0), 2.4, 5, 0);
}
function kite(s: Smith): void {
  const f = frame(90, X(501), Y(258), 0, 2.72), iron = s.metal(MAIL), dk = s.metal(IRON);
  s.plate(f, dk, [[29, 0], [27, 6.5], [21, 11.4], [4, 12.2], [-12, 8.8], [-24, 3.6], [-30, 0], [-24, -3.6], [-12, -8.8], [4, -12.2], [21, -11.4], [27, -6.5]], 1.6, 2.4, 0);
  const L: P2[] = [[25.4, 0.4], [23.4, 5.2], [18.4, 9], [4.5, 9.5], [-11, 6.7], [-22, 2.6], [-26, 0.4]];
  s.plate(f, iron, L, 1.2, 3.6, 2.2); s.plate(f, iron, L.map(([a, b]) => [a, -b] as P2), 1.2, 3.6, 2.2);
  s.plate(f, dk, [[26.5, 1.7], [-27.5, 1.1], [-27.5, -1.1], [26.5, -1.7]], 0.6, 5, 3);
  for (const [u, v] of [[22, 8.6], [3, 10.6], [-13, 7.2], [22, -8.6], [3, -10.6], [-13, -7.2]] as P2[]) s.plate(f, dk, poly(6, 0.9, 0.9, u, v), 0.4, 4.6, 3);
}
// --- THE RANGER: one great arrow, its feathers her wind and her eye, its barbs her traps and her arrows
function arrow(s: Smith): void {
  const { f } = way([20, 233], [570, 233]), wood = s.mat(OAK), steel = s.metal(STEEL), hone = s.told(LIGHT, true), cord = s.mat(CORD), a = s.told(ramp7('#0e1c24', '#163a34', '#1e5c40', '#2e8450', '#54ac60', '#94d080', '#dcf4b8')), b = s.told(ramp7('#12243a', '#1c405a', '#2c6480', '#4c90a4', '#80bcc4', '#b8e0dc', '#f0fcf4'));
  bar(s, f, wood, 0, 226, 5);
  for (const g of [1, -1]) {
    // (each vane six cut feathers, the last torn)
    for (let i = 0; i < 6; i++) {
      const u = 6 + i * 13, h = [62, 68, 66, 58, 46, 30][i], m = g > 0 ? a : b;
      s.tone(f, m, [[u, g * 4], [u + 13, g * 4], [u + 3, g * (h - 6)], [u - 10, g * h], [u - 7, g * (h * 0.5)]], i % 2 ? 3 : 2, 1 + i * 0.1); s.tone(f, m, [[u + 8, g * 4], [u + 13, g * 4], [u + 3, g * (h - 6)], [u - 1, g * (h - 4)]], i % 2 ? 4 : 5, 1.05 + i * 0.1);
    }
    s.plate(f, steel, [[190, g * 3], [204, g * 16], [196, g * 74], [212, g * 62], [274, g * 1], [230, g * 1]], 4, 7, 1);
    s.tone(f, hone, [[196, g * 74], [212, g * 62], [274, g * 0.5], [262, g * 3], [209, g * 56]], g > 0 ? 5 : 3, 7.4);
  }
  for (const u of [88, 94, 100, 178, 184, 190]) s.stack(cord, (p, h, c) => f.P(h, p, c), [[u, 6.4, 6.4], [u + 4, 6.4, 6.4]], 6);
}
// --- THE MAGE: three staves out of her rune, fire, lightning and frost
function staves(s: Smith, y: number, end: 'fire' | 'bolt' | 'ice'): void {
  const { f, L } = way([66, y], [500, y]), wood = s.mat(STAFFWOOD), trim = s.metal(end === 'fire' ? BRONZE : end === 'bolt' ? BRASS : STEEL);
  bar(s, f, wood, 0, L - 6, 5.4, 5, 6.4);
  for (const u of [L * 0.09, L * 0.36, L * 0.68]) s.plate(f, trim, [[u, 8], [u + 6, 8], [u + 6, -8], [u, -8]], 1.8, 8.4, 2);
  for (const g of [1, -1]) s.plate(f, trim, [[L - 22, g * 5], [L - 4, g * 24], [L + 22, g * 25], [L + 32, g * 16], [L + 16, g * 18], [L, g * 14], [L - 8, g * 3]], 2.4, 6, 1);
  if (end === 'fire') flame(s, f, L + 6, 0, 25, EMBER, 9);
  if (end === 'ice') { crystal(s, f, L - 8, 0, 48, 11, ICE, 8); crystal(s, f, L - 6, 8, 28, 6, ICE, 7); crystal(s, f, L - 6, -8, 28, 6, ICE, 7); }
  if (end === 'bolt') { const m = s.told(BOLT, true); s.tone(f, m, [[L - 6, 4], [L + 12, 13], [L + 9, 3], [L + 34, 5], [L + 14, -12], [L + 17, -2]], 5, 9); s.tone(f, m, [[L - 2, 3.4], [L + 9, 9], [L + 7, 1.4], [L + 26, 3], [L + 14, -7], [L + 16, -0.4]], 6, 9.4); }
}
// --- A DEMON'S HAND: a palm at the left, three long claws to the right
function claw(s: Smith, ways: readonly (readonly P2[])[], palm: P2, hide: Ramp7, nail: Ramp7): void {
  const h = s.mat(hide, { gain: 1.6, lift: -0.12 }), n = s.told(nail, true), dk = s.told(hide);
  const f0 = frame(0, X(palm[0]), Y(palm[1]));
  s.plate(f0, h, [[-30, 24], [-16, 52], [8, 60], [30, 44], [38, 14], [38, -14], [30, -44], [8, -60], [-16, -52], [-30, -24], [-36, 0]], 8, 13, 0);
  for (const g of [1, -1]) s.plate(f0, h, [[-14, g * 6], [12, g * 6], [18, g * 26], [4, g * 42], [-14, g * 34]], 5, 19, 11);
  ways.forEach((w, k) => {
    const N = w.length - 1;
    for (let i = 0; i < N; i++) {
      const { f, L } = way(w[i], w[i + 1]), a = 19 - i * 3.2, b = 19 - (i + 1) * 3.2;
      if (i < N - 1) {
        s.plate(f, h, [[-6, a * 0.8], [4, a], [L - 4, b], [L + 4, b * 0.7], [L + 4, -b * 0.7], [L - 4, -b], [4, -a], [-6, -a * 0.8]], 6, 14 - i * 1.5 + k * 0.1, 0);
        s.plate(f, h, [[L * 0.2, a * 0.5], [L * 0.8, b * 0.5], [L * 0.8, -b * 0.36], [L * 0.2, -a * 0.36]], 3, 18 - i * 1.5, 12 - i * 1.5);
        s.plate(f, h, poly(6, 9, a * 0.8, 0, 0), 4, 19 - i * 1.5, 10 - i * 1.5);
      } else {
        // (the nail: long, lit along its back, hooked)
        s.tone(f, n, [[-4, a * 0.72], [L * 0.5, a * 0.9], [L + 20, -a * 0.5], [L * 0.5, a * 0.36], [-4, a * 0.2]], 5, 16); s.tone(f, n, [[-4, a * 0.2], [L * 0.5, a * 0.36], [L + 20, -a * 0.5], [L * 0.5, -a * 0.2], [-4, -a * 0.3]], 3, 16);
        s.tone(f, dk, [[-4, -a * 0.3], [L * 0.5, -a * 0.2], [L + 20, -a * 0.5], [L * 0.4, -a * 0.62], [-4, -a * 0.7]], 4, 16);
      }
    }
  });
}
// --- THE TINKERER'S GEAR
function gear(s: Smith): void {
  const f = frame(0, X(332), Y(219)), brass = s.metal(BRASS), iron = s.metal(IRON), N = 12, R = 88;
  const o: P2[] = [];
  for (let i = 0; i < N; i++) for (const [a, r] of [[-0.3, R], [-0.22, R + 14], [0.22, R + 14], [0.3, R]] as const) { const t = ((i + a) / N) * Math.PI * 2; o.push([Math.cos(t) * r, Math.sin(t) * r]); }
  // (the rim in pieces, so that it stays open inside)
  const inn = R - 22;
  for (let i = 0; i < N * 4; i++) { const p = o[i], q = o[(i + 1) % (N * 4)], a = Math.atan2(p[1], p[0]), b = Math.atan2(q[1], q[0]); s.plate(f, brass, [p, q, [Math.cos(b) * inn, Math.sin(b) * inn], [Math.cos(a) * inn, Math.sin(a) * inn]], 0, 6, 6); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, b = ((i + 1) / 24) * Math.PI * 2, r = inn + 7, q = inn; s.face(brass, [f.P(Math.cos(a) * r, Math.sin(a) * r, 6.2), f.P(Math.cos(b) * r, Math.sin(b) * r, 6.2), f.P(Math.cos(b) * q, Math.sin(b) * q, 1), f.P(Math.cos(a) * q, Math.sin(a) * q, 1)], 0, 'lip'); const r2 = R - 3, q2 = R + 0.5; s.face(brass, [f.P(Math.cos(a) * q2, Math.sin(a) * q2, 6.3), f.P(Math.cos(b) * q2, Math.sin(b) * q2, 6.3), f.P(Math.cos(b) * r2, Math.sin(b) * r2, 9), f.P(Math.cos(a) * r2, Math.sin(a) * r2, 9)], 0, 'ridge'); }
  for (let i = 0; i < 6; i++) { const g = frame(i * 60 + 30, X(332), Y(219)); s.plate(g, iron, [[14, 7], [inn + 3, 5], [inn + 3, -5], [14, -7]], 2.4, 5, 0); }
  s.plate(f, brass, poly(12, 27, 27), 5, 11, 0); s.plate(f, iron, poly(8, 17, 17, 0, 0, 22), 3, 13, 10);
  for (let i = 0; i < 6; i++) { const t = (i * 60 * Math.PI) / 180; s.plate(f, iron, poly(6, 3.4, 3.4, Math.cos(t) * (inn + 12), Math.sin(t) * (inn + 12)), 1.2, 9, 6); }
}
// --- THE BRAWLER: his fist in its wraps, his boot, his shin's iron
function fist(s: Smith): void {
  const f = frame(90, X(103), Y(400)), skin = s.mat(FLESH, { gain: 1.6 }), wrap = s.mat(LINEN), green = s.told(VENOM, true);
  s.plate(f, wrap, [[0, 22], [70, 30], [88, 26], [88, -26], [70, -30], [0, -22]], 8, 13, 0);
  for (let i = 0; i < 6; i++) s.plate(f, wrap, [[6 + i * 12, 25 + i], [14 + i * 12, 26 + i], [20 + i * 12, -26 - i], [11 + i * 12, -25 - i]], 1.6, 15.5, 12);
  s.plate(f, skin, [[84, 30], [100, 38], [138, 38], [150, 28], [150, -30], [138, -38], [100, -36], [84, -28]], 9, 16, 0);
  for (let i = 0; i < 4; i++) s.plate(f, skin, [[112, 35 - i * 17], [146, 35 - i * 17], [153, 31 - i * 17], [153, 24 - i * 17], [146, 20 - i * 17], [112, 20 - i * 17]], 4.5, 23, 13);
  s.plate(f, skin, [[92, 34], [112, 44], [122, 30], [120, -8], [106, -10], [98, 8]], 5, 26, 14); s.plate(f, wrap, [[100, 38], [111, 38], [111, -36], [100, -36]], 2, 21, 14);
  s.tone(f, green, [[2, 23], [9, 24], [9, -24], [2, -23]], 3, 16);
}
function boot(s: Smith): void {
  const f = frame(90, X(290), Y(398)), hide = s.mat(LEATHER, { gain: 1.6 }), sole = s.mat(DARKHIDE), band = s.mat(RED), w = s.told(LIGHT, true);
  s.plate(f, hide, [[14, 25], [54, 24], [150, 32], [158, 26], [158, -26], [150, -30], [62, -22], [44, -44], [26, -56], [14, -56]], 9, 14, 0);
  s.plate(f, sole, [[0, 27], [15, 27], [15, -60], [4, -62], [0, -52]], 3, 16, 0); s.plate(f, sole, [[0, 27], [10, 27], [10, 8], [0, 8]], 2, 18, 12);
  for (const u of [58, 84, 110]) s.plate(f, band, [[u, 29], [u + 9, 30], [u + 9, -26], [u, -25]], 2, 18, 12);
  s.plate(f, hide, [[140, 34], [160, 34], [160, -32], [140, -32]], 4, 18, 12);
  // (the leap: three torn wings of air behind the heel)
  for (let i = 0; i < 3; i++) s.tone(f, w, [[30 + i * 18, 28], [40 + i * 18, 28], [28 + i * 16, 62 - i * 9], [26 + i * 17, 44]], 4 - i % 2, 2);
}
function greave(s: Smith): void {
  const f = frame(90, X(474), Y(400)), iron = s.metal(BRONZE), wrap = s.mat(LINEN), sole = s.mat(DARKHIDE), hot = s.told(EMBER, true);
  s.plate(f, wrap, [[8, 20], [150, 27], [150, -27], [8, -20]], 8, 11, 0);
  s.plate(f, iron, [[24, 24], [60, 30], [120, 34], [142, 26], [152, 0], [142, -26], [120, -34], [60, -30], [24, -24], [16, 0]], 8, 19, 4);
  s.plate(f, iron, [[20, 5], [146, 6], [146, -6], [20, -5]], 3, 25, 18); s.plate(f, iron, poly(8, 22, 26, 146, 0), 7, 26, 12);
  for (const u of [40, 104]) s.plate(f, s.mat(LEATHER), [[u, 32], [u + 8, 33], [u + 8, -33], [u, -32]], 1.8, 23, 16);
  s.plate(f, sole, [[0, 24], [14, 24], [14, -44], [6, -52], [0, -46]], 4, 15, 0);
  void hot;
}
// --- THE NECROMANCER: a bone, a stitched arm, her scythe, out of one grave
function thighbone(s: Smith): void {
  const { f, L } = way([222, 318], [38, 152]), b = s.mat(BONE, { gain: 1.6 });
  s.plate(f, b, [[-4, 9], [24, 10], [L * 0.5, 8.4], [L - 18, 11], [L - 2, 15], [L - 2, -15], [L - 18, -11], [L * 0.5, -8.4], [24, -10], [-4, -9]], 5, 11, 0);
  for (const [u, k] of [[-4, 1], [L + 2, 1.35]] as const) for (const g of [1, -1]) s.plate(f, b, poly(8, 13 * k, 13 * k, u, g * 11 * k), 5 * k, 14, 0);
  const dk = s.told(BONE); for (const u of [40, 62, 88]) s.tone(f, dk, [[u, 3], [u + 15, 5], [u + 17, 3.6], [u + 4, 1]], 1, 11.4);
}
function stitched(s: Smith): void {
  const { f, L } = way([287, 296], [287, 22]), a = s.mat(FLESH, { gain: 1.55 }), b = s.mat(ramp7('#1c1c30', '#2c3048', '#444c62', '#66707e', '#8c989a', '#b4c0b8', '#e4ecdc'), { gain: 1.5 }), th = s.told(INK);
  s.plate(f, a, [[0, 21], [36, 27], [56, 22], [56, -22], [36, -27], [0, -21]], 8, 13, 0); s.plate(f, b, [[54, 23], [82, 21], [92, 18], [92, -18], [82, -21], [54, -23]], 7, 12, 0);
  s.plate(f, a, [[90, 24], [104, 34], [122, 32], [122, -32], [104, -34], [90, -24]], 8, 15, 0);
  for (let i = 0; i < 4; i++) s.plate(f, i === 1 ? b : a, [[116, 33 - i * 16.6], [L + [2, 9, 6, -4][i], 30 - i * 16.6], [L + [6, 14, 11, 1][i], 25 - i * 16.6], [L + [0, 8, 5, -6][i], 19 - i * 16.6], [116, 18 - i * 16.6]], 5, 17, 2);
  s.plate(f, b, [[84, -20], [100, -46], [114, -50], [116, -42], [104, -28]], 5, 19, 4);
  for (const u of [55, 91]) { s.tone(f, th, [[u - 1.2, 23], [u + 1.2, 23], [u + 1.2, -23], [u - 1.2, -23]], 0, 16.5); for (let i = -4; i <= 4; i++) s.tone(f, th, [[u - 7, i * 5 + 1], [u + 7, i * 5 + 2.4], [u + 7, i * 5 + 0.4], [u - 7, i * 5 - 1]], 0, 16.6); }
}
function scythe(s: Smith): void {
  const { f, L } = way([342, 324], [540, 146]), wood = s.mat(STAFFWOOD), bone = s.mat(BONE), steel = s.told(STEEL), hone = s.told(LIGHT, true);
  bar(s, f, wood, -6, L + 6, 5.6);
  for (const u of [10, 40, 74, 104]) s.plate(f, bone, [[u, 8], [u + 6, 8], [u + 6, -8], [u, -8]], 1.8, 9, 3);
  const N = 9, at = (t: number): P2 => [L + 8 - 118 * t * t * 0.86, 8 + 80 * Math.sin(t * 1.62)], w = (t: number): number => 17 * Math.pow(1 - t, 0.72) + 0.6;
  for (let i = 0; i < N; i++) {
    const [a, b] = [at(i / N), at((i + 1) / N)], [p, q] = [w(i / N), w((i + 1) / N)], n = (t: number): P2 => { const x = at(t + 0.02), y = at(t - 0.02), l = Math.hypot(x[0] - y[0], x[1] - y[1]); return [-(x[1] - y[1]) / l, (x[0] - y[0]) / l]; }, m = n(i / N), o = n((i + 1) / N);
    const row = (k0: number, k1: number, t: number, mm: number): void => s.tone(f, mm, [[a[0] + m[0] * p * k0, a[1] + m[1] * p * k0], [b[0] + o[0] * q * k0, b[1] + o[1] * q * k0], [b[0] + o[0] * q * k1, b[1] + o[1] * q * k1], [a[0] + m[0] * p * k1, a[1] + m[1] * p * k1]], t, 6, 'edge');
    row(1, 0.5, 5, hone); row(0.5, -0.3, 4, steel); row(-0.3, -1, 2, steel);
  }
  s.plate(f, bone, poly(8, 14, 14, L + 4, -4), 5, 14, 2);
}
// --- THE ASSASSIN: venom, shadow, and the knife that comes back
function knife(s: Smith, y: number, kind: 'venom' | 'shadow' | 'knives'): void {
  const { f, L } = way([92, y], [560, y]), R = kind === 'venom' ? VENOM : kind === 'shadow' ? SHADE : LIGHT;
  blade(s, f, 34, L, kind === 'shadow' ? 21 : 18, R); hilt(s, f, 32, 13, 34, kind === 'venom' ? PEAT : kind === 'shadow' ? DARKHIDE : LEATHER, kind === 'knives' ? BRASS : IRON);
  const m = s.told(R, true);
  if (kind === 'venom') for (const [u, l] of [[70, 15], [104, 24], [150, 13], [186, 19]] as const) s.tone(f, m, [[u - 5, -16], [u + 5, -16], [u + 3, -18 - l * 0.7], [u, -18 - l], [u - 3, -18 - l * 0.7]], 4, 1.4);
  if (kind === 'shadow') for (let i = 0; i < 5; i++) s.tone(f, m, [[50 + i * 34, 20], [66 + i * 34, 20], [40 + i * 34, 34 + (i % 2) * 6]], 2 + (i % 2), 0.2);
  if (kind === 'knives') s.plate(f, s.metal(BRASS), poly(8, 13, 13, -14, 0), 3, 4, 0);
}
// --- THE CANNONEER: a gun of powder, a gun of iron, a gun of shot; their mouths to the left
function gun(s: Smith, y: number, kind: 'powder' | 'iron' | 'shot'): void {
  const { f, L } = way([500, y], [44, y]), body = s.metal(kind === 'powder' ? BRONZE : kind === 'iron' ? IRON : STEEL), band = s.metal(kind === 'iron' ? STEEL : BRASS), wood = s.mat(OAK), dk = s.told(INK), hot = s.told(EMBER, true);
  s.plate(f, wood, [[10, -14], [L * 0.62, -16], [L * 0.62, -31], [30, -34], [10, -26]], 4, 9, -4);
  bar(s, f, body, 0, L - 14, 25, 5, 18); s.plate(f, body, poly(8, 15, 15, -8, 0), 5, 20, 2); s.plate(f, band, poly(6, 7, 7, -24, 0), 2.4, 16, 4);
  for (const u of [6, L * 0.3, L * 0.6]) s.stack(band, (p, h, c) => f.P(h, p, c), [[u, 28 - (u / L) * 7, 27 - (u / L) * 7], [u + 10, 28 - (u / L) * 7, 27 - (u / L) * 7]], 10);
  s.stack(band, (p, h, c) => f.P(h, p, c), [[L - 24, 20, 20], [L - 12, 26, 26], [L - 4, 26, 26]], 10); s.tone(f, dk, [[L - 4, 19], [L + 3, 13], [L + 5, 0], [L + 3, -13], [L - 4, -19]], 0, 27);
  if (kind === 'powder') { s.plate(f, wood, [[20, 22], [24, 33], [30, 33], [30, 22]], 1, 26, 18); flame(s, frame(90, X(500) - 26, Y(y)), 38, 0, 11, EMBER, 28); }
  if (kind === 'shot') for (const [u, v] of [[L + 20, 4], [L + 34, 14], [L + 36, -8]] as const) s.plate(f, s.metal(IRON), poly(8, 7, 7, u - 14, v), 2.6, 8, 0);
  void hot;
}
// --- THE GLADIATOR: his shield, his sword, his two swords
function roundshield(s: Smith): void {
  const f = frame(20, X(140), Y(158), 0, 0.88), rim = s.metal(BRASS), red = s.mat(RED, { gain: 1.5 }), iron = s.metal(BRONZE);
  s.plate(f, rim, poly(20, 74, 74), 7, 9, 0); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = ((i + 1) / 12) * Math.PI * 2, R = 63; s.face(i % 2 ? red : iron, [f.P(Math.cos(a) * R, Math.sin(a) * R, 10), f.P(Math.cos(b) * R, Math.sin(b) * R, 10), f.P(Math.cos(b) * 20, Math.sin(b) * 20, 20), f.P(Math.cos(a) * 20, Math.sin(a) * 20, 20)], 0, `s${i}`); }
  s.plate(f, rim, poly(12, 24, 24), 8, 30, 18); for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2; s.plate(f, iron, poly(6, 3, 3, Math.cos(t) * 68.5, Math.sin(t) * 68.5), 1, 12, 8); }
}
function onesword(s: Smith): void { const { f, L } = way([287, 120], [287, 434]); blade(s, f, 40, L, 15); hilt(s, f, 38, 12, 34, RED, BRASS); }
function twoswords(s: Smith): void {
  for (const [a, b, z] of [[[362, 112], [548, 304], 0], [[540, 58], [382, 250], 14]] as [P2, P2, number][]) { const { f, L } = way(a, b, z); blade(s, f, 26, L, 11); hilt(s, f, 24, 8.4, 24, WINE, BRASS); }
}
// --- THE CLERIC: her haft and its chain; an iron of embers, of frost, of storm
function haft(s: Smith): void {
  const { f, L } = way([14, 219], [176, 219]), wood = s.mat(OAK), iron = s.metal(IRON), cord = s.mat(CORD);
  bar(s, f, wood, 0, L, 8); s.plate(f, iron, poly(6, 12, 12, 0, 0), 4, 12, 0); s.plate(f, iron, [[L - 14, 13], [L, 15], [L + 8, 0], [L, -15], [L - 14, -13]], 4, 14, 1);
  for (let i = 0; i < 6; i++) s.stack(cord, (p, h, c) => f.P(h, p, c), [[12 + i * 7, 9.6, 9.6], [16 + i * 7, 9.6, 9.6]], 6);
  const link = (p: P2, q: P2, n: number): void => { const w = way(p, q), step = w.L / n; for (let i = 0; i < n; i++) { const u = i * step; if (i % 2) s.plate(w.f, iron, [[u - 1, 2.4], [u + step + 1, 2.4], [u + step + 1, -2.4], [u - 1, -2.4]], 0.8, 7, 2); else for (const g of [1, -1]) s.plate(w.f, iron, [[u, g * 3], [u + step, g * 3], [u + step - 2, g * 7], [u + 2, g * 7]], 1.2, 5, 0); } };
  link([180, 206], [372, 52], 16); link([186, 219], [508, 219], 20); link([180, 232], [372, 386], 16);
}
function iron(s: Smith, x: number, y: number, kind: 'ember' | 'frost' | 'storm'): void {
  const f = frame(kind === 'frost' ? 0 : kind === 'ember' ? 38 : -38, X(x), Y(y)), m = s.metal(kind === 'frost' ? STEEL : IRON), R = 21, sp = kind === 'ember' ? s.metal(BRONZE) : kind === 'frost' ? s.told(ICE, true) : s.metal(BRASS);
  for (let i = 0; i < 8; i++) { const g = frame(i * 45 + 22 + (kind === 'frost' ? 0 : 38), X(x), Y(y)); if (kind === 'frost') crystal(s, g, R - 6, 0, 19, 7, ICE, 1); else s.plate(g, sp, [[R - 6, 7], [R + 15, 0], [R - 6, -7]], 2, 6, 0); }
  s.plate(f, m, poly(10, R + 2, R + 2), 9, 18, 0); s.plate(f, m, poly(8, 9, 9, -3, 4), 4, 24, 17);
  if (kind === 'ember') { flame(s, frame(70, X(x), Y(y)), 26, 4, 15, EMBER, 12); flame(s, frame(20, X(x), Y(y)), 26, -6, 11, EMBER, 12); }
  if (kind === 'storm') { const b = s.told(BOLT, true); for (const a of [20, 140, 262]) { const g = frame(a, X(x), Y(y)); s.tone(g, b, [[20, 3], [32, 8], [30, 1], [48, 3], [34, -7], [35, -1]], 5, 20); } }
}
// --- THE GUNSLINGER: the cylinder with its six, and three barrels
function cylinder(s: Smith): void {
  const f = frame(0, X(488), Y(219)), m = s.metal(STEEL), br = s.metal(BRASS), dk = s.told(INK), l = s.told(LIGHT, true);
  s.plate(f, m, poly(12, 46, 46), 8, 18, 0); for (let i = 0; i < 6; i++) { const t = (i * 60 * Math.PI) / 180, x = Math.cos(t) * 28, y = Math.sin(t) * 28; s.plate(f, br, poly(8, 11, 11, x, y), 2, 20, 17); s.tone(f, dk, poly(8, 8, 8, x, y), 0, 20.4); s.tone(f, l, poly(6, 4.6, 4.6, x, y), 4, 20.6); }
  s.plate(f, br, poly(8, 10, 10), 3, 23, 17);
  const g = frame(-72, X(520), Y(262)); s.plate(g, s.mat(OAK), [[0, 17], [40, 14], [56, 18], [60, 0], [56, -14], [36, -12], [0, -15]], 6, 13, -4);
}
function barrel(s: Smith, a: P2, b: P2, w: number, glow: Ramp7): void {
  const { f, L } = way(a, b), m = s.metal(STEEL), br = s.metal(BRASS), g = s.told(glow, true), dk = s.told(INK);
  bar(s, f, m, 0, L, w, 5, w * 0.86);
  for (const u of [L * 0.06, L * 0.5, L - 14]) s.stack(br, (p, h, c) => f.P(h, p, c), [[u, w * 1.24, w * 1.2], [u + 8, w * 1.24, w * 1.2]], 8);
  s.tone(f, dk, [[L, w * 0.8], [L + 5, w * 0.5], [L + 6, 0], [L + 5, -w * 0.5], [L, -w * 0.8]], 0, w + 2); for (let i = 0; i < 3; i++) s.tone(f, g, [[L + 9 + i * 7, 5 - i], [L + 16 + i * 7, 0], [L + 9 + i * 7, -5 + i]], 5 - i, w);
}

export interface TreeThing { path: string; build: (s: Smith) => void }
export const TREES: Record<string, TreeThing[]> = {
  warrior: [{ path: 'axe', build: axe }, { path: 'gsword', build: greatsword }, { path: 'hammer', build: maul }, { path: 'iron', build: kite }],
  ranger: [{ path: '', build: arrow }],
  mage: [{ path: 'fire', build: (s) => staves(s, 82, 'fire') }, { path: 'lightning', build: (s) => staves(s, 214, 'bolt') }, { path: 'frost', build: (s) => staves(s, 345, 'ice') }],
  demon: [{ path: '', build: (s) => claw(s, [[[70, 180], [154, 133], [275, 111], [396, 98], [521, 98]], [[84, 219], [178, 219], [294, 227], [410, 231], [536, 231]], [[70, 258], [154, 304], [275, 326], [396, 339], [521, 339]]], [52, 219], HIDE, LIGHT) }],
  tinkerer: [{ path: '', build: gear }],
  brawler: [{ path: 'punch', build: fist }, { path: 'jump', build: boot }, { path: 'kick', build: greave }],
  necromancer: [{ path: 'bones', build: thighbone }, { path: 'flesh', build: stitched }, { path: 'souls', build: scythe }],
  assassin: [{ path: 'venom', build: (s) => knife(s, 44, 'venom') }, { path: 'shadow', build: (s) => knife(s, 196, 'shadow') }, { path: 'knives', build: (s) => knife(s, 344, 'knives') }],
  cannoneer: [{ path: 'powder', build: (s) => gun(s, 44, 'powder') }, { path: 'iron', build: (s) => gun(s, 194, 'iron') }, { path: 'shot', build: (s) => gun(s, 344, 'shot') }],
  gladiator: [{ path: 'shield', build: roundshield }, { path: 'one', build: onesword }, { path: 'twin', build: twoswords }],
  cleric: [{ path: '', build: haft }, { path: 'ember', build: (s) => iron(s, 388, 58, 'ember') }, { path: 'frost', build: (s) => iron(s, 520, 219, 'frost') }, { path: 'storm', build: (s) => iron(s, 388, 380, 'storm') }],
  spellslinger: [{ path: 'rico', build: (s) => barrel(s, [450, 186], [196, 42], 13, LIGHT) }, { path: 'dead', build: (s) => barrel(s, [440, 219], [54, 219], 16, GOLDEN) }, { path: 'hexes', build: (s) => barrel(s, [450, 252], [196, 396], 13, SHADE) }, { path: '', build: cylinder }],
  warlock: [{ path: '', build: (s) => claw(s, [[[74, 180], [118, 168], [226, 110], [320, 131], [419, 89], [527, 75]], [[90, 228], [217, 228], [320, 228], [423, 228], [520, 228]], [[74, 270], [118, 288], [226, 340], [320, 325], [419, 367], [527, 380]]], [52, 228], EMBERHIDE, EMBER) }],
};
const GOLDEN = AMBER;
/** One thing on its whole ground (SIZE square, half the page's dots). */
export function paintTree(t: TreeThing): Px {
  const s = new Smith();
  t.build(s);
  return paintLike(s, bench(1, SIZE / 2, SIZE / 2, SIZE), SIZE);
}
void [inset, CORD, BLUE];
