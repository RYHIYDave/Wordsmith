// THE RANGER'S FOX, PAINTED ANEW (art/companions_anew.ts): a brush as big as its body, black stockings, a white chest, great ears, a fine
// pointed face; light on its feet, high on thin legs, its back in one bow. How it moves is art/companions_art_moves.ts (quadPose), as it was.
import { RAD, add, cross, cutRing, lerp3, limb, mul, norm, pelt, ramp7, smooth, squareTo, sub, sum, FIVE } from './companions_anew_kit';
import type { Solid7, V3 } from './companions_anew_kit';
import { FOX_SPEC, joint, turn } from './companions_art_moves';
import type { QuadPose, QuadSpec } from './companions_art_moves';

const RED = ramp7('#2c0f38', '#5a1c40', '#93303c', '#cb5428', '#ee8230', '#fcb254', '#ffe098');
const WHITE = ramp7('#302858', '#645688', '#9c90b0', '#cfc6cc', '#efe8de', '#fffaf0', '#ffffff');
const BLACK = ramp7('#0b0924', '#14123a', '#201d4a', '#312e60', '#4a477c', '#6e6b9a', '#a4a2ba');
const NOSE = ramp7('#0c0a24', '#141230', '#1e1a3c', '#2c284e', '#46426a', '#7a78a0', '#c8c8e0');
const MAW = ramp7('#2a0a2a', '#4a1236', '#7a2040', '#a83a4c', '#cf6258', '#e88a72', '#f8b898');

export const FOX_FEET: QuadSpec = { ...FOX_SPEC, pivot: [0, 0, 13], feet: [[7.4, -2.5, 0], [7.4, 2.5, 0], [-7.4, -2.9, 0], [-7.4, 2.9, 0]] };

/** THE FOX in a pose. */
export function foxAnew(b: Solid7, P: QuadPose): { tip: V3; paws: V3[]; mid: V3 } {
  const red = pelt(b, RED, { edge: true, lift: 0.05 }), white = pelt(b, WHITE, { lift: 0.02 }), black = pelt(b, BLACK, { lift: 0.04 });
  const nose = pelt(b, NOSE, { whole: 0 }), maw = pelt(b, MAW, { whole: 0 });
  const piv = FOX_FEET.pivot, at: V3 = [P.x, P.y, P.z];
  const vec = (v: V3, k: number): V3 => turn(turn(v, P.twist * k, P.bend * k, 0), P.yaw, P.pitch, P.roll);
  const kOf = (x: number): number => smooth((x + 6) / 12);
  const W = (p: V3): V3 => add(add(at, piv), vec(sub(p, piv), kOf(p[0])));
  const V = (v: V3, x: number): V3 => vec(v, kOf(x));

  // ---- THE TRUNK: slim, the belly drawn up, the chest narrow and deep; white under it and up the front of the chest ----
  const coat = b.stuff({ ramp: RED, steps: FIVE, whole: 5, lift: 0.05, edge: true, seam: 1.0, paint: (u, v, t) => { const d = Math.min(v, 1 - v) * 2; return d > (u > 0.86 ? 0.3 : u > 0.62 ? 0.56 : 0.78) ? [white, t] : 0; } });
  const cuts: readonly (readonly [number, number, number, number, number])[] = [
    [-10.6, 14.8, 1.4, 1.4, 1.6], [-9.4, 14.6, 2.6, 2.3, 2.8], [-6.6, 14.4, 3.0, 2.7, 3.2], [-3.0, 14.2, 2.5, 2.5, 2.3], [0.6, 13.9, 2.6, 2.7, 2.7], [4.0, 13.6, 3.0, 3.1, 3.7], [7.2, 13.7, 3.0, 3.2, 4.0], [9.4, 14.2, 2.3, 2.6, 3.4], [10.6, 14.8, 1.4, 1.6, 2.2],
  ];
  b.loft('trunk', coat, cuts.map(([x, z, w, up, dn]) => cutRing({ c: W([x, 0, z]), w, up, dn }, V([0, 1, 0], x), V([0, 0, 1], x), 10)), { cap: [true, true] });

  // ---- THE LEGS: thin, black to above the wrist and the hock ----
  const paws: V3[] = [];
  P.feet.forEach((foot, i) => {
    const front = i < 2, s = i % 2 === 0 ? -1 : 1, fold = P.fold[i];
    const x0 = front ? 6.8 : -7.6;
    const top = W([x0, s * 2.2, front ? 13.4 : 14.0]);
    const low = add(foot, turn(front ? [0.3, 0, 2.8] : [-2.1, 0, 5.2], 0, fold, 0));
    const mid = joint(top, low, front ? 5.4 : 5.8, front ? 6.2 : 6.0, V([front ? -1 : 1, s * 0.1, 0], x0));
    const F = V([1, 0, 0], x0), Lf = V([0, s, 0], x0), nm = `${front ? 'fore' : 'hind'}${s}`;
    if (front) {
      limb(b, `sh${s}`, red, [{ p: add(top, mul(V([0, 0, 1], x0), 1.8)), x: 1.8, y: 0.9 }, { p: add(top, mul(Lf, 0.6)), x: 2.4, y: 1.5 }, { p: mid, x: 1.4, y: 1.25 }], F, { n: 8, turn: 22.5 });
      limb(b, nm, black, [{ p: lerp3(top, mid, 0.86), x: 1.45, y: 1.3 }, { p: mid, x: 1.45, y: 1.3 }, { p: lerp3(mid, low, 0.5), x: 1.2, y: 1.15 }, { p: low, x: 1.15, y: 1.15 }], F);
    } else {
      limb(b, `ha${s}`, red, [{ p: sum(top, mul(V([0, 0, 1], x0), 1.4), mul(F, -0.5)), x: 1.9, y: 1.0 }, { p: add(top, mul(Lf, 0.6)), x: 3.1, y: 1.6 }, { p: sum(lerp3(top, mid, 0.6), mul(Lf, 0.35), mul(F, -0.2)), x: 2.6, y: 1.5 }, { p: mid, x: 1.6, y: 1.3 }], F, { n: 8, turn: 22.5 });
      limb(b, nm, black, [{ p: lerp3(top, mid, 0.92), x: 1.6, y: 1.35 }, { p: mid, x: 1.55, y: 1.35 }, { p: lerp3(mid, low, 0.55), x: 1.2, y: 1.15 }, { p: low, x: 1.2, y: 1.15 }], F);
    }
    const pf = turn([1, 0, 0], 0, fold, 0), pu = turn([0, 0, 1], 0, fold, 0), pl: V3 = [0, 1, 0];
    limb(b, nm, black, [{ p: low, x: 1.2, y: 1.15 }, { p: sum(foot, mul(pu, 1.4), mul(pf, 0.1)), x: 1.15, y: 1.1 }], pf);
    const pw = (x: number, w: number, z: number): V3[] => ([[-1, 0], [-0.8, z], [0.8, z], [1, 0]] as const).map(([y, q]) => sum(foot, mul(pf, x), mul(pl, y * w), mul(pu, q)));
    b.loft(nm, black, [pw(-1.1, 0.95, 1.3), pw(0.4, 1.35, 1.8), pw(1.6, 1.4, 1.5), pw(2.6, 0.9, 0.8)], { cap: [true, true] });
    paws.push(foot);
  });

  // ---- THE BRUSH: as long and as thick as its body, thin at the root, swelling, its white end cut from the red in great teeth ----
  {
    let p = W([-10.0, 0, 15.2]);
    const pts: { p: V3; d: V3 }[] = [{ p, d: V([-1, 0, -0.1], -10) }];
    for (let j = 0; j < 7; j++) {
      const droop = 30 - P.tail[0] * 0.9 - j * 9.5, wag = P.tail[1] * (0.35 + 0.17 * j);
      const d = V(turn([-1, 0, 0], -wag, -droop, 0), -10);
      p = add(p, mul(d, 2.9));
      pts.push({ p, d });
    }
    const R = [1.2, 2.0, 3.3, 4.3, 4.6, 4.0, 2.6, 0.4];
    const brush = b.stuff({ ramp: RED, steps: FIVE, whole: 5, lift: 0.05, edge: true, paint: (u, v, t) => (u > 0.68 + 0.11 * Math.abs(((v * 4) % 1) - 0.5) * 2 ? [white, t] : 0) });
    b.loft('brush', brush, pts.map((q, i) => { const L = squareTo([0, 1, 0], q.d), U0 = cross(q.d, L), U = U0[2] < 0 ? mul(U0, -1) : U0; return cutRing({ c: q.p, w: R[i] * 0.95, up: R[i], dn: R[i] * 1.05 }, L, U, 8); }), { cap: [true, true] });
    // (a lock that stands off it below, where it is fullest)
    for (const [j, l] of [[3, 3.6]] as const) {
      const q = pts[j], L = squareTo([0, 1, 0], q.d), U0 = cross(q.d, L), U = U0[2] < 0 ? mul(U0, -1) : U0;
      const r = add(q.p, mul(U, -R[j] * 0.75)), tip = sum(r, mul(U, -l * 0.75), mul(q.d, l));
      b.loft(`tuft${j}`, red, [cutRing({ c: r, w: 1.5, up: 2.0, dn: 2.0 }, L, q.d, 6), cutRing({ c: tip, w: 0.1, up: 0.1, dn: 0.1 }, L, q.d, 6)], { cap: [true, true] });
    }
  }

  // ---- THE NECK, and the white bib that hangs from it in three points ----
  const nr = W([8.0, 0, 15.0]);
  const nd = V(turn(norm([7, 0, 5.4]), 0, P.neck, 0), 9);
  const [hy, hp, hr] = P.head;
  const sk = (v: V3): V3 => V(turn(turn(v, 0, 10, 0), hy, hp, hr), 9);
  const hf = sk([1, 0, 0]), hl = sk([0, 1, 0]), hu = sk([0, 0, 1]);
  const hc = add(nr, mul(nd, 5.9));
  const H = (x: number, y: number, z: number): V3 => sum(hc, mul(hf, x * 1.1), mul(hl, y * 1.1), mul(hu, z * 1.1));
  const bl = V([0, 1, 0], 9), bf = V([1, 0, 0], 9), bu = V([0, 0, 1], 9);
  const nk = b.stuff({ ramp: RED, steps: FIVE, whole: 5, lift: 0.05, edge: true, paint: (_u, v, t) => (Math.min(v, 1 - v) * 2 > 0.52 ? [white, t] : 0) });
  {
    const nu = squareTo(bu, nd);
    const c = (k: number, w: number, up: number, dn: number, jag = 0): V3[] => cutRing({ c: add(nr, mul(nd, k)), w, up, dn }, bl, nu, 10, nd, jag ? (j) => (j % 2 ? -jag : jag * 0.4) : undefined);
    b.loft('neck', nk, [c(6.0, 2.0, 1.9, 2.0), c(4.2, 2.9, 2.6, 3.3), c(1.6, 3.4, 3.0, 4.2), c(-1.0, 3.7, 3.3, 4.6, 1.8)], { cap: [true, false] });
    for (const [y, l] of [[-1.5, 3.4], [1.5, 3.4], [0, 4.8]] as const) {
      const r = sum(nr, mul(bf, 2.6 - Math.abs(y) * 0.5), mul(bl, y), mul(bu, -1.6));
      b.loft(`bib${y}`, white, [cutRing({ c: r, w: 1.6, up: 1.5, dn: 1.5 }, bl, bf, 6), cutRing({ c: sum(r, mul(bu, -l * 0.5), mul(bf, 0.5)), w: 1.2, up: 1.1, dn: 1.1 }, bl, bf, 6), cutRing({ c: sum(r, mul(bu, -l), mul(bf, -0.3)), w: 0.1, up: 0.1, dn: 0.1 }, bl, bf, 6)], { cap: [true, true] });
    }
  }

  // ---- THE HEAD: a wide brow, cheeks that end in a white point each, a fine straight muzzle, white beneath; great ears, black behind ----
  const face = b.stuff({ ramp: RED, steps: FIVE, whole: 4, lift: 0.07, edge: true, paint: (u, v, t) => (Math.min(v, 1 - v) * 2 > (u > 0.45 ? 0.42 : 0.56) ? [white, t] : 0) });
  const hcut = (x: number, z: number, w: number, up: number, dn: number, sq = 1): V3[] => cutRing({ c: H(x, 0, z), w: w * 1.1, up: up * 1.1, dn: dn * 1.1, sq }, hl, hu, 10);
  b.loft('head', face, [hcut(-2.6, 0.2, 2.0, 1.9, 1.7), hcut(-1.0, 0.3, 3.2, 2.6, 2.4), hcut(0.9, 0.1, 3.2, 2.5, 2.3), hcut(2.5, -0.4, 2.1, 1.7, 1.6), hcut(3.9, -0.8, 1.35, 1.1, 1.05), hcut(6.6, -1.2, 0.95, 0.85, 0.7)], { cap: [true, true] });
  for (const s of [1, -1]) {
    b.tri(`cheek${s}`, white, H(1.6, s * 2.7, -0.1), H(-2.4, s * 4.3, -1.5), H(1.4, s * 1.7, -2.0), 0.02, white);
    b.tri(`cheek${s}`, red, H(1.4, s * 2.9, 1.0), H(-2.4, s * 4.3, -1.5), H(1.6, s * 2.8, -0.2), 0.0, red);
  }
  b.block('nose', nose, H(6.9, 0, -1.0), mul(hf, 0.65), mul(hl, 0.8), mul(hu, 0.65));
  const ga = (2 + P.gape * 40) * RAD;
  const jd = norm(add(mul(hf, Math.cos(ga)), mul(hu, -Math.sin(ga)))), ju = cross(jd, hl), hinge = H(1.0, 0, -1.6);
  const J = (x: number, y: number, z: number): V3 => sum(hinge, mul(jd, x), mul(hl, y), mul(ju, z));
  const jc = (x: number, w: number, up: number, dn: number): V3[] => cutRing({ c: J(x, 0, 0), w, up, dn }, hl, ju, 6);
  b.loft('jaw', white, [jc(-0.4, 1.4, 0.4, 0.9), jc(2.2, 1.0, 0.3, 0.7), jc(4.8, 0.5, 0.2, 0.4)], { cap: [true, true], dk: () => -0.05 });
  if (P.gape > 0.14) {
    const a = H(1.2, 0, -1.4), u1 = H(5.4, 0, -1.8), d1 = J(3.8, 0, 0.3);
    for (const s of [1, -1]) b.quad('maw', maw, add(a, mul(hl, s)), add(u1, mul(hl, s * 0.6)), lerp3(u1, d1, 0.5), add(d1, mul(hl, s * 0.6)), -0.02, maw);
    b.quad('maw', maw, add(a, hl), add(d1, mul(hl, 0.6)), add(d1, mul(hl, -0.6)), sub(a, hl), 0.05, maw);
  }
  for (const s of [1, -1]) {
    const e = P.ears, back = Math.max(0, -e);
    const way = norm(sum(mul(hf, 0.05 + 0.3 * Math.max(0, e) - 1.0 * back), mul(hl, s * (0.34 + 0.2 * back)), mul(hu, 1 - 0.7 * back)));
    const root = H(-0.8, s * 2.0, 1.8), tip = add(root, mul(way, 6.0));
    const inn = add(root, sum(mul(hl, -s * 1.8), mul(hf, 0.6), mul(hu, 0.5))), out = add(root, sum(mul(hl, s * 1.7), mul(hf, 0.2), mul(hu, -0.9))), bk = add(root, mul(hf, -1.6));
    b.tri(`ear${s}`, white, inn, out, tip, -0.12, black);
    b.tri(`earb${s}`, black, inn, bk, tip, 0.02, black);
    b.tri(`earb${s}`, black, bk, out, tip, 0.02, black);
  }
  for (const s of [1, -1]) {
    const e = H(2.0, s * 1.95, 0.55);
    b.dot(e, nose, P.eyes > 0.5 ? 0 : 2, 'head', 0, 0, 2.2);
    if (P.eyes > 0.5) b.dot(e, nose, 0, 'head', 0, -1, 2.2);
  }
  return { tip: lerp3(H(7.0, 0, -1.2), J(4.8, 0, 0), 0.5), paws, mid: W([0, 0, 14]) };
}
