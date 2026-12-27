// THE GUNSLINGER DRAWN LARGE (26 December 2026; “they just need to be the most exciting thing in the game”): the same man, a drawling outlaw sage, on bones of his
// own (art/first/gunslinger_bones.ts), built piece by piece and painted by art/first/gunslinger_paint.ts. NOTHING OF HIS OLD PICTURE IS IN IT; what is kept is
// what he wears: the dusk-blue coat with the light in its hem, the hat, the white mustache, the great scarf, two bone wands held like pistols, and the
// cylinder of six burning chambers over his head.
//   HIS SHAPE: one long line. The weight behind on a bent leg, the other leg and one arm long before him, the back leaned away, two long tails and one end of the scarf in the wind.
//   HIS COLOURS: dusk blue leads, sand is second (the scarf, and the coat's lining: it flashes when he turns); bone nearly white; cyan only where he is loaded.
// Lengths are the skeleton's: x the way he faces, y to his left, z up; an upright length of 1 is one dot.
import { Form, add, at3, bump, camera, clamp, cross, dot, len, lerp3, mean, mul, norm, paint, rgb, ring, sq, step, sub, tones } from './gunslinger_paint';
import type { Cam, Look, Painted, Stuff, V3 } from './gunslinger_paint';
import { GF_BODY as B, GF_CANVAS, GF_SPIN, GF_WAND, wandsOf } from './gunslinger_bones';
import type { GfSide, Wand } from './gunslinger_bones';
import { SCARF_AT, TAILS, beltOf, hangTails, onBelt, tailsNow } from './gunslinger_hang';
import { FRIEND_RIM } from '../hero3_knight';
import type { Bones, Skeleton } from '../skeleton';

// --- WHAT HE IS MADE OF: five tones each, a good step apart, darkest first ----------------------------------------------------------------------
const COAT = tones('#17123f', '#28307e', '#3d5cc2', '#6592ee', '#b4d4ff');
const SAND = tones('#3a1f40', '#7a4748', '#bf8450', '#f0c47c', '#fff0c0');
const VEST = tones('#0f0b28', '#1c1840', '#302c5a', '#4c4a7c', '#7274a4');
const TROUSER = tones('#120e2c', '#211e46', '#38365f', '#585a82', '#8488aa');
const BOOT = tones('#190e20', '#36202e', '#5e3a3a', '#8e5c48', '#c8946a');
const FELT = tones('#170f24', '#2f2136', '#523b48', '#836458', '#bc9878');
const SKIN = tones('#3c1c3c', '#78404c', '#b87258', '#e8a87c', '#ffdcae');
const WHITE = tones('#4a4674', '#7e80aa', '#b8bcd4', '#eceef4', '#ffffff');
const BONE = tones('#4e3c5c', '#8f7a80', '#cbb79e', '#f4e8cc', '#ffffff');
const CYAN = tones('#0b4a68', '#1295b2', '#22d0e0', '#7af0f0', '#d8fffa', '#ffffff');
const DARK = tones('#0c0a22', '#120f2e');

const clothShade = (d: Look): number => {
  const lit = 1.35 + 2.1 * d.nl, dark = 1.0 + 0.6 * clamp(d.ny) + 0.5 * clamp(-d.nx) + 0.15 * d.nz;
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.8 * d.occ;
};
const boneShade = (d: Look): number => {
  const lit = 1.6 + 2.5 * d.nl, dark = 1.35 + 0.7 * clamp(d.ny) + 0.3 * d.nz;
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.4 * d.occ;
};
const skinShade = (d: Look): number => {
  const lit = 1.7 + 1.9 * d.nl, dark = 1.35 + 0.7 * clamp(-d.nx) + 0.4 * d.nz;
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.5 * d.occ;
};
const coat: Stuff = { tones: COAT, shade: clothShade, rim: 0.6, under: 0.8, whole: 5, takes: 0.3 };
const lining: Stuff = { tones: SAND, shade: (d) => clothShade(d) - 0.1, rim: 0.3, under: 0.6, whole: 5, takes: 0.2 };
/** The coat's lining where it is turned out to the light. */
const facing: Stuff = { tones: SAND, shade: (d) => clothShade(d) + 0.15, rim: 0.5, under: 0.7, whole: 5, least: 1, takes: 0.2 };
const sand: Stuff = { tones: SAND, shade: clothShade, rim: 0.6, under: 0.9, whole: 5, least: 1, takes: 0.3 };
const vest: Stuff = { tones: VEST, shade: clothShade, rim: 0.3, under: 0.7, whole: 5, takes: 0.3 };
const trouser: Stuff = { tones: TROUSER, shade: clothShade, rim: 0.4, under: 0.6, whole: 5, takes: 0.3 };
const leather: Stuff = { tones: BOOT, shade: (d) => clothShade(d) + (d.sun > 0.5 ? 0.9 * step(0.8, 0.95, d.nl) : 0), rim: 0.6, under: 0.8, whole: 4, takes: 0.3 };
const felt: Stuff = { tones: FELT, shade: (d) => clothShade(d) + 0.1, rim: 0.8, under: 0.8, whole: 5, takes: 0.4 };
const feltIn: Stuff = { tones: FELT, shade: (d) => 0.2 + 0.9 * clamp(-d.nx) + (d.sun > 0.5 ? 0.6 : 0), rim: 0, under: 0.4, whole: 4, takes: 0.3 };
const skin: Stuff = { tones: SKIN, shade: skinShade, rim: 0.4, under: 0.8, whole: 3, least: 1, takes: 0.4 };
const white: Stuff = { tones: WHITE, shade: (d) => 1.0 + (d.sun > 0.4 ? 1.1 + 1.6 * d.nl : 0.9 * clamp(-d.nx) + 0.4) - 0.5 * d.occ, rim: 0.7, under: 0.7, whole: 3, bold: 1.3, takes: 0.4 };
const bone: Stuff = { tones: BONE, shade: boneShade, rim: 0.8, under: 0.4, whole: 4, bold: 1.35, takes: 0.7 };
const burning: Stuff = { tones: CYAN, shade: (d) => 2 + 3 * d.u, glows: true, bold: 1.6 };
const hem: Stuff = { tones: CYAN, shade: (d) => 1.4 + 1.6 * clamp(-d.nx * 0.6 + d.ny * 0.6 + 0.4), glows: true, bold: 1.5 };
const gloom: Stuff = { tones: DARK, shade: () => 0.4, under: 0, whole: 2, takes: 0 };

const D = Math.PI / 180;
export type Hanging = readonly (readonly (readonly V3[])[])[];
export interface GfAround {
  /** His two tails and his scarf's free end, as they hang at that moment (art/first/gunslinger_hang.ts); if not given, hung in a light wind. */
  hang?: Hanging;
  /** How bright each wand's mouth burns (right, left): 1 as he stands; 0 dark. */
  burn?: readonly [number, number];
  /** Laid with him before he is painted (what flies off him, a sweep). */
  with?: (f: Form, cam: Cam) => void;
}
export interface GfFrame { drawn: Painted; cam: Cam; wands: { r: Wand; l: Wand }; /** where the cylinder floats: the middle of it, in his own lengths */ over: V3; form: Form }
export const gfCam = (side: GfSide): Cam => camera(GF_SPIN[side], GF_CANVAS.ax, GF_CANVAS.ay, GF_CANVAS.w, GF_CANVAS.h);

/** His cloth hung and let settle in a light wind. */
export function settled(s: Skeleton, wind: V3 = [-58, 40, 0], secs = 1.6): V3[][][] {
  const hung = hangTails(s), DT = 1 / 240;
  for (let i = 0; i < secs * 240; i++) { const g = 1 + 0.3 * Math.sin(i * 0.03), now = tailsNow(s, mul(wind, g)); hung.forEach((h, n) => h.step(now[n], DT)); }
  return hung.map((h) => h.rows());
}

/** HIM, at a pose, from one of his eight sides. */
export function paintGunslinger(s: Skeleton, q: Bones, side: GfSide, around: GfAround = {}, rim: string | null = FRIEND_RIM): GfFrame {
  const cam = gfCam(side), f = buildGunslinger(s, q, cam, around), wands = wandsOf(s, q);
  const drawn = paint(f, cam, { rim, form: { c: s.ribs, r: 46, k: 0.3 }, depth: { c: s.pelvis, r: 20, k: 0.45 } });
  return { drawn, cam, wands, over: add(s.head, [0, 0, 27]), form: f };
}

export function buildGunslinger(s: Skeleton, q: Bones, cam: Cam, around: GfAround = {}): Form {
  const f = new Form(), [cf, cl, cu] = s.upper, [hf, hl, hu] = s.hips;
  const w = beltOf(s), hang = around.hang ?? settled(s);
  legs(f, s);
  // --- THE TRUNK: a dark vest, the coat over it open in a long V, its broad lapels
  const breast = add(s.ribs, mul(s.chest[2], B.chest * 0.45)), gut = lerp3(s.waist, s.ribs, 0.5), N = 32;
  f.begin('hipcloth', trouser, -0.2);
  { const hipMid = lerp3(s.hipL, s.hipR, 0.5);
    f.loft([ring(at3(w.c, hu, 0.5), hf, w.a - 0.9, hl, w.b - 0.9, 18), ring(hipMid, hf, B.pelvisDeep + 0.9, hl, B.pelvisHalf + 0.9, 18), ring(at3(hipMid, hu, -3.6), hf, B.pelvisDeep - 0.4, hl, B.pelvisHalf + 0.2, 18)], { cap: [false, true] }); }
  f.begin('vest', vest);
  f.loft([
    ring(at3(s.neck, cu, -1), cf, B.ribDeep * 0.9, cl, B.shoulderHalf * 0.6, N),
    ring(at3(breast, s.chest[2], 1.5), s.chest[0], B.ribDeep + 1.4, s.chest[1], B.ribHalf + 0.6, N, { square: 2.3 }),
    ring(gut, s.belly[0], B.waistDeep + 1.6, s.belly[1], B.waistHalf + 1.4, N),
    ring(at3(w.c, hu, 0.6), hf, w.a - 0.7, hl, w.b - 0.7, N),
  ], { cap: [true, false] });
  for (const t of [0.12, 0.42, 0.72]) f.dot('vest', at3(lerp3(at3(gut, s.belly[0], B.waistDeep + 1.7), at3(breast, s.chest[0], B.ribDeep + 1.4), t), cl, 0), { rgb: BONE[3], wide: 1 }, 3);
  // (the coat is a shell from one edge of the V round his back to the other)
  const F = (k: number) => (a: number): number => 1 + k * (bump(a, 70, 24) - 0.7 * bump(a, 104, 16) + 0.9 * bump(a, 140, 26) - 0.5 * bump(a, 180, 18) + bump(a, 222, 26) - 0.7 * bump(a, 258, 16) + bump(a, 292, 24));
  const shell = (c: V3, x: V3, a: number, y: V3, b: number, open: number, k: number, square = 2.2): V3[] => Array.from({ length: 29 }, (_, i) => {
    const deg = open + ((360 - 2 * open) * i) / 28, t = deg * D, co = Math.cos(t), si = Math.sin(t), r = Math.pow(Math.abs(co) ** square + Math.abs(si) ** square, -1 / square) * F(k)(deg);
    return at3(c, x, co * r * a, y, si * r * b);
  });
  const rows = [
    shell(at3(s.neck, cu, 0.8), cf, 4.4, cl, 5.6, 40, 0),
    shell(at3(s.neck, cu, -1.6), cf, B.ribDeep * 0.98, cl, B.shoulderHalf * 0.86, 36, 0, 2.3),
    shell(at3(breast, s.chest[2], 2.2), s.chest[0], B.ribDeep + 2.2, s.chest[1], B.ribHalf + 2, 32, 0.02, 2.3),
    shell(at3(breast, s.chest[2], -2.6), s.chest[0], B.ribDeep + 2.3, s.chest[1], B.ribHalf + 1.6, 26, 0.04),
    shell(gut, s.belly[0], B.waistDeep + 2.5, s.belly[1], B.waistHalf + 2.2, 20, 0.07),
    shell(at3(w.c, hu, 0.4), hf, w.a, hl, w.b, 16, 0.09),
  ];
  f.begin('coat', coat);
  f.loft(rows, { open: true, back: lining });
  // (its lapels, turned back from the V: broad at the breast, gone at the belt)
  for (const L of [true, false]) {
    f.begin(`lapel${L ? 'L' : 'R'}`, coat, 0.55);
    const at = (r: number, k: number): V3 => { const row = rows[r], j = k * 28, i = Math.floor(j), p = i >= 28 ? row[28] : lerp3(row[i], row[i + 1], j - i); return p; };
    const wide = [0.12, 0.17, 0.2, 0.15, 0.09, 0.02], lap = (r: number): V3[] => [0, 0.5, 1].map((e) => { const k = wide[r] * e, p = at(r, L ? k : 1 - k), c = r < 4 ? breast : gut, o = norm(sub(p, at3(c, s.chest[2], dot(sub(p, c), s.chest[2])))); return at3(p, o, e === 0.5 ? 1.5 : 0.8); });
    f.loft([1, 2, 3, 4, 5].map(lap), { open: true, back: coat });
  }
  // --- THE BELT: broad, a square buckle; the second one slung aslant to the holster at his left thigh
  f.begin('belt', leather, 0.2);
  f.loft([[2.0, 0.1], [1.6, 0.9], [-1.6, 0.9], [-2.0, 0.1]].map(([z, o]) => ring(at3(w.c, hu, z), hf, w.a + o, hl, w.b + o, 28)), { ringed: true });
  f.begin('buckle', bone);
  { const c = onBelt(w, 0, 1.3), x = hl, y = hu; f.loft([[1.0, 0], [0.8, 0.7]].map(([k, o]) => [[-2.6, -2], [2.6, -2], [2.6, 2], [-2.6, 2]].map(([a, b]) => at3(c, x, a * k, y, b * k, hf, o))), { cap: [false, true], hard: true }); }
  sling(f, s, w);
  // --- the tails
  [1, 2, 0, 3].forEach((n) => tail(f, hang[n], n));
  arms(f, s);
  scarf(f, s, hang[SCARF_AT]);
  head(f, s);
  if (!q.stow) { const { l, r } = wandsOf(s, q); wand(f, 'R', r, around.burn?.[0] ?? 1); wand(f, 'L', l, around.burn?.[1] ?? 1); fist(f, 'R', r, s); fist(f, 'L', l, s); } else for (const S of ['L', 'R'] as const) easy(f, S, s);
  void mean; void len; void cam; void rgb; void clamp;
  around.with?.(f, cam);
  return f;
}

/** HIS LEGS: dark trousers, tall boots that rise to a point before the knee, a heel one hears. */
function legs(f: Form, s: Skeleton): void {
  const [lH, lK, lA] = B.legR, hl = s.hips[1];
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), bent = sub(knee, lerp3(hip, ankle, 0.5));
    const tf = sq(add(mul(foot, 0.4), mul(sq(bent, td, foot), len(bent) > 1 ? 1 : 0)), td, foot), ts = cross(td, tf), sf = sq(foot, sd), ss = cross(sd, sf);
    const fold = (k: number) => (a: number): number => 1 + k * (bump(a, 20, 26) - 0.8 * bump(a, 62, 20) + 0.8 * bump(a, 300, 26) - 0.6 * bump(a, 340, 14));
    f.begin(`thigh${S}`, trouser);
    f.loft([[-0.04, lH + 0.7, 0], [0.3, lH + 0.8, 0.03], [0.62, lK + 1.3, 0.05], [0.9, lK + 0.8, 0.08], [1.04, lK + 0.6, 0]].map(([t, r, k]) => ring(lerp3(hip, knee, t), tf, r + (t === 0.3 ? 0.5 : 0), ts, r, 16, { f: fold(k) })), { cap: [true, true] });
    f.begin(`shin${S}`, trouser);
    f.loft([ring(lerp3(knee, ankle, -0.1), sf, lK + 0.5, ss, lK + 0.4, 14), ring(lerp3(knee, ankle, 0.12), sf, lK + 0.8, ss, lK + 0.6, 14), ring(lerp3(knee, ankle, 0.3), sf, lK + 0.4, ss, lK + 0.5, 14)], { cap: [true, true] });
    // the boot's shaft: higher before than behind
    f.begin(`boot${S}`, leather);
    const bt = (t: number, a: number, b: number, w: number, rise = 0): V3[] => ring(lerp3(knee, ankle, t), sf, a, ss, w, 18, { back: b }).map((p, i) => at3(p, sd, -rise * (0.5 + 0.5 * Math.cos((i / 18) * Math.PI * 2)) + rise * 0.25));
    f.loft([bt(0.22, lK + 0.6, lK + 0.6, lK + 0.6, 4), bt(0.215, lK + 1.7, lK + 1.5, lK + 1.6, 4), bt(0.27, lK + 1.6, lK + 1.4, lK + 1.5, 4), bt(0.5, lK + 0.8, lK + 1.3, lK + 0.9), bt(0.76, lA + 0.8, lA + 0.9, lA + 0.7), bt(0.94, lA + 0.9, lA + 0.6, lA + 0.6), bt(1.06, lA + 0.9, lA + 0.5, lA + 0.5)], { cap: [true, true] });
    // the foot: heel, instep, a long narrow toe turned up a little; flat on the floor
    const fu0 = sq([0, 0, 1], foot, [0, 0, 1]), fs = cross(fu0, foot), L = len(sub(toe, heel)), sole = add(heel, mul(fu0, -clamp(heel[2], 0, 1)));
    const row = (x: number, w: number, lo: number, hi: number): V3[] => [[-0.9, 0], [-1, 0.35], [-0.6, 0.86], [0, 1], [0.6, 0.86], [1, 0.35], [0.9, 0]].map(([l, z]) => { const p = at3(sole, foot, x, fs, l * w, fu0, lo + z * (hi - lo)); return p[2] < 0.02 ? [p[0], p[1], 0.02] as V3 : p; });
    f.begin(`heel${S}`, leather, -0.7);
    f.loft([row(-1.7, 1.7, 0, 1.8), row(1.4, 1.8, 0, 1.8)], { cap: [true, true] });
    f.begin(`foot${S}`, leather);
    f.loft([row(-2.1, 1.7, 1.5, 4.2), row(-0.6, 2.5, 1.5, 6), row(L * 0.36, 2.6, 1.1, 6.3), row(L * 0.62, 2.7, 0.3, 4.6), row(L * 0.92, 2.6, 0, 3.3), row(L + 2.2, 1.6, 0.2, 2.5), row(L + 4.4, 0.5, 0.9, 1.9)], { cap: [true, true] });
  }
  void hl;
}

/** The second belt, slung from his right hip to the holster at his left thigh, and the holster at his right: both open, a wand's length deep. */
function sling(f: Form, s: Skeleton, w: ReturnType<typeof beltOf>): void {
  f.begin('sling', leather);
  const N = 28, path = (z: number, o: number): V3[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * 360; return onBelt(w, a, 1.1 + o + 1.0 * bump(a, 90, 90), -2.6 - 3.4 * bump(a, 95, 130) + z); });
  f.loft([path(1.2, 0), path(1.0, 0.7), path(-1.0, 0.7), path(-1.2, 0)], { ringed: true });
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', o = left ? 1 : -1, hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, td = norm(sub(knee, hip)), side = sq(mul(s.hips[1], o), td), fw = cross(side, td);
    const c = at3(lerp3(hip, knee, 0.08), side, B.legR[0] + 1.9), F2 = mul(fw, dot(fw, s.hips[0]) < 0 ? -1 : 1);
    f.begin(`holster${S}`, leather, 0.2);
    f.loft([[0, 2.7, 1.5], [1.2, 2.9, 1.7], [6, 2.4, 1.5], [11.5, 1.7, 1.2], [13, 0.9, 0.7]].map(([d, a, b]) => ring(at3(c, td, d, F2, 0.6), F2, a, side, b, 12)), { cap: [true, true] });
  }
}

/** A part of the coat's skirt: two great folds, its foot cut to a point; the light runs along its hem. Those over his hips have their front corner turned back: the sand-coloured lining. */
function tail(f: Form, rows: readonly (readonly V3[])[], n: number): void {
  const R = rows.length, C = rows[0].length, M = 19, hip = n === 0 || n === 3, left = n < 2, back = (e: number): number => (left ? e : 1 - e), turn = TAILS[n].turned;
  const at = (i: number, k: number): V3 => {
    const r = Math.min(R - 1.0001, i), a = Math.floor(r), j = Math.min(C - 1.0001, Math.max(0, k) * (C - 1)), b = Math.floor(j);
    return lerp3(lerp3(rows[a][b], rows[a][b + 1], j - b), lerp3(rows[a + 1][b], rows[a + 1][b + 1], j - b), r - a);
  };
  // (`e`: across it, from its edge toward his front, 0, to the one toward his back, 1. How long it is there)
  const long = (e: number): number => (hip ? 0.72 + 0.28 * step(0.05, 0.85, e) - 0.06 * step(0.86, 1, e) : 0.86 + 0.14 * step(0, 0.62, e) - 0.16 * step(0.66, 1, e));
  const pleat = (e: number): number => Math.cos(e * Math.PI * 2 * (hip ? 1.4 : 1.6) - 0.9);
  const lay = (i: number, e: number, out = 0): V3 => {
    const k = back(e), t = i * long(e), p = at(t, k), x = sub(at(t, Math.min(1, k + 0.08)), at(t, Math.max(0, k - 0.08))), y = sub(at(Math.min(R - 1, t + 0.6), k), at(Math.max(0, t - 0.6), k));
    return at3(p, norm(cross(x, y)), (0.35 - pleat(e)) * -1.5 * step(0, 0.7, i / (R - 1)) - out);
  };
  // (where its front edge is folded, at each row: nothing at the belt, more and more toward its foot)
  const edgeAt = (i: number): number => turn * step(0.02, 0.9, i / (R - 1));
  const grid = Array.from({ length: R }, (_, i) => Array.from({ length: M }, (__, m) => lay(i, edgeAt(i) + (1 - edgeAt(i)) * (left ? m / (M - 1) : 1 - m / (M - 1)))));
  f.begin(`tail${n}`, coat);
  f.loft(grid, { open: true, back: lining });
  f.begin(`hem${n}`, hem);
  const last = grid[R - 1], prev = grid[R - 2];
  f.loft([last.map((p, m) => lerp3(p, prev[m], 0.6)), last.map((p, m) => add(p, mul(norm(sub(p, prev[m])), 0.3)))], { open: true });
  if (!turn) return;
  f.begin(`turned${n}`, facing);
  const K = 8;
  f.loft(Array.from({ length: R - 1 }, (_, i0) => { const i = i0 + 1, e = edgeAt(i); return Array.from({ length: K + 1 }, (__, m) => lay(i * (1 - 0.16 * (m / K)), e + e * 0.85 * (m / K), 1.1 * Math.min(1, m) + 0.3)); }), { open: true, back: facing });
}

/** HIS ARMS: sleeves with a fold at the elbow, broad cuffs turned back. */
function arms(f: Form, s: Skeleton): void {
  const [aS, aE, aW] = B.armR, cu = s.upper[2];
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, ha = left ? s.handL : s.handR, ud = norm(sub(el, sh)), fd = norm(sub(ha, el));
    const bow = sub(el, lerp3(sh, ha, 0.5)), uf = sq(len(bow) > 0.8 ? bow : cu, ud, cu), us = cross(ud, uf), ff = sq(len(bow) > 0.8 ? bow : cu, fd, cu), fs = cross(fd, ff);
    f.begin(`sleeve${S}`, coat);
    f.loft([
      ring(at3(sh, ud, -2.6), uf, aS * 0.7, us, aS * 0.8, 14), ring(at3(sh, ud, -1.2), uf, aS + 0.9, us, aS + 1.0, 14), ring(at3(sh, ud, 1.6), uf, aS + 1.3, us, aS + 1.4, 14),
      ring(lerp3(sh, el, 0.45), uf, aS + 0.7, us, aS + 0.8, 14), ring(lerp3(sh, el, 0.8), uf, aE + 0.7, us, aE + 1.1, 14, { f: (a) => 1 + 0.12 * bump(a, 180, 60) }), ring(el, norm(add(uf, ff)), aE + 1.3, norm(add(us, fs)), aE + 1.1, 14),
      ring(lerp3(el, ha, 0.2), ff, aE + 0.9, fs, aE + 1.2, 14, { f: (a) => 1 + 0.12 * bump(a, 180, 60) }), ring(lerp3(el, ha, 0.5), ff, aE + 0.6, fs, aE + 0.7, 14), ring(lerp3(el, ha, 0.7), ff, aW + 0.8, fs, aW + 0.8, 14),
    ], { cap: [true, true] });
    f.begin(`cuff${S}`, coat, 0.6);
    f.loft([ring(lerp3(el, ha, 0.55), ff, aE + 1.0, fs, aE + 1.0, 14), ring(lerp3(el, ha, 0.56), ff, aE + 1.9, fs, aE + 1.9, 14), ring(lerp3(el, ha, 0.79), ff, aW + 1.7, fs, aW + 1.7, 14), ring(lerp3(el, ha, 0.8), ff, aW + 0.6, fs, aW + 0.6, 14)], { ringed: true, cap: [true, true] });
    f.begin(`wrist${S}`, skin);
    f.tube([lerp3(el, ha, 0.72), lerp3(el, ha, 0.98)], [aW * 0.85, aW * 0.95], cu, 9);
  }
}

/** THE GREAT SCARF, worn: laid twice round his neck, sagging before his breast in a fold, one end free in the wind. */
function scarf(f: Form, s: Skeleton, end: readonly (readonly V3[])[] | undefined): void {
  const [cf, cl, cu] = s.upper, N = 24;
  const wrap = (name: string, a: number, b: number, up: number, sag: number, r: number, tall: number, tilt: number, lump: number): void => {
    f.begin(name, sand);
    const mid = Array.from({ length: N }, (_, i) => { const t = (i / N) * Math.PI * 2, g = (i / N) * 360; return at3(at3(s.neck, cf, Math.cos(t) * a + 0.6, cl, Math.sin(t) * b), cu, up - sag * bump(g, 0, 95) + tilt * Math.sin(t)); });
    f.loft(Array.from({ length: N + 1 }, (_, i) => {
      const k = i % N, t = (k / N) * Math.PI * 2, out = norm(add(mul(cf, Math.cos(t)), mul(cl, Math.sin(t)))), g = (k / N) * 360, m = 1 + lump * (bump(g, 30, 34) + bump(g, 150, 40) + bump(g, 270, 40) - 0.6 * bump(g, 330, 26) - 0.6 * bump(g, 210, 26) - 0.6 * bump(g, 88, 26));
      return ring(mid[k], out, r * m, cu, tall * m, 10);
    }));
  };
  // (the fold before his breast: a kerchief's corner, its folds running to one shoulder)
  f.begin('drape', sand);
  {
    const J = 13, I = 7, rows = Array.from({ length: I }, (_, i) => Array.from({ length: J }, (__, j) => {
      const u = i / (I - 1), v = j / (J - 1), a = (-78 + 156 * v) * D, k = 1 - u, c = 0.12;
      const top = at3(at3(s.neck, cf, Math.cos(a) * 6.6 + 0.6, cl, Math.sin(a) * 7.4), cu, -1.6 - 1.2 * Math.cos(a));
      const point = at3(at3(s.neck, cf, B.ribDeep + 3.0, cl, 1.4), cu, -11.4);
      const belly = Math.sin(u * Math.PI) * 1.8 + 0.7 * Math.sin(v * Math.PI * 4 + u * 2) * u * k * 3;
      const p = lerp3(top, point, u ** 0.9 * (1 - c * Math.abs(v - 0.5)));
      return at3(p, cf, belly * Math.cos(a), cl, belly * Math.sin(a) * 0.6);
    }));
    f.loft(rows, { open: true });
  }
  wrap('wrapLow', 6.0, 7.0, -0.6, 2.9, 2.3, 2.6, 0.7, 0.13);
  wrap('wrapHigh', 4.7, 5.1, 1.7, 2.4, 1.9, 2.0, -0.8, 0.14);
  if (!end) return;
  // (the free end: it leaves from a knot behind his left shoulder; two folds along it, its foot torn in two points)
  f.begin('knot', sand);
  const c = mean(...end[0]);
  f.ball(at3(c, cu, 0.2), mul(cf, 2.4), mul(cl, 3.0), mul(cu, 2.2), 6, 10);
  f.begin('free', sand);
  const R = end.length, C = end[0].length, M = 9, at = (i: number, k: number): V3 => { const j = Math.min(C - 1.0001, k * (C - 1)), b = Math.floor(j); return lerp3(end[i][b], end[i][b + 1], j - b); };
  f.loft(Array.from({ length: R + 1 }, (_, i) => Array.from({ length: M }, (__, m) => {
    const k = m / (M - 1), r = Math.min(R - 1, i), x = norm(sub(at(r, 1), at(r, 0))), y = norm(sub(at(Math.min(R - 1, r + 1), k), at(Math.max(0, r - 1), k)));
    const p = at3(at(r, k), cross(x, y), Math.cos(k * Math.PI * 3) * 0.9 * step(0, 0.3, r / (R - 1)));
    return i === R ? add(p, mul(y, 4.6 * Math.abs(Math.cos(k * Math.PI * 1.5)))) : p;
  })), { open: true });
}

/** HIS HEAD: a lean weathered face, a hooked nose, one bright eye out of the shade of the brim, the white mustache; the hat. */
function head(f: Form, s: Skeleton): void {
  const [ff, fl, fu] = s.face, H = s.head, P = (x: number, y: number, z: number): V3 => at3(H, ff, x, fl, y, fu, z);
  f.begin('neck', skin, -0.5);
  f.tube([at3(s.neck, s.upper[2], -1), s.skull], [2.6, 2.4], s.upper[0], 9);
  f.begin('hair', white, -0.5);
  // (his hair: white, to his collar, away from his face)
  f.loft([[3.4, 5.6, 4.7], [0.5, 6.1, 5.1], [-3, 6.0, 5.1], [-6.2, 6.4, 4.7], [-8.6, 6.2, 3.4]].map(([z, b, w], i) => Array.from({ length: 17 }, (_, j) => { const a = (76 + (208 * j) / 16) * D, lock = 1 + 0.09 * Math.cos(j * Math.PI * 0.75) * i * 0.5; return P(Math.cos(a) * b * lock - 0.2, Math.sin(a) * w * lock, z - (i === 4 ? 1.4 * Math.abs(Math.sin(j * 0.8)) : 0)); })), { open: true, back: white });
  f.begin('face', skin);
  const row = (z: number, a: number, b: number, w: number, sq0 = 2.4): V3[] => ring(P(0, 0, z), ff, a, fl, w, 20, { back: b, square: sq0 });
  f.loft([row(-7.6, 3.0, 0, 1.3), row(-7.0, 4.3, 0.8, 2.2), row(-5.4, 4.7, 2.6, 3.0, 2.6), row(-3.2, 4.5, 4, 3.6, 2.5), row(-1.4, 4.7, 4.8, 4.3, 2.4), row(-0.2, 4.7, 5, 4.35, 2.4), row(0.7, 4.1, 5, 4.0), row(1.7, 4.2, 5, 4.0), row(2.5, 5.2, 5, 4.2), row(4.8, 4.8, 4.8, 4.0)], { cap: [true, true] });
  // (the nose: long, a break in its bridge)
  f.begin('nose', skin, 0.35);
  f.loft([[2.4, 4.6, 0.7, 0.9], [0.9, 4.8, 0.8, 1.9], [-0.7, 4.9, 1.1, 3.0], [-2.0, 4.8, 1.4, 3.3], [-2.7, 4.6, 1.0, 1.6]].map(([z, x, w, d]) => [P(x - 0.8, -w, z), P(x + d * 0.7, -w * 0.6, z), P(x + d, 0, z), P(x + d * 0.7, w * 0.6, z), P(x - 0.8, w, z)]), { cap: [true, true] });
  // (the brows: white, heavy, low toward the nose; the eyes under them)
  for (const L of [1, -1]) {
    f.begin(`brow${L}`, white);
    f.tube([P(5.4, 0.9 * L, 1.9), P(5.5, 2.3 * L, 2.6), P(4.4, 4.3 * L, 2.2)], [0.6, 0.85, 0.35], fu, 6);
    f.dot('face', P(4.5, 1.7 * L, 0.6), { rgb: rgb('#1a1030') }, 3);
    f.dot('face', P(4.2, 2.7 * L, 0.6), { rgb: rgb('#fbfdff') }, 3);
  }
  f.line('face', [P(4.7, 1.6, -5.0), P(4.7, -1.6, -5.0)], { tone: 1 }, 2.5);
  // (THE MUSTACHE: two long wings from under the nose, over the corners of his mouth and down past his jaw; his chin between them)
  for (const L of [1, -1]) {
    f.begin(`stache${L}`, white, 0.4);
    f.tube([P(5.4, 0.1 * L, -3.1), P(6.0, 1.4 * L, -3.4), P(5.4, 3.0 * L, -4.3), P(4.7, 3.9 * L, -6.2), P(4.7, 4.2 * L, -8.6), P(5.3, 4.4 * L, -10.6)], [0.8, 1.2, 1.15, 1.0, 0.75, 0.15], ff, 8);
  }
  hat(f, s);
}

/** THE HAT: a high crown pinched at the front, a broad brim rolled at the sides, dipped before him, one bite out of its edge; it sits low over his right eye. */
function hat(f: Form, s: Skeleton): void {
  const [ff, fl, fu] = s.face, tip = 8 * D, tf = 2 * D;
  // (laid over to his right and a little to the front)
  let L2 = norm(add(mul(fl, Math.cos(tip)), mul(fu, Math.sin(tip)))), U2 = norm(cross(ff, L2));
  const F2 = norm(add(mul(ff, Math.cos(tf)), mul(U2, Math.sin(tf) * 0.4)));
  U2 = norm(cross(F2, L2)); L2 = cross(U2, F2);
  const c = at3(s.head, fu, 4.0, ff, -0.8), P = (x: number, y: number, z: number): V3 => at3(c, F2, x, L2, y, U2, z);
  const N = 32, edge0 = (deg: number): number => 1 - 0.13 * bump(deg, 128, 12);
  const brim = (k: number, dz: number): V3[] => Array.from({ length: N }, (_, i) => {
    const deg = (i / N) * 360, t = deg * D, co = Math.cos(t), si = Math.sin(t);
    const a = 5.4 + (co > 0 ? 3.9 : 5.4) * k * (k === 1 ? edge0(deg) : 1), b = 5.0 + 6.8 * k * (k === 1 ? edge0(deg) : 1), roll = Math.abs(si) ** 1.6;
    return P(co * a, si * b * (1 - 0.1 * k * k * roll), 3.6 * k * k * roll - 0.9 * k * (1 - roll) * (co > 0 ? 0.7 : 1) + dz);
  });
  f.begin('brim', felt);
  f.loft([brim(0, 0.9), brim(0.5, 0.75), brim(0.86, 0.6), brim(1, 0.35)], {});
  f.begin('brimUnder', feltIn);
  f.loft([brim(1, 0.3), brim(0.86, -0.1), brim(0.5, -0.1), brim(0, -0.1)], {});
  f.begin('crown', felt);
  const cr = (z: number, a: number, b: number, w: number, pinch: number): V3[] => ring(P(0, 0, z), F2, a, L2, w, 28, { back: b, square: 2.4, f: (g) => 1 - pinch * (bump(g, 38, 34) + bump(g, 322, 34)) });
  f.loft([cr(0.2, 5.7, 5.9, 5.2, 0), cr(2.2, 5.5, 5.7, 5.0, 0), cr(5.6, 5.0, 5.4, 4.6, 0.12), cr(8.4, 4.7, 5.0, 4.0, 0.24), cr(9.3, 4.0, 4.2, 3.2, 0.26)], { cap: [false, false] });
  // (its top falls in along the middle)
  f.begin('crease', felt, -0.6);
  f.loft([cr(9.3, 4.0, 4.2, 3.2, 0.26), cr(8.2, 3.0, 3.0, 1.4, 0.2), cr(7.6, 1.6, 1.8, 0.4, 0)], { cap: [false, true] });
  f.begin('band', coat, 0.2);
  f.loft([cr(0.8, 5.8, 6.0, 5.3, 0), cr(1.0, 6.2, 6.4, 5.7, 0), cr(3.0, 6.0, 6.1, 5.4, 0.02), cr(3.2, 5.5, 5.7, 5.0, 0.02)], { ringed: true });
}

/** A WAND: one long clean bone. A knuckle over the fist, the shaft, the two knobs of its far end with the light between them; a claw for a hammer; the grip wound in leather. */
function wand(f: Form, S: 'L' | 'R', w: Wand, burn: number): void {
  const { over, way, up, left } = w, P = (x: number, y: number, z: number): V3 => at3(over, way, x, left, y, up, z);
  f.begin(`grip${S}`, leather, 0.1);
  f.loft([[0.2, -0.6, 2.0, 1.5], [-2.6, -1.0, 1.8, 1.5], [-5.6, -2.0, 1.7, 1.4], [-8.4, -3.4, 2.1, 1.6]].map(([z, x, a, b]) => ring(P(x, 0, z), way, a, left, b, 10)), { cap: [true, true] });
  f.begin(`butt${S}`, bone);
  f.ball(P(-3.9, 0, -9.3), mul(way, 2.3), mul(left, 1.8), mul(up, 1.5), 5, 9);
  f.begin(`guard${S}`, bone, -0.5);
  f.tube([P(5.0, 0, -1.6), P(5.2, 0, -3.8), P(3.4, 0, -4.7), P(1.6, 0, -4.2)], [0.6, 0.65, 0.65, 0.6], left, 6);
  f.begin(`wand${S}`, bone);
  // (x along it, where its middle lies, half as high, half as wide; `k`: how knuckled its end is)
  f.loft([[-4.6, 0.2, 1.3, 1.1, 0], [-3.8, 0.2, 2.5, 2.1, 0], [-1.4, 0.1, 3.0, 2.5, 0], [3.0, 0, 2.9, 2.4, 0], [5.0, 0.1, 2.3, 2.0, 0], [6.4, 0.3, 1.8, 1.7, 0], [12, 0.45, 1.6, 1.5, 0], [18, 0.4, 1.5, 1.5, 0], [21.4, 0.3, 1.65, 1.75, 0.12], [23.4, 0.2, 2.0, 2.2, 0.2], [GF_WAND.mouth, 0.2, 1.9, 2.1, 0.2]].map(([x, z, a, b, k]) => ring(P(x, 0, z), up, a, left, b, 14, { f: (g) => 1 + k * (Math.abs(Math.sin(g * D)) - 0.35) })), { cap: [true, true] });
  // (a tooth for a sight; two slots cut in the knuckle, the light behind them)
  f.begin(`sight${S}`, bone);
  f.tube([P(21.2, 0, 1.4), P(22.2, 0, 3.4)], [0.9, 0.35], way, 5);
  for (const L of [1, -1]) f.line(`wand${S}`, [P(-0.6, 2.4 * L, 0.4), P(2.6, 2.4 * L, 0.3)], { rgb: burn > 0 ? CYAN[3] : BONE[1] }, 2.2);
  f.begin(`claw${S}`, bone, -0.2);
  f.tube([P(-3.4, 0, 1.4), P(-4.8, 0, 3.2), P(-6.6, 0, 3.9)], [1.2, 0.95, 0.2], left, 6);
  if (burn > 0) {
    f.begin(`light${S}`, burning);
    f.tube([P(GF_WAND.mouth - 0.2, 0, 0.2), P(GF_WAND.mouth + 1.0, 0, 0.2), P(GF_WAND.mouth + 2.4 * burn, 0, 0.2)], [1.7, 1.75, 0.5], up, 8);
    f.lamps.push({ a: P(GF_WAND.mouth + 0.6, 0, 0), b: P(GF_WAND.mouth + 1.2, 0, 0), r: 3.2, k: 0.85 * burn });
  }
}

/** A FIST round a wand's grip: the heel of the hand behind it, three fingers round its front, the first along the frame, the thumb over it. */
function fist(f: Form, S: 'L' | 'R', w: Wand, s: Skeleton): void {
  const o = S === 'R' ? -1 : 1, P = (x: number, y: number, z: number): V3 => at3(w.over, w.way, x, w.left, y * o, w.up, z), wr = S === 'R' ? lerp3(s.elbowR, s.handR, 0.9) : lerp3(s.elbowL, s.handL, 0.9);
  f.begin(`palm${S}`, skin);
  f.tube([wr, P(-2.6, 0.7, -3.3), P(-0.6, 1.6, -3.2)], [1.9, [2.5, 2.2], [2.2, 1.4]], w.up, 9);
  [0, 1, 2].forEach((i) => {
    f.begin(`finger${S}${i}`, skin, 0.1 - 0.12 * i);
    const z = -2.7 - 1.75 * i, x = -0.55 * i;
    f.tube([P(x - 0.6, 2.3, z), P(x + 1.7, 2.1, z - 0.1), P(x + 2.6, 0.5, z - 0.15), P(x + 1.7, -1.5, z - 0.1)], [0.95, 1.05, 1.0, 0.8], w.up, 7);
  });
  f.begin(`first${S}`, skin, 0.15);
  f.tube([P(-0.4, 2.2, -1.3), P(2.4, 2.3, -1.5), P(4.6, 1.5, -2.2)], [1.0, 0.95, 0.75], w.up, 7);
  f.begin(`thumb${S}`, skin, 0.1);
  f.tube([P(-2.2, -0.6, -1.6), P(-0.2, -2.0, -1.2), P(2.2, -2.2, -1.0)], [1.1, 1.0, 0.8], w.up, 7);
}
/** An empty hand, hanging or hooked in the belt. */
function easy(f: Form, S: 'L' | 'R', s: Skeleton): void {
  const left = S === 'L', el = left ? s.elbowL : s.elbowR, ha = left ? s.handL : s.handR, d = norm(sub(ha, el)), o = sq(mul(s.chest[1], left ? 1 : -1), d), fw = sq(s.chest[0], d), wide = cross(d, o);
  void fw;
  f.begin(`palm${S}`, skin);
  f.tube([lerp3(el, ha, 0.86), ha, at3(ha, d, 2.4)], [1.8, [1.5, 2.4], [1.3, 2.4]], o, 9);
  [-1.8, -0.6, 0.6, 1.8].forEach((k, i) => { f.begin(`finger${S}${i}`, skin, 0.1 - 0.08 * i); f.tube([at3(ha, d, 2.0, wide, k), at3(ha, d, 4.4, wide, k * 1.02, o, -0.4), at3(ha, d, 6.0 - Math.abs(k) * 0.3, wide, k * 0.95, o, -1.6)], [0.85, 0.8, 0.6], o, 6); });
}
