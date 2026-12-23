// THE MOSS CRAB OF THE WALKING HERD: a cushion of moss with mushrooms and a fern on it, like twenty others he has walked past; it gets up on six
// legs. Shut, its back is hard; it opens as it strikes: the whole cushion swings up on its hinge, and what lives under it is raw and quick.
// Painted by the great beasts' own painter, of their own moss (beasts_ink.ts, beasts_floor.ts R). Measures: tiles.
import { Scene, add, cross, dot, fbm, frond, h3, mul, norm, ramp, render, rng, tuft, vn } from './beasts_ink';
import type { Ctx, V3 } from './beasts_ink';
import { Frame } from './beasts_body';
import { R } from './beasts_floor';
import { chance, posed } from './herd_folk_kit';
import type { Folk, Key, Pic } from './herd_folk_kit';

const RIM3 = [255, 79, 138] as const;
const CLAW = ramp('#120c26 #281c3c #47304e #6e4c5c #9c7468 #cfa67e #f2d8a6 #fffbe6'), HOT = ramp('#5a0c44 #c0206a #ff4f8a #ffb070 #fff0a0');
interface CrabPose { up: number; open: number; step: number; go: number; tilt: number; reach: number; wide: number; roll: number; fold: number; z: number; sink: number }
/** `look`: which cushion it is (the plain ones that never move are the same painter's: 0 to 3). */
function crab(q: CrabPose, side: number, rim: boolean, look = 0, alive = true): Pic {
  const s = new Scene(), r = rng(11 + look * 7), g0 = Frame.at([0, 0, 0], side * 45);
  const cr = Math.cos((q.roll * Math.PI) / 180), sr = Math.sin((q.roll * Math.PI) / 180), rise = 0.02 + q.up * 0.36 + q.z;
  // (its body: up on its legs, tipped, rolled over on its side as it dies)
  const b0 = new Frame([0, 0, rise + 0.2], g0.F, add(mul(g0.L, cr), g0.U, sr), add(mul(g0.U, cr), g0.L, -sr)).tip(0, 0, q.tilt), lid = b0.tip(-0.42, 0.02, q.open);
  const moss = s.stuff({ ramp: R.moss, paint: (c: Ctx): void => { const p = lid.back([c.x, c.y, c.z]); const a = vn(p[0] * 5.4 + 9, p[1] * 5.4, p[2] * 5.4 + look * 3), f = vn(p[0] * 15, p[1] * 15, p[2] * 15); c.bump = -0.05 + (a - 0.5) * 0.46 + (f - 0.5) * 0.3 - (a < 0.32 ? 0.14 : 0); } });
  const leaf = s.stuff({ ramp: R.leaf }), cap = s.stuff({ ramp: R.cap, paint: (c: Ctx): void => { c.bump = 0.06 + (vn(c.x * 14, c.y * 14, c.z * 14) > 0.7 ? 0.16 : 0); } }), stem = s.stuff({ ramp: R.gill, paint: (c: Ctx): void => { c.bump = 0.1; } });
  const slate = s.stuff({ ramp: R.hide, paint: (c: Ctx): void => { c.bump = 0.06 + (vn(c.x * 7, c.y * 7, c.z * 9) - 0.5) * 0.3; c.wet = 0.35; } });
  const raw = s.stuff({ ramp: R.flesh, paint: (c: Ctx): void => { const p = lid.back([c.x, c.y, c.z]); c.bump = 0.1 + (vn(p[0] * 3, p[1] * 12, p[2] * 4) - 0.5) * 0.36; c.wet = 0.9; } });
  const claw = s.stuff({ ramp: CLAW, paint: (c: Ctx): void => { c.bump = 0.05; c.wet = 0.6; } }), eye = s.stuff({ ramp: HOT, paint: (c: Ctx): void => { c.glow = 0.42; c.bump = 0.2; c.wet = 0.8; } });
  // THE CUSHION: a high dome, lumpy, its skirt of moss down to the ground; hollow under
  const dome = s.group({ disp: (x, y, z) => { const p = lid.back([x, y, z]); return (fbm(p[0] * 2.6 + look * 5, p[1] * 2.6, p[2] * 2.6) - 0.5) * 0.24; } });
  const big = 1 + 0.12 * (chance(look, 3) - 0.5);
  s.ell(lid.to(0.02, 0, 0.02), lid.way(0.6 * big, 0, 0), lid.way(0, 0.52, 0), lid.way(0, 0, 0.45), { mat: moss, g: dome });
  s.ell(lid.to(0.22, 0.17, 0.12), lid.way(0.3, 0, 0), lid.way(0, 0.28, 0), lid.way(0, 0, 0.32), { mat: moss, g: dome, blend: 0.12 });
  s.ell(lid.to(-0.2, -0.16, 0.12), lid.way(0.34, 0, 0), lid.way(0, 0.3, 0), lid.way(0, 0, 0.38), { mat: moss, g: dome, blend: 0.12 });
  s.ell(lid.to(0.05, 0, -0.34), lid.way(0.6, 0, 0), lid.way(0, 0.54, 0), lid.way(0, 0, 0.36), { mat: raw, g: dome, carve: true, blend: 0.04 });
  s.box(lid.to(0, 0, -0.42), lid.way(1, 0, 0), lid.way(0, 1, 0), lid.way(0, 0, 0.24), 0.02, { mat: raw, g: dome, carve: true, blend: 0.06 });
  const on = (f: number, l: number): V3 => { const h = Math.sqrt(Math.max(0.02, 1 - (f / 0.6) ** 2 - (l / 0.52) ** 2)); return [f, l, 0.02 + 0.45 * h]; };
  // MUSHROOMS on it, and the fern
  const SH = [[[0.12, -0.2, 0.34, 0.19], [-0.24, 0.16, 0.24, 0.13], [0.3, 0.1, 0.17, 0.1]], [[-0.1, 0.02, 0.3, 0.2], [0.24, -0.16, 0.18, 0.11]], [[0.2, 0.18, 0.26, 0.16], [0.0, -0.12, 0.4, 0.17], [-0.3, -0.04, 0.2, 0.11]], [[-0.22, -0.2, 0.22, 0.15]]][look % 4];
  for (const [f, l, hi, wd] of SH) {
    const g = s.group(), a = on(f, l), out = norm([f * 0.7, l * 0.7, 1]), t: V3 = [a[0] + out[0] * hi, a[1] + out[1] * hi, a[2] - 0.05 + out[2] * hi];
    s.rod(lid.p([a[0], a[1], a[2] - 0.1]), lid.p(t), 0.05, 0.036, { mat: stem, g, blend: 0.02 });
    s.ell(lid.p(t), lid.way(wd, 0, 0), lid.way(0, wd, 0), lid.way(0, 0, wd * 0.72), { mat: cap, g, blend: 0.02 });
    s.ell(lid.p([t[0], t[1], t[2] - wd * 0.55]), lid.way(wd * 0.92, 0, 0), lid.way(0, wd * 0.92, 0), lid.way(0, 0, wd * 0.55), { mat: stem, g, carve: true, blend: 0.02 });
  }
  const FE: V3 = on(-0.34 + 0.2 * (look % 2), look % 3 ? 0.2 : -0.02);
  if (look !== 3) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3 + look, w = lid.way(Math.cos(a), Math.sin(a), 0); frond(s, lid.p(FE), w, 0.42 + 0.12 * r(), 0.55, leaf, { rise: 0.85, wide: 0.12, light: 0.06, gap: 2 }); }
  for (let i = 0; i < 210; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.94, p = on(Math.cos(a) * d * 0.6, Math.sin(a) * d * 0.52), n = norm(lid.way(p[0] * 2.4, p[1] * 2.8, p[2])); tuft(s, lid.p([p[0], p[1], p[2] - 0.02]), n, 0.085, moss, r, { blades: 2, light: -0.02 }); }
  if (look > 0) return shotOf(s, side, null);
  // WHAT LIVES UNDER IT: a flat raw body in a slate rim, eyes on short stalks, jaws; two long folded sickles; six bent legs
  const body = s.group({ disp: (x, y, z) => (vn(x * 7, y * 7, z * 7) - 0.5) * 0.04 });
  if (q.up > 0.05 || q.open > 2) {
    s.ell(b0.to(0.0, 0, -0.04), b0.way(0.5, 0, 0), b0.way(0, 0.43, 0), b0.way(0, 0, 0.17), { mat: slate, g: body });
    s.ell(b0.to(0.04, 0, 0.08), b0.way(0.4, 0, 0), b0.way(0, 0.34, 0), b0.way(0, 0, 0.13), { mat: raw, g: s.group({ disp: (x, y, z) => { const p = b0.back([x, y, z]); return Math.sin(p[1] * 34) * 0.014 + Math.sin(p[0] * 22) * 0.01; } }) });
    for (const e of [-1, 1]) {
      const g = s.group(), st = b0.to(0.56, e * 0.15, 0.13 + 0.05 * (q.open / 60));
      s.rod(b0.to(0.4, e * 0.12, 0.0), st, 0.045, 0.04, { mat: slate, g, blend: 0.03 });
      if (alive) s.ell(st, [0.062, 0, 0], [0, 0.062, 0], [0, 0, 0.062], { mat: eye, g: s.group() }); else s.ell(st, [0.05, 0, 0], [0, 0.05, 0], [0, 0, 0.05], { mat: slate, g });
      s.line([b0.to(0.46, e * 0.12, -0.1), b0.to(0.62, e * 0.13, -0.14), b0.to(0.66, e * 0.03, -0.17)], [0.045, 0.04, 0.014], { mat: claw, g, blend: 0.02 });
      // (the sickle: shoulder, elbow high, the long blade thrown out from it)
      const k = q.reach, sg = s.group(), sh = b0.to(0.34, e * 0.32, 0.0), el = b0.to(0.3 + 0.46 * k, e * (0.52 + 0.12 * q.wide - 0.1 * k), 0.12 + 0.36 * q.wide - 0.06 * k), w1 = b0.to(0.62 + 0.72 * k, e * (0.42 + 0.3 * q.wide - 0.24 * k), 0.06 + 0.62 * q.wide - 0.2 * k), tip = b0.to(0.62 + 1.12 * k + 0.1 * q.wide, e * (0.16 + 0.34 * q.wide - 0.12 * k), -0.12 + 0.62 * q.wide - 0.28 * k);
      s.line([sh, el], [0.085, 0.07], { mat: slate, g: sg, blend: 0.03 }); s.line([el, w1], [0.08, 0.075], { mat: slate, g: sg, blend: 0.03 });
      { const bow = b0.way(0.05 + 0.1 * q.wide, e * 0.16, 0.12), P = Array.from({ length: 6 }, (_, i): V3 => { const u = i / 5, v = 4 * u * (1 - u); return add(add(w1, mul(add(tip, mul(w1, -1)), u)), mul(bow, v)); }), W = [0.1, 0.125, 0.115, 0.09, 0.055, 0.012];
        for (let i = 0; i < 5; i++) { const t = norm(add(P[i + 1], mul(P[i], -1))), n = norm(cross(t, bow)), x = cross(n, t), L = Math.hypot(...add(P[i + 1], mul(P[i], -1))); s.ell(mul(add(P[i], P[i + 1]), 0.5), mul(t, L * 0.74), mul(x, (W[i] + W[i + 1]) / 2), mul(n, 0.032), { mat: claw, g: sg, blend: 0.03 }); } }
      for (let i = 0; i < 3; i++) {
        const lg = s.group(), a = (0.62 - i * 0.62) + 0.1, ph = (((q.step + i * 0.5 + (e > 0 ? 0.5 : 0)) % 1) + 1) % 1, on1 = ph < 0.55, sw = q.go * (on1 ? 0.15 - 0.3 * (ph / 0.55) : -0.15 + 0.3 * ((ph - 0.55) / 0.45)), hi = q.go * (on1 ? 0 : 0.17 * Math.sin(((ph - 0.55) / 0.45) * Math.PI)), cu = q.fold;
        const root = b0.to(0.3 - i * 0.3, e * 0.36, -0.04), fx = Math.sin(a) * 0.62 + sw, fy = e * (0.86 - 0.1 * Math.abs(1 - i)) * (1 - 0.55 * cu);
        const foot = cu > 0 ? b0.to(fx * 0.7, fy * 0.9, 0.42 * cu - 0.2) : g0.to(fx, fy, 0.03 + hi), knee = cu > 0 ? b0.to(fx * 0.8, fy * 1.25, 0.1 - 0.5 * cu) : g0.to(fx * 0.72, fy * 0.8, rise + 0.36 + hi * 0.6);
        s.line([root, knee], [0.07, 0.1], { mat: slate, g: lg, blend: 0.05 }); s.ell(add(knee, [0, 0, 0.02]), [0.105, 0, 0], [0, 0.105, 0], [0, 0, 0.12], { mat: moss, g: lg, blend: 0.05 }); s.line([knee, add(mul(add(knee, foot), 0.5), b0.way(0.03, e * 0.06, 0)), foot], [0.095, 0.06, 0.008], { mat: slate, g: lg, blend: 0.03 });
      }
    }
  }
  void dot; void cross; void h3;
  return shotOf(s, side, rim && q.up > 0.3 ? RIM3 : null);
}
function shotOf(s: Scene, _side: number, rim: readonly [number, number, number] | null): Pic {
  const v = { w: 190, h: 180, ox: 95, oy: 104 }, p = render(s, { view: v, key: 0.74, sky: 0.27, ao: 0.22, seam: 0.05, far: 4, ...(rim ? { rim } : {}) });
  const d = p.d; for (let i = 3; i < d.length; i += 4) if (d[i] === 254) d[i] = 110;
  return { ...v, d };
}
const C0: CrabPose = { up: 0, open: 0, step: 0, go: 0, tilt: 0, reach: 0, wide: 0, roll: 0, fold: 0, z: 0, sink: 0 }, UP: CrabPose = { ...C0, up: 1, tilt: 4 };
export const CRAB: Folk = {
  shade: [30, 24],
  clips: { shut: { frames: 1, fps: 1, loop: true, sides: [0, 1, 2, 3, 4, 5, 6, 7] }, cushion: { frames: 3, fps: 1, sides: [1] }, rise: { frames: 5, fps: 12, rim: true }, walk: { frames: 6, fps: 16, loop: true, rim: true }, strike: { frames: 11, fps: 15, rim: true }, die: { frames: 6, fps: 14 } },
  paint: (clip, f, side, rim) => {
    if (clip === 'cushion') return crab(C0, side, false, f + 1);
    const K: Record<string, readonly Key<CrabPose>[]> = {
      shut: [[0, C0]],
      rise: [[0, { ...C0, up: 0.12, tilt: 6 }], [1, { ...C0, up: 0.1, tilt: -7 }], [3, { ...UP, up: 1.25, tilt: 10, wide: 0.5 }, 'out'], [4, UP]],
      walk: [[0, { ...UP, go: 1 }], [6, { ...UP, go: 1, step: 1 }, 'line']],
      // (it rears back, the cushion swings right up, sickles high and wide; then all of it falls forward behind them)
      strike: [[0, UP], [4, { ...UP, up: 1.15, tilt: 26, open: 62, wide: 1.25, reach: -0.15 }, 'out'], [5, { ...UP, up: 0.9, tilt: -6, open: 74, wide: 0.5, reach: 0.75 }, 'in'], [6, { ...UP, up: 0.62, tilt: -17, open: 66, wide: 0.02, reach: 1.12 }, 'line'], [8, { ...UP, up: 0.66, tilt: -14, open: 56, wide: 0, reach: 1.0 }], [10, { ...UP, open: 6, reach: 0.1 }]],
      // (its lid torn up, it goes over on its back in its own cushion, legs drawing in)
      die: [[0, { ...UP, open: 40, tilt: 20, wide: 0.8 }], [2, { ...UP, up: 0.8, open: 50, roll: 80, wide: 0.6, z: 0.22, fold: 0.3 }, 'line'], [4, { ...C0, up: 0.2, open: 18, roll: 176, fold: 0.6, z: 0.14, wide: 0.1 }, 'in'], [5, { ...C0, up: 0.2, open: 14, roll: 180, fold: 1, z: 0.12 }]],
    };
    return crab(posed(K[clip], f), side, rim, 0, clip !== 'die');
  },
};
