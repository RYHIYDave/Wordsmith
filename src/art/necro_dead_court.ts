// THE NECROMANCER'S DEAD COURT (the brief of 26 December 2026): her skeletons on THE SAME BONES as the game's own (dead_bones.ts `solve`: where every joint is) and by
// a painter of their own that paints as the game's small skeletons are painted, without a dark line round anything (necro_court_paint.ts); nothing of the enemy's is changed. They belong to a hero, so they wear one step more.
// WHO THEY ARE: the court of a cold queen, dead as long as she has reigned. WHERE: under her feet. WHAT OF: thin old bone; torn black cloth lined with wine; dull old silver;
// and what is left of the dragon whose skull she wears: its ribs, talons, fangs and scales.
//   a b c   THREE GUARDS TO CHOOSE FROM (26 December 2026): each tall and strong as at a queen's door, a sword of steel held low.
//           a: bare bones, two torn strips, a straight long sword; b: a barbute, an old breastplate, a broad sword; c: longer, a court coat of her own cloth, both hands on a long slim sword
//   blade   (the first, not kept) a curved sword cut out of a dragon's rib, held low; one shoulder under scales, half a black cape hanging from it
//   claws   the quick one, low on bent legs, a talon bound to each hand; strips of black cloth from the hips; an iron collar
//   spear   a long spear with a fang for a point, its foot on the floor; a hood fallen back; one large scale with a silver rim for a shield
//   guard   a knight of her court: silver on one side of him, bare ribs on the other; a closed helm with two short horns; a glaive of bone stood before him; a wine-red cape
//   giant   a dragon's rib cage on two wide legs, arms bundled of long bones, skulls set in the shoulders, one great horned skull low between them
// THE RULE FOR BONES (the enemy's have it, hers did not): thin, with a knob at each joint; between two ribs, the two bones of a forearm, the two of a shin one looks through; the light
// from the upper left on every single one of them. Their life: a small cold light deep in each socket, and one low in the cage that lights the ribs from within.
// Lengths: picture dots before `grow`. A figure's own: x the way he faces, y to his left, z up; (0, 0, 0) the floor under him.
import { D, SIDES, WORLD, along, at, turned, way } from './dead_solid';
import type { Fr, Picture } from './dead_solid';
import { LONG, STAND, bend, flat, reach } from './dead_bones';
import type { Places, Pose } from './dead_bones';
import { paintSoft } from './necro_court_paint';
import { Figure, add, clamp, cross, dot, hash, len, lerp3, mul, noise, norm, plus, step, sub } from './picked_solid';
import type { Look, Touch, V3 } from './picked_solid';

const TAU = Math.PI * 2;
/** One of them while he is built: from which side he will be seen, how much larger he will be made. */
class Court extends Figure {
  /** How much longer than it is a forearm was drawn, at the worst (an arm never stretches). */
  stretched = 0;
  /** How thick the long bones of arms and legs are, of the measure of the others. */
  thin = 1;
  /** Legs of one who stands at attention: the thin bone of the shin close beside the strong one. */
  straight = false;
  constructor(readonly view: number, readonly size: number) { super(); }
}
type F3 = readonly [V3, V3, V3];
const f3 = (F: Fr): F3 => [F.x, F.y, F.z];

// --- WHAT THEY ARE MADE OF: seven places from shade to light, the bone in seven tones, all else in four or five: one stuff, one calm piece. NOTHING IS BLACK: the darkest of any is about 40 of 255 and lies
// in hollows; the colour turns as it darkens (bone: cream, warm grey, violet grey) ---------------------------------------------------------------------
export const enum C { Bone, Dragon, Cloth, Wine, Silver, Scale, Cord, Iron, Void, Light, Lit, Horn, Wood, Air, Night, Steel, Robe, Plate, Rust }
const rgb = (s: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as [number, number, number];
const ramp = (...s: string[]): [number, number, number][] => s.map(rgb);
const four = (a: string, b: string, c: string, d: string): [number, number, number][] => ramp(a, a, b, b, c, c, d);
export const COURT_RAMPS = [
  /* bone   */ ramp('#43345f', '#54436a', '#725a78', '#a08a88', '#d0bb98', '#ecdbb2', '#fff8e0'),
  /* dragon: bone of the same one whose skull she wears (necro_new_kit.ts BONE) */ ramp('#5a4456', '#5a4456', '#8a6e68', '#b49478', '#dcc698', '#f8eecb', '#fffdf2'),
  /* cloth  */ ramp('#2e2545', '#2e2545', '#3f345c', '#3f345c', '#574a78', '#7c6f9c', '#7c6f9c'),
  /* wine   */ ramp('#4a1c3c', '#4a1c3c', '#74223f', '#a5344a', '#a5344a', '#d4605c', '#d4605c'),
  /* silver */ four('#474f72', '#727d98', '#abb7c6', '#eaf1f2'),
  /* scale  */ four('#24325f', '#365780', '#5583a6', '#97c0cc'),
  /* cord   */ four('#3d2c44', '#5e4552', '#8d6b62', '#c0a07e'),
  /* iron   */ four('#383d52', '#565e74', '#7e889a', '#bcc6ce'),
  /* void   */ ramp(...Array.from({ length: 7 }, () => '#2b2349')),
  /* light  */ ramp('#146a8c', '#1788a8', '#1ba6c2', '#28d8ea', '#74f2f4', '#c8fffa', '#ffffff'),
  /* lit    */ ramp('#2a3868', '#2a5684', '#2f7f9c', '#43a9ba', '#7ad2d4', '#b8f2ea', '#f0fffb'),
  /* horn   */ ramp('#352b48', '#463a58', '#5f5268', '#85777e', '#b5a8a0', '#e0d5c6', '#faf3e6'),
  /* wood   */ ramp('#3f2e42', '#3f2e42', '#583f4a', '#7a5a58', '#a07c6a', '#c6a27e', '#e2cba6'),
  /* air    */ ramp('#3c5a7a', '#3c5a7a', '#5a86a0', '#84b4c2', '#b4d8da', '#dcf2ec', '#ffffff'),
  /* night: the cloth again, where no fire of his own shall light it */ ramp('#2e2545', '#2e2545', '#3f345c', '#3f345c', '#574a78', '#7c6f9c', '#7c6f9c'),
  /* steel: cold blue grey, its edge nearly white */ ramp('#34435f', '#46597a', '#5d7596', '#7f9ab6', '#a9c2d6', '#d8eaf4', '#ffffff'),
  /* robe: the violet grey of her own robe */ ramp('#38365e', '#38365e', '#4b4874', '#4b4874', '#68668e', '#8886ac', '#8886ac'),
  /* plate: old dark steel, three calm tones and one of light */ ramp('#2f3b55', '#2f3b55', '#455673', '#455673', '#627696', '#8c9fbb', '#bccad9'),
  /* rust   */ four('#53303a', '#7a443c', '#a16044', '#c48657'),
];
/** Every colour of theirs in one list: 0 nothing, 1 not used (there is no seam), 2 the friend's edge of light, then the stuffs, seven by seven. */
export const COURT_PALETTE: readonly (readonly [number, number, number, number])[] = [[0, 0, 0, 0], [43, 35, 73, 255], [34, 208, 224, 165], ...COURT_RAMPS.flatMap((r) => r.map((c) => [c[0], c[1], c[2], 255] as const))];
const FIRST = 3;
export const COURT_LOOK: Look = {
  stuffs: [
    /* bone   */ { base: 0.34, gain: 0.64 },
    /* dragon */ { base: 0.29, gain: 0.52, shine: 0.08 },
    /* cloth  */ { base: 0.25, gain: 0.42 },
    /* wine   */ { base: 0.26, gain: 0.56 },
    /* silver */ { base: 0.24, gain: 0.46, shine: 0.36, edge: 0.13 },
    /* scale  */ { base: 0.17, gain: 0.36, shine: 0.12, edge: 0.07 },
    /* cord   */ { base: 0.25, gain: 0.56 },
    /* iron   */ { base: 0.25, gain: 0.46, shine: 0.16, edge: 0.13 },
    /* void   */ { base: 0.05, gain: 0.1 },
    /* light  */ { base: 0.5, gain: 0 },
    /* lit    */ { base: 0.3, gain: 0.3 },
    /* horn   */ { base: 0.24, gain: 0.5, shine: 0.3, edge: 0.1 },
    /* wood   */ { base: 0.26, gain: 0.56 },
    /* air    */ { base: 0.5, gain: 0 },
    /* night  */ { base: 0.2, gain: 0.56 },
    /* steel  */ { base: 0.27, gain: 0.36, shine: 0.14, edge: 0.08 },
    /* robe   */ { base: 0.3, gain: 0.46 },
    /* plate  */ { base: 0.2, gain: 0.52, shine: 0.16, edge: 0.12 },
    /* rust   */ { base: 0.26, gain: 0.5 },
  ],
  ink: 1, rim: 2, voids: [C.Void], ember: C.Lit, unlit: [C.Void, C.Light, C.Air, C.Night, C.Steel, C.Robe, C.Plate, C.Rust],
  index: (m, t) => FIRST + m * 7 + t,
};

export type Kind = 'blade' | 'claws' | 'spear' | 'guard' | 'giant' | 'a' | 'b' | 'c';
/** How much larger than the enemy's plain dead each is. */
export const GROW: Record<Kind, number> = { blade: 1.14, claws: 1.12, spear: 1.16, guard: 1.24, giant: 1, a: 1.04, b: 1.04, c: 1.04 };

// --- THE BONES ---------------------------------------------------------------------------------------------------------------------------------------
/** Old bone, its ends worn a little brighter; no more is drawn on it: the light does the rest. */
const boned = (_seed: number, long: number, _crack = 0.5) => (u: number, _v: number): Touch | null => (Math.min(u, long - u) < 1.4 ? { dk: 0.05 } : null);
/** A long bone: a head at each end, thinnest a little past its middle, bowed a little toward `bow`. */
function longBone(o: Figure, s: number, a: V3, b: V3, r: number, ka = 1.6, kb = 1.55, bow: V3 = [0, 0, 0]): void {
  const p = (k: number): V3 => add(lerp3(a, b, k), mul(bow, Math.sin(k * Math.PI)));
  o.tube(s, [a, p(0.1), p(0.21), p(0.52), p(0.8), p(0.91), b], [r * ka, r * ka * 0.92, r * 1.04, r * 0.82, r * 1.0, r * kb * 0.94, r * kb]);
}

/** WHAT IS SAID OF A SKULL: how its light burns (0 to 2), whose stains. It is calm and round: no crack, no seam, no line is drawn on it. */
export interface Face { glow: number; /** he holds his head up: between jaw and collarbones one sees the bones of his neck, not the dark of a throat */ up?: boolean; stained?: number; /** how much larger than a man's (its places are the frame's own) */ k?: number }
/** A SKULL'S SHAPE, ring on ring from the crown to the teeth: how high; how far it goes ahead and behind; half its breadth, and how far ahead that is; how square its front is. */
const SKULL: readonly (readonly [z: number, front: number, back: number, half: number, mid: number, square: number])[] = [
  [10.75, -0.2, -0.3, 0.05, -0.25, 1], [10.64, 1.3, -1.8, 1.55, -0.25, 1], [10.3, 2.6, -2.9, 2.85, -0.2, 1], [9.75, 3.8, -3.85, 3.85, -0.2, 1], [9.05, 4.85, -4.5, 4.6, -0.2, 1], [8.35, 5.6, -4.95, 5.1, -0.2, 0.95], [7.6, 6.6, -5.15, 5.25, -0.2, 0.84], [7.1, 7.0, -5.2, 5.2, -0.1, 0.8],
  [6.6, 6.7, -5.2, 4.9, 0.0, 0.82], [5.9, 6.25, -5.2, 4.6, 0.5, 0.8], [4.8, 6.35, -5.0, 4.6, 1.1, 0.8], [3.6, 6.7, -4.3, 4.65, 1.8, 0.8], [2.4, 6.6, -3.0, 3.95, 2.7, 0.85], [1.1, 6.5, 0.0, 3.0, 3.3, 0.88], [-0.3, 6.2, 1.6, 2.7, 3.6, 0.9], [-0.9, 5.4, 2.2, 2.2, 3.7, 0.95],
];
/** Dots of a row of teeth: a dark one between two light, every second dot of the picture, whichever way he is turned. */
function teeth(o: Court, s: number, v: number, at0: (k: number) => V3, n: (k: number) => V3, dark: number, shift = 0, on?: number): void {
  const S = SIDES[v];
  let last = -99;
  for (let i = 0; i <= 60; i++) {
    const p = at0(i / 60), nn = n(i / 60);
    if (dot(nn, [S.f[1] * 0.866, S.l[1] * 0.866, 0.5]) < 0.18) continue;
    const x = Math.round((p[0] * S.f[0] + p[1] * S.l[0]) * 1.1547 * o.size - 0.5);
    if (x === last || (((x + shift) % 2) + 2) % 2) continue;
    last = x;
    o.mark(s, p, C.Bone, dark, { n: nn, through: 1.5, on });
  }
}
function skull(o: Court, S: Fr, J: Fr, H: Face): void {
  const P = (a: number, b: number, c: number): V3 => at(S, [a, b, c]);
  o.part = 'skull';
  const R = (r: readonly number[]): number[] => r.map((q) => q * (H.k ?? 1));
  const N = 48, skin = (a: number, i: number): V3 => {
    const [z, f, b, half, mid, sq] = SKULL[i], c = Math.cos(a * D), n = Math.sin(a * D), e = c > 0 ? sq : 1;
    return P(mid + Math.sign(c) * Math.abs(c) ** e * (c > 0 ? f - mid : mid - b), Math.sign(n) * Math.abs(n) ** e * half, z);
  };
  const bone = o.piece(C.Bone, 'skull', { dk: 0.01, paint: (a, z) => {
    const A = Math.abs(a);
    // (the pits: their upper edge falls toward the nose; the nose)
    const up = 7.0, lo = 2.7, mid = (up + lo) / 2;
    if ((Math.abs(A - 32) / 21) ** 3 + (Math.abs(z - mid) / ((up - lo) / 2)) ** 3 < 1) return z > lo + 1.15 ? { m: C.Void, tone: 0 } : { tone: 0 };
    if (z > 1.35 && z < 3.4 && A < 8.6 * (1 - (z - 1.35) / 3) && (A > 1.4 || z > 2.1)) return { m: C.Void, tone: 0 };
    // (the brow: a level ridge over both pits; the hollow of the temple)
    if (z > 6.9 && z < 7.9 && A < 54) return { dk: 0.07 };
    if (A > 55 && A < 94 && z > 4.4 && z < 8.2) return { dk: -0.15 };
    return null;
  } });
  o.net(bone, [...SKULL].reverse().map((_, i) => Array.from({ length: N + 1 }, (_2, j) => skin(-180 + (360 * j) / N, SKULL.length - 1 - i))), (i, j) => [-180 + (360 * j) / N, SKULL[SKULL.length - 1 - i][0]], { closed: true });
  // (the cheekbones: out from beside the nose, back to the ear, the hollow of the cheek under them)
  for (const y of [1, -1]) {
    const c = o.piece(C.Bone, 'skull', { dk: 0.1 });
    o.tube(c, [P(5.7, y * 2.9, 2.75), P(4.6, y * 4.5, 2.6), P(2.6, y * 5.4, 3.1), P(-0.4, y * 5.4, 4.0)], R([0.75, 0.85, 0.75, 0.45]));
  }
  // (the light deep in each pit: two dots, the one toward the nose its hot heart)
  if (H.glow > 0.05) for (const y of [1, -1]) {
    const n = norm(add(S.x, mul(S.y, y * 0.45))), p = P(6.2, y * 2.55, 4.55), wide = (H.glow > 1.4 ? 3 : 2) + (H.k && H.k > 1.3 ? 1 : 0);
    o.mark(bone, p, C.Light, H.glow > 0.5 ? 3 : 1, { n, w: wide, h: H.glow > 1.4 || (H.k && H.k > 1.3) ? 2 : 1, eye: H.k ? 3 : 2, through: 2.6, on: C.Void });
    if (H.glow > 0.5) o.mark(bone, add(p, mul(S.y, -y * 0.45)), C.Light, 5, { n, through: 2.8, on: C.Void });
  }
  // (the row above: the bone it stands in ends in single teeth, the dark between them)
  teeth(o, bone, o.view, (k) => P(6.3 - 1.9 * (2 * k - 1) ** 2, (2 * k - 1) * 2.7, -0.55), (k) => norm(add(S.x, mul(S.y, (2 * k - 1) * 1.1))), 1);
  // THE JAW: hinged under the ears, hanging a little open: between it and the row above is the dark of his mouth, behind it the dark of his throat
  o.part = 'jaw';
  const Q = (a: number, b: number, c: number): V3 => at(J, [a, b, c]);
  const gap = o.piece(C.Void, 'mouth', {});
  o.lump(gap, P(2.6, 0, -1.9), f3(S), R([2.9, 2.5, 1.9]) as unknown as V3, { nu: 14, nv: 8 });
  const jw = o.piece(C.Bone, 'jaw', { dk: 0.09 });
  o.tube(jw, [Q(-1.4, 4.4, 1.2), Q(-1.4, 4.45, -1.7), Q(-0.2, 4.1, -3.9), Q(2.3, 3.0, -4.8), Q(4.3, 1.6, -5.2), Q(4.9, 0, -5.3), Q(4.3, -1.6, -5.2), Q(2.3, -3.0, -4.8), Q(-0.2, -4.1, -3.9), Q(-1.4, -4.45, -1.7), Q(-1.4, -4.4, 1.2)], R([0.55, 0.85, 1.1, 1.15, 1.35, 1.45, 1.35, 1.15, 1.1, 0.85, 0.55]));
  // (four teeth of its own, standing up out of it into the dark)
  for (const q of [-1.35, -0.45, 0.45, 1.35]) { const tn = norm(add(J.x, mul(J.y, q * 0.34))), c = Q(5.1 - 0.3 * q * q, q * 1.7, -3.9), t0 = o.piece(C.Bone, 'jaw', { dk: 0.2, bold: 1.7 }); o.tube(t0, [add(c, mul(tn, 0.2)), add(add(c, mul(norm(J.z), 1.5)), mul(tn, 0.35))], R([0.5, 0.4]), { n: 6 }); }
  if (H.up) return;
  const throat = o.piece(C.Void, 'throat', {});
  o.lump(throat, Q(0.4, 0, -4.2), f3(S), R([2.0, 2.3, 2.1]) as unknown as V3, { nu: 14, nv: 8 });
}

/** A STRONG ONE'S RIBS: a wedge, broad above and narrow at the waist. */
const WEDGE: typeof RIBS = [[12.3, 6.5, 3.9, 0.3, 1.5], [9.0, 8.3, 4.9, 0.28, 2.1], [5.6, 7.5, 4.8, 0.2, 2.4], [2.4, 5.4, 3.9, 1.1, 1.8]];
/** THE CAGE: four ribs a side, out of the backbone, round and down to the breastbone, the lowest short of it; the cold light low inside, on their inner sides. */
const RIBS: readonly (readonly [z: number, half: number, deep: number, gap: number, drop: number])[] = [[12.3, 4.9, 3.4, 0.3, 1.5], [9.0, 6.2, 4.3, 0.28, 2.1], [5.6, 6.4, 4.5, 0.2, 2.4], [2.3, 5.5, 3.9, 1.2, 1.8]];
interface Cage { life: number; /** how far out his shoulders are */ wide?: number; /** his ribs, if they are not a small man's */ ribs?: typeof RIBS; /** where his neck ends, under the skull */ nape?: V3; far?: number; pale?: number; /** only a faint one: a single small tongue */ faint?: boolean; broken?: readonly [rib: number, side: number, from: number]; t?: number }
function cage(o: Figure, Cf: Fr, Pf: Fr, H: Cage): void {
  const F = f3(Cf), K = (a: number, b: number, c: number): V3 => at(Cf, [a, b, c]);
  // THE BACKBONE: each joint a drum with its spur behind; a sound curve from the hips up to the neck
  o.part = 'spine';
  const low = at(Pf, [-1.5, 0, 2.6]), top = H.nape ?? K(-0.6, 0, 15.0), mid1 = K(-2.2, 0, 1.0), mid2 = K(-3.6, 0, 11);
  const bez = (k: number): V3 => { const a = (1 - k) ** 3, b = 3 * k * (1 - k) ** 2, c = 3 * k * k * (1 - k), d = k ** 3; return add(add(mul(low, a), mul(mid1, b)), add(mul(mid2, c), mul(top, d))); };
  const N = H.nape ? 11 : 9;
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
    return H.life > 0.05 && d < (H.faint ? 3.6 : 4.6) ? { m: C.Lit, tone: d < 3.0 && !H.faint ? 1 : 0 } : null;
  } });
  o.lump(dark, H.ribs ? add(c0, mul(F[2], 1.6)) : c0, F, H.ribs ? [2.8, 7.0, 5.4] : [2.6, 5.8, 6.3], { nu: 20, nv: 12 });
  (H.ribs ?? RIBS).forEach(([z, W, Dp, gap, drop], i) => {
    for (const y of [1, -1]) {
      const n = 14, pts: V3[] = [], r: number[] = [];
      for (let k = 0; k <= n; k++) {
        // (from its front end, `gap` short of the breastbone, round to the backbone)
        const th = gap + ((Math.PI - gap) * k) / n, up = (1 + Math.cos(th)) / 2;
        pts.push(K(Dp * Math.cos(th) - 0.1, y * (W * Math.sin(th) + 0.35), z - drop * up + 0.5 * Math.sin(th)));
        r.push(0.82 - 0.14 * Math.abs(k / n - 0.45) + (k === 0 ? -0.14 : 0));
      }
      const cut = H.broken && H.broken[0] === i && H.broken[1] === y ? H.broken[2] : 0;
      let L = 0; for (let k = cut; k < n; k++) L += len(sub(pts[k + 1], pts[k]));
      const s = o.piece(C.Bone, 'ribs', { dk: (i === 0 ? 0 : 0.08) + (H.pale ?? 0), paint: () => null });
      o.tube(s, pts.slice(cut), r.slice(cut), { n: 8 });
    }
  });
  const st = o.piece(C.Bone, 'breast', { dk: 0.04 });
  o.tube(st, [K(2.8, 0, 12.6), K(3.7, 0, 10.2), K(4.35, 0, 7.4), K(4.5, 0, 4.9), K(4.35, 0, 3.9)], [1.15, 0.9, 0.8, 0.75, 0.4], { flat: [F[0], 0.7] });
  for (const y of [1, -1]) {
    const c = o.piece(C.Bone, 'collar', { dk: 0.09 });
    o.tube(c, [K(3.2, y * 0.9, 12.9), K(3.3, y * 3.0, 13.5), K(1.6, y * (H.wide ?? 7.9) * 0.71, 13.7), K(0.2, y * (H.wide ?? 7.9) * 0.91, 13.3)], [0.95, 0.7, 0.7, 1.0]);
    const b = o.piece(C.Bone, 'blade', { paint: (_, v) => (v > 0.42 && v < 0.62 ? { dk: 0.14 } : v < 0.42 ? { dk: -0.07 } : null) });
    o.lump(b, K(H.ribs ? -4.4 : -3.9, y * (H.ribs ? 5.8 : 4.2), 9.8), [norm(add(F[0], mul(F[1], y * 0.35))), F[1], norm(add(F[2], mul(F[1], y * -0.18)))], H.ribs ? [0.8, 3.1, 3.9] : [0.7, 2.4, 3.3]);
  }
  // THE COLD LIGHT, low in the cage: a small flame standing on nothing; what faces it takes its colour
  if (H.life > 0.05) {
    const g = H.life, t = (H.t ?? 0) * TAU, c = K(0.9, 0, 3.7);
    o.fires.push({ p: K(0.8, 0, 4.6), r: H.far ?? 9.5, k: 0.9 * g });
    for (const [dx, dy, tall, r, hot] of (H.faint ? [[0.4, 0, 3.2, 1.05, 0]] : [[-0.5, 0.9, 3.6, 1.15, 2], [-0.4, -1.0, 3.0, 1.05, 2], [0.5, 0, 5.2, 1.35, 4]]) as readonly (readonly [number, number, number, number, number])[]) {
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
  const th = o.piece(C.Bone, `leg${side}`, { paint: boned(seed, LONG.thigh, 0.55) });
  longBone(o, th, hip, add(knee, mul(t, -0.6)), 0.98 * o.thin, 1.6, 1.7, mul(ahead, 0.5));
  // (the head of the thigh in its socket; the two knuckles over the shin)
  const cond = o.piece(C.Bone, `leg${side}`, { dk: 0.03 });
  o.lump(cond, add(knee, mul(t, -0.2)), [ahead, norm(cross(t, ahead)), t], [1.55, 1.95, 1.1], { nu: 14, nv: 8 });
  const cap = o.piece(C.Bone, `knee${side}`, { dk: 0.1 });
  o.lump(cap, add(knee, add(mul(ahead, 1.6), mul(t, -0.5))), [ahead, norm(cross(t, ahead)), t], [0.75, 1.15, 1.3], { nu: 12, nv: 8 });
  o.part = `shin${side}`;
  const s = norm(sub(ankle, knee)), sa = norm(sub(fw, mul(s, dot(fw, s))), fw), so = norm(cross(s, sa)), sideOut = dot(so, out) > 0 ? so : mul(so, -1);
  const tib = o.piece(C.Bone, `leg${side}`, { paint: boned(seed + 5, LONG.shin, 0.42) });
  longBone(o, tib, add(knee, mul(s, 1.0)), add(ankle, mul(s, -0.3)), 0.9 * o.thin, 1.75, 1.35, mul(sa, 0.35));
  const fib = o.piece(C.Bone, `leg${side}`, { dk: -0.08, bold: 1.15 });
  const off = add(mul(sideOut, o.straight ? 1.35 : 1.95), mul(sa, o.straight ? -1.25 : -1.6));
  o.tube(fib, [add(add(knee, mul(s, 1.7)), mul(off, 0.8)), add(add(knee, mul(s, 5.6)), mul(off, 1.3)), add(add(ankle, mul(s, -1)), mul(off, 0.55))], [0.8, 0.62, 0.8]);
  o.part = `foot${side}`;
  const fk = o.straight ? 0.86 : 1, G = (a: number, b: number, c: number): V3 => at(foot, [a * fk, b * y * fk, c]);
  const h = o.piece(C.Bone, o.part, { dk: 0.02 });
  o.tube(h, [G(-2.1, 0, -1.3), G(-0.5, 0, -0.6), G(1.7, 0, -0.35)], [1.05, 1.35, 1.05]);
  for (let i = 0; i < 4; i++) {
    const w = i - 1.5, toe = o.piece(C.Bone, o.part, { dk: i % 2 ? -0.2 : 0.05 }), L = 6.6 - Math.abs(i - 1) * 0.55;
    o.tube(toe, [G(1.4, w * 0.75, -0.6), G(3.6, w * 1.05 + 0.1, -0.75), G(4.7, w * 1.2 + 0.1, -1.15), G(L, w * 1.35 + 0.15, -1.75)], [0.72, 0.6, 0.72, 0.5], { n: 7 });
  }
}

/** One arm: the upper bone, the two of the forearm, and a hand: closed round what it holds (`grip`: its middle, the way of the haft, thumb end first), or hanging open. */
interface Grip { p: V3; way: V3 }
function arm(o: Court, F: Places, side: 'L' | 'R', seed: number, grip?: Grip, curl = 0.5, turn = 55, drop = 0.7, long = 1.06): void {
  const y = side === 'L' ? 1 : -1, sh = F[`arm${side}`].o, el = F[`fore${side}`].o, wr0 = at(F[`fore${side}`], [0, 0, LONG.armFore * long]), chest = F.chest;
  o.part = `arm${side}`;
  const up = o.piece(C.Bone, `arm${side}`, { paint: boned(seed, LONG.armUp, 0.5) });
  longBone(o, up, sh, el, 0.92 * o.thin, 1.7, 1.55);
  o.part = `fore${side}`;
  const fore = norm(sub(wr0, el), [0, 0, -1]);
  const T = grip ? grip.way : norm(sub(chest.x, mul(fore, dot(chest.x, fore)))), across = sub(fore, mul(T, dot(fore, T)));
  const H = grip ? (len(across) > 0.25 ? norm(across) : norm(cross(T, chest.y))) : fore, Bk = side === 'L' ? cross(T, H) : cross(H, T);
  const hand = grip ? grip.p : wr0, wrist = grip ? add(add(hand, mul(H, -2.2)), mul(Bk, 0.7)) : wr0;
  o.stretched = Math.max(o.stretched, len(sub(wrist, el)) - LONG.armFore * long);
  const f2 = norm(sub(wrist, el)), apart = norm(cross(f2, Math.abs(dot(f2, chest.y)) > 0.8 ? [0, 0, 1] : chest.y)), sd = norm(add(apart, mul(norm(cross(f2, apart)), 0.6)));
  // (its two bones: the dark between them)
  const rd = o.piece(C.Bone, `fore${side}`, { paint: boned(seed + 9, LONG.armFore, 0.55) }), ul = o.piece(C.Bone, `fore${side}`, { dk: -0.07, bold: 1.1 });
  o.tube(rd, [add(el, mul(sd, 0.3)), add(lerp3(el, wrist, 0.2), mul(sd, 1.15)), add(lerp3(el, wrist, 0.55), mul(sd, 1.6)), add(wrist, mul(sd, 0.6))], [1.15, 0.78, 0.74, 1.0]);
  o.tube(ul, [add(el, mul(f2, -1.1)), add(lerp3(el, wrist, 0.18), mul(sd, -1.1)), add(lerp3(el, wrist, 0.55), mul(sd, -1.55)), add(wrist, mul(sd, -0.65))], [1.2, 0.74, 0.64, 0.8]);
  o.part = `hand${side}`;
  const back = o.piece(C.Bone, `hand${side}`, { dk: -0.03 });
  if (grip) {
    o.lump(back, add(add(hand, mul(H, -0.6)), mul(Bk, 1.05)), [H, T, Bk], [1.7, 1.75, 0.8]);
    for (let i = 0; i < 4; i++) {
      const f = o.piece(C.Bone, `hand${side}`, { bold: 1.25, dk: i % 2 ? -0.26 : 0.08 }), c = add(hand, mul(T, (1.5 - i) * 1.05)), pts: V3[] = [];
      for (let k = 0; k <= 8; k++) { const a = (18 + (215 * k) / 8) * D; pts.push(add(c, add(mul(Bk, Math.cos(a) * 1.55), mul(H, Math.sin(a) * 1.55)))); }
      o.tube(f, pts, [0.6, 0.68, 0.58, 0.62, 0.56, 0.54, 0.54, 0.5, 0.42], { n: 6 });
    }
    const th = o.piece(C.Bone, `thumb${side}`, { dk: 0.06 });
    o.tube(th, [add(wrist, mul(T, 0.9)), add(add(hand, mul(T, 2.3)), add(mul(H, -1.6), mul(Bk, -0.6))), add(add(hand, mul(T, 2.5)), add(mul(H, 0.2), mul(Bk, -1.8)))], [0.66, 0.68, 0.55]);
    return;
  }
  // (hanging: the small bones of the wrist, four long fingers of three joints, spread and half curled, and a thumb; `turn`: how far its back looks ahead)
  const fall = norm(add(mul(fore, 1 - drop), [0, 0, -1.15 * drop])), n0 = norm(sub(chest.y, mul(fall, dot(chest.y, fall)))), m0 = cross(fall, n0), ca = Math.cos(turn * D), sa = Math.sin(turn * D) * (dot(m0, chest.x) > 0 ? -1 : 1) * y;
  const pal = mul(add(mul(n0, ca), mul(m0, sa)), -y), wd = norm(cross(pal, fall)), th0 = dot(wd, add(chest.x, mul(chest.y, -y * 0.9))) > 0 ? wd : mul(wd, -1);
  o.tube(back, [wrist, add(wrist, mul(fall, 1.0)), add(wrist, mul(fall, 2.2))], [0.95, 1.3, 1.95], { flat: [pal, 0.5] });
  for (let i = 0; i < 3; i++) {
    const w = 1 - i, f = o.piece(C.Bone, `finger${side}${i}`, { bold: 1.2, dk: 0.04 - 0.05 * i }), a = add(add(wrist, mul(fall, 2.3)), mul(th0, w * 1.45)), q = [0.94, 1.06, 0.9][i];
    const b = add(a, add(mul(fall, 2.4 * q), add(mul(th0, w * (curl > 1 ? 0.45 : 0.95)), mul(pal, 0.35 * curl)))), c = add(b, add(mul(fall, 2.0 * q * (1 - 0.3 * curl)), add(mul(pal, 1.2 * curl), mul(th0, w * (curl > 1 ? 0.0 : 0.35))))), d = add(c, add(mul(fall, 1.5 * q * (1 - 0.6 * curl)), mul(pal, 1.5 * curl)));
    o.tube(f, [a, b, c, d], [0.7, 0.72, 0.62, 0.32], { n: 6 });
  }
  const th = o.piece(C.Bone, `thumb${side}`, { dk: 0.06 });
  o.tube(th, [add(wrist, mul(th0, 1.0)), add(add(wrist, mul(th0, 3.0)), mul(fall, 1.6)), add(add(wrist, mul(th0, 3.5)), add(mul(fall, 3.6), mul(pal, 0.8)))], [0.66, 0.68, 0.4], { n: 6 });
}

// --- WHAT THEY WEAR ----------------------------------------------------------------------------------------------------------------------------------
/** ONE GREAT SCALE of the dragon, as it lay on its back: a broad hard leaf, a keel down it, the rings it grew by, its rim worn pale; `on(u, v, out)`: where a place of it lies (u: across, -1 to 1; v: down). */
function scute(o: Figure, group: string, on: (u: number, v: number, out: number) => V3, dk: number, keel = 1.5, point = 0.42, m: number = C.Scale): void {
  const U = [-1, -0.82, -0.55, -0.28, -0.08, 0.08, 0.28, 0.55, 0.82, 1], V = [0, 0.2, 0.4, 0.58, 0.74, 0.88, 1], end = (u: number): number => 1 - point * Math.abs(u) ** 1.35;
  const s = o.piece(m, group, { dk, paint: (u, v) => {
    const A = Math.abs(u), q = v / end(u);
    if (m === C.Silver) return q > 0.84 || A > 0.94 ? { dk: 0.2 } : q > 0.7 ? { dk: -0.22 } : { dk: (v < 0.16 ? -0.1 : 0) + tarnish(u * 2, v * 2, point * 40) };
    // (its rim worn pale; one ring it grew by; in the deep blue shade where the one above lies on it)
    if (q > 0.84 || A > 0.93) return { dk: 0.24 };
    if (Math.abs(q - 0.6) < 0.08 && A > 0.12) return { dk: -0.13 };
    return { dk: v < 0.24 ? -0.2 : 0.02 };
  } });
  o.net(s, V.map((v) => U.map((u) => on(u, v * end(u), keel * (1 - Math.abs(u)) * (0.55 + 0.45 * v) + 1.0 * v * v))), (i, j) => [U[j], V[i] * end(U[j])], {});
}
/** THE PLATE OF SCALES on one shoulder: three of them lapping down over a cap of black leather, a silver boss on its crown. */
function scaledShoulder(o: Figure, F: Places, side: 'L' | 'R', k = 1): void {
  const y = side === 'L' ? 1 : -1, A = F[`arm${side}`], Ch = F.chest, down = norm(add(mul(A.z, 0.6), [0, 0, -0.55])), out = norm(sub(mul(Ch.y, y), mul(down, dot(mul(Ch.y, y), down)))), fr = norm(cross(out, down)), fwd = dot(fr, Ch.x) > 0 ? fr : mul(fr, -1);
  const c = add(add(A.o, mul(out, 0.3 * k)), mul(down, 0.4 * k));
  o.part = `plate${side}`;
  const base = o.piece(C.Cord, `plate${side}`, { dk: -0.22 });
  o.lump(base, c, [fwd, out, mul(down, -1)], [3.5 * k, 3.2 * k, 3.2 * k], { from: -0.6 });
  /** Its skin: `u` round it from ahead (1) over the outside (0) to behind (-1), `v` down it, degrees from its crown. */
  const on = (R: number, t0: number, t1: number, wide: number) => (u: number, v: number, lift: number): V3 => {
    const g = u * y * wide * D, t = (t0 + (t1 - t0) * v) * D, n0 = add(mul(out, Math.cos(g)), mul(fwd, Math.sin(g) * y)), r = R + lift, over = Math.max(0, t - Math.PI / 2);
    return t < Math.PI / 2 ? add(c, add(mul(n0, r * Math.sin(t)), mul(down, -r * 0.92 * Math.cos(t)))) : add(c, add(mul(n0, r * (1 + 0.12 * over)), mul(down, r * over)));
  };
  scute(o, `plate${side}a`, on(3.7 * k, 82, 172, 74), -0.05);
  scute(o, `plate${side}b`, on(4.2 * k, 48, 128, 88), 0.02);
  scute(o, `plate${side}c`, on(4.5 * k, 4, 88, 100), 0.08);
  const boss = o.piece(C.Silver, `boss${side}`, { dk: 0.06 });
  o.lump(boss, add(c, mul(down, -4.7 * k)), [fwd, out, mul(down, -1)], [1.3, 1.3, 0.9], { nu: 12, nv: 6 });
}

/** A cuff of old silver round the two bones of a forearm, from `a` to `b` of its length: a turned rim at each end, a line engraved between, tarnish in its hollows. */
function cuff(o: Figure, F: Places, side: 'L' | 'R', a: number, b: number, r = 2.0): void {
  const A = F[`fore${side}`], L = LONG.armFore * 1.06, s = o.piece(C.Silver, `cuff${side}`, { dk: 0 });
  o.part = `fore${side}`;
  const z = (k: number): V3 => at(A, [0, 0, L * (a + (b - a) * k)]);
  o.tube(s, [z(0), z(0.12), z(0.2), z(0.8), z(0.88), z(1)], [r * 1.12, r * 1.16, r * 0.96, r * 0.86, r * 1.02, r], { n: 12 });
}
/** CLOTH LIES ON HIM, never in him: a point that would be inside his cage, his shoulder blades, his hips or a leg is laid out behind it. */
const lyingOn = (F: Places, more = 0) => (p: V3): V3 => {
  let q = p;
  for (const [A, z0, z1, deep, half] of [[F.chest, -2, 15.5, 6.6, 7.6], [F.pelvis, -4, 7, 4.4, 6.6]] as const) {
    const d = sub(q, A.o), a = dot(d, A.x), b = dot(d, A.y), c = dot(d, A.z), D2 = deep + more, H2 = half + more;
    if (c < z0 || c > z1 || a > 1.5 || Math.abs(b) > H2) continue;
    const back = -D2 * Math.sqrt(1 - (b / H2) ** 2);
    if (a > back) q = add(q, mul(A.x, back - a));
  }
  for (const [u, v] of [[F.thighL.o, F.shinL.o], [F.thighR.o, F.shinR.o], [F.shinL.o, F.footL.o], [F.shinR.o, F.footR.o]] as const) {
    const w = sub(v, u), t = clamp(dot(sub(q, u), w) / dot(w, w)), c = add(u, mul(w, t)), bk = norm([-F.pelvis.x[0], -F.pelvis.x[1], 0]), away = sub(q, c), ahead = -dot(away, bk), beside = len(sub(away, mul(bk, -ahead))), r = 2.9 + more;
    if (beside < r && ahead > -r && ahead < 8) q = add(q, mul(bk, ahead + Math.sqrt(r * r - beside * beside)));
  }
  return q;
};
/** A piece of cloth that hangs: its upper edge along `top`, `long` down, thrown out behind and into folds; black without, wine within; its hem torn. */
interface Hang { top: readonly V3[]; long: number; out: (s: number) => V3; spread: number; folds: number; phase: number; deep: number; wind: V3; hem: readonly number[]; seed: number; group: string; m?: number; inside?: number; insideDk?: number; holes?: readonly (readonly [number, number, number, number])[]; floor?: number; rowsN?: number; on?: (p: V3, k: number) => V3 }
function hang(o: Figure, H: Hang): V3[][] {
  const N = 36, R = H.rowsN ?? 18, rows: V3[][] = [];
  const along2 = (s: number): V3 => { const x = s * (H.top.length - 1), i = Math.min(H.top.length - 2, Math.floor(x)), t = x - i, a = H.top[Math.max(0, i - 1)], b = H.top[i], c = H.top[i + 1], d = H.top[Math.min(H.top.length - 1, i + 2)]; const h = (q: 0 | 1 | 2): number => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); return [h(0), h(1), h(2)]; };
  for (let i = 0; i <= R; i++) {
    const k = i / R;
    rows.push(Array.from({ length: N + 1 }, (_, j) => {
      const s = j / N, n = H.out(s), side = norm(cross([0, 0, 1], n)), f = Math.cos(s * H.folds * TAU + H.phase) + 0.35 * Math.cos(s * H.folds * 2.3 * TAU + H.phase * 2);
      return add(add(add(along2(s), [0, 0, -k * H.long]), mul(n, H.deep * k ** 0.7 + f * (0.25 + 1.35 * k))), add(mul(side, (s - 0.5) * H.spread * k), mul(H.wind, k * k * H.long * 0.5)));
    }));
  }
  // (it lies on what is under it, and from the highest of that it falls straight: it never tucks in beneath)
  if (H.on) {
    const push = rows.map((r, i) => r.map((p) => sub(H.on!(p, i / R), p)));
    for (let i = 1; i <= R; i++) for (let j = 0; j <= N; j++) { const a = mul(push[i - 1][j], 0.975), b = push[i][j]; if (len(a) > len(b)) push[i][j] = a; }
    for (let n = 0; n < 2; n++) for (let i = 1; i <= R; i++) { const r = push[i].map((q, j) => lerp3(q, mul(add(push[i][Math.max(0, j - 1)], push[i][Math.min(N, j + 1)]), 0.5), 0.5)); for (let j = 0; j <= N; j++) if (len(r[j]) > len(push[i][j])) push[i][j] = r[j]; }
    rows.forEach((r, i) => r.forEach((p, j) => { r[j] = add(p, push[i][j]); }));
  }
  for (const r of rows) for (let j = 0; j <= N; j++) r[j] = [r[j][0], r[j][1], Math.max(H.floor ?? 0.5, r[j][2])];
  const left = (x: number): number => { const y = clamp(x) * (H.hem.length - 1), i = Math.min(H.hem.length - 2, Math.floor(y)), t = y - i; return H.hem[i] + (H.hem[i + 1] - H.hem[i]) * (t < 0.28 ? 0 : t > 0.72 ? 1 : (t - 0.28) / 0.44); };
  const s = o.piece(H.m ?? C.Cloth, H.group, { inside: H.inside ?? C.Wine, insideDk: H.insideDk ?? 0.04, paint: (x, k) => {
    const e = left(x);
    if (k > e) return { gone: true };
    for (const [hx, hk, rx, rk] of H.holes ?? []) { const q = Math.hypot((x - hx) / rx, (k - hk) / rk) + 0.35 * (noise(x * 40, k * 40, 5) - 0.5); if (q < 0.8) return { gone: true }; if (q < 1.25 && k > hk) return { dk: 0.14 }; }
    return { dk: -0.05 * step(0.5, 1, k) };
  } });
  o.net(s, rows, (i, j) => [j / N, i / R]);
  return rows;
}

/** THE SWORD: one rib of the dragon, cut and ground along its outer curve; the knuckle it once turned on is the pommel; a silver collar, a grip wound with cord. */
export const RIB_SWORD = { long: 27, bow: 7.4 } as const;
function ribSword(o: Figure, h: V3, p: V3, e: V3): void {
  const t = cross(p, e), L = RIB_SWORD.long, G = 2.2;
  o.part = 'sword';
  /** Its middle line: straight from the hand, then more and more bent back from its edge. */
  const mid = (k: number): V3 => add(add(h, mul(p, G + L * k * (1 - 0.12 * k * k))), mul(e, 1.7 * Math.sin(k * 2.3) - RIB_SWORD.bow * k ** 2.2));
  const W = (k: number): number => (k < 0.64 ? 1.2 + 0.62 * step(0.02, 0.64, k) : 1.82 * (1 - ((k - 0.64) / 0.36) ** 1.7) + 0.03), TH = (k: number): number => 0.95 * (1 - 0.6 * k);
  const NICKS = [[0.36, 1.1], [0.6, 1.7]] as const;
  // (round it: 0 the edge, .3 where the grinding ends, .5 the back, and so round the other side)
  const SEC: readonly (readonly [number, number])[] = [[1, 0], [0.3, 0.7], [-0.5, 1], [-1, 0.45], [-1, -0.45], [-0.5, -1], [0.3, -0.7]];
  const s = o.piece(C.Dragon, 'blade', { bold: 1.15, dk: -0.12, paint: (u, v) => {
    const a = v < 0.5 ? v * 2 : 2 - v * 2, k = u / L;
    for (const [nk, d] of NICKS) if (a < 0.52 && Math.abs(u - nk * L - a * 1.4) < d * (1 - a * 1.6)) return { gone: true };
    if (a < 0.25) return { tone: k > 0.12 ? 6 : 5 };
    // (its back, where the rib was round, in the shade)
    return { dk: (a > 0.6 ? -0.2 : 0.04) - (k < 0.14 ? 0.1 : 0) };
  } });
  const N = 24, rows: V3[][] = [];
  for (let i = 0; i <= N; i++) { const k = i / N, c = mid(k), w = norm(sub(mid(Math.min(1, k + 0.02)), mid(Math.max(0, k - 0.02)))), en = norm(sub(e, mul(w, dot(e, w)))); rows.push([...SEC, SEC[0]].map(([a, b]) => add(add(c, mul(en, a * W(k))), mul(t, b * TH(k))))); }
  o.net(s, rows, (i, j) => [(i / N) * L, j / SEC.length], { flat: true });
  // (the collar, the grip and its cord, the knuckle)
  const col = o.piece(C.Silver, 'hilt', { dk: 0.02 });
  o.tube(col, [add(h, mul(p, 1.5)), add(h, mul(p, 2.4)), add(h, mul(p, 3.4))], [1.75, 2.1, 1.75], { flat: [t, 0.75] });
  const gr = o.piece(C.Cord, 'hilt', { paint: (u, v) => { const k = (((u * 0.6 + v) % 1) + 1) % 1; return { dk: k < 0.34 ? -0.22 : 0.05 }; } });
  o.tube(gr, [add(h, mul(p, 1.4)), add(h, mul(p, -3.4))], [1.0, 1.0]);
  const kn = o.piece(C.Dragon, 'pommel', { dk: 0.06 });
  o.lump(kn, add(add(h, mul(p, -4.5)), mul(e, 0.7)), [e, p, t], [1.35, 1.25, 1.2], { nu: 12, nv: 8 });
  const kn2 = o.piece(C.Dragon, 'pommel', { dk: -0.04 });
  o.lump(kn2, add(add(h, mul(p, -4.3)), mul(e, -1.0)), [e, p, t], [1.1, 1.1, 1.05], { nu: 12, nv: 8 });
}

/** A SWORD OF STEEL: `h` where the hand holds it, `p` the way to its point, `e` the way its (first) edge looks. Cold blue grey, its edge nearly white; a plain bar of a guard across it, a dark grip, a round pommel. */
export interface Sword { /** from the guard to the point */ long: number; /** half its breadth at the guard, and where it is broadest */ half: number; broad?: number; /** the grip, from guard to pommel */ grip: number; /** half the bar across */ guard: number; /** a shallow groove down its middle; nicks in its first edge: how far along (0 to 1), how deep */ groove?: boolean; nicks?: readonly (readonly [number, number])[] }
function steel(o: Figure, h: V3, p: V3, e: V3, B: Sword): void {
  const t = cross(p, e), G = 3.0, L = B.long, at0 = (u: number, w: number, k: number): V3 => add(add(h, mul(p, G + u)), add(mul(e, w), mul(t, k)));
  o.part = 'sword';
  const N = 20, rows: V3[][] = [], us: number[] = [];
  // (round it: 0 the edge, then the one flat, the other edge, the other flat)
  const SEC: readonly (readonly [number, number])[] = [[1, 0], [0.42, 0.9], [-0.42, 0.9], [-1, 0], [-0.42, -0.9], [0.42, -0.9]];
  for (let i = 0; i <= N; i++) {
    // (its edges run straight to the last fifth, then a clean point)
    const k = i / N, u = L * k, th = 0.95 * (1 - 0.45 * k), w = B.half * (1 - (B.groove ? 0.04 : 0.22) * k), cut = k > 0.8 ? (k - 0.8) / 0.2 : 0, a = w * (1 - cut ** (B.half < 1.7 ? 3.4 : B.groove ? 1.35 : 2.2));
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
/** TWO TORN STRIPS of her cloth from a cord that lies on his hip bones, one before and one behind, to below the knee; uneven, one corner of each longer. At his sides one sees hip bone and thigh. */
function tornStrips(o: Court, Pf: Fr, wind: V3, long: readonly [number, number], wide = 3.1): void {
  const P = (a: number, b: number, c: number): V3 => at(Pf, [a, b, c]), up: V3 = [0, 0, 1];
  o.part = 'cloth';
  const cord = o.piece(C.Cord, 'cord', { dk: 0.04 }), N = 20;
  o.tube(cord, Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * TAU; return P(Math.cos(a) * 3.5 - 0.3, Math.sin(a) * 5.7, 2.4 + 0.7 * Math.sin(a) ** 2); }), Array(N + 1).fill(0.62), { n: 6, caps: false });
  for (const f of [1, -1]) {
    const L = f > 0 ? long[0] : long[1], out = norm([Pf.x[0] * f, Pf.x[1] * f, 0]), across = cross(out, up), mid = P(f * 3.6 - 0.3, f > 0 ? 1.0 : 1.6, 2.6), R = 16, U = 13, rows: V3[][] = [];
    for (let i = 0; i <= R; i++) {
      const k = i / R;
      rows.push(Array.from({ length: U }, (_, j) => { const u = (j / (U - 1)) * 2 - 1, w = wide * (1 - 0.1 * k); return add(add(add(mid, mul(across, u * w + 0.5 * Math.sin(k * 3) * k)), mul(out, 0.4 + 1.5 * k + 0.6 * k * Math.cos(u * 3.4 + f))), add([0, 0, -k * L], mul(wind, k * k * L * 0.5))); }));
    }
    // (torn: from one corner up to the other, and small tears in it)
    const end = (u: number): number => 0.79 + 0.19 * u * f - 0.07 * Math.abs(Math.sin(u * 4.3 + f)) - (Math.abs(u + 0.25 * f) < 0.12 ? 0.12 : 0);
    const s = o.piece(C.Robe, `strip${f}`, { inside: C.Wine, insideDk: -0.04, paint: (j, i) => (i / R > end((j / (U - 1)) * 2 - 1) ? { gone: true } : { dk: i < 1 ? -0.1 : 0 }) });
    o.net(s, rows, (i, j) => [j, i]);
  }
}
/** THE BARBUTE: one piece of old dark steel, drawn down over the cheeks to the jaw; a low ridge from brow to nape is all that is on it. Its opening is a T: in the dark of it the two lights, and in the slit below them his teeth.
 * A dent over his left brow, two nicks in the edge. */
function barbute(o: Court, S: Fr, J: Fr, glow: number): void {
  const P = (a: number, b: number, c: number): V3 => at(S, [a, b, c]), N = 90;
  // (what is in it: the dark, the lights, two rows of teeth, the chin under it)
  o.part = 'skull';
  const dark = o.piece(C.Void, 'skull', {});
  o.lump(dark, P(1.0, 0, 1.6), f3(S), [6.0, 5.2, 7.6], { nu: 24, nv: 14 });
  // (the far one a little nearer to the middle, so that from either side one sees both in the opening)
  const V = SIDES[o.view], far = (y: number): boolean => y * (S.y[0] * V.f[1] + S.y[1] * V.l[1]) < -0.2;
  if (glow > 0.05) for (const y of [1, -1]) {
    const n = norm(add(S.x, mul(S.y, y * 0.45))), p = far(y) ? P(7.0, y * 1.75, 4.7) : P(6.5, y * 2.8, 4.7);
    o.mark(dark, p, C.Light, glow > 0.5 ? 3 : 1, { n, w: 2, h: 1, eye: 3, through: 2.6, on: C.Void });
    if (glow > 0.5) o.mark(dark, add(p, mul(S.y, -y * 0.45)), C.Light, 5, { n, through: 2.8, on: C.Void });
  }
  for (const [z, x, tone, shift] of [[0.0, 6.9, 6, 0], [-0.95, 6.9, 5, 0], [-2.9, 6.7, 5, 1]] as const) teeth(o, dark, o.view, (k) => P(x - 0.7 * (2 * k - 1) ** 2, (2 * k - 1) * 2.7, z), () => S.x, tone, shift, C.Void);
  o.part = 'jaw';
  const chin = o.piece(C.Bone, 'jaw', { dk: 0.06 });
  o.tube(chin, [at(J, [1.6, 3.0, -4.9]), at(J, [3.8, 1.7, -5.5]), at(J, [4.6, 0, -5.7]), at(J, [3.8, -1.7, -5.5]), at(J, [1.6, -3.0, -4.9])], [1.1, 1.35, 1.45, 1.35, 1.1]);
  // (from the jaw up: how high; how far ahead and behind; half its breadth)
  const RB: readonly (readonly [z: number, front: number, back: number, half: number])[] = [[-6.2, 7.2, -4.6, 5.3], [-4.2, 7.5, -4.7, 5.6], [-2.0, 7.7, -4.9, 5.8], [0.4, 7.8, -5.2, 5.95], [2.8, 7.75, -5.5, 6.05], [5.2, 7.5, -5.7, 6.0], [6.8, 7.2, -5.65, 5.8], [8.0, 6.5, -5.35, 5.35], [8.95, 5.5, -4.8, 4.7], [9.7, 4.3, -4.0, 3.75], [10.2, 3.0, -2.9, 2.65], [10.5, 1.5, -1.7, 1.4], [10.6, 0.0, -0.3, 0.05]];
  const point = (deg: number, i: number): V3 => {
    const q = clamp(Math.floor(i), 0, RB.length - 2), t = i - q, m = RB[q].map((v, j) => v + (RB[q + 1][j] - v) * t), a = deg * D, c = Math.cos(a), y = Math.sin(a) * m[3];
    // (the ridge: a crease along the middle, on the crown upward, before and behind outward; the dent)
    const crease = 1.1 * Math.max(0, 1 - Math.abs(y) / 2.0), w = step(7.2, 9.8, m[0]), dent = 1.2 * Math.max(0, 1 - Math.hypot((deg - 46) / 20, (m[0] - 8.5) / 1.6)) ** 1.4;
    return P((c > 0 ? c ** 0.9 * m[1] : Math.abs(c) ** 0.9 * m[2]) * (1 - dent / 8) + Math.sign(c) * crease * (1 - w), y * (1 - dent / 7), m[0] + crease * w - dent * 0.35);
  };
  const zOf = (i: number): number => { const q = clamp(Math.floor(i), 0, RB.length - 2); return RB[q][0] + (RB[q + 1][0] - RB[q][0]) * (i - q); };
  const open = (deg: number, z: number): boolean => {
    const A = Math.abs(deg);
    // (its lower edge: a point beside the slit, up over the hinge of the jaw, down a little over the nape)
    if (z < (A < 30 ? -5.9 : A < 100 ? -5.9 + 5.9 * ((A - 30) / 70) ** 0.8 : -0.6 * ((A - 100) / 80))) return true;
    // (the T, its ends rounded; a nick in the left cheek's edge, another over the right eye)
    const nick = Math.max(0, 1 - Math.abs(z + 1.6) / 1.0) * (deg > 0 ? 8 : 0), nick2 = Math.max(0, 1 - Math.abs(deg + 28) / 7) * 1.1;
    if (z > 2.9 && z < 6.6 + nick2 && A < 58 - 10 * Math.max(0, Math.abs(z - 4.75) - 0.9)) return true;
    return z <= 3.4 && A < 19 + nick;
  };
  // (a round thing of his head: the painter takes nubs off it)
  o.part = 'skull';
  const s = o.piece(C.Plate, 'helm', { inside: C.Plate, insideDk: -0.3, bold: 1.1, paint: (deg, i, back) => { const z = zOf(i); return open(deg, z) ? { gone: true } : !back && Math.abs(deg) < 70 && (open(deg - Math.sign(deg) * 6, z) || open(deg, z - 0.9)) ? { dk: 0.15 } : null; } });
  o.net(s, RB.map((_, i) => Array.from({ length: N + 1 }, (_2, j) => point(-180 + (360 * j) / N, i))), (i, j) => [-180 + (360 * j) / N, i], { closed: true });
}
/** THE BREASTPLATE: old dark steel over his ribs, a back plate behind, held by two straps across his shoulders. It ends at the lowest rib: under it the bare backbone and the hip bones. A hole punched through it, its lip bent out: two ribs in it.
 * Rust in the lower corner. */
function breastplate(o: Court, Ch: Fr): void {
  const N = 64, R = 34, K = (a: number, b: number, c: number): V3 => at(Ch, [a, b, c]);
  const FRONT: readonly (readonly [z: number, deep: number, half: number])[] = [[-0.8, 7.6, 9.2], [0.3, 7.2, 8.8], [1.0, 6.2, 7.8], [3.0, 6.7, 8.8], [6.2, 7.5, 10.4], [9.2, 7.6, 11.6], [11.6, 6.8, 11.8], [13.2, 5.6, 11.3], [14.4, 4.5, 10.2]], BACK: typeof FRONT = [[-0.8, 7.0, 9.2], [0.3, 6.7, 8.8], [1.0, 5.9, 7.9], [3.0, 6.5, 8.9], [6.2, 7.5, 10.5], [9.2, 8.0, 11.7], [11.6, 7.6, 11.9], [13.2, 6.5, 11.3], [14.4, 5.4, 10.2]];
  const row = (T: typeof FRONT, z: number): [number, number] => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < z) i++; const k = clamp((z - T[i][0]) / (T[i + 1][0] - T[i][0])); return [T[i][1] + (T[i + 1][1] - T[i][1]) * k, T[i][2] + (T[i + 1][2] - T[i][2]) * k]; };
  const HA = 40, HZ = 8.9, hole = (a: number, z: number): [d: number, g: number] => { const dx = (a - HA) * D * 8.2, dz = z - HZ, g = Math.atan2(dz, dx); return [Math.hypot(dx, dz) - (2.9 + 0.6 * Math.cos(3 * g + 1.1) + 0.35 * Math.cos(5 * g)), g]; };
  o.part = 'cage';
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
        if (!back && (deg - 50) / 30 + (4.8 - z) / 3.6 + 1.1 * (noise(deg * 0.16, z * 0.9, 17) - 0.5) > 0.95) return { m: C.Rust };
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
/** THE LONG COURT COAT of her own cloth, lined with wine: over both shoulders, no sleeves; open before him from the throat down; close at the waist, wide at the hem, split behind; down to the calves, its hem in long torn points;
 * a low collar close round the neck. */
function courtCoat(o: Court, F: Places, wide: number, long: number, wind: V3): void {
  const Ch = F.chest, down: V3 = [0, 0, -1];
  // (from the waist up: how high on his chest; how far before and behind; half its breadth; where its front edge is, degrees round from straight ahead)
  const UP: readonly (readonly [z: number, front: number, back: number, half: number, edge: number])[] = [[-2.0, 6.0, 6.0, 8.2, 56], [2.0, 6.3, 6.5, 9.2, 53], [6.0, 6.7, 7.0, 10.4, 50], [9.2, 6.8, 7.1, 11.6, 47], [11.4, 6.6, 7.0, wide + 1.7, 44], [13.0, 6.1, 6.8, wide + 2.1, 41], [14.3, 5.4, 6.1, wide + 0.6, 38], [15.1, 4.5, 5.2, wide * 0.68, 34], [15.6, 3.6, 4.3, 5.0, 30]];
  const LOW2 = 16, U = 30, waist = UP[0];
  o.part = 'coat';
  for (const y of [1, -1]) {
    const rows: V3[][] = [], ks: number[] = [];
    // (u: 0 at its front edge, 1 at the split behind)
    const place = (u: number, edge: number, split: number): number => (edge + (180 - split - edge) * u) * D;
    const wa = (a: number): V3 => { const c = Math.cos(a); return at(Ch, [c > 0 ? c * waist[1] : -(Math.abs(c) ** 0.72) * waist[2], y * Math.sin(a) * waist[3], waist[0]]); };
    for (let i = LOW2; i >= 1; i--) {
      const k = i / LOW2; ks.push(k);
      rows.push(Array.from({ length: U + 1 }, (_, j) => { const u = y > 0 ? j / U : 1 - j / U, a = place(u, 56 + 9 * k, 2 + 15 * k), out = norm([Ch.x[0] * Math.cos(a) + Ch.y[0] * y * Math.sin(a), Ch.x[1] * Math.cos(a) + Ch.y[1] * y * Math.sin(a), 0]), fold = (0.15 + 1.25 * k) * Math.cos(u * 21 + (y > 0 ? 0.6 : 2.1)); return add(add(wa(a), mul(out, 0.16 * long * k ** 1.15 + fold)), add(mul(down, k * long), mul(wind, k * k * long * 0.45))); }));
    }
    for (const [z, fr, bk, hf, edge] of UP) { ks.push(0); rows.push(Array.from({ length: U + 1 }, (_, j) => { const u = y > 0 ? j / U : 1 - j / U, a = place(u, edge, z < 4 ? 1 : 0), c = Math.cos(a); return at(Ch, [c > 0 ? c * fr : -(Math.abs(c) ** 0.72) * bk, y * Math.sin(a) * hf, z]); })); }
    // (the points of its hem: three and a half a side, each of its own length; the first begins at the front edge)
    const end = (u: number): number => { const q = u * 3.5 + 0.5, n = Math.floor(q), t = q - n; return 0.6 + (0.26 + 0.14 * hash(n, y + 3)) * Math.min(1, 1.7 * (1 - Math.abs(2 * t - 1))); };
    const s = o.piece(C.Robe, `coat${y}`, { inside: C.Wine, insideDk: -0.46, paint: (j, i, back) => {
      const u = y > 0 ? j / U : 1 - j / U, q = clamp(Math.floor(i), 0, ks.length - 2), k = ks[q] + (ks[q + 1] - ks[q]) * (i - q);
      if (k > end(u)) return { gone: true };
      // (its front edge turned back: a narrow band of the lining all the way down, below the waist as dark as within, so that nothing red stands beside his legs)
      return !back && u < 0.06 ? { m: C.Wine, tone: k > 0.02 ? 1 : 2 } : null;
    } });
    o.net(s, rows, (i, j) => [j, i]);
  }
  // THE COLLAR: low, close round his neck, open before; no higher than the corner of his jaw
  const N = 34, HT = [0, 0.34, 0.67, 1], cr: V3[][] = HT.map((h) => Array.from({ length: N + 1 }, (_, j) => { const g = 44 + (272 * j) / N, a = g * D, tall = 2.7 + 0.5 * Math.max(0, -Math.cos(a)); return at(Ch, [Math.cos(a) * (3.9 + 0.7 * h) - 0.5 - 0.5 * h, Math.sin(a) * (4.9 + 0.6 * h), 14.6 + tall * h]); }));
  const c = o.piece(C.Robe, 'collar2', { dk: 0.05, inside: C.Wine, insideDk: -0.34, paint: (_, i) => (i > 2.5 ? { dk: 0.1 } : null) });
  o.net(c, cr, (i, j) => [j, i]);
}
/** A STRIP of torn cloth, from `top` down: `w` across, `long`; hangs, blows with the wind, its end torn to a point or two; black without, wine within. */
function strip(o: Figure, group: string, top: V3, across: V3, out: V3, w: number, long: number, seed: number, wind: V3, on?: (p: V3) => V3, m: number = C.Cloth, inside: number = C.Wine): void {
  const R = 9, U = [-1, -0.5, 0, 0.5, 1], rows: V3[][] = [];
  for (let i = 0; i <= R; i++) {
    const k = i / R, sway = Math.sin(k * 3.4 + seed * 1.7) * 1.1 * k, wide = w * (0.8 + 0.28 * Math.sin(k * 2.4 + seed)) * (1 - 0.28 * k * k);
    rows.push(U.map((u) => { const p = add(add(add(top, mul(across, u * wide + sway)), mul(out, 0.5 + 1.9 * k * (1 + 0.5 * hash(seed, 1)) + 0.7 * (1 - u * u) + 0.5 * Math.sin(k * 5 + u * 1.5 + seed))), add([0, 0, -k * long], mul(wind, k * k * long * 0.5))), q = on ? on(p) : p; return [q[0], q[1], Math.max(0.6, q[2])] as V3; }));
  }
  const end = (u: number): number => 1 - 0.34 * Math.abs(Math.sin(u * 2.6 + seed * 2.1)) - 0.1 * hash(seed, Math.floor(u * 2 + 5));
  const s = o.piece(m, group, { inside, insideDk: 0.06, paint: (u, k) => (k > end(u) ? { gone: true } : k > end(u) - 0.1 && m === C.Cloth && inside === C.Wine ? { m: C.Wine, dk: -0.16 } : { dk: (k > end(u) - 0.08 ? 0.12 : 0) + (Math.abs(u - 0.3) < 0.18 ? 0.06 : 0) - (k < 0.12 ? 0.1 : 0) }) });
  o.net(s, rows, (i, j) => [U[j], i / R]);
}
/** A TALON OF THE DRAGON: black horn, ringed where it grew, paler to its point, a groove along it; out of the fist at `h` the way `p`, bending toward `b`. */
function talon(o: Figure, h: V3, p: V3, b: V3, long: number, r: number, side: 'L' | 'R'): void {
  const bw = norm(sub(b, mul(p, dot(b, p)))), at0 = (k: number): V3 => add(add(h, mul(p, -2.4 + (long + 2.4) * k * (1 - 0.13 * k * k))), mul(bw, long * 0.42 * k ** 2.1 - 0.5));
  o.part = `hand${side}`;
  const s = o.piece(C.Horn, `talon${side}`, { bold: 1.15, paint: (u, v) => {
    const k = clamp(u / long), ring = Math.abs(((u + 0.3) % 1.9) - 0.95) < 0.3 && k < 0.42;
    return { dk: -0.1 + 0.52 * k ** 1.6 + (ring ? -0.16 : 0) + (v > 0.55 && v < 0.68 && k < 0.8 ? -0.14 : 0) };
  } });
  const N = 12;
  o.tube(s, Array.from({ length: N + 1 }, (_, i) => at0(i / N)), Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return r * (k < 0.16 ? 0.78 + 1.4 * k : 1 - ((k - 0.16) / 0.84) ** 1.35) + 0.12; }), { n: 9, flat: [cross(p, bw), 0.72] });
}
/** CORD wound round something, `n` turns of it from `a` to `b`, its loose end hanging. */
function binding(o: Figure, group: string, a: V3, b: V3, r: number, m: number = C.Wine, tail = 0, dk = 0): void {
  const s = o.piece(m, group, { dk, paint: (u, v) => { const k = (((u * 0.72 + v) % 1) + 1) % 1; return { dk: k < 0.36 ? -0.24 : 0.08 }; } });
  o.tube(s, [a, lerp3(a, b, 0.5), b], [r, r * 1.06, r], { n: 9 });
  if (tail > 0) { const t = o.piece(m, group, { bold: 1.4, dk: 0.04 }); o.tube(t, [a, add(a, [0.4, 0.3, -tail * 0.6]), add(a, [0.2, -0.2, -tail])], [0.5, 0.45, 0.35], { n: 5 }); }
}
/** THE IRON COLLAR: a flat band round his neck, riveted, rubbed bright below. */
function ironCollar(o: Figure, C0: Fr, z: number, r = 3.5): void {
  o.part = 'cage';
  const N = 24, W = [-1.6, -1.2, 1.2, 1.6], s = o.piece(C.Iron, 'neckring', { dk: 0.17, paint: (a, v) => (v < 0.3 ? { dk: 0.16 } : noise(a * 0.09, v * 2, 3) > 0.7 ? { dk: -0.16 } : null) }), P = (a: number, h: number, f: number): V3 => at(C0, [0.4 + Math.cos(a * D) * r * f, Math.sin(a * D) * r * 1.12 * f, z + h - (0.6 + 0.24 * r) * Math.cos(a * D)]);
  o.net(s, W.map((h, i) => Array.from({ length: N + 1 }, (_, j) => P((360 * j) / N - 180, h, i === 1 || i === 2 ? 1.08 : 0.96))), (i, j) => [(360 * j) / N - 180, i / 3], { closed: true });
  for (const a of [-120, -60, 0, 60, 120, 180]) o.mark(s, P(a, 0, 1.1), C.Iron, 6, { n: norm(add(mul(C0.x, Math.cos(a * D)), mul(C0.y, Math.sin(a * D)))) });
}
/** THE HOOD, fallen back off the crown: its rim lies behind the ears and over the back of the skull, its point hangs on his shoulders; the wine of its lining stands round the bone. */
function hood(o: Figure, S: Fr, back: number, wind: V3, R = 7.5): void {
  const Q = turned(S, [-1.6, 0, 3.4], -back, 0, 0), cols = 22, n = 9, rows: V3[][] = [];
  o.part = 'hood';
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = 4.6 - k * 15.4, r = k < 0.14 ? R - 0.4 + k * 3 : k < 0.62 ? R : R * Math.max(0, 1 - ((k - 0.62) / 0.38) ** 1.5) + 0.3, drop = Math.max(0, k - 0.45) * 11;
    rows.push(Array.from({ length: cols + 1 }, (_, j) => {
      const a = (j / cols - 0.5) * Math.PI * 1.62, crease = 0.45 * Math.cos(j * 1.35 + i * 0.5) * k;
      return add(at(Q, [x - Math.abs(Math.sin(a)) ** 3 * 1.8 * (1 - k), Math.sin(a) * (r + crease), 4.6 + Math.cos(a) * (r + crease) * 1.04 - drop]), mul(wind, k * k * 5));
    }));
  }
  const s = o.piece(C.Cloth, 'hood', { inside: C.Wine, insideDk: 0.02, dk: 0.04, paint: (u, k) => ({ dk: (k < 0.07 ? 0.14 : 0) + (noise(u * 9, k * 5, 23) > 0.72 ? 0.06 : 0) }) });
  o.net(s, rows, (i, j) => [j / cols, i / n]);
  // (the roll of its rim)
  const rim = o.piece(C.Cloth, 'hood', { dk: 0.12 });
  o.tube(rim, rows[0].filter((_, j) => j % 2 === 0), Array(cols / 2 + 1).fill(0.72), { n: 6 });
}
/** A MANTLE over both shoulders, open before, torn at its hem; `long` before and behind. */
function mantle(o: Figure, Ch: Fr, F: Places, long: readonly [number, number], wind: V3, seed: number, open = 38, m: number = C.Cloth, inside: number = C.Wine, reach2 = 1): void {
  const N = 40, R = 9, rows: V3[][] = [], lie = lyingOn(F, 0.3);
  for (let i = 0; i <= R; i++) {
    const k = i / R;
    rows.push(Array.from({ length: N + 1 }, (_, j) => {
      const a = -(open + ((360 - 2 * open) * j) / N) * D, bk = (1 - Math.cos(a)) / 2, L = long[0] + (long[1] - long[0]) * bk ** 1.3, r = 3.6 + 7.0 * Math.min(1, k * 2.1) ** 0.62 * reach2, fold = (0.15 + 0.9 * k) * Math.cos(j * 0.92 + seed);
      const p = at(Ch, [Math.cos(a) * (r * 0.74 + fold) - 0.9 - bk * k * 1.2, Math.sin(a) * (r * 1.12 + fold), 15.6 - 2.0 * Math.min(1, k * 1.7) ** 2.2]), q = add(add(p, [0, 0, -k * k * L]), mul(wind, k * k * L * 0.4));
      return bk > 0.5 ? lie(q) : q;
    }));
  }
  o.part = 'cape';
  const s = o.piece(m, 'mantle', { inside, insideDk: 0.04, paint: (x, k) => { const e = 1 - 0.36 * Math.abs(Math.sin(x * 31 + seed)) * hash(Math.floor(x * 17), seed) - 0.05; return k > e ? { gone: true } : { dk: (k > e - 0.09 ? 0.12 : 0) + (noise(x * 15, k * 4, seed) > 0.72 ? 0.05 : 0) }; } });
  o.net(s, rows, (i, j) => [j / N, i / R]);
}
/** A SPEAR'S HAFT, from the floor up: dark old wood with its grain and a crook in it, a foot of silver, rings of it where it was mended. */
function haft(o: Figure, a: V3, b: V3, r: number, group = 'haft'): void {
  const L = len(sub(b, a)), t = norm(sub(b, a)), x = norm(cross(t, [0.3, 0.9, 0.1])), N = 14;
  o.part = 'sword';
  const s = o.piece(C.Wood, group, { bold: 1.15, paint: (u, v) => ({ dk: noise(u * 0.3, v * 5, 13) > 0.6 ? -0.14 : 0.03 }) });
  o.tube(s, Array.from({ length: N + 1 }, (_, i) => add(lerp3(a, b, i / N), mul(x, 0.45 * Math.sin((i / N) * 7)))), Array.from({ length: N + 1 }, (_, i) => r * (1 + 0.07 * Math.sin(i * 2.1))), { n: 8 });
  const f = o.piece(C.Silver, group, {});
  o.tube(f, [add(a, mul(t, 0.1)), add(a, mul(t, 1.4)), add(a, mul(t, 3.2))], [r * 0.75, r * 1.45, r * 1.2], { n: 9 });
  for (const k of [0.46, 0.93]) { const g = o.piece(C.Silver, group, { dk: 0.02 }); o.tube(g, [add(a, mul(t, L * k - 0.7)), add(a, mul(t, L * k + 0.7))], [r * 1.38, r * 1.38], { n: 9 }); }
}
/** THE FANG: one of the dragon's, broad at the root where the haft goes in, crooked as an eye tooth is, stained below and white to its point. */
function fang(o: Figure, h: V3, p: V3, b: V3, long: number, r: number): void {
  o.part = 'sword';
  const N = 12, bw = norm(sub(b, mul(p, dot(b, p)))), s = o.piece(C.Bone, 'fang', { bold: 1.15, dk: 0.08, paint: (u, v) => { const k = clamp(u / long); return { dk: (k < 0.12 ? -0.24 : k < 0.26 ? -0.1 : 0.04 + 0.16 * k) + (v > 0.48 && v < 0.6 && k < 0.7 ? -0.2 : 0) }; } });
  o.tube(s, Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return add(add(h, mul(p, long * k * (1 - 0.14 * k * k))), mul(bw, long * (0.52 * k ** 2.2 - 0.3 * k))); }), Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return r * (k < 0.14 ? 0.86 + 1.0 * k : 1 - ((k - 0.14) / 0.86) ** 1.45) + 0.08; }), { n: 10, flat: [cross(p, bw), 0.78] });
}
/** THE SHIELD: one great scale of the dragon, round, domed, the rings it grew by round a boss of its own, nicked; a rim of old silver riveted on. `n`: the way it looks, `u`: its top. */
function scaleShield(o: Figure, c: V3, n: V3, u0: V3, R: number): void {
  const u = norm(sub(u0, mul(n, dot(u0, n)))), l = cross(u, n), K = [0, 0.12, 0.26, 0.42, 0.58, 0.74, 0.88, 1], N = 32;
  o.part = 'shield';
  const on = (a: number, k: number, lift = 0): V3 => add(add(c, mul(n, 2.7 * (1 - k * k) + lift)), add(mul(u, Math.cos(a) * k * R), mul(l, Math.sin(a) * k * R)));
  const s = o.piece(C.Scale, 'shield', { inside: C.Cord, insideDk: -0.1, dk: 0.06, paint: (a, k) => {
    // (it grew from a place above its middle, ring round ring; a keel runs down from there; an old cut across it, pale)
    const x = Math.sin(a) * k, y = Math.cos(a) * k, q = Math.hypot(x * 1.1, (y - 0.3) * (y > 0.3 ? 1.5 : 0.92)), cut = y + 0.02 + x * 0.55;
    if (Math.abs(cut) < 0.05 && x > -0.62 && x < 0.12) return { dk: 0.36 };
    if (cut < -0.04 && cut > -0.14 && x > -0.62 && x < 0.12) return { dk: -0.3 };
    if (q < 0.17) return { dk: 0.2 };
    if (Math.abs(q - 0.42) < 0.06 || Math.abs(q - 0.74) < 0.055 || Math.abs(q - 1.04) < 0.05) return { dk: -0.24 };
    return { dk: (Math.abs(x) < 0.07 && y < 0.3 ? 0.16 : 0) + (q > 0.74 ? -0.05 : q > 0.42 ? 0.0 : 0.06) };
  } });
  o.net(s, K.map((k) => Array.from({ length: N + 1 }, (_, j) => on((j / N) * TAU, k * 0.94))), (i, j) => [(j / N) * TAU, K[i]], { closed: true });
  const rim = o.piece(C.Silver, 'shieldrim', { dk: 0.0, paint: (v) => (noise(v * 0.4 + 2, 1, 8) > 0.72 ? { dk: -0.2 } : null) });
  o.tube(rim, Array.from({ length: N + 1 }, (_, j) => on((j / N) * TAU, 1, 0.25)), Array(N + 1).fill(0.95), { n: 7, caps: false });
  for (let i = 0; i < 6; i++) o.mark(rim, on(((i + 0.35) / 6) * TAU, 1, 1.1), C.Silver, 6, { n });
}

/** OLD SILVER: tarnished in its hollows and in blooms, rubbed bright on its ridges. */
const tarnish = (x: number, y: number, seed: number): number => (noise(x * 0.6 + seed, y * 0.6, 11) > 0.76 ? -0.14 : 0);
/** HALF A BREASTPLATE, on his left side only: fluted, a ridge down it, its cut edge turned and riveted, riding on the ribs; two straps from it round the bare side. */
function halfPlate(o: Figure, Ch: Fr): void {
  o.part = 'cage';
  const Z = [[-0.4, 5.0, 7.4], [0.6, 5.0, 6.9], [2.6, 5.4, 7.0], [5.4, 5.9, 7.5], [8.4, 6.0, 7.9], [11.0, 5.4, 7.7], [12.8, 4.2, 6.6], [13.7, 3.3, 5.0]] as const, N = 22, A0 = 14, A1 = 176;
  const P = (a: number, i: number, lift = 0): V3 => { const [z, d, h] = Z[i], keel = 0.9 * Math.max(0, 1 - Math.abs(a - 46) / 26); return at(Ch, [Math.cos(a * D) * (d + keel + lift), Math.sin(a * D) * (h + keel * 0.6 + lift), z - 0.9 * Math.max(0, Math.cos(a * D))]); };
  const s = o.piece(C.Silver, 'plate', { inside: C.Iron, insideDk: -0.2, paint: (a, z) => {
    if (a < 21) return { dk: 0.2 };
    if (a < 26) return { dk: -0.24 };
    if (z < 0.5) return { dk: 0.14 };
    if (Math.abs(z - 2.0 - 0.012 * (a - 60)) < 0.34) return { dk: -0.26 };
    // (its flutes fan up from the waist)
    const f = Math.abs((((a - 46) / (15 + z * 0.5)) % 1 + 1) % 1 - 0.5);
    return { dk: (z > 2.6 && z < 10.6 && f > 0.44 ? -0.18 : 0) + (Math.abs(a - 46) < 5 ? 0.14 : 0) + tarnish(a * 0.05, z * 0.35, 2) };
  } });
  o.net(s, Z.map((_, i) => Array.from({ length: N + 1 }, (_2, j) => P(A0 + ((A1 - A0) * j) / N, i))), (i, j) => [A0 + ((A1 - A0) * j) / N, Z[i][0]], {});
  for (const i of [2, 3, 4, 5]) o.mark(s, P(18, i, 0.3), C.Silver, 6, { n: Ch.x });
  // (a thin strap over the bare shoulder holds it, another low behind)
  const st = o.piece(C.Cord, 'strap', { dk: 0.04 });
  o.tube(st, [at(Ch, [4.4, 1.6, 12.2]), at(Ch, [3.6, -2.2, 14.0]), at(Ch, [0.6, -4.6, 14.9]), at(Ch, [-3.0, -3.6, 13.8]), at(Ch, [-4.6, 0.4, 11.4])], [0.62, 0.62, 0.62, 0.62, 0.62], { n: 6 });
}
/** A SHOULDER OF OLD SILVER: a high cap, a flange that stands up beside the neck, two lames under it. */
function silverShoulder(o: Figure, F: Places, side: 'L' | 'R', k = 1): void {
  const y = side === 'L' ? 1 : -1, A = F[`arm${side}`], Ch = F.chest, down = norm(add(mul(A.z, 0.45), [0, 0, -0.7])), out = norm(sub(mul(Ch.y, y), mul(down, dot(mul(Ch.y, y), down)))), fr = norm(cross(out, down)), fwd = dot(fr, Ch.x) > 0 ? fr : mul(fr, -1), c = add(add(A.o, mul(out, 0.4 * k)), mul(down, 0.5 * k));
  o.part = `plate${side}`;
  const on = (R: number, t0: number, t1: number, wide: number) => (u: number, v: number, lift: number): V3 => {
    const g = u * y * wide * D, t = (t0 + (t1 - t0) * v) * D, n0 = add(mul(out, Math.cos(g)), mul(fwd, Math.sin(g) * y)), r = R + lift, over = Math.max(0, t - Math.PI / 2);
    return t < Math.PI / 2 ? add(c, add(mul(n0, r * Math.sin(t)), mul(down, -r * 0.94 * Math.cos(t)))) : add(c, add(mul(n0, r * (1 + 0.1 * over)), mul(down, r * over)));
  };
  scute(o, `plate${side}a`, on(3.9 * k, 88, 158, 80), -0.04, 0.5, 0.1, C.Silver);
  scute(o, `plate${side}b`, on(4.3 * k, 58, 122, 94), 0.0, 0.5, 0.1, C.Silver);
  scute(o, `plate${side}c`, on(4.7 * k, 2, 88, 112), 0.05, 0.9, 0.12, C.Silver);
  // (the flange beside his neck)
  const fl = o.piece(C.Silver, `plate${side}f`, { inside: C.Silver, insideDk: -0.16, paint: (u, v) => (v > 0.74 ? { dk: 0.2 } : { dk: tarnish(u, v * 2, 5) }) }), U = [-1, -0.6, -0.2, 0.2, 0.6, 1];
  o.net(fl, [0, 0.5, 1].map((v) => U.map((u) => add(c, add(add(mul(fwd, u * 3.9 * k), mul(down, (-4.0 - v * 3.0 * (1 - 0.55 * u * u)) * k)), mul(out, (-2.0 - v * 0.9 - 0.6 * u * u) * k))))), (i, j) => [U[j], i / 2], {});
}
/** SILVER ON A LIMB from `a` to `b`: a tube of plate with a turned rim at each end and an engraved line; `half`: only before it, a greave. */
function limbPlate(o: Figure, group: string, a: V3, b: V3, r0: number, r1: number, face: V3, half = false): void {
  const t = norm(sub(b, a)), f = norm(sub(face, mul(t, dot(face, t)))), l = cross(t, f), N = 14, K = [0, 0.07, 0.14, 0.5, 0.88, 0.95, 1], L = len(sub(b, a)), span = half ? 118 : 180;
  const s = o.piece(C.Silver, group, { inside: C.Iron, insideDk: -0.24, paint: (g, k) => (k < 0.1 || k > 0.92 ? { dk: 0.14 } : Math.abs(k - 0.17) < 0.03 || Math.abs(k - 0.85) < 0.03 ? { dk: -0.24 } : Math.abs(g) < 9 ? { dk: 0.16 } : { dk: tarnish(g * 0.02, k * 2.4, r0) }) });
  o.net(s, K.map((k) => Array.from({ length: N + 1 }, (_, j) => { const g = (-span + (2 * span * j) / N) * D, r = r0 + (r1 - r0) * k + (k < 0.1 || k > 0.92 ? 0.22 : 0) + (half ? 0.35 : 0.2) * Math.max(0, 1 - Math.abs(g) * 1.6); return add(add(a, mul(t, k * L)), add(mul(f, Math.cos(g) * r), mul(l, Math.sin(g) * r))); })), (i, j) => [-span + (2 * span * j) / N, K[i]], {});
}
/** A cop of silver over an elbow or a knee: a low shell with a ridge down it, and a fan of plate that stands out on its outer side (`out`). */
function cop(o: Figure, group: string, c: V3, f: V3, up: V3, r: number, out?: V3): void {
  const F = norm(f), l = norm(cross(up, F)), u = cross(F, l), s = o.piece(C.Silver, group, { dk: 0.02, paint: (a, v) => (v < 0.26 ? { dk: 0.16 } : v < 0.42 ? { dk: -0.22 } : Math.abs(((a * 2) % 1) - 0.5) > 0.42 ? { dk: 0.14 } : null) });
  o.lump(s, c, [u, l, F], [r * 1.12, r * 0.95, r * 0.8], { from: 0.03, nu: 16, nv: 7 });
  if (!out) return;
  const w = norm(sub(out, mul(F, dot(out, F) * 0.7))), g = o.piece(C.Silver, group, { dk: -0.02, inside: C.Silver, insideDk: -0.1, paint: (_, v) => (v > 0.72 ? { dk: 0.2 } : null) }), A = [-68, -34, 0, 34, 68];
  o.net(g, [0, 0.5, 1].map((k) => A.map((q) => add(add(c, mul(F, 0.2 - 0.5 * k)), add(mul(w, Math.cos(q * D) * r * (0.5 + 1.15 * k)), mul(u, Math.sin(q * D) * r * (0.5 + 0.95 * k)))))), (i, j) => [A[j], i / 2], {});
}
/** TWO LAMES over the front and the outside of a thigh, each drawn down to a point. */
function thighPlates(o: Figure, group: string, a: V3, b: V3, face: V3, r: number): void {
  const t = norm(sub(b, a)), f = norm(sub(face, mul(t, dot(face, t)))), l = cross(t, f), L = len(sub(b, a));
  for (const [z0, z1, R, dk] of [[0.36, 1.0, r, -0.03], [0, 0.6, r * 1.14, 0.05]] as const) scute(o, group, (u, v, lift) => { const g = u * 96 * D, q = R + 0.5 * v + lift * 0.4; return add(add(a, mul(t, L * (z0 + (z1 - z0) * v))), add(mul(f, Math.cos(g) * q), mul(l, Math.sin(g) * q))); }, dk, 1.0, 0.34, C.Silver);
}
/** THE CLOSED HELM of her court: a beaked visor with one slit falling to the nose, a low comb over the crown, two short horns of the dragon set in silver at its temples. */
const HELM: readonly (readonly [z: number, front: number, back: number, half: number, mid: number, square: number])[] = [
  [14.6, -0.2, -1.8, 0.5, -1, 1], [14.1, 2.1, -4.1, 2.6, -1, 1], [12.6, 4.9, -6.5, 4.9, -1, 1], [10.4, 7.0, -7.7, 6.3, -0.9, 0.95], [8.4, 8.3, -8.0, 6.9, -0.7, 0.88], [7.3, 8.6, -8.0, 7.0, -0.5, 0.84], [5.6, 9.3, -7.8, 6.95, -0.3, 0.8], [3.6, 9.2, -7.3, 6.75, 0, 0.78],
  [0.8, 8.0, -6.3, 6.3, 0.2, 0.8], [-1.8, 6.6, -5.2, 5.7, 0.2, 0.84], [-3.2, 6.0, -4.9, 5.6, 0.2, 0.86], [-3.8, 6.2, -5.1, 5.8, 0.2, 0.86],
];
function closedHelm(o: Court, S: Fr, glow: number): void {
  const P = (a: number, b: number, c: number): V3 => at(S, [a, b, c]), N = 48;
  o.part = 'skull';
  const skin = (a: number, i: number, lift = 0): V3 => { const [z, f, b, half, mid, sq] = HELM[i], c = Math.cos(a * D), n = Math.sin(a * D), e = c > 0 ? sq : 1; return P(mid + Math.sign(c) * Math.abs(c) ** e * (c > 0 ? f - mid + lift : mid - b + lift), Math.sign(n) * Math.abs(n) ** e * (half + lift), z); };
  const s = o.piece(C.Silver, 'helm', { paint: (a, z) => {
    const A = Math.abs(a), slit = 6.0 + 0.017 * A;
    if (A < 64 && A > 4.6 && Math.abs(z - slit) < 0.8) return { m: C.Void, tone: 0 };
    if (A < 76 && z > slit && z < slit + 1.75) return { dk: 0.2 };
    if (A < 72 && z < slit && z > slit - 1.7) return { dk: 0.12 };
    // (the visor's lower edge, where it turns up on its pins; the rim; the ridge down its beak)
    if (z < -2.9) return { dk: 0.16 };
    if (Math.abs(z - 9.0 - 0.006 * A) < 0.36 && A < 100) return { dk: -0.3 };
    if (A > 74 && A < 81 && z > -2.6 && z < 8.6) return { dk: -0.28 };
    if (A < 5.5 && z < 5.2) return { dk: 0.2 };
    // (three long flutes down each cheek, plumes engraved on the crown)
    if (z < 3.6 && z > -1.8 && [19, 33, 47].some((q) => Math.abs(A - q - (z - 1) * 2.4) < 2.6)) return { dk: -0.2 };
    if (z > 9.6 && Math.abs((((A + (z - 9) * 7) / 26) % 1) - 0.5) < 0.1) return { dk: -0.13 };
    return { dk: tarnish(a * 0.04, z * 0.3, 7) };
  } });
  o.net(s, [...HELM].reverse().map((_, i) => Array.from({ length: N + 1 }, (_2, j) => skin(-180 + (360 * j) / N, HELM.length - 1 - i))), (i, j) => [-180 + (360 * j) / N, HELM[HELM.length - 1 - i][0]], { closed: true });
  const cb = o.piece(C.Silver, 'helm', { dk: 0.12 });
  o.tube(cb, [P(7.4, 0, 9.4), P(5.4, 0, 12.6), P(1.8, 0, 15.0), P(-2.8, 0, 15.1), P(-6.8, 0, 12.6), P(-8.2, 0, 8.6)], [0.45, 0.75, 0.95, 0.95, 0.75, 0.45], { n: 7, flat: [S.y, 0.8] });
  if (glow > 0.05) for (const y of [1, -1]) {
    const n = norm(add(S.x, mul(S.y, y * 0.4))), p = P(8.6, y * 2.9, 6.25);
    o.mark(s, p, C.Light, glow > 0.5 ? 3 : 1, { n, w: glow > 1.4 ? 4 : 3, h: 1, eye: 2.4, through: 2.6, on: C.Void });
    if (glow > 0.5) o.mark(s, add(p, mul(S.y, -y * 0.5)), C.Light, 5, { n, through: 2.8, on: C.Void });
  }
  for (const y of [1, -1]) {
    const pin = o.piece(C.Silver, 'pin', { dk: 0.1 });
    o.lump(pin, P(0.6, y * 7.0, 5.8), [S.x, S.z, mul(S.y, y)], [1.15, 1.15, 0.8], { nu: 10, nv: 5 });
    const cup = o.piece(C.Silver, 'horncup', { dk: 0.02 });
    o.tube(cup, [P(-1.4, y * 5.2, 9.6), P(-1.2, y * 6.9, 10.3), P(-1.0, y * 7.8, 10.7)], [2.0, 2.15, 2.3], { n: 10 });
    const h = o.piece(C.Dragon, 'horn', { dk: -0.04, paint: (u) => ({ dk: (Math.abs(((u + 0.2) % 1.7) - 0.85) < 0.26 && u < 6 ? -0.2 : 0) + clamp((u - 2.5) / 9) * 0.3 }) });
    o.tube(h, [P(-1.1, y * 7.4, 10.5), P(-0.6, y * 9.6, 11.6), P(0.3, y * 11.0, 13.8), P(0.9, y * 11.3, 16.4), P(0.9, y * 10.7, 18.8)], [1.75, 1.65, 1.35, 0.85, 0.12], { n: 9 });
  }
}
/** THE GLAIVE: a tall haft, a socket of silver, a broad blade cut out of the dragon's shoulder bone, its edge ground white, a spur at its back. `e`: the way its edge looks. */
function glaive(o: Figure, top: V3, p: V3, e: V3): void {
  const t = cross(p, e), L = 24;
  o.part = 'sword';
  const sk = o.piece(C.Silver, 'socket', { dk: 0.02, paint: (u) => (Math.abs(u - 1.2) < 0.4 || Math.abs(u - 3.4) < 0.4 ? { dk: -0.28 } : null) });
  o.tube(sk, [add(top, mul(p, -3.6)), add(top, mul(p, -2.6)), add(top, mul(p, 0.4)), add(top, mul(p, 1.6))], [1.2, 1.5, 1.55, 1.95], { n: 10 });
  // (from the socket up: how far the edge and the back stand out)
  const ROW: readonly (readonly [u: number, edge: number, back: number, thick: number])[] = [[0.6, 1.2, -1.2, 0.95], [2.2, 1.8, -1.5, 1.0], [3.8, 3.4, -1.8, 1.0], [6.4, 4.7, -2.0, 0.95], [10, 5.3, -2.1, 0.9], [13.6, 4.9, -2.2, 0.8], [17, 3.4, -2.5, 0.65], [20.4, 1.0, -3.0, 0.45], [L, -3.4, -4.0, 0.12]];
  const s = o.piece(C.Dragon, 'blade', { bold: 1.1, dk: 0, paint: (u, v) => {
    const a = v < 0.5 ? v * 2 : 2 - v * 2;
    for (const [n, d] of [[8.6, 1.0], [15.2, 0.8]] as const) if (a < 0.26 && Math.abs(u - n - a * 1.2) < d * (1 - a * 3.4)) return { gone: true };
    if (a < 0.21) return { tone: 6 };
    if (a < 0.34) return { dk: 0.12 };
    // (the ridge a shoulder bone has, light on the one side, dark on the other; the stain by the socket)
    const q = a - 0.64 + 0.006 * u;
    return { dk: (u > 2.6 && u < 18 ? (Math.abs(q) < 0.045 ? -0.28 : q < 0 && q > -0.13 ? 0.1 : 0) : 0) - (u < 3.4 ? 0.16 : 0) };
  } });
  const SEC = (r: readonly [number, number, number, number]): V3[] => { const [u, a, b, k] = r, m = b + (a - b) * 0.42, q = (w: number, h: number): V3 => add(add(top, mul(p, u)), add(mul(e, w), mul(t, h))); return [q(a, 0), q(b + (a - b) * 0.72, k * 0.7), q(m, k), q(b, k * 0.4), q(b, -k * 0.4), q(m, -k), q(b + (a - b) * 0.72, -k * 0.7), q(a, 0)]; };
  o.net(s, ROW.map(SEC), (i, j) => [ROW[i][0], j / 7], { flat: true });
  const sp = o.piece(C.Dragon, 'spur2', { dk: -0.02 });
  o.tube(sp, [add(top, add(mul(p, 4.6), mul(e, -1.0))), add(top, add(mul(p, 5.8), mul(e, -2.6))), add(top, add(mul(p, 8.2), mul(e, -3.4)))], [1.1, 0.85, 0.12], { n: 7 });
}

/** WHERE HIS JOINTS ARE: the enemy's own bones and sums (dead_bones.ts `solve`: the hips, the chest on them, the skull on that; elbows and knees found from where hand and foot are put), and
 * what of them is his alone: a longer waist, a neck that carries the skull ahead, broader shoulders, longer arms and legs. */
interface Frame { waist: number; neck: readonly [ahead: number, up: number]; wide: number; arm: number; leg?: number }
function joints(P: Pose, B: Frame): Places {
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

// --- THE FIVE ----------------------------------------------------------------------------------------------------------------------------------------
/** THE BLADE, STANDING: his right foot and his sword hand a little ahead, the shoulder with the scales behind and lower; knees bent, his skull pushed out before him; the sword hangs, its point near the floor. */
const LOW = norm([0.3, -0.44, -0.86]);
export const BLADE: Pose = {
  ...STAND, hip: [-0.8, 0.4, -2.8], hips: [5, 5, 10], chest: [8, 6, 15], head: [-22, -6, -12], jaw: 26,
  handR: [3.2, -17.6, 21.4], handL: [0.2, 16.4, 21.4], elbowR: [-1, -0.5, 0.1], elbowL: [-1, 0.15, 0], footR: [3.4, -5.6, LONG.ankle], footL: [-3.6, 5.6, LONG.ankle], outR: -14, outL: 30, toeR: 0,
  sword: LOW, edge: flat(LOW),
};
/** THE CLAWS, STANDING: right down between his own knees, his back laid forward, the skull thrust out low; elbows high as a spider's, and from each hand a long talon curving in to the floor, one on either side of him. */
export const CLAWS: Pose = {
  ...STAND, hip: [-2.6, 0.6, -10.6], hips: [21, 4, 10], chest: [19, 6, 10], head: [-42, -8, -10], jaw: 24,
  handR: [8.6, -21.0, 18.6], handL: [3.6, 21.8, 18.2], elbowR: [-0.5, -0.5, 1], elbowL: [-0.5, 0.5, 1], footR: [4.0, -12.6, LONG.ankle], footL: [-4.6, 12.8, LONG.ankle], outR: -44, outL: 50, kneeR: [0.7, -1, 0.7], kneeL: [0.5, 1, 0.7],
};
/** THE SPEAR, STANDING: long and lean, upright on nearly straight legs; the spear, half as long again as he is, hangs aslant from his right hand, its butt behind his shoulder, its point resting on the floor before him;
 * the round shield at his left side; the hood lies fallen on his shoulders and the skull stands bare on its thin neck. */
export const SPEAR: Pose = {
  ...STAND, hip: [-0.6, -1.0, -0.5], hips: [3, -3, 6], chest: [5, 4, 10], head: [-20, -8, -10], jaw: 12,
  handR: [1.6, -14.6, 21.6], handL: [5.0, 14.0, 23.6], elbowR: [-1, -0.5, -0.2], elbowL: [-1, 0.7, 0.1], footR: [2.8, -5.6, LONG.ankle], footL: [-3.0, 6.0, LONG.ankle], outR: -20, outL: 34, sword: norm([0.80, -0.16, -0.58]), edge: [0, -1, 0],
};
/** THE GUARD, STANDING: straight as one who has stood at her door since she came to it, square on his feet, both hands on the glaive before him, his helm a little bowed. */
export const GUARD: Pose = {
  ...STAND, hip: [-0.6, 0, -0.7], hips: [2, 2, 10], chest: [5, 2, 16], head: [-14, -4, -18], jaw: 0,
  handR: [14.9, -0.2, 35.4], handL: [14.9, 0.6, 28.8], elbowR: [-0.3, -0.9, -0.8], elbowL: [-0.2, 0.6, -1], footR: [2.2, -6.2, LONG.ankle], footL: [-1.6, 6.4, LONG.ankle], outR: -24, outL: 30, sword: norm([0, -0.02, 1]), edge: [0, -1, 0],
};
/** ONE OF HER GUARD, STANDING: tall and strong as at a queen's door. His weight on his left leg, behind; his right foot half a step before it, a hip's width beside; chest up, shoulders broad and level; his free hand half closed. */
const TALL: Pose = {
  ...STAND, hip: [-1.3, 1.2, 1.04], hips: [1, -8, 8], chest: [-6, 8, -7], head: [-11, 0, 0], jaw: 17,
  handL: [1.8, 13.0, 27.8], elbowL: [-1, 0.45, 0], elbowR: [-1, -0.35, 0], footR: [4.0, -5.6, LONG.ankle], footL: [-3.2, 6.2, LONG.ankle], outR: -8, outL: 27, kneeR: [1, -0.2, 0], kneeL: [1, 0.3, 0], glow: 1,
};
const GUARDS = norm([0.46, -0.36, -0.81]), BOTH = norm([0.62, 0, -0.78]);
/** A: his sword arm hangs, the elbow a little bent, the hand beside the hip bone; the blade slants forward and down, its point low before the front foot. */
export const A_GUARD: Pose = { ...TALL, handR: [1.4, -13.6, 28.4], sword: GUARDS, edge: norm([0.72, -0.4, 0.57]) };
/** B: the same bearing. */
export const B_KNIGHT: Pose = { ...A_GUARD, handR: [0.8, -14.2, 28.4], sword: norm([0.43, -0.4, -0.81]) };
/** C: both hands on the long grip before him, the point forward and low. */
export const C_TALL: Pose = { ...TALL, hip: [-1.3, 1.2, 1.4], footR: [4.6, -5.8, LONG.ankle], handR: [12.6, -0.9, 37.0], handL: [9.4, 1.1, 41.0], elbowR: [-1, -0.8, -0.4], elbowL: [-1, 0.8, -0.4], sword: BOTH, edge: norm([0.78, 0, 0.62]) };
export const STANDS: Record<Kind, Pose> = { blade: BLADE, claws: CLAWS, spear: SPEAR, guard: GUARD, giant: GUARD, a: A_GUARD, b: B_KNIGHT, c: C_TALL };

/** ONE OF THE THREE: the same bones, skull and steel. A bare, two torn strips at his hips; B a barbute, a breastplate and a broad sword; C a long court coat, longer limbs and both hands on the grip. */
function ofHerGuard(o: Court, P: Pose, t: number, who: 'a' | 'b' | 'c'): void {
  const tall = who === 'c', arms = tall ? 1.3 : 1.04, wide = tall ? 11.8 : 12.8, F = joints(P, tall ? { waist: 4.0, neck: [0.4, 5.6], wide, arm: arms, leg: 1.44 } : { waist: who === 'b' ? 5.2 : 3.2, neck: [0.4, who === 'b' ? 7.0 : 6.0], wide, arm: arms, leg: 1.13 }), Ch = F.chest;
  o.straight = true;
  o.thin = tall ? 0.95 : 1.14;
  leg(o, F, 'L', 3); leg(o, F, 'R', 11);
  hips(o, F.pelvis);
  cage(o, Ch, F.pelvis, { life: 0.4 * P.glow, faint: true, wide, ribs: WEDGE, t, nape: at(F.skull, [-1.6, 0, 1.4]) });
  // (his skull a little larger than a man's of his height: big and round, as the game's own small skeletons have it)
  const k = who === 'b' ? 1.03 : 1.12, big = (Q: Fr): Fr => ({ o: Q.o, x: mul(Q.x, k), y: mul(Q.y, k), z: mul(Q.z, k) }), S = big(F.skull), J0 = turned(F.skull, [1.6 * k, 0, 2.6 * k], P.jaw, 0, 0), J = big(J0);
  if (who === 'b') barbute(o, S, J, P.glow); else skull(o, S, J, { glow: P.glow, k, up: true });
  const h = add(F.arms.o, mul(F.foreR.z, tall ? -1.5 : -2.0)), w = F.arms.z, e = F.arms.x;
  arm(o, F, 'R', 27, { p: h, way: w }, 0.5, 55, 0.7, arms);
  if (tall) arm(o, F, 'L', 21, { p: add(h, mul(w, -5.0)), way: w }, 0.5, 55, 0.7, arms);
  else arm(o, F, 'L', 21, undefined, 1.35, 50, 0.7, arms);
  // (the ball of each shoulder)
  if (!tall) for (const n of ['L', 'R'] as const) { o.part = `arm${n}`; const b = o.piece(C.Bone, `arm${n}`, { dk: 0.05 }); o.lump(b, F[`arm${n}`].o, f3(Ch), [2.1, 2.1, 1.9], { nu: 14, nv: 8 }); }
  steel(o, h, w, e, who === 'a' ? { long: 31, half: 2.2, grip: 6.9, guard: 5.0 } : who === 'b' ? { long: 29, half: 3.0, grip: 6.9, guard: 5.2, groove: true, nicks: [[0.38, 0.95], [0.62, 1.1]] } : { long: 37, half: 1.45, grip: 10.8, guard: 5.0 });
  if (who === 'a') tornStrips(o, F.pelvis, P.wind, [21, 20]);
  if (who === 'b') breastplate(o, Ch);
  if (tall) courtCoat(o, F, wide, 34, P.wind);
}

function theClaws(o: Court, P: Pose, t: number): void {
  const F = joints(P, { waist: 2.0, neck: [2.0, 3.2], wide: 8.0, arm: 1.08 }), Pf = F.pelvis, lie = lyingOn(F, 0.2);
  leg(o, F, 'L', 5); leg(o, F, 'R', 14);
  hips(o, Pf);
  cage(o, F.chest, Pf, { life: P.glow, broken: [1, 1, 3], t, far: 8.6 });
  skull(o, F.skull, F.jaw, { glow: P.glow, stained: 4 });
  ironCollar(o, F.chest, 14.2, 5.0);
  for (const s of ['L', 'R'] as const) {
    const y = s === 'L' ? 1 : -1, w = norm([0.42, y * 0.62, -0.5]), hand = at(F[`fore${s}`], [0, 0, LONG.armFore * 1.08 + 0.4]);
    arm(o, F, s, s === 'L' ? 31 : 37, { p: hand, way: w }, 0.5, 55, 0.7, 1.08);
    talon(o, hand, w, [0.1, -y * 0.75, -0.8], 23, 2.7, s);
    const A = F[`fore${s}`];
    // (black cloth wound up the forearm, the cord over it that holds the talon)
    binding(o, `wrap${s}`, at(A, [0, 0, 3.4]), at(A, [0, 0, 8.4]), 1.62, C.Cloth);
    for (const z of [7.7, 9.0, 10.3]) binding(o, `bind${s}${z}`, at(A, [0, 0, z - 0.42]), at(A, [0, 0, z + 0.42]), 2.05, C.Cord, 0, 0.26);
  }
  // (black cloth wound about one shin)
  o.part = 'shinR';
  binding(o, 'shinwrap', at(F.shinR, [-0.4, -0.5, 4.6]), at(F.shinR, [-0.3, -0.4, 9.6]), 1.95, C.Cloth);
  // THE STRIPS from his hips, three a side: none before him and none behind, so that nothing hangs between his legs
  o.part = 'rags';
  const belt = o.piece(C.Cloth, 'belt', { dk: 0.12 });
  o.tube(belt, Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * TAU; return at(Pf, [Math.cos(a) * 3.6 - 0.3, Math.sin(a) * 5.7, 2.4 + 0.5 * Math.sin(a * 2)]); }), Array(17).fill(0.85), { n: 6, caps: false });
  for (const [a, w, long, seed] of [[66, 1.9, 11, 1], [92, 2.3, 15.5, 2], [118, 2.1, 13, 3], [242, 2.1, 13.5, 6], [268, 2.3, 15.5, 7], [294, 1.9, 11, 8]] as const) {
    const c = Math.cos(a * D), n = Math.sin(a * D), out = norm(add(mul(Pf.x, c), mul(Pf.y, n))), flatOut = norm([out[0], out[1], 0]);
    strip(o, `strip${seed % 2}`, at(Pf, [c * 4.6 - 0.6, n * 6.9, 2.6]), norm(cross(flatOut, [0, 0, 1])), norm(add(flatOut, mul(norm([Pf.y[0], Pf.y[1], 0]), n * 0.9))), w, long, seed, P.wind, lie, C.Cloth, C.Cloth);
  }
}

function theSpear(o: Court, P: Pose, t: number): void {
  const F = joints(P, { waist: 3.4, neck: [0.6, 4.6], wide: 7.6, arm: 1.08 }), Ch = F.chest, K = (a: number, b: number, c: number): V3 => at(Ch, [a, b, c]);
  leg(o, F, 'L', 7); leg(o, F, 'R', 17);
  hips(o, F.pelvis);
  cage(o, Ch, F.pelvis, { life: P.glow, t, nape: at(F.skull, [-1.6, 0, 1.4]) });
  skull(o, F.skull, F.jaw, { glow: P.glow, stained: 9 });
  // THE HOOD, fallen: a thick roll of cloth round the foot of his neck, and the long point of it down his back
  o.part = 'hood';
  const roll = o.piece(C.Cloth, 'hood', { dk: 0.06 });
  o.tube(roll, Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * TAU; return K(Math.cos(a) * 5.0 - 0.8, Math.sin(a) * 6.6, 14.4 - 1.3 * Math.cos(a)); }), Array.from({ length: 17 }, (_, i) => 1.9 + 0.5 * Math.cos(((i / 16) - 0.5) * TAU)), { n: 9, caps: false });
  strip(o, 'tail', K(-6.6, 0, 14.2), Ch.y, mul(Ch.x, -1), 3.6, 27, 2, P.wind, lyingOn(F, 0.4));
  // THE SPEAR: through his hanging hand, its point on the floor before him
  const h = F.arms.o, w = F.arms.z, tip = add(h, mul(w, (h[2] - 0.9) / -w[2])), root = add(tip, mul(w, -15.5 * 0.9)), butt = add(h, mul(w, -31));
  arm(o, F, 'R', 41, { p: h, way: w });
  haft(o, butt, root, 0.9);
  fang(o, add(root, mul(w, 0.4)), w, [0, 0, 1], 15.5, 2.7);
  const sk = o.piece(C.Silver, 'socket', { dk: 0.02 });
  o.tube(sk, [add(root, mul(w, -2.6)), add(root, mul(w, -1.4)), add(root, mul(w, 0.4)), add(root, mul(w, 1.3))], [1.25, 1.5, 2.6, 2.8], { n: 11 });
  // THE SHIELD at his other side
  arm(o, F, 'L', 47, { p: at(F.foreL, [0, 0, LONG.armFore * 1.08 + 0.6]), way: norm([0.1, 0.2, 1]) }, 0.5, 55, 0.7, 1.08);
  const A = F.foreL, n = norm([0.46, 0.88, 0.1]);
  scaleShield(o, add(at(A, [0, 0, 8.6]), mul(n, 2.6)), n, [0, 0, 1], 10.0);
}

function theBlade(o: Court, P: Pose, t: number): void {
  const F = joints(P, { waist: 2.0, neck: [1.2, 4.3], wide: 8.2, arm: 1.06 }), Ch = F.chest, Pf = F.pelvis;
  leg(o, F, 'L', 3); leg(o, F, 'R', 11);
  hips(o, Pf);
  cage(o, Ch, Pf, { life: P.glow, broken: [1, -1, 4], t, nape: at(F.skull, [-1.6, 0, 1.4]) });
  skull(o, F.skull, F.jaw, { glow: P.glow });
  arm(o, F, 'L', 21, undefined, 0.45, 50);
  const fist = add(F.arms.o, mul(F.foreR.z, -1.7));
  arm(o, F, 'R', 27, { p: fist, way: F.arms.z });
  ribSword(o, fist, F.arms.z, F.arms.x);
  scaledShoulder(o, F, 'L', 0.98);
  cuff(o, F, 'R', 0.42, 0.74);
  // HALF A CAPE, from under the plate: round behind the shoulder, over the blade bone to the backbone
  const K = (a: number, b: number, c: number): V3 => at(Ch, [a, b, c]);
  o.part = 'cape';
  hang(o, { group: 'cape', top: [K(-5.6, -0.6, 13.6), K(-6.0, 2.8, 13.8), K(-5.6, 6.2, 13.5), K(-4.0, 9.4, 12.8), K(-1.6, 11.2, 11.6)], long: 36, out: (s) => norm(add(mul(Ch.y, -0.3 + s * 0.9), mul(Ch.x, -1 + s * 0.35))), spread: -9, folds: 2.3, phase: 0.2, deep: 3.0, wind: P.wind, seed: 3, floor: 1.2, insideDk: 0.08, on: lyingOn(F),
    hem: [0.6, 0.8, 0.68, 0.88, 0.76, 0.93, 0.83, 1, 0.86, 0.96, 0.79, 0.9, 0.72] });
}

function theGuard(o: Court, P: Pose, t: number): void {
  const F = joints(P, { waist: 2.2, neck: [0.4, 2.2], wide: 8.5, arm: 1.17 }), Ch = F.chest, Pf = F.pelvis;
  leg(o, F, 'L', 9); leg(o, F, 'R', 19);
  hips(o, Pf);
  cage(o, Ch, Pf, { life: P.glow, t, pale: 0.1 });
  closedHelm(o, F.skull, P.glow);
  // THE GLAIVE before him, its foot on the floor, both his hands on it
  const h = F.arms.o, w = F.arms.z, low = add(h, mul(w, -(h[2] - 0.3) / w[2])), top = add(h, mul(w, 27.5)), hl = add(h, mul(w, -6.4));
  haft(o, low, top, 0.9);
  glaive(o, top, w, norm([0.25, -1, 0]));
  arm(o, F, 'R', 51, { p: h, way: w }, 0.5, 55, 0.7, 1.17);
  arm(o, F, 'L', 57, { p: hl, way: w }, 0.5, 55, 0.7, 1.17);
  // THE SILVER, all on his left
  halfPlate(o, Ch);
  const A = F.armL, E = F.foreL, T = F.thighL, N = F.shinL, fw = F.footL.x;
  o.part = 'armL';
  limbPlate(o, 'armplate', at(A, [0, 0, 5.2]), at(A, [0, 0, 9.2]), 2.05, 1.95, Ch.y);
  cop(o, 'elbow', add(E.o, mul(norm(sub(A.z, E.z)), 0.6)), norm(add(sub(A.z, E.z), mul(Ch.y, 0.7))), Ch.z, 2.1, Ch.y);
  o.part = 'foreL';
  limbPlate(o, 'foreplate', at(E, [0, 0, 1.6]), at(E, [0, 0, 8.6]), 2.35, 1.85, Ch.y);
  silverShoulder(o, F, 'L', 1.02);
  o.part = 'thighL';
  thighPlates(o, 'tasset', add(at(T, [0, 0, -0.6]), mul(Pf.y, 0.4)), add(at(T, [0, 0, 8.4]), mul(Pf.y, 0.7)), norm(add(fw, mul(Pf.y, 0.7))), 3.1);
  o.part = 'shinL';
  // (the knee: a small shield of its own, a keel down it)
  const kl = norm(cross(N.z, fw)), kf = cross(kl, N.z);
  scute(o, 'kneecop', (u, v, lift) => { const g = u * 86 * D, q = 2.35 + lift * 0.5; return add(add(add(N.o, mul(kf, 0.3)), mul(N.z, 3.0 - v * 6.4)), add(mul(kf, Math.cos(g) * q), mul(kl, Math.sin(g) * q))); }, 0.1, 1.4, 0.4, C.Silver);
  limbPlate(o, 'greave', at(N, [0, 0, 2.4]), at(N, [0, 0, 10.0]), 2.45, 1.95, fw, true);
  // HIS CAPE, wine, in rags, from both shoulders
  const K = (a: number, b: number, c: number): V3 => at(Ch, [a, b, c]);
  o.part = 'cape';
  hang(o, { group: 'cape', m: C.Wine, inside: C.Wine, insideDk: -0.12, top: [K(-1.0, -9.6, 12.2), K(-4.2, -7.0, 13.4), K(-5.8, -2.6, 14.4), K(-5.8, 2.6, 14.4), K(-4.2, 7.0, 13.4), K(-1.0, 9.6, 12.2)], long: 41, out: (q) => norm(add(mul(Ch.y, (q - 0.5) * 1.5), mul(Ch.x, -1))), spread: -9, folds: 3.4, phase: 0.8, deep: 2.6, wind: P.wind, seed: 6, floor: 1.2, on: lyingOn(F, 0.3),
    hem: [0.56, 0.84, 0.52, 0.9, 0.62, 0.97, 0.76, 0.96, 0.7, 1, 0.78, 0.98, 0.72, 0.95, 0.6, 0.88, 0.5, 0.82, 0.58], holes: [[0.2, 0.6, 0.035, 0.05], [0.84, 0.66, 0.04, 0.06], [0.76, 0.46, 0.03, 0.045]] });
}

// --- THE GIANT ---------------------------------------------------------------------------------------------------------------------------------------
/** How he stands: his hips moved; hips, chest, skull leant forward, rolled and turned to his left (degrees); his fists, his feet; which way his elbows go. */
export interface GiantPose { hip: V3; hips: V3; chest: V3; head: V3; jaw: number; fistR: V3; fistL: V3; footR: V3; footL: V3; outR: number; outL: number; elbowR: V3; elbowL: V3; glow: number; wind: V3 }
export const GIANT: GiantPose = {
  hip: [-2, 0, 0.4], hips: [3, 1, 7], chest: [9, 3, 10], head: [-9, -6, -13], jaw: 16, fistR: [6.5, -36.5, 23.5], fistL: [2.0, 37.5, 22.5], footR: [4.5, -14, 0], footL: [-4, 14.5, 0], outR: -22, outL: 30, elbowR: [-1, -0.6, 0], elbowL: [-1, 0.6, 0], glow: 1, wind: [0, 0, 0],
};
const HUGE = { hipU: 31, hipOut: 7.6, thigh: 14.5, shin: 13.5, sole: 5, up: 20, fore: 19, shoulder: 19.5 } as const;
/** One of the long bones he is bundled of: a shaft that bows a little, a ball on a neck at one end, two knuckles at the other. */
function thighBone(o: Court, group: string, a: V3, b: V3, r: number, seed: number, dk = 0, m: number = C.Bone, knob = 1): void {
  const w = sub(b, a), L = len(w), t = norm(w), x = norm(cross(t, [0.3 + hash(seed), hash(seed, 1) - 0.4, 0.8])), y = cross(t, x), bow = (hash(seed, 2) - 0.5) * L * 0.09, p = (k: number): V3 => add(lerp3(a, b, k), mul(x, bow * Math.sin(k * Math.PI)));
  const s = o.piece(m, group, { dk, paint: (u, v) => (hash(seed, 3) > 0.62 && Math.abs(v - 0.3 - 0.12 * Math.sin(u * 0.8)) < 0.045 && u > L * 0.25 && u < L * 0.7 ? { dk: -0.3 } : { dk: (Math.min(u, L - u) < 1.4 ? 0.08 : 0) + (noise(u * 0.36 + seed * 7, v * 3, 3) > 0.7 ? -0.12 : 0) }) });
  o.tube(s, [p(0.04), p(0.14), p(0.35), p(0.62), p(0.84), p(0.95)], [r * 1.2, r * 0.98, r * 0.82, r * 0.8, r * 1.05, r * 1.3], { n: 8 });
  const e = o.piece(m, group, { dk: dk + 0.05 });
  o.lump(e, add(p(0.02), mul(y, r * 0.7)), [x, y, t], [r * 1.1 * knob, r * 1.15 * knob, r * knob], { nu: 9, nv: 6 });
  for (const z of [-1, 1]) { const q = o.piece(m, group, { dk: dk + (z > 0 ? 0.07 : -0.05) }); o.lump(q, add(p(0.98), mul(y, z * r * 0.72)), [x, y, t], [r * 1.15 * knob, r * 0.82 * knob, r * 1.05 * knob], { nu: 9, nv: 6 }); }
}
/** A BUNDLE of them round a line, their ends uneven, a gap to look through here and there. */
function bundle(o: Court, group: string, a: V3, b: V3, R: number, n: number, r: number, seed: number, dk = 0): void {
  const t = norm(sub(b, a)), x = norm(cross(t, [0.2, 0.4, 0.9])), y = cross(t, x);
  for (let i = 0; i < n; i++) {
    const g = (i / n) * TAU + hash(seed, i) * 0.6, rr = (R - r) * (0.88 + 0.2 * hash(seed, i, 1)), g2 = g + (hash(seed, i, 2) - 0.5) * 0.6, off = (q: number): V3 => add(mul(x, Math.cos(q) * rr), mul(y, Math.sin(q) * rr)), up = hash(seed, i, 5) > 0.5;
    const p = add(add(a, off(g)), mul(t, (hash(seed, i, 3) - 0.4) * 2.6)), q = add(add(b, off(g2)), mul(t, (hash(seed, i, 4) - 0.6) * 2.6));
    thighBone(o, group, up ? p : q, up ? q : p, r * (0.88 + 0.26 * hash(seed, i, 6)), seed * 13 + i, dk + (hash(seed, i, 7) - 0.5) * 0.14, i === 2 ? C.Dragon : C.Bone, 0.86);
  }
}
/** A MAN'S SKULL set in the wall of a shoulder: old, dead, its jaw long gone. F: the way it looks, its left, its crown. */
function wallSkull(o: Court, group: string, c: V3, F: F3, r: number, seed: number, dk = 0): void {
  const gap = hash(seed, 1), dome = o.piece(C.Bone, group, { dk, paint: (u, v) => {
    const a = u > 0.5 ? u - 1 : u;
    if (((Math.abs(a) - 0.115) / 0.082) ** 4 + ((v + 0.1) / 0.36) ** 4 < 1) return { m: C.Void, tone: 0 };
    if (Math.abs(a) < 0.036 && v < -0.4) return { m: C.Void, tone: 0 };
    if (Math.abs(a) < 0.2 && v > 0.24 && v < 0.44) return { dk: 0.14 };
    if (hash(seed, 3) > 0.5 && Math.abs(a - 0.14 - 0.05 * Math.sin(v * 9)) < 0.016 && v > 0.3) return { dk: -0.4 };
    return noise(u * 9 + seed, v * 3, 5) > 0.7 ? { dk: -0.1 } : null;
  } });
  o.lump(dome, plus(c, F, -0.14 * r, 0, 0.14 * r), F, [1.12 * r, 0.88 * r, 0.84 * r], { nu: 24, nv: 13 });
  const face = o.piece(C.Bone, group, { dk: dk - 0.02, paint: (u, v) => { const a = u > 0.5 ? u - 1 : u; if (Math.abs(a) < 0.05 && v > 0.25) return { m: C.Void, tone: 0 }; if (v < -0.1 && Math.abs(a) < 0.3) { const k = Math.floor((a + 0.5) * 17); return k % 2 || hash(seed, k) < gap * 0.4 ? { m: C.Void, tone: 1 } : { dk: 0.12 }; } return null; } });
  o.lump(face, plus(c, F, 0.5 * r, 0, -0.62 * r), F, [0.5 * r, 0.52 * r, 0.46 * r], { nu: 16, nv: 8 });
  for (const y of [1, -1]) { const k = o.piece(C.Bone, group, { dk: dk + 0.08 }); o.tube(k, [plus(c, F, 0.78 * r, y * 0.38 * r, -0.48 * r), plus(c, F, 0.52 * r, y * 0.78 * r, -0.38 * r), plus(c, F, -0.05 * r, y * 0.9 * r, -0.28 * r)], [0.17 * r, 0.19 * r, 0.12 * r], { n: 6 }); }
}
/** A BAND of old silver round a bundle: engraved, tarnished, riveted. */
function silverBand(o: Court, group: string, c: V3, t: V3, r: number, high: number, seed: number): void {
  const x = norm(cross(t, [0.1, 0.3, 1]), [1, 0, 0]), y = cross(t, x), N = 26, H = [1, 0.62, -0.62, -1], s = o.piece(C.Silver, group, { dk: -0.03, paint: (a, k) => (k < 0.16 || k > 0.86 ? { dk: 0.16 } : Math.abs(k - 0.5) < 0.1 ? { dk: -0.22 } : { dk: tarnish(a * 0.05, k * 2, seed) }) });
  o.net(s, H.map((h, i) => Array.from({ length: N + 1 }, (_, j) => { const a = (j / N) * TAU, q = r * (i === 1 || i === 2 ? 1.04 : 1); return add(add(c, mul(t, (-h * high) / 2)), add(mul(x, Math.cos(a) * q), mul(y, Math.sin(a) * q))); })), (i, j) => [(j / N) * 360, i / 3], { closed: true });
}
function theGiant(o: Court, Q: GiantPose, time: number): void {
  const root = WORLD, Pf = turned(root, add([0, 0, HUGE.hipU], Q.hip), ...Q.hips), Ch = turned(Pf, [0, 0, 6.5], ...Q.chest), P = (a: number, b: number, c: number): V3 => at(Pf, [a, b, c]), K = (a: number, b: number, c: number): V3 => at(Ch, [a, b, c]), F = f3(Ch);
  const lift = clamp(Q.glow), t = time * TAU;
  // --- the legs: bundles, a great cap at each knee, silver under it, feet broad as a wall's foot ---
  for (const n of ['L', 'R'] as const) {
    const y = n === 'L' ? 1 : -1, hip = P(0, y * HUGE.hipOut, -1), ft = n === 'L' ? Q.footL : Q.footR, T = turned({ ...root, o: ft }, [0, 0, 0], 0, 0, n === 'L' ? Q.outL : Q.outR), ank = at(T, [0, 0, HUGE.sole]), foot = reach(hip, ank, HUGE.thigh + HUGE.shin - 0.1), kn = bend(hip, foot, HUGE.thigh, HUGE.shin, add(T.x, [0, y * 0.25, 0])), G = (a: number, b: number, c: number): V3 => at(T, [a, b * y, c]), sd = y > 0 ? 40 : 60;
    o.part = `thigh${n}`;
    bundle(o, o.part, add(hip, [0, 0, 1]), kn, 4.6, 5, 1.65, sd, 0.02);
    o.part = `shin${n}`;
    bundle(o, o.part, add(kn, [0, 0, -1]), add(foot, [0, 0, 0.6]), 4.3, 5, 1.55, sd + 7);
    const s = norm(sub(foot, kn));
    silverBand(o, `kb${n}`, add(kn, mul(s, 3.4)), s, 4.6, 2.8, sd);
    const ku = norm(add(sub(hip, kn), sub(kn, foot))), kf = norm(sub(T.x, mul(ku, dot(T.x, ku)))), kl = cross(ku, kf);
    scute(o, `knee${n}`, (u, v, q) => { const g = u * 64 * D, r = 4.7 + q * 0.62; return add(add(kn, mul(ku, 3.9 - v * 8.2)), add(mul(kf, Math.cos(g) * r), mul(kl, Math.sin(g) * r))); }, 0.06, 1.8, 0.5, C.Dragon);
    o.part = `foot${n}`;
    const h = o.piece(C.Bone, o.part, {});
    o.tube(h, [G(-3.4, 0, 1.9), G(-0.6, 0, 3.0), G(2.6, 0, 3.4)], [2.0, 2.4, 2.5], { n: 10 });
    for (let i = 0; i < 4; i++) { const w = i - 1.5, m = G(6.0 - Math.abs(w) * 0.3, w * 2.5 + 0.3, 2.3), e = G(9.4 - Math.abs(w) * 0.9, w * 3.0 + 0.4, 1.25); thighBone(o, o.part, G(1.8, w * 1.7, 3.3), m, 1.15, sd + 20 + i, i % 2 ? -0.08 : 0.04, C.Bone, 1); const q = o.piece(C.Bone, o.part, { dk: i % 2 ? -0.03 : 0.08 }); o.tube(q, [m, lerp3(m, e, 0.6), e], [1.15, 1.0, 0.8], { n: 7 }); }
  }
  // --- the hips: two great wings of bone, the rump, a girdle of silver ---
  o.part = 'hips';
  for (const y of [1, -1]) {
    const w = o.piece(C.Bone, 'hips', { paint: (_, v) => (v > 0.5 ? { dk: 0.14 } : v < -0.2 ? { dk: -0.12 } : null) });
    o.lump(w, P(0.2, y * 6.4, 3.0), [norm(add(mul(Pf.x, 0.8), mul(Pf.y, y * 0.5))), norm(add(mul(Pf.y, y * 0.8), mul(Pf.x, -0.45))), norm(add(Pf.z, mul(Pf.y, y * 0.35)))], [2.1, 5.2, 5.4]);
    const r = o.piece(C.Bone, 'hipsr', { dk: -0.04 });
    o.tube(r, [P(1.4, y * 7.4, 0), P(4.8, y * 4.4, -1.8), P(5.4, y * 0.8, -2.4)], [2.0, 1.5, 1.7]);
  }
  const rump = o.piece(C.Bone, 'hips', { dk: -0.06 });
  o.lump(rump, P(-3.0, 0, 2.0), f3(Pf), [2.4, 4.0, 5.0]);
  // --- the waist: the dragon's own backbone, three joints one sees air beside ---
  o.part = 'spine';
  const spine = (k: number): V3 => { const a = P(-3.0, 0, 5.4), b = K(-8.5, 0, 6), c = K(-12.5, 0, 18), d = K(-5.0, 0, 30); return add(add(mul(a, (1 - k) ** 3), mul(b, 3 * k * (1 - k) ** 2)), add(mul(c, 3 * k * k * (1 - k)), mul(d, k ** 3))); };
  for (let i = 0; i < 11; i++) {
    const k = (i + 0.4) / 11, c = spine(k), a = norm(sub(spine(k + 0.03), spine(k - 0.03))), v = o.piece(C.Dragon, 'spine', { dk: i % 2 ? -0.1 : -0.02 });
    o.tube(v, [add(c, mul(a, -1.45)), c, add(c, mul(a, 1.45))], [2.9, 2.2, 2.9], { n: 10 });
    for (const y of [1, -1]) if (i < 4) { const w = o.piece(C.Dragon, 'spine', { dk: -0.02 }); o.tube(w, [add(c, mul(Ch.y, y * 1.8)), add(add(c, mul(Ch.y, y * 5.2)), mul(a, -1.2))], [1.0, 0.55], { n: 7 }); }
  }
  // --- THE CAGE: the dragon's great ribs: each comes high out of its backbone, sweeps round and steeply down, and ends before him in a point; so they clasp the fire, and one looks through them ---
  o.part = 'cage';
  const RB: readonly (readonly [z: number, half: number, ahead: number, gap: number, drop: number, r: number])[] = [[29.5, 13.0, 12.0, 0.24, 5.0, 1.5], [25.6, 17.4, 15.0, 0.22, 8.6, 1.7], [21.4, 19.4, 16.6, 0.22, 11.0, 1.75], [16.6, 19.0, 16.2, 0.28, 11.6, 1.7], [11.6, 16.6, 13.6, 0.44, 9.8, 1.55], [7.0, 13.0, 9.4, 0.8, 6.4, 1.35]];
  RB.forEach(([z, W, ahead, gap, drop, r], i) => {
    for (const y of [1, -1]) {
      const n = 22, pts: V3[] = [], rr: number[] = [];
      for (let k = 0; k <= n; k++) { const th = gap + 0.07 * hash(i, y + 4) + ((Math.PI - gap) * k) / n, c = Math.cos(Math.min(Math.PI, th)), front = (1 + c) / 2; pts.push(K((c > 0 ? ahead : [5.6, 8.6, 10.2, 10.6, 9.8, 8.2][i]) * c - 0.4, y * (W * Math.sin(Math.min(Math.PI, th)) + 0.6), z - drop * front ** 1.5 + 1.0 * Math.sin(th))); rr.push(r * (k < 9 ? 0.14 + 0.86 * (k / 9) ** 0.75 : 1 + 0.12 * (k / n))); }
      // (one of them broken short, its end splintered)
      if (i === 1 && y < 0) { pts.splice(0, 7); rr.splice(0, 7); rr[0] = r * 0.3; }
      let L = 0; for (let k = 0; k + 1 < pts.length; k++) L += len(sub(pts[k + 1], pts[k]));
      const s = o.piece(C.Dragon, `rib${i}${y}`, { dk: 0.06, paint: (u, v) => ({ dk: (v > 0.44 && v < 0.56 && u > L * 0.2 ? -0.16 : 0) + (noise(u * 0.3 + i * 7, v * 3, 3 + y) > 0.72 ? -0.1 : 0) + (u < L * 0.18 ? 0.12 : 0) }) });
      o.tube(s, pts, rr, { n: 9 });
    }
  });
  // THE COLD FIRE in it: torn tongues, blue at their edges, white at the heart, standing on nothing; it colours what of him looks at it
  if (lift > 0.02) {
    const c = K(-1.5, 0, 3.4);
    o.fires.push({ p: K(0.5, 0, 11), r: 25, k: 0.98 * lift });
    ([[-2.4, 5.6, 0.86, 4.2, 1], [-2.4, -5.8, 0.92, 4.2, 1], [-1.0, 1.4, 1.1, 5.4, 2], [-0.4, -2.2, 0.98, 5.0, 2], [1.4, 3.6, 0.62, 3.6, 3], [1.4, -3.6, 0.58, 3.4, 3], [2.4, 0.2, 0.74, 3.4, 5]] as const).forEach(([x, y, tall, r, hot], i) => {
      const up = 18 * tall * (0.8 + 0.2 * lift), f = o.piece(C.Light, 'fire', { glow: true, noShade: true, paint: (u, a) => { const k = u / up, e = noise(u * 0.42 - t * 1.1 + i * 5, a * 5 + i, 71); if (k > 0.5 && e < (k - 0.5) * 1.25) return { gone: true }; return { tone: Math.round(clamp(hot + (0.46 - k) * 2.6 + (e - 0.5) * 2, hot > 4 ? 4 : 0, 6)) }; } });
      const pts: V3[] = [], rr: number[] = [];
      for (let k = 0; k <= 7; k++) { const g = k / 7; pts.push(add(c, plus([0, 0, 0], F, x - g, y * (1 - 0.4 * g) + Math.sin(t * (1 + (i % 2)) + i * 1.9 - g * 4) * 1.4 * g, g * up))); rr.push(r * [0.7, 1, 1.02, 0.88, 0.68, 0.46, 0.25, 0.06][k]); }
      o.tube(f, pts, rr, { n: 12, flat: [Ch.x, 0.55] });
    });
    o.hearths.push({ p: K(12, 0, 8), r: 30, a: 0.2 * lift, c: '#28dcf0' });
  }
  // --- THE SHOULDERS: a wall of skulls on each side, two courses, the small bones their mortar ---
  for (const n of ['L', 'R'] as const) {
    const y = n === 'L' ? 1 : -1, c = K(-2.2, y * (HUGE.shoulder + 1.8), 30.0), G = (a: number, b: number, u: number): V3 => plus(c, F, a, y * b, u);
    o.part = `smass${n}`;
    const core = o.piece(C.Bone, o.part, { dk: -0.4 });
    o.lump(core, G(0, 0, 0), F, [6.6, 6.8, 6.0], { nu: 18, nv: 10 });
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + hash(i, 3), z = 1 - (2 * (i + 0.5)) / 13, k = Math.sqrt(1 - z * z), d: V3 = [k * Math.cos(a) * 6.9, k * Math.sin(a) * 7.0, z * 6.2], q = norm([hash(i, 5) - 0.5, hash(i, 6) - 0.5, hash(i, 7) - 0.5]); thighBone(o, o.part, plus(plus(c, F, ...d), F, q[0] * -3.4, q[1] * -3.4, q[2] * -3.4), plus(plus(c, F, ...d), F, q[0] * 3.4, q[1] * 3.4, q[2] * 3.4), 1.05, 300 + i + (y > 0 ? 20 : 0), -0.12); }
    const W = [[4.6, -1.8, 5.6, 5.2, 18, 14, 6], [1.2, 5.2, 5.4, 5.3, 74, 10, -8], [-5.0, 1.6, 5.0, 5.0, 146, 12, 10], [6.4, 3.0, -2.2, 5.0, 40, 8, -10], [0.4, 7.6, -2.6, 5.0, 96, 6, 9], [-6.0, 4.6, -2.4, 4.8, 150, 8, -6]] as const;
    W.forEach(([a, b, u, r, yaw, nod, tilt], j) => { o.part = `sk${n}${j}`; const Y = y * yaw * D, dir = norm(add(add(mul(F[0], Math.cos(Y)), mul(F[1], Math.sin(Y))), mul(F[2], Math.tan((nod + 12) * D)))), lf = norm(cross(F[2], dir)), up0 = cross(dir, lf), ti = tilt * D * y; wallSkull(o, `${o.part}`, G(a, b, u), [dir, add(mul(lf, Math.cos(ti)), mul(up0, Math.sin(ti))), add(mul(up0, Math.cos(ti)), mul(lf, -Math.sin(ti)))], r, (y > 0 ? 10 : 30) + j); });
  }
  // --- THE PLATES OF SCALE along his back, lapping down; the highest stand up behind his skull ---
  o.part = 'plates';
  const lay = (p: V3, dn: V3, n: V3, half: number, long: number, open: number, dk: number, gr: string): void => { const d = norm(dn), nn = norm(sub(n, mul(d, dot(n, d)))), w = cross(nn, d); scute(o, gr, (u, v, q) => add(add(p, mul(w, -u * half * (0.86 + 0.24 * Math.sin(v * 2.6)))), add(mul(d, v * long), mul(nn, q * 1.1 + v * open - (u * u) * half * 0.22))), dk, 2.2, 0.5); };
  for (let i = 0; i < 6; i++) {
    const k = 0.2 + i * 0.145, c = spine(k), a = norm(sub(spine(k + 0.03), spine(k - 0.03))), bk = norm(sub(mul(Ch.x, -1), mul(a, dot(mul(Ch.x, -1), a)))), half = [5.2, 6.4, 7.4, 8.0, 8.0, 7.2][i];
    for (const y of [1, -1]) if (i > 0) lay(add(add(c, mul(a, 3.0)), add(mul(Ch.y, y * (half + 1.4)), mul(bk, 1.6))), add(mul(a, -1), mul(Ch.y, y * 0.25)), norm(add(bk, mul(Ch.y, y * 0.7))), half * 0.72, 9.5, 2.2, -0.04, `plate${i}${y}`);
    lay(add(add(c, mul(a, 5.0)), mul(bk, 3.0)), mul(a, -1), bk, half, 11.5, 3.6, 0.04, `plate${i}`);
  }
  // --- ONE GREAT SKULL, low between them: a giant's, two horns of the dragon grown into its temples, tusks in its jaw ---
  const k = 1.3, S0 = turned(Ch, [6.8, 0, 27.5], ...Q.head), S: Fr = { o: S0.o, x: mul(S0.x, k), y: mul(S0.y, k), z: mul(S0.z, k) }, J0 = turned(S0, [1.6 * k, 0, 2.6 * k], Q.jaw, 0, 0), J: Fr = { o: J0.o, x: mul(J0.x, k), y: mul(J0.y, k), z: mul(J0.z, k) };
  o.part = 'neck';
  for (let i = 0; i < 3; i++) { const c = lerp3(K(-3.0, 0, 27), at(S0, [-2, 0, 1]), 0.2 + i * 0.3), v = o.piece(C.Dragon, 'neck', { dk: -0.12 }), a = norm(sub(at(S0, [-2, 0, 1]), K(-3.0, 0, 27))); o.tube(v, [add(c, mul(a, -1.4)), c, add(c, mul(a, 1.4))], [3.0, 2.3, 3.0], { n: 10 }); }
  skull(o, S, J, { glow: Q.glow, stained: 13, k });
  for (const y of [1, -1]) {
    const cup = o.piece(C.Silver, 'horncup', { dk: 0 });
    o.tube(cup, [at(S, [-1.6, y * 4.6, 8.6]), at(S, [-1.7, y * 5.9, 9.2]), at(S, [-1.7, y * 6.6, 9.4])], [2.7, 2.9, 3.0], { n: 11 });
    const h = o.piece(C.Dragon, 'horn', { dk: -0.06, paint: (u) => ({ dk: (Math.abs(((u + 0.2) % 2.6) - 1.3) < 0.4 && u < 17 ? -0.2 : 0) + clamp((u - 8) / 16) * 0.34 }) });
    o.tube(h, [at(S, [-1.7, y * 6.2, 9.3]), at(S, [-2.6, y * 9.6, 9.6]), at(S, [-2.8, y * 13.0, 11.2]), at(S, [-1.6, y * 15.2, 14.6]), at(S, [0.6, y * 15.4, 18.6]), at(S, [2.6, y * 14.0, 22.0])], [2.5, 2.6, 2.35, 1.85, 1.15, 0.14], { n: 10 });
    const tk = o.piece(C.Dragon, 'jaw', { dk: 0.16 });
    o.tube(tk, [at(J, [4.4, y * 2.5, -2.4]), at(J, [5.2, y * 2.9, -0.6]), at(J, [5.0, y * 3.0, 1.3])], [0.95, 0.8, 0.12], { n: 7 });
  }
  // --- THE ARMS: bundles of long bones bound with silver; at their ends fists, closed ---
  for (const n of ['L', 'R'] as const) {
    const L = n === 'L', y = L ? 1 : -1, sh = K(0.0, y * (HUGE.shoulder + 4.6), 25.0), fist = reach(sh, L ? Q.fistL : Q.fistR, HUGE.up + HUGE.fore - 0.2), el = bend(sh, fist, HUGE.up, HUGE.fore, L ? Q.elbowL : Q.elbowR), up = norm(sub(el, sh)), fo = norm(sub(fist, el)), sd = L ? 5 : 25;
    o.part = `uarm${n}`;
    bundle(o, o.part, sh, el, 4.9, 6, 1.7, sd, 0.02);
    silverBand(o, `ub${n}`, lerp3(sh, el, 0.62), up, 5.2, 3.0, sd);
    o.part = `farm${n}`;
    const hinge = norm(cross(up, fo), Ch.y), bk = norm(sub(up, fo), mul(Ch.x, -1));
    for (const q of [-1, 1]) { const e = o.piece(C.Dragon, `elbow${n}`, { dk: q > 0 ? 0.06 : -0.05 }); o.tube(e, [add(el, mul(hinge, q * 0.4)), add(el, mul(hinge, q * 3.6))], [2.6, 3.0], { n: 11 }); }
    const sp = o.piece(C.Dragon, `elbow${n}`, { dk: 0.08 });
    o.tube(sp, [add(el, mul(fo, 2)), add(el, mul(bk, 1.8)), add(el, add(mul(bk, 5.6), mul(up, 1.6)))], [2.2, 2.2, 0.5], { n: 8 });
    bundle(o, o.part, add(el, mul(fo, 1.5)), add(fist, mul(fo, -0.5)), 5.3, 6, 1.75, sd + 3);
    silverBand(o, `wb${n}`, lerp3(el, fist, 0.78), fo, 5.3, 3.4, sd + 9);
    // (the fist: the small bones of the wrist; four fingers of three joints bent into the palm; the thumb across them)
    o.part = `fist${n}`;
    const pal = norm(sub(mul(Ch.y, -y), mul(fo, dot(mul(Ch.y, -y), fo)))), wd = cross(pal, fo), out = dot(wd, Ch.x) > 0 ? wd : mul(wd, -1);
    const palm = o.piece(C.Bone, o.part, { dk: -0.22 });
    o.lump(palm, add(fist, add(mul(fo, 3.2), mul(pal, 0.6))), [fo, out, pal], [3.4, 3.8, 2.2], { nu: 14, nv: 8 });
    for (let i = 0; i < 4; i++) {
      const w = 1.5 - i, b0 = add(add(fist, mul(out, w * 1.9)), mul(fo, 0.8)), k0 = add(add(b0, mul(fo, 5.0 - Math.abs(w) * 0.4)), add(mul(out, w * 0.35), mul(pal, -1.0))), k1 = add(k0, add(mul(fo, 0.9), mul(pal, 3.3))), k2 = add(k1, add(mul(fo, -3.0), mul(pal, 1.2)));
      thighBone(o, o.part, b0, k0, 1.15, sd * 9 + i, i % 2 ? -0.1 : 0.03, C.Bone, 1.05);
      for (const [p0, p1, r] of [[k0, k1, 1.3], [k1, k2, 1.1]] as const) { const f = o.piece(C.Bone, `${o.part}${i}`, { dk: i % 2 ? -0.07 : 0.07 }); o.tube(f, [p0, lerp3(p0, p1, 0.5), p1], [r * 1.12, r * 0.86, r * 1.08], { n: 8 }); }
    }
    const th = o.piece(C.Bone, `${o.part}t`, { dk: 0.1 }), t0 = add(add(fist, mul(out, 3.4)), mul(fo, 1.6));
    o.tube(th, [t0, add(add(t0, mul(fo, 2.6)), add(mul(out, 0.8), mul(pal, 2.4))), add(add(t0, mul(fo, 3.4)), add(mul(out, -2.4), mul(pal, 4.4)))], [1.3, 1.2, 0.95], { n: 8 });
  }
  // --- WHAT SHE PUT ON HIM: torn black cloth from the girdle, at both hips and behind, none between his legs ---
  o.part = 'rags';
  const gd = o.piece(C.Night, 'girdle', { dk: 0.08, paint: (u) => (Math.sin(u * 1.1) > 0.5 ? { dk: -0.12 } : null) });
  o.tube(gd, Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU; return P(Math.cos(a) * 6.6 - 0.4, Math.sin(a) * 11.4, 5.2 + 0.8 * Math.sin(a * 2)); }), Array(21).fill(1.4), { n: 8, caps: false });
  for (const y of [1, -1]) hang(o, { group: `skirt${y}`, top: (y > 0 ? [140, 118, 96, 74, 54] : [-54, -74, -96, -118, -140]).map((a) => P(Math.cos(a * D) * 8.2 - 0.4, Math.sin(a * D) * 13.4, 6.0)), long: 23, out: (q) => { const a = (y > 0 ? 140 - 86 * q : -54 - 86 * q) * D; return norm(add(mul(Pf.x, Math.cos(a)), mul(Pf.y, Math.sin(a)))); }, spread: -4, folds: 2.2, phase: y + 1, deep: 2.0, wind: Q.wind, seed: 5 + y, floor: 1, insideDk: 0.06, hem: y > 0 ? [0.62, 0.9, 0.7, 1, 0.82, 0.94, 0.58, 0.8] : [0.8, 0.6, 0.95, 0.78, 1, 0.68, 0.9, 0.64] });
}

const grow = (o: Court, k: number): Court => {
  if (k === 1) return o;
  for (const t of o.tris) t.p = t.p.map((p) => mul(p, k)) as [V3, V3, V3];
  for (const m of o.marks) m.p = mul(m.p, k);
  for (const e of o.fires) { e.p = mul(e.p, k); e.r *= k; }
  for (const e of o.hearths) e.p = mul(e.p, k);
  return o;
};
/** One of them, at a pose, for side `v`; `t`: seconds, for what never stands still. */
export function court(kind: Kind, v: number, P: Pose = STANDS[kind], t = 0): Court {
  const o = new Court(v, GROW[kind]);
  if (kind === 'giant') theGiant(o, GIANT, t);
  else if (kind === 'a' || kind === 'b' || kind === 'c') ofHerGuard(o, P, t, kind);
  else ({ blade: theBlade, claws: theClaws, spear: theSpear, guard: theGuard })[kind](o, P, t);
  return grow(o, GROW[kind]);
}
/** One of them seen from side `v` (dead_solid.ts SIDES: 0 front right, 1 back right, 2 front left, 3 back left, then the four between). */
export const paintCourt = (kind: Kind, v: number, P?: Pose, t = 0, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } => paintSoft(court(kind, v, P, t), v, COURT_LOOK, how);
