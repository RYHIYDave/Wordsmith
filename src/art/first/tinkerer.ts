// THE TINKERER DRAWN LARGE (27 December 2026; “they just need to be the most exciting thing in the game”): the same woman, a quarter larger, on bones of her
// own (tinkerer_bones.ts), built piece by piece and painted by tinkerer_paint.ts. NOTHING OF HER OLD PICTURE IS IN IT; what is kept is what she wears and is:
// wild red hair, goggles, blue overalls, the big wrench, the pack on her back, a mischief of an engineer.
//   FOUR GREAT PATCHES: red hair tied high into one heavy tail (tinkerer_mane.ts moves it), blue overalls, a slab of bright iron, bare elbows and slim tan gloves. On her back a small
//   steam engine: a riveted boiler, a crooked pipe that puffs, a flywheel that turns (`wheel`) and answers what she does.
//   THE LINE of all heroes is round her and between her parts (tinkerer_paint.ts `line`; `sheafOf` says which parts share one).
//   The wrench is in her RIGHT hand; every side is the same woman turned on the floor (`camera`), nothing is ever mirrored.
import { FRIEND_RIM } from '../hero3_knight';
import type { Skeleton, V3 } from '../skeleton';
import { trunkOf } from '../skeleton';
import { Form, add, at3, bump, camera, clamp, cross, dot, len, lerp3, mean, mul, norm, paint, rgb, ring, sq, step, sub, tones } from './tinkerer_paint';
import type { Cam, Dots, Look, Painted, RGB, Stuff } from './tinkerer_paint';
import { TF_BODY as B, TF_PACK, TF_WRENCH, mouthOf, onPack } from './tinkerer_bones';
import type { Thrown } from './tinkerer_bones';
import { Mane } from './tinkerer_mane';
import type { Lock } from './tinkerer_mane';

/** The picture she is painted on, and the floor point under her. */
export const TF_CANVAS = { w: 280, h: 240, ax: 140, ay: 170 };
/** Her eight sides: turned so many degrees to her left (the game's, art/warrior_up.ts WU_SPIN). */
export const TF_SIDES = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 } as const;
export type TfSide = keyof typeof TF_SIDES;

// --- WHAT SHE IS MADE OF: darkest first, a good step apart ---------------------------------------------------------------------------------------
const HAIR = tones('#3a0a2e', '#7c122e', '#c22420', '#f2501c', '#ff8c38', '#ffd082');
const DENIM = tones('#12143e', '#1e2c6c', '#2c52a6', '#4a84d8', '#8cbef2', '#d8eeff');
const SHIRT = tones('#1c1e50', '#3c4884', '#7088c0', '#aac6e8', '#e0f0fc', '#ffffff');
const SKIN = tones('#5c2242', '#a04c50', '#de8a6c', '#fabc94', '#ffe4c8');
const TAN = tones('#2c1028', '#5c2c2c', '#98542c', '#d08c40', '#f4c06c', '#ffe8b0');
const BOOT = tones('#1a0c24', '#38182c', '#64302c', '#965636', '#c88a54', '#f0c48c');
const STRAP = tones('#1e0c22', '#40192a', '#6e3428', '#a05c34', '#cc8c50', '#ecc088');
const IRON = tones('#1c1a40', '#454a72', '#848cac', '#c2ccdc', '#f0f5f8', '#ffffff');
const BLACK = tones('#100e2c', '#1e2048', '#343a6c', '#566092', '#8c9ac4', '#d0dcf0');
const BOILER = tones('#0c1a2c', '#12323c', '#1e5450', '#3a7e66', '#78b084', '#cce8b4');
const BRASS = tones('#30122a', '#6a301e', '#ac661c', '#e8a82a', '#ffe070', '#fffcd8');
const GLASS = tones('#0a1c44', '#0e3e68', '#1c7c98', '#54d4dc', '#d4fffa', '#ffffff');
const DARK = tones('#0e0a26', '#0e0a26', '#16103a', '#1e1848');

const cloth = (lit0: number, lit1: number, dark0: number) => (d: Look): number => {
  const lit = lit0 + lit1 * d.nl, dark = dark0 + 0.55 * clamp(d.ny) + 0.45 * clamp(-d.nx) + 0.2 * d.nz;
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.8 * d.occ;
};
/** Metal: lit planes nearly white, a narrow middle, a dark that keeps its form, a breath of the floor thrown back on the side away from the light. */
const metal = (lit0: number, lit1: number, base = 0.6) => (d: Look): number => {
  const lit = lit0 + lit1 * d.nl + 0.4 * step(0.86, 0.96, d.nl), dark = base + 0.8 * clamp(0.7 * d.ny + 0.4 * d.nz) + (d.nx > 0.2 ? 0.6 * step(0.3, 0.8, 1 - d.nz) : 0);
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.7 * d.occ;
};
const hair: Stuff = { tones: HAIR, shade: (d) => { const lit = 1.7 + 2.5 * d.nl, dark = 1.0 + 0.7 * clamp(d.ny) + 0.4 * clamp(-d.nx); return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.5 * d.occ; }, rim: 0.8, under: 0.9, whole: 4 };
const denim: Stuff = { least: 1, tones: DENIM, shade: cloth(1.6, 2.5, 1.4), rim: 0.6, under: 1.3, whole: 5 };
const patch: Stuff = { tones: DENIM, shade: (d) => cloth(1.6, 2.5, 1.4)(d) + 0.9, rim: 0.3, under: 0.5, whole: 4 };
const shirt: Stuff = { tones: SHIRT, shade: cloth(1.7, 2.5, 1.2), rim: 0.5, under: 0.9, whole: 4 };
const skin: Stuff = { tones: SKIN, shade: cloth(1.6, 2.1, 1.2), rim: 0.3, under: 0.6, whole: 3 };
const face: Stuff = { tones: SKIN, shade: (d) => { const lit = 1.9 + 1.9 * d.nl, dark = 1.7 + 0.4 * clamp(d.ny); return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.4 * d.occ; }, rim: 0, under: 0.7, whole: 3, least: 1 };
const tan: Stuff = { tones: TAN, shade: cloth(1.8, 2.4, 1.1), rim: 0.6, under: 0.8, whole: 3 };
// (her arms stand before a dark engine and under a shaft: in the shade they keep their middle tones, so that arm and engine are told apart by light)
const sleeve: Stuff = { ...shirt, least: 1, shade: cloth(1.9, 2.4, 1.9) }, bare: Stuff = { ...skin, least: 1, shade: cloth(1.9, 2.1, 2.1) }, glove: Stuff = { ...tan, least: 2, shade: cloth(2.1, 2.4, 2.7), whole: 2 };
const boot: Stuff = { tones: BOOT, shade: cloth(1.4, 2.6, 0.9), rim: 0.7, under: 0.8, whole: 4 };
const sole: Stuff = { tones: BOOT, shade: () => 1, rim: 0, under: 0, whole: 2 };
const strap: Stuff = { tones: STRAP, shade: cloth(1.4, 2.3, 0.9), rim: 0.4, under: 0.5, whole: 3, bold: 1.3 };
/** The broad sides of the wrench: steel, not chalk; the light is on its edges. */
const flat: Stuff = { tones: IRON, shade: (d) => metal(1.75, 1.75, 1.6)(d), rim: 0, under: 0.6, whole: 5 };
/** The deeper face of its head, within the rim. */
const panel: Stuff = { ...flat, least: 1, most: 2, shade: (d) => metal(1.75, 1.75, 1.6)(d) - 0.85 };
const inner: Stuff = { tones: IRON, shade: (d) => 0.5 + 0.9 * d.nl * d.sun, rim: 0, under: 0, whole: 2 };
const iron: Stuff = { tones: IRON, shade: metal(1.75, 2.15, 1.2), rim: 1.2, under: 0.8, whole: 4, bold: 1.2 };
const black: Stuff = { tones: BLACK, shade: metal(1.5, 2.6, 1.2), rim: 0.9, under: 0.8, whole: 4 };
const boiler: Stuff = { tones: BOILER, shade: metal(1.5, 2.6, 1.4), rim: 0.9, under: 0.8, whole: 5 };
const brass: Stuff = { tones: BRASS, shade: metal(1.7, 2.7, 1.5), rim: 0.8, under: 0.7, whole: 3, bold: 1.3 };
const cup: Stuff = { ...brass, most: 4 };
const glass: Stuff = { tones: GLASS, shade: (d) => (d.tag ? 4 : 1), whole: 1, bold: 1.5, under: 0 };
/** The eye of a folded turret: a friend's cyan, a light in it. */
const lens: Stuff = { tones: GLASS, shade: (d) => (d.tag ? 5 : 3), whole: 1, bold: 1.6, under: 0 };
const gloom: Stuff = { tones: DARK, shade: () => 0.4, under: 0, whole: 2 };

const D = Math.PI / 180;
const INK = rgb('#2a0c2c'), WHITE = rgb('#fffaf0'), IRIS = rgb('#1c6c74'), LIP = rgb('#a8323c'), CHEEK = rgb('#ee9478'), BROW = rgb('#b8381c'), NOSE = rgb('#cc7458'), SHEEN = rgb('#bff4f4');

/** What a moment says that the bones do not. */
export interface TfAround {
  /** Her mane, stepped along with her move (`new Mane(s)`, `step`); without it, hair at rest at this pose. */
  mane?: readonly Lock[];
  /** Her flywheel, in turns. */
  wheel?: number;
  /** Her left hand: 0 a fist, 1 open; the way its palm looks (else down and in). What it holds. */
  left?: number;
  palm?: V3;
  holds?: 'bomb' | 'turret' | null;
  /** Two fingers held together (she whistles), or one (there!). */
  hand?: 'two' | 'point';
  /** A folded turret comes up out of her pack's mouth: 0 none, 1 it stands on it. */
  rise?: number;
  /** Her eyes: 1 open, 0 shut; and her mouth: 0 a crooked smile, 1 a grin, 2 a shout, 3 teeth shut hard. */
  eyes?: number;
  mouth?: number;
  /** Where her right hand has the wrench: this much nearer its jaws than where it is wrapped (in town it is her walking stick). */
  slide?: number;
  /** Both hands on the wrench: her left fist is round its shaft too. */
  both?: boolean;
  /** Her engine thrown about on its straps, its lid. */
  pack?: Thrown;
  /** Her goggles catch the light whole (1). */
  glint?: number;
  /** Bombs on her belt (2). */
  bombs?: number;
  /** Steam out of her pipe. */
  steam?: readonly Puff[];
  /** Laid with her before she is painted. */
  with?: (f: Form, cam: Cam) => void;
}
export interface TfFrame { drawn: Painted; cam: Cam; /** where her pipe's mouth is, and the bomb in her left hand */ pipe: V3; left: V3; jaws: V3 }
export const tfCam = (side: TfSide): Cam => camera(TF_SIDES[side], TF_CANVAS.ax, TF_CANVAS.ay, TF_CANVAS.w, TF_CANVAS.h);

/** Which of her parts are one thing to the eye, and share one line. */
const sheafOf = (n: string): string => {
  const side = /[LR]\d?$/.exec(n)?.[0][0] ?? '';
  if (/^(leg|knee)/.test(n)) return `leg${side}`;
  if (/^(boot|foot|sole|cuff)/.test(n)) return `foot${side}`;
  if (/^(sleeve|roll|arm|gaunt|palm|finger|thumb)/.test(n)) return `arm${side}`;
  if (/^(crown|tie|mane[012]$)/.test(n)) return 'hair';
  if (/^mane/.test(n)) return 'tail';
  if (/^(cup|glass|band)/.test(n)) return 'goggles';
  if (/^(face|nose|neck)/.test(n)) return 'face';
  if (/^(jaws|notch|panel|shaft|grip|ring|broad)/.test(n)) return 'wrench';
  if (/^(boiler|hoop|well|lid|lip)/.test(n)) return 'boiler';
  if (/^(pipe|mouth|throat)/.test(n)) return 'pipe';
  if (/^(wheel|spokes|weight|hub)/.test(n)) return 'wheel';
  if (/^bomb/.test(n)) return n.slice(0, 5);
  if (/^turret/.test(n)) return 'turret';
  return /^(shirt|seat|bib|strap|belt|clasp|pouch)/.test(n) ? 'body' : n;
};
const JOINED = [['legL', 'body'], ['legR', 'body'], ['legL', 'footL'], ['legR', 'footR'], ['hair', 'face'], ['goggles', 'face'], ['goggles', 'hair'], ['hair', 'tail']] as const;

/** Rows along a limb: at each point its half-lengths before, behind and to the side; `ref` the way its front looks. */
type Girth = readonly [number, number, number];
function rows(ps: readonly V3[], ref: V3, g: readonly Girth[], n = 12, square = 2.2, f?: (i: number) => ((deg: number) => number) | undefined): V3[][] {
  return ps.map((p, i) => {
    const t = norm(sub(ps[Math.min(ps.length - 1, i + 1)], ps[Math.max(0, i - 1)])), x = sq(ref, t), y = cross(t, x);
    return ring(p, x, g[i][0], y, g[i][2], n, { back: g[i][1], square, f: f?.(i) });
  });
}

/** HER, at a pose, from one of her eight sides. */
export function paintTinkerer(s: Skeleton, side: TfSide, a: TfAround = {}, rim: string | null = FRIEND_RIM): TfFrame {
  const cam = tfCam(side), f = new Form(), eye = cam.eye;
  const [cf, cl, cu] = s.upper, [hf, hl, hu] = s.hips;
  const [rib, bel, pel] = trunkOf(B, s);
  const far = (p: V3): number => -1.15 * step(0.5, 8, dot(sub(add(s.pelvis, [0, 0, p[2] - s.pelvis[2]]), p), eye));

  // --- HER LEGS: overalls cut wide enough to work in, a pale patch on each knee, stuffed into boots
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ank = L ? s.ankleL : s.ankleR, heel = L ? s.heelL : s.heelR, toe = L ? s.toeL : s.toeR, sg = L ? 1 : -1;
    const kn = norm(sub(knee, lerp3(hip, ank, 0.5)), hf), dk = Math.max(-0.7, far(lerp3(hip, ank, 0.6)) - 0.9 * step(0.2, 3, dot(sub(lerp3(L ? s.kneeR : s.kneeL, L ? s.ankleR : s.ankleL, 0.3), lerp3(knee, ank, 0.3)), eye))), th = norm(sub(knee, hip)), sh = norm(sub(ank, knee));
    const T = (t: number): V3 => lerp3(hip, knee, t), K = (t: number): V3 => lerp3(knee, ank, t);
    f.begin(`leg${S}`, denim, dk);
    f.loft(rows([at3(hip, hu, 2.4, hl, sg * 0.3), T(0.12), T(0.42), T(0.78), at3(knee, kn, 0.3), K(0.18), K(0.42), K(0.6), K(0.7)], kn,
      [[4.4, 5, 4.4], [5, 5.4, 5], [4.9, 4.9, 4.9], [4.3, 4.1, 4.3], [4.3, 3.9, 4.2], [3.9, 4.5, 4.2], [3.9, 4.7, 4.3], [4.1, 4.4, 4.2], [3, 3, 3]]), { cap: [true, true] });
    // (the patch: a square of paler stuff over the knee)
    const q = (t: number, d: number, up: number): V3 => { const c = t < 0 ? at3(knee, th, t) : at3(knee, sh, t), ax = norm(add(th, sh)), y = cross(ax, sq(kn, ax)); return at3(at3(c, sq(kn, ax), Math.cos(d * D) * (4.75 + up)), y, Math.sin(d * D) * 4.7); };
    f.begin(`knee${S}`, patch, dk * 0.35);
    f.loft([-3.4, 0, 3].map((t) => [-46, -16, 16, 46].map((d) => q(t, d, t === 0 ? 0.35 : 0))), { open: true });
    // THE BOOT: a turned-down cuff, a shaft, a hard round toe over a thick sole
    const fw = norm(sub(toe, heel)), fu = norm(sub([0, 0, 1], mul(fw, fw[2])), [0, 0, 1]), fs = cross(fu, fw), long = len(sub(toe, heel));
    const sf = sq(fw, sh);
    f.begin(`boot${S}`, boot, dk);
    f.loft(rows([K(0.66), K(0.84), K(1), at3(ank, sh, 1.6)], sf, [[3.7, 3.8, 3.5], [3.2, 3.5, 3.1], [3.4, 3.4, 2.9], [3.2, 3.2, 2.8]]), { cap: [true, true] });
    const at = (x: number, y: number, z: number): V3 => { const p = at3(heel, fw, x, fs, y, fu, z); return p[2] < 0 ? [p[0], p[1], 0] : p; };
    const arch = (x: number, w: number, z0: number, z1: number, n = 9): V3[] => Array.from({ length: n }, (_, i) => { const t = (i / (n - 1)) * Math.PI; return at(x, -Math.cos(t) * w, z0 + (z1 - z0) * Math.pow(Math.sin(t), 0.75)); });
    f.begin(`foot${S}`, boot, dk);
    f.loft([arch(-1.8, 1.8, 1.2, 3.4), arch(-0.9, 2.9, 1.2, 4.9), arch(long * 0.3, 3.1, 1.2, 5.8), arch(long * 0.6, 3.5, 1.2, 4.6), arch(long * 0.9, 3.8, 1.2, 4.3), arch(long + 1.6, 3.4, 1.2, 3.8), arch(long + 3, 1.7, 1.2, 2.4)], { cap: [true, true] });
    f.begin(`sole${S}`, sole, dk);
    const pad = (z: number): V3[] => [[-2.1, 1.7], [0, 3.1], [long * 0.35, 3], [long * 0.75, 3.9], [long + 1.4, 3.7], [long + 3.2, 1.8]].flatMap(([x, w], i, A) => (i < A.length ? [at(x, w, z)] : [])).concat([[long + 3.2, 1.8], [long + 1.4, 3.7], [long * 0.75, 3.9], [long * 0.35, 3], [0, 3.1], [-2.1, 1.7]].map(([x, w]) => at(x, -w, z)));
    f.loft([pad(0), pad(1.3)], { cap: [true, true], hard: true });
    f.begin(`cuff${S}`, tan, dk - 0.3);
    f.loft(rows([K(0.6), K(0.68), K(0.78)], sf, [[4.1, 4.2, 4], [4.5, 4.6, 4.3], [4, 4.1, 3.8]]), { cap: [true, true] });
  }

  // --- HER TRUNK: a shirt; the overalls over it, up to a bib on her breast
  const swell = (deg: number): number => 1 + 0.2 * (bump(deg, 32, 34) + bump(deg, -32 + 360, 34) + bump(deg, -32, 34));
  f.begin('shirt', shirt);
  f.loft([
    ring(bel.c, s.belly[0], 3.8, s.belly[1], 4.4, 16),
    ring(at3(rib.c, s.chest[2], -3.2), s.chest[0], 4.3, s.chest[1], 5.1, 16),
    ring(at3(rib.c, s.chest[2], 0.8), s.chest[0], 4.7, s.chest[1], 5.7, 16, { back: 4.4, f: swell }),
    ring(at3(s.neck, cu, -3.4), cf, 4.1, cl, 6.6, 16, { back: 4.2 }),
    ring(at3(s.neck, cu, -1.2), cf, 3.1, cl, 5.8, 16),
    ring(at3(s.neck, cu, 0.4), cf, 2.2, cl, 2.8, 16),
  ], { cap: [true, true] });
  f.begin('seat', denim);
  f.loft([
    ring(at3(pel.c, hu, -4.4), hf, 3.4, hl, 4.4, 16, { back: 4.2 }),
    ring(at3(pel.c, hu, -1.6), hf, 4.7, hl, 6.6, 16, { back: 5.6 }),
    ring(at3(pel.c, hu, 1.4), hf, 4.6, hl, 6.2, 16, { back: 5.2 }),
    ring(at3(bel.c, s.belly[2], -1.2), s.belly[0], 4.2, s.belly[1], 4.9, 16),
    ring(at3(bel.c, s.belly[2], 1.6), s.belly[0], 4.2, s.belly[1], 4.8, 16),
  ], { cap: [true, true] });
  const over = (c: V3, r: readonly V3[], x: number, y: number, deg: number, k = 0): V3 => at3(c, r[0], Math.cos(deg * D) * (x + k), r[1], Math.sin(deg * D) * (y + k));
  const bibDeg = [-62, -40, -16, 0, 16, 40, 62];
  f.begin('bib', denim);
  f.loft([
    bibDeg.map((d) => over(at3(bel.c, s.belly[2], 0.6), s.belly, 4.3, 4.9, d * 1.2)),
    bibDeg.map((d) => over(at3(rib.c, s.chest[2], -3.2), s.chest, 4.9, 5.7, d)),
    bibDeg.map((d) => over(at3(rib.c, s.chest[2], 0.8), s.chest, 5.4 * swell(d), 6.2 * swell(d), d * 0.92)),
    bibDeg.map((d) => over(at3(s.neck, cu, -4.2), s.upper, 5.3, 7, d * 0.72)),
  ], { open: true });
  // (its top edge, worn pale; a brass button at each corner)
  f.line('bib', [-44, -20, 0, 20, 44].map((d) => over(at3(s.neck, cu, -4.4), s.upper, 5.3, 7, d)), { add: 1 }, 2);

  // --- THE PACK'S TWO STRAPS over her shoulders and under her arms; her belt with its buckle, a pouch, two bombs
  for (const sg of [1, -1] as const) {
    const c: V3[] = [at3(s.neck, cu, -2, cl, sg * 4.6, cf, -4.4), at3(s.neck, cu, 0.2, cl, sg * 4.6, cf, -3), at3(s.neck, cu, 0.9, cl, sg * 4.8, cf, 0), at3(s.neck, cu, -0.8, cl, sg * 4.8, cf, 3.2), at3(s.neck, cu, -4, cl, sg * 4.5, cf, 5.3), at3(rib.c, s.chest[2], -0.4, s.chest[0], 5.6, s.chest[1], sg * 4.2), at3(rib.c, s.chest[2], -3.6, s.chest[0], 3.8, s.chest[1], sg * 4.7), at3(bel.c, s.belly[2], 0, s.belly[0], 2.2, s.belly[1], sg * 4.9)];
    const mid = at3(rib.c, s.chest[2], 1);
    f.begin(`strap${sg}`, strap);
    f.loft(c.map((p, i) => { const t = norm(sub(c[Math.min(c.length - 1, i + 1)], c[Math.max(0, i - 1)])), out = sq(sub(p, mid), t), w = cross(t, out); return ring(at3(p, out, 0.2), out, 0.55, w, 1.05, 8, { square: 4 }); }), { cap: [true, true] });
  }
  {
    const bc = at3(pel.c, hu, 3.4, hl, 0), tilt = (deg: number): number => 0.9 * Math.sin((deg - 60) * D);
    const at = (deg: number, k: number, z: number): V3 => at3(at3(bc, hf, Math.cos(deg * D) * (4.5 + k), hl, Math.sin(deg * D) * (5.4 + k)), hu, z + tilt(deg));
    f.begin('belt', strap);
    f.loft([[-1.6, 0.2], [-1.4, 0.8], [1.2, 0.8], [1.4, 0.1]].map(([z, k]) => Array.from({ length: 18 }, (_, i) => at(i * 20, k, z))), { cap: [true, true] });
    f.begin('clasp', brass);
    f.loft([-1.9, 1.7].map((z) => [at(-17, 1.3, z), at(0, 1.6, z), at(17, 1.3, z), at(14, 0.2, z), at(-14, 0.2, z)]), { cap: [true, true], hard: true });
    // (a pouch at her right hip behind; bombs at her left, where her free hand finds them)
    f.begin('pouch', tan, -0.4);
    { const p = at(232, 2, -2.6), o = norm(sub(at(232, 4, 0), at(232, 0, 0))), w = cross(hu, o); f.loft([[-3, 0.8], [-2.4, 1], [1.4, 1], [2.4, 0.7]].map(([z, k]) => ring(at3(p, hu, z), o, 1.9 * k, w, 3.1 * k, 10, { square: 4 })), { cap: [true, true] }); }
    for (let i = 0; i < (a.bombs ?? 2); i++) { const deg = 82 + i * 38, p = at(deg, 3, -3.4); bombAt(f, `bomb${i}`, p, 2.7, norm(at3(hu, norm(sub(p, bc)), 0.2)), false); }
  }

  // --- HER ARMS, bones in them: a square shoulder, a sleeve rolled above the elbow; the elbow bare, a hard corner; the forearm thick below it and narrow at the wrist; a slim glove
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, ha = L ? s.handL : s.handR, sg = L ? 1 : -1;
    const ua = norm(sub(el, sh)), fa = norm(sub(ha, el)), bend = norm(sub(el, lerp3(sh, ha, 0.5)), cu), dk = far(el) * 0.45;
    const U = (t: number): V3 => lerp3(sh, el, t), G = (t: number): V3 => lerp3(el, ha, t);
    f.begin(`sleeve${S}`, sleeve, dk);
    f.loft(rows([at3(sh, ua, -2.6, cl, -sg * 1.4), at3(sh, ua, -0.8), U(0.24), U(0.5), U(0.72)], bend, [[1.6, 1.6, 1.8], [3.2, 3.2, 3.1], [3.1, 3.2, 3], [2.35, 2.5, 2.35], [2.1, 2.1, 2.1]]), { cap: [true, true] });
    f.begin(`roll${S}`, sleeve, dk + 0.5);
    f.loft(rows([0.58, 0.62, 0.74, 0.78].map(U), bend, [[2.3, 2.3, 2.3], [2.65, 2.75, 2.65], [2.65, 2.75, 2.65], [2.1, 2.2, 2.1]]), { cap: [true, true] });
    // (two bones that meet in a corner, each its own piece: the end of the one stands out past the other)
    f.begin(`arm${S}`, bare, dk);
    f.loft(rows([U(0.7), U(0.9), at3(el, ua, 0.7), at3(el, ua, 1.7)], bend, [[1.9, 1.9, 1.9], [1.9, 1.9, 2], [2, 1.9, 2.1], [1.4, 1.3, 1.5]], 10, 3), { cap: [true, true] });
    f.loft(rows([at3(el, fa, -1.5), at3(el, fa, 0.2), G(0.18), G(0.34), G(0.6)], bend, [[1.5, 1.4, 1.5], [2.1, 2, 2.1], [2.5, 2.2, 2.3], [2.3, 2, 2.1], [1.6, 1.6, 1.6]], 10, 2.5), { cap: [true, true] });
    f.tube([at3(el, bend, 0.2), at3(el, bend, 1.5), at3(el, bend, 2.5)], [1.8, 1.5, 0.8], ua, 8);
    // (the glove: a slim cuff, a hand's breadth under the elbow, its edge turned)
    f.begin(`gaunt${S}`, glove, dk - 0.45);
    f.loft(rows([G(0.46), G(0.48), G(0.54), G(0.58), G(0.68), G(0.8)], bend, [[2.1, 2, 2], [2.45, 2.35, 2.35], [2.45, 2.35, 2.35], [2, 2, 1.9], [1.8, 1.8, 1.7], [1.8, 1.8, 1.8]]), { cap: [true, true] });
    if (L) {
      const open = a.left ?? 1;
      if (a.both) fist(f, S, ha, fa, s.point, dk);
      else if (a.hand) { const g = sq(cu, fa), to = a.hand === 'two' ? norm(sub(at3(s.head, s.face[0], 5, s.face[2], -3.4), ha)) : fa; fist(f, S, ha, fa, g, dk, true); f.begin('fingerL9', glove, dk + 0.5); for (const o of a.hand === 'two' ? [-0.75, 0.75] : [0.9]) f.tube([at3(ha, g, o), at3(ha, g, o, to, 3), at3(ha, g, o, to, a.hand === 'two' ? 5 : 7.4)], [1, 0.95, 0.75], g, 8); }
      else if (a.holds === 'bomb') { const pn = a.palm ? norm(a.palm) : [0, 0, 1] as V3; bombAt(f, 'held', at3(ha, pn, 4.2, fa, 1.4), 4, norm(at3(pn, [0, 0, 1], 0.6)), true); openHand(f, S, ha, fa, pn, dk, 0.75); }
      else if (a.holds === 'turret') { const pn = a.palm ? norm(a.palm) : [0, 0, 1] as V3; turretAt(f, at3(ha, pn, TURRET * 0.94, fa, 2), norm(at3(pn, [0, 0, 1], 0.6)), norm(at3(cf, cl, 0.5)), TURRET); openHand(f, S, ha, fa, pn, dk, 0.75); }
      else if (open > 0.3) openHand(f, S, ha, fa, a.palm ? norm(a.palm) : norm(at3(mul(cl, -0.7), cu, -0.8, cf, 0.1)), dk, 1 - open * 0.75);
      else fist(f, S, ha, fa, sq(a.palm ?? cf, fa), dk, true);
    } else fist(f, S, ha, fa, s.point, dk);
  }

  head(f, s, cam, a);
  const mane = a.mane ?? Mane.still(s);
  mane.forEach((l, i) => {
    f.begin(`mane${l.sheaf}`, hair, l.dk);
    const n = l.p.length;
    f.loft(l.p.map((p, j) => { const t = norm(sub(l.p[Math.min(n - 1, j + 1)], l.p[Math.max(0, j - 1)])), x = sq(l.out, t), y = cross(t, x), w = l.w[j]; return ring(p, x, w * 0.72, y, w, 8, { square: 1.7 }); }), { cap: [true, true], tag: i });
  });
  const pipe = pack(f, s, a.wheel ?? 0, a.pack ?? {});
  if ((a.rise ?? 0) > 0.05) { const k = a.rise as number, m = mouthOf(s, a.pack); turretAt(f, at3(m.p, m.d, TURRET * (1.35 * k - 0.5), cf, -2.4 * k), m.d, norm(at3(cf, cl, 0.5)), TURRET * (0.55 + 0.45 * k)); }
  const jaws = wrench(f, s, a.slide);
  a.with?.(f, cam);
  const drawn = paint(f, cam, { rim, form: { c: add(s.pelvis, [0, 0, 14]), r: 46, k: 0.35 }, depth: { c: s.ribs, r: 24, k: 0.3 }, line: sheafOf, joined: JOINED });
  if (a.steam?.length) steam(drawn, cam, a.steam);
  return { drawn, cam, pipe, left: s.handL, jaws };
}

/** A BOMB: a round of black iron, a brass cap, a stub of fuse (`lit`: burning). */
function bombAt(f: Form, name: string, c: V3, r: number, up: V3, lit: boolean): void {
  const x = sq([1, 0, 0], up), y = cross(up, x);
  f.begin(name, black, lit ? 0 : -0.3);
  f.ball(c, mul(x, r), mul(y, r), mul(up, r), 7, 12);
  f.begin(`${name}cap`, brass);
  f.loft([ring(at3(c, up, r * 0.78), x, r * 0.52, y, r * 0.52, 8), ring(at3(c, up, r * 1.22), x, r * 0.46, y, r * 0.46, 8)], { cap: [true, true] });
}

/** ONE OF HER TURRETS FOLDED UP, as the game has it on the floor (tinkerer_roller_turrets.png `open:0`): a round of dark blue iron, a pale ball in it within a cream band, a cap of lighter blue, one cyan eye low in front,
 *  its iron legs shut against it. `r`: from its middle to its side. `look`: the way its eye faces. */
export const TURRET = 10.2;
const HULL = tones('#141238', '#1f2056', '#2b3478', '#40529a', '#7698d4', '#a8c8f4'), CREAM = tones('#6c6484', '#a8a0b0', '#e4dcd0', '#fcf8e8', '#ffffff');
const hull: Stuff = { tones: HULL, shade: metal(1.5, 2.2, 1), rim: 0.8, under: 0.7, whole: 4 }, cap: Stuff = { ...hull, shade: metal(2.9, 1.5, 2.1) }, ball: Stuff = { tones: IRON, shade: metal(2, 2.1, 1.2), rim: 0.5, under: 0.6, whole: 4 }, cream: Stuff = { tones: CREAM, shade: cloth(2.4, 1.4, 1.5), rim: 0, whole: 2, bold: 1.3 };
function turretAt(f: Form, c: V3, up: V3, look: V3, r = TURRET): void {
  const x = sq(look, up), y = cross(up, x), P = (a: number, b: number, z: number): V3 => at3(at3(c, up, z * r), x, a * r, y, b * r), row = (z: number, q: number): V3[] => ring(at3(c, up, z * r), x, q * r, y, q * r, 16);
  f.begin('turret', hull);
  f.loft([row(-0.92, 0.45), row(-0.8, 0.74), row(-0.4, 0.98), row(0.1, 1), row(0.55, 0.84), row(0.8, 0.5)], { cap: [true, true] });
  const e = P(0.42, 0, 0.14), n = norm(at3(x, up, 0.28)), ey = sq(y, n), ez = cross(n, ey), disc = (d: number, q: number): V3[] => ring(at3(e, n, d * r), ey, q * r, ez, q * r, 14);
  f.begin('turretband', cream);
  f.loft([disc(0.3, 0.74), disc(0.42, 0.72), disc(0.44, 0.56)], {});
  f.begin('turretball', ball);
  f.ball(at3(e, n, 0.1 * r), mul(n, 0.56 * r), mul(ey, 0.56 * r), mul(ez, 0.56 * r), 8, 14);
  f.begin('turretcap', cap);
  f.loft([row(0.62, 0.86), row(0.74, 0.9), row(0.94, 0.66), row(1.02, 0.3)], { cap: [true, true] });
  for (const [i, d] of [[-0.78, -0.5], [-0.78, 0.5], [0.3, 0]].entries()) { f.begin(`turretleg${i}`, ball, -0.2); f.tube([P(d[0] * 0.9, d[1] * 1.7, 0.1), P(d[0] * 1.02, d[1] * 1.9, -0.45), P(d[0] * 0.8, d[1] * 1.5, -0.95)], [0.13 * r, 0.16 * r, 0.14 * r], up, 8); }
  const l = P(0.9, 0, -0.46), ln = norm(at3(x, up, -0.2)), ly = sq(y, ln), lz = cross(ln, ly), eye = (d: number, q: number): V3[] => ring(at3(l, ln, d * r), ly, q * r, lz, q * r, 12);
  f.begin('turreteye', black, 0.2);
  f.loft([eye(-0.1, 0.34), eye(0.14, 0.34), eye(0.18, 0.24)], {});
  f.begin('turretglass', lens);
  f.loft([eye(0.16, 0.26), eye(0.17, 0.02)]);
}

/** A FIST round something that runs along `g` (toward the thumb): the back of the hand, four fingers bent round it, the thumb against them. Seven dots high, eight across at most. */
function fist(f: Form, S: 'L' | 'R', c: V3, fa: V3, g0: V3, dk: number, empty = false): void {
  const g = norm(g0), d = sq(fa, g, sq([0, 0, -1], g)), n = S === 'R' ? cross(d, g) : cross(g, d), K = 0.86, T = 0.88, P = (x: number, y: number, z: number): V3 => at3(c, d, x * K, n, y, g, z);
  f.begin(`palm${S}`, glove, dk - 0.3);
  const box = (z: number, k: number): V3[] => ring(P(-0.45, 1.5, z * T), d, 2.35 * k * K, n, 1.35 * k, 10, { square: 3 });
  f.loft([box(-3.1, 0.7), box(-2.6, 1), box(2.4, 1), box(2.9, 0.7)], { cap: [true, true] });
  if (empty) f.loft([-2.9, -2.5, 2.3, 2.8].map((z, i) => ring(P(0.7, -0.4, z * T), d, (i % 3 ? 2.2 : 1.6) * K, n, i % 3 ? 1.8 : 1.2, 10, { square: 2.6 })), { cap: [true, true] });
  // (the four of them one part, a short dark line between each two at the knuckles, and again where they come round on the other side)
  const over = (z: number, k: number): V3[] => [P(1.2, 2.2 + k, z), P(2.6 + k * 0.7, 1 + k * 0.7, z), P(2.6 + k * 0.7, -1.5 - k * 0.7, z), P(0.6, -2.5 - k, z), P(-0.9, -2 - k, z)];
  f.begin(`finger${S}`, glove, dk + 0.35);
  for (let i = 0; i < 4; i++) f.tube(over((-2.45 + i * 1.6) * T, 0), [[0.8, 0.76], [0.88, 0.78], [0.88, 0.78], [0.82, 0.76], [0.6, 0.62]], g, 8);
  for (let i = 0; i < 3; i++) for (const [a, b, up, loose] of [[0.5, 0.9, 0.8, 1.6], ...(empty ? [] : [[1.2, 1.9, 1, 0.7]])]) { const w = over(-1.85 + i * 1.85, up); f.line(`finger${S}`, [0, 0.25, 0.5, 0.75, 1].map((k) => { const x = a + (b - a) * k, q = Math.floor(x); return lerp3(w[q], w[q + 1], x - q); }), { tone: 1 }, loose); }
  f.begin(`thumb${S}`, glove, dk + 0.2);
  f.tube([P(-1.6, 1.2, 1.9), P(-1.7, -0.8, 2.3), P(0.2, -2.7, 2.2), P(1.7, -2.8, 1.7)], [0.88, 0.92, 0.88, 0.66], g, 8);
}
/** AN OPEN HAND, its palm looking along `pn`, its fingers spread and bent by `bend` (0 flat, 1 a claw). */
function openHand(f: Form, S: 'L' | 'R', c: V3, fa: V3, pn0: V3, dk: number, bend: number): void {
  const d = fa, pn = sq(pn0, d), g = S === 'R' ? cross(pn, d) : cross(d, pn);   // (g: toward the thumb)
  f.begin(`palm${S}`, glove, dk);
  const row = (x: number, w: number, t: number): V3[] => ring(at3(c, d, x, pn, 0), g, w, pn, t, 10, { square: 2.8 });
  f.loft([row(-3.6, 2, 1.5), row(-2, 2.9, 1.8), row(1.2, 3.3, 1.7), row(2.2, 3, 1.3)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const k = (i - 1.5) / 1.5, sp = k * 0.42, L = [4.6, 5.2, 5, 4][3 - i];
    let p = at3(c, d, 1.9, g, k * 2.5), a0 = 0.15 + 0.5 * bend;
    const ps = [at3(p, d, -1), p];
    for (let j = 0; j < 3; j++) { const w = norm(at3(at3([0, 0, 0], d, Math.cos(a0), pn, Math.sin(a0)), g, sp)); p = at3(p, w, L * [0.45, 0.33, 0.28][j]); ps.push(p); a0 += 0.25 + 0.55 * bend; }
    f.begin(`finger${S}${i}`, glove, dk + (i % 2 ? 0.25 : -0.2));
    f.tube(ps, [1.05, 1.15, 1.1, 1, 0.7], g, 8);
  }
  f.begin(`thumb${S}`, glove, dk + 0.2);
  f.tube([at3(c, d, -2, g, 2), at3(c, d, -0.4, g, 3.9, pn, 0.5), at3(c, d, 1.4, g, 5, pn, 1.2 + bend), at3(c, d, 2.8, g, 5.2, pn, 1.8 + bend * 1.6)], [1.2, 1.35, 1.2, 0.8], pn, 8);
}

/** HER HEAD: a grown woman's, square in the jaw; hair swept up off it by the band of her goggles. */
function head(f: Form, s: Skeleton, cam: Cam, a: TfAround): void {
  const [ff, fl, fu] = s.face, K = B.headR[2] / 5.8, H = (x: number, y: number, z: number): V3 => at3(s.head, ff, x * K, fl, y * K, fu, z * K);
  f.begin('neck', skin, -0.5);
  f.tube([at3(s.neck, s.upper[2], -0.6), lerp3(s.neck, s.skull, 0.6), H(-1.2, 0, -3)], [2.3, 1.9, 1.9], s.upper[0], 10);
  const slice = (z: number, fx: number, bx: number, w: number, sq2 = 2.1): V3[] => Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * Math.PI * 2, c = Math.cos(t), q = Math.sin(t), k = Math.pow(Math.pow(Math.abs(c), sq2) + Math.pow(Math.abs(q), sq2), -1 / sq2); return H(c > 0 ? c * k * fx : c * k * bx, q * k * w, z); });
  f.begin('face', face);
  f.loft([slice(-5.9, 3.3, -1.4, 1.1), slice(-5.3, 4.3, -0.4, 2), slice(-3.9, 4.6, 1.4, 3.3), slice(-1.9, 4.7, 3.4, 4.3), slice(0.2, 4.6, 4.4, 4.55), slice(2.4, 4.6, 4.8, 4.5), slice(4.3, 3.6, 4, 3.6), slice(5.6, 1.6, 2, 1.6)], { cap: [true, true] });
  f.begin('nose', face, 0.2);
  f.loft([[H(4.4, 0.35, 0.7), H(4.9, 0, 0.8), H(4.4, -0.35, 0.7)], [H(4.4, 0.8, -1.4), H(6, 0, -1.2), H(4.4, -0.8, -1.4)], [H(4.4, 0.9, -1.9), H(5.4, 0, -2), H(4.4, -0.9, -1.9)]], { cap: [true, true] });
  // --- HER HAIR: calm over the crown, drawn back from brow and temples into the tie at the back of her head
  f.begin('crown', hair);
  f.ball(H(-1.5, 0, 2.1), mul(ff, 5.5 * K), mul(fl, 5.3 * K), mul(fu, 5.6 * K), 9, 16);
  const tie = Mane.tie(s), ty = sq(fl, tie.d), tx = cross(ty, tie.d), knot = (z: number, r: number): V3[] => ring(at3(tie.p, tie.d, z), tx, r, ty, r, 12);
  f.loft([ring(H(-2.6, 0, 3), sq(ff, tie.d), 4.6 * K, ty, 4.4 * K, 12), ring(H(-4.6, 0, 4), sq(ff, tie.d), 3.6 * K, ty, 3.5 * K, 12), knot(-0.6, 2.2)], {});
  // (drawn tight: a few long furrows from the band to the knot, in its own deeper tone)
  for (const d of [-58, -22, 20, 56]) f.line('crown', [0.12, 0.35, 0.6, 0.85].map((t) => { const az = d * D * (1 - 0.35 * t), el = (62 - 38 * t) * D, r = 1.03; return H(-1.5 + (t < 0.5 ? 1 : -1) * Math.cos(el) * 5.5 * r * Math.cos(az) * Math.abs(1 - 2 * t) - 2 * t, Math.sin(az) * 5.3 * r * Math.cos(el * 0.9), 2.1 + 5.6 * r * Math.sin(el * (t < 0.5 ? 1 : 1.3))); }), { add: -1 }, 1.6);
  f.begin('tie', strap, 0.2);
  f.loft([knot(-1, 2.1), knot(-0.9, 2.75), knot(0.9, 2.75), knot(1, 2.1)], { cap: [true, true] });
  // --- THE GOGGLES, pushed up on her brow: a leather band, two brass cups, thick glass that catches the light
  f.begin('band', strap);
  f.loft([[-1, 0], [-0.8, 0.45], [0.8, 0.45], [1, 0]].map(([z, k]) => Array.from({ length: 18 }, (_, i) => { const t = (i * 20) * D, x = Math.cos(t), y = Math.sin(t); return H(-0.9 + x * (5.8 + k), y * (5.4 + k), 3.9 + z + x * 1.5); })), { cap: [false, false] });
  for (const sg of [1, -1] as const) {
    const az = sg * 27 * D, el = 42 * D, d = norm(at3(at3([0, 0, 0], ff, Math.cos(az) * Math.cos(el), fl, Math.sin(az) * Math.cos(el)), fu, Math.sin(el)));
    const c = H(3.5 * Math.cos(az), 5.2 * Math.sin(az) + sg * 0.5, 5.7), x = sq(fl, d), y = cross(d, x), R = 2.9;
    f.begin(`cup${sg}`, cup);
    f.loft([[-0.6, 0.9], [1.3, 1], [1.7, 0.94], [1.7, 0.7]].map(([z, k]) => ring(at3(c, d, z), x, R * k, y, R * k, 14)), {});
    f.begin(`glass${sg}`, glass);
    const g = at3(c, d, 1.5), r = R * 0.74;
    f.loft([ring(g, x, r, y, r, 14), ring(at3(g, d, 0.05), x, r * 0.05, y, r * 0.05, 14)], { tag: (a.glint ?? 0) > 0.5 ? 1 : 0 });
    // (one slanting glint, off its middle: a dark glass that catches the light, no eye)
    if (!((a.glint ?? 0) > 0.5)) f.stamp([`glass${sg}`], g, [[-1, 0, SHEEN], [0, -1, SHEEN]], 4);
  }
  // --- HER FACE, dot by dot: a brow line, two eyes of a dark and a light, a mouth pulled up at one corner
  const E = cam.eye, near = dot(ff, E);
  if (near > 0.12) {
    const turn = dot(ff, cam.right), at0 = H(4.4, 0, -0.4), A = cam.at(at0), dots: [number, number, RGB][] = [];
    const rel = (p: V3): readonly [number, number] => { const q = cam.at(p); return [Math.round(q[0] - A[0]), Math.round(q[1] - A[1])]; };
    const open = a.eyes ?? 1, m = a.mouth ?? 1;
    for (const sg of [1, -1] as const) {
      const n = norm(at3(at3([0, 0, 0], ff, 0.9), fl, sg * 0.44)), see = dot(n, E);
      if (see < 0.2) continue;
      const [x, y] = rel(H(4.3, sg * 2.05, 0)), wide = see > 0.5 ? 3 : 2, out = dot(fl, cam.right) * sg > 0 ? 1 : -1;
      // (from the nose outward: the lash runs over the whole eye and a dot past it)
      const X = (i: number): number => x + out * (i - 1);
      for (let i = 0; i < wide; i++) dots.push([X(i), y - 1, INK]);
      if (open > 0.5) {
        const ir = turn * out > 0.25 ? wide - 1 : turn * out < -0.25 ? 0 : wide === 3 ? 1 : 0;
        for (let i = 0; i < wide; i++) { dots.push([X(i), y, i === ir ? INK : WHITE]); }
        dots.push([X(ir), y + 1, IRIS]);
        for (let i = 0; i < wide; i++) if (i !== ir && wide === 3 && i === 1) dots.push([X(i), y + 1, WHITE]);
      }
      // (the brow over it, higher outside: up to something)
      for (let i = 0; i < wide; i++) dots.push([X(i), y - 3 - (i > 0 && a.mouth !== 2 ? 1 : 0), BROW]);
    }
    { const [nx, ny] = rel(H(5.5, 0, -1.7)); dots.push([nx, ny, NOSE]); }
    const [mx, my] = rel(H(4.6, 0, -3.6)), up = turn > 0 ? 1 : -1;
    if (m === 0) dots.push([mx - 1, my, LIP], [mx, my, LIP], [mx + 1, my, LIP], [mx + 2 * up, my - 1, LIP]);
    else if (m === 1) dots.push([mx - up, my, WHITE], [mx, my, WHITE], [mx + up, my, WHITE], [mx + 2 * up, my - 1, LIP], [mx - 2 * up, my, LIP], [mx - up, my + 1, LIP], [mx, my + 1, LIP], [mx + up, my + 1, LIP]);
    else if (m === 3) dots.push([mx - 2, my, INK], [mx - 1, my, WHITE], [mx, my, WHITE], [mx + 1, my, WHITE], [mx + 2, my, INK], [mx - 1, my + 1, WHITE], [mx, my + 1, WHITE], [mx + 1, my + 1, WHITE], [mx, my + 2, LIP]);
    else dots.push([mx - 1, my - 1, WHITE], [mx, my - 1, WHITE], [mx + 1, my - 1, WHITE], [mx - 2, my, LIP], [mx - 1, my, INK], [mx, my, INK], [mx + 1, my, INK], [mx + 2, my, LIP], [mx - 1, my + 1, LIP], [mx, my + 1, LIP], [mx + 1, my + 1, LIP]);
    f.stamp(['face', 'nose'], at0, dots, 5);
  }
  void CHEEK; void mean;
}

/** Her pipe's way: out of the drum's left side, up between the drum and the wheel's front edge, out and back above her left shoulder: over the right one lies the wrench. */
export function pipeWay(s: Skeleton, k: Thrown = {}): V3[] {
  const P = (x: number, y: number, z: number): V3 => onPack(s, [x, y, z], k), [cx, , cz] = TF_PACK.c, hy = TF_PACK.h[1];
  return [P(cx + 1.4, hy - 1.2, cz - 1), P(cx + 2.6, hy + 1.6, cz + 0.6), P(cx + 2.9, hy + 1.9, cz + 5), P(cx + 2.8, hy + 2.6, cz + 9.4), P(cx + 1.8, hy + 4.2, cz + 12.8), P(cx + 0.2, hy + 6.6, cz + 14.8)];
}
/** Its mouth, and the way it looks. */
export function pipeMouth(s: Skeleton, k: Thrown = {}): { p: V3; d: V3 } { const w = pipeWay(s, k), d = norm(sub(w[5], w[4])); return { p: at3(w[5], d, 3), d }; }
/** A PUFF OF STEAM: where it hangs in the air, how old (0 just out, 1 gone), how big (dots from its middle to its edge). */
export interface Puff { p: V3; age: number; r: number }
const STEAM = tones('#8484b4', '#c0c0dc', '#f4f4fc');
/**
 * STEAM THAT FLOWS TOGETHER: every puff is three round spots, one in each tone: the dark one as big as the puff, the middle one a little smaller and up toward the light, the bright one smaller still. All dark ones are laid
 * first, then all middle ones, then all bright ones: so puffs that touch are one body with one shaded underside, and crisp stepped rims. (So the game can draw it too: three layers.) The older, the thinner, in four steps.
 * It hangs where it is in the air: behind her where it is further than she is, before her where it is nearer.
 */
const SPOTS = [[0, 0, 1, 0], [-0.1, -0.22, 0.84, -0.35], [-0.2, -0.4, 0.58, -0.45]] as const;
function steam(d: Painted, cam: Cam, puffs: readonly Puff[]): void {
  const { w: W, h: H } = cam, near = new Float32Array(W * H).fill(-Infinity), look = new Uint8Array(W * H * 4), live = puffs.filter((u) => u.age >= 0 && u.age < 1 && u.r > 0.3);
  SPOTS.forEach(([sx, sy, sr, less], tone) => {
    for (const u of live) {
      const [cx, cy] = cam.at(u.p), away = cam.near(u.p), r = u.r * sr + less, x0 = cx + sx * u.r, y0 = cy + sy * u.r, thick = u.age < 0.45 ? 255 : u.age < 0.66 ? 205 : u.age < 0.84 ? 145 : 85;
      if (r < 0.5) continue;
      for (let y = Math.max(0, Math.floor(y0 - r)); y <= Math.min(H - 1, y0 + r); y++) for (let x = Math.max(0, Math.floor(x0 - r)); x <= Math.min(W - 1, x0 + r); x++) {
        if ((x + 0.5 - x0) ** 2 + (y + 0.5 - y0) ** 2 > r * r) continue;
        const k = y * W + x, c = STEAM[tone];
        near[k] = Math.max(near[k], away);
        look.set([c[0], c[1], c[2], Math.max(look[k * 4 + 3], thick)], k * 4);
      }
    }
  });
  // (laid with her: where she is nearer to the eye she covers it; her edge is as near as what it edges)
  const px = d.px.d;
  for (let k = 0; k < W * H; k++) {
    const a = look[k * 4 + 3];
    if (!a) continue;
    if (!px[k * 4 + 3]) { px.set(look.subarray(k * 4, k * 4 + 4), k * 4); continue; }
    let z = d.z[k];
    if (z === -Infinity) for (const o of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) if (k + o >= 0 && k + o < W * H) z = Math.max(z, d.z[k + o]);
    if (near[k] <= z) continue;
    // (before her it is thin enough that one still sees her)
    const thin = Math.min(a, 120);
    for (let i = 0; i < 3; i++) px[k * 4 + i] = Math.round((px[k * 4 + i] * (255 - thin) + look[k * 4 + i] * thin) / 255);
    px[k * 4 + 3] = Math.max(px[k * 4 + 3], a);
  }
}
/** THE ENGINE ON HER BACK: a boiler in brass bands, a crooked pipe with a wide mouth at its right, at its left the flywheel. Gives where the pipe's mouth is. */
function pack(f: Form, s: Skeleton, turns: number, k: Thrown): V3 {
  const [u0, u1, u2] = s.upper, P = (x: number, y: number, z: number): V3 => onPack(s, [x, y, z], k), [cx, , cz] = TF_PACK.c, [hx, hy, hz] = TF_PACK.h;
  const band = (z: number, q: number, add0 = 0): V3[] => ring(P(cx, 0, cz + z), u0, hx * q + add0, u1, hy * q + add0, 18, { square: 2.3 });
  f.begin('boiler', boiler);
  f.loft([band(-hz - 1.4, 0.45), band(-hz, 0.9), band(-hz + 1.2, 1), band(hz - 2, 1), band(hz - 0.2, 0.9)], { cap: [true, false] });
  // (its mouth: a brass lip, the dark well under it, a lid on a hinge behind)
  f.begin('lip', brass);
  f.loft([band(hz - 0.5, 0.9), band(hz - 0.3, 0.96), band(hz + 0.7, 0.94), band(hz + 0.7, 0.8), band(hz - 0.6, 0.78)]);
  f.begin('well', gloom);
  f.loft([band(hz - 0.4, 0.79), band(hz - 1, 0.7)], { cap: [false, true] });
  { const t = clamp(k.lid ?? 0) * 118 * D, hx0 = cx - hx * 0.95, lid = (x: number, y: number, z: number): V3 => { const dx = x - hx0, dz = z; return P(hx0 + dx * Math.cos(t) - dz * Math.sin(t), y, cz + hz + 0.8 + dx * Math.sin(t) + dz * Math.cos(t)); };
    const disc = (z: number, q: number): V3[] => Array.from({ length: 16 }, (_, i) => { const c = Math.cos(i * 22.5 * D), e = Math.sin(i * 22.5 * D); return lid(cx + c * hx * q, e * hy * q, z); });
    f.begin('lid', boiler, 0.2);
    f.loft([disc(-0.1, 0.9), disc(0.5, 0.95), disc(1.4, 0.66), disc(1.9, 0.26)], { cap: [true, true] }); }
  for (const z of [-hz + 2.6, hz - 3.2]) { f.begin(`hoop${z}`, brass); f.loft([band(z - 0.9, 1, 0.1), band(z - 0.8, 1, 0.7), band(z + 0.8, 1, 0.7), band(z + 0.9, 1, 0.1)]); }
  // (the pipe: out of the boiler's side, up, out and back, a wide mouth)
  const way = pipeWay(s, k);
  f.begin('pipe', brass, -0.4);
  f.tube(way, [1.7, 1.75, 1.75, 1.75, 1.8, 1.9], u0, 10);
  const m = way[5], md = norm(sub(way[5], way[4])), mx = sq(u0, md), my = cross(md, mx);
  f.begin('mouth', brass, 0.3);
  f.loft([ring(at3(m, md, -0.6), mx, 2.2, my, 2.2, 12), ring(at3(m, md, 1.8), mx, 2.9, my, 2.9, 12), ring(at3(m, md, 2.5), mx, 2.8, my, 2.8, 12), ring(at3(m, md, 2.2), mx, 2.3, my, 2.3, 12)], {});
  f.begin('throat', strap, -1.2);
  f.flat(ring(at3(m, md, 2), mx, 2.5, my, 2.5, 12));
  // THE FLYWHEEL: a heavy rim, five spokes, a weight in it: one sees it turn
  const hub = P(...TF_PACK.hub as unknown as [number, number, number]), R = TF_PACK.wheel;
  // (it stands a little askew, its face turned back: so it is seen as a wheel from before her and from behind)
  const ax = norm(at3(mul(u1, Math.cos(20 * D)), u0, -Math.sin(20 * D))), ex = cross(u2, ax);
  const E = (deg: number): V3 => { const q = (deg + turns * 360) * D; return at3(mul(ex, -Math.cos(q)), u2, Math.sin(q)); };
  f.begin('wheel', brass);
  f.loft([[1.4, 0.98], [1.4, 0.78], [-1.4, 0.78], [-1.4, 0.98], [0, 1.02], [1.4, 0.98]].map(([y, k]) => Array.from({ length: 24 }, (_, i) => at3(at3(hub, E(i * 15), R * k), ax, y))), { ringed: true });
  f.begin('spokes', brass, -0.8);
  for (let i = 0; i < 5; i++) f.tube([at3(hub, E(i * 72), 1), at3(hub, E(i * 72 + 4), R * 0.8)], [[0.9, 1.1], [0.8, 0.9]], ax, 6);
  f.begin('weight', brass, 0.2);
  { const arc = [-26, -13, 0, 13, 26]; for (const y of [1.1, -1.1]) f.loft([arc.map((q) => at3(at3(hub, E(q), R * 0.8), ax, y)), arc.map((q) => at3(at3(hub, E(q), R * 0.45), ax, y))], { open: true, hard: true }); f.loft([1.1, -1.1].map((y) => arc.map((q) => at3(at3(hub, E(q), R * 0.45), ax, y))), { open: true, hard: true }); }
  f.begin('hub', black, 0.4);
  f.tube([at3(hub, ax, -3.4), at3(hub, ax, 2)], [1.9, 1.8], u0, 10);
  return at3(m, md, 3.4);
}

/** HER WRENCH: a slab of bright iron: a broad round head with a short square mouth, a thick flat shaft, a leather grip, a small ring. Gives the middle of its mouth. */
function wrench(f: Form, s: Skeleton, slide = 0): V3 {
  const p = s.point, ac = s.across, o = at3(s.handR, p, -slide), th = norm(cross(p, ac)), W = TF_WRENCH, Q = (x: number, y: number, z = 0): V3 => at3(o, p, x, ac, y, th, z);
  const T = W.thick / 2, H = W.half, N = W.neck, J = W.jaws;
  // (a plate with broken edges: its face, a slope all round, its side)
  const plate = (name: string, m: Stuff, pts: readonly (readonly [number, number])[], t = T, cut = 0.9, dark?: (i: number) => boolean): void => {
    // (each corner moved in from both its edges; which way in is, by which way round the outline runs)
    const nn = pts.length, round = Math.sign(pts.reduce((q, [x, y], i) => { const [x1, y1] = pts[(i + 1) % nn]; return q + x * y1 - x1 * y; }, 0));
    const inn = pts.map(([x, y], i) => { const [ax, ay] = pts[(i + nn - 1) % nn], [bx, by] = pts[(i + 1) % nn], l0 = Math.hypot(x - ax, y - ay) || 1, l1 = Math.hypot(bx - x, by - y) || 1; const nx = -((y - ay) / l0 + (by - y) / l1) * round, ny = ((x - ax) / l0 + (bx - x) / l1) * round, l = Math.hypot(nx, ny) || 1; return [x + (nx / l) * cut, y + (ny / l) * cut] as const; });
    // (its edge all round, one bright hard slope and a side; within the jaws it is dark; the broad sides are of a quieter steel)
    for (let i = 0; i < nn; i++) {
      const j = (i + 1) % nn, [ix, iy] = inn[i], [jx, jy] = inn[j], [px, py] = pts[i], [qx, qy] = pts[j], d = dark?.(i);
      f.begin(d ? 'notch' : name, d ? inner : m);
      f.flat([Q(px, py, t - cut), Q(qx, qy, t - cut), Q(qx, qy, -t + cut), Q(px, py, -t + cut)]);
      f.begin(name, m);
      f.flat([Q(ix, iy, t), Q(jx, jy, t), Q(qx, qy, t - cut), Q(px, py, t - cut)]);
      f.flat([Q(ix, iy, -t), Q(jx, jy, -t), Q(qx, qy, -t + cut), Q(px, py, -t + cut)]);
    }
    f.begin(`broad${name}`, flat);
    for (const z of [t, -t]) fan(f, inn.map(([x, y]) => Q(x, y, z)), z > 0 ? th : mul(th, -1));
  };
  // THE HEAD: round-shouldered, growing out of the shaft, as broad as it is long; a short square mouth a third as deep as the head, between two blunt jaws; the whole of it turned fifteen
  // degrees to one side. (up its one side to the tip, down into the mouth, across, out again, and back down the other)
  const M = 3.8, half: readonly (readonly [number, number])[] = [[-2.6, 2.7], [-0.2, 3.5], [2, 5.4], [4.5, 7.3], [7.3, 8.2], [10.2, 8.2], [13, 7.8], [15.4, 7], [15.4, M], [9.2, M]];
  const askew = 15 * D, turned = ([x, y]: readonly [number, number]): [number, number] => { const k = clamp((x + 1) / 6), a0 = askew * k * k * (3 - 2 * k), dx = x - 1; return [N + 1 + dx * Math.cos(a0) - y * Math.sin(a0), dx * Math.sin(a0) + y * Math.cos(a0)]; };
  const outline = [...half.map(turned), ...half.map(([x, y]) => [x, -y] as const).reverse().map(turned)];
  plate('jaws', iron, outline, T, 0.6, (i) => i >= half.length - 2 && i <= half.length);
  // (its flat face lies a little deeper, within a raised rim)
  f.begin('panel', panel);
  { const inside = ([[0, 1.6], [2.4, 3.6], [4.8, 5.4], [7.2, 6.2], [8.4, 6.2], [7.4, 4.6]] as const), pts = [...inside.map(turned), ...inside.map(([x, y]) => [x, -y] as const).reverse().map(turned)]; for (const z of [T + 0.08, -T - 0.08]) fan(f, pts.map(([x, y]) => Q(x, y, z)), z > 0 ? th : mul(th, -1)); }
  // the shaft: thick, flat, its edges bright
  plate('shaft', iron, [[-6, -2.4], [-6, 2.4], [N - 2.6, W.shaft], [N - 2.6, -W.shaft]], 1.9, 0.9);
  // (bare steel where her hand is; one thin dark band, where the shaft goes into the head)
  f.begin('grip', strap);
  f.loft([13.2, 13.4, 14.8, 15].map((x, i) => ring(Q(x, 0), ac, i % 3 ? 3 : 2.4, th, i % 3 ? 2.3 : 1.8, 10, { square: 4 })), { cap: [true, true] });
  // the ring
  f.begin('ring', iron);
  f.loft([[1, 1.2], [0.94, 1.7], [0.6, 1.7], [0.5, 1], [0.5, -1], [0.6, -1.7], [0.94, -1.7], [1, -1.2], [1, 1.2]].map(([k, z]) => ring(Q(W.butt, 0, z), p, 3.7 * k, ac, 3.7 * k, 16)), { ringed: true });
  return Q(J - 4, 0);
}
/** A flat face of any outline, cut into threes from ear to ear. */
function fan(f: Form, r: readonly V3[], n: V3): void {
  const x = sq([0.31, 0.5, 0.8], n), y = cross(n, x), q = r.map((p) => [dot(p, x), dot(p, y)] as const);
  let ix = r.map((_, i) => i);
  const area = (a: number, b: number, c: number): number => (q[b][0] - q[a][0]) * (q[c][1] - q[a][1]) - (q[b][1] - q[a][1]) * (q[c][0] - q[a][0]);
  let sum = 0;
  for (let i = 0; i < ix.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; sum += a[0] * b[1] - b[0] * a[1]; }
  if (sum < 0) ix = ix.reverse();
  for (let guard = 0; ix.length > 2 && guard < 200; guard++) {
    let cut = false;
    for (let i = 0; i < ix.length; i++) {
      const a = ix[(i + ix.length - 1) % ix.length], b = ix[i], c = ix[(i + 1) % ix.length];
      if (area(a, b, c) <= 1e-6) continue;
      if (ix.some((k) => k !== a && k !== b && k !== c && area(a, b, k) >= -1e-9 && area(b, c, k) >= -1e-9 && area(c, a, k) >= -1e-9)) continue;
      f.tri(r[a], r[b], r[c], n, n, n);
      ix.splice(i, 1);
      cut = true;
      break;
    }
    if (!cut) break;
  }
}
export { DENIM, HAIR };
export type { Dots };
