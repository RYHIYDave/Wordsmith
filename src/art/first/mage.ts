// THE MAGE, DRAWN FROM NOTHING (26 December 2026, "the heroes first"): THE PAINTER. The same witch of power: the hat, the long red-pink hair, the violet robe, the staff with the cyan crystal; nothing of the older
// drawings is taken over. Her bones and stances: mage_bones.ts; what hangs loose on her: mage_loose.ts; how it is lit: art/anew_solid.ts (flat pieces under one light from the upper left, her own shadow on her).
//   frames = filmOf(RUN)                     every picture of a move, hair and cloth swung over the whole of it
//   paintMage(frames[3], 'sw')               one of them, from one of her eight sides, each turned round for real
//   ONE MAIN COLOUR, violet; ONE SECOND, the hair; deep night blue under both; cyan is only her magic: the crystal, the light in her hand, her eyes when she casts, and what those throw on her.
//   THE LINE of all heroes (the owner's pick of 26 December, evening): one dot of near-black indigo round her, inside the cyan light, and where one part ends before another; none inside one part. Her face is drawn dot by dot for each side it is seen from (mage_face.ts).
import { Px, rgba } from '../../engine/px';
import { edge } from '../kit';
import { FRIEND_RIM } from '../hero3_knight';
import { stage } from '../skin';
import type { Stage } from '../skin';
import { Solid7, along as rows, paint7, ramp7, ring, steady } from '../anew_solid';
import type { Drawn7, RGB } from '../anew_solid';
import { about, add, along, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';
import { ARM, MAGE_BUILD, SIDES, staffOf } from './mage_bones';
import type { SideName } from './mage_bones';
import { LOCKS, MANTLE_COLS, TAILS, hatFrame } from './mage_loose';
import type { MageFrame } from './mage_loose';
import { stampFace } from './mage_face';

// ---- WHAT SHE IS MADE OF: seven tones each, the colour turning toward indigo as it darkens
/** The one dark of every line in her and round her: a line that runs over two stuffs stays one line. */
const INK = '#120f2c';
const FELT = ramp7(INK, '#291a60', '#412c94', '#5c40c0', '#7c5ee2', '#a48cf6', '#d4c8ff');
const ROBE = ramp7(INK, '#371c7c', '#5228aa', '#6e3ad6', '#8c56f0', '#ae84fa', '#dac0ff');
const TUNIC = ramp7(INK, '#241450', '#351e74', '#4c2c98', '#6440b8', '#8460d4', '#ac8cec');
const LINING = ramp7(INK, '#300f40', '#4a1652', '#681e62', '#8a2c72', '#aa4484', '#c8669a');
const NIGHT = ramp7(INK, '#121c46', '#182e60', '#20467a', '#2f6490', '#5490ac', '#9cccd0');
const HAIR = ramp7(INK, '#741048', '#ae1a50', '#dc2a58', '#fa4c6c', '#ff7e88', '#ffb6b4');
const SKIN = ramp7(INK, '#7c3c58', '#b46460', '#e09476', '#f8bc98', '#ffe0c0', '#fff6e4');
const BOOT = ramp7(INK, '#381c44', '#52284e', '#6e385e', '#8a4c70', '#a86a8c', '#cc98ae');
const HOSE = ramp7(INK, '#181634', '#24224a', '#34325e', '#4a4a7c', '#6a6c9e', '#9698c0');
const LEATHER = ramp7(INK, '#36201e', '#5a3626', '#84532f', '#b07a44', '#dcae6c', '#fae4ac');
const STEEL = ramp7(INK, '#333a5e', '#545e86', '#7e8bb0', '#aebad4', '#dce6f0', '#ffffff');
const WOOD = ramp7(INK, '#221b44', '#352c60', '#4c4180', '#685c9c', '#9088c0', '#c8c2ea');
const IRON = ramp7(INK, '#22224a', '#34366a', '#4c5088', '#6c72a6', '#98a0c8', '#dce2f6');
const GEM = ramp7('#0c5c92', '#1484b0', '#22b4d0', '#40e0ee', '#8cf8f6', '#d6fffa', '#ffffff');
const DEAD = ramp7('#20264e', '#303a6c', '#46548a', '#6272a4', '#8494bc', '#a8b6d2', '#d0daea');
/** What her crystal throws on her, near and strong to far and faint (the furthest first). */
const LAMP: readonly RGB[] = ramp7('#1c4a94', '#1a78b4', '#22b0d4', '#5ce6f0', '#d0fffc', '#ffffff', '#ffffff');

export const CANVAS = { w: 260, h: 232, ax: 130, ay: 164 };
export interface MagePainted {
  px: Px; ax: number; ay: number;
  /** Where any point of her is on the picture, and how near the eye. */
  at: (p: V3) => [number, number]; near: (p: V3) => number;
  /** How near each dot is (for what BLOWS lays behind or before her). */
  z: Float32Array;
}
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const flatTo = (v: V3, n: V3): V3 => norm(sub(v, mul(n, dot(v, n))), [0, 0, 1]);

/** A cloth of rows of points (waist to hem, left round) between the columns a and b, its two sides of two stuffs; each column of it one long plane. */
function sheet(b: Solid7, name: string, m: number, back: number, P: readonly (readonly V3[])[], a: number, z: number, o: { smooth?: number; /** How many columns beside it a plane's turn is the mean of. */ wide?: number; dk?: (i: number, j: number) => number } = {}): void {
  const R = P.length, n = P[0].length, W = o.smooth ?? 2, cols: number[] = [];
  for (let j = a; j < z; j++) cols.push(j);
  const nn = cols.map((j) => Array.from({ length: R - 1 }, (_, i) => { const k = (j + 1) % n; return cross(sub(P[i + 1][k], P[i][j]), sub(P[i][k], P[i + 1][j])); }));
  cols.forEach((j, c) => {
    const k = (j + 1) % n;
    for (let i = 0; i < R - 1; i++) {
      let N: V3 = [0, 0, 0];
      for (let e = Math.max(0, c - (o.wide ?? 0)); e <= Math.min(cols.length - 1, c + (o.wide ?? 0)); e++) for (let q = Math.max(0, i - W); q <= Math.min(R - 2, i + W); q++) N = add(N, nn[e][q]);
      N = norm(N, norm(nn[c][i]));
      const dk = o.dk?.(i, c) ?? 0, u0 = i / (R - 1), u1 = (i + 1) / (R - 1), v0 = c / cols.length, v1 = (c + 1) / cols.length;
      b.tri(name, m, P[i][j], P[i + 1][j], P[i + 1][k], dk, back, [u0, v0, u1, v0, u1, v1], N);
      b.tri(name, m, P[i][j], P[i + 1][k], P[i][k], dk, back, [u0, v0, u1, v1, u0, v1], N);
    }
  });
}
/** A skin open at its ends, its outside of one stuff and its inside of another, whichever way round its rings were laid. */
function shell(b: Solid7, name: string, m: number, back: number, R: readonly (readonly V3[])[], dk?: (i: number, j: number) => number): void {
  const mid0 = (r: readonly V3[]): V3 => mul(r.reduce((a, p) => add(a, p), [0, 0, 0] as V3), 1 / r.length);
  let out = 0;
  for (let i = 0; i < R.length - 1; i++) { const c = lerp3(mid0(R[i]), mid0(R[i + 1]), 0.5); for (let j = 0; j < R[0].length; j++) { const k = (j + 1) % R[0].length; out += dot(cross(sub(R[i + 1][k], R[i][j]), sub(R[i][k], R[i + 1][j])), sub(lerp3(R[i][j], R[i + 1][k], 0.5), c)); } }
  b.loft(name, m, out < 0 ? R.map((r) => [...r].reverse()) : R, { back, dk });
}
/** A rounded thing along points: `r` its half-widths at each. */
const tube = (b: Solid7, name: string, m: number, ps: readonly { p: V3; x: number; y: number; o?: number }[], ref: V3, n = 6, turn = 0, dk = 0): void => b.loft(name, m, rows(ps, ref, n, turn), { cap: [true, true], dk: () => dk });

/** WHAT IS NEAR IS LARGER, a little: by this much for each length nearer along the floor. A hand held out to the eye grows by a sixth. */
const NEARER = 0.0056;
function nearLarger(st: Stage): Stage {
  const [ox, oy] = st.at([0, 0, 0]);
  const at: Stage['at'] = (p) => { const [x, y] = st.at(p), k = 1 + NEARER * st.near([p[0], p[1], 0]); return [ox + (x - ox) * k, oy + (y - oy) * k]; };
  return { ...st, at };
}

/** Something laid into her solid before it is painted (the sheet of light her crystal sweeps): its own stuffs, among her own planes. */
export type With = (b: Solid7, f: MageFrame, st: Stage) => void;
export type Size = { w: number; h: number; ax: number; ay: number };
/** Her solid under the light, before what is laid on the picture itself: her face, the light in her hand, the friend's edge. */
export function drawMage(f: MageFrame, side: SideName, size: Size, extra?: With): { dr: Drawn7; st: Stage; b: Solid7 } {
  const { s, more, loose } = f, st = nearLarger(stage(SIDES[side], size.ax, size.ay, size)), b = new Solid7();
  b.dotsOwn = true; b.sun = 0.52;
  const pow = Math.max(0, more.power);
  const calm = [0, 1, 2, 3, 4, 5, 6];
  const M = {
    felt: b.stuff({ ramp: FELT, seam: 1.6, whole: 16, gain: 1.12, lift: 0.02, edge: true, takes: 0.7 }),
    under: b.stuff({ ramp: FELT, seam: 1.6, whole: 9, steps: [0, 1, 1, 1, 2, 2, 2], takes: 0.9 }),
    robe: b.stuff({ ramp: ROBE, seam: 1.4, whole: 14, gain: 1.12, lift: 0.03, edge: true, takes: 0.8 }),
    tunic: b.stuff({ ramp: TUNIC, seam: 1.4, whole: 9, takes: 0.8 }),
    lining: b.stuff({ ramp: LINING, seam: 1.4, whole: 9, lift: -0.06, takes: 0.9 }),
    night: b.stuff({ ramp: NIGHT, seam: 1.4, whole: 8, lift: -0.02, takes: 0.8 }),
    nightIn: b.stuff({ ramp: NIGHT, seam: 1.4, whole: 8, steps: [0, 0, 1, 1, 1, 1, 1] }),
    hair: b.stuff({ ramp: HAIR, seam: 1.1, whole: 7, steps: [1, 2, 3, 3, 4, 4, 5], gain: 1.18, lift: 0.015, edge: true, takes: 0.5 }),
    hairIn: b.stuff({ ramp: HAIR, seam: 1.1, whole: 8, steps: [1, 1, 1, 2, 2, 2, 3], takes: 0.6 }),
    skin: b.stuff({ ramp: SKIN, seam: 1.2, whole: 5, lift: 0.06, least: 1, takes: 0.35, bold: 1.3 }),
    boot: b.stuff({ ramp: BOOT, seam: 1.4, whole: 8, steps: [0, 1, 2, 3, 4, 4, 5], gain: 1.1, takes: 0.5 }),
    hose: b.stuff({ ramp: HOSE, seam: 1.4, whole: 8, steps: [0, 1, 2, 3, 3, 4, 4], takes: 0.5 }),
    leather: b.stuff({ ramp: LEATHER, seam: 1, whole: 6, steps: [0, 1, 2, 2, 3, 4, 5], takes: 0.5 }),
    steel: b.stuff({ ramp: STEEL, seam: 1, whole: 4, gain: 1.2, gloss: 0.9, takes: 0.8, bold: 1.4 }),
    wood: b.stuff({ ramp: WOOD, seam: 1.2, whole: 5, gain: 1.15, bold: 1.5, takes: 0.7 }),
    horn: b.stuff({ ramp: IRON, seam: 1, whole: 5, gain: 1.2, takes: 0.5, bold: 1.5 }),
    gem: b.stuff({ ramp: pow > 0.02 ? GEM : DEAD, glows: true, takes: 0, bold: 1.5, paint: (u, v, t) => { const c = [3, 4, 2, 3, 5, 2][Math.min(5, Math.floor(v * 6))] + (t >= 5 ? 1 : t <= 1 ? -1 : 0) + (u > 0.66 ? 1 : 0) + (pow > 2 ? 1 : 0); return Math.max(1, Math.min(6, c)) - t; } }),
  };
  void calm;
  const B = MAGE_BUILD, [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  const C = (c: V3, x: number, y: number, z: number): V3 => add(c, along(s.chest, [x, y, z])), H = (c: V3, x: number, y: number, z: number): V3 => add(c, along(s.hips, [x, y, z]));

  // ================ HER TRUNK: a hip, a small waist, ribs, a bosom, square shoulders
  const bust = (d: number): number => { const q = Math.abs(((d + 540) % 360) - 180); return 1 + (q < 66 ? 0.2 * Math.cos(((q - 30) / 36) * 90 * D) : 0); };
  const N = 12, T0 = 15;
  b.loft('trunk', M.robe, [
    ring(H(s.pelvis, 0, 0, -3), mul(hf, 4.2), mul(hl, 5.2), N, undefined, T0),
    ring(H(s.pelvis, 0, 0, 0.6), mul(hf, 4.8), mul(hl, 6.3), N, undefined, T0),
    ring(H(s.pelvis, 0, 0, 3.6), mul(hf, 4), mul(hl, 5.2), N, undefined, T0),
    ring(add(s.waist, mul(s.belly[2], 0.6)), mul(s.belly[0], 3.2), mul(s.belly[1], 3.9), N, undefined, T0),
    ring(add(s.ribs, mul(cu, 0.4)), mul(cf, 3.8), mul(cl, 4.7), N, undefined, T0),
    ring(C(s.ribs, 0.3, 0, 3.2), mul(cf, 4.6), mul(cl, 5.5), N, bust, T0),
    ring(C(s.ribs, 0.3, 0, 5), mul(cf, 4.6), mul(cl, 5.9), N, bust, T0),
    ring(C(s.ribs, 0, 0, 7), mul(cf, 3.9), mul(cl, 6.4), N, undefined, T0),
    ring(C(s.neck, -0.3, 0, -0.3), mul(cf, 2.8), mul(cl, 5), N, undefined, T0),
    ring(C(s.neck, -0.2, 0, 0.8), mul(cf, 2), mul(cl, 2.4), N, undefined, T0),
  ], { cap: [true, true] });
  // (the darker front of her bodice, laced shut: a long shield of the tunic's cloth from her breast to her belt)
  { const p = (x: number, y: number, z: number, c: V3 = s.ribs): V3 => C(c, x, y, z);
    b.loft('stomacher', M.tunic, [[p(5.7, 2.6, 5.4), p(6.5, 0, 5.2), p(5.7, -2.6, 5.4)], [p(5.7, 1.9, 2.6), p(6.3, 0, 2.6), p(5.7, -1.9, 2.6)], [p(4.3, 1.1, -1), p(4.8, 0, -1), p(4.3, -1.1, -1)]], { open: true }); }
  // (her throat and the hollow under it, bare)
  { const p = (x: number, y: number, z: number): V3 => C(s.neck, x, y, z);
    b.loft('throat', M.skin, [[p(1.6, 3.1, 0.9), p(3.3, 0, 0.3), p(1.6, -3.1, 0.9)], [p(3.9, 2.2, -1.6), p(4.7, 0, -1.9), p(3.9, -2.2, -1.6)], [p(5.2, 0.6, -4), p(5.4, 0, -4.2), p(5.2, -0.6, -4)]], { open: true }); }
  tube(b, 'neck', M.skin, [{ p: add(s.neck, mul(s.upper[2], -0.6)), x: 2.3, y: 2.3 }, { p: lerp3(s.neck, s.skull, 0.6), x: 1.9, y: 1.9 }, { p: add(s.skull, mul(s.face[2], 0.6)), x: 1.9, y: 1.9 }], s.face[0], 8, 22.5, -0.05);

  // ================ BELT, buckle, tunic, tails
  b.loft('belt', M.leather, [
    ring(add(s.waist, mul(hu, 0.4)), mul(hf, 4.1), mul(hl, 4.8), 12, undefined, T0), ring(H(s.pelvis, 0, 0, 4.4), mul(hf, 5.1), mul(hl, 6.1), 12, undefined, T0), ring(H(s.pelvis, 0, 0, 2.6), mul(hf, 5.5), mul(hl, 6.7), 12, undefined, T0)], {});
  b.block('buckle', M.steel, H(s.pelvis, 5.5, 0, 4), mul(hf, 0.8), mul(hl, 1.9), mul(hu, 1.7));
  { const T = loose.tunic; sheet(b, 'tunic', M.tunic, M.lining, T, 0, T[0].length, { smooth: 2 }); }
  { let at = 0;
    TAILS.forEach((t, i) => { sheet(b, `tail${i}`, M.robe, M.lining, loose.tails, at, at + t.length - 1, { smooth: 2 }); at += t.length; }); }

  // ================ HER LEGS: dark hose, tall boots with a turned cuff and a heel
  for (const L of [true, false]) {
    const hip = L ? s.hipL : s.hipR, kn = L ? s.kneeL : s.kneeR, an = L ? s.ankleL : s.ankleR, toe = L ? s.toeL : s.toeR, heel = L ? s.heelL : s.heelR, n = L ? 'L' : 'R';
    const fw = norm(sub(kn, lerp3(hip, an, 0.5)), norm(sub(toe, heel))), sh = norm(sub(an, kn));
    const front = norm(add(flatTo(norm(sub(toe, heel)), sh), mul(flatTo(fw, sh), 0.6)));
    tube(b, `thigh${n}`, M.hose, [{ p: add(hip, [0, 0, 1]), x: 4.4, y: 4.2 }, { p: lerp3(hip, kn, 0.35), x: 4.4, y: 4 }, { p: lerp3(hip, kn, 0.75), x: 3.4, y: 3.2 }, { p: lerp3(hip, kn, 1.03), x: 3, y: 2.8 }], front, 8, 22.5);
    const along7 = (k: number): V3 => lerp3(kn, an, k);
    tube(b, `boot${n}`, M.boot, [{ p: along7(-0.1), x: 3.4, y: 3.2, o: 0.2 }, { p: along7(0.1), x: 3.4, y: 3.3, o: -0.1 }, { p: along7(0.34), x: 3.5, y: 3.2, o: -0.8 }, { p: along7(0.7), x: 2.4, y: 2.2, o: -0.2 }, { p: along7(1), x: 2.2, y: 2 }], front, 8, 22.5);
    tube(b, `cuff${n}`, M.boot, [{ p: along7(-0.16), x: 4.1, y: 3.9, o: 0.2 }, { p: along7(0.06), x: 4.5, y: 4.2, o: 0.1 }], front, 8, 22.5, 0.08);
    const way = norm(sub(toe, heel)), up = flatTo(sub(kn, an), way), sd = cross(up, way), ft = (a: number, w: number, h0: number, h1: number): V3[] => { const c = add(heel, mul(way, a)); return [add(c, add(mul(sd, w), mul(up, h0))), add(c, add(mul(sd, w * 0.8), mul(up, h1))), add(c, add(mul(sd, -w * 0.8), mul(up, h1))), add(c, add(mul(sd, -w), mul(up, h0)))]; };
    const l = len(sub(toe, heel));
    b.loft(`foot${n}`, M.boot, [ft(-0.4, 1.4, -0.2, 2.8), ft(1.4, 1.7, -0.2, 3.9), ft(l * 0.5, 1.8, 0.7, 3.4), ft(l * 0.78, 2.1, -0.2, 2.1), ft(l + 0.4, 1.4, -0.1, 1.3), ft(l + 1.8, 0.4, 0.1, 0.7)], { cap: [true, true] });
  }

  // ================ HER ARMS: a close sleeve to the elbow, then wide as a bell, its end hanging; plum glove; hands
  const way = staffOf(s, more.slide);
  for (const L of [true, false]) {
    const sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, ha = L ? s.handL : s.handR, n = L ? 'L' : 'R', hang = L ? loose.sleeveL : loose.sleeveR;
    const fa = norm(sub(ha, el)), ua = norm(sub(el, sh)), ref = norm(sub(mul(cf, 1), mul(cu, -0.2)));
    tube(b, `arm${n}`, M.robe, [{ p: lerp3(sh, el, -0.1), x: 2.8, y: 2.8 }, { p: lerp3(sh, el, 0.2), x: 3, y: 2.9 }, { p: lerp3(sh, el, 0.7), x: 2.5, y: 2.5 }, { p: lerp3(sh, el, 1.04), x: 2.5, y: 2.5 }], ref, 7, 0);
    void ua;
    const wrist = lerp3(el, ha, 0.86), sideways = norm(cross(fa, Math.abs(fa[2]) > 0.95 ? cf : [0, 0, 1])), down = flatTo(mul(cross(fa, sideways), cross(fa, sideways)[2] > 0 ? -1 : 1), fa), nS = 10;
    const mouth = lerp3(el, ha, 0.64), D3 = sub(hang, mouth);
    const lay = (c: V3, rx: number, rd: number, pull: number, grow = 0): V3[] => Array.from({ length: nS }, (_, j) => {
      const a = ((j + 0.5) / nS) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), low = Math.max(0, y) ** 1.6;
      return add(add(c, add(mul(sideways, x * rx * (1 - low * 0.3)), mul(down, y * rd))), mul(add(D3, mul(fa, grow)), low * pull));
    });
    const S = [lay(lerp3(el, ha, -0.1), 2.4, 2.4, 0), lay(lerp3(el, ha, 0.1), 2.9, 2.9, 0.06), lay(lerp3(el, ha, 0.36), 3.3, 3.3, 0.4), lay(mouth, 3.9, 3.5, 0.92)];
    shell(b, `sleeve${n}`, M.robe, M.lining, S);
    // (the glove in it)
    tube(b, `glove${n}`, M.boot, [{ p: lerp3(el, ha, 0.36), x: 2.1, y: 2.1 }, { p: wrist, x: 1.65, y: 1.65 }, { p: lerp3(el, ha, 0.95), x: 1.7, y: 1.7 }], ref, 6);
    const off = L ? Math.hypot(...sub(add(way.grip, mul(way.way, dot(sub(ha, way.grip), way.way))), ha)) : 0;
    // (the fingers of an open hand lie together, a little cupped, until it is thrown wide)
    // (off the staff and not open: loosely closed, its thumb ahead and up)
    if (L && off > 2.5 && more.open < 0.15) fist(b, M.skin, M.boot, add(ha, mul(fa, 1.4)), flatTo([0.8, 0, 0.6], fa), sub(lerp3(el, ha, 0.7), ha), L);
    else if (L && off > 2.5) openHand(b, M.skin, M.boot, ha, fa, more, 0.88 + 0.26 * clamp(more.open));
    else { const g = L ? add(way.grip, mul(way.way, dot(sub(ha, way.grip), way.way))) : way.grip; fist(b, M.skin, M.boot, g, way.way, sub(lerp3(el, ha, 0.7), g), L); }
  }

  // ================ THE MANTLE over her shoulders, torn, night blue
  sheet(b, 'mantle', M.night, M.nightIn, loose.mantle, 0, MANTLE_COLS.length - 1, { smooth: 3, wide: 1 });
  b.loft('collar', M.night, [ring(add(s.neck, along(s.upper, [-0.6, 0, 0.6])), mul(s.upper[0], 3.5), mul(s.upper[1], 4), 10), ring(add(s.neck, along(s.upper, [-0.8, 0, 2.3])), mul(s.upper[0], 3.1), mul(s.upper[1], 3.5), 10)], { dk: () => 0.05 });

  // ================ HER HEAD AND HAIR
  const [ff, fl, fu] = s.face, F = (x: number, y: number, z: number): V3 => add(s.head, along(s.face, [x, y, z])), hr = B.headR;
  b.loft('face', M.skin, [
    ring(F(2.6, 0, -hr[2] + 0.2), mul(ff, 1.5), mul(fl, 1.2), 10), ring(F(1.4, 0, -4.2), mul(ff, 3.2), mul(fl, 2.7), 10), ring(F(0.6, 0, -2), mul(ff, 4.4), mul(fl, 4), 10), ring(F(0.2, 0, 0.6), mul(ff, 4.8), mul(fl, 4.5), 10),
    ring(F(0, 0, 3), mul(ff, 4.7), mul(fl, 4.4), 10), ring(F(-0.4, 0, 5.2), mul(ff, 3), mul(fl, 3), 10)], { cap: [true, true] });
  // (the hair close on her head: the back of it and the sides, a wave swept over her brow)
  { const cap = (z: number, x: number, y: number, open: number): V3[] => Array.from({ length: 13 }, (_, j) => { const a = (open + ((360 - 2 * open) * j) / 12) * D; return F(-0.5 + Math.cos(a) * x, Math.sin(a) * y, z); });
    b.loft('hair', M.hair, [cap(4.6, 5.2, 4.9, 20), cap(2.4, 5.7, 5.4, 34), cap(-0.4, 5.6, 5.3, 58), cap(-3.2, 5, 4.6, 74), cap(-5, 4, 3.6, 92)], { open: true, back: M.hair });
    b.loft('hair', M.hair, [[F(3, 4.9, 3.4), F(5.5, 2.6, 4), F(6, -0.6, 4), F(5, -3.6, 3.8)], [F(2.8, 5.3, 0.6), F(5.4, 3.4, 1.9), F(6, 0.4, 3), F(5.2, -3.4, 3)]], { open: true, back: M.hair }); }
  LOCKS.forEach((L, i) => {
    if (!L.front) return;
    const P = loose.hair[i], n = P.length - 1;
    const outw = (p: V3): V3 => { const c = add(s.neck, mul(cu, Math.min(0, dot(sub(p, s.neck), cu)))); return sub(p, c); };
    const R = P.map((p, k) => {
      const u = k / n, wide = L.wide * (u < 0.55 ? 0.72 + 0.62 * Math.sin((u / 0.55) * 1.5708) : 1.34 * (1 - ((u - 0.55) / 0.45) ** 1.5)) + 0.12, t = norm(sub(P[Math.min(n, k + 1)], P[Math.max(0, k - 1)])), x = flatTo(outw(p), t), y = cross(t, x);
      return ring(p, mul(x, Math.max(0.1, L.deep * (wide / L.wide))), mul(y, wide), 6, undefined, 0);
    });
    b.loft('hair', M.hair, R, { cap: [true, true], dk: () => [0.03, -0.02, 0.02, -0.02, 0.05, -0.05, 0, 0.04, -0.03][i] });
  });

  // (THE MANE: one mass from ear to ear, folded into great locks: a ridge down the middle of each, a notch between two, every lock to a point of its own)
  { const order = [2, 4, 6, 8, 7, 5, 3], cols: V3[][] = [], n = loose.hair[2].length;
    const spine = (p: V3): V3 => add(s.neck, mul(cu, Math.min(2, dot(sub(p, s.neck), cu))));
    const push = (p: V3, k: number): V3 => add(p, mul(norm(sub(p, spine(p)), mul(cf, -1)), k));
    const cut = (c: readonly V3[], k: number): V3[] => Array.from({ length: n }, (_, i) => { const u = (i / (n - 1)) * k * (n - 1), q = Math.min(n - 2, Math.floor(u)); return lerp3(c[q], c[q + 1], u - q); });
    order.forEach((o, i) => {
      const c = loose.hair[o], L = LOCKS[o];
      if (i === 0) cols.push(cut(c, 0.6).map((p, q) => push(add(p, mul(norm(sub(c[q], loose.hair[order[1]][q])), 2.2)), -0.6)));
      cols.push(c.map((p, q) => push(p, q === 0 ? 0.4 : L.deep * (1 - 0.6 * (q / (n - 1)) ** 2))));
      const nx = order[i + 1];
      if (nx !== undefined) { const m2 = c.map((p, q) => lerp3(p, loose.hair[nx][q], 0.5)); const R = c.map((p, q) => (len(sub(p, spine(p))) + len(sub(loose.hair[nx][q], spine(loose.hair[nx][q])))) / 2);
        cols.push(cut(m2.map((p, q) => push(p, R[q] * 0.99 - len(sub(p, spine(p))) - (q ? 0.3 + 0.12 * q : 0))), [0.93, 0.66, 0.95, 0.95, 0.7, 0.93][i % 6])); }
      else cols.push(cut(c, 0.6).map((p, q) => push(add(p, mul(norm(sub(c[q], loose.hair[order[i - 1]][q])), 2.2)), -0.6)));
    });
    const P = Array.from({ length: n }, (_, i) => cols.map((c) => c[i]));
    sheet(b, 'hair', M.hair, M.hairIn, P, 0, cols.length - 1, { smooth: 1, dk: (_i, c) => [-0.05, 0.05, -0.04, 0.04, -0.05, 0.05, -0.04][Math.floor(c / 2)] ?? 0 }); }

  // ================ THE HAT: a broad brim bent up before her brow and down at the sides, a tall cone that breaks and falls over behind
  { const h = hatFrame(s), at = (x: number, y: number, z: number): V3 => add(h.c, along(h.r, [x, y, z])), n = 20;
    // (from the front round to both ears it stands up, so that her face is free from every side, she being seen from above; behind it hangs)
    // (a blast before her throws it up)
    const blown = clamp((-dot(f.air, h.r[0]) - 200) / 500) * (0.62 + 0.38 * clamp((-dot(f.air, h.r[0]) - 1800) / 700));
    const brim = (k: number): V3[] => Array.from({ length: n }, (_, j) => {
      const a = (j / n) * 360, c = Math.cos(a * D), q = Math.sin(a * D), fore = clamp(c + 0.35), up = blown * clamp(c * 1.4) ** 1.2, far = k * (7.4 + 2.2 * Math.abs(q) + 1.6 * Math.max(0, -c) - 0.6 * Math.max(0, c) + 0.9 * Math.sin(3 * a * D + 0.7));
      const lift = k ** 1.4 * (3.2 + 1.9 * fore + 1.5 * Math.sin(2 * a * D + 0.4) - 5.6 * clamp(-c) ** 1.4 + 5.5 * up);
      return at(c * (5.3 + far * (0.92 - 0.34 * up)), q * (5 + far * 0.98), lift);
    });
    b.loft('brim', M.felt, [brim(0), brim(0.35), brim(0.7), brim(1)], { back: M.under });
    // (its edge has a thickness)
    b.loft('brim', M.felt, [brim(1), brim(1).map((p) => add(p, mul(h.r[2], -0.7)))], { dk: () => 0.1, back: M.under });
    const tip = loose.hat, cone = [
      { p: at(0, 0, -0.4), x: 5.6, y: 5.3 }, { p: at(-0.1, 0, 3.4), x: 5.1, y: 4.8 }, { p: at(-0.4, 0, 8), x: 4.5, y: 4.2 }, { p: at(-0.9, -0.2, 13.5), x: 3.6, y: 3.5 }, { p: tip[0], x: 2.9, y: 2.9 }, { p: tip[1], x: 1.9, y: 2 }, { p: tip[2], x: 0.35, y: 0.35 }];
    b.loft('cone', M.felt, rows(cone, h.r[0], 9, 10), { cap: [false, true] });
    b.loft('band', M.leather, [ring(at(0, 0, 0.1), mul(h.r[0], 6), mul(h.r[1], 5.7), 12), ring(at(-0.1, 0, 2.9), mul(h.r[0], 5.7), mul(h.r[1], 5.4), 12)], {});
  }

  // ================ THE STAFF
  if (STAVE === 'plain') staff(b, M, s, way); else stave(b, M, s, way, f.t, pow);
  const lampAt = way.crystal;
  if (pow > 0.02) {
    b.bulb = { at: lampAt, r: 5 + 8 * Math.min(3, pow) + 9 * clamp(pow - 1.6, 0, 1.4), k: 0.14 + 0.23 * Math.min(3, pow), ramp: STAVE === 'rod' ? HEARTH : LAMP, skip: /gem|prong|shaft/ };
  }
  if (more.light > 0.05) b.glows.push({ a: add(s.handL, mul(palmOf(more), 3)), b: add(s.handL, mul(palmOf(more), 4)), r: 4 + 3 * more.light, k: 0.34 + 0.32 * Math.min(2, more.light) });

  extra?.(b, f, st);
  // (the whole of her as one body: lighter toward the light, darker away from it)
  { const rx = norm([st.at([1, 0, 0])[0] - st.at([0, 0, 0])[0], st.at([0, 1, 0])[0] - st.at([0, 0, 0])[0], 0]), c = add(s.pelvis, [0, 0, 8]), eye = st.eye;
    b.tris.forEach((t, i) => { const p = mul(add(t.p[0], add(t.p[1], t.p[2])), 1 / 3), d = sub(p, c), k = clamp((-dot(d, rx) * 0.8 + d[2] * 0.62) / 26, -1, 1); (b.tris as { dk: number }[])[i].dk = t.dk + 0.07 * k + 0.055 * Math.abs(dot(t.n, eye)); }); }

  const dr = paint7(b, st, [], size.w, size.h, null);
  return { dr, st, b };
}
function finish(f: MageFrame, side: SideName, size: Size, d: { dr: Drawn7; st: Stage; b: Solid7 }, rim: boolean): MagePainted {
  const { dr, st, b } = d;
  stampFace(dr, st, b, f.s, f.more, SIDES[side]);
  handLight(dr, st, f);
  if (rim) edge(dr.px, FRIEND_RIM);
  return { px: dr.px, ax: size.ax, ay: size.ay, at: (p) => { const q = st.at(p); return [q[0], q[1]]; }, near: (p) => st.near(p), z: dr.z };
}
/** ONE PICTURE of her. `rim`: the friend's one dot of light round her (yes, if not said). */
export function paintMage(f: MageFrame, side: SideName, size: Size = CANVAS, o: { rim?: boolean; with?: With } = {}): MagePainted {
  return finish(f, side, size, drawMage(f, side, size, o.with), o.rim !== false);
}
/** A WHOLE MOVE, picture by picture, for the baking: a dot of one and the same part takes the middle one of its tones over the pictures beside it, so that no plane blinks (`steady`). `loops`: the last leads into the first. */
export function paintMove(F: readonly MageFrame[], side: SideName, loops: boolean, size: Size = CANVAS, o: { rim?: boolean; wide?: number; with?: With } = {}): MagePainted[] {
  const D7 = F.map((f) => drawMage(f, side, size, o.with)), n = F.length, wide = o.wide ?? 2;
  const calm = D7.map((_, i) => {
    const near: Drawn7[] = [];
    let self = 0;
    for (let k = -wide; k <= wide; k++) { const j = loops ? (i + k + n) % n : i + k; if (j < 0 || j >= n) continue; if (k === 0) self = near.length; near.push(D7[j].dr); }
    return steady(near, self, wide);
  });
  return D7.map((d, i) => finish(F[i], side, size, { ...d, dr: { ...d.dr, px: calm[i] } }, o.rim !== false));
}

/** The way her open hand's palm faces. */
export const palmOf = (m: { palmAz: number; palmEl: number }): V3 => [Math.cos(m.palmEl * D) * Math.cos(m.palmAz * D), Math.cos(m.palmEl * D) * Math.sin(m.palmAz * D), Math.sin(m.palmEl * D)];

/** HER OPEN HAND: a palm, four long fingers that spread and bend round what they hold, a thumb; the glove ends at the knuckles. */
function openHand(b: Solid7, skin: number, glove: number, ha: V3, fa: V3, more: { open: number; palmAz: number; palmEl: number }, k: number): void {
  const P = palmOf(more), up = flatTo(add(mul(fa, 0.75), [0, 0, 0.75 * clamp(P[2] * 1.4)]), P), T = cross(P, up), at = (u: number, t: number, p: number): V3 => add(ha, add(mul(up, u * k), add(mul(T, t * k), mul(P, p * k))));
  const op = clamp(more.open);
  const q = (u: number, w: number, th: number): V3[] => [at(u, w, th), at(u, w, -th), at(u, -w, -th), at(u, -w, th)];
  b.loft('palm', glove, [q(-1.6, 1.4, 1), q(0.6, 2.2, 1.1), q(2.9, 2.5, 0.9)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const t = 2 - i * 1.35, sp = (t / 2) * (0.08 + 1.2 * Math.max(0, op - 0.55)), l = [5, 5.9, 5.5, 4.4][i] * 1.2, cur = op > 0.5 ? 0.62 + (1 - op) * 0.5 : 0.87 + (0.5 - op) * 2;
    const d1 = norm(add(up, add(mul(T, sp), mul(P, cur * 0.4)))), d2 = norm(add(mul(up, 1 - cur * 0.45), add(mul(T, sp * 0.7), mul(P, cur)))), a = at(2.7, t, 0.1), m = add(a, mul(d1, l * 0.52 * k)), e = add(m, mul(d2, l * 0.5 * k));
    tube(b, 'fingers', skin, [{ p: a, x: 0.95 * k, y: 0.9 * k }, { p: m, x: 0.9 * k, y: 0.85 * k }, { p: e, x: 0.5 * k, y: 0.5 * k }], P, 5, 0, i % 2 ? -0.2 : 0.05);
  }
  const a = at(-0.2, 2, 0.4), m = add(a, add(mul(T, 2.3 * k), add(mul(up, 1.5 * k), mul(P, 1 * k)))), e = add(m, add(mul(T, 0.7 * k), add(mul(up, 1.9 * k), mul(P, 1.3 * k))));
  tube(b, 'fingers', skin, [{ p: a, x: 1.1 * k, y: 1.1 * k }, { p: m, x: 0.95 * k, y: 0.95 * k }, { p: e, x: 0.55 * k, y: 0.55 * k }], P, 5);
}
/** A HAND CLOSED ROUND THE STAFF: the back of it toward the wrist, four fingers round the shaft, the thumb over them. */
function fist(b: Solid7, skin: number, glove: number, g: V3, w: V3, wrist: V3, left: boolean): void {
  const back = flatTo(wrist, w), sd = cross(w, back), n = left ? 'L' : 'R', at = (a: number, r: number, h: number): V3 => add(g, add(mul(w, h), add(mul(back, Math.cos(a) * r), mul(sd, Math.sin(a) * r))));
  const q = (h: number, r0: number, r1: number, y: number): V3[] => [at(0, r1, h), add(g, add(mul(w, h), add(mul(back, r1 * 0.8), mul(sd, y)))), add(g, add(mul(w, h), add(mul(back, r0), mul(sd, y)))), add(g, add(mul(w, h), add(mul(back, r0), mul(sd, -y)))), add(g, add(mul(w, h), add(mul(back, r1 * 0.8), mul(sd, -y))))];
  b.loft(`back${n}`, glove, [q(-2.7, 0.8, 2.9, 1.5), q(0, 0.8, 3.4, 2), q(2.7, 0.8, 2.9, 1.7)], { cap: [true, true] });
  const turn = left ? -1 : 1;
  for (let i = 0; i < 4; i++) {
    const h = 2.1 - i * 1.4, ps = [0.35, 0.95, 1.6, 2.3, 3].map((a) => ({ p: at(turn * a * 1.25, 2.1, h), x: 0.85, y: 0.8 }));
    tube(b, `grip${n}`, skin, ps, w, 5, 0, i % 2 ? -0.13 : 0.03);
  }
  tube(b, `grip${n}`, skin, [{ p: at(-turn * 0.5, 2.4, 1.6), x: 1, y: 1 }, { p: at(-turn * 1.4, 2.4, 2.4), x: 0.95, y: 0.95 }, { p: at(-turn * 2.5, 2.2, 2), x: 0.6, y: 0.6 }], w, 5);
}

// ---- THE SIX UNIQUE STAVES she may hold in place of her own (art/heroes.ts STAFF_OF_UNIQUE), each known by its head; what burns in each is the friend's light, but in the Kindling Rod, which is an honest fire.
export type Stave = 'plain' | 'crook' | 'ebb' | 'resonance' | 'rod' | 'icicle' | 'walkingstick';
let STAVE: Stave = 'plain';
/** Which staff she is painted with from now on (tools/first/mage-<staff>_lists.ts). */
export const holds = (s: Stave): void => { STAVE = s; };
const BROWN = ramp7(INK, '#36201e', '#5a3626', '#7e4e30', '#a26c42', '#c8945e', '#ecc892');
const DRIFT = ramp7(INK, '#3a3a52', '#5e6078', '#868a98', '#b0b4b8', '#d4d8d2', '#f6f6ea');
const PLUMWOOD = ramp7(INK, '#2c1638', '#45224e', '#623468', '#824c84', '#a66ea2', '#d0a0c6');
const CHAR = ramp7(INK, '#1c1620', '#2c2228', '#40323a', '#5a464c', '#7c6464', '#a88c84');
const DEEP = ramp7(INK, '#14305a', '#1e4a7e', '#3070a4', '#5098c4', '#86c4de', '#d0f0f6');
const TEAL = ramp7(INK, '#103c48', '#165a64', '#1f7e82', '#34a6a0', '#6accbe', '#b8f0e0');
const ICE = ramp7('#1c5c94', '#2c88bc', '#54b4d8', '#8cdcec', '#c0f4f6', '#ecffff', '#ffffff');
const FIRE = ramp7('#a8321c', '#d8501c', '#f27a20', '#ffac34', '#ffd868', '#fff4b4', '#ffffff');
/** What a fire throws on her. */
const HEARTH: readonly RGB[] = ramp7('#7a2c20', '#b04a24', '#e07a30', '#ffb454', '#ffe8a8', '#ffffff', '#ffffff');
function stave(b: Solid7, M: Record<string, number>, s: Skeleton, W: ReturnType<typeof staffOf>, t: number, pow: number): void {
  const w = W.way, x = norm(sub(s.across, mul(w, dot(s.across, w))), [0, 0, 1]), y = cross(w, x), at = (k: number, a = 0, c = 0): V3 => add(W.grip, add(mul(w, k + dot(sub(W.fork, W.grip), w) - 30), add(mul(x, a), mul(y, c))));
  const wood = (r: readonly RGB[]): number => b.stuff({ ramp: r, seam: 1.2, whole: 5, gain: 1.15, bold: 1.5, takes: 0.7 }), lit = (r: readonly RGB[]): number => b.stuff({ ramp: pow > 0.02 ? r : DEAD, glows: true, takes: 0, bold: 1.5, paint: (u, v, q) => Math.max(1, Math.min(6, [3, 4, 2, 3, 5, 2][Math.min(5, Math.floor(v * 6))] + (u > 0.6 ? 1 : 0) + (pow > 2 ? 1 : 0))) - q });
  const pole = (m: number, rows_: readonly (readonly [number, number, number, number])[]): void => b.loft('shaft', m, rows_.map(([k, r, a, c]) => ring(at(k, a, c), mul(x, r), mul(y, r), 6, undefined, 30)), { cap: [true, true] });
  const band = (n: string, m: number, a: number, z: number, r: number): void => b.loft(n, m, [[a, r], [z, r]].map(([k, q]) => ring(at(k), mul(x, q), mul(y, q), 6, undefined, 30)), { cap: [true, true] });
  const ball = (n: string, m: number, c: V3, r: number, N = 8): void => b.loft(n, m, [-0.92, -0.6, 0, 0.6, 0.92].map((h) => ring(add(c, mul(w, h * r)), mul(x, r * Math.sqrt(1 - h * h) + 0.15), mul(y, r * Math.sqrt(1 - h * h) + 0.15), N)), { cap: [true, true] });
  const bow = (n: string, m: number, ps: readonly (readonly [number, number, number])[], c = 0): void => tube(b, n, m, ps.map(([k, a, r]) => ({ p: at(k, a, c), x: r, y: r })), y, 6);
  const KNOTTED = [[-36, 1.1, 0.2, 0], [-26, 1.3, -0.5, 0.2], [-14, 1.35, 0.3, -0.3], [-4, 1.4, 0, 0], [5, 1.45, 0, 0], [13, 1.5, 0.5, 0.3], [20, 1.6, -0.3, -0.2], [27, 1.8, 0, 0]] as const;
  if (STAVE === 'crook') {
    const m = wood(BROWN);
    pole(m, KNOTTED); band('wrap', M.leather, -6, 6.5, 1.95); band('cordA', wood(TEAL), 22, 24.5, 2.2);
    // (the wood curls over into a hook, its end turned out a little; from the end a short chain and a cut stone)
    bow('prongC', m, [[26, 0, 1.9], [33, -1, 2], [41, -0.4, 2], [47.5, 3.4, 1.9], [50, 9.4, 1.8], [47, 15, 1.6], [41, 16.8, 1.4], [36.6, 14.4, 1.1], [35, 11.6, 0.6]]);
    const end = at(36, 13.4), stone = add(end, [0, 0, -8]);
    tube(b, 'chain', M.steel, [{ p: end, x: 0.5, y: 0.5 }, { p: add(end, [0, 0, -4.4]), x: 0.5, y: 0.5 }], [1, 0, 0], 4);
    const S: V3 = [0, 0, 1], g = (h: number, r: number): V3[] => ring(add(stone, mul(S, h)), [r, 0, 0], [0, r, 0], 6);
    b.loft('gem', lit(GEM), [g(4, 0.4), g(1.6, 3.2), g(-2, 3.4), g(-7.4, 0.25)], { cap: [true, true] });
  } else if (STAVE === 'ebb') {
    const m = wood(DRIFT);
    pole(m, KNOTTED); band('wrap', wood(TEAL), -6, 6.5, 1.95); band('cordA', wood(TEAL), 21, 25, 2.3);
    // (two crests carved like waves breaking, the one curling forward and the other back, a pearl between them)
    bow('prongA', m, [[26, 0, 2.2], [31, 6, 2.4], [38, 9.6, 2.3], [45, 9, 2], [50, 5, 1.6], [50.4, 0.6, 1.1], [47.6, -0.8, 0.4]]);
    bow('prongB', m, [[26, 0, 2.2], [30, -6, 2.4], [35, -9.6, 2.2], [40.5, -11.4, 1.8], [45, -15, 1.3], [44, -18, 0.8], [41.4, -18, 0.3]]);
    ball('gem', lit(GEM), at(40, 0), 5);
  } else if (STAVE === 'resonance') {
    const m = wood(PLUMWOOD);
    pole(m, [[-36, 1.1, 0, 0], [-4, 1.3, 0, 0], [13, 1.4, 0, 0], [27, 1.8, 0, 0]]); band('wrap', M.leather, -6, 6.5, 1.9);
    for (const k of [-24, -14, 14, 22]) band(`ring${k}`, M.steel, k, k + 1.8, 1.9);
    // (a tuning fork of steel, its tines side by side from a rounded bend, an orb held between their tips)
    bow('prongA', M.steel, [[25, 0, 2], [28.6, 4, 1.9], [33, 7, 1.7], [42, 7.2, 1.5], [53, 7.2, 1.3]]); bow('prongB', M.steel, [[25, 0, 2], [28.6, -4, 1.9], [33, -7, 1.7], [42, -7.2, 1.5], [53, -7.2, 1.3]]);
    ball('gem', lit(GEM), at(44.5), 4.6);
  } else if (STAVE === 'rod') {
    const m = wood(CHAR), f = lit(FIRE);
    pole(m, KNOTTED); band('wrap', M.leather, -6, 6.5, 1.95); for (const [k, a] of [[-22, 1], [-10, -1], [12, 1], [20, -1]]) tube(b, `gemcrack${k}`, f, [{ p: at(k - 2.4, a * 1.2, 1), x: 0.5, y: 0.5 }, { p: at(k + 2.4, a * 0.6, 1.5), x: 0.5, y: 0.5 }], y, 4);
    // (an iron cresset, its ribs curving up round the coals, and a fire standing up out of it, up whichever way she holds it)
    for (const a of [0, 72, 144, 216, 288]) { const q = add(mul(x, Math.cos(a * D)), mul(y, Math.sin(a * D))), p = (k: number, r: number): V3 => add(at(k), mul(q, r)); tube(b, `prong${a}`, M.horn, [{ p: p(26, 1), x: 1, y: 1 }, { p: p(29.5, 5), x: 1, y: 0.9 }, { p: p(34, 6.4), x: 0.9, y: 0.8 }, { p: p(38.6, 5.6), x: 0.5, y: 0.5 }], q, 5); }
    ball('gemcoal', f, at(33), 4.4);
    const step = Math.floor(t * 15), rnd = (n: number): number => { const v = Math.sin(n * 12.9898 + step * 78.233) * 43758.5453; return v - Math.floor(v); }, up = norm(add([0, 0, 1], mul(w, 0.35))), c = at(35), big = 0.8 + 0.22 * pow;
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + step, o = add(mul(x, Math.cos(a) * (i ? 2.6 : 0)), mul(y, Math.sin(a) * (i ? 2.6 : 0))), l = (i ? 8 + 5 * rnd(i) : 17 + 4 * rnd(9)) * big, sway = add(mul(x, (rnd(i + 20) - 0.5) * 5), mul(y, (rnd(i + 30) - 0.5) * 5)); tube(b, `gemfire${i}`, f, [{ p: add(c, o), x: 2.4, y: 2.4 }, { p: add(add(c, o), mul(up, l * 0.4)), x: i ? 2 : 3.2, y: i ? 2 : 3.2 }, { p: add(add(add(c, o), mul(up, l)), sway), x: 0.2, y: 0.2 }], [1, 0, 0], 5); }
  } else if (STAVE === 'icicle') {
    pole(wood(DEEP), KNOTTED); band('wrap', M.leather, -6, 6.5, 1.95);
    const m = lit(ICE), spike = (n: string, k: number, a: number, c: number, l: number, r: number): void => b.loft(n, m, [[0, r * 0.7], [l * 0.16, r], [l * 0.55, r * 0.62], [l, 0.2]].map(([h, q]) => ring(add(at(k, a, c), mul(w, h)), mul(x, q), mul(y, q), 6)), { cap: [true, true] });
    for (const a of [-1, 1]) bow(`prong${a}`, wood(DEEP), [[24, 0, 1.8], [28, a * 4, 1.5], [31, a * 5, 0.9]]);
    spike('gem', 27, 0, 0, 30, 4.6); spike('gemB', 28, 6, 1, 13, 2.6); spike('gemC', 28, -6, -1, 10, 2.4);
  } else {
    const m = wood(BROWN);
    pole(m, [[-36, 1.3, 0.2, 0], [-26, 1.5, -0.6, 0.2], [-14, 1.5, 0.4, -0.3], [-4, 1.5, 0, 0], [5, 1.6, 0, 0], [13, 1.7, 0.7, 0.3], [20, 1.8, -0.5, -0.2], [28, 2, 0.3, 0], [36, 2.2, 0, 0]]); band('wrap', M.leather, -6, 6.5, 2);
    for (const [k, a] of [[17, 1.8], [-18, -1.6], [30, -1.8]]) ball(`knot${k}`, m, at(k, a), 1.5, 6);
    // (a round knob worn smooth by a hand; what burns is hers, not the stick's: a light in the grain of it)
    ball('knob', m, at(40), 5.4, 9);
    if (pow > 1.2) ball('gem', lit(GEM), at(41.5, 0, 0), 5.6, 9);
  }
  if (STAVE !== 'rod' && STAVE !== 'icicle') band('ferrule', M.steel, -37.4, -32, 1.7);
}

/** THE STAFF: old dark wood, thicker toward its head, knotted; bound in leather where she holds it; a steel foot; three horns of steel closed round a long cut crystal that does not touch them. */
function staff(b: Solid7, M: Record<string, number>, s: Skeleton, W: ReturnType<typeof staffOf>): void {
  const w = W.way, x = norm(sub(s.across, mul(w, dot(s.across, w))), [0, 0, 1]), y = cross(w, x), at = (k: number, a = 0, c = 0): V3 => add(W.grip, add(mul(w, k + dot(sub(W.fork, W.grip), w) - 30), add(mul(x, a), mul(y, c))));
  const shaft = [[-36, 0.95, 0.1, 0], [-26, 1.05, -0.35, 0.1], [-14, 1.15, 0.2, -0.2], [-4, 1.2, 0, 0], [5, 1.25, 0, 0], [13, 1.3, 0.35, 0.2], [20, 1.5, -0.2, -0.2], [25, 1.9, 0, 0], [29, 2.3, 0, 0], [31.5, 1.6, 0, 0]] as const;
  b.loft('shaft', M.wood, shaft.map(([k, r, a, c]) => ring(at(k, a, c), mul(x, r), mul(y, r), 6, undefined, 30)), { cap: [true, true] });
  b.loft('ferrule', M.steel, [[-37.4, 0.5], [-36, 1.4], [-32, 1.3]].map(([k, r]) => ring(at(k), mul(x, r), mul(y, r), 6, undefined, 30)), { cap: [true, true] });
  b.loft('ringA', M.steel, [[23.4, 2.2], [25.2, 2.5]].map(([k, r]) => ring(at(k), mul(x, r), mul(y, r), 6, undefined, 30)), { cap: [true, true] });
  b.loft('wrap', M.leather, [[-6, 1.55], [6.5, 1.65]].map(([k, r]) => ring(at(k), mul(x, r), mul(y, r), 6, undefined, 30)), { cap: [true, true] });
  // (the horns: two, one longer, out from the neck and round and in again over the stone, with air between)
  for (const [a, l, out] of [[0, 0.96, 10], [180, 0.8, 9]] as const) {
    const q = add(mul(x, Math.cos(a * D)), mul(y, Math.sin(a * D))), p = (k: number, r: number): V3 => add(at(k), mul(q, r));
    tube(b, `prong${a}`, M.horn, [{ p: p(26.5, 0.6), x: 1.7, y: 1.5 }, { p: p(29, out * 0.6), x: 1.7, y: 1.4 }, { p: p(32.5, out * 0.98), x: 1.5, y: 1.2 }, { p: p(30.5 + 7 * l, out * 1.08), x: 1.2, y: 1 }, { p: p(30.5 + 11.5 * l, out * 0.94), x: 0.8, y: 0.7 }, { p: p(30.5 + 15 * l, out * 0.68), x: 0.25, y: 0.25 }], q, 5);
  }
  // (the crystal: six sides, its point long and its root short; each side of it one tone)
  const cut = (k: number, r: number, t: number): V3[] => ring(at(k), mul(x, r), mul(y, r), 6, (_, j) => (j % 2 ? 0.92 : 1.06), t);
  b.loft('gem', M.gem, [cut(31.6, 0.4, 0), cut(35.4, 3.5, 0), cut(42.5, 3.9, 0), cut(54, 0.25, 0)], { cap: [true, true], dk: (i, j) => [0.02, 0.1, -0.02, -0.08, 0.05, -0.04][j] + (i === 2 ? 0.05 : i === 0 ? -0.1 : 0) });
}

/** THE LIGHT BETWEEN HER FINGERS, raw: a knot of cyan threads that turns, white where they cross; nothing burns. Held larger (`More.light` past 2) it is the orb itself: the threads wind round a ball of
 *  light that grows over her palm. Three clean tones. */
function handLight(dr: Drawn7, st: Stage, f: MageFrame): void {
  const { s, more, t } = f, px = dr.px, L = more.light;
  if (L <= 0.05 || more.open < 0.3) return;
  const r = L < 2 ? 2.3 + 1.3 * L : 4.9 + (L - 2) * 1.9, P = palmOf(more), fa = norm(sub(s.handL, s.elbowL)), c = add(add(s.handL, ARM === 'A' ? f.lit ?? [0, 0, 0] : [0, 0, 0]), add(mul(P, r + (ARM === 'A' ? 2.6 + 2.6 * clamp(2 - L) : 2.6)), mul(flatTo(add(mul(fa, 0.75), [0, 0, 0.75]), P), 2.4))), [cx, cy] = st.at(c), near = st.near(c);
  const put = (x: number, y: number, z: number, col: string): void => { const X = Math.round(x), Y = Math.round(y), k = (Y * px.w + X) * 4; if (X < 1 || Y < 1 || X >= px.w - 1 || Y >= px.h - 1 || dr.z[Y * px.w + X] > near + z + 3) return; const v = rgba(col); for (let i = 0; i < 4; i++) px.d[k + i] = i < 3 ? v[i] : 255; };
  const core = L < 2 ? 1.1 : r * 0.62, ball = Math.ceil(core);
  // (three threads round it, each a tilted ring that turns its own way; the far half first, then the light, then the near half)
  const rings = [[0.5, 0, 4.6], [1.15, 2.1, -3.8], [-0.75, 4.2, 5.4]] as const, half = (front: boolean): void => rings.forEach(([tilt, at0, turn], q) => {
    const n = Math.ceil(r * 9), spin = at0 + t * turn, wob = 1 + 0.12 * Math.sin(t * 9 + q * 2);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, u = Math.cos(a) * r * wob, v = Math.sin(a) * r, x0 = u * Math.cos(spin) - v * Math.sin(spin) * Math.cos(tilt), y0 = v * Math.sin(tilt) + u * 0.35 * Math.sin(spin + q), z0 = u * Math.sin(spin) + v * Math.cos(spin) * Math.cos(tilt);
      if (z0 > 0 !== front) continue;
      // (a thread runs out thin: a gap goes round with it)
      if (((i / n + t * 0.9 + q * 0.3) % 1) > 0.78) continue;
      put(cx + x0, cy + y0, z0, front ? (z0 > r * 0.55 ? '#d8fffc' : '#5ce6f0') : '#1f9ac0');
    }
  });
  half(false);
  for (let y = -ball; y <= ball; y++) for (let x = -ball; x <= ball; x++) { const d = Math.hypot(x, y) / (core + 0.35); if (d < 1) put(cx + x, cy + y, 0.5, d < 0.6 ? '#ffffff' : '#a8fbf8'); }
  half(true);
}
void len; void about;
