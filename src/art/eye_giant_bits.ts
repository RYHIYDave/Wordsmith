// THE DROWNED EYE'S NEW BODY, ITS SMALL PARTS (floor 10): his great eye as it looks about and shuts, his small eyes, a slice of his wave, what flies out of his
// back. Baked by tools/bake_giant.ts, laid together by godot/scripts/act1/eye_giant.gd.
import { h3, paintGiant, type Pic } from './eye_giant';
import { paintInside } from './eye_inside';

type RGB = readonly [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ramp = (s: string): RGB[] => s.split(' ').map(hex);
const cl = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const n2 = (x: number, y: number, s: number): number => {
  const xi = Math.floor(x), yi = Math.floor(y);
  let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(h3(xi, yi, s), h3(xi + 1, yi, s), u), lerp(h3(xi, yi + 1, s), h3(xi + 1, yi + 1, s), u), v);
};
const blank = (w: number, h: number, ax: number, ay: number): Pic => ({ w, h, ax, ay, d: new Uint8ClampedArray(w * h * 4), z: new Float32Array(0) });
const put = (p: Pic, x: number, y: number, c: RGB, a = 255): void => {
  const [i, j] = [Math.round(x + p.ax), Math.round(y + p.ay)];
  if (i >= 0 && j >= 0 && i < p.w && j < p.h) p.d.set([c[0], c[1], c[2], a], (j * p.w + i) * 4);
};
const WATER = ramp('#06131a #0c2429 #143a38 #21554a #3d7a5c #86ab78 #e2ecc4');
const FOAM = ramp('#5f8f7c #a8c7a4 #e8f3dc');
const IRIS = ramp('#2a0614 #6e1022 #c02a20 #f0601c #ffa02a #ffd650 #fff8c8');
const HIDE = ramp('#05070d #0b1218 #122023 #1b322f #2a4a3c #4b6f4e #93ab74');

/** The great eye: how it looks (across by EYE_X, down by EYE_Y), how far its lids are open (EYE_LIDS). */
export const EYE_X = [-0.5, -0.25, 0, 0.25, 0.5], EYE_Y = [-0.5, -0.2], EYE_LIDS = [1.08, 0.72, 0.36, 0];
/** The small ones: how large, how far open, where they look (to the left, straight, to the right). */
export const SMALL_R = [2.8, 3.8, 5, 6.6], SMALL_OPEN = [1, 0.5, 0.2];
/** His wave's slices: from its back to its lip, `at` the breaker's own turn (0 swelling, 1 curling, 2 falling). */
export const WAVE_N = 12;

export function giantBits(): Record<string, Pic[]> {
  const eye: Pic[] = [];
  for (const lids of EYE_LIDS) for (const y of EYE_Y) for (const x of EYE_X) {
    if (lids === 0 && (x !== 0 || y !== EYE_Y[0])) continue;
    { const p = paintGiant({ open: 0, only: true, tubes: [], tongue: [[0, 177, -10], [0, 178, 10], [0, 180, 50]], look: [x, y], lids, eyeR: 26, bareEye: true }, 130, 84, 65, 173); p.ay = 42; eye.push(p); }
  }
  const small: Pic[] = [];
  for (const r of SMALL_R) for (const op of SMALL_OPEN) for (const look of [-1, 0, 1]) {
    const p = blank(20, 16, 10, 8);
    for (let b = -7; b <= 7; b++) for (let a = -9; a <= 9; a++) {
      const u = a / r, v = b / r, lens = 0.68 * op * (1 - u * u);
      if (Math.abs(u) < 1 && Math.abs(v) < lens) {
        const e = Math.hypot(u - look * 0.3, v) / 0.6;
        let c = e < 1 ? (v < -0.12 ? IRIS[4] : e < 0.62 ? IRIS[6] : IRIS[5]) : r > 4.5 ? hex('#cfa96a') : IRIS[3];
        if (Math.abs(a - look * 0.3 * r) < (r > 4.4 ? 1.1 : 0.62)) c = hex('#0a040c');
        else if (r > 3.6 && a === Math.round(look * 0.3 * r - r * 0.34) && b === (r > 5 ? -2 : -1)) c = hex('#fffbe0');
        put(p, a, b, c);
      } else if (Math.abs(u) < 1.24 && Math.abs(v) < lens + 0.32) put(p, a, b, Math.abs(v) < lens + 0.1 || Math.abs(u) > 1 ? hex('#0a0810') : v < 0 ? HIDE[5] : HIDE[2]);
    }
    small.push(p);
  }
  // A SLICE OF THE WAVE, seen along it: its long back, its lip going over to the right; laid one behind another they are the whole of it. Three turns of the
  // breaker, four slices each (one of the four with a face of the drowned in it).
  const wave: Pic[] = [];
  for (let turn = 0; turn < 3; turn++) for (let q = 0; q < 4; q++) {
    const p = blank(112, 78, 66, 68);
    const s = turn * 4 + q;
    const high = [44, 56, 50][turn] * (0.92 + 0.16 * h3(s, 1, 5)), over = [4, 22, 36][turn] + 5 * h3(s, 2, 5);
    for (let x = -64; x < 44; x++) {
      // its back, a long slope; past its top the lip hangs over what is hollow
      const back = high * cl(1 + x / 64) ** 1.7;
      if (x <= 0) for (let v = 0; v < back; v++) {
        const u = v / Math.max(1, back), m = n2(x * 0.09 + 3, v * 0.05 - x * 0.03, 20 + q);
        let t = 0.6 + m * 2.2 + u * 1.3 + (x > -14 ? 0.7 : 0);
        let c: RGB = WATER[cl(Math.floor(t), 0, 6)];
        const g = Math.exp(-((x + 14) ** 2) / 420) * Math.exp(-((u - 0.45) ** 2) / 0.12) * (0.5 + 0.8 * n2(x * 0.12, v * 0.09, 30 + q));
        if (g > 0.62) c = [198, 138, 48]; else if (g > 0.44) c = [138, 100, 44]; else if (g > 0.3) c = [70, 84, 56];
        put(p, x, -v, c, u < 0.06 ? 205 : 255);
      } else {
        const k = x / (over + 6);
        if (k < 1) {
          // the lip: thick at its root, thin and white at its end, bending down
          const top = high * (1 - 0.62 * k ** 2.2), th = lerp(15, 3, k) * (0.8 + 0.4 * n2(x * 0.3, 1, 40 + q));
          for (let v = top - th; v < top; v++) { const u = (top - v) / th; put(p, x, -v, k > 0.82 ? FOAM[u < 0.5 ? 2 : 1] : k > 0.6 && u < 0.5 ? FOAM[0] : WATER[cl(Math.floor(2.4 + k * 2 + n2(x * 0.2, v * 0.2, 60 + q) * 1.6 - u), 1, 5)]); }
          // (points of it falling)
          if (h3(x, s, 6) > 0.86) { const L = 4 + 15 * h3(x, s, 7) * (0.4 + k); for (let v = 0; v < L; v++) put(p, x, -(top - th) + v, v < L * 0.5 ? FOAM[2] : FOAM[1]); }
        }
        // its hollow face under it, dark, lit through from behind
        const face = high * 0.86 * cl(1 - x / 26) ** 0.7;
        for (let v = 0; v < face; v++) { const m = n2(x * 0.14, v * 0.11, 50 + q); const g = Math.exp(-((v / high - 0.4) ** 2) / 0.06) * (0.4 + m); if (!p.d[((Math.round(-v) + p.ay) * p.w + x + p.ax) * 4 + 3]) put(p, x, -v, g > 0.78 ? [176, 122, 40] : g > 0.6 ? [104, 88, 42] : WATER[cl(Math.floor(0.4 + m * 2.4), 0, 3)]); }
      }
      if (x > 8 && x < 36 && h3(x, s, 8) > 0.7) { const L = 2 + 5 * h3(x, s, 9); for (let v = 0; v < L; v++) put(p, x, -v, v > L - 2 ? FOAM[2] : FOAM[1], 230); }
    }
    if (q === 1) {
      const [fx, fy, k] = [-10, -high * 0.5, 1.05];
      for (let b = -14; b <= 14; b++) for (let a = -10; a <= 10; a++) {
        const u = a / k, v = b / k;
        if (Math.hypot(u / (v > 0 ? 6.6 - v * 0.22 : 7.2), v / 11.5) > 1) continue;
        const dark = Math.hypot((Math.abs(u) - 2.9) / 2, (v + 2) / 2.4) < 1 || Math.hypot(u / 2.6, (v - 6) / 3.6) < 1;
        const t = 3.6 - Math.abs(u) * 0.3 - (v > 3 ? 0.6 : 0) + (v < -5 ? 0.7 : 0);
        put(p, fx + a, fy + b, dark ? WATER[0] : t > 3 ? hex('#a9b483') : t > 2.2 ? hex('#7c9468') : hex('#46654f'));
      }
    }
    wave.push(p);
  }
  // WHAT HE FLINGS OUT OF HIS OWN BACK: a spear, a stake, a piece of a mast, as they fly (point down) and as they stand in the stone
  const bolt: Pic[] = [];
  const WOOD = ramp('#110e15 #32272a #4c3a34 #73563f #a88659'), IRON = ramp('#0e1119 #2a2c33 #704a33 #a9754a');
  for (let q = 0; q < 3; q++) {
    const p = blank(22, 92, 11, 88);
    const L = [82, 60, 72][q], w = [1, 3, 4][q];
    for (let v = 0; v < L; v++) for (let a = -w; a <= w; a++) {
      const x = a + Math.round(Math.sin(v * 0.05 + q) * 1.2);
      if (v < 12) { const r = q === 0 ? Math.max(0, 3.2 * Math.sin((v / 12) * Math.PI)) : (v / 12) * w; if (Math.abs(a) > r + 0.4) continue; put(p, x, -v, q === 0 ? IRON[a < 0 ? 3 : 1] : WOOD[a < 0 ? 4 : 2]); continue; }
      if (v > L - 7 && h3(a, v, q) > 0.5) continue;
      put(p, x, -v, WOOD[cl(Math.round(3.2 - ((a + w) / (2 * w)) * 2.6 + (h3(v >> 2, a, q) - 0.5) * 1.2), 0, 4)]);
    }
    if (q === 2) for (let v = 40; v < 66; v++) for (let a = 4; a < 10 - n2(v * 0.3, 1, 3) * 5; a++) put(p, a, -v, hex(a % 3 ? '#5f5650' : '#403a3f'));
    bolt.push(p);
  }
  // THE DROWNED, floating out of him: on their backs, on their faces, an arm up
  const men: Pic[] = [];
  for (let q = 0; q < 8; q++) men.push(paintInside({ only: true, bile: -99, gullet: 0, day: 1, men: [{ c: [q % 2 ? 26 : -26, -4, 0], face: (q % 4) * 1.1 - 1.6, tilt: (q % 2 ? -1 : 1) * (2.1 + 0.25 * h3(q, 1, 9)), seed: q + 1, arms: [h3(q, 2, 9), h3(q, 3, 9)], k: 1.05 }] }, 110, 80, 55, 44));
  return { eye, small, wave, bolt, men };
}
