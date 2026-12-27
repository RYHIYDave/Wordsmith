// THE CENSOR PAINTED ANEW: floor 15's boss, the same man, as a solid of flat pieces under one light (art/anew_solid.ts). How he MOVES is
// art/censor_anew_moves.ts; his entrance's body is posed by art/censor_scene.ts, as it was passed; the bake, tools/censor_anew_bake.ts. In the game
// behind CENSOR_ANEW (godot/scripts/censor_anew.gd), off.
// WHO HE IS stays (docs/mockups/censor_redo/README.md; art/censor2_sculpt.ts): the head of the Silent Order; whatever he strikes through is gone. About
// twice the knight, and no more (the owner: “so the bosses dont need to be gargantuan”); gaunt, upright as a pillar; he glides, his robe to the floor;
// a smooth white mask struck out across the mouth by one stroke of ink, its slits burning pink; the bamboo brush as long as he is tall; his chain of
// office, its keyhole burning. No violet, no cyan.
// WHAT IS NEW: HE IS THE ONLY WET THING IN A DRY WHITE HALL. The robe is soaked with ink: lacquer black that throws the hall's sun back in long hard
// lights; at the hem it IS ink. A stole of raw linen down his front, a black bar for each he struck out, the foot of it still bare. Behind his head
// a black collar, a half ring, and on it five plaster faces, their eyes shut, each struck through, AND A HOLE OF THE SAME SIZE WITH NOBODY IN IT. The hood hangs down his back. The brush's
// head is as thick as the hero.
// Lengths as his were: x the way he faces, y to his left, z up; 1 is a picture dot.
import type { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { BRISTLES, BRUSH_LONG, CENSOR_STAND, bristlesOf, nearer } from './censor2_sculpt';
import type { CensorPose } from './censor2_sculpt';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };

/** His canvas, and the point on it that stands on the floor. */
export const CA_CANVAS = { w: 680, h: 540, ax: 340, ay: 380 };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** Cloth soaked with ink: blue black, never black; where it has the sun, white. */
const WET = ramp7('#080a16', '#0e1424', '#172136', '#243450', '#4a6284', '#9db4cc', '#f4f8fa');
/** Its inside, and the hood that hangs: the same, less of the sun in it. */
const LINING = ramp7('#070812', '#0b0e1c', '#111728', '#1a2338', '#28364e', '#40526c', '#7088a0');
/** THE SHINE THAT RUNS ALONG A FOLD IN THE SHADE: by day no more than the cloth's own tones, but a colour by itself each (one step of blue off them), so that his list of
 *  colours by night (tools/censor_anew_night.ts) can make them white without a picture painted twice. */
export const SHEEN = ramp7('#080a17', '#0e1425', '#172137', '#243451', '#243452', '#9db4cd', '#f4f8fb');
/** The backs of the faces, bossed through the collar: by day the lining's tones, again each a colour by itself; by night old bone. */
export const BONES = ramp7('#070813', '#0b0e1d', '#111729', '#1a2339', '#28364f', '#40526d', '#7088a1');
/** Ink itself: on the floor, on the brush, in the air. */
export const INKY = ramp7('#05060e', '#090c18', '#101828', '#1b2940', '#40587a', '#a4bcd4', '#ffffff');
/** Raw linen. */
const LINEN = ramp7('#2c2a3e', '#4c4654', '#7a6c68', '#a8967e', '#d0be9c', '#ecdec0', '#fdf6e2');
/** Plaster: blue slate in the shade, warm white in the sun. */
const PLASTER = ramp7('#30344e', '#535974', '#848a9e', '#b8bac2', '#dedcd8', '#f6f1e6', '#ffffff');
/** The faces behind him: a tone darker, in his shadow. */
const DEAD = ramp7('#22263c', '#383e56', '#565e76', '#7e8596', '#a6aab2', '#c8c8c6', '#e6e2d8');
const BAMBOO = ramp7('#2a2030', '#4e3a36', '#7e6040', '#ae8a52', '#d4b474', '#f0daa2', '#fff6d8');
const LACQ = ramp7('#0a0a14', '#141624', '#202638', '#323c52', '#5a6c86', '#a8bccc', '#ffffff');
const BRASS = ramp7('#24102e', '#48243a', '#7a4636', '#b07634', '#dca844', '#f8dc7c', '#fffbd2');
const IRON = ramp7('#0e1020', '#1a1e32', '#2a3148', '#434e68', '#6c7a92', '#a8b6c4', '#eef2f2');
const HAND = ramp7('#1c1e30', '#30344a', '#4c5064', '#70727e', '#96959a', '#bcb8b4', '#e4ddd2');
const FIRE7 = ramp7('#4c0c46', '#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffbea');
/** What that light makes of a plane it lies on. */
const WARM = ramp7('#2a0c30', '#5a1444', '#a02a5a', '#e0506e', '#ff8a78', '#ffc498', '#fff0d0');

/** What hangs on him and follows (censor_anew_moves.ts steps it), and what leaves him. All his own lengths. */
export interface Ext {
  /** How far his robe is left behind at the knee and at the hem; how far round each is turned, degrees. */
  knee: V3; hem: V3; kneeTurn: number; hemTurn: number;
  /** Where each sleeve's hanging end is dragged. */
  slR: V3; slL: V3;
  /** The brush's bristles: where their point is dragged from where the shaft says; how far they are spread. */
  hair: V3; splay: number;
  /** The rope of ink that has left the brush: the places it runs through, how thick at each (0: broken there); the drops it breaks into. */
  rope: { p: V3; r: number }[];
  drops: { p: V3; r: number; v: V3 }[];
  /** THE INK COMBED (his moves with the sculptures, CaMove.combed): it leaves all the length of the hair, broad and wet, strand beside strand, and is torn into threads and drops at its old end.
   * Each strand: the places it runs through, how thick at each (0: torn there). No rim is drawn round it. */
  strands?: { p: V3; r: number }[][];
  /** Ink on the floor at (x, y): how wide, how high it still stands. */
  spill: { p: V3; r: number }[];
  /** (his death) how far the strokes have run off the faces; how far the faces' eyes are open; the ink run out of the robe. */
  bare: number; open: number; pale: number;
  /** The mask, off him: its middle, which way it looks, which way is up in it. */
  mask: { c: V3; f: V3; u: V3 } | null;
}
export const STILL: Ext = {
  knee: [0, 0, 0], hem: [0, 0, 0], kneeTurn: 0, hemTurn: 0, slR: [0, 0, 0], slL: [0, 0, 0], hair: [0, 0, 0], splay: 0, rope: [], drops: [], spill: [], bare: 0, open: 0, pale: 0, mask: null,
};
export interface CaFrame { p: CensorPose; x: Ext }

/** The brush's head: from its brass to its point. The point is where it always was. */
export const HAIR = 36;
const FERRULE = 9;

const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

/** HE AS ONE MORE MARBLE OF THE ROW (tools/censor_row_him_bake.ts: how he waits among his busts as the hero comes in). All that is on him, cloth and collar and faces and hands, is cut out of their stone
 *  and stands in their light; what was painted on him is a groove in it, nothing shines, nothing glows. ONLY HIS MASK STAYS WHAT IT IS: it is too white. The stone's seven tones, darkest first; each is
 *  one of the numbers of the busts' nine (censor_busts_bake.ts tones), given as the red of a colour that nothing else has. */
export const CUT = [1, 2, 4, 5, 7, 8, 9];
export const STONE: readonly RGB[] = CUT.map((n) => [n, 255, 1] as RGB);
/** (smooth noise, -1 to 1, in space) */
const lump = (x: number, y: number, z: number, s: number): number => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = sm(x - i), g = sm(y - j), h = sm(z - k), at = (a: number, b: number, c: number): number => hash(i + a + (k + c) * 57, j + b, s);
  return 2 * mixn(mixn(mixn(at(0, 0, 0), at(1, 0, 0), f), mixn(at(0, 1, 0), at(1, 1, 0), f), g), mixn(mixn(at(0, 0, 1), at(1, 0, 1), f), mixn(at(0, 1, 1), at(1, 1, 1), f), g), h) - 1;
};
export function carved(b: Solid7, K = 1): void {
  const parts = b.parts(), own = new Set(parts.map((n, i) => (/^mask/.test(n) ? i : -1))), used = new Map<string, number>();
  b.glows.length = 0;
  b.fire = null;
  b.dots.length = 0;
  // what the years did to it: a crack that runs across him, a chip here and there, and long stains where the water of the roof ran down
  const worn = (p: V3): number => {
    const x = p[0] / K, y = p[1] / K, z = p[2] / K, c = lump(x * 0.05 + 3, y * 0.05, z * 0.045, 11) + 0.35 * lump(x * 0.16, y * 0.16, z * 0.16, 12);
    if (Math.abs(c) < 0.011 && lump(x * 0.03, y * 0.03, z * 0.03 + 9, 13) > -0.1) return -4;
    if (lump(x * 0.3, y * 0.3, z * 0.3, 14) > 0.82) return -2;
    return lump(x * 0.17, y * 0.17, z * 0.022, 15) > 0.42 ? -1 : 0;
  };
  const stone = (m: number, name: string): number => {
    const kind = /^robe/.test(name) ? 'robe' : /^arm|^bag|^roll/.test(name) ? 'cloth' : /^coif|^neck/.test(name) ? 'coif' : /^collar|^hole/.test(name) ? 'collar' : /^dead|^edge/.test(name) ? 'face' : /^pool/.test(name) ? 'pool' : name === 'stole' ? 'stole' : 'rest';
    const key = `${m} ${kind}`;
    let v = used.get(key);
    if (v === undefined) {
      const s = b.stuffs[m], was = s.paint, cols = kind === 'robe' ? 26 : 9;
      const paint = (u: number, w: number, tone: number, p: V3): number => {
        let d = kind === 'face' ? 0 : worn(p);
        // (a stroke over a face, a bar on the linen: cut in, two tones deep)
        if (was && (kind === 'face' || kind === 'stole')) {
          const q = was(u, w, tone, p);
          if (typeof q === 'number' ? q < -1 : b.stuffs[q[0]].ramp[3][0] < 90 || q[1] < 2) d -= 2;
        }
        // (cloth: folds cut deep, each with its lit back; they wander, and run out at the shoulder)
        if (kind === 'robe' || kind === 'cloth') {
          const f = (((w + 0.012 * Math.sin(u * 7 + w * 31)) * cols) % 1 + 1) % 1, n = Math.floor(w * cols), deep = u > 0.16 + 0.3 * hash(n, 3, 71) ? 1 : 0;
          if (deep) d += f < 0.16 ? -3 : f < 0.34 ? -1 : f > 0.56 && f < 0.8 ? 1 : 0;
        }
        return d;
      };
      v = b.stuff({ ramp: STONE, gain: 1.9, lift: { robe: 0.02, cloth: 0.02, coif: 0.02, collar: -0.02, face: 0.12, pool: -0.12, stole: 0.02, rest: 0.04 }[kind], edge: true, whole: K > 2 ? 10 : 3, bold: s.bold, paint });
      used.set(key, v);
    }
    return v;
  };
  for (const t of b.tris as unknown as { m: number; back: number; g: number }[]) if (!own.has(t.g)) { const n = parts[t.g]; t.m = stone(t.m, n); if (t.back >= 0) t.back = stone(t.back, n); }
}

/** His body's own places: `z` up him (0 floor, 50 hips, 86 shoulders, 91 neck), bent and turned as the pose says, the more the higher. */
export function bodyOf(Q: CensorPose): { T: (q: V3) => V3; F: (z: number) => V3; L: (z: number) => V3; U: (z: number) => V3 } {
  const w = (z: number): number => sm((z - 34) / 40);
  const dir = (z: number, v: V3): V3 => {
    const k = w(z), l = Q.lean * k * D, t = Q.twist * mixn(0.25, 1, k) * D;
    const f = v[0] * Math.cos(l) + v[2] * Math.sin(l), u = -v[0] * Math.sin(l) + v[2] * Math.cos(l);
    return [f * Math.cos(t) - v[1] * Math.sin(t), f * Math.sin(t) + v[1] * Math.cos(t), u];
  };
  // (his spine, walked up from the hips: a bow, no hinge)
  const spine: V3[] = [[0, 0, 0]];
  for (let z = 2; z <= 130; z += 2) spine.push(add(spine[spine.length - 1], mul(dir(z - 1, [0, 0, 1]), 2)));
  const at = (z: number): V3 => { const k = clamp(z, 0, 129.9) / 2, i = Math.floor(k); return add(lerp3(spine[i], spine[i + 1], k - i), Q.hip); };
  return { T: (q) => add(at(q[2]), dir(q[2], [q[0], q[1], 0])), F: (z) => dir(z, [1, 0, 0]), L: (z) => dir(z, [0, 1, 0]), U: (z) => dir(z, [0, 0, 1]) };
}
/** The brush as he holds it: its butt, its way, its brass, the root of its hair, its point. */
export function brushAt(Q: CensorPose): { butt: V3; axis: V3; ferrule: V3; base: V3; tip: V3 } {
  const hand = add(Q.handR, Q.hip);
  let axis = norm(sub(add(Q.brushAt, Q.hip), hand)), butt = sub(hand, mul(axis, BRUSH_LONG * Q.grip));
  const k = clamp(Q.dropped ?? 0);
  if (k > 0) {
    const g = k * k, tip0 = add(butt, mul(axis, BRUSH_LONG));
    const lieB: V3 = [30, -62, 2.4], lieT: V3 = [30 + BRUSH_LONG * 0.94, -62 + BRUSH_LONG * 0.34, 7];
    butt = lerp3(butt, lieB, g);
    axis = norm(sub(lerp3(tip0, lieT, g), butt));
  }
  const at = (d: number): V3 => add(butt, mul(axis, d));
  return { butt, axis, ferrule: at(BRUSH_LONG - HAIR - FERRULE), base: at(BRUSH_LONG - HAIR), tip: at(BRUSH_LONG) };
}
/** An elbow between `a` and `b`, bent toward `hint`. */
function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a), dir = norm(ab), d = Math.min(len(ab), la + lb - 0.5), x = (la * la - lb * lb + d * d) / (2 * d);
  return add(at3(a, dir, x), mul(sq(hint, dir), Math.sqrt(Math.max(0, la * la - x * x))));
}

/** Fingers closed round a shaft at `g` along `ax`, the hand come to it from `from`; black with ink from the second joint. */
function grip(b: Solid7, name: string, m: number, ink: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.1 * big, wd * 0.9), P(deg, r + 2.1 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-56, 1.9 * big), pal(0, 2.8 * big), pal(56, 2.8 * big)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.6 * big, LAST = [208, 226, 220, 200][i];
    const pts = [46, 100, 152, LAST].map((deg, j) => ({ p: P(deg, r + [1.9, 1.7, 1.3, 1.0][j] * big ** 0.5, h - j * 0.4), x: 1.05 - j * 0.12, y: 1.05 - j * 0.12 }));
    b.loft(`${name}f${i}`, m, along(pts.slice(0, 2), ax, 4, 45), { cap: [true, true] });
    b.loft(`${name}t${i}`, ink, along(pts.slice(1), ax, 4, 45), { cap: [true, true] });
  }
  const th = [P(-46, r + 1.9 * big, 1.6 * big), P(-104, r + 1.6, 2.9 * big), P(-160, r + 1.1, 3.3 * big)];
  b.loft(`${name}th`, m, along(th.map((p, j) => ({ p, x: 1.15 - j * 0.25, y: 1.15 - j * 0.25 })), ax, 4, 45), { cap: [true, true] });
}
/** An open hand from the wrist `w` along `d`, its back toward `n`; `curl` 0 to 1; `up`: its forefinger raised that way. */
function openHand(b: Solid7, name: string, m: number, ink: number, w: V3, d: V3, n: V3, side: number, curl: number, up: V3 | null, k1 = 0): void {
  const a = norm(cross(n, d));
  const pal = (h: number, wd: number, th: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => at3(w, d, h, a, u * wd, n, v * th));
  b.loft(`${name}palm`, m, [pal(-0.6, 1.6, 1.1), pal(2.6, 2.7, 1.2), pal(5.2, 2.8, 0.9)], { cap: [true, true] });
  const finger = (nm: string, base: V3, dir: V3, L: number, bd: number): void => {
    const ax = norm(cross(n, dir));
    let p = base, v = dir;
    const pts: V3[] = [p];
    for (const f of [0.42, 0.33, 0.25]) { v = turn(v, ax, bd); p = at3(p, v, L * f); pts.push(p); }
    const q = pts.map((r, i) => ({ p: r, x: 1.05 - i * 0.17, y: 1.05 - i * 0.17 }));
    b.loft(nm, m, along(q.slice(0, 2), n, 4, 45), { cap: [true, true] });
    b.loft(`${nm}t`, ink, along(q.slice(1), n, 4, 45), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) {
    const k = (i - 1.5) / 1.5, one = up && i === (side > 0 ? 0 : 3);
    const c = one ? curl * (1 - k1) : curl;
    const way = norm(at3(d, a, k * 0.36 * (1 - c)));
    finger(`${name}f${i}`, at3(w, d, 5.2, a, k * 2.1), one ? norm(lerp3(way, up as V3, k1)) : way, [7.4, 8.8, 8.4, 6.8][i] * (one ? 1.12 : 1), mixn(8, 66, c));
  }
  finger(`${name}th`, at3(w, d, 1.8, a, side * 2.2), norm(at3(mul(d, 0.6), a, side * 0.9, n, -0.3)), 6.6, mixn(4, 34, curl));
}

/** A FACE OF PLASTER: `w`, `h` its half-width and half-height, `dp` how deep it bows. Its places are told by how far down it (u) and across it (v). */
function face(b: Solid7, name: string, m: number, back: number, c: V3, f: V3, l: V3, u: V3, w: number, h: number, dp: number, nr: number, nc: number, brow: number, egg = false): void {
  const rows: V3[][] = [];
  for (let i = 0; i <= nr; i++) {
    const v = 1 - (2 * i) / nr;
    // (round over the brow, narrower at the chin, blunt)
    // (`egg`: a smooth long oval, nothing on it)
    const wide = egg ? Math.max(0.12, Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 2.15))) : Math.max(0.16, Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 2.5))) * (v < 0 ? 1 - (h > 9.5 ? 0.2 : 0.38) * v * v : 1);
    rows.push(Array.from({ length: nc + 1 }, (_, j) => {
      const s = (2 * j) / nc - 1, y = s * wide, r2 = egg ? Math.min(1, (y * y + v * v) * 0.94) : Math.min(1, y * y * 0.92 + v * v * (v < 0 ? 0.34 : h < 9.5 ? 0.5 : 0.92));
      let d = dp * Math.sqrt(1 - r2);
      // (the brow's shelf over two hollows; the nose, a low ridge; the cheeks)
      const eye = Math.exp(-(((Math.abs(y) - 0.42) / 0.26) ** 2 + ((v - 0.1) / 0.15) ** 2));
      const nose = Math.exp(-((y / 0.13) ** 2)) * (v < 0.2 && v > -0.34 ? 0.6 + 0.4 * ((0.2 - v) / 0.54) : 0);
      const ridge = Math.exp(-(((v - 0.34) / 0.1) ** 2)) * (1 - 0.5 * y * y);
      d += brow * (-1.5 * eye + 1.9 * nose + 0.9 * ridge);
      return at3(c, f, d, l, y * w, u, v * h);
    }));
  }
  b.loft(name, m, rows, { open: true, back });
}

const robeR = (z: number): readonly [number, number] => {
  // (half his depth, half his breadth: a pillar, a little wider at the foot; no waist)
  const K: readonly (readonly [number, number, number])[] = [[0, 20, 22.5], [8, 17.6, 20.4], [22, 15, 18.2], [40, 13, 16.8], [56, 12, 16.6], [70, 11.6, 17.8], [79, 10.8, 19.6], [85, 9.2, 18.6], [89, 7.2, 13], [92.5, 5.6, 7.4]];
  for (let i = 1; i < K.length; i++) if (z <= K[i][0]) { const [a, c] = [K[i - 1], K[i]], k = (z - a[0]) / (c[0] - a[0]); return [mixn(a[1], c[1], k), mixn(a[2], c[2], k)]; }
  return [5.6, 7.4];
};
const FOLDS = 11, PER = 4, COLS = FOLDS * PER;

/** HIM as a solid; `yaw`: which way all of him looks on the floor, degrees to his left (his entrance's). */
export function solidOf(fr: CaFrame, yaw = 0): Solid7 {
  const { p: Q, x } = fr;
  const b = new Solid7();
  b.fire = WARM;
  const slump = clamp(Q.slump ?? 0), rise = Math.max(0, Q.hip[2]) * (1 - slump), flare = Q.flare;
  // --- the stuffs. WET CLOTH: the plane that has the sun throws it back in one long hard line down it; the rest of it is nearly dark; no two lines alike
  const lines = (cols: number, seed: number, thick = 1, cloth = true) => (u: number, v: number, tone: number): number | [number, number] => {
    const n = Math.floor(v * cols + 1e-6), q = (v * cols) % 1;
    const h = hash(n, seed, 41);
    let on = false;
    // (each broken off somewhere, and gone on with further down)
    for (let k = 0; k < 2; k++) {
      const from = hash(n, seed + k, 43) * 0.34 + k * 0.44, long = 0.2 + 0.34 * hash(n, seed + k, 47), w = (h > 0.66 ? 0.34 : h > 0.4 ? 0.22 : 0) * thick;
      const mid = 0.46 + 0.16 * Math.sin(u * 5 + n);
      if (u > from && u < from + long && Math.abs(q - mid) < w) on = true;
    }
    // (in the shade every other fold only, and shorter: from far off he is a black bell, not a striped one)
    if (cloth && on && tone < 3) return hash(n, seed, 59) > 0.52 && Math.abs(((v * cols) % 1) - 0.46) < 0.17 ? [sheen, tone > 0 ? 3 : 0] : tone > 0 ? [sheen, 4] : 0;
    return tone < 3 ? (on && tone > 0 ? 3 - tone : 0) : on ? (tone >= 5 ? 6 : 5) - tone : Math.min(0, 3 - tone);
  };
  const sheen = b.stuff({ ramp: SHEEN, gain: 1.75, lift: -0.06, whole: 3 });
  const robe = b.stuff({ ramp: WET, gain: 1.75, lift: -0.06, whole: 3, paint: lines(COLS / 2, 3) });
  const sleeve = b.stuff({ ramp: WET, gain: 1.7, lift: -0.05, whole: 3, paint: lines(10, 9, 0.9) });
  const cowl = b.stuff({ ramp: WET, gain: 1.7, lift: -0.05, whole: 3, paint: lines(9, 15, 0.8) });
  const lining = b.stuff({ ramp: LINING, gain: 1.3, lift: -0.1, whole: 4 });
  const ink = b.stuff({ ramp: INKY, gain: 1.8, lift: -0.04, gloss: 0.9, shine: 3, bold: 1.5, whole: 2 });
  const inkF = b.stuff({ ramp: INKY, gain: 1.6, lift: 0.02, gloss: 0.93, shine: 2, bold: 1.4 });
  const black = b.stuff({ ramp: INKY, gain: 1.1, lift: -0.17, gloss: 0.985, shine: 3, bold: 1.4 });
  const fire = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 2.2, paint: (_u, _v, tn) => 3 - tn });
  // THE TALLY: bars one under another down the linen, each its own length and slant, the foot of it still bare; the hem has drunk of the ink
  const bars = [0.2, 0.31, 0.4, 0.535, 0.645], SL = [0.16, -0.22, 0.05, 0.3, -0.1], LO = [-0.46, -0.3, -0.48, -0.38, -0.2], HI = [0.3, 0.48, 0.42, 0.2, 0.47], TH = [0.029, 0.023, 0.034, 0.026, 0.03];
  const linen = b.stuff({ ramp: LINEN, gain: 1.35, lift: 0.12, least: 1, takes: 0.4, bold: 1.2, paint: (u, v, tone) => {
    if (x.pale < 1 && u > 0.93 - 0.05 * hash(Math.floor(v * 9), 2, 5) + 0.1 * x.pale) return [ink, 1];
    const s = v - 0.5;
    for (let i = 0; i < bars.length; i++) {
      if (x.bare > 0 && u < x.bare * 1.3 - 0.1 * hash(i, 1, 3)) continue;
      const w = (s - LO[i]) / (HI[i] - LO[i]), mid = bars[i] + s * SL[i] * 0.16, hf = TH[i] * (1 - 0.5 * w * w);
      if (Math.abs(u - mid) < hf && w > 0 && w < 1) return [ink, u < mid - hf * 0.35 && tone > 3 ? 4 : 1];
    }
    return 0;
  } });
  const hand = b.stuff({ ramp: HAND, gain: 1.45, lift: 0.14, least: 1, bold: 1.7, seam: 0.5 });
  const bamboo = b.stuff({ ramp: BAMBOO, gain: 1.6, lift: 0.14, least: 1, bold: 1.8 });
  const lacq = b.stuff({ ramp: LACQ, gain: 1.6, lift: 0, gloss: 0.88, shine: 2, bold: 1.6 });
  const brass = b.stuff({ ramp: BRASS, gain: 1.7, lift: 0.04, gloss: 0.9, shine: 1, bold: 1.5 });
  const iron = b.stuff({ ramp: IRON, gain: 1.5, lift: -0.02, gloss: 0.96, shine: 1, bold: 1.4 });
  const { T, F, L, U } = bodyOf(Q);
  let mark2 = -1;
  const sink = (p: V3): V3 => (slump ? [mixn(p[0], p[0] * (1 + 0.5 * slump), slump), p[1] * (1 + 0.45 * slump), mixn(p[2], 1.5 + p[2] * 0.1, slump)] : p);

  // --- HIS ROBE, one skin from the floor to his throat: eleven heavy folds, straight down, soaked; the hem and the knee come after him --------------------
  const jit = (n: number): number => (hash(n, 5, 23) - 0.5) * 0.5;
  /** A place on it: `z` up him, `a` round him (0 before him, 90 at his left), `o` off it. */
  const on = (z: number, a: number, o = 0, flat = 0): V3 => {
    const k = clamp(1 - z / 50), low = Q.hip[2] < 0 ? Q.hip[2] * (z < 50 ? z / 50 : 1) : 0;
    const [rf, rl] = robeR(z), wide = 1 + k ** 1.6 * (0.42 * flare + (Q.hip[2] < 0 ? -Q.hip[2] * 0.012 : 0));
    const fo = (((a / 360) * FOLDS) % FOLDS + FOLDS) % FOLDS, n = Math.floor(fo), q = fo - n;
    // (a fold: a broad ridge, a steep side, a deep gutter)
    const deep = 0.05 + 0.14 * k + 0.06 * k * flare + (z > 62 ? -0.03 : 0), sh = q < 0.5 ? 1 - 0.35 * Math.abs(q - 0.25) * 4 : Math.abs(q - 0.75) * 4 - 1;
    const r = 1 + (1 - flat) * deep * (sh * (1 + jit(n)) - 0.12);
    const c = Math.cos(a * D), s = Math.sin(a * D);
    if (z >= 50) return sink(at3(T([0, 0, z]), F(z), c * (rf * r + o), L(z), s * (rl * r + o)));
    // (below the hips: its middle goes from the hips to where the hem lies)
    const top = T([0, 0, 50]), w = sm(k);
    const lag = z > 25 ? lerp3([0, 0, 0], x.knee, (50 - z) / 25) : lerp3(x.knee, x.hem, (25 - z) / 25);
    const tw = (z > 25 ? mixn(Q.twist * 0.4, x.kneeTurn, (50 - z) / 25) : mixn(x.kneeTurn, x.hemTurn, (25 - z) / 25));
    const cx = mixn(top[0], Q.hip[0] * 0.62, w) + lag[0], cy = mixn(top[1], Q.hip[1] * 0.62, w) + lag[1];
    const ct = Math.cos((a + tw) * D), st = Math.sin((a + tw) * D);
    const up = z + low + rise * (0.55 + 0.45 * (z / 50)) + lag[2] * k;
    return sink([cx + ct * (rf * wide * r + o), cy + st * (rl * wide * r + o), Math.max(0.8 + 0.8 * hash(n, 2, 9), up)]);
  };
  const ZS = [0, 5, 12, 21, 31, 42, 53, 64, 74, 81, 86, 89.5, 92.5];
  b.loft('robe', robe, [...ZS].reverse().map((z) => Array.from({ length: COLS }, (_, j) => on(z, (j / COLS) * 360))), { back: lining, dk: (i, j) => (j % PER === 2 ? -0.1 : j % PER === 3 ? -0.05 : 0.03) - (i < 2 ? 0.05 : 0) });
  // AT THE HEM IT IS INK: tongues of it on the floor round him, longer where he came from; when he rises it hangs from the hem in strings
  {
    const M = 30, c0 = on(0, 0), c1 = on(0, 180), c: V3 = [(c0[0] + c1[0]) / 2, (on(0, 90)[1] + on(0, -90)[1]) / 2, 0.3];
    const out = Array.from({ length: M }, (_, j): V3 => {
      const a = (j / M) * 360, e = on(0, a - x.hemTurn, 0, 1), d = norm(sub([e[0], e[1], 0], [c[0], c[1], 0]), [1, 0, 0]);
      const drag = Math.max(0, dot(d, x.hem)) * 0.9, t = j % 2 ? 1.2 + 2 * hash(j, 1, 31) : 3.4 + 5.2 * hash(j, 2, 31);
      const off = (t + drag * (j % 2 ? 0.5 : 1)) * (1 - 0.5 * clamp(rise / 16)) + slump * (9 + 12 * hash(j, 3, 31));
      return [e[0] + d[0] * off, e[1] + d[1] * off, 0.35];
    });
    const mid = out.map((p) => lerp3(c, p, 0.78)).map((p): V3 => [p[0], p[1], 1.0]);
    const pool = b.stuff({ ramp: INKY, gain: 0.2, lift: -0.24, bold: 1.2, paint: (u, v) => { const n = Math.floor(v * M); return [pool0(), u > 0.86 && u < 0.97 && (n > 13 && n < 27) && hash(n, 4, 3) > 0.3 ? 5 : u > 0.72 && hash(n, 6, 3) > 0.7 ? 3 : 1]; } });
    const pool0 = (): number => pool;
    b.loft('pool', pool, [Array.from({ length: M }, () => c), mid, out], {});
    if (rise > 1.5) for (let i = 0; i < 9; i++) {
      const a = i * 40 + 12 * hash(i, 1, 33), e = on(0, a), g: V3 = [mixn(e[0], c[0], 0.12), mixn(e[1], c[1], 0.12), 0.8], r = 1.5 * clamp(1.5 - rise / 26) * (0.6 + 0.7 * hash(i, 2, 33));
      if (e[2] - g[2] > 2 && r > 0.35) b.loft(`string${i}`, ink, along([{ p: e, x: r * 1.5, y: r * 1.5 }, { p: lerp3(e, g, 0.5), x: r * 0.5, y: r * 0.5 }, { p: g, x: r * 1.6, y: r * 1.6 }], [1, 0, 0], 5), { cap: [true, true] });
    }
  }

  // --- THE STOLE: raw linen from his throat to over the hem ---------------------------------------------------------------------------------------------
  {
    const N = 15, wide = 7.0, rows: V3[][] = [];
    for (let i = 0; i <= N; i++) {
      const z = mixn(87, 5.5, i / N), [, rl] = robeR(z), hw = ((wide + 1.0 * (i / N)) / rl) / D * 0.95;
      const sway = clamp(x.hem[1] * 0.6 * (i / N) ** 2, -7, 7);
      rows.push([-1, -0.34, 0.34, 1].map((s, j) => { const p = on(z, s * hw, 1.5 + (j === 1 ? 0.7 : 0), 1); return add(p, [0, sway * 0.3, 0]); }));
    }
    b.loft('stole', linen, rows, { open: true, back: linen, dk: (i, j) => (j === 0 ? 0.05 : j === 2 ? -0.09 : 0) + (hash(i >> 1, j, 3) - 0.5) * 0.08 });
  }

  // --- HIS CHAIN OF OFFICE: flat iron links from shoulder to shoulder, the lock on his breast, its keyhole burning --------------------------------------------
  if (slump < 0.4) {
    for (let i = 0; i < 13; i++) {
      const a = ((i - 6) / 6) * 78, z = 84 - 9 * Math.cos(a * D) ** 2, p = on(z, a, 1.9, 1), q = on(z - 0.1, a + 5, 1.9, 1), w = norm(sub(q, p)), n = sq(at3([0, 0, 0], F(z), Math.cos(a * D), L(z), Math.sin(a * D)), w);
      if (Math.abs(i - 6) < 1) continue;
      b.block(`link${i}`, iron, p, mul(w, i % 2 ? 1.9 : 1.3), mul(cross(w, n), i % 2 ? 1.3 : 1.7), mul(n, 0.7));
    }
    const c = on(73, 0, 3.0, 1), f = F(73), l = L(73), u = U(73);
    b.block('lock', iron, c, mul(f, 1.4), mul(l, 3.5), mul(u, 3.3), 0.05);
    b.loft('shackle', iron, along([[-2.3, 2.6], [-2.1, 5.2], [0, 6.6], [2.1, 5.2], [2.3, 2.6]].map(([y, z]) => ({ p: at3(c, l, y, u, z), x: 0.8, y: 0.8 })), f, 4, 45), { cap: [true, true] });
    if (!Q.rimless) {
      b.quad('key', fire, at3(c, f, 1.6, l, 0.9, u, 1.3), at3(c, f, 1.6, l, -0.9, u, 1.3), at3(c, f, 1.6, l, -0.6, u, -1.7), at3(c, f, 1.6, l, 0.6, u, -1.7), 0.2);
      b.glows.push({ a: at3(c, f, 3), b: at3(c, f, 3), r: 4, k: 0.5 });
    }
  }

  // --- HIS HEAD: a close wet coif; the mask before it; the hood slack down his back ----------------------------------------------------------------------------
  const nk = sink(T([1, 0, 91]));
  const hr = (v: V3): V3 => {
    const t = (Q.headTilt ?? 0) * D, e = -(Q.headUp + 8) * D, y = Q.headTurn * D;
    const a: V3 = [v[0], v[1] * Math.cos(t) + v[2] * Math.sin(t), -v[1] * Math.sin(t) + v[2] * Math.cos(t)];
    const c: V3 = [a[0] * Math.cos(e) + a[2] * Math.sin(e), a[1], -a[0] * Math.sin(e) + a[2] * Math.cos(e)];
    const d: V3 = [c[0] * Math.cos(y) - c[1] * Math.sin(y), c[0] * Math.sin(y) + c[1] * Math.cos(y), c[2]];
    return at3(mul(F(91), d[0]), L(91), d[1], U(91), d[2]);
  };
  const hf = hr([1, 0, 0]), hl = hr([0, 1, 0]), hu = hr([0, 0, 1]), hc = at3(nk, hf, 1.4, hu, 17.4);
  if (slump < 0.3) {
    b.loft('neck', lining, along([{ p: at3(nk, U(91), -3), x: 5.2, y: 6.2 }, { p: at3(hc, hu, -4), x: 4.9, y: 5.3 }], F(91), 8), {});
    b.ball('coif', cowl, at3(hc, hf, -1.6, hu, 0.6), mul(hf, 8.0), mul(hl, 7.9), mul(hu, 9.4), 6, 12);
  }
  {
    // THE HOOD, off his head: a heavy roll of wet cloth round his neck, and its bag hanging behind, its point down
    const R = Array.from({ length: 15 }, (_, i) => {
      const a = mixn(-128, 128, i / 14) + 180, bk = Math.max(0, -Math.cos(a * D)), z = 86.5 + 5.6 * bk, c = at3(sink(T([0, 0, z])), F(z), Math.cos(a * D) * (8.2 + 2.6 * bk) - 0.6, L(z), Math.sin(a * D) * (11.2 + 0.8 * bk));
      return { p: c, x: 2.4 + 1.6 * bk + 0.5 * (i % 2), y: 2.6 + 1.2 * bk + 0.4 * (i % 2) };
    });
    b.loft('roll', cowl, along(R, U(88), 7), { cap: [true, true], dk: (i, j) => (hash(i >> 1, j >> 1, 5) - 0.5) * 0.16 });
    const lagB = mul(x.knee, 0.25);
    const bag = [[91, 7.6, 9.6, 3.2], [84, 10.2, 12.2, 3.8], [75, 11.4, 10.6, 3.8], [66, 11.8, 7.0, 3.2], [58, 11.8, 3.4, 2.2], [52, 11.8, 0.9, 0.9]].map(([z, o, w, d], i) => {
      const k = i / 5, c = sink(add(at3(T([0, 0, z]), F(z), -o), mul(lagB, k)));
      return ring(c, mul(F(z), -d), mul(L(z), w), 9, (_g, j) => (j % 2 ? 0.86 : 1.06));
    });
    b.loft('bag', cowl, bag, { cap: [false, true], dk: (i, j) => (j % 2 ? -0.05 : 0.06) - (i === 0 ? 0.08 : 0) });
  }
  // THE MASK: A FACE STRUCK OUT, as he strikes out all others, and his own the first: a smooth long egg of white, two thin slits that slant and burn, and over the
  // mouth one stroke of the brush, fat where it begins on his right cheek, frayed where it leaves the left one and runs on over the collar behind
  {
    const mo = x.mask, c = mo ? mo.c : at3(hc, hf, 3.8, hu, -0.2), f = mo ? norm(mo.f) : hf, u = mo ? sq(mo.u, f) : hu, l = mo ? cross(u, f) : hl;
    const crack = clamp(Q.crack ?? 0), W = 8.7, H = 12.2, run = clamp(x.bare);
    // (the stroke: its middle at each place across, half its breadth there)
    const midV = (Y: number): number => -0.27 + 0.3 * Y - 0.9 * run, thick = (Y: number): number => (0.215 - 0.075 * (Y + 1) / 2) * (1 - run);
    const plaster = b.stuff({ ramp: PLASTER, gain: 1.45, lift: 0.17, least: 1, takes: 0.7, whole: 3, edge: true, paint: (uu, v, tone) => {
      const Y = (v * 2 - 1), V = 1 - 2 * uu, wd = Math.max(0.12, Math.sqrt(Math.max(0, 1 - Math.abs(V) ** 2.15))), y = Y * wd, aY = Math.abs(y);
      // (the slits: thin, falling toward the nose; a dark lid's edge over each)
      const d = V - (0.2 + 0.36 * (aY - 0.44));
      if (aY > 0.17 && aY < 0.74) {
        if (Math.abs(d) < 0.062) return Q.rimless ? [ink, 0] : [fire, 3];
        if (d >= 0.062 && d < 0.13) return [ink, 0];
      }
      const e = V - midV(y), t = thick(y) * (1 + 0.12 * Math.sin(y * 9 + 1));
      // (its hairs part as it leaves)
      if (run < 1 && Math.abs(e) < t && !(y > 0.42 && Math.abs(((e / t) * 1.5 + 9.5) % 1 - 0.5) < 0.2 * (y - 0.3))) return [ink, e > t * 0.45 && y < 0.1 && tone > 3 ? 4 : 1];
      if (crack > 0) for (let k = 0; k < 4; k++) {
        const a = k * 1.7 + 0.4, al = (V - 0.05) * Math.cos(a) + Y * Math.sin(a), ac = -(V - 0.05) * Math.sin(a) + Y * Math.cos(a);
        if (al > 0 && al < crack * 1.3 && Math.abs(ac - 0.07 * Math.sin(al * 14 + k)) < 0.05) return [ink, 0];
      }
      // (the chin under it as white as the cheek over it)
      return V < -0.3 && tone > 1 && tone < 5 ? 1 + (y < 0.35 ? 1 : 0) : 0;
    } });
    const lin = b.stuff({ ramp: DEAD, gain: 1.2, lift: -0.14 });
    face(b, 'mask', plaster, lin, c, f, l, u, W, H, 6.0, 16, 14, 0, true);
    // (its thickness: a rim all round, back to the coif)
    b.loft('maskrim', plaster2(), [ring(at3(c, f, 0.3), mul(l, W * 0.97), mul(u, H * 0.98), 16), ring(at3(c, f, -2.6), mul(l, W * 0.93), mul(u, H * 0.94), 16)], { back: lin });
    const soot = b.stuff({ ramp: INKY, takes: 0, gain: 0, lift: -0.4 });
    // (and the stroke goes on past the edge of it, hair by hair, toward the collar)
    if (!mo && run < 0.12 && slump < 0.3) for (let k = 0; k < 4; k++) {
      const e = (k - 1.5) * 0.085, Y1 = 1.45 + 0.6 * hash(k, 3, 91), at = (Y: number): V3 => at3(c, f, 2.2 - 7 * Math.max(0, Y - 0.8), l, W * Y, u, H * (midV(Y) + e * (1 + 0.3 * (Y - 0.8))));
      b.loft(`stroke${k}`, soot, along([{ p: at(0.8), x: 0.9, y: 0.9 }, { p: at((0.8 + Y1) / 2), x: 0.8, y: 0.8 }, { p: at(Y1), x: 0.35, y: 0.35 }], f, 5), { cap: [true, true] });
    }
    if (!Q.rimless && !mo) for (const s of [1, -1]) b.glows.push({ a: at3(c, f, 6.5, l, s * 4, u, 2), b: at3(c, f, 6.5, l, s * 4, u, 2), r: 2.2, k: 0.45 });
  }
  function plaster2(): number { return b.stuff({ ramp: PLASTER, gain: 1.4, lift: 0.02, least: 1, takes: 0.3 }); }

  // --- THE COLLAR behind his head: one black half ring, five faces on it edge to edge, and beside his temple the hole for a sixth. It stands up however he
  // leans; at rest the faces overlap like a hand of cards; as he readies a stroke the ring opens and they slide apart -------------------------------------------
  {
    const r = clamp(Q.ruff), SL = 6, EMPTY = 4, HW = 6.9, HH = 8.6;
    const spread = r < 0.35 ? mixn(26, 58, sm(r / 0.35)) : mixn(58, 80, (r - 0.35) / 0.65), reach = r < 0.35 ? mixn(31, 33, r / 0.35) : mixn(33, 36, (r - 0.35) / 0.65);
    const tw = Q.twist + Q.headTurn * 0.3 + (Q.ruffLag ?? 0), ln = Q.lean * 0.45 * D, kf = sm(slump * 1.15);
    const o = T([-11, 0, 92]);
    const R = (v: V3): V3 => { const f = v[0] * Math.cos(ln) + v[2] * Math.sin(ln), u = -v[0] * Math.sin(ln) + v[2] * Math.cos(ln); return [f * Math.cos(tw * D) - v[1] * Math.sin(tw * D), f * Math.sin(tw * D) + v[1] * Math.cos(tw * D), u]; };
    // (a shallow bowl behind his head, clear of it: from the side a finger of dark air stands between it and the mask)
    const pt = (a: number, d: number, off = 0): V3 => { const sa = Math.sin(a * D), ca = Math.cos(a * D); return add(o, R([-3.5 + 0.13 * d * sa * sa + 0.1 * d + off, d * sa * 0.98, d * ca])); };
    const down = (p: V3, k: number): V3 => lerp3(p, [p[0] * 0.8 - 14 - 6 * k, p[1] * 1.25, 1.2 + 0.6 * k], kf);
    const plate = b.stuff({ ramp: LACQ, gain: 1.35, lift: -0.09, gloss: 0.985, shine: 1, whole: 6, bold: 1.2 }), backs = b.stuff({ ramp: BONES, gain: 1.6, lift: 0.0, whole: 4, seam: 0.4 });
    const M = 22, end = Math.max(108, spread + 18), row = (d: number, off: number): V3[] => Array.from({ length: M + 1 }, (_, j) => down(pt(-end + (2 * end * j) / M, d * (1 - 0.16 * Math.max(0, Math.abs((2 * j) / M - 1) - 0.7) / 0.3), off), off < 0 ? 0 : 1));
    b.loft('collar', plate, [row(reach - 10.5, 1.1), row(reach + 8.5, 1.1)], { open: true, back: plate });
    b.loft('collarrim', plate, [row(reach + 8.5, 1.1), row(reach + 9.6, 0), row(reach + 8.5, -1.3)], { open: true, back: plate, dk: () => 0.02 });
    b.loft('collarback', plate, [row(reach + 8.5, -1.3), row(reach - 10.5, -1.3)], { open: true, back: plate, dk: (_i, j) => (j % 4 === 0 ? 0.05 : -0.02) });
    const dead = b.stuff({ ramp: DEAD, gain: 1.4, lift: 0.12, least: 1, takes: 0, whole: 8, seam: 0.4, steps: [1, 1, 2, 4, 4, 5, 5] }), mark = b.stuff({ ramp: DEAD, takes: 0 }), hole = b.stuff({ ramp: INKY, takes: 0, gain: 0, lift: -0.4 });
    for (let i = 0; i < SL; i++) {
      const a = (-1 + (2 * i) / (SL - 1)) * spread, sa = Math.sin(a * D);
      const n0 = norm(cross(sub(pt(a + 4, reach), pt(a - 4, reach)), sub(pt(a, reach + 4), pt(a, reach - 4))), R([1, 0, 0]));
      const f0 = dot(n0, R([1, 0, 0])) < 0 ? mul(n0, -1) : n0;
      const lie: V3 = [Math.cos(i * 1.15 - 0.6) * (29 + 9 * hash(i, 3, 37)), Math.sin(i * 1.15 - 0.6) * (36 + 9 * hash(i, 4, 37)), 2.8];
      const c = lerp3(pt(a, reach, 1.8 + 0.45 * i), i === EMPTY ? down(pt(a, reach, 1.8), 1) : lie, kf);
      const ff = norm(lerp3(add(f0, [0, 0, 0.12]), [0.35 * hash(i, 5, 37), 0.5 * (hash(i, 6, 37) - 0.5), 1], kf)), fu = sq(norm(lerp3(add(mul(R([0, sa, Math.cos(a * D)]), 0.3), [0, 0, 0.8]), [-1, (hash(i, 7, 37) - 0.5) * 2, 0.2], kf)), ff), fl = cross(fu, ff);
      if (i === EMPTY) {
        // (nobody yet: a hole the size of a face, its edge caught by the light)
        const g = at3(c, ff, -0.4);
        b.loft('holerim', plate, [ring(g, mul(fl, HW + 0.4), mul(fu, HH + 0.2), 18), ring(at3(g, ff, 0.5), mul(fl, HW - 0.7), mul(fu, HH - 0.9), 18)], { dk: (_i, j) => (j > 3 && j < 13 ? 0.34 : 0.12) });
        b.loft('hole', hole, [ring(at3(g, ff, 0.55), mul(fl, HW - 0.7), mul(fu, HH - 0.9), 18), ring(at3(g, ff, 0.55), mul(fl, 0.05), mul(fu, 0.05), 18)], {});
        continue;
      }
      // (its stroke, one, broad, on each at another slant; as he dies it runs down off it, and the eyes open)
      const sl = [1.3, -0.95, 0.4, -1.7, 0, 0.85][i], off = [-0.47, 0.5, -0.08, -0.65, 0, 0.46][i], gone = clamp(x.bare * 1.5 - 0.5 * hash(i, 9, 5));
      const me = b.stuff({ ...b.stuffs[dead], paint: (u, v, tone) => {
        const Y = v * 2 - 1, V = 1 - 2 * u, e = Math.abs(Math.abs(Y) - 0.44), dY = Math.abs(Y);
        const band = V - off - sl * Y + 2.2 * gone;
        if (gone < 1 && Math.abs(band) < 0.135 * Math.hypot(1, 0.78 * sl) && dY < 0.96 && V < 0.94) return [ink, 1];
        if (gone > 0 && gone < 1 && Math.abs(Y - sl * 0.4) < 0.12 && band > 0 && V < 0.3) return [ink, 1];
        // (the lids: shut, a short dark bow each; open, light in them)
        if (x.open > 0.2 && e < 0.24 && Math.abs(V - 0.12) < 0.15 * x.open) return [fire, Q.rimless ? 5 : 4];
        const bow = 0.1 - 0.13 * (1 - (e / 0.26) ** 2);
        if (e < 0.26 && Math.abs(V - bow) < 0.075) return [mark, 0];
        // (the nose: its plane in the light, its plane in the shade; the mouth, closed)
        if (V < 0.16 && V > -0.32 && Y > -0.15 && Y < 0.17) return [mark, Y < 0.02 ? 6 : 2];
        if (dY < 0.34 && Math.abs(V + 0.56) < 0.065) return [mark, 0];
        return Y > 0.6 && tone > 2 ? 3 - tone : 0;
      } });
      face(b, `dead${i}`, me, backs, c, ff, fl, fu, HW, HH, 0.9, 6, 6, 0.0);
      b.loft(`edge${i}`, me2(), [ring(c, mul(fl, HW), mul(fu, HH), 16), ring(at3(c, ff, -1.2), mul(fl, HW), mul(fu, HH), 16)], {});
      // (and behind, its back bossed through the plate)
      if (kf < 0.2) {
        // (the hollow side of a mask: its rim, the two holes of its eyes, the cord it is tied by; no row of round knobs)
        const k = at3(pt(a, reach, -1.5), ff, 0), hollow = b.stuff({ ...b.stuffs[backs], paint: (u, v, tone) => {
          const Y = v * 2 - 1, V = 1 - 2 * u, eye = ((Math.abs(Y) - 0.4) / 0.24) ** 2 + ((V - 0.14) / 0.13) ** 2;
          if (eye < 1) return [hole, 1];
          if (Math.abs(V - 0.52 - 0.08 * Y) < 0.055) return [hole, 1];
          return Math.abs(Y) < 0.13 && V < 0.06 && V > -0.34 ? -1 : Math.abs(V + 0.55) < 0.05 && Math.abs(Y) < 0.3 ? -2 : tone > 1 && Y > 0.62 ? -1 : 0;
        } });
        face(b, `back${i}`, hollow, backs, k, mul(ff, -1), mul(fl, -1), fu, HW * 0.92, HH * 0.94, 1.5, 6, 6, 0.0);
      }
    }
    function me2(): number { return mark2 < 0 ? (mark2 = b.stuff({ ramp: DEAD, gain: 1.2, lift: -0.08, takes: 0 })) : mark2; }
  }

  // --- HIS ARMS: sleeves so wet that they hang like hides, the hand out of the dark of them ------------------------------------------------------------------------
  const br = brushAt(Q), handR = add(Q.handR, Q.hip);
  const arm = (S: 1 | -1, wrist: V3, hint: V3): { fa: V3; el: V3 } => {
    const nm = S > 0 ? 'L' : 'R', top = sink(T([-0.5, S * 17.5, 83.5])), el = bend(top, wrist, 23, 21, hint), ua = norm(sub(el, top)), fa = norm(sub(wrist, el)), lag = S > 0 ? x.slL : x.slR;
    // (rings along the arm; what of each points down hangs down, the more the nearer the hand)
    const M = 12, st: { p: V3; r: number; h: number }[] = [
      { p: at3(top, ua, -3.5), r: 5.6, h: 0 }, { p: at3(top, ua, 5), r: 6.4, h: 0.5 }, { p: lerp3(top, el, 0.62), r: 5.8, h: 2.5 }, { p: at3(el, norm(sub(ua, fa), ua), 0.8), r: 5.8, h: 6 },
      { p: lerp3(el, wrist, 0.4), r: 6.0, h: 12 }, { p: lerp3(el, wrist, 0.74), r: 6.8, h: 18 }, { p: lerp3(el, wrist, 0.93), r: 7.2, h: 20 },
    ];
    const rows = st.map((q, i) => {
      const w = i < 3 ? ua : i === 3 ? norm(add(ua, fa), fa) : fa, up = sq(Math.abs(w[2]) > 0.93 ? F(83) : [0, 0, 1], w), sd = cross(w, up);
      return Array.from({ length: M }, (_, j) => {
        const a = (j / M) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), low = Math.max(0, -c) ** 1.4 * (j % 2 ? 0.84 : 1.05);
        let v = at3(q.p, up, c * q.r * (j % 2 ? 0.93 : 1.05), sd, s * q.r * (1 - 0.35 * low * clamp(q.h / 12)));
        v = add(add(v, [0, 0, -q.h * low]), mul(lag, low * (q.h / 20)));
        return [v[0], v[1], Math.max(1.2, v[2])] as V3;
      });
    });
    b.loft(`arm${nm}`, sleeve, rows, { back: lining, cap: [true, false], dk: (_i, j) => (j % 2 ? -0.05 : 0.04) });
    b.loft(`wrist${nm}`, hand, along([{ p: lerp3(el, wrist, 0.6), x: 2.1, y: 2.1 }, { p: wrist, x: 1.9, y: 1.9 }], sq([0, 0, 1], fa), 5), { cap: [true, true] });
    return { fa, el };
  };
  const eR = Q.elbowR ?? [-0.7, -0.12, -1], eL = Q.elbowL ?? [-0.7, 0.12, -1];
  const turned = (v: V3): V3 => at3(mul(F(70), v[0]), L(70), v[1], U(70), v[2]);
  if (slump < 0.6) {
    const fall = (Q.dropped ?? 0) > 0;
    if (fall) {
      const w = sub(handR, [0, 0, 3]), a = arm(-1, w, turned(eR));
      openHand(b, 'handR', hand, inkF, w, a.fa, sq([0, -1, 0.3], a.fa), -1, 0.25, null);
    } else {
      const w = sub(handR, mul(norm(sub(handR, T([-0.5, -17.5, 83.5]))), 3.8)), a = arm(-1, w, turned(eR));
      grip(b, 'handR', hand, inkF, handR, br.axis, sub(a.el, handR), 2.3, 1.2);
    }
    if (Q.twoHand !== 0 && !fall) {
      const g = at3(handR, br.axis, Q.twoHand * 30), w = sub(g, mul(norm(sub(g, T([-0.5, 17.5, 83.5]))), 3.8)), a = arm(1, w, turned(eL));
      grip(b, 'handL', hand, inkF, g, br.axis, sub(a.el, g), 2.3, 1.2);
    } else {
      const g = add(Q.handL, Q.hip), w = sub(g, [0, 0, 3]), a = arm(1, w, turned(eL)), way = Q.finger > 0.1 ? norm(lerp3(a.fa, sq([0, 0, 1], F(83)), 0.7 * Q.finger)) : a.fa;
      openHand(b, 'handL', hand, inkF, w, way, sq(Q.finger > 0.1 ? mul(F(83), 1) : [0.2, 1, 0.3], way), 1, mixn(0.42, 0.85, Q.finger), Q.finger > 0.05 ? U(83) : null, Q.finger);
    }
  }

  // --- THE BRUSH: bamboo banded in black lacquer, brass, and a head of hair as thick as the hero, soaked ------------------------------------------------------------
  if (!Q.noBrush) {
    // (his entrance says its ways from square to the eye; this figure's own 0 is a quarter of a turn's half from that)
    const yaw1 = yaw + (Q.turn ?? 0) + 45, near = Q.near ?? 0;
    const far = (q: V3): { p: V3; k: number } => (near > 0 ? nearer(q, handR, yaw1, near) : { p: q, k: 1 });
    const ref = sq([0, 0, 1], br.axis), shaft = BRUSH_LONG - HAIR - FERRULE;
    const seg = (nm: string, m: number, a: number, c: number, ra: number, rc: number, n = 6): void => {
      const [p, q] = [far(at3(br.butt, br.axis, a)), far(at3(br.butt, br.axis, c))];
      b.loft(nm, m, along([{ p: p.p, x: ra * p.k, y: ra * p.k }, { p: q.p, x: rc * q.k, y: rc * q.k }], ref, n), { cap: [true, true] });
    };
    // (cut where it comes toward the eye, so that it grows by degrees)
    const cuts = [0, 0.05, 0.27, 0.32, 0.55, 0.6, 0.93, 1];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const dark = i % 2 === 0, n = near > 0 ? 3 : 1;
      for (let k = 0; k < n; k++) seg(dark ? `band${i}` : `cane${i}`, dark ? lacq : bamboo, shaft * mixn(cuts[i], cuts[i + 1], k / n), shaft * mixn(cuts[i], cuts[i + 1], (k + 1) / n), dark ? 2.6 : 2.15, dark ? 2.6 : 2.15);
    }
    seg('knob', brass, -2.4, 0.4, 1.6, 2.7);
    seg('ferrule', iron, shaft, shaft + FERRULE * 0.72, 2.9, 4.8, 8);
    seg('ferrule2', brass, shaft + FERRULE * 0.72, shaft + FERRULE + 0.6, 5.5, 5.7, 8);
    // THE HAIR: one heavy drop of it, combed into locks, the point last and furthest behind; pressed on something it goes broad and flat
    const fan = Q.fan ?? 0, go = Q.drag ?? [0, 1, 0], back = fan > 0 ? norm(sub(mul(br.axis, dot(go, br.axis)), go), ref) : norm(x.hair, ref);
    const side = norm(cross(br.axis, back), ref), bk = sq(back, br.axis);
    const pull = len(x.hair);
    // (pressed on the letters of his name it goes the way it was passed: art/censor2_sculpt.ts bristlesOf)
    const old = fan > 0 ? bristlesOf(Q).line : [], K0 = (HAIR - BRISTLES) / HAIR;
    const line = (v: number): V3 => (fan > 0
      ? (v <= K0 ? at3(br.base, br.axis, HAIR * v) : ((k: number): V3 => { const i = Math.min(5, Math.floor(k)); return lerp3(old[i], old[i + 1], k - i); })(((v - K0) / (1 - K0)) * 6))
      : add(at3(br.base, br.axis, Math.sqrt(Math.max(HAIR * HAIR * 0.2, HAIR * HAIR - (pull * 0.8) ** 2)) * v + (1 - v) * 0), mul(x.hair, v ** 1.7)));
    const V = [0, 0.1, 0.24, 0.42, 0.6, 0.78, 0.91, 1], RR = [5.6, 7.4, 9.0, 9.4, 8.2, 5.6, 2.9, 0.35], splay = clamp(x.splay + fan);
    // (come round before the eye it is seen near: no thicker for that than the hair it is made of, and every lock of it plain)
    const N = near > 0 || fan > 0 ? 30 : 14, big = 1 - 0.36 * clamp(near + fan);
    const rows = V.map((v, i) => {
      const { p, k } = far(line(v)), t = norm(sub(line(Math.min(1, v + 0.05)), line(Math.max(0, v - 0.05))), br.axis), X = sq(side, t), Y = cross(t, X);
      const wd = big * RR[i] * (1 + splay * (0.25 + (fan > 0 ? 0.7 : 1.25) * v)), th = big * RR[i] * (1 - 0.3 * splay * v);
      return ring(p, mul(X, wd * k), mul(Y, th * k), N, (_d, j) => (j % 2 ? 0.86 - 0.1 * v : 1.05)).map((q): V3 => (near > 0 ? q : [q[0], q[1], Math.max(0.7 + 0.2 * i, q[2])]));
    });
    const hair = b.stuff({ ramp: INKY, gain: 1.75, lift: -0.05, whole: 2, bold: 1.1, paint: lines(N / 2, 21, 0.8, false) });
    b.loft('hair', hair, rows, { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.06 : 0.05) });
    // (locks of it by themselves, each its own length)
    for (let j = 0; j < 9 && splay > 0.3; j++) {
      const s = (j / 8) * 2 - 1, L0 = 0.9 + 0.2 * hash(j, 1, 61), lagk = hash(j, 2, 61) - 0.4;
      const pts = [0.5, 0.75, 1].map((v) => { const q = far(add(at3(line(Math.min(1, v * L0)), side, s * (RR[3] * 0.62 * (1 - v) + splay * 13 * v ** 0.8 + 1.5)), mul(bk, lagk * (3 + splay * 5) * v))); return { p: q.p, x: mixn(2.4, 0.5, v) * q.k, y: mixn(2.4, 0.5, v) * q.k }; });
      b.loft(`lock${j}`, black, along(pts, ref, 4, 45), { cap: [true, true] });
    }
  }

  // --- WHAT HAS LEFT IT: one heavy rope of ink; where it has worn through, drops --------------------------------------------------------------------------------------
  for (let i = 0; i + 1 < x.rope.length;) {
    let j = i;
    while (j < x.rope.length && x.rope[j].r > 0.2) j++;
    if (j - i > 1) b.loft(`rope${i}`, black, along(x.rope.slice(i, j).map((q) => ({ p: q.p, x: q.r, y: q.r * 0.8 })), [0, 0, 1], 6), { cap: [true, true] });
    i = j + 1;
  }
  const wet = b.stuff({ ramp: INKY, gain: 0.95, lift: -0.13, bold: 1.2, paint: (u, v, tone) => { const n = Math.floor(u * 23); return v > 0.18 && v < 0.46 && hash(n, 3, 131) > 0.52 ? Math.max(tone, hash(n, 5, 131) > 0.6 ? 6 : 5) - tone : tone > 4 ? 4 - tone : 0; } });
  x.strands?.forEach((S, k) => {
    for (let i = 0; i + 1 < S.length;) {
      let j = i;
      while (j < S.length && S[j].r > 0.2) j++;
      if (j - i > 1) b.loft(`strand${k}_${i}`, wet, along(S.slice(i, j).map((q) => ({ p: q.p, x: q.r, y: q.r * 0.72 })), [0, 0, 1], 5), { cap: [true, true] });
      i = j + 1;
    }
  });
  x.drops.forEach((q, i) => {
    const w = norm(q.v, [0, 0, -1]), l = clamp(len(q.v) / 90, 0, 2.2);
    b.loft(`drop${i}`, black, along([{ p: at3(q.p, w, -q.r * (1.4 + 2.2 * l)), x: 0.15, y: 0.15 }, { p: at3(q.p, w, -q.r * 0.4), x: q.r * 0.8, y: q.r * 0.8 }, { p: at3(q.p, w, q.r * 0.5), x: q.r, y: q.r }, { p: at3(q.p, w, q.r * 1.2), x: q.r * 0.4, y: q.r * 0.4 }], sq([1, 0, 0], w), 5), { cap: [true, true] });
  });
  x.spill.forEach((q, i) => {
    const n = 11, c: V3 = [q.p[0], q.p[1], 0.7];
    const out = Array.from({ length: n }, (_, j): V3 => { const a = (j / n) * Math.PI * 2, r = q.r * (0.6 + 0.65 * hash(i, j, 71)); return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 0.25]; });
    const m = b.stuff({ ramp: INKY, gain: 0.2, lift: -0.24, paint: (u, v) => [m0(), u > 0.6 && u < 0.85 && v > 0.45 && v < 0.75 ? 5 : 1] }), m0 = (): number => m;
    b.loft(`spill${i}`, m, [Array.from({ length: n }, () => c), out], {});
  });
  // (all of him turned on the floor)
  const y = yaw + (Q.turn ?? 0);
  if (y) {
    const c = Math.cos(y * D), s = Math.sin(y * D), rt = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
    for (const t of b.tris as { p: readonly V3[]; n: V3 }[]) { t.p = t.p.map(rt); t.n = rt(t.n); }
    for (const g of b.glows) { g.a = rt(g.a); g.b = rt(g.b); }
  }
  return b;
}

/** HIM, one moment, from one side. */
export function paintCa(fr: CaFrame, view: PaintView, yaw = 0, C: { w: number; h: number; ax: number; ay: number } = CA_CANVAS): { px: Px; ax: number; ay: number; at: (p: V3) => [number, number]; b: Solid7; names: readonly string[]; piece: Int32Array; thrown: Uint8Array | null } {
  const st = stage(view, C.ax, C.ay, C), b = solidOf(fr, yaw);
  const dr = paint7(b, st, [], C.w, C.h, null);
  // (his rim: round him; not round ink that is in the air, where it is combed)
  const { w: W, h: H, d } = dr.px, loose = fr.x.strands ? dr.names.map((n) => /^(strand|drop|spill)/.test(n)) : null;
  const of = (k: number): number => { const n = dr.piece[k]; return n < 0 ? 0 : n < loose!.length && loose![n] ? 1 : 2; };
  // (a dark line at a part's rim is of no part: it is that part's that it runs along)
  const free = (k: number): boolean => {
    if (of(k) > 0) return of(k) === 1;
    const x = k % W; let ink = false;
    for (let dy = -W; dy <= W; dy += W) for (let dx = -1; dx <= 1; dx++) { const j = k + dy + dx; if (j < 0 || j >= W * H || x + dx < 0 || x + dx >= W) continue; const q = of(j); if (q === 2) return false; if (q === 1) ink = true; }
    return ink;
  };
  const was = loose ? Uint8ClampedArray.from(d) : null;
  if (!fr.p.rimless) edge(dr.px, ENEMY_RIM);
  if (was) for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) if (!was[k * 4 + 3] && d[k * 4 + 3]) {
    let his = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && was[(Y * W + X) * 4 + 3] && !free(Y * W + X)) his = true; }
    if (!his) d.fill(0, k * 4, k * 4 + 4);
  }
  // (told dot by dot which is ink in the air: no light is laid along the rim of that in the game either)
  const thrown = loose ? Uint8Array.from({ length: W * H }, (_, k) => (d[k * 4 + 3] && free(k) ? 1 : 0)) : null;
  return { px: dr.px, ax: C.ax, ay: C.ay, at: (p) => st.at(p) as [number, number], b, names: dr.names, piece: dr.piece, thrown };
}
export { CENSOR_STAND };
