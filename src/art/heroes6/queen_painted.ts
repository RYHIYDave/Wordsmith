// THE NECROMANCER, THE QUEEN, PAINTED LIKE THE REST: the same woman as in necromancer_queen.ts, on the same bones (queenBones), of the same height and the same outline: tall, narrow, dead
// straight; a long smooth gown to the floor with a dark green hem, a corset of ribs, a collar of dark green feathers, her hair up under a black cap, a black half mask with cyan eyes, the closed
// arch of bones behind her head with one flame on top, the scythe upright before her, a soul over her open palm. ONLY THE PAINT IS NEW, that of the Cleric and the Gladiator:
//   the gown is a colour: raven black, indigo in the shade, blue-violet in its middle, a cool clear light on the side the day comes from; its folds are shapes that begin, swell and end;
//   a line of deep indigo between every two parts; haft, bones and hands a notch sturdier; her face drawn by hand from eight sides;
//   every stuff has its own brush: velvet, feathers, old bone, forged steel, cloth, skin; the flame has a body and lights what is near it.
// Lengths: one of them is one dot of the picture, up; x the way she faces, y to her left; her floor point is 0,0,0.
import { Solid7, along, paint7, ramp7, ring } from '../anew_solid';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { stage } from '../skin';
import type { Stage } from '../skin';
import { WU_RIM, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';
import { CANVAS, LIGHT, SPIN, rnd } from './necromancer';
import type { Canvas, Frame, Painted, Pose } from './necromancer';
import { HAFT_Q, QREST, queenBladeLine, queenBones, queenGrowth } from './necromancer_queen';
import type { QueenAround } from './necromancer_queen';
import { litOf, plume, toned } from './raven_queen';

// --- HER STUFFS, seven tones each: the dark goes to indigo and violet, the light is clear
const VELVET = ramp7('#080716', '#0d0c20', '#1c1c3d', '#2b2e56', '#3f4975', '#5c709c', '#93aace');
const SLEEVE = ramp7('#080716', '#100f26', '#1d1d3e', '#2d3058', '#434e7a', '#6479a4', '#9cb2d4');
const FEATHER = ramp7('#091220', '#0f2430', '#17383f', '#21504d', '#346d61', '#5a9280', '#9cc8ae');
const CLOTH = ramp7('#091420', '#0f2630', '#183c42', '#235450', '#377066', '#629684', '#a4ccb4');
const BONE = ramp7('#241a34', '#4c4052', '#84766e', '#b8a894', '#ded0b4', '#f4ecd8', '#fffef4');
const SKIN = ramp7('#3a2c50', '#665680', '#9686a8', '#c2b4cc', '#e2d8e4', '#f6f0f4', '#ffffff');
const STEEL = ramp7('#14183a', '#2a355c', '#4c6088', '#7c94b6', '#b0c6da', '#def0f6', '#ffffff');
const WOOD = ramp7('#1e182c', '#3e3444', '#685a62', '#94867e', '#bfb09c', '#e0d4bc', '#f8f0de');
const CAP = ramp7('#080618', '#100e26', '#1a1a3a', '#282c54', '#3e4a78', '#6078a4', '#94b0d0');
const LEATHER = ramp7('#120a1e', '#221628', '#362534', '#4e3840', '#6a5050', '#8e7264', '#c0a48c');
const INKS = ramp7('#080616', '#100c22', '#1e1630', '#4a1c3c', '#7a2c4c', '#a8506a', '#c890a0');
/** Her skin where the soul lights it. */
const DIM = ramp7('#2c4a66', '#3c667e', '#548a9c', '#78b0bc', '#a4d6da', '#cef2f0', '#ffffff');

const D = Math.PI / 180;
const cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (k: number): number => { const c = clamp(k); return c * c * (3 - 2 * c); };
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => { const p = y ? sum(c, mul(x, a), mul(y, b)) : add(c, mul(x, a)); return z ? add(p, mul(z, e)) : p; };
const sq = (v: V3, w: V3, f: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), f);

// --- THE GOWN'S FOLDS, each a shape, laid for whoever looks (0 the middle of the picture, below 0 to the left, degrees round her): [its crest at the waist, at the floor; where it begins (0 her
// waist, 1 the floor), where it ends; how wide its lit flank is at its widest, how wide its dark one; how much light it takes, how much dark]
const FOLDS = [
  [-20, -40, 0.05, 1.0, 36, 17, 1, 1], [30, 25, 0.24, 1.0, 19, 24, 1, 1], [-4, -7, 0.62, 1.0, 11, 11, 1, 1],
] as const;
const ROWS = [0, 0.14, 0.3, 0.5, 0.6, 0.72, 0.84, 0.905] as const;

interface Stuffs { gown: number; sleeve: number; feather: number; under: number; cloth: number; hem: number; bone: number; skin: number; steel: number; edge: number; wood: number; cap: number; leather: number; light: number; dim: number; ink: number }
function stuffs(b: Solid7, st: Stage): Stuffs {
  const cloth = b.stuff({ ramp: CLOTH, gain: 1.35, lift: 0.04, steps: [1, 1, 2, 3, 4, 4, 5], whole: 2, takes: 0.7, seam: 0.5 });
  // (velvet: broad planes of light by how she stands to the day, and on them the folds: each begins as nothing, swells, and is widest at the floor)
  const from0 = Math.atan2(st.eye[1], st.eye[0]) / D, velvet = (u0: number, v: number, t: number): number => {
    const x = clamp(u0) * (ROWS.length - 1), i = Math.min(ROWS.length - 2, Math.floor(x)), u = mix(ROWS[i], ROWS[i + 1], x - i), deg = ((v * 360 - from0 + 540) % 360) - 180;
    let k = 0;
    for (const [a0, a1, from, to, wl, wd, up, down] of FOLDS) {
      if (u < from || u > to) continue;
      const s = (u - from) / (to - from), w = Math.pow(s, 0.7), a = mix(a0, a1, s ** 1.3), d = deg - a;
      if (d <= 0 && d > -wl * w) k = up; else if (d > 0 && d < wd * w) k = -down;
    }
    // (her left edge takes the day)
    return Math.max(1 - t, k);
  };
  // (a woven border: a bright cord, a band with one row of stitches in it, a dark cord on the floor; it goes from the light into the shade as a whole, not fold by fold)
  const woven = (u: number, _v: number, t: number, p: V3): readonly [number, number] => { const [X0, Y0] = st.at(p), k = (X0 - st.at([0, 0, 0])[0]) / 13, base = k < -0.45 ? 3 : k < 0.32 ? 2 : 1, X = Math.floor(X0); void t; void Y0; return [cloth, u < 0.2 ? base + 1 : u > 0.78 ? Math.max(0, base - 1) : u > 0.4 && u < 0.6 && X % 3 === 0 ? base + 1 : base]; };
  // (one stroke each: dark at its root, a light rib down its middle, a pale tip)
  const stroke = (u: number, v: number, t: number): number => (u < 0.26 ? -1 : u > 0.88 ? 1 : Math.abs(v) < 0.24 && u < 0.8 && t > 1 ? 1 : v < -0.5 && t > 2 ? -1 : 0);
  // (grain: long streaks down the wood)
  const grain = (u: number, v: number, t: number, p: V3): number => { const g = Math.sin(p[2] * 0.34 + v * 9.0) + Math.sin(p[2] * 0.13 + 1.7) * 0.8; return g > 1.35 && t > 1 ? -1 : 0; };
  // (hammered: patches a tone lighter or darker)
  const forged = (u: number, v: number, t: number, p: V3): number => { const g = Math.sin(p[0] * 0.92 + p[2] * 0.57) + Math.sin(p[1] * 0.81 - p[2] * 0.93 + 1.1) + Math.sin(p[0] * 0.44 - p[1] * 0.6 + 2.3); void u; void v; return g > 1.5 ? 1 : g < -1.45 && t > 2 ? -1 : 0; };
  return {
    gown: b.stuff({ ramp: VELVET, gain: 1.5, lift: 0.0, steps: [1, 1, 2, 2, 3, 3, 4], whole: 7, takes: 0.5, seam: 0.8, paint: velvet }),
    sleeve: b.stuff({ ramp: SLEEVE, gain: 1.45, lift: 0.03, steps: [1, 1, 2, 3, 4, 4, 5], whole: 3, takes: 0.75, seam: 0.6 }),
    feather: b.stuff({ ramp: FEATHER, gain: 1.35, lift: 0.02, steps: [1, 1, 2, 3, 3, 4, 4], whole: 2, takes: 0.5, seam: 0.35, paint: stroke }),
    under: b.stuff({ ramp: FEATHER, gain: 1.0, lift: -0.14, steps: [0, 1, 1, 2, 2, 3, 3], whole: 2, takes: 0.4, seam: 0.4 }),
    cloth,
    hem: b.stuff({ ramp: CLOTH, gain: 1.35, lift: 0.0, steps: [1, 1, 2, 2, 3, 3, 4], takes: 0.3, seam: 0.8, paint: woven }),
    bone: b.stuff({ ramp: BONE, gain: 1.4, lift: 0.04, steps: [1, 2, 3, 4, 4, 5, 5], whole: 2, takes: 0.35, seam: 0.55, bold: 1.3 }),
    skin: b.stuff({ ramp: SKIN, gain: 1.25, lift: 0.08, least: 1, steps: [1, 2, 3, 4, 4, 5, 5], whole: 2, seam: 0.7, takes: 0.7, bold: 1.35 }),
    steel: b.stuff({ ramp: STEEL, gain: 1.25, lift: 0.1, steps: [2, 2, 3, 4, 4, 5, 5], whole: 3, takes: 0, seam: 0.7, bold: 1.3, paint: forged }),
    edge: b.stuff({ ramp: STEEL, gain: 0.6, lift: 0.5, least: 5, takes: 0, bold: 1.6 }),
    wood: b.stuff({ ramp: WOOD, gain: 1.7, lift: 0.02, steps: [1, 2, 2, 3, 4, 5, 5], takes: 0.3, seam: 0.6, bold: 1.4, paint: grain }),
    cap: b.stuff({ ramp: CAP, gain: 1.3, lift: 0, steps: [1, 1, 2, 3, 4, 4, 5], whole: 3, takes: 0.1 }),
    leather: b.stuff({ ramp: LEATHER, gain: 1.4, lift: 0.06, steps: [1, 1, 2, 3, 4, 5, 5], whole: 2, takes: 0.3, seam: 0.5 }),
    light: b.stuff({ ramp: LIGHT, takes: 0, glows: true, bold: 1.8, paint: (u, _v, t) => Math.round(u) - t }),
    dim: b.stuff({ ramp: DIM, takes: 0, glows: true, paint: (u, _v, t) => Math.round(u) - t }),
    ink: b.stuff({ ramp: INKS, takes: 0, bold: 1.4, paint: (u, _v, t) => Math.round(u) - t }),
  };
}

/** HER HEAD, DRAWN BY HAND from each of her eight sides in the light from the picture's upper left: her hair up under a close black cap with a point over the brow; a black mask cut like a wing,
 * the left brow raised over it, her eyes in it; a long pale face, a fine straight nose, a hollow under the cheekbone, dark lips, a small chin. K k h H the cap from its darkest on, M the mask, E her
 * eyes, A to D her skin from the light into the shade, F the shade under the jaw, L l her lips, y z skin with the soul's light on it. Column 7 is its middle, row 9 her eyes. */
const HEADS: Record<WuSide, readonly string[]> = {
  front: ['....KKKKKK....', '..KKkhhhkkKK..', '.KkhHHhhkkkkK.', 'KkhHHhhkkkkkkK', 'KkhHhhkkKKKkkK', 'KkhhhkKBAKKBKK', 'KkhhkKBAAAKBBK', 'KkhkMMBAAABBMM', 'KkhkMMMMMMMMMM', 'KkkkMMEEMMMEEM', '.KkkKMMMMMMMMK', '.KkkKCBBMMBBK.', '..KkKDCBBBAAAK', '..KkKDCBBBADK.', '...KKDDCBBCK..', '....KDCLLLzK..', '.....KDCByK...', '......KKKK....'],
  toward: ['....KKKKKK....', '..KKhhhkkkKK..', '.KhHHhhkkkkkK.', 'KhHHhhkkkkkkkK', 'KhHhkKKKKKKkkK', 'KhhKBAAKBBCKkK', 'KhkKBAAABBCKkK', 'KhMMBAAABBCMMK', 'KkMMMMMMMMMMMK', 'KkMEEMMMMEEMkK', '.KKMMMMMMMMKK.', '..KCBBMMBCDK..', '..KCBBABCCDK..', '..KDCBADCDDK..', '...KCBBCCDK...', '...KDLLLlzK...', '....KDBCzK....', '.....KKKK.....'],
  frontL: ['....KKKKKK....', '..KKkhhhkkKK..', '.KkhHHhhkkkkK.', 'KkhHHhhkkkkkkK', 'KkKKKhhhkkkkkK', 'KKAKKABKhkkkkK', 'KAAKAAABKkkkkK', 'MMAAAABMMMkkkK', 'MMMMMMMMMMkkkK', 'MEEMMMEEMMkkkK', 'KMMMMMMMMKkkK.', '.KAABMMBBKkkK.', 'KAAAABBBCKkK..', '.KDAABBCDKkK..', '..KBAABCDKK...', '..KyLLLCDK....', '...KzABDK.....', '....KKKK......'],
  sideL: ['....KKKKKK....', '..KKhhhhhkKK..', '.KhHHhhhhkkkK.', '.KhHhhhhhkkkkK', '.KKKKhhhhkkkkK', '.KAAKKKhhkkkkK', '.KAAAABKhkkkkK', '.MMAAABMMkkkkK', 'KMMMMMMMMMkkkK', 'KMEEMMMMMKkkK.', '.KMMMMBCKkkkK.', '.KAMBBBCDKkkK.', 'KAABBBBCDKkK..', 'KAAABBCCDKkK..', '..KABBBCDKK...', '.KLLlBCDDK....', '..KzyBCDK.....', '...KKKKK......'],
  backL: ['....KKKKKK....', '..KKhhhhkkKK..', '.KkhHHhhhkkkK.', 'KkkhHHhhhkkkkK', 'KkkkhhhhhhkkkK', 'KKkkkhhkhhkkkK', 'KBKkkkhkkhkkkK', 'MMMKkkkkkhkkkK', 'KMMMKkkkkkhkkK', '.KMKBKkkkkkkkK', '.KABBCKkkkkkK.', 'KABBCDKkkkkkK.', '.KBCCDDKkkkK..', '..KyDDDKkkkK..', '...KzDKkkKK...', '....KKKKKK....', '..............', '..............'],
  away: ['....KKKKKK....', '..KKhhhkkkKK..', '.KhHHhhkkkkkK.', 'KhHHhhkhkkkkkK', 'KhHhhkhhkkkkkK', 'KhhhkhhkkhkkkK', 'KhhkhhkkkhkkkK', 'KhkhhkkkhkkkkK', 'KkhhkkkkhkkkkK', '.KhkkkkhkkkkK.', '.KkkkkkkkkkkK.', '..KkkkkkkkkK..', '..KKkkkkkkKK..', '...KDKKKKDK...', '...KDCCCDDK...', '....KKKKKK....', '..............', '..............'],
  back: ['....KKKKKK....', '..KKhhhhkkKK..', '.KhHHHhhkkkkK.', 'KhHHhhhkkkkkkK', 'KhHhhhkhkkkkkK', 'KhhhhkhkkkkkKK', 'KhhhkhkkkkkKKK', 'KhhkhkkkkkKMMM', 'KhkhkkkkkKMMMK', 'KkhkkkkkKCKMK.', '.KkkkkkkKCBBK.', '.KkkkkkkKDCBCK', '..KkkkkKDDCCK.', '..KkkkkKDDzK..', '...KKkkKDzK...', '....KKKKKK....', '..............', '..............'],
  side: ['....KKKKKK....', '..KKhhhhkkKK..', '.KhHHHhhkkkkK.', 'KhHHhhhhkkkkK.', 'KhHhhhhkkKKKK.', 'KhhhhhkKKKBBK.', 'KhhhhkKCBBBBK.', 'KhhkkMMCBBBMM.', 'KhkkMMMMMMMMMK', '.KkkKMMMMMEEMK', '.KkkkKDCMMMMK.', '.KkkKDCBBBMBK.', '..KkKDCCBBBBBK', '..KkKDDCCBBBBK', '...KKDDCCBBK..', '....KDDDCLLLK.', '.....KDDCyzK..', '......KKKKK...'],
};
const DOTS: Record<string, readonly [keyof Stuffs, number]> = { K: ['cap', 0], k: ['cap', 2], h: ['cap', 3], H: ['cap', 4], M: ['ink', 0], E: ['light', 4], A: ['skin', 5], B: ['skin', 4], C: ['skin', 3], D: ['skin', 2], F: ['skin', 1], L: ['ink', 3], l: ['ink', 4], y: ['dim', 4], z: ['dim', 2], a: ['bone', 5], b: ['bone', 4], c: ['bone', 3], d: ['bone', 2], x: ['dim', 3] };

/** THE CORSET'S RIBS, BY HAND: old bone, dark between them, the soul's light on the ends that lie toward it. [the column of the breastbone, its rows] */
const CAGE: Partial<Record<WuSide, readonly [number, readonly string[]]>> = {
  front: [7, ['....baaabb', '..cb...ab.', '..d.aaaabb', '.ccb...ab.', '.d..aaaabx', '.ccb...ab.', '.dd.baaabx', '..dcb..ab.', '...d.bbb..', '....dc.b..', '......cb..']],
  toward: [5, ['..baaabbc..', '....abb....', 'cbaaabbbcxx', '....abb....', 'dcbaabbbcxx', '....abb....', '.dcbabbcx..', '.....b.....', '..dcbbcc...', '.....c.....']],
  frontL: [2, ['..aabbc...', '..ab......', 'xaabbbbccd', '..ab......', 'xaabbbccd.', '..ab......', '.xabbbcd..', '..ab......', '..xabcd...', '...b......']],
  sideL: [1, ['......', '......', 'xabbc.', '......', 'xabbcd', '......', 'xabcd.', '......', '.abd..', '......']],
  side: [4, ['......', '......', '.dcbax', '......', 'ddcbax', '......', '.ddcax', '......', '..dcb.', '......']],
};
/** THE SKULL at the blade's root, seven dots, by hand: K hollow, A to D bone. It looks where the blade goes. */
const ROOT: Record<WuSide, readonly string[]> = {
  front: ['..BBBB..', '.BAABBC.', 'BAABBBBC', 'BABKKBKK', 'CBBKKBKK', '.CBBBKBC', '..CKBKB.', '..DBCBC.'],
  toward: ['..BBBB..', '.BAABBC.', 'BAABBBCC', 'BKKBKKCC', 'BKKBKKCD', '.CBKBCD.', '..BKBKC.', '..CBCCD.'],
  frontL: ['..BBBB..', '.BAAABC.', 'BAAAABBC', 'KKBKKABC', 'KKBKKABD', 'BKABBBC.', '.BKBKC..', '.CBCBD..'],
  sideL: ['..BBBB..', '.AAAABBC', 'AAAAABBC', 'BKKABBBC', 'BKKABBCD', 'KABBBCD.', '.BKBKD..', '.CBCD...'],
  backL: ['..BBBB..', '.BAAABC.', 'BAAAABBC', 'KKBABBBC', 'AKBBBBCD', 'KBBBBCD.', 'BKBKCD..', 'CBC.D...'],
  away: ['..BBBB..', '.BAABBC.', 'BAABBBCC', 'BABDBBCC', 'BBDBBCCD', '.CBBCCD.', '.KCCDDK.', '..B..C..'],
  back: ['..BBBB..', '.BAABBC.', 'BAABBBBC', 'BABBBCKK', 'CBBBBCKC', '.CBBCCBK', '..CDKBKB', '...D.CBC'],
  side: ['..BBBB..', 'BAAABBC.', 'BAABBBBC', 'BABBBKKC', 'CBBBBKKC', '.DCBBBCK', '..DKCKC.', '...DCBC.'],
};
const RDOT: Record<string, readonly [keyof Stuffs, number]> = { A: ['bone', 5], B: ['bone', 4], C: ['bone', 3], D: ['bone', 2], K: ['ink', 0] };
function stamp(b: Solid7, m: Stuffs, st: Stage, name: string, c: V3, rows: readonly string[], mid: number, row: number, bulge: number, of: Record<string, readonly [keyof Stuffs, number]>): void {
  const [x, y] = st.at(c), X = Math.floor(x), Y = Math.floor(y), z = st.near(c), w = rows[0].length / 2, h = rows.length / 2;
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const q = of[r[i]]; if (!q) continue; const dx = (i - mid + 0.5) / w, dy = (j - row) / h; b.skins.push({ x: X + i - mid, y: Y + j - row, z: z + bulge * Math.sqrt(Math.max(0, 1 - dx * dx * 0.8 - dy * dy * 0.6)), n: st.eye, p: c, name, m: m[q[0]], tone: q[1] }); } });
}

// --- THE SCYTHE: a straight haft of old ash with a lit and a dark side, two bindings; a small skull where the blade sits; the blade forged: a dark back, a hammered face, a bright edge with nicks in
// it, and along that edge alone the friend's light
function scythe(b: Solid7, m: Stuffs, h: { butt: V3; top: V3; way: V3; blade: V3; haR: V3 }, grow: number, st: Stage, side: WuSide): void {
  const { butt, top, way } = h, flat = dot(norm(cross(way, h.blade)), st.eye), turn = Math.abs(flat) < 0.2 ? 15 * (flat < 0 ? -1 : 1) : 0, blade = add(mul(h.blade, cos(turn)), mul(cross(way, h.blade), sin(turn))), n = norm(cross(way, blade)), g = queenGrowth(grow), on = (t: number): V3 => add(butt, mul(way, HAFT_Q * t)), tube = (name: string, stuff: number, a: number, z: number, r: number, dk = 0): void => b.loft(name, stuff, along([a, (a + z) / 2, z].map((t) => ({ p: on(t), x: r, y: r })), blade, 8, 22.5), { cap: [true, true], dk: () => dk });
  tube('haft', m.wood, 0.05, 0.985, 1.7);
  b.loft('butt', m.steel, along([{ p: on(0), x: 0.7, y: 0.7 }, { p: on(0.025), x: 2.15, y: 2.15 }, { p: on(0.075), x: 2.05, y: 2.05 }], blade, 7), { cap: [true, true] });
  // (two bindings of leather, and the green cloth she holds it by)
  tube('bind0', m.leather, 0.2, 0.238, 2.05); tube('bind1', m.leather, 0.9, 0.935, 2.05);
  const k0 = dot(sub(h.haR, butt), way) / HAFT_Q; tube('wrap0', m.cloth, k0 - 0.075, k0 - 0.03, 2.25); tube('wrap1', m.cloth, k0 + 0.03, k0 + 0.075, 2.25);
  const a0 = -16, r0 = g.long / (g.round * D), place = (t: number): { c: V3; o: V3; w: number } => { const a = a0 + g.round * t, x = r0 * (sin(a) - sin(a0)), y = r0 * (cos(a) - cos(a0)); return { c: sum(top, mul(blade, x), mul(way, y - 1.5)), o: add(mul(blade, sin(a)), mul(way, cos(a))), w: g.wide * 1.06 * (t < 0.12 ? 0.7 + 2.5 * t : Math.pow(1 - (t - 0.12) / 0.88, 0.7) + 0.02) }; };
  const N = 12, P = Array.from({ length: N + 1 }, (_, i) => place(i / N)), th = 1.25, from = b.tris.length;
  type Q = (typeof P)[number];
  const nick = (i: number): number => (i === 4 || i === 7 ? 0.13 : 0), back = (q: Q): V3 => add(q.c, mul(q.o, q.w * 0.5)), rim = (q: Q, s: number): V3 => sum(q.c, mul(q.o, q.w * 0.3), mul(n, s * th)), low = (q: Q, i: number): V3 => sum(q.c, mul(q.o, -q.w * (0.24 - nick(i)))), lip = (q: Q, i: number): V3 => sum(q.c, mul(q.o, -q.w * (0.42 - nick(i)) - 0.25)), glow = (q: Q, i: number): V3 => sum(q.c, mul(q.o, -q.w * (0.52 - nick(i)) - 0.95));
  for (let i = 0; i < N; i++) {
    const A = P[i], B = P[i + 1];
    for (const s of [-1, 1]) { b.quad('blade', m.steel, back(A), back(B), rim(B, s), rim(A, s), -0.42); b.quad('blade', m.steel, rim(A, s), rim(B, s), low(B, i + 1), low(A, i), 0.16); }
    b.quad('ground', m.edge, low(A, i), low(B, i + 1), lip(B, i + 1), lip(A, i));
    b.quad('edge', m.light, lip(A, i), lip(B, i + 1), glow(B, i + 1), glow(A, i));
  }
  toned(b, from, m.light, 4);
  stamp(b, m, st, 'root', add(top, mul(way, 3.0)), ROOT[side], 4, 4, 3.4, RDOT);
}

/** THE SOUL IN HER HAND: a body of three tones and a white heart: one broad tongue bent over at its tip, a smaller one at each side, a scrap let go above them. */
function soul(b: Solid7, m: Stuffs, c: V3, t: number, big: number, side: WuSide): void {
  const g = 45 - SPIN[side], X: V3 = [cos(g), sin(g), 0], w = (k: number): number => Math.sin((t * 2 + k) * Math.PI * 2), H = 14.5 * big, W = 2.7 * (0.6 + 0.4 * big);
  const tongue = (tone: number, x: number, hh: number, r: number, bow: number, k: number, z = 0): void => { const from = b.tris.length; b.loft('soul', m.light, along([0, 0.16, 0.36, 0.58, 0.8, 1].map((u, i) => ({ p: sum(c, [0, 0, z + hh * u], mul(X, x + bow * Math.sin(u * 4.4) + (i > 1 ? 0.6 * w(k + u) * u : 0))), x: r * [0.72, 1.06, 1, 0.66, 0.36, 0.1][i], y: r * [0.72, 1.06, 1, 0.66, 0.36, 0.1][i] })), X, 7), { cap: [true, true] }); toned(b, from, m.light, tone); };
  tongue(2, 0, H, W * 1.16, 1.1, 0); tongue(2, -3.0, H * 0.5, W * 0.5, -0.8, 0.3); tongue(2, 3.1, H * 0.62, W * 0.46, 0.8, 0.6); tongue(2, -1.6 + 0.6 * w(0.2), H * 0.17, 0.85, 0, 0.5, H * 0.94);
  // (its middle, and its heart, seen through it)
  const heart: readonly (readonly [number, number, number])[] = [[1, 3, 5], [2, 4, 4], [2, 5, 3], [2, 5, 3], [1, 4, 3], [1, 4, 2], [0, 4, 2], [0, 3, 1], [0, 2, 1]];
  heart.forEach(([white, wide, pale], j) => { const p = sum(c, [0, 0, 1.0 + j * 1.15 * big]); for (let i = 0; i < wide; i++) b.dot(p, m.light, i >= Math.floor((wide - white) / 2) && i < Math.floor((wide - white) / 2) + white ? 6 : i < pale ? 4 : 3, 'soul', i - Math.floor(wide / 2), 0, 9); });
  b.glows.push({ a: add(c, [0, 0, 1]), b: add(c, [0, 0, H * 0.75]), r: 10 * big, k: 1.35 });
}

/** HER CROWN: the same fan of five long bones that stands up behind her head, closed by small bones that arch from tip to tip, its ends curled in; one flame on its top. A notch sturdier than it was: a
 * shaft of three dots, a knuckle at each joint, lit on the left and dark on the right. */
const RIBS = [0, -37, 37, -72, 72];
function crown(b: Solid7, m: Stuffs, face: Frame, head: V3, side: WuSide, t: number): V3 {
  const [f0, l0, fu] = face, eye = -45 - SPIN[side], off0 = ((eye - Math.atan2(f0[1], f0[0]) / D + 540) % 360) - 180, off = Math.abs(off0) > 90 ? off0 - 180 * Math.sign(off0) : off0, tn = Math.abs(off0) > 80 && Math.abs(off0) < 100 ? 30 * Math.sign(off0) : clamp(off, -20, 20), ff = add(mul(f0, cos(tn)), mul(l0, sin(tn))), fl = add(mul(l0, cos(tn)), mul(f0, -sin(tn)));
  const behind = Math.abs(off0) > 100, c = sum(head, mul(ff, -2.6), mul(fu, 2.6)), q = (r: number, deg: number): V3 => sum(c, mul(fu, r * cos(deg) * 1.08), mul(fl, r * sin(deg) * 0.92), mul(ff, -r * (0.16 + 0.16 * Math.abs(sin(deg)))));
  RIBS.forEach((deg, i) => {
    const R = 14.0 - Math.abs(deg) * 0.02, cheek = behind && Math.abs(deg) > 60 && deg * off0 > 0, tip = cheek ? 0.98 : 1.17;
    if (!cheek) b.loft('crown', m.bone, along([{ p: q(3.0, deg), x: 0.85, y: 0.85 }, { p: q(R * 0.5, deg), x: 0.78, y: 0.78 }, { p: q(R * 0.78, deg), x: 0.85, y: 0.85 }], ff, 6), { cap: [true, true] });
    if (!cheek) b.loft('crown', m.bone, along([{ p: q(R * 0.78, deg), x: 0.9, y: 0.9 }, { p: q(R * 0.9, deg), x: 1.55, y: 1.5 }, { p: q(R * 1.02, deg), x: 1.2, y: 1.2 }, { p: q(R * tip, deg), x: 0.45, y: 0.45 }], ff, 6), { cap: [true, true] });
  });
  for (const [a, z] of [[-72, -37], [-37, 0], [0, 37], [37, 72]] as const) b.loft('crown', m.bone, along([0.08, 0.3, 0.5, 0.7, 0.92].map((k, i) => ({ p: q(11.8 + 1.4 * Math.sin(k * Math.PI), mix(a, z, k)), x: [0.8, 0.75, 0.85, 0.75, 0.8][i], y: [0.8, 0.75, 0.85, 0.75, 0.8][i] })), ff, 6), { cap: [true, true] });
  for (const s of [-1, 1]) b.loft('crown', m.bone, along([{ p: q(12.0, 74 * s), x: 1.2, y: 1.1 }, { p: q(11.0, 93 * s), x: 1.0, y: 0.95 }, { p: q(8.6, 108 * s), x: 0.75, y: 0.7 }, { p: q(7.4, 114 * s), x: 0.4, y: 0.4 }], ff, 6), { cap: [true, true] });
  void t;
  return q(15.6, 0);
}
/** The one flame on top of it, three pictures of it: a dim, b light, c its heart; its foot is the middle of the last row. */
const FLAME = [['..a..', '..a..', '.ab..', '.bba.', 'abcb.', 'abccb', '.bcb.', '..b..'], ['...a.', '..a..', '..ba.', '.abb.', '.bcba', 'bccba', '.bcb.', '..b..'], ['.a...', '..a..', '..ab.', '.bba.', 'abcb.', 'bccba', '.bcb.', '..b..']] as const;

/** HOW SHE STANDS: as she stood, only that the haft, a notch thicker now, is held three fingers further out, so that her face is not behind it. */
export const PREST: Pose = { ...QREST, gx: QREST.gx + 4.7, gy: QREST.gy - 0.6, lx: QREST.lx + 0.6, ly: QREST.ly + 1.6 };
/** HER, at a pose, laid as pieces. */
export function layQueenPainted(p: Pose, side: WuSide, a: QueenAround, st: Stage): { b: Solid7; bones: ReturnType<typeof queenBones>; top: V3 } {
  const b = new Solid7(), lit = litOf(st), m = stuffs(b, st), h = queenBones(p), t = a.t ?? 0, { hips, chest, face, pelvis, waist, ribs, neck, head } = h, [cf, cl, cu] = chest;
  let top: V3 = head;
  if (a.only !== 'scythe') {
    // --- THE GOWN: the bell it was: from her waist to the floor, a line down its middle, seven folds that stand out at the hem
    const trail = p.pz < -1 ? 0.75 : 1, hem: V3 = [pelvis[0] + p.sx * trail, pelvis[1] + p.sy * trail, Math.max(0.8, 0.8 + p.sz * 0.5)], go = clamp(Math.hypot(p.sx, p.sy) / 11), back = go > 0.05 ? norm([p.sx, p.sy, 0]) : ([-1, 0, 0] as V3);
    const mid = (u: number): V3 => { const k = Math.pow(u, 1.8); return [mix(waist[0], hem[0], k), mix(waist[1], hem[1], k), mix(waist[2], hem[2], u)]; };
    const RR = [[0, 3.3], [0.12, 5.0], [0.28, 5.7], [0.5, 6.3], [0.7, 7.2], [0.87, 8.8], [1, 10.8]] as const, R = (u: number): number => { let i = 0; while (i < RR.length - 2 && u > RR[i + 1][0]) i++; return mix(RR[i][1], RR[i + 1][1], (u - RR[i][0]) / (RR[i + 1][0] - RR[i][0])); };
    const n = 48, G = (u: number, j: number, out = 0, z?: number): V3 => { const deg = (j * 360) / n, w = deg + p.yaw + p.wind * 0.7 * u * u, f = Math.cos(((deg + 14) * 7 * Math.PI) / 180), away: V3 = [cos(w), sin(w), 0], deep = (0.03 + 0.05 * u) * (f > 0 ? f : f * 1.4), tail = Math.max(0, dot(away, back)) ** 2 * u ** 5 * 9 * go, r = R(u) * mix(1, p.flare, Math.pow(u, 1.5)) * (1 + deep) + out, q = sum(mid(u), mul(away, r), mul(back, tail), [0, 0, (p.flare - 1) * 5 * u * u]); return z === undefined ? q : [q[0], q[1], z]; };
    const row = (u: number, o = 0, z?: number): V3[] => Array.from({ length: n }, (_, j) => G(u, j, o, z));
    b.loft('gown', m.gown, ROWS.map((u) => row(u)), { cap: [true, false], back: m.gown });
    // (the hem: a woven border as broad as a hand, that lies a little on the floor)
    b.loft('hem', m.hem, [row(0.885, 0.2), row(0.92, 0.35), row(0.965, 0.35), row(1, 0.5), row(1, 1.3, 0.3)], { back: m.gown });
    // --- THE CORSET: close velvet, and laid round it four pairs of old ribs from a breastbone, each lower one shorter
    const up = (z: number): V3 => (z < 0 ? at3(waist, hips[2], z) : z < 6.8 ? lerp3(waist, ribs, z / 6.8) : at3(ribs, cu, z - 6.8)), T = [[-1.5, 3.3, 3.7], [1, 2.9, 3.2], [5, 3.5, 4.1], [8.4, 3.9, 4.9], [11, 2.5, 4.3], [12.6, 1.5, 1.8]] as const;
    const around = (z: number, deg: number, o: number): V3 => { let i = 0; while (i < T.length - 2 && z > T[i + 1][0]) i++; const k = (z - T[i][0]) / (T[i + 1][0] - T[i][0]), x = mix(T[i][1], T[i + 1][1], k), y = mix(T[i][2], T[i + 1][2], k), f = z < 3 ? hips[0] : cf, l = z < 3 ? hips[1] : cl; return sum(up(z), mul(f, cos(deg) * (x + o)), mul(l, sin(deg) * (y + o))); };
    b.loft('bodice', m.sleeve, [-1.5, 1, 5, 8.4, 11, 12.6].map((z) => Array.from({ length: 12 }, (_, j) => around(z, j * 30, 0))), { cap: [true, true], dk: () => -0.34 });
    if (CAGE[side]) { const [mid0, rows] = CAGE[side] as readonly [number, readonly string[]]; stamp(b, m, st, 'ribs', around(5.6, 0, 0.5), rows, mid0, 5, 4.6, DOTS); }
    b.loft('neck', m.skin, [ring(at3(neck, cu, -1.6), mul(cf, 1.7), mul(cl, 1.9), 7), ring(at3(head, face[2], -4, face[0], -0.6), mul(cf, 1.5), mul(cl, 1.7), 7)], { cap: [true, true], dk: () => -0.24 });
    // --- THE COLLAR: a raven's feathers in two layers, each one stroke: long ones out over her shoulders, shorter ones on them, and short ones that stand up behind her neck; open before her throat
    for (const [k, many, long, wide, down, set] of [[0, 11, 11.4, 4.4, -0.62, 0], [1, 8, 7.6, 4.2, -0.38, 1.3]] as const) for (let j = 0; j < many; j++) {
      const deg = 66 + (j * 228) / (many - 1), sideways = Math.abs(sin(deg)), o = norm(add(mul(cf, cos(deg)), mul(cl, sin(deg)))), P = sum(neck, mul(o, 1.4 + 0.3 * k), mul(cl, sin(deg) * 1.4), mul(cu, -0.8 + set)), d = norm(sum(mul(o, 0.84 + 0.26 * sideways), mul(cu, down + 0.2 * sideways))), L = (long + (rnd(j, 3 + k) - 0.5) * 2.4) * (j === 0 || j === many - 1 ? 0.78 : 1);
      plume(b, `m${k}${j}`, k ? m.feather : m.feather, P, sum(P, mul(d, L * 0.5), mul(cu, 1.3)), sum(P, mul(d, L), mul(cu, -0.6)), add(cu, mul(o, 0.55)), wide, lit, { dk: (j % 2 ? 0.05 : -0.05) - (k ? 0 : 0.1), back: m.under, torn: rnd(j, 8) });
    }
    for (let j = 0; j < 7; j++) { const deg = 80 + (j * 200) / 6, o = norm(add(mul(cf, cos(deg)), mul(cl, sin(deg)))), P = sum(neck, mul(o, 2.0), mul(cu, -0.2)); plume(b, `n${j}`, m.feather, P, sum(P, mul(o, 1.8), mul(cu, 2.6)), sum(P, mul(o, 4.4), mul(cu, 4.6)), sum(mul(cu, -0.5), mul(o, 0.8)), 3.4, lit, { dk: j % 2 ? -0.03 : -0.1, back: m.under }); }
    // --- THE ARMS: thin, in close velvet to the wrist; round each wrist a green cloth, wound twice; long pale hands
    for (const s of [1, -1]) {
      const sh = s > 0 ? h.shL : h.shR, el = s > 0 ? h.elL : h.elR, hand = s > 0 ? h.haL : h.haR, N = s > 0 ? 'L' : 'R', holds = (s < 0 || p.on > 0.8) && !p.thrown, ud = norm(sub(el, sh)), fd = norm(sub(hand, el)), wrist = add(hand, mul(fd, holds ? -2.9 : -1.4));
      b.loft(`upper${N}`, m.sleeve, along([{ p: sh, x: 2.2, y: 2.2 }, { p: lerp3(sh, el, 0.5), x: 2.15, y: 2.15 }, { p: add(el, mul(ud, 0.7)), x: 1.9, y: 1.9 }], cu, 7), { cap: [true, true] });
      b.loft(`fore${N}`, m.sleeve, along([{ p: el, x: 1.95, y: 1.95 }, { p: lerp3(el, wrist, 0.4), x: 1.9, y: 1.9 }, { p: wrist, x: 1.5, y: 1.5 }], cu, 7), { cap: [true, true] });
      for (const [k, r] of [[-2.4, 1.95], [-0.9, 2.15]] as const) b.loft(`cuff${N}${k}`, m.cloth, along([{ p: add(wrist, mul(fd, k)), x: r - 0.1, y: r - 0.1 }, { p: add(wrist, mul(fd, k + 1.5)), x: r, y: r }], cu, 8), { cap: [true, true], dk: () => (k < -1 ? -0.08 : 0.08) });
      if (holds) {
        // (closed round the haft: the back of the hand, four fingers laid over one another round it, the thumb across them)
        const g = h.way, reach = sq(fd, g, cl), bh = cross(g, reach), e = (x: number, o: number, z: number): V3 => at3(hand, reach, x, bh, o, g, z);
        b.loft(`fist${N}`, m.skin, [[-3.2, 1.0, 1.9], [-0.9, 2.5, 2.9], [1.0, 2.7, 3.2]].map(([x, o, w]) => [e(x, o * 0.2, w), e(x, o, w * 0.6), e(x, o, -w * 0.6), e(x, o * 0.2, -w), e(x, -o * 0.7, -w * 0.6), e(x, -o * 0.7, w * 0.6)]), { cap: [true, true] });
        for (let i = 0; i < 4; i++) { const z = 2.65 - i * 1.75, r = [0.92, 1.0, 0.96, 0.84][i]; b.loft(`grip${N}${i}`, m.skin, along([{ p: e(0.6, 2.7, z), x: r, y: r }, { p: e(2.5, 1.9, z), x: r, y: r }, { p: e(3.0, -0.1, z - 0.1), x: r, y: r }, { p: e(2.0, -2.1, z - 0.2), x: r * 0.9, y: r * 0.9 }], g, 5), { cap: [true, true], dk: () => (i % 2 ? -0.05 : 0.04) }); }
        b.loft(`thumb${N}`, m.skin, along([{ p: e(-1.2, -1.6, 1.8), x: 1.0, y: 1.0 }, { p: e(0.9, -2.7, 2.6), x: 0.95, y: 0.95 }, { p: e(2.4, -2.6, 2.4), x: 0.6, y: 0.6 }], g, 5), { cap: [true, true], dk: () => 0.06 });
      } else {
        // (open, palm up: four long fingers spread and curled up at their ends, the thumb apart)
        const fwd = norm(add(fd, mul([0, 0, 1], -dot(fd, [0, 0, 1]) * 0.7))), u = sq([0, 0, 1], fwd, cf), acr = cross(u, fwd);
        b.loft(`palm${N}`, m.skin, ([[-1.2, 1.5, 1.1], [1.3, 2.5, 1.15], [3.3, 2.5, 0.8]] as const).map(([x, w, d]) => ring(at3(hand, fwd, x), mul(acr, w), mul(u, d), 6)), { cap: [true, true] });
        [-1, -0.34, 0.34, 1].forEach((k, i) => { const L = [4.4, 5.6, 5.6, 4.6][i], dir = norm(add(fwd, mul(acr, k * 0.46))), r0 = at3(hand, fwd, 3.0, acr, k * 1.9), kn = add(r0, mul(dir, L * 0.52)), tip = sum(kn, mul(dir, L * 0.36), mul(u, 2.6)); b.loft(`finger${N}${i}`, m.skin, along([{ p: r0, x: 0.85, y: 0.85 }, { p: kn, x: 0.8, y: 0.8 }, { p: tip, x: 0.4, y: 0.4 }], u, 5), { cap: [true, true] }); });
        b.loft(`thumb${N}`, m.skin, along([{ p: at3(hand, acr, s * 1.8, fwd, 0.8), x: 0.95, y: 0.95 }, { p: at3(hand, acr, s * 3.9, fwd, 2.4, u, 2.0), x: 0.5, y: 0.5 }], u, 5), { cap: [true, true] });
        if (s > 0 && p.on < 0.15 && !p.thrown) soul(b, m, at3(hand, fwd, 2.6, u, 1.4), t, a.flame ?? 1, side);
      }
    }
    // --- HER HEAD, and behind it the crown
    stamp(b, m, st, 'head', add(head, mul(face[2], 0.6)), HEADS[side], 7, 9, 5.2, DOTS);
    top = crown(b, m, face, head, side, t);
  }
  if (a.only !== 'her' && !p.thrown) scythe(b, m, h, p.grow, st, side);
  return { b, bones: h, top };
}

/** HER, PAINTED from one of her eight true sides. */
export function paintQueenPainted(p: Pose, side: WuSide, a: QueenAround = {}, c: Canvas = CANVAS, rim: string | null = WU_RIM): Painted {
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]), { b, bones, top } = layQueenPainted(p, side, a, st);
  const drawn = paint7(b, st, [], c.w, c.h, rim), px = drawn.px;
  if (a.only !== 'scythe') {
    const [tx, ty] = st.at(top), F = FLAME[Math.floor((a.t ?? 0) * 12) % 3], near = st.near(top);
    F.forEach((r, j) => { for (let i = 0; i < 5; i++) { const v = 'abc'.indexOf(r[i]), X = Math.round(tx) - 2 + i, Y = Math.round(ty) - 7 + j, k = Y * c.w + X; if (v < 0 || X < 0 || Y < 0 || X >= c.w || Y >= c.h || (px.d[k * 4 + 3] === 255 && drawn.z[k] > near + 2)) continue; const C = LIGHT[[2, 4, 6][v]]; px.d[k * 4] = C[0]; px.d[k * 4 + 1] = C[1]; px.d[k * 4 + 2] = C[2]; px.d[k * 4 + 3] = 255; } });
  }
  void len;
  return { px: drawn.px, drawn, bones, at: (v) => st.at(v) as readonly [number, number], edge: queenBladeLine(bones.top, bones.way, bones.blade, p.grow, 8) };
}
