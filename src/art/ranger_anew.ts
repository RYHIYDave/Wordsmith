// THE RANGER PAINTED ANEW, behind a switch that is OFF (`RANGER_ANEW`): the same scout in the same things, over the same bones, at the
// salt worm's level. He takes exactly what today's painter takes (art/ranger_up.ts paintRangerUp) and gives back what it gives (his
// picture, his lights, where the feather's quill is stuck, his bow's place), so every list of his can be painted through him; no
// move, no length, no moment is touched here. The tool under him is art/anew_solid.ts (one light, his own shadow on him, seven tones
// a stuff, no ink inside him).
//   WHAT HE WEARS, as cloth is cut: a wide teal cap of felt on a leather band; brown moustache, hair and brows on a face with a brow, a
//   nose, cheekbones and a jaw; a pink neckerchief rolled and knotted; a jerkin of green wool laced up the front, its short caps over
//   the shoulders, its skirt in leaf-cut points under a belt; sleeves of a lighter wool, bagging over leather bracers with two straps
//   each; gloves whose fingers close round what he holds; dark hose; tall boots with turned cuffs, slouched at the ankle, on a heel;
//   a short teal cloak in a few deep folds, its hood down; a quiver of glowing fletchings; a long indigo bow bound in cord.
import type { Light } from '../engine/px';
import type { TailRoot } from '../engine/tails';
import { told } from './anew_told';
import { BROWN, CYAN, INK } from './kit';
import { SQ_BUNCH, SQ_FLICK, SQ_RUN, SQ_SIT, squirrel } from './hero_ranger';
import { squirrelOn } from './hero3_ranger';
import { ARROW_LONG, BOW_BRACE, BOW_HALF, WILD } from './moves3';
import { P } from './palette';
import { PLAIN_BOW } from './ranger_up';
import type { BowAt, RuAround, RuFrame, RuSide } from './ranger_up';
import { ruOnBack } from './ranger_up_moves';
import { CANVAS3, eyesToward, girdle, mid, stage } from './skin';
import type { Sheet, Stage } from './skin';
import { add, cross, dot, heading, len, lerp3, mul, norm, sub, trunkOf } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { Sculpt } from '../dev/sculpt';
import type { Hit } from '../dev/sculpt';
import { WU_RIM, WU_SPIN, frame, turnedStage } from './warrior_up';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Stuff } from './anew_solid';

/** THE SWITCH: off, he is painted as today, every frame the same. */
export const RANGER_ANEW = { on: false };

// ---- HIS STUFFS: the colours he has always had, each in seven tones that turn as they darken: warm and pale in the light, his own
// loud colour in the small middle, then violet and indigo ----
const WOOL = ramp7('#101638', '#143a4a', '#185a44', '#258242', '#50aa46', '#94d05a', '#e2f3a0');
const SLEEVE = ramp7('#131a3e', '#19405a', '#1f6a50', '#3a9a4e', '#79c856', '#c6ea74', '#e8f79c');
const FELT = ramp7('#131340', '#152f60', '#0f5078', '#127c90', '#26a6a6', '#5cd0bc', '#c4f2d4');
const CLOAK = ramp7('#12123a', '#162a58', '#134c74', '#18768a', '#36a4a4', '#7cd0b8', '#d2f2d0');
const LINING = ramp7('#101034', '#16204e', '#173662', '#1a4e72', '#246c84', '#3f8c92', '#7cc0b0');
const LEATHER = ramp7('#170f30', '#2a1640', '#43204a', '#5f2c54', '#7e4060', '#9a586a', '#cc8a80');
const CUFF = ramp7('#221538', '#412146', '#683650', '#92525a', '#b87866', '#dcaa82', '#fae0b2');
const GLOVE = ramp7('#140d2c', '#24133a', '#3c1c44', '#57284c', '#763c54', '#a05c62', '#dca084');
const HOSE = ramp7('#100f30', '#1b1a4a', '#2a2868', '#3e3c86', '#5856a2', '#8480c0', '#c4bce0');
const PINKS = ramp7('#320c44', '#640e56', '#a01a66', '#d6307a', '#f25a88', '#ff8c98', '#ffb6ac');
const HAIR = ramp7('#1a1030', '#2e1830', '#4a2430', '#6c382c', '#925432', '#bc7e46', '#eab878');
const TASH = ramp7('#1c1026', '#2a1628', '#3a1e26', '#4c2826', '#603426', '#7c4630', '#a06844');
const FACE = ramp7('#2c1c4a', '#5c3462', '#945a70', '#c4857e', '#e8b092', '#fad6b0', '#fde2c0');
const BOWWOOD = ramp7('#12103a', '#221d62', '#342d8c', '#4a42b0', '#6a62d0', '#8e86ea', '#bab2fa');
const ASH = ramp7('#24143a', '#4c2a40', '#7c4a3e', '#ac7446', '#d6a35c', '#f2cf8c', '#fff2cc');
const STEEL = ramp7('#1c1a44', '#34356a', '#585e94', '#8790b8', '#b8c2d8', '#e2e8f0', '#ffffff');
const VANE = ramp7('#0c4a6c', '#0c6a80', '#1494ac', '#22d0e0', '#6ce8ee', '#b8fff8', '#dcfffa');
const VANE_OUT = ramp7('#1a2040', '#242c50', '#333c62', '#454f76', '#5a658a', '#74809f', '#8e9ab4');

const D = Math.PI / 180;
const CAP_TIP = 16;
const CAP_COCK = 12;
const CAP_UP = 0.66;
const HEAD_K = 1.1;
const HEAD_UP = 0.6;
const bez = (a: V3, c: V3, b: V3, k: number): V3 => add(add(mul(a, (1 - k) * (1 - k)), mul(c, 2 * k * (1 - k))), mul(b, k * k));
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const squareTo = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const floor = (p: V3, z = 0): V3 => (p[2] < z ? [p[0], p[1], z] : p);
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));

/** HIM AT A POSE, from one of his sides: what paintRangerUp takes, what it gives. */
export function paintRangerAnew(s: Skeleton, q: Posed, side: RuSide, B: Build, around: RuAround = {}, rim: string | null = WU_RIM): RuFrame {
  const { spin, camera: view, ax } = WU_SPIN[side];
  const raw = stage(view, ax, CANVAS3.ay, CANVAS3);
  const parts: Sheet[] = [];
  const part0 = raw.part;
  raw.part = (where) => {
    const p = part0(where);
    parts.push(p);
    return p;
  };
  const st = turnedStage(raw, spin);
  const eye = st.eye;
  const b = new Solid7();
  b.sun = 0.55;
  b.overOwn = true;
  const [ribs, belly, pel] = trunkOf(B, s);
  const [cf, cl, cu] = s.chest;
  const [hf, hl, hu] = s.hips;
  const wind = around.wind ?? 0;
  const from = around.past ?? around.prev ?? null;
  const lag: V3 = from ? mul(sub(s.pelvis, from.pelvis), -0.6) : [0, 0, 0];
  const lagC: V3 = len(lag) > 6 ? mul(lag, 6 / len(lag)) : lag;
  const [aS, aE, aW] = B.armR;
  const [lH, lK, lA] = B.legR;

  const wool = b.stuff({ ramp: WOOL, edge: true, lift: 0.06 });
  const sleeve = b.stuff({ ramp: SLEEVE, lift: 0.09 });
  // (HIS CAP, calm: three tones by its own round form, not by its flat pieces, and no scrap of one by itself; its one fold: `capTone` below)
  let capTone: ((t: number, p: V3) => number) | null = null;
  const felt: number = b.stuff({ ramp: FELT, lift: 0.075, whole: 3, takes: 0, paint: (_u, _v, t, p) => (capTone ? [felt, capTone(t, p)] : 0) });
  const lining = b.stuff({ ramp: LINING });
  const cloth = b.stuff({ ramp: CLOAK, edge: true, lift: 0.03 });
  const leather = b.stuff({ ramp: LEATHER, lift: 0.02, gain: 1.1, gloss: 0.985 });
  // (a boot's leg: a sewn seam down the back of it)
  const shaft = b.stuff({ ramp: LEATHER, gain: 1.1, gloss: 0.985, paint: (u, v, t) => (u < 0.4 && Math.abs(v - 0.44) < 0.05 ? -Math.min(2, t - 1) : 0) });
  // (the bracer: one clean shape, a lit plane and a dark one)
  const brace = b.stuff({ ramp: LEATHER, gain: 1.25, lift: 0.04, takes: 0.45 });
  const cuff = b.stuff({ ramp: CUFF, edge: true });
  const glove = b.stuff({ ramp: GLOVE, gloss: 0.98, lift: 0.03 });
  const hose = b.stuff({ ramp: HOSE, lift: 0.055 });
  const pink = b.stuff({ ramp: PINKS, lift: 0.07 });
  const hair = b.stuff({ ramp: HAIR, lift: 0.07, least: 1 });
  // (HIS MOUSTACHE, the thing to know him by: darker than any side of his face, in the light and out of it)
  const tash = b.stuff({ ramp: TASH, bold: 2.2, gain: 0.8 });
  const skin = b.stuff({ ramp: FACE, lift: 0.21, gain: 0.85, least: 2 });
  const chin = b.stuff({ ramp: FACE, lift: 0.36, gain: 0.7, least: 3 });
  const wood = b.stuff({ ramp: BOWWOOD, bold: 1.8, lift: 0.05, least: 2 });
  const ash = b.stuff({ ramp: ASH, lift: 0.03, bold: 1.6 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.4, gloss: 0.9, shine: 2, bold: 1.4 });
  // (the light goes out of what glows as it goes out of him, his fall's last pictures)
  const dead = clamp(q.out);
  const vane = b.stuff({ ramp: VANE.map((c, i) => c.map((v, j) => Math.round(v + (VANE_OUT[i][j] - v) * dead)) as unknown as (typeof VANE)[0]), lift: 0.12, takes: 0, bold: 1.3, least: 2 });
  // (the jerkin's body: its opening down the front, laced across; the wool otherwise as it hangs)
  const NT = 14;
  const jerkin = b.stuff({ ramp: WOOL, edge: true, lift: 0.07, paint: (u, _v, t, p) => {
    const w = sub(p, lerp3(s.pelvis, s.neck, 0.5));
    const across = dot(w, cl);
    if (dot(sub(p, s.ribs), cf) < 0.4 || u < 0.3) return 0;
    if (Math.abs(across) < 0.62) return Math.floor((dot(w, cu) + 40) / 1.15) % 2 ? [cuff, Math.max(1, t)] : [jerkin, Math.max(0, Math.min(t - 2, 1))];
    return 0;
  } });

  // ---- THE LEGS ----
  for (const sd of ['L', 'R'] as const) {
    const hip = sd === 'L' ? s.hipL : s.hipR, knee = sd === 'L' ? s.kneeL : s.kneeR, ankle = sd === 'L' ? s.ankleL : s.ankleR;
    const heel = sd === 'L' ? s.heelL : s.heelR, toe = sd === 'L' ? s.toeL : s.toeR;
    const fd = norm(sub(toe, heel));
    const sd2 = norm(sub(ankle, knee));
    // (hose of dark wool: the long muscle in front, the knee under it, two creases behind the knee)
    b.loft(`leg${sd}`, hose, along([
      { p: hip, x: lH + 0.5, y: lH + 0.5 },
      { p: lerp3(hip, knee, 0.34), x: lH + 0.35, y: lH + 0.1, o: 0.35 },
      { p: lerp3(hip, knee, 0.72), x: lK + 0.35, y: lK + 0.3, o: 0.3 },
      { p: lerp3(hip, knee, 0.86), x: lK + 0.05, y: lK + 0.1, o: 0.25 },
      { p: add(knee, mul(sd2, 0.2)), x: lK + 0.5, y: lK + 0.35, o: 0.2 },
      { p: lerp3(knee, ankle, 0.15), x: lK, y: lK },
      { p: lerp3(knee, ankle, 0.3), x: lK, y: lK },
    ], fd, 8, 22.5), { cap: [true, false] });
    // THE BOOT: soft waxed leather, the calf in it, slouched into two folds over the ankle
    const boot = `boot${sd}`;
    const at = (k: number): V3 => lerp3(knee, ankle, k);
    b.loft(boot, shaft, along([
      { p: at(0.24), x: lK + 0.6, y: lK + 0.55 },
      { p: at(0.42), x: lK + 0.65, y: lK + 0.45, o: -0.35 },
      { p: at(0.62), x: lK + 0.25, y: lK + 0.05, o: -0.2 },
      { p: at(0.74), x: lA + 0.95, y: lA + 0.8 },
      { p: at(0.8), x: lA + 0.4, y: lA + 0.35 },
      { p: at(0.9), x: lA + 1.0, y: lA + 0.8, o: 0.1 },
      { p: at(0.97), x: lA + 0.5, y: lA + 0.45, o: 0.2 },
      { p: at(1.06), x: lA + 0.8, y: lA + 0.7, o: 0.3 },
    ], fd, 8, 22.5));
    // (its cuff, turned down: the leather's pale inside, cut lower in front)
    const cz = at(0.2), cx = squareTo(fd, sd2), cy = cross(sd2, cx);
    const lip = (k: number, x: number, y: number, dip: number): V3[] => ring(add(cz, mul(sd2, k)), mul(cx, x), mul(cy, y), 10).map((p, j) => add(p, mul(sd2, dip * Math.max(0, Math.cos(j * 36 * D)))));
    b.loft(`cuff${sd}`, cuff, [lip(-0.2, lK + 0.2, lK + 0.2, 0), lip(-0.5, lK + 0.95, lK + 0.9, 0), lip(1.5, lK + 1.35, lK + 1.2, 0.9), lip(1.4, lK + 0.6, lK + 0.5, 0.7)]);
    // THE FOOT: heel, instep, ball and a blunt toe, on a sole of its own with a heel to it
    const up0 = norm(cross(cross(fd, [0, 0, 1]), fd), [0, 0, 1]);
    const fu = up0[2] < 0 ? mul(up0, -1) : up0;
    const fl = cross(fu, fd);
    const long = len(sub(toe, heel));
    // (how far along, half as wide, how high, how high its shoulder)
    const foot = ([[-0.55, 1.2, 2.6], [0.1, 1.75, 3.6], [0.24, 1.85, 4.4], [0.45, 2.0, 3.5], [0.66, 2.35, 2.75], [0.86, 2.35, 2.3], [1.02, 1.95, 1.8], [1.1, 1.2, 1.3]] as const).map(([k, w, h], i) => {
      const c = add(heel, mul(fd, i === 0 ? k : k * long));
      return ([[-1, 0.5], [-1, h * 0.5], [-0.55, h * 0.9], [0, h], [0.55, h * 0.9], [1, h * 0.5], [1, 0.5]] as const).map(([l, z]) => floor(sum(c, mul(fl, l * w), mul(fu, z)), 0.3));
    });
    b.loft(boot, leather, foot, { cap: [true, true] });
    const sole = ([[-0.7, 1.5], [0.2, 1.95], [0.45, 2.1], [0.68, 2.6], [0.88, 2.55], [1.04, 2.1], [1.13, 1.3]] as const).map(([k, w], i) => {
      const c = add(heel, mul(fd, i === 0 ? k : k * long));
      return ([[-1, 0], [-1, 0.75], [1, 0.75], [1, 0]] as const).map(([l, z]) => floor(sum(c, mul(fl, l * w), mul(fu, z)), 0));
    });
    b.loft(`sole${sd}`, glove, sole, { cap: [true, true], dk: () => -0.08 });
  }

  // ---- THE JERKIN: green wool, fitted at the ribs, drawn in by the belt so that it breaks into folds over it ----
  /** The body's rings, from the hips to the root of the neck: middle, forward, left. */
  const rows: { c: V3; x: V3; y: V3; f: number }[] = [
    { c: add(s.pelvis, mul(hu, -1.2)), x: mul(hf, B.pelvisDeep + 1.0), y: mul(hl, B.pelvisHalf + 0.9), f: 0 },
    { c: add(s.pelvis, mul(hu, 2.4)), x: mul(hf, B.pelvisDeep + 0.7), y: mul(hl, B.pelvisHalf + 0.2), f: 0.4 },
    { c: s.waist, x: mul(norm(add(hf, s.belly[0])), B.waistDeep + 1.0), y: mul(norm(add(hl, s.belly[1])), B.waistHalf + 0.75), f: 0.55 },
    { c: lerp3(s.waist, s.ribs, 0.4), x: mul(s.belly[0], B.waistDeep + 1.75), y: mul(s.belly[1], B.waistHalf + 1.35), f: 0.7 },
    { c: s.ribs, x: mul(cf, B.ribDeep + 0.9), y: mul(cl, B.ribHalf + 0.5), f: 0.3 },
    { c: add(s.ribs, mul(cu, 3.0)), x: mul(cf, B.ribDeep + 1.3), y: mul(cl, B.ribHalf + 1.1), f: 0 },
    { c: add(s.ribs, mul(cu, 5.2)), x: mul(cf, B.ribDeep + 0.5), y: mul(cl, B.shoulderHalf - 0.9), f: 0 },
    { c: add(s.neck, mul(cu, -0.7)), x: mul(cf, B.ribDeep - 0.5), y: mul(cl, B.shoulderHalf - 2.2), f: 0 },
    { c: add(s.neck, mul(cu, 0.3)), x: mul(cf, 2.0), y: mul(cl, 2.1), f: 0 },
  ];
  const PLEAT = [0, 0.7, -0.8, 0.9, -0.7, 0.6, -0.5, 0.5, -0.5, 0.6, -0.7, 0.9, -0.8, 0.7];
  b.loft('trunk', jerkin, rows.map((r) => ring(r.c, r.x, r.y, NT, (_, j) => 1 + (PLEAT[j] * r.f) / 5)), { cap: [true, true] });
  /** A point `out` off the jerkin: `h` up its rings (0 to 8), `deg` round from his front to his left. */
  const onBody = (h: number, deg: number, out: number): V3 => {
    const i = Math.min(rows.length - 2, Math.floor(h));
    const at = (r: { c: V3; x: V3; y: V3 }): V3 => sum(r.c, mul(r.x, Math.cos(deg * D) * (1 + out / len(r.x))), mul(r.y, Math.sin(deg * D) * (1 + out / len(r.y))));
    return lerp3(at(rows[i]), at(rows[i + 1]), h - i);
  };
  // (the quiver's strap, from his right shoulder to his left hip, its lit edge along the top)
  {
    const pts = Array.from({ length: 9 }, (_, i) => [7.0 - i * 0.66, -58 + i * 14.5] as const);
    const strip = (o: number, d: number): V3[] => pts.map(([h, a]) => onBody(h + d, a + d * 4, o));
    b.loft('strap', leather, [strip(0.2, 0.34), strip(0.75, 0.28), strip(0.75, -0.3), strip(0.2, -0.36)], { open: true });
  }

  // ---- ITS SKIRT, to the middle of his thighs: a dark underskirt, and over it leaf-cut points, each a leaf folded down its middle;
  // it hangs plumb, a thigh pushes it out, and it follows him (as today's: the same hem, the same push, the same lag) ----
  const waistRing = girdle(pel, 0.55, 1.4);
  const hipMid = mid(s.hipL, s.hipR);
  const hem = Math.max(3.5, hipMid[2] - B.thigh * 0.24);
  const skirtAt = (deg: number): { top: V3; low: V3; out: V3; tip: number } => {
    const a = deg * D;
    const outH = norm(add(mul(hf, Math.cos(a)), mul(hl, Math.sin(a))));
    const outF = norm([outH[0], outH[1], 0], [1, 0, 0]);
    const top = sum(waistRing.c, mul(norm(waistRing.u), Math.cos(a) * len(waistRing.u)), mul(norm(waistRing.v), Math.sin(a) * len(waistRing.v)));
    const base = Math.hypot(len(waistRing.u) * Math.cos(a), len(waistRing.v) * Math.sin(a)) + 0.7;
    let out = base, rest = -Infinity;
    const centre: V3 = [hipMid[0], hipMid[1], 0];
    for (const [hip, knee] of [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const) for (const k of [0.2, 0.32, 0.44]) {
      const pt = lerp3(hip, knee, k);
      if (pt[2] < hem - 3) continue;
      const rel: V3 = [pt[0] - centre[0], pt[1] - centre[1], 0];
      const radial = dot(rel, outF);
      if (Math.abs(dot(rel, [-outF[1], outF[0], 0])) < 3.2 + lK && radial + lK + 1.1 > out) {
        out = radial + lK + 1.1;
        rest = Math.max(rest, pt[2]);
      }
    }
    const lowZ = out > base + 2 ? Math.max(hem, rest - lK * 0.3) : hem;
    const flutter = Math.sin((wind + deg / 360) * Math.PI * 2) * 0.45;
    let low: V3 = add([centre[0] + outF[0] * out, centre[1] + outF[1] * out, lowZ], add(lagC, mul(outF, flutter)));
    const tilt = clamp((1 - Math.max(0, hu[2]) - 0.12) / 0.3);
    if (tilt > 0) {
      const sa = Math.sin(a);
      const knee = Math.abs(sa) < 0.3 ? mid(s.kneeL, s.kneeR) : sa > 0 ? s.kneeL : s.kneeR;
      const hip = Math.abs(sa) < 0.3 ? hipMid : sa > 0 ? s.hipL : s.hipR;
      low = lerp3(low, add(lerp3(hip, knee, 0.75), mul(outH, lK + 1.4)), tilt);
    }
    return { top, low: floor(low, 2.2), out: outH, tip: 2.6 };
  };
  {
    const N = 10;
    const cols = Array.from({ length: N * 2 }, (_, i) => skirtAt(i * 18));
    // (the underskirt: a tone darker, a little shorter, so the points stand off it)
    b.loft('under', wool, [cols.map((c) => c.top), cols.map((c) => lerp3(c.top, c.low, 0.55)), cols.map((c, i) => add(lerp3(c.top, c.low, 1), mul(c.out, i % 2 ? -0.5 : -0.2)))], { dk: () => -0.13, back: lining });
    for (let i = 0; i < N; i++) {
      const m = cols[i * 2], l = cols[(i * 2 + 2 * N - 1) % (2 * N)], r = cols[(i * 2 + 1) % (2 * N)];
      const dn = norm(sub(m.low, m.top));
      const o = (c: { out: V3 }, k: number): V3 => mul(c.out, k);
      const T: V3[] = [add(l.top, o(l, 0.2)), add(m.top, o(m, 0.55)), add(r.top, o(r, 0.2))];
      const M: V3[] = [add(lerp3(l.top, l.low, 0.7), o(l, 0.35)), add(lerp3(m.top, m.low, 0.72), o(m, 1.5)), add(lerp3(r.top, r.low, 0.7), o(r, 0.35))];
      const tip = floor(sum(m.low, mul(dn, m.tip + (i % 2 ? 0.7 : 0)), o(m, 0.5)), 0.6);
      const nm = `point${i % 2}`;
      for (const [x, y, dk] of [[0, 1, 0.02], [1, 2, -0.05]] as const) {
        b.quad(nm, wool, T[x], M[x], M[y], T[y], dk, wool);
        b.tri(nm, wool, M[x], tip, M[y], dk + 0.03, wool, undefined);
      }
    }
  }
  // (the belt, its buckle, and the one thing in it: a small pouch behind his right hip)
  {
    const belt = girdle(pel, 0.62, 1.15);
    const r = (z: number, o: number): V3[] => ring(add(belt.c, mul(hu, z)), mul(hf, len(belt.u) + o), mul(hl, len(belt.v) + o), 12, undefined, 15);
    b.loft('belt', glove, [r(-1.05, 0.5), r(-0.9, 1.25), r(0.9, 1.25), r(1.05, 0.5)]);
    b.block('buckle', vane, add(belt.c, mul(hf, len(belt.u) + 1.35)), mul(hl, 1.15), mul(hu, 1.05), mul(hf, 0.35));
    const po = norm(add(mul(hf, -0.55), mul(hl, -0.85)));
    const pc = sum(belt.c, mul(hf, -0.55 * (len(belt.u) + 1.9)), mul(hl, -0.85 * (len(belt.v) + 1.9)), mul(hu, -1.5));
    b.block('pouch', leather, pc, mul(cross(hu, po), 1.5), mul(hu, 1.6), mul(po, 1.0));
    b.block('pouch', cuff, sum(pc, mul(hu, 0.9), mul(po, 0.25)), mul(cross(hu, po), 1.6), mul(hu, 0.75), mul(po, 1.0));
  }

  // ---- THE NECKERCHIEF: rolled round his neck, knotted at his right, its corner folded down on his chest ----
  {
    const c = add(s.neck, add(mul(cf, 0.35), mul(cu, -0.95)));
    const r = (z: number, o: number, sag: number): V3[] => ring(add(c, mul(cu, z)), mul(cf, 3.0 + o), mul(cl, 3.3 + o), 12, undefined, 15).map((p) => add(p, mul(cu, -sag * Math.max(0, dot(norm(sub(p, c)), cf)))));
    b.loft('kerchief', pink, [r(1.3, -0.4, 0.5), r(1.0, 0.55, 0.8), r(-0.2, 1.35, 1.1), r(-1.2, 1.1, 1.2), r(-1.5, 0.2, 1.0)], { dk: (_, j) => (j % 3 === 1 ? -0.1 : 0) });
    const f = onBody(6.7, 0, 1.3);
    const lft = onBody(6.9, 42, 0.9), rgt = onBody(6.9, -42, 0.9), tip = onBody(4.9, -6, 0.9);
    b.tri('kerpoint', pink, lft, f, tip, 0.02, pink);
    b.tri('kerpoint', pink, f, rgt, tip, 0.05, pink);
  }

  // ---- THE ARMS ----
  const { grip, p3, ac, away } = ((): { grip: V3; p3: V3; ac: V3; away: boolean } => {
    const off = q.stow > 0.5;
    const c = off ? ruOnBack(s) : { grip: s.handL, point: s.point, across: s.across };
    return { grip: c.grip, p3: c.point, ac: c.across, away: off };
  })();
  for (const sd of ['L', 'R'] as const) {
    const sg = sd === 'L' ? 1 : -1;
    const sh = sd === 'L' ? s.shoulderL : s.shoulderR, el = sd === 'L' ? s.elbowL : s.elbowR, hand = sd === 'L' ? s.handL : s.handR;
    const ua = norm(sub(el, sh)), fa = norm(sub(hand, el), cf);
    // (the way the elbow bends: the cloth bags on its outside)
    const bend = norm(sub(ua, fa), mul(cu, -1));
    b.loft(`arm${sd}`, sleeve, along([
      { p: add(sh, mul(cl, -sg * 1.8)), x: aS + 0.5, y: aS + 0.5 },
      { p: add(sh, mul(ua, 0.2)), x: aS + 0.75, y: aS + 0.75 },
      { p: lerp3(sh, el, 0.44), x: aS + 0.1, y: aS + 0.05 },
      { p: lerp3(sh, el, 0.6), x: aE + 0.75, y: aE + 0.7, o: 0.15 },
      { p: lerp3(sh, el, 0.78), x: aE + 0.35, y: aE + 0.4 },
      { p: add(el, mul(ua, 0.1)), x: aE + 0.8, y: aE + 0.7, o: 0.15 },
    ], bend, 8, 22.5), { cap: [true, true], dk: (i, j) => (i === 2 || i === 4 ? -0.15 : i === 3 && j % 3 === 0 ? 0.07 : 0) });
    // (its elbow, the wool bagging on the outside of it, and the end of it running into the bracer: pieces of their own, so that an
    // arm bent double does not turn its sleeve inside out)
    { const [bx, by, bz] = frame(bend, cu); b.ball(`arm${sd}`, sleeve, add(el, mul(bend, 0.15)), mul(bx, aE + 1.1), mul(by, aE + 1.0), mul(bz, aE + 1.0), 4, 6); }
    b.loft(`arm${sd}`, sleeve, along([{ p: el, x: aE + 0.8, y: aE + 0.75 }, { p: add(el, mul(fa, 1.5)), x: aE + 0.8, y: aE + 0.75 }, { p: add(el, mul(fa, 2.6)), x: aE + 0.1, y: aE + 0.1 }], bend, 8, 22.5), { cap: [true, true] });
    // (the jerkin's short cap over the point of the shoulder, open below, its edge standing off the sleeve)
    const [ca, cb, cc] = frame(norm(add(ua, mul(cl, sg * 0.5))), cu);
    const capR = (k: number, r: number): V3[] => ring(add(sh, add(mul(ca, k), mul(cu, 0.15))), mul(cb, r), mul(cc, r), 8, undefined, 22.5);
    b.loft(`shoulder${sd}`, wool, [capR(-2.6, 1.2), capR(-1.4, aS + 0.7), capR(0.4, aS + 1.3), capR(2.3, aS + 1.45), capR(2.2, aS + 0.7)], { cap: [true, false] });
    // THE BRACER: a stiff sleeve of leather, flared at the elbow, two straps round it
    const L = len(sub(hand, el));
    const at = (k: number): V3 => add(el, mul(fa, k * L));
    const br = (k: number, r: number): V3[] => { const [, x, y] = frame(fa, bend); return ring(at(k), mul(x, r), mul(y, r * 0.94), 6, undefined, 30); };
    b.loft(`brace${sd}`, brace, [br(0.17, aE + 0.1), br(0.15, aE + 0.95), br(0.24, aE + 0.7), br(0.5, aE + 0.45), br(0.74, aW + 0.5), br(0.75, aW)], {});
    for (const k of [0.26]) { const r = aE + 0.72 - (k - 0.3) * 0.75; b.loft(`brstrap${sd}`, glove, [br(k - 0.035, r - 0.3), br(k - 0.03, r), br(k + 0.035, r), br(k + 0.04, r - 0.3)], { dk: () => -0.04 }); }
    // THE GLOVE: a short cuff, the back of the hand, four fingers closed round what it holds, the thumb across them
    b.loft(`glove${sd}`, glove, [br(0.74, aW + 0.2), br(0.77, aW + 0.85), br(0.86, aW + 0.55), br(0.93, aW + 0.35)], {});
    const g = squareTo(away && sd === 'L' ? cu : ac, fa);
    const out = norm(cross(g, fa));
    const pc = add(hand, mul(fa, -0.35));
    b.block(`hand${sd}`, glove, pc, mul(fa, 1.25), mul(g, 1.75), mul(out, 1.15));
    for (let i = 0; i < 4; i++) b.block(`hand${sd}`, glove, sum(hand, mul(fa, 1.05), mul(g, -1.4 + i * 0.93)), mul(fa, 0.62), mul(g, 0.42), mul(out, 1.45 - (i === 0 || i === 3 ? 0.2 : 0)), i % 2 ? -0.1 : 0.07);
    b.loft(`thumb${sd}`, glove, along([{ p: sum(hand, mul(fa, -0.9), mul(g, 1.3), mul(out, 0.9)), x: 0.65, y: 0.65 }, { p: sum(hand, mul(fa, 0.6), mul(g, 1.7), mul(out, 1.5)), x: 0.6, y: 0.6 }, { p: sum(hand, mul(fa, 1.6), mul(g, 1.1), mul(out, 1.5)), x: 0.42, y: 0.42 }], g, 6), { cap: [true, true], dk: () => 0.06 });
  }

  // ---- THE CLOAK: one sheet of teal cloth hung from his shoulders to his hips (as today's: the same four rings, the same give for an
  // elbow drawn back, the same lag), in four deep folds gathered at the neck and opening as they fall; its edge has a thickness ----
  {
    const f = norm([cf[0], cf[1], 0], [1, 0, 0]);
    const l = norm([cl[0], cl[1], 0], [0, 1, 0]);
    const full = B.shoulderHalf + aS + 0.9;
    let deep = B.ribDeep + 2.2;
    const reach: [number, number] = [full, full];
    for (const el of [s.elbowL, s.elbowR]) {
      const d = sub(el, s.ribs);
      const back = -dot(d, f), sideK = dot(d, l), out = Math.abs(sideK);
      if (back + aE < 0.5) continue;
      const inside = out - aE - 0.8;
      if (inside >= B.shoulderHalf * 0.7) reach[sideK >= 0 ? 0 : 1] = Math.min(reach[sideK >= 0 ? 0 : 1], inside);
      else deep = Math.max(deep, (back + aE + 1.1) / Math.sqrt(Math.max(0.2, 1 - (out / full) ** 2)));
    }
    const fly = 1.0 + Math.sin(wind * Math.PI * 2) * 0.9;
    const lean = (reach[0] - reach[1]) / 2, wide = (reach[0] + reach[1]) / 2;
    const c0 = add(s.neck, mul(cu, 0.6));
    const c1 = add(lerp3(s.neck, s.ribs, 0.55), mul(l, lean * 0.3));
    const c2 = add(add(mid(s.waist, s.ribs), mul(f, -0.6)), add(mul(l, lean), mul(lagC, 0.4)));
    const c3 = add([s.pelvis[0], s.pelvis[1], Math.max(3, s.pelvis[2] - B.thigh * 0.2)], add(mul(f, -0.8 - fly), add(mul(l, lean), lagC)));
    const COLS = [92, 106, 120, 130, 142, 156, 170, 180, 192, 206, 220, 232, 246, 257, 268];
    const FOLD = [0.2, 0.9, 1.2, -1.2, -0.9, 0.9, 1.4, -1.0, -1.2, 0.7, 1.3, -1.1, -0.7, 0.9, 0.2];
    const ROWS = [
      { c: c0, u: B.ribDeep + 1.1, v: B.shoulderHalf * 0.8 + aS + 0.3, k: 0, on: true },
      { c: c1, u: B.ribDeep + 1.9, v: B.shoulderHalf + aS + 0.8, k: 0.35, on: true },
      { c: c2, u: deep, v: wide + 0.5, k: 0.85, on: false },
      { c: c3, u: deep + 0.7, v: wide + 1.5, k: 1.35, on: false },
    ];
    const grid = ROWS.map((r, ri) => COLS.map((deg, ci) => {
      const fold = FOLD[ci] * r.k * 1.35;
      const sway = ri === 3 ? Math.sin((wind + ci / COLS.length) * Math.PI * 2) * 0.4 : 0;
      const p = sum(r.c, mul(r.on ? cf : f, Math.cos(deg * D) * (r.u + fold)), mul(r.on ? cl : l, Math.sin(deg * D) * (r.v + fold * 0.6 + sway)));
      return ri === 3 ? add(p, [0, 0, -Math.max(0, FOLD[ci]) * 1.1 + Math.max(0, -FOLD[ci]) * 0.6]) : p;
    }));
    // (between the rings a bend, so that it falls and does not break)
    const G: V3[][] = [];
    for (let i = 0; i < 3; i++) for (const k of [0, 0.5]) G.push(COLS.map((_, c) => {
      const a = grid[Math.max(0, i - 1)][c], p = grid[i][c], n = grid[i + 1][c], z = grid[Math.min(3, i + 2)][c];
      return k ? add(mul(add(p, n), 0.5625), mul(add(a, z), -0.0625)) : p;
    }));
    G.push(grid[3]);
    b.loft('cloak', cloth, G, { open: true, back: lining });
    const c = lerp3(s.neck, s.pelvis, 0.6);
    const inn = (p: V3): V3 => add(p, mul(norm(sub([c[0], c[1], p[2]], p)), 0.7));
    b.loft('cloak', cloth, [grid[3], grid[3].map(inn)], { open: true, dk: () => 0.1 });
    // (its hem: a sewn edge, a line of paler thread above it)
    b.loft('hem', cloth, [grid[3].map((p, i) => add(lerp3(p, G[5][i], 0.26), mul(norm(sub(p, c)), 0.12))), grid[3].map((p) => add(p, mul(norm(sub(p, c)), 0.14)))], { open: true, dk: () => 0.1, back: lining });
    // (and down its two front edges the same, turned under)
    for (const e of [0, COLS.length - 1]) {
      const e2 = e ? e - 1 : 1;
      b.loft('hem', cloth, [G.map((r) => inn(r[e])), G.map((r) => add(r[e], mul(norm(sub([r[e][0], r[e][1], 0], [c[0], c[1], 0])), 0.35))), G.map((r) => add(lerp3(r[e], r[e2], 0.6), mul(norm(sub([r[e][0], r[e][1], 0], [c[0], c[1], 0])), 0.2)))], { open: true, dk: () => 0.05 });
    }
    // HIS HOOD, down behind his neck: a roll of the cloth, open to the neck and dark in there, its point between his shoulder blades
    const hc = add(s.neck, add(mul(cf, -(B.ribDeep + 1.0)), mul(cu, -1.4)));
    const hr = (z: number, x: number, y: number, back: number): V3[] => ring(sum(hc, mul(cu, z), mul(cf, -back)), mul(cf, x), mul(cl, y), 12, undefined, 15);
    b.loft('hood', cloth, [hr(0.2, 1.4, 3.4, 0), hr(1.9, 2.2, 4.6, 0), hr(1.7, 2.9, 5.6, 0.2), hr(0.2, 3.4, 6.2, 0.5), hr(-1.6, 2.8, 5.4, 0.4)], { cap: [true, false], back: lining, dk: (i, j) => (i === 0 ? -0.25 : j % 4 === 1 ? -0.08 : 0) });
    const hp = add(hc, add(mul(cf, -2.9), mul(cu, -0.6)));
    const top = add(hp, mul(cf, -0.9)), end = add(hp, add(mul(cu, -7.0), mul(cf, -1.0)));
    b.tri('hoodpoint', cloth, add(hp, mul(cl, 4.2)), top, end, 0.03, lining);
    b.tri('hoodpoint', cloth, top, add(hp, mul(cl, -4.2)), end, -0.02, lining);
    // ---- THE QUIVER, on his back outside the cloak: a stiff tube of leather, a rolled pale rim, two bands, a stitched seam; five arrows ----
    const q0 = add(s.ribs, add(mul(cf, -B.ribDeep - 3.6), add(mul(cl, -B.shoulderHalf * 1.1), mul(cu, B.chest - 1.8))));
    const q1 = add(s.ribs, add(mul(cf, -B.ribDeep - 3.6), add(mul(cl, B.shoulderHalf * 0.35), mul(cu, -6.0))));
    const qd = norm(sub(q0, q1)), qs = norm(cross(qd, cf), cl), qo = norm(cross(qd, qs));
    const qr = (k: number, r: number): V3[] => ring(lerp3(q1, q0, k), mul(qs, r), mul(qo, r * 0.86), 8, undefined, 22.5);
    b.loft('quiver', leather, [qr(-0.03, 1.2), qr(0, 1.65), qr(0.55, 2.05), qr(1, 2.35)], { cap: [true, false] });
    b.loft('quiver', leather, [qr(1, 2.0), qr(0.8, 1.6)], { cap: [false, true], dk: () => -0.3 });
    b.loft('qrim', cuff, [qr(0.93, 2.3), qr(0.94, 2.65), qr(1.0, 2.7), qr(1.02, 2.0)], {});
    b.loft('qband', cuff, [qr(0.24, 1.7), qr(0.25, 2.15), qr(0.34, 2.2), qr(0.35, 1.8)], { dk: () => -0.04 });
    b.loft('qband', cuff, [qr(0.62, 1.8), qr(0.63, 2.4), qr(0.72, 2.45), qr(0.73, 1.9)], { dk: () => -0.04 });
    b.loft('qrim', cuff, [qr(-0.05, 1.3), qr(-0.04, 1.8), qr(0.05, 1.95), qr(0.06, 1.6)], { cap: [true, false] });
    for (const [k, longer] of [[-1.35, 0.1], [0, 1.6], [1.35, 0.5]] as const) {
      const base = add(q0, add(mul(qs, k * 0.8), mul(qd, -0.4)));
      const tip = add(base, add(mul(qs, k * 1.5), add(mul(qo, 0.3 * Math.abs(k)), mul(qd, 5.4 + longer))));
      b.loft('shafts', ash, along([{ p: base, x: 0.36, y: 0.36 }, { p: lerp3(base, tip, 0.44), x: 0.34, y: 0.34 }], qo, 4));
      const v0 = lerp3(base, tip, 0.42), a = norm(sub(tip, base)), flat = norm(cross(a, qo), qs);
      for (const sg of [1, -1]) {
        const sd = add(mul(flat, sg * 1.35), mul(qo, sg * 0.4));
        const dk = sg > 0 ? -0.3 : 0.02;
        b.tri(`vanes${k}`, vane, v0, add(tip, mul(a, -0.2)), add(lerp3(v0, tip, 0.3), sd), dk);
        b.tri(`vanes${k}`, vane, add(tip, mul(a, -0.2)), add(lerp3(v0, tip, 0.3), sd), add(lerp3(v0, tip, 0.8), sd), dk);
      }
    }
    b.glows.push({ a: lerp3(q0, add(q0, mul(qd, 5)), 0.6), b: add(q0, mul(qd, 5.5)), r: 2.6, k: 0.9 });
  }

  // ---- THE HEAD ----
  const [ff, fl, fu] = s.face;
  const R: V3 = [B.headR[0] * HEAD_K, B.headR[1] * HEAD_K, B.headR[2] * HEAD_K];
  const HC = add(s.head, mul(fu, HEAD_UP));
  b.loft('neck', chin, along([{ p: add(s.neck, mul(cu, -0.8)), x: 2.0, y: 2.0 }, { p: add(HC, mul(fu, -R[2] * 0.5)), x: 1.9, y: 1.9 }], cf, 8, 22.5));
  // (his face is turned a little toward whoever looks, as the game has always turned it: a third of the way now, for it is a whole face)
  const eyes = eyesToward(st, s);
  const turn = ((eyes[0] + eyes[1]) / 2) * 0.55 * D;
  const F = norm(add(mul(ff, Math.cos(turn)), mul(fl, Math.sin(turn))));
  const Lf = norm(cross(fu, F));
  const at = (f: number, l: number, u: number): V3 => sum(HC, mul(F, f * R[0]), mul(Lf, l * R[1]), mul(fu, u * R[2]));
  const eyeAt = (k: number): V3 => at(0.84, k * 0.42, 0.04);
  {
    // (forward and to the side, at each height: the middle, beside it, the cheek, its corner, the ear, behind it, the back)
    const H: readonly [number, readonly (readonly [number, number])[]][] = [
      [0.75, [[0.7, 0], [0.66, 0.3], [0.55, 0.55], [0.3, 0.75], [-0.1, 0.82], [-0.7, 0.5], [-0.85, 0]]],
      [0.3, [[1.0, 0], [0.98, 0.32], [0.86, 0.62], [0.52, 0.86], [0, 0.94], [-0.8, 0.6], [-1, 0]]],
      [0.19, [[0.98, 0], [0.96, 0.34], [0.84, 0.64], [0.52, 0.87], [0, 0.94], [-0.8, 0.6], [-1, 0]]],
      [0.05, [[0.9, 0], [0.8, 0.3], [0.76, 0.58], [0.5, 0.86], [0, 0.93], [-0.8, 0.6], [-1, 0]]],
      [-0.14, [[0.94, 0], [0.9, 0.3], [0.88, 0.62], [0.54, 0.88], [0, 0.92], [-0.78, 0.6], [-0.95, 0]]],
      [-0.42, [[0.94, 0], [0.88, 0.28], [0.72, 0.54], [0.4, 0.78], [-0.05, 0.84], [-0.7, 0.5], [-0.85, 0]]],
      [-0.72, [[0.88, 0], [0.82, 0.26], [0.62, 0.48], [0.25, 0.68], [-0.15, 0.66], [-0.5, 0.4], [-0.6, 0]]],
      [-0.95, [[0.78, 0], [0.7, 0.22], [0.5, 0.36], [0.15, 0.46], [-0.15, 0.4], [-0.3, 0.2], [-0.35, 0]]],
      [-1.0, [[0.4, 0], [0.36, 0.1], [0.28, 0.16], [0.1, 0.2], [-0.1, 0.2], [-0.15, 0.1], [-0.2, 0]]],
    ];
    const faceRings = H.map(([u, r]) => [...r.map(([f, l]) => at(f, l, u)), ...r.slice(1, 6).reverse().map(([f, l]) => at(f, -l, u))]);
    b.loft('face', skin, faceRings.slice(0, 6), { cap: [true, false] });
    // (his chin, bare under the moustache: its shadow lies on it only softly, so that it is seen as skin)
    b.loft('face', chin, faceRings.slice(5), { cap: [false, true] });
    // (the nose: a ridge and two sides, its foot turned under)
    const br = at(0.9, 0, 0.14), tip = at(1.3, 0, -0.12), wl = at(0.88, 0.24, -0.16), wr = at(0.88, -0.24, -0.16), under = at(0.92, 0, -0.24);
    b.tri('face', skin, br, wl, tip, 0.03);
    b.tri('face', skin, br, tip, wr, 0.03);
    b.tri('face', skin, tip, wl, under, -0.05);
    b.tri('face', skin, tip, under, wr, -0.05);
    for (const k of [1, -1]) b.block('ear', skin, at(-0.05, k * 0.98, -0.06), mul(F, 0.7), mul(fu, 1.05), mul(Lf, 0.35));
    // his hair, brown, from under the cap down to his nape, cut ragged, a lock before each ear
    const lock = [0, 0.28, 0.02, 0.22, -0.04, 0.2, 0.04, 0.26, 0];
    const hs = (u: number, o: number, ragged: number): V3[] => Array.from({ length: 9 }, (_, j) => {
      const a = (78 + (j * 204) / 8) * D;
      return at(Math.cos(a) * (1 + o) - 0.02, Math.sin(a) * (0.95 + o), u - (ragged ? lock[j] : 0) - (ragged ? 0.12 * Math.max(0, -Math.cos(a)) : 0));
    });
    b.loft('hair', hair, [hs(0.7, 0.02, 0), hs(0.35, 0.13, 0), hs(-0.1, 0.15, 0), hs(-0.42, 0.06, 1)], { open: true, dk: (_, j) => (j % 2 ? -0.07 : 0.05) });
    // HIS MOUSTACHE, not a beard: two wings from close under the nose, two dots deep, their ends hanging a little past the corners of his
    // mouth; under it his mouth's line and a bare lit chin, his cheeks and jaw bare (the owner's pick: “10 for ranger but a brown mustache”)
    for (const k of [1, -1]) b.loft('tash', tash, along([{ p: at(1.08, 0, -0.27), x: 0.85, y: 0.8 }, { p: at(1.06, k * 0.36, -0.31), x: 0.95, y: 0.8 }, { p: at(0.96, k * 0.56, -0.38), x: 0.8, y: 0.65 }, { p: at(0.88, k * 0.68, -0.58), x: 0.4, y: 0.35 }], fu, 6), { cap: [true, true] });
    for (const k of [1, -1]) b.loft('brow', hair, along([{ p: at(1.0, k * 0.16, 0.2), x: 0.4, y: 0.4 }, { p: at(0.94, k * 0.5, 0.27), x: 0.42, y: 0.4 }, { p: at(0.76, k * 0.74, 0.2), x: 0.2, y: 0.2 }], fu, 4), { cap: [true, true], dk: () => -0.14 });
    // (his mouth: a short dark line in the skin under the moustache)
    for (const k of [0, 1]) b.dot(at(0.9, 0, -0.74), skin, 2, 'face', k);
    for (const k of [1, -1]) {
      const e = eyeAt(k);
      if (dot(sub(e, HC), eye) > 0.4) b.dot(e, hair, 0, 'face');
    }
  }

  // ---- THE CAP: teal felt, wide and soft, on a band of leather; its crown gathered at the quill, slumped to his right, dented (it sits
  // where today's sits, level on a head thrown back) ----
  const slump = clamp((Math.acos(clamp(fu[2], -1, 1)) / D - 12) / 38);
  const wu0 = norm(add(mul(fu, 1 - 0.65 * slump), [0, 0, 0.65 * slump]), fu);
  const wf0 = norm(sub(ff, mul(wu0, dot(ff, wu0))), ff);
  const TIP = CAP_TIP * D, COCK = CAP_COCK * D;
  const wu1 = norm(sub(mul(wu0, Math.cos(TIP)), mul(wf0, Math.sin(TIP))));
  const wf = norm(add(mul(wf0, Math.cos(TIP)), mul(wu0, Math.sin(TIP))));
  const wl1 = cross(wu1, wf);
  const wu = norm(add(mul(wu1, Math.cos(COCK)), mul(wl1, Math.sin(COCK))));
  const wl = cross(wu, wf);
  const capC = add(add(HC, mul(fu, R[2] * (CAP_UP - 0.1 * slump))), mul(wf0, -R[0] * (0.16 + 0.25 * slump)));
  const quillAt = add(capC, add(mul(wf, -R[0] * 0.15), add(mul(wl, -R[1] * 0.5), mul(wu, R[2] * 0.5))));
  {
    // (how its round form takes the light, from the upper left of the picture: lit, half turned, turned away; under its rim it is dark as it was. One fold runs from the
    // quill back and down over the crown, a dark line with its lit lip; a small dent where the quill goes in)
    const [x0, y0] = st.at([0, 0, 0]);
    const toRight = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), toEye = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]);
    const LIGHT = norm(sum(mul(toRight, -0.6), mul(toEye, 0.42), [0, 0, 0.68]));
    const mid = sum(capC, mul(wl, -0.3 * R[1]), mul(wf, -0.15 * R[0]), mul(wu, 0.05 * R[2]));
    capTone = (t, p) => {
      const d = sub(p, mid), a = dot(d, wf) / R[0], c = dot(d, wl) / R[1], u = dot(d, wu) / R[2];
      if (t <= 1 || u < -0.12) return Math.min(t, 3);
      if (len(sub(p, quillAt)) < 1.5) return 3;
      const k = dot(norm(sum(mul(wf, a / 2.1), mul(wl, c / 3), mul(wu, u * 2.6 + 0.25))), LIGHT);
      // (the fold, seen from over him: from the quill back to the rim in one bow; the lip beside it catches the light)
      const go = -a - 0.05, off = c - (-0.32 + 0.75 * go - 0.18 * go * go);
      if (go > 0 && Math.abs(off) < 0.17) return 3;
      if (go > 0 && off < 0 && off > -0.4) return k > 0.5 ? 6 : 5;
      return k > 0.93 ? 6 : k > 0.66 ? 5 : k > 0.25 ? 4 : 3;
    };
    const n = 16;
    const wide = 1 - 0.18 * slump;
    /** A ring of the cap: how high, how deep and wide, how far it slumps to his right and behind, how deep its folds. */
    const r = (u: number, x: number, y: number, sl: number, fold: number): V3[] => ring(sum(capC, mul(wu, u * R[2]), mul(wl, -sl * R[1]), mul(wf, -sl * 0.5 * R[0])), mul(wf, x * R[0]), mul(wl, y * R[1]), n, (deg, j) => 1 + fold * ([0.2, 0.6, 1, -1, 0.6, 0.3, 0.4, 1, -1, 0.6, 0.2, 0.3, 1, -1, 0.6, 0.3][j]), 11.25)
      .map((p) => { const a = clamp(dot(norm(sub(p, capC)), norm(add(mul(wl, -0.85), mul(wf, -0.5))))); // (its back edge sits up on the back of his head, so that his hair and the band are seen under it)
        const bk = clamp(-dot(norm(sub(p, capC)), wf)); return add(p, add(mul(wu, -a * a * sl * 3.6 + bk * 2.6 * clamp((0.5 - u) * 1.8)), mul(wf, bk * (u < 0.3 ? 1.1 : 0.5)))); });
    b.loft('band', leather, [r(-0.34, 0.92, 1.02, 0, 0), r(-0.34, 1.1, 1.2, 0, 0), r(-0.1, 1.14, 1.26, 0, 0)], { dk: () => 0.02 });
    b.loft('cap', felt, [r(-0.12, 1.1, 1.2, 0, 0), r(-0.08, 1.38 * wide, 1.66 * wide, 0.22, 0.03), r(0.1, 1.52 * wide, 1.86 * wide, 0.34, 0.05), r(0.3, 1.36 * wide, 1.68 * wide, 0.32, 0.06), r(0.46, 0.95 * wide, 1.2 * wide, 0.24, 0.1), r(0.42, 0.4, 0.5, 0.3, 0.1)], { cap: [false, true], dk: (i, j) => (i > 1 ? [0, 0, 0.06, -0.15, 0, 0, 0, 0.06, -0.15, 0, 0, 0, 0.06, -0.15, 0, 0][j] : 0) });
  }

  // ---- THE BOW: two limbs of indigo wood, flat in the belly and paler along the edge, a horn nock on each curled tip, bound in cord
  // where they leave a grip of wound cord ----
  const tipOf = (sgn: 1 | -1): V3 => add(grip, add(mul(ac, sgn * BOW_HALF * (1 - 0.13 * q.draw)), mul(p3, -(BOW_BRACE + 0.05 * B.tall * q.draw))));
  const bowSkin = around.bow ?? PLAIN_BOW;
  const bowAt: BowAt = { s, q, B, grip, p3, ac, away, tipOf, eye, t: around.t ?? 0 };
  let nocks: V3[] = [];
  const sc = new Sculpt();
  if (bowSkin === PLAIN_BOW) {
    const sideways = norm(cross(ac, p3));
    for (const sgn of [1, -1] as const) {
      const ctl = add(grip, add(mul(ac, sgn * BOW_HALF * 0.72), mul(p3, 0.6)));
      const t = tipOf(sgn);
      const curl = add(t, add(mul(ac, sgn * 1.1), mul(p3, 1.5)));
      const N = 8;
      const limb = Array.from({ length: N + 1 }, (_, i) => ({ p: bez(add(grip, mul(ac, sgn * 1.6)), ctl, t, i / N), x: 1.3 - 0.6 * (i / N), y: 1.2 - 0.6 * (i / N) }));
      b.loft('bow', wood, along([...limb, { p: curl, x: 0.6, y: 0.5 }], p3, 4, 45, (_, d) => (d < 90 || d > 270 ? 1.1 : 0.95)), { cap: [true, true], dk: (_, j) => (j === 1 ? -0.06 : 0) });
      b.ball('nock', cuff, add(curl, mul(p3, 0.2)), mul(ac, 0.75), mul(p3, 0.75), mul(sideways, 0.75), 4, 6, 0.12);
      for (const k of [0.14, 0.24, 0.86]) {
        const p = bez(grip, ctl, t, k), d = norm(sub(bez(grip, ctl, t, k + 0.03), bez(grip, ctl, t, k - 0.03)));
        const r = 1.62 - 0.62 * k;
        b.loft('cord', cuff, along([{ p: add(p, mul(d, -0.5)), x: r, y: r }, { p: add(p, mul(d, 0.5)), x: r, y: r }], p3, 6), { dk: () => -0.04 });
      }
      nocks.push(curl);
    }
    b.loft('grip', glove, along([-2.2, -1.1, 0, 1.1, 2.2].map((k, i) => ({ p: add(grip, mul(ac, k)), x: i % 2 ? 1.75 : 1.5, y: i % 2 ? 1.7 : 1.45 })), p3, 6), { cap: [true, true] });
  } else {
    // (A UNIQUE BOW, art/bow_skins.ts: its own solids and colours as they are, laid in flat pieces under this light)
    const w0 = sc.mat({ ramp: ['#2a2466', '#38327f', '#4640a0', '#5a54b6', '#6e68cc'] }), g0 = sc.mat({ ramp: ['#3a1c40', '#54294e', '#6e3a5c', '#8b4d6b', '#a8607a'] });
    nocks = bowSkin.sculpt(sc, bowAt, { wood: w0, glove: g0 }).nocks;
    const own = sc.mats.map((m) => {
      const r5 = m.ramp as readonly string[];
      const rgb = ramp7(r5[0], r5[0], r5[1], r5[2], r5[3], r5[4], r5[4]);
      const dark = rgb[0].map((v, i) => Math.round(v * 0.55 + [18, 16, 58][i] * 0.45)) as unknown as (typeof rgb)[0];
      return b.stuff({ ramp: [dark, ...rgb.slice(1)], bold: 1.5, edge: true, lift: 0.04 } as Stuff);
    });
    sc.prims.forEach((p, i) => {
      const m = own[p.mat], nm = `skin${p.piece}`;
      if (p.carve) return;
      // (what of it paints itself: its colour there, taken once for the piece)
      const mt = sc.mats[p.mat];
      const own1 = mt.paint?.({ p: p.k === 'cone' ? mid(p.a, p.b) : p.k === 'tri' ? p.a : p.c, n: eye, nl: 0.7, tone: 3, prim: p, x: i * 7, y: i * 3 } as Hit);
      const pm = own1 && !(mt.ramp as readonly string[]).includes(own1) ? b.stuff({ ramp: ramp7('#120f2c', own1, own1, own1, own1, own1, '#ffffff'), bold: 1.5 }) : m;
      if (p.k === 'cone') b.loft(nm, pm, along([{ p: p.a, x: p.ra, y: p.ra }, { p: p.b, x: p.rb, y: p.rb }], p3, 6), { cap: [true, true] });
      else if (p.k === 'ell') b.ball(nm, pm, p.c, p.axes[0], p.axes[1], p.axes[2]);
      else if (p.k === 'box') b.block(nm, pm, p.c, p.axes[0], p.axes[1], p.axes[2]);
      else b.tri(nm, pm, p.a, p.b, p.c);
    });
  }
  const lights: Light[] = [];
  const strung = !away && q.draw >= 0.2;
  {
    // (the string and the arrow: the first part drawn here, stuff 1000 in the drawing)
    const line = st.part(grip);
    const thread = (a: V3, b: V3, c: string, lift = 1.3, on = line, every = 1): void => {
      const [x0, y0] = st.at(a);
      const [x1, y1] = st.at(b);
      const za = st.near(a) + lift;
      const zb = st.near(b) + lift;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        if (every > 1 && i % every === every - 1) continue;
        const k = i / n;
        on.put(Math.round(x0 + (x1 - x0) * k - 0.5), Math.round(y0 + (y1 - y0) * k - 0.5), c, za + (zb - za) * k);
      }
    };
    /**
     * AN ARROW, as the game draws its own in flight (render/render.ts: a shaft of light wood a game pixel thick and a pale steel
     * head), so that the one on his string and the one that flies are the same arrow; its head drawn to a point, two small cyan
     * vanes at its nock as the fletchings in his quiver have. `tone`: its colours (the arrow's own, or an after-image's).
     */
    const arrowAt = (from: V3, to: V3, on = line, tone: { shaft: string; head: string; tip: string; vane: string; vane2: string } = { shaft: P.wd5, head: P.sl5, tip: '#ffffff', vane: CYAN[2], vane2: CYAN[3] }, every = 1): void => {
      const [x0, y0] = st.at(from);
      const [x1, y1] = st.at(to);
      const za = st.near(from) + 0.4;
      const zb = st.near(to) + 0.4;
      const L = Math.hypot(x1 - x0, y1 - y0) || 1;
      const ux = (x1 - x0) / L;
      const uy = (y1 - y0) / L;
      const n = Math.max(1, Math.ceil(L));
      for (let i = 0; i <= n - 3; i++) {
        if (every > 1 && i % every === every - 1) continue;
        const k = i / n;
        const x = Math.round(x0 + (x1 - x0) * k - 1);
        const y = Math.round(y0 + (y1 - y0) * k - 1);
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) on.put(x + dx, y + dy, tone.shaft === P.wd5 ? (dy && (dx || Math.abs(ux) > 0.4) ? '#7c4a3e' : dx + dy === 0 && i % 7 > 1 ? '#e2b06c' : '#b67c4a') : tone.shaft, za + (zb - za) * k + (dy ? 0 : 0.01));
      }
      for (let i = 0; i < 5; i++) {
        const cx = x1 - ux * (4 - i);
        const cy = y1 - uy * (4 - i);
        const half = i < 2 ? 1.6 : i < 4 ? 1.0 : 0.4;
        for (let w = -half; w <= half + 1e-6; w += 0.5) on.put(Math.round(cx - uy * w - 0.5), Math.round(cy + ux * w - 0.5), i === 4 || Math.abs(w) < 0.5 ? tone.tip : tone.head, zb + 0.1);
      }
      for (const k of [2, 3, 4]) {
        for (const sg of [1, -1]) {
          const cx = x0 + ux * k;
          const cy = y0 + uy * k;
          on.put(Math.round(cx - uy * sg * (1 + (k - 2) * 0.5) - 0.5), Math.round(cy + ux * sg * (1 + (k - 2) * 0.5) - 0.5), k === 4 ? tone.vane2 : tone.vane, za + 0.2);
        }
      }
      return void L;
    };
    if (strung) {
      thread(nocks[0], s.handR, CYAN[3]);
      thread(s.handR, nocks[1], CYAN[3]);
      const point = add(s.handR, mul(p3, ARROW_LONG * B.tall));
      // (THE RANGER'S SNIPE CHARGING, art/swap_moves_art.ts RU_SNIPE_HOLD3, prop 8: his arrow itself filling with light as the
      // draw fills, `pt` 0..1, in three steps, its shaft, its head and its vanes, sparks of light running along it; his own
      // arrow, its own shape. Only the moves to swap have it)
      const charge = q.prop === 8 ? Math.max(0, Math.min(1, q.pt)) : -1;
      const step = charge < 0 ? -1 : charge >= 0.999 ? 3 : charge >= 0.66 ? 2 : charge >= 0.33 ? 1 : 0;
      const charged = step < 0 ? undefined : [
        { shaft: P.wd5, head: CYAN[3], tip: '#ffffff', vane: CYAN[2], vane2: CYAN[3] },
        { shaft: CYAN[1], head: CYAN[3], tip: '#ffffff', vane: CYAN[3], vane2: '#ffffff' },
        { shaft: CYAN[2], head: '#ffffff', tip: '#ffffff', vane: CYAN[3], vane2: '#ffffff' },
        { shaft: CYAN[3], head: '#ffffff', tip: '#ffffff', vane: '#ffffff', vane2: '#ffffff' },
      ][step];
      arrowAt(s.handR, point, line, charged);
      // (a bow that looses more than one arrow, art/bow_skins.ts `fan`: the others beside it on the string, spread along the bow)
      for (const deg of bowSkin.fan ?? []) {
        if (deg === 0) continue;
        const a = (deg * Math.PI) / 180;
        arrowAt(s.handR, add(s.handR, mul(norm(add(mul(p3, Math.cos(a)), mul(ac, Math.sin(a)))), ARROW_LONG * B.tall)), line, charged);
      }
      if (step >= 1) {
        // (sparks running along it, more at each step)
        for (let k = 0; k < step * 2; k++) {
          const f = (charge * 3.7 + k * 0.29) % 1;
          const [sx, sy] = st.at(lerp3(s.handR, point, f));
          st.over.set(Math.round(sx), Math.round(sy) - 1 - (k % 2), k % 2 ? CYAN[3] : '#ffffff');
        }
      }
      if (WILD.on && q.draw >= 0.85) {
        const PALE = '#e6eef8';
        const [x1, y1] = st.at(point);
        const x = Math.round(x1 - 0.5);
        const y = Math.round(y1 - 0.5);
        const k = Math.min(1, (q.draw - 0.85) / 0.15);
        const ray = 2 + Math.round(4 * k);
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) st.over.set(x + i, y + j, i === 0 || j === 0 ? '#ffffff' : PALE);
        for (let d = 2; d <= ray; d++) {
          const c = d <= ray - 2 ? '#ffffff' : PALE;
          st.over.set(x + d, y, c).set(x - d, y, c).set(x, y + d, c).set(x, y - d, c);
        }
        lights.push({ x: x1, y: y1, r: 10 + 8 * k, color: PALE, a: 0.45 + 0.3 * k });
      }
    } else thread(nocks[0], nocks[1], CYAN[3]);
    // THE RELEASE'S AFTER-IMAGE (Movement 9): the string where it was the frame before, drawn back to his cheek, and the arrow
    // where it lay on it and where it was half way to the bow as it went: ghosts of the real string and arrow, in fading tones,
    // broken, under the snapped string; never a bar of their own
    const g = around.ghost;
    if (!away && g && g.q.draw >= 0.5) {
      const ghost = st.part(st.near(grip) - 0.6);
      const gp = g.s.point;
      const gg = g.s.handL;
      const gac = g.s.across;
      const gTip = (sgn: 1 | -1): V3 => add(add(gg, add(mul(gac, sgn * BOW_HALF * (1 - 0.13 * g.q.draw)), mul(gp, -(BOW_BRACE + 0.05 * B.tall * g.q.draw)))), add(mul(gac, sgn * 1.1), mul(gp, 1.5)));
      thread(gTip(1), g.s.handR, CYAN[2], -0.6, ghost, 3);
      thread(g.s.handR, gTip(-1), CYAN[2], -0.6, ghost, 3);
      const long = ARROW_LONG * B.tall;
      const ghostTone = { shaft: '#a06c3c', head: '#9aa2b8', tip: '#c4cad8', vane: CYAN[1], vane2: CYAN[2] };
      const fainter = { shaft: '#6e4a2a', head: '#6e7690', tip: '#9aa2b8', vane: CYAN[0], vane2: CYAN[1] };
      arrowAt(g.s.handR, add(g.s.handR, mul(gp, long)), ghost, fainter, 3);
      arrowAt(add(g.s.handR, mul(gp, long * 0.55)), add(g.s.handR, mul(gp, long * 1.55)), ghost, ghostTone, 4);
    }
    // (what else a unique bow has of the old kind: art/bow_skins.ts)
    bowSkin.extras?.(st, bowAt, lights, { line, thread, arrowAt: (a, b) => arrowAt(a, b), nocks, strung });
    // what he does when left standing: the squirrel on his shoulders (prop 1), or an arrow held before his eye (prop 2)
    if (q.prop === 1) {
      const sq = squirrelOn(s, B, q.pt);
      if (sq) {
        const layer = st.part(st.near(sq.at) + 1.5);
        const [x, y] = st.at(sq.at);
        const rows = sq.doing === 'run' ? (sq.step % 2 === 0 ? SQ_RUN : SQ_BUNCH) : Math.floor(q.pt * 90) % 5 === 1 ? SQ_FLICK : SQ_SIT;
        squirrel(layer, x, y, st.seen(s.chest[0])[0] * sq.looks >= 0 ? 1 : -1, rows);
      }
    }
    // (THE SNARE, art/swap_moves_art.ts RU_SNARE3: its loop whirled over his head before he throws it, prop 6, `pt` how far
    // round it has gone; a loop of rope tipped a little forward, his hand on its edge, its weight glinting on the far side; gone
    // from his hand as he lets it go. Only the moves to swap have it)
    if (q.prop === 6) {
      const layer = st.part(st.near(s.handR) + 0.5);
      const R = 6.6;
      const phi = q.pt * Math.PI * 4;
      const c: V3 = [s.handR[0] + Math.cos(phi) * R, s.handR[1] + Math.sin(phi) * R, s.handR[2] + 2.5];
      const on = (a: number): V3 => [c[0] - Math.cos(a) * R, c[1] - Math.sin(a) * R, c[2] - Math.cos(a) * R * 0.35];
      for (let i = 0; i < 48; i++) {
        const [x, y] = st.at(on(phi + (i / 48) * Math.PI * 2));
        layer.set(Math.round(x), Math.round(y) + 1, BROWN[1]);
      }
      for (let i = 0; i < 48; i++) {
        const [x, y] = st.at(on(phi + (i / 48) * Math.PI * 2));
        layer.set(Math.round(x), Math.round(y), i % 12 === 6 ? CYAN[2] : BROWN[3]);
      }
      const [wx, wy] = st.at(on(phi + Math.PI)).map(Math.round);
      layer.set(wx, wy, '#ffffff').set(wx + 1, wy, CYAN[3]).set(wx, wy + 1, CYAN[3]).set(wx + 1, wy + 1, CYAN[2]);
      lights.push({ x: wx, y: wy, r: 7, color: CYAN[3], a: 0.5 });
    }
    // (THE RALLY, art/swap_moves_art.ts RU_RALLY3: his horn, at his lips in his string hand, curving up and out to its bell,
    // prop 7. Only the moves to swap have it)
    if (q.prop === 7) {
      const [fw, lf, up] = s.face;
      const layer = st.part(st.near(s.handR) + 1.4);
      const at = (u: number): V3 => add(s.handR, add(add(mul(fw, -1.2 + u * 11), mul(up, 0.8 + u * 3 + u * u * 7)), mul(lf, -u * 2.4)));
      const HORN = ['#7e4f2c', '#c9a878', '#e8dcc0'] as const;
      for (let n = 0; n <= 16; n++) {
        const u = n / 16;
        const [x, y] = st.at(at(u));
        const r = 0.8 + u * u * 2.9;
        const band = Math.abs(u - 0.2) < 0.04 || Math.abs(u - 0.78) < 0.04;
        const R = Math.ceil(r);
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const c = band ? (dx + dy < 0 ? '#e4e8f0' : '#9aa2b8') : dx + dy < -r * 0.5 ? HORN[2] : dx + dy > r * 0.6 ? HORN[0] : HORN[1];
          layer.set(Math.round(x + dx), Math.round(y + dy), c);
        }
      }
      // (its bell: a rim of silver, a glint of cyan on it, dark within)
      const [bx, by] = st.at(at(1.04));
      const br = 3.9;
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        layer.set(Math.round(bx + dx), Math.round(by + dy), d > br - 1.1 ? (dx + dy < 0 ? '#e4e8f0' : '#9aa2b8') : '#2a1a10');
      }
      layer.set(Math.round(bx - 2), Math.round(by - 2), CYAN[3]);
    }
    if (q.prop === 2) {
      const d = heading(q.pAz, q.pEl);
      const from = add(s.handR, mul(d, -4));
      const to = add(s.handR, mul(d, 13));
      arrowAt(from, to);
      if (q.pt > 0 && q.pt < 1) {
        const [gx, gy] = st.at(lerp3(from, to, q.pt));
        st.over.set(Math.round(gx), Math.round(gy), '#ffffff').set(Math.round(gx) + 1, Math.round(gy), '#ffffff');
        lights.push({ x: gx, y: gy, r: 6, color: CYAN[3], a: 0.5 });
      }
    }
  }
  // (the string's light on what is near it)
  if (dead > 0.55) b.glows.length = 0;
  else if (!away) {
    if (strung) b.glows.push({ a: nocks[0], b: s.handR, r: 3, k: 0.95 }, { a: s.handR, b: nocks[1], r: 3, k: 0.95 });
    else b.glows.push({ a: nocks[0], b: nocks[1], r: 3, k: 0.95 });
  }
  const [qx, qy] = st.at(quillAt);
  const tails: TailRoot[] = [{ id: 'r-feather', x: qx, y: qy, over: true }];
  if (dead < 0.55) b.glows.push({ a: quillAt, b: add(quillAt, [0, 0, 6]), r: 2.4, k: 0.9 });
  const drawn = paint7(b, st, parts, CANVAS3.w, CANVAS3.h, rim);
  // (told as the old sculptor tells it, for his reflections of floor 18: art/reflections_up.ts. A unique bow leaves its own solids there)
  if (bowSkin === PLAIN_BOW) {
    const [hx, hy, hz] = [mul(ff, R[0]), mul(fl, R[1]), mul(fu, R[2])];
    told(sc, spin, b.stuffs.map((w) => w.ramp), jerkin, [sleeve, brace, glove, hose, shaft, wood, ash, cuff], [
      { c: ribs.c, u: mul(ribs.r[0], ribs.h[0] + 0.8), v: mul(ribs.r[1], ribs.h[1] + 0.8), w: mul(ribs.r[2], ribs.h[2] + 0.3) },
      { c: belly.c, u: mul(belly.r[0], belly.h[0] + 0.8), v: mul(belly.r[1], belly.h[1] + 0.8), w: mul(belly.r[2], belly.h[2] * 1.05) },
      { c: pel.c, u: mul(pel.r[0], pel.h[0] + 1.0), v: mul(pel.r[1], pel.h[1] + 1.0), w: mul(pel.r[2], pel.h[2] * 0.95) },
    ], { c: HC, u: hx, v: hy, w: hz }, s.handR);
    for (const k of [1, -1]) if (dot(sub(eyeAt(k), HC), eye) > 0.4) sc.mark(eyeAt(k), INK, 1, 2, 0, -1, 4, skin);
  }
  return { px: drawn.px, lights, tails, drawn: { ...drawn, st: raw }, sc, s, spin, ax, ay: CANVAS3.ay, bowMat: wood };
}
