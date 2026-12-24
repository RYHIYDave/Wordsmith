// THE GUNSLINGER (his name in the game: Spellslinger): who he is to the eye. A solid of flat pieces under one light with the heroes' own tool (art/anew_solid.ts), and
// on it what a hand draws: folds, hems, a worn brim, wire, buttons, laid on the cloth in the cloth's own places (`paint`), so that they turn and move with it.
//   An old gaunt outlaw, his weight on the back leg: a broad dark hat with one cyan stone, a grey beard to his breastbone, a cape of undyed canvas over his
//   shoulders, a long slate-blue duster grey with the road at its hem, a gun belt slant over it with two empty holsters. His guns are bone.
//   WHAT HE COUNTS hangs over his head, the cylinder of a revolver (spellslinger_fx.ts `cylinder`).
import type { Px } from '../../engine/px';
import { Solid7, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7, RGB } from '../anew_solid';
import { CANVAS3, Sheet, stage } from '../skin';
import type { Stage } from '../skin';
import { about, add, buildOf, cross, dot, heading, len, lerp3, mul, norm, solve, standing, sub, trunkOf } from '../skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../skeleton';
import { WU_RIM, WU_SPIN, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';
import { VENT } from './spellslinger_cloth';
import type { Hung } from './spellslinger_cloth';

/** HIS LENGTHS: long and thin, sixty dots with his hat as he stands. */
export const SL: Build = buildOf(57.5, 0.98, { shoulders: 0.94, chest: 0.88, waist: 0.94, hips: 0.88, limbs: 0.86, legs: 1.03, arms: 1.03, trunk: 0.97, pad: 1.4 });
export const SL_REST: Bones = standing(SL);

// --- HIS COLOURS, seven tones each, the dark going to violet
const COATC = ramp7('#12112c', '#1f2140', '#30375a', '#475478', '#647596', '#8d9eba', '#c2d0de');
const LINING = ramp7('#120e24', '#221a34', '#362a42', '#4e3e50', '#6a5660', '#8c7678', '#b49e98');
const CANVAS = ramp7('#2c2440', '#4e4256', '#76685e', '#a08e70', '#c6b48c', '#e2d4ac', '#f8f0d2');
const DUST = ramp7('#241a30', '#403040', '#64504e', '#8c725c', '#b09472', '#ceb490', '#e8d6b4');
const HAT = ramp7('#0b0816', '#17111f', '#261d28', '#382c34', '#4e4044', '#6e5c56', '#a48e76');
const DARKS = ramp7('#0e0b20', '#1b1630', '#2b2440', '#3f364e', '#584c60', '#786a78', '#a29498');
const LEATHER = ramp7('#170e20', '#2e1c28', '#4c2e2c', '#6e4632', '#946440', '#bc8c5a', '#e0ba86');
const BRASS = ramp7('#241628', '#4a3230', '#765430', '#a67c3c', '#cea654', '#ecd084', '#fff2c4');
const STEEL = ramp7('#14142a', '#2a2e48', '#4a5470', '#76849c', '#a6b4c4', '#d6e0e6', '#ffffff');
const SKIN = ramp7('#26142a', '#4a2a32', '#744a3e', '#a07054', '#c69674', '#e4be9a', '#f8e2c6');
const GREY = ramp7('#25233c', '#434260', '#6a6a82', '#9294a4', '#b8bac2', '#dadcdc', '#f6f6f0');
const BONEC = ramp7('#2a2038', '#524454', '#847264', '#b49e7e', '#dac8a0', '#f2e6c4', '#fffcec');
const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const INK7 = ramp7(...Array.from({ length: 7 }, () => '#0e0c24'));

const D = Math.PI / 180;
const sq = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0): V3 => (p[2] < least ? [p[0], p[1], least] : p);

/** How long a wand is before the hand, and behind it: two long-barrelled revolvers of bone. */
export const WAND = { fore: 18, butt: 2 } as const;
/** A wand's look: the plain one, and three others (`skin`: the bone's colours; `kind`: its end). */
export interface WandLook { id: string; kind: 'claw' | 'horn' | 'spine' | 'fork'; skin: ReturnType<typeof ramp7>; light: ReturnType<typeof ramp7> }
export const PLAIN_WAND: WandLook = { id: 'bleached', kind: 'claw', skin: BONEC, light: LIGHT };
/** THREE OTHERS: a pair of black horns with an ice-pale light; two old spines, green with age, deep teal; two forked ribs, red as rust, their light nearly white. */
export const WANDS: readonly WandLook[] = [PLAIN_WAND,
  { id: 'horn', kind: 'horn', skin: ramp7('#0c0a22', '#1a1838', '#2e2c54', '#4a4a78', '#7276a4', '#a8aed0', '#e4e8fa'), light: ramp7('#24566e', '#3a86a2', '#5cb4ca', '#8adce8', '#bef4f8', '#eafffe', '#ffffff') },
  { id: 'spine', kind: 'spine', skin: ramp7('#14202c', '#263c3e', '#40604e', '#6a8a62', '#9cb482', '#ccd8a8', '#f2f6d6'), light: ramp7('#04403e', '#08706c', '#0ea29a', '#22d2c4', '#6cf0de', '#c4fff0', '#ffffff') },
  { id: 'fork', kind: 'fork', skin: ramp7('#220c1e', '#46182a', '#76302e', '#aa5638', '#d48a54', '#f2c08a', '#fff0d0'), light: ramp7('#1a5a86', '#2c8cb8', '#4cc0de', '#86e6f4', '#c4faff', '#f0ffff', '#ffffff') },
];

/** Everything of him at one moment. The pose's spare numbers are his own: `pAz`, `pEl` the way his LEFT wand points (`wAz`, `wEl`: his right); `gale` the turn of
 * both wands round his fingers, in turns; `pt` his hat pushed over his eyes, 0 to 1; `draw` how brightly the bowls burn, 0 as ever to 1; `out` his light going out. */
export interface SlState { q: Posed; s: Skeleton; hung: Hung; wand?: WandLook; /** no wands in his hands (in town) */ bare?: boolean; /** his turning (to his left) lays his moustache back */ blown?: number; /** and flings his coat out whole, its slit closed */ whole?: boolean }
export interface SlFrame { px: Px; drawn: Drawn7; ax: number; ay: number; muzzleR: readonly [number, number]; muzzleL: readonly [number, number]; hat: readonly [number, number]; st: Stage; /** the numbers of his wands' two stuffs, the bone and the light */ stuffs: { bone: number; light: number } }

export const wandsOf = (q: Posed): { r: V3; l: V3 } => ({ r: heading(q.wAz, q.wEl), l: heading(q.pAz, q.pEl) });
/** The way a wand points once it is turned round the fingers. */
const spun = (g: V3, fd: V3, turns: number): V3 => (turns % 1 === 0 ? g : about(g, norm(cross(g, sq(fd, g)), [0, 1, 0]), turns * 360));

export function paintSpellslinger(f: SlState, side: WuSide, rim: string | null = WU_RIM, size = CANVAS3, lit?: SlState): SlFrame {
  const own = build(f, side, size);
  const still = lit && lit !== f ? build(lit, side, size) : null;
  const drawn = paint7(own.b, own.st, own.sheets, size.w, size.h, rim, still?.b);
  return { px: drawn.px, drawn, stuffs: own.stuffs, ax: own.ax, ay: size.ay, muzzleR: own.muzzleR, muzzleL: own.muzzleL, hat: own.hat, st: own.st };
}
/** HIS FACE as a hand draws it, dot by dot, from before, half turned and from the side (looking to the right; the other way it is turned over). `at`: the column of the nose's root; the second
 * row is his eyes'. A digit: a tone of his skin; g, G: grey hair, darker and lighter; k: dark; *: the small light in one eye. */
const FACES = [
  { at: 5, rows: ['11gGg1gGg11', '221*k5k1122', '33222622222', '34554624432', '23424653321', '.2gG111Gg2.'] },
  { at: 7, rows: ['1111ggG1gG1', '2221k*25k12', '33322236222', '334554265532', '223432256542', '2222gG1112..'] },
  { at: 7, rows: ['2221ggGG1...', '22211k*35...', '333222356...', '3445433466..', '2334322165..', '2222gGG111..'] },
] as const;
/** One piece of a hung cloth between strands `j` and `j + 1`, nodes `i` and `i + 1`: u across the cloth, v down it. */
function sheet(b: Solid7, name: string, m: number, P: readonly V3[][], j: number, i: number, dk: number, back: number): void {
  const u0 = j / (P.length - 1), u1 = (j + 1) / (P.length - 1), v0 = i / (P[0].length - 1), v1 = (i + 1) / (P[0].length - 1), [p, q, r, t] = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], n = norm(cross(sub(r, p), sub(t, q)), [0, 0, 1]);
  b.tri(name, m, p, q, r, dk, back, [u0, v0, u0, v1, u1, v1], n);
  b.tri(name, m, p, r, t, dk, back, [u0, v0, u1, v1, u1, v0], n);
}
function build(f: SlState, side: WuSide, size: typeof CANVAS3): { b: Solid7; st: Stage; sheets: Sheet[]; ax: number; stuffs: { bone: number; light: number }; muzzleR: [number, number]; muzzleL: [number, number]; hat: [number, number] } {
  const { q, s, hung } = f, B = SL, look = f.wand ?? PLAIN_WAND;
  const { spin, camera } = WU_SPIN[side], ax = Math.round(WU_SPIN[side].ax + (size.w - CANVAS3.w) / 2);
  const raw = stage(camera, ax, size.ay, size), sheets: Sheet[] = [], part0 = raw.part;
  raw.part = (w) => { const p = part0(w); sheets.push(p); return p; };
  const st = turnedStage(raw, spin), b = new Solid7();
  b.sun = 0.55;
  const [cf, cl, cu] = s.upper, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  const lamp = Math.max(0, 1 - q.out);

  const coatPaint = (u: number, v: number, t: number): number | readonly [number, number] => {
    // (the duster from the belt down: a crease in every hollow of its folds, deeper the nearer the belt it began; the cyan thread; the road's dust)
    const W = 18 + 38 * v, k = u * 13, near = Math.round(k / 2) * 2, d = Math.abs(k - near) * (W / 13), from = [0.02, 0.16, 0.05, 0.22, 0.08, 0.14, 0.03][(near / 2) % 7];
    const thread = v > 0.875 && v < 0.915, dusty = v > 0.79 + 0.035 * Math.sin(u * 47) + 0.02 * Math.sin(u * 113);
    if (thread) return [yarn, t > 2 ? 4 : 2];
    const crease = d < 0.62 && v > from && v < 0.9 ? -1 : 0;
    if (dusty) return [dust, Math.max(1, Math.min(6, t + crease))];
    return crease;
  };
  const capePaint = (u: number, v: number, t: number): number | readonly [number, number] => {
    // (falls of cloth from the neck: each a narrow hollow with a lit ridge beside it, all the way to the hem; a patch sewn on behind; the hem torn, the thread following it)
    const W = 8 + 34 * v, tear = 0.045 * Math.sin(u * 27) + 0.02 * Math.sin(u * 61 + 1), at = v + tear;
    if (at > 0.8 && at < 0.862) return [yarn, t > 3 ? 4 : 2];
    if (at > 0.97) return -1;
    // (the patch: a piece of saddle leather high on the right shoulder blade, small, its stitches dark at two edges only)
    const px = (u - 0.76) * W, py = (v - 0.36) * 19;
    if (px > 0 && px < 3.6 && py > 0 && py < 4) return [sewn, py > 3 || px > 2.8 ? 2 : 4];
    for (const [c, from, lean] of [[0.1, 0.3, 0.03], [0.22, 0.24, -0.03], [0.34, 0.4, 0.03], [0.46, 0.18, 0.05], [0.6, 0.18, -0.03], [0.72, 0.5, 0.03], [0.9, 0.3, 0.03]] as const) {
      if (v < from) continue;
      const d = (u - c - lean * (v - from)) * W, wide = 0.5 + 0.35 * (v - from);
      if (Math.abs(d) < wide) return t > 4 ? -2 : -1;
      if (d < 0 && d > -wide - 1.1 && t > 2) return 1;
    }
    return 0;
  };
  const under = b.stuff({ ramp: CANVAS, takes: 0 });
  const sewn = b.stuff({ ramp: LEATHER, takes: 0 });
  const yarn = b.stuff({ ramp: LIGHT, takes: 0 });
  const dust = b.stuff({ ramp: DUST, takes: 0.2 });
  const coat = b.stuff({ ramp: COATC, gain: 1.2, lift: 0.06, least: 1, seam: 0.8, whole: 4, takes: 0.35 });
  const tail = b.stuff({ ramp: COATC, gain: 1.2, lift: 0.06, least: 1, seam: 0.8, whole: 4, takes: 0.35, paint: coatPaint });
  const lining = b.stuff({ ramp: LINING, gain: 1.2, lift: -0.02, seam: 0.6, whole: 6, takes: 0 });
  const cape = b.stuff({ ramp: CANVAS, gain: 1.25, lift: -0.05, least: 2, seam: 0.5, whole: 4, takes: 0.25, paint: capePaint });
  const canvas = b.stuff({ ramp: CANVAS, gain: 1.2, lift: 0.0, least: 2, seam: 0.5, whole: 4, takes: 0.2 });
  const underCape = b.stuff({ ramp: CANVAS, gain: 0.7, lift: -0.16, least: 1, whole: 5, takes: 0 });
  const hat = b.stuff({ ramp: HAT, gain: 1.25, lift: -0.02, seam: 0.4, whole: 4, takes: 0 });
  const worn = b.stuff({ ramp: HAT, gain: 1.0, lift: 0.2, least: 4, takes: 0 });
  const darks = b.stuff({ ramp: DARKS, gain: 1.25, lift: 0.0, seam: 0.4, whole: 4, takes: 0.3 });
  const breeches = b.stuff({ ramp: DARKS, gain: 1.05, lift: -0.16, seam: 0.4, whole: 4, takes: 0.3 });
  const boot = b.stuff({ ramp: LEATHER, gain: 1.35, lift: -0.04, seam: 0.4, whole: 4, takes: 0 });
  const leather = b.stuff({ ramp: LEATHER, gain: 1.25, lift: 0.04, seam: 0.3, whole: 3, takes: 0 });
  const brass = b.stuff({ ramp: BRASS, gain: 1.2, lift: 0.12, least: 2, takes: 0 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.3, lift: 0.16, least: 3, bold: 1.8, takes: 0 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.15, lift: 0.12, least: 2, whole: 2, takes: 0.2, paint: (u, _v, t) => ((u > 0.26 && u < 0.4) || (u > 0.6 && u < 0.74) ? 2 - t : 0) });
  const wrist = b.stuff({ ramp: SKIN, gain: 1.15, lift: 0.1, least: 2, whole: 3, takes: 0.2 });
  const facing = b.stuff({ ramp: SKIN, gain: 0.8, lift: 0.06, least: 2, whole: 4, takes: 0 });
  const shaded = b.stuff({ ramp: SKIN, gain: 0.4, lift: -0.2, steps: [1, 1, 1, 1, 1, 2, 2], least: 1, whole: 3, takes: 0 });
  const grey = b.stuff({ ramp: GREY, gain: 1.1, lift: 0.08, least: 2, seam: 0.4, whole: 2, takes: 0, paint: (u, v, t) => (u > 0.2 && [0.2, 0.36, 0.52, 0.66, 0.82].some((x) => Math.abs(v - x - 0.02 * Math.sin(u * 9)) < 0.034) ? 1 - t : 0) });
  const beard = b.stuff({ ramp: GREY, gain: 1.2, lift: 0.18, least: 2, seam: 0.5, takes: 0, paint: (u, v, t) => {
    // (three strands with darker grey where they part)
    const w = (v + 0.5) % 1; return u > 0.22 && [0.4, 0.6].some((x) => Math.abs(w - x) < 0.035 + 0.02 * u) ? 2 - t : 0;
  } });
  const tache = b.stuff({ ramp: GREY, gain: 1.1, lift: 0.3, least: 5, whole: 2, takes: 0, bold: 1.4 });
  const ink = b.stuff({ ramp: INK7, takes: 0 });
  const wandS = b.stuff({ ramp: look.skin, gain: 1.3, lift: -0.04, least: 2, bold: 1.7, takes: 0 });
  // (its barrel: wire wound round it in three places)
  const barrel = b.stuff({ ramp: look.skin, gain: 1.35, lift: 0.02, least: 2, bold: 1.7, takes: 0, paint: (u, _v, t) => ([0.32, 0.6].some((w) => Math.abs(u - w) < 0.036) ? 1 - t : 0) });
  const dim = (r: typeof LIGHT): typeof LIGHT => r.map((c, i) => c.map((v, k) => Math.round(v * lamp + INK7[i][k] * (1 - lamp))) as unknown as (typeof LIGHT)[0]);
  const glow = b.stuff({ ramp: dim(look.light), takes: 0, glows: true, bold: 1.8, paint: (u, _v, t) => Math.round(u) - t });

  // --- HIS LEGS: narrow dark trousers into tall boots with a heel, a strap and a spur
  const [lH, lK, lA] = B.legR;
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, heel = L ? s.heelL : s.heelR, toe = L ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee));
    const tf = sq(foot, td), ts = norm(cross(td, tf)), sf = sq(foot, sd), ss = norm(cross(sd, sf));
    b.loft(`thigh${S}`, breeches, [[0, lH + 0.5], [0.45, lH + 0.3], [1, lK + 0.4]].map(([t, r]) => ring(lerp3(hip, knee, t), mul(tf, r * 1.06), mul(ts, r), 8)), { cap: [true, true] });
    b.loft(`knee${S}`, breeches, [[-0.05, lK + 0.45], [0.14, lK + 0.55], [0.3, lK + 0.3]].map(([t, r]) => ring(lerp3(knee, ankle, t), mul(sf, r), mul(ss, r), 8)), { cap: [true, true] });
    // (the shaft: its turned rim, the calf, the narrow ankle)
    b.loft(`rim${S}`, leather, [[0.2, lK + 1.35], [0.29, lK + 1.45]].map(([t, r]) => ring(lerp3(knee, ankle, t), mul(sf, r), mul(ss, r * 0.95), 8)), { cap: [true, true], dk: () => 0.14 });
    b.loft(`shaft${S}`, boot, [[0.28, lK + 1.0, 0.1], [0.48, lK + 1.05, 0.5], [0.8, lA + 0.7, 0.3], [1.02, lA + 0.6, 0]].map(([t, r, back]) => ring(at3(lerp3(knee, ankle, t), sf, -back), mul(sf, r), mul(ss, r * 0.94), 8)), { cap: [true, true] });
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), long = len(sub(toe, heel));
    const row = (x: number, w: number, hi: number, lo = 0): V3[] => [[-1, 0], [-0.8, 0.6], [0, 1], [0.8, 0.6], [1, 0]].map(([l, z]) => floor(at3(at3(heel, foot, x), fs, l * w, fu0, lo + z * (hi - lo)), 0.02));
    b.loft(`foot${S}`, boot, [row(-1.1, 1.5, 3.4, 1.1), row(long * 0.3, 1.7, 4.6, 1.0), row(long * 0.62, 2.0, 3.0, 0.1), row(long + 1.4, 1.6, 1.9), row(long + 3.6, 0.35, 0.9)], { cap: [true, true] });
    b.loft(`heel${S}`, darks, [row(-1.3, 1.5, 1.3), row(1.4, 1.5, 1.3)], { cap: [true, true], dk: () => -0.1 });
    b.loft(`strap${S}`, darks, [0.86, 0.96].map((t) => ring(at3(lerp3(knee, ankle, t), sf, 0.2), mul(sf, lA + 1.15), mul(ss, lA + 1.05), 8)), { dk: () => -0.05 });
    const sp = at3(at3(heel, foot, -3.4), fu0, 2.5);
    b.block(`spur${S}`, steel, at3(at3(heel, foot, -2.2), fu0, 2.4), mul(foot, 1.3), mul(fs, 0.45), mul(fu0, 0.45));
    b.block(`spur${S}`, steel, sp, mul(foot, 0.8), mul(fs, 0.35), mul(fu0, 1.2));
  }

  // --- HIS TRUNK: a dark waistcoat, the duster over it, open before, its lapels turned
  const [ribs, belly, pel] = trunkOf(B, s);
  const up = (o: { c: V3; r: readonly [V3, V3, V3]; h: V3 }, k: number): V3 => add(o.c, mul(o.r[2], o.h[2] * k));
  b.loft('hips', breeches, [ring(up(pel, 0.6), mul(hf, B.waistDeep + 0.3), mul(hl, B.waistHalf + 0.3), 8), ring(up(pel, -0.2), mul(hf, B.pelvisDeep + 0.4), mul(hl, B.pelvisHalf + 0.4), 8), ring(add(s.pelvis, mul(hu, -3.2)), mul(hf, B.pelvisDeep - 0.6), mul(hl, B.pelvisHalf - 0.6), 8)], { cap: [true, true] });
  const TR = [
    [add(s.neck, mul(cu, -0.5)), cf, 2.6, cl, 3.6],
    [up(ribs, 0.55), cf, B.ribDeep * 0.95, cl, B.shoulderHalf * 0.68],
    [up(ribs, 0.0), cf, B.ribDeep + 0.3, cl, B.ribHalf + 0.8],
    [lerp3(up(ribs, -0.7), belly.c, 0.6), norm(add(cf, s.belly[0])), B.waistDeep + 0.5, norm(add(cl, s.belly[1])), B.waistHalf + 0.7],
    [add(s.waist, mul(hu, -0.6)), hf, B.waistDeep + 0.8, hl, B.waistHalf + 0.8],
  ] as const;
  b.loft('vest', darks, TR.map(([c, x, a, y, w]) => ring(c, mul(x, a), mul(y, w), 10)), { cap: [true, true] });
  const round = (i: number, deg: number, o: number): V3 => { const [c, x, a, y, w] = TR[i]; return at3(c, x, Math.cos(deg * D) * (a + o), y, Math.sin(deg * D) * (w + o)); };
  b.loft('body', coat, [1, 2, 3, 4].map((i) => Array.from({ length: 13 }, (_, j) => round(i, 30 + j * 25, 0.55))), { open: true, back: lining });
  for (const e of [1, -1]) {
    // (a lapel: from the back of the neck down the coat's edge, broad at the breast with its notch, to nothing at the belt; a tone lighter, dark under it)
    const at = (i: number, deg: number, o: number): V3 => round(i, e * deg, o);
    b.loft(`lapel${e}`, coat, [[at(0, 70, 1.6), at(0, 24, 1.4)], [at(1, 62, 2.0), at(1, 26, 1.6)], [at(2, 56, 2.0), at(2, 22, 1.7)], [at(3, 40, 1.7), at(3, 24, 1.6)], [at(4, 31, 1.4), at(4, 28, 1.4)]].map((r) => (e > 0 ? r : [...r].reverse())), { open: true, back: coat, dk: () => 0.17 });
  }
  for (const [i, t] of [[1, 0.6], [2, 0.3], [2, 0.95], [3, 0.6]] as const) b.dot(lerp3(round(i, 4, 0.1), round(i + 1, 4, 0.1), t), brass, 4, 'vest', 0, 0, 3);
  // THE DUSTER from the belt down, in folds: every other strand stands out, the one beside it in
  const folded = (C: V3[][], out: number, into: number, begin: number, mid: V3): V3[][] => { const nK = C[0].length; return C.map((r, j) => { const a = C[Math.max(0, j - 1)], c = C[Math.min(C.length - 1, j + 1)]; return r.map((p, i) => { const o = norm(cross(norm(sub(c[i], a[i])), norm(sub(r[Math.min(nK - 1, i + 1)], r[Math.max(0, i - 1)]))), [0, 0, 1]), v = sub(p, mid), way = dot(o, v) >= 0 ? 1 : -1; return floor(add(p, mul(o, way * (j % 2 ? out : into) * Math.min(1, i / begin))), 0.3); }); }); };
  const C = hung.coat, nK = C[0].length, pt = folded(C, 0.95, -0.25, 3, s.waist);
  const FOLD = [0, 0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
  for (let j = 0; j + 1 < C.length; j++) for (let i = 0; i + 1 < nK; i++) if (j !== VENT || i < 1 || f.whole) sheet(b, `tail${FOLD[j]}`, tail, pt, j, i, j % 2 ? 0.03 : -0.03, lining);
  for (const i of [1, 2, 3]) b.dot(at3(lerp3(pt[0][i], pt[1][i], 0.35), hu, 0.6), brass, 4, 'tail0', 0, 0, 3);
  // THE GUN BELT, slant over the hips, its buckle, and two empty holsters that lie on the coat
  const beltAt = (deg: number, y: number, o: number): V3 => at3(at3(add(s.waist, mul(hu, -1.4 - 1.5 * Math.sin((deg + 20) * D) * -1 + y)), hf, Math.cos(deg * D) * (B.waistDeep + 2.9 + o)), hl, Math.sin(deg * D) * (B.waistHalf + 2.9 + o));
  b.loft('belt', leather, [0.95, -0.95].map((y) => Array.from({ length: 16 }, (_, j) => beltAt(j * 22.5, y, y > 0 ? 0 : 0.5))), {});
  // (a cartridge belt: a brass case in every loop, behind and at both sides)
  for (let k = 0; k < 15; k++) { const deg = 62 + k * 17; b.dot(beltAt(deg, 0.35, 0.8), brass, k % 2 ? 4 : 5, 'belt', 0, 0, 3); b.dot(beltAt(deg, 0.35, 0.8), brass, 2, 'belt', 0, 1, 3); }
  b.block('buckle', brass, beltAt(4, 0, 0.9), mul(hl, 1.25), mul(hu, 1.15), mul(hf, 0.4), 0.1);
  for (const [e, jj] of [[1, 3], [-1, 10]] as const) {
    const deg = e * 100, top = beltAt(deg, -0.4, 0.7), low = lerp3(pt[jj][1], pt[jj][2], 0.8), out = norm(sub(top, s.waist)), o1 = norm([out[0], out[1], 0], out), wide = norm(cross([0, 0, 1], o1)), way = norm(sub(add(low, mul(o1, 1.3)), top), [0, 0, -1]);
    const H2 = (t: number, w: number, dep: number): V3[] => ring(at3(at3(top, way, t), o1, 0.7), mul(wide, w), mul(sq(o1, way), dep), 6);
    b.loft(`holster${e}`, leather, [H2(-0.4, 1.9, 1.0), H2(2.6, 1.8, 1.1), H2(6.2, 1.25, 0.8), H2(7.2, 0.8, 0.6)], { cap: [false, true], dk: (i) => (i ? -0.05 : 0.1) });
    b.loft(`mouth${e}`, ink, [H2(-0.35, 1.3, 0.55), H2(-0.5, 0.2, 0.1)], { cap: [false, true] });
  }

  // --- HIS ARMS
  const [aS, aE, aW] = B.armR;
  const muzzles: Record<'L' | 'R', V3> = { L: s.handL, R: s.handR };
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hand = L ? s.handL : s.handR;
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf)), vf = sq(bend, fd), vs = norm(cross(fd, vf));
    b.loft(`upper${S}`, coat, [[0, aS - 0.1], [0.5, aS + 0.2], [1, aE + 0.6]].map(([t, r]) => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r), 8)), { cap: [true, true] });
    const fore = (t: number, r: number, n = 8): V3[] => ring(lerp3(el, hand, t), mul(vf, r), mul(vs, r), n);
    // (a sleeve pushed into folds behind the elbow, and its cuff turned back)
    b.loft(`fore${S}`, coat, [fore(-0.1, aE + 0.6), fore(0.06, aE + 1.0), fore(0.18, aE + 0.65), fore(0.3, aE + 0.95), fore(0.44, aW + 0.85), fore(0.56, aW + 0.95)], { cap: [true, true], dk: (i) => [0, 0.05, -0.1, 0.06, -0.06][i] });
    b.loft(`cuff${S}`, coat, [fore(0.52, aW + 1.45), fore(0.72, aW + 1.85), fore(0.74, aW + 0.7)], { cap: [true, true], dk: () => 0.16 });
    if (!L) b.loft('patch', leather, [-0.75, 0, 0.75].map((a) => [-1, 0, 1].map((c) => at3(at3(at3(lerp3(el, sh, 0.02), fd, 0.9 + a * 2.2), vs, c * 1.7), vf, aE + 1.35 - Math.abs(c) * 0.75 - Math.abs(a) * 0.25))), { open: true, back: leather, dk: () => 0.06 });
    // the hand: a glove without fingers, four fingers round the grip
    const turns = f.bare ? 0 : q.gale, az = L ? q.pAz : q.wAz, el0 = L ? q.pEl : q.wEl, aim = L ? heading(q.pAz, q.pEl) : s.point;
    const over0: V3 = [-Math.sin(el0 * D) * Math.cos(az * D), -Math.sin(el0 * D) * Math.sin(az * D), Math.cos(el0 * D)];
    const axis = norm(cross(aim, sq(fd, aim)), [0, 1, 0]);
    const g = f.bare ? norm(cross(fd, bend), cl) : spun(aim, fd, turns), top = f.bare ? fd : turns % 1 === 0 ? sq(over0, aim) : about(sq(over0, aim), axis, turns * 360), side = norm(cross(top, g));
    b.loft(`wrist${S}`, wrist, [fore(0.7, aW + 0.05), fore(0.9, aW)], { cap: [true, true] });
    // (the fist: tall along the grip, which hangs from the barrel; its knuckles before, its back glove)
    const fist = (z: number, w: number): V3[] => [[-1.7, -1.35], [-1.9, 0], [-1.7, 1.35], [0.5, 1.75], [2.0, 1.2], [2.3, 0], [2.0, -1.2], [0.5, -1.75]].map(([x, y]) => at3(at3(hand, top, z), g, x * w - 0.3 - z * 0.12, side, y * w));
    const Z = [1.9, 0.6, -0.8, -2.2], rows = [fist(Z[0], 0.86), fist(Z[1], 1.02), fist(Z[2], 1.0), fist(Z[3], 0.82)];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) { const k = (j + 1) % 8, fingers = j >= 3 && j <= 6; b.quad(`fist${S}`, fingers ? skin : leather, rows[i][j], rows[i + 1][j], rows[i + 1][k], rows[i][k], fingers ? 0.05 : -0.04, -1, [i / 3, 0, (i + 1) / 3, 1]); }
    for (const [r, d] of [[rows[0], 0.1], [rows[3], -0.1]] as const) for (let j = 1; j + 1 < 8; j++) b.tri(`fist${S}`, leather, r[0], r[j], r[j + 1], d);
    if (!f.bare) muzzles[S] = gun(b, { bone: wandS, barrel, glow, ink }, hand, g, top, look.kind, q.draw, lamp, L ? 'a' : 'b');
  }

  // --- THE CAPE: one piece of undyed canvas from his throat to his elbows, in folds from the neck, its hem ragged; the thong it is tied with
  const P0 = folded(hung.cape, 1.15, -0.45, 4, s.ribs), cN = P0[0].length;
  const P = P0.map((r, j) => r.map((p, i) => (i === cN - 1 ? add(p, mul(norm(sub(p, r[i - 1])), [1.3, -1.4, 1.6, -0.8, 1.9, -1.5, 1.1, -1.8, 1.7, -0.7, 1.5, -1.5, 1.0][j])) : p)));
  for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i + 1 < cN; i++) sheet(b, `cape${j >> 1}`, cape, P, j, i, j % 2 ? 0.02 : -0.02, underCape);
  // (what is thrown back over his right shoulder: a thick roll of it from the throat over the shoulder down behind)
  const T0 = s.shoulderR, roll = [at3(s.neck, cf, 2.9, cl, -0.6, cu, 1.0), at3(lerp3(s.neck, T0, 0.5), cf, 2.6, cu, 2.6), at3(lerp3(s.neck, T0, 0.72), cf, -0.4, cu, 3.5), at3(lerp3(s.neck, T0, 0.74), cf, -3.4, cu, 1.6), lerp3(P[cN ? P.length - 1 : 0][3], P[P.length - 1][4], 0.5)];
  b.loft('throw', canvas, roll.map((c, i) => { const w = norm(sub(roll[Math.min(4, i + 1)], roll[Math.max(0, i - 1)])), o = sq(cu, w), r = [0.9, 1.5, 1.8, 1.7, 0.9][i]; return ring(c, mul(o, r * 0.8), mul(norm(cross(w, o)), r), 8); }), { cap: [true, true], dk: (_i, j) => (j % 3 ? 0.05 : -0.16) });
  // (its collar, a low roll of the same cloth round the neck)
  b.loft('roll', underCape, [ring(at3(s.neck, cu, 2.9, cf, 0.2), mul(cf, 2.5), mul(cl, 2.5), 10), ring(at3(s.neck, cu, 2.2, cf, 0.2), mul(cf, 3.1), mul(cl, 3.1), 10), ring(at3(s.neck, cu, 1.2, cf, 0.2), mul(cf, 3.2), mul(cl, 3.4), 10)], { dk: () => 0.24 });

  // (in town: both crossed on his back, the lights up behind his shoulders, over the coat and under his hair)
  if (f.bare) for (const e of [1, -1]) {
    const g = norm(at3([0, 0, 0], cu, 0.86, cl, e * 0.56)), mid0 = at3(lerp3(s.ribs, s.neck, 0.18), cf, -(B.ribDeep + 3.1 + (e > 0 ? 1.5 : 0)));
    gun(b, { bone: wandS, barrel, glow, ink }, at3(mid0, g, -4.5), g, mul(cf, -1), look.kind, 0, lamp, e > 0 ? 'a' : 'b');
  }

  // --- HIS HEAD: gaunt and brown, a hooked nose, eyes deep under the brim, a grey beard to his breastbone, and the hat
  const R: V3 = [B.headR[0] * 1.2, B.headR[1] * 1.2, B.headR[2] * 1.26], hd = at3(s.head, fu, 1.7, ff, 1.5), H = (x: number, y: number, z: number): V3 => at3(hd, ff, x * R[0], fl, y * R[1], fu, z * R[2]);
  b.loft('neck', wrist, [ring(at3(s.neck, cu, 0.4), mul(cf, 1.8), mul(cl, 1.8), 6), ring(H(-0.05, 0, -0.4), mul(ff, 1.8), mul(fl, 1.8), 6)], { dk: () => -0.12 });
  // (from his chin up: how high, how far forward, how far back, how wide: hollow cheeks under high cheekbones; over them the brim's shade in one clean edge)
  const skull = (rows: readonly (readonly [number, number, number, number])[]): V3[][] => rows.map(([u, f0, k, w]) => [[f0, 0], [f0 * 0.93, w * 0.5], [f0 * 0.5, w * 0.94], [(f0 + k) / 2 - 0.15, w], [k, w * 0.5], [k, -w * 0.5], [(f0 + k) / 2 - 0.15, -w], [f0 * 0.5, -w * 0.94], [f0 * 0.93, -w * 0.5]].map(([x, y]) => H(x, y, u)));
  b.loft('face', facing, skull([[-1.5, 0.86, 0.1, 0.4], [-1.05, 0.92, -0.4, 0.66], [-0.6, 0.84, -0.7, 0.74], [-0.18, 0.98, -0.95, 1.02], [0.46, 0.96, -0.95, 0.98]]), { cap: [true, false], dk: (i) => [0, -0.06, -0.12, 0.1][i] });
  b.loft('face', shaded, skull([[0.46, 0.96, -0.95, 0.98], [1.05, 0.8, -0.8, 0.85]]), { cap: [false, true] });
  // (the nose: out from the brow, a bump, and down to a hook)
  const root = H(0.96, 0, 0.2), N = [H(0.96, 0, 0.34), H(1.62, 0, -0.04), H(1.96, 0, -0.5), H(1.44, 0, -0.76)];
  for (const e of [1, -1]) { const e0 = H(0.92, e * 0.2, 0.3), e1 = H(0.86, e * 0.36, -0.6), q4 = (x: V3, y: V3, z: V3, d: number): void => { if (e > 0) b.tri('face', facing, x, y, z, d); else b.tri('face', facing, x, z, y, d); }; const d = 0.05; q4(N[0], N[1], e0, d); q4(e0, N[1], e1, d); q4(N[1], N[2], e1, d + 0.04); q4(N[2], N[3], e1, -0.1); }
  // the hair behind his ears, down to the collar
  b.loft('mane', grey, [[0.5, 1.02], [-0.3, 1.08], [-0.95, 1.08], [-1.5, 1.0]].map(([u, r], i) => [108, 126, 148, 180, 212, 234, 252].map((d, j) => H(Math.cos(d * D) * r * 1.02 - 0.05, Math.sin(d * D) * r * 1.06, u - (i === 3 ? (j % 2 ? 0.4 : 0) : 0)))), { open: true, back: grey, dk: (_i, j) => (j % 2 ? 0.08 : -0.12) });
  // THE BEARD: three strands from his jaw down over the cape's knot to the breastbone, the middle one longest, darker grey where they part
  const blown = f.blown ?? 0, breast = at3(s.ribs, cf, B.ribDeep + 2.7, cu, 3.4);
  const air = f.blown ? 0 : 1.5, chin = H(0.62, 0, -0.9), end = at3(at3(breast, cl, -blown * 6 - air, cu, blown * 5), cf, -blown * 1.5), bow = (t: number, out: number): V3 => at3(lerp3(chin, end, t), ff, out);
  const mass = (c: V3, deep: number, w: number): V3[] => ring(c, mul(ff, deep), mul(fl, w), 10);
  b.loft('beard', beard, [ring(H(0.32, 0, -0.52), mul(ff, R[0] * 0.66), mul(fl, R[1] * 1.0), 10), mass(bow(0.12, 0.5), 2.3, 2.75), mass(bow(0.42, 1.1), 2.0, 2.6), mass(bow(0.72, 0.7), 1.4, 1.95)], { cap: [false, true] });
  for (const [y, w, more] of [[0.5, 1.1, 0.95], [1.7, 0.85, 0.55], [-1.4, 0.95, 1.05]] as const) b.loft('beard', beard, [mass(at3(bow(0.66, 0.7), cl, y * 0.8), 1.2, w), mass(at3(lerp3(chin, end, 0.72 + 0.36 * more), cl, y * 1.5), 0.25, 0.25)], { cap: [false, true], dk: () => (y ? -0.05 : 0.04) });
  // (the moustache over it, lighter, drooping to both sides: his mouth is somewhere under it)
  for (const e of [1, -1]) b.loft('tache', tache, ([[1.36, 0.06, -0.74, 0.24], [1.3, 0.46, -0.86, 0.3], [1.14, 0.9, -1.2, 0.24], [1.02, 1.0, -1.62, 0.04]] as const).map(([x0, y0, z0, r], i) => { const w = blown * [0, 0.12, 0.45, 0.8][i]; return [x0 - w * 0.55, y0 * e - w * 0.9, z0 + w * 0.8, r] as const; }).map(([x, y, z, r]) => [H(x + r * 0.6, y, z), H(x, y + r * e, z + r * 0.4), H(x - r, y, z), H(x, y - r * e, z - r * 0.5)]), { cap: [true, true], dk: () => (e > 0 ? 0.04 : -0.04) });
  // WHAT IS DRAWN ON IT, by hand, for each way his head is turned to us (FACES): the brow, the narrow eyes, the nose's ridge, the cheekbone and its hollow
  const across = st.seen(ff)[0], turned = Math.atan2(across, dot(norm([ff[0], ff[1], 0]), norm([st.eye[0], st.eye[1], 0]))) / D, way = Math.abs(turned) < 24 ? 0 : Math.abs(turned) < 66 ? 1 : 2, F = FACES[way];
  if (Math.abs(turned) < 118) F.rows.forEach((r, y) => [...r].forEach((c, x) => {
    const dx = (x - F.at) * (turned < 0 && way ? -1 : 1), t = Number(c);
    if (c === '.') return;
    const [m, tone] = c === 'k' ? [ink, 0] : c === '*' ? [yarn, 4] : c === 'g' ? [grey, 3] : c === 'G' ? [grey, 5] : [facing, t];
    b.dot(root, m, tone, 'face', dx, y - (way === 2 ? 0 : 1), 9);
  }));

  // THE HAT: worn low; a broad brim dipped before the eyes and curled a little at the sides, its edge worn light; a pinched crown; a leather band with one stone
  const push = q.pt, tip = (7 - 32 * push) * D;
  const hatU = norm(at3([0, 0, 0], fu, Math.cos(tip), ff, -Math.sin(tip))), hatF = norm(cross(fl, hatU));
  const seat = at3(hd, fu, R[2] * (1.04 - 0.72 * push) + 1.2, ff, -R[0] * (0.14 - 0.3 * push));
  const oval = (r: number, w: number, y: number, brim = 0): V3[] => Array.from({ length: 16 }, (_, j) => { const a = ((j + 0.5) / 16) * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a); return floor(at3(at3(seat, hatF, c * r * (c > 0 ? 0.76 : 0.95)), fl, n * w, hatU, y + brim * (1.7 * n * n * n * n - (c > 0 ? 1.0 * c * c : 0.4 * c * c))), 0.2); });
  const BR = 10.2, BW = 10.9;
  b.loft('brim', hat, [oval(4.5, 4.2, 1.0), oval(7.6, 7.8, 0.75, 0.4), oval(BR, BW, 0.85, 1.0)], { dk: (i) => (i ? 0.06 : -0.04) });
  b.loft('brimedge', worn, [oval(BR, BW, 0.85, 1.0), oval(BR + 0.15, BW + 0.15, 0.2, 1.0)], {});
  b.loft('underbrim', hat, [oval(BR, BW, 0.1, 1.0), oval(3.6, 3.6, -0.2)], { dk: () => -0.25 });
  // (the crown: pinched before on both sides, a crease along its top)
  const crown = (y: number, r: number, w: number, pinch: number): V3[] => Array.from({ length: 16 }, (_, j) => { const a = ((j + 0.5) / 16) * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a), k = c > 0 ? 1 - pinch * Math.min(1, c * 1.5) * (1 - 0.5 * c) : 1; return at3(at3(seat, hatF, c * r), fl, n * w * k, hatU, y + pinch * 1.4 * (c > 0.4 ? 0.6 : c < -0.5 ? 0.3 : 0)); });
  b.loft('crown', hat, [crown(0.7, 5.0, 4.6, 0), crown(3.2, 4.8, 4.3, 0.16), crown(6.6, 4.3, 3.6, 0.5)], { dk: () => 0.03 });
  b.loft('crowntop', hat, [crown(6.6, 4.3, 3.6, 0.5), crown(6.3, 3.4, 2.1, 0.4), crown(5.0, 2.8, 0.5, 0)], { dk: (i) => (i ? -0.16 : 0.12) });
  b.loft('band', leather, [crown(1.0, 5.2, 4.8, 0), crown(2.6, 5.05, 4.6, 0.1)], { dk: () => 0.02 });
  const gem = at3(at3(seat, hatF, 5.3), hatU, 1.8);
  b.ball('gem', yarn, gem, mul(hatF, 0.5), mul(fl, 0.95), mul(hatU, 0.95), 4, 6, 0.1);
  const m = (p: V3): [number, number] => { const [x, y] = st.at(p); return [x - ax, y - size.ay]; };
  return { b, st, sheets, ax, stuffs: { bone: wandS, light: glow }, muzzleR: m(muzzles.R), muzzleL: m(muzzles.L), hat: m(at3(seat, hatU, 6)) };
}

/** ONE WAND: in outline a long-barrelled revolver, all of it bone. The hand is on its curved grip; `g` the way it points, `top` the way its back is turned. A frame with a hammer and a
 * guard, a slim straight barrel wound with wire, and at its mouth a small crown of four prongs that holds the light. Gives back where the light sits. */
export function gun(b: Solid7, m: { bone: number; barrel: number; glow: number; ink: number }, hand: V3, g: V3, top: V3, kind: WandLook['kind'], burn: number, lamp: number, which: string): V3 {
  const side = norm(cross(top, g)), P = (x: number, z: number, y = 0): V3 => at3(hand, g, x, top, z, side, y), axis = 2.7;
  const slab = (x: number, z: number, w: number, hx: number): V3[] => [P(x + hx, z, w), P(x + hx, z, -w), P(x - hx, z, -w), P(x - hx, z, w)];
  // (the grip: down out of the fist, curling back)
  b.loft('grip' + which, m.bone, [slab(-0.4, 2.2, 0.9, 1.4), slab(-0.9, 0, 0.9, 1.3), slab(-1.6, -2.6, 0.95, 1.2), slab(-2.7, -4.2, 0.8, 1.2)], { cap: [true, true] });
  // (frame, hammer, guard)
  b.loft('frame' + which, m.bone, [slab(-0.2, 1.7, 1.0, 2.0), slab(0.4, 3.7, 1.0, 2.6)], { cap: [true, true] });
  b.loft('frame' + which, m.bone, [slab(-2.0, 3.0, 0.5, 0.8), slab(-3.0, 4.9, 0.4, 0.55)], { cap: [true, true], dk: () => 0.1 });
  b.block('guard' + which, m.bone, P(3.2, 0.7), mul(g, 0.5), mul(top, 0.9), mul(side, 0.4));
  const ringAt = (x: number, r: number): V3[] => ring(P(x, axis), mul(top, r), mul(side, r), 6);
  b.loft('barrel' + which, m.barrel, [ringAt(2.6, 1.75), ringAt(5.4, 1.75), ringAt(5.6, 1.1), ringAt(WAND.fore - 3.6, 1.0), ringAt(WAND.fore - 2.4, 1.0)], { cap: [true, true] });
  const c = P(WAND.fore, axis), k = kind === 'claw' ? 4 : kind === 'horn' ? 2 : kind === 'spine' ? 4 : 2, far = kind === 'horn' ? 4.4 : kind === 'fork' ? 3.6 : 1.9;
  if (kind !== 'claw') for (let i = 0; i < k; i++) {
    const a = ((i + 0.5) / k) * 2 * Math.PI, o = add(mul(top, Math.cos(a)), mul(side, Math.sin(a))), t = norm(cross(g, o));
    const row = (x: number, r: number, w: number): V3[] => [at3(P(x, axis), o, r + w), at3(P(x, axis), o, r, t, w), at3(P(x, axis), o, r - w), at3(P(x, axis), o, r, t, -w)];
    b.loft('crown' + which, m.bone, [row(WAND.fore - 2.4, 0.8, 0.45), row(WAND.fore - 0.6, 1.3, 0.36), row(WAND.fore + far, 1.05, 0.1)], { cap: [true, true] });
  }
  // (the plain one: the barrel's own round mouth, a turned rim, and the light down in it)
  if (kind === 'claw') b.loft('crown' + which, m.bone, [ringAt(WAND.fore - 2.4, 1.0), ringAt(WAND.fore - 2.2, 1.4), ringAt(WAND.fore - 0.5, 1.4), ringAt(WAND.fore - 0.6, 0.9)], { cap: [true, true] });
  const r = (1.1 + 0.35 * burn) * (0.35 + 0.65 * lamp), at = b.tris.length;
  b.ball('drop' + which, m.glow, c, mul(top, r), mul(side, r), mul(g, r * 1.2), 4, 6);
  // (white in its middle toward the light, cyan round it)
  for (const t of b.tris.slice(at)) (t.uv as unknown as number[]).fill(t.n[2] > 0.8 ? 6 : t.n[2] > -0.3 ? 4 : 3);
  if (lamp > 0.3) b.glows.push({ a: c, b: c, r: 6 + 3 * burn, k: 0.9 });
  return c;
}
/** (for who lays a wand on a page: tools/heroes6_spellslinger_bake.ts fx) */
export function wand(b: Solid7, bone: number, glow: number, hand: V3, g: V3, side: V3, kind: WandLook['kind'], burn: number, lamp: number, which = 'a'): V3 {
  return gun(b, { bone, barrel: bone, glow, ink: bone }, hand, g, norm(cross(g, side)), kind, burn, lamp, which);
}
export { solve };
