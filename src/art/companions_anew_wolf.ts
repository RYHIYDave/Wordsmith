// THE RANGER'S WOLF, PAINTED ANEW (art/companions_anew.ts): a deep chest under a mane that stands up, lean behind it, on long legs, its
// head carried low in front of its shoulders. How it moves is art/companions_art_moves.ts (quadPose), as it was.
import { FIVE, RAD, THREE, add, clamp, cross, cutRing, dot, len, lerp3, limb, mix1, mul, norm, pelt, ramp7, smooth, squareTo, sub, sum } from './companions_anew_kit';
import type { Cut, Solid7, V3 } from './companions_anew_kit';
import { WOLF_SPEC, joint, turn } from './companions_art_moves';
import type { QuadPose, QuadSpec } from './companions_art_moves';

const GREY = ramp7('#17153a', '#2d2c54', '#4b4e72', '#747a90', '#a2a6ae', '#cfcdc8', '#f0eadc');
const DARK = ramp7('#0f0d2c', '#17163a', '#24244c', '#363962', '#4d537c', '#717898', '#a4abbc');
const CREAM = ramp7('#2f2550', '#62507a', '#988296', '#bda596', '#e2cea9', '#f8ebca', '#fff9e8');
const TAWNY = ramp7('#241640', '#43284e', '#704458', '#a06c5c', '#cb9a6c', '#eac790', '#fbe6ba');
const NOSE = ramp7('#0c0a24', '#141230', '#1e1a3c', '#2c284e', '#46426a', '#7a78a0', '#c8c8e0');
const EYE = ramp7('#6a3010', '#a05a14', '#d08a1c', '#f0b428', '#ffd24a', '#ffe88a', '#fff8d0');
const MAW = ramp7('#2a0a2a', '#4a1236', '#7a2040', '#a83a4c', '#cf6258', '#e88a72', '#f8b898');
const TOOTH = ramp7('#6a5a70', '#9a8a90', '#c8b8a8', '#e8dcc4', '#fbf4e0', '#ffffff', '#ffffff');

export const WOLF_FEET: QuadSpec = { ...WOLF_SPEC, pivot: [0, 0, 17], feet: [[10.6, -3.5, 0], [10.6, 3.5, 0], [-11.6, -4.3, 0], [-11.6, 4.3, 0]] };

/** THE WOLF in a pose, its pieces laid into `b`. Gives back where its bite is, and its paws. */
export function wolfAnew(b: Solid7, P: QuadPose): { tip: V3; paws: V3[]; mid: V3 } {
  const grey = pelt(b, GREY, { edge: true }), dark = pelt(b, DARK, { edge: true }), cream = pelt(b, CREAM, { lift: 0.03 }), tawny = pelt(b, TAWNY, { lift: 0.03 });
  const far = pelt(b, TAWNY, { lift: -0.1 });
  const nose = pelt(b, NOSE, { whole: 0 }), eye = pelt(b, EYE, { whole: 0, steps: undefined }), maw = pelt(b, MAW, { whole: 0 }), tooth = pelt(b, TOOTH, { whole: 0, bold: 1.8, least: 3 });
  // ---- its frame: the haunches, and the chest that bends over them; between them it flexes ----
  const piv = WOLF_FEET.pivot, at: V3 = [P.x, P.y, P.z];
  const vec = (v: V3, k: number): V3 => turn(turn(v, P.twist * k, P.bend * k, 0), P.yaw, P.pitch, P.roll);
  const kOf = (x: number): number => smooth((x + 9) / 18);
  const W = (p: V3): V3 => add(add(at, piv), vec(sub(p, piv), kOf(p[0])));
  const V = (v: V3, x: number): V3 => vec(v, kOf(x));
  const br = 1 + 0.03 * P.breath;

  // ---- THE TRUNK: a deep chest, a tucked belly, lean loins; dark along the back, cream under it, the edge between them in big locks ----
  const N = 12;
  const coat = b.stuff({ ramp: GREY, steps: FIVE, whole: 5, lift: 0.04, edge: true, seam: 1.1, paint: (u, v, t) => {
    const d = Math.min(v, 1 - v) * 2, saw = Math.abs(((u * 5.2) % 1) - 0.5) * 2;
    if (d < 0.2 + 0.13 * saw) return [dark, t];
    if (d > 0.72 - 0.1 * saw && u > 0.12) return [cream, t];
    return 0;
  } });
  const cuts: readonly (readonly [number, number, number, number, number])[] = [
    [-16.2, 19.6, 1.8, 1.8, 2.2], [-14.6, 19.2, 3.5, 3.1, 3.8], [-10.8, 18.8, 4.2, 3.9, 4.6], [-5.6, 18.6, 3.5, 3.6, 3.7], [-0.6, 18.2, 3.8, 4.1, 4.4],
    [4.4, 17.8, 4.7, 5.2, 6.2], [9.2, 17.6, 4.9, 5.6, 6.8], [12.8, 18.0, 4.0, 4.8, 5.8], [15.0, 18.4, 2.6, 3.2, 3.8],
  ];
  b.loft('trunk', coat, cuts.map(([x, z, w, up, dn]) => cutRing({ c: W([x, 0, z]), w: w * (x > -4 ? br : 1), up, dn }, V([0, 1, 0], x), V([0, 0, 1], x), N)), { cap: [true, true] });

  // ---- THE LEGS ----
  const paws: V3[] = [];
  P.feet.forEach((foot, i) => {
    const front = i < 2, s = i % 2 === 0 ? -1 : 1, fold = P.fold[i];
    const x0 = front ? 9.4 : -11.4;
    const top = W([x0, s * (front ? 3.5 : 3.3), front ? 18.2 : 18.4]);
    const low = add(foot, turn(front ? [0.5, 0, 3.4] : [-2.7, 0, 6.4], 0, fold, 0));
    const mid = joint(top, low, front ? 7.4 : 7.6, front ? 8.2 : 7.8, V([front ? -1 : 1, s * 0.12, 0], x0));
    const F = V([1, 0, 0], x0), Lf = V([0, s, 0], x0);
    const nm = `${front ? 'fore' : 'hind'}${s}`;
    if (front) {
      // (the shoulder: the blade and the upper arm under the fur, running down into the elbow)
      limb(b, `sh${s}`, grey, [{ p: sum(top, mul(V([0, 0, 1], x0), 3.4), mul(F, -1.2)), x: 2.4, y: 1.2 }, { p: sum(top, mul(V([0, 0, 1], x0), 0.6), mul(Lf, 0.9)), x: 3.7, y: 2.2 }, { p: add(lerp3(top, mid, 0.55), mul(Lf, 0.5)), x: 3.0, y: 2.0 }, { p: mid, x: 1.9, y: 1.7 }], F, { n: 8, turn: 22.5 });
      limb(b, nm, tawny, [{ p: lerp3(top, mid, 0.8), x: 2.0, y: 1.7 }, { p: add(mid, mul(F, -0.2)), x: 2.1, y: 1.8 }, { p: lerp3(mid, low, 0.45), x: 1.65, y: 1.45 }, { p: lerp3(mid, low, 0.92), x: 1.4, y: 1.35 }, { p: low, x: 1.6, y: 1.5 }], F);
    } else {
      // (the haunch: one great muscle from the hip to the knee, over the lean loin)
      limb(b, `ha${s}`, grey, [{ p: sum(top, mul(V([0, 0, 1], x0), 2.4), mul(F, -0.8)), x: 2.6, y: 1.4 }, { p: sum(top, mul(Lf, 0.8), mul(F, 0.2)), x: 4.3, y: 2.3 }, { p: sum(lerp3(top, mid, 0.55), mul(Lf, 0.5), mul(F, -0.4)), x: 3.7, y: 2.2 }, { p: mid, x: 2.2, y: 1.8 }], F, { n: 8, turn: 22.5 });
      limb(b, nm, tawny, [{ p: lerp3(top, mid, 0.86), x: 2.3, y: 1.7 }, { p: mid, x: 2.2, y: 1.75 }, { p: lerp3(mid, low, 0.5), x: 1.75, y: 1.45 }, { p: lerp3(mid, low, 0.9), x: 1.3, y: 1.25 }, { p: low, x: 1.5, y: 1.35 }], F);
    }
    // (the lower leg down to the paw, one with it; the paw: a wedge with its toes forward)
    const pf = turn([1, 0, 0], 0, fold, 0), pu = turn([0, 0, 1], 0, fold, 0), pl: V3 = [0, 1, 0];
    limb(b, nm, tawny, [{ p: low, x: 1.6, y: 1.5 }, { p: sum(foot, mul(pu, 1.9), mul(pf, 0.1)), x: 1.45, y: 1.4 }], pf);
    const pw = (x: number, w: number, z0: number, z1: number): V3[] => ([[-1, z0], [-0.8, z1], [0.8, z1], [1, z0]] as const).map(([y, z]) => sum(foot, mul(pf, x), mul(pl, y * w), mul(pu, z)));
    b.loft(nm, cream, [pw(-1.5, 1.2, 0, 1.7), pw(0.2, 1.8, 0, 2.3), pw(1.9, 1.9, 0, 2.0), pw(3.2, 1.3, 0, 1.0)], { cap: [true, true] });
    paws.push(foot);
    void far;
  });

  // ---- THE TAIL: a brush, thin at the root, full below the middle, dark at its end; it hangs, and rises as it is raised ----
  {
    let p = W([-15.6, 0, 20.2]);
    const pts: { p: V3; d: V3 }[] = [{ p, d: V([-1, 0, -0.3], -16) }];
    for (let j = 0; j < 5; j++) {
      const droop = 48 - P.tail[0] * 0.9 - j * 7, wag = P.tail[1] * (0.4 + 0.22 * j);
      const d = V(turn([-1, 0, 0], -wag, -droop, 0), -16);
      p = add(p, mul(d, 3.35));
      pts.push({ p, d });
    }
    const R = [1.5, 2.2, 3.0, 3.3, 2.7, 0.7];
    const brush = b.stuff({ ramp: GREY, steps: FIVE, whole: 5, lift: 0.03, edge: true, paint: (u, v, t) => (u > 0.64 + 0.1 * Math.abs(((v * 4) % 1) - 0.5) * 2 ? [dark, t] : Math.min(v, 1 - v) * 2 > 0.7 ? [cream, t] : 0) });
    b.loft('tail', brush, pts.map((q, i) => { const L = squareTo([0, 1, 0], q.d), U = cross(q.d, L); const up = U[2] < 0 ? mul(U, -1) : U; return cutRing({ c: q.p, w: R[i], up: R[i], dn: R[i] * 1.1 }, L, up, 8); }), { cap: [true, true] });
  }

  // ---- THE NECK AND ITS MANE: a shell of fur round neck and shoulders, standing up along the top, its hind edge in great points ----
  const nr = W([11.2, 0, 19.6]);
  const nd = V(turn(norm([8, 0, 1.6]), 0, P.neck, 0), 11);
  const [hy, hp, hr] = P.head;
  const sk = (v: V3): V3 => V(turn(turn(v, 0, 12, 0), hy, hp, hr), 11);
  const hf = sk([1, 0, 0]), hl = sk([0, 1, 0]), hu = sk([0, 0, 1]);
  const hc = sum(nr, mul(nd, 9.2));
  const H = (x: number, y: number, z: number): V3 => sum(hc, mul(hf, x), mul(hl, y), mul(hu, z));
  const bl = V([0, 1, 0], 11), bu = V([0, 0, 1], 11), bf = V([1, 0, 0], 11);
  const mane = b.stuff({ ramp: GREY, steps: FIVE, whole: 5, lift: 0.04, edge: true, paint: (_u, v, t) => { const d = Math.min(v, 1 - v) * 2; return d < 0.3 ? [dark, t] : d > 0.62 ? [cream, t] : 0; } });
  {
    const n = 12;
    const jag = (k: number) => (j: number): number => (j % 2 ? -k : k * 0.5);
    const m = (k: number, w: number, up: number, dn: number, dz: number, j = 0): V3[] => {
      const c = k > 0.5 ? lerp3(nr, hc, (k - 0.5) * 1.7) : add(nr, mul(bf, (k - 0.5) * 15));
      const h = smooth(k), L = norm(add(mul(bl, 1 - h), mul(hl, h))), U = norm(add(mul(bu, 1 - h), mul(hu, h))), F = norm(add(mul(bf, 1 - h), mul(nd, h)));
      return cutRing({ c: add(c, mul(U, dz)), w, up, dn }, L, U, n, F, j ? jag(j) : undefined);
    };
    b.loft('mane', mane, [m(1.02, 3.0, 3.2, 3.0, 0), m(0.86, 4.6, 5.0, 5.2, 0), m(0.62, 5.6, 6.6, 8.0, 0), m(0.38, 6.1, 7.4, 9.2, 0), m(0.17, 6.7, 8.3, 9.4, 0.2, 3.4)], { cap: [true, false] });
    // (the crest: it stands up along the neck and over the shoulders, five great points leaning back, the tallest over the withers)
    const crest: readonly (readonly [number, number, number, number, number])[] = [[0.98, 2.4, 3.6, 1.5, 0.3], [0.8, 3.6, 4.6, 1.7, -1], [0.62, 4.6, 5.2, 1.8, 1], [0.42, 5.2, 5.2, 1.9, -0.9], [0.24, 5.4, 4.8, 2.0, 0.9], [0.06, 5.0, 3.6, 2.2, -0.2]];
    crest.forEach(([k, off, tall, deep, sd], i) => {
      const h = smooth(k), U = norm(add(mul(bu, 1 - h), mul(hu, h))), F = norm(add(mul(bf, 1 - h), mul(nd, h)));
      const c = k > 0.5 ? lerp3(nr, hc, (k - 0.5) * 1.7) : add(nr, mul(bf, (k - 0.5) * 15));
      const r = sum(c, mul(U, off), mul(bl, sd * 1.5)), tip = sum(r, mul(U, tall), mul(F, -tall * 0.62), mul(bl, sd * 1.7));
      b.loft(`crest${i}`, dark, [cutRing({ c: r, w: 2.2, up: deep, dn: deep * 1.2 }, bl, F, 6), cutRing({ c: sum(lerp3(r, tip, 0.5), mul(U, 0.5)), w: 1.5, up: deep * 0.7, dn: deep * 0.8 }, bl, F, 6), cutRing({ c: tip, w: 0.15, up: 0.15, dn: 0.15 }, bl, F, 6)], { cap: [true, true] });
    }); }

  // ---- THE HEAD: a broad skull, a brow over the eyes, a stop, a long square muzzle; cheeks of pale fur swept back; the ears up ----
  const face = b.stuff({ ramp: GREY, steps: FIVE, whole: 4, lift: 0.05, edge: true, paint: (u, v, t) => {
    const d = Math.min(v, 1 - v) * 2;
    if (d > (u > 0.55 ? 0.34 : 0.5)) return [cream, t];
    return u < 0.36 && d < 0.3 ? [dark, t] : 0;
  } });
  const S2 = 10;
  const hcut = (x: number, z: number, w: number, up: number, dn: number, sq = 1): V3[] => cutRing({ c: H(x, 0, z), w, up, dn, sq }, hl, hu, S2);
  b.loft('head', face, [hcut(-3.4, 0.2, 2.6, 2.6, 2.4), hcut(-1.6, 0.4, 4.0, 3.5, 3.4), hcut(1.2, 0.3, 3.9, 3.4, 3.2), hcut(2.9, -0.1, 3.1, 2.7, 2.5, 1.2), hcut(4.2, -0.6, 2.1, 1.7, 1.6, 1.3), hcut(6.8, -1.0, 1.7, 1.5, 1.25, 1.3), hcut(8.9, -1.2, 1.35, 1.25, 1.0, 1.2)], { cap: [true, true] });
  // (the cheeks: a ruff of three points a side, behind the jaw)
  for (const s of [1, -1]) {
    const pts: V3[] = [H(1.6, s * 3.3, -0.2), H(1.0, s * 2.7, -2.6)];
    b.tri(`cheek${s}`, cream, H(1.4, s * 3.6, 1.0), H(-3.6, s * 5.0, -0.4), H(0.6, s * 3.6, -1.4), 0.02, cream);
    b.tri(`cheek${s}`, cream, H(1.0, s * 3.6, -0.6), H(-3.0, s * 4.3, -3.2), H(0.4, s * 2.6, -3.0), -0.02, cream);
    void pts;
  }
  b.block('nose', nose, H(9.1, 0, -0.75), mul(hf, 0.85), mul(hl, 1.15), mul(hu, 0.85));
  // (the jaw, hinged under the eyes; open, the red of the mouth and its fangs)
  const ga = (3 + P.gape * 44) * RAD;
  const jd = norm(add(mul(hf, Math.cos(ga)), mul(hu, -Math.sin(ga)))), ju = cross(jd, hl);
  const hinge = H(1.4, 0, -2.0);
  const J = (x: number, y: number, z: number): V3 => sum(hinge, mul(jd, x), mul(hl, y), mul(ju, z));
  const jc = (x: number, w: number, up: number, dn: number): V3[] => cutRing({ c: J(x, 0, 0), w, up, dn, sq: 1.2 }, hl, ju, 8);
  b.loft('jaw', cream, [jc(-0.6, 1.9, 0.6, 1.4), jc(2.4, 1.55, 0.4, 1.1), jc(5.0, 1.2, 0.3, 0.9), jc(6.5, 0.7, 0.2, 0.5)], { cap: [true, true], dk: () => -0.05 });
  if (P.gape > 0.14) {
    // (the throat: a wedge of red between the jaws)
    const a = H(1.6, 0, -1.6), u1 = H(7.6, 0, -2.0), d1 = J(5.6, 0, 0.35);
    for (const s of [1, -1]) b.quad('maw', maw, add(a, mul(hl, s * 1.6)), add(u1, mul(hl, s * 1.0)), lerp3(u1, d1, 0.5), add(d1, mul(hl, s * 0.9)), -0.05, maw);
    b.quad('maw', maw, add(a, mul(hl, 1.3)), add(d1, mul(hl, 0.9)), add(d1, mul(hl, -0.9)), add(a, mul(hl, -1.3)), 0.05, maw);
    for (const s of [1, -1]) {
      const fu = H(7.4, s * 1.25, -1.7), fd = J(5.7, s * 0.95, 0.2);
      b.loft('fang', tooth, [cutRing({ c: fu, w: 0.55, up: 0.6, dn: 0.6 }, hl, hf, 4), cutRing({ c: add(fu, mul(hu, -1.7 - 0.9 * P.snarl)), w: 0.12, up: 0.12, dn: 0.12 }, hl, hf, 4)], { cap: [true, true] });
      b.loft('fang', tooth, [cutRing({ c: fd, w: 0.5, up: 0.5, dn: 0.5 }, hl, jd, 4), cutRing({ c: add(fd, mul(ju, 1.5)), w: 0.1, up: 0.1, dn: 0.1 }, hl, jd, 4)], { cap: [true, true] });
    }
    if (P.tongue > 0.25) limb(b, 'tongue', maw, [{ p: J(1.8, 0, 0.5), x: 0.6, y: 1.0 }, { p: J(5.2, 0, 0.8), x: 0.5, y: 1.0 }, { p: J(6.6, 0, -0.9 * P.tongue), x: 0.4, y: 0.8 }], ju, { dk: () => 0.12 });
  }
  // (the ears: tall, open to the front, dark in the hollow)
  for (const s of [1, -1]) {
    const e = P.ears, back = Math.max(0, -e);
    const way = norm(sum(mul(hf, 0.1 + 0.3 * Math.max(0, e) - 1.1 * back), mul(hl, s * (0.26 + 0.25 * back)), mul(hu, 1 - 0.75 * back)));
    const root = H(-1.0, s * 2.35, 2.5), tip = add(root, mul(way, 6.4));
    const inn = add(root, sum(mul(hl, -s * 1.9), mul(hf, 0.7), mul(hu, 0.5))), out = add(root, sum(mul(hl, s * 1.9), mul(hf, 0.3), mul(hu, -0.9))), bk = add(root, mul(hf, -1.7));
    b.tri(`ear${s}`, tawny, inn, out, tip, -0.12, dark);
    b.tri(`earb${s}`, dark, inn, bk, tip, 0.02, dark);
    b.tri(`earb${s}`, dark, bk, out, tip, 0.02, dark);
  }
  // (its eyes: amber under a dark brow)
  for (const s of [1, -1]) {
    const e = H(3.05, s * 2.35, 0.75);
    if (P.eyes > 0.5) { b.dot(e, eye, 4, 'head', 0, 0, 2.2); b.dot(e, eye, 3, 'head', s > 0 ? 1 : -1, 0, 2.2); b.dot(e, nose, 1, 'head', 0, -1, 2.2); b.dot(e, nose, 1, 'head', s > 0 ? 1 : -1, -1, 2.2); }
    else { b.dot(e, nose, 1, 'head', 0, 0, 2.2); b.dot(e, nose, 1, 'head', s > 0 ? 1 : -1, 0, 2.2); }
  }
  void THREE; void mix1; void dot; void len; void clamp;
  return { tip: lerp3(H(9.5, 0, -1.6), J(6.2, 0, 0), 0.5), paws, mid: W([0, 0, 18]) };
}
export type { Cut };
