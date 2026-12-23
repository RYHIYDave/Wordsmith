// THE WALKING BEASTS: how one is built. Broad as a village, six legs, a back like a hill, a long low skull with a chin like a doorstep and
// moss for a beard; hide of bark and slate. Nothing of the game imports this file (tools/godot_louse.ts bakes from it).
// A head's own measures: f forward out of its mouth, l to its left, u up; a tile each at the size of the mouth's fight; 0 0 0 on the chin's
// own floor, under the jaw's hinge. The lower jaw is the floor he stands on: it is the UPPER head that lifts as the mouth opens.
import { Scene, add, clamp, cross, dot, fbm, h3, hang, leaf, mix, mix3, mul, norm, plates, cell, ramp, rng, step, sub, tuft, vn, frond, drop } from './beasts_ink';
import type { Ctx, Opt, Prim, V3 } from './beasts_ink';

export const D = Math.PI / 180;
/** Where a thing stands, which way it looks, how large it is. */
export class Frame {
  constructor(readonly o: V3, readonly F: V3, readonly L: V3, readonly U: V3, readonly k = 1) {}
  static at(o: V3, yaw: number, k = 1): Frame { const c = Math.cos(yaw * D), s = Math.sin(yaw * D); return new Frame(o, [c, s, 0], [s, -c, 0], [0, 0, 1], k); }
  to = (f: number, l: number, u: number): V3 => add(add(add(this.o, this.F, f * this.k), this.L, l * this.k), this.U, u * this.k);
  p = (q: V3): V3 => this.to(q[0], q[1], q[2]);
  way = (f: number, l: number, u: number): V3 => add(add(mul(this.F, f * this.k), this.L, l * this.k), this.U, u * this.k);
  back = (p: V3): V3 => { const v = sub(p, this.o); return [dot(v, this.F) / this.k, dot(v, this.L) / this.k, dot(v, this.U) / this.k]; };
  /** Tipped up at its front by `a` degrees about a place of it. */
  tip(f: number, u: number, a: number): Frame {
    const c = Math.cos(a * D), s = Math.sin(a * D), h = this.to(f, 0, u), F = add(mul(this.F, c), this.U, s), U = add(mul(this.U, c), this.F, -s);
    return new Frame(add(add(h, F, -f * this.k), U, -u * this.k), F, this.L, U, this.k);
  }
}

export const RAMPS = {
  hide: ramp('#0a0c1c #12162b #1b2238 #283147 #3a4354 #525860 #716f69 #958a76 #bba888 #dfc99b #f6e6bb'),
  moss: ramp('#07121d #0a2026 #0f302c #18452f #295c32 #3f7038 #60873c #8a9f42 #b9b650 #e6d47c'),
  leaf: ramp('#06111f #081e2e #0b2f38 #11433d #1d5840 #356f3f #5b8740 #8fa24a #cdbf62 #f7e6a0'),
  dead: ramp('#120f1e #211a2a #382a32 #553f38 #775a40 #9b7a4c #c0a064 #e2cc91'),
  flesh: ramp('#12050f #230816 #3b0d1f #591628 #7a2331 #9b373b #bb5349 #d5775f #e9a081 #f8cfb0'),
  gum: ramp('#10060f #210b1a #381326 #551e33 #75303f #96484c #b6675d #d38f78 #edc0a2'),
  tooth: ramp('#15121f #2a2430 #463b3e #67573f #8b774d #ae9a67 #cfbf8b #ece1b7 #fdf8e0'),
  stone: ramp('#0e1020 #1a1f32 #2b3246 #434b5c #626a72 #868985 #ada892 #d3c7a2 #f3e5b9'),
  eye: ramp('#07060d #1c0f12 #3d2114 #6b3d18 #9c6422 #c9933a #ecc56c #fff0bd'),
  water: ramp('#0b1730 #14284a #24436a #40678a #6c92a5 #a3bcb9 #dfdfc6 #fff6d6'),
};

/** Hide: slabs of slate over bark, dark in its cracks, moss where rain lies on it. `size` how large its slabs are, `wet` how mossy. */
export function hideStuff(o: { size: number; moss: number; back?: (p: V3) => V3 }): { ramp: typeof RAMPS.hide; paint: (c: Ctx) => void } {
  const S = o.size;
  return {
    ramp: RAMPS.hide,
    paint: (c) => {
      const q = o.back ? o.back([c.x, c.y, c.z]) : ([c.x, c.y, c.z] as V3), w = fbm(q[0] / S, q[1] / S, q[2] / S);
      const m = fbm(q[0] * 0.55 / S + 40, q[1] * 0.55 / S, q[2] * 0.4 / S), up = c.nz;
      const grow = (up - 0.42) * 1.25 + (m - 0.5) * 2.1 + o.moss;
      if (grow > 0) {
        c.ramp = RAMPS.moss;
        const t = vn(q[0] * 9 / S, q[1] * 9 / S, q[2] * 9 / S), t2 = vn(q[0] * 26 / S, q[1] * 26 / S, q[2] * 26 / S);
        c.bump = (t - 0.5) * 0.2 + (t2 - 0.5) * 0.16 - (grow < 0.07 ? 0.12 : 0);
        return;
      }
      plates((q[0] + w * 0.7 * S) / S, (q[1] + w * S * 0.5) / S, (q[2] * 1.9) / S);
      const bark = vn(q[0] * 2.4 / S, q[1] * 2.4 / S, q[2] * 11 / S), fine = vn(q[0] * 14 / S, q[1] * 14 / S, q[2] * 22 / S);
      c.bump = (cell.id - 0.5) * 0.12 + (bark - 0.5) * 0.2 + (fine - 0.5) * 0.1;
      if (cell.d < 0.07) c.bump -= 0.2; else if (cell.d < 0.14) c.bump += 0.07;
      c.wet = 0.18;
      // (lichen, pale, in patches)
      if (vn(q[0] * 3 / S + 9, q[1] * 3 / S, q[2] * 3 / S) > 0.76 && fine > 0.42) c.bump += 0.13;
    },
  };
}
export const mossStuff = { ramp: RAMPS.moss };
/** A leaf: wet, the sky in it where it lies level, yellow where the light comes through. */
export const leafStuff = { ramp: RAMPS.leaf, paint: (c: Ctx): void => { c.wet = 0.5; } };
export const deadStuff = { ramp: RAMPS.dead };
export const stoneStuff = {
  ramp: RAMPS.stone,
  paint: (c: Ctx): void => {
    const m = fbm(c.x * 1.7 + 4, c.y * 1.7, c.z * 1.3);
    if (c.nz * 0.5 + (m - 0.5) * 2.2 > 0.42) { c.ramp = RAMPS.moss; c.bump = (vn(c.x * 11, c.y * 11, c.z * 11) - 0.5) * 0.3; return; }
    c.bump = (vn(c.x * 5, c.y * 5, c.z * 7) - 0.5) * 0.22 + (vn(c.x * 17, c.y * 17, c.z * 17) - 0.5) * 0.12;
  },
};

// ---- THE HEAD -------------------------------------------------------------------------------------------------------------------------
export interface HeadParts { low: number; gum: number; teeth: number; up: number; roof: number; fangs: number; eye: number; lid: number; throat: number; corner: number }
/** The row of teeth: where one stands at `t` (-1 its right end to 1 its left), in the head's measures. */
export const ROW = (t: number): [number, number] => [9.7 * Math.sqrt(1 - 0.62 * t * t * Math.abs(t)) , 5.5 * t];
/** The gap in the middle of the lower row, worn by her: half as wide as this. */
export const GAP = 1.75;
export const HINGE: [number, number] = [-0.6, 1.0];
export const CHIN = { f0: 11.0, f1: 16.6, l: 7.2 };

/**
 * A HEAD, its mouth open by `open` degrees (0 shut, 27 wide). `lid`: how far its eye is shut (0 to 1). The upper head's own measures move
 * with it (`up` of what is given back).
 */
export function head(s: Scene, fr: Frame, open: number, lid: number, m: { hide: number; gum: number; flesh: number; tooth: number; eye: number }, deep = true): { parts: HeadParts; up: Frame } {
  const up = fr.tip(HINGE[0], HINGE[1], open), k = fr.k;
  const E = (F: Frame, f: number, l: number, u: number, x: number, y: number, z: number, o: Opt, yaw = 0, tip = 0): Prim => {
    const c = Math.cos(yaw * D), q = Math.sin(yaw * D), ct = Math.cos(tip * D), st = Math.sin(tip * D);
    return s.ell(F.to(f, l, u), F.way(x * c * ct, x * q * ct, x * st), F.way(-y * q, y * c, 0), F.way(-z * st * c, -z * st * q, z * ct), { ...o, blend: (o.blend ?? 0.3) * k });
  };
  const R = (F: Frame, a: V3, b: V3, ra: number, rb: number, o: Opt): Prim => s.rod(F.p(a), F.p(b), ra * k, rb * k, { ...o, blend: (o.blend ?? 0.3) * k });
  const rough = (amp: number, size: number) => (x: number, y: number, z: number): number => (fbm(x / (size * k), y / (size * k), z / (size * k)) - 0.5) * amp * k;

  // THE LOWER JAW: a broad shovel, its floor level where he stands, its front edge thick and round
  const low = s.group({ disp: (x, y, z) => { const q = fr.back([x, y, z]); return (fbm(q[0] * 0.9, q[1] * 0.9, q[2] * 0.9) - 0.5) * (q[2] > -0.35 ? 0.16 : 0.75) * k; } });
  const H = { mat: m.hide, g: low };
  s.slab(fr.to(6.2, 0, -1.7), fr.way(10.6, 0, 0), fr.way(0, 7.6, 0), fr.way(0, 0, 1.7), 1.15 * k, { ...H });
  s.slab(fr.to(12.6, 0, -1.9), fr.way(4.5, 0, 0), fr.way(0, 6.3, 0), fr.way(0, 0, 1.85), 1.2 * k, { ...H, blend: 1.2 * k });
  E(fr, 11.5, 0, -3.4, 4.6, 5.4, 1.7, { ...H, blend: 1.6 });
  E(fr, 4, 0, -3.6, 8, 6.4, 2.4, { ...H, blend: 1.6 });
  // (knuckles of the chin's edge)
  for (let i = -4; i <= 4; i++) { const a = i * 0.29; E(fr, 12.2 + 4.5 * Math.cos(a), 6.9 * Math.sin(a), -1.0 - 0.2 * h3(i, 3), 0.95, 1.15, 0.62, { ...H, blend: 0.7 }, a / D); }
  // (the mouth's own floor, lower than the lip)
  if (deep) s.ell(fr.to(4.0, 0, 0.55), fr.way(5.9, 0, 0), fr.way(0, 5.35, 0), fr.way(0, 0, 1.75), { mat: m.flesh, g: low, carve: true, blend: 0.5 * k, tag: 2 });

  // GUMS along the row, the lower lip before it
  const gum = s.group({ disp: rough(0.12, 0.5) }), n = 26;
  for (let i = 0; i < n; i++) {
    const t0 = -1 + (2 * i) / n, t1 = -1 + (2 * (i + 1)) / n, a = ROW(t0), b = ROW(t1), mid = Math.abs((t0 + t1) / 2) * 5.5 < GAP * 0.8 ? 0.45 : 1;
    R(fr, [a[0], a[1], -0.22], [b[0], b[1], -0.22], 0.62 * mix(0.8, 1, mid), 0.62 * mix(0.8, 1, mid), { mat: m.gum, g: gum, blend: 0.3 });
    R(fr, [a[0] + 1.0, a[1] * 1.12, -0.32], [b[0] + 1.0, b[1] * 1.12, -0.32], 0.52, 0.52, { mat: m.gum, g: gum, blend: 0.35, tag: 3 });
  }
  // THE LOWER TEETH: worn stumps, no two alike, a gap in the middle where she goes out and in
  const teeth = s.group({ disp: rough(0.14, 0.35) });
  const stump = (F: Frame, g: number, t: number, high: number, wide: number, thick: number, dir: number, base: number, seed: number): void => {
    const [f, l] = ROW(t), e = ROW(t + 0.02), al = norm(F.way(e[0] - f, e[1] - l, 0)), out = norm(cross(al, F.U)), lean = (h3(seed, 5) - 0.5) * 0.35;
    const U = norm(add(add(F.U, al, lean), out, (h3(seed, 8) - 0.5) * 0.3)), c = add(F.to(f, l, base), U, (dir * high * k) / 2);
    s.box(c, mul(al, (wide * k) / 2), mul(cross(U, al), (thick * k) / 2), mul(U, (high * k) / 2), 0.2 * k, { mat: m.tooth, g, blend: 0.05 * k });
    // (its worn top: one corner lower)
    s.ell(add(add(c, U, (dir * high * k) / 2 + dir * 0.14 * k), al, wide * k * (h3(seed, 2) - 0.5) * 0.9), mul(al, wide * k * 0.42), mul(cross(U, al), thick * k * 0.8), mul(U, 0.26 * k), { mat: m.tooth, g, carve: true, blend: 0.12 * k });
  };
  for (let i = -6; i <= 6; i++) {
    const t = i / 6.4, l = 5.5 * t;
    if (Math.abs(l) < GAP) continue;
    stump(fr, teeth, t, 1.05 + 0.75 * h3(i, 11) + (Math.abs(i) === 6 ? -0.4 : 0), 0.74 + 0.12 * h3(i, 12), 0.72, 1, -0.05, i + 20);
  }
  // (what is left of the two she broke)
  for (const l of [-1.0, 0.85]) { const t = l / 5.5; stump(fr, teeth, t, 0.28, 0.6, 0.6, 1, -0.05, l * 10 + 50); }

  // THE UPPER HEAD: long and low, a shelf of bone over each eye, the snout broad
  const ug = s.group({ disp: (x, y, z) => { const q = up.back([x, y, z]); return ((fbm(q[0] * 0.8 + 9, q[1] * 0.8, q[2] * 0.8) - 0.5) * 0.6 + 0.1 * Math.sin(q[0] * 3.1 + 2.5 * vn(q[0], q[1], 3)) * step(5, 9, q[0]) * step(2.6, 1.2, q[2])) * k; } });
  const G = { mat: m.hide, g: ug };
  E(up, -1.6, 0, 3.7, 6.4, 6.0, 3.0, { ...G });
  E(up, 3.4, 0, 3.5, 6.4, 5.7, 2.3, { ...G, blend: 1.8 }, 0, -4);
  E(up, 7.9, 0, 2.75, 3.6, 6.1, 1.85, { ...G, blend: 1.8 }, 0, -3);
  for (const e of [-1, 1]) {
    // (the shelf over the eye; the cheek; the ridge from the brow to the nose; the nostril's own swelling)
    R(up, [-0.6, e * 4.9, 5.7], [3.4, e * 5.35, 5.3], 0.95, 1.05, { ...G, blend: 0.9 });
    R(up, [3.4, e * 5.35, 5.3], [5.7, e * 4.4, 4.35], 1.05, 0.55, { ...G, blend: 0.8 });
    E(up, 0.8, e * 5.3, 2.4, 3.1, 1.6, 1.5, { ...G, blend: 1.1 }, e * 6);
    R(up, [4.6, e * 2.4, 5.0], [8.6, e * 2.0, 4.5], 0.75, 0.6, { ...G, blend: 1.0 });
    E(up, 9.6, e * 2.5, 4.05, 1.55, 1.45, 1.0, { ...G, blend: 0.8 }, e * 18);
    E(up, 5.0, e * 5.45, 2.2, 1.3, 0.75, 1.5, { ...G, blend: 0.8 });
    // (knobs of old bone along its crown)
    for (let i = 0; i < 4; i++) E(up, 1.8 - i * 1.7, e * (1.5 + 0.35 * i), 6.05 + 0.15 * i, 0.75, 0.6, 0.62, { ...G, blend: 0.5 });
  }
  // (THE UPPER LIP: a heavy roll of hide over the teeth, folded)
  for (let i = 0; i < n; i++) {
    const t0 = -1 + (2 * i) / n, t1 = -1 + (2 * (i + 1)) / n, a = ROW(t0), b = ROW(t1), w = 0.74 + 0.12 * Math.sin(i * 2.3), c = 1.45 - 0.3 * Math.abs(t0);
    R(up, [a[0] + 0.75, a[1] * 1.1, c], [b[0] + 0.75, b[1] * 1.1, 1.45 - 0.3 * Math.abs(t1)], w, w, { ...G, blend: 0.7, tag: 4 });
  }
  // (hollows: the mouth's roof, the nostrils, the eyes' pits)
  if (deep) s.ell(up.to(4.2, 0, 0.55), up.way(6.0, 0, 0), up.way(0, 5.0, 0), up.way(0, 0, 2.1), { mat: m.flesh, g: ug, carve: true, blend: 0.4 * k, tag: 5 });
  for (const e of [-1, 1]) {
    s.ell(up.to(10.75, e * 2.75, 4.05), up.way(0.95, e * 0.45, 0.1), up.way(-0.3 * e, 0.62, 0), up.way(0, 0, 0.42), { mat: m.flesh, g: ug, carve: true, blend: 0.3 * k, tag: 6 });
    s.ell(up.to(3.5, e * 6.35, 4.0), up.way(1.75, 0, 0), up.way(0, 1.1, 0), up.way(0, 0, 1.05), { mat: m.hide, g: ug, carve: true, blend: 0.35 * k, tag: 7 });
  }
  // ITS EYE, old and quiet, deep under the shelf; its lids
  const eye = s.group(), lidg = s.group({ disp: rough(0.08, 0.4) });
  for (const e of [-1, 1]) {
    E(up, 3.5, e * 5.55, 4.0, 1.15, 1.05, 0.98, { mat: m.eye, g: eye, tag: e });
    const down = mix(0.62, -0.05, lid);
    // (the upper lid a half shell that comes down, the lower a fold)
    s.ell(up.to(3.5, e * 5.55, 4.0), up.way(1.34, 0, 0), up.way(0, 1.22, 0), up.way(0, 0, 1.14), { mat: m.hide, g: lidg, tag: 8 });
    s.box(up.to(3.5, e * 6.0, 4.0 + down * 0.95 - 1.2), up.way(2, 0, 0), up.way(0, 1.6, 0), up.way(0, 0, 1.2), 0.02, { mat: m.hide, g: lidg, carve: true, blend: 0.05 * k, tag: 8 });
    R(up, [2.2, e * 6.15, 3.4], [3.5, e * 6.6, 3.0], 0.2, 0.28, { mat: m.hide, g: lidg, blend: 0.2 });
    R(up, [3.5, e * 6.6, 3.0], [4.8, e * 6.15, 3.4], 0.28, 0.2, { mat: m.hide, g: lidg, blend: 0.2 });
  }
  // THE ROOF'S RIDGES and the upper gum; the upper teeth
  const roof = s.group({ disp: rough(0.1, 0.5) });
  if (deep) for (let i = 0; i < 6; i++) { const f = 3 + i * 1.05, w = 3.9 * Math.sqrt(1 - Math.pow((f - 3.5) / 8, 2)), u = 2.55 - 0.1 * i; for (const e of [-1, 1]) R(up, [f + 0.5, 0, u], [f, e * w * 0.75, u - 0.45], 0.26, 0.2, { mat: m.flesh, g: roof, blend: 0.2, tag: 5 }); }
  for (let i = 0; i < n; i++) {
    const t0 = -1 + (2 * i) / n, t1 = -1 + (2 * (i + 1)) / n, a = ROW(t0), b = ROW(t1);
    R(up, [a[0] - 0.25, a[1] * 0.98, 1.0], [b[0] - 0.25, b[1] * 0.98, 1.0], 0.55, 0.55, { mat: m.gum, g: roof, blend: 0.3 });
  }
  const fangs = s.group({ disp: rough(0.12, 0.35) });
  for (let i = -6; i <= 6; i++) {
    const t = (i + 0.5) / 6.9;
    if (Math.abs(t) > 0.96 || i === 1) continue;
    stump(up, fangs, t * 0.97, 0.85 + 0.75 * h3(i, 31) * (Math.abs(5.5 * t) < GAP ? 0.3 : 1), 0.72, 0.66, -1, 0.75, i + 80);
  }
  // THE CHEEKS: folds of hide drawn between the two jaws at the hinge
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) {
    const f = -0.6 + i * 1.15, a = fr.to(f + 0.3, e * (5.9 - 0.12 * i), -0.7), b = up.to(f + 0.2, e * (5.7 - 0.1 * i), 2.0), c = add(mul(add(a, b), 0.5), add(mul(fr.L, -e * (0.35 + 0.02 * open)), fr.F, -0.03 * open * (1 + i * 0.35)), k);
    s.rod(a, c, (0.95 - 0.09 * i) * k, (0.6 - 0.07 * i) * k, { ...G, blend: 0.55 * k, tag: 9 });
    s.rod(c, b, (0.6 - 0.07 * i) * k, (0.95 - 0.09 * i) * k, { ...G, blend: 0.55 * k, tag: 9 });
  }
  // THE MOUTH'S CORNERS: cheek stretched between the jaws in folds, the foremost bowed back like a drawn curtain, each behind it deeper in
  // the dark; wet threads across them. They go with the jaws: slack and folded away when it is shut, drawn thin when it is wide.
  const corner = s.group({ disp: rough(0.16, 0.4) }), pull = step(0, 26, open);
  if (deep && open > 4) for (const e of [-1, 1]) {
    const F = 4, tuck = 1.5 * (1 - pull), at = (i: number, v: number): V3 => {
      const a = fr.to(6.3 - 0.95 * i - tuck, e * (5.25 - 0.28 * i - 0.5 * tuck), -0.5), b = up.to(6.5 - 0.95 * i - tuck, e * (5.0 - 0.3 * i - 0.5 * tuck), 1.1), bow = Math.pow(Math.sin(Math.PI * v), 0.8);
      return add(add(mix3(a, b, v), fr.F, -(0.35 + 2.1 * pull) * (1 - 0.07 * i) * bow * k), fr.L, -e * (0.15 + 0.34 * (i % 2)) * bow * k);
    };
    for (let i = 0; i < F; i++) for (let j = 0; j < 7; j++) {
      const v = j / 7, w = (j + 1) / 7, r = (t: number): number => (i % 2 ? 0.24 : 0.36) * (1 + 0.8 * Math.pow(Math.abs(2 * t - 1), 2)) * mix(1.25, 0.9, pull) * k;
      s.rod(at(i, v), at(i, w), r(v), r(w), { mat: m.gum, g: corner, blend: 0.13 * k, tag: 120 + i });
    }
    for (let i = 0; i < 7; i++) {
      const v0 = 0.12 + 0.11 * h3(i, 3), v1 = 0.62 + 0.3 * h3(i, 5), a = at(-0.2 + i * 0.55, v1), b = at(-0.6 + i * 0.3 - 0.5 * h3(i, 7), v0), c = add(add(mix3(a, b, 0.5), fr.U, -0.2 * k), fr.F, (0.5 + 0.5 * h3(i, 9)) * k);
      s.line([a, c, b], [0.04 * k, 0.014 * k, 0.035 * k], { mat: m.gum, g: corner, blend: 0.05 * k, tag: 13 });
    }
  }
  // THE THROAT: a gullet going back and down into the dark, ring behind ring
  const throat = s.group({ disp: (x, y, z) => { const q = fr.back([x, y, z]); return (Math.sin(q[0] * 5.2 + 2 * vn(q[1] * 0.8, q[2] * 0.8, 1)) * 0.13 + (fbm(q[0], q[1], q[2]) - 0.5) * 0.3) * k; } });
  if (deep) {
    s.ell(fr.to(-1.6, 0, 1.4), fr.way(3.0, 0, 0), fr.way(0, 5.4, 0), fr.way(0, 0, 4.6), { mat: m.flesh, g: throat, tag: 10 });
    s.rod(fr.to(3.4, 0, 1.6), fr.to(-3.6, 0, 0.2), 3.4 * k, 1.5 * k, { mat: m.flesh, g: throat, carve: true, blend: 0.6 * k, tag: 10 });
    s.ell(fr.to(-4.4, 0, 0.2), fr.way(1, 0, 0), fr.way(0, 3, 0), fr.way(0, 0, 3), { mat: m.flesh, g: throat, tag: 10 });
  }
  return { parts: { low, gum, teeth, up: ug, roof, fangs, eye, lid: lidg, throat, corner }, up };
}

/** The mouth's wet stuffs, given the lower jaw's frame. */
export function fleshStuff(fr: Frame): { ramp: typeof RAMPS.flesh; paint: (c: Ctx) => void } {
  return {
    ramp: RAMPS.flesh,
    paint: (c) => {
      const q = fr.back([c.x, c.y, c.z]), v = fbm(q[0] * 1.3, q[1] * 1.3, q[2] * 1.3), vein = Math.abs(vn(q[0] * 1.6 + 2 * v, q[1] * 1.6, q[2] * 1.6) - 0.5);
      c.bump = (v - 0.5) * 0.3 + (vn(q[0] * 9, q[1] * 9, q[2] * 9) - 0.5) * 0.08;
      if (vein < 0.03) c.bump -= 0.1;
      c.wet = 0.75;
      if (c.tag === 6) { c.k = 0.25; return; }
      // (darker the deeper in)
      c.k = mix(0.05, 1, step(-2.6, 7.5, q[0]));
    },
  };
}
export const gumStuff = (fr: Frame): { ramp: typeof RAMPS.gum; paint: (c: Ctx) => void } => ({
  ramp: RAMPS.gum,
  paint: (c) => {
    const q = fr.back([c.x, c.y, c.z]);
    c.bump = (vn(q[0] * 4, q[1] * 4, q[2] * 4) - 0.5) * 0.24; c.wet = 0.5;
    if (c.tag >= 120) { const i = c.tag - 120; c.k = mix(1.5, 0.35, i / 3); c.add = i % 2 ? -0.05 : 0.1 - 0.02 * i; c.wet = 1.1; c.bump *= 0.7; }
    if (c.tag === 13) { c.add = 0.42; c.wet = 0.9; }
    // (the lip's outer side is hide again, moss coming in over it)
    if (c.tag === 3 && fbm(q[0] * 1.1, q[1] * 1.1, 5) + c.nz * 0.12 > 0.5) { c.ramp = vn(q[0] * 1.7, q[1] * 1.7, 2) > 0.5 ? RAMPS.moss : RAMPS.hide; c.wet = 0.1; }
  },
});
export const toothStuff = {
  ramp: RAMPS.tooth,
  paint: (c: Ctx): void => {
    const a = vn(c.x * 7, c.y * 7, c.z * 1.4), b = vn(c.x * 3, c.y * 3, c.z * 3);
    c.bump = (a - 0.5) * 0.24 + (b - 0.5) * 0.12 - (Math.abs(vn(c.x * 3.2 + 5, c.y * 3.2, c.z * 1.1) - 0.5) < 0.025 ? 0.24 : 0); c.wet = 0.25;
    if (fbm(c.x * 1.9, c.y * 1.9, c.z * 1.9 + 3) + c.nz * 0.1 > 0.63) c.ramp = RAMPS.moss;
  },
};
/** Its eye: amber gone brown, a long level pupil, the evening lying in it. */
export const eyeStuff = (up: Frame, look = 0): { ramp: typeof RAMPS.eye; paint: (c: Ctx) => void } => ({
  ramp: RAMPS.eye,
  paint: (c) => {
    const q = up.back([c.x, c.y, c.z]), e = q[1] > 0 ? 1 : -1, x = q[0] - 4.0 - look, y = q[2] - 4.22, r = Math.hypot(x / 0.86, y / 0.76);
    c.wet = 0.5; c.k = 1.15; c.glow = r < 1 ? 0.4 - 0.26 * r * r + 0.22 * (vn(Math.atan2(y, x) * 6 + 20, r * 2, e) - 0.5) + (y < 0 ? 0.08 : -0.08) : 0;
    const a = Math.atan2(y, x);
    c.bump = (vn(a * 5 + 20, r * 2, e) - 0.5) * 0.35 + (0.7 - r) * 0.12;
    if (Math.hypot(x / 0.52, y / 0.2) < 1) { c.k = 0.1; c.bump = -0.3; c.glow = 0; }
    else if (r > 1) { c.k = 0.35; c.bump = -0.1; }
    if (Math.hypot(x + 0.3, y - 0.34) < 0.12) c.glow = 0.97;
  },
});
export { Scene, clamp, drop, frond, hang, leaf, tuft, rng };

// ---- THE WHOLE BEAST ------------------------------------------------------------------------------------------------------------------
/** Its body's measures: f along it (0 its middle), l to its left, u up (0 the level of its back); `step` where its six legs are in their
 *  walk. Its head is made at `HEAD_K` of its own size, hung before its shoulders. Given back: the groups, and the head's frame. */
export const HEAD_K = 0.66;
export function beast(s: Scene, fr: Frame, o: { step: number; open?: number; lid?: number; low?: boolean }, m: { hide: number; gum: number; flesh: number; tooth: number; eye: number }): { body: number; legs: number; parts: HeadParts; up: Frame; hd: Frame } {
  const k = fr.k;
  const body = s.group({ disp: (x, y, z) => { const q = fr.back([x, y, z]); return ((fbm(q[0] * 0.34, q[1] * 0.34, q[2] * 0.34) - 0.5) * 1.5 + 0.16 * Math.sin(q[2] * 2.6 + 3 * vn(q[0] * 0.5, q[1] * 0.5, 1)) * step(-1.5, -3.5, q[2])) * k; } });
  const E = (f: number, l: number, u: number, x: number, y: number, z: number, bl = 2, g = body, tip = 0): void => { const c = Math.cos(tip * D), q = Math.sin(tip * D); s.ell(fr.to(f, l, u), fr.way(x * c, 0, x * q), fr.way(0, y, 0), fr.way(-z * q, 0, z * c), { mat: m.hide, g, blend: bl * k }); };
  const R = (a: V3, b: V3, ra: number, rb: number, bl = 1, g = body): void => { s.rod(fr.p(a), fr.p(b), ra * k, rb * k, { mat: m.hide, g, blend: bl * k }); };
  // (shoulders high, a saddle, hips; the belly slung between)
  E(6.6, 0, -3.0, 6.6, 6.7, 4.3); E(-1, 0, -4.1, 9, 6.3, 3.9, 3); E(-8.6, 0, -3.5, 6.4, 6.5, 4.1, 2.6); E(-1, 0, -6.4, 9.5, 5.2, 3.2, 2.5);
  // (the tail: a thick stump that hangs)
  R([-13.5, 0, -3.6], [-17.2, 0, -6.2], 2.3, 1.3, 1.6); R([-17.2, 0, -6.2], [-18.6, 0, -9.6], 1.3, 0.5, 0.8);
  // (the neck, low before the shoulders)
  R([10.5, 0, -3.6], [16.5, 0, -4.6], 4.4, 3.5, 2.4); E(13.4, 0, -1.6, 4, 3.0, 1.6, 1.6, body, -16);
  // (a ridge of great slabs down its spine)
  for (let i = 0; i < 9; i++) { const f = 10 - i * 2.6, u = 1.15 - 0.9 * Math.pow((f - 6) / 11, 2) * (f < 6 ? 0.55 : 1); E(f, 0.5 * Math.sin(i * 2.1), u - 0.7, 1.35, 1.0 + 0.4 * h3(i, 4), 0.85, 0.5, body, 14); }
  const legs = s.group({ disp: (x, y, z) => { const q = fr.back([x, y, z]); return (fbm(q[0] * 0.7, q[1] * 0.7, q[2] * 0.5) - 0.5) * 0.9 * k; } });
  const L = (a: V3, b: V3, ra: number, rb: number, bl: number): void => R(a, b, ra, rb, bl, legs);
  // SIX LEGS, one after the other: a shoulder, a knee before it, a wrist, a broad foot
  [[7.4, 0], [-1.2, 0.36], [-9.4, 0.7]].forEach(([f, p]) => { for (const e of [-1, 1]) {
    const ph = ((o.step + p + (e > 0 ? 0.5 : 0)) % 1 + 1) % 1, on = ph < 0.68, sw = on ? mix(2.6, -2.8, ph / 0.68) : mix(-2.8, 2.6, step(0.68, 1, ph)), up = on ? 0 : 3.0 * Math.sin(((ph - 0.68) / 0.32) * Math.PI), l = e * 5.0;
    const foot: V3 = [f + sw, l * 1.06, -19 + up], knee: V3 = [f + sw * 0.55 + 1.2 + up * 0.5, l * 1.12, -10.4 + up * 0.5], hip: V3 = [f, l * 0.92, -4.6];
    L(hip, knee, 2.7, 1.75, 1.2); L(knee, foot, 1.75, 1.35, 1.0); L([foot[0] + 0.5, foot[1], foot[2] + 0.4], [foot[0] + 1.0, foot[1], foot[2] - 0.2], 1.7, 2.1, 0.9);
    // (slabs over the knee)
    L([knee[0] + 0.6, knee[1] + e * 0.3, knee[2] + 1.0], [knee[0] + 0.8, knee[1] + e * 0.3, knee[2] - 0.7], 1.5, 1.2, 0.4);
  } });
  const hd = Frame.at(fr.to(17.6, 0, -4.9), (Math.atan2(fr.F[1], fr.F[0]) * 180) / Math.PI, k * HEAD_K), q = head(s, hd, o.open ?? 1.5, o.lid ?? 0.25, m, false);
  return { body, legs, parts: q.parts, up: q.up, hd };
}
