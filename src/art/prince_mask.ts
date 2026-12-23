// THE PRINCE'S SECOND MASK (floor 17's entrance), GREAT: worn gilt outside, as it turns over in the air and comes at us; dark velvet, a seam and
// the edges of its two eye holes from the inside, as we look out through it. The same smile and the same eyes as the mask he wears
// (art/prince.ts maskSkin), carved here as a true relief. Nothing of the game imports this file.
import { Px } from '../engine/px';
import { hash } from './kit';
import { paintGreat, salute } from './prince_entrance';

type V3 = readonly [number, number, number];
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (a: number, b: number, v: number): number => {
  const k = cl01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const rgb = (c: string): V3 => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/** Gilt, from its cracks to its glint; the red clay under it, where it is worn; the velvet it is lined with; the black room's red. */
const GOLD = ['#1c0f06', '#3c260a', '#6c4c14', '#8a6519', '#a47c26', '#c09634', '#d6ae46', '#e8c866', '#f6e090', '#fff6cc'].map(rgb);
const CLAY = ['#210a07', '#3a130c', '#5a2114', '#7a3520', '#92482c'].map(rgb);
const NAP = ['#050308', '#0a0610', '#120b1a', '#1b1126', '#271834', '#372144'].map(rgb);
const REDS = ['#1a0506', '#340a0a', '#5c120f', '#8a1c14', '#b8301c', '#de5426', '#f79a4a'].map(rgb);

const set = (p: Px, x: number, y: number, c: V3, a = 255): void => {
  if (x < 0 || y < 0 || x >= p.w || y >= p.h) return;
  p.d.set([c[0], c[1], c[2], a], (y * p.w + x) * 4);
};
/** Smooth noise, 0 to 1. */
function noise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = sm(0, 1, x - xi);
  const v = sm(0, 1, y - yi);
  const q = (i: number, j: number): number => hash(xi + i, yi + j, seed);
  return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v;
}
const pick = (ramp: readonly V3[], k: number): V3 => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(k)))];

// =============================================================================================
// ITS RELIEF: y to its left (-1 to 1), z up (-1 to 1); how far it stands out

const bump = (d: number): number => (d >= 1 ? 0 : (1 - d * d) ** 2);
/** Inside an eye hole (under 1): almond, its outer corner turned up. */
export function eyeAt(y: number, z: number): number {
  const s = y < 0 ? -1 : 1;
  const ex = Math.abs(y) - 0.38;
  const ez = z - 0.17 - ex * 0.3;
  void s;
  return Math.hypot(ex / 0.23, ez / (0.125 * (1 - 0.35 * Math.min(1, Math.abs(ex) / 0.23) ** 2)));
}
/** Inside the smile (under 1): too wide, its corners turned hard up. */
function smileAt(y: number, z: number): number {
  const w = Math.abs(y) / 0.6;
  if (w >= 1) return 9;
  const mid = -0.47 + 0.62 * y * y + 0.1 * w ** 6;
  return Math.abs(z - mid) / (0.085 * (1 - w ** 2.4) + 0.012);
}
function stands(y: number, z: number): number {
  const a = Math.abs(y);
  const r2 = (y / 0.9) ** 2 + z ** 2;
  let h = 0.62 * Math.sqrt(Math.max(0, 1.04 - r2));
  // the brows, arched high; the hollows under them; the nose, long; the cheeks, pushed up round by the smile; the lips; the chin
  h += 0.1 * bump(Math.abs(z - (0.43 - 0.9 * (a - 0.36) ** 2)) / 0.1) * bump((a - 0.36) / 0.36);
  h -= 0.09 * bump(Math.hypot((a - 0.38) / 0.34, (z - 0.17) / 0.24));
  h += 0.27 * bump(a / (0.085 + 0.07 * cl01((0.3 - z) / 0.5))) * sm(0.4, -0.12, z) * sm(-0.3, -0.2, z);
  h += 0.1 * bump(Math.hypot((a - 0.5) / 0.27, (z + 0.13 - 0.12 * (a - 0.5)) / 0.21));
  const sl = smileAt(y, z);
  h += 0.05 * bump((sl - 1.7) / 1.4);
  h += 0.08 * bump(Math.hypot(y / 0.24, (z + 0.8) / 0.15));
  return h;
}
const inside = (y: number, z: number): boolean => (y / (0.88 - 0.16 * cl01(-z) ** 1.6)) ** 2 + z ** 2 < 1;

/** THE MASK IN THE AIR, `tall` dots from brow to chin; turned `yaw` about its upright, `pitch` over its brow, `roll` in the picture (degrees). Its back is velvet, a seam down the middle. */
export function greatMask(w: number, h: number, tall: number, yaw: number, pitch: number, roll: number): Px {
  const out = new Px(w, h);
  const zb = new Float32Array(w * h).fill(-1e9);
  const D = Math.PI / 180;
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw * D), Math.sin(yaw * D), Math.cos(pitch * D), Math.sin(pitch * D), Math.cos(roll * D), Math.sin(roll * D)];
  const S = tall / 2;
  // (its own: x to the picture's right, y up, d toward us)
  const turn = (x: number, y: number, d: number): V3 => {
    const x1 = x * cy + d * sy;
    const d1 = -x * sy + d * cy;
    const y2 = y * cp - d1 * sp;
    const d2 = y * sp + d1 * cp;
    return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, d2];
  };
  const step = 0.42 / S;
  const E = 0.012;
  const L = [-0.55, 0.62, 0.56];
  for (let z = -1; z <= 1; z += step)
    for (let y = -0.95; y <= 0.95; y += step) {
      if (!inside(y, z) || eyeAt(y, z) < 1 || smileAt(y, z) < 1) continue;
      const g = stands(y, z);
      const n0 = [-(stands(y + E, z) - stands(y - E, z)) / (2 * E), -(stands(y, z + E) - stands(y, z - E)) / (2 * E), 1];
      const m = Math.hypot(n0[0], n0[1], n0[2]);
      const n = turn(n0[0] / m, n0[1] / m, n0[2] / m);
      const front = n[2] > 0;
      const nl = (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) * (front ? 1 : -1);
      // (how near a hole or its rim: the edge is thick, and the gilt goes over it)
      const ey = eyeAt(y, z);
      const rim = 1 - ((y / (0.88 - 0.16 * cl01(-z) ** 1.6)) ** 2 + z ** 2);
      const edge = ey < 1.16 || smileAt(y, z) < 1.25 || rim < 0.05;
      let c: V3;
      if (front) {
        const nx = noise(y * 9 + 7, z * 9, 7801) * 0.6 + noise(y * 26, z * 26, 7802) * 0.4;
        const half = [L[0], L[1], L[2] + 1];
        const hm = Math.hypot(half[0], half[1], half[2]);
        const gl = Math.max(0, (n[0] * half[0] + n[1] * half[1] + n[2] * half[2]) / hm) ** 26;
        const k = 1.4 + 5.0 * Math.max(0, nl) + 2.6 * gl + (nx - 0.5) * 1.5 + (edge ? 0.9 : 0);
        c = pick(GOLD, k);
        // (worn through to the red clay where hands and years have rubbed it: the nose's end, the brows, the cheek, the rim)
        const rub = nx + 0.16 * bump(Math.hypot(y / 0.16, (z + 0.12) / 0.16)) + 0.13 * bump(Math.hypot((y + 0.55) / 0.3, (z + 0.1) / 0.3)) + 0.12 * cl01(1 - rim / 0.16);
        if (rub > 0.76) c = pick(CLAY, 0.8 + 3.6 * Math.max(0, nl));
        // (cracks as fine as hairs, from the left eye down and from the brow up)
        const cr1 = Math.abs(y + 0.45 + 0.1 * Math.sin(z * 9) + 0.04 * Math.sin(z * 31)) < 0.007 && z < 0.02 && z > -0.62;
        const cr2 = Math.abs(y - 0.2 - 0.16 * (z - 0.45) - 0.05 * Math.sin(z * 17)) < 0.006 && z > 0.44;
        if (cr1 || cr2) c = GOLD[0];
        // (the black room's red, along the side away from the light)
        const red = cl01(n[0] * 0.95 - n[2] * 0.42 - 0.12);
        if (red > 0.3 && !cr1 && !cr2) c = pick(REDS, 1.4 + red * 4.6);
      } else {
        c = pick(NAP, 1.2 + 3.4 * Math.max(0, nl) + (hash(Math.round(y * 200), Math.round(z * 200), 7803) - 0.5));
        if (Math.abs(y) < 0.014 && Math.floor(z * 26) % 2) c = GOLD[3];
        if (edge) c = pick(GOLD, 3 + 3 * Math.max(0, nl));
      }
      // (thick: the back of it a little behind)
      for (const back of front ? [0, 0.05] : [0.05, 0]) {
        const p = turn(y, z, g - back);
        const X = Math.round(w / 2 + p[0] * S);
        const Y = Math.round(h / 2 - p[1] * S);
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) {
          const x = X + dx;
          const yy = Y + dy;
          if (x < 0 || yy < 0 || x >= w || yy >= h || p[2] - (dx + dy) * 0.002 <= zb[yy * w + x]) continue;
          zb[yy * w + x] = p[2] - (dx + dy) * 0.002;
          set(out, x, yy, back === 0 ? c : pick(GOLD, 2));
        }
      }
    }
  return out;
}

// =============================================================================================
// FROM THE INSIDE

export const INSIDE = { w: 720, h: 300 } as const;
const EYE = { x: 152, y: 2, a: 128, b: 74 } as const;
/** How far into an eye hole a dot is (0 its middle, 1 its edge), and which one; from inside. */
function hole(x: number, y: number): number {
  const ex = Math.abs(x - INSIDE.w / 2) - EYE.x;
  const ey = -(y - INSIDE.h / 2) - EYE.y - ex * 0.17;
  const k = Math.min(1, Math.abs(ex) / EYE.a);
  // (fuller toward the nose, drawn out to a point at its outer, upper corner)
  const b = EYE.b * (1 - 0.62 * k ** 2.6) * (ex > 0 ? 1 : 1 - 0.1 * k);
  return Math.hypot(ex / EYE.a, ey / b);
}
/** THE MASK FROM INSIDE: black velvet, its nap catching what light comes in at the eyes; the hollow of the nose between them; a seam sewn down the middle and a sewn binding round each eye; the thickness of the worn gilt at each hole's edge. */
export function insideOut(): Px {
  const { w, h } = INSIDE;
  const p = new Px(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const q = hole(x, y);
      if (q < 0.93) continue;
      const cx = x - w / 2;
      const a = Math.abs(cx);
      const sd = cx < 0 ? -1 : 1;
      const ang = Math.atan2(-(y - h / 2) - EYE.y, a - EYE.x);
      if (q < 1.06) {
        // the edge: the shell's own thickness, gilt, lit from outside: brightest underneath and at the inner side, worn in nicks to the clay
        const under = 0.5 - 0.5 * Math.sin(ang);
        const nk = noise(ang * 7 + sd * 9, q * 20, 7811);
        const nick = nk > 0.72 && q < 1.02;
        if (q < 0.945 + 0.02 * noise(ang * 16 + sd, 3, 7812)) {
          set(p, x, y, pick(GOLD, 5.5 + 3.9 * under));
          continue;
        }
        const k = 1.6 + 5.4 * under * (1.06 - q) / 0.12 + nk * 1.6;
        set(p, x, y, nick ? pick(CLAY, 1 + 3 * under) : pick(GOLD, k));
        continue;
      }
      // the velvet: how much of the light from the nearer hole grazes it
      const far = q - 1.06;
      let lit = 0.12 + Math.exp(-far * 1.7) * (0.6 + 0.45 * Math.max(0, -Math.sin(ang)) + 0.25 * Math.max(0, Math.cos(ang) * -1));
      // (the nose's hollow: its two walls turned to the eyes, its depth black)
      const z = -(y - h / 2);
      const nw = 20 + 26 * cl01((60 - z) / 190);
      if (z < 92) {
        const wall = a / nw;
        const fade = sm(92, 40, z);
        if (wall < 1) lit = lit * (1 - 0.86 * fade) + 0.16 * wall ** 3 * fade;
        else if (wall < 1.4) lit += 0.42 * fade * (1 - (wall - 1) / 0.4);
      }
      // (the brow's hollow over each eye, the cheeks' under)
      lit += 0.1 * bump(Math.hypot((a - EYE.x) / 170, (z + 118) / 46));
      lit *= 1 - 0.8 * sm(230, 350, a);
      const nap = (noise(x / 5, y / 9, 7813) - 0.5) * 0.9 + (hash(x, y, 7814) - 0.5) * 0.9;
      const k = 0.5 + lit * 5.4 + 0.7 * Math.sin(a * 0.05 + z * 0.012 + noise(x / 40, y / 60, 7815) * 5) * (0.35 + lit) + nap * (0.25 + lit);
      let c = pick(NAP, k);
      // the binding round each eye: a roll of cloth, sewn over with thread
      if (q > 1.075 && q < 1.17) {
        const over = Math.sin(((q - 1.075) / 0.095) * Math.PI);
        c = pick(NAP, 1 + 3.6 * over * (0.45 + 0.55 * lit * 1.6) + nap * 0.4);
        const st = ang * 7;
        if (Math.abs(st - Math.round(st)) < 0.27 && Math.abs(q - 1.135) < 0.011) c = pick(GOLD, 1.9 + 3 * lit);
      }
      // the seam down the middle: two folds drawn together, cross-stitched
      if (a < 9 && z > -h) {
        const fold = a < 1 ? 0 : a < 4 ? 2.6 : 1.4;
        c = pick(NAP, fold + lit * 1.4 + 0.5 * sm(-80, 100, z));
        const t = ((y + (cx < 0 ? 0 : 0)) % 15 + 15) % 15;
        if (Math.abs(t - 7 - cx * 0.75) < 1.1 && a < 6.5) c = pick(GOLD, 2.2 + 1.2 * sm(-60, 90, z));
      }
      set(p, x, y, c);
    }
  return p;
}

/** WHAT WE SEE THROUGH IT: the black room, its tall window red, and him, close, his rapier raised to his mask. */
export function throughIt(): Px {
  const { w, h } = INSIDE;
  const p = new Px(w, h);
  const wx = 196;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      // the wall's black velvet, hung in folds; the window's red on the folds near it
      const f = Math.sin(x * 0.11 + 1.3 * Math.sin(x * 0.031)) * 0.5 + 0.5;
      const d = Math.abs(x - wx);
      const near = Math.exp(-Math.max(0, d - 44) / 70);
      let c = pick(NAP, 1.1 + 2.2 * f + (hash(x, y, 7821) - 0.5) * 0.7);
      if (near * f > 0.13) c = pick(REDS, 0.3 + near * f * 3.2 + (hash(x, y, 7822) - 0.5) * 0.5);
      // the window: a tall pointed arch, its scarlet panes leaded in diamonds, the fire behind it
      const top = 44 + 46 * (1 - Math.sqrt(Math.max(0, 1 - (d / 46) ** 1.7)));
      if (d < 46 && y > top) {
        const lead = Math.abs(((x + y * 0.62) % 21) - 10.5) > 9.4 || Math.abs(((x - y * 0.62 + 2100) % 21) - 10.5) > 9.4;
        const fire = Math.exp(-(((x - wx) / 34) ** 2) - ((y - 168) / 88) ** 2);
        c = d > 40 || y < top + 6 ? pick(REDS, 1 + 1.4 * (1 - d / 60)) : lead ? REDS[1] : pick(REDS, 3 + 3.7 * fire + (hash(Math.floor((x + y * 0.62) / 21), Math.floor((x - y * 0.62 + 2100) / 21), 7823) - 0.5) * 1.5);
      }
      set(p, x, y, c);
    }
  const K = 5;
  const can = { w: 380, h: 520, ax: 190, ay: 440 };
  const him = paintGreat(salute(), { fling: 0, armed: true }, -52, K, can);
  // (his mask in the middle of the right eye)
  const [ox, oy] = [w / 2 + EYE.x - can.ax - 4, h / 2 - (can.ay - 70 * K) - 18];
  for (let y = 0; y < can.h; y++) for (let x = 0; x < can.w; x++) {
    const i = (y * can.w + x) * 4;
    if (him.d[i + 3]) set(p, x + ox, y + oy, [him.d[i], him.d[i + 1], him.d[i + 2]]);
  }
  return p;
}

/** THE WINDOW'S LIGHT ON THE FLOOR (the game's own floor: 32 across and 16 down to a tile each way): the tall pointed window laid out long over the boards from the wall's foot, its leads the shadows in it. Its anchor (`ax`, `ay`) is the window's foot. */
export const POOL = { w: 420, h: 260, ax: 300, ay: 20, long: 7.4, half: 1.15 } as const;
export function windowLight(): Px {
  const { w, h, ax, ay, long, half } = POOL;
  const p = new Px(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const X = x + 0.5 - ax;
      const Y = y + 0.5 - ay;
      const u = (X / 32 + Y / 16) / 2;
      const v = (Y / 16 - X / 32) / 2;
      if (v < 0.15 || v > long) continue;
      // (it widens as it goes; its far end the arch's point)
      const wide = half * (0.72 + 0.28 * (v / long)) * (v > long - 2.2 ? Math.sqrt(Math.max(0, 1 - ((v - long + 2.2) / 2.2) ** 2)) : 1);
      const e = Math.abs(u) / Math.max(0.01, wide);
      if (e > 1) continue;
      const a1 = u * 2.6 + v * 1.1;
      const a2 = u * 2.6 - v * 1.1;
      const lead = Math.abs(a1 - Math.round(a1)) < 0.085 || Math.abs(a2 - Math.round(a2)) < 0.085 || e > 0.93;
      const k = (1 - 0.45 * (v / long)) * (1 - 0.3 * e * e) + (noise(x / 9, y / 5, 7831) - 0.5) * 0.22;
      const c = lead ? REDS[1] : pick(REDS, 2.1 + 3.1 * k);
      set(p, x, y, c, Math.round(lead ? 120 : 215 * Math.min(1, 0.35 + 0.75 * k)));
    }
  return p;
}
