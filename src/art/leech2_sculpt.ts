// THE BOG LEECH REDRAWN, SCULPTED (his card “Upgrade the ten dumbest-looking enemies to the new art rules”; his words, 11 Dec 2026:
// “Find the 10 dumbest looking enemies and upgrade them using our new art ruleset”). Behind its switch (Godot: act1/leech2.gd), off
// until his yes.
//
// WHAT WAS WRONG WITH IT: a green caterpillar of beads, seen from two sides and flipped.
//
// THE BOG LEECH (floor 10; his doc: “They latch on and drain life until you dodge them off”, his pick for its attack “Leap, latch on,
// suck”): a leech as a leech is built, sculpted as one body: a flat muscular tube ringed with fine annuli all along it, narrow at its
// head and broad behind, a big round SUCKER under its tail it holds on with, and at its head a smaller one, its MOUTH, that opens on
// three pale saw-edged jaws set in a Y; a row of pin-point eyes in an arc over its head (the enemy's fire). Dark bog olive, two ochre
// stripes down its back, its belly speckled; as it drinks it SWELLS and flushes the dark red of what it has drunk. The enemy's
// one-pixel pink edge. Sculpted as the game's newest figures are (dev/sculpt.ts).

import type { Ramp } from './kit';
import { INK } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { PaintView } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';

const D = Math.PI / 180;
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

export const LC_CANVAS = { w: 200, h: 150, ax: 100, ay: 112 } as const;
export const TILE3 = 39.191835884530846;

// ITS COLOURS
const SKIN: Ramp = ['#0c0a0c', '#1a1616', '#2c261e', '#433a2a', '#6e6650'];
const FLUSH: Ramp = ['#1a0a10', '#38101c', '#5a1a28', '#7e2a36', '#a04048'];
const STRIPE: Ramp = ['#2a120a', '#4e200e', '#7e3414', '#a84c1c', '#cc6a28'];
const JAW: Ramp = ['#4a4038', '#7a6c5c', '#a89884', '#cfc0a8', '#ece2cc'];
const MAW = '#2a0612';

/** ITS POSE: its spine as a run of points (its own lengths about the floor point under it), tail first to head; how swollen and
 *  flushed it is; its mouth open; its eyes. */
export interface LcPose {
  spine: readonly V3[];
  girth: number;
  flush: number;
  mouth: number;
  eyes: number;
  rimless?: boolean;
}

/** How broad and how deep it is along its length (`s` 0 its tail to 1 its head). */
export function widthAt(s: number): number {
  // (broadest a third of the way from its tail, tapering long and narrow to its head)
  const body = 2.0 + 3.6 * Math.sin(Math.PI * Math.min(1, (1 - s) * 0.68 + 0.12));
  return body - 2.0 * Math.max(0, s - 0.62) / 0.38;
}
export function depthAt(s: number): number {
  return 1.5 + 1.5 * Math.sin(Math.PI * Math.min(1, (1 - s) * 0.75 + 0.12)) - 0.6 * Math.max(0, s - 0.85) / 0.15;
}
/** Its length at rest. */
export const LONG = 40;

export function frameOf(yaw: number): { F: V3; L: V3; P: (f: number, l: number, u: number) => V3 } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const P = (f: number, l: number, u: number): V3 => add(add(mul(F, f), mul(L, l)), [0, 0, u]);
  return { F, L, P };
}

/** A point along its spine (`s` 0 tail to 1 head), and its way there. */
export function along(spine: readonly V3[], s: number): { p: V3; t: V3 } {
  const n = spine.length - 1;
  const x = Math.max(0, Math.min(n - 1e-6, s * n));
  const i = Math.floor(x);
  const k = x - i;
  const a = spine[Math.max(0, i - 1)];
  const b = spine[i];
  const c = spine[i + 1];
  const d = spine[Math.min(n, i + 2)];
  // (Catmull-Rom through its points)
  const p: V3 = [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * k * k * k)) as unknown as V3;
  return { p, t: norm(sub(c, b), [1, 0, 0]) };
}

/** THE BOG LEECH at `pose`, turned `yaw` degrees to its left of facing the eye's lower right; on its canvas. */
export function sculptLeech(view: PaintView, Q: LcPose, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = LC_CANVAS): Drawn & { at: (p: V3) => [number, number]; head: V3; eyes: V3[] } {
  const sc = new Sculpt();
  const { P } = frameOf(yaw);
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const floor = { cuts: [{ n: [0, 0, -1] as V3, o: 0 }] };
  const more = (m: Record<string, unknown> = {}): Record<string, unknown> => ({ ...m, ...floor });
  const g = Q.girth;
  const fl = Q.flush;
  // (where on its length a point of it is: the segment it belongs to, a little along it)
  const skin = sc.mat({
    ramp: SKIN,
    crease: 0.3,
    paint: (h: Hit) => {
      const pr = h.prim as unknown as { s?: number; c?: V3; axes?: readonly [V3, V3, V3] };
      if (pr.s === undefined || !pr.c || !pr.axes) return null;
      const v = sub(h.p, pr.c);
      const a = dot3(v, pr.axes[0]) / (len3(pr.axes[0]) ** 2 || 1);
      const side = dot3(v, pr.axes[1]) / (len3(pr.axes[1]) || 1);
      const s = pr.s + a * 0.035;
      // (flushed as it has drunk: the red of it coming through more and more)
      const ramp = fl > 0.02 && ((Math.floor(h.x) + Math.floor(h.y) * 3) % 4) / 4 < fl ? FLUSH : SKIN;
      const t = h.tone;
      // (its rings: a fine darker line round it every so often)
      const ring = ((s * 46) % 1 + 1) % 1;
      // (its two stripes down its back, ochre, broken here and there)
      const up = h.n[2];
      const sw = widthAt(pr.s) * g;
      if (up > 0.25 && Math.abs(Math.abs(side) - sw * 0.42) < sw * 0.12 && ring > 0.2) return shadeOf(ramp === FLUSH ? FLUSH : STRIPE, h.tone);
      if (ring < 0.16 && h.tone >= 1) return shadeOf(ramp, t - 1);
      // (its belly speckled)
      if (up < -0.3 && ((Math.floor(s * 90) * 7 + Math.floor(side * 2)) % 5 === 0)) return shadeOf(ramp, t + 1);
      return shadeOf(ramp, t);
    },
  });
  const jaw = sc.mat({ ramp: JAW });
  const maw = sc.mat({ ramp: [MAW, MAW, '#4a0c1c', '#4a0c1c', '#6a1428'] });
  const eye = sc.mat({ ramp: FLAME, paint: (h: Hit) => (Q.eyes < 0.05 ? INK : shadeOf(FLAME, (h.tone >= 2 ? 3.2 : 2.2) - (1 - Q.eyes) * 3)) });

  // ITS BODY: a run of flattened rings melted into one tube along its spine
  const N = 30;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const { p, t } = along(Q.spine, s);
    const side0 = cross([0, 0, 1], t);
    const side = len3(side0) < 0.2 ? norm(cross([1, 0, 0], t)) : norm(side0);
    const upv = norm(cross(t, side));
    // (its rings: each a little ridge)
    const w = widthAt(s) * g * (i % 2 ? 0.94 : 1.04);
    const dp = depthAt(s) * (0.75 + 0.25 * g);
    const step = (LONG / N) * 0.9;
    const c = add(p, mul(upv, dp * 0.6));
    sc.ell(skin, 'body', W(c), [sub(W(t), W([0, 0, 0])), sub(W(side), W([0, 0, 0])), sub(W(upv), W([0, 0, 0]))].map((v, j) => mul(v, j === 0 ? step : j === 1 ? w : dp)) as unknown as readonly [V3, V3, V3], 2.2, more({ s }));
  }
  // ITS TAIL'S SUCKER: a broad round disc under its tail end
  {
    const { p, t } = along(Q.spine, 0.02);
    const side = norm(cross([0, 0, 1], t), [0, 1, 0]);
    const upv = norm(cross(t, side));
    const r = 4.2 * (0.8 + 0.2 * g);
    sc.ell(skin, 'body', W(add(p, mul(t, -1.5))), [sub(W(mul(t, r)), W([0, 0, 0])), sub(W(mul(side, r)), W([0, 0, 0])), sub(W(mul(upv, 1.4)), W([0, 0, 0]))], 1.4, more({ s: 0 }));
  }
  // ITS HEAD: its mouth, a sucker that opens on three jaws in a Y; its eyes in an arc over it
  const hd = along(Q.spine, 1);
  const tH = hd.t;
  const sideH = norm(cross([0, 0, 1], tH), [0, 1, 0]);
  const upH = norm(cross(tH, sideH));
  const tip = add(add(hd.p, mul(tH, 1.6)), mul(upH, depthAt(1) * 0.5));
  if (Q.mouth > 0.08) {
    const r = 0.8 + Q.mouth * 1.1;
    sc.ell(maw, 'maw', W(add(tip, mul(tH, 0.4))), [sub(W(mul(tH, 0.5)), W([0, 0, 0])), sub(W(mul(sideH, r)), W([0, 0, 0])), sub(W(mul(upH, r * 0.9)), W([0, 0, 0]))], 0.2, more());
    for (const a of [90, 210, 330]) {
      const dir = add(mul(sideH, Math.cos(a * D)), mul(upH, Math.sin(a * D)));
      const root = add(tip, mul(dir, r * 0.95));
      sc.cone(jaw, 'jaw', W(root), W(add(add(root, mul(dir, -r * 0.8)), mul(tH, 0.9))), 0.7, 0.2, 0.1, more());
    }
  }
  const eyes: V3[] = [];
  for (const k of [-2, -1, 0, 1, 2]) {
    const e = add(add(add(hd.p, mul(tH, -1.2 - Math.abs(k) * 0.5)), mul(sideH, k * 0.9)), mul(upH, depthAt(0.95) * 0.95 + 0.4));
    sc.ell(eye, 'eye', W(e), [sub(W(mul(tH, 0.4)), W([0, 0, 0])), sub(W(mul(sideH, 0.4)), W([0, 0, 0])), sub(W([0, 0, 0.35]), W([0, 0, 0]))], 0.05, more());
    eyes.push(e);
  }
  const d = draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
  const at = (p: V3): [number, number] => {
    const q = d.st.at(P(p[0], p[1], p[2]));
    return [q[0], q[1]];
  };
  void lerp;
  return { ...d, at, head: tip, eyes };
}
