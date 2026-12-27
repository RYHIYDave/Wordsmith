// THE MAGE IN THE PAINT OF THE OTHER TEN, behind a switch that is OFF (`MAGE_CALM`; it needs `MAGE_ANEW` on as well). SHE is not touched: the same battle mage in the same things (art/mage_anew.ts), on
// her own bones, in her own pose, of her own size. Only the brush is another: large flat pieces under the one hard light (art/anew_solid.ts), each stuff in three to five clear tones, a dark line only where
// one form lies over another. It takes what paintMageAnew takes and gives what that gives.
//   WHAT IS LARGE NOW: her hat is three bands of light from its brim to its bent tip; her skirt twelve planes, each of one tone from the belt to the band of light at its hem; her cape a roll round her neck and
//   ten planes that end in five points; her hair six heavy locks, and seen from behind one mane over her collar, cut into four locks of three lengths (`MANE`), a braid beginning at each side of it; a braid
//   two turns; her staff one lit side and one dark. Her face is DRAWN, dot by dot, for each side it is seen from (`FACES`).
//   LEFT OUT, as at her size they were only dots: the dents and the patch of her hat, the lacing of her sleeves, the straps of her plates, the pouch, the belt's tongue, the cape's clasp, the cord on her staff.
//   HER MOVES are in it too: what hangs loose on her in the new ones (`MageMore.loose`: the sums of art/mage_moves_anew_paint.ts), the streak of her staff's head, its glints, the orb she drags out of it, the
//   light and the book in her hand, the ring on the floor; and her six other staffs (art/staff_skins.ts: their own solids in this paint). What is only light is painted as she is: three or four clean tones, no lone dots.
import type { Light } from '../engine/px';
import type { TailDef, TailRoot } from '../engine/tails';
import { Sculpt } from '../dev/sculpt';
import { CYAN, SPARK, hash } from './kit';
import { ANEW_TAILS } from './mage_anew';
import { MU_BENT, MU_BRIM, MU_CAPE, MU_HEM, MU_POINT, PLAIN_STAFF } from './mage_up';
import type { MuAround, MuFrame, MuSide, StaffAt } from './mage_up';
import type { Loose, MmFrame } from './mage_moves_anew_paint';
import { STAFF_DOWN, STAFF_UP } from './moves3';
import { CANVAS3, girdle, mid, stage, tippedFrom } from './skin';
import type { Sheet, Stage } from './skin';
import { MU_MOVES } from './mage_up_moves';
import { about, add, bonesAt, cross, dot, len, lerp3, mul, norm, solve, sub, trunkOf } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { WU_RIM, WU_SPIN, turnedStage } from './warrior_up';
import { Solid7, along, meanOf, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, RGB, Stuff, Told } from './anew_solid';

/** THE SWITCH: off. */
export const MAGE_CALM = { on: false };

// ---- HER STUFFS: her own colours (art/mage_anew.ts), seven tones each; which of them are used, and where one ends, is in `steps` ----
/** THE ONE DARK of every line in her, and of her outline: a line that runs over two stuffs stays one line. */
const INK = '#120f2c';
const FELT = ramp7(INK, '#301a62', '#4b2894', '#6d3cc0', '#9462ea', '#b88ef6', '#e2c4fa');
const ROBE = ramp7(INK, '#2c1a62', '#3f2488', '#5c35b2', '#8354e0', '#a97cee', '#d4acf4');
const LINING = ramp7(INK, '#1b1140', '#281858', '#382270', '#4a2e88', '#5c3c9c', '#7450b0');
const TEAL = ramp7(INK, '#113354', '#145670', '#187c8c', '#2fa2a4', '#62c4ba', '#a4dfcc');
const HAIR = ramp7(INK, '#660f52', '#9c1a64', '#d82e7a', '#f25e94', '#ff92ae', '#ffd0d0');
const SKIN = ramp7(INK, '#74395a', '#ac6064', '#d68a74', '#f0b08e', '#fdd2ae', '#fff0d6');
const BOOT = ramp7(INK, '#3b2052', '#562c60', '#763f6e', '#94557e', '#ac708c', '#d2a0ac');
const GLOVE = ramp7(INK, '#371b4a', '#46204c', '#642e5a', '#86446c', '#aa6484', '#d090a4');
const HOSE = ramp7(INK, '#262350', '#2a2652', '#3e3a6a', '#585286', '#7a74a4', '#a8a0c0');
const BELT = ramp7(INK, '#3c1c2a', '#5e2e2c', '#884a2e', '#b06e3e', '#d69c5c', '#f4d090');
const STEEL = ramp7(INK, '#2b2a5a', '#4b4e86', '#767cb0', '#a8b0d2', '#dcdee8', '#fffaf0');
const WOOD = ramp7(INK, '#241f58', '#373080', '#504aa6', '#726cc4', '#a09cdc', '#d4cced');
const GEM = ramp7(INK, '#0f78a4', '#18a8c4', '#34d8ec', '#86f2f4', '#d2fff8', '#ffffff');
const GLOW = ramp7(INK, '#1490ac', '#1cb4cc', '#30d6e6', '#74f0f2', '#b8fff8', '#eafffc');
const INK7 = ramp7(...Array.from({ length: 7 }, () => INK));
/** The two that burn, when her light has gone out (art/mage_anew.ts). */
const GEM_OUT = ramp7(INK, '#28306a', '#3c4686', '#5862a2', '#7a84be', '#a0a8d6', '#c4c8e8'), GLOW_OUT = ramp7(INK, '#2a2c62', '#3c4080', '#525898', '#6c72b0', '#8c92c6', '#b0b4da');
/** WHAT HER OTHER STAFFS ARE MADE OF (art/mage_anew.ts), by their names in art/staff_skins.ts: their stuffs in the order they are named there, and what the grip is bound in. */
const OAK = ramp7(INK, '#3e2230', '#663a2e', '#8f5a34', '#b88046', '#dcac6c', '#f6dca4'), CORD = ramp7(INK, '#40202a', '#6a3830', '#965a3a', '#c08450', '#e2b276', '#f8dca8'), BONE7 = ramp7(INK, '#4c3e6a', '#786a8e', '#a698ae', '#cfc4c8', '#eee4d8', '#fffaf0');
const PLUMWOOD = ramp7(INK, '#3b2048', '#5a2f54', '#7e4664', '#a26478', '#c68c90', '#e8bcb0'), CHAR = ramp7(INK, '#1f1724', '#33262e', '#4c3a3c', '#6a5450', '#8e7468', '#b89c88'), IRON = ramp7(INK, '#2a2842', '#44425e', '#62607c', '#84829a', '#aeacbc', '#e2dede');
const ICEWOOD = ramp7(INK, '#10345a', '#185a7c', '#2c869c', '#58b2b6', '#9cdcd0', '#e0f8ea'), ICE = ramp7(INK, '#2c5aa0', '#4a8ccc', '#7ebce8', '#b0e0f8', '#dcf6ff', '#ffffff'), FIRE = ramp7(INK, '#a8441c', '#e0681c', '#ff8a2a', '#ffc24a', '#fff0a0', '#fffbe0');
const MADE_OF: Record<string, { mats: readonly (readonly RGB[])[]; wrap: readonly RGB[] }> = {
  crook: { mats: [OAK, TEAL], wrap: CORD }, ebb: { mats: [BONE7, TEAL], wrap: TEAL }, resonance: { mats: [PLUMWOOD, STEEL], wrap: CORD },
  rod: { mats: [CHAR, IRON], wrap: CORD }, icicle: { mats: [ICEWOOD, ICE], wrap: CORD }, walkingstick: { mats: [OAK], wrap: OAK },
};

/** THE LOOK OF HER HANGING BRAIDS: the game's own chains, no link or weight of them changed; a turn is five dots long where it was three, in three tones; round it the dark line of all twelve heroes. */
export const CALM_TAILS: Record<string, TailDef> = {
  'm-braid-a': { ...ANEW_TAILS['m-braid-a'], dark: '#9c1a64', mid: '#d82e7a', light: '#f25e94', seam: '#0e0c24', weave: 5 },
  'm-braid-b': { ...ANEW_TAILS['m-braid-b'], dark: '#660f52', mid: '#9c1a64', light: '#d82e7a', seam: '#0e0c24', weave: 5 },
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
export const FACES: Record<string, { x: number; y: number; rows: string[] }> = {
  '-45': { x: -4, y: -5, rows: ['hhhhhbb', 'hhhb33b', 'hb44443', '5BBB5BB', '55wK5K.', '555564.', '555463.', '455mm..', '44554..', '.3443..'] },
  '0': { x: -3, y: -5, rows: ['hhhhhbb', 'hhhb33b', 'hb44443', 'BB554BB', 'wK554Kw', '5556443', '.55634.', '.4mmm3.', '..543..'] },
  '45': { x: -1, y: -4, rows: ['hhhh33b', 'hb4443b', 'BB5BBB4', '.K5Kw54', '5655554', '5645554', '.mm5543', '..5543.', '..443..'] },
  '90': { x: 0, y: -3, rows: ['hhb.', '5BB5', '5Kw4', '5554', '5554', 'mm54', '554.', '44..'] },
  '-90': { x: -3, y: -3, rows: ['.hhb.', '4BB4.', '4wK5.', '44455', '4445.', '44mm.', '4444.', '.44..'] },
};

/** THE EDGE OF HER MANE, round her head from behind her left ear to behind her right one (degrees from the way she faces): how far down it comes there (below 0: a height on her head; from 0 at her collar over 1
 * at her shoulders to 2 at her cape's hem), and whether that is the point of a lock (true) or the notch between two. */
const MANE: readonly (readonly [number, number, boolean])[] = [[70, -0.7, false], [102, 0.4, true], [124, 0.05, false], [150, 1.6, true], [170, 0.3, false], [192, 0.95, true], [210, 0.2, false], [234, 1.3, true], [254, 0.05, false], [290, -0.7, false]];

/** Everything on her where it hangs when nothing pulls at it. */
const HANGS: Loose = { robe: [0, 0, 0], cape: [0, 0, 0], tip: [0, 0, 0], hair: [0, 0, 0], turn: 0, out: 0, blow: 0, gust: 0, tuck: 0, crook: 0, cock: 0, slide: 0, dim: 0, orb: 0, pull: 0 };
/** What her new moves bring besides her bones: what hangs loose on her, and a larger canvas with her floor point on it. */
export interface MageMore { loose: Loose; canvas: { w: number; h: number; ax: number; ay: number } }

/**
 * THE STREAK HER STAFF'S HEAD LEAVES, as long and as wide as today's (art/mage_moves_anew_paint.ts `tornStreak`, whose last shreds end at seven tenths to three quarters of the way): one blade of light, white where it leaves the stone, cyan, deep at its end, which runs out in
 * three points. Every tone one whole piece.
 */
function streak(st: Stage, around: MuAround, tip3: V3, fire: boolean): void {
  const tr = around.trail;
  if (!tr || tr.length < 2 || len(sub(tr[0][1], tr[tr.length - 1][1])) <= 8) return;
  const fan = st.part(st.near(tip3) - 0.5), tones = fire ? ['#fff0a0', '#ffc24a', '#ff8a2a', '#a8441c'] : ['#f2fffd', SPARK[3], SPARK[2], '#127c98'], n = tr.length - 1, SH = 72, STEPS = 480;
  for (let w = 0; w < SH; w++) {
    const out = w / (SH - 1), tooth = (out * 3) % 1, long = (0.3 + 0.44 * out ** 0.8) * (0.8 + 0.2 * Math.min(1, tooth * 1.25));
    for (let i = 1; i <= STEPS * long; i++) {
      const age = i / STEPS, k = age * n, a = Math.min(n - 1, Math.floor(k)), rel = age / long, inner = 0.55 + 0.42 * age ** 0.7;
      const [x, y] = st.at(lerp3(lerp3(tr[a][0], tr[a + 1][0], k - a), lerp3(tr[a][1], tr[a + 1][1], k - a), (inner + (1 - inner) * out - 0.5) * 2));
      fan.put(Math.floor(x), Math.floor(y), tones[rel < 0.2 ? 0 : rel < 0.5 ? 1 : rel < 0.8 ? 2 : 3], fan.near + (out > 0.5 ? 0.01 : 0));
    }
  }
}

/**
 * A LIGHT CONJURED over her free hand with a snap of her fingers and put out with another (its times and places are art/hero_mage.ts `mageLight`'s): it grows from a point, hangs there bobbing, goes in a ring.
 * `ball` draws a round light.
 */
function conjured(over: Stage['over'], hx: number, hy: number, pt: number, ball: (x: number, y: number, r: number) => void, lights: Light[]): void {
  const X0 = Math.round(hx), Y0 = Math.round(hy), blot = (x: number, y: number, c: string): void => { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) over.set(Math.round(x) + dx, Math.round(y) + dy, c); };
  const snap = (k: number): void => { const far = 2 + Math.round(k * 3); for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1.4]] as const) blot(X0 + dx * far, Y0 - 1 + dy * far, k < 0.6 ? '#ffffff' : SPARK[2]); };
  if (pt < 0.1) snap(pt / 0.1);
  if (pt > 0.8 && pt < 0.9) snap((pt - 0.8) / 0.1);
  if (pt < 0.07 || pt > 0.97) return;
  const grow = Math.min(1, (pt - 0.07) / 0.08), going = pt > 0.86 ? (pt - 0.86) / 0.11 : 0, lx = X0 + 1, ly = Y0 - 9 - Math.round(grow * 2) + Math.round(Math.sin(pt * 26) * 1.2);
  if (going > 0) {
    const r = 2 + going * 6, n = Math.round(r * 8);
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; blot(lx - 0.5 + Math.cos(a) * r, ly - 0.5 + Math.sin(a) * r * 0.8, going < 0.4 ? '#ffffff' : SPARK[2]); }
    lights.push({ x: lx, y: ly, r: 16 - going * 8, color: SPARK[3], a: 0.6 * (1 - going) });
    return;
  }
  ball(lx, ly, 1 + 2.4 * grow);
  lights.push({ x: lx, y: ly, r: 8 + 8 * grow, color: SPARK[3], a: 0.6 });
}
/** HER BOOK, of the size and in the place of art/mage_anew.ts's: plum boards, one page in the light and one in its own shade, dark in the gutter; `turn` lifts a leaf across. */
function openBook(p: Sheet, x: number, y: number, turn: number): void {
  for (let i = -6; i <= 6; i++) for (let j = -5; j <= 0; j++) {
    const far = Math.abs(i), bow = far < 2 || far > 4 ? 1 : 0;
    p.set(x + i, y + j + bow - 1, far === 6 || j === 0 ? (i < 0 ? '#96305c' : '#661a4a') : i === 0 ? '#5c4a78' : i < 0 ? '#ece0d2' : '#b8a8b8');
  }
  if (turn > 0) { const a = Math.cos(turn * Math.PI); for (let k = 1; k <= 5; k++) for (let j = 0; j < 5; j++) p.set(x + Math.round(a * k), y - 1 - j - Math.round(Math.sin(turn * Math.PI) * k * 0.7), a > 0 ? '#c8b8bc' : '#fff8ea'); }
}
function shutBook(p: Sheet, x: number, y: number): void {
  for (let i = -2; i <= 3; i++) for (let j = -3; j <= 3; j++) p.set(x + i, y + j, i === 3 ? '#ece0d2' : j === 3 ? '#38103c' : i === -2 ? '#c25a74' : '#96305c');
}

/** WHAT KEEPS ITS TONE in every move: her parts that are of one stuff, each as light as it is while she stands. */
const KEEPS: readonly (readonly [string, RegExp])[] = [['sleeveL', /^(arm|fore)L$/], ['sleeveR', /^(arm|fore)R$/], ['skirt', /^skirt$/], ['bodice', /^trunk$/], ['cape', /^(cape|roll)$/], ['legL', /^legL$/], ['legR', /^legR$/], ['bootL', /^(boot|foot|cuff)L$/], ['bootR', /^(boot|foot|cuff)R$/], ['plateL', /^plateL$/], ['plateR', /^plateR$/]];
/** HOW LIGHT THE SKIN IS IN A DRAWN FACE: its commonest tone in each map; and which map is the stand's own from a side. From that side the face keeps that tone, however she turns her head. */
const SKIN_OF: Record<string, number> = { '-45': 5, '0': 5, '45': 5, '90': 5, '-90': 4 }, HOME: Partial<Record<MuSide, string>> = { front: '-45', toward: '0', frontL: '45', sideL: '90', side: '-90' };
/** A tone of the skin out of a map, as light as the face is from that side. */
const skinTone = (ch: string, by: number): number => { const d = Number(ch); return d <= 2 || !by ? d : Math.max(3, Math.min(6, d + by)); };

/** What is asked for instead of a picture: her solid alone, how much light the dots of each of those parts have, or which place of her solid each dot of the picture shows. */
let asked: 'solid' | 'told' | 'places' | null = null;
function ask<T>(what: 'solid' | 'told' | 'places', paint: () => unknown): T { asked = what; try { return paint() as T; } finally { asked = null; } }
/** Her solid, not painted: for the light of the pictures round it (`Solid7.amid`). */
export const mageSolid = (s: Skeleton, q: Posed, side: MuSide, B: Build, around: MuAround, more: Partial<MageMore> = {}): Solid7 => ask('solid', () => paintMageCalm(s, q, side, B, around, null, more));
/** How much light she has, part by part (`Solid7.told`), and her solid. */
export const mageTold = (s: Skeleton, q: Posed, side: MuSide, B: Build, around: MuAround, more: Partial<MageMore> = {}): { solid: Solid7; told: ReadonlyMap<string, Told> } => ask('told', () => paintMageCalm(s, q, side, B, around, null, more));
/** HER AT A POSE, and which place of her solid each dot shows. */
export const magePlaces = (s: Skeleton, q: Posed, side: MuSide, B: Build, around: MuAround): MuFrame => ask('places', () => paintMageCalm(s, q, side, B, around));
/** How light each of those parts is while she stands, seen from that side (`stand`: 0 the guard, 1 in town): the darkest and the lightest of twenty-four moments of the standing loop, and at least three (of 255) to either side of their middle. */
const RANGE = new Map<string, ReadonlyMap<string, readonly [number, number]>>();
export function mageRange(side: MuSide, stand = 0): ReadonlyMap<string, readonly [number, number]> {
  let m = RANGE.get(`${side}${stand}`);
  if (!m) {
    const g = [MU_MOVES.mstand, MU_MOVES.mtown][stand], long = g.motion.keys[g.motion.keys.length - 1].at, all = new Map<string, { lo: number; hi: number; dots: number }>();
    for (let i = 0; i < 24; i++) {
      const t = (long * i) / 24, q = bonesAt(g.motion.keys, g.rest, t), { solid, told } = mageTold(solve(g.build, q), q, side, g.build, { wind: (t / 1.2) % 1 });
      for (const [k, d] of told) { const v = meanOf(solid, d), a = all.get(k); all.set(k, a ? { lo: Math.min(a.lo, v), hi: Math.max(a.hi, v), dots: a.dots + d.length } : { lo: v, hi: v, dots: d.length }); }
    }
    m = new Map([...all].filter(([, a]) => a.dots >= 24 * 10).map(([k, a]) => [k, [Math.min(a.lo, (a.lo + a.hi) / 2 - 3), Math.max(a.hi, (a.lo + a.hi) / 2 + 3)]]));
    RANGE.set(`${side}${stand}`, m);
  }
  return m;
}

/** HER AT A POSE, from one of her sides. */
export function paintMageCalm(s: Skeleton, q: Posed, side: MuSide, B: Build, around: MuAround = {}, rim: string | null = WU_RIM, more: Partial<MageMore> = {}): MuFrame & { stone: V3 } {
  const { spin, camera: view } = WU_SPIN[side], room = more.canvas ?? { w: CANVAS3.w, h: CANVAS3.h, ax: WU_SPIN[side].ax, ay: CANVAS3.ay }, { ax, ay } = room;
  const raw = stage(view, ax, ay, room), parts: Sheet[] = [], part0 = raw.part;
  raw.part = (where) => { const p = part0(where); parts.push(p); return p; };
  const st = turnedStage(raw, spin), eye = st.eye;
  const b = new Solid7();
  b.sun = 0.55;
  b.overOwn = true;
  b.dotsOwn = true;
  const [ribs, belly, pel] = trunkOf(B, s), [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, p3 = s.point;
  const wind = around.wind ?? 0, from = around.past ?? around.prev ?? null, gale = Math.max(0, q.gale);
  const loose = more.loose ?? HANGS, blow = loose.blow, gustAt = (k: number): number => Math.sin((loose.gust + k) * Math.PI * 2), UP3 = STAFF_UP + loose.slide, DOWN3 = STAFF_DOWN - loose.slide;
  // (her light goes out in three steps, as art/kit.ts lightsOut has it)
  const gone = Math.max(q.out, loose.dim), dead = gone >= 0.85 ? 1 : gone >= 0.55 ? 0.66 : gone >= 0.25 ? 0.33 : 0, outer = (r: readonly RGB[], c: readonly RGB[]): readonly RGB[] => (dead ? r.map((v, i) => v.map((x, j) => Math.round(x + (c[i][j] - x) * dead)) as unknown as RGB) : r);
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
  // (a lock is lit on the side the light comes from and dark on the other; the further round her from the light it hangs, the darker it is; the notch between two is deep wine in its lower half)
  const mane: number = b.stuff({ ramp: HAIR, whole: 7, seam: 0.15, takes: 0, paint: (u, v, t) => {
    const x = v * (MANE.length - 1), n = Math.min(MANE.length - 2, Math.floor(x)), deg = MANE[n][0] + (MANE[n + 1][0] - MANE[n][0]) * (x - n), a = (deg * Math.PI) / 180, dir = add(mul(s.face[0], Math.cos(a)), mul(s.face[1], Math.sin(a)));
    let from = n, to = n + 1;
    while (from > 0 && MANE[from][2]) from--;
    while (to < MANE.length - 1 && MANE[to][2]) to++;
    const k = (deg - MANE[from][0]) / (MANE[to][0] - MANE[from][0]), across = dot(toRight, add(mul(s.face[0], -Math.sin(a)), mul(s.face[1], Math.cos(a)))) > 0 ? k : 1 - k;
    if (u > 0.55 && ((k < 0.09 && from > 0) || (k > 0.91 && to < MANE.length - 1))) return [mane, 1];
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
  const facet = [1, 1, 1, 1, 1, 1], gem: number = b.stuff({ ramp: outer(GEM, GEM_OUT), least: 2, whole: 5, bold: 1.5, takes: 0, glows: true, paint: (_u, v, t) => (t < 1 ? 0 : [gem, facet[Math.min(5, Math.floor(v * 6))]]) });
  const glow = b.stuff({ ramp: outer(GLOW, GLOW_OUT), gain: 0.8, lift: 0.14, steps: [2, 2, 3, 3, 4, 5, 6], whole: 3, bold: 1.7, takes: 0, glows: true });
  const white = b.stuff({ ramp: outer(ramp7(...Array.from({ length: 7 }, () => '#ffffff')), GLOW_OUT.map(() => GEM_OUT[4])), takes: 0, glows: true, bold: 1.8 });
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
  const hipMid = mid(s.hipL, s.hipR), hemZ = Math.max(loose.tuck > 0.3 ? -99 : 3.2, hipMid[2] - B.thigh * MU_HEM);
  {
    // (HER ROBE GOES OVER WITH HER when she rolls: its own up is her hips' up then and not the world's; it is worked out there and turned back)
    const tilt = norm(cross(hu, [0, 0, 1]), [1, 0, 0]), lean = (Math.acos(clamp(hu[2], -1, 1)) / D) * loose.tuck, over = lean > 0.01;
    const inR = (p: V3): V3 => (over ? add(hipMid, about(sub(p, hipMid), tilt, lean)) : p), outR = (p: V3): V3 => (over ? add(hipMid, about(sub(p, hipMid), tilt, -lean)) : p), dirR = (v: V3): V3 => (over ? about(v, tilt, lean) : v);
    const [hf1, hl1] = [dirR(hf), dirR(hl)], f = norm([hf1[0], hf1[1], 0], [1, 0, 0]), l = norm([hl1[0], hl1[1], 0], [0, 1, 0]), C = 48, TURN = 2 * Math.PI, at0 = girdle(pel, 0.62, 1.15);
    const waistRing = { c: inR(at0.c), u: dirR(at0.u), v: dirR(at0.v) }, centre: V3 = [hipMid[0], hipMid[1], 0], waistZ = waistRing.c[2], drop0 = Math.max(1, waistZ - hemZ), legs = [[inR(s.hipL), inR(s.kneeL)], [inR(s.hipR), inR(s.kneeR)]] as const, shins = [[inR(s.kneeL), inR(s.ankleL)], [inR(s.kneeR), inR(s.ankleR)]] as const;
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
    const off = (p: V3, o3: V3, room: number): V3 => {
      let r = p;
      for (const [hip, knee] of legs) {
        const ab = sub(knee, hip), k = clamp(dot(sub(r, hip), ab) / (dot(ab, ab) || 1)), c = add(hip, mul(ab, k)), d = sub(r, c), dd = len(d), want = thighR(k) + room;
        if (dd >= want) continue;
        const a3 = norm(ab, [0, 0, -1]), bias = sum(mul(o3, 0.6), [0, 0, 0.8], dd > 1e-3 ? mul(d, 0.5 / dd) : [0, 0, 0]);
        r = add(c, mul(norm(sub(bias, mul(a3, dot(bias, a3))), o3), want));
      }
      // (in her new moves off her shins and boots as well, pushed out on its own side)
      if (more.loose) for (const [knee, ankle] of shins) {
        const c = nearestOn(r, knee, ankle), d = sub(r, c), dd = len(d), want = lK + 1.9 + room * 0.5;
        if (dd < want) r = add(c, mul(norm(dd > 1e-3 ? add(mul(d, 1 / dd), mul(o3, 0.4)) : o3), want));
      }
      return r;
    };
    const late = dirR(loose.robe), fly = blow > 0 || len(late) > 0;
    // (in the storm each of the twelve planes is hung from three places more between its two folds: a gust that stands highest there is not cut off; it stays one plane)
    const MORE = blow > 0.05 ? 4 : 1, N = 12 * MORE, cols = Array.from({ length: N }, (_, n) => {
      const deg = (n / MORE) * 30 + 15, i = Math.round(deg / 7.5) % C, a = deg * D, fold = Math.floor(n / MORE), w = (fold % 2 ? 1 : -1) * (1 - 2 * (n / MORE - fold)), R = hemR[i] + 0.8 + w * 0.8 + Math.sin((wind + (n / N) * 2) * TURN) * 0.3;
      const back = Math.max(0, -Math.cos(a)), o3 = loose.turn ? about(outs[i], [0, 0, 1], loose.turn) : outs[i], gust = 1 + 0.24 * gustAt(i / 17) + 0.16 * gustAt(i / 7 + 0.3);
      // (the storm: behind her it billows out and up, before her it is pressed back on her legs. Cloth does not grow: what goes out over a wide stride is missing at its hem)
      const blown: V3 = blow > 0 ? add(mul(f, -blow * (2.6 + 12.5 * back) * gust), [0, 0, blow * 7.5 * back ** 1.4 * gust]) : [0, 0, 0], taken = more.loose ? Math.min(8, Math.max(0, hemR[i] - 8.7) * 0.72) : 0, away = add(late, blown);
      const low = add([centre[0] + o3[0] * (R + loose.out), centre[1] + o3[1] * (R + loose.out), hemUp[i] + loose.out * 0.55 + taken] as V3, sum(lag, away, mul(outs[i], gale * 0.4 * back))), band = add(low, [0, 0, 1.25]);
      const top = sum(waistRing.c, mul(norm(waistRing.u), Math.cos(a) * (len(waistRing.u) + 0.1)), mul(norm(waistRing.v), Math.sin(a) * (len(waistRing.v) + 0.1)));
      // (the cloth stands off her a little as it falls: a bell, not a cone; what pulls at its hem is felt less the higher up)
      const line = [top, ...[0.36, 0.7].map((t) => off(sum(lerp3(top, band, t), mul(outs[i], 0.9), fly ? mul(away, t ** 1.6 - t) : [0, 0, 0]), outs[i], 0.7)), ...(more.loose ? [off(band, outs[i], 1.2), add(off(band, outs[i], 1.2), sub(low, band))] : [band, low])];
      return { a, line: line.map((p) => (over ? outR(p) : p)).map((p) => (more.loose ? floor(p, 0.5) : p)) };
    });
    for (let n = 0; n < 12; n++) {
      const A = cols[n * MORE], Z = cols[((n + 1) % 12) * MORE], am = A.a + 15 * D, round = outR(add(hipMid, norm(add(mul(f, Math.cos(am)), mul(l, Math.sin(am)))))), way = norm(sub(round, hipMid)), own3 = norm(cross(sub(A.line[3], Z.line[0]), sub(Z.line[3], A.line[0])), way);
      const nn = norm(add(mul(own3, dot(own3, way) < 0 ? -0.62 : 0.62), mul(way, 0.5))), dk = n % 2 ? 0.08 : -0.12;
      for (let i = 0; i < 4; i++) for (let q = 0; q < MORE; q++) for (const t of ((a4, z4) => [[a4[i], a4[i + 1], z4[i + 1]], [a4[i], z4[i + 1], z4[i]]] as const)(cols[n * MORE + q].line, cols[(n * MORE + q + 1) % N].line)) {
        // (each fold takes the light as one plane; but whether its outside or its lining is seen is asked of every piece of it. In the storm it stands out behind her like a sail, and each piece takes the light as it lies)
        // (by the way the sheet is wound its outside is the side a piece's own square points to, also where it stands up behind her)
        let n3 = nn;
        if (blow > 0.05) n3 = norm(add(mul(nn, 1 - blow), mul(norm(cross(sub(A.line[i + 1], Z.line[i]), sub(Z.line[i + 1], A.line[i])), nn), blow)));
        else if (more.loose) { const as = dot(nn, eye), seen = dot(norm(cross(sub(t[1], t[0]), sub(t[2], t[0])), nn), eye); if (Math.abs(seen) > 0.04 && seen * as < 0) n3 = norm(add(nn, mul(eye, (seen > 0 ? 0.05 : -0.05) - as))); }
        b.tri('skirt', i === 3 ? glow : robe, t[0], t[1], t[2], i === 3 ? 0 : dk, lining, undefined, n3);
      }
    }
  }
  // ---- HER BELT: broad brown leather, a buckle of light ----
  {
    const r = girdle(pel, 0.75, 1.25), R = (z: number, o: number): V3[] => ring(add(r.c, mul(hu, z)), mul(norm(r.u), len(r.u) + o), mul(norm(r.v), len(r.v) + o), 8, undefined, 22.5);
    b.loft('belt', belt, [R(-1.35, 0.4), R(-1.2, 1.2), R(1.2, 1.2), R(1.35, 0.4)]);
    b.block('buckle', glow, add(r.c, mul(norm(r.u), len(r.u) + 1.3)), mul(hl, 1.2), mul(hu, 1.1), mul(hf, 0.35));
  }

  // ---- HER ARMS: a violet sleeve full above the elbow, one plate of steel round her forearm, gloves of plum leather ----
  const staffFoot = add(s.handR, mul(p3, -DOWN3)), staffTip = add(s.handR, mul(p3, UP3));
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
    // (in her new moves it comes after her on its own, never thrown up over her face; the storm streams it out behind her)
    const late = more.loose ? add(loose.cape, mul(cf, -Math.max(0, dot(loose.cape, cf) - 1.2))) : [0, 0, 0] as V3, still = mul(cl, Math.sin((wind + 0.1) * Math.PI * 2) * 0.3);
    const sway = more.loose ? sum(late, still, mul(cl, blow * 0.9 * gustAt(0.2)), mul(cf, -gale * 0.9 * (1 - blow) - blow * (7.2 + 1.5 * gustAt(0.45))), mul(cu, blow * (4.4 + 1.2 * gustAt(0.1)))) : sum(mul(lag, 0.45), still, mul(cf, -gale * 1.7));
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
      const a = add(at(c0, r0, deg, 0.3 * back), mul(cu, -1.7 * back ** 1.5)), m = clear(at(c1, r1, deg, 0.1 - edge * 0.5), 0.4), point = w > 0 ? 3.7 + 0.6 * blow : 0.3 + 1.6 * blow, whip = 0.5 + 0.5 * gustAt(n * 1.1);
      // (in the storm its points stream out flat behind her, each its own way)
      const rags: V3 = blow > 0 ? sum(mul(cf, -blow * back * (3.2 + 2.6 * whip + point * 0.5)), mul(cu, blow * back * (point * 0.9 + 1.6 * whip)), mul(late, 0.22)) : mul(late, 0.22);
      const c = clear(sum(at(c2, r2, deg, 0.3 + w * 0.7 - edge), [0, 0, -1.9 * back - point + 0.3 * Math.sin((wind + n / 5) * Math.PI * 2)], rags), 0.7 + 0.4 * w);
      return { deg: deg * D, line: [a, clear(add(lerp3(a, m, 0.6), mul(cu, 0.45)), 0.3), m, c] };
    });
    for (let n = 0; n < N; n++) {
      const A = cols[n], Z = cols[n + 1], am = (A.deg + Z.deg) / 2, way = norm(sum(mul(cf, Math.cos(am)), mul(cl, Math.sin(am)), mul(cu, 0.35))), own3 = norm(cross(sub(A.line[3], Z.line[1]), sub(Z.line[3], A.line[1])), way);
      const nn = norm(add(mul(own3, dot(own3, way) < 0 ? -0.62 : 0.62), mul(way, 0.5))), dk = n % 2 ? 0.06 : -0.12;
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
    const face = H(0.88, 0, -0.1), turn = Math.round(Math.atan2(dot(eye, fl), dot(eye, ff)) / D / 45) * 45, map = FACES[String(turn)], light = HOME[side] && map ? SKIN_OF[HOME[side]!] - SKIN_OF[String(turn)] : 0;
    if (fu[2] > 0.5) map?.rows.forEach((row, y) => [...row].forEach((ch, x) => {
      const [stuff, tone] = ch === 'K' ? [ink, 0] : ch === 'w' ? [pale, 4] : ch === 'B' ? [rose, 1] : ch === 'b' ? [rose, 2] : ch === 'h' ? [rose, 3] : ch === 'm' ? [lips, 3] : [mark, skinTone(ch, light)];
      if (ch !== '.') b.dot(face, stuff, tone, 'face', map.x + x, map.y + y, Infinity);
    }));
  }
  // her braids: from behind each ear forward over her collar bone, two heavy turns; seen from behind three, the first of them a thick twist beside her head; the game hangs the rest
  const tailsAt: { id: string; p: V3 }[] = [];
  for (const k of [-1, 1]) {
    const p0 = sum(HC, mul(fl, k * R[1] * 0.78), mul(ff, -R[0] * 0.5), mul(fu, R[2] * -0.55)), lie = sum(s.neck, mul(cf, B.ribDeep * 0.9 + 1.5), mul(cl, k * B.shoulderHalf * 0.78), mul(cu, -2.2));
    // (the storm throws them back over her shoulders)
    const flown = sum(p0, mul(ff, -8.5), mul(fl, k * (2.4 + 1.2 * gustAt(k * 0.2))), mul(fu, 0.6 + 1.8 * gustAt(0.15 + k * 0.17))), p1 = more.loose ? add(lerp3(lie, flown, blow), mul(loose.hair, 0.35)) : lie, pull = sum(mid(p0, p1), mul(cl, k * 1.3), mul(cf, -0.5), mul(cu, -0.6));
    for (let i = 0; i < 2 && !behind; i++) {
      const P = (t: number): V3 => bez(p0, pull, p1, (i + t) / 2);
      b.loft(`braid${k}${i}`, plait, along([{ p: P(-0.1), x: 0.8, y: 0.8 }, { p: P(0.45), x: 1.35, y: 1.35 }, { p: P(1.05), x: 0.8, y: 0.8 }], cf, 4, 45), { cap: [true, true] });
    }
    const way = [H(-0.3, k * 1.08, -0.12), H(-0.32, k * 1.42, -0.72), H(0.08, k * 1.36, -1.2), p1];
    for (let i = 0; i < 3 && behind; i++) b.loft(`braid${k}${i}`, plait, along([{ p: lerp3(way[i], way[i + 1], -0.05), x: 0.9, y: 0.9 }, { p: lerp3(way[i], way[i + 1], 0.45), x: 1.6, y: 1.6 }, { p: lerp3(way[i], way[i + 1], 1.02), x: 0.8, y: 0.8 }], cf, 4, 45), { cap: [true, true] });
    // (and pulls her hair out of them: three heavy locks a side, each its own way)
    if (blow > 0.05) for (let j = 0; j < 3; j++) {
      const long = blow * ([11, 15, 13][j] + 2.5 * gustAt(j * 0.29 + k * 0.11)), a0 = sum(p0, mul(fu, 1.8 - j * 2.2), mul(fl, k * 0.5 * j)), P = (t: number): V3 => sum(a0, mul(ff, -long * t), mul(fu, (1.6 - 1.4 * j) * t * 1.6 + Math.sin(t * 5 + (loose.gust + j * 0.3) * Math.PI * 2) * 1.5 * t), mul(fl, k * t * (1.2 + j * 0.7)));
      b.loft(`flown${k}${j}`, hair, along([{ p: P(0), x: 1.5, y: 1.1 }, { p: P(0.35), x: 2.0, y: 1.3 }, { p: P(0.7), x: 1.5, y: 1.0 }, { p: P(1), x: 0.3, y: 0.3 }], fu, 4), { cap: [true, true] });
    }
    tailsAt.push({ id: k < 0 ? 'm-braid-a' : 'm-braid-b', p: add(p1, [0, 0, -0.6]) });
  }

  // ---- HER HAT: a broad flat brim, the band of light, a tall cone in three bands of light, its tip bent over backward ----
  {
    // (its brim laid back by the storm; crooked, it leans to one side, over one ear)
    const U0 = tippedFrom(st, fu, BRIM_TIP), U = more.loose ? norm(about(about(U0, ff, loose.crook), fl, loose.cock - blow * 15 - blow * 3 * gustAt(0.6))) : U0, Fh = norm(sub(ff, mul(U, dot(ff, U))), ff), Lh = cross(U, Fh), aslant = Math.sin(loose.crook * D);
    const C0 = sum(HC, mul(fu, R[2] * 1.08 - Math.abs(aslant) * 0.6), mul(fl, -aslant * 2.4)), wide = MU_BRIM * B.tall + 1.1;
    const nod = more.loose ? sum(loose.tip, mul(Lh, Math.sin(wind * Math.PI * 2) * 0.4 + blow * 1.6 * gustAt(0.8)), mul(Fh, -gale * 1.6 * (1 - blow) - blow * 7.5), mul(U, -blow * (2.4 + 1.4 * gustAt(0.35)))) : sum(mul(lag, 0.5), mul(Lh, Math.sin(wind * Math.PI * 2) * 0.4), mul(Fh, -gale * 2.2)), base = add(C0, mul(U, 0.4));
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
    // (the storm folds its front up, and it flaps)
    const br = (r: number, dz: number, droop: number): V3[] => Array.from({ length: 16 }, (_, j): V3 => { const a = ((j + 0.5) / 16) * Math.PI * 2, flap = blow * (droop ? 1 : 0) * (2.6 * Math.max(0, Math.cos(a)) ** 2 + 0.8 * gustAt(j / 6)); return sum(C0, mul(add(mul(Fh, Math.cos(a)), mul(Lh, Math.sin(a))), r), mul(U, dz - droop * Math.abs(Math.sin(a)) + flap)); });
    b.loft('brim', brimS, [br(R[0] * 0.9, 0.5, 0), br(wide - 0.2, 0.35, 0.7), br(wide, -0.3, 0.8), br(R[0] * 0.9, -0.5, 0)]);
    b.loft('band', glow, [0.3, 1.75].map((h) => ring(add(C0, mul(U, h)), mul(Fh, R[1] * 1.42 + 1.1 - 0.2 * h), mul(Lh, R[1] * 1.42 + 1.1 - 0.2 * h), 12)));
    b.loft('hat', felt, along(KS.map((k) => { const r = Math.max(0.4, R[1] * 1.42 * (1 - k) ** 0.8 + 0.42) * 1.05; return { p: at(k), x: r, y: r }; }), Fh, 12), { cap: [true, true] });
  }

  // ---- HER STAFF: one pole of indigo wood, lit on one side; a crescent of steel; the long cut stone between its horns, the brightest thing on her ----
  const held = around.staff === undefined ? PLAIN_STAFF : around.staff, side3 = norm(cross(p3, eye), s.across), out3 = norm(cross(p3, side3)), bar = add(staffTip, mul(p3, -5.4)), gem3 = add(staffTip, mul(p3, 1.2)), burn = Math.max(1 + q.draw, gale > 0.6 ? 3 : 1), hot = Math.min(2, burn - 1);
  const over3 = mul(side3, dot(side3, sum([0, 0, 0.87], mul(toEye, -0.5), mul(toRight, -0.3))) < 0 ? -1 : 1), sunward = norm(sum(mul(toRight, -0.6), mul(toEye, 0.42), [0, 0, 0.68]));
  /** A pole: one side of it lit, one dark. */
  const pole = (m: number, from: V3, to: V3, r0: number, r1: number): void => b.loft('staff', m, along([{ p: from, x: r0, y: r0 }, { p: to, x: r1, y: r1 }], over3, 4), { cap: [true, true], dk: (_, j) => (j === 0 || j === 3 ? 0.25 : -0.4) });
  /** The three brightest of a stone's six sides: white, cyan, deep. */
  const cutOf = (rows: readonly (readonly V3[])[], c: V3): void => {
    const sides = facet.map((_, j) => { const k = (j + 1) % 6, n0 = norm(cross(sub(rows[2][k], rows[1][j]), sub(rows[2][j], rows[1][k]))), n = dot(n0, sub(mid(rows[1][j], rows[1][k]), c)) < 0 ? mul(n0, -1) : n0; return { j, seen: dot(n, eye) > 0.12, sun: dot(n, sunward) }; });
    sides.filter((v) => v.seen).sort((v, w) => w.sun - v.sun).forEach((v, n) => { facet[v.j] = (dead > 0.5 ? [3, 2, 1] : dead ? [4, 3, 1] : [5, 3, 1])[Math.min(2, n)]; });
  };
  if (held === PLAIN_STAFF) {
    pole(wood, staffFoot, bar, 0.95, 1.15);
    for (const k of [1, -1]) b.loft('horns', steel, along([0, 0.4, 0.75, 1].map((t) => { const a = t * 1.3, r = 1.1 - 0.8 * t; return { p: sum(bar, mul(side3, k * 3.4 * Math.sin(a)), mul(p3, 3.4 * (1 - Math.cos(a)) * 1.35)), x: r, y: r }; }), out3, 4), { cap: [true, true] });
    b.loft('horns', steel, along([{ p: add(bar, mul(p3, -1.5)), x: 1.4, y: 1.4 }, { p: add(bar, mul(p3, 1.2)), x: 1.6, y: 1.6 }], side3, 6), { cap: [true, true] });
    const S3 = 2 / Math.sqrt(3), half = (2.7 + 0.4 * hot) / S3, long = (14.5 + 1.2 * hot) / S3;
    const cut = along([{ p: add(gem3, mul(p3, -long * 0.36)), x: 0.3, y: 0.3 }, { p: add(gem3, mul(p3, -long * 0.14)), x: half, y: half }, { p: add(gem3, mul(p3, long * 0.16)), x: half * 1.05, y: half * 1.05 }, { p: add(gem3, mul(p3, long * 0.42)), x: half * 0.5, y: half * 0.5 }, { p: add(gem3, mul(p3, long * 0.74)), x: 0.42, y: 0.42 }], side3, 6, 30);
    cutOf(cut, add(gem3, mul(p3, -long * 0.14)));
    b.loft('gem', gem, cut, { cap: [true, true] });
    // (its glint: one white edge, where two of its sides meet toward the light)
    const g = squareTo(sunward, p3), w = mul(norm(cross(p3, g)), 0.95), G = (h: number, r: number): V3 => sum(gem3, mul(p3, h * long), mul(g, r));
    b.quad('gem', white, add(G(-0.06, half * 1.02), w), sub(G(-0.06, half * 1.02), w), sub(G(0.3, half * 0.86), w), add(G(0.3, half * 0.86), w), 0, white);
  }

  // ---- ONE OF HER OTHER STAFFS: the very solids art/staff_skins.ts lays, each run of them one smooth piece, in this paint; its stone cut or round ----
  const staffAt: StaffAt = { s, q, p3, side3, foot: staffFoot, tip3: staffTip, bar, eye, burn, gale, around };
  let stone3 = gem3, size = 0;
  if (held && held !== PLAIN_STAFF) {
    const of = MADE_OF[held.id], sc = new Sculpt(), black = { ramp: ['#000000', '#000000', '#000000', '#000000', '#000000'] as const }, look = { gain: 1.5, lift: 0.04, steps: [2, 2, 3, 3, 4, 5, 5], least: 2, whole: 5, bold: 1.6, seam: 0.5, takes: 0 } as const;
    held.sculpt(sc, staffAt, { wood: sc.mat(black), silver: sc.mat(black) });
    const mats = of.mats.map((ramp) => b.stuff({ ramp, ...look })), wrap = of.wrap === of.mats[0] ? mats[0] : b.stuff({ ramp: of.wrap, ...look, steps: [2, 2, 2, 3, 3, 4, 4] });
    let run: { m: number; pts: V3[]; r: number[] } | null = null;
    const lay = (): void => { if (run) b.loft('staffhead', run.m, along(run.pts.map((p, i) => ({ p, x: run!.r[i], y: run!.r[i] })), out3, 5), { cap: [true, true] }); run = null; };
    for (const p of sc.prims) {
      if (p.mat < 2) continue;
      const m = mats[p.mat - 2], r = run as { m: number; pts: V3[]; r: number[] } | null;
      if (p.k === 'cone' && p.piece === 'staffhead' && r && r.m === m && len(sub(r.pts[r.pts.length - 1], p.a)) < 0.01) { r.pts.push(p.b); r.r.push(p.rb); continue; }
      lay();
      if (p.k === 'cone' && p.tag === 'wrap') pole(wrap, p.a, p.b, p.ra + 0.15, p.ra + 0.15);
      else if (p.k === 'cone' && p.piece === 'staff') pole(m, p.a, p.b, p.ra, p.rb);
      else if (p.k === 'cone' && p.tag === 'icicle') b.loft('staffhead', m, along([{ p: p.a, x: p.ra * 0.8, y: p.ra * 0.8 }, { p: lerp3(p.a, p.b, 0.3), x: p.ra * 1.05, y: p.ra * 1.05 }, { p: p.b, x: p.rb, y: p.rb }], over3, 4), { cap: [true, true], dk: (_, j) => (j === 0 || j === 3 ? 0.2 : -0.35) });
      else if (p.k === 'cone' && p.piece === 'staffhead' && p.tag !== 'rime') run = { m, pts: [p.a, p.b], r: [Math.max(0.75, p.ra), Math.max(0.6, p.rb)] };
      else if (p.k === 'cone') b.loft('staffhead', m, along([{ p: p.a, x: p.ra, y: p.ra }, { p: p.b, x: p.rb, y: p.rb }], side3, 6), { cap: [true, true] });
      else if (p.k === 'ell') b.ball(p.tag === 'knot' ? 'staff' : 'staffhead', m, p.c, p.axes[0], p.axes[1], p.axes[2]);
    }
    lay();
    if (held.id === 'crook') {
      // (hung from the knob at the hook's end, the last of its solids)
      const end = (sc.prims[sc.prims.length - 1] as { c: V3 }).c, up: V3 = [0, 0, 1];
      stone3 = add(end, [0, 0, -3.6]);
      size = 2.6 + 0.45 * hot;
      const g = (size * Math.sqrt(3)) / 2, cut = [[-1.45, 0.15], [-0.25, 1.1], [0.35, 1.1], [1.3, 0.15]].map(([h, w]) => ring(add(stone3, mul(up, h * g)), mul(toRight, w * g), mul(toEye, w * g), 6, undefined, 30));
      b.loft('chain', mats[0], along([{ p: end, x: 0.45, y: 0.45 }, { p: add(stone3, mul(up, g)), x: 0.45, y: 0.45 }], out3, 4));
      cutOf(cut, stone3);
      b.loft('gem', gem, cut, { cap: [true, true] });
    } else if (held.id === 'ebb' || held.id === 'resonance') {
      stone3 = add(staffTip, mul(p3, held.id === 'ebb' ? -0.8 : -1.4));
      size = (held.id === 'ebb' ? 2.6 : 2.0) + 0.45 * hot;
      // (a pearl: white where the light is, cyan round it, deep on its dark side)
      const r = size * 0.98, up = norm(cross(eye, toRight)), pearl: number = b.stuff({ ramp: outer(GEM, GEM_OUT), takes: 0, glows: true, bold: 1.6, whole: 3, paint: (_u, _v, _t, p) => { const d = mul(sub(p, stone3), 1 / r), k = dot(d, sunward); return [pearl, k > 0.62 ? 6 : k > 0.1 ? 4 : k > -0.45 ? 3 : 1]; } });
      b.ball('gem', pearl, stone3, mul(toRight, r), mul(eye, r), mul(up[2] < 0 ? mul(up, -1) : up, r), 7, 12);
    } else if (held.id === 'rod') stone3 = add(staffTip, mul(p3, 0.8));
  }

  // ---- THE ORB she drags out of the staff's stone: a splintered stone of light in her left hand, six great sides, five shards going round it; and what still ties it to the staff: three threads that sag and thin ----
  if (loose.orb > 0.05) {
    const [ex, wr] = [s.elbowL, s.handL], way = norm(sub(wr, ex)), k = loose.orb, r = 1.6 + 5.6 * k, c = add(wr, mul(way, r * 0.75 + 1.2)), a2 = squareTo(cu, way), a3 = norm(cross(way, a2)), spinA = loose.gust * 1.7;
    const rows = [[-0.95, 0.12], [-0.4, 0.86], [0.35, 0.95], [0.98, 0.1]].map(([h, w]) => Array.from({ length: 6 }, (_, n): V3 => { const a = ((n + 0.25 * Math.sin(n * 2.1)) / 6) * Math.PI * 2 + spinA; return sum(c, mul(way, h * r), mul(add(mul(a2, Math.cos(a)), mul(a3, Math.sin(a))), w * r * (1 + 0.12 * Math.sin(n * 2.9)))); }));
    // (each side of it one tone by how it stands to the light; the piece that faces it most is white)
    const orb = [1, 3, 4, 5, 6].map((tone) => { const m: number = b.stuff({ ramp: GEM, takes: 0, glows: true, whole: 4, paint: () => [m, tone] }); return m; });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) {
      const k2 = (j + 1) % 6, [A, Bb, Cc, Dd] = [rows[i][j], rows[i + 1][j], rows[i + 1][k2], rows[i][k2]], n0 = norm(cross(sub(Cc, A), sub(Dd, Bb))), n = dot(n0, sub(mid(A, Cc), c)) < 0 ? mul(n0, -1) : n0, sun = dot(n, sunward);
      b.quad('orb', orb[sun > 0.8 ? 4 : sun > 0.45 ? 3 : sun > 0 ? 2 : sun > -0.5 ? 1 : 0], A, Bb, Cc, Dd);
    }
    for (let j = 0; j < 5; j++) {
      const a = j * 1.257 + spinA * 1.6, tilt = Math.sin(j * 2.4) * 0.7, R2 = r * (1.5 + 0.2 * (j % 2)), on = (g: number): V3 => sum(c, mul(add(mul(a2, Math.cos(g)), mul(a3, Math.sin(g))), R2 * Math.cos(tilt)), mul(way, R2 * Math.sin(tilt)));
      b.loft(`shard${j}`, glow, along([{ p: on(a), x: 0.2, y: 0.2 }, { p: on(a + 0.32), x: 1.0 * Math.min(1, k + 0.2), y: 1.0 * Math.min(1, k + 0.2) }, { p: on(a + 0.6), x: 0.2, y: 0.2 }], way, 4), { cap: [true, true] });
    }
    // (without a staff there is nothing for them to hang from)
    if (loose.pull > 0.04 && held) for (let j = 0; j < 3; j++) {
      const N2 = 9, sag = (j - 0.8) * 2.6 + 1.5 * Math.sin(j * 2 + spinA), wide = (0.35 + 0.6 * loose.pull) * (j === 1 ? 1.25 : 0.8);
      b.loft(`thread${j}`, glow, along(Array.from({ length: N2 }, (_, i) => { const t = i / (N2 - 1); return { p: sum(lerp3(stone3, c, t), [0, 0, -sag * 4 * t * (1 - t)], mul(side3, Math.sin(t * 7 + j * 1.9) * 0.9)), x: wide, y: wide }; }), side3, 4));
    }
  }

  // ---- what is only light, or held in her hand: the streak, the glint of her stone, the light, the book, the ring on the floor ----
  const lights: Light[] = [], [tx, ty] = st.at(gem3), [lx, ly] = st.at(stone3), heat = Math.max(0, burn - 1), [hx, hy] = st.at(s.handL);
  if (held) streak(st, around, staffTip, held.id === 'rod');
  if (loose.dim > 0.6) {
    // (no light left in it)
  } else if (held === PLAIN_STAFF) {
    const h0 = clamp((heat - 1.2) / 1.8), sm = h0 * h0 * (3 - 2 * h0);
    lights.push({ x: tx, y: ty, r: 24 + 24 * sm + 3 * hash(Math.round(tx), Math.round(ty), Math.round(heat * 40)), color: SPARK[3], a: 0.44 + 0.28 * sm });
  } else if (size > 0) lights.push({ x: lx, y: ly, r: 16 + Math.min(2, heat) * 6, color: SPARK[3], a: 0.34 + Math.min(2, heat) * 0.18 });
  else if (held?.id === 'rod') {
    // (THE ROD'S HONEST FIRE, as tall and as wide as today's (art/staff_skins.ts ROD_STAFF): one tongue in three clean tones over a bed of coals, leaning as it burns)
    const at = add(staffTip, mul(p3, -2.2)), [cx, cy] = st.at(at), fire = st.part(st.near(at) + 0.8), ph = (wind * 7) % 1, tall = (7 + 2.2 * Math.min(2.4, heat) + 1.2 * Math.sin(ph * Math.PI * 2)) * (1 - 0.8 * dead), wide = 2.8 + 0.5 * Math.min(2.4, heat), c7 = ['#ff8a2a', '#ffc24a', '#fff0a0'];
    if (dead < 1) {
      for (let dx = -3; dx <= 3; dx++) for (let dy = -1; dy <= 1; dy++) if (Math.abs(dx) + Math.abs(dy) * 2 <= 4) fire.put(Math.round(cx + dx - 0.5), Math.round(cy + dy - 0.5), dy > 0 || dx > 1 ? '#c8501c' : '#ff8a2a', fire.near);
      for (let fy = 0; fy <= Math.ceil(tall); fy++) {
        const k = fy / tall, half = wide * Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI) ** 0.8 * (1 - k * 0.45), sway = 0.9 * Math.sin(k * 5 + ph * Math.PI * 2) * k;
        if (k <= 1) for (let fx = -Math.ceil(half); fx <= Math.ceil(half); fx++) { const d = Math.abs(fx - sway); if (d <= half) fire.put(Math.round(cx + fx - 0.5), Math.round(cy - 1 - fy - 0.5), c7[d < half * (heat > 1.6 ? 0.6 : 0.4) && k < 0.6 ? 2 : d < half * 0.75 ? 1 : 0], fire.near); }
      }
      lights.push({ x: cx, y: cy - tall * 0.45, r: 18 + Math.min(2, heat) * 6, color: '#ffc24a', a: (0.32 + Math.min(2, heat) * 0.16) * (1 - dead) });
    }
  }
  // (only as she casts: while she stands her stone burns without it, so that a move begins and ends in her stand)
  const flare = clamp((burn - 3.15) / 0.85);
  if ((held === PLAIN_STAFF || size > 0) && flare > 0 && gone < 0.25) {
    // (a glint off the stone: blades of light from its own edge, along it and, when it burns hot, across it; each white at its root and cyan at its point)
    const rays = Math.round((size > 0 ? 2 : 3) + (size > 0 ? 2 : 3) * flare), [gx, gy] = size > 0 ? [0, -1] : st.seen(p3), gl = Math.hypot(gx, gy), e: [number, number] = gl > 0.4 ? [gx / gl, gy / gl] : [0, -1];
    const edgeAt = size > 0 ? size + 1.5 : 10 * Math.max(0.35, (gl * Math.sqrt(3)) / 2), sideAt = size > 0 ? size + 1 : 3.5;
    for (const [dx, dy, away] of [[e[0], e[1], edgeAt], ...(flare > 0.3 ? [[-e[1], e[0], sideAt], [e[1], -e[0], sideAt]] : [])]) for (let i = 0; i <= rays * 2; i++) {
      const k = i / (rays * 2), x = lx + dx * (away + i / 2), y = ly + dy * (away + i / 2), c = k < 0.55 ? '#ffffff' : SPARK[3], w = k < 0.4 ? 1 : 0;
      for (let v = 0; v <= w; v++) st.over.set(Math.floor(x + (Math.abs(dy) > Math.abs(dx) ? v : 0)), Math.floor(y + (Math.abs(dy) > Math.abs(dx) ? 0 : v)), c);
    }
    // (Resonance's pulse as she casts hard: a ring of light out from the orb)
    if (held?.id === 'resonance' && flare > 0.5) { const rr = size + 5; for (let i = 0; i < rr * 8; i++) { const a = (i / (rr * 8)) * Math.PI * 2, x = lx - 0.5 + Math.cos(a) * rr, y = ly - 0.5 + Math.sin(a) * rr * 0.85; for (const [vx, vy] of [[0, 0], [1, 0], [0, 1]]) st.over.set(Math.round(x + vx), Math.round(y + vy), SPARK[3]); } }
  }
  /** A round light: white at its heart, pale, cyan at its edge. */
  const ball = (x: number, y: number, r: number): void => { for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) { const d = Math.hypot(dx, dy); if (d <= r) st.over.set(Math.round(x + dx), Math.round(y + dy), d < r * 0.45 ? '#ffffff' : d < r * 0.8 ? SPARK[3] : SPARK[2]); } };
  if (q.prop === 1 && q.pt > 0 && q.pt < 1) conjured(st.over, hx, hy, q.pt, ball, lights);
  if (q.prop === 2) {
    const layer = st.part(st.near(s.handL) + 2.5);
    if (s.handL[2] < s.waist[2] + 2) shutBook(layer, Math.round(hx), Math.round(hy - 1));
    else openBook(layer, Math.round(hx + 1), Math.round(hy - 2), q.pt > 0.12 && q.pt < 0.88 ? ((q.pt - 0.12) / 0.76) % 1 : 0), lights.push({ x: Math.round(hx + 1), y: Math.round(hy - 2) - 3, r: 8, color: CYAN[3], a: 0.22 });
  }
  if (q.prop === 5 && q.pt > 0.02) {
    const k = Math.min(1, q.pt), r = 4.5 + (1 - k) * 15, n = Math.round(r * 10), mid0 = staffFoot;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, [x, y] = st.at([mid0[0] + Math.cos(a) * r, mid0[1] + Math.sin(a) * r, 0]); for (const [vx, vy] of [[0, 0], [1, 0], [0, 1]]) st.over.set(Math.round(x + vx), Math.round(y + vy), k > 0.5 ? '#ffffff' : SPARK[3]); }
    const [fx, fy] = st.at([mid0[0], mid0[1], 0]);
    lights.push({ x: fx, y: fy, r: 12 + (1 - k) * 8, color: SPARK[3], a: 0.55 * k });
  }
  if (q.prop === 6) { ball(hx, hy - 1, 2.2 + 1.6 * clamp(q.pt)); lights.push({ x: hx, y: hy - 1, r: 11 + 7 * q.pt, color: SPARK[3], a: 0.5 + 0.25 * q.pt }); }

  // (her robe lies over her knees, however far a bent leg would come through its great planes)
  b.covers.push({ cloth: /^skirt$/, under: /^(leg|boot|cuff|foot)[LR]$/, by: 9 });
  // (and in her moves her cape over her arms; her stand is left as it is)
  if (around.amid) b.covers.push({ cloth: /^(cape|roll)$/, under: /^(arm|fore)[LR]$/, by: 1.5 });
  if (asked === 'solid') return b as never;
  // (THE BLACK LINE round her and where one form ends before another, as the other ten have it: the owner's pick of the 26th of December, shown all twelve both ways,
  // “Yeah A for the lining”: heroes have it, nothing else does. `deepSeams` true: without it, as it was for a day.)
  b.deepSeams = false;
  b.amid = around.amid ?? null;
  b.amidWeights = around.weights ?? null;
  b.worn = around.worn ?? null;
  for (const [name, parts] of KEEPS) b.keeps.push({ name, parts, shift: around.shifts?.get(name) ?? 0 });
  if (asked === 'told') { b.told = new Map(); paint7(b, st, parts, room.w, room.h, rim); return { solid: b, told: b.told } as never; }
  b.tells = asked === 'places';
  const drawn = paint7(b, st, parts, room.w, room.h, rim);
  const tails: TailRoot[] = tailsAt.map((t) => { const [x, y] = st.at(t.p); return { id: t.id, x, y, over: st.near(t.p) > st.near(s.ribs) + 0.8, blast: gale > 0.02 ? gale * 1.4 : 0 }; });
  return { px: drawn.px, lights, tails, charge: { x: more.loose ? lx : tx, y: more.loose ? ly : ty, heat: loose.dim > 0.6 ? 0 : heat }, drawn: { ...drawn, st: raw }, sc: new Sculpt(), s, spin, ax, ay, staffMats: [wood, steel], seen: { hemZ, cuffZ }, legMats: { hose, robe, boot }, stone: stone3 };
}

/** HER NEW MOVES IN THIS PAINT: what art/mage_moves_anew_paint.ts `paintMageMoves` takes, and what it gives. */
export function paintMageMovesCalm(s: Skeleton, q: Posed, side: MuSide, B: Build, loose: Loose, canvas: MageMore['canvas'], around: MuAround = {}, rim: string | null = WU_RIM): MmFrame & { piece: Int32Array; names: readonly string[] } {
  const f = paintMageCalm(s, q, side, B, around, rim, { loose, canvas }), { st } = f.drawn, view = turnedStage(st, WU_SPIN[side].spin), p3 = s.point;
  const seen3 = (p: V3): V3 => { const [x, y] = view.at(p); return [x - canvas.ax, y - canvas.ay, view.near(p) - view.near([0, 0, 0])]; };
  return { px: f.px, lights: f.lights, tails: f.tails!, ax: canvas.ax, ay: canvas.ay, head: seen3(f.stone), foot: seen3(add(s.handR, mul(p3, loose.slide - STAFF_DOWN))), palm: seen3(s.handL), charge: f.charge!, z: f.drawn.z, stuff: f.drawn.stuff, ...(f.drawn as unknown as Pick<Drawn7, 'piece' | 'names'>) };
}
