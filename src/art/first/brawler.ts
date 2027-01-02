// THE BRAWLER DRAWN ANEW (27 Dec 2026; “they just need to be the most exciting thing in the game”): the old Veteran, 72 dots from sole to crown in his guard (58 before), on
// bones of his own (first/brawler_bones.ts), painted by first/brawler_paint.ts. NOTHING OF HIS OLD PICTURE IS IN IT. What is kept is what the owner picked
// (docs/mockups/brawler_looks/README.md): the grey crop, brows, moustache and beard; his LEFT eye milky and blind, the scar down through it; the red headband whose two
// ends fly (first/brawler_band.ts); the brown leather vest open on his bare chest; slate trousers hacked off below the knee; belt and iron buckle; hands bound in linen,
// fingers bare, a leather bracer on each forearm; his right shin bound, his left bare; bare toes.
//   HIS SHAPE: a bull that boxes. Shoulders first, the head low between them, two great pale fists, feet wide.
//   HIS THREE LIGHTS: linen nearly white, his own warm skin, deep indigo in the trousers and the dark. One loud colour besides: the band.
// Lengths are the skeleton's: x the way he faces, y to his left, z up; an upright length of 1 is one dot.
import { BR_BODY, fistOf } from './brawler_bones';
import type { BrPose, FistAt } from './brawler_bones';
import { Form, add, at3, bump, camera, clamp, cross, dot, lerp3, mean, mul, norm, paint, ring, sq, step, sub, tones } from './brawler_paint';
import type { Cam, Look, Painted, Stuff, V3 } from './brawler_paint';
import { ENDS, End } from './brawler_band';
import { FRIEND_RIM } from '../hero3_knight';
import type { Rot, Skeleton } from '../skeleton';

/** The picture he is painted on, and the floor point under him (the Warrior's: one size for all the heroes drawn large). */
export const BR_CANVAS = { w: 360, h: 300, ax: 180, ay: 210 };
/** How far he is turned for each of the game's eight ways. */
export const BR_SPIN = { front: 0, sideR: 45, back: 90, away: 135, rearL: 180, sideL: -135, frontL: -90, toward: -45 } as const;
export type BrSide = keyof typeof BR_SPIN;

// --- WHAT HE IS MADE OF: darkest first, a good step apart ------------------------------------------------------------------------------------------
const SKIN = tones('#321534', '#6a2a3a', '#a94c3c', '#dd8450', '#f8b87c', '#ffe4b8');
const LINEN = tones('#2c2650', '#57507e', '#9a90a8', '#d8cdc0', '#f8efdc', '#fffcf2');
const LEATHER = tones('#22122a', '#3e1d2e', '#5e2e2c', '#8a4c30', '#b87840', '#e0a860');
const SLATE = tones('#15143a', '#20264f', '#33406e', '#526a96', '#7e9cc0', '#b0cce0');
const HAIR = tones('#211d42', '#454264', '#74738c', '#a9acb8', '#d9dcdc', '#f6f6ee');
const RED = tones('#34062a', '#6e0c2c', '#b01428', '#e6282a', '#ff5638', '#ff8a56');
const STRAP = tones('#120a20', '#24142c', '#40222e', '#623830', '#8a5638', '#b88250');
const IRON = tones('#16163a', '#343c64', '#66789a', '#a8bac8', '#e4eef0', '#ffffff');

const fleshy = (lo: number, hi: number, dark: number) => (d: Look): number => {
  const lit = lo + hi * d.nl, dk = dark + 0.7 * clamp(d.ny) + 0.45 * clamp(-d.nx) + 0.25 * d.nz;
  return dk + (lit - dk) * step(0.3, 0.7, d.sun) - 0.7 * d.occ;
};
/** His wraps and his bracers: the same tones, told apart from every other linen and leather on him by a hair (one step of blue), so that the wraps he wears can be dyed in the game: what he holds is what one sees
 *  (tools/first/brawler_lists.ts `LOOKS`). */
const nudged = (c: string): string => `#${(parseInt(c.slice(1), 16) ^ 1).toString(16).padStart(6, '0')}`;
export const HAND = ['#2c2650', '#57507e', '#9a90a8', '#d8cdc0', '#f8efdc', '#fffcf2'].map(nudged), CUFF = ['#120a20', '#24142c', '#40222e', '#623830', '#8a5638', '#b88250'].map(nudged);
const skin: Stuff = { tones: SKIN, shade: fleshy(1.85, 3.0, 1.0), rim: 0.5, under: 1.0, whole: 5 };
/** His breast, belly and feet, which lie in his own shade more often than not: there too the light that is thrown back models them, in two clear steps. */
const shadeSkin = (d: Look): number => {
  const lit = 1.9 + 2.9 * d.nl, dk = 1.0 + 1.35 * clamp(0.2 - 0.75 * d.nx + 0.55 * d.ny + 0.3 * d.nz);
  return dk + (lit - dk) * step(0.3, 0.7, d.sun) - 0.6 * d.occ;
};
const breast: Stuff = { tones: SKIN, shade: shadeSkin, rim: 0.4, under: 1.0, whole: 5 };
/** Fingers: each has its own shaded edge on the side of the next one (v round it: 0 toward the thumb), so that they are four from wherever they are seen. */
const digit: Stuff = { tones: SKIN, shade: (d) => fleshy(2.2, 2.2, 1.3)(d) - 1.5 * step(0.1, 0.75, -Math.cos(d.v * 2 * Math.PI)), rim: 0, under: 0.5, least: 1, whole: 2 };
const thumby: Stuff = { tones: SKIN, shade: fleshy(2.3, 2.3, 1.4), rim: 0.3, under: 0.8, whole: 3 };
const nosy: Stuff = { tones: SKIN, shade: fleshy(2.4, 2.8, 1.5), rim: 0.6, under: 0.8, whole: 2, bold: 1.3 };
const linen: Stuff = { tones: LINEN, shade: fleshy(2.2, 2.9, 1.1), rim: 0.4, under: 0.8, whole: 5 };
const hands: Stuff = { ...linen, tones: tones(...(HAND as [string, string, string, string, string, string])) };
const leather: Stuff = { tones: LEATHER, shade: fleshy(1.35, 2.9, 1.0), rim: 0.9, under: 0.8, whole: 5 };
const slate: Stuff = { tones: SLATE, shade: fleshy(1.75, 2.55, 2.05), rim: 0.4, under: 0.8, whole: 6 };
const hair: Stuff = { tones: HAIR, shade: fleshy(1.3, 2.5, 0.8), rim: 0.4, under: 0.7, whole: 4 };
const tuft: Stuff = { ...hair, under: 0.5, least: 2, whole: 4 };
/** His brows, moustache and beard: paler than the crop, so that his face reads. */
const white: Stuff = { tones: HAIR, shade: fleshy(2.6, 2.6, 1.7), rim: 0.4, under: 0.6, whole: 2, bold: 1.2 };
const red: Stuff = { tones: RED, shade: fleshy(1.5, 2.7, 0.9), rim: 0.4, under: 0.6, whole: 3, bold: 1.2 };
const strap: Stuff = { tones: STRAP, shade: fleshy(1.2, 2.8, 0.5), rim: 0.6, under: 0.6, whole: 4 };
const cuff: Stuff = { ...strap, tones: tones(...(CUFF as [string, string, string, string, string, string])) };
const iron: Stuff = { tones: IRON, shade: fleshy(1.2, 3.6, 0.8), rim: 0.6, under: 0.4, whole: 2, bold: 1.3 };
/** The inside of a trouser's leg. */
const hollow: Stuff = { tones: SLATE, shade: () => 0.2, under: 0, whole: 1 };
const pit: Stuff = { tones: SKIN, shade: () => 0.6, whole: 1 };

// --- FORMS ----------------------------------------------------------------------------------------------------------------------------------------------
/** Lumps on a row: [where round it (0 ahead, 90 to its y), how wide, how far out]. */
type Lumps = readonly (readonly [number, number, number])[];
interface Row { t: number; f: number; b: number; s: number; /** its middle moved ahead, aside */ a?: number; e?: number; L?: Lumps; /** squareness */ q?: number }
/** One row round `c`: `f` ahead along x, `b` behind, `s` to either side along y. */
const row = (c: V3, x: V3, y: V3, r: Row, n: number): V3[] => {
  const o = at3(c, x, r.a ?? 0, y, r.e ?? 0);
  return Array.from({ length: n }, (_, i) => {
    const deg = (i / n) * 360, t = (deg * Math.PI) / 180, co = Math.cos(t), si = Math.sin(t), q = r.q ?? 2.2;
    const k = Math.pow(Math.pow(Math.abs(co), q) + Math.pow(Math.abs(si), q), -1 / q);
    let e = 0;
    for (const [at, w, far] of r.L ?? []) e += far * bump(deg, at, w);
    return at3(o, x, co * (k * (co > 0 ? r.f : r.b) + e), y, si * (k * r.s + e));
  });
};
/** So many planes round a limb: he is cut, not turned on a lathe. */
const CUT = 8;
/** A limb from `a` to `b`: rows along it, x the way `front` has it. */
function limb(F: Form, name: string, m: Stuff, a: V3, b: V3, front: V3, rows: readonly Row[], n = 14, o: { cap?: readonly [boolean, boolean]; shift?: number; tag?: number} = {}): void {
  const z = norm(sub(b, a)), x = sq(front, z, sq([0.3, 0.2, 1], z)), y = cross(z, x);
  F.begin(name, m, o.shift ?? 0);
  F.loft(rows.map((r) => row(lerp3(a, b, r.t), x, y, r, Math.min(n, CUT))), { cap: o.cap ?? [true, true], tag: o.tag, hard: true });
}
/** A round line through points, `k` pieces to each of its steps. */
function smooth(p: readonly V3[], k = 3): V3[] {
  const out: V3[] = [], P = (i: number): V3 => p[clamp(i, 0, p.length - 1)];
  for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < k; j++) {
    const t = j / k, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    out.push([0, 1, 2].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t ** 3)) as unknown as V3);
  }
  out.push(p[p.length - 1]);
  return out;
}

export interface BrDrawn { drawn: Painted; cam: Cam; knot: V3; back: V3 }
export interface BrOpts { /** the band's two ends, as `blown` gives them, drawn with him (the game hangs them itself) */ ends?: readonly End[]; rim?: string | null; size?: typeof BR_CANVAS }
/** Where the band is knotted, behind his head. */
export const knotOf = (s: Skeleton): V3 => at3(s.head, s.face[0], -7.2, s.face[1], 0, s.face[2], 3.6);

/** What shares one line round it all: his head with all that grows and is tied on it; his trunk with the vest on it; each upper arm; each forearm with its hand; the trousers; each foot and shin. */
const belongs = (part: string): string =>
  /^(face|nose|ear|hair|tuft|band|knot|tache|beard|brow)/.test(part) ? 'head' : /^(trunk|neck|pec|belly|vest|belt|buckle)/.test(part) ? 'trunk' : /^(arm|delt)/.test(part) ? `upper${part.slice(-1)}`
    : /^(fore|bracer|wrap|finger|thumb)/.test(part) ? `lower${part.replace(/^(fore|bracer|wrap|finger|thumb)/, '')[0]}` : /^(shin|foot|arch|toe)/.test(part) ? `foot${part.replace(/^(shin|foot|arch|toe)/, '')[0]}` : part === 'seat' ? 'legs' : part;
/** HIM, on his joints, turned so many degrees. */
export function paintBrawler(s: Skeleton, q: Partial<BrPose>, side: BrSide | number, o: BrOpts = {}): BrDrawn {
  const c = o.size ?? BR_CANVAS, cam = camera(typeof side === 'number' ? side : BR_SPIN[side], c.ax, c.ay, c.w, c.h), F = new Form();
  trunk(F, s);
  for (const L of [true, false]) { leg(F, s, L); arm(F, s, q, L); }
  const eyes = head(F, s);
  if (o.ends) for (const e of o.ends) bandEnd(F, e, cam.eye, s.pelvis);
  const drawn = paint(F, cam, { rim: o.rim === undefined ? FRIEND_RIM : o.rim, form: { c: s.back, r: 34, k: 0.45 }, depth: { c: s.back, r: 26, k: 0.3 }, line: { group: belongs, far: 1.5 } });
  void eyes;
  return { drawn, cam, knot: knotOf(s), back: mul(s.face[0], -1) };
}

// --- HIS TRUNK ------------------------------------------------------------------------------------------------------------------------------------------
function trunk(F: Form, s: Skeleton): void {
  const mid: Rot = [norm(add(s.chest[0], s.upper[0])), s.chest[1], norm(add(s.chest[2], s.upper[2]))];
  /** One height of him: its middle, the way it looks, its row. */
  const H: [V3, Rot, Row][] = [
    [s.waist, s.hips, { t: 0, f: 5.6, b: 5.2, s: 7.4, q: 2.4 }],
    [lerp3(s.waist, s.ribs, 0.55), s.belly, { t: 0, f: 6.0, b: 5.8, s: 8.0, q: 2.4 }],
    [lerp3(s.ribs, s.back, 0.05), s.chest, { t: 0, f: 6.9, b: 6.8, s: 9.8, q: 2.4 }],
    [lerp3(s.ribs, s.back, 0.55), s.chest, { t: 0, f: 7.4, b: 8.0, s: 12.0, q: 2.5, L: [[108, 40, 1.0], [-108, 40, 1.0], [180, 24, -0.7]] }],
    [s.back, mid, { t: 0, f: 7.6, b: 8.8, s: 13.0, q: 2.6, L: [[112, 40, 1.4], [-112, 40, 1.4], [180, 24, -0.9]] }],
    [lerp3(s.back, s.neck, 0.5), s.upper, { t: 0, f: 7.4, b: 9.0, s: 13.0, q: 2.6, L: [[150, 30, 0.8], [-150, 30, 0.8], [180, 24, -0.7]] }],
    [lerp3(s.back, s.neck, 0.92), s.upper, { t: 0, f: 5.6, b: 7.8, s: 11.4, a: -0.4, q: 2.2 }],
    [at3(s.neck, s.upper[2], 1.9, s.upper[0], 0.4), s.upper, { t: 0, f: 4.6, b: 5.8, s: 7.4, q: 2.1 }],
    [at3(s.neck, s.upper[2], 4.0, s.upper[0], 0.9), s.upper, { t: 0, f: 4.2, b: 4.9, s: 5.2 }],
  ];
  const N = 24;
  F.begin('trunk', breast);
  F.loft(H.map(([c, r, w]) => row(c, r[0], r[1], w, N)), { cap: [true, true] });
  // (his neck, thick as his jaw, two cords down it)
  limb(F, 'neck', skin, at3(s.neck, s.upper[2], 0.5), at3(s.head, s.face[2], -2.5, s.face[0], -1.4), s.face[0], [
    { t: 0, f: 5, b: 5.4, s: 6 }, { t: 0.5, f: 4.6, b: 4.8, s: 5.2, L: [[40, 24, 0.7], [-40, 24, 0.7]] }, { t: 1, f: 4.2, b: 4.4, s: 4.8 }], 14);

  // HIS BREAST: two square slabs that hang a little over his ribs, a groove between them
  const up = mid[2], fx = mid[0], ly = mid[1], cc = at3(s.back, up, 1.2);
  for (const e of [1, -1]) {
    F.begin(`pec${e}`, breast);
    // rows from the collarbone down to under the slab; from the breastbone out to the armpit
    const prof: [number, number][] = [[5.6, 5.6], [3.4, 8.2], [0.6, 10.0], [-2.0, 10.4], [-3.9, 9.4], [-4.8, 7.0]];
    F.loft(prof.map(([u, f]) => [[0.35, -1.6, 0], [2.2, 0, 0.1], [5.4, 0.1, 0.3], [8.4, -1.0, 0.7], [10.8, -3.4, 1.6], [12.2, -6.4, 2.6]].map(([l, df, du]) => at3(cc, fx, f + df, ly, e * l, up, u + du * (u < 0 ? 1 : 0.4)))), { open: true });
  }
  // (an old cut across the right one, healed pale)
  F.line('pec-1', [[3.0, 9.6, 3.6], [5.4, 10.4, 1.2], [8.2, 9.4, -1.4]].map(([l, a, h]) => at3(cc, fx, a, ly, -l, up, h)), { add: 1 }, 2.4);
  // HIS BELLY: three pairs of blocks, one skin, each a little proud; the light alone parts them
  F.begin('belly', breast);
  for (const [k, w, h, f] of [[0.95, 3.1, 2.3, 6.4], [0.5, 2.9, 2.2, 5.9], [0.05, 2.7, 2.0, 5.5]] as const) {
    const at = lerp3(s.waist, s.ribs, k), r = k > 0.8 ? s.chest : s.belly;
    for (const e of [1, -1]) F.ball(at3(at, r[0], f - 1.0, r[1], e * 2.9), mul(r[0], 1.9), mul(r[1], w), mul(r[2], h), 6, 10);
  }

  // HIS VEST: worn brown leather, open from neck to belt, its arm holes cut wide; from behind one calm shape
  const open: number[] = [48, 50, 54, 60, 62, 56, 44, 40], off = 1.0;
  F.begin('vest', leather);
  const VN = 22;
  const vest = H.slice(0, 8).map(([c, r, w], i) => {
    const a0 = open[i], big: Row = { ...w, f: w.f + off + 0.3, b: w.b + off, s: w.s + off * (i > 4 ? 0.4 : 1) };
    const c2 = i === 0 ? at3(c, r[2], -0.4) : i === 7 ? at3(c, r[2], -0.7) : c;
    return Array.from({ length: VN + 1 }, (_, j) => {
      const deg = 360 - a0 - ((360 - 2 * a0) * j) / VN; // (this way round its outside is its outside)
      return rowAt(c2, r[0], r[1], big, deg);
    });
  });
  F.loft(vest, { open: true, back: strap });

  // BELT AND BUCKLE
  const hw = (z: number, more: number): V3[] => row(at3(s.pelvis, s.hips[2], z), s.hips[0], s.hips[1], { t: 0, f: 6.6 + more, b: 6.6 + more, s: 8.4 + more, q: 2.4 }, N);
  F.begin('belt', strap);
  F.loft([hw(3.4, 0.2), hw(3.8, 0.9), hw(6.6, 0.7), hw(7.0, 0)], { ringed: true });
  F.begin('buckle', iron);
  const bk = at3(s.pelvis, s.hips[2], 5.2, s.hips[0], 7.5);
  F.loft([[-2.0, 0.2], [-1.7, 1], [1.7, 1], [2.0, 0.2]].map(([u, k]) => [-2.3, -1.9, 1.9, 2.3].map((l, j) => at3(bk, s.hips[0], j === 0 || j === 3 ? -0.8 : k * 0.7, s.hips[1], l, s.hips[2], u))), { open: true, hard: true });
  // THE SEAT of his trousers
  F.begin('seat', slate);
  F.loft([hw(5, -0.2), hw(2, 0.6), row(at3(s.pelvis, s.hips[2], -2), s.hips[0], s.hips[1], { t: 0, f: 6.8, b: 8.0, s: 9.4, q: 2.4, L: [[180, 14, -1.0]] }, N), row(at3(s.pelvis, s.hips[2], -5.5), s.hips[0], s.hips[1], { t: 0, f: 5.4, b: 6.6, s: 8.0, q: 2.4 }, N), row(at3(s.pelvis, s.hips[2], -8), s.hips[0], s.hips[1], { t: 0, f: 3.2, b: 3.6, s: 3.8 }, N)], { cap: [true, true], hard: false });
}
function rowAt(c: V3, x: V3, y: V3, r: Row, deg: number): V3 {
  const t = (deg * Math.PI) / 180, co = Math.cos(t), si = Math.sin(t), q = r.q ?? 2.2, k = Math.pow(Math.pow(Math.abs(co), q) + Math.pow(Math.abs(si), q), -1 / q);
  let e = 0;
  for (const [at, w, far] of r.L ?? []) e += far * bump(((deg % 360) + 360) % 360, at, w);
  return at3(at3(c, x, r.a ?? 0, y, r.e ?? 0), x, co * (k * (co > 0 ? r.f : r.b) + e), y, si * (k * r.s + e));
}

// --- HIS ARMS -------------------------------------------------------------------------------------------------------------------------------------------
function arm(F: Form, s: Skeleton, q: Partial<BrPose>, L: boolean): void {
  const n = L ? 'L' : 'R', e = L ? 1 : -1, sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, fi = fistOf(s, q, L);
  const ua = norm(sub(el, sh)), fa = norm(sub(fi.wrist, el)), out = mul(s.upper[1], e);
  // (the side the arm folds to; and how far it is folded, 0 straight to 1 shut: his biceps rises with it)
  const bend = clamp((1 - dot(ua, fa)) / 1.7), fold = sq(fa, ua, s.chest[0]);
  limb(F, `arm${n}`, skin, sh, el, fold, [
    { t: -0.1, f: 4, b: 4, s: 4 }, { t: 0.1, f: 5.2, b: 5.6, s: 5 }, { t: 0.36, f: 5.2 + bend * 0.6, b: 5.8, s: 5.0 }, { t: 0.56, f: 5.6 + bend * 1.3, b: 5.4, s: 5.0 }, { t: 0.76, f: 4.9 + bend * 0.8, b: 4.6, s: 4.6 }, { t: 0.94, f: 3.7, b: 4.2, s: 4.4 }, { t: 1.06, f: 3.2, b: 3.8, s: 4.0 }], 14);
  // HIS SHOULDER: a great round cap over it that runs down into the arm to a point outside
  const dz = norm(add(mul(ua, 1), add(mul(out, -0.35), mul(s.upper[2], -0.35)))), dc = at3(sh, out, 0.8, s.upper[2], 0.6);
  limb(F, `delt${n}`, skin, at3(dc, dz, -7.4), at3(dc, dz, 9.4), out, [
    { t: 0, f: 2, b: 2, s: 2.4 }, { t: 0.1, f: 4.4, b: 3.8, s: 4.8 }, { t: 0.28, f: 6.4, b: 5.2, s: 6.8 }, { t: 0.48, f: 7.0, b: 5.0, s: 7.2 }, { t: 0.68, f: 6.4, b: 3.6, s: 6.2 }, { t: 0.86, f: 5.6, b: 1, s: 4.0, a: 0 }, { t: 1, f: 4.9, b: -3.2, s: 1.4 }], 16);
  // HIS FOREARM: thick below the elbow, lean at the wrist (and growing into a fist that is drawn large)
  const big = (L ? q.lBig : q.rBig) ?? 1, g = 1 + 0.4 * (big - 1), g2 = 1 + 0.2 * (big - 1);
  const fx = sq(mul(ua, -1), fa, fi.thumb);
  limb(F, `fore${n}`, skin, el, fi.wrist, fx, [
    { t: -0.16, f: 2.6, b: 3.2, s: 3.4 }, { t: 0, f: 4.2, b: 4.4, s: 4.6 }, { t: 0.2, f: 5.6, b: 4.8, s: 5.2 }, { t: 0.42, f: 5.6, b: 4.6, s: 5.0 }, { t: 0.7, f: 4.2 * g2, b: 4.0 * g2, s: 4.2 * g2 }, { t: 1, f: 3.2 * g, b: 3.2 * g, s: 3.4 * g }], 14);
  // (a bracer of leather round it)
  limb(F, `bracer${n}`, cuff, el, fi.wrist, fx, [{ t: 0.4, f: 5.7 * g2, b: 4.8 * g2, s: 5.1 * g2 }, { t: 0.44, f: 6.3 * g2, b: 5.2 * g2, s: 5.7 * g2 }, { t: 0.76, f: 4.9 * g, b: 4.7 * g, s: 4.9 * g }, { t: 0.8, f: 4.2 * g, b: 4.2 * g, s: 4.2 * g }], 12);
  fist(F, n, fi, L ? q.lOpen ?? 0 : q.rOpen ?? 0, el, big);
}
/** How much larger than a man's hand on that arm. */
const FIST_K = 1.1;
/** HIS FISTS: the hand bound in linen from the wrist over the knuckles; four fingers rolled under it, a thumb locked across them. */
export function fist(F: Form, n: string, h: FistAt, open: number, el: V3, big: number): void {
  const K = FIST_K * big, W = FIST_K * (1 + 0.45 * (big - 1)), { wrist } = h, c = at3(h.c, h.out, (big - 1) * 3.4), o = mul(h.out, K), t = mul(h.thumb, K), p = mul(h.palm, K), P = (a: number, b: number, d: number): V3 => at3(c, o, a, t, b, p, d);
  const fa = norm(sub(wrist, el));
  F.begin(`wrap${n}`, hands);
  const rr = (at: V3, z: V3, th: number, bk: number, pm: number, k = K): V3[] => { const zz = norm(z), x = sq(h.palm, zz, h.palm), y = cross(zz, x); return row(at, x, y, { t: 0, f: pm * k, b: bk * k, s: th * k, q: 2.5 }, 16); };
  F.loft([rr(at3(wrist, fa, -2.8), fa, 3.7, 3.5, 3.5, W), rr(at3(wrist, fa, -2.2), fa, 4.1, 4.0, 3.9, W), rr(at3(wrist, fa, 0.6), norm(add(fa, o)), 4.2, 3.9, 3.8, (W + K) / 2), rr(P(-2.2 - 0.6 * open, 0, 0), o, 4.8 - 0.4 * open, 4.4 - 1.2 * open, 3.6 - 0.6 * open), rr(P(0.8 - 1.8 * open, 0, 0), o, 5.3 - 0.6 * open, 4.8 - 2.0 * open, 3.2 - 0.6 * open), rr(P(3.2 - 2.8 * open, 0, -0.2), o, 5.3 - 0.5 * open, 4.6 - 2.0 * open, 2.6 - 0.4 * open), rr(P(4.7 - 3.8 * open, 0, -0.9 + 0.7 * open), o, 4.8 - 0.2 * open, 3.4 - 1.0 * open, 1.8), rr(P(5.2 - 4.1 * open, 0, -1.2 + 1.0 * open), o, 3.6, 1.8 - 0.6 * open, 1.0)], { cap: [true, true] });
  // (fingers: from the knuckle over the front of the fist and back into the palm; an open hand's lie out ahead)
  const way = (shut: readonly V3[], wide: readonly V3[]): V3[] => shut.map((v, i) => lerp3(v, wide[i], open));
  for (let i = 0; i < 4; i++) {
    const b = 3.8 - i * 2.5, l = [0.2, 0.7, 0.4, -0.6][i], sp = b * 0.12 * open;
    F.begin(`finger${n}${i}`, digit);
    F.tube(way([P(4.0 + l, b, -0.6), P(5.4 + l, b, 1.6), P(4.1 + l, b, 4.3), P(0.4, b, 4.7), P(-1.0, b, 3.4)], [P(-0.4, b, -0.6), P(3.6 + l * 0.5, b + sp, -1.0), P(7.2 + l, b + sp * 2, 0.2), P(9.6 + l, b + sp * 3, 2.2), P(10.6 + l * 1.4, b + sp * 3, 4.0)]), [1.4, 1.6, 1.55, 1.45, 1.1].map((r) => r * K), h.thumb, 8);
  }
  F.begin(`thumb${n}`, thumby);
  F.tube(way([P(-3.2, 3.6, 1.8), P(-0.4, 5.4, 3.4), P(2.6, 4.4, 5.4), P(3.6, 1.4, 6.0), P(3.6, 0.2, 5.8)], [P(-3.6, 3.4, 1.0), P(-1.4, 5.4, 2.4), P(1.6, 6.4, 3.6), P(4.2, 6.6, 4.6), P(5.2, 6.4, 5.0)]), [1.9, 2.0, 1.8, 1.6, 1.1].map((r) => r * K), h.out, 8);
}

// --- HIS LEGS -------------------------------------------------------------------------------------------------------------------------------------------
function leg(F: Form, s: Skeleton, L: boolean): void {
  const n = L ? 'L' : 'R', e = L ? 1 : -1, hip = L ? s.hipL : s.hipR, kn = L ? s.kneeL : s.kneeR, an = L ? s.ankleL : s.ankleR, heel = L ? s.heelL : s.heelR, toe = L ? s.toeL : s.toeR;
  const th = norm(sub(kn, hip)), sh = norm(sub(an, kn));
  // (the way his knee looks: out of the bend, or as his toes point)
  const ft = norm(sub(toe, heel)), bent = sub(th, sh), kx = Math.hypot(...bent) > 0.12 ? norm(add(norm(bent), mul(ft, 0.25))) : ft;
  // HIS TROUSERS: heavy cloth, cut wide, hacked off under the knee: long folds that run from the hip round his knee, the foot of it open and torn
  F.begin(`leg${n}`, slate);
  const top = at3(hip, s.hips[2], 3.5, s.hips[1], -e * 0.4), hem = 0.17, C = 14;
  const pts = smooth([top, lerp3(hip, kn, 0.24), lerp3(hip, kn, 0.64), at3(kn, kx, 0.4), lerp3(kn, an, hem)], 2), R = pts.length - 1;
  const size: [number, number, number, number][] = [[0, 6.2, 7.2, 6.4], [0.2, 7.6, 8.4, 7.4], [0.45, 7.8, 7.8, 7.2], [0.72, 7.4, 6.8, 6.8], [0.88, 7.0, 7.6, 7.2], [1, 6.8, 8.4, 7.6]];
  const at = (k: number): [number, number, number] => { let i = 0; while (i < size.length - 2 && k > size[i + 1][0]) i++; const a = size[i], b = size[i + 1], u = clamp((k - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]; };
  let x: V3 = sq(kx, norm(sub(pts[1], pts[0])), s.hips[0]);
  F.loft(pts.map((c, i) => {
    const k = i / R, z = norm(sub(pts[Math.min(R, i + 1)], pts[Math.max(0, i - 1)]));
    x = sq(lerp3(x, kx, 0.4), z, x);
    const [f, b, w] = at(k), y = cross(z, x), deep = 0.05 + 0.1 * step(0.3, 1, k);
    return Array.from({ length: C }, (_, j) => {
      const deg = (j * 360) / C, fold = 1 + deep * (((j + i * e + 28) % 4) < 2 ? 1 : -1), p = rowAt(c, x, y, { t: 0, f: f * fold, b: b * fold, s: w * fold, q: 2.1 }, deg);
      return i === R ? at3(p, z, [0.4, 3.2, 1.0, 4.4, 0, 2.4, 0.6, 3.8, 1.4, 0.2, 4.0, 1.2, 2.8, 0][j]) : p;
    });
  }), { cap: [true, false], hard: true, back: hollow });
  // HIS SHINS: bare, the calf hard, the same on both legs
  limb(F, `shin${n}`, breast, kn, an, kx, [
    { t: 0.04, f: 4.2, b: 4.4, s: 4.6 }, { t: 0.32, f: 4.0, b: 6.0, s: 5.0 }, { t: 0.56, f: 3.6, b: 5.0, s: 4.2 }, { t: 0.8, f: 3.0, b: 3.4, s: 3.2 }, { t: 1.0, f: 2.7, b: 2.9, s: 2.9 }], 12);
  // HIS FEET (the ankle and how far it gives: brawler_feet.ts): a wedge, the heel behind the ankle, the arch, the ball, the toes ahead, as long as his forearm; the toes flat on the floor when the heel is up
  const up0 = norm(sub(an, at3(heel, ft, BR_BODY.heel))), sd = cross(up0, ft);
  const down = toe[2] < 1.6 && up0[2] > 0.3, tw: V3 = down ? norm([ft[0], ft[1], Math.max(0, ft[2] * 0.2)]) : norm(add(ft, mul(up0, -0.12))), tu: V3 = down ? [0, 0, 1] : up0;
  const ff = (c: V3, w: V3, u: V3, a: number, hi: number): V3[] => { const y = cross(u, w); return Array.from({ length: 12 }, (_, j) => { const r = (j / 12) * Math.PI * 2, co = Math.cos(r), si = Math.sin(r), k = Math.pow(Math.abs(co) ** 2.6 + Math.abs(si) ** 2.6, -1 / 2.6); return at3(c, y, co * k * a, u, Math.max(0, hi * (0.5 + 0.5 * si * k))); }); };
  F.begin(`foot${n}`, breast);
  F.loft([ff(at3(heel, ft, -2.0, up0, 0.6), ft, up0, 1.5, 2.4), ff(at3(heel, ft, -1.2), ft, up0, 2.6, 4.6), ff(at3(heel, ft, 0.8), ft, up0, 3.1, 5.8), ff(at3(heel, ft, 3.6), ft, up0, 3.1, 6.2), ff(at3(heel, ft, 6.4, up0, 0.7), ft, up0, 3.2, 4.8), ff(at3(heel, ft, 9.2, up0, 0.3), ft, up0, 3.9, 3.9),
    ff(toe, norm(add(ft, tw)), norm(add(up0, tu)), 4.6, 3.3), ff(at3(toe, tw, 2.2), tw, tu, 4.5, 2.6)], { cap: [true, true] });
  // THE LINEN, the same on both: from a hand's breadth up the shin, round the ankle, over the instep; the heel, the sole and the toes bare
  const fo = Math.abs(dot(ft, sh)) < 0.94 ? norm(sub(ft, mul(sh, dot(ft, sh)))) : kx, mid = norm(add(sh, ft)), crease = norm(sub(up0, mul(mid, dot(up0, mid))));
  const band = (c: V3, z: V3, fr: V3, f: number, b: number, w: number): V3[] => { const y = cross(z, fr); return Array.from({ length: 12 }, (_, j) => { const r = (j / 12) * Math.PI * 2, co = Math.cos(r), si = Math.sin(r), k = Math.pow(Math.abs(co) ** 2.3 + Math.abs(si) ** 2.3, -1 / 2.3); return at3(c, fr, co * k * (co > 0 ? f : b), y, si * k * w); }); };
  F.begin(`arch${n}`, linen);
  F.loft([band(lerp3(kn, an, 0.6), sh, fo, 3.7, 4.5, 4.0), band(lerp3(kn, an, 0.62), sh, fo, 4.3, 5.2, 4.6), band(lerp3(kn, an, 0.76), sh, fo, 4.0, 4.5, 4.3), band(lerp3(kn, an, 0.765), sh, fo, 3.6, 4.0, 3.8), band(lerp3(kn, an, 0.9), sh, fo, 3.6, 3.8, 3.7),
    band(at3(an, mid, 0.6, crease, 0.4), mid, crease, 3.1, 2.9, 3.8), band(at3(heel, ft, 6.6, up0, 3.2), norm(add(ft, mul(mid, 0.4))), up0, 2.8, 2.0, 3.8), band(at3(heel, ft, 9.4, up0, 2.7), ft, up0, 1.9, 1.5, 4.3), band(at3(heel, ft, 9.7, up0, 2.6), ft, up0, 1.5, 1.3, 4.0)], {});
  // (toes: the great one by itself, the others a row that falls back)
  for (let i = 0; i < 4; i++) {
    const l = -e * (3.4 - i * 2.15), far = [4.8, 4.4, 3.8, 3.0][i], w = [1.7, 1.25, 1.2, 1.1][i];
    F.begin(`toe${n}${i ? 1 : 0}`, breast);
    F.tube([at3(toe, tw, 0.6, sd, l, tu, w * 0.95), at3(toe, tw, far * 0.7, sd, l * 1.04, tu, w), at3(toe, tw, far, sd, l * 1.04, tu, w * 0.8)], [w, w * 1.05, w * 0.6], tu, 7);
  }
}

// --- HIS HEAD ---------------------------------------------------------------------------------------------------------------------------------------------
function head(F: Form, s: Skeleton): void {
  const [f, l, u] = s.face, P = (a: number, b: number, c: number): V3 => at3(s.head, f, a, l, b, u, c);
  const R = (h: number, a: number, fr: number, bk: number, w: number, qq = 2.3, L?: Lumps): V3[] => row(P(a, 0, h), f, l, { t: 0, f: fr, b: bk, s: w, q: qq, L }, 20);
  // skull and jaw: square, heavy; the brow stands out over the eyes, the cheeks under them
  F.begin('face', skin);
  F.loft([R(-9.0, 2.6, 2.4, 2.6, 2.8), R(-7.8, 1.8, 4.0, 4.4, 4.6, 2.8), R(-4.8, 0.8, 5.0, 5.2, 5.6, 2.7), R(-1.6, 0.2, 5.9, 5.8, 5.8, 2.5, [[44, 26, 0.8], [-44, 26, 0.8]]), R(0.2, 0, 5.4, 6.0, 5.7, 2.5), R(1.8, 0, 5.4, 6.2, 5.6, 2.5), R(2.6, 0, 6.5, 6.2, 5.7, 2.5), R(5.2, 0, 5.8, 6.2, 5.4), R(6.8, -0.2, 4.4, 5.0, 4.2)], { cap: [true, true] });
  // his nose, broken flat and to one side
  F.begin('nose', nosy);
  F.loft([[2.6, 5.9, 1.2, 0.8, 0], [0.4, 7.4, 1.4, 1.2, 0.5], [-1.9, 9.0, 2.1, 1.6, 0.2], [-3.0, 7.6, 2.2, 0.8, 0.1]].map(([h, a, w, d, o]) => [[-1, -2.4], [-0.75, 0], [0, 1], [0.75, 0], [1, -2.4]].map(([b, k]) => P(a + k * d * 0.6, b * w + o, h))), { open: true });
  // ears, one thickened
  for (const e of [1, -1]) { F.begin(`ear${e}`, skin); F.ball(P(-0.8, e * 6.0, 0.2), mul(f, 1.9), mul(l, 1.1), mul(u, e > 0 ? 2.7 : 2.4), 5, 8); }
  // the crop: cut short, brushed back in stiff tufts, longer at the nape
  F.begin('hair', hair);
  F.loft([R(4.6, -0.2, 5.6, 6.6, 5.6), R(6.4, -0.3, 5.6, 6.6, 5.4), R(7.8, -0.8, 4.8, 6.0, 4.4), R(8.6, -1.2, 2.6, 3.6, 2.4)], { cap: [false, true] });
  F.loft([[4.4, 88], [1.4, 98], [-1.8, 110], [-4.6, 126]].map(([h, a], i) => Array.from({ length: 13 }, (_, j) => rowAt(P(-0.1, 0, h), f, l, { t: 0, f: 6, b: [7.0, 7.0, 6.4, 5.4][i], s: [6.2, 6.2, 5.8, 5.0][i], q: 2.4 }, a + ((360 - 2 * a) * j) / 12))), { open: true });
  for (const [a, b, c, w, long, rise, part] of [
    [5.4, 1.4, 5.6, 2.9, 7.0, 5.2, 0], [4.8, -2.4, 5.4, 2.7, 6.6, 4.6, 1], [2.6, 4.6, 5.0, 2.4, 6.6, 3.4, 2], [2.4, -4.8, 5.0, 2.4, 6.6, 3.2, 2],
    [0.8, 0.0, 7.2, 3.1, 7.6, 3.6, 2], [-1.6, 3.0, 6.4, 2.7, 6.8, 2.0, 1], [-1.6, -3.2, 6.4, 2.7, 6.8, 2.0, 0]] as const) {
    F.begin(`tuft${part}`, tuft);
    const a0 = P(a, b, c - 0.8), a1 = P(a - long * 0.42, b * 1.1, c + rise * 0.66), a2 = P(a - long, b * 1.2, c + rise);
    F.tube([a0, a1, a2], [[w * 0.8, w * 1.0], [w * 0.7, w * 0.95], [0.2, 0.3]], u, 5, { hard: true });
  }
  // THE BAND round his brow, its knot behind
  F.begin('band', red);
  F.loft([R(3.7, 0, 6.6, 7.0, 6.2, 2.4), R(4.0, 0, 7.2, 7.6, 6.8, 2.4), R(6.2, -0.1, 6.8, 7.4, 6.5, 2.4), R(6.5, -0.1, 5.6, 6.4, 5.4, 2.4)], { ringed: true });
  F.begin('knot', red);
  F.ball(P(-8.0, 0, 4.6), mul(f, 1.6), mul(l, 2.2), mul(u, 2.0), 5, 8);
  // the moustache, hanging past the corners of his mouth; the beard along his jaw
  for (const e of [1, -1]) {
    F.begin(`tache${e}`, white);
    F.tube([P(7.7, e * 0.1, -3.7), P(7.6, e * 2.1, -4.1), P(6.4, e * 4.2, -5.4), P(5.4, e * 4.9, -7.8)], [[1.3, 1.3], [1.7, 1.6], [1.6, 1.5], [0.7, 0.7]], u, 7);
  }
  F.begin('beard', white, -1.0);
  F.loft([[-3.6, 5.6, 6.1, 0.4], [-5.8, 5.6, 6.0, 0.8], [-7.8, 5.2, 5.3, 1.4], [-9.6, 3.8, 3.7, 2.2], [-10.6, 1.4, 1.4, 2.8]].map(([h, fr, w, a]) => Array.from({ length: 11 }, (_, j) => rowAt(P(a, 0, h), f, l, { t: 0, f: fr, b: 5, s: w, q: 2.5 }, -84 + (168 * j) / 10))), { open: true });
  // brows: heavy, low over the nose
  for (const e of [1, -1]) {
    F.begin(`brow${e}`, white);
    F.tube([P(6.5, e * 1.0, 2.0), P(6.5, e * 3.0, 3.0), P(5.2, e * 5.2, 3.2)], [0.8, 1.05, 0.6], u, 6);
  }
  // HIS EYES: the right dark and awake; the left milk white and blind, the scar from the brow down through it to the cheek
  const eye = (b: number, h: number): V3 => P(5.9 - Math.abs(b) * 0.16, b, h);
  F.line('face', [eye(-1.8, 1.1), eye(-4.6, 1.2)], { rgb: [38, 18, 46] }, 3);
  F.dot('face', eye(-3.9, 1.1), { rgb: [255, 250, 236] }, 3);
  F.line('face', [eye(1.8, 1.9), eye(4.8, 2.0)], { tone: 1 }, 3);
  F.line('face', [eye(1.8, 1.0), eye(4.6, 1.1)], { rgb: [218, 232, 238] }, 3);
  const cut = (a: V3, b: V3): void => { F.line('face', [a, b], { rgb: [255, 196, 172] }, 3); F.line('brow1', [a, b], { rgb: [214, 128, 108] }, 3); };
  cut(P(7.0, 2.7, 4.0), P(6.2, 3.0, 2.0)); cut(eye(3.3, 0.0), P(6.0, 4.4, -3.6));
  void pit; void ring; void mean;
}

// --- THE BAND'S ENDS -----------------------------------------------------------------------------------------------------------------------------------------
const ENDRED: Stuff = { ...red, whole: 4, airy: true };
function bandEnd(F: Form, e: End, eye: V3, _hips: V3): void {
  const i = ENDS.indexOf(e.of as (typeof ENDS)[number]);
  F.begin(`end${i}`, ENDRED);
  for (const p of e.pieces(eye)) F.flat(p.q[1] === p.q[2] ? [p.q[0], p.q[1], p.q[3]] : p.q);
}
/** THE BAND THROUGH A MOVE: `step` it with his joints every picture; the ends lag, whip and settle by themselves. `go`: how fast he himself goes, lengths a second. */
export class BandWalk {
  ends: End[] = [];
  private last: V3 | null = null;
  private t = 0;
  /** `at`: where he stands (a step he takes in a move), so that the ends feel it. `breeze`: what blows when he stands (95; in town 14). */
  step(s: Skeleton, dt: number, go: V3 = [0, 0, 0], at: V3 = [0, 0, 0], breeze = 95): void {
    const k0 = add(knotOf(s), at), from = this.last ?? k0, back = mul(s.face[0], -1), n = Math.max(1, Math.round(dt * 240)), h = dt / n;
    if (!this.ends.length) this.ends = ENDS.map((of) => new End(of, k0, back));
    for (let i = 1; i <= n; i++) {
      this.t += h;
      const g = 1 + 0.35 * Math.sin(this.t * 2.3) + 0.2 * Math.sin(this.t * 5.1), k = lerp3(from, k0, i / n);
      // (his own wind as he goes; a breeze from before him when he stands)
      const wind: V3 = [-go[0] - breeze * g, -go[1] + 12 * g, -go[2] + 0.15 * breeze * g], tr = { a: add(s.pelvis, at), b: add(s.neck, at), r: 12 };
      this.ends.forEach((e, j) => e.step(add(k, mul(s.face[2], j ? -1.2 : 0.6)), wind, tr, h));
    }
    this.last = k0;
  }
}
/** The band's ends after so many seconds in a light wind (lengths a second; the way it goes): for a still. */
export function blown(s: Skeleton, secs: number, wind: V3 = [-150, 14, 16]): End[] {
  const k = knotOf(s), back = mul(s.face[0], -1), dt = 1 / 120, tr = { a: s.pelvis, b: s.neck, r: 13 };
  return ENDS.map((of, i) => {
    const e = new End(of, k, back);
    for (let t = 0; t < secs; t += dt) { const g = 1 + 0.35 * Math.sin(t * 2.3 + i) + 0.2 * Math.sin(t * 5.1); e.step(add(k, mul(s.face[2], i ? -1.2 : 0.6)), mul(wind, g), tr, dt); }
    return e;
  });
}
void dot;
export type { Painted };
