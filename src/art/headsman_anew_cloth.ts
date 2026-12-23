// THE HEADSMAN PAINTED ANEW: HIS CLOTH (art/headsman_anew.ts paints it). His coat's two skirts, split before and behind, and the long heavy
// peak of his hood, each a net or a chain of points hung on his body and stepped 120 times a second through each move, in the world he moves
// through: so a dash leaves them behind and they arrive after him. The skirts lie on his legs and on the floor and go through neither.
// THE PEAK NEVER STANDS UP: no link of it ever rises (`RISE`): it hangs, or in his fastest moments lies straight out behind him.
import type { Mob, MobMove, Moment } from './new_mobs3';
import { momentOf } from './new_mobs3';
import { H2_BODY as B } from './headsman2';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';

export const ROWS = 7, COLS = 9, LINKS = 8, LINK = 8.6;
const D = Math.PI / 180, DT = 1 / 120;
/** How far a link of the peak may go up from flat (its way's height, of 1). */
const RISE = 0.0;
/** The coat's length below his belt, before and behind. */
const LONG = [47, 52] as const;
/** A skirt's great folds: ridge and hollow, by column from before to behind. */
const FOLD = [1.0, 1.1, 0.88, 1.03, 1.13, 0.88, 1.06, 1.1, 0.94];

/** The cloth at one moment, on the figure's own floor: each skirt's rows from the belt down, each row from before to behind; the peak from the crown on. */
export interface Hung { L: V3[][]; R: V3[][]; peak: V3[] }

const at = (c: V3, x: V3, a: number, y: V3, b: number, z: V3, d: number): V3 => [c[0] + x[0] * a + y[0] * b + z[0] * d, c[1] + x[1] * a + y[1] * b + z[1] * d, c[2] + x[2] * a + y[2] * b + z[2] * d];
export const beltOf = (s: Skeleton): V3 => add(s.pelvis, mul(s.hips[2], B.waist * 0.4));
const angOf = (side: 1 | -1, j: number): number => side * (-7 + (191 * j) / (COLS - 1)) * D;
/** A skirt as it is cut, hung straight from a belt at `c`. */
function cut(side: 1 | -1, c: V3, f: V3, l: V3, u: V3): V3[][] {
  return Array.from({ length: ROWS }, (_, i) => Array.from({ length: COLS }, (_q, j) => {
    const k = i / (ROWS - 1), a = angOf(side, j), r = i ? 1 + (FOLD[j] - 1) * Math.min(1, 0.35 + k) : 1;
    const long = LONG[0] + (LONG[1] - LONG[0]) * (j / (COLS - 1));
    return at(c, f, Math.cos(a) * (5.9 + 6.8 * k) * r, l, Math.sin(a) * (7.9 + 6.6 * k) * r, u, -k * long);
  }));
}
/** Where the peak is sewn on: high on the back of the crown; and the way the hood's back runs there. */
export function crownOf(s: Skeleton): { c: V3; back: V3 } {
  const [ff, , fu] = s.face;
  return { c: add(s.head, add(mul(ff, -6.6), mul(fu, 6.6))), back: norm(add(mul(ff, -1), mul(fu, -0.15))) };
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
    const drag = 1 - 2.4 * DT;
    for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
      const p = this.P[i][j], o = this.O[i][j], flap = i / (ROWS - 1);
      this.O[i][j] = p;
      const v: V3 = [(p[0] - o[0]) * drag + wind[0] * flap * DT * DT, (p[1] - o[1]) * drag + wind[1] * flap * DT * DT, (p[2] - o[2]) * drag - 640 * DT * DT];
      // (stiff old leather: it keeps something of its cut, most of it up by the belt)
      const own = [0, 0.22, 0.1, 0.055, 0.036, 0.028, 0.022][i] * (1 - gone);
      this.P[i][j] = lerp3(add(p, v), like[i][j], own);
    }
    this.P[0] = pin[0];
    const legs: readonly [V3, V3, number, number][] = [[s.hipL, s.kneeL, 7.6, 6.4], [s.kneeL, s.ankleL, 6.4, 5.6], [s.hipR, s.kneeR, 7.6, 6.4], [s.kneeR, s.ankleR, 6.4, 5.6]];
    const w = (i: number): number => (i ? 1 : 0);
    for (let it = 0; it < 7; it++) {
      for (const [i, j, k, l, L, st] of this.rest) {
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

/** THE SPLIT BEHIND goes up to the belt, but the two skirts lie over each other there: still, one coat; moving, it opens from the hem up. */
function lapped(L: Cloth, R: Cloth, gone: number): void {
  if (gone) return;
  for (let i = 1; i < ROWS; i++) for (const [j, k] of [[COLS - 1, COLS - 2], [COLS - 2, COLS - 1], [COLS - 1, COLS - 1]] as const) {
    const a = L.P[i][j], b = R.P[i][k], d = sub(b, a), n = len(d), f = [0, 0.26, 0.12, 0.05, 0.02, 0, 0][i];
    if (n < 2) continue;
    L.P[i][j] = add(a, mul(d, f * 0.5));
    R.P[i][k] = add(b, mul(d, -f * 0.5));
  }
  // (before, it only hangs together at the top)
  for (let i = 1; i < 3; i++) {
    const a = L.P[i][0], b = R.P[i][0], d = sub(b, a);
    if (len(d) < 2) continue;
    L.P[i][0] = add(a, mul(d, [0, 0.16, 0.05][i]));
    R.P[i][0] = add(b, mul(d, -[0, 0.16, 0.05][i]));
  }
}

class Peak {
  P: V3[];
  O: V3[];
  constructor(s: Skeleton) {
    const { c, back } = crownOf(s);
    this.P = Array.from({ length: LINKS }, (_, i) => [c[0] + back[0] * Math.min(i, 2) * LINK * 0.8, c[1] + back[1] * Math.min(i, 2) * LINK * 0.8, c[2] - Math.max(0, i - 1) * LINK] as V3);
    this.O = this.P.slice();
  }
  step(s: Skeleton, wind: V3, push: V3): void {
    const { c, back } = crownOf(s), [cf, , cu] = s.chest;
    for (let i = 1; i < LINKS; i++) {
      const p = this.P[i], o = this.O[i], drag = 1 - (3.2 + i * 0.25) * DT, k = i / LINKS;
      this.O[i] = p;
      this.P[i] = [p[0] + (p[0] - o[0]) * drag + (wind[0] * k + push[0]) * DT * DT, p[1] + (p[1] - o[1]) * drag + (wind[1] * k + push[1]) * DT * DT, p[2] + (p[2] - o[2]) * drag - 560 * DT * DT];
    }
    const quick = len(sub(c, this.P[0])) / DT + len(push) * 0.1 + Math.hypot(wind[0], wind[1]) * 0.12;
    this.P[0] = c;
    const calm = 0.09 / (1 + quick / 45);
    // (at rest it lies down the middle of his back, to the shoulder blades and past them: a weak pull, so that it is always the last to arrive)
    const drop = norm([-cu[0], -cu[1], -Math.abs(cu[2]) - 0.6]), nape = add(add(add(s.neck, mul(cu, 1)), mul(cf, -15.4)), mul(s.chest[1], 3));
    for (let i = 2; i < LINKS; i++) this.P[i] = lerp3(this.P[i], i === 2 ? lerp3(c, nape, 0.55) : add(add(nape, mul(drop, (i - 2.9) * LINK)), mul(s.chest[1], (i - 2) * 4.2)), calm);
    const flatBack = norm([back[0], back[1], Math.min(0, back[2])], [-1, 0, 0]);
    for (let it = 0; it < 8; it++) {
      // (its root leaves the crown backward: thick there, and slow to bend)
      this.P[1] = lerp3(this.P[1], add(c, mul(flatBack, LINK)), 0.35);
      this.P[2] = lerp3(this.P[2], add(this.P[1], mul(norm(add(flatBack, [0, 0, -1.3])), LINK)), 0.08);
      for (let i = 1; i < LINKS; i++) {
        let p = this.P[i];
        if (i > 1) {
          p = outOf(p, add(s.head, mul(s.face[2], 2)), s.neck, 11.0, 10.4, flatBack);
          p = outOf(p, add(s.neck, mul(cu, -1)), add(s.ribs, mul(cu, -4)), 12.0, 11.0, mul(cf, -1));
          p = outOf(p, lerp3(s.neck, s.shoulderL, 0.7), lerp3(s.neck, s.shoulderR, 0.7), 9.4, 9.4, mul(cf, -1));
        }
        const up = this.P[i - 1], d = sub(p, up);
        let way = norm(d, [0, 0, -1]);
        if (way[2] > RISE) way = norm([way[0], way[1], RISE], flatBack);
        p = add(up, mul(way, LINK));
        if (p[2] < 1.4) p = [p[0], p[1], 1.4];
        this.P[i] = p;
      }
    }
  }
}

export interface ClothWay {
  /** So many pictures, so many a second. */
  n: number;
  fps: number;
  loop: boolean;
  /** The cloth's state it begins from (another move's, at its last or a picture of it), and the one it must end as (the stand's first). */
  from?: { L: V3[][]; R: V3[][]; peak: V3[] };
  to?: Hung;
  /** His bones as he is painted, from his move's own (art/headsman_anew_tall.ts). */
  bones?: (s: Skeleton, m: Moment) => Skeleton;
  /** Where the game sets him down as it ends (his lengths). */
  shift?: readonly [number, number];
  /** A push on the peak alone, `t` seconds in (struck: it goes round over his face). */
  push?: (t: number, s: Skeleton) => V3;
  /** The body as it is painted, if not as posed (his death: he sinks away in his coat), and how much there is nobody in it. */
  body?: (s: Skeleton, t: number) => Skeleton;
  gone?: (t: number) => number;
  wind?: (t: number) => V3;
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
  const L = new Cloth(1, first), R = new Cloth(-1, first), K = new Peak(first);
  if (w.from) { L.P = w.from.L.map((r) => r.slice()); R.P = w.from.R.map((r) => r.slice()); K.P = w.from.peak.slice(); L.O = L.P.map((r) => r.slice()); R.O = R.P.map((r) => r.slice()); K.O = K.P.slice(); }
  const back = (p: V3): V3 => [p[0] - X, p[1], p[2]];
  const out: Hung[] = [];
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
    K.step(s, mul(wd, 1.6), w.push ? w.push(t, s) : [0, 0, 0]);
    if (t >= out.length / w.fps - 1e-6 && t >= -1e-6) out.push({ L: L.P.map((r) => r.map(back)), R: R.P.map((r) => r.map(back)), peak: K.P.map(back) });
  }
  // (the last of a move goes over into the stand's own hang, so that nothing jumps as he stands again)
  if (w.to) {
    const T = w.to, [sx, sy] = w.shift ?? [0, 0], N = Math.min(8, w.n), sh = (p: V3): V3 => [p[0] + sx, p[1] + sy, p[2]];
    for (let i = 0; i < N; i++) {
      const o = out[w.n - N + i], k0 = (i + 1) / N, k = k0 * k0 * (3 - 2 * k0);
      o.L = o.L.map((r, a) => r.map((p, b) => lerp3(p, sh(T.L[a][b]), k)));
      o.R = o.R.map((r, a) => r.map((p, b) => lerp3(p, sh(T.R[a][b]), k)));
      o.peak = o.peak.map((p, a) => lerp3(p, sh(T.peak[a]), k));
    }
  }
  DONE.set(key, out);
  return out;
}
export const lagOf = (m: Moment): V3 => m.come;
void cross;
