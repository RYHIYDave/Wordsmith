// THE HUSH AS PICKED (floor 20; behind DANCERS_ANEW, in place of the maw on slates). HIS PICK IS THE DESIGN: the Hush itself, taking shape: “grey fog pulled into a hunched,
// faceless figure with long thin arms and one open, silent mouth”; “Grey fog, bone white, no colour at all”; their rhythm “Yes, that's them (Recommended)”, 30 Oct. THE BODY IS
// hush_shapes.ts's own, solid for solid, at hush_shapes_moves.ts's own poses and moments. HERE IS ONLY THE PAINT (picked_paint.ts): one smooth body of fog, its currents running
// from its crown over its hump and down into the plume, where they tear; no rags, no eyes, nothing black but the gape; what streams off it is flat torn layers of one tone each.
import { WORD_COLOR, WORD_GLOW, GLYPH } from './icons';
import { FLAME } from './mkit';
import type { Moment } from './new_mobs3';
import { Figure, c01, dot, fbm, h3, listOf, noise, paintFigure, step } from './picked_paint';
import type { Dot, Look, Painted } from './picked_paint';
import { HS_BODY as B, HS_CANVAS, HS_PALE, HS_THROAT, fingersOf, humpOf, hushWord, tailOf } from './hush_shapes';
import { HS_SAY, HUSH_SHAPE } from './hush_shapes_moves';
import { INK } from './kit';
import { stage, wornOn } from './skin';
import type { PaintView, Ring } from './skin';
import { add, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const flat = (c: readonly [number, number, number]): (readonly [number, number, number])[] => Array.from({ length: 7 }, () => c);
const hex = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
export const HUSH_INKS = {
  ink: flat([20, 17, 32]),
  fog: [[62, 59, 77], [92, 88, 107], [122, 118, 137], [154, 150, 168], [184, 180, 197], [212, 208, 221], [240, 237, 243]],
  bone: [[84, 80, 92], [114, 109, 120], [148, 143, 152], [184, 179, 183], [214, 209, 207], [237, 232, 224], [252, 249, 240]],
  dark: [[6, 5, 9], [10, 8, 15], [18, 15, 27], [28, 25, 40], [42, 39, 56], [58, 55, 74], [78, 75, 95]],
  // (what is loose: flat, one tone to a layer)
  mist: [[74, 71, 88], [100, 97, 115], [128, 124, 142], [157, 153, 170], [188, 184, 199], [216, 213, 225], [244, 241, 247]],
  throat: [[58, 14, 40], [110, 24, 66], hex(FLAME[1]), hex(FLAME[2]), [255, 128, 164], hex(FLAME[3]), [255, 238, 210]],
  // (the word it had swallowed: its seam, the Hush's pink, its own colour, its light)
  word: [hex(INK), hex(FLAME[1]), hex(FLAME[3]), hex(WORD_COLOR[hushWord()]), hex(WORD_GLOW[hushWord()]), hex(WORD_GLOW[hushWord()]), hex(WORD_GLOW[hushWord()])],
  wet: [[150, 146, 164], [168, 164, 181], [186, 182, 197], [204, 200, 213], [220, 217, 227], [235, 232, 240], [250, 248, 252]],
} as const;
const LIST = listOf(HUSH_INKS);
export const HUSH_LIST = LIST;
const ink = LIST.ink, SEAM = ink('ink', 0), TAU = Math.PI * 2;
export const HUSH_CANVAS = HS_CANVAS;
export const HUSH_VIEWS: readonly PaintView[] = ['front', 'rear', 'frontL', 'rearL'];
const len = (v: V3): number => Math.hypot(...v), fr = (v: number): number => v - Math.floor(v);

export interface HushPainted extends Painted { eyes: { p: readonly [number, number]; k: number }[] }
/** THE HUSH at a moment of a move, from one of its four sides; `bare`: its solids alone; `asleep`: its mouth shut to a seam, no pink in it. */
export function paintHushPicked(m: Moment, side: number, bare = false, asleep = false): HushPainted {
  const st = stage(HUSH_VIEWS[side], HS_CANVAS.ax, HS_CANVAS.ay, HS_CANVAS), { s, t } = m, F = new Figure(), bits = HUSH_SHAPE.bits(st, m), say = HS_SAY;
  const formed = bare ? 1 : c01(say.formed(m)), tear = bare ? 0 : c01(say.tear(m)), stream = say.stream(m), hands = say.hands(m), lag = say.lag(m), orb = say.orbit?.(m) ?? null, roll = t * 1.1;
  // --- unravelling: in long patches that open upward; torn by a blow: one slanting rent that closes ---
  const ul = s.chest[1], cut = norm(add(mul(ul, 0.8), [0, 0, 0.6]));
  const churn = (p: V3): number => fbm(p[0] * 0.18 + 3, p[1] * 0.18, p[2] * 0.09 - roll * 0.7) * 0.95 + 0.52;
  const wrap = (f: (d: Dot) => Look) => (d: Dot): Look => {
    if (formed < 0.999) { const n = churn(d.p), at = 1.15 * (1 - formed) - 0.02; if (n < at) return null; if (n < at + 0.06 + 0.32 * (1 - formed)) return { s: 'mist', o: d.inside ? 1 : (n * 9) % 2 > 1 ? 4 : 3, own: 1, soft: true }; }
    if (tear > 0.01) { const w = sub(d.p, s.ribs), a = Math.abs(dot(w, cut) - 2.4 * noise(d.p[0] * 0.5, d.p[1] * 0.5, d.p[2] * 0.5)); if (a < 1.9 * tear && len(w) < 16) return null; if (a < 3 * tear && len(w) < 17) return { s: 'mist', o: 5, own: 1, soft: true }; }
    return f(d);
  };
  const local = (p: V3, c: V3, ax: readonly [V3, V3, V3]): V3 => { const w = sub(p, c); return ax.map((x) => dot(w, x) / dot(x, x)) as unknown as V3; };

  // ONE BODY OF FOG: from its throat over its hump, its ribs and its hips into the plume, no seam in it anywhere
  const rings = (bits.find((b) => b.piece === 'body' && b.shape.k === 'cloth')!.shape as { rings: Ring[] }).rings.slice().reverse(), H0 = humpOf(s);
  const NU = 72, NV = 72, L = [0], rad = new Float64Array(NU * (NV + 1)), mids: V3[] = [], outs: V3[] = [];
  for (let i = 1; i < rings.length; i++) L.push(L[i - 1] + len(sub(rings[i].c, rings[i - 1].c)) + 0.01);
  const whole = L[L.length - 1], vHip = L[6] / whole;
  for (let j = 0; j <= NV; j++) {
    const at = (j / NV) * whole;
    let i = 0;
    while (i < rings.length - 2 && at > L[i + 1]) i++;
    const lin = c01((at - L[i]) / (L[i + 1] - L[i])), k = 0.5 * lin + 0.5 * step(0, 1, lin), c = lerp3(rings[i].c, rings[i + 1].c, lin), U = lerp3(rings[i].u, rings[i + 1].u, k), V = lerp3(rings[i].v, rings[i + 1].v, k);
    mids.push(c);
    for (let n = 0; n < NU; n++) {
      const a = (n / NU) * TAU, e = add(mul(U, Math.cos(a)), mul(V, Math.sin(a))), o = norm(e);
      let r = len(e);
      const w = sub(c, H0.c), p = H0.ax.map((x) => dot(w, x) / dot(x, x)), v = H0.ax.map((x) => dot(o, x) / dot(x, x)), A = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, B2 = p[0] * v[0] + p[1] * v[1] + p[2] * v[2], D2 = B2 * B2 - A * (p[0] ** 2 + p[1] ** 2 + p[2] ** 2 - 1);
      if (D2 > 0) r = Math.max(r, Math.min((-B2 + Math.sqrt(D2)) / A, 15));
      outs.push(o); rad[j * NU + n] = r;
    }
  }
  for (let q = 0; q < 3; q++) { const was = rad.slice(); for (let j = 0; j <= NV; j++) for (let n = 0; n < NU; n++) { let S0 = 0, W0 = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const J = j + y; if (J < 0 || J > NV) continue; const g = (3 - Math.abs(y)) * (3 - Math.abs(x)); S0 += g * was[J * NU + ((n + x + NU) % NU)]; W0 += g; } rad[j * NU + n] = S0 / W0; } }
  /** The currents in it: broad slow bands that run down it, winding a little, drawn thin and pale where they turn. */
  const current = (a: number, along: number, seed: number, many: number): { x: number; w: number } => { const w = fbm(Math.cos(a) * 1.3 + seed, Math.sin(a) * 1.3, along * 0.05 - roll * 0.4); return { x: fr((a / TAU) * many + along * 0.022 + 0.6 * w + 0.12 * Math.sin(along * 0.2 - roll * 2)), w }; };
  const flow = (x: number, w: number): number => (x < 0.13 ? 1.5 : x < 0.45 ? 0.4 : x < 0.76 ? -0.55 : -1.5) + (w > 0.55 ? 0.5 : 0);
  F.grid('body', 'body', NU, NV, (u, v) => { const j = Math.round(v * NV), n = Math.round(u * NU) % NU, { x } = current(u * TAU, v * whole, 2, 5); return add(mids[j], mul(outs[j * NU + n], rad[j * NU + n] + 0.45 * Math.sin(x * TAU) * step(0.05, 0.2, v))); }, wrap((d) => {
    const a = d.u * TAU, along = d.v * whole, { x, w } = current(a, along, 2, 5), low = c01((d.v - vHip) / (1 - vHip));
    // (its plume: the same currents, torn apart: long tongues, longer and shorter, nothing between them)
    if (!bare) {
      const i = Math.floor(d.u * 13 + 0.5 * w), q = Math.abs(fr(d.u * 13 + 0.5 * w) - 0.5) * 2, end = 1.02 - 0.42 * h3(i, 4, 2) - 0.32 * q ** 1.6, soft = 0.3 + 0.3 * h3(i, 9, 5) - 0.14 * q;
      if (low > end + 0.05 * noise(d.u * 40, d.v * 10, roll)) return null;
      if (low > soft) return { s: 'mist', o: d.inside ? 1 : low > soft + 0.22 ? (i % 3 ? 3 : 2) : i % 2 ? 5 : 4, own: 1, soft: true };
    }
    if (d.inside) return { s: 'fog', o: -1.5 };
    return { s: 'fog', o: 1.25 + flow(x, w), hard: true };
  }), true, true, true);

  // (its crown runs on into its back: from behind no ball on a neck, but the top of one length of fog)
  {
    const [ff, , fu] = s.face, hr = B.headR, a0 = add(s.head, add(mul(ff, -hr[0] * 0.3), mul(fu, hr[2] * 0.42))), a3 = add(H0.c, mul(s.chest[2], 0.5)), a1 = add(lerp3(a0, a3, 0.36), add(mul(ff, -1.6), mul(fu, 1.2))), a2 = add(lerp3(a0, a3, 0.7), add(mul(ff, -1.4), mul(fu, 0.8)));
    F.limb('body', 'body', [a0, a1, a2, a3], [hr[0] * 0.66, hr[0] * 0.74, hr[0] * 0.86, hr[0] * 0.9], wrap((d) => { const x = fr(d.u * 3 + d.v * 0.7 + 0.5 * noise(d.v * 3 - roll, d.u * 4, 5)); return { s: 'fog', o: 1.25 + flow(x, 0), hard: true }; }), [0, 0, 1], 18);
  }
  const fingers = { L: fingersOf(s, 'L', hands.splay, hands.curl), R: fingersOf(s, 'R', hands.splay, hands.curl) }, dead = !!m.dying;
  let k0 = 0;
  for (const b of bits) {
    const sh = b.shape, k = ++k0;
    if (sh.k === 'ball' && b.part === 'head') {
      const { c, ax } = sh, skin = sh.skin as (u: V3, tone: number) => string, [ff, fl, fu] = wornOn(st, s, 10);
      F.ball('head', 'body', c, ax, wrap((d) => {
        const w = skin(local(d.p, c, ax), 2), n = norm(sub(d.p, c));
        // (ITS ONE MOUTH, where and as big as his pick has it: taller than wide, black; its upper lip bone)
        if (b.piece === 'head' && (w === HS_THROAT || w === INK)) return asleep ? { s: 'fog', o: -1.4 } : { s: 'dark', o: w === HS_THROAT ? 0 : 1, own: 1 };
        if (b.piece === 'head' && HS_PALE.includes(w)) return { s: 'bone', o: 1.1, hard: true };
        // (the fog of its crown runs back over it, in the same broad bands)
        const a = Math.atan2(dot(n, fl), dot(n, fu)), back = -dot(n, ff), q = fbm(n[0] * 1.2, n[1] * 1.2, n[2] * 1.2 + roll * 0.3), x = fr(a * 0.62 + 0.55 * q + 0.3 * back + 0.2);
        return { s: 'fog', o: 1.3 + 0.8 * flow(x, 0), hard: true };
      }), () => 1, 1.7);
      continue;
    }
    if (b.part.startsWith('arm')) {
      const L0 = b.part === 'armL', elbow = L0 ? s.elbowL : s.elbowR, hand = L0 ? s.handL : s.handR;
      // (its hand: narrow, bone)
      if (sh.k === 'ball' && len(sub(sh.c, hand)) < 2) { F.ball(b.part, b.part, sh.c, [mul(sh.ax[0], 1.05), sh.ax[1], mul(sh.ax[2], 1.2)], wrap(() => ({ s: 'bone', o: 0.7, hard: true }))); continue; }
      if (sh.k === 'ball') { F.ball(b.part, b.part, sh.c, sh.ax, wrap((d) => ({ s: 'fog', o: 1.2 + 0.9 * noise(d.p[0] * 0.3, d.p[1] * 0.3, d.p[2] * 0.3 - roll), hard: true }))); continue; }
      if (sh.k !== 'rod' || len(sub(sh.b, hand)) < 0 || (sh.ra < 0.7 && sh.rb < 0.55)) continue;
      const fore = len(sub(sh.a, elbow)) < 0.01;
      F.limb(b.part, b.part, [sh.a, sh.b], [sh.ra, sh.rb], wrap((d) => { const x = fr(d.u * 2 + d.v * 0.8 + 0.5 * noise(d.v * 3 - roll, k, 1)); return fore && d.v > 0.55 + 0.35 * noise(d.u * 5, k, 2) ? { s: 'bone', o: 1.1, hard: true } : { s: 'fog', o: 1.1 + 0.7 * flow(x, 0), hard: true }; }), [0, 0, 1], 10);
    }
  }
  // (its fingers: four to a hand, long, bone white, each one smooth length)
  for (const S0 of ['L', 'R'] as const) for (let i = 0; i < 4; i++) { const f = fingers[S0], q = (i - 1.5) * 0.55, out = (p: V3, k: number): V3 => add(p, mul(f.e2, q * k)); F.limb('arm' + S0, 'arm' + S0, [out(f.base[i], 0.8), out(f.knuckles[i], 1.5), out(f.tips[i], 2)], [0.8, 0.66, 0.28], wrap((d) => ({ s: 'bone', o: (i % 2 ? 2.2 : -0.4) + (d.v > 0.75 ? 0.6 : 0), hard: true })), f.e1, 6); }
  F.limb('body', 'body', [add(s.neck, mul(s.chest[2], -0.5)), lerp3(s.neck, s.skull, 0.85)], [2.8, 2.3], wrap(() => ({ s: 'fog', o: 0.8, hard: true })));

  const P = paintFigure(F, st, HS_CANVAS, ink, SEAM, { rim: !dead }), eyes: HushPainted['eyes'] = [], W = P.w, H = P.h, glint = c01(m.glint);
  // THE PINK DEEP IN ITS THROAT, low in the gape, where his pick has it; hotter through its warning
  for (const b of bits) if (b.piece === 'throat' && b.shape.k === 'dot' && dot(b.shape.facing, st.eye) > 0 && formed > 0.4 && !asleep) {
    const e = P.at(b.shape.p), X = Math.floor(e[0]), Y = Math.floor(e[1]), dark = (x: number, y: number): boolean => { const c = P.d[y * W + x]; return P.name[y * W + x] === 'head' && c >= ink('dark', 0) && c <= ink('dark', 6); };
    let best = 99, x = X, y = Y;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j < best && dark(X + i, Y + j) && dark(X + i + 1, Y + j)) { best = i * i + j * j; x = X + i; y = Y + j; }
    if (best > 90) continue;
    const hot = glint > 0.85 ? 2 : glint > 0.5 ? 1 : 0;
    P.d[y * W + x] = ink('throat', 2 + hot); P.d[y * W + x + 1] = ink('throat', hot === 2 ? 5 : 2 + hot);
    if (hot && dark(x, y + 1)) { P.d[(y + 1) * W + x] = ink('throat', 2); if (dark(x + 1, y + 1)) P.d[(y + 1) * W + x + 1] = ink('throat', 1); }
    eyes.push({ p: [x + 1, y + 0.5], k: 0.6 + 0.8 * glint });
  }
  if (bare) return { ...P, eyes };

  // --- WHAT IS LOOSE OF IT: flat torn layers, one tone to each ---
  const put = (x: number, y: number, z: number, c: number, over: number): void => { const X = Math.floor(x), Y = Math.floor(y), k = Y * W + X; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1 || (P.name[k] && z < P.z[k] - over)) return; P.d[k] = c; };
  const strand = (pts: readonly V3[], wide: readonly number[], tone: number, seed: number, run: number, full = 0.6, over = -0.5): void => {
    const Q = pts.map((p) => [...P.at(p), P.near(p)] as const);
    let l0 = 0;
    for (let i = 1; i < Q.length; i++) {
      const [x0, y0, z0] = Q[i - 1], [x1, y1, z1] = Q[i], l = Math.hypot(x1 - x0, y1 - y0) || 0.01, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
      for (let a = 0; a < l; a += 0.5) {
        const k = a / l, w = wide[i - 1] + (wide[i] - wide[i - 1]) * k, thin = Math.sin(Math.PI * Math.min(1, 0.08 + 0.92 * ((i - 1 + k) / (Q.length - 1))));
        for (let e = -w; e <= w; e += 0.5) if (noise((l0 + a) * 0.085 - run, e * 0.5 + seed, seed) + 0.5 < full * (0.45 + 0.75 * thin) * (1.25 - 0.7 * Math.abs(e) / Math.max(1, w))) put(x0 + (x1 - x0) * k + nx * e, y0 + (y1 - y0) * k + ny * e, z0 + (z1 - z0) * k, ink('mist', tone), over);
      }
      l0 += l;
    }
  };
  const f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), way = Math.hypot(lag[0], lag[1]) > 0.5 ? norm([lag[0], lag[1], 0]) : mul(f, -1), side0: V3 = [-way[1], way[0], 0], tail = tailOf(s, lag, t, orb?.r), tip = tail[tail.length - 1].c, crown = add(s.head, mul(s.face[2], B.headR[2] * 0.75)), up = Math.min(2.2, stream) * (0.5 + 0.5 * formed);
  /** Along the way it came: `d` off from `p`, `rise` up, round the curve of its ring if it is circling. */
  const gone = (p: V3, d: number, rise: number, wave: number): V3 => { const q = add(add(p, mul(way, d)), add(mul(side0, wave), [0, 0, rise])); return orb ? [q[0] + (q[1] - p[1]) ** 2 / (2 * orb.r), q[1], q[2]] : q; };
  if (formed > 0.2) {
    const far = orb ? orb.reach : 1, level = orb ? 1 - 0.75 * orb.flat : 1;
    // (off its crown and down its nape, off its hump, its shoulders, its elbows; long behind its plume: `L0` how far, `w` how wide)
    const from: [V3, number, number, number, number][] = [[add(crown, add(mul(s.face[0], -4), [0, 0, -2.5])), 13, 2.6, 3, -0.15], [add(H0.c, mul(s.chest[2], 4)), 12, 2.1, 3, 0.45], [s.shoulderL, 7, 1.2, 3, 0.6], [s.shoulderR, 7, 1.2, 3, 0.6], [s.elbowL, 6, 0.9, 3, 0.4], [s.elbowR, 6, 0.9, 3, 0.4], [tail[4].c, 13, 2.3, 3, 0.1], [tip, 17, 2.4, 2, 0]];
    from.forEach(([p, L0, w, tone, rise], i) => {
      if (i === 0 && !orb) return;
      const d = L0 * (0.55 + 0.35 * up) * (orb ? 0.75 + 0.42 * far : 1), sw = (k: number): number => (0.6 + 1.6 * k) * Math.sin(roll * 5 - k * 4 + i * 1.7);
      strand((orb ? [0.22, 0.45, 0.7, 1] : [0.05, 0.3, 0.65, 1]).map((k) => gone(p, d * k, d * k * rise * 0.7 * level, sw(k))), [w * 0.8, w, w * 0.7, 0.4], tone, 11 + i, roll * (2 + (orb ? 1.5 : 0)), 0.64, i > 5 ? 0.5 : -0.5);
    });
    if (orb) [[tip, 26, 1.7, 2], [tail[3].c, 24, 1.3, 1], [add(H0.c, mul(s.chest[2], 3)), 22, 1.1, 3]].forEach(([p, L0, w, tone], i) => { const d = (L0 as number) * 0.5 * far; strand([0.1, 0.35, 0.65, 1].map((k) => gone(p as V3, d * k, 2 * k, 2.4 * k * Math.sin(roll * 5 + i * 2 - k * 5))), [w as number, w as number, (w as number) * 0.7, 0.3], tone as number, 31 + i, roll * 4, 0.55, -0.5); });
    // (a little of it out of its open mouth, up past its brow: no more than a thread)
    if (!asleep) { const mo = add(s.head, add(mul(s.face[0], B.headR[0] * 1.05), mul(s.face[2], -B.headR[2] * 0.1))); strand([add(mo, mul(s.face[0], 1.5)), add(mo, add(mul(s.face[0], 3.4), [0, 0, 3])), add(mo, add(mul(s.face[0], 2.8 + Math.sin(roll * 4)), [0, 0, 8]))], [0.4, 0.8, 0.4], 4, 41, roll * 2, 0.55, 0); }
  }
  // THE BLOW'S OWN TRAIL: torn breaths of fog where its hands have just been, let go before the hand itself
  const sm = say.smear(m);
  if (sm && sm.length > 3) for (const w of [0, 1]) { const path = sm.filter((_, i) => i % 2 === w).slice(0, -1); for (const j of [3, 2]) if (path.length > 1) { const pts = path.map((x) => x[j]); strand(pts, pts.map((_, i) => 0.3 + (1.3 * i) / (pts.length - 1)), j === 3 ? 3 : 2, 51 + w * 3 + j, 0, 0.42, 0); } }
  // UNRAVELLING: long threads of it drawn up off it and away
  if (formed < 0.98 && formed > 0) { const g = 1 - formed, k = Math.sin(Math.PI * Math.min(1, g * 1.05)); [s.head, H0.c, s.ribs, s.waist, s.pelvis, tail[2].c, tail[4].c, s.elbowL, s.elbowR, s.handL, s.handR].forEach((p, j) => { const l = (9 + 14 * h3(j, 1, 1)) * (0.5 + g), a = j * 1.9; strand([add(p, [0, 0, 6 * g]), add(p, [Math.cos(a) * 2.5, Math.sin(a) * 2.5, 6 * g + l * 0.5]), add(p, [Math.cos(a + 1.4) * 4, Math.sin(a + 1.4) * 4, 6 * g + l])], [2.2 * k, 2 * k, 0.7], [3, 5, 4][j % 3], 81 + j, roll * 3, 0.6 * k + 0.1, 3); }); }
  // THE WORD IT HAD SWALLOWED, home: its rune cell by cell, as his pick has it: the Hush's pink going out of it, its own colour coming back
  const w = say.word(m);
  if (w && w.left > 0.02) {
    const rows = GLYPH[hushWord()], C = Math.max(2, Math.round(w.cell / 2) * 2), [cx, cy] = st.at(w.p), x0 = Math.round((cx - (rows[0].length * C) / 2) / 2) * 2, y0 = Math.round((cy - (rows.length * C) / 2) / 2) * 2;
    for (const under of [true, false]) rows.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch === '.' || h3(r * 7 + c, Math.floor(t * 20), 7) > w.left * 1.15) return;
      const tone = under ? 0 : w.own < 0.35 ? 1 : w.own < 0.7 ? (ch === 'o' ? 2 : 3) : ch === 'o' ? 4 : 3;
      for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const X = x0 + c * C + x, Y = y0 + r * C + y + (under ? C : 0); if (X > 0 && Y > 0 && X < W && Y < H) P.d[Y * W + X] = ink('word', tone); }
    }));
  }
  return { ...P, eyes };
}
