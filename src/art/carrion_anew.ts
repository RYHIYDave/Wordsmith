// THE CARRION QUEEN PAINTED ANEW: floor 7's boss, the same bird, as a solid of flat pieces (art/anew_solid.ts) under TWO lights: the sky's, faint, from the
// upper left, and the lit sea of cloud her road hangs over, from below. How she MOVES: art/carrion_anew_moves.ts; the bake: tools/carrion_anew_bake.ts.
// In the game behind QUEEN_ANEW (godot/scripts/act1/queen_anew.gd), off.
// WHO SHE IS stays (the head of art/carrion_queen2.ts, the owner's picks): “Gaunt vulture, long bare neck”, “Huge, real vulture wings”, “Fast and vicious”;
// black-violet feathers, a raw red head, the bone crown burning pink and gold round the root of her neck, the shackle and its broken chain on her left leg,
// the cult's mark on her breast; never a phoenix nor an eagle: ugly, a carrion eater. Her size, her bones and her feathers' lengths are as they were.
// WHAT IS NEW: A CROW'S BLACK (`feather`): a big feather is a roof of two faces, one blue-green, one violet, a hard pale line along its shaft; torn, some
// missing, some broken and hanging. Her undersides are silver and lit, her back dark. THE NECK is raw skin in hanging folds over two hard cords, which pull tight
// before every strike (`cord`). THE HEAD is a long hooked beak of old chipped horn and a wet red eye without a lid; she looks with ONE eye, her head laid
// over (`tilt`). THE FEET are as big as the hero. Lengths: x the way she faces, y to her left, z up; SCALE of them a picture dot, as before.
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, Stuff } from './anew_solid';
import { Q2_SCALE, wingBones } from './carrion_queen2';
import type { QueenPose, WingBones } from './carrion_queen2';
import { edge, hash } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
const UP: V3 = [0, 0, 1];
export const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
const at3 = (p: V3, ...r: (V3 | number)[]): V3 => { let q = p; for (let i = 0; i < r.length; i += 2) q = add(q, mul(r[i] as V3, r[i + 1] as number)); return q; };

/** Her pose: as her old one, and: how far her head is laid over (degrees, to her left), how tight the cords of her neck are drawn (0 to 1). */
export interface CPose extends QueenPose { tilt: number; cord: number }
/** What swings after her, stepped 120 times a second (art/carrion_anew_moves.ts): where each of the chain's three links ends; the way each wing's feathers trail
 * at their tips, by bone; how her loose feathers and folds of skin hang (a length of 1: straight down). */
export interface CLoose { chain: readonly V3[]; trail: readonly [readonly V3[], readonly V3[]]; hang: V3 }

// --- WHAT SHE IS MADE OF: seven tones each, darkest first; `low`: lit by the cloud under her ------------------------------------------------------------
const TEAL = ramp7('#04060f', '#081020', '#0d1f33', '#143a4a', '#23636a', '#4d9a96', '#b4e0d4');
const VIO = ramp7('#07050f', '#110b24', '#1f1442', '#35225f', '#54398f', '#8468c4', '#cfc0f4');
const SOOT = ramp7('#05040d', '#0b0918', '#141128', '#20193c', '#322a58', '#544a84', '#8f86bc');
const SOOTLOW = ramp7('#0b0a1a', '#17162c', '#292a48', '#444a6a', '#6d7896', '#a0afc6', '#dde8f2');
const SILVER = ramp7('#0d0b1c', '#1a1830', '#2c2a48', '#454466', '#686a8a', '#969cb4', '#d2d8e4');
const SILVERLOW = ramp7('#121226', '#25273f', '#444a68', '#6f7c98', '#a2b2c6', '#d6e2ea', '#ffffff');
const QUILL = ramp7('#2a2440', '#4a4466', '#7a7898', '#a8acc6', '#d2d8e6', '#f2f6fa', '#ffffff');
const RAW = ramp7('#23061f', '#460a29', '#7c1230', '#b42836', '#de5148', '#f58c70', '#ffd8b8');
const RAWLOW = ramp7('#2a0a2c', '#561a40', '#8c3652', '#bd6676', '#dd9a9e', '#f4cac6', '#fff4ee');
const MEAT = ramp7('#180418', '#30061f', '#560a26', '#7e1430', '#a62838', '#cc4a48', '#ee8068');
const HORN = ramp7('#231a30', '#443448', '#75604e', '#a88f64', '#d2bd8a', '#f0e4bc', '#fffbea');
const HORNLOW = ramp7('#231c38', '#454058', '#77748a', '#a6a8b6', '#ced4da', '#eef2f2', '#ffffff');
const CLAW = ramp7('#07060f', '#100e1e', '#1d1b30', '#322f48', '#565470', '#9896b0', '#f0f0fa');
const SCALE7 = ramp7('#0f0d1c', '#1e1b30', '#363149', '#554e64', '#7a7284', '#a9a2aa', '#e2dcd8');
const SCALELOW = ramp7('#131326', '#282a42', '#4a506a', '#747f98', '#a4b2c4', '#d8e4ea', '#ffffff');
const BONE = ramp7('#2a1e38', '#52405a', '#857480', '#b8a9a0', '#dfd4be', '#f8f1dc', '#ffffff');
const IRON = ramp7('#0a0a18', '#17182a', '#2b2c42', '#484a62', '#72768e', '#aab0c2', '#f2f6fc');
const RUST = ramp7('#14080f', '#2c1218', '#4c2220', '#74382a', '#a05a3a', '#cc8a58', '#f2c690');
const PINK = ramp7('#4c0c46', '#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffbe0');
const EYE = ramp7('#30020c', '#5c0412', '#96081a', '#d21a22', '#ff4a2e', '#ff9a5a', '#fff4e0');

// --- A FEATHER ---------------------------------------------------------------------------------------------------------------------------------------
type Kind = 'finger' | 'flight' | 'covert' | 'tuft';
interface Feather {
  root: V3; dir: V3; tip?: V3; face: V3; L: number; W: number; kind: Kind; seed: number;
  /** The stuffs: its leading and its trailing face, its underside. */
  a: number; b: number; under: number;
  /** Broken: from this much of its length on it hangs (0: whole). */
  broken?: number;
  dk?: number;
  /** How high its shaft stands over its edges, of its half breadth. */
  roof?: number;
}
const STEPS: Record<Kind, readonly number[]> = { finger: [0, 0.2, 0.42, 0.6, 0.8, 0.93, 1], flight: [0, 0.25, 0.5, 0.74, 0.9, 1], covert: [0, 0.45, 0.78, 1], tuft: [0, 0.5, 1] };
function half(kind: Kind, s: number): number {
  if (kind === 'finger') return s < 0.42 ? 0.8 + 0.2 * (s / 0.42) : s < 0.6 ? 1 - 1.9 * (s - 0.42) : s < 0.93 ? 0.64 : s < 1 ? 0.42 : 0.06;
  if (kind === 'flight') return s < 0.74 ? 0.86 + 0.14 * (s / 0.74) : s < 0.9 ? 0.94 : s < 1 ? 0.8 : 0.34;
  if (kind === 'covert') return s < 0.45 ? 0.86 + 0.3 * s : s < 0.78 ? 0.96 : s < 1 ? 0.72 : 0.12;
  return s < 0.5 ? 0.9 : s < 1 ? 0.72 : 0.04;
}

/** Her body's frame: forward, her left, up. */
export function frameOf(P: QueenPose): readonly [V3, V3, V3] {
  const p = P.pitch * D, y = P.yaw * D, r = P.roll * D, f: V3 = [Math.cos(p) * Math.cos(y), Math.cos(p) * Math.sin(y), Math.sin(p)], l0: V3 = [-Math.sin(y), Math.cos(y), 0];
  const l = add(mul(l0, Math.cos(r)), mul(cross(f, l0), Math.sin(r)));
  return [f, l, cross(f, l)];
}
/** Her leg `i` (0 her left): its hip, its backward-bent joint, its ankle; the ways it is built round. Her shank and her thigh are 50 and 40. */
export function legOf(P: QueenPose, i: 0 | 1): { hip: V3; joint: V3; ank: V3; fwd: V3; side: V3 } {
  const [f, l, u] = frameOf(P), fwd = norm([f[0], f[1], 0], [1, 0, 0]), hip = at3(P.body, f, -8, l, i ? -11 : 11, u, -10), ank = add(P.feet[i], [0, 0, 6]);
  const v = sub(ank, hip), L = Math.min(len(v), 89.5), dir = norm(v, [0, 0, -1]), h = (900 + L * L) / (2 * L), back = norm(sub(mul(fwd, -1), mul(dir, -dot(fwd, dir))), [-1, 0, 0]);
  return { hip, joint: at3(hip, dir, h, back, Math.sqrt(Math.max(0, 2500 - h * h))), ank, fwd, side: [-fwd[1], fwd[0], 0] };
}
/** Where her chain hangs from. */
export function shackleOf(P: QueenPose): V3 { const g = legOf(P, 0); return at3(lerp3(g.joint, g.ank, 0.56), g.side, 11); }

/** THE CARRION QUEEN AS A SOLID. `t`: her own clock (her fire). */
export function carrionSolid(P: CPose, S: CLoose, t: number): { b: Solid7; lights: { p: V3; r: number; color: string; a: number }[] } {
  const b = new Solid7();
  const lights: { p: V3; r: number; color: string; a: number }[] = [];
  const ROCK = !P.drop;
  const heat = cl01(P.heat), lit = cl01(P.lit), ruf = cl01(P.ruffle);
  b.below = { from: [0.18, 0.62, -0.72], k: 0.62 };
  b.fire = PINK;
  // (a hard pale line down the shaft of every big feather: a dot wide whatever its breadth)
  const quill = b.stuff({ ramp: QUILL, low: QUILL, gain: 1 });
  const shaft = (w: number) => (u: number, v: number, tone: number): number | readonly [number, number] => (Math.abs(v - 0.5) < w && u < 0.93 ? [quill, Math.max(1, Math.min(4, tone + 1))] : 0);
  // (barbs: where they have parted, a dark slit aslant)
  const slit = (u: number, v: number): number => { const q = u * 5 + Math.abs(v - 0.5) * 1.6; return Math.abs(v - 0.5) > 0.2 && q - Math.floor(q) < 0.12 ? -1 : 0; };
  const plume = (ramp: Stuff['ramp'], o: Partial<Stuff> = {}): number => b.stuff({ ramp, low: SOOTLOW, lows: 0.4, gain: 1.1, lift: -0.27, takes: 0.5, whole: 7, ...o });
  const fT = plume(TEAL, { paint: shaft(0.07), lift: -0.3 }), fV = plume(VIO, { paint: (u, v) => slit(u, v) });
  const cT = plume(TEAL, { paint: shaft(0.1) }), cV = plume(VIO);
  const sT = plume(TEAL), sV = plume(VIO), soot = plume(SOOT, { lows: 0.7, lift: -0.12 });
  const silver = b.stuff({ whole: 7, ramp: SILVER, low: SILVERLOW, lows: 0.92, lift: -0.08, gain: 1.25, takes: 0.5, paint: (u, v, tone) => (Math.abs(v - 0.5) < 0.055 && u < 0.93 ? [quill, Math.max(1, Math.min(6, tone + 1))] : slit(u, v)) });
  const lining = b.stuff({ whole: 7, ramp: SOOT, low: SOOTLOW, lows: 0.55, lift: -0.1, gain: 1.4, takes: 0.5 });
  const raw = b.stuff({ whole: 4, ramp: RAW, low: RAWLOW, lows: 0.5, gain: 1.45, lift: -0.05, least: 1, gloss: 0.93, shine: 1, takes: 0.7,
    // (creases of loose skin, aslant, each only so long: never a ring)
    paint: (u, v, tone) => { const q = u * 8 + Math.sin(v * 9 + u * 5) * 0.55, n = Math.floor(q); return q - n < 0.17 && hash(n, Math.floor(v * 4 + 0.5 * n), 968) > 0.42 ? -1 : hash(Math.floor(u * 26), Math.floor(v * 12), 967) > 0.93 && tone > 2 ? 1 : 0; } });
  const cordS = b.stuff({ ramp: RAW, low: RAWLOW, lows: 0.6, gain: 1.45, lift: 0.0, least: 1, gloss: 0.9, shine: 1, edge: true, takes: 0.6 });
  const meat = b.stuff({ ramp: MEAT, low: RAWLOW, lows: 0.55, gain: 1.2, takes: 0.7 });
  const horn = b.stuff({ ramp: HORN, low: HORNLOW, lows: 0.6, gain: 1.3, lift: 0.08, gloss: 0.88, shine: 1, edge: true, takes: 0.5,
    paint: (u, v, tone) => (hash(Math.floor(u * 9), Math.floor(v * 6), 911) > 0.86 ? -1 : hash(Math.floor(u * 9), Math.floor(v * 6), 912) > 0.95 && tone > 2 ? 1 : 0) });
  const claw = b.stuff({ ramp: CLAW, low: SCALELOW, lows: 0.6, gain: 1.4, gloss: 0.82, shine: 2, takes: 0.7 });
  const scale = b.stuff({ ramp: SCALE7, low: SCALELOW, lows: 0.95, gain: 1.35, edge: true, takes: 0.5 });
  const bone = b.stuff({ ramp: BONE, low: HORNLOW, lows: 0.5, gain: 1.35, lift: 0.04, edge: true, takes: 0.9 });
  const iron = b.stuff({ ramp: IRON, low: SCALELOW, lows: 0.7, gain: 1.6, gloss: 0.8, shine: 2, edge: true, takes: 0.4, paint: (u, v) => (hash(Math.floor(u * 6), Math.floor(v * 5), 921) > 0.8 ? [rust, 3] : 0) });
  const rust = b.stuff({ ramp: RUST, low: RUST, gain: 1.3 });
  const fire = b.stuff({ ramp: PINK, glows: true, takes: 0, lift: 0.3, bold: 1.6 });
  const wet = b.stuff({ ramp: EYE, low: EYE, lift: -0.06, gain: 1.0, least: 2, lows: 0.3, takes: 0 });
  const pit = b.stuff({ ramp: ramp7('#0a0212', '#0a0212', '#16041c', '#220624', '#30082a', '#400c30', '#561438'), takes: 0 });

  // --- her frame: forward, her left, up ---
  const [f, l, u] = frameOf(P);
  const Q = (a: number, c: number, d: number): V3 => at3(P.body, f, a, l, c, u, d);
  const low = (p: V3, h = 0.5): V3 => (ROCK && p[2] < h ? [p[0], p[1], h] : p);

  const feather = (name: string, F: Feather): void => {
    const st = STEPS[F.kind], n = st.length;
    let c = F.root;
    const L: V3[] = [], M: V3[] = [], R: V3[] = [];
    const d0 = norm(F.dir), d1 = norm(lerp3(d0, norm(F.tip ?? F.dir), 0.75));
    for (let i = 0; i < n; i++) {
      const s = st[i];
      let d = norm(lerp3(d0, d1, s * s));
      if (F.broken && s > F.broken) d = norm(add(mul(d, 0.25), add(S.hang, [0, 0, -0.4])));
      if (i) c = add(c, mul(d, F.L * (s - st[i - 1])));
      const ac = norm(cross(F.face, d), l), nn = norm(cross(d, ac), F.face), w = (F.W / 2) * half(F.kind, s);
      // (torn: a bite out of one edge or the other)
      const bite = (e: number): number => (i > 1 && i < n - 1 && hash(F.seed, i * 2 + e, 931) > 0.8 ? 0.5 : 1);
      const down = mul(nn, -(F.roof ?? 0.3) * w);
      const h = 0.4 + 0.25 * (F.seed % 7);
      L.push(low(add(c, add(mul(ac, w * 0.86 * bite(0)), down)), h)); M.push(low(c, h + 0.5)); R.push(low(add(c, add(mul(ac, -w * 1.14 * bite(1)), down)), h));
    }
    const dk = (F.dk ?? 0) + (hash(F.seed, 3, 933) - 0.5) * 0.09;
    for (let i = 0; i < n - 1; i++) {
      b.quad(name, F.a, M[i], M[i + 1], L[i + 1], L[i], dk, F.under, [st[i], 0.5, st[i + 1], 0]);
      b.quad(name, F.b, R[i], R[i + 1], M[i + 1], M[i], dk, F.under, [st[i], 1, st[i + 1], 0.5]);
    }
  };

  // --- HER WINGS ---------------------------------------------------------------------------------------------------------------------------------------
  const wing = (sd: 1 | -1): void => {
    const W = P.wings[sd === 1 ? 0 : 1], B: WingBones = wingBones(P, sd), T = S.trail[sd === 1 ? 0 : 1];
    const N = sd === 1 ? 'L' : 'R', open = cl01(W.open), fan = cl01(W.fan), sg = sd * 100;
    const [nH, nF, nP] = B.face, [tH, tF, tP] = B.trail;
    // (her left wing's faces look the other way round)
    const fe = (name: string, F: Feather): void => feather(name, sd === 1 ? F : { ...F, a: F.b === fV ? fV : F.a, b: F.b === fV ? fT : F.b });
    const fan2 = (tr: V3, bone_: V3, ang: number, up: V3, lift = 0): V3 => norm(at3(mul(tr, Math.cos(ang)), bone_, Math.sin(ang), up, lift));
    // HER PRIMARIES: the outer six fingered, thrown up at their ends when they carry her; one is gone, one broken
    const PL = [80, 88, 96, 104, 110, 112, 106, 94], n = PL.length, gone = sd === 1 ? 3 : -1, bad = sd === 1 ? 6 : 4;
    for (let k = 0; k < n; k++) {
      if (k === gone) continue;
      const q = k / (n - 1), a = mixn(87, -2 + 86 * Math.pow(q, 1.12), fan) * D, up = k > 1 ? 0.07 * (k - 1) * fan : 0;
      fe(`p${N}${k}`, { root: at3(lerp3(B.wr, B.tip, 0.04 + 0.94 * q), nP, 0.8 * (n - k) - 3), dir: fan2(tP, B.hand, a, nP, up * 0.4), tip: fan2(T[2], B.hand, a, nP, up * 1.6), face: nP,
        L: PL[k] * (k === bad ? 0.74 : 1), W: k > 1 ? 19 : 22, kind: k > 1 ? 'finger' : 'flight', seed: k * 7 + 11 + sg, a: fT, b: fV, under: silver, broken: k === bad ? 0.55 : 0, roof: 0.12 });
    }
    // HER SECONDARIES, broad
    const m = 9;
    for (let j = 0; j < m; j++) {
      const q = j / (m - 1), a = mixn(-86, -3 - 14 * q, open) * D;
      if (sd === -1 && j === 5) continue;
      fe(`s${N}${j}`, { root: at3(lerp3(B.wr, B.el, 0.03 + 0.95 * q), nF, -0.75 * j + 2), dir: fan2(tF, B.fore, a, nF), tip: fan2(T[1], B.fore, a, nF, -0.12), face: nF,
        L: (74 + 9 * Math.sin(Math.PI * q)) * (0.9 + 0.18 * hash(j, sd, 7105)), W: 21, kind: 'flight', seed: 100 + j * 5 + sg, a: fT, b: fV, under: silver, roof: 0.12, broken: sd === 1 && j === 6 ? 0.6 : 0 });
    }
    for (let q = 0; q < 4; q++) {
      const a = mixn(78, -20 - 9 * q, open) * D;
      fe(`t${N}${q}`, { root: at3(lerp3(B.el, B.sh, 0.06 + 0.24 * q), nH, -0.8 * q - 3), dir: fan2(tH, B.hum, a, nH), tip: fan2(T[0], B.hum, a, nH, -0.15), face: nH, L: 64 - 6 * q, W: 22, kind: 'flight', seed: 200 + q * 3 + sg, a: fT, b: fV, under: silver, roof: 0.12 });
    }
    // HER COVERTS over them: one row of big ones, one of small, shaggy
    const coat = (row: string, from: V3, to: V3, bone_: V3, tr: V3, ntop: V3, cnt: number, L: number, w: number, up: number, back: number, ang0: number, ang1: number, k: number, big: boolean, seed: number): void => {
      for (let j = 0; j < cnt; j++) {
        const q = (j + 0.5) / cnt, a = mixn(ang0, ang1, k) * D, bow = Math.sin(Math.PI * q);
        if (hash(j, seed + sg, 941) > 0.93) continue;
        const under = up < 0, face = under ? mul(ntop, -1) : ntop;
        feather(`${row}${N}${j}`, { root: at3(lerp3(from, to, q), tr, -back, ntop, up + (under ? -1 : 1) * 0.5 * (j % 2)), dir: norm(add(fan2(tr, bone_, a, ntop, 0.02), mul(face, 0.04 + 0.22 * ruf * hash(j, seed, 942)))), face,
          L: L * (0.8 + 0.3 * bow) * (0.88 + 0.26 * hash(j, seed, 943)), W: w, kind: 'covert', seed: seed + j + sg, a: under ? lining : big ? cT : sT, b: under ? lining : big ? cV : sV, under: under ? soot : lining, roof: 0.36 });
      }
    };
    coat('gc', B.wr, B.el, B.fore, tF, nF, 8, 40, 19, 5, 1, -80, -9, open, true, 300);
    coat('mc', B.wr, B.el, B.fore, tF, nF, 8, 22, 17, 8, 6, -80, -9, open, false, 330);
    coat('pc', B.wr, B.tip, B.hand, tP, nP, 6, 42, 16, 5, 0, 84, 34, fan, true, 400);
    coat('hc', B.el, B.sh, B.hum, tH, nH, 5, 36, 20, 5, 1, 70, -18, open, true, 450);
    coat('kc', B.el, B.sh, B.hum, tH, nH, 5, 20, 17, 8.5, 6, 70, -18, open, false, 470);
    // (her underwing's lining: dark against the silver of her flight feathers)
    coat('uc', B.wr, B.el, B.fore, tF, nF, 7, 33, 20, -6, 3, -80, -8, open, false, 500);
    coat('uh', B.el, B.sh, B.hum, tH, nH, 4, 36, 23, -6, 3, 70, -18, open, false, 560);
    coat('up', B.wr, B.tip, B.hand, tP, nP, 5, 28, 16, -5, 1, 84, 34, fan, false, 580);
    // her arm under it all: one hard leading edge, its small feathers laid along it; the web of skin from her shoulder to her wrist
    const arm = (nm: string, A: V3, C: V3, r1: number, r2: number, face: V3, tr: V3): void => {
      const mid = lerp3(A, C, 0.5);
      b.loft(`${nm}${N}`, soot, along([{ p: A, x: r1, y: r1 * 0.9 }, { p: mid, x: (r1 + r2) / 2, y: (r1 + r2) * 0.42 }, { p: C, x: r2, y: r2 * 0.9 }], face, 6), { cap: [true, true] });
      const L = len(sub(C, A)), way = norm(sub(C, A)), cnt = Math.round(L / 11);
      for (let j = 0; j < cnt; j++) for (const e of [1, -1]) {
        const p = at3(lerp3(A, C, (j + 0.3) / cnt), face, e > 0 ? r1 * 0.8 : -r1 * 0.7, tr, -r1 * 0.55);
        feather(`${nm}f${N}${j}${e}`, { root: p, dir: norm(at3(mul(way, 0.45), tr, 0.8, face, e * 0.12)), face: mul(face, e), L: 15, W: 13, kind: 'covert', seed: 600 + j * 3 + e + sg, a: e > 0 ? sV : lining, b: e > 0 ? sT : lining, under: soot, roof: 0.4 });
      }
    };
    b.tri(`web${N}`, soot, B.sh, B.el, lerp3(B.el, B.wr, 0.86), -0.02, lining);
    arm('hum', B.sh, B.el, 8.4, 6.4, nH, tH); arm('fore', B.el, B.wr, 6.4, 5.0, nF, tF); arm('hand', B.wr, B.tip, 5.0, 2.4, nP, tP);
    // (her thumb's feathers)
    for (let a = 0; a < 2; a++) feather(`al${N}${a}`, { root: at3(B.wr, nP, 5 + a), dir: norm(at3(mul(B.hand, 0.85), tP, -0.3 + 0.16 * a, nP, 0.2)), face: nP, L: 26 - 5 * a, W: 9, kind: 'covert', seed: 480 + a + sg, a: cT, b: cV, under: lining });
  };
  wing(1); wing(-1);

  // --- HER LEGS ------------------------------------------------------------------------------------------------------------------------------------------
  for (const sd of [1, -1] as const) {
    const i = sd === 1 ? 0 : 1, foot = P.feet[i], { hip, joint, ank, fwd, side } = legOf(P, i);
    const n = `leg${i}`;
    b.loft(`${n}th`, soot, along([{ p: hip, x: 15, y: 12 }, { p: lerp3(hip, joint, 0.4), x: 13, y: 10 }, { p: lerp3(hip, joint, 0.82), x: 6.5, y: 5.5 }], fwd, 7), { cap: [true, true] });
    // (her trousers: shaggy, hanging)
    const ax = norm(sub(joint, hip)), ox = norm(cross(ax, side), fwd);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) {
      const a = ((k + (r % 2) * 0.5) / 7) * Math.PI * 2, out = add(mul(ox, Math.cos(a)), mul(side, Math.sin(a)));
      feather(`${n}tr${r}_${k}`, { root: at3(lerp3(hip, joint, 0.1 + 0.27 * r), out, 11.5 - 2.6 * r), dir: norm(at3(ax, S.hang, 0.7, out, 0.18 + 0.4 * ruf)), tip: norm(at3(ax, S.hang, 1.6, out, -0.05)), face: out, L: 27 - 2 * r, W: 15, kind: 'covert', seed: 700 + r * 9 + k + i * 40, a: sT, b: sV, under: soot });
    }
    // her shank: hard plates down its front
    const sh = norm(sub(ank, joint)), sf = norm(sub(fwd, mul(sh, dot(fwd, sh))));
    b.ball(`${n}kn`, scale, joint, mul(sf, 6.4), mul(side, 5.8), mul(sh, 7), 4, 6);
    for (let k = 0; k < 5; k++) {
      const A = lerp3(joint, ank, k / 5 + 0.04), C = lerp3(joint, ank, (k + 1) / 5 + 0.05), r1 = 5.4 - 0.12 * k, r2 = 4.4;
      b.loft(`${n}sh${k}`, scale, [ring(A, mul(sf, r2 + 0.2), mul(side, r2 * 0.86), 6, undefined, 30), ring(C, mul(sf, r1 + 1.3), mul(side, r1 * 0.9), 6, undefined, 30)], { cap: [false, true], dk: () => (k % 2 ? -0.03 : 0.02) });
    }
    // HER FOOT, as big as the hero: four toes of hard scaled joints, each with a hook
    const g = cl01(P.grasp[i]), hung = foot[2] > 3;
    b.ball(`${n}pad`, scale, add(foot, [0, 0, 5.4]), mul(fwd, 8.5), mul(side, 7.6), [0, 0, 5.4], 4, 7);
    for (const [k, deg, L] of [[0, 2 * sd, 34], [1, 34, 28], [2, -34, 28], [3, 180, 17]] as const) {
      const a = deg * D, d: V3 = add(mul(fwd, Math.cos(a)), mul(side, Math.sin(a))), cr = norm(cross(UP, d));
      // (arched over its joints; shut, drawn in and up at the knuckle; off the ground, hanging)
      const dz = hung ? -0.35 - 0.3 * g : 0, reach = L * (1 - 0.22 * g), J: V3[] = [];
      for (let q = 0; q <= 4; q++) { const s = q / 4; J.push(at3(add(foot, [0, 0, 5]), d, reach * s, UP, (4 + 8 * g) * Math.sin(Math.PI * Math.min(1, s * 1.15)) - 1.8 * s + dz * reach * s)); }
      for (let q = 0; q < 4; q++) {
        const w1 = 4.3 - 0.4 * q, w2 = 4.6 - 0.4 * q;
        b.loft(`${n}t${k}_${q}`, scale, along([{ p: J[q], x: w1 * 0.86, y: w1 * 0.86 }, { p: lerp3(J[q], J[q + 1], 0.8), x: w2, y: w2 * 1.05 }, { p: lerp3(J[q], J[q + 1], 1.06), x: w1 * 0.72, y: w1 * 0.76 }], UP, 6, 30), { cap: [true, true], dk: () => (q % 2 ? 0.02 : -0.03) });
      }
      // the hook: thick at its root, arched, its point down and in
      const e = J[4], HL = k === 3 ? 13 : 17, cu = hung ? 0.85 + 0.3 * g : 0.75, pts = [0, 0.3, 0.62, 1].map((s) => at3(e, d, HL * (s - 0.32 * cu * s * s), UP, HL * (0.42 * s - (1.0 + 0.25 * cu) * s * s) * (hung ? 1 : 0.62)));
      b.loft(`${n}h${k}`, claw, pts.map((p, q) => { const w = [3.9, 3.7, 2.3, 0.25][q]; return ring(low(p, Math.max(0.4, w * 0.4)), mul(UP, w), mul(cr, w * 0.72), 5); }), { cap: [true, true] });
    }
    if (sd === 1) {
      // THE CULT'S SHACKLE on her left leg, and what is left of its chain: three links
      const c0 = lerp3(joint, ank, 0.56), rg = (h: number, r: number): V3[] => ring(at3(c0, sh, h), mul(sf, r), mul(side, r), 8, undefined, 22);
      b.loft('shackle', iron, [rg(-5, 7.0), rg(-5, 8.6), rg(4.6, 9.0), rg(4.6, 7.0)], {});
      b.block('lug', iron, at3(c0, side, 9.4), mul(side, 2.6), mul(sf, 2.2), mul(sh, 3.2));
      let A = at3(c0, side, 11);
      S.chain.forEach((C, k) => {
        const w = norm(sub(C, A), [0, 0, -1]), e1 = norm(cross(w, k % 2 ? side : fwd), side), e2 = cross(w, e1), mid = lerp3(A, C, 0.5), hl = len(sub(C, A)) * 0.5 + 2.8, hw = 5.0;
        // (an oval of square iron; the last one torn open)
        const N0 = 12, pts = Array.from({ length: N0 + 1 }, (_, q) => { const a = (q / N0) * Math.PI * 2 + 0.3; return at3(mid, w, Math.cos(a) * hl, e1, Math.sin(a) * hw); });
        const use = k === 2 ? pts.slice(0, 10) : pts;
        b.loft(`link${k}`, iron, use.map((p, q) => { const a = (q / N0) * Math.PI * 2 + 0.3, o = norm(at3(mul(w, Math.cos(a) / hl), e1, Math.sin(a) / hw)); return [low(at3(p, o, 1.9), 0.4), low(at3(p, e2, 1.8), 1.6), low(at3(p, o, -1.7), 0.4), low(at3(p, e2, -1.8), 0.4)]; }), { cap: [true, true] });
        A = C;
      });
    }
  }

  // --- HER TAIL: a short torn wedge ---
  for (let k = 0; k < 7; k++) {
    const x = (k - 3) / 3, o = Math.abs(x), a = x * (14 + 26 * cl01(P.tail)) * D;
    if (k === 1) continue;
    feather(`tl${k}`, { root: Q(-34, x * 9, 2 - o * 3 + (k % 2)), dir: norm(at3(mul(f, -Math.cos(a)), l, Math.sin(a), u, -0.06)), tip: norm(at3(mul(f, -Math.cos(a)), l, Math.sin(a), u, 0.02, S.hang, 0.35)), face: u, L: (66 - 14 * o) * (0.9 + 0.2 * hash(k, 5, 7107)), W: 19, kind: 'flight', seed: 640 + k, a: fT, b: fV, under: silver, broken: k === 5 ? 0.62 : 0 });
  }

  // --- HER BODY: a narrow keel under a high hunched back; her coat in long pointed rows ---
  const BR = [[-42, 5, 5, 1], [-30, 12, 11, 0], [-14, 17, 17, -1], [4, 19, 21, 1], [20, 18, 24, 2], [34, 13, 18, 4], [44, 7, 10, 7]] as const;
  const bodyAt = (x: number): [number, number, number] => { let i = 0; while (i < BR.length - 2 && x > BR[i + 1][0]) i++; const A = BR[i], C = BR[i + 1], k = cl01((x - A[0]) / (C[0] - A[0])); return [mixn(A[1], C[1], k), mixn(A[2], C[2], k), mixn(A[3], C[3], k)]; };
  // (round above, drawn to a keel below)
  const shell = (x: number, a: number, o = 0): V3 => { const [w, h, z] = bodyAt(x), c = Math.cos(a), s = Math.sin(a); return Q(x, s * (w + o) * (c < 0 ? 1 - 0.35 * c * c : 1), z + c * (h + o)); };
  b.loft('body', soot, BR.map((r) => Array.from({ length: 10 }, (_, j) => shell(r[0], ((j + 0.5) / 10) * Math.PI * 2))), { cap: [true, true] });
  for (let r = 0; r < 6; r++) for (let k = 0; k < 9; k++) {
    const x = 33 - r * 12.5, a = ((k + (r % 2) * 0.5) / 9) * Math.PI * 2, belly = Math.cos(a) < -0.2;
    // (her breast is bare where the mark is burned in)
    if (r === 0 && Math.cos(a) < 0.35) continue;
    if (r === 1 && Math.cos(a) < -0.7) continue;
    const nn = norm(sub(shell(x, a, 6), shell(x, a))), wild = hash(r, k, 951);
    feather(`bd${r}_${k}`, { root: shell(x, a, 0.6 + 0.5 * (k % 2)), dir: norm(at3(mul(f, -1), nn, 0.1 + 0.55 * ruf * wild + (wild > 0.8 ? 0.2 : 0), S.hang, belly ? 0.8 : 0.12)), tip: norm(at3(mul(f, -1), nn, 0.1 + 0.4 * ruf * wild, S.hang, belly ? 1.7 : 0.4)), face: nn, L: (belly ? 30 : 27) * (0.85 + 0.4 * wild), W: 17, kind: 'covert', seed: 760 + r * 11 + k, a: belly ? soot : cT, b: belly ? soot : cV, under: soot, roof: 0.4 });
  }
  // (rags hanging from her belly and her flanks)
  for (let k = 0; k < 9; k++) {
    const sd = k % 2 ? 1 : -1, x = 14 - 5.4 * k;
    feather(`rag${k}`, { root: shell(x, Math.PI - sd * (0.5 + 0.6 * hash(k, 2, 952)), 0), dir: norm(at3(mul(S.hang, 1), f, -0.35, l, sd * 0.3 * ruf)), face: mul(l, sd), L: 22 + 14 * hash(k, 1, 953), W: 11, kind: 'covert', seed: 830 + k, a: soot, b: soot, under: soot });
  }

  // THE CULT'S MARK, burned into the raw skin of her breast
  {
    const cx = 41, n0 = norm(at3(f, u, -0.42)), c = Q(cx - 1.5, 0, -7), up = norm(sub(u, mul(n0, dot(u, n0)))), MW = 13, MH = 14.5;
    // (THE CULT'S SCREAMING FACE, at the size it is seen: a skull, two slanted sockets, a tall open mouth, and nothing smaller: finer strokes run together at
    // one times into a hooked sign, which it must never be)
    const face = (x: number, y: number): 0 | 1 | 2 => {
      const ax = Math.abs(x);
      if (Math.hypot(x / 0.7, (y - 0.26) / 0.62) > 1 && !(y < 0.2 && y > -0.92 && ax < 0.58 - 0.28 * cl01((0.1 - y) / 1))) return 0;
      const ex = ax - 0.31, ey = y - 0.24;
      return Math.hypot((ex * 0.9 + ey * 0.42) / 0.23, (ey * 0.9 - ex * 0.42) / 0.19) < 1 || Math.hypot(x / 0.21, (y + 0.52) / 0.29) < 1 ? 2 : 1;
    };
    const brand = b.stuff({ ramp: MEAT, low: RAWLOW, lows: 0.3, gain: 1.1, takes: 0, paint: (a, d, tone) => {
      const x = (a - 0.5) * 2 * 1.12, y = (0.5 - d) * 2 * 1.12, k = face(x, y);
      if (k === 2) return [pit, lit > 0.3 ? 1 : 0];
      if (k === 0) return lit > 0.3 && tone < 4 ? [raw, Math.min(4, tone + 1)] : 0;
      return lit < 0.3 ? [pit, 5] : [fire, face(x * 1.18, (y - 0.02) * 1.14) === 0 ? 2 : heat > 0.7 ? 4 : 3];
    } });
    // (the bare patch is torn round, never a square)
    const G = (r: number, k: number): V3 => { const an = (k / 12) * Math.PI * 2, o = r * (1 + (r > 0.9 ? 0.16 * (hash(k % 12, 1, 969) - 0.5) : 0)), x = Math.cos(an) * o, y = Math.sin(an) * o; return at3(c, l, -x * MW, up, y * MH, n0, 2.5 - 2.6 * x * x - 1.4 * y * y); };
    const uvAt = (r: number, k: number): [number, number] => { const an = (k / 12) * Math.PI * 2; return [0.5 + 0.5 * Math.cos(an) * r, 0.5 - 0.5 * Math.sin(an) * r]; };
    for (let k = 0; k < 12; k++) for (const [r0, r1] of [[0.001, 0.5], [0.5, 1]] as const) {
      const T3 = (p: [number, number], q: [number, number], r: [number, number]): void => b.tri('mark', brand, G(...p), G(...q), G(...r), 0, -1, [...uvAt(...p), ...uvAt(...q), ...uvAt(...r)], n0);
      T3([r0, k], [r1, k], [r1, k + 1]); T3([r0, k], [r1, k + 1], [r0, k + 1]);
    }
    if (lit > 0.05) { lights.push({ p: at3(c, n0, 8), r: 52 * (1 + 0.6 * heat), color: FLAME[2], a: Math.min(0.6, (0.32 + 0.26 * heat) * lit) }); b.glows.push({ a: at3(c, n0, 9), b: at3(c, n0, 9, up, -8), r: 17, k: (0.55 + 0.3 * heat) * lit }); }
  }

  // --- HER NECK: raw skin in hanging folds over two hard cords ---
  const H = P.head, L = norm(P.look, f), N0 = Q(35, 0, 12), cord = cl01(P.cord);
  const far = len(sub(H, N0)), c1 = at3(N0, norm(at3(mul(f, 0.45), u, 1)), Math.min(38, 14 + far * 0.3)), c2 = at3(H, L, -Math.min(34, 10 + far * 0.3), UP, 13 * (1 - 0.7 * cord)), c3 = at3(H, L, -9);
  const spine = (s: number): V3 => { const m = 1 - s; return at3(mul(N0, m * m * m), c1, 3 * m * m * s, c2, 3 * m * s * s, c3, s * s * s); };
  const NK = 12, nk = Array.from({ length: NK + 1 }, (_, k) => {
    const s = k / NK, c = spine(s), d = norm(sub(spine(Math.min(1, s + 0.03)), spine(Math.max(0, s - 0.03))), UP), sx = norm(cross(UP, d), l), dn = norm(cross(sx, d)), r = mixn(11, 6.6, Math.pow(s, 0.7));
    // (`dn`: her throat's side of it)
    return { s, c, d, sx, dn: dot(dn, UP) > 0 ? mul(dn, -1) : dn, r };
  });
  b.loft('neck', raw, nk.map((q, k) => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * Math.PI * 2, c = Math.cos(a), lump = 1 + 0.13 * (hash(k, j, 961) - 0.5) - (c > 0.6 ? 0.24 : 0); return at3(q.c, q.dn, c * q.r * lump, q.sx, Math.sin(a) * q.r * 0.86 * lump); })), { dk: (i, j) => (hash(i, j, 962) - 0.5) * 0.16 });
  for (const sd of [1, -1]) {
    const out = 0.62 + 0.42 * cord;
    b.loft(`cord${sd}`, cordS, nk.map((q, k) => { const w = (1.7 + 1.1 * cord) * (k === 0 || k === NK ? 0.5 : 1), p = at3(q.c, q.dn, q.r * out, q.sx, sd * q.r * (0.72 + 0.1 * cord)); return ring(p, mul(q.dn, w), mul(q.sx, w), 5); }), { cap: [true, true] });
  }
  // (the folds: slack, each hanging from one place to the next, pulled flat as the cords draw)
  ([[0.03, 0.4, 21], [0.28, 0.64, 17], [0.52, 0.86, 16], [0.74, 1.0, 11]] as const).forEach(([a, c, deep], w) => {
    const n = 5, q = Array.from({ length: n + 1 }, (_, k) => { const s = mixn(a, c, k / n), g = nk[Math.min(NK, Math.round(s * NK))], z = Math.sin(Math.PI * (k / n)), h = deep * (1 - 0.72 * cord) * z * (0.8 + 0.35 * hash(k, w, 963)), o = (w % 2 ? 1 : -1) * 1.6; const top = at3(spine(s), g.dn, g.r * 0.8, g.sx, o); return [top, at3(top, S.hang, h * 0.6, g.sx, o * 1.2), at3(top, S.hang, h, g.sx, o * 0.4)]; });
    b.loft(`fold${w}`, raw, q, { open: true, back: raw, dk: (_i, j) => (j ? 0.06 : -0.06) });
  });
  // (a few black bristles down the back of it)
  for (let k = 1; k < 10; k += 1) { const q = nk[k], h = hash(k, 1, 964); feather(`br${k}`, { root: at3(q.c, q.dn, -q.r * 0.86, q.sx, (h - 0.5) * 5), dir: norm(at3(mul(q.dn, -0.6 - ruf * 0.5), q.d, -0.8)), face: q.sx, L: 9 + 8 * h, W: 4.4, kind: 'tuft', seed: 850 + k, a: soot, b: soot, under: soot }); }

  // --- HER CROWN: hooked bones round the root of her neck, their points burning; black hackles under them ---
  {
    const nd = norm(sub(spine(0.16), spine(0)), UP), r1 = norm(cross(nd, f), l), r2 = norm(cross(nd, r1)), C = spine(0.05);
    for (let k = 0; k < 15; k++) {
      const a = ((k + 0.5) / 15) * Math.PI * 2, o = norm(add(mul(r1, Math.cos(a)), mul(r2, Math.sin(a)))), front = Math.max(0, dot(o, f));
      feather(`rf${k}`, { root: at3(C, o, 7, nd, 1 + (k % 2)), dir: norm(at3(mul(o, 0.9), nd, -0.35 + 0.4 * ruf)), tip: norm(at3(mul(o, 0.6), nd, -0.7 + 0.5 * ruf, S.hang, 0.3)), face: norm(at3(mul(nd, 1), o, 0.5)), L: 30 - 13 * front + 6 * hash(k, 1, 965), W: 14, kind: 'covert', seed: 870 + k, a: cT, b: cV, under: soot });
    }
    const n = 9;
    for (let k = 0; k < n; k++) {
      const a = (-148 + k * (296 / (n - 1)) + 90) * D, o = norm(add(mul(r1, Math.cos(a)), mul(r2, Math.sin(a)))), bh = Math.max(0, -dot(o, f)), Lc = 24 + 17 * bh + 7 * hash(k, 1, 731), snap = k === 6 ? 0.62 : 1;
      // (each a rib: out from its root, then bent up and in, heavy below)
      const base = at3(C, o, 6, nd, -1), sx = norm(cross(nd, o)), lean = (hash(k, 4, 731) - 0.5) * 0.3;
      const pts = [0, 0.22, 0.48, 0.74, 1].filter((s) => s < snap).concat(snap < 1 ? [snap] : []).map((s) => at3(base, o, Lc * (0.86 * s - 0.42 * s * s), nd, Lc * (0.42 * s + 0.44 * s * s), f, -Lc * 0.2 * s, sx, Lc * lean * s));
      const wd = [6.4, 5.6, 4.6, 3.0, 0.5];
      b.loft(`cr${k}`, bone, pts.map((p, q) => { const w = q === pts.length - 1 && snap < 1 ? 3.2 : wd[q]; return ring(p, mul(o, w), mul(sx, w * 0.72), 5); }), { cap: [true, true], dk: (i, j) => (hash(i + k * 5, j, 966) > 0.8 ? -0.14 : 0) });
      if (lit > 0.3 && snap === 1) {
        // (its fire: a torn tongue, licking back)
        const tip = pts[pts.length - 1], hf = (q: number): number => hash(k, Math.floor(t * 12), q), fl = 0.8 + 0.5 * hf(733) + heat * 0.7, up = norm(at3(UP, 1, S.hang, -0.3, nd, 0.3)), root = at3(tip, up, -6), w2 = 2.4 + 1.0 * heat;
        for (const s2 of [sx, o]) {
          const m = at3(tip, up, 2 * fl, s2, (hf(734) - 0.5) * 3), top = at3(tip, up, 13 * fl, s2, (hf(735) - 0.5) * 9), side2 = at3(tip, up, 7 * fl, s2, hf(736) > 0.5 ? 5 : -5);
          b.tri(`fi${k}`, fire, at3(m, s2, w2), top, at3(m, s2, -w2), -0.02); b.tri(`fi${k}`, fire, at3(m, s2, w2), at3(m, s2, -w2), root, 0.16); b.tri(`fi${k}`, fire, at3(m, s2, w2 * 0.8), side2, at3(m, s2, -w2 * 0.8), -0.14);
        }
        const up5 = at3(tip, up, 5);
        if (k % 2 === 0) { b.glows.push({ a: tip, b: up5, r: 9 + 5 * heat, k: 0.7 }); lights.push({ p: tip, r: 11 + 9 * heat, color: FLAME[2], a: 0.24 + 0.18 * heat }); }
      }
    }
  }

  // --- HER HEAD: flat, bare, ugly; one great wet eye a side; the beak ---
  {
    const s0 = norm(cross(UP, L), l), v0 = norm(cross(L, s0), UP), tc = Math.cos(P.tilt * D), ts = Math.sin(P.tilt * D), hs = add(mul(s0, tc), mul(v0, ts)), hu = cross(L, hs), K = 1.12;
    const G = (x: number, y: number, z: number): V3 => at3(H, L, x * K, hs, y * K, hu, z * K);
    const R = (x: number, w: number, top: number, bot: number, sq = 0.72): V3[] => [G(x, w * sq, top), G(x, w, top * 0.45), G(x, w * 0.92, bot * 0.55), G(x, w * 0.5, bot), G(x, -w * 0.5, bot), G(x, -w * 0.92, bot * 0.55), G(x, -w, top * 0.45), G(x, -w * sq, top)];
    b.loft('skull', raw, [R(-15, 3.2, 2.6, -3.4), R(-11, 6.4, 6.2, -6.4), R(-3, 7.8, 7.8, -7.4), R(5, 7.0, 7.4, -6.6), R(11, 5.4, 6.4, -4.6)], { cap: [true, true], dk: (i, j) => (hash(i, j, 971) - 0.5) * 0.1 - (j === 7 ? 0 : 0) });
    for (const sd of [1, -1]) {
      // the hole it lies in, the eye, its wet light; a hard brow over it, no lid
      const e = G(3.2, sd * 7.0, 1.7), o = norm(at3(mul(hs, sd), L, 0.25, hu, 0.06)), ex = norm(sub(L, mul(o, dot(L, o)))), ez = cross(ex, o);
      b.loft(`hole${sd}`, pit, [ring(at3(e, o, -0.6), mul(ex, 6.6), mul(ez, 5.9), 9), ring(at3(e, o, 0.9), mul(ex, 6.0), mul(ez, 5.3), 9)], { cap: [false, true] });
      b.ball(`eye${sd}`, wet, at3(e, o, 0.6), mul(ex, 4.7), mul(ez, 4.5), mul(o, 3.0), 5, 9);
      b.dot(at3(e, o, 3.6), pit, 0, `eye${sd}`, 0, 0, 3); b.dot(at3(e, o, 3.6), pit, 0, `eye${sd}`, 0, 1, 3); b.dot(at3(e, o, 3.6), pit, 0, `eye${sd}`, 1, 0, 3); b.dot(at3(e, o, 3.6), pit, 0, `eye${sd}`, 1, 1, 3);
      b.dot(at3(e, o, 3.4), wet, 6, `eye${sd}`, -2, -2, 3); b.dot(at3(e, o, 3.4), wet, 6, `eye${sd}`, -1, -2, 3); b.dot(at3(e, o, 3.4), wet, 6, `eye${sd}`, -2, -1, 3);
      b.loft(`brow${sd}`, cordS, along([{ p: G(-5.5, sd * 6.6, 8.2), x: 2.0, y: 2.2 }, { p: G(3, sd * 7.7, 8.6), x: 2.6, y: 2.6 }, { p: G(12, sd * 5.4, 5.4), x: 2.0, y: 1.8 }], hu, 5), { cap: [true, true] });
      // a torn fold of cheek, hanging
      const ck = [[-10, -2], [-4, -4.6], [3, -4.2], [8, -3.2]] as const;
      b.loft(`flap${sd}`, raw, ck.map(([x, z], k) => { const p = G(x, sd * 7.2, z); return [p, at3(p, S.hang, [5, 9, 7, 3][k], hs, sd * 1.4), at3(p, S.hang, [8, 16, 11, 4][k], hs, sd * 0.5)]; }), { open: true, back: raw, dk: (_i, j) => (j ? 0.03 : -0.08) });
      if (lit > 0.3) lights.push({ p: e, r: 11, color: '#ff4a2e', a: 0.36 * lit });
    }
    // THE BEAK: the upper, deep at its root, hooked far down over the lower; chipped
    const Bk = (x: number, w: number, top: number, bot: number): V3[] => [G(x, 0, top), G(x, w * 0.75, top - 1.6), G(x, w, (top + bot) / 2), G(x, w * 0.8, bot), G(x, -w * 0.8, bot), G(x, -w, (top + bot) / 2), G(x, -w * 0.75, top - 1.6)];
    b.loft('cere', cordS, [Bk(8.5, 5.4, 6.4, -2.2), Bk(13.5, 5.6, 7.4, -2.2)], { cap: [true, true] });
    b.loft('beak', horn, [Bk(12.5, 4.9, 6.6, -2.0), Bk(20, 4.5, 6.6, -1.6), Bk(28, 3.8, 5.6, -1.0), Bk(35, 3.0, 3.0, -2.8)], { cap: [true, false] });
    b.loft('hook', claw, [Bk(34.6, 3.0, 3.1, -2.8), [G(39.6, 0, -1.0), G(39.2, 1.7, -1.6), G(37.6, 2.2, -4.2), G(35.4, 1.7, -5.2), G(35.4, -1.7, -5.2), G(37.6, -2.2, -4.2), G(39.2, -1.7, -1.6)], [G(39.6, 0, -8), G(39.2, 0.9, -8.2), G(38, 1.0, -8.6), G(36.8, 0.8, -8.8), G(36.8, -0.8, -8.8), G(38, -1.0, -8.6), G(39.2, -0.9, -8.2)], Array.from({ length: 7 }, () => G(36.6, 0, -13.6))], { cap: [true, false] });
    for (const sd of [1, -1]) b.quad(`nos${sd}`, pit, G(14.6, sd * 5.0, 4.4), G(19, sd * 4.75, 4.0), G(19, sd * 5.05, 2.4), G(15.4, sd * 5.45, 2.6));
    const ga = cl01(P.gape) * 44 * D, J = (x: number, y: number, z: number): V3 => { const dx = x - 7, dz = z + 3.4; return G(7 + dx * Math.cos(ga) + dz * Math.sin(ga), y, -3.4 - dx * Math.sin(ga) + dz * Math.cos(ga)); };
    b.loft('jaw', horn, [[8, 4.6, -1.8, -4.6], [18, 3.9, -1.6, -4.6], [27, 2.9, -1.6, -3.8], [33, 0.9, -1.7, -2.5]].map(([x, w, top, bot]) => [J(x, w, top), J(x, w * 0.6, bot), J(x, -w * 0.6, bot), J(x, -w, top)]), { cap: [true, true] });
    if (P.gape > 0.12) {
      b.loft('maw', meat, [[G(8, 4.4, -2.0), G(8, -4.4, -2.0)], [G(6.5, 4.4, -4), G(6.5, -4.4, -4)], [J(9, 4.2, -1.5), J(9, -4.2, -1.5)]], { open: true, back: meat, dk: () => -0.12 });
      for (const sd of [1, -1]) b.tri(`gum${sd}`, meat, G(17, sd * 4.0, -1.6), G(7, sd * 4.7, -3.2), J(17, sd * 3.6, -1.6), -0.06, meat);
      b.loft('tongue', cordS, [[8, 2.2, 0.4], [17, 2.0, 1.6], [24, 1.2, 2.2 + 3 * P.gape], [28, 0.2, 3 + 5 * P.gape]].map(([x, w, z]) => [J(x, w, z - 1.5), J(x, 0, z), J(x, -w, z - 1.5)]), { open: true, back: raw });
    }
  }
  return { b, lights };
}

/** Her stage: the game's own camera on a figure SCALE times her lengths. */
export function carrionStage(view: PaintView, can: { w: number; h: number; ax: number; ay: number }): Stage {
  const st = stage(view, can.ax, can.ay, can), a0 = st.at, n0 = st.near;
  return { ...st, at: (p) => a0(mul(p, Q2_SCALE)), near: (p) => n0(p) * Q2_SCALE };
}
export interface CDrawn { px: Drawn7['px']; ax: number; ay: number; st: Stage; dr: Drawn7; lights: { x: number; y: number; r: number; color: string; a: number }[] }
/** In the drop: how far turned over (degrees), her size against what it was, how dark. */
export interface CFall { spin: number; size: number; dark: number }
/** HER, one moment, from one side. */
export function paintCarrion(P: CPose, S: CLoose, t: number, view: PaintView, living = true, fall?: CFall): CDrawn {
  const { b, lights } = carrionSolid(P, S, t);
  if (fall) {
    // (turned over in the air about her own middle, and smaller the deeper she is)
    const [, l] = frameOf(P), c = Math.cos(fall.spin * D), s = Math.sin(fall.spin * D), rot = (v: V3): V3 => add(add(mul(v, c), mul(cross(l, v), s)), mul(l, dot(l, v) * (1 - c)));
    b.tris.forEach((q, i) => { const [x, y, z] = q.p.map((p) => at3(P.body, rot(sub(p, P.body)), fall.size)); b.tris[i] = { ...q, p: [x, y, z], n: rot(q.n) }; });
  }
  // (a canvas as big as she is in this picture, in steps of 100 dots)
  const probe = carrionStage(view, { w: 100, h: 100, ax: 0, ay: 0 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [x, y] = probe.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const up = (v: number): number => Math.ceil((v + 8) / 100) * 100, can = { w: up(-x0) + up(x1), h: up(-y0) + up(y1), ax: up(-x0), ay: up(-y0) }, st = carrionStage(view, can);
  const dr = paint7(b, st, [], can.w, can.h, null);
  if (fall?.dark) { const d = dr.px.d, k = fall.dark; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] += (17 - d[i]) * k; d[i + 1] += (13 - d[i + 1]) * k; d[i + 2] += (38 - d[i + 2]) * k; } }
  if (living) edge(dr.px, ENEMY_RIM);
  return { px: dr.px, ax: can.ax, ay: can.ay, st, dr, lights: lights.map((q) => { const [x, y] = st.at(q.p); return { x: x / 2, y: y / 2, r: q.r / 2, color: q.color, a: q.a }; }) };
}
