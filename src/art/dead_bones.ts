// THE PRISON'S DEAD, THE BONES: the skeleton and the bone archer, out of one set of bones (dead_solid.ts paints them, dead_moves.ts moves
// them). They were the king's men and the Warden's prisoners: big skull of old ivory, a point of hot pink deep in each socket, a jaw that
// hangs; ribs one can look into; long shins, big feet; a scrap of teal at the hips and a notched, rusted sword held low. The archer: the
// same bones, a ragged red hood and mantle, a quiver, a tall bow. THREE LOOKS EACH:
//   skeleton 0  a rusted mail collar, a greave on his right shin, the shackle on his left ankle
//   skeleton 1  a king's man: a pot helmet with a hole in it, his left forearm gone, teal hanging longer behind
//   skeleton 2  a prisoner: his skull stove in at the crown, a torn teal rag over one shoulder, shackles on both ankles
//   archer 0    hood and long mantle; archer 1 a mail coif's rags under a hood torn open; archer 2 the mantle on one shoulder only, a greave
import { D, M, Solid, WORLD, add, along, at, clamp, cross, dot, hash, len, mix3, mul, norm, sub, turned, way } from './dead_solid';
import type { Fr, V3 } from './dead_solid';

export type Who = 'skeleton' | 'archer' | 'champion' | 'boneward' | 'marksman';
/** How much larger than the plain dead each is: the big ones a sixth. */
export const BIG: Record<Who, number> = { skeleton: 1, archer: 1, champion: 1.2, boneward: 1.17, marksman: 1.17 };
/** Who holds his weapon in his left hand, and draws with his right. */
export const bowman = (w: Who): boolean => w === 'archer' || w === 'marksman';
/** How a blade is turned in the hand so that some of its flat is seen from every one of the four sides: the way its edge faces. */
export function flat(z0: V3): V3 {
  const z = norm(z0), x = norm(cross(z, Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), y = cross(z, x);
  let best = -1, e: V3 = x;
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI, n = add(mul(x, Math.cos(a)), y, Math.sin(a));
    const least = Math.min(...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([f, l]) => Math.abs(0.612 * (f * n[0] + l * n[1]) + 0.5 * n[2])));
    if (least > best) { best = least; e = cross(n, z); }
  }
  return e[0] < 0 ? mul(e, -1) : e;
}
export interface Pose {
  /** His pelvis moved; his hips', his chest's, his head's lean forward, roll to his left, turn to his left (degrees). */
  hip: V3; hips: V3; chest: V3; head: V3;
  /** Jaw open (degrees). */
  jaw: number;
  /** His fists, his ankles; the heel up (degrees), each foot's turn to his left. */
  handR: V3; handL: V3; footR: V3; footL: V3; toeR: number; toeL: number; outR: number; outL: number;
  elbowR: V3; elbowL: V3; kneeR: V3; kneeL: V3;
  /** What he holds in his right hand (the archer: his bow, in his left): its way, and the way its edge (the bow's back) faces. */
  sword: V3; edge: V3;
  /** Where his rags blow to. */
  wind: V3;
  /** His ribs flung open (0 to 1); his weapon arm out of its socket (dots). */
  open: number; loose: number;
  /** The fire in his sockets: 1 as he stands, 2 wide, 0 out. */
  glow: number;
  /** The archer: how far the bow is drawn (0 to 1), whether an arrow is on it or in his hand, his hood fallen back (0 to 1). */
  draw: number; arrow: number; hood: number;
  /** His left hand on the haft too (0 to 1); whether his weapon is in his hand; the shield: the way its face looks, the way its top points. */
  both: number; has: number; shN: V3; shU: V3;
  /** All of him turned about a point of the floor: forward, to his left. */
  fall: readonly [number, number, number, number];
  /** How deep he stands in the floor. */
  sunk: number;
}
export const LONG = { hipU: 24.6, hipOut: 3.6, thigh: 11.6, shin: 11.6, armUp: 10, armFore: 10, ankle: 2.4 } as const;
export const STAND: Pose = {
  hip: [0, 0, -0.6], hips: [5, 2, -8], chest: [11, 3, -4], head: [-32, 5, 0], jaw: 14,
  handR: [4, -12.5, 21], handL: [4, 11, 19.5], footR: [-2.6, -5.8, LONG.ankle], footL: [3.4, 5.4, LONG.ankle], toeR: 0, toeL: 0, outR: -20, outL: 16,
  elbowR: [-0.8, -0.6, 0], elbowL: [-0.8, 0.6, 0], kneeR: [1, -0.3, 0], kneeL: [1, 0.3, 0],
  sword: norm([0.02, -0.62, -0.78]), edge: flat(norm([0.02, -0.62, -0.78])), wind: [0, 0, 0], both: 0, has: 1, shN: [1, 0, 0], shU: [0, 0, 1], open: 0, loose: 0, glow: 1, draw: 0, arrow: 0, hood: 0, fall: [0, 0, 0, 0], sunk: 0,
};
/** THE ARCHER STANDING: the bow upright in his left hand, before him; his right hanging. */
export const ASTAND: Pose = {
  ...STAND, hips: [5, 0, -24], chest: [10, 0, -10], head: [-33, 4, 32],
  handR: [2, -11, 19], handL: [16.5, 4.5, 29], elbowL: [-0.4, 0.9, -0.5], sword: norm([0.1, 0.16, 1]), edge: norm([0.22, 1, 0]),
};

export const bend = (a: V3, b: V3, la: number, lb: number, hint: V3): V3 => {
  const ab = sub(b, a), dir = norm(ab), d = clamp(len(ab), Math.abs(la - lb) + 0.5, la + lb - 0.05);
  const x = (la * la - lb * lb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, la * la - x * x));
  return add(add(a, dir, x), norm(sub(hint, mul(dir, dot(hint, dir))), [1, 0, 0]), h);
};
export const reach = (a: V3, b: V3, most: number): V3 => { const v = sub(b, a), l = len(v); return l <= most ? b : add(a, v, most / l); };

/** THE CHAMPION WAITING: square on his feet, his great sword dragged at his side, his helm down. */
const DRAG = norm([0.3, -0.72, -0.62]);
export const CSTAND: Pose = { ...STAND, hip: [0, 0, -0.8], hips: [4, 2, -12], chest: [7, 2, -6], head: [-20, 3, 14], jaw: 0, handR: [2, -13.5, 22.5], handL: [5, 12.5, 20], footR: [-3.4, -7, LONG.ankle], footL: [4, 6.6, LONG.ankle], outR: -30, outL: 22, sword: DRAG, edge: flat(DRAG) };
/** THE BONEWARD WAITING: down behind his door, his face at its window, his spear up at his shoulder. */
const COUCH = norm([0.55, -0.3, 0.78]);
export const BSTAND: Pose = { ...STAND, hip: [-3, 2.4, -7.4], hips: [12, 4, -14], chest: [22, 2, -4], head: [-36, 0, 26], handR: [0, -12.6, 24], handL: [11, 2.2, 24], elbowL: [-0.3, 0.9, -0.3], footR: [-5, -6.4, LONG.ankle], footL: [5, 5.4, LONG.ankle], outR: -44, sword: COUCH, edge: flat(COUCH), shN: norm([0.93, 0.36, 0.1]), shU: norm([-0.1, -0.04, 1]) };
/** THE MARKSMAN WAITING: tall, the great bow out at his side like a gate post. */
export const MSTAND: Pose = { ...ASTAND, hip: [0, 0, -0.4], hips: [3, 0, -24], chest: [7, 0, -10], head: [-29, 3, 30], handL: [8, 15, 29], elbowL: [-0.6, 0.6, -0.6] };
export const STANDS: Record<Who, Pose> = { skeleton: STAND, archer: ASTAND, champion: CSTAND, boneward: BSTAND, marksman: MSTAND };

/** His parts, each a place of its own: what a death throws about. */
export const PARTS = ['skull', 'jaw', 'chest', 'pelvis', 'armR', 'foreR', 'armL', 'foreL', 'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL', 'arms', 'shield'] as const;
export type Part = (typeof PARTS)[number];
export type Places = Record<Part, Fr>;

export function solve(P: Pose, who: Who): Places {
  const all = turned({ ...WORLD, o: [0, 0, -P.sunk] }, [P.fall[2], P.fall[3], 0], P.fall[0], P.fall[1], 0);
  const root: Fr = { ...all, o: at(all, [-P.fall[2], -P.fall[3], 0]) };
  const pelvis = turned(root, add([0, 0, LONG.hipU], P.hip), P.hips[0], P.hips[1], P.hips[2]);
  const chest = turned(pelvis, [0, 0, 3.6], P.chest[0], P.chest[1], P.chest[2]);
  const skull = turned(chest, [0.8, 0, 14.6], P.head[0], P.head[1], P.head[2]);
  const jaw = turned(skull, [1.6, 0, 2.6], P.jaw, 0, 0);
  const out = { skull, jaw, chest, pelvis } as Places;
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1;
    let top = at(chest, [0, y * 7.4, 12.4]);
    let want = at(root, s === 'L' ? P.handL : P.handR);
    // (his other hand on the haft, under the first)
    if (s === 'L' && P.both > 0) want = mix3(want, at(gripOf(out, P, root, who), [0, 0, who === 'champion' ? -4.6 : -9]), P.both);
    if (P.loose && s === (bowman(who) ? 'L' : 'R')) top = add(top, norm(sub(want, top)), P.loose);
    const fist = reach(top, want, LONG.armUp + LONG.armFore - 0.1);
    const el = bend(top, fist, LONG.armUp, LONG.armFore, way(root, s === 'L' ? P.elbowL : P.elbowR));
    out[`arm${s}`] = along(top, sub(el, top), way(root, [1, 0, 0]));
    out[`fore${s}`] = along(el, sub(fist, el), way(root, [1, 0, 0]));
    const hip = at(pelvis, [0, y * LONG.hipOut, -0.6]);
    const foot = reach(hip, at(root, s === 'L' ? P.footL : P.footR), LONG.thigh + LONG.shin - 0.05);
    const kn = bend(hip, foot, LONG.thigh, LONG.shin, way(root, s === 'L' ? P.kneeL : P.kneeR));
    out[`thigh${s}`] = along(hip, sub(kn, hip), way(root, [1, 0, 0]));
    out[`shin${s}`] = along(kn, sub(foot, kn), way(root, [1, 0, 0]));
    const turn = turned(root, [0, 0, 0], 0, 0, s === 'L' ? P.outL : P.outR), tp = turned(turn, [0, 0, 0], s === 'L' ? P.toeL : P.toeR, 0, 0);
    out[`foot${s}`] = { ...tp, o: foot };
  }
  out.arms = gripOf(out, P, root, who);
  // (the shield on his left arm: its middle before his fist; never through the floor)
  const n = norm(way(root, P.shN)), S = along(add(at(out.foreL, [0, 0, LONG.armFore + 0.6]), n, 4.6), way(root, P.shU), n);
  const under = 0.4 - (S.o[2] - Math.abs(S.z[2]) * SHIELD.high - Math.abs(S.y[2]) * SHIELD.wide);
  out.shield = under > 0 && P.sunk === 0 ? { ...S, o: add(S.o, [0, 0, 1], under) } : S;
  return out;
}
export const SHIELD = { high: 24, wide: 10.5 } as const;
const gripOf = (F: Places, P: Pose, root: Fr, who: Who): Fr => along(at(bowman(who) ? F.foreL : F.foreR, [0, 0, LONG.armFore + 1.2]), way(root, P.sword), way(root, P.edge));

export interface Look { who: Who; n: 0 | 1 | 2 }
export interface How { open: number; glow: number; wind: V3; draw: number; arrow: number; hood: number; dead: boolean; flat: number; pull?: V3; noArms?: boolean; only?: readonly Part[]; swept?: readonly Fr[]; glint?: number }

/** THE SWORD'S OUTLINE: from the guard to the point, its edge and its back (what it has been hit with). */
const BLADE: readonly (readonly [number, number, number])[] = [[1.6, 2.1, -1.7], [6, 2.2, -1.8], [7, 1.1, -1.8], [8.4, 2.3, -1.8], [13, 2.5, -1.7], [13.8, 1.2, -1.7], [15, 2.6, -1.7], [19, 2.6, -1.3], [20, 1.7, -0.8], [22, 2.2, -0.7], [26.5, 0.5, 0.1]];
export const SWORD_LONG = 26.5;
/** How far each one's weapon reaches from his hand. */
export const REACH: Record<Who, number> = { skeleton: SWORD_LONG, archer: 0, champion: 40, boneward: 33, marksman: 0 };
export const BOW_HALF = 21;

/** All of him, his parts where they are. */
export function build(F: Places, K: Look, H: How): Solid {
  const o = new Solid();
  const has = (p: Part): boolean => { o.part = p; return !H.only || H.only.includes(p); };
  let piece = 0;
  const next = (k = 0): void => { o.s = ++piece; o.k = k; };
  const archer = bowman(K.who), plain = K.who === 'skeleton', big = !plain && K.who !== 'archer';
  const B = M.Bone;
  // --- the skull ---
  if (has('skull')) {
    const S = F.skull;
    const stove = plain && K.n === 2;
    next(0.02);
    // (the brain-pan, then the brow, the cheeks and the upper jaw, each a plane of its own)
    o.ball(S, [-0.9, 0, 7.6], [6.5, 6, 5.5], B, 10, 8, stove ? (q) => q[2] > 9.4 && q[1] > 0.4 && q[0] > -3 : undefined);
    o.ball(S, [2.6, 0, 4.7], [4.4, 5.2, 4.2], B, 10, 7);
    next(0.08);
    o.rod([at(S, [4, -5.4, 6.8]), at(S, [6, -3, 7.9]), at(S, [6.7, 0, 7]), at(S, [6, 3, 7.9]), at(S, [4, 5.4, 6.8])], [0.6, 0.95, 0.9, 0.95, 0.6], B, 5);
    for (const y of [-1, 1]) o.rod([at(S, [6.6, y * 3.2, 2.7]), at(S, [5, y * 5.2, 3.3]), at(S, [0.6, y * 6, 4])], [1, 1.05, 0.7], B, 5);
    next();
    o.box(S, [4.9, 0, 1.4], [2.3, 2.9, 1.7], B, 1.12);
    if (stove) {
      next();
      o.ball(S, [0.4, 0.4, 7.8], [5.4, 5.2, 5.2], M.Void, 8, 6);
    }
    next(-0.5);
    // (the sockets: two pits; the hole of the nose)
    for (const y of [-1, 1]) o.ball(S, [5.4, y * 2.65, 4.8], [1.9, 2.2, 2.3], M.Void, 8, 5);
    o.ball(S, [6.9, 0, 2.7], [0.7, 0.9, 1.1], M.Void, 6, 4);
    if (H.glow > 0.05 && K.who !== 'champion') for (const y of [-1, 1]) {
      const e = at(S, [7.2, y * 2.65, 4.8]), wide = H.glow > 1.4 ? 3 : H.glow > 0.7 ? 2 : 1;
      o.mark(e, M.Pink, H.glow > 0.5 ? 3 : 1, wide, wide > 2 || (K.who === 'boneward' && wide > 1) ? 2 : 1, 1.4, K.who === 'boneward' ? undefined : M.Void);
      if (H.glow > 1.4) o.mark(e, M.Pink, 5, 1, 1, 1.4, M.Void);
    }
    // (his teeth: the dark between them)
    for (let i = 0; i < 4; i++) o.mark(at(S, [7.4, (i - 1.5) * 1.75, 0.4]), M.Bone, 0, 1, 1, 0.7);
    if (K.who === 'champion') greathelm(o, S, H, next);
    if (K.who === 'boneward') horned(o, S, next);
    if (plain && K.n === 1) {
      // THE KING'S MAN'S POT HELMET: dark iron close about his skull, a comb, a bar down over his nose, a hole a hammer made
      next(0);
      const hole = (q: V3): boolean => q[0] > 0 && q[1] < -0.6 && q[1] > -5 && q[2] > 10.2 && q[2] < 13.2;
      o.ball(S, [-0.9, 0, 7.6], [7.5, 7, 6.8], M.Mail, 12, 9, (q) => q[2] < 7.4 || hole(q));
      next(-0.5);
      o.ball(S, [2, -2.8, 11], [2.3, 2.2, 1.9], M.Void, 6, 5);
      next(0.14);
      o.rod(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return at(S, [Math.cos(a) * 7.6 - 0.9, Math.sin(a) * 7.1, 7.7]); }), Array(13).fill(0.95), M.Rust, 4);
      o.rod([at(S, [5.6, 0, 10.6]), at(S, [2.2, 0, 14.2]), at(S, [-2.8, 0, 14.5]), at(S, [-7, 0, 11.6])], [0.6, 1.1, 1.1, 0.7], M.Rust, 4);
      o.rod([at(S, [6.9, 0, 8]), at(S, [8, 0, 3.4])], [1, 0.8], M.Mail, 4);
    }
    if (archer) hood(o, F, K, H, next);
  }
  if (has('jaw') && K.who !== 'champion') {
    const J = F.jaw;
    next(-0.04);
    o.box(J, [4.6, 0, -2.9], [1.7, 2.9, 1.4], B, 1.12);
    for (const y of [-1, 1]) o.rod([at(J, [-0.6, y * 4.3, 1]), at(J, [0.4, y * 4, -2.2]), at(J, [4.4, y * 2.6, -3.2])], [0.8, 1.05, 1], B, 5);
    for (let i = 0; i < 3; i++) o.mark(at(J, [6.4, (i - 1) * 1.8, -1.9]), M.Bone, 0, 1, 1, 0.7);
  }
  // --- the chest ---
  if (has('chest')) {
    const C = F.chest;
    next(-0.1);
    // (the dark one looks into; the backbone up through it, and down to his hips)
    o.ball(C, [0.2, 0, 7], [3, 4.3, 5.2], M.Void, 8, 6);
    next(-0.06);
    for (let i = 0; i < 8; i++) o.ball(C, [-2.9 + Math.abs(i - 4) * 0.35, 0, -1.4 + i * 2.05], [1.25, 1.5, 0.95], B, 6, 4);
    // (up his neck)
    o.ball(C, [-0.4, 0, 14.4], [1.2, 1.5, 1.2], B, 6, 4);
    for (let i = 0; i < 4; i++) {
      const z = 1.7 + i * 3.3, wide = [4.7, 6, 6.4, 5.6][i], deep = [3.5, 4.5, 4.7, 4][i];
      for (const y of [-1, 1]) {
        next(i === 3 ? 0.05 : 0);
        const cut = (K.n === 2 && y < 0 && i === 1) || (K.n === 1 && archer && y > 0 && i === 0);
        const pts: V3[] = [];
        for (let k = 0; k <= 6; k++) {
          const a = (k / 6) * Math.PI * (cut ? 0.55 : 0.93), sp = H.open * (k / 6) ** 1.3;
          pts.push(at(C, [-Math.cos(a) * deep - 0.2 + sp * 1.5, y * (Math.sin(a) * wide * (1 + 0.25 * sp) + 0.6 + sp * 6.4), z + 0.7 - (k / 6) * 1.9 + sp * (1.6 + (i - 1.5) * 1.5)]));
        }
        o.rod(pts, [0.85, 0.9, 0.95, 1, 1, 0.95, 0.9], B, 5);
      }
    }
    next(0.06);
    o.box(C, [4 + H.open * 1.5, 0, 7.4], [0.8, 1.1, 4.8], B);
    for (const y of [-1, 1]) {
      next(0.08);
      o.rod([at(C, [3.9, y * 0.6, 12.4]), at(C, [2.8, y * 3.6, 13.3]), at(C, [0.4, y * 7.2, 13.4])], [1, 0.95, 1.15], B, 5);
      next(0.03);
      // (the shoulder blades: a plate each side of the backbone)
      const T = turned(C, [-4.9, y * 4.1, 9.4], 8, 0, y * 16);
      o.tri(at(T, [0, y * -2.4, 3.2]), at(T, [0.3, y * 2.9, 3.4]), at(T, [0, y * -0.4, -4]), B);
      o.rod([at(T, [-0.2, y * -2.4, 3]), at(T, [-0.4, y * 3, 3.6])], [0.7, 0.9], B, 5);
      o.rod([at(T, [-0.1, y * 2.7, 3]), at(T, [0, y * -0.4, -4])], [0.7, 0.5], B, 4);
    }
    if ((plain && K.n === 0) || K.who === 'boneward') mail(o, C, next);
    if (K.who === 'champion') plate(o, C, H, next);
    if (K.who === 'champion' || K.who === 'marksman') cloak(o, C, K, H, next);
    if (plain && K.n === 2) sash(o, C, H, next);
    if (archer) mantle(o, F, K, H, next);
  }
  // --- the hips ---
  if (has('pelvis')) {
    const P = F.pelvis;
    next();
    for (const y of [-1, 1]) {
      const T = turned(P, [-0.4, y * 2.9, 1.6], 14, y * -24, y * -20);
      o.ball(T, [0, 0, 0], [1.4, 2.9, 3], B, 8, 5);
      o.ball(P, [0.2, y * LONG.hipOut, -0.8], [1.6, 1.4, 1.7], B, 6, 4);
    }
    o.box(P, [-1.8, 0, 1], [1, 1.5, 2.2], B, 1.2);
    o.box(P, [1.6, 0, -1.4], [0.8, 1.6, 0.8], B);
    rags(o, F, K, H, next);
  }
  // --- his limbs ---
  const bone = (A: Fr, long: number, r: number, a: number, b: number, k = 0): void => {
    next(k);
    o.rod([at(A, [0, 0, 0.4]), at(A, [0, 0, 2.2]), at(A, [0.25, 0, long * 0.5]), at(A, [0, 0, long - 2.2]), at(A, [0, 0, long - 0.5])], [a, r * 1.05, r * 0.92, r * 1.08, b], B, 6);
    o.ball(A, [0, 0, 0], [a, a, a * 0.95], B, 7, 5);
    o.ball(A, [0, 0, long], [b * 0.95, b, b * 0.9], B, 7, 5);
  };
  const stump = plain && K.n === 1;
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1;
    if (has(`arm${s}`)) {
      bone(F[`arm${s}`], LONG.armUp, 1.3, 1.9, 1.75);
      if (K.who === 'champion' || (big && s === (archer ? 'L' : 'R'))) pauldron(o, F[`arm${s}`], F.chest, y, K.who === 'champion' ? 1.25 : 1, next);
    }
    if (has(`fore${s}`)) {
      const A = F[`fore${s}`];
      if (stump && s === 'L') {
        // (his forearm gone: a splintered end)
        next();
        o.rod([at(A, [0, 0, 0]), at(A, [0, 0, 2.6]), at(A, [0.5, 0.3, 4.4])], [1.5, 1.2, 0.2], B, 5);
      } else {
        next();
        // (two bones, the dark between them)
        o.rod([at(A, [0, 0.9, 0.4]), at(A, [0, 1.2, 5]), at(A, [0, 0.7, 9.4])], [1.1, 0.85, 1.1], B, 5);
        o.rod([at(A, [0, -0.7, 0.6]), at(A, [0, -1.1, 5]), at(A, [0, -0.5, 9.4])], [1, 0.75, 1], B, 5);
        if (K.who === 'champion' || (K.who === 'marksman' && s === 'L')) {
          // (an iron cuff, flared at the elbow)
          next(0.02);
          o.shell(A, [[1.6, 2.9, 2.9], [4, 2.2, 2.3], [8.4, 2, 2.1]], M.Mail, 0, 7);
        }
        next(0.04);
        hand(o, F, s, K, H);
      }
    }
    if (has(`thigh${s}`)) bone(F[`thigh${s}`], LONG.thigh, 1.45, 1.9, 2.05);
    if (has(`shin${s}`)) {
      bone(F[`shin${s}`], LONG.shin, 1.35, 2, 1.5);
      const A = F[`shin${s}`];
      if (K.who === 'champion' || (s === 'R' && ((plain && K.n === 0) || (K.who === 'archer' && K.n === 2))) || (s === 'L' && K.who === 'boneward')) {
        // THE GREAVE: a rusted shell on the front of his shin, its strap
        next(0.05);
        const row = (z: number, r: number): V3[] => [-1.25, -0.65, 0, 0.65, 1.25].map((a) => at(A, [Math.cos(a) * r + 0.2, Math.sin(a) * r, z]));
        o.cloth([row(1, 2.6), row(3, 2.9), row(6.5, 2.5), row(10.6, 2.2)], M.Mail);
      }
      if ((s === 'L' && plain && K.n !== 1) || (plain && K.n === 2) || (s === 'R' && K.who === 'boneward')) {
        // THE SHACKLE, broken, three links trailing from it
        next(0.06);
        const ring = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return at(A, [Math.cos(a) * 2.5, Math.sin(a) * 2.5, LONG.shin - 2.6]); });
        o.rod(ring, Array(9).fill(0.95), M.Rust, 5);
        if (s === 'L' || big) {
          let p = at(A, [-2.6, 0.6, LONG.shin - 2.4]);
          for (let i = 0; i < 3; i++) {
            next(i % 2 ? 0.16 : 0.02);
            // (hanging from the ring, then lying on the floor behind him)
            const q: V3 = [p[0] - 1.5 + H.wind[0] * 1.2, p[1] + 1.2 + H.wind[1], Math.max(0.6, p[2] - (i ? 1 : 2.2))];
            o.rod([p, q], [0.95, 0.95], M.Mail, 4);
            p = add(q, sub(q, p), 0.25);
          }
        }
      }
    }
    if (has(`foot${s}`)) {
      const A = F[`foot${s}`];
      next(0.04);
      // (a big flat foot: heel, arch, three long toes)
      o.ball(A, [-1.2, 0, -0.9], [1.9, 1.5, 1.4], B, 6, 4);
      for (let i = -1; i <= 1; i++) o.rod([at(A, [0, i * 0.7, -0.4]), at(A, [3.4, i * 1.3 + y * 0.2, -1.1]), at(A, [6.8 - Math.abs(i) * 0.9, i * 1.9 + y * 0.3, -1.7])], [1.05, 0.9, 0.7], B, 5);
    }
  }
  o.part = 'air';
  if (H.swept && H.swept.length > 1) {
    // (the air the blade has torn: broken sheets behind it, palest at the blade, gone in two pictures)
    const n = H.swept.length;
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j < 5; j++) {
      const age = 1 - (i + 0.5) / (n - 1), r = (q: number): number => REACH[K.who] * (0.6 + 0.4 * (q / 5));
      if (hash(i >> 1, j, 21) < age * 0.85 + (4 - j) * 0.1) continue;
      next(0.4 - age * 0.9);
      const a = H.swept[i], b = H.swept[i + 1];
      o.quad(at(a, [0, 0, r(j)]), at(a, [0, 0, r(j + 1)]), at(b, [0, 0, r(j + 1)]), at(b, [0, 0, r(j)]), M.Air);
    }
  }
  if (has('arms') && !H.noArms) (archer ? bow : K.who === 'boneward' ? spear : K.who === 'champion' ? greatsword : sword)(o, F, K, H, next);
  if (K.who === 'boneward' && has('shield')) tower(o, F.shield, H, next);
  return BIG[K.who] === 1 ? o : o.grow(BIG[K.who]);
}

type Next = (k?: number) => void;
function hand(o: Solid, F: Places, s: 'R' | 'L', K: Look, H: How): void {
  const A = F[`fore${s}`], holds = !H.dead && !H.noArms && (bowman(K.who) ? s === 'L' : s === 'R');
  if (holds) {
    // (closed round the haft: the palm behind it, the fingers over it)
    const T = F.arms, fa = norm(sub(A.z, mul(T.z, dot(A.z, T.z))), T.x), sd = cross(T.z, fa);
    const G: Fr = { o: T.o, x: fa, y: sd, z: T.z };
    o.rod([at(A, [0, 0, 9.6]), at(G, [-1.4, 0, 0])], [1.3, 1.5], M.Bone, 5);
    o.box(G, [-1.2, 0, 0], [0.8, 1.4, 2], M.Bone);
    for (let i = -1; i <= 1; i++) o.rod([at(G, [-0.6, 1.7, i * 1.5]), at(G, [1.4, 1, i * 1.5]), at(G, [1.2, -1.4, i * 1.5])], [0.75, 0.75, 0.6], M.Bone, 4);
    return;
  }
  const pull = bowman(K.who) && s === 'R' && H.draw + H.arrow > 0;
  o.box(A, [0, 0, 10.9], [0.8, 1.5, 1.2], M.Bone);
  // (three fingers and a thumb, hanging a little curled; hooked round the string)
  const c = pull ? 1.9 : 0.8;
  for (let i = -1; i <= 1; i++) o.rod([at(A, [0, i * 1.2, 11.8]), at(A, [c * 0.4, i * 1.6, 13.4]), at(A, [c * 1.3, i * 1.5, pull ? 13.2 : 15])], [0.75, 0.7, 0.55], M.Bone, 4);
  o.rod([at(A, [0.4, s === 'L' ? -1.6 : 1.6, 10.8]), at(A, [1.8, s === 'L' ? -2.2 : 2.2, 12.6])], [0.7, 0.5], M.Bone, 4);
}
function sword(o: Solid, F: Places, _K: Look, _H: How, next: Next): void {
  const T = F.arms;
  next(-0.02);
  o.least = 0.42;
  const e = (i: number, side: 1 | 2, th: number): V3 => at(T, [BLADE[i][side] * 1.22, th, BLADE[i][0] + 0.4]);
  const mid = (i: number, th: number): V3 => at(T, [(BLADE[i][1] + BLADE[i][2]) / 2, th, BLADE[i][0] + 0.4]);
  for (let i = 0; i + 1 < BLADE.length; i++) for (const th of [-1, 1]) {
    // (a ridge down its middle: two planes a side, the edge ground bright)
    o.k = -0.02 - 0.05 * hash(i >> 2, th, 3);
    o.quad(mid(i, th * 0.75), e(i, 2, 0), e(i + 1, 2, 0), mid(i + 1, th * 0.75), M.Rust);
    o.k = 0.22;
    o.quad(mid(i, th * 0.75), e(i, 1, 0), e(i + 1, 1, 0), mid(i + 1, th * 0.75), i === 4 ? M.Rust : M.Mail);
  }
  o.least = 0;
  next(0.05);
  o.rod([at(T, [-4.2, 0, 1.4]), at(T, [0, 0, 1]), at(T, [4.4, 0, 1.8])], [0.9, 1.1, 0.8], M.Mail, 5);
  o.rod([at(T, [0, 0, -3.4]), at(T, [0, 0, 1])], [0.8, 0.8], M.Wood, 5);
  o.ball(T, [0, 0, -4.2], [1.3, 1.3, 1.2], M.Mail, 6, 4);
}
/** Where the bow's string is held, his own lengths. */
export const nockOf = (F: Places, draw: number, pull?: V3): V3 => (draw > 0.02 && pull ? pull : at(F.arms, [-6, 0, 0]));
function bow(o: Solid, F: Places, _K: Look, H: How, next: Next): void {
  const T = F.arms, d = H.draw;
  const HB = _K.who === 'marksman' ? 27 : BOW_HALF, big = HB > BOW_HALF;
  const limb = (z: number): V3 => { const k = Math.abs(z) / HB; return at(T, [1.6 - (8 + 5.5 * d) * k * k + (k > 0.88 ? (k - 0.88) * 22 : 0), 0, z * (1 - 0.1 * d)]); };
  next(0.06);
  const zs = [-1, -0.9, -0.72, -0.5, -0.25, 0, 0.25, 0.5, 0.72, 0.9, 1].map((k) => k * HB);
  o.rod(zs.map(limb), [0.6, 0.8, 1, 1.15, 1.2, 1.3, 1.2, 1.15, 1, 0.8, 0.6].map((r) => r * (big ? 1.35 : 1)), M.Wood, 6);
  if (big) {
    // (THE GREAT BOW: horn at its ends, red cord at its grip and on its limbs)
    next(0.06);
    for (const s of [-1, 1]) o.rod([limb(s * HB * 0.86), limb(s * HB * 0.95), add(limb(s * HB), T.x, 1.6)], [1.35, 1.2, 0.4], M.Bone, 6);
    for (const z of [-3.6, 3.6, -17, 17]) o.rod([limb(z - 1.4), limb(z + 1.4)], [2.05, 2.05], M.Red, 6);
  }
  next(0.1);
  for (const z of [-8.5, 8.5]) o.rod([limb(z - 1.2), limb(z + 1.2)], [1.6, 1.6], M.Bone, 6);
  const nock = H.pull && d > 0.02 ? H.pull : at(T, [-5.6, 0, 0]);
  for (const e of [limb(-HB), limb(HB)]) { const n = Math.ceil(len(sub(nock, e)) * 1.3); for (let i = 1; i < n; i++) o.mark(mix3(e, nock, i / n), M.Shaft, 4, 1, 1, 0.8 + 60 * 0); }
  if (H.arrow > 0) {
    const to = H.arrow === 2 ? at(F.foreR, [-9, 3, 16]) : at(T, [1.8, 0.4, 1]), from = H.arrow === 2 ? at(F.foreR, [1, 0, 12.6]) : nock;
    const w = norm(sub(to, from)), tip = add(from, w, big ? 28 : 23);
    next(0.12);
    o.rod([from, tip], [0.62, 0.62], M.Shaft, 4);
    o.rod([add(tip, w, -0.5), add(tip, w, 1), add(tip, w, 4)], [0.6, 1.5, 0.1], M.Mail, 4);
    next(0.1);
    const u = norm(cross(w, [0.2, 0.9, 0.3]));
    for (const s of [-1, 1]) o.quad(add(from, w, 0.6), add(add(from, u, s * 1.9), w, 0), add(add(from, u, s * 1.7), w, 4), add(from, w, 5), M.Red);
  }
}
/** THE MAIL COLLAR: a ring of rusted mail lying over his shoulders, its hem in rags. */
function mail(o: Solid, C: Fr, next: Next): void {
  next(0.02);
  const n = 16;
  const ring = (r: number, z: number, rag = 0): V3[] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2, t = rag * hash(i % n, 4, 2); return at(C, [Math.cos(a) * r * 0.72 - 0.2, Math.sin(a) * r * 1.12, z - t]); });
  const R = [ring(3.6, 15.6), ring(5.6, 14.8), ring(7.6, 13), ring(8, 10.6, 3)];
  for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) {
    if (i === 2 && hash(j, 7, 1) < 0.22) continue;
    o.k = ((i + j) % 2 ? 0.1 : -0.05);
    o.quad(R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j], hash(i, j, 8) < 0.3 ? M.Rust : M.Mail);
  }
}
/** THE PRISONER'S RAG: teal, over his left shoulder and down across his ribs. */
function sash(o: Solid, C: Fr, H: How, next: Next): void {
  next(0.02);
  const P: [V3, number][] = [[[-5, -1.6, 3.4], 3], [[-5.8, 2.4, 8.6], 3.6], [[-2.4, 6.4, 14.4], 3.8], [[2, 6, 14.6], 3.8], [[6, 2, 9.4], 3.8], [[5.6, -2.4, 4.2], 3.4], [[5 + H.wind[0] * 3, -4.6 + H.wind[1] * 3, -0.6], 2.4]];
  const rows = P.map(([p, w], i) => { const t = norm(sub(P[Math.min(6, i + 1)][0], P[Math.max(0, i - 1)][0])), nrm = norm([p[0], p[1] * 0.5, 0.2]), a = cross(t, nrm); return [-0.5, 0, 0.5].map((k) => at(C, add(add(p, a, k * w), nrm, 0.5 - Math.abs(k)))); });
  o.cloth(rows, M.Teal, (i, j) => i === 5 && j === 0);
}
/** THE SCRAP AT HIS HIPS: a cord of it round him, a torn tail before and one behind, blown by `wind`. */
function rags(o: Solid, F: Places, K: Look, H: How, next: Next): void {
  const P = F.pelvis, archer = bowman(K.who), m = archer || K.who === 'champion' ? M.Red : M.Teal;
  if (K.who === 'champion') {
    // (a skirt of mail in four hanging leaves, over the rags)
    for (let q = 0; q < 4; q++) {
      next(0.02 * (q % 2));
      const a0 = q * 90 - 40;
      const row = (r: number, z: number, rag: number): V3[] => [0, 1, 2, 3].map((j) => { const a = (a0 + j * 26) * D; return at(P, [Math.cos(a) * r * 0.95, Math.sin(a) * r * 1.25, z - rag * hash(j, q, 6)]); });
      const R = [row(4.4, 3.4, 0), row(5.6, 0.4, 0), row(6.6, -3.4, 0), row(7.2, -7, 2.6)];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { o.k = (i + j) % 2 ? 0.18 : 0.05; o.quad(R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j], hash(i + q, j, 8) < 0.2 ? M.Rust : M.Mail); }
    }
  }
  next(0.03);
  const n = 12;
  const ring = (k: number, z: number): V3[] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return at(P, [Math.cos(a) * 3.6 * k - 0.2, Math.sin(a) * 5.6 * k, z + 0.5 * Math.sin(a * 2)]); });
  o.cloth([ring(1, 3), ring(1.12, 0.8)], m);
  const tail = (front: 1 | -1, long: number, wide: number, seed: number): void => {
    next(front > 0 ? 0.04 : 0);
    const cols = 5, rowsN = 5, lay = H.flat;
    const rows: V3[][] = [];
    for (let i = 0; i <= rowsN; i++) {
      const k = i / rowsN;
      rows.push(Array.from({ length: cols }, (_, j) => {
        const s = j / (cols - 1) - 0.5;
        const top = at(P, [front * 3.9 - 0.2 - front * Math.abs(s) * 1.6, s * wide * 1.9, 1.2]);
        const fold = Math.sin(s * 9 + seed + k * 2) * 0.9 * k;
        // (it hangs straight down whatever his hips do, and is blown; off his thighs in front)
        const rag = i === rowsN ? -hash(j, seed, 9) * long * 0.34 : 0;
        const by = add(add(mul(way(P, [front, 0, 0]), (0.8 + 1.6 * k + fold) * (1 - lay)), mul(H.wind, k * k * long * 0.75)), [0, 0, 1], -(k * long + rag) * Math.max(0.15, 1 - 0.55 * Math.min(1, len(H.wind) * 0.8)) * (1 - lay * 0.9));
        const p = add(top, by);
        return [p[0], p[1], Math.max(0.3, p[2])];
      }));
    }
    o.cloth(rows, m, (i, j) => i === rowsN - 1 && hash(j, seed, 3) < 0.3);
  };
  tail(1, archer ? 9 : 11.5, 4.6, 1 + K.n * 3);
  tail(-1, (archer ? 8 : 9.5) + (K.n === 1 ? 4 : 0), 4.8, 2 + K.n * 5);
}
/** THE ARCHER'S HOOD, on his skull; `hood` 1: fallen back on his shoulders. */
function hood(o: Solid, F: Places, K: Look, H: How, next: Next): void {
  const mk = K.who === 'marksman';
  next(mk ? -0.13 : 0);
  // (it stands about the skull, open before the face, a peak hanging behind; falling back it goes down behind his neck)
  const S = turned(F.skull, [-2, 0, 3], -88 * H.hood, 0, 0);
  const q = (p: V3): V3 => at(S, sub(p, [-2, 0, 3]));
  const cols = 9, rows: V3[][] = [];
  for (let i = 0; i <= 6; i++) {
    const k = i / 6;
    // (from the edge round his face, back over the crown, to the peak)
    // (the archer's lies close on the bone, short behind, its point hanging on his neck; the marksman's is a great one)
    const R = mk ? 8.2 : 7.3;
    const x = (mk ? 6.2 : 3.4) - k * (mk ? 16 : 11.6), r = k < 0.2 ? R - 0.8 + k * 4 : k < 0.7 ? R : R * Math.max(0, 1 - (k - 0.7) / 0.3) ** 0.7 + 0.3, drop = Math.max(0, k - 0.6) * (mk ? 13 : 9);
    rows.push(Array.from({ length: cols }, (_, j) => { const a = (j / (cols - 1) - 0.5) * Math.PI * 1.42; return q([x - Math.abs(Math.sin(a)) ** 3 * 1.6 * (1 - k), Math.sin(a) * r * 1.0, 7.4 + Math.cos(a) * r * 1.06 - drop + (i === 0 && K.n !== 1 ? 0.6 * Math.sin(j * 2.3) : 0)]); }));
  }
  o.cloth(rows, M.Red, (i, j) => K.n === 1 && ((i === 2 && (j === 2 || j === 3)) || (i === 3 && j === 2) || (i === 0 && j === 6)));
  next(0.14);
  o.rod(rows[0], Array(cols).fill(mk ? 1.15 : 0.75), mk ? M.Mail : M.Red, 4);
}
/** HIS MANTLE: over both shoulders to the elbow, longest behind, in rags; the quiver on his back. */
function mantle(o: Solid, F: Places, K: Look, H: How, next: Next): void {
  const C = F.chest;
  const n = 14;
  const rows: V3[][] = [];
  // (the archer's is only the hood's own collar, torn, round his neck: ribs, spine and arms are bare below it)
  const mk = K.who === 'marksman';
  for (let i = 0; i <= 4; i++) {
    const k = i / 4;
    rows.push(Array.from({ length: n + 1 }, (_, j) => {
      const a = (j / n) * Math.PI * 2, back = (1 - Math.cos(a)) / 2;
      const long = mk ? 5 + back * (K.n === 1 ? 7 : 10) + (i === 4 ? hash(j % n, 5, K.n) * 4.5 : 0) : 0.6 + back * 0.8 + (i === 4 ? hash(j % n, 5, K.n) * 2.6 : 0);
      const r = 3.6 + (mk ? 5.6 : 2.7) * Math.sqrt(k);
      const p = at(C, [Math.cos(a) * r * 0.86 - 0.8 - back * k * 1.4, Math.sin(a) * r * 1.16 * (1 + H.open * 0.3 * k), 15.8 - k * k * 3 - Math.sin(j * 2.6) * 0.4 * k]);
      const w = add(add(p, [0, 0, -1], k * k * long), H.wind, k * k * (3 + back * 9));
      return [w[0], w[1], Math.max(0.4, w[2])];
    }));
  }
  next(K.who === 'marksman' ? -0.12 : 0.02);
  const one = K.n === 2 && K.who === 'archer';
  o.cloth(rows, M.Red, (i, j) => (i === 3 && hash(j, 3, K.n) < 0.28) || (one && i >= 1 && j >= 8 && j <= 12) || (i >= 2 && (j === 0 || j === n - 1)));
  next(0.02);
  const Q = turned(C, [-6.6, -2.4, 8], -6, 24, 0);
  o.rod([at(Q, [0, 0, -7]), at(Q, [0, 0, 6.5])], [1.9, 2.5], M.Wood, 7);
  next(0.12);
  o.rod(Array.from({ length: 8 }, (_, i) => at(Q, [Math.cos((i / 7) * 6.283) * 2.4, Math.sin((i / 7) * 6.283) * 2.4, 6.3])), Array(8).fill(0.7), M.Mail, 4);
  for (let i = 0; i < 3; i++) { const b = at(Q, [(i - 1) * 1.2, (i % 2) * 1.4 - 0.7, 6]), t = at(Q, [(i - 1) * 1.7, (i % 2) * 2 - 1, 10.5 + i * 0.7]); o.rod([b, t], [0.45, 0.45], M.Shaft, 4); o.k = 0.2; o.rod([mix3(b, t, 0.55), t], [1.05, 0.9], M.Red, 4); }
}
// --- THE BIG ONES' IRON --------------------------------------------------------------------------------------------------
/** THE CHAMPION'S GREAT HELM: a riveted iron box over all his skull, a slit two coals look out of, a cross of rust, a ragged crest. */
function greathelm(o: Solid, S: Fr, H: How, next: Next): void {
  next(0.07);
  o.shell(S, [[-3.4, 7, 6.6, -0.2], [2, 7.6, 7, 0], [8.6, 7.7, 7.1, 0], [14.6, 6.6, 6.2, -0.4]], M.Mail, 0.86, 16);
  next(0.1);
  o.shell(S, [[14.6, 6.6, 6.2, -0.4], [15.6, 0.1, 0.1, -0.4]], M.Mail, 0.86, 16);
  // (its hem and its brow band, the cross down its face: rusted)
  next(0.06);
  o.shell(S, [[-3.8, 7.5, 7.1, -0.2], [-2, 7.7, 7.2, -0.2]], M.Rust, 0.86, 16);
  o.shell(S, [[8, 8.2, 7.6, 0], [9.8, 8, 7.4, 0]], M.Rust, 0.86, 16);
  o.box(S, [8.1, 0, 3.2], [0.45, 0.85, 6.2], M.Rust);
  next(-0.9);
  for (const y of [-1, 1]) o.box(S, [8, y * 3.6, 6.3], [0.55, 2.6, 0.95], M.Void);
  if (H.glow > 0.05) for (const y of [-1, 1]) o.mark(at(S, [8.6, y * 3, 6.2]), M.Pink, H.glow > 1.4 ? 5 : H.glow > 0.5 ? 3 : 1, H.glow > 1.4 ? 3 : 2, 1, 1.2, M.Void);
  // (the holes he breathed through)
  for (const [y, z] of [[2.4, 2.6], [4.4, 2.6], [3.4, 0.6], [-2.4, 2.6], [-4.4, 2.6], [-3.4, 0.6]]) o.mark(at(S, [8, y, z]), M.Void, 0, 1, 1, 0.8);
  // (a dent on its left side, a hammer's)
  next(-0.22);
  o.ball(S, [2.4, 6.3, 11], [2.2, 0.9, 1.9], M.Mail, 6, 4);
  // THE CREST: what is left of the red hair, blown back
  next(0.04);
  const comb = (up: number, back: number): V3[] => Array.from({ length: 8 }, (_, i) => { const k = i / 7; return add(at(S, [6 - k * 13.4, 0, 15 - k * k * 2.6 + up * (0.55 + 0.45 * Math.sin(k * 3) + 0.5 * hash(i, 4, 13) * (up > 1 ? 1 : 0))]), add(mul(way(S, [-1, 0, 0]), back * (0.6 + k)), mul(H.wind, up * 0.7))); });
  for (const y of [-0.7, 0.7]) o.cloth([comb(0, 0).map((p) => add(p, S.y, y)), comb(3, 0.8), comb(6.4, 3.2)], M.Red, (i, j) => i === 1 && hash(j, 3, 13) < 0.25);
}
/** THE BONEWARD'S HORNED HELM: a dark iron cap low on his brow, a rusted rim, a bar over his nose, two great horns, one broken short. */
function horned(o: Solid, S: Fr, next: Next): void {
  next(0);
  o.ball(S, [-0.7, 0, 7.4], [7.7, 7.2, 7.4], M.Mail, 12, 9, (q) => q[2] < 7);
  next(0.12);
  o.shell(S, [[6.4, 8, 7.4, -0.6], [8.4, 8, 7.4, -0.6]], M.Rust, 0.1, 14);
  o.rod([at(S, [7.2, 0, 8]), at(S, [8.2, 0, 2.8])], [1.1, 0.8], M.Rust, 4);
  for (const y of [-1, 1]) {
    next(0.05);
    o.rod([at(S, [-0.6, y * 6.2, 9.6]), at(S, [-0.6, y * 8.2, 10])], [2.5, 2.3], M.Rust, 7);
    const horn: V3[] = [[-0.6, y * 7.6, 9.8], [0, y * 11, 11], [1.2, y * 12.8, 14.4], [2.6, y * 12.6, 18.4], [3.8, y * 11.2, 21.6]];
    next(0.03);
    if (y > 0) o.rod(horn.slice(0, 3).map((p) => at(S, p)), [2.1, 1.7, 1.2], M.Tooth, 7);
    else o.rod(horn.map((p) => at(S, p)), [2.1, 1.75, 1.3, 0.8, 0.1], M.Tooth, 7);
  }
}
/** THE CHAMPION'S BREASTPLATE: iron over his ribs, stove in on the left so that they show, a rusted gorget. */
function plate(o: Solid, C: Fr, _H: How, next: Next): void {
  next(0.1);
  o.shell(C, [[0.4, 5, 6.2], [4, 6, 7.2], [8.4, 6.6, 7.8], [12.6, 5, 7]], M.Mail, 0.12, 14, (a, i) => i < 2 && a > 18 && a < 92 && !(i === 1 && a > 76));
  next(0.1);
  o.rod([at(C, [6.5, 0.4, 1.4]), at(C, [7.2, 0.3, 7.6]), at(C, [5.6, 0, 12.8])], [0.5, 0.7, 0.4], M.Mail, 4);
  next(0.04);
  o.shell(C, [[12.4, 5.4, 6.8], [15.6, 4, 4.6]], M.Rust, 0, 12);
}
/** A SHOULDER OF IRON: three plates lapping down his arm. */
function pauldron(o: Solid, A: Fr, C: Fr, y: number, k: number, next: Next): void {
  const G: Fr = { o: at(A, [0, 0, 0]), x: C.x, y: C.y, z: C.z };
  for (const [i, dz, r] of [[0, 1.4, 4.1], [1, -0.9, 4.3], [2, -3, 3.9]] as const) {
    next(0.1 - i * 0.07);
    o.ball(G, [0, y * (0.6 + i * 0.75) * k, dz * k], [r * k, r * 0.94 * k, 2.7 * k], M.Mail, 9, 5, (q) => q[2] < dz * k - 1.1 * k);
  }
  next(0.1);
  o.ball(G, [0, y * 2 * k, 3.7 * k], [0.9, 0.9, 0.9], M.Rust, 5, 4);
}
/** A CLOAK THAT WEIGHS: from both shoulders to his heels, in deep folds, its hem in rags; it hangs, is dragged, and is thrown by `wind`. */
function cloak(o: Solid, C: Fr, K: Look, H: How, next: Next): void {
  const cols = 9, rowsN = 7, long = 37, champ = K.who === 'champion';
  const down: V3 = [0, 0, -1], back = norm([-C.x[0], -C.x[1], 0.02], [-1, 0, 0]), blow = Math.min(1, len(H.wind) * 0.75);
  const rows: V3[][] = [];
  for (let i = 0; i <= rowsN; i++) {
    const k = i / rowsN;
    rows.push(Array.from({ length: cols }, (_, j) => {
      const s = (j / (cols - 1)) * 2 - 1;
      const top = at(C, [-3.4 - 2.4 * (1 - s * s) + (Math.abs(s) > 0.9 ? 1.6 : 0), s * 8.4, 13.6 - Math.abs(s) * 0.7]);
      const fold = Math.cos(j * Math.PI) * (0.5 + 1.6 * k);
      const rag = i === rowsN ? -5 * hash(j, 3, champ ? 4 : 8) : 0;
      const p = add(add(add(add(top, down, (k * long + rag) * (1 - 0.5 * blow * k)), back, 1.6 + 5 * k + fold), C.y, s * 3.2 * k), H.wind, k * k * long * 0.62);
      return [p[0], p[1], Math.max(0.35 + 0.25 * (j % 2), p[2])] as V3;
    }));
  }
  next(champ ? -0.06 : -0.13);
  o.cloth(rows, M.Red, (i, j) => (i === rowsN - 1 && hash(j, 6, 5) < 0.3) || (i === 4 && j === (champ ? 5 : 2)));
  next(0.12);
  for (const y of [-1, 1]) o.ball(C, [-1.2, y * 7.4, 13.8], [1.5, 1.5, 1.4], M.Rust, 6, 4);
}
/** THE GREAT SWORD: as long as he is to the ribs, broad, chewed along both edges, rust in its fuller. */
function greatsword(o: Solid, F: Places, _K: Look, _H: How, next: Next): void {
  const T = F.arms, B: readonly (readonly [number, number, number])[] = [[3, 3.1, -3.1], [9, 3.2, -3.2], [10, 2, -3.2], [11.6, 3.2, -3.1], [18, 3.1, -3.1], [19, 3, -1.9], [20.6, 3, -3], [27, 2.9, -2.9], [28, 1.8, -2.8], [29.6, 2.8, -2.7], [35, 2.4, -2.3], [40, 0.2, -0.2]];
  next(-0.02);
  o.least = 0.44;
  for (let i = 0; i + 1 < B.length; i++) for (const th of [-1, 1]) for (const e of [1, 2] as const) {
    const g = (q: number, w: number, t: number): V3 => at(T, [B[q][e] * w, t * th, B[q][0]]);
    o.k = -0.1 - 0.14 * hash(i, e, th + 3);
    o.quad(at(T, [0, 0.5 * th, B[i][0]]), g(i, 0.34, 0.95), g(i + 1, 0.34, 0.95), at(T, [0, 0.5 * th, B[i + 1][0]]), M.Rust);
    o.k = 0.08 + 0.12 * hash(i, e, th + 5) - (e === 2 ? 0.14 : 0);
    o.quad(g(i, 0.34, 0.95), g(i, 1, 0), g(i + 1, 1, 0), g(i + 1, 0.34, 0.95), hash(i, e, 31) < 0.18 ? M.Rust : M.Mail);
  }
  o.least = 0;
  next(0.05);
  o.rod([at(T, [-7.4, 0, 3.4]), at(T, [0, 0, 2]), at(T, [7.4, 0, 3.4])], [1.3, 1.5, 1.3], M.Rust, 6);
  o.rod([at(T, [0, 0, -7.4]), at(T, [0, 0, 2])], [0.95, 0.95], M.Wood, 6);
  o.ball(T, [0, 0, -8.4], [1.9, 1.9, 1.8], M.Mail, 7, 5);
}
/** THE SPEAR: an ash shaft, a long leaf of iron, a rag of teal under it, a spike at its foot. */
function spear(o: Solid, F: Places, _K: Look, H: How, next: Next): void {
  const T = F.arms;
  next(0.04);
  o.rod([at(T, [0, 0, -19]), at(T, [0, 0, 24])], [0.95, 0.95], M.Wood, 6);
  next(0.1);
  o.rod([at(T, [0, 0, -23]), at(T, [0, 0, -18.4])], [0.2, 1.3], M.Mail, 5);
  o.rod([at(T, [0, 0, 21.4]), at(T, [0, 0, 24.6])], [1.5, 1.3], M.Rust, 6);
  o.least = 0.5;
  for (const e of [-1, 1]) for (const th of [-1, 1]) {
    o.k = e > 0 ? 0.16 : -0.06;
    o.tri(at(T, [0, 0.9 * th, 24]), at(T, [2.7 * e, 0, 27]), at(T, [0, 0.7 * th, 28]), M.Mail);
    o.tri(at(T, [0, 0.7 * th, 28]), at(T, [2.7 * e, 0, 27]), at(T, [0, 0, 34]), M.Mail);
    o.tri(at(T, [0, 0.9 * th, 24]), at(T, [0, 0.7 * th, 28]), at(T, [0, 0, 34]), M.Mail);
  }
  o.least = 0;
  next(0);
  const a = at(T, [0, 0, 22]), hang = (k: number, w: number): V3[] => [-1, 1].map((s) => { const p = add(add(add(a, T.x, s * w), [0, 0, -1], k * 6), H.wind, k * k * 7); return [p[0], p[1], Math.max(0.3, p[2])] as V3; });
  o.cloth([hang(0, 1), hang(0.5, 1.7), hang(1, 0.7)], M.Teal);
}
/** What is burnt into the door: a man with his arms up behind a gate. */
const SIGN = ['#...#', '#...#', '.#.#.', '..#..', '.###.', '#.#.#', '..#..', '.#.#.', '#...#'];
/** THE CELL DOOR, torn out of its wall: five black planks as tall as he, a hand thick; three iron straps across it, the lowest bent; in its upper
 *  third a small barred window he looks through; the sign burnt into it below; a hinge on one side with a lump of the wall still in it, one lower
 *  corner split away. Behind: two ledges and the bar he holds it by. */
const PANE = { w: 5.8, lo: 10, hi: 19.4 } as const;
function tower(o: Solid, S: Fr, H: How, next: Next): void {
  const W = SHIELD.wide, T = SHIELD.high, N = 5, TH = 1.5, w = (2 * W) / N, zs = 30;
  // (each plank its own length and its own lean; the split corner: how high the wood begins there)
  const top = [-0.4, -1.4, 0, -0.8, -2.2], foot = [0, 0.4, 0, 3.2, 10.5];
  const P = (y: number, z: number, x: number): V3 => at(S, [x, y, z]);
  for (let b = 0; b < N; b++) {
    const y0 = -W + b * w + 0.12, y1 = y0 + w - 0.24, sink = (hash(b, 1, 7) - 0.5) * 0.7;
    next();
    const z0 = -T + foot[b], z1 = T + top[b], n = Math.round(((z1 - z0) / (2 * T)) * zs), cols = 4;
    const rag = (c: number): number => (foot[b] > 1 ? (hash(b, c, 11) - 0.35) * 3.4 + (b === 4 ? (cols - c) * -1.1 : 0) : 0);
    const G = (c: number, i: number): [number, number] => { const lo = z0 + rag(c); return [y0 + ((y1 - y0) * c) / cols, lo + ((z1 - lo) * i) / n]; };
    for (const face of [1, -1]) for (let c = 0; c < cols; c++) for (let i = 0; i < n; i++) {
      const q = [G(c, i), G(c + 1, i), G(c + 1, i + 1), G(c, i + 1)], my = (q[0][0] + q[2][0]) / 2, mz = (q[0][1] + q[2][1]) / 2;
      if (Math.abs(my) < PANE.w && mz > PANE.lo && mz < PANE.hi) continue;
      // (the grain: long streaks; a knot; the wood charred round the sign)
      const char = face > 0 && Math.abs(my) < 6.4 && mz > -12 && mz < 5;
      o.k = (hash(b * 5 + c, i >> 3, 5) - 0.5) * 0.22 + (b % 2 ? -0.04 : 0.05) - (char ? 0.12 : 0) - (face < 0 ? 0.02 : 0);
      o.quad(...(q.map(([y, z]) => P(y, z, sink + face * TH)) as [V3, V3, V3, V3]), M.Oak);
    }
    // (the planks' own edges: pale where the wood is torn)
    o.k = 0.1;
    for (const c of [0, cols]) for (let i = 0; i < n; i++) { const a = G(c, i), d = G(c, i + 1); if (Math.abs(a[0]) < PANE.w && a[1] > PANE.lo - 0.6 && a[1] < PANE.hi) continue; o.quad(P(a[0], a[1], sink - TH), P(d[0], d[1], sink - TH), P(d[0], d[1], sink + TH), P(a[0], a[1], sink + TH), M.Oak); }
    for (let c = 0; c < cols; c++) for (const i of [0, n]) { const a = G(c, i), d = G(c + 1, i); o.k = i || foot[b] < 1 ? 0.14 : 0.42; o.quad(P(a[0], a[1], sink - TH), P(d[0], d[1], sink - TH), P(d[0], d[1], sink + TH), P(a[0], a[1], sink + TH), foot[b] > 1 && !i ? M.Wood : M.Oak); }
  }
  // THE WINDOW: an iron frame, three bars, one of them bent
  next(0.08);
  const F0: V3[] = [P(-PANE.w, PANE.lo, 0), P(PANE.w, PANE.lo, 0), P(PANE.w, PANE.hi, 0), P(-PANE.w, PANE.hi, 0)];
  for (let i = 0; i < 4; i++) o.rod([add(F0[i], S.x, 1), add(F0[(i + 1) % 4], S.x, 1)], [1.25, 1.25], M.Rust, 4);
  next(0.16);
  for (const y of [-4.9, -1.05, 3.1]) o.rod([P(y, PANE.lo, 0.6), P(y + (y > 2 ? 0.8 : 0), (PANE.lo + PANE.hi) / 2, 1.4), P(y, PANE.hi, 0.6)], [0.62, 0.62, 0.62], M.Mail, 5);
  // THE STRAPS: flat iron right across, nailed; the lowest torn half off and bent out
  const strap = (z: number, slant: number, y0: number, y1: number, bent: number): void => {
    next(0.06);
    const n = 8, E = (i: number, up: number): V3 => { const y = y0 + ((y1 - y0) * i) / n, k = Math.max(0, (i / n - 0.6) / 0.4); return P(y, z + slant * (y / W) + up + bent * 1.6 * k * k, TH + 0.9 + bent * 4 * k * k); };
    for (let i = 0; i < n; i++) {
      o.k = 0.06 + (hash(i, z, 3) - 0.5) * 0.16;
      o.quad(E(i, -1.5), E(i + 1, -1.5), E(i + 1, 1.5), E(i, 1.5), hash(i, z, 9) < 0.4 ? M.Rust : M.Mail);
      o.k = 0.2; o.quad(E(i, 1.5), E(i + 1, 1.5), add(E(i + 1, 1.5), S.x, -1), add(E(i, 1.5), S.x, -1), M.Mail);
    }
    for (const i of [1, 4, 7]) o.mark(E(i, 0), M.Mail, 6, 1, 1, 1.4);
  };
  strap(T - 2.6, 0.5, -W - 0.8, W + 0.4, 0);
  strap(6.8, -0.8, -W - 0.8, W + 0.8, 0);
  strap(-15, 2.6, -W - 0.8, W * 0.62, 1);
  // THE SIGN, still burning in the wood
  next(0);
  o.least = 0.66;
  for (let j = 0; j < SIGN.length; j++) for (let i = 0; i < 5; i++) if (SIGN[j][i] === '#') {
    const y = (i - 2) * 1.75, z = 2.4 - j * 1.75;
    o.k = -0.3 + 0.24 * hash(i, j, 4);
    o.quad(P(y - 0.9, z - 0.95, TH + 0.75), P(y + 0.9, z - 0.95, TH + 0.75), P(y + 0.9, z + 0.95, TH + 0.75), P(y - 0.9, z + 0.95, TH + 0.75), M.Gold);
  }
  o.least = 0;
  if (!H.dead) o.lamps.push(P(0, -4.6, 1.6));
  // THE HINGE on his left, the lump of wall still in it
  next(0.05);
  o.rod([P(W - 5, 12.6, 1.4), P(W, 12.6, 1), P(W + 2.4, 12.4, 0.6)], [1.5, 1.5, 1.2], M.Rust, 5);
  o.rod([P(W + 0.9, 9.8, 0.4), P(W + 0.9, 15.4, 0.4)], [1.35, 1.35], M.Mail, 6);
  next(-0.02);
  o.box(turned({ ...S, o: P(W + 3.4, 12.6, 0) }, [0, 0, 0], 8, 10, 16), [0, 0, 0], [2.1, 1.8, 3], M.Stone, 0.72);
  next(0.08);
  o.box(turned({ ...S, o: P(W + 2.2, 8.8, 0.2) }, [0, 0, 0], -10, -20, 40), [0, 0, 0], [1.4, 1.2, 1.2], M.Stone, 0.7);
  // (behind: two ledges, and the iron bar his fist is round)
  next(0.02);
  for (const z of [6.4, -13]) o.box({ ...S, o: P(-0.6, z, -TH - 0.9) }, [0, 0, 0], [0.9, W - 1.6, 1.5], M.Oak);
  next(0.1);
  o.rod([P(0, 6.4, -TH - 1), P(0, 5, -TH - 3), P(0, -11.4, -TH - 3), P(0, -13, -TH - 1)], [0.9, 0.95, 0.95, 0.9], M.Mail, 5);
  if (H.glint) {
    // (a blow sliding off it: a white scar of light, sparks torn off sideways)
    for (let i = 0; i < 7; i++) { const t = i / 6 - 0.5; o.mark(at(S, [3, t * 11, 2 + t * 7]), M.Gold, 6, i % 2 ? 1 : 2, 1, 3); }
    for (let i = 0; i < 6; i++) o.mark(at(S, [4 + 9 * H.glint * hash(i, 1, 2), 6 + 10 * H.glint * hash(i, 2, 2), 5 + 9 * H.glint * hash(i, 3, 2)]), M.Gold, 5, 1, 1, 60);
  }
}
export const piecesAfter = (next: Next, n: number): void => { for (let i = 0; i < n; i++) next(); };
export const HOW = (P: Pose, more: Partial<How> = {}): How => ({ open: P.open, glow: P.glow, wind: P.wind, draw: P.draw, arrow: P.arrow, hood: P.hood, noArms: P.has < 0.5, dead: false, flat: 0, ...more });
/** He, at a pose. */
export function figure(P: Pose, K: Look): Solid {
  const F = solve(P, K.who);
  return build(F, K, HOW(P, { pull: at(F.foreR, [0.9, 0, 12.8]) }));
}
void D;
