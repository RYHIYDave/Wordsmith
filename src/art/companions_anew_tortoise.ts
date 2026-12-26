// THE RANGER'S TORTOISE, PAINTED ANEW (art/companions_anew.ts): a high dome of seven great plates, each raised round a warm heart, a notched rim under them;
// a stubborn old face on a wrinkled neck; strong forelegs with a few big scales. How it moves is art/companions_art_moves.ts (tortPose), as it was.
import { FIVE, RAD, add, cross, cutRing, lerp3, limb, mul, norm, pelt, ramp7, sub, sum } from './companions_anew_kit';
import type { Solid7, V3 } from './companions_anew_kit';
import { TORT_FEET, joint, turn } from './companions_art_moves';
import type { TortPose } from './companions_art_moves';

const HORN = ramp7('#14102e', '#291e3c', '#46343e', '#6c5240', '#957444', '#bf9c56', '#e6cc88');
const SEAM = ramp7('#0c0a24', '#14102e', '#1e1836', '#2c223c', '#3e3040', '#584648', '#7e6a58');
const HEART = ramp7('#2c1236', '#5c2636', '#964030', '#c8622c', '#e88c38', '#f8b85c', '#ffe09a');
const RIMS = ramp7('#1a1434', '#352844', '#5a4648', '#847050', '#b09a5e', '#d6c47e', '#f4eab4');
const HIDE = ramp7('#15163a', '#272c50', '#3e4860', '#5c6a6c', '#7e8e76', '#a6b286', '#d4d8ae');
const PALE = ramp7('#2c2450', '#5c4c68', '#94806e', '#c2aa72', '#e2cc88', '#f6e8b0', '#fffbe0');
const INKS = ramp7('#0a0822', '#101030', '#1a1a3c', '#2c284e', '#46426a', '#7a78a0', '#c8c8e0');
const EYE = ramp7('#6a3010', '#a05a14', '#d08a1c', '#f0b428', '#ffd24a', '#ffe88a', '#fff8d0');

const PIVOT: V3 = [0, 0, 8];
/** The dome: how long, broad and high, and where its rim is. */
const A = 13.4, B0 = 11.2, C0 = 13.6, RIM = 6.4;
/** A point of the dome over (x, y) of its plan (1: its rim), `off` outside it. */
function dome(x: number, y: number, off = 0): V3 {
  const r = Math.min(1, Math.hypot(x, y)), z = C0 * Math.pow(1 - Math.pow(r, 2.5), 0.62);
  const p: V3 = [x * A, y * B0, RIM + z];
  const n = norm([(x / A) * 1.2, (y / B0) * 1.2, ((z + 2.4) / (C0 * C0)) * 1.1]);
  return add(p, mul(n, off));
}
/** Its plates, in the plan: three down the spine, two on either side. */
const PLATES: readonly (readonly (readonly [number, number])[])[] = ((): (readonly [number, number])[][] => {
  const spine: (readonly [number, number])[][] = [
    [[0.95, 0.2], [0.64, 0.42], [0.32, 0.28], [0.32, -0.28], [0.64, -0.42], [0.95, -0.2]],
    [[0.32, 0.28], [0, 0.46], [-0.34, 0.28], [-0.34, -0.28], [0, -0.46], [0.32, -0.28]],
    [[-0.34, 0.28], [-0.66, 0.42], [-0.96, 0.18], [-0.96, -0.18], [-0.66, -0.42], [-0.34, -0.28]],
  ];
  const sideF: (readonly [number, number])[] = [[0.95, 0.2], [0.64, 0.42], [0.32, 0.28], [0, 0.46], [0, 0.985], [0.5, 0.855], [0.85, 0.5]];
  const sideR: (readonly [number, number])[] = [[0, 0.46], [-0.34, 0.28], [-0.66, 0.42], [-0.96, 0.18], [-0.85, 0.5], [-0.5, 0.855], [0, 0.985]];
  const flip = (p: (readonly [number, number])[]): (readonly [number, number])[] => p.map(([x, y]) => [x, -y] as const).reverse();
  return [...spine, sideF, sideR, flip(sideF), flip(sideR)];
})();

/** THE TORTOISE in a pose. */
export function tortoiseAnew(b: Solid7, P: TortPose): { tip: V3; paws: V3[]; mid: V3 } {
  const horn = pelt(b, HORN, { edge: true, lift: 0.05 }), seam = pelt(b, SEAM), heart = pelt(b, HEART, { lift: 0.05, whole: 4 }), rims = pelt(b, RIMS, { edge: true, lift: 0.03 }), hide = pelt(b, HIDE, { edge: true, lift: 0.04, seam: 1.4 }), pale = pelt(b, PALE, { lift: 0.02 });
  const ink = pelt(b, INKS, { whole: 0 }), eye = pelt(b, EYE, { whole: 0 });
  const at: V3 = [P.x, P.y, P.z];
  const V = (v: V3): V3 => turn(v, P.yaw, P.pitch, P.roll);
  const W = (p: V3): V3 => add(add(at, PIVOT), V(sub(p, PIVOT)));
  // ---- THE SHELL ----
  const M = 18;
  const round = (r: number, z?: number): V3[] => Array.from({ length: M }, (_, j) => { const a = (j / M) * Math.PI * 2, p = dome(Math.cos(a) * r, Math.sin(a) * r, -0.3); return W(z === undefined ? p : [p[0], p[1], z]); });
  b.loft('under', seam, [round(0.02), round(0.35), round(0.65), round(0.86), round(0.97), round(1.0, RIM)], {});
  PLATES.forEach((pl, i) => {
    // (each plate: its foot drawn in from the seam, a slope up to a raised heart, the heart itself a low roof)
    const c = pl.reduce((s, p) => [s[0] + p[0] / pl.length, s[1] + p[1] / pl.length], [0, 0]);
    const to = (p: readonly [number, number], k: number, off: number): V3 => W(dome(c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k, off));
    const foot = pl.map((p) => to(p, 0.93, 0.3)), step = pl.map((p) => to(p, 0.84, 1.0)), lip = pl.map((p) => to(p, 0.46, 1.9)), top = W(dome(c[0], c[1], 2.5));
    b.loft(`plate${i}`, horn, [foot, step, lip], {});
    for (let j = 0; j < lip.length; j++) b.tri(`heart${i}`, heart, lip[j], lip[(j + 1) % lip.length], top, 0.02, heart);
  });
  // (the rim: a skirt of small plates that flares, its edge notched between them)
  const skirt = (r: number, z: number, notch: number): V3[] => Array.from({ length: 24 }, (_, j) => { const a = ((j + 0.5) / 24) * Math.PI * 2, k = r - (j % 2 ? notch : 0); return W([Math.cos(a) * A * k, Math.sin(a) * B0 * k, z]); });
  b.loft('rim', rims, [skirt(0.97, RIM + 2.2, 0), skirt(1.09, RIM + 0.3, 0.012), skirt(1.13, RIM - 1.0, 0.045), skirt(1.0, RIM - 1.4, 0)], {});
  b.loft('belly', pale, [skirt(1.0, RIM - 1.3, 0), skirt(0.86, RIM - 3.4, 0), skirt(0.5, RIM - 3.8, 0)], { cap: [false, true] });
  // (a stub of a tail)
  limb(b, 'tail', hide, [{ p: W([-12.4, 0, 5.2]), x: 1.4, y: 1.6 }, { p: W([-15.4, 0, 3.6]), x: 0.4, y: 0.5 }], V([0, 0, 1]));

  // ---- THE LEGS: pillars; the fore ones bowed out, broad, with a few great scales down the front ----
  const paws: V3[] = [];
  P.feet.forEach((foot, i) => {
    const front = i < 2, s = i % 2 === 0 ? -1 : 1, r0 = TORT_FEET[i];
    void r0;
    const top = W([front ? 8.6 : -8.4, s * (front ? 7.4 : 7.0), 7.0]);
    const ankle = add(foot, [front ? -0.3 : 0.1, 0, 2.2 + P.fold[i] * 0.02]);
    const knee = joint(top, ankle, 5.0, 4.6, V([front ? 0.2 : -0.1, s, 0.5]));
    const out: V3 = norm([front ? 0.8 : -0.25, s * 0.9, 0]);
    const nm = `leg${i}`, k = front ? 1.14 : 1;
    if (front) limb(b, nm, hide, [{ p: top, x: 3.0 * k, y: 2.7 * k }, { p: knee, x: 3.0 * k, y: 2.7 * k }, { p: lerp3(knee, ankle, 0.6), x: 2.5 * k, y: 2.4 * k }, { p: ankle, x: 2.3 * k, y: 2.2 * k }], out, { n: 8, turn: 22.5 });
    else {
      // (the hind ones in one round bend from the shell to the foot, thick above and slender at the ankle: no corner at the knee)
      const on = (u: number): V3 => sum(mul(top, (1 - u) * (1 - u)), mul(lerp3(lerp3(top, ankle, 0.5), knee, 0.8), 2 * u * (1 - u)), mul(ankle, u * u));
      limb(b, nm, hide, [0, 0.22, 0.42, 0.62, 0.82, 1].map((u) => ({ p: on(u), x: 3.3 - 1.25 * u, y: 3.1 - 1.15 * u })), out, { n: 8, turn: 22.5 });
    }
    // (the foot: a round broad cushion, wider than the leg above it, its sole drawn in)
    const pad = (r: number, z: number): V3[] => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * Math.PI * 2; return add(foot, [Math.cos(a) * r * 1.06, Math.sin(a) * r, z]); });
    b.loft(nm, hide, [pad(2.1 * k, 3.4), pad(3.1 * k, 2.5), pad(3.55 * k, 1.35), pad(3.2 * k, 0.4), pad(2.3 * k, 0)], { cap: [true, true] });
    if (front) for (const [q, w] of [[0.25, 1.9], [0.72, 1.7]] as const) {
      // (a scale: a plate of horn that stands off the leg, its lower edge a point)
      const c = lerp3(knee, foot, q), sd = norm(cross([0, 0, 1], out)), o = 2.7 * k;
      b.tri(`scale${i}${q}`, rims, sum(c, mul(out, o), mul(sd, w), [0, 0, 1.2]), sum(c, mul(out, o + 0.2), mul(sd, -w), [0, 0, 1.2]), sum(c, mul(out, o + 0.9), [0, 0, -1.6]), 0.02, rims);
    }
    // (its nails: broad and blunt, round the front of the foot and its outer side, so that some of them are seen from behind too)
    for (const deg of front ? [-34, 2, 38] : [2, 50, 98]) {
      const a = deg * RAD * s, d: V3 = [Math.cos(a), Math.sin(a), 0], p = sum(foot, mul(d, 3.0 * k), [0, 0, 1.0]);
      limb(b, `claw${i}`, pale, [{ p, x: 0.95, y: 0.9 }, { p: sum(p, mul(d, 1.5), [0, 0, -0.55]), x: 0.5, y: 0.4 }], [0, 0, 1], { n: 5 });
    }
    paws.push(foot);
  });

  // ---- THE NECK AND THE HEAD: a wrinkled neck, a blunt skull, a heavy lid over a small eye, a hooked beak set hard, the mouth turned down ----
  const root = W([9.6, 0, 7.8]), nd = V(turn(norm([1, 0, 0.5]), P.head[0] * 0.5, 0, 0));
  const hc = add(root, mul(nd, 1.2 + 7.0 * P.neck));
  const hf = V(turn([1, 0, 0], P.head[0], P.head[1] - 4, P.head[2])), hl = norm(cross([0, 0, 1], hf), [0, 1, 0]), hu = cross(hf, hl);
  const H = (x: number, y: number, z: number): V3 => sum(hc, mul(hf, x * 1.12), mul(hl, y * 1.12), mul(hu, z * 1.12));
  const neck = b.stuff({ ramp: HIDE, steps: FIVE, whole: 4, lift: 0.02, paint: (_u, v, t) => (Math.min(v, 1 - v) * 2 > 0.66 ? [pale, t] : 0) });
  const n0 = sub(root, mul(nd, 3)), nl = norm(cross([0, 0, 1], nd)), nu = cross(nd, nl);
  const nk = (k: number, r: number): V3[] => cutRing({ c: lerp3(n0, H(-1.6, 0, -0.2), k), w: r, up: r, dn: r * 1.05 }, nl, nu, 8);
  b.loft('neck', neck, [nk(0, 2.7), nk(0.4, 2.6), nk(0.55, 2.2), nk(0.7, 2.65), nk(0.84, 2.2), nk(1, 2.5)], { cap: [true, true] });
  const face = b.stuff({ ramp: HIDE, steps: FIVE, whole: 4, lift: 0.07, edge: true, paint: (_u, v, t) => (Math.min(v, 1 - v) * 2 > 0.64 ? [pale, t] : 0) });
  const cut = (x: number, z: number, w: number, up: number, dn: number, sq = 1.2): V3[] => cutRing({ c: H(x, 0, z), w: w * 1.12, up: up * 1.12, dn: dn * 1.12, sq }, hl, hu, 10);
  b.loft('head', face, [cut(-3.2, -0.2, 2.3, 2.0, 2.0), cut(-1.6, 0.2, 3.3, 2.7, 2.4), cut(1.0, 0.2, 3.3, 2.7, 2.2), cut(2.9, -0.1, 2.5, 2.0, 1.7)], { cap: [true, true] });
  const g = P.gape;
  b.loft('beak', pale, [cut(2.4, 0.1, 2.3, 1.7, 1.2), cut(4.0, -0.2, 1.7, 1.3, 1.2), cut(4.9, -0.9, 0.9, 0.9, 1.2)], { cap: [true, true] });
  const ga = (2 + g * 36) * RAD, jd = norm(add(mul(hf, Math.cos(ga)), mul(hu, -Math.sin(ga)))), ju = cross(jd, hl), hinge = H(0.4, 0, -1.7);
  const J = (x: number, w: number, a: number, d: number): V3[] => cutRing({ c: add(hinge, mul(jd, x)), w, up: a, dn: d, sq: 1.2 }, hl, ju, 8);
  b.loft('jaw', pale, [J(-0.6, 2.3, 0.4, 0.9), J(2.2, 1.9, 0.3, 0.9), J(4.0, 1.0, 0.2, 0.6)], { cap: [true, true], dk: () => -0.08 });
  if (g > 0.2) b.quad('maw', ink, sum(hinge, mul(hl, 1.8), mul(jd, 0.4)), sum(hinge, mul(jd, 3.6), mul(hl, 0.9)), sum(hinge, mul(jd, 3.6), mul(hl, -0.9)), sum(hinge, mul(hl, -1.8), mul(jd, 0.4)), 0, ink);
  for (const s of [1, -1]) {
    // (the lid: a heavy fold that comes down over the outer corner of the eye)
    limb(b, 'lid', hide, [{ p: H(-0.4, s * 3.0, 1.6), x: 0.7, y: 0.8 }, { p: H(1.4, s * 3.0, 1.5), x: 0.7, y: 0.8 }, { p: H(2.9, s * 2.2, 1.0), x: 0.5, y: 0.5 }], hu, { n: 5, dk: () => 0.04 });
    const e = H(1.7, s * 2.85, 0.35);
    if (P.eyes > 0.5) { b.dot(e, ink, 0, 'head', 0, 0, 2.6); b.dot(e, eye, 4, 'head', s > 0 ? 1 : -1, 0, 2.6); }
    else { b.dot(e, ink, 2, 'head', 0, 0, 2.6); }
  }
  return { tip: H(5.0, 0, -1.4), paws, mid: W([0, 0, 9]) };
}
