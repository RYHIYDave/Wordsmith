// THE VIGIL (floor 19, keep_anew.ts): the King's knights on one knee, few of them, each a man in steel one can tell at the phone's size: seen from the side and three quarters from the
// front, one knee down, one foot set, his helm bowed over the sword he has planted before him, both hands on its pommel; a dark cloak off his far shoulder, so that legs, arms and
// sword stand clear. Brothers of the torch bearers in the armoury (keep_rooms.ts ironMan): the same steel, the same gold at belt and throat.
// At step 1 he has raised his head and looks at whoever goes by; at step 2 he has got up, the sword still before him.
import { GOLD, GREEN, IRON, OAK, PLATE, ROYAL, swan } from './keep_things';
import type { Step } from './keep_things';
import { capsule } from './solid/shapes';
import * as A from './solid/world';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** Three ways of kneeling: both hands on the sword; the same, his shield leaned on his knee; one fist on his knee, bowed deeper. */
export const POSES = 3;
const K = 1.17;
/** (x, y) where he kneels, `z0` the ground there; `look` the way he faces (0 along x, a quarter turn along y), `near` 1 or -1: on which side of him the eye is; `pose` 0 to 2; `step` 0 to 2. */
export function knight(x: number, y: number, z0: number, look: number, near: number, pose: number, step: number): Step {
  const c = Math.cos(look), s = Math.sin(look), up = step === 2, shield = pose === 1, fist = pose === 2 && !up;
  const hip = up ? 0.8 : 0.47, sh = up ? 1.26 : 0.97, fw = up ? 0.02 : fist ? 0.13 : 0.08, back = up ? 0 : -0.06;
  // (his head: how far bowed, how far turned to the eye)
  const bow = step === 1 ? -0.12 : up ? 0.05 : fist ? 0.95 : 0.7, turn = step === 1 ? 0.75 : 0, hu = fw + 0.05 + 0.1 * mx(0, bow), hz = sh + 0.2 - 0.05 * mx(0, bow);
  const cb = Math.cos(bow), sb = Math.sin(bow), ct = Math.cos(turn), st = Math.sin(turn);
  // (the sword: where its point is, how high its pommel)
  const su = up ? 0.4 : 0.56, top = up ? 1.02 : 0.95, grip = top - 0.07;
  const parts = (X: number, Y: number, Z: number): [number, number] => {
    const a = (X - x) / K, b = (Y - y) / K, z = (Z - z0) / K, u = a * c + b * s, w = (b * c - a * s) * near, v = ab(w); // (w: towards the eye)
    let d = 9, m = PLATE;
    const put = (e: number, n: number): void => { if (e < d) (d = e), (m = n); };
    if (up) {
      put(mn(capsule(u, v, z, [0, 0.12, 0.8], [0.02, 0.14, 0.44], 0.1, 0.078), capsule(u, v, z, [0.02, 0.14, 0.44], [-0.02, 0.15, 0.08], 0.082, 0.06), mx(ab(u - 0.05) - 0.14, ab(v - 0.15) - 0.062, z - 0.09, -z)), PLATE);
    } else {
      // the leg towards the eye: his foot set, his shin upright, his knee as high as his belt; the other knee on the stones, its shin behind him
      put(mn(capsule(u, w, z, [-0.05, 0.12, 0.48], [0.3, 0.17, 0.5], 0.112, 0.092), capsule(u, w, z, [0.31, 0.17, 0.5], [0.27, 0.17, 0.1], 0.084, 0.06), Math.hypot(u - 0.33, w - 0.17, z - 0.51) - 0.1, mx(ab(u - 0.35) - 0.15, ab(w - 0.17) - 0.062, z - 0.095 + mx(0, u - 0.4) * 0.3, -z)), PLATE);
      put(mn(capsule(u, w, z, [-0.07, -0.12, 0.45], [0.05, -0.15, 0.11], 0.11, 0.09), capsule(u, w, z, [0.04, -0.15, 0.09], [-0.4, -0.13, 0.08], 0.078, 0.058), capsule(u, w, z, [-0.41, -0.13, 0.12], [-0.45, -0.13, 0.03], 0.05, 0.045)), PLATE);
    }
    // his body: a breastplate broad above, narrow at the belt; the skirt of plates below it
    const t = mn(1, mx(0, (z - hip) / (sh - hip))), mid = back + (fw - back) * t;
    put(mx(Math.hypot((u - mid) * 1.22, w) - 0.155 - 0.095 * Math.sin(t * 2.2), z - sh - 0.03, hip - z) * 0.9, PLATE);
    put(mx(Math.hypot((u - back) * 1.1, w) - 0.19 - (hip + 0.05 - z) * 0.45, z - hip - 0.05, hip - 0.13 - z) * 0.85, PLATE);
    put(mx(Math.hypot((u - mid) * 1.18, w) - 0.187, ab(z - hip - 0.055) - 0.03), GOLD);
    put(mn(Math.hypot(u - fw, v - 0.3, (z - sh + 0.06) * 1.18) - 0.132, mx(Math.hypot(u - fw, v - 0.32, z - sh + 0.12) - 0.125, sh - 0.2 - z)), PLATE);
    put(mx(Math.hypot(u - fw - 0.02, w) - 0.105, ab(z - sh - 0.06) - 0.035), GOLD);
    // his arms: down and forward to the hilt; or one fist on his knee
    for (const q of [1, -1]) {
      const sw = q * 0.33;
      if (fist && q === 1) { put(mn(capsule(u, w, z, [fw, sw, sh - 0.08], [0.06, 0.4, sh - 0.33], 0.07, 0.06), capsule(u, w, z, [0.06, 0.4, sh - 0.33], [0.3, 0.2, 0.62], 0.06, 0.052), Math.hypot(u - 0.31, w - 0.19, z - 0.63) - 0.07), PLATE); continue; }
      const e = [(fw + su) / 2 - 0.05, q * 0.36, (sh + grip) / 2 - 0.17];
      put(mn(capsule(u, w, z, [fw, sw, sh - 0.08], e, 0.07, 0.06), capsule(u, w, z, e, [su - 0.04, q * 0.05, grip + q * 0.025], 0.062, 0.05), Math.hypot(u - su + 0.02, w - q * 0.035, z - grip - q * 0.03) - 0.062), PLATE);
    }
    // THE SWORD, planted before him: a blade as wide as a hand, a straight guard, a round pommel over his hands
    put(mx(ab(w * 0.8 + (u - su) * 0.6) - 0.05, ab((u - su) * 0.8 - w * 0.6) - 0.02, z - grip + 0.1, -z), PLATE);
    put(mx(ab(w * 0.8 + (u - su) * 0.6) - 0.2, ab((u - su) * 0.8 - w * 0.6) - 0.032, ab(z - grip + 0.11) - 0.03), GOLD);
    put(mn(mx(Math.hypot(u - su, w) - 0.026, ab(z - grip) - 0.1), Math.hypot(u - su, w, z - top - 0.05) - 0.05), GOLD);
    // his helm: round in the skull, a ridge over it, a slit; bowed over the hilt, or raised and turned
    { const a0 = u - hu, z1 = z - hz, a1 = a0 * ct + w * st, w1 = w * ct - a0 * st, p = a1 * cb - z1 * sb, r = z1 * cb + a1 * sb;
      put(mx(Math.hypot(p * 0.94, w1 * 1.1, (r - 0.02) * 0.86) - 0.142, -0.15 - r) * 0.9, PLATE);
      put(mx(ab(p - 0.1) - 0.055, ab(w1) - 0.075 + mx(0, p - 0.08) * 0.6, ab(r + 0.07) - 0.085) * 0.85, PLATE);
      put(mx(ab(w1) - 0.02, Math.hypot(p, r - 0.02) - 0.195, -r) * 0.9, PLATE);
      if (d < 0.02 && p > 0.05 && ab(r - 0.005) < 0.02 && ab(w1) < 0.105 && ab(w1) > 0.012) m = IRON; }
    // THE CLOAK, off his far shoulder: down his back and out over the stones behind him, in three great folds
    { const f = mn(1, mx(0, (sh + 0.04 - z) / (sh + 0.04))), wide = 0.3 + 0.16 * f, wc = -0.13 - 0.06 * f, q = (w - wc) / wide, be = fw - 0.17 - (up ? 0.1 : 0.42) * f * f - 0.06 * f + 0.045 * Math.cos(q * 7.3) * (0.3 + f) + 0.1 * q * q;
      put(mx(ab(u - be) - 0.035 - 0.02 * f, ab(w - wc) - wide, z - sh - 0.05 + 0.1 * q * q, 0.01 - z) * 0.62, GREEN);
      put(mx(Math.hypot(u - fw + 0.02, (w + 0.27) * 0.86, z - sh + 0.02) - 0.165, w + 0.12, sh - 0.12 - z) * 0.8, GREEN); }
    if (shield) {
      // (his shield, its point on the stones, leaned on his knee)
      const lean = up ? 0.36 : 0.3, zz = z - 0.42, e = (w - lean - 0.02 + zz * 0.16), p = u - (up ? 0.16 : 0.2), k = 0.25, a2 = ab(p) / k, h = zz / k, o = h > -0.1 ? mx(a2 - 1, h - 1.15) * k : (a2 - Math.sqrt(mx(0, 1 - ((-h - 0.1) / 1.5) ** 2))) * k * 0.75;
      const f = mx(o, ab(e + p * p * 0.5) - 0.028) * 0.8; if (f < d) { d = f; m = o > -0.035 ? PLATE : swan(-p * near / 0.34 , (zz + 0.12) / 0.34) < 0 ? GOLD : ROYAL; }
    }
    return [d, m];
  };
  return { f: (X, Y, Z) => parts(X, Y, Z)[0] * K * 0.85, m: (X, Y, Z) => parts(X, Y, Z)[1], stand: true, d: x + y, box: [x - 0.78 * K, y - 0.78 * K, z0 - 0.01, x + 0.78 * K, y + 0.78 * K, z0 + (up ? 1.7 : 1.4) * K],
    paint: (X, Y, Z) => { const a = (X - x) / K, b = (Y - y) / K, z = (Z - z0) / K, u = a * c + b * s, w = b * c - a * s;
      // (his legs in his own shade, his helm and his shoulders in the light, the blade the brightest of him)
      if (S.m === GREEN) S.v = -1.05; else if (S.m === PLATE) S.v = Math.hypot(u - su, w) < 0.075 && z < grip - 0.05 ? 1.7 : z > sh - 0.06 ? 0.95 : z > hip - 0.02 ? 0.3 : -0.35; else if (S.m === GOLD) S.v = 0.7; else if (S.m === IRON) S.v = -1.2; else S.v = 0.5; } };
}
void OAK;
