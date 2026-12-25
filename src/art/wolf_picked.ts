// THE FOG WOLF AS PICKED (floor 9; behind MOUNTAIN_SMALL_ANEW, in place of the wolf of blue glass). HIS WORDS ARE THE DESIGN: “The wolf is a fog wolf so work
// with that in your rework”; “More fog, less solid wolf”; eyes burning in the fog; never a friendly ghost dog. THE BODY IS DECEMBER'S, the one the game shows
// (wolf2_sculpt.ts, wolf2_moves.ts): its sculpt, its poses, its size, its sides. HERE IS ONLY THE PAINT (picked_paint.ts): grey fog with a little violet in
// it, thick as a pelt over head, ruff and chest, its locks combed back; behind and below it tears in patches one sees the ground through, and what tears off
// pours down and streams back. Only its eyes and its fangs are never fog.
import type { Hit } from '../dev/sculpt';
import { Field, LAST } from '../dev/sculpt';
import { Figure, c01, h3, lightOf, listOf, noise, paintFigure, step } from './picked_paint';
import type { Dot, Given, Look, Painted } from './picked_paint';
import { stage } from './skin';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { WF_STAND, frameOf, sculptWolf, spineOf } from './wolf2_sculpt';
import type { WfPose } from './wolf2_sculpt';

const INKS = {
  ink: Array.from({ length: 7 }, () => [22, 16, 40] as const),
  fog: [[44, 41, 56], [66, 63, 80], [92, 88, 106], [120, 116, 133], [150, 146, 161], [184, 180, 190], [214, 210, 214]],
  deep: [[24, 18, 38], [32, 25, 48], [44, 36, 60], [58, 49, 74], [76, 66, 90], [98, 88, 108], [124, 114, 130]],
  veil: [[92, 86, 112], [114, 108, 132], [140, 134, 154], [166, 160, 176], [190, 185, 197], [212, 208, 215], [234, 231, 230]],
  haze: [[110, 104, 128], [130, 124, 146], [152, 146, 164], [174, 168, 183], [194, 189, 200], [214, 210, 216], [232, 229, 228]],
  bone: [[58, 48, 62], [92, 78, 82], [132, 114, 106], [172, 154, 134], [208, 192, 164], [234, 222, 196], [250, 244, 226]],
  gum: [[40, 12, 32], [62, 18, 42], [92, 28, 56], [124, 42, 68], [156, 62, 82], [184, 90, 100], [208, 122, 122]],
  flame: [[96, 14, 58], [178, 28, 88], [240, 66, 120], [255, 134, 92], [255, 192, 84], [255, 230, 146], [255, 252, 228]],
} as const;
const THIN: Record<string, number> = { veil: 176, haze: 104 };
const L0 = listOf(INKS);
/** Its colours: fog going thin is seen through. */
export const LIST = { ...L0, pal: L0.pal.map((c, i) => (i < 3 ? c : [c[0], c[1], c[2], THIN[L0.names[Math.floor((i - 3) / 7)]] ?? 255]) as readonly [number, number, number, number]) };
export const inkOf = LIST.ink;
const SEAM = inkOf('ink', 0), TAU = Math.PI * 2, VEIL = 2.5, HAZE = 4.5;
const sideFar = (l: number): number => (l > 0 ? 1 : -1);
/** Its four sides, as December's wolf has them (wolf2_art.ts WF_SIDES), as turns of its own body to its left. */
export const TURNS = [0, 90, -90, 180] as const;
const SMALL = { w: 210, h: 160, ax: 105, ay: 112 }, WIDE = { w: 460, h: 320, ax: 230, ay: 190 }, D = Math.PI / 180;

/** Noise that streams: `s` runs on with the fog's churning and comes round whole every turn of it. */
export function pour(s: number, a: number, b: number, churn: number, seed: number): number {
  const P = 6, q = (((s - churn * P) % P) + P) % P, k = step(P - 1.5, P, q), n = noise(q, a, b + seed * 7.3);
  return n * (1 - k) + noise(q - P, a, b + seed * 7.3) * k;
}
/** LOCKS of it, laid back like a pelt: `s` along the way they lie, `a` across: light at their roots, dark under their tips. */
function lock(s: number, a: number, seed: number): number {
  let best = 0, top = -9;
  for (let r = 0; r < 2; r++) {
    const row = Math.floor(s) - r, col = Math.floor(a + 0.5 * (row & 1)), f = s - row, x = a + 0.5 * (row & 1) - col - 0.5, h = h3(row, col, seed), long = 1.35 + 0.5 * h, edge = 0.52 * (1 - (f / long) ** 1.6);
    if (f < long && Math.abs(x + 0.12 * Math.sin(f * 3 + h * 6)) < edge && row > top) { top = row; best = f / long > 0.72 ? 1.05 : f / long < 0.25 ? -0.9 : 0.5 - 1.2 * Math.max(0, x) * 1.2; }
  }
  return top < -8 ? -1.1 : best;
}

export interface Ghost {
  P: WfPose;
  /** The fog's churning (a whole turn is 1), and how far behind it the air has dragged what hangs off it (lengths, its forward). */
  churn: number;
  drag?: number;
  /** How far it is torn open beyond its own thinning (0 to 1 and more: gone); how whole its head is made for its bite. */
  torn?: number;
  whole?: number;
  /** Dying: nothing of it is left but its eyes in the end. */
  dying?: boolean;
  /** Its spring: where it was, 0 now to 1 as it left the ground: how far back (lengths), in what pose; how strong. */
  trail?: { at: (k: number) => { P: WfPose; back: number }; k: number };
  bursts?: { p: V3; age: number; n: number; seed: number; far: number; flat?: boolean }[];
  /** (its flat shape only, to be laid over December's: nothing torn out of it, nothing that leaves it) */
  bare?: boolean;
  /** How far its fog streams back (0.5 as it stands, 1 as it runs). */
  run?: number;
}
/** A point of its body as it is built, in its own lengths where the pose has it. */
export const bodyAt = (P: WfPose, q: V3): V3 => spineOf(P).turn(q);
export function paintWolf(g: Ghost, side: number): Painted & { eyes: { p: readonly [number, number]; k: number }[] } {
  const P: WfPose = { ...WF_STAND, ...g.P }, size = g.trail ? WIDE : SMALL, st = stage('front', size.ax, size.ay, size), F = new Figure(), yaw = 45 + TURNS[side], fr = frameOf(yaw), T = (p: V3): V3 => fr.P(p[0], p[1], p[2]);
  const S0 = spineOf(P), B = (q: V3): V3 => T(S0.turn(q)), H = (q: V3): V3 => T(S0.headTurn(q)), ch = g.churn, whole = g.whole ?? 0, dying = g.dying === true, tear = g.torn ?? 0, gone = dying ? c01(tear) : 0;
  const L = lightOf(st), d3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // (a point of it back in the lengths it was built in: the pose undone)
  const cp = Math.cos(P.pitch * D), sp = Math.sin(P.pitch * D), base = 24 + P.lift - P.crouch * 6, long = 1 + P.stretch * 0.22 - P.crouch * 0.12;
  const own = (p: V3): V3 => { const a = d3(p, fr.F) - P.ahead, b = p[2] - base; return [(a * cp + b * sp) / long, d3(p, fr.L), 24 - a * sp + b * cp]; };
  // HOW THICK IT IS at a place of its own body: whole over head, ruff and chest; torn toward the haunch and under the belly
  const thick = (q: V3): number => (g.bare ? 9 : 1.2 - 0.86 * step(6, -14, q[0]) - 0.3 * step(20, 14, q[2]) * step(12, 4, q[0]) - tear * (dying ? 1.5 : 1.3) + 0.35 * whole);
  const sideL = d3(fr.L, st.eye);
  const hits: Hit[] = [], dr = sculptWolf('front', P, yaw, size, (h) => { hits.push({ ...h }); }), field = LAST.sc ? new Field(LAST.sc) : null, eyeAt = S0, dots = new Map<string, Given[]>(), at0 = new Map<number, Hit>();
  for (const h of hits) { const k = h.y * size.w + h.x, was = at0.get(k); if (!was || st.near(h.p) >= st.near(was.p)) at0.set(k, h); }
  const eyes3 = [1, -1].map((s) => T(eyeAt.headTurn([27.4, s * 2.35, 29.4])));
  for (const h of at0.values()) {
    const tag = h.prim.tag ?? h.prim.piece, q = own(h.p), a = Math.atan2(q[2] - 24, q[1]), head = ['head', 'muzzle', 'nose', 'brow', 'jaw', 'ear', 'neck'].includes(tag), mane = tag === 'ruff' || (head && tag === 'neck');
    let look: Look = null;
    if (h.prim.piece === 'fang') look = dying && gone > 0.55 ? null : { s: 'bone', o: 1.6 };
    else if (h.prim.piece === 'maw') look = dying && tear > 0.35 ? null : { s: 'gum', o: -0.8 };
    else {
      const foreleg = /^leg[01]$/.test(h.prim.piece), nearHind = h.prim.piece === (sideL > 0 ? 'leg2' : 'leg3'), near = Math.min(...eyes3.map((e) => Math.hypot(...sub(h.p, e)))), limb = tag === 'leg' || tag === 'shin' || tag === 'tail';
      const n = head ? 0.5 + 1.3 * noise(q[0] * 0.35, q[1] * 0.35, q[2] * 0.35) : 0.5 + 1.55 * pour(-q[0] * 0.25, q[2] * 0.36, Math.abs(q[1]) * 0.1, ch, 1) + 0.3 * pour(-q[0] * 0.4, q[2] * 0.6, 3, ch, 2);
      const k = (head ? 1.6 - tear * (dying ? 2.1 : 0.35) + 0.4 * whole : thick(q) - (limb && !g.bare ? (tag === 'leg' ? 0.1 : 0.34) * (1 - whole) : 0) + (dying && tear > 0.05 ? 0 : foreleg ? 1.2 : nearHind && tag === 'leg' ? 0.8 : (tag === 'haunch' || tag === 'waist') && q[1] * sideL > 0 && q[2] < 27 ? 0.42 : 0)) - n;
      if (k >= 0) {
        const l = lock(-q[0] * (mane ? 0.2 : 0.15) - 0.05 * q[2], (a / TAU) * (mane ? 9 : 7) + 20, 3), drift = pour(-q[0] * 0.13 + q[2] * 0.05, q[2] * 0.4, q[1] * 0.2, ch, 5);
        if (tag === 'nose' || near < 2.5 || h.prim.piece === 'eye') look = { s: 'deep', o: 0.1 };
        else if (head && tag !== 'neck') look = { s: 'fog', o: (tag === 'brow' ? 1.5 : tag === 'jaw' ? -0.8 : tag === 'ear' ? (q[2] > 31.6 ? 0.9 : -1.4) : -0.3) + (tag === 'muzzle' ? (h.n[2] > 0.6 ? 0.5 : -0.6) : 0) + 0.5 * noise(q[0] * 0.8, q[1] * 0.8, q[2] * 0.8), hard: true };
        else look = k < 0.075 && !head ? { s: 'veil', o: VEIL, own: 1, soft: true } : { s: 'fog', o: l * (mane ? 1.3 : 0.8) + 1.1 * drift + 0.1 + (h.n[2] > 0.72 && q[2] > 28 && !limb ? 1.5 : 0) - (limb ? 0.6 : 0) - (foreleg ? (h.prim.piece === (sideL > 0 ? 'leg0' : 'leg1') ? 0.3 : 1.2) : 0), soft: !head && !foreleg && k < 0.2, hard: true };
      }
    }
    if (!look) continue;
    // (does the light reach it: a few steps toward the light through the sculpt)
    let lit = true;
    if (field && d3(h.n, L) > 0) for (let i = 1; i < 9 && lit; i++) { const m = 0.9 + i * 1.7; if (field.at(add(add(h.p, mul(h.n, 0.6)), mul(L, m))).d < -0.15) lit = false; }
    const piece = ['jaw', 'maw', 'fang', 'eye'].includes(h.prim.piece) ? h.prim.piece : h.prim.piece.startsWith('leg') || h.prim.piece === 'tail' ? h.prim.piece : head && tag !== 'neck' && tag !== 'ear' ? 'head' : 'body';
    if (!dots.has(piece)) dots.set(piece, []);
    dots.get(piece)!.push({ x: h.x, y: h.y, p: h.p, n: h.n, look, lit });
  }
  for (const [piece, list] of dots) F.given(piece, piece, list);
  // HIS FORELEGS, down to the ground: bent, dark, a paw at the end of each (above, they are the sculpt's)
  const live = g.bare ? 0 : 1 - step(0.35, 0.95, gone), back = (v: V3): V3 => T([v[0], v[1], v[2]]);
  if (gone < 0.1) for (const [i, y] of [[0, 3.8], [1, -3.8]] as const) {
    const a = (P.legs[i] + P.stretch * 55) * D, r0 = S0.turn([11, y, 20]), k1 = add(r0, [Math.sin(a) * 9, 0, -Math.cos(a) * 9]), b = a - 0.35 - P.crouch * 0.6, k2 = add(k1, [Math.sin(b) * 5.6, 0, -Math.cos(b) * 5.6]), far = (sideL > 0) !== (y > 0), low: V3 = [k2[0], k2[1], Math.max(2.2, k2[2])];
    const down = Math.max(1, Math.min(5.5, low[2] - 1.3)), paw: V3 = [low[0] + 0.6 + 0.35 * Math.sin(b) * down, low[1], low[2] - down], dark = far ? -2 : -1;
    F.limb(`fore${i}`, `leg${i}`, [T(k1), T(low), T(paw)], [2, 1.45, 1.3], (d) => ({ s: 'fog', o: dark + (Math.cos(d.u * TAU) > 0.5 ? 0.6 : 0), hard: true }), back([1, 0, 0]), 9);
    F.ball(`paw${i}`, `leg${i}`, T([paw[0] + 1.3, paw[1], Math.max(1.1, paw[2])]), [mul(back([1, 0, 0]), 2.7), mul(back([0, 1, 0]), 1.75), [0, 0, 1.25]], (d) => { const q = own(d.p); return { s: 'fog', o: Math.abs(((q[1] - y) * 0.9 + 10.5) % 1 - 0.5) > 0.4 && d.n[2] < 0.7 ? -2.6 : dark + 0.7, hard: true }; }, undefined, 0.7);
  }
  // FOG THAT LEAVES IT: flat torn layers, each of one tone and with no light or shade of its own: the thin pale one behind, the denser one nearer him. Long
  // wisps that begin inside flank and haunch, narrow as they stream back, are eaten by holes, and end in points and a few loose dots. They hang in the plane he runs in.
  if (live > 0.02) {
    const run = g.run ?? 0.5, reach = 22 + 26 * run;
    const layer = (name: string, y: number, seed: number, count: number, stuff: string, tone: number, thin: number): void => {
      const W = Array.from({ length: count }, (_, i) => { const a = h3(i, seed, 1), b = h3(i, seed, 2), c = h3(i, seed, 3); return { f: -3 - 17 * ((i + 0.6 * a) / count), u: 9 + 20 * (((i * 7) % count) + 0.7 * b) / count, len: reach * (0.42 + 0.75 * c), w: (2.3 + 2.4 * h3(i, seed, 4)) * thin, ph: h3(i, seed, 5), fall: 3 + 7 * h3(i, seed, 6) }; });
      const F0 = 4, B0 = -22 - reach * 1.2, U0 = -3, U1 = 40;
      F.grid(name, name, 1, 1, (u, v) => { const f = F0 + (B0 - F0) * v, z = U0 + (U1 - U0) * u, p = S0.turn([Math.max(f, -22), y, z]); return T([p[0] - Math.max(0, -22 - f) - (g.drag ?? 0) * 0.5 * v, p[1], Math.max(0.5, p[2] - 1)]); }, (d) => {
        const f = F0 + (B0 - F0) * d.v, z = U0 + (U1 - U0) * d.u;
        const hole = 1.1 * pour(-f * 0.13, z * 0.42, seed, ch, seed) + 0.6 * pour(-f * 0.3, z * 0.95, seed + 3, ch, seed + 1);
        let best = -9, tail = 0;
        for (const w of W) {
          const t = (w.f - f) / w.len;
          if (t < -0.25 || t > 1.25) continue;
          const mid = w.u - w.fall * Math.max(0, t) ** 1.2 + (1.2 + 2.2 * Math.max(0, t)) * Math.sin(TAU * (ch * (w.ph > 0.5 ? 1 : 2) + w.ph + t * 0.9)), wide = w.w * (t < 0 ? 1 + t * 3 : (1 - Math.min(1, t)) ** 0.8);
          const e = 1 - Math.abs(z - mid) / Math.max(0.01, wide) - 0.55 * Math.max(0, t);
          if (e > best) best = e;
          if (t > 0.7 && Math.abs(z - mid) < 2.6) tail = Math.max(tail, 1.25 - t);
        }
        const on = best > 0.05 && best * 0.62 + 0.03 - hole * 1.6 > (1 - live) * 0.9;
        // (a few loose dots off the points)
        const loose = !on && tail > 0 && h3(Math.floor((f + ch * 24) * 0.55), Math.floor(z * 0.55), seed + 8) > 0.965 - 0.03 * tail && live > 0.6;
        return on || loose ? { s: stuff, o: tone, own: 1, soft: true } : null;
      }, false, false);
    };
    layer('pale', -sideFar(sideL) * 3, 5, 8, 'haze', HAZE, 1.25);
    layer('dense', sideFar(sideL) * 0.5, 17, 7, 'veil', VEIL, 0.95);
  }
  // ITS SPRING: its fog drawn out behind it, and its eyes' fire in two torn lines; all of it behind it, never across its own body
  if (g.trail && !g.bare) {
    const run = Array.from({ length: 9 }, (_, i) => g.trail!.at(i / 8)), tail0 = S0.turn([-16, 0, 24])[0], behind = (p: V3): number => tail0 - d3(p, fr.F);
    const drawn = (name: string, of: (S: ReturnType<typeof spineOf>) => V3, r: number, look: (k: number, d: Dot) => Look): void => F.limb(name, name, run.map((e) => { const p = of(spineOf(e.P)); return T([p[0] - e.back, p[1], p[2]]); }), run.map((_, i) => r * (1 - 0.8 * (i / 8))), (d) => look(d.v, d), [0, 0, 1], 8);
    ([[14, 28, 4.2], [2, 26, 4.8], [-14, 25, 5], [6, 17, 3], [-8, 18, 3]] as const).forEach(([x, z, r], i) => drawn(`smear${i}`, (S) => S.turn([x, 0, z]), r, (k, d) => (d.inside || behind(d.p) < 5 * noise(d.u * 5, i, 3) || noise(behind(d.p) * 0.085 + i * 3, d.u * 5, i) + 0.45 * noise(behind(d.p) * 0.3, d.u * 9, i + 4) + 0.3 > (0.36 - 0.36 * k) * g.trail!.k + 0.03 ? null : { s: k < 0.35 ? 'veil' : 'haze', o: k < 0.35 ? VEIL : HAZE, own: 1, soft: true })));
    for (const s of [1, -1]) drawn(`fire${s}`, (S) => S.headTurn([27.4, s * 2.35, 29.4]), 1, (k, d) => (behind(d.p) < -3 || noise(behind(d.p) * 0.16, s, 5) + 0.3 > (0.6 - 0.4 * k) * g.trail!.k ? null : { s: 'flame', o: 5 - 3.4 * k, own: 1, soft: true }));
  }
  // FOG BLOWN OUT OF IT: torn puffs, slowing and thinning
  for (const b of g.bare ? [] : g.bursts ?? []) for (let i = 0; i < b.n; i++) {
    const L1 = 0.6 + 0.4 * h3(i, b.seed, 1), k = b.age / L1;
    if (k >= 1) continue;
    const a = h3(i, b.seed, 2) * TAU, e = b.flat ? 0.05 : (h3(i, b.seed, 3) - 0.35) * 1.5, far = b.far * (0.45 + 0.75 * h3(i, b.seed, 4)) * (1 - (1 - k) ** 2.4), r = (1.4 + 2.7 * h3(i, b.seed, 5)) * (1 - k ** 2) * (0.7 + 0.8 * k), c = add(b.p, [Math.cos(a) * far, Math.sin(a) * far, Math.sin(e) * far + 5 * k]);
    F.ball(`puff${b.seed}.${i}`, `puff${b.seed}.${i}`, T([c[0], c[1], Math.max(r * 0.5, c[2])]), [[r * (1.2 + h3(i, 6, 6)), 0, 0], [0, r * 1.3, 0], [0, 0, r * 0.8]], (d) => (d.inside || noise(d.p[0] * 0.45 + i, d.p[1] * 0.45, d.p[2] * 0.55) + 0.5 * noise(d.u * 7, d.v * 7 + i, k * 2) > 0.2 - 0.42 * k ? null : { s: k < 0.4 ? 'veil' : 'haze', o: k < 0.4 ? VEIL + 1 : HAZE, own: 1, soft: true }), undefined, 0.6);
  }
  const fire = P.eyes > 0.05 ? [1, -1].map((s) => ({ p: H([29, s * 3.4, 28.6]), r: 2.4, k: 0.7 * Math.min(1.4, P.eyes) })) : [], pic = paintFigure(F, st, size, inkOf, SEAM, { fires: fire, rim: !P.rimless });
  const eyes: { p: readonly [number, number]; k: number }[] = [], put = (x: number, y: number, c: number): void => { if (x >= 0 && y >= 0 && x < pic.w && y < pic.h) pic.d[y * pic.w + x] = c; };
  // (single dots of its fog that hang alone are nothing)
  for (let y = 1; y < pic.h - 1; y++) for (let x = 1; x < pic.w - 1; x++) { const k = y * pic.w + x; if (pic.d[k] < 3) continue; let m = 0; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (pic.d[k + i + j * pic.w] > 2) m++; if (!m) pic.d[k] = 0; }
  // ITS FANGS, bared: two dots of bone each, never lost in the fog
  if (!g.bare && gone < 0.3 && Math.max(P.snarl, P.gape) > 0.55) for (const s of [1, -1]) {
    const q = H([33.2, s * 1.4, 25.4]), a = pic.at(q), X = Math.floor(a[0]), Y = Math.floor(a[1]);
    if (st.near(q) < (dr.z[Y * size.w + X] ?? -1e9) - 2.2) continue;
    put(X, Y, inkOf('bone', 6)); put(X, Y + 1, inkOf('bone', 5)); if (P.gape > 0.6) put(X, Y + 2, inkOf('bone', 4));
  }
  // ITS EYES, where December's are: slits of fire under the brow that slant down to the muzzle, a dark hollow round them
  if (P.eyes > 0.05 && !g.bare) for (const s of [1, -1]) {
    const q = H([27.6, s * 2.5, 29.4]), a = pic.at(q), see = sub(H([28.4, s * 3.9, 29.6]), H([27.4, 0, 29.4])), to = pic.at(H([31, s * 2, 27.6])), facing = d3(norm(see), st.eye), k0 = Math.floor(a[1]) * size.w + Math.floor(a[0]), hid = st.near(q) < (dr.z[k0] ?? -1e9) - 3.4;
    if ((facing < 0.05 || hid) && gone < 0.3) continue;
    const X = Math.floor(a[0]), Y = Math.floor(a[1]), dir = to[0] >= a[0] ? 1 : -1, hot = P.eyes > 1.2 ? 1 : 0, thin = facing < 0.4 && gone < 0.3;
    const stamp = thin ? ['ddd.', 'pGWd', '.pGd'] : ['.dddd.', 'dpgGgd', 'dpGWWG', '.dpgGd'];
    stamp.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.' || (gone > 0.3 && c === 'd')) return; put(X + (i - (thin ? 1 : 3)) * dir, Y + j - (thin ? 1 : 2), c === 'd' ? inkOf('deep', 0) : inkOf('flame', (c === 'p' ? 2 : c === 'g' ? 3.4 : c === 'G' ? 4.6 : 6) + hot * 0.8 - (P.eyes < 0.7 ? 1.6 : 0))); }));
    eyes.push({ p: a, k: Math.min(1.4, P.eyes) * (thin ? 0.45 : 1) });
  }
  return { ...pic, eyes };
}
