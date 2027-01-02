// THE CLERIC'S CLOTH: her habit in three sheets (one before her, two behind) with a slit at each thigh and one down her back, and her veil. HOW IT LIES is worked out from her bones alone, strand by strand, from the belt or the nape down: it falls, flares,
// leans with the wind, goes out over a leg that is in its way, and is never longer than its wool (a wide step lifts the hem). HOW IT FOLLOWS: every point is drawn to where it should lie by a spring, the
// softer the nearer the hem, so that it comes late, swings past and settles. There is no chance in it: the same move gives the same cloth, and nothing can wrap round her or slip through her legs.
import { CF_BODY } from './cleric_bones';
import { add, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';

const B = CF_BODY, D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v), soft = (v: number): number => { const u = clamp(v); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const at3 = (c: V3, x: V3, a: number, y: V3 = [0, 0, 0], b = 0, z: V3 = [0, 0, 0], e = 0): V3 => [c[0] + x[0] * a + y[0] * b + z[0] * e, c[1] + x[1] * a + y[1] * b + z[1] * e, c[2] + x[2] * a + y[2] * b + z[2] * e];
export type Sheet = V3[][];
export type Cloth = readonly (readonly (readonly V3[])[])[];

export interface Belt { c: V3; f: V3; l: V3; u: V3; a: number; b: number }
/** Where her belt runs: its middle, its ways, its half-lengths before and to the side. */
export function beltOf(s: Skeleton): Belt {
  const [hf, hl, hu] = s.hips;
  return { c: add(s.pelvis, mul(hu, B.waist * 0.8)), f: hf, l: hl, u: hu, a: B.waistDeep + 2.6, b: B.waistHalf + 2.8 };
}
export const onBelt = (w: Belt, deg: number, more = 0, up = 0): V3 => at3(at3(w.c, w.f, Math.cos(deg * D) * (w.a + more), w.l, Math.sin(deg * D) * (w.b + more)), w.u, up);

/** A sheet of the habit: from which angle round her to which (0 before her, 90 at her left), its strands, its rows, how long, how far out it leans as it falls, how much of the wind it feels; `leg`: the leg it lies on
 *  and goes with (so that behind her the two halves part as her legs do, and a wide step shows the steel). */
interface Panel { a: number; b: number; cols: number; long: number; flare: number; lee: number; leg?: 'L' | 'R' }
export const PANELS: readonly Panel[] = [
  { a: -46, b: 30, cols: 11, long: 30, flare: 0.12, lee: 0.3 },
  { a: 84, b: 168, cols: 13, long: 31, flare: 0.42, lee: 1, leg: 'L' },
  { a: 190, b: 266, cols: 12, long: 30, flare: 0.42, lee: 1.15, leg: 'R' },
];
const ROWS = 11, VROWS = 13, VCOLS = 11, VLONG = 46;

interface Cap { a: V3; b: V3; ra: number; rb: number }
const legsOf = (s: Skeleton): Cap[] => (['L', 'R'] as const).flatMap((S) => [
  { a: s[`hip${S}`], b: s[`knee${S}`], ra: B.legR[0] + 2.6, rb: B.legR[1] + 4.9 }, { a: s[`knee${S}`], b: s[`ankle${S}`], ra: B.legR[1] + 4.9, rb: B.legR[2] + 3.2 }, { a: s[`heel${S}`], b: s[`toe${S}`], ra: 4.4, rb: 4.0 },
]);
/** How deep a point is in one of them (0: not at all). */
const into = (p: V3, c: Cap): number => { const d = sub(c.b, c.a), t = clamp(dot(sub(p, c.a), d) / (dot(d, d) || 1)); return Math.max(0, c.ra + (c.rb - c.ra) * t - len(sub(p, lerp3(c.a, c.b, t)))); };
const outOf = (p: V3, c: Cap, or: V3): V3 => { const d = sub(c.b, c.a), t = clamp(dot(sub(p, c.a), d) / (dot(d, d) || 1)), m = lerp3(c.a, c.b, t), r = c.ra + (c.rb - c.ra) * t, o = sub(p, m), l = len(o); return l >= r ? p : add(m, mul(l > 0.3 ? mul(o, 1 / l) : or, r)); };

/** HOW THE HABIT LIES. `wind`: lengths a second, as she feels it. */
function habitLies(s: Skeleton, p: Panel, wind: V3): Sheet {
  const w = beltOf(s), X = norm([w.f[0], w.f[1], 0], [1, 0, 0]), Y: V3 = [-X[1], X[0], 0], legs = legsOf(s), ds = p.long / (ROWS - 1), W0 = mul(wind, p.lee / 330), W = add(W0, [0, 0, 0.6 * Math.max(0, Math.hypot(W0[0], W0[1]) - 0.5)]), rows: Sheet = Array.from({ length: ROWS }, () => []);
  // (the way its leg stands, from the hip down: the whole sheet goes some of that way with it)
  const g = p.leg ? sub(s[`ankle${p.leg}`], s[`hip${p.leg}`]) : null, go: V3 = g ? mul([g[0], g[1], 0], 0.85 / Math.max(12, Math.hypot(g[0], g[1], g[2]))) : [0, 0, 0];
  for (let j = 0; j < p.cols; j++) {
    const deg = p.a + ((p.b - p.a) * j) / (p.cols - 1), d = at3([0, 0, 0], X, Math.cos(deg * D), Y, Math.sin(deg * D));
    let q = onBelt(w, deg, -0.3, -1.4);
    rows[0].push(q);
    for (let i = 1; i < ROWS; i++) {
      const k = i / (ROWS - 1);
      // (it falls; it leans out; the wind takes it, the more the lower)
      let to = add(q, mul(norm(add([0, 0, -1], add(add(go, mul(d, p.flare * (0.5 + 0.7 * k) * (1 + 1.1 * Math.abs(d[0] * Y[0] + d[1] * Y[1]) ** 3))), mul(W, 0.35 + 1.0 * k)))), ds));
      for (let n = 0; n < 4; n++) {
        // (out over a leg: outward, never round it)
        let far = 0;
        while (far < 40 && legs.some((c) => into(at3(to, d, far), c) > 0.02)) far += 0.6;
        if (!far) break;
        const o = at3(to, d, far), h = Math.hypot(o[0] - q[0], o[1] - q[1]), drop = h >= ds ? 0 : -Math.sqrt(ds * ds - h * h), kk = h > ds ? ds / h : 1;
        to = [q[0] + (o[0] - q[0]) * kk, q[1] + (o[1] - q[1]) * kk, q[2] + drop];
        if (h > ds) { let up = 0; while (up < 14 && legs.some((c) => into([to[0], to[1], to[2] + up], c) > 0.02)) up += 0.6; to = [to[0], to[1], to[2] + up]; break; }
      }
      if (to[2] < 0.8) to = [to[0], to[1], 0.8];
      rows[i].push(to); q = to;
    }
  }
  // (no strand stands alone: what lies beside it draws it along)
  for (let n = 0; n < 3; n++) for (let i = 1; i < ROWS; i++) rows[i] = rows[i].map((v, j, r) => (j && j < r.length - 1 ? add(mul(v, 0.5), mul(add(r[j - 1], r[j + 1]), 0.25)) : v));
  return rows.map((r) => r.map((v) => legs.reduce((a, c) => outOf(a, c, [0, 0, 1]), v)));
}
/** Round her skull behind, from her left cheek to her right one: where the veil leaves it. `deg` 0 behind her, + to her left. */
export const nape = (s: Skeleton, deg: number): V3 => {
  const [ff, fl, fu] = s.face, R = B.headR, a = Math.abs(deg) / 100;
  return at3(at3(s.head, ff, -Math.cos(deg * D) * (R[0] * 1.12) + 0.4, fl, Math.sin(deg * D) * (R[1] * 1.46)), fu, 1.2 - 2.4 * a);
};
/** OVER HER SHOULDERS' STEEL: whatever of the veil stands in a shoulder, or close before it as it comes back into the veil, goes out from her and up: the veil lies on the steel, the steel never looks through it. */
function overSteel(s: Skeleton): (p: V3, i: number) => V3 {
  const [cf, cl, cu] = s.upper, R = 13.4, mid = at3(s.ribs, cf, 1);
  // (only the shoulder that is turned back under the veil; as she stands or runs neither is)
  const balls = (['L', 'R'] as const).map((S) => ({ c: at3(s[`shoulder${S}`], cl, S === 'L' ? 0.2 : -0.2, cu, -2.6), k: soft((-dot(sub(s[`shoulder${S}`], s.neck), norm([s.face[0][0], s.face[0][1], 0], cf)) - 2.5) / 4) })).filter((q) => q.k > 0);
  return (p, i) => (i < 2 ? p : balls.reduce((a, { c, k }) => {
    // (out from the middle of her, away from her breast rather than over it)
    const w: V3 = [c[0] - mid[0] - cf[0] * 13, c[1] - mid[1] - cf[1] * 13, 0], b = norm(add(norm(w, mul(cf, -1)), [0, 0, 0.5])), o = sub(a, c), m = dot(o, b), h = R * R - (dot(o, o) - m * m);
    if (h <= 0) return a;
    const half = Math.sqrt(h), out = half - m, before = -half - m;
    return out <= 0 ? a : at3(a, b, out * k * clamp(1 - before / 7));
  }, p));
}
/** HOW THE VEIL LIES: one line from her nape, down her neck and out on the wind; the cloth across it, broad, its two lower corners run out into points. `turn`: where the wave that runs down it is (0 to 1). */
function veilLies(s: Skeleton, wind: V3, turn: number): Sheet {
  const ff = s.face[0], cf = s.upper[0], cl = s.upper[1], cu = s.upper[2], hf = norm([ff[0] + cf[0], ff[1] + cf[1], 0], [1, 0, 0]), W = mul(wind, 1 / 110), ds = VLONG / (VROWS - 1);
  const back: Cap[] = [
    { a: at3(s.neck, cu, -8.4, cl, B.shoulderHalf * 0.8, cf, 3), b: at3(s.neck, cu, -8.4, cl, -B.shoulderHalf * 0.8, cf, 3), ra: 12.4, rb: 12.4 },
    { a: at3(s.ribs, cf, 4), b: at3(s.pelvis, s.hips[0], 4), ra: B.ribDeep + 8, rb: B.pelvisDeep + 8.6 },
  ];
  const clear = (p: V3): V3 => back.reduce((a, c) => outOf(a, c, mul(hf, -1)), p), over = overSteel(s);
  let q = nape(s, 0); const line: V3[] = [q];
  for (let i = 1; i < VROWS; i++) {
    const k = i / (VROWS - 1), wave = 0.4 * Math.sin((turn - k * 1.05) * Math.PI * 2) * k;
    const h = mul(W, mix(0.5, 1, soft(k * 1.8)));
    // (however hard it blows it falls as it goes, or it stands over her head like a hat when she comes at you)
    let v: V3 = [h[0], h[1], h[2] - Math.max(mix(0.92, 0.42, soft(k * 1.3)), 0.6 * Math.hypot(h[0], h[1])) + wave];
    // (never forward through her: what would go ahead goes down)
    const on = dot(v, hf); if (on > -0.12) v = add(v, mul(hf, -0.12 - on));
    q = clear(add(q, mul(norm(v), ds))); line.push(q);
  }
  const flow = norm([line[VROWS - 1][0] - line[3][0], line[VROWS - 1][1] - line[3][1], 0], mul(hf, -1)), L0: V3 = [-flow[1], flow[0], 0], L = dot(L0, s.face[1]) < 0 ? mul(L0, -1) : L0;
  return line.map((c, i) => {
    const k = i / (VROWS - 1), t = norm(sub(line[Math.min(VROWS - 1, i + 1)], line[Math.max(0, i - 1)])), a = (0.22 * Math.sin((turn - k * 0.8 + 0.2) * Math.PI * 2) + 0.08) * soft(k * 1.6), side = norm(add(mul(L, Math.cos(a)), [0, 0, Math.sin(a)])), hw = mix(8.6, 14.5, soft(k * 2.4)) * (1 - 0.1 * soft((k - 0.6) / 0.4)), into0 = soft(k * 3.2);
    const n = norm([side[1] * t[2] - side[2] * t[1], side[2] * t[0] - side[0] * t[2], side[0] * t[1] - side[1] * t[0]]), up = n[2] < 0 ? mul(n, -1) : n;
    return Array.from({ length: VCOLS }, (_, j) => {
      const u = 1 - (2 * j) / (VCOLS - 1), top = add(nape(s, u * 92), sub(c, line[0])), flat = at3(at3(c, side, u * hw), up, -(3 + 7 * soft(k * 2.2)) * Math.abs(u) ** 1.7 * (1 - 0.25 * k), t, k * k * (3.0 * u * u * (u > 0 ? 1.4 : 0.6) - 1));
      const p = lerp3(top, flat, into0);
      return i ? over(clear(p), i) : nape(s, u * 92);
    });
  });
}
/** All her cloth, as it would lie if she stood still so. */
export const lies = (s: Skeleton, wind: V3, turn = 0): Sheet[] => [...PANELS.map((p) => habitLies(s, p, wind)), veilLies(s, wind, turn)];

const EASY = 8, wayOf = (s: Skeleton): number => { const f = beltOf(s).f; return Math.atan2(f[1], f[0]) / D; };
/** HER CLOTH ON ITS WAY: step it with her bones; it follows them. */
export class Follows {
  q: Sheet[]; private readonly v: Sheet[]; private way: number;
  constructor(s: Skeleton, wind: V3, turn = 0) { this.way = wayOf(s); this.q = lies(s, wind, turn); this.v = this.q.map((a) => a.map((r) => r.map((): V3 => [0, 0, 0]))); }
  step(s: Skeleton, wind: V3, turn: number, dt: number): void {
    const to = lies(s, wind, turn), legs = legsOf(s), over = overSteel(s);
    // (WHERE HER HIPS ARE TORN ROUND THE HABIT IS TORN ROUND WITH THEM, the hem a little less: left behind, its front hung over the wrong leg and was blown up to a ball. Only what is faster than
    // `EASY` degrees a picture: as she runs her hips never turn so fast, and nothing is changed. And only round to her left, the way the flail goes: when she throws herself behind the shield, to her right,
    // she runs out from under it and it must stream behind her)
    const way = wayOf(s), d = ((way - this.way + 540) % 360) - 180, torn = Math.sign(d) * Math.max(0, Math.abs(d) - EASY * 30 * dt), mid = beltOf(s).c; this.way = way;
    this.q.forEach((sheet, n) => sheet.forEach((row, i) => row.forEach((p0, j) => {
      const k = i / (sheet.length - 1); let p = p0;
      if (torn && i && n < PANELS.length) {
        const a = torn * mix(1, 0.7, k) * D, c = Math.cos(a), e = Math.sin(a), x = p[0] - mid[0], y = p[1] - mid[1], v = this.v[n][i][j];
        p = [mid[0] + x * c - y * e, mid[1] + x * e + y * c, p[2]]; const calm = Math.max(0.55, 1 - Math.abs(torn) / 60); /* (torn round faster than it can follow it winds on her, it is not flung out like a board) */ this.v[n][i][j] = [(v[0] * c - v[1] * e) * calm, (v[0] * e + v[1] * c) * calm, v[2] * calm - 9 * (1 - calm)];
      }
      if (!i) { row[j] = to[n][0][j]; return; }
      // (how quickly it comes: at once where it hangs, late at the hem; it swings past by a little)
      const veil = n === PANELS.length, w = veil ? (i < 3 ? 75 - 12 * i : mix(42, 11, Math.sqrt(k))) : mix(60, 15, Math.sqrt(k)), z = veil ? 0.5 : 0.55, a = sub(mul(sub(to[n][i][j], p), w * w), mul(this.v[n][i][j], 2 * z * w)), v = add(this.v[n][i][j], mul(a, dt));
      let q = add(p, mul(v, dt));
      if (!veil) q = legs.reduce((x, c) => outOf(x, c, [0, 0, 1]), q);
      if (q[2] < 0.7) q = [q[0], q[1], 0.7];
      // (lifted off the steel it does not fly on from it)
      this.v[n][i][j] = mul(sub(q, p), 1 / dt); row[j] = veil ? over(q, i) : q;
    })));
  }
  rows(): Cloth { return this.q.map((a) => a.map((r) => r.map((p): V3 => [p[0], p[1], p[2]]))); }
}
/**
 * HER CLOTH IN EVERY PICTURE OF A MOVE. `at`: her bones at a picture (parts of one too); `wind` then (none: the breeze she stands in); `loop`: it goes round until it closes; `beats`: how many waves
 * run down the veil in the whole of it (a loop needs a whole number); `from`: how it lay before the move began.
 */
export function drape(at: (f: number) => Skeleton, frames: number, o: { loop?: boolean; wind?: (f: number) => V3; beats?: number; from?: Follows } = {}): Cloth[] {
  const wind = o.wind ?? ((): V3 => BREEZE), beats = o.beats ?? (frames / 30) * 1.5, N = 4, DT = 1 / (30 * N), c = o.from ?? new Follows(at(0), wind(0), 0), out: Cloth[] = [], rounds = o.loop ? 1 + Math.ceil(36 / frames) : 1;
  for (let r = 0; r < rounds; r++) for (let f = 0; f < frames; f++) {
    if (r === rounds - 1) out.push(c.rows());
    for (let i = 1; i <= N; i++) { const g = f + i / N; c.step(at(g), wind(g), (g / frames) * beats, DT); }
  }
  return out;
}
/** The breeze she stands in: from before her, a little from her left, so that habit and veil are blown off her and behind her. */
export const BREEZE: V3 = [-160, -14, 0];
