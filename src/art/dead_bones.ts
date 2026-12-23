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

export type Who = 'skeleton' | 'archer';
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
  sword: norm([0.3, -0.7, -0.58]), edge: norm([0.9, 0.42, 0]), wind: [0, 0, 0], open: 0, loose: 0, glow: 1, draw: 0, arrow: 0, hood: 0, fall: [0, 0, 0, 0], sunk: 0,
};
/** THE ARCHER STANDING: the bow upright in his left hand, before him; his right hanging. */
export const ASTAND: Pose = {
  ...STAND, hips: [5, 0, -24], chest: [10, 0, -10], head: [-33, 4, 32],
  handR: [2, -11, 19], handL: [13, 7, 26], elbowL: [-0.5, 0.8, -0.5], sword: norm([0.16, 0.05, 1]), edge: norm([1, 0.25, 0]),
};

const bend = (a: V3, b: V3, la: number, lb: number, hint: V3): V3 => {
  const ab = sub(b, a), dir = norm(ab), d = clamp(len(ab), Math.abs(la - lb) + 0.5, la + lb - 0.05);
  const x = (la * la - lb * lb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, la * la - x * x));
  return add(add(a, dir, x), norm(sub(hint, mul(dir, dot(hint, dir))), [1, 0, 0]), h);
};
const reach = (a: V3, b: V3, most: number): V3 => { const v = sub(b, a), l = len(v); return l <= most ? b : add(a, v, most / l); };

/** His parts, each a place of its own: what a death throws about. */
export const PARTS = ['skull', 'jaw', 'chest', 'pelvis', 'armR', 'foreR', 'armL', 'foreL', 'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL', 'arms'] as const;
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
    const want = at(root, s === 'L' ? P.handL : P.handR);
    if (P.loose && s === (who === 'archer' ? 'L' : 'R')) top = add(top, norm(sub(want, top)), P.loose);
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
  const h = who === 'archer' ? out.foreL : out.foreR;
  out.arms = along(at(h, [0, 0, LONG.armFore + 1.2]), way(root, P.sword), way(root, P.edge));
  return out;
}

export interface Look { who: Who; n: 0 | 1 | 2 }
export interface How { open: number; glow: number; wind: V3; draw: number; arrow: number; hood: number; dead: boolean; flat: number; pull?: V3; noArms?: boolean; only?: readonly Part[]; swept?: readonly Fr[] }

/** THE SWORD'S OUTLINE: from the guard to the point, its edge and its back (what it has been hit with). */
const BLADE: readonly (readonly [number, number, number])[] = [[1.6, 2.1, -1.7], [6, 2.2, -1.8], [7, 1.1, -1.8], [8.4, 2.3, -1.8], [13, 2.5, -1.7], [13.8, 1.2, -1.7], [15, 2.6, -1.7], [19, 2.6, -1.3], [20, 1.7, -0.8], [22, 2.2, -0.7], [26.5, 0.5, 0.1]];
export const SWORD_LONG = 26.5;
export const BOW_HALF = 21;

/** All of him, his parts where they are. */
export function build(F: Places, K: Look, H: How): Solid {
  const o = new Solid();
  const has = (p: Part): boolean => !H.only || H.only.includes(p);
  let piece = 0;
  const next = (k = 0): void => { o.s = ++piece; o.k = k; };
  const archer = K.who === 'archer';
  const B = M.Bone;
  // --- the skull ---
  if (has('skull')) {
    const S = F.skull;
    const stove = K.who === 'skeleton' && K.n === 2;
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
    if (H.glow > 0.05) for (const y of [-1, 1]) {
      const e = at(S, [7.2, y * 2.65, 4.8]), wide = H.glow > 1.4 ? 3 : H.glow > 0.7 ? 2 : 1;
      o.mark(e, M.Pink, H.glow > 0.5 ? 3 : 1, wide, wide > 2 ? 2 : 1, 1.4, M.Void);
      if (H.glow > 1.4) o.mark(e, M.Pink, 5, 1, 1, 1.4, M.Void);
    }
    // (his teeth: the dark between them)
    for (let i = 0; i < 4; i++) o.mark(at(S, [7.4, (i - 1.5) * 1.75, 0.4]), M.Bone, 0, 1, 1, 0.7);
    if (!archer && K.n === 1) {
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
  if (has('jaw')) {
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
    if (!archer && K.n === 0) mail(o, C, next);
    if (!archer && K.n === 2) sash(o, C, H, next);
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
  const stump = !archer && K.n === 1;
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1;
    if (has(`arm${s}`)) bone(F[`arm${s}`], LONG.armUp, 1.3, 1.9, 1.75);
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
        next(0.04);
        hand(o, F, s, K, H);
      }
    }
    if (has(`thigh${s}`)) bone(F[`thigh${s}`], LONG.thigh, 1.45, 1.9, 2.05);
    if (has(`shin${s}`)) {
      bone(F[`shin${s}`], LONG.shin, 1.35, 2, 1.5);
      const A = F[`shin${s}`];
      if (s === 'R' && ((!archer && K.n === 0) || (archer && K.n === 2))) {
        // THE GREAVE: a rusted shell on the front of his shin, its strap
        next(0.05);
        const row = (z: number, r: number): V3[] => [-1.25, -0.65, 0, 0.65, 1.25].map((a) => at(A, [Math.cos(a) * r + 0.2, Math.sin(a) * r, z]));
        o.cloth([row(1, 2.6), row(3, 2.9), row(6.5, 2.5), row(10.6, 2.2)], M.Mail);
      }
      if ((s === 'L' && !archer && K.n !== 1) || (!archer && K.n === 2)) {
        // THE SHACKLE, broken, three links trailing from it
        next(0.06);
        const ring = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return at(A, [Math.cos(a) * 2.5, Math.sin(a) * 2.5, LONG.shin - 2.6]); });
        o.rod(ring, Array(9).fill(0.95), M.Rust, 5);
        if (s === 'L') {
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
  if (H.swept && H.swept.length > 1) {
    // (the air the blade has torn: broken sheets behind it, palest at the blade, gone in two pictures)
    const n = H.swept.length;
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j < 5; j++) {
      const age = 1 - (i + 0.5) / (n - 1), r = (q: number): number => SWORD_LONG * (0.6 + 0.4 * (q / 5));
      if (hash(i >> 1, j, 21) < age * 0.85 + (4 - j) * 0.1) continue;
      next(0.4 - age * 0.9);
      const a = H.swept[i], b = H.swept[i + 1];
      o.quad(at(a, [0, 0, r(j)]), at(a, [0, 0, r(j + 1)]), at(b, [0, 0, r(j + 1)]), at(b, [0, 0, r(j)]), M.Air);
    }
  }
  if (has('arms') && !H.noArms) (archer ? bow : sword)(o, F, K, H, next);
  return o;
}

type Next = (k?: number) => void;
function hand(o: Solid, F: Places, s: 'R' | 'L', K: Look, H: How): void {
  const A = F[`fore${s}`], holds = !H.dead && ((K.who === 'skeleton' && s === 'R') || (K.who === 'archer' && s === 'L'));
  if (holds) {
    // (closed round the haft: the palm behind it, the fingers over it)
    const T = F.arms, fa = norm(sub(A.z, mul(T.z, dot(A.z, T.z))), T.x), sd = cross(T.z, fa);
    const G: Fr = { o: T.o, x: fa, y: sd, z: T.z };
    o.rod([at(A, [0, 0, 9.6]), at(G, [-1.4, 0, 0])], [1.3, 1.5], M.Bone, 5);
    o.box(G, [-1.2, 0, 0], [0.8, 1.4, 2], M.Bone);
    for (let i = -1; i <= 1; i++) o.rod([at(G, [-0.6, 1.7, i * 1.5]), at(G, [1.4, 1, i * 1.5]), at(G, [1.2, -1.4, i * 1.5])], [0.75, 0.75, 0.6], M.Bone, 4);
    return;
  }
  const pull = K.who === 'archer' && s === 'R' && H.draw + H.arrow > 0;
  o.box(A, [0, 0, 10.9], [0.8, 1.5, 1.2], M.Bone);
  // (three fingers and a thumb, hanging a little curled; hooked round the string)
  const c = pull ? 1.9 : 0.8;
  for (let i = -1; i <= 1; i++) o.rod([at(A, [0, i * 1.2, 11.8]), at(A, [c * 0.4, i * 1.6, 13.4]), at(A, [c * 1.3, i * 1.5, pull ? 13.2 : 15])], [0.75, 0.7, 0.55], M.Bone, 4);
  o.rod([at(A, [0.4, s === 'L' ? -1.6 : 1.6, 10.8]), at(A, [1.8, s === 'L' ? -2.2 : 2.2, 12.6])], [0.7, 0.5], M.Bone, 4);
}
function sword(o: Solid, F: Places, _K: Look, _H: How, next: Next): void {
  const T = F.arms;
  next(-0.02);
  const e = (i: number, side: 1 | 2, th: number): V3 => at(T, [BLADE[i][side], th, BLADE[i][0] + 0.4]);
  const mid = (i: number, th: number): V3 => at(T, [(BLADE[i][1] + BLADE[i][2]) / 2, th, BLADE[i][0] + 0.4]);
  for (let i = 0; i + 1 < BLADE.length; i++) for (const th of [-1, 1]) {
    // (a ridge down its middle: two planes a side, the edge ground bright)
    o.k = -0.06 - 0.14 * hash(i, th, 3);
    o.quad(mid(i, th * 0.75), e(i, 2, 0), e(i + 1, 2, 0), mid(i + 1, th * 0.75), M.Rust);
    o.k = 0.16 + 0.12 * hash(i, th, 5);
    o.quad(mid(i, th * 0.75), e(i, 1, 0), e(i + 1, 1, 0), mid(i + 1, th * 0.75), i % 3 === 1 ? M.Rust : M.Mail);
  }
  next(0.05);
  o.rod([at(T, [-4.2, 0, 1.4]), at(T, [0, 0, 1]), at(T, [4.4, 0, 1.8])], [0.9, 1.1, 0.8], M.Mail, 5);
  o.rod([at(T, [0, 0, -3.4]), at(T, [0, 0, 1])], [0.8, 0.8], M.Wood, 5);
  o.ball(T, [0, 0, -4.2], [1.3, 1.3, 1.2], M.Mail, 6, 4);
}
/** Where the bow's string is held, his own lengths. */
export const nockOf = (F: Places, draw: number, pull?: V3): V3 => (draw > 0.02 && pull ? pull : at(F.arms, [-5.5, 0, 0]));
function bow(o: Solid, F: Places, _K: Look, H: How, next: Next): void {
  const T = F.arms, d = H.draw;
  const limb = (z: number): V3 => { const k = Math.abs(z) / BOW_HALF; return at(T, [1.6 - (5 + 8.5 * d) * k * k + (k > 0.88 ? (k - 0.88) * 22 : 0), 0, z * (1 - 0.1 * d)]); };
  next(0.06);
  const zs = [-1, -0.9, -0.72, -0.5, -0.25, 0, 0.25, 0.5, 0.72, 0.9, 1].map((k) => k * BOW_HALF);
  o.rod(zs.map(limb), [0.6, 0.8, 1, 1.15, 1.2, 1.3, 1.2, 1.15, 1, 0.8, 0.6], M.Wood, 6);
  next(0.1);
  for (const z of [-8.5, 8.5]) o.rod([limb(z - 1.2), limb(z + 1.2)], [1.6, 1.6], M.Bone, 6);
  const nock = H.pull && d > 0.02 ? H.pull : at(T, [-3.6, 0, 0]);
  for (const e of [limb(-BOW_HALF), limb(BOW_HALF)]) { const n = Math.ceil(len(sub(nock, e)) * 1.3); for (let i = 1; i < n; i++) o.mark(mix3(e, nock, i / n), M.Shaft, 4, 1, 1, 0.8 + 60 * 0); }
  if (H.arrow > 0) {
    const to = H.arrow === 2 ? at(F.foreR, [-9, 3, 16]) : at(T, [1.8, 0.4, 1]), from = H.arrow === 2 ? at(F.foreR, [1, 0, 12.6]) : nock;
    const w = norm(sub(to, from)), tip = add(from, w, 23);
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
  const P = F.pelvis, archer = K.who === 'archer', m = archer ? M.Red : M.Teal;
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
  next(0);
  // (it stands about the skull, open before the face, a peak hanging behind; falling back it goes down behind his neck)
  const S = turned(F.skull, [-2, 0, 3], -88 * H.hood, 0, 0);
  const q = (p: V3): V3 => at(S, sub(p, [-2, 0, 3]));
  const cols = 9, rows: V3[][] = [];
  for (let i = 0; i <= 6; i++) {
    const k = i / 6;
    // (from the edge round his face, back over the crown, to the peak)
    const x = 6.2 - k * 16, r = k < 0.2 ? 7.4 + k * 4 : k < 0.7 ? 8.2 : 8.2 * Math.max(0, 1 - (k - 0.7) / 0.3) ** 0.7 + 0.3, drop = Math.max(0, k - 0.6) * 13;
    rows.push(Array.from({ length: cols }, (_, j) => { const a = (j / (cols - 1) - 0.5) * Math.PI * 1.42; return q([x - Math.abs(Math.sin(a)) ** 3 * 1.6 * (1 - k), Math.sin(a) * r * 1.0, 7.4 + Math.cos(a) * r * 1.06 - drop + (i === 0 && K.n !== 1 ? 0.6 * Math.sin(j * 2.3) : 0)]); }));
  }
  o.cloth(rows, M.Red, (i, j) => K.n === 1 && ((i === 2 && (j === 2 || j === 3)) || (i === 3 && j === 2) || (i === 0 && j === 6)));
  next(0.14);
  o.rod(rows[0], Array(cols).fill(0.75), M.Red, 4);
}
/** HIS MANTLE: over both shoulders to the elbow, longest behind, in rags; the quiver on his back. */
function mantle(o: Solid, F: Places, K: Look, H: How, next: Next): void {
  const C = F.chest;
  const n = 14;
  const rows: V3[][] = [];
  for (let i = 0; i <= 4; i++) {
    const k = i / 4;
    rows.push(Array.from({ length: n + 1 }, (_, j) => {
      const a = (j / n) * Math.PI * 2, back = (1 - Math.cos(a)) / 2;
      const long = 5 + back * (K.n === 1 ? 7 : 10) + (i === 4 ? hash(j % n, 5, K.n) * 4.5 : 0);
      const r = 3.8 + 5.4 * Math.sqrt(k);
      const p = at(C, [Math.cos(a) * r * 0.86 - 0.8 - back * k * 1.4, Math.sin(a) * r * 1.16 * (1 + H.open * 0.3 * k), 15.8 - k * k * 3 - Math.sin(j * 2.6) * 0.4 * k]);
      const w = add(add(p, [0, 0, -1], k * k * long), H.wind, k * k * (3 + back * 9));
      return [w[0], w[1], Math.max(0.4, w[2])];
    }));
  }
  next(0.02);
  const one = K.n === 2;
  o.cloth(rows, M.Red, (i, j) => (i === 3 && hash(j, 3, K.n) < 0.28) || (one && i >= 1 && j >= 8 && j <= 12) || (i >= 2 && (j === 0 || j === n - 1)));
  next(0.02);
  const Q = turned(C, [-6.6, -2.4, 8], -6, 24, 0);
  o.rod([at(Q, [0, 0, -7]), at(Q, [0, 0, 6.5])], [1.9, 2.5], M.Wood, 7);
  next(0.12);
  o.rod(Array.from({ length: 8 }, (_, i) => at(Q, [Math.cos((i / 7) * 6.283) * 2.4, Math.sin((i / 7) * 6.283) * 2.4, 6.3])), Array(8).fill(0.7), M.Mail, 4);
  for (let i = 0; i < 3; i++) { const b = at(Q, [(i - 1) * 1.2, (i % 2) * 1.4 - 0.7, 6]), t = at(Q, [(i - 1) * 1.7, (i % 2) * 2 - 1, 10.5 + i * 0.7]); o.rod([b, t], [0.45, 0.45], M.Shaft, 4); o.k = 0.2; o.rod([mix3(b, t, 0.55), t], [1.05, 0.9], M.Red, 4); }
}
export const HOW = (P: Pose, more: Partial<How> = {}): How => ({ open: P.open, glow: P.glow, wind: P.wind, draw: P.draw, arrow: P.arrow, hood: P.hood, dead: false, flat: 0, ...more });
/** He, at a pose. */
export function figure(P: Pose, K: Look): Solid {
  const F = solve(P, K.who);
  return build(F, K, HOW(P, { pull: at(F.foreR, [0.9, 0, 12.8]) }));
}
void D;
