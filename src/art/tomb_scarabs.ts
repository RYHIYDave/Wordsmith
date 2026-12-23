// THE SCARAB SWARM OF THE PYRAMID (small: one swarm, one monster): six and thirty beetles, black and green-blue as polished stone, a
// gold line round the shield of each and a warm gleam on its back, so that the lot of them glitters and is never a stain. They run as
// spilled ink runs: a broad front of tongues, a body with gaps in it, stragglers behind. At him it heaps itself up into a wave, and
// the crest of it comes over on open wings. Each is a beetle of its own: `scarab` puts one anywhere, any way up.
import { ENEMY_RIM, FLAME } from './mkit';
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { Fig, TAU, dot3, hash, mod, shadeOf } from './desert_kit';
import type { Canvas } from './desert_kit';
import { GILT } from './tomb_kit';

export const SC_CANVAS: Canvas = { w: 300, h: 240, ax: 150, ay: 150 };
const SHELLS: readonly Ramp[] = [
  ['#05060f', '#0d1a26', '#174a48', '#3f8f6a', '#fbf3b8'],
  ['#06060f', '#101834', '#1f3a78', '#4a74b4', '#fff0c4'],
  ['#07060e', '#161424', '#2c2c40', '#5e6474', '#fff2d0'],
];
const LEG: Ramp = ['#05060f', '#0b0f1c', '#1b2030', '#3a3a44', '#6a5a50'];
const WING: Ramp = ['#5a2a28', '#9a5a30', '#d89a48', '#f4cc7c', '#fff0c0'];
export interface Bug { at: V3; way: V3; up: V3; size: number; /** its wing cases, 0 shut to 1 thrown open */ open: number; /** its legs' step (turns) */ step: number; coat: number }

export function scarabs(yaw: number, bugs: readonly Bug[], C: Canvas = SC_CANVAS, dead = false): Drawn {
  const g = new Fig(yaw);
  const own = new Map<string, { b: Bug; f: V3; l: V3; u: V3 }>();
  const shell = SHELLS.map((r) => g.sc.mat({
    ramp: r, crease: 0.1,
    paint: (h) => {
      const o = own.get(h.prim.piece.split(':')[0]);
      if (!o) return null;
      const v = sub(g.own(h), o.b.at);
      const [f, l, u] = [dot3(v, o.f) / o.b.size, dot3(v, o.l) / o.b.size, dot3(v, o.u) / o.b.size];
      if (h.prim.tag === 'case') {
        // (the seam between its cases; the gleam along the sunward one)
        if (Math.abs(l) < 0.055 && u > 0.2) return r[0];
        // (polished: each back has its own light on its crown, whichever way it is turned)
        const s = Math.max(h.nl, u * 1.35 + (Math.abs(l) < 0.2 ? 0.06 : -0.12));
        return h.nl > 0.93 || (u > 0.52 && f > -0.2 && f < 0.02 && l > 0.02 && l < 0.2) ? r[4] : s > 0.7 ? r[3] : s > 0.36 ? r[2] : r[1];
      }
      if (h.prim.tag === 'shield') return f < 0.235 ? shadeOf(GILT, h.tone) : h.nl > 0.95 ? r[4] : h.nl > 0.6 ? r[2] : r[1];
      return null;
    },
  }));
  const leg = g.sc.mat({ ramp: LEG, crease: 0 });
  const wing = g.sc.mat({ ramp: WING, crease: 0, paint: (h) => (mod(h.x + h.y * 2, 5) < 1 ? shadeOf(WING, h.tone - 1.4) : null) });
  const eye = g.sc.mat({ ramp: FLAME, crease: 0, paint: () => (dead ? LEG[1] : FLAME[3]) });
  bugs.forEach((b, i) => {
    const f = norm(b.way);
    const u = norm(sub(b.up, mul(f, dot3(b.up, f))), [0, 0, 1]);
    const l = cross(u, f);
    const id = 'b' + i;
    own.set(id, { b, f, l, u });
    const k = b.size;
    const P = (x: number, y: number, z: number): V3 => add(b.at, add(add(mul(f, x * k), mul(l, y * k)), mul(u, z * k)));
    const m = shell[b.coat];
    if (b.open < 0.2) g.ellOn(m, id, P(-0.16, 0, 0.27), mul(f, 0.44 * k), mul(l, 0.36 * k), mul(u, 0.29 * k), 0.2, 'case');
    else {
      g.ellOn(leg, id + ':a', P(-0.16, 0, 0.2), mul(f, 0.4 * k), mul(l, 0.26 * k), mul(u, 0.18 * k), 0.2);
      for (const s of [1, -1]) {
        const out = norm(add(add(mul(l, s * 0.85 * b.open), mul(f, -0.62)), mul(u, 0.55 * b.open)));
        const c = add(P(0.06, s * 0.14, 0.4), mul(out, 0.36 * k));
        g.ellOn(m, id + ':c' + s, c, mul(out, 0.42 * k), mul(norm(cross(out, u)), 0.17 * k), mul(norm(cross(out, cross(out, u))), 0.09 * k), 0.2);
        const w0 = P(-0.02, s * 0.12, 0.36);
        const w1 = P(-0.2 - 0.1 * s * Math.sin(b.step * TAU), s * 1.05 * b.open, 0.42 + 0.35 * Math.sin(b.step * TAU));
        g.tri(wing, id + ':w' + s, w0, w1, P(-0.72, s * 0.5 * b.open, 0.26), 0.3, 0);
      }
    }
    g.ellOn(m, id + ':s', P(0.31, 0, 0.24), mul(f, 0.17 * k), mul(l, 0.31 * k), mul(u, 0.22 * k), 0.2, 'shield');
    g.ellOn(leg, id + ':h', P(0.5, 0, 0.16), mul(f, 0.14 * k), mul(l, 0.2 * k), mul(u, 0.11 * k), 0.2);
    for (const s of [1, -1]) {
      g.ellOn(eye, id + ':e' + s, P(0.53, s * 0.17, 0.22), mul(f, 0.05 * k), mul(l, 0.05 * k), mul(u, 0.05 * k), 0);
      [0.3, 0.02, -0.28].forEach((x, j) => {
        const w = Math.sin((b.step + j * 0.5 + (s > 0 ? 0.5 : 0)) * TAU) * 0.14;
        const a = P(x, s * 0.24, 0.16);
        const e = P(x + (1 - j) * 0.16 + w, s * 0.5, 0.24);
        g.cone(leg, id + ':l' + s + j, a, e, 0.05 * k, 0.045 * k, 0.1);
        g.cone(leg, id + ':l' + s + j, e, P(x + (1 - j) * 0.3 + w, s * 0.62, -0.02), 0.045 * k, 0.03 * k, 0.1);
      });
    }
  });
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, dead ? null : ENEMY_RIM);
}

/** WHERE EACH OF THEM RUNS in the spill, seen from above: tongues in front, a body with holes, stragglers. (f, l); never two on one place. */
const SPILL: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = [];
  const inside = (f: number, l: number): boolean => {
    const front = 30 + 12 * Math.sin(l * 0.21 + 0.8) + 5 * Math.sin(l * 0.5);
    const half = f > -8 ? 43 - Math.max(0, f) * 0.4 : 43 + (f + 8) * 0.72;
    return f < front && f > -62 && Math.abs(l - Math.sin(f * 0.11) * 6) < half;
  };
  for (let i = 0; i < 9000 && out.length < 37; i++) {
    const f = -62 + hash(i, 1, 31) * 108;
    const l = -46 + hash(i, 2, 31) * 92;
    if (!inside(f, l)) continue;
    if (out.some(([a, b]) => Math.hypot(a - f, b - l) < 11.2)) continue;
    out.push([f, l]);
  }
  return out;
})();
const SIZE = (i: number): number => 9.5 + hash(i, 5, 31) ** 2 * 5;
const COAT = (i: number): number => (hash(i, 6, 31) < 0.55 ? 0 : hash(i, 6, 31) < 0.82 ? 1 : 2);
/** RUNNING. `t` in turns of their step. */
export const running = (t = 0): Bug[] => SPILL.map(([f, l], i) => {
  const a = (hash(i, 7, 31) - 0.5) * 0.9 - l * 0.006;
  return { at: [f, l, 0.4], way: [Math.cos(a), Math.sin(a), 0], up: [0, 0, 1], size: SIZE(i), open: 0, step: t + hash(i, 8, 31), coat: COAT(i) };
});
/** THE WAVE: `k` 0 to 1, the front half of it heaped up along its whole breadth and curling over; some with their backs to us, some climbing
 *  the face of it; the crest leaves the heap on open wings. */
export function wave(k = 1): Bug[] {
  const run = running(0.3);
  const order = SPILL.map((p, i) => [p[0], i] as const).sort((a, b) => a[0] - b[0]);
  const out: Bug[] = [];
  order.forEach(([, i], n) => {
    const b = run[i];
    const [f, l] = SPILL[i];
    const u = n / (order.length - 1);
    if (u < 0.3) { out.push({ ...b, at: [f * (1 - 0.3 * k) + 4 * k, l * (1 - 0.2 * k), 0.4] }); return; }
    // (the way up the back of the wave, over its crest and down its lip)
    const c = (u - 0.3) / 0.7;
    const a = (c ** 0.8) * 2.5 * k;
    const r = 29 * k;
    const face = n % 2 === 0 ? 1 : -1;
    const lane = ((n % 6) - 2.5) * 10.4 + (hash(i, 4, 9) - 0.5) * 5;
    const wide = 1 - 0.3 * c * k;
    const way: V3 = norm([Math.cos(a), -lane * 0.008, Math.sin(a)]);
    const up = mul(norm(cross(way, [0, 1, 0])), face > 0 || a < 0.7 ? 1 : -1);
    const mid: V3 = [-16 + c * 6 + Math.sin(a) * r * 0.95, 0, 0.4 + (1 - Math.cos(a)) * r * 0.98];
    const at: V3 = add([mid[0] * k + f * (1 - k), lane * wide * k + l * (1 - k), mid[2]], mul(up, a < 0.7 ? 0 : 1.5));
    const fly = c > 0.72 && n % 2 === 1;
    out.push({ ...b, at: fly ? add(at, [13 * k + hash(i, 3, 9) * 14, (hash(i, 4, 9) - 0.5) * 22, hash(i, 5, 9) * 12 - 6]) : at, coat: fly ? n % 4 === 1 ? 0 : 1 : b.coat, way: fly ? [1, 0, 0.25] : way, up: fly ? [0, 0, 1] : up, open: fly ? 1 : 0 });
  });
  return out;
}
