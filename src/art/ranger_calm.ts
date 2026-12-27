// THE RANGER IN THE PAINT OF THE OTHER TEN, behind a switch that is OFF (`RANGER_CALM`; it needs `RANGER_ANEW` on as well). HE is not touched: the same scout in the same things (art/ranger_anew.ts), on
// his own bones, in his own pose, of his own size. Only the brush is another: large flat pieces under the one hard light, each stuff in three to five clear tones, a dark line only where one form lies over
// another. It takes what paintRangerAnew takes and gives what that gives.
//   WHAT IS LARGE NOW: his tunic ends in seven leaves, each folded once down its middle; its body, its short caps and his lime sleeves are three things apart; his cloak falls in six long planes, each of one
//   tone from the shoulder to the hem, light at its one side and dark at its other; a boot is a shaft, a cuff and a foot; his bow one clean limb up and one down. His face is DRAWN, dot by dot, for each side it is seen from (`FACES`).
//   HIS FEATHER hangs from his cap by engine/tails.ts (scripts/tails.gd in the game) and has its calm paint there: `FEATHER.calm`, to be switched on with this one.
//   LEFT OUT, as at his size they were only dots: the lacing of the tunic, the straps of his bracers, the thread over the cloak's hem, the cords round the bow's limbs, the seam of the boots, the pouch at his belt.
//   HIS MOVES are in it too: what his release leaves (string and arrow of the picture before), the snare, the horn, the squirrel, the light on the Power Draw's arrow (`calmBlaze`), and his six other bows
//   (art/bow_skins.ts: their own solids in this paint). What is only light is painted as he is: few clean tones, no lone dots.
import type { Light } from '../engine/px';
import type { TailRoot } from '../engine/tails';
import { Sculpt } from '../dev/sculpt';
import type { Prim } from '../dev/sculpt';
import { told } from './anew_told';
import { SQ_BUNCH, SQ_FLICK, SQ_RUN, SQ_SIT, squirrel } from './hero_ranger';
import { squirrelOn } from './hero3_ranger';
import { BROWN, CYAN } from './kit';
import { ARROW_LONG, BOW_BRACE, BOW_HALF, WILD } from './moves3';
import { PLAIN_BOW } from './ranger_up';
import type { BowAt, RuAround, RuFrame, RuSide } from './ranger_up';
import { RU_MOVES, ruOnBack } from './ranger_up_moves';
import { CANVAS3, girdle, mid, stage } from './skin';
import type { Sheet, Stage } from './skin';
import { add, bonesAt, cross, dot, heading, len, lerp3, mul, norm, solve, sub, trunkOf } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { WU_RIM, WU_SPIN, turnedStage } from './warrior_up';
import { Solid7, along, meanOf, paint7, ramp7, ring } from './anew_solid';
import type { RGB, Stuff, Told } from './anew_solid';

/** THE SWITCH: off. */
export const RANGER_CALM = { on: false };

// ---- HIS STUFFS: his own colours (art/ranger_anew.ts), seven tones each; which of them are used, and where one ends, is in `steps` ----
/** THE ONE DARK of every line in him, and of his outline: a line that runs over two stuffs stays one line. */
const INK = '#120f2c';
const WOOL = ramp7(INK, '#143a4a', '#185a44', '#258242', '#50aa46', '#94d05a', '#e2f3a0');
const SLEEVE = ramp7(INK, '#19405a', '#1f6a50', '#3a9a4e', '#79c856', '#c6ea74', '#e8f79c');
const FELT = ramp7(INK, '#152f60', '#0f5078', '#127c90', '#26a6a6', '#5cd0bc', '#c4f2d4');
const CLOAK = ramp7(INK, '#162a58', '#134c74', '#18768a', '#36a4a4', '#7cd0b8', '#d2f2d0');
const LINING = ramp7(INK, '#1a2658', '#173662', '#1a4e72', '#246c84', '#3f8c92', '#7cc0b0');
const LEATHER = ramp7(INK, '#331b4c', '#43204a', '#5f2c54', '#7e4060', '#9a586a', '#cc8a80');
const CUFF = ramp7(INK, '#412146', '#683650', '#92525a', '#b87866', '#dcaa82', '#fae0b2');
const GLOVE = ramp7(INK, '#321a48', '#3c1c44', '#57284c', '#763c54', '#a05c62', '#dca084');
const HOSE = ramp7(INK, '#23225a', '#2a2868', '#3e3c86', '#5856a2', '#8480c0', '#c4bce0');
const PINKS = ramp7(INK, '#640e56', '#a01a66', '#d6307a', '#f25a88', '#ff8c98', '#ffb6ac');
const HAIR = ramp7(INK, '#361c38', '#4a2430', '#6c382c', '#925432', '#bc7e46', '#eab878');
const FACE = ramp7(INK, '#5c3462', '#945a70', '#c4857e', '#e8b092', '#fad6b0', '#fde2c0');
/** The two darkest woods of his other bows (the Long Shot's ebony, the Poacher's rough wood: art/bow_skins.ts): their shade no blacker than the deepest tone of his own stuffs. */
const NOT_BLACK: Readonly<Record<string, string>> = { '#1c141e': '#2c2231', '#30242e': '#3d2e3a', '#2c1e14': '#35241a' };
const BOWWOOD = ramp7(INK, '#221d62', '#342d8c', '#4a42b0', '#6a62d0', '#8e86ea', '#bab2fa');
const VANE = ramp7(INK, '#0c6a80', '#1494ac', '#22d0e0', '#6ce8ee', '#b8fff8', '#dcfffa');
const INK7 = ramp7(...Array.from({ length: 7 }, () => INK));
/** What glows on him when his light has gone out. */
const VANE_OUT = ramp7(INK, '#242c50', '#333c62', '#454f76', '#5a658a', '#74809f', '#8e9ab4');

const D = Math.PI / 180;
const HEAD_K = 1.1, HEAD_UP = 0.6, CAP_TIP = 16, CAP_COCK = 12, CAP_UP = 0.66;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const squareTo = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const floor = (p: V3, z = 0): V3 => (p[2] < z ? [p[0], p[1], z] : p);
const bez = (a: V3, c: V3, b: V3, k: number): V3 => add(add(mul(a, (1 - k) * (1 - k)), mul(c, 2 * k * (1 - k))), mul(b, k * k));

/**
 * HIS FACE, by how far round he is turned from who looks on (degrees). 1 to 6: his skin's tones (2: the cap's shade over his brow); K: the dark of an eye; w: the light in it; B b h: his hair, his brows and
 * his moustache, brown, in three tones. A dot is laid only where his face is seen (`Solid7.dot`): what stands before it hides it, and his outline stays the solid's.
 */
export const FACES: Record<string, { x: number; y: number; rows: string[] }> = {
  '-45': { x: -7, y: -3, rows: ['BBb.22222', 'Bb5bbb5bb', 'Bb55wK5K3', 'Bb5555643', '.b4545664', '.44hhhhb.', '.4hhhhhb.', '..h4554b.', '...4544..'] },
  '0': { x: -5, y: -5, rows: ['bb', 'bb', '222222222', '5bbb5bbb3', '4wK555Kw3', '.55565443', '.55466443', '.4hhhhhb3', '.hhhhhhhb', '.h45554b.', '..45554..', '...444...'] },
  '45': { x: -3, y: -3, rows: ['.222....', '.bb5bbb.', '.5K5Kw54bBBB', '.5655554b43B', '.6655554b54B', '.hhhhh54b43.', '.hhhhhh43...', '..4554h3', '..45543.', '...443..'] },
  '90': { x: -2, y: -2, rows: ['..2....', '..5bb..', '..5Kw54', '.655554', '.645554', '..hhh54', '..hhhh4', '..55h54', '..5554.'] },
  '-90': { x: -3, y: -2, rows: ['..22...', '4bbb...', '4wK4...', '44445..', '44443..', '4hhhb..', '4hhhh..', '34h44..', '.3444..'] },
};

/** THE SAME, HIS HEAD THROWN BACK to shoot at the sky (the Volley; from 28 degrees on): by how far round he is turned, the nearest of these. His moustache is seen from below, his eyes lie under the cap's edge, his chin stands out before his neck. */
export const RAISED: readonly { turn: number; x: number; y: number; rows: string[] }[] = [
  { turn: -82, x: -3, y: -1, rows: ['22......', '2bb556..', '..bK5h..', '..555hh.', '..455hh4', '..445bh.', '....454.', '..334.3.', '..33....'] },
  { turn: -61, x: -5, y: -3, rows: ['2222......', '.2b5K.....', '.bbb556...', '.55wK5664.', '.555554hh.', '.55554hhh.', '.4555hhh44', '.4455hb554', '....444543', '.....3343.', '....3333..'] },
  { turn: -33, x: -5, y: -4, rows: ['..222.....', '.555bb....', '5bbb555...', '555555K4..', '55wK5664..', 'b55555643.', 'b5555hhhh3', 'b45hhhhhb.', '.45hhb554.', '..4555653.', '..3445543.', '...33443..', '....333...'] },
  { turn: 8, x: -4, y: -4, rows: ['...22222..', '..bb55bb..', '.55555543.', '.wK555Kw3.', '5555664433', '5555444433', '45hhhhhh3.', '.hhhhhhb3.', '.hh555bh..', '.4566543..', '..45543...', '..33333...', '..333.....'] },
  { turn: 44, x: -4, y: -3, rows: ['......222.', '....bb5552', '...5K5bbb4', '..66555554', '..6655Kw54', '.hh4555554', 'hhhh555544', '4hhhhh5544', '554bhh5444', '4555444433', '.33444433.', '...3333...'] },
  { turn: 69, x: -5, y: -2, rows: ['......5b22', '.....5Kb52', '..66555bb5', '...455Kwb5', '..hh555555', '.4hhh55555', '554hhh555.', '.554bb55..', '.4444.....', '..333.....'] },
  { turn: 90, x: -3, y: -1, rows: ['..5.b22', '..Kwb52', '.h5555.', 'hh555..', '4hh55..', '45.....', '.54....', '.44....', '.3.....'] },
];

/** Filled, dot by dot, between two lines that begin and end together: `pts` its one edge and then the other, back again. */
function fill(on: Sheet, pts: readonly (readonly [number, number])[], c: string, z: number): void {
  const ys = pts.map((p) => p[1]), y0 = Math.ceil(Math.min(...ys) - 0.5), y1 = Math.floor(Math.max(...ys) - 0.5);
  for (let y = y0; y <= y1; y++) {
    const xs: number[] = [];
    pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length], v = y + 0.5; if ((ay <= v) !== (by <= v)) xs.push(ax + ((v - ay) / (by - ay)) * (bx - ax)); });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) on.put(x, y, c, z);
  }
}
/**
 * THE LIGHT ON THE POWER DRAW'S ARROW (as long at each of the three steps as art/ranger_moves_anew.ts `blaze` has it): one flame lying along the shaft and out past the head, cyan, pale in it, white at its
 * heart; two tongues of it beside the head from the second step on, none of them more than two dots outside today's. It licks from picture to picture; never a line, never a star.
 */
export function calmBlaze(st: Stage, at: BowAt, n: number): void {
  const s = at.s, long = ARROW_LONG * at.B.tall, a = add(s.handR, mul(at.p3, long)), [x1, y1] = st.at(a), [x0, y0] = st.at(s.handR), L = Math.hypot(x1 - x0, y1 - y0), f = Math.round(at.t * 30), on = st.part(st.near(a) + 1.9), z = on.near;
  // (seen end on it is a round light before the bow)
  const k = Math.min(1, L / long), ux = L > 1 ? (x1 - x0) / L : 1, uy = L > 1 ? (y1 - y0) / L : 0, P = (u: number, v: number): [number, number] => [x1 + ux * u * k - uy * v, y1 + uy * u * k + ux * v], lick = (i: number): number => Math.sin(f * 1.9 + i * 2.1);
  const back = 5 + 3 * n, past = [3, 7, 12][n], wide = [2.0, 2.6, 3.1][n];
  const flame = (from: number, to: number, w: number, bend: number, off = 0): [number, number][] => [P(-from, off), P(-from * 0.35, off + w), P(to * 0.3, off * 0.8 + w * 0.8), P(to, off * 1.5 + bend), P(to * 0.3, off * 0.8 - w * 0.8), P(-from * 0.35, off - w)];
  if (n > 0) for (const g of [1, -1]) fill(on, flame(back * 0.5, past * (0.62 + 0.14 * lick(g)), 1.1, g * 0.2, g * wide * 0.68), CYAN[2], z);
  fill(on, flame(back, past * (1 + 0.1 * lick(0)), wide, 0.8 * lick(3)), CYAN[2], z);
  fill(on, flame(back * 0.8, past * 0.72, wide * 0.68, 0.5 * lick(3)), CYAN[3], z + 0.01);
  if (n > 0) fill(on, flame(back * 0.5, past * 0.45, wide * 0.4, 0), '#ffffff', z + 0.02);
}

/** WHAT KEEPS ITS TONE in every move: his parts that are of one stuff, each as light as it is while he stands. */
const KEEPS: readonly (readonly [string, RegExp])[] = [['sleeveL', /^(arm|fore)L$/], ['sleeveR', /^(arm|fore)R$/], ['skirt', /^leaf/], ['tunic', /^(trunk|cap[LR])$/], ['cloak', /^(cloak|hood|hoodpoint)$/], ['legL', /^legL$/], ['legR', /^legR$/], ['bootL', /^(boot|foot)L$/], ['bootR', /^(boot|foot)R$/], ['braceL', /^braceL$/], ['braceR', /^braceR$/]];
/** HOW LIGHT THE SKIN IS IN A DRAWN FACE: its commonest tone in each map; and which map is the stand's own from a side. From that side the face keeps that tone, however he turns his head. */
const SKIN_OF: Record<string, number> = { '-45': 5, '0': 5, '45': 5, '90': 5, '-90': 4 }, HOME: Partial<Record<RuSide, string>> = { front: '-45', toward: '0', frontL: '45', sideL: '90', side: '-90' };
/** A tone of the skin out of a map, as light as the face is from that side. */
const skinTone = (ch: string, by: number): number => { const d = Number(ch); return d <= 2 || !by ? d : Math.max(3, Math.min(6, d + by)); };

/** What is asked for instead of a picture: his solid alone, how much light the dots of each of those parts have, or which place of his solid each dot of the picture shows. */
let asked: 'solid' | 'told' | 'places' | null = null;
function ask<T>(what: 'solid' | 'told' | 'places', paint: () => unknown): T { asked = what; try { return paint() as T; } finally { asked = null; } }
/** His solid, not painted: for the light of the pictures round it (`Solid7.amid`). */
export const rangerSolid = (s: Skeleton, q: Posed, side: RuSide, B: Build, around: RuAround): Solid7 => ask('solid', () => paintRangerCalm(s, q, side, B, around, null));
/** How much light he has, part by part (`Solid7.told`), and his solid. */
export const rangerTold = (s: Skeleton, q: Posed, side: RuSide, B: Build, around: RuAround): { solid: Solid7; told: ReadonlyMap<string, Told> } => ask('told', () => paintRangerCalm(s, q, side, B, around, null));
/** HIM AT A POSE, and which place of his solid each dot shows. */
export const rangerPlaces = (s: Skeleton, q: Posed, side: RuSide, B: Build, around: RuAround): RuFrame => ask('places', () => paintRangerCalm(s, q, side, B, around));
/** How light each of those parts is while he stands, seen from that side (`stand`: 0 the guard, 1 in town): the darkest and the lightest of twenty-four moments of the standing loop, and at least three (of 255) to either side of their middle. */
const RANGE = new Map<string, ReadonlyMap<string, readonly [number, number]>>();
export function rangerRange(side: RuSide, stand = 0): ReadonlyMap<string, readonly [number, number]> {
  let m = RANGE.get(`${side}${stand}`);
  if (!m) {
    const g = [RU_MOVES.rstand, RU_MOVES.rtown][stand], long = g.motion.keys[g.motion.keys.length - 1].at, all = new Map<string, { lo: number; hi: number; dots: number }>();
    for (let i = 0; i < 24; i++) {
      const t = (long * i) / 24, q = bonesAt(g.motion.keys, g.rest, t), { solid, told } = rangerTold(solve(g.build, q), q, side, g.build, { wind: (t / 1.2) % 1 });
      for (const [k, d] of told) { const v = meanOf(solid, d), a = all.get(k); all.set(k, a ? { lo: Math.min(a.lo, v), hi: Math.max(a.hi, v), dots: a.dots + d.length } : { lo: v, hi: v, dots: d.length }); }
    }
    m = new Map([...all].filter(([, a]) => a.dots >= 24 * 10).map(([k, a]) => [k, [Math.min(a.lo, (a.lo + a.hi) / 2 - 3), Math.max(a.hi, (a.lo + a.hi) / 2 + 3)]]));
    RANGE.set(`${side}${stand}`, m);
  }
  return m;
}

/** HIM AT A POSE, from one of his sides. */
export function paintRangerCalm(s: Skeleton, q: Posed, side: RuSide, B: Build, around: RuAround = {}, rim: string | null = WU_RIM): RuFrame {
  const { spin, camera: view, ax } = WU_SPIN[side];
  const raw = stage(view, ax, CANVAS3.ay, CANVAS3);
  const parts: Sheet[] = [], part0 = raw.part;
  raw.part = (where) => { const p = part0(where); parts.push(p); return p; };
  const st = turnedStage(raw, spin), eye = st.eye;
  const b = new Solid7();
  b.sun = 0.55;
  b.overOwn = true;
  b.dotsOwn = true;
  const [ribs, belly, pel] = trunkOf(B, s), dead = clamp(q.out), unlit = (r: readonly RGB[]): readonly RGB[] => (dead > 0 ? r.map((c, i) => c.map((v, j) => Math.round(v + (VANE_OUT[i][j] - v) * dead)) as unknown as RGB) : r);
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  const wind = around.wind ?? 0, from = around.past ?? around.prev ?? null;
  const lag: V3 = from ? mul(sub(s.pelvis, from.pelvis), -0.6) : [0, 0, 0], lagC: V3 = len(lag) > 6 ? mul(lag, 6 / len(lag)) : lag;
  const [aS, aE, aW] = B.armR, [lH, lK, lA] = B.legR;

  const cloth: Partial<Stuff> = { whole: 9, seam: 0.8, takes: 0 };
  const wool = b.stuff({ ramp: WOOL, gain: 1.35, lift: 0.05, steps: [1, 2, 2, 3, 3, 4, 5], ...cloth });
  const under = b.stuff({ ramp: WOOL, gain: 0.7, lift: -0.1, steps: [1, 1, 1, 2, 2, 2, 2], whole: 8, takes: 0 });
  const sleeve = b.stuff({ ramp: SLEEVE, gain: 1.35, lift: 0.1, steps: [2, 2, 2, 4, 4, 5, 5], whole: 8, seam: 0.6, takes: 0 });
  const cloak = b.stuff({ ramp: CLOAK, gain: 1.4, lift: 0.03, steps: [1, 1, 2, 3, 3, 4, 5], ...cloth });
  const lining = b.stuff({ ramp: LINING, gain: 0.9, lift: -0.06, steps: [1, 1, 1, 2, 2, 3, 3], whole: 9, takes: 0 });
  const boot = b.stuff({ ramp: LEATHER, gain: 1.35, lift: 0.05, steps: [2, 2, 2, 3, 3, 5, 5], whole: 7, seam: 0.7, takes: 0 });
  const leather = b.stuff({ ramp: LEATHER, gain: 1.3, lift: 0.04, steps: [2, 2, 2, 3, 3, 5, 5], whole: 6, seam: 0.6, takes: 0 });
  const cuff = b.stuff({ ramp: CUFF, gain: 1.3, lift: 0.0, steps: [2, 2, 2, 4, 4, 5, 5], whole: 5, seam: 0.5, takes: 0 });
  const glove = b.stuff({ ramp: GLOVE, gain: 1.3, lift: 0.04, steps: [2, 2, 2, 3, 3, 4, 4], whole: 5, seam: 0.5, takes: 0 });
  const hose = b.stuff({ ramp: HOSE, gain: 1.35, lift: 0.06, steps: [2, 2, 2, 2, 4, 5, 5], whole: 8, seam: 0.8, takes: 0 });
  const pink = b.stuff({ ramp: PINKS, gain: 1.2, lift: 0.06, steps: [2, 2, 2, 3, 4, 4, 4], whole: 5, seam: 0.5, takes: 0 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.2, lift: 0.04, steps: [1, 2, 2, 3, 3, 4, 4], whole: 4, takes: 0 });
  const skin = b.stuff({ ramp: FACE, gain: 0.95, lift: 0.18, steps: [3, 3, 3, 3, 4, 5, 5], least: 2, whole: 3, takes: 0 });
  const wood = b.stuff({ ramp: BOWWOOD, gain: 1.5, lift: 0.06, steps: [2, 2, 3, 3, 4, 5, 5], least: 2, whole: 5, bold: 1.6, takes: 0 });
  const vane = b.stuff({ ramp: unlit(VANE), gain: 1.1, lift: 0.08, steps: [2, 2, 2, 3, 3, 4, 4], whole: 4, seam: 0.5, takes: 0, bold: 1.3, glows: true });
  const ink = b.stuff({ ramp: INK7, takes: 0 }), brown = b.stuff({ ramp: HAIR, takes: 0 }), mark = b.stuff({ ramp: FACE, takes: 0 }), pale = b.stuff({ ramp: ramp7('#5a4a66', '#8a7a8c', '#b8aab0', '#dccfc8', '#f2e8dc', '#fff8ea', '#ffffff'), takes: 0 });
  let capTone: ((t: number, p: V3) => number) | null = null;
  const felt: number = b.stuff({ ramp: FELT, lift: 0.075, whole: 6, takes: 0, paint: (_u, _v, t, p) => (capTone ? [felt, capTone(t, p)] : 0) });

  // ---- HIS LEGS: dark hose, tall boots with one broad turned cuff ----
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, heel = L ? s.heelL : s.heelR, toe = L ? s.toeL : s.toeR;
    const fd = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), tf = squareTo(fd, td), ts = norm(cross(td, tf)), sf = squareTo(fd, sd), ss = norm(cross(sd, sf));
    const T = (t: number, r: number): V3[] => ring(lerp3(hip, knee, t), mul(tf, r), mul(ts, r), 6);
    const C = (t: number, r: number, k = 0): V3[] => ring(add(lerp3(knee, ankle, t), mul(sf, -k)), mul(sf, r), mul(ss, r * 0.96), 6);
    b.loft(`leg${S}`, hose, [T(-0.05, lH + 0.7), T(0.5, lH + 0.4), T(1.0, lK + 0.8)], { cap: [true, true] });
    b.loft(`leg${S}`, hose, [C(-0.06, lK + 0.8), C(0.3, lK + 0.5)], { cap: [true, true] });
    b.loft(`boot${S}`, boot, [C(0.2, lK + 0.5), C(0.45, lK + 0.75, 0.25), C(0.78, lA + 0.85), C(1.06, lA + 0.85)], { cap: [true, true] });
    b.loft(`cuff${S}`, cuff, [C(0.1, lK + 0.7), C(0.12, lK + 1.3), C(0.32, lK + 1.5), C(0.33, lK + 0.6)], { cap: [false, false] });
    const fu0 = norm(sub([0, 0, 1], mul(fd, fd[2])), [0, 0, 1]), fs = norm(cross(fu0, fd)), F = len(sub(toe, heel));
    const row = (x: number, w: number, hi: number): V3[] => ([[-1, 0], [-0.85, 0.68], [0, 1], [0.85, 0.68], [1, 0]] as const).map(([l, z]) => floor(sum(heel, mul(fd, x), mul(fs, l * w), mul(fu0, z * hi)), 0.02));
    b.loft(`foot${S}`, boot, [row(-0.8, 1.7, 3.6), row(F * 0.3, 2.1, 4.2), row(F * 0.72, 2.5, 3.0), row(F + 0.7, 1.6, 1.7)], { cap: [true, true] });
  }

  // ---- HIS TUNIC: green wool, close at the ribs, drawn in by a dark belt ----
  const rows: { c: V3; x: V3; y: V3 }[] = [
    { c: add(s.pelvis, mul(hu, -1.2)), x: mul(hf, B.pelvisDeep + 1.0), y: mul(hl, B.pelvisHalf + 0.9) },
    { c: s.waist, x: mul(norm(add(hf, s.belly[0])), B.waistDeep + 1.1), y: mul(norm(add(hl, s.belly[1])), B.waistHalf + 0.9) },
    { c: s.ribs, x: mul(cf, B.ribDeep + 0.9), y: mul(cl, B.ribHalf + 0.6) },
    { c: add(s.ribs, mul(cu, 4.4)), x: mul(cf, B.ribDeep + 1.0), y: mul(cl, B.shoulderHalf - 1.0) },
    { c: add(s.neck, mul(cu, -1.4)), x: mul(cf, B.ribDeep - 1.2), y: mul(cl, B.shoulderHalf - 3.8) },
  ];
  b.loft('trunk', wool, rows.map((r) => ring(r.c, r.x, r.y, 8, undefined, 22.5)), { cap: [true, true] });
  const onBody = (h: number, deg: number, out: number): V3 => {
    const i = Math.min(rows.length - 2, Math.floor(h)), at = (r: { c: V3; x: V3; y: V3 }): V3 => sum(r.c, mul(r.x, Math.cos(deg * D) * (1 + out / len(r.x))), mul(r.y, Math.sin(deg * D) * (1 + out / len(r.y))));
    return lerp3(at(rows[i]), at(rows[i + 1]), h - i);
  };
  // (the quiver's strap, one dark band across him)
  {
    const pts = [[3.35, -46], [2.7, -16], [2.0, 14], [1.35, 48]] as const, strip = (d: number, o: number): V3[] => pts.map(([h, a]) => onBody(h + d, a, o));
    b.loft('strap', glove, [strip(0.24, 0.5), strip(-0.2, 0.5)], { open: true });
  }

  // ---- ITS SKIRT: seven leaves, each folded down its middle, over a dark underskirt; a thigh pushes it out, and it follows him (the sums of art/ranger_anew.ts) ----
  const waistRing = girdle(pel, 0.55, 1.4), hipMid = mid(s.hipL, s.hipR), hem = Math.max(3.5, hipMid[2] - B.thigh * 0.24);
  const skirtAt = (deg: number): { top: V3; low: V3; out: V3 } => {
    const a = deg * D, outH = norm(add(mul(hf, Math.cos(a)), mul(hl, Math.sin(a)))), outF = norm([outH[0], outH[1], 0], [1, 0, 0]);
    const top = sum(waistRing.c, mul(norm(waistRing.u), Math.cos(a) * len(waistRing.u)), mul(norm(waistRing.v), Math.sin(a) * len(waistRing.v)));
    const base = Math.hypot(len(waistRing.u) * Math.cos(a), len(waistRing.v) * Math.sin(a)) + 0.7, centre: V3 = [hipMid[0], hipMid[1], 0];
    let out = base, rest = -Infinity;
    for (const [hip, knee] of [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const) for (const k of [0.2, 0.32, 0.44]) {
      const pt = lerp3(hip, knee, k);
      if (pt[2] < hem - 3) continue;
      const rel: V3 = [pt[0] - centre[0], pt[1] - centre[1], 0], radial = dot(rel, outF);
      if (Math.abs(dot(rel, [-outF[1], outF[0], 0])) < 3.2 + lK && radial + lK + 1.3 > out) { out = radial + lK + 1.3; rest = Math.max(rest, pt[2]); }
    }
    const lowZ = out > base + 2 ? Math.max(hem, rest - lK * 0.3) : hem, flutter = Math.sin((wind + deg / 360) * Math.PI * 2) * 0.35;
    let low: V3 = add([centre[0] + outF[0] * out, centre[1] + outF[1] * out, lowZ], add(lagC, mul(outF, flutter)));
    const tilt = clamp((1 - Math.max(0, hu[2]) - 0.12) / 0.3);
    if (tilt > 0) {
      const sa = Math.sin(a), knee = Math.abs(sa) < 0.3 ? mid(s.kneeL, s.kneeR) : sa > 0 ? s.kneeL : s.kneeR, hip = Math.abs(sa) < 0.3 ? hipMid : sa > 0 ? s.hipL : s.hipR;
      low = lerp3(low, add(lerp3(hip, knee, 0.75), mul(outH, lK + 1.4)), tilt);
    }
    return { top, low: floor(low, 2.2), out: outH };
  };
  {
    const N = 7, W = 360 / N, cols = Array.from({ length: 14 }, (_, i) => skirtAt((i * 360) / 14));
    b.loft('under', under, [cols.map((c) => c.top), cols.map((c) => add(c.low, mul(c.out, -0.5)))], { back: lining });
    for (let i = 0; i < N; i++) {
      const a = i * W + 4, m = skirtAt(a), l = skirtAt(a - W * 0.5), r = skirtAt(a + W * 0.5), dn = norm(sub(m.low, m.top)), behind = Math.cos(a * D) < -0.2, o = (c: { out: V3 }, k: number): V3 => mul(c.out, k);
      const T: V3[] = [add(l.top, o(l, 0.3)), add(m.top, o(m, 0.9)), add(r.top, o(r, 0.3))], M: V3[] = [add(lerp3(l.top, l.low, 0.74), o(l, 0.5)), add(lerp3(m.top, m.low, 0.86), o(m, behind ? 0.2 : 1.9)), add(lerp3(r.top, r.low, 0.74), o(r, 0.5))];
      const tip = floor(sum(m.low, mul(dn, behind ? 0.4 : 3.3 + [0.6, 0, 0.8, 0.2, 0.7, 0, 0.4][i]), o(m, 0.9)), 0.6);
      for (const [x, y] of [[0, 1], [1, 2]] as const) {
        // (one plane from the belt to its point: one tone)
        const n = norm(cross(sub(M[x], T[y]), sub(M[y], T[x])), [0, 0, 1]);
        const dk = x === 0 ? -0.22 : 0.12;
        b.tri(`leaf${i}`, wool, T[x], M[x], M[y], dk, under, undefined, n);
        b.tri(`leaf${i}`, wool, T[x], M[y], T[y], dk, under, undefined, n);
        b.tri(`leaf${i}`, wool, M[x], tip, M[y], dk, under, undefined, n);
      }
    }
  }
  {
    const belt = girdle(pel, 0.62, 1.15), r = (z: number, o: number): V3[] => ring(add(belt.c, mul(hu, z)), mul(hf, len(belt.u) + o), mul(hl, len(belt.v) + o), 8, undefined, 22.5);
    b.loft('belt', glove, [r(-1.2, 0.4), r(-1.1, 1.4), r(1.0, 1.4), r(1.1, 0.4)]);
    b.block('buckle', vane, add(belt.c, mul(hf, len(belt.u) + 1.5)), mul(hl, 1.3), mul(hu, 1.1), mul(hf, 0.35));
  }

  // ---- HIS NECKERCHIEF: a roll round his neck, its corner folded down on his chest ----
  {
    const c = add(s.neck, add(mul(cf, 0.45), mul(cu, -1.35))), r = (z: number, o: number, sag: number): V3[] => ring(add(c, mul(cu, z)), mul(cf, 3.0 + o), mul(cl, 3.3 + o), 8, undefined, 22.5).map((p) => add(p, mul(cu, -sag * Math.max(0, dot(norm(sub(p, c)), cf)))));
    b.loft('kerchief', pink, [r(1.3, -0.3, 0.6), r(0.8, 1.0, 0.9), r(-1.3, 1.3, 1.3), r(-1.6, 0.2, 1.2)]);
    const f = onBody(3.55, 0, 1.6), lft = onBody(3.7, 46, 1.1), rgt = onBody(3.7, -46, 1.1), tip = onBody(2.35, -4, 1.2);
    b.tri('kerpoint', pink, lft, f, tip, 0.0, pink);
    b.tri('kerpoint', pink, f, rgt, tip, 0.0, pink);
  }

  // ---- HIS ARMS: lime sleeves, bracers of plain leather, gloves shut round what they hold ----
  const away = q.stow > 0.5, held = away ? ruOnBack(s) : { grip: s.handL, point: s.point, across: s.across }, grip = held.grip, p3 = held.point, ac = held.across;
  for (const S of ['L', 'R'] as const) {
    const sg = S === 'L' ? 1 : -1, sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, hand = S === 'L' ? s.handL : s.handR, ua = norm(sub(el, sh)), fa = norm(sub(hand, el), cf);
    let bend = sub(ua, fa);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cu, -1);
    const uf = squareTo(bend, ua), us = norm(cross(ua, uf)), vf = squareTo(bend, fa), vs = norm(cross(fa, vf));
    const U = (t: number, r: number): V3[] => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r), 6), V = (t: number, r: number): V3[] => ring(lerp3(el, hand, t), mul(vf, r), mul(vs, r), 6);
    b.loft(`arm${S}`, sleeve, [U(0.05, aS + 0.7), U(0.5, aS + 0.7), U(1.04, aE + 0.9)], { cap: [true, true] });
    b.loft(`fore${S}`, sleeve, [V(-0.08, aE + 0.7), V(0.12, aE + 1.0), V(0.36, aE + 0.6)], { cap: [true, true] });
    // (the tunic's short cap over the point of his shoulder, darker than the sleeve it stands off)
    const ca = norm(add(ua, mul(cl, sg * 0.5))), cb = squareTo(cu, ca), cc = norm(cross(ca, cb)), K = (k: number, r: number): V3[] => ring(add(sh, add(mul(ca, k), mul(cu, 0.15))), mul(cb, r), mul(cc, r), 6);
    b.loft(`cap${S}`, wool, [K(-2.8, 1.4), K(-0.9, aS + 1.2), K(2.2, aS + 1.6), K(2.2, aS + 0.6)], { cap: [true, false] });
    b.loft(`brace${S}`, leather, [V(0.3, aE + 0.5), V(0.31, aE + 1.0), V(0.8, aW + 0.7), V(0.82, aW)], {});
    const g = squareTo(away && S === 'L' ? cu : ac, fa), out = norm(cross(g, fa));
    b.loft(`hand${S}`, glove, [V(0.78, aW + 0.7), V(0.9, aW + 0.7)], { cap: [true, true] });
    b.block(`hand${S}`, glove, add(hand, mul(fa, 0.2)), mul(fa, 1.7), mul(g, 1.8), mul(out, 1.45));
  }

  // ---- HIS CLOAK: one sheet hung from his shoulders to his hips (the four rings, the give for an elbow drawn back and the lag of art/ranger_anew.ts), in six long planes ----
  {
    const f = norm([cf[0], cf[1], 0], [1, 0, 0]), l = norm([cl[0], cl[1], 0], [0, 1, 0]), full = B.shoulderHalf + aS + 0.9;
    let deep = B.ribDeep + 2.2;
    const reach: [number, number] = [full, full];
    for (const el of [s.elbowL, s.elbowR]) {
      const d = sub(el, s.ribs), back = -dot(d, f), sideK = dot(d, l), out = Math.abs(sideK);
      if (back + aE < 0.5) continue;
      const inside = out - aE - 0.8;
      if (inside >= B.shoulderHalf * 0.7) reach[sideK >= 0 ? 0 : 1] = Math.min(reach[sideK >= 0 ? 0 : 1], inside);
      else deep = Math.max(deep, (back + aE + 1.1) / Math.sqrt(Math.max(0.2, 1 - (out / full) ** 2)));
    }
    const fly = 1.0 + Math.sin(wind * Math.PI * 2) * 0.9, lean = (reach[0] - reach[1]) / 2, wide = (reach[0] + reach[1]) / 2;
    const ROWS = [
      { c: add(s.neck, mul(cu, 0.6)), u: B.ribDeep + 1.1, v: B.shoulderHalf * 0.8 + aS + 0.3, k: 0, on: true },
      { c: add(lerp3(s.neck, s.ribs, 0.55), mul(l, lean * 0.3)), u: B.ribDeep + 1.9, v: B.shoulderHalf + aS + 0.8, k: 0.5, on: true },
      { c: add(add(mid(s.waist, s.ribs), mul(f, -0.6)), add(mul(l, lean), mul(lagC, 0.4))), u: deep, v: wide + 0.5, k: 1.1, on: false },
      { c: add([s.pelvis[0], s.pelvis[1], Math.max(3, s.pelvis[2] - B.thigh * 0.2)], add(mul(f, -0.8 - fly), add(mul(l, lean), lagC))), u: deep + 0.7, v: wide + 1.5, k: 1.7, on: false },
    ];
    // (round him by degrees, and whether the fold stands out there or in: six broad planes, light at his one side and dark at his other)
    const COLS = [92, 122, 150, 178, 206, 238, 268], FOLD = [0.2, 1.1, -0.9, 1.1, -0.9, 1.1, 0.2], DEEP = [0, 0.1, -0.16, 0.1, -0.16, 0];
    const G = ROWS.map((r, ri) => COLS.map((deg, ci) => {
      const fold = FOLD[ci] * r.k, sway = ri === 3 ? Math.sin((wind + ci / COLS.length) * Math.PI * 2) * 0.4 : 0;
      return sum(r.c, mul(r.on ? cf : f, Math.cos(deg * D) * (r.u + fold)), mul(r.on ? cl : l, Math.sin(deg * D) * (r.v + fold * 0.6 + sway)), ri === 3 ? [0, 0, FOLD[ci] > 0.5 ? -1.5 : 0.3] : [0, 0, 0]);
    }));
    for (let c = 0; c + 1 < COLS.length; c++) {
      // (each fold one plane, of one tone, from under the hood to the hem)
      const own = norm(cross(sub(G[3][c], G[1][c + 1]), sub(G[3][c + 1], G[1][c])), [0, 0, 1]), md = ((COLS[c] + COLS[c + 1]) / 2) * D, about = norm(add(mul(f, Math.cos(md)), mul(l, Math.sin(md)))), n = norm(add(mul(own, dot(own, about) < 0 ? -0.62 : 0.62), mul(about, 0.5)));
      for (let i = 0; i < 3; i++) {
        b.tri('cloak', cloak, G[i][c], G[i + 1][c], G[i + 1][c + 1], DEEP[c], lining, undefined, n);
        b.tri('cloak', cloak, G[i][c], G[i + 1][c + 1], G[i][c + 1], DEEP[c], lining, undefined, n);
      }
    }
    // HIS HOOD, down behind his neck: one roll of the cloth, its point between his shoulder blades
    const hc = add(s.neck, add(mul(cf, -(B.ribDeep + 1.0)), mul(cu, -1.4))), hr = (z: number, x: number, y: number, back: number): V3[] => ring(sum(hc, mul(cu, z), mul(cf, -back)), mul(cf, x), mul(cl, y), 8, undefined, 22.5);
    b.loft('hood', cloak, [hr(0.4, 1.4, 3.4, 0), hr(2.0, 2.6, 5.0, 0), hr(0.4, 3.6, 6.4, 0.5), hr(-1.8, 2.8, 5.4, 0.4)], { cap: [true, false], back: lining });
    const hp = add(hc, add(mul(cf, -2.9), mul(cu, -0.6))), top = add(hp, mul(cf, -1.1)), end = add(hp, add(mul(cu, -7.4), mul(cf, -1.2)));
    b.tri('hoodpoint', cloak, add(hp, mul(cl, 4.6)), top, end, -0.16, cloak, undefined, norm(add(mul(cf, -1), mul(cl, 0.45))));
    b.tri('hoodpoint', cloak, top, add(hp, mul(cl, -4.6)), end, -0.36, cloak, undefined, norm(add(mul(cf, -1), mul(cl, -0.45))));
    // ---- HIS QUIVER, on his back outside the cloak: a tube of leather with a broad pale rim; three fletchings stand out of it ----
    const q0 = add(s.ribs, add(mul(cf, -B.ribDeep - 3.6), add(mul(cl, -B.shoulderHalf * 1.1), mul(cu, B.chest - 1.8)))), q1 = add(s.ribs, add(mul(cf, -B.ribDeep - 3.6), add(mul(cl, B.shoulderHalf * 0.35), mul(cu, -6.0))));
    const qd = norm(sub(q0, q1)), qs = norm(cross(qd, cf), cl), qo = norm(cross(qd, qs)), qr = (k: number, r: number): V3[] => ring(lerp3(q1, q0, k), mul(qs, r), mul(qo, r * 0.9), 6);
    b.loft('quiver', leather, [qr(-0.03, 1.7), qr(0.5, 2.3), qr(0.9, 2.6)], { cap: [true, true] });
    b.loft('qrim', cuff, [qr(0.86, 2.4), qr(0.87, 3.0), qr(1.02, 3.1), qr(1.03, 1.8)], { cap: [false, true] });
    // (each a spindle of four sides, leaning apart, so that they are three and not a ball)
    for (const [k, up] of [[-2.5, 5.0], [2.5, 5.6], [0, 7.2]] as const) {
      const a = norm(add(qd, mul(qs, k * 0.1))), r = (h: number, w: number): V3[] => ring(sum(q0, mul(qs, k * 0.8), mul(a, up * h)), mul(qs, w), mul(qo, w), 4);
      b.loft(`vane${k}`, vane, [r(0, 0.7), r(0.4, 1.5), r(0.76, 1.4), r(1, 0.2)], { cap: [false, true] });
    }
  }

  // ---- HIS HEAD ----
  const [ff, fl, fu] = s.face, R: V3 = [B.headR[0] * HEAD_K, B.headR[1] * HEAD_K, B.headR[2] * HEAD_K], HC = add(s.head, mul(fu, HEAD_UP));
  const H = (f: number, l: number, u: number): V3 => sum(HC, mul(ff, f * R[0]), mul(fl, l * R[1]), mul(fu, u * R[2]));
  b.loft('neck', skin, [ring(add(s.neck, mul(cu, -0.8)), mul(cf, 2.0), mul(cl, 2.1), 7), ring(H(-0.1, 0, -0.5), mul(ff, 2.0), mul(fl, 2.1), 7)], { dk: () => -0.2 });
  {
    const RINGS: readonly [number, readonly (readonly [number, number])[]][] = [
      [0.75, [[0.8, 0], [0.74, 0.36], [0.5, 0.74], [0.1, 0.9], [-0.5, 0.75], [-0.9, 0]]],
      [0.2, [[0.98, 0], [0.94, 0.4], [0.72, 0.82], [0.1, 0.96], [-0.5, 0.8], [-0.95, 0]]],
      [-0.2, [[0.96, 0], [0.92, 0.4], [0.72, 0.84], [0.1, 0.94], [-0.5, 0.75], [-0.92, 0]]],
      [-0.7, [[0.92, 0], [0.84, 0.4], [0.58, 0.68], [0.0, 0.7], [-0.4, 0.5], [-0.75, 0]]],
      [-1.2, [[0.8, 0], [0.64, 0.28], [0.36, 0.42], [-0.05, 0.44], [-0.3, 0.3], [-0.45, 0]]],
    ];
    b.loft('face', skin, RINGS.map(([u, r]) => [...r.map(([f, l]) => H(f, l, u)), ...r.slice(1, 5).reverse().map(([f, l]) => H(f, -l, u))]), { cap: [true, true] });
    const br = H(0.94, 0, -0.1), tip = H(1.32, 0, -0.44), wl = H(0.9, 0.26, -0.54), wr = H(0.9, -0.26, -0.54), un = H(0.94, 0, -0.62);
    b.tri('face', skin, br, wl, tip, 0.12); b.tri('face', skin, br, tip, wr, 0.12); b.tri('face', skin, tip, wl, un, -0.14); b.tri('face', skin, tip, un, wr, -0.14);
    for (const k of [1, -1]) b.block('face', skin, H(-0.06, k * 1.12, 0.02), mul(ff, 0.95), mul(fu, 1.3), mul(fl, 0.4));
    // (his hair, brown, from under the cap down to his nape: one mass, its foot cut in three)
    const hs = (u: number, o: number, cut = 0): V3[] => [74, 104, 134, 164, 196, 226, 256, 286].map((a, n) => H(Math.cos(a * D) * (1 + o) - 0.04, Math.sin(a * D) * (1 + o), u - cut * [0, 0.14, 0.02, 0.2, 0.2, 0.02, 0.14, 0][n]));
    b.loft('hair', hair, [hs(0.7, 0.02), hs(0.1, 0.14), hs(-0.5, 0.08, 1)], { open: true });
    const at = H(0.88, 0, -0.1), turn = Math.atan2(dot(eye, fl), dot(eye, ff)) / D, up = ff[2] > Math.sin(28 * D), map = up ? (Math.abs(turn) < 105 ? RAISED.reduce((a, c) => (Math.abs(c.turn - turn) < Math.abs(a.turn - turn) ? c : a)) : undefined) : FACES[String(Math.round(turn / 45) * 45)], light = HOME[side] && map ? SKIN_OF[HOME[side]!] - (up ? 5 : SKIN_OF[String(Math.round(turn / 45) * 45)]) : 0;
    if (fu[2] > 0.5) map?.rows.forEach((row, y) => [...row].forEach((ch, x) => {
      const [stuff, tone] = ch === 'K' ? [ink, 0] : ch === 'w' ? [pale, 4] : ch === 'B' ? [brown, 2] : ch === 'b' ? [brown, 3] : ch === 'h' ? [brown, 4] : [mark, skinTone(ch, light)];
      if (ch !== '.') b.dot(at, stuff, tone, 'face', map.x + x, map.y + y, Infinity);
    }));
  }

  // ---- HIS CAP, calm since the 25th of December and as it was then (art/ranger_anew.ts): three tones by its own round form, one fold from the quill back over the crown ----
  const slump = clamp((Math.acos(clamp(fu[2], -1, 1)) / D - 12) / 38), wu0 = norm(add(mul(fu, 1 - 0.65 * slump), [0, 0, 0.65 * slump]), fu), wf0 = norm(sub(ff, mul(wu0, dot(ff, wu0))), ff), TIP = CAP_TIP * D, COCK = CAP_COCK * D;
  const wu1 = norm(sub(mul(wu0, Math.cos(TIP)), mul(wf0, Math.sin(TIP)))), wf = norm(add(mul(wf0, Math.cos(TIP)), mul(wu0, Math.sin(TIP)))), wl1 = cross(wu1, wf), wu = norm(add(mul(wu1, Math.cos(COCK)), mul(wl1, Math.sin(COCK)))), wl = cross(wu, wf);
  const capC = add(add(HC, mul(fu, R[2] * (CAP_UP - 0.1 * slump))), mul(wf0, -R[0] * (0.16 + 0.25 * slump))), quillAt = add(capC, add(mul(wf, -R[0] * 0.15), add(mul(wl, -R[1] * 0.5), mul(wu, R[2] * 0.5))));
  {
    const [x0, y0] = st.at([0, 0, 0]), toRight = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), toEye = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]);
    const LIGHT = norm(sum(mul(toRight, -0.6), mul(toEye, 0.42), [0, 0, 0.68])), mm = sum(capC, mul(wl, -0.3 * R[1]), mul(wf, -0.15 * R[0]), mul(wu, 0.05 * R[2]));
    capTone = (t, p) => {
      const d = sub(p, mm), a = dot(d, wf) / R[0], c = dot(d, wl) / R[1], u = dot(d, wu) / R[2];
      if (t <= 1 || u < -0.12) return Math.min(t, 3);
      const k = dot(norm(sum(mul(wf, a / 2.1), mul(wl, c / 3), mul(wu, u * 2.6 + 0.25))), LIGHT), go = -a - 0.05, off = c - (-0.32 + 0.75 * go - 0.18 * go * go);
      if (go > 0 && Math.abs(off) < 0.17) return 3;
      return k > 0.66 ? 5 : k > 0.25 ? 4 : 3;
    };
    const wide = 1 - 0.18 * slump, r = (u: number, x: number, y: number, sl: number): V3[] => ring(sum(capC, mul(wu, u * R[2]), mul(wl, -sl * R[1]), mul(wf, -sl * 0.5 * R[0])), mul(wf, x * R[0]), mul(wl, y * R[1]), 16, undefined, 11.25)
      .map((p) => { const e = clamp(dot(norm(sub(p, capC)), norm(add(mul(wl, -0.85), mul(wf, -0.5))))), bk = clamp(-dot(norm(sub(p, capC)), wf)); return add(p, add(mul(wu, -e * e * sl * 3.6 + bk * 2.6 * clamp((0.5 - u) * 1.8)), mul(wf, bk * (u < 0.3 ? 1.1 : 0.5)))); });
    b.loft('band', glove, [r(-0.34, 0.92, 1.02, 0), r(-0.34, 1.1, 1.2, 0), r(-0.1, 1.14, 1.26, 0)]);
    b.loft('cap', felt, [r(-0.12, 1.1, 1.2, 0), r(-0.08, 1.38 * wide, 1.66 * wide, 0.22), r(0.1, 1.52 * wide, 1.86 * wide, 0.34), r(0.3, 1.36 * wide, 1.68 * wide, 0.32), r(0.46, 0.95 * wide, 1.2 * wide, 0.24), r(0.42, 0.4, 0.5, 0.3)], { cap: [false, true] });
  }

  // ---- HIS BOW: one clean limb up and one down, a grip of dark cord, a horn nock at each tip ----
  const tipOf = (sg: 1 | -1): V3 => add(grip, add(mul(ac, sg * BOW_HALF * (1 - 0.13 * q.draw)), mul(p3, -(BOW_BRACE + 0.05 * B.tall * q.draw))));
  const bow = around.bow ?? PLAIN_BOW, bowAt: BowAt = { s, q, B, grip, p3, ac, away, tipOf, eye, t: around.t ?? 0 }, across = norm(cross(ac, p3)), sc = new Sculpt();
  /** A limb: the line of its middle, and how thick it is at the grip and at its tip. */
  const limb = (name: string, m: number, line: readonly V3[], r0: number, r1: number): void => b.loft(name, m, along(line.map((p, i) => { const k = i / (line.length - 1); return { p, x: r0 + (r1 - r0) * k, y: (r0 + (r1 - r0) * k) * 0.97 }; }), p3, 4, 45), { cap: [true, true] });
  let nocks: V3[] = [], bowMat = wood;
  if (bow === PLAIN_BOW) {
    for (const sg of [1, -1] as const) {
      const t = tipOf(sg), ctl = add(grip, add(mul(ac, sg * BOW_HALF * 0.72), mul(p3, 0.6))), curl = add(t, add(mul(ac, sg * 1.1), mul(p3, 1.5)));
      const N = 6, line = Array.from({ length: N + 1 }, (_, i) => ({ p: bez(add(grip, mul(ac, sg * 1.6)), ctl, t, i / N), x: 1.45 - 0.55 * (i / N), y: 1.4 - 0.55 * (i / N) }));
      b.loft(`bow${sg}`, wood, along([...line, { p: curl, x: 0.75, y: 0.7 }], p3, 4, 45), { cap: [true, true] });
      b.block('nock', cuff, add(curl, mul(p3, 0.3)), mul(ac, 0.9), mul(p3, 0.8), mul(across, 0.8), 0.1);
      nocks.push(curl);
    }
    b.loft('grip', glove, along([{ p: add(grip, mul(ac, -2.3)), x: 1.6, y: 1.55 }, { p: add(grip, mul(ac, 2.3)), x: 1.6, y: 1.55 }], p3, 6), { cap: [true, true] });
  } else {
    // (A UNIQUE BOW, art/bow_skins.ts: its own solids where they are and in their own colours; the cones of a limb are one smooth limb, and each stuff has four tones)
    const own = sc.mat({ ramp: ['#2a2466', '#38327f', '#4640a0', '#5a54b6', '#6e68cc'] }), grips = sc.mat({ ramp: ['#3a1c40', '#54294e', '#6e3a5c', '#8b4d6b', '#a8607a'] });
    nocks = bow.sculpt(sc, bowAt, { wood: own, glove: grips }).nocks;
    const mats = sc.mats.map((m, i) => {
      if (i === own) return wood;
      if (i === grips) return glove;
      const r = (m.ramp as readonly string[]).map((c) => NOT_BLACK[c] ?? c);
      return b.stuff({ ramp: ramp7(INK, r[0], r[1], r[2], r[3], r[4], r[4]), gain: 1.5, lift: 0.08, steps: [2, 2, 3, 3, 4, 5, 5], least: 2, whole: 5, bold: 1.6, seam: 0.5, takes: 0 });
    });
    let line: { m: number; pts: V3[]; r: number[] } | null = null, n = 0;
    const lay = (): void => { if (line) limb(`limb${n++}`, line.m, line.pts, line.r[0] + 0.15, line.r[line.r.length - 1] + 0.12); line = null; };
    sc.prims.forEach((p: Prim) => {
      const m = mats[p.mat], run = line as { m: number; pts: V3[]; r: number[] } | null;
      if (p.carve) return;
      if (p.k === 'cone' && p.tag === 'limb') {
        if (run && run.m === m && len(sub(run.pts[run.pts.length - 1], p.a)) < 0.01) { run.pts.push(p.b); run.r.push(p.rb); return; }
        lay();
        line = { m, pts: [p.a, p.b], r: [p.ra, p.rb] };
        bowMat = m;
        return;
      }
      lay();
      if (p.k === 'cone') b.loft(p.tag === 'grip' ? 'grip' : `${p.tag}${p.tag === 'tooth' ? n++ : ''}`, m, along([{ p: p.a, x: p.ra + (p.tag === 'stem' ? 0.3 : 0.1), y: p.ra + (p.tag === 'stem' ? 0.3 : 0.1) }, { p: p.b, x: p.rb + 0.1, y: p.rb + 0.1 }], p3, p.tag === 'grip' ? 6 : 4, 45), { cap: [true, true] });
      else if (p.k === 'ell' && (p.tag === 'leaf' || p.tag === 'feather')) {
        // (a leaf, a feather: two broad halves that meet in a ridge, a point at each end)
        const [u, v, w] = p.axes, A = add(p.c, mul(u, -1.1)), Z = add(p.c, mul(u, 1.1)), up = add(p.c, mul(w, 1.4)), name = `${p.tag}${n++}`;
        for (const [g, dk] of [[1.15, 0.12], [-1.15, -0.22]]) { const side = add(p.c, mul(v, g)); b.tri(name, m, A, up, side, dk, m); b.tri(name, m, up, Z, side, dk, m); }
      } else if (p.k === 'ell') b.ball(p.tag || 'nock', m, p.c, p.axes[0], p.axes[1], p.axes[2]);
    });
    lay();
  }

  // ---- the string and the arrow on it; what a release leaves behind; what else he holds ----
  const lights: Light[] = [], strung = !away && q.draw >= 0.2, reach = ARROW_LONG * B.tall;
  {
    const line = st.part(grip);
    /** A thread between two places, one dot wide. */
    const thread = (a: V3, c: V3, ink: string, lift = 1.3, on = line): void => {
      const [xa, ya] = st.at(a), [xb, yb] = st.at(c), za = st.near(a) + lift, zb = st.near(c) + lift, n = Math.max(1, Math.ceil(Math.max(Math.abs(xb - xa), Math.abs(yb - ya))));
      for (let i = 0; i <= n; i++) on.put(Math.round(xa + ((xb - xa) * i) / n - 0.5), Math.round(ya + ((yb - ya) * i) / n - 0.5), ink, za + ((zb - za) * i) / n);
    };
    /** HIS ARROW: a shaft of light wood, its under side in shade, both unbroken; a pale steel head. `ink`: its lit side, its shade, its head and the head's shade. */
    const WOODEN = ['#d6a35c', '#7c4a3e', '#ffffff', '#a9b4cc'] as const, DEEP_WOOD = '#54303c';
    const arrowAt = (a: V3, c: V3, on = line, ink: readonly [string, string, string, string] = WOODEN, more = false): void => {
      const [xa, ya] = st.at(a), [xb, yb] = st.at(c), za = st.near(a) + 0.4, zb = st.near(c) + 0.4, L = Math.hypot(xb - xa, yb - ya) || 1, ux = (xb - xa) / L, uy = (yb - ya) / L, n = Math.max(1, Math.ceil(L)), flat = Math.abs(ux) > 0.4, straight = Math.min(Math.abs(ux), Math.abs(uy)) < 0.2;
      for (let i = 0; i <= n - 3; i++) {
        const k = i / n, x = Math.round(xa + (xb - xa) * k - 1), y = Math.round(ya + (yb - ya) * k - 1);
        // (one of several: its shade runs along it whichever way it lies; where they lie close, by his hand, a third tone of wood parts it from the next, and further out the space between them does)
        if (more) for (const [d, tone, up] of [[2, DEEP_WOOD, -0.02], [1, ink[1], 0], [0, ink[0], 0.01]] as const) { if (d < 2 || i < 0.5 * n) on.put(x + (Math.abs(ux) > Math.abs(uy) ? 0 : d), y + (Math.abs(ux) > Math.abs(uy) ? d : 0), tone, za + (zb - za) * k + up); }
        else for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) on.put(x + dx, y + dy, straight && (flat ? dy : dx) ? ink[1] : ink[0], za + (zb - za) * k + (dy ? 0 : 0.01));
      }
      // (its fletching, cyan as those in his quiver, on those he holds in his hand)
      if (more) for (let i = 1; i <= 4; i += 0.5) for (const [w, tone] of [[-1.7, CYAN[3]], [-1, CYAN[3]], [1.7, CYAN[2]], [1, CYAN[2]]] as const) on.put(Math.round(xa + ux * i - uy * w - 0.5), Math.round(ya + uy * i + ux * w - 0.5), tone, za + 0.2);
      for (let i = 0; i < 6; i++) {
        const cx = xb - ux * (5 - i), cy = yb - uy * (5 - i), half = i < 3 ? 1.6 : i < 5 ? 1.0 : 0.4;
        for (let w = -half; w <= half + 1e-6; w += 0.5) on.put(Math.round(cx - uy * w - 0.5), Math.round(cy + ux * w - 0.5), w * (flat ? ux : -uy) > 0.4 ? ink[3] : ink[2], zb + 0.1);
      }
    };
    if (strung) {
      thread(nocks[0], s.handR, CYAN[3]);
      thread(s.handR, nocks[1], CYAN[3]);
      const tip = add(s.handR, mul(p3, reach));
      // (THE ARROW THAT FILLS WITH LIGHT as the draw fills, `prop` 8, in three steps: its head, its shaft, all of it)
      const charge = q.prop === 8 ? clamp(q.pt) : -1, step = charge < 0 ? 0 : charge >= 0.999 ? 4 : charge >= 0.66 ? 3 : charge >= 0.33 ? 2 : 1;
      const ink = ([WOODEN, ['#d6a35c', '#7c4a3e', '#ffffff', CYAN[3]], [CYAN[2], CYAN[1], '#ffffff', CYAN[3]], [CYAN[3], CYAN[2], '#ffffff', CYAN[3]], ['#ffffff', CYAN[3], '#ffffff', '#ffffff']] as const)[step];
      arrowAt(s.handR, tip, line, ink);
      // (a bow that looses more than one, art/bow_skins.ts `fan`: the others beside it on the string)
      for (const deg of bow.fan ?? []) if (deg) arrowAt(s.handR, add(s.handR, mul(norm(add(mul(p3, Math.cos(deg * D)), mul(ac, Math.sin(deg * D)))), reach)), line, ink, true);
      if (WILD.on && q.draw >= 0.85) {
        // (the glint of a full draw at the arrow's head: four short blades of light)
        const [gx, gy] = st.at(tip), k = Math.min(1, (q.draw - 0.85) / 0.15), ray = 3 + 3 * k, on = st.part(st.near(tip) + 2);
        fill(on, [[gx - ray, gy], [gx - 1.4, gy - 1.4], [gx, gy - ray], [gx + 1.4, gy - 1.4], [gx + ray, gy], [gx + 1.4, gy + 1.4], [gx, gy + ray], [gx - 1.4, gy + 1.4]], '#ffffff', on.near);
        lights.push({ x: gx, y: gy, r: 10 + 8 * k, color: '#e6eef8', a: 0.45 + 0.3 * k });
      }
    } else thread(nocks[0], nocks[1], dead > 0.55 ? '#74809f' : CYAN[3]);
    // THE RELEASE'S AFTER-IMAGE (Movement 9): the string where it was the picture before, drawn back to his cheek, and the arrow half way to the bow as it went, in one deep tone each, under the snapped string
    const g = around.ghost;
    if (!away && g && g.q.draw >= 0.5) {
      const was = st.part(st.near(grip) - 0.6), gp = g.s.point, end = (sg: 1 | -1): V3 => sum(g.s.handL, mul(g.s.across, sg * (BOW_HALF * (1 - 0.13 * g.q.draw) + 1.1)), mul(gp, 1.5 - (BOW_BRACE + 0.05 * B.tall * g.q.draw)));
      thread(end(1), g.s.handR, CYAN[1], -0.6, was);
      thread(g.s.handR, end(-1), CYAN[1], -0.6, was);
      arrowAt(add(g.s.handR, mul(gp, reach * 0.55)), add(g.s.handR, mul(gp, reach * 1.55)), was, ['#8a5c36', '#6e4a2a', '#9aa2b8', '#9aa2b8']);
    }
    // (what else a unique bow has, and what the new moves draw with him: art/bow_skins.ts, art/ranger_moves_anew.ts)
    bow.extras?.(st, bowAt, lights, { line, thread, arrowAt: (a, c) => arrowAt(a, c, line, WOODEN, true), nocks, strung });
    // what he does when left standing: the squirrel on his shoulders (prop 1), an arrow held before his eye (prop 2)
    if (q.prop === 1) {
      const sq = squirrelOn(s, B, q.pt);
      if (sq) { const on = st.part(st.near(sq.at) + 1.5), [x, y] = st.at(sq.at); squirrel(on, x, y, st.seen(s.chest[0])[0] * sq.looks >= 0 ? 1 : -1, sq.doing === 'run' ? (sq.step % 2 === 0 ? SQ_RUN : SQ_BUNCH) : Math.floor(q.pt * 90) % 5 === 1 ? SQ_FLICK : SQ_SIT); }
    }
    if (q.prop === 2) {
      const d = heading(q.pAz, q.pEl), a = add(s.handR, mul(d, -4)), c = add(s.handR, mul(d, 13));
      arrowAt(a, c);
      if (q.pt > 0 && q.pt < 1) { const [gx, gy] = st.at(lerp3(a, c, q.pt)); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) st.over.set(Math.round(gx) + dx, Math.round(gy) + dy, '#ffffff'); lights.push({ x: gx, y: gy, r: 6, color: CYAN[3], a: 0.5 }); }
    }
    // THE SNARE (prop 6): a loop of rope whirled over his head, tipped a little forward, his hand on its edge, its weight glinting on the far side
    if (q.prop === 6) {
      const on = st.part(st.near(s.handR) + 0.5), R0 = 6.6, phi = q.pt * Math.PI * 4, c: V3 = [s.handR[0] + Math.cos(phi) * R0, s.handR[1] + Math.sin(phi) * R0, s.handR[2] + 2.5], at = (a: number): V3 => [c[0] - Math.cos(a) * R0, c[1] - Math.sin(a) * R0, c[2] - Math.cos(a) * R0 * 0.35];
      for (const [ink, dy] of [[BROWN[1], 1], [BROWN[3], 0]] as const) for (let i = 0; i < 96; i++) { const [x, y] = st.at(at((i / 96) * Math.PI * 2)); on.set(Math.round(x), Math.round(y) + dy, ink); }
      const [wx, wy] = st.at(at(phi + Math.PI)).map(Math.round);
      for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 2; dx++) if ((dx === 0 || dx === 1) || (dy === 0 || dy === 1)) on.set(wx + dx, wy + dy, dx + dy > 2 ? CYAN[2] : dx + dy < 1 ? '#ffffff' : CYAN[3]);
      lights.push({ x: wx, y: wy, r: 7, color: CYAN[3], a: 0.5 });
    }
    // THE RALLY'S HORN (prop 7), at his lips in his string hand, curving up and out to its bell: its upper side pale, its belly brown, a rim of silver
    if (q.prop === 7) {
      const [fw, lf, up] = s.face, on = st.part(st.near(s.handR) + 1.4), at = (u: number): V3 => sum(s.handR, mul(fw, -1.2 + u * 11), mul(up, 0.8 + u * 3 + u * u * 7), mul(lf, -u * 2.4)), disc = (x: number, y: number, r: number, ink: (d: number, k: number) => string | null): void => { const n = Math.ceil(r); for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) { const d = Math.hypot(dx, dy), c = d <= r ? ink(d, dx + dy) : null; if (c) on.set(Math.round(x + dx), Math.round(y + dy), c); } };
      for (let n = 0; n <= 24; n++) { const u = n / 24, [x, y] = st.at(at(u)), r = 1.0 + u * u * 2.8, ring1 = Math.abs(u - 0.78) < 0.05; disc(x, y, r, (_d, k) => (ring1 ? '#c4cad8' : k < -r * 0.25 ? '#e8dcc0' : k > r * 0.7 ? '#7e4f2c' : '#c9a878')); }
      const [bx, by] = st.at(at(1.04));
      disc(bx, by, 3.9, (d, k) => (d > 2.7 ? (k < 1 ? '#e4e8f0' : '#9aa2b8') : '#2a1a10'));
    }
  }
  const [qx, qy] = st.at(quillAt), tails: TailRoot[] = [{ id: 'r-feather', x: qx, y: qy, over: true }];
  // (in his moves the strap lies on him and the hood on the cloak, however he bends; his stand is left as it is)
  if (around.amid) b.covers.push({ cloth: /^strap$/, under: /^(trunk|cap[LR])$/, by: 1.8 }, { cloth: /^(hood|hoodpoint)$/, under: /^cloak$/, by: 1.2 });
  if (asked === 'solid') return b as never;
  // (THE BLACK LINE round him and where one form ends before another, as the other ten have it: the owner's pick of the 26th of December, shown all twelve both ways,
  // “Yeah A for the lining”: heroes have it, nothing else does. `deepSeams` true: without it, as it was for a day.)
  b.deepSeams = false;
  b.amid = around.amid ?? null;
  b.amidWeights = around.weights ?? null;
  b.worn = around.worn ?? null;
  for (const [name, parts] of KEEPS) b.keeps.push({ name, parts, shift: around.shifts?.get(name) ?? 0 });
  if (asked === 'told') { b.told = new Map(); paint7(b, st, parts, CANVAS3.w, CANVAS3.h, rim); return { solid: b, told: b.told } as never; }
  b.tells = asked === 'places';
  const drawn = paint7(b, st, parts, CANVAS3.w, CANVAS3.h, rim);
  // (told as the old sculptor tells it, for his reflections of floor 18: art/reflections_up.ts. A unique bow leaves its own solids there)
  if (bow === PLAIN_BOW) {
    told(sc, spin, b.stuffs.map((w) => w.ramp), wool, [sleeve, leather, glove, hose, boot, wood, felt, cuff], [
      { c: ribs.c, u: mul(ribs.r[0], ribs.h[0] + 0.8), v: mul(ribs.r[1], ribs.h[1] + 0.8), w: mul(ribs.r[2], ribs.h[2] + 0.3) },
      { c: belly.c, u: mul(belly.r[0], belly.h[0] + 0.8), v: mul(belly.r[1], belly.h[1] + 0.8), w: mul(belly.r[2], belly.h[2] * 1.05) },
      { c: pel.c, u: mul(pel.r[0], pel.h[0] + 1.0), v: mul(pel.r[1], pel.h[1] + 1.0), w: mul(pel.r[2], pel.h[2] * 0.95) },
    ], { c: HC, u: mul(ff, R[0]), v: mul(fl, R[1]), w: mul(fu, R[2]) }, s.handR);
  }
  return { px: drawn.px, lights, tails, drawn: { ...drawn, st: raw }, sc, s, spin, ax, ay: CANVAS3.ay, bowMat };
}
