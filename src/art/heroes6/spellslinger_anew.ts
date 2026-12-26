// THE GUNSLINGER IN THE PAINT OF THE OTHER FOUR (the owner of the line-up: "The spellslinger also sticks out in the line up of heroes.  His art style is closer to the old than
// the new"). HE is not touched: December's figure, his pick (spellslinger.ts), on his own bones, in his own pose, holding his wands as he holds them. Only the brush is another: a true
// solid of flat pieces under one hard light, by the tool the Cannoneer, the Gladiator, the Cleric and the Assassin are painted with (art/anew_solid.ts).
//   EVERY SIZE here is the old sculptor's own (spellslinger.ts: `tails`, `mantle`, `cowHat`, `gunHand`, `wandIn`), so that his outline stays: tools/heroes6_spellslinger_anew.ts lays the two
//   over one another. The bones, and the ways his wands point, come from `measureSl`.
//   CYAN is where it glows and tells something, and nowhere else: the mouths of his wands, the hem of his coat, the band of his hat.
import type { Px } from '../../engine/px';
import { Solid7, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7, Stuff } from '../anew_solid';
import { stage } from '../skin';
import type { Stage } from '../skin';
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';
import { FRIEND_RIM } from '../hero3_knight';
import { turnedStage } from '../warrior_up';
import { RELOAD_CANVAS, SL_TURN, SS_B, SS_TALL, measureSl } from './spellslinger';
import type { Moment, SlSide } from './spellslinger';

// --- HIS COLOURS, seven tones each: his own of December in the light, violet and indigo in the dark
const COAT = ramp7('#0e0c2a', '#171a42', '#232c5c', '#33427a', '#4a5e98', '#7186ba', '#a9badd');
const LINING = ramp7('#0c0a22', '#13112f', '#1a1b42', '#232a56', '#2e3a6a', '#3f5084', '#5a70a4');
const WOOL = ramp7('#2c2446', '#50465a', '#7e7178', '#aa9e8e', '#d4caae', '#eae2ca', '#fbf6e6');
/** (the woven edge of his poncho: a dyed thread, no light) */
const THREAD = ramp7('#16203c', '#1e3850', '#285668', '#367682', '#539a9e', '#86c0ba', '#c4e6dc');
const FELT = ramp7('#0b0918', '#14101f', '#211b2a', '#39313c', '#5a504f', '#857a70', '#b4a89a');
const SHIRT = ramp7('#0c0a1a', '#141124', '#1e1a30', '#2a2540', '#3a3550', '#524e68', '#74708a');
const TROUSER = ramp7('#0c0a1c', '#141228', '#1e1d38', '#2c2c4a', '#40415e', '#5a5c78', '#80829c');
const BOOT = ramp7('#120a18', '#211424', '#38232a', '#553830', '#76533e', '#9e7854', '#ccaa80');
const LEATHER = ramp7('#0e0918', '#1c1222', '#32202c', '#4c3236', '#6a4840', '#8e6850', '#b89470');
const BONE = ramp7('#2c243a', '#554a52', '#8b7d6c', '#b8aa8a', '#dcd0b0', '#f4ecd4', '#ffffff');
const SKIN = ramp7('#33183a', '#5e3048', '#935258', '#c07c70', '#e2a68c', '#f8ccac', '#ffe8d2');
const HAIR = ramp7('#2a2440', '#565068', '#8a8692', '#b8b5b8', '#dcdad6', '#f2f0ea', '#ffffff');
const SILVER = ramp7('#16183a', '#2c3458', '#4c5a82', '#7486ac', '#a2b4d0', '#d2e0ee', '#ffffff');
const STONE = ramp7('#0c1a34', '#12304e', '#1a4a6a', '#26688a', '#4a94ae', '#a4d4dc', '#ffffff');
const LIGHT = ramp7('#0a3450', '#0f5f7c', '#1c86a4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const INK7 = ramp7(...Array.from({ length: 7 }, () => '#0c0a1e'));

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  const p = y ? add(c, add(mul(x, a), mul(y, b))) : add(c, mul(x, a));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0.02): V3 => (p[2] < least ? [p[0], p[1], least] : p);
const DOWN: V3 = [0, 0, -1];

export interface SlFrame { px: Px; drawn: Drawn7; ax: number; ay: number; st: Stage; solid: Solid7; tips: [V3, V3] }

/** HIM at a moment, from the side he is turned to (`deg`, to his left: SL_TURN), as flat pieces. */
export function buildGunslinger(m: Moment, deg: number): { b: Solid7; tips: [V3, V3] } {
  const { s, aims } = measureSl(m, deg), B = SS_B, b = new Solid7();
  b.sun = 0.53;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  const cloth: Partial<Stuff> = { steps: [1, 1, 2, 3, 4, 4, 5], whole: 8, seam: 0.8 };
  const coat = b.stuff({ ramp: COAT, gain: 1.3, lift: 0.02, ...cloth, takes: 0 });
  const sleeve = b.stuff({ ramp: COAT, gain: 1.3, lift: 0.0, ...cloth, whole: 5, takes: 0 });
  const lining = b.stuff({ ramp: LINING, gain: 1.1, lift: -0.02, steps: [1, 1, 2, 2, 3, 3, 3], whole: 8, takes: 0 });
  const wool = b.stuff({ ramp: WOOL, gain: 1.35, lift: -0.02, steps: [1, 2, 2, 3, 4, 4, 5], whole: 8, seam: 0.8, takes: 0 });
  const felt = b.stuff({ ramp: FELT, gain: 1.3, lift: -0.04, steps: [1, 1, 2, 3, 4, 4, 5], whole: 6, seam: 0.7, takes: 0 });
  const shirt = b.stuff({ ramp: SHIRT, gain: 1.1, lift: -0.04, steps: [1, 1, 2, 2, 3, 3, 4], whole: 6, seam: 0.6, takes: 0 });
  const trouser = b.stuff({ ramp: TROUSER, gain: 1.3, lift: 0.07, steps: [1, 1, 2, 3, 3, 4, 4], whole: 7, seam: 0.8, takes: 0 });
  const boot = b.stuff({ ramp: BOOT, gain: 1.3, lift: -0.04, steps: [1, 1, 2, 3, 3, 4, 4], whole: 5, seam: 0.6, takes: 0 });
  const leather = b.stuff({ ramp: LEATHER, gain: 1.2, lift: 0.0, steps: [1, 1, 2, 3, 4, 4, 5], whole: 4, seam: 0.5, takes: 0 });
  const bone = b.stuff({ ramp: BONE, gain: 1.35, lift: 0.1, steps: [1, 2, 2, 3, 4, 5, 5], whole: 3, seam: 0.4, bold: 1.35, takes: 0.5 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.15, lift: 0.08, steps: [1, 2, 2, 3, 4, 5, 5], least: 2, whole: 3, seam: 0.6, takes: 0.3 });
  const face = b.stuff({ ramp: SKIN, gain: 1.0, lift: 0.14, steps: [2, 2, 2, 3, 4, 5, 5], least: 2, whole: 3, takes: 0 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.1, lift: 0.1, steps: [1, 2, 2, 3, 4, 5, 5], whole: 3, seam: 0.5, bold: 1.3, takes: 0 });
  const silver = b.stuff({ ramp: SILVER, gain: 1.4, lift: 0.06, steps: [1, 1, 2, 3, 4, 5, 6], whole: 3, seam: 0.4, takes: 0 });
  const stone = b.stuff({ ramp: STONE, gain: 1.4, lift: 0.0, steps: [1, 1, 2, 3, 3, 4, 5], whole: 2, takes: 0 });
  const thread = b.stuff({ ramp: THREAD, gain: 1.2, lift: 0.04, steps: [1, 2, 2, 3, 4, 4, 5], whole: 4, bold: 1.3, takes: 0 });
  const light = b.stuff({ ramp: LIGHT, gain: 1.3, lift: 0.06, steps: [2, 2, 3, 3, 4, 4, 5], takes: 0, glows: true, bold: 1.3 });
  const hem = b.stuff({ ramp: LIGHT, gain: 1.0, lift: 0.1, steps: [3, 3, 3, 4, 4, 5, 5], whole: 6, takes: 0, glows: true, bold: 1.4 });
  const band = b.stuff({ ramp: LIGHT, gain: 0.8, lift: -0.1, steps: [1, 1, 2, 2, 2, 3, 3], whole: 3, takes: 0, glows: true, bold: 1.3 });
  const ink = b.stuff({ ramp: INK7, takes: 0 });

  const [ribs, belly, pel] = trunkOf(B, s);

  // --- THE LEGS: narrow dark trousers, let down over tall boots with a stacked heel and a long toe; a spur at each heel ------------------------------
  const [lH, lK, lA] = B.legR;
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, heel = L ? s.heelL : s.heelR, toe = L ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee));
    const tf = sq(foot, td), ts = norm(cross(td, tf)), sf = sq(foot, sd), ss = norm(cross(sd, sf));
    const T = (t: number, r: number): V3[] => ring(lerp3(hip, knee, t), mul(tf, r), mul(ts, r), 6);
    b.loft(`leg${S}`, trouser, [T(-0.04, lH + 0.9), T(0.45, lH + 0.5), T(1.0, lK + 0.9)], { cap: [true, true] });
    const C = (t: number, r: number, k = 0): V3[] => ring(at3(lerp3(knee, ankle, t), sf, -k), mul(sf, r), mul(ss, r * 0.95), 6);
    b.loft(`shin${S}`, trouser, [C(-0.06, lK + 0.9), C(0.3, lK + 0.9, 0.3), C(0.56, lA + 1.25)], { cap: [true, true] });
    b.loft(`boot${S}`, boot, [C(0.46, lA + 1.0), C(0.8, lA + 0.75), C(1.04, lA + 0.7)], { cap: [true, true] });
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), F = len(sub(toe, heel));
    const sole = add(heel, mul(fu0, -Math.min(1, Math.max(0, heel[2]))));
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.8, 0.7], [0, 1], [0.8, 0.7], [1, 0]].map(([l, z]) => floor(at3(at3(sole, foot, x), fs, l * w, fu0, z * hi)));
    b.loft(`foot${S}`, boot, [row(-0.8, 1.6, 3.4), row(F * 0.3, 1.9, 4.0), row(F * 0.7, 2.0, 2.8), row(F + 0.7, 1.0, 1.5)], { cap: [true, true] });
    const back = mul(foot, -1), sp = at3(add(heel, [0, 0, 1.3]), back, 1.5);
    b.block(`spur${S}`, silver, sp, mul(back, 0.9), mul(fs, 0.35), [0, 0, 0.8]);
  }
  b.loft('seat', trouser, [ring(at3(pel.c, hu, 2.2), mul(hf, 2.9), mul(hl, 4.4), 8, undefined, 22.5), ring(pel.c, mul(hf, 3.1), mul(hl, 4.8), 8, undefined, 22.5), ring(at3(pel.c, hu, -3.4), mul(hf, 2.4), mul(hl, 4.0), 8, undefined, 22.5)], { cap: [true, true] });

  // --- THE SHIRT, and the gun belt slung low over it ----------------------------------------------------------------------------------------------
  b.loft('shirt', shirt, [ring(at3(s.neck, cu, 0.4), mul(cf, 2.6), mul(cl, 3.0), 8, undefined, 22.5), ring(at3(ribs.c, cu, 1.6), mul(cf, 3.6), mul(cl, 5.2), 8, undefined, 22.5), ring(belly.c, mul(cf, 2.6), mul(cl, 3.9), 8, undefined, 22.5), ring(at3(pel.c, hu, 1.6), mul(hf, 2.8), mul(hl, 4.2), 8, undefined, 22.5)], { cap: [true, true] });
  const bc = add(belly.c, mul(belly.r[2], -belly.h[2] * 0.85)), [bf, bl, bu] = belly.r;
  b.loft('belt', leather, [[1.1, 0.6], [1.0, 1.3], [-1.0, 1.4], [-1.1, 0.6]].map(([y, o]) => ring(at3(bc, bu, y), mul(bf, belly.h[0] + o), mul(bl, belly.h[1] + o), 8, undefined, 22.5)));
  b.block('buckle', silver, at3(bc, bf, belly.h[0] + 1.6), mul(bl, 1.2), mul(bu, 1.0), mul(bf, 0.4));

  // --- THE COAT: long, open before and split behind, so that it hangs in two tails, the left one thrown out over his forward leg; its hem one clean line of light ------------------
  // (it hangs where December's ten boards hung, spellslinger.ts `tails`: each board's place at his belt and at its foot, and how broad it was there. The cloth runs over them in few
  // large folds: a run of it is a board's number, how far across that board (-1 to 1), and how far the fold stands out there at the hem.)
  const beltC = add(belly.c, mul(bu, -belly.h[2] * 0.5)), fw0 = norm([hf[0], hf[1], 0], [1, 0, 0]), sd0 = norm([hl[0], hl[1], 0], [0, 1, 0]), LONG = 24 * (SS_TALL / 57);
  const boards = Array.from({ length: 10 }, (_, i) => {
    const a = (45 + i * 30) * D, x = Math.cos(a) * (B.pelvisDeep + 1.1), y = Math.sin(a) * (B.pelvisHalf + 1.0), dir = norm(add(mul(fw0, x), mul(sd0, y))), top = add(beltC, add(mul(fw0, x), mul(sd0, y)));
    const foot = add(top, add(mul(DOWN, LONG), add(mul(dir, 4.6), mul(m.sway, Math.max(0, -Math.cos(a)) + 0.4))));
    return { top, foot: add(foot, mul(dir, legPush(s, beltC, top, foot, dir))), dir, tg: norm(cross([0, 0, 1], dir)), wide: 2.3 };
  });
  boards.forEach((o, i) => { for (const n of [boards[i - 1], boards[i + 1]]) if (n) o.wide = Math.max(o.wide, Math.min(4.6, 0.62 * len(sub(n.foot, o.foot)))); });
  const tail = (runs: readonly (readonly [number, number, number])[], nm: string): void => {
    const run = (v: number, out = 0): V3[] => runs.map(([i, k, o]) => { const q = boards[i], w = q.wide * k; return at3(lerp3(q.top, q.foot, v), q.tg, w * (v < 0 ? 1 + v : 1), q.dir, 0.5 + o * clamp(v * 1.3) + out); });
    b.loft(`coat${nm}`, coat, [run(-0.24), run(0), run(0.36), run(0.7), run(0.925)], { open: true, back: lining, dk: (_, j) => (runs[j][2] > runs[j + 1][2] ? -0.06 : 0.05) });
    b.loft(`hem${nm}`, hem, [run(0.925, 0.12), run(1.0, 0.12)], { open: true, back: lining });
  };
  tail([[0, -0.9, 0.3], [0, 0.4, -0.8], [1, 0.2, 1.0], [2, 0, -0.9], [3, -0.2, 0.9], [3, 0.95, 0.2]], 'L');
  tail([[4, -0.5, 0.4], [4, 0.5, -0.9], [5, 0.3, 1.0], [6, 0, -1.1], [7, 0, 1.0], [8, 0.2, -0.9], [9, 0.9, 0.3]], 'R');

  // --- THE ARMS: the coat's narrow sleeves, a turned-back cuff, a bony wrist -----------------------------------------------------------------------
  const tips: [V3, V3] = [[0, 0, 0], [0, 0, 0]];
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hand = L ? s.handL : s.handR, outS = mul(cl, L ? 1 : -1);
    const ud = norm(sub(el, sh), DOWN), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf)), vf = sq(add(mul(bend, 0.7), mul(outS, 0.7)), fd), vs = norm(cross(fd, vf));
    const U = (t: number, r: number): V3[] => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r), 6);
    const V = (t: number, r: number): V3[] => ring(lerp3(el, hand, t), mul(vf, r), mul(vs, r), 6);
    b.loft(`upper${S}`, sleeve, [U(0, 2.7), U(0.5, 2.6), U(1.06, 2.4)], { cap: [true, true] });
    b.loft(`fore${S}`, sleeve, [V(-0.1, 2.2), V(0.2, 2.6), V(0.68, 2.1)], { cap: [true, true] });
    b.loft(`cuff${S}`, sleeve, [V(0.6, 2.0), V(0.62, 2.7), V(0.86, 2.6), V(0.9, 1.6)], { cap: [true, true], dk: (i) => (i === 1 ? 0.06 : -0.06) });
    tips[L ? 0 : 1] = wandHand(b, S, { el, hand, fd, aim: aims[L ? 0 : 1], outS }, { bone, skin, light, ink });
  }

  // --- THE PONCHO: pale wool, short, over both shoulders and halfway down his arms: broad planes that fall from the shoulder; one deep fold where it goes over his right arm ----------
  {
    const c0 = at3(ribs.c, cu, dot(sub(s.neck, ribs.c), cu) - 1.0, cf, -0.3);
    // (each fall: how far round him; how far out it stands at the hem; the neck's opening dips before him)
    const FALL: readonly (readonly [number, number])[] = [[0, 0.2], [24, 0], [48, -0.3], [76, 0], [104, 0], [134, -0.4], [160, 0.5], [184, -0.5], [208, 0.4], [230, -0.4], [256, 0], [284, 0], [312, -0.3], [336, 0.2]];
    const ROW: readonly (readonly [number, number, number])[] = [[5.0, 4.2, 4.8], [4.5, 5.8, 8.2], [1.8, 7.2, 10.3], [-2.4, 9.0, 10.8], [-6.5, 10.3, 11.0], [-7.6, 10.5, 11.1]];
    const spot = (i: number, a: number, o: number): V3 => {
      const [u, x, y] = ROW[i], c = Math.cos(a * D), q = Math.sin(a * D), off = Math.abs(((a + 540) % 360) - 180);
      const dip = i === 0 ? 6.4 * Math.max(0, 1 - off / 44) : i === 1 ? 4.6 * Math.max(0, 1 - off / 40) : 0, r = 1 + o / Math.hypot(c * x, q * y);
      return at3(at3(c0, cu, u - dip), cf, c * x * r + dip * 0.42, cl, q * y * r);
    };
    const all = (i: number, out: number): V3[] => FALL.map(([a, o]) => spot(i, a, out + o * clamp((4.5 - ROW[i][0]) / 11)));
    b.loft('poncho', wool, [0, 1, 2, 3, 4].map((i) => all(i, 0)));
    b.loft('trim', thread, [all(4, 0.12), all(5, 0.12)], { back: lining });
    // (over each arm it lies double: a fold that runs from the neck over the shoulder, its edge clear of the cloth under it, before him and behind him)
    for (const [S, sg] of [['L', 1], ['R', -1]] as const) {
      const lay = (i: number, out: number): V3[] => { const v = clamp((5.0 - ROW[i][0]) / 12.6), a0 = 58 - 10 * v, a1 = 116 + 16 * v; return [0, 0.3, 0.62, 1].map((k, n) => spot(i, sg * (a0 + (a1 - a0) * k), out + [0.9, 1.3, 1.2, 0.9][n] * (0.45 + 0.55 * v))); };
      const rows = [0, 1, 2, 3, 4].map((i) => lay(i, 0)), low = [lay(4, 0.12), lay(5, 0.12)];
      b.loft(`fold${S}`, wool, rows, { open: true });
      b.loft(`edge${S}`, thread, low, { open: true, back: lining });
    }
  }
  // (a silver crescent on his breast, horns up, a dull blue stone in it)
  {
    const c = at3(ribs.c, cf, 10.2, cu, 2.6);
    const horn = (a: number, r: number): V3 => at3(c, cl, Math.sin(a * D) * r, cu, -Math.cos(a * D) * r);
    const A = [-118, -70, -24, 24, 70, 118], W = [0.2, 1.1, 1.5, 1.5, 1.1, 0.2];
    for (let i = 0; i < 5; i++) b.quad('moon', silver, horn(A[i], 2.8), horn(A[i + 1], 2.8), at3(horn(A[i + 1], 2.8 - W[i + 1]), cf, 0.4), at3(horn(A[i], 2.8 - W[i]), cf, 0.4), 0.05);
    b.ball('stone', stone, at3(c, cu, 0.6, cf, 0.3), mul(cf, 0.8), mul(cl, 1.25), mul(cu, 1.25), 3, 6);
  }

  head(b, s, { face, hair, felt, silver, light, ink, skin, hem, band });
  void hu;
  return { b, tips };
}

/** THE COAT LIES OVER HIS LEGS (spellslinger.ts `legPush`, its own numbers): how far a run hung from `top` to `foot` is pushed out at its foot so that no leg comes through it. */
function legPush(s: Skeleton, beltC: V3, top: V3, foot: V3, dir: V3): number {
  const B = SS_B, tg = norm(cross([0, 0, 1], dir)), H = top[2] - foot[2];
  let push = 0;
  for (const [a, b, ra, rb] of [[s.hipL, s.kneeL, B.legR[0] + 0.7, B.legR[1] + 0.7], [s.kneeL, s.ankleL, B.legR[1] + 0.7, B.legR[2] + 1.3], [s.hipR, s.kneeR, B.legR[0] + 0.7, B.legR[1] + 0.7], [s.kneeR, s.ankleR, B.legR[1] + 0.7, B.legR[2] + 1.3]] as const) for (let i = 0; i <= 6; i++) {
    const k = i / 6, q = lerp3(a, b, k), r = ra + (rb - ra) * k, sh = (top[2] - q[2]) / H;
    if (sh < 0.12 || sh > 1.05) continue;
    const p = lerp3(top, foot, Math.min(1, sh)), lat = Math.abs(dot(sub(q, beltC), tg) - dot(sub(p, beltC), tg));
    if (lat > 2.3 + r * 0.8) continue;
    const qd = dot(sub(q, beltC), dir);
    if (qd <= 0) continue;
    const need = qd + r * Math.sqrt(Math.max(0, 1 - (lat / (2.3 + r)) ** 2)) + 0.3 - dot(sub(p, beltC), dir);
    if (need > 0) push = Math.max(push, need / Math.min(1, sh));
  }
  return Math.min(push, 14);
}

type Stuffs = Record<string, number>;
/** A HAND SHUT ROUND A WAND, held like a pistol (`gunHand`, `wandIn`, their own sizes): the grip down through the fist, four fingers round it, the thumb along its top; the wand a long bone, a
 * knuckle over the fist, its shaft, and in its mouth the light. Gives back where the light is. */
function wandHand(b: Solid7, S: 'L' | 'R', o: { el: V3; hand: V3; fd: V3; aim: V3; outS: V3 }, m: Stuffs): V3 {
  const a = norm(o.aim);
  let dn = sub(DOWN, mul(a, dot(DOWN, a)));
  dn = len(dn) < 0.3 ? mul(sq(o.outS, o.fd), -1) : norm(dn);
  const g = norm(add(dn, mul(a, -0.45))), sx = norm(cross(g, a)), cc = add(o.hand, mul(o.fd, 1.3)), at = add(cc, mul(g, -3.45));
  const nm = `wand${S}`, x = norm(cross(dn, a));
  // the wrist, and the fist: its back, the ridge of its knuckles, the fingers told apart along the grip
  const wf = sq([0, 0, 1], o.fd), ws = norm(cross(o.fd, wf));
  b.loft(`wrist${S}`, m.skin, [ring(lerp3(o.el, o.hand, 0.86), mul(wf, 1.25), mul(ws, 1.25), 5), ring(add(o.hand, mul(o.fd, 0.6)), mul(wf, 1.3), mul(ws, 1.3), 5)], { dk: () => -0.08 });
  const P = (f: number, q: number, u: number): V3 => at3(cc, a, f, sx, q, g, u);
  const F = [[-1.8, 1.1], [0.2, 1.95], [1.7, 1.6], [2.15, 0], [1.7, -1.6], [0.2, -1.95], [-1.8, -1.1]] as const, h = 1.9;
  for (let i = 0; i < 7; i++) {
    const [p, q] = [F[i], F[(i + 1) % 7]];
    if (i > 0 && i < 5) for (let j = 0; j < 3; j++) b.quad(`fist${S}`, m.skin, P(p[0], p[1], -h + (j * 2 * h) / 3), P(q[0], q[1], -h + (j * 2 * h) / 3), P(q[0], q[1], -h + ((j + 1) * 2 * h) / 3), P(p[0], p[1], -h + ((j + 1) * 2 * h) / 3), j === 0 ? 0.14 : j === 1 ? -0.02 : -0.12);
    else b.quad(`fist${S}`, m.skin, P(p[0], p[1], -h), P(q[0], q[1], -h), P(q[0], q[1], h), P(p[0], p[1], h), -0.04);
  }
  for (const t of [-1, 1]) for (let i = 1; i < 6; i++) b.tri(`fist${S}`, m.skin, P(F[0][0], F[0][1], t * h), P(F[i][0], F[i][1], t * h), P(F[i + 1][0], F[i + 1][1], t * h), t < 0 ? 0.08 : -0.1);
  // THE WAND
  const R = (c: V3, r: number, w = r): V3[] => ring(c, mul(dn, -r), mul(x, w), 6, undefined, 30), under = (_: number, j: number): number => (j > 0 && j < 4 ? -0.2 : 0.04);
  const G = (u: number, r: number): V3[] => ring(at3(at, g, u), mul(a, r), mul(sx, r), 5);
  b.loft(`${nm}grip`, m.bone, [G(-0.6, 0.95), G(6.8, 1.05)], { cap: [true, true], dk: () => -0.1 });
  b.ball(`${nm}butt`, m.bone, at3(at, g, 8.0), mul(a, 1.5), mul(sx, 1.35), mul(g, 1.25), 3, 6);
  const A = (u: number, up = 0): V3 => at3(at, a, u, dn, -0.3 - up);
  b.loft(`${nm}knuckle`, m.bone, [R(A(1.3), 0.9), R(A(1.7), 1.5), R(A(3.7), 1.5), R(A(4.1), 0.9)], { cap: [true, true], dk: under });
  b.loft(`${nm}hammer`, m.bone, [R(at3(at, a, -0.7, dn, -1.6), 0.6), R(at3(at, a, -1.9, dn, -2.7), 0.5)], { cap: [true, true] });
  b.loft(`${nm}shaft`, m.bone, [R(A(3.9), 1.0), R(A(6.4), 0.9), R(A(10.2), 0.95), R(A(12.6), 1.15)], { cap: [true, true], dk: under });
  const t0 = A(13.6);
  // (its mouth: the bone's two knuckles, and the light held between them)
  for (const sg of [1, -1]) b.ball(`${nm}mouth`, m.bone, at3(A(12.7), x, sg * 0.75), mul(a, 0.95), mul(x, 0.8), mul(dn, 1.15), 3, 6);
  b.loft(`${nm}light`, m.light, [R(at3(t0, a, -0.8), 1.0), R(at3(t0, a, 0.5), 1.5), R(at3(t0, a, 2.6), 0.2)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const t = (45 + i * 90) * D, w = add(mul(dn, -Math.cos(t)), mul(x, Math.sin(t))), q = norm(add(w, mul(a, 0.55))), c = at3(t0, a, 0.1);
    b.loft(`${nm}light`, m.light, [ring(at3(c, q, 0.6), mul(a, 0.8), mul(cross(a, w), 0.8), 4), ring(at3(c, q, 3.0), mul(a, 0.2), mul(cross(a, w), 0.2), 4)], { cap: [true, true], dk: () => -0.06 });
  }
  return at3(t0, a, 0.8);
}

/** HIS HEAD: a long gaunt face in the shade of the brim, white brows, a long white moustache that hangs past his chin, an old scar; the wide black hat, its right side pinned up. */
function head(b: Solid7, s: Skeleton, m: Stuffs): void {
  const [ff, fl, fu] = s.face, R = SS_B.headR, cu = s.chest[2], cf = s.chest[0], cl = s.chest[1];
  const H = (x: number, y: number, z: number): V3 => at3(s.head, ff, x * R[0], fl, y * R[1], fu, z * R[2]);
  b.loft('neck', m.face, [ring(at3(s.neck, cu, -0.6), mul(cf, 2.0), mul(cl, 2.2), 7), ring(H(-0.1, 0, -0.5), mul(cf, 2.0), mul(cl, 2.2), 7)], { dk: () => -0.25 });
  const ROWS: readonly [number, readonly (readonly [number, number])[]][] = [
    [0.56, [[0.92, 0], [0.88, 0.4], [0.68, 0.8], [0.1, 0.98], [-0.5, 0.8], [-0.95, 0]]],
    [0.24, [[1.0, 0], [0.96, 0.4], [0.74, 0.82], [0.1, 0.98], [-0.5, 0.8], [-0.95, 0]]],
    [0.06, [[0.86, 0], [0.82, 0.4], [0.7, 0.8], [0.1, 0.96], [-0.5, 0.8], [-0.95, 0]]],
    [-0.2, [[0.94, 0], [0.94, 0.42], [0.74, 0.84], [0.1, 0.92], [-0.5, 0.72], [-0.9, 0]]],
    [-0.62, [[0.9, 0], [0.8, 0.4], [0.5, 0.68], [0.0, 0.78], [-0.4, 0.5], [-0.7, 0]]],
    [-1.12, [[0.9, 0], [0.76, 0.28], [0.44, 0.44], [-0.1, 0.46], [-0.3, 0.3], [-0.5, 0]]],
  ];
  b.loft('face', m.face, ROWS.map(([u, r]) => [...r.map(([f, l]) => H(f, l, u)), ...r.slice(1, 5).reverse().map(([f, l]) => H(f, -l, u))]), { cap: [true, true] });
  // the nose, long and straight
  const br = H(0.94, 0, 0.16), tip = H(1.3, 0, -0.26), wl = H(0.92, 0.24, -0.32), wr = H(0.92, -0.24, -0.32), un = H(0.96, 0, -0.38);
  b.tri('face', m.face, br, wl, tip, 0.05); b.tri('face', m.face, br, tip, wr, 0.05); b.tri('face', m.face, tip, wl, un, -0.12); b.tri('face', m.face, tip, un, wr, -0.12);
  for (const sg of [1, -1]) b.block('ear', m.face, H(-0.14, 0.98 * sg, -0.04), mul(ff, 0.7), mul(fl, 0.4), mul(fu, 1.1));
  // white hair behind his ears, down to the collar
  const N = (u: number, f: number, w: number): V3[] => [70, 108, 144, 180, 216, 252, 290].map((a) => H(Math.cos(a * D) * f - 0.1, Math.sin(a * D) * w, u));
  b.loft('hair', m.hair, [N(0.5, 0.9, 1.0), N(-0.1, 0.98, 1.06), N(-0.9, 0.98, 1.0), N(-1.3, 0.86, 0.8)], { open: true });
  for (const sg of [1, -1]) {
    const T = (x: number, y: number, z: number, r: number): V3[] => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => at3(H(x, y * sg, z), ff, i * r, fl, j * r * 0.9));
    b.loft('tash', m.hair, [T(1.08, 0.12, -0.34, 0.6), T(1.0, 0.46, -0.5, 0.75), T(0.86, 0.58, -0.86, 0.65), T(0.8, 0.56, -1.3, 0.35)], { cap: [true, true] });
  }

  // --- THE HAT, by its own numbers (`cowHat`: tipped back twelve degrees, brim, curl, the pinned side, a cattleman's crown)
  const tl = 12 * D, uf = norm(add(mul(fu, Math.cos(tl)), mul(ff, -Math.sin(tl)))), fw = norm(add(mul(ff, Math.cos(tl)), mul(fu, Math.sin(tl)))), base = H(-0.1, 0, 0.56);
  const P = (x: number, y: number, z: number): V3 => at3(base, fw, x, fl, y, uf, z);
  // (the brim: flat, rolled up at his left; at his right a flap of it stands pinned against the crown)
  const BR: readonly (readonly [number, number, number])[] = [[7.1, 0, 0.1], [6.2, 3.6, 0.2], [4.6, 7.0, 1.2], [2.4, 9.6, 2.6], [-2.4, 9.6, 2.6], [-4.8, 7.0, 1.2], [-6.4, 3.6, 0.2], [-7.1, 0, 0], [-6.2, -3.8, 0], [-3.4, -6.7, 0], [3.4, -6.7, 0], [6.2, -3.8, 0]];
  const IN: readonly (readonly [number, number])[] = [[3.9, 0], [3.5, 1.9], [2.5, 3.2], [0.9, 3.8], [-0.9, 3.8], [-2.6, 3.2], [-3.6, 1.9], [-4.1, 0], [-3.6, -1.9], [-2.6, -3.2], [2.6, -3.2], [3.5, -1.9]];
  b.loft('brim', m.felt, [IN.map(([x, y]) => P(x, y, 0.2)), BR.map(([x, y, z]) => P(x, y, z))], { back: m.ink });
  b.loft('rim', m.felt, [BR.map(([x, y, z]) => P(x, y, z + 0.1)), BR.map(([x, y, z]) => P(x * 1.02, y * 1.02, z - 0.75))], { dk: () => 0.12 });
  const U = (x: number, z: number, o = 0): V3 => P(x, -4.2 - z * 0.22 - o, z);
  b.loft('pinned', m.felt, [[U(-4.9, 0), U(-2.6, 0), U(0, 0), U(2.6, 0), U(4.9, 0)], [U(-4.7, 3.8), U(-2.9, 5.8), U(0, 6.8), U(2.9, 5.9), U(4.8, 3.9)]], { open: true });
  b.loft('pinedge', m.felt, [[U(-4.7, 3.8, 0.3), U(-2.9, 5.8, 0.3), U(0, 6.8, 0.3), U(2.9, 5.9, 0.3), U(4.8, 3.9, 0.3)], [U(-4.7, 3.8, -0.6), U(-2.9, 5.8, -0.6), U(0, 6.8, -0.6), U(2.9, 5.9, -0.6), U(4.8, 3.9, -0.6)]], { open: true });
  // (the crown: narrower above, pinched before, a crease along its top)
  const CR = (z: number, kx: number, ky: number, pinch: number): V3[] => IN.map(([x, y], j) => P(x * kx - (j < 2 || j === 11 ? pinch : 0), y * ky, z));
  b.loft('crown', m.felt, [CR(0.2, 1, 1, 0), CR(3.6, 0.99, 0.97, 0.2), CR(6.9, 0.94, 0.9, 0.7)]);
  const top = CR(6.9, 0.94, 0.9, 0.7), mid = (x: number): V3 => P(x, 0, 6.1);
  for (let j = 0; j < 12; j++) { const p = top[j], q = top[(j + 1) % 12], c = mid(clamp(((IN[j][0] + IN[(j + 1) % 12][0]) / 2) * 0.8, -2.8, 2.4)); b.tri('crown', m.felt, c, p, q, 0.06); }
  b.loft('band', m.band, [CR(0.35, 1.06, 1.06, 0), CR(1.5, 1.05, 1.05, 0)]);
  const pin = U(3.6, 3.6);
  b.block('pin', m.silver, at3(pin, fl, -0.5), mul(fw, 1.1), mul(uf, 1.1), mul(fl, 0.4));
  b.block('gem', m.light, at3(pin, fl, -1.0), mul(fw, 0.7), mul(uf, 0.7), mul(fl, 0.3));
}

/** HIM, painted: at a moment, from one of his eight sides. */
export function paintGunslinger(m: Moment, side: SlSide | number, rim: string | null = FRIEND_RIM): SlFrame {
  const deg = typeof side === 'number' ? side : SL_TURN[side], C = RELOAD_CANVAS;
  const st = turnedStage(stage('front', C.ax, C.ay, C), deg), { b, tips } = buildGunslinger(m, deg);
  const drawn = paint7(b, st, [], C.w, C.h, rim);
  return { px: drawn.px, drawn, ax: C.ax, ay: C.ay, st, solid: b, tips };
}
