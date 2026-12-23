// THE KING'S ENTRANCE, DRAWN (floor 19): SOMETHING SITS ON HIS CHEST. From Andersen's "The Nightingale" (1843): Death sits on the
// sick emperor's breast, wears his crown and holds his sword, and faces look out of the folds of the bed's curtains; "Music! Music!"
// he cries, and the clockwork bird is run down. Here it is the Hush that sits there. Nothing of the game imports this file; his fight's
// figure (art/king.ts, king_moves.ts) is asked for as it is and not touched.
//
// ONE STAGE FOR ALL OF IT: his great bed, its curtains, him, and the thing on him are painted in one depth, so that nothing goes through
// anything. THE SCENE'S OWN MEASURE, his own lengths (39.19 to a tile): x along the bed to its foot (the floor's x), y away from us to the
// wall behind it (the floor's -y), z up; (0, 0, 0) is the throne's own place on the floor (keep.ts `throne`), whose dais and tiles it takes.

import { COLD, GOLD as OLDGOLD, ROYAL as CLOTH } from './floor19';
import { OAK } from './act2_kit';
import { hash } from './kit';
import type { Ramp } from './kit';
import { FLAME } from './mkit';
import { paintBits, sphere } from './new_mobs3';
import type { Bit, Moment, Put } from './new_mobs3';
import { FOG, GOLD, KING_BODY, KING_REST, SWORD, crownAt, CROWN_HEAD, hushRiding, kingPainter } from './king';
import type { HushPose, KingSay } from './king';
import { KING } from './king_moves';
import { stage, toneOf } from './skin';
import type { Sheet, Stage } from './skin';
import { add, cross, dot, elbowFor, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
import type { Px } from '../engine/px';

const B = KING_BODY;
const D = Math.PI / 180;
const c01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (a: number, b: number, v: number): number => {
  const k = c01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const fr = (v: number): number => v - Math.floor(v);

/** The picture the whole bed is painted on. */
export const KE_CANVAS = { w: 420, h: 360, ax: 190, ay: 270 } as const;

/** The linen, greyed; the thing's dark; the faces in the velvet. */
const LINEN: Ramp = ['#4a4c5a', '#6c6e7c', '#8f919e', '#b2b4be', '#d0d2d8'];
const THING: Ramp = ['#0b0912', '#17131f', '#2a2438', '#463d58', '#6f6586'];
const PALE: Ramp = ['#6a6478', '#9690a6', '#bcb6ca', '#dcd8e6', '#f0eef4'];
const VELVET: Ramp = ['#0c1024', '#171e3e', '#25305e', '#364580', '#5262a4'];
/** The curtain behind him, with the hall's light on it. */
const LITV: Ramp = ['#080b18', '#0f1530', '#1b2448', '#2d3a6c', '#44548e', '#6072a8'] as unknown as Ramp;
const INKY = '#07060d';

// =============================================================================================
// A SURFACE LAID IN THE STAGE'S DEPTH: `f` of (u, v), each 0 to 1; `col` its colour there by how the light falls

const LX = -0.52;
const LY = -0.62;
const LZ = 0.59;
type Col = (u: number, v: number, tone: number, light: number) => string | null;
function surface(p: Sheet, st: Stage, f: (u: number, v: number) => V3, col: Col, out: V3, nu: number, nv: number): void {
  const e = 0.004;
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j <= nv; j++) {
      const u = i / nu;
      const v = j / nv;
      const q = f(u, v);
      const a = sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v));
      const b = sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e)));
      let n = norm(cross(a, b), out);
      if (dot(n, out) < 0) n = mul(n, -1);
      const s = st.seen(n);
      const nn = Math.hypot(s[0], s[1], s[2]) || 1;
      const l = (s[0] * LX + s[1] * LY + s[2] * LZ) / nn;
      const c = col(u, v, toneOf(l), l);
      if (!c) continue;
      const [x, y] = st.at(q);
      p.put(Math.floor(x), Math.floor(y), c, st.near(q));
    }
  }
}
/** A box along the axes, each of its three faces toward us its own surface. */
function box(p: Sheet, st: Stage, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, col: (face: 'top' | 'near' | 'foot', a: number, b: number, tone: number) => string | null): void {
  const N = (d: number): number => Math.max(2, Math.ceil(Math.abs(d) * 1.9));
  const L = (a: number, b: number, k: number): number => a + (b - a) * k;
  surface(p, st, (u, v) => [L(x0, x1, u), L(y0, y1, v), z1], (u, v, t) => col('top', L(x0, x1, u), L(y0, y1, v), t), [0, 0, 1], N(x1 - x0), N(y1 - y0));
  surface(p, st, (u, v) => [L(x0, x1, u), y0, L(z0, z1, v)], (u, v, t) => col('near', L(x0, x1, u), L(z0, z1, v), t), [0, -1, 0], N(x1 - x0), N(z1 - z0));
  surface(p, st, (u, v) => [x1, L(y0, y1, u), L(z0, z1, v)], (u, v, t) => col('foot', L(y0, y1, u), L(z0, z1, v), t), [1, 0, 0], N(y1 - y0), N(z1 - z0));
}

// =============================================================================================
// THE BED: where all of it is

export const BED = { x0: -60, x1: 60, y0: -20, y1: 48, floor: 21, mat: 42, top: 152, mid: 6 } as const;
/** The dais's three steps, as the throne's own (floor19.ts), let out a little for the bed: each its half-width, its near edge, its top. */
export const STEPS = [{ hx: 68, y: -52, z: 7 }, { hx: 66, y: -41, z: 14 }, { hx: 64, y: -30, z: 21 }] as const;

function dais(st: Stage): void {
  STEPS.forEach((s) => {
    const p = st.part();
    box(p, st, -s.hx, s.hx, s.y, 54, s.z - 7, s.z, (face, a, b, t) => {
      if (face === 'foot') return COLD[Math.max(0, t - 1)];
      const run = Math.abs(a) < 25;
      if (run) return Math.abs(a) > 21.5 ? OLDGOLD[Math.min(4, t)] : CLOTH[Math.min(4, face === 'top' && b < s.y + 1.4 ? t + 1 : t)];
      if (face === 'near') return fr((a + 60) / 30) < 0.03 ? COLD[0] : COLD[Math.max(0, Math.min(4, b > s.z - 1.4 ? t + 1 : t))];
      return COLD[Math.min(4, b < s.y + 1.4 ? t + 1 : t)];
    });
  });
}

/** A face pressed out of the velvet from behind: how far it stands out at (a, b) from its middle, and what is dark or pale in it; `w` its half-width. */
interface Face { s: number; z: number; w: number; kind: number }
function pressed(a: number, b: number, w: number, kind: number): { out: number; dark: number; lit: number } | null {
  const x = a / w;
  const y = b / (w * 1.36);
  const e = x * x + y * y;
  if (e > 1) return null;
  const ax = Math.abs(x);
  // (hollow eyes, slanting; a long open mouth, or a drawn one)
  const eye = Math.hypot((ax - 0.4) / 0.26, (y - 0.17 + (kind === 1 ? 0.3 : -0.18) * (ax - 0.4)) / (kind === 2 ? 0.1 : 0.17));
  const mouth = kind === 1 ? Math.hypot(x / 0.27, (y + 0.5) / 0.28) : kind === 2 ? Math.hypot(x / 0.4, (y + 0.48 + 0.25 * x * x) / 0.08) : Math.hypot(x / 0.24, (y + 0.48) / 0.16);
  const dark = eye < 1 || mouth < 1 ? 1 : 0;
  const nose = ax < 0.12 && y > -0.2 && y < 0.24 ? 1 : 0;
  const brow = y > 0.32 && y < 0.5 && ax > 0.12 && ax < 0.74 ? 1 : 0;
  const cheek = ax > 0.38 && ax < 0.72 && y < -0.02 && y > -0.24 ? 1 : 0;
  if (e > 0.62 && hash(Math.round(a * 1.1), Math.round(b * 0.7), 7941) < (e - 0.62) * 2.2) return null;
  return { out: Math.sqrt(1 - e), dark, lit: nose || brow || cheek ? 1 : 0 };
}
/** The velvet's colour: its fold's own shade, and a face in it. */
function velvet(t: number, face: ReturnType<typeof pressed>, dim = 0): string {
  if (face) {
    if (face.dark) return INKY;
    const k = Math.max(1, Math.min(4, 2 + (face.lit ? 1 : 0) + (face.out > 0.62 ? 1 : 0) - dim));
    return ['#131a36', '#28335c', '#42507e', '#6a78a4', '#a2aed0'][k];
  }
  return VELVET[Math.max(0, Math.min(4, t - dim))];
}

/**
 * ONE HALF OF THE CURTAIN BEFORE THE BED: hung by its rings from the rail, its fixed edge at its post, its leading edge at `edge` (along x).
 * The cloth is always as long as half the bed, so the less room it has the deeper its folds. `drag`: how hard it is being hauled at hand
 * height, where unseen fingers have it (its leading edge pulled ahead there, dented by them, its foot trailing).
 */
export interface Half { side: -1 | 1; edge: number; drag: number; faces: Face[]; z0?: number }
const HAND_Z = 92;
function curtain(st: Stage, h: Half): void {
  const post = h.side < 0 ? BED.x0 : BED.x1;
  const long = (BED.x1 - BED.x0) / 2 + 4;
  const room = Math.max(9, Math.abs(h.edge - post));
  const n = 7;
  const deep = Math.min(6.2, 1.2 + (Math.sqrt(Math.max(0, long * long - room * room)) / (n * 4)) * 1.9);
  const z0 = h.z0 ?? BED.floor + 1.5;
  const z1 = BED.top - 2;
  const at = (u: number, v: number, press = true): V3 => {
    const z = z0 + (z1 - z0) * v;
    const dz = z - HAND_Z;
    // (the hand's own pull: ahead at its height, less above it; below it the cloth hangs back)
    const lead = -h.side * -1 * h.drag * (dz > 0 ? 15 * Math.exp(-((dz / 30) ** 2)) : 15 * Math.exp(-((dz / 24) ** 2)) - 9 * sm(0, -60, dz)) * u ** 1.6;
    const x = post + (h.edge - post) * u + lead;
    const wob = 0.5 * Math.sin(v * 5 + u * 9);
    let out = deep * (0.5 + 0.5 * Math.sin((u * n + 0.1 * wob) * Math.PI * 2)) * (1 - 0.55 * v ** 6);
    // (drawn tight about the fist, the folds running to it like the spokes of a wheel)
    const near = h.drag * Math.exp(-(((1 - u) * room / 13) ** 2) - (dz / 15) ** 2);
    out = out * (1 - 0.7 * near) + 5.5 * near;
    if (press) for (const f of h.faces) {
      const q = pressed((u - f.s) * room * h.side * -1, z - f.z, f.w, f.kind);
      if (q) out = Math.max(out * (1 - q.out), 0) + 3 + 5 * q.out;
    }
    return [x, BED.y0 - 5 - out, z];
  };
  const p = st.part();
  surface(p, st, at, (u, v, t) => {
    const z = z0 + (z1 - z0) * v;
    for (const f of h.faces) {
      const q = pressed((u - f.s) * room * h.side * -1, z - f.z, f.w, f.kind);
      if (q) return velvet(t, q);
    }
    // (the hem, gold; the leading edge, bound in gold)
    if (z < z0 + 5) return OLDGOLD[Math.max(0, Math.min(4, t + (z < z0 + 1.4 ? -1 : 0)))];
    if (u > 1 - 2.6 / room) return OLDGOLD[Math.min(4, t + 1)];
    // (the fingers' dents, four of them, one over another, and the thumb's: nothing is there that made them)
    if (h.drag > 0.3) {
      const a = (1 - u) * room;
      for (let i = 0; i < 4; i++) if (Math.hypot((a - 8 - (i === 1 || i === 2 ? 2 : 0)) / 6.2, (z - HAND_Z - 7.5 + i * 5) / 1.7) < 1) return INKY;
    }
    // (folds told by where on the wave it is, deeper than the light alone tells them)
    const w = fr(u * n + 0.05 * Math.sin(v * 5 + u * 9));
    const k = w < 0.12 ? 1 : w < 0.42 ? 3 : w < 0.62 ? 2 : w < 0.8 ? 1 : 0;
    return velvet(Math.round((k + t) / 2 + (z > z1 - 10 ? -0.6 : 0)), null);
  }, [0.2, -1, 0.1], Math.ceil(long * 7), Math.ceil((z1 - z0) * 2.1));
  // its rings on the rail
  const r = st.part();
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const q = at(u, 1, false);
    paintInto(r, st, [q[0], BED.y0 - 5.5, BED.top - 0.5], 2.3, OLDGOLD);
  }
}
/** A small round thing put straight on a part. */
function paintInto(p: Sheet, st: Stage, c: V3, r: number, ramp: Ramp): void {
  const [cx, cy] = st.at(c);
  for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
    const a = (x + 0.5 - cx) / r;
    const b = (y + 0.5 - cy) / r;
    const e = a * a + b * b;
    if (e > 1) continue;
    const z = Math.sqrt(1 - e);
    p.put(x, y, ramp[toneOf(a * LX + b * LY + z * LZ)], st.near(c) + z * r);
  }
}

/** THE BLANKET over him from his waist down, the linen turned back at its head, hanging over the bed's near side; `off`: how far he has dragged it away (0 lying, 1 off him). */
function blanket(st: Stage, off: number): void {
  const p = st.part();
  const X0 = -2 + 26 * off;
  const X1 = 71;
  const long = BED.y1 - BED.y0;
  const HANG = 19;
  const legs = (x: number, y: number): number => {
    const k = 1 - off;
    const up = 12 + 11 * Math.exp(-(((x - 21) / 13) ** 2)) - 5 * sm(30, 52, x) + 5 * Math.exp(-(((x - 48) / 5) ** 2));
    const l = Math.exp(-(((y - BED.mid - 9) / 7.5) ** 2));
    const r = Math.exp(-(((y - BED.mid + 9) / 7.5) ** 2));
    return k * up * Math.max(l, r, 0.72 * Math.exp(-(((y - BED.mid) / 9) ** 2))) + off * 5 * Math.exp(-(((x - 38) / 12) ** 2)) * (0.6 + 0.4 * Math.sin(y * 0.4));
  };
  const f = (u: number, v: number): V3 => {
    const x0 = X0 + (X1 - X0) * u;
    // (over the bed's foot it hangs, as over its side)
    const x = Math.min(x0, 58.5);
    const foot = x0 - x;
    const run = v * (long + HANG);
    const fold = 1.3 * Math.sin(x0 * 0.33 + 1.6 * Math.sin(v * 7)) + 0.7 * Math.sin(x0 * 0.7 + v * 13);
    if (run < long) return [x + (foot > 0 ? 0.6 * (1 + Math.sin(run * 0.5)) : 0), BED.y1 - run, BED.mat + 3.4 + legs(x, BED.y1 - run) + 0.5 * fold - foot];
    const d = run - long;
    return [x, BED.y0 - 1.6 - 1.3 * (1 + Math.sin(x0 * 0.5)) * Math.min(1, d / 6), BED.mat + 3.4 + legs(x, BED.y0) - Math.max(d, foot) - 1.2 * Math.sin(x0 * 0.26)];
  };
  surface(p, st, f, (u, v, t) => {
    const x = X0 + (X1 - X0) * u;
    const run = v * (long + HANG);
    if (u < 0.17) return LINEN[Math.max(0, Math.min(4, t + (u > 0.15 ? -1 : 0)))];
    if (run > long + HANG - 4) return fr(x / 3) < 0.55 ? OLDGOLD[Math.min(4, t + 1)] : OLDGOLD[Math.max(0, t - 1)];
    if (run > long + HANG - 6.5) return VELVET[1];
    const crease = Math.sin(x * 0.33 + 1.6 * Math.sin(v * 7)) < -0.86;
    return CLOTH[Math.max(0, Math.min(4, t - (crease ? 1 : 0)))];
  }, [0, -0.6, 1], 330, 420);
}
/** The pillows piled behind him, dented where he lies. */
function pillows(put: Put): void {
  const P: [V3, number, V3, number][] = [[[-50, BED.mid - 12, 51], 8, [0.35, 0, 0.94], 15], [[-50, BED.mid + 14, 51], 8, [0.35, 0, 0.94], 15], [[-49, BED.mid, 60], 6.5, [0.5, 0, 0.86], 17]];
  P.forEach(([c, thick, up, w], i) => {
    const u = norm(up);
    const l: V3 = [0, 1, 0];
    put(`pillow${i}`, 'pillow', { k: 'ball', c, ax: [mul(cross(l, u), 11), mul(l, w), mul(u, thick)], skin: LINEN });
  });
}

/** The bed's frame: its mattress and side, the headboard, the back curtain and the head's, closed, their faces looking in; its posts and its tester. `torn`: how far its near rail has come down (0 whole, 1 hanging from its far post). */
function frame(st: Stage, torn: number): void {
  const { x0, x1, y0, y1, floor, mat, top } = BED;
  const p = st.part();
  box(p, st, x0 + 2, x1 - 1, y0, y1, floor, floor + 12, (face, a, b, t) => (face !== 'top' && b > floor + 9.6 ? OLDGOLD[Math.min(4, t + 1)] : face !== 'top' && (fr((a + 60) / 20) < 0.08 || b < floor + 2) ? OAK[0] : OAK[t]));
  const m = st.part();
  box(m, st, x0 + 3, x1 - 3, y0 + 1, y1, floor + 12, mat + 1.5, (face, _a, b, t) => LINEN[Math.max(0, t - (face === 'top' ? 0 : b < mat - 3 ? 1 : 0))]);
  // the curtain behind him, and the one behind his head: closed, in the bed's own dark, the faces in them looking down at him
  const back: Face[] = [{ s: 0.2, z: 112, w: 8.5, kind: 1 }, { s: 0.45, z: 126, w: 7, kind: 0 }, { s: 0.63, z: 100, w: 8, kind: 2 }, { s: 0.86, z: 118, w: 8.5, kind: 1 }];
  const head: Face[] = [{ s: 0.3, z: 118, w: 7, kind: 0 }, { s: 0.74, z: 128, w: 7, kind: 1 }];
  for (const [which, F] of [[0, back], [1, head]] as const) {
    const q = st.part();
    const L = which === 0 ? x1 - x0 : y1 - y0;
    surface(q, st, (u, v) => {
      const z = mat + (top - 2 - mat) * v;
      const w = 1.7 * Math.sin((u * L * Math.PI * 2) / 11);
      return which === 0 ? [x0 + u * L, y1 - 1 - w, z] : [x0 + 1 + w, y1 - u * L, z];
    }, (u, v, t) => {
      const z = mat + (top - 2 - mat) * v;
      for (const f of F) {
        const f2 = pressed((u - f.s) * L * (which === 0 ? 1 : 1), z - f.z, f.w, f.kind);
        if (f2) return velvet(t, f2, 1);
      }
      const w = fr((u * L) / 11);
      const far = which === 0 ? Math.hypot((u * L - 40) / 44, (z - 84) / 36) : 1.2 - 0.5 * v;
      const lit = far < 0.62 ? 2 : far < 0.92 ? 1 : far < 1.2 ? 0 : -1;
      const k = (w < 0.3 ? 2 : w < 0.6 ? 1 : 0) + lit;
      return LITV[Math.max(0, Math.min(5, k + 1 - (v > 0.86 ? 1 : 0)))];
    }, which === 0 ? [0, -1, 0] : [1, 0, 0], Math.ceil(L * 2.4), 240);
  }
  const hb = st.part();
  box(hb, st, x0 + 1, x0 + 4, y0 + 4, y1 - 3, mat, mat + 44, (face, a, b, t) => (face === 'foot' ? (b > mat + 40 || a < y0 + 7 || a > y1 - 6 ? OLDGOLD[Math.min(4, t + 1)] : fr((a + 60) / 11) < 0.1 ? OAK[0] : OAK[t]) : OLDGOLD[t]));
  // THE POSTS, turned oak ringed in gold
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  for (const [x, y] of [[x0, y1], [x1, y1], [x0, y0], [x1, y0]] as const) {
    const id = `post${x}${y}`;
    put(id, id, { k: 'rod', a: [x, y, floor], b: [x, y, top], ra: 3.1, rb: 2.8, ramp: OAK });
    for (const z of [floor + 4, floor + 24, 78, 122]) put(id, id, { k: 'ball', c: [x, y, z], ax: [[4, 0, 0], [0, 4, 0], [0, 0, 2.6]], skin: OLDGOLD });
    put(id, id, { k: 'rod', a: [x, y, top + 8], b: [x, y, top + 19], ra: 2.6, rb: 0.4, ramp: OLDGOLD });
  }
  // (the curtain at its foot, drawn back to the far post and tied, a heavy tassel on it)
  put('tied', 'tied', { k: 'rod', a: [x1 - 1, y1 - 7, top - 3], b: [x1 - 1, y1 - 4, 88], ra: 7, rb: 3.6, ramp: VELVET });
  put('tied', 'tied', { k: 'rod', a: [x1 - 1, y1 - 4, 86], b: [x1 - 1, y1 - 7, floor + 4], ra: 3.6, rb: 6.8, ramp: VELVET });
  put('tie', 'tie', { k: 'ball', c: [x1 - 1, y1 - 4, 87], ax: [[4.6, 0, 0], [0, 4.6, 0], [0, 0, 2]], skin: OLDGOLD });
  put('tie', 'tie', { k: 'rod', a: [x1 + 3, y1 - 7, 84], b: [x1 + 3, y1 - 7, 72], ra: 1.4, rb: 2.6, ramp: OLDGOLD });
  // THE RAIL the curtain before the bed hangs from (torn: gone, down with the cloth)
    if (torn < 1) put('rail', 'rail', { k: 'rod', a: [x0, y0 - 5.5, top - 0.5], b: [x1, y0 - 5.5, top - 0.5], ra: 1.3, rb: 1.3, ramp: OLDGOLD });
  paintBits(st, bits, [0, 0, 60]);
  // THE TESTER over it, its valance scalloped and fringed with gold, a swan's gilt between
  const T = st.part();
  box(T, st, x0 - 4, x1 + 4, y0 - 4, y1 + 3, top, top + 7, (face, a, b, t) => (face === 'top' ? (a < x0 - 1 || a > x1 + 1 || b < y0 - 1 || b > y1 ? OLDGOLD[Math.max(1, t - 1)] : fr((a + b + 200) / 17) < 0.06 || fr((a - b + 200) / 17) < 0.06 ? VELVET[0] : VELVET[Math.hypot(a, b - 14) > 44 ? 1 : 2]) : b > top + 4.6 ? OLDGOLD[Math.min(4, t + 1)] : b < top + 1.3 ? OLDGOLD[t] : OAK[Math.max(0, t)]));
  for (const [face, L] of [['near', x1 - x0 + 8], ['foot', y1 - y0 + 7]] as const) {
    const v0 = st.part();
    surface(v0, st, (u, v) => (face === 'near' ? [x0 - 4 + u * L, y0 - 4.6 - 0.8 * Math.sin((u * L * Math.PI * 2) / 8), top - 15 + 15.5 * v] : [x1 + 4.6 + 0.8 * Math.sin((u * L * Math.PI * 2) / 8), y0 - 4 + u * L, top - 15 + 15.5 * v]), (u, v, t) => {
      const s = u * L;
      if (face === 'near' && torn > 0 && s < L * 0.44 * torn) return null;
      const z = 15.5 * v;
      const sc = 1 + 7 * Math.abs(Math.sin((s / 21.3) * Math.PI)) ** 0.8;
      const up = z - (8 - sc);
      if (up < 0) return null;
      if (up < 3) return fr(s / 2.4) < 0.5 ? OLDGOLD[Math.min(4, t + 1)] : OLDGOLD[2];
      if (up < 4.2) return VELVET[0];
      return CLOTH[Math.max(0, Math.min(4, t - (fr(s / 8) > 0.6 ? 1 : 0)))];
    }, face === 'near' ? [0, -1, 0] : [1, 0, 0], Math.ceil(L * 2.6), 40);
  }
}

// =============================================================================================
// THE THING ON HIS CHEST: the Hush, small: squatting, its knees up by its ears, his crown down on its brows, his sword across its knees

/** Where it is: `c` the middle of what it sits on, `f` the way it faces (level), `look` the way its face looks; `k` how big; `arms` where its hands are. */
export interface ThingPose { c: V3; f: V3; look: V3; up?: V3; k?: number; handL: V3; handR: V3; kick?: number; squeeze?: number }
export interface ThingAt { head: V3; hf: V3; hl: V3; hu: V3; crown: V3; knees: [V3, V3] }
export function thingAt(P: ThingPose): ThingAt {
  const k = P.k ?? 1;
  const u = norm(P.up ?? [0, 0, 1]);
  const f = norm(sub(P.f, mul(u, dot(P.f, u))));
  const l = cross(u, f);
  const at = (a: number, b: number, z: number): V3 => add(P.c, add(mul(f, a * k), add(mul(l, b * k), mul(u, z * k))));
  const hf = norm(P.look);
  const hl = norm(cross(u, hf));
  const hu = cross(hf, hl);
  const head = at(4.6, 0, 20.5);
  const kick = P.kick ?? 0;
  return { head, hf, hl, hu, crown: add(head, add(mul(hu, 7.4 * k), mul(hf, -1.2 * k))), knees: [at(8 + 3 * kick, 9.5, 14.5 - 5 * kick), at(8 - 2 * kick, -9.5, 14.5 + 3 * kick)] };
}
function thing(put: Put, P: ThingPose): void {
  const k = P.k ?? 1;
  const u = norm(P.up ?? [0, 0, 1]);
  const f = norm(sub(P.f, mul(u, dot(P.f, u))));
  const l = cross(u, f);
  const at = (a: number, b: number, z: number): V3 => add(P.c, add(mul(f, a * k), add(mul(l, b * k), mul(u, z * k))));
  const A = thingAt(P);
  const kick = P.kick ?? 0;
  const pinch = 1 - 0.28 * (P.squeeze ?? 0);
  // its back: a hunched sack of dark, ragged at its edge
  const ragged = (seed: number) => (q: V3, t: number): string => {
    const h = hash(Math.round(q[1] * 5) + seed, Math.round(q[2] * 5), 7911);
    return THING[Math.max(0, Math.min(4, t + (h < 0.16 ? -1 : 0)))];
  };
  put('tBody', 'tBody', { k: 'ball', c: at(-1.5, 0, 7), ax: [mul(f, 7.4 * k * pinch), mul(l, 8.2 * k * pinch), mul(u, 7.6 * k)], skin: ragged(1) });
  put('tBody', 'tBody', { k: 'ball', c: at(-1.2, 0, 14), ax: [mul(f, 6.2 * k * pinch), mul(l, 8.8 * k * pinch), mul(u, 6.4 * k)], skin: ragged(2) });
  // its legs: thin, the knees up past its elbows, the long feet spread flat
  ([1, -1] as const).forEach((s, i) => {
    const hip = at(1, s * 5.5, 5);
    const knee = A.knees[i];
    const foot = kick ? at(9 + 5 * kick * (i ? 1 : 0.4), s * 7, 2 - 9 * kick * (i ? 0.3 : 1)) : at(7.6, s * 10, 0.9);
    put(`tLeg${i}`, `tLeg${i}`, { k: 'rod', a: hip, b: knee, ra: 2.7 * k, rb: 1.9 * k, ramp: THING });
    put(`tLeg${i}`, `tLeg${i}`, { k: 'rod', a: knee, b: foot, ra: 1.9 * k, rb: 1.3 * k, ramp: THING });
    for (const d of [-0.5, 0, 0.5]) put(`tLeg${i}`, `tLeg${i}`, { k: 'rod', a: foot, b: add(foot, add(mul(f, 5.4 * k), add(mul(l, (d * 5 + s * 1.6) * k), mul(u, kick ? -2 : 0)))), ra: 1.0 * k, rb: 0.4, ramp: THING });
  });
  // its arms: far too long, hanging from hunched shoulders out over its knees to what it holds
  for (const [s, hand] of [[1, P.handL], [-1, P.handR]] as const) {
    const sh = at(0, s * 7.6 * pinch, 16.5);
    const mid = add(lerp3(sh, hand, 0.45), add(mul(l, s * 6 * k), mul(u, 3.4 * k)));
    const id = `tArm${s}`;
    put(id, id, { k: 'ball', c: sh, ax: sphere(3 * k), skin: THING });
    put(id, id, { k: 'rod', a: sh, b: mid, ra: 2.2 * k, rb: 1.6 * k, ramp: THING });
    put(id, id, { k: 'rod', a: mid, b: hand, ra: 1.6 * k, rb: 1.3 * k, ramp: THING });
    // (its long pale-tipped fingers, over and round it)
    for (let j = 0; j < 4; j++) {
      const b0 = add(hand, add(mul(f, 1.2 * k), mul(l, (j - 1.5) * 1.6 * k)));
      const b1 = add(b0, add(mul(f, 1.6 * k), mul(u, -2.4 * k)));
      put(id, id, { k: 'rod', a: b0, b: b1, ra: 0.85 * k, rb: 0.7 * k, ramp: FOG });
      put(id, id, { k: 'rod', a: b1, b: add(b1, add(mul(f, -1.2 * k), mul(u, -1.4 * k))), ra: 0.7 * k, rb: 0.4, ramp: PALE });
    }
  }
  // ITS HEAD: a pale mask in a dark hood, too big for its neck; two round eyes that do not blink
  const { head, hf, hl, hu } = A;
  put('tHead', 'tHood', { k: 'ball', c: add(head, mul(hf, -2.2 * k)), ax: [mul(hf, 6.2 * k), mul(hl, 7.4 * k), mul(hu, 7.6 * k)], skin: (q, t) => (q[0] > 0.42 ? null : THING[t]) });
  put('tFace', 'tMask', {
    k: 'ball', c: add(head, mul(hu, -0.6 * k)), ax: [mul(hf, 5.4 * k), mul(hl, 6.2 * k), mul(hu, 7.2 * k)],
    skin: (q, t) => {
      if (q[0] < 0.1) return null;
      const s = Math.abs(q[1]);
      const e = Math.hypot((s - 0.42) / 0.27, (q[2] - 0.08) / 0.25);
      if (e < 0.52) return Math.hypot(s - 0.36, q[2] - 0.13) < 0.075 ? FLAME[2] : FLAME[1];
      if (e < 1) return INKY;
      // (a small closed mouth, set)
      if (s < 0.26 && Math.abs(q[2] + 0.5) < 0.05) return INKY;
      if (s > 0.5 && q[2] < -0.18) return PALE[Math.max(0, t - 2)];
      return PALE[Math.max(1, Math.min(4, t))];
    },
  });
}
/** Its fog, creeping down off it over what it sits on (grains, laid after the edge). */
function thingFog(P: ThingPose, t: number): [V3, string, number][] {
  const out: [V3, string, number][] = [];
  for (let i = 0; i < 46; i++) {
    const life = fr(t / 2.4 + hash(i, 1, 7921));
    const a = hash(i, 2, 7921) * Math.PI * 2;
    const r = 7 + 14 * life;
    out.push([add(P.c, [Math.cos(a) * r, Math.sin(a) * r * 0.7, 2.5 + 3 * hash(i, 3, 7921) - 7 * life * life]), life < 0.4 ? FOG[3] : FOG[2], life < 0.6 ? 2 : 1]);
  }
  return out;
}

// =============================================================================================
// HIM: his fight's own figure, posed here

type Pose = Partial<Bones>;
const HIP_H = B.ankle + B.shank + B.thigh;
const posed = (q: Pose): Posed => ({ ...KING_REST, ...q }) as Posed;
/** Him at a pose: his fight's painter asked for him so (`say`: his crown, his sword, what rides him), without the parts named in `less`. */
function himBits(st: Stage, q: Posed, t: number, say: Partial<KingSay>, less: (part: string) => boolean): { bits: Bit[]; grains: [V3, string, number][]; s: Skeleton } {
  const s = solve(B, q);
  const m = { s, q, t, come: [0, 0, 0], wind: 0, blur: false, glint: 0, bare: false, skull: false, rally: 0 } as unknown as Moment;
  const P = kingPainter({ hush: () => null, ...say } as KingSay);
  const bits = P.bits(st, m).filter((b) => !less(b.part));
  return { bits, grains: P.grains(st, m) as [V3, string, number][], s };
}
/** A hand put at a point of the scene, his elbow the way asked. */
function reachTo(q: Pose, left: boolean, p: V3, elbow: V3): Pose {
  const w: Pose = left ? { ...q, lhIn: 2, lhx: p[0], lhy: p[1], lhz: p[2], le: 0 } : { ...q, rhIn: 2, rhx: p[0], rhy: p[1], rhz: p[2], re: 0 };
  const e = elbowFor(B, posed(w), left, norm(elbow));
  return left ? { ...w, le: e } : { ...w, re: e };
}

// ---------------------------------------------------------------------------------------------
// THE STILLS

function layGrains(px: Px, st: Stage, g: ReadonlyArray<readonly [V3, string, number]>): void {
  for (const [p, c, size] of g) {
    const [x, y] = st.at(p);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) px.set(Math.round(x) + i, Math.round(y) + j, c);
  }
}
const newStage = (can: { w: number; h: number; ax: number; ay: number } = KE_CANVAS): Stage => stage('front', can.ax, can.ay, can);

/** 1. THE CURTAINS, `k` of the way drawn back (0 closed). */
export const FACES_L: Face[] = [{ s: 0.24, z: 114, w: 9.5, kind: 1 }, { s: 0.55, z: 74, w: 10.5, kind: 0 }, { s: 0.68, z: 125, w: 8, kind: 2 }];
export const FACES_R: Face[] = [{ s: 0.3, z: 82, w: 10.5, kind: 2 }, { s: 0.62, z: 120, w: 9.5, kind: 1 }, { s: 0.74, z: 60, w: 8, kind: 0 }];
export function curtainsAt(st: Stage, k: number, drag: number): void {
  curtain(st, { side: -1, edge: -50 * k, drag, faces: FACES_L });
  curtain(st, { side: 1, edge: 51.5 * k, drag, faces: FACES_R });
}

/** Him lying, propped on his pillows, his head rolled to us, his arms outside the blanket. `gasp` 0 to 1: a breath got in. */
export function lying(gasp = 0): Pose {
  let q: Pose = {
    px: -8, py: BED.mid - 1, pz: BED.mat + 10 - HIP_H, yaw: 0, pitch: -58 + 2 * gasp, roll: 0, twist: -12, bend: 4, side: 0, hunch: 4,
    faceTurn: -50, faceUp: 26 + 10 * gasp, faceTilt: -16,
    lfx: 44, lfy: BED.mid, lfz: BED.mat, rfx: 44, rfy: BED.mid, rfz: BED.mat, lkUp: 60, rkUp: 60, lk: 0, rk: 0,
  };
  // (his right hand fallen over the bed's edge, open)
  q = reachTo(q, false, [-14, BED.y0 - 4, BED.mat - 1], [-0.1, -0.7, 0.7]);
  q = reachTo(q, true, [4, BED.mid + 25, BED.mat + 8], [-0.2, 1, 0.1]);
  return q;
}
const IN_BED = (part: string): boolean => /^(leg|shin|foot|knee|mantle|fauld)/.test(part);
/** The thing sat on him: on the breastplate, turned to the hero; `look` where its eyes are. */
export function sitting(look: V3, s: Skeleton): ThingPose {
  const c = add(lerp3(s.waist, s.pelvis, 0.6), [5, -1, 10.5]);
  const f = norm([0.5, -0.86, 0]);
  const P: ThingPose = { c, f, look, k: 1.25, handL: c, handR: c };
  const [kl, kr] = thingAt(P).knees;
  return { ...P, handL: add(kl, add(mul(f, 1.5), [0, 0, 4.4])), handR: add(kr, add(mul(f, 1.5), [0, 0, 4.4])) };
}
const swordAcross = (P: ThingPose): { pommel: V3; way: V3; across: V3 } => {
  const [kl, kr] = thingAt(P).knees;
  const way = norm(add(sub(kl, kr), [0, 0, -1.5]));
  const on = add(lerp3(kl, kr, 0.5), add(mul(P.f, 1.2), [0, 0, 2.9]));
  // (its hilt beyond its right hand, the long blade out past its left over the bed's foot; its flat up, on its knees)
  return { pommel: add(on, mul(way, -(SWORD.pommel + 9))), way, across: norm(cross(norm([0.45, -0.45, 0.8]), way)) };
};
export interface Still { px: Px; can: { w: number; h: number; ax: number; ay: number }; lights: { x: number; y: number; r: number; color: string; a: number }[] }
const wrap = (st: Stage, rim: string | null, grains: ReadonlyArray<readonly [V3, string, number]>, can: Still['can'] = KE_CANVAS): Still => {
  const px = st.whole(rim);
  layGrains(px, st, grains);
  return { px, can, lights: [] };
};
/** The bed with him and the thing in it, its curtains `k` drawn. */
export function bedStill(k: number, drag: number, look: V3, t = 0): Still {
  const st = newStage();
  dais(st);
  frame(st, 0);
  blanket(st, 0);
  const q = posed(lying(0.4));
  const s = solve(B, q);
  const P = sitting(look, s);
  const A = thingAt(P);
  const H = himBits(st, q, t, { dropped: () => swordAcross(P), crown: () => 'away' }, IN_BED);
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  pillows(put);
  if (k > 0) bits.push(...H.bits);
  cry(put, s, 0.5);
  thing(put, P);
  // HIS CROWN, down on its brows, a little to one side
  const cu = norm(add(A.hu, mul(A.hl, 0.2)));
  crownAt(put, A.crown, A.hf, norm(cross(cu, A.hf)), cu, [CROWN_HEAD[0] * 1.18, CROWN_HEAD[1] * 1.4, CROWN_HEAD[2]], t, 1.1, 'tCrown');
  paintBits(st, bits, s.pelvis);
  if (k < 1) curtainsAt(st, k, drag);
  else curtainsAt(st, 1, 0);
  return wrap(st, null, k > 0.25 ? thingFog(P, t) : []);
}
/** The closed bed, as the hero first sees it. */
export const closedStill = (): Still => bedStill(0, 0, [0, -1, 0]);

/** 5. HIS HAND ROUND THE THING, half risen: sat up out of the pillows, his left hand hauling on the curtain, the thing held out before him in his fist. */
export function risingStill(t = 0): Still {
  const st = newStage();
  dais(st);
  frame(st, 0);
  blanket(st, 0.8);
  const fist: V3 = [-29, -47, 101];
  let q: Pose = {
    px: 8, py: -15, pz: 57 - HIP_H, yaw: -50, pitch: 16, roll: -6, twist: 8, bend: 14, side: -10, hunch: 12, shrug: 0.25,
    faceTurn: -88, faceUp: 14, faceTilt: 8,
    lfx: 29, lfy: -34, lfz: 21.3, lft: -34, rfx: 1, rfy: -46.5, rfz: 7.4, rft: -84, lkUp: 6, rkUp: 6, lk: -30, rk: -80,
  };
  q = reachTo(q, false, fist, [0.1, 0.1, -1]);
  q = reachTo(q, true, [57, -24, 113], [0.7, 0.2, -0.7]);
  const pq = posed(q);
  const s = solve(B, pq);
  const up = norm([-0.2, 0.05, 1]);
  const P: ThingPose = { c: add(s.handR, [-6, -8, -12]), f: norm([0.55, -0.83, 0]), up, look: norm([0.5, -0.86, 0.1]), k: 1.3, kick: 1, squeeze: 1, handL: [0, 0, 0], handR: [0, 0, 0] };
  // (one of its hands clawing at his fingers, the other still on the hilt of his sword)
  const hilt = add(P.c, [18, -10, -2]);
  P.handL = hilt;
  P.handR = add(P.c, [-5, -14, 22]);
  const A = thingAt(P);
  const way = norm([0.42, -0.2, -0.88]);
  const H = himBits(st, pq, t, { dropped: () => ({ pommel: add(hilt, mul(way, -6)), way, across: norm(cross(way, st.eye)) }), crown: () => 'away' }, (p) => /^(mantle|handR)/.test(p));
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  pillows(put);
  bits.push(...H.bits);
  cry(put, s, 1);
  thing(put, P);
  gripRound(put, s, P);
  const cu = norm(add(A.hu, mul(A.hl, -0.5)));
  crownAt(put, add(A.crown, mul(A.hl, 0.8)), A.hf, norm(cross(cu, A.hf)), cu, [CROWN_HEAD[0] * 1.18, CROWN_HEAD[1] * 1.4, CROWN_HEAD[2]], t, 1.1, 'tCrown');
  paintBits(st, bits, s.pelvis);
  curtain(st, { side: -1, edge: -51, drag: 0, faces: FACES_L });
  hauled(st, s.handL);
  return wrap(st, null, thingFog(P, t));
}
/** The near curtain torn off its rings and hanging from his left fist, bunched there and spreading to the floor. */
function hauled(st: Stage, hand: V3): void {
  const p = st.part();
  surface(p, st, (u, v) => {
    const w = 3 + 15 * v ** 0.7;
    const z = hand[2] + 5 - (hand[2] + 5 - BED.floor - 1) * v + (v < 0.05 ? 0 : 0);
    return [hand[0] + 1 + (u - 0.5) * 2 * w, hand[1] - 3 - (1 + 2.6 * v) * (1 + Math.sin(u * Math.PI * 9 + 1.2 * Math.sin(v * 4))) - 2 * v, z];
  }, (u, v, t) => {
    if (v > 0.955 || u < 0.04) return OLDGOLD[Math.min(4, t + 1)];
    const k = Math.sin(u * Math.PI * 9 + 1.2 * Math.sin(v * 4));
    const q = pressed((u - 0.42) * (6 + 30 * v ** 0.7), (0.5 - v) * 95, 8.5, 1);
    if (q) return velvet(t, q);
    return VELVET[Math.max(0, Math.min(4, Math.round((t + (k > 0.4 ? 3 : k > -0.3 ? 2 : 0)) / 2)))];
  }, [0, -1, 0.1], 160, 240);
}
/** His mouth open in his beard: `k` how far. */
function cry(put: Put, s: Skeleton, k: number): void {
  const [f, l, u] = s.face;
  const c = add(s.head, add(mul(f, B.headR[0] * 0.95), mul(u, -B.headR[2] * 0.56)));
  put('head', 'mouth', { k: 'ball', c, ax: [mul(f, 2.4), mul(l, 1.9 + 0.5 * k), mul(u, 0.8 + 2 * k)], skin: ['#12060c', '#12060c', '#1c0a12', '#2c1019', '#2c1019'] });
}
/** HIS GREAT HAND closed round it: four plated fingers across its middle and the thumb over them, from the end of his own wrist. */
function gripRound(put: Put, s: Skeleton, P: ThingPose): void {
  const u = norm(P.up ?? [0, 0, 1]);
  const mid = add(P.c, mul(u, 11));
  const from = norm(sub(sub(s.handR, mid), mul(u, dot(sub(s.handR, mid), u))));
  const side = cross(u, from);
  put('grip', 'grip', { k: 'ball', c: add(mid, mul(from, 9.6)), ax: [mul(from, 3.6), mul(side, 6), mul(u, 7)], skin: GOLD });
  for (let i = 0; i < 4; i++) {
    const z = 5.6 - i * 3.7;
    let prev: V3 | null = null;
    for (let j = 0; j <= 4; j++) {
      const a = (28 + j * 37) * D;
      const R = 11 - 0.25 * j;
      const p = add(mid, add(mul(u, z - 0.3 * j), add(mul(from, Math.cos(a) * R), mul(side, Math.sin(a) * R))));
      if (prev) put(`grip${i}`, `grip${i}`, { k: 'rod', a: prev, b: p, ra: 2.2 - 0.12 * j, rb: 2.1 - 0.12 * j, ramp: GOLD });
      prev = p;
    }
  }
  let prev: V3 | null = null;
  for (let j = 0; j <= 3; j++) {
    const a = -(26 + j * 36) * D;
    const p = add(mid, add(mul(u, 4.5 - j * 1.2), add(mul(from, Math.cos(a) * 11.4), mul(side, Math.sin(a) * 11.4))));
    if (prev) put('thumb', 'thumb', { k: 'rod', a: prev, b: p, ra: 2.3 - 0.15 * j, rb: 2.2 - 0.15 * j, ramp: GOLD });
    prev = p;
  }
}

/** 6. ON THE STEPS, broad to us: crown and sword his own again, the curtains and the blankets down with him; and over his shoulder, its fingers. `climb` 0 to 1: how far up his back the Hush has got (1: as it rides him in his fight). */
export function standingStill(climb: number, t = 0): Still {
  const st = newStage();
  dais(st);
  frame(st, 1);
  blanket(st, 1);
  let q: Pose = {
    px: 6, py: -33, pz: 14 - 3.6, yaw: -58, pitch: 1, roll: 0, twist: 8, bend: 2, side: 0, hunch: 4,
    faceTurn: -52, faceUp: 6, faceTilt: 0,
    lfx: 23, lfy: -39, lfz: 14, lft: -30, rfx: -9, rfy: -45, rfz: 7, rft: -84, lk: -34, rk: -78,
  };
  q = reachTo(q, false, [-33, -52, 92], [-0.6, -0.2, -0.9]);
  q = reachTo(q, true, [33, -31, 62], [0.9, 0.3, -0.1]);
  const dir = norm([-0.44, -0.2, 0.87]);
  q = { ...q, wAz: Math.atan2(dir[1], dir[0]) / D, wEl: Math.asin(dir[2]) / D, wRoll: 0 };
  let best = -1;
  for (let roll = 0; roll < 180; roll += 5) {
    const k = solve(B, posed({ ...q, wRoll: roll }));
    const flat = Math.abs(dot(norm(cross(k.point, k.across)), st.eye));
    if (flat > best) {
      best = flat;
      q.wRoll = roll;
    }
  }
  const pq = posed(q);
  const lag: V3 = [0, 0, 0];
  const rider = (sk: Skeleton): HushPose => {
    const h = hushRiding(sk, t, lag);
    const dn = -30 * (1 - climb);
    const M = (p: V3): V3 => add(add(p, [0, 0, dn]), mul(sk.chest[1], 15 * (1 - climb) * 2));
    return { ...h, head: M(h.head), shL: M(h.shL), shR: M(h.shR), chest: M(h.chest), waist: M(h.waist) };
  };
  const s = solve(B, pq);
  const H = himBits(st, pq, t, { hush: () => rider(s), crown: () => null }, () => false);
  paintBits(st, H.bits, s.pelvis);
  wreck(st);
  return wrap(st, null, H.grains);
}
/** What came down with him: the curtains off their rail and the blanket, heaped down the steps behind his heels, their gold hems over all. */
function wreck(st: Stage): void {
  const heap = (cx: number, cy: number, w: number, d: number, h: number, seed: number, ramp: Ramp): void => {
    const p = st.part();
    const ground = (y: number): number => (y > -30 ? 21 : y > -41 ? 14 : y > -52 ? 7 : 0);
    surface(p, st, (u, v) => {
      const a = u * Math.PI * 2;
      const r = Math.sqrt(v) * (1 + 0.16 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 7 + seed * 2));
      const x = cx + Math.cos(a) * r * w;
      const y = cy + Math.sin(a) * r * d;
      const g = (ground(y - 2.5) + ground(y) + ground(y + 2.5)) / 3;
      const ridge = 0.5 + 0.5 * Math.sin(x * 0.36 + y * 0.05 + seed + 0.8 * Math.sin(y * 0.09 + seed));
      return [x, y, g + 0.6 + h * Math.max(0, 1 - v) ** 0.7 * (0.35 + 0.65 * ridge)];
    }, (_u, v, t) => (v > 0.94 ? OLDGOLD[Math.min(4, t + 1)] : ramp[Math.max(0, Math.min(4, t))]), [0, 0, 1], 420, 150);
  };
  heap(-42, -29, 25, 17, 9, 1.3, VELVET);
  heap(46, -35, 22, 14, 8, 4.1, VELVET);
}

// =============================================================================================
// THE CLOCKWORK NIGHTINGALE on its cushion by the bed: gold and silver, set with stones, its key in its back

export const NIGHT_CANVAS = { w: 120, h: 130, ax: 56, ay: 104 } as const;
const SILVER: Ramp = ['#3c3e48', '#5e626e', '#868a96', '#aeb2bc', '#d0d3da'];
/** `lift`: its head 0 hung, 1 lifted; `open` its beak; `spring` how far its spring has jumped out of its breast. */
export function birdStill(lift: number, open: number, spring: number): Still {
  const can = NIGHT_CANVAS;
  const st = stage('frontL', can.ax, can.ay, can);
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  // its little table: a gilt stem on three feet, a round top, the cushion of royal silk
  for (let i = 0; i < 3; i++) {
    const a = (i * 120 + 20) * D;
    put('foot', 'foot', { k: 'rod', a: [0, 0, 7], b: [Math.cos(a) * 11, Math.sin(a) * 11, 1.2], ra: 1.5, rb: 1.2, ramp: OLDGOLD });
  }
  put('stem', 'stem', { k: 'rod', a: [0, 0, 6], b: [0, 0, 27], ra: 1.9, rb: 1.5, ramp: OLDGOLD });
  put('stem', 'stem', { k: 'ball', c: [0, 0, 16], ax: sphere(3), skin: OLDGOLD });
  put('top', 'top', { k: 'ball', c: [0, 0, 28], ax: [[15, 0, 0], [0, 15, 0], [0, 0, 1.6]], skin: OLDGOLD });
  put('cushion', 'cushion', { k: 'ball', c: [0, 0, 32], ax: [[13, 0, 0], [0, 13, 0], [0, 0, 4.2]], skin: CLOTH });
  for (const [x, y] of [[-11, -11], [11, -11], [-11, 11], [11, 11]] as const) put('tassel', 'tassel', { k: 'rod', a: [x, y, 32], b: [x * 1.1, y * 1.1, 25], ra: 1.1, rb: 1.8, ramp: OLDGOLD });
  const O: V3 = [0, 0, 36];
  const at = (x: number, y: number, z: number): V3 => add(O, [x, y, z]);
  // legs; a plump breast scaled in gold, stones set in it; folded silver wings; the tail
  for (const k of [-1, 1]) {
    put('legs', 'legs', { k: 'rod', a: at(0, k * 3, 6), b: at(2, k * 3.2, 0.6), ra: 0.9, rb: 0.8, ramp: GOLD });
    for (const d of [-0.5, 0, 0.5]) put('legs', 'legs', { k: 'rod', a: at(2, k * 3.2, 0.6), b: at(6, k * 3.2 + d * 5, 0.4), ra: 0.7, rb: 0.5, ramp: GOLD });
  }
  const bu = norm([-0.3, 0, 1]);
  const bf = cross([0, 1, 0], bu);
  put('body', 'body', {
    k: 'ball', c: at(0, 0, 13), ax: [mul(bf, 10), [0, 8.4, 0], mul(bu, 9.6)],
    skin: (q, t) => {
      if (spring > 0 && q[0] > 0.55 && Math.hypot(q[1], q[2] + 0.05) < 0.34) return INKY;
      const row = Math.round((q[2] + 1) * 5);
      const cell = Math.floor((q[1] + 1 + (row % 2) * 0.13) * 3.8);
      if (q[0] > 0.2 && hash(row, cell, 7931) < 0.2) return ['#a03a4c', '#3a50c8', '#d8dce8'][Math.floor(hash(row, cell, 7932) * 3)];
      return fr((q[2] + 1) * 5) < 0.16 ? GOLD[Math.max(0, t - 1)] : GOLD[Math.min(4, t + 1)];
    },
  });
  for (const k of [-1, 1]) {
    put(`wing${k}`, 'wing', { k: 'ball', c: at(-4.5, k * 8.1, 13.5), ax: [mul(norm([-0.88, 0, -0.42]), 11.5), [0, k * 2.1, 0], mul(norm([-0.42, 0, 0.88]), 5.4)], skin: (q, t) => (fr((q[0] + 1) * 3.2 + Math.abs(q[2]) * 0.8) < 0.2 ? GOLD[Math.min(4, t + 1)] : SILVER[Math.min(4, t + (t > 0 ? 1 : 0))]) });
  }
  for (let i = -2; i <= 2; i++) put('tail', 'tail', { k: 'rod', a: at(-8, i * 0.9, 9), b: at(-26, i * 4.4, 7 - Math.abs(i)), ra: 1.2, rb: 1.9, ramp: i % 2 ? GOLD : SILVER });
  // its head: lifted on its neck, a round dark-set eye, the fine beak
  const a = (-46 + 74 * lift) * D;
  const hf: V3 = [Math.cos(a), 0, Math.sin(a)];
  const hu: V3 = [-Math.sin(a), 0, Math.cos(a)];
  const hd = at(7.5 - 2 * lift, 0, 21 + 7.5 * lift);
  put('neck', 'neck', { k: 'rod', a: at(3, 0, 17), b: hd, ra: 6, rb: 4.8, ramp: GOLD });
  put('head', 'head', { k: 'ball', c: hd, ax: [mul(hf, 6.2), [0, 5.6, 0], mul(hu, 5.8)], skin: (q, t) => {
    const e = Math.hypot(q[0] - 0.42, q[2] - 0.2);
    if (Math.abs(q[1]) > 0.5 && e < 0.36) return e < 0.12 ? '#f0f2f8' : e < 0.26 ? '#141220' : '#5a70e8';
    return SILVER[Math.min(4, t + 1)];
  } });
  for (const [k, w] of [[1, 1], [-1, 0.86]] as const) {
    const bd = norm(add(hf, mul(hu, k * 0.42 * open)));
    put('beak', 'beak', { k: 'rod', a: add(hd, add(mul(hf, 5), mul(hu, k * 0.7))), b: add(add(hd, mul(hf, 5)), mul(bd, 9 * w)), ra: 1.5, rb: 0.35, ramp: GOLD });
  }
  // the key in its back
  put('key', 'key', { k: 'rod', a: at(-6, 0, 20), b: at(-9, 0, 26), ra: 1.1, rb: 1.1, ramp: SILVER });
  for (const k of [-1, 1]) put('key', 'key', { k: 'ball', c: at(-10.4, k * 3.3, 28.6), ax: [[1.1, 0, 0], [0, 3.4, 0], [0, 0, 2.8]], skin: (q, t) => (Math.hypot(q[1], q[2]) < 0.4 ? null : SILVER[Math.min(4, t + 1)]) });
  // THE SPRING, jumped out of its breast: a coil, and the little wheel that went with it
  if (spring > 0) {
    let prev: V3 | null = null;
    for (let i = 0; i <= 72; i++) {
      const k = i / 72;
      const w = k * Math.PI * 2 * 6;
      const p = at(8.5 + 19 * k * spring, Math.cos(w) * (2.2 + 1.8 * k) + 4 * k, 12.5 + Math.sin(w) * (2.2 + 1.8 * k) - 9 * k * k * spring);
      if (prev) put('spring', 'spring', { k: 'rod', a: prev, b: p, ra: 0.55, rb: 0.55, ramp: ['#5e626e', '#868a96', '#c4c8d2', '#e8eaf0', '#ffffff'] });
      prev = p;
    }
  }
  paintBits(st, bits, [0, 0, 40]);
  return wrap(st, null, [], can);
}
export const _KING = KING;
void len;
