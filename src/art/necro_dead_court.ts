// THE NECROMANCER'S DEAD COURT (the brief of 26 December 2026): her skeletons on THE SAME BONES as the game's own (dead_bones.ts `solve`: where every joint is) and by
// THE SAME PAINTER as the champion and the golem the owner picked (picked_solid.ts); nothing of the enemy's is changed here. They belong to a hero, so they wear one step more.
// WHO THEY ARE: the court of a cold queen, dead as long as she has reigned. WHERE: under her feet. WHAT OF: thin old bone; torn black cloth lined with wine; dull old silver;
// and what is left of the dragon whose skull she wears: its ribs, talons, fangs and scales.
//   blade   a curved sword cut out of a dragon's rib, held low; one shoulder under scales, half a black cape hanging from it; a crack across his skull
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
import { Figure, add, clamp, cross, dot, hash, len, lerp3, mul, noise, norm, paintPicked, plus, step, sub } from './picked_solid';
import type { Look, Touch, V3 } from './picked_solid';

const TAU = Math.PI * 2;
/** One of them while he is built: from which side he will be seen, how much larger he will be made. */
class Court extends Figure { constructor(readonly view: number, readonly size: number) { super(); } }
type F3 = readonly [V3, V3, V3];
const f3 = (F: Fr): F3 => [F.x, F.y, F.z];

// --- WHAT THEY ARE MADE OF: seven tones each, the dark first; the colour turns as it darkens ----------------------------------------------------------
export const enum C { Bone, Dragon, Cloth, Wine, Silver, Scale, Cord, Iron, Void, Light, Lit, Horn, Wood, Air }
const rgb = (s: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as [number, number, number];
const ramp = (...s: string[]): [number, number, number][] => s.map(rgb);
export const COURT_RAMPS = [
  /* bone   */ ramp('#241c4a', '#43386a', '#6f6190', '#a593a8', '#d6c5b0', '#f3e7c8', '#fffcec'),
  /* dragon */ ramp('#251837', '#4b3149', '#7d5752', '#b18a5e', '#dab981', '#f4deaa', '#fff5d8'),
  /* cloth  */ ramp('#080618', '#100c26', '#1b1636', '#2c254d', '#433a68', '#655c8c', '#a19ac0'),
  /* wine   */ ramp('#1c0620', '#390c2e', '#5e1539', '#8b2246', '#b8384f', '#da6262', '#f6a48c'),
  /* silver */ ramp('#141634', '#2b3053', '#4b5479', '#7682a0', '#a7b4c6', '#d9e4ea', '#ffffff'),
  /* scale  */ ramp('#080c28', '#101b40', '#1a2f58', '#2b4a74', '#477396', '#7ea9bc', '#d2eae6'),
  /* cord   */ ramp('#170f2a', '#2b1b3a', '#46304c', '#694a58', '#8d6b62', '#b69474', '#dcc296'),
  /* iron   */ ramp('#121132', '#20204a', '#343560', '#4c4f7c', '#6a7098', '#98a2bc', '#dce6ec'),
  /* void   */ ramp('#0c0920', '#0c0920', '#100c28', '#15102f', '#1a1438', '#20193f', '#261e47'),
  /* light  */ ramp('#0a3a5c', '#0f6484', '#189cb8', '#28d8ea', '#74f2f4', '#c8fffa', '#ffffff'),
  /* lit    */ ramp('#10193f', '#13365e', '#18617f', '#2696ab', '#58ccd0', '#a6f0e6', '#ecfffa'),
  /* horn   */ ramp('#0b0920', '#17132f', '#292342', '#443a56', '#6f6272', '#aa9c98', '#efe4d2'),
  /* wood   */ ramp('#130d22', '#241930', '#3e2b3e', '#5e444c', '#866660', '#b4937a', '#e2cba6'),
  /* air    */ ramp('#2a3a5e', '#3c5a7a', '#5a86a0', '#84b4c2', '#b4d8da', '#dcf2ec', '#ffffff'),
];
const INK = rgb('#0f0b2a');
/** Every colour of theirs in one list: 0 nothing, 1 the seam, 2 the friend's edge of light, then the stuffs, seven by seven. */
export const COURT_PALETTE: readonly (readonly [number, number, number, number])[] = [[0, 0, 0, 0], [...INK, 255], [34, 208, 224, 140], ...COURT_RAMPS.flatMap((r) => r.map((c) => [c[0], c[1], c[2], 255] as const))];
const FIRST = 3;
export const COURT_LOOK: Look = {
  stuffs: [
    /* bone   */ { base: 0.3, gain: 0.575 },
    /* dragon */ { base: 0.29, gain: 0.52, shine: 0.08 },
    /* cloth  */ { base: 0.2, gain: 0.56 },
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
  ],
  ink: 1, rim: 2, voids: [C.Void], ember: C.Lit, unlit: [C.Void, C.Light, C.Air],
  index: (m, t) => FIRST + m * 7 + t,
};

export type Kind = 'blade' | 'claws' | 'spear' | 'guard' | 'giant';
/** How much larger than the enemy's plain dead each is. */
export const GROW: Record<Kind, number> = { blade: 1.14, claws: 1.12, spear: 1.16, guard: 1.24, giant: 1 };

// --- THE BONES ---------------------------------------------------------------------------------------------------------------------------------------
/** Old bone: a stain here and there, now and then a crack that follows it, its ends worn bright. */
const boned = (seed: number, long: number, crack = 0.5) => (u: number, v: number): Touch | null => {
  if (hash(seed) > 0.5 && Math.abs(u - long * crack - (v - 0.5) * 3) < 0.4 && v > 0.2 && v < 0.72) return { dk: -0.28 };
  return { dk: (Math.min(u, long - u) < 1.5 ? 0.06 : 0) + (noise(u * 0.5 + seed, v * 4, 3) > 0.72 ? -0.11 : 0) };
};
/** A long bone: a head at each end, thinnest a little past its middle, bowed a little toward `bow`. */
function longBone(o: Figure, s: number, a: V3, b: V3, r: number, ka = 1.6, kb = 1.55, bow: V3 = [0, 0, 0]): void {
  const p = (k: number): V3 => add(lerp3(a, b, k), mul(bow, Math.sin(k * Math.PI)));
  o.tube(s, [a, p(0.1), p(0.21), p(0.52), p(0.8), p(0.91), b], [r * ka, r * ka * 0.92, r * 1.04, r * 0.82, r * 1.0, r * kb * 0.94, r * kb]);
}

/** A line one dot broad on a skin, dot by dot from point to point. */
function line(o: Court, s: number, pts: readonly V3[], n: V3, m: number, tone: number, shift: readonly [number, number] = [0, 0], through = 1.2): void {
  const S = SIDES[o.view], had = new Set<string>(), across: V3 = [S.f[0] * 0.866 / o.size, S.l[0] * 0.866 / o.size, 0];
  for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k <= 12; k++) {
    const p0 = lerp3(pts[i], pts[i + 1], k / 12), p = add(add(p0, mul(across, shift[0])), [0, 0, -shift[1] / o.size]), x = Math.round((p[0] * S.f[0] + p[1] * S.l[0]) * 1.1547 * o.size - 0.5), y = Math.round(((p[0] * S.f[1] + p[1] * S.l[1]) * 0.57735 - p[2]) * o.size - 0.5);
    if (had.has(`${x},${y}`)) continue;
    had.add(`${x},${y}`); o.mark(s, p, m, tone, { n, through });
  }
}
/** WHAT IS SAID OF A SKULL: the crack across it, how its light burns (0 to 2), whose stains. */
export interface Face { crack?: boolean; glow: number; stained?: number }
/** A SKULL'S SHAPE, ring on ring from the crown to the teeth: how high; how far it goes ahead and behind; half its breadth, and how far ahead that is; how square its front is. */
const SKULL: readonly (readonly [z: number, front: number, back: number, half: number, mid: number, square: number])[] = [
  [13.3, 0.3, -2.4, 1.0, -1.1, 1], [12.8, 2.3, -4.4, 2.9, -1.2, 1], [11.7, 4.2, -6.0, 4.5, -1.4, 1], [10.2, 5.6, -7.0, 5.5, -1.6, 1], [8.6, 6.3, -7.3, 5.8, -1.6, 0.96], [7.5, 6.9, -7.2, 5.6, -1.2, 0.88],
  [6.7, 6.85, -7.0, 5.2, -0.6, 0.82], [5.9, 6.3, -6.6, 4.85, 0.4, 0.8], [4.8, 6.35, -5.8, 4.8, 1.2, 0.8], [3.6, 6.7, -4.4, 4.7, 2.0, 0.8], [2.4, 6.6, -2.4, 3.9, 2.8, 0.85], [1.1, 6.5, 0.2, 3.0, 3.3, 0.88], [-0.3, 6.2, 1.6, 2.7, 3.6, 0.9], [-0.9, 5.4, 2.2, 2.2, 3.7, 0.95],
];
/** Dots of a row of teeth: a dark one between two light, every second dot of the picture, whichever way he is turned. */
function teeth(o: Court, s: number, v: number, at0: (k: number) => V3, n: (k: number) => V3, dark: number, shift = 0): void {
  const S = SIDES[v];
  let last = -99;
  for (let i = 0; i <= 60; i++) {
    const p = at0(i / 60), nn = n(i / 60);
    if (dot(nn, [S.f[1] * 0.866, S.l[1] * 0.866, 0.5]) < 0.18) continue;
    const x = Math.round((p[0] * S.f[0] + p[1] * S.l[0]) * 1.1547 * o.size - 0.5);
    if (x === last || (((x + shift) % 2) + 2) % 2) continue;
    last = x;
    o.mark(s, p, C.Bone, dark, { n: nn, through: 1.5 });
  }
}
function skull(o: Court, S: Fr, J: Fr, H: Face): void {
  const P = (a: number, b: number, c: number): V3 => at(S, [a, b, c]);
  o.part = 'skull';
  const N = 48, skin = (a: number, i: number): V3 => {
    const [z, f, b, half, mid, sq] = SKULL[i], c = Math.cos(a * D), n = Math.sin(a * D), e = c > 0 ? sq : 1;
    return P(mid + Math.sign(c) * Math.abs(c) ** e * (c > 0 ? f - mid : mid - b), Math.sign(n) * Math.abs(n) ** e * half, z);
  };
  const bone = o.piece(C.Bone, 'skull', { dk: 0.01, paint: (a, z) => {
    const A = Math.abs(a);
    // (the pits: their upper edge falls toward the nose; the nose)
    const up = 6.75 + 0.02 * (A - 31), lo = 2.8 + 0.004 * (A - 31), mid = (up + lo) / 2;
    if (((A - 31.5) / 20.5) ** 4 + ((z - mid) / ((up - lo) / 2)) ** 4 < 1) return { m: C.Void, tone: 0 };
    if (z > 1.35 && z < 3.4 && A < 8.6 * (1 - (z - 1.35) / 3) && (A > 1.4 || z > 2.1)) return { m: C.Void, tone: 0 };
    // (the hollow of the temple; the ridge over the eyes; old stains)
    if (A > 52 && A < 88 && z > 4.6 && z < 7.6) return { dk: -0.1 };
    if (z > 6.5 && z < 7.6 && A < 48) return { dk: 0.1 };
    if (Math.abs(z - 9.8 - 0.4 * Math.sin(a * 0.3)) < 0.28 && A > 100) return { dk: -0.16 };
    return noise(a * 0.05 + (H.stained ?? 0), z * 0.6, 5) > 0.75 ? { dk: -0.08 } : null;
  } });
  o.net(bone, [...SKULL].reverse().map((_, i) => Array.from({ length: N + 1 }, (_2, j) => skin(-180 + (360 * j) / N, SKULL.length - 1 - i))), (i, j) => [-180 + (360 * j) / N, SKULL[SKULL.length - 1 - i][0]], { closed: true });
  if (H.crack) {
    // THE CRACK: from over his left eye up and back over the crown, one branch, a splinter gone out of it
    const at2 = (a: number, z: number): V3 => { let i = 0; while (i < SKULL.length - 2 && SKULL[i + 1][0] > z) i++; const k = clamp((SKULL[i][0] - z) / (SKULL[i][0] - SKULL[i + 1][0])); return lerp3(skin(a, i), skin(a, i + 1), k); };
    const main: V3[] = [[24, 7.0], [33, 8.2], [27, 9.2], [43, 10.2], [39, 11.1], [66, 12.0], [84, 12.5]].map(([a, z]) => at2(a, z)), twig: V3[] = [[27, 9.2], [16, 10.0], [19, 10.9]].map(([a, z]) => at2(a, z)), n = norm(add(add(mul(S.x, 0.55), mul(S.y, 0.6)), mul(S.z, 0.6)));
    line(o, bone, main, n, C.Bone, 6, [1, 1]);
    line(o, bone, main, n, C.Void, 0); line(o, bone, twig, n, C.Bone, 1);
    line(o, bone, [at2(43, 10.2), at2(52, 9.9)], n, C.Void, 0);
  }
  // (the cheekbones: out from beside the nose, back to the ear, the hollow of the cheek under them)
  for (const y of [1, -1]) {
    const c = o.piece(C.Bone, 'skull', { dk: 0.1 });
    o.tube(c, [P(5.7, y * 2.9, 2.75), P(4.6, y * 4.5, 2.6), P(2.6, y * 5.4, 3.1), P(-0.4, y * 5.4, 4.0)], [0.75, 0.85, 0.75, 0.45]);
  }
  // (the light deep in each pit: two dots, the one toward the nose its hot heart)
  if (H.glow > 0.05) for (const y of [1, -1]) {
    const n = norm(add(S.x, mul(S.y, y * 0.45))), p = P(6.2, y * 2.55, 4.55), wide = H.glow > 1.4 ? 3 : 2;
    o.mark(bone, p, C.Light, H.glow > 0.5 ? 3 : 1, { n, w: wide, h: H.glow > 1.4 ? 2 : 1, eye: 2, through: 2.6, on: C.Void });
    if (H.glow > 0.5) o.mark(bone, add(p, mul(S.y, -y * 0.45)), C.Light, 5, { n, through: 2.8, on: C.Void });
  }
  teeth(o, bone, o.view, (k) => P(6.45 - 1.9 * (2 * k - 1) ** 2, (2 * k - 1) * 2.75, -0.25), (k) => norm(add(S.x, mul(S.y, (2 * k - 1) * 1.1))), 1);
  // THE JAW, hanging by itself
  o.part = 'jaw';
  const Q = (a: number, b: number, c: number): V3 => at(J, [a, b, c]);
  const jw = o.piece(C.Bone, 'jaw', { dk: -0.02 });
  o.tube(jw, [Q(-1.2, 4.3, 1.3), Q(-0.8, 4.3, -1.0), Q(0.6, 3.9, -2.5), Q(2.8, 2.8, -3.0), Q(4.3, 1.4, -3.2), Q(4.7, 0, -3.25), Q(4.3, -1.4, -3.2), Q(2.8, -2.8, -3.0), Q(0.6, -3.9, -2.5), Q(-0.8, -4.3, -1.0), Q(-1.2, -4.3, 1.3)], [0.6, 0.85, 0.95, 1.0, 1.1, 1.15, 1.1, 1.0, 0.95, 0.85, 0.6]);
  teeth(o, jw, o.view, (k) => Q(5.5 - 1.9 * (2 * k - 1) ** 2, (2 * k - 1) * 2.4, -2.5), (k) => norm(add(J.x, mul(J.y, (2 * k - 1) * 1.1))), 1, 1);
}

/** THE CAGE: five ribs a side, out of the backbone, round and down to the breastbone, the lowest short of it; the cold light low inside, on their inner sides. */
const RIBS: readonly (readonly [z: number, half: number, deep: number, gap: number, drop: number])[] = [[13.0, 3.9, 2.7, 0.3, 1.2], [10.5, 5.5, 3.8, 0.28, 1.9], [7.4, 6.3, 4.4, 0.32, 2.3], [4.3, 6.0, 4.3, 0.66, 2.4], [1.6, 5.0, 3.6, 1.35, 1.7]];
interface Cage { life: number; broken?: readonly [rib: number, side: number, from: number]; t?: number }
function cage(o: Figure, Cf: Fr, Pf: Fr, H: Cage): void {
  const F = f3(Cf), K = (a: number, b: number, c: number): V3 => at(Cf, [a, b, c]);
  // THE BACKBONE: each joint a drum with its spur behind; a sound curve from the hips up to the neck
  o.part = 'spine';
  const low = at(Pf, [-1.5, 0, 2.6]), top = K(-0.6, 0, 15.0), mid1 = K(-2.2, 0, 1.0), mid2 = K(-3.3, 0, 9);
  const bez = (k: number): V3 => { const a = (1 - k) ** 3, b = 3 * k * (1 - k) ** 2, c = 3 * k * k * (1 - k), d = k ** 3; return add(add(mul(low, a), mul(mid1, b)), add(mul(mid2, c), mul(top, d))); };
  const N = 9;
  for (let i = 0; i < N; i++) {
    const k = (i + 0.4) / N, c = bez(k), t = norm(sub(bez(k + 0.04), bez(k - 0.04))), f = norm(sub(F[0], mul(t, dot(F[0], t))));
    const v = o.piece(C.Bone, 'spine', { dk: i % 2 ? -0.06 : 0.02 });
    o.tube(v, [add(c, mul(t, -0.62)), c, add(c, mul(t, 0.62))], [1.4, 1.05, 1.4], { n: 9 });
    const p = o.piece(C.Bone, 'spur', { dk: 0.05 });
    o.tube(p, [add(c, mul(f, -0.9)), add(add(c, mul(f, -2.2)), mul(t, -0.8))], [0.7, 0.45], { n: 6 });
  }
  o.part = 'cage';
  RIBS.forEach(([z, W, Dp, gap, drop], i) => {
    for (const y of [1, -1]) {
      const n = 14, pts: V3[] = [], r: number[] = [];
      for (let k = 0; k <= n; k++) {
        // (from its front end, `gap` short of the breastbone, round to the backbone)
        const th = gap + ((Math.PI - gap) * k) / n, up = (1 + Math.cos(th)) / 2;
        pts.push(K(Dp * Math.cos(th) - 0.1, y * (W * Math.sin(th) + 0.35), z - drop * up + 0.5 * Math.sin(th)));
        r.push(0.88 - 0.16 * Math.abs(k / n - 0.45) + (k === 0 ? -0.18 : 0));
      }
      const cut = H.broken && H.broken[0] === i && H.broken[1] === y ? H.broken[2] : 0;
      let L = 0; for (let k = cut; k < n; k++) L += len(sub(pts[k + 1], pts[k]));
      const s = o.piece(C.Bone, 'ribs', { dk: i === 0 ? 0 : 0.08, paint: (u) => (Math.abs(u - L * (0.32 + 0.1 * i)) < 0.45 && (i + y) % 3 === 0 ? { dk: -0.18 } : null) });
      o.tube(s, pts.slice(cut), r.slice(cut), { n: 8 });
    }
  });
  const st = o.piece(C.Bone, 'breast', { dk: 0.04, paint: (u) => (Math.abs(((u + 0.4) % 2.6) - 1.3) < 0.36 ? { dk: -0.18 } : null) });
  o.tube(st, [K(2.8, 0, 12.6), K(3.7, 0, 10.2), K(4.35, 0, 7.4), K(4.5, 0, 4.9), K(4.35, 0, 3.9)], [1.35, 1.05, 0.95, 0.9, 0.45], { flat: [F[0], 0.7] });
  for (const y of [1, -1]) {
    const c = o.piece(C.Bone, 'collar', { dk: 0.09 });
    o.tube(c, [K(3.2, y * 0.9, 12.9), K(3.3, y * 3.0, 13.5), K(1.6, y * 5.6, 13.7), K(0.2, y * 7.2, 13.3)], [0.95, 0.7, 0.7, 1.0]);
    const b = o.piece(C.Bone, 'blade', { paint: (_, v) => (v > 0.42 && v < 0.62 ? { dk: 0.14 } : v < 0.42 ? { dk: -0.07 } : null) });
    o.lump(b, K(-3.9, y * 4.2, 9.8), [norm(add(F[0], mul(F[1], y * 0.35))), F[1], norm(add(F[2], mul(F[1], y * -0.18)))], [0.7, 2.4, 3.3]);
  }
  // THE COLD LIGHT, low in the cage: a small flame standing on nothing; what faces it takes its colour
  if (H.life > 0.05) {
    const g = H.life, t = (H.t ?? 0) * TAU, c = K(0.9, 0, 3.7);
    o.fires.push({ p: K(0.8, 0, 4.6), r: 11.5, k: 0.92 * g });
    for (const [dx, dy, tall, r, hot] of [[-0.5, 0.9, 3.6, 1.15, 2], [-0.4, -1.0, 3.0, 1.05, 2], [0.5, 0, 5.2, 1.35, 4]] as const) {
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
function leg(o: Figure, F: Places, side: 'L' | 'R', seed: number): void {
  const y = side === 'L' ? 1 : -1, hip = F[`thigh${side}`].o, knee = F[`shin${side}`].o, foot = F[`foot${side}`], ankle = foot.o, fw = foot.x, out = mul(foot.y, y);
  o.part = `thigh${side}`;
  const t = norm(sub(knee, hip)), ahead = norm(sub(fw, mul(t, dot(fw, t))), fw);
  const th = o.piece(C.Bone, `leg${side}`, { paint: boned(seed, LONG.thigh, 0.55) });
  longBone(o, th, hip, add(knee, mul(t, -0.6)), 0.98, 1.6, 1.7, mul(ahead, 0.5));
  // (the head of the thigh in its socket; the two knuckles over the shin)
  const cond = o.piece(C.Bone, `leg${side}`, { dk: 0.03 });
  o.lump(cond, add(knee, mul(t, -0.2)), [ahead, norm(cross(t, ahead)), t], [1.55, 1.95, 1.1], { nu: 14, nv: 8 });
  const cap = o.piece(C.Bone, `knee${side}`, { dk: 0.1 });
  o.lump(cap, add(knee, add(mul(ahead, 1.6), mul(t, -0.5))), [ahead, norm(cross(t, ahead)), t], [0.75, 1.15, 1.3], { nu: 12, nv: 8 });
  o.part = `shin${side}`;
  const s = norm(sub(ankle, knee)), sa = norm(sub(fw, mul(s, dot(fw, s))), fw), so = norm(cross(s, sa)), sideOut = dot(so, out) > 0 ? so : mul(so, -1);
  const tib = o.piece(C.Bone, `leg${side}`, { paint: boned(seed + 5, LONG.shin, 0.42) });
  longBone(o, tib, add(knee, mul(s, 1.0)), add(ankle, mul(s, -0.3)), 0.9, 1.75, 1.35, mul(sa, 0.35));
  const fib = o.piece(C.Bone, `leg${side}`, { dk: -0.08, bold: 1.15 });
  const off = add(mul(sideOut, 1.5), mul(sa, -1.35));
  o.tube(fib, [add(add(knee, mul(s, 1.7)), mul(off, 0.8)), add(add(knee, mul(s, 5.6)), mul(off, 1.3)), add(add(ankle, mul(s, -1)), mul(off, 0.65))], [0.75, 0.5, 0.75]);
  o.part = `foot${side}`;
  const G = (a: number, b: number, c: number): V3 => at(foot, [a, b * y, c]);
  const h = o.piece(C.Bone, o.part, { dk: 0.02 });
  o.tube(h, [G(-2.1, 0, -1.3), G(-0.5, 0, -0.6), G(1.7, 0, -0.35)], [1.05, 1.35, 1.05]);
  for (let i = 0; i < 4; i++) {
    const w = i - 1.5, toe = o.piece(C.Bone, o.part, { dk: i % 2 ? -0.2 : 0.05 }), L = 6.6 - Math.abs(i - 1) * 0.55;
    o.tube(toe, [G(1.4, w * 0.75, -0.6), G(3.6, w * 1.05 + 0.1, -0.75), G(4.7, w * 1.2 + 0.1, -1.15), G(L, w * 1.35 + 0.15, -1.75)], [0.72, 0.6, 0.72, 0.5], { n: 7 });
  }
}

/** One arm: the upper bone, the two of the forearm, and a hand: closed round what it holds (`grip`: its middle, the way of the haft, thumb end first), or hanging open. */
interface Grip { p: V3; way: V3 }
function arm(o: Figure, F: Places, side: 'L' | 'R', seed: number, grip?: Grip, curl = 0.5, turn = 55, drop = 0.7, long = 1.06): void {
  const y = side === 'L' ? 1 : -1, sh = F[`arm${side}`].o, el = F[`fore${side}`].o, wr0 = at(F[`fore${side}`], [0, 0, LONG.armFore * long]), chest = F.chest;
  o.part = `arm${side}`;
  const up = o.piece(C.Bone, `arm${side}`, { paint: boned(seed, LONG.armUp, 0.5) });
  longBone(o, up, sh, el, 0.92, 1.7, 1.55);
  o.part = `fore${side}`;
  const fore = norm(sub(wr0, el), [0, 0, -1]);
  const T = grip ? grip.way : norm(sub(chest.x, mul(fore, dot(chest.x, fore)))), across = sub(fore, mul(T, dot(fore, T)));
  const H = grip ? (len(across) > 0.25 ? norm(across) : norm(cross(T, chest.y))) : fore, Bk = side === 'L' ? cross(T, H) : cross(H, T);
  const hand = grip ? grip.p : wr0, wrist = grip ? add(add(hand, mul(H, -2.2)), mul(Bk, 0.7)) : wr0;
  const f2 = norm(sub(wrist, el)), apart = norm(cross(f2, Math.abs(dot(f2, chest.y)) > 0.8 ? [0, 0, 1] : chest.y)), sd = norm(add(apart, mul(norm(cross(f2, apart)), 0.6)));
  // (its two bones: the dark between them)
  const rd = o.piece(C.Bone, `fore${side}`, { paint: boned(seed + 9, LONG.armFore, 0.55) }), ul = o.piece(C.Bone, `fore${side}`, { dk: -0.07, bold: 1.1 });
  o.tube(rd, [add(el, mul(sd, 0.3)), add(lerp3(el, wrist, 0.18), mul(sd, 0.8)), add(lerp3(el, wrist, 0.55), mul(sd, 1.15)), add(wrist, mul(sd, 0.5))], [1.15, 0.72, 0.66, 0.95]);
  o.tube(ul, [add(el, mul(f2, -1.1)), add(lerp3(el, wrist, 0.16), mul(sd, -0.8)), add(lerp3(el, wrist, 0.55), mul(sd, -1.15)), add(wrist, mul(sd, -0.55))], [1.2, 0.7, 0.55, 0.72]);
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
    const b = add(a, add(mul(fall, 2.4 * q), add(mul(th0, w * 0.45), mul(pal, 0.35 * curl)))), c = add(b, add(mul(fall, 2.0 * q * (1 - 0.3 * curl)), add(mul(pal, 1.2 * curl), mul(th0, w * 0.1)))), d = add(c, add(mul(fall, 1.5 * q * (1 - 0.6 * curl)), mul(pal, 1.5 * curl)));
    o.tube(f, [a, b, c, d], [0.7, 0.72, 0.62, 0.32], { n: 6 });
  }
  const th = o.piece(C.Bone, `thumb${side}`, { dk: 0.06 });
  o.tube(th, [add(wrist, mul(th0, 1.0)), add(add(wrist, mul(th0, 3.0)), mul(fall, 1.6)), add(add(wrist, mul(th0, 3.5)), add(mul(fall, 3.6), mul(pal, 0.8)))], [0.66, 0.68, 0.4], { n: 6 });
}

// --- WHAT THEY WEAR ----------------------------------------------------------------------------------------------------------------------------------
/** ONE GREAT SCALE of the dragon, as it lay on its back: a broad hard leaf, a keel down it, the rings it grew by, its rim worn pale; `on(u, v, out)`: where a place of it lies (u: across, -1 to 1; v: down). */
function scute(o: Figure, group: string, on: (u: number, v: number, out: number) => V3, dk: number, keel = 1.5, point = 0.42): void {
  const U = [-1, -0.82, -0.55, -0.28, -0.08, 0.08, 0.28, 0.55, 0.82, 1], V = [0, 0.2, 0.4, 0.58, 0.74, 0.88, 1], end = (u: number): number => 1 - point * Math.abs(u) ** 1.35;
  const s = o.piece(C.Scale, group, { dk, paint: (u, v) => {
    const A = Math.abs(u), q = v / end(u);
    if (q > 0.86 || A > 0.93) return { dk: 0.24 };
    if (Math.abs(q - 0.72) < 0.075 && A > 0.12) return { dk: -0.14 };
    if (Math.abs(q - 0.44) < 0.07 && A > 0.14) return { dk: -0.1 };
    return { dk: (v < 0.2 ? -0.1 : 0) + (A < 0.1 ? 0.16 : 0) };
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
  const A = F[`fore${side}`], L = LONG.armFore * 1.06, s = o.piece(C.Silver, `cuff${side}`, { dk: -0.04, paint: (u, v) => (noise(u * 1.3 + 4, v * 6, 11) > 0.72 ? { dk: -0.2 } : Math.abs(u - (b - a) * L * 0.5) < 0.42 ? { dk: -0.26 } : null) });
  o.part = `fore${side}`;
  const z = (k: number): V3 => at(A, [0, 0, L * (a + (b - a) * k)]);
  o.tube(s, [z(0), z(0.12), z(0.2), z(0.8), z(0.88), z(1)], [r * 1.12, r * 1.16, r * 0.96, r * 0.86, r * 1.02, r], { n: 12 });
}
/** The brooch that holds a cape: a silver ring, a chip of dark scale in it. */
function brooch(o: Figure, c: V3, Ch: Fr, r = 1.7): void {
  const f = norm(add(mul(Ch.x, 1), mul(Ch.z, 0.35))), s = o.piece(C.Silver, 'brooch', { dk: 0.1 }), g = o.piece(C.Scale, 'brooch', { dk: 0.06 }), u = norm(cross(Ch.z, f)), w = cross(f, u);
  o.part = 'cape';
  o.tube(s, Array.from({ length: 11 }, (_, i) => add(c, add(mul(u, Math.cos((i / 10) * TAU) * r), mul(w, Math.sin((i / 10) * TAU) * r)))), Array(11).fill(0.72), { n: 6, caps: false });
  o.lump(g, c, [f, u, w], [0.7, r, r], { nu: 10, nv: 6 });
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
      const p = add(add(add(along2(s), [0, 0, -k * H.long]), mul(n, H.deep * k ** 0.7 + f * (0.25 + 1.35 * k))), add(mul(side, (s - 0.5) * H.spread * k), mul(H.wind, k * k * H.long * 0.5)));
      const q = H.on ? H.on(p, k) : p;
      return [q[0], q[1], Math.max(H.floor ?? 0.5, q[2])] as V3;
    }));
  }
  const left = (x: number): number => { const y = clamp(x) * (H.hem.length - 1), i = Math.min(H.hem.length - 2, Math.floor(y)), t = y - i; return H.hem[i] + (H.hem[i + 1] - H.hem[i]) * (t < 0.28 ? 0 : t > 0.72 ? 1 : (t - 0.28) / 0.44); };
  const s = o.piece(H.m ?? C.Cloth, H.group, { inside: H.inside ?? C.Wine, insideDk: H.insideDk ?? 0.04, paint: (x, k) => {
    const e = left(x);
    if (k > e) return { gone: true };
    for (const [hx, hk, rx, rk] of H.holes ?? []) { const q = Math.hypot((x - hx) / rx, (k - hk) / rk) + 0.35 * (noise(x * 40, k * 40, 5) - 0.5); if (q < 0.8) return { gone: true }; if (q < 1.25 && k > hk) return { dk: 0.14 }; }
    const rub = noise(x * 13 + H.seed, k * 5, 17);
    return { dk: (k > e - 0.05 ? 0.12 : 0) + (rub > 0.74 ? 0.06 : rub < 0.2 ? -0.06 : 0) - 0.06 * step(0.5, 1, k) };
  } });
  o.net(s, rows, (i, j) => [j / N, i / R]);
  return rows;
}

/** THE SWORD: one rib of the dragon, cut and ground along its outer curve; the knuckle it once turned on is the pommel; a silver collar, a grip wound with cord. */
export const RIB_SWORD = { long: 27.5, bow: 9.4 } as const;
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
    // (the grain of it, long streaks; the groove a rib has within; the stain toward the grip)
    if (Math.abs(a - 0.62) < 0.09 && k > 0.06 && k < 0.74) return { dk: -0.26 };
    return { dk: (noise(u * 0.2 + 3, a * 9, 21) > 0.66 ? -0.1 : 0) - (k < 0.2 ? 0.12 : 0) + 0.1 * k };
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

/** WHERE HIS JOINTS ARE: the enemy's own bones and sums (dead_bones.ts `solve`: the hips, the chest on them, the skull on that; elbows and knees found from where hand and foot are put), and
 * what of them is his alone: a longer waist, a neck that carries the skull ahead, broader shoulders, longer arms and legs. */
interface Frame { waist: number; neck: readonly [ahead: number, up: number]; wide: number; arm: number }
function joints(P: Pose, B: Frame): Places {
  const all = turned({ ...WORLD, o: [0, 0, -P.sunk] }, [P.fall[2], P.fall[3], 0], P.fall[0], P.fall[1], 0), root: Fr = { ...all, o: at(all, [-P.fall[2], -P.fall[3], 0]) };
  const pelvis = turned(root, add([0, 0, LONG.hipU], P.hip), ...P.hips), chest = turned(pelvis, [0, 0, 3.6 + B.waist], ...P.chest);
  const skull = turned(chest, [0.8 + B.neck[0], 0, 14.6 + B.neck[1]], ...P.head), out = { skull, jaw: turned(skull, [1.6, 0, 2.6], P.jaw, 0, 0), chest, pelvis } as Places, up = LONG.armUp * B.arm, fo = LONG.armFore * B.arm;
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1, top = at(chest, [0, y * B.wide, 12.4]), fist = reach(top, at(root, s === 'L' ? P.handL : P.handR), up + fo - 0.1), el = bend(top, fist, up, fo, way(root, s === 'L' ? P.elbowL : P.elbowR));
    out[`arm${s}`] = along(top, sub(el, top), way(root, [1, 0, 0]));
    out[`fore${s}`] = along(el, sub(fist, el), way(root, [1, 0, 0]));
    const hip = at(pelvis, [0, y * LONG.hipOut, -0.6]), foot = reach(hip, at(root, s === 'L' ? P.footL : P.footR), LONG.thigh + LONG.shin - 0.05), kn = bend(hip, foot, LONG.thigh, LONG.shin, way(root, s === 'L' ? P.kneeL : P.kneeR));
    out[`thigh${s}`] = along(hip, sub(kn, hip), way(root, [1, 0, 0]));
    out[`shin${s}`] = along(kn, sub(foot, kn), way(root, [1, 0, 0]));
    out[`foot${s}`] = { ...turned(turned(root, [0, 0, 0], 0, 0, s === 'L' ? P.outL : P.outR), [0, 0, 0], s === 'L' ? P.toeL : P.toeR, 0, 0), o: foot };
  }
  out.arms = along(at(out.foreR, [0, 0, fo + 1.2]), way(root, P.sword), way(root, P.edge));
  return out;
}

// --- THE FIVE ----------------------------------------------------------------------------------------------------------------------------------------
/** THE BLADE, STANDING: his right foot and his sword hand a little ahead, the shoulder with the scales behind and lower; knees bent, his skull pushed out before him; the sword hangs, its point near the floor. */
const LOW = norm([0.2, -0.36, -0.91]);
export const BLADE: Pose = {
  ...STAND, hip: [-0.8, 0.4, -2.8], hips: [5, 5, 10], chest: [8, 6, 15], head: [-28, -9, -15], jaw: 17,
  handR: [6.2, -13.2, 20.2], handL: [0.2, 16.4, 21.4], elbowR: [-1, -0.5, 0.1], elbowL: [-1, 0.15, 0], footR: [3.4, -5.6, LONG.ankle], footL: [-3.6, 5.6, LONG.ankle], outR: -14, outL: 30, toeR: 0,
  sword: LOW, edge: flat(LOW),
};
export const STANDS: Record<Kind, Pose> = { blade: BLADE, claws: BLADE, spear: BLADE, guard: BLADE, giant: BLADE };

function theBlade(o: Court, P: Pose, t: number): void {
  const F = joints(P, { waist: 2.0, neck: [1.0, 2.7], wide: 8.2, arm: 1.06 }), Ch = F.chest, Pf = F.pelvis;
  leg(o, F, 'L', 3); leg(o, F, 'R', 11);
  hips(o, Pf);
  cage(o, Ch, Pf, { life: P.glow, broken: [2, -1, 4], t });
  skull(o, F.skull, F.jaw, { crack: true, glow: P.glow });
  arm(o, F, 'L', 21, undefined, 0.45, 50);
  arm(o, F, 'R', 27, { p: F.arms.o, way: F.arms.z });
  ribSword(o, F.arms.o, F.arms.z, F.arms.x);
  scaledShoulder(o, F, 'L', 0.98);
  cuff(o, F, 'R', 0.42, 0.74);
  brooch(o, at(Ch, [2.6, 5.2, 13.6]), Ch);
  // HALF A CAPE, from under the plate: round behind the shoulder, over the blade bone to the backbone
  const K = (a: number, b: number, c: number): V3 => at(Ch, [a, b, c]);
  o.part = 'cape';
  hang(o, { group: 'cape', top: [K(-5.2, -3.4, 13.0), K(-6.0, 1.0, 13.8), K(-5.8, 5.4, 13.6), K(-4.2, 9.2, 12.8), K(-1.6, 11.2, 11.6)], long: 36, out: (s) => norm(add(mul(Ch.y, -0.3 + s * 0.9), mul(Ch.x, -1 + s * 0.35))), spread: -9, folds: 2.3, phase: 0.2, deep: 3.0, wind: P.wind, seed: 3, floor: 1.2, insideDk: 0.08, on: lyingOn(F),
    hem: [0.55, 0.78, 0.66, 0.88, 0.74, 0.93, 0.81, 1, 0.86, 0.96, 0.79, 0.9, 0.72], holes: [[0.3, 0.62, 0.045, 0.055], [0.7, 0.8, 0.035, 0.05]] });
}

const grow = (o: Figure, k: number): Figure => {
  if (k === 1) return o;
  for (const t of o.tris) t.p = t.p.map((p) => mul(p, k)) as [V3, V3, V3];
  for (const m of o.marks) m.p = mul(m.p, k);
  for (const e of o.fires) { e.p = mul(e.p, k); e.r *= k; }
  for (const e of o.hearths) e.p = mul(e.p, k);
  return o;
};
/** One of them, at a pose, for side `v`; `t`: seconds, for what never stands still. */
export function court(kind: Kind, v: number, P: Pose = STANDS[kind], t = 0): Figure {
  const o = new Court(v, GROW[kind]);
  theBlade(o, P, t);
  return grow(o, GROW[kind]);
}
/** One of them seen from side `v` (dead_solid.ts SIDES: 0 front right, 1 back right, 2 front left, 3 back left, then the four between). */
export const paintCourt = (kind: Kind, v: number, P?: Pose, t = 0, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } => paintPicked(court(kind, v, P, t), v, COURT_LOOK, how);
