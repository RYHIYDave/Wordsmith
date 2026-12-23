// THE MOTH'S ENTRANCE (floor 20, the top of the Quiet Tower): THE GREY ROUND THE TOWER IS HER. What is painted for it. Her own body,
// colours and marks (art/moth.ts, the Moth of her fight), nothing of it changed: her body here is painted bigger, dot for dot as fine as the tower's stones; her wings are PLATES, each laid flat once, which godot/scripts/boss_cines/moth.gd turns on their roots and lights
// (so that the same wing is the still grey sky and, opened, the wing). And the great book on the lectern. Nothing of the game imports this file.

import { EYE_AT, MOTH_BODY, MOTH_REST, inWing, mothGeom, mothPainter, poseOf } from './moth';
import type { MothExtra, MothGeom } from './moth';
import { hash } from './kit';
import type { Ramp } from './kit';
import { Px } from '../engine/px';
import { paintBits } from './new_mobs3';
import type { Bit, Moment } from './new_mobs3';
import { stage } from './skin';
import { add, dot, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, V3 } from './skeleton';

export type Pose = Partial<Bones> & Partial<MothExtra>;
/** Her size here: dots to one of her fight's own lengths (her fight paints her at 1). */
export const BIG = 1.55;
const REST: Partial<MothExtra> = { m_sx: 0, m_sy: 0, m_sz: 0, m_ax: 0, m_ay: 0, m_az: 0, m_plant: 0, m_pf: 0, m_lx: 9000, m_ly: 0, m_lz: 5200, m_cr: 0, m_sh: 0 };
const momentOf = (p: Pose, t = 0): Moment => {
  const q = { ...MOTH_REST, ...REST, ...p } as unknown as Posed;
  return { s: solve(MOTH_BODY, q), q, t, come: [0, 0, 0], wind: 0, blur: false, glint: 0, bare: false, skull: false, rally: 0, charge: 0 } as Moment;
};
const PAINT = mothPainter({});
const geomOf = (m: Moment): MothGeom => mothGeom(m.s, poseOf(m.q));

// ---- HER BODY ------------------------------------------------------------------------------------------------------------------------

const FUR: Ramp = ['#100e12', '#1f1c23', '#35313a', '#524d55', '#77717a'];
const FUR_PALE: Ramp = ['#2e2a2a', '#4d4844', '#7a736b', '#a49c90', '#c9c1b3'];
const HORN: Ramp = ['#1a181a', '#2c292b', '#45403f', '#655e5a', '#8a8279'];

/** Where her feet take hold of the wall's top, from her thorax's middle: forward, to her left, up (her fight's lengths). */
export type Holds = readonly (readonly [number, number, number])[];
/** A two-boned limb's knee. */
const kneeOf = (h: V3, t: V3, a: number, b: number, pole: V3): V3 => {
  const to = sub(t, h);
  const d = Math.min(a + b - 0.5, Math.hypot(...to));
  const ax = norm(to);
  const al = (a * a - b * b + d * d) / (2 * d);
  const hgt = Math.sqrt(Math.max(0, a * a - al * al));
  return add(h, add(mul(ax, al), mul(norm(sub(pole, mul(ax, dot(pole, ax)))), hgt)));
};
/** Her legs, clung to the wall's top: the knee up and out, the shin down to the stone, the foot over its edge and down the wall's face. */
function clung(G: MothGeom, holds: Holds, dip: number): Bit[] {
  const bits: Bit[] = [];
  holds.forEach(([f, l, u], i) => {
    const side = l > 0 ? 1 : -1;
    const lg = G.legs[(side > 0 ? 0 : 3) + Math.floor(i / 2)];
    const part = `leg${i}`;
    const ankle = add(G.TC, [f, l, u - dip]);
    const lf = i < 2 ? 58 : 66;
    const lt = i < 2 ? 64 : 74;
    const knee = kneeOf(lg.coxa, ankle, lf, lt, [0.2, side * 0.7, 1]);
    const put = (piece: string, a: V3, b: V3, ra: number, rb: number, ramp: Ramp): void => void bits.push({ part, piece, shape: { k: 'rod', a, b, ra, rb, ramp } });
    put('femur', lg.coxa, knee, 10.5, 7.2, FUR);
    for (let k = 1; k <= 7; k++) {
      const at = add(lg.coxa, mul(sub(knee, lg.coxa), k / 8));
      put('fringe', at, add(at, [1, side * 2, -11 - 3 * hash(k, i, 77)]), 2.4, 0.6, k % 2 ? FUR_PALE : FUR);
    }
    put('tibia', knee, ankle, 6.8, 4.8, HORN);
    for (const k of [0.45, 0.62, 0.8]) {
      const at = add(knee, mul(sub(ankle, knee), k));
      put('spur', at, add(at, [2, side * 7, -5]), 1.5, 0.4, HORN);
    }
    // (over the edge of the stone, and down it)
    let at = ankle;
    const way: V3[] = [[8, side * 2, 1], [8, side * 2, -4], [3, side * 1, -8], [2, 0, -8], [1, 0, -7]];
    way.forEach((w, k) => {
      const b = add(at, w);
      put('tarsus', at, b, 4.3 - 0.45 * k, 3.9 - 0.45 * k, HORN);
      at = b;
    });
    for (const sd of [1, -1]) put('claw', at, add(at, [-3, sd * 4, -6]), 1.4, 0.4, HORN);
  });
  return bits;
}

/** HER COAT: long fur lying down and out over her breast, her shoulders and her brow, so that she is a furred thing and not a round one. */
function coat(G: MothGeom, eye: V3): Bit[] {
  const bits: Bit[] = [];
  const over = (part: string, c: V3, ax: readonly [V3, V3, V3], n: number, long: number, thick: number, seed: number, pale: (u: V3) => number, skip: (u: V3) => boolean): void => {
    for (let k = 0; k < n; k++) {
      // (evenly over it, from the farthest forward down, so that each lock lies over the one under it)
      const z = 1 - (2 * (k + 0.5)) / n;
      const a = k * 2.39996 + 0.5 * hash(k, 4, seed);
      const r = Math.sqrt(1 - z * z);
      const u: V3 = [r * Math.cos(a), r * Math.sin(a), z];
      const at = add(c, add(mul(ax[0], u[0]), add(mul(ax[1], u[1]), mul(ax[2], u[2]))));
      const out = norm(sub(at, c));
      if (dot(out, eye) < -0.25 || skip(u)) continue;
      const l = long * (0.7 + 0.6 * hash(k, 1, seed));
      const way = norm(add(mul(out, 0.62), [0.1 * (hash(k, 2, seed) - 0.5), 0.34 * (hash(k, 3, seed) - 0.5), -0.62]));
      const m1 = add(at, mul(way, l * 0.55));
      const tip = add(m1, mul(norm(add(way, [0, 0, -0.5])), l * 0.6));
      const ramp = hash(k, 5, seed) < pale(u) ? FUR_PALE : FUR;
      bits.push({ part, piece: 'coat', shape: { k: 'rod', a: at, b: m1, ra: thick, rb: thick * 0.7, ramp } });
      bits.push({ part, piece: 'coat', shape: { k: 'rod', a: m1, b: tip, ra: thick * 0.7, rb: 0.4, ramp } });
    }
  };
  over('thorax', G.TC, [mul(G.A, 64), mul(G.L, 62), mul(G.Dd, 54)], 760, 19, 1.8, 301, (u) => (u[0] > 0.45 ? 0.4 : 0.1), () => false);
  over('head', G.HC, [mul(G.hF, 26), mul(G.hL, 30), mul(G.hU, 27)], 260, 8, 1.3, 302, (u) => (u[2] > 0.3 ? 0.5 : 0.15), (u) => Math.abs(u[1]) > 0.38 && u[2] > -0.55 && u[2] < 0.72);
  return bits;
}

const doubled = (b: Bit): Bit => {
  const s = b.shape;
  const M = (v: V3): V3 => mul(v, BIG);
  if (s.k === 'rod') return { ...b, shape: { ...s, a: M(s.a), b: M(s.b), ra: s.ra * BIG, rb: s.rb * BIG } };
  if (s.k === 'ball') return { ...b, shape: { ...s, c: M(s.c), ax: [M(s.ax[0]), M(s.ax[1]), M(s.ax[2])] } };
  return b;
};

/** Her body's canvas: her thorax's middle is at its anchor. */
export const BODY_CANVAS = { w: 800, h: 860, ax: 400, ay: 410 } as const;
/** THE LIGHT IS BEHIND HER: her edge caught by it, coldest and brightest where nothing of her is behind (dots in from her edge). */
export const EDGE_LIGHT = ['#f1f4fb', '#c3cad9', '#7f8697'] as const;
function litFromBehind(p: Px): Px {
  const { w, h } = p;
  const far = new Uint8Array(w * h).fill(9);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!p.d[i * 4 + 3]) far[i] = 0;
    }
  for (let n = 1; n <= 3; n++)
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (far[i] === 9 && (far[i - 1] === n - 1 || far[i + 1] === n - 1 || far[i - w] === n - 1 || far[i + w] === n - 1)) far[i] = n;
      }
  const rgb = EDGE_LIGHT.map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)));
  const empty = (x: number, y: number): boolean => x < 0 || y < 0 || x >= w || y >= h || far[y * w + x] === 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const n = far[i];
      if (n < 1 || n > 3) continue;
      // (from above and from the sides; none along her undersides)
      const up = empty(x, y - n) ? 1 : 0;
      const side = empty(x - n, y) || empty(x + n, y) ? 1 : 0;
      const k = n - 1 + (up ? 0 : side ? 1 : 3);
      if (k > 2 || (k === 2 && hash(x, y, 5) < 0.45)) continue;
      p.d.set(rgb[k], i * 4);
    }
  return p;
}

/** One picture of her body, facing the eye, her wings and what hangs behind the wall left out. `holds`: her feet on the wall's top (none: her
 *  own legs, hanging); `dip`: how far her thorax is over where it clings (her fight's lengths; her feet stay where they are). */
export function paintBody(P: Pose, holds: Holds | null, dip = 0): Px {
  const m = momentOf(P);
  const G = geomOf(m);
  const can = BODY_CANVAS;
  const st = stage('toward', can.ax, can.ay, can);
  const own = PAINT.bits(st, m).filter((b) => !b.part.startsWith('wing') && (!holds || !b.part.startsWith('legs')) && b.part !== 'abdomen' && b.piece !== 'mane' && b.shape.k !== 'glow');
  // (hanging, her legs as stout as they are when they hold her)
  const stout = own.map((b): Bit => (b.part.startsWith('legs') && b.shape.k === 'rod' ? { ...b, shape: { ...b.shape, ra: b.shape.ra * 1.45, rb: b.shape.rb * 1.45 } } : b));
  const bits = stout.concat(coat(G, st.eye), holds ? clung(G, holds, dip) : []);
  const O = add(mul(G.TC, -BIG), [0, 0, dip * BIG]);
  const moved = bits.map(doubled).map((b): Bit => {
    const s = b.shape;
    if (s.k === 'rod') return { ...b, shape: { ...s, a: add(s.a, O), b: add(s.b, O) } };
    if (s.k === 'ball') return { ...b, shape: { ...s, c: add(s.c, O) } };
    return b;
  });
  paintBits(st, moved, [0, 0, 0]);
  return litFromBehind(st.whole(null));
}
/** Clung over the wall's top, her head thrust out and down over the lectern, her feelers up. */
export const CLUNG: Pose = { pitch: 40, pz: 40, pEl: 6, draw: 0.6, gale: 1, faceUp: 0, pAz: 0 };
export const CLUNG_AT: Holds = [[44, 62, -14], [44, -62, -14], [36, 112, -20], [36, -112, -20]];
/** Off the wall, on the beat: thrown up by it, her legs hanging, her feelers swept down by her own way up. */
export const LIFTED: Pose = { pitch: 26, pz: 40, pEl: 22, draw: 0.6, gale: 0.42, faceUp: 0, pAz: 0, m_ax: 0, m_az: -34, m_sz: -16 };

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const ease = (k: number): number => k * k * (3 - 2 * k);
/** HER BODY THROUGH THE SCENE, list by list: `open` (her head comes up out of her breast, her feelers unroll), `hold` (a slow round: her breath,
 *  her feelers feeling), `gather` (down into her legs for the beat), `lift` (thrown up off the wall by it). */
export const BODY_LISTS = { open: 7, hold: 8, gather: 3, lift: 3 } as const;
export function bodyFrame(list: keyof typeof BODY_LISTS, i: number): Px {
  if (list === 'open') {
    const k = ease(i / (BODY_LISTS.open - 1));
    // (rolled forward and down over her brow, and out)
    return paintBody({ ...CLUNG, pitch: mix(58, 40, k), m_ax: mix(230, 0, k), m_az: mix(-190, 0, k) }, CLUNG_AT, mix(-10, 0, k));
  }
  if (list === 'hold') {
    const a = (i / BODY_LISTS.hold) * Math.PI * 2;
    return paintBody({ ...CLUNG, pitch: 40 - 1.6 * Math.sin(a), m_ax: 26 * Math.sin(a), m_az: -12 + 12 * Math.cos(a) }, CLUNG_AT, 1.6 * Math.sin(a - 0.6));
  }
  if (list === 'gather') {
    const k = ease((i + 1) / BODY_LISTS.gather);
    return paintBody({ ...CLUNG, pitch: mix(40, 60, k), m_ax: mix(0, -90, k), m_az: mix(0, 26, k) }, CLUNG_AT, mix(0, -13, k));
  }
  const k = i / (BODY_LISTS.lift - 1);
  return paintBody({ ...LIFTED, pitch: mix(40, 22, k), gale: mix(0.8, 0.42, k), m_az: mix(-120, -40, k) }, null);
}

// ---- HER WINGS, LAID FLAT ------------------------------------------------------------------------------------------------------------

/** ITS EYE-SPOT, made of the wing: rings of scales laid in dust, none of them a clean circle, worn off here and there; magenta in the middle, and
 *  one small light in it. `ex`, `ey` from its middle, in its own radius; null: the wing's own scales show. No eye: no white, no lid, no pupil. */
const SPOT_DARK = ['#0f0d12', '#17141b', '#211c26'];
const SPOT_PALE = ['#6d665f', '#837b72', '#9a9187'];
const SPOT_ASH = ['#2a2229', '#342833', '#3b2c39'];
const SPOT_RED = ['#4a1838', '#651f4a', '#7d2558', '#8f2c64'];
function spotAt(ex: number, ey: number, h: number, seed: number): string | null {
  const a = Math.atan2(ey, ex);
  // (its rings wander: long torn waves, and short teeth along the wing's own grain)
  const wave = 0.075 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 7 + seed * 2) + 0.035 * Math.sin(a * 17 + seed);
  const r = Math.hypot(ex, ey * 1.18) * (1 + wave) + (h - 0.5) * 0.09;
  // (worn: whole patches of it gone, more toward its edge)
  const worn = 0.5 + 0.5 * Math.sin(ex * 3.1 + seed * 1.7) * Math.sin(ey * 3.7 + seed) + 0.22 * Math.sin(ex * 9 + ey * 7 + seed);
  if (worn > 1.02 - 0.12 * r && h < 0.8) return null;
  const pick = (R: string[]): string => R[Math.min(R.length - 1, Math.floor(h * R.length))];
  if (r > 1.3) return r < 1.55 && h < 0.42 * (1.55 - r) / 0.25 ? pick(SPOT_DARK) : null;
  if (r > 0.98) return pick(SPOT_DARK);
  if (r > 0.76) return h < 0.16 ? SPOT_ASH[2] : pick(SPOT_PALE);
  if (r > 0.56) return pick(h < 0.5 ? SPOT_DARK : SPOT_ASH);
  if (Math.hypot(ex + 0.16, ey + 0.18) < 0.105 + 0.03 * h) return '#b9a4b4';
  if (r > 0.44) return h < 0.4 ? SPOT_DARK[2] : SPOT_RED[0];
  return r < 0.13 ? SPOT_RED[0] : pick(SPOT_RED);
}

/** A wing's plate: `px`, its leading edge along the picture, its root at (`ox`, `oy`); each dot its own colour in flat light, its alpha how far
 *  in from its edge it is (1: the edge itself; 255: a tenth of its length in or more). `len`: dots to its whole length. */
export interface Plate { px: Px; ox: number; oy: number; len: number }
export function plate(hind: boolean, len: number): Plate {
  // (her own wing, as her fight has it, its upper face to us, its eye half open and looking straight out)
  const m = momentOf({ pitch: 0, wEl: 0, wAz: 0, wRoll: 0, draw: 0.7, m_hb: 0, m_hs: 0 });
  const st = stage('rear', 560, 640, { w: 64, h: 64 } as never);
  const G = geomOf(m);
  const w = G.wings.find((x) => x.side === 1 && x.hind === hind)!;
  // (its eye looks straight out of it)
  const eye = add(w.hinge, mul(w.n, 9000));
  const m2 = momentOf({ pitch: 0, wEl: 0, wAz: 0, wRoll: 0, draw: 0.7, m_hb: 0, m_hs: 0, m_lx: eye[0], m_ly: eye[1], m_lz: eye[2] });
  const all = PAINT.bits(st, m2).filter((b) => b.shape.k === 'panel') as { part: string; shape: { k: 'panel'; c: V3; u: V3; v: V3; skin: (a: number, b: number, f: boolean, t: number) => string | null } }[];
  const mine = all.filter((b) => /Hind$/.test(b.part) === hind && Math.abs(dot(sub(b.shape.c, w.hinge), w.c)) < 400 && dot(sub(b.shape.c, w.hinge), w.c) > 0 && dot(sub(b.shape.c, G.TC), G.L) > 0);
  const lead = mine[0].shape;
  const mx = dot(sub(lead.c, w.hinge), w.c);
  const my = dot(sub(lead.c, w.hinge), w.d);
  const x0 = -0.02;
  const y0 = -0.12;
  const W = Math.ceil(1.05 * len);
  const H = Math.ceil((hind ? 1.05 : 0.68) * len);
  const px = new Px(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = x0 + (x + 0.5) / len;
      const v = y0 + (y + 0.5) / len;
      const e = inWing(hind, u, v);
      if (e < 0) continue;
      let c: string | null = null;
      // (its scales, each two dots by four, lie a little out of line: so that its marks have the soft broken edges of a moth's)
      const E = EYE_AT[hind ? 'hind' : 'fore'];
      const sx = Math.floor(x / 4);
      const sy = Math.floor((y + 2 * (sx % 2)) / 2);
      const loose = e < 0.03 ? 0 : 1;
      const ju = loose * (hash(sx, sy, 71) - 0.5) * 6;
      const jv = loose * (hash(sx, sy, 72) - 0.5) * 6;
      const ex = ((u - E.x) * w.len + ju * 0.9) / E.r;
      const ey = ((v - E.y) * w.len + jv * 0.9) / E.r;
      const inEye = Math.hypot(ex, ey) < 1.75;
      if (inEye) c = spotAt(ex, ey, hash(sx, sy, 73), hind ? 5 : 9);
      // (where nothing of the spot is, or it is worn off: the wing's plain scales, taken from beside it)
      const far = inEye && !c ? E.r * 3.1 : 0;
      for (const b of mine) c ??= b.shape.skin(u * w.len - mx + ju - far, v * w.len - my + jv, true, 3);
      for (const b of mine) c ??= b.shape.skin(u * w.len - mx, v * w.len - my, true, 3);
      if (!c) continue;
      // (its veins, out from its root to its edge: clean dark lines, thinner as they go)
      const r = Math.hypot(u, v);
      const deg = (Math.atan2(v, u) * 180) / Math.PI + 1.6 * Math.sin(r * 5);
      if (r > 0.16 && e > 0.004) for (const at of hind ? [6, 18, 31, 44, 57, 70, 82] : [2, 7, 12, 18, 25, 33, 41]) if (Math.abs(deg - at) * (Math.PI / 180) * r * len < 2.4 - 1.2 * r) c = '#17161a';
      const i = (y * W + x) * 4;
      const n = parseInt(c.slice(1), 16);
      // (finer than her fight's: each scale of it two dots by one, its own shade)
      const k = 0.94 + 0.12 * hash(Math.floor(x / 2), y, hind ? 41 : 43);
      px.d[i] = ((n >> 16) & 255) * k;
      px.d[i + 1] = ((n >> 8) & 255) * k;
      px.d[i + 2] = (n & 255) * k;
      px.d[i + 3] = Math.max(1, Math.min(255, Math.round((e / 0.1) * 255)));
    }
  return { px, ox: -x0 * len, oy: -y0 * len, len };
}

// ---- THE GREAT BOOK ------------------------------------------------------------------------------------------------------------------

export interface Held { px: Px; ax: number; ay: number }
export const LINES = 6;
const PAGE: Ramp = ['#5f584d', '#8d8577', '#b7ae9d', '#d8d0be', '#ece6d8'];
const COVER: Ramp = ['#0f0d14', '#1c1922', '#2f2a36', '#474050', '#665d70'];
const INK = '#100c1c';
/** THE GREAT BOOK, OPEN ON ITS LECTERN, laid the way the tower's own lectern lies. Its lines' ink alone is dark: which of them glow is told by `lines`
 *  (a picture of one line's letters, to be laid over it in light). Its anchor: the foot of the lectern under it. */
const A: readonly [number, number] = [72, 36];
const B: readonly [number, number] = [38, -38];
const AT: readonly [number, number] = [-54, -70];
const BW = { w: 220, h: 200, ax: 110, ay: 160 } as const;
const bulge = (u: number): number => {
  const q = Math.abs(u - 0.5) * 2;
  return 8 * Math.pow(Math.sin(Math.PI * Math.pow(q, 0.62)), 0.8) + 2;
};
const onPage = (u: number, v: number, up: number): [number, number] => [BW.ax + AT[0] + A[0] * u + B[0] * v, BW.ay + AT[1] + A[1] * u + B[1] * v - up];
/** Whether a point of the open pages is ink, and of which line (-1: none). */
function inkAt(u: number, v: number): number {
  const right = u > 0.5;
  const q = right ? (u - 0.5) * 2 : u * 2;
  if (q < 0.12 || q > 0.88 || v < 0.1 || v > 0.92) return -1;
  const k = (0.92 - v) / 0.82 * LINES;
  const line = Math.floor(k);
  const f = k - line;
  if (f < 0.3 || f > 0.78) return -1;
  if (right && line === LINES - 1 && q > 0.55) return -1;
  // (letters in words: strokes with gaps between)
  const cell = Math.floor(q * 22);
  if (hash(cell >> 2, 5 + line * 2 + (right ? 1 : 0), 611) < 0.13) return -1;
  if (hash(cell, line * 2 + (right ? 1 : 0), 612) < 0.2) return -1;
  return line;
}
function outlined(px: Px): void {
  const was = new Uint8Array(px.w * px.h);
  for (let i = 0; i < was.length; i++) was[i] = px.d[i * 4 + 3] ? 1 : 0;
  for (let y = 1; y < px.h - 1; y++)
    for (let x = 1; x < px.w - 1; x++) {
      const i = y * px.w + x;
      if (!was[i] && (was[i - 1] || was[i + 1] || was[i - px.w] || was[i + px.w])) px.set(x, y, INK);
    }
}
export function bookOpen(): Held {
  const px = new Px(BW.w, BW.h);
  const N = 900;
  const M = 420;
  // its cover, a little bigger than its pages, with its thickness under it
  for (let d = 5; d >= 0; d--)
    for (let j = 0; j <= M; j++)
      for (let i = 0; i <= N; i++) {
        if (d > 0 && j > 6 && i < N - 6) continue;
        const [x, y] = onPage(-0.04 + (1.08 * i) / N, -0.06 + (1.12 * j) / M, -d);
        px.set(x, y, d > 0 ? COVER[j <= 6 ? 2 : 1] : COVER[3]);
      }
  // its pages: a thick stack, each side bulged, going down into the middle
  for (let j = M; j >= 0; j--)
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const v = j / M;
      const top = bulge(u);
      if (j < 3 || i > N - 4) for (let h = 0; h < top; h++) {
        const [x, y] = onPage(u, v, h);
        px.set(x, y, Math.floor(h) % 2 ? PAGE[1] : PAGE[i > N - 4 ? 1 : 2]);
      }
      const slope = (bulge(Math.min(1, u + 0.01)) - bulge(Math.max(0, u - 0.01))) / 0.02;
      const tone = u > 0.485 && u < 0.515 ? 1 : slope > 26 ? 4 : slope < -30 ? 2 : 3;
      const [x, y] = onPage(u, v, top);
      px.set(x, y, PAGE[tone]);
    }
  for (let j = M; j >= 0; j--) for (let i = 0; i <= N; i++) {
    const u = i / N;
    const v = j / M;
    if (inkAt(u, v) < 0) continue;
    const [x, y] = onPage(u, v, bulge(u));
    px.set(x, y, '#544c50');
  }
  outlined(px);
  return { px, ax: BW.ax, ay: BW.ay };
}
/** One of its lines alone, its letters white: laid over the book in light. */
export function bookLine(line: number): Held {
  const px = new Px(BW.w, BW.h);
  for (let j = 420; j >= 0; j--) for (let i = 0; i <= 900; i++) {
    const u = i / 900;
    const v = j / 420;
    if (inkAt(u, v) !== line) continue;
    const [x, y] = onPage(u, v, bulge(u));
    px.set(x, y, '#ffffff');
  }
  return { px, ax: BW.ax, ay: BW.ay };
}
/** THE BOOK AS IT FLIES: turning over, `open` (degrees between its covers), its pages streaming; turned `deg` on the picture. */
export function bookFlung(open: number, deg: number): Held {
  const W = 260;
  const px = new Px(W, W);
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  const put = (x: number, y: number, col: string): void => void px.set(W / 2 + x * c - y * s, W / 2 + (x * s + y * c), col);
  // (seen from its foot, a little from above: its spine at the middle, a cover to each side, its leaves fanned between)
  const h = 66;
  const leaf = (a: number, long: number, ramp: Ramp, tone: number, bend: number, thick: number): void => {
    for (let q = 0; q <= long; q += 0.5) {
      const an = ((a + bend * (q / long) * (q / long)) * Math.PI) / 180;
      const x = Math.sin(an) * q;
      const y = -Math.cos(an) * q * 0.55;
      for (let z = -h / 2; z <= h / 2; z += 0.5) for (let t = 0; t < thick; t++) put(x + z * 0.5, y + z * 0.72 + t, z > h / 2 - 2 || q > long - 1.5 ? ramp[Math.max(0, tone - 1)] : ramp[tone]);
    }
  };
  leaf(-open / 2, 52, COVER, 3, 0, 4);
  leaf(open / 2, 52, COVER, 2, 0, 4);
  for (let k = 0; k < 11; k++) {
    const f = -1 + (2 * k) / 10;
    leaf((f * open) / 2.25, 46 + 4 * hash(k, 1, 9), PAGE, k % 2 ? 4 : 3 - (f > 0.3 ? 1 : 0), 26 * (hash(k, 2, 9) - 0.2), 1);
  }
  outlined(px);
  return { px, ax: W / 2, ay: W / 2 };
}
/** The turns of it as it is thrown: how far open, how far round. */
export const FLUNG: readonly (readonly [number, number])[] = [[165, 8], [142, -26], [112, -74], [70, -128], [28, -176]];
/** A leaf torn loose from it. */
export function leafLoose(k: number): Held {
  const px = new Px(60, 60);
  const a = k * 1.1 + 0.4;
  for (let v = 0; v <= 1; v += 0.01) for (let u = 0; u <= 1; u += 0.01) {
    const x = (u - 0.5) * 20;
    const y = (v - 0.5) * 15 + 4 * Math.sin(u * 3 + k);
    const line = v > 0.15 && v < 0.85 && Math.floor(v * 14) % 2 === 0 && u > 0.15 && u < 0.85 && hash(Math.floor(u * 20), Math.floor(v * 14), k) > 0.25;
    px.set(30 + x * Math.cos(a) - y * Math.sin(a), 30 + x * Math.sin(a) + y * Math.cos(a), line ? PAGE[1] : PAGE[Math.cos(u * 3 + k) > 0 ? 4 : 3]);
  }
  outlined(px);
  return { px, ax: 30, ay: 30 };
}
