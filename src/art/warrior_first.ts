// THE WARRIOR DRAWN LARGE (26 December 2026; “they just need to be the most exciting thing in the game”): the same man, the Scarf Knight, 72 dots from sole to
// crown (58 before), on bones of his own, built plate by plate and painted by art/first_paint.ts. Behind the game's switch `heroesfirst` (godot/scripts/
// heroes_first.gd), off. NOTHING OF HIS OLD PICTURE IS IN IT; what is kept is what the owner picked (docs/mockups/warrior_up/README.md, docs/warrior_bascinet.md):
// the houndskull whose slit pops, the red coat with its pointed skirt, the dark red scarf with two ends that fly (the game moves them: heroes_first_scarf.gd),
// steel and mail, brown gloves, the belt with the cyan buckle, the great sword, the rear stance.
//   HIS SHAPE: a bull. The great left shoulder comes first, the helm lies low behind it, the snout down; a barrel of a chest, a wide low stand.
//   HIS THREE LIGHTS: nearly white (steel turned to the light, the blade's bright side), his own red, deep indigo.
//   HIS COAT hangs in six long torn flaps, real cloth (art/first_cloth.ts), that open round the thigh.
// Lengths are the skeleton's: x the way he faces, y to his left, z up; an upright length of 1 is one dot.
import { WU_SPIN } from './warrior_up';
import type { WuSide } from './warrior_up';
import { Hung } from './first_cloth';
import type { Now, Rod, SheetOf } from './first_cloth';
import { Form, add, at3, bump, camera, clamp, cross, dot, len, lerp3, mean, mixed, mul, norm, paint, ring, sq, step, sub, tones } from './first_paint';
import type { Cam, Lamp, Look, Painted, Stuff, V3 } from './first_paint';
import { FRIEND_RIM } from './hero3_knight';
import { ENDS, End } from './first_scarf';
import { about, buildOf } from './skeleton';
import type { Build, Skeleton } from './skeleton';

// --- HIS BONES -----------------------------------------------------------------------------------------------------------------------------
/** 72 from sole to crown; broad and deep, his neck short. */
export const WF_BODY: Build = { ...buildOf(72, 1.24, { shoulders: 1.36, chest: 1.34, waist: 1.2, hips: 1.14, depth: 1.16, arms: 1.0, limbs: 1.3, pad: 1.6 }), neck: 5.8 };
const B = WF_BODY;
/** THE GREAT SWORD: from the right hand's middle: where its guard is, how long its blade is, how far its grip runs down, half how broad it is. */
export const WF_SWORD = { guard: 4.6, blade: 53, grip: 13.5, wide: 4.3 } as const;
/** The picture he is painted on, and the floor point under him. */
export const WF_CANVAS = { w: 360, h: 300, ax: 180, ay: 210 };

// --- WHAT HE IS MADE OF: five tones each, a good step apart, darkest first -----------------------------------------------------------------------
const STEEL = tones('#231f58', '#3a4980', '#7796b4', '#cfe0e8', '#fffcf0');
/** HIS BLADE GLOWS CYAN, today's own tones (art/warrior_anew.ts LIGHT): the edge that takes the light white, the plane beside it cyan, the groove darker. And what it is once its light has gone out. */
const BLADE = tones('#0a4a66', '#0f7f9c', '#3cdce8', '#8af4f4', '#ffffff');
const COLD = tones('#17123a', '#2c3464', '#40568c', '#7796b4', '#a2b8c2');
/** (nothing on him is as dark as the line but the gap of his helm) */
const MAIL = tones('#211f50', '#2b2d64', '#414c80', '#6a789c', '#a4b0c8');
const RED = tones('#5a1038', '#80122e', '#cc1f28', '#f7432c', '#ff8a4c');
const LINING = tones('#3c0c34', '#560f38', '#7a183c', '#9c2440', '#be3a48');
/** (his scarf's, for the game too, which hangs it itself) */
export const SCARF_TONES = ['#2c0a33', '#4f0e38', '#84173a', '#ae2641', '#d8505a'] as const;
const WINE = tones(...SCARF_TONES);
const PLUM = tones('#221038', '#2e1440', '#50265c', '#78427a', '#a874a0');
/** His gloves are brown, today's own tones (art/warrior_anew.ts GLOVE); of the same leather the grip and the strap. */
const GLOVE = tones('#28141e', '#402224', '#7e4c32', '#a87048', '#d8a474');
const IRON = tones('#211e50', '#2c3464', '#5a7090', '#a2b8c2', '#ecf2ec');
/** (the pouch at his belt, brown as today's: “plum” it was a lump one could not name) */
const HIDE = tones('#2c1630', '#4c2a34', '#7c4a36', '#ab7442', '#dca868');
const CYAN = tones('#0b4a68', '#1295b2', '#22d0e0', '#7af0f0', '#d8fffa', '#ffffff');
const DARK = tones('#0c0a22', '#0c0a22', '#120f2e', '#18143a', '#201c46', '#2a2652', '#343060');

/** Steel is a mirror: how much of the sky a place on it throws back to the eye, 0 to 1, lit or not, whichever side he is seen from. */
const sky = (d: Look): number => step(-0.35, 0.3, 2 * d.nz * d.w[2] - 0.5);
/** A BLADE: the half of it that throws the sky back is white, the half that throws the floor back is cyan; no shadow puts it out.
 *  STEEL: lit planes nearly white, a narrow middle, a deep dark that still has its form; at the edge away from the light a breath of the floor thrown back. */
const SKY = 0.9;
export const steelShade = (d: Look): number => {
  const lit = 0.5 + 3.2 * d.nl + 0.35 * step(0.86, 0.96, d.nl), dark = 0.62 + 0.92 * (0.62 * d.nz + 0.6 * d.ny) - 0.9 * clamp(d.nx - 0.3) + (d.nx > 0.2 ? 0.7 * step(0.5, 0.85, 1 - d.nz) : 0) + SKY * sky(d);
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.7 * d.occ;
};
export const clothShade = (d: Look): number => {
  const lit = 1.35 + 2.1 * d.nl, dark = 1.02 + 0.6 * clamp(d.ny) + 0.5 * clamp(-d.nx) + 0.2 * d.nz;
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.8 * d.occ;
};
const mailShade = (d: Look): number => {
  const lit = 0.7 + 1.7 * d.nl, dark = 0.4 + 0.4 * clamp(d.ny);
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.8 * d.occ;
};
const steel: Stuff = { tones: STEEL, shade: steelShade, rim: 0.9, under: 1.2, whole: 4 };
/** His legs: the floor's light on them, so that the far one is a leg and no dark hole. */
const legsteel: Stuff = { ...steel, shade: (d) => steelShade(d) + 0.35 * (1 - step(0.3, 0.7, d.sun)), least: 1 };
/** The lames of a shoulder: each goes clearly dark just under the one that lies over it, so that they are plates in a row and never an egg. */
const lamed: Stuff = { tones: STEEL, shade: (d) => steelShade(d) - 0.25 - 0.5 * step(0.55, 1, d.u) * (d.sun > 0.4 ? 1 : 0.4), rim: 1.1, under: 2.1, whole: 4 };
export const blade: Stuff = { tones: BLADE, shade: (d) => 2 + 2.2 * Math.max(step(0.32, 0.72, d.nl), sky(d)), rim: 0.8, under: 0, whole: 3, bold: 1.3, takes: 0 };
/** (dark only along its bottom: beside that the plane goes on, cyan) */
export const groove: Stuff = { ...blade, shade: (d) => (Math.abs(d.v - 0.5) < 0.24 ? 1 : 2 + 0.9 * sky(d)), rim: 0 };
/** (its light going out, in four steps) */
const DIMMED = [0, 1, 2, 3].map((i) => { const t = BLADE.map((c, k) => mixed(COLD[k], c, i / 4)); return [{ ...blade, tones: t }, { ...groove, tones: t }] as const; });
export const lit = (glow: number): readonly [Stuff, Stuff] => { const i = Math.round(Math.max(0, Math.min(1, glow)) * 4); return i > 3 ? [blade, groove] : DIMMED[i]; };
export const iron: Stuff = { tones: IRON, shade: steelShade, rim: 0.9, under: 0.7, whole: 3 };
const mail: Stuff = { tones: MAIL, shade: mailShade, rim: 0.4, under: 0.7, whole: 4, takes: 0.6 };
const red: Stuff = { tones: RED, shade: clothShade, rim: 0.45, under: 0.8, whole: 4, takes: 0.25 };
const lining: Stuff = { tones: LINING, shade: (d) => clothShade(d) - 0.4, rim: 0.2, under: 0.7, whole: 4, takes: 0.25 };
const wine: Stuff = { tones: WINE, shade: clothShade, rim: 0.5, under: 0.8, whole: 4, takes: 0.4 };
const plum: Stuff = { tones: PLUM, shade: clothShade, rim: 0.5, under: 0.7, whole: 3, takes: 0.5 };
const hide: Stuff = { tones: HIDE, shade: clothShade, rim: 0.6, under: 1.2, whole: 3, takes: 0.4 };
export const glove: Stuff = { ...plum, tones: GLOVE };
export const finger: Stuff = { ...glove, shade: (d) => clothShade(d) + 0.35 * step(0.2, 0.7, d.ny), whole: 2, bold: 1.1 };
const gloom: Stuff = { tones: DARK, shade: () => 0.4, under: 0, whole: 2, takes: 0 };
const burning: Stuff = { tones: CYAN, shade: (d) => 5 * d.u, glows: true, bold: 1.8 };

const D = Math.PI / 180;

// --- HIS COAT'S SIX FLAPS: from which to which angle round his hips they hang (0 before him, 90 at his left), how long, how their feet are torn
export interface Flap { a: number; b: number; of: SheetOf; /** where it is torn into strips: at which of its columns; how far down it is whole; how far each strip runs out past its foot, and where in the strip its point lies */ cut: readonly number[]; whole: number; runs: readonly (readonly [number, number])[]; /** how much of the wind he runs into it feels (what hangs before him lies against his thighs) */ lee: number }
export const FLAPS: readonly Flap[] = [
  // (as long as today's, to his knees; parted before him, so that each lies over a thigh and nothing hangs between his legs; shorter where they would hide his far leg)
  { a: 14, b: 72, of: { cols: 7, rows: 10, long: 23, flare: 0.45, air: 0.55, keeps: 70, heavy: 1.8 }, cut: [0, 2, 4.4, 6], whole: 7, runs: [[1.5, 0.3], [6, 0.5], [2.5, 0.7]], lee: 0.25 },
  { a: -74, b: -18, of: { cols: 6, rows: 10, long: 20, flare: 0.5, air: 0.55, keeps: 60, heavy: 1.8 }, cut: [0, 3.2, 5], whole: 7, runs: [[6, 0.4], [2, 0.3]], lee: 0.4 },
  { a: 76, b: 118, of: { cols: 5, rows: 10, long: 20, flare: 0.5, air: 0.55, keeps: 40, heavy: 1.4 }, cut: [0, 1.6, 4], whole: 6, runs: [[2.6, 0.4], [6, 0.7]], lee: 0.4 },
  // (the right one hangs plumb and close to him: the great sword lies there, a hand's breadth outside it)
  { a: -120, b: -80, of: { cols: 6, rows: 10, long: 18, flare: 0.25, air: 0.4, keeps: 80, heavy: 2 }, cut: [0, 3, 5], whole: 6, runs: [[5.4, 0.4], [2.4, 0.6]], lee: 0.15 },
  { a: 118, b: 176, of: { cols: 7, rows: 10, long: 14, flare: 0.4, air: 2.0 }, cut: [0, 2, 4, 6], whole: 6, runs: [[2.4, 0.6], [6, 0.4], [3, 0.8]], lee: 1.1 },
  { a: 184, b: 234, of: { cols: 7, rows: 10, long: 18, flare: 0.5, air: 1.5 }, cut: [0, 3, 6], whole: 6, runs: [[6.5, 0.45], [3.6, 0.7]], lee: 1.1 },
];
interface Belt { c: V3; f: V3; l: V3; u: V3; a: number; b: number }
/** Where his belt runs: its middle, its ways, its half-lengths before and to the side. */
export function beltOf(s: Skeleton): Belt {
  const [hf, hl, hu] = s.hips;
  return { c: add(s.pelvis, mul(hu, B.waist * 0.78)), f: hf, l: hl, u: hu, a: B.waistDeep + 2.5, b: B.waistHalf + 2.7 };
}
const onBelt = (w: Belt, deg: number, more = 0, up = 0): V3 => at3(at3(w.c, w.f, Math.cos(deg * D) * (w.a + more), w.l, Math.sin(deg * D) * (w.b + more)), w.u, up);
/** What his coat is given at a moment. `cling`: how it goes with the thigh it lies on; `press`: how much of the wind what hangs before him feels at the least (running, it is pressed to his thighs); `sword`: it stays inside of the great sword at his hip or on his back, or on his side of where it stands. */
export function clothNow(s: Skeleton, wind: V3, floor = 0.7, knee = 5.4, cling = 0.6, press = 0, sword: 'hip' | 'back' | { guard: V3; point: V3; across: V3 } | null = null): Now[] {
  const w = beltOf(s), rods: Rod[] = [
    // (`knee`: the point of its plate stands five lengths out from the bone; as he runs less is asked, or his knees would part the coat and it would never hang before him)
    { a: s.hipL, b: s.kneeL, ra: B.legR[0] + 1.9, rb: B.legR[1] + knee }, { a: s.hipR, b: s.kneeR, ra: B.legR[0] + 1.9, rb: B.legR[1] + knee },
    { a: s.kneeL, b: s.ankleL, ra: B.legR[1] + knee, rb: B.legR[2] + 1.6 }, { a: s.kneeR, b: s.ankleR, ra: B.legR[1] + knee, rb: B.legR[2] + 1.6 },
    { a: add(s.hipL, mul(s.hips[2], 1.5)), b: add(s.hipR, mul(s.hips[2], 1.5)), ra: B.pelvisDeep + 1.6, rb: B.pelvisDeep + 1.6 },
    // (and what lies between his thighs: a flap before him does not slip through to his back)
    ...[0.4, 0.7, 1].map((k): Rod => ({ a: lerp3(s.hipL, s.kneeL, k), b: lerp3(s.hipR, s.kneeR, k), ra: 5.4 - 1.4 * k, rb: 5.4 - 1.4 * k })),
  ];
  const g = sword === 'back' ? onHisBack(s) : sword && sword !== 'hip' ? sword : { ...swordOf(s), point: s.point, across: s.across }, flat = norm(cross(g.point, g.across)), to = dot(sub(s.pelvis, g.guard), flat) >= 0 ? 1 : -1, wall = sword ? { at: g.guard, t: g.point, e: g.across, n: mul(flat, to), long: WF_SWORD.blade as number, wide: WF_SWORD.wide as number } : null;
  return FLAPS.map((f) => {
    const C = f.of.cols, deg = Array.from({ length: C }, (_, j) => f.a + ((f.b - f.a) * j) / (C - 1));
    return { top: deg.map((a) => onBelt(w, a, -0.3, -1.6)), out: deg.map((a) => norm(sub(onBelt(w, a, 1), onBelt(w, a)))), rods, wind: mul(wind, Math.max(f.lee, press)), floor, cling, ...(wall ? { wall } : {}) };
  });
}
export type Coat = readonly (readonly (readonly V3[])[])[];
export const hangCoat = (s: Skeleton, wind: V3 = [0, 0, 0]): Hung[] => clothNow(s, wind).map((n, i) => new Hung(FLAPS[i].of, n));

// --- WHAT A PICTURE OF HIM IS ASKED FOR AND GIVES ---------------------------------------------------------------------------------------------
export interface FirstAround {
  coat?: Coat;
  /** How bright his slit burns (1), and how bright his blade glows (1). */
  burn?: number;
  glow?: number;
  /** THE GREAT SWORD STANDS BY ITSELF, out of his hands: its guard, the way it points, the line across it. (What of it is under the floor is not seen, in his hands or out of them.) */
  stands?: { guard: V3; point: V3; across: V3 };
  /** His hands, the left and the right, open: 0 a fist, 1 quite limp. */
  limp?: readonly [number, number];
  /** His scarf's two ends, laid with him (only for the stills: the game hangs them itself). */
  ends?: readonly End[];
  /** IN TOWN the great sword is on his back and his hands are empty: his arms folded, or loose as he runs. */
  away?: 'folded' | 'loose';
  /** ANOTHER WEAPON than his great sword, or the great sword with another look (art/first/warrior_arms.ts); `empty`: it is out of his hands, thrown; `second`: one more, where it is held by his left. */
  arm?: ArmOf;
  empty?: boolean;
  second?: HeldAt;
  /** Laid with him before he is painted (the sweep of a blow). */
  with?: (f: Form, cam: Cam) => void;
}
/** Where a weapon is: the point of it his right hand holds, the way its head or its point is from there, and the way its edge looks. */
export interface HeldAt { at: V3; point: V3; across: V3 }
/** A weapon of his: laid into the form where it is; where it lies on his back in town; the ends of what strikes (from where his right hand holds it: along it, out toward its edge). */
export interface ArmOf { name: string; lay: (f: Form, h: HeldAt, glow: number, tag?: string) => void; back: (s: Skeleton) => HeldAt; root: readonly [number, number]; tip: readonly [number, number]; /** the point the force card follows (docs/art/ATTACK_STANDARD.md 4.4) */ strikes: readonly [number, number] }
/** A place of a weapon in his hands. */
export const onArm = (a: ArmOf, h: HeldAt, p: readonly [number, number]): V3 => at3(h.at, h.point, p[0], h.across, p[1]);
export const inHand = (s: Skeleton): HeldAt => ({ at: s.handR, point: s.point, across: s.across });
export interface FirstFrame { drawn: Painted; cam: Cam; /** where his scarf's two ends are fixed: on the picture, in his own lengths, and whether they lie before him */ knot: { at: readonly [number, number]; p: V3; over: boolean }; sword: { guard: V3; tip: V3 }; form: Form }

export function sideCam(side: WuSide): Cam { return camera(WU_SPIN[side].spin, WF_CANVAS.ax, WF_CANVAS.ay, WF_CANVAS.w, WF_CANVAS.h); }

/** What belongs together on him and shares one line (art/first_paint.ts, THE LINE): a shoulder with its lames, a hand with its cuff, a knee with its wing ... */
export function groupOf(name: string): string {
  const S = /[LR]\d?$/.test(name) ? (name.match(/([LR])\d?$/) as RegExpMatchArray)[1] : '', q = name.replace(/\d*[LR]?\d*$/, '');
  if (/^(skull|gap|brow|slit|muzzle|pivot)$/.test(q)) return 'helm';
  if (/^(wrap|knot|end)$/.test(q)) return 'scarf';
  if (/^(coat|flap)$/.test(q)) return 'coat';
  if (/^(belt|buckle|buckleglow|pouch|pouchlid|pouchstud|strap)$/.test(q)) return 'belt';
  if (/^(edge|edgeA|edgeB|groove|spine)$/.test(q)) return /2$/.test(name) ? 'blade2' : 'blade';
  if (/^(cross|block|grip|pommel)$/.test(q)) return 'hilt';
  if (/^lame\d/.test(name)) return `shoulder${S}`;
  if (/^(arm|brace)$/.test(q)) return `arm${S}`;
  if (/^(cuff|palm|finger|thumb)$/.test(q)) return `hand${S}`;
  if (/^(thigh|cuisse)$/.test(q)) return `thigh${S}`;
  if (/^(kneelame|wing|cop)$/.test(q)) return `knee${S}`;
  if (/^(heel|lame|toe)$/.test(q)) return `foot${S}`;
  return name;
}
/** HIM, at a pose, from one of his eight sides. */
export function paintFirst(s: Skeleton, side: WuSide, around: FirstAround = {}, rim: string | null = FRIEND_RIM): FirstFrame {
  const cam = sideCam(side), f = new Form(), eye = cam.eye;
  const [cf, cl, cu] = s.upper, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  const far = (p: V3): number => -0.9 * step(2, 10, dot(sub(add(s.pelvis, [0, 0, p[2] - s.pelvis[2]]), p), eye));

  // --- THE LEGS ----------------------------------------------------------------------------------------------------------------------------
  const [lH, lK, lA] = B.legR;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), out = mul(hl, left ? 1 : -1), dk = 0.3 * far(lerp3(knee, ankle, 0.5));
    const tf = sq(add(foot, mul(sq(sub(knee, lerp3(hip, ankle, 0.5)), td), 0.3)), td), ts = cross(td, tf), sf = sq(foot, sd), ss = cross(sd, sf);
    const os = dot(ts, out) >= 0 ? 1 : -1, oq = dot(ss, out) >= 0 ? 1 : -1;
    // mail behind and above, the plate of the thigh over it
    f.begin(`thigh${S}`, mail, dk + 0.5);
    f.loft([[0, lH + 0.6], [0.5, lH + 0.2], [1, lK + 0.2]].map(([t, r]) => ring(lerp3(hip, knee, t), tf, r, ts, r, 12)), { cap: [true, true] });
    f.begin(`cuisse${S}`, legsteel, dk);
    const cu1 = (t: number, r: number, k = 1): V3[] => [-116, -80, -44, -16, 0, 16, 44, 80, 116].map((a) => at3(lerp3(hip, knee, t), tf, Math.cos(a * D) * r + (a === 0 ? 1.1 * k : 0), ts, Math.sin(a * D) * r));
    f.loft([cu1(0.14, lH + 1.3), cu1(0.4, lH + 1.5), cu1(0.7, lK + 1.7), cu1(0.8, lK + 1.6), cu1(0.83, lK + 2.3), cu1(0.88, lK + 2.3), cu1(0.88, lK + 1.2)], { open: true });
    // the shin: a ridge down its front, the calf swelling behind, flared where it ends
    f.begin(`greave${S}`, legsteel, dk);
    const gr = (t: number, front: number, back: number, w: number): V3[] => [0, 14, 40, 70, 100, 130, 156, 180, 204, 230, 260, 290, 320, 346].map((a) => at3(lerp3(knee, ankle, t), sf, Math.cos(a * D) * (Math.cos(a * D) > 0 ? front : back) + (a === 0 ? 1.3 : 0), ss, Math.sin(a * D) * w));
    f.loft([gr(0.1, lK + 0.9, lK - 0.2, lK + 0.5), gr(0.3, lK + 1.1, lK + 0.9, lK + 0.8), gr(0.52, lK + 0.4, lK + 0.7, lK + 0.2), gr(0.78, lA + 0.7, lA + 0.4, lA + 0.5), gr(0.93, lA + 1.0, lA + 0.7, lA + 0.9), gr(1.0, lA + 1.7, lA + 1.0, lA + 1.5)], { cap: [true, true] });
    f.line(`greave${S}`, [0.24, 0.4, 0.6, 0.86].map((t, i) => at3(lerp3(knee, ankle, t), sf, [lK + 2.2, lK + 1.9, lK + 1.2, lA + 2.0][i])), { add: 1 }, 2);
    f.line(`cuisse${S}`, [0.3, 0.55, 0.78].map((t, i) => at3(lerp3(hip, knee, t), tf, [lH + 2.4, lH + 2.3, lK + 2.7][i])), { add: 1 }, 2.4);
    // the knee: a cop drawn to a point, a wing on its outer side, a lame under it
    const kd = norm(add(td, sd)), kk = sq(norm(add(tf, sf)), kd), ks = cross(kd, kk);
    f.begin(`kneelame${S}`, legsteel, dk - 0.3);
    f.loft([-0.2, 1].map((i) => [-100, -62, -28, 0, 28, 62, 100].map((a) => at3(at3(knee, kd, 2.4 + i * 2.6), kk, Math.cos(a * D) * (lK + 1.8 - 0.4 * i), ks, Math.sin(a * D) * (lK + 1.5 - 0.4 * i)))), { open: true });
    f.begin(`wing${S}`, legsteel, dk);
    const wx = mul(ks, dot(ks, out) >= 0 ? 1 : -1), wing = at3(knee, wx, lK + 2.2, kk, -1.4);
    f.flat([at3(wing, kd, -3.6, kk, 1.2), at3(wing, kd, -1.9, kk, -2.6, wx, 0.9), at3(wing, kd, 0, kk, -1.6, wx, 1), at3(wing, kd, 1.9, kk, -2.6, wx, 0.9), at3(wing, kd, 3.6, kk, 1.2), at3(wing, kd, 0, kk, 2.6)]);
    f.begin(`cop${S}`, legsteel, dk);
    f.loft([[-5.0, 0.76], [-4.6, 0.92], [-3.4, 0.95], [-0.4, 1.1], [2.6, 0.94], [3.9, 0.92], [4.3, 0.76]].map(([y, r]) => [-108, -72, -38, -12, 0, 12, 38, 72, 108].map((a) => at3(at3(knee, kd, y), kk, Math.cos(a * D) * (lK + 2.5) * r + (a === 0 ? 1.7 * r : 0), ks, Math.sin(a * D) * (lK + 2.1) * r))), { open: true });
    // the shoe: heel, instep in three lames, a long point; flat on the floor
    const fu0 = sq([0, 0, 1], foot, [0, 0, 1]), fs = cross(fu0, foot), L = len(sub(toe, heel)), sole = add(heel, mul(fu0, -clamp(heel[2], 0, 1)));
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.92, 0.45], [-0.55, 0.86], [0, 1.04], [0.55, 0.86], [0.92, 0.45], [1, 0]].map(([l, z]) => { const p = at3(sole, foot, x, fs, l * w, fu0, z * hi); return p[2] < 0.02 ? [p[0], p[1], 0.02] as V3 : p; });
    f.begin(`heel${S}`, legsteel, dk - 0.2);
    f.loft([row(-2.4, 1.8, 3.4), row(-1.2, 2.9, 5.4), row(L * 0.34, 3.2, 6.4), row(L * 0.5, 3.4, 5.2)], { cap: [true, true] });
    f.begin(`lame${S}`, legsteel, dk);
    f.loft([row(L * 0.44, 3.7, 5.7), row(L * 0.66, 3.9, 4.6), row(L * 0.72, 3.7, 3.9)], { cap: [true, true] });
    f.begin(`toe${S}`, legsteel, dk);
    f.loft([row(L * 0.68, 4.0, 4.4), row(L * 0.94, 3.6, 3.5), row(L + 1.6, 2.2, 2.4), row(L + 4.0, 0.5, 1.0)], { cap: [true, true] });
    void os; void oq;
  }

  // --- THE TRUNK: mail at his hips, the coat over a barrel of a chest ---------------------------------------------------------------------------
  const w = beltOf(s), hipMid = lerp3(s.hipL, s.hipR, 0.5);
  // (never as dark as a hole: between the coat's tails one sees that it is mail)
  f.begin('hauberk', { ...mail, least: 1, under: 0.3 }, 0.9);
  f.loft([ring(at3(w.c, hu, -1), hf, w.a - 1.4, hl, w.b - 1.4, 18), ring(hipMid, hf, B.pelvisDeep + 1.5, hl, B.pelvisHalf + 2, 18), ring(at3(hipMid, hu, -5), hf, B.pelvisDeep + 1.2, hl, B.pelvisHalf + 2, 18)], { cap: [false, true] });
  const breast = add(s.ribs, mul(s.chest[2], B.chest * 0.42)), gut = lerp3(s.waist, s.ribs, 0.5);
  {
    // (folds that run from under the great shoulder down to the belt, deeper the nearer the belt)
    const F = (k: number) => (a: number): number => 1 + k * (bump(a, 24, 22) - 0.7 * bump(a, 58, 16) + bump(a, 92, 22) - 0.6 * bump(a, -8, 14) + 0.9 * bump(a, 318, 24) - 0.6 * bump(a, 288, 16) + bump(a, 258, 20) - 0.6 * bump(a, 128, 16) + bump(a, 160, 22) + 0.8 * bump(a, 208, 22) - 0.5 * bump(a, 184, 14));
    const N = 36;
    if (around.away) strap(f, [
      { c: at3(s.neck, cu, -0.4), x: cf, a: B.ribDeep * 0.74, y: cl, b: B.shoulderHalf * 0.7, s: 2.2 }, { c: at3(breast, s.chest[2], 2.6), x: s.chest[0], a: B.ribDeep + 2.6, y: s.chest[1], b: B.ribHalf + 2.9, s: 2.3 },
      { c: at3(breast, s.chest[2], -1.4), x: s.chest[0], a: B.ribDeep + 3.0, y: s.chest[1], b: B.ribHalf + 2.7, s: 2.2 }, { c: gut, x: s.belly[0], a: B.waistDeep + 3.4, y: s.belly[1], b: B.waistHalf + 3.2, s: 2 },
      { c: at3(w.c, hu, 1.2), x: hf, a: w.a + 0.4, y: hl, b: w.b + 0.4, s: 2 },
    ]);
    f.begin('coat', red);
    f.loft([
      ring(at3(s.neck, cu, 0.4), cf, 4.2, cl, 5.6, N),
      ring(at3(s.neck, cu, -1.6), cf, B.ribDeep * 0.92, cl, B.shoulderHalf * 0.82, N, { square: 2.3 }),
      ring(at3(breast, s.chest[2], 2.6), s.chest[0], B.ribDeep + 2.3, s.chest[1], B.ribHalf + 2.6, N, { square: 2.3, f: F(0.02) }),
      ring(at3(breast, s.chest[2], -1.4), s.chest[0], B.ribDeep + 2.7, s.chest[1], B.ribHalf + 2.4, N, { square: 2.2, f: F(0.035) }),
      ring(gut, s.belly[0], B.waistDeep + 3.0, s.belly[1], B.waistHalf + 2.8, N, { f: F(0.075) }),
      ring(at3(w.c, hu, 1.2), hf, w.a - 0.2, hl, w.b - 0.2, N, { f: F(0.1) }),
    ], { cap: [true, false] });
  }
  // --- the flaps
  const coat = around.coat ?? hangCoat(s).map((h) => h.rows());
  coat.forEach((rows, n) => {
    const { of, cut, whole, runs } = FLAPS[n], R = of.rows;
    f.begin(`flap${n}`, red);
    f.loft(rows.slice(0, whole + 1), { open: true, back: lining });
    // (from there down it hangs in strips, each narrowing to a point of its own)
    runs.forEach(([run, lean], i) => {
      const [c0, c1] = [cut[i], cut[i + 1]], at = (r: number, c: number): V3 => { const j = Math.floor(c), u = c - j; return u < 1e-6 ? rows[r][j] : lerp3(rows[r][j], rows[r][j + 1], u); };
      const mid = c0 + (c1 - c0) * lean, W = 4, strip = (r: number): V3[] => { const k = (r - whole) / (R - 1 - whole + run / (of.long / (R - 1))), a = c0 + (mid - c0) * k ** 2.4, b = c1 + (mid - c1) * k ** 2.4; return Array.from({ length: W + 1 }, (_, q) => at(r, a + ((b - a) * q) / W)); };
      const s0 = Array.from({ length: R - whole }, (_, q) => strip(whole + q)), foot = s0[s0.length - 1], d = norm(sub(at(R - 1, mid), at(R - 2, mid)), [0, 0, -1]), tip = add(at(R - 1, mid), mul(d, run)), low: V3 = tip[2] < 0.7 ? [tip[0], tip[1], 0.7] : tip;
      f.loft([...s0, foot.map(() => low)], { open: true, back: lining });
    });
  });
  // --- the belt, broad, its buckle; its end hanging; a pouch behind his left hip
  f.begin('belt', plum, 0.2);
  f.loft([[2.1, 0.1], [1.7, 1.0], [-1.7, 1.0], [-2.1, 0.1]].map(([z, o]) => ring(at3(w.c, hu, z), hf, w.a + o, hl, w.b + o, 32)), { ringed: true });
  {
    const a = 16, c = onBelt(w, a, 1.3), o = norm(sub(onBelt(w, a, 2), onBelt(w, a))), r = norm(cross(hu, o));
    f.begin('buckle', iron, 0.6);
    f.loft([ring(c, r, 3.5, hu, 3.2, 8, { turn: 22.5 }), ring(add(c, mul(o, 1)), r, 3.3, hu, 3, 8, { turn: 22.5 }), ring(add(c, mul(o, 1)), r, 1.9, hu, 1.7, 8, { turn: 22.5 }), ring(add(c, mul(o, 0.4)), r, 1.8, hu, 1.6, 8, { turn: 22.5 })], { hard: true });
    f.begin('buckleglow', burning);
    f.loft([ring(add(c, mul(o, 0.7)), r, 1.9, hu, 1.7, 8, { turn: 22.5 }), ring(add(c, mul(o, 0.9)), r, 0.1, hu, 0.1, 8, { turn: 22.5 })], { u: [0.55, 0.9] });
    const p = onBelt(w, 134, 2.2, -2.6), po = norm(sub(onBelt(w, 134, 2), onBelt(w, 134))), pr = norm(cross(hu, po));
    // (a square little bag of brown hide with a lid over its upper half and an iron stud that holds it)
    f.begin('pouch', hide, -0.6);
    f.loft([[2.6, 1.6, 2.7], [1.4, 2.0, 3.0], [-2.2, 2.2, 3.2], [-3.6, 1.6, 2.6]].map(([z, x, y]) => ring(at3(p, hu, z), pr, y, po, x, 12, { square: 4 })), { cap: [true, true] });
    f.begin('pouchlid', hide, 0.7);
    f.loft([[3.0, 1.2], [1.8, 2.6], [-0.2, 2.9], [-0.9, 2.5]].map(([z, x], i) => [-1, -0.6, 0, 0.6, 1].map((y) => at3(at3(p, hu, z - (i > 1 ? 0.9 * (1 - y * y) : 0)), pr, y * 3.4, po, x * (1 - 0.12 * y * y)))), { open: true });
    f.begin('pouchstud', iron, 1);
    f.ball(at3(at3(p, hu, -1.0), po, 3.0), mul(pr, 0.95), mul(po, 0.7), mul(hu, 0.95), 4, 6);
  }

  // --- THE ARMS ------------------------------------------------------------------------------------------------------------------------------
  const [aS, aE, aW] = B.armR, arm = around.arm, slung = arm && around.away ? arm.back(s) : null, lying = slung ? { guard: slung.at, tip: onArm(arm!, slung, arm!.tip), point: slung.point, across: slung.across } : around.away ? onHisBack(s) : around.stands ? { ...around.stands, tip: at3(around.stands.guard, around.stands.point, WF_SWORD.blade) } : null, held = lying ? { ...s, point: lying.point, across: lying.across } : s, sw = lying ? { guard: lying.guard, tip: lying.tip } : swordOf(s);
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR, out = mul(cl, left ? 1 : -1);
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf), dk = far(el);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uo = sq(add(out, mul(bend, 0.4)), ud), us = cross(ud, uo);
    f.begin(`arm${S}`, mail, dk);
    f.loft([[0, aS + 0.4], [0.5, aS + 0.2], [1, aE + 0.2]].map(([t, r]) => ring(lerp3(sh, el, t), uo, r, us, r, 12)), { cap: [true, true] });
    f.begin(`brace${S}`, steel, dk);
    f.loft([ring(lerp3(sh, el, 0.42), uo, aS + 1.1, us, aS + 0.9, 14), ring(lerp3(sh, el, 0.8), uo, aE + 1.0, us, aE + 0.8, 14)], { cap: [true, true] });
    // the forearm: a ridge along its outer side, swelling, drawn in at the wrist
    const vo = sq(add(mul(sq(bend, fd), 0.8), mul(sq(out, fd), 0.6)), fd), vs = cross(fd, vo);
    const fore = (t: number, r: number, k = 0): V3[] => ring(lerp3(el, hand, t), vo, r, vs, r * 0.94, 16, { f: (a) => 1 + (0.1 + k) * bump(a, 0, 28) });
    f.begin(`fore${S}`, steel, dk);
    f.loft([fore(0.1, aE + 0.7), fore(0.3, aE + 1.3), fore(0.52, aE + 0.9), fore(0.7, aW + 1.1), fore(0.73, aW + 1.9), fore(0.77, aW + 1.9)], { cap: [true, true] });
    f.line(`fore${S}`, [0.2, 0.45, 0.68].map((t, i) => at3(lerp3(el, hand, t), vo, [aE + 1.4, aE + 1.4, aW + 1.4][i])), { add: 1 }, 2);
    // the elbow: a cop with a fluted wing
    const ex = sq(bend, norm(sub(fd, mul(ud, -1)), fd)), ed = norm(add(ud, fd), ud), es = cross(ed, ex);
    f.begin(`elbow${S}`, steel, dk - 0.3);
    f.loft([[-3.6, 0.4], [-2.2, 0.86], [0, 1], [2.2, 0.86], [3.6, 0.4]].map(([y, r]) => [-104, -68, -34, 0, 34, 68, 104].map((a) => at3(at3(el, ed, y), ex, Math.cos(a * D) * (aE + 2.0) * r + (a === 0 ? 1.1 * r : 0), es, Math.sin(a * D) * (aE + 1.4) * r))), { open: true });
    // (empty, a fist is closed round nothing, upright; of folded arms each hand holds the other arm)
    const other = norm(sub(left ? s.shoulderR : s.shoulderL, left ? s.elbowR : s.elbowL)), limp = around.limp?.[left ? 0 : 1] ?? 0, grip = !around.away && limp <= 0 ? s.point : around.away === 'folded' ? other : sq(cu, fd);
    hands(f, { left, hand, fd, el, out, dk, grip, trunk: breast, aW, fore, limp });
    pauldron(f, { left, eye, sh, out, cu, cf, ud, dk: far(sh) * 1.7 });
  }
  if (!arm) { if (!around.empty) sword(f, held, sw, around.glow ?? 1); }
  else {
    if (!around.empty) arm.lay(f, slung ?? (around.stands ? { at: add(around.stands.guard, mul(around.stands.point, -WF_SWORD.guard)), point: around.stands.point, across: around.stands.across } : inHand(s)), around.glow ?? 1);
    if (around.second) arm.lay(f, around.second, around.glow ?? 1, '2');
  }

  // --- THE SCARF wound round his neck, thick; its knot behind his left shoulder ------------------------------------------------------------------
  const nk = at3(s.neck, cu, 0.6, cf, 0.8);
  f.begin('wrap', wine, -0.35);
  {
    const roll = (z: number, rf: number, rl: number, r: number, tip: number, off: number): V3[][] => Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * 360, c0 = Math.cos(a * D), s0 = Math.sin(a * D), out0 = norm(at3([0, 0, 0], cf, c0, cl, s0));
      const c = at3(at3(nk, cu, z - tip * c0 + 0.6 * Math.sin((a * 2 + off) * D)), cf, c0 * rf, cl, s0 * rl), k = r * (1 + 0.16 * Math.sin((a * 3 + off) * D));
      return ring(c, out0, k, cu, k * 0.86, 8);
    });
    f.loft(roll(-2.0, 7.4, 8.6, 2.9, 2.0, 30), {});
    f.begin('wrap2', wine, -0.1);
    f.loft(roll(1.8, 5.8, 6.8, 2.8, 1.2, 160), {});
  }
  const knot = at3(s.neck, cf, -6.6, cl, 3.4, cu, 0.4);
  f.begin('knot', wine, 0.2);
  f.ball(knot, mul(cf, 2.6), mul(cl, 3.0), mul(cu, 2.7), 6, 10);

  // --- THE HELM --------------------------------------------------------------------------------------------------------------------------------
  helm(f, s, eye, around.burn ?? 1);

  around.ends?.forEach((e, i) => {
    f.begin(`end${i}`, wine, i ? -0.5 : 0);
    for (const { q, half } of e.pieces(eye)) f.flat(q[1] === q[2] ? [q[0], q[1], q[3]] : q, half);
  });
  void ff; void fl; void fu;
  around.with?.(f, cam);
  const heart = at3(s.neck, cu, -4);
  const drawn = paint(f, cam, { rim, group: groupOf, form: { c: lerp3(s.pelvis, s.neck, 0.55), r: 44, k: 0.28 }, depth: { c: s.pelvis, r: 16, k: 0.25 } });
  void heart;
  const kp = cam.at(knot);
  return { drawn, cam, knot: { at: kp, p: knot, over: cam.near(knot) > cam.near(s.neck) }, sword: sw, form: f };
}

/** His scarf as it blows while he stands so, after `secs` of it. */
export function blownEnds(s: Skeleton, secs: number, wind: V3 = [-84, 14, 34]): End[] {
  const [cf, cl, cu] = s.upper, knot = at3(s.neck, cf, -6.6, cl, 3.4, cu, 0.4), trunk = { a: s.pelvis, b: s.neck, r: 8.5 };
  const ends = ENDS.map((e) => new End(e, knot, norm([-1, 0.2, 0])));
  for (let i = 0; i < secs * 120; i++) ends.forEach((e, n) => e.step(add(knot, mul(cu, n ? -0.8 : 0.6)), wind, trunk, 1 / 120));
  return ends;
}
/** THE GREAT SWORD ON HIS BACK, in town (art/carried.ts, as the game has it: “Nothing about town needed to change.”): the hilt up over his right shoulder, the blade down across his
 *  back to beside his left calf. It is fixed to his chest. */
export function onHisBack(s: Skeleton): { guard: V3; tip: V3; point: V3; across: V3 } {
  const lean = 23 * D, [x, y, z] = s.chest, at = at3(at3(s.neck, x, -(B.ribDeep + 4.8), y, -B.shoulderHalf * 0.42), z, 3.2), point = norm(at3([0, 0, 0], y, Math.sin(lean), z, -Math.cos(lean))), across = norm(at3([0, 0, 0], y, Math.cos(lean), z, Math.sin(lean)));
  const guard = add(at, mul(point, WF_SWORD.guard));
  return { guard, tip: add(guard, mul(point, WF_SWORD.blade)), point, across };
}
/** The strap it hangs from: over his right shoulder, across his chest to his left hip, and up across his back. */
interface Row { c: V3; x: V3; a: number; y: V3; b: number; s: number }
function strap(f: Form, rows: readonly Row[]): void {
  const on = (v: number, deg: number): V3 => {
    const i = Math.min(rows.length - 2, Math.floor(v)), u = v - i, P = (r: Row): V3 => { const co = Math.cos(deg * D), si = Math.sin(deg * D), k = Math.pow(Math.abs(co) ** r.s + Math.abs(si) ** r.s, -1 / r.s); return at3(r.c, r.x, co * k * r.a, r.y, si * k * r.b); };
    return lerp3(P(rows[i]), P(rows[i + 1]), u);
  };
  f.begin('strap', glove, 0.1);
  const N = 14, V = rows.length - 1;
  for (const [from, to] of [[-58, 74], [-122, -254]] as const) {
    const line = Array.from({ length: N + 1 }, (_, i) => on((i / N) * V, from + ((to - from) * i) / N)), mid = rows[2].c;
    f.loft(line.map((p, i) => { const t = norm(sub(line[Math.min(N, i + 1)], line[Math.max(0, i - 1)])), o = norm(sub(p, mid)), w = norm(cross(t, o)); return [at3(p, w, 1.5, o, -0.2), at3(p, w, 0.8, o, 0.7), at3(p, w, -0.8, o, 0.7), at3(p, w, -1.5, o, -0.2)]; }), { open: true });
  }
}
/** The sword's guard and point. */
export function swordOf(s: Skeleton): { guard: V3; tip: V3 } {
  const g = add(s.handR, mul(s.point, WF_SWORD.guard));
  return { guard: g, tip: add(g, mul(s.point, WF_SWORD.blade)) };
}

// --- A FIST ROUND A HILT: the back of the hand, four fingers bent round it, the thumb over them; a cuff of brown leather flared over the wrist
interface HandAt { left: boolean; hand: V3; fd: V3; el: V3; out: V3; dk: number; grip: V3; trunk: V3; aW: number; fore: (t: number, r: number, k?: number) => V3[]; limp: number }
function hands(f: Form, h: HandAt): void {
  const S = h.left ? 'L' : 'R', g = h.grip, r = sq(h.fd, g), o0 = norm(cross(g, r)), o = dot(o0, sub(h.hand, h.trunk)) >= 0 ? o0 : mul(o0, -1);
  const flat = norm([h.fd[0], h.fd[1], 0], h.out);
  f.begin(`cuff${S}`, glove, h.dk + 0.3);
  f.loft([h.fore(0.74, h.aW + 1.2), h.fore(0.84, h.aW + 0.8), h.fore(0.96, h.aW + 0.3)], { cap: [true, true] });
  f.begin(`palm${S}`, glove, h.dk);
  const slab = (x: number, up: number, lo: number, wd: number): V3[] => [[1, up], [0.55, up + 0.5], [-0.55, up + 0.5], [-1, up], [-1, lo], [1, lo]].map(([y, z]) => at3(h.hand, r, x, g, y * wd, o, z));
  f.loft([slab(-4.4, 0.9, -1.4, 2.2), slab(-2.4, 1.9, -1.4, 3.1), slab(0.2, 2.4, 0, 3.5), slab(2.0, 2.3, 0.4, 3.5)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * 2.05, k = i === 0 || i === 3 ? 0.94 : 1.04;
    f.begin(`finger${S}${i}`, finger, h.dk + (i % 2 ? -0.3 : 0.3));
    const bent = [at3(h.hand, r, 1.2, g, y, o, 2.2), at3(h.hand, r, 3.5 * k, g, y, o, 1.3), at3(h.hand, r, 3.3 * k, g, y, o, -1.6), at3(h.hand, r, 0.9, g, y, o, -2.9), at3(h.hand, r, -1.2, g, y, o, -2.0)];
    // (limp, they hang out before the palm, a little bent; where the floor is, they lie along it)
    const row = h.limp > 0 ? bent.map((p, j) => {
      const d = [1.2, 3.6, 5.6, 7.2, 8.2 * k][j], room = r[2] < -0.12 ? Math.max(0.8, (h.hand[2] - 1.6) / -r[2]) : 99, a = Math.min(d, room), q = at3(at3(h.hand, r, a, flat, d - a), g, y * (1 + 0.05 * j), o, [1.8, 1.4, 0.4, -1.0, -2.4][j] * (d > room ? 0.2 : 1));
      return lerp3(p, [q[0], q[1], Math.max(1.2, q[2])], h.limp);
    }) : bent;
    f.tube(row, [1.0, 1.15, 1.1, 1.0, 0.8], o, 7);
    // (each finger dark along the side it lies against the next with; its knuckle light)
    if (i < 3) f.line(`finger${S}${i}`, row.slice(0, 4).map((p, j) => at3(p, g, 0.98, r, j === 1 || j === 2 ? 0.8 : 0.2, o, j === 0 ? 0.9 : j > 2 ? -0.7 : 0.3)), { add: -1 }, 1.4);
  }
  f.begin(`thumb${S}`, glove, h.dk + 0.4);
  f.tube([at3(h.hand, r, -3.0, g, 2.2, o, -0.4), at3(h.hand, r, -1.4, g, 3.6, o, -2.2), at3(h.hand, r, 1.4, g, 3.2, o, -3.0)], [1.4, 1.2, 0.9], o, 7);
}

// --- A SHOULDER, the left one great, the right one smaller: five lames bent over it from front to back, one over the other from his neck down to the arm,
// each with a lip that catches the light, and one ridge down the middle of them all, so that the shoulder has a lit side and a dark one whoever looks
interface ShoulderAt { left: boolean; eye: V3; sh: V3; out: V3; cu: V3; cf: V3; ud: V3; dk: number }
function pauldron(f: Form, h: ShoulderAt): void {
  const S = h.left ? 'L' : 'R', k = h.left ? 1 : 0.9;
  const x = sq(h.cf, sq(h.out, h.cu)), up = sq(h.cu, x), out = sq(h.out, up), c = at3(h.sh, h.out, 0.8 * k, h.cu, -3.2 * k, x, h.left ? 0.3 : 0);
  // (a place on it: `deg` over it, from his neck (-50) over the top (0) and out (90) down the arm; `t` from its back edge (-1) to its front one (1))
  const on = (deg: number, t: number, r: number): V3 => {
    const w = at3([0, 0, 0], up, Math.cos(deg * D), out, Math.sin(deg * D)), low = clamp((deg - 40) / 80), bow = Math.pow(1 - Math.pow(Math.abs(t) * 0.955, 2.5), 1 / 2.5);
    const R0 = (9.0 + 0.9 * Math.sin(clamp((deg + 50) / 130) * Math.PI)) * r * k;
    return at3(at3(at3(c, h.ud, 3.6 * k * low), w, R0 * bow + (1 - Math.min(1, Math.abs(t) / 0.5)) * 1.7 * k), x, t * 9.8 * k * (1 - 0.1 * low));
  };
  const T = [-1, -0.88, -0.72, -0.54, -0.36, -0.18, 0, 0.18, 0.36, 0.54, 0.72, 0.88, 1];
  // (every lower edge runs down to a point on the ridge, as a gothic plate's does)
  const point = (t: number): number => 1 - Math.min(1, Math.abs(t) * 1.15);
  const row = (deg: number, r: number, k2: number): V3[] => T.map((t) => on(deg + 11 * k2 * point(t), t, r));
  const lame = (n: number, a: number, b: number, r: number, lip: number, shift: number): void => {
    f.begin(`lame${n}${S}`, lamed, h.dk + shift);
    f.loft([row(a, r - 0.02, 0), row((a + b) / 2, r + 0.02, 0.5), row(b - 5, r + 0.01, 1), row(b - 1.5, r + lip, 1), row(b + 1.5, r + lip, 1), row(b + 1.5, r - 0.06, 1)], { open: true });
  };
  // (the right one, smaller, has one less, so that each stays a plate one can see)
  if (h.left) { lame(4, 60, 84, 0.84, 0.09, -0.1); lame(3, 32, 62, 0.93, 0.09, 0.2); lame(2, 0, 34, 1.01, 0.1, 0.05); lame(1, -52, 2, 1.0, 0.13, -0.35); }
  else { lame(3, 42, 82, 0.86, 0.1, -0.05); lame(2, 2, 44, 0.96, 0.12, 0.2); lame(1, -52, 4, 1.0, 0.14, -0.3); }
  // (each lip a line of light, and under it the next plate dark: laid by hand, so that it is there whichever way the shoulder is turned)
  const LIPS: readonly (readonly [number, number, number, number, number])[] = h.left ? [[1, 2, 1.0, 0.13, 1.03], [2, 34, 1.01, 0.1, 0.95], [3, 62, 0.93, 0.09, 0.86], [4, 84, 0.84, 0.09, 0]] : [[1, 4, 1.0, 0.14, 0.98], [2, 44, 0.96, 0.12, 0.88], [3, 82, 0.86, 0.1, 0]];
  for (const [n, b, r0, lip, r1] of LIPS) {
    // (only where the plate looks at the eye: at its far edge the two would lie in one dot)
    const seen = T.filter((t) => { const deg = b + 11 * point(t), n0 = norm(at3([0, 0, 0], at3([0, 0, 0], up, Math.cos(deg * D), out, Math.sin(deg * D)), 1, x, t * 1.1)); return dot(n0, h.eye) > 0.34; });
    if (seen.length < 3) continue;
    f.line(`lame${n}${S}`, seen.map((t) => on(b + 0.6 + 11 * point(t), t, r0 + lip)), { add: 1 }, 1.6);
    if (!r1) continue;
    f.line(`lame${n + 1}${S}`, seen.map((t) => on(b + 6.5 + 11 * point(t), t, r1)), { add: -2, least: 1 }, 1.8);
  }
  if (h.left) for (const [n, deg, t, r] of [[3, 50, -0.34, 0.98], [2, 14, 0.42, 1.04]] as const) {
    f.line(`lame${n}${S}`, [on(deg - 5, t - 0.1, r), on(deg - 7, t + 0.02, r), on(deg - 4, t + 0.14, r)], { add: -1 }, 2.4);
    f.line(`lame${n}${S}`, [on(deg + 3, t - 0.04, r), on(deg + 3, t + 0.1, r)], { add: 1 }, 2.4);
  }
  if (h.left) for (const t of [-0.72, 0.72]) for (const [n, deg, r] of [[2, 27, 1.05], [3, 58, 1.01], [4, 80, 0.94]] as const) f.dot(`lame${n}${S}`, on(deg, t, r), { add: -1 }, 2.4);
}

// --- THE GREAT SWORD: a slab with a groove down it, one edge bright; nicks in both; a plain cross, a long grip, a heavy pommel
function sword(f: Form, s: { point: V3; across: V3 }, sw: { guard: V3; tip: V3 }, glow: number): void {
  const [blade, groove] = lit(glow);
  const t = s.point, e = s.across, n = norm(cross(t, e)), g = sw.guard, L = WF_SWORD.blade, W = WF_SWORD.wide;
  // (driven into the floor, it is seen as far as the floor)
  const seen = sw.tip[2] < -0.5 && t[2] < 0 ? Math.max(1, -g[2] / t[2]) : L, upTo = (d: readonly number[]): number[] => (seen < L ? [...d.filter((x) => x < seen - 0.4), seen] : [...d]);
  const P = (d: number, y: number, z: number): V3 => at3(g, t, d, e, y, n, z);
  const wide = (d: number): number => (d > L - 8.5 ? W * 0.8 * Math.max(0.02, (L - d) / 8.5) ** 0.8 : W * (1 - 0.2 * (d / L)));
  const nick = (d: number, side: number): number => (side > 0 ? 1.5 * tooth(d, 15.5) + 1.1 * tooth(d, 34) : 1.2 * tooth(d, 23) + 1.5 * tooth(d, 40.5));
  const at = [0, 5, 10, 14, 15.5, 17, 21.6, 23, 24.4, 30, 32.8, 34, 35.2, 39, 40.5, 42, L - 8.5, L - 5, L - 2, L];
  const edgeAt = (d: number, side: 1 | -1): number => side * (wide(d) - nick(d, side));
  for (const side of [1, -1] as const) for (const fc of [1, -1] as const) {
    f.begin(side > 0 ? 'edgeA' : 'edgeB', blade);
    f.loft(upTo(at).map((d) => { const w = wide(d), r = Math.min(1, (L - d) / 9); return [P(d, edgeAt(d, side), 0), P(d, side * w * 0.36, fc * 1.35 * r)]; }), { open: true, hard: true });
  }
  f.begin('groove', groove);
  const G = Math.min(L * 0.72, seen - 0.5);
  for (const fc of [1, -1] as const) {
    f.loft([0, G * 0.5, G, G + 2.5].map((d, i) => { const w = wide(d) * (i === 3 ? 0.02 : 0.36); return [P(d, w, fc * 1.35), P(d, 0, fc * (i === 3 ? 1.35 : 0.7)), P(d, -w, fc * 1.35)]; }), { open: true, hard: true });
    f.begin('spine', blade, 0.2);
    if (seen > G + 1) f.loft(upTo([G + 0.5, L - 9, L - 4, L]).map((d) => { const w = wide(d) * 0.36, r = Math.min(1, (L - d) / 9); return [P(d, w, fc * 1.36 * r), P(d, -w, fc * 1.36 * r)]; }), { open: true, hard: true });
    f.begin('groove', groove);
  }
  // the cross: its ends drawn a little toward the point and broadened
  f.begin('cross', iron);
  const bar = (y: number, r: number, fwd: number): V3[] => ring(at3(g, e, y, t, fwd - 1.2), t, r, n, r, 6);
  f.loft([bar(-10.6, 1.9, 1.7), bar(-9.6, 2.0, 1.5), bar(-7.6, 1.2, 0.9), bar(-2.4, 1.4, 0), bar(2.4, 1.4, 0), bar(7.6, 1.2, 0.9), bar(9.6, 2.0, 1.5), bar(10.6, 1.9, 1.7)], { cap: [true, true], hard: true });
  f.begin('block', iron, 0.4);
  f.loft([ring(at3(g, t, 0.9), e, 3.2, n, 2.0, 8), ring(at3(g, t, -2.8), e, 2.6, n, 1.9, 8)], { cap: [true, true], hard: true });
  // the grip, bound in leather
  const end = WF_SWORD.guard + WF_SWORD.grip;
  f.begin('grip', { ...glove, shade: (d) => clothShade(d) + (Math.floor(d.u * 7) % 2 ? -0.6 : 0.2) }, -0.2);
  f.tube([at3(g, t, -2), at3(g, t, -end * 0.55), at3(g, t, -end)], [1.5, 1.7, 1.45], e, 8);
  f.begin('pommel', iron, 0.3);
  f.loft([ring(at3(g, t, -end + 0.4), e, 1.6, n, 1.6, 8), ring(at3(g, t, -end - 0.6), e, 2.7, n, 2.4, 8), ring(at3(g, t, -end - 2.6), e, 2.9, n, 2.6, 8), ring(at3(g, t, -end - 3.9), e, 1.5, n, 1.4, 8)], { cap: [true, true], hard: true });
}
const tooth = (d: number, at: number): number => (Math.abs(d - at) < 0.2 ? 1 : 0);

// --- THE HOUNDSKULL: a skull drawn up to a point behind the crown, a ridge over it; the visor a muzzle out to a point, the way his face looks and a
// little down; between the brow and the muzzle, right round from temple to temple, a dark gap, and in it his eyes burn
function helm(f: Form, s: Skeleton, eye: V3, burn: number): void {
  const [x, y, z] = s.face, c = s.head, [rx, ry, rz] = B.headR;
  const at = (a: number, l: number, u: number): V3 => at3(c, x, a, y, l, z, u);
  // mail hung from its rim over his neck
  f.begin('aventail', mail);
  f.loft([ring(at(-0.6, 0, -rz * 0.62), x, rx * 1.02, y, ry * 1.24, 16), ring(at3(s.neck, s.upper[2], 0.4, s.upper[0], 0.4), s.upper[0], 6.4, s.upper[1], 7.4, 16)]);
  // the skull
  f.begin('skull', steel, -0.1);
  const N = 28, ridge = (k: number) => (a: number): number => 1 + k * (bump(a, 0, 16) + bump(a, 180, 20));
  f.loft([
    ring(at(-0.9, 0, -rz * 0.98), x, rx * 1.04, y, ry * 1.34, N),
    ring(at(-0.7, 0, -rz * 0.8), x, rx * 1.02, y, ry * 1.26, N),
    ring(at(-0.4, 0, -rz * 0.2), x, rx * 1.1, y, ry * 1.32, N, { f: ridge(0.02) }),
    ring(at(-0.4, 0, rz * 0.3), x, rx * 1.1, y, ry * 1.3, N, { f: ridge(0.03) }),
    ring(at(-0.7, 0, rz * 0.72), x, rx * 0.96, y, ry * 1.1, N, { f: ridge(0.05) }),
    ring(at(-1.5, 0, rz * 1.06), x, rx * 0.68, y, ry * 0.74, N, { f: ridge(0.07) }),
    ring(at(-2.2, 0, rz * 1.3), x, rx * 0.34, y, ry * 0.36, N, { f: ridge(0.06) }),
    ring(at(-2.7, 0, rz * 1.48), x, rx * 0.05, y, ry * 0.05, N),
  ], { cap: [true, true] });
  // the gap, dark, from temple to temple
  const arc = (r: number, u: number, k = 1): V3[] => Array.from({ length: 15 }, (_, i) => { const a = (-84 + i * 12) * D; return at(Math.cos(a) * r - 0.4, Math.sin(a) * r * 0.93 * k, u); });
  const EYE = rz * 0.2;
  f.begin('gap', gloom);
  f.loft([arc(rx * 1.16, EYE + 1.8), arc(rx * 1.16, EYE - 2.2)], { open: true });
  // the brow over it: a lip that stands out
  f.begin('brow', steel, 0.5);
  f.loft([arc(rx * 1.08, EYE + 3.4), arc(rx * 1.32, EYE + 2.5), arc(rx * 1.34, EYE + 1.5), arc(rx * 1.12, EYE + 1.3)], { open: true });
  // what burns in it: brightest where each eye is
  f.begin('slit', burning);
  const eyes = (a: number): number => 0.42 + 0.58 * Math.max(bump(a, 26, 20), bump(a, 334, 20));
  const line = Array.from({ length: 25 }, (_, i) => -72 + i * 6);
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]], P = (d: number, u: number): V3 => at(Math.cos(d * D) * rx * 1.22 - 0.4, Math.sin(d * D) * rx * 1.22 * 0.93, u), n = norm(sub(P((a + b) / 2, 0), at(0, 0, 0))), u = eyes((((a + b) / 2) + 360) % 360) * burn;
    f.tri(P(a, EYE + 0.55), P(a, EYE - 0.55), P(b, EYE - 0.55), n, n, n, [u, 0], [u, 0], [u, 0]);
    f.tri(P(a, EYE + 0.55), P(b, EYE - 0.55), P(b, EYE + 0.55), n, n, n, [u, 0], [u, 0], [u, 0]);
  }
  if (burn > 0.1) for (const sg of [1, -1]) f.lamps.push({ a: at(rx * 1.3, sg * 1.5, EYE), b: at(rx * 0.7, sg * rx * 1.05, EYE), r: 1.5, k: 0.7 * burn });
  // THE MUZZLE: from cheek to cheek, drawn out to a point; a ridge down its top
  const way = norm(at3([0, 0, 0], x, 1, z, -0.24)), top = norm(sub(z, mul(way, dot(z, way)))), root = at(rx * 0.3, 0, -rz * 0.36);
  const cone = (d: number, w1: number, hi: number, lo: number, k: number): V3[] => Array.from({ length: 21 }, (_, i) => {
    const a = -118 + (236 * i) / 20, co = Math.cos(a * D), si = Math.sin(a * D);
    return at3(root, way, d, y, si * w1, top, (co > 0 ? co * hi * (1 + k * bump(a, 0, 26)) : co * lo));
  });
  f.begin('muzzle', steel, -0.1);
  f.loft([cone(-1.2, ry * 1.46, 3.4, 5.4, 0), cone(1.6, ry * 1.4, 3.6, 5.2, 0.02), cone(4.6, ry * 1.12, 3.4, 4.2, 0.08), cone(7.6, ry * 0.74, 2.7, 2.9, 0.14), cone(10.4, ry * 0.4, 1.7, 1.6, 0.16), cone(12.4, ry * 0.08, 0.4, 0.3, 0)], { open: true });
  // its pivots at the temples
  for (const sg of [1, -1]) { f.begin(sg > 0 ? 'pivotL' : 'pivotR', iron, 0.6); f.ball(at(-0.8, sg * ry * 1.42, EYE - 1.0), mul(x, 1.5), mul(y, 0.9), mul(z, 1.5), 5, 8); }
  // breathing holes: rows on his right cheek, one on the left
  const hole = (a: number, d: number): V3 => { const p = cone(d, 0, 0, 0, 0)[0], w1 = d < 4.6 ? ry * (1.4 - 0.09 * (d - 1.6)) : ry * (1.12 - 0.127 * (d - 4.6)), hi = d < 4.6 ? 3.5 : 3.4 - 0.23 * (d - 4.6); void p; return at3(root, way, d, y, Math.sin(a * D) * w1, top, Math.cos(a * D) * hi); };
  for (const [a, ds] of [[-52, [3.2, 5.6, 8]], [-84, [4.4, 6.8]], [52, [4.4, 6.8]]] as const) for (const d of ds) f.dot('muzzle', hole(a, d), { tone: d > 7 ? 2 : 1 }, 1.6);
  void eye; void mean; void mixed; void about;
}
export type { Lamp };
