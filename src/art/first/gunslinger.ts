// THE GUNSLINGER DRAWN LARGE (26 December 2026; “they just need to be the most exciting thing in the game”): the same man, a drawling outlaw sage, on bones of his
// own (art/first/gunslinger_bones.ts), built piece by piece and painted by art/first/gunslinger_paint.ts. NOTHING OF HIS OLD PICTURE IS IN IT; what is kept is
// what he wears: the dusk-blue coat with the light in its hem, the hat, the white mustache, the great scarf, two bone wands held like pistols, and the
// cylinder of six burning chambers over his head.
//   HIS SHAPE: one long line. The weight behind on a bent leg, the other leg and one arm long before him, the back leaned away, two long tails and one end of the scarf in the wind.
//   HIS COLOURS: dusk blue leads, sand is second (the scarf alone; the coat is dark within); bone nearly white; cyan only where he is loaded.
// Lengths are the skeleton's: x the way he faces, y to his left, z up; an upright length of 1 is one dot.
import { Form, add, at3, bump, camera, clamp, cross, dot, len, lerp3, mean, mul, norm, paint, rgb, ring, sq, step, sub, tones } from './gunslinger_paint';
import type { Cam, Look, Painted, Stuff, V3 } from './gunslinger_paint';
import { GF_BODY as B, GF_CANVAS, GF_SPIN, GF_WAND, wandAt, wandsOf } from './gunslinger_bones';
import type { GfSide, Wand } from './gunslinger_bones';
import { SCARF_AT, beltOf, hangTails, onBelt, tailsNow } from './gunslinger_hang';
import { namedWand } from './gunslinger_named';
import type { WandName } from './gunslinger_named';
import { FRIEND_RIM } from '../hero3_knight';
import type { Bones, Skeleton } from '../skeleton';

// --- WHAT HE IS MADE OF: five tones each, a good step apart, darkest first ----------------------------------------------------------------------
const COAT = tones('#150f38', '#262460', '#394092', '#5f74cc', '#a8bcf4');
const SAND = tones('#3a2848', '#7c6270', '#bc9e7e', '#ead3a6', '#fdf2d4');
const VEST = tones('#15102e', '#231f4a', '#302c5a', '#4c4a7c', '#7274a4');
const TROUSER = tones('#231e48', '#2a2756', '#3a3863', '#585a82', '#8488aa');
const BOOT = tones('#190e20', '#36202e', '#5e3a3a', '#8e5c48', '#c8946a');
const FELT = tones('#170f26', '#2c2135', '#3f303c', '#665258', '#9c8680');
const SKIN = tones('#3c1c3c', '#78404c', '#b87258', '#e8a87c', '#ffdcae');
const WHITE = tones('#4a4674', '#7e80aa', '#b8bcd4', '#eceef4', '#ffffff');
const BONE = tones('#4e3c5c', '#8f7a80', '#cbb79e', '#f4e8cc', '#ffffff');
/** (his wands' own five, a hair beside the bone of his buttons: the game gives them the colours of the pair he carries) */
export const WAND = ['#4e3c5d', '#8f7a81', '#cbb79f', '#f4e8cd', '#fffffe'] as const;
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
/** (the coat's inside: dark, so that it is never taken for the scarf) */
const INSIDE = tones('#110d2c', '#1a1844', '#252458', '#333872', '#465090');
const lining: Stuff = { tones: INSIDE, shade: (d) => clothShade(d) + 0.2, rim: 0.3, under: 0.6, whole: 5, takes: 0.2 };
const sand: Stuff = { tones: SAND, shade: clothShade, rim: 0.6, under: 0.9, whole: 5, least: 1, takes: 0.3 };
/** (close under his chin it never goes so dark that it could be an open mouth) */
const sandHigh: Stuff = { ...sand, least: 2 };
/** (the free end: the light comes through it, and two long folds run down it from the knot, whatever way it flies) */
const sandFree: Stuff = { ...sand, least: 1, rim: 0.5, whole: 6, shade: (d) => {
  const fold = Math.cos((d.v ** 1.6 * 1.5 + 0.3 * Math.sin(d.u * 5.5 + 0.8) + 0.35 * d.u) * Math.PI * 2 - 0.9);
  return (d.sun > 0.4 ? 1.9 + 1.5 * d.nl : 2.0 + 0.5 * clamp(d.ny) + 0.3 * clamp(-d.nx)) + 0.62 * fold - 0.5 * d.occ;
} };
const vest: Stuff = { tones: VEST, shade: clothShade, rim: 0.3, under: 0.7, whole: 5, takes: 0.3 };
const trouser: Stuff = { tones: TROUSER, least: 1, shade: (d) => clothShade(d) + 0.35, rim: 0.4, under: 0.6, whole: 5, takes: 0.3 };
const leather: Stuff = { tones: BOOT, least: 1, shade: (d) => 0.3 + clothShade(d) + (d.sun > 0.5 ? 0.9 * step(0.8, 0.95, d.nl) : 0), rim: 0.6, under: 0.8, whole: 4, takes: 0.3 };
/** (his boots: the leg behind is a boot too, never a dark lump under his coat) */
const boots: Stuff = { ...leather, least: 2, shade: (d) => 0.55 + clothShade(d) + (d.sun > 0.5 ? 0.9 * step(0.8, 0.95, d.nl) : 0) };
const felt: Stuff = { tones: FELT, shade: (d) => clothShade(d) + 0.1, rim: 0.8, under: 0.8, whole: 5, takes: 0.4 };
const feltIn: Stuff = { tones: FELT, shade: (d) => 0.2 + 0.9 * clamp(-d.nx) + (d.sun > 0.5 ? 0.6 : 0), rim: 0, under: 0.4, whole: 4, takes: 0.3 };
const skin: Stuff = { tones: SKIN, shade: skinShade, rim: 0.4, under: 0.8, whole: 3, least: 1, takes: 0.4 };
const chin: Stuff = { tones: SKIN, shade: skinShade, rim: 0.3, under: 0.2, whole: 4, least: 2, most: 3, takes: 0.4 };
const white: Stuff = { tones: WHITE, shade: (d) => 1.0 + (d.sun > 0.4 ? 1.1 + 1.6 * d.nl : 0.9 * clamp(-d.nx) + 0.4) - 0.5 * d.occ, rim: 0.7, under: 0.7, whole: 3, bold: 1.3, takes: 0.4 };
const bone: Stuff = { tones: BONE, shade: boneShade, rim: 0.8, under: 0.4, whole: 4, bold: 1.35, takes: 0.7 };
const wandBone: Stuff = { ...bone, tones: tones(...WAND), shade: (d) => boneShade(d) - 0.25 };
const burning: Stuff = { tones: CYAN, shade: (d) => 2 + 3 * d.u, glows: true, bold: 1.6 };
/** (the light in a wand's carved rings) */
const ringLight: Stuff = { tones: CYAN, shade: (d) => 2.1 + 1.5 * d.nl, glows: true, bold: 1.2 };
const gloom: Stuff = { tones: DARK, shade: () => 0.4, under: 0, whole: 2, takes: 0 };

const D = Math.PI / 180;
export type Hanging = readonly (readonly (readonly V3[])[])[];
export interface GfAround {
  /** His two tails and his scarf's free end, as they hang at that moment (art/first/gunslinger_hang.ts); if not given, hung in a light wind. */
  hang?: Hanging;
  /** How bright each wand's mouth burns (right, left): 1 as he stands; 0 dark. */
  burn?: readonly [number, number];
  /** How far each wand (right, left) is whirled on his finger, degrees: the fist stays as it is. */
  spin?: readonly [number, number];
  /** The unique wands he holds (gunslinger_named.ts; none: his plain ones), and how far what runs round on them has gone. */
  arm?: WandName; round?: number;
  /** Laid with him before he is painted (what flies off him, a sweep). */
  with?: (f: Form, cam: Cam) => void;
}
export interface GfFrame { drawn: Painted; cam: Cam; wands: { r: Wand; l: Wand }; /** where the cylinder floats: the middle of it, in his own lengths */ over: V3; form: Form }
/** WHAT SHARES ONE LINE (the one-dot dark line of all heroes: gunslinger_paint.ts `line`): a hat, a head with its mustache and hair, a hand, a wand, a sleeve with its cuff, a boot. */
const shares = (n: string): string => {
  // (a part of a unique wand: one line round all of its group, the word before its first _)
  if (n.startsWith('own')) return n.split('_')[0];
  if (/^(brim|brimUnder|crown|crease|band)$/.test(n)) return 'hat';
  if (/^(neck|face|chin|nose|brow|ear|stache|hair|lock)/.test(n)) return 'head';
  if (/^(palm|finger|first|thumb|wrist)[LR]/.test(n)) return `hand${(n.match(/[LR]/) as RegExpMatchArray)[0]}`;
  if (/^(wand|claw|ring|light)[LR]$/.test(n)) return `wand${n.slice(-1)}`;
  if (/^(sleeve|cuff)/.test(n)) return `arm${n.slice(-1)}`;
  if (/^(heel|foot|boot)/.test(n)) return `boot${n.slice(-1)}`;
  if (/^(thigh|shin)/.test(n)) return `leg${n.slice(-1)}`;
  if (/^(belt|buckle|sling)$/.test(n)) return 'belt';
  if (/^(holster|lip|tie)/.test(n)) return `holster${n.slice(-1)}`;
  if (/^(coat|lapel)/.test(n)) return 'coat';
  if (/^(drape|wrap|knot)/.test(n)) return 'scarf';
  return n;
};
const JOINED: readonly (readonly [string, string])[] = [['hipcloth', 'legL'], ['hipcloth', 'legR'], ['scarf', 'free'], ['belt', 'holsterL'], ['belt', 'holsterR']];
export const gfCam = (side: GfSide): Cam => camera(GF_SPIN[side], GF_CANVAS.ax, GF_CANVAS.ay, GF_CANVAS.w, GF_CANVAS.h);

/** His cloth hung and let settle in a light wind. */
export function settled(s: Skeleton, wind: V3 = [-78, 30, 0], secs = 1.6): V3[][][] {
  const hung = hangTails(s), DT = 1 / 240;
  for (let i = 0; i < secs * 240; i++) { const g = 1 + 0.3 * Math.sin(i * 0.03), now = tailsNow(s, mul(wind, g), 0.7, i * 0.022); hung.forEach((h, n) => h.step(now[n], DT)); }
  return hung.map((h) => h.rows());
}

/** HIM, at a pose, from one of his eight sides. */
export function paintGunslinger(s: Skeleton, q: Bones, side: GfSide, around: GfAround = {}, rim: string | null = FRIEND_RIM): GfFrame {
  const cam = gfCam(side), f = buildGunslinger(s, q, cam, around), wands = wandsOf(s, q);
  const drawn = paint(f, cam, { rim, line: shares, joined: JOINED, tidy: /^(tail|hem|free)/, form: { c: s.ribs, r: 46, k: 0.3 }, depth: { c: s.pelvis, r: 20, k: 0.25 } });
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
    ring(at3(s.neck, cu, -2), cf, B.ribDeep * 0.8, cl, B.shoulderHalf * 0.55, N),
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
    shell(at3(s.neck, cu, -0.9), cf, 4.0, cl, 5.2, 40, 0),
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
  f.begin('buckle', bone, -1.3);
  { const c = onBelt(w, 0, 1.3), x = hl, y = hu; f.loft([[1.0, 0], [0.8, 0.7]].map(([k, o]) => [[-2.2, -1.8], [2.2, -1.8], [2.2, 1.8], [-2.2, 1.8]].map(([a, b]) => at3(c, x, a * k, y, b * k, hf, o))), { cap: [false, true], hard: true }); }
  sling(f, s, w);
  const hold = (S: 'L' | 'R', w: Wand, burn: number, away = false): void => { if (around.arm) namedWand(f, S, w, around.arm, burn, around.round, away); else wand(f, S, w, burn, away); };
  if (q.stow) { const put = sheathOf(s); hold('L', put.L, 0, true); hold('R', put.R, 0, true); }
  // --- the tails
  hang.slice(0, SCARF_AT).forEach((sheet, n) => tail(f, sheet, n));
  arms(f, s);
  scarf(f, s, hang[SCARF_AT]);
  head(f, s);
  if (!q.stow) { const { l, r } = wandsOf(s, q); hold('R', whirled(r, around.spin?.[0] ?? 0), around.burn?.[0] ?? 1); hold('L', whirled(l, around.spin?.[1] ?? 0), around.burn?.[1] ?? 1); fist(f, 'R', r, s); fist(f, 'L', l, s); } else for (const S of ['L', 'R'] as const) easy(f, S, s);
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
    f.begin(`boot${S}`, boots);
    const bt = (t: number, a: number, b: number, w: number, rise = 0): V3[] => ring(lerp3(knee, ankle, t), sf, a, ss, w, 18, { back: b }).map((p, i) => at3(p, sd, -rise * (0.5 + 0.5 * Math.cos((i / 18) * Math.PI * 2)) + rise * 0.25));
    f.loft([bt(0.22, lK + 0.6, lK + 0.6, lK + 0.6, 4), bt(0.215, lK + 1.7, lK + 1.5, lK + 1.6, 4), bt(0.27, lK + 1.6, lK + 1.4, lK + 1.5, 4), bt(0.5, lK + 0.8, lK + 1.3, lK + 0.9), bt(0.76, lA + 0.8, lA + 0.9, lA + 0.7), bt(0.94, lA + 0.9, lA + 0.6, lA + 0.6), bt(1.06, lA + 0.9, lA + 0.5, lA + 0.5)], { cap: [true, true] });
    // the foot: heel, instep, a long narrow toe turned up a little; flat on the floor
    const fu0 = sq([0, 0, 1], foot, [0, 0, 1]), fs = cross(fu0, foot), L = len(sub(toe, heel)), sole = add(heel, mul(fu0, -clamp(heel[2], 0, 1)));
    const row = (x: number, w: number, lo: number, hi: number): V3[] => [[-0.9, 0], [-1, 0.35], [-0.6, 0.86], [0, 1], [0.6, 0.86], [1, 0.35], [0.9, 0]].map(([l, z]) => { const p = at3(sole, foot, x, fs, l * w, fu0, lo + z * (hi - lo)); return p[2] < 0.02 ? [p[0], p[1], 0.02] as V3 : p; });
    f.begin(`heel${S}`, boots, -0.7);
    f.loft([row(-1.7, 1.7, 0, 1.8), row(1.4, 1.8, 0, 1.8)], { cap: [true, true] });
    f.begin(`foot${S}`, boots);
    f.loft([row(-2.1, 1.7, 1.5, 4.2), row(-0.6, 2.5, 1.5, 6), row(L * 0.36, 2.6, 1.1, 6.3), row(L * 0.62, 2.7, 0.3, 4.6), row(L * 0.92, 2.6, 0, 3.3), row(L + 2.2, 1.6, 0.2, 2.5), row(L + 4.4, 0.5, 0.9, 1.9)], { cap: [true, true] });
  }
  void hl;
}

/** The holster at each thigh, and where a wand lies in it: the barrel down, its mouth out below, the grip behind. (A hand that draws or puts away goes to `hand`.) */
export function sheathOf(s: Skeleton): Record<'L' | 'R', Wand & { c: V3; side: V3 }> {
  const one = (left: boolean): Wand & { c: V3; side: V3 } => {
    const o = left ? 1 : -1, hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, td = norm(sub(knee, hip)), side = sq(mul(s.hips[1], o), td), fw = cross(side, td), F2 = mul(fw, dot(fw, s.hips[0]) < 0 ? -1 : 1);
    const c = at3(lerp3(hip, knee, 0.1), side, B.legR[0] + 2.1), over = at3(at3(c, td, 1.5, F2, 0.7), side, 0.4);
    return { c, side, hand: over, way: td, up: F2, left: cross(F2, td), over, mouth: at3(over, td, GF_WAND.point) };
  };
  return { L: one(true), R: one(false) };
}
/** The second belt, slung from his right hip to the holster at his left thigh, and the two holsters. */
function sling(f: Form, s: Skeleton, w: ReturnType<typeof beltOf>): void {
  f.begin('sling', leather);
  const N = 28, path = (z: number, o: number): V3[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * 360; return onBelt(w, a, 1.1 + o + 1.0 * bump(a, 90, 90), -2.6 - 3.4 * bump(a, 95, 130) + z); });
  f.loft([path(1.2, 0), path(1.0, 0.7), path(-1.0, 0.7), path(-1.2, 0)], { ringed: true });
  const put = sheathOf(s);
  for (const S of ['L', 'R'] as const) {
    const { c, side, way: td, up: F2 } = put[S];
    f.begin(`holster${S}`, leather, -0.5);
    f.loft([[-0.4, 2.5, 2.3], [0.8, 2.8, 2.6], [5, 2.5, 2.3], [12, 2.1, 2.0], [18, 1.6, 1.5], [21, 1.0, 1.0], [22, 0.3, 0.3]].map(([d, a, b]) => ring(at3(c, td, d, F2, 0.7, side, 0.4), F2, a, side, b, 12)), { cap: [true, true] });
    // (tied to his thigh)
    f.begin(`tie${S}`, leather, -1.1);
    const hip = S === 'L' ? s.hipL : s.hipR, knee = S === 'L' ? s.kneeL : s.kneeR, on = lerp3(hip, knee, S === 'L' ? 0.8 : 0.56), r = B.legR[1] + 1.9;
    f.loft([[-0.9, r - 0.6], [-0.7, r + 0.2], [0.7, r + 0.2], [0.9, r - 0.6]].map(([d, q]) => ring(at3(on, td, d, side, 0.4), F2, q, side, q + 1.4, 16)), { ringed: true });
    // (its broad lip, turned over)
    f.begin(`lip${S}`, leather, 0.2);
    f.loft([[-0.8, 2.6, 2.4], [-0.4, 3.2, 2.9], [1.8, 3.1, 2.8], [2.2, 2.6, 2.4]].map(([d, a, b]) => ring(at3(c, td, d, F2, 0.7, side, 0.4), F2, a, side, b, 12)), { ringed: true });
  }
}

/** A tail of the coat: three great folds, short before his thigh, long behind, its foot cut to a point; the light runs along its hem. */
function tail(f: Form, rows: readonly (readonly V3[])[], n: number): void {
  const R = rows.length, C = rows[0].length, M = 25, back = (e: number): number => (n === 0 ? e : 1 - e);
  const at = (i: number, k: number): V3 => {
    const r = Math.min(R - 1.0001, i), a = Math.floor(r), j = Math.min(C - 1.0001, Math.max(0, k) * (C - 1)), b = Math.floor(j);
    return lerp3(lerp3(rows[a][b], rows[a][b + 1], j - b), lerp3(rows[a + 1][b], rows[a + 1][b + 1], j - b), r - a);
  };
  // (`e`: across it, from its edge toward his front, 0, to the one toward his back, 1. How long it is there)
  const long = (e: number): number => 0.72 + 0.28 * step(0.06, 0.72, e) - 0.16 * step(0.76, 1, e);
  const pleat = (e: number): number => Math.cos(e * Math.PI * 2 * 2.2 - 0.9);
  const lay = (i: number, e: number): V3 => {
    const k = back(e), t = i * long(e), p = at(t, k), x = sub(at(t, Math.min(1, k + 0.07)), at(t, Math.max(0, k - 0.07))), y = sub(at(Math.min(R - 1, t + 0.6), k), at(Math.max(0, t - 0.6), k));
    return at3(p, norm(cross(x, y)), (pleat(e) - 0.35) * 1.5 * step(0, 0.7, i / (R - 1)));
  };
  const grid = Array.from({ length: R }, (_, i) => Array.from({ length: M }, (__, m) => lay(i, n === 0 ? m / (M - 1) : 1 - m / (M - 1))));
  f.begin(`tail${n}`, coat, 0.35);
  f.loft(grid, { open: true, back: lining });
  // (THE LIGHT IN HIS HEM: one clean line two dots broad, laid dot by dot along its foot, seen wherever the foot is)
  const last = grid[R - 1], prev = grid[R - 2];
  for (const k of [0.62, 0.36, 0.12]) f.line(`tail${n}`, last.map((p, m) => lerp3(p, prev[m], k)), { rgb: CYAN[k > 0.5 ? 2 : 3], least: 6 }, 2.6);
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
    f.begin(name, name === 'wrapHigh' ? sandHigh : sand);
    const mid = Array.from({ length: N }, (_, i) => { const t = (i / N) * Math.PI * 2, g = (i / N) * 360; return at3(at3(s.neck, cf, Math.cos(t) * a + 0.6, cl, Math.sin(t) * b), cu, up - sag * bump(g, 0, 95) + tilt * Math.sin(t)); });
    f.loft(Array.from({ length: N + 1 }, (_, i) => {
      const k = i % N, t = (k / N) * Math.PI * 2, out = norm(add(mul(cf, Math.cos(t)), mul(cl, Math.sin(t)))), g = (k / N) * 360, m = 1 + lump * (bump(g, 30, 34) + bump(g, 150, 40) + bump(g, 270, 40) - 0.6 * bump(g, 330, 26) - 0.6 * bump(g, 210, 26) - 0.6 * bump(g, 88, 26));
      return ring(mid[k], out, r * m, cu, tall * m, 10);
    }));
  };
  // (two rounds of it, the lower lies wide on both shoulders and sags a little before his breast. It widens downward and never comes to a point: that would be a beard; and his chest stays free, and his chin: it was a sack that swallowed him)
  wrap('wrapLow', 7.3, 9.6, -1.4, 5.6, 2.6, 2.8, 0.8, 0.14);
  wrap('wrapHigh', 5.8, 6.7, 0.9, 4.9, 2.2, 2.2, -0.7, 0.15);
  if (!end) return;
  // (the free end: it leaves from a knot behind his left shoulder; two folds along it, its foot torn in two points)
  f.begin('knot', sand);
  const c = mean(...end[0]);
  f.ball(at3(c, cu, 0.2), mul(cf, 2.4), mul(cl, 3.0), mul(cu, 2.2), 6, 10);
  f.begin('free', sandFree);
  const R = end.length, C = end[0].length, M = 9, at = (i: number, k: number): V3 => { const j = Math.min(C - 1.0001, k * (C - 1)), b = Math.floor(j); return lerp3(end[i][b], end[i][b + 1], j - b); };
  // (narrow where it leaves the knot, broad from a third on; two real folds of unequal breadth; one uneven notch in its foot: more points would be a hand)
  f.loft(Array.from({ length: R + 1 }, (_, i) => Array.from({ length: M }, (__, m) => {
    const k0 = m / (M - 1), r = Math.min(R - 1, i), u = r / (R - 1), wide = 0.42 + 0.58 * step(0.02, 0.4, u), k = 0.5 + (k0 - 0.5) * wide;
    const x = norm(sub(at(r, 1), at(r, 0))), y = norm(sub(at(Math.min(R - 1, r + 1), k), at(Math.max(0, r - 1), k)));
    const p = at3(at(r, k), cross(x, y), Math.sin(k0 ** 1.5 * Math.PI * 3.2 + u * 1.6) * 1.9 * (0.4 + 0.6 * step(0, 0.4, u)));
    return i === R ? add(p, mul(y, k0 < 0.62 ? 5.4 * (1 - k0 / 0.62) : (3 * (k0 - 0.62)) / 0.38)) : p;
  })), { open: true });
}

/** HIS HEAD: a lean weathered face, a hooked nose, one bright eye out of the shade of the brim, the white mustache; the hat. */
function head(f: Form, s: Skeleton): void {
  const [ff, fl, fu] = s.face, H = s.head, P = (x: number, y: number, z: number): V3 => at3(H, ff, x, fl, y, fu, z);
  // (his throat, as light as his chin: a dark hollow between the wings of a white mustache would be an open mouth)
  f.begin('neck', chin);
  f.loft([[-5.4, 4.6, 5.0], [-2.6, 4.4, 4.4], [0.6, 3.6, 3.4]].map(([z, a, b]) => ring(at3(s.neck, s.upper[2], z, s.upper[0], 1.4), s.upper[0], a, s.upper[1], b, 14)).concat([ring(at3(s.head, fu, -5.6, ff, 0.6), ff, 3.4, fl, 2.8, 14)]), { cap: [true, true] });
  // (his hair: white, combed back behind his ears, to his collar in three heavy locks that end in points)
  f.begin('hair', white, -0.5);
  f.loft([[3.6, 5.5, 4.6], [0.5, 6.0, 5.0], [-3, 5.9, 5.0], [-5.2, 5.9, 4.5]].map(([z, b, w]) => Array.from({ length: 17 }, (_, j) => { const a = (98 + (164 * j) / 16) * D; return P(Math.cos(a) * b - 0.2, Math.sin(a) * w, z); })), { open: true, back: white });
  [[-3.4, 3.9, 1.5, -10.4], [-5.6, 1.4, 1.8, -11.6], [-5.6, -1.4, 1.8, -11.0], [-3.4, -3.9, 1.5, -10.2]].forEach(([x, y, r, low], i) => {
    f.begin(`lock${i}`, white, i % 2 ? -0.7 : -0.2);
    f.tube([P(x, y, 1), P(x * 1.12, y * 1.12, -3.4), P(x * 1.16, y * 1.16, -6.6), P(x * 1.36, y * 1.1, low)], [r, [r * 1.15, r * 1.5], [r, r * 1.35], 0.2], ff, 8);
  });
  for (const L of [1, -1]) { f.begin(`ear${L}`, skin, 0.1); f.ball(P(-0.9, 4.4 * L, -0.4), mul(ff, 1.1), mul(fl, 0.8), mul(fu, 1.9), 5, 8); }
  f.begin('face', skin);
  const row = (z: number, a: number, b: number, w: number, sq0 = 2.4): V3[] => ring(P(0, 0, z), ff, a, fl, w, 20, { back: b, square: sq0 });
  f.loft([row(-7.6, 3.0, 0, 1.3), row(-7.0, 4.3, 0.8, 2.2), row(-5.4, 4.7, 2.6, 3.0, 2.6), row(-3.2, 4.5, 4, 3.6, 2.5), row(-1.4, 4.7, 4.8, 4.3, 2.4), row(-0.2, 4.7, 5, 4.35, 2.4), row(0.7, 4.1, 5, 4.0), row(1.7, 4.2, 5, 4.0), row(2.5, 5.2, 5, 4.2), row(4.8, 4.8, 4.8, 4.0)], { cap: [true, true] });
  // (his chin, out in the light under the mustache)
  f.begin('chin', chin);
  f.loft([row(-8.0, 3.2, 0, 1.2), row(-7.2, 4.9, 0.5, 2.3), row(-5.6, 5.1, 1, 2.9, 2.6), row(-4.4, 4.9, 1, 3.0, 2.6)], { cap: [true, true] });
  // (the nose: long, a break in its bridge)
  f.begin('nose', skin, 0.35);
  f.loft([[2.4, 4.6, 0.7, 0.9], [0.9, 4.8, 0.85, 2.3], [-0.7, 4.9, 1.15, 3.5], [-2.0, 4.8, 1.45, 4.0], [-2.7, 4.6, 1.0, 2.0]].map(([z, x, w, d]) => [P(x - 0.8, -w, z), P(x + d * 0.7, -w * 0.6, z), P(x + d, 0, z), P(x + d * 0.7, w * 0.6, z), P(x - 0.8, w, z)]), { cap: [true, true] });
  // (the brows: white, heavy, low toward the nose; the eyes under them)
  for (const L of [1, -1]) {
    f.begin(`brow${L}`, white);
    f.tube([P(5.4, 0.9 * L, 1.7), P(5.4, 2.3 * L, 2.4), P(4.3, 3.7 * L, 2.0)], [0.6, 0.85, 0.35], fu, 6);
    f.dot('face', P(4.6, 1.8 * L, 0.3), { rgb: rgb('#1a1030') }, 3);
    f.dot('face', P(3.7, 3.0 * L, 0.3), { rgb: rgb('#fbfdff') }, 3);
  }
  // (THE MUSTACHE: two wings from under the nose, out over the corners of his mouth to his jaw. They do not run down round his chin: a bare chin framed in white is a wide open mouth)
  for (const L of [1, -1]) {
    f.begin(`stache${L}`, white, 0.4);
    f.tube([P(5.4, 0.1 * L, -3.0), P(6.1, 1.5 * L, -3.2), P(5.5, 3.2 * L, -4.0), P(4.6, 4.4 * L, -5.6), P(4.3, 5.1 * L, -7.3), P(4.5, 5.5 * L, -8.7)], [0.85, 1.25, 1.2, 1.0, 0.6, 0.12], ff, 8);
  }
  hat(f, s);
}

/** THE HAT: a high crown pinched at the front, a broad brim rolled at the sides, dipped before him, one bite out of its edge; it sits low over his right eye. */
function hat(f: Form, s: Skeleton): void {
  const [ff, fl, fu] = s.face, tip = 3 * D, tf = 2 * D;
  // (laid over to his right and a little to the front)
  let L2 = norm(add(mul(fl, Math.cos(tip)), mul(fu, Math.sin(tip)))), U2 = norm(cross(ff, L2));
  const F2 = norm(add(mul(ff, Math.cos(tf)), mul(U2, Math.sin(tf) * 0.4)));
  U2 = norm(cross(F2, L2)); L2 = cross(U2, F2);
  // (as he lies, the brim lies on the floor, it does not go through it)
  const c = at3(s.head, fu, 5.0, ff, -1.0), P = (x: number, y: number, z: number): V3 => { const p = at3(c, F2, x, L2, y, U2, z); return p[2] < 0.3 ? [p[0], p[1], 0.3] : p; };
  const N = 32, edge0 = (deg: number): number => 1 - 0.13 * bump(deg, 128, 12);
  const brim = (k: number, dz: number): V3[] => Array.from({ length: N }, (_, i) => {
    const deg = (i / N) * 360, t = deg * D, co = Math.cos(t), si = Math.sin(t);
    const a = 5.4 + (co > 0 ? 4.1 : 6.4) * k * (k === 1 ? edge0(deg) : 1), b = 5.0 + 6.9 * k * (k === 1 ? edge0(deg) : 1), roll = Math.abs(si) ** 1.6;
    return P(co * a, si * b * (1 - 0.06 * k * k * roll), 2.3 * k * k * roll - 1.0 * k * (1 - roll) * (co > 0 ? 0.7 : 1.4) + dz);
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

/** A wand whirled `deg` forward round the middle of his fist. */
export function whirled(w: Wand, deg: number): Wand {
  if (Math.abs(deg % 360) < 0.01) return w;
  const a = (deg % 360) * D, c = Math.cos(a), n = Math.sin(a), way = at3(mul(w.way, c), w.up, -n), up = at3(mul(w.up, c), w.way, n);
  return { ...w, way, up, mouth: at3(at3(w.over, way, GF_WAND.point), up, wandAt(GF_WAND.point).z) };
}

/** A WAND: one grown piece of bone. Its knobbed joint behind the fist, thickest just ahead of it, a little twisted, two knots where a twig of it once was, and from there without a step to a thin
 * point that glows; three rings carved round it with light in them. Nothing of a pistol: no grip, no barrel, no mouth. */
function wand(f: Form, S: 'L' | 'R', w: Wand, burn: number, away = false): void {
  const { over, way, up, left } = w, D2 = Math.PI / 180;
  const at = (x: number): { c: V3; t: V3; n: V3 } => { const { z, tilt } = wandAt(x), co = Math.cos(tilt * D2), si = Math.sin(tilt * D2); return { c: at3(at3(over, way, x, up, z + 0.75 * Math.sin(x * 0.36 - 1.9) * step(4, 10, x) * step(33, 26, x)), left, 0.95 * Math.sin(x * 0.27 + 0.6)), t: at3(mul(way, co), up, si), n: at3(mul(up, co), way, -si) }; };
  const row = (x: number, r: number, knot = 0, turn = 0): V3[] => { const { c, n } = at(x); return ring(c, n, r, left, r * 0.92, 14, { f: (g) => 1 + 0.07 * Math.cos(((g + x * 13) * Math.PI * 3) / 180) + knot * bump(g, turn, 46) }); };
  f.begin(`wand${S}`, wandBone);
  const all: readonly (readonly [number, number, number?, number?])[] = [[-9.4, 2.0], [-7.6, 1.45], [-5, 1.3], [-2, 1.5], [0.5, 1.9], [3, 2.6], [5, 3.0], [7, 2.8], [8.8, 2.3], [10.4, 2.15, 0.3, 20], [11.6, 2.25, 0.75, 20], [12.8, 2.0, 0.3, 20], [15, 1.55], [17.4, 1.55, 0.3, 200], [18.6, 1.75, 0.8, 200], [19.8, 1.5, 0.3, 200], [22, 1.25], [25, 1.0], [28, 0.75], [30.4, 0.5], [GF_WAND.point, 0.15]];
  f.loft(all.filter(([x]) => !away || x < 4).map(([x, r, k, t]) => row(x, r, k, t)), { cap: [true, true] });
  // (the joint: two knuckles side by side, as at the end of any long bone)
  for (const o of [1, -1]) { f.begin(`claw${S}`, wandBone, o > 0 ? -0.1 : -0.5); const { c, t, n } = at(-10.2); f.ball(at3(c, n, 2.0 * o, t, -0.3), mul(t, 2.2), mul(left, 2.1), mul(n, 1.9), 6, 10); }
  if (away) return;
  for (const x of [7.4, 15, 23]) { const r = x < 8 ? 2.7 : x < 16 ? 1.55 : 1.16; f.begin(`ring${S}`, burn > 0 ? ringLight : wandBone, 0.2); f.loft([row(x - 0.6, r * 0.9), row(x - 0.4, r + 0.2), row(x + 0.4, r + 0.18), row(x + 0.6, r * 0.88)], { ringed: true }); }
  if (burn > 0) {
    const { c } = at(GF_WAND.point - 0.4);
    f.begin(`light${S}`, burning);
    f.ball(c, mul(way, 1.9 * burn), mul(left, 1.25), mul(up, 1.25), 6, 8);
    f.lamps.push({ a: c, b: at3(c, way, 1), r: 3.4, k: 0.9 * burn });
  }
}

/** A FIST round a wand: the heel of the hand behind, three fingers closed round it from below, the first laid along it, the thumb over it from the other side. */
function fist(f: Form, S: 'L' | 'R', w: Wand, s: Skeleton): void {
  const o = S === 'R' ? -1 : 1, P = (x: number, y: number, z: number): V3 => at3(w.hand, w.way, x, w.left, y * o, w.up, z), wr = S === 'R' ? lerp3(s.elbowR, s.handR, 0.86) : lerp3(s.elbowL, s.handL, 0.86);
  f.begin(`palm${S}`, skin);
  f.tube([wr, P(-2.4, 0.9, 0.4), P(0.2, 2.0, 0.2), P(2.0, 2.2, 0.1)], [1.9, [2.4, 2.2], [2.5, 1.6], [1.6, 1.1]], w.up, 9);
  [0, 1, 2].forEach((i) => {
    f.begin(`finger${S}${i}`, skin, [0.45, -0.3, 0.3][i]);
    const x = 1.7 - 1.75 * i;
    f.tube([P(x, 2.5, 0.9), P(x + 0.3, 2.6, -1.6), P(x + 0.4, 0.6, -2.9), P(x + 0.3, -1.9, -2.2), P(x, -2.5, -0.3)], [1.0, 1.15, 1.15, 1.05, 0.85], w.way, 7);
  });
  f.begin(`first${S}`, skin, 0.45);
  f.tube([P(1.8, 2.5, 0.6), P(4.2, 2.6, 0.2), P(6.2, 2.2, 1.1)], [1.1, 1.0, 0.75], w.up, 7);
  f.begin(`thumb${S}`, skin, 0.5);
  f.tube([P(-2.0, 0.4, 2.2), P(0.6, -0.9, 2.7), P(3.6, -1.1, 3.0)], [1.2, 1.15, 0.85], w.up, 7);
}
/** A wand by itself in an unseen hand, seen from his side: for looking at it. */
export function paintWand(burn = 1): Painted {
  const f = new Form(), hand: V3 = [0, 0, 40]; wand(f, 'R', { hand, way: [1, 0, 0], up: [0, 0, 1], left: [0, 1, 0], over: hand, mouth: hand }, burn);
  return paint(f, gfCam('side'), { rim: FRIEND_RIM, line: shares });
}
/** An empty hand, hanging or hooked in the belt. */
function easy(f: Form, S: 'L' | 'R', s: Skeleton): void {
  const left = S === 'L', el = left ? s.elbowL : s.elbowR, ha = left ? s.handL : s.handR, d = norm(sub(ha, el)), o = sq(mul(s.chest[1], left ? 1 : -1), d), fw = sq(s.chest[0], d), wide = cross(d, o);
  void fw;
  f.begin(`palm${S}`, skin);
  f.tube([lerp3(el, ha, 0.86), ha, at3(ha, d, 2.4)], [1.8, [1.5, 2.4], [1.3, 2.4]], o, 9);
  [-1.8, -0.6, 0.6, 1.8].forEach((k, i) => { f.begin(`finger${S}${i}`, skin, 0.1 - 0.08 * i); f.tube([at3(ha, d, 2.0, wide, k), at3(ha, d, 4.4, wide, k * 1.02, o, -0.4), at3(ha, d, 6.0 - Math.abs(k) * 0.3, wide, k * 0.95, o, -1.6)], [0.85, 0.8, 0.6], o, 6); });
}
