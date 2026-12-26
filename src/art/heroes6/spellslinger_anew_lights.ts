// THE GUNSLINGER'S LIGHTS IN THE PAINT OF THE OTHER FOUR: what his wands spit, trail and breathe, what flies, bursts and hangs in the air, and the cylinder over his head. Where, when and how
// long is December's (spellslinger_moves.ts, spellslinger_more.ts); here is only how it is drawn: FLAT TORN PIECES in the friend's cyan, three planes one in the other (a dark sheath, the
// light, the white heat), broad where they are born and in rags where they end. No strings of dots, no black ink round a light, no clean hoop, no star.
//   Lights at his hands (`Light`) are laid into his own picture, and what stands before them hides them (`shine`). What flies is a picture of its own, told in dots from its own point.
import { Px, rgba } from '../../engine/px';
import { edge, hash } from '../kit';
import { FRIEND_RIM } from '../hero3_knight';
import type { Stage } from '../skin';
import { add, lerp3 } from '../skeleton';
import type { V3 } from '../skeleton';
import { CYL, chamber } from './spellslinger_fx';
import type { FxPicture } from './spellslinger_fx';

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
/** Its seven tones, as his wands' own light (spellslinger_anew.ts LIGHT); the darkest a shade greener, so that a word's element turns it too (six_fx.gd `_turned`). */
export const GLOWS = ['#0b3c50', '#0f5f7c', '#1c86a4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff'] as const;
type P2 = readonly [number, number];
/** One flat piece: its corners in dots, its tone, how near it is (none: before everything). */
export interface Piece { at: P2[]; t: number; z?: number }

/** Pieces laid into a picture, one over the other: a dot is a piece's if half of it is. `z`: how near what is already there is; `put`: told each dot. */
export function lay(px: Px, pieces: readonly Piece[], ramp: readonly string[] = GLOWS, z?: Float32Array | null, put?: (k: number, tone: number) => void): void {
  const { w, h, d } = px, S = 4;
  for (const p of pieces) {
    const c = rgba(ramp[p.t]), xs = p.at.map((q) => q[0]), ys = p.at.map((q) => q[1]);
    const x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(w - 1, Math.floor(Math.max(...xs))), y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(h - 1, Math.floor(Math.max(...ys)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = y * w + x;
      if (p.z !== undefined && z && z[k] > p.z + 0.6) continue;
      let n = 0;
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        const X = x + (i + 0.5) / S, Y = y + (j + 0.5) / S;
        let into = false;
        for (let a = 0, b = p.at.length - 1; a < p.at.length; b = a++) { const [ax, ay] = p.at[a], [bx, by] = p.at[b]; if (ay > Y !== by > Y && X < ((bx - ax) * (Y - ay)) / (by - ay) + ax) into = !into; }
        if (into) n++;
      }
      if (n < 7) continue;
      d.set([c[0], c[1], c[2], 255], k * 4);
      put?.(k, p.t);
    }
  }
}

/** A tongue: from `x`, `y` along `deg` (0 right, 90 up), `long`, `wide` at its thickest, `u` of the way along; its end split in two if `split`. */
function tongue(x: number, y: number, deg: number, long: number, wide: number, t: number, u = 0.3, split = 0, z?: number): Piece {
  const c = Math.cos(deg * D), s = -Math.sin(deg * D), q = (a: number, b: number): P2 => [x + c * a - s * b, y + s * a + c * b], w = wide / 2;
  const at = split ? [q(0, -w * 0.35), q(long * u, -w), q(long, -w * 0.5), q(long * (1 - split), 0), q(long * 0.86, w * 0.55), q(long * u * 1.1, w), q(0, w * 0.35)] : [q(0, -w * 0.3), q(long * u, -w), q(long, 0), q(long * u * 1.15, w), q(0, w * 0.3)];
  return { at, t, z };
}
/** The same tongue in its three planes. `hot`: how much of it is white heat (0 to 1). */
function flame(x: number, y: number, deg: number, long: number, wide: number, hot: number, u = 0.3, split = 0, z?: number): Piece[] {
  const out = [tongue(x, y, deg, long, wide, 2, u, split, z), tongue(x, y, deg, long * 0.82, wide * 0.68, 3, u, 0, z)];
  if (hot > 0.15) out.push(tongue(x, y, deg, long * (0.42 + 0.28 * hot), wide * 0.44, hot > 0.6 ? 5 : 4, u, 0, z));
  return out;
}

/**
 * A TORN SHEET OF FIRE that runs along `deg`: narrow where it leaves, broad a third of the way on, then its edges tear into teeth that all lean FORWARD, each of another length; never a wing or a
 * tail that points back (that is an arrow, or a fish). In three planes, one in the other, the white at its root. `from0`: how much of its root is gone already (it has left the wand).
 */
function blaze(x: number, y: number, deg: number, long: number, wide: number, seed: number, hot: number, from0 = 0, z?: number): Piece[] {
  const c = Math.cos(deg * D), s = -Math.sin(deg * D), turn = seed % 2 ? 1 : -1, r = (n: number): number => hash(n, seed, 23);
  const sheetOf = (L: number, W: number, t: number): Piece => {
    const q = (u: number, v: number): P2 => [x + c * u * L - s * v * W * turn, y + s * u * L + c * v * W * turn], a = from0, m = a + 0.12;
    return { at: [q(a, -0.1), q(m + 0.1, -0.42), q(0.5 + 0.06 * r(1), -0.5), q(0.8 + 0.08 * r(2), -0.56 + 0.1 * r(3)), q(0.62, -0.24), q(1.02, -0.12 + 0.12 * r(4)), q(0.7, 0.06), q(0.86 + 0.1 * r(5), 0.3), q(0.52, 0.26), q(0.64 + 0.08 * r(6), 0.56), q(0.3 + a * 0.5, 0.42), q(m, 0.2)], t, z };
  };
  const out = [sheetOf(long, wide, 2), sheetOf(long * 0.86, wide * 0.72, 3)];
  if (hot > 0.1) out.push(sheetOf(long * 0.68, wide * 0.5, 4));
  if (hot > 0.6) out.push(tongue(x, y, deg, long * 0.5, wide * 0.36, 6, 0.4, 0, z));
  return out;
}

// ---------------------------------------------------------------------------------------------
// AT HIS HANDS: told where they are on him, laid into his picture

export type Light =
  /** what a wand's end leaves behind it as it goes: where it was, the newest first; `w` dots broad at the wand; `hot`: how much of it burns white; `run`: how many of its joints it has gone on
   * since the first picture, so that what is torn in it stays where it is in the air and does not ride with the wand; `behind`: so far behind what it belongs to */
  | { k: 'trail'; at: V3[]; w: number; hot?: number; seed?: number; run?: number; behind?: number }
  /** a shot going off at `at` along `dir`: picture `i` of three; it stays where it went off */
  | { k: 'flare'; at: V3; dir: V3; i: number; seed: number; size?: number }
  /** a curl of smoke, from its foot up; `u`: how far gone it is */
  | { k: 'smoke'; at: V3[]; w: number; u: number }
  /** the light of a wand itself swelling: `r` dots */
  | { k: 'bloom'; at: V3; r: number }
  /** a crack of lightning */
  | { k: 'bolt'; a: V3; b: V3; seed: number; n: number; jag: number; w?: number }
  /** a chip of light flying `dir`; `t` its tone */
  | { k: 'chip'; at: V3; dir: V3; long: number; wide: number; t: number };

/** `lights` as pieces on the stage's picture. */
export function pieces(lights: readonly Light[], st: Stage): Piece[] {
  const out: Piece[][] = [[], [], [], [], [], [], []], put = (...p: Piece[]): void => p.forEach((q) => out[q.t].push(q)), on = (p: V3): P2 => { const [x, y] = st.at(p); return [x, y]; };
  /** (a band along a line on the picture: `w` its breadth at each point, laid piece by piece so that what is before it hides only what it hides) */
  const band = (ps: readonly P2[], zs: readonly number[], w: (u: number) => number, t: number, from: number, to: number, holes: (i: number) => boolean = () => false, rag: (i: number) => number = () => 1): void => {
    const N = ps.length - 1, side = (i: number): P2 => { const a = ps[Math.max(0, i - 1)], b = ps[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    for (let i = 0; i < N; i++) {
      const u = i / N, v = (i + 1) / N;
      if (u < from - 1e-6 || v > to + 1e-6 || holes(i)) continue;
      const [a, b] = [ps[i], ps[i + 1]], [n, m] = [side(i), side(i + 1)], wa = w(u) / 2, wb = w(v) / 2, ra = wa * rag(i), rb = wb * rag(i + 1);
      put({ at: [[a[0] + n[0] * ra, a[1] + n[1] * ra], [b[0] + m[0] * rb, b[1] + m[1] * rb], [b[0] - m[0] * wb, b[1] - m[1] * wb], [a[0] - n[0] * wa, a[1] - n[1] * wa]], t, z: Math.max(zs[i], zs[i + 1]) });
    }
  };
  for (const l of lights) {
    if (l.k === 'trail') {
      if (l.at.length < 2) continue;
      // (as many joints as it is long, so that it bends and does not break)
      const ps: P2[] = [], zs: number[] = [], many = Math.max(10, l.at.length * 2), seed = l.seed ?? 0;
      for (let i = 0; i <= many; i++) { const q = (i / many) * (l.at.length - 1), a = Math.min(l.at.length - 2, Math.floor(q)), p = lerp3(l.at[a], l.at[a + 1], q - a); ps.push(on(p)); zs.push(st.near(p) - (l.behind ?? 0)); }
      // (one edge of it clean, the other in rags, longer the older they are; further back it tears once, and what is left behind the tear is one long rag or nothing: never a row of beads)
      const hot = l.hot ?? 0.5, run = Math.round(l.run ?? 0), w = (k: number) => (u: number): number => l.w * k * Math.max(0, 1 - 0.8 * u ** 0.8), P = Math.max(9, Math.round(many * 0.46)), rip = (i: number): boolean => (i + run + seed * 5) % P < 2 && i / many > 0.5;
      const last = Array.from({ length: many }, (_, i) => i).filter(rip).pop() ?? -1, torn = (i: number): boolean => rip(i) || (last >= 0 && i > last && (many - last) / many < 0.34);
      const rag = (k: number) => (i: number): number => { const u = i / many; return Math.min(1, u * 5) * (0.5 + (0.5 + 2.4 * u) * k * hash(i + run, seed, 17)) + (1 - Math.min(1, u * 5)); };
      band(ps, zs, (u) => Math.max(1.5, w(1)(u)), 2, 0, 1, torn, rag(1.25));
      band(ps, zs, (u) => Math.max(1.3, w(0.66)(u)), 3, 0, 0.72, torn, rag(0.9));
      band(ps, zs, (u) => Math.max(1.2, w(0.42)(u) * (1 - u)), 4, 0, 0.44);
      if (hot > 0.3) band(ps, zs, (u) => l.w * 0.34 * (1 - u * 2), 5, 0, 0.12 + 0.2 * hot);
    } else if (l.k === 'smoke') {
      if (l.at.length < 2) continue;
      const ps = l.at.map(on), zs = l.at.map((p) => st.near(p) + 1.5);
      band(ps, zs, (u) => l.w * (0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.25 + u * 0.8))) * (1 - 0.45 * l.u), l.u < 0.35 ? 3 : l.u < 0.7 ? 2 : 1, 0, 1);
      if (l.u < 0.5) band(ps, zs, () => l.w * 0.42, 4, 0, 0.45 - l.u * 0.6);
    } else if (l.k === 'bolt') {
      const a = on(l.a), b = on(l.b), n = [-(b[1] - a[1]), b[0] - a[0]], m = Math.hypot(n[0], n[1]) || 1, z = Math.max(st.near(l.a), st.near(l.b)) + 1.5;
      const ps = Array.from({ length: l.n + 1 }, (_, i): P2 => { const u = i / l.n, j = i === 0 || i === l.n ? 0 : (hash(l.seed, i, 3) - 0.5) * 2 * l.jag * 1.8; return [a[0] + (b[0] - a[0]) * u + (n[0] / m) * j, a[1] + (b[1] - a[1]) * u + (n[1] / m) * j]; }), zs = ps.map(() => z), w = l.w ?? 1.9;
      band(ps, zs, (u) => w * 1.5 * (1 - u * 0.4), 3, 0, 1);
      band(ps, zs, (u) => w * 0.8 * (1 - u * 0.4), 5, 0, 0.8);
    } else if (l.k === 'chip') {
      const a = on(l.at), b = on(add(l.at, l.dir)), deg = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / D, z = st.near(l.at) + 1;
      put(tongue(a[0], a[1], deg, l.long, l.wide, Math.max(1, l.t - 1), 0.35, 0, z), tongue(a[0], a[1], deg, l.long * 0.7, l.wide * 0.6, l.t, 0.35, 0, z));
    } else if (l.k === 'bloom') {
      // (a small fire round the crystal, not a star: round below, two licks above, the one higher than the other)
      const [x, y] = on(l.at), z = st.near(l.at) + 2, r = l.r, gem = (q: number, t: number): Piece => ({ at: [[x - q * 0.62, y + q * 0.34], [x - q * 0.78, y - q * 0.22], [x - q * 0.5, y - q * 0.95], [x - q * 0.16, y - q * 0.5], [x + q * 0.26, y - q * 1.32], [x + q * 0.46, y - q * 0.46], [x + q * 0.8, y - q * 0.3], [x + q * 0.62, y + q * 0.4], [x + q * 0.1, y + q * 0.72]], t, z });
      put(gem(r, 3), gem(r * 0.62, 4));
      if (r > 3) put(gem(r * 0.4, 6));
    } else {
      const [x, y] = on(l.at), [X, Y] = on(add(l.at, l.dir)), [ex, ey] = on(add(l.at, [1, 0, 0])), whole = Math.hypot(ex - x, ey - y) || 1;
      // (seen along its own way it is short and broad: one looks into it)
      put(...flashed(Math.atan2(-(Y - y), X - x) / D, l.i, l.seed, l.size ?? 1, clamp(Math.hypot(X - x, Y - y) / (whole * 1.3), 0.25, 1), x, y, st.near(l.at) + 3));
    }
  }
  return out.flat();
}

/** HIS PICTURE WITH ITS LIGHTS: laid into it before its friend's edge. `drawn.z`: how near what is there is. */
export function shine(px: Px, lights: readonly Light[], st: Stage, z: Float32Array, put?: (k: number, tone: number) => void): void { lay(px, pieces(lights, st), GLOWS, z, put); }

/** A SHOT GOING OFF, picture `i` of three, thrown along `deg`: a torn sheet of fire out of the wand, white at its root; then it has left it, thinner and hollow behind; then two rags further on.
 * `far`: how much of its length is seen (1: from the side). */
function flashed(deg: number, i: number, seed: number, size: number, far: number, x = 0, y = 0, z?: number): Piece[] {
  const L = size * (0.44 + 0.56 * far), W = size * (1.3 - 0.3 * far), turn = seed % 2 ? 1 : -1, [cx, sy] = [Math.cos(deg * D), -Math.sin(deg * D)], on = (u: number, v: number): P2 => [x + cx * u - sy * v, y + sy * u + cx * v];
  const lean = (hash(1, seed, 7) - 0.5) * 6;
  if (i === 0) return blaze(...on(-1.4, 0), deg + lean, 24 * L, 13 * W, seed, 1, 0, z).sort((a, b) => a.t - b.t);
  if (i === 1) return blaze(...on(1.5 * L, 0), deg + lean, 24 * L, 9.5 * W, seed + 2, 0.4, 0.2, z).sort((a, b) => a.t - b.t);
  const [ax, ay] = on(12.5 * L, -turn * 1.6 * size), [bx, by] = on(8.5 * L, turn * 2.6 * size);
  return [tongue(ax, ay, deg - turn * 5, 10 * L, 3.6 * W, 2, 0.45, 0, z), tongue(bx, by, deg + turn * 9, 7 * L, 3 * W, 2, 0.45, 0, z), tongue(ax, ay, deg - turn * 5, 7 * L, 2.2 * W, 3, 0.45, 0, z)];
}

// ---------------------------------------------------------------------------------------------
// WHAT FLIES: pictures of their own, told from their own point, `deg` round on the picture (0 to the right, 90 up)

/** Pieces told from a point, as a picture with the friend's edge. */
export function pictured(ps: readonly Piece[], ramp: readonly string[] = GLOWS): FxPicture {
  const xs = ps.flatMap((p) => p.at.map((q) => q[0])), ys = ps.flatMap((p) => p.at.map((q) => q[1])), ax = Math.ceil(-Math.min(0, ...xs)) + 3, ay = Math.ceil(-Math.min(0, ...ys)) + 3;
  const px = new Px(ax + Math.ceil(Math.max(0, ...xs)) + 4, ay + Math.ceil(Math.max(0, ...ys)) + 4);
  lay(px, [...ps].sort((a, b) => a.t - b.t).map((p) => ({ at: p.at.map(([x, y]) => [x + ax + 0.5, y + ay + 0.5] as const), t: p.t })), ramp);
  edge(px, FRIEND_RIM);
  return { px, ax, ay };
}
/** (from its point `u` on along `deg`, `v` to its side) */
const from = (deg: number, u: number, v: number): P2 => { const c = Math.cos(deg * D), s = -Math.sin(deg * D); return [c * u - s * v, s * u + c * v]; };

/** HIS BULLET: a drop of white heat with its sheath torn off backward in three rags, never the same in two pictures running. The point it is told from: its head. */
export function shot(deg: number, i: number): FxPicture {
  const back = deg + 180, ps: Piece[] = [], head = from(deg, 3.4, 0);
  for (let n = 0; n < 3; n++) {
    const [x, y] = from(back, 6 + 3 * hash(n, i, 5), (n - 1) * 2.1 + (hash(n, i, 3) - 0.5));
    ps.push(tongue(x, y, back + (n - 1) * 5 + (hash(n, i, 9) - 0.5) * 6, 13 + 9 * hash(n, i, 7) * (n === 1 ? 1.4 : 1), 3.0, n === 1 ? 2 : 1, 0.3));
  }
  ps.push(tongue(head[0], head[1], back, 27, 7.4, 2, 0.2), tongue(head[0], head[1], back, 21, 5.4, 3, 0.2), tongue(head[0], head[1], back, 15, 3.8, 4, 0.2), tongue(head[0], head[1], back, 10.5, 2.6, 6, 0.22));
  return pictured(ps);
}
/** WHERE IT STRIKES, five pictures: a blaze on whom it hits; it breaks on through him in three torn sheets that open like a hand's breadth, all on along its way; they leave him, thin, and go out one
 * after the other. */
export function strike(deg: number, i: number): FxPicture {
  const ps: Piece[] = [], seed = Math.round(deg / 30) % 12, r = (n: number): number => hash(n, seed, 41) - 0.5;
  if (i === 0) {
    const lump = (k: number, t: number): Piece => ({ at: [from(deg, -4.6 * k, 0.6), from(deg, -2.4 * k, 3.6 * k), from(deg, 2.2 * k, 4.8 * k), from(deg, 6.6 * k, 3.4 * k), from(deg, 5.0 * k, 0.8 * k), from(deg, 9.4 * k, -1.4 * k), from(deg, 4.6 * k, -2.6 * k), from(deg, 3.6 * k, -5.2 * k), from(deg, -2.2 * k, -3.8 * k)], t });
    ps.push(lump(1.12, 2), lump(0.94, 3), lump(0.72, 5), lump(0.46, 6));
  } else if (i === 1) {
    for (const [n, a, l, w] of [[1, 24, 17, 8.5], [2, -27, 15, 7.5]] as const) ps.push(...blaze(...from(deg, -1, 0), deg + a + r(n) * 8, l, w, seed + n, 0.2));
    ps.push(...blaze(...from(deg, -3, 0), deg + r(3) * 6, 25, 11, seed + 3, 1));
  } else if (i === 2) {
    for (const [n, a, l, w, u] of [[1, 25, 13, 6.2, 7], [2, -28, 11.5, 5.6, 6.5]] as const) ps.push(...blaze(...from(deg + a + r(n) * 8, u, 0), deg + a + r(n) * 8, l, w, seed + n, 0));
    ps.push(...blaze(...from(deg, 5, 0), deg + r(3) * 6, 21, 8, seed + 3, 0.3, 0.12));
  } else if (i === 3) {
    ps.push(tongue(...from(deg + 26, 15, 0), deg + 30, 9, 3.8, 2, 0.4), tongue(...from(deg - 28, 13, 0), deg - 32, 8, 3.4, 2, 0.4), tongue(...from(deg, 15, 0.4), deg, 13, 4.6, 2, 0.4), tongue(...from(deg, 15.6, 0.4), deg, 9, 2.6, 3, 0.4));
  } else ps.push(tongue(...from(deg, 21, 0.8), deg + 4, 8.5, 3.4, 1, 0.4), tongue(...from(deg + 27, 19, 0), deg + 32, 6, 2.8, 1, 0.4));
  return pictured(ps.map((p) => (i < 3 ? p : { ...p, at: p.at.map(([x, y]) => [x, y + (i - 2) * 0.8] as const) })));
}
/** A FLASH at a wand's end (the Fan's, the Dance's), told from the wand's light: three pictures; `v`: two that differ, turn about. IT GOES WHERE IT POINTS, as his bullets do: narrow at
 * the wand and broader as it goes, its white heat at the far end, its edges torn; then it has left the wand, its tail in two rags; then two slim rags further on. (Thick and white at the wand, its
 * tongues spread beyond it and the Dance's line hanging on them, it was a comet that flew at him.) */
export function flash(deg: number, i: number, v: number): FxPicture {
  const seed = 3 + v * 4 + (((Math.round(deg / 7.5) % 3) + 3) % 3) * 2, turn = v ? 1 : -1, r = (n: number): number => hash(n, seed, 31) - 0.5, k = 1 + 0.1 * r(9);
  const sheetOf = (t: number, ps: readonly P2[]): Piece => ({ at: ps.map(([a, b]) => from(deg, a * k, b * turn)), t });
  if (i === 0) {
    return pictured([
      sheetOf(2, [[-2.2, -1.2], [6, -2.8], [12.6, -3.6], [9 + 2 * r(1), -5.5], [19, -5.5], [27, -4.5], [32.6, -2.2], [35 + r(2), 0.3], [32.2, 2.4], [26.6, 4.4], [20, 5.0], [14.2 + 2 * r(4), 5.8], [15.8, 3.6], [7, 2.7], [-2.2, 1.2]]),
      sheetOf(3, [[-1.6, -0.8], [7, -1.9], [15, -2.9], [24, -3.2], [30.4, -1.5], [32.2, 0.1], [30, 1.7], [24, 3.2], [16, 2.8], [7, 1.8], [-1.6, 0.8]]),
      sheetOf(4, [[1, -0.7], [10, -1.4], [18, -2.0], [25.6, -1.9], [29.4, 0], [25.6, 1.9], [18, 2.0], [10, 1.3], [1, 0.7]]), sheetOf(6, [[9, -0.6], [17, -1.2], [24.4, -1.2], [27.6, 0], [24.4, 1.2], [17, 1.2], [9, 0.6]])]);
  }
  if (i === 1) {
    return pictured([
      sheetOf(2, [[42.4 + r(2), 0.2], [40.4, 1.8], [36, 3.1], [30, 3.3], [24.6, 2.1], [18.4 + 2 * r(4), 3.0], [21.6, 1.0], [14 + 3 * r(5), -0.3], [21.6, -1.2], [26, -2.5], [31, -3.2], [36.6, -2.8], [41, -1.4]]),
      sheetOf(3, [[40, 0.1], [37, 1.8], [31, 2.1], [24, 0.8], [20.4, 0], [24.6, -0.9], [31, -2.0], [37.4, -1.6]]), sheetOf(4, [[38, 0], [35, 1.1], [30, 1.1], [26, 0], [30, -1.1], [35, -1.1]])]);
  }
  const [ax, ay] = from(deg, 29, -turn * 0.6), [bx, by] = from(deg, 21.5, turn * 2.2);
  return pictured([tongue(ax, ay, deg - turn * 3, 15 + 2 * r(6), 3.6, 2, 0.62), tongue(bx, by, deg + turn * 6, 9.5 + 2 * r(7), 2.8, 2, 0.62), tongue(ax, ay, deg - turn * 3, 12, 2.2, 3, 0.62)]);
}
/** WHAT IS LEFT OF ONE, hanging in the air where it was: five pictures, one rag that curls, rises a little and goes out while it is still a rag, never a crumb. */
export function spent(deg: number, i: number): FxPicture {
  const ps: Piece[] = [], turn = Math.round(deg / 15) % 2 ? 1 : -1, [x, y] = from(deg, 0.5 + i * 1.2, turn * 0.5 * i), way = deg + turn * 8 * i, up = -1.1 * i;
  if (i === 0) ps.push(...flame(x, y, deg, 15, 5.4, 0.6, 0.35));
  else {
    // (it bends in the middle: the one half on along its way, the other turned up out of it)
    const L = 13.5 - 1.5 * i, W = 4.8 - 0.45 * i, c = Math.cos(way * D), q = -Math.sin(way * D), [bx, by] = [x + c * L * 0.42, y + up + q * L * 0.42];
    ps.push(tongue(x, y + up, way, L * 0.7, W, i < 4 ? 2 : 1, 0.45), tongue(bx, by, way + turn * 24, L * 0.62, W * 0.9, i < 4 ? 2 : 1, 0.3));
    if (i < 4) ps.push(tongue(x + c, y + up + q, way, L * 0.56, W * 0.6, i < 2 ? 4 : 3, 0.45), tongue(bx, by, way + turn * 24, L * 0.4, W * 0.5, 3, 0.3));
  }
  return pictured(ps);
}
/** A LENGTH OF A LINE too quick to be seen as one, `long` dots, laid one after another from the wand to whom it strikes: `v` 0 whole (its sheath torn above and below, its heart unbroken),
 * 1 burnt out (the heart gone, the sheath still one with the next, thinner), 2 a last thread of it. They touch: a line that goes out thins, it does not fall into stitches. */
export function dash(deg: number, v: number, long: number): FxPicture {
  const ps: Piece[] = [], strip = (u0: number, u1: number, a: number, b: number, t: number): void => { ps.push({ at: [from(deg, u0, a), from(deg, u1, a), from(deg, u1, b), from(deg, u0, b)], t }); }, turn = Math.round(deg / 7.5) % 2 ? 1 : -1;
  if (v === 0) {
    strip(-0.6, long + 0.6, -1.7, 1.7, 3);
    ps.push({ at: [from(deg, long * 0.1, turn * 1.4), from(deg, long * 0.36, turn * 3.1), from(deg, long * 0.82, turn * 1.4)], t: 2 }, { at: [from(deg, long * 0.46, -turn * 1.4), from(deg, long * 0.7, -turn * 2.8), from(deg, long * 1.05, -turn * 1.4)], t: 2 });
    strip(-0.6, long + 0.6, -0.95, 0.95, 5);
  } else if (v === 1) {
    strip(-0.8, long + 0.8, -1.15, 1.15, 2);
    ps.push({ at: [from(deg, long * 0.2, turn * 0.8), from(deg, long * 0.5, turn * 2.3), from(deg, long * 0.95, turn * 0.8)], t: 2 }, tongue(...from(deg, long * 0.08, 0), deg, long * 0.74, 1.9, 3, 0.4));
  } else strip(-0.8, long + 0.8, -0.8, 0.8, 1);
  return pictured(ps);
}
/** THE RING that runs out over the floor as he is loaded, nine pictures, `reach` dots at its widest: a low wall of fire standing on the floor, torn into lengths no two alike, its upper edge in teeth
 * that all lean the one way round; it thins as it runs, breaks further, and is gone. As deep as the floor is seen: half its width. */
export function ring(i: number, reach: number): FxPicture {
  const u = Math.min(1, i / 6), r = 9 + (reach - 9) * (1 - (1 - u) ** 3), gone = clamp((i - 5) / 3.6), ps: Piece[] = [], N = 9;
  const way = (a: number, k = 1): P2 => [Math.cos(a) * r * k, -Math.sin(a) * r * 0.5 * k];
  for (let n = 0, a = 0.7; n < N; n++) {
    const long = ((2 * Math.PI) / N) * [1.28, 0.7, 1.06, 0.84, 1.22, 0.76, 1.1, 0.9, 1.14][n], half = Math.max(0.05, (long * (1 - gone * (0.35 + 0.5 * hash(n, 5, 31)))) / 2 - 0.035 - 0.04 * hash(n, 3, 29)), mid = a + long / 2;
    a += long;
    if (gone > 0.75 && n % 3 === 0) continue;
    const tall = (4.4 + 5 * Math.sin(Math.PI * (0.18 + 0.62 * u)) * (0.75 + 0.5 * hash(n, 7, 37))) * (1 - 0.66 * gone) * Math.min(1, 0.45 + i * 0.3);
    for (const [t, k, w] of [[2, 1, 1], [3, 0.92, 0.66], [5, 0.72, 0.32]] as const) {
      if (t === 5 && gone > 0.35) continue;
      const foot: P2[] = [], top: P2[] = [], J = Math.max(5, Math.round((half * r) / 5));
      for (let j = 0; j <= J; j++) {
        const v = (j / J) * 2 - 1, b = mid + v * half * k, lens = Math.sqrt(Math.max(0, 1 - v * v)), tooth = j % 2 ? 1 : 0.42 + 0.3 * hash(n, j, 43), lean = (j % 2 ? 1.9 : 0) / Math.max(12, r), [x, y] = way(b), [X, Y] = way(b + lean, 1.015);
        foot.push([x, y + 1.2 * w * lens + 0.3]); top.push([X, Y - tall * w * lens * tooth]);
      }
      ps.push({ at: [...top, ...foot.reverse()], t });
    }
  }
  return pictured(ps);
}

// ---------------------------------------------------------------------------------------------
// THE CYLINDER OVER HIS HEAD: the drum of a revolver in the same steel and the same light from the upper left; its size, its chambers' places and its turning are what they were (CYL)

/** Its steel, darkest first (his buckle's own), and the dark of an empty chamber. */
const STEEL = ['#16183a', '#2c3458', '#4c5a82', '#7486ac', '#a2b4d0', '#d2e0ee', '#ffffff'] as const, HOLE = '#0c0a1e';
const bore = (n: number): number => (n > 6 ? 3.2 : 3.5);
/** `n` chambers, all empty, turned `turn` degrees the way a clock goes: a broad bevel round its edge in the light, its face in two calm planes, a dark chamber each with one lit lip, its pin. */
export function cylinder(n: number, turn: number): FxPicture {
  const W = 38, H = 44, ax = 19, ay = 18, tip = CYL.tips[0], c = Math.cos(tip * D), s = Math.sin(tip * D), step = 360 / n, px = new Px(W, H);
  const put = (x: number, y: number, col: string): void => { const [r, g, b] = rgba(col); if (x >= 0 && y >= 0 && x < W && y < H) px.d.set([r, g, b, 255], (y * W + x) * 4); };
  // (a flute between every two chambers, a round bite out of its edge)
  const rim = (a: number): number => { const m = ((((a - turn) % step) + step) % step) / step, off = Math.abs(m - 0.5) * step * D * CYL.R; return CYL.R - (off < 2.7 ? Math.sqrt(2.7 * 2.7 - off * off) : 0); };
  const at = (x: number, y: number, d: number): [number, number] => [x + 0.5 - ax, (ay - y - 0.5 + d * s) / c];
  // its side, seen under the face: three planes round, the flutes in the shade
  for (let d = CYL.long; d > 0; d -= 0.25) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [u, v] = at(x, y, d), r = Math.hypot(u, v), R = rim(Math.atan2(u, v) / D);
    if (r <= R) put(x, y, STEEL[R < CYL.R - 0.7 ? 0 : u < -4.5 ? 3 : u < 5.5 ? 2 : 1]);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [u, v] = at(x, y, 0), r = Math.hypot(u, v), a = Math.atan2(u, v) / D, R = rim(a), lit = (v - u) * 0.707;
    if (r > R) continue;
    put(x, y, STEEL[r > R - 1.7 ? (lit > 8.5 ? 6 : lit > 0 ? 5 : lit > -8 ? 3 : 2) : lit > -1.5 ? 4 : 3]);
    if (r < 2.1) put(x, y, STEEL[r < 1.2 ? 5 : 1]);
  }
  for (let k = 0; k < n; k++) {
    const [cx, cy] = chamber(k * step + turn, tip);
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const q = Math.hypot(x, y / c); if (q < bore(n) + 0.75) put(ax + cx + x, ay + cy + y, q < bore(n) ? HOLE : STEEL[x + y > 2.5 && q > bore(n) + 0.1 ? 5 : 2]); }
  }
  // (a dark line on the side away from the light, as round him; then the friend's edge)
  const on = Array.from({ length: W * H }, (_, k) => px.d[k * 4 + 3] > 0);
  for (let y = 1; y < H; y++) for (let x = 1; x < W; x++) if (!on[y * W + x] && (on[y * W + x - 1] || on[(y - 1) * W + x])) put(x, y, '#120f2c');
  edge(px, FRIEND_RIM);
  return { px, ax, ay };
}
/** A CHAMBER THAT IS LOADED, laid over the hole: the whole of it light, in three planes. */
export function loaded(n = 6): FxPicture {
  const px = new Px(13, 13), c = Math.cos(CYL.tips[0] * D);
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
    const q = Math.hypot(x, y / c);
    if (q >= bore(n)) continue;
    const [r, g, b] = rgba(GLOWS[x + y < -1.5 && q < bore(n) - 0.9 ? 5 : x + y > 2.4 ? 2 : 3]);
    px.d.set([r, g, b, 255], ((y + 6) * 13 + x + 6) * 4);
  }
  return { px, ax: 6, ay: 6 };
}
