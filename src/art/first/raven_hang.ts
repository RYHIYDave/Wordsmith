// WHAT HANGS ON THE RAVEN QUEEN: her two wings, her train, her gown. Every long feather is a line of four points, every rib of the gown a line of nine: each point is drawn to where it would lie, the later the
// farther from her, so that all of it streams behind her when she goes, flies round behind a blow and settles after it. Nothing of it goes through the floor, nor round before her breast.
import { add, at3, clamp, dot, len, mixn, mul, norm, rnd, sm, sub, turn } from '../heroes6/queen_solid';
import type { V3 } from '../heroes6/queen_solid';
import { D } from '../heroes6/queen_solid';
import { solve } from './raven_bones';
import type { Pose, Sk } from './raven_bones';

/** Each feather: its name, its line, half its breadth, the side of it one sees, which stuff (0 vane, 1 down). */
export interface Plume { name: string; line: V3[]; wide: number; up: V3; down: boolean; wing?: boolean; /** One before her other side, by the gown: its edge lit. */ near?: boolean }
export const RIBS = 18, ROUND = 8;
export interface Hang { plumes: Plume[]; gown: V3[][] }

const slerpish = (a: V3, b: V3, k: number): V3 => { const c = clamp(dot(a, b), -1, 1), w = Math.acos(c); return w < 0.02 || w > 3.1 ? norm(add(mul(a, 1 - k), mul(b, k)), b) : norm(add(mul(a, Math.sin((1 - k) * w) / Math.sin(w)), mul(b, Math.sin(k * w) / Math.sin(w)))); };
/** HER CAPE: so many lines from her shoulders to the floor, from before her left arm round her back to her right side; on them lie her feathers in rows, like tiles. The first seven are her left wing, the rest her right. */
export const LINES = 11, DEEP = 6, LEFTS = 6;
const DEG = (c: number): number => 62 + (c * 252) / (LINES - 1);
/** How far the bell stands off at the floor, by the way round her (from before her left arm to her right side). */
const BELL = [14, 21, 28, 34, 37, 36, 30, 22, 17, 18, 21];
const level = (deg: number): V3 => [Math.cos(deg * D), Math.sin(deg * D), 0];
/** The way her breast looks over the floor. Turned over (the roll, the fall) it is the way she goes: tipped past the level her breast looks back, and all that hangs on her would change sides in one picture. */
const ahead = (s: Sk): V3 => { const f = s.trunk[0]; return s.q.over ? level(s.q.yaw + s.q.twist) : norm([f[0], f[1], 0], [1, 0, 0]); };
export interface Lay { lines: V3[][]; outs: V3[][]; tail: Plume[] }
export function capeAt(s: Sk): Lay {
  const q = s.q, [f, l, u] = s.trunk, F = ahead(s), L: V3 = [-F[1], F[0], 0], hf = s.hips[0], hF = q.over ? level(q.yaw) : norm([hf[0], hf[1], 0], [1, 0, 0]), hL: V3 = [-hF[1], hF[0], 0], lines: V3[][] = [], outs: V3[][] = [];
  const way = (x: number, y: number, z: number, A = F, B = L): V3 => at3(mul(A, x), B, y, [0, 0, 1], z);
  for (let c = 0; c < LINES; c++) {
    const e = c < LEFTS ? 1 : -1, open = sm(e > 0 ? q.wl : q.wr), g = DEG(c) * D, co = Math.cos(g), si = Math.sin(g), mine = e > 0 ? c / (LEFTS - 1) : (LINES - 1 - c) / (LINES - LEFTS - 1);
    const round = way(co, si, 0), low = way(co, si, 0, hF, hL), root0 = at3(at3(s.neck, u, -1.6 - 1.2 * Math.abs(si)), f, co * 5.4 - 1.4, l, si * (e > 0 ? 9.6 : 8.4)), torn0 = at3(at3(s.neck, u, -3.4 - 3 * mine), f, -4.2, l, e * (7.4 - 4.4 * mine)), root = add(mul(root0, 1 - open), mul(torn0, open));
    // (folded: down over her like a bell, wide behind her to her left; its foot goes on with her hips)
    const st = q.stream, bell = BELL[c] * (1 - 0.45 * st), foot: V3 = [s.hip[0] + low[0] * bell - (2 + 46 * st) * hF[0], s.hip[1] + low[1] * bell * (e > 0 ? 1 : 0.9) - 46 * st * hF[1], 0.8 + st * (9 + 5 * Math.abs(si))], drop = root0[2] - foot[2];
    // (open: torn up and back; the near wing from her shoulder's height to behind her feet, the far one up over her head; as long as she is tall)
    const phi = ((e > 0 ? mixn(40, -58, mine) : mixn(84, -24, mine)) + q.wu) * D, side = norm(way(-0.22 - 0.35 * mine, e, 0)), torn = norm(at3(mul(side, Math.cos(phi)), [0, 0, 1], Math.sin(phi))), span = 70 - 24 * Math.abs(mine - 0.25) ** 1.2, bow = norm(at3(mul(torn, -0.1), [0, 0, 1], 1, side, 0.3));
    const line: V3[] = [root], out: V3[] = [norm(add(round, [0, 0, 0.5]))];
    for (let k = 1; k <= DEEP; k++) {
      const v = k / DEEP, r = mixn(0, 1, v ** 1.35), z = root0[2] - drop * (v < 0.15 ? v * 0.8 : 0.12 + (v - 0.15) * 1.035), bulge = 4.4 * Math.sin(Math.PI * Math.min(1, v * 1.15)) + 2.2 * Math.min(1, v * 5), shut: V3 = [mixn(root0[0], foot[0], st ? mixn(r, v, st) : r) + round[0] * bulge, mixn(root0[1], foot[1], r) + round[1] * bulge, Math.max(0.9, z)];
      const a = sub(shut, root0), b = at3(mul(torn, span * v), bow, 7 * Math.sin(Math.PI * v) - 7 * v * v), m = mul(slerpish(norm(a), norm(b), open), mixn(len(a), len(b), open));
      line.push(add(root, m)); out.push(slerpish(norm(add(round, [0, 0, 0.25])), norm(way(0.72, -e * 0.55, 0.3)), open));
    }
    lines.push(line); outs.push(out);
  }
  // HER TRAIN: seven or eight great ends wide over the floor behind her, more to her left
  // (what lies on the floor stays where it lies as she turns on the spot: only a third of a turn goes into it)
  const tail: Plume[] = [], ty = s.q.yaw * 0.3 * D, tF: V3 = s.q.over ? hF : [Math.cos(ty), Math.sin(ty), 0], tL: V3 = s.q.over ? hL : [-tF[1], tF[0], 0];
  const end = (name: string, deg: number, long: number, z0: number, wide: number, k: readonly number[], off: number, down: boolean): void => {
    long *= 1 - 0.8 * Math.max(sm(q.wl), sm(q.wr));
    const a = (180 - mixn(30 * (1 - q.stream), deg, q.fan)) * D, d = way(Math.cos(a), Math.sin(a), 0, tF, tL), o = at3(at3(s.hip, tF, -4.5), [0, 0, 1], (z0 - 41) * clamp(s.hip[2] / 41, 0.1, 1)), r = at3(o, d, off), z = Math.max(0.4, r[2]);
    tail.push({ name, down, wide, up: norm(at3([0, 0, 1], d, 0.3)), line: [r, at3(r, d, long * 0.24, [0, 0, 1], -z * k[0]), at3(r, d, long * 0.58, [0, 0, 1], -z * k[1]), at3(r, d, long, [0, 0, 1], -z * k[2])] });
  };
  ([[90, 52], [73, 62], [57, 69], [42, 72], [27, 70], [12, 62], [-4, 52], [-22, 42]] as const).forEach(([deg, long], i) => end(`train${i}`, deg, long, 42, 8.2, [0.55, 0.9, 0.985], 2, i % 2 === 1));
  return { lines, outs, tail };
}
const along = (l: readonly V3[], v: number): V3 => { const x = clamp(v) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(x)); return add(mul(l[i], 1 - (x - i)), mul(l[i + 1], x - i)); };
/** HER FEATHERS, LARGE, in rows over each other like tiles, laid on the lines of her cape: from where to where on them, how broad at least and at most (half), how many lines one of them takes. */
const ROWS = [[0.0, 0.27, 4.4, 6.0], [0.14, 0.5, 5.4, 7.8], [0.34, 0.76, 6.2, 9.0], [0.56, 1.0, 6.6, 9.8]] as const;
export function tilesOn(lines: readonly (readonly V3[])[], outs: readonly (readonly V3[])[], q: Pose): Plume[] {
  const out: Plume[] = [];
  // (open, each of the two lower rows has as many again between them, narrow and pointed: the long quills)
  const opened = Math.max(sm(q.wl), sm(q.wr));
  ROWS.forEach(([a1, b0, least, most], r) => { for (let c = r % 2 ? 0 : 0.5; c <= LINES - 1; c += r > 1 && opened > 0.12 ? 0.5 : 1) {
    const spare = (r % 2 ? c : c - 0.5) % 1 !== 0, here = sm(c < LEFTS - 0.5 ? q.wl : q.wr), a0 = mixn(a1, [0, 0.1, 0.18, 0.3][r], here);
    if (spare && here < 0.12) continue;
    const i = Math.min(LINES - 2, Math.floor(c)), k = c - i, apart = i === LEFTS - 1 && k > 0 && k < 1, open = Math.max(q.wl, q.wr);
    // (between her two wings is nothing when they are open)
    if (apart && open > 0.3) continue;
    const at = (v: number): V3 => add(mul(along(lines[i], v), 1 - k), mul(along(lines[i + 1], v), k)), o = (v: number): V3 => norm(add(mul(along(outs[i], v), 1 - k), mul(along(outs[i + 1], v), k)), [0, 0, 1]), jut = 0.05 * (rnd(c * 2, r + 1) - 0.5) * (r + 1), a = a0, b = Math.min(1, b0 + jut) - (r === 3 ? 0.05 * ((c * 7) % 3) + here * (spare ? 0.1 : 0) : 0), mid = (a + b) / 2, gap = len(sub(along(lines[i], mid), along(lines[i + 1], mid))), lift = (3 - r) * 0.9 + 0.5;
    out.push({ name: `wing${i < LEFTS - (k ? 1 : 0) ? 'L' : 'R'}${r}${Math.round(c * 2)}`, wing: true, near: i >= LINES - 4 && here < 0.2, down: Math.round(c) % 2 === 0, wide: mixn(clamp(gap * 0.78, least, most), spare ? 4.2 * Math.min(1, here * 1.6) : clamp(gap * 0.44, 3.2, 4.4), here), up: o(mid), line: [0, 0.34, 0.68, 1].map((v) => { const z = mixn(a, b, v); return at3(at(z), o(z), lift * (1 - 0.35 * v)); }) });
  } });
  return out;
}
export const plumesAt = (s: Sk): Plume[] => { const c = capeAt(s); return [...c.tail, ...tilesOn(c.lines, c.outs, s.q)]; };

/** HER GOWN, as it would lie: round both her legs at once, from the hip to the hem. */
export function gownAt(s: Sk): { p: V3[][]; o: V3[][] } {
  const q = s.q, ends = [s.legL, s.legR].map((g) => g.ankle), mid = mul(add(ends[0], ends[1]), 0.5), axis = norm(sub(s.hip, mid), [0, 0, 1]), F = norm(sub(s.hips[0], mul(axis, dot(s.hips[0], axis))), [1, 0, 0]), L: V3 = [axis[1] * F[2] - axis[2] * F[1], axis[2] * F[0] - axis[0] * F[2], axis[0] * F[1] - axis[1] * F[0]];
  const apart = len(sub(ends[0], ends[1])), wide = clamp((apart - 10) / 45), up0 = q.hem + wide * 1.5, p: V3[][] = [], o: V3[][] = [];
  const leg = (g: typeof s.legL, t: number): V3 => { const k = t * 2, d = sub(g.ankle, g.knee), slope = Math.hypot(d[0], d[1]) / Math.max(1, len(d)), up = up0 + 16 * Math.max(0, slope - 0.45), foot = add(at3(g.ankle, axis, -SPANK), mul(norm(sub(g.knee, g.ankle)), up)); return k < 1 ? add(mul(g.hip, 1 - k), mul(g.knee, k)) : add(mul(g.knee, 2 - k), mul(foot, k - 1)); };
  for (let j = 0; j < RIBS; j++) {
    const row: V3[] = [], outs: V3[] = [];
    for (let i = 0; i <= ROUND; i++) {
      const t = (i / ROUND) * (1 - q.slit * 0.72 * Math.max(0, Math.cos(((j - 0.5) / RIBS) * 2 * Math.PI)) ** 5), a = ((j / RIBS) * 360 + (rnd(j, 5) - 0.5) * 6 * t - 24 * sm((t - 0.2) / 0.8)) * D, d = at3(mul(F, Math.cos(a)), L, Math.sin(a)), A = leg(s.legL, t), B = leg(s.legR, t);
      const sway = clamp(0.5 + dot(sub(A, B), d) / 7), c = add(mul(B, 1 - sm(sway)), mul(A, sm(sway))), co = Math.cos(a), r = [6.2, 6.4, 5.8, 5.1, 4.6, 4.8, 5.5, 6.7, 8.4][i] * (1 - 0.34 * wide * t * t) * (i > 5 && co > 0 ? 1 + 0.3 * (1 - wide) * co * (t - 0.6) * 2 : 1) * (i === 0 ? 0.92 : 1);
      const here = at3(at3(c, d, r), F, -16 * q.stream * t * t * (1 - 0.5 * co));
      row.push([here[0], here[1], Math.max(0.5, here[2])]); outs.push(d);
    }
    p.push(row); o.push(outs);
  }
  return { p, o };
}
const SPANK = 2;

/** HOW FAST EACH POINT OF A LINE FOLLOWS (a turn a second times two pi), from her outward; and how soon it is still. */
const SOON = [0, 15, 10.5, 7.6], CAPE = [0, 21, 17, 13.5, 11, 9, 7.6], CALM = 0.62;
export interface Through { frames: number; fps: number; loop?: boolean; pose: (t: number) => Pose; /** how far she has gone by then, dots */ gone?: (t: number) => number; air?: (t: number) => V3; before?: number }
/** ALL OF IT THROUGH A MOVE, picture by picture, reckoned in the room. */
export function hangThrough(m: Through): Hang[] {
  const SUB = 8, span = m.frames / m.fps, dt = 1 / m.fps / SUB, gone = m.gone ?? (() => 0), lap = m.loop ? gone(span) : 0, back = m.loop ? Math.max(1, Math.ceil(1.6 / span)) * span : m.before ?? 1, out: Hang[] = [];
  const now = (t: number): { s: Sk; far: number } => { const n = m.loop ? Math.floor(t / span + 1e-9) : 0, u = m.loop ? t - n * span : Math.max(0, t); return { s: solve(m.pose(u)), far: gone(u) + n * lap }; }, room = (p: V3, far: number): V3 => [p[0] + far, p[1], p[2]];
  let w = now(-back); const c0 = capeAt(w.s), all0 = [...c0.lines, ...c0.tail.map((p) => p.line)];
  const P = all0.map((f) => f.map((p) => room(p, w.far))), V = P.map((l) => l.map((): V3 => [0, 0, 0])), G = gownAt(w.s).p.map((r) => r.map((p) => room(p, w.far))), GV = G.map((r) => r.map((): V3 => [0, 0, 0]));
  let was = w.s.q.yaw + w.s.q.twist;
  const N = Math.round((span + back) / dt), at0 = Math.round(back / dt), home = (p: V3): V3 => [p[0] - w.far, p[1], p[2]];
  for (let i = 0; i <= N && out.length < m.frames; i++) {
    const t = -back + i * dt; w = now(t);
    const cape = capeAt(w.s), all = [...cape.lines, ...cape.tail.map((p) => p.line)], gw = gownAt(w.s), air = m.air?.(Math.max(0, t)) ?? [0, 0, 0], tf = ahead(w.s), tl: V3 = [-tf[1], tf[0], 0], mid: V3 = room([mixn(w.s.hip[0], w.s.neck[0], 0.6), mixn(w.s.hip[1], w.s.neck[1], 0.6), 0], w.far), gust = 1 + 0.5 * Math.sin(t * 5.2);
    // (her wings are limbs: most of a turn of hers they go with her, the rest they are late)
    const spun = (w.s.q.yaw + w.s.q.twist - was) * 0.8; was += spun / 0.8;
    all.forEach((line, n) => {
      const wing = n < LINES, open = wing ? Math.min(1, 2 * (n < LEFTS ? w.s.q.wl : w.s.q.wr)) : 0, a = P[n], v = V[n], o0 = a[0], last = line.length - 1;
      a[0] = room(line[0], w.far);
      if (wing && Math.abs(spun) > 1e-6) for (let k = 1; k <= last; k++) { a[k] = add(a[0], turn(sub(a[k], o0), [0, 0, 1], spun)); v[k] = turn(v[k], [0, 0, 1], spun); }
      for (let k = 1; k <= last; k++) {
        const to = room(line[k], w.far), om = (wing ? CAPE : SOON)[k] * (1 + 1.5 * open), acc = add(add(mul(sub(to, a[k]), om * om), mul(v[k], -2 * CALM * om)), mul(air, gust * (k / last) * (0.8 + 0.4 * rnd(n, 3))));
        v[k] = add(v[k], mul(acc, dt)); let p = add(a[k], mul(v[k], dt));
        // (as long as it is)
        const want = sub(line[k], line[k - 1]), L0 = len(want), d = sub(p, a[k - 1]); p = at3(a[k - 1], norm(d, want), clamp(len(d), L0 * 0.96, L0 * 1.06));
        // (never round before her: what is beside her trunk stays behind it)
        const r = sub(p, mid), ahead = dot(r, tf), left = Math.abs(dot(r, tl)), most = (wing ? (n < 2 || n > LINES - 3 ? 10 : 2) : -4) + Math.max(0, left - 9) * 1.1;
        if (p[2] > 26 && ahead > most) p = at3(p, tf, most - ahead);
        if (p[2] < 0.7) { p = [p[0], p[1], 0.7]; v[k] = [v[k][0] * 0.96, v[k][1] * 0.96, 0]; }
        a[k] = p;
      }
    });
    gw.p.forEach((row, j) => row.forEach((q0, k) => {
      const to = room(q0, w.far), u = k / ROUND, om = mixn(34, 10.5, Math.sqrt(u)), a = G[j][k], v = GV[j][k];
      if (!k) { G[j][k] = to; return; }
      const acc = add(add(mul(sub(to, a), om * om), mul(v, -2 * 0.7 * om)), mul(air, 0.5 * u)), nv = add(v, mul(acc, dt)); let p = add(a, mul(nv, dt));
      // (the cloth never goes into her legs, nor flies off them farther than it is long)
      const o = gw.o[j][k], in0 = dot(sub(p, to), o); if (in0 < -0.9) p = at3(p, o, -0.9 - in0);
      const off = sub(p, to), most = 1.5 + (w.s.q.stream ? 18 : 12) * u * u, l = len(off); if (l > most) p = at3(to, norm(off), most);
      GV[j][k] = nv; G[j][k] = [p[0], p[1], Math.max(0.5, p[2])];
    }));
    if (i >= at0 && (i - at0) % SUB === 0) out.push({ plumes: [...cape.tail.map((f, n) => ({ ...f, line: P[LINES + n].map(home) })), ...tilesOn(P.slice(0, LINES).map((r) => r.map(home)), cape.outs, w.s.q)], gown: G.map((r) => r.map(home)) });
  }
  return out;
}
/** As she holds one pose. */
export const hangIn = (q: Pose): Hang => { const s = solve(q); return { plumes: plumesAt(s), gown: gownAt(s).p }; };
