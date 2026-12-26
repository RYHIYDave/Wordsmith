// THE MIST WOLF PAINTED ANEW: floor 9's side boss, the same beast, as a solid of flat pieces under one light (art/anew_solid.ts). How it MOVES is
// art/mist_wolf_anew_moves.ts; what it sends out, art/mist_wolf_anew_fx.ts; the bake, tools/mist_wolf_anew_bake.ts. In the game behind WOLF_ANEW
// (godot/scripts/act1/mistwolf_anew.gd), off.
// WHO IT IS stays (docs/mockups/f9_side_bosses/README.md, his words and picks): “a spectral wolf boss”; “Giant mist wolf (Recommended)” (twice a fog
// wolf's size, trailing mist, pink eyes); “Bite, claw sweep, howl calling the wolves, lunge, I like the mist cloud too”; “I need the animation of the
// actual attacker to be more interesting”; a paw's stomp and a wolf raised from the mist are “two completely different things”; its death: its legs
// give, it sinks down, it comes apart into the mist it was, ITS EYES LAST.
// WHAT IS NEW: THE FRONT IS A WOLF, THE BACK IS WEATHER. Head, neck, shoulders and forelegs are solid, near and heavy, storm blue and slate, wet; from
// the ribs backward it is streaming fog, which is a wolf's hindquarters only when it needs them (`gather`). A sixth larger than today's.
// Lengths are its own (`K` picture dots each): x the way it faces, y to its left, z up, from the floor under it.
import { Px } from '../engine/px';
import { RIM_ALPHA, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, reach, sub } from './skeleton';
import type { V3 } from './skeleton';
import { rgba } from '../engine/px';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
/** Its size: nose to rump and floor to back a sixth over today's (art/f9_bosses_sculpt.ts WK 1.1; its head is heavier and its mane stands higher than that one's). */
export const K = 1.42;
export const WA_CANVAS = { w: 880, h: 620, ax: 440, ay: 410 } as const;

// --- WHAT IT IS MADE OF: seven tones each, darkest first ---------------------------------------------------------------------------------
/** Its hide: storm blue, wet; indigo in the dark, slate and a little moon in the light. */
const HIDE = ramp7('#080618', '#0b0820', '#0d0a26', '#171538', '#20204a', '#333d64', '#6f87a2');
/** Its mane: locks like split slate, darker, a harder light on them. */
const SLATE = ramp7('#080618', '#0d0a26', '#141232', '#20204a', '#3a466c', '#586b8c', '#8ea6ba');
/** Under its belly, inside its legs. */
const UNDER = ramp7('#070516', '#0a0720', '#0d0a26', '#141230', '#1d1c42', '#2c325a', '#56698a');
const LIP = ramp7('#070414', '#0c081e', '#130e2a', '#1e1938', '#2c2848', '#3e3d60', '#6a7090');
const TOOTH = ramp7('#4a3a58', '#7a6878', '#ab9a98', '#d4c6b0', '#efe4c8', '#fdf7e2', '#ffffff');
const GUM = ramp7('#1c0620', '#360c30', '#581640', '#80264e', '#a83e5c', '#cc6470', '#f0a094');
const CLAW = ramp7('#14102c', '#262044', '#42405e', '#6c6c84', '#a09ea8', '#d2ccc6', '#fbf6e8');
/** The fog it is: pale, violet in its folds. */
const FOG = ramp7('#38345e', '#514f7c', '#706f98', '#9493b4', '#b8b9cf', '#dadce6', '#f6f7f6');
/** The dark in the fog. */
const FOGD = ramp7('#17143a', '#221f4a', '#302e5c', '#434270', '#5a5a86', '#7678a0', '#9a9dbc');
/** Its eyes: embers, the enemy's pink only along their rim, burning to gold. */
export const EYE = ramp7('#7a1040', '#c0204a', '#f02c4c', '#ff4a48', '#ff8a34', '#ffd060', '#fff6c8');
const WARM = ramp7('#3c0c40', '#6a1450', '#a4285c', '#d84a68', '#f87a74', '#ffac8c', '#ffe0c8');

/** How it stands a moment: its own lengths, degrees. */
export interface WaPose {
  t: number;
  root: V3;
  /** Nose down (less than 0: up), turned to its left, rolled onto its right side; how much its paws go round with its turn. */
  pitch: number; turn: number; roll: number; pawsTurn: number;
  /** Its back: bent sideways (its breast to its left, its rump too), arched up (or hollow), stretched. */
  bend: number; arch: number; stretch: number;
  /** Its neck raised, its head raised over that, turned, laid over; its jaws open 0 to 1; its lips back 0 to 1; its ears laid back 0 to 1. */
  neckUp: number; headUp: number; headTurn: number; headTilt: number; jaw: number; snarl: number; ears: number;
  pawFL: V3; pawFR: V3; pawHL: V3; pawHR: V3;
  /** Its toes spread, its claws out, 0 to 1. */
  claws: number;
  tailUp: number;
  /** How far its hindquarters have come together out of the fog (1), or blown apart (0). */
  gather: number;
  /** How far it is wolf and no fog, 0 to 1: its flanks, its haunches, its hind legs and its brush hide and hair like the rest of it (left out: 0). */
  whole?: number;
  /** How far all of it is gone to mist, front too (its lunge, its cloud). */
  ghost: number;
  /** (its death) How far it has come apart into nothing, 0 to 1. */
  gone: number;
  /** Its mane raised, 0 to 1. Its eyes' fire, 0 to 2. */
  bristle: number; eyes: number;
  /** (stepped: moves.ts) What is loose of it left behind: its mane, its tail; the way its fog streams and how far. */
  lag: V3; tailLag: V3; wind: V3;
  /** Seconds after which it comes round again to where it was (its stand, its walk), 0: it does not. */
  loop: number;
  rimless?: boolean;
  /** Its sides drawn in (less than 0) or blown out: how it fights for breath. */
  swell?: number;
  /** Its tongue out over its lip, 0 to 1. */
  tongue?: number;
  /** Its tail swung out to its right, degrees. */
  tailSide?: number;
  /** (as it hunts, art/mist_wolf_hunt.ts; left out, all of it is as it was) How much mist lies on the floor at its feet (1). How much of it streams off its back though its
   *  haunches are hide and hair (0). How far it has gone into the mist head first, 0 to 1: what of it is in there is not there; its tail goes last. */
  floor?: number; stream?: number; veil?: number;
  /** (as it lies, left out: 0) Its neck laid over to its left, degrees, its head not with it. Its legs gone limp, 0 to 1: they lie on the floor as they fell, the paws in line with them.
   *  Its eyes half shut (0.5), shut (1). */
  neckSide?: number; limp?: number; lid?: number;
}
export const WA_STAND: WaPose = {
  t: 0, root: [0, 0, 0], pitch: 0, turn: 0, roll: 0, pawsTurn: 0, bend: 0, arch: 0, stretch: 0, neckUp: 0, headUp: 0, headTurn: 0, headTilt: 0, jaw: 0.12, snarl: 0.55, ears: 0.4,
  pawFL: [22, 16, 0], pawFR: [31, -16, 0], pawHL: [-27, 14.5, 0], pawHR: [-19, -14.5, 0], claws: 0.3, tailUp: 0, gather: 0.72, ghost: 0, gone: 0, bristle: 0.25, eyes: 1,
  lag: [0, 0, 0], tailLag: [0, 0, 0], wind: [-15, 0, 2], loop: 0,
};

const MID: V3 = [0, 0, 60];
const NECK: V3 = [31, 0, 70];
/** The base of its skull, from the base of its neck. */
const SKULL: V3 = [21, 0, 4];
const rot = (q: V3, pitch: number, yaw: number, roll: number): V3 => {
  const cr = Math.cos(roll * D), sr = Math.sin(roll * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cy = Math.cos(yaw * D), sy = Math.sin(yaw * D);
  const a: V3 = [q[0], q[1] * cr - q[2] * sr, q[1] * sr + q[2] * cr];
  const b: V3 = [a[0] * cp + a[2] * sp, a[1], -a[0] * sp + a[2] * cp];
  return [b[0] * cy - b[1] * sy, b[0] * sy + b[1] * cy, b[2]];
};
/** Its frames at a pose: a point of its body, of its neck, of its head, of its lower jaw, in dots. */
export interface Joints { B: (q: V3) => V3; N: (q: V3) => V3; H: (q: V3) => V3; J: (q: V3) => V3; dir: (f: (q: V3) => V3, o: V3, d: V3) => V3; paw: (p: V3) => V3 }
export function jointsOf(p: WaPose): Joints {
  const body = (q: V3): V3 => {
    const x = (q[0] - MID[0]) * (1 + p.stretch * 0.22), s = x / 36, e = sub(q, MID);
    const a = p.bend * D * s, l = e[1];
    const w: V3 = [x * Math.cos(a * 0.5) - l * Math.sin(a), x * Math.sin(a * 0.5) + l * Math.cos(a), e[2] + p.arch * (1 - Math.min(1, s * s))];
    return add(add(rot(w, p.pitch, p.turn, p.roll), MID), p.root);
  };
  const neck = (q: V3): V3 => add(rot(sub(q, NECK), -p.neckUp, p.headTurn * 0.45 + (p.neckSide ?? 0), 0), NECK);
  const skull = add(NECK, SKULL);
  // (its head a sixth heavier than it was first laid out, its muzzle shorter)
  const big = (q: V3): V3 => [(q[0] > 13 ? 13 + (q[0] - 13) * 0.84 : q[0]) * 1.17, q[1] * 1.2, q[2] * 1.2];
  // (its head keeps its own way: raised over the ground more than over the neck)
  const head = (q: V3): V3 => add(rot(sub(q, skull), -p.headUp + p.neckUp * 0.55, p.headTurn * 0.55 - (p.neckSide ?? 0), p.headTilt), skull);
  const jawAt: V3 = add(skull, [5.8, 0, -6.4]);
  const jaw = (q: V3): V3 => add(rot(sub(q, jawAt), 4 + p.jaw * 42, 0, 0), jawAt);
  const k = (f: (q: V3) => V3) => (q: V3): V3 => mul(f(q), K);
  const B = k(body), N = k((q) => body(neck(q))), H = k((q) => body(neck(head(add(skull, big(q)))))), J = k((q) => body(neck(head(jaw(add(skull, big(q)))))));
  const dir = (f: (q: V3) => V3, o: V3, d: V3): V3 => norm(sub(f(add(o, d)), f(o)));
  const paw = (q: V3): V3 => {
    if (!p.pawsTurn || !p.turn) return q;
    const a = p.turn * D * p.pawsTurn, dx = q[0] - p.root[0], dy = q[1] - p.root[1];
    return [p.root[0] + dx * Math.cos(a) - dy * Math.sin(a), p.root[1] + dx * Math.sin(a) + dy * Math.cos(a), q[2]];
  };
  return { B, N, H, J, dir, paw };
}

/** A foreleg as far as it reaches: its shoulder, elbow, wrist, and where its paw truly is (`s`: 1 its left, -1 its right). */
/** (gone limp, as it lies on its side) The way its legs lie from it along the floor, `k` of its own way forward in it: from there its paws go on. */
function strewn(J: Joints, k: number): V3 {
  const d = J.dir(J.B, MID, [0, 0, -1]), f = J.dir(J.B, MID, [1, 0, 0]);
  return norm(add(norm([d[0], d[1], 0], [0, 1, 0]), mul(norm([f[0], f[1], 0], [1, 0, 0]), k)));
}
export function foreOf(J: Joints, p: WaPose, s: number): { sh: V3; el: V3; wr: V3; paw: V3; fl: V3; aloft: number } {
  const at = J.paw(s > 0 ? p.pawFL : p.pawFR), foot = mul(at, K), aloft = clamp((at[2] - 2) / 24), fwd = J.dir(J.B, MID, [1, 0, 0]), side = J.dir(J.B, MID, [0, 1, 0]), fl = norm([fwd[0], fwd[1], 0], [1, 0, 0]);
  const lm = clamp(p.limp ?? 0), stood: V3 = add(foot, add(mul(fl, -4.6 * K), [0, 0, (9 + 2 * aloft) * K]));
  const sh = J.B([27, s * 14, 59]), w0 = lm ? lerp3(stood, add(foot, add(mul(strewn(J, s > 0 ? -0.35 : 0.1), -10 * K), [0, 0, 3 * K])), lm) : stood, r = reach(sh, w0, 27 * K, 28 * K, add(mul(fwd, -1), mul(side, s * 0.12)));
  return { sh, el: r.mid, wr: r.end, paw: len(sub(r.end, w0)) > 0.3 ? add(foot, sub(r.end, w0)) : foot, fl, aloft };
}
/** Its trunk, breast to rump: along, its middle's height, half its width, half its height above and below. */
const TRUNK: readonly (readonly [number, number, number, number, number])[] = [
  [40, 65, 7.5, 7, 9], [35, 65, 13.6, 13, 16], [26, 65, 17.6, 18, 23], [15, 64, 17.6, 19, 24.5], [4, 64, 16, 16, 21], [-7, 64.5, 14.6, 13, 15], [-18, 65, 17.4, 12, 13.5], [-27, 64, 18.6, 11.5, 14], [-35, 62, 13, 8, 9.5], [-39, 61, 3.6, 4, 4.5],
];
const NC = 12;
const section = (x: number, z: number, w: number, up: number, dn: number, j: number): V3 => {
  const a = ((j + 0.5) / NC) * Math.PI * 2 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
  return [x, c * w * (s > 0.6 ? 0.8 : 1), z + (s > 0 ? s * up : s * dn)];
};
let SWELL = 0;
const trunkAt = (x: number, j: number, wide = 1): V3 => {
  const out = wide * (1 + SWELL * Math.exp(-(((x - 8) / 21) ** 2)));
  let i = 0;
  while (i < TRUNK.length - 2 && TRUNK[i + 1][0] > x) i++;
  const a = TRUNK[i], b = TRUNK[i + 1], k = clamp((a[0] - x) / (a[0] - b[0])), m = a.map((v, n) => mixn(v, b[n], k));
  return section(x, m[1], m[2] * out, m[3] * out, m[4] * out, j);
};

/** Everything a figure is laid with: its solid (`a`, nothing shows through it) and its fog (`f`, laid over that see-through). */
export interface WaSolid { a: Solid7; f: Puff[]; fogs: ReadonlySet<number>; joints: Joints }
/** A PUFF of the fog: where, which way and how far it is drawn out, how wide, how thick (dots; art below, `weather`). */
export interface Puff { p: V3; d: V3; w: number; k: number }

/** A LOCK: a flat tapered strip with a ridge down its middle, so that one side of it takes the light and the other does not. */
function lock(b: Solid7, name: string, m: number, o: V3, d: V3, n: V3, long: number, wide: number, bow: number, dk = 0, stub = 0.55): void {
  const s = norm(cross(d, n), [0, 1, 0]);
  const at = (k: number, w: number, up: number, y: number): V3 => add(add(o, mul(d, long * k)), add(mul(s, wide * w * y), mul(n, up)));
  const rows = [[0, stub, 0.2], [0.34, 1, bow], [0.7, 0.66, bow * 0.7], [1, 0.03, -bow * 0.2]].map(([k, w, up]) => [at(k, w, up - wide * 0.12, -0.5), at(k, w, up + wide * 0.2, 0.08), at(k, w, up - wide * 0.12, 0.5)]);
  b.loft(name, m, rows, { open: true, dk: () => dk });
}

export function solidOf(p: WaPose): WaSolid {
  const a = new Solid7(), f: Puff[] = [];
  a.fire = WARM;
  SWELL = p.swell ?? 0;
  const J = jointsOf(p), { B, N, H } = J;
  const solid = 1 - clamp(p.ghost);
  const hide = a.stuff({ ramp: HIDE, gain: 1.24, lift: -0.015, edge: true, gloss: 0.955, shine: 1, whole: 5 });
  const slate = a.stuff({ ramp: SLATE, gain: 1.3, lift: -0.02, edge: true, gloss: 0.965, shine: 1, whole: 6 });
  const under = a.stuff({ ramp: UNDER, gain: 1.1, lift: -0.05, whole: 5 });
  const lip = a.stuff({ ramp: LIP, gain: 1.1, gloss: 0.9, shine: 2 });
  const tooth = a.stuff({ ramp: TOOTH, lift: 0.2, least: 3, bold: 1.7, takes: 0 });
  const gum = a.stuff({ ramp: GUM, lift: 0.02 });
  const claw = a.stuff({ ramp: CLAW, gain: 1.2, lift: 0.08, edge: true, bold: 1.5, takes: 0 });
  const pit = a.stuff({ ramp: LIP, lift: -0.3, takes: 0.4 });
  const eye = a.stuff({ ramp: EYE, glows: true, takes: 0, bold: 2.2, paint: (u, v) => { const r = Math.abs(v - 0.5) * 2 + ((u - 0.5) * 1.95) ** 2; return [r > 1.06 ? pit : eye, r > 1.06 ? 0 : p.eyes < 0.25 ? 1 : r < 0.42 ? (p.eyes > 0.7 ? 5 : 4) : r < 0.76 ? 4 : 3] as const; } });
  const fog = a.stuff({ ramp: FOG, gain: 1.05, lift: 0.03, edge: true, whole: 5, takes: 0.4 });
  const fogd = a.stuff({ ramp: FOGD, gain: 0.95, lift: 0.0, whole: 6, takes: 0.4 });
  const puff = (q: V3, d: V3, w: number, k: number): void => { if (k > 0.02) f.push({ p: q, d, w, k }); };
  /** Its clock, round again after `loop`: so many turns a second, near enough. */
  const turns = (per: number, h = 0): number => { const n = p.loop ? Math.max(1, Math.round(per * p.loop)) / p.loop : per; return (((h + p.t * n) % 1) + 1) % 1; };
  const wave = (per: number, h = 0): number => Math.sin(turns(per, h) * Math.PI * 2);
  // (how solid it is at `x` of its own length: whole to its ribs, weather behind; the front too as it is gone to mist)
  const g = clamp(p.gather), wh = clamp(p.whole ?? 0) * (1 - clamp(p.ghost)) * (p.gone > 0 ? 0 : 1);
  const coat = (x: number, h: number): boolean => x + (h - 0.5) * 17 > 1 + 46 * p.ghost - 66 * wh;
  const veil = clamp(p.veil ?? 0), into = (x: number, h: number): boolean => veil > 0 && x + (h - 0.5) * 22 > 96 - 158 * veil;
  const eaten = (x: number, h: number): boolean => into(x, h) || (p.gone > 0 && h * 0.45 + 0.55 * clamp((x + 42) / 122) < p.gone * 1.06 - 0.03);

  // THE DARK OF THE FOG, its hindquarters' own shape as far as they have come together
  if (g > 0.12 && p.gone < 0.75 && !into(-18, 0.5)) {
    const R = TRUNK.slice(4), sh = mixn(0.5, 0.9, sm(g)) * (1 - p.gone * 0.8);
    const back = mul(p.wind, (1 - g) * 0.7);
    a.loft('core', fogd, R.map((r, i) => Array.from({ length: NC }, (_, j) => add(B(section(r[0], r[1], r[2] * sh, r[3] * sh, r[4] * sh, j)), mul(back, (i / 5) ** 2)))), { cap: [true, true] });
  }
  // ITS TRUNK: a deep breast, whole to its last rib, its hide torn off there in long rags
  for (let i = 0; i < TRUNK.length - 1; i++) {
    const [x0, x1] = [TRUNK[i][0], TRUNK[i + 1][0]];
    for (let j = 0; j < NC; j++) {
      const h = hash(i, j, 31), xm = (x0 + x1) / 2;
      if (!coat(xm, h) || eaten(xm, h) || solid < 0.12) continue;
      const q = (x: number, jj: number): V3 => B(trunkAt(x, jj));
      const lo = j >= 4 && j <= 7;
      a.quad('trunk', lo ? under : hide, q(x0, j), q(x1, j), q(x1, j + 1), q(x0, j + 1));
      // (its edge: rags of hide blown back over the fog)
      if (!coat((x1 + (TRUNK[i + 2]?.[0] ?? x1 - 8)) / 2, hash(i + 1, j, 31))) {
        const m = B(trunkAt(x1 + 3, j + 0.5, 1.04)), n = J.dir(B, [x1, 0, 64], sub(trunkAt(x1, j + 0.5), [x1, 0, 64]));
        lock(a, `rag${j}`, lo ? under : hide, m, norm(add(J.dir(B, [x1, 0, 64], [-1, 0, 0]), mul(n, 0.05))), n, (15 + 11 * hash(j, 3, 32)) * K, 8.6 * K, 0.8, -0.02, 0.95);
      }
    }
  }
  if (coat(40, 0.5) && !eaten(40, 0.4) && solid > 0.12) for (let j = 0; j < NC; j++) a.tri('trunk', under, B([41, 0, 64]), B(trunkAt(40, j)), B(trunkAt(40, j + 1)));
  // (wet locks lying along its flank, large and few)
  for (let r = 0; r < 4 + Math.round(3 * wh); r++) for (let j = 0; j < NC; j++) {
    const x = 20 - r * 8.5 + (j % 2) * 4, h = hash(r, j, 41);
    if (j >= 5 && j <= 6) continue;
    if (!coat(x - 4, hash(r, j, 42)) || eaten(x - 4, h) || solid < 0.3) continue;
    const c = trunkAt(x, j + 0.5, 1.02), n = J.dir(B, [x, 0, 64], sub(c, [x, 0, 64])), d = norm(add(J.dir(B, c, [-1, 0, 0]), add(mul(n, 0.07), [0, 0, j === 0 || j === 11 ? 0 : -0.28 - 0.12 * h])));
    lock(a, `flank${r % 2}${j}`, j >= 4 && j <= 7 ? under : hide, B(c), d, n, (13 + 5 * h) * K, 8.2 * K, 0.9, (h - 0.5) * 0.09, 0.7);
  }

  // ITS HINDQUARTERS' OWN HAIR, as far as they have come together: long strands of the dark of the fog, drawn out along the wind, few; the fog lies over them
  const tight = sm(clamp(g * 1.12)), w1 = norm(p.wind);
  for (let r = 0; r < 5; r++) for (let j = 0; j < NC; j += 1) {
    const x = 5 - r * 8.6 - (j % 2) * 4.3, s = r * NC + j, h = hash(s, 3, 52), h2 = hash(s, 2, 51);
    if (coat(x + 5, hash(s, 4, 52) * 0.6) || h > 0.3 + tight * 0.62 || (p.gone > 0 && h2 < p.gone * 1.2) || into(x, h)) continue;
    const c = trunkAt(Math.max(-38, x), j + 0.5, 1.0), n = J.dir(B, [c[0], 0, 64], sub(c, [c[0], 0, 64])), top = j === 0 || j === 11 || j === 1 || j === 10;
    const o = add(add(B(c), mul(n, (1 - tight) * 5 * h * K)), mul(p.wind, (1 - tight) * h2)), d = norm(add(add(w1, mul(n, 0.1 + 0.07 * wave(0.7, h2))), [0, 0, -0.16 * tight - (j > 2 && j < 9 ? 0.25 : 0)]));
    lock(a, `strand${r}_${j}`, h2 > 0.55 || !top ? fogd : fog, o, d, n, (24 + 15 * h2) * (1 + 0.6 * (1 - tight)) * K, (7 + 3.5 * h) * K, 1.2, (h - 0.5) * 0.12 + (top ? -0.02 : -0.05), 0.5);
  }

  // ITS LEGS. The fore ones solid: a heavy shoulder, a forearm like a bough, a great paw. The hind ones fog, haunch and hock, as far as it needs them
  const side = J.dir(B, MID, [0, 1, 0]);
  const limb = (name: string, m: number, ps: { p: V3; x: number; y: number; o?: number }[], ref: V3, dk = 0): void => a.loft(name, m, along(ps.map((q) => ({ p: q.p, x: q.x * K, y: q.y * K, o: (q.o ?? 0) * K })), ref, 7, 12), { cap: [true, true], dk: () => dk });
  const pawOf = (name: string, m: number, wrist: V3, at: V3, fw: V3, big: number, out: number, top: V3 = [0, 0, 1]): void => {
    const lf = norm(cross(top, fw), [0, 1, 0]), up = cross(fw, lf), P = (x: number, y: number, z: number): V3 => add(at, add(mul(fw, x * big * K), add(mul(lf, y * big * K), mul(up, z * big * K))));
    a.loft(`${name}pad`, m, [[P(-4, -3, 0.4), P(-4, 3, 0.4), P(-3.6, 2.4, 4.4), P(-3.6, -2.4, 4.4)], [P(1, -4.6, 0), P(1, 4.6, 0), P(0.4, 3.4, 6), P(0.4, -3.4, 6)], [P(5, -4.8, 0), P(5, 4.8, 0), P(4.4, 3.6, 4), P(4.4, -3.6, 4)]], { cap: [true, true] });
    void wrist;
    for (let i = 0; i < 4; i++) {
      const y = (i - 1.5) * (2.5 + 0.8 * out), x = i === 1 || i === 2 ? 1.6 : 0, sp = (i - 1.5) * 0.7 * out;
      a.loft(`${name}toe${i}`, m, [[P(3 + x, y - 1.3, 0), P(3 + x, y + 1.3, 0), P(3 + x, y + 1, 4), P(3 + x, y - 1, 4)], [P(7.4 + x, y + sp - 1.3, 0), P(7.4 + x, y + sp + 1.3, 0), P(6.8 + x, y + sp + 0.9, 3), P(6.8 + x, y + sp - 0.9, 3)]], { cap: [true, true] });
      const c0 = P(7 + x, y + sp, 1.9), c1 = P(9.6 + x + 2.8 * out, y + sp * 1.7, 1.4 - 0.6 * out), c2 = P(10.6 + x + 6.4 * out, y + sp * 2.3, 0.1 - 2.2 * out);
      if (m !== fogd) a.loft(`${name}claw${i}`, claw, along([{ p: c0, x: 1.0 * big * K, y: 0.8 * big * K }, { p: c1, x: 0.85 * big * K, y: 0.62 * big * K }, { p: c2, x: 0.12, y: 0.12 }], up, 4, 45), { cap: [true, true] });
    }
  };
  const fwd = J.dir(B, MID, [1, 0, 0]), lm = clamp(p.limp ?? 0);
  // (limp: its paw lies on its side in the leg's own line, its back to where its head is)
  const laid = (fw: V3, k: number): { fw: V3; top: V3 } | null => (lm ? { fw: norm(lerp3(fw, add(strewn(J, k), [0, 0, -0.12]), lm)), top: norm(lerp3([0, 0, 1], add(mul(norm([fwd[0], fwd[1], 0], [1, 0, 0]), 0.75), [0, 0, 0.7]), lm)) } : null);
  const leg = (s: number, hind: boolean): void => {
    const nm = `leg${hind ? 'H' : 'F'}${s > 0 ? 'L' : 'R'}`, at0 = hind ? (s > 0 ? p.pawHL : p.pawHR) : s > 0 ? p.pawFL : p.pawFR, at = J.paw(hind ? [at0[0], at0[1] * 1.26, at0[2]] : at0), foot = mul(at, K);
    const rest = hind ? (s > 0 ? WA_STAND.pawHL : WA_STAND.pawHR) : s > 0 ? WA_STAND.pawFL : WA_STAND.pawFR;
    const aloft = clamp((at[2] - 2) / 24);
    if (!hind) {
      if (eaten(26, 0.35 + 0.1 * s) || (p.ghost > 0.6 && p.claws < 0.9)) return;
      // (in its cloud: only the one that strikes)
      if (p.ghost > 0.93 && at[2] < 1 && at[0] < 40) return;
      const m = hide, slide = clamp((at[0] - p.root[0] - rest[0]) / 34, -1, 1) * 5;
      const blade = B([16 + slide, s * 9.5, 87 - Math.abs(slide) * 0.3]), { sh, el, wr, paw: pf, fl } = foreOf(J, p, s);
      // (its paw bent back at the wrist as it swings, thrown forward as it strikes)
      const down: V3 = norm(add(mul(fl, 1), [0, 0, -0.55 * aloft * (1 - p.claws * 0.5)]));
      const d1 = norm(sub(el, sh));
      // (its shoulder blade under the hide, higher than its back, sliding as it goes)
      const n = mul(side, s), pl: V3[] = [blade, add(lerp3(blade, sh, 0.35), mul(fwd, 9.5 * K)), add(sh, add(mul(fwd, 9 * K), mul(d1, 5 * K))), add(sh, add(mul(fwd, -3 * K), mul(d1, 11 * K))), add(lerp3(blade, sh, 0.75), mul(fwd, -10 * K)), add(lerp3(blade, sh, 0.2), mul(fwd, -8.5 * K))];
      const c = add(lerp3(blade, sh, 0.56), mul(n, 7.4 * K));
      const arm = p.ghost > 0.93;
      if (!arm) pl.forEach((q, i) => { const e = pl[(i + 1) % 6]; a.tri(`${nm}blade`, m, c, s > 0 ? q : e, s > 0 ? e : q, i === 0 || i === 5 ? 0.05 : 0); });
      if (!arm) limb(`${nm}up`, m, [{ p: add(sh, mul(d1, -5 * K)), x: 11, y: 7 }, { p: lerp3(sh, el, 0.45), x: 10.4, y: 7 }, { p: lerp3(sh, el, 1.02), x: 7.6, y: 6.2, o: -0.8 }], fwd);
      limb(`${nm}lo`, m, [{ p: lerp3(el, wr, -0.06), x: 7.2, y: 6 }, { p: lerp3(el, wr, 0.24), x: 7.8, y: 6.2 }, { p: lerp3(el, wr, 0.75), x: 5.4, y: 4.9 }, { p: wr, x: 5.9, y: 5.4 }], fwd);
      limb(`${nm}pa`, m, [{ p: lerp3(el, wr, 0.96), x: 5.9, y: 5.4 }, { p: lerp3(wr, pf, 0.6), x: 5.4, y: 5.8 }], fwd);
      const ly = laid(down, s > 0 ? -0.35 : 0.1);
      pawOf(nm, m, wr, pf, ly?.fw ?? down, 1.32, p.claws, ly?.top);
      // (feathers of wet hair behind the forearm)
      for (let i = 0; i < 3; i++) lock(a, `${nm}hair${i}`, slate, lerp3(el, wr, 0.02 + i * 0.27), norm(add(add(mul(fwd, -0.5), [0, 0, -1]), mul(p.lag, 0.03))), mul(n, 1), (11 - i * 1.5) * K, 6 * K, 0.7, -0.02);
      return;
    }
    if (g < 0.2 || p.gone > 0.55 || into(-24, 0.4 + 0.1 * s)) return;
    const hold = clamp((g - 0.2) / 0.5), hip = B([-25, s * 13.5, 62]);
    const fl = norm([fwd[0], fwd[1], 0], [1, 0, 0]);
    const hks: V3 = add(foot, add(mul(fl, (-8.5 - 2 * aloft) * K), [0, 0, (19 - 3 * aloft) * K])), hk0 = lm ? lerp3(hks, add(foot, add(mul(strewn(J, s > 0 ? 0.5 : 0.25), -19 * K), [0, 0, 3 * K])), lm) : hks;
    const r = reach(hip, hk0, 26 * K, 27 * K, add(mul(fwd, 1), mul(side, s * 0.2))), hk = r.end, kn = r.mid, pf = add(foot, sub(r.end, hk0));
    const fur = wh > 0.45, m = fur ? hide : fogd, z = mixn(0.72, 1, hold) * (fur ? 1.08 : 1);
    limb(`${nm}up`, m, [{ p: add(hip, [0, 0, 6 * K]), x: 11 * z, y: 6 * z }, { p: lerp3(hip, kn, 0.4), x: 12 * z, y: 7 * z, o: -1.5 }, { p: lerp3(hip, kn, 1), x: 6.4 * z, y: 5 * z }], fwd);
    limb(`${nm}lo`, m, [{ p: lerp3(kn, hk, -0.05), x: 6 * z, y: 4.8 * z }, { p: lerp3(kn, hk, 0.4), x: 4.8 * z, y: 3.8 * z }, { p: hk, x: 3.8 * z, y: 3.2 * z }], fwd);
    limb(`${nm}pa`, m, [{ p: add(hk, mul(norm(sub(hk, pf)), 2 * K)), x: 4 * z, y: 3.2 * z }, { p: lerp3(hk, pf, 0.75), x: 3.6 * z, y: 3.6 * z }], fwd);
    const ly = laid(fl, s > 0 ? 0.3 : 0.1);
    if (g > 0.34) pawOf(nm, m, hk, pf, ly?.fw ?? fl, 1.1 * z, fur ? p.claws * 0.5 : 0, ly?.top);
    // (its haunch and its hock clothed in fog, lock over lock)
    const n = mul(side, s);
    for (let i = 0; i < 9; i++) {
      const thin = i % 3 === 0;
      const u = [0.02, 0.05, 0.3, 0.34, 0.6, 0.66, 0.92, 1.05, 1.3][i], o = u <= 1 ? lerp3(hip, kn, u) : lerp3(kn, hk, u - 1), w = [11, 11, 12, 11, 9, 9, 8, 7, 6][i], fr = [6, -5, 5, -7, 3, -7, 1, -3, -2][i];
      const q = add(add(o, mul(n, (5.6 - u * 1.2) * z * K)), mul(fwd, fr * K));
      const h = hash(i, s + 3, 57);
      if (h > hold * 0.8 + 0.42 || (fur && u > 0.7)) continue;
      // (hide: its hair lies along the thigh)
      if (fur) { lock(a, `${nm}h${i}`, thin ? slate : hide, q, norm(add(mul(fwd, -0.55), mul(norm(sub(kn, hip)), 0.8))), n, (12 + 5 * h) * K, w * 0.8 * K, 1, (h - 0.5) * 0.1 - 0.02); continue; }
      lock(a, `${nm}h${i}`, thin ? fog : fogd, add(q, mul(p.wind, (1 - hold) * h * 0.8)), norm(add(add(mul(norm(p.wind), 0.75 + (1 - hold)), [0, 0, -0.95]), mul(n, 0.05))), n, (19 + 8 * h) * K, w * 0.8 * K, 1.2, (h - 0.5) * 0.1 - 0.02);
    }
    for (let i = 0; i < (fur ? 2 : 4); i++) lock(a, `${nm}k${i}`, fur ? slate : fogd, add(lerp3(kn, hk, 0.25 + i * 0.25), mul(n, 3 * K)), norm(add(mul(norm(p.wind), 1), [0, 0, -0.7])), n, (11 - i) * K, 6 * K, 0.8);
  };
  for (const s of [1, -1]) { leg(s, true); leg(s, false); }

  // ITS NECK, thick as its breast; its mane on it in wet locks like slate, row over row from the skull to the withers
  const nk: readonly (readonly [number, number, number, number])[] = [[27, 66, 13, 17], [35, 69, 12.4, 15], [43, 72, 10.4, 12], [50, 74, 8.8, 9.6]];
  const neckAt = (i: number, deg: number, out = 1): V3 => { const [x, z, w, h] = nk[i], c = Math.cos(deg * D), q = Math.sin(deg * D); return [x - q * 3, c * w * out, z + q * h * out]; };
  const neckHere = !eaten(56, 0.62) && (solid > 0.1);
  if (neckHere) a.loft('neck', hide, nk.map((_, i) => Array.from({ length: 10 }, (_x, j) => N(neckAt(i, j * 36 + 18)))), { cap: [true, true] });
  const bris = clamp(p.bristle);
  if (neckHere) for (let r = 5; r >= 0; r--) {
    const cnt = [9, 10, 11, 12, 11, 9][r];
    for (let i = 0; i < cnt; i++) {
      const h = hash(r, i, 61), deg = -118 + ((i + 0.5 + (r % 2) * 0.35) / cnt) * 326, up = Math.sin(deg * D), rr = r * 0.62;
      const k = Math.min(2, Math.floor(3 - rr)), u = clamp(3 - rr - k, 0, 1);
      const on = r < 5 ? N(lerp3(neckAt(Math.max(0, k), deg, 1.03), neckAt(Math.max(0, k) + 1, deg, 1.03), r > 4 ? 0 : u)) : B([20, Math.cos(deg * D) * 14, 66 + up * 18]);
      if (eaten(58 - r * 9, h) || (p.ghost > 0.5 && h < p.ghost * 0.7)) continue;
      const n = norm(sub(on, N([43 - r * 3.4, 0, 71 - r])));
      if (r === 5 && up < -0.1) continue;
      const L = [11, 14, 17, 20, 22, 22][r] * (0.86 + 0.4 * h) * (up > 0.75 ? 1.05 : 1), back = J.dir(N, NECK, [-1, 0, 0]);
      const d = norm(add(add(add(mul(back, 1), mul(n, 0.2 + bris * (up > 0 ? 0.75 : 0.3))), [0, 0, -0.55 * (1 - Math.max(0, up)) + 0.12 * bris]), mul(p.lag, 0.045)));
      lock(a, `mane${r}_${i}`, slate, on, d, n, L * K, (9.6 + 2.4 * h) * K, 1.5 + bris, (h - 0.5) * 0.12, 0.7);
    }
  }

  // ITS HEAD: a long heavy skull, flat on top, a brow like a shelf; black lips; real teeth
  const face = !eaten(74, 0.72) && p.ghost < 0.93;
  if (face || (p.eyes > 0.05 && (p.ghost >= 0.93 || p.gone > 0.5))) headOf();
  function eyeOf(s: number): void {
    // (in its death one goes out, then the other)
    const lid = clamp(p.lid ?? 0), lit = p.eyes * (p.gone > 0.985 && s < 0 ? 0 : 1) * (1 - 0.45 * lid), z = 0.72 + 0.4 * lit, E = (x: number, y: number, z1: number): V3 => H([x, s * y, z1]);
    if (lit < 0.05) return;
    a.quad(`eye${s}`, eye, E(19.4, 5.9, 1.2), E(13.4, 9.1, 0.6 - 0.7 * z), E(5, 12, 5.9 - 1.6 * lid), E(11.6, 9.4, (5.4 + 1.9 * z) * (1 - lid) + (2.6 - 0.7 * z) * lid));
    a.glows.push({ a: E(15, 9.4, 3.4), b: E(10, 11, 4.6), r: (4 + 2.4 * lit) * K, k: 0.62 * lit });
  }
  function headOf(): void {
    const sec = (x: number, z: number, w: number, up: number, dn: number, flat = 0.72): V3[] => ([[0.45, 1], [1, flat * 0.62], [1.02, -0.25], [0.72, -1], [-0.72, -1], [-1.02, -0.25], [-1, flat * 0.62], [-0.45, 1]] as const).map(([y, q]) => H([x, y * w, z + (q > 0 ? q * up : q * dn)]));
    const sn = p.snarl, jw = p.jaw;
    if (!face) { for (const s of [1, -1]) eyeOf(s); return; }
    a.loft('skull', hide, [sec(-5, 1.5, 7.4, 7.4, 7), sec(1, 2.4, 9.8, 8.4, 7.2), sec(8, 2.6, 9.2, 7.8, 6.4), sec(14, 1.8, 6.6, 6, 4.8)], { cap: [true, true] });
    // (its muzzle: a flat bridge, long sides; its nose black and wet)
    a.loft('muzzle', hide, [sec(12.5, 1, 6.2, 5.8, 4.4), sec(18, -0.2, 4.9, 4.6, 3.6), sec(26, -0.9, 4.3, 3.8, 3.2), sec(32, -1.4, 3.9, 3.3, 2.8), sec(34.5, -1.7, 2.8, 2.4, 2.4)], { cap: [false, true] });
    a.loft('nose', lip, [sec(31.6, 0.7, 2.9, 1.7, 1.6), sec(35.2, -0.1, 2.8, 1.8, 1.8), sec(36.8, -0.6, 1.8, 1.2, 1.4)], { cap: [true, true] });
    for (const s of [1, -1]) {
      // (the wrinkles of its snarl; its black lip drawn up off its teeth)
      for (let i = 0; i < 3; i++) a.quad(`wrinkle${s}${i}`, hide, H([15.5 + i * 4.6, s * 5.2, 3.6 - i * 0.9 + sn]), H([19 + i * 4.6, s * (4.9 - i * 0.2), 2.4 - i * 0.7 + sn]), H([18.4 + i * 4.6, s * (5.6 - i * 0.3), -0.8 - i * 0.2 + sn * 1.4]), H([15.2 + i * 4.6, s * (5.8 - i * 0.2), 0.6 - i * 0.4 + sn * 1.2]), 0.07 - i * 0.02);
      const lipz = -3.4 + sn * 1.9, edge: V3[] = [[8, 7.6, -3.6], [14, 6.6, lipz - 0.6], [21, 5.3, lipz], [28, 4.7, lipz - 0.4], [33.5, 3.6, lipz - 0.5]].map(([x, y, z]) => H([x, s * y, z]));
      const low: V3[] = [[7, 7.2, -5.6], [14, 6.6, lipz - 2.6], [21, 5.2, lipz - 1.7], [28, 4.6, lipz - 2], [34, 3.4, lipz - 2]].map(([x, y, z]) => H([x, s * y, z]));
      a.loft(`lip${s}`, lip, [edge, low].map((e) => (s > 0 ? e : [...e].reverse())), { open: true });
      // (its cheek: hair swept back from the corner of its jaws)
      for (let i = 0; i < 5; i++) { const h = hash(i, s + 2, 71); lock(a, `cheek${s}${i}`, i % 2 ? slate : hide, H([4 - (i % 2) * 5, s * 8.6, 4.2 - i * 2.6]), norm(add(add(J.dir(H, [0, 0, 0], [-1, 0, 0]), J.dir(H, [0, 0, 0], [0, s * 0.42, -0.3 - i * 0.12])), mul(p.lag, 0.03))), J.dir(H, [0, 0, 0], [0, s, 0.1]), (12 + 5 * h) * K, 7 * K, 1.2, (h - 0.5) * 0.1); }
      // ITS TEETH: the great one behind the nose, the row behind it, the shearing one at the back
      const T = (F: (q: V3) => V3, n: string, x: number, y: number, z: number, l: number, w: number, fw = 0): void => { const o = F([x, s * y, z]), e = F([x + fw, s * (y + 0.3), z + l]), u = mul(J.dir(F, [x, 0, 0], [1, 0, 0]), w * K), v = mul(J.dir(F, [x, 0, 0], [0, 1, 0]), w * 0.7 * K); a.loft(`${n}${s}${x}`, tooth, [[sub(o, u), add(o, v), add(o, u), sub(o, v)], [e, e, e, e]]); };
      const show = 0.55 + 0.45 * Math.max(sn, jw);
      T(H, 'ut', 30.4, 3.7, -3, -8.6 * show, 1.6, -0.4);
      T(H, 'ut', 33.6, 2.2, -3.4, -3 * show, 0.9); T(H, 'ut', 26, 4.4, -3, -3.4 * show, 1.4); T(H, 'ut', 22.4, 4.8, -3, -3.8 * show, 1.5); T(H, 'ut', 18.4, 5.4, -3, -5 * show, 1.9); T(H, 'ut', 14, 5.8, -3.2, -3.6 * show, 1.6);
      T(J.J, 'lt', 31, 3.1, -5.6, 7.6 * show, 1.4, 0.6); T(J.J, 'lt', 27, 3.9, -5.8, 3 * show, 1.3); T(J.J, 'lt', 23, 4.3, -5.8, 3.3 * show, 1.5); T(J.J, 'lt', 18.6, 4.8, -5.8, 4.2 * show, 1.7);
      // ITS EYE: deep under the brow, a slant of fire in a black pit
      const E = (x: number, y: number, z: number): V3 => H([x, s * y, z]);
      a.quad(`pit${s}`, pit, E(20.6, 4.7, 2.6), E(18, 6.7, -1.4), E(3.6, 11.2, 2.2), E(4.6, 10, 9.2), -0.4);
      eyeOf(s);
      const br: V3[][] = [[E(18, 3, 5.4), E(18.4, 5.8, 4.4), E(17.4, 5.8, 5.8)], [E(12, 5, 9.6), E(11.6, 9.4, 7.2), E(10.6, 8.6, 9.2)], [E(4, 5, 11), E(4.6, 11.2, 8.8), E(3.6, 9.4, 10.8)]];
      a.loft(`brow${s}`, hide, br.map((e) => (s > 0 ? e : [...e].reverse())), { cap: [true, true], dk: () => 0.03 });
      // ITS EARS: broad at the root, torn, laid back
      const e = p.ears, tip = H([-7 - 13 * e, s * (9 + 4 * e), 23 - 11 * e]), r0 = E(3.4, 5, 8.6), r1 = E(0, 11, 5), r2 = E(-4.6, 6.2, 8), nick = lerp3(r1, tip, 0.55);
      a.tri(`ear${s}`, hide, r0, s > 0 ? r2 : tip, s > 0 ? tip : r2, 0.05);
      a.tri(`ear${s}`, pit, r0, s > 0 ? tip : r1, s > 0 ? r1 : tip, 0.02);
      a.tri(`ear${s}`, hide, r1, s > 0 ? nick : r2, s > 0 ? r2 : nick, -0.03); a.tri(`ear${s}`, hide, nick, s > 0 ? tip : r2, s > 0 ? r2 : tip, -0.03);
    }
    // (the roof of its mouth; its lower jaw; its tongue)
    a.quad('roof', gum, H([8, -6, -3.4]), H([8, 6, -3.4]), H([32, 3, -3.2]), H([32, -3, -3.2]), -0.1);
    const Q = J.J, js = (x: number, w: number, top: number, dn: number): V3[] => [Q([x, w, top]), Q([x, w * 0.9, top - dn * 0.6]), Q([x, w * 0.4, top - dn]), Q([x, -w * 0.4, top - dn]), Q([x, -w * 0.9, top - dn * 0.6]), Q([x, -w, top])];
    a.loft('jaw', hide, [js(3, 7, -4.4, 5.4), js(10, 6.2, -5, 5.2), js(20, 4.9, -5.6, 4), js(29, 3.9, -5.8, 3.2), js(33, 2.6, -5.8, 2.2)], { cap: [true, true] });
    a.loft('jawlip', lip, [-1, 1].map((s) => [[4, 7.1, -4.2], [12, 6.2, -4.9], [21, 5.1, -5.4], [30, 4, -5.6], [33.6, 1.2, -5.6]].map(([x, y, z]) => Q([x, s * y, z]))), { open: true });
    if (p.tongue && lm > 0.4) {
      // (he lies: it has fallen out between his teeth, down to the floor, and lies there before his jaws, its end curled over)
      const u = p.tongue, lo = J.dir(Q, [0, 0, 0], [0, 1, 0])[2] > 0 ? -1 : 1, o = Q([7, lo * 1.5, -4]), fw = add(J.dir(H, [0, 0, 0], [1, 0, 0]), mul(J.dir(Q, [0, 0, 0], [1, 0, 0]), 1.3)), run = norm([fw[0], fw[1], 0], [1, 0, 0]), cn = J.dir(Q, [0, 0, 0], [0, 0, -1]), chin = norm([cn[0], cn[1], 0], run), wide = norm(cross([0, 0, 1], run));
      const go = clamp(u / 0.6), row = (d0: number, z1: number, c: number, w: number, q = 0.8): V3[] => { const d = d0 * (0.45 + 0.55 * go), m: V3 = [o[0] + (run[0] * d + chin[0] * c * go) * K, o[1] + (run[1] * d + chin[1] * c * go) * K, mixn(o[2] + fw[2] * 0.5 * d * K, z1, go)]; return [add(m, mul(wide, w * K)), add(m, [0, 0, q * K]), add(m, mul(wide, -w * K))]; };
      a.loft('tongue', gum, [row(4, o[2], 0, 3), row(13, mixn(o[2], 2.4 * K, 0.6), 0.4, 3.6), row(22, 2.4 * K, 0.8, 4), row(29 + u, 1.5 * K, 1.4, 4.3), row(33 + 3 * u, 1 * K, 3, 4), row(36 + 5 * u, 0.8 * K, 5.6, 3), row(37 + 6 * u, 0.7 * K, 8, 1.2)], { open: true, dk: () => 0.12 });
    }
    else if (p.tongue) {
      // (out over its lower lip, and from there it hangs, whichever way its head is held)
      const u = p.tongue, row = (c: V3, w: number, up: V3): V3[] => [add(c, mul(side, w * K)), add(c, up), add(c, mul(side, -w * K))], lipAt = Q([29.5, 2.4, -2.2]), out = J.dir(Q, [0, 0, 0], [1, 0, 0]), flat = norm([out[0], out[1], 0], [1, 0, 0]), bow: V3 = mul(flat, 0.9 * K);
      a.loft('tongue', gum, [row(Q([9, 0, -3.6]), 3.2, [0, 0, 0.8 * K]), row(Q([20, 1.4, -2.6]), 3.4, [0, 0, 0.8 * K]), row(lipAt, 3.3, bow), ...[[2.6, 3.4], [3.4, 8 + 2 * u], [2.6, 12 + 4 * u], [1.4, 14.5 + 5 * u]].map(([f, d], q) => row(add(lipAt, add(mul(flat, f * K), [0, 0, -d * K])), [3.3, 3.2, 2.5, 1][q], bow))], { open: true, dk: () => -0.16 });
    }
    else if (jw > 0.2) { a.loft('tongue', gum, [[6, 0, -4.6], [14, 0, -4], [22, 0, -4.2 + jw], [29, 0, -5.4 + jw * 1.2]].map(([x, , z], i) => [Q([x, 2.8 - i * 0.25, z]), Q([x, 0, z - 0.8]), Q([x, -2.8 + i * 0.25, z])]), { open: true, dk: () => 0.16 }); }
    for (let i = 0; i < 3; i++) lock(a, `beard${i}`, slate, Q([8 - i * 4, 0, -10]), norm(add(add(J.dir(Q, [0, 0, 0], [-1, 0, 0]), [0, 0, -0.75]), mul(p.lag, 0.04))), side, (11 + i * 2) * K, 7 * K, 0.8, -0.03);
  }

  // ITS TAIL: a brush of fog, long, its hairs run out into the air
  const ts = (p.tailSide ?? 0) * D, bk = J.dir(B, MID, [-Math.cos(ts), -Math.sin(ts), 0]), pts: V3[] = [B([-34, 0, 65])];
  for (let i = 0; i < 5; i++) { const an = (-62 + p.tailUp + i * 13 + wave(0.5, -i * 0.14) * 6) * D; pts.push(add(add(pts[i], mul(norm(add(mul(bk, Math.cos(an)), add([0, 0, Math.sin(an)], mul(w1, (0.35 + (1 - g) * 0.9) * (1 - 0.8 * wh))))), 11.5 * K)), mul(p.tailLag, 0.05 * (i + 1)))); }
  if (p.gone < 0.4) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    if (into(-38 - i * 8, 0.5)) continue;
    const h = hash(i, j, 81), dirT = norm(sub(pts[i + 1], pts[i])), up = norm(cross(dirT, side)), ang = (j / 4) * Math.PI * 2 + i, n = add(mul(side, Math.cos(ang)), mul(up, Math.sin(ang)));
    if (g < 0.35 && h > 0.35 + g) continue;
    lock(a, `tail${i}_${j}`, wh > 0.45 ? (h > 0.5 ? slate : hide) : h > 0.45 ? fogd : fog, add(pts[i], mul(n, [2.4, 4, 4, 2.4][i] * K)), norm(add(dirT, mul(n, 0.1))), n, (22 + 8 * h) * K, [6, 8, 8, 6][i] * K, 1.2, (h - 0.5) * 0.12);
  }

  // THE WEATHER BEHIND IT: fog lying close over its haunches, pouring off its ribs, its back and its tail and drawn away along the wind
  const left = 1 - clamp((p.gone - 0.55) / 0.45), loose = 1 - tight, wl = len(p.wind), front = Math.max(p.ghost, p.gone);
  // (gone into it whole: a bank of it, where it stood and before it, its eyes in it)
  if (p.ghost > 0.6 && p.gone === 0) for (let i = 0; i < 22; i++) { const h = hash(i, 1, 96), h2 = hash(i, 2, 96), q = p.ghost - 0.6; puff(add(B([mixn(-34, 74, i / 21), (h - 0.5) * 44, 24 + 58 * h2]), [0, 0, wave(0.6, h) * 3 * K]), mul(w1, (15 + 9 * h) * K), (10 + 5 * h2) * K, Math.min(0.62, q * 1.6)); }
  // (over the haunches and down the hind legs: it is thickest where its hide ends)
  for (let i = 0; i < 26; i++) {
    if (veil > 0 && into(mixn(6, -40, i / 25), 0.5)) continue;
    const h = hash(i, 1, 90), h2 = hash(i, 2, 90), x = mixn(6, -40, i / 25) + front * 34 * h, j = Math.floor(h2 * NC), q = B(trunkAt(clamp(x, -38, 38), j, 0.92 + 0.1 * h));
    puff(add(q, mul(p.wind, (0.2 + 0.9 * loose) * (0.5 + h))), mul(w1, (13 + 7 * h) * (1 + loose) * K), (6.5 + 3 * h2) * K, (0.46 + 0.2 * wave(0.5, h)) * left * (1 - wh));
  }
  if (g > 0.15) for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const h = hash(i, s + 2, 94), q = J.paw(s > 0 ? p.pawHL : p.pawHR), top = B([-26, s * 9, 60]); puff(add(lerp3(top, mul(q, K), i / 4.4), mul(w1, (2 + 5 * h) * K)), add(mul(w1, 9 * K), [0, 0, -4 * K]), (5.5 - i * 0.3) * K, 0.46 * left * clamp(g * 1.6) * (1 - wh)); }
  for (let i = 0; i < 5; i++) puff(add(pts[i], mul(p.wind, 0.15 * i)), mul(norm(sub(pts[i + 1], pts[i])), (12 + 2 * i) * K), [6, 8.5, 9, 8, 6][i] * K, [0.7, 0.75, 0.7, 0.55, 0.42][i] * left * (1 - 0.8 * wh));
  // (what is carried off: each rag its own way, thinner the further)
  for (let i = 0; i < 40; i++) {
    const h = hash(i, 1, 91), h2 = hash(i, 2, 91), h3 = hash(i, 3, 91), life = turns(0.5 + 0.4 * h3, h);
    if (h2 > 0.55 + 0.45 * Math.max(loose, front)) continue;
    const x = mixn(2, -38, h3) + front * 66 * hash(i, 5, 91), j = Math.floor(h2 * NC * 3.7) % NC, fall = h2 > 0.35 && h < 0.45 ? -20 : 9 * (h - 0.2);
    const o = add(B(trunkAt(clamp(x, -38, 38), j, 1.0)), add(mul(p.wind, 0.3 + life * (1.5 + 2.4 * loose + 1.4 * front)), [0, wave(0.5, h) * 2.5 * K * life, life * fall * K]));
    const fade = Math.min(1, life / 0.15) * (1 - life) ** 0.8;
    puff(o, mul(norm(add(p.wind, [0, (h - 0.5) * 8, (h3 - 0.5) * 9])), (12 + 12 * h2 + wl * 0.25 * loose) * K), (4.5 + 5 * h3) * (1 + 0.5 * life) * K, 0.85 * fade * left * (1 - 0.75 * wh));
  }
  // (and low on the floor round its feet, for it to be read against)
  const low = (p.rimless && !p.gone ? 0 : 1 - clamp((p.gone - 0.75) / 0.25)) * (p.floor ?? 1);
  if (low > 0) for (let i = 0; i < 34; i++) {
    const h = hash(i, 6, 93), h2 = hash(i, 7, 93), an = (i / 34) * Math.PI * 2 + h, dr = turns(0.5, h2), r = 16 + 38 * h;
    const c: V3 = [(p.root[0] - 6 + Math.cos(an) * r * 1.3 - dr * 26) * K, (p.root[1] + Math.sin(an) * r * 0.9) * K, (1 + 3 * h2) * K];
    puff(c, [-(16 + 12 * h) * K, (h - 0.5) * 12 * K, 0], (7 + 5 * h2) * K, 0.3 * Math.sin(dr * Math.PI) * low);
  }
  // (as it runs: off its withers, its back and its brush, drawn out long along the wind, thick where it leaves the hair, thinner the further)
  const st = clamp(p.stream ?? 0) * (1 - clamp(veil * 1.6));
  // (a dozen rags, each let go of at a place of its own from the withers to the tail, long and thin, gaps between them; never one sheet: that were a wing)
  if (st > 0) for (let i = 0; i < 15; i++) {
    const h = hash(i, 1, 101), h2 = hash(i, 2, 101), h3 = hash(i, 3, 101), life = turns(i % 3 ? 1.0 : 1.6, h), x = mixn(17, -39, (i + 0.4 * h2) / 14.4), j = [0, 11, 1, 10, 0][i % 5];
    const from = add(B(trunkAt(clamp(x, -38, 38), j, 1.0)), [0, 0, 1.5 * K]), fade = Math.min(1, life / 0.08) * (1 - life) ** 0.7, up = (h2 - 0.25) * 16 * life * K;
    for (let q = 0; q < 3; q++) puff(add(from, add(mul(p.wind, life * (1.1 + 0.9 * h) + q * 0.30), [0, (h3 - 0.5) * 12 * K * life, up + q * 1.2 * K])), mul(norm(p.wind), (11 + 5 * h - q * 2) * K), (3.5 - 0.8 * q + 1.2 * h3) * K, [0.95, 0.8, 0.6][q] * fade * st);
  }
  if (st > 0) for (let i = 1; i < 5; i++) puff(add(pts[i], mul(p.wind, 0.16 * i)), mul(norm(sub(pts[i + 1], pts[i])), (13 + 2 * i) * K), [0, 4, 5, 4.6, 3.6][i] * K, [0, 0.42, 0.55, 0.5, 0.4][i] * st);
  // (where it goes into the mist: its hair is mist there, all round it, rags of it drawn forward)
  if (veil > 0 && veil < 1) for (let i = 0; i < 26; i++) {
    const h = hash(i, 1, 105), h2 = hash(i, 2, 105), X = 96 - 158 * veil, x = X + (h - 0.35) * 26, up = x > 34 ? 18 + 46 * h2 : 8 + 78 * h2;
    if (x < -52) continue;
    puff(add(B([clamp(x, -44, 84), (hash(i, 3, 105) - 0.5) * 34, Math.min(up + 14, 92)]), [0, 0, wave(0.8, h) * 2 * K]), [(12 + 8 * h) * K, 0, -2 * K], (7 + 5 * h2) * K, 0.75);
  }
  return { a, f, fogs: new Set([fog, fogd]), joints: J };
}

// --- THE FOG, laid over: puffs heaped into one thickness, torn along the wind, and cut into few flat steps with edges; the light on its upper left -----------
/** How much of the picture each step of it covers. */
const CLEAR = [0.26, 0.5, 0.76] as const;
const cellv = (x: number, y: number, per: number, seed: number): number => hash(per ? ((x % per) + per) % per : x, y, seed);
function noise(x: number, y: number, per: number, seed: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j);
  return mixn(mixn(cellv(i, j, per, seed), cellv(i + 1, j, per, seed), u), mixn(cellv(i, j + 1, per, seed), cellv(i + 1, j + 1, per, seed), u), v);
}
/** The fog of `ps` over `out` (whose own dots lie at `z`): `t` its clock, `loop` as WaPose's, `wind` the way it is drawn. */
export function weather(out: Px, z: Float32Array | null, ps: readonly Puff[], st: ReturnType<typeof stage>, t: number, loop: number, wind: V3, ramp: readonly (readonly [number, number, number])[] = FOG, thick = 1): void {
  const W = out.w, H = out.h, D0 = new Float32Array(W * H), Z = new Float32Array(W * H);
  let bx0 = W, bx1 = 0, by0 = H, by1 = 0;
  for (const q of ps) {
    const c = st.at(q.p), e = st.at(add(q.p, q.d)), ux0 = e[0] - c[0], uy0 = e[1] - c[1], L = Math.max(q.w * 0.8, Math.hypot(ux0, uy0)), ux = ux0 / (Math.hypot(ux0, uy0) || 1), uy = uy0 / (Math.hypot(ux0, uy0) || 1), R = L * 1.9, zz = st.near(q.p);
    const xa = Math.max(2, Math.floor(c[0] - R)), xb = Math.min(W - 3, Math.ceil(c[0] + R)), ya = Math.max(2, Math.floor(c[1] - R)), yb = Math.min(H - 3, Math.ceil(c[1] + R));
    bx0 = Math.min(bx0, xa); bx1 = Math.max(bx1, xb); by0 = Math.min(by0, ya); by1 = Math.max(by1, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - c[0], dy = y - c[1], u = (dx * ux + dy * uy) / L, v = (dy * ux - dx * uy) / q.w, r = u * u + v * v;
      if (r > 3.6) continue;
      const m = q.k * Math.exp(-r * 1.15), k = y * W + x;
      if (z && z[k] > zz + q.w * 0.9) continue;
      D0[k] += m; Z[k] = Math.max(Z[k], m);
    }
  }
  if (bx1 < bx0) return;
  const o0 = st.at([0, 0, 0]), w = st.at(wind), wx0 = w[0] - o0[0], wy0 = w[1] - o0[1], wn = Math.hypot(wx0, wy0) || 1, wx = wx0 / wn, wy = wy0 / wn;
  const PER = 8, sh = loop ? (t / loop) * PER : t * 3.2, T = new Float32Array(W * H);
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
    const k = y * W + x;
    if (D0[k] < 0.06) continue;
    const dx = x - o0[0], dy = y - o0[1], al = dx * wx + dy * wy, ac = dy * wx - dx * wy, bow = noise(al / 34 - sh * 0.5, ac / 30, loop ? PER / 2 : 0, 7) * 9;
    const n = noise(al / 22 - sh, (ac + bow) / 6.5, loop ? PER : 0, 11) * 0.62 + noise(al / 10 - sh * 2, (ac + bow) / 3.2, loop ? PER * 2 : 0, 13) * 0.38;
    // (great gaps and rags in it, wider than its streaks; none where it lies thick)
    const gap = noise(al / 40 - sh * 0.5 + 3, (ac + bow * 2) / 15, loop ? PER / 2 : 0, 17), d = Math.min(1.35, D0[k] * thick);
    T[k] = d * (0.22 + 1.3 * n) * (0.42 + 1.12 * gap + 0.22 * d);
  }
  const cut = [0.3, 0.52, 0.8], stepOf = (v: number): number => (v < cut[0] ? 0 : v < cut[1] ? 1 : v < cut[2] ? 2 : 3), o = out.d;
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
    const k = y * W + x, s0 = stepOf(T[k]);
    // (no lone dots)
    const near = [T[k - 1], T[k + 1], T[k - W], T[k + W]].map(stepOf), s = near.filter((q) => q >= s0).length ? s0 : Math.max(...near);
    if (!s) continue;
    const up = T[k] - T[k - 3 * W - 2], tone = Math.max(1, Math.min(6, 2 + s - (s === 3 ? 0 : 0) + (up > 0.24 ? 1 : 0) - (up < -0.2 ? 2 : up < -0.07 ? 1 : 0)));
    const c = ramp[tone], fa = CLEAR[s - 1], i = k * 4, ba = o[i + 3] / 255, oa = fa + ba * (1 - fa);
    for (let q = 0; q < 3; q++) o[i + q] = Math.round((c[q] * fa + o[i + q] * ba * (1 - fa)) / oa);
    o[i + 3] = Math.round(oa * 255);
  }
}

export interface WaDrawn { px: Px; at: (p: V3) => readonly [number, number]; ax: number; ay: number }
const RIM = rgba(ENEMY_RIM);
/** IT AS NOTHING BUT FOG (the breath of its howl): its solid in the fog's own tones, seen through, torn from behind. */
export function paintBreath(p: WaPose, view: PaintView, size: { w: number; h: number; ax: number; ay: number } = WA_CANVAS): WaDrawn {
  const { w: W, h: H, ax, ay } = size, st = stage(view, ax, ay, size), s = solidOf({ ...p, eyes: 0 }), A = paint7(s.a, st, [], W, H, null), out = new Px(W, H), o = out.d;
  const o0 = st.at([0, 0, 0]), e = st.at([1, 0, 0]), u = norm([e[0] - o0[0], e[1] - o0[1], 0]), sh = (p.t / (p.loop || 1)) * 4;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (A.stuff[k] < 0) continue;
    const dx = x - o0[0], dy = y - o0[1], al = dx * u[0] + dy * u[1], ac = dy * u[0] - dx * u[1], there = clamp((al + 60 * K) / (150 * K)) * 0.62 + 0.3, n = noise(al / 24 + sh, ac / 5, 4, 23) * 0.65 + noise(al / 11 + sh * 2, ac / 2.6, 8, 29) * 0.35;
    if (n > there) continue;
    const c = FOG[Math.min(6, A.tone[k] + 1)], i = k * 4, near = there - n < 0.16;
    o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = near ? 92 : 170;
  }
  weather(out, null, s.f.map((q) => ({ ...q, k: q.k * 0.8 })), st, p.t, p.loop, p.wind);
  return { px: out, at: (q) => { const r = st.at(q); return [r[0], r[1]]; }, ax, ay };
}
/** It at a pose, seen from `view`: its solid, its fog laid over it see-through, the enemy's edge round what of it is solid. */
export function paintWa(p: WaPose, view: PaintView, size: { w: number; h: number; ax: number; ay: number } = WA_CANVAS): WaDrawn {
  const { w: W, h: H, ax, ay } = size;
  const s = solidOf(p), st = stage(view, ax, ay, size);
  const A = paint7(s.a, st, [], W, H, null);
  const out = new Px(W, H), o = out.d, a = A.px.d;
  const hard = (k: number): boolean => A.stuff[k] >= 0 && !s.fogs.has(A.stuff[k]);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x, i = k * 4;
    if (A.stuff[k] >= 0) { o[i] = a[i]; o[i + 1] = a[i + 1]; o[i + 2] = a[i + 2]; o[i + 3] = 255; }
    else if (!p.rimless && (hard(k - 1) || hard(k + 1) || hard(k - W) || hard(k + W))) { o[i] = RIM[0]; o[i + 1] = RIM[1]; o[i + 2] = RIM[2]; o[i + 3] = RIM_ALPHA + 40; }
  }
  weather(out, A.z, s.f, st, p.t, p.loop, p.wind);
  return { px: out, at: (q) => { const r = st.at(q); return [r[0], r[1]]; }, ax, ay };
}
export { dot };
