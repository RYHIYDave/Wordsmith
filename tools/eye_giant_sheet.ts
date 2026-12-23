// THE DROWNED EYE'S NEW BODY, HIS PICTURES (src/art/eye_giant.ts): `npx tsx tools/eye_giant_sheet.ts <what> <dir>`: one of the names below, laid out on the
// whole of a phone's picture, a dot a game pixel, as layers with nothing under them: <what>.back.png (what lies on the water and the stone, under him),
// <what>.png (him), <what>.front.png (what is before him), <what>.json (the darkness and the lights). tools/eye_giant_sheet.py lays them on the game's picture.
import { writeFileSync } from 'node:fs';
import { h3, paintGiant, rest, seen, spline, tongueRest, MAT, type Pic, type Pose, type Tube } from '../src/art/eye_giant';
import { encodePng } from './png.mjs';

type V = [number, number, number];
type RGB = readonly [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ramp = (s: string): RGB[] => s.split(' ').map(hex);
const W = 952, H = 440;
/** The hero's feet on the picture; his place from there comes with the picture under him (`dx`: how far to his side the giant stands). */
const HERO = [476, 362];
const [what, dir] = process.argv.slice(2);
const cl = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const n2 = (x: number, y: number, s: number): number => {
  const xi = Math.floor(x), yi = Math.floor(y);
  let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(h3(xi, yi, s), h3(xi + 1, yi, s), u), lerp(h3(xi, yi + 1, s), h3(xi + 1, yi + 1, s), u), v);
};
class Layer {
  d = new Uint8ClampedArray(W * H * 4);
  px(x: number, y: number, c: RGB, a = 1): void {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const o = (y * W + x) * 4;
    const b = this.d[o + 3] / 255, t = a + b * (1 - a);
    for (let m = 0; m < 3; m++) this.d[o + m] = (c[m] * a + this.d[o + m] * b * (1 - a)) / t;
    this.d[o + 3] = t * 255;
  }
  disc(x: number, y: number, rx: number, ry: number, f: (k: number, a: number, b: number) => [RGB, number] | null): void {
    for (let b = -Math.ceil(ry); b <= ry; b++) for (let a = -Math.ceil(rx); a <= rx; a++) {
      const k = Math.hypot(a / rx, b / ry);
      if (k > 1) continue;
      const q = f(k, a, b);
      if (q) this.px(x + a, y + b, q[0], q[1]);
    }
  }
  poly(p: [number, number][], c: RGB, a = 1): void {
    const [y0, y1] = [Math.floor(Math.min(...p.map((q) => q[1]))), Math.ceil(Math.max(...p.map((q) => q[1])))];
    for (let y = y0; y <= y1; y++) {
      const xs: number[] = [];
      p.forEach((q, i) => {
        const r = p[(i + 1) % p.length];
        if (q[1] <= y + 0.5 !== r[1] <= y + 0.5) xs.push(q[0] + ((y + 0.5 - q[1]) / (r[1] - q[1])) * (r[0] - q[0]));
      });
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.px(x, y, c, a);
    }
  }
  save(f: string): void { writeFileSync(f, encodePng(W, H, new Uint8Array(this.d.buffer))); }
}
const WATER = ramp('#06131a #0c2429 #143a38 #21554a #3d7a5c #86ab78 #e2ecc4');
const FOAM = ramp('#5f8f7c #a8c7a4 #e8f3dc');
const GOLD = ramp('#4a2c14 #8a541c #c9861f #f2b23a #ffe08a #fffbe0');
const SLAB = ramp('#12101c #262335 #3c384e #565069 #77708a #a39cb0');
const BILE = ramp('#14260c #2c4a10 #557a14 #8bb01e #c4dc3a #f2fca0');

let dx = 0;
let dy = 0;
const back = new Layer(), front = new Layer();
const O = (): [number, number] => [HERO[0] + dx, HERO[1] - 151.6 + 51 + dy];
/** A place of the world on the picture. */
const at = (p: V): [number, number] => { const [x, y] = seen(p); const [ox, oy] = O(); return [ox + x, oy + y]; };
interface Light { x: number; y: number; rx: number; ry: number; c: RGB; k: number }
const look = { dark: 1, tint: [1, 1, 1], lights: [] as Light[], bg: 'a' };
const light = (p: V, rx: number, ry: number, c: string, k: number): void => { const [x, y] = at(p); look.lights.push({ x, y, rx, ry, c: hex(c), k }); };

/** Where he comes out of the water: his shadow on it, foam that breaks about him. */
function waterline(c: V, rx: number, ry: number, seed: number, dark = 0.6): void {
  const [x, y] = at(c);
  back.disc(x, y, rx * 1.25, ry * 1.35, (k) => [WATER[0], dark * cl((1 - k) * 2.4)]);
  for (let r = 0; r < 4; r++) for (let a = 0; a < 900; a++) {
    const an = (a / 900) * Math.PI * 2;
    if (n2(an * 5 + r * 3, r, seed) < 0.42 + r * 0.05) continue;
    const g = 1 + r * 0.13 + (n2(an * 3, r, seed + 5) - 0.5) * 0.1;
    back.px(x + Math.cos(an) * rx * g, y + Math.sin(an) * ry * g, r < 2 ? FOAM[2 - r] : GOLD[4], 0.9 - r * 0.2);
  }
}
/** A standing wall of water along ground places; `tall` its height along it; each column black glass, gold through it, foam teeth over it. */
function wall(L: Layer, path: V[], tall: (k: number) => number, seed: number, o: { faces?: number; glow?: number; lean?: number; teeth?: boolean } = {}): void {
  const p = spline(path, 160).map(at);
  const n = p.length - 1;
  const seenX = new Map<number, [number, number]>();
  for (let e = 0; e < n * 6; e++) {
    const f = e / (n * 6);
    const i = Math.min(n - 1, Math.floor(f * n));
    const t = f * n - i;
    seenX.set(Math.round(lerp(p[i][0], p[i + 1][0], t)), [lerp(p[i][1], p[i + 1][1], t), f]);
  }
  const crest = (x: number, f: number): number => tall(f) * (0.66 + 0.5 * n2(x * 0.033, 1, seed) + 0.14 * n2(x * 0.11, 2, seed));
  const glow = o.glow ?? 1;
  for (const [x, [y0, f]] of seenX) {
    const h = crest(x, f);
    if (h < 2) continue;
    for (let v = 0; v <= h; v++) {
      const u = v / h;
      const X = x + (o.lean ?? 0) * u * u * h;
      const flow = n2(x * 0.16 + u * 2, v * 0.045, seed + 1);
      const net = Math.max(0, 1 - Math.abs(n2(x * 0.045 + flow * 0.8, v * 0.05, seed + 2) - 0.5) * 7);
      let t = 1.2 + flow * 2.2 + u * 1.1 + (x + v) % 2 * 0.25;
      if (u > 0.93) t = 5.6;
      let c = WATER[cl(Math.floor(t), 0, 6)];
      const g = glow * (net * 0.42 + 0.62 * n2(x * 0.03, v * 0.04, seed + 6) + 0.16) * Math.exp(-((u - 0.4) ** 2) / 0.12);
      if (g > 0.82) c = [c[0] * 0.25 + 178, c[1] * 0.3 + 122, c[2] * 0.4 + 30]; else if (g > 0.62) c = [c[0] * 0.4 + 112, c[1] * 0.5 + 72, c[2] * 0.5 + 14]; else if (g > 0.44) c = [c[0] * 0.7 + 48, c[1] * 0.75 + 34, c[2] * 0.7 + 6];
      L.px(X, y0 - v, c, u < 0.08 ? 0.75 : 0.97);
    }
    // foam along its foot
    if (n2(x * 0.2, 5, seed) > 0.4) { L.px(x, y0 + 1, FOAM[2]); L.px(x, y0 + 2, FOAM[1], 0.7); }
  }
  // the faces of the drowned in it
  for (let i = 0; i < (o.faces ?? 0); i++) {
    const f = (i + 0.5 + (h3(i, 1, seed) - 0.5) * 0.4) / (o.faces ?? 1);
    const [x, y] = p[Math.round(f * n)];
    const h = tall(f), s = cl(h / 46, 0.6, 1.25);
    const cy = y - h * (0.42 + 0.14 * h3(i, 2, seed));
    const tl = (h3(i, 3, seed) - 0.5) * 0.7;
    L.disc(x, cy, 10 * s, 13 * s, (k, a, b) => {
      const u = (a + b * tl) / s, v = b / s;
      const jaw = v > 0 ? 6.6 - v * 0.22 : 7.2;
      if (Math.hypot(u / jaw, v / 11.5) > 1) return null;
      const eye = Math.hypot((Math.abs(u) - 2.9) / 2, (v + 2) / 2.4) < 1;
      const mouth = Math.hypot(u / 2.6, (v - 6) / 3.6) < 1;
      const nose = Math.abs(u) < 0.8 && v > 0 && v < 3;
      if (eye || mouth) return [WATER[0], 0.95];
      if (nose) return [WATER[3], 0.8];
      const t = 3.6 - Math.abs(u) * 0.28 - (v > 3 ? 0.6 : 0) + (v < -5 ? 0.7 : 0);
      return [t > 3 ? hex('#a9b483') : t > 2.2 ? hex('#6f8a68') : hex('#3c5a4a'), 0.72];
    });
  }
  // THE TEETH OF FOAM: its crest falls over forward, in points
  if (o.teeth ?? true) {
    for (let e = 0; e < n; e += 3) {
      const f = e / n;
      const [x, y] = p[e];
      const h = crest(x, f);
      if (h < 14 || h3(e, 9, seed) > 0.7) continue;
      const X = x + (o.lean ?? 0) * h;
      const L1 = h * (0.08 + 0.34 * h3(e, 4, seed) ** 2), w = 1.5 + 4.5 * h3(e, 5, seed);
      const top = y - h * 0.97;
      for (let v = -3; v < L1; v++) for (let a = -w; a <= w; a++) if (Math.abs(a) <= w * (1 - Math.max(0, v) / L1)) L.px(X + a, top + v, v < 1 ? FOAM[2] : a < 0 ? FOAM[1] : FOAM[0]);
    }
  }
}
/** Water struck out of a line: tongues of it, each leaning its own way, tearing at its end. */
function plumes(L: Layer, path: V[], n: number, tall: number, lean: number, seed: number, wide = 6): void {
  const p = spline(path, 60);
  const all = Array.from({ length: n }, (_, i) => { const q = p[Math.round((60 * (i + 0.7 * h3(i, 1, seed))) / n)]; return { q: at([q[0] + (h3(i, 7, seed) - 0.5) * 10, q[1], q[2]]), i }; }).sort((a, b) => a.q[1] - b.q[1]);
  for (const { q: [x, y], i } of all) {
    const h = tall * (0.45 + 0.75 * h3(i, 2, seed)), l = (lean + (h3(i, 3, seed) - 0.5) * 0.7) * h, w = wide * (0.7 + 0.9 * h3(i, 4, seed));
    for (let v = 0; v <= h; v += 0.5) {
      const u = v / h, r = w * (1 - u) ** 0.6 * (0.8 + 0.5 * n2(v * 0.16, i, seed + 1)) + 0.4;
      const X = x + l * u * u, Y = y - h * (1 - (1 - u) ** 1.5);
      for (let a = -r; a <= r; a++) {
        const e = a / r, m = n2((X + a) * 0.35, v * 0.08 + i * 9, seed + 2);
        if (u > 0.55 && m < (u - 0.55) * 1.3) continue;
        const t = 1.4 + m * 2.4 + u * 1.7 - e * 1.1;
        L.px(X + a, Y, u > 0.86 || e < -0.82 ? FOAM[2] : t > 3.9 ? FOAM[1] : u < 0.3 && m > 0.8 ? GOLD[2] : WATER[cl(Math.floor(t), 1, 5)], 0.96);
      }
    }
    for (let k = 0; k < 5; k++) { const a = h3(i, k, seed + 3), b = h3(i, k, seed + 4); L.px(x + l * (0.8 + a * 0.7), y - h * (0.75 + b * 0.5), FOAM[2]); L.px(x + l * (0.8 + a * 0.7), y - h * (0.75 + b * 0.5) + 1, FOAM[1]); }
  }
}
/** Water flung up: drops on their arcs. */
function drops(L: Layer, c: V, n: number, wide: number, high: number, seed: number, col: RGB[] = [WATER[4], FOAM[1], FOAM[2]]): void {
  const [x, y] = at(c);
  for (let i = 0; i < n; i++) {
    const a = (h3(i, 1, seed) - 0.5) * 2, u = h3(i, 2, seed);
    const X = x + a * wide * (0.3 + 0.7 * u), Y = y - high * u * (1 - a * a * 0.6) * (0.5 + 0.5 * h3(i, 3, seed));
    const s = h3(i, 4, seed) > 0.8 ? 2 : 1;
    const cc = col[Math.floor(h3(i, 5, seed) * col.length)];
    for (let k = 0; k < s + 1; k++) for (let m = 0; m < s; m++) L.px(X + m, Y + k, cc);
  }
}
/** The stone's slabs, thrown up and turning. */
function slabs(L: Layer, c: V, n: number, wide: number, high: number, seed: number): void {
  const [x, y] = at(c);
  for (let i = 0; i < n; i++) {
    const a = (h3(i, 1, seed) - 0.5) * 2;
    const X = x + a * wide, Y = y - high * h3(i, 2, seed) * (1.15 - Math.abs(a)) + h3(i, 6, seed) * 12;
    const s = 5 + h3(i, 3, seed) * 9, t = h3(i, 4, seed) * Math.PI, f = 0.35 + 0.4 * h3(i, 5, seed);
    const pt = (k: number, d: number): [number, number] => [X + Math.cos(t + k * 1.57) * s, Y + Math.sin(t + k * 1.57) * s * f + d];
    const q = [0, 1, 2, 3].map((k) => pt(k, 0)), u = [0, 1, 2, 3].map((k) => pt(k, 4));
    L.poly(u, SLAB[0]);
    L.poly([q[0], q[1], u[1], u[0]], SLAB[1]); L.poly([q[1], q[2], u[2], u[1]], SLAB[2]);
    L.poly(q, SLAB[3 + (i % 2)]);
    for (let e = 0; e < 14; e++) L.px(lerp(q[2][0], q[3][0], e / 13), lerp(q[2][1], q[3][1], e / 13), SLAB[5]);
  }
}
function cracks(c: V, n: number, len: number, seed: number, col: RGB = hex('#0a0812'), glow?: RGB): void {
  for (let i = 0; i < n; i++) {
    let an = (i / n) * Math.PI * 2 + h3(i, 1, seed) * 0.8;
    let [x, y] = at(c);
    const L = len * (0.5 + 0.6 * h3(i, 2, seed));
    for (let s = 0; s < L; s++) {
      if (h3(i, s >> 2, seed + 1) > 0.6) an += (h3(i, s, seed + 2) - 0.5) * 0.9;
      x += Math.cos(an); y += Math.sin(an) * 0.5;
      const w = s < L * 0.3 ? 2 : 1;
      for (let k = 0; k < w; k++) back.px(x, y + k, glow && s < L * 0.5 ? glow : col, 0.95);
    }
  }
}
function smoke(L: Layer, c: V, n: number, wide: number, high: number, seed: number, r: RGB[]): void {
  const [x, y] = at(c);
  for (let i = 0; i < n; i++) {
    const u = h3(i, 1, seed), a = (h3(i, 2, seed) - 0.5) * 2;
    const X = x + a * wide * (0.6 + u * 0.7), Y = y - u * high, s = 3 + (1 - u) * 5 + h3(i, 3, seed) * 4;
    L.disc(X, Y, s, s * 0.8, (k, p, q) => (n2((X + p) * 0.25, (Y + q) * 0.25, seed) < 0.3 + k * 0.35 ? null : [r[q < -s * 0.2 ? 2 : p < 0 ? 1 : 0], 0.72 * (1 - u * 0.5)]));
  }
}

const quiet: Tube = rest()[3];
const left = rest()[0], right = rest()[1], low = rest()[2];
const root = (t: Tube, i: number): V => t.pts[i];
let pose: Pose = { open: 1, tubes: rest(), tongue: tongueRest() };
let paintAt: [number, number] | null = null;
let hero = true;

if (what === 'shut' || what === 'stand') {
  if (what === 'shut') pose = { open: 0, tubes: rest(), small: 0.36, throat: 0.3 };
  look.bg = 'a';
  waterline([0, 0, 12], 112, 44, 1);
  for (const [c, r] of [[[-138, 0, 52], 26], [[208, 0, -30], 22], [[148, 0, 84], 40]] as [V, number][]) waterline(c, r, r * 0.45, r, 0.45);
  light([0, 40, 60], 150, 90, '#ffb040', 0.3);
  light([0, 200, 60], 70, 55, '#ff7a30', what === 'shut' ? 0 : 0.22);
} else if (what === 'slam') {
  look.bg = 'b'; dx = 79; dy = -11.3;
  const line: V[] = [[92, 8, 118], [62, 8, 168], [26, 8, 222], [-12, 8, 276]];
  pose = {
    open: 1, look: [-0.2, -0.45], lean: [10, 12], tongue: [[0, 88, 2], [14, 120, 26], [-8, 158, 34], [-2, 190, 50], [6, 210, 72]],
    tubes: [
      { pts: [[-86, 138, -6], [-128, 172, 8], [-150, 232, 14], [-128, 300, 20], [-150, 372, 26], [-140, 430, 30]], r0: 32, r1: 17, mat: MAT.arm, under: [0.2, 0, 1], eyes: 9, seed: 1, club: 18 },
      { pts: [[88, 138, -6], [138, 150, 20], [150, 96, 70], [112, 26, 112], [66, 14, 166], [28, 13, 222], [-10, 11, 274], [-30, 14, 288], [-24, 20, 292]], r0: 33, r1: 8, mat: MAT.arm, under: [-0.6, 0.55, 0.5], eyes: 9, seed: 2, club: 18 },
      low, quiet,
    ],
  };
  waterline([0, 0, 12], 112, 44, 1);
  waterline([-138, 0, 52], 26, 12, 3, 0.45);
  for (const p of line) cracks(p, 7, 40, Math.round(p[0] + 100));
plumes(back, [[136, 0, 118], [106, 0, 160], [74, 0, 212], [36, 0, 266], [16, 0, 288]], 26, 84, 0.42, 11, 8);
  slabs(back, [60, 0, 190], 13, 80, 70, 4);
plumes(front, [[44, 0, 122], [14, 0, 172], [-24, 0, 230], [-52, 0, 276], [-34, 0, 304]], 24, 44, -0.9, 12, 6);
  slabs(front, [0, 0, 232], 9, 60, 46, 5);
  drops(front, [40, 0, 200], 260, 150, 150, 6);
  light([30, 10, 200], 150, 80, '#ffc060', 0.25);
  light([0, 200, 60], 70, 55, '#ff7a30', 0.22);
} else if (what === 'wave') {
  look.bg = 'a';
  pose = {
    open: 1, look: [0, -0.5], lean: [0, 26], tongue: [[0, 88, 2], [10, 120, 26], [-10, 160, 34], [0, 196, 48], [0, 224, 74]],
    tubes: [
      { pts: [[-86, 138, -6], [-146, 176, 10], [-206, 150, 40], [-230, 84, 80], [-214, 20, 108], [-182, -14, 128]], r0: 32, r1: 14, mat: MAT.arm, under: [0.9, 0.1, 0.4], eyes: 9, seed: 1, club: 18 },
      { pts: [[86, 138, -6], [146, 170, 10], [206, 146, 40], [230, 84, 80], [214, 20, 108], [182, -14, 128]], r0: 32, r1: 14, mat: MAT.arm, under: [-0.9, 0.1, 0.4], eyes: 9, seed: 2, club: 18 },
    ],
  };
  // (the water behind him sunk: mud, and what lies in it)
  { const [x, y] = at([0, 0, -70]); back.disc(x, y, 250, 58, (k, a, b) => { const m = n2(a * 0.07, b * 0.16, 9); return [m > 0.62 ? hex('#3a2c26') : m > 0.4 ? hex('#241c20') : hex('#15111a'), cl((1 - k) * 5) * 0.96]; });
    for (let i = 0; i < 12; i++) { const X = x + (h3(i, 1, 9) - 0.5) * 400, Y = y + (h3(i, 2, 9) - 0.5) * 50, t = h3(i, 3, 9) * 3; for (let s = -14; s < 14; s++) { back.px(X + Math.cos(t) * s, Y + Math.sin(t) * s * 0.5, hex('#0a080e')); back.px(X + Math.cos(t) * s, Y + Math.sin(t) * s * 0.5 - 1, hex('#5c4536')); } } }
  waterline([0, 0, 12], 112, 44, 1, 0.7);
  wall(front, [[-208, 0, 112], [-140, 0, 122], [-70, 0, 134], [-12, 0, 146]], (k) => 66 - 18 * k, 21, { faces: 5, lean: 0.12 });
  wall(front, [[208, 0, 112], [140, 0, 122], [70, 0, 134], [12, 0, 146]], (k) => 66 - 18 * k, 22, { faces: 5, lean: -0.12 });
plumes(front, [[-30, 0, 144], [0, 0, 152], [30, 0, 144]], 22, 104, 0, 23, 9);
  plumes(front, [[-26, 0, 156], [26, 0, 156]], 12, 46, 0, 27, 7);
  drops(front, [0, 60, 176], 170, 90, 110, 24);
  drops(front, [-190, 0, 128], 120, 60, 110, 25); drops(front, [190, 0, 128], 120, 60, 110, 26);
  light([0, 40, 170], 240, 70, '#ffc050', 0.3);
  light([0, 200, 60], 70, 55, '#ff7a30', 0.22);
} else if (what === 'shovel') {
  look.bg = 'c'; dx = -91; dy = -11.3; look.dark = 0.5;
  const c: V = [-232, 0, 214];
  const [px, py] = at(c);
  paintAt = [px, py];
  pose = {
    open: 1.12, yaw: 0.62, lean: [44, 10], sink: 26, throat: 1.35, belly: 1.25, look: [0.3, -0.35], tongue: [[8, 60, 14], [26, 92, 34], [18, 128, 44], [48, 160, 62]], eyeR: 23,
    tubes: [
      { pts: [[-52, 112, -50], [-30, 176, -70], [40, 186, -78], [100, 120, -80], [142, 30, -76], [176, 6, -66], [206, 12, -60], [204, 28, -62]], r0: 30, r1: 6, mat: MAT.arm, under: [0, -0.8, 0.5], eyes: 8, seed: 1, club: 16 },
      { pts: [[34, 96, 72], [56, 92, 112], [104, 52, 124], [140, 12, 118], [178, 8, 104], [196, 18, 98]], r0: 28, r1: 6, mat: MAT.arm, under: [0, 0.6, 0.6], eyes: 7, seed: 2, club: 16 },
    ],
  };
  { const [x, y] = [px, py]; back.disc(x, y + 8, 150, 60, (k) => [WATER[0], 0.6 * cl((1 - k) * 2.4)]); }
  // the water of the whole stone runs to him, and takes with it what lies on it
  for (let i = 0; i < 130; i++) {
    const X0 = -150 + h3(i, 1, 41) * 330, z = 112 + h3(i, 2, 41) * 200, L = 14 + h3(i, 3, 41) * 46;
    const [x, y] = at([X0, 0, z]);
    for (let s = 0; s < L; s++) { const k = s / L; back.px(x + s, y + (z < 214 ? -1 : 1) * k * k * 5, s < 3 ? FOAM[2] : k < 0.4 ? GOLD[3] : WATER[4], 0.85 * (1 - k * 0.7)); }
  }
  const crate = (X: number, z: number, y: number, s: number, t: number): void => {
    const [x, yy] = at([X, y, z]); const co = Math.cos(t), si = Math.sin(t);
    const q = (a: number, b: number): [number, number] => [x + (a * co - b * si) * s, yy + (a * si + b * co) * s];
    front.poly([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], hex('#4a3526')); front.poly([q(-1, -1), q(1, -1), q(1.4, -1.5), q(-0.5, -1.5)], hex('#7a5a3a'));
    front.poly([q(1, -1), q(1.4, -1.5), q(1.4, 0.5), q(1, 1)], hex('#241a18'));
    for (let e = -1; e <= 1; e += 0.04) { for (const l of [-0.95, 0, 0.95]) { const p = q(e, l); front.px(p[0], p[1], hex('#1d1412')); } const p = q(e, e); front.px(p[0], p[1], hex('#8d6a44')); }
  };
  crate(-96, 196, 10, 9, 0.4); crate(-52, 262, 4, 8, -0.3); crate(20, 160, 3, 8, 0.1);
  for (const [X, z, t] of [[-70, 150, 0.2], [-30, 230, -0.4], [60, 250, 0.1], [110, 190, -0.2]]) { const [x, y] = at([X, 4, z]); for (let s = -16; s < 16; s++) { for (let w = 0; w < 4; w++) front.px(x + s * Math.cos(t), y + s * Math.sin(t) + w, w === 0 ? hex('#8d6a44') : hex('#3a2a22')); } }
  drops(front, [-190, 0, 214], 330, 150, 190, 42);
  cracks([-172, 0, 200], 9, 46, 43, hex('#0a0812'), GOLD[2]);
  slabs(front, [-160, 0, 240], 12, 60, 90, 44);
  { const [x, y] = [px + 40, py - 60]; look.lights.push({ x, y, rx: 230, ry: 130, c: hex('#ff9a38'), k: 0.55 }, { x: px + 60, y: py - 130, rx: 80, ry: 60, c: hex('#ff7a30'), k: 0.3 }); }
} else if (what === 'bile') {
  look.bg = 'b'; dx = 79; dy = -11.3; look.dark = 0.86; look.tint = [0.92, 1.06, 0.86];
  pose = { open: 1.1, sick: 1, belly: 1.1, throat: 1.5, lean: [6, 40], look: [-0.4, -0.5], tongue: [[0, 88, -4], [30, 122, 8], [34, 170, 22], [6, 206, 30], [-16, 222, 56]], tubes: rest() };
  waterline([0, 0, 12], 112, 44, 1);
  waterline([-138, 0, 52], 26, 12, 3, 0.45);
  const land: V = [34, 0, 236];
  { const [x, y] = at(land); back.disc(x, y, 74, 30, (k, a, b) => { const e = k + (n2(a * 0.09, b * 0.16, 51) - 0.5) * 0.5; if (e > 0.95) return null; if (e > 0.86) return [hex('#0c120a'), 1]; const m = n2(a * 0.1, b * 0.2, 52) + (1 - e) * 0.35; return [BILE[cl(Math.floor(m * 5.2), 1, 5)], 1]; });
    back.disc(x, y, 92, 38, (k, a, b) => (k > 0.8 && n2(a * 0.14, b * 0.28, 53) > 0.55 ? [hex('#141c10'), 0.8] : null)); }
  // the rope of it
  const p = spline([[4, 112, 78], [12, 128, 122], [24, 104, 176], [32, 52, 216], [34, 4, 236]], 120);
  p.forEach((q, i) => {
    const f = i / 120, [x, y] = at(q);
    const r = 7 + 6 * f + 9 * n2(i * 0.16, 1, 54) ** 1.4;
    front.disc(x, y, r, r * 0.92, (k, a, b) => { const u = a / r - 0.1; const t = 3.7 - Math.abs(u + 0.25) * 3.1 + (n2((x + a) * 0.11, (y + b) * 0.05 - f * 9, 55) - 0.5) * 2.6; return [BILE[cl(Math.round(t), 0, 5)], 1]; });
  });
  // threads of it beside the rope
  for (let e = 0; e < 7; e++) for (let i = 0; i <= 240; i++) { const f = i / 240, [x, y] = at(p[Math.min(120, i >> 1)]); const o = (h3(e, 1, 58) - 0.5) * 46 * Math.sin(Math.PI * f ** 0.8) + Math.sin(f * 9 + e) * 2; if (n2(f * 16, e, 59) > 0.34) { front.px(x + o, y + 5 * h3(e, 2, 58), BILE[3 + (e % 2)]); front.px(x + o + 1, y + 5 * h3(e, 2, 58), BILE[1]); } }
  // a helmet and bones in it
  const helm = at([20, 96, 184]);
  front.disc(helm[0], helm[1], 9, 8, (k, a, b) => (b > 1 ? null : [k > 0.85 ? hex('#1a1210') : a < -2 ? hex('#a9754a') : hex('#6a452f'), 1]));
  for (let a = -12; a <= 12; a++) { front.px(helm[0] + a, helm[1] + 1, hex('#a9754a')); front.px(helm[0] + a, helm[1] + 2, hex('#2a1a18')); }
  front.disc(helm[0], helm[1] + 7, 6, 6, (k, a, b) => [Math.hypot(Math.abs(a) - 2.4, b + 1) < 1.7 || (b > 2 && a % 2 === 0) ? hex('#1a140e') : hex('#e0d3a0'), 1]);
  for (const [q, t] of [[[28, 58, 208], 0.7], [[16, 122, 140], -0.5], [[36, 24, 226], 1.9]] as [V, number][]) { const [x, y] = at(q); for (let s = -10; s <= 10; s++) for (let w = -1; w <= (Math.abs(s) > 7 ? 2 : 0); w++) front.px(x + Math.cos(t) * s - Math.sin(t) * w, y + Math.sin(t) * s + Math.cos(t) * w, w < 0 ? hex('#f4ecc4') : hex('#a89a68')); }
  drops(front, land, 170, 90, 80, 56, [BILE[2], BILE[3], BILE[4]]);
  smoke(front, [34, 6, 240], 46, 60, 90, 57, [hex('#33451c'), hex('#5c7434'), hex('#93a85a')]);
  light([34, 10, 230], 130, 70, '#a8d030', 0.4);
  light([0, 110, 60], 150, 110, '#9cc02c', 0.3);
} else if (what === 'gaze') {
  look.bg = 'e'; dx = 113; dy = -5.7; look.dark = 0.3;
  pose = { open: 1, small: 0, belly: 0.3, throat: 1.3, lean: [0, 22], look: [0.1, -0.35], eyeR: 27, tongue: [[0, 88, 2], [-14, 120, 22], [16, 156, 28], [6, 192, 40], [0, 216, 66]], tubes: rest() };
  waterline([0, 0, 12], 112, 44, 1);
  waterline([-138, 0, 52], 26, 12, 3, 0.45);
  const E = at([0, 214, 92 + 22]);
  const hit = at([10, 0, 246]);
  // where it passed: the stone glowing, the water on it going up as steam
  const track = spline([[176, 0, 190], [120, 0, 214], [66, 0, 234], [10, 0, 246]], 200).map(at);
  track.forEach(([x, y], i) => {
    const f = i / 200, w = 5 + 3 * n2(i * 0.12, 1, 61);
    for (let b = -w; b <= w; b++) for (let a = -2; a <= 2; a++) { const k = Math.abs(b) / w; back.px(x + a, y + b * 0.55, k > 0.75 ? hex('#160a12') : k > 0.45 ? hex('#8a1f1a') : f > 0.6 ? hex('#ffb040') : f > 0.25 ? hex('#f0601c') : hex('#c02a20')); }
  });
  for (let i = 0; i < 6; i++) smoke(front, [150 - i * 26, 4, 200 + i * 8], 12, 16, 46 + i * 6, 62 + i, [hex('#5a4450'), hex('#9a7a70'), hex('#e0c4a0')]);
  const n = Math.ceil(Math.hypot(hit[0] - E[0], hit[1] - E[1]));
  for (let s = 0; s <= n; s++) {
    const f = s / n, x = lerp(E[0], hit[0], f), y = lerp(E[1], hit[1], f), w = lerp(7, 13, f) + 1.6 * n2(s * 0.2, 1, 63);
    for (let a = -w - 5; a <= w + 5; a++) { const k = Math.abs(a) / w; const e = k + (n2(a * 0.3, s * 0.05, 64) - 0.5) * 0.35; if (e > 1.25) continue; front.px(x + a, y, e < 0.34 ? hex('#fffff4') : e < 0.6 ? hex('#ffeaa0') : e < 0.85 ? hex('#ffb83a') : hex('#f0601c'), e > 1 ? 0.55 : 1); }
  }
  front.disc(hit[0], hit[1], 36, 15, (k, a, b) => { const e = k + (n2(a * 0.2, b * 0.3, 65) - 0.5) * 0.5; return e > 0.95 ? null : [e < 0.4 ? hex('#fffff4') : e < 0.62 ? hex('#ffdc74') : hex('#ff8f30'), 1]; });
  drops(front, [10, 0, 246], 150, 90, 100, 66, [hex('#ff8f30'), hex('#ffdc74'), hex('#fffbe0')]);
  smoke(front, [10, 10, 236], 18, 34, 90, 67, [hex('#6a5058'), hex('#b8957c'), hex('#fff0c8')]);
  look.lights.push({ x: E[0], y: E[1], rx: 170, ry: 130, c: hex('#ffb040'), k: 0.75 }, { x: hit[0], y: hit[1], rx: 210, ry: 100, c: hex('#ffc860'), k: 1.0 }, { x: (E[0] + hit[0]) / 2, y: (E[1] + hit[1]) / 2, rx: 110, ry: 160, c: hex('#ffa040'), k: 0.5 });
  // the shadows of what stands on the stone run from it
  for (const [X, z] of [[-196, 122], [196, 122]] as [number, number][]) { const [x, y] = at([X, 0, z + 50]); const ux = x - hit[0], uy = y - hit[1], l = Math.hypot(ux, uy); back.poly([[x - 4, y], [x + 4, y], [x + (ux / l) * 150 + 16, y + (uy / l) * 150], [x + (ux / l) * 150 - 16, y + (uy / l) * 150]], hex('#050409'), 0.7); }
} else if (what === 'eyeslam') {
  look.bg = 'b'; dx = 79; dy = -11.3;
  pose = {
    open: 1.05, lids: 0, eyeR: 29, throat: 1.4, lean: [4, 30], belly: 1.1,
    tongue: [[0, 88, 10], [-40, 122, 36], [-66, 172, 72], [-28, 212, 122], [54, 196, 168], [104, 132, 204], [88, 62, 228], [38, 24, 238]],
    tubes: [{ ...left, pts: left.pts }, { pts: [[88, 138, -6], [140, 168, 4], [184, 196, 14], [214, 172, 24], [212, 130, 34], [184, 118, 42], [172, 136, 44]], r0: 31, r1: 5, mat: MAT.arm, under: [-0.35, -0.4, 0.8], eyes: 7, seed: 2, club: 18 }, low, quiet],
  };
  waterline([0, 0, 12], 112, 44, 1);
  waterline([-138, 0, 52], 26, 12, 3, 0.45);
  const c: V = [38, 0, 244];
  { const [x, y] = at(c); back.disc(x, y, 60, 26, (k, a, b) => (k + n2(a * 0.12, b * 0.2, 71) * 0.4 > 1 ? null : [hex('#0b0914'), 0.85])); }
  cracks(c, 17, 120, 72);
  // water and dust struck out of the stone all round it
  const rim = (a0: number, a1: number): V[] => [0, 1, 2, 3, 4].map((i) => { const an = lerp(a0, a1, i / 4); return [38 + Math.cos(an) * 80, 0, 244 + Math.sin(an) * 62]; });
  plumes(back, rim(Math.PI * 1.02, Math.PI * 1.5), 15, 52, -0.7, 73, 6); plumes(back, rim(Math.PI * 1.98, Math.PI * 1.5), 15, 52, 0.7, 77, 6);
  plumes(front, rim(Math.PI * 0.98, Math.PI * 0.55), 13, 34, -1.1, 78, 5); plumes(front, rim(0.02, Math.PI * 0.45), 13, 34, 1.1, 79, 5);
  slabs(back, [38, 0, 214], 14, 110, 90, 74);
  slabs(front, [38, 0, 262], 10, 100, 60, 75);
  drops(front, c, 230, 150, 130, 76);
  light([38, 20, 236], 150, 80, '#ffc060', 0.22);
  light([0, 110, 60], 110, 90, '#ff8a30', 0.25);
}
const [ox, oy] = paintAt ?? O();
const pic: Pic = paintGiant(pose, W, H, ox, oy);
void hero; void root; void right;
back.save(`${dir}/${what}.back.png`);
writeFileSync(`${dir}/${what}.png`, encodePng(W, H, new Uint8Array(pic.d.buffer)));
front.save(`${dir}/${what}.front.png`);
writeFileSync(`${dir}/${what}.json`, JSON.stringify(look));
console.log(what, 'painted');
