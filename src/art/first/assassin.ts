// THE ASSASSIN DRAWN LARGE (27 December 2026): a killer, a cold whisper (“Way too playful, not enough killer.”), on bones of his own (assassin_bones.ts), built
// part by part and painted by assassin_paint.ts; his cloak is real cloth (assassin_cloth.ts). WHAT IS KEPT is what he wears: the black cloak with jade lining, the
// long plate of bone with two narrow slits and no mouth, the hood, linen wound round shins and forearms, a belt with nine knives, two daggers held blade down.
// No shape, bone or length of the old figure (art/heroes6/assassin.ts) is in it.
//   HIS SHAPE: a cat before the leap; the mask hangs low before the shoulders, a blade across under it; the cloak runs off behind him in long points like smoke.
//   HIS THREE LIGHTS: nearly white (the mask, the blades, the linen), the blue black of the cloak, deep indigo; the jade is inside the cloak and shows when it turns over.
// Lengths are the skeleton's: x the way he faces, y to his left, z up; an upright length of 1 is one dot.
import { AF_BODY, AF_CANVAS, AF_DAGGER, AF_SPIN, daggersOf } from './assassin_bones';
import type { AfSide, Held } from './assassin_bones';
import { ALONG, Cloak, LINES, POINTS, ROWS, WHOLE } from './assassin_cloth';
import type { Hang, Now, Rod } from './assassin_cloth';
import { Form, add, at3, bump, camera, clamp, cross, dot, len, lerp3, mul, norm, paint, ring, sq, step, sub, tones } from './assassin_paint';
import type { Cam, Look, Painted, Stuff, V3 } from './assassin_paint';
import { namedDagger } from './assassin_named';
import type { Dagger } from './assassin_named';
import { FRIEND_RIM } from '../hero3_knight';
import { solve } from '../skeleton';
import type { Posed, Skeleton } from '../skeleton';

const B = AF_BODY, D = Math.PI / 180, O: V3 = [0, 0, 0];

// --- WHAT HE IS MADE OF: five tones each, a good step apart, darkest first --------------------------------------------------------------------
const NIGHT = tones('#0b0b21', '#111630', '#18233c', '#26384f', '#587c8a');
const JADE = tones('#063038', '#0a5a54', '#12936e', '#34d08e', '#a4f8c0');
const SUIT = tones('#1a2440', '#223350', '#32505f', '#527c82', '#94bcae');
const HOSE = tones('#1c2048', '#222b56', '#2f3d68', '#4a6288', '#869fb8');
const LINEN = tones('#322a4a', '#665e7c', '#a49ca4', '#dcd2c4', '#fbf3e0');
const BONE = tones('#2e2848', '#8a8398', '#beb6b2', '#f0e8d6', '#fffcf0');
const BLADE = tones('#1f1e50', '#40568c', '#86a8c2', '#dcebee', '#fffef8');
const LEATHER = tones('#201e46', '#2a2856', '#3b3a68', '#565a86', '#8f98b8');
const IRON = tones('#141432', '#30365a', '#5c6c8a', '#a4b4c0', '#eef2ec');
const PIT = tones('#07071a', '#0a0a20');

const cloth = (k = 0) => (d: Look): number => {
  const lit = 1.3 + 2.25 * d.nl, dark = 0.55 + 0.6 * clamp(d.ny) + 0.4 * clamp(-d.nx) + 0.2 * d.nz;
  return k + dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.8 * d.occ;
};
/** (the mantle: what of it looks at the eye keeps some light even in the shade, so that the near shoulder comes forward; its lightest tone lies between the cloak's and the hood's crown, or from behind it is a patch sewn on) */
const night: Stuff = { tones: [...NIGHT.slice(0, 4), ...tones('#3c566c')], shade: (d) => Math.max(cloth()(d), 0.7 + 1.15 * d.nz ** 2 - 0.7 * d.occ), rim: 0.6, under: 0.8, whole: 14 };
const drape: Stuff = { tones: NIGHT, shade: (d) => Math.min(3.4, cloth(-0.15)(d)), rim: 0.5, under: 0.6, whole: 18 };
const hoodS: Stuff = { tones: NIGHT, shade: cloth(0.1), rim: 0.7, under: 0.9, whole: 5 };
const strips: Stuff = { ...drape, bold: 1.7, whole: 9 };
const jade: Stuff = { tones: JADE, shade: cloth(-0.5), rim: 0.3, under: 0.8, whole: 5 };
const jadeDim: Stuff = { ...jade, most: 1 };
/** (thrown open: all of it alight) */
const jadeLit: Stuff = { ...jade, most: 2, whole: 14, shade: (d) => Math.max(0.55, cloth(-0.15)(d)) };
const suit: Stuff = { tones: SUIT, shade: cloth(-0.1), rim: 0.5, under: 0.8, whole: 4 };
const linen: Stuff = { tones: LINEN, shade: cloth(0.1), rim: 0.4, under: 0.7, whole: 4 };
const bone: Stuff = { tones: BONE, shade: (d) => (d.sun > 0.45 ? 2.3 + 1.9 * d.nl : 1.55 + 0.7 * clamp(-d.nx) + 0.4 * d.ny), rim: 0.3, under: 0.5, whole: 3 };
const steel: Stuff = { tones: BLADE, shade: (d) => (d.tag ? 1.8 : 3.0) + 1.4 * d.nl - (d.sun > 0.4 ? 0 : 0.35), rim: 0.4, under: 0.3, whole: 3, bold: 1.5, least: 1 };
const glove: Stuff = { tones: LEATHER, shade: cloth(0.1), rim: 0.6, under: 0.8, whole: 2 };
const hose: Stuff = { tones: HOSE, shade: cloth(-0.2), rim: 0.5, under: 0.8, whole: 4 };
const boot: Stuff = { tones: LEATHER, shade: cloth(-0.1), rim: 0.6, under: 0.7, whole: 4 };
const iron: Stuff = { tones: IRON, shade: cloth(0.2), rim: 0.7, under: 0.6, whole: 2, bold: 1.2 };
/** (his knives' hafts: dark iron; pale ones read as a row of ribs) */
const haft: Stuff = { ...iron, most: 2 };
const gloom: Stuff = { tones: PIT, shade: () => 0, under: 0, whole: 2 };
const slit: Stuff = { ...gloom, bold: 1.6 };

export function sideCam(side: AfSide): Cam { return camera(AF_SPIN[side], AF_CANVAS.ax, AF_CANVAS.ay, AF_CANVAS.w, AF_CANVAS.h); }

/** Where the cloak hangs from: behind the points of his shoulders, over his back. */
export function edgeOf(s: Skeleton, shut = 0): { top: V3[]; out: V3[] } {
  const [cf, cl, cu] = s.upper, top: V3[] = [], out: V3[] = [];
  for (const k of ALONG) {
    const a = (98 - 94 * shut + (180 + 94 * shut) * k) * D, c = Math.cos(a), n = Math.sin(a), side = n > 0 ? s.shoulderL : s.shoulderR, w = Math.abs(n) ** 3;
    const p = at3(s.neck, cl, n * (B.shoulderHalf + 1), cf, c * (B.ribDeep + 1.5 + (c > 0 ? 2.5 : 0)), cu, -1.5 - (c > 0 ? 2.5 * c : 0));
    top.push(lerp3(p, add(side, at3([0, 0, 0], cl, Math.sign(n) * 3.2, cf, c * 4 - 1.5, cu, 1)), w * 0.8));
    out.push(norm(at3([0, 0, 0], cf, c - 0.3, cl, n * 0.8)));
  }
  return { top, out };
}
export function clothNow(s: Skeleton, wind: V3, floor = 0.8, shut = 0): Now {
  const { top, out } = edgeOf(s, shut), rods: Rod[] = [
    { a: at3(s.neck, s.chest[2], -5), b: lerp3(s.waist, s.ribs, 0.3), ra: B.ribDeep + 2.2, rb: B.waistDeep + 2.2 },
    { a: at3(s.ribs, s.chest[1], 4, s.chest[2], 5), b: at3(s.ribs, s.chest[1], -4, s.chest[2], 5), ra: B.ribDeep + 1.8, rb: B.ribDeep + 1.8 },
    { a: add(s.hipL, mul(s.hips[2], 1.5)), b: add(s.hipR, mul(s.hips[2], 1.5)), ra: B.pelvisDeep + 2.6, rb: B.pelvisDeep + 2.6 },
    { a: at3(s.waist, s.belly[1], 2.4), b: at3(s.waist, s.belly[1], -2.4), ra: B.waistDeep + 5.4, rb: B.waistDeep + 5.4 },
    // (and the hafts of the knives that stand up out of it)
    { a: at3(s.waist, s.belly[2], 5, s.belly[1], 4), b: at3(s.waist, s.belly[2], 5, s.belly[1], -4), ra: B.waistDeep + 5.6, rb: B.waistDeep + 5.6 },
    { a: s.hipL, b: s.kneeL, ra: B.legR[0] + 1.6, rb: B.legR[1] + 1.6 }, { a: s.hipR, b: s.kneeR, ra: B.legR[0] + 1.6, rb: B.legR[1] + 1.6 },
    { a: s.elbowL, b: s.handL, ra: B.armR[1] + 1.8, rb: B.armR[2] + 2.4 }, { a: s.elbowR, b: s.handR, ra: B.armR[1] + 1.8, rb: B.armR[2] + 2.4 },
    { a: s.kneeL, b: s.ankleL, ra: B.legR[1] + 1.6, rb: B.legR[2] + 1.4 }, { a: s.kneeR, b: s.ankleR, ra: B.legR[1] + 1.6, rb: B.legR[2] + 1.4 },
  ];
  // (in town it hangs over his left arm)
  if (shut) rods.push({ a: s.shoulderL, b: s.elbowL, ra: B.armR[0] + 2.0, rb: B.armR[1] + 3.0 }, { a: s.elbowL, b: s.handL, ra: B.armR[1] + 3.0, rb: B.armR[2] + 2.6 });
  return { top, out, rods, down: norm(sub(s.pelvis, s.neck)), wind, floor, ...(shut ? { long: [50, 59, 52, 62, 52, 60, 46], floats: 0.3 } : {}) };
}
/** The cloak as it has settled on a pose that is held, in a light wind. */
export function settled(s: Skeleton, wind: V3 = [-54, 14, -12], secs = 3): Hang {
  const c = new Cloak(clothNow(s, wind)), n = Math.round(secs * 240);
  for (let i = 0; i < n; i++) { const g = 1 + 0.5 * Math.sin(i * 0.012); c.step(clothNow(s, mul(wind, g)), 1 / 240); }
  return c.rows();
}

/** THE CLOAK THROUGH A MOVE, picture by picture, reckoned in the room: what he runs from it trails after. A move that goes round is gone through until it has settled; one that does not begins
 * as he stands (`from`: his pose and cloak before it; if not given, its own first pose held). */
export function cloakThrough(m: { frames: number; fps: number; loop?: boolean; pose: (t: number) => Posed; gone?: (t: number) => number; air?: (t: number) => V3; town?: boolean; loose?: boolean }, before = 1.6): Hang[] {
  const DT = 1 / 240, per = Math.round(240 / m.fps), span = m.frames / m.fps, gone = m.gone ?? (() => 0), air = m.air ?? (() => [-40, 2, 4] as V3), lap = m.loop ? gone(span) : 0;
  const laps = m.loop ? Math.max(1, Math.ceil(before / span)) : 0, t0 = m.loop ? -laps * span : -before;
  const kept = new Map<number, Now>();
  const now = (t: number): Now => {
    const n = m.loop ? Math.floor(t / span + 1e-9) : 0, u = m.loop ? t - n * span : Math.max(0, t), far = m.loop ? gone(u) + n * lap : gone(u), key = Math.round(u * 240);
    let w = kept.get(key);
    if (!w) kept.set(key, (w = clothNow(solve(B, m.pose(u)), air(u), 0.8, m.town && !m.loose ? 1 : 0)));
    const go = (p: V3): V3 => [p[0] + far, p[1], p[2]];
    return { ...w, top: w.top.map(go), rods: w.rods.map((r) => ({ ...r, a: go(r.a), b: go(r.b) })) };
  };
  const c = new Cloak(now(t0)), out: Hang[] = [], N = Math.round((span - t0) / DT), at0 = Math.round(-t0 / DT);
  for (let i = 0; i <= N && out.length < m.frames; i++) {
    const t = t0 + i * DT;
    if (i >= at0 && (i - at0) % per === 0) { const far = gone(Math.max(0, t)); out.push(c.rows().map((r) => r.map((p): V3 => [p[0] - far, p[1], p[2]]))); }
    c.step(now(t + DT), DT);
  }
  return out;
}

export interface AfAround {
  cloak?: Hang;
  /** He is quite still: the lining keeps its deep tones, so that the jade flashes only when he moves. */
  hush?: boolean;
  /** How long its points stay as broad as they are at his hips (1.6; more: one sheet almost to its hem). */
  whole?: number;
  /** His cloak is thrown open and its lining is alight. */
  lit?: boolean;
  /** His hands are empty (left, right): in town his daggers are at the small of his back. */
  empty?: readonly [boolean, boolean];
  /** His cloak hangs shut over his left side, over that arm and the dagger there. */
  town?: boolean;
  /** How many of the nine knives are in his belt (nine). */
  knives?: number;
  /** The unique daggers he holds (assassin_named.ts; none: his plain ones), and the way loose cloth on them hangs (right, left). */
  arm?: Dagger; hangs?: readonly [V3, V3];
  /** Laid with him before he is painted (the cut of a blow). */
  with?: (f: Form, cam: Cam) => void;
}
export interface AfFrame { drawn: Painted; cam: Cam; held: { r: Held; l: Held }; form: Form }

/** Which of his parts share one line: a fist with the grip in it, a blade's two planes, the belt and its knives, a trouser leg, the mask and its eyes, the mantle and its folds, the cloak and those of its points that lie in it. */
const lined = (n: string): string => {
  // (a part of a unique dagger: one line round all of its group, the word before its first _)
  if (n.startsWith('own')) return n.split('_')[0];
  const S = /R\d?$/.test(n) ? 'R' : 'L';
  if (/^(palm|finger|thumb|grip|cap|guard)/.test(n)) return `fist${S}`;
  if (/^(flat|bevel)/.test(n)) return `blade${S}`;
  if (/^(sheath|foot)/.test(n)) return 'sheath';
  if (/^(belt|knife|trunk)/.test(n)) return 'trunk';
  if (/^(thigh|bag)/.test(n)) return `leg${n.slice(-1)}`;
  if (/^(mask|slit)/.test(n)) return 'mask';
  if (/^(mantle|cowl)/.test(n)) return 'mantle';
  return n;
};

/** HIM, at a pose, from one of his eight sides. */
export function paintAssassin(q: Posed, s: Skeleton, side: AfSide, around: AfAround = {}, rim: string | null = FRIEND_RIM): AfFrame {
  const cam = sideCam(side), f = new Form(), eye = cam.eye, held = daggersOf(s, q);
  const far = (p: V3): number => -0.7 * step(2, 12, dot(sub(add(s.pelvis, [0, 0, p[2] - s.pelvis[2]]), p), eye));
  legs(f, s, far);
  trunk(f, s, around.knives ?? 9);
  arms(f, s, held, around.empty ?? [false, false], far, around.town ? ['R'] : ['L', 'R']);
  const one = around.arm, hang = around.hangs;
  if (!around.empty?.[1]) { if (one) namedDagger(f, 'R', held.r, one, hang?.[0]); else dagger(f, 'R', held.r); }
  if (!around.empty?.[0]) { if (one) namedDagger(f, 'L', held.l, one, hang?.[1]); else dagger(f, 'L', held.l); }
  (['L', 'R'] as const).forEach((S, i) => { if (around.empty?.[i] && !(around.town && S === 'L')) { sheathed(f, s, S); if (one) namedDagger(f, `${S}s`, sheathAt(s, S === 'L'), one, hang?.[1 - i], true); } });
  mantle(f, s);
  hood(f, s);
  cloak(f, around.cloak ?? settled(s), around.hush ? jadeDim : around.lit ? jadeLit : jade, around.whole);
  around.with?.(f, cam);
  const drawn = paint(f, cam, { rim, line: lined, form: { c: lerp3(s.pelvis, s.neck, 0.55), r: 42, k: 0.25 }, depth: { c: s.pelvis, r: 18, k: 0.25 } });
  return { drawn, cam, held, form: f };
}

/** Rings along a limb from `a` to `b`: at `t` of the way so far to its front, its back and either side; `x`: the way its front looks. */
type Row = readonly [t: number, front: number, back: number, side: number, off?: number];
function limb(f: Form, a: V3, b: V3, x0: V3, rows: readonly Row[], n = 14, o: Parameters<Form['loft']>[1] = {}): (t: number, deg: number, r: number) => V3 {
  const z = norm(sub(b, a), [0, 0, -1]), x = sq(x0, z), y = cross(z, x);
  f.loft(rows.map(([t, fr, bk, w, off = 0]) => ring(at3(lerp3(a, b, t), x, off), x, fr, y, w, n, { back: bk })), { cap: [true, true], ...o });
  return (t, deg, r) => at3(lerp3(a, b, t), x, Math.cos(deg * D) * r, y, Math.sin(deg * D) * r);
}
/** A band wound round a limb: a dark line that runs round it aslant, from `t0` to `t1`. */
function wound(f: Form, name: string, on: (t: number, deg: number, r: number) => V3, t0: number, t1: number, r: number, turn: number): void {
  f.line(name, Array.from({ length: 19 }, (_, i) => on(t0 + ((t1 - t0) * i) / 18, turn + i * 20, r)), { add: -1 }, 2.6);
}

// --- HIS LEGS: loose dark cloth to under the knee, linen wound round the shin, a soft boot split at the great toe
function legs(f: Form, s: Skeleton, far: (p: V3) => number): void {
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), foot = norm(sub(toe, heel)), fore = sub(knee, lerp3(hip, ankle, 0.5)), kn = len(fore) > 1 ? norm(fore) : foot, dk = far(lerp3(knee, ankle, 0.3));
    f.begin(`shin${S}`, linen, dk);
    const on = limb(f, knee, ankle, add(kn, mul(foot, 0.4)), [[0.04, 2.6, 2.6, 2.7], [0.3, 2.7, 3.7, 3.0], [0.52, 2.5, 3.2, 2.7], [0.8, 2.2, 2.2, 2.1], [1.02, 2.1, 2.2, 2.0]]);
    wound(f, `shin${S}`, on, 0.22, 0.5, 2.9, 200); wound(f, `shin${S}`, on, 0.56, 0.84, 2.4, 200);
    f.begin(`thigh${S}`, hose, dk);
    limb(f, hip, knee, kn, [[-0.16, 3, 3.6, 3.6], [0.1, 4.8, 5.0, 4.8], [0.42, 5.0, 4.7, 4.7], [0.78, 4.2, 3.9, 4.0], [1.0, 3.9, 3.2, 3.7]], 16);
    // (it bags over the binding under his knee)
    f.begin(`bag${S}`, hose, dk + 0.1);
    limb(f, knee, ankle, kn, [[-0.2, 2.4, 2.4, 2.6], [-0.06, 4.0, 3.2, 3.8], [0.1, 3.9, 3.7, 3.7], [0.2, 2.6, 3.4, 2.8]], 16);
    // the boot
    const up = sq([0, 0, 1], foot, [0, 0, 1]), sx = cross(up, foot), L = len(sub(toe, heel)), row = (x: number, w: number, hi: number, lo = 0): V3[] => [[-1, 0.05], [-0.8, 0.55], [-0.35, 0.95], [0.35, 0.95], [0.8, 0.55], [1, 0.05]].map(([l, z]) => { const p = at3(heel, foot, x, sx, l * w, up, lo + z * hi); return p[2] < 0.05 ? [p[0], p[1], 0.05] as V3 : p; });
    f.begin(`boot${S}`, boot, dk);
    limb(f, ankle, at3(heel, foot, 1.8, up, 0.6), foot, [[-0.6, 2.5, 2.4, 2.4], [0.2, 2.8, 2.5, 2.5], [1, 2.6, 2.4, 2.3]], 10);
    f.loft([row(-0.9, 1.5, 2.2), row(0.6, 2.4, 4.4), row(L * 0.24, 2.2, 3.4, 0.9), row(L * 0.44, 2.2, 3.0, 1.3), row(L * 0.68, 2.9, 3.0), row(L * 0.92, 3.1, 2.3), row(L + 1.6, 2.6, 1.8), row(L + 3.4, 1.4, 1.1)], { cap: [true, true] });
    f.line(`boot${S}`, [at3(heel, foot, L * 0.86, sx, left ? -0.8 : 0.8, up, 2.4), at3(heel, foot, L + 3, sx, left ? -0.9 : 0.9, up, 1.1)], { add: -1 }, 2);
  }
}

// --- HIS TRUNK: a dark close coat, its short tails split over the thighs; a broad belt, in it nine knives, three at each hip and three behind
function trunk(f: Form, s: Skeleton, knives: number): void {
  const [cf, cl, cu] = s.upper, N = 24, belt = { c: at3(s.waist, s.belly[2], -0.6), f: lerp3(s.hips[0], s.belly[0], 0.5), l: lerp3(s.hips[1], s.belly[1], 0.5), u: norm(lerp3(s.hips[2], s.belly[2], 0.5)) };
  f.begin('trunk', suit, -0.3);
  f.loft([
    ring(at3(s.neck, cu, 0.4), cf, 3, cl, 4, N), ring(at3(s.neck, cu, -2), cf, B.ribDeep * 0.9, cl, B.shoulderHalf * 0.86, N, { square: 2.3 }),
    ring(at3(s.ribs, s.chest[2], B.chest * 0.45), s.chest[0], B.ribDeep + 1.0, s.chest[1], B.ribHalf + 1.4, N, { square: 2.2 }), ring(lerp3(s.waist, s.ribs, 0.5), s.belly[0], B.waistDeep + 1.0, s.belly[1], B.waistHalf + 1.0, N),
    ring(s.waist, s.belly[0], B.waistDeep + 0.8, s.belly[1], B.waistHalf + 0.7, N), ring(s.pelvis, s.hips[0], B.pelvisDeep + 0.9, s.hips[1], B.pelvisHalf + 0.9, N), ring(at3(s.pelvis, s.hips[2], -4.8), s.hips[0], B.pelvisDeep * 0.6, s.hips[1], B.pelvisHalf * 0.7, N)], { cap: [true, true] });
  const bx = B.waistDeep + 1.6, by = B.waistHalf + 1.7, on = (deg: number, more = 0, up = 0): V3 => at3(at3(belt.c, belt.f, Math.cos(deg * D) * (bx + more), belt.l, Math.sin(deg * D) * (by + more)), belt.u, up);
  f.begin('tails', night, 0.1);
  for (const [a, b, long, lean] of [[34, 84, 9.5, 0.4], [88, 142, 8, 0.6], [-84, -34, 9.5, 0.6], [-142, -88, 8, 0.4]] as const) {
    const deg = [0, 0.25, 0.5, 0.75, 1].map((k) => a + (b - a) * k), mid = a + (b - a) * lean;
    f.loft([deg.map((d) => on(d, -0.2, -1)), deg.map((d) => on(d, 1.6, -4.5)), deg.map((d) => on(d + (mid - d) * 0.3, 2.6, -long * 0.8)), deg.map((d) => on(mid + (d - mid) * 0.1, 3, -long - 2))], { open: true, back: suit });
  }
  f.begin('belt', boot, 0.2);
  f.loft([[2.4, 0.1], [2.0, 0.9], [-2.0, 0.9], [-2.4, 0.1]].map(([z, o]) => ring(at3(belt.c, belt.u, z), belt.f, bx + o, belt.l, by + o, 28)), { ringed: true });
  [40, 58, 76, 94, 112, -46, -66, -86, -106].slice(0, knives).forEach((deg, i) => {
    const c = on(deg, 1.5, 0), o = norm(sub(on(deg, 2), on(deg))), r = norm(cross(belt.u, o)), lean = deg > 0 && deg < 150 ? -0.25 : deg < 0 ? 0.25 : 0, w = norm(at3(belt.u, r, lean, o, 0.15));
    f.begin(`knife${i}`, haft, 0);
    f.loft([[-3.4, 0.9, 0.5], [2.4, 0.9, 0.6], [3.2, 0.5, 0.5], [6.6, 0.6, 0.6], [7.4, 1.1, 0.7], [8.3, 0.4, 0.4]].map(([z, a, b]) => ring(at3(c, w, z), r, a, o, b, 6)), { cap: [true, true] });
  });
}

// --- HIS ARMS: a close sleeve, linen from the elbow to the knuckles, gloved fingers closed round the hilt
function arms(f: Form, s: Skeleton, held: { r: Held; l: Held }, empty: readonly [boolean, boolean], far: (p: V3) => number, which: readonly ('L' | 'R')[]): void {
  const [cf, cl] = s.upper;
  for (const S of which) {
    const left = S === 'L', sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, ha = left ? s.handL : s.handR, h = left ? held.l : held.r, dk = far(el);
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(ha, el), cf), bent = sub(ud, fd), bend = len(bent) > 0.15 ? norm(bent) : mul(cf, -1);
    f.begin(`arm${S}`, suit, dk);
    limb(f, sh, el, bend, [[-0.1, 3.4, 3.4, 3.4], [0.3, 3.7, 3.9, 3.6], [0.75, 3.0, 3.1, 2.9], [1.06, 2.7, 2.7, 2.6]]);
    f.begin(`fore${S}`, linen, dk);
    const on = limb(f, el, ha, mul(bend, 1), [[-0.12, 2.0, 2.0, 2.0], [0.02, 2.9, 2.8, 2.8], [0.3, 3.3, 3.2, 3.1], [0.62, 2.7, 2.6, 2.5], [0.86, 2.2, 2.2, 2.3]]);
    wound(f, `fore${S}`, on, 0.16, 0.42, 3.0, 40); wound(f, `fore${S}`, on, 0.5, 0.76, 2.6, 40);
    const put = sheathAt(s, left);
    if (empty[left ? 0 : 1] && len(sub(ha, put.at)) < 3) fist(f, S, ha, fd, put, dk); else if (empty[left ? 0 : 1]) open(f, S, ha, fd, mul(cl, left ? 1 : -1), dk); else fist(f, S, ha, fd, h, dk);
  }
}
/** A fist round a hilt: the back of the hand, four fingers bent round it, the thumb laid over them at the pommel's end. */
function fist(f: Form, S: string, at: V3, fd: V3, h: Held, dk: number): void {
  const g = mul(h.way, -1), r = sq(fd, g), o0 = norm(cross(g, r)), o = dot(o0, h.edge) >= 0 ? o0 : mul(o0, -1);
  f.begin(`palm${S}`, glove, dk);
  const slab = (x: number, up: number, lo: number, wd: number): V3[] => [[1, up], [0.5, up + 0.5], [-0.5, up + 0.5], [-1, up], [-1, lo], [1, lo]].map(([y, z]) => at3(at, r, x, g, y * wd, o, z));
  f.loft([slab(-3.8, 0.7, -1.6, 1.8), slab(-2.0, 1.5, -1.5, 2.6), slab(0.2, 2.1, 0, 3.2), slab(1.8, 2.0, 0.3, 3.2)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * 1.7, k = i === 0 || i === 3 ? 0.92 : 1.05;
    f.begin(`finger${S}${i}`, glove, dk + (i % 2 ? -0.4 : 0.6));
    f.tube([at3(at, r, 1.2, g, y, o, 1.8), at3(at, r, 3.0 * k, g, y, o, 1.1), at3(at, r, 2.9 * k, g, y, o, -1.4), at3(at, r, 0.8, g, y, o, -2.5), at3(at, r, -1.0, g, y, o, -1.8)], [0.95, 1.05, 1.0, 0.95, 0.75], o, 7);
  }
  f.begin(`thumb${S}`, glove, dk + 0.7);
  f.tube([at3(at, r, -2.6, g, 2.0, o, -0.4), at3(at, r, -1.2, g, 3.3, o, -2.0), at3(at, r, 1.4, g, 3.0, o, -2.7)], [1.3, 1.1, 0.85], o, 7);
}
/** An open hand, its fingers a little bent, as it hangs. */
function open(f: Form, S: string, at: V3, fd: V3, out: V3, dk: number): void {
  const n = sq(out, fd), w = cross(fd, n);
  f.begin(`palm${S}`, glove, dk);
  f.loft([[-3.4, 1.6, 1.5], [-1.2, 2.3, 1.4], [1.4, 2.7, 1.2]].map(([x, a, b]) => ring(at3(at, fd, x), w, a, n, b, 8)), { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * 1.35, L = [4.6, 5.4, 5.0, 3.8][i];
    f.begin(`finger${S}${i}`, glove, dk + (i % 2 ? -0.4 : 0.5));
    f.tube([at3(at, fd, 1.2, w, y), at3(at, fd, 1.2 + L * 0.5, w, y * 1.1, n, 0.3), at3(at, fd, 1.2 + L, w, y * 1.05, n, -0.9)], [0.95, 0.85, 0.6], n, 6);
  }
  f.begin(`thumb${S}`, glove, dk + 0.6);
  f.tube([at3(at, fd, -1.6, w, 2.0), at3(at, fd, 0.8, w, 3.4, n, -0.6), at3(at, fd, 3.0, w, 3.6, n, -1.2)], [1.1, 0.95, 0.65], n, 6);
}

// --- A DAGGER: a long clean blade, one edge, a flat and a bevel, its back straight and its edge drawn up to the point; a short guard, a bound grip, an iron cap
export function dagger(f: Form, S: string, h: Held): void {
  const { guard: g, tip: L, wide: W, grip } = AF_DAGGER, n = cross(h.way, h.edge), P = (d: number, e: number, o: number): V3 => at3(h.at, h.way, d, h.edge, e, n, o);
  // (along it: how far the edge stands out, how far the back)
  const rows: readonly (readonly [number, number, number])[] = [[g, W * 0.75, -W * 0.8], [g + 3, W * 0.95, -W * 0.8], [L * 0.55, W * 1.12, -W * 0.72], [L * 0.76, W * 0.95, -W * 0.62], [L * 0.9, W * 0.3, -W * 0.5], [L, -W * 0.42, -W * 0.5]];
  const mid = (e: number, b: number): number => b + (e - b) * 0.42;
  for (const fc of [1, -1] as const) {
    f.begin(`flat${S}`, steel);
    f.loft(rows.map(([d, e, b], i) => { const th = i === rows.length - 1 ? 0.05 : 0.8; return [P(d, b, fc * th * 0.5), P(d, mid(e, b), fc * th)]; }), { open: true, hard: true, tag: 1 });
    f.begin(`bevel${S}`, steel);
    f.loft(rows.map(([d, e, b], i) => { const th = i === rows.length - 1 ? 0.05 : 0.8; return [P(d, mid(e, b), fc * th), P(d, e, 0)]; }), { open: true, hard: true });
  }
  f.begin(`guard${S}`, iron, 0.2);
  f.loft([[-4.0, 1.2, -0.7], [-2.6, 1.3, 0], [0, 1.5, 0.3], [2.6, 1.3, 0], [4.4, 1.0, 1.1]].map(([e, r, up]) => ring(P(g - 0.6 + up, e, 0), h.way, r, n, r * 0.9, 7)), { cap: [true, true] });
  f.begin(`grip${S}`, boot, 0.2);
  f.tube([P(g - 0.5, 0, 0), P(-1, 0, 0), P(-grip, 0, 0)], [1.25, 1.35, 1.15], h.edge, 8);
  f.begin(`cap${S}`, iron, 0.4);
  f.loft([[-grip + 0.3, 1.2], [-grip - 0.7, 1.9], [-grip - 1.8, 1.8], [-grip - 2.7, 0.8]].map(([d, r]) => ring(P(d, 0, 0), h.edge, r, n, r * 0.9, 8)), { cap: [true, true] });
}

/** A dagger put away: point down and back at his hip, in a plain dark sheath with an iron foot; its grip looks forward, where the hand finds it. */
export function sheathAt(s: Skeleton, left: boolean): Held {
  const [hf, hl, hu] = s.hips, k = left ? 1 : -1, way = norm(at3(O, hf, -0.62, hl, 0.16 * k, hu, -0.78));
  return { at: at3(s.pelvis, hf, 4.6, hl, (B.pelvisHalf + 4.8) * k, hu, 4.4), way, tip: O, edge: norm(sub(hu, mul(way, dot(hu, way)))) };
}
function sheathed(f: Form, s: Skeleton, S: 'L' | 'R'): void {
  const h = sheathAt(s, S === 'L'), n = cross(h.way, h.edge), P = (d: number, e: number, o: number): V3 => at3(h.at, h.way, d, h.edge, e, n, o), { guard: g, grip } = AF_DAGGER, L = 27;
  f.begin(`sheath${S}`, boot, 0.3);
  f.loft([[g, 2.6, 1.3], [L * 0.55, 2.5, 1.2], [L * 0.86, 1.9, 1.0]].map(([d, a, b]) => ring(P(d, 0, 0), h.edge, a, n, b, 8)), { cap: [true, true] });
  f.begin(`foot${S}s`, iron, 0);
  f.loft([[L * 0.84, 2.1, 1.2], [L, 0.8, 0.6]].map(([d, a, b]) => ring(P(d, 0, 0), h.edge, a, n, b, 8)), { cap: [true, true] });
  f.begin(`guard${S}`, iron, 0.2);
  f.loft([[-3.6, 1.0], [0, 1.4], [3.8, 1.0]].map(([e, r]) => ring(P(g - 0.6, e, 0), h.way, r, n, r * 0.9, 7)), { cap: [true, true] });
  f.begin(`grip${S}`, boot, 0.4);
  f.tube([P(g - 0.5, 0, 0), P(-1, 0, 0), P(-grip, 0, 0)], [1.25, 1.35, 1.15], h.edge, 8);
  f.begin(`cap${S}`, iron, 0.4);
  f.loft([[-grip + 0.3, 1.2], [-grip - 0.7, 1.9], [-grip - 1.8, 1.8], [-grip - 2.7, 0.8]].map(([d, r]) => ring(P(d, 0, 0), h.edge, r, n, r * 0.9, 8)), { cap: [true, true] });
}

// --- THE MANTLE over his shoulders: a cowl in two thick folds round his throat, and from it a short cape that lies over both shoulders and ends in points
function mantle(f: Form, s: Skeleton): void {
  const [cf, cl, cu] = s.upper, N = 48;
  const uL = norm(sub(s.elbowL, s.shoulderL)), uR = norm(sub(s.elbowR, s.shoulderR));
  // (`k`: 0 at his neck, 1 over the point of the shoulder, on from there down the arm)
  const on = (deg: number, k: number, more = 0): V3 => {
    const c = Math.cos(deg * D), n = Math.sin(deg * D), left = n > 0, sh = left ? s.shoulderL : s.shoulderR, ud = left ? uL : uR, w = Math.abs(n) ** 1.6, e = Math.max(0, k - 1);
    const body = at3(s.neck, cf, c * (3.4 + (B.ribDeep + 0.2) * Math.min(1, k) + more) + (c > 0 ? 0.6 : 0), cl, n * (4 + 5 * Math.min(1, k)), cu, 1.6 - 5.0 * k ** 1.5 - e * 7);
    const o = norm(at3(O, cl, Math.sign(n) * Math.abs(n), cf, c * 1.2, cu, 0.9 - k * 0.7)), over = add(at3(sh, ud, e * 7.5 - 0.6), mul(sq(o, ud, o), 5.2 + more));
    const near = at3(s.neck, cf, c * 4, cl, n * 5, cu, 1.6);
    return lerp3(body, k < 1 ? lerp3(near, over, k ** 0.8) : over, w);
  };
  const fold = (deg: number, k: number): number => k * (0.9 * bump(deg, 40, 26) - 0.8 * bump(deg, 14, 14) - 0.7 * bump(deg, 66, 14) + 0.8 * bump(deg, 320, 26) - 0.8 * bump(deg, 346, 14) - 0.6 * bump(deg, 292, 14) + 0.7 * bump(deg, 180, 34) - 0.6 * bump(deg, 140, 14) - 0.6 * bump(deg, 220, 14));
  // (where it ends: a point over each arm, two before, three behind)
  const ends = (deg: number): number => 1.05 + 0.62 * Math.max(bump(deg, 92, 40), bump(deg, 268, 40)) + 0.5 * Math.max(bump(deg, 24, 26), bump(deg, 336, 26)) + 0.3 * Math.max(bump(deg, 132, 24), bump(deg, 228, 24)) + 0.95 * bump(deg, 180, 42);
  f.begin('mantle', night, 0.35);
  f.loft([0.1, 0.4, 0.7, 0.92, 1].map((t) => Array.from({ length: N }, (_, i) => { const a = (i / N) * 360, k = t * ends(a); return on(a, k, fold(a, 1.4 * t) + (t === 1 ? 0.3 : 0)); })), { back: jadeDim });
  const roll = (name: string, z: number, rf: number, rl: number, r: number, tip: number, off: number, shift: number): void => {
    f.begin(name, night, shift);
    f.loft(Array.from({ length: 33 }, (_, i) => {
      const a = (i / 32) * 360, c0 = Math.cos(a * D), s0 = Math.sin(a * D), c = at3(at3(s.neck, cu, z - tip * c0 + 0.5 * Math.sin((a * 2 + off) * D), cf, 1.2), cf, c0 * rf, cl, s0 * rl), k = r * (1 + 0.18 * Math.sin((a * 3 + off) * D));
      return ring(c, norm(at3(O, cf, c0, cl, s0)), k, cu, k * 0.85, 8);
    }));
  };
  roll('cowl', 0.9, 5.4, 6.4, 2.5, 1.8, 40, 0.1);
  roll('cowl2', 3.4, 4.6, 5.2, 2.1, 0.9, 170, -0.2);
}

// --- THE HOOD, drawn deep over the brow; in its dark the long plate of bone, two narrow slits aslant, no mouth
function hood(f: Form, s: Skeleton): void {
  const [x, y, z] = s.face, c = s.head, [rx, ry, rz] = B.headR, P = (a: number, l: number, u: number): V3 => at3(c, x, a, y, l, z, u);
  // (rows from the opening back to the nape; each an arch from one cheek over the crown to the other)
  const arch = (a: number, w: number, top: number, low: number, tilt: number, peak = 0, n = 23): V3[] => Array.from({ length: n }, (_, i) => {
    const k = i / (n - 1), deg = -128 + 256 * k, co = Math.cos(deg * D), si = Math.sin(deg * D), up = co > 0 ? co * top : -co * low, sg = co > 0 ? 1 : -1;
    return P(a - tilt * (1 - co) * 0.5 + peak * bump(deg, 0, 34), si * w * (1 - 0.05 * peak * bump(deg, 0, 40)), sg * up + peak * 0.12 * bump(deg, 0, 40));
  });
  f.begin('hoodin', gloom);
  f.loft([arch(rx * 0.93, ry * 1.3, rz * 1.06, rz * 1.5, 1.6), arch(rx * 0.3, ry * 1.0, rz * 0.94, rz * 1.0, 0.4)], { open: true });
  f.flat(arch(rx * 0.35, ry * 1.0, rz * 0.92, rz * 0.9, 0));
  f.begin('hood', hoodS);
  f.loft([
    arch(rx * 0.96, ry * 1.32, rz * 1.07, rz * 1.5, 1.8, 1.7), arch(rx * 1.12, ry * 1.5, rz * 1.13, rz * 1.6, 2.2, 1.9), arch(rx * 0.82, ry * 1.63, rz * 1.19, rz * 1.4, 2.2, 1.0),
    arch(rx * 0.1, ry * 1.7, rz * 1.17, rz * 0.8, 1.2, 0.3), arch(-rx * 0.7, ry * 1.7, rz * 1.06, rz * 0.5, 0), arch(-rx * 1.3, ry * 1.5, rz * 0.8, rz * 0.4, -0.4), arch(-rx * 1.66, ry * 1.0, rz * 0.4, rz * 0.35, -0.8), arch(-rx * 1.8, ry * 0.3, rz * 0.0, rz * 0.3, -0.6),
  ], { open: true });
  // (behind it runs out over his nape into the mantle in three folds)
  const [cf, cl, cu] = s.upper, nape = Array.from({ length: 21 }, (_, i) => 78 + (204 * i) / 20), fold = (d: number): number => 0.9 * bump(d, 180, 24) - 0.8 * bump(d, 152, 13) - 0.8 * bump(d, 208, 13) + 0.8 * bump(d, 126, 22) + 0.8 * bump(d, 234, 22);
  const h0 = nape.map((d) => P(Math.cos(d * D) * rx * 1.6 - 0.6, Math.sin(d * D) * ry * 1.6, -rz * 0.1)), h2 = nape.map((d) => at3(at3(s.neck, cu, 0.2 - 1.6 * Math.abs(Math.sin(d * D))), cf, Math.cos(d * D) * (9.2 + fold(d)), cl, Math.sin(d * D) * (10.4 + fold(d))));
  f.loft([h0, h0.map((p, i) => add(lerp3(p, h2[i], 0.42), mul(norm(sub(p, c)), 0.3 + 0.5 * fold(nape[i])))), h0.map((p, i) => add(lerp3(p, h2[i], 0.78), mul(cu, 0.6))), h2], { open: true });
  // THE MASK: long, a low keel down its middle, the brow drawn in over the eyes, the cheeks falling to a narrow chin
  const W = ry * 1.14, face = (u: number, w: number, a: number, keel: number): V3[] => [-1, -0.72, -0.34, 0, 0.34, 0.72, 1].map((l) => P(a + (l === 0 ? keel : 0) - 2.6 * Math.abs(l) ** 1.7, l * w, u));
  const rows: readonly (readonly [number, number, number, number])[] = [[rz * 0.9, W * 0.8, rx * 0.98, 0.1], [rz * 0.52, W * 1.0, rx * 1.2, 0.3], [rz * 0.22, W * 1.02, rx * 1.2, 0.5], [-rz * 0.2, W * 0.98, rx * 1.24, 0.8], [-rz * 0.72, W * 0.84, rx * 1.26, 0.7], [-rz * 1.24, W * 0.56, rx * 1.2, 0.4], [-rz * 1.7, W * 0.15, rx * 1.02, 0.1]];
  f.begin('mask', bone);
  f.loft(rows.map(([u, w, a, k]) => face(u, w, a, k)), { open: true });
  // the slits
  const skin = (l: number, u: number): V3 => {
    let i = 0;
    while (i < rows.length - 2 && u < rows[i + 1][0]) i++;
    const [a, b] = [rows[i], rows[i + 1]], k = clamp((a[0] - u) / (a[0] - b[0])), w = a[1] + (b[1] - a[1]) * k, d = a[2] + (b[2] - a[2]) * k;
    return P(d - 2.6 * Math.abs(l / w) ** 1.7, l, u);
  };
  const e = rz * 0.08;
  for (const sg of [1, -1]) {
    // (each one narrow cut, low beside the nose and high at the temple, two dots deep at its inner end, black and nothing in it: a light there ate the dark of it at the phone's size)
    const n = norm(at3(x, y, sg * 0.5)), Q = (l: number, u: number): V3 => add(skin(sg * l, u), mul(n, 0.3)), name = sg > 0 ? 'slitL' : 'slitR';
    f.begin(name, slit);
    f.flat([Q(0.9, e - 2.3), Q(1.0, e - 0.7), Q(2.8, e + 0.7), Q(4.8, e + 2.3), Q(4.7, e + 1.1), Q(3.0, e - 1.0), Q(1.9, e - 2.3)]);
  }
}

/** The cloth without its small unrest: each point a little toward those above and below and beside it in its strip; the seams between strips stay shut. */
function soothed(rows: Hang): V3[][] {
  let p = rows.map((r) => r.map((q) => q));
  for (let pass = 0; pass < 6; pass++) {
    const w = p;
    p = w.map((r, i) => r.map((q, j) => {
      if (i === 0) return q;
      const up = w[i - 1][j], dn = w[Math.min(ROWS - 1, i + 1)][j], seam = i <= WHOLE;
      let a = j % LINES ? w[i][j - 1] : seam && j ? w[i][j - 2] : q, b = j % LINES < LINES - 1 ? w[i][j + 1] : seam && j < r.length - 1 ? w[i][j + 2] : q;
      if (i > WHOLE && j % LINES !== 1) a = b = q;
      return add(mul(q, 0.4), add(mul(add(up, dn), i === ROWS - 1 ? 0.0 : 0.2), mul(add(a, b), i === ROWS - 1 ? 0.3 : 0.1)));
    }));
  }
  return p;
}

// --- THE CLOAK: whole down to his hips, then in long points; each a fold of its own, a ridge down its middle, lit on one side and dark on the other
function cloak(f: Form, rows: Hang, lining: Stuff, whole = 1.6): void {
  // (thrown open it is one broad cloth, whole to its torn hem)
  if (whole >= 3.5) { f.begin('cloak', drape); f.loft(rows.map((r) => r.slice()), { open: true, back: lining }); return; }
  const M = LINES >> 1;
  const nrm = (i: number, j: number): V3 => { const r0 = calm[Math.max(0, i - 1)], r1 = calm[Math.min(ROWS - 1, i + 1)], st = Math.floor(j / LINES) * LINES; return norm(cross(sub(calm[i][st + LINES - 1], calm[i][st]), sub(r1[j], r0[j]))); };
  // (the ridge stands out the more the lower)
  const calm = soothed(rows), ridged = calm.map((row, i) => row.map((p, j) => (j % LINES === M ? add(p, mul(nrm(i, j), 2.3 * Math.min(1, i / 3))) : p)));
  f.begin('cloak', drape);
  f.loft(ridged.slice(0, WHOLE + 1), { open: true, back: lining });
  POINTS.forEach((_, i) => {
    f.begin(`point${i}`, strips);
    const strip = Array.from({ length: ROWS - WHOLE }, (_2, r) => { const row = ridged[WHOLE + r].slice(i * LINES, i * LINES + LINES), e = r / (ROWS - 1 - WHOLE), k = whole >= 3 ? 1 - 0.97 * Math.min(1, e * 1.12) ** 0.8 : 1 - e ** whole * 0.97; return row.map((p) => lerp3(row[M], p, k)); });
    f.loft(strip, { open: true, back: lining });
  });
}
