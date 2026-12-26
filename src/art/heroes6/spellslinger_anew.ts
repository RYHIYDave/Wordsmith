// THE GUNSLINGER IN THE PAINT OF THE OTHER FOUR (the owner of the line-up: "The spellslinger also sticks out in the line up of heroes.  His art style is closer to the old than
// the new"). HE is not touched: December's figure, his pick (spellslinger.ts), on his own bones, in his own pose, holding his wands as he holds them. Only the brush is another: a true
// solid of flat pieces under one hard light, by the tool the Cannoneer, the Gladiator, the Cleric and the Assassin are painted with (art/anew_solid.ts).
//   EVERY SIZE here is the old sculptor's own (spellslinger.ts: `tails`, `mantle`, `cowHat`, `gunHand`, `wandIn`), so that his outline stays: tools/heroes6_spellslinger_anew.ts lays the two
//   over one another. The bones, and the ways his wands point, come from `measureSl`.
//   CYAN is where it glows and tells something, and nowhere else: the mouths of his wands, the hem of his coat, the band of his hat.
import type { Px } from '../../engine/px';
import { Solid7, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7, RGB, Stuff } from '../anew_solid';
import { stage } from '../skin';
import type { Stage } from '../skin';
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';
import { FRIEND_RIM } from '../hero3_knight';
import { turnedStage } from '../warrior_up';
import { RELOAD_CANVAS, SL_TURN, SS_B, SS_TALL, measureSl } from './spellslinger';
import type { Moment, SlSide } from './spellslinger';
import { restAt } from './spellslinger_moves';
import { shine } from './spellslinger_anew_lights';
import { edge } from '../kit';

// --- HIS COLOURS, seven tones each: his own of December in the light, violet and indigo in the dark
const COAT = ramp7('#0e0c2a', '#171a42', '#232c5c', '#33427a', '#4a5e98', '#7186ba', '#a9badd');
const LINING = ramp7('#0c0a22', '#13112f', '#1a1b42', '#232a56', '#2e3a6a', '#3f5084', '#5a70a4');
const WOOL = ramp7('#2c2446', '#50465a', '#7e7178', '#aa9e8e', '#d4caae', '#eae2ca', '#fbf6e6');
/** (the woven edge of his poncho: a dyed thread, no light) */
const THREAD = ramp7('#16203c', '#1e3850', '#285668', '#367682', '#539a9e', '#86c0ba', '#c4e6dc');
const FELT = ramp7('#0b0918', '#141020', '#201a2a', '#352d39', '#554b50', '#7d7270', '#a89c92');
const SHIRT = ramp7('#0c0a1a', '#141124', '#1e1a30', '#2a2540', '#3a3550', '#524e68', '#74708a');
const TROUSER = ramp7('#0c0a1c', '#141228', '#1e1d38', '#2c2c4a', '#40415e', '#5a5c78', '#80829c');
const BOOT = ramp7('#120a18', '#201322', '#342028', '#4e332f', '#6d4c3b', '#94704f', '#c4a27a');
const LEATHER = ramp7('#0e0918', '#1c1222', '#32202c', '#4c3236', '#6a4840', '#8e6850', '#b89470');
export const BONE = ramp7('#2c243a', '#554a52', '#8b7d6c', '#b8aa8a', '#dcd0b0', '#f4ecd4', '#ffffff');
const SKIN = ramp7('#33183a', '#5e3048', '#935258', '#c07c70', '#e2a68c', '#f8ccac', '#ffe8d2');
const HAIR = ramp7('#2a2440', '#565068', '#8a8692', '#b8b5b8', '#dcdad6', '#f2f0ea', '#ffffff');
const SILVER = ramp7('#16183a', '#2c3458', '#4c5a82', '#7486ac', '#a2b4d0', '#d2e0ee', '#ffffff');
export const LIGHT = ramp7('#0a3450', '#0f5f7c', '#1c86a4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const INK7 = ramp7(...Array.from({ length: 7 }, () => '#0c0a1e'));

/** The light in a crystal: his wands' and his hat pin's. */
const CRYSTAL: Stuff = { ramp: LIGHT, gain: 1.3, lift: 0.06, steps: [2, 2, 3, 3, 4, 4, 5], takes: 0, glows: true, bold: 1.3 };

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  const p = y ? add(c, add(mul(x, a), mul(y, b))) : add(c, mul(x, a));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0.02): V3 => (p[2] < least ? [p[0], p[1], least] : p);
const DOWN: V3 = [0, 0, -1];
/** (how his coat hangs as he stands at his ease, the first picture of it: from there its swing is told) */
const RESTS: V3 = restAt(0).sway;

/** (the number of a dot that is a light of the moment, among the parts) */
export const LIT_UP = -4;
export interface SlFrame { px: Px; drawn: Drawn7; ax: number; ay: number; st: Stage; solid: Solid7; tips: [V3, V3] }

/** HIM at a moment, from the side he is turned to (`deg`, to his left: SL_TURN), as flat pieces. */
export function buildGunslinger(m: Moment, deg: number, st: Stage, dark: Partial<Record<'L' | 'R', boolean>> = {}): { b: Solid7; tips: [V3, V3]; s: Skeleton } {
  const { s, aims, coat: laid } = measureSl(m, deg), B = SS_B, b = new Solid7(), spun = m.spun && m.spun.k > 0 ? m.spun : null, rolled = (m.wrap ?? 0) > 0.5 && s.chest[2][2] < 0.72;
  b.sun = 0.53;
  // (what is drawn on his face goes with his head, a whole dot at a time: no older tone of it is laid over it when he stands and his dots are held still)
  b.dotsOwn = true;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  const cloth: Partial<Stuff> = { steps: [1, 1, 2, 3, 4, 4, 5], whole: 8, seam: 0.8 };
  const coat = b.stuff({ ramp: COAT, gain: 1.3, lift: 0.02, ...cloth, takes: 0 });
  const sleeve = b.stuff({ ramp: COAT, gain: 1.3, lift: 0.0, ...cloth, whole: 5, takes: 0 });
  const lining = b.stuff({ ramp: LINING, gain: 1.1, lift: -0.02, steps: [1, 1, 2, 2, 3, 3, 3], whole: 8, takes: 0 });
  // (the hat's shade lies on the collar round his face, with one clean edge: his face stands out of it)
  const collarAt = at3(s.neck, cu, 2.6, cf, -0.3);
  const wool = b.stuff({ ramp: WOOL, gain: 1.35, lift: -0.02, steps: [1, 2, 2, 3, 4, 4, 5], whole: 8, seam: 0.45, takes: 0, paint: (_u, _v, t, p) => { const q = sub(p, collarAt); return dot(q, cu) > -0.6 && Math.hypot(dot(q, cf), dot(q, cl) * 0.86) < 6.4 ? Math.max(-2, 2 - t) : 0; } }), over = b.stuff({ ...b.stuffs[wool], seam: undefined });
  const hat: Stuff = { ramp: FELT, gain: 1.35, lift: -0.06, steps: [1, 1, 2, 3, 4, 4, 4], whole: 6, seam: 0.7, edge: true, takes: 0 }, felt = b.stuff(hat), crown = b.stuff({ ...hat, lift: 0.0, steps: [1, 1, 2, 2, 3, 4, 4], edge: false }), brim = b.stuff({ ...hat, glows: true });
  const shirt = b.stuff({ ramp: SHIRT, gain: 1.1, lift: -0.04, steps: [1, 1, 2, 2, 3, 3, 4], whole: 6, seam: 0.6, takes: 0 });
  const trouser = b.stuff({ ramp: TROUSER, gain: 1.3, lift: 0.13, steps: [1, 1, 2, 3, 3, 4, 4], whole: 7, seam: 0.8, takes: 0 });
  const boot = b.stuff({ ramp: BOOT, gain: 1.3, lift: -0.04, steps: [1, 1, 2, 3, 3, 4, 4], whole: 5, seam: 0.6, takes: 0 });
  const leather = b.stuff({ ramp: LEATHER, gain: 1.2, lift: 0.0, steps: [1, 1, 2, 3, 4, 4, 5], whole: 4, seam: 0.5, takes: 0 });
  const brimAt = add(s.head, add(mul(ff, 0.0), mul(fu, B.headR[2] * 0.2)));
  // (the brim's shade lies over his brow with one clean edge)
  const face = b.stuff({ ramp: SKIN, gain: 0.95, lift: 0.2, steps: [3, 3, 3, 3, 4, 5, 5], least: 2, whole: 3, takes: 0, paint: (_u, _v, t, q) => (dot(sub(q, brimAt), fu) > 0 ? Math.min(-1, 2 - t) : 0) });
  const hair = b.stuff({ ramp: HAIR, gain: 1.1, lift: 0.04, steps: [1, 1, 1, 2, 2, 3, 3], least: 1, whole: 3, bold: 1.2, takes: 0 });
  const iron = b.stuff({ ramp: SILVER, gain: 1.1, lift: -0.12, steps: [2, 2, 2, 3, 3, 4, 4], takes: 0 });
  const tash = b.stuff({ ramp: HAIR, gain: 1.1, lift: 0.1, steps: [3, 3, 3, 3, 4, 5, 5], least: 3, bold: 1.2, takes: 0 });
  const silver = b.stuff({ ramp: SILVER, gain: 1.4, lift: 0.06, steps: [1, 1, 2, 3, 4, 5, 6], whole: 3, seam: 0.4, takes: 0 });
  const thread = b.stuff({ ramp: THREAD, gain: 1.2, lift: 0.04, steps: [1, 2, 2, 3, 4, 4, 5], whole: 4, bold: 1.3, takes: 0 });
  const light = b.stuff(CRYSTAL);
  const hem = b.stuff({ ramp: LIGHT, gain: 0.8, lift: 0.15, steps: [3, 3, 3, 3, 4, 4, 4], whole: 6, takes: 0, glows: true, bold: 1.4 });
  const inner = b.stuff({ ramp: LIGHT, gain: 0.8, lift: -0.1, steps: [1, 1, 1, 2, 2, 2, 2], whole: 3, takes: 0, glows: true, bold: 1.4 });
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
    b.block(`spur${S}`, iron, sp, mul(back, 0.9), mul(fs, 0.35), [0, 0, 0.75]);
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
  // (in the dance, and in the roll, the boards' own runs are December's too, point by point from the belt to the hem: `COAT`)
  const beltC = add(belly.c, mul(bu, -belly.h[2] * 0.5)), boards = laid.boards.map((o) => ({ ...o, tg: norm(cross([0, 0, 1], o.dir)), wide: 2.3 })), runs = laid.runs, flies = runs.size > 0, on = spun ? clamp(spun.k / 0.35) : 0;
  boards.forEach((o, i) => { for (const n of [boards[i - 1], boards[i + 1]]) if (n) o.wide = Math.max(o.wide, Math.min(4.6, 0.62 * len(sub(n.foot, o.foot)))); });
  type Run = readonly [number, number, number];
  const WIDE = 2.1 * (spun && m.wrap === undefined ? on : 0.3);
  /** (a board's run at `v` of its way from the belt to the hem) */
  const runAt = (i: number, v: number): V3 => {
    const l = runs.get(i + 1) as V3[], n = clamp(v) * (l.length - 1), k = Math.min(l.length - 2, Math.floor(n)), p = lerp3(l[k], l[k + 1], n - k);
    // (as he comes up out of the roll it only falls open: half as far, or its bright hem stands on edge beside his boot like a blade)
    return spun && m.wrap !== undefined ? lerp3(lerp3(boards[i].top, boards[i].foot, v), p, 0.36) : p;
  };
  /** (one sheet of it that flies: its runs told by how far round they lie, in boards, and how far the fold stands out there) */
  const flying = (rs: readonly (readonly [number, number])[], from: number, to: number, nm: string): void => {
    const V = [0, 0.1, 0.24, 0.4, 0.56, 0.72, 0.86, 0.925], at = (p: number, v: number): V3 => { const i = Math.max(from, Math.min(to - 1, Math.floor(p))); return lerp3(runAt(i, v), runAt(i + 1, v), p - i); };
    const row = (v: number, out = 0): V3[] => {
      let line = rs.map(([p]) => at(p, v));
      const e = 0.06, n1 = line.length - 1;
      // (each of his ten boards ended at a height of its own: one cloth has one hem, so towards it the runs are drawn together into one sweep)
      for (let q = 0; q < 2; q++) line = line.map((c, j) => (j === 0 || j === n1 ? c : lerp3(c, lerp3(line[j - 1], line[j + 1], 0.5), 0.75 * clamp(v * 1.4 - 0.2))));
      // (and where it is narrow its folds are shallow)
      const deep = clamp(len(sub(line[n1], line[0])) / (2.6 * n1));
      // (each board was broad: its outer half stands past its own run, more the further down)
      const past = (j: number, k: number): V3 => at3(line[j], norm(sub(line[j], line[k]), boards[Math.round(rs[j][0]) < 5 ? 0 : 9].tg), WIDE * clamp(0.25 + v * 1.6));
      if (rs[0][0] <= from + 0.01) line[0] = past(0, 1);
      if (rs[n1][0] >= to - 0.01) line[n1] = past(n1, n1 - 1);
      return line.map((q, j) => {
        const along = norm(sub(at(rs[j][0], Math.min(1, v + e)), at(rs[j][0], Math.max(0, v - e))), DOWN), side = sub(line[Math.min(line.length - 1, j + 1)], line[Math.max(0, j - 1)]), n = norm(cross(along, side), boards[Math.max(0, Math.min(9, Math.round(rs[j][0])))].dir);
        return floor(at3(q, n, 0.5 + rs[j][1] * deep * clamp(v * 1.3) + out), 0.5);
      });
    };
    b.loft(`coat${nm}`, coat, V.map((v) => row(v)), { open: true, back: lining, dk: (_, j) => (rs[j][1] > rs[j + 1][1] ? -0.06 : 0.05) });
    b.loft(`hem${nm}`, hem, [row(0.925, 0.12), row(1.0, 0.12)], { open: true, back: inner });
  };
  const tail = (rs: readonly Run[], nm: 'L' | 'R'): void => {
    if (flies) {
      // (thrown out he has December's two halves, five boards each; as it falls home the split goes back to where it is at rest)
      const L = nm === 'L', p = rs.map(([i, k, o]) => { const q = i + k * 0.5; return [L ? q + (q + 0.45) * on * 0.248 : q - (9.45 - q) * on * 0.14 + (9.45 - q) * 0.0, o] as const; });
      const to = p.map(([q, o]) => [L ? Math.min(q, 4.45) : Math.max(q, 3.7 + 0.85 * on), o] as const);
      if (L) flying(to, 0, spun ? 4 : 9, nm);
      else if ((spun?.third ?? 0) > 0) { flying([...to.filter(([q]) => q < 6.4), [6.42, 0]], 5, 6, nm); flying([[6.58, 0], ...to.filter(([q]) => q > 6.6)], 7, 9, nm); }
      else flying(to, spun ? 5 : 0, 9, nm);
      return;
    }
    const run = (v: number, out = 0): V3[] => rs.map(([i, k, o]) => { const q = boards[i], w = q.wide * k; return at3(lerp3(q.top, q.foot, v), q.tg, w * (v < 0 ? 1 + v : 1), q.dir, 0.5 + o * clamp(v * 1.3) + out); });
    b.loft(`coat${nm}`, coat, [run(-0.24), run(0), run(0.36), run(0.7), run(0.925)], { open: true, back: lining, dk: (_, j) => (rs[j][2] > rs[j + 1][2] ? -0.06 : 0.05) });
    const top = run(0.925, 0.12), low = run(1.0, 0.12), n = nm === 'L' ? rs.length - 2 : rs.length;
    b.loft(`hem${nm}`, hem, [top.slice(0, n), low.slice(0, n)], { open: true, back: lining });
    // (of its inside one sees the line only on the corner that swings out behind him, and only from behind, dim)
    if (nm === 'L') b.loft(`hem${nm}`, hem, [top.slice(n - 1), low.slice(n - 1)], { open: true, back: dot(st.eye, hf) < 0 ? inner : lining });
  };
  // (blown back as he runs, the split behind is shut: the right tail laps over the left by a clear step, so that its edge is one line all the way down, in every picture or in none)
  const lap = flies ? 0 : clamp((len(sub(m.sway, RESTS)) - 2) / 3);
  tail([[0, -0.9, 0.3], [0, 0.4, -0.8], [1, 0.2, 1.0], [2, 0, -0.9], [3, -0.2, 0.9], [3, 0.95 - 0.35 * lap, 0.2 - 0.7 * lap]], 'L');
  tail([[4, -0.5 - 0.7 * lap, 0.4 + 1.3 * lap], [4, 0.5, -0.9 + 0.9 * lap], [5, 0.3, 1.0], [6, 0, -1.1], [7, 0, 1.0], [8, 0.2, -0.9], [9, 0.9, 0.3]], 'R');
  // (what of the coat is over the belt stays on him as its tails fly)
  if (flies) b.loft('bodice', coat, [[-0.3, -0.25], [-0.02, 0.3], [0.05, 0.35]].map(([v, o]) => boards.map((q) => at3(lerp3(q.top, q.foot, v), q.dir, o))), { open: true, back: lining });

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
    // (what of it is under the poncho is not laid at all: nothing of it can come through the cloth)
    b.loft(`upper${S}`, sleeve, [U(0.48, 2.0), U(0.6, 2.6), U(1.06, 2.4)], { cap: [true, true] });
    b.loft(`fore${S}`, sleeve, [V(-0.1, 2.2), V(0.2, 2.6), V(0.68, 2.1)], { cap: [true, true] });
    b.loft(`cuff${S}`, sleeve, [V(0.6, 2.0), V(0.62, 2.7), V(0.86, 2.6), V(0.9, 1.6)], { cap: [true, true], dk: (i) => (i === 1 ? 0.06 : -0.06) });
    tips[L ? 0 : 1] = wandHand(b, S, { el, hand, fd, aim: aims[L ? 0 : 1], outS, eye: st.eye, dark: dark[S] ?? false, roll: (L ? m.rollL : m.rollR) ?? 0, dim: m.dim ?? 1 });
  }

  // --- THE PONCHO: pale wool, short, over both shoulders and halfway down his arms: broad planes that fall from the shoulder; one deep fold where it goes over his right arm ----------
  {
    const c0 = at3(ribs.c, cu, dot(sub(s.neck, ribs.c), cu) - 1.0, cf, -0.3);
    // (each fall: how far round him; how far out it stands at the hem; the neck's opening dips before him)
    const FALL: readonly (readonly [number, number])[] = [[0, 0.3], [22, -0.2], [46, -0.8], [76, 0], [104, 0], [132, -0.8], [158, 0.6], [182, -0.7], [204, 0.6], [228, -0.8], [256, 0], [284, 0], [314, -0.8], [338, 0.4]];
    const ROW: readonly (readonly [number, number, number])[] = [[5.8, 4.2, 4.6], [5.1, 5.4, 7.6], [2.6, 6.4, 9.2], [-2.2, 7.9, 9.7], [-6.4, 9.6, 10.4], [-7.5, 10.0, 10.7]];
    // (WHERE HE LIFTS AN ARM the cloth over it goes up with it and lies along it, as far as nearly to the elbow, and what is before and behind hangs from it; an arm that hangs leaves it as it is)
    const LIES_ON: readonly (readonly [number, number])[] = [[0, 0], [0.6, 4.1], [3.0, 3.7], [6.4, 3.4], [9.2, 3.2], [10.0, 3.2]];
    const lifts = (['L', 'R'] as const).map((S) => {
      const sg = S === 'L' ? 1 : -1, sh = sg > 0 ? s.shoulderL : s.shoulderR, ud = norm(sub(sg > 0 ? s.elbowL : s.elbowR, sh), DOWN), k = clamp((Math.acos(clamp(-dot(ud, cu), -1, 1)) / D - 22) / 42), up = add(mul(cu, 0.8), mul(cl, 0.6 * sg)), n = norm(sub(up, mul(ud, dot(up, ud))), cu);
      return { sg, sh, ud, n, ac: mul(cross(ud, n), sg), k: k * k * (3 - 2 * k) };
    });
    // (its hem swings a beat behind him with the coat; thrown out by the dance it is shorter and wider)
    const late = mul(sub(m.sway, RESTS), 0.26), whirl = spun?.k ?? 0;
    const spot = (i: number, a: number, o: number): V3 => {
      const [u0, x0, y0] = ROW[i], v = clamp((4.5 - u0) / 12), u = i > 2 ? u0 * (1 - 0.3 * whirl) : u0, x = x0 + 1.4 * whirl * v, y = y0 + 1.4 * whirl * v, c = Math.cos(a * D), q = Math.sin(a * D), off = Math.abs(((a + 540) % 360) - 180);
      const dip = i === 0 ? 6.4 * Math.max(0, 1 - off / 44) : i === 1 ? 4.6 * Math.max(0, 1 - off / 40) : 0, r = 1 + o / Math.hypot(c * x, q * y);
      let p = add(at3(at3(c0, cu, u - dip), cf, c * x * r + dip * 0.42, cl, q * y * r), mul(late, v * v));
      if (i) for (const l of lifts) {
        const d = ((((l.sg > 0 ? a : -a) % 360) + 360) % 360) - 90, far = Math.abs(d);
        if (l.k <= 0 || far > 66) continue;
        const w = l.k * (far < 16 ? 1 : ((66 - far) / 50) ** 1.7), [long, high] = LIES_ON[i];
        p = lerp3(p, at3(at3(l.sh, l.ud, long), l.n, high + o, l.ac, (-clamp(d, -26, 26) / 14) * 2.2), w);
      }
      return p;
    };
    const all = (i: number, out: number): V3[] => FALL.map(([a, o]) => spot(i, a, out + o * clamp((4.5 - ROW[i][0]) / 11)));
    b.loft('poncho', wool, [0, 1, 2, 3, 4].map((i) => all(i, 0)));
    b.loft('trim', thread, [all(4, 0.12), all(5, 0.12)], { back: lining });
    // (bent double in the roll one would look into it from below, as into a bell: there it is shut, a broad pale back, as it always was)
    if (rolled) {
      const low = all(5, 0), mid = mul(low.reduce((a, p) => add(a, p), [0, 0, 0] as V3), 1 / low.length);
      b.loft('poncho', wool, [[0, 0], [0.3, 1.7], [0.66, 2.9], [0.94, 3.3]].map(([k, d]) => low.map((p) => at3(lerp3(p, mid, k), cu, -d))), { cap: [false, true] });
    }
    // (its neck is closed round his throat by the cloth itself: his dark shirt seen through there, right under his moustache, was a mouth wide open)
    { const rim = all(0, -0.35), mid = mul(rim.reduce((a, p) => add(a, p), [0, 0, 0] as V3), 1 / rim.length); b.loft('poncho', wool, [rim.map((p) => at3(p, cu, -1.1)), rim.map((p) => at3(lerp3(p, mid, 0.72), cu, -2.6))]); }
    // (his amulet of December is left off: at this size any small dark thing there, under his face, is a second mouth, a bowl or an eye. It was tried as a crescent and as a plain pin; the cloth alone
    // is best, and his face the one drawn thing in it)
    // (over each arm it lies double: a fold that runs from the neck over the shoulder, its edge clear of the cloth under it, before him and behind him)
    for (const [S, sg] of [['L', 1], ['R', -1]] as const) {
      const lay = (i: number, out: number): V3[] => { const v = clamp((5.8 - ROW[i][0]) / 13.3), a0 = 72 - 12 * v, a1 = 112 + 16 * v, k0 = [0, 0.12, 0.8, 1, 1, 1][i], r = [0, 0.3, 0.68, 1].map((k, n) => spot(i, sg * (a0 + (a1 - a0) * k), out + [1.5, 0.9, 0.9, 1.5][n] * k0)); return sg > 0 ? r : r.reverse(); };
      const rows = [1, 2, 3, 4].map((i) => lay(i, 0)), low = [lay(4, 0.12), lay(5, 0.12)];
      b.loft(`fold${S}`, over, rows, { open: true });
      b.loft(`edge${S}`, thread, low, { open: true, back: lining });
    }
  }
  const white = b.stuff({ ramp: HAIR, takes: 0 }), mark = b.stuff({ ramp: SKIN, takes: 0 });
  head(b, s, st, { face, hair, tash, felt, crown, brim, silver, light, ink, band, white, mark }, m.hat ?? 0, rolled);
  return { b, tips, s };
}
/** Where the lights of his two wands are at a moment (`wandHand`, its own sums). */
export function tipsOf(m: Moment, deg: number): [V3, V3] {
  const { s, aims } = measureSl(m, deg);
  return (['L', 'R'] as const).map((S, i) => {
    const L = i === 0, el = L ? s.elbowL : s.elbowR, hand = L ? s.handL : s.handR, fd = norm(sub(hand, el), s.chest[0]), { a, dn, g } = gripOf(aims[i], fd, mul(s.chest[1], L ? 1 : -1), (L ? m.rollL : m.rollR) ?? 0);
    return at3(at3(add(add(hand, mul(fd, 1.3)), mul(g, -3.45)), a, 13.6 + 0.8, dn, -0.3), a, 0);
  }) as [V3, V3];
}
/** How a wand lies in his hand: its own way, down square to it (turned round it by the wrist, `roll` degrees), and the way of its grip. */
function gripOf(aim: V3, fd: V3, outS: V3, roll: number): { a: V3; dn: V3; g: V3 } {
  const a = norm(aim);
  let dn = sub(DOWN, mul(a, dot(DOWN, a)));
  dn = len(dn) < 0.3 ? mul(sq(outS, fd), -1) : norm(dn);
  if (roll) dn = norm(add(mul(dn, Math.cos(roll * D)), mul(cross(a, dn), Math.sin(roll * D))));
  return { a, dn, g: norm(add(dn, mul(a, -0.45))) };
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
/** A HAND SHUT ROUND A WAND, held like a pistol (`gunHand`, `wandIn`, their own sizes): the grip goes down through the fist, four fingers told apart round it, the thumb along its top; the
 * wand a long bone, a knuckle over the fist, a narrow shaft, a knuckle at its mouth, and between that one's two halves the light. Gives back where the light is. */
function wandHand(b: Solid7, S: 'L' | 'R', o: { el: V3; hand: V3; fd: V3; aim: V3; outS: V3; eye: V3; dark: boolean; roll: number; dim: number }): V3 {
  const { a, dn, g } = gripOf(o.aim, o.fd, o.outS, o.roll);
  const sx = norm(cross(g, a)), cc = add(o.hand, mul(o.fd, 1.3)), at = add(cc, mul(g, -3.45)), nm = `wand${S}`;
  // THE FIST. Its front half is the fingers, four of them, every other one in shade; behind them the back of the hand is plain; the first finger lies along under the bone, where the trigger is.
  const h = 2.1, skin = b.stuff({ ramp: SKIN, gain: 1.1, lift: 0.12, steps: [2, 3, 3, 3, 4, 5, 5], least: 2, whole: 2, seam: 0.6, takes: 0.3, paint: (_u, _v, t, p) => {
    const q = sub(p, cc), u = dot(q, g) / h, f = dot(q, a);
    return f < 0.25 || f > 3 ? 0 : Math.floor((u + 1) * 2) % 2 ? Math.max(-2, 2 - t) : 0;
  } });
  const wf = sq([0, 0, 1], o.fd), ws = norm(cross(o.fd, wf));
  b.loft(`wrist${S}`, skin, [ring(lerp3(o.el, o.hand, 0.86), mul(wf, 1.25), mul(ws, 1.25), 5), ring(add(o.hand, mul(o.fd, 0.6)), mul(wf, 1.35), mul(ws, 1.35), 5)], { dk: () => -0.12 });
  const P = (f: number, q: number, u: number): V3 => at3(cc, a, f, sx, q, g, u);
  const F = [[-1.8, 1.1], [0.2, 1.95], [1.7, 1.6], [2.2, 0], [1.7, -1.6], [0.2, -1.95], [-1.8, -1.1]] as const;
  for (let i = 0; i < 7; i++) { const [p, q] = [F[i], F[(i + 1) % 7]]; b.quad(`fist${S}`, skin, P(p[0], p[1], -h), P(q[0], q[1], -h), P(q[0], q[1], h), P(p[0], p[1], h), i > 0 && i < 5 ? 0.04 : 0); }
  for (const t of [-1, 1]) for (let i = 1; i < 6; i++) b.tri(`fist${S}`, skin, P(F[0][0], F[0][1], t * h), P(F[i][0], F[i][1], t * h), P(F[i + 1][0], F[i + 1][1], t * h), t < 0 ? 0.08 : -0.1);
  b.loft(`first${S}`, skin, [ring(P(1.2, dot(sx, o.outS) > 0 ? 1.0 : -1.0, -h * 0.72), mul(g, 0.8), mul(sx, 0.8), 4), ring(P(4.4, dot(sx, o.outS) > 0 ? 0.9 : -0.9, -h * 0.92), mul(g, 0.6), mul(sx, 0.6), 4)], { cap: [true, true], dk: () => 0.1 });
  // (the thumb, on the inner side, up over the fingers toward the bone)
  const inn = dot(sx, o.outS) > 0 ? -1 : 1;
  b.loft(`thumb${S}`, skin, [ring(P(-0.7, inn * 1.7, -1.0), mul(g, 0.75), mul(sx, 0.7), 4), ring(P(1.9, inn * 2.1, -1.7), mul(g, 0.6), mul(sx, 0.5), 4)], { cap: [true, true], dk: () => 0.12 });
  return wandAt(b, nm, { at, a, dn, g, eye: o.eye, dark: o.dark, dim: o.dim });
}
/** THE WAND itself, its grip going down at `at` along `g`, pointing along `a`, `dn` down square to it, seen from `eye`; its colours another pair's if told. Gives back where the light is. */
function wandAt(b: Solid7, nm: string, o: { at: V3; a: V3; dn: V3; g: V3; eye: V3; dark?: boolean; dim: number; plain?: boolean }, wood = BONE, fire = LIGHT): V3 {
  const { at, a, dn, g } = o, along = Math.abs(dot(a, o.eye)) > 0.85, upS = norm(sub([0, 0, 1], mul(o.eye, o.eye[2]))), sx = norm(cross(g, a)), x = norm(cross(dn, a));
  // THE WAND: its under side in shade, one clean line of it
  const bone = b.stuff({ ramp: wood, gain: 1.35, lift: 0.08, steps: [1, 2, 3, 3, 4, 5, 5], least: 1, seam: along ? undefined : 0.4, whole: 2, bold: 1.35, takes: 0.4, paint: (_u, _v, t, p) => { const r = sub(p, A(0)), q = sub(r, mul(a, dot(r, a))); return !along && dot(q, upS) < -0.12 ? (t > 3 ? -2 : -1) : 0; } });
  const grip = b.stuff({ ramp: wood, gain: 1.35, lift: 0.02, steps: [1, 2, 2, 3, 4, 4, 5], least: 1, seam: 0.4, bold: 1.35, whole: 2, takes: 0 });
  // (as he sits down for good they go out, in hard steps)
  const light = b.stuff({ ...CRYSTAL, ramp: fire, steps: (CRYSTAL.steps as number[]).map((t) => Math.max(1, t - Math.round(2.6 * (1 - o.dim)))) });
  const R = (c: V3, r: number, w = r): V3[] => ring(c, mul(dn, -r), mul(x, w), 6, undefined, 30), G = (u: number, r: number): V3[] => ring(at3(at, g, u), mul(a, r), mul(sx, r), 5);
  const A = (u: number, up = 0): V3 => at3(at, a, u, dn, -0.3 - up);
  b.loft(`${nm}grip`, grip, [G(-0.6, 0.95), G(6.8, 1.05)], { cap: [true, true] });
  b.ball(`${nm}butt`, grip, at3(at, g, 8.0), mul(a, 1.5), mul(sx, 1.35), mul(g, 1.25), 3, 6, 0.06);
  b.loft(`${nm}knuckle`, bone, [R(A(1.2), 1.0), R(A(1.7), 1.7), R(A(3.6), 1.7), R(A(4.2), 1.0)], { cap: [true, true] });
  if (!o.plain) b.loft(`${nm}hammer`, bone, [R(at3(at, a, -0.7, dn, -1.6), 0.6), R(at3(at, a, -1.9, dn, -2.7), 0.5)], { cap: [true, true] });
  b.loft(`${nm}shaft`, bone, [R(A(3.9), 1.05), R(A(6.0), 0.85), R(A(10.0), 0.85), R(A(11.6), 1.05)], { cap: [true, true] });
  const t0 = A(13.6);
  // (its mouth: the bone's two knuckles, and the light held between them)
  for (const sg of [1, -1]) b.ball(`${nm}mouth`, bone, at3(A(12.4), x, sg * 0.85), mul(a, 1.2), mul(x, 1.0), mul(dn, 1.6), 3, 6);
  if (o.dark) return at3(t0, a, 0.8);
  b.loft(`${nm}light`, light, [R(at3(t0, a, -0.8), 1.0), R(at3(t0, a, 0.5), 1.5), R(at3(t0, a, 2.6), 0.2)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const t = (45 + i * 90) * D, w = add(mul(dn, -Math.cos(t)), mul(x, Math.sin(t))), q = norm(add(w, mul(a, 0.55))), c = at3(t0, a, 0.1);
    b.loft(`${nm}light`, light, [ring(at3(c, q, 0.6), mul(a, 0.8), mul(cross(a, w), 0.8), 4), ring(at3(c, q, 3.0), mul(a, 0.2), mul(cross(a, w), 0.2), 4)], { cap: [true, true], dk: () => -0.06 });
  }
  b.glows.push({ a: t0, b: at3(t0, a, 1.5), r: 3.2, k: 0.9 });
  return at3(t0, a, 0.8);
}

/**
 * HIS FACE, DRAWN: at this size a face is a handful of dots, so each side it is seen from has a drawing of its own (as the Cleric's head is one of eight), by how far round he is turned from who
 * looks on, degrees. 1 to 6: his skin's tones, 6 the old scar down his right cheek and the lit edge of his nose; W w g: his white brows and moustache in three lights.
 * HIS EYES (K, s): the brim's shade lies over brow and eyes in one band (it begins two rows above his brows, for when he lifts his head); each eye is a short dark line with one dot of steel in it,
 * the heavy white brow right down on it. Never a white dot beside a dark one: that is an eye wide open, an owl's. His mouth is shut.
 */
const FACES: Record<string, { x: number; y: number; rows: string[] }> = {
  '-45': { x: -5, y: -5, rows: ['0000000000', '0000000000', '.....11111', '..www1w111', '23KsK2K222', '4322242222', '4565356.', '4553WWw.', '.44W43g.', '..4W443.', '..3w33..', '...w....', '...g....', '...g....'] },
  '0': { x: -4, y: -5, rows: ['0000000000', '0000000000', '1111111111', '1wwg11wwg1', '1KsK12KsK1', '2222322222', '..656343.', '..4WWww3.', '..W433gw.', '..W5543g.', '..w4433g.', '..w....g.', '..g....g.'] },
  '-90': { x: -2, y: -3, rows: ['00000', '00000', '...w.', '.KKs3', '33354', '44433', '344Ww', '33wW.', '.23w.', '..3w.', '...g.', '...g.'] },
  '45': { x: -3, y: -5, rows: ['00000000', '00000000', '11111...', '1.w1wwg1', '1.K2KsK2', '2.243222', '.6535554', '.4WWW443', '.w43W543', '.g.5W43.', '.g..W3..', '....w...', '....g...'] },
  '90': { x: -2, y: -3, rows: ['00000', '00000', '.www1', '3KsK2', '53222', '5W354', 'WW543', 'Ww443', '.w332', '.w...', '.g...'] },
};
/** HIS HEAD: a long gaunt face in the shade of the brim, white brows, a long white moustache that hangs past his chin, an old scar; the wide black hat, its right side pinned up. */
function head(b: Solid7, s: Skeleton, st: Stage, m: Stuffs, tipped: number, rolled: boolean): void {
  const [ff, fl, fu] = s.face, R = SS_B.headR, cu = s.chest[2], cf = s.chest[0], cl = s.chest[1];
  const H = (x: number, y: number, z: number): V3 => at3(s.head, ff, x * R[0], fl, y * R[1], fu, z * R[2]);
  // (head over heels his hair hangs over his nape)
  b.loft('neck', rolled ? m.hair : m.face, [ring(at3(s.neck, cu, -0.6), mul(cf, 2.0), mul(cl, 2.2), 7), ring(H(-0.1, 0, -0.5), mul(cf, 2.0), mul(cl, 2.2), 7)], { dk: () => -0.25 });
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
  b.tri('face', m.face, br, wl, tip, 0.2); b.tri('face', m.face, br, tip, wr, 0.2); b.tri('face', m.face, tip, wl, un, -0.16); b.tri('face', m.face, tip, un, wr, -0.16);
  for (const sg of [1, -1]) b.block('ear', m.face, H(-0.14, 0.98 * sg, -0.04), mul(ff, 0.7), mul(fl, 0.4), mul(fu, 1.1));
  // white hair behind his ears, down to the collar
  const N = (u: number, r: number, cut = 0): V3[] => [58, 84, 110, 136, 160, 184, 208, 232, 258, 280, 302].map((a, n) => H(Math.cos(a * D) * r - 0.12, Math.sin(a * D) * r * 1.09, u - cut * [0, 0.2, 0, 0.26, 0.06, 0.24, 0, 0.22, 0.05, 0.2, 0][n] - (u > 0.1 ? 0.34 * Math.max(0, -Math.cos(a * D)) : 0)));
  b.loft('hair', m.hair, [N(0.44, 0.98), N(-0.1, 1.08), N(-0.55, 1.16), N(-0.86, 1.2, 1)], { open: true, dk: (_, j) => [0.04, -0.16, 0.06, -0.02, -0.18, 0.05, -0.04, -0.18, 0.06, -0.12][j] });
  // (the moustache: thick, closed under the nose, hanging past his chin on both sides)
  for (const sg of [1, -1]) {
    const T = (x: number, y: number, z: number, r: number): V3[] => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => at3(H(x, y * sg, z), ff, i * r, fl, j * r));
    b.loft('face', m.tash, [T(1.08, 0.0, -0.36, 0.65), T(1.0, 0.42, -0.5, 0.75), T(0.9, 0.54, -0.95, 0.6), T(0.84, 0.54, -1.5, 0.45)], { cap: [true, true], dk: () => 0.08 });
  }
  // (his features: from whichever side he is seen, that side's own drawing, laid on the solid under it; what stands before his face hides it as it hides the face)
  {
    const at = H(0.88, 0, -0.2), turn = Math.round(Math.atan2(dot(st.eye, fl), dot(st.eye, ff)) / D / 45) * 45, map = FACES[String(turn)];
    // (as long as he holds it up: head over heels in the roll it is only what the solid shows)
    if (fu[2] > 0.5) map?.rows.forEach((row, y) => [...row].forEach((ch, x) => {
      const [stuff, tone] = ch === 'K' ? [m.ink, 0] : ch === 's' ? [m.silver, 3] : ch === 'W' ? [m.white, 5] : ch === 'w' ? [m.white, 4] : ch === 'g' ? [m.white, 3] : [m.mark, Number(ch)];
      if (ch !== '.') b.dot(at, stuff, tone, 'face', map.x + x, map.y + y, 4);
    }));
  }

  // --- THE HAT, by its own numbers (`cowHat`: tipped back twelve degrees, brim, curl, the pinned side, a cattleman's crown)
  const tl = (12 + tipped) * D, uf = norm(add(mul(fu, Math.cos(tl)), mul(ff, -Math.sin(tl)))), fw = norm(add(mul(ff, Math.cos(tl)), mul(fu, Math.sin(tl)))), base = H(-0.1, 0, 0.56 - 0.4 * Math.min(1, tipped / 26));
  const P = (x: number, y: number, z: number): V3 => at3(base, fw, x, fl, y, uf, z);
  // (the brim: flat, rolled up at his left; at his right a flap of it stands pinned against the crown)
  const BR: readonly (readonly [number, number, number])[] = [[7.3, 0, 0.1], [6.5, 3.8, 0.2], [5.3, 7.3, 1.2], [3.2, 10.2, 2.7], [-3.2, 10.2, 2.7], [-5.5, 7.3, 1.2], [-6.7, 3.8, 0.2], [-7.4, 0, 0], [-6.6, -4.2, 0], [-3.8, -7.2, 0], [3.8, -7.2, 0], [6.5, -4.2, 0]];
  const IN: readonly (readonly [number, number])[] = [[3.9, 0], [3.5, 1.9], [2.5, 3.2], [0.9, 3.8], [-0.9, 3.8], [-2.6, 3.2], [-3.6, 1.9], [-4.1, 0], [-3.6, -1.9], [-2.6, -3.2], [2.6, -3.2], [3.5, -1.9]];
  b.loft('brim', m.brim, [IN.map(([x, y]) => P(x, y, 0.2)), BR.map(([x, y, z]) => P(x, y, z))], { back: m.ink });
  b.loft('rim', m.brim, [BR.map(([x, y, z]) => P(x, y, z + 0.1)), BR.map(([x, y, z]) => P(x * 1.02, y * 1.02, z - 0.75))], { dk: () => 0.12 });
  const U = (x: number, z: number, o = 0): V3 => P(x, -4.2 - z * 0.22 - o, z);
  b.loft('pinned', m.felt, [[U(-5.4, 0, 0.2), U(-2.8, 0), U(0, 0), U(2.8, 0), U(5.4, 0, 0.2)], [U(-5.5, 4.0, 0.4), U(-3.2, 6.1, 0.2), U(0, 7.0), U(3.2, 6.1, 0.2), U(5.4, 4.0, 0.4)]], { open: true });
  // (the crown: narrower above, pinched before; along its top two ridges and a narrow crease between them)
  const CR = (z: number, kx: number, ky: number, pinch: number): V3[] => IN.map(([x, y], j) => P(x * kx - (j < 2 || j === 11 ? pinch : 0), y * ky, z));
  b.loft('crown', m.crown, [CR(0.2, 1, 1, 0), CR(3.6, 0.99, 0.97, 0.2), CR(6.3, 0.96, 0.92, 0.6), CR(7.0, 0.84, 0.8, 0.8)]);
  const top = CR(7.0, 0.84, 0.8, 0.8), inn = (j: number, y: number, z: number): V3 => P(IN[j][0] * 0.78 - (j < 2 || j === 11 ? 0.8 : 0), y, z);
  for (let j = 0; j < 12; j++) {
    const k = (j + 1) % 12, sd = IN[j][1] + IN[k][1] > 0 ? 1 : -1;
    b.quad('crown', m.crown, top[j], top[k], inn(k, sd * 0.6, 6.9), inn(j, sd * 0.6, 6.9), 0.16);
    b.quad('crown', m.crown, inn(j, sd * 0.6, 6.9), inn(k, sd * 0.6, 6.9), inn(k, 0, 5.9), inn(j, 0, 5.9), -0.3);
  }
  b.loft('band', m.band, [CR(0.35, 1.06, 1.06, 0), CR(1.5, 1.05, 1.05, 0)]);
  const pin = U(3.6, 3.6);
  b.block('pin', m.silver, at3(pin, fl, -0.5), mul(fw, 1.1), mul(uf, 1.1), mul(fl, 0.4));
  b.block('gem', m.light, at3(pin, fl, -1.0), mul(fw, 0.7), mul(uf, 0.7), mul(fl, 0.3));
}

/** (his pieces at a moment of a list, kept while the list is painted: the light of the pictures beside it is taken from them too) */
const KEPT = new WeakMap<Moment, Map<number, Solid7>>();
/** THE POSE HIS LIGHT IS TAKEN FROM: the middle of the poses `near` (a stride's, a few pictures' round this one), piece for piece. So a fold keeps its tone while he runs, and one that turns into
 * the light does it once and not to and fro. `dark`: lights of his wands that are not laid. None, if his pieces are not the same ones in all of them (the dance, the roll). */
function calm(m: Moment, near: readonly Moment[], deg: number, lay: () => Stage, dark: Partial<Record<'L' | 'R', boolean>>): Solid7 | null {
  const bs = near.map((q) => {
    let own = KEPT.get(q);
    if (!own) KEPT.set(q, (own = new Map()));
    let b = own.get(deg);
    if (!b) own.set(deg, (b = buildGunslinger(q, deg, lay()).b));
    return b;
  });
  if (bs.some((b) => b.tris.length !== bs[0].tris.length)) return null;
  const names = bs[0].parts(), no = (['L', 'R'] as const).filter((S) => dark[S]).map((S) => names.indexOf(`wand${S}light`)), k = 1 / bs.length;
  // (his legs keep the light they have: they swing far, and small as they are nothing flickers on them)
  const own = names.map((n) => /^(leg|shin|boot|foot|spur)/.test(n)), it = bs[Math.max(0, near.indexOf(m))];
  const tris = bs[0].tris.flatMap((t, i) => {
    if (no.includes(t.g)) return [];
    if (own[t.g]) return [it.tris[i]];
    if (bs.length === 1) return [t];
    const p = [0, 1, 2].map((c) => mul(bs.reduce((a, b) => add(a, b.tris[i].p[c]), [0, 0, 0] as V3), k)) as unknown as typeof t.p;
    return [{ ...t, p, n: norm(bs.reduce((a, b) => add(a, b.tris[i].n), [0, 0, 0] as V3), t.n) }];
  });
  return { tris } as unknown as Solid7;
}

/** WHAT COMES THROUGH HIS CLOTH BY A FEW DOTS, and is gone in the next picture: a knee or a boot in his coat, his shirt in the poncho, one tail in the other, a lone dot of a wand's light. By the
 * dot, the parts that are not laid there. (What belongs there stays: his moustache over the collar, a wand's butt and hammer beside the fist, the pin on his hat.) */
const STRAY: readonly (readonly [RegExp, RegExp, number])[] = [
  [/^(leg|shin|boot|foot|spur|seat|shirt|belt|buckle|neck|upper|fore|cuff|trim|edge|fold|bodice)/, /^(coat|poncho|bodice|fold)/, 40], [/^coat/, /^coat/, 7], [/^hem/, /^coat/, 5], [/^(face|hair|neck)/, /^(poncho|hair)/, 6],
  [/^(coat|bodice|fold)/, /^(leg|shin|shirt|seat)/, 3], [/^spur/, /^(leg|shin)/, 4], [/^(rim|brim|crown|pinned)/, /^poncho/, 4], [/light$/, /./, 1],
];
function strays(d: Drawn7, W: number, most: number): Map<number, number[]> {
  const P = d.piece, seen = new Uint8Array(P.length), out = new Map<number, number[]>();
  for (let k0 = 0; k0 < P.length; k0++) {
    if (P[k0] < 0 || seen[k0]) continue;
    const own = [k0], round = new Map<number, number>();
    seen[k0] = 1;
    for (let i = 0; i < own.length; i++) for (const j of [own[i] - 1, own[i] + 1, own[i] - W, own[i] + W]) if (P[j] !== P[k0]) round.set(P[j], (round.get(P[j]) ?? 0) + 1); else if (!seen[j]) { seen[j] = 1; own.push(j); }
    if (own.length > most) continue;
    // (a bit beside what is drawn on his face, or at his outline, belongs to it)
    if (round.has(-3) || (round.get(-1) ?? 0) > 1) continue;
    const all = [...round.values()].reduce((a, c) => a + c, 0), name = d.names[P[k0]];
    if (STRAY.some(([x, y, n]) => own.length <= n && x.test(name) && [...round].reduce((a, [p, c]) => a + (p >= 0 && y.test(d.names[p]) ? c : 0), 0) >= 0.8 * all)) for (const k of own) out.set(k, [P[k0]]);
  }
  return out;
}

/** HIM, painted: at a moment, from one of his eight sides. `near`: the moments his light is taken from (`calm`), if not from this one alone. */
export function paintGunslinger(m: Moment, side: SlSide | number, rim: string | null = FRIEND_RIM, near?: readonly Moment[]): SlFrame {
  const deg = (typeof side === 'number' ? side : SL_TURN[side]) + (m.turn ?? 0), C = RELOAD_CANVAS;
  const lay = (): Stage => turnedStage(stage('front', C.ax, C.ay, C), deg);
  type Dark = Partial<Record<'L' | 'R', boolean>>;
  const drawnOf = (dark: Dark, unlaid: Solid7['unlaid'] = null): { f: ReturnType<typeof buildGunslinger>; st: Stage; drawn: Drawn7 } => {
    const st = lay(), f = buildGunslinger(m, deg, st, dark);
    f.b.unlaid = unlaid;
    return { f, st, drawn: paint7(f.b, st, [], C.w, C.h, null, near?.length ? calm(m, near, deg, lay, dark) : null) };
  };
  let p = drawnOf({});
  // (the light of the wand on his far side may peep out past him by a dot or two: a stray speck. Then it is not laid.)
  const seen = (S: 'L' | 'R'): number => { const n = p.drawn.names.indexOf(`wand${S}light`); let c = 0; for (const q of p.drawn.piece) if (q === n) c++; return c; }, dark = { L: seen('L') < 5, R: seen('R') < 5 };
  if (dark.L || dark.R) p = drawnOf(dark);
  // (in the tumble, where whole boots come through, more)
  const bits = new Map<number, number[]>();
  for (let n = 0; n < 4; n++) {
    const more = strays(p.drawn, C.w, m.wrap !== undefined ? 40 : 14);
    if (!more.size) break;
    for (const [k, g] of more) bits.set(k, [...(bits.get(k) ?? []), ...g]);
    p = drawnOf(dark, bits);
  }
  const { f: { b, tips, s }, st, drawn } = p;
  // (the lights of the moment, hidden by what stands before them; and the friend's edge round it all)
  if (m.glow) shine(drawn.px, m.glow({ s, tipL: tips[0], tipR: tips[1], tips: (q) => tipsOf(q, deg), ways: (q) => measureSl(q, deg).aims as [V3, V3] }), st, drawn.z, (k) => { drawn.piece[k] = LIT_UP; });
  if (rim) edge(drawn.px, rim);
  return { px: drawn.px, drawn, ax: C.ax, ay: C.ay, st, solid: b, tips };
}

/** TWO WANDS ALONE, laid across one another, for what he finds: `k` how big, `size` dots square, in the bone and the light of a pair. */
export function paintCrossed(wood: readonly RGB[], fire: readonly RGB[], k: number, size: number): Px {
  const b = new Solid7(), st = turnedStage(stage('front', size / 2, size / 2, { w: size, h: size }), 0);
  b.sun = 0.53;
  // (in the picture's own plane, their lights up, their grips down and inward, one before the other)
  const eye = norm(st.eye), flat = (x: number, y: number): V3 => { const right = norm(cross([0, 0, 1], eye)), up = norm(cross(eye, right)); return norm(add(mul(right, x), mul(up, y))); };
  for (const e of [-1, 1]) {
    const a = flat(0.62 * e, 0.78), dn = flat(0.78 * e, -0.62), g = norm(add(dn, mul(a, -0.45)));
    wandAt(b, e > 0 ? 'wandR' : 'wandL', { at: add(mul(a, -4.4), mul(eye, e * 3)), a, dn, g, eye, dim: 1, plain: true }, wood, fire);
  }
  const grown = (t: V3): V3 => mul(t, k);
  b.tris.forEach((t, i) => { (b.tris as unknown[])[i] = { ...t, p: t.p.map(grown) }; });
  b.glows.length = 0;
  // (a dark line all round it, as every find has)
  const px = paint7(b, st, [], size, size, null).px, on = Array.from({ length: size * size }, (_, i) => px.d[i * 4 + 3] > 0);
  for (let i = 0; i < on.length; i++) if (!on[i] && ((i % size && on[i - 1]) || ((i + 1) % size && on[i + 1]) || on[i - size] || on[i + size])) px.d.set([...INK7[0], 255], i * 4);
  return px;
}
