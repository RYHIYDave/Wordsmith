// THE RIME SHADE AS PICKED (floor 20; behind DANCERS_ANEW, in place of the one under a frozen fall). HIS PICK IS THE DESIGN: “Rime Shade (Recommended)”, offered as: a
// hunched figure of frost and fog, icicles for fingers; its breath sends a creeping line of rime along the floor. “Grey fog, bone white, no colour at all.” THE BODY IS
// rime_shade.ts's own, solid for solid, at rime_shade_moves.ts's own poses: hump, plates, spikes, hood, hollow, eyes. HERE IS ONLY THE PAINT (picked_paint.ts): the fog of its
// body in long folds; the frost broken into plates; the hood a cowl, its hollow black; and what is loose of it, fog, breath and rime, in flat torn layers of one tone each.
import { BODY_ONLY } from './body_only';
import type { Moment } from './new_mobs3';
import { TILE3 } from './new_mobs3';
import { Figure, c01, dot, fbm, h3, listOf, noise, paintFigure, step } from './picked_paint';
import type { Dot, Look, Painted } from './picked_paint';
import { RS_BODY, RS_CANVAS, RS_FROST, RS_FOG, RS_FOG_DEEP, RS_HOLLOW, RS_ICE, fingersOf, humpOf } from './rime_shade';
import { INK } from './kit';
import { RIME_SHADE, RS_SAY, hollowOf } from './rime_shade_moves';
import { stage, wornOn } from './skin';
import type { PaintView, Ring } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const flat = (c: readonly [number, number, number]): (readonly [number, number, number])[] => Array.from({ length: 7 }, () => c);
export const RIME_INKS = {
  ink: flat([15, 14, 24]),
  fog: [[25, 26, 34], [38, 40, 49], [56, 59, 68], [79, 83, 92], [107, 111, 120], [143, 147, 155], [190, 194, 200]],
  deep: [[18, 19, 27], [27, 29, 37], [40, 42, 51], [56, 59, 68], [77, 81, 90], [105, 109, 118], [145, 149, 157]],
  frost: [[50, 55, 69], [80, 87, 104], [116, 125, 144], [156, 166, 183], [196, 205, 217], [227, 233, 240], [250, 252, 253]],
  // (hoar frost: white, two blues in its shade)
  hoar: [[88, 102, 136], [88, 102, 136], [128, 144, 178], [184, 196, 216], [222, 229, 238], [242, 246, 249], [255, 255, 255]],
  // (an icicle: blue in its core, one side of it bright; and the breath, a faint blue grey: flat)
  core: [[44, 54, 82], [62, 76, 110], [86, 103, 140], [118, 137, 172], [168, 186, 212], [222, 233, 245], [255, 255, 255]],
  cold: [[74, 82, 100], [98, 108, 128], [124, 136, 157], [152, 164, 184], [180, 191, 208], [210, 219, 231], [255, 255, 255]],
  ice: [[60, 67, 82], [94, 104, 122], [134, 146, 165], [174, 186, 202], [210, 219, 229], [237, 243, 247], [255, 255, 255]],
  dark: [[7, 8, 11], [10, 11, 15], [14, 15, 20], [19, 20, 27], [26, 27, 35], [35, 37, 46], [48, 50, 60]],
  // (what is loose: flat, one tone to a layer)
  mist: [[58, 61, 70], [84, 88, 97], [112, 116, 125], [142, 147, 155], [176, 181, 189], [212, 217, 224], [244, 247, 250]],
  eye: [[60, 14, 38], [110, 26, 62], [184, 48, 98], [232, 78, 132], [255, 124, 166], [255, 176, 204], [255, 230, 240]],
  wet: [[128, 132, 141], [150, 154, 162], [172, 176, 183], [194, 198, 204], [214, 217, 222], [232, 235, 238], [248, 250, 251]],
} as const;
const LIST = listOf(RIME_INKS);
export const RIME_LIST = LIST;
const ink = LIST.ink, SEAM = ink('ink', 0), TAU = Math.PI * 2;
export const RIME_CANVAS = RS_CANVAS;
export const RIME_VIEWS: readonly PaintView[] = ['front', 'rear', 'frontL', 'rearL'];
const len = (v: V3): number => Math.hypot(...v), fr = (v: number): number => v - Math.floor(v);

/** Frost in plates: broken panes, no two of one size, each lying a little otherwise in the light, a dark crack between them; `k` how many to a length. */
function plates(p: V3, k: number, seed: number): number {
  const q: V3 = [p[0] * k, p[1] * k, p[2] * k * 0.8], b = q.map(Math.floor);
  let d1 = 9, d2 = 9, id = 0;
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const X = b[0] + x, Y = b[1] + y, Z = b[2] + z, d = Math.hypot(X + h3(X + seed, Y, Z) - q[0], Y + h3(X, Y + seed, Z + 5) - q[1], Z + h3(X + 9, Y, Z + seed) - q[2]);
    if (d < d1) { d2 = d1; d1 = d; id = h3(X + 3, Y + seed, Z + 1); } else if (d < d2) d2 = d;
  }
  return d2 - d1 < 0.075 ? -1.0 : (id - 0.42) * 1.9;
}
const HEX = new Map<string, string>([...RS_FROST.map((c) => [c, 'frost'] as const), ...RS_ICE.map((c) => [c, 'ice'] as const), ...RS_FOG.map((c) => [c, 'fog'] as const), ...RS_FOG_DEEP.map((c) => [c, 'deep'] as const), [RS_HOLLOW, 'dark'], [INK, 'dark']]);

export interface RimePainted extends Painted { eyes: { p: readonly [number, number]; k: number }[] }
/** THE RIME SHADE at a moment of a move, from one of its four sides; `bare`: its solids alone, nothing loose, nothing torn. */
export function paintRimePicked(m: Moment, side: number, bare = false, asleep = false): RimePainted {
  const st = stage(RIME_VIEWS[side], RS_CANVAS.ax, RS_CANVAS.ay, RS_CANVAS), { s, t } = m, F = new Figure(), bits = RIME_SHADE.bits(st, m), say = RS_SAY;
  const frost = c01(say.frost(m)), formed = bare ? 1 : c01(say.formed(m)), tear = bare ? 0 : c01(say.tear(m)), stream = say.stream(m), hands = say.hands(m), br = say.breath(m), roll = t * 1.1;
  // --- coming apart: in patches that open and widen, its top last to go; torn through by a blow: one long slanting rent ---
  const [uf, ul] = s.upper, cut = norm(add(mul(ul, 0.8), [0, 0, 0.6]));
  const churn = (p: V3): number => fbm(p[0] * 0.17 + 3, p[1] * 0.17, p[2] * 0.12 - roll * 0.6) * 0.95 + 0.52;
  const gone = (p: V3, loose = 0): boolean => {
    if (formed > 0.999 && tear < 0.01) return false;
    if (churn(p) < 1.15 * (1 - formed) + loose - 0.02) return formed < 0.999;
    const w = sub(p, s.ribs), a = Math.abs(dot(w, cut) - 2.2 * noise(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5));
    return tear > 0.01 && a < 1.9 * tear && len(w) < 17;
  };
  const wrap = (f: (d: Dot) => Look, loose = 0) => (d: Dot): Look => {
    if (gone(d.p, loose)) return null;
    // (at the rim of what has opened it is only fog, flat)
    return formed < 0.999 && churn(d.p) < 1.15 * (1 - formed) + 0.06 + 0.3 * (1 - formed) ? { s: 'mist', o: d.inside ? 0 : churn(d.p) * 9 % 2 > 1 ? 2 : 1, own: 1, soft: true } : f(d);
  };
  // (its fog: long soft folds that run down it, a slow churn in them; hard steps, as all heavy stuff here)
  const fogLook = (stuff: string, seed: number, lift = 0) => (d: Dot): Look => {
    if (d.inside) return { s: 'dark', o: 0 };
    const a = d.u * TAU, w = fbm(Math.cos(a) * 1.5 + seed, Math.sin(a) * 1.5, d.v * 2.2 - roll * 0.35), c = fr(d.u * 7 + 0.75 * w + 0.12 * Math.sin(d.v * 6 + seed));
    return { s: stuff, o: lift + (c < 0.13 ? -1.5 : c > 0.66 ? -0.6 : 0) + (w > 0.5 ? 0.7 : 0), hard: true, streak: Math.abs(c - 0.4) < 0.07 && noise(d.v * 9 + seed, d.u * 20, 3) > 0.22 };
  };
  const local = (p: V3, c: V3, ax: readonly [V3, V3, V3]): V3 => { const w = sub(p, c); return ax.map((x) => dot(w, x) / dot(x, x)) as unknown as V3; };

  // ITS BODY IS ONE SHROUD FROZEN STIFF, from its neck over its hump and its knees to the torn foot of it: hard folds that run slanting round it, from a shoulder down to the
  // other hip, each breaking off in an edge with ice along it. Nothing of a body is seen through it.
  const cloths = bits.filter((b) => b.shape.k === 'cloth').map((b) => (b.shape as { rings: Ring[] }).rings), up = cloths[1], down = cloths[0], rings: Ring[] = [...up.slice(1).reverse(), ...down.slice().reverse()];
  const NU = 72, NV = 60, H0 = humpOf(s), rad: Float64Array = new Float64Array(NU * (NV + 1)), mids: V3[] = [], outs: V3[] = [], along: number[] = [];
  {
    const L = [0];
    for (let i = 1; i < rings.length; i++) L.push(L[i - 1] + Math.hypot(...sub(rings[i].c, rings[i - 1].c)) + 0.01);
    const lumps: [V3, readonly [V3, V3, V3]][] = [[H0.c, H0.ax]], leg = RS_BODY.legR[0] * 1.05;
    for (const [h, k] of [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const) for (const q of [0.15, 0.5, 0.95]) lumps.push([lerp3(h, k, q), [[leg, 0, 0], [0, leg, 0], [0, 0, leg]]]);
    for (let j = 0; j <= NV; j++) {
      const at = (j / NV) * L[L.length - 1];
      let i = 0;
      while (i < rings.length - 2 && at > L[i + 1]) i++;
      const k = step(L[i], L[i + 1], at) * 0.5 + 0.5 * c01((at - L[i]) / (L[i + 1] - L[i])), c = lerp3(rings[i].c, rings[i + 1].c, k), U = lerp3(rings[i].u, rings[i + 1].u, k), V = lerp3(rings[i].v, rings[i + 1].v, k);
      mids.push(c); along.push(at);
      for (let n = 0; n < NU; n++) {
        const a = (n / NU) * TAU, e = add(mul(U, Math.cos(a)), mul(V, Math.sin(a))), o = norm(e);
        let R0 = len(e);
        // (over whatever stands out under it)
        for (const [lc, ax] of lumps) { const w = sub(c, lc), p = ax.map((x) => dot(w, x) / dot(x, x)), v = ax.map((x) => dot(o, x) / dot(x, x)), A = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, B2 = p[0] * v[0] + p[1] * v[1] + p[2] * v[2], C2 = p[0] ** 2 + p[1] ** 2 + p[2] ** 2 - 1, D2 = B2 * B2 - A * C2; if (D2 > 0) R0 = Math.max(R0, Math.min((-B2 + Math.sqrt(D2)) / A, 17)); }
        outs.push(o); rad[j * NU + n] = R0;
      }
    }
    // (drawn tight from one to the next: no waist, no lobes)
    for (let n = 0; n < NU; n++) for (const w of [10]) { const was = Array.from({ length: NV + 1 }, (_, j) => rad[j * NU + n]); for (let j = 1; j < NV; j++) for (let g = 2; g <= w; g += 2) { const lo = Math.max(0, j - g), hi = Math.min(NV, j + g); rad[j * NU + n] = Math.max(rad[j * NU + n], 0.9 * (was[lo] + ((was[hi] - was[lo]) * (j - lo)) / (hi - lo))); } }
    for (let t0 = 0; t0 < 3; t0++) { const was = rad.slice(); for (let j = 0; j <= NV; j++) for (let n = 0; n < NU; n++) { let S0 = 0, W0 = 0; for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) { const J = j + y; if (J < 0 || J > NV) continue; const g = (2 - Math.abs(y)) * (3 - Math.abs(x)); S0 += g * was[J * NU + ((n + x + NU) % NU)]; W0 += g; } rad[j * NU + n] = S0 / W0; } }
  }
  /** Which fold a place lies in and how far across it (0 its broken edge). */
  const foldOf = (u: number, v: number): { x: number; i: number } => { const c = u * 7 + (v * along[NV]) / 14 + 0.2 * Math.sin(u * TAU + 0.8) + 0.5 * noise(Math.cos(u * TAU) * 1.6 + 3, Math.sin(u * TAU) * 1.6, v * 2.4) + 0.2 * noise(Math.cos(u * TAU) * 5, Math.sin(u * TAU) * 5, v * 9), i = Math.floor(c); return { x: c - i, i }; };
  const vHip = (() => { const L = [0]; for (let i = 1; i < rings.length; i++) L.push(L[i - 1] + Math.hypot(...sub(rings[i].c, rings[i - 1].c)) + 0.01); return L[up.length - 1] / L[L.length - 1]; })(), vKnee = (() => { const L = [0]; for (let i = 1; i < rings.length; i++) L.push(L[i - 1] + Math.hypot(...sub(rings[i].c, rings[i - 1].c)) + 0.01); return L[up.length] / L[L.length - 1]; })();
  const clothAt = (u: number, v: number): V3 => { const j = Math.round(v * NV), n = Math.round(u * NU) % NU, { x } = foldOf(u, v), o = outs[j * NU + n]; return add(mids[j], mul(o, rad[j * NU + n] * (1 - 0.13 * step(0.08, 0.25, v) + 0.18 * step(vHip, 1, v)) + (0.9 * (1 - x) - (x > 0.86 ? 0.9 * ((x - 0.86) / 0.14) : 0)) * step(0, 0.15, v))); };
  F.grid('shroud', 'body', NU, NV, clothAt, wrap((d) => {
    const { x, i } = foldOf(d.u, d.v), fine = fbm(d.p[0] * 0.5, d.p[1] * 0.5, d.p[2] * 0.5);
    // (from the knees down it tears into long flat tongues of fog)
    const n = Math.floor(d.u * 17), q = Math.abs(fr(d.u * 17) - 0.5) * 2, low = (1 - d.v) / Math.max(0.05, 1 - vKnee), long = 0.1 + 0.5 * h3(n, 4, 2), whole = 0.95 + 0.4 * (h3(n, 9, 5) - 0.5) + 0.25 * q;
    if (!bare && low < whole) { if (low < long + 0.45 * q ** 1.5 + 0.08 * noise(d.u * 40, d.v * 9, roll)) return null; return { s: 'mist', o: d.inside ? 0 : low > whole - 0.25 - 0.15 * q ? 2 : n % 3 === 0 ? 1 : n % 3 === 1 ? 2 : 0, own: 1, soft: true }; }
    if (d.inside) return { s: 'dark', o: 0 };
    // (each fold: its broken edge with ice along it, here thick, there gone; the dark crack under it; hard flats between, cracked across)
    const rime = noise(d.u * 21, d.v * 24, i) + 0.35 * frost + 0.12 * (d.n[2] > 0.3 ? 1 : 0);
    const under = step(vHip - 0.12, vHip + 0.06, d.v);
    // (below the hips the folds lie flatter and wider apart in tone: no ribs)
    if (x < 0.07 + 0.13 * Math.max(0, rime) && rime > 0.12 + 0.2 * under) return { s: 'frost', o: 1.2 + 1.4 * noise(d.u * 60, d.v * 50, 2), hard: true };
    if (x > 0.87) return { s: 'fog', o: -2.3 + 0.9 * under, hard: true };
    const crackAt = fr(d.u * 5 * 1.7 - (d.v * along[NV]) / 13 + 0.31 * i), split = crackAt < 0.035 && h3(i, Math.floor(d.v * 9), 6) > 0.5;
    return { s: 'fog', o: split ? -1.6 : 0.35 * under + (x < 0.42 ? 1.7 - 1.1 * under : x < 0.68 ? 0.9 - 0.5 * under : 0.1) + (fine > 0.45 ? 0.7 : fine < -0.5 ? -0.6 : 0), hard: true };
  }), true, true, true);
  // (splinters standing off those edges)
  for (let n = 0; n < 7; n++) {
    const u = h3(n, 1, 8), v0 = 0.06 + 0.3 * h3(n, 2, 8);
    let v = v0;
    for (let g = 0; g < 14; g++) { const { x } = foldOf(u, v0 + g * 0.012); if (x < 0.1) { v = v0 + g * 0.012; break; } }
    if (v === v0 && foldOf(u, v0).x > 0.12) continue;
    const j = Math.round(v * NV), o = outs[j * NU + (Math.round(u * NU) % NU)], p = clothAt(Math.round(u * NU) / NU, j / NV), l = (2.2 + 2.6 * h3(n, 3, 8)) * (0.6 + 0.6 * frost);
    if (!bare) F.limb('spine', 'body', [add(p, mul(o, -0.6)), add(p, add(mul(o, l * 0.75), [0, 0, l * (h3(n, 4, 8) - 0.7)]))], [0.95, 0.15], wrap((d) => ({ s: 'ice', o: d.u < 0.5 ? 0.8 : -1, hard: true })), [0, 0, 1], 4);
  }

  const WEST = norm([0, 1, 2].map((i) => st.back[i][0] * -1 + st.back[i][1] * -0.35) as unknown as V3);
  let nth = 0;
  const icicles = { L: fingersOf(s, 'L', hands.splay, hands.curl), R: fingersOf(s, 'R', hands.splay, hands.curl) };
  for (const b of bits) {
    const sh = b.shape, k = ++nth;
    if (b.piece.endsWith('ice') || b.piece === 'eye') continue;
    // (its body, its hump, its thighs, its shroud: all under one cloth, below)
    if (sh.k === 'cloth' || ['hump', 'blade', 'breast', 'neck'].includes(b.piece) || b.part.startsWith('leg')) continue;
    if (sh.k === 'ball') {
      const { c, ax } = sh, skin = sh.skin as unknown;
      if (b.piece === 'head') {
        // (in its hood no face: the dark, and as it fills, the cold gathering pale in the heart of it)
        F.ball('face', 'face', c, ax, wrap((d) => { const w = (skin as (u: V3, n: number) => string | null)(local(d.p, c, ax), 2), of = w ? HEX.get(w) : null; return of === 'dark' ? { s: 'dark', o: 0, own: 1 } : of === 'frost' ? { s: 'ice', o: w === RS_FROST[4] ? 6 : w === RS_FROST[3] ? 4 : 2, own: 1 } : { s: 'dark', o: 0.6, own: 1 }; }), () => 1, 1.4);
        continue;
      }
      if (b.piece === 'hood') {
        const [ff, fl, fu] = wornOn(st, s, 10), look = skin as (u: V3, n: number) => string | null, HR = ax.map(len);
        // (three or four folds from its crown down to its shoulders; a fallen point at the back of it; hoar frost on what lies upward)
        const rib = (n: V3): { x: number; i: number; back: number; high: number } => { const back = -dot(n, ff), high = dot(n, fu), a = Math.atan2(dot(n, fl), back + 0.0001), c = (a / TAU) * 7 + 0.32 * high + 0.25 * Math.sin(a * 2 + 1), i = Math.floor(c); return { x: c - i, i, back, high }; };
        const dirOf = (q: V3): V3 => norm(add(mul(ff, q[0] * HR[0]), add(mul(fl, q[1] * HR[1]), mul(fu, q[2] * HR[2]))));
        const paintHood = (n: V3, p: V3, lift = 0): Look => {
          const { x, i, high } = rib(n), g = noise(p[0] * 0.55, p[1] * 0.55, p[2] * 0.55);
          if (high + 0.55 * g + 0.2 * frost > 1.0) return { s: 'frost', o: 0.3 + 1.6 * noise(p[0], p[1], p[2]), hard: true };
          return { s: 'fog', o: lift + (x < 0.2 ? -2.7 * step(-0.6, 0, -dot(n, ff)) : x < 0.38 ? 1.8 : x < 0.7 ? 0.4 : -0.6) + 0.3, hard: true };
        };
        const shapeOf = (q: V3): number => { const n = dirOf(q), { x, back, high } = rib(n), low = step(0.75, -0.5, high); return 1 + (back > -0.2 ? (0.17 * Math.sin(x * Math.PI) - 0.12) * (0.5 + low) : 0) + 0.05 * step(0.55, 0.95, 0.72 * back + 0.7 * high) - (back > -0.15 ? 0.2 * step(0.15, 0.75, high) * Math.abs(dot(n, fl)) + 0.05 * step(0.3, 0.8, high) : 0); };
        F.ball('hood', 'hood', c, ax, wrap((d) => { const u = local(d.p, c, ax); if (look(u, 2) === null) return null; if (d.inside) return { s: 'dark', o: 0, own: 1 }; return paintHood(norm(sub(d.p, c)), d.p); }), shapeOf, 2);
        // (from under it the cloth goes on down over neck and shoulders, in the same folds, its hem torn)
        F.grid('hood', 'cape', 60, 24, (u, v) => {
          const a = u * TAU, back = Math.max(0, Math.cos(a)), tooth = Math.abs(fr(u * 11 + 0.3) - 0.5) * 2, hem = (0.17 + 0.17 * back) * (0.72 + 0.28 * h3(Math.floor(u * 11 + 0.3), 3, 3)) * (1 - 0.3 * tooth), top = add(c, add(mul(ff, -Math.cos(a) * HR[0] * 0.8), add(mul(fl, Math.sin(a) * HR[1] * 0.84), mul(fu, HR[2] * (0.1 - 0.35 * (1 - back)))))), hu = (((0.5 - u) % 1) + 1) % 1, on = (w: number): V3 => { const j = Math.max(0, Math.min(NV, Math.round(w * NV))), n = Math.round(hu * NU) % NU; return add(clothAt(n / NU, j / NV), add(mul(outs[j * NU + n], 0.5 + 0.7 * Math.sin(fr(u * 7 + 0.1) * Math.PI)), [0, 0, 0.5])); };
          return v < 0.4 ? add(lerp3(top, on(0.07), v / 0.4), mul(norm(sub(top, c)), 0.9 * Math.sin((v / 0.4) * Math.PI))) : on(0.07 + ((v - 0.4) / 0.6) * hem);
        }, wrap((d) => { const n = norm(add(mul(ff, -Math.cos(d.u * TAU)), mul(fl, Math.sin(d.u * TAU)))); if (dot(n, ff) > 0.55) return null; return d.inside ? { s: 'dark', o: 0 } : d.v > 0.3 && d.v < 0.6 && d.n[2] > 0.8 + 0.8 * noise(d.p[0] * 0.5, d.p[1] * 0.5, d.p[2] * 0.5) + 1.6 * Math.abs(d.v - 0.42) ? { s: 'hoar', o: 0.4 + 1.3 * noise(d.p[0], d.p[1], d.p[2]), hard: true } : d.v > 0.93 && noise(d.u * 26, 1, 2) > -0.05 ? { s: 'frost', o: 1.2, hard: true } : paintHood(add(n, mul(fu, -0.3)), d.p, 0.1); }), true, true, false);
        // (its point: empty cloth, fallen over behind)
        const pk = add(c, add(mul(ff, -HR[0] * 0.4), mul(fu, HR[2] * 0.6))), tail = (f0: number, l1: number, u0: number): V3 => add(pk, add(mul(ff, f0), add(mul(fl, l1), mul(fu, u0))));
        F.limb('hood', 'hood', [tail(1.6, 0, -2.6), tail(-2.6, 0.2, -0.6), tail(-5.4, 0.9, -1), tail(-7, 2.2, -4), tail(-6.8, 3.2, -8.6)], [4, 3.2, 2.4, 1.6, 0.3], wrap((d) => { const x = fr(d.u * 4 + d.v * 0.8); return dot(d.n, [0, 0, 1]) > 0.5 && noise(d.p[0] * 0.6, d.p[1] * 0.6, 3) > 0.05 ? { s: 'frost', o: 0.6, hard: true } : { s: 'fog', o: x < 0.18 ? -2 : x < 0.55 ? 1.1 : 0.3, hard: true }; }), [0, 0, 1], 12);
        // (the rim of its opening: the cloth turned over, uneven, standing off the dark; rime on it)
        const toward = c01(dot(st.eye, ff) * 1.6), d0 = norm(add(ff, mul(fu, -0.22))), dd = norm(add(mul(d0, 1 - 0.45 * toward), mul(st.eye, 0.45 * toward)), d0), across = norm(sub(fl, mul(dd, dot(fl, dd))), fl), upward = norm(cross(dd, across), fu), M = 18, lip: V3[] = [], lr: number[] = [];
        for (let i = 0; i <= M; i++) { const a = (i / M) * TAU, A = Math.sin(a) * 0.6, B0 = Math.cos(a) * 0.82 - 0.08, w = norm(add(mul(dd, Math.sqrt(Math.max(0.04, 1 - A * A - B0 * B0))), add(mul(across, A), mul(upward, B0)))), jag = h3(i % M, 5, 5); lip.push(add(add(c, add(mul(ff, dot(w, ff) * HR[0]), add(mul(fl, dot(w, fl) * HR[1]), mul(fu, dot(w, fu) * HR[2])))), mul(dd, 0.2 + 0.9 * jag + (Math.cos(a) > 0.5 ? 0.9 : 0)))); lr.push(0.5 + 0.55 * jag + (Math.cos(a) > 0.4 ? 0.45 : 0)); }
        F.limb('hood', 'hood', lip, lr, wrap((d) => (Math.cos(d.v * TAU) + 1.1 * noise(d.v * 11, 2, 2) > 0.35 ? { s: 'frost', o: 0.6 + noise(d.v * 40, d.u * 5, 1), hard: true } : { s: 'fog', o: 0.8, hard: true })), dd, 7);
        continue;
      }
      const look = skin as ((u: V3, n: number) => string | null) | readonly string[], arm = b.part.startsWith('arm') ? b.part : null, cold = !!arm && b.piece !== arm;
      if (b.piece.endsWith('hand')) { F.ball(b.part, b.part, c, [mul(ax[0], 0.8), mul(ax[1], 0.95), mul(ax[2], 1.1)], wrap(() => ({ s: 'deep', o: -0.3, hard: true }))); continue; }
      const plate = b.piece.endsWith('plate');
      F.ball(arm ?? 'body', cold ? b.piece : arm ?? 'body', c, ax, wrap((d) => {
        const w = typeof look === 'function' ? look(local(d.p, c, ax), 2) : look[2], of = plate ? 'frost' : (w && HEX.get(w)) || 'fog';
        // (a crust, broken off all round in jags)
        if (plate && d.v > 0.44 + 0.34 * h3(Math.floor(d.u * 9), k, 2)) return null;
        if (of === 'frost' || (arm && !cold && len(sub(c, b.part === 'armL' ? s.shoulderL : s.shoulderR)) < 3 && d.n[2] > 0.15 + 0.7 * noise(d.p[0] * 0.6, d.p[1] * 0.6, k))) return { s: 'hoar', o: 0.9 + 0.7 * plates(sub(d.p, c), 0.4, k), hard: true };
        const f = fr(d.u * 3 + d.v * 1.4);
        return { s: of, o: f < 0.16 ? -1.4 : of === 'fog' ? 1 : 0.4, hard: true };
      }));
      continue;
    }
    if (sh.k !== 'rod') continue;
    const line = [sh.a, sh.b], r = [sh.ra, sh.rb], stuff = HEX.get(sh.ramp[2]) ?? 'fog';
    if (b.piece.endsWith('spike') || b.piece === 'spine') {
      // (a splinter of broken ice: one side of it bright, one dark, its point clear)
      const big = b.piece === 'spine' ? 1.1 : 1.05;
      F.limb(b.part === 'body' ? 'spine' : b.part, b.part === 'body' ? 'spike' : `${b.part}plate`, line, [r[0] * big, r[1]], wrap((d) => ({ s: 'ice', o: (d.u < 0.5 ? 0.6 : -1.3) + (d.v > 0.75 ? 1 : 0), hard: true })), uf, 4);
    } else if (b.piece.endsWith('cuff')) {
// (hoar frost from the elbow to the wrist, white, its edge torn where it meets the cloth)
      const elbow = b.part === 'armL' ? s.elbowL : s.elbowR, fr0 = [lerp3(elbow, sh.b, 0.04), sh.b], fat = [RS_BODY.armR[1] * 0.95 + 0.75, r[1] + 0.1];
      F.limb(b.part, b.piece, fr0, fat, wrap((d) => { const tooth = Math.abs(fr(d.u * 5 + 0.2 * k) - 0.5) * 2; if (d.v < 0.12 + 0.2 * tooth * h3(Math.floor(d.u * 5 + 0.2 * k), k, 4) || d.v > 0.9 - 0.07 * tooth) return null; const g = fbm(d.p[0] * 0.5 + k, d.p[1] * 0.5, d.p[2] * 0.5); return { s: 'hoar', o: 0.9 + 0.75 * plates(add(sub(d.p, sh.a), [k, 0, 0]), 0.36, k) + (g < -0.3 ? -1.2 : 0), hard: true }; }), [0, 0, 1], 14);
    } else if (b.piece !== 'cowl') F.limb(b.part.startsWith('arm') ? b.part : 'body', b.part.startsWith('arm') ? b.part : 'body', line, r, wrap((d) => { const c = fr(d.u * 3 + 0.5 * d.v + 0.6 * noise(d.v * 3, k, 1 - roll * 0.3)); return { s: stuff, o: (c < 0.16 ? -0.9 : c > 0.7 ? 0 : 0.8), hard: true, streak: stuff === 'deep' && Math.abs(c - 0.42) < 0.06 && noise(d.v * 8, k, 2) > 0.2 }; }));
  }
  // ITS FINGERS ARE ICICLES: out of a dark fist four long thin splinters, no two of one length, set apart, each to a needle: blue in the core, one side of it bright
  const LONG = { L: [0.95, 1.4, 1.12, 0.72], R: [0.78, 1.2, 1.45, 0.9] } as const;
  for (const S0 of ['L', 'R'] as const) for (let i = 0; i < 4; i++) {
    const f = icicles[S0], q = i - 1.5, base = add(f.base[i], mul(f.e2, q * 0.75)), way0 = norm(sub(lerp3(f.knuckles[i], f.tips[i], 0.6), f.base[i])), way = norm(add(way0, mul(f.e2, q * 0.13))), l = 14.5 * LONG[S0][i], tip = add(base, mul(way, l));
    F.limb('arm' + S0, 'claw' + S0 + i, [add(base, mul(way, -1)), add(base, mul(way, l * 0.3)), add(base, mul(way, l * 0.7)), tip], [1.25, 1.05, 0.62, 0.1], wrap((d) => { const e = dot(d.n, WEST); return { s: 'core', o: e > 0.45 ? 6 : e > -0.25 ? 3 + (i % 2) : 2, own: 1 }; }), f.e1, 8);
  }
  const mouth = hollowOf(s), P = paintFigure(F, st, RS_CANVAS, ink, SEAM, { rim: !m.dying, colours: LIST.pal }), eyes: RimePainted['eyes'] = [], W = P.w, H = P.h;
  // ITS EYE, where his pick has it: deep in the hollow, dull pink, two dots (the one of the two that lies in the dark)
  let lit: { x: number; y: number; best: number } | null = null;
  for (const b of bits) if (b.piece === 'eye' && b.shape.k === 'dot' && dot(b.shape.facing, st.eye) > -0.3 && formed > 0.55 && !asleep) {
    const e = P.at(b.shape.p), x0 = Math.floor(e[0]), y0 = Math.floor(e[1]), dark = (x: number, y: number): boolean => [-1, 0, 1, 2].every((q) => { const k = y * W + x + q; return (P.name[k] === 'face' || P.name[k] === 'hood') && (P.d[k] === ink('dark', 0) || P.d[k] >= ink('ice', 0) && P.d[k] <= ink('ice', 6) && P.name[k] === 'face'); });
    let x = x0, y = y0, best = 99;
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (i * i + j * j < best && dark(x0 + i, y0 + j)) { best = i * i + j * j; x = x0 + i; y = y0 + j; }
    if (best < 99 && (!lit || best < lit.best)) lit = { x, y, best };
  }
  if (lit) {
    const { x, y } = lit as { x: number; y: number }, k = y * W + x, hot = c01(m.glint) > 0.85 ? 1 : 0;
    P.d[k] = ink('eye', 4 + hot); P.d[k + 1] = ink('eye', 2 + hot);
    eyes.push({ p: [x + 1, y + 0.5], k: 1 + 0.6 * hot });
  }
  if (bare) return { ...P, eyes };

  // --- WHAT IS LOOSE OF IT: flat torn layers, one tone to each ---
  const put = (x: number, y: number, z: number, c: number, over = 1.5): void => { const X = Math.floor(x), Y = Math.floor(y), k = Y * W + X; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1 || (P.name[k] && z < P.z[k] - over)) return; P.d[k] = c; };
  /** A length of fog along points: how wide at each, torn along its own length (`seed`, `run` how it streams), its ends going to threads. */
  const strand = (pts: readonly V3[], wide: readonly number[], tone: number, seed: number, run: number, whole = 0.5, over = 1.5, stuff: 'mist' | 'cold' = 'mist'): void => {
    const Q = pts.map((p) => [...P.at(p), P.near(p)] as const);
    let L = 0;
    for (let i = 1; i < Q.length; i++) {
      const [x0, y0, z0] = Q[i - 1], [x1, y1, z1] = Q[i], l = Math.hypot(x1 - x0, y1 - y0) || 0.01, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
      for (let a = 0; a < l; a += 0.5) {
        const k = a / l, w = wide[i - 1] + (wide[i] - wide[i - 1]) * k, along = (i - 1 + k) / (Q.length - 1), thin = Math.sin(Math.PI * Math.min(1, Math.max(0, 0.06 + along * 0.94)));
        for (let e = -w; e <= w; e += 0.5) if (noise((L + a) * 0.085 - run, e * 0.5 + seed, seed) + 0.5 < whole * (0.45 + 0.75 * thin) * (1.25 - 0.7 * Math.abs(e) / Math.max(1, w))) put(x0 + (x1 - x0) * k + nx * e, y0 + (y1 - y0) * k + ny * e, z0 + (z1 - z0) * k, ink(stuff, tone), over);
      }
      L += l;
    }
  };
  const lag = say.lag(m), f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), l0: V3 = [-f[1], f[0], 0], way = Math.hypot(lag[0], lag[1]) > 0.3 ? norm([lag[0], lag[1], 0]) : mul(f, -1), hump = humpOf(s), alive = formed > 0.02 ? 1 : 0;
  // (low along the floor behind its legs; up off its hump and its shoulders)
  if (alive && formed > 0.25) {
    for (let i = 0; i < 3; i++) { const a = add(lerp3(s.ankleL, s.ankleR, i / 2), [0, 0, -3]), L = 9 + 4 * i + 5 * (stream - 1); strand([add(a, mul(way, -3)), add(a, add(mul(way, L * 0.45), mul(l0, 2 * Math.sin(roll * 2 + i)))), add([a[0], a[1], 1.4], add(mul(way, L), mul(l0, 3 * Math.sin(roll * 2 + i + 1))))], [1.6, 2.4, 0.8], i === 1 ? 3 : 2, 11 + i, roll * 2.4, 0.62); }
    const up = Math.min(1.8, stream);
    [[add(hump.c, mul(s.upper[2], 4)), 8, 2], [s.shoulderL, 6, 1], [s.shoulderR, 6, 1]].forEach(([p0, L0, tone], i) => { const p = p0 as V3, L = (L0 as number) * up; strand([p, add(p, add(mul(way, L * 0.6), [0, 0, L * 0.45])), add(p, add(mul(way, L * 1.3), [0, 0, L * 0.75 + 2 * Math.sin(roll * 3 + i)]))], [1.4, 1.5, 0.5], tone as number, 21 + i, roll * 2, 0.55, -0.5); });
  }
  // (its cold breath: a small torn cloud out of the hollow that sinks as it goes)
  if (br.out > 0.15 && formed > 0.4) { const o = br.out, d = norm(add(s.face[0], [0, 0, -0.5])), a = add(mouth, mul(d, 5)); strand([a, add(a, mul(d, 4 * o)), add(add(a, mul(d, 7.5 * o)), [0, 0, -3.5 * o])], [0.5, 2.2 * o, 1.6 * o], 3, 31, roll * 3, 0.5); }
  // (drawn in as it fills: long threads out of the air round it, all to the hollow)
  if (br.draw > 0.05) for (let i = 0; i < 9; i++) {
    const life = fr(t * 1.9 + i * 0.37), a = i * 2.4 + 0.5, e = 0.9 * (h3(i, 2, 1) - 0.25), at = (r: number, tw: number): V3 => add(mouth, [Math.cos(a + tw) * Math.cos(e) * r, Math.sin(a + tw) * Math.cos(e) * r, Math.sin(e) * r]), R0 = (27 * (1 - life) ** 1.3 + 9) * br.draw;
    strand([at(R0 + 11 * (1 - life), 0.5), at(R0 + 5, 0.25), at(R0, 0)], [0.3, 0.6, 0.3], life > 0.55 ? 4 : 3, 41 + i, 0, 0.95);
  }
  // THE BREATH: a hard cold blast, narrow at the hollow and wider as it goes: long torn streaks along its way, the floor seen between them, splinters of ice flying in it; over the
  // floor it runs on in thinner streaks and is gone
  if (br.pour > 0.02 && !BODY_ONLY.on) {
    const land: V3 = [Math.max(br.reach, mouth[0] + 6), mouth[1] * 0.3, 0.8], q = br.pour, on = sub(land, mouth), side0 = norm(cross(on, [0, 0, 1]), [0, 1, 0]), rise = norm(cross(side0, on)), REACH = 1.2;
    /** A place in it: how far along (1: where it meets the floor), how far out to either side of its middle (-1 to 1). */
    const at = (k: number, e: number, g: number): V3 => { const w = 0.7 + 21 * k ** 1.35, m: V3 = k <= 1 ? [mouth[0] + on[0] * k, mouth[1] + on[1] * k, mouth[2] + (land[2] - mouth[2]) * k ** 1.2] : [land[0] + (k - 1) * 34, land[1], 0.8], p = add(m, add(mul(side0, e * w), mul(rise, g * w * 0.22 * (k > 1 ? 0 : 1)))); return [p[0], p[1], Math.max(0.6, p[2])]; };
    const head = Math.min(1, q * 1.25) * REACH;
    for (let i = 0; i < 46; i++) {
      const life = fr(t * 3.4 + h3(i, 1, 9)), e = ((i * 17) % 46 / 45) * 2 - 1 + 0.12 * (h3(i, 2, 9) - 0.5), g = h3(i, 3, 9) * 2 - 1, k0 = life * REACH * 0.85, k1 = Math.min(head, k0 + 0.2 + 0.32 * h3(i, 4, 9)), thin = 1 - 0.75 * step(0.75, REACH, k0);
      if (k0 > head || (k0 > 1 && h3(i, 5, 9) > 0.6)) continue;
      const W0 = (0.4 + 0.75 * h3(i, 6, 9)) * thin * (0.7 + 0.6 * k0), N = 5;
      strand(Array.from({ length: N }, (_, n) => at(k0 + ((k1 - k0) * n) / (N - 1), e, g)), [0.15, W0, W0, W0 * 0.6, 0.1], i % 6 === 0 ? 4 : i % 2 ? 2 : 3, 91 + i, t * 2, 0.95 * thin + 0.05, 9, 'cold');
    }
    // (the splinters: white, thin, each along the way it flies)
    for (let i = 0; i < 14; i++) { const k = fr(t * 3.9 + h3(i, 7, 9)) * 1.25, e = 2.1 * (h3(i, 8, 9) - 0.5); if (k > head || k < 0.06) continue; strand([at(k, e, 0), at(k + 0.045, e, 0), at(k + 0.09, e, 0)], [0.15, 0.7, 0.1], 6, 131 + i, 0, 1.6, 9, 'cold'); }
  }
  // (and where it lands it does not stop: it rolls out over the paving, low white frost, torn, with gaps, creeps on when the breath is over, and goes)
  if (!BODY_ONLY.on && m.move === RIME_SHADE.attack.name && t > 0.84 && t < 1.86) {
    const from = Math.max(TILE3, 20), out = 30 * (1 - (1 - c01((t - 0.84) / 0.55)) ** 2) + 7 * c01((t - 1.35) / 0.5), gone0 = c01((t - 1.3) / 0.54);
    for (let x = -6; x < out + 4; x += 0.4) for (let y = -25; y <= 25; y += 0.4) {
      const edge = out * (0.72 + 0.55 * (noise(y * 0.3, 7, 2) + 0.25)) * Math.sqrt(Math.max(0, 1 - (y / 25) ** 2)), e = x < 0 ? Math.hypot(x / 6, y / 22) : x / Math.max(1, edge);
      if (e > 1) continue;
      const n = noise(x * 0.11 - t * 0.9, y * 0.36, 3) + 0.4 * noise(x * 0.4, y * 0.8, 9), need = -0.12 + 0.3 * e * e + 0.75 * gone0;
      if (n < need) continue;
      const p: V3 = [from + x, y + mouth[1] * 0.3, 0.6], c = P.at(p);
      put(c[0], c[1], P.near(p), ink('cold', n < need + 0.05 ? 3 : n > need + 0.3 ? 6 : 5));
    }
  }
  // THE BLOW'S OWN TRAIL: thin torn lines where its hands and its hollow have just been
  const sm = BODY_ONLY.on ? null : say.smear(m);
  if (sm && sm.length > 3) for (const w of [0, 1, 2]) { const path = sm.filter((_, i) => i % 3 === w).map((x) => x[x.length - 1]); if (path.length > 1) strand(path, path.map((_, i) => 0.2 + (0.7 * i) / (path.length - 1)), w === 0 ? 3 : 4, 71 + w, 0, 0.58); }
  // ITS FROST CRACKING: splinters of it thrown off, turning, gone before the floor
  const cr = say.crack(m);
  if (cr) [s.shoulderL, s.shoulderR, hump.c, s.elbowL, s.elbowR, s.handL, s.handR, add(s.head, [0, 0, 3]), s.ribs].forEach((at, j) => { for (let i = 0; i < Math.round(3 * cr.k); i++) {
    const a = h3(i, j, 1) * TAU, sp = 30 + 34 * h3(i, j, 2), T = cr.since * (0.7 + 0.5 * h3(i, j, 3)), p = add(at, [Math.cos(a) * sp * T - 10 * T, Math.sin(a) * sp * T, (22 + 18 * h3(i, j, 4)) * T - 120 * T * T]);
    if (p[2] < 1 || T > 0.55) continue;
    const e = P.at(p), z = P.near(p), turn = a + T * 14, L = T < 0.3 ? 2.2 : 1.2;
    for (let q = -L; q <= L; q += 0.5) put(e[0] + Math.cos(turn) * q, e[1] + Math.sin(turn) * q, z, ink('ice', q < 0 ? 5 : 3)); put(e[0], e[1] - 1, z, ink('ice', 6));
  } });
  // COMING APART: its fog drawn up off it in long threads
  if (formed < 0.98 && formed > 0) { const g = 1 - formed, k = Math.sin(Math.PI * Math.min(1, g * 1.05)); [s.head, hump.c, s.ribs, s.waist, s.pelvis, s.elbowL, s.elbowR, s.handL, s.handR, s.kneeL, s.kneeR].forEach((p, j) => { const L = (8 + 12 * h3(j, 1, 1)) * (0.5 + g), a = j * 1.9; strand([add(p, [0, 0, 6 * g]), add(p, [Math.cos(a) * 2.5, Math.sin(a) * 2.5, 6 * g + L * 0.5]), add(p, [Math.cos(a + 1.4) * 4, Math.sin(a + 1.4) * 4, 6 * g + L])], [2.2 * k, 2 * k, 0.7], [1, 3, 2][j % 3], 81 + j, roll * 3, 0.6 * k + 0.1, 3); }); }
  return { ...P, eyes };
}
