// THE CLERIC DRAWN LARGE (27 December 2026): a warrior nun, stern, planted and sure. Painted by the one brush of the heroes drawn large (art/first/cleric_paint.ts) on bones of her own
// (art/first/cleric_bones.ts). NOTHING OF HER OLD PICTURE IS IN IT, only what she wears: a dark veil that flies, a white band across her brow and a white wimple down into a broad collar, a steel
// breast and steel shoulders over a heavy blue habit, sleeves rolled up from strong bare forearms, a wide belt, steel on her legs under the habit; the flail; the shield of light. No sign of any faith.
//   HER COLOURS: blue is the loud one; white linen and steel are the light; the veil is the deep dark; a little copper. Cyan is the shield and what its light falls on, and nothing else.
//   HER HABIT is two hung sheets with a slit at each thigh, her veil a third (art/first/cleric_cloth.ts): they are stepped through a move once, every picture takes them from there.
import type { Px } from '../../engine/px';
import { FRIEND_RIM } from '../hero3_knight';
import { edge } from '../kit';
import { Form, at3, bump, camera, clamp, mean, mixed, paint, ring, rgb, sq, step, tones } from './cleric_paint';
import type { Cam, Lamp, Look, Painted, RGB, Stuff } from './cleric_paint';
import { Hung } from './cleric_cloth';
import type { Now, Rod, SheetOf } from './cleric_cloth';
import { CF_CANVAS, CF_SPIN } from './cleric_bare';
import type { CfSide } from './cleric_bare';
import { CF_BODY, CF_FLAIL, CF_SHIELD, chainOf, haftOf, shieldAt } from './cleric_bones';
import type { ShieldAt } from './cleric_bones';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';

const B = CF_BODY, D = Math.PI / 180;

// --- WHAT SHE IS MADE OF: five tones each, a good step apart, darkest first --------------------------------------------------------------------------
const STEEL = tones('#1a1746', '#39497e', '#7593b4', '#cddfe8', '#fffdf4');
const IRONS = tones('#14123a', '#2b3364', '#587090', '#a4bac6', '#f6faf4');
const HABIT = tones('#0e1038', '#1b2870', '#2c50ae', '#5488de', '#a2d0f8');
const UNDER = tones('#0b0a2a', '#141650', '#1e2c7a', '#30479c', '#5272bc');
const VEIL = tones('#0d0a28', '#1b1448', '#312270', '#4f3c98', '#8472c4');
const VEILIN = tones('#0a0820', '#140f38', '#231a58', '#382a78', '#5a4a9c');
const LINEN = tones('#4b4788', '#8a90c2', '#ccd4e8', '#f6f6f2', '#ffffff');
const SKIN = tones('#4a1a3e', '#8e404c', '#cf7c60', '#f3b088', '#ffdcb4');
const COPPER = tones('#230c24', '#52222a', '#924a30', '#ce8442', '#f8c874');
const WOOD = tones('#1c0c22', '#3c1c2c', '#683834', '#9a6044', '#cc9464');
const MAIL = tones('#0f0c2c', '#1f1e4a', '#38406e', '#667498', '#9caac4');
export const LIGHTS = tones('#0b4a68', '#1295b2', '#22d0e0', '#7af0f0', '#d8fffa', '#ffffff');

const steelShade = (d: Look): number => {
  const lit = 0.9 + 2.8 * d.nl + 0.35 * step(0.86, 0.96, d.nl), dark = 0.98 + 0.9 * (0.62 * d.nz + 0.6 * d.ny) - 0.9 * clamp(d.nx - 0.3) + (d.nx > 0.2 ? 0.5 * step(0.45, 0.85, 1 - d.nz) : 0);
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.7 * d.occ;
};
const cloth = (base: number, gain: number, dk = 1) => (d: Look): number => {
  const lit = base + gain * d.nl, dark = dk + 0.6 * clamp(d.ny) + 0.5 * clamp(-d.nx) + 0.2 * d.nz;
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.8 * d.occ;
};
const steel: Stuff = { tones: STEEL, shade: steelShade, rim: 0.9, under: 1.2, whole: 4 };
/** (the breast: a tone under the shoulders and the white of her collar, so that these two are the light on her) */
const breaststeel: Stuff = { tones: STEEL, shade: (d) => 0.35 + 0.82 * steelShade(d), rim: 0.8, under: 1.1, whole: 6, most: 3 };
const iron: Stuff = { tones: IRONS, shade: steelShade, rim: 0.9, under: 0.8, whole: 3 };
const link: Stuff = { tones: IRONS, shade: (d) => 1.6 + 1.7 * d.nl, rim: 0.5, under: 0.5, whole: 3, bold: 1.5, most: 3 };
const ballIron: Stuff = { tones: IRONS, shade: (d) => 0.35 + 0.78 * steelShade(d), rim: 0.3, under: 0.6, whole: 6, most: 3 };
const spikeSteel: Stuff = { tones: STEEL, shade: (d) => 1.0 + 3.4 * d.nl * (0.5 + 0.5 * d.sun), rim: 0.6, under: 0, whole: 3, least: 1 };
const habit: Stuff = { tones: HABIT, shade: cloth(1.05, 2.3, 0.9), rim: 0.4, under: 0.8, whole: 12, takes: 0.8 };
const under: Stuff = { tones: UNDER, shade: cloth(0.5, 1.7, 0.4), rim: 0.1, under: 0.7, whole: 6, takes: 0.7 };
const veil: Stuff = { tones: VEIL, shade: cloth(0.9, 2.2, 0.8), rim: 0.5, under: 0.7, whole: 12, takes: 0.7 };
const veilin: Stuff = { tones: VEILIN, shade: cloth(0.5, 1.7, 0.5), rim: 0.1, under: 0.6, whole: 6, takes: 0.6 };
const linen: Stuff = { tones: LINEN, shade: cloth(1.5, 2.5, 1.35), rim: 0.6, under: 0.9, whole: 4, takes: 0.9 };
const skin: Stuff = { tones: SKIN, shade: cloth(1.3, 2.3, 1.25), rim: 0.4, under: 0.7, whole: 3, takes: 0.8 };
const skinlit: Stuff = { ...skin, takes: 0 }, ironlit: Stuff = { ...iron, takes: 0 }, linenlit: Stuff = { ...linen, takes: 0 };
const copper: Stuff = { tones: COPPER, shade: cloth(1.0, 2.7, 0.9), rim: 0.8, under: 0.8, whole: 3, takes: 0.5 };
const wood: Stuff = { tones: WOOD, shade: cloth(1.0, 2.6, 0.9), rim: 0.7, under: 0.5, whole: 3, bold: 1.4 };
const mail: Stuff = { tones: MAIL, shade: cloth(0.6, 1.9, 0.5), rim: 0.4, under: 0.7, whole: 5, takes: 0.7 };

// --- HER CLOTH: two sheets of the habit, one of the veil ---------------------------------------------------------------------------------------------
interface Belt { c: V3; f: V3; l: V3; u: V3; a: number; b: number }
/** Where her belt runs: its middle, its ways, its half-lengths before and to the side. */
export function beltOf(s: Skeleton): Belt {
  const [hf, hl, hu] = s.hips;
  return { c: add(s.pelvis, mul(hu, B.waist * 0.8)), f: hf, l: hl, u: hu, a: B.waistDeep + 2.6, b: B.waistHalf + 2.8 };
}
const onBelt = (w: Belt, deg: number, more = 0, up = 0): V3 => at3(at3(w.c, w.f, Math.cos(deg * D) * (w.a + more), w.l, Math.sin(deg * D) * (w.b + more)), w.u, up);
/** The front sheet between her two slits, and the great one round behind her. `lee`: how much of the wind she makes it feels. */
interface Panel { a: number; b: number; of: SheetOf; lee: number }
export const PANELS: readonly Panel[] = [
  { a: -46, b: 34, of: { cols: 7, rows: 10, long: 34, flare: 0.5, air: 0.42, stiff: 0.2 }, lee: 0.6 },
  { a: 58, b: 312, of: { cols: 16, rows: 10, long: 36, flare: 0.95, air: 0.42, stiff: 0.2 }, lee: 1 },
];
const VEIL_OF: SheetOf = { cols: 9, rows: 11, long: 50, flare: 0.25, air: 0.8, stiff: 0.16, out: 0.62 };
/** Round her skull behind, from her left cheek to her right one: where the veil leaves it. `deg` 0 behind her, + to her left. */
const nape = (s: Skeleton, deg: number): V3 => {
  const [ff, fl, fu] = s.face, R = B.headR, a = Math.abs(deg) / 100;
  return at3(at3(s.head, ff, -Math.cos(deg * D) * (R[0] * 1.12) + 0.4, fl, Math.sin(deg * D) * (R[1] * 1.42)), fu, 1.2 - 2.4 * a);
};
/** What her cloth is given at a moment: the habit's two, then the veil. */
export function clothNow(s: Skeleton, wind: V3, floor = 0.7): Now[] {
  const w = beltOf(s), leg = (S: 'L' | 'R'): Rod[] => [
    { a: s[`hip${S}`], b: s[`knee${S}`], ra: B.legR[0] + 1.8, rb: B.legR[1] + 4.0 },
    { a: s[`knee${S}`], b: s[`ankle${S}`], ra: B.legR[1] + 4.0, rb: B.legR[2] + 2.0 },
    { a: s[`heel${S}`], b: s[`toe${S}`], ra: 3.4, rb: 3.0 },
  ];
  const rods: Rod[] = [...leg('L'), ...leg('R'),
    { a: add(s.hipL, mul(s.hips[2], 1.5)), b: add(s.hipR, mul(s.hips[2], 1.5)), ra: B.pelvisDeep + 1.8, rb: B.pelvisDeep + 1.8 },
    // (and what lies between her thighs: a sheet before her does not slip through to her back)
    ...[0.35, 0.65, 0.95].map((k): Rod => ({ a: lerp3(s.hipL, s.kneeL, k), b: lerp3(s.hipR, s.kneeR, k), ra: 5.2 - 1.4 * k, rb: 5.2 - 1.4 * k })),
  ];
  const [cf, cl, cu] = s.upper, back = at3(s.neck, cu, -4, cf, -1);
  const torso: Rod[] = [
    { a: at3(back, cl, B.shoulderHalf * 0.62), b: at3(back, cl, -B.shoulderHalf * 0.62), ra: 8.2, rb: 8.2 },
    { a: s.ribs, b: s.pelvis, ra: B.ribDeep + 4.4, rb: B.pelvisDeep + 4.4 },
    { a: s.shoulderL, b: s.elbowL, ra: 7.4, rb: 5 }, { a: s.shoulderR, b: s.elbowR, ra: 7.4, rb: 5 },
    { a: s.head, b: s.neck, ra: 6.4, rb: 5.5 },
  ];
  const panels = PANELS.map((p): Now => {
    const C = p.of.cols, deg = Array.from({ length: C }, (_, j) => p.a + ((p.b - p.a) * j) / (C - 1));
    return { top: deg.map((a) => onBelt(w, a, -0.4, -1.4)), out: deg.map((a) => norm(sub(onBelt(w, a, 1), onBelt(w, a)))), rods, wind: mul(wind, p.lee), floor };
  });
  const C = VEIL_OF.cols, degs = Array.from({ length: C }, (_, j) => 98 - (196 * j) / (C - 1));
  return [...panels, { top: degs.map((a) => nape(s, a)), out: degs.map((a) => norm(at3(mul(s.face[0], -1), s.face[1], Math.sin(a * D) * 0.45))), rods: torso, wind: mul(wind, 1.5), floor }];
}
export type Cloth = readonly (readonly (readonly V3[])[])[];
export const hang = (s: Skeleton, wind: V3 = [0, 0, 0]): Hung[] => clothNow(s, wind).map((n, i) => new Hung(i < 2 ? PANELS[i].of : VEIL_OF, n));
/** She with her legs drawn in under her, `k` of the way (1: together): how her cloth begins, so that a leg set wide is under it and not through it. */
const drawnIn = (s: Skeleton, k: number): Skeleton => {
  const at = (p: V3): V3 => { const c = lerp3(p, [s.pelvis[0], s.pelvis[1], p[2]], 0.86 * k); return [c[0], c[1], p[2]]; };
  return { ...s, kneeL: at(s.kneeL), kneeR: at(s.kneeR), ankleL: at(s.ankleL), ankleR: at(s.ankleR), heelL: at(s.heelL), heelR: at(s.heelR), toeL: at(s.toeL), toeR: at(s.toeR) };
};
/** Her cloth as it hangs while she stands so, after `secs` in a breeze that comes and goes. */
export function settled(s: Skeleton, wind: V3 = BREEZE, secs = 1.5): Cloth { return hungAt(s, wind, secs).map((h) => h.rows()); }
/** The breeze she stands in: from before her left shoulder, so that the habit is blown off the steel of her left leg and the veil flies behind her. */
export const BREEZE: V3 = [-112, -40, 0];
export function hungAt(s: Skeleton, wind: V3 = BREEZE, secs = 1.5): Hung[] {
  const hung = hang(drawnIn(s, 1)), DT = 1 / 240, N = Math.round(secs / DT);
  for (let i = 0; i < N; i++) { const g = Math.min(1, i / 120) * (1 + 0.25 * Math.sin(i * 0.024)), now = clothNow(drawnIn(s, clamp(1 - i / 90)), mul(wind, g)); hung.forEach((h, n) => h.step(now[n], DT)); }
  return hung;
}

// --- WHAT A PICTURE OF HER IS ASKED FOR AND GIVES -----------------------------------------------------------------------------------------------------
export interface ClericAround {
  cloth?: Cloth;
  /** Where the head of the flail is (hanging, if not told), and how far it is turned on its chain. */
  head?: V3; turn?: number;
  /** The shield of light: where it stands (null: none), how bright (1), how far grown (1), how much of it is there (1: whole). */
  shield?: ShieldAt | null; bright?: number; grown?: number; there?: number;
  /** Her left hand: 1 thrown open (as she holds the shield), 0 a fist. */
  open?: number;
  /** In town: no flail in her hand. */
  noFlail?: boolean;
  /** Laid with her before she is painted (the sweep of a blow). */
  with?: (f: Form, cam: Cam) => void;
}
export interface ClericFrame { px: Px; drawn: Painted; cam: Cam; form: Form; /** the haft's cap, the head's middle, the shield */ tip: V3; head: V3; shield: ShieldAt | null }
export const sideCam = (side: CfSide): Cam => camera(CF_SPIN[side], CF_CANVAS.ax, CF_CANVAS.ay, CF_CANVAS.w, CF_CANVAS.h);

/** Its folds drawn calm: the small crumples of the hung net ironed out along each row, its edges and its great folds kept. */
const calm = (rows: readonly (readonly V3[])[]): V3[][] => {
  let r = rows.map((q) => [...q]);
  for (let n = 0; n < 2; n++) r = r.map((q, i) => (i ? q.map((p, j) => (j && j < q.length - 1 ? add(mul(p, 0.5), mul(add(q[j - 1], q[j + 1]), 0.25)) : p)) : q));
  return r.map((q, i) => (i && i < r.length - 1 ? q.map((p, j) => add(mul(p, 0.5), mul(add(r[i - 1][j], r[i + 1][j]), 0.25))) : q));
};
/** SHE, at a pose, from one of her eight sides. */
export function paintCleric(s: Skeleton, side: CfSide, o: ClericAround = {}, rim: string | null = FRIEND_RIM): ClericFrame {
  const cam = sideCam(side), f = new Form(), eye = cam.eye, cl0 = (o.cloth ?? settled(s)).map(calm);
  const far = (p: V3): number => -0.9 * step(2, 11, dot(sub(add(s.pelvis, [0, 0, p[2] - s.pelvis[2]]), p), eye));
  legs(f, s, far);
  trunk(f, s);
  // --- the habit: the great sheet, then the one before her
  for (const n of [1, 0]) { f.begin(n ? 'skirt' : 'apron', habit, n ? 0 : 0.15); f.loft(cl0[n], { open: true, back: under }); }
  arms(f, s, far, o);
  headOf(f, s, cl0[2]);
  const { butt, tip } = haftOf(s), head = o.head ?? add(tip, [0, 0, -(CF_FLAIL.chain + CF_FLAIL.neck)]);
  if (!o.noFlail) flail(f, butt, tip, head, o.turn ?? 0);
  const sh = o.shield === undefined ? shieldAt(s, 0) : o.shield, bright = o.bright ?? 1, there = o.there ?? 1;
  if (sh && there > 0.02) f.lamps.push(lampOf(sh, bright * there));
  o.with?.(f, cam);
  const drawn = paint(f, cam, { rim: null, form: { c: lerp3(s.pelvis, s.neck, 0.5), r: 46, k: 0.3 }, depth: { c: s.pelvis, r: 18, k: 0.25 } });
  face(drawn, cam, s, !!sh && there > 0.3);
  if (rim) edge(drawn.px, rim);
  if (sh && there > 0.02) pane(drawn, cam, sh, { bright, there, grown: o.grown ?? 1 });
  return { px: drawn.px, drawn, cam, form: f, tip, head, shield: sh };
}

// --- HER LEGS: steel from the thigh down, plain and heavy; a round knee; a broad iron shoe -------------------------------------------------------------
function legs(f: Form, s: Skeleton, far: (p: V3) => number): void {
  const [lH, lK, lA] = B.legR, hl = s.hips[1];
  for (const S of ['L', 'R'] as const) {
    const sg = S === 'L' ? 1 : -1, hip = s[`hip${S}`], knee = s[`knee${S}`], ankle = s[`ankle${S}`], heel = s[`heel${S}`], toe = s[`toe${S}`];
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), out = mul(hl, sg), dk = 0.3 * far(lerp3(knee, ankle, 0.5));
    const tf = sq(add(foot, mul(sq(sub(knee, lerp3(hip, ankle, 0.5)), td), 0.3)), td), ts = cross(td, tf), sf = sq(foot, sd), ss = cross(sd, sf);
    f.begin(`thigh${S}`, mail, dk);
    f.loft([[0, lH + 0.8], [0.5, lH + 0.3], [1, lK + 0.4]].map(([t, r]) => ring(lerp3(hip, knee, t), tf, r, ts, r, 12)), { cap: [true, true] });
    // the thigh's plate: one calm shell, its foot rolled
    f.begin(`cuisse${S}`, steel, dk);
    const cu = (t: number, r: number): V3[] => [-112, -76, -40, 0, 40, 76, 112].map((a) => at3(lerp3(hip, knee, t), tf, Math.cos(a * D) * r, ts, Math.sin(a * D) * r));
    f.loft([cu(0.3, lH + 1.1), cu(0.55, lH + 0.9), cu(0.8, lK + 1.5), cu(0.84, lK + 2.1), cu(0.9, lK + 1.9)], { open: true });
    // the shin: a ridge before, a calf behind, a broad cuff at the ankle
    f.begin(`greave${S}`, steel, dk);
    const gr = (t: number, front: number, back: number, w: number): V3[] => [0, 18, 46, 76, 106, 136, 162, 198, 224, 254, 284, 314, 342].map((a) => at3(lerp3(knee, ankle, t), sf, Math.cos(a * D) * (Math.cos(a * D) > 0 ? front : back) + (a === 0 ? 1.2 : 0), ss, Math.sin(a * D) * w));
    f.loft([gr(0.08, lK + 1.0, lK, lK + 0.7), gr(0.32, lK + 1.0, lK + 1.6, lK + 1.1), gr(0.58, lK + 0.4, lK + 0.9, lK + 0.4), gr(0.82, lA + 1.0, lA + 0.7, lA + 0.8), gr(0.9, lA + 1.9, lA + 1.5, lA + 1.7), gr(1.02, lA + 2.2, lA + 1.7, lA + 2.0)], { cap: [true, true] });
    // the knee: one round boss with a rolled edge
    const kd = norm(add(td, sd)), kk = sq(norm(add(tf, sf)), kd), ks = cross(kd, kk);
    f.begin(`cop${S}`, steel, dk + 0.15);
    f.loft([[-5.0, 0.74], [-4.2, 0.92], [-2.0, 1.02], [0.4, 1.06], [2.8, 0.96], [4.2, 0.8]].map(([y, r]) => [-106, -70, -34, 0, 34, 70, 106].map((a) => at3(at3(knee, kd, y), kk, Math.cos(a * D) * (lK + 3.1) * r, ks, Math.sin(a * D) * (lK + 2.4) * r))), { open: true });
    // the shoe
    const fu = sq([0, 0, 1], foot, [0, 0, 1]), fs = cross(fu, foot), L = len(sub(toe, heel)), sole = add(heel, mul(fu, -clamp(heel[2], 0, 1)));
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.94, 0.5], [-0.55, 0.9], [0, 1.03], [0.55, 0.9], [0.94, 0.5], [1, 0]].map(([l, z]) => { const p = at3(sole, foot, x, fs, l * w, fu, z * hi); return p[2] < 0.02 ? [p[0], p[1], 0.02] as V3 : p; });
    f.begin(`shoe${S}`, iron, dk - 0.2);
    f.loft([row(-2.6, 2.2, 3.6), row(-1.2, 3.2, 5.6), row(L * 0.36, 3.5, 6.2), row(L * 0.6, 4.0, 5.0)], { cap: [true, true] });
    f.begin(`toe${S}`, steel, dk);
    f.loft([row(L * 0.56, 4.3, 5.2), row(L * 0.86, 4.4, 4.4), row(L + 1.0, 3.8, 3.4), row(L + 3.0, 2.0, 1.8)], { cap: [true, true] });
  }
}

// --- HER TRUNK: the habit over a strong body, the breast's one great plate, the belt ------------------------------------------------------------------
function trunk(f: Form, s: Skeleton): void {
  const w = beltOf(s), [cf, cl, cu] = s.upper, [hf, hl, hu] = s.hips, ch = s.chest, mid = lerp3(s.hipL, s.hipR, 0.5);
  const breast = add(s.ribs, mul(ch[2], B.chest * 0.42)), gut = lerp3(s.waist, s.ribs, 0.5), N = 28;
  f.begin('hips', under, -0.2);
  f.loft([ring(at3(w.c, hu, -1), hf, w.a - 1.3, hl, w.b - 1.3, 18), ring(mid, hf, B.pelvisDeep + 1.4, hl, B.pelvisHalf + 1.8, 18), ring(at3(mid, hu, -4), hf, B.pelvisDeep, hl, B.pelvisHalf + 1, 18)], { cap: [false, true] });
  f.begin('gown', habit);
  const F = (k: number) => (a: number): number => 1 + k * (bump(a, 40, 24) - 0.6 * bump(a, 74, 16) + bump(a, 108, 22) + bump(a, 316, 24) - 0.6 * bump(a, 286, 16) + bump(a, 254, 20) + 0.8 * bump(a, 190, 26));
  f.loft([
    ring(at3(s.neck, cu, 0.6), cf, 4.4, cl, 5.4, N), ring(at3(s.neck, cu, -1.6), cf, B.ribDeep * 0.92, cl, B.shoulderHalf * 0.84, N, { square: 2.3 }),
    ring(at3(breast, ch[2], 2.6), ch[0], B.ribDeep + 1.6, ch[1], B.ribHalf + 2.0, N, { square: 2.3 }), ring(at3(breast, ch[2], -2.4), ch[0], B.ribDeep + 1.6, ch[1], B.ribHalf + 1.6, N, { square: 2.2 }),
    ring(gut, s.belly[0], B.waistDeep + 2.6, s.belly[1], B.waistHalf + 2.4, N, { f: F(0.07) }), ring(at3(w.c, hu, 1.4), hf, w.a - 0.2, hl, w.b - 0.2, N, { f: F(0.09) }),
  ], { cap: [true, false] });
  // THE BREASTPLATE: one shell from armpit to armpit, a broad ridge down it, its foot cut in a bow over the belly, a rolled edge. And its back.
  for (const back of [false, true]) {
    const x = back ? mul(ch[0], -1) : ch[0], y = back ? mul(ch[1], -1) : ch[1], A = [-94, -72, -50, -28, -9, 0, 9, 28, 50, 72, 94];
    const row = (up: number, deep: number, wide: number, bow: number, k = 1): V3[] => A.map((a) => { const t = 1 - Math.abs(a) / 94; return at3(at3(breast, ch[2], up - bow * t), x, Math.cos(a * D) * deep + (Math.abs(a) < 1 ? (back ? -0.6 : 1.3) * k : 0), y, Math.sin(a * D) * wide); });
    const d = B.ribDeep + (back ? 2.4 : 3.2), wd = B.ribHalf + 2.6;
    f.begin(back ? 'backplate' : 'breast', breaststeel, back ? -0.6 : -0.45);
    f.loft([row(7.4, d * 0.72, wd * 0.72, 1.5, 0.4), row(5.0, d * 0.94, wd * 0.92, 1), row(1.0, d * 1.07, wd * 1.0, 0.4), row(-3.4, d * 1.04, wd * 0.98, 1.4), row(-7.2, d * 0.86, wd * 0.86, 3.4), row(-8.0, d * 0.92, wd * 0.91, 3.8), row(-9.0, d * 0.9, wd * 0.9, 4.0)], { open: true });
  }
  // the belt, wide, copper brown, its round clasp; a strap's end
  f.begin('belt', copper, -0.7);
  f.loft([[2.5, 0.1], [2.1, 1.1], [-2.1, 1.1], [-2.5, 0.1]].map(([z, q]) => ring(at3(w.c, hu, z), hf, w.a + q, hl, w.b + q, 30)), { ringed: true });
  const a = 6, c = onBelt(w, a, 1.2), n = norm(sub(onBelt(w, a, 2), onBelt(w, a))), r = norm(cross(hu, n));
  f.begin('clasp', copper, 0.8);
  f.loft([ring(c, r, 3.5, hu, 3.4, 10), ring(add(c, mul(n, 1.2)), r, 3.1, hu, 3.0, 10), ring(add(c, mul(n, 1.7)), r, 0.4, hu, 0.4, 10)], {});
}

// --- HER ARMS: a steel shoulder, a blue sleeve rolled up in a thick white roll over the elbow, a strong bare forearm, an iron bracer, a bare hand ------
function arms(f: Form, s: Skeleton, far: (p: V3) => number, o: ClericAround): void {
  const [aS, aE, aW] = B.armR, [cf, cl, cu] = s.upper, sh = o.shield === undefined ? shieldAt(s, 0) : o.shield;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', shoulder = s[`shoulder${S}`], el = s[`elbow${S}`], hand = s[`hand${S}`], out = mul(cl, left ? 1 : -1);
    const ud = norm(sub(el, shoulder), [0, 0, -1]), fd = norm(sub(hand, el), cf), dk = far(el);
    let bend = sub(ud, fd); bend = len(bend) > 0.12 ? norm(bend) : mul(cf, -1);
    const uo = sq(add(out, mul(bend, 0.4)), ud), us = cross(ud, uo), vo = sq(add(mul(sq(bend, fd), 0.8), mul(sq(out, fd), 0.6)), fd), vs = cross(fd, vo);
    f.begin(`sleeve${S}`, habit, dk);
    f.loft([[0, aS + 1.2], [0.45, aS + 1.5], [0.8, aE + 2.2], [1, aE + 1.6]].map(([t, r]) => ring(lerp3(shoulder, el, t), uo, r, us, r, 14, { f: (a) => 1 + 0.05 * Math.cos(a * 3 * D) })), { cap: [true, true] });
    // (the roll: two turns of it, white inside)
    const fore = (t: number, r: number, k = 0.06): V3[] => ring(lerp3(el, hand, t), vo, r, vs, r * 0.95, 14, { f: (a) => 1 + k * bump(a, 0, 40) });
    const lit3 = left && !!sh;
    f.begin(`fore${S}`, lit3 ? skinlit : skin, dk);
    f.loft([fore(-0.02, aE + 0.6), fore(0.24, aE + 1.5, 0.12), fore(0.46, aE + 1.3, 0.12), fore(0.78, aW + 0.7), fore(0.98, aW + 0.2)], { cap: [true, true] });
    f.begin(`roll${S}`, lit3 ? linenlit : linen, dk - 0.2);
    f.loft([fore(-0.12, aE + 1.0), fore(-0.06, aE + 2.6), fore(0.06, aE + 3.0), fore(0.17, aE + 2.5), fore(0.2, aE + 1.0)], { cap: [true, true] });
    f.begin(`bracer${S}`, lit3 ? ironlit : iron, dk + 0.1);
    f.loft([fore(0.5, aE + 1.5), fore(0.53, aE + 2.0), fore(0.6, aE + 1.6), fore(0.8, aW + 1.7), fore(0.85, aW + 2.3), fore(0.89, aW + 2.1)], { cap: [true, true] });
    if (left && (o.open ?? 1) > 0.5) openHand(f, hand, fd, sh ? sh.n : cf, sh ? sh.u : cu, dk);
    else fist(f, S, hand, fd, left ? cu : s.point, out, sub(hand, s.ribs), dk);
    shoulderPlate(f, S, shoulder, out, cu, cf, ud, far(shoulder) * 1.5);
  }
}
/** A FIST round a haft: the back of the hand, four fingers, the thumb over them. */
function fist(f: Form, S: 'L' | 'R', hand: V3, fd: V3, grip: V3, out: V3, from: V3, dk: number): void {
  const r = sq(fd, grip, out), o0 = norm(cross(grip, r)), o = dot(o0, from) >= 0 ? o0 : mul(o0, -1);
  const slab = (x: number, up: number, lo: number, wd: number): V3[] => [[1, up], [0.55, up + 0.5], [-0.55, up + 0.5], [-1, up], [-1, lo], [1, lo]].map(([y, z]) => at3(hand, r, x, grip, y * wd, o, z));
  f.begin(`palm${S}`, skin, dk);
  f.loft([slab(-4.4, 0.8, -1.4, 2.0), slab(-2.4, 1.8, -1.4, 3.0), slab(0.2, 2.3, 0, 3.4), slab(2.0, 2.2, 0.4, 3.4)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * 1.75, k = i === 0 || i === 3 ? 0.94 : 1.04;
    f.begin(`finger${S}${i}`, skin, dk + (i % 2 ? -0.3 : 0.3));
    f.tube([at3(hand, r, 1.4, grip, y, o, 1.9), at3(hand, r, 3.2 * k, grip, y, o, 1.1), at3(hand, r, 3.0 * k, grip, y, o, -1.5), at3(hand, r, 0.9, grip, y, o, -2.6), at3(hand, r, -1.2, grip, y, o, -1.8)], [1.0, 1.1, 1.05, 0.95, 0.8], o, 7);
  }
  f.begin(`thumb${S}`, skin, dk + 0.3);
  f.tube([at3(hand, r, -2.8, grip, 2.0, o, -0.4), at3(hand, r, -1.3, grip, 3.5, o, -2.1), at3(hand, r, 1.4, grip, 3.1, o, -2.9)], [1.35, 1.15, 0.9], o, 7);
}
/** HER OPEN HAND, thrown out flat against what comes: the palm the way the shield faces, the fingers up and a little apart. */
function openHand(f: Form, hand: V3, fd: V3, n0: V3, up0: V3, dk: number): void {
  const n = n0, u = sq(add(mul(up0, 0.9), mul(fd, 0.35)), n), l = cross(u, n), wrist = at3(hand, fd, -2.6);
  f.begin('palmL', skinlit, dk);
  const slab = (c: V3, w: number, t: number): V3[] => ring(c, l, w, n, t, 8, { square: 3 });
  f.loft([slab(wrist, 2.2, 1.9), slab(at3(hand, u, -1.2), 3.1, 1.7), slab(at3(hand, u, 1.6), 3.7, 1.5), slab(at3(hand, u, 3.4), 3.4, 1.2)], { cap: [true, true] });
  [-1.55, -0.5, 0.55, 1.55].forEach((k, i) => {
    const root = at3(hand, u, 2.6, l, k * 2.1), L = [5.0, 6.2, 6.0, 5.2][i], way = norm(at3(mul(u, 1), l, k * 0.26));
    f.begin(`fingerL${i}`, skinlit, dk + (i % 2 ? -0.2 : 0.4));
    f.tube([root, at3(root, way, L * 0.55, n, -0.2), at3(root, way, L, n, -0.7)], [1.0, 0.92, 0.7], n, 6);
  });
  f.begin('thumbL', skinlit, dk + 0.2);
  const T = l;
  f.tube([at3(hand, T, -2.4, u, -1.2), at3(hand, T, -4.6, u, 0.8, n, 0.6), at3(hand, T, -5.6, u, 2.8, n, 0.6)], [1.35, 1.15, 0.85], n, 6);
}
/** A SHOULDER: a broad plain dome, two lames under it, a rolled edge; the shield's side a little greater. */
function shoulderPlate(f: Form, S: 'L' | 'R', sh: V3, out: V3, cu: V3, cf: V3, ud: V3, dk: number): void {
  const k = S === 'L' ? 1.0 : 0.94, x = sq(cf, sq(out, cu)), up = sq(cu, x), o = sq(out, up), c = at3(sh, out, 0.2 * k, cu, -2.6 * k);
  const T = [-1, -0.86, -0.62, -0.34, 0, 0.34, 0.62, 0.86, 1];
  const on = (deg: number, t: number, r: number): V3 => {
    const w = at3([0, 0, 0], up, Math.cos(deg * D), o, Math.sin(deg * D)), low = clamp((deg - 40) / 80), bow = Math.pow(1 - Math.pow(Math.abs(t) * 0.96, 2.3), 1 / 2.3);
    return at3(at3(at3(c, ud, 3.4 * k * low), w, 9.2 * k * r * bow), x, t * 9.4 * k * (1 - 0.1 * low));
  };
  const lame = (n: number, a: number, b: number, r: number, lip: number, shift: number): void => {
    f.begin(`lame${n}${S}`, steel, dk + shift);
    f.loft([[a, r], [(a + b) / 2, r + 0.02], [b - 5, r + 0.01], [b - 1.5, r + lip], [b + 1.5, r + lip], [b + 1.5, r - 0.05]].map(([d, q]) => T.map((t) => on(d, t, q))), { open: true });
  };
  lame(3, 88, 116, 0.86, 0.07, -0.35);
  lame(2, 58, 90, 0.94, 0.08, -0.1);
  lame(1, -56, 60, 1.03, 0.1, 0.1);
}

// --- HER HEAD: the face in its white frame; the band; the wimple down over her neck into the broad collar; the veil over all of it ----------------------
function headOf(f: Form, s: Skeleton, sheet: readonly (readonly V3[])[]): void {
  const [ff, fl, fu] = s.face, [cf, cl, cu] = s.upper, R = B.headR, h = s.head;
  const P = (x: number, y: number, z: number): V3 => at3(h, ff, x * R[0], fl, y * R[1], fu, z * R[2]);
  // the face: brow, cheekbones, a firm jaw and chin. Rows from the hair's line down; each from her right cheek round to her left
  f.begin('face', skin, 0.55);
  const A = [-88, -62, -38, -16, 0, 16, 38, 62, 88];
  const row = (z: number, x: number, y: number, nose = 0): V3[] => A.map((a) => P(Math.cos(a * D) * x + (a === 0 ? nose : 0), Math.sin(a * D) * y, z));
  f.loft([row(0.66, 0.86, 1.0), row(0.3, 1.0, 1.1), row(0.1, 0.96, 1.1), row(-0.1, 1.0, 1.1, 0.08), row(-0.32, 0.98, 1.04, 0.24), row(-0.44, 0.97, 0.98, 0.03), row(-0.76, 0.97, 0.76), row(-1.0, 0.84, 0.5), row(-1.1, 0.5, 0.28)], { open: true });
  // the wimple: a white cowl that shows round the face, over the throat
  f.begin('wimple', linen, -0.1);
  const cowl = (k: number, x: number, r: number, z0: number): V3[] => Array.from({ length: 21 }, (_, i) => { const a = -158 + (316 * i) / 20, q = Math.abs(a) / 180; return at3(h, ff, x - 0.5 * q * k, fl, Math.sin(a * D) * r * R[1], fu, Math.cos(a * D) * r * R[2] * (Math.cos(a * D) < 0 ? 1.02 : 0.84) + z0); });
  f.loft([cowl(0, R[0] * 0.46, 1.0, -0.3), cowl(0, R[0] * 0.62, 1.12, -0.3), cowl(0, R[0] * 0.44, 1.28, 0), cowl(0, R[0] * 0.05, 1.36, 0.2), cowl(0, -R[0] * 0.6, 1.24, 0.2)], { open: true });
  // (the band across her brow)
  f.begin('band', linen, 0.25);
  f.loft([[0.5, 1.08], [0.56, 1.14], [0.82, 1.06], [0.9, 0.8]].map(([z, r]) => [-80, -54, -28, 0, 28, 54, 80].map((a) => P(Math.cos(a * D) * r, Math.sin(a * D) * r * 1.14, z))), { open: true });
  // the throat and the collar: broad, round, lying over the steel
  const nk = s.neck;
  f.begin('collar', linen);
  const N = 24, C = (up: number, fr: number, bk: number, w: number, dip: number): V3[] => ring(at3(nk, cu, up), cf, fr, cl, w, N, { back: bk }).map((p, i) => add(p, mul(cu, -dip * (0.5 + 0.5 * Math.cos((i / N) * 2 * Math.PI)))));
  f.loft([ring(at3(h, fu, -R[2] * 0.62), ff, R[0] * 0.78, fl, R[1] * 1.0, N), ring(at3(lerp3(nk, h, 0.42), cf, 0.4), cf, 5.0, cl, 5.2, N), C(1.6, 5.8, 5.4, 6.4, 0.6), C(-0.6, B.ribDeep + 2.6, B.ribDeep + 1.4, B.shoulderHalf * 0.78, 2.4), C(-2.4, B.ribDeep + 4.2, B.ribDeep + 2.2, B.shoulderHalf * 0.9, 4.6), C(-3.0, B.ribDeep + 3.6, B.ribDeep + 1.8, B.shoulderHalf * 0.88, 4.8)], {});
  // THE VEIL: from the band back over the crown, down before the ears; then the sheet that flies
  f.begin('veil', veil);
  const top: V3[][] = [];
  const hood = (deg: number, r: number, wide: number, out = 0): V3[] => Array.from({ length: 13 }, (_, i) => { // (a hoop over her head from the left cheek to the right, tipped back by `deg`)
    const a = -112 + (224 * i) / 12, c = Math.cos(a * D), si = Math.sin(a * D), t = deg * D, y = -si * wide * R[1], z = c * r * R[2] * (c < 0 ? 0.92 : 1);
    return at3(h, ff, Math.sin(t) * z * -1 + Math.cos(t) * out + (c < 0 ? 0.6 * c : 0), fl, y, fu, Math.cos(t) * z);
  });
  top.push(hood(-32, 1.1, 1.38, 0.2), hood(-30, 1.28, 1.52, 0.9), hood(-12, 1.36, 1.56, 0.4), hood(14, 1.36, 1.56, -0.2), hood(42, 1.28, 1.52, -0.6), hood(74, 1.18, 1.48, -0.6));
  f.loft(top, { open: true, back: veilin });
  // (its crown closes onto the sheet's own upper edge)
  const last = top[top.length - 1], up = sheet[0];
  f.loft([last, Array.from({ length: last.length }, (_, i) => { const t = (i / (last.length - 1)) * (up.length - 1), j = Math.min(up.length - 2, Math.floor(t)); return lerp3(up[j], up[j + 1], t - j); })], { open: true, back: veilin });
  f.loft(sheet, { open: true, back: veilin });
}

/** HER FACE, put dot by dot as a face so small must be: a low straight brow, two open eyes, a nose with its shadow, a firm mouth, and her own shield's light along the cheek it stands before. One drawing
 *  for each of the five sides she shows it from; `at`: its first column and row, from the dot her nose's bridge falls on. */
interface Drawing { at: readonly [number, number]; rows: readonly string[] }
const FACES: Readonly<Record<'half' | 'full' | 'halfR' | 'sideL' | 'sideR', Drawing>> = {
  half: { at: [-1, -2], rows: ['LLLLLBBB', 'BBLBBSSs', 'EWLSEWSs', 'LLDSSSSs', 'LDDSSSsx', '.SSSSsx.', '.MMmSsx.', '.SsSsx..', '...x....'] },
  full: { at: [-5, -3], rows: ['LBBLLLSSBB.', 'LLBBLLSBBS.', 'SWEWLLSWEWs', 'LLLLLDSSSSx', '.LLLSDDSSS.', '.LLSSSSSSx.', '..SmMMmx...', '...SssSx...', '....SSx....'] },
  halfR: { at: [-5, -2], rows: ['BBLLSSB', 'SBBLSBB', 'SSWESWE', 'SLLSSDX', 'sSLSSDX', 'sSLSSSx', '.sSmMMx', '..SsSS.', '...Ss..'] },
  sideL: { at: [-1, -2], rows: ['..L..', '..BBB', '.LEWS', 'LLLSS', '.DSSs', '..SSs', '..MMx', '..Ssx', '...x.'] },
  sideR: { at: [-2, -2], rows: ['.S.', 'BBB', 'SWE', 'SSL', 'SSX', 'SSD', 'SM.', 'sS.', 's..'] },
};
const FACE_INK: Readonly<Record<string, RGB>> = { B: rgb('#3a1238'), E: rgb('#120a26'), W: rgb('#f0fcff'), L: rgb('#ffdcb4'), S: rgb('#e39a78'), s: rgb('#b0604f'), D: rgb('#9a4650'), M: rgb('#7e3040'), m: rgb('#a8504e'), x: rgb('#5cc4c4'), X: rgb('#b0f4ea') };
function face(p: Painted, cam: Cam, s: Skeleton, lit: boolean): void {
  const [ff, , fu] = s.face, flatEye = norm([cam.eye[0], cam.eye[1], 0]), a = Math.atan2(dot(ff, cam.right), dot(ff, flatEye)) / D, part = p.names.indexOf('face');
  // (bowed low or thrown far back, or turned from us: as the light alone has it)
  if (Math.abs(a) > 112 || Math.abs(Math.asin(clamp(ff[2], -1, 1)) / D) > 32 || part < 0) return;
  const F = FACES[a < -68 ? 'sideL' : a < -23 ? 'half' : a < 23 ? 'full' : a < 68 ? 'halfR' : 'sideR'], [cx, cy] = cam.at(at3(s.head, ff, B.headR[0], fu, -0.1 * B.headR[2])), W = p.px.w, d = p.px.d;
  F.rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return;
    const x = Math.floor(cx) + F.at[0] + i, y = Math.floor(cy) + F.at[1] + j, k = y * W + x, c = FACE_INK[!lit && (ch === 'x' || ch === 'X') ? 's' : ch];
    if (p.part[k] !== part) return;
    d[k * 4] = c[0]; d[k * 4 + 1] = c[1]; d[k * 4 + 2] = c[2];
  }));
}

// --- THE FLAIL ------------------------------------------------------------------------------------------------------------------------------------------
export function flail(f: Form, butt: V3, tip: V3, head: V3, turn: number): void {
  const w = norm(sub(tip, butt)), x = sq([0.2, 0.1, 1], w, [1, 0, 0]);
  f.begin('haft', wood);
  f.tube([butt, lerp3(butt, tip, 0.3), lerp3(butt, tip, 0.94)], [1.7, 1.5, 1.8], x, 8);
  f.begin('cap', iron, 0.2);
  f.tube([at3(tip, w, -5.4), at3(tip, w, -4.8), at3(tip, w, -0.6), at3(tip, w, 0.9)], [1.9, 2.5, 2.5, 1.3], x, 8);
  f.begin('pommel', iron, 0.2);
  f.tube([at3(butt, w, -1.6), at3(butt, w, -0.8), at3(butt, w, 1.4), at3(butt, w, 2.0)], [1.4, 2.4, 2.4, 1.8], x, 8);
  // the chain: great plain links, each square to the one before
  const { pts, ring: at, up } = chainOf(tip, head);
  let side = sq([0.4, 1, 0], up);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], t = norm(sub(b, a), up);
    side = sq(side, t); const y = i % 2 ? cross(t, side) : side, c = lerp3(a, b, 0.5), L = len(sub(b, a)) * 0.5 + 1.0, wd = 2.0;
    f.begin(`link${i}`, link, i % 2 ? -0.5 : 0.4);
    f.loft(Array.from({ length: 11 }, (_, j) => { const an = (j / 10) * Math.PI * 2, co = Math.cos(an), si = Math.sin(an), o = norm(at3([0, 0, 0], t, co / L, y, si / wd)); return ring(at3(c, t, co * L, y, si * wd), o, 0.95, cross(t, y), 0.95, 5); }), {});
  }
  // THE HEAD: an iron ball in broad planes, a belt of steel round it, eight great spikes
  const r = CF_FLAIL.iron, ref = sq([1, 0.2, 0.1], up), y0 = cross(up, ref), t = turn * D, hx = at3([0, 0, 0], ref, Math.cos(t), y0, Math.sin(t)), hy = cross(up, hx);
  f.begin('ring', iron, 0.3);
  f.tube([at3(head, up, r - 0.6), at3(head, up, r + 1.0), at3(at, up, 0.6)], [2.6, 2.0, 1.2], hx, 8);
  f.begin('ball', ballIron);
  f.ball(head, mul(hx, r), mul(hy, r), mul(up, r), 9, 16);
  for (let i = 0; i < 11; i++) {
    // (five round its middle, five lower down between them, one under it: from every side three or four stand out against what is behind it)
    const a = i < 5 ? i * 72 + 8 : i * 72 + 44, el = i < 5 ? 18 : i < 10 ? -38 : -90, q = at3([0, 0, 0], hx, Math.cos(a * D) * Math.cos(el * D), hy, Math.sin(a * D) * Math.cos(el * D), up, Math.sin(el * D)), e = sq(i < 10 ? up : hx, q), g = cross(q, e);
    f.begin(`spike${i}`, spikeSteel);
    const R = (d: number, k: number): V3[] => ring(at3(head, q, d), e, k, g, k, 4, { turn: 45 });
    f.loft([R(r * 0.8, 2.9), R(r + 0.5, 2.5), R(CF_FLAIL.spikes, 0.15)], { hard: true });
  }
}

// --- THE SHIELD OF LIGHT --------------------------------------------------------------------------------------------------------------------------------
/** What it throws on her. */
function lampOf(sh: ShieldAt, k: number): Lamp { return { a: at3(sh.c, sh.u, CF_SHIELD.up * 0.6), b: at3(sh.c, sh.u, -CF_SHIELD.down * 0.5), r: 15, k: 1.1 * k, hue: tones('#0b3a5c', '#0f6f8e', '#1fb0c6', '#5ce6ea', '#c8fffa') }; }
/** Its outline and its facets: a broad brow, straight sides, a long point; bowed like a true shield, cut like a stone into six planes that meet before her palm. */
export function facets(sh: ShieldAt, grown = 1): { edge: V3[]; heart: V3 } {
  const { half: w, up, down } = CF_SHIELD, g = grown, Q = (a: number, b: number, d: number): V3 => at3(sh.c, sh.l, a * w * g, sh.u, b * g, sh.n, -d);
  return { heart: at3(sh.c, sh.n, 2.2), edge: [Q(0, up, 0.6), Q(0.98, up * 0.8, 3.2), Q(1, -down * 0.22, 3.2), Q(0, -down, 1.4), Q(-1, -down * 0.22, 3.2), Q(-0.98, up * 0.8, 3.2)] };
}
const WHITE = rgb('#ffffff'), DEEP = rgb('#0e9cc4'), PANE = tones('#1a9cc0', '#2cc4dc', '#5ce6ee', '#b4fff8'), GLASS = tones('#0c3c66', '#136490', '#2390b4', '#5cc8da', '#b8f6f2');
/** Laid over her, by its depth: six planes of light in three clear steps, the denser the nearer its edge; a white edge, a second line of deep cyan inside it. */
function pane(p: Painted, cam: Cam, sh: ShieldAt, o: { bright: number; there: number; grown: number }): void {
  const { edge: E, heart } = facets(sh, o.grown), W = p.px.w, H = p.px.h, d = p.px.d, at = (v: V3): readonly [number, number, number] => { const [x, y] = cam.at(v); return [x, y, cam.near(v)]; };
  const c = at(heart), P = E.map(at), front = dot(sh.n, cam.eye) > 0, k0 = o.bright * o.there;
  const N = W * H, m1 = new Float32Array(N).fill(-1), of = new Int8Array(N).fill(-1), zz = new Float32Array(N);
  for (let k = 0; k < 6; k++) {
    const a = P[k], b = P[(k + 1) % 6], den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) continue;
    for (let y = Math.floor(Math.min(a[1], b[1], c[1])); y <= Math.max(a[1], b[1], c[1]); y++) for (let x = Math.floor(Math.min(a[0], b[0], c[0])); x <= Math.max(a[0], b[0], c[0]); x++) {
      if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
      const px = x + 0.5 - c[0], py = y + 0.5 - c[1], u = ((b[1] - c[1]) * px + (c[0] - b[0]) * py) / den, v = ((c[1] - a[1]) * px + (a[0] - c[0]) * py) / den, i = y * W + x;
      if (u < -0.001 || v < -0.001 || u + v > 1 || of[i] >= 0) continue;
      of[i] = k; m1[i] = u + v; zz[i] = u * a[2] + v * b[2] + (1 - u - v) * c[2];
    }
  }
  // (how far each dot lies in from its edge: 0 the edge itself)
  const deep = (x: number, y: number): number => { for (let r = 0; r < 3; r++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (of[(y + dy * (r + 1)) * W + x + dx * (r + 1)] < 0) return r; return 3; };
  const lit = front ? [2, 1, 0, 0, 1, 2] : [1, 1, 0, 0, 0, 1];
  for (let i = 0; i < N; i++) {
    if (of[i] < 0) continue;
    const j = i * 4, x = i % W, y = (i / W) | 0, on = p.part[i] >= 0;
    if (on && p.z[i] > zz[i] + 0.6) continue;
    const e = deep(x, y), t = lit[of[i]] + (m1[i] > 0.72 ? 1 : 0);
    let col: RGB, a: number;
    if (e === 0) { col = o.bright > 0.5 ? WHITE : LIGHTS[4]; a = 0.97; } else if (e === 1) { col = LIGHTS[3]; a = 0.9; } else if (e === 2 && !on) { col = DEEP; a = 0.7; }
    else if (on) { // (what is behind it is seen as through coloured glass: in five clear tones of its light, her hand dark against it)
      const l = (0.3 * d[j] + 0.59 * d[j + 1] + 0.11 * d[j + 2]) / 255; col = GLASS[l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.34 ? 2 : l > 0.18 ? 1 : 0]; a = 0.88;
    } else { col = PANE[t]; a = [0.62, 0.66, 0.72, 0.8][t]; }
    a = clamp(a * (e < 2 ? Math.min(1, 0.35 + 0.65 * k0) * Math.min(1, o.there * 1.4) : k0), 0, 1);
    const un = d[j + 3] / 255, out = a + un * (1 - a);
    for (let q = 0; q < 3; q++) d[j + q] = Math.round((col[q] * a + d[j + q] * un * (1 - a)) / out);
    d[j + 3] = Math.round(255 * out);
  }
}
void mixed; void mean;
export { CF_CANVAS, CF_SIDES } from './cleric_bare';
export type { CfSide } from './cleric_bare';
