// THE KING'S ENTRANCE WITH HIM PAINTED ANEW: SOMETHING SITS ON HIS CHEST (the scene, its bed, its curtains, its bird, its clock: art/king_scene.ts; not one
// time or beat of it changed). Here is only what is new in it: him, the thing on him, and it again on his back, all by the painter of his fight
// (art/gking_anew.ts), one figure from the first picture to his fight's own first.
// Told in his own lengths from where his fight finds him (`FOOT`), facing down the hall: x toward us down the hall, y to his left, z up.
import { ENEMY_RIM } from './mkit';
import { edge } from './kit';
import { Solid7, paint7 } from './anew_solid';
import { FOOT, T, bedOn, down, flung, less, newStage, pillowFlying, sm as smo } from './king_scene';
import { layGrains } from './king_entrance';
import { KA_BODY as B, SWORD, at3, clamp, crownOn, hushSmall, mixn, solidOf, sq, swordOf } from './gking_anew';
import type { Extra, Hang, HushPose, KaFrame } from './gking_anew';
import { KA_MOVES, REST, hangsOf, hushOf, mapHush, rider, standAs, stoodAt } from './gking_anew_moves';
import type { KaMove, Pose, Stood } from './gking_anew_moves';
import type { Sheet, Stage } from './skin';
import { add, cross, lerp3, mul, norm, reach, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Px } from '../engine/px';

const D = Math.PI / 180;
const HIP = B.ankle + B.shank + B.thigh;
/** A point of the old scene (its own axes, from the throne's place) in his. */
const from = (x: number, y: number, z: number): V3 => [-y + FOOT[1], x, z];
const toScene = (p: V3): V3 => [p[1], -p[0] + FOOT[1], p[2]];

interface Key { at: number; pose: Partial<Pose>; hl: V3; hr: V3; ease?: 'io' | 'out' | 'in' }
const stood0 = stoodAt(KA_MOVES.idle, 0), P0 = stood0.p;
// (a lean is measured along the hall's own axes, not his: lying across it, back is to his right)
const lying = (g: number, hr: V3 = from(-13, -24, 40)): Omit<Key, 'at'> => ({
  pose: { px: -96, py: -6, pz: 58 - HIP, yaw: 90, pitch: 0, roll: 56 - 5 * g, twist: -8, bend: 0, side: -4 - 3 * g, hunch: 2, nx: 1, ny: 4, nz: 15 + g, ft: 2 + 8 * g, fu: 22 + 14 * g, fr: 8, lfx: -96, lfy: 38, lfz: 42, rfx: -96, rfy: 54, rfz: 42, lk: 0, rk: 0, wa: 0, we: -80, wr: 0, fl: 0, op: 0.3, ro: 0.8, ru: 0.5, rb: -0.2, lo: 0.9, lu: 0, lb: 0.2 },
  hl: from(4, 38, 56), hr,
});
const heaved = (k: number): Omit<Key, 'at'> => ({
  pose: { px: -56 + 2 * k, py: 0, pz: -5 + 2 * k, yaw: 36, pitch: 5 + 2 * k, roll: -4, twist: 10, bend: 4, side: -7, hunch: 2, nx: 5, ny: -2, nz: 14, ft: -8, fu: 34, fr: -6, rfx: -46, rfy: 1, rfz: 7, rfp: 0, rft: 24, lfx: -64, lfy: 18, lfz: 24, lfp: 30, lft: 50, lk: 50, rk: 26, ro: 1, ru: 0.1, rb: 0.2, lo: 1, lu: 0.2, lb: 0, op: 0.4 },
  hl: [-42 + 2 * k, 4 + 16 * k, 158 + 8 * k], hr: [-38 + 2 * k, -27, 143],
});
const UP: V3 = [-34, -40, 112], UPWAY = norm([0.16, -0.42, 0.89]);
const aim = (w: V3): Partial<Pose> => ({ wa: Math.atan2(w[1], w[0]) / D, we: Math.asin(clamp(w[2], -1, 1)) / D });
const KING: Partial<Pose> = { px: -55, py: 5, pz: -1, yaw: 30, pitch: -3, bend: -5, hunch: 0, twist: 6, roll: 0, side: 0, nx: 5, ny: 0, nz: 15, ft: -6, fu: 8, fr: 0, lfx: -60, lfy: 14, lfz: 14, lfp: 0, lft: 56, rfx: -43, rfy: -2, rfz: 7, rfp: 0, rft: 6, lk: 50, rk: 10, ro: 1, ru: -0.3, rb: 0.4, lo: 1, lu: -0.1, lb: 0.2, op: 0.6, fl: 0, wr: 0 };
const HL0 = stood0.s.handL, HR0 = stood0.s.handR;
/** What the thing sits on, and how it sits: its own size, its seat at a point, looking about. */
const SMALL = 0.84, SEAT = (g: number): V3 => [-84, 6, 68 + 1.5 * g], FIST: V3 = [0, 0, 0];
const neckOf = (h: HushPose, k = 0.35): V3 => lerp3(h.nape, h.head, k);
function thing(t: number, hr: V3): { h: HushPose; sword: { at: V3; way: V3 } } {
  const g = 0.3 * Math.sin(t * 2.6), hold = smo(T.GRIP - 0.03, T.GRIP + 0.06, t), up = smo(T.HEAVE, T.HIGH, t);
  // (it looks at him; at us; at the bird; at us; at the hand round its neck)
  const us = [-32, 4], him = [-112, -16], bird = [22, -18];
  let look = [mixn(him[0], us[0], smo(T.LOOK, T.LOOK + 0.35, t)), mixn(him[1], us[1], smo(T.LOOK, T.LOOK + 0.35, t))];
  if (t > T.BIRD) { const k = smo(T.BACK + 0.05, T.BACK + 0.3, t); look = [mixn(bird[0], us[0], k), mixn(bird[1], us[1], k)]; }
  if (t > T.GRIP - 0.1) { const k = smo(T.GRIP - 0.05, T.GRIP + 0.08, t); look = [mixn(look[0], -58, k), mixn(look[1], -20 + 34 * up, k)]; }
  const kick = up * Math.sin((t - T.HEAVE) * 17), yaw = 26, seat = SEAT(g);
  // (made at its full size round its seat; then all of it is small)
  const big = (p: V3): V3 => lerp3(seat, p, 1 / SMALL);
  let h = hushOf({ seat, yaw, lean: mixn(-10, 4 + 6 * kick, hold), side: 4 * kick, turn: look[0], up: look[1] + 14 * (1 - up), roll: -8 * smo(T.LOOK, T.LOOK + 0.35, t) + 14 * up, handL: null, handR: null, aL: [20, 9, -2], aR: [18, -14, -26], claw: 0.8, hangs: 0 });
  const F: V3 = [Math.cos(yaw * D), Math.sin(yaw * D), 0], L: V3 = [-F[1], F[0], 0];
  const leg = (k: number): { kn: V3; ft: V3 } => {
    const kn = lerp3(at3(at3(seat, F, 13, L, 13 * k), [0, 0, 1], 15), at3(at3(seat, F, 12 + 6 * kick * k, L, 8 * k), [0, 0, 1], -16), up), ft = lerp3(at3(at3(seat, F, 18, L, 11 * k), [0, 0, 1], -6), at3(at3(seat, F, 4 + 12 * kick * k, L, 9 * k), [0, 0, 1], -39), up);
    return { kn, ft };
  };
  const a = leg(1), b = leg(-1);
  h = { ...h, kneeL: a.kn, footL: a.ft, kneeR: b.kn, footR: b.ft };
  // (the sword upright before it, its point on his breastplate; in its hand as it is held up; falling to his)
  const small = (p: V3): V3 => lerp3(seat, p, SMALL);
  let move: V3 = [0, 0, 0];
  if (hold > 0) move = mul(sub(add(hr, FIST), small(neckOf(h))), t > T.GRIP ? 1 : hold);
  const stood: V3 = add(at3(seat, F, 6, L, 21), [0, 0, -4 + SWORD.blade + SWORD.guard]);
  const hung: V3 = add(small(at3(at3(h.chest, F, 16, L, 17), [0, 0, 1], -12)), move);
  let at = lerp3(stood, hung, up), way = norm(lerp3([0.02, 0.02, -1], [0.12, 0.2 + 0.12 * Math.sin((t - T.HIGH) * 7), -1], up));
  const grab = big(add(at, sub([0, 0, 0], move)));
  // its hands: the left on the hilt; the right on his breast, and then at the fingers round its neck
  const S = norm(sub(h.nape, h.seat)), F2 = cross(h.left, S), arm = (k: number, to: V3): { m: V3; e: V3 } => { const r = reach(at3(h.chest, h.left, 7.6 * k, S, 3), to, 25, 27, norm(at3(mul(h.left, k), [0, 0, 1], 0.2, F2, -0.2))); return { m: r.mid, e: r.end }; };
  const l = arm(1, grab), r = arm(-1, lerp3(h.handR, at3(neckOf(h), F, 5, L, -4), Math.max(up, hold * 0.7)));
  h = { ...h, elL: l.m, handL: l.e, fingL: norm(cross(h.left, way)), elR: r.m, handR: r.e };
  h = mapHush(h, (p) => add(p, mul(move, 1 / 1)));
  if (t > T.CRUSH) { const k = clamp((t - T.CRUSH) / (T.CATCH - T.CRUSH)); at = lerp3(at, HANDS_AT(T.CATCH).hr, k * k); way = norm(lerp3(way, UPDOWN, k)); }
  return { h: { ...h, gone: clamp(smo(T.CRUSH - 0.1, T.CATCH - 0.03, t)) }, sword: { at, way } };
}
const UPDOWN = norm([0.3, -0.28, -0.91]);
const NECK0: V3 = (() => { const h = hushOf({ seat: SEAT(0.2), yaw: 26, lean: 8, side: 0, turn: 0, up: 0, roll: 0, handL: null, handR: null, aL: [0, 0, 0], aR: [0, 0, 0], claw: 0, hangs: 0 }); return lerp3(SEAT(0.2), neckOf(h), SMALL); })();
const KEYS: readonly Key[] = (() => {
  const H0 = heaved(0), H1 = heaved(1), F = P0 as Partial<Pose>, coil = lying(0.1, NECK0);
  const list: Key[] = [
    { at: 0, ...lying(0) }, { at: T.LOOK, ...lying(0) }, { at: T.BEG + 0.1, ...lying(1) }, { at: T.BEG + 0.75, ...lying(0.35) }, { at: T.BEG + 1.0, ...lying(1) }, { at: T.BIRD, ...lying(0.2) }, { at: T.HAND, ...lying(0) },
    { at: T.GRIP - 0.12, ...lying(0.2, add(NECK0, [10, -8, -4])) }, { at: T.GRIP, ...lying(0.1, NECK0) }, { at: T.HEAVE, ...coil, pose: { ...coil.pose, roll: 62, fu: 18 } },
    { at: T.HIGH, ...H0, ease: 'out' }, { at: T.TEAR, ...H1 }, { at: T.CRUSH, ...H1, pose: { ...H1.pose, pz: -5, pitch: 5 } },
    // (the crown set on his own head; his right hand down onto the hilt as it falls)
    { at: T.CATCH, pose: { ...KING, pitch: 4, bend: 6, fu: 0, op: 0.3, ...aim(UPDOWN) }, hl: [-50, 16, 146], hr: [-32, -30, 100] },
    { at: T.STAND, pose: { ...KING, ...aim(UPWAY) }, hl: [-40, 44, 78], hr: UP }, { at: T.HANDS, pose: { ...KING, pz: 1, bend: -8, fu: 12, ...aim(UPWAY) }, hl: [-41, 45, 79], hr: add(UP, [0, 0, 3]) },
    { at: T.FACE + 0.1, pose: { ...KING, pz: -3, pitch: 2, bend: 4, hunch: 4, nz: 12, nx: 9, fu: 6, ...aim(UPWAY) }, hl: [-39, 42, 70], hr: add(UP, [2, 0, -4]) }, { at: T.STEP, pose: { ...KING, pz: -7, pitch: 6, bend: 12, hunch: 9, nz: 8, nx: 13, fu: 0, ...aim(norm([0.05, -0.5, 0.86])) }, hl: [-36, 38, 62], hr: add(UP, [3, 0, -12]) },
    // DOWN THE STEPS, all of it on his back
    { at: T.STEP + 0.26, pose: { ...KING, px: -42, py: 0, pz: -9, yaw: 20, pitch: 10, bend: 16, hunch: 12, side: 6, nx: 15, nz: 5, fu: -4, rfx: -26, rfy: 0, rfz: 15, rft: 2, ...aim(norm([-0.5, -0.75, 0.42])) }, hl: [-26, 34, 56], hr: [-34, -40, 86] },
    { at: T.FLOOR, pose: { ...KING, px: -28, py: -3, pz: -25, yaw: 10, pitch: 20, bend: 28, hunch: 16, roll: 6, nx: 17, nz: -1, fu: -14, rfx: -16, rfy: -2, rfz: 0, rft: 0, lfx: -58, lfy: 7, lfz: 12, lfp: 34, lft: 30, ...aim(norm([-0.88, -0.38, -0.28])) }, hl: [2, 32, 40], hr: [-32, -37, 40], ease: 'in' },
    { at: T.FLOOR + 0.35, pose: { ...F, px: -9, pz: -9, lfx: -8, lfy: 6, lfz: 10, lfp: 14, rfx: -12, rfy: -4, rfz: 0, rft: -6 }, hl: add(HL0, [-5, 2, -2]), hr: add(HR0, [-6, 0, 0]) },
    { at: T.FLOOR + 0.58, pose: { ...F, pz: (F.pz as number) - 7, bend: (F.bend as number) + 5, nz: 0 }, hl: add(HL0, [2, 0, -6]), hr: add(HR0, [1, 0, -6]), ease: 'in' },
    { at: T.FIGHT, pose: F, hl: HL0, hr: HR0 }, { at: T.LONG, pose: F, hl: HL0, hr: HR0 },
  ];
  return list;
})();
const E = { io: (u: number): number => u * u * (3 - 2 * u), out: (u: number): number => 1 - (1 - u) ** 2.4, in: (u: number): number => u ** 2 };
function HANDS_AT(t: number): { pose: Pose; hl: V3; hr: V3 } {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1].at) i++;
  const a = KEYS[i], b = KEYS[i + 1], u = E[b.ease ?? 'io'](clamp((t - a.at) / Math.max(1e-6, b.at - a.at))), p = {} as Record<string, number>;
  for (const k of Object.keys(REST) as (keyof Pose)[]) p[k] = mixn(a.pose[k] ?? P0[k], b.pose[k] ?? P0[k], u);
  // (the blade goes round by his right, never over his head)
  return { pose: p as unknown as Pose, hl: lerp3(a.hl, b.hl, u), hr: lerp3(a.hr, b.hr, u) };
}
export function kingAt(t: number): Stood {
  const q = HANDS_AT(t), p = { ...q.pose };
  if (t < T.GRIP) { const b = Math.sin(t * 2.6) * (t > T.BEG && t < T.BIRD ? 0.4 : 1); p.roll -= 1.6 * b; p.side -= 0.8 * b; }
  return standAs(p, { lhIn: 2, lhx: q.hl[0], lhy: q.hl[1], lhz: q.hl[2], rhIn: 2, rhx: q.hr[0], rhy: q.hr[1], rhz: q.hr[2] });
}
// --- WHAT HANGS ON HIM, from the moment he is out of the bed: over the steps as they are
const STEP_Z = (x: number): number => (x < -70 ? 21 : x < -58 ? 14 : x < -46 ? 7 : 0);
const OUT: KaMove = { long: T.FIGHT - T.HEAVE, fps: 30, n: Math.round((T.FIGHT - T.HEAVE) * 30) + 1, pose: () => P0 };
function hangAt(t: number): Hang {
  const all = hangsOf(OUT, (u) => kingAt(T.HEAVE + 0.2 + u), 'scene', STEP_Z), h = all[Math.max(0, Math.min(all.length - 1, Math.round((t - T.HEAVE - 0.2) * 30)))], end = hangsOf(KA_MOVES.idle)[0], k = smo(T.FIGHT - 0.4, T.FIGHT, t);
  return k <= 0 ? h : { c: h.c.map((c, i) => lerp3(c, end.c[i], k)), l: h.l.map((c, i) => norm(lerp3(c, end.l[i], k))), drag: lerp3(h.drag, end.drag, k), knock: mixn(h.knock, end.knock, k) };
}
/** IT, up his back: its hands first, over his shoulders from behind; then its head beside his crown; then both hands on it. */
function climbing(g: Stood, t: number): HushPose {
  const h = rider(g), hands = smo(T.HANDS, T.HANDS + 0.45, t), face = smo(T.FACE - 0.12, T.FACE + 0.5, t), take = smo(T.STEP - 0.1, T.STEP + 0.4, t), [uf, ul] = g.s.upper;
  const low = (p: V3): V3 => add(p, add([0, 0, -58 * (1 - face)], mul(uf, -10 * (1 - face)))), lower = mapHush(h, low), S = norm(sub(lower.nape, lower.seat)), F = cross(lower.left, S);
  const one = (L: boolean): void => {
    const k = L ? 1 : -1, sh = L ? g.s.shoulderL : g.s.shoulderR, under = at3(at3(sh, uf, -22, ul, -4 * k), [0, 0, 1], -4), top = at3(at3(sh, uf, -4, ul, -6 * k), [0, 0, 1], 15), over = at3(at3(sh, uf, 13, ul, -7 * k), [0, 0, 1], 5);
    const crept = hands < 0.5 ? lerp3(under, top, hands * 2) : lerp3(top, over, hands * 2 - 1), to = lerp3(crept, L ? h.handL : h.handR, take);
    const r = reach(at3(lower.chest, lower.left, 7.6 * k, S, 3), to, 25, 27, norm(at3(mul(lower.left, k), [0, 0, 1], 0.7, F, -0.4))), fing = norm(lerp3(norm(add(uf, [0, 0, -0.8])), L ? h.fingL : h.fingR, take));
    // (the hands are where they are: what cannot reach is behind him, and not to be seen)
    if (L) Object.assign(lower, { elL: r.mid, handL: lerp3(to, r.end, take), fingL: fing }); else Object.assign(lower, { elR: r.mid, handR: lerp3(to, r.end, take), fingR: fing });
  };
  one(true); one(false);
  return { ...lower, claw: mixn(0.45, h.claw, take), drag: [0, 0, 0] };
}

/** HIM AND IT at a moment, as solids. */
export function solidAt(t: number): Solid7 {
  const g = kingAt(t), bed = t < T.HEAVE, own = t >= T.CATCH - 1e-6, x: Extra = { ...g.x }, th = t < T.CATCH ? thing(t, g.s.handR) : null;
  if (th) {
    x.sword = { way: th.sword.way, across: norm(cross(th.sword.way, EYE)), at: th.sword.at, sunk: 0 };
    x.crown = 'away';
    if (t > T.GRIP - 0.06) x.fist = norm(sub(th.h.head, th.h.nape));
  } else {
    // (his blade's flat to us while it is up)
    x.sword = { ...x.sword, across: norm(lerp3(x.sword.across, norm(cross(x.sword.way, EYE)), 1 - smo(T.STEP + 0.1, T.FLOOR + 0.3, t))) };
    if (t < T.CATCH + 0.06) x.crown = 'away';
  }
  x.cry = Math.max(0.3, t > T.BEG - 0.1 && t < T.BIRD ? 0.5 + 0.5 * Math.abs(Math.sin((t - T.BEG) * 5.4)) : 0, t > T.HEAVE && t < T.CATCH ? 1 : 0) * (1 - smo(T.CATCH, T.STAND, t));
  if (t > T.FLOOR && t < T.FLOOR + 0.5) x.burst = null;
  const hush = own && t >= T.HANDS ? climbing(g, t) : null, fr: KaFrame = { s: g.s, x, head: g.head, hang: hangAt(Math.max(t, T.HEAVE + 0.2)), hush: hush && t >= T.FIGHT - 0.4 ? { ...hush, drag: mul(hangsOf(KA_MOVES.idle)[0].drag, smo(T.FIGHT - 0.4, T.FIGHT, t)) } : hush, t: t - T.FIGHT + 3.6 * 3 };
  const { b } = solidOf(fr), names = b.partNames();
  // (what of him the blanket has; and what would be under him)
  const IN = /^(thigh|behind|cop|fan|greave|sab|tass|mail$|mantle|ermine|ertail|hairb)/;
  if (!bed && t < T.HEAVE + 0.1) { const keep = b.tris.filter((q) => !/^mantle/.test(names[q.g])); b.tris.length = 0; b.tris.push(...keep); }
  if (bed) { const keep = b.tris.filter((q) => !IN.test(names[q.g])); b.tris.length = 0; b.tris.push(...keep); }
  if (th) {
    const seat = th.h.seat;
    if (th.h.gone < 0.98) hushSmall(b, th.h, t, seat, SMALL);
    // (sat on him it has no long rags: they lay on the blanket like holes in it)
    if (bed) { const all = b.partNames(), keep = b.tris.filter((q) => !/^hfog/.test(all[q.g])); b.tris.length = 0; b.tris.push(...keep); }
    // THE CROWN: on it; in his left hand; on its way to his own head
    const torn = smo(T.HIGH, T.TEAR, t), back = smo(T.CRUSH, T.CATCH, t), mine = crownOn(g.head), hd = lerp3(seat, th.h.head, SMALL), its = { c: at3(hd, th.h.face[2], 7.6, th.h.face[0], -1), up: th.h.face[2], fwd: th.h.face[0] };
    const held = { c: add(g.s.handL, [2, -5, 3]), up: norm([0, 0.35, 1]) };
    CROWNS.push({ c: lerp3(lerp3(its.c, held.c, torn), mine.c, back), up: norm(lerp3(lerp3(its.up, held.up, torn), mine.up, back)), fwd: norm(lerp3(its.fwd, mine.fwd, back)) });
  } else if (t < T.CATCH + 0.06) CROWNS.push(crownOn(g.head));
  return b;
}
/** The way to the eye, in his own axes. */
const EYE: V3 = (() => { const e = newStage().eye; return norm([-e[1], e[0], e[2]]); })();
const CROWNS: { c: V3; up: V3; fwd: V3 }[] = [];
import { crownSolid } from './gking_anew';

/** The picture of a moment: as art/king_scene.ts bodyPicture gives it (what of the bed he does not hide is left out). */
export function bodyPicture(t: number): Px {
  const st = newStage(), made = t < T.HEAVE, alone = t >= T.CRUSH + 0.1, parts: Sheet[] = [];
  const seenBy: Stage = { ...st, part: (w) => { const p = st.part(w); parts.push(p); return p; } };
  let bedParts = 0;
  if (!alone) { bedOn(seenBy, made); bedParts = parts.length; if (!made) { pillowFlying(seenBy, t); flung(seenBy, t); } }
  CROWNS.length = 0;
  const b = solidAt(t);
  if (CROWNS.length) { const c = CROWNS[0], m = b.tris.find((q) => q.g === b.named('gorget'))!.m; crownSolid(b, { gold: m, gem: b.tris.find((q) => q.g === b.named('swgem'))!.m, dark: b.tris.find((q) => q.g === b.named('swgrip'))!.m }, c.c, c.up, c.fwd); }
  const mine: Stage = { ...st, at: (p) => st.at(toScene(p)), near: (p) => st.near(toScene(p)) };
  const { px } = paint7(b, mine, parts, st.under.w, st.under.h, null);
  if (alone) edge(px, ENEMY_RIM);
  if (!made) layGrains(px, st, down(t));
  // (the bed as the same hand lays it, without him: left out)
  return alone ? px : less(px, paint7(new Solid7(), st, parts.slice(0, bedParts), st.under.w, st.under.h, null).px.d);
}
export const swordNow = swordOf;
