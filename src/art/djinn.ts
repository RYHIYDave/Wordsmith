// THE FIRE DJINN, the boss of the oasis town: living fire and black smoke down to a lamp's spout, and THE WHOLE BAZAAR WORN: brass trays
// for a breastplate and shoulders, a copper kettle for one fist and a brazier for the other, a hundred little lamps on chains, a burning
// carpet for a cloak, a turban of every scarf on the street; a white-hot grin.
//
// Set down in his own measure: `a` to the picture's right, `b` toward the eye, `z` up, tiles; he is turned by TURN toward the picture's
// left. His own fire is the enemy's, pink burning to gold (art rulebook, Colour).

import { World, box, clamp, egg, hex, melt, rnd, rod, step, vn, vn3 } from './oasis_trace';
import type { Paint, RGB, Shape } from './oasis_trace';
import { DYE, EMBERS, PINKS, brass, carpet } from './oasis_pieces';

type V = readonly [number, number, number];
const R2 = Math.SQRT1_2;
const TURN = 0.36;
/** How much bigger than his own measure he stands: about 400 picture pixels from the spout to the turban, seven heroes. */
const BIG = 1.27;
const HOT = [...PINKS];
const SMOKE = hex('#3a2a4c');
const mul = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];
const unit = (v: V): V => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };

export function djinn(W: World, cx: number, cy: number): void {
  const ct = Math.cos(TURN), st = Math.sin(TURN);
  /** the world's point in his measure, and back */
  const into = (x: number, y: number): [number, number] => { const a = ((x - cx - y + cy) * R2) / BIG, b = ((x - cx + y - cy) * R2) / BIG; return [a * ct + b * st, -a * st + b * ct]; };
  const up = (z: number): number => 1 + (z - 1) / BIG;
  const out = (a: number, b: number, z: number): V => { const A = (a * ct - b * st) * BIG, B = (a * st + b * ct) * BIG; return [cx + (A + B) * R2, cy + (B - A) * R2, 1 + (z - 1) * BIG]; };
  const own = (f: Shape): Shape => (x, y, z) => { const [a, b] = into(x, y); return f(a, b, up(z)) * BIG; };
  const add = (c: V, r0: number, u0: number, d0: number, f: Shape, m: Paint): void => { const [x, y, z] = out(...c), r = r0 * BIG; W.next().add([x - r, y - r, z - d0 * BIG, x + r, y + r, z + u0 * BIG], own(f), (o, X, Y, Z, nx, ny, nz) => m(o, X, Y, up(Z), nx, ny, nz)); };

  // --- his fire ---
  const fire = (hotter: number, licks: number): Paint => (o, x, y, z, nx, ny, nz) => {
    const [a, b] = into(x, y);
    const [na, nb] = [((nx - ny) * R2) * ct + ((nx + ny) * R2) * st, -((nx - ny) * R2) * st + ((nx + ny) * R2) * ct];
    const face = nb * 0.62 + nz * 0.5 - na * 0.28;
    const n = vn3(a * 3.4 + 0.7 * Math.sin(z * 2.2), b * 3.4, z * 1.15, 91), m = vn3(a * 6, b * 6, z * 2.8, 92);
    const v = 0.05 + 0.5 * face + 1.05 * (n - 0.5) + 0.42 * (m - 0.5) + hotter;
    if (v < 0.06) { o.e = hex('#3a0c38'); return; }
    o.e = HOT[Math.min(5, Math.floor(v * 6.2))];
    if (nz > -0.1 && m > 1 - licks) o.fire = 4;
  };
  const tail = (t: number): V => [-0.72 * (1 - t) ** 3 + 0.62 * Math.sin(t * 5.6) * t ** 0.6 * (1 - t) ** 0.7, 0.34 * Math.cos(t * 5.6) * (1 - t) * t - 0.1 * t, 1.46 + 2.4 * t];
  add([0, 0, 3.6], 2.3, 3.2, 2.7, (a, b, z) => {
    const wob = 0.1 * (vn3(a * 2.4, b * 2.4, z * 1.5, 95) - 0.5);
    let d = 9;
    if (z < 4.4) {
      for (let i = 0; i < 9; i++) { const p = tail(i / 9), q = tail((i + 1) / 9); const r0 = 0.09 + 0.75 * (i / 9) ** 1.5, r1 = 0.09 + 0.75 * ((i + 1) / 9) ** 1.5; d = Math.min(d, rod(a, b, z, p[0], p[1], p[2], q[0], q[1], q[2], r0, r1)); }
      const an = Math.atan2(b, a);
      d += 0.13 * Math.sin(an * 3 + z * 5.2) * clamp((z - 1.2) / 1.2);
    }
    const belly = egg(a, b - 0.12, z - 4.05, 0.98, 0.84, 0.8), chest = egg(a, b, z - 4.95, 1.42, 0.92, 0.86);
    const sh = Math.min(egg(a + 1.42, b, z - 5.42, 0.66, 0.6, 0.56), egg(a - 1.42, b, z - 5.3, 0.66, 0.6, 0.56));
    const neck = rod(a, b, z, 0, 0.1, 5.4, -0.05, 0.42, 6.1, 0.52, 0.36);
    d = melt(melt(melt(d, belly, 0.4), chest, 0.35), melt(sh, neck, 0.2), 0.3);
    return (d + wob) * 0.8;
  }, fire(0.1, 0.55));
  // the arms: one flung up behind the kettle, one low and wide behind the brazier
  const arm = (s: V, e: V, w: V): Shape => (a, b, z) => (melt(melt(rod(a, b, z, ...s, ...e, 0.42, 0.33), egg(a - (s[0] * 0.45 + e[0] * 0.55), b - (s[1] * 0.45 + e[1] * 0.55), z - (s[2] * 0.45 + e[2] * 0.55) - 0.06, 0.48, 0.42, 0.42), 0.2), melt(rod(a, b, z, ...e, ...w, 0.4, 0.23), egg(a - e[0], b - e[1], z - e[2], 0.38, 0.38, 0.38), 0.15), 0.16) + 0.08 * (vn3(a * 3, b * 3, z * 1.8, 96) - 0.5)) * 0.8;
  const KF: V = [-2.55, 0.95, 7.35], KE: V = [-2.75, 0.1, 6.0], BF: V = [3.25, 1.15, 4.65], BE: V = [2.75, -0.15, 4.1];
  add([-2.1, 0.4, 6.3], 1.7, 1.5, 1.6, arm([-1.5, 0, 5.45], KE, [KF[0], KF[1] - 0.1, KF[2] - 0.25]), fire(0.1, 0.62));
  add([2.4, 0.3, 4.7], 1.8, 1.4, 1.4, arm([1.5, 0, 5.3], BE, [BF[0] - 0.1, BF[1] - 0.15, BF[2] - 0.05]), fire(0.1, 0.62));

  // --- the fists ---
  const copper: Paint = (o, x, y, z, nx, ny, nz) => { brass(o, x, y, z, nx, ny, nz); o.c = [1.05, 0.72, 0.62]; };
  add(KF, 1.5, 1.2, 1.2, (a, b, z) => {
    const p = a - KF[0], q = b - KF[1], h = z - KF[2];
    // (leaned forward over his fist, its spout toward whom he means it for)
    const A = p * 0.9 + h * 0.43, H = -p * 0.43 + h * 0.9;
    const pot = egg(A, q, H, 0.86, 0.86, 0.72);
    const foot = Math.max(Math.hypot(A, q) - 0.5, Math.abs(H + 0.66) - 0.1) * 0.8;
    const spout = Math.min(rod(A, q, H, -0.62, 0.14, -0.05, -1.12, 0.25, 0.22, 0.24, 0.15), rod(A, q, H, -1.12, 0.25, 0.22, -1.32, 0.3, 0.6, 0.15, 0.1));
    const lid = Math.min(egg(A, q, H - 0.68, 0.46, 0.46, 0.16), egg(A, q, H - 0.92, 0.12, 0.12, 0.12));
    const grip = Math.max(Math.hypot(Math.hypot(A - 0.1, H - 0.5) - 0.86, q) - 0.06, -H + 0.45) * 0.9;
    return Math.min(pot, foot, spout, lid, grip) * 0.9;
  }, (o, x, y, z, nx, ny, nz) => { copper(o, x, y, z, nx, ny, nz); const [a] = into(x, y), H = -(a - KF[0]) * 0.43 + (z - KF[2]) * 0.9; if (Math.abs(H) < 0.045 || Math.abs(H - 0.3) < 0.025) o.c = [0.6, 0.38, 0.4]; });
  add(BF, 1.3, 1.5, 0.9, (a, b, z) => {
    const p = a - BF[0], q = b - BF[1], h = z - BF[2], r = Math.hypot(p, q);
    const bowl = Math.max(Math.abs(egg(p, q, h - 0.42, 0.95, 0.95, 0.75)) - 0.055, h - 0.42);
    const rim = Math.hypot(r - 0.95, h - 0.42) - 0.075;
    const an = Math.atan2(q, p), k = Math.round((an / Math.PI) * 1.5) / 1.5 * Math.PI, u = p * Math.cos(k) + q * Math.sin(k), v = -p * Math.sin(k) + q * Math.cos(k);
    return Math.min(bowl, rim, rod(u, v, h, 0.4, 0, -0.2, 0.66, 0, -0.68, 0.075), Math.hypot(Math.hypot(u - 1.12, h - 0.3) - 0.13, v) - 0.035) * 0.8;
  }, brass);
  add([BF[0], BF[1], BF[2] + 0.4], 1, 0.7, 0.3, (a, b, z) => (egg(a - BF[0], b - BF[1], z - BF[2] - 0.42, 0.86, 0.86, 0.34) + 0.16 * (vn3(a * 4, b * 4, z * 4, 97) - 0.4)) * 0.7, (o, x, y, z) => { const n = vn3(x * 5, y * 5, z * 5, 98); if (n < 0.36) { o.e = hex('#4a1030'); return; } o.fire = 4; o.e = HOT[n < 0.5 ? 2 : n < 0.68 ? 3 : 4]; });

  // --- the brass he wears ---
  const plate = (c: V, n0: V, r: number, deep: number): void => {
    const n = unit(n0);
    add(c, r + 0.15, r + 0.15, r + 0.15, (a, b, z) => {
      const p = a - c[0], q = b - c[1], s = z - c[2], h = p * n[0] + q * n[1] + s * n[2], k = Math.sqrt(Math.max(0, p * p + q * q + s * s - h * h));
      return Math.max(Math.abs(h + deep * (k / r) ** 2 - (k > r * 0.86 ? (k - r * 0.86) * 0.9 : 0)) * 0.8 - 0.04, k - r);
    }, (o, x, y, z, nx, ny, nz) => {
      brass(o, x, y, z, nx, ny, nz);
      const [a, b] = into(x, y), p = a - c[0], q = b - c[1], s = z - c[2], h = p * n[0] + q * n[1] + s * n[2], k = Math.sqrt(Math.max(0, p * p + q * q + s * s - h * h)) / r;
      const an = Math.atan2(s, p - q * 0.2);
      if (Math.abs(k - 0.84) < 0.028 || Math.abs(k - 0.46) < 0.026 || Math.abs(k - 0.2) < 0.03) o.c = [0.5, 0.42, 0.5];
      else if (k > 0.5 && k < 0.8 && Math.abs(k - 0.65) < 0.12 * Math.abs(Math.sin(an * 6))) o.c = [0.72, 0.58, 0.6];
    });
  };
  plate([0.05, 0.98, 4.72], [-0.02, 1, 0.3], 0.86, 0.16);
  for (let i = -2; i < 3; i++) plate([i * 0.42, 0.93 - 0.07 * i * i, 3.62 + 0.03 * i * i], [i * 0.36, 1, 0.1], 0.27, 0.05);
  plate([-1.72, 0.22, 5.86], [-0.62, 0.42, 0.9], 0.86, 0.26); plate([-2.02, 0.42, 5.38], [-0.9, 0.6, 0.35], 0.6, 0.16);
  plate([1.72, 0.22, 5.76], [0.62, 0.5, 0.9], 0.88, 0.26); plate([2.08, 0.4, 5.22], [0.85, 0.7, 0.4], 0.62, 0.16);

  // --- the lamps on their chains ---
  const jewel = (c: V, s: number, k: number): void => {
    const g = [hex('#ffc860'), hex('#ffb050'), HOT[3], hex('#ffe090')][k % 4];
    W.next();
    const [x, y, z] = out(...c);
    W.add([x - s, y - s, z - s * 1.8, x + s, y + s, z + s * 1.8], (X, Y, Z) => Math.min(egg(X - x, Y - y, Z - z, s * 0.8, s * 0.8, s), rod(X, Y, Z, x, y, z + s * 0.8, x, y, z + s * 1.6, s * 0.5, s * 0.12)), (o, X, Y, Z, nx, ny, nz) => { if (Z > z + s * 0.62 || Z < z - s * 0.7) brass(o, X, Y, Z, nx, ny, nz); else o.e = nx + ny > 1.22 ? hex('#fffae0') : g; });
    W.glows.push([x, y, z, 20, 1]);
  };
  const chain = (p: V, q: V, sag: number, out_: number, n: number, k: number): void => {
    const at = (t: number): V => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + out_ * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t - sag * 4 * t * (1 - t)];
    const N = 12;
    for (let i = 0; i < N; i++) {
      const u = at(i / N), v = at((i + 1) / N), m: V = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2], r = Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) / 2 + 0.08;
      add(m, r, r, r, (a, b, z) => rod(a, b, z, ...u, ...v, 0.038), brass);
    }
    for (let i = 0; i < n; i++) { const c = at((i + 0.5) / n); jewel([c[0], c[1] + 0.03, c[2] - 0.17], 0.095 + 0.03 * rnd(i, k, 3), i + k); }
  };
  chain([-1.35, 0.75, 5.7], [1.3, 0.77, 5.65], 1.0, 0.5, 13, 1);
  chain([-1.62, 0.72, 5.3], [1.62, 0.74, 5.2], 1.62, 0.52, 17, 2);
  chain([-1.0, 0.72, 3.66], [1.0, 0.74, 3.62], 0.42, 0.45, 9, 4);
  chain([-1.95, 0.75, 5.6], [-2.95, 0.55, 6.1], 0.42, 0.1, 6, 5); chain([2.0, 0.8, 5.5], [3.0, 0.4, 4.35], 0.4, 0.2, 6, 6);

  // --- his cloak, a carpet, alight along its foot ---
  const back = (a: number, z: number): number => -1.0 - 0.2 * Math.abs(a) * 0.4 + 0.22 * Math.sin(a * 2.3 + z * 0.9) - 0.34 * (5.6 - z) * 0.45;
  const side = (z: number): number => 0.16 * (5.6 - z);
  const eaten = (a: number, z: number): number => 2.0 + 0.55 * Math.sin(a * 1.7 + 1) + 1.3 * (vn(a * 1.6, z * 1.2, 101) - 0.5) + 0.4 * (vn(a * 5, z * 4, 102) - 0.5) - z;
  add([0.3, -1.4, 3.6], 4.3, 2.3, 2.6, (a, b, z) => {
    const u = a - side(z), half = 2.0 + 0.42 * (5.7 - z);
    return Math.max(Math.abs(b - back(a, z)) * 0.7 - 0.035, Math.abs(u) - half, z - 5.75 - 0.1 * Math.sin(a * 3), eaten(a, z) * 0.6) * 0.8;
  }, (o, x, y, z) => {
    const [a] = into(x, y), q = eaten(a, z);
    o.two = true;
    if (q > -0.1) { o.e = q > -0.04 ? HOT[4] : HOT[3]; if (vn(a * 4, 1, 5) > 0.4) o.fire = 4; return; }
    if (q > -0.18) { o.e = HOT[1]; return; }
    if (q > -0.36) { o.c = [0.2, 0.1, 0.16]; return; }
    o.c = carpet(clamp((a - side(z) + 3.3) / 6.6) * 3.9, (5.75 - z) * 1.02, 3.9, 6, 16); o.lift = 0.12;
  });

  // --- the head: a face of black smoke, a grin of white-hot fire ---
  const HX = -0.2, HB = 0.86, HZ = 6.3, HS = 1.2;
  add([HX, HB, HZ], 1.3, 1.1, 1.55, (a, b, z) => {
    const p = (a - HX) / HS, q = (b - HB) / HS, h = (z - HZ) / HS;
    const skull = egg(p, q, h, 0.72, 0.66, 0.78), jaw = egg(p, q - 0.16, h + 0.46, 0.62, 0.56, 0.42), nose = rod(p, q, h, 0, 0.58, 0.1, -0.01, 0.7, -0.1, 0.09, 0.12);
    const brow = Math.min(rod(p, q, h, -0.1, 0.62, 0.24, -0.5, 0.46, 0.42, 0.11, 0.08), rod(p, q, h, 0.1, 0.62, 0.24, 0.5, 0.46, 0.42, 0.11, 0.08));
    const ear = Math.min(egg(p + 0.74, q, h, 0.1, 0.14, 0.24), egg(p - 0.74, q, h, 0.1, 0.14, 0.24));
    return melt(melt(melt(skull, jaw, 0.18), nose, 0.07), Math.min(brow, ear), 0.05) * 0.85;
  }, (o, x, y, z, nx, ny, nz) => {
    const [a, b] = into(x, y), p = (a - HX) / HS, q = (b - HB) / HS, h = (z - HZ) / HS;
    if (q > 0.1) {
      // the grin: a wide crescent up to the cheekbones, its teeth white-hot
      const mid = -0.5 + 0.62 * p * p, w = 0.62, open = 0.29 * Math.sqrt(Math.max(0, 1 - (p / w) ** 2)) * (1 + 0.15 * p);
      const g = Math.abs(h - mid) - open;
      if (Math.abs(p) < w && g < 0) { const tooth = Math.abs(((p * 5.2 + 40) % 1) - 0.5) > 0.42 || Math.abs(h - mid) < 0.022; o.e = tooth ? HOT[2] : g < -0.045 ? hex('#fffdf0') : HOT[4]; return; }
      if (Math.abs(p) < w + 0.05 && g < 0.06) { o.e = HOT[1]; return; }
      const ex = Math.abs(p + 0.01) - 0.3, ez = h - 0.12 - 0.42 * ex, eye = (ex / 0.19) ** 2 + (ez / 0.095) ** 2;
      if (eye < 1) { o.e = eye < 0.45 ? hex('#fffdf0') : HOT[4]; return; }
      if (eye < 1.7) { o.e = HOT[2]; return; }
    }
    const bl = Math.abs(h - 0.31 - 0.3 * (Math.abs(p) - 0.3)); if (q > 0.2 && Math.abs(p) > 0.08 && Math.abs(p) < 0.62 && bl < 0.065) { o.e = bl < 0.03 ? HOT[4] : HOT[2]; o.fire = 2; return; }
    const v = 0.5 * nz + 0.35 * ((ny - nx) * R2) + 0.5 * (vn3(a * 4, b * 4, z * 3, 103) - 0.5);
    o.e = v > 0.5 ? hex('#6c2054') : v > 0.24 ? hex('#401440') : hex('#220c2a');
  });
  // moustache and beard of flame
  for (const s of [-1, 1]) add([HX + s * 0.5, HB + 0.9, HZ - 0.3], 1.0, 0.75, 0.65, (a, b, z) => { const p = ((a - HX) * s) / HS, q = (b - HB) / HS, h = (z - HZ) / HS; return Math.min(rod(p, q, h, 0.03, 0.7, -0.17, 0.36, 0.66, -0.2, 0.06, 0.07), rod(p, q, h, 0.36, 0.66, -0.2, 0.72, 0.46, -0.02, 0.07, 0.05), rod(p, q, h, 0.72, 0.46, -0.02, 0.8, 0.46, 0.26, 0.05, 0.015)) * 0.9; }, (o, _x, _y, z, _nx, _ny, nz) => { o.e = nz > 0.1 ? HOT[4] : HOT[z > HZ - 0.3 ? 3 : 2]; });
  add([HX, HB + 0.6, HZ - 1.25], 1.1, 0.75, 1.05, (a, b, z) => { const p = (a - HX) / HS, q = (b - HB) / HS, h = (z - HZ) / HS; return (melt(egg(p, q - 0.3, h + 0.88, 0.46, 0.34, 0.26), melt(rod(p, q, h, 0, 0.4, -0.95, -0.1, 0.52, -1.2, 0.25, 0.12), rod(p, q, h, -0.1, 0.52, -1.2, -0.3, 0.7, -1.36, 0.12, 0.03), 0.08), 0.15) + 0.05 * Math.sin(p * 16 + h * 5)) * 0.8; }, (o, x, y, z, _x, _y, nz) => { const v = vn3(x * 7, y * 7, z * 3, 104) * 0.7 + 0.3 * nz - 0.28 * (HZ - 1.0 - z); o.e = HOT[v > 0.62 ? 5 : v > 0.42 ? 4 : v > 0.2 ? 3 : 2]; });
  for (const s of [-1, 1]) add([HX + s * 0.86, HB, HZ - 0.42], 0.3, 0.35, 0.35, (a, b, z) => Math.hypot(Math.hypot(a - HX - s * 0.84, z - HZ + 0.42) - 0.19, b - HB) - 0.045, brass);

  // --- the turban: every scarf on the street, wound round and round ---
  const TX = -0.1, TB = 0.3, TZ = 7.24;
  add([TX, TB, TZ], 1.6, 1.4, 0.8, (a, b, z) => {
    const p = a - TX, q = b - TB, h = z - TZ - 0.12 * (a - TX), an = Math.atan2(q, p);
    const big = egg(p, q, h, 1.2, 0.98, 0.66), top = egg(p - 0.14, q + 0.1, h - 0.6, 0.86, 0.74, 0.56);
    const wind = (h + 0.42 * Math.sin(an + 2.6 + h) + 0.12 * Math.sin(an * 2)) * 4.2;
    return (melt(big, top, 0.14) - 0.06 * Math.abs(Math.sin(wind * Math.PI))) * 0.72;
  }, (o, x, y, z) => {
    const [a, b] = into(x, y), p = a - TX, q = b - TB, h = z - TZ - 0.12 * p, an = Math.atan2(q, p);
    const wind = (h + 0.42 * Math.sin(an + 2.6 + h) + 0.12 * Math.sin(an * 2)) * 4.2, k = Math.floor(wind), f = wind - k;
    const c = DYE[(((k * 5 + 2) % 7) + 7) % 7];
    o.two = true; o.lift = 0.3 - (f < 0.14 ? 0.26 : 0);
    const pat = ((an * 5 + k) % 1 + 1) % 1;
    o.c = k % 3 === 0 && Math.abs(f - 0.55) < 0.12 ? DYE[1] : k % 3 === 1 && pat < 0.2 && f > 0.35 && f < 0.75 ? DYE[3] : f > 0.86 ? mul(c, 1.2) : c;
  });
  // the jewel in it: a brass boss with a coal behind it, a plume of fire
  plate([TX - 0.02, TB + 1.0, TZ + 0.16], [0, 1, 0.25], 0.3, 0.05);
  add([TX, TB + 1.06, TZ + 0.18], 0.25, 0.25, 0.25, (a, b, z) => egg(a - TX + 0.02, b - TB - 1.06, z - TZ - 0.17, 0.15, 0.1, 0.17), (o, x, y, z, nx, ny, nz) => { o.e = nz > 0.4 ? HOT[5] : HOT[2]; });
  // loose ends of scarves, streaming off behind him
  for (const [i, L] of [[0, 2.5], [1, 2.0], [2, 1.6]]) {
    const c = DYE[[0, 2, 1][i]], z0 = TZ + 0.1 - i * 0.22;
    add([TX + 1.1 + L / 2, TB - 0.5, z0], L / 2 + 0.5, 0.9, 0.9, (a, b, z) => { const u = a - TX - 0.95, t = u / L; return Math.max(Math.abs(b - TB + 0.45 + 0.24 * Math.sin(u * 2.4 + i)) * 0.75 - 0.03, Math.abs(z - z0 - 0.34 * Math.sin(u * 2.1 + i * 1.7) - 0.16 * u) - 0.17 * (1 - t * 0.5) - 0.02, -u, u - L) * 0.7; }, (o, x, y, z) => { const [a] = into(x, y); o.two = true; o.lift = 0.22; o.c = Math.floor((a + z * 0.3) * 4) % 4 === 0 ? DYE[3] : c; });
  }

  // --- the smoke of him ---
  const plume = (path: V[], r0: number, r1: number, s: number): void => {
    const n = path.length - 1, mid = path[n >> 1], far = Math.max(...path.map((q) => Math.hypot(q[0] - mid[0], q[1] - mid[1], q[2] - mid[2]))) + r1 * 1.4;
    add(mid, far, far, far, (a, b, z) => {
      let d = 9;
      for (let i = 0; i < n; i++) d = Math.min(d, rod(a, b, z, ...path[i], ...path[i + 1], r0 + ((r1 - r0) * i) / n, r0 + ((r1 - r0) * (i + 1)) / n));
      if (d > 0.7) return d - 0.45;
      return (d + 0.62 * (0.5 - vn3(a * 2.3, b * 2.3, z * 2.0, s)) + 0.26 * (0.5 - vn3(a * 5.5, b * 5.5, z * 5, s + 1)) + 0.1) * 0.5;
    }, (o, x, y, z, nx, ny, nz) => { o.two = true; const v = vn3(x * 2.4, y * 2.4, z * 2.4, s + 2) + 0.4 * nz + 0.2 * ((ny - nx) * R2); o.e = v > 0.95 ? hex('#5c4878') : v > 0.66 ? hex('#42305c') : v > 0.3 ? hex('#2a1c42') : hex('#6a1e54'); });
  };
  plume([[1.0, -1.2, 5.7], [1.7, -1.6, 6.4], [2.1, -1.8, 7.1], [3.0, -2.0, 7.6], [3.7, -2.0, 7.7]], 0.25, 0.62, 111);
  plume([[-1.1, -1.1, 5.8], [-1.35, -1.5, 6.6], [-0.9, -1.7, 7.4], [-1.5, -1.8, 8.0]], 0.2, 0.45, 115);
  plume([[0.25, 0.4, 1.15], [0.75, 0.1, 1.5], [0.6, -0.5, 1.95], [-0.2, -0.65, 2.35], [-0.85, -0.2, 2.8]], 0.08, 0.26, 131);

  // --- the light he throws ---
  const light = (c: V, r: number, k: number): void => { const p = out(...c); W.lamp(p[0], p[1], p[2], r, k, 1); };
  light([0, 1.3, 1.9], 7.0, 1.2); light([-0.4, 2.4, 4.6], 9.5, 0.85); light([-0.3, 3.0, 6.6], 3.6, 0.55); light([BF[0], BF[1], 5.8], 4.6, 0.8);
  void EMBERS; void step; void box;
}
