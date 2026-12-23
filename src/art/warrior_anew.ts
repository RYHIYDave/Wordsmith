// THE WARRIOR PAINTED ANEW: the same Scarf Knight, on the same bones, in the same things and the same family of colours, painted as a true
// solid under one light (art/solid_anew.ts). BEHIND A SWITCH THAT IS OFF: `WARRIOR_ANEW`; with it off nothing of the game reaches this file.
//   `paintWarriorAnew` takes exactly what art/warrior_up.ts paintWarriorUp takes (the posed skeleton, the side, what trails behind) and gives
//   back what it gives (the picture, the blade's lights, where the scarf's two ends are fixed, the blade's two points): no bone, no length and no
//   frame's time is changed here, so every list of his can be baked through it as it stands.
// HIS HELM keeps today's form to the dot (it is the owner's, after three tries): its solids are today's own, marched by the same sculptor
// (dev/sculpt.ts), and only its light is new. All else is built of flat pieces:
//   STEEL   in planes with a ridge down the middle, each plate's edge worn bright, rivets, a dent; it takes the red of his coat from below
//   MAIL    rows of rings, under the coat, down his arms, over his thighs, round his neck
//   CLOTH   the red coat pulled in at the belt, its big folds falling from the shoulders, its skirt cut into points, earth at the hem
//   LEATHER plum gloves (four fingers and a thumb closed round the grip), belt, straps at knee and shin; a pouch at the back of his left hip
import type { Light, Px } from '../engine/px';
import type { TailRoot } from '../engine/tails';
import { Sculpt, draw } from '../dev/sculpt';
import { onBack } from './carried';
import { BLADE, CYAN, hash } from './kit';
import { GREAT_BLADE } from './moves3';
import { CANVAS3, girdle, laidAlong, mid, stage } from './skin';
import type { Sheet, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { bladeLights } from './hero_warrior';
import { Heap, INK_RGB, mixRGB, paintHeap, tones } from './solid_anew';
import type { Dot, RGB, Skin } from './solid_anew';
import { BASCINET, PLAIN_SWORD, WU_RIM, WU_SPIN, spun, turnedStage } from './warrior_up';
import type { WuAround, WuFrame, WuSide } from './warrior_up';

/** THE SWITCH: OFF. On, art/warrior_up_art.ts paints every list of his through this file. */
export const WARRIOR_ANEW = { on: false };

// --- HIS COLOURS: today's own families, seven tones each, the light warm and pale, the dark going to indigo
export const WA_STEEL = tones('#1d1744', '#352d6c', '#564f99', '#827bbf', '#b1abdf', '#dedaf2', '#fffcf0');
export const WA_MAIL = tones('#15102f', '#262050', '#3d3676', '#5c549c', '#8680c0', '#b8b3dc', '#e6e0ee');
export const WA_RED = tones('#2c0a30', '#4e0f38', '#7e1636', '#b32032', '#d8342e', '#ee5a40', '#ff9a6c');
export const WA_WINE = tones('#1a0622', '#330928', '#560e2a', '#7e162e', '#9e1f32', '#c4303c', '#e25c54');
export const WA_PLUM = tones('#1a0b28', '#321538', '#53234a', '#7a3a62', '#a25a7c', '#c98a9e', '#efc6c8');
export const WA_STRAP = tones('#170c26', '#2a1734', '#432640', '#643c4a', '#8c5c56', '#b98a6e');
const EDGE_OF_LIGHT = tones('#0a4a66', '#0f7f9c', '#22b8d0', '#54e4ea', '#a4f8f4', '#e6fffa', '#ffffff');

const D = Math.PI / 180;
const HELM: V3 = [1.18, 1.26, 1.12];
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  const p = y ? add(add(c, mul(x, a)), mul(y, b)) : add(c, mul(x, a));
  return z ? add(p, mul(z, e)) : p;
};
/** A closed row of `n` points round `c`: half-lengths `a` along x, `b` along y; `sq`: 2 round, more: squarer; `more`: further out at an angle. */
function round(c: V3, x: V3, a: number, y: V3, b: number, n: number, square = 2, more?: (deg: number) => number, from = 0): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const t = from * D + (i / n) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t);
    const k = Math.pow(Math.pow(Math.abs(co), square) + Math.pow(Math.abs(si), square), -1 / square) + (more ? more((t / D) % 360) : 0);
    return at3(c, x, co * a * k, y, si * b * k);
  });
}
/** A wave of flat folds: -1 to 1, up and down in straight lines, `n` of them round 360 degrees. */
const fold = (deg: number, n: number, off = 0): number => {
  const t = (((deg * n) / 360 + off) % 1 + 1) % 1;
  return t < 0.5 ? t * 4 - 1 : 3 - t * 4;
};

const enum T { Plain, Hem, Lame, Rivet, Crease, Edge, Guard, Grip, Pommel, Buckle, Skull, Visor, Ridge, Aventail }

export function paintWarriorAnew(s: Skeleton, q: Posed, side: WuSide, B: Build, around: WuAround = {}, rim: string | null = WU_RIM): WuFrame {
  const { spin, camera: view, ax } = WU_SPIN[side];
  const turn = (p: V3): V3 => spun(p, spin);
  const st = stage(view, ax, CANVAS3.ay);
  const mine = turnedStage(st, spin);
  const eye = mine.eye;
  const h = new Heap();
  const [cf, cl, cu] = s.chest;
  const [hf, hl, hu] = s.hips;
  const away = q.stow > 0.5;
  const floor = (p: V3, least = 0): V3 => [p[0], p[1], Math.max(least, p[2])];

  // --- WHAT HE IS MADE OF -----------------------------------------------------------------------------------------------------
  /** Steel: planes; its dark takes the colours round it, its light is hard. */
  const metal = (d: Dot): number => {
    let k = d.k * 0.9 - 0.04;
    // (what it mirrors: the sky above him, a dark line where the floor begins, the red of his coat and the floor below)
    const up = -d.n[1];
    if (d.lit > 0.4) k += up > 0.35 ? 0.07 : up < -0.1 ? -0.1 : 0;
    if (d.spec > 0.975) k += 0.16;
    return k;
  };
  const steel = h.stuff({ tones: WA_STEEL, rim: 1.2, seam: 0.3, paint: (d) => {
    if (d.tag === T.Rivet) return d.lit > 0.4 ? 0.98 : 0.5;
    if (d.tag === T.Crease) return 0.02;
    // (a lame's lower edge, rolled: a dark line where the next comes out from under it)
    const k = metal(d) - (d.tag === T.Lame && d.u > 0.72 ? 0.16 : 0);
    if (k < 0.34 && d.lit < 0.5 && d.n[1] > 0 && d.p[2] > 15 && d.p[2] < 30) return mixRGB(WA_STEEL[k < 0.18 ? 1 : 2], WA_RED[2], 0.14);
    // (never so dark that a leg is lost on a dark floor)
    return k < 0.34 ? 0.17 + Math.max(0, k) * 0.5 : k;
  } });
  const mail = h.stuff({ tones: WA_MAIL, rim: 0.6, grain: true, paint: (d) => {
    // (rows of rings: a lit dot and a dark gap by turns, each row half a ring on from the last, and the dark under the row)
    const a = Math.floor(d.u), top = d.u - a < 0.5;
    return d.k * 0.7 + (top ? ((d.x + a) & 1 ? 0.15 : -0.01) : -0.08);
  } });
  const red = h.stuff({ tones: WA_RED, rim: 0.8, tint: [132, 62, 142], paint: (d) => {
    // (earth and wear along the hem)
    if (d.tag === T.Hem) return d.k * 0.86;
    return d.lit < 0.5 ? Math.max(0.2, 0.2 + d.k * 0.95) : d.k * 0.97;
  } });
  const wine = h.stuff({ tones: WA_WINE, rim: 1, seam: 0.24, tint: [110, 50, 130], paint: (d) => d.k * 0.9 - 0.02 });
  const plum = h.stuff({ tones: WA_PLUM, rim: 0.9, seam: 0.2, tint: [92, 104, 186], paint: (d) => (d.tag === T.Crease ? d.k * 0.9 - 0.14 : d.k * 0.9) });
  const strap = h.stuff({ tones: WA_STRAP, rim: 1, paint: (d) => (d.tag === T.Rivet ? WA_STEEL[d.lit > 0.4 ? 6 : 4] : d.k * 0.8) });
  // (his light gone out as he falls: the blade is steel again)
  const lamp = clamp(1 - q.out);
  const light = h.stuff({ tones: EDGE_OF_LIGHT.map((c, i) => mixRGB(WA_STEEL[Math.max(1, i - 1)], c, lamp)), rim: 0, glows: true, dull: true, paint: (d) => (d.tag === T.Edge ? 1 : d.u) });
  const buckleOf = h.stuff({ tones: tones(CYAN[0], CYAN[2], CYAN[3], '#ffffff'), rim: 0, dull: true, paint: (d) => 0.45 + 0.5 * d.k });

  /** Mail wants its rings counted, not shared out: a limb of it, its rows square to its length. */
  const mailTube = (rows: V3[][], long: number, girth: number): void => {
    const before = h.U.length;
    h.skin(rows, { ring: true });
    for (let i = before; i < h.U.length; i += 2) { h.U[i] *= long / 2; h.U[i + 1] *= Math.max(3, Math.round(girth / 2)); }
  };

  // --- THE LEGS ---------------------------------------------------------------------------------------------------------------
  const [lH, lK, lA] = B.legR;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR;
    const heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel));
    const td = norm(sub(knee, hip)), tf = sq(foot, td), ts = norm(cross(td, tf));
    const sd = norm(sub(ankle, knee)), sf = sq(foot, sd), ss = norm(cross(sd, sf));
    const out = mul(ss, dot(ss, left ? hl : mul(hl, -1)) >= 0 ? 1 : -1);
    // the thigh in mail, its great muscle in front
    h.begin(mail, `thigh${S}`);
    mailTube([0, 0.25, 0.5, 0.78, 1].map((t) => {
      const r = (lH + 0.35) * (1 - t) + (lK + 0.5) * t + (t > 0.1 && t < 0.8 ? 0.5 : 0);
      return round(at3(lerp3(hip, knee, t), tf, 0.4 * Math.sin(t * Math.PI)), tf, r, ts, r * 0.95, 12);
    }), 16, 24);
    // the greave: a ridge down the shin, two planes before and two behind, the calf's swell; open at the back on a strap
    h.begin(steel, `greave${S}`);
    const G: [number, number, number, number][] = [[0.1, 3.2, 3.1, 0], [0.32, 3.45, 3.3, -0.5], [0.62, 2.95, 2.8, -0.35], [0.86, 2.6, 2.55, 0], [1.0, 3.05, 2.9, 0]];
    const rk = lK / 3.12;
    h.skin(G.map(([t, a, b, back]) => [0, 50, 100, 145, 180, 215, 260, 310].map((deg) => {
      const c = at3(lerp3(knee, ankle, t), sf, back);
      const r = deg === 0 ? 1.12 : deg === 180 ? 0.96 : 1;
      return at3(c, sf, Math.cos(deg * D) * (a + 0.25) * r * rk, ss, Math.sin(deg * D) * (b + 0.2) * r * rk);
    })), { hard: true, ring: true });
    // (its strap and buckle, on the calf)
    h.begin(strap, `shinstrap${S}`);
    const b0 = at3(lerp3(knee, ankle, 0.5), sf, -0.45), b1 = at3(lerp3(knee, ankle, 0.62), sf, -0.4);
    const arc = (c: V3, k: number): V3[] => Array.from({ length: 9 }, (_, i) => { const a = (75 + (i * 210) / 8) * D; return at3(c, sf, Math.cos(a) * 3.55 * k * rk, ss, Math.sin(a) * 3.4 * k * rk); });
    h.skin([arc(b0, 1), arc(b1, 0.97)]);
    // the knee cop: a pointed cup, ridged, its wing on the outside, a lame under it
    const kd = norm(add(td, sd)), kf = sq(sub(tf, mul(sd, 0.001)), kd), kk = norm(add(tf, sf)), ks = norm(cross(kd, kk));
    h.begin(steel, `kneelame${S}`);
    const KA = [-105, -62, -20, 0, 20, 62, 105];
    h.skin([[1.4, 3.9], [3.9, 3.55]].map(([dn, r]) => KA.map((a) => at3(add(knee, mul(sd, dn)), sf, Math.cos(a * D) * (r + (a === 0 ? 0.35 : 0)) * rk, ss, Math.sin(a * D) * r * rk))), { hard: true });
    h.begin(steel, `knee${S}`);
    void kf;
    const cup = (y: number, r: number, f: number): V3[] => KA.map((a) => at3(knee, kk, Math.cos(a * D) * r * rk + (a === 0 ? f : 0), ks, Math.sin(a * D) * r * rk, kd, y));
    h.skin([cup(-2.9, 3.6, 0.2), cup(-1.4, 4.15, 0.6), cup(0.1, 4.3, 1.1), cup(1.7, 4.1, 0.6), cup(2.8, 3.7, 0.2)], { hard: true });
    // (the wing: a leaf of steel standing off the outside)
    const wc = at3(knee, out, 4.0 * rk, kk, 0.2);
    const wing = [[-2.7, 0], [-1.5, 2.4], [0.9, 2.6], [2.7, 0.2], [0.9, -2.0], [-1.5, -1.8]].map(([y, x]) => at3(wc, kd, y, kk, x, out, -0.25));
    h.begin(steel, `kneewing${S}`);
    for (let i = 0; i < wing.length; i++) h.flat([wing[i], wing[(i + 1) % wing.length], add(wc, mul(out, 0.85))]);
    // the shoe: a heel, an instep of laid plates, and a point at the toe; its sole flat on the floor
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot));
    const L = len(sub(toe, heel));
    const wide = around.sabatons ? 1.18 : 1;
    const nose = around.sabatons ? 1.7 : 2.7;
    const sole = add(heel, mul(fu0, -Math.min(1, Math.max(0, heel[2]))));
    // (along it from the heel, half its width, its height, and how far its crown is over its shoulders)
    const F: [number, number, number][] = [[-1.7, 1.5, 2.6], [-0.7, 2.35, 4.2], [L * 0.3, 2.6, 4.7], [L * 0.52, 2.85, 3.9], [L * 0.74, 3.0, 3.1], [L * 0.95, 2.7, 2.35], [L + nose * 0.5, 1.7, 1.6], [L + nose, 0.55, 0.9]];
    const row = ([x, w, hi]: readonly [number, number, number], up = 0): V3[] => [
      [-1, 0], [-1.02, 0.42], [-0.6, 0.86], [0, 1.04], [0.6, 0.86], [1.02, 0.42], [1, 0],
    ].map(([a, b]) => floor(at3(at3(sole, foot, x), fs, a * w * wide, fu0, b * (hi + up)), 0.02));
    h.begin(steel, `foot${S}`);
    h.skin(F.map((f) => row(f)), { hard: true });
    h.flat([...F.map((f) => row(f)[0]), ...F.map((f) => row(f)[6]).reverse()]);
    h.flat(row(F[0]));
    // (two lames over the instep, each lapping the next)
    for (const [x0, x1, w, a, b] of [[L * 0.5, L * 0.86, 2.95, 4.1, 3.0], [L * 0.1, L * 0.56, 2.75, 5.3, 4.3]] as const) {
      h.skin([row([x0, w + 0.35, a], 0.8), row([x1, w + 0.45, b], 0.95)].map((r) => r.slice(1, 6)), { hard: true, tag: T.Lame });
    }
  }

  // --- THE TRUNK: the coat over his mail, drawn in at the belt, its folds falling from the shoulders and gathered at the waist ----
  const [ribs, belly, pel] = trunkOf(B, s);
  const waist = girdle(pel, 0.55, 1.6);
  const wu = len(waist.u), wv = len(waist.v), wx = norm(waist.u), wy = norm(waist.v);
  type Row = { c: V3; x: V3; a: number; y: V3; b: number; f: number; sq: number };
  const up = (o: { c: V3; r: readonly [V3, V3, V3]; h: V3 }, k: number): V3 => add(o.c, mul(o.r[2], o.h[2] * k));
  const rows: Row[] = [
    { c: add(s.neck, mul(cu, -0.6)), x: cf, a: 3.2, y: cl, b: 4.4, f: 0, sq: 2 },
    { c: up(ribs, 0.52), x: cf, a: B.ribDeep * 0.95, y: cl, b: B.shoulderHalf * 0.86, f: 0.02, sq: 2.3 },
    { c: up(ribs, 0.3), x: cf, a: B.ribDeep + 1.1, y: cl, b: B.shoulderHalf * 0.9, f: 0.05, sq: 2.6 },
    { c: up(ribs, -0.25), x: cf, a: B.ribDeep + 1.0, y: cl, b: B.ribHalf + 1.2, f: 0.09, sq: 2.5 },
    { c: lerp3(up(ribs, -0.7), belly.c, 0.6), x: norm(add(cf, s.belly[0])), a: B.waistDeep + 1.5, y: norm(add(cl, s.belly[1])), b: B.waistHalf + 1.7, f: 0.13, sq: 2.3 },
    // (the cloth hangs a little over the belt it is pulled through)
    { c: add(waist.c, mul(hu, 1.6)), x: wx, a: wu + 0.45, y: wy, b: wv + 0.5, f: 0.1, sq: 2.1 },
    { c: add(waist.c, mul(hu, 0.6)), x: wx, a: wu - 0.3, y: wy, b: wv - 0.2, f: 0.02, sq: 2 },
  ];
  // (the folds: five over his chest and as many down his back, leaning with the turn of his chest over his hips)
  const twist = dot(cross(hf, cf), hu);
  h.begin(red, 'coat');
  h.skin(rows.map((r, i) => round(r.c, r.x, r.a, r.y, r.b, 40, r.sq, (deg) => r.f * 1.7 * fold(deg + twist * 40 * (i / 6), 6, 0.2))), { ring: true, tag: T.Plain });
  // (its open sides: mail from the arm-hole to the belt)
  for (const sgn of [1, -1]) {
    h.begin(mail, `flank${sgn}`);
    const R = rows.slice(2, 6).map((r) => [62, 78, 94, 110, 124].map((a) => {
      const t = a * sgn * D, co = Math.cos(t), si = Math.sin(t);
      const k = Math.pow(Math.pow(Math.abs(co), r.sq) + Math.pow(Math.abs(si), r.sq), -1 / r.sq) + 0.05;
      return at3(r.c, r.x, co * r.a * k, r.y, si * r.b * k);
    }));
    const b4 = h.U.length;
    h.skin(R);
    for (let i = b4; i < h.U.length; i += 2) { h.U[i] *= 5; h.U[i + 1] *= 4; }
  }

  // --- THE SKIRT: eight tails of the coat, each cut into a point, over a short skirt of mail; where they hang is today's own sum
  const lagFrom = around.past ?? around.prev ?? null;
  const lag: V3 = lagFrom ? mul(sub(s.pelvis, lagFrom.pelvis), -0.55) : [0, 0, 0];
  const lagFlat: V3 = [lag[0], lag[1], Math.max(-1.5, Math.min(1.5, lag[2]))];
  const lagLen = len(lagFlat);
  const lagC: V3 = lagLen > 7 ? mul(lagFlat, 7 / lagLen) : lagFlat;
  const wind = around.wind ?? 0;
  const hipMid = mid(s.hipL, s.hipR);
  h.begin(mail, 'hauberk');
  mailTube([
    round(waist.c, wx, wu - 0.6, wy, wv - 0.6, 18),
    round(add(hipMid, mul(hu, -0.6)), hf, B.pelvisDeep + 2.0, hl, B.pelvisHalf + 2.6, 18),
    round(add(hipMid, mul(hu, -4.4)), hf, B.pelvisDeep + 2.5, hl, B.pelvisHalf + 3.2, 18),
  ], 10, 44);
  const hem = Math.max(3.5, hipMid[2] - B.thigh * 0.64);
  const tilt = clamp((1 - Math.max(0, hu[2]) - 0.12) / 0.3);
  for (const deg of [0, 45, 90, 135, 180, -135, -90, -45]) {
    const a = deg * D;
    const outH = norm(add(mul(hf, Math.cos(a)), mul(hl, Math.sin(a)))), outFlat = norm([outH[0], outH[1], 0], [1, 0, 0]);
    const top = at3(waist.c, wx, Math.cos(a) * wu, wy, Math.sin(a) * wv);
    let far = Math.hypot(wu * Math.cos(a), wv * Math.sin(a)) + 1.6;
    const centre: V3 = [hipMid[0], hipMid[1], 0];
    for (const [hip, knee] of [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const) for (const k of [0.55, 0.8, 1.0]) {
      const pt = lerp3(hip, knee, k);
      if (pt[2] < hem - 3) continue;
      const rel: V3 = [pt[0] - centre[0], pt[1] - centre[1], 0];
      if (Math.abs(dot(rel, [-outFlat[1], outFlat[0], 0])) < 4.8 + lK) far = Math.max(far, dot(rel, outFlat) + lK + 1.9);
    }
    let low: V3 = add([centre[0] + outFlat[0] * far, centre[1] + outFlat[1] * far, hem], add(lagC, mul(outFlat, Math.sin((wind + deg / 360) * Math.PI * 2) * 0.5)));
    if (tilt > 0) {
      const sa = Math.sin(a), m = Math.abs(sa) < 0.3;
      const knee = m ? mid(s.kneeL, s.kneeR) : sa > 0 ? s.kneeL : s.kneeR, hip = m ? hipMid : sa > 0 ? s.hipL : s.hipR;
      low = lerp3(low, add(lerp3(hip, knee, 0.85), mul(outH, lK + 1.6)), tilt);
    }
    low = floor(low, 2.2);
    const dn = norm(sub(low, top)), face = sq(outFlat, dn), acr = norm(cross(dn, face));
    const tip = floor(add(low, mul(dn, 2.6 + 0.7 * Math.sin((deg + wind * 360) * D))), 0.6);
    // (one big fold down its middle, its sides turned back; it comes out from under the belt gathered and spreads as it falls)
    h.begin(red, `tail${deg}`);
    const C = [-1, -0.62, -0.2, 0.3, 0.72, 1], Z = [-0.75, 0.25, 0.95, 0.55, -0.2, -0.7];
    const at = (t: number, back = 0): V3[] => C.map((x, i) => {
      const w = 2.5 + 1.25 * t, p = lerp3(top, low, t);
      return at3(p, acr, x * w, face, Z[i] * (0.35 + 0.95 * t) + 0.35 + 0.8 * Math.sin(t * Math.PI) - back);
    });
    h.skin([0, 0.25, 0.5, 0.75, 1].map((t) => at(t)));
    h.skin([0, 0.5, 1].map((t) => at(t, 0.7)));
    // (its point, in two planes either side of the fold, the hem darker for the earth it has trailed in)
    const e = at(1), t2 = add(tip, mul(face, 0.7));
    const l1 = lerp3(e[0], t2, 0.62), r1 = lerp3(e[5], t2, 0.62);
    h.flat([e[0], e[1], e[2], lerp3(e[2], t2, 0.55), l1]);
    h.flat([e[2], e[3], e[4], e[5], r1, lerp3(e[2], t2, 0.55)]);
    h.flat([l1, lerp3(e[2], t2, 0.55), t2], T.Hem);
    h.flat([lerp3(e[2], t2, 0.55), r1, t2], T.Hem);
  }

  // --- THE BELT, its buckle, its end hanging from it, and a pouch at the back of his left hip
  h.begin(plum, 'belt');
  h.skin([1.6, 1.25, -1.25, -1.6].map((y, i) => round(add(waist.c, mul(hu, y)), wx, wu + (i % 3 ? 1.6 : 0.6), wy, wv + (i % 3 ? 1.6 : 0.6), 24)), { ring: true });
  const front = at3(waist.c, wx, wu + 1.7);
  h.begin(steel, 'bucklering');
  const bk = (r: number, o: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([x, y]) => at3(add(front, mul(wx, o)), wy, x * r * 1.1, hu, y * r));
  h.skin([bk(2.1, -0.4), bk(2.0, 0.35), bk(1.2, 0.35)], { hard: true, ring: true });
  h.begin(buckleOf, 'buckle');
  h.flat(bk(1.3, 0.3), T.Buckle);
  h.begin(plum, 'beltend');
  const be = at3(front, wy, -2.9);
  h.flat([at3(be, wy, -0.8, hu, 0.6), at3(be, wy, 0.8, hu, 0.6), add(at3(be, wy, 0.6, wx, 1.4), [0, 0, -5.4]), add(at3(be, wy, -0.7, wx, 1.4), [0, 0, -4.6])]);
  {
    const a = 128 * D, o = norm(at3([0, 0, 0], wx, Math.cos(a), wy, Math.sin(a))), pc = at3(waist.c, wx, Math.cos(a) * (wu + 1.7), wy, Math.sin(a) * (wv + 1.7), hu, -2.3), ps = norm(cross(hu, o));
    h.begin(strap, 'pouch');
    const box = (y: number, w: number, dd: number): V3[] => [[-1, -0.6], [-1, 0.6], [-0.5, 1], [0.5, 1], [1, 0.6], [1, -0.6]].map(([x, z]) => at3(pc, ps, x * w, o, z * dd, hu, y));
    h.skin([box(2.0, 1.7, 0.9), box(0.2, 2.1, 1.6), box(-1.9, 1.9, 1.5), box(-2.4, 1.2, 0.6)], { hard: true, ring: true });
    h.begin(strap, 'pouchflap');
    h.skin([box(2.2, 1.8, 1.1), box(0.5, 2.3, 2.0), box(-0.2, 1.4, 2.05)].map((r) => r.slice(1, 5)), { hard: true });
  }

  // --- THE ARMS ---------------------------------------------------------------------------------------------------------------
  const [aS, aE, aW] = B.armR;
  const carried = away ? onBack(B, s, 'sword') : { grip: s.handR, point: s.point };
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR;
    const outS = mul(cl, left ? 1 : -1);
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    // (the elbow's own way back: its cup sits there, and the ridge of the forearm runs from it)
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf));
    h.begin(mail, `upper${S}`);
    mailTube([0, 0.35, 0.7, 1].map((t) => round(lerp3(sh, el, t), uf, aS + 0.5 + (aE - aS) * t, us, aS + 0.4 + (aE - aS) * t, 12)), 12, 20);
    // the vambrace: six planes, a ridge along its outside, flared at both its ends; a strap round it
    const ff = sq(outS, fd), rf = norm(add(mul(sq(bend, fd), 0.75), mul(ff, 0.65)), ff), vf = sq(rf, fd), vs = norm(cross(fd, vf));
    const wrist = lerp3(el, hand, 0.8), hexa = [0, 42, 100, 155, 205, 260, 318];
    const ringF = (t: number, r: number): V3[] => hexa.map((a) => at3(lerp3(el, hand, t), vf, Math.cos(a * D) * r * (a === 0 ? 1.12 : 1), vs, Math.sin(a * D) * r));
    h.begin(steel, `fore${S}`);
    h.skin([ringF(0.1, aE + 1.0), ringF(0.3, aE + 1.35), ringF(0.62, aW + 1.1), ringF(0.76, aW + 1.35)], { hard: true, ring: true });
    h.begin(strap, `forestrap${S}`);
    h.skin([ringF(0.47, aW + 1.75), ringF(0.56, aW + 1.65)], { hard: true, ring: true });
    // the couter: a pointed cup over the elbow, its wing of steel on the outside
    const cd = norm(sub(fd, mul(ud, -1)), fd), cdn = sq(cd, bend), cs = norm(cross(bend, cdn));
    h.begin(steel, `elbow${S}`);
    const cupE = (r: number, o: number): V3[] => [0, 45, 90, 135, 180, 225, 270, 315].map((a) => at3(add(el, mul(bend, o)), cdn, Math.cos(a * D) * r * 1.08, cs, Math.sin(a * D) * r));
    h.skin([cupE(aE + 1.15, -0.9), cupE(aE + 1.0, 0.9), cupE(1.35, 2.5), cupE(0.05, 3.3)], { hard: true, ring: true });
    // THE GLOVE: a flared cuff, the back of the hand, four fingers closed round what it holds and a thumb over them
    const holds = !away && len(sub(add(carried.grip, mul(carried.point, dot(sub(hand, carried.grip), carried.point))), hand)) < 2.4;
    const g: V3 = holds ? carried.point : norm(cross(fd, bend), cl);
    const reachW = sq(sub(hand, wrist), g), backH = norm(cross(g, reachW));
    // (the back of the hand is turned away from him)
    const bh = dot(backH, sub(hand, ribs.c)) >= 0 ? backH : mul(backH, -1);
    h.begin(plum, `cuff${S}`);
    h.skin([ringF(0.72, aW + 1.95), ringF(0.8, aW + 1.5), ringF(0.92, aW + 0.5)], { hard: true, ring: true });
    h.begin(plum, `palm${S}`);
    const pm = (x: number, w: number, d0: number, d1: number): V3[] => [at3(hand, reachW, x, g, -w, bh, d0), at3(hand, reachW, x, g, -w * 0.9, bh, d1), at3(hand, reachW, x, g, w * 0.9, bh, d1), at3(hand, reachW, x, g, w, bh, d0)];
    h.skin([pm(-3.0, 1.7, -0.9, 1.3), pm(-0.8, 2.3, -0.6, 2.3), pm(1.4, 2.4, -0.2, 1.9)], { hard: true, ring: true });
    for (let i = 0; i < 4; i++) {
      h.begin(plum, `finger${S}${i}`);
      const y = -1.95 + i * 1.3, c = add(hand, mul(g, y));
      const path = [[0.9, 1.9], [2.2, 1.3], [2.5, -0.4], [1.5, -1.9], [-0.1, -2.0]];
      h.skin(path.map(([x, b], j) => {
        const p = at3(c, reachW, x, bh, b), o2 = norm(at3([0, 0, 0], reachW, x, bh, b));
        const r = 0.68 - j * 0.03;
        return [at3(p, g, r), at3(p, o2, r * 1.05), at3(p, g, -r), at3(p, o2, -r)];
      }), { hard: true, ring: true, tag: i & 1 ? T.Crease : T.Plain });
    }
    h.begin(plum, `thumb${S}`);
    const thumb = [at3(hand, reachW, -1.9, g, 1.5, bh, -0.9), at3(hand, reachW, -0.6, g, 2.7, bh, -2.1), at3(hand, reachW, 1.3, g, 2.6, bh, -2.3)];
    h.skin(thumb.map((p, j) => { const r = 0.95 - j * 0.14; return [at3(p, g, r), at3(p, bh, -r), at3(p, g, -r), at3(p, bh, r)]; }), { hard: true, ring: true });
    // THE PAULDRON: three plates of steel lapped one under the other, over the point of the shoulder and down the arm
    const lean = norm(add(add(mul(cu, 1), mul(outS, 0.55)), mul(ud, -0.35))), po = sq(outS, lean), pf = norm(cross(lean, po));
    const pc = add(sh, add(mul(outS, 0.8), mul(cu, -0.9)));
    const armA = sq(add(mul(ud, 1), mul(outS, 0.25)), pf);
    // (from the neck's side over the top and down the outside: each plate a strip bent over the shoulder from front to back)
    const over = (deg: number, r: number): V3[] => [-84, -56, -26, 0, 26, 56, 84].map((t) => {
      const e = Math.cos(deg * D), o2 = Math.sin(deg * D);
      const way: V3 = add(mul(cu, 0), norm(add(mul(sq(cu, pf), e), mul(sq(armOut(outS, armA), pf), o2))));
      return at3(pc, way, Math.cos(t * D) * r * (t === 0 ? 1.06 : 1), pf, Math.sin(t * D) * (r + 0.1));
    });
    const plates: [number, number, number, number][] = [[66, 116, 4.9, 5.5], [28, 76, 4.9, 6.0], [-50, 36, 4.7, 6.3]];
    plates.forEach(([a, b, r0, r1], i) => {
      h.begin(steel, `pauldron${S}${i}`);
      const mm = (a + b) / 2;
      h.skin([over(a, r0), over(mm, (r0 + r1) / 2 + 0.12), over(b, r1), over(b, r1 - 0.7)], { hard: true });
    });
  }

  // --- THE SCARF wound twice round his neck, its folds deep, a loop of it hanging on his chest; its knot behind (its ends are the game's)
  const roll = (c: V3, a: number, b: number, thick: number, tall: number, n: number, off: number, tip: number): void => {
    const R: V3[][] = [];
    for (let j = 0; j <= 7; j++) {
      const t = (-100 + (j * 200) / 7) * D;
      R.push(Array.from({ length: 30 }, (_, i) => {
        const an = (i / 30) * 360, co = Math.cos(an * D), si = Math.sin(an * D);
        // (the folds run slantwise round it)
        const k = 1 + 0.17 * fold(an + j * 9, n, off);
        const o2 = thick * k * Math.cos(t);
        return at3(at3(c, cf, co * (a + o2), cl, si * (b + o2)), cu, tall * k * Math.sin(t) - tip * co);
      }));
    }
    h.skin(R, { ring: true });
  };
  h.begin(wine, 'wrap1');
  roll(add(s.neck, at3([0, 0, 0], cf, 0.8, cu, -0.9)), 3.3, 4.8, 2.6, 2.6, 7, 0.1, 0.9);
  h.begin(wine, 'wrap2');
  roll(add(s.neck, at3([0, 0, 0], cf, 1.4, cu, 1.8)), 2.6, 3.4, 2.1, 1.7, 6, 0.55, 0.7);
  h.begin(wine, 'loop');
  h.skin([[1.0, 3.6, 5.6], [-1.6, 3.3, 7.3], [-4.2, 2.3, 7.5], [-6.4, 0.7, 6.9]].map(([y, w, x], i) => [-1, -0.45, 0.05, 0.5, 1].map((t, j) => at3(add(s.neck, mul(cf, x + (j === 1 ? 0.8 : j === 3 ? 0.55 : j === 2 ? -0.1 : -1.3) * (i < 3 ? 1 : 0.4))), cl, t * w + (i - 1.5) * -0.35, cu, y))));
  const knot = add(s.neck, add(mul(cf, -4.2), mul(cu, 1.2)));
  h.begin(wine, 'knot');
  h.skin([[-1.9, 0.5], [-1.0, 1.7], [0.6, 1.9], [1.8, 0.7]].map(([y, r]) => round(at3(knot, cu, y, cf, -0.5), cf, r, cl, r * 1.25, 6)), { hard: true, ring: true });

  // --- THE HEAD: today's own helm, marched as today; only its light is new
  const [ff, fl, fu] = s.face;
  const R = B.headR;
  const helmRim = add(s.head, add(mul(fu, -R[2] * BASCINET.rimU), mul(ff, -R[0] * 0.12)));
  const mantle = add(s.neck, add(mul(cu, -BASCINET.mailDrop), mul(cf, -0.6)));
  h.begin(mail, 'aventail');
  mailTube([0, 0.5, 1].map((t) => round(lerp3(helmRim, mantle, t), norm(lerp3(ff, cf, t)), BASCINET.mailTop + (BASCINET.mailFoot - BASCINET.mailTop) * t, norm(lerp3(fl, cl, t)), BASCINET.mailTop + 0.1 + (BASCINET.mailFoot - BASCINET.mailTop) * t, 16)), 9, 28);
  const root = add(s.head, add(mul(ff, R[0] * BASCINET.root[0]), mul(fu, R[2] * BASCINET.root[1])));
  const point = add(s.head, add(mul(ff, R[0] * BASCINET.point[0]), mul(fu, R[2] * BASCINET.point[1])));
  const snout = norm(sub(point, root)), snoutUp = norm(sub(fu, mul(snout, dot(fu, snout))), fu), snoutLeft = norm(cross(snoutUp, snout), fl);
  const helmC = add(s.head, mul(fu, R[2] * 0.06));
  const apex = add(s.head, add(mul(fu, R[2] * BASCINET.apexU), mul(ff, -R[0] * BASCINET.apexB)));
  const helm = h.stuff({ tones: WA_STEEL, rim: 1.1, paint: (d) => helmPaint(d) });
  const dots: { skull: Skin[]; visor: Skin[] } = { skull: [], visor: [] };
  {
    const sc = new Sculpt();
    sc.spin = spin;
    const got = new Map<number, Skin>();
    const m = sc.mat({ ramp: ['#000000', '#000000', '#000000', '#000000', '#000000'], paint: (hit) => {
      const tg = hit.prim.tag;
      got.set(hit.y * CANVAS3.w + hit.x, { x: hit.x, y: hit.y, z: 0, n: hit.n, p: hit.p, tag: tg === 'visor' ? T.Visor : tg === 'ridge' ? T.Ridge : T.Skull });
      return '#000000';
    } });
    sc.ell(m, 'helm', helmC, [mul(ff, R[0] * HELM[0]), mul(fl, R[1] * HELM[1]), mul(fu, R[2] * HELM[2])], 1.0, { tag: 'skull' });
    sc.ell(m, 'helm', add(s.head, add(mul(fu, R[2] * BASCINET.low[0]), mul(ff, -R[0] * 0.25))), [mul(ff, R[0] * 1.02), mul(fl, R[1] * 1.2), mul(fu, R[2] * BASCINET.low[1])], 1.0, { tag: 'skull' });
    sc.cone(m, 'helm', add(helmC, add(mul(fu, R[2] * 0.35), mul(ff, -R[0] * 0.12))), apex, R[0] * 0.95, 0.5, 1.1, { tag: 'apex' });
    sc.cone(m, 'visor', root, point, BASCINET.rootR, BASCINET.pointR, 0.15, { tag: 'visor' });
    sc.cone(m, 'visor', add(root, mul(snoutUp, BASCINET.rootR * 0.8)), add(point, mul(snoutUp, BASCINET.pointR * 0.7)), 0.7, 0.3, 0.35, { tag: 'ridge' });
    const dr = draw(sc, view, ax, CANVAS3.ay, CANVAS3);
    void dr;
    // (the sculptor gives each point as he is built; the way it faces is wanted as the eye sees it. The skull is
    // beaten in planes: the way it faces is taken to the nearest of them)
    const PL = 40;
    for (const g of got.values()) {
      const p = g.p, n0 = g.n;
      let n = n0;
      if (g.tag === T.Skull) {
        const az = Math.atan2(dot(n0, fl), dot(n0, ff)) / D, el = Math.asin(clamp(dot(n0, fu), -1, 1)) / D;
        const A = Math.round((az - PL / 2) / PL) * PL + PL / 2, E = Math.round(el / 30) * 30;
        const f2 = at3(mul(fu, Math.sin(E * D)), ff, Math.cos(A * D) * Math.cos(E * D), fl, Math.sin(A * D) * Math.cos(E * D));
        n = norm(add(mul(n0, 0.3), mul(f2, 0.7)));
      } else if (g.tag === T.Visor) {
        const rd = Math.atan2(dot(n0, snoutLeft), dot(n0, snoutUp)) / D, A = Math.sign(rd) * (Math.abs(rd) < 75 ? 42 : Math.abs(rd) < 128 ? 98 : 160);
        n = norm(add(mul(n0, 0.25), mul(at3(mul(snout, 0.3), snoutUp, Math.cos(A * D), snoutLeft, Math.sin(A * D)), 0.75)));
      }
      const e = mine.seen(n), v = norm([e[0] / 1.1547, e[1] / 1.1547, e[2]]);
      dots[g.tag === T.Skull ? 'skull' : 'visor'].push({ ...g, z: mine.near(p), n: v, p });
    }
  }
  h.skins.push({ part: h.begin(helm, 'skull'), dots: dots.skull }, { part: h.begin(helm, 'visor'), dots: dots.visor });
  // (the same helm for the light alone, a little within itself: the shadow it throws)
  h.begin(helm, 'helmshade');
  h.skin([[-0.95, 0.5], [-0.6, 0.92], [0, 1], [0.5, 0.86], [0.9, 0.55], [1.38, 0.08]].map(([y, r]) => round(at3(helmC, fu, y * R[2] * HELM[2] * 0.95, ff, -R[0] * BASCINET.apexB * Math.max(0, y) * 0.7), ff, R[0] * HELM[0] * r * 0.92, fl, R[1] * HELM[1] * r * 0.92, 12)), { ring: true, ghost: true });
  h.skin([round(root, snoutUp, BASCINET.rootR * 0.92, snoutLeft, BASCINET.rootR * 0.92, 10), round(point, snoutUp, 0.3, snoutLeft, 0.3, 10)], { ring: true, ghost: true });

  const SLIT = BASCINET.slit;
  /** How far over the slits' middle a point of the helm is (shares of his head's height), and how far round from his nose; null where they do not run. */
  const slit = (p: V3): { up: number; az: number } | null => {
    const v = sub(p, s.head), f = dot(v, ff), az = Math.atan2(dot(v, fl), f) / D;
    if (f < R[0] * 0.25 || Math.abs(az) > BASCINET.slitW || Math.abs(az) < BASCINET.bridge) return null;
    return { up: dot(v, fu) / R[2] - SLIT, az };
  };
  const eyeSeen = (sgn: number): boolean => dot(at3([0, 0, 0], ff, Math.cos(BASCINET.eyeAz * D), fl, sgn * Math.sin(BASCINET.eyeAz * D)), eye) > 0.2;
  // (the breathing holes, his mouth's slit and the rivets of the visor, each at the dot of the picture it falls on)
  const marks = new Map<number, 'hole' | 'rivet' | 'under' | 'nick'>();
  const markAt = (p: V3, kind: 'hole' | 'rivet' | 'under' | 'nick'): void => {
    if (dot(sub(p, s.head), eye) <= 0) return;
    const [x, y] = mine.at(p);
    const k = Math.floor(y) * CANVAS3.w + Math.floor(x);
    if (!marks.has(k)) marks.set(k, kind);
  };
  const onSnout = (u: number, rd: number): V3 => {
    const r = BASCINET.rootR + (BASCINET.pointR - BASCINET.rootR) * u;
    return at3(lerp3(root, point, u), snoutUp, Math.cos(rd * D) * r, snoutLeft, -Math.sin(rd * D) * r);
  };
  for (const [u0, right, lft] of BASCINET.holes) {
    for (const rd of right) markAt(onSnout(u0, -rd), 'hole');
    for (const rd of lft) markAt(onSnout(u0, rd), 'hole');
  }
  for (const rd of [-14, 0, 14]) markAt(onSnout(0.62, 180 + rd), 'hole');
  for (const az of [-92, 92]) markAt(at3(at3(s.head, ff, Math.cos(az * D) * R[0] * HELM[0], fl, Math.sin(az * D) * R[1] * HELM[1]), fu, (SLIT - 0.08) * R[2]), 'rivet');
  // (one sword cut on the brow, never beaten out: a dark dot and the raw edge under it)
  for (const [az, u] of [[44, 0.62], [52, 0.5], [-128, 0.35]] as const) markAt(at3(at3(s.head, ff, Math.cos(az * D) * R[0] * HELM[0] * Math.sqrt(1 - u * u * 0.8), fl, Math.sin(az * D) * R[1] * HELM[1] * Math.sqrt(1 - u * u * 0.8)), fu, u * R[2] * HELM[2]), 'nick');
  const seam = new Set<number>();
  {
    const V = new Set(dots.visor.map((d) => d.y * CANVAS3.w + d.x));
    for (const d of dots.skull) { const k = d.y * CANVAS3.w + d.x; if (V.has(k - 1) || V.has(k + 1) || V.has(k - CANVAS3.w) || V.has(k + CANVAS3.w)) seam.add(k); }
  }
  function helmPaint(d: Dot): number | RGB {
    const e = slit(d.p), k0 = metal(d), pix = d.y * CANVAS3.w + d.x;
    if (e) {
      if (Math.abs(e.up) < 0.12) return Math.abs(Math.abs(e.az) - BASCINET.eyeAz) < 6 && eyeSeen(Math.sign(e.az)) ? mixRGB(INK_RGB, [122, 248, 240], lamp) : INK_RGB;
      // (its upper lip stands out and takes the light; under the slit the muzzle lies in the lip's shadow)
      if (e.up >= 0.12 && e.up < 0.28) return Math.max(0.84, k0 + 0.2);
      if (e.up <= -0.12 && e.up > -0.25) return Math.min(0.42, k0 - 0.18);
    }
    const mk = marks.get(pix);
    if (mk === 'hole') return INK_RGB;
    if (mk === 'rivet') return d.lit > 0.4 ? 0.98 : 0.6;
    if (mk === 'nick') return k0 - 0.36;
    if (marks.get(pix - CANVAS3.w) === 'nick') return k0 + 0.18;
    if (d.tag === T.Ridge) return d.lit > 0.4 ? Math.max(0.86, k0 + 0.16) : Math.max(0.5, k0 + 0.16);
    if (d.tag === T.Visor) return clamp(k0 + 0.05, 0.17, 1);
    if (seam.has(pix)) return Math.min(0.2, k0 - 0.2);
    return k0;
  }

  // --- THE GREAT SWORD, its light, its smear ----------------------------------------------------------------------------------
  const lights: Light[] = [];
  const sheets: Sheet[] = [];
  const part = (where: V3 | number): Sheet => { const p = mine.part(where); sheets.push(p); return p; };
  let bladeAt = { x0: 0, y0: 0, x1: 0, y1: 0 };
  let glow: { a: V3; b: V3; far: number } | null = null;
  let held: ReturnType<typeof draw> | null = null;
  const sc0 = new Sculpt();
  sc0.spin = spin;
  if (around.held) {
    // (another weapon in place of his great sword: sculpted and drawn as today, laid with him dot by dot)
    around.held.lay(sc0);
    const lent: Light[] = lights;
    held = draw(sc0, view, ax, CANVAS3.ay, CANVAS3, (raw) => around.held?.extras?.(turnedStage(raw, spin), lent));
  } else {
    const guard = add(carried.grip, mul(carried.point, 1.3)), tip = add(guard, mul(carried.point, GREAT_BLADE));
    const [gx, gy] = mine.at(carried.grip), [px, py] = mine.seen(carried.point), long = Math.hypot(px, py);
    const deg = (Math.atan2(-py, px) * 180) / Math.PI, lenB = Math.max(2, GREAT_BLADE * long - 2.7);
    const r = deg * D, dx = Math.cos(r), dy = -Math.sin(r);
    bladeAt = { x0: gx + dx * 4, y0: gy + dy * 4, x1: gx + dx * (4 + lenB), y1: gy + dy * (4 + lenB) };
    if (!away && around.trail && (around.smear ?? 0) > 0) smear(mine, part, lights, around.trail, mid(guard, tip, 0.4));
    if (around.sword && around.sword !== PLAIN_SWORD) {
      const sheet = part(mid(guard, tip, 0.4));
      around.sword.blade(sheet, gx, gy, deg, lenB, 2.6, Math.max(2, 9 * long), 4);
      laidAlong(sheet, mine, add(carried.grip, mul(carried.point, -9)), tip, 0.4);
    } else {
      // HIS OWN: broad to the eye as today, where it is today; two ground edges, a hollow down its middle, nicks in it; a steel guard, a grip
      // bound in cord, a steel pommel. (`w`: across it as the eye sees it, toward the light)
      const lit = 0.62 * -dy + 0.6 * dx > 0 ? -1 : 1, col = (i: 0 | 1): V3 => spun([st.back[0][i], st.back[1][i], st.back[2][i]], -spin);
      const w = mul(at3([0, 0, 0], col(0), -dy, col(1), dx), lit), toEye = eye;
      const P = (u: number, a: number, z = 0): V3 => {
        // (u: picture dots from the hand along the blade; a: dots across it)
        const p = add(carried.grip, mul(carried.point, long > 0.05 ? u / long : 0));
        return at3(p, w, a, toEye, 0.4 + z);
      };
      const u0 = 4, u1 = 4 + lenB, bw = 2.7;
      h.begin(light, 'blade');
      const strip = (a: number, b: number, tone: number, tag = T.Plain): void => {
        const uv: [number, number][] = [[tone, 0], [tone, 0], [tone, 0], [tone, 0]];
        h.flat([P(u0, a), P(u1 - 4, a), P(u1 - 4, b), P(u0, b)], tag, uv);
      };
      strip(bw, bw * 0.42, 1);
      strip(bw * 0.42, 0.3, 0.72);
      strip(0.3, -0.62, 0.3);
      strip(-0.62, -bw * 0.5, 0.55);
      strip(-bw * 0.5, -bw, 0.38);
      const tri = (a: V3, b: V3, c: V3, t: number): void => h.flat([a, b, c], T.Plain, [[t, 0], [t, 0], [t, 0]]);
      tri(P(u1 - 4, bw), P(u1, 0), P(u1 - 4, 0), 1);
      tri(P(u1 - 4, 0), P(u1, 0), P(u1 - 4, -bw), 0.5);
      // (three nicks in its edges)
      for (const [u, a] of [[0.34, 1], [0.58, -1], [0.71, 1]]) h.flat([P(u0 + lenB * u - 0.8, bw * a, 0.1), P(u0 + lenB * u + 0.8, bw * a, 0.1), P(u0 + lenB * u, bw * a * 0.55, 0.1)], T.Plain, [[0.2, 0], [0.2, 0], [0.2, 0]]);
      const G0 = 2.2, G1 = 4.1;
      h.begin(steel, 'guard');
      const gw = 6.6;
      h.skin([[-gw, 1.1], [-gw + 1.4, 0.75], [-1.4, 0.9], [0, 1.15], [1.4, 0.9], [gw - 1.4, 0.75], [gw, 1.1]].map(([a, k]) => {
        const m = (G0 + G1) / 2, hw = ((G1 - G0) / 2) * k;
        const bent = Math.abs(a) > 4 ? 0.5 : 0;
        return [P(m - hw + bent, a, -0.8), P(m - hw + bent, a, 0.5), P(m + bent, a, 1.1), P(m + hw + bent, a, 0.5), P(m + hw + bent, a, -0.8)];
      }), { hard: true });
      const gl = Math.max(2, 9 * long);
      h.begin(strap, 'grip');
      for (let u = 2 - gl; u < 2.2; u += 1.5) h.skin([[u, 0.8], [u + 0.75, 1.45], [u + 1.5, 0.8]].map(([x, a]) => [P(x, a, -0.6), P(x, a * 0.5, 0.7), P(x, -a * 0.5, 0.7), P(x, -a, -0.6)]), { hard: true });
      h.begin(steel, 'pommel');
      const pu = 0.6 - gl;
      h.skin([[pu + 1.6, 1.0, 0], [pu + 0.6, 2.3, 0.7], [pu - 1.2, 2.0, 0.7], [pu - 2.0, 0.7, 0]].map(([x, a, z]) => [P(x, a, 0), P(x, a * 0.45, 0.8 + z), P(x, -a * 0.45, 0.8 + z), P(x, -a, 0)]), { hard: true });
    }
    if (!(away && mine.near(cf) > 0)) {
      for (const l of (around.sword ?? PLAIN_SWORD).lights(gx, gy, deg, lenB) ?? bladeLights(gx, gy, deg, lenB)) lights.push(l);
      if (!away && lamp > 0.4) glow = { a: add(carried.grip, mul(carried.point, 5)), b: tip, far: 13 };
    }
    // (the strap the sword hangs from on his back, across his chest)
    if (away) {
      const a = at3(s.shoulderR, cf, B.ribDeep * 0.8 + 1.8, cl, 3.4), b = at3(s.waist, hf, B.pelvisDeep * 0.9 + 1.8, hl, B.pelvisHalf * 0.9);
      const across = sq(cross(sub(b, a), cf), norm(sub(b, a)));
      h.begin(strap, 'baldric');
      h.skin([0, 0.25, 0.5, 0.75, 1].map((t) => { const p = at3(lerp3(a, b, t), cf, 1.1 * Math.sin(t * Math.PI)); return [at3(p, across, 1.1), at3(p, cf, 0.5), at3(p, across, -1.1)]; }));
    }
  }
  const [kx, ky] = mine.at(knot), behind = mine.near(knot) < mine.near(s.neck);
  const tails: TailRoot[] = [{ id: 'w-scarf-b', x: kx, y: ky + 0.5, over: !behind }, { id: 'w-scarf-a', x: kx, y: ky - 1, over: !behind }];
  if (held) {
    const sheet = st.part(0);
    sheets.push(sheet);
    sheet.d.set(held.px.d);
    sheet.z.set(held.z);
    // (its own light painted over everything stands nearest)
    for (let i = 0; i < sheet.z.length; i++) if (sheet.d[i * 4 + 3] > 0 && sheet.z[i] === -Infinity) sheet.z[i] = -999;
  }
  const seen = paintHeap(h, st, turn, CANVAS3.w, CANVAS3.h, { glow, sheets, rim, out: lamp < 0.4 });
  return { px: seen.px, lights, tails, drawn: { px: seen.px, z: seen.z, stuff: seen.part, st }, sc: sc0, s, spin, ax, ay: CANVAS3.ay, blade: bladeAt };
}

/** Which way the plates go down his arm: outward, and a little with the arm. */
function armOut(out: V3, arm: V3): V3 { return norm(add(mul(out, 0.8), mul(arm, 0.6))); }

/**
 * THE SMEAR of a strike (Movement 9): the sheet of light the blade leaves along the path it has just swept, today's own arc, torn along its way:
 * broad and white at the blade, then two darker tones, then only shreds of it.
 */
function smear(st: Stage, part: (w: V3 | number) => Sheet, lights: Light[], trail: ReadonlyArray<readonly [V3, V3]>, at: V3): void {
  const n = trail.length;
  if (n < 2 || Math.hypot(...sub(trail[0][1], trail[n - 1][1])) <= 8) return;
  const fan: Px & Sheet = part(st.near(at) - 0.4);
  const inner = (e: readonly [V3, V3], age: number): V3 => mid(e[0], e[1], 0.35 + 0.6 * Math.pow(age, 0.7));
  for (let i = n - 1; i >= 1; i--) {
    const a = trail[i], b = trail[i - 1];
    // (in strips along its way, each torn off at an age of its own)
    const N = 7;
    for (let j = 0; j < N; j++) {
      const age = (i - 0.5) / (n - 1), end = 0.64 + 0.36 * hash(j, 3, 11) + (j >= N - 2 ? 0.3 : 0);
      if (age > end) continue;
      const k0 = j / N, k1 = (j + 1) / N, I = (e: readonly [V3, V3], ag: number, k: number): V3 => lerp3(inner(e, ag), e[1], k);
      const ag0 = i / (n - 1), ag1 = (i - 1) / (n - 1), old = age + (j & 1 ? 0.07 : -0.03);
      fan.poly([I(a, ag0, k0), I(a, ag0, k1), I(b, ag1, k1), I(b, ag1, k0)].map((p) => st.at(p)), j === N - 1 && old < 0.5 ? BLADE[4] : old < 0.36 ? BLADE[3] : old < 0.72 ? BLADE[2] : BLADE[1]);
    }
    // (its outermost edge, a line of white light along the way of the point, as today)
    const [x0, y0] = st.at(b[1]), [x1, y1] = st.at(a[1]), age = i / (n - 1);
    fan.line(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), age < 0.5 ? BLADE[4] : age < 0.8 ? BLADE[3] : BLADE[2]);
  }
  const [lx, ly] = st.at(mid(trail[1][0], trail[1][1], 0.8));
  lights.push({ x: lx, y: ly, r: 15, color: BLADE[3], a: 0.34 });
}
