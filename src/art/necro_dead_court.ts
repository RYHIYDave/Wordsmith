// THE NECROMANCER'S DEAD COURT (the brief of 26 December 2026): her skeletons, old knights all five, on THE SAME BONES as the game's own (dead_bones.ts: how long each is) and by a painter of their
// own without a dark line round anything (necro_court_paint.ts); nothing of the enemy's is changed.
// WHO THEY ARE: the guard of a cold queen, dead as long as she has reigned; they stand tall as at her door. WHAT OF: old bone; what is left of their harness, one dull dark steel, held by straps of
// leather; short torn cloth of her own robe's grey; in the skull a small cold light, a last ember of it in the cage. Told apart by outline and weapon, never by colour:
//   blade   THE OLD KNIGHT (picked by the owner, 26 December 2026; the others are his brothers): a barbute, a breastplate with a hole in it, a broad straight sword held low
//   claws   hardly anything left on him: a steel collar and one shoulder piece; his helmet broken, the right cheek of it gone, the skull bare in it; the bones of his fingers long as knives
//   spear   the helmet, his ribs bare; a long spear, its butt on the floor beside his foot
//   guard   helmet, whole breastplate, both shoulder pieces; a tall plain shield before his left side, an axe hanging low
//   giant   the same knight, a head and a half taller than she is and twice as broad; his breastplate torn open; the greatest blade of all, its point resting on the floor
// THE RULE FOR BONES: thin, with a knob at each joint; between two ribs, the two bones of a forearm, the two of a shin one looks through; the light from the upper left on every single one of them.
// Lengths: picture dots before `GROW`. A figure's own: x the way he faces, y to his left, z up; (0, 0, 0) the floor under him.
import { D, SIDES, WORLD, along, at, turned, way } from './dead_solid';
import type { Fr, Picture } from './dead_solid';
import { LONG, STAND, bend, reach } from './dead_bones';
import type { Places, Pose } from './dead_bones';
import { paintSoft } from './necro_court_paint';
import { Figure, add, clamp, cross, dot, len, lerp3, mul, noise, norm, plus, step, sub } from './picked_solid';
import type { Look, Touch, V3 } from './picked_solid';

const TAU = Math.PI * 2;
/** One of them while he is built: from which side he will be seen, how much larger he will be made. */
export class Court extends Figure {
  /** How much longer than it is a forearm was drawn, at the worst (an arm never stretches). */
  stretched = 0;
  /** How thick the long bones of arms and legs are, of the measure of the others. */
  thin = 1;
  /** Legs of one who stands at attention: the thin bone of the shin close beside the strong one. */
  straight = false;
  /** One so large that there is more to be seen on him: the grain and the cracks of his bones, every joint of his fingers, more ribs. */
  readonly large: boolean;
  constructor(readonly view: number, readonly size: number) { super(); this.large = size > 1.6; }
}
type F3 = readonly [V3, V3, V3];
export const f3 = (F: Fr): F3 => [F.x, F.y, F.z];

// --- WHAT THEY ARE MADE OF: seven places from shade to light, the bone in seven tones, all else in four or five: one stuff, one calm piece. NOTHING IS BLACK: the darkest of any is about 40 of 255 and lies
// in hollows; the colour turns as it darkens (bone: cream, warm grey, violet grey) ---------------------------------------------------------------------
export const enum C { Bone, Cord, Wood, Void, Light, Lit, Steel, Plate, Rust, Robe, Stone }
const rgb = (s: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as [number, number, number];
const ramp = (...s: string[]): [number, number, number][] => s.map(rgb);
const four = (a: string, b: string, c: string, d: string): [number, number, number][] => ramp(a, a, b, b, c, c, d);
export const COURT_RAMPS = [
  /* bone   */ ramp('#43345f', '#54436a', '#725a78', '#a08a88', '#d0bb98', '#ecdbb2', '#fff8e0'),
  /* cord: leather, old and brown */ four('#3d2c44', '#5e4552', '#8d6b62', '#c0a07e'),
  /* wood   */ ramp('#3f2e42', '#3f2e42', '#583f4a', '#7a5a58', '#a07c6a', '#c6a27e', '#e2cba6'),
  /* void   */ ramp(...Array.from({ length: 7 }, () => '#2b2349')),
  /* light  */ ramp('#146a8c', '#1788a8', '#1ba6c2', '#28d8ea', '#74f2f4', '#c8fffa', '#ffffff'),
  /* lit    */ ramp('#2a3868', '#2a5684', '#2f7f9c', '#43a9ba', '#7ad2d4', '#b8f2ea', '#f0fffb'),
  /* steel: their blades; cold blue grey, the edge nearly white */ ramp('#34435f', '#46597a', '#5d7596', '#7f9ab6', '#a9c2d6', '#d8eaf4', '#ffffff'),
  /* plate: their harness; old dark steel, three calm tones and one of light */ ramp('#2f3b55', '#2f3b55', '#455673', '#455673', '#627696', '#8c9fbb', '#bccad9'),
  /* rust   */ four('#53303a', '#7a443c', '#a16044', '#c48657'),
  /* robe: the violet grey of her own robe */ ramp('#38365e', '#38365e', '#4b4874', '#4b4874', '#68668e', '#8886ac', '#8886ac'),
  /* stone: the floor they break out of */ ramp('#3a374c', '#3a374c', '#565268', '#565268', '#7a7488', '#a19ba6', '#c4bec2'),
];
/** Every colour of theirs in one list: 0 nothing, 1 not used (there is no seam), 2 the friend's edge of light, then the stuffs, seven by seven. */
export const COURT_PALETTE: readonly (readonly [number, number, number, number])[] = [[0, 0, 0, 0], [43, 35, 73, 255], [34, 208, 224, 165], ...COURT_RAMPS.flatMap((r) => r.map((c) => [c[0], c[1], c[2], 255] as const))];
const FIRST = 3;
export const COURT_LOOK: Look = {
  stuffs: [
    /* bone   */ { base: 0.34, gain: 0.64 },
    /* cord   */ { base: 0.25, gain: 0.56 },
    /* wood   */ { base: 0.26, gain: 0.56 },
    /* void   */ { base: 0.05, gain: 0.1 },
    /* light  */ { base: 0.5, gain: 0 },
    /* lit    */ { base: 0.3, gain: 0.3 },
    /* steel  */ { base: 0.27, gain: 0.36, shine: 0.14, edge: 0.08 },
    /* plate  */ { base: 0.2, gain: 0.52, shine: 0.16, edge: 0.12 },
    /* rust   */ { base: 0.26, gain: 0.5 },
    /* robe   */ { base: 0.3, gain: 0.46 },
    /* stone  */ { base: 0.24, gain: 0.56 },
  ],
  ink: 1, rim: 2, colours: COURT_PALETTE, voids: [C.Void], ember: C.Lit, unlit: [C.Void, C.Light, C.Steel, C.Robe, C.Plate, C.Rust],
  index: (m, t) => FIRST + m * 7 + t,
};

export type Kind = 'blade' | 'claws' | 'spear' | 'guard' | 'giant';
/** How much larger than the enemy's plain dead each is. */
export const GROW: Record<Kind, number> = { blade: 1.04, claws: 1.04, spear: 1.06, guard: 1.16, giant: 2.2 };

// --- THE BONES ---------------------------------------------------------------------------------------------------------------------------------------
/** Old bone, its ends worn a little brighter; no more is drawn on a small one: the light does the rest. On a large one its grain, and here and there a long crack. */
const boned = (o: Court, seed: number, long: number) => (u: number, v: number): Touch | null => {
  const end = Math.min(u, long - u);
  if (!o.large) return end < 1.4 ? { dk: 0.05 } : null;
  if (seed % 3 && Math.abs(v - 0.2 - 0.07 * (seed % 7) - 0.05 * Math.sin(u * 1.3 + seed)) < 0.022 && u > long * 0.24 && u < long * 0.72) return { dk: -0.3 };
  return { dk: (end < 1.5 ? 0.06 : 0) + (noise(u * 0.42 + seed * 3, v * 5, 3) > 0.68 ? -0.13 : 0) };
};
/** A finger or a toe of a large one: a knob at every joint, thin between. */
const digit = (o: Court, s: number, P: readonly V3[], r: number, end = 0.5): void => { const pts: V3[] = [], rr: number[] = []; P.forEach((p, i) => { pts.push(p); rr.push(r * (i === P.length - 1 ? end : 1)); if (i < P.length - 1) { pts.push(lerp3(p, P[i + 1], 0.3), lerp3(p, P[i + 1], 0.7)); rr.push(r * 0.66, r * 0.64); } }); o.tube(s, pts, rr, { n: 8 }); };
/** A long bone: a head at each end, thinnest a little past its middle, bowed a little toward `bow`. */
function longBone(o: Figure, s: number, a: V3, b: V3, r: number, ka = 1.6, kb = 1.55, bow: V3 = [0, 0, 0]): void {
  const p = (k: number): V3 => add(lerp3(a, b, k), mul(bow, Math.sin(k * Math.PI)));
  o.tube(s, [a, p(0.1), p(0.21), p(0.52), p(0.8), p(0.91), b], [r * ka, r * ka * 0.92, r * 1.04, r * 0.82, r * 1.0, r * kb * 0.94, r * kb]);
}

/** THE FACE OF A SKULL, ring on ring from the brow to where the teeth begin: how high; how far it goes ahead and behind; half its breadth, and how far ahead that is; how square its front is. (What is above the brow is only the dark in the helmet.) */
const FACE: readonly (readonly [z: number, front: number, back: number, half: number, mid: number, square: number])[] = [
  [9.0, 0.1, -0.1, 0.05, 0, 1], [8.9, 3.2, -2.6, 2.4, -0.2, 0.9], [7.75, 4.8, -3.9, 3.7, -0.2, 0.9], [7.6, 5.7, -4.4, 4.4, -0.2, 0.84], [7.0, 6.7, -4.8, 4.9, -0.1, 0.8], [6.6, 6.7, -4.9, 4.9, 0.0, 0.82], [5.9, 6.25, -4.8, 4.6, 0.5, 0.8], [4.8, 6.35, -4.6, 4.6, 1.1, 0.8], [3.6, 6.7, -4.0, 4.5, 1.8, 0.8],
  [2.4, 6.6, -2.6, 3.4, 2.7, 0.85], [1.1, 6.5, 0.0, 2.6, 3.3, 0.88], [0.2, 6.3, 1.6, 2.4, 3.6, 0.9], [-0.1, 5.4, 2.2, 1.9, 3.7, 0.95],
];
/** Dots of a row of teeth: a dark one between two light, every second dot of the picture, whichever way he is turned. */
function teeth(o: Court, s: number, v: number, at0: (k: number) => V3, n: (k: number) => V3, dark: number, shift = 0, on?: number): void {
  // (a large one's teeth are two dots broad)
  const S = SIDES[v], wide = o.large ? 2 : 1, per = wide + 1;
  let last = -99;
  for (let i = 0; i <= 60; i++) {
    const p = at0(i / 60), nn = n(i / 60);
    if (dot(nn, [S.f[1] * 0.866, S.l[1] * 0.866, 0.5]) < 0.18) continue;
    const x = Math.round((p[0] * S.f[0] + p[1] * S.l[0]) * 1.1547 * o.size - 0.5);
    if (x === last || (((x + shift) % per) + per) % per) continue;
    last = x;
    o.mark(s, p, C.Bone, dark, { n: nn, through: 1.5, on, w: wide, h: wide });
  }
}
/** WHAT A BROKEN HELMET SHOWS OF HIS SKULL (there is no bare one among them): the right half of his face, bone, his jaw hanging under it; the other half is the dark inside the steel. Calm and round: no crack, no seam.
 * Gives back the piece that is dark, for the light and the teeth that are drawn on it. */
function halfSkull(o: Court, S: Fr, J: Fr, glow: number): number {
  const P = (a: number, b: number, c: number): V3 => at(S, [a, b, c]), M = FACE.length - 1, N = 48;
  o.part = 'skull';
  const skin = (a: number, i: number): V3 => {
    const [z, f, b, half, mid, sq] = FACE[i], c = Math.cos(a * D), n = Math.sin(a * D), e = c > 0 ? sq : 1;
    return P(mid + Math.sign(c) * Math.abs(c) ** e * (c > 0 ? f - mid : mid - b), Math.sign(n) * Math.abs(n) ** e * half, z);
  };
  const bone = o.piece(C.Bone, 'helm', { dk: 0.01, paint: (a, z) => {
    const A = Math.abs(a);
    // (the left half of the opening, and what is over the brow: dark; in the slit under it one sees the bone)
    if (a > (z > 3.2 ? 9 : 30) || z > 6.85) return { m: C.Void, tone: 0 };
    // (the pit: its upper edge falls toward the nose; the nose; the hollow of the cheek under the bone of it)
    if ((Math.abs(A - 32) / 21) ** 3 + (Math.abs(z - 4.85) / 2.15) ** 3 < 1) return z > 3.85 ? { m: C.Void, tone: 0 } : { tone: 0 };
    if (z > 1.35 && z < 3.4 && A < 8.6 * (1 - (z - 1.35) / 3) && (A > 1.4 || z > 2.1)) return { m: C.Void, tone: 0 };
    if (z < 2.2 && A > 46) return { m: C.Void, tone: 0 };
    // (the hollow of the temple)
    return A > 55 && z > 4.4 ? { dk: A < 72 ? -0.15 : -0.05 } : null;
  } });
  o.net(bone, FACE.map((_, i) => Array.from({ length: N + 1 }, (_2, j) => skin(-180 + (360 * j) / N, M - i))), (i, j) => [-180 + (360 * j) / N, FACE[M - i][0]], { closed: true });
  // (the cheekbone: out from beside the nose, back to the ear)
  o.tube(o.piece(C.Bone, 'helm', { dk: 0.12 }), [P(5.8, -2.6, 2.7), P(4.7, -4.4, 2.5), P(2.6, -5.35, 3.0), P(-0.4, -5.2, 4.0)], [0.8, 0.95, 0.8, 0.45]);
  // (the light deep in the pit: two dots, the one toward the nose its hot heart)
  if (glow > 0.05) {
    // (from the other side it lies nearer to the nose, so that one sees it in the dark of the pit)
    const V = SIDES[o.view], n = norm(sub(S.x, mul(S.y, 0.45))), p = S.y[0] * V.f[1] + S.y[1] * V.l[1] > 0.2 ? P(6.7, -1.75, 4.6) : P(6.2, -2.55, 4.55);
    o.mark(bone, p, C.Light, glow > 0.5 ? 3 : 1, { n, w: glow > 1.4 ? 3 : 2, h: glow > 1.4 ? 2 : 1, eye: 3, through: 2.6, on: C.Void });
    if (glow > 0.5) o.mark(bone, add(p, mul(S.y, 0.45)), C.Light, 5, { n, through: 2.8, on: C.Void });
  }
  // (the dark of his mouth and throat; his teeth in it, two dots long, from the slit round to his right cheek)
  o.lump(o.piece(C.Void, 'helm', {}), P(1.9, 0.1, -2.4), f3(S), [3.2, 2.5, 3.2], { nu: 14, nv: 8 });
  const row = (k: number): number => (50 - 138 * k) * D;
  for (const [z, tone] of [[-0.1, 6], [-1.05, 5]] as const) teeth(o, bone, o.view, (k) => P(2.9 + 3.9 * Math.max(0, Math.cos(row(k))) ** 0.8, 2.75 * Math.sin(row(k)), z), (k) => add(mul(S.x, Math.cos(row(k))), mul(S.y, Math.sin(row(k)))), tone, 0, C.Void);
  // THE JAW: the blow broke it too. It hangs crooked by its left hinge, lower on his right; its arms, up to the ears, are in the deepest shade, so one sees the chin and what teeth are left in it
  o.part = 'jaw';
  const H = turned(J, [-0.3, -0.5, -1.2], 4, -14, 0), Q = (a: number, b: number, c: number): V3 => at(H, [a, b, c]);
  const jw = o.piece(C.Bone, 'helm', { dk: 0.14, paint: (u) => (Math.abs(u / 24.4 - 0.5) > 0.24 ? { tone: 0 } : null) });
  o.tube(jw, [Q(-1.4, 4.4, 1.2), Q(-1.4, 4.4, -1.7), Q(-0.2, 3.7, -3.9), Q(2.3, 2.5, -4.8), Q(4.3, 1.4, -5.2), Q(4.9, 0, -5.3), Q(4.3, -1.4, -5.2), Q(2.3, -2.5, -4.8), Q(-0.2, -3.7, -3.9), Q(-1.4, -4.4, -1.7), Q(-1.4, -4.4, 1.2)], [0.5, 0.7, 0.9, 1.1, 1.35, 1.45, 1.35, 1.1, 0.9, 0.7, 0.5]);
  for (const q of [-2.0, -1.2, -0.3, 0.6]) { const tn = norm(add(J.x, mul(J.y, q * 0.34))), c = Q(5.1 - 0.3 * q * q, q * 1.6, -3.9), t0 = o.piece(C.Bone, 'helm', { dk: 0.2, bold: 1.7 }); o.tube(t0, [add(c, mul(tn, 0.2)), add(add(c, mul(norm(H.z), 1.5)), mul(tn, 0.35))], [0.5, 0.4], { n: 6 }); }
  return bone;
}

/** THE CAGE, a wedge, broad above and narrow at the waist: four ribs a side, out of the backbone, round and down to the breastbone, the lowest short of it; a last ember of the cold light low inside. */
const RIBS: readonly (readonly [z: number, half: number, deep: number, gap: number, drop: number])[] = [[12.3, 6.5, 3.9, 0.3, 1.5], [9.0, 8.3, 4.9, 0.28, 2.1], [5.6, 7.5, 4.8, 0.2, 2.4], [2.4, 5.4, 3.9, 1.1, 1.8]];
/** (a large one's: six, thinner) */
const RIBS6: typeof RIBS = [[13.0, 5.6, 3.6, 0.3, 1.3], [10.9, 7.7, 4.6, 0.28, 1.8], [8.6, 8.4, 5.0, 0.25, 2.2], [6.3, 8.0, 5.0, 0.22, 2.4], [4.1, 6.9, 4.5, 0.5, 2.2], [2.0, 5.4, 3.9, 1.1, 1.8]];
interface Cage { life: number; /** how far out his shoulders are */ wide: number; /** where his neck ends, under the skull */ nape: V3; t?: number }
function cage(o: Court, Cf: Fr, Pf: Fr, H: Cage): void {
  const F = f3(Cf), K = (a: number, b: number, c: number): V3 => at(Cf, [a, b, c]);
  // THE BACKBONE: each joint a drum with its spur behind; a sound curve from the hips up to the neck
  o.part = 'spine';
  const low = at(Pf, [-1.5, 0, 2.6]), top = H.nape, mid1 = K(-2.2, 0, 1.0), mid2 = K(-3.6, 0, 11);
  const bez = (k: number): V3 => { const a = (1 - k) ** 3, b = 3 * k * (1 - k) ** 2, c = 3 * k * k * (1 - k), d = k ** 3; return add(add(mul(low, a), mul(mid1, b)), add(mul(mid2, c), mul(top, d))); };
  const N = 11;
  for (let i = 0; i < N; i++) {
    const k = (i + 0.4) / N, c = bez(k), t = norm(sub(bez(k + 0.04), bez(k - 0.04))), f = norm(sub(F[0], mul(t, dot(F[0], t))));
    const v = o.piece(C.Bone, 'spine', { dk: i % 2 ? -0.06 : 0.02 });
    o.tube(v, [add(c, mul(t, -0.62)), c, add(c, mul(t, 0.62))], [1.4, 1.05, 1.4], { n: 9 });
    const p = o.piece(C.Bone, 'spur', { dk: 0.05 });
    o.tube(p, [add(c, mul(f, -0.9)), add(add(c, mul(f, -2.2)), mul(t, -0.8))], [0.7, 0.45], { n: 6 });
  }
  o.part = 'cage';
  const c0 = K(-1.5, 0, 6.5), dark = o.piece(C.Void, 'within', { paint: (u, v) => {
    // (how near the light each place of the dark is)
    const a = u * TAU, k = Math.sqrt(Math.max(0, 1 - v * v)), d = Math.hypot(k * Math.cos(a) * 2.6 - 2.3, k * Math.sin(a) * 5.8, v * 6.3 + 1.9);
    return H.life > 0.05 && d < (H.life < 0.7 ? 3.6 : 4.6) ? { m: C.Lit, tone: d < 3.0 && H.life >= 0.7 ? 1 : 0 } : null;
  } });
  o.lump(dark, add(c0, mul(F[2], 1.6)), F, [2.8, 7.0, 5.4], { nu: 20, nv: 12 });
  (o.large ? RIBS6 : RIBS).forEach(([z, W, Dp, gap, drop], i) => {
    for (const y of [1, -1]) {
      const n = 14, pts: V3[] = [], r: number[] = [];
      for (let k = 0; k <= n; k++) {
        // (from its front end, `gap` short of the breastbone, round to the backbone)
        const th = gap + ((Math.PI - gap) * k) / n, up = (1 + Math.cos(th)) / 2;
        pts.push(K(Dp * Math.cos(th) - 0.1, y * (W * Math.sin(th) + 0.35), z - drop * up + 0.5 * Math.sin(th)));
        r.push((0.82 - 0.14 * Math.abs(k / n - 0.45) + (k === 0 ? -0.14 : 0)) * (o.large ? 0.74 : 1));
      }
      const s = o.piece(C.Bone, 'ribs', { dk: i === 0 ? 0 : 0.08, ...(o.large ? { paint: (u: number, v: number): Touch | null => (noise(u * 0.5 + i * 5, v * 4, y + 7) > 0.7 ? { dk: -0.12 } : null) } : {}) });
      o.tube(s, pts, r, { n: 8 });
    }
  });
  const st = o.piece(C.Bone, 'breast', { dk: 0.04 });
  o.tube(st, [K(2.8, 0, 12.6), K(3.7, 0, 10.2), K(4.35, 0, 7.4), K(4.5, 0, 4.9), K(4.35, 0, 3.9)], [1.15, 0.9, 0.8, 0.75, 0.4], { flat: [F[0], 0.7] });
  for (const y of [1, -1]) {
    const c = o.piece(C.Bone, 'collar', { dk: 0.09 });
    o.tube(c, [K(3.2, y * 0.9, 12.9), K(3.3, y * 3.0, 13.5), K(1.6, y * H.wide * 0.71, 13.7), K(0.2, y * H.wide * 0.91, 13.3)], [0.95, 0.7, 0.7, 1.0]);
    const b = o.piece(C.Bone, 'blade', { paint: (_, v) => (v > 0.42 && v < 0.62 ? { dk: 0.14 } : v < 0.42 ? { dk: -0.07 } : null) });
    o.lump(b, K(-4.4, y * 5.8, 9.8), [norm(add(F[0], mul(F[1], y * 0.35))), F[1], norm(add(F[2], mul(F[1], y * -0.18)))], [0.8, 3.1, 3.9]);
  }
  // THE COLD LIGHT, low in the cage: a small flame standing on nothing; what faces it takes its colour
  if (H.life > 0.05) {
    const g = H.life, t = (H.t ?? 0) * TAU, c = K(0.9, 0, 3.7);
    o.fires.push({ p: K(0.8, 0, 4.6), r: 9.5, k: 0.9 * g });
    for (const [dx, dy, tall, r, hot] of (g < 0.7 ? [[0.4, 0, 3.2, 1.05, 0]] : [[-0.5, 0.9, 3.6 * g, 1.15, 2], [-0.4, -1.0, 3.0 * g, 1.05, 2], [0.5, 0, 5.2 * g, 1.35, 4]]) as readonly (readonly [number, number, number, number, number])[]) {
      const f = o.piece(C.Light, 'fire', { glow: true, noShade: true, paint: (u, a) => { const k = u / tall, e = noise(u * 0.7 - t + dy * 3, a * 4, 71); return { tone: Math.round(clamp(hot + (0.42 - k) * 3 + (e - 0.5) * 1.2, 1, 6)) }; } });
      const pts = Array.from({ length: 5 }, (_, i) => { const k = i / 4; return add(c, plus([0, 0, 0], F, dx, dy * (1 - 0.6 * k) + Math.sin(t + k * 3 + dy) * 0.4 * k, -1.4 + k * tall)); });
      o.tube(f, pts, [0.7, 1, 0.8, 0.45, 0.1].map((k) => k * r * (0.8 + 0.2 * g)), { n: 9 });
    }
    o.hearths.push({ p: K(3.2, 0, 4), r: 13, a: 0.2 * g, c: '#28dcf0' });
  }
}

/** THE HIPS: two wings of bone, the rump between them, the ring below with its holes. */
function hips(o: Figure, Pf: Fr): void {
  const F = f3(Pf), P = (a: number, b: number, c: number): V3 => at(Pf, [a, b, c]);
  o.part = 'pelvis';
  for (const y of [1, -1]) {
    const w = o.piece(C.Bone, 'pelvis', { paint: (_, v) => (v > 0.5 ? { dk: 0.14 } : v < -0.1 ? { dk: -0.08 } : null) });
    o.lump(w, P(-0.3, y * 3.0, 1.6), [norm(add(mul(F[0], 0.8), mul(F[1], y * 0.55))), norm(add(mul(F[1], y * 0.75), mul(F[0], -0.5))), norm(add(F[2], mul(F[1], y * 0.35)))], [0.95, 2.6, 2.7]);
    const r = o.piece(C.Bone, 'pelvisr', { dk: -0.02 });
    o.tube(r, [P(0.4, y * LONG.hipOut, 0.0), P(2.0, y * 2.2, -0.9), P(2.4, y * 0.35, -1.3)], [0.95, 0.7, 0.85]);
    const b = o.piece(C.Bone, 'pelvisr', { dk: -0.12 });
    o.tube(b, [P(0.2, y * 3.3, -0.4), P(0.3, y * 2.3, -2.3), P(2.0, y * 0.6, -2.0)], [0.8, 0.75, 0.6]);
  }
  const s = o.piece(C.Bone, 'pelvis', { dk: -0.03 });
  o.lump(s, P(-1.8, 0, 0.9), F, [1.1, 1.8, 2.5]);
}

/** One leg: the thigh, its cap, the two bones of the shin with the dark between them, a foot of heel, arch and four toes. */
function leg(o: Court, F: Places, side: 'L' | 'R', seed: number): void {
  const y = side === 'L' ? 1 : -1, hip = F[`thigh${side}`].o, knee = F[`shin${side}`].o, foot = F[`foot${side}`], ankle = foot.o, fw = foot.x, out = mul(foot.y, y);
  o.part = `thigh${side}`;
  const t = norm(sub(knee, hip)), ahead = norm(sub(fw, mul(t, dot(fw, t))), fw);
  const th = o.piece(C.Bone, `leg${side}`, { paint: boned(o, seed, LONG.thigh) });
  longBone(o, th, hip, add(knee, mul(t, -0.6)), 0.98 * o.thin, 1.6, 1.7, mul(ahead, 0.5));
  // (the head of the thigh in its socket; the two knuckles over the shin)
  const cond = o.piece(C.Bone, `leg${side}`, { dk: 0.03 });
  o.lump(cond, add(knee, mul(t, -0.2)), [ahead, norm(cross(t, ahead)), t], [1.55, 1.95, 1.1], { nu: 14, nv: 8 });
  const cap = o.piece(C.Bone, `knee${side}`, { dk: 0.1 });
  o.lump(cap, add(knee, add(mul(ahead, 1.6), mul(t, -0.5))), [ahead, norm(cross(t, ahead)), t], [0.75, 1.15, 1.3], { nu: 12, nv: 8 });
  o.part = `shin${side}`;
  const s = norm(sub(ankle, knee)), sa = norm(sub(fw, mul(s, dot(fw, s))), fw), so = norm(cross(s, sa)), sideOut = dot(so, out) > 0 ? so : mul(so, -1);
  const tib = o.piece(C.Bone, `leg${side}`, { paint: boned(o, seed + 5, LONG.shin) });
  longBone(o, tib, add(knee, mul(s, 1.0)), add(ankle, mul(s, -0.3)), 0.9 * o.thin, 1.75, 1.35, mul(sa, 0.35));
  const fib = o.piece(C.Bone, `leg${side}`, { dk: -0.08, bold: 1.15 });
  const off = add(mul(sideOut, o.straight ? 1.35 : 1.95), mul(sa, o.straight ? -1.25 : -1.6));
  o.tube(fib, [add(add(knee, mul(s, 1.7)), mul(off, 0.8)), add(add(knee, mul(s, 5.6)), mul(off, 1.3)), add(add(ankle, mul(s, -1)), mul(off, 0.55))], [0.8, 0.62, 0.8]);
  o.part = `foot${side}`;
  const fk = o.straight ? 0.86 : 1, G = (a: number, b: number, c: number): V3 => at(foot, [a * fk, b * y * fk, c]);
  const h = o.piece(C.Bone, o.part, { dk: 0.02 });
  o.tube(h, [G(-2.1, 0, -1.3), G(-0.5, 0, -0.6), G(1.7, 0, -0.35)], [1.05, 1.35, 1.05]);
  if (o.large) {
    // (one sees between them: five rays of the foot, two joints each)
    for (let i = 0; i < 5; i++) { const w = i - 2, toe = o.piece(C.Bone, o.part, { dk: i % 2 ? -0.1 : 0.05, bold: 1.1 }), L = 7.0 - Math.abs(i - 1.4) * 0.6; digit(o, toe, [G(1.2, w * 0.62, -0.3), G(3.6, w * 0.98, -0.5), G(5.2, w * 1.16, -1.1), G(L, w * 1.24, -1.75)], 0.6, 0.7); }
    return;
  }
  for (let i = 0; i < 4; i++) {
    const w = i - 1.5, toe = o.piece(C.Bone, o.part, { dk: i % 2 ? -0.2 : 0.05 }), L = 6.6 - Math.abs(i - 1) * 0.55;
    o.tube(toe, [G(1.4, w * 0.75, -0.6), G(3.6, w * 1.05 + 0.1, -0.75), G(4.7, w * 1.2 + 0.1, -1.15), G(L, w * 1.35 + 0.15, -1.75)], [0.72, 0.6, 0.72, 0.5], { n: 7 });
  }
}

/** One arm: the upper bone, the two of the forearm, and a hand: closed round what it holds (`grip`: its middle, the way of the haft, thumb end first), or hanging open. */
interface Grip { p: V3; way: V3 }
function arm(o: Court, F: Places, side: 'L' | 'R', seed: number, grip?: Grip, curl = 0.5, turn = 55, drop = 0.7, long = 1.06, claw = 0): void {
  const y = side === 'L' ? 1 : -1, sh = F[`arm${side}`].o, el = F[`fore${side}`].o, wr0 = at(F[`fore${side}`], [0, 0, LONG.armFore * long]), chest = F.chest;
  o.part = `arm${side}`;
  const up = o.piece(C.Bone, `arm${side}`, { paint: boned(o, seed, LONG.armUp) });
  longBone(o, up, sh, el, 0.92 * o.thin, 1.7, 1.55);
  o.part = `fore${side}`;
  const fore = norm(sub(wr0, el), [0, 0, -1]);
  const T = grip ? grip.way : norm(sub(chest.x, mul(fore, dot(chest.x, fore)))), across = sub(fore, mul(T, dot(fore, T)));
  const H = grip ? (len(across) > 0.25 ? norm(across) : norm(cross(T, chest.y))) : fore, Bk = side === 'L' ? cross(T, H) : cross(H, T);
  const hand = grip ? grip.p : wr0, wrist = grip ? add(add(hand, mul(H, -2.2)), mul(Bk, 0.7)) : wr0;
  o.stretched = Math.max(o.stretched, len(sub(wrist, el)) - LONG.armFore * long);
  const f2 = norm(sub(wrist, el)), apart = norm(cross(f2, Math.abs(dot(f2, chest.y)) > 0.8 ? [0, 0, 1] : chest.y)), sd = norm(add(apart, mul(norm(cross(f2, apart)), 0.6)));
  // (its two bones: the dark between them)
  const rd = o.piece(C.Bone, `fore${side}`, { paint: boned(o, seed + 9, LONG.armFore) }), ul = o.piece(C.Bone, `fore${side}`, { dk: -0.07, bold: 1.1 });
  o.tube(rd, [add(el, mul(sd, 0.3)), add(lerp3(el, wrist, 0.2), mul(sd, 1.15)), add(lerp3(el, wrist, 0.55), mul(sd, 1.6)), add(wrist, mul(sd, 0.6))], [1.15, 0.78, 0.74, 1.0]);
  o.tube(ul, [add(el, mul(f2, -1.1)), add(lerp3(el, wrist, 0.18), mul(sd, -1.1)), add(lerp3(el, wrist, 0.55), mul(sd, -1.55)), add(wrist, mul(sd, -0.65))], [1.2, 0.74, 0.64, 0.8]);
  o.part = `hand${side}`;
  const back = o.piece(C.Bone, `hand${side}`, { dk: -0.03 });
  if (grip) {
    o.lump(back, add(add(hand, mul(H, -0.6)), mul(Bk, 1.05)), [H, T, Bk], [1.7, 1.75, 0.8]);
    for (let i = 0; i < 4; i++) {
      const f = o.piece(C.Bone, `hand${side}`, { bold: 1.25, dk: i % 2 ? -0.26 : 0.08 }), c = add(hand, mul(T, (1.5 - i) * 1.05)), pts: V3[] = [];
      for (let k = 0; k <= 8; k++) { const a = (18 + (215 * k) / 8) * D; pts.push(add(c, add(mul(Bk, Math.cos(a) * 1.55), mul(H, Math.sin(a) * 1.55)))); }
      o.tube(f, pts, o.large ? [0.66, 0.48, 0.68, 0.46, 0.62, 0.44, 0.58, 0.42, 0.4] : [0.6, 0.68, 0.58, 0.62, 0.56, 0.54, 0.54, 0.5, 0.42], { n: o.large ? 8 : 6 });
    }
    const th = o.piece(C.Bone, `thumb${side}`, { dk: 0.06 });
    o.tube(th, [add(wrist, mul(T, 0.9)), add(add(hand, mul(T, 2.3)), add(mul(H, -1.6), mul(Bk, -0.6))), add(add(hand, mul(T, 2.5)), add(mul(H, 0.2), mul(Bk, -1.8)))], [0.66, 0.68, 0.55]);
    return;
  }
  // (hanging: the small bones of the wrist, four long fingers of three joints, spread and half curled, and a thumb; `turn`: how far its back looks ahead)
  const fall = norm(add(mul(fore, 1 - drop), [0, 0, -1.15 * drop])), n0 = norm(sub(chest.y, mul(fall, dot(chest.y, fall)))), m0 = cross(fall, n0), ca = Math.cos(turn * D), sa = Math.sin(turn * D) * (dot(m0, chest.x) > 0 ? -1 : 1) * y;
  const pal = mul(add(mul(n0, ca), mul(m0, sa)), -y), wd = norm(cross(pal, fall)), th0 = dot(wd, add(chest.x, mul(chest.y, -y * 0.9))) > 0 ? wd : mul(wd, -1);
  o.tube(back, [wrist, add(wrist, mul(fall, 1.0)), add(wrist, mul(fall, 2.2))], [0.95, 1.3, 1.95], { flat: [pal, 0.5] });
  // (THE CLAWS' own: three fingers as long as knives and a thumb, of three bones each with a knob at every joint, the last ground to a point; `claw`: how far they are spread)
  if (claw) {
    for (let i = 0; i < 3; i++) {
      const w = 1 - i, q = [1.46, 1.6, 1.36][i], f = o.piece(C.Bone, `finger${side}${i}`, { bold: 1.45, dk: i === 1 ? 0.08 : -0.05, paint: (u) => (u > 8.4 * q ? { dk: 0.14 } : null) }), pts: V3[] = [add(add(wrist, mul(fall, 2.0)), mul(th0, w * 1.5))];
      const go = (l: number, bent: number, out: number): void => { const a = bent * curl, d = norm(add(add(mul(fall, Math.cos(a)), mul(pal, Math.sin(a))), mul(th0, w * out * claw))); pts.push(add(pts[pts.length - 1], mul(d, l * q))); };
      go(2.1, -0.15, 0.42); go(2.1, -0.05, 0.36); go(1.9, 0.3, 0.26); go(1.9, 0.38, 0.2); go(2.4, 0.7, 0.08); go(2.6, 0.9, 0.0);
      o.tube(f, pts, [1.0, 0.64, 0.95, 0.6, 0.86, 0.58, 0.06], { n: 7 });
    }
    const th = o.piece(C.Bone, `thumb${side}`, { dk: 0.06, bold: 1.3 });
    o.tube(th, [add(wrist, mul(th0, 1.0)), add(add(wrist, mul(th0, 3.0)), mul(fall, 1.4)), add(add(wrist, mul(th0, 4.7)), add(mul(fall, 5.0), mul(pal, 1.0 * curl))), add(add(wrist, mul(th0, 4.8)), add(mul(fall, 8.8), mul(pal, 2.6 * curl)))], [0.8, 0.85, 0.6, 0.06], { n: 6 });
    return;
  }
  const many = o.large ? 4 : 3;
  for (let i = 0; i < many; i++) {
    const w = o.large ? 1.1 - i * 0.73 : 1 - i, f = o.piece(C.Bone, `finger${side}${i}`, { bold: o.large ? 1 : 1.2, dk: o.large ? (i % 2 ? -0.1 : 0.05) : 0.04 - 0.05 * i }), a = add(add(wrist, mul(fall, 2.3)), mul(th0, w * 1.45)), q = [0.94, 1.06, o.large ? 1.02 : 0.9, 0.84][i];
    const b = add(a, add(mul(fall, 2.4 * q), add(mul(th0, w * (curl > 1 ? 0.45 : 0.95)), mul(pal, 0.35 * curl)))), c = add(b, add(mul(fall, 2.0 * q * (1 - 0.3 * curl)), add(mul(pal, 1.2 * curl), mul(th0, w * (curl > 1 ? 0.0 : 0.35))))), d = add(c, add(mul(fall, 1.5 * q * (1 - 0.6 * curl)), mul(pal, 1.5 * curl)));
    if (o.large) digit(o, f, [a, b, c, d], 0.62, 0.6); else o.tube(f, [a, b, c, d], [0.7, 0.72, 0.62, 0.32], { n: 6 });
  }
  const th = o.piece(C.Bone, `thumb${side}`, { dk: 0.06 });
  o.tube(th, [add(wrist, mul(th0, 1.0)), add(add(wrist, mul(th0, 3.0)), mul(fall, 1.6)), add(add(wrist, mul(th0, 3.5)), add(mul(fall, 3.6), mul(pal, 0.8)))], [0.66, 0.68, 0.4], { n: 6 });
}

// --- WHAT THEY HOLD -----------------------------------------------------------------------------------------------------------------------------------
/** A SWORD OF STEEL: `h` where the hand holds it, `p` the way to its point, `e` the way its (first) edge looks. Cold blue grey, its edge nearly white; a plain bar of a guard across it, a dark grip, a round pommel. */
export interface Sword { /** from the guard to the point */ long: number; /** half its breadth at the guard */ half: number; /** the grip, from guard to pommel */ grip: number; /** half the bar across */ guard: number; /** where its point begins (0.8 of its length) */ tip?: number; /** a shallow groove down its middle; nicks in its first edge: how far along (0 to 1), how deep */ groove?: boolean; nicks?: readonly (readonly [number, number])[] }
function steel(o: Figure, h: V3, p: V3, e: V3, B: Sword): void {
  const t = cross(p, e), G = 3.0, L = B.long, at0 = (u: number, w: number, k: number): V3 => add(add(h, mul(p, G + u)), add(mul(e, w), mul(t, k)));
  o.part = 'sword';
  const N = 20, rows: V3[][] = [], us: number[] = [];
  // (round it: 0 the edge, then the one flat, the other edge, the other flat)
  const SEC: readonly (readonly [number, number])[] = [[1, 0], [0.42, 0.9], [-0.42, 0.9], [-1, 0], [-0.42, -0.9], [0.42, -0.9]];
  for (let i = 0; i <= N; i++) {
    // (its edges run straight to the last fifth, then a clean point)
    const k = i / N, u = L * k, th = 0.95 * (1 - 0.45 * k), w = B.half * (1 - (B.groove ? 0.04 : 0.22) * k), from = B.tip ?? 0.8, cut = k > from ? (k - from) / (1 - from) : 0, a = w * (1 - cut ** (B.half < 1.7 ? 3.4 : B.groove ? 1.35 : 2.2));
    us.push(u);
    rows.push([...SEC, SEC[0]].map(([x, z]) => at0(u, x * a, z * th * (1 - (B.half < 1.7 ? 0.3 : 0.7) * cut))));
  }
  const s = o.piece(C.Steel, 'steel', { bold: 1.3, dk: 0.02, paint: (u, v) => {
    const q = v * 6, edge = q < 1 || q > 5, mid = (q > 1 && q < 2) || (q > 4 && q < 5), off = q < 1 ? q : q > 5 ? 6 - q : 1;
    for (const [k, d] of B.nicks ?? []) if (edge && off < d * (1 - Math.abs(u - k * L) / 1.7)) return { gone: true };
    if (mid && B.groove && u > 0.6 && u < L * 0.72 && Math.abs((q < 3 ? q : q - 3) - 1.5) < 0.3) return { dk: -0.26 };
    return edge ? { dk: 0.3 } : !mid ? { dk: -0.12 } : { dk: u < 1.2 ? -0.1 : 0 };
  } });
  o.net(s, rows, (i, j) => [us[i], j / SEC.length], { flat: true });
  const bar = o.piece(C.Steel, 'guard', { bold: 1.5, dk: -0.06 });
  o.tube(bar, [at0(-0.2, -B.guard, 0), at0(-0.2, -B.guard * 0.8, 0), at0(-0.2, 0, 0), at0(-0.2, B.guard * 0.8, 0), at0(-0.2, B.guard, 0)], [1.15, 0.95, 1.05, 0.95, 1.15], { n: 8 });
  const gr = o.piece(C.Cord, 'grip', { dk: -0.12 });
  o.tube(gr, [at0(-0.6, 0, 0), at0(-B.grip * 0.5, 0, 0), at0(-B.grip, 0, 0)], [0.95, 1.05, 0.9], { n: 9 });
  const pm = o.piece(C.Steel, 'pommel', { bold: 1.2, dk: -0.08 });
  o.lump(pm, at0(-B.grip - 0.9, 0, 0), [e, p, t], [1.35, 1.1, 1.25], { nu: 12, nv: 8 });
}
/** A LONG SPEAR: `foot` where its butt is, `p` the way up it, `long` to its point, `hand` how far up he holds it (leather is wound on there); a haft of old wood, a spike of a foot, a leaf of steel with a ridge down it, `e` the way that is broad. */
function longSpear(o: Figure, foot: V3, p: V3, e: V3, long: number, hand: number): void {
  const t = cross(p, e), on = (u: number, w = 0, k = 0): V3 => add(add(foot, mul(p, u)), add(mul(e, w), mul(t, k))), B = 17, N = 14, L = long - B;
  o.part = 'sword';
  const sh = o.piece(C.Wood, 'haft', { bold: 1.25, paint: (u, v) => ({ dk: noise(u * 0.22, v * 4, 13) > 0.62 ? -0.13 : 0.04 }) });
  o.tube(sh, Array.from({ length: N + 1 }, (_, i) => on(2.4 + (L - 3.4) * (i / N), 0.3 * Math.sin((i / N) * 6))), Array(N + 1).fill(0.88), { n: 8 });
  const sp = o.piece(C.Plate, 'butt', { bold: 1.2, dk: 0.05 });
  o.tube(sp, [on(0.1), on(1.2), on(2.8), on(4.4)], [0.2, 0.75, 1.15, 1.0], { n: 8 });
  const gr = o.piece(C.Cord, 'grip', { dk: -0.04 });
  o.tube(gr, [on(hand - 3.6), on(hand), on(hand + 3.6)], [1.05, 1.12, 1.05], { n: 8 });
  const sk = o.piece(C.Steel, 'socket', { dk: -0.1 });
  o.tube(sk, [on(L - 4.6), on(L - 3.6), on(L + 0.4), on(L + 1.6)], [1.3, 1.1, 1.25, 0.8], { n: 9 });
  const ROW: readonly (readonly [k: number, half: number, thick: number])[] = [[0, 0.8, 0.8], [0.07, 1.5, 0.95], [0.18, 2.3, 0.95], [0.3, 2.45, 0.9], [0.5, 2.05, 0.8], [0.74, 1.3, 0.6], [0.9, 0.62, 0.35], [1, 0.05, 0.05]], SEC = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 0]] as const;
  const s = o.piece(C.Steel, 'leaf', { bold: 1.3, dk: 0.02, paint: (_, v) => { const q = Math.abs(((v * 2) % 1) - 0.5) * 2; return q > 0.72 ? { dk: 0.26 } : null; } });
  o.net(s, ROW.map(([k, w, th]) => SEC.map(([a, b]) => on(L + 0.6 + (B - 0.6) * k, a * w, b * th))), (i, j) => [ROW[i][0] * B, j / 4], { flat: true });
}
/** AN AXE: `h` where the hand holds it, `p` the way to its head, `long` from there to the head's middle, `e` the way its edge looks. A haft of old wood, leather where the hand is; a broad bearded blade of steel, its edge curved and nearly white. */
function axe(o: Figure, h: V3, p: V3, e: V3, long: number, k = 1): void {
  const t = cross(p, e), on = (u: number, w = 0, q = 0): V3 => add(add(h, mul(p, u)), add(mul(e, w), mul(t, q)));
  o.part = 'sword';
  const sh = o.piece(C.Wood, 'haft', { bold: 1.25, paint: (u, v) => ({ dk: noise(u * 0.25, v * 4, 29) > 0.62 ? -0.13 : 0.04 }) });
  o.tube(sh, [on(-7), on(-2), on(long * 0.5, 0.35), on(long + 3.0 * k)], [0.95, 0.9, 0.86, 0.95], { n: 8 });
  const gr = o.piece(C.Cord, 'grip', { dk: -0.04 });
  o.tube(gr, [on(-3.6), on(0), on(4.2)], [1.05, 1.12, 1.05], { n: 8 });
  // (its head, from the poll behind the haft to the edge: how far out, how far down toward his hand and up, how thick)
  const ROW: readonly (readonly [w: number, low: number, up: number, th: number])[] = [[-2.3, -1.4, 1.5, 0.95], [-0.9, -1.5, 1.6, 1.25], [1.0, -1.6, 1.7, 1.25], [2.4, -2.2, 2.0, 0.9], [4.3, -4.3, 3.2, 0.6], [6.1, -6.6, 5.0, 0.34], [7.4, -7.0, 5.4, 0.1]], V = [-1, -0.6, 0, 0.6, 1];
  const s = o.piece(C.Steel, 'axehead', { bold: 1.2, dk: -0.02, paint: (w) => (w > 5.3 ? { dk: 0.42 } : w > 1.4 && w < 2.6 ? { dk: -0.14 } : null) });
  o.net(s, ROW.map(([w, a, b, th]) => [...V.map((v) => [v, 1] as const), ...[...V].reverse().slice(1).map((v) => [v, -1] as const)].map(([v, f]) => on(long + (a + ((b - a) * (v + 1)) / 2) * k, (w - 0.3 * Math.max(0, w - 1.5) * v * v) * k, f * th * k * (1 - 0.8 * v ** 6)))), (i, j) => [ROW[i][0], j / 8], { flat: true });
}
/** THE TALL SHIELD: one plain plate of the same dull steel, bowed, a low ridge down its middle; straight above, its sides drawn in below to the point it stands on; its edge turned and rubbed bright, two nicks in it, rust near the foot.
 * NOTHING IS ON IT. Behind it two straps. `foot`: where its point is, `n`: the way it looks, `up0`: the way it stands. */
interface Shield { foot: V3; n: V3; up: V3; high: number; half: number }
function tallShield(o: Figure, { foot, n, up: up0, high, half }: Shield): void {
  const up = norm(sub(up0, mul(n, dot(up0, n)))), l = cross(up, n), R = 30, U = 22;
  const wide = (v: number): number => half * (v < 0.56 ? Math.max(0.03, (1 - (1 - v / 0.56) ** 1.8) ** 0.86) : 1 + 0.03 * (v - 0.56));
  const on = (u: number, v: number, lift = 0): V3 => {
    const w = wide(v);
    return add(add(foot, mul(up, v * high - 0.9 * u * u * step(0.8, 1, v))), add(mul(l, u * w), mul(n, 2.9 * (1 - u * u) * (w / half) + 0.9 * Math.max(0, 1 - Math.abs(u * w) / 1.6) + lift)));
  };
  o.part = 'shield';
  const s = o.piece(C.Plate, 'shield', { inside: C.Plate, insideDk: -0.26, paint: (u, v, back) => {
    const side = (1 - Math.abs(u)) * wide(v), top = (1 - v) * high;
    if (top < 1.5 * (1 - Math.abs(u - 0.46) * half / 1.7) || (Math.abs(u) > 0.7 && u < 0 && side < 1.3 * (1 - Math.abs(v - 0.62) * high / 1.5))) return { gone: true };
    if (back) return null;
    if (side < 0.95 || top < 0.95) return { dk: 0.18 };
    if (v < 0.3 && (u + 0.1) * 1.2 + (0.2 - v) * 3.4 + 1.2 * (noise(u * 5, v * 14, 31) - 0.5) > 0.86) return { m: C.Rust };
    return Math.abs(u * wide(v)) < 0.55 && v > 0.08 ? { dk: 0.14 } : null;
  } });
  o.net(s, Array.from({ length: R + 1 }, (_, i) => Array.from({ length: U + 1 }, (_2, j) => on((j / U) * 2 - 1, i / R))), (i, j) => [(j / U) * 2 - 1, i / R]);
  for (const v of [0.56, 0.72]) { const st = o.piece(C.Cord, `hold${v}`, { dk: 0.02, bold: 1.3 }); o.tube(st, [-0.62, -0.3, 0, 0.3, 0.62].map((u) => on(u, v, -1.0 - 1.1 * (1 - (u / 0.62) ** 2))), [0.8, 1.0, 1.05, 1.0, 0.8], { n: 7 }); }
}

// --- WHAT THEY WEAR -----------------------------------------------------------------------------------------------------------------------------------
/** SHORT TORN CLOTH from a cord that lies on his hip bones: strips of it, each hanging by itself, torn to a point or two; between them hip bone and thigh are free, and it lies on his legs, never in them.
 * Each: degrees round him (from ahead to his left), half its breadth, how long, a number of its own. */
type Rag = readonly [deg: number, wide: number, long: number, seed: number];
function rags(o: Court, F: Places, wind: V3, L: readonly Rag[], cord = 0.62): void {
  const Pf = F.pelvis, P = (a: number, b: number, c: number): V3 => at(Pf, [a, b, c]), up: V3 = [0, 0, 1], N = 20;
  o.part = 'cloth';
  const cd = o.piece(C.Cord, 'cord', { dk: 0.04 });
  o.tube(cd, Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * TAU; return P(Math.cos(a) * 3.5 - 0.3, Math.sin(a) * 5.7, 2.4 + 0.7 * Math.sin(a) ** 2); }), Array(N + 1).fill(cord), { n: 6, caps: false });
  const bones = [[F.thighL.o, F.shinL.o], [F.thighR.o, F.shinR.o], [F.shinL.o, F.footL.o], [F.shinR.o, F.footR.o]] as const;
  for (const [deg, wide, long, seed] of L) {
    const a = deg * D, out = norm([Pf.x[0] * Math.cos(a) + Pf.y[0] * Math.sin(a), Pf.x[1] * Math.cos(a) + Pf.y[1] * Math.sin(a), 0]), across = cross(out, up), mid = P(Math.cos(a) * 3.8 - 0.3, Math.sin(a) * 6.0, 2.5 + 0.7 * Math.sin(a) ** 2), R = 16, U = 13, rows: V3[][] = [];
    const clear = (p: V3): V3 => { let q = p; for (const [u, v] of bones) { const w = sub(v, u), c = add(u, mul(w, clamp(dot(sub(q, u), w) / dot(w, w)))), d = sub(q, c), ahead = dot(d, out), beside = len(sub(d, mul(out, ahead))), r = 2.3; if (beside < r && ahead > -4.5 && ahead < r) { const to = Math.sqrt(r * r - beside * beside); if (ahead < to) q = add(q, mul(out, to - ahead)); } } return q; };
    for (let i = 0; i <= R; i++) {
      const k = i / R;
      rows.push(Array.from({ length: U }, (_, j) => { const u = (j / (U - 1)) * 2 - 1; return clear(add(add(add(mid, mul(across, u * wide * (1 - 0.12 * k) + 0.6 * Math.sin(k * 3 + seed) * k)), mul(out, 0.3 + 1.5 * k + 0.6 * k * Math.cos(u * 3.4 + seed))), add([0, 0, -k * long], mul(wind, k * k * long * 0.5)))); }));
    }
    // (torn: from one corner up to the other, a tear or two in it)
    const f = seed % 2 ? 1 : -1, end = (u: number): number => 0.8 + 0.18 * u * f - 0.08 * Math.abs(Math.sin(u * 4.1 + seed)) - (Math.abs(u + 0.25 * f) < 0.13 ? 0.15 : 0);
    const s = o.piece(C.Robe, `rag${seed}`, { inside: C.Robe, insideDk: -0.24, paint: (j, i) => (i / R > end((j / (U - 1)) * 2 - 1) ? { gone: true } : { dk: i < 1 ? -0.1 : 0 }) });
    o.net(s, rows, (i, j) => [j, i]);
  }
}
/** A SHOULDER PIECE: a bent plate over the top of the shoulder and two lames under it, each lying in the shade of the one above and standing out a little further, their lower edges in the light. It goes with the upper arm. */
function shoulderPiece(o: Court, F: Places, side: 'L' | 'R', k = 1, torn = false): void {
  const y = side === 'L' ? 1 : -1, A = F[`arm${side}`], Ch = F.chest, down = norm(add(mul(A.z, 0.45), mul(Ch.z, -0.7))), o0 = mul(Ch.y, y), out = norm(sub(o0, mul(down, dot(o0, down)))), fr = cross(out, down), fwd = dot(fr, Ch.x) > 0 ? fr : mul(fr, -1), c = add(add(A.o, mul(out, -0.5 * k)), mul(down, 0.9 * k));
  o.part = `pad${side}`;
  const lame = (name: string, R: number, t0: number, t1: number, wide: number, dk: number, crown = false): void => {
    const V = crown ? 9 : 6, U = 24, high = (t1 - t0) * D * R;
    const s = o.piece(C.Plate, `pad${side}${name}`, { dk, inside: C.Plate, insideDk: -0.32, paint: (u, v, back) => {
      if (torn && name === 'a' && u > 0.1 && v > 0.9 - 0.9 * (u - 0.1) - 0.14 * Math.sin(u * 21)) return { gone: true };
      if (back) return null;
      if ((1 - v) * high < 0.85 || (1 - Math.abs(u)) * wide * D * R < 0.7) return { dk: 0.3 };
      if (!crown && v < 0.4) return { dk: -0.22 };
      return crown && Math.abs(u) < 0.09 && v > 0.3 ? { dk: 0.12 } : null;
    } });
    const on = (u: number, v: number): V3 => {
      const t = (t0 + (t1 - t0) * v) * D, w = crown ? 180 - (180 - wide) * step(22, 58, t / D) : wide, g = u * y * w * D, n0 = add(mul(out, Math.cos(g)), mul(fwd, Math.sin(g) * y)), over = Math.max(0, t - Math.PI / 2), ridge = crown ? 0.5 * Math.max(0, 1 - Math.abs(u) / 0.2) * step(10, 40, t / D) : 0, q = (R + ridge) * (1 - 0.1 * Math.abs(u));
      return t < Math.PI / 2 ? add(c, add(mul(n0, q * Math.sin(t) ** 0.8), mul(down, -R * 0.78 * Math.cos(t)))) : add(c, add(mul(n0, q * (1 + 0.12 * over)), mul(down, R * over)));
    };
    // (its outside is outside on either shoulder)
    o.net(s, Array.from({ length: V + 1 }, (_, i) => Array.from({ length: U + 1 }, (_2, j) => on(((j / U) * 2 - 1) * y, i / V))), (i, j) => [((j / U) * 2 - 1) * y, i / V]);
  };
  lame('a', 4.95 * k, 90, 136, 100, -0.02);
  lame('b', 4.75 * k, 56, 104, 112, 0);
  lame('c', 4.5 * k, 4, 64, 122, 0.04, true);
}
/** STEEL ON A LIMB, from `z0` to `z1` along its place `A`: a long plate bent round it with a ridge down its outer side and a turned edge at each end. */
function limbPlate(o: Court, group: string, A: Fr, z0: number, z1: number, r0: number, r1: number, face: V3, round = 180): void {
  const f = norm(sub(face, mul(A.z, dot(face, A.z)))), l = cross(A.z, f), N = 22, K = [0, 0.05, 0.12, 0.5, 0.88, 0.95, 1], L = Math.abs(z1 - z0);
  const on = (g: number, k: number): V3 => { const a = g * D, r = r0 + (r1 - r0) * k + (k < 0.08 || k > 0.92 ? 0.3 : 0) + 0.45 * Math.max(0, 1 - Math.abs(g) / 22); return add(at(A, [0, 0, z0 + (z1 - z0) * k]), add(mul(f, Math.cos(a) * r), mul(l, Math.sin(a) * r))); };
  const s = o.piece(C.Plate, group, { inside: C.Plate, insideDk: -0.3, dk: 0.03, paint: (g, k, back) => (back ? null : k * L < 0.7 || (1 - k) * L < 0.7 ? { dk: 0.2 } : k * L < 1.5 || (1 - k) * L < 1.5 ? { dk: -0.14 } : Math.abs(g) < 7 ? { dk: 0.14 } : null) });
  o.net(s, K.map((k) => Array.from({ length: N + 1 }, (_, j) => on(-round + (2 * round * j) / N, k))), (i, j) => [-round + (2 * round * j) / N, K[i]]);
}
/** THE COLLAR of steel that once held a breastplate: broad on the collarbones, drawn in to his neck, low before and higher behind, its upper edge turned out; a nick in it. */
function steelCollar(o: Court, Ch: Fr): void {
  const RB: readonly (readonly [z: number, front: number, back: number, half: number])[] = [[-0.9, 5.9, 5.5, 7.4], [0.2, 5.0, 4.7, 6.3], [1.4, 4.0, 4.0, 4.8], [2.4, 3.7, 3.7, 4.2], [3.2, 4.0, 4.0, 4.5]], N = 40;
  o.part = 'collar';
  const s = o.piece(C.Plate, 'steelcollar', { inside: C.Plate, insideDk: -0.3, paint: (deg, i, back) => (i > 3.2 && Math.abs(deg - 52) < 9 ? { gone: true } : back ? null : i > 3.15 || i < 0.62 ? { dk: 0.2 } : null) });
  o.net(s, RB.map(([z, f, b, h]) => Array.from({ length: N + 1 }, (_, j) => { const a = ((j / N) * 360 - 180) * D, c = Math.cos(a); return at(Ch, [c * (c > 0 ? f : b) - 0.7, Math.sin(a) * h, 13.4 + z * (1.1 - 0.35 * c) - (z < 0.5 ? 1.9 * Math.max(0, c) ** 3 : 0)]); })), (i, j) => [(j / N) * 360 - 180, i], { closed: true });
}
/** ONE STRAP of leather, flat, through these places of his chest. */
function strapOver(o: Court, Ch: Fr, group: string, P: readonly V3[], r = 0.95): void {
  const s = o.piece(C.Cord, group, { dk: -0.02, bold: 1.3 });
  o.tube(s, P.map((p) => at(Ch, p)), P.map((_, i) => (i && i < P.length - 1 ? r * 1.1 : r)), { n: 8 });
}
/** WHERE A HELMET IS BROKEN: a blow split it from the brow down over his right eye and took the cheek piece with it. From the middle (0) round to his right ear: how high the steel is gone there, a ragged line. */
const BROKEN: readonly (readonly [deg: number, z: number])[] = [[-104, -0.8], [-95, 2.3], [-87, 2.0], [-78, 5.2], [-68, 4.4], [-57, 7.0], [-46, 6.3], [-34, 7.3], [-19, 9.8], [-5, 6.8], [4, 6.6]];
const brokenTo = (deg: number): number => { for (let i = 1; i < BROKEN.length; i++) { const [a, z] = BROKEN[i - 1], [b, y] = BROKEN[i]; if (deg >= a && deg <= b) return z + ((y - z) * (deg - a)) / (b - a); } return -99; };
/** THE BARBUTE: one piece of old dark steel, drawn down over the cheeks to the jaw; a low ridge from brow to nape is all that is on it. Its opening is a T: in the dark of it the two lights, and in the slit below them his teeth.
 * A dent over his left brow, two nicks in the edge. `broken` (the Claws): its right cheek is gone; there one sees the skull that is in it. */
function barbute(o: Court, S: Fr, J: Fr, glow: number, broken = false): void {
  const P = (a: number, b: number, c: number): V3 => at(S, [a, b, c]), N = 90;
  // (what is in it: the dark, the lights, two rows of teeth, the chin under it; of the broken one the dark fills its left half)
  o.part = 'skull';
  const dark = broken ? halfSkull(o, S, J, glow) : o.piece(C.Void, 'skull', {});
  o.part = 'skull';
  if (!broken) o.lump(dark, P(1.0, 0, 1.6), f3(S), [6.0, 5.2, 7.6], { nu: 24, nv: 14 });
  // (the far one a little nearer to the middle, so that from either side one sees both in the opening)
  const V = SIDES[o.view], far = (y: number): boolean => y * (S.y[0] * V.f[1] + S.y[1] * V.l[1]) < -0.2;
  if (glow > 0.05) for (const y of broken ? [1] : [1, -1]) {
    // (of a broken one, turned far away, one sees no more of it than its last dot: none)
    if (broken && S.y[0] * V.f[1] + S.y[1] * V.l[1] < -0.5) continue;
    const n = norm(add(S.x, mul(S.y, y * 0.45))), p = far(y) ? (o.large ? P(6.6, y * 1.15, 4.6) : P(7.0, y * 1.75, 4.7)) : P(6.5, y * 2.8, 4.7);
    o.mark(dark, p, C.Light, glow > 0.5 ? 3 : 1, { n, w: o.large ? 4 : 2, h: o.large ? 2 : 1, eye: 3, through: 2.6, on: C.Void });
    if (glow > 0.5) o.mark(dark, add(p, mul(S.y, -y * 0.45)), C.Light, 5, { n, w: o.large ? 2 : 1, h: o.large ? 2 : 1, through: 2.8, on: C.Void });
  }
  if (!broken) for (const [z, x, tone, shift] of [[0.0, 6.9, 6, 0], [-0.95, 6.9, 5, 0], [-2.9, 6.7, 5, 1]] as const) teeth(o, dark, o.view, (k) => P(x - 0.7 * (2 * k - 1) ** 2, (2 * k - 1) * 2.7, z), () => S.x, tone, shift, C.Void);
  o.part = 'jaw';
  if (!broken) o.tube(o.piece(C.Bone, 'jaw', { dk: 0.06 }), [at(J, [1.6, 3.0, -4.9]), at(J, [3.8, 1.7, -5.5]), at(J, [4.6, 0, -5.7]), at(J, [3.8, -1.7, -5.5]), at(J, [1.6, -3.0, -4.9])], [1.1, 1.35, 1.45, 1.35, 1.1]);
  // (from the jaw up: how high; how far ahead and behind; half its breadth)
  const RB: readonly (readonly [z: number, front: number, back: number, half: number])[] = [[-6.2, 7.2, -4.6, 5.3], [-4.2, 7.5, -4.7, 5.6], [-2.0, 7.7, -4.9, 5.8], [0.4, 7.8, -5.2, 5.95], [2.8, 7.75, -5.5, 6.05], [5.2, 7.5, -5.7, 6.0], [6.8, 7.2, -5.65, 5.8], [8.0, 6.5, -5.35, 5.35], [8.95, 5.5, -4.8, 4.7], [9.7, 4.3, -4.0, 3.75], [10.2, 3.0, -2.9, 2.65], [10.5, 1.5, -1.7, 1.4], [10.6, 0.0, -0.3, 0.05]];
  /** Its lower edge: a point beside the slit, up over the hinge of the jaw; behind it is cut straight over the neck. */
  const edge = (A: number): number => (A < 30 ? -5.9 : A < 88 ? -5.9 + 5.1 * ((A - 30) / 58) ** 0.8 : -0.8);
  const point = (deg: number, i: number): V3 => {
    const q = clamp(Math.floor(i), 0, RB.length - 2), t = i - q, m = RB[q].map((v, j) => v + (RB[q + 1][j] - v) * t), a = deg * D, c = Math.cos(a), y = Math.sin(a) * m[3];
    // (the ridge: a narrow keel along the middle, on the crown upward, before and behind outward; the dent; at the nape it draws in to the neck, and its edge is turned out)
    const crease = Math.max(0, 1 - Math.abs(y) / 1.25), w = step(7.2, 9.8, m[0]), dent = 1.2 * Math.max(0, 1 - Math.hypot((deg - 46) / 20, (m[0] - 8.5) / 1.6)) ** 1.4, z = m[0];
    const turn = step(96, 124, Math.abs(deg)) * (1.5 * (1 - step(-0.9, 0.9, z)) - 0.8 * Math.max(0, 1 - Math.abs(z - 1.9) / 2.6));
    // (along a break the steel is bent a little outward)
    const bent = broken && deg < -6 && deg > -104 ? 0.95 * Math.max(0, 1 - Math.max(0, z - brokenTo(deg)) / 2.2) : 0;
    return P((c > 0 ? c ** 0.9 * m[1] : Math.abs(c) ** 0.9 * m[2]) * (1 - dent / 8) + Math.sign(c) * (1.15 * crease * (1 - w) + turn * Math.abs(c)) + bent * c, y * (1 - dent / 7) + Math.sin(a) * (turn + bent), z + 0.8 * crease * w - dent * 0.35);
  };
  const zOf = (i: number): number => { const q = clamp(Math.floor(i), 0, RB.length - 2); return RB[q][0] + (RB[q + 1][0] - RB[q][0]) * (i - q); }, halfOf = (i: number): number => { const q = clamp(Math.floor(i), 0, RB.length - 2); return RB[q][3] + (RB[q + 1][3] - RB[q][3]) * (i - q); };
  // (seen exactly from the side one sees only the end of its opening: there it is a slot drawn out to a point, no round eye)
  const sx = S.x[0] * V.f[0] + S.x[1] * V.l[0], sy = S.x[0] * V.f[1] + S.x[1] * V.l[1], profile = Math.abs(sx) > 0.9 * Math.hypot(sx, sy);
  // (which side of the ridge looks away from the light, as he is seen)
  const lee = S.y[0] * V.f[0] + S.y[1] * V.l[0];
  const gone = (deg: number, z: number): boolean => broken && z < brokenTo(deg), open = (deg: number, z: number): boolean => {
    const A = Math.abs(deg);
    if (z < edge(A) || gone(deg, z)) return true;
    // (the T, its ends rounded; a nick in the left cheek's edge, another over the right eye)
    const nick = Math.max(0, 1 - Math.abs(z + 1.6) / 1.0) * (deg > 0 && !broken ? 8 : 0), nick2 = Math.max(0, 1 - Math.abs(deg + 28) / 7) * 1.1;
    if (profile ? Math.abs(z - 4.9) < 1.35 * (1 - ((A - 20) / 52) ** 3) : z > 2.9 && z < 6.6 + nick2 && A < 58 - 10 * Math.max(0, Math.abs(z - 4.75) - 0.9)) return true;
    return z <= 3.4 && A < (broken ? 22 : 19) + nick;
  };
  // (a round thing of his head: the painter takes nubs off it)
  o.part = 'skull';
  const s = o.piece(C.Plate, 'helm', { inside: C.Plate, insideDk: -0.3, bold: 1.1, paint: (deg, i, back) => {
    const z = zOf(i), A = Math.abs(deg), y = Math.sin(deg * D) * halfOf(i);
    if (open(deg, z)) return { gone: true };
    if (back) return null;
    // (the edge of a break is bright: there the old dark is off it)
    if (broken && (gone(deg, z - 1.0) || gone(deg - 7, z) || gone(deg + 7, z))) return { tone: gone(deg, z - 1.0) ? 6 : 5 };
    // (the ridge from brow to nape: its keel in the light, beside it its own shade; behind, the edge that is turned out)
    if (Math.abs(y) < 0.6) return z > 8.2 ? { dk: 0.3 } : { tone: 5 };
    if (Math.abs(lee) > 0.3 && y * Math.sign(lee) > 0 && Math.abs(y) < 1.7) return { dk: -0.2 };
    if (A > 74 && z < edge(A) + 0.85) return { tone: y * lee > 0 ? 4 : 5 };
    return A < 70 && (open(deg - Math.sign(deg) * 6, z) || open(deg, z - 0.9)) ? { dk: 0.15 } : null;
  } });
  o.net(s, RB.map((_, i) => Array.from({ length: N + 1 }, (_2, j) => point(-180 + (360 * j) / N, i))), (i, j) => [-180 + (360 * j) / N, i], { closed: true });
}
/** THE BREASTPLATE: old dark steel over his ribs, a back plate behind, held by two straps across his shoulders. It ends at the lowest rib: under it the bare backbone and the hip bones. A hole punched through it, its lip bent out: two ribs in it.
 * Rust in the lower corner. */
/** `how`: a hole punched through it (the old knight's); whole (the guard's); torn open from his right collarbone to his left hip (the giant's). */
function breastplate(o: Court, Ch: Fr, how: 'hole' | 'whole' | 'torn' = 'hole'): void {
  const N = 64, R = 34, K = (a: number, b: number, c: number): V3 => at(Ch, [a, b, c]);
  const FRONT: readonly (readonly [z: number, deep: number, half: number])[] = [[-0.8, 7.6, 9.2], [0.3, 7.2, 8.8], [1.0, 6.2, 7.8], [3.0, 6.7, 8.8], [6.2, 7.5, 10.4], [9.2, 7.6, 11.6], [11.6, 6.8, 11.8], [13.2, 5.6, 11.3], [14.4, 4.5, 10.2]], BACK: typeof FRONT = [[-0.8, 7.0, 9.2], [0.3, 6.7, 8.8], [1.0, 5.9, 7.9], [3.0, 6.5, 8.9], [6.2, 7.5, 10.5], [9.2, 8.0, 11.7], [11.6, 7.6, 11.9], [13.2, 6.5, 11.3], [14.4, 5.4, 10.2]];
  const row = (T: typeof FRONT, z: number): [number, number] => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < z) i++; const k = clamp((z - T[i][0]) / (T[i + 1][0] - T[i][0])); return [T[i][1] + (T[i + 1][1] - T[i][1]) * k, T[i][2] + (T[i + 1][2] - T[i][2]) * k]; };
  const HA = 40, HZ = 8.9, hole = (a: number, z: number): [d: number, g: number] => {
    if (how === 'whole') return [9, 0];
    // (the rent: along a slanting line, broadest in its middle, its edges uneven)
    if (how === 'torn') { const q = clamp((a + 40) / 92), mid = 12.4 - 9.2 * q + 0.7 * Math.sin(q * 8), wide = 2.0 * Math.sin(Math.PI * clamp((a + 44) / 100)) ** 0.7 + 0.5 * Math.sin(q * 23), off = Math.max(0, -40 - a, a - 52) * D * 8.2; return [Math.hypot((z - mid) * 0.74, off) - Math.max(0, wide), Math.atan2(z - mid, 0.6)]; }
    const dx = (a - HA) * D * 8.2, dz = z - HZ, g = Math.atan2(dz, dx); return [Math.hypot(dx, dz) - (2.9 + 0.6 * Math.cos(3 * g + 1.1) + 0.35 * Math.cos(5 * g)), g]; };
  o.part = 'plate';
  for (const f of [1, -1]) {
    const T = f > 0 ? FRONT : BACK, z0 = T[0][0], z1 = T[T.length - 1][0], A0 = f > 0 ? -86 : 98, A1 = f > 0 ? 86 : 262;
    const zOf = (i: number): number => z0 + ((z1 - z0) * i) / R, aOf = (j: number): number => A0 + ((A1 - A0) * j) / N;
    const rows = Array.from({ length: R + 1 }, (_, i) => Array.from({ length: N + 1 }, (_2, j) => {
      const z = zOf(i), deg = aOf(j), a = deg * D, c = Math.cos(a), [dp, hf] = row(T, z), y = Math.sin(a) * hf, keel = f > 0 ? 1.5 * Math.max(0, 1 - Math.abs(y) / 6.5) * (z > 0.6 ? 1 : 0.7) : 0, d = hole(deg, z)[0], lip = f > 0 && d > 0 && d < 1.5 ? 1.0 * (1 - d / 1.5) : 0;
      return K((c > 0 ? Math.abs(c) ** 0.86 : -(Math.abs(c) ** 0.72)) * (dp + lip) + keel, y + Math.sin(a) * lip, z);
    }));
    const s = o.piece(C.Plate, `plate${f}`, { inside: C.Plate, insideDk: -0.32, paint: (j, i, back) => {
      const deg = aOf(j), z = zOf(i), A = f > 0 ? Math.abs(deg) : Math.abs(180 - deg);
      // (its upper edge: scooped at the throat, highest where the straps are, cut out for the arms; its lower: up a little in the middle)
      const top = A < 24 ? 12.9 + 1.2 * (A / 24) ** 2 : A < 50 ? 14.1 : 14.1 - 3.0 * ((A - 50) / 36) ** 1.5, low = -0.8;
      if (z > top || z < low) return { gone: true };
      if (f > 0) {
        const [d, g] = hole(deg, z);
        if (d < 0) return { gone: true };
        if (!back && d < 1.2) return { dk: 0.2 * Math.cos(g + 0.9) + 0.04 };
        if (!back && (o.large ? (deg - 56) / 26 + (3.4 - z) / 4 + 2.2 * (noise(deg * 0.24, z * 1.7, 17) - 0.5) > 0.95 : (deg - 50) / 30 + (4.8 - z) / 3.6 + 1.1 * (noise(deg * 0.16, z * 0.9, 17) - 0.5) > 0.95)) return { m: C.Rust };
      }
      return !back && (z > top - 0.9 || z < 0.5) ? { dk: 0.14 } : z < 1.3 ? { dk: -0.12 } : null;
    } });
    o.net(s, rows, (i, j) => [j, i]);
  }
  for (const y of [1, -1]) {
    const st = o.piece(C.Cord, `strap${y}`, { dk: -0.04, bold: 1.3 });
    o.tube(st, [K(5.6, y * 6.2, 12.4), K(4.8, y * 6.6, 14.2), K(2.4, y * 6.9, 15.4), K(-1.2, y * 7.0, 15.8), K(-4.6, y * 6.8, 15.1), K(-6.2, y * 6.4, 13.8), K(-6.9, y * 6.2, 12.2)], [1.0, 1.15, 1.2, 1.2, 1.2, 1.15, 1.0], { n: 8 });
  }
}
/** WHERE HIS JOINTS ARE: the enemy's own bones and sums (dead_bones.ts `solve`: the hips, the chest on them, the skull on that; elbows and knees found from where hand and foot are put), and
 * what of them is his alone: a longer waist, a neck that carries the skull ahead, broader shoulders, longer arms and legs. */
interface Frame { waist: number; neck: readonly [ahead: number, up: number]; wide: number; arm: number; leg?: number }
export function joints(P: Pose, B: Frame): Places {
  const all = turned({ ...WORLD, o: [0, 0, -P.sunk] }, [P.fall[2], P.fall[3], 0], P.fall[0], P.fall[1], 0), root: Fr = { ...all, o: at(all, [-P.fall[2], -P.fall[3], 0]) };
  const lk = B.leg ?? 1, pelvis = turned(root, add([0, 0, LONG.ankle + (LONG.hipU - LONG.ankle) * lk], P.hip), ...P.hips), chest = turned(pelvis, [0, 0, 3.6 + B.waist], ...P.chest);
  const skull = turned(chest, [0.8 + B.neck[0], 0, 14.6 + B.neck[1]], ...P.head), out = { skull, jaw: turned(skull, [1.6, 0, 2.6], P.jaw, 0, 0), chest, pelvis } as Places, up = LONG.armUp * B.arm, fo = LONG.armFore * B.arm;
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1, top = at(chest, [0, y * B.wide, 12.4]), fist = reach(top, at(root, s === 'L' ? P.handL : P.handR), up + fo - 0.1), el = bend(top, fist, up, fo, way(root, s === 'L' ? P.elbowL : P.elbowR));
    out[`arm${s}`] = along(top, sub(el, top), way(root, [1, 0, 0]));
    out[`fore${s}`] = along(el, sub(fist, el), way(root, [1, 0, 0]));
    const hip = at(pelvis, [0, y * LONG.hipOut, -0.6]), foot = reach(hip, at(root, s === 'L' ? P.footL : P.footR), (LONG.thigh + LONG.shin) * lk - 0.05), kn = bend(hip, foot, LONG.thigh * lk, LONG.shin * lk, way(root, s === 'L' ? P.kneeL : P.kneeR));
    out[`thigh${s}`] = along(hip, sub(kn, hip), way(root, [1, 0, 0]));
    out[`shin${s}`] = along(kn, sub(foot, kn), way(root, [1, 0, 0]));
    out[`foot${s}`] = { ...turned(turned(root, [0, 0, 0], 0, 0, s === 'L' ? P.outL : P.outR), [0, 0, 0], s === 'L' ? P.toeL : P.toeR, 0, 0), o: foot };
  }
  out.arms = along(at(out.foreR, [0, 0, fo + 1.2]), way(root, P.sword), way(root, P.edge));
  return out;
}

/** A pose of theirs: the enemy's (dead_bones.ts), and what these alone need. (Its `both` here: his left hand on what he holds too, so far behind the right one, toward the pommel or the butt; 0: it is not.) */
export interface CourtPose extends Pose {
  /** His free hands, right and left: how far the fingers are bent into the palm, how far they hang (1) or follow the forearm (0). The Claws: how far they are spread. */
  curl?: readonly [number, number]; hang?: readonly [number, number]; spread?: number;
  /** The spear: how far up from its butt his right hand is. The axe: how far its haft has slid out of his hand. */
  grip?: number;
  /** The ember in his cage, where it is not a last one: how high it burns. */
  fire?: number;
}

// --- HOW EACH IS BUILT, AND HOW HE STANDS -------------------------------------------------------------------------------------------------------------------
/** His own lengths (`Frame`), how thick his long bones are, how large his skull. */
export interface Build extends Frame { thin: number; k: number }
export const BUILD: Record<Kind, Build> = {
  blade: { waist: 5.2, neck: [0.4, 7.0], wide: 12.8, arm: 1.04, leg: 1.13, thin: 1.14, k: 1.03 },
  claws: { waist: 3.6, neck: [0.5, 6.6], wide: 12.6, arm: 1.1, leg: 1.13, thin: 1.1, k: 1.03 },
  spear: { waist: 5.0, neck: [0.4, 7.0], wide: 12.2, arm: 1.06, leg: 1.2, thin: 1.08, k: 1.03 },
  guard: { waist: 4.6, neck: [0.4, 6.8], wide: 13.2, arm: 1.04, leg: 1.08, thin: 1.24, k: 1.0 },
  giant: { waist: 3.6, neck: [0.6, 5.0], wide: 13.4, arm: 0.94, leg: 0.82, thin: 1.2, k: 0.82 },
};
/** ONE OF HER GUARD, STANDING: tall and strong as at a queen's door. His weight on his left leg, behind; his right foot half a step before it, a hip's width beside; chest up, shoulders broad and level; his free hand half closed. */
const TALL: Pose = {
  ...STAND, hip: [-1.3, 1.2, 1.04], hips: [1, -8, 8], chest: [-6, 8, -7], head: [-11, 0, 0], jaw: 17,
  handL: [1.8, 13.0, 27.8], elbowL: [-1, 0.45, 0], elbowR: [-1, -0.35, 0], footR: [4.0, -5.6, LONG.ankle], footL: [-3.2, 6.2, LONG.ankle], outR: -8, outL: 27, kneeR: [1, -0.2, 0], kneeL: [1, 0.3, 0], glow: 1,
};
export const STANDS: Record<Kind, Pose> = {
  /** His sword arm hangs, the elbow a little bent, the hand beside the hip bone; the blade slants forward and down, its point low before the front foot. */
  blade: { ...TALL, handR: [0.8, -14.2, 28.4], sword: norm([0.43, -0.4, -0.81]), edge: norm([0.72, -0.4, 0.57]) },
  /** His weight on his right leg; both arms hang, a little out from him, the long fingers spread down to his knees. His head a little to his left: so one sees where his helmet is broken from there too. */
  claws: { ...TALL, hip: [-1.2, -1.2, 1.0], hips: [1, 8, -6], chest: [-2, -8, 6], head: [-15, 3, 15], jaw: 24, handR: [5.6, -19.2, 30.6], handL: [4.0, 19.2, 30.0], elbowR: [-1, -0.8, 0.1], elbowL: [-1, 0.8, 0.1], footR: [-3.0, -6.2, LONG.ankle], footL: [4.0, 5.8, LONG.ankle], outR: -27, outL: 9 },
  /** Straight as his spear: it stands on the floor beside his right foot, his hand on it at the height of his breast. */
  spear: { ...TALL, hip: [-0.9, 0.8, 1.3], hips: [0, -5, -4], chest: [-5, 5, 2], head: [-10, 0, 4], jaw: 12, handR: [3.4, -19.0, 41.5], elbowR: [-0.8, -0.5, -0.8], handL: [0.6, 13.0, 29.0], footR: [2.2, -5.4, LONG.ankle], footL: [-2.6, 5.8, LONG.ankle], outR: -14, outL: 26, sword: norm([0.02, -0.05, 1]), edge: norm([0.5, -0.86, 0]) },
  /** Square on his feet behind his shield, which stands on the floor before his left side; the axe hangs from his right hand. */
  guard: { ...TALL, hip: [-1.0, -0.6, 0.8], hips: [1, 5, -4], chest: [-4, -5, 0], head: [-9, 0, 6], jaw: 10, handR: [0.6, -15.2, 27.4], handL: [6.6, 13.6, 30.0], elbowL: [-0.8, 0.9, 0], footR: [-2.4, -6.6, LONG.ankle], footL: [3.4, 6.4, LONG.ankle], outR: -26, outL: 12, sword: norm([0.36, -0.3, -0.88]), edge: norm([0.86, -0.26, 0.44]), shN: norm([1, 0.2, 0.12]), shU: norm([-0.1, 0.04, 1]) },
  /** As the old knight: his weight behind, the great blade slanting down before him, its point on the floor. */
  giant: { ...TALL, hip: [-1.4, 1.0, 0.6], hips: [1, -6, 7], chest: [-3, 6, -5], head: [-7, 0, 2], jaw: 12, handR: [1.6, -16.4, 22.6], handL: [1.6, 15.4, 21.4], elbowR: [-1, -0.6, 0], elbowL: [-1, 0.6, 0], footR: [4.6, -7.4, LONG.ankle], footL: [-3.6, 7.8, LONG.ankle], outR: -14, outL: 30, sword: norm([0.5, -0.42, -0.72]), edge: norm([0.7, -0.35, 0.68]) },
};

// --- THE FIVE ----------------------------------------------------------------------------------------------------------------------------------------
/** His legs, hips, cage and head: the same for all of them; `broken`: his helmet is. */
function bones(o: Court, P: CourtPose, t: number, B: Build, broken = false): Places {
  const F = joints(P, B), k = B.k, big = (Q: Fr): Fr => ({ o: Q.o, x: mul(Q.x, k), y: mul(Q.y, k), z: mul(Q.z, k) }), J0 = turned(F.skull, [1.6 * k, 0, 2.6 * k], P.jaw, 0, 0);
  o.straight = true;
  o.thin = B.thin;
  leg(o, F, 'L', 3); leg(o, F, 'R', 11);
  hips(o, F.pelvis);
  cage(o, F.chest, F.pelvis, { life: P.fire ?? 0.4 * P.glow, wide: B.wide, t, nape: at(F.skull, [-1.6, 0, 1.4]) });
  barbute(o, big(F.skull), big(J0), P.glow, broken);
  return F;
}
/** The ball of each shoulder, where no steel lies on it. */
function shoulderBalls(o: Court, F: Places, sides: readonly ('L' | 'R')[]): void {
  for (const n of sides) { o.part = `arm${n}`; const b = o.piece(C.Bone, `arm${n}`, { dk: 0.05 }); o.lump(b, F[`arm${n}`].o, f3(F.chest), [2.1, 2.1, 1.9], { nu: 14, nv: 8 }); }
}
/** Where his right hand holds what he has: a little up the forearm, so that it never stretches. */
const held = (F: Places, back = 2.0): Grip => ({ p: add(F.arms.o, mul(F.foreR.z, -back)), way: F.arms.z });
/** An arm that holds nothing, `n` its side: as it hangs when he stands, else as the pose says. */
function freeArm(o: Court, F: Places, n: 'L' | 'R', seed: number, P: CourtPose, B: Build, at0: readonly [curl: number, turn: number, drop: number]): void {
  const i = n === 'R' ? 0 : 1;
  arm(o, F, n, seed, undefined, P.curl?.[i] ?? at0[0], at0[1], P.hang?.[i] ?? at0[2], B.arm);
}
function theBlade(o: Court, P: CourtPose, t: number): Places {
  const B = BUILD.blade, F = bones(o, P, t, B), h = held(F);
  arm(o, F, 'R', 27, h, 0.5, 55, 0.7, B.arm);
  if (P.both) arm(o, F, 'L', 21, { p: add(h.p, mul(h.way, -P.both)), way: h.way }, 0.5, 55, 0.7, B.arm); else freeArm(o, F, 'L', 21, P, B, [1.35, 50, 0.7]);
  shoulderBalls(o, F, ['L', 'R']);
  steel(o, h.p, h.way, F.arms.x, { long: 29, half: 3.0, grip: 6.9, guard: 5.2, groove: true, nicks: [[0.38, 0.95], [0.62, 1.1]] });
  breastplate(o, F.chest);
  return F;
}
function theClaws(o: Court, P: CourtPose, t: number): Places {
  const B = BUILD.claws, F = bones(o, P, t, B, true), K = (a: number, b: number, c: number): V3 => [a, b, c], w = P.spread ?? 1.15;
  arm(o, F, 'R', 37, undefined, P.curl?.[0] ?? 0.5, -14, P.hang?.[0] ?? 0.8, B.arm, w);
  arm(o, F, 'L', 31, undefined, P.curl?.[1] ?? 0.5, -14, P.hang?.[1] ?? 0.8, B.arm, w);
  shoulderBalls(o, F, ['R']);
  rags(o, F, P.wind, [[38, 2.4, 13, 1], [-78, 1.9, 9.5, 4], [172, 3.0, 15, 3]]);
  steelCollar(o, F.chest);
  shoulderPiece(o, F, 'L', 1.24);
  // (what holds it: one strap from under it across his breast to the other side of his ribs and round behind)
  o.part = 'cage';
  strapOver(o, F.chest, 'baldric', [K(1.8, 10.2, 13.6), K(5.0, 6.8, 11.6), K(5.9, 2.0, 8.4), K(5.6, -3.4, 5.4), K(2.6, -7.4, 3.0), K(-2.4, -7.0, 3.8), K(-5.6, -2.4, 7.0), K(-5.8, 3.4, 10.4), K(-3.4, 8.4, 13.2)], 0.8);
  return F;
}
function theSpear(o: Court, P: CourtPose, t: number): Places {
  const B = BUILD.spear, F = bones(o, P, t, B), h = held(F), p = h.way, up = P.grip ?? SPEAR.hand, K = (a: number, b: number, c: number): V3 => [a, b, c];
  arm(o, F, 'R', 41, h, 0.5, 55, 0.7, B.arm);
  if (P.both) arm(o, F, 'L', 47, { p: add(h.p, mul(p, -P.both)), way: p }, 0.5, 55, 0.7, B.arm); else freeArm(o, F, 'L', 47, P, B, [1.35, 50, 0.7]);
  shoulderBalls(o, F, ['L', 'R']);
  longSpear(o, add(h.p, mul(p, -up)), p, F.arms.x, SPEAR.long, up);
  rags(o, F, P.wind, [[24, 2.7, 15, 2], [166, 2.6, 13, 5]]);
  o.part = 'cage';
  strapOver(o, F.chest, 'baldric', [K(3.0, 6.6, 14.6), K(5.2, 4.4, 11.6), K(5.8, 0.2, 7.8), K(5.0, -4.6, 4.6), K(1.6, -7.8, 2.6), K(-3.0, -6.4, 4.0), K(-5.8, -1.0, 8.0), K(-5.4, 4.4, 12.0), K(-1.2, 7.0, 15.0), K(3.0, 6.6, 14.6)], 0.85);
  return F;
}
function theGuard(o: Court, P: CourtPose, t: number): Places {
  const B = BUILD.guard, F = bones(o, P, t, B), h = held(F);
  arm(o, F, 'R', 51, h, 0.5, 55, 0.7, B.arm);
  axe(o, add(h.p, mul(h.way, P.grip ?? 0)), h.way, F.arms.x, 17.0, 1.3);
  breastplate(o, F.chest, 'whole');
  shoulderPiece(o, F, 'L', 1.06); shoulderPiece(o, F, 'R', 1.06);
  rags(o, F, P.wind, [[-20, 2.8, 14, 7], [158, 3.0, 15, 6]]);
  // THE SHIELD, his left hand in its strap
  const n = P.shN, u = P.shU, hl = add(F.foreL.o, mul(F.foreL.z, LONG.armFore * B.arm)), l = norm(cross(u, n)), up = norm(sub(u, mul(n, dot(u, n)))), high = 45;
  arm(o, F, 'L', 57, { p: hl, way: mul(l, -1) }, 0.5, 55, 0.7, B.arm);
  tallShield(o, { foot: add(add(hl, mul(up, -0.64 * high)), add(mul(n, 1.6), mul(l, 1.0))), n, up: u, high, half: 10.8 });
  return F;
}
function theGiant(o: Court, P: CourtPose, t: number): Places {
  const B = BUILD.giant, F = bones(o, P, t, B), h = held(F, 1.8);
  arm(o, F, 'R', 61, h, 0.5, 55, 0.7, B.arm);
  if (P.both) arm(o, F, 'L', 67, { p: add(h.p, mul(h.way, -P.both)), way: h.way }, 0.5, 55, 0.7, B.arm); else freeArm(o, F, 'L', 67, P, B, [0.7, -30, 0.7]);
  steel(o, h.p, h.way, F.arms.x, { long: 31, half: 3.3, grip: 7.6, guard: 5.8, groove: true, nicks: [[0.22, 0.5], [0.47, 0.85], [0.56, 0.4]], tip: 0.72 });
  breastplate(o, F.chest, 'torn');
  shoulderPiece(o, F, 'L', 1.12); shoulderPiece(o, F, 'R', 1.12, true);
  // (steel on his sword arm and on the shin he stands on)
  o.part = 'foreR'; limbPlate(o, 'vambrace', F.foreR, 1.4, 7.6, 2.55, 2.0, mul(F.chest.y, -1));
  o.part = 'shinL'; limbPlate(o, 'greave', F.shinL, 1.6, 8.6, 2.6, 1.85, F.footL.x, 112);
  rags(o, F, P.wind, [[56, 2.4, 11, 1], [-48, 2.2, 9, 4], [150, 2.6, 11, 3], [205, 2.4, 9, 8]]);
  return F;
}
/** The point of what he strikes with, his joints being where `F` says: of sword and spear the point, of the axe the middle of its edge (`strike2`: the middle of the shield), of the Claws the middle finger of the hand that strikes (his right; `strike2`: his left). */
export function tipOf(kind: Kind, F: Places, P: CourtPose, move = 'strike'): V3 {
  const h = held(F, kind === 'giant' ? 1.8 : 2.0), on = (u: number, w = 0): V3 => add(add(h.p, mul(h.way, u)), mul(norm(F.arms.x), w));
  if (kind === 'claws') { const s = move === 'strike2' ? 'L' : 'R', A = F[`fore${s}`], drop = P.hang?.[s === 'R' ? 0 : 1] ?? 0.8, fall = norm(add(mul(A.z, 1 - drop), [0, 0, -1.15 * drop])); return add(add(A.o, mul(A.z, LONG.armFore * BUILD.claws.arm)), mul(fall, 19)); }
  return kind === 'spear' ? on(SPEAR.long - (P.grip ?? SPEAR.hand)) : kind === 'guard' ? (move === 'strike2' ? add(F.foreL.o, mul(F.foreL.z, LONG.armFore * BUILD.guard.arm + 3)) : on(17 + (P.grip ?? 0), 9)) : on(3 + (kind === 'giant' ? 31 : 29));
}
/** The spear: how long, and how far from its butt he holds it as he stands (so that the butt is on the floor). */
export const SPEAR = { long: 99, hand: 40 } as const;

export const grow = (o: Court, k: number): Court => {
  if (k === 1) return o;
  for (const t of o.tris) t.p = t.p.map((p) => mul(p, k)) as [V3, V3, V3];
  for (const m of o.marks) m.p = mul(m.p, k);
  for (const e of o.fires) { e.p = mul(e.p, k); e.r *= k; }
  for (const e of o.hearths) e.p = mul(e.p, k);
  return o;
};
/** One of them, at a pose, for side `v`, in his own lengths (not grown yet), and where his joints are; `t`: seconds, for what never stands still. */
export function build(kind: Kind, v: number, P: CourtPose, t = 0): { o: Court; F: Places } {
  const o = new Court(v, GROW[kind]);
  return { o, F: ({ blade: theBlade, claws: theClaws, spear: theSpear, guard: theGuard, giant: theGiant })[kind](o, P, t) };
}
export const court = (kind: Kind, v: number, P: CourtPose = STANDS[kind], t = 0): Court => grow(build(kind, v, P, t).o, GROW[kind]);
/** One of them seen from side `v` (dead_solid.ts SIDES: 0 front right, 1 back right, 2 front left, 3 back left, then the four between). */
export const paintCourt = (kind: Kind, v: number, P?: CourtPose, t = 0, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } => paintSoft(court(kind, v, P, t), v, COURT_LOOK, how);
