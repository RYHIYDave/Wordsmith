// THE SKELETON CHAMPION AS HE PICKED HIM, PAINTED PROPERLY (docs/audit/2026-12-24/briefs/monsters-as-picked.md, number 1).
// His own idea, October: “The skeleton champion, who let’s say has an old rusty helmet and a two handed sword”; “A head taller”; “Proud and heavy”;
// “To his knees on his sword” (docs/mockups/pack_leaders). NOTHING IS DESIGNED HERE: body, poses and pieces are October's (new_mobs3.ts CHAMPION, whose
// skeleton this dresses, moment by moment); what is new is the hand: picked_solid.ts.
//   HELM: an old great helm, straight-sided, flat on top, riveted of plates, one slit with two pink sparks in it, breathing holes on the right cheek.
//   CREST and CAPE: one torn wine red cloth. SHOULDERS: two rusted caps of two lames each. All the rest of him is BARE BONE.
import { BODY_ONLY } from './body_only';
import { CHAMPION, momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { PALETTE, RAMPS, SIDES } from './dead_solid';
import { P } from './picked_colours';
import type { Picture } from './dead_solid';
import { Figure, add, clamp, cross, dot, hash, len, lerp3, mul, noise, norm, paintPicked, plus, step, sub } from './picked_solid';
import type { Look, Touch, V3 } from './picked_solid';

const TAU = Math.PI * 2, D = Math.PI / 180;
const K = 1.18 * 1.05, B = CHAMPION.build;
type F3 = readonly [V3, V3, V3];

/** Where these stuffs begin in the one list of colours (dead_solid.ts PALETTE): after the seam and the edge of light. */
const FIRST = 2 + RAMPS.length * 7 + 2;
export const CHAMPION_LOOK: Look = {
  stuffs: [
    /* bone  */ { base: 0.35, gain: 0.66 },
    /* iron  */ { base: 0.27, gain: 0.46, shine: 0.14, edge: 0.13 },
    /* rust  */ { base: 0.24, gain: 0.5 },
    /* wine  */ { base: 0.28, gain: 0.55 },
    /* cord  */ { base: 0.25, gain: 0.55 },
    /* steel */ { base: 0.24, gain: 0.44, shine: 0.34, edge: 0.14 },
    /* void  */ { base: 0.05, gain: 0.1 },
    /* pink  */ { base: 0.5, gain: 0 },
    /* air   */ { base: 0.5, gain: 0 },
    /* flame */ { base: 0.5, gain: 0 },
    /* old   */ { base: 0.35, gain: 0.6 },
    /* ember */ { base: 0.3, gain: 0.3 },
  ],
  ink: FIRST - 2, rim: FIRST - 1, voids: [P.Void], ember: P.Ember, unlit: [P.Void, P.Pink, P.Air, P.Flame], colours: PALETTE,
  index: (m, t) => FIRST + m * 7 + t,
};

// --- THE PARTS -------------------------------------------------------------------------------------------------------------------------------
const RIBS: readonly (readonly [down: number, half: number, deep: number, gap: number, slope: number])[] = [[1.7, 3.9, 2.8, 0.3, 1.0], [4.0, 4.8, 3.2, 0.34, 1.3], [6.3, 5.1, 3.4, 0.42, 1.5], [8.6, 4.9, 3.3, 0.6, 1.6], [10.8, 4.3, 3.0, 0.9, 1.5]];
/** Old bone: a stain here and there, a crack that follows it, its ends worn bright. */
const boned = (seed: number, long: number, crack = 0.5) => (u: number, v: number): Touch | null => {
  const worn = Math.min(u, long - u) < 1.6 ? 0.07 : 0;
  if (Math.abs(u - long * crack - (v - 0.5) * 3) < 0.42 && hash(seed) > 0.3 && v > 0.2 && v < 0.75) return { dk: -0.3 };
  return { dk: worn + (noise(u * 0.5 + seed, v * 4, 3) > 0.7 ? -0.12 : 0) };
};

/** A long bone: a head at each end, thinnest a little past its middle. */
function longBone(o: Figure, s: number, a: V3, b: V3, r: number, ka = 1.5, kb = 1.5): void {
  const at = (k: number): V3 => lerp3(a, b, k);
  o.tube(s, [a, at(0.1), at(0.22), at(0.55), at(0.8), at(0.92), b], [r * ka, r * ka * 0.94, r * 1.05, r * 0.86, r * 1.02, r * kb * 0.95, r * kb]);
}

function leg(o: Figure, hip: V3, knee: V3, ankle: V3, heelAt: V3, toeAt: V3, side: number): void {
  // (kneeling, his foot lies back along the floor, never under it)
  const up = (p: V3): V3 => [p[0], p[1], Math.max(0, p[2])], heel = up(heelAt), toe = up(toeAt);
  const n = side > 0 ? 'legL' : 'legR', out = norm(cross(sub(toe, heel), [0, 0, 1])), fwd = norm(sub(toe, heel));
  o.part = n;
  const th = o.piece(P.Bone, n, { paint: boned(side + 3, len(sub(knee, hip)), 0.6) });
  longBone(o, th, hip, knee, 0.88 * K, 1.35, 1.45);
  // the knee: its cap before it
  const cap = o.piece(P.Bone, `${n}k`, { dk: 0.05 });
  o.lump(cap, add(knee, mul(fwd, 0.75)), [fwd, out, [0, 0, 1]], [1.1, 1.4, 1.5]);
  // the shin: the great bone, and the thin one behind it on the outside
  o.part = side > 0 ? 'shinL' : 'shinR';
  const sh = o.piece(P.Bone, n, { paint: boned(side + 7, len(sub(ankle, knee)), 0.4) });
  longBone(o, sh, add(knee, [0, 0, -1.2]), ankle, 0.8 * K, 1.35, 1.2);
  const fib = o.piece(P.Bone, n, { dk: -0.1, bold: 1.2 });
  const off = add(mul(out, side * -0.2), mul(fwd, -1.35));
  o.tube(fib, [add(add(knee, off), [0, 0, -2]), add(lerp3(knee, ankle, 0.5), mul(off, 1.1)), add(ankle, mul(off, 0.6))], [0.65, 0.45, 0.65]);
  // the foot: heel, arch, four toes with a joint each
  o.part = side > 0 ? 'footL' : 'footR';
  const f = o.piece(P.Bone, `${o.part}`, {});
  o.tube(f, [add(heel, [0, 0, 1.0]), add(ankle, [0, 0, -0.6]), add(lerp3(heel, toe, 0.62), [0, 0, 1.45])], [1.15, 1.3, 1.05]);
  for (let i = 0; i < 4; i++) {
    const w = (i - 1.5) * 1.0, t = o.piece(P.Bone, o.part, { dk: i % 2 ? -0.32 : 0.02 });
    const a = add(add(lerp3(heel, toe, 0.6), mul(out, w * 0.75)), [0, 0, 1.25]), b = add(add(toe, mul(out, w * 1.25)), add(mul(fwd, -0.3 - Math.abs(i - 1) * 0.5), [0, 0, 0.62]));
    o.tube(t, [a, add(lerp3(a, b, 0.55), [0, 0, 0.35]), b], [0.72, 0.7, 0.6]);
  }
}

function trunk(o: Figure, m: Moment, eye: V3): void {
  const { s } = m, [cf, cl, cu] = s.chest, C = s.chest as F3, H = s.hips as F3, [hf, hl, hu] = H;
  // --- the hips: two wings of bone, the rump between them, the ring below with its two holes ---
  o.part = 'pelvis';
  for (const y of [1, -1]) {
    const wing = o.piece(P.Bone, 'pelvis', { paint: (u, v) => (v > 0.45 ? { dk: 0.12 } : null) });
    const F: F3 = [norm(add(mul(hf, 0.8), mul(hl, y * 0.55))), norm(add(mul(hl, y * 0.75), mul(hf, -0.5))), norm(add(hu, mul(hl, y * 0.35)))];
    o.lump(wing, plus(s.pelvis, H, 0.4, y * 3.1, 2.0), F, [1.15, 2.7, 2.9]);
    const ring = o.piece(P.Bone, 'pelvisr', { dk: -0.03 });
    o.tube(ring, [plus(s.pelvis, H, 0.9, y * 3.9, 0.7), plus(s.pelvis, H, 2.6, y * 2.4, -0.2), plus(s.pelvis, H, 3.1, y * 0.4, -0.7)], [1.05, 0.8, 0.95]);
    const seat = o.piece(P.Bone, 'pelvisr', { dk: -0.1 });
    o.tube(seat, [plus(s.pelvis, H, 0.6, y * 3.6, 0.3), plus(s.pelvis, H, 0.7, y * 2.5, -2.0), plus(s.pelvis, H, 2.7, y * 0.6, -1.4)], [0.9, 0.85, 0.7]);
  }
  const rump = o.piece(P.Bone, 'pelvis', { paint: (u, v) => (Math.abs(((v * 4 + 8) % 1) - 0.5) < 0.16 ? { dk: -0.22 } : null) });
  o.lump(rump, plus(s.pelvis, H, -1.5, 0, 1.4), H, [1.5, 2.4, 2.9]);
  // --- the backbone: each joint a drum with its spur behind ---
  o.part = 'cage';
  const low = plus(s.pelvis, H, -0.4, 0, 3.2), top = plus(s.neck, C, -1.6, 0, -0.6);
  const curve = (k: number): V3 => add(add(mul(low, (1 - k) ** 2), mul(plus(s.ribs, C, -1.9, 0, 0), 2 * k * (1 - k))), mul(top, k * k));
  for (let i = 0; i < 10; i++) {
    const k = (i + 0.5) / 10, c = curve(k), t = norm(sub(curve(k + 0.05), curve(k - 0.05))), f = norm(sub(cf, mul(t, dot(cf, t))));
    const v = o.piece(P.Bone, 'spine', { dk: (i % 2 ? -0.05 : 0.02) - (i > 2 && dot(cf, eye) > 0 ? 0.3 : 0) });
    o.tube(v, [add(c, mul(t, -0.6)), c, add(c, mul(t, 0.6))], [1.5, 1.15, 1.5]);
    const p = o.piece(P.Bone, 'spines', { dk: 0.06 });
    o.tube(p, [add(c, mul(f, -1.0)), add(add(c, mul(f, -2.3)), mul(t, -0.7))], [0.75, 0.55]);
  }
  // --- the ribs: out of the backbone, round and down to the breastbone; bone behind and at the sides, grey gristle before ---
  RIBS.forEach(([down, W, Dp, gap, slope], i) => {
    const c = plus(s.neck, C, Dp * 0.55 * K, 0, -down * K);
    for (const y of [1, -1]) {
      const pts: V3[] = [], r: number[] = [], far: number[] = [], n = 14;
      for (let k = 0; k <= n; k++) {
        const th = gap + ((Math.PI - gap) * k) / n, e = 1 - k / n;
        pts.push(plus(c, C, Dp * K * Math.cos(th), y * W * K * 1.02 * Math.sin(th), -slope * K * (1 + Math.cos(th)) * 0.5 + (e > 0.8 && i < 4 ? (e - 0.8) * 3.2 : 0)));
        far.push(dot(add(mul(cf, Math.cos(th)), mul(cl, y * Math.sin(th))), eye) < -0.12 ? 1 : 0);
        r.push(0.8 - 0.2 * Math.abs(k / n - 0.5) + (k === 0 ? -0.08 : 0));
      }
      let L = 0;
      for (let k = 0; k < n; k++) L += len(sub(pts[k + 1], pts[k]));
      // (one rib of his is broken: the third on his left, short of the breastbone)
      const cut = i === 2 && y > 0 ? 3 : 0;
      const piece = o.piece(P.Bone, 'ribs', { dk: -0.07, paint: (u) => (far[clamp(Math.round((u / L) * n) + cut, 0, n)] ? { dk: -0.42 } : u < L * 0.14 && !cut ? { dk: -0.13 } : Math.abs(u - L * (0.3 + 0.09 * i)) < 0.5 && (i + y) % 3 === 0 ? { dk: -0.2 } : null) });
      o.tube(piece, pts.slice(cut), r.slice(cut), { n: 8 });
    }
  });
  const br = o.piece(P.Bone, 'breast', { dk: -0.04, paint: (u) => (Math.abs((u % 2.4) - 1.2) < 0.34 ? { dk: -0.16 } : null) });
  o.tube(br, [plus(s.neck, C, 4.0 * K, 0, -1.0 * K), plus(s.neck, C, 4.5 * K, 0, -3.6 * K), plus(s.neck, C, 4.9 * K, 0, -7.0 * K), plus(s.neck, C, 4.8 * K, 0, -8.6 * K)], [1.5, 1.15, 1.1, 0.6], { flat: [cf, 0.7] });
  // --- the collar bones and the shoulder blades ---
  for (const y of [1, -1]) {
    const sh = y > 0 ? s.shoulderL : s.shoulderR;
    const cb = o.piece(P.Bone, 'collar', { dk: 0.05 });
    const a = plus(s.neck, C, 4.0 * K, y * 0.9, -0.9 * K), b = add(sh, mul(cu, 0.9));
    o.tube(cb, [a, add(lerp3(a, b, 0.4), mul(cf, 0.8)), add(lerp3(a, b, 0.75), mul(cu, 0.3)), b], [0.95, 0.75, 0.7, 0.95]);
    const bl = o.piece(P.Bone, 'blade', { paint: (u, v) => (v > 0.4 && v < 0.6 ? { dk: 0.14 } : v < 0.4 ? { dk: -0.08 } : null) });
    o.lump(bl, plus(s.neck, C, -2.9 * K, y * 3.4 * K, -3.4 * K), [norm(add(cf, mul(cl, y * 0.35))), cl, cu], [0.75, 2.5, 3.0]);
  }
}

/** Two caps of iron one over the other on each shoulder, a turned rim to each, eaten by rust from the edge and round the rivets. */
function shoulder(o: Figure, m: Moment, y: number): void {
  const { s } = m, [cf, cl, cu] = s.chest, sh = y > 0 ? s.shoulderL : s.shoulderR, out = mul(cl, y);
  o.part = y > 0 ? 'plateL' : 'plateR';
  const F: F3 = [cf, out, cu], c = add(add(sh, mul(cu, 1.5 * K)), mul(out, 0.6)), seed = y > 0 ? 5 : 11;
  const eaten = (a: number, h: number, lo: number): Touch | null => {
    if (lo > 0 && Math.abs(h - 0.62) < 0.075) return { dk: -0.42 };
    if (lo > 0 && h > 0.69 && h < 0.8) return { dk: 0.16 };
    const n = noise(a * 13 + seed, h * 5, seed), edge = h - lo;
    if (edge < 0.1) return n > 0.45 ? { m: P.Rust, dk: 0.1 } : { dk: 0.2 };
    if (edge < 0.2 && n < 0.75) return { dk: -0.14 };
    if (n > 0.74 - Math.max(0, 0.45 - edge) * 0.7) return { m: P.Rust, dk: (hash(Math.floor(a * 20), Math.floor(h * 6), seed) - 0.5) * 0.16 };
    return noise(a * 22, h * 9, seed + 3) > 0.76 ? { dk: 0.12 } : null;
  };
  const under = o.piece(P.Iron, o.part, { dk: -0.05, inside: P.Void, paint: (u, v) => (v < -0.5 + 0.22 * noise(u * 17, 1, seed + 1) ? { gone: true } : eaten(u, v, -0.36)) });
  o.lump(under, plus(c, F, 0, 0.1, -0.3), F, [3.3 * K, 3.35 * K, 2.4 * K], { from: -0.55, to: 0.5, nu: 24 });
  const cap = o.piece(P.Iron, `${o.part}c`, { dk: -0.1, inside: P.Void, paint: (u, v) => eaten(u, v, 0.14) });
  o.lump(cap, plus(c, F, 0, 0.1, 0.1), F, [3.45 * K, 3.5 * K, 2.35 * K], { from: 0.12, to: 1, nu: 24 });
  for (const a of [35, 95, 150, 215, 325]) {
    const r = Math.sqrt(1 - 0.34 * 0.34), n = plus([0, 0, 0], F, Math.cos(a * D), Math.sin(a * D), 0.4);
    o.mark(cap, plus(c, F, 3.45 * K * r * Math.cos(a * D), 0.1 + 3.5 * K * r * Math.sin(a * D), 0.1 + 2.35 * K * 0.34), P.Iron, 6, { n });
  }
}

/** THE SWORD'S own ways: along its blade; across it, edge to edge; through its flat. Planted, its flat looks where he looks; else its edge leads. */
export function swordWays(m: Moment): F3 {
  const { s } = m, p = s.point, up = step(0.72, 0.96, -p[2]);
  const own = s.across, side = norm(sub(s.chest[1], mul(p, dot(s.chest[1], p))), own);
  const turn = dot(own, side) < 0 ? mul(own, -1) : own;
  const w = norm(sub(lerp3(turn, side, up), mul(p, dot(lerp3(turn, side, up), p))), side);
  // (never quite on its edge: a hand's natural cock of the wrist)
  const a = (1 - up) * ROLL * clamp(p[2] / 0.55, -1, 1) * D, c = cross(p, w), wr = add(mul(w, Math.cos(a)), mul(c, Math.sin(a)));
  return [p, wr, cross(p, wr)];
}
const ROLL = 27, BLADE = 32.4, GUARD = 1.9, HILT = 9.4;

function sword(o: Figure, m: Moment): void {
  const { s } = m, [p, w, t] = swordWays(m), h = s.handR;
  o.part = 'sword';
  // the blade: two flats to each edge, a groove down its middle, nicks in both edges, rust from the guard down and in the groove
  const nick = (u: number, e: number): boolean => ([[0.24, 1, 0.8], [0.47, -1, 1.1], [0.5, 1, 0.6], [0.7, 1, 1.0], [0.83, -1, 0.7]] as const).some(([k, side, d]) => side === e && Math.abs(u - k * BLADE) < d * 0.8);
  const paint = (half: number) => (u: number, v: number): Touch | null => {
    // (round it: edge 0, flat, groove .25, flat, edge .5, and so back)
    const q = v < 0.5 ? v * 2 : 2 - v * 2, a = 1 - 2 * q, x = Math.abs(a), k = clamp((u - GUARD) / BLADE);
    if (x > 0.72 && nick(u - GUARD, Math.sign(a))) return { gone: true };
    if (x < 0.2 && k < 0.66) return { dk: -0.2 };
    // (his cry: fire runs down the blade from its point, in torn tongues)
    if (m.rally > 0.05 && k > 1.02 - m.rally * (0.45 + 0.5 * noise(a * 2 + 3, u * 0.22 - m.t * 9, 53))) return { m: P.Flame, tone: x > 0.7 ? 6 : x > 0.35 ? 4 : 2 };
    const rust = noise(u * 0.42, a * 1.6 + half, 21) + (k < 0.2 ? 0.2 : 0) - k * 0.16;
    if (rust > 0.77 && x < 0.86) return { m: P.Rust, dk: rust > 0.88 ? -0.08 : 0.04 };
    if (x > 0.62) return { dk: 0.2 };
    return null;
  };
  const W = 3.0, TH = 0.85, tip = GUARD + BLADE;
  const at: [number, number, number][] = [];
  for (let i = 0; i <= 12; i++) at.push([GUARD + (BLADE - 6) * (i / 12), 1 - 0.1 * (i / 12), 1]);
  at.push([tip - 4, 0.72, 0.95], [tip - 2, 0.42, 0.8], [tip, 0.05, 0.3]);
  const blade = o.piece(P.Steel, 'blade', { bold: 1.15, paint: paint(0) });
  o.bar(blade, h, p, mul(w, W), mul(t, TH), at, [[1, 0], [0.28, 1], [-0.28, 1], [-1, 0], [-0.28, -1], [0.28, -1]].map(([a, b]) => [a, b] as const));
  // the guard: a bar, broader to its ends, an old clout at its middle
  const g = o.piece(P.Steel, 'guard', { bold: 1.1, dk: -0.06, paint: (u, v) => (Math.abs(u - 4.6) < 1 && v > 0.3 ? { m: P.Rust, dk: 0 } : Math.abs(u + 6.1) < 0.8 ? { m: P.Rust, dk: 0 } : null) });
  const gc = add(h, mul(p, GUARD - 0.2));
  o.bar(g, gc, w, mul(p, 1), mul(t, 1), [[-7.3, 1.15, 1.15], [-6.3, 1.5, 1.4], [-5.0, 0.95, 1.0], [-1.6, 1.0, 1.1], [0, 1.35, 1.5], [1.6, 1.0, 1.1], [5.0, 0.95, 1.0], [6.3, 1.5, 1.4], [7.3, 1.15, 1.15]], [[1, 0.55], [0.55, 1], [-0.55, 1], [-1, 0.55], [-1, -0.55], [-0.55, -1], [0.55, -1], [1, -0.55]]);
  // the grip, bound in cord that runs round it; the wheel of its pommel
  const gr = o.piece(P.Cord, 'hilt', { paint: (u, v) => { const k = (((u * 0.62 + v) % 1) + 1) % 1; return { dk: k < 0.34 ? -0.2 : 0.06 }; } });
  o.tube(gr, [add(h, mul(p, 1.2)), add(h, mul(p, -3)), add(h, mul(p, -HILT))], [1.1, 1.2, 1.0]);
  const pm = o.piece(P.Iron, 'pommel', { dk: 0.08, paint: (u, v) => (noise(u * 9, v * 3, 4) > 0.7 ? { m: P.Rust } : null) });
  o.lump(pm, add(h, mul(p, -HILT - 1.3)), [w, p, t], [1.95, 1.95, 1.25]);
}

/** One arm: the upper bone, the two of the forearm, and a hand closed round the grip (or hanging open, as he walks). */
function arm(o: Figure, m: Moment, y: number, holds: boolean): void {
  const { s } = m, L = y > 0, sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hand = L ? s.handL : s.handR, n = L ? 'L' : 'R';
  o.part = `arm${n}`;
  const up = o.piece(P.Bone, `arm${n}`, { paint: boned(y + 21, len(sub(el, sh)), 0.45) });
  longBone(o, up, sh, el, 0.92 * K, 1.5, 1.45);
  o.part = `fore${n}`;
  const p = s.point, fore = norm(sub(hand, el), [0, 0, -1]);
  // how the hand lies: across the grip, its thumb to the guard (planted: to the pommel), its back outward
  const T = holds ? (p[2] < -0.8 ? mul(p, -1) : p) : norm(sub(s.chest[0], mul(fore, dot(s.chest[0], fore)))), across = sub(fore, mul(T, dot(fore, T)));
  const H = len(across) > 0.25 ? norm(across) : norm(cross(T, s.chest[1])), Bk = L ? cross(T, H) : cross(H, T);
  const wrist = holds ? add(add(hand, mul(H, -2.3)), mul(Bk, 0.8)) : add(hand, mul(fore, -1.2));
  const side = norm(cross(sub(wrist, el), [0.2, 0.1, 1]), Bk);
  const ul = o.piece(P.Bone, `fore${n}u`, { dk: -0.08, bold: 1.1 }), rd = o.piece(P.Bone, `fore${n}`, { paint: boned(y + 31, len(sub(wrist, el)), 0.55) });
  o.tube(rd, [el, lerp3(el, wrist, 0.18), lerp3(el, wrist, 0.6), wrist], [1.35 * K, 0.95, 0.8, 1.05]);
  o.tube(ul, [add(el, mul(fore, -0.8)), add(lerp3(el, wrist, 0.35), mul(side, 1.55)), add(lerp3(el, wrist, 0.75), mul(side, 1.3)), add(wrist, mul(side, 0.6))], [1.0, 0.6, 0.55, 0.7]);
  const back = o.piece(P.Bone, `hand${n}`, { dk: -0.05 });
  if (holds) {
    o.lump(back, add(add(hand, mul(H, -0.5)), mul(Bk, 1.1)), [H, T, Bk], [1.9, 1.7, 0.85]);
    for (let i = 0; i < 4; i++) {
      const f = o.piece(P.Bone, `hand${n}`, { bold: 1.25, dk: i % 2 ? -0.3 : 0.04 });
      const c = add(hand, mul(T, (1.5 - i) * 1.1)), r = 1.65, pts: V3[] = [];
      for (let k = 0; k <= 8; k++) { const a = (18 + (215 * k) / 8) * D; pts.push(add(c, add(mul(Bk, Math.cos(a) * r), mul(H, Math.sin(a) * r)))); }
      o.tube(f, pts, [0.62, 0.7, 0.6, 0.64, 0.58, 0.56, 0.56, 0.52, 0.45], { n: 6 });
    }
    const th = o.piece(P.Bone, `thumb${n}`, { dk: 0.06 });
    o.tube(th, [add(wrist, mul(T, 0.9)), add(add(hand, mul(T, 2.4)), add(mul(H, -1.7), mul(Bk, -0.6))), add(add(hand, mul(T, 2.6)), add(mul(H, 0.2), mul(Bk, -1.9)))], [0.7, 0.72, 0.6]);
  } else {
    const F = norm(add(fore, mul(s.chest[0], 0.25))), out = norm(cross(F, s.chest[1]), s.chest[0]);
    o.tube(back, [wrist, add(wrist, mul(F, 1.6))], [1.1, 1.35], { flat: [mul(s.chest[1], 1), 0.6] });
    for (let i = 0; i < 4; i++) {
      const f = o.piece(P.Bone, `hand${n}`, { bold: 1.25, dk: i % 2 ? -0.12 : 0.06 }), a = add(add(wrist, mul(F, 2.0)), mul(out, (i - 1.5) * 0.85));
      o.tube(f, [a, add(add(a, mul(F, 1.5)), mul(out, (i - 1.5) * 0.2)), add(add(a, mul(F, 2.5)), mul(s.chest[1], -y * 0.9))], [0.62, 0.6, 0.45], { n: 6 });
    }
    const th = o.piece(P.Bone, `thumb${n}`, { dk: 0.06 });
    o.tube(th, [wrist, add(add(wrist, mul(out, 1.7)), mul(F, 1.2)), add(add(wrist, mul(out, 1.9)), mul(F, 2.4))], [0.6, 0.6, 0.45]);
  }
}

/** How much of the roundness of the helm's flat top is seen (1: as the camera truly would; October: none). */
const TOP_SEEN = 0.3;
/** HIS GREAT HELM, and the jaw under it. Heights on it: 0 its lower edge, 1 its flat top. */
function helm(o: Figure, m: Moment, glare: number, eye: V3): { top: V3; F: F3; HD: number } {
  const { s, q } = m, F = s.face as F3, [ff, fl, fu] = F;
  const HD = 5.3 * K + 0.4, HW = 5.1 * K + 0.6, cran = plus(s.head, F, -0.4 * K, 0, 1.2 * K);
  const bot = plus(cran, F, 0.2, 0, -4.7 * K * 0.62), top = plus(cran, F, -0.2, 0, 4.7 * K + 4.2), tall = len(sub(top, bot));
  // the neck's joints, the jaw
  o.part = 'neck';
  for (const k of [0.05, 0.4, 0.75]) { const v = o.piece(P.Bone, 'neck', { dk: -0.08 }); const c = lerp3(s.neck, s.skull, k); o.tube(v, [add(c, mul(fu, -0.6)), c, add(c, mul(fu, 0.6))], [1.5, 1.15, 1.5]); }
  o.part = 'jaw';
  const open = clamp(q.draw) * 34 * D, jf = add(mul(ff, Math.cos(open)), mul(fu, -Math.sin(open))), hinge = plus(s.head, F, -1.8 * K, 0, -2.0 * K);
  const jaw = o.piece(P.Bone, 'jaw', { dk: -0.04 });
  const J = (a: number): V3 => add(add(hinge, mul(jf, 3.3 * K + Math.cos(a) * 2.6 * K)), add(mul(fl, Math.sin(a) * 3.3 * K), mul(fu, -1.6 * K)));
  o.tube(jaw, Array.from({ length: 11 }, (_, i) => J((i / 10 - 0.5) * 3.3)), Array.from({ length: 11 }, (_, i) => 1.35 - 0.2 * Math.abs(i / 10 - 0.5)));
  // the helm (seen, as October drew it, more from the side than the rest of him: straight-sided, flat on top, a box with a slit)
  const flatEye = norm([eye[0], eye[1], 0]);
  o.part = 'helm';
  const wide = (k: number): number => (k < 0.06 ? 1.05 : k < 0.6 ? 1 + 0.02 * (k / 0.6) : 1.02 - (k - 0.6) * 0.1);
  /** Round it, `a` degrees from straight ahead to his left: a keel before, the sides nearly straight. */
  const skin = (a: number, k: number, more = 0): V3 => {
    const c = Math.cos(a * D), z = Math.sin(a * D), keel = Math.max(0, 1 - Math.abs(a) / 40) * 0.75, e = 1 + 0.035 * (1 - Math.cos(4 * a * D)) / 2;
    const d = add(mul(ff, c * (HD * wide(k) * e + keel + more)), mul(fl, z * (HW * wide(k) * e + more)));
    return add(add(lerp3(bot, top, k), d), [0, 0, (1 - TOP_SEEN) * 0.577 * dot(d, flatEye)]);
  };
  const out = (a: number): V3 => norm(add(mul(ff, Math.cos(a * D) / HD), mul(fl, Math.sin(a * D) / HW)));
  const RIVETS: readonly (readonly [number, number])[] = [[-135, 0.89], [-90, 0.89], [-45, 0.89], [0, 0.89], [45, 0.89], [90, 0.89], [135, 0.89], [180, 0.89], [-104, 0.62], [-104, 0.36], [-104, 0.13], [104, 0.62], [104, 0.36], [104, 0.13]];
  const SL = 0.5, HALF_SLIT = 0.074;
  const iron = (u: number, k: number): Touch | null => {
    const a = u, A = Math.abs(a), l = (a * D) * HD, z = k * tall;
    // (its lower edge is eaten away in two places)
    if (k < 0.05 + 0.1 * step(9, 0, Math.abs(a - 62)) + 0.13 * step(8, 0, Math.abs(a + 158))) return { gone: true };
    if (A < 68 && Math.abs(k - SL) < HALF_SLIT) return { m: P.Void, tone: 0 };
    if (A < 74 && k > SL && k < SL + HALF_SLIT + 0.085) return { dk: 0.2 };
    if (A < 74 && k < SL && k > SL - HALF_SLIT - 0.07) return { dk: 0.06 };
    if (k < 0.1) return { dk: 0.14 };
    if (k < 0.8 && k > 0.735) return { dk: -0.26 };
    // (rust: out of every rivet, in runs down from the band, up from the wet lower edge)
    let r = noise(l * 0.34 + 40, z * 0.3, 31) * 0.86 + noise(l * 1.1, z * 0.9 + 9, 7) * 0.14;
    for (const [ra, rk] of RIVETS) { const da = Math.abs(((a - ra + 540) % 360) - 180) * D * HD, dz = (rk - k) * tall; if (da < 1.3 && dz > -0.8 && dz < 2 + 3 * hash(ra, rk * 10)) r += 0.12 * (1 - da / 1.3); }
    r += 0.16 * step(0.26, 0.06, k);
    if (a > -58 && a < -8 && k < 0.42) r -= 0.3;
    if (r > 0.7) return { m: P.Rust, dk: r > 0.78 ? -0.14 : -0.02 };
    // (the seam of its two plates at each side; the ridge down its face)
    if (Math.abs(A - 96) < 5) return { dk: -0.18 };
    if (A < 7 && k < 0.76) return { dk: 0.16 };
    // (a dent over his left eye, a long scratch down his right cheek)
    const dx = (a - 38) / 15, dy = (k - 0.67) / 0.08;
    if (dx * dx + dy * dy < 1) return { dk: dx + dy * 0.8 > 0.2 ? -0.16 : 0.14 };
    if (Math.abs(a + 74 - k * 26) < 3 && k > 0.12 && k < 0.42) return { dk: 0.2 };
    return k > 0.94 ? { dk: 0.2 } : k > 0.8 ? { dk: 0.06 } : null;
  };
  const h = o.piece(P.Iron, 'helm', { paint: (u, k) => iron(u, k) });
  const N = 40, KS = [0, 0.06, 0.12, 0.3, 0.45, 0.6, 0.735, 0.8, 0.92, 1];
  o.net(h, KS.map((k) => Array.from({ length: N + 1 }, (_, j) => skin(-180 + (360 * j) / N, k, k > 0.79 ? 0.3 : 0))), (i, j) => [-180 + (360 * j) / N, KS[i]], { closed: true });
  // its flat top: a plate let in, its rim turned up, a dent and a stain on it
  const lid = o.piece(P.Iron, 'helm', { dk: 0.06, dull: true });
  const LR = [0.02, 0.4, 0.74, 0.88, 1];
  o.net(lid, LR.map((r) => Array.from({ length: 25 }, (_, j) => { const a = (j / 24) * 360 - 180, e = skin(a, 1); return add(lerp3(top, e, r), mul(fu, 0.35 * (1 - r))); })), (i, j) => [LR[i], ((j / 24) * 360 - 180) * D], { closed: true });
  for (const [a, k] of RIVETS) o.mark(h, skin(a, k, 0.5), P.Iron, k > 0.8 ? 6 : 5, { n: out(a) });
  // breathing holes on his right cheek
  for (const [a, k] of [[-24, 0.29], [-43, 0.29], [-24, 0.13], [-43, 0.13], [-33.5, 0.21]] as const) o.mark(h, skin(a, k, 0.1), P.Void, 0, { n: out(a) });
  // the two sparks in the slit: a hot middle, the pink beside it
  if (glare > 0.05) for (const y of [-1, 1]) {
    const a = y * 17, big = glare > 1.25;
    o.mark(h, skin(a, SL, 0), P.Pink, glare > 0.5 ? 3 : 1, { n: norm(add(ff, mul(fl, y * 0.25))), w: big ? 3 : 2, h: 2, eye: glare <= 0.4 ? 0 : big ? 2.7 : 2, through: 2.4, on: P.Void });
    if (glare > 0.5) o.mark(h, skin(a, SL, 0.1), P.Pink, 6, { n: norm(add(ff, mul(fl, y * 0.25))), w: big ? 2 : 1, h: 1, through: 2.6, on: P.Void });
  }
  return { top, F, HD };
}

/** The crest: the cape's own cloth torn into tongues along his crown, streaming back, and what is left of it down the back of the helm. */
function crest(o: Figure, m: Moment, at: { top: V3; F: F3; HD: number }, eye: V3): void {
  const { top, F, HD } = at, [ff, fl, fu] = F, wave = m.wind * TAU, flare = clamp(m.q.gale), lag = lagOf(m);
  o.part = 'helm';
  // (OCTOBER'S OWN WAY WITH IT: the rags stand behind the flat top's far edge, a hand high along all of it, from whichever side one looks: so the
  // helm stays the box it is; `down` and `side`: where a point of the top is on the picture, below its middle and beside it)
  const flatEye = norm([eye[0], eye[1], 0]), down = (p: V3): number => dot(sub(p, top), flatEye) * 0.577 - (p[2] - top[2]), side = (p: V3): number => Math.abs(dot(sub(p, top), cross(flatEye, [0, 0, 1]))) * 1.1547;
  // (broad rags, each split at its end; the light on the fold of each, its foot dark where it comes out of the iron)
  const T = 6;
  for (let j = 0; j < T; j++) {
    const k = j / (T - 1), base = plus(top, F, (0.66 - 1.5 * k) * HD, (hash(j, 3) - 0.5) * 0.6, 0.2);
    const lean = -2.0 - 4.4 * k, rim = 4.4 * TOP_SEEN * Math.sqrt(Math.max(0, 1 - (side(add(base, mul(ff, lean * 0.6))) / 9.4) ** 2));
    const tall = Math.max(3, [4.2, 5.2, 3.4, 4.8, 3.2, 3.9][j] + rim + down(add(base, mul(ff, lean)))), sway = Math.sin(wave + j * 1.1) * (0.35 + 1.2 * flare) * (0.4 + k);
    const tip = add(base, add(add(mul(fu, tall), mul(ff, lean)), add(mul(fl, sway), mul(lag, 0.5 * (0.4 + k)))));
    const mid = add(lerp3(base, tip, 0.5), add(mul(ff, 0.7), mul(fl, -sway * 0.3)));
    const c = o.piece(P.Wine, 'crest', { behind: 11, noShade: true, paint: (u) => ({ dk: u > tall * 0.72 ? 0.1 : -0.08 }) });
    o.tube(c, [base, lerp3(base, mid, 0.55), mid, lerp3(mid, tip, 0.6), tip], [1.4, 1.65, 1.45, 0.95, 0.35], { flat: [fl, 0.5] });
    const fray = o.piece(P.Wine, 'crest', { dk: -0.12, behind: 11, noShade: true }), q = add(tip, add(mul(ff, 1.5), mul(fu, -1.5)));
    o.tube(fray, [mid, lerp3(mid, q, 0.6), q], [1.1, 0.85, 0.35], { flat: [fl, 0.6] });
  }
  // (and the long rag down the back of the helm, a shorter one beside it)
  const root = plus(top, F, -HD * 0.92, 0, 0.4);
  for (const y of [-1, 1]) {
    const L = y > 0 ? 5.0 : 8.4, pts: V3[] = [], r: number[] = [];
    for (let i = 0; i <= 5; i++) {
      const k = i / 5, sway = Math.sin(wave + k * 3 + y) * (0.6 + 1.4 * flare) * k;
      pts.push(add(root, add(add(mul(ff, -2.6 * Math.sin(k * 1.9)), mul(fl, y * (0.7 + 0.5 * k) + sway)), add(mul(fu, 0.9 * Math.sin(k * 3) - L * k * k), mul(lag, 0.9 * k)))));
      r.push([1.2, 1.5, 1.6, 1.45, 1.1, 0.4][i]);
    }
    const c = o.piece(P.Wine, 'crest', { dk: y > 0 ? -0.1 : -0.02, paint: (u) => ({ dk: u < 1.2 ? -0.14 : 0 }) });
    o.tube(c, pts, r, { flat: [ff, 0.5] });
  }
}

function lagOf(m: Moment): V3 { const l = mul(m.come, -1.4), n = len(l); return n > 2.6 ? mul(l, 2.6 / n) : l; }

/** HIS CAPE: held by its two corners under the caps of his shoulders, falling in folds from there; torn at the hem, eaten through in places. */
function cape(o: Figure, m: Moment, was: readonly [Moment['s'], Moment['s']]): void {
  const { s, q } = m, [cf, cl, cu] = s.chest, lag = lagOf(m), flare = clamp(q.gale), wave = m.wind * TAU;
  o.part = 'cape';
  // ITS WEIGHT: its middle hangs where his back was a moment ago, its hem where he was a moment before that; so it stays behind as he goes, swings round after
  // him as he turns, and comes to rest after he has.
  const [w1, w2] = was, ago = (now: V3, then: V3, most: number): V3 => { const d = sub(then, now), n = len(d); return n > most ? mul(d, most / n) : d; };
  const late1 = mul(ago(s.ribs, w1.ribs, 7), 0.55), late2 = mul(ago(s.pelvis, w2.pelvis, 9), 0.75);
  const f = norm([w2.hips[0][0], w2.hips[0][1], 0], [1, 0, 0]), l: V3 = [-f[1], f[0], 0];
  const hz = Math.max(1.5, s.pelvis[2] - B.thigh * 0.9 - 2) + 2.2 * flare;
  const R0 = { c: plus(s.neck, s.chest as F3, -0.6, 0, 0.1), u: mul(cf, B.ribDeep + 0.8), v: mul(cl, B.shoulderHalf + 1.2) };
  const R1 = { c: add(add(lerp3(s.waist, s.ribs, 0.4), add(mul(lag, 0.35), late1)), mul(f, -0.8)), u: mul(f, B.ribDeep + 2.2), v: mul(l, B.ribHalf + 2.6) };
  const R2 = { c: [s.pelvis[0] - 1.2 * f[0] + lag[0] * 1.6 + late2[0], s.pelvis[1] - 1.2 * f[1] + lag[1] * 1.6 + late2[1], Math.max(1.5, hz + late2[2] * 0.7)] as V3, u: mul(f, (B.ribDeep + 1.9) * (1 + 0.35 * flare)), v: mul(l, (B.ribHalf + 4.2) * (1 + 0.3 * flare)) };
  const C = 60, RW = 20, A0 = 98, A1 = 262, LONG = 34;
  /** The folds: deep and few, none two alike; they begin where it is held and open downward. */
  const fold = (a: number): number => 0.7 * Math.cos((a - 180) * 0.112 + 0.5) + 0.3 * Math.cos((a - 180) * 0.19 - 0.9);
  /** The cloth lies ON his back: what would be inside the cage, its spurs or the shoulder blades is laid out on them. */
  const spineLow = s.pelvis, spineTop = plus(s.neck, s.chest as F3, 0, 0, 1), long2 = dot(sub(spineTop, spineLow), sub(spineTop, spineLow));
  const clear = (p: V3, k: number): V3 => {
    if (k < 0.04) return p;
    const t = clamp(dot(sub(p, spineLow), sub(spineTop, spineLow)) / long2), bend = Math.sin(Math.PI * t) * 0.25, axis = add(lerp3(spineLow, spineTop, t), mul(sub(s.ribs, lerp3(spineLow, spineTop, 0.5)), bend * 4));
    const d = sub(p, axis), a = dot(d, cf), b = dot(d, cl), e = Math.hypot(a / 6.6, b / 7.4);
    let q = a < 0 && e < 1 ? add(p, mul(cf, -(Math.sqrt(Math.max(0, 1 - (b / 7.4) ** 2)) * 6.6 + a))) : p;
    // (nor through a leg: it lies behind the thigh and the shin, wherever they go)
    const back = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
    for (const [u, v] of [[s.hipL, s.kneeL], [s.hipR, s.kneeR], [s.kneeL, s.ankleL], [s.kneeR, s.ankleR]] as const) {
      const w = sub(v, u), t2 = clamp(dot(sub(q, u), w) / dot(w, w)), c = add(u, mul(w, t2)), away = sub(q, c), ahead = dot(away, back), beside = len(sub(away, mul(back, ahead)));
      if (beside < 3.2 && ahead > -3.2 && ahead < 9) q = add(q, mul(back, -(ahead + Math.sqrt(Math.max(0, 10.24 - beside * beside)))));
    }
    return q;
  };
  const rows: V3[][] = [];
  for (let i = 0; i <= RW; i++) {
    const k = i / RW;
    rows.push(Array.from({ length: C + 1 }, (_, j) => {
      const deg = A0 + ((A1 - A0) * j) / C, a = deg * D, rear = Math.max(0, -Math.cos(a));
      const on = (R: { c: V3; u: V3; v: V3 }): V3 => add(R.c, add(mul(R.u, Math.cos(a)), mul(R.v, Math.sin(a))));
      const p = k < 0.42 ? lerp3(on(R0), on(R1), step(-0.3, 1.15, k / 0.42) * 0.9 + (k / 0.42) * 0.1) : lerp3(on(R1), on(R2), (k - 0.42) / 0.58);
      const n = norm(add(mul(f, Math.cos(a) * 1.3), mul(l, Math.sin(a) * 0.8)));
      const amp = 0.15 + 1.25 * k ** 0.8, w = Math.sin(wave + a * 2 - k * 2.2) * (0.45 + 1.1 * flare) * k;
      return clear(add(p, add(mul(n, fold(deg) * amp + w * 0.8 + rear * k * k * 0.5), [0, 0, (Math.sin(wave + a * 2) * 0.5 + rear * 0.6) * k * k])), k);
    }));
  }
  /** How much of its length is there at `x` across (0 to 1): tongues and slits, a long rip left of the middle. */
  const HEM = [1, 0.94, 1, 0.9, 0.77, 0.97, 0.99, 0.84, 0.95, 0.86, 0.97, 1, 0.88, 0.98, 0.8, 0.92, 1, 0.85, 0.97, 0.88, 1, 0.97];
  const left = (x: number): number => { const y = x * (HEM.length - 1), i = Math.floor(y), t = y - i; return HEM[i] + ((HEM[i + 1] ?? HEM[i]) - HEM[i]) * (t < 0.25 ? 0 : t > 0.75 ? 1 : (t - 0.25) * 2); };
  const HOLES = [[0.3, 0.6, 1.5, 2.2], [0.76, 0.74, 1.4, 1.8], [0.16, 0.8, 1.0, 1.7]] as const;
  const outer = o.piece(P.Wine, 'cape', {
    inside: P.Wine, insideDk: -0.22,
    paint: (x, k) => {
      const hem = left(x);
      if (k > hem) return { gone: true };
      for (const [hx, hk, rx, rk] of HOLES) { const e = Math.hypot(((x - hx) * 24) / rx, ((k - hk) * LONG) / rk) + 0.3 * (noise(x * 40, k * 40, 5) - 0.5); if (e < 0.72) return { gone: true }; if (e < 1.25 && k > hk) return { dk: 0.14 }; }
      const rub = noise(x * 13, k * 5, 17);
      return { dk: (k > hem - 0.045 ? 0.12 : 0) + (rub > 0.72 ? 0.07 : rub < 0.2 ? -0.07 : 0) - 0.08 * step(0.55, 1, k) };
    },
  });
  o.net(outer, rows, (i, j) => [j / C, i / RW]);
  // threads left at the hem
  for (const [x, long] of [[0.12, 2.6], [0.36, 3.2], [0.47, 2.2], [0.67, 3.0], [0.9, 2.4]] as const) {
    const j = Math.round(x * C), i = Math.floor(left(x) * RW) - 1, a = rows[clamp(i, 0, RW)][j], t = o.piece(P.Wine, 'cape', { bold: 1.6, dk: -0.05 });
    o.tube(t, [a, add(a, add(mul(lag, 0.2), [0, 0, -long]))], [0.5, 0.35], { n: 5 });
  }
  // the roll of cloth at his neck, from cap to cap
  const roll = o.piece(P.Wine, 'collar', { dk: 0.06, paint: (u) => ({ dk: Math.sin(u * 1.25) > 0.45 ? -0.17 : 0 }) });
  o.tube(roll, Array.from({ length: 13 }, (_, i) => { const a = (112 + (136 * i) / 12) * D; return add(R0.c, add(add(mul(R0.u, Math.cos(a) * 1.05), mul(R0.v, Math.sin(a) * 0.9)), mul(cu, 0.6 - 0.35 * Math.abs(Math.sin(a))))); }), Array.from({ length: 13 }, (_, i) => 1.15 + 0.35 * Math.sin((i / 12) * Math.PI)));
}

/** THE BLOW'S OWN AIR: the sheet his blade itself swept in the last moment, from its middle to its point, torn behind; and the floor's dust about his foot. */
function blow(o: Figure, m: Moment, which: string): void {
  if (BODY_ONLY.on || (which !== 'attack' && which !== 'cleave') || m.since === undefined || m.since < -0.02 || m.since > 0.3) return;
  o.part = 'air';
  // THE TRAIL: the narrow sheet the blade's last hand's breadth swept, widest right behind the blade, its older end torn into four strands; the
  // blade's own cold light, a darker inner edge; three pictures and it is gone, the oldest of it first.
  if (m.since < 0.08) {
    const T = 30, age = Math.round(Math.max(0, m.since) * 30), rows: V3[][] = [], from = CHAMPION.hit - 0.062;
    for (let i = 0; i <= T; i++) {
      const s = championMoment('attack', from + ((CHAMPION.hit - from) * i) / T).s;
      rows.push(Array.from({ length: 9 }, (_, j) => add(s.handR, mul(s.point, GUARD + BLADE * (0.7 + 0.0375 * j)))));
    }
    const begins = [0.06, 0.42, 0.22, 0.56], gone = [0, 0.34, 0.68][age], torn = o.piece(P.Steel, 'air', { air: true, bold: 1.8, paint: (u, v) => {
      const k = u / T, wide = 0.42 + 0.58 * step(0.3, 1, k) * (1 - 0.3 * age), x = (1 - v) / wide;
      if (x > 1 || k < gone) return { gone: true };
      const lane = Math.min(3, Math.floor(x * 4)), split = begins[lane] + gone * 0.9;
      if (k < split + 0.1 * noise(lane * 5, u * 0.5, 23)) return { gone: true };
      if (k < split + 0.42 && k < 0.86 && Math.abs(x * 4 - lane - 0.88) < 0.34 && lane < 3) return { gone: true };
      return { tone: (x > 0.72 ? 2 : x < 0.3 && k > 0.45 ? 5 : k > 0.7 ? 4 : 3) - (age ? 1 : 0) };
    } });
    o.net(torn, rows, (i, j) => [i, j / 8]);
  }
  const k = clamp(m.since / 0.3), foot = lerp3(m.s.heelL, m.s.toeL, 0.7);
  if (k < 0.95) for (let i = 0; i < 11; i++) {
    if (hash(i, 7, 13) < k * 0.9) continue;
    const a = (i / 11) * TAU + hash(i, 1, 13), far = 3 + (6 + 7 * hash(i, 2, 13)) * Math.sqrt(k + 0.04), z = 0.5 + (1 + 3.5 * hash(i, 3, 13)) * Math.sin(Math.PI * Math.min(1, k * 1.2 + 0.1));
    const c: V3 = [foot[0] + Math.cos(a) * far * 1.2, foot[1] + Math.sin(a) * far, z], r = (0.7 + 1.1 * hash(i, 4, 13)) * (1 - 0.5 * k);
    const d = o.piece(P.Air, 'dust', { air: true, paint: (_, v) => ({ tone: v > 0.2 ? 3 : 1 }) });
    o.lump(d, c, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [r * 1.5, r * 1.2, r * 0.8], { nu: 7, nv: 4 });
  }
}
/** HIS RALLYING CRY: embers drawn up round him as the sword goes up; and the roar itself, thrown out from him in torn shreds, gone in a third of a second. */
function cry(o: Figure, m: Moment): void {
  if (m.rally <= 0.05) return;
  const { s } = m, g = clamp(m.rally);
  o.part = 'air';
  const shred = (c: V3, way: V3, long: number, thick: number, tone: number): void => { const e = o.piece(P.Flame, 'ember', { air: true, bold: 1.4, paint: () => ({ tone }) }); o.tube(e, [add(c, mul(way, -long)), c, add(c, mul(way, long * 0.6))], [0.15, thick, 0.3], { n: 5 }); };
  for (let i = 0; i < 16; i++) {
    const life = (m.t * 1.5 + hash(i, 1, 41)) % 1, a = hash(i, 2, 41) * TAU + life * 1.1, far = 11 + 7 * hash(i, 3, 41) - 5 * life;
    if (hash(i, 6, 41) > g) continue;
    shred([s.pelvis[0] + Math.cos(a) * far, s.pelvis[1] + Math.sin(a) * far, 2 + life * 44], norm([-Math.sin(a) * 0.5, Math.cos(a) * 0.5, 1]), 1.1 + 1.3 * hash(i, 4, 41) * (1 - life), 0.75 - 0.35 * life, life < 0.3 ? 5 : life < 0.65 ? 3 : 1);
  }
  if (m.since === undefined || m.since < 0 || m.since > 0.34) return;
  const k = m.since / 0.34, c = lerp3(s.neck, s.head, 0.4);
  for (let i = 0; i < 26; i++) {
    if (hash(i, 9, 43) < k * k) continue;
    const a = (i / 26) * TAU + 0.3 * hash(i, 5, 43), way = norm([Math.cos(a), Math.sin(a), (hash(i, 7, 43) - 0.45) * 0.7]), far = 8 + 24 * Math.sqrt(k) * (0.7 + 0.5 * hash(i, 8, 43));
    shred(add(c, mul(way, far)), way, (1.5 + 4 * hash(i, 4, 43)) * (1 - 0.6 * k), 1.0 - 0.6 * k, k < 0.3 ? 6 : k < 0.6 ? 4 : 2);
  }
}
/** The way to the eye, in his own ways, from side `v`. */
const eyeFrom = (v: number): V3 => { const S = SIDES[v], h = Math.sqrt(3) / 2; return [S.f[1] * h, S.l[1] * h, 0.5]; };
/** HIM, at a moment of one of October's moves. */
export function champion(m: Moment, v: number, which = '', was: readonly [Moment['s'], Moment['s']] = [m.s, m.s]): Figure {
  const o = new Figure(), { s, q } = m, eye = eyeFrom(v), glare = (1 - clamp(q.out)) * (1 + 0.6 * clamp(m.glint));
  leg(o, s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL, 1);
  leg(o, s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR, -1);
  trunk(o, m, eye);
  const free = len(sub(s.handL, add(s.handR, mul(s.point, -4.2)))) > 2.5;
  arm(o, m, 1, !free);
  arm(o, m, -1, true);
  sword(o, m);
  shoulder(o, m, 1);
  shoulder(o, m, -1);
  crest(o, m, helm(o, m, glare, eye), eye);
  cape(o, m, was);
  blow(o, m, which);
  cry(o, m);
  return o;
}
// --- HIS MOVES: October's own keys, times and blow. Two things are not: ---
/** WALKING, he carries his sword on his right shoulder, its flat on the iron cap, his fist before his breast. (October trailed its point on the floor behind him; the
 * owner since: “let's just put to bed the dragging club trope so we don't have to worry about wrists anymore”, 23 Dec.) His steps are October's to the dot. */
const WALK: MobMove = {
  ...CHAMPION.walk,
  motion: { ...CHAMPION.walk.motion, keys: CHAMPION.walk.motion.keys.map((k, i) => {
    const a = ((i % 8) / 8) * TAU;
    return { ...k, pose: { ...k.pose, rhIn: 1, rhx: 8.4 + 0.3 * Math.cos(a), rhy: -1.4, rhz: -5.6 + 0.35 * Math.cos(2 * a), re: -30, wAz: -174, wEl: 52 + 1.2 * Math.cos(2 * a), wRoll: 90 } };
  }) },
};
/** FROM ONE HOLD TO THE OTHER, seen: the planted sword drawn up out of the floor, swung forward and over onto his shoulder as he sets out (`lift`, on his first steps),
 * and down again as he comes to stand (`set`); and his cleave begun from the shoulder, where it lies as he comes (`cleave`: from its top on the same as the other). */
type Pose = (typeof WALK.motion.keys)[number]['pose'];
const ARMS = (el: number): Pose[] => [
  {}, { rhIn: 1, rhx: 11.5, rhy: 2.0, rhz: -2.0, re: -10, lhIn: 3, lhx: -4.2, lhy: 0, lhz: 0, wAz: 4, wEl: -12, wRoll: 30 },
  { rhIn: 1, rhx: 11.0, rhy: 0.0, rhz: -1.0, re: -20, wAz: 6, wEl: 74, wRoll: 70 }, { rhIn: 1, rhx: 8.4, rhy: -1.4, rhz: -5.6, re: -30, wAz: 6, wEl: el, wRoll: 90 },
];
const steps = CHAMPION.walk.motion.keys.map((k) => k.pose), legsOf = (p: Pose): Pose => { const q = { ...p } as Record<string, unknown>; for (const k of Object.keys(q)) if (/^(rh|lh|w[A-Z]|re$|le$)/.test(k)) delete q[k]; return q as Pose; };
const swing = (p: Pose): Pose => ({ lhIn: p.lhIn, lhx: p.lhx, lhy: p.lhy, lhz: p.lhz, le: p.le });
const LIFT: MobMove = { ...CHAMPION.walk, name: 'lift', period: undefined, motion: { keys: ARMS(128).map((a, i) => ({ at: i / 10, pose: { ...legsOf(steps[i]), ...(i === 0 ? { rhIn: 2, rhx: 10.5, rhy: -0.5, rhz: 34.1, re: -20, lhIn: 3, lhx: -4.2, lhy: 0, lhz: 0, le: 20, wAz: 6, wEl: -88, wRoll: 0 } : {}), ...(i > 1 ? swing(steps[i]) : {}), ...a }, ease: 'lin' as const })) } };
const SET: MobMove = { ...CHAMPION.reel, name: 'set', motion: { keys: ARMS(128).reverse().map((a, i) => ({ at: i / 10, pose: { ...(i === 3 ? { wAz: 6 } : {}), ...(i < 2 ? { lhIn: 0, lhx: 2, lhy: 1, lhz: -18 } : {}), ...a }, ease: 'io' as const })) } };
const CLEAVE: MobMove = { ...CHAMPION.attack, name: 'cleave', motion: { ...CHAMPION.attack.motion, keys: [{ at: 0, pose: { ...ARMS(128)[3], wAz: -174, wEl: 52, lhIn: 0, lhx: 2, lhy: 1, lhz: -18 } }, ...CHAMPION.attack.motion.keys.filter((k) => k.at > 0.4)] } };
const MORE: Record<string, MobMove> = { walk: WALK, lift: LIFT, set: SET, cleave: CLEAVE };
const DYING_KNEELS = 0.6, CRUMBLES = 1.1;
/** Put down on his knees and up again (the game's own move for one held: act1/dead2.gd): the way he goes down as he dies, his eyes still burning. */
const downAt = (f: number): number => (f < 7 ? (f / 7) * DYING_KNEELS : f < 9 ? DYING_KNEELS : ((15 - f) / 7) * DYING_KNEELS);
export function championMoment(which: string, t: number): Moment {
  const move = which === 'dying' ? CHAMPION.dying : MORE[which] ?? (CHAMPION as unknown as Record<string, MobMove>)[which] ?? CHAMPION.more![which];
  return momentOf(CHAMPION, move, t);
}

/** HE CRUMBLES (his pick: “To his knees on his sword”): how each piece of him goes: when, where to, how far it turns as it falls, how high it hops, what it comes to lie on. */
export interface Falling { at: number; to: readonly [number, number]; turn: number; hop: number; on?: number; roll?: number }
const FALLS: Record<string, Falling> = {
  helm: { at: 0, to: [15, -9], turn: 60, hop: 2.4, roll: 250 }, jaw: { at: 0.05, to: [8, 3], turn: 50, hop: 1.4 }, neck: { at: 0.13, to: [3, -4], turn: 70, hop: 0.4 },
  plateL: { at: 0.06, to: [-3, 7], turn: 40, hop: 1.6 }, plateR: { at: 0.06, to: [-2, -8], turn: -30, hop: 1.6 },
  armR: { at: 0.09, to: [2, -6], turn: -50, hop: 1.2 }, foreR: { at: 0.11, to: [-2, -8], turn: 40, hop: 1 }, armL: { at: 0.09, to: [1, 6], turn: 45, hop: 1.2, on: 0.8 }, foreL: { at: 0.12, to: [-2, 9], turn: -35, hop: 1, on: 0.8 },
  cage: { at: 0.15, to: [1, 1], turn: 18, hop: 0.8 }, pelvis: { at: 0.19, to: [-3, 0], turn: 0, hop: 0 },
  legL: { at: 0.17, to: [2, 3], turn: 20, hop: 0 }, legR: { at: 0.17, to: [2, -3], turn: -20, hop: 0 }, shinL: { at: 0.2, to: [0, 1], turn: 12, hop: 0 }, shinR: { at: 0.2, to: [0, -1], turn: -12, hop: 0 },
};
const about = (v: V3, ax: V3, a: number): V3 => { const c = Math.cos(a), n = Math.sin(a), d = dot(v, ax); return add(add(mul(v, c), mul(cross(ax, v), n)), mul(ax, d * (1 - c))); };
export function crumble(o: Figure, t: number, at: V3, falls: (part: string) => Falling | undefined = (n) => FALLS[n], dust = 12): void {
  const parts = new Map<string, number[]>();
  o.tris.forEach((r, i) => { const n = o.pieces[r.s].part; (parts.get(n) ?? parts.set(n, []).get(n)!).push(i); });
  for (const [name, list] of parts) {
    if (name === 'cape' || name === 'chain') {
      // (his cape, or a chain, limp as it is, sinks where he knelt, in folds over what lies under it)
      const k = step(0.05, 0.5, t);
      for (const i of list) {
        const r = o.tris[i], lay = (p: V3): V3 => { const low: V3 = [at[0] + (p[0] - at[0]) * 1.25 - 2.5, at[1] + (p[1] - at[1]) * 1.2, 0.25 + 3.6 * Math.max(0, noise(p[0] * 0.33 + 9, p[1] * 0.33 + p[2] * 0.12, 3) - 0.3) + Math.max(0, p[2] - 4) * 0.05]; return lerp3(p, low, k); };
        r.p = r.p.map(lay) as [V3, V3, V3];
        const f = norm(cross(sub(r.p[1], r.p[0]), sub(r.p[2], r.p[0])), r.n[0]);
        r.n = r.n.map((n) => norm(lerp3(n, dot(f, n) < 0 ? mul(f, -1) : f, k), f)) as [V3, V3, V3];
      }
      continue;
    }
    const F = falls(name);
    if (!F) continue;
    const late = t - F.at, k = clamp(late / 0.42);
    if (k <= 0) continue;
    // its middle, and the way it is longest: that way comes to lie along the floor
    let mid: V3 = [0, 0, 0], n = 0, far = 0, long: V3 = [1, 0, 0];
    for (const i of list) for (const p of o.tris[i].p) { mid = add(mid, p); n++; }
    mid = mul(mid, 1 / n);
    for (const i of list) for (const p of o.tris[i].p) { const d = sub(p, mid), l = len(d); if (l > far) { far = l; long = mul(d, 1 / l); } }
    const flat = norm([long[0], long[1], 0], [1, 0, 0]), tip = name === 'helm' ? 0 : Math.asin(clamp(long[2], -1, 1)), ax = norm(cross(flat, [0, 0, 1])), e = step(0, 1, k);
    const go = norm([F.to[0], F.to[1], 0], [1, 0, 0]), over = cross([0, 0, 1], go);
    const spin = (v: V3): V3 => { let q = about(v, ax, -tip * e * (dot(cross(flat, long), ax) > 0 ? 1 : -1)); if (F.roll) q = about(q, over, F.roll * D * (1 - (1 - clamp(late / 0.75)) ** 2)); return about(q, [0, 0, 1], F.turn * D * e); };
    const turned = list.map((i) => o.tris[i].p.map((p) => spin(sub(p, mid))) as [V3, V3, V3]);
    let low = 1e9;
    for (const r of turned) for (const p of r) low = Math.min(low, p[2]);
    const rest = -low + (F.on ?? 0), fall = Math.max(rest, mid[2] - 210 * late * late), done = Math.sqrt(Math.max(0, (mid[2] - rest) / 210)), hop = late > done ? F.hop * Math.max(0, Math.sin(Math.min(1, (late - done) / 0.2) * Math.PI)) : 0;
    const roll = F.roll ? 1 - (1 - clamp(late / 0.75)) ** 2 : e, c: V3 = [mid[0] + F.to[0] * roll, mid[1] + F.to[1] * roll, fall + hop];
    list.forEach((i, j) => { o.tris[i].p = turned[j].map((p) => add(p, c)) as [V3, V3, V3]; o.tris[i].n = o.tris[i].n.map(spin) as [V3, V3, V3]; });
    for (const m of o.marks) if (o.pieces[m.s].part === name) { m.p = add(spin(sub(m.p, mid)), c); if (m.n) m.n = spin(m.n); }
  }
  // the dust it makes, low and soon gone
  o.part = 'air';
  const k = clamp((t - 0.2) / 0.4);
  if (k > 0 && k < 1) for (let i = 0; i < dust; i++) {
    if (hash(i, 5, 61) < k) continue;
    const a = (i / dust) * TAU + hash(i, 1, 61), far = 6 + 9 * Math.sqrt(k) * (0.6 + 0.6 * hash(i, 2, 61)), r = (0.9 + hash(i, 4, 61)) * (1 - 0.6 * k), d = o.piece(P.Air, 'dust', { air: true, paint: (_, v) => ({ tone: v > 0.2 ? 3 : 1 }) });
    o.lump(d, [at[0] + Math.cos(a) * far, at[1] + Math.sin(a) * far, 0.6 + 2 * hash(i, 3, 61) * Math.sin(k * Math.PI)], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [r * 1.5, r * 1.2, r * 0.8], { nu: 7, nv: 4 });
  }
}
export interface PClip { frames: number; fps: number; hit?: number; hold?: (f: number) => number; of: string; at: (f: number) => number }
const secs = (fps: number) => (f: number): number => f / fps;
/** As the game asks for them (its lists' names, act1/dead2.gd). */
export const CHAMPION_CLIPS: Record<string, PClip> = {
  idle: { frames: 24, fps: 10, of: 'stand', at: secs(10) },
  // (October's eight steps, shown for the pace the game walks him at, 1.6 tiles a second to the 1.2 they were made for, and twice as many pictures)
  walk: { frames: 16, fps: 80 / 3, of: 'walk', at: secs(20) },
  attack: { frames: 44, fps: 30, hit: 24, of: 'attack', at: secs(30), hold: (f) => (f > 20 && f < 29 ? 1 : 2) },
  lift: { frames: 8, fps: 80 / 3, of: 'lift', at: secs(20) },
  set: { frames: 9, fps: 30, of: 'set', at: secs(30) },
  cleave: { frames: 44, fps: 30, hit: 24, of: 'cleave', at: secs(30), hold: (f) => (f > 20 && f < 29 ? 1 : 2) },
  rally: { frames: 55, fps: 30, hit: 26, of: 'rally', at: secs(30), hold: (f) => (f > 23 && f < 35 ? 1 : 2) },
  die: { frames: 72, fps: 30, of: 'dying', at: secs(30), hold: () => 2 },
  reel: { frames: 10, fps: 30, of: 'reel', at: secs(30) },
  down: { frames: 16, fps: 30, of: 'down', at: downAt },
};
/** Him at `t` of a move, his cape by where he was a twelfth and a fifth of a second before (a move played once begins from rest). */
export function figureAt(which: string, t: number, v: number): Figure {
  const loops = which === 'stand' || which === 'walk', then = (d: number): Moment['s'] => championMoment(which, loops ? t - d : Math.max(0, t - d)).s;
  return champion(championMoment(which, t), v, which, [then(0.08), then(0.19)]);
}
export function paintChampion(which: string, t: number, v: number, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } {
  if (which === 'down') { const m = championMoment('dying', t); m.q = { ...m.q, out: 0 }; return paintPicked(champion(m, v), v, CHAMPION_LOOK, how); }
  if (which !== 'dying') return paintPicked(figureAt(which, t, v), v, CHAMPION_LOOK, how);
  const m = championMoment('dying', Math.min(t, CRUMBLES)), o = figureAt('dying', Math.min(t, CRUMBLES), v);
  if (t > CRUMBLES) crumble(o, t - CRUMBLES, m.s.pelvis);
  // (the light gone out of him: the enemy's edge goes with it)
  return paintPicked(o, v, CHAMPION_LOOK, { rim: t < 1.05, ...how });
}
/** What is left of him at the very end: each piece, and how high over the floor its lowest place is (tools/picked_measure.ts). */
paintChampion.lying = (): [string, number][] => {
  const m = championMoment('dying', CRUMBLES), o = figureAt('dying', CRUMBLES, 0), low = new Map<string, number>();
  crumble(o, CHAMPION_CLIPS.die.at(CHAMPION_CLIPS.die.frames - 1) - CRUMBLES, m.s.pelvis);
  for (const t of o.tris) { const g = o.pieces[t.s]; if (!g.air) for (const p of t.p) low.set(g.part, Math.min(low.get(g.part) ?? 1e9, p[2])); }
  return [...low];
};
export const championFrame = (move: string, f: number, v: number): Picture => { const c = CHAMPION_CLIPS[move]; return paintChampion(c.of, c.at(f), v); };
