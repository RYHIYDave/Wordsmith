// FROM BACK TO BACK (a proof): the walking beasts as ground to walk on. Three of them, each a picture of its back and flanks without its legs;
// one leg in the pictures of its stride, shown six times over; trees that sway, apart; the forest that goes by, in strips that repeat.
// Nothing of the game imports this file (tools/godot_louse.ts bakes from it; godot/scripts/jungle/herd_walk.gd shows it).
// A back's own measures, as beasts_body.ts: f along it to its head, l to its left (toward the eye), u up, 0 the level he walks on.
import { Scene, add, clamp, cross, dot, drop, fbm, frond, h3, hang, leaf, mix, mul, norm, ramp, render, rng, step, tuft, vn } from './beasts_ink';
import type { Look, Picture, Prim, RGB, V3, View } from './beasts_ink';
import { Frame, RAMPS, deadStuff, eyeStuff, fleshStuff, gumStuff, head, hideStuff, leafStuff, mossStuff, stoneStuff, toothStuff, HEAD_K } from './beasts_body';
import { MIST, SUNSET } from './beasts_herd';

export const WALK = { yaw: 172, k: 0.78, half: [12.4, 5.2] as const, lip: { l: 5.4, long: 2.5, out: 1.9 } };
/** From the middle of one back to the middle of the next as they touch, along l. */
export const APART = 2 * (WALK.lip.l + WALK.lip.out) - 0.95;
/** Each back: where its ledges are (toward the eye, away from it), what stands on it. */
export interface Back { near: number | null; far: number | null; seed: number; trees: [string, number, number][]; ruin: boolean; pool: [number, number] | null }
export const BACKS: Back[] = [
  { near: null, far: 3, seed: 3, ruin: false, pool: [-6.4, 1.6], trees: [['fern1', -9.6, -4.4], ['broad1', 9.2, -4.6], ['fern2', -2.2, -5.3], ['fern2', 11.4, 1.6]] },
  { near: 1, far: -5, seed: 11, ruin: true, pool: [7.4, -1.6], trees: [['pillar1', 5.4, -4.9], ['pillar2', 8.4, -4.4], ['fern1', -10.6, -3.4], ['broad2', 11.2, -2.4], ['fern2', 0.4, -5.4]] },
  { near: -3, far: null, seed: 23, ruin: false, pool: null, trees: [['broad1', -9.6, -4.4], ['broad2', 6.8, -5.0], ['fern1', 2.2, -5.4], ['fern2', -5.6, -5.3], ['fern1', 11.2, -1.0]] },
];
export const STRIDE = 48;
const FRONT = Frame.at([0, 0, 0], WALK.yaw, WALK.k);
export const WFR = FRONT;
/** How far from its middle, along the spine and over to a ledge, the ground is trodden bare (1 the middle of the way, 0 none). */
function trodden(b: Back, f: number, l: number): number {
  const wob = 0.5 * Math.sin(f * 0.6 + b.seed), spine = 1 - Math.abs(l - wob) / 1.15, way = (at: number | null, e: number): number => {
    if (at === null || l * e < -0.4) return 0;
    const side = Math.abs(f - at - 0.35 * Math.sin(l * 0.9)) / (1.15 + 0.16 * Math.abs(l));
    return 1.25 - side;
  };
  return Math.max(spine * 0.85 * step(11.6, 8, Math.abs(f)) * (vn(f * 0.55 + b.seed, 1) > 0.34 ? 1 : 0.3), way(b.near, 1), way(b.far, -1));
}
const EARTH = ramp('#14111e #271f2d #3f3036 #5c443c #7b5c44 #9d7950 #c29d66 #e4c587 #f8e6b0');

/** ONE BACK, its legs left out: neck, head, tail, ledges and all that grows low on it; the shade of its trees lies on it. */
export function back(i: number): { s: Scene; keep: (g: number) => boolean; look: Partial<Look> } {
  const b = BACKS[i], s = new Scene(), fr = FRONT, k = fr.k, r = rng(b.seed), sd = b.seed * 7.3;
  s.sun = SUNSET;
  let up = fr;
  const base = hideStuff({ size: 0.95, moss: -0.16, back: (p) => { const q = fr.back(p); return [q[0] + sd, q[1], q[2]]; } });
  const hide = s.stuff({ ramp: RAMPS.hide, paint: (c) => {
    base.paint(c);
    if (c.nz < 0.8) return;
    const q = fr.back([c.x, c.y, c.z]);
    if (q[2] < -0.7 || q[0] > 13) return;
    if (b.pool) {
      const w = Math.hypot((q[0] - b.pool[0]) / 1.9, (q[1] - b.pool[1]) / 1.0) + 0.8 * (fbm(q[0] * 1.1, q[1] * 1.1, sd) - 0.5) + 0.25 * (vn(q[0] * 5, q[1] * 5, 2) - 0.5);
      if (w < 0.8) { c.ramp = RAMPS.water; c.k = 0.3; const v = vn(q[0] * 1.1 + q[1], q[1] * 1.4, 3); c.bump = w > 0.72 ? 0.02 : 0.24 + (v > 0.6 ? 0.34 : v > 0.45 ? 0.14 : 0); return; }
      if (w < 0.94) { c.ramp = EARTH; c.bump = -0.12; return; }
    }
    // (the lawn is no lawn: worn patches of slate, darker hollows, dry crowns)
    const wild = fbm(q[0] * 0.55 + sd, q[1] * 0.9, 12);
    if (wild > 0.62) { c.ramp = RAMPS.hide; c.bump = (vn(q[0] * 5, q[1] * 5, 1) - 0.5) * 0.25 - (Math.abs(vn(q[0] * 1.7, q[1] * 1.7, 6) - 0.5) < 0.03 ? 0.2 : 0) - 0.04; }
    else c.bump += (wild - 0.44) * -0.75;
    const t = trodden(b, q[0], q[1]) + 1.1 * (fbm(q[0] * 1.3 + sd, q[1] * 1.3, 5) - 0.5);
    if (t > 0.38) {
      // (earth trodden hard, prints and small stones in it, moss coming in at its edge)
      c.ramp = EARTH; c.wet = 0;
      const p = vn(q[0] * 3.4, q[1] * 3.4, 2), g = vn(q[0] * 15, q[1] * 15, 7);
      c.bump = (g - 0.5) * 0.16 + (p - 0.5) * 0.16 - (t < 0.46 ? 0.1 : 0) - (p > 0.7 ? 0.13 : 0) + (vn(q[0] * 6 + 9, q[1] * 6, 4) > 0.8 ? 0.2 : 0);
    }
  } });
  const m = { hide, gum: s.stuff({ ...gumStuff(fr), paint: (c) => gumStuff(up).paint(c) }), flesh: s.stuff(fleshStuff(fr)), tooth: s.stuff(toothStuff), eye: s.stuff({ ...eyeStuff(fr), paint: (c) => eyeStuff(up).paint(c) }) };
  const body = s.group({ disp: (x, y, z) => { const q = fr.back([x, y, z]), flat = step(-0.9, -0.25, q[2]); return ((fbm(q[0] * 0.5 + sd, q[1] * 0.5, q[2] * 0.5) - 0.5) * mix(1.5, 0.1, flat) + 0.15 * Math.sin(q[2] * 2.9 + 3 * vn(q[0] * 0.5 + sd, q[1] * 0.5, 1)) * step(-1.2, -2.4, q[2])) * k; } });
  const O = (bl: number) => ({ mat: hide, g: body, blend: bl * k });
  const E = (f: number, l: number, u: number, x: number, y: number, z: number, bl: number): void => { s.ell(fr.to(f, l, u), fr.way(x, 0, 0), fr.way(0, y, 0), fr.way(0, 0, z), O(bl)); };
  E(6.4, 0, -3.1, 7.0, 6.2, 2.8, 1); E(-1, 0, -3.1, 9.5, 5.9, 2.4, 2); E(-8.6, 0, -3.1, 6.2, 6.1, 2.8, 2);
  // (the level he walks on, broad and trodden)
  s.slab(fr.to(-0.6, 0, -0.9), fr.way(WALK.half[0] + 0.5, 0, 0), fr.way(0, WALK.half[1] + 0.35, 0), fr.way(0, 0, 0.95), 0.8 * k, O(1.1));
  for (const [at, e] of [[b.near, 1], [b.far, -1]] as const) if (at !== null) {
    // (THE LEDGE: a shoulder blade under worn hide, where flank meets flank)
    s.slab(fr.to(at, e * WALK.lip.l, -0.75), fr.way(WALK.lip.long + 0.3, 0, 0), fr.way(0, WALK.lip.out + 0.1, 0), fr.way(0, 0, 0.8), 0.45 * k, O(0.5));
    E(at, e * (WALK.lip.l - 0.6), -2.2, 2.4, 1.7, 1.5, 0.9);
  }
  // (haunches over each leg)
  for (const f of [7.4, -1.2, -9.4]) for (const e of [-1, 1]) E(f, e * 5.0, -2.7, 2.3, 1.5, 2.3, 0.9);
  const R = (a: V3, c: V3, ra: number, rb: number, bl: number): void => { s.rod(fr.p(a), fr.p(c), ra * k, rb * k, O(bl)); };
  R([-13, 0, -2.6], [-16.6, 0, -4.6], 2.0, 1.2, 1.6); R([-16.6, 0, -4.6], [-18.2, 0, -8], 1.2, 0.45, 0.8);
  R([10.5, 0, -2.8], [16.5, 0, -3.8], 3.4, 3.0, 2.2);
  for (let j = 0; j < 4; j++) E(12.8 + j * 1.5, 0.3 * Math.sin(j * 2), -0.1 - j * 0.45, 0.9, 0.8, 0.8, 0.5);
  const hd = Frame.at(fr.to(17.4, 0, -4.4), WALK.yaw, k * HEAD_K), H = head(s, hd, 1.2, 0.25, m, false);
  up = H.up;
  const solid = (p: Prim): boolean => p.g === body || p.g === H.parts.up || p.g === H.parts.low;
  const on = (f: number, l: number): ReturnType<typeof drop> => { const p = fr.to(f, l, 0); return drop(s, p[0], p[1], 3, -8 * k, solid); };
  const moss = s.stuff(mossStuff), lf = s.stuff(leafStuff), st = s.stuff(stoneStuff), dead = s.stuff(deadStuff);
  // A RUIN'S FLOOR AND STAIR, low, at the far side: nobody ever walks behind it
  if (b.ruin) {
    const g = s.group({ disp: (x, y, u) => (fbm(x * 2.4, y * 2.4, u * 2.4) - 0.5) * 0.16 });
    for (let j = 0; j < 6; j++) if (j !== 4) s.box(fr.to(2.6 + j * 0.62, -4.7, 0.1 + j * 0.2), fr.way(0.34, 0, 0), fr.way(0, 0.95 - 0.12 * h3(j, 3), 0), fr.way(0, 0, 0.25 + j * 0.2), 0.05, { mat: st, g, blend: 0.02 });
    for (let j = 0; j < 15; j++) { const f = mix(4, 10, r()), l = mix(-3.6, -1.2, r()); if (r() < 0.75) s.box(fr.to(f, l, 0.0), fr.way(0.5 + 0.2 * r(), 0.1 * r(), 0), fr.way(0, 0.42 + 0.12 * r(), 0), fr.way(0, 0, 0.09 + 0.05 * r()), 0.04, { mat: st, g: s.group({ disp: (x, y, u) => (fbm(x * 3, y * 3, u * 3) - 0.5) * 0.1 }), blend: 0.01 }); }
  }
  const keepTo = s.groups.length;
  // THE TREES' SHADE: they stand apart (pictures of their own), only their shade is here
  for (const [name, f, l] of b.trees) {
    const e = on(f, l); if (!e) continue;
    const t = tree(name), at = e.p, off = s.stuffs.length;
    void off;
    for (const p of t.prims) { const g = s.group({ ghost: true }); s.prims.push({ ...p, g, mat: 0, c: add(p.c, at), A: add(p.A, at), B: add(p.B, at) }); }
    for (let j = 0; j < t.dots.length; j += 9) s.dots.push(t.dots[j] + at[0], t.dots[j + 1] + at[1], t.dots[j + 2] + at[2], 0, 0, 1, -1, 0, 0);
  }
  // MOSS, FERNS AT THE RIMS, STRINGS DOWN THE FLANKS
  for (let j = 0; j < 9000; j++) {
    const f = mix(-14, 27, r()), l = mix(-7.4, 7.4, r()), e = on(f, l);
    if (!e || e.n[2] < 0.35) continue;
    const q = fr.back(e.p), rim = Math.hypot((q[0] + 0.6) / WALK.half[0], q[1] / WALK.half[1]) > 0.93 || q[0] > 12, t = trodden(b, q[0], q[1]), ledge = [[b.near, 1], [b.far, -1]].some(([a, s1]) => a !== null && Math.abs(q[0] - (a as number)) < 3.2 && q[1] * (s1 as number) > 3.4);
    if (b.pool && Math.hypot((q[0] - b.pool[0]) / 1.9, (q[1] - b.pool[1]) / 1.0) < 1.1) continue;
    if (t > 0.3 || (fbm(q[0] * 0.55 + sd, q[1] * 0.9, 12) > 0.6 && !rim)) { if (t > 0.3 && j % 40 === 0) leaf(s, add(e.p, [0, 0, 0.02]), [Math.cos(j), Math.sin(j), 0], 0.2, 0.12, 0.1, dead); continue; }
    tuft(s, e.p, e.n, (rim ? 0.2 : 0.1 + 0.14 * vn(q[0] * 1.3, q[1] * 1.3, 9)) * (0.7 + 0.7 * r()), moss, r, { blades: 5, spread: 0.8 });
    if (rim && !ledge && j % 13 === 0) for (let i1 = 0; i1 < 6; i1++) { const a = i1 * 1.05 + r(); frond(s, e.p, [Math.cos(a), Math.sin(a), 0], 0.45 + 0.4 * r(), 0.6, lf, { rise: 0.7 }); }
    if (rim && !ledge && j % 41 === 0) for (let i1 = 0; i1 < 5; i1++) { const a = i1 * 1.26 + r(); leaf(s, e.p, [Math.cos(a), Math.sin(a), 0.8], 0.6 + 0.3 * r(), 0.3, 0.7, lf, { cut: 0.3 }); }
  }
  for (let j = 0; j < 360; j++) {
    const jaw = j % 4 === 0, a = mix(-1.4, 1.6, r()), f = mix(-13, 13, r());
    if (!jaw && b.near !== null && Math.abs(f - b.near) < 2.6) continue;
    const p = jaw ? hd.to(10.5 + 6.2 * Math.cos(a), 6.9 * Math.sin(a), -1.3) : fr.to(f, 5.9 + 0.2 * r(), -1.4 - 2.0 * r());
    hang(s, p, 0.3 + (jaw ? 1.2 : 2.0) * Math.pow(vn(f * 0.9 + a * 3, 4 + b.seed), 2) * r() * 1.8, moss, { wide: 0.045, blow: 0.14, leaves: 0.08, leafMat: lf });
  }
  return { s, keep: (g) => g === -1 || g < keepTo, look: { key: 0.76, sky: 0.26, ao: 0.5, seam: 0.4,
    gaps: (x, y, z) => mix(0.22, 1, step(0.36, 0.48, fbm(x * 0.17 + sd, y * 0.4 + z * 0.3, 3) + 0.05)),
    mist: (_x, _y, z) => clamp(0.85 * step(-1.9, -6.2, z)), mistRamp: MIST.slice(1, 6) } };
}

/** A TREE, its foot at 0 0 0, lit alone: two broad ones, two tree ferns, two pillars somebody left. */
const made = new Map<string, Scene>();
export function tree(name: string): Scene {
  const had = made.get(name); if (had) return had;
  const s = new Scene(), n = Number(name.slice(-1)), r = rng(name.length * 13 + n * 31), moss = s.stuff(mossStuff), lf = s.stuff(leafStuff), dead = s.stuff(deadStuff), st = s.stuff(stoneStuff);
  const bark = s.stuff({ ramp: RAMPS.hide, paint: (c) => { c.bump = (vn(c.x * 9, c.y * 9, c.z * 1.7) - 0.5) * 0.5; if (fbm(c.x * 2, c.y * 2, c.z) > 0.56) c.ramp = RAMPS.moss; } });
  s.sun = SUNSET;
  if (name.startsWith('fern')) {
    const high = n === 1 ? 2.7 : 1.15, wide = n === 1 ? 1.75 : 1.45, g = s.group({ disp: (x, y, z) => (vn(x * 7, y * 7, z * 9) - 0.5) * 0.06 }), top: V3 = [-0.25 * high * 0.4, 0, high];
    s.line([[0, 0, -0.2], [0.05, 0, high * 0.5], top], [0.2, 0.13, 0.12], { mat: bark, g, blend: 0.05 });
    for (let i = 0; i < 15; i++) { const a = i * 2.4 + r(); frond(s, top, [Math.cos(a), Math.sin(a), 0], wide * (0.85 + 0.3 * r()), 0.5 + 0.25 * r(), lf, { rise: 0.55 + 0.4 * r(), wide: wide * 0.25, light: 0.02 }); }
    for (let i = 0; i < 7; i++) { const a = i * 0.95 + r(); frond(s, add(top, [0, 0, -0.12]), [Math.cos(a), Math.sin(a), 0], wide * 0.6, 1.4, dead, { rise: 0.1, wide: wide * 0.15 }); }
  } else if (name.startsWith('broad')) {
    const high = n === 1 ? 2.6 : 2.1, wide = n === 1 ? 1.75 : 1.5, g = s.group({ disp: (x, y, z) => (vn(x * 5, y * 5, z * 3) - 0.5) * 0.12 }), top: V3 = [0.2, 0, high];
    s.line([[0, 0, -0.2], [-0.12, 0, high * 0.5], top], [0.3, 0.2, 0.16], { mat: bark, g, blend: 0.1 });
    for (let i = 0; i < 4; i++) s.rod([0, 0, 0.25], [0.55 * Math.cos(i * 1.6), 0.55 * Math.sin(i * 1.6), -0.12], 0.16, 0.06, { mat: bark, g, blend: 0.15 });
    for (let i = 0; i < 8; i++) {
      const a = i * 0.9 + r(), R = i === 0 ? 0 : wide * (0.5 + 0.28 * r()), c: V3 = add(top, [Math.cos(a) * R, Math.sin(a) * R * 0.8, (i === 0 ? 0.6 : 0.1 + 0.4 * r()) * wide]), z = wide * (0.38 + 0.18 * r());
      s.rod(top, c, 0.09, 0.04, { mat: bark, g, blend: 0.05 });
      s.ell(c, [z * 0.8, 0, 0], [0, z * 0.8, 0], [0, 0, z * 0.48], { mat: moss, g: s.group(), blend: 0 });
      for (let j = 0; j < 230; j++) { const u = r() * 6.28, v = r() * 1.4 - 0.4, h = Math.sqrt(Math.max(0, 1 - v * v)), d: V3 = [Math.cos(u) * h, Math.sin(u) * h, v]; leaf(s, add(c, [d[0] * z, d[1] * z, d[2] * z * 0.62]), norm(add(d, [0, 0, -0.4])), 0.19 + 0.12 * r(), 0.1, 0.4, lf, { up: norm(add(d, [0, 0, 0.8])), light: (r() - 0.5) * 0.2 - (v < 0 ? 0.08 : 0) }); }
      if (r() < 0.7) hang(s, add(c, [0, 0.2, -z * 0.3]), wide * (0.5 + 0.9 * r()), moss, { wide: 0.035, leaves: 0.12, leafMat: lf });
    }
  } else {
    const high = n === 1 ? 5 : 3, T: V3 = norm([n === 1 ? 0.03 : -0.08, 0, 1]), g = s.group({ disp: (x, y, u) => (fbm(x * 2.8, y * 2.8, u * 2.8) - 0.5) * 0.18 });
    s.box([0, 0, 0.16], [0.6, 0, 0], [0, 0.6, 0], [0, 0, 0.34], 0.05, { mat: st, g, blend: 0.02 });
    for (let j = 0; j < high; j++) s.slab(add(mul(T, 0.78 + j * 0.62), [0.07 * (h3(n, j) - 0.5), 0, 0]), [0.4, 0, 0], [0, 0.4, 0], mul(T, 0.31), 0.07, { mat: st, g, blend: 0.01 });
    if (n === 1) s.box(mul(T, 0.62 + high * 0.62), [0.6, 0, 0.03], [0, 0.6, 0], [0, 0, 0.2], 0.04, { mat: st, g, blend: 0.02 });
    for (let j = 0; j < 7; j++) hang(s, add(mul(T, 0.5 + high * 0.62), [(r() - 0.5) * 1.0, 0.5, 0]), 0.5 + 1.5 * r(), moss, { wide: 0.045, leaves: 0.18, leafMat: lf });
  }
  made.set(name, s);
  return s;
}

/** ONE LEG at `ph` of its stride (0 to 1), its hip at 0 0 0, gone into the mist dot by dot as it goes down. */
export function legView(): View { return { w: 330, h: 380, ox: 165, oy: 70 }; }
export function leg(ph: number): Picture {
  const s = new Scene(), fr = FRONT, k = fr.k; s.sun = SUNSET;
  const hide = s.stuff(hideStuff({ size: 0.95, moss: -0.5, back: fr.back })), moss = s.stuff(mossStuff);
  const g = s.group({ disp: (x, y, z) => { const q = fr.back([x, y, z]); return ((fbm(q[0] * 0.7, q[1] * 0.7, q[2] * 0.5) - 0.5) * 0.8 + 0.1 * Math.sin(q[2] * 3)) * k; } });
  const on = ph < 0.68, sw = on ? mix(2.6, -2.8, ph / 0.68) : mix(-2.8, 2.6, step(0.68, 1, ph)), up = on ? 0 : 2.6 * Math.sin(((ph - 0.68) / 0.32) * Math.PI);
  const foot: V3 = [sw, 0.3, -13.4 + up], knee: V3 = [sw * 0.55 + 1.1 + up * 0.55, 0.6, -6.6 + up * 0.5], R = (a: V3, b: V3, ra: number, rb: number, bl: number): void => { s.rod(fr.p(a), fr.p(b), ra * k, rb * k, { mat: hide, g, blend: bl * k }); };
  R([0, 0, 0], knee, 2.3, 1.5, 1); R(knee, foot, 1.5, 1.2, 0.8); R([foot[0] + 0.5, foot[1], foot[2] + 0.4], [foot[0] + 1, foot[1], foot[2] - 0.2], 1.5, 1.9, 0.9);
  R([knee[0] + 0.6, knee[1] + 0.4, knee[2] + 0.9], [knee[0] + 0.8, knee[1] + 0.4, knee[2] - 0.6], 1.3, 1.0, 0.4);
  const r = rng(5);
  for (let i = 0; i < 24; i++) hang(s, fr.p(add(mul(knee, r() * 0.9), [(r() - 0.5) * 2.4, 1.9, 0])), 0.4 + 1.1 * r(), moss, { wide: 0.045, blow: 0.1 * (on ? 1 : -1) });
  const V = legView(), p = render(s, { view: V, key: 0.6, sky: 0.24, ao: 0.5, seam: 0.4, mist: (_x, _y, z) => clamp(0.12 + 0.8 * step(-1.5, -6.5, z)), mistRamp: MIST.slice(1, 6) });
  for (let y = 0; y < V.h; y++) for (let x = 0; x < V.w; x++) {
    const j = y * V.w + x; if (!p.d[j * 4 + 3]) continue;
    const v = (V.oy - y - 0.5) / 45.255, z = 0.8660254 * v + 0.5 * p.z[j], thin = step(-4.6, -7.9, z + 1.2 * (vn(x * 0.03, y * 0.05, 3) - 0.5));
    if (thin > (([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16)) p.d[j * 4 + 3] = 0;
  }
  return p;
}

// ---- THE FOREST THAT GOES BY ------------------------------------------------------------------------------------------------------------
/** Noise that comes round again after `P` along x. */
const round = (x: number, y: number, P: number, n: number): number => {
  const X = Math.floor(x), Y = Math.floor(y), m = (v: number): number => ((v % P) + P) % P; let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return mix(mix(h3(m(X), Y, n), h3(m(X + 1), Y, n), u), mix(h3(m(X), Y + 1, n), h3(m(X + 1), Y + 1, n), u), v);
};
export const STRIPS = 7, PERIOD = 1024;
/** How far each strip goes with him: across and up the picture (shares of the ground's own way), and how far below the horizon it stands. */
export const DEPTH = Array.from({ length: STRIPS }, (_, i) => { const q = i / (STRIPS - 1); return { go: mix(0.12, 0.86, Math.pow(q, 1.25)), down: 330 * Math.pow(q, 1.35), size: 9 + 40 * q }; });
/** A STRIP of treetops, standing in its own mist; full below. */
export function strip(i: number): Picture {
  const q = i / (STRIPS - 1), size = DEPTH[i].size, w = PERIOD, h = 270, d = new Uint8ClampedArray(w * h * 4), R = MIST, seed = i * 13 + 3;
  const n1 = Math.round(w / size), n2 = Math.round(w / size / 0.62), hump = (x: number, n: number, k: number): number => { const c = (x / w) * n, X = Math.floor(c), u = c - X - 0.5 - 0.34 * (h3(X, seed, k) - 0.5); return Math.sqrt(Math.max(0, 1 - u * u * 3.4)) * (0.35 + 0.85 * h3(X, seed, k + 1)); };
  for (let x = 0; x < w; x++) {
    const roll = size * 1.8 * (round((x / w) * 5, 0, 5, seed) - 0.5), top = 70 + roll - size * (0.8 * Math.max(hump(x, n1, 1), hump(x + size * 0.4, n1, 4), 0.7 * hump(x, n2, 7)) + 0.16 * round((x / w) * w * 0.5, 0, w * 0.5, seed + 2));
    for (let y = Math.max(0, Math.round(top)); y < h; y++) {
      const deep = (y - top) / (size * 1.7 + 12), fine = round(x * 0.5, y * 0.55, w * 0.5, seed + 5), blob = round((x / w) * n1 * 5, (y / size) * 5, n1 * 5, seed + 6), wisp = round((x / w) * 7, y * 0.035, 7, seed + 8) - 0.5;
      const lit = y - top < size * 0.5 && blob > 0.5 ? mix(0.2, 0.1, q) : 0;
      const dark = mix(0.62, 0.09, Math.pow(q, 0.6)), mist = mix(0.86, 0.33, Math.pow(q, 0.7));
      const v = mix(dark + (fine - 0.5) * 0.1 + (blob - 0.5) * 0.13 * (0.4 + q) + lit, mist, clamp(deep + wisp * 1.3)), b = ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
      const c = R[Math.max(0, Math.min(R.length - 1, Math.floor(clamp(v) * (R.length - 0.01) + b * 0.8)))];
      d.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
    }
  }
  return { w, h, d, z: new Float32Array(0), shade: new Uint8Array(0), g: new Int16Array(0) };
}
export { RAMPS, cross, dot };
export type { RGB };
