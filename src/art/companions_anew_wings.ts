// THE RANGER'S TWO THAT FLY, PAINTED ANEW (art/companions_anew.ts): THE HAWK, a hooked beak under a hard brow, broad bent wings with five
// fingers at their tips; THE BAT, ears as large as its head, its wings sails between three long bones. When they beat, climb, strike and
// brake is art/companions_art_moves.ts (wingPose), as it was. New is how a wing goes: the arm first, the hand after it, the tip last (each read
// from the same beat a little later), and how they hang in the air: standing by him they stand up on it, breast forward, the wings broad to the
// front and to the back; going, they lean into the way they go and show the one or the other face of both wings.
import { FIVE, RAD, THREE, add, cross, cutRing, dot, lerp3, limb, mix1, mul, norm, pelt, ramp7, smooth, squareTo, sub, sum } from './companions_anew_kit';
import type { Solid7, V3 } from './companions_anew_kit';
import { COMP_ATTACK, FLY_HIGH, about, turn, wingPose } from './companions_art_moves';
import type { WingPose } from './companions_art_moves';

const BROWN = ramp7('#150e2e', '#28183c', '#46283e', '#6c3f3a', '#955d38', '#bd8646', '#e6bf7c');
const FLIGHT = ramp7('#0f0b28', '#191130', '#281a38', '#3c273a', '#563a3c', '#735240', '#a07e58');
const CREAM = ramp7('#2f2550', '#65507a', '#9c8494', '#cdb6a0', '#ecd9b4', '#fdf2d6', '#ffffff');
const BAR = ramp7('#241a40', '#3e2c50', '#5e4450', '#86644e', '#a88058', '#c8a070', '#e8c898');
const RUFOUS = ramp7('#2c0f38', '#541c3c', '#8a3032', '#bd5428', '#de7a36', '#f2a456', '#ffdc9c');
const YELLOW = ramp7('#4a2a28', '#8a5a1c', '#c08a20', '#e8b428', '#ffd84c', '#ffee90', '#ffffff');
const HOOK = ramp7('#0e0c28', '#1a1838', '#2c2c50', '#444870', '#6a7094', '#a0a8c0', '#e0e6f0');
const FUR = ramp7('#1c1030', '#331c38', '#54303c', '#7c4a3a', '#a66c40', '#ce9850', '#f0cc88');
const GOLD = ramp7('#301a34', '#5a3038', '#8e5632', '#c08432', '#e8b04a', '#fbd67c', '#fff2c0');
// (its sails: the light falls through them, warm; the bones stand dark against it, so that two beating wings are seen on a dark floor too)
const SKIN = ramp7('#3a1c36', '#643440', '#925046', '#b9704a', '#d99456', '#f0b870', '#ffe0a4');
const SKINLIT = ramp7('#4a2038', '#7c3c40', '#ae5c44', '#d6804a', '#f0a65a', '#fdca7e', '#ffeab8');
const BONE = ramp7('#120a26', '#1c102c', '#281832', '#382238', '#4a2e3c', '#604044', '#86625a');
const TOOTH = ramp7('#2a1a38', '#4c3044', '#7a5448', '#a87c58', '#d0a474', '#efcc9c', '#fff0cc');
const MAW = ramp7('#2a0a2a', '#4a1236', '#7a2040', '#a83a4c', '#cf6258', '#e88a72', '#f8b898');
const INKS = ramp7('#0c0a24', '#141230', '#1e1a3c', '#2c284e', '#46426a', '#7a78a0', '#c8c8e0');

/** How it hangs at a moment, seen from a side: `eyeR`: he who looks stands to its right (1) or its left (-1). */
interface Hang { P: WingPose; arm: number; hand: number; tip: number; bow: number }
const LAG = { hawk: [0.045, 0.09], bat: [0.035, 0.07] } as const;
/** Its body stands up on the air this much as it hovers (degrees). */
const STAND_UP = { hawk: 8, bat: 14 } as const;
/** It leans this much to the side he who looks stands on: the backs of both wings are seen, or their undersides as they rise (degrees). */
const LEAN = { hawk: 22, bat: 20 } as const;

export function hangOf(k: 'hawk' | 'bat', which: string, t: number, eyeR: number, away: boolean): Hang {
  // (a moment before the blow's first is a moment of its stand)
  const at = (tt: number): WingPose => (which === 'attack' && tt < 0 ? wingPose(k, 'stand', tt) : wingPose(k, which, tt));
  const P0 = at(t), P1 = at(t - LAG[k][0]), P2 = at(t - LAG[k][1]);
  const P: WingPose = { ...P0 };
  const A = COMP_ATTACK;
  /** How much of its hover is in it. */
  const hover = which === 'stand' ? 1 : which === 'walk' ? 0 : t < A.coiled ? 1 - smooth(t / A.coiled) : smooth((t - 0.6) / (A.long - 0.6));
  const up = STAND_UP[k];
  P.pitch = P0.pitch - up * hover;
  // (the head is held up and level whatever the body does)
  P.hp = (which === 'attack' ? P0.hp : P0.hp - (k === 'hawk' ? 16 : 26)) + up * 0.72 * hover;
  P.yaw = (which === 'walk' ? 0 : -14 * hover) * eyeR;
  P.roll = P0.roll * eyeR + LEAN[k] * eyeR * (which === 'attack' ? hover : 1);
  // (flying away from him who looks, it looks round to him: its hook is seen from behind too)
  // (its talons are longer than October's: it strikes a little higher, and brakes clear of the floor)
  if (k === 'hawk' && which === 'attack' && P0.at[2] < FLY_HIGH.hawk) P.at = [P0.at[0], P0.at[1], FLY_HIGH.hawk - (FLY_HIGH.hawk - P0.at[2]) * 0.76];
  P.hy = (P0.hy * 0.8 - (away ? (which === 'attack' ? 30 * hover : 30) : 0)) * eyeR;
  const lift = (q: WingPose): number => q.lift[0];
  // (its beats are deeper than the old ones: a wing goes from well over its back to under its breast)
  const deep = which === 'attack' ? mix1(0.7, 1.35, hover) : 1.35, mid = 14;
  const l = (q: WingPose): number => mid + (lift(q) - mid) * deep;
  return { P, arm: l(P0), hand: l(P1), tip: l(P2), bow: l(P2) - l(P0) };
}

/** Out from the body to its left (s 1) or right (-1), raised and swept back (degrees), in the body's own frame. */
function outWay(s: number, lift: number, sweep: number): V3 {
  const y = s * Math.cos(lift * RAD), z = Math.sin(lift * RAD), a = s * sweep * RAD;
  return [-y * Math.sin(a), y * Math.cos(a), z];
}

/** THE HAWK in a pose. */
export function hawkAnew(b: Solid7, h: Hang): { tip: V3; paws: V3[]; mid: V3 } {
  const { P } = h;
  const brown = pelt(b, BROWN, { edge: true, lift: 0.05 }), cream = pelt(b, CREAM, { lift: 0.02 }), hook = pelt(b, HOOK, { whole: 0, bold: 1.4 }), yellow = pelt(b, YELLOW, { whole: 0, bold: 1.3, lift: 0.05 }), ink = pelt(b, INKS, { whole: 0 });
  const flightT = pelt(b, FLIGHT, { edge: true, lift: 0.05 }), flightU = pelt(b, CREAM, { lift: 0.0 }), bar = pelt(b, BAR, { lift: 0.02 });
  const B = (v: V3): V3 => turn(v, P.yaw, P.pitch, P.roll);
  const W = (p: V3): V3 => add(P.at, B(p));
  const F = B([1, 0, 0]), L = B([0, 1, 0]), U = B([0, 0, 1]);

  // ---- THE BODY: a deep breast, tapering to the root of the tail; brown over it, cream under it ----
  const coat = b.stuff({ ramp: BROWN, steps: FIVE, whole: 5, lift: 0.05, edge: true, seam: 1.2, paint: (u, v, t) => (Math.min(v, 1 - v) * 2 > (u > 0.6 ? 0.64 : 0.47) ? [cream, t] : 0) });
  const cut = (x: number, z: number, w: number, up: number, dn: number): V3[] => cutRing({ c: W([x, 0, z]), w, up, dn }, L, U, 10);
  b.loft('body', coat, [cut(-7.4, 0.4, 1.3, 0.9, 1.0), cut(-4.6, 0.2, 2.5, 1.8, 2.3), cut(-1.2, 0, 3.5, 2.6, 3.7), cut(2.2, 0.2, 3.7, 2.8, 4.0), cut(4.8, 1.1, 3.3, 2.9, 3.4), cut(6.4, 2.0, 2.9, 2.6, 2.8), cut(7.6, 2.8, 2.2, 2.0, 2.2)], { cap: [true, true] });

  // ---- THE TAIL: a fan of five feathers, rufous, a dark band, a pale end ----
  const td = B(turn([-1, 0, 0], 0, -P.tailDown * 0.6, 0)), tu = squareTo(U, td), tl = cross(tu, td);
  const tailS = b.stuff({ ramp: RUFOUS, steps: FIVE, whole: 4, lift: 0.05, paint: (u, _v, t) => (u > 0.9 ? [cream, t] : u > 0.72 ? [flightT, Math.max(1, t - 1)] : 0) });
  const tr = W([-6.4, 0, 0.3]);
  for (let q = 0; q < 5; q++) {
    const a = (q - 2) * (4 + 13 * P.fan) * RAD, d = norm(add(mul(td, Math.cos(a)), mul(tl, Math.sin(a)))), sd = cross(tu, d), lo = 10.4 - Math.abs(q - 2) * 0.5, off = mul(tu, -Math.abs(q - 2) * 0.35);
    const P3 = (k: number, w: number, z = 0): V3 => sum(tr, off, mul(d, k * lo), mul(sd, w), mul(tu, z));
    b.loft(`tail${q % 2}`, tailS, [[P3(0, -0.7), P3(0, 0, 0.3), P3(0, 0.7)], [P3(0.7, -1.5), P3(0.7, 0, 0.4), P3(0.7, 1.5)], [P3(0.95, -1.3), P3(0.95, 0, 0.3), P3(0.95, 1.3)], [P3(1.04, -0.5), P3(1.04, 0, 0.2), P3(1.04, 0.5)]], { open: true, back: tailS, dk: (_i, j) => (j ? -0.04 : 0.03) });
  }

  // ---- THE WINGS ----
  // (over it: the coverts light brown, the flight feathers dark, each finger with a lit edge; under it: cream, a dark hem, dark finger ends)
  const topS = b.stuff({ ramp: BROWN, steps: FIVE, whole: 5, lift: 0.05, paint: (_u, v, t) => (v > 0.5 ? [flightT, t] : 0) });
  const lowS = b.stuff({ ramp: CREAM, steps: FIVE, whole: 5, lift: 0.0, paint: (_u, v, t) => (v > 0.84 ? [flightT, t] : v > 0.52 && v < 0.62 ? [bar, t] : 0) });
  const fingT = b.stuff({ ramp: FLIGHT, steps: FIVE, whole: 4, lift: 0.06 });
  const fingL = b.stuff({ ramp: CREAM, steps: FIVE, whole: 4, lift: 0.0, paint: (u, _v, t) => (u > 0.56 ? [flightT, t] : 0) });
  for (const s of [1, -1]) {
    const nm = s > 0 ? 'L' : 'R', fold = P.fold;
    const S0 = W([2.4, s * 2.3, 1.7]);
    const arm = B(outWay(s, h.arm, P.sweep - 22 + 10 * fold)), wr = add(S0, mul(arm, 8.6));
    const hand = B(outWay(s, h.hand - P.droop * 0.5, P.sweep + 12 + 74 * fold)), hl = 5.6 * (1 - 0.2 * fold), he = add(wr, mul(hand, hl));
    const chord = (d: V3): V3 => squareTo(B([-1, 0, 0]), d, B([0, 0, -1]));
    const c1 = chord(arm), c2 = chord(hand);
    const nOf = (d: V3, c: V3): V3 => { const n = norm(cross(d, c)); return dot(n, U) < 0 ? mul(n, -1) : n; };
    const n1 = nOf(arm, c1), n2 = nOf(hand, c2), nm1 = norm(add(n1, n2));
    // (the arm's skin: from the leading edge back over the coverts to the ends of the secondaries, bowed like a sail, its hem in five steps)
    const col = (p: V3, c: V3, n: V3, long: number, low: number): V3[] => [add(p, mul(c, -1.1)), sum(p, mul(c, long * 0.22), mul(n, 1.1)), sum(p, mul(c, long * 0.55), mul(n, 0.8)), sum(p, mul(c, long * 0.82), mul(n, 0.1)), sum(p, mul(c, long), mul(n, -low))];
    const cm = norm(add(c1, c2));
    const cols = [col(add(S0, mul(arm, -1.4)), c1, n1, 8.6, 0.6), col(add(S0, mul(arm, 2.2)), c1, n1, 9.6, 0.7), col(add(S0, mul(arm, 5.6)), c1, n1, 9.4, 0.8), col(wr, cm, nm1, 9.6, 1.0), col(add(wr, mul(hand, hl * 0.35)), c2, n2, 8.2, 1.0)];
    b.loft(`wing${nm}`, s > 0 ? topS : lowS, cols, { open: true, back: s > 0 ? lowS : topS });
    // (its leading edge: the bone and the small feathers on it, a rounded roll)
    limb(b, `edge${nm}`, brown, [{ p: add(S0, mul(arm, -1)), x: 1.7, y: 1.3 }, { p: add(S0, mul(arm, 4)), x: 1.4, y: 1.15 }, { p: wr, x: 1.35, y: 1.1 }, { p: lerp3(wr, he, 0.6), x: 1.0, y: 0.85 }, { p: he, x: 0.6, y: 0.5 }], n1, { n: 6, turn: 0 });
    // (five fingers: each a feather of its own with a ridge, the outermost the longest and the furthest behind the beat)
    for (let q = 0; q < 5; q++) {
      const k = q / 4, root = lerp3(wr, he, 0.1 + 0.9 * k);
      let d = norm(add(mul(hand, 0.5 + 0.62 * k), mul(c2, (1 - k) * 1.15 * (1 - 0.7 * fold) + 0.03 - 0.12 * k)));
      const bow = s * (h.tip - h.hand) * (0.5 + 0.35 * k) - s * 5;
      d = about(d, c2, -bow);
      const d2 = about(d, c2, -s * ((h.tip - h.hand) * 0.45 + 9)), sd = norm(cross(n2, d)), lo = (8.6 + 2.2 * k - (k === 1 ? 0.8 : 0)) * (1 - 0.15 * fold), w = 1.4;
      const mid = add(root, mul(d, lo * 0.58)), end = add(mid, mul(d2, lo * 0.42));
      const row = (p: V3, ww: number, z: number): V3[] => [add(p, mul(sd, ww)), add(p, mul(n2, z)), add(p, mul(sd, -ww))];
      b.loft(`pr${nm}${q}`, fingL, [row(add(root, mul(d, -1)), 1.3, 0.35), row(lerp3(root, mid, 0.5), w, 0.5), row(mid, w, 0.5), row(lerp3(mid, end, 0.6), w * 0.82, 0.35), row(end, 0.3, 0.05)], { open: true, back: fingT, dk: (_i, j) => ((s > 0 ? j : 1 - j) ? 0.05 : -0.04) });
    }
  }

  // ---- THE LEGS: feathered thighs, yellow shanks, black hooks; tucked under the tail, flung forward to strike ----
  const paws: V3[] = [];
  for (const s of [1, -1]) {
    const hip = W([-1.4, s * 1.9, -2.2]), foot = W([mix1(-5.2, 6.4, P.legs), s * (1.7 + 0.5 * P.legs), mix1(-3.4, -7.4, P.legs)]);
    const knee = add(lerp3(hip, foot, 0.42), mul(F, 0.9));
    limb(b, `thigh${s}`, cream, [{ p: hip, x: 2.0, y: 1.6 }, { p: lerp3(hip, knee, 0.6), x: 1.8, y: 1.4 }, { p: knee, x: 0.9, y: 0.9 }], F);
    limb(b, `shank${s}`, yellow, [{ p: knee, x: 0.75, y: 0.75 }, { p: foot, x: 0.8, y: 0.8 }], F);
    const fd = norm(sub(foot, knee)), fw = squareTo(F, fd);
    if (P.legs > 0.25) for (const [a, l] of [[0, 2.8], [38, 2.6], [-38, 2.6], [180, 2.0]] as const) {
      const open = 0.35 + 0.9 * P.open, way = norm(add(mul(about(fw, fd, a), open + 0.35), mul(fd, 0.75)));
      const m = add(foot, mul(way, l * 0.62)), e = add(m, mul(norm(add(way, mul(fd, 1.2))), l * 0.62));
      limb(b, `shank${s}`, yellow, [{ p: foot, x: 0.6, y: 0.6 }, { p: m, x: 0.5, y: 0.5 }], fd, { n: 4 });
      limb(b, `claw${s}`, ink, [{ p: m, x: 0.55, y: 0.55 }, { p: e, x: 0.15, y: 0.15 }], fd, { n: 4 });
    } else limb(b, `claw${s}`, ink, [{ p: foot, x: 0.9, y: 1.1 }, { p: add(foot, mul(fd, 1.6)), x: 0.4, y: 0.5 }], F, { n: 5 });
    paws.push(foot);
  }

  // ---- THE HEAD: flat crown, a hard brow that juts over the eye, a yellow cere, a great hook ----
  const hc = W([8.0, 0, 3.7]);
  const hf = B(turn([1, 0, 0], P.hy, P.hp, 0)), hl2 = norm(cross(turn([0, 0, 1], P.yaw, P.pitch, P.roll * 0.25), hf), L), hu = cross(hf, hl2);
  const H = (x: number, y: number, z: number): V3 => sum(hc, mul(hf, x), mul(hl2, y), mul(hu, z));
  const skull = b.stuff({ ramp: BROWN, steps: FIVE, whole: 4, lift: 0.05, edge: true, paint: (u, v, t) => { const d = Math.min(v, 1 - v) * 2; return d > (u > 0.55 ? 0.46 : 0.76) ? [cream, t] : [flightT, t]; } });
  const hq = (x: number, z: number, w: number, up: number, dn: number): V3[] => cutRing({ c: H(x, 0, z), w, up, dn, sq: 1.15 }, hl2, hu, 10);
  b.loft('head', skull, [hq(-3.8, -0.6, 2.2, 1.7, 2.2), hq(-1.6, 0.1, 3.2, 2.5, 3.0), hq(1.2, 0.2, 3.2, 2.5, 2.9), hq(2.9, -0.2, 2.3, 1.9, 2.0)], { cap: [true, true] });
  for (const s of [1, -1]) b.loft('brow', brown, [cutRing({ c: H(-0.6, s * 2.7, 1.5), w: 0.7, up: 0.7, dn: 0.5 }, hl2, hu, 5), cutRing({ c: H(1.7, s * 2.75, 1.4), w: 1.0, up: 0.8, dn: 0.5 }, hl2, hu, 5), cutRing({ c: H(3.5, s * 1.4, 0.9), w: 0.8, up: 0.7, dn: 0.4 }, hl2, hu, 5)], { cap: [true, true], dk: () => -0.1 });
  b.loft('cere', yellow, [hq(2.4, -0.4, 1.9, 1.5, 1.6), hq(4.0, -0.5, 1.5, 1.3, 1.3)], { cap: [true, true] });
  b.loft('beak', hook, [hq(3.8, -0.45, 1.35, 1.25, 1.2), hq(5.4, -0.8, 1.1, 1.2, 1.2), hq(6.4, -1.8, 0.75, 0.9, 1.1), hq(6.5, -3.5, 0.3, 0.5, 0.3)], { cap: [true, true] });
  if (P.gape > 0.1) { const g = P.gape * 0.9; limb(b, 'jaw', yellow, [{ p: H(2.2, 0, -1.5), x: 0.6, y: 1.0 }, { p: H(4.1, 0, -1.9 - g * 1.6), x: 0.35, y: 0.5 }], hu, { n: 5 }); }
  for (const s of [1, -1]) { const e = H(1.9, s * 2.75, 0.6); b.dot(e, yellow, 4, 'head', 0, 0, 2.4); b.dot(e, ink, 0, 'head', s > 0 ? 1 : -1, 0, 2.4); }
  void flightU; void lerp3;
  return { tip: lerp3(paws[0], paws[1], 0.5), paws, mid: P.at };
}

/** THE BAT in a pose. */
export function batAnew(b: Solid7, h: Hang): { tip: V3; paws: V3[]; mid: V3 } {
  const { P } = h;
  const fur = pelt(b, FUR, { lift: 0.06, whole: 8 }), gold = pelt(b, GOLD, { lift: 0.06, whole: 8 }), bone = pelt(b, BONE, { bold: 1.25, lift: 0.05, whole: 6, steps: THREE }), ink = pelt(b, INKS, { whole: 0 }), maw = pelt(b, MAW, { whole: 0 }), eye = pelt(b, YELLOW, { whole: 0 }), earIn = pelt(b, SKINLIT, { lift: 0.12, least: 3 });
  const skinT = pelt(b, SKIN, { lift: 0.05, whole: 9 }), skinL = pelt(b, SKINLIT, { lift: 0.05, whole: 9 }), pale = pelt(b, TOOTH, { whole: 0, bold: 1.6, least: 4 });
  const B = (v: V3): V3 => turn(v, P.yaw, P.pitch, P.roll);
  const W = (p: V3): V3 => add(P.at, B(p));
  const F = B([1, 0, 0]), L = B([0, 1, 0]), U = B([0, 0, 1]);
  // ---- THE BODY: a small thick body, a mantle of gold fur over its shoulders with a cut hem ----
  const cut = (x: number, z: number, w: number, up: number, dn: number, jag = 0): V3[] => cutRing({ c: W([x, 0, z]), w, up, dn }, L, U, 10, F, jag ? (j) => (j % 2 ? -jag : jag * 0.3) : undefined);
  b.loft('body', fur, [cut(-5.0, -0.4, 1.0, 0.9, 1.0), cut(-3.2, -0.2, 2.2, 1.9, 2.1), cut(-0.4, 0, 2.9, 2.5, 2.8), cut(2.0, 0.3, 2.8, 2.4, 2.7)], { cap: [true, true] });
  b.loft('mantle', gold, [cut(4.4, 1.0, 2.0, 1.8, 1.9), cut(3.0, 0.7, 3.2, 2.9, 3.1), cut(0.9, 0.4, 3.7, 3.4, 3.6, 1.7)], { cap: [true, false] });
  // ---- THE WINGS: a short arm, a long forearm, three long fingers bent like a hand's; the skin between them bellied by the air ----
  for (const s of [1, -1]) {
    const nm = s > 0 ? 'L' : 'R', fold = P.fold;
    const top = s > 0 ? skinT : skinL, low = s > 0 ? skinL : skinT;
    const S0 = W([1.8, s * 2.0, 0.9]);
    const up1 = B(outWay(s, h.arm, P.sweep - 34)), E = add(S0, mul(up1, 4.4));
    const fo = B(outWay(s, h.arm * 0.55 + h.hand * 0.45, P.sweep + 6 + 34 * fold)), Wr = add(E, mul(fo, 6.4));
    const back = B([-1, 0, 0]);
    const chord = squareTo(back, fo, mul(U, -1)), n0 = norm(cross(fo, chord)), n = dot(n0, U) < 0 ? mul(n0, -1) : n0;
    const spread = 1 - 0.55 * fold;
    const hd = B(outWay(s, h.hand, P.sweep + 8 + 34 * fold));
    // (each finger in two joints: the first with the hand, the second later, so that the wing cups)
    const fingers = ([[-4, 11.6], [40, 11.4], [84, 10.0]] as const).map(([a, l], i) => {
      const d1 = about(about(hd, n, -s * a * spread * -1), chord, 0);
      const lagged = -s * ((h.tip - h.hand) * (0.55 + 0.2 * i) - 10);
      const axis = squareTo(chord, d1, chord);
      const m = add(Wr, mul(d1, l * 0.5 * (1 - 0.15 * fold))), d2 = about(d1, axis, lagged);
      return { m, e: add(m, mul(d2, l * 0.5 * (1 - 0.15 * fold))) };
    });
    const hip = W([-4.4, s * 1.2, -0.4]);
    const belly = mul(n, 0.9 - (h.tip - h.arm) * 0.05);
    /** A sail between two bones that leave `r`: from their middles to their ends, its hem drawn in between them. */
    const sail = (name: string, r: V3, p: { m: V3; e: V3 }, q: { m: V3; e: V3 }, inn: number): void => {
      const mm = add(lerp3(p.m, q.m, 0.5), belly), hem = add(lerp3(lerp3(p.e, q.e, 0.5), r, inn), mul(belly, 0.7));
      b.tri(name, top, r, p.m, mm, 0.02, low); b.tri(name, top, r, mm, q.m, -0.02, low);
      b.quad(name, top, p.m, p.e, hem, mm, 0.02, low); b.quad(name, top, mm, hem, q.e, q.m, -0.02, low);
    };
    sail(`sailA${nm}`, Wr, fingers[0], fingers[1], 0.24);
    sail(`sailB${nm}`, Wr, fingers[1], fingers[2], 0.22);
    // (the sail of the arm: from the last finger to the hip and the foot, along the forearm)
    {
      const f = fingers[2], hem = add(lerp3(lerp3(f.e, hip, 0.5), E, 0.24), mul(belly, 0.7)), c = add(lerp3(lerp3(Wr, E, 0.5), hem, 0.5), belly);
      const g = `sailC${nm}`;
      b.tri(g, top, Wr, f.m, c, 0.02, low); b.quad(g, top, f.m, f.e, hem, c, 0.02, low); b.tri(g, top, Wr, c, E, 0, low); b.tri(g, top, E, c, hem, -0.02, low); b.tri(g, top, E, hem, hip, -0.03, low); b.tri(g, top, E, hip, S0, -0.03, low);
      // (and the small sail before the elbow)
      b.tri(g, top, S0, E, add(lerp3(S0, Wr, 0.5), mul(back, -0.6)), 0.02, low); b.tri(g, top, E, Wr, add(lerp3(S0, Wr, 0.5), mul(back, -0.6)), 0.02, low);
    }
    limb(b, `arm${nm}`, fur, [{ p: S0, x: 1.3, y: 1.3 }, { p: E, x: 0.85, y: 0.85 }], n);
    limb(b, `bone${nm}`, bone, [{ p: E, x: 0.8, y: 0.8 }, { p: lerp3(E, Wr, 0.5), x: 0.65, y: 0.65 }, { p: Wr, x: 0.8, y: 0.8 }], n);
    fingers.forEach((f) => limb(b, `bone${nm}`, bone, [{ p: Wr, x: 0.55, y: 0.55 }, { p: f.m, x: 0.5, y: 0.5 }, { p: f.e, x: 0.32, y: 0.32 }], n, { n: 5 }));
    limb(b, `bone${nm}`, bone, [{ p: Wr, x: 0.5, y: 0.5 }, { p: sum(Wr, mul(F, 1.8), mul(n, 0.6)), x: 0.2, y: 0.2 }], n, { n: 4 });
  }
  // ---- ITS FEET: small, hooked, drawn up; forward as it clings ----
  const paws: V3[] = [];
  for (const s of [1, -1]) {
    const hip = W([-4.0, s * 1.1, -0.8]), foot = W([mix1(-6.2, 2.4, P.legs), s * 1.5, mix1(-1.2, -4.4, P.legs)]);
    limb(b, `foot${s}`, fur, [{ p: hip, x: 0.9, y: 0.9 }, { p: foot, x: 0.6, y: 0.6 }], F, { n: 5 });
    limb(b, `foot${s}`, ink, [{ p: foot, x: 0.6, y: 0.9 }, { p: sum(foot, mul(norm(sub(foot, hip)), 1.4)), x: 0.2, y: 0.4 }], F, { n: 4 });
    paws.push(foot);
  }
  // ---- THE HEAD: a round skull, a short fox's snout, dark round eyes with a light in them; the ears as large as the head ----
  const hc = W([5.9, 0, 2.5]);
  const hf = B(turn([1, 0, 0], P.hy, P.hp, 0)), hl2 = norm(cross(turn([0, 0, 1], P.yaw, P.pitch, P.roll * 0.25), hf), L), hu = cross(hf, hl2);
  const H = (x: number, y: number, z: number): V3 => sum(hc, mul(hf, x * 1.14), mul(hl2, y * 1.14), mul(hu, z * 1.14));
  const hq = (x: number, z: number, w: number, up: number, dn: number): V3[] => cutRing({ c: H(x, 0, z), w: w * 1.14, up: up * 1.14, dn: dn * 1.14 }, hl2, hu, 10);
  b.loft('head', fur, [hq(-2.4, 0, 1.8, 1.7, 1.7), hq(-1.0, 0.1, 2.7, 2.5, 2.4), hq(0.8, 0, 2.7, 2.4, 2.3), hq(2.0, -0.5, 1.8, 1.4, 1.5), hq(3.7, -0.9, 1.2, 0.95, 1.0)], { cap: [true, true], dk: () => 0.05 });
  b.block('nose', ink, H(3.9, 0, -0.6), mul(hf, 0.55), mul(hl2, 0.85), mul(hu, 0.6));
  const ga = P.gape * 42 * RAD, jd = norm(add(mul(hf, Math.cos(ga)), mul(hu, -Math.sin(ga)))), hinge = H(0.8, 0, -1.6);
  limb(b, 'jaw', fur, [{ p: hinge, x: 0.6, y: 1.3 }, { p: add(hinge, mul(jd, 2.9)), x: 0.4, y: 0.7 }], hu, { n: 6, dk: () => -0.08 });
  if (P.gape > 0.2) {
    const a = H(1.0, 0, -1.4), u1 = H(3.2, 0, -1.6), d1 = add(hinge, mul(jd, 2.5));
    for (const s of [1, -1]) b.tri('maw', maw, add(a, mul(hl2, s)), add(u1, mul(hl2, s * 0.8)), add(d1, mul(hl2, s * 0.6)), 0, maw);
    b.quad('maw', maw, add(a, hl2), add(d1, mul(hl2, 0.6)), add(d1, mul(hl2, -0.6)), sub(a, hl2), 0.05, maw);
    for (const s of [1, -1]) limb(b, 'fang', pale, [{ p: H(3.2, s * 0.75, -1.4), x: 0.45, y: 0.45 }, { p: H(3.3, s * 0.7, -3.1), x: 0.12, y: 0.12 }], hf, { n: 4 });
  }
  for (const s of [1, -1]) {
    const way = norm(sum(mul(hu, 1), mul(hl2, s * 0.52), mul(hf, -0.05 - 0.5 * P.ears))), root = H(-0.5, s * 1.6, 1.6), tip = add(root, mul(way, 7.6));
    const side = squareTo(hl2, way), mid = add(root, mul(way, 3.6));
    const inn = add(root, mul(side, -s * 1.4)), out = sum(root, mul(side, s * 1.7), mul(hu, -0.5)), io = add(mid, mul(side, -s * 1.8)), oo = add(mid, mul(side, s * 2.2)), bk = sum(mid, mul(hf, -2.6));
    const e = `ear${s}`;
    b.quad(e, earIn, inn, out, oo, io, 0, fur); b.tri(e, earIn, io, oo, tip, 0, fur);
    b.tri(`earb${s}`, fur, inn, io, bk, 0.04, fur); b.tri(`earb${s}`, fur, io, tip, bk, 0.04, fur); b.tri(`earb${s}`, fur, oo, out, bk, 0.02, fur); b.tri(`earb${s}`, fur, tip, oo, bk, 0.02, fur);
  }
  for (const s of [1, -1]) { const e = H(1.7, s * 1.75, 0.45); b.dot(e, ink, 0, 'head', 0, 0, 2.4); b.dot(e, ink, 0, 'head', 0, 1, 2.4); b.dot(e, eye, 4, 'head', s > 0 ? 1 : -1, 0, 2.4); }
  return { tip: lerp3(H(3.6, 0, -1.6), add(hinge, mul(jd, 2.8)), 0.5), paws, mid: P.at };
}
