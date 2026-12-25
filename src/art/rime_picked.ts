// THE RIME SHADE AS PICKED (floor 20; behind DANCERS_ANEW, in place of the one under a frozen fall). HIS PICK IS THE DESIGN: “Rime Shade (Recommended)”, offered as: a
// hunched figure of frost and fog, icicles for fingers; its breath sends a creeping line of rime along the floor. “Grey fog, bone white, no colour at all.” THE BODY IS
// rime_shade.ts's own, solid for solid, at rime_shade_moves.ts's own poses: hump, plates, spikes, hood, hollow, eyes. HERE IS ONLY THE PAINT (picked_paint.ts): the fog of its
// body in long folds; the frost broken into plates; the hood a cowl, its hollow black; and what is loose of it, fog, breath and rime, in flat torn layers of one tone each.
import { clothOf } from './drowned_picked';
import type { Moment } from './new_mobs3';
import { Figure, c01, dot, fbm, h3, listOf, noise, paintFigure, step } from './picked_paint';
import type { Dot, Look, Painted } from './picked_paint';
import { RS_CANVAS, RS_FROST, RS_FOG, RS_FOG_DEEP, RS_HOLLOW, RS_ICE, fingersOf, humpOf } from './rime_shade';
import { INK } from './kit';
import { RIME_SHADE, RS_SAY, hollowOf } from './rime_shade_moves';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const flat = (c: readonly [number, number, number]): (readonly [number, number, number])[] => Array.from({ length: 7 }, () => c);
export const RIME_INKS = {
  ink: flat([15, 14, 24]),
  fog: [[25, 26, 34], [38, 40, 49], [56, 59, 68], [79, 83, 92], [107, 111, 120], [143, 147, 155], [190, 194, 200]],
  deep: [[18, 19, 27], [27, 29, 37], [40, 42, 51], [56, 59, 68], [77, 81, 90], [105, 109, 118], [145, 149, 157]],
  frost: [[50, 55, 69], [80, 87, 104], [116, 125, 144], [156, 166, 183], [196, 205, 217], [227, 233, 240], [250, 252, 253]],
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

  let nth = 0;
  const icicles = { L: fingersOf(s, 'L', hands.splay, hands.curl), R: fingersOf(s, 'R', hands.splay, hands.curl) };
  for (const b of bits) {
    const sh = b.shape, k = ++nth;
    if (b.piece.endsWith('ice') || b.piece === 'eye') continue;
    if (sh.k === 'cloth') {
      const shroud = b.piece === 'shroud', at = clothOf(sh.rings, (u) => (shroud ? 0.55 : 0.3) * Math.sin(u * TAU * 7 + 1.2 * Math.sin(u * TAU * 2 + 1)));
      if (!shroud) { F.grid('body', 'body', 60, 30, at, wrap(fogLook('fog', 2, 1.5)), true, true, false); continue; }
      // (its shroud: whole to its knees; below them long flat tongues of fog, longer and shorter, and between them nothing)
      const f0 = fogLook('fog', 7, 1.5);
      F.grid('shroud', 'shroud', 72, 34, at, wrap((d) => {
        const a = d.u * TAU, i = Math.floor(d.u * 17), q = Math.abs(fr(d.u * 17) - 0.5) * 2, long = 0.06 + 0.3 * h3(i, 4, 2), whole = 0.4 + 0.24 * h3(i, 9, 5) + 0.12 * q + 0.1 * noise(Math.cos(a) * 3, Math.sin(a) * 3, 2 - roll * 0.4);
        if (d.v > whole || bare) return f0(d);
        if (d.v < long + 0.26 * q ** 1.5 + 0.05 * noise(d.u * 40, d.v * 9, roll)) return null;
        return { s: 'mist', o: d.inside ? 0 : d.v > whole - 0.13 - 0.1 * q ? 2 : i % 3 === 0 ? 1 : i % 3 === 1 ? 2 : 0, own: 1, soft: true };
      }), true, true, false);
      continue;
    }
    if (sh.k === 'ball') {
      const { c, ax } = sh, skin = sh.skin as unknown;
      if (b.piece === 'head') {
        // (in its hood no face: the dark, and as it fills, the cold gathering pale in the heart of it)
        F.ball('face', 'face', c, ax, wrap((d) => { const w = (skin as (u: V3, n: number) => string | null)(local(d.p, c, ax), 2), of = w ? HEX.get(w) : null; return of === 'dark' ? { s: 'dark', o: 0, own: 1 } : of === 'frost' ? { s: 'ice', o: w === RS_FROST[4] ? 6 : w === RS_FROST[3] ? 4 : 2, own: 1 } : { s: 'dark', o: 0.6, own: 1 }; }), () => 1, 1.4);
        continue;
      }
      if (b.piece === 'hood') {
        const [hf, hl, hu] = ax.map((x) => norm(x)), look = skin as (u: V3, n: number) => string | null;
        F.ball('hood', 'hood', c, ax, wrap((d) => {
          const u = local(d.p, c, ax), w = look(u, 2);
          if (w === null) return null;
          if (d.inside) return { s: 'dark', o: 0, own: 1 };
          const n = norm(sub(d.p, c)), back = -dot(n, hf), up = dot(n, hu), a = Math.atan2(dot(n, hl), up);
          if (HEX.get(w) === 'frost') return { s: 'frost', o: 1.7 + plates(sub(d.p, c), 0.55, 4) * 0.7, hard: true };
          // (its folds run back from the opening over the crown and fall together behind)
          const big = fbm(n[0] * 1.4, n[1] * 1.4, n[2] * 1.4), q = fr(a * 1.25 + 0.55 * big + 0.35 * back);
          return { s: 'fog', o: (q < 0.14 ? -1.7 : q > 0.66 ? -0.6 : 0) + 0.6, hard: true, streak: Math.abs(q - 0.4) < 0.08 && noise(n[0] * 5, n[1] * 5, n[2] * 5) > 0.12 };
        }), () => 1, 1.8);
        continue;
      }
      const look = skin as ((u: V3, n: number) => string | null) | readonly string[], arm = b.part.startsWith('arm') ? b.part : null, cold = !!arm && b.piece !== arm;
      const wholly = b.piece.endsWith('plate') || b.piece.endsWith('hand') || b.piece === 'breast';
      F.ball(arm ?? 'body', cold ? b.piece : arm ?? (b.piece === 'breast' ? 'breast' : 'body'), c, ax, wrap((d) => {
        const w = typeof look === 'function' ? look(local(d.p, c, ax), 2) : look[2], of = wholly ? 'frost' : (w && HEX.get(w)) || 'fog';
        if (of === 'frost') return { s: 'frost', o: 1.2 + plates(sub(d.p, c), wholly ? 0.34 : 0.32, k), hard: true };
        return { s: of, o: (of === 'fog' ? 1.3 : 0.5) + 1.1 * fbm(d.p[0] * 0.3, d.p[1] * 0.3, d.p[2] * 0.3 - roll * 0.3), hard: true };
      }), wholly ? (q0) => 1 + 0.16 * (h3(Math.round(q0[0] * 2.2), Math.round(q0[1] * 2.2), Math.round(q0[2] * 2.2) + k) - 0.4) : () => 1);
      continue;
    }
    if (sh.k !== 'rod') continue;
    const line = [sh.a, sh.b], r = [sh.ra, sh.rb], stuff = HEX.get(sh.ramp[2]) ?? 'fog';
    if (b.piece.endsWith('spike') || b.piece === 'spine') {
      // (a splinter of broken ice: one side of it bright, one dark, its point clear)
      const big = b.piece === 'spine' ? 1.1 : 1.05;
      F.limb(b.part === 'body' ? 'spine' : b.part, b.part === 'body' ? 'spike' : `${b.part}plate`, line, [r[0] * big, r[1]], wrap((d) => ({ s: 'ice', o: (d.u < 0.5 ? 0.6 : -1.3) + (d.v > 0.75 ? 1 : 0), hard: true })), uf, 4);
    } else if (b.piece.endsWith('cuff')) {
      F.limb(b.part, b.piece, line, r, wrap((d) => ({ s: 'frost', o: plates(add(mul(sub(d.p, sh.a), 1), [k, 0, 0]), 0.4, k) * 0.8 + 1.9, hard: true })), [0, 0, 1], 12);
    } else if (b.part.startsWith('leg')) {
      // (its legs: fog, and from the knee down no more than torn streaks of it)
      const low = dot(sub(sh.b, sh.a), sub(b.part === 'legL' ? s.ankleL : s.ankleR, b.part === 'legL' ? s.kneeL : s.kneeR)) > 0 && len(sub(sh.b, b.part === 'legL' ? s.ankleL : s.ankleR)) < 0.01;
      F.limb(b.part, b.part, line, r, wrap((d) => { if (!low || bare) return { s: 'deep', o: 0 }; const n = noise(d.p[0] * 0.7, d.p[1] * 0.7, d.p[2] * 0.12 + roll * 0.4) + 0.5; return n < 1.25 * d.v - 0.05 ? null : d.v > 0.25 ? { s: 'mist', o: d.v > 0.6 ? 0 : 1, own: 1, soft: true } : { s: 'deep', o: 0 }; }));
    } else if (b.piece === 'cowl') F.limb('hood', 'hood', line, r, wrap((d) => ({ s: 'fog', o: d.u % 0.33 < 0.07 ? -1.4 : 0, hard: true })));
    else F.limb(b.part.startsWith('arm') ? b.part : 'body', b.part.startsWith('arm') ? b.part : 'body', line, r, wrap((d) => { const c = fr(d.u * 3 + 0.5 * d.v + 0.6 * noise(d.v * 3, k, 1 - roll * 0.3)); return { s: stuff, o: (c < 0.16 ? -0.9 : c > 0.7 ? 0 : 0.8), hard: true, streak: stuff === 'deep' && Math.abs(c - 0.42) < 0.06 && noise(d.v * 8, k, 2) > 0.2 }; }));
  }
  // ITS ICICLES: four to a hand, each one long splinter, bright down one side, a crack across it, its point clear
  for (const S0 of ['L', 'R'] as const) for (let i = 0; i < 4; i++) {
    const f = icicles[S0], cr = 0.45 + 0.3 * h3(i, S0 === 'L' ? 1 : 2, 3);
    F.limb('arm' + S0, 'arm' + S0 + 'hand', [f.base[i], f.knuckles[i], f.tips[i]], [1.12, 0.95, 0.2], wrap((d) => ({ s: 'ice', o: Math.abs(d.v - cr) < 0.035 ? -2 : (i % 2 ? 1.4 : 0.2) + (d.v > 0.8 ? 1.2 : 0), hard: true })), f.e1, 6);
  }
  const mouth = hollowOf(s), P = paintFigure(F, st, RS_CANVAS, ink, SEAM, { rim: !m.dying }), eyes: RimePainted['eyes'] = [], W = P.w, H = P.h;
  // ITS EYES, where his pick has them: deep in the hollow, dull pink, two dots each
  for (const b of bits) if (b.piece === 'eye' && b.shape.k === 'dot' && dot(b.shape.facing, st.eye) > 0.05 && formed > 0.55 && !asleep) {
    const e = P.at(b.shape.p), x = Math.floor(e[0]), y = Math.floor(e[1]), k = y * W + x;
    if (P.name[k] !== 'face') continue;
    const hot = c01(m.glint) > 0.85 ? 1 : 0;
    P.d[k] = ink('eye', 4 + hot); if (P.name[k + 1] === 'face') P.d[k + 1] = ink('eye', 2 + hot);
    eyes.push({ p: [x + 1, y + 0.5], k: 1 + 0.6 * hot });
  }
  if (bare) return { ...P, eyes };

  // --- WHAT IS LOOSE OF IT: flat torn layers, one tone to each ---
  const put = (x: number, y: number, z: number, c: number, over = 1.5): void => { const X = Math.floor(x), Y = Math.floor(y), k = Y * W + X; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1 || (P.name[k] && z < P.z[k] - over)) return; P.d[k] = c; };
  /** A length of fog along points: how wide at each, torn along its own length (`seed`, `run` how it streams), its ends going to threads. */
  const strand = (pts: readonly V3[], wide: readonly number[], tone: number, seed: number, run: number, whole = 0.5, over = 1.5): void => {
    const Q = pts.map((p) => [...P.at(p), P.near(p)] as const);
    let L = 0;
    for (let i = 1; i < Q.length; i++) {
      const [x0, y0, z0] = Q[i - 1], [x1, y1, z1] = Q[i], l = Math.hypot(x1 - x0, y1 - y0) || 0.01, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
      for (let a = 0; a < l; a += 0.5) {
        const k = a / l, w = wide[i - 1] + (wide[i] - wide[i - 1]) * k, along = (i - 1 + k) / (Q.length - 1), thin = Math.sin(Math.PI * Math.min(1, Math.max(0, 0.06 + along * 0.94)));
        for (let e = -w; e <= w; e += 0.5) if (noise((L + a) * 0.085 - run, e * 0.5 + seed, seed) + 0.5 < whole * (0.45 + 0.75 * thin) * (1.25 - 0.7 * Math.abs(e) / Math.max(1, w))) put(x0 + (x1 - x0) * k + nx * e, y0 + (y1 - y0) * k + ny * e, z0 + (z1 - z0) * k, ink('mist', tone), over);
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
    const life = fr(t * 1.9 + i * 0.37), a = i * 2.4 + 0.5, e = 0.9 * (h3(i, 2, 1) - 0.25), at = (r: number, tw: number): V3 => add(mouth, [Math.cos(a + tw) * Math.cos(e) * r, Math.sin(a + tw) * Math.cos(e) * r, Math.sin(e) * r]), R0 = (30 * (1 - life) ** 1.3 + 3) * br.draw;
    strand([at(R0 + 11 * (1 - life), 0.5), at(R0 + 5, 0.25), at(R0, 0)], [0.4, 0.8, 0.9], life > 0.55 ? 5 : 3, 41 + i, 0, 0.95);
  }
  // THE BREATH: out of its hollow, down onto the floor, and rolling out over it: torn puffs in three layers, the outer grey, the heart white
  if (br.pour > 0.02) {
    const land: V3 = [Math.max(br.reach, mouth[0] + 6), mouth[1] * 0.3, 0.8], q = br.pour, arc = (k: number): V3 => { const p = lerp3(mouth, land, k); return [p[0], p[1], mouth[2] + (land[2] - mouth[2]) * k ** 1.35]; };
    // (a cloud and no beam: puffs that swell and scatter as they go, the floor seen between them)
    /** One torn puff of it, flat. */
    const puff = (p: V3, R: number, tone: number, seed: number): void => { const c = P.at(p), z = P.near(p); for (let y = -R; y <= R; y += 0.5) for (let x = -R * 1.15; x <= R * 1.15; x += 0.5) { const e = Math.hypot(x / 1.15, y) / R; if (e + 1.5 * noise(x * 0.3 + seed * 3.1, y * 0.36 - t * 6, seed) < 0.66) put(c[0] + x, c[1] + y, z, ink('mist', tone), 9); } };
    const M = 26, puffs = Array.from({ length: M }, (_, i) => { const u = fr(t * 2.6 + i / M), wide = 1.2 + 9 * u, a = h3(i, 6, 1) * TAU, o = Math.sqrt(h3(i, 7, 1)); return { u, i, p: add(arc(Math.min(1, u * 1.08)), [Math.cos(a) * wide * o * 0.8, Math.sin(a) * wide * o * 1.25, Math.sin(a * 2) * wide * o * 0.35]) as V3 }; }).filter((x) => x.u < q * 1.3);
    for (const [k0, k1, tone, every] of [[2.6, 5.6, 3, 1], [2.2, 3.7, 5, 1], [1.8, 2.1, 6, 2]] as const) for (const x of puffs) if (x.i % every === 0 && !(tone === 6 && x.u > 0.72)) puff([x.p[0], x.p[1], Math.max(0.6, x.p[2] + (tone - 3) * 0.25)], k0 + k1 * x.u, tone, x.i + tone);
    // (over the floor: flat, wide, torn, thinning before it)
    const R1 = q < 0.9 ? -99 : (16 + 10 * c01((t - 0.8) * 3)) * q;
    for (const [big, tone, hole] of [[1, 3, 0.5], [0.72, 5, 0.56]] as const) for (let x = -7; x < R1 * big; x += 0.35) for (let y = -13 * big; y <= 13 * big; y += 0.35) { const e = Math.hypot(x > 0 ? x / (R1 * big) : x / 7, y / (13 * big)); if (e < 1 && noise(x * 0.16 - t * 5, y * 0.3, tone) + 0.5 > hole - 0.25 + 0.55 * e * e) { const p: V3 = add(land, [x, y, 0]), c = P.at(p); put(c[0], c[1], P.near(p), ink('mist', tone)); } }
  }
  // THE BLOW'S OWN TRAIL: thin torn lines where its hands and its hollow have just been
  const sm = say.smear(m);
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
