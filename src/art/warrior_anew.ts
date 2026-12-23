// THE WARRIOR PAINTED ANEW: the same Scarf Knight, on the same bones, in the same things and the same family of colours, painted as a true
// solid under one light with the tool all the heroes share (art/anew_solid.ts). BEHIND A SWITCH THAT IS OFF: `WARRIOR_ANEW`; with it off nothing
// of the game reaches this file.
//   `paintWarriorAnew` takes exactly what art/warrior_up.ts paintWarriorUp takes (the posed skeleton, the side, what trails behind) and gives
//   back what it gives (the picture, the blade's lights, where the scarf's two ends are fixed, the blade's two points): no bone, no length and no
//   frame's time is changed here, so every list of his can be baked through it as it stands.
// EVERY PLATE IS ONE SHAPE: a lit plane, a middle one and a dark one, and a hard dark edge where it lies over the next. Counted down him: helm,
// visor, shoulder (a cap and one lame), upper arm in mail, elbow, forearm, glove; thigh in mail, knee, shin, shoe. THE RED COAT IS HIS SIGN: two or
// three great folds, as bright a red in the light as ever, dark wine in the shade. The scarf is colder and darker, one fold of it on his chest.
// HIS HELM keeps today's form to the dot (it is the owner's, after three tries): its solids are today's own (art/anew_marched.ts); only its light is new.
import type { Light, Px } from '../engine/px';
import type { TailDef, TailRoot } from '../engine/tails';
import { Sculpt } from '../dev/sculpt';
import { ghostOf, marched, seven } from './anew_marched';
import { Solid7, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { onBack } from './carried';
import { WARRIOR_TAILS } from './hero_warrior';
import { BLADE, hash } from './kit';
import { GREAT_BLADE } from './moves3';
import { CANVAS3, girdle, laidAlong, mid, stage } from './skin';
import type { Sheet, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { BASCINET, PLAIN_SWORD, WU_RIM, WU_SPIN, spun, turnedStage } from './warrior_up';
import type { WuAround, WuFrame, WuSide } from './warrior_up';

/** THE SWITCH: OFF. On, every list of his is painted through this file (art/warrior_up_art.ts, art/warrior_up_weapons.ts). */
export const WARRIOR_ANEW = { on: false };

// --- HIS COLOURS: today's own families, seven tones each, the light warm and pale, the dark going to indigo
const STEEL = ramp7('#17123a', '#2f2864', '#4a4390', '#7d76c4', '#aca6e2', '#dcd8f8', '#fffdf2');
const MAIL = ramp7('#120e2c', '#1f1a48', '#332d6a', '#4b458c', '#6c66ae', '#9590ce', '#c8c4ea');
const RED = ramp7('#260a2c', '#4c0f36', '#821830', '#b8222e', '#dc302c', '#f8543e', '#ff9468');
const WINE = ramp7('#140420', '#260728', '#3f0b32', '#5e103a', '#821a42', '#ae2c4c', '#d45462');
const GLOVE = ramp7('#140a1c', '#28141e', '#402224', '#5c3426', '#7e4c32', '#a87048', '#d8a474');
const BELT = ramp7('#140a22', '#26102e', '#3e1a3e', '#5a284c', '#7c405c', '#a4647a', '#d49c9c');
const CORD = ramp7('#140a22', '#2a1830', '#46283a', '#663e42', '#8e5e50', '#b88868', '#e0bc94');
const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const INK7 = ramp7(...Array.from({ length: 7 }, () => '#0e0c24'));
/** His scarf's two ends in the new paint (engine/tails.ts `cloth`; godot/scripts/tails.gd): they hang and fly as today, by today's numbers. */
export const WA_TAILS: Record<string, TailDef> = {
  'w-scarf-a': { ...WARRIOR_TAILS['w-scarf-a'], w0: 6.2, w1: 3.6, cloth: ['#1a0422', '#3f0b32', '#64113a', '#8a1c42', '#b43050'] },
  'w-scarf-b': { ...WARRIOR_TAILS['w-scarf-b'], w0: 5.4, w1: 3.2, cloth: ['#140420', '#2a0828', '#480c32', '#66123a', '#8a2044'] },
};

const D = Math.PI / 180;
const HELM: V3 = [1.18, 1.26, 1.12];
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  const p = y ? sum(c, mul(x, a), mul(y, b)) : add(c, mul(x, a));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0): V3 => (p[2] < least ? [p[0], p[1], least] : p);
const mixed = (a: RGB, b: RGB, k: number): RGB => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * k)) as unknown as RGB;

export function paintWarriorAnew(s: Skeleton, q: Posed, side: WuSide, B: Build, around: WuAround = {}, rim: string | null = WU_RIM): WuFrame {
  const { spin, camera: view, ax } = WU_SPIN[side];
  const raw = stage(view, ax, CANVAS3.ay, CANVAS3);
  const sheets: Sheet[] = [];
  const part0 = raw.part;
  raw.part = (where) => {
    const p = part0(where);
    sheets.push(p);
    return p;
  };
  const st = turnedStage(raw, spin);
  const eye = st.eye;
  const b = new Solid7();
  const [cf, cl, cu] = s.chest;
  const [hf, hl, hu] = s.hips;
  const [ff, fl, fu] = s.face;
  const away = q.stow > 0.5;
  /** How much of his light he still has (his fall's last pictures: it goes out). */
  const lamp = clamp(1 - q.out);

  // --- WHAT HE IS MADE OF: each held to a dark, a middle and a lit tone, and a glint
  const steel = b.stuff({ ramp: STEEL, gain: 1.4, lift: 0, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.35, whole: 6, spark: 12 });
  const mail = b.stuff({ ramp: MAIL, gain: 1.2, lift: 0, steps: [1, 1, 2, 2, 3, 4, 4], seam: 0.35, whole: 5 });
  const red = b.stuff({ ramp: RED, gain: 1.3, lift: 0.03, steps: [1, 1, 2, 4, 4, 5, 5], seam: 0.9, whole: 6, takes: 0 });
  const wine = b.stuff({ ramp: WINE, gain: 1.3, lift: -0.07, steps: [1, 1, 2, 4, 4, 5, 5], seam: 0.5, whole: 6, takes: 0 });
  const glove = b.stuff({ ramp: GLOVE, gain: 1.2, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.3, whole: 5, takes: 0.5 });
  const belt = b.stuff({ ramp: BELT, gain: 1.2, steps: [1, 1, 2, 3, 5, 5, 5], seam: 0.5, whole: 5, takes: 0 });
  const cord = b.stuff({ ramp: CORD, seam: 0.5, takes: 0, paint: (u, _v, t) => (Math.floor(u * 6) % 2 ? 1 : -1) + (t < 2 ? 1 : 0) });
  const ink = b.stuff({ ramp: INK7, takes: 0 });
  const light = b.stuff({ ramp: LIGHT.map((c, i) => mixed(STEEL[Math.max(1, i - 1)], c, lamp)), takes: 0, glows: true, paint: (u, _v, t) => Math.round(u) - t });

  // --- THE LEGS ---------------------------------------------------------------------------------------------------------------
  const [lH, lK, lA] = B.legR;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR;
    const heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee));
    const tf = sq(foot, td), ts = norm(cross(td, tf)), sf = sq(foot, sd), ss = norm(cross(sd, sf));
    // the thigh, in mail
    b.loft(`thigh${S}`, mail, [[0, lH + 0.7], [0.45, lH + 0.8], [0.95, lK + 0.7]].map(([t, r]) => ring(lerp3(hip, knee, t), mul(tf, r), mul(ts, r), 6)), { cap: [true, true] });
    // the shin: a ridge down its front, the calf behind, a turned foot to it over the ankle
    const shin = (t: number, f: number, w: number, back: number): V3[] => [[1, 0], [0.35, 0.95], [-0.75, 0.75], [-0.75, -0.75], [0.35, -0.95]].map(([x, y]) => at3(lerp3(knee, ankle, t), sf, x * f - (x < 0 ? back : 0), ss, y * w));
    b.loft(`shin${S}`, steel, [shin(0.12, lK + 1.0, lK + 0.6, 0.2), shin(0.4, lK + 0.9, lK + 0.6, 0.7), shin(0.82, lA + 0.9, lA + 0.6, 0), shin(1.02, lA + 1.3, lA + 1.0, 0)], { cap: [true, true] });
    // the knee: one pointed cup, big enough to be seen
    const kd = norm(add(td, sd)), kk = norm(add(tf, sf)), ks = norm(cross(kd, kk));
    const cup = (y: number, f: number, w: number): V3[] => [[-0.15, 1], [0.8, 0.62], [1, 0], [0.8, -0.62], [-0.15, -1]].map(([x, z]) => at3(knee, kk, x * f, ks, z * w, kd, y));
    b.loft(`knee${S}`, steel, [cup(-3.1, lK + 0.5, lK + 0.6), cup(-0.2, lK + 2.3, lK + 1.6), cup(3.0, lK + 0.9, lK + 0.9)], { open: true });
    // the shoe: heel, instep, a broad ball and a point; its sole flat on the floor
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), L = len(sub(toe, heel));
    const town = around.sabatons, wide = town ? 1.18 : 1, nose = town ? 1.7 : 2.7;
    const sole = add(heel, mul(fu0, -Math.min(1, Math.max(0, heel[2]))));
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.8, 0.7], [0, 1], [0.8, 0.7], [1, 0]].map(([l, z]) => floor(at3(at3(sole, foot, x), fs, l * w * wide, fu0, z * hi), 0.02));
    b.loft(`foot${S}`, steel, [row(-1.7, 2.0, 3.2), row(L * 0.3, 2.8, 5.2), row(L * 0.78, 3.2, 3.4), row(L + nose * 0.35, 2.3, 2.1), row(L + nose, 0.6, 0.9)], { cap: [true, true] });
  }

  // --- THE TRUNK: the coat over his mail, drawn in at the belt, in three great folds before and three behind ------------------------------
  const [ribs, belly, pel] = trunkOf(B, s);
  const waist = girdle(pel, 0.55, 1.6);
  const wu = len(waist.u), wv = len(waist.v), wx = norm(waist.u), wy = norm(waist.v);
  const up = (o: { c: V3; r: readonly [V3, V3, V3]; h: V3 }, k: number): V3 => add(o.c, mul(o.r[2], o.h[2] * k));
  // (round him at twelve places: a fold's crest at one, the hollow beside it at the next)
  const FOLD = [1, -1, 0.8, -0.6, 0.6, -1, 1, -1, 0.6, -0.6, 0.8, -1];
  b.loft('coat', red, ([
    [add(s.neck, mul(cu, -0.6)), cf, 3.2, cl, 4.4, 0],
    [up(ribs, 0.5), cf, B.ribDeep * 0.98, cl, B.shoulderHalf * 0.86, 0.02],
    [up(ribs, 0.05), cf, B.ribDeep + 1.4, cl, B.ribHalf + 1.8, 0.03],
    [lerp3(up(ribs, -0.7), belly.c, 0.6), norm(add(cf, s.belly[0])), B.waistDeep + 1.7, norm(add(cl, s.belly[1])), B.waistHalf + 1.8, 0.09],
    [add(waist.c, mul(hu, 1.0)), wx, wu + 0.4, wy, wv + 0.4, 0.11],
  ] as const).map(([c, x, a, y, w, f]) => ring(c, mul(x, a), mul(y, w), 12, (_, j) => 1 + f * FOLD[j], 8)), { cap: [true, false] });

  // --- THE SKIRT: eight tails of the coat, each one great fold cut to a point, over a skirt of mail; where they hang is today's own sum
  const lagFrom = around.past ?? around.prev ?? null;
  const lag: V3 = lagFrom ? mul(sub(s.pelvis, lagFrom.pelvis), -0.55) : [0, 0, 0];
  const lagFlat: V3 = [lag[0], lag[1], Math.max(-1.5, Math.min(1.5, lag[2]))], lagLen = len(lagFlat);
  const lagC: V3 = lagLen > 7 ? mul(lagFlat, 7 / lagLen) : lagFlat;
  const wind = around.wind ?? 0, hipMid = mid(s.hipL, s.hipR);
  b.loft('hauberk', mail, [ring(waist.c, mul(wx, wu - 0.6), mul(wy, wv - 0.6), 8), ring(add(hipMid, mul(hu, -0.6)), mul(hf, B.pelvisDeep + 1.8), mul(hl, B.pelvisHalf + 2.4), 8), ring(add(hipMid, mul(hu, -4.2)), mul(hf, B.pelvisDeep + 2.2), mul(hl, B.pelvisHalf + 2.9), 8)], { dk: () => -0.1 });
  const hem = Math.max(3.5, hipMid[2] - B.thigh * 0.64), tilt = clamp((1 - Math.max(0, hu[2]) - 0.12) / 0.3);
  [0, 45, 90, 135, 180, -135, -90, -45].forEach((deg, n) => {
    const a = deg * D;
    const outH = norm(add(mul(hf, Math.cos(a)), mul(hl, Math.sin(a)))), outFlat = norm([outH[0], outH[1], 0], [1, 0, 0]);
    const top = at3(waist.c, wx, Math.cos(a) * wu, wy, Math.sin(a) * wv);
    let far = Math.hypot(wu * Math.cos(a), wv * Math.sin(a)) + 1.6;
    const centre: V3 = [hipMid[0], hipMid[1], 0];
    for (const [hip, knee] of [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const) for (const k of [0.55, 0.8, 1.0]) {
      const pt = lerp3(hip, knee, k);
      if (pt[2] < hem - 3) continue;
      const rel: V3 = [pt[0] - centre[0], pt[1] - centre[1], 0];
      if (Math.abs(dot(rel, [-outFlat[1], outFlat[0], 0])) < 4.8 + lK) far = Math.max(far, dot(rel, outFlat) + lK + 2.2);
    }
    let low: V3 = add([centre[0] + outFlat[0] * far, centre[1] + outFlat[1] * far, hem], add(lagC, mul(outFlat, Math.sin((wind + deg / 360) * Math.PI * 2) * 0.5)));
    if (tilt > 0) {
      const sa = Math.sin(a), m = Math.abs(sa) < 0.3;
      const knee = m ? mid(s.kneeL, s.kneeR) : sa > 0 ? s.kneeL : s.kneeR, hip = m ? hipMid : sa > 0 ? s.hipL : s.hipR;
      low = lerp3(low, add(lerp3(hip, knee, 0.85), mul(outH, lK + 1.8)), tilt);
    }
    low = floor(low, 2.2);
    const dn = norm(sub(low, top)), face = sq(outFlat, dn), acr = norm(cross(dn, face));
    const tip = floor(at3(low, dn, 2.6 + 0.7 * Math.sin((deg + wind * 360) * D), face, 0.6), 0.6);
    // (its two halves either side of the fold; one tail lies over the next, turn about)
    const lapped = n % 2 ? 0 : 0.7, nm = `tail${n}`;
    const P = (t: number, x: number): V3 => at3(lerp3(top, low, t), acr, x * (2.7 + 1.4 * t), face, (x ? -0.4 : 0.8 + 1.0 * t) + lapped + 0.7 * Math.sin(t * Math.PI));
    for (const x of [-1, 1]) {
      b.quad(nm, red, P(0, 0), P(0.55, 0), P(0.55, x), P(0, x));
      b.quad(nm, red, P(0.55, 0), P(1, 0), P(1, x), P(0.55, x));
      b.tri(nm, red, P(1, 0), tip, P(1, x));
    }
  });

  // --- THE BELT, its buckle, and a pouch at the back of his left hip
  b.loft('belt', belt, [[1.6, 0.6], [1.4, 1.6], [-1.4, 1.6], [-1.6, 0.6]].map(([y, o]) => ring(add(waist.c, mul(hu, y)), mul(wx, wu + o), mul(wy, wv + o), 10, undefined, 18)));
  const front = at3(waist.c, wx, wu + 1.8);
  b.block('buckle', steel, front, mul(wy, 2.1), mul(hu, 1.9), mul(wx, 0.5));
  b.block('buckleglow', light, at3(front, wx, 0.5), mul(wy, 1.2), mul(hu, 1.0), mul(wx, 0.3));
  for (const t of b.tris) if (t.m === light) (t.uv as unknown as number[]).fill(4);
  {
    const a = 128 * D, o = norm(at3([0, 0, 0], wx, Math.cos(a), wy, Math.sin(a)));
    b.block('pouch', glove, at3(waist.c, wx, Math.cos(a) * (wu + 2.0), wy, Math.sin(a) * (wv + 2.0), hu, -2.0), mul(norm(cross(hu, o)), 2.0), mul(hu, 2.1), mul(o, 1.2));
  }

  // --- THE ARMS ---------------------------------------------------------------------------------------------------------------
  const [aS, aE, aW] = B.armR;
  const carried = away ? onBack(B, s, 'sword') : { grip: s.handR, point: s.point };
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR;
    const outS = mul(cl, left ? 1 : -1);
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf));
    // the upper arm, in mail
    b.loft(`upper${S}`, mail, [[0, aS + 0.6], [0.5, aS + 0.6], [1, aE + 0.6]].map(([t, r]) => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r), 6)), { cap: [true, true] });
    // the forearm: one plate, a ridge along its outside, broad at the elbow, drawn in, turned out at the wrist
    const vf = norm(add(mul(sq(bend, fd), 0.75), mul(sq(outS, fd), 0.65)), uf), vv = sq(vf, fd), vs = norm(cross(fd, vv));
    const fore = (t: number, r: number): V3[] => [[1.12, 0], [0.45, 0.95], [-0.8, 0.6], [-0.8, -0.6], [0.45, -0.95]].map(([x, y]) => at3(lerp3(el, hand, t), vv, x * r, vs, y * r));
    b.loft(`fore${S}`, steel, [fore(0.12, aE + 1.3), fore(0.35, aE + 1.35), fore(0.72, aW + 1.3)], { cap: [true, true] });
    // the elbow: one pointed cup
    const cdn = sq(sub(fd, mul(ud, -1)), bend), cs = norm(cross(bend, cdn));
    const cup = (r: number, o: number): V3[] => ring(at3(el, bend, o), mul(cdn, r), mul(cs, r), 6);
    b.loft(`elbow${S}`, steel, [cup(aE + 1.3, -1.2), cup(aE + 1.5, 0.7), cup(0.4, 3.3)], { cap: [false, true] });
    // THE GLOVE: a cuff turned out over the wrist; a fist bent round what it holds: the back of the hand, one lit row of knuckles, the fingers under
    // it in shade; and the thumb across the hilt
    const holds = !away && len(sub(add(carried.grip, mul(carried.point, dot(sub(hand, carried.grip), carried.point))), hand)) < 2.4;
    const g: V3 = holds ? carried.point : norm(cross(fd, bend), cl);
    const reach = sq(fd, g), over = norm(cross(g, reach)), bh = dot(over, sub(hand, ribs.c)) >= 0 ? over : mul(over, -1);
    b.loft(`cuff${S}`, glove, [fore(0.66, aW + 2.0), fore(0.7, aW + 2.1), fore(0.9, aW + 0.9)], { cap: [true, true] });
    const F = [[-2.8, 1.2, 2.2], [-0.4, 2.6, 2.7], [1.5, 2.6, 2.8], [2.9, 0.9, 2.8], [2.6, -1.8, 2.7], [0.2, -2.4, 2.6]] as const;
    const edge = ([x, o, w]: readonly [number, number, number], t: number): V3 => at3(hand, reach, x, bh, o, g, t * w);
    for (let i = 0; i < F.length; i++) b.quad(`fist${S}`, glove, edge(F[i], -1), edge(F[(i + 1) % 6], -1), edge(F[(i + 1) % 6], 1), edge(F[i], 1), i === 1 ? 0.2 : i === 2 ? 0 : -0.12);
    for (const t of [-1, 1]) for (let i = 1; i < 5; i++) b.tri(`fist${S}`, glove, edge(F[0], t), edge(F[i], t), edge(F[i + 1], t), -0.05);
    const tb = ([x, y, o, r]: readonly [number, number, number, number]): V3[] => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => at3(at3(hand, reach, x, g, y, bh, o), g, i * r, bh, j * r));
    b.loft(`thumb${S}`, glove, [tb([-1.8, 1.0, -1.2, 1.2]), tb([0.6, 2.4, -2.9, 1.2]), tb([2.6, 2.0, -2.9, 0.8])], { cap: [true, true], dk: () => 0.06 });
    // THE SHOULDER: a great cap of steel, bent over it from front to back in three planes, and one lame under it
    const pc = at3(sh, outS, 0.8, cu, -0.9);
    const pf = sq(cf, norm(add(cu, mul(ud, -0.35)))), upS = sq(cu, pf), outP = sq(norm(add(mul(outS, 0.8), mul(ud, 0.5))), pf);
    const bow = (deg: number, r: number): V3[] => {
      const way = norm(add(mul(upS, Math.cos(deg * D)), mul(sq(outP, upS), Math.sin(deg * D))));
      return [-84, -48, 0, 48, 84].map((t) => at3(pc, way, Math.cos(t * D) * r * (t ? 1 : 1.04), pf, Math.sin(t * D) * (r + 0.1)));
    };
    b.loft(`lame${S}`, steel, [bow(56, 4.9), bow(112, 5.5), bow(112, 4.6)], { open: true });
    b.loft(`cap${S}`, steel, [bow(-52, 4.9), bow(4, 5.6), bow(68, 6.4), bow(68, 5.4)], { open: true });
  }

  // --- THE SCARF wound round his neck, one fold of it hanging on his chest; its knot behind (its two ends are the game's own)
  const wrap = (z: number, o: number, tip: number): V3[] => ring(at3(s.neck, cf, 0.9, cu, z), mul(cf, 3.4 + o), mul(cl, 4.6 + o), 8, undefined, 22.5).map((p) => add(p, mul(cu, -tip * dot(norm(sub(p, s.neck)), cf))));
  b.loft('wrap', wine, [wrap(2.6, -0.2, 0.6), wrap(1.8, 1.7, 0.8), wrap(-0.9, 2.5, 1.2), wrap(-3.0, 1.2, 1.2)]);
  {
    const on = (y: number, w: number, x: number): V3 => at3(at3(s.neck, cu, y), cf, x, cl, w);
    b.quad('fold', wine, on(0.2, 0.6, 6.6), on(0, -4.2, 5.2), on(-4.2, -2.6, 7.4), on(-6.6, -0.4, 7.9));
    b.quad('fold', wine, on(0.2, 0.6, 6.6), on(-6.6, -0.4, 7.9), on(-4.0, 2.8, 7.0), on(0, 4.2, 5.2));
  }
  const knot = at3(s.neck, cf, -4.2, cu, 1.2);
  b.ball('knot', wine, at3(knot, cf, -0.4), mul(cf, 1.8), mul(cl, 2.3), mul(cu, 2.0), 3, 6);

  // --- THE HEAD: today's own helm, marched as today; only its light is new --------------------------------------------------------------
  const R = B.headR;
  const helmRim = at3(s.head, fu, -R[2] * BASCINET.rimU, ff, -R[0] * 0.12), mantle = at3(s.neck, cu, -BASCINET.mailDrop, cf, -0.6);
  b.loft('aventail', mail, [ring(helmRim, mul(ff, BASCINET.mailTop), mul(fl, BASCINET.mailTop), 8), ring(mantle, mul(cf, BASCINET.mailFoot), mul(cl, BASCINET.mailFoot), 8)]);
  const root = at3(s.head, ff, R[0] * BASCINET.root[0], fu, R[2] * BASCINET.root[1]), point = at3(s.head, ff, R[0] * BASCINET.point[0], fu, R[2] * BASCINET.point[1]);
  const snout = norm(sub(point, root)), snoutUp = norm(sub(fu, mul(snout, dot(fu, snout))), fu), snoutLeft = norm(cross(snoutUp, snout), fl);
  const helmC = add(s.head, mul(fu, R[2] * 0.06)), apex = at3(s.head, fu, R[2] * BASCINET.apexU, ff, -R[0] * BASCINET.apexB);
  const SLIT = BASCINET.slit;
  /** How far over the slits' middle a point of the helm is (shares of his head's height), and how far round from his nose; null where they do not run. */
  const slit = (p: V3): { up: number; az: number } | null => {
    const v = sub(p, s.head), f = dot(v, ff), az = Math.atan2(dot(v, fl), f) / D;
    if (f < R[0] * 0.25 || Math.abs(az) > BASCINET.slitW || Math.abs(az) < BASCINET.bridge) return null;
    return { up: dot(v, fu) / R[2] - SLIT, az };
  };
  const eyeSeen = (sgn: number): boolean => dot(at3([0, 0, 0], ff, Math.cos(BASCINET.eyeAz * D), fl, sgn * Math.sin(BASCINET.eyeAz * D)), eye) > 0.2;
  {
    const sc = new Sculpt();
    sc.spin = spin;
    const m = sc.mat({ ramp: ['#000000', '#000000', '#000000', '#000000', '#000000'] });
    sc.ell(m, 'helm', helmC, [mul(ff, R[0] * HELM[0]), mul(fl, R[1] * HELM[1]), mul(fu, R[2] * HELM[2])], 1.0, { tag: 'skull' });
    sc.ell(m, 'helm', add(s.head, add(mul(fu, R[2] * BASCINET.low[0]), mul(ff, -R[0] * 0.25))), [mul(ff, R[0] * 1.02), mul(fl, R[1] * 1.2), mul(fu, R[2] * BASCINET.low[1])], 1.0, { tag: 'skull' });
    sc.cone(m, 'helm', add(helmC, add(mul(fu, R[2] * 0.35), mul(ff, -R[0] * 0.12))), apex, R[0] * 0.95, 0.5, 1.1, { tag: 'apex' });
    sc.cone(m, 'visor', root, point, BASCINET.rootR, BASCINET.pointR, 0.15, { tag: 'visor' });
    sc.cone(m, 'visor', add(root, mul(snoutUp, BASCINET.rootR * 0.8)), add(point, mul(snoutUp, BASCINET.pointR * 0.7)), 0.7, 0.3, 0.35, { tag: 'ridge' });
    ghostOf(b, sc);
    // (THE SKULL BEATEN IN PLANES, three round each side and one over the brow; THE MUZZLE folded along its ridge: a dot faces the way its plane does)
    marched(b, sc, view, st, ax, CANVAS3.ay, CANVAS3, 'helm', (d, hit) => {
      d.m = steel;
      const n0 = hit.n, ridge = hit.prim.tag === 'ridge';
      if (hit.prim.piece === 'helm') {
        const az = Math.atan2(dot(n0, fl), dot(n0, ff)) / D, el = Math.asin(clamp(dot(n0, fu), -1, 1)) / D;
        const A = (Math.floor(az / 60) + 0.5) * 60, E = el > 52 ? 75 : el > 2 ? 26 : -22;
        d.n = norm(at3(mul(fu, Math.sin(E * D)), ff, Math.cos(A * D) * Math.cos(E * D), fl, Math.sin(A * D) * Math.cos(E * D)));
      } else {
        const rd = Math.atan2(dot(n0, snoutLeft), dot(n0, snoutUp)) / D, A = Math.sign(rd) * (Math.abs(rd) < 100 ? 48 : 150);
        d.n = norm(at3(mul(snout, 0.3), snoutUp, Math.cos(A * D), snoutLeft, Math.sin(A * D)));
        if (ridge) d.tone = 5;
      }
      const e = slit(hit.p);
      if (!e) return;
      if (Math.abs(e.up) < 0.12) {
        const seen = Math.abs(Math.abs(e.az) - BASCINET.eyeAz) < 6 && eyeSeen(Math.sign(e.az)) && lamp > 0.4;
        d.m = seen ? light : ink;
        d.tone = seen ? 4 : 0;
      } else if (e.up > 0 && e.up < 0.28) d.tone = 5;
      else if (e.up < 0 && e.up > -0.22) d.tone = 2;
    });
  }
  // (the breathing holes of the muzzle and the rivets it turns on)
  for (const [u0, right, lft] of BASCINET.holes.slice(0, 2)) for (const [list, sgn] of [[right, -1], [lft, 1]] as const) for (const rd of list) {
    const r = BASCINET.rootR + (BASCINET.pointR - BASCINET.rootR) * u0, p = at3(lerp3(root, point, u0), snoutUp, Math.cos(rd * D) * r, snoutLeft, -Math.sin(sgn * rd * D) * r);
    if (dot(sub(p, s.head), eye) > 0) b.dot(p, ink, 0, 'helm0:visor');
  }
  for (const az of [-92, 92]) b.dot(at3(s.head, ff, Math.cos(az * D) * R[0] * HELM[0], fl, Math.sin(az * D) * R[1] * HELM[1], fu, (SLIT - 0.08) * R[2]), steel, 6, 'helm0:helm');

  // --- WHAT HE HOLDS ------------------------------------------------------------------------------------------------------------
  const lights: Light[] = [];
  let bladeAt = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const sc0 = new Sculpt();
  sc0.spin = spin;
  if (around.held) {
    // ANOTHER WEAPON in place of his great sword (an axe, a hammer): its solids are its own and marched as today, its stuffs in seven tones under this
    // light (the first of each is its iron: art/warrior_up_weapons.ts buildTake); its strap, its smear and its lights are drawn by its own hand
    around.held.lay(sc0);
    ghostOf(b, sc0);
    const bright: V3[] = [];
    const of = sc0.mats.map((m, i) => (i % 4 ? b.stuff({ ramp: seven(m.ramp), seam: 0.4, lift: 0.05, whole: 4 }) : b.stuff({ ramp: seven(m.ramp), gain: 1.3, lift: 0.14, steps: [2, 2, 3, 4, 5, 5, 5], seam: 0.4, whole: 5, spark: 10 })));
    marched(b, sc0, view, st, ax, CANVAS3.ay, CANVAS3, 'held', (d, hit, i, own, lift) => {
      d.m = of[i];
      if (own) {
        d.m = light;
        d.tone = own === BLADE[4] ? 6 : own === BLADE[3] ? 4 : 3;
        bright.push(hit.p);
      } else if (i % 4) d.lift = lift;
    });
    around.held.extras?.(st, lights);
    if (bright.length && !away) {
      const c = mul(bright.reduce((p, r) => add(p, r), [0, 0, 0] as V3), 1 / bright.length);
      b.glows.push({ a: c, b: c, r: 6, k: 1 });
    }
  } else {
    const guard = add(carried.grip, mul(carried.point, 1.3)), tip = add(guard, mul(carried.point, GREAT_BLADE));
    const [gx, gy] = st.at(carried.grip), [px, py] = st.seen(carried.point), long = Math.hypot(px, py);
    const deg = (Math.atan2(-py, px) * 180) / Math.PI, lenB = Math.max(2, GREAT_BLADE * long - 2.7);
    const r = deg * D, dx = Math.cos(r), dy = -Math.sin(r);
    bladeAt = { x0: gx + dx * 4, y0: gy + dy * 4, x1: gx + dx * (4 + lenB), y1: gy + dy * (4 + lenB) };
    if (!away && around.trail && (around.smear ?? 0) > 0) smear(st, lights, around.trail, mid(guard, tip, 0.4));
    if (around.sword && around.sword !== PLAIN_SWORD) {
      const sheet = st.part(mid(guard, tip, 0.4));
      around.sword.blade(sheet, gx, gy, deg, lenB, 2.6, Math.max(2, 9 * long), 4);
      laidAlong(sheet, st, add(carried.grip, mul(carried.point, -9)), tip, 0.4);
    } else {
      // HIS OWN: broad to the eye as today, where it is today: a white ground edge, a broad cyan plane, a dark hollow, a darker plane; a steel guard, a
      // grip bound in cord, a steel pommel. (`P`: `u` picture dots from the hand along it, `o` across it toward the light, `z` toward the eye)
      const lit = 0.62 * -dy + 0.6 * dx > 0 ? -1 : 1, back = (i: 0 | 1): V3 => spun([raw.back[0][i], raw.back[1][i], raw.back[2][i]], -spin);
      const w = mul(at3([0, 0, 0], back(0), -dy, back(1), dx), lit);
      const P = (u: number, o: number, z = 0): V3 => at3(add(carried.grip, mul(carried.point, long > 0.05 ? u / long : 0)), w, o, eye, 0.4 + z);
      const u0 = 4, u1 = 4 + lenB, bw = 2.7, T = (t: number): readonly [number, number, number, number] => [t, 0, t, 0];
      for (const [o0, o1, t] of [[bw, bw * 0.4, 6], [bw * 0.4, 0.1, 4], [0.1, -0.8, 1], [-0.8, -bw, 3]]) b.quad('blade', light, P(u0, o0), P(u1 - 4, o0), P(u1 - 4, o1), P(u0, o1), 0, -1, T(t));
      b.tri('blade', light, P(u1 - 4, bw), P(u1, 0), P(u1 - 4, 0), 0, -1, [6, 0, 6, 0, 6, 0]);
      b.tri('blade', light, P(u1 - 4, 0), P(u1, 0), P(u1 - 4, -bw), 0, -1, [3, 0, 3, 0, 3, 0]);
      b.loft('guard', steel, [[-6.6, 1.2], [0, 1.1], [6.6, 1.2]].map(([o, k]) => { const c = 3.1 + (o ? 0.5 : 0); return [P(c - k, o, -0.8), P(c - k, o, 0.7), P(c + k, o, 0.9), P(c + k, o, -0.8)]; }), { cap: [true, true], dk: () => 0.1 });
      const gl = Math.max(2, 9 * long);
      b.loft('grip', cord, [2 - gl, 2.2].map((u) => [P(u, 1.4, -0.6), P(u, 0.7, 0.7), P(u, -0.7, 0.7), P(u, -1.4, -0.6)]), { open: true });
      b.loft('pommel', steel, [[2.2 - gl, 1.2], [0.6 - gl, 2.3], [-1.4 - gl, 1.2]].map(([u, o]) => [P(u, o, 0), P(u, o * 0.3, 1.1), P(u, -o, 0)]), { open: true, dk: () => 0.08 });
    }
    if (!(away && st.near(cf) > 0)) {
      lights.push(...(around.sword ?? PLAIN_SWORD).lights(gx, gy, deg, lenB));
      if (!away && lamp > 0.4) b.glows.push({ a: add(carried.grip, mul(carried.point, 6)), b: tip, r: 6, k: 1 });
    }
    // (the strap the sword hangs from on his back, across his chest)
    if (away) {
      const a = at3(s.shoulderR, cf, B.ribDeep * 0.8 + 2.0, cl, 3.4), c = at3(s.waist, hf, B.pelvisDeep * 0.9 + 2.0, hl, B.pelvisHalf * 0.9);
      const across = sq(cross(sub(c, a), cf), norm(sub(c, a)));
      b.loft('baldric', glove, [0, 0.33, 0.67, 1].map((t) => { const p = at3(lerp3(a, c, t), cf, 1.4 * Math.sin(t * Math.PI)); return [at3(p, across, 1.2), at3(p, across, -1.2)]; }), { open: true });
    }
  }
  const [kx, ky] = st.at(knot), behind = st.near(knot) < st.near(s.neck);
  const tails: TailRoot[] = [{ id: 'w-scarf-b', x: kx, y: ky + 0.5, over: !behind }, { id: 'w-scarf-a', x: kx, y: ky - 1, over: !behind }];
  const drawn = paint7(b, st, sheets, CANVAS3.w, CANVAS3.h, rim);
  return { px: drawn.px, lights, tails, drawn, sc: sc0, s, spin, ax, ay: CANVAS3.ay, blade: bladeAt };
}

/**
 * THE SMEAR of a strike (Movement 9): the sheet of light the blade leaves along the path it has just swept, today's own arc, torn along its way:
 * broad and white at the blade, then two darker tones, then only shreds of it.
 */
function smear(st: Stage, lights: Light[], trail: ReadonlyArray<readonly [V3, V3]>, at: V3): void {
  const n = trail.length;
  if (n < 2 || Math.hypot(...sub(trail[0][1], trail[n - 1][1])) <= 8) return;
  const fan: Px & Sheet = st.part(st.near(at) - 0.4);
  const inner = (e: readonly [V3, V3], age: number): V3 => mid(e[0], e[1], 0.35 + 0.6 * Math.pow(age, 0.7));
  for (let i = n - 1; i >= 1; i--) {
    const a = trail[i], b = trail[i - 1];
    // (in strips along its way, each torn off at an age of its own)
    const N = 7;
    for (let j = 0; j < N; j++) {
      const age = (i - 0.5) / (n - 1), end = 0.64 + 0.36 * hash(j, 3, 11) + (j >= N - 2 ? 0.3 : 0);
      if (age > end) continue;
      const k0 = j / N, k1 = (j + 1) / N, I = (e: readonly [V3, V3], ag: number, k: number): V3 => lerp3(inner(e, ag), e[1], k);
      const ag0 = i / (n - 1), ag1 = (i - 1) / (n - 1), old = age + (j & 1 ? 0.07 : -0.03);
      fan.poly([I(a, ag0, k0), I(a, ag0, k1), I(b, ag1, k1), I(b, ag1, k0)].map((p) => st.at(p)), j === N - 1 && old < 0.5 ? BLADE[4] : old < 0.36 ? BLADE[3] : old < 0.72 ? BLADE[2] : BLADE[1]);
    }
    // (its outermost edge, a line of white light along the way of the point, as today)
    const [x0, y0] = st.at(b[1]), [x1, y1] = st.at(a[1]), age = i / (n - 1);
    fan.line(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), age < 0.5 ? BLADE[4] : age < 0.8 ? BLADE[3] : BLADE[2]);
  }
  const [lx, ly] = st.at(mid(trail[1][0], trail[1][1], 0.8));
  lights.push({ x: lx, y: ly, r: 15, color: BLADE[3], a: 0.34 });
}
