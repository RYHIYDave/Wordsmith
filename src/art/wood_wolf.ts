// THE SMALL WOLF OF THE HOLLOW WOOD, PAINTED ANEW FOR ITS AUTUMN (floor 9; behind `--autumnwood=1`, off). In a crowd the pale fog wolf (wolf_picked.ts) read as a
// sheep: a light woolly back, no haunch, no tail, its ears laid flat. WHAT STAYS: its size, its four sides, its poses, its lists and their timing (wolf2_moves.ts,
// wolf_picked_art.ts), eyes that burn in the dark, and that it is of the fog: it smokes from its brush and its heels, its spring leaves a torn streak, and it
// blows apart into fog, its eyes the last to go. WHAT IS NEW IS THE WOLF: a dark slate pelt in three calm planes, the low light only along its back and its brow;
// tall ears; a long narrow muzzle, paler under it; a ruff that hangs in points; a deep chest and a waist drawn up; four whole legs, the hind ones with their hocks;
// a full brush of a tail carried low.
import { stage } from './skin';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Figure, c01, h3, listOf, noise, paintFigure, step } from './picked_paint';
import type { Dot, Entry4, Look, Painted } from './picked_paint';
import { WF_STAND, frameOf, spineOf } from './wolf2_sculpt';
import type { WfPose } from './wolf2_sculpt';
import { TURNS, pour } from './wolf_picked';
import type { Ghost } from './wolf_picked';

const INKS = {
  ink: Array.from({ length: 7 }, () => [18, 14, 32] as const),
  pelt: [[24, 22, 38], [36, 36, 55], [52, 53, 74], [72, 74, 94], [99, 102, 117], [138, 140, 146], [188, 188, 180]],
  pale: [[44, 38, 52], [64, 56, 68], [90, 80, 88], [120, 110, 110], [150, 140, 134], [182, 172, 158], [212, 204, 184]],
  veil: [[44, 46, 68], [56, 58, 82], [70, 73, 98], [88, 92, 116], [110, 114, 136], [136, 140, 158], [168, 172, 184]],
  haze: [[44, 46, 68], [56, 58, 82], [70, 73, 98], [88, 92, 116], [110, 114, 136], [136, 140, 158], [168, 172, 184]],
  bone: [[58, 48, 62], [92, 78, 82], [132, 114, 106], [172, 154, 134], [208, 192, 164], [234, 222, 196], [250, 244, 226]],
  gum: [[40, 12, 32], [62, 18, 42], [92, 28, 56], [124, 42, 68], [156, 62, 82], [184, 90, 100], [208, 122, 122]],
  flame: [[96, 14, 58], [178, 28, 88], [240, 66, 120], [255, 134, 92], [255, 192, 84], [255, 230, 146], [255, 252, 228]],
} as const;
const THIN: Record<string, number> = { veil: 190, haze: 112 };
const L0 = listOf(INKS);
export const WOOD_LIST = { ...L0, pal: L0.pal.map((c, i) => (i < 3 ? c : [c[0], c[1], c[2], THIN[L0.names[Math.floor((i - 3) / 7)]] ?? 255]) as Entry4) };
const inkOf = WOOD_LIST.ink, TAU = Math.PI * 2, D = Math.PI / 180;
const SMALL = { w: 210, h: 160, ax: 105, ay: 112 }, WIDE = { w: 460, h: 320, ax: 230, ay: 190 };
const d3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a: V3, b: V3, k: number): V3 => add(a, mul(sub(b, a), k));
/** Its trunk, rump to breast: along, its line's height, half across, high above it, deep below it. */
const TRUNK: readonly (readonly number[])[] = [[-21, 25.6, 1.6, 2, 2.6], [-18.5, 26, 4.2, 4.2, 5.6], [-14, 26.2, 5.2, 5, 7], [-8.5, 25.8, 4.2, 4.6, 4.8], [-3, 25.4, 4.4, 5, 5.2], [3, 25.4, 5.6, 6.4, 8], [9, 26.2, 6.2, 8, 9.6], [14, 27.4, 5.6, 7.4, 8.4], [18, 28.4, 3.8, 4.8, 5]];

export function paintWoodWolf(g: Ghost, side: number): Painted & { eyes: { p: readonly [number, number]; k: number }[] } {
  const P: WfPose = { ...WF_STAND, ...g.P }, size = g.trail ? WIDE : SMALL, st = stage('front', size.ax, size.ay, size), F = new Figure(), fr = frameOf(45 + TURNS[side]), T = (p: V3): V3 => fr.P(p[0], p[1], p[2]);
  const S0 = spineOf(P), B = (q: V3): V3 => T(S0.turn(q)), H = (q: V3): V3 => T(S0.headTurn(q)), ch = g.churn, dying = g.dying === true, gone = dying ? c01(g.torn ?? 0) : 0;
  const cp = Math.cos(P.pitch * D), sp = Math.sin(P.pitch * D), base = 24 + P.lift - P.crouch * 6, long = 1 + P.stretch * 0.22 - P.crouch * 0.12;
  const own = (p: V3): V3 => { const a = d3(p, fr.F) - P.ahead, b = p[2] - base; return [(a * cp + b * sp) / long, d3(p, fr.L), 24 - a * sp + b * cp]; };
  // (blown apart: eaten by holes from its tail forward, its head the last)
  const eaten = (q: V3, last = 0): boolean => gone > 0.02 && 0.5 * noise(q[0] * 0.28, q[1] * 0.3, q[2] * 0.28) + 0.5 * pour(-q[0] * 0.2, q[2] * 0.4, q[1] * 0.2, ch, 4) + 0.012 * q[0] + last + 0.12 < gone * 1.25;
  /** Its coat: hair laid back in long strokes, in three steps; the light along its back, the dark under it. */
  const coat = (d: Dot, more = 0, s = 'pelt', last = 0): Look => {
    const q = own(d.p); if (d.inside || eaten(q, last)) return null;
    const hair = noise(q[0] * 0.16 + q[2] * 0.1, q[2] * 0.75 - q[0] * 0.14, q[1] * 0.3 + 5), ridge = d.n[2] > 0.74 ? 1.0 : d.n[2] > 0.5 ? 0.35 : 0, low = d.n[2] < -0.1 ? -0.9 : 0;
    return { s, o: more + ridge + low + (hair > 0.66 ? 0.7 : hair < 0.34 ? -0.7 : 0), hard: true };
  };
  // ITS LEGS: shoulder or thigh, then bone: bent as a wolf's are, a paw at the end of each; the two on his far side darker
  const near = d3(fr.L, st.eye) > 0 ? 1 : -1, paws: V3[] = [];
  ([[[10.5, 4.2, 21], 0, 1], [[10.5, -4.2, 21], 1, 1], [[-15, 4, 23], 2, 0], [[-15, -4, 23], 3, 0]] as const).forEach(([root, i, fore]) => {
    const a = (P.legs[i] + P.stretch * (fore ? 52 : -52)) * D, far = Math.sign(root[1]) !== near, dark = far ? -1.1 : 0, r = S0.turn([root[0], root[1], root[2]]), cr = P.crouch;
    const go = (p: V3, an: number, l: number): V3 => [p[0] + Math.sin(an) * l, p[1], Math.max(1.5, p[2] - Math.cos(an) * l)], nm = `leg${i}`, look = (o: number) => (d: Dot): Look => coat(d, dark + o);
    if (fore) {
      const el = go(r, a - 0.34 - cr * 0.7, 8.6), wr = go(el, a + 0.2 + cr * 0.9, 8.4), pw = go(wr, a * 0.6 + 0.05, 4.2);
      F.limb(`${nm}a`, nm, [T(add(r, [0.5, 0, 3.5])), T(mix(r, el, 0.5)), T(el)], [4.6, 3.9, 2.3], look(0)); F.limb(`${nm}b`, nm, [T(el), T(wr), T(pw)], [2.1, 1.5, 1.45], look(-0.2), fr.F, 9); paws.push(pw);
    } else {
      const kn = go(r, a + 0.52 + cr * 0.9, 9.4), hk = go(kn, a - 0.86 - cr * 1.5, 9.2), pw = go(hk, a * 0.6 + 0.14 + cr * 0.4, 7);
      F.limb(`${nm}a`, nm, [T(add(r, [-0.5, 0, 2])), T(mix(r, kn, 0.55)), T(kn)], [5.4, 4.6, 2.6], look(0)); F.limb(`${nm}b`, nm, [T(kn), T(mix(kn, hk, 0.5)), T(hk)], [2.4, 1.8, 1.45], look(-0.1), fr.F, 9); F.limb(`${nm}c`, nm, [T(hk), T(pw)], [1.45, 1.4], look(-0.2), fr.F, 9); paws.push(pw);
    }
    const pw = paws[paws.length - 1];
    F.ball(`paw${i}`, nm, T([pw[0] + 1.3, pw[1], Math.max(1.3, pw[2] - 0.5)]), [mul(fr.F, 2.9), mul(fr.L, 1.9), [0, 0, 1.35]], (d) => coat(d, dark + 0.5), undefined, 0.7);
  });
  // ITS TRUNK, and the ruff over neck and shoulders: its lower rim hangs in points
  F.grid('trunk', 'body', 16, TRUNK.length - 1, (u, v) => { const t = TRUNK[Math.round(v * (TRUNK.length - 1))], a = u * TAU, c = Math.cos(a), s = Math.sin(a); return B([t[0], c * t[2], t[1] + s * (s > 0 ? t[3] : t[4])]); }, (d) => coat({ ...d, inside: false }, -0.1), true, true, true);
  const ruff = (name: string, x: number, z: number, r: number, h: number, back: number, n: number, seed: number): void => F.grid(name, 'ruff', n * 2, 4, (u, v) => {
    const a = u * TAU, k = Math.round(u * n * 2), point = k & 1 ? 0 : 1 + 0.5 * h3(k, seed, 2), c = Math.cos(a), s = Math.sin(a), w = r * (0.8 + 0.3 * Math.sin(v * 2.2)), q: V3 = [x - back * v - v * v * point * 3.2, c * w, z + s * h * (0.86 + 0.24 * Math.sin(v * 2.2)) - v * v * point * (s < 0.2 ? 1.6 : -0.9)];
    return B(q);
  }, (d) => { const L = coat({ ...d, inside: false }, d.v > 0.84 ? -0.9 : 0.25, 'pelt', 0.1); return L; }, true, true, true);
  ruff('ruffA', 12, 27.4, 6.6, 9.4, 9, 9, 1); ruff('ruffB', 17, 28.2, 5.6, 7.6, 7, 8, 2);
  // (its hackles)
  for (let i = 0; i < 6; i++) { const x = 13 - i * 4.2, z = [35.2, 34.6, 33, 31.2, 30.4, 30.4][i], l = [6, 5.6, 4.8, 3.8, 3.2, 3][i]; F.limb(`hackle${i}`, 'body', [B([x, 0, z - 1.6]), B([x - l * 0.6, 0, z + l * 0.26]), B([x - l * 1.25, 0, z + l * 0.34])], [1.7, 1.1, 0.25], (d) => coat(d, 0.5), fr.L, 6); }
  // ITS BRUSH: full, low, dark at its tip, where it goes off in smoke
  {
    const ta = (P.tail - 16) * D, tr: V3 = [-19.5, 0, 27], at = (k: number): V3 => B(add(tr, [-19 * k * Math.cos(ta) * (1 - 0.18 * k), Math.sin(k * 3 + ch * TAU) * 1.1 * k, 19 * k * Math.sin(ta) - 5 * k * k]));
    F.limb('tail', 'tail', [at(0), at(0.25), at(0.55), at(0.82), at(1)], [2.2, 3.4, 4.1, 2.9, 0.5], (d) => coat(d, d.v > 0.74 ? -1.0 : 0.1), [0, 0, 1], 10);
  }
  // ITS HEAD: narrow, carried low; a long muzzle, paler below; ears that stand
  const hinge: V3 = [24.5, 0, 25.6], ja = (P.gape * 36 + 2) * D, JR = (q: V3): V3 => { const v = sub(q, hinge); return H(add(hinge, [v[0] * Math.cos(ja) + v[2] * Math.sin(ja), v[1], -v[0] * Math.sin(ja) + v[2] * Math.cos(ja)])); };
  const headLook = (o: number, s = 'pelt') => (d: Dot): Look => (eaten([30, d.p[1], d.p[2]], 0.1) ? null : { s, o: o + (d.n[2] > 0.66 ? 0.9 : d.n[2] < -0.25 ? -0.7 : 0), hard: true });
  F.limb('neck', 'ruff', [B([13, 0, 28.4]), H([21.5, 0, 28.4])], [6.2, 4.6], (d) => coat(d, 0.1, 'pelt', 0.1), fr.L);
  const hx = (q: V3): V3 => sub(H(add([24, 0, 28.4], q)), H([24, 0, 28.4]));
  F.ball('skull', 'head', H([24, 0, 28.4]), [hx([5.4, 0, 0]), hx([0, 4.4, 0]), hx([0, 0, 4.2])], headLook(0.1));
  for (const s of [1, -1]) F.limb(`cheek${s}`, 'head', [H([25.5, s * 2.6, 27]), H([22.4, s * 4.2, 25.6]), H([19.6, s * 5.2, 23.6])], [2.2, 1.9, 0.3], headLook(0.1, 'pale'), fr.F, 7);
  F.limb('muzzle', 'muzzle', [H([26.6, 0, 28.3]), H([31.6, 0, 27.3]), H([36.4, 0, 26.5])], [3.1, 2.1, 1.45], headLook(0.3), [0, 0, 1], 10);
  for (const s of [1, -1]) F.limb(`lip${s}`, 'muzzle', [H([27, s * 1.9, 26.8]), H([31.6, s * 1.4, 25.9]), H([35.6, s * 0.9, 25.5])], [1.2, 1.0, 0.7], headLook(0.2, 'pale'), [0, 0, 1], 7);
  F.ball('nose', 'nose', H([37, 0, 27]), [hx([1.3, 0, 0]), hx([0, 1.35, 0]), hx([0, 0, 1.05])], () => (gone > 0.7 ? null : { s: 'ink', o: 0 }), undefined, 0.5);
  F.limb('jaw', 'jaw', [JR([25.5, 0, 25]), JR([30.5, 0, 24.8]), JR([34.6, 0, 24.9])], [2.0, 1.4, 0.95], headLook(-0.5, 'pale'), [0, 0, 1], 8);
  if (P.gape > 0.14 && gone < 0.5) F.ball('maw', 'maw', mix(H([29.5, 0, 25.8]), JR([29.5, 0, 25.4]), 0.5), [hx([4.4, 0, 0]), hx([0, 1.3, 0]), hx([0, 0, 0.5 + P.gape * 1.7])], () => ({ s: 'gum', o: -0.8 }), undefined, 0.6);
  for (const s of [1, -1]) {
    F.limb(`brow${s}`, 'head', [H([23.6, s * 2, 31.9]), H([28.4, s * 2.2, 30.3])], [1.35, 0.8], headLook(1.1), [0, 0, 1], 7);
    const lay = (6 + P.ears * 34) * D, out = 0.28, E = (w: number, h: number, k: number): V3 => H([21.6 + w * 0.2 - Math.sin(lay) * h + k * 0.7, s * (2.7 + w + h * out), 31 + Math.cos(lay) * h]);
    F.grid(`ear${s}`, `ear${s}`, 8, 5, (u, v) => { const a = u * TAU, r = 2.75 * (1 - v) ** 0.75; return E(Math.cos(a) * r, v * 7.4, Math.sin(a) * r * 0.8); }, (d) => (gone > 0.5 ? null : { s: 'pelt', o: d3(d.n, H([1, 0, 0])) > 0.35 && d.v < 0.8 ? -1.2 : 0.9, hard: true }), true, true, true);
  }
  // FOG: it smokes from its heels and its brush, low, in a few long tongues of one tone, dark as it is
  const live = 1 - step(0.02, 0.3, gone);
  if (live > 0.02 && !g.bare) {
    const run = g.run ?? 0.5, reach = 15 + 17 * run;
    F.grid('smoke', 'smoke', 1, 1, (u, v) => { const f = -8 - (reach + 22) * v, z = -2 + 34 * u, p = S0.turn([Math.max(f, -22), 0, z]); return T([p[0] - Math.max(0, -22 - f) - (g.drag ?? 0) * 0.5 * v, -near * 2, Math.max(0.5, p[2] - 1)]); }, (d) => {
      const f = -8 - (reach + 22) * d.v, z = -2 + 34 * d.u; let on = -9;
      for (let i = 0; i < 6; i++) {
        const hind = i > 2, f0 = hind ? -28 - 3 * h3(i, 7, 1) : -14 - 4 * h3(i, 7, 1), u0 = hind ? 20 - 4 * (i - 3) : 2.5 + 2.6 * i, l = reach * (0.55 + 0.6 * h3(i, 7, 2)), t = (f0 - f) / l; if (t < 0 || t > 1) continue;
        const mid = u0 + (hind ? -3 : 1.5) * t + 2 * t * Math.sin(TAU * (ch * (i & 1 ? 1 : 2) + h3(i, 7, 3) + t * 0.8)), e = 1 - Math.abs(z - mid) / ((2.6 + 2.2 * h3(i, 7, 4)) * (1 - t) ** 0.6 + 0.05);
        if (e > on) on = e;
      }
      const hole = pour(-f * 0.16, z * 0.45, 3, ch, 9);
      return on > 0 && on * 0.8 + 0.12 - hole * 0.7 > (1 - live) * 0.9 ? { s: on > 0.5 ? 'veil' : 'haze', o: on > 0.5 ? 2.2 : 3.2, own: 1, soft: true } : null;
    }, false, false);
  }
  // ITS SPRING: a torn streak of itself behind it, and its eyes' fire in two lines
  if (g.trail && !g.bare) {
    const run = Array.from({ length: 9 }, (_, i) => g.trail!.at(i / 8)), tail0 = S0.turn([-16, 0, 24])[0], behind = (p: V3): number => tail0 - d3(p, fr.F);
    const drawn = (name: string, of: (S: ReturnType<typeof spineOf>) => V3, r: number, look: (k: number, d: Dot) => Look): void => F.limb(name, name, run.map((e) => { const p = of(spineOf(e.P)); return T([p[0] - e.back, p[1], p[2]]); }), run.map((_, i) => r * (1 - 0.8 * (i / 8))), (d) => look(d.v, d), [0, 0, 1], 8);
    ([[12, 29, 4.6], [0, 26, 5], [-14, 25, 4.6], [4, 16, 2.6]] as const).forEach(([x, z, r], i) => drawn(`smear${i}`, (S) => S.turn([x, 0, z]), r, (k, d) => (d.inside || behind(d.p) < 4 * noise(d.u * 5, i, 3) || noise(behind(d.p) * 0.07 + i * 3, d.u * 6, i) + 0.4 * noise(behind(d.p) * 0.3, d.u * 9, i + 4) > (0.95 - 0.8 * k) * g.trail!.k ? null : { s: k < 0.45 ? 'veil' : 'haze', o: 2.4 + k, own: 1, soft: true })));
    for (const s of [1, -1]) drawn(`fire${s}`, (S) => S.headTurn([27.4, s * 2.35, 29.4]), 1, (k, d) => (behind(d.p) < -3 || noise(behind(d.p) * 0.16, s, 5) + 0.3 > (0.6 - 0.4 * k) * g.trail!.k ? null : { s: 'flame', o: 5 - 3.4 * k, own: 1, soft: true }));
  }
  for (const b of g.bare ? [] : g.bursts ?? []) for (let i = 0; i < b.n; i++) {
    const L1 = 0.6 + 0.4 * h3(i, b.seed, 1), k = b.age / L1; if (k >= 1) continue;
    const a = h3(i, b.seed, 2) * TAU, e = b.flat ? 0.05 : (h3(i, b.seed, 3) - 0.35) * 1.5, far = b.far * (0.45 + 0.75 * h3(i, b.seed, 4)) * (1 - (1 - k) ** 2.4), r = (1.3 + 2.4 * h3(i, b.seed, 5)) * (1 - k ** 2) * (0.7 + 0.8 * k), c = add(b.p, [Math.cos(a) * far, Math.sin(a) * far, Math.sin(e) * far + 5 * k]);
    F.ball(`puff${b.seed}.${i}`, `puff${b.seed}.${i}`, T([c[0], c[1], Math.max(r * 0.5, c[2])]), [[r * (1.7 + h3(i, 6, 6)), 0, 0], [0, r * 1.8, 0], [0, 0, r * 1.15]], (d) => (d.inside || d3(d.n, st.eye) < 0.1 + 0.55 * k + 0.95 * (noise(d.x * 0.3 + i, d.y * 0.42, b.seed) - 0.35) ? null : { s: k < 0.45 ? 'veil' : 'haze', o: 2.6 + k, own: 1, soft: true }), undefined, 0.6);
  }
  const fire = P.eyes > 0.05 ? [1, -1].map((s) => ({ p: H([29.5, s * 3.2, 29]), r: 2.2, k: 0.55 * Math.min(1.4, P.eyes) })) : [], pic = paintFigure(F, st, size, inkOf, inkOf('ink', 0), { fires: fire, rim: !P.rimless });
  const eyes: { p: readonly [number, number]; k: number }[] = [], put = (x: number, y: number, c: number): void => { if (x >= 0 && y >= 0 && x < pic.w && y < pic.h) pic.d[y * pic.w + x] = c; };
  for (let y = 1; y < pic.h - 1; y++) for (let x = 1; x < pic.w - 1; x++) { const k = y * pic.w + x; if (pic.d[k] < 3) continue; let m = 0; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (pic.d[k + i + j * pic.w] > 2) m++; if (!m) pic.d[k] = 0; }
  // (its fangs, bared)
  if (gone < 0.3 && Math.max(P.snarl, P.gape) > 0.55) for (const s of [1, -1]) {
    const q = H([34.2, s * 1.3, 25.4]), a = pic.at(q), X = Math.floor(a[0]), Y = Math.floor(a[1]);
    if (pic.near(q) < pic.z[Y * pic.w + X] - 2.2) continue;
    put(X, Y, inkOf('bone', 6)); put(X, Y + 1, inkOf('bone', 5)); if (P.gape > 0.6) put(X, Y + 2, inkOf('bone', 4));
  }
  // (its eyes: two slits of fire that slant down to the muzzle)
  if (P.eyes > 0.05 && !g.bare) for (const s of [1, -1]) {
    const q = H([28, s * 2.7, 29.3]), a = pic.at(q), see = sub(H([28.6, s * 3.9, 29.6]), H([27.6, 0, 29.4])), to = pic.at(H([32, s * 2, 27.4])), facing = d3(norm(see), st.eye), k0 = Math.floor(a[1]) * pic.w + Math.floor(a[0]), hid = pic.near(q) < pic.z[k0] - 3;
    if ((facing < 0.05 || hid) && gone < 0.3) continue;
    const X = Math.floor(a[0]), Y = Math.floor(a[1]), dir = to[0] >= a[0] ? 1 : -1, hot = P.eyes > 1.2 ? 1 : 0, thin = facing < 0.4 && gone < 0.3;
    const stamp = thin ? ['dd.', 'pGd', '.pd'] : ['dddd.', 'pgGWd', '.pgGd'];
    stamp.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.' || (gone > 0.3 && c === 'd')) return; put(X + (i - (thin ? 1 : 2)) * dir, Y + j - 1, c === 'd' ? inkOf('ink', 0) : inkOf('flame', (c === 'p' ? 2 : c === 'g' ? 3.4 : c === 'G' ? 4.6 : 6) + hot * 0.8 - (P.eyes < 0.7 ? 1.6 : 0))); }));
    eyes.push({ p: a, k: Math.min(1.4, P.eyes) * (thin ? 0.45 : 1) });
  }
  return { ...pic, eyes };
}
