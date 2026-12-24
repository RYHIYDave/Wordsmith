// THE HEADSMAN PAINTED ANEW: HIS CLOTH (art/headsman_anew.ts paints it). His coat, one sheet from the belt to the heels, a hand open before, slit behind to the knee, and the six long torn
// strips of his mantle, each a net or a chain of points hung on his body and stepped 120 times a second through each move, in the world he moves
// through: so a dash leaves them behind and they arrive after him. The skirts lie on his legs and on the floor and go through neither.
import type { Mob, MobMove, Moment } from './new_mobs3';
import { momentOf } from './new_mobs3';
import { H2_BODY as B } from './headsman2';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';

export const ROWS = 7, COLS = 9, LINKS = 7;
const D = Math.PI / 180, DT = 1 / 120;
/** The mantle's strips: where each is torn from its edge (degrees round the neck from before, to his left), and how long it is: the two longest to his belt. */
export const STRIPS: readonly (readonly [number, number])[] = [[100, 20], [130, 42], [160, 25], [-166, 33], [-136, 44], [-104, 18]];
/** How far a link of a strip may go up from flat (its way's height, of 1). */
const RISE = 0.3;
/** The coat's length below his belt, before and behind. */
const LONG = [61, 66] as const;
/** Rows of it that are one sheet behind: down to the hollow of his knee. */
const WHOLE = 3;
/** How much longer the sheet is drawn out by the wind of his quickest moments. */
const DRAWN = 0.2;
/** A skirt's great folds: ridge and hollow, by column from before to behind. */
const FOLD = [1.0, 1.05, 0.94, 1.02, 1.06, 0.93, 1.03, 1.05, 0.97];

/** The cloth at one moment, on the figure's own floor: each skirt's rows from the belt down, each row from before to behind; the mantle's strips, each from its root on. */
export interface Hung { L: V3[][]; R: V3[][]; strips: V3[][] }

const at = (c: V3, x: V3, a: number, y: V3, b: number, z: V3, d: number): V3 => [c[0] + x[0] * a + y[0] * b + z[0] * d, c[1] + x[1] * a + y[1] * b + z[1] * d, c[2] + x[2] * a + y[2] * b + z[2] * d];
export const beltOf = (s: Skeleton): V3 => add(s.pelvis, mul(s.hips[2], B.waist * 0.4));
/** (open before by a hand's breadth) */
const angOf = (side: 1 | -1, j: number): number => { const a0 = side > 0 ? 19 : 13; return side * (a0 + ((180 - a0) * j) / (COLS - 1)) * D; };
/** A skirt as it is cut, hung straight from a belt at `c`. */
function cut(side: 1 | -1, c: V3, f: V3, l: V3, u: V3): V3[][] {
  return Array.from({ length: ROWS }, (_, i) => Array.from({ length: COLS }, (_q, j) => {
    const k = i / (ROWS - 1), a = angOf(side, j), r = i ? 1 + (FOLD[j] - 1) * Math.min(1, 0.35 + k) : 1;
    const long = LONG[0] + (LONG[1] - LONG[0]) * (j / (COLS - 1));
    return at(c, f, Math.cos(a) * (7.3 + 4.6 * k) * r, l, Math.sin(a) * (10.5 + 5.0 * k) * r, u, -k * long);
  }));
}
/** Where a strip hangs from: the mantle's lower edge, at `deg` round him. */
export function edgeOf(s: Skeleton, deg: number): V3 {
  const [cf, cl, cu] = s.chest, a = deg * D, side = Math.abs(Math.sin(a));
  return at(s.neck, cf, Math.cos(a) * 9.4 - 0.6, cl, Math.sin(a) * 18.6, cu, -7.6 - 2.2 * side);
}
/** Out of a limb from `a` (`ra`) to `b` (`rb`). */
function outOf(p: V3, a: V3, b: V3, ra: number, rb: number, hint: V3): V3 {
  const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1)));
  const c = add(a, mul(ab, t)), r = ra + (rb - ra) * t, d = sub(p, c), l = len(d);
  if (l >= r) return p;
  const way = norm(add(mul(d, 1 / (l || 1)), mul(hint, 0.5)), hint);
  return add(c, mul(way, r));
}

class Cloth {
  P: V3[][] = [];
  O: V3[][] = [];
  rest: [number, number, number, number, number, number][] = [];
  constructor(readonly side: 1 | -1, s: Skeleton) {
    const g = cut(side, [0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    const tie = (i: number, j: number, k: number, l: number, w: number): void => { if (k < ROWS && l < COLS && l >= 0) this.rest.push([i, j, k, l, len(sub(g[i][j], g[k][l])), w]); };
    for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) { tie(i, j, i + 1, j, 1); if (i) tie(i, j, i, j + 1, 1); tie(i, j, i + 1, j + 1, 0.35); tie(i, j, i + 1, j - 1, 0.35); tie(i, j, i + 2, j, 0.16); if (i) tie(i, j, i, j + 2, 0.14); }
    const f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
    this.P = cut(side, beltOf(s), f, [-f[1], f[0], 0], [0, 0, 1]);
    this.O = this.P.map((r) => r.map((p) => p));
  }
  /** `far`: how far he has come in the world; `gone`: 0 a man in the coat, 1 nobody. */
  step(s: Skeleton, wind: V3, gone: number): void {
    const [hf, hl, hu] = s.hips, c = beltOf(s), pin = cut(this.side, c, hf, hl, hu);
    const flat = norm([hf[0], hf[1], 0], [1, 0, 0]), like = cut(this.side, c, norm(lerp3(flat, hf, 0.5)), norm(lerp3([-flat[1], flat[0], 0], hl, 0.5)), norm(lerp3([0, 0, 1], hu, 0.45)));
    const drag = 1 - 2.4 * DT, blow = Math.hypot(wind[0], wind[1]), lift = Math.min(500, Math.max(0, blow - 120) * 0.4);
    for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
      const p = this.P[i][j], o = this.O[i][j], flap = i / (ROWS - 1);
      this.O[i][j] = p;
      const v: V3 = [(p[0] - o[0]) * drag + wind[0] * flap * DT * DT, (p[1] - o[1]) * drag + wind[1] * flap * DT * DT, (p[2] - o[2]) * drag + (lift * flap - 640) * DT * DT];
      // (stiff old leather: it keeps something of its cut, most of it up by the belt)
      const own = [0, 0.22, 0.1, 0.055, 0.036, 0.028, 0.022][i] * (1 - gone);
      this.P[i][j] = lerp3(add(p, v), like[i][j], own);
    }
    this.P[0] = pin[0];
    const legs: readonly [V3, V3, number, number][] = [[s.hipL, s.kneeL, 7.6, 6.4], [s.kneeL, s.ankleL, 6.4, 5.6], [s.hipR, s.kneeR, 7.6, 6.4], [s.kneeR, s.ankleR, 6.4, 5.6]];
    const w = (i: number): number => (i ? 1 : 0), drawn = 1 + DRAWN * Math.min(1, Math.max(0, blow - 200) / 2200);
    for (let it = 0; it < 7; it++) {
      for (const [i, j, k, l, L0, st] of this.rest) {
        const L = i === k ? L0 : L0 * drawn;
        const a = this.P[i][j], b = this.P[k][l], d = sub(b, a), n = len(d) || 1e-6, wa = w(i), wb = w(k);
        if (!wa && !wb) continue;
        // (the hem and what ties two apart may fold short; none stretches)
        const f = ((n - L) / n) * (n > L ? Math.max(st, 0.5) : st) / (wa + wb);
        if (wa) this.P[i][j] = add(a, mul(d, f));
        if (wb) this.P[k][l] = add(b, mul(d, -f));
      }
      for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
        let p = this.P[i][j];
        if (gone < 0.5) {
          const a = angOf(this.side, j), out = norm(add(mul(flat, Math.cos(a)), mul([-flat[1], flat[0], 0], Math.sin(a))));
          for (const [q, r, ra, rb] of legs) p = outOf(p, q, r, ra, rb, out);
        }
        if (gone > 0.5 && p[2] < 6) {
          // (with nobody in it, it spreads as it comes down)
          const a = angOf(this.side, j), R2 = 9 + i * 3.2, q: V3 = [c[0] + (flat[0] * Math.cos(a) - flat[1] * Math.sin(a)) * R2, c[1] + (flat[1] * Math.cos(a) + flat[0] * Math.sin(a)) * R2, p[2]];
          p = lerp3(p, q, 0.012);
        }
        const low = 1.0 + (gone ? (ROWS - 1 - i) * 0.9 : 0);
        if (p[2] < low) { p = [p[0], p[1], low]; const o = this.O[i][j]; this.O[i][j] = lerp3(o, p, 0.25); }
        this.P[i][j] = p;
      }
    }
  }
}

/** BEHIND IT IS ONE SHEET down to the hollow of the knee; from there on a single slit. */
function lapped(L: Cloth, R: Cloth, gone: number): void {
  if (gone) return;
  for (let i = 1; i < ROWS; i++) {
    const j = COLS - 1, a = L.P[i][j], b = R.P[i][j], d = sub(b, a), f = i <= WHOLE ? 1 : [0.88, 0.7, 0.5][i - WHOLE - 1];
    L.P[i][j] = add(a, mul(d, f * 0.5));
    R.P[i][j] = add(b, mul(d, -f * 0.5));
  }
}

class Strip {
  P: V3[];
  O: V3[];
  readonly link: number;
  constructor(readonly deg: number, readonly long: number, s: Skeleton) {
    this.link = long / (LINKS - 1);
    const c = edgeOf(s, deg);
    this.P = Array.from({ length: LINKS }, (_, i) => [c[0], c[1], c[2] - i * this.link] as V3);
    this.O = this.P.slice();
  }
  step(s: Skeleton, wind: V3, push: V3, t: number, gone: number): void {
    const c = edgeOf(s, this.deg), [cf, cl, cu] = s.chest, a = this.deg * D, out = norm(add(mul(cf, Math.cos(a) * 1.2), mul(cl, Math.sin(a) * 0.7)), mul(cf, -1)), own = Math.sin(this.deg * 3.7), flap = Math.sin(t * (5 + own) + this.deg) * 60;
    const quick = len(sub(c, this.P[0])) / DT + len(push) * 0.1 + Math.hypot(wind[0], wind[1]) * 0.12;
    for (let i = 1; i < LINKS; i++) {
      const p = this.P[i], o = this.O[i], drag = 1 - (2.8 + i * 0.3 + own * 0.5) * DT, k = i / LINKS;
      this.O[i] = p;
      // (each for itself: its own weight of wind, its own slow flap)
      this.P[i] = [p[0] + (p[0] - o[0]) * drag + (wind[0] * k * (1 + 0.25 * own) + push[0] + cl[0] * flap * k) * DT * DT, p[1] + (p[1] - o[1]) * drag + (wind[1] * k * (1 + 0.25 * own) + push[1] + cl[1] * flap * k) * DT * DT, p[2] + (p[2] - o[2]) * drag - (520 + 60 * own) * DT * DT];
    }
    this.P[0] = c;
    const calm = 0.05 / (1 + quick / 45), L = this.link;
    for (let i = 1; i < LINKS; i++) this.P[i] = lerp3(this.P[i], add(add(c, mul(out, 1.4 + i * 0.25)), [0, 0, -i * L]), calm * (1 - gone));
    for (let it = 0; it < 7; it++) for (let i = 1; i < LINKS; i++) {
      let p = this.P[i];
      if (gone < 0.5) {
        p = outOf(p, add(s.neck, mul(cu, -4)), add(s.ribs, mul(cu, -2)), 11.4, 11.6, out);
        p = outOf(p, s.ribs, beltOf(s), 11.6, 11.8, out);
      }
      const up = this.P[i - 1], d = sub(p, up);
      let way = norm(d, [0, 0, -1]);
      if (way[2] > RISE) way = norm([way[0], way[1], RISE * Math.max(0.1, Math.hypot(way[0], way[1]))], mul(cf, -1));
      p = add(up, mul(way, L));
      if (p[2] < 1.4) p = [p[0], p[1], 1.4];
      this.P[i] = p;
    }
  }
}

export interface ClothWay {
  /** So many pictures, so many a second. */
  n: number;
  fps: number;
  loop: boolean;
  /** The cloth's state it begins from (another move's, at its last or a picture of it), and the one it must end as (the stand's first). */
  from?: Hung;
  to?: Hung;
  /** His bones as he is painted, from his move's own (art/headsman_anew_tall.ts). */
  bones?: (s: Skeleton, m: Moment) => Skeleton;
  /** Where the game sets him down as it ends (his lengths). */
  shift?: readonly [number, number];
  /** A push on the strips alone, `t` seconds in (struck: they fly forward). */
  push?: (t: number, s: Skeleton) => V3;
  /** The body as it is painted, if not as posed (his death: he sinks away in his coat), and how much there is nobody in it. */
  body?: (s: Skeleton, t: number) => Skeleton;
  gone?: (t: number) => number;
  wind?: (t: number) => V3;
  /** In a rush: how much the coat is laid out straight behind him (0 to 1), and which way that is. */
  rush?: (t: number) => readonly [number, V3];
}

/** Its hem in a rush: four points of unlike length, by fold (his lengths). */
const POINTS = { 1: [-9, 3, 17, -3, -19, -8, 7, 24, 0], [-1]: [-15, -5, 8, -9, -21, -7, 13, -4, 0] } as const;
/** THE COAT IN A RUSH: the whole sheet out behind him along `d`, longer than he is, sinking a little; ONE long wave runs through it from the belt to the
 * hem, the hem a moment behind the body (`belts`: where his belt was, a step of 1/120 s each, now first). */
function laidOut(g: V3[][], side: 1 | -1, belts: readonly V3[], d: V3, k0: number, t: number): V3[][] {
  const c = belts[0], w = norm(cross([0, 0, 1], d)), top = c[2];
  return g.map((r, i) => r.map((p, j) => {
    if (!i) return p;
    const k = i / (ROWS - 1), p0 = g[0][j], o = sub(p0, c), y = dot(o, w), x = dot(o, d), u = j / (COLS - 1);
    const was = belts[Math.min(belts.length - 1, Math.round(k * 6))], late = sub(was, c), torn = Math.max(0, (k - 0.7) / 0.3) ** 1.5 * POINTS[side][j];
    const ph = k * 5.6 - t * 17 + 0.35 * u, wave = 13 * k ** 0.75;
    // (its front edges trail lowest)
    const out = x * (1 - k) + k * (LONG[1] * 1.55 - 5 * (1 - u)) + torn - 5 * k * Math.cos(ph) ** 2, z = late[2] - k * Math.min(17, top * 0.3) + Math.sin(ph) * wave - 34 * k ** 0.7 * (1 - u) * (0.8 + 0.2 * side) + side * 4 * k * k + o[2] * (1 - k);
    const q: V3 = add(add(c, mul(d, out)), add(mul(w, y * (1 + 0.6 * k) + side * 3 * k * k + Math.cos(ph) * wave * 0.55 + dot(late, w)), [0, 0, z]));
    return lerp3(p, [q[0], q[1], Math.max(2, q[2])], k0);
  }));
}

const DONE = new Map<string, Hung[]>();
/** THE CLOTH THROUGH A MOVE: how it hangs in each of its pictures. */
export function clothOf(key: string, mob: Mob, mv: MobMove, w: ClothWay): Hung[] {
  const have = DONE.get(key);
  if (have) return have;
  const long = w.n / w.fps, lead = w.loop ? Math.max(long * 2, 2.6) : w.from ? 0.1 : 1.4;
  const go = mv.ground ?? 0;
  const poseAt = (t: number): Skeleton => {
    const m = momentOf(mob, mv, w.loop ? t : Math.max(0, t)), s = w.bones ? w.bones(m.s, m) : m.s;
    return w.body ? w.body(s, Math.max(0, t)) : s;
  };
  const moved = (s: Skeleton, x: number): Skeleton => {
    if (!x) return s;
    const o = { ...s } as unknown as Record<string, unknown>;
    for (const k of Object.keys(o)) { const v = o[k]; if (Array.isArray(v) && v.length === 3 && typeof v[0] === 'number' && !['point', 'across', 'poleL', 'poleR'].includes(k)) o[k] = [(v[0] as number) + x, v[1], v[2]]; }
    return o as unknown as Skeleton;
  };
  let X = 0;
  const first = poseAt(-lead);
  const L = new Cloth(1, first), R = new Cloth(-1, first), K = STRIPS.map(([deg, l]) => new Strip(deg, l, first));
  if (w.from) { L.P = w.from.L.map((r) => r.slice()); R.P = w.from.R.map((r) => r.slice()); K.forEach((k, i) => { k.P = w.from!.strips[i].slice(); k.O = k.P.slice(); }); L.O = L.P.map((r) => r.slice()); R.O = R.P.map((r) => r.slice()); }
  const back = (p: V3): V3 => [p[0] - X, p[1], p[2]];
  const out: Hung[] = [], belts: V3[] = [];
  const steps = Math.round((lead + long) / DT) + 4;
  for (let n = 0; n <= steps && out.length < w.n; n++) {
    const t = -lead + n * DT;
    if (w.loop || t > 0) X += go * DT;
    const s = moved(poseAt(t), X);
    const p = w.loop ? (t / long) * Math.PI * 2 : t * 5.2;
    const wd = w.wind ? w.wind(t) : ([-26 + 30 * Math.sin(p), 20 * Math.sin(p + 1.1), 0] as V3);
    const gone = w.gone ? w.gone(Math.max(0, t)) : 0;
    L.step(s, wd, gone);
    R.step(s, wd, gone);
    lapped(L, R, gone);
    belts.unshift(beltOf(s));
    if (belts.length > 8) belts.pop();
    for (const k of K) k.step(s, mul(wd, 1.6), w.push ? w.push(t, s) : [0, 0, 0], w.loop ? (Math.round(long * 0.8 + 0.5) * t * Math.PI * 2) / long / 5 : t, gone);
    if (t >= out.length / w.fps - 1e-6 && t >= -1e-6) {
      const [rk, rd] = w.rush ? w.rush(t) : [0, [1, 0, 0] as V3], LP = rk > 0.01 ? laidOut(L.P, 1, belts, rd, rk, t) : L.P, RP = rk > 0.01 ? laidOut(R.P, -1, belts, rd, rk, t) : R.P;
      out.push({ L: LP.map((r) => r.map(back)), R: RP.map((r) => r.map(back)), strips: K.map((k) => k.P.map(back)) });
    }
  }
  // (the last of a move goes over into the stand's own hang, so that nothing jumps as he stands again)
  if (w.to) {
    const T = w.to, [sx, sy] = w.shift ?? [0, 0], N = Math.min(8, w.n), sh = (p: V3): V3 => [p[0] + sx, p[1] + sy, p[2]];
    for (let i = 0; i < N; i++) {
      const o = out[w.n - N + i], k0 = (i + 1) / N, k = k0 * k0 * (3 - 2 * k0);
      o.L = o.L.map((r, a) => r.map((p, b) => lerp3(p, sh(T.L[a][b]), k)));
      o.R = o.R.map((r, a) => r.map((p, b) => lerp3(p, sh(T.R[a][b]), k)));
      o.strips = o.strips.map((r, a) => r.map((p, b) => lerp3(p, sh(T.strips[a][b]), k)));
    }
  }
  DONE.set(key, out);
  return out;
}
export const lagOf = (m: Moment): V3 => m.come;
void cross;
