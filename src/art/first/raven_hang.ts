// WHAT HANGS ON THE RAVEN QUEEN: her two wings, her train, her robe. Every long feather is a line of four points, drawn to where it would lie, the later the
// farther from her; her robe is one long closed thing to the floor, ring under ring, each ring later than the one over it, where it is and how far it is turned: so that all of it streams behind her when she goes,
// comes round after her when she turns, flies past her when she stops and settles after it. Nothing of it goes through the floor, nor round before her breast.
import { add, at3, clamp, cross, dot, len, mixn, mul, norm, rnd, sm, sub, turn } from '../heroes6/queen_solid';
import type { V3 } from '../heroes6/queen_solid';
import { D } from '../heroes6/queen_solid';
import { solve } from './raven_bones';
import type { Pose, Sk } from './raven_bones';

/** Each feather: its name, its line, half its breadth, the side of it one sees, which stuff (0 vane, 1 down). */
export interface Plume { name: string; line: V3[]; wide: number; up: V3; down: boolean; wing?: boolean; /** this wing of hers is open: long pointed quills */ open?: boolean; /** One before her other side, by the gown: its edge lit. */ near?: boolean }
export const RIBS = 18, ROUND = 8;
export interface Hang { plumes: Plume[]; gown: V3[][]; /** the lines of her cape, for who measures (tools/first/raven_clip.ts) */ cape?: V3[][] }

const slerpish = (a: V3, b: V3, k: number): V3 => { const c = clamp(dot(a, b), -1, 1), w = Math.acos(c); return w < 0.02 || w > 3.1 ? norm(add(mul(a, 1 - k), mul(b, k)), b) : norm(add(mul(a, Math.sin((1 - k) * w) / Math.sin(w)), mul(b, Math.sin(k * w) / Math.sin(w)))); };
/** HER CAPE: so many lines from her shoulders to the floor, from before her left arm round her back to her right side; on them lie her feathers in rows, like tiles. The first seven are her left wing, the rest her right. */
export const LINES = 11, DEEP = 6, LEFTS = 6;
/** (round to her right only as far as behind that arm: it holds the scythe and is always out, and nothing of it may go through her feathers) */
/** (and where her left arm is out before her it lies behind that arm too: `out` 0 to 1) */
const DEG = (c: number, out = 0): number => (c <= 5 ? 92 + 22 * out + (c * (88 - 22 * out)) / 5 : 180 + (c - 5) * 16.5);
export const armOut = (s: Sk): number => { const d = sub(s.L.w, s.L.sh), f = norm([s.trunk[0][0], s.trunk[0][1], 0]), l: V3 = [-f[1], f[0], 0]; return sm((dot(d, f) + 0.5 * Math.max(0, dot(d, l)) - 1) / 10); };
/** How far the bell stands off at the floor, by the way round her (from before her left arm to her right side). */
const BELL = [15, 19, 24, 28, 31, 32, 31, 28, 24, 19, 15];
const level = (deg: number): V3 => [Math.cos(deg * D), Math.sin(deg * D), 0];
/** The way her breast looks over the floor. Turned over (the roll, the fall) it is the way she goes: tipped past the level her breast looks back, and all that hangs on her would change sides in one picture. */
const ahead = (s: Sk): V3 => { const f = s.trunk[0]; return s.q.over ? level(s.q.yaw + s.q.twist) : norm([f[0], f[1], 0], [1, 0, 0]); };
/** HER TRAIN: which way each great end lies (degrees from straight behind her, to her left more) and how long it is: a whole fan behind her from side to side, long and less long by turns. */
const TRAIN = [[88, 46], [70, 57], [53, 66], [36, 62], [19, 73], [2, 64], [-15, 70], [-32, 61], [-50, 63], [-67, 54], [-84, 44]] as const;
/** HER OPEN WINGS. No flat upright fan (edge-on that is a cone, a hat over her head): its first quill goes out and up, each next one farther back and lower, and every one bends back to its end; so from every side one sees feathers, and nothing of it lies before her shoulders.
 * (`out`: how far behind straight out the first and the last quill go, degrees; `up`: how high; `ease`, `fall`: how soon they go back and down; `curl`: how far the ends bend back and down, dots. Left wing, right wing. tools/first/raven_wing.ts measures them.) */
export const WING: { out: [number, number]; up: [number, number]; ease: number; fall: number; curl: number; hang: number }[] = [
  { out: [16, 92], up: [44, -48], ease: 2.2, fall: 0.55, curl: 30, hang: 18 },
  { out: [7, 91], up: [49, -50], ease: 2.2, fall: 0.55, curl: 30, hang: 18 },
];
/** HOW FAR EACH QUILL IS OPEN, `w` the whole wing, `mine` 0 the first quill to 1 the last, at the middle of her back: opening the first goes first, closing the last lies down first and then one after the other, as a fan shuts (`top` 1: the other way round). */
export const quill = (w: number, mine: number, tucked = 0, top = 0): number => { const k = 4 * w * (1 - w) * sm((w - 0.06) / 0.15); return sm(clamp(w + 0.8 * (0.5 - mine) * (1 - 2 * top) * Math.max(0, k))) * (1 - tucked * sm((mine - 0.4) / 0.3)); };
export interface Lay { lines: V3[][]; outs: V3[][]; tail: Plume[] }
export function capeAt(s: Sk): Lay {
  const q = s.q, [f, l, u] = s.trunk, F = ahead(s), L: V3 = [-F[1], F[0], 0], hf = s.hips[0], hF = q.over ? level(q.yaw) : norm([hf[0], hf[1], 0], [1, 0, 0]), hL: V3 = [-hF[1], hF[0], 0], lines: V3[][] = [], outs: V3[][] = [], arms = armOut(s), down = q.over ? tipped(q) * sm((24 - s.hip[2]) / 14) : 0;
  const way = (x: number, y: number, z: number, A = F, B = L): V3 => at3(mul(A, x), B, y, [0, 0, 1], z);
  for (let c = 0; c < LINES; c++) {
    const e = c < LEFTS ? 1 : -1, g = DEG(c, arms) * D, co = Math.cos(g), si = Math.sin(g), mine = e > 0 ? c / (LEFTS - 1) : (LINES - 1 - c) / (LINES - LEFTS - 1), open = quill(e > 0 ? q.wl : q.wr, mine, q.wt, q.wd), W = WING[e > 0 ? 0 : 1];
    const round = way(co, si, 0), low = way(co, si, 0, hF, hL), root0 = at3(at3(s.neck, u, -1.6 - 1.2 * Math.abs(si)), f, co * 5.4 - 1.4, l, si * (e > 0 ? 9.6 : 8.4)), torn0 = at3(at3(s.neck, u, -3.4 - 3 * mine), f, -4.2, l, e * (7.4 - 4.4 * mine)), root = add(mul(root0, 1 - open), mul(torn0, open));
    // (folded: down over her like a bell, wide behind her to her left; its foot goes on with her hips)
    const st = q.stream, bell = BELL[c] * (1 + 0.3 * st * Math.abs(si)), foot: V3 = [s.hip[0] + low[0] * bell - (2 + 20 * st) * hF[0], s.hip[1] + low[1] * bell * (e > 0 ? 1 : 0.9) - 20 * st * hF[1], 0.8 + st * (2 + 9 * Math.abs(si))], drop = root0[2] - foot[2];
    // (open: torn out, up and back; as long as she is tall)
    const flown = (m: number): V3 => { const b = mixn(W.out[0], W.out[1], m ** W.ease) * D, p = (mixn(W.up[0], W.up[1], m ** W.fall) + q.wu) * D; return norm(at3(mul(way(-Math.sin(b), e * Math.cos(b), 0), Math.cos(p)), [0, 0, 1], Math.sin(p))); };
    // (fallen they lie flat beside her, each a fan over the floor, from a little over her shoulder down to beside her robe)
    const flat = mixn(22, -52, mine) * D, torn = down ? norm(add(mul(flown(mine), 1 - down), way(-Math.sin(flat) * down, e * Math.cos(flat) * down, 0))) : flown(mine), span = 70 - 24 * Math.abs(mine - 0.25) ** 1.2, bow = mul(norm(at3(mul(torn, -0.1), [0, 0, 1], 1, way(-0.3, e, 0), 0.3)), 1 - 0.6 * down), curl = way(-W.curl * (1 - 1.3 * down), 0, -W.hang * (1 - down));
    // (the way its upper side looks)
    const n0 = norm(cross(flown(Math.max(0, mine - 0.15)), flown(Math.min(1, mine + 0.15)))), upper = down ? norm(add(mul(n0, (n0[2] < 0 ? -1 : 1) * (1 - down)), [0, 0, down])) : mul(n0, n0[2] < 0 ? -1 : 1);
    const line: V3[] = [root], out: V3[] = [norm(add(round, [0, 0, 0.5]))];
    for (let k = 1; k <= DEEP; k++) {
      const v = k / DEEP, r = mixn(0, 1, v ** 1.15), z = root0[2] - drop * (v < 0.15 ? v * 0.8 : 0.12 + (v - 0.15) * 1.035), bulge = 1.6 * Math.sin(Math.PI * Math.min(1, v * 1.15)) + 2.0 * Math.min(1, v * 5), shut: V3 = [mixn(root0[0], foot[0], st ? mixn(r, v, st) : r) + round[0] * bulge, mixn(root0[1], foot[1], r) + round[1] * bulge, Math.max(0.9, z)];
      const a = sub(shut, root0), b = at3(mul(torn, span * v), bow, 7 * Math.sin(Math.PI * v) - 7 * v * v, curl, v * v), m = mul(slerpish(norm(a), norm(b), open), mixn(len(a), len(b), open));
      // (the slow wave that runs down it as she glides)
      const sway = q.wv * 0.8 * v ** 1.4 * (1 - open) * Math.sin(q.wp * D - v * 4.2 + c * 0.22), heave = q.wv * 0.45 * v ** 1.6 * (1 - open) * (1 + Math.sin(q.wp * D - v * 4.2 + 1.9 + c * 0.3)), /* (and its two sides beat slowly out and in, so that one sees from before and behind too that she moves) */ beat = q.wv * 1.5 * v ** 1.2 * (1 - open) * st * Math.abs(si) ** 0.6 * Math.sign(si) * (0.75 + Math.sin(q.wp * D - v * 2.6 + (si > 0 ? 0 : 1.1))), a1 = at3(add(root, m), hL, sway + beat, [0, 0, 1], heave);
      line.push(a1); out.push(slerpish(norm(add(round, [0, 0, 0.25])), upper, open));
    }
    lines.push(line); outs.push(out);
  }
  // HER TRAIN: eleven great ends wide over the floor behind her
  // (what lies on the floor stays where it lies as she turns on the spot: only a third of a turn goes into it)
  const tail: Plume[] = [], ty = s.q.yaw * 0.3 * D, tF: V3 = s.q.over ? hF : [Math.cos(ty), Math.sin(ty), 0], tL: V3 = s.q.over ? hL : [-tF[1], tF[0], 0];
  const end = (name: string, deg: number, long: number, z0: number, wide: number, k: readonly number[], off: number, down: boolean): void => {
    long *= 1 - 0.3 * Math.max(sm(q.wl), sm(q.wr));
    const a = (180 - mixn(0, deg * (1 - 0.22 * q.stream), q.fan)) * D, d = way(Math.cos(a), Math.sin(a), 0, tF, tL), o = at3(at3(s.hip, tF, -4.5), [0, 0, 1], (z0 - 41) * clamp(s.hip[2] / 41, 0.1, 1)), r = at3(o, d, off), z = Math.max(0.4, r[2]);
    const w = (v: number, p: number): [number, number] => [q.wv * 1.1 * v * Math.sin(q.wp * D - v * 4.6 + deg * 0.02), q.wv * 0.5 * v * (1 + Math.sin(q.wp * D - v * 4.6 + 1.9 + deg * 0.03)) - z * p], pt = (v: number, p: number): V3 => { const [a1, b1] = w(v, p); return at3(at3(r, d, long * v), tL, a1, [0, 0, 1], b1); };
    tail.push({ name, down, wide, up: norm(at3([0, 0, 1], d, 0.3)), line: [r, pt(0.24, k[0]), pt(0.58, k[1]), pt(1, k[2])] });
  };
  TRAIN.forEach(([deg, long], i) => end(`train${i}`, deg, long, 44, 7.5, [0.42, 0.84, 0.95], 2, false));
  // (and over them a shorter row, each between two)
  TRAIN.slice(1).forEach(([deg, long], i) => end(`trainc${i}`, (deg + TRAIN[i][0]) / 2, (long + TRAIN[i][1]) * 0.31, 48, 7.5, [0.3, 0.66, 0.84], 2, false));
  return { lines, outs, tail };
}
const along = (l: readonly V3[], v: number): V3 => { const x = clamp(v) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(x)); return add(mul(l[i], 1 - (x - i)), mul(l[i + 1], x - i)); };
/** HER FEATHERS, FEW AND BROAD, in three rows over each other, laid on the lines of her cape: from where to where on them, half their breadth at least and at most, on which lines (every second one, each row between those of
 * the row over it); the two at her cape's edges hang in one piece from her shoulders to the floor, beside her gown. */
const ROWS = [[0.0, 0.36, 6, 8, 1], [0.05, 0.7, 7.5, 9.5, 0], [0.26, 1.0, 8, 11, 1]] as const;
export function tilesOn(lines: readonly (readonly V3[])[], outs: readonly (readonly V3[])[], q: Pose, aired: readonly [number, number] = [0, 0]): Plume[] {
  // (how open each wing is: as she means it, or as it still hangs out in the air while it folds after her. Where a wing was open (`aired`) each quill for itself: it stays a long pointed quill until it hangs on her again, and only there is it a broad feather of her cloak)
  const steep = (c: number): number => { const l = lines[c], d = sub(l[0], l[l.length - 1]); return d[2] / Math.max(1, len(d)); }, spread = (c: number): number => sm((0.6 - steep(c)) / 0.5), wing = [Math.max(sm(q.wl), spread(2)), Math.max(sm(q.wr), spread(8))];
  const each = lines.map((_, c) => { const e = c < LEFTS ? 0 : 1, mine = e ? (LINES - 1 - c) / (LINES - LEFTS - 1) : c / (LEFTS - 1); return aired[e] > 0.02 ? Math.max(quill(e ? q.wr : q.wl, mine, q.wt, q.wd), aired[e] * sm((0.9 - steep(c)) / 0.3)) : wing[e]; });
  const out: Plume[] = [];
  // (open, as many again between them, and in the lowest row twice as many, narrow and pointed: the long quills)
  ROWS.forEach(([a1, b0, least, most, off], r) => { for (let c = 0; c <= LINES - 1; c += 0.5) {
    const main = (c - off) % 2 === 0, half = c % 1 !== 0, here = c % 1 ? (c === LEFTS - 0.5 ? Math.max(each[c - 0.5], each[c + 0.5]) : Math.min(each[c - 0.5], each[c + 0.5])) : each[c], late = aired[c < LEFTS - 0.5 ? 0 : 1] > 0.02, least0 = late ? 0.2 : 0.3, flown = q.stream * (1 - here), a0 = mixn(a1, [0, 0.1, 0.24][r], here);
    if (!main && (here < least0 || (half && r < 2))) continue;
    const i = Math.min(LINES - 2, Math.floor(c)), k = c - i, edge = main && (c === 0 || c === LINES - 1);
    // (between her two wings is nothing when they are open)
    if (i === LEFTS - 1 && k > 0 && k < 1 && Math.max(each[LEFTS - 1], each[LEFTS]) > 0.3) continue;
    const at = (v: number): V3 => add(mul(along(lines[i], v), 1 - k), mul(along(lines[i + 1], v), k)), o = (v: number): V3 => norm(add(mul(along(outs[i], v), 1 - k), mul(along(outs[i + 1], v), k)), [0, 0, 1]), a = a0, b = clamp((edge ? mixn(0.97, b0, here) : b0) + 0.05 * (rnd(c * 2, r + 1) - 0.5) * (r < 2 ? 1 : 0) - (r === 2 ? 0.04 * (c % 3) + here * (main ? 0 : 0.1) + flown * (c % 4 === 1 ? 0.14 : 0) : 0)), mid = (a + b) / 2, gap = len(sub(along(lines[i], mid), along(lines[i + 1], mid))), lift = (2 - r) * 1.3 + 0.5;
    out.push({ name: `wing${i < LEFTS - (k ? 1 : 0) ? 'L' : 'R'}${r}${Math.round(c * 2)}`, wing: true, open: here > least0, down: false, wide: main ? mixn(clamp(gap * 1.7, least, most) * (1 - flown * (edge ? 0.45 : r === 2 ? 0.25 : 0.1)), clamp(gap * 0.5, 3.4, 4.8), late ? clamp(here * 2.2) : here) : late ? 1.6 + 2.8 * clamp(here * 1.5) : 3 + 1.4 * Math.min(1, here * 1.4), up: o(mid), line: [0, 0.34, 0.68, 1].map((v) => { const z = mixn(a, b, v); return at3(at(z), o(z), lift * (1 - 0.35 * v) + (r < 2 ? 3.2 * v ** 4 * (1 - here) : 0)); }) });
  } });
  return out;
}
/** (her train is always there, a little shorter while her wings are open) */
const trained = (_q: Pose): boolean => true;
export const plumesAt = (s: Sk): Plume[] => { const c = capeAt(s); return [...(trained(s.q) ? c.tail : []), ...tilesOn(c.lines, c.outs, s.q)]; };

/** HER ROBE: nine rings from her hips to the floor, close at the hips, easy at the hem. The middle of each and how far it is turned, as it would lie; the ribs are laid on them (`robeOn`). */
export interface Ring { at: V3; n: V3; turn: number }
const ROBE = [6.3, 7.0, 7.2, 7.3, 7.6, 8.2, 9.1, 10.3, 11.8];
/** How far she is tipped over, 0 upright (the whole turn round is upright again) to 1. */
const tipped = (q: Pose): number => sm((Math.abs(((((q.over + 180) % 360) + 360) % 360) - 180) - 12) / 30);
export function robeAt(s: Sk): Ring[] {
  const q = s.q, up = s.hips[2], over = tipped(q), F = level(q.yaw), L: V3 = [-F[1], F[0], 0], o = at3(s.hip, up, -1), long = SPANK;
  // (tipped over it is wrapped round her and goes with her; else its hem lies on the floor)
  const wrapped = at3(at3(s.hip, up, -long), s.hips[0], q.tx * 0.5), foot: V3 = [mixn(s.hem[0], wrapped[0], over), mixn(s.hem[1], wrapped[1], over), Math.max(0.5, mixn(0.5, wrapped[2], over))], mid = at3(o, up, -0.42 * len(sub(o, foot)));
  return Array.from({ length: ROUND + 1 }, (_, i) => {
    const t = i / ROUND, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t, p: V3 = [a * o[0] + b * mid[0] + c * foot[0], a * o[1] + b * mid[1] + c * foot[1], a * o[2] + b * mid[2] + c * foot[2]];
    const sway = q.wv * 0.55 * t ** 1.3 * (1 - over) * Math.sin(q.wp * D - t * 3.4);
    return { at: at3(p, L, sway), n: norm(add(mul(up, 1 - t * (1 - over)), [0, 0, t * (1 - over)])), turn: q.yaw + q.twist * 0.25 * (1 - t) + q.tw * t ** 1.2 };
  });
}
const SPANK = 41;
/** Turned as the upright is turned into `n`. */
const tip = (x: V3, n: V3): V3 => { const k = cross([0, 0, 1], n), s = len(k); return s < 1e-4 ? x : turn(x, mul(k, 1 / s), Math.atan2(s, n[2]) / D); };
/** HER ROBE AS IT LIES ON THE FLOOR when she has fallen: no tube any more, it has sunk down on her and spread to both sides, the wider the lower; over her knees and her two feet it stands up a little, its hem lies round beyond them in folds, no two alike.
 * (`g`: the way round her, 0 what was before her and is uppermost now; `t` from her hips to the hem) */
function lying(at: V3, n: V3, g: number, j: number, t: number): V3 {
  const A = norm([-n[0], -n[1], 0], [-1, 0, 0]), B: V3 = [A[1], -A[0], 0], si = Math.sin(g), co = Math.cos(g), ridge = j % 2 ? -1 : 1, top = sm((co + 0.25) / 0.5);
  const half = mixn(7.5, 27, t ** 1.3) * (1 + 0.16 * (rnd(j, 11) - 0.5) * t), y = si * half + (si > 0 ? 1 : -1) * 2 * t * (1 - Math.abs(si)) + 7 * t * t, far = t ** 2.5 * (9 * (1 - si * si) - 3 + 5 * (rnd(j, 12) - 0.5) + 1.8 * ridge), on = (u: number, v: number, w: number, h: number): number => h * Math.exp(-(((t - u) / 0.13) ** 2) - ((y - v) / w) ** 2);
  const high = mixn(6.5, 1.3, sm(t * 1.25)) * Math.sqrt(Math.max(0, 1 - si * si)) + on(0.5, 4, 4, 3) + on(0.5, -3, 4, 2.2) + on(0.84, 7.5, 2.6, 5) + on(0.82, 1, 2.6, 4.4) + 1.1 * t * (1 + ridge);
  const p = at3(at, A, far, B, y); return [p[0], p[1], 0.6 + top * high];
}
/** The ribs of her robe on its rings: behind her, where it is drawn out after her, longer than before her. */
export function robeOn(R: readonly Ring[], q: Pose, over = tipped(q)): V3[][] {
  // (fallen: how far it lies on the floor)
  const laid = over * sm((17 - R[0].at[2]) / 11);
  const top = R[0].at, out = (i: number): V3 => { const d = sub(R[i].at, top); return [d[0], d[1], 0]; }, tail = out(ROUND), far = len(tail), T = far > 1 ? mul(tail, 1 / far) : ([0, 0, 0] as V3), low = clamp((SPANK - top[2]) / SPANK) * (1 - over);
  return Array.from({ length: RIBS }, (_, j) => R.map(({ at, n, turn: deg }, i): V3 => {
    const t = i / ROUND, a = ((j / RIBS) * 360 + (rnd(j, 5) - 0.5) * 7 * t + deg) * D, x0 = norm(sub([Math.cos(a), Math.sin(a), 0], mul(n, dot([Math.cos(a), Math.sin(a), 0], n)))), x = over ? norm(add(mul(x0, 1 - over), mul(tip([Math.cos(a), Math.sin(a), 0], n), over)), x0) : x0, back = dot(x, T);
    const r = ROBE[i] * (1 + (q.wide - 1) * t) * (1 - 0.3 * over * t) * (1 + 0.5 * low * t * t) * (1 + 0.016 * q.wv * t * Math.sin(3 * (j / RIBS) * 2 * Math.PI + q.wp * D - 4 * t)), p = at3(at, x, r, T, Math.max(0, back) ** 1.5 * Math.min(far, 26) * 0.95 * t * t);
    if (laid > 0) { const o = lying(at, n, ((j / RIBS) * 360 + deg - q.yaw) * D, j, t); return [mixn(p[0], o[0], laid), mixn(p[1], o[1], laid), Math.max(0.5, mixn(p[2], o[2], laid))]; }
    return [p[0], p[1], Math.max(0.5, p[2])];
  }));
}

/** HOW FAST EACH POINT OF A LINE FOLLOWS (a turn a second times two pi), from her outward; and how soon it is still. */
const SOON = [0, 15, 10.5, 7.6], CAPE = [0, 21, 17, 13.5, 11, 9, 7.6], CALM = 0.62;
export interface Through { frames: number; fps: number; loop?: boolean; pose: (t: number) => Pose; /** how far she has gone by then, dots: ahead (and to her left) */ gone?: (t: number) => number; went?: (t: number) => V3; /** what she does goes on from before its first picture (`pose` and `went` are told for it too): so many seconds */ since?: number; air?: (t: number) => V3; before?: number }
/** ALL OF IT THROUGH A MOVE, picture by picture, reckoned in the room. */
export function hangThrough(m: Through): Hang[] {
  const SUB = 8, span = m.frames / m.fps, dt = 1 / m.fps / SUB, gone = m.went ?? ((t: number): V3 => [m.gone?.(t) ?? 0, 0, 0]), lap = m.loop ? gone(span) : ([0, 0, 0] as V3), back = m.loop ? Math.max(1, Math.ceil(2.4 / span)) * span : m.since ?? m.before ?? 1, out: Hang[] = [];
  const now = (t: number): { s: Sk; far: V3 } => { const n = m.loop ? Math.floor(t / span + 1e-9) : 0, u = m.loop ? t - n * span : m.since ? t : Math.max(0, t); return { s: solve(m.pose(u)), far: at3(gone(u), lap, n) }; }, room = (p: V3, far: V3): V3 => [p[0] + far[0], p[1] + far[1], p[2]];
  let w = now(-back); const c0 = capeAt(w.s), all0 = [...c0.lines, ...c0.tail.map((p) => p.line)];
  const P = all0.map((f) => f.map((p) => room(p, w.far))), V = P.map((l) => l.map((): V3 => [0, 0, 0])), G = robeAt(w.s).map((r) => ({ ...r, at: room(r.at, w.far) })), GV = G.map((): V3 => [0, 0, 0]), GT = G.map(() => 0);
  let was = w.s.q.yaw + w.s.q.twist;
  /** how lately each wing was open: 1, and back to 0 in so many pictures */
  const aired: [number, number] = [0, 0], LATE = 0.5;
  const N = Math.round((span + back) / dt), at0 = Math.round(back / dt), home = (p: V3): V3 => [p[0] - w.far[0], p[1] - w.far[1], p[2]];
  for (let i = 0; i <= N && out.length < m.frames; i++) {
    const t = -back + i * dt; w = now(t);
    const cape = capeAt(w.s), all = [...cape.lines, ...cape.tail.map((p) => p.line)], gw = robeAt(w.s), air = m.air?.(Math.max(0, t)) ?? [0, 0, 0], tf = ahead(w.s), tl: V3 = [-tf[1], tf[0], 0], mid: V3 = room([mixn(w.s.hip[0], w.s.neck[0], 0.6), mixn(w.s.hip[1], w.s.neck[1], 0.6), 0], w.far), gust = 1 + 0.5 * Math.sin(t * 5.2);
    // (her wings are limbs: most of a turn of hers they go with her, the rest they are late)
    // (what goes round behind her lies on her cape and presses it to her: shaft and blade never go through it)
    // (and an arm that is out lies before it, or under it where it reaches back: her cape gives way to it too)
    const sc = w.s.s, round: V3[] = [...(w.s.q.ron > 0.5 && !w.s.q.lies ? [...Array.from({ length: 26 }, (_, k) => at3(sc.butt, sub(sc.joint, sc.butt), k / 25)), ...sc.blade.flatMap((p, k, l) => (k ? [0, 0.33, 0.67].map((u) => at3(l[k - 1], sub(p, l[k - 1]), u)) : []))] : []), ...([['L', armOut(w.s) > 0.4], ['R', true]] as const).flatMap(([S, out]) => (out ? [0.5, 0.75, 1].map((u) => at3(w.s[S].sh, sub(w.s[S].el, w.s[S].sh), u)).concat([0.25, 0.5, 0.75, 1].map((u) => at3(w.s[S].el, sub(w.s[S].w, w.s[S].el), u))) : []))];
    const steel = w.s.q.ron > 0.5 && !w.s.q.lies ? round.length - (armOut(w.s) > 0.4 ? 14 : 7) : 0, held = round.map((p, k) => { const z = p[2], u = (z - w.s.hip[2]) / Math.max(1, w.s.neck[2] - w.s.hip[2]), c: V3 = u > 0 ? at3(w.s.hip, sub(w.s.neck, w.s.hip), Math.min(1, u)) : w.s.hip, d: V3 = [p[0] - c[0], p[1] - c[1], 0], r = Math.hypot(d[0], d[1]); return { z, c: room(c, w.far), d: mul(d, 1 / Math.max(0.01, r)), r, arm: k >= steel }; }).filter((h) => h.r > 5 && dot(h.d, tf) < 0.75);
    const spun = (w.s.q.yaw + w.s.q.twist - was) * 0.8; was += spun / 0.8;
    [w.s.q.wl, w.s.q.wr].forEach((x, e) => { aired[e] = Math.max(sm((x - 0.12) / 0.25), aired[e] - dt / LATE); });
    all.forEach((line, n) => {
      const wing = n < LINES, open = wing ? Math.min(1, 2 * (n < LEFTS ? w.s.q.wl : w.s.q.wr)) : 0, stiff = wing ? Math.max(open, aired[n < LEFTS ? 0 : 1]) : 0, mine = !wing ? 0 : n < LEFTS ? quill(w.s.q.wl, n / (LEFTS - 1), w.s.q.wt, w.s.q.wd) : quill(w.s.q.wr, (LINES - 1 - n) / (LINES - LEFTS - 1), w.s.q.wt, w.s.q.wd), a = P[n], v = V[n], o0 = a[0], last = line.length - 1;
      a[0] = room(line[0], w.far);
      if (wing && Math.abs(spun) > 1e-6) for (let k = 1; k <= last; k++) { a[k] = add(a[0], turn(sub(a[k], o0), [0, 0, 1], spun)); v[k] = turn(v[k], [0, 0, 1], spun); }
      for (let k = 1; k <= last; k++) {
        const to = room(line[k], w.far), om = (wing ? CAPE : SOON)[k] * (1 + 1.5 * stiff), acc = add(add(mul(sub(to, a[k]), om * om), mul(v[k], -2 * CALM * om)), mul(air, gust * (k / last) * (0.8 + 0.4 * rnd(n, 3))));
        v[k] = add(v[k], mul(acc, dt)); let p = add(a[k], mul(v[k], dt));
        // (as long as it is)
        const want = sub(line[k], line[k - 1]), L0 = len(want), d = sub(p, a[k - 1]); p = at3(a[k - 1], norm(d, want), clamp(len(d), L0 * 0.96, L0 * 1.06));
        // (streaming it is heavy still: it hangs as low as it would lie, and a little more than that it may lift)
        if (wing && w.s.q.stream > 0 && !open) p = [p[0], p[1], Math.min(p[2], line[k][2] + mixn(12, 4, (k / last) * w.s.q.stream))];
        // (never round before her: what is beside her trunk stays behind it)
        const r = sub(p, mid), ahead = dot(r, tf), left = Math.abs(dot(r, tl)), most = (wing ? (n < 2 || n > LINES - 3 ? 10 : 2) : -4) + Math.max(0, left - 9) * 1.1;
        if (p[2] > 26 && ahead > most) p = at3(p, tf, most - ahead);
        if (p[2] < 0.7) { p = [p[0], p[1], 0.7]; v[k] = [v[k][0] * 0.96, v[k][1] * 0.96, 0]; }
        a[k] = p;
      }
      // (what of a wing is open gives way to nothing; its last quills, that hang on her back still, do)
      if (wing && mine < 0.5) for (let turns = 0; turns < 2; turns++) for (const h of held) for (let k = 1; k <= last; k++) {
        const u = a[k - 1], o = a[k]; if (u[2] < h.z || o[2] > h.z || (h.arm && open > 0.25)) continue;
        const f = (u[2] - h.z) / Math.max(0.01, u[2] - o[2]), x = mixn(u[0], o[0], f) - h.c[0], y = mixn(u[1], o[1], f) - h.c[1], r = Math.hypot(x, y); if (r < 3 || (x * h.d[0] + y * h.d[1]) / r < 0.94) continue;
        const most = Math.max(4, h.r - 2.6); if (r <= most || r > h.r + 24) continue;
        const less = (r - most) / r, by = (p: V3, m: number): V3 => [p[0] - x * less * m, p[1] - y * less * m, p[2]]; a[k] = by(o, 1); if (k > 1) a[k - 1] = by(u, 1); if (k < last) a[k + 1] = by(a[k + 1], 0.55);
      }
    });
    // (her robe: each ring is drawn to where it would lie, the lower the later, no farther off than it is long; and comes round after her)
    gw.forEach((r, k) => {
      const to = room(r.at, w.far), u = k / ROUND, om = mixn(34, 8.4, Math.sqrt(u)), g = G[k], off = tipped(w.s.q);
      if (!k) { G[0] = { ...r, at: to }; return; }
      GV[k] = add(GV[k], mul(add(add(mul(sub(to, g.at), om * om), mul(GV[k], -2 * 0.55 * om)), mul(air, 0.5 * u)), dt)); let p = add(g.at, mul(GV[k], dt));
      const d = sub(p, to), most = (1 + 12 * u * u) * (1 - 0.7 * off), l = Math.hypot(d[0], d[1]); p = l > most ? [to[0] + (d[0] * most) / l, to[1] + (d[1] * most) / l, to[2]] : [p[0], p[1], to[2]];
      GT[k] += ((r.turn - g.turn) * om * om * 0.7 - 2 * 0.6 * om * GT[k]) * dt;
      G[k] = { at: p, n: r.n, turn: g.turn + GT[k] * dt };
    });
    if (i >= at0 && (i - at0) % SUB === 0) out.push({ plumes: [...(trained(w.s.q) ? cape.tail : []).map((f, n) => ({ ...f, line: P[LINES + n].map(home) })), ...tilesOn(P.slice(0, LINES).map((r) => r.map(home)), cape.outs, w.s.q, aired)], gown: robeOn(G.map((r) => ({ ...r, at: home(r.at) })), w.s.q), cape: P.slice(0, LINES).map((r) => r.map(home)) });
  }
  return out;
}
/** As she holds one pose. */
export const hangIn = (q: Pose): Hang => { const s = solve(q); return { plumes: plumesAt(s), gown: robeOn(robeAt(s), q) }; };
