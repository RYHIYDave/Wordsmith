// THE VIGIL (floor 19, keep_anew.ts): one of the King's knights on his knee, turned to the light, his sword planted before him; at step 1 his head is
// turned to whoever goes by; at step 2 he has got up. Six ways of kneeling and one who has not lasted: he has fallen over, his sword still stands.
import { GOLD, IRON, PLATE, SHROUD } from './keep_things';
import type { Step } from './keep_things';
import { box, capsule, h2, oct } from './solid/shapes';
import { LX, LY } from './solid/world';

const mx = Math.max, mn = Math.min, ab = Math.abs;
export const POSES = 7;
/** A helm: round in the skull, a brow band, a blunt face with its slit. (u, w, z) from the neck, w the way it looks. */
function helm(u: number, w: number, z: number, kind: number): number {
  const a = ab(u), t = (z - 0.1) / 0.2, r = 0.132 * Math.sqrt(mx(0.02, 1 - (t > 0 ? t * t : t * t * 0.3)));
  let d = mx(oct(u, w * 0.9, r), -z - 0.02, z - 0.3) * 0.8;
  d = mn(d, mx(oct(u, w * 0.9, 0.14), ab(z - 0.165) - 0.022), mx(a - 0.075 - z * 0.12, ab(w - 0.09) - 0.085 + z * 0.12, ab(z - 0.07) - 0.085) * 0.85);
  if (kind === 2) d = mn(d, mx(a - 0.018, Math.hypot(w, z - 0.1) - 0.235, 0.12 - z, w - 0.1));
  return mx(d, -box(a, w, z, 0.05, 0.16, 0.12, 0.05, 0.07, 0.014));
}
/** (x, y) where he kneels, `z0` the ground there, `pose` 0 to 6, `turn` how far off the light he is turned, `step` 0 the light, 1 whoever goes by, 2 up. */
export function knight(x: number, y: number, z0: number, pose: number, turn: number, step: number): Step {
  const l = Math.hypot(LX, LY), c0 = LX / l, s0 = LY / l, ct = Math.cos(turn), st = Math.sin(turn), fx = c0 * ct - s0 * st, fy = c0 * st + s0 * ct;
  const seed = Math.round(x * 57 + y * 31), k = 1.46 + 0.12 * h2(seed, 1), up = step === 2, fallen = pose === POSES - 1;
  // (his head, turned to the eye: a quarter round and more)
  const hx = step === 1 ? 0.86 * fx + 0.52 * 0.7 + 0 : fx, hy = step === 1 ? 0.55 : fy, hl = Math.hypot(hx, hy), lx = step === 1 ? 0.75 : hx / hl, ly = step === 1 ? 0.66 : hy / hl;
  const kind = h2(seed, 2) < 0.45 ? 0 : h2(seed, 2) < 0.75 ? 1 : 2, bow = step === 1 ? 0 : pose === 1 ? 0.03 : 0.1, spear = pose === 4, shield = pose === 3 || pose === 5;
  const hip = up ? 0.72 : 0.42, sh = up ? 1.24 : 0.92, lean = up ? 0.02 : pose === 2 ? 0.17 : 0.1;
  const parts = (X: number, Y: number, Z: number): [number, number] => {
    const dx = (X - x) / k, dy = (Y - y) / k, z = (Z - z0) / k, w = dx * fx + dy * fy, u = dx * -fy + dy * fx, a = ab(u);
    let d = 9, m = PLATE;
    const put = (e: number, n: number): void => { if (e < d) (d = e), (m = n); };
    if (fallen) {
      // (nobody any more: his cloak has sunk down over what is left, his helm has rolled off; his sword still stands)
      const q = Math.hypot(u * 0.9, w + 0.12), an = Math.atan2(u, w + 0.12), hem = 0.5 + 0.07 * Math.sin(an * 5 + seed) + 0.04 * Math.sin(an * 11);
      put(mx(q - hem, z - 0.34 * mx(0, 1 - q / hem) ** 0.7 - 0.05 - 0.035 * Math.sin(an * 7 + q * 6), -z) * 0.55, SHROUD);
      put(helm(u + 0.42, z - 0.12, 0.5 - w, 1), PLATE);
      put(box(u, w, z, 0.2, -0.2, 0.22, 0.13, 0.1, 0.05) + ab(u - 0.2) * 0.3, PLATE);
    } else {
      const hw = w - lean, ha = up ? 0.3 : 0.4;
      if (up) for (const s of [-1, 1]) put(capsule(u, w, z, [s * 0.12, -0.02, 0.74], [s * 0.15, 0.02, 0.08], 0.105, 0.075), PLATE), put(box(u, w, z, s * 0.15, 0.07, 0.05, 0.07, 0.14, 0.05), PLATE);
      else {
        put(capsule(u, w, z, [0.13, 0.14, 0.09], [0.14, -0.32, 0.08], 0.09, 0.075), PLATE);
        put(capsule(u, w, z, [0.11, -0.12, 0.42], [0.13, 0.13, 0.12], 0.12, 0.095), PLATE);
        put(capsule(u, w, z, [-0.11, -0.12, 0.42], [-0.15, 0.32, 0.47], 0.12, 0.1), PLATE);
        put(capsule(u, w, z, [-0.15, 0.32, 0.45], [-0.15, 0.28, 0.06], 0.09, 0.075), PLATE);
        put(box(u, w, z, -0.15, 0.36, 0.05, 0.07, 0.13, 0.05), PLATE);
      }
      // his body: narrow at the belt, broad at the shoulders, one plate over each
      const t = mn(1, mx(0, (z - hip) / (sh - hip))), cw = -0.1 * (up ? 0.3 : 1) + (lean + 0.06) * t;
      put(mx(a - 0.17 - 0.09 * t, ab(w - cw) - 0.125 - 0.03 * t, (a + ab(w - cw)) * 0.7071 - 0.2 - 0.045 * t, hip - 0.06 - z, z - sh), PLATE);
      put(mx(a - 0.36 + mx(0, z - sh + 0.02) * 1.6, a < 0.17 ? 0.17 - a : -1, ab(w - lean + 0.02) - 0.13, ab(z - sh + 0.02) - 0.085), PLATE);
      const grip = up ? 0.86 : pose === 2 ? 0.8 : 0.74, gx = spear ? 0.27 : 0, far = up ? 0.3 : 0.47;
      // his arms, down to the hilt
      for (const s of [-1, 1]) {
        if (s < 0 && shield) { put(capsule(u, w, z, [-0.31, lean, sh - 0.08], [-0.36, 0.2, sh - 0.4], 0.075, 0.06), PLATE); continue; }
        const e = [s * 0.36, lean + 0.17 + (s > 0 ? 0.05 : 0), (sh + grip) / 2 - 0.1];
        put(capsule(u, w, z, [s * 0.31, lean, sh - 0.06], e, 0.078, 0.066), PLATE);
        put(capsule(u, w, z, e, spear && s < 0 ? [-0.14, 0.24, 0.6] : [gx + s * 0.03, far - 0.04, grip + (s > 0 ? 0.04 : -0.05)], 0.066, 0.055), PLATE);
      }
      // THE CLOAK, from his shoulders back and down, folds in it, its hem on the stones
      const f = mn(1, mx(0, (sh + 0.03 - z) / (sh + 0.02))), back = lean - 0.14 - f * (up ? 0.16 : 0.44), wide = 0.29 + 0.17 * f, fold = 0.03 * Math.sin(u * 21 + seed) * f + 0.02 * Math.sin(u * 9 + z * 4);
      put(mx(ab(w - back - a * a * 0.9 - fold) - 0.035 - 0.02 * f, a - wide, z - sh - 0.03, 0.015 - z) * 0.7, SHROUD);
      // his head: bowed to the light, or up and turned
      const nz = z - sh - 0.0, pw = hw - bow * 0.6, X1 = dx - fx * (lean + bow * 0.5), Y1 = dy - fy * (lean + bow * 0.5);
      if (nz > -0.12) {
        const tw = X1 * lx + Y1 * ly, tu = X1 * -ly + Y1 * lx, tz = nz - (step === 0 && !up ? -tw * bow * 3.2 : 0);
        put(helm(tu, tw, tz, kind), PLATE);
        void pw; void ha;
        if (kind === 1) put(mx(ab(tu) - 0.022, ab(tw + 0.05) - 0.11, ab(tz - 0.34) - 0.055 + tw * 0.2), SHROUD);
      }
      if (shield) put(mx(ab(u + 0.42 - (w - 0.18) * 0.12) - 0.035, ab(w - 0.18) - 0.26 + mx(0, 0.35 - z) * 0.5, z - 0.92, 0.03 - z), ab(w - 0.18) < 0.19 - mx(0, 0.35 - z) * 0.5 && ab(z - 0.55) < 0.28 ? SHROUD : IRON);
      if (spear) {
        put(mx(ab(u - 0.27) - 0.026, ab(w - far + 0.02) - 0.026, z - 1.9, -z), IRON);
        put(mx(ab(u - 0.27) - 0.03, ab(w - far + 0.02) - 0.1 * mn(1, mx(0, (2.24 - z) / 0.22)), 1.84 - z, z - 2.24) * 0.8, PLATE);
        put(mx(ab(u - 0.27) - 0.02, ab(w - far - 0.12) - 0.15 + ab(z - 1.72) * 0.6, ab(z - 1.72) - 0.14), PLATE);
      }
    }
    if (!spear) {
      // THE SWORD, planted: a blade as wide as a hand, a straight guard, a round pommel
      const o = fallen ? [0.05, 0.6] : [0, up ? 0.3 : 0.47], top = fallen ? 0.74 : up ? 0.86 : pose === 2 ? 0.8 : 0.74, su = u - o[0], sw = w - o[1];
      put(mx(ab(su) - 0.05, ab(sw) - 0.022, z - top + 0.12, -z), PLATE);
      put(mx(ab(su) - 0.2, ab(sw) - 0.035, ab(z - top + 0.12) - 0.032), GOLD);
      put(mx(ab(su) - 0.028, ab(sw) - 0.028, ab(z - top - 0.02) - 0.12), IRON);
      put(Math.hypot(su, sw, z - top - 0.15) - 0.05, GOLD);
    }
    return [d, m];
  };
  const r = (fallen ? 1.05 : 0.8) * k;
  return { f: (X, Y, Z) => parts(X, Y, Z)[0] * k * 0.85, m: (X, Y, Z) => parts(X, Y, Z)[1], stand: true, d: x + y, box: [x - r, y - r, z0 - 0.01, x + r, y + r, z0 + (spear ? 2.3 : up ? 1.7 : 1.36) * k] };
}
