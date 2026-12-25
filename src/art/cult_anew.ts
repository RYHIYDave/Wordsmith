// THE CULT ANEW: the cultist, the knife man and the priest, people in robes. Behind the game's CULT_ANEW, off (godot/scripts/cult_anew.gd);
// nothing of the game imports this but its bake and its pictures (tools/cult_look.ts, tools/godot_bake_cult.ts). Built in their own lengths as
// the dunes' figures are (desert_kit.ts: `f` forward, `l` to the left, `u` up, a length a picture dot), lit by art/cult_light.ts.
//
// THE CLOTH is a rig of its own: a ring of folds, ridge and valley by turns, from where it is tied to where it ends; knees and feet push it
// out, the floor stops it, and its end comes after him (`trail`, worked out from how he moves: art/cult_moves.ts).
// THREE LOOKS out of the same bones: 0 a woman, 1 an old man, 2 a huge one, his cowl torn.
import { hash, seg, jointsOf, Fig, D, TAU, clamp01, dot3, len3, lerp, lerp3, mod } from './desert_kit';
import type { Canvas, Frame, Joints, ManPose, Seg } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light, rgb } from './cult_light';
import type { Lamp, Lit, Stuff } from './cult_light';
import { FLAME, SOCKET } from './mkit';
import { greatKey, keyBlade, keyCollar, beltKeys, questKey } from './cult_keys';
import { Px } from '../engine/px';

/** (keyblade and keyflame: the temple door's two Keybearers, elites, one look each: 3 and 4) */
export type Who = 'cultist' | 'dagger' | 'priest' | 'keyblade' | 'keyflame';
export const KIN_LOOK: Partial<Record<Who, number>> = { keyblade: 3, keyflame: 4 };
/** Their canvas, bigger. */
export const KIN_CANVAS: Canvas = { w: 380, h: 330, ax: 190, ay: 220 };
export const CULT_CANVAS: Canvas = { w: 260, h: 230, ax: 130, ay: 150 };

// THE STUFFS, seven tones each, dark to light, the dark going to indigo
const VIOLET = ['#0c0826', '#190f3e', '#2b185e', '#452686', '#673caa', '#9463cc', '#cda6ee'];
const PLUM = ['#0d0722', '#1d0d38', '#341550', '#52226e', '#78398e', '#a562ae', '#dba6d2'];
const DUSK = ['#0d0828', '#1b1040', '#34205e', '#543684', '#7c56a8', '#ab88ca', '#dcc4e8'];
const DEEP = ['#06040f', '#0a0618', '#120a26', '#1e1038', '#34184c', '#5a2850', '#8a4050'];
const STOLE = ['#2a0830', '#540c46', '#8c1456', '#cc2466', '#f04a7c', '#ff859c', '#ffcabc'];
const CORD = ['#1e1432', '#3a2844', '#624858', '#92705e', '#be9870', '#e2c690', '#fff0c8'];
const SKIN = ['#1c1034', '#3c2048', '#6a3c56', '#9c686a', '#c69684', '#e4c0a4', '#fbe6cc'];
const OLDSKIN = ['#1a1236', '#36244c', '#5e4460', '#8c7076', '#b69c94', '#d8c6b4', '#f6ecd8'];
const BONE = ['#20163c', '#443460', '#756388', '#a696a6', '#d2c4bc', '#efe4d0', '#fffbee'];
const SKULLBONE = ['#24122c', '#4a2f3a', '#7c5a48', '#ac8658', '#d2b272', '#ecd89c', '#fbf2cc'];
const RAGS = ['#0e0a1e', '#1e1732', '#352a48', '#534662', '#7a6a84', '#a494a4', '#cec2c6'];
const WOOD = ['#120a1e', '#261732', '#44283e', '#6a4044', '#93624e', '#bb8a62', '#e2bc88'];
const IRON = ['#0c0a1e', '#1b1938', '#32305c', '#55548c', '#888abc', '#c2c6e4', '#fbfbff'];
const GOLD = ['#2a1030', '#5a2438', '#94483a', '#ca7a3c', '#eeae4a', '#ffd87a', '#fff6c8'];
const HAIR = [['#160818', '#2c1024', '#4c1c2c', '#743030', '#a04c38', '#c87850', '#eeb080'], ['#1c1834', '#3a3452', '#605a74', '#8c8898', '#b6b4bc', '#dcdadc', '#ffffff']];
const RAW = ['#2a0818', '#4c1024', '#7a1c30', '#a83440', '#d05850', '#ee8c74', '#ffc4a4'];

/** Each one's size on the picture: as high as he is today. */
export const SIZE: Record<Who, number> = { cultist: 1, dagger: 1.04, priest: 0.98, keyblade: 1.33, keyflame: 1.24 };

/** The great key's own iron: seen in the dark as in the light. */
export const IRON_KEY: Stuff = { tones: IRON, shine: 0.4, least: 0.44 };
export interface CuPose extends ManPose {
  /** The flame: how big (0 none, 1 what he carries, 3 what he throws), where (null: over his left palm), the way it streams on the picture,
   *  its moment (0 to 1, round), and whether it lights him. */
  fire: number;
  fireAt: V3 | null;
  stream: readonly [number, number];
  flick: number;
  /** His cowl: 0 up, 1 knocked back off his head. Its point's lag. */
  cowl: number;
  tip: V3;
  /** Where the robe's end hangs to, off from under him; its turn round him (degrees); how far it flies up from the floor. */
  trail: V3;
  whip: number;
  lift: number;
  /** The off hand flat and open (the palm up), or a fist; the other. */
  palmL: number;
  palmR: number;
  /** The knife: the way it points from his right fist; both hands on it. */
  blade: V3;
  both: number;
  /** The staff: the way it goes up from the right fist; how much of it is under the fist; the censer's hang, off from straight down. */
  staff: V3 | null;
  under: number;
  swing: V3;
  smoke: number;
  /** His eyes' fire (0 out). */
  eyes: number;
  /** Burning, 0 to 1: how far his own flame has taken him. The temple's key gone from him (it falls to the floor as he is killed). */
  burn: number;
  heap: number;
  /** All of him turned heels over head (degrees, forward), and moved: the leap; the steps his pictures carry him. */
  over: number;
  by: V3;
  /** The Keybearer's great key: from his left fist to its bow (null: it is out at the end of its chain). His fires' strength: crown, hem. */
  key: V3 | null;
  crown: number;
  hem: number;
  /** Dead: no edge of light. */
  dead: number;
}

const MAN: Frame = { hipU: 25, hipOut: 3, thigh: 13, shin: 12.2, waist: [0, 0, 28], shoulder: [0, 7, 40.5], neck: [1, 0, 43], armUp: 10.6, armFore: 10.6 };
const LOOK = [
  { wide: 0.92, deep: 0.95, arm: 0.92, hem: 0, cloth: VIOLET, tip: 1.15, skin: SKIN },
  { wide: 0.96, deep: 0.98, arm: 0.86, hem: 1, cloth: DUSK, tip: 0.8, skin: OLDSKIN },
  { wide: 1.3, deep: 1.3, arm: 1.34, hem: 2, cloth: PLUM, tip: 0, skin: SKIN },
  { wide: 1.42, deep: 1.22, arm: 1.4, hem: 1, cloth: VIOLET, tip: 1, skin: SKIN },
  { wide: 1.12, deep: 1.1, arm: 1, hem: 1, cloth: PLUM, tip: 0, skin: SKIN },
] as const;
export const manOf = (look: number): Frame => frameOf(look);
const frameOf = (look: number): Frame => ({ ...MAN, shoulder: [0, 7 * LOOK[look].wide, 40.5 + (look === 2 || look === 3 ? 1 : 0)], hipOut: look === 2 || look === 3 ? 3.8 : 3 });

/** STANDING, each his own way. */
export const REST_OF: Record<Who, CuPose> = (() => {
  const base: CuPose = {
    hip: [0, 0, -0.5], hips: [4, 0, 0], chest: [17, 0, 0], head: [-14, 0, 0], handR: [7, -8, 25], handL: [8, 19, 33], footR: [-2, -3.6, 2.2], footL: [2.5, 3.6, 2.2],
    elbowR: [-0.7, -0.8, -0.3], elbowL: [-0.5, 0.5, -0.9], fire: 1, fireAt: null, stream: [0, -1], flick: 0, cowl: 0, tip: [0, 0, 0], trail: [-1, 0, 0], whip: 0, lift: 0,
    palmL: 1, palmR: 0, blade: [0.3, 0, -1], both: 0, staff: null, under: 0, swing: [0, 0, 0], smoke: 0, eyes: 1, burn: 0, heap: 0, dead: 0, over: 0, by: [0, 0, 0], key: [0, 0, -9], crown: 1, hem: 1,
  };
  const dagger: CuPose = {
      ...base, hip: [-1, 0, -4], hips: [14, 0, 0], chest: [26, 0, -10], head: [-22, 0, 8], footR: [-6, -5, 2.2], footL: [6, 4.6, 2.2], handR: [11, -17, 25], handL: [17, 9, 24],
      elbowR: [-0.5, -0.5, -0.9], elbowL: [-0.3, 0.5, -0.9], fire: 0, palmL: 0.6, blade: norm([0.55, 0, 0.83]), trail: [-1.5, 0, 0],
  };
  return {
    cultist: base,
    dagger,
    keyblade: { ...dagger, handL: [9, 21, 37], elbowL: [-0.4, 0.7, -0.7], handR: [11, -20, 26] },
    keyflame: { ...base, handL: [9, 20, 34] },
    priest: { ...base, hip: [0, 0, 0.5], hips: [2, 0, 0], chest: [10, 0, 0], head: [-14, 0, 0], handR: [1, -17.5, 33], staff: norm([0.03, -0.05, 1]), under: 33, elbowR: [-0.4, -1, -0.5] },
  };
})();

export interface Stuffs { fig: Fig; stuff: Stuff[]; of: (s: Stuff) => number }
export function begin(yaw: number): Stuffs {
  const fig = new Fig(yaw);
  const stuff: Stuff[] = [];
  return { fig, stuff, of: (s) => { stuff.push(s); return fig.sc.mat({ ramp: ['#000', '#000', '#000', '#000', '#000'] }); } };
}

/** A SKIRT OF CLOTH, tied round `T` (a ring), hanging to a ring about `foot`: `n` folds; what is in `push` stands inside it and it goes round. */
export interface Skirt {
  top: V3; tx: V3; ty: V3; foot: V3; rx: number; ry: number; long: number; n: number; push: readonly { p: V3; r: number }[];
  fwd: V3; whip: number; ragged: number; seed: number; front?: number; flat?: number; thick?: number; bulge?: number; back?: number; skip?: (a: number) => boolean;
}
export function skirt(g: Fig, m: number, piece: string, o: Skirt): V3[][] {
  const down: V3 = [0, 0, -1];
  const A = norm(sub(o.foot, o.top), down);
  const lie = clamp01((1 - dot3(A, down)) * 1.8);
  const n0 = norm(lerp3(down, A, lie), down);
  const X = norm(sub(o.fwd, mul(n0, dot3(o.fwd, n0))), [1, 0, 0]);
  const Y = cross(X, n0);
  const N = o.n * 2;
  const mid = lerp3(o.top, o.foot, 0.52);
  const ring: V3[][] = [];
  // (he lies: the cloth lies with him, in low folds, and does not stand up round his legs like a fan)
  const flatK = lie * clamp01((15 - o.top[2]) / 8);
  const low = (z: number, cap: number): number => (z > cap ? lerp(z, cap + (z - cap) * 0.12, flatK) : z);
  const around = (c: V3, w: V3, r: number, k: number, want: number): V3 => {
    let q = r;
    for (const u of o.push) {
      const v = sub(u.p, c);
      const h = dot3(v, n0);
      if (Math.abs(h) > want) continue;
      const a = dot3(v, w);
      const s = len3(sub(sub(v, mul(n0, h)), mul(w, a)));
      if (a > 0 && s < u.r) q = Math.max(q, a + Math.sqrt(u.r * u.r - s * s) * k);
    }
    return add(c, mul(w, q));
  };
  for (let i = 0; i < N; i++) {
    const out = i % 2 === 0;
    const a0 = ((i + (hash(i, 1, o.seed) - 0.5) * 0.7) / N) * TAU;
    const w0 = add(mul(o.tx, Math.cos(a0)), mul(o.ty, Math.sin(a0)));
    const at = (turn: number): V3 => { const a = a0 + turn * D; return add(mul(X, Math.cos(a)), mul(Y, Math.sin(a))); };
    const back = (o.back ?? 0) * Math.max(0, -Math.cos(a0));
    const r1 = lerp(len3(w0), (o.rx + o.ry) / 2, 0.56) + (o.bulge ?? 0);
    const w1 = at(o.whip * 0.45);
    const w2 = at(o.whip);
    const rh = Math.hypot(o.rx * Math.cos(a0 + o.whip * D), o.ry * Math.sin(a0 + o.whip * D)) * (0.94 + (0.16 + 0.3 * (o.flat ?? 0)) * (hash(i, 2, o.seed) - 0.5 * (o.flat ?? 0))) * (1 - (o.front ? 0.2 : 0) * Math.max(0, Math.cos(a0))) + back;
    const p1 = around(mid, w1, r1 * (out ? 1 : 0.84), out ? 1 : 0.86, 9);
    const p2 = add(around(o.foot, w2, rh * (out ? 1 : lerp(0.76, 0.93, o.flat ?? 0)), out ? 1 : 0.8, 6), mul(n0, -o.ragged * hash(i, 3, o.seed) * (hash(i, 4, o.seed) < 0.35 ? 1.6 : 0.6) - (o.front ?? 0) * Math.max(0, Math.cos(a0)) ** 2));
    ring.push([add(o.top, mul(w0, out ? 1 : 0.92)), [p1[0], p1[1], Math.max(1, low(p1[2], 5.5))], [p2[0], p2[1], Math.max(0.5, low(p2[2], 2.6 + 2.4 * hash(i, 6, o.seed)))]]);
  }
  const t = o.thick ?? 0.7;
  for (let i = 0; i < N; i++) {
    if (o.skip?.((i / N) * TAU)) continue;
    const a = ring[i], b = ring[(i + 1) % N];
    for (let j = 0; j < 2; j++) {
      g.tri(m, piece, a[j], b[j], b[j + 1], t, 0.5, 'cloth');
      g.tri(m, piece, a[j], b[j + 1], a[j + 1], t, 0.5, 'cloth');
    }
    if (i % 2 === 0) { g.cone(m, piece, a[0], a[1], t, t + 0.55, 0.9, 'cloth'); g.cone(m, piece, a[1], a[2], t + 0.55, t + 0.3, 0.9, 'cloth'); }
  }
  return ring;
}

/** A TORN SHEET OF FIRE on the picture: from (x, y), `size` 1 a flame on a palm, 3 a ball of fire; it streams the way (sx, sy). */
const FIRES = ['#6a0f5a', '#c0206a', '#ff4f8a', '#ff8c5a', '#ffc070', '#fff0a0', '#ffffff'].map(rgb);
function noise(x: number, y: number, wrap: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
  const s = (t: number): number => t * t * (3 - 2 * t);
  const q = (i: number, j: number): number => hash(i, mod(j, wrap), 91);
  return lerp(lerp(q(xi, yi), q(xi + 1, yi), s(u)), lerp(q(xi, yi + 1), q(xi + 1, yi + 1), s(u)), s(v));
}
export function blaze(L: Lit, x: number, y: number, z: number, size: number, way: readonly [number, number], t: number, seed = 0): void {
  if (size < 0.1) return;
  const l = Math.hypot(way[0], way[1]) || 1;
  const dx = way[0] / l, dy = way[1] / l;
  const long = 12.5 * size ** 0.82 * Math.max(1, l);
  const half = 3.1 * size ** 0.95;
  const cell = 2.1 + size * 0.7;
  const wrap = 6;
  const reach = Math.ceil(long * 1.25 + half + 2);
  const { px } = L;
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) {
    const v = (i * dx + j * dy) / long;
    const s = -i * dy + j * dx;
    if (v < -0.42 || v > 1.3) continue;
    const vv = clamp01(v);
    const sway = Math.sin((t + seed * 0.37) * TAU - vv * 4.2) * half * 0.5 * vv;
    const n = noise((s + 40) / cell + seed * 5, (v * long) / (cell * 1.5) - t * wrap, wrap);
    const n2 = noise((s + 90) / (cell * 0.55) + seed * 3, (v * long) / cell - t * wrap * 2, wrap * 2);
    const low = (0.22 - v) * long / (half * 1.05);
    const w = v < 0.22 ? half * Math.sqrt(Math.max(0, 1 - low * low)) : half * (1.02 - (v - 0.22) / 1.08) ** 0.85;
    if (!(w > 0)) continue;
    let f = 1 - Math.abs(s - sway) / (w * 1.25) + (n - 0.55) * (0.35 + 1.5 * vv) + (n2 - 0.5) * 0.55 * vv - vv * 0.22;
    if (low > 0) f -= 0.95 * low ** 4;
    if (f <= 0.1) continue;
    const X = Math.round(x) + i, Y = Math.round(y) + j;
    if (X < 0 || Y < 0 || X >= px.w || Y >= px.h || L.z[Y * px.w + X] > z) continue;
    const c = FIRES[f > 0.95 && size > 1.6 ? 6 : f > 0.74 ? 5 : f > 0.56 ? 4 : f > 0.42 ? 3 : f > 0.28 ? 2 : f > 0.17 ? 1 : size > 1.5 ? 0 : 1];
    px.d.set([c[0], c[1], c[2], 255], (Y * px.w + X) * 4);
  }
  // (what flies off it)
  for (let i = 0; i < Math.round(2 + size * 2.4); i++) {
    const k = mod(t * (1 + (i % 2)) + hash(i, 1, seed + 7), 1);
    const a = (0.55 + k * 0.9) * long;
    const o = (hash(i, 2, seed + 7) - 0.5) * 2.4 * half * (0.5 + k);
    const X = Math.round(x + dx * a - dy * o), Y = Math.round(y + dy * a + dx * o);
    if (k > 0.9 || X < 0 || Y < 0 || X >= px.w || Y >= px.h || L.z[Y * px.w + X] > z) continue;
    const c = FIRES[k < 0.35 ? 5 : k < 0.65 ? 3 : 2];
    px.d.set([c[0], c[1], c[2], 255], (Y * px.w + X) * 4);
  }
}

const SKULL_INK = { H: '#fbf2cc', L: '#e2c88a', m: '#b48c5c', s: '#74503f', k: '#0a0614', c: '#7c4440' };
/** The skull he wears, dot by dot, turned to the right: a crack down its brow, cheekbones, a hole for a nose, single teeth, the jaw on its cord. */
const SKULL_R = ['..HHHLL...', '.HHHLkLLm.', 'HHLLLkLLLm', 'HLLLkLLLLm', 'HLLLkkLLLm', 'mssmLLmssm', 'LkkkLLkkks', 'LkekLLkeks', 'mkksLLskkm', 'HLmLkkLmLH', '.sHLkkLHs.', '..LkLLkLm.', '..L.kLk.m.'.replace(/\./g, 'k').replace(/^kk/, 'c.').replace(/k$/, 'c'), 'c.kkkLkkkc', 'c.kkkkkkkc', '.ckkkkkkc.', '.mkLkkLkLs', '.mLLmLLmLs', '..mLLLLms.', '...mmms...'];
const SKULL_L = SKULL_R.map((r) => { const q = [...r].reverse(); const a = q.findIndex((c) => c !== '.'), b = q.length - 1 - [...q].reverse().findIndex((c) => c !== '.'); if (q[a] === 'm' || q[a] === 's') q[a] = 'L'; if (q[b] === 'H') q[b] = 'm'; return q.join(''); });
/** THE POINT OF THE COWL: heavy cloth, short, and it always HANGS: from the crown back and down, or over whichever side he is bent to; it
 *  trails after the head, and no part of it is ever higher than where it is sewn on (tools/cult_peak.ts goes through every frame for it). */
export function hangs(H: Seg, T: V3, C: V3, R: number, L: number, lag: V3): readonly [V3, V3, V3] {
  const flat = (v: V3): V3 => [v[0], v[1], 0];
  let w = add(flat(H.way([-1, 0, 0])), mul(flat(lag), 0.16));
  if (len3(w) < 0.45) w = add(w, mul(flat(H.way([0, 1, 0])), 0.8));
  w = norm(w, [-1, 0, 0]);
  const out = (p: V3): V3 => { const v = sub(p, C); const d = len3(v); const q = d < R ? add(C, mul(v, R / (d || 1))) : p; return [q[0], q[1], Math.min(q[2], T[2] - 0.6)]; };
  const m = out(add(T, add(mul(w, L * 0.5), [0, 0, -L * 0.22])));
  const e = out(add(m, add(mul(w, L * 0.1), [0, 0, -L * 0.6])));
  return [T, m, [e[0], e[1], Math.min(e[2], m[2] - 1)]];
}
/** How long it is, by look; none on the torn one. */
const PEAK = [8, 6.5, 0, 8, 0] as const;
/** Its three points for a pose, and the crown's own height, for the check. */
export function peakOf(look: number, Q: CuPose): { pts: readonly [V3, V3, V3]; crown: number } | null {
  if (!PEAK[look]) return null;
  const H = jointsOf(frameOf(look), Q).head;
  return { pts: hangs(H, H.to([-3.4, 0, 51.6]), H.to([-0.9, 0, 48.6]), 7.4, PEAK[look], Q.tip), crown: H.to([-0.9, 0, 48.6])[2] + 6.2 };
}
/** ONE TONGUE OF HIS CROWN OR HIS HEM, its foot at the middle of the bottom of a small picture: `kind` 0 to 2 (it leans left, right, not at all), `size` 0
 *  to 3 (nearly out; a hem's, or a crown burning low; a crown's; roaring), `f` of its eight pictures. */
export const TONGUE = { w: 26, h: 34, kinds: 3, sizes: 4, frames: 8 } as const;
export function tongue(kind: number, size: number, f: number): Px {
  const px = new Px(TONGUE.w, TONGUE.h);
  const L: Lit = { px, z: new Float32Array(TONGUE.w * TONGUE.h).fill(-Infinity), at: () => [0, 0, 0] };
  const big = [[0.26, 0.3, 0.22], [0.46, 0.4, 0.62], [0.74, 0.82, 0.6], [1.0, 1.1, 1.25]][size][kind];
  blaze(L, TONGUE.w / 2, TONGUE.h - 3 - big * 2.2, 1, big, [[-0.42, -0.86], [0.42, -0.86], [0.05, -1.02]][kind] as [number, number], f / TONGUE.frames, 40 + kind * 3);
  return px;
}
/** `kind`: which way it leans. */
export interface Tongue { x: number; y: number; front: boolean; crown: boolean; kind: number }
/** Which size of tongue burns there at a strength (1 whole), -1 none (cult_anew.gd _Fires has the same). */
export const tongueSize = (crown: boolean, s: number): number => (s < 0.12 ? -1 : crown ? (s > 1.3 ? 3 : s > 0.7 ? 2 : s > 0.35 ? 1 : 0) : s > 1.3 ? 2 : s > 0.6 ? 1 : 0);
export interface CuDrawn { fires: readonly Tongue[]; fist: readonly [number, number]; px: Px; lit: Lit; J: Joints; flame: readonly [number, number, number] | null; eyes: readonly (readonly [number, number])[]; bead: readonly [number, number] | null }
/** Where the flame's foot is, his own lengths. */
export function flameAt(J: Joints, Q: CuPose): V3 { return Q.fireAt ?? add(J.arm.L.fist, [1.2, 0, 1.6]); }

export function paintCult(who: Who, look: number, yaw: number, Q: CuPose, C: Canvas = CULT_CANVAS): CuDrawn {
  const { fig: g, stuff, of } = begin(yaw);
  const K = LOOK[look];
  const B = frameOf(look);
  const blade = who === 'keyblade', flames = who === 'keyflame';
  const priest = who === 'priest', knife = who === 'dagger' || blade, huge = look === 2;
  if (Q.over || Q.by[0] || Q.by[2]) g.whole = seg([0, 0, 28], Q.over, 0, 0, Q.by);
  let P: CuPose = Q;
  if (Q.both > 0) {
    const j0 = jointsOf(B, Q);
    P = { ...Q, handL: lerp3(Q.handL, add(j0.arm.R.fist, mul(norm(Q.blade), -3.2)), Q.both) };
  }
  // (his face turned a little to the eye, as today's is: the dark with two fires in it is what he is known by)
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  if (Q.cowl <= 0.5 && Q.dead < 0.5 && dot3(g.F, own) > 0) P = { ...P, head: [P.head[0], P.head[1], P.head[2] + (dot3(g.L, own) > 0 ? 20 : -20)] };
  const J = jointsOf(B, P);
  const seed = look * 7 + (who === 'cultist' || flames ? 1 : priest ? 2 : 3);
  const char = (n: V3 | null, p: V3): number => (Q.burn > 0 && p[2] < Q.burn * 62 + (hash(Math.floor(p[0] / 2), Math.floor(p[1] / 2), 5) - 0.5) * 9 ? -1.7 : 0);
  // what the cloth has of its own: where it burns it is char
  const cloth = (tones: readonly string[], more = 0): number => of({ tones, hollow: 0.2, at: (p, n) => { const c = char(n, p); return c || more ? { d: c + more } : null; } });
  // (the Flame's hem is charred, embers in it)
  const robe = flames ? of({ tones: K.cloth, hollow: 0.2, at: (p) => (p[2] < 7 + 3 * hash(Math.floor(p[0] / 2), Math.floor(p[1] / 2), 4) ? { d: p[2] < 4 ? -1.6 : -0.9 } : null) }) : cloth(K.cloth);
  const cowl = cloth(K.cloth, -0.2);
  const inside = of({ tones: DEEP, hollow: 0.1 });
  const stole = of({ tones: STOLE, hollow: 0.12, least: 0.42, at: (p, n) => { const c = char(n, p); return c ? { d: c } : null; } });
  const cord = of({ tones: CORD, at: (p) => ({ d: mod(p[2] * 1.3 + (p[0] - p[1]) * 0.9, 2.2) < 0.8 ? -1.2 : 0 }) });
  const skin = of({ tones: K.skin, hollow: 0.16, at: (p, n, tag) => (tag === 'arm' && mod(p[2] * 0.9 + p[0] * 0.5 + p[1] * 0.4, 4.2) < 0.85 ? { d: -1.1 } : tag === 'foot' ? { d: -0.9 + 0.8 * hash(Math.floor(p[0]), Math.floor(p[1]), 3) } : null) });
  const bone = of({ tones: BONE, shine: 0.22, least: 0.5, at: (p) => ({ d: hash(Math.floor(p[0] * 0.8), Math.floor(p[2] * 0.8 + p[1]), 8) < 0.12 ? -1 : 0 }) });
  const old = of({ tones: SKULLBONE, shine: 0.15, least: 0.42, at: (p) => ({ d: hash(Math.floor(p[0] * 0.8), Math.floor(p[2] * 0.8 + p[1]), 8) < 0.14 ? -1 : 0 }) });
  const rags = of({ tones: RAGS, hollow: 0.2, at: (p) => { const b = mod(p[2] * 0.95 + (p[0] + p[1] * 0.6) * 0.35, 3); return { d: b < 0.8 ? -1.5 : b > 2.3 ? 0.6 : 0 }; } });
  const wood = of({ tones: WOOD, shine: 0.12 });
  const iron = of({ tones: IRON, shine: 0.35 });
  const gold = of({ tones: GOLD, shine: 0.3, least: 0.52 });
  const old2 = blade ? of(IRON_KEY) : iron;
  const hair = of({ tones: HAIR[look === 1 || priest ? 1 : 0], hollow: 0.2 });
  void RAW;

  const feet = lerp3(J.leg.R.ankle, J.leg.L.ankle, 0.5);
  const belt0 = J.hips.to([0, 0, 29]);
  const belt: V3 = [belt0[0], belt0[1], Math.max(4, belt0[2])];
  const hx = J.hips.way([1, 0, 0]), hy = J.hips.way([0, 1, 0]);
  const W = K.wide, De = K.deep;

  // ------------------------------------------------------------------ THE LEGS
  for (const s of ['R', 'L'] as const) {
    const l = J.leg[s];
    const o = l.out * D;
    const toe: V3 = [Math.cos(o), Math.sin(o), 0];
    const up = l.toe * D;
    const heel = add(l.ankle, [-toe[0] * 1.4 * Math.cos(up), -toe[1] * 1.4 * Math.cos(up), -1.0 + Math.sin(up) * 0.6]);
    const ball = add(l.ankle, [toe[0] * 3.8 * Math.cos(up), toe[1] * 3.8 * Math.cos(up), -1.1 - Math.sin(up) * 3.4]);
    const tip = add(ball, [toe[0] * 1.8, toe[1] * 1.8, -0.2]);
    const m = knife && !huge ? rags : skin;
    if (knife) {
      g.cone(robe, 'hose' + s, l.hip, l.knee, 3.4 * De, 2.7, 1);
      g.cone(m, 'leg' + s, l.knee, lerp3(l.knee, l.ankle, 0.35), 2.2 * (huge ? 1.2 : 1), 2.3 * (huge ? 1.25 : 1), 0.8, 'leg');
      g.cone(m, 'leg' + s, lerp3(l.knee, l.ankle, 0.35), l.ankle, 2.3 * (huge ? 1.25 : 1), 1.5, 0.8, 'leg');
      // (a rag's loose end)
      const k = lerp3(l.knee, l.ankle, 0.62);
      if (!huge) g.tri(rags, 'end' + s, add(k, [-1.2, 0, 1]), add(k, [-1.2, 0, -0.8]), add(k, [-6 + Q.trail[0] * 0.4, (s === 'R' ? -1 : 1) * 1.6, -2.4]), 0.35, 0.1);
    } else g.cone(skin, 'leg' + s, l.knee, l.ankle, 2, 1.5, 0.6);
    g.cone(m, 'foot' + s, l.ankle, heel, 1.5, 1.4, 0.8, 'foot');
    g.cone(m, 'foot' + s, heel, ball, 1.4, 1.65, 0.8, 'foot');
    g.cone(skin, 'toe' + s, ball, tip, 1.5, 1.0, 0.5, 'foot');
  }
  // ------------------------------------------------------------------ THE ROBE, from the belt to the floor (the knife man's to his knees)
  const legs = [{ p: J.leg.R.knee, r: 4.4 * De }, { p: J.leg.L.knee, r: 4.4 * De }, ...(knife ? [] : [{ p: add(J.leg.R.ankle, [1.4, 0, 0]), r: 4 }, { p: add(J.leg.L.ankle, [1.4, 0, 0]), r: 4 }])];
  const long = (knife ? 14.5 : [28.5, 27.5, 24][K.hem]) + (priest ? 1.5 : 0);
  const drop = Math.max(1, belt[2]);
  const spare = Math.sqrt(Math.max(0, long * long - Math.min(long, drop) ** 2));
  const legsDir = sub(feet, belt);
  const lying = clamp01((Math.hypot(legsDir[0], legsDir[1]) - 10) / 12) * clamp01((18 - drop) / 8);
  const hang: V3 = knife
    ? add(lerp3(belt, lerp3(J.leg.R.knee, J.leg.L.knee, 0.5), 1), [Q.trail[0] - 0.5, Q.trail[1], 0])
    : add(lerp3(feet, belt, 0.3 * (1 - lying)), [Q.trail[0], Q.trail[1], 0]);
  const foot: V3 = [hang[0], hang[1], knife ? Math.max(0.6, belt[2] - long + Q.lift + spare * 0.2) : Math.max(0.6, lerp(belt[2] - long, feet[2] - 1.6, lying) + Q.lift)];
  const flare = (knife ? [8.4, 8.6] : [11.2, 11.4]).map((r) => r * (0.55 + 0.45 * De) + spare * (Q.burn > 0 ? 0.16 : 0.34) + Q.lift * 0.35 * (1 - lying));
  const ring = skirt(g, robe, 'robe', {
    top: belt, tx: mul(hx, 5.0 * De), ty: mul(hy, 5.6 * W), foot, rx: flare[0], ry: flare[1], long, n: knife ? 8 : 9, push: legs, fwd: hx, whip: Q.whip, ragged: knife ? 4 : [0.7, 3, 4.5][K.hem], seed, front: knife ? 0 : 4.2, flat: clamp01((spare - 14) / 10),
    back: knife ? 0.6 : 2.4 + (priest ? 2 : 0) + Math.max(0, -Q.trail[0]) * 0.25, thick: 0.7,
  });
  // ------------------------------------------------------------------ THE TRUNK, bent from kneeling: big folds from the shoulders to the rope
  g.ell(robe, 'body', [0, 0, 29], [5.4 * De, 6.0 * W, 3.6], 1.4, 'trunk', J.hips);
  g.cone(robe, 'body', [-0.4, 0, 30], [-0.4, 0, 36], 5.4 * De, 5.8 * De, 1.6, 'trunk', J.waist);
  g.ell(robe, 'body', [-1.2, 0, 38], [5.8 * De, 7.4 * W, 5.6], 2, 'trunk', J.chest);
  if (huge) g.ell(robe, 'body', [2.4, 0, 32], [5.8, 7, 4.8], 2, 'trunk', J.waist);
  for (const s of [1, -1]) {
    g.cone(robe, 'body', [3.6 * De, s * 6.2 * W, 41.5], [5.2 * De, s * 1.2, 30.5], 1.0, 0.8, 0.8, 'trunk', J.chest);
    g.cone(robe, 'body', [-4.8 * De, s * 6 * W, 41], [-5.4 * De, s * 1.6, 30.5], 1.1, 0.8, 0.8, 'trunk', J.chest);
  }
  g.ell(cord, 'belt', [0, 0, 29.4], [5.9 * De, 6.5 * W, 1.2], 0.3, undefined, J.hips);
  {
    const a = J.hips.to([5.4 * De, -3.4, 29]);
    const f = knife ? 6 : 10;
    const e = add(a, [1.6 + Q.trail[0] * 0.4, Q.trail[1] * 0.3 - 0.4, -f + Q.lift * 0.4]);
    g.rod(cord, 'tail', [a, lerp3(a, add(e, [1.2, 0, 0]), 0.5), e], [0.8, 0.7, 0.9], 0.2);
  }
  // THE COWL'S CAPE over the shoulders, an edge of its own that throws a shadow
  const yoke = J.chest;
  const cape = (long0: number, m: number, name: string, r: number): void => {
    const c0 = yoke.to([-0.6, 0, 43.5]);
    skirt(g, m, name, { top: c0, tx: mul(yoke.way([1, 0, 0]), 3.6), ty: mul(yoke.way([0, 1, 0]), 4.4), foot: yoke.to([-0.2 + Q.trail[0] * 0.1, 0, 43.5 - long0]), rx: 6.6 * De + r, ry: 9.4 * W + r, long: long0, n: 7, push: [], fwd: yoke.way([1, 0, 0]), whip: Q.whip * 0.3, ragged: priest ? 0.6 : 1.8, seed: seed + 3, thick: 0.6, bulge: 0.9 });
  };
  cape(6.6, cowl, 'cape', 0);
  if (priest) {
    // (THE ELDER'S MANTLE, deep, its edge hung with teeth and finger bones)
    const c0 = yoke.to([-0.8, 0, 43]);
    const m = skirt(g, robe, 'mantle', { top: c0, tx: mul(yoke.way([1, 0, 0]), 4), ty: mul(yoke.way([0, 1, 0]), 6), foot: add(yoke.to([-1.6, 0, 27.5]), [Q.trail[0] * 0.5, Q.trail[1] * 0.4, Q.lift * 0.3]), rx: 8.2 * De, ry: 12.4 * W, long: 14, n: 8, push: [], fwd: yoke.way([1, 0, 0]), whip: Q.whip * 0.5, ragged: 1.2, seed: seed + 5, thick: 0.6, bulge: 1.6, skip: (a) => Math.cos(a) > 0.55 });
    m.forEach((r, i) => { const a = (i / m.length) * TAU; if (Math.cos(a) <= 0.55) g.cone(bone, 'tooth' + i, r[2], add(r[2], [0, 0, -2.6]), 0.9, 0.35, 0); });
  }
  let badge: V3 | null = null;
  // THE STOLE: round the neck, its two ends down before him over the folds
  if ((!knife || look === 0) && !blade) {
    const m = priest ? gold : stole;
    const n = ring.length;
    for (const s of look === 2 ? [0] : [1, -1]) {
      const pick = ring[(n + (s === 0 ? 0 : s)) % n];
      const wide = (look === 2 ? 4.4 : priest ? 2.8 : 3);
      const ends = look === 1 && !priest ? 0.45 : 0.86;
      const a = yoke.to([4.4 * De, s * 2.8, 43.4]);
      const b = yoke.to([5.8 * De + 0.6, s * 3, 37]);
      const c = add(J.hips.to([6.4 * De + 0.6, s * 2.6, 29.4]), [0.3, 0, 0]);
      const kn = add(lerp3(pick[0], pick[1], 1), [1.5, 0, 0]);
      const he = add(lerp3(pick[1], pick[2], ends), [1.6, 0, 0]);
      const pts = knife ? [a, b, c, add(c, [Q.trail[0] * 1.1 + 1.2, s * 0.8, -6.5])] : [a, b, c, [kn[0], lerp(kn[1], s * 2.1, 0.75), kn[2]] as V3, [he[0], lerp(he[1], s * 2.3, 0.75), he[2]] as V3];
      if (s !== -1) badge = add(lerp3(pts[pts.length - 2], pts[pts.length - 1], 0.72), [0.6, 0, 0]);
      g.strip(m, 'stole' + s, pts, pts.map(() => wide), J.hips.way([0, 1, 0]), 0.5, priest ? 0 : 2.4);
      if (priest) g.strip(stole, 'lining' + s, pts.map((p) => add(p, [-0.35, 0, 0])), pts.map(() => wide + 1.8), J.hips.way([0, 1, 0]), 0.45, 0);
    }
    // (round the back of the neck)
    g.rod(m, 'stoleN', [yoke.to([4.2 * De, 3, 43.4]), yoke.to([0, 5.4, 45]), yoke.to([-4, 2.6, 45]), yoke.to([-4, -2.6, 45]), yoke.to([0, -5.4, 45]), yoke.to([4.2 * De, -3, 43.4])], [1.2, 1.3, 1.3, 1.3, 1.3, 1.2], 0.6);
  }
  // ------------------------------------------------------------------ THE ARMS: wide sleeves pushed back, thin scarred forearms
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -2.4));
    const bare = huge || knife;
    const kA = K.arm;
    if (huge) {
      // (the sleeve torn off at the shoulder)
      g.cone(robe, 'arm' + s, top, lerp3(top, elbow, 0.42), 4.0, 3.7, 1.2);
      g.cone(skin, 'fore' + s, lerp3(top, elbow, 0.3), elbow, 2.9, 2.5, 0.8, 'arm');
    } else {
      g.cone(robe, 'arm' + s, top, elbow, 3.5, 3.1, 1.2);
      const c = lerp3(elbow, wrist, bare ? 0.2 : priest ? 0.62 : 0.5);
      const open = bare ? 3 : priest ? 4.6 : 4.0;
      g.cone(robe, 'arm' + s, elbow, c, 3.0, open, 1);
      g.sc.cone(robe, 'arm' + s, g.W(lerp3(elbow, c, 0.7)), g.W(add(c, mul(fa, 5))), open * 0.5, open * 1.25, 0, { carve: true });
      if (!bare) {
        // (its open mouth hangs, and comes after the arm)
        const dn = norm(add(sub([0, 0, -1], mul(fa, -fa[2])), mul(Q.trail, 0.05)), [0, 0, -1]);
        const sd = norm(cross(dn, fa), [0, 1, 0]);
        const e = add(add(c, mul(dn, priest ? 10 : 8)), mul(fa, -1.5));
        for (const q of [1, -1]) g.tri(robe, 'arm' + s, add(add(elbow, mul(dn, 1.5)), mul(sd, q)), add(add(c, mul(fa, 0.4)), mul(sd, q * open * 0.55)), e, 0.7, 0.8);
        if (priest) g.cone(gold, 'cuff' + s, add(add(c, mul(sd, open * 0.7)), mul(dn, 1)), e, 0.7, 0.7, 0);
      }
    }
    g.cone(skin, 'fore' + s, elbow, lerp3(elbow, wrist, 0.4), 2.0 * kA, 2.0 * kA, 0.6, 'arm');
    g.cone(skin, 'fore' + s, lerp3(elbow, wrist, 0.4), wrist, 2.0 * kA, 1.35 * kA, 0.6, 'arm');
    if (bare && !huge) g.cone(rags, 'wrap' + s, lerp3(elbow, wrist, 0.68), wrist, 1.75, 1.6, 0.2);
    const hold = s === 'R' ? (priest ? Q.staff : knife ? Q.blade : null) : knife && Q.both > 0.6 ? Q.blade : blade ? norm(Q.key ?? [1, 0, -0.2]) : null;
    const hk = 0.86 * (huge || blade ? 1.2 : 1);
    if (hold) g.hand(skin, 'hand' + s, wrist, fist, hold, hk, 0.8);
    else {
      const flat = s === 'L' ? Q.palmL : Q.palmR;
      // (the palm turned up as it opens: fingers spread, a little curled, the thumb off to its side)
      const up: V3 = flat > 0.5 ? norm(sub([0, 0, 1], mul(fa, fa[2] * 0.7))) : norm(cross(fa, [0, s === 'L' ? 1 : -1, 0]), [0, 0, 1]);
      const out = flat > 0.5 ? norm(lerp3(fa, sub([fa[0], fa[1], 0], [0, 0, 0]), 0.7), fa) : fa;
      const sd = norm(cross(up, out));
      g.cone(skin, 'hand' + s, wrist, fist, 1.4 * hk, 1.5 * hk, 0.6);
      g.ellOn(skin, 'hand' + s, add(fist, mul(out, 0.8)), mul(out, 2.4 * hk), mul(sd, 2.0 * hk), mul(up, 1.0 * hk), 0.5);
      for (let i = 0; i < 4; i++) {
        const a = add(fist, add(mul(out, 2.0 * hk), mul(sd, (i - 1.5) * 1.15 * hk)));
        const b = add(a, add(mul(out, (flat > 0.3 ? 2.8 : 1.2) * hk), add(mul(sd, (i - 1.5) * 0.5 * hk * flat), mul(up, flat > 0.5 ? 1.0 : -1.2))));
        g.cone(skin, 'hand' + s, a, b, 0.75 * hk, 0.55 * hk, 0.25);
      }
      g.cone(skin, 'hand' + s, add(fist, mul(sd, (s === 'L' ? -1 : 1) * 1.6 * hk)), add(fist, add(mul(out, 1.8 * hk), mul(sd, (s === 'L' ? -1 : 1) * 3.2 * hk))), 0.8 * hk, 0.6 * hk, 0.3);
    }
  }
  // ------------------------------------------------------------------ THE HEAD
  const H = J.head;
  const up = 1 - Q.cowl;
  const sz = huge ? 1.08 : 1;
  const h = (f: number, l: number, u: number): V3 => [f * sz, l * sz, 43 + (u - 43) * sz];
  const E = (m: number, piece: string, c: V3, r: V3, b = 1, carve = false): void => g.ell(m, piece, h(...c), [r[0] * sz, r[1] * sz, r[2] * sz], b, undefined, H, carve);
  const Co = (m: number, piece: string, a: V3, b: V3, ra: number, rb: number, bl = 1): void => g.cone(m, piece, h(...a), h(...b), ra * sz, rb * sz, bl, undefined, H);
  g.cone(skin, 'neck', J.chest.to([0, 0, 41]), H.to([0.4, 0, 46]), 2.3, 2.2, 0.6);
  if (up > 0.5) {
    // (the cowl: deep, rounded; its mouth a great round dark with an edge; its point fallen)
    E(cowl, 'cowl', [-0.9, 0, 48.6], [6.2, 5.9, 6.7], 1.4);
    Co(cowl, 'cowl', [-1.6, 0, 43.2], [-0.8, 0, 47], 5.8, 5.5, 1.6);
    if (K.tip > 0) {
      const [t0, t1, t2] = hangs(H, H.to([-3.4, 0, 51.6]), H.to([-0.9, 0, 48.6]), 7.4, PEAK[look], Q.tip);
      g.cone(cowl, 'cowl', t0, t1, 2.7, 2.1, 1.8);
      g.cone(cowl, 'cowl', t1, t2, 2.1, 0.9, 1);
    } else if (huge) {
      // (TORN: its crown gone, a ragged edge standing round a shaved, branded scalp)
      E(cowl, 'cowl', [-1.6, 0, 55.4], [4.6, 4.2, 3.0], 0, true);
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + 0.3; const c: V3 = [-1.2 + Math.cos(a) * 4.5, Math.sin(a) * 4.1, 52]; Co(cowl, 'cowl', c, [c[0] * 1.08, c[1] * 1.1, 53.4 + 2.4 * hash(i, 1, 6)], 1.1, 0.35, 0.5); }
      E(skin, 'scalp', [-0.8, 0, 49.4], [4.3, 3.9, 4.6], 0.5);
    }
    E(cowl, 'cowl', [6.0, 0, 47.6], [5.3, 4.6, 5.6], 0, true);
    // (its hem round the mouth)
    const lip = (a: number): V3 => [3.0 + 0.9 * Math.abs(Math.sin(a)), Math.cos(a) * 4.9, 47.6 + Math.sin(a) * 5.7];
    for (let i = 0; i < 12; i++) Co(cowl, 'lip', lip((i / 12) * TAU), lip(((i + 1) / 12) * TAU), 1.0, 1.0, 0.5);
    E(inside, 'dark', [-0.4, 0, 47.5], [3.6, 4.5, 5.5], 0);
    if (look === 1 && !priest) {
      // (an old man's beard out of the dark)
      for (const s of [-1, 0, 1]) g.cone(hair, 'beard', H.to([3.6, s * 1.2, 43.6]), add(H.to([5.2, s * 0.8, 37.4 - 1.4 * (s === 0 ? 1 : 0)]), [Q.trail[0] * 0.3, 0, 0]), 1.4, 0.4, 0.8);
    }
    if (look === 0 && !priest) {
      // (a woman's plait out of it, over the shoulder)
      const a = H.to([3.2, 3, 44.4]);
      const b = J.chest.to([6.4 * De, 4.6, 37]);
      const c = add(J.chest.to([6.6 * De, 5, 31]), [Q.trail[0] * 0.4, 0, 0]);
      for (let i = 0; i < 6; i++) { const k = i / 5; const p = k < 0.5 ? lerp3(a, b, k * 2) : lerp3(b, c, k * 2 - 1); g.ellOn(hair, 'plait', p, [1.35 - 0.5 * k, 0, 0], [0, 1.35 - 0.5 * k, 0], [0, 0, 1.5], 0.2); }
    }
    if (priest) {
      // (THE MASK: the cult's shrieking skull, long, of one bone, its jaw dropped wide)
      E(old, 'mask', [3.0, 0, 49.8], [3.0, 4.6, 4.5], 0.8);
      for (const s of [1, -1]) {
        Co(old, 'mask', [4.8, s * 0.8, 51.2], [4.0, s * 3.8, 51.4], 0.9, 0.9, 0.4);
        E(old, 'mask', [3.8, s * 3.9, 47.2], [2.0, 1.4, 1.2], 0.6);
        E(inside, 'pit' + s, [5.2, s * 2.1, 49.2], [1.2, 1.5, 1.5], 0);
        // (the jaw, tied on with a cord, hanging too low)
        Co(cord, 'tie' + s, [2.6, s * 4.4, 47.4], [3.2, s * 3.6, 40], 0.45, 0.45, 0);
        Co(old, 'jaw', [3.0, s * 3.4, 40.6], [5.2, s * 1.8, 36.4], 1.0, 1.2, 0.5);
      }
      Co(old, 'jaw', [5.4, -1.8, 36.2], [5.4, 1.8, 36.2], 1.3, 1.3, 0.5);
      E(inside, 'maw', [3.4, 0, 42], [1.2, 2.6, 4.0], 0);
      Co(old, 'mask', [5.0, -2.2, 46], [5.0, 2.2, 46], 0.8, 0.8, 0.4);
      for (const [y, l] of [[-1.7, 2.2], [0.2, 1.2], [1.8, 2.8]] as const) Co(old, 'mask', [5.2, y, 45.6], [5.2, y, 45.6 - l], 0.6, 0.4, 0.1);
      // (and a few finger bones standing round the cowl)
      for (const i of [-2, -1, 1, 2]) Co(old, 'crown' + i, [0.2 - Math.abs(i) * 0.8, i * 2.3, 54.4 - Math.abs(i) * 1.5], [-0.8 - Math.abs(i) * 1.2, i * 3.8, 58.2 - Math.abs(i) * 1.8], 0.95, 0.5, 0);
    }
  } else {
    // THE FACE, seen for a moment: a tired, starved, human one
    E(skin, 'face', [0, 0, 49.2], [4.7, 4.1, 4.9], 1);
    E(skin, 'face', [2.2, 0, 45.6], [2.8, 2.9, 2.8], 1.4);
    Co(skin, 'face', [4.4, 0, 49.4], [5.7, 0, 47.4], 0.7, 0.95, 0.5);
    for (const s of [1, -1]) { Co(skin, 'face', [4.2, s * 0.8, 50.4], [3.4, s * 3.1, 50.6], 0.8, 0.7, 0.4); E(skin, 'face', [3.2, s * 2.5, 47.4], [1.1, 1.1, 1.0], 0.7); E(skin, 'ear' + s, [-0.2, s * 4.2, 48.2], [1.1, 0.6, 1.6], 0.2); }
    if (look === 0) {
      E(hair, 'hair', [-0.9, 0, 50.6], [4.9, 4.6, 4.7], 0.6);
      E(hair, 'hair', [4.6, 0, 47.6], [3.6, 3.6, 4.2], 0, true);
{ const [t0, t1, t2] = hangs(H, H.to([-3.6, 1.6, 47.6]), H.to([0, 0, 48.4]), 5.6, 12, Q.tip); g.rod(hair, 'plait', [t0, t1, [t2[0], t2[1], Math.max(1, t2[2])]], [1.8, 1.5, 0.7], 0.6); }
    } else if (look === 1) {
      for (const s of [-1, 0, 1]) Co(hair, 'beard', [3.4, s * 1.6, 44.4], [5.0, s * 0.8, 38.8], 1.5, 0.4, 1);
      E(hair, 'fringe', [-2.6, 0, 47.6], [2.9, 4.5, 2.6], 0.6);
    }
    // (his cowl a heap of cloth behind his neck, its point hanging)
    g.rod(cowl, 'fallen', [H.to([0.6, 4.8, 43]), H.to([-4, 4.8, 44.4]), H.to([-6, 0, 45]), H.to([-4, -4.8, 44.4]), H.to([0.6, -4.8, 43])], [1.6, 2.4, 2.8, 2.4, 1.6], 1.4);
    if (K.tip > 0) { const [t0, t1, t2] = hangs(H, H.to([-6, 0, 45]), H.to([-1, 0, 46]), 6.4, 6, Q.tip); g.rod(cowl, 'fallen', [t0, t1, t2], [2.4, 1.6, 0.6], 1); }
  }
  // ------------------------------------------------------------------ WHAT HE HOLDS
  let bead: V3 | null = null;
  if (blade) { keyBlade(g, { iron, bone, grip: stole }, J.arm.R.fist, Q.blade); keyCollar(g, { iron: old2, gold: Q.heap ? old2 : gold }, yoke, W, De, Q.trail); if (Q.key) greatKey(g, old2, J.arm.L.fist, add(J.arm.L.fist, Q.key)); }
  if (flames && !Q.heap) { questKey(g, gold, iron, yoke, De, Q.trail); beltKeys(g, gold, old2, J.hips, De, Q.trail); }
  // (THE CROWN OF CANDLES on his hood: seven stubs of wax in a ring, run down and unlike in height; the game lays a flame on each)
  const wick = (i: number): V3 => { const a = (i / 7) * TAU + 0.2; return H.to(h(-0.9 + Math.cos(a) * 4.7, Math.sin(a) * 4.5, 55.4 + 2.6 * hash(i, 1, 9))); };
  if (flames && !Q.heap) {
    const wax = of({ tones: ['#4a2c4c', '#7a4c58', '#b07e6c', '#d8b08a', '#f0d2a6', '#fbe8c4', '#fff8e2'], hollow: 0.1, least: 0.44 });
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + 0.2, w = wick(i); g.cone(wax, 'candle' + i, H.to(h(-0.9 + Math.cos(a) * 4.5, Math.sin(a) * 4.3, 51.6)), w, 1.15, 0.95, 0); if (i % 2) g.ellOn(wax, 'candle' + i, lerp3(w, H.to(h(-0.9 + Math.cos(a) * 4.9, Math.sin(a) * 4.7, 51.6)), 0.55), [1.25, 0, 0], [0, 1.25, 0], [0, 0, 1.1], 0.4); }
  }
  if (knife && !blade) {
    // THE KNIFE: a long wavy blade of bone, an iron guard, its grip bound in the cult's pink
    const d = norm(Q.blade);
    const f = J.arm.R.fist;
    const sd = norm(cross(d, Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [0, 1, 0]));
    const fl = norm(cross(sd, d));
    const at = (k: number, o = 0): V3 => add(add(f, mul(d, k)), mul(fl, o));
    g.cone(stole, 'grip', at(-4), at(2), 0.85, 0.85, 0);
    g.cone(iron, 'guard', add(at(2.6), mul(fl, 2.7)), add(at(2.6), mul(fl, -2.7)), 0.85, 0.85, 0.2);
    g.ellOn(bone, 'pommel', at(-5), mul(d, 1.1), mul(fl, 1.1), mul(sd, 1.1), 0);
    const L0 = 17.5;
    for (let i = 0; i < 6; i++) {
      const a = i / 6, b = (i + 1) / 6;
      const wv = (k: number): number => Math.sin(k * 8.2) * 1.15 * (1 - k * 0.4);
      const wd = (k: number): number => 1.75 * (1 - k ** 2.4) + 0.22;
      const mid = lerp3(at(3 + a * L0, wv(a)), at(3 + b * L0, wv(b)), 0.5);
      const ax = sub(at(3 + b * L0, wv(b)), at(3 + a * L0, wv(a)));
      const fx = norm(cross(sd, norm(ax)));
      g.ellOn(bone, 'blade', mid, mul(ax, 0.72), mul(fx, wd((a + b) / 2)), mul(sd, 0.62), 0.4);
    }
  }
  if (priest && Q.staff) {
    // THE ELDER'S STAFF, higher than he is: a crook of bone and dark wood; from it on a chain the censer, the cult's skull with a fire in it
    const d = norm(Q.staff);
    const f = J.arm.R.fist;
    const at = (k: number): V3 => add(f, mul(d, k));
    const len = 68;
    const e = len - Q.under;
    const fw = norm(sub([1, 0.15, 0], mul(d, dot3([1, 0.15, 0], d))));
    const k = (x: number, y: number): V3 => add(at(e + y), mul(fw, x));
    g.rod(wood, 'staff', [at(-Q.under + 1), at(0), at(e * 0.6), at(e)], [0.95, 1.1, 1.1, 1.0], 0.3);
    for (const n of [e - 1, e - 5, -Q.under + 3]) g.ellOn(iron, 'ferrule' + n, at(n), mul(d, 0.9), mul(fw, 1.5), mul(cross(d, fw), 1.5), 0);
    g.rod(bone, 'crook', [k(0, 0), k(-1.2, 4), k(0.6, 8), k(4.6, 9.4), k(8, 7), k(8.4, 3.6)], [1.3, 1.5, 1.5, 1.3, 1.1, 0.5], 0.6);
    const hangs = k(8.2, 4);
    const dn = norm(add([0, 0, -1], Q.swing));
    const c = add(hangs, mul(dn, 9.5));
    for (let i = 0; i < 5; i++) g.ellOn(iron, 'chain' + i, lerp3(hangs, c, (i + 0.4) / 5.6), [0.6, 0, 0], [0, 0.6, 0], [0, 0, 0.6], 0);
    const cx = norm(sub([1, 0, 0], mul(dn, dot3([1, 0, 0], dn)))), cy = cross(dn, cx);
    const cc = (a: number, b: number, u: number): V3 => add(add(add(c, mul(cx, a)), mul(cy, b)), mul(dn, -u));
    g.ellOn(iron, 'censer', cc(0, 0, 0.4), mul(cx, 3.4), mul(cy, 3.2), mul(dn, 3.0), 0.5);
    g.ellOn(iron, 'censer', cc(0.8, 0, -3), mul(cx, 2.3), mul(cy, 2.2), mul(dn, 1.6), 0.8);
    const glow = of({ tones: FLAME, own: true });
    for (const s of [1, -1]) g.ellOn(glow, 'ember' + s, cc(2.7, s * 1.3, 0.7), mul(cx, 0.9), mul(cy, 0.85), mul(dn, 0.9), 0);
    g.ellOn(glow, 'embermouth', cc(2.3, 0, -2.4), mul(cx, 0.9), mul(cy, 1.2), mul(dn, 0.8), 0);
    bead = c;
  }
  const fa = Q.fire > 0.05 ? flameAt(J, P) : null;
  const lit0 = Q.burn > 0 && Q.burn < 1.15;
  const lamp: Lamp | null = lit0 ? { p: g.W(add(lerp3(belt, J.chest.to([0, 0, 40]), clamp01(Q.burn)), [11, 3, 2])), k: 1.5 * (1 - clamp01((Q.burn - 0.95) / 0.2)), r: 17 } : fa ? { p: g.W(add(fa, [0, 0, 3 + 4 * Q.fire])), k: Math.min(1.7, 0.95 + 0.3 * Q.fire), r: 9 + 6 * Q.fire } : null;
  // (THE FLAME'S FIRES: a crown of them round his cowl, a ring at his hem: where each stands; the game lays them on, by his life)
  const fires: { p: V3; big: number }[] = [];
  const lamps: Lamp[] = lamp ? [lamp] : [];
  if (flames) {
    for (let i = 0; i < 7; i++) fires.push({ p: wick(i), big: 1 });
    // (one place in two of the hem burns: between two flames one sees his robe)
    ring.forEach((r, i) => { if (i % 2 === 0) fires.push({ p: [r[2][0], r[2][1], r[2][2] + 0.4], big: i % 4 ? 0 : 0.5 }); });
    if (Q.crown > 0.05) lamps.push({ p: g.W(H.to(h(1.6, 0, 60))), k: 1.25 * Q.crown, r: 19 });
    if (Q.hem > 0.05) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; lamps.push({ p: g.W([foot[0] + Math.cos(a) * flare[0] * 1.75, foot[1] + Math.sin(a) * flare[1] * 1.75, 5]), k: 0.62 * Q.hem, r: 11, soft: true }); }
  }
  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, lamps, { rim: Q.dead < 0.5, size: SIZE[who] });
  // ------------------------------------------------------------------ WHAT IS LAID ON HIM: his eyes, his brand, the marks
  const eyes: [number, number][] = [];
  const eye = (l: number): V3 => H.to(h(priest ? 6.3 : 3.6, l, priest ? 48.4 : 48.4));
  const face = dot3(g.F, own) * H.way([1, 0, 0])[0] + dot3(g.L, own) * H.way([1, 0, 0])[1] + own[2] * H.way([1, 0, 0])[2];
  if (priest && up > 0.5 && face > -0.05) {
    // (his mask, dot by dot: a skull, long, its jaw dropped wide)
    const right = lit.at(g.W(H.to(h(6, 0, 48))))[0] >= lit.at(g.W(H.to(h(0, 0, 48))))[0];
    lay(lit, g.W(H.to(h(5.4, 0, 45.4))), right ? SKULL_R : SKULL_L, { ...SKULL_INK, e: Q.eyes > 0.2 ? '#ffd0a0' : '#0a0618', p: Q.eyes > 0.2 ? SOCKET : '#0a0618' }, 4.5);
    for (const s of [1, -1]) { const q = lit.at(g.W(eye(s * 2))); eyes.push([q[0], q[1]]); }
  } else if (up > 0.5 && Q.eyes > 0.2 && face > 0.1) for (const s of [1, -1]) {
    const p = g.W(eye(s * (priest ? 2.0 : 2.05)));
    const q = lit.at(p);
    // (two burning slits, slanting in and down to the nose)
    const left = lit.at(g.W(eye(s)))[0] < lit.at(g.W(eye(0)))[0];
    lay(lit, p, priest ? ['ww', 'hp'] : left ? ['h..', 'pwh', '.pp'] : ['..h', 'hwp', 'pp.'], { p: '#c0206a', h: SOCKET, w: '#ffd0a0' }, 2.6);
    eyes.push([q[0], q[1]]);
  }
  if (up <= 0.5 && face > 0) {
    for (const s of [1, -1]) lay(lit, g.W(H.to(h(4.1, s * 1.8, 48.9))), Q.dead > 0.5 ? ['dd'] : ['dd', 'wd'], { d: '#2a1238', w: '#f4e4d8' }, 1.6);
    lay(lit, g.W(H.to(h(4.7, 0, 44.6))), Q.dead > 0.5 ? ['dd'] : ['dd', 'dd'], { d: '#3a1030' }, 1.6);
  }
  if (up <= 0.5 && look !== 0 || (up > 0.5 && huge)) lay(lit, g.W(H.to(h(1.6, 0.8, 53.4))), ['r.r', 'rrr', '.r.'], { r: '#a02c40' }, 1.2);
  // (THE CULT'S MARK at the end of the stole: the skull, its jaw dropped)
  if (priest && Q.burn < 0.3) {
    const p = badge ?? belt;
    if (dot3(own, g.F) > 0) lay(lit, g.W(p), ['.bb.', 'bbbb', 'dbdb', 'bbbb', 'b..b', '.bb.'], { b: '#ffe6cc', d: '#54103e' }, 4);
  }
  const f0 = lit.at(g.W(J.arm.L.fist));
  const fist = [f0[0], f0[1]] as const;
  let flame: CuDrawn['flame'] = null;
  if (fa) {
    const q = lit.at(g.W(fa));
    blaze(lit, q[0], q[1] - 1, q[2] + 3 + Q.fire * 2, Q.fire, Q.stream, Q.flick, seed);
    flame = [q[0], q[1] - 5 * Q.fire, Q.fire];
  }
  if (Q.burn > 0) {
    // (his own fire on him: tongues of it out of his sleeve, his hem, his shoulders, his cowl, each with its own way; then embers)
    const out = 1 - clamp01((Q.burn - 0.92) / 0.24);
    const spots: V3[] = [J.arm.L.elbow, J.arm.L.fist, ring[2][1], ring[4][2], lerp3(ring[0][0], ring[0][1], 0.5), ring[14][1], ring[ring.length - 2][2], J.arm.L.top, H.to([-2, 0, 52]), J.arm.R.elbow, J.arm.R.top, ring[7][1]];
    const order = [0, 0.03, 0.15, 0.22, 0.3, 0.38, 0.42, 0.45, 0.56, 0.6, 0.64, 0.5];
    spots.forEach((p, i) => {
      const k = clamp01((Q.burn - order[i]) / 0.16) * out * (0.8 + 0.7 * hash(i, 1, seed));
      if (k < 0.12) return;
      const q = lit.at(g.W(p));
      blaze(lit, q[0], q[1], q[2] + 3.5, k * 1.15, [Q.stream[0] * (0.5 + hash(i, 2, 3)), -1.15], Q.flick + hash(i, 3, 3), seed + i);
    });
    for (let i = 0; i < 26 * clamp01((Q.burn - 0.6) / 0.3); i++) {
      const X = Math.round(C.ax + (hash(i, 1, 61) - 0.5) * 40), Y = Math.round(C.ay - 26 * hash(i, 2, 61) + 6), k = Y * C.w + X;
      if (lit.z[k] > -Infinity) lit.px.d.set([...FIRES[1 + Math.floor(hash(i, 3 + Math.floor(Q.flick * 4), 61) * 3)], 255], k * 4);
    }
  }
  if (bead) {
    const q = lit.at(g.W(bead));
    const dn = norm(add([0, 0, -1], Q.swing));
    blaze(lit, q[0], q[1] - 3, q[2] + 1, 0.42 + 0.6 * Q.smoke, [-dn[0] * 0.6, -1], Q.flick, seed + 2);
    return { fires: [], fist, px: lit.px, lit, J, flame, eyes, bead: [q[0], q[1]] };
  }
  const mid = lit.at(g.W(foot))[2], top = lit.at(g.W(H.to(h(-0.9, 0, 52))))[2];
  return { fires: fires.map((o, i) => { const q = lit.at(g.W(o.p)); return { x: q[0], y: q[1], front: q[2] > (o.big === 1 ? top - 0.8 : mid - 1), crown: o.big === 1, kind: o.big === 1 ? 2 : (i * 2) % 3 }; }), fist, px: lit.px, lit, J, flame, eyes, bead: null };
}
void seg; type _S = Seg; export type { _S };
