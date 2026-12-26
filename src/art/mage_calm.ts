// THE MAGE IN THE PAINT OF THE OTHER TEN, behind a switch that is OFF (`MAGE_CALM`; it needs `MAGE_ANEW` on as well). SHE is not touched: the same battle mage in the same things (art/mage_anew.ts), on
// her own bones, in her own pose, of her own size. Only the brush is another: large flat pieces under the one hard light (art/anew_solid.ts), each stuff in three to five clear tones, a dark line only where
// one form lies over another. It takes what paintMageAnew takes and gives what that gives.
//   WHAT IS LARGE NOW: her hat is three bands of light from its brim to its bent tip; her skirt twelve planes, each of one tone from the belt to the band of light at its hem; her cape a roll round her neck and
//   ten planes that end in five points; her hair six heavy locks, and seen from behind one mane over her collar, cut into four locks of three lengths (`MANE`), a braid beginning at each side of it; a braid
//   two turns; her staff one lit side and one dark. Her face is DRAWN, dot by dot, for each side it is seen from (`FACES`).
//   LEFT OUT, as at her size they were only dots: the dents and the patch of her hat, the lacing of her sleeves, the straps of her plates, the pouch, the belt's tongue, the cape's clasp, the cord on her staff.
//   NOT YET HERE (she only stands): the streak, the sparks, the light in her hand, the book, the ring on the floor, her six other staffs. They are in art/mage_anew.ts and come with her moves.
import type { Light } from '../engine/px';
import type { TailDef, TailRoot } from '../engine/tails';
import { Sculpt } from '../dev/sculpt';
import { SPARK, hash } from './kit';
import { ANEW_TAILS } from './mage_anew';
import { MU_BENT, MU_BRIM, MU_CAPE, MU_HEM, MU_POINT } from './mage_up';
import type { MuAround, MuFrame, MuSide } from './mage_up';
import { STAFF_DOWN, STAFF_UP } from './moves3';
import { CANVAS3, girdle, mid, stage, tippedFrom } from './skin';
import type { Sheet } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { WU_RIM, WU_SPIN, turnedStage } from './warrior_up';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Stuff } from './anew_solid';

/** THE SWITCH: off. */
export const MAGE_CALM = { on: false };

// ---- HER STUFFS: her own colours (art/mage_anew.ts), seven tones each; which of them are used, and where one ends, is in `steps` ----
/** THE ONE DARK of every line in her, and of her outline: a line that runs over two stuffs stays one line. */
const INK = '#120f2c';
const FELT = ramp7(INK, '#301a62', '#4b2894', '#6d3cc0', '#9462ea', '#b88ef6', '#e2c4fa');
const ROBE = ramp7(INK, '#28185a', '#3f2488', '#5c35b2', '#8354e0', '#a97cee', '#d4acf4');
const LINING = ramp7(INK, '#1b1140', '#281858', '#382270', '#4a2e88', '#5c3c9c', '#7450b0');
const TEAL = ramp7(INK, '#113354', '#145670', '#187c8c', '#2fa2a4', '#62c4ba', '#a4dfcc');
const HAIR = ramp7(INK, '#660f52', '#9c1a64', '#d82e7a', '#f25e94', '#ff92ae', '#ffd0d0');
const SKIN = ramp7(INK, '#74395a', '#ac6064', '#d68a74', '#f0b08e', '#fdd2ae', '#fff0d6');
const BOOT = ramp7(INK, '#3b2052', '#562c60', '#763f6e', '#94557e', '#ac708c', '#d2a0ac');
const GLOVE = ramp7(INK, '#2e163e', '#46204c', '#642e5a', '#86446c', '#aa6484', '#d090a4');
const HOSE = ramp7(INK, '#1b183c', '#2a2652', '#3e3a6a', '#585286', '#7a74a4', '#a8a0c0');
const BELT = ramp7(INK, '#381a28', '#5e2e2c', '#884a2e', '#b06e3e', '#d69c5c', '#f4d090');
const STEEL = ramp7(INK, '#2b2a5a', '#4b4e86', '#767cb0', '#a8b0d2', '#dcdee8', '#fffaf0');
const WOOD = ramp7(INK, '#241f58', '#373080', '#504aa6', '#726cc4', '#a09cdc', '#d4cced');
const GEM = ramp7(INK, '#0f78a4', '#18a8c4', '#34d8ec', '#86f2f4', '#d2fff8', '#ffffff');
const GLOW = ramp7(INK, '#1490ac', '#1cb4cc', '#30d6e6', '#74f0f2', '#b8fff8', '#eafffc');
const INK7 = ramp7(...Array.from({ length: 7 }, () => INK));

/** THE LOOK OF HER HANGING BRAIDS: the game's own chains, no link or weight of them changed; a turn is five dots long where it was three, in three tones and the one dark. */
export const CALM_TAILS: Record<string, TailDef> = {
  'm-braid-a': { ...ANEW_TAILS['m-braid-a'], dark: '#9c1a64', mid: '#d82e7a', light: '#f25e94', seam: INK, weave: 5 },
  'm-braid-b': { ...ANEW_TAILS['m-braid-b'], dark: '#660f52', mid: '#9c1a64', light: '#d82e7a', seam: INK, weave: 5 },
};

const D = Math.PI / 180;
const HEAD_K = 1.22, HEAD_UP = 0.6, BRIM_TIP = 18;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const squareTo = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const floor = (p: V3, z = 0): V3 => (p[2] < z ? [p[0], p[1], z] : p);
const bez = (a: V3, c: V3, b: V3, k: number): V3 => add(add(mul(a, (1 - k) * (1 - k)), mul(c, 2 * k * (1 - k))), mul(b, k * k));
const nearestOn = (p: V3, a: V3, b: V3): V3 => { const ab = sub(b, a); return add(a, mul(ab, clamp(dot(sub(p, a), ab) / (dot(ab, ab) || 1)))); };

/** HER FACE, by how far round she is turned from who looks on (degrees). 1 to 6: her skin's tones; K: the dark of an eye; w: the light in it; h b B: her hair swept over her brow, and her brows; m: her mouth. */
const FACES: Record<string, { x: number; y: number; rows: string[] }> = {
  '-45': { x: -4, y: -5, rows: ['hhhhhbb', 'hhhb33b', 'hb44443', '5BBB5BB', '55wK5K.', '555564.', '555463.', '455mm..', '44554..', '.3443..'] },
  '0': { x: -3, y: -5, rows: ['hhhhhbb', 'hhhb33b', 'hb44443', 'BB554BB', 'wK554Kw', '5556443', '.55634.', '.4mmm3.', '..543..'] },
  '45': { x: -1, y: -4, rows: ['hhhh33b', 'hb4443b', 'BB5BBB4', '.K5Kw54', '5655554', '5645554', '.mm5543', '..5543.', '..443..'] },
  '90': { x: 0, y: -3, rows: ['hhb.', '5BB5', '5Kw4', '5554', '5554', 'mm54', '554.', '44..'] },
  '-90': { x: -3, y: -3, rows: ['.hhb.', '4BB4.', '4wK5.', '44455', '4445.', '44mm.', '4444.', '.44..'] },
};

/** THE EDGE OF HER MANE, round her head from behind her left ear to behind her right one (degrees from the way she faces): how far down it comes there (below 0: a height on her head; from 0 at her collar over 1
 * at her shoulders to 2 at her cape's hem), and whether that is the point of a lock (true) or the notch between two. */
const MANE: readonly (readonly [number, number, boolean])[] = [[70, -0.7, false], [102, 0.4, true], [124, 0.05, false], [150, 1.6, true], [170, 0.3, false], [192, 0.95, true], [210, 0.2, false], [234, 1.3, true], [254, 0.05, false], [290, -0.7, false]];

/** HER AT A POSE, from one of her sides. */
export function paintMageCalm(s: Skeleton, q: Posed, side: MuSide, B: Build, around: MuAround = {}, rim: string | null = WU_RIM): MuFrame {
  const { spin, camera: view, ax } = WU_SPIN[side], ay = CANVAS3.ay;
  const raw = stage(view, ax, ay, CANVAS3), parts: Sheet[] = [], part0 = raw.part;
  raw.part = (where) => { const p = part0(where); parts.push(p); return p; };
  const st = turnedStage(raw, spin), eye = st.eye;
  const b = new Solid7();
  b.sun = 0.55;
  b.overOwn = true;
  b.dotsOwn = true;
  const [ribs, belly, pel] = trunkOf(B, s), [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, p3 = s.point;
  const wind = around.wind ?? 0, from = around.past ?? around.prev ?? null, gale = Math.max(0, q.gale);
  const lag0: V3 = from ? mul(sub(s.pelvis, from.pelvis), -0.6) : [0, 0, 0], lag: V3 = len(lag0) > 6 ? mul(lag0, 6 / len(lag0)) : lag0;
  const [aS, aE, aW] = B.armR, [lH, lK, lA] = B.legR;
  // (the light as the picture has it, laid flat round her: for what is told by its own round form)
  const [x0, y0] = st.at([0, 0, 0]), toRight = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), toEye = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]), LIGHT = norm(add(mul(toRight, -0.82), mul(toEye, 0.57)));

  const behind = dot(eye, s.face[0]) < -0.2;
  const robe = b.stuff({ ramp: ROBE, gain: 1.35, lift: 0.06, steps: [1, 2, 2, 3, 3, 4, 5], whole: 8, seam: 0.8, takes: 0 });
  const sleeve = b.stuff({ ramp: ROBE, gain: 1.35, lift: 0.12, steps: [2, 2, 2, 3, 4, 5, 5], whole: 6, seam: 0.8, takes: 0 });
  const lining = b.stuff({ ramp: LINING, gain: 0.8, lift: -0.1, steps: [1, 1, 1, 2, 2, 2, 2], whole: 8, takes: 0 });
  const teal = b.stuff({ ramp: TEAL, gain: 1.35, lift: 0.04, steps: [1, 1, 2, 3, 3, 4, 5], whole: 7, seam: 0.8, takes: 0 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.25, lift: 0.04, steps: [2, 2, 2, 3, 3, 4, 5], whole: 5, seam: 0.4, takes: 0 });
  const deep = b.stuff({ ramp: HAIR, gain: 0.8, lift: -0.12, steps: [1, 1, 1, 2, 2, 2, 2], whole: 6, takes: 0 });
  // (a lock is lit on the side the light comes from and dark on the other; the further round her from the light it hangs, the darker it is; the notch between two is a dark line in its lower half)
  const mane: number = b.stuff({ ramp: HAIR, whole: 7, seam: 0.15, takes: 0, paint: (u, v, t) => {
    const x = v * (MANE.length - 1), n = Math.min(MANE.length - 2, Math.floor(x)), deg = MANE[n][0] + (MANE[n + 1][0] - MANE[n][0]) * (x - n), a = (deg * Math.PI) / 180, dir = add(mul(s.face[0], Math.cos(a)), mul(s.face[1], Math.sin(a)));
    let from = n, to = n + 1;
    while (from > 0 && MANE[from][2]) from--;
    while (to < MANE.length - 1 && MANE[to][2]) to++;
    const k = (deg - MANE[from][0]) / (MANE[to][0] - MANE[from][0]), across = dot(toRight, add(mul(s.face[0], -Math.sin(a)), mul(s.face[1], Math.cos(a)))) > 0 ? k : 1 - k;
    if (u > 0.55 && ((k < 0.09 && from > 0) || (k > 0.91 && to < MANE.length - 1))) return [mane, 0];
    const lit = dot(dir, LIGHT), base = (lit > 0.05 ? 3 : 2) - (t < 2 ? 1 : 0);
    return [mane, Math.max(1, Math.min(4, base + (across < 0.5 ? 1 : 0)))];
  } });
  const plait = b.stuff({ ramp: HAIR, gain: 1.25, lift: 0.02, steps: behind ? [2, 3, 3, 4, 4, 5, 5] : [2, 2, 2, 3, 3, 3, 4], whole: 6, seam: 0.4, takes: 0 });
  const skin = b.stuff({ ramp: SKIN, gain: 0.95, lift: 0.22, steps: [3, 3, 3, 3, 4, 5, 5], least: 2, whole: 3, takes: 0 });
  const boot = b.stuff({ ramp: BOOT, gain: 1.35, lift: 0.04, steps: [2, 2, 2, 3, 3, 5, 5], whole: 7, seam: 0.7, takes: 0 });
  const glove = b.stuff({ ramp: GLOVE, gain: 1.3, lift: 0.04, steps: [2, 2, 2, 3, 3, 5, 5], whole: 4, seam: 0.5, takes: 0 });
  const hose = b.stuff({ ramp: HOSE, gain: 1.2, lift: 0.0, steps: [2, 2, 2, 3, 3, 4, 4], whole: 6, takes: 0 });
  const belt = b.stuff({ ramp: BELT, gain: 1.3, lift: 0.0, steps: [2, 2, 2, 3, 3, 4, 4], whole: 4, seam: 0.5, takes: 0 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.4, lift: 0.04, steps: [2, 2, 3, 3, 4, 4, 5], least: 2, whole: 4, seam: 0.5, takes: 0 });
  const wood = b.stuff({ ramp: WOOD, gain: 1.6, lift: 0.04, steps: [3, 3, 3, 3, 5, 5, 5], least: 2, whole: 6, bold: 1.6, takes: 0 });
  const facet = [1, 1, 1, 1, 1, 1], gem: number = b.stuff({ ramp: GEM, least: 2, whole: 5, bold: 1.5, takes: 0, glows: true, paint: (_u, v, t) => (t < 1 ? 0 : [gem, facet[Math.min(5, Math.floor(v * 6))]]) });
  const glow = b.stuff({ ramp: GLOW, gain: 0.8, lift: 0.14, steps: [2, 2, 3, 3, 4, 5, 6], whole: 3, bold: 1.7, takes: 0, glows: true });
  const white = b.stuff({ ramp: ramp7(...Array.from({ length: 7 }, () => '#ffffff')), takes: 0, glows: true, bold: 1.8 });
  const ink = b.stuff({ ramp: INK7, takes: 0 }), rose = b.stuff({ ramp: HAIR, takes: 0 }), lips = b.stuff({ ramp: ramp7(...Array.from({ length: 7 }, () => '#a23454')), takes: 0 }), mark = b.stuff({ ramp: SKIN, takes: 0 }), pale = b.stuff({ ramp: ramp7('#5a4a66', '#8a7a8c', '#b8aab0', '#dccfc8', '#f2e8dc', '#fff8ea', '#ffffff'), takes: 0 });
  let hatTone: ((t: number, p: V3) => number) | null = null, brimTone: ((t: number, p: V3) => number) | null = null;
  const felt: number = b.stuff({ ramp: FELT, whole: 7, seam: 0.8, takes: 0, paint: (_u, _v, t, p) => (hatTone ? [felt, hatTone(t, p)] : 0) });
  const brimS: number = b.stuff({ ramp: FELT, whole: 6, seam: 0.8, takes: 0, paint: (_u, _v, t, p) => (brimTone ? [brimS, brimTone(t, p)] : 0) });

  // ---- HER LEGS: dark hose, tall boots of plum leather, one plain cuff turned down below the knee ----
  let cuffZ = 0;
  const nearLeg = st.near(s.kneeL) >= st.near(s.kneeR) ? 'L' : 'R';
  for (const S of ['L', 'R'] as const) {
    const [hip, knee, ankle, heel, toe] = S === 'L' ? [s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL] : [s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR];
    const fd = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), tf = squareTo(fd, td), ts = norm(cross(td, tf)), sf = squareTo(fd, sd), ss = norm(cross(sd, sf));
    const C = (t: number, r: number, k = 0): V3[] => ring(add(lerp3(knee, ankle, t), mul(sf, -k)), mul(sf, r), mul(ss, r * 0.96), 6);
    b.loft(`leg${S}`, hose, [ring(hip, mul(tf, lH), mul(ts, lH), 6), ring(knee, mul(tf, lK + 0.2), mul(ts, lK + 0.2), 6), C(0.2, lK)], { cap: [true, true] });
    b.loft(`boot${S}`, boot, [C(0.1, lK + 0.5), C(0.4, lK + 0.5, 0.3), C(0.78, lA + 0.6), C(1.05, lA + 0.6)], { cap: [true, true] });
    b.loft(`cuff${S}`, boot, [C(0.02, lK + 0.4), C(0.03, lK + 0.95), C(0.26, lK + 1.25), C(0.27, lK + 0.4)], { cap: [false, false] });
    if (S === nearLeg) cuffZ = lerp3(knee, ankle, 0.06)[2];
    const fu0 = norm(sub([0, 0, 1], mul(fd, fd[2])), [0, 0, 1]), fs = norm(cross(fu0, fd)), F = len(sub(toe, heel));
    const row = (x: number, w: number, hi: number): V3[] => ([[-1, 0], [-0.85, 0.68], [0, 1], [0.85, 0.68], [1, 0]] as const).map(([l, z]) => floor(sum(heel, mul(fd, x), mul(fs, l * w), mul(fu0, z * hi)), 0.02));
    b.loft(`foot${S}`, boot, [row(-0.6, 1.4, 3.3), row(F * 0.3, 1.75, 4.0), row(F * 0.72, 2.0, 2.7), row(F + 0.6, 1.2, 1.5)], { cap: [true, true] });
  }

  // ---- HER BODICE: violet cloth close over her ribs, closed on one line of light ----
  const rows = [girdle(pel, -0.2, 0.9), girdle(pel, 0.7, 0.85), girdle(belly, -0.05, 0.6), girdle(ribs, -0.3, 0.7), girdle(ribs, 0.2, 1.1), girdle(ribs, 0.75, 1.2)].map((r, i) => ({ ...r, c: add(r.c, mul(cf, i === 4 ? 0.5 : i === 3 ? 0.25 : 0)) }));
  b.loft('trunk', robe, [...rows.map((r) => ring(r.c, r.u, r.v, 8, undefined, 22.5)), ring(add(s.neck, mul(cu, -0.2)), mul(cf, 1.6), mul(cl, 1.8), 8, undefined, 22.5)], { cap: [true, true] });
  {
    const line = rows.slice(1, 5).map((r) => add(r.c, mul(r.u, 1.0 + 0.35 / len(r.u)))), off = mul(cl, 0.55);
    for (let i = 0; i + 1 < line.length; i++) b.quad('light', glow, add(line[i], off), sub(line[i], off), sub(line[i + 1], off), add(line[i + 1], off), 0, glow);
  }

  // ---- HER SKIRT: one sheet hung from her belt, plumb, clear of both thighs wherever they are, left behind by her going (the sums of art/mage_anew.ts), in twelve broad planes; its hem a band of light ----
  const hipMid = mid(s.hipL, s.hipR), hemZ = Math.max(3.2, hipMid[2] - B.thigh * MU_HEM);
  {
    const f = norm([hf[0], hf[1], 0], [1, 0, 0]), l = norm([hl[0], hl[1], 0], [0, 1, 0]), C = 48, TURN = 2 * Math.PI;
    const waistRing = girdle(pel, 0.62, 1.15), centre: V3 = [hipMid[0], hipMid[1], 0], waistZ = waistRing.c[2], drop0 = Math.max(1, waistZ - hemZ), legs = [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const;
    const thighR = (k: number): number => lH + 0.1 + (lK + 0.02 - lH) * k;
    const outs = Array.from({ length: C }, (_, i): V3 => norm(add(mul(f, Math.cos((i / C) * TURN)), mul(l, Math.sin((i / C) * TURN))), f));
    const need = outs.map((o3, i) => {
      const a = (i / C) * TURN, base = Math.hypot((B.pelvisDeep + 2.0) * Math.cos(a), (B.pelvisHalf + 2.4) * Math.sin(a));
      let out = base, lift = hemZ;
      for (const [hip, knee] of legs) for (const k of [0.25, 0.45, 0.65, 0.85, 1]) {
        const pt = lerp3(hip, knee, k);
        if (pt[2] < hemZ - 1.5) continue;
        const rel: V3 = [pt[0] - centre[0], pt[1] - centre[1], 0], radial = dot(rel, o3), acr = Math.abs(dot(rel, [-o3[1], o3[0], 0]));
        if (acr >= 2.6 + lH) continue;
        const rk = thighR(k);
        out = Math.max(out, radial + rk + 1.0 - acr * 0.12);
        const way = Math.hypot(Math.max(0, radial + rk - (base - 2.0)), Math.max(0, waistZ - (pt[2] + rk))), up = pt[2] + rk - Math.max(1.3, drop0 * 1.3 - way) - acr * 0.35;
        if (up > hemZ + 0.8) lift = Math.max(lift, up);
      }
      return { out, lift };
    });
    const ease = (v: number[]): number[] => {
      let w = v;
      for (let n = 0; n < 14; n++) w = w.map((x, i) => Math.max(v[i], 0.5 * x + 0.25 * w[(i + C - 1) % C] + 0.25 * w[(i + 1) % C]));
      return w;
    };
    // (drawn taut from one thigh to the other, and round before her: it falls as one bow, not as two)
    const own = ease(need.map((n) => n.out)), taut = own.map((v, i) => {
      let best = v;
      for (let a = 1; a < C / 2; a++) for (let c = 1; a + c < C / 2; c++) {
        const A = own[(i + a) % C], Z = own[(i - c + C) % C], wa = (a / C) * TURN, wb = (c / C) * TURN;
        best = Math.max(best, (A * Z * Math.sin(wa + wb)) / (A * Math.sin(wa) + Z * Math.sin(wb)));
      }
      return best;
    }), hemR = taut.map((v, i) => {
      let wide = 0;
      for (let a = -8; a <= 8; a++) wide = Math.max(wide, taut[(i + a + C) % C] - Math.abs(a) * 0.22);
      return Math.max(v, wide);
    }), hemUp = ease(need.map((n) => hemZ + Math.max(0, n.lift - hemZ - 1.8)));
    const over = (p: V3, o3: V3, room: number): V3 => {
      let r = p;
      for (const [hip, knee] of legs) {
        const ab = sub(knee, hip), k = clamp(dot(sub(r, hip), ab) / (dot(ab, ab) || 1)), c = add(hip, mul(ab, k)), d = sub(r, c), dd = len(d), want = thighR(k) + room;
        if (dd >= want) continue;
        const a3 = norm(ab, [0, 0, -1]), bias = sum(mul(o3, 0.6), [0, 0, 0.8], dd > 1e-3 ? mul(d, 0.5 / dd) : [0, 0, 0]);
        r = add(c, mul(norm(sub(bias, mul(a3, dot(bias, a3))), o3), want));
      }
      return r;
    };
    const N = 12, cols = Array.from({ length: N }, (_, n) => {
      const deg = n * 30 + 15, i = Math.round(deg / 7.5) % C, a = deg * D, w = n % 2 ? 1 : -1, R = hemR[i] + 0.8 + w * 0.8 + Math.sin((wind + (n / N) * 2) * TURN) * 0.3;
      const low = add([centre[0] + outs[i][0] * R, centre[1] + outs[i][1] * R, hemUp[i]] as V3, add(lag, mul(outs[i], gale * 0.4 * Math.max(0, -Math.cos(a))))), band = add(low, [0, 0, 1.25]);
      const top = sum(waistRing.c, mul(norm(waistRing.u), Math.cos(a) * (len(waistRing.u) + 0.1)), mul(norm(waistRing.v), Math.sin(a) * (len(waistRing.v) + 0.1)));
      // (the cloth stands off her a little as it falls: a bell, not a cone)
      return { a, line: [top, ...[0.36, 0.7].map((t) => over(add(lerp3(top, band, t), mul(outs[i], 0.9)), outs[i], 0.7)), band, low] };
    });
    for (let n = 0; n < N; n++) {
      const A = cols[n], Z = cols[(n + 1) % N], am = A.a + 15 * D, about = norm(add(mul(f, Math.cos(am)), mul(l, Math.sin(am)))), own3 = norm(cross(sub(A.line[3], Z.line[0]), sub(Z.line[3], A.line[0])), about);
      const nn = norm(add(mul(own3, dot(own3, about) < 0 ? -0.62 : 0.62), mul(about, 0.5))), dk = n % 2 ? 0.08 : -0.12;
      for (let i = 0; i < 4; i++) for (const t of [[A.line[i], A.line[i + 1], Z.line[i + 1]], [A.line[i], Z.line[i + 1], Z.line[i]]] as const) b.tri('skirt', i === 3 ? glow : robe, t[0], t[1], t[2], i === 3 ? 0 : dk, lining, undefined, nn);
    }
  }
  // ---- HER BELT: broad brown leather, a buckle of light ----
  {
    const r = girdle(pel, 0.75, 1.25), R = (z: number, o: number): V3[] => ring(add(r.c, mul(hu, z)), mul(norm(r.u), len(r.u) + o), mul(norm(r.v), len(r.v) + o), 8, undefined, 22.5);
    b.loft('belt', belt, [R(-1.35, 0.4), R(-1.2, 1.2), R(1.2, 1.2), R(1.35, 0.4)]);
    b.block('buckle', glow, add(r.c, mul(norm(r.u), len(r.u) + 1.3)), mul(hl, 1.2), mul(hu, 1.1), mul(hf, 0.35));
  }

  // ---- HER ARMS: a violet sleeve full above the elbow, one plate of steel round her forearm, gloves of plum leather ----
  const staffFoot = add(s.handR, mul(p3, -STAFF_DOWN)), staffTip = add(s.handR, mul(p3, STAFF_UP));
  for (const S of ['L', 'R'] as const) {
    const sg = S === 'L' ? 1 : -1, [sh, el, hand] = S === 'L' ? [s.shoulderL, s.elbowL, s.handL] : [s.shoulderR, s.elbowR, s.handR], ua = norm(sub(el, sh)), fa = norm(sub(hand, el), cf);
    let bend = sub(ua, fa);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cu, -1);
    const uf = squareTo(bend, ua), us = norm(cross(ua, uf)), vf = squareTo(bend, fa), vs = norm(cross(fa, vf));
    const U = (t: number, r: number): V3[] => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r), 6), V = (t: number, r: number): V3[] => ring(lerp3(el, hand, t), mul(vf, r), mul(vs, r), 6);
    b.loft(`arm${S}`, sleeve, [ring(add(sh, mul(cl, -1.4 * sg)), mul(uf, aS), mul(us, aS), 6), U(0.1, aS + 0.4), U(0.6, aE + 1.1), U(1.03, aE + 1.0)], { cap: [true, true] });
    b.loft(`fore${S}`, sleeve, [V(-0.1, aE + 0.8), V(0.12, aE + 1.0), V(0.3, aE + 0.6)], { cap: [true, true] });
    b.loft(`plate${S}`, steel, [V(0.24, aE + 0.4), V(0.25, aE + 1.05), V(0.8, aW + 0.75), V(0.81, aW)], {});
    const on = len(sub(hand, nearestOn(hand, staffFoot, staffTip))) < 1.2, g = squareTo(on ? p3 : cross(fa, squareTo(cl, fa)), fa), out = norm(cross(g, fa));
    b.loft(`hand${S}`, glove, [V(0.78, aW + 0.5), V(0.92, aW + 0.5)], { cap: [true, true] });
    b.block(`hand${S}`, glove, add(hand, mul(fa, 0.15)), mul(fa, 1.6), mul(g, 1.7), mul(out, 1.45));
  }

  /** A point on her cape, `dir` round her, `t` from her collar (0) over its shoulder (1) to its hem (2), `out` off it. */
  let onCape = (_dir: V3, _t: number, _out: number): V3 => s.neck;
  // ---- HER CAPE: teal cloth over her shoulders, open in front (its rings and the give for her arms from art/mage_anew.ts): a roll round her neck, ten planes, five points ----
  {
    const sway = sum(mul(lag, 0.45), mul(cl, Math.sin((wind + 0.1) * Math.PI * 2) * 0.3), mul(cf, -gale * 1.7));
    const r0 = [B.ribDeep * 0.8 + 0.7, 3.3], r1 = [B.ribDeep + 1.4, B.shoulderHalf + aS + 0.85], r2 = [B.ribDeep + 2.0, B.shoulderHalf + aS + 1.3];
    const c0 = add(s.neck, mul(cu, 0.3)), c1 = add(s.neck, mul(cu, -0.9)), c2 = add(add(s.neck, mul(cu, -MU_CAPE)), sway);
    const at = (c: V3, r: number[], deg: number, more: number): V3 => sum(c, mul(cf, Math.cos(deg * D) * (r[0] + more)), mul(cl, Math.sin(deg * D) * (r[1] + more)));
    const clear = (p: V3, room: number): V3 => {
      let r = p;
      for (const [sh, el] of [[s.shoulderL, s.elbowL], [s.shoulderR, s.elbowR]] as const) {
        const c = nearestOn(r, sh, el), d = sub(r, c), dd = len(d), want = aS + 1.0 + room;
        if (dd < want) r = add(c, mul(dd > 1e-3 ? mul(d, 1 / dd) : cu, want));
      }
      return r;
    };
    onCape = (dir, t, out) => {
      const a = Math.atan2(dot(dir, cl), dot(dir, cf)), [A, Z, k] = t < 1 ? [[c0, r0], [c1, r1], t] as const : [[c1, r1], [c2, r2], t - 1] as const;
      const at3 = ([c, r]: readonly [V3, readonly number[]]): V3 => sum(c, mul(cf, Math.cos(a) * (r[0] + out)), mul(cl, Math.sin(a) * (r[1] + out)));
      return clear(add(lerp3(at3(A as [V3, number[]]), at3(Z as [V3, number[]]), k), mul(cu, 0.35 * out)), 0.6 + out * 0.6);
    };
    const N = 10, OPEN = 36, cols = Array.from({ length: N + 1 }, (_, n) => {
      const deg = OPEN + (n * (360 - 2 * OPEN)) / N, w = n === 0 || n === N ? 0 : n % 2 ? 1 : -1, edge = n === 0 || n === N ? 0.9 : 0, back = Math.max(0, -Math.cos(deg * D));
      const a = add(at(c0, r0, deg, 0.3 * back), mul(cu, -1.7 * back ** 1.5)), m = clear(at(c1, r1, deg, 0.1 - edge * 0.5), 0.4), c = clear(add(at(c2, r2, deg, 0.3 + w * 0.7 - edge), [0, 0, -1.9 * back - (w > 0 ? 3.7 : 0.3) + 0.3 * Math.sin((wind + n / 5) * Math.PI * 2)]), 0.7 + 0.4 * w);
      return { deg: deg * D, line: [a, clear(add(lerp3(a, m, 0.6), mul(cu, 0.45)), 0.3), m, c] };
    });
    for (let n = 0; n < N; n++) {
      const A = cols[n], Z = cols[n + 1], am = (A.deg + Z.deg) / 2, about = norm(sum(mul(cf, Math.cos(am)), mul(cl, Math.sin(am)), mul(cu, 0.35))), own3 = norm(cross(sub(A.line[3], Z.line[1]), sub(Z.line[3], A.line[1])), about);
      const nn = norm(add(mul(own3, dot(own3, about) < 0 ? -0.62 : 0.62), mul(about, 0.5))), dk = n % 2 ? 0.06 : -0.12;
      for (let i = 0; i < 3; i++) for (const t of [[A.line[i], A.line[i + 1], Z.line[i + 1]], [A.line[i], Z.line[i + 1], Z.line[i]]] as const) b.tri('cape', teal, t[0], t[1], t[2], dk, teal, undefined, nn);
    }
    const c = sum(s.neck, mul(cf, 0.2), mul(cu, -0.5)), r = (z: number, o: number, sag: number): V3[] => ring(add(c, mul(cu, z)), mul(cf, 2.4 + o), mul(cl, 3.4 + o), 8, undefined, 22.5).map((p) => add(p, mul(cu, -sag * Math.max(0, dot(norm(sub(p, c)), cf)))));
    b.loft('roll', teal, [r(1.0, -0.4, 0.5), r(0.7, 0.9, 0.7), r(-1.0, 1.1, 0.9), r(-1.3, 0.1, 0.9)]);
  }

  // ---- HER HEAD ----
  const [ff, fl, fu] = s.face, R: V3 = [B.headR[0] * HEAD_K, B.headR[1] * HEAD_K, B.headR[2] * HEAD_K], HC = add(s.head, mul(fu, HEAD_UP));
  const H = (f: number, l: number, u: number): V3 => sum(HC, mul(ff, f * R[0]), mul(fl, l * R[1]), mul(fu, u * R[2]));
  b.loft('neck', skin, [ring(add(s.neck, mul(cu, -0.8)), mul(cf, 1.7), mul(cl, 1.8), 6), ring(H(-0.1, 0, -0.45), mul(ff, 1.6), mul(fl, 1.7), 6)], { dk: () => -0.3 });
  {
    const RINGS: readonly [number, readonly (readonly [number, number])[]][] = [
      [0.7, [[0.8, 0], [0.74, 0.36], [0.5, 0.72], [0.1, 0.86], [-0.5, 0.7], [-0.85, 0]]],
      [0.15, [[0.9, 0], [0.86, 0.4], [0.68, 0.78], [0.1, 0.9], [-0.5, 0.75], [-0.9, 0]]],
      [-0.25, [[0.88, 0], [0.84, 0.4], [0.66, 0.78], [0.1, 0.86], [-0.5, 0.7], [-0.86, 0]]],
      [-0.65, [[0.84, 0], [0.74, 0.34], [0.5, 0.58], [0.0, 0.62], [-0.4, 0.45], [-0.7, 0]]],
      [-1.06, [[0.72, 0], [0.56, 0.2], [0.34, 0.26], [0.0, 0.28], [-0.3, 0.2], [-0.4, 0]]],
    ];
    b.loft('face', skin, RINGS.map(([u, r]) => [...r.map(([f, l]) => H(f, l, u)), ...r.slice(1, 5).reverse().map(([f, l]) => H(f, -l, u))]), { cap: [true, true] });
    const br = H(0.86, 0, 0.02), tip = H(1.16, 0, -0.3), wl = H(0.84, 0.18, -0.36), wr = H(0.84, -0.18, -0.36), un = H(0.86, 0, -0.44);
    b.tri('face', skin, br, wl, tip, 0.12); b.tri('face', skin, br, tip, wr, 0.12); b.tri('face', skin, tip, wl, un, -0.14); b.tri('face', skin, tip, un, wr, -0.14);
    // her hair, rose. Seen from before and from the side: four heavy locks round the back of her head, each a ridge of its own that ends in a point. Seen from behind: one heavy mane from under the brim over
    // her collar, cut into four locks (`MANE`), none as long as the next. A lock before each ear; what is swept over her brow is drawn with her face
    if (behind) {
      const up = (a: number, u: number, r: number): V3 => H(Math.cos(a * D) * r - 0.03, Math.sin(a * D) * r, u), dirOf = (a: number): V3 => add(mul(ff, Math.cos(a * D)), mul(fl, Math.sin(a * D)));
      const cols = MANE.map(([a, t, tip]) => [up(a, 1.12, 0.92), up(a, 0.55, tip ? 1.13 : 1.04), up(a, -0.2, tip ? 1.17 : 1.05), ...(t < 0 ? [up(a, -0.45, 1.03), up(a, -0.6, 1.0), up(a, t, 0.96)] : [onCape(dirOf(a), t * 0.3, 1.7), onCape(dirOf(a), t * 0.65, 1.9), onCape(dirOf(a), t, 1.4)])]);
      b.loft('mane', mane, [0, 1, 2, 3, 4, 5].map((r) => cols.map((c) => c[r])), { open: true, back: deep });
    } else for (let i = 0; i < 4; i++) {
      const A = [84, 134, 180, 226][i], Z = [134, 180, 226, 276][i], hs = (u: number, o: number, point: number): V3[] => [0, 0.5, 1].map((t) => { const a = (A + (Z - A) * t) * D, r = 1 + o + (t === 0.5 ? 0.07 : 0); return H(Math.cos(a) * r - 0.03, Math.sin(a) * r, u - (t === 0.5 ? point : Math.abs(A + (Z - A) * t - 180) < 1 ? point * 0.7 : 0)); });
      b.loft(`lock${i}`, hair, [hs(1.12, -0.06, 0), hs(0.75, 0.06, 0), hs(0.2, 0.12, 0), hs(-0.35, 0.12, 0.05), hs(-0.72, 0.0, 0.42)], { open: true });
    }
    // (the lock on her far side lies further forward, so that her face stands between hair and hair from every side)
    for (const k of [1, -1]) {
      const near = dot(eye, fl) * k, f = near > 0.3 ? 0.02 : near < -0.3 ? 0.36 : 0.26, l = near > 0.3 ? 1 : near < -0.3 ? 1.2 : 1.1;
      b.loft(near < -0.3 ? 'face' : behind ? 'before' : k > 0 ? 'lock0' : 'lock3', hair, along([{ p: H(f, k * 0.92 * l, 0.7), x: 0.8, y: 0.6 }, { p: H(f + 0.02, k * 1.02 * l, 0.1), x: 0.95, y: 0.65 }, { p: H(f, k * 0.98 * l, -0.45), x: 0.85, y: 0.6 }, { p: H(f + 0.12, k * 0.86 * l, -0.95), x: 0.3, y: 0.25 }], ff, 4), { cap: [true, true] });
    }
    const face = H(0.88, 0, -0.1), turn = Math.round(Math.atan2(dot(eye, fl), dot(eye, ff)) / D / 45) * 45, map = FACES[String(turn)];
    if (fu[2] > 0.5) map?.rows.forEach((row, y) => [...row].forEach((ch, x) => {
      const [stuff, tone] = ch === 'K' ? [ink, 0] : ch === 'w' ? [pale, 4] : ch === 'B' ? [rose, 1] : ch === 'b' ? [rose, 2] : ch === 'h' ? [rose, 3] : ch === 'm' ? [lips, 3] : [mark, Number(ch)];
      if (ch !== '.') b.dot(face, stuff, tone, 'face', map.x + x, map.y + y, 6);
    }));
  }
  // her braids: from behind each ear forward over her collar bone, two heavy turns; seen from behind three, the first of them a thick twist beside her head; the game hangs the rest
  const tailsAt: { id: string; p: V3 }[] = [];
  for (const k of [-1, 1]) {
    const p0 = sum(HC, mul(fl, k * R[1] * 0.78), mul(ff, -R[0] * 0.5), mul(fu, R[2] * -0.55)), p1 = sum(s.neck, mul(cf, B.ribDeep * 0.9 + 1.5), mul(cl, k * B.shoulderHalf * 0.78), mul(cu, -2.2)), pull = sum(mid(p0, p1), mul(cl, k * 1.3), mul(cf, -0.5), mul(cu, -0.6));
    for (let i = 0; i < 2 && !behind; i++) {
      const P = (t: number): V3 => bez(p0, pull, p1, (i + t) / 2);
      b.loft(`braid${k}${i}`, plait, along([{ p: P(-0.1), x: 0.8, y: 0.8 }, { p: P(0.45), x: 1.35, y: 1.35 }, { p: P(1.05), x: 0.8, y: 0.8 }], cf, 4, 45), { cap: [true, true] });
    }
    const way = [H(-0.3, k * 1.08, -0.12), H(-0.32, k * 1.42, -0.72), H(0.08, k * 1.36, -1.2), p1];
    for (let i = 0; i < 3 && behind; i++) b.loft(`braid${k}${i}`, plait, along([{ p: lerp3(way[i], way[i + 1], -0.05), x: 0.9, y: 0.9 }, { p: lerp3(way[i], way[i + 1], 0.45), x: 1.6, y: 1.6 }, { p: lerp3(way[i], way[i + 1], 1.02), x: 0.8, y: 0.8 }], cf, 4, 45), { cap: [true, true] });
    tailsAt.push({ id: k < 0 ? 'm-braid-a' : 'm-braid-b', p: add(p1, [0, 0, -0.6]) });
  }

  // ---- HER HAT: a broad flat brim, the band of light, a tall cone in three bands of light, its tip bent over backward ----
  {
    const U = tippedFrom(st, fu, BRIM_TIP), Fh = norm(sub(ff, mul(U, dot(ff, U))), ff), Lh = cross(U, Fh), C0 = add(HC, mul(fu, R[2] * 1.08)), wide = MU_BRIM * B.tall + 1.1;
    const nod = sum(mul(lag, 0.5), mul(Lh, Math.sin(wind * Math.PI * 2) * 0.4), mul(Fh, -gale * 2.2)), base = add(C0, mul(U, 0.4));
    const bendAt = sum(C0, mul(U, MU_POINT * 0.66), mul(Fh, -MU_BENT * 0.18), mul(nod, 0.4)), tip = sum(C0, mul(U, MU_POINT * 0.8), mul(Fh, -MU_BENT * 1.3), mul(Lh, 0.8), nod);
    const at = (k: number): V3 => (k <= 0.7 ? lerp3(base, bendAt, k / 0.7) : bez(bendAt, add(bendAt, mul(U, 1.6)), tip, (k - 0.7) / 0.3)), KS = [0, 0.35, 0.7, 0.82, 0.92, 1], AXIS = Array.from({ length: 25 }, (_, i) => at(i / 24));
    const lie = (p: V3, c: V3, up: V3): number => { const d = sub(p, c); return dot(norm(sub(d, mul(up, dot(d, up))), toEye), LIGHT); };
    hatTone = (t, p) => {
      if (t < 1) return 1;
      // (where on the cone's own middle line it is, and which way it looks from there: three bands from its foot to its tip)
      let best = 1e9, got = base, way = U;
      for (let i = 0; i < 24; i++) { const a = AXIS[i], z = AXIS[i + 1], c = nearestOn(p, a, z), d = len(sub(p, c)); if (d < best) { best = d; got = c; way = norm(sub(AXIS[Math.min(24, i + 3)], AXIS[Math.max(0, i - 3)]), U); } }
      const k = lie(p, got, way);
      return k > 0.74 ? 5 : k > 0 ? 4 : 2;
    };
    brimTone = (t, p) => (t < 1 || dot(sub(p, C0), U) < -0.5 ? 2 : lie(p, C0, U) > 0.15 ? 5 : lie(p, C0, U) > -0.7 ? 4 : 3);
    const br = (r: number, dz: number, droop: number): V3[] => Array.from({ length: 16 }, (_, j): V3 => { const a = ((j + 0.5) / 16) * Math.PI * 2; return sum(C0, mul(add(mul(Fh, Math.cos(a)), mul(Lh, Math.sin(a))), r), mul(U, dz - droop * Math.abs(Math.sin(a)))); });
    b.loft('brim', brimS, [br(R[0] * 0.9, 0.5, 0), br(wide - 0.2, 0.35, 0.7), br(wide, -0.3, 0.8), br(R[0] * 0.9, -0.5, 0)]);
    b.loft('band', glow, [0.3, 1.75].map((h) => ring(add(C0, mul(U, h)), mul(Fh, R[1] * 1.42 + 1.1 - 0.2 * h), mul(Lh, R[1] * 1.42 + 1.1 - 0.2 * h), 12)));
    b.loft('hat', felt, along(KS.map((k) => { const r = Math.max(0.4, R[1] * 1.42 * (1 - k) ** 0.8 + 0.42) * 1.05; return { p: at(k), x: r, y: r }; }), Fh, 12), { cap: [true, true] });
  }

  // ---- HER STAFF: one pole of indigo wood, lit on one side; a crescent of steel; the long cut stone between its horns, the brightest thing on her ----
  const side3 = norm(cross(p3, eye), s.across), out3 = norm(cross(p3, side3)), bar = add(staffTip, mul(p3, -5.4)), gem3 = add(staffTip, mul(p3, 1.2)), burn = Math.max(1 + q.draw, gale > 0.6 ? 3 : 1);
  const over3 = mul(side3, dot(side3, sum([0, 0, 0.87], mul(toEye, -0.5), mul(toRight, -0.3))) < 0 ? -1 : 1);
  b.loft('staff', wood, along([{ p: staffFoot, x: 0.95, y: 0.95 }, { p: bar, x: 1.15, y: 1.15 }], over3, 4), { cap: [true, true], dk: (_, j) => (j === 0 || j === 3 ? 0.25 : -0.4) });
  for (const k of [1, -1]) b.loft('horns', steel, along([0, 0.4, 0.75, 1].map((t) => { const a = t * 1.3, r = 1.1 - 0.8 * t; return { p: sum(bar, mul(side3, k * 3.4 * Math.sin(a)), mul(p3, 3.4 * (1 - Math.cos(a)) * 1.35)), x: r, y: r }; }), out3, 4), { cap: [true, true] });
  b.loft('horns', steel, along([{ p: add(bar, mul(p3, -1.5)), x: 1.4, y: 1.4 }, { p: add(bar, mul(p3, 1.2)), x: 1.6, y: 1.6 }], side3, 6), { cap: [true, true] });
  {
    const S3 = 2 / Math.sqrt(3), half = (2.7 + 0.4 * Math.min(2, burn - 1)) / S3, long = (14.5 + 1.2 * Math.min(2, burn - 1)) / S3;
    const sunward = norm(sum(mul(toRight, -0.6), mul(toEye, 0.42), [0, 0, 0.68])), cut = along([{ p: add(gem3, mul(p3, -long * 0.36)), x: 0.3, y: 0.3 }, { p: add(gem3, mul(p3, -long * 0.14)), x: half, y: half }, { p: add(gem3, mul(p3, long * 0.16)), x: half * 1.05, y: half * 1.05 }, { p: add(gem3, mul(p3, long * 0.42)), x: half * 0.5, y: half * 0.5 }, { p: add(gem3, mul(p3, long * 0.74)), x: 0.42, y: 0.42 }], side3, 6, 30);
    const sides = facet.map((_, j) => { const k = (j + 1) % 6, n0 = norm(cross(sub(cut[2][k], cut[1][j]), sub(cut[2][j], cut[1][k]))), n = dot(n0, sub(mid(cut[1][j], cut[1][k]), add(gem3, mul(p3, -long * 0.14)))) < 0 ? mul(n0, -1) : n0; return { j, seen: dot(n, eye) > 0.12, sun: dot(n, sunward) }; });
    sides.filter((c) => c.seen).sort((a, c) => c.sun - a.sun).forEach((c, n) => { facet[c.j] = [5, 3, 1][Math.min(2, n)]; });
    b.loft('gem', gem, cut, { cap: [true, true] });
    // (its glint: one white edge, where two of its sides meet toward the light)
    const g = squareTo(sunward, p3), w = mul(norm(cross(p3, g)), 0.95), G = (h: number, r: number): V3 => sum(gem3, mul(p3, h * long), mul(g, r));
    b.quad('gem', white, add(G(-0.06, half * 1.02), w), sub(G(-0.06, half * 1.02), w), sub(G(0.3, half * 0.86), w), add(G(0.3, half * 0.86), w), 0, white);
  }

  const lights: Light[] = [], [tx, ty] = st.at(gem3), h0 = clamp((Math.max(0, burn - 1) - 1.2) / 1.8), sm = h0 * h0 * (3 - 2 * h0);
  lights.push({ x: tx, y: ty, r: 24 + 24 * sm + 3 * hash(Math.round(tx), Math.round(ty), Math.round(Math.max(0, burn - 1) * 40)), color: SPARK[3], a: 0.44 + 0.28 * sm });
  const drawn = paint7(b, st, parts, CANVAS3.w, CANVAS3.h, rim);
  const tails: TailRoot[] = tailsAt.map((t) => { const [x, y] = st.at(t.p); return { id: t.id, x, y, over: st.near(t.p) > st.near(s.ribs) + 0.8, blast: gale > 0.02 ? gale * 1.4 : 0 }; });
  return { px: drawn.px, lights, tails, charge: { x: tx, y: ty, heat: Math.max(0, burn - 1) }, drawn: { ...drawn, st: raw }, sc: new Sculpt(), s, spin, ax, ay, staffMats: [wood, steel], seen: { hemZ, cuffZ }, legMats: { hose, robe, boot } };
}
