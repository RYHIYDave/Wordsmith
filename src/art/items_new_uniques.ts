// THE UNIQUES OF THE ASSASSIN, THE SPELLSLINGER AND THE CLERIC AS THINGS IN THE BAG (godot/scripts/heroes/new_uniques.gd; baked by tools/new_uniques_icons.ts):
// the same bench, light and tones as every other thing there (items_anew.ts). Each is one clear thing; what glows is cyan.
import { frame, poly, ramp7, RIMS, V } from './items_bench';
import type { Frame, P2, Ramp7, Smith, Thing } from './items_bench';
import { BONE, BRASS, BRONZE, CORD, DARKHIDE, GARNET, INK, IRON, LEATHER, LIGHT, LINING, OAK, STEEL, STRAP } from './items_inks';

const NIGHT = ramp7('#06051a', '#0e0c2a', '#1a173f', '#2c2858', '#48437e', '#7c78b4', '#cfd0f4');
const JADE = ramp7('#062430', '#0a4040', '#0f6450', '#1d9466', '#48c486', '#98eab4', '#ecfff0');
const CLOAK = ramp7('#0a0c24', '#101a38', '#182c4a', '#23425e', '#3a6076', '#62909c', '#a8ccd0');
const SILVER = ramp7('#1a1640', '#34306a', '#5a5896', '#8c8cc0', '#bcc0e2', '#e6eafa', '#ffffff');
const COAT = ramp7('#1a0c1e', '#36182a', '#5a2c2e', '#824a34', '#a86c44', '#d09a66', '#f0cc98');
const PALE = ramp7('#2a1e46', '#4a3a68', '#7a6688', '#ac9a9e', '#d6cab4', '#f4ecd0', '#fffef0');
const D2 = 180 / Math.PI;
const flip = (p: readonly P2[], g = -1): P2[] => p.map(([u, v]) => [u, v * g] as P2);

/** A blade along its frame, lit edge and dark: `up` its upper outline from guard to point, `dn` its lower. */
function blade(s: Smith, f: Frame, up: P2[], dn: P2[], mid: P2[], ramp: Ramp7, tones: readonly [number, number, number] = [5, 2, 6], z = 0.6): void {
  const m = s.told(ramp);
  s.tone(f, m, [...up, ...[...mid].reverse()], tones[0], z, 'blade');
  s.tone(f, m, [...mid, ...[...dn].reverse()], tones[1], z, 'blade');
  // (its ground edge)
  const e = up.map(([u, v], i) => [u - (i === up.length - 1 ? 1.4 : 0), v - (i === up.length - 1 ? 0 : 0.9)] as P2);
  s.tone(f, m, [...up, ...e.reverse()], tones[2], z + 0.1, 'blade');
}
const grip = (s: Smith, f: Frame, u0: number, u1: number, r: number, ramp: Ramp7): void => {
  const g = s.b.stuff({ ramp, takes: 0, seam: 0.5, paint: (u, _v, t) => (Math.floor(u * 4) % 2 ? 2 : 4) - t });
  s.stack(g, (a, h, c) => f.P(h, a, c), [[u0, r, r * 0.9], [u1, r * 1.1, r]], 6);
};

// --- THE ASSASSIN'S

/** PATIENCE: a long blade of black glass; its guard is an eye, half shut, that looks out. */
function patience(s: Smith): void {
  const f = frame(47, -7, -7.6), metal = s.metal(SILVER, { gain: 1.6 }), lid = s.metal(NIGHT, { gain: 2.1 });
  blade(s, f, [[6, 3.2], [18, 3.6], [31, 0]], [[6, -3.2], [18, -3.4], [31, 0]], [[6, 0], [18, 0.2], [31, 0]], NIGHT, [4, 1, 6]);
  s.tone(f, s.told(LIGHT, true), [[9, 0.4], [22, 0.6], [26, 0.1], [22, -0.3], [9, -0.4]], 3, 1.1, 'vein');
  grip(s, f, -10, 1, 1.9, NIGHT);
  s.plate(f, metal, poly(6, 2.7, 2.7, -11.4, 0), 1, 3, 0);
  // the eye: its two lids, the ball between, the slit
  s.plate(f, metal, [[1, 10.6], [5, 7.4], [7.8, 0], [5, -7.4], [1, -10.6], [-1.6, -5], [-2.6, 0], [-1.6, 5]], 1.4, 3, 0);
  s.tone(f, s.told(LIGHT, true), [[1.4, 6.8], [3.6, 3.6], [4.2, 0], [3.6, -3.6], [1.4, -6.8], [0.6, 0]], 4, 3.4, 'iris');
  s.tone(f, s.told(INK), [[3.8, 1.3], [3.8, -1.3], [0.8, -0.9], [0.8, 0.9]], 0, 3.6, 'slit');
  s.plate(f, lid, [[1.2, 9], [-1, 4.6], [-1.8, 0], [-1, -4.6], [1.2, -9], [1.6, -4], [1.9, 0], [1.6, 4]], 0.5, 4.4, 3);
}

/** EMPTY CLOAK: a dagger with a hood for a guard, dark within, its cloth hanging torn from the hilt. */
function emptycloak(s: Smith): void {
  const f = frame(50, -4, -3.6), cloth = s.mat(CLOAK, { gain: 1.7, lift: -0.05 }), dark = s.told(INK);
  blade(s, f, [[7, 3], [17, 3.1], [27, 0]], [[7, -3], [17, -3], [27, 0]], [[7, 0], [17, 0.1], [27, 0]], STEEL, [5, 2, 6]);
  grip(s, f, -9, 1, 1.8, DARKHIDE);
  s.plate(f, s.metal(JADE), poly(6, 2.4, 2.4, -10.4, 0), 0.9, 3, 0);
  const g = frame(0, -4, -3.6);
  // (the cloth, hanging from the hood in three torn tails)
  s.plate(g, cloth, [[-7, 3], [7, 2], [12, -6], [11, -15], [8.4, -10.4], [6, -18], [2.4, -11.4], [-2, -19.4], [-4.4, -11.6], [-9.4, -16], [-9.6, -6]], 1.4, 5, 1, -0.05);
  for (const x of [-4.8, 1.4, 6.6]) s.tone(g, s.told(CLOAK), [[x, 0], [x + 1.2, 0], [x + 1.6, -11], [x + 0.6, -11]], 1, 5.3, 'fold');
  // (the hood)
  s.plate(g, cloth, [[-9, 1], [-8.6, 7], [-4.6, 12], [1, 14.6], [3, 11.4], [7.6, 8], [9, 1.6], [5, -3.4], [0, -5.4], [-5.4, -3.4]], 2.4, 8.6, 3, 0.06);
  s.tone(g, dark, [[-5, 1.4], [-4.4, 6], [-1, 9], [3.4, 6.8], [5.4, 1.4], [3, -2], [0, -3.2], [-3.4, -2]], 0, 9, 'dark');
  s.tone(g, s.told(LIGHT, true), [[-6.4, 1.4], [-5.6, 7], [-1.2, 10.4], [-1, 9.4], [-4.6, 6.2], [-5.2, 1.4]], 2, 9.1, 'edge');
}

/** SLOW KNIFE: a broad flaying blade, hooked at its point and hollowed along its belly; what it drew runs off it in three drops. */
function slowknife(s: Smith): void {
  const f = frame(36, -8, -5), blood = s.told(GARNET);
  blade(s, f, [[4, 2], [12, 4.4], [20, 7], [26, 10.4], [31, 16]], [[4, -3], [10, -5.4], [18, -4.8], [26, 0], [31, 16]], [[4, -0.6], [12, 0], [20, 1.8], [26.4, 6], [31, 16]], STEEL, [4, 2, 6]);
  s.tone(f, blood, [[7, -4.6], [10, -5.4], [18, -4.8], [26, 0], [24, 0.6], [17, -2.6], [10, -3]], 3, 1.2, 'wet');
  for (const [u, v] of [[9, -2.8], [13.6, -2], [18.2, -0.8]]) s.tone(f, s.told(INK), poly(6, 1.1, 1.1, u, v + 2.6), 0, 1.3, 'hole');
  const g = frame(0);
  for (const [x, y, r] of [[3.4, -5, 1.7], [9.4, -2.4, 2.1], [14.4, 1, 1.5]] as const) { s.tone(g, blood, [[x, y + r * 2.4], [x + r, y], [x + r * 0.6, y - r], [x - r * 0.6, y - r], [x - r, y]], 3, 3, 'drop'); s.tone(g, blood, [[x - r * 0.1, y + r], [x - r * 0.6, y], [x - r * 0.1, y - 0.4]], 5, 3.1, 'drop'); }
  grip(s, f, -10, 2, 2.1, CORD);
  s.plate(f, s.metal(BRONZE), [[1, 4], [4.6, 3], [4.6, -4.6], [2, -6], [0.6, -2]], 1, 3, 0);
  s.plate(f, s.metal(BRONZE), [[-9, 2.6], [-13, 3.6], [-14, 0], [-12, -3.4], [-9, -2.4]], 1, 3, 0);
}

/** NINE SHEATHS: a knife belt of leather rolled up and tied with one cord, nine handles out of it in one row; the eighth is half drawn. */
function ninesheaths(s: Smith): void {
  const hide = s.mat(LEATHER, { gain: 1.5 }), dark = s.told(INK), cord = s.mat(CORD, { gain: 1.9, lift: 0.04 }), f = frame(-14, 0, -4), pale = s.told(LEATHER), lit = s.told(LIGHT, true), cap = s.metal(SILVER);
  // the nine handles in a row, dark between them, all of one length but the one half drawn
  s.tone(f, dark, [[-17.6, 2], [-17.6, 9.4], [16.4, 9.4], [16.4, 2]], 0, -1, 'gap');
  for (let i = 0; i < 9; i++) {
    const x = -16 + i * 4.1, up = i === 7 ? 5 : 0, m = s.told(i % 2 ? DARKHIDE : OAK);
    if (up) { s.tone(f, lit, [[x - 1.3, 3], [x - 1.3, 9], [x + 1.3, 9], [x + 1.3, 3]], 4, 1, 'edge'); s.plate(f, cap, [[x - 2, 7.4], [x - 2, 9], [x + 2, 9], [x + 2, 7.4]], 0.3, 3, 0); }
    s.tone(f, m, [[x - 1.3, 3 + up], [x - 1.3, 13.6 + up], [x + 1.3, 13.6 + up], [x + 1.3, 3 + up]], i % 2 ? 3 : 4, up ? 1.5 : 1, 'grip'); s.tone(f, m, [[x + 0.3, 3 + up], [x + 0.3, 13.6 + up], [x + 1.3, 13.6 + up], [x + 1.3, 3 + up]], 2, up ? 1.6 : 1.1, 'grip');
    s.plate(f, cap, [[x - 1.5, 13 + up], [x - 1.5, 15.4 + up], [x + 1.5, 15.4 + up], [x + 1.5, 13 + up]], 0.4, 2.8, 0);
  }
  // the roll: a long round of leather, its rolled end toward us at the right
  s.stack(hide, (a, h, c) => f.P(h, a, c), [[-19, 5.6, 5.4, -1], [-17.6, 6.4, 6.2, -1], [17, 6.4, 6.2, -1], [18, 6, 6, -1]], 10);
  const e = frame(-14, 18 * Math.cos(-14 / D2) - 0.3, -4 + 18 * Math.sin(-14 / D2) - 1, 9);
  s.tone(e, pale, poly(12, 3.4, 6.2), 4, 0, 'end'); s.tone(e, dark, poly(12, 2.4, 4.6), 1, 0.1, 'end'); s.tone(e, pale, poly(10, 1.5, 3), 4, 0.2, 'end');
  // the cord: twice round side by side, one flat knot, both ends hanging together
  for (const x of [-6.6, -4.2]) s.plate(f, cord, [[x - 1.1, 6], [x + 1.1, 6], [x + 1.1, -7], [x - 1.1, -7]], 0.3, 9.8, 8, x < -5 ? 0.06 : -0.1);
  s.plate(f, cord, [[-7.8, 0.4], [-3, 0.4], [-3, -2.4], [-7.8, -2.4]], 0.5, 12, 9.4, 0.08);
  s.plate(f, cord, [[-3.6, -2], [-0.6, -8], [-0.2, -13.6], [2.2, -13.2], [1.6, -7.4], [-1.6, -1.2]], 0.3, 11, 9.4);
}

/** SHEARS: two daggers turned on one rivet, open, rings for the fingers. */
function shears(s: Smith): void {
  for (const g of [1, -1] as const) {
    const f = frame(90 - g * 21, 0, -3.4, g > 0 ? 2 : 0);
    const up: P2[] = [[-1, 2.8], [10, 3.4], [23, 0.2]], dn: P2[] = [[-1, -2.4], [10, -1.6], [23, 0.2]], mid: P2[] = [[-1, 0.4], [10, 0.9], [23, 0.2]];
    if (g > 0) blade(s, f, up, dn, mid, STEEL, [5, 3, 6], 1); else blade(s, f, flip(dn), flip(up), flip(mid), STEEL, [4, 2, 5], 1);
    const arm = s.metal(NIGHT, { gain: 2.1 });
    s.plate(f, arm, [[1, 2.4], [1, -2.4], [-4, -2.2], [-4, 2.2]], 0.7, 2.6, 0);
    // (a dagger's own grip, bowed out for the hand, a hook at its end)
    const w = (v: number): number => v * g, G: P2[] = [[-3.6, w(1.9)], [-8, w(3.8)], [-13, w(3.4)], [-16.4, w(0.6)], [-16, w(-2)], [-12.4, w(-0.6)], [-8, w(0)], [-3.6, w(-1.9)]];
    s.plate(f, s.mat(NIGHT, { gain: 2 }), g > 0 ? G : [...G].reverse(), 0.9, 3, 0);
    for (const u of [-6.4, -9.4, -12.4]) s.tone(f, s.told(JADE), [[u, w(4)], [u + 1.1, w(3.8)], [u + 1.1, w(-0.6)], [u, w(-0.6)]], g > 0 ? 3 : 2, 3.2, 'wrap');
    s.plate(f, s.metal(SILVER), g > 0 ? [[-15, 1.6], [-20, -0.6], [-20.6, -4.6], [-17.4, -2.6], [-15, -2.4]] : [[-15, -1.6], [-20, 0.6], [-20.6, 4.6], [-17.4, 2.6], [-15, 2.4]], 0.7, 3.4, 0);
  }
  const c = frame(0, 0, -3.4);
  s.plate(c, s.metal(BRASS), poly(8, 2.9, 2.9, 0, 0, 22), 1, 5.6, 3); s.tone(c, s.told(LIGHT, true), poly(6, 1.1, 1.1), 4, 5.9, 'rivet');
}

/** The links of a chain gone up both sides of what hangs on it. */
function chain(s: Smith, metal: number, x = 3): void {
  for (const g of [1, -1]) {
    const P: P2[] = [[x, 3.4], [x + 3.4, 6.6], [x + 6.4, 10], [x + 8.8, 13.6], [x + 9.4, 17.6]];
    for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0), f = frame(Math.atan2(y1 - y0, (x1 - x0) * g) * (180 / Math.PI), (g * (x0 + x1)) / 2, (y0 + y1) / 2, i % 2 ? 1 : 0); s.plate(f, metal, i % 2 ? [[-l * 0.7, 1], [l * 0.7, 1], [l * 0.7, -1], [-l * 0.7, -1]] : [[-l * 0.7, 0], [-l * 0.4, 2], [l * 0.4, 2], [l * 0.7, 0], [l * 0.4, -2], [-l * 0.4, -2]], 0.7, 2, 0); }
  }
}

/** HELD BREATH: a phial of glass stopped with silver, a breath curled up in it. */
function heldbreath(s: Smith): void {
  const metal = s.metal(SILVER, { gain: 1.6 }), f = frame(0, 0, -6), air = s.told(LIGHT, true), glass = s.told(CLOAK);
  chain(s, metal);
  s.tone(f, glass, poly(12, 10.6, 11.6, 0, -2.4), 2, 1, 'glass');
  s.tone(f, glass, poly(12, 8.8, 9.8, 0, -2.4), 1, 1.2, 'glass');
  // (the breath, one curl of it)
  const C: P2[] = Array.from({ length: 15 }, (_, i) => { const t = i / 14, a = 5.6 - t * 7.4, r = 1 + t * 5.6; return [Math.cos(a) * r, -2.6 + Math.sin(a) * r * 1.05] as P2; });
  for (let i = 0; i + 1 < C.length; i++) { const w = 0.7 + 1.5 * Math.sin((i / 14) * Math.PI), d = [C[i + 1][0] - C[i][0], C[i + 1][1] - C[i][1]], l = Math.hypot(d[0], d[1]) || 1, n: P2 = [(-d[1] / l) * w, (d[0] / l) * w]; s.tone(f, air, [[C[i][0] + n[0], C[i][1] + n[1]], [C[i + 1][0] + n[0], C[i + 1][1] + n[1]], [C[i + 1][0] - n[0], C[i + 1][1] - n[1]], [C[i][0] - n[0], C[i][1] - n[1]]], i < 5 ? 6 : i < 10 ? 5 : 4, 1.5, 'air'); }
  s.tone(f, glass, [[-7.4, 1.6], [-5, 5], [-3.4, 5.6], [-5.8, 2], [-6.8, -1.6]], 6, 1.8, 'shine');
  for (const a of [-1, 1]) s.plate(f, metal, [[a * 2.4, 8], [a * 5.6, 6.4], [a * 11, 1], [a * 11.6, -4.6], [a * 10.2, -4.4], [a * 9.4, 0.4], [a * 4.4, 5.2]], 0.6, 3.4, 1);
  s.plate(f, metal, [[-4.6, 7], [4.6, 7], [3.6, 11.6], [-3.6, 11.6]], 1, 4, 0.6);
  s.plate(f, metal, [[-3, -12.6], [3, -12.6], [0, -17]], 0.9, 3.4, 0.6);
}

/** JADE MASK: a still face of jade, two slits that look, a crack down one cheek. */
function jademask(s: Smith): void {
  const f = frame(0), jade = s.mat(JADE, { gain: 1.75, lift: -0.06 }), dark = s.told(INK), lit = s.told(LIGHT, true), brass = s.metal(BRASS);
  s.plate(f, jade, [[-11, 15], [0, 17.6], [11, 15], [14, 6], [12.4, -6], [7, -14.6], [0, -18], [-7, -14.6], [-12.4, -6], [-14, 6]], 4.6, 7, 0);
  // (brow, nose, cheeks, mouth)
  s.plate(f, jade, [[-10.4, 7.6], [-3, 5.4], [0, 8], [3, 5.4], [10.4, 7.6], [9, 10.6], [0, 11.6], [-9, 10.6]], 1.6, 10, 6.4, 0.05);
  s.plate(f, jade, [[-1.3, 6], [1.3, 6], [3, -4.6], [0, -6.4], [-3, -4.6]], 1.1, 11, 6.6, 0.08);
  for (const g of [1, -1]) {
    s.tone(f, dark, [[g * 2.4, 3.4], [g * 6.4, 5.6], [g * 10.6, 4.8], [g * 9, 1.6], [g * 5, 0.8]], 0, 7.4, 'eye');
    s.tone(f, lit, [[g * 4.2, 3.3], [g * 7, 4.3], [g * 9, 3.7], [g * 6.8, 2]], 4, 7.8, 'look');
  }
  s.tone(f, dark, [[-4.2, -9.4], [0, -8.4], [4.2, -9.4], [0, -10.6]], 0, 7.5, 'mouth');
  s.tone(f, s.told(JADE), [[7.6, -0.6], [8.6, -1], [7, -5], [8.2, -8.6], [6.4, -12], [6, -8.4], [5.8, -5]], 0, 7.4, 'crack');
  s.plate(f, brass, [[-3.4, 12], [0, 17.4], [3.4, 12], [0, 9.8]], 1, 10.6, 8); s.gem(f, lit, poly(6, 1.5, 1.9, 0, 13), 0.6, 0.8, 10.8);
  for (const g of [1, -1]) s.plate(f, brass, poly(6, 1.9, 2.6, g * 13.6, 1), 0.8, 5, 1);
}

/** INKFOOT: a boot from its side, toe and heel and sole; black ink runs down it and off its sole, and under it lies the dark print it left. */
function inkfoot(s: Smith): void {
  const f = frame(0, 0, 1), hide = s.mat(NIGHT, { gain: 2.1, lift: 0.04 }), ink = s.told(INK), lit = s.told(LIGHT, true), sole = s.mat(DARKHIDE, { gain: 1.9 }), strap = s.mat(STRAP), trim = s.metal(SILVER);
  // the boot: a straight shaft, an ankle, a foot toward the left with a round toe
  s.plate(f, hide, [[0, 17], [12.6, 17], [12, 6], [12.8, -1], [12.8, -6], [-15.4, -6], [-17, -3.4], [-15.4, -0.2], [-9, 2], [-3, 4.6], [-0.4, 8.6]], 2, 7, 1);
  s.plate(f, hide, [[-1.6, 18.8], [14, 18.8], [14, 14.8], [-1.6, 14.8]], 1, 9, 5, 0.1);
  // (sole and heel, apart: the arch is open between them)
  s.plate(f, sole, [[-17, -5.4], [13.4, -5.4], [13.4, -7.8], [-16.2, -7.8]], 0.5, 8.4, 2);
  s.plate(f, sole, [[5.6, -7.2], [13.4, -7.2], [12.8, -11.6], [6.6, -11.6]], 0.5, 8.2, 2);
  s.plate(f, strap, [[-4.8, 5.6], [12.4, 1.6], [12.6, -1.4], [-7.6, 2.8]], 0.6, 8.6, 6); s.plate(f, trim, poly(6, 2.1, 2, 5.6, 1.6), 0.7, 9.8, 8);
  // the ink: three runs down the shaft from under the cuff, one over the toe, drops off the sole
  s.tone(f, ink, [[-0.6, 15], [13, 15], [12.8, 12.6], [11.6, 12], [11.4, 7.6], [9.4, 7.6], [9.2, 12], [7.4, 12.2], [7.2, 4.6], [5, 4.6], [4.8, 11.8], [3, 12.2], [2.8, 9], [0.8, 9], [0.6, 12.4], [-0.4, 12.8]], 0, 10, 'run');
  s.tone(f, ink, [[-16.4, -1.6], [-12.4, 0.8], [-8, 2.4], [-6.6, 1], [-6.6, -2], [-8.6, -2], [-8.8, -0.6], [-10.6, -1], [-10.6, -11.4], [-12.8, -11.4], [-12.8, -3], [-14.6, -3.2], [-14.8, -5], [-16.4, -5]], 0, 10, 'run');
  s.tone(f, ink, [[-4.6, -7], [-2.4, -7], [-2.4, -10], [-4.6, -10]], 0, 10, 'drop');
  s.tone(f, lit, [[5.6, 11], [6.6, 11], [6.6, 6.4], [5.6, 6.4]], 4, 10.3, 'shine'); s.tone(f, lit, [[-12.2, -2], [-11.2, -2], [-11.2, -6.6], [-12.2, -6.6]], 4, 10.3, 'shine');
  // the print under it, flat on the ground: the sole's, its waist, the heel's apart
  const g = frame(0, 0, -16.6), wet = s.told(NIGHT);
  for (const [P, h] of [[[[-16, -0.2], [-13, 2], [-7.6, 2.2], [-1.6, 1], [2, 0.8], [2, -1], [-2, -1.4], [-8, -2.8], [-13.4, -2.4]], [[-13.4, 1.2], [-8, 1.4], [-8, 0.5], [-14, 0.3]]], [[[5.4, 1.4], [12, 1.8], [13.4, 0], [12, -2.2], [5.4, -1.8]], [[6.6, 0.9], [11.4, 1.1], [11.8, 0.3], [6.6, 0.1]]]] as const) { s.tone(g, wet, P, 1, -2, 'print'); s.tone(g, lit, h, 2, -1.7, 'print'); }
}

// --- THE SPELLSLINGER'S

/** A rod of bone along `f`, knuckled, from `u0` to `u1`. */
const bone = (s: Smith): number => s.b.stuff({ ramp: PALE, gain: 1.4, lift: 0.02, steps: [1, 2, 3, 4, 5, 5, 6], least: 2, bold: 1.3, takes: 0, seam: 0.5 });
const rod = (s: Smith, m: number, f: Frame, u0: number, u1: number, r = 1.7): void => s.stack(m, (a, h, c) => f.P(h, a, c), [[u0, r * 1.5, r * 1.4], [u0 + 1.8, r, r], [(u0 + u1) / 2, r * 0.9, r * 0.9], [u1 - 1.8, r, r], [u1, r * 1.5, r * 1.4]], 6);
/** The light a wand ends in, and the two horns that hold it. */
function mouth(s: Smith, m: number, f: Frame, u: number, k = 1): void {
  s.gem(f, s.told(LIGHT, true), poly(6, 3.4 * k, 2.8 * k, u + 2.4 * k, 0), 1, 1.6, 2);
  for (const g of [1, -1]) s.plate(f, m, flip([[u - 2 * k, 1], [u - 0.6 * k, 4 * k], [u + 4 * k, 5 * k], [u + 7.6 * k, 2.4 * k], [u + 3.6 * k, 3.4 * k], [u, 2.4 * k]], g), 0.5, 2.6, 0);
}

/** SINGLE CHAMBER: a stout wand of bone with one great iron chamber in the middle of it, full of light. */
function singlechamber(s: Smith): void {
  const f = frame(48, -2, -2.4), b = bone(s), iron = s.metal(IRON, { gain: 1.8 }), lit = s.told(LIGHT, true);
  rod(s, b, f, -19, -6, 2.1); rod(s, b, f, 6, 15, 2); mouth(s, b, f, 15);
  s.plate(f, iron, poly(10, 9.8, 9.8, 0, 0, 18), 1.8, 6.4, 0);
  for (let i = 0; i < 6; i++) { const a = (i * 60 + 30) / D2; s.tone(f, s.told(INK), poly(6, 1.3, 1.3, Math.cos(a) * 8, Math.sin(a) * 8), 0, 6.5, 'notch'); }
  s.tone(f, s.told(INK), poly(12, 6.2, 6.2), 0, 6.6, 'hole'); s.tone(f, lit, poly(12, 5.2, 5.2), 2, 6.8, 'glow'); s.tone(f, lit, poly(10, 4, 4), 4, 7, 'glow'); s.tone(f, lit, poly(8, 2, 2, 0.4, 1), 6, 7.2, 'glow');
}

/** ON THE BEAT: a wand with an open wheel of six small chambers, five lit, the last one white as it fills. */
function onthebeat(s: Smith): void {
  const f = frame(48, -1, -2), b = bone(s), brass = s.metal(BRASS), lit = s.told(LIGHT, true), dark = s.told(INK), g = frame(0, -1, -2);
  rod(s, b, f, -20, -8, 1.8); rod(s, b, f, 8, 15, 1.7); mouth(s, b, f, 14.4, 0.9);
  s.plate(g, brass, poly(12, 11, 11, 0, 0, 15), 1.5, 5.4, 0);
  s.tone(g, dark, poly(12, 8.9, 8.9), 0, 5.5, 'in');
  for (let i = 0; i < 6; i++) { const a = (90 - i * 60) / D2, x = Math.cos(a) * 5.9, y = Math.sin(a) * 5.9; s.tone(g, lit, poly(8, 2.5, 2.5, x, y), i === 5 ? 6 : 3, 5.7, 'ch'); if (i !== 5) s.tone(g, lit, poly(6, 1.2, 1.2, x - 0.4, y + 0.6), 5, 5.9, 'ch'); }
  s.plate(g, brass, poly(6, 2.3, 2.3), 0.8, 7, 5.6);
  s.plate(g, brass, [[-9.6, 8.4], [-6.8, 10.6], [-10.4, 15], [-14.2, 11.6]], 0.8, 6.4, 3); // (the hammer that falls on it)
}

/** FISTFUL: five short wands strapped into one bundle, every mouth of it alight. */
function fistful(s: Smith): void {
  const b = bone(s), strap = s.mat(STRAP, { gain: 1.7 }), lit = s.told(LIGHT, true), trim = s.metal(BRASS);
  const at = [[-26, -7.4, 0], [26, 7.4, 0], [-13, -3.9, 2], [13, 3.9, 2], [0, 0, 4]] as const;
  for (const [lean, x, z] of at) {
    const f = frame(90 - lean, x * 0.72, -12, z), L = 24 + (z > 2 ? 2 : 0);
    s.stack(b, (a, h, c) => f.P(h, a, c), [[-5, 2.5, 2.2], [-3, 1.9, 1.8], [L - 3, 2.3, 2.1], [L - 1.4, 3.3, 2.8], [L, 3.3, 2.8]], 6);
    s.tone(f, lit, [[L - 0.6, 2.4], [L + 1.4, 1.8], [L + 4.4, 0], [L + 1.4, -1.8], [L - 0.6, -2.4]], 4, 3.4, 'mouth'); s.tone(f, lit, [[L - 0.2, 1.1], [L + 2.6, 0], [L - 0.2, -1.1]], 6, 3.6, 'mouth');
  }
  const g = frame(0, 0, -7);
  s.plate(g, strap, [[-8.6, 3.4], [0, 5.2], [8.6, 3.4], [8, -2.4], [0, -1], [-8, -2.4]], 1.1, 9.6, 6); s.plate(g, strap, [[-7, -6], [0, -4.6], [7, -6], [6.4, -10], [0, -8.8], [-6.4, -10]], 1, 9.2, 6);
  s.plate(g, trim, [[-2.6, 5.8], [2.6, 5.8], [2.6, -1.8], [-2.6, -1.8]], 0.8, 11, 9); s.tone(g, s.told(INK), [[-1.2, 4], [1.2, 4], [1.2, 0], [-1.2, 0]], 0, 11.2, 'hole');
}

/** CAROUSEL: a wand, and about its head a ring of brass on which small lights run round. */
function carousel(s: Smith): void {
  const f = frame(52, -5.6, -9), b = bone(s), brass = s.metal(BRASS), lit = s.told(LIGHT, true);
  rod(s, b, f, -11, 5, 1.9); rod(s, b, f, 5, 14, 1.7); mouth(s, b, f, 14, 1.1);
  const c = frame(0, 4.4, 4.6), n = 20, P = (a: number, r: number): P2 => { const x = Math.cos(a) * 14.6 * r, y = Math.sin(a) * 7.4 * r, t = -0.42; return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]; };
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, d = ((i + 1) / n) * 2 * Math.PI, front = Math.sin((a + d) / 2) < 0; s.plate(c, brass, [P(a, 1.07), P(d, 1.07), P(d, 0.93), P(a, 0.93)], 0.3, front ? 9 : -4, front ? 7.6 : -5.4, front ? 0.05 : -0.1); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * Math.PI + 0.5, [x, y] = P(a, 1), front = Math.sin(a) < 0, r = front ? 3.1 : 2.3; s.tone(c, lit, poly(8, r, r, x, y), 3, front ? 10 : -3, 'light'); s.tone(c, lit, poly(6, r * 0.5, r * 0.5, x - 0.3, y + 0.5), 6, front ? 10.3 : -2.8, 'light'); }
}

/** BANK SHOT: a wand grown in three sharp bends, as a shot goes from wall to wall, brighter at each. */
function bankshot(s: Smith): void {
  const b = bone(s), lit = s.told(LIGHT, true), cap = s.metal(BRONZE);
  const P: P2[] = [[-14, -17], [-9, -2], [3, -5.4], [2.4, 7.4], [11, 9]];
  for (let i = 0; i + 1 < P.length; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0), f = frame(Math.atan2(y1 - y0, x1 - x0) * D2, x0, y0, i * 0.6), r = 2.5 - i * 0.2;
    s.stack(b, (a, h, c) => f.P(h, a, c), [[-0.6, r, r], [l / 2, r * 0.86, r * 0.86], [l + 0.6, r, r]], 6);
    s.tone(f, lit, [[1.6, 0.6], [l - 1.4, 0.6 + i * 0.12], [l - 1.4, -0.6 - i * 0.12], [1.6, -0.6]], 2 + i, r + 0.5, 'vein');
  }
  for (const [i, k] of [[1, 3], [2, 3.2], [3, 3.4]] as const) { const g = frame(0, P[i][0], P[i][1], 2); s.plate(g, cap, poly(6, k, k), 1, 3.4, 0); s.tone(g, lit, poly(6, k * 0.5, k * 0.5), 2 + i, 3.6, 'knot'); }
  mouth(s, b, frame(38, 10.6, 8.8, 3), 2, 1.15);
  s.plate(frame(70, -14.4, -18), cap, poly(6, 3.2, 3), 1, 3.6, 0);
}

/** BANDOLIER: a strap of hide across the slot, six loops on it, a shot of light in each but one. */
function bandolier(s: Smith): void {
  const f = frame(-34), hide = s.mat(LEATHER, { gain: 1.6 }), loop = s.mat(STRAP), lit = s.told(LIGHT, true), brass = s.metal(BRASS);
  s.plate(f, hide, [[-22, 4.6], [22, 4.6], [22, -4.6], [-22, -4.6]], 1.2, 3, 0);
  for (const v of [3.3, -3.3]) s.tone(f, s.told(CORD), [[-21, v + 0.3], [21, v + 0.3], [21, v - 0.3], [-21, v - 0.3]], 4, 3.2, 'stitch');
  for (let i = 0; i < 6; i++) {
    const u = -14.6 + i * 5.6;
    if (i !== 4) { s.plate(f, brass, [[u - 1.9, -4], [u + 1.9, -4], [u + 1.9, -8.4], [u - 1.9, -8.4]], 0.6, 4.6, 1); s.tone(f, lit, [[u - 1.8, 4], [u - 1.8, 7.4], [u, 11], [u + 1.8, 7.4], [u + 1.8, 4]], 3, 4.4, 'shot'); s.tone(f, lit, [[u - 0.7, 4], [u - 0.7, 7], [u, 9], [u + 0.5, 7], [u + 0.5, 4]], 6, 4.6, 'shot'); }
    s.plate(f, loop, [[u - 2.5, 3], [u + 2.5, 3], [u + 2.5, -3.2], [u - 2.5, -3.2]], 0.8, 5.6, 3, i % 2 ? -0.06 : 0.04);
  }
  s.plate(f, brass, [[16.4, 6.4], [22.4, 6.4], [22.4, -6.4], [16.4, -6.4]], 1.1, 6, 2); s.tone(f, s.told(INK), [[18, 4], [20.8, 4], [20.8, -4], [18, -4]], 0, 6.2, 'hole');
}

/** DUSTER: a long coat of hide, its collar up, its tails blown apart, a row of light down the one edge. */
function duster(s: Smith): void {
  const f = frame(0), coat = s.mat(COAT, { gain: 1.65, lift: -0.07 }), inside = s.mat(LINING), lit = s.told(LIGHT, true), brass = s.metal(BRASS), strap = s.mat(STRAP);
  for (const g of [-1, 1]) {
    s.plate(f, inside, flip3([[0, 2], [2.6, -6], [5, -18], [-1, -12]], g), 0.6, 2, 0);
    s.plate(f, coat, flip3([[6, 15], [11.4, 12.6], [15.4, 4], [19, -5.6], [13.4, -8], [9, 0]], g), 2, 6, 0, g > 0 ? -0.1 : 0.03);
    s.plate(f, strap, flip3([[12.6, -4], [18.6, -2.4], [19.4, -6], [13.4, -8.4]], g), 0.6, 7, 4);
    s.plate(f, coat, flip3([[0.8, 13], [6, 16], [9.4, 13], [8.4, 1], [10, -8], [16.4, -18.4], [9, -19.4], [4, -17.4], [1.4, -4]], g), 1.8, 8, 2, g > 0 ? -0.12 : 0.04);
    s.plate(f, coat, flip3([[1, 12], [2.4, 19], [7.6, 18.6], [8.4, 14.6], [4.6, 7]], g), 1, 11, 6, g > 0 ? -0.04 : 0.1);
  }
  s.plate(f, strap, [[-9, 0.6], [9, 0.6], [9.2, -2.8], [-9.2, -2.8]], 0.8, 10.4, 7); s.plate(f, brass, [[-2.6, 1.6], [2.6, 1.6], [2.6, -3.8], [-2.6, -3.8]], 0.8, 12, 9);
  for (const [x, y] of [[-3.4, 7], [-3.4, 3.4], [-4.2, -6.4], [-5.4, -10.4], [-7, -14.2]] as const) s.tone(f, lit, poly(6, 1, 1, x, y), 4, 11, 'stud');
}
const flip3 = (p: readonly P2[], g: number): P2[] => p.map(([u, v]) => [u * g, v] as P2);

/** WIDE BRIM: a hat of black felt, broad as the slot and dipped over the eyes, a band with twelve lights. */
function widebrim(s: Smith): void {
  const f = frame(-6), felt = s.mat(NIGHT, { gain: 1.9 }), band = s.mat(STRAP), lit = s.told(LIGHT, true), under = s.told(NIGHT);
  s.tone(f, under, [[-19, -5], [-8, -10.6], [6, -11.6], [18, -7], [20, -4], [-20, -2]], 0, 0, 'under');
  s.plate(f, felt, [[-21.4, -0.6], [-18, -4.6], [-9, -7.4], [0, -8.2], [10, -7.6], [18, -4.8], [21.4, 0.4], [17, 1.6], [10, 3.4], [-10, 3], [-17.4, 1]], 2, 6, 1, 0.02);
  s.plate(f, felt, [[-10.6, -2.6], [0, -4.6], [10.6, -2.4], [9.8, 8], [7, 14], [2.6, 12.2], [-1.6, 12], [-6.6, 14.4], [-9.8, 8]], 3, 11, 4);
  s.tone(f, under, [[-3.6, 11.8], [-0.4, 9.6], [3.6, 11.8], [1, 8]], 1, 11.3, 'dent');
  s.plate(f, band, [[-10.9, 2], [0, -0.2], [10.9, 2], [10.9, -2.4], [0, -4.8], [-10.9, -2.4]], 0.9, 12.4, 8);
  for (let i = 0; i < 7; i++) { const x = -9 + i * 3; const y = -2.5 + 0.022 * x * x; s.tone(f, lit, [[x - 0.9, y + 1.1], [x + 0.9, y + 1.1], [x + 0.9, y - 1.1], [x - 0.9, y - 1.1]], i % 3 ? 3 : 5, 12.7, 'light'); }
}

// --- THE CLERIC'S

/** The haft of a flail, short and stout, its end at `e`. */
function haft(s: Smith, wrap: Ramp7, trim: Ramp7): Frame {
  const h = frame(62, -12.4, -8), m = s.metal(trim);
  s.stack(s.mat(OAK), (a, u, c) => h.P(u, a, c), [[-10, 2, 1.9], [13, 2.3, 2.1]], 6);
  s.stack(s.mat(wrap), (a, u, c) => h.P(u, a, c), [[-8, 2.7, 2.6], [1, 2.8, 2.7]], 6);
  s.plate(h, m, [[11.4, 3.4], [16, 3], [16, -3], [11.4, -3.4]], 1, 3.4, 0.6); s.plate(h, m, poly(6, 3, 3, -10.6, 0), 1.1, 3, 0);
  return h;
}
/** Links from point to point, one broad and one on its edge. */
function links(s: Smith, m: number, P: readonly P2[], w = 2.4): void {
  for (let i = 0; i + 1 < P.length; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0) / 2, g = frame(Math.atan2(y1 - y0, x1 - x0) * D2, (x0 + x1) / 2, (y0 + y1) / 2, 0.4 + i * 0.3);
    if (i % 2) { s.plate(g, m, [[-l - 1.2, 1.2], [l + 1.2, 1.2], [l + 1.2, -1.2], [-l - 1.2, -1.2]], 0.5, 3.4, 0.6); continue; }
    s.plate(g, m, [[-l - 1.4, 0], [-l, w], [l, w], [l + 1.4, 0], [l, -w], [-l, -w]], 0.8, 2.4, 0); s.tone(g, s.told(INK), [[-l + 0.6, 0.8], [l - 0.6, 0.8], [l - 0.6, -0.8], [-l + 0.6, -0.8]], 0, 2.5, 'hole');
  }
}
function spikes(s: Smith, m: number, c: P2, r: number, n: number, long: number, turn = 22): void {
  for (let i = 0; i < n; i++) s.plate(frame((i * 360) / n + turn, c[0], c[1], 0), m, [[r - 1.6, r * 0.34], [r + long, 0], [r - 1.6, -r * 0.34]], 1, 3, 0);
}

/** RECKONING: a ball far too great for its chain, burst open, the light of every blow it was given in its cracks. */
function reckoning(s: Smith): void {
  const h = frame(66, -14.6, -9.4), m = s.metal(SILVER), iron = s.metal(IRON, { gain: 1.9, lift: -0.06 }), lit = s.told(LIGHT, true), c: P2 = [6, -3.6], r = 13;
  s.stack(s.mat(OAK), (a, u, z) => h.P(u, a, z), [[-9, 1.9, 1.8], [13, 2.1, 2]], 6); s.plate(h, m, poly(6, 2.8, 2.8, -9.4, 0), 1, 3, 0); s.plate(h, m, [[12, 3], [16, 2.6], [16, -2.6], [12, -3]], 0.9, 3.2, 0.6);
  links(s, m, [[-7.4, 7.4], [-3.6, 12.4], [3, 11]]);
  spikes(s, iron, c, r, 9, 4, 10);
  const b = frame(0, c[0], c[1]);
  s.plate(b, iron, poly(14, r, r, 0, 0, 12), 5, 9, 3);
  const crack = (P: readonly P2[], w: number): void => { for (const [t, k] of [[2, 1], [4, 0.66], [6, 0.3]] as const) for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / l) * w * k, ny = ((x1 - x0) / l) * w * k, e = i + 2 === P.length ? 0.2 : 0.8; s.tone(b, lit, [[x0 + nx, y0 + ny], [x1 + nx * e, y1 + ny * e], [x1 - nx * e, y1 - ny * e], [x0 - nx, y0 - ny]], t, 9.2 + t * 0.06, 'crack'); } };
  crack([[0, 0], [-4, 3.4], [-5, 7.4], [-9.4, 8.6]], 1.5); crack([[0, 0], [4.6, 2], [7, 6.4], [6.4, 10.4]], 1.4); crack([[0, 0], [1.4, -5], [5.4, -7], [7, -10.6]], 1.5); crack([[0, 0], [-5, -3], [-8, -2.4], [-11.6, -5]], 1.3);
  s.tone(b, lit, poly(7, 3, 3), 4, 9.9, 'heart'); s.tone(b, lit, poly(6, 1.6, 1.6), 6, 10.1, 'heart');
}

/** COMET CHAIN: the ball runs round its own haft on the chain, its light drawn after it in a ring. */
function cometchain(s: Smith): void {
  const lit = s.told(LIGHT, true), iron = s.metal(STEEL, { lift: -0.1 }), link = s.metal(IRON, { lift: 0.04 }), f = frame(0, 0, 0), h = frame(62, -2.4, -4.4);
  const A = (a: number, r: number): P2 => [Math.cos(a) * r, Math.sin(a) * r], n = 26, from = -0.5, to = 4.9;
  for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, a = to + (from - to) * u, b = to + (from - to) * v, w = 0.4 + 3 * u, w2 = 0.4 + 3 * v, R = 15; s.tone(f, lit, [A(a, R + w), A(b, R + w2), A(b, R - w2), A(a, R - w)], u < 0.4 ? 2 : u < 0.75 ? 3 : 4, -2, 'tail'); s.tone(f, lit, [A(a, R + w * 0.3), A(b, R + w2 * 0.3), A(b, R - w2 * 0.45), A(a, R - w * 0.45)], u < 0.4 ? 4 : 6, -1.8, 'tail'); }
  s.stack(s.mat(OAK), (a, u, c) => h.P(u, a, c), [[-9, 2, 1.9], [9, 2.2, 2]], 6); s.stack(s.mat(ramp7('#101440', '#1a2468', '#263a9c', '#3a5cd0', '#6890f0', '#a8c8fc', '#f0f8ff')), (a, u, c) => h.P(u, a, c), [[-7, 2.7, 2.6], [1, 2.8, 2.7]], 6);
  s.plate(h, s.metal(BRASS), [[8, 3.2], [12, 2.8], [12, -2.8], [8, -3.2]], 0.9, 3.4, 0.6); s.plate(h, s.metal(BRASS), poly(6, 2.8, 2.8, -9.4, 0), 1, 3, 0);
  const c = A(from, 15.4);
  links(s, link, [[4, 7.6], [8.4, 3.6], [11, -1.4], [c[0] - 1, c[1] + 2]], 2);
  spikes(s, iron, c as P2, 5.6, 8, 3.8); s.plate(frame(0, c[0], c[1], 0), iron, poly(10, 5.8, 5.8, 0, 0, 15), 2.6, 7, 3);
}

/** MANY HEADS: one haft, and five balls fighting on five chains. */
function manyheads(s: Smith): void {
  const link = s.metal(IRON, { lift: 0.06 }), h = haft(s, GARNET, BRONZE); void h;
  const at: readonly (readonly [number, number, number, Ramp7])[] = [[-12, 15, 3.6, STEEL], [1, 16.2, 3.8, IRON], [12.6, 11.4, 4.2, BRONZE], [14, -1.4, 4.6, STEEL], [6.8, -11.6, 5, IRON]];
  for (const [x, y] of at) { const a: P2 = [-5.4, 6.4], d = Math.hypot(x - a[0], y - a[1]), n = Math.max(2, Math.round(d / 5)); links(s, link, Array.from({ length: n + 1 }, (_, i) => [a[0] + ((x - a[0]) * i) / n + Math.sin((i / n) * Math.PI) * 1.4, a[1] + ((y - a[1]) * i) / n + Math.sin((i / n) * Math.PI) * 1.2] as P2), 1.6); }
  for (const [x, y, r, ramp] of at) { const m = s.metal(ramp, { lift: -0.02 }); spikes(s, m, [x, y], r, 7, 3, 12); s.plate(frame(0, x, y, 2), m, poly(9, r, r, 0, 0, 15), r * 0.42, 5, 1.6); s.tone(frame(0, x, y, 2), s.told(LIGHT, true), [[-r * 0.5, -r * 0.1], [0, r * 0.14], [r * 0.5, -r * 0.2], [0, -r * 0.3]], 4, 5.2, 'slit'); }
}

/** FORCED MARCH: for a ball a plain drum of iron, straight thick spikes of uneven length driven into it all round. */
function forcedmarch(s: Smith): void {
  const iron = s.metal(ramp7('#0a0818', '#16132c', '#262344', '#3c3960', '#5e5c88', '#9896bc', '#dcdcf0'), { gain: 1.65 }), spike = s.told(SILVER), band = s.metal(NIGHT, { gain: 1.7, lift: -0.1 }), link = s.metal(STEEL, { lift: -0.1 }); haft(s, STRAP, BRASS);
  links(s, link, [[-6, 8.4], [-2, 13.4], [4, 13], [7.4, 7]]);
  const X = 7.4, Y = -5.4, f = frame(-12, X, Y), at = (a: number, x: number, y: number, l: number, w: number): void => {
    const [fx, fy] = [X + x * Math.cos(12 / D2) + y * Math.sin(12 / D2), Y + y * Math.cos(12 / D2) - x * Math.sin(12 / D2)], g = frame(a - 12, fx, fy, 0), up = Math.cos((a - 12) / D2) < 0 ? -1 : 1;
    s.tone(g, spike, [[-2, w * up], [l, 0], [-2, 0]], 4, 0, 'spike'); s.tone(g, spike, [[-2, -w * up], [l, 0], [-2, 0]], 2, 0, 'spike');
  };
  // (straight out of its sides and its foot, none as long as its neighbour)
  at(180, -8.6, 2.4, 4.4, 2.5); at(180, -8.6, -4.6, 7.6, 3); at(0, 8.6, 4, 7.6, 3); at(0, 8.6, -3.4, 4.6, 2.6);
  at(270, -4.4, -9.4, 4.6, 2.6); at(270, 3.4, -9.4, 7.8, 3);
  // the drum: upright, plain, its lid seen from above, two hoops with their rivets
  s.stack(iron, (a, h, c) => f.P(a, h, c), [[-9.6, 9, 6], [7.6, 9, 6]], 16);
  s.tone(frame(-12, X + 1.7, Y + 7.9, 6.4), s.told(IRON), poly(14, 8.6, 2.6), 4, 0, 'lid');
  for (const y of [-7.6, 3.6]) { s.stack(band, (a, h, c) => f.P(a, h, c), [[y - 1.4, 9.6, 6.6], [y + 1.4, 9.6, 6.6]], 16); for (const x of [-6, 0, 6]) s.tone(f, s.told(SILVER), [[x - 0.6, y + 0.6], [x + 0.6, y + 0.6], [x + 0.6, y - 0.6], [x - 0.6, y - 0.6]], 5, 9, 'rivet'); }
}

/** BRITTLE LIGHT: a gauntlet of iron plates whose back is a pane of light, cracked through, two shards already loose. */
function brittlelight(s: Smith): void {
  const f = frame(0), iron = s.metal(STEEL, { gain: 1.7 }), mail = s.mat(NIGHT, { gain: 2 }), lit = s.told(LIGHT, true), trim = s.metal(BRASS);
  s.plate(f, iron, [[-10, -6.6], [9, -6.6], [13, -18], [-13, -18]], 2, 7, 0); s.plate(f, trim, [[-13.4, -16.4], [13.4, -16.4], [14, -19], [-14, -19]], 0.7, 8, 4);
  for (const [x, top, lean] of [[-7.6, 15.6, -4], [-2.6, 18.4, -1], [2.6, 17.6, 2], [7.4, 13.8, 6]] as const) { const g = frame(90 - lean, x, 4); s.plate(g, mail, [[-4, 2.4], [top - 5, 2.3], [top - 3.4, 0], [top - 5, -2.3], [-4, -2.4]], 0.9, 4, 0); for (const u of [1.4, 6]) s.plate(g, iron, [[u, 2.7], [u + 3.8, 2.6], [u + 3.8, -2.6], [u, -2.7]], 0.8, 5.8, 3); }
  const t = frame(28, 9, -3); s.plate(t, mail, [[-2, 3], [6, 2.9], [10, 1.4], [10, -1.6], [6, -2.9], [-2, -3]], 1, 6, 0); s.plate(t, iron, [[2, 3.1], [6.4, 2.9], [6.4, -2.9], [2, -3.1]], 0.8, 7.4, 4);
  // the pane over the back of the hand, in five pieces that no longer touch
  const P: readonly (readonly [readonly P2[], number])[] = [[[[-10.4, 5], [-3.4, 7.4], [-2, 1.2], [-9.8, -0.6]], 4], [[[-2.4, 7.8], [5.4, 7.2], [3, 2.4], [-1, 1.6]], 5], [[[6.4, 7], [10.4, 4.4], [9.6, -3.4], [4, 2]], 3], [[[-9.8, -1.8], [-2.2, 0.2], [-1, -8.4], [-8.8, -7.4]], 3], [[[-1, 0.4], [3.2, 1.2], [9, -4.6], [8.4, -7.8], [0.2, -8.4]], 4]];
  s.tone(f, s.told(INK), [[-11, 5.6], [-3, 8.6], [6, 8.2], [11.2, 5], [10.2, -8.6], [-9.6, -8.6]], 0, 8, 'under');
  for (const [q, tone] of P) { s.tone(f, lit, q, tone, 8.3, 'pane'); s.tone(f, lit, [q[0], q[1], [q[1][0] * 0.9, q[1][1] - 1.3], [q[0][0] * 0.92, q[0][1] - 1.3]], 6, 8.5, 'pane'); }
  s.tone(f, lit, [[13, 9], [17, 12.4], [14.4, 4.6]], 4, 8, 'loose'); s.tone(f, lit, [[-14.4, 8.4], [-17.4, 13.4], [-12.8, 12]], 5, 8, 'loose');
}

/** IRON VERDICT: a closed helm, flat of face, one slit to see by, and over its brow a ring of light not yet closed. */
function ironverdict(s: Smith): void {
  const f = frame(0, 0, -2), iron = s.metal(ramp7('#0a0818', '#16132c', '#262344', '#3c3960', '#5e5c88', '#9896bc', '#dcdcf0'), { gain: 1.9 }), brass = s.metal(BRASS), lit = s.told(LIGHT, true), dark = s.told(INK);
  s.plate(f, iron, [[-11.4, 8], [-7, 13.6], [0, 15.4], [7, 13.6], [11.4, 8], [12.6, -6], [9, -15.4], [0, -18], [-9, -15.4], [-12.6, -6]], 4, 7, 0);
  s.plate(f, iron, [[-8.4, 3], [0, 5], [8.4, 3], [8.2, -12], [0, -16.4], [-8.2, -12]], 2.2, 11, 6, 0.04);
  s.plate(f, brass, [[-12.4, 6.6], [0, 9.4], [12.4, 6.6], [12.6, 3.6], [0, 6.2], [-12.6, 3.6]], 0.8, 12, 7);
  s.tone(f, dark, [[-8.6, 2], [0, 4], [8.6, 2], [8.4, -1.2], [0, 0.6], [-8.4, -1.2]], 0, 11.6, 'slit'); for (const g of [1, -1]) s.tone(f, lit, [[g * 2.6, 2], [g * 6.4, 1.4], [g * 6, 0], [g * 2.8, 0.8]], 4, 11.8, 'look');
  for (const g of [1, -1]) for (let i = 0; i < 3; i++) s.tone(f, dark, poly(6, 0.9, 0.9, g * (3 + i * 1.1), -5 - i * 2.6), 0, 11.5, 'breath');
  // (the ring: nine parts of twelve lit)
  const c = frame(0, 0, 10), P = (a: number, r: number): P2 => [Math.cos(a) * 17.6 * r, Math.sin(a) * 4.6 * r - 1];
  for (let i = 0; i < 24; i++) { const a = Math.PI / 2 - (i / 24) * 2 * Math.PI, b = Math.PI / 2 - ((i + 1) / 24) * 2 * Math.PI, front = Math.sin((a + b) / 2) < 0, on = i < 18; s.tone(c, on ? lit : s.told(IRON), [P(a, 1.1), P(b, 1.1), P(b, 0.88), P(a, 0.88)], on ? (front ? 4 : 2) : 2, front ? 13 : -6, 'ring'); if (on && front) s.tone(c, lit, [P(a, 1.02), P(b, 1.02), P(b, 0.95), P(a, 0.95)], 6, 13.2, 'ring'); }
}

const U = (build: (s: Smith) => void): Thing => ({ rim: RIMS[3], build });
/** In the order of new_uniques.gd ALL. */
export const NEW_UNIQUES: Record<string, Thing> = {
  aspatience: U(patience), ascloak: U(emptycloak), asslow: U(slowknife), assheaths: U(ninesheaths), asshears: U(shears), asbreath: U(heldbreath), asmask: U(jademask), asink: U(inkfoot),
  sssingle: U(singlechamber), ssbeat: U(onthebeat), ssfist: U(fistful), sscarousel: U(carousel), ssbank: U(bankshot), ssband: U(bandolier), ssduster: U(duster), ssbrim: U(widebrim),
  clreck: U(reckoning), clcomet: U(cometchain), clheads: U(manyheads), clmarch: U(forcedmarch), clbrittle: U(brittlelight), clverdict: U(ironverdict),
};
void [BONE, V];
