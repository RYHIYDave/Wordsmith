// THE RAVEN QUEEN AS ONE SOLID, for eight sides and every move (1 January 2027): the figure that was picked (art/heroes6/queen_raven.ts, much of it laid by hand for four pictures) built of pieces that turn and
// move: feathers that each hang by themselves (raven_hang.ts), her gown over two legs, a raven's skull of steel over her brow, seven long bones behind her head, a scythe whose steel wing opens to strike.
// Painted by heroes6/queen_solid.ts: one light from the upper left, her own cold one from below, THE THIN DARK LINE OF ALL HEROES, one dot of the friend's light round her.
import { Clay, D, add, at3, clamp, cross, dot, even, lerp3, mixn, mul, norm, paint, ramp, read, sub, turn } from '../heroes6/queen_solid';
import type { Dot, Painted, V3 } from '../heroes6/queen_solid';
import { FRIEND_RIM } from '../hero3_knight';
import type { PaintView } from '../skin';
import { viewOf } from '../skin';
import { frame, heading, solve } from './raven_bones';
import type { Leg, Pose, Scythe, Sk } from './raven_bones';
import { arm, cuffOf, fist, handOf, palm, skinOf } from './raven_hand';
import { RIBS, hangIn } from './raven_hang';
import type { Hang } from './raven_hang';

const U: V3 = [0, 0, 1];
export const SIDES: readonly PaintView[] = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as never;
/** The eight sides as the painter knows them. */
export const VIEW: Readonly<Record<string, PaintView>> = { front: 'front', toward: 'toward', frontL: 'frontL', sideL: 'sideL', backL: 'turn180', away: 'away', back: 'turn90', side: 'sideR' } as never;
export const CANVAS = { w: 330, h: 300, ax: 165, ay: 210 };

const FEATHER = ramp('#07070f', '#0d1122', '#16233e', '#17324a', '#1f3b5a', '#2f5f7c', '#74bcc6');
const DOWN = ramp('#07070f', '#0d1122', '#141d34', '#16233e', '#1c3654', '#2b5f78', '#74bcc6');
const SATIN = ramp('#080814', '#0d0e20', '#141830', '#1e2444', '#2d365e', '#4c5a88', '#9aa8cc');
const BONE = ramp('#271c36', '#483752', '#77656f', '#a8978f', '#d2c5b2', '#eee5d2', '#fffdf4');
// (her scythe has inks of its own, a hair beside those of her helm and bracers, so that another scythe she finds colours it alone)
const STEEL = ramp('#0d1225', '#1a2441', '#324463', '#587491', '#8fabc3', '#cfe2ef', '#fffffe');
const SHAFT = ramp('#0b0d1b', '#161a2f', '#262c47', '#3c4665', '#5e6c8d', '#92a2bd', '#d4e0ed');
const HELM = ramp('#07070f', '#1e2a44', '#364a68', '#587490', '#8fabc2', '#cfe2ee', '#ffffff');
/** The five tones of her steel that another scythe has in its own colours (godot/scripts/first/necromancer.gd). */
export const STEELS = ['#1a2441', '#324463', '#587491', '#8fabc3', '#cfe2ef'] as const;

let gleam: V3 = [1, 0, 1];
/** A GREAT FEATHER as it was laid by hand: dark blue black inside, along the edge toward the light a band of teal, its end lighter; the half away from the light nearly black. */
const vaned = (_tip: number, up = 0) => (d: Dot): readonly [number] | number => {
  if (!d.tag || d.tag > 4) return 0;
  const e = d.tag % 2 ? d.w : 1 - d.w, lit = d.tag < 3, on = d.lit > 0.4 ? (d.v > 0.5 ? 1 : 0) : d.v < 0.2 ? -1 : 0;
  const t = lit ? (e > 0.66 ? (d.u > 0.84 ? 5 : 4) : e > 0.36 ? 3 : 2) : e > 0.7 ? 0 : 1;
  return [clamp(t + up + (lit ? (e > 0.66 || on < 0 ? on : 0) : on < 0 ? -1 : 0), 0, 6)];
};
function feather(c: Clay, name: string, m: number, line: readonly V3[], up: V3, wide: number, o: { fold?: number; tag?: number; halves?: boolean; steps?: number } = {}): void {
  const n = o.steps ?? 12, mid = even(line, n), x0 = norm(sub(up, mul(norm(sub(mid[n], mid[0])), dot(up, norm(sub(mid[n], mid[0]))))), U), f = o.fold ?? 0.14;
  let X = x0;
  const fr = mid.map((_, i): [V3, V3] => { const t = norm(sub(mid[Math.min(n, i + 1)], mid[Math.max(0, i - 1)])); X = norm(sub(X, mul(t, dot(X, t))), x0); return [X, cross(t, X)]; });
  const W = (t: number): number => wide * read([0.55, 0.78, 0.92, 1, 1, 0.92, 0.66, 0.06], t), at = (i: number, s: number): V3 => at3(mid[i], fr[i][1], s * W(i / n), fr[i][0], -Math.abs(s) * W(i / n) * f);
  for (const s of [1, -1]) {
    const line2 = (k: number): V3[] => mid.map((_, i) => at(i, s * k)), y = fr[n >> 1][1], lit = dot(y, gleam) * s > 0;
    c.folds(name, m, s > 0 ? [line2(0), line2(1)] : [line2(1), line2(0)], { steps: n, tag: o.tag !== undefined ? o.tag + (o.halves && !lit ? 1 : 0) : (lit ? 1 : 3) + (s > 0 ? 0 : 1) });
  }
}
const ring = (p: V3, x: V3, a: number, b: number, y: V3, s: number, n = 14): V3[] => Array.from({ length: n }, (_, j) => { const t = (j / n) * Math.PI * 2, co = Math.cos(t); return at3(p, x, co * (co > 0 ? a : b), y, Math.sin(t) * s); });

export interface Around {
  hang?: Hang;
  /** Her scythe is not with her (it flies). */
  bare?: boolean;
  /** Painted with her, on her own bones. */
  with?: (c: Clay, s: Sk) => void;
  /** Some of her feathers have gone as ravens (0 to 1: how many of her wings'). */
  shed?: number;
}
export interface Frame { drawn: Painted; s: Sk }

export function scytheStuffs(c: Clay, view: PaintView): { steel: number; shaft: number } {
  const R = viewOf(view).rows, over = norm(add(mul(R[0], -0.15), mul(R[1], -1)));
  gleam = norm(add(mul(R[0], -0.75), mul(R[1], -0.65)));
  return {
    steel: c.stuff({ cold: 0, ramp: STEEL, whole: 4, part: 0, airy: true, paint: (d) => { const by = d.tag === 30 ? 5 : d.tag === 3 ? (d.w > 0.62 ? 6 : 5) : d.tag === 2 ? 4 : d.u > 0.88 ? 5 : d.u > 0.7 ? (d.tag % 2 ? 3 : 4) : d.tag % 2 ? 2 : 3, lean = d.v > 0.62 ? 1 : d.v < 0.2 ? -1 : 0; return [clamp(by + (d.tag === 3 ? Math.min(0, lean) : lean), 1, 6)]; } }),
    shaft: c.stuff({ cold: 0, ramp: SHAFT, whole: 3, bold: 1.5, part: 0, airy: true, paint: (d) => [dot(d.n, over) > -0.3 ? 6 : 4] }),
  };
}
export function build(s: Sk, view: PaintView, around: Around = {}): Clay {
  const R = viewOf(view).rows, c = new Clay(), hang = around.hang ?? hangIn(s.q);
  gleam = norm(add(mul(R[0], -0.75), mul(R[1], -0.65)));
  const M = {
    vane: c.stuff({ cold: 0.34, ramp: FEATHER, gain: 1.0, lift: -0.03, whole: 5, paint: vaned(1) }),
    down: c.stuff({ cold: 0.34, ramp: DOWN, gain: 1.0, lift: -0.03, whole: 5, paint: vaned(0) }),
    near: c.stuff({ cold: 0.34, ramp: FEATHER, whole: 5, paint: vaned(1, 1) }),
    plume: c.stuff({ cold: 0.4, ramp: FEATHER, gain: 1.0, lift: -0.04, whole: 3, paint: vaned(1) }),
    collar: c.stuff({ cold: 0.3, ramp: DOWN, gain: 0.7, lift: -0.1, whole: 5, most: 2 }),
    satin: c.stuff({ cold: 0.4, reach: 9, ramp: SATIN, gain: 1.18, lift: -0.06, whole: 8, most: 5, paint: (d) => { if (d.tag !== 8 && d.tag !== 9) return 0; const g = dot(d.n, gleam); if (d.tag === 9) return [d.n[2] > 0.3 ? (g > 0.05 ? 5 : 4) : g > 0.35 ? 4 : g > -0.1 ? 3 : g > -0.5 ? 2 : 1]; const lit = g > 0.12 || (g > -0.35 && Math.floor(d.w * RIBS) % 2 === 0); return [clamp((lit ? 4 : 2) + (d.v > 0.5 && lit ? 1 : 0) - (d.lit < 0.3 ? 1 : 0) - (d.u < 0.12 ? 1 : 0), 1, 5)]; } }),
    bone: c.stuff({ cold: 0, ramp: BONE, gain: 1.1, lift: 0.05, whole: 3, bold: 1.7, part: 0, airy: true, paint: (d) => (d.u < 0.16 ? [0, 1] : [clamp((d.u < 0.24 ? 3 : d.u < 0.36 ? 4 : 5) + (d.v > 0.6 ? 1 : d.v < 0.3 ? -2 : 0), 1, 6)]) }),
    helm: c.stuff({ cold: 0, airy: true, ramp: HELM, gain: 0.66, lift: 0.08, whole: 4, least: 2, most: 5, rim: 1, paint: (d) => (d.tag === 9 ? [0] : 0) }),
    ...scytheStuffs(c, view),
    hair: c.stuff({ cold: 0.2, ramp: SATIN, gain: 0.5, lift: -0.06, whole: 5, most: 1 }),
    face: 0, skin: skinOf(c), hand: handOf(c), cuff: cuffOf(c),
    eye: c.stuff({ ramp: ramp('#4ad4e8', '#e2ffff'), glows: true, bold: 4, whole: 1, part: 0, paint: (d) => [d.tag] }),
    dark: c.stuff({ ramp: ramp('#15162e', '#6c6a98'), bold: 3, whole: 1, part: 0, paint: (d) => [d.tag] }),
  };
  M.face = c.stuff({ cold: 0, ramp: ramp('#4a4476', '#807aa8', '#b9b4d0', '#e4e0ec', '#fcfafb'), gain: 1.15, lift: 0.14, whole: 3, least: 1, part: 0 });
  c.kin = [[/^crest/, 'crest'], [/^handR/, 'handR'], [/^handL/, 'handL'], [/^tuft/, 'tuft'], [/^(train|cover|wing|cape|collar|face|nose|hair|eye|brow|plume|helm)/, 'plumage'], [/^(trunk|neck|gown)/, 'body'], [/^foot/, 'foot'], [/^(shaft|steel|flat|edge|joint)/, 'scythe']];
  c.bare = /^(sweep|fx)/;
  legs(c, M.skin, s);
  gown(c, M.satin, s, hang);
  trunk(c, M, s);
  head(c, M, s);
  for (const p of hang.plumes) { if (around.shed && p.wing && ((Number(p.name.match(/\d+/)?.[0] ?? 0) * 7) % 10) / 10 < around.shed) continue; feather(c, p.name, p.near ? M.near : p.down ? M.down : M.vane, p.line, p.up, p.wide, { fold: 0.2 }); }
  mantle(c, M, s);
  for (const S of ['L', 'R'] as const) {
    const a = s[S], m = { skin: M.skin, steel: M.cuff, down: M.down };
    arm(c, S, m, a.sh, a.el, a.w, (n, r, w, u, l, b) => feather(c, n, M.down, [r, at3(r, w, l * 0.5, u, 0.4), at3(r, w, l)], u, b, { steps: 6 }));
    if (a.grip && !around.bare) fist(c, `hand${S}`, M.hand, a.grip); else palm(c, `hand${S}`, M.hand, a.w, a.z, a.palm, S === 'L' ? 1 : -1, [a.bend * 0.9, a.bend, a.bend * 1.08, a.bend * 1.2]);
  }
  if (!around.bare) scythe(c, M, s.s);
  around.with?.(c, s);
  return c;
}
export function paintRaven(q: Pose, side: string, around: Around = {}, size = CANVAS, rim: string | null = FRIEND_RIM): Frame {
  const s = solve(q), view = VIEW[side], c = build(s, view, around);
  return { s, drawn: paint(c, { view, ...size }, [], { cold: { from: norm([0.5, 0.58, -0.64]), k: 1, tall: 96 } }, rim) };
}

// --- two bare feet, each with its heel, its arch and its toes; her shins under the gown
function legs(c: Clay, m: number, s: Sk): void {
  (['L', 'R'] as const).forEach((S) => {
    const g: Leg = S === 'L' ? s.legL : s.legR, f = norm(sub(g.toe, g.heel)), y = norm(cross(g.up, f)), n = `foot${S}`, at = (x: number, u: number, k = 0): V3 => at3(g.heel, f, x, g.up, u, y, k);
    const shin = norm(sub(g.ankle, g.knee)), fx = norm(sub(f, mul(shin, dot(f, shin)))), fy = cross(fx, shin);
    const th = norm(sub(g.knee, g.hip)), tx = norm(sub(f, mul(th, dot(f, th)))), ty = cross(tx, th);
    // (her thighs only where the gown opens over them)
    c.skin(n, m, [...(s.q.slit < 0.3 ? [] : [ring(lerp3(g.hip, g.knee, 0.1), tx, 4.8, 4.8, ty, 4.6, 10), ring(lerp3(g.hip, g.knee, 0.5), tx, 4.4, 4.0, ty, 4.0, 10), ring(lerp3(g.hip, g.knee, 0.9), tx, 3.3, 2.9, ty, 3.1, 10)]), ring(lerp3(g.knee, g.ankle, 0.08), norm(add(tx, fx)), 3.2, 2.7, norm(add(ty, fy)), 2.9, 10), ring(lerp3(g.knee, g.ankle, 0.28), fx, 2.5, 3.3, fy, 2.7, 10), ring(lerp3(g.knee, g.ankle, 0.6), fx, 2.0, 2.4, fy, 2.1, 10), ring(lerp3(g.knee, g.ankle, 0.95), fx, 1.6, 1.7, fy, 1.6, 10), ring(at(1.9, 1.5), fx, 1.9, 1.7, fy, 1.7, 10)], { closed: true });
    const row = (x: number, w: number, hi: number, lo: number): V3[] => Array.from({ length: 10 }, (_, j) => { const t = (j / 10) * Math.PI * 2, u = Math.sin(t); return at(x, lo + (u > 0 ? u * hi : u * 0.25) + 0.2, Math.cos(t) * w); });
    c.skin(n, m, [row(-0.6, 0.6, 1.2, 0.4), row(0.4, 1.6, 2.6, 0), row(2.2, 1.6, 3.8, 0.2), row(4.6, 1.45, 3.0, 0.9), row(7, 2.0, 2.0, 0.2), row(9.3, 2.2, 1.5, 0), row(11.2, 1.7, 1.1, 0), row(12.2, 0.7, 0.7, 0)], { closed: true });
  });
}
function gown(c: Clay, m: number, s: Sk, h: Hang): void {
  const G = h.gown, n = G.length, H = G[0].length, mid = Array.from({ length: H }, (_, i) => mul(G.reduce((a, r) => add(a, r[i]), [0, 0, 0] as V3), 1 / n));
  // (ridge and valley by turns, deeper toward the hem; in a wide lunge two or three great calm planes)
  const wide = clamp((Math.hypot(s.legL.ankle[0] - s.legR.ankle[0], s.legL.ankle[1] - s.legR.ankle[1]) - 26) / 22) * (1 - s.q.slit);
  const lines = G.map((r, j) => r.map((p, i): V3 => { const t = i / (H - 1), k = j % 2 ? -1 : 1, d = sub(p, mid[i]); return add(p, mul(norm(d), k * (1 - 0.75 * wide) * read([0, 0.6, 1.4, 2.0, 2.4], t))); }));
  c.folds('gown', m, [...lines, lines[0]], { steps: 18, soft: 0.25, tag: wide > 0.5 ? 9 : 8 });
  void s;
}
function trunk(c: Clay, M: Record<string, number>, s: Sk): void {
  const [f, l, u] = s.trunk, hf = s.hips[0], hl = s.hips[1], rows: [V3, V3, V3, number, number, number][] = [
    [at3(s.hip, s.hips[2], -2), hf, hl, 6.2, 6.8, 7.2], [at3(s.hip, s.hips[2], 3), hf, hl, 5.6, 6.0, 6.9], [s.waist, norm(add(f, hf)), norm(add(l, hl)), 4.4, 4.4, 5.0], [lerp3(s.waist, s.chest, 0.55), f, l, 5.0, 4.8, 5.8], [s.chest, f, l, 5.6, 5.2, 7.0], [at3(s.chest, u, 4), f, l, 4.6, 4.8, 7.4], [at3(s.neck, u, -1), f, l, 2.8, 3.2, 4.2]];
  c.skin('trunk', M.satin, rows.map(([p, x, y, a, b, w]) => ring(p, x, a, b, y, w, 16)), { closed: true, tag: 7 });
  c.tube('neck', M.skin, [at3(s.neck, u, -2), lerp3(s.neck, s.head, 0.35), lerp3(s.neck, s.head, 0.7)], [2.5, 2.1, 2.3], { n: 10, steps: 5, ref: f });
}
/** HER HEAD: a pale still face, black round the eyes, two thin cold lights; black hair; over her brow a raven's skull of steel; black feathers swept up and back off it; seven long thin bones. */
const CREST: readonly (readonly [number, number, number])[] = [[127, 31, 0.95], [109, 54, 1.2], [94, 41, 1.0], [78, 70, 1.35], [62, 49, 1.05], [46, 61, 1.25], [29, 38, 1.0]];
/** HOW FAR EACH BONE LEANS TO THE EYE OF THE FRONT LEFT (+) or from it, a dot of its length: that eye sees them as they were picked, whatever stands here; every other side sees them round her head in a half ring, some out over the beak, some back (tools/first/raven_crown.ts counts and finds). */
export const LEANS: readonly number[] = [0.8, -0.59, -0.1, -0.29, 0.06, -0.56, 0.21];
/** The crest as from in front it was picked (which way, how long, how thick), fixed to her head: four points of each bone. */
export function crestAt(s: Sk, leans: readonly number[] = LEANS): V3[][] {
  const [hf, hl, hu] = s.face, base = frame(15, -13, 0), o0 = at3([0, 0, 0], [1, 0, 0], -3.4, U, 1);
  return CREST.map(([deg, l], i) => {
    const put = (a: number, r: number): V3 => { const w = (Math.cos(a * D) * r) / 0.8165, root = l * 0.06, near = -3 - 0.3 * root + leans[i] * (r - root), d = near / 0.8165, p: V3 = [o0[0] + (d - w) / 2, o0[1] + (d + w) / 2, o0[2] + Math.sin(a * D) * r + near * 0.5]; return at3(at3(at3(s.head, hf, dot(p, base[0])), hl, dot(p, base[1])), hu, dot(p, base[2]) - 2); };
    const e = deg > 90 ? 0.55 : -0.8; return [put(deg + e * 22, l * 0.06), put(deg + e * 15, l * 0.36), put(deg + e * 7, l * 0.7), put(deg, l)];
  });
}
function head(c: Clay, M: Record<string, number>, s: Sk): void {
  const [hf, hl, hu] = s.face, K = 1.12, H = (f: number, l: number, u: number): V3 => at3(s.head, hf, f * K, hl, l * K, hu, u * K);
  const row = (u: number, a: number, b: number, w: number, o: number, n = 16): V3[] => Array.from({ length: n }, (_, j) => { const t = (j / n) * Math.PI * 2, co = Math.cos(t); return H(o + co * (co > 0 ? a : b), Math.sin(t) * w, u); });
  // (her face: small and fine, close under the brow of the skull; short nose, mouth, chin, seen in profile too)
  const KF = 0.9, E = (f: number, l: number, v: number): V3 => at3(s.head, hf, f * KF + 0.9, hl, l * KF, hu, v * KF - 0.1), face = (v: number, a: number, b: number, w: number, o: number): V3[] => Array.from({ length: 16 }, (_, j) => { const t = (j / 16) * Math.PI * 2, co = Math.cos(t); return E(o + co * (co > 0 ? a : b), Math.sin(t) * w, v); });
  c.skin('face', M.face, [face(-7.0, 1.3, 0.4, 1.1, 2.6), face(-6.0, 2.4, -0.8, 1.9, 2.0), face(-4.6, 2.9, -2.6, 2.7, 1.5), face(-2.6, 4.0, -3.6, 3.4, 0.7), face(-0.6, 4.3, -4.2, 3.8, 0.4), face(1.8, 4.1, -5, 4.0, 0.2), face(4.8, 3.9, -4.8, 3.8, -0.2), face(6.6, 2, -3, 2, -0.6)], { closed: true });
  c.tube('nose', M.face, [E(4.3, 0, 1.5), E(5.6, 0, -0.4), E(6.6, 0, -1.6)], [0.5, 0.7, 0.75], { n: 6, steps: 4 });
  for (const e of [1, -1]) {
    c.folds('brow', M.dark, [[E(4.7, e * 0.6, 3.7), E(4.1, e * 2.3, 3.9), E(2.4, e * 4.0, 3.7)], [E(4.8, e * 0.7, 2.5), E(4.3, e * 2.3, 2.4), E(2.6, e * 4.1, 3.0)]], { steps: 4, tag: 0 });
    const eye = (x0: number, x1: number, tag: number): void => c.quad('eye', M.eye, E(5.0 - x0 * 0.28, e * x0, 1.3), E(5.0 - x1 * 0.36, e * x1, 1.4), E(5.0 - x1 * 0.36, e * x1, 2.5), E(5.0 - x0 * 0.28, e * x0, 2.5), { tag });
    eye(0.9, 2.3, 1); eye(2.3, 3.3, 0);
    c.quad('brow', M.dark, E(5.0, 0, -4.2), E(4.6, e * 1.15, -4.1), E(4.7, e * 1.15, -3.3), E(5.2, 0, -3.4), { tag: 1 });
  }
  c.skin('hair', M.hair, ([[-8.4, 3.2, 2, 2.6, -5.4], [-5, 4.7, 2.2, 3.6, -3.8], [-1.6, 5.2, 2.5, 4.4, -2.6], [1.8, 5.4, 3.0, 5.2, -1.6], [4.4, 5.1, 4.4, 5.6, -0.8], [7, 4, 4.4, 4.8, -0.6], [8.7, 1.4, 1.8, 1.8, -1]] as const).map(([u, w, a, b, f]) => Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * Math.PI * 2, co = Math.cos(t); return H(f + co * (co > 0 ? a : b), Math.sin(t) * w, u); })), { closed: true });
  // THE SKULL OF THE RAVEN: a round brow from ear to ear, its beak hooked down before her face, an eye hole on each side
  const dome = ([[-5.6, 4.0, 2.4, 2.4], [-4.4, 6.8, 4.5, 4.0], [-1.2, 8.5, 5.4, 4.9], [2.4, 9.0, 5.4, 4.9], [5.6, 8.4, 4.5, 4.2], [8.2, 7.0, 3.2, 3.5], [10.2, 5.0, 2.2, 2.7], [11.5, 2.6, 1.4, 1.9], [12.0, 0.4, 0.8, 1.1], [11.8, -1.5, 0.15, 0.2]] as const).map(([f, v, w, h], i, all) => {
    const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)], t = norm([b[0] - a[0], 0, b[1] - a[1]]), nx = -t[2], nz = t[0];
    return Array.from({ length: 18 }, (_, j) => { const q = (j / 18) * Math.PI * 2, top = Math.cos(q) * (i > 0 && i < 5 && Math.cos(q) < 0 ? 0.45 : 1); return H(f + nx * top * h, Math.sin(q) * w, v + nz * top * h); });
  });
  c.skin('helm', M.helm, dome, { closed: true });
  for (const e of [1, -1]) c.lump('helm', M.helm, H(4.4, e * 4.5, 10.4), hf, 1.9, hu, 1.5, mul(hl, e), 1.5, { n: 8, up: 4, tag: 9 });
  // the feathers swept back off it, from her brow's sides up and round behind
  ([[58, 0.14, 13], [38, 0.45, 19], [18, 0.6, 22], [-6, 0.7, 21], [-28, 0.7, 15], [-50, 0.6, 9]] as const).forEach(([up, out, long], i) => { for (const e of [1, -1]) {
    const d = norm(at3(mul(hf, -Math.cos(up * D)), hl, e * out * 1.25, hu, Math.sin(up * D))), r = H(-1.4 - 0.5 * i, e * (1.6 + 2.6 * Math.sin(((i + 1) / 7) * Math.PI)), 8.6 - i * 2.5);
    feather(c, `plume${e > 0 ? 'L' : 'R'}${i}`, i % 2 ? M.vane : M.plume, [r, at3(r, d, long * 0.5, hu, 1.2), at3(r, d, long)], norm(at3(mul(hl, e), hu, 0.4)), 2.5, { steps: 8 });
    feather(c, `plume${e > 0 ? 'L' : 'R'}i${i}`, M.plume, [at3(r, hf, -1), at3(at3(r, hf, -1), d, long * 0.55), at3(at3(r, hf, -1), norm(add(d, mul(hl, -e * 0.3))), long * 1.1)], norm(at3(mul(hl, e), hf, -0.5)), 2.4, { steps: 8 });
  } });
  // THE CREST (the small one out over her beak fuller at its end, or nothing but its dark line is left where her head turns)
  const bones = crestAt(s);
  CREST.forEach(([, , r], i) => c.tube(`crest${i}`, M.bone, bones[i], i ? [r * 1.5, r * 1.2, r * 0.85, 0.1] : [r * 1.5, r * 1.35, r * 1.15, 0.6], { n: 7, steps: 20, bump: (t) => (Math.abs(t - 0.44) < 0.04 ? 0.5 : 0) }));
}
/** Her shoulders and breast: three rows of broad short feathers, each over the next, down to her waist before and behind; close round her neck a standing collar, dark behind the pale face. */
function mantle(c: Clay, M: Record<string, number>, s: Sk): void {
  const [f, l, u] = s.trunk, rows = [[11, 53, 5.4, 6.4, 11, 4.0, 0.1], [11, 58, 5.8, 7.6, 10.5, 4.0, 0.2], [12, 62.6, 8.2, 13.0, 10.5, 4.3, 0.42], [10, 65.4, 4.6, 8.4, 8.5, 3.8, 0.8]] as const;
  rows.forEach(([n, z, a, w, long, wide, out], r) => { for (let i = 0; i < n; i++) {
    const g = ((i + (r % 2) * 0.5) / n) * 2 * Math.PI, co = Math.cos(g), si = Math.sin(g), up = z - 64.4, c0 = at3(up < -7 ? lerp3(s.chest, s.waist, clamp((-7 - up) / 7.8)) : at3(s.neck, u, up), f, co * a, l, si * w), d = norm(at3(mul(f, co), l, si)), way = norm(at3(mul(u, -1), d, out + 0.25 * (r === 2 ? Math.abs(si) : 0)));
    feather(c, `cape${r}${i}`, r > 1 || (i + r) % 2 ? M.vane : M.down, [at3(c0, d, 0.5), at3(at3(c0, d, 1.6), way, long * 0.5), at3(at3(c0, d, 1.2), way, long)], d, wide, { steps: 6, fold: 0.2 });
  } });
  for (let i = 0; i < 15; i++) {
    const k = (i - 7) / 7, g = (180 + k * 138) * D, d = at3(mul(f, Math.cos(g)), l, Math.sin(g) * 1.25), o = at3(at3(s.neck, d, 3.4), u, -2.5), long = 13.5 - Math.abs(k) ** 1.6 * 8.5;
    feather(c, `collar${i}`, M.collar, [o, at3(at3(o, u, long * 0.5), d, 2.4), at3(at3(o, u, long), d, 3.6 + Math.abs(k) * 1.5)], mul(d, -1), 2.9, { steps: 6 });
  }
}
export function scythe(c: Clay, M: Record<string, number>, s: Scythe): void {
  c.tube('shaft', M.shaft, [s.butt, lerp3(s.butt, s.joint, 0.5), s.joint], [0.95, 1.25, 1.4], { n: 6, steps: 30, bump: (t) => (Math.abs(t - 0.93) < 0.02 ? 0.5 : 0) });
  const S = 40, arc = even(s.blade, S), n = s.flat, F = 8, broad = [2.1, 3.5, 4.5, 4.9, 4.4, 3.3, 1.9, 0.08], inner = at3(at3(s.joint, s.way, mixn(14, -40, s.fold)), s.side, mixn(62, 26, s.fold));
  const at = (t: number): { p: V3; t: V3; o: V3; w: number } => { const x = clamp(t, 0, 0.9999) * S, i = Math.floor(x), p = lerp3(arc[i], arc[i + 1], x - i), g = norm(sub(arc[Math.min(S, i + 2)], arc[Math.max(0, i - 1)])); let o = norm(cross(n, g)); if (dot(o, sub(p, inner)) < 0) o = mul(o, -1); return { p, t: g, o, w: read(broad, t) }; };
  for (const e of [1, -1]) for (let i = 0; i < F; i++) {
    const t0 = -0.04 + (0.8 * i) / F, t1 = t0 + 0.31, tip = at(t1), line: V3[] = [];
    for (let k = 0; k <= 6; k++) { const v = k / 6, a = at(mixn(t0, t1, v)); line.push(at3(a.p, a.o, a.w * mixn(0.1, 0.62, v) + (v > 0.45 ? (v - 0.45) * 1.8 * (5.0 - i * 0.4) * 0.9 : 0), n, e * (0.9 + (F - i) * 0.1))); }
    feather(c, `steel${i}${e > 0 ? 'a' : 'b'}`, M.steel, line, turn(mul(n, e), tip.t, 24 * e), Math.max(1.6, tip.w * 0.56), { fold: 0.2, tag: 10 + i * 2, halves: true, steps: 8 });
  }
  const rows = arc.map((_, i) => at(i / S)), line = (k: number, h: number): V3[] => rows.map((r) => at3(r.p, r.o, k * r.w, n, h));
  for (const e of [1, -1]) {
    const back = [line(0.6, 0.2 * e), line(0.12, 0.7 * e)], edge = [line(0.16, 0.7 * e), line(-0.62, 0.55 * e), line(-1, 0)];
    c.folds('flat', M.steel, e > 0 ? back : back.reverse(), { steps: S, tag: 2 }); c.folds('edge', M.steel, e > 0 ? edge : edge.reverse(), { steps: S, tag: 3 });
  }
  c.lump('joint', M.steel, s.joint, s.way, 3.0, norm(cross(n, s.way)), 2.5, n, 1.9, { n: 8, up: 5, tag: 30 });
}
void heading;
