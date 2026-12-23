// THE YOUNG BEAST OF THE WALKING HERD: a calf of the hills he stands on, as high as a house, six legs, the same slate hide and the same moss, a
// chin like a doorstep; its head too big for it, two buds where horns will be, an eye like its mother's. Playful, and terribly heavy.
// Painted by the great beasts' own painter (beasts_ink.ts). Measures: tiles; f before it, l to its left, u up from the ground.
import { Scene, add, cell, fbm, frond, hang, mul, norm, plates, render, rng, tuft, vn } from './beasts_ink';
import type { Ctx, Opt, V3 } from './beasts_ink';
import { Frame, RAMPS } from './beasts_body';
import { R } from './beasts_floor';
import { posed } from './herd_folk_kit';
import type { Folk, Key, Pic } from './herd_folk_kit';

export interface CalfPose {
  /** the body: up, back and forth, tipped at its front, rolled; its haunches let down */
  up: number; f: number; pitch: number; roll: number; sit: number;
  /** the head: before and over the shoulder, tipped, turned, rolled; its mouth, its lid */
  hf: number; hu: number; hp: number; hy: number; hr: number; jaw: number; lid: number;
  /** the legs: how far round their step, how long a stride, bound (1: in pairs, as it gallops); each foreleg's own [before, up]; tail */
  step: number; go: number; bound: number; fore: readonly number[]; brace: number; tail: number;
}
const C0: CalfPose = { up: 0, f: 0, pitch: 0, roll: 0, sit: 0, hf: 0, hu: 0, hp: 0, hy: 0, hr: 0, jaw: 3, lid: 0.02, step: 0, go: 0, bound: 0, fore: [0, 0, 0, 0], brace: 0, tail: 0 };
const VIEW = { w: 520, h: 450, ox: 260, oy: 272 };
function calf(q: CalfPose, side: number, rim: boolean): Pic {
  const s = new Scene(), r = rng(7), g = Frame.at([0, 0, 0], side * 45), k = 1;
  const cr = Math.cos((q.roll * Math.PI) / 180), sr = Math.sin((q.roll * Math.PI) / 180);
  // (its trunk's own measures: 0 at the ground under its middle; sitting, it is tipped about its forelegs)
  const b = new Frame(add(g.o, add(mul(g.F, q.f), [0, 0, q.up])), g.F, add(mul(g.L, cr), g.U, sr), add(mul(g.U, cr), g.L, -sr)).tip(1.5, 1.4, q.pitch + q.sit * 33);
  const hide = s.stuff({ ramp: R.hide, paint: (c: Ctx): void => {
    const p = b.back([c.x, c.y, c.z]), S = 0.5, w = fbm(p[0] / S, p[1] / S, p[2] / S);
    const grow = (c.nz - 0.52) * 1.5 + (fbm(p[0] * 1.3 + 40, p[1] * 1.3, p[2] * 1.5) - 0.5) * 1.7 + (p[2] > 2.6 ? 0.22 : -0.25);
    if (grow > 0) { c.ramp = R.moss; c.bump = -0.13 + (vn(p[0] * 7, p[1] * 7, p[2] * 7) - 0.5) * 0.42 + (vn(p[0] * 17, p[1] * 17, p[2] * 17) - 0.5) * 0.24 - (grow < 0.07 ? 0.15 : 0); return; }
    plates((p[0] + w * 0.35) / S, (p[1] + w * 0.25) / S, (p[2] * 1.5 + 0.2 * p[0]) / S);
    const crack = vn(p[0] * 1.9, p[1] * 1.9, p[2] * 2.6);
    c.bump = 0.09 + (cell.id - 0.5) * 0.24 + (vn(p[0] * 5, p[1] * 5, p[2] * 15) - 0.5) * 0.12;
    if (cell.d < 0.075 && crack > 0.36) c.bump -= 0.26; else if (cell.d < 0.17 && crack > 0.3) c.bump += 0.1;
  } });
  const pale = s.stuff({ ramp: R.hide, paint: (c: Ctx): void => { const p = b.back([c.x, c.y, c.z]); c.bump = 0.15 + (vn(p[0] * 4, p[1] * 4, p[2] * 18) - 0.5) * 0.22; } });
  const nail = s.stuff({ ramp: R.bone, paint: (c: Ctx): void => { c.bump = 0.02 + (vn(c.x * 9, c.y * 9, c.z * 9) - 0.5) * 0.2; } }), flesh = s.stuff({ ramp: R.flesh, paint: (c: Ctx): void => { c.wet = 0.7; c.bump = 0.05; } });
  const moss = s.stuff({ ramp: R.moss }), leaf = s.stuff({ ramp: R.leaf });
  const E = (F: Frame, f: number, l: number, u: number, x: number, y: number, z: number, o: Opt, tip = 0): void => { const c = Math.cos((tip * Math.PI) / 180), n = Math.sin((tip * Math.PI) / 180); s.ell(F.to(f, l, u), F.way(x * c, 0, x * n), F.way(0, y, 0), F.way(-z * n, 0, z * c), o); };

  // THE TRUNK: haunches, barrel, a shoulder that stands highest, a deep breast
  const body = s.group({ disp: (x, y, z) => { const p = b.back([x, y, z]); return (fbm(p[0] * 1.5, p[1] * 1.5, p[2] * 1.5) - 0.5) * 0.3; } }), B = { mat: hide, g: body, blend: 0.55 };
  // (nearly half as broad as it is long: the hips two rounds with a dip between them, as the shoulders)
  for (const e of [-1, 1]) { E(b, -1.75, e * 0.52, 2.26, 1.12, 0.94, 1.1, B); E(b, 1.25, e * 0.4, 2.46, 1.18, 1.04, 1.2, B); }
  E(b, -0.3, 0, 2.15, 1.7, 1.6, 1.12, B); E(b, 0.95, 0, 3.15, 0.95, 0.86, 0.7, B); E(b, 1.75, 0, 1.75, 0.8, 1.0, 0.75, B);
  E(b, -0.3, 0, 1.52, 1.6, 1.12, 0.52, { ...B, mat: pale });
  // (knobs of its back, one before the other)
  for (let i = 0; i < 5; i++) E(b, 0.3 - i * 0.55, 0, 3.32 - i * 0.05 - (i > 2 ? 0.1 * (i - 2) : 0), 0.24, 0.26, 0.2, { ...B, blend: 0.18 }, 10);
  // THE TAIL, short and thick, moss at its end
  { const w = q.tail, p = [b.to(-2.6, 0, 2.7), b.to(-3.15, 0.25 * w, 2.45), b.to(-3.45, 0.7 * w, 1.95), b.to(-3.55, 1.0 * w, 1.5)]; s.line(p, [0.42, 0.28, 0.17, 0.1], { mat: hide, g: body, blend: 0.3 }); for (let i = 0; i < 46; i++) tuft(s, add(p[3], [0.12 * (r() - 0.5), 0, 0.3 * r()]), [0, 0, -1.7], 0.5, moss, r, { blades: 3, spread: 0.42 }); }

  // SIX LEGS: shoulder, knee, wrist, a broad foot with three nails; the skin loose over the knee
  const LEGS: readonly (readonly [number, number])[] = [[1.55, 0], [-0.25, 0.36], [-1.95, 0.7]];
  LEGS.forEach(([f, p], i) => { for (const e of [-1, 1]) {
    const lg = s.group({ disp: (x, y, z) => (fbm(x * 2.2, y * 2.2, z * 1.8) - 0.5) * 0.16 }), o = { mat: hide, g: lg, blend: 0.3 };
    const ph = ((q.step + (q.bound > 0.5 ? [0, 0.42, 0.55][i] + (e > 0 ? 0.08 : 0) : p + (e > 0 ? 0.5 : 0))) % 1 + 1) % 1, on = ph < 0.6, u = on ? ph / 0.6 : (ph - 0.6) / 0.4;
    const sw = q.go * (on ? 0.7 - 1.4 * u : -0.7 + 1.4 * u * u * (3 - 2 * u)), hi = q.go * (on ? 0 : 0.62 * Math.sin(u * Math.PI));
    const own = i === 0 ? (e > 0 ? [q.fore[0], q.fore[1]] : [q.fore[2], q.fore[3]]) : [0, 0], sat = i > 0 ? q.sit * (i === 2 ? 1 : 0.8) : 0;
    const hip = b.to(f, e * 1.06, 1.95), foot = g.to(q.f * (q.go ? 0 : 1) * 0 + f + 0.1 + sw + own[0] + q.brace * (0.75 - 0.12 * i) + sat * (i === 2 ? 1.0 : 0.62), e * (1.24 + 0.22 * sat + 0.12 * q.brace), 0.26 + hi + own[1]);
    // (the knee stands before the line in the forelegs, behind it in the hind)
    const mid = mul(add(hip, foot), 0.5), out = (i === 0 ? 0.26 : i === 1 ? 0.12 : -0.22) + 0.55 * (hi + own[1]) + 0.5 * sat, knee = add(add(mid, mul(g.F, out)), mul(g.L, e * (0.14 + 0.3 * sat)));
    s.ell(b.to(f, e * 1.02, 2.2), b.way(0.62, 0, 0), b.way(0, 0.46, 0), b.way(0, 0, 0.82), { ...o, blend: 0.45 });
    s.rod(hip, knee, 0.6, 0.4, { ...o, blend: 0.4 }); s.rod(knee, add(foot, [0, 0, 0.12]), 0.41, 0.34, o); s.ell(add(knee, mul(g.F, 0.1)), mul(g.F, 0.36), mul(g.L, 0.36), [0, 0, 0.3], { ...o, blend: 0.15 });
    const tipf = hi + own[1] > 0.1 ? -0.35 : 0, ff = norm(add(g.F, [0, 0, tipf]));
    s.ell(add(foot, mul(ff, 0.1)), mul(ff, 0.54), mul(g.L, 0.47), [0, 0, 0.27], { ...o, blend: 0.25 });
    for (const n of [-1, 0, 1]) s.ell(add(add(foot, mul(ff, 0.56 - 0.1 * Math.abs(n))), add(mul(g.L, n * 0.27), [0, 0, -0.1])), mul(ff, 0.17), mul(g.L, 0.14), [0, 0, 0.16], { mat: nail, g: lg, blend: 0.03 });
  } });

  // THE NECK AND THE HEAD
  const nk = b.to(1.9, 0, 2.85), at = b.to(3.05 + q.hf, 0, 2.75 + q.hu), yaw = side * 45 - q.hy;
  const h0 = Frame.at(at, yaw), cq = Math.cos((q.hr * Math.PI) / 180), sq = Math.sin((q.hr * Math.PI) / 180), hd = new Frame(at, h0.F, add(mul(h0.L, cq), h0.U, sq), add(mul(h0.U, cq), h0.L, -sq)).tip(0, 0, q.hp + q.pitch * 0.4);
  s.rod(nk, hd.to(0.1, 0, 0), 0.95, 0.72, { mat: hide, g: body, blend: 0.5 }); s.rod(b.to(1.9, 0, 2.1), hd.to(0.0, 0, -0.35), 0.7, 0.5, { mat: pale, g: body, blend: 0.4 });
  const up = s.group({ disp: (x, y, z) => { const p = hd.back([x, y, z]); return (fbm(p[0] * 2.4 + 9, p[1] * 2.4, p[2] * 2.4) - 0.5) * 0.14; } }), low = s.group({ disp: (x, y, z) => { const p = hd.back([x, y, z]); return (fbm(p[0] * 2.4, p[1] * 2.4, p[2] * 2.4) - 0.5) * 0.14; } });
  const jw = hd.tip(0.15, -0.25, -q.jaw), H = { mat: hide, g: up, blend: 0.28 }, J = { mat: hide, g: low, blend: 0.22 };
  // (the jaw: a shovel longer than the snout, a thick lip at its edge)
  s.slab(jw.to(0.95, 0, -0.5), jw.way(1.12, 0, 0), jw.way(0, 0.76, 0), jw.way(0, 0, 0.2), 0.16, J); E(jw, 1.75, 0, -0.45, 0.42, 0.66, 0.24, J); E(jw, 0.5, 0, -0.62, 0.8, 0.62, 0.3, J);
  s.ell(jw.to(0.95, 0, -0.3), jw.way(0.85, 0, 0), jw.way(0, 0.52, 0), jw.way(0, 0, 0.14), { mat: flesh, g: low, carve: true, blend: 0.06 }); E(jw, 1.0, 0, -0.42, 0.62, 0.32, 0.12, { mat: flesh, g: s.group(), blend: 0.05 });
  // (the skull: high and round behind, a broad blunt snout, a roll of lip)
  E(hd, 0.1, 0, 0.28, 0.86, 0.84, 0.72, H); E(hd, 0.85, 0, 0.16, 0.82, 0.68, 0.46, H, -7); E(hd, 1.42, 0, 0.08, 0.46, 0.62, 0.36, H);
  for (const e of [-1, 1]) {
    E(hd, 1.55, e * 0.32, 0.26, 0.26, 0.24, 0.2, { ...H, blend: 0.14 }); s.ell(hd.to(1.78, e * 0.36, 0.3), hd.way(0.16, 0, 0), hd.way(0, 0.11, 0), hd.way(0, 0, 0.09), { mat: flesh, g: up, carve: true, blend: 0.05, tag: 6 });
    s.rod(hd.to(0.14, e * 0.66, 0.6), hd.to(0.74, e * 0.6, 0.74), 0.14, 0.15, { ...H, blend: 0.16 });
    // (THE EYE: large, amber, wide awake, low under its brow at the side)
    s.ell(hd.to(0.56, e * 0.78, 0.3), hd.way(0.33, 0, 0), hd.way(0, 0.2, 0), hd.way(0, 0, 0.29), { mat: hide, g: up, carve: true, blend: 0.05 });
    const eg = s.group(), ec = hd.to(0.55, e * 0.63, 0.3), look = norm(hd.way(0.42, e * 0.9, 0.12));
    const amber = s.stuff({ ramp: RAMPS.eye, paint: (c: Ctx): void => { const v: V3 = [c.x - ec[0], c.y - ec[1], c.z - ec[2]], n = norm(v), a = n[0] * look[0] + n[1] * look[1] + n[2] * look[2], z = n[2] - look[2]; const flat = Math.hypot((1 - a) * 1.0, z * 0.75); c.add = 0.12; if (a > 0.72 && flat < 0.19) { c.k = 0.1; c.add = 0; if (n[2] > look[2] + 0.02 && n[0] < look[0]) c.glow = 1; return; } if (a < 0.5) { c.k = 0.5; c.add = -0.1; } c.bump = 0.1 + 0.2 * (0.3 - z); c.wet = 1; } });
    s.ell(ec, hd.way(0.25, 0, 0), hd.way(0, 0.23, 0), hd.way(0, 0, 0.25), { mat: amber, g: eg, tag: 50 });
    // (its lid)
    const lg = s.group(); s.ell(ec, hd.way(0.285, 0, 0), hd.way(0, 0.265, 0), hd.way(0, 0, 0.285), { mat: hide, g: lg }); s.box(add(ec, hd.way(0, 0, 0.2 - 0.52 * q.lid - 0.3)), hd.way(0.5, 0, 0), hd.way(0, 0.5, 0), hd.way(0, 0, 0.3), 0.01, { mat: hide, g: lg, carve: true, blend: 0.02 });
    // (the bud of a horn; an ear like a wet leaf, half moss)
    s.rod(hd.to(-0.12, e * 0.5, 0.85), hd.to(-0.26, e * 0.7, 1.32), 0.2, 0.09, { mat: nail, g: s.group(), blend: 0.05 }); E(hd, -0.1, e * 0.48, 0.8, 0.26, 0.24, 0.16, { ...H, blend: 0.12 });
    const ea = s.group(); s.ell(hd.to(-0.52, e * 1.02, 0.36), hd.way(-0.16, e * 0.42, -0.1), hd.way(0.2, e * 0.07, 0), hd.way(0.02, e * 0.02, 0.09), { mat: hide, g: ea });
    for (let i = 0; i < 7; i++) hang(s, hd.to(-0.42 - 0.2 * r(), e * (0.8 + 0.5 * r()), 0.26), 0.3 + 0.3 * r(), moss, { wide: 0.035 });
    for (let i = 0; i < 5; i++) hang(s, jw.to(0.2 + 0.36 * i, e * (0.6 - 0.05 * i), -0.62), 0.22 + 0.34 * r(), moss, { wide: 0.03, blow: -0.12 * q.go });
  }
  // WHAT GROWS ON IT: tufts along its back and crown, three small ferns
  for (let i = 0; i < 380; i++) { const f = -2.4 + 3.9 * r(), l = (r() - 0.5) * 2.3, u = 3.0 + 0.35 * Math.max(0, 1 - ((f - 0.9) / 1.1) ** 2) + 0.12 - l * l * 0.3 - (f < -1.2 ? (f + 1.2) ** 2 * 0.3 : 0); tuft(s, b.to(f, l, u - 0.03), norm(b.way(0, l, 1)), 0.17, moss, r, { blades: 2, light: -0.08 }); }
  for (let i = 0; i < 70; i++) { const f = -0.5 + 1.0 * r(), l = (r() - 0.5) * 1.0; tuft(s, hd.to(f, l, 0.9 - l * l * 0.7 - f * f * 0.35), hd.U, 0.16, moss, r, { blades: 2, light: -0.08 }); }
  for (const [f, l] of [[0.7, 0.4], [-0.9, -0.6], [-1.8, 0.55]]) for (let i = 0; i < 6; i++) { const a = i * 1.05 + f; frond(s, b.to(f, l, f > 0 ? 3.72 : f < -1.5 ? 3.16 : 3.24), b.way(Math.cos(a), Math.sin(a), 0), 0.6 + 0.16 * r(), 0.6, leaf, { rise: 0.75, wide: 0.17, light: 0.05, gap: 2 }); }
  void k;
  const p = render(s, { view: VIEW, key: 0.72, sky: 0.31, ao: 0.6, seam: 0.12, far: 9, ...(rim ? { rim: [255, 79, 138] as const } : {}) }), d = p.d;
  for (let i = 3; i < d.length; i += 4) if (d[i] === 254) d[i] = 110;
  return { ...VIEW, d };
}
const LOW: CalfPose = { ...C0, pitch: -11, up: -0.05, hf: 0.15, hu: -1.15, hp: -14, lid: 0.4, tail: 0.6 };
const RUN: CalfPose = { ...C0, go: 1.35, bound: 1, hf: 0.4, hu: -0.75, hp: -10, lid: 0.3, tail: 0 };
const SAT: CalfPose = { ...C0, sit: 1, hf: -0.35, hu: -0.2, hp: -24, jaw: 4, up: 0.05, tail: 0.8 };
export const CALF: Folk = {
  shade: [128, 80],
  clips: { stand: { frames: 4, fps: 4, loop: true, rim: true }, walk: { frames: 8, fps: 12, loop: true, rim: true }, sign: { frames: 10, fps: 10, rim: true }, charge: { frames: 6, fps: 16, loop: true, rim: true }, skid: { frames: 3, fps: 10, rim: true }, shake: { frames: 6, fps: 12, loop: true, rim: true }, sit: { frames: 5, fps: 8 }, bleat: { frames: 4, fps: 6 } },
  paint: (clip, f, side, rim) => {
    const K: Record<string, readonly Key<CalfPose>[]> = {
      stand: [[0, C0], [2, { ...C0, up: 0.05, hu: -0.12, hp: -5, hy: 8, tail: 0.7 }], [4, C0]],
      walk: [[0, { ...C0, go: 0.85, tail: 0.5 }], [8, { ...C0, go: 0.85, step: 1, tail: 0.5 }, 'line']],
      // (THE SIGN: down goes its head, its haunches up; one forefoot rakes the ground, twice)
      sign: [[0, { ...C0, pitch: 3, hu: 0.2, hp: 10 }], [2, { ...LOW, fore: [0.5, 0.55, 0, 0] }], [4, { ...LOW, f: -0.12, fore: [-0.75, 0.0, 0, 0], tail: -0.8 }, 'in'], [6, { ...LOW, fore: [0.6, 0.6, 0, 0], tail: 0.8 }, 'out'], [8, { ...LOW, f: -0.2, pitch: -13, fore: [-0.8, 0, 0, 0], tail: -0.8 }, 'in'], [9, { ...LOW, f: -0.38, pitch: -9, up: -0.16, fore: [0, 0, 0, 0] }]],
      charge: [[0, RUN]],
      skid: [[0, { ...C0, brace: 0.8, f: -0.1, pitch: -4, hu: -0.3, hp: -4, lid: 0, jaw: 10, up: -0.14 }], [2, { ...C0, brace: 1.15, f: -0.35, pitch: 9, hu: 0.35, hp: 14, lid: 0, jaw: 16, up: -0.3, tail: 1 }, 'out']],
      shake: [[0, C0]],
      sit: [[0, { ...C0, hp: -8, hu: -0.2 }], [2, { ...SAT, sit: 0.75, hp: 6 }, 'in'], [3, { ...SAT, up: -0.02, hp: -20 }], [4, SAT]],
      bleat: [[0, { ...SAT, hp: 6 }], [2, { ...SAT, hu: 0.25, hf: -0.2, hp: 30, jaw: 27, lid: 0.55 }, 'out'], [4, { ...SAT, hp: 6 }]],
    };
    const q = { ...posed(K[clip], f) };
    if (clip === 'charge') { const a = (f / 6) * 6.283; q.step = f / 6; q.pitch = 7 * Math.sin(a); q.up = 0.16 + 0.16 * Math.cos(a); q.hp = -12 - 5 * Math.sin(a); }
    if (clip === 'walk') { q.up = 0.05 * Math.cos((f / 8) * 12.566); q.hu = 0.07 * Math.sin((f / 8) * 12.566); q.roll = 2.5 * Math.sin((f / 8) * 6.283); }
    if (clip === 'shake') { const a = (f / 6) * 6.283; q.hy = 30 * Math.sin(a); q.hr = 16 * Math.cos(a); q.hp = -8; q.hu = -0.25; q.roll = 3 * Math.sin(a); q.lid = 0.7; }
    return calf(q, side, rim);
  },
};
