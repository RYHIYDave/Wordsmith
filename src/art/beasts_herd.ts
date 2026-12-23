// THE HERD: one wide picture of the walking beasts' floor, for the phone's own size. He stands on one back; the next walks alongside; the
// gap between them goes down into mist and treetops; the others go on into the evening. Nothing of the game imports this file.
import { Scene, add, clamp, cross, dot, drop, fbm, frond, h3, hang, hex, leaf, mix, mul, norm, ramp, render, rng, step, tuft, vn } from './beasts_ink';
import type { Look, Picture, RGB, V3 } from './beasts_ink';
import { Frame, beast, deadStuff, eyeStuff, gumStuff, hideStuff, leafStuff, mossStuff, stoneStuff, toothStuff, fleshStuff } from './beasts_body';

export const SUNSET: V3 = norm([-0.78, 0.02, 0.6]);
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
const at = (R: readonly RGB[], v: number, x: number, y: number): RGB => R[Math.max(0, Math.min(R.length - 1, Math.floor(clamp(v) * (R.length - 0.01) + BAY[(y & 3) * 4 + (x & 3)] * 0.8)))];
const AIR = ramp('#fff0b8 #ffdc8e #fcbf6c #f39a58 #dd7550 #b8574f #8b4453 #623a58 #433456 #2c2b4b');
/** The mist, from the depth under him to where the sun is. */
export const MIST = ramp('#0b1828 #10243a #18344a #234857 #365f64 #57796e #869276 #b9aa7c #e4c07e #fbdc98');

const DUSK = ramp('#2f2f4e #473c5a #6b4d62 #a06d60 #d99c66 #fcd58c');
/** THE EVENING BEHIND: sky, the sun low in the haze, ridge after ridge of treetops standing out of the mist. `hor` where the sky ends. */
export function evening(w: number, h: number, hor: number, sunX: number, reach = 560, N = 15): Uint8ClampedArray {
  const d = new Uint8ClampedArray(w * h * 4);
  const put = (x: number, y: number, c: RGB): void => { const j = (y * w + x) * 4; d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = Math.hypot((x - sunX) / 1.7, (y - hor + 26) * 1.25);
    // (long torn bars of cloud, lit from under)
    const cl = fbm(x * 0.0042 + 3, y * 0.034, 2), bar = step(0.5, 0.62, cl) * step(hor - 4, hor - 60, y);
    let v = r / 640 + 0.05 + bar * 0.2 - (cl > 0.47 && cl < 0.51 ? 0.1 : 0);
    if (r < 25) v = 0;
    put(x, y, at(AIR, v, x, y));
  }
  // (ridges of the jungle, the furthest first; each stands out of its own mist)
  for (let i = 0; i < N; i++) {
    const q = i / (N - 1), base = hor + reach * Math.pow(q, 1.6), size = 5 + 40 * q, seed = i * 17.3;
    for (let x = 0; x < w; x++) {
      const c = x / size, hump = (n: number, s: number): number => { const X = Math.floor(c * s), u = c * s - X - 0.5 - 0.3 * (h3(X, i, n) - 0.5); return Math.sqrt(Math.max(0, 1 - u * u * 3.2)) * (0.45 + 0.75 * h3(X, i, n + 1)); };
      const tall = h3(Math.floor(c * 0.37), i, 5) > 0.8 ? 1.0 : 0;
      const roll = size * 2.6 * (vn(x * 0.0032 + i * 3.7, seed) - 0.5) * (i / N);
      const top = base + roll - size * (0.75 * Math.max(hump(1, 1), hump(3, 1.37)) + tall * 0.55 * hump(5, 0.37) + 0.2 * vn(x * 0.4, seed)) - size * 1.1 * (vn(x * 0.005, seed) - 0.5);
      for (let y = Math.max(0, Math.round(top)); y < h; y++) {
        const depth = (y - top) / (size * 1.5 + 14), sunny = clamp(1 - Math.abs(x - sunX) / 900), leafy = vn(x * 0.9 / Math.max(1, size * 0.1), y * 1.1 / Math.max(1, size * 0.1), seed);
        const lit = y - top < size * 0.4 && vn(x / size * 3 - 0.4, y / size * 3, seed) > 0.47 ? 0.18 : 0;
        // (dark at its tops, dissolving down into the light mist before it)
        const dark = mix(0.74, 0.06, Math.pow(q, 0.5)) + 0.2 * sunny * (1 - q) , mist = (mix(0.9, 0.3, Math.pow(q, 0.55)) + 0.14 * sunny * (1 - q)) * mix(1, 0.6 + 0.75 * fbm(x * 0.004 + 9, i * 2.3, 6), Math.min(1, q * 3));
        const wisp = fbm(x * 0.006 + seed, y * 0.03, i) - 0.5;
        put(x, y, at(MIST, mix(dark + (leafy - 0.5) * 0.12 * (0.4 + q) + lit * (0.5 + 0.5 * sunny), mist, clamp(depth + wisp * 1.2)), x, y));
      }
    }
  }
  return d;
}

export const HERD = { w: 1500, h: 860, ox: 750, oy: 470 };
/** Every beast of it: where (screen place of its back's middle), how large, where in its step. */
const NEAR = { a: -7.4, b: 7.0, k: 1.12, yaw: 163 }, NEXT = { x: 930, y: 200, k: 0.52, yaw: 167 };
const FARS = [{ x: 236, y: 236, k: 0.092, s: 0.3 }, { x: 520, y: 212, k: 0.09, s: 0.75 }, { x: 1395, y: 205, k: 0.1, s: 0.1 }, { x: 395, y: 197, k: 0.05, s: 0.5 }, { x: 640, y: 193, k: 0.04, s: 0.9 }];
/** A place on the stage that comes to a dot of the picture, `far` tiles behind the ground's middle. */
const placed = (x: number, y: number, far: number): V3 => { const a = (x - HERD.ox) / 45.255, b = far; return [a, b, (b * 22.627 - (y - HERD.oy)) / 39.192]; };

export function herd(fast = false): Picture {
  const { w, h, ox, oy } = HERD, out = evening(w, h, 188, 345);
  const lay = (p: Picture): void => { for (let j = 0; j < w * h; j++) if (p.d[j * 4 + 3]) for (let i = 0; i < 3; i++) out[j * 4 + i] = p.d[j * 4 + i]; };
  const stuffs = (s: Scene, fr: Frame, size: number, moss: number, hd: () => Frame): { hide: number; gum: number; flesh: number; tooth: number; eye: number } => {
    const E = { ramp: [] as readonly RGB[], paint: undefined as unknown };
    void E;
    return { hide: s.stuff(hideStuff({ size, moss, back: fr.back })), gum: s.stuff({ ...gumStuff(fr), paint: (c) => gumStuff(hd()).paint(c) }), flesh: s.stuff(fleshStuff(fr)), tooth: s.stuff(toothStuff), eye: s.stuff({ ...eyeStuff(fr), paint: (c) => eyeStuff(hd()).paint(c) }) };
  };
  // THE FAR ONES, going on into the evening: shapes in the haze, their sun side lit
  for (const f of [...FARS].reverse()) {
    const s = new Scene(); s.sun = SUNSET;
    const fr = Frame.at(placed(f.x, f.y, 0), 172, f.k);
    let up = fr;
    const q = beast(s, fr, { step: f.s }, stuffs(s, fr, 2.2, 0.0, () => up)); up = q.up;
    const m = s.stuff(mossStuff), r = rng(f.x);
    for (let i = 0; i < 14; i++) { const e = drop(s, ...(fr.to(-12 + 22 * r(), -3 + 6 * r(), 0).slice(0, 2) as [number, number]), 20, -30, (p) => p.g === q.body); if (e) for (let j = 0; j < 160; j++) { const a = r() * 6.28, z = r(), t = f.k * (1.5 + 1.6 * h3(i, 3)); s.dot(add(e.p, [Math.cos(a) * t * 0.7 * Math.sqrt(1 - z * z), 0.05, t * (0.5 + z)]), norm([Math.cos(a), 0.4, z]), m, (r() - 0.5) * 0.3); } }
    const air = clamp(0.9 - 1.2 * f.k);
    lay(render(s, { view: HERD, key: 0.72, sky: 0.1, ao: 0.6 * f.k, mist: (_x, _y, z) => clamp(air + (1 - air) * step(-5 * f.k, -17 * f.k, z - fr.o[2])), mistRamp: DUSK }));
  }
  // THE NEXT ONE, whole: head, back, six legs going down
  {
    const s = new Scene(); s.sun = SUNSET;
    const fr = Frame.at(placed(NEXT.x, NEXT.y, 0), NEXT.yaw, NEXT.k);
    let up = fr;
    const q = beast(s, fr, { step: 0.12, lid: 0.3 }, stuffs(s, fr, 1.0, -0.26, () => up)); up = q.up;
    if (!fast) grow(s, fr, q, 0.56, 11, 'next');
    lay(render(s, { view: HERD, key: 0.74, sky: 0.25, ao: 0.5, seam: 0.4, mist: (x, y, z) => clamp(0.1 + 0.95 * step(-3.6, -9.6, z - fr.o[2] + 1.6 * (fbm(x * 0.35, z * 0.8, 3) - 0.5))), mistRamp: MIST.slice(2, 8) }));
  }
  // HIS OWN: the ground under him
  {
    const s = new Scene(); s.sun = SUNSET;
    // (its back is brought to where he stands: the ground's own level at his feet)
    const t0 = new Scene(), f0 = Frame.at([NEAR.a, NEAR.b, 0], NEAR.yaw, NEAR.k), m0 = t0.stuff(mossStuff), g0 = beast(t0, f0, { step: 0.55 }, { hide: m0, gum: m0, flesh: m0, tooth: m0, eye: m0 }).body;
    const fr = Frame.at([NEAR.a, NEAR.b, -(drop(t0, 0, 0, 9, -9, (p) => p.g === g0)?.p[2] ?? 0)], NEAR.yaw, NEAR.k);
    let up = fr;
    const q = beast(s, fr, { step: 0.55 }, stuffs(s, fr, 1.35, -0.24, () => up)); up = q.up;
    if (!fast) grow(s, fr, q, 1, 4, 'near');
    lay(render(s, { view: HERD, key: 0.7, sky: 0.25, ao: 0.6, seam: 0.4, gaps: (x, y, z) => mix(0.16, 1, step(0.4, 0.5, fbm(dot([x, y, z], [0.2, 0.95, 0.2]) * 0.4 + 5, z * 0.5 + x * 0.12, 3) + 0.22 * clamp(1.3 - Math.hypot(x, y) / 4))), mist: (_x, _y, z) => clamp(step(-4.5, -11, z)), mistRamp: MIST.slice(0, 5) }));
  }
  // (birds, white, going home along the gap: they say how far down it is)
  const r = rng(31);
  for (let i = 0; i < 17; i++) {
    const u = r(), x = Math.round(640 + 640 * u + 60 * (r() - 0.5)), y = Math.round(440 - 60 * u + 150 * (r() - 0.4) * u + 20 * r()), big = r() > 0.5 ? 4 : 3, up = r() > 0.45 ? -1 : 0.6;
    for (let k = -big; k <= big; k++) { const Y = Math.round(y + (Math.abs(k) / big) * up * 3 - (Math.abs(k) === 1 ? 1 : 0)), j = (Y * w + x + k) * 4, c = k < 0 ? [255, 236, 190] : [214, 206, 190]; if (j > 0 && out[j + 2] < 150) for (let q = 0; q < 3; q++) out[j + q] = c[q]; }
  }
  return { w, h, d: out, z: new Float32Array(0), shade: new Uint8Array(0), g: new Int16Array(0) };
}

/** What stands and grows on a back: trees, ferns, moss; a broken stair and three pillars that somebody built; pools. */
export function grow(s: Scene, fr: Frame, q: ReturnType<typeof beast>, k: number, seed: number, which: 'near' | 'next', upto = 27): void {
  const r = rng(seed), moss = s.stuff(mossStuff), lf = s.stuff(leafStuff), st = s.stuff(stoneStuff), bark = s.stuff(hideStuff({ size: 0.4, moss: -0.25 })), dead = s.stuff(deadStuff);
  const solid = (p: { g: number }): boolean => p.g === q.body || p.g === q.parts.up || p.g === q.parts.low;
  const on = (f: number, l: number): ReturnType<typeof drop> => { const p = fr.to(f, l, 0); return drop(s, p[0], p[1], fr.o[2] + 4 * k + 2, fr.o[2] - 9 * fr.k, solid); };
  const tree = (f: number, l: number, high: number, wide: number, kind: number): void => {
    const e = on(f, l); if (!e) return;
    const g = s.group(), lean: V3 = [(r() - 0.6) * 0.5, (r() - 0.5) * 0.3, 1], top = add(e.p, lean, high), mid = add(add(e.p, lean, high * 0.5), [0.15 * high * (r() - 0.5), 0, 0]);
    s.line([add(e.p, [0, 0, -0.3]), mid, top], [0.11 * wide + 0.05, 0.075 * wide + 0.04, 0.05 * wide + 0.03], { mat: bark, g, blend: 0.05 });
    if (kind === 0) {
      // (a tree fern: a crown of arching fronds, dead ones hanging under it)
      for (let i = 0; i < 13; i++) { const a = i * 2.4 + r(); frond(s, top, [Math.cos(a), Math.sin(a), 0], wide * (0.85 + 0.3 * r()), 0.55 + 0.2 * r(), lf, { rise: 0.55 + 0.35 * r(), wide: wide * 0.26, light: 0.02 }); }
      for (let i = 0; i < 6; i++) { const a = i * 1.1 + r(); frond(s, add(top, [0, 0, -0.1]), [Math.cos(a), Math.sin(a), 0], wide * 0.6, 1.3, dead, { rise: 0.1, wide: wide * 0.16 }); }
    } else {
      // (a broad tree: heads of leaves on forked limbs)
      const heads = 6 + Math.floor(r() * 4);
      for (let i = 0; i < heads; i++) {
        const a = (i / heads) * 6.28 + r(), R = i === 0 ? 0 : wide * (0.45 + 0.3 * r()), c = add(top, [Math.cos(a) * R, Math.sin(a) * R, (i === 0 ? 0.55 : 0.1 + 0.35 * r()) * wide]), z = wide * (0.42 + 0.16 * r());
        s.rod(top, c, 0.05 * wide, 0.03, { mat: bark, g, blend: 0.05 });
        s.ell(c, [z * 0.82, 0, 0], [0, z * 0.82, 0], [0, 0, z * 0.5], { mat: moss, g: s.group(), blend: 0 });
        const n = Math.round(150 * z * z / 0.16 * 0.5) + 60;
        for (let j = 0; j < n; j++) { const u = r() * 6.28, v = r() * 1.35 - 0.35, h = Math.sqrt(Math.max(0, 1 - v * v)), d: V3 = [Math.cos(u) * h, Math.sin(u) * h, v]; leaf(s, add(c, [d[0] * z, d[1] * z, d[2] * z * 0.62]), norm(add(d, [0, 0, -0.35])), 0.17 + 0.1 * r(), 0.1, 0.4, lf, { up: norm(add(d, [0, 0, 0.8])), light: (r() - 0.5) * 0.16 }); }
        if (r() < 0.6) hang(s, add(c, [0, 0.2, -z * 0.3]), wide * (0.5 + r()), moss, { wide: 0.03, leaves: 0.1, leafMat: lf });
      }
    }
  };
  // THE RUIN: a stair that goes up to nothing, three pillars, a lintel fallen between them
  const ruin = (f: number, l: number, z: number): void => {
    const e = on(f, l); if (!e) return;
    const g = s.group({ disp: (x, y, u) => (fbm(x * 2.4, y * 2.4, u * 2.4) - 0.5) * 0.16 * z }), B = Frame.at(add(e.p, [0, 0, -0.35 * z]), 160 + 38, z);
    for (let i = 0; i < 7; i++) if (i !== 5) s.box(B.to(1.4 - i * 0.62, 0.1 * h3(i, 2), 0.2 + i * 0.22), B.way(0.36, 0, 0), B.way(0, 1.5 - 0.1 * h3(i, 3) - (i > 3 ? 0.35 : 0), 0), B.way(0, 0, 0.24 + i * 0.22), 0.06 * z, { mat: st, g, blend: 0.02 });
    ([[-3.6, -2.2, 4.4], [-4.2, 0.3, 3.0], [-4.6, 2.8, 5.0]] as V3[]).forEach(([a, b, high], i) => {
      const c = on(f + a * z / fr.k, l + b * z / fr.k); if (!c) return;
      const o = add(c.p, [0, 0, -0.3 * z]), T: V3 = norm([0.05 * (i - 1), 0.02, 1]), pg = s.group({ disp: (x, y, u) => (fbm(x * 2.8, y * 2.8, u * 2.8) - 0.5) * 0.2 * z });
      s.box(add(o, T, 0.3 * z), [0.72 * z, 0, 0], [0, 0.72 * z, 0], [0, 0, 0.42 * z], 0.06 * z, { mat: st, g: pg, blend: 0.02 });
      // (drums, one a little off another)
      const n = Math.round(high / 0.85);
      for (let j = 0; j < n; j++) s.slab(add(add(o, T, (1.1 + j * 0.85) * z), [0.07 * (h3(i, j) - 0.5) * z, 0, 0]), [0.5 * z, 0, 0], [0, 0.5 * z, 0], mul(T, 0.42 * z), 0.08 * z, { mat: st, g: pg, blend: 0.01 });
      if (i !== 1) s.box(add(o, T, (0.95 + n * 0.85) * z), [0.74 * z, 0, 0.05], [0, 0.74 * z, 0], [0, 0, 0.24 * z], 0.05 * z, { mat: st, g: pg, blend: 0.02 });
      for (let j = 0; j < 5; j++) hang(s, add(add(o, T, (0.7 + n * 0.85) * z), [(r() - 0.5) * 1.2 * z, 0.62 * z, 0]), (0.6 + 1.8 * r()) * z, moss, { wide: 0.05, leaves: 0.16, leafMat: lf });
    });
    s.box(B.to(-3.0, 0.9, 0.55), norm(B.way(0.5, 1, 0.12)).map((v) => v * 1.9 * z) as unknown as V3, norm(B.way(1, -0.5, 0)).map((v) => v * 0.36 * z) as unknown as V3, [0, 0, 0.36 * z], 0.06 * z, { mat: st, g, blend: 0.02 });
  };
  if (which === 'next') {
    ruin(2.6, -0.2, 0.6);
    for (const [f, l, hi, w, kd] of [[9.2, -1.2, 1.5, 1.5, 1], [6.2, 1.2, 1.3, 1.1, 0], [-7.4, -2.6, 1.3, 1.4, 1], [6.6, -3.2, 1.2, 1.2, 1], [-3.6, 2.2, 1.0, 1.0, 0], [-9.0, -1.0, 1.9, 1.8, 1], [-11.0, 1.4, 1.2, 1.2, 0], [-6.6, 2.8, 0.9, 0.9, 0], [-12.6, -0.6, 1.3, 1.2, 1], [13.0, 0.3, 0.8, 0.8, 0]]) tree(f, l, hi, w, kd);
  } else {
    // (round him it is open; the trees stand at the back's rims, low ones before, tall ones where they hide nothing)
    for (const [f, l, hi, w, kd] of [[11.0, -3.6, 2.6, 2.4, 1], [12.0, -1.0, 2.4, 2.2, 0], [7.4, -5.0, 1.2, 1.5, 0], [14.0, 1.4, 1.5, 1.7, 0], [-9.8, 2.6, 1.2, 1.8, 0], [-12.4, 0.6, 1.0, 1.4, 0], [10.6, 2.8, 1.2, 1.6, 0], [-7.0, 4.6, 0.8, 1.5, 0]]) tree(f, l, hi, w, kd);
    const e = on(4.6, -2.6);
    if (e) { const g = s.group({ disp: (x, y, u) => (fbm(x * 2.4, y * 2.4, u * 2.4) - 0.5) * 0.2 }); for (let j = 0; j < 3; j++) s.slab(add(e.p, [0.05 * j, 0, 0.35 + 0.62 * j]), [0.52, 0, 0], [0, 0.52, 0], [0, 0, 0.31], 0.07, { mat: st, g, blend: 0.01 }); s.slab(add(e.p, [1.7, 0.9, 0.3]), [0, 0.1, 0.52], [0.2, 0.5, 0], [0.62, -0.2, 0], 0.07, { mat: st, g, blend: 0.01 }); }
    // (a road of worn slabs that somebody laid along its back)
    for (let i = 0; i < 26; i++) { const f = 9 - i * 0.78 + 0.3 * r(), l = -0.6 + 0.9 * Math.sin(i * 0.45) + (r() - 0.5) * 1.3; const c = on(f, l); if (c && r() < 0.8) { const g = s.group({ disp: (x, y, u) => (fbm(x * 3, y * 3, u * 3) - 0.5) * 0.12 }), X = norm(cross([0.3 * (r() - 0.5), 1, 0], c.n)), Y = cross(c.n, X); s.box(add(c.p, c.n, -0.05), mul(X, 0.34 + 0.22 * r()), mul(Y, 0.42 + 0.2 * r()), mul(c.n, 0.13), 0.05, { mat: st, g, blend: 0.01 }); } }
  }
  // MOSS, FERNS, STRINGS
  const n = which === 'near' ? 9000 : 4200, z = which === 'near' ? 1 : 0.6;
  for (let i = 0; i < n; i++) {
    const f = mix(-15, which === 'near' ? 14 : upto, r()), l = mix(-6.4, 6.4, r()), e = on(f, l);
    if (!e || e.n[2] < 0.3) continue;
    const w = fr.back(e.p), eye = w[0] > 17;
    if (which === 'near') { const v = fbm(w[0] * 0.5, w[1] * 0.5, 3); if (v < 0.34) continue; }
    tuft(s, e.p, e.n, (0.14 + 0.16 * r() * (which === 'near' && Math.hypot(e.p[0], e.p[1]) < 3.5 ? 0.3 : 1)) * z, moss, r, { blades: 5, spread: 0.8 });
    const rim = Math.abs(w[1]) > 4 || which === 'next';
    if (i % 31 === 0 && rim && !eye) for (let j = 0; j < 6; j++) { const a = j * 1.05 + r(); frond(s, e.p, [Math.cos(a), Math.sin(a), 0], (0.6 + 0.6 * r()) * z, 0.6, lf, { rise: 0.75 }); }
    if (i % 67 === 0 && rim && !eye) for (let j = 0; j < 6; j++) { const a = j * 1.05 + r(); leaf(s, e.p, [Math.cos(a), Math.sin(a), 0.9], (0.8 + 0.5 * r()) * z, 0.4 * z, 0.7, lf, { cut: 0.3 }); }
    if (which === 'near' && i % 43 === 7) leaf(s, add(e.p, [0, 0, 0.03]), [Math.cos(i), Math.sin(i), 0], 0.24, 0.14, 0.1, dead);
  }
  // (what hangs down its sides, and from its jaw: its beard)
  for (let i = 0; i < 420; i++) {
    const jaw = which === 'next' && upto > 20 && i % 3 === 0, a = mix(-1.5, 1.7, r());
    if (jaw) { const p = q.hd.to(10.5 + 6.2 * Math.cos(a), 6.9 * Math.sin(a), -1.3); hang(s, p, (0.4 + 1.7 * vn(a * 4, 2) * r()) * 1.1, moss, { wide: 0.05, blow: 0.25 }); continue; }
    const f = mix(-13, 13, r()), p = fr.to(f, 6.15 - 0.4 * r(), -2.6 - 1.8 * r());
    hang(s, p, (0.5 + 2.6 * Math.pow(vn(f * 0.9, 4), 2) * r() * 2) * z, moss, { wide: 0.05, blow: 0.15, leaves: 0.08, leafMat: lf });
  }
}
/** ONE OF THE FAR ONES at `ph` of its stride, for the herd that walks beside them (its body still, its legs going). */
export function farOne(ph: number, v: { w: number; h: number; ox: number; oy: number }): Picture {
  const s = new Scene(), k = 0.115; s.sun = SUNSET;
  const fr = Frame.at([0, 0, 0], 172, k), hide = s.stuff(hideStuff({ size: 2.2, moss: 0, back: fr.back })), q = beast(s, fr, { step: ph }, { hide, gum: hide, flesh: hide, tooth: hide, eye: hide }), m = s.stuff(mossStuff), r = rng(77);
  for (let i = 0; i < 14; i++) { const e = drop(s, ...(fr.to(-12 + 22 * r(), -3 + 6 * r(), 0).slice(0, 2) as [number, number]), 20, -30, (p) => p.g === q.body); if (e) for (let j = 0; j < 160; j++) { const a = r() * 6.28, z = r(), t = k * (1.5 + 1.6 * h3(i, 3)); s.dot(add(e.p, [Math.cos(a) * t * 0.7 * Math.sqrt(1 - z * z), 0.05, t * (0.5 + z)]), norm([Math.cos(a), 0.4, z]), m, (r() - 0.5) * 0.3); } }
  const p = render(s, { view: v, key: 0.72, sky: 0.1, ao: 0.07, mist: (_x, _y, z) => clamp(0.7 + 0.25 * step(-6 * k, -22 * k, z)), mistRamp: DUSK });
  for (let y = 0; y < v.h; y++) for (let x = 0; x < v.w; x++) { const j = (y * v.w + x) * 4; if (p.d[j + 3] && step(100, 130, y) > BAY[(y & 3) * 4 + (x & 3)] + 0.5) p.d[j + 3] = 0; }
  return p;
}
export type { Look };
