// WHAT HANGS ON THE RAVEN QUEEN: her two wings, her train, her gown. Every long feather is a line of four points, every rib of the gown a line of nine: each point is drawn to where it would lie, the later the
// farther from her, so that all of it streams behind her when she goes, flies round behind a blow and settles after it. Nothing of it goes through the floor, nor round before her breast.
import { add, at3, clamp, dot, len, mixn, mul, norm, rnd, sm, sub, turn } from '../heroes6/queen_solid';
import type { V3 } from '../heroes6/queen_solid';
import { D } from '../heroes6/queen_solid';
import { solve } from './raven_bones';
import type { Pose, Sk } from './raven_bones';

/** Each feather: its name, its line, half its breadth, the side of it one sees, which stuff (0 vane, 1 down). */
export interface Plume { name: string; line: V3[]; wide: number; up: V3; down: boolean; wing?: boolean }
export const RIBS = 22, ROUND = 8;
export interface Hang { plumes: Plume[]; gown: V3[][] }

const slerpish = (a: V3, b: V3, k: number): V3 => norm(add(mul(a, 1 - k), mul(b, k)), b);
/** Where all her feathers would lie if she held this pose for ever. */
export function plumesAt(s: Sk): Plume[] {
  const q = s.q, out: Plume[] = [], [f, l] = s.trunk, flatF = norm([f[0], f[1], 0], [1, 0, 0]), flatL: V3 = [-flatF[1], flatF[0], 0], hf = s.hips[0], hF = norm([hf[0], hf[1], 0], [1, 0, 0]), hL: V3 = [-hF[1], hF[0], 0];
  const high = s.hip[2], low = clamp(high / 41, 0.1, 1);
  const way = (x: number, y: number, z: number, F = flatF, L = flatL): V3 => at3(mul(F, x), L, y, [0, 0, 1], z);
  // HER TRAIN: the tail of the bird, from under her back out over the floor behind her, more to her left
  const lift = (o: V3): number => Math.max(0.4, o[2]);
  const tail = (name: string, deg: number, long: number, z0: number, wide: number, k: readonly number[], out1: number, down: boolean): void => {
    const a = (180 - mixn(30, deg, q.fan)) * D, d = way(Math.cos(a), Math.sin(a), 0, hF, hL), o = at3(s.hip, hF, -4.5, [0, 0, 1], (z0 - 41) * low), r = at3(o, d, out1), z = lift(r);
    out.push({ name, down, wide, up: norm(at3([0, 0, 1], d, 0.3)), line: [r, at3(r, d, long * 0.2, [0, 0, 1], -z * k[0]), at3(r, d, long * 0.55, [0, 0, 1], -z * k[1]), at3(r, d, long, [0, 0, 1], -z * k[2])] });
  };
  ([[88, 44, 44], [72, 54, 46], [56, 61, 47], [41, 64, 48], [26, 62, 48], [11, 54, 47], [-5, 46, 46], [-22, 38, 44]] as const).forEach(([deg, long, z], i) => tail(`train${i}`, deg, long, z, 5.6, [0.52, 0.9, 0.985], 2, i % 2 === 1));
  ([[80, 34], [57, 40], [34, 44], [11, 41], [-12, 33]] as const).forEach(([deg, long], i) => tail(`cover${i}`, deg, long, 50, 5.4, [0.42, 0.78, 0.94], 3, i % 2 === 0));
  // HER WINGS: folded, each feather starts lower on her back than the one before and reaches farther down; open, they stand round the shoulder from high above her to straight behind
  for (const e of [1, -1] as const) {
    const k0 = e > 0 ? q.wl : q.wr, open = sm(k0), n = 9;
    for (let i = 0; i < n; i++) {
      // (folded they lie round her shoulder like a cloak, from before her arm, `w0`, to behind her back)
      const k = i / (n - 1), w0 = e > 0 ? mixn(46, 96, open) : mixn(104, 120, open), g = mixn(w0, 172, k) * D, round = way(Math.cos(g), e * Math.sin(g), 0), at0 = add(at3(s.neck, f, Math.cos(g) * (e > 0 ? 9.2 : 6.6) - 1.6, l, e * Math.sin(g) * (e > 0 ? 14 : 11.4)), [0, 0, -3.4 - 3.5 * k]), at = add(at0, way(-1.5 * open, e * 1.5 * open, (1 - 8 * k) * open));
      const shut = norm(add(mul(round, e > 0 ? 0.24 : 0.2), way(-0.1 * k - 0.06, 0, -1))), phi = (mixn(74, -46, k) + q.wu) * D, side = norm(way(-0.62, e * 0.78, 0)), torn = norm(at3(mul(side, Math.cos(phi)), [0, 0, 1], Math.sin(phi)));
      const d = slerpish(shut, torn, open), long = mixn(Math.min(50, (at[2] - 1.5 - 3 * (i % 2)) / 0.96), 47 - 15 * Math.abs(k - 0.3), open) * (1 + 0.06 * (rnd(i, 7) - 0.5)), bow = norm(way(Math.cos(g) * 0.8 * (1 - open) - 0.5 * open, e * (0.8 * Math.sin(g) * (1 - open) - 0.2 * open), 0.6 * open)), z = norm(sub(round, mul(d, dot(round, d)))), face = slerpish(z, norm(way(0.72, -e * 0.5, 0.35)), open);
      const b = (t: number): V3 => at3(at3(at, d, long * t), bow, mixn(3.2, 7, open) * t * (1 - t) * 1.6, [0, 0, 1], open * -9 * t * t * (1 - k));
      out.push({ name: `wing${e > 0 ? 'L' : 'R'}${i}`, wing: true, down: i % 2 === 0, wide: mixn(4.9, 4.9, open), up: face, line: [at, b(0.33), b(0.68), b(1)] });
      // (shorter ones over their roots)
      if (i % 2 === 1 && i < 9) { const r = at3(at, face, 1.3), c = (t: number): V3 => at3(at3(r, d, long * 0.52 * t), bow, 2.4 * t * (1 - t)); out.push({ name: `wing${e > 0 ? 'L' : 'R'}c${i}`, wing: true, down: true, wide: 4.6, up: face, line: [r, c(0.33), c(0.68), c(1)] }); }
    }
  }
  return out;
}

/** HER GOWN, as it would lie: round both her legs at once, from the hip to the hem. */
export function gownAt(s: Sk): { p: V3[][]; o: V3[][] } {
  const q = s.q, ends = [s.legL, s.legR].map((g) => g.ankle), mid = mul(add(ends[0], ends[1]), 0.5), axis = norm(sub(s.hip, mid), [0, 0, 1]), F = norm(sub(s.hips[0], mul(axis, dot(s.hips[0], axis))), [1, 0, 0]), L: V3 = [axis[1] * F[2] - axis[2] * F[1], axis[2] * F[0] - axis[0] * F[2], axis[0] * F[1] - axis[1] * F[0]];
  const apart = len(sub(ends[0], ends[1])), wide = clamp((apart - 10) / 45), up = q.hem + wide * 7, p: V3[][] = [], o: V3[][] = [];
  const leg = (g: typeof s.legL, t: number): V3 => { const k = t * 2, foot = at3(g.ankle, axis, -SPANK + up * 0.5); return k < 1 ? add(mul(g.hip, 1 - k), mul(g.knee, k)) : add(mul(g.knee, 2 - k), mul(foot, k - 1)); };
  for (let j = 0; j < RIBS; j++) {
    const row: V3[] = [], outs: V3[] = [];
    for (let i = 0; i <= ROUND; i++) {
      const t = i / ROUND, a = ((j / RIBS) * 360 + (rnd(j, 5) - 0.5) * 6 * t - 24 * sm((t - 0.2) / 0.8)) * D, d = at3(mul(F, Math.cos(a)), L, Math.sin(a)), A = leg(s.legL, t), B = leg(s.legR, t);
      const sway = clamp(0.5 + dot(sub(A, B), d) / 7), c = add(mul(B, 1 - sm(sway)), mul(A, sm(sway))), co = Math.cos(a), r = [6.6, 7.0, 6.6, 5.9, 5.4, 5.6, 6.4, 7.6, 9.2][i] * (1 - 0.34 * wide * t) * (i > 5 && co > 0 ? 1 + 0.3 * co * (t - 0.6) * 2 : 1) * (i === 0 ? 0.92 : 1);
      const here = at3(c, d, r);
      row.push([here[0], here[1], Math.max(0.5, here[2])]); outs.push(d);
    }
    p.push(row); o.push(outs);
  }
  return { p, o };
}
const SPANK = 2;

/** HOW FAST EACH POINT OF A LINE FOLLOWS (a turn a second times two pi), from her outward; and how soon it is still. */
const SOON = [0, 15, 10.5, 7.6], CALM = 0.62;
export interface Through { frames: number; fps: number; loop?: boolean; pose: (t: number) => Pose; /** how far she has gone by then, dots */ gone?: (t: number) => number; air?: (t: number) => V3; before?: number }
/** ALL OF IT THROUGH A MOVE, picture by picture, reckoned in the room. */
export function hangThrough(m: Through): Hang[] {
  const SUB = 8, span = m.frames / m.fps, dt = 1 / m.fps / SUB, gone = m.gone ?? (() => 0), lap = m.loop ? gone(span) : 0, back = m.loop ? Math.max(1, Math.ceil(1.6 / span)) * span : m.before ?? 1, out: Hang[] = [];
  const now = (t: number): { s: Sk; far: number } => { const n = m.loop ? Math.floor(t / span + 1e-9) : 0, u = m.loop ? t - n * span : Math.max(0, t); return { s: solve(m.pose(u)), far: gone(u) + n * lap + (!m.loop && t < 0 ? 0 : 0) }; };
  const room = (p: V3, far: number): V3 => [p[0] + far, p[1], p[2]];
  let w = now(-back), P = plumesAt(w.s).map((f) => f.line.map((p) => room(p, w.far))), V = P.map((l) => l.map((): V3 => [0, 0, 0])), g0 = gownAt(w.s), G = g0.p.map((r) => r.map((p) => room(p, w.far))), GV = G.map((r) => r.map((): V3 => [0, 0, 0]));
  let was = w.s.q.yaw + w.s.q.twist;
  const N = Math.round((span + back) / dt), at0 = Math.round(back / dt);
  for (let i = 0; i <= N && out.length < m.frames; i++) {
    const t = -back + i * dt;
    w = now(t);
    const plumes = plumesAt(w.s), gw = gownAt(w.s), air = m.air?.(Math.max(0, t)) ?? [0, 0, 0], T = w.s.trunk, tf = norm([T[0][0], T[0][1], 0], [1, 0, 0]), tl: V3 = [-tf[1], tf[0], 0], mid: V3 = room([mixn(w.s.hip[0], w.s.neck[0], 0.6), mixn(w.s.hip[1], w.s.neck[1], 0.6), 0], w.far), gust = 1 + 0.5 * Math.sin(t * 5.2);
    // (her wings are limbs: most of a turn of hers they go with her, the rest they are late)
    const spun = (w.s.q.yaw + w.s.q.twist - was) * 0.8; was += spun / 0.8;
    plumes.forEach((f, n) => {
      const a = P[n], v = V[n], o0 = a[0];
      a[0] = room(f.line[0], w.far);
      if (f.wing && Math.abs(spun) > 1e-6) for (let k = 1; k < 4; k++) { a[k] = add(a[0], turn(sub(a[k], o0), [0, 0, 1], spun)); v[k] = turn(v[k], [0, 0, 1], spun); }
      for (let k = 1; k < 4; k++) {
        const to = room(f.line[k], w.far), om = SOON[k] * (f.wing ? 1.25 + 2.2 * Math.min(1, 2 * (f.name[4] === 'L' ? w.s.q.wl : w.s.q.wr)) : 1), acc = add(add(mul(sub(to, a[k]), om * om), mul(v[k], -2 * CALM * om)), mul(air, gust * (k / 3) * (0.8 + 0.4 * rnd(n, 3))));
        v[k] = add(v[k], mul(acc, dt)); let p = add(a[k], mul(v[k], dt));
        // (as long as it is)
        const L0 = len(sub(f.line[k], f.line[k - 1])), d = sub(p, a[k - 1]); p = at3(a[k - 1], norm(d, sub(f.line[k], f.line[k - 1])), clamp(len(d), L0 * 0.97, L0 * 1.05));
        // (never round before her: what is beside her trunk stays behind it)
        const r = sub(p, mid), ahead = dot(r, tf), left = Math.abs(dot(r, tl)), most = (f.wing ? 3 : -4) + Math.max(0, left - 8) * 1.1;
        if (p[2] > 30 && ahead > most) p = at3(p, tf, most - ahead);
        if (p[2] < 0.7) { p = [p[0], p[1], 0.7]; v[k] = [v[k][0] * 0.96, v[k][1] * 0.96, 0]; }
        a[k] = p;
      }
    });
    gw.p.forEach((row, j) => row.forEach((q0, k) => {
      const to = room(q0, w.far), u = k / ROUND, om = mixn(34, 10.5, Math.sqrt(u)), a = G[j][k], v = GV[j][k];
      if (!k) { G[j][k] = to; return; }
      const acc = add(add(mul(sub(to, a), om * om), mul(v, -2 * 0.7 * om)), mul(air, 0.5 * u));
      const nv = add(v, mul(acc, dt)); let p = add(a, mul(nv, dt));
      // (the cloth never goes into her legs, nor flies off them farther than it is long)
      const o = gw.o[j][k], in0 = dot(sub(p, to), o); if (in0 < -0.9) p = at3(p, o, -0.9 - in0);
      const off = sub(p, to), most = 1.5 + 15 * u * u, l = len(off); if (l > most) p = at3(to, norm(off), most);
      GV[j][k] = nv; G[j][k] = [p[0], p[1], Math.max(0.5, p[2])];
    }));
    if (i >= at0 && (i - at0) % SUB === 0) out.push({ plumes: plumes.map((f, n) => ({ ...f, line: P[n].map((p): V3 => [p[0] - w.far, p[1], p[2]]) })), gown: G.map((r) => r.map((p): V3 => [p[0] - w.far, p[1], p[2]])) });
  }
  return out;
}
/** As she holds one pose. */
export const hangIn = (q: Pose): Hang => { const s = solve(q); return { plumes: plumesAt(s), gown: gownAt(s).p }; };
