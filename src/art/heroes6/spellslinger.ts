// THE GUNSLINGER (his name in the game: Spellslinger): who he is to the eye, painted as a true solid of flat pieces under one light with the heroes' own
// tool (art/anew_solid.ts). A long thin old outlaw: a wide flat black hat, long white hair and a long white moustache, a short mantle the colour of bone,
// and a dusk-blue coat whose tails are half his outline (art/heroes6/spellslinger_cloth.ts). In each hand a wand: one long bleached bone, a claw of bone at
// its end round a drop of light. No trigger, no barrel.
//   WHAT HE COUNTS, HE WEARS: six small lights round the crown of his hat, one for each shot. Each is a stuff of its own (`LAMPS`), so that a picture in
//   which every light has its own colour's number can put out any of them.
//   THE MANTLE CANNOT BE PIERCED BY AN ARM: it is a yoke over his chest and back and one cap to each shoulder that goes with the arm under it.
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

// --- HIS COLOURS, seven tones each, the dark going to indigo
const COATC = ramp7('#0f0d2a', '#1a1a46', '#29306a', '#3c4b8c', '#5670ac', '#7f9cca', '#b4cce6');
const LINING = ramp7('#120a26', '#241436', '#3c2242', '#5a344c', '#7c4c56', '#a06a66', '#c89684');
const BONEC = ramp7('#241c3e', '#463a5e', '#74657c', '#a8967e', '#d2c09a', '#efe2bc', '#fffbe6');
const HAT = ramp7('#0b0920', '#15122e', '#211d40', '#322d54', '#4a456e', '#6c6890', '#9c9ab8');
const DARKS = ramp7('#0d0a20', '#191530', '#272040', '#393050', '#504462', '#6e607a', '#988a9c');
const BOOT = ramp7('#0f0a1c', '#1e1428', '#33202e', '#4c3034', '#6c483e', '#94694c', '#c29a6c');
const SKIN = ramp7('#2a1430', '#54283e', '#84443e', '#b06a50', '#d4936a', '#f0bc8e', '#ffe2ba');
const WHITE = ramp7('#2e2a54', '#565284', '#8480b0', '#b4b4d6', '#dadcee', '#f4f6fc', '#ffffff');
const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const INK7 = ramp7(...Array.from({ length: 7 }, () => '#0e0c24'));
/** A light of his hat, burning and gone out: its four dots. */
export const LAMP_ON: readonly RGB[] = ramp7('#d8fffa', '#5ce8f0', '#3cdce8', '#1ca6c4'), LAMP_OUT: readonly RGB[] = ramp7('#3c4a72', '#2a3458', '#2a3458', '#1c2444');

const D = Math.PI / 180;
const sq = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0): V3 => (p[2] < least ? [p[0], p[1], least] : p);

/** How long a wand is before the hand, and behind it. */
export const WAND = { fore: 15.5, butt: 4.6 } as const;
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
export interface SlState { q: Posed; s: Skeleton; hung: Hung; lamps?: number; wand?: WandLook; /** no wands in his hands (in town) */ bare?: boolean }
export interface SlFrame { px: Px; drawn: Drawn7; ax: number; ay: number; muzzleR: readonly [number, number]; muzzleL: readonly [number, number]; hat: readonly [number, number]; st: Stage; /** the dots of his hat's lights: where, which light, which of its four dots */ lampDots: readonly (readonly [number, number, number])[]; /** the numbers of his wands' two stuffs, the bone and the light */ stuffs: { bone: number; light: number }; /** his lights laid again on a picture made of this one (its tones held still) */ again: (px: Px) => readonly (readonly [number, number, number])[] }

export const wandsOf = (q: Posed): { r: V3; l: V3 } => ({ r: heading(q.wAz, q.wEl), l: heading(q.pAz, q.pEl) });
/** The way a wand points once it is turned round the fingers. */
const spun = (g: V3, fd: V3, turns: number): V3 => (turns % 1 === 0 ? g : about(g, norm(cross(g, sq(fd, g)), [0, 1, 0]), turns * 360));

export function paintSpellslinger(f: SlState, side: WuSide, rim: string | null = WU_RIM, size = CANVAS3, lit?: SlState): SlFrame {
  const own = build(f, side, size);
  const still = lit && lit !== f ? build(lit, side, size) : null;
  const drawn = paint7(own.b, own.st, own.sheets, size.w, size.h, rim, still?.b);
  const lampDots = lampsOn(f, own, drawn, drawn.px, size);
  return { px: drawn.px, drawn, lampDots, stuffs: own.stuffs, ax: own.ax, ay: size.ay, muzzleR: own.muzzleR, muzzleL: own.muzzleL, hat: own.hat, st: own.st, again: (px) => lampsOn(f, own, drawn, px, size) };
}
/** HIS HAT'S LIGHTS, two dots by two each, wherever the crown itself is seen, laid on `px`. */
function lampsOn(f: SlState, own: ReturnType<typeof build>, drawn: Drawn7, px: Px, size: typeof CANVAS3): [number, number, number][] {
  const lampDots: [number, number, number][] = [], glim = 1 - f.q.out;
  own.lampsAt.forEach((p, i) => {
    const [x, y] = own.st.at(p), x0 = Math.round(x - 1), y0 = Math.round(y - 1), z = own.st.near(p), on = i < (f.lamps ?? 6) && glim > 0.35;
    for (let j = 0; j < 4; j++) {
      const X = x0 + (j & 1), Y = y0 + (j >> 1), k = Y * size.w + X;
      if (X < 1 || Y < 1 || X >= size.w - 1 || Y >= size.h - 1 || drawn.z[k] > z + 1.6 || (drawn.z[k] === -Infinity && j !== 0 && drawn.z[y0 * size.w + x0] === -Infinity && drawn.z[(y0 + 1) * size.w + x0] === -Infinity)) continue;
      const c = (on ? LAMP_ON : LAMP_OUT)[j];
      px.d.set([c[0], c[1], c[2], 255], k * 4);
      lampDots.push([k, i, j]);
    }
  });
  return lampDots;
}

function build(f: SlState, side: WuSide, size: typeof CANVAS3): { b: Solid7; st: Stage; sheets: Sheet[]; ax: number; lampsAt: V3[]; stuffs: { bone: number; light: number }; muzzleR: [number, number]; muzzleL: [number, number]; hat: [number, number] } {
  const { q, s, hung } = f, B = SL, look = f.wand ?? PLAIN_WAND;
  const { spin, camera } = WU_SPIN[side], ax = Math.round(WU_SPIN[side].ax + (size.w - CANVAS3.w) / 2);
  const raw = stage(camera, ax, size.ay, size), sheets: Sheet[] = [], part0 = raw.part;
  raw.part = (w) => { const p = part0(w); sheets.push(p); return p; };
  const st = turnedStage(raw, spin), b = new Solid7();
  b.sun = 0.55;
  const [cf, cl, cu] = s.upper, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  const lamp = Math.max(0, 1 - q.out);

  const coat = b.stuff({ ramp: COATC, gain: 1.3, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.8, whole: 6, takes: 0.35 });
  const lining = b.stuff({ ramp: LINING, gain: 1.2, lift: -0.02, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.6, whole: 6, takes: 0 });
  const bone = b.stuff({ ramp: BONEC, gain: 1.3, lift: 0.05, steps: [1, 1, 2, 3, 4, 5, 6], seam: 0.5, whole: 5, takes: 0.25 });
  const hat = b.stuff({ ramp: HAT, gain: 1.2, lift: -0.1, steps: [0, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 5, takes: 0 });
  const darks = b.stuff({ ramp: DARKS, gain: 1.25, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 5, takes: 0.3 });
  const boot = b.stuff({ ramp: BOOT, gain: 1.3, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 5, takes: 0 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.15, lift: 0.15, steps: [2, 3, 3, 4, 4, 5, 5], least: 3, whole: 3, takes: 0.2 });
  // (his face, in the shade of the brim: the same skin as his hands, light enough to be read there)
  const facing = b.stuff({ ramp: SKIN, gain: 0.9, lift: 0.3, steps: [3, 4, 4, 4, 5, 5, 6], least: 3, whole: 3, takes: 0 });
  const white = b.stuff({ ramp: WHITE, gain: 1.2, lift: 0.1, steps: [1, 2, 3, 4, 5, 6, 6], least: 2, seam: 0.5, whole: 3, takes: 0 });
  const tache = b.stuff({ ramp: WHITE, gain: 1.1, lift: 0.14, steps: [4, 4, 4, 5, 5, 6, 6], least: 4, whole: 3, takes: 0, bold: 1.5 });
  const ink = b.stuff({ ramp: INK7, takes: 0 });
  const wandS = b.stuff({ ramp: look.skin, gain: 1.3, lift: 0.14, steps: [1, 2, 3, 4, 5, 5, 6], least: 2, bold: 1.8, takes: 0 });
  const dim = (r: typeof LIGHT): typeof LIGHT => r.map((c, i) => c.map((v, k) => Math.round(v * lamp + INK7[i][k] * (1 - lamp))) as unknown as (typeof LIGHT)[0]);
  const glow = b.stuff({ ramp: dim(look.light), takes: 0, glows: true, bold: 1.8, paint: (u, _v, t) => Math.round(u) - t });

  // --- HIS LEGS: narrow dark trousers into tall boots
  const [lH, lK, lA] = B.legR;
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, heel = L ? s.heelL : s.heelR, toe = L ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee));
    const tf = sq(foot, td), ts = norm(cross(td, tf)), sf = sq(foot, sd), ss = norm(cross(sd, sf));
    b.loft(`thigh${S}`, darks, [[0, lH + 0.7], [0.5, lH + 0.4], [1, lK + 0.5]].map(([t, r]) => ring(lerp3(hip, knee, t), mul(tf, r * 1.05), mul(ts, r), 6)), { cap: [true, true] });
    b.loft(`knee${S}`, darks, [[-0.02, lK + 0.5], [0.3, lK + 0.5]].map(([t, r]) => ring(lerp3(knee, ankle, t), mul(sf, r), mul(ss, r), 6)), { cap: [true, true] });
    b.loft(`shaft${S}`, boot, [[0.2, lK + 1.35, 0], [0.32, lK + 1.0, 0.1], [0.7, lA + 0.9, 0.3], [1.04, lA + 0.7, 0]].map(([t, r, back]) => ring(at3(lerp3(knee, ankle, t), sf, -back), mul(sf, r), mul(ss, r * 0.94), 6)), { cap: [true, true] });
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), long = len(sub(toe, heel));
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.75, 0.75], [0, 1], [0.75, 0.75], [1, 0]].map(([l, z]) => floor(at3(at3(heel, foot, x), fs, l * w, fu0, z * hi), 0.02));
    b.loft(`foot${S}`, boot, [row(-1.2, 1.7, 3.0), row(long * 0.32, 2.0, 4.4), row(long * 0.75, 2.3, 2.7), row(long + 1.3, 1.6, 1.7), row(long + 3.0, 0.4, 0.9)], { cap: [true, true] });
  }

  // --- HIS TRUNK: a dark waistcoat, the coat over it, open before
  const [ribs, belly, pel] = trunkOf(B, s);
  const up = (o: { c: V3; r: readonly [V3, V3, V3]; h: V3 }, k: number): V3 => add(o.c, mul(o.r[2], o.h[2] * k));
  b.loft('hips', darks, [ring(up(pel, 0.6), mul(hf, B.waistDeep + 0.3), mul(hl, B.waistHalf + 0.3), 8), ring(up(pel, -0.2), mul(hf, B.pelvisDeep + 0.4), mul(hl, B.pelvisHalf + 0.4), 8), ring(add(s.pelvis, mul(hu, -3.2)), mul(hf, B.pelvisDeep - 0.6), mul(hl, B.pelvisHalf - 0.6), 8)], { cap: [true, true] });
  const TR = [
    [add(s.neck, mul(cu, -0.5)), cf, 2.6, cl, 3.6],
    [up(ribs, 0.55), cf, B.ribDeep * 0.95, cl, B.shoulderHalf * 0.84],
    [up(ribs, 0.0), cf, B.ribDeep + 0.5, cl, B.ribHalf + 0.9],
    [lerp3(up(ribs, -0.7), belly.c, 0.6), norm(add(cf, s.belly[0])), B.waistDeep + 0.7, norm(add(cl, s.belly[1])), B.waistHalf + 0.9],
    [add(s.waist, mul(hu, -0.6)), hf, B.waistDeep + 1.0, hl, B.waistHalf + 1.0],
  ] as const;
  b.loft('vest', darks, TR.map(([c, x, a, y, w]) => ring(c, mul(x, a), mul(y, w), 10)), { cap: [true, true] });
  // (the coat's upper part: a sheet round his back, its edges standing off his chest)
  b.loft('body', coat, TR.slice(1).map(([c, x, a, y, w], i) => Array.from({ length: 11 }, (_, j) => { const deg = (38 + i * 3 + (j * (284 - i * 6)) / 10) * D, o = 0.9 + (j === 0 || j === 10 ? 0.5 : 0); return at3(c, x, Math.cos(deg) * (a + o), y, Math.sin(deg) * (w + o)); })), { open: true, back: lining });
  // THE TAILS: long points and short, folded: every other strand stands out, the one beside it in
  const C = hung.coat, nK = C[0].length, outAt = C.map((r, j) => { const a = C[Math.max(0, j - 1)], c = C[Math.min(C.length - 1, j + 1)]; return r.map((_, i) => norm(cross(norm(sub(c[i], a[i])), norm(sub(r[Math.min(nK - 1, i + 1)], r[Math.max(0, i - 1)]))), [0, 0, 1])); });
  const pt = C.map((r, j) => r.map((p, i) => { const o = outAt[j][i], body = sub(p, s.waist), way = o[0] * body[0] + o[1] * body[1] >= 0 ? 1 : -1; return floor(add(p, mul(o, way * (j % 2 ? 0.95 : -0.15) * Math.min(1, i / 3))), 0.3); }));
  // (great folds, each a name: the edge between two is seen)
  const FOLD = [0, 0, 1, 1, 2, 3, 4, 5, 5, 6, 6];
  for (let j = 0; j + 1 < C.length; j++) for (let i = 0; i + 1 < nK; i++) if (j !== VENT || i < 1) b.quad(`tail${FOLD[j]}`, coat, pt[j][i], pt[j][i + 1], pt[j + 1][i + 1], pt[j + 1][i], (j % 2 ? 0.03 : -0.03) - (i >= nK - 2 ? 0.03 : 0), lining);
  // (its half belt behind, two buttons of bone)
  b.loft('tab', coat, [1.6, -1.0].map((y) => [130, 155, 180, 205, 230].map((d) => at3(add(s.waist, mul(hu, y + 1.6)), hf, Math.cos(d * D) * (B.waistDeep + 2.7), hl, Math.sin(d * D) * (B.waistHalf + 2.7)))), { open: true, dk: () => -0.16 });
  b.loft('belt', boot, [[0.6, 1.5], [-1.6, 1.7]].map(([y, o]) => ring(add(s.waist, mul(hu, y - 0.4)), mul(hf, B.waistDeep + o), mul(hl, B.waistHalf + o), 10)), {});
  b.block('buckle', bone, at3(add(s.waist, mul(hu, -0.9)), hf, B.waistDeep + 1.9), mul(hl, 1.5), mul(hu, 1.2), mul(hf, 0.4));

  // --- THE MANTLE: a yoke, bone pale, with a torn edge; a dark kerchief at his throat
  const yoke = (t: number, o: number, n: number): V3[] => ring(at3(lerp3(s.neck, s.ribs, t), cf, 0.2), mul(cf, B.ribDeep * (0.62 + t * 0.62) + o), mul(cl, B.shoulderHalf * (0.5 + t * 0.62) + o), 12, n ? (_d, j) => 1 + (j % 2 ? n : -n) * 0.5 : undefined);
  const edgeY = yoke(0.66, 1.9, 0.06).map((p, j) => add(p, mul(cu, j % 2 ? -1.9 : 0.9)));
  b.loft('yoke', bone, [yoke(-0.1, 0.4, 0), yoke(0.12, 1.5, 0), edgeY], { dk: (i) => (i ? 0 : 0.04) });
  b.loft('collar', darks, [ring(at3(s.neck, cu, 2.6, cf, 0.6), mul(cf, 2.6), mul(cl, 2.8), 8), ring(at3(s.neck, cu, 0.4, cf, 0.4), mul(cf, 3.6), mul(cl, 4.0), 8)], {});

  // --- HIS ARMS
  const [aS, aE, aW] = B.armR;
  const muzzles: Record<'L' | 'R', V3> = { L: s.handL, R: s.handR };
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hand = L ? s.handL : s.handR;
    const outS = mul(cl, L ? 1 : -1), ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf)), vf = sq(bend, fd), vs = norm(cross(fd, vf));
    b.loft(`upper${S}`, coat, [[0, aS + 0.7], [0.5, aS + 0.8], [1, aE + 0.9]].map(([t, r]) => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r), 6)), { cap: [true, true] });
    const fore = (t: number, r: number): V3[] => ring(lerp3(el, hand, t), mul(vf, r), mul(vs, r), 6);
    b.loft(`fore${S}`, coat, [fore(-0.08, aE + 0.6), fore(0.15, aE + 1.0), fore(0.55, aW + 1.2)], { cap: [true, true] });
    b.loft(`cuff${S}`, coat, [fore(0.48, aW + 1.7), fore(0.78, aW + 2.3), fore(0.8, aW + 0.9)], { cap: [true, true], dk: () => 0.12 });
    // the hand, closed round the bone
    const turns = f.bare ? 0 : q.gale, aim = L ? heading(q.pAz, q.pEl) : s.point, g = f.bare ? norm(cross(fd, bend), cl) : spun(aim, fd, turns);
    const par = Math.abs(dot(fd, g)), reach = par > 0.97 ? sq(bend, g) : sq(fd, g), over = norm(cross(g, reach)), bh = dot(over, sub(hand, ribs.c)) >= 0 ? over : mul(over, -1), k = 0.86;
    b.loft(`wrist${S}`, skin, [fore(0.7, aW + 0.2), fore(0.96, aW + 0.1)], { cap: [true, true] });
    const F = [[-2.6, 1.0, 2.0], [-0.4, 2.4, 2.5], [1.5, 2.4, 2.6], [2.8, 0.8, 2.6], [2.5, -1.7, 2.5], [0.2, -2.2, 2.4]] as const;
    const e3 = ([x, o, w]: readonly [number, number, number], t: number): V3 => at3(hand, reach, x * k, bh, o * k, g, t * w * k);
    for (let i = 0; i < F.length; i++) b.quad(`fist${S}`, skin, e3(F[i], -1), e3(F[(i + 1) % 6], -1), e3(F[(i + 1) % 6], 1), e3(F[i], 1), i === 1 ? 0.12 : i > 2 ? -0.1 : 0);
    for (const t of [-1, 1]) for (let i = 1; i < 5; i++) b.tri(`fist${S}`, skin, e3(F[0], t), e3(F[i], t), e3(F[i + 1], t), -0.04);
    // the mantle's cap over the shoulder: goes with the arm
    const pc = at3(sh, outS, 0.3, cu, 0.2), pf = sq(cf, norm(add(cu, mul(ud, -0.35)))), upS = sq(cu, pf), outP = sq(norm(add(mul(outS, 0.8), mul(ud, 0.6))), pf);
    const bow = (deg: number, r: number, jag = 0): V3[] => { const way = norm(add(mul(upS, Math.cos(deg * D)), mul(sq(outP, upS), Math.sin(deg * D)))); return [-88, -50, 0, 50, 88].map((t, j) => add(at3(pc, way, Math.cos(t * D) * r, pf, Math.sin(t * D) * (r + 0.2)), mul(ud, jag * (j % 2 ? 1.4 : -0.5)))); };
    b.loft(`cap${S}`, bone, [bow(-58, 4.2), bow(0, 4.7), bow(58, 5.2), bow(100, 5.7, 1)], { open: true });
    if (!f.bare) muzzles[S] = wand(b, wandS, glow, hand, g, sq(bh, g), look.kind, q.draw, lamp, L ? 'a' : 'b');
  }

  // (in town: both crossed on his back, the lights up behind his shoulders, over the coat and under his hair)
  if (f.bare) for (const e of [1, -1]) {
    const g = norm(at3([0, 0, 0], cu, 0.86, cl, e * 0.56)), mid0 = at3(lerp3(s.ribs, s.neck, 0.18), cf, -(B.ribDeep + 3.1 + (e > 0 ? 1.5 : 0)));
    wand(b, wandS, glow, at3(mid0, g, -4.5), g, mul(cf, -1), look.kind, 0, lamp, e > 0 ? 'a' : 'b');
  }

  // --- HIS HEAD: a lean face, a great white moustache, white hair, and the hat
  const R = mul(B.headR, 1.1), H = (x: number, y: number, z: number): V3 => at3(s.head, ff, x * R[0], fl, y * R[1], fu, z * R[2]);
  b.loft('neck', skin, [ring(at3(s.neck, cu, 0.4), mul(cf, 1.8), mul(cl, 1.8), 6), ring(H(-0.05, 0, -0.4), mul(ff, 1.8), mul(fl, 1.8), 6)], { dk: () => -0.08 });
  // (from his chin up: how high, how far forward, how far back, how wide: a long jaw, cheekbones)
  b.loft('face', facing, ([[-1.42, 0.86, 0.1, 0.36], [-1.12, 0.98, -0.3, 0.6], [-0.5, 0.94, -0.7, 0.88], [0.1, 1.0, -0.95, 1.02], [0.5, 1.0, -0.95, 1.0], [1.0, 0.8, -0.8, 0.85]] as const).map(([u, f0, k, w]) => [[f0, 0], [f0 * 0.95, w * 0.5], [f0 * 0.5, w * 0.94], [(f0 + k) / 2 - 0.15, w], [k, w * 0.5], [k, -w * 0.5], [(f0 + k) / 2 - 0.15, -w], [f0 * 0.5, -w * 0.94], [f0 * 0.95, -w * 0.5]].map(([x, y]) => H(x, y, u))), { cap: [true, true] });
  // (a long straight nose)
  b.tri('face', facing, H(1.0, 0.02, 0.36), H(1.5, 0, -0.22), H(0.92, 0.26, -0.28), 0.12);
  b.tri('face', facing, H(1.0, -0.02, 0.36), H(0.92, -0.26, -0.28), H(1.5, 0, -0.22), 0.12);
  // the hair at the sides and behind
  b.loft('mane', white, [[0.62, 1.1], [0.0, 1.2], [-0.75, 1.12]].map(([u, r]) => [96, 118, 145, 180, 215, 242, 264].map((d) => H(Math.cos(d * D) * r * 1.02 - 0.05, Math.sin(d * D) * r * 1.08, u))), { open: true, back: white });
  const h3 = hung.hair, HW = [1.9, 1.8, 1.5, 0.3];
  h3.forEach((row, j) => { const side1 = norm(add(mul(fl, 1), mul(cl, 1))); b.loft(`hair${j}`, white, row.map((p, i) => [at3(p, side1, HW[i]), at3(p, side1, 0, sub(p, s.neck), 0.09), at3(p, side1, -HW[i])]), { open: true, back: white, dk: () => (j === 1 ? 0 : -0.06) }); });
  // THE MOUSTACHE: two long tusks of white from under his nose past his jaw
  for (const e of [1, -1]) b.loft('tache', tache, ([[1.32, 0.04, -0.42, 0.24], [1.3, 0.5, -0.56, 0.36], [1.08, 1.04, -0.86, 0.32], [0.94, 1.3, -1.5, 0.06]] as const).map(([x, y, z, r]) => [H(x + r * 0.6, y * e, z), H(x, (y + r) * e, z + r * 0.6), H(x - r, y * e, z), H(x, (y - r) * e, z - r * 0.8)]), { cap: [true, true], dk: () => 0.05 });
  // HIS EYES, narrowed, each a dark dot under a white brow of two; his nose, a lit dot and its shade: set dot by dot, or at his size there is no face
  const away = st.seen(fl)[0] >= 0 ? 1 : -1, facingUs = dot(norm([ff[0], ff[1], 0]), norm([st.eye[0], st.eye[1], 0]));
  for (const e of [1, -1]) {
    // (the eye further from us would go round the face's edge as he turns: it stands nearer his nose, so that both are there till he is nearly side-on)
    const far = facingUs > 0.45 && facingUs < 0.94 && st.near(H(1, e * 0.46, 0.2)) < st.near(H(1, -e * 0.46, 0.2)), p = far ? H(1.0, e * 0.12, 0.2) : H(1.0, e * 0.5, 0.2);
    b.dot(p, ink, 0, 'face', 0, 0, 4);
    b.dot(p, tache, 5, 'face', 0, -1, 4);
    if (!far) b.dot(p, tache, 4, 'face', e * away, -1, 4);
  }
  b.dot(H(1.2, 0, -0.18), facing, 6, 'face', 0, 0, 4);
  b.dot(H(1.2, 0, -0.18), facing, 2, 'face', 1, 0, 4);

  // THE HAT: worn pushed back a little; `pt` pulls it down over his eyes
  const push = q.pt, tip = (12 - 39 * push) * D;
  const hatU = norm(at3([0, 0, 0], fu, Math.cos(tip), ff, -Math.sin(tip))), hatF = norm(cross(fl, hatU));
  const seat = at3(s.head, fu, R[2] * (0.84 - 0.56 * push), ff, -R[0] * (0.12 - 0.3 * push));
  const oval = (r: number, w: number, y: number, dip = 0): V3[] => Array.from({ length: 14 }, (_, j) => { const a = ((j + 0.5) / 14) * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a); return floor(at3(at3(seat, hatF, c * r * (c > 0 ? 0.72 : 1)), fl, n * w, hatU, y + dip * n * n - dip * 0.4 * c * c + (c > 0 ? 2.4 * (1 - push) * c * c * (r / 9.4) ** 2 : 0)), 0.2); });
  const BR = 9.4, BW = 10.8;
  b.loft('brim', hat, [oval(4.4, 4.2, 1.0), oval(BR, BW, 0.85, 1.0)], { dk: () => 0.1 });
  b.loft('brimedge', hat, [oval(BR, BW, 0.85, 1.0), oval(BR, BW, -0.1, 1.0)], { dk: () => -0.02 });
  b.loft('underbrim', hat, [oval(BR, BW, -0.1, 1.0), oval(3.6, 3.6, -0.2)], { dk: () => -0.25 });
  b.loft('crown', hat, [oval(5.0, 4.7, 0.7), oval(4.9, 4.6, 5.2)], { dk: () => 0.02 });
  b.loft('crowntop', hat, [oval(4.9, 4.6, 5.2), oval(3.4, 3.1, 4.6), oval(0.3, 0.3, 4.5)], { dk: () => 0.06 });
  // HIS SIX LIGHTS, set round the crown's upper edge, so that all six are seen from every side
  const lampAt = (i: number): V3 => { const a = (30 + i * 60) * D; return at3(at3(seat, hatF, Math.cos(a) * 4.9), fl, Math.sin(a) * 4.7, hatU, 5.3); };
  const m = (p: V3): [number, number] => { const [x, y] = st.at(p); return [x - ax, y - size.ay]; };
  return { b, st, sheets, ax, stuffs: { bone: wandS, light: glow }, lampsAt: Array.from({ length: 6 }, (_, i) => lampAt(i)), muzzleR: m(muzzles.R), muzzleL: m(muzzles.L), hat: m(at3(seat, hatU, 6)) };
}

/** ONE WAND: a long bone, knuckled at the butt and before the hand, thinner in the middle, and at its end what holds the drop of light. Gives back where the light sits. */
export function wand(b: Solid7, bone: number, glow: number, hand: V3, g: V3, side: V3, kind: WandLook['kind'], burn: number, lamp: number, which = hand[1] > 0 ? 'a' : 'b'): V3 {
  const x = side, y = norm(cross(g, x)), P = (u: number): V3 => add(hand, mul(g, u));
  const R = (u: number, r: number): V3[] => ring(P(u), mul(x, r), mul(y, r), 6);
  const end = WAND.fore;
  b.loft('shaftw' + which, bone, [[-WAND.butt, 0.7], [-WAND.butt + 0.7, 1.75], [-WAND.butt + 2.0, 1.55], [-2.3, 1.0], [2.6, 1.05], [5.5, 0.95], [9.4, 1.05], [end - 4.0, 1.5]].map(([u, r]) => R(u, r)), { cap: [true, true] });
  const n = 'claw' + which, c = P(end);
  if (kind === 'claw' || kind === 'horn') {
    const k = kind === 'claw' ? 3 : 2;
    for (let i = 0; i < k; i++) {
      const a = (i / k) * 2 * Math.PI + 0.5, o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), t = norm(cross(g, o));
      const row = (u: number, r: number, w: number): V3[] => [at3(P(u), o, r + w, t, 0), at3(P(u), o, r, t, w), at3(P(u), o, r - w, t, 0), at3(P(u), o, r, t, -w)];
      b.loft(n, bone, kind === 'claw' ? [row(end - 4.4, 0.8, 0.9), row(end - 2.0, 2.5, 0.7), row(end + 0.4, 2.9, 0.5), row(end + 2.2, 2.2, 0.12)] : [row(end - 4.4, 0.8, 1.1), row(end - 2.0, 2.9, 0.95), row(end + 1.6, 4.0, 0.75), row(end + 5.0, 2.6, 0.12)], { cap: [true, true] });
    }
  } else if (kind === 'spine') {
    for (const u of [-1.4, 3.2, 6.0, 8.8]) b.loft(n, bone, [R(u, 1.0), R(u + 0.8, 2.3), R(u + 1.7, 1.0)], { cap: [true, true] });
    b.loft(n, bone, [R(end - 4, 1.4), R(end - 2.4, 2.4), R(end - 1.6, 1.4)], { cap: [true, true] });
  } else {
    for (const e of [1, -1]) { const row = (u: number, r: number, w: number): V3[] => [at3(P(u), x, e * (r + w)), at3(P(u), x, e * r, y, w), at3(P(u), x, e * (r - w)), at3(P(u), x, e * r, y, -w)]; b.loft(n, bone, [row(end - 4.4, 0.6, 1.1), row(end - 1, 2.6, 0.9), row(end + 3.6, 2.3, 0.7), row(end + 5.4, 2.4, 0.2)], { cap: [true, true] }); }
  }
  const r = (2.15 + 0.9 * burn) * (0.35 + 0.65 * lamp), at = b.tris.length;
  b.ball('drop' + which, glow, c, mul(x, r), mul(y, r), mul(g, r * 1.15), 4, 6);
  // (white in its middle toward the light, cyan round it)
  for (const t of b.tris.slice(at)) (t.uv as unknown as number[]).fill(t.n[2] > 0.1 ? 6 : t.n[2] > -0.5 ? 4 : 3);
  if (lamp > 0.3) b.glows.push({ a: c, b: c, r: 6 + 3 * burn, k: 0.9 });
  return c;
}
export { solve };
