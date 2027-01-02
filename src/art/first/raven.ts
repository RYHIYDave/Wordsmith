// THE RAVEN QUEEN AS ONE SOLID, for eight sides and every move (1 January 2027): the figure that was picked (art/heroes6/queen_raven.ts, much of it laid by hand for four pictures) built of pieces that turn and
// move: feathers that each hang by themselves (raven_hang.ts), her gown over two legs, a raven's skull of steel over her brow, seven long bones behind her head, a scythe whose steel wing opens to strike.
// Painted by heroes6/queen_solid.ts: one light from the upper left, her own cold one from below, THE THIN DARK LINE OF ALL HEROES, one dot of the friend's light round her.
import { skinScythe } from './raven_skins';
import type { RvSkin } from './raven_skins';
import { Clay, D, add, at3, clamp, cross, dot, even, lerp3, mixn, mul, norm, paint, ramp, read, sm, sub, turn } from '../heroes6/queen_solid';
import type { Dot, Painted, Stamp, V3 } from '../heroes6/queen_solid';
import { FRIEND_RIM } from '../hero3_knight';
import type { PaintView } from '../skin';
import { viewOf } from '../skin';
import { frame, heading, solve } from './raven_bones';
import type { Pose, Scythe, Sk } from './raven_bones';
import { arm, cuffOf, fist, handOf, palm, skinOf } from './raven_hand';
import { RIBS, armOut, hangIn } from './raven_hang';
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

let gleam: V3 = [1, 0, 1], eyeward: V3 = [1, 0, 0], soft: V3 = [1, 0, 0];
/** A GREAT FEATHER AS IT WAS LAID BY HAND for the picture that was picked: across it from the edge toward the light one dot of teal, blue, night blue to the rib, a fine lighter line along the rib, and the far half going down to black.
 * Its tones are its own, and it is one of two: turned to the light, or away from it (tag + 100). A SHORT ONE (+ 200: bodice, mantle) is dark at its root and only its end is light, so that the rows lie like tiles. */
/* (the short ones of her train lie between the long ones in the shade: light and dark by turns) */
const TO_LIGHT = [5, 4, 2, 3, 2, 1, 0], FROM_LIGHT = [4, 4, 2, 1, 1, 1, 1];
const vaned = (up = 0) => (d: Dot): readonly [number] | number => {
  const half = d.tag % 10, W = Math.floor((d.tag % 100) / 10) * read(d.tag % 400 >= 200 ? SHORT : d.tag >= 400 ? HANGS : LEAF, d.u), kind = Math.floor(d.tag / 100), off = kind % 2 === 1, short = kind === 2 || kind === 3, under = kind >= 4;
  if (!half) return 0;
  const e = half % 2 ? d.w : 1 - d.w, k = e * W, T = off || (under && d.u > 0.47 && d.u < 0.58) ? FROM_LIGHT : TO_LIGHT, lit = half < 3;
  let t = lit ? (k > W - 1.3 ? T[0] : k > W - (off ? 3.2 : 1.3 + 0.28 * W) && e > 0.35 ? T[1] : T[2]) : k < 1.05 ? T[3] : e < 0.4 ? T[4] : e < 0.86 ? T[5] : T[6];
  if (short) t = d.u < 0.4 ? (lit && d.u > 0.2 ? 1 : 0) : lit ? (k > W - 1.3 ? T[0] : d.u > 0.7 ? T[0] - 1 : T[2]) : d.u > 0.84 ? T[1] : e < 0.5 ? T[4] : T[5];
  // (its last bit, both halves together, a step lighter: the end shows against what it lies on)
  else if (d.u > 0.9 && !lit) t = Math.max(t, k > W - 1.3 ? T[1] : T[2]);
  // (where it comes out from under the cloak it is dark)
  if (kind < 2 && W > 3 && d.u < 0.5) t = Math.min(t, d.u < 0.2 ? 1 : d.u < 0.36 ? 2 : T[1]);
  return [clamp(t + up, 0, 6)];
};
/** How broad a feather is along its length: one of her train, one that hangs in her cloak (broadest low down, its end blunt), a short one. */
const LEAF = [0.55, 0.78, 0.93, 1, 0.97, 0.84, 0.56, 0.04], HANGS = [0.6, 0.7, 0.8, 0.9, 0.98, 1, 0.9, 0.16], SHORT = [0.8, 0.95, 1, 1, 0.9, 0.7, 0.4, 0.04];
function feather(c: Clay, name: string, m: number, line: readonly V3[], up0: V3, wide: number, o: { fold?: number; tag?: number; halves?: boolean; steps?: number; /** how much it is turned to the eye (0.5), and how much its lit edge is lifted (0.2) */ face?: number; shingle?: number; shape?: readonly number[]; short?: boolean; /** it lies under the end of another: dark there */ under?: boolean; /** one that lies in the shade between two others */ dim?: boolean; /** never in the shade: the quills of an open wing */ lit?: boolean } = {}): void {
  const n = o.steps ?? 12, mid = even(line, n), z0 = norm(sub(mid[n], mid[0])), plain = o.tag !== undefined;
  // (every one is turned a little to who looks at her, and its edge toward the light lies over the next one's dark half, on whatever side of her: so each can be read)
  let up = plain ? up0 : norm(add(up0, mul(eyeward, o.face ?? 0.5)));
  if (!plain) { const y0 = cross(z0, norm(sub(up, mul(z0, dot(up, z0))))), g = dot(y0, gleam); up = norm(add(up, mul(y0, -Math.sign(g || 1) * (o.shingle ?? 0.2)))); }
  const x0 = norm(sub(up, mul(z0, dot(up, z0))), U), f = o.fold ?? 0.14;
  let X = x0;
  const fr = mid.map((_, i): [V3, V3] => { const t = norm(sub(mid[Math.min(n, i + 1)], mid[Math.max(0, i - 1)])); X = norm(sub(X, mul(t, dot(X, t))), x0); return [X, cross(t, X)]; });
  const shape = o.shape ?? (o.short ? SHORT : o.under ? HANGS : LEAF), W = (t: number): number => wide * read(shape, t), at = (i: number, s: number): V3 => at3(mid[i], fr[i][1], s * W(i / n), fr[i][0], -Math.abs(s) * W(i / n) * f), side = dot(fr[n >> 1][1], gleam), away = (!o.lit && (o.dim || dot(norm(up0), soft) < 0.42) ? 100 : 0) + (o.short ? 200 : o.under ? 400 : 0);
  for (const s of [1, -1]) {
    const line2 = (k: number): V3[] => mid.map((_, i) => at(i, s * k)), lit = side * s > 0;
    c.folds(name, m, s > 0 ? [line2(0), line2(1)] : [line2(1), line2(0)], { steps: n, tag: o.tag !== undefined ? o.tag + (o.halves && !lit ? 1 : 0) : (lit ? 1 : 3) + (s > 0 ? 0 : 1) + 10 * clamp(Math.round(wide), 1, 9) + away });
  }
}
const ring = (p: V3, x: V3, a: number, b: number, y: V3, s: number, n = 14): V3[] => Array.from({ length: n }, (_, j) => { const t = (j / n) * Math.PI * 2, co = Math.cos(t); return at3(p, x, co * (co > 0 ? a : b), y, Math.sin(t) * s); });

export interface Around {
  hang?: Hang;
  /** Her scythe is not with her (it flies). */
  bare?: boolean;
  /** A unique scythe in place of her own (raven_skins.ts). */
  skin?: RvSkin;
  /** Painted with her, on her own bones. */
  with?: (c: Clay, s: Sk) => void;
  /** Some of her feathers have gone as ravens (0 to 1: how many of her wings'). */
  shed?: number;
}
export interface Frame { drawn: Painted; s: Sk }

export function scytheStuffs(c: Clay, view: PaintView): { steel: number; shaft: number } {
  const R = viewOf(view).rows, over = norm(add(mul(R[0], -0.15), mul(R[1], -1)));
  gleam = norm(add(mul(R[0], -0.75), mul(R[1], -0.65))); eyeward = norm(R[2] as V3);
  return {
    // (a tone by its place, so that the wing is the same wing however it lies: the back's feathers from dark to a pale tip before each notch, the flat in the middle, the ground edge bright; the face turned from the light a step down)
    steel: c.stuff({ cold: 0, ramp: STEEL, whole: 4, part: 0, airy: true, paint: (d) => {
      // (one looks along it: a bright cheek and a dark one, nothing else)
      if (d.tag > 50) { const g = dot(d.n, gleam); return [d.tag % 10 === 3 && g > -0.2 ? 6 : g > 0.12 ? 5 : g > -0.3 ? 3 : 2]; }
      const other = d.tag >= 22 && d.tag < 34 && d.tag !== 30, tag = other ? d.tag - 20 : d.tag, w = other ? 1 - d.w : d.w;
      if (tag === 30) { const g = dot(d.n, gleam); return [g > 0.35 ? 5 : g > -0.25 ? 3 : 2]; }
      if (tag === 10) { const x = ((d.u - 0.05) / 0.79) * 5, v = x - Math.floor(x), out = 1 - w; if (d.u < 0.05 || d.u > 0.84) return [d.u > 0.9 ? 4 : 3]; return [v > 0.72 && out > 0.66 ? 5 : v < 0.1 ? 1 : out > 0.5 && v > 0.35 ? 3 : 2]; }
      return [tag === 3 ? (w > 0.45 || d.u > 0.86 ? 6 : 5) : d.u < 0.06 ? 3 : 4];
    } }),
    shaft: c.stuff({ cold: 0, ramp: SHAFT, whole: 3, bold: 1.5, part: 0, airy: true, paint: (d) => { const wrap = d.u > 0.38 && d.u < 0.7, lit = dot(d.n, gleam) > 0.05; return [wrap ? (Math.floor(d.u * 75 / 2.6) % 2 ? (lit ? 3 : 2) : lit ? 4 : 2) : lit ? 6 : 4]; } }),
  };
}
/** Her left arm hangs under the cloak and is not painted. */
export const folded = (s: Sk): boolean => !s.q.over && s.q.lon < 0.02 && s.q.wl < 0.2 && armOut(s) < 0.1;
export function build(s: Sk, view: PaintView, around: Around = {}): Clay {
  const R = viewOf(view).rows, c = new Clay(), hang = around.hang ?? hangIn(s.q);
  gleam = norm(add(mul(R[0], -0.75), mul(R[1], -0.65))); eyeward = norm(R[2] as V3); soft = norm(add(gleam, mul(eyeward, 0.8)));
  const M = {
    vane: c.stuff({ cold: 0, ramp: FEATHER, whole: 5, paint: vaned() }),
    down: c.stuff({ cold: 0, ramp: FEATHER, whole: 5, paint: vaned() }),
    near: c.stuff({ cold: 0, ramp: FEATHER, whole: 5, paint: vaned() }),
    plume: c.stuff({ cold: 0, ramp: FEATHER, whole: 3, paint: vaned() }),
    collar: c.stuff({ cold: 0.3, ramp: DOWN, gain: 0.7, lift: -0.1, whole: 5, most: 2 }),
    satin: c.stuff({ cold: 0.4, reach: 9, ramp: SATIN, gain: 1.18, lift: -0.06, whole: 8, most: 5, paint: (d) => { if (d.tag === 18) { const g = dot(d.n, soft), k = (d.w * RIBS) % 2, v = Math.abs(k - 1); return [clamp((g > 0.72 ? 4 : g > 0.5 ? 3 : 2) - (v < 0.34 && d.u > 0.3 ? 1 : 0) + (v > 0.8 && g > 0.6 && d.u > 0.42 ? 1 : 0) - (d.u < 0.14 ? 1 : 0), 1, 5)]; } if (d.tag !== 8 && d.tag !== 9) return 0; const g = dot(d.n, soft) - 0.25; if (d.tag === 9) return [d.n[2] > 0.3 ? (g > 0.05 ? 5 : 4) : g > 0.35 ? 4 : g > -0.1 ? 3 : g > -0.5 ? 2 : 1]; const lit = g > 0.12 || (g > -0.35 && Math.floor(d.w * RIBS) % 2 === 0); return [clamp((lit ? 4 : 2) + (d.v > 0.5 && lit && d.u > 0.3 + 0.25 * Math.abs(((d.w * RIBS) % 4) / 2 - 1) ? 1 : 0) - (d.lit < 0.3 ? 1 : 0) - (d.u < 0.12 ? 1 : 0), 1, 5)]; } }),
    bone: c.stuff({ cold: 0, ramp: BONE, gain: 1.1, lift: 0.05, whole: 3, bold: 1.7, part: 0, airy: true, paint: (d) => (d.u < 0.16 ? [0, 1] : [clamp((d.u < 0.24 ? 3 : d.u < 0.36 ? 4 : 5) + (d.v > 0.6 ? 1 : d.v < 0.3 ? -2 : 0), 1, 6)]) }),
    helm: c.stuff({ cold: 0, airy: true, ramp: HELM, gain: 0.66, lift: 0.08, whole: 4, least: 2, most: 5, rim: 1, paint: (d) => (d.tag === 9 ? [0] : 0) }),
    ...scytheStuffs(c, view),
    night: c.stuff({ cold: 0, ramp: FEATHER, whole: 1, part: 0, paint: () => [0] }),
    hair: c.stuff({ cold: 0.2, ramp: SATIN, gain: 0.5, lift: -0.06, whole: 5, most: 1 }),
    face: 0, skin: skinOf(c, gleam), hand: handOf(c, gleam), cuff: cuffOf(c),
    eye: c.stuff({ ramp: ramp('#4ad4e8', '#e2ffff'), glows: true, bold: 4, whole: 1, part: 0, paint: (d) => [d.tag] }),
    dark: c.stuff({ ramp: ramp('#15162e', '#6c6a98'), bold: 3, whole: 1, part: 0, paint: (d) => [d.tag] }),
  };
  M.face = c.stuff({ cold: 0, ramp: ramp('#4a4476', '#807aa8', '#b9b4d0', '#e4e0ec', '#fcfafb'), gain: 1.15, lift: 0.14, whole: 3, least: 1, part: 0 });
  c.kin = [[/^crest/, 'crest'], [/^handR/, 'handR'], [/^handL/, 'handL'], [/^tuft/, 'tuft'], [/^(train|cover|wing|cape|collar|face|nose|hair|eye|brow|plume|helm)/, 'plumage'], [/^(trunk|neck|gown)/, 'body'], [/^(shaft|steel|flat|edge|joint)/, 'scythe'], [/^skb/, 'skblade'], [/^sks/, 'skshaft'], [/^skt/, 'sktell'], [/^sku/, 'sktell2']];
  c.bare = /^(sweep|fx)/;
  gown(c, M, s, hang);
  trunk(c, M, s);
  head(c, M, s, R as readonly V3[]);
  // (what of her train lies away behind her, seen from aside before her, is drawn in there: it would only stick out past her cloak)
  const E0 = norm([R[2][0], R[2][1], 0]);
  for (const p0 of hang.plumes) { let p = p0; if (!p.wing && !s.q.over) { const v = sub(p.line[3], p.line[0]), far = -dot(norm([v[0], v[1], 0]), E0), k = 1 - 0.5 * sm((far - 0.45) / 0.45) * (1 - s.q.stream) * (1 - sm((dot(E0, norm([s.hips[0][0], s.hips[0][1], 0])) - 0.8) / 0.15)); if (k < 0.86) continue; if (k < 0.99) p = { ...p, line: p.line.map((q, i) => (i < 2 ? q : at3(p0.line[1], sub(q, p0.line[1]), k))) }; } if (around.shed && p.wing && ((Number(p.name.match(/\d+/)?.[0] ?? 0) * 7) % 10) / 10 < around.shed) continue; feather(c, p.name, p.near ? M.near : p.down ? M.down : M.vane, p.line, p.up, p.wide, { fold: 0.12, under: !!p.wing && !p.open, lit: p.open, face: p.open && s.q.stream < 0.5 ? 1.1 : undefined, dim: /^train\d*[13579]$/.test(p.name) }); }
  mantle(c, M, s);
  for (const S of ['L', 'R'] as const) {
    // (her left arm hangs under the cloak until it comes out: nothing of it is seen)
    if (S === 'L' && folded(s)) continue;
    const a = s[S], m = { skin: M.skin, steel: M.cuff, down: M.down };
    arm(c, S, m, a.sh, a.el, a.w, (n, r, w, u, l, b) => feather(c, n, M.down, [r, at3(r, w, l * 0.5, u, 0.4), at3(r, w, l)], u, b, { steps: 6 }));
    if (a.grip && !around.bare) fist(c, `hand${S}`, M.hand, a.grip, 1.28); else palm(c, `hand${S}`, M.hand, a.w, a.z, a.palm, S === 'L' ? 1 : -1, [a.bend * 0.9, a.bend, a.bend * 1.08, a.bend * 1.2]);
  }
  if (!around.bare) { if (around.skin) skinScythe(c, s.s, around.skin, viewOf(view).rows as readonly V3[]); else scythe(c, M, s.s); }
  around.with?.(c, s);
  return c;
}
export function paintRaven(q: Pose, side: string, around: Around = {}, size = CANVAS, rim: string | null = FRIEND_RIM): Frame {
  const s = solve(q), view = VIEW[side], c = build(s, view, around);
  return { s, drawn: paint(c, { view, ...size }, faced(s, viewOf(view).rows as readonly V3[]), { cold: { from: norm([0.5, 0.58, -0.64]), k: 1, tall: 96 } }, rim) };
}

/** HER FACE, dot by dot, as it was laid for the picture that was picked: black round the eyes, drawn out to the temples, two thin cold lights, a white cheek that goes to violet away from the light. One for each way she looks: into the eye, a little
 * aside and straight aside, to either hand (`x`, `y`: the letter on the middle of her head). */
const FACE = { w: '#fcfafb', a: '#e4e0ec', b: '#b9b4d0', c: '#807aa8', d: '#4a4476', k: '#15162e', h: '#0c0e1c', E: '#e2ffff', F: '#4ad4e8', m: '#6c6a98' };
const FACES: readonly (readonly [number, number, string])[] = [
  [6, 4, 'dcchhhhcchhh/cbbbhhbbcchh/baaabhabbckh/baaaabaabkkh/kkaakkkkkbch/kEkwkEEFkcch/bkawakkkbcdh/awwwbaabccdh/wwwwbaabccdh/wwbkaabbcddh/.waaaabccdh./.wmmmbbcddh./.awabbccdh../..wabccddh../..bbcdd.....'],
  [8, 7, '...hhhhhhhh/....bhhhhhh/...babhhhhh/..baabbchhh/..akkkkkchh/..wkEEFkkkh/.wwakkkbcdh/wwwwabbccdh/wwwwwabbcdh/.kwwaabccdh/.mmmabbcddh/.waaabccdhh/.wwabbcddh./..aabccdh../...bccdd...'],
  [5, 4, 'hhhhhhhhhhh/hcbhhhhhbch/hbaabhbabbh/hbaaabaabbh/hkkkkakkkkh/hkEEkakEEkh/hakkkwkkkbh/hawwawabbch/hawwawwabch/.bawwkkabc./.baammmbbc./..baaabbc../..cbaabbc../...cbbcc...'],
  [5, 4, 'hhhcchhhhccd/hhccabhhbbcc/hkbaaahbabbc/hkbaaaaaabbc/hcakkkkkabkk/hcakFEEkakEk/hbaakkkawbkc/hbaawwaawabb/hbaawwaaabab/hcaawwaakbbc/.cbawwaaabb./.dcbaaammmc./..dcbaaabbc./...dcbaaab../.....ccbb...'],
  [2, 7, 'hhhhhhhh.../hhhhhhb..../hhhhhbab.../hhhcbaaab../hhckkkkka../hkkkFEEkb../hcbakkkaab./hcbaawwaabb/hcbaawwaaab/hdbaawwabk./hdcbaaammm./hhdcbaaab../.hdcbaaaab./..hdcbaab../...ddccb...'],
];
function faced(s: Sk, R: readonly V3[]): Stamp[] {
  const r = looks(s, R), up = dot(R[1], s.face[2]);
  if (Math.abs(r) > 100 || up > -0.55) return [];
  const [x, y, rows] = FACES[r > 52 ? 1 : r > 14 ? 0 : r > -14 ? 2 : r > -52 ? 3 : 4];
  return [{ on: s.head, x, y, rows: rows.split('/'), ink: FACE, over: /^(face|nose|hair|neck)$/, kin: 'plumage' }];
}

/** HER ROBE: ridge and valley by turns, deeper toward the hem; closed below by the dark inside of it. */
function gown(c: Clay, M: Record<string, number>, s: Sk, h: Hang): void {
  const G = h.gown, n = G.length, H = G[0].length, mid = Array.from({ length: H }, (_, i) => mul(G.reduce((a, r) => add(a, r[i]), [0, 0, 0] as V3), 1 / n));
  const lines = G.map((r, j) => r.map((p, i): V3 => { const t = i / (H - 1), k = j % 2 ? -1 : 1; return add(p, mul(norm(sub(p, mid[i])), k * read([0, 0.6, 1.2, 1.7, 2.0], t))); }));
  c.folds('gown', M.satin, [...lines, lines[0]], { steps: 18, soft: 0.25, tag: s.q.over && s.hip[2] < 15 ? 18 : 8 });
  if (s.q.over && s.hip[2] > 9) { const at = lerp3(mid[H - 1], mid[H - 2], 0.5); lines.forEach((l, j) => c.tri('gown', M.dark, at, l[H - 1], lines[(j + 1) % n][H - 1], { tag: 0 })); }
}
function trunk(c: Clay, M: Record<string, number>, s: Sk): void {
  const [f, l, u] = s.trunk, hf = s.hips[0], hl = s.hips[1], rows: [V3, V3, V3, number, number, number][] = [
    [at3(s.hip, s.hips[2], -2), hf, hl, 6.2, 6.8, 7.2], [at3(s.hip, s.hips[2], 3), hf, hl, 5.6, 6.0, 6.9], [s.waist, norm(add(f, hf)), norm(add(l, hl)), 4.4, 4.4, 5.0], [lerp3(s.waist, s.chest, 0.55), f, l, 5.0, 4.8, 5.8], [s.chest, f, l, 5.6, 5.2, 7.0], [at3(s.chest, u, 4), f, l, 4.6, 4.8, 7.4], [at3(s.neck, u, -1), f, l, 2.8, 3.2, 4.2]];
  c.skin('trunk', M.satin, rows.map(([p, x, y, a, b, w]) => ring(p, x, a, b, y, w, 16)), { closed: true, tag: 7 });
  c.tube('neck', M.night, [at3(s.neck, u, -2), lerp3(s.neck, s.head, 0.35), lerp3(s.neck, s.head, 0.7)], [2.5, 2.1, 2.3], { n: 10, steps: 5, ref: f });
}
/** HER HEAD: a pale still face, black round the eyes, two thin cold lights; black hair; over her brow a raven's skull of steel; black feathers swept up and back off it; seven long thin bones. */
/** HER CREST, one fan of seven bones out of the back of the skull (found so that from every side they stand apart: tools/first/raven_crown.ts): how far each leans to her left (degrees from straight up), how far back, how long, how thick. No two alike; the long one a little left of the middle. Since they stand back
 * by turns one sees a fan from the side too, and none crosses her cheek. */
const CREST: readonly (readonly [number, number, number, number])[] = [[-56, 18, 32, 0.9], [-43, 36, 49, 1.1], [-2, 0, 38, 0.9], [-14, 48, 63, 1.25], [28, 16, 43, 0.95], [47, 35, 54, 1.15], [17, 48, 34, 0.9]];
/** Her crest as it stands: four points of each bone, from its root in the skull. Each bows a little outward and up again. */
export function crestAt(s: Sk): V3[][] {
  const [hf, hl, hu] = s.face, root = (x: number, back: number): V3 => at3(s.head, hf, -1.6 - back * 0.075, hl, x, hu, 6.4 - Math.abs(x) * 0.5 - back * 0.04);
  return CREST.map(([side, back, l]) => {
    const way = (a: number, b: number): V3 => norm(at3(mul(hf, -Math.sin(b * D) * Math.cos(a * D)), hl, Math.sin(a * D), hu, Math.cos(b * D) * Math.cos(a * D))), o = root(side * 0.055, back), e = Math.sign(side) || 1;
    return [at3(o, way(side, back), l * 0.05), at3(o, way(side + e * 6, back + 4), l * 0.36), at3(o, way(side + e * 4, back + 2), l * 0.7), at3(o, way(side, back), l)];
  });
}
/** How far she looks away from the eye in a side (degrees; 0 into the eye, + to the left of the picture), and THE SKULL'S OWN TURN: it sits on her brow so that its beak is seen beside her face, never down over it. */
const looks = (s: Sk, R: readonly V3[]): number => Math.atan2(-dot(norm(R[0]), s.face[0]), dot(norm([R[2][0], R[2][1], 0]), s.face[0])) / D;
const beside = (r: number): number => (Math.abs(r) >= 90 ? 0 : Math.sign(r) * (90 * (1 - (1 - Math.abs(r) / 90) ** 2) - Math.abs(r)));
function head(c: Clay, M: Record<string, number>, s: Sk, R: readonly V3[]): void {
  const [hf, hl, hu] = s.face, H = (f: number, l: number, u: number): V3 => at3(s.head, hf, f, hl, l, hu, u);
  const E = (f: number, l: number, v: number): V3 => at3(s.head, hf, f + 0.4, hl, l, hu, v), face = (v: number, a: number, b: number, w: number, o: number): V3[] => Array.from({ length: 16 }, (_, j) => { const t = (j / 16) * Math.PI * 2, co = Math.cos(t); return E(o + co * (co > 0 ? a : b), Math.sin(t) * w, v); });
  // (where her face is laid by hand the head under it is only the dark round it)
  const skin = faced(s, R).length ? M.night : M.face;
  c.skin('face', skin, [face(-7.6, 1.5, 0.6, 1.5, 2.4), face(-6.4, 2.6, 0.8, 2.6, 1.9), face(-4.6, 3.3, 2.6, 3.7, 1.3), face(-2.4, 4.2, 3.6, 4.6, 0.7), face(-0.4, 4.6, 4.2, 5.0, 0.4), face(2.0, 4.5, 5, 5.1, 0.2), face(4.8, 4.1, 4.8, 4.4, -0.2), face(6.6, 2, 3, 2.4, -0.6)], { closed: true });
  // (lying or turned over: her eyes are shut, two dark lines)
  if (skin === M.face) for (const e of [1, -1]) c.folds('brow', M.dark, [[E(4.9, e * 0.8, 2.3), E(4.4, e * 2.6, 2.4), E(2.9, e * 4.3, 2.8)], [E(5.0, e * 0.8, 0.9), E(4.5, e * 2.6, 0.8), E(3.0, e * 4.3, 1.4)]], { steps: 4, tag: 0 });
  c.tube('nose', skin, [E(4.5, 0, 1.3), E(5.8, 0, -0.8), E(6.5, 0, -2.2)], [0.5, 0.7, 0.8], { n: 6, steps: 4 });
  c.skin('hair', M.hair, ([[-9, 4.2, 1.2, 3.6, -4.6], [-5, 5.3, 1.8, 3.8, -3.6], [-1.6, 5.9, 2.2, 4.4, -2.6], [1.8, 6.0, 2.8, 5.2, -1.6], [4.4, 5.6, 4.2, 5.6, -0.8], [7, 4, 4.0, 4.8, -0.6], [8.4, 1.4, 1.8, 1.8, -1]] as const).map(([u, w, a, b, f]) => Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * Math.PI * 2, co = Math.cos(t); return H(f + co * (co > 0 ? a : b), Math.sin(t) * w, u); })), { closed: true });
  // THE SKULL OF THE RAVEN: low and broad over her brow, its beak long and hooked down beside her face, an eye hole on each side
  const r = looks(s, R), t0 = beside(r), bf = turn(hf, hu, -t0), bl = turn(hl, hu, -t0), B = (f: number, l: number, u: number): V3 => at3(s.head, bf, f, bl, l, hu, u - 1.8), k = sm((Math.abs(r) - 4) / 26), low = (x: number): number => mixn(0.35, 1, k) * x;
  const dome = ([[-6.6, 4.6, 2.6, 2.2], [-5.2, 7.0, 4.7, 3.6], [-1.6, 8.6, 5.7, 4.5], [2.4, 9.0, 5.6, 4.5], [5.8, 8.3, 4.6, 4.1], [8.6, 6.7, 3.3, 3.5], [10.7, 4.3, 2.3, 2.8], [12.0, 1.4, 1.5, 2.0], [12.5, -1.4, 0.8, 1.1], [12.3, -3.2, 0.15, 0.2]] as const).map(([f, v0, w, h], i, all) => {
    const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)], t = norm([b[0] - a[0], 0, b[1] - a[1]]), nx = -t[2], nz = t[0], v = i > 4 ? 8.3 - low(8.3 - v0) : v0;
    return Array.from({ length: 18 }, (_, j) => { const q = (j / 18) * Math.PI * 2, top = Math.cos(q) * (i > 0 && i < 5 && Math.cos(q) < 0 ? 0.4 : 1); return B(f + nx * top * h, Math.sin(q) * w, v + nz * top * h); });
  });
  c.skin('helm', M.helm, dome, { closed: true });
  for (const e of [1, -1]) c.lump('helm', M.helm, B(3.4, e * 4.6, 10.9), bf, 1.8, hu, 1.6, mul(bl, e), 1.7, { n: 8, up: 4, tag: 9 });
  // the feathers swept back off it, from her brow's sides up and round behind: two rows, the inner ones shorter
  ([[74, 0.3, 13], [50, 0.5, 17], [26, 0.62, 19], [2, 0.7, 19], [-22, 0.72, 15], [-46, 0.6, 11]] as const).forEach(([up, out, long], i) => { for (const e of [1, -1]) {
    const d = norm(at3(mul(hf, -Math.cos(up * D)), hl, e * out, hu, Math.sin(up * D))), r0 = H(-1.6 - 0.5 * i, e * (1.8 + 2.8 * Math.sin(((i + 1) / 7) * Math.PI)), 8.0 - i * 2.3);
    feather(c, `plume${e > 0 ? 'L' : 'R'}${i}`, M.plume, [r0, at3(r0, d, long * 0.5, hu, 1.0), at3(r0, d, long)], norm(at3(mul(hl, e), hu, 0.4)), 3.0, { steps: 8, face: 0.9 });
  } });
  const bones = crestAt(s);
  CREST.forEach(([, , , r1], i) => c.tube(`crest${i}`, M.bone, bones[i], [r1 * 1.35, r1 * 1.15, r1 * 0.85, 0.1], { n: 7, steps: 20, bump: (t) => (Math.abs(t - 0.44) < 0.04 ? 0.5 : 0) }));
}
/** HER BODICE AND MANTLE: three short rows of feathers close round her, each over the next, from her collar to a point under her waist; her shoulders are free of it, the arms come bare out of it. Round her neck a standing collar, black
 * behind the pale face and closed under the chin. */
function mantle(c: Clay, M: Record<string, number>, s: Sk): void {
  const [f, l, u] = s.trunk, rows = [[6, 53.4, 5.0, 5.6, 10.5, 4.2, 0.02], [6, 58.2, 5.7, 6.8, 11, 4.6, 0.05], [6, 63.2, 5.2, 7.8, 10.5, 4.8, 0.2]] as const;
  rows.forEach(([n, z, a, w, long0, wide, out], r) => { for (let i = 0; i < n; i++) {
    const g = ((i + (r % 2) * 0.5) / n) * 2 * Math.PI, co = Math.cos(g), si = Math.sin(g), up = z - 64.4, c0 = at3(up < -7 ? lerp3(s.chest, s.waist, clamp((-7 - up) / 7.8)) : at3(s.neck, u, up), f, co * a, l, si * w), d = norm(at3(mul(f, co), l, si)), way = norm(at3(at3(mul(u, -1), d, out), l, -si * 0.12)), long = long0 * (r === 2 ? 1 - 0.45 * Math.abs(si) ** 3 : 1) * (r ? 1 : 0.8 + 0.35 * Math.max(0, co));
    feather(c, `cape${r}${i}`, M.vane, [at3(c0, d, 0.4), at3(at3(c0, d, 1.2), way, long * 0.5), at3(at3(c0, d, 0.9), way, long)], d, wide, { steps: 6, fold: 0.16, face: 0.3, short: true });
  } });
  // (over her left shoulder, whose arm hangs under the cloak, three more; where that arm is out they lie back on her)
  const out = armOut(s); for (let i = 0; i < 4; i++) { const g = (14 + i * 40 + 58 * out) * D, d = norm(at3(mul(f, Math.cos(g)), l, Math.sin(g))), o = at3(at3(at3(s.neck, u, 0.4), d, 3.5), l, 1.2), far = 1 - 0.45 * out; feather(c, `cape3${i}`, M.vane, [o, at3(at3(o, d, 5.8 * far), u, -1.6), at3(at3(o, d, 9.5 * far), u, i ? -10 : -13)], norm(add(d, u)), 4.4, { steps: 6, fold: 0.16, face: 0.3, short: true }); }
  for (let i = 0; i < 15; i++) {
    const k = (i - 7) / 7, g = (180 + k * 168) * D, d = at3(mul(f, Math.cos(g)), l, Math.sin(g) * 1.25), low = sm((Math.abs(k) - 0.55) / 0.35), o = at3(at3(s.neck, d, 3.6 + 1.2 * low), u, -2.5 - 3.2 * low), long = 13 - Math.abs(k) ** 1.5 * 8.5;
    feather(c, `collar${i}`, M.collar, [o, at3(at3(o, u, long * 0.5), d, 2.0), at3(at3(o, u, long), d, 3.0 + Math.abs(k) * 1.5)], mul(d, -1), 3.1, { steps: 6, face: 0, shingle: 0 });
  }
}
export function scythe(c: Clay, M: Record<string, number>, s: Scythe): void {
  // THE SHAFT: a little bowed, a steel foot, a wrap of dark leather where her hands go
  const bow = at3(lerp3(s.butt, s.joint, 0.5), s.side, -1.1), on = (t: number): V3 => at3(lerp3(s.butt, s.joint, t), s.side, -1.1 * 4 * t * (1 - t));
  c.tube('shaft', M.shaft, [s.butt, bow, s.joint], [1.05, 1.3, 1.45], { n: 8, steps: 30 });
  c.lump('joint', M.steel, at3(s.butt, s.way, -0.4), s.way, 2.3, s.side, 1.7, s.flat, 1.7, { n: 8, up: 5, tag: 30 });
  for (const t of [0.86, 0.9]) c.tube('joint', M.steel, [on(t - 0.008), on(t + 0.008)], [1.95, 1.95], { n: 8, steps: 2, tag: 2 });
  // THE WING: a slim crescent, from a narrow root over its broadest third out to a needle's point. Its inner side is the ground edge, one clean bright line; then the flat; its back is five great feathers of steel, darker, each ending in a notch with a pale tip
  const S = 48, arc = even(s.blade, S), n = s.flat, F = 5, broad = [1.5, 3.4, 4.6, 4.9, 4.2, 3.0, 1.6, 0.05], inner = at3(at3(s.joint, s.way, mixn(14, -40, s.fold)), s.side, mixn(62, 26, s.fold));
  const rows = arc.map((p, i) => { const t = i / S, g = norm(sub(arc[Math.min(S, i + 2)], arc[Math.max(0, i - 1)])); let o = norm(cross(n, g)); if (dot(o, sub(p, inner)) < 0) o = mul(o, -1); const x = clamp((t - 0.05) / 0.79) * F, v = x - Math.floor(x), last = t >= 0.84 || t < 0.05; return { p, o, w: read(broad, t), tooth: last ? 0 : 0.36 * v ** 1.4 * (1 - 0.1 * Math.floor(x)) }; });
  // (its back is thick at the root and thins to nothing at the point: seen from straight before her, where one looks along it, it is still a blade that comes at one, not a stick)
  const along = 1 - clamp(Math.abs(dot(n, eyeward)) / 0.4), thick = (t: number): number => mixn(1.25 * (1 - t) ** 0.7 + 0.1, 1.65 * (1 - t) ** 1.1 + 0.15, along);
  const line = (k: number, h: number, teeth = 0): V3[] => rows.map((r, i) => at3(r.p, r.o, (k + teeth * r.tooth) * r.w, n, h * thick(i / S)));
  for (const e of [1, -1]) {
    const back = [line(1, 0, 1), line(0.9, 1.1 * e, 0.6), line(0.3, 1.6 * e)], flat = [line(0.3, 1.6 * e), line(-0.45, 1.1 * e)], edge = [line(-0.45, 1.1 * e), line(-1, 0)];
    for (const [name, l, tag] of [['steel', back, 10], ['flat', flat, 2], ['edge', edge, 3]] as const) c.folds(name, M.steel, e > 0 ? l : [...l].reverse(), { steps: S, tag: tag + (e > 0 ? 0 : 20) + (along > 0.45 ? 50 : 0) });
  }
  // (a real neck: the blade's root let into a collar on the shaft)
  c.tube('joint', M.steel, [at3(s.joint, s.way, -3.4), at3(s.joint, s.way, 1.6)], [2.0, 2.7], { n: 8, steps: 4, tag: 30 });
  c.lump('joint', M.steel, at3(s.joint, s.way, 1.2), s.way, 2.6, norm(cross(n, s.way)), 2.7, n, 2.0, { n: 8, up: 5, tag: 30 });
}
/** The two edges of her blade from its root to its point: its back (the outer one) and the ground edge (the hollow's), for what it leaves in the air (raven_stroke.ts). */
export function bladeEdges(s: Scythe, S = 24): { out: V3[]; hollow: V3[] } {
  const arc = even(s.blade, S), broad = [1.5, 3.4, 4.6, 4.9, 4.2, 3.0, 1.6, 0.05], inner = at3(at3(s.joint, s.way, mixn(14, -40, s.fold)), s.side, mixn(62, 26, s.fold)), out: V3[] = [], hollow: V3[] = [];
  arc.forEach((p, i) => { const g = norm(sub(arc[Math.min(S, i + 1)], arc[Math.max(0, i - 1)])); let o = norm(cross(s.flat, g)); if (dot(o, sub(p, inner)) < 0) o = mul(o, -1); const w = read(broad, i / S); out.push(at3(p, o, w)); hollow.push(at3(p, o, -w)); });
  return { out, hollow };
}
void heading;
