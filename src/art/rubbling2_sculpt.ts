// THE RUBBLING REDRAWN, SCULPTED (his card “Upgrade the ten dumbest-looking enemies to the new art rules”; his words, 11 Dec 2026:
// “Find the 10 dumbest looking enemies and upgrade them using our new art ruleset”). Behind its switch (Godot: act1/rubbling2.gd), off
// until his yes.
//
// WHAT WAS WRONG WITH IT: a lump of rock on four stubs, its bite a yellow ball, seen from two sides and flipped.
//
// THE RUBBLING (floor 6; his doc: “Fist-sized stone mites that swarm out of rock piles”): a STONE MITE, a tick of the quarry built of
// its chips. Its back a heap of split flakes of the quarry's sandstone laid over one another like a beetle's shell, the front one
// a LID hinged at its back edge; under it, deep in a crack of the stone, its SPARK, the cult's fire (pink burning to gold, the art
// rulebook's Monsters 6), glowing through the seams; two shards of stone for mandibles; two pin-points of the same fire for eyes. SIX
// LEGS, each two thin splinters of stone jointed high at the knee, tipped with a point, as a mite's are. Its bite: its lid flung up
// on its blazing spark, a spring forward, the lid and its mandibles snapping shut. The quarry golem's warm sandstone, so that it reads
// on the quarry's pale floor. The enemy's one-pixel pink edge. Sculpted as the game's newest figures are (dev/sculpt.ts).

import type { Ramp } from './kit';
import { INK } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { PaintView } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw, graft } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';

const D = Math.PI / 180;
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

export const RB_CANVAS = { w: 140, h: 120, ax: 70, ay: 90 } as const;
export const TILE3 = 39.191835884530846;

// ITS COLOURS: the quarry golem's warm sandstone (art/qgolem2_sculpt.ts STONE), a touch paler; its belly of grit darker
const STONE: Ramp = ['#2e242c', '#54444c', '#826c66', '#ae9276', '#d2b690'];
const GRIT: Ramp = ['#1e161e', '#34282e', '#504044', '#6c5856', '#88706a'];
const RUNE: Ramp = ['#7a1030', '#c0206a', '#ff3a78', '#ffb070', '#fff0c0'];

/** ITS POSE (its own lengths about the floor point under it). */
export interface RbPose {
  /** Its body's middle: forward of where it stands, and how high. */
  ahead: number;
  height: number;
  pitch: number;
  roll: number;
  /** Its lid flung up (0 shut to 1 wide), its spark (0 out to 1.5 blazing), its eyes. */
  lid: number;
  spark: number;
  eyes: number;
  /** Its six feet (front, middle, back; left then right), its own lengths about the floor point. */
  feet: readonly V3[];
  /** Its stones scattered (0 whole, 1 lying apart as a pile): rising out of its pile, coming apart as it dies. */
  scatter?: number;
  /** Which way its stones were scattered: 'pile' (heaped low where it lies) or 'burst' (flung out). */
  how?: 'pile' | 'burst';
  rimless?: boolean;
}
export const FEET0: readonly V3[] = [
  [10, 10, 0],
  [1, 12.5, 0],
  [-8.5, 10.5, 0],
  [10, -10, 0],
  [1, -12.5, 0],
  [-8.5, -10.5, 0],
];
export const RB_STAND: RbPose = { ahead: 0, height: 8, pitch: 4, roll: 0, lid: 0.04, spark: 0.5, eyes: 1, feet: FEET0 };

/** Where each leg grows out of its body (its body's own lengths). */
const ROOTS: readonly V3[] = [
  [5, 4.5, 0],
  [0.5, 5.2, 0],
  [-4.5, 4.6, 0],
  [5, -4.5, 0],
  [0.5, -5.2, 0],
  [-4.5, -4.6, 0],
];
export const FEMUR = 8;
export const TIBIA = 9.5;

export function frameOf(yaw: number): { F: V3; L: V3; P: (f: number, l: number, u: number) => V3 } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const P = (f: number, l: number, u: number): V3 => add(add(mul(F, f), mul(L, l)), [0, 0, u]);
  return { F, L, P };
}
/** Its body's turn: a point of its body (its body's own lengths about its middle) where it is now. */
export function bodyOf(Q: RbPose): (q: V3) => V3 {
  const cp = Math.cos(Q.pitch * D);
  const sp = Math.sin(Q.pitch * D);
  const cr = Math.cos(Q.roll * D);
  const sr = Math.sin(Q.roll * D);
  return (q: V3): V3 => {
    const f1 = q[0] * cp - q[2] * sp;
    const u1 = q[0] * sp + q[2] * cp;
    return [f1 + Q.ahead, q[1] * cr - u1 * sr, q[1] * sr + u1 * cr + Q.height];
  };
}
function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a);
  let d = len3(ab);
  const dir = mul(ab, 1 / (d || 1));
  d = Math.max(Math.abs(la - lb) + 0.5, Math.min(d, la + lb - 0.3));
  const x = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - x * x));
  const perp = norm(sub(hint, mul(dir, dot3(hint, dir))));
  return add(add(a, mul(dir, x)), mul(perp, h));
}
/** ITS LEGS AT A POSE: each leg's root, knee (high, as a mite's) and foot. */
export function legsOf(Q: RbPose): { root: V3; knee: V3; foot: V3 }[] {
  const B = bodyOf(Q);
  return ROOTS.map((r, i) => {
    const root = B(r);
    const foot = Q.feet[i];
    const side = r[1] > 0 ? 1 : -1;
    const knee = bend(root, foot, FEMUR, TIBIA, [r[0] * 0.08, side * 0.6, 1]);
    return { root, knee, foot };
  });
}

interface StoneOf {
  from: number;
  to: number;
  c: V3;
}

/** THE RUBBLING at `pose`, turned `yaw` degrees to its left of facing the eye's lower right; on its canvas. */
export function sculptRubbling(view: PaintView, pose: Partial<RbPose> = {}, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = RB_CANVAS): Drawn & { at: (p: V3) => [number, number]; spark: V3; eyes: V3[] } {
  const Q: RbPose = { ...RB_STAND, ...pose };
  const sc = new Sculpt();
  const { F, L, P } = frameOf(yaw);
  const sct = Q.scatter ?? 0;
  let spark: V3;
  let eyes: V3[];
  if (sct > 0) {
    const h = new Sculpt();
    const stones: StoneOf[] = [];
    ({ spark, eyes } = body(h, Q, yaw, true, stones));
    for (const m of h.mats) sc.mats.push(m);
    stones.forEach((st, n) => {
      const part = new Sculpt();
      part.mats.push(...h.mats);
      for (let i = st.from; i < st.to; i++) part.prims.push(h.prims[i]);
      const { turn, by } = moved(st.c, n, sct, Q.how ?? 'burst', F, L);
      const n0 = sc.prims.length;
      graft(sc, part, turn, by);
      const k0 = sc.mats.length - h.mats.length;
      for (let i = n0; i < sc.prims.length; i++) {
        const p = sc.prims[i] as unknown as { mat: number; cuts?: { n: V3; o: number }[] };
        if (p.mat >= k0) p.mat -= k0;
        p.cuts = [...(p.cuts ?? []), { n: [0, 0, -1], o: 0 }];
      }
      sc.mats.length = h.mats.length;
    });
  } else {
    ({ spark, eyes } = body(sc, Q, yaw, false));
  }
  const d = draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
  const at = (p: V3): [number, number] => {
    const q = d.st.at(P(p[0], p[1], p[2]));
    return [q[0], q[1]];
  };
  return { ...d, at, spark, eyes };
}

/** Where one of its stones goes as it scatters (`n` which, `k` 0 whole to 1 apart): flung out and down ('burst'), or lying low
 *  heaped where it is (its pile). */
function moved(c: V3, n: number, k: number, how: 'pile' | 'burst', F: V3, L: V3): { turn: (v: V3) => V3; by: V3 } {
  const ang = Math.atan2(c[1], c[0] + 0.01) + (hash(n, 1, 3) - 0.5) * 1.2;
  const far = how === 'burst' ? 6 + hash(n, 2, 3) * 10 : 1 + hash(n, 2, 3) * 4;
  const rest = 1.2 + hash(n, 4, 3) * (how === 'burst' ? 2 : 2.6);
  const e = Math.min(1, k);
  const lift = how === 'burst' ? Math.sin(e * Math.PI) * (4 + hash(n, 5, 3) * 6) : 0;
  const f = Math.cos(ang) * far * e;
  const l = Math.sin(ang) * far * e;
  const u = -(c[2] - rest) * (how === 'burst' ? e * e : e) + lift;
  const by0 = add(add(mul(F, f), mul(L, l)), [0, 0, u]);
  const axW = norm(add(mul(F, -Math.sin(ang)), mul(L, Math.cos(ang))), [0, 0, 1]);
  const a = e * (30 + hash(n, 6, 3) * 80) * D * (hash(n, 7, 3) < 0.5 ? 1 : -1);
  const cs = Math.cos(a);
  const sn = Math.sin(a);
  const R = (v: V3): V3 => add(add(mul(v, cs), mul(cross(axW, v), sn)), mul(axW, dot3(axW, v) * (1 - cs)));
  const o = add(add(mul(F, c[0]), mul(L, c[1])), [0, 0, c[2]]);
  return { turn: R, by: sub(add(o, by0), R(o)) };
}

function body(sc: Sculpt, Q: RbPose, yaw: number, noFloor: boolean, stones?: StoneOf[]): { spark: V3; eyes: V3[] } {
  const { F, L, P } = frameOf(yaw);
  const B = bodyOf(Q);
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const W0 = (v: V3): V3 => add(add(mul(F, v[0]), mul(L, v[1])), [0, 0, v[2]]);
  const cut = (m: Record<string, unknown> = {}): Record<string, unknown> => (noFloor ? { ...m } : { ...m, cuts: [{ n: [0, 0, -1] as V3, o: 0 }] });
  const begin = (c: V3): void => {
    if (stones) stones.push({ from: sc.prims.length, to: sc.prims.length, c });
  };
  const end = (): void => {
    if (stones && stones.length) stones[stones.length - 1].to = sc.prims.length;
  };
  /** A seg's ways (its body's or its lid's own), as world ways `rf`, `rl`, `ru` long. */
  const SX = (seg: (q: V3) => V3, at: V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => {
    const o = seg(at);
    const w = (v: V3): V3 => W0(sub(seg(add(at, v)), o));
    return [w([rf, 0, 0]), w([0, rl, 0]), w([0, 0, ru])];
  };
  let seed = 3;
  const hewn = (mat: number, piece: string, seg: (q: V3) => V3, at: V3, h: V3, round: number, tag: string, k = 0.34): void => {
    const ax = SX(seg, at, h[0], h[1], h[2]);
    const c = W(seg(at));
    const u = ax.map((a) => norm(a)) as unknown as readonly [V3, V3, V3];
    const cuts: { n: V3; o: number }[] = noFloor ? [] : [{ n: [0, 0, -1], o: 0 }];
    const s0 = seed++;
    for (let i = 0; i < 8; i++) {
      const sg = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1];
      const r = hash(s0, i, 3);
      if (r < 0.2) continue;
      const nW = norm(add(add(mul(u[0], (sg[0] * (1 + hash(s0, i, 5) * 0.7)) / h[0]), mul(u[1], (sg[1] * (1 + hash(s0, i, 7) * 0.7)) / h[1])), mul(u[2], (sg[2] * (1 + hash(s0, i, 8) * 0.7)) / h[2])));
      const corner = add(add(add(c, mul(u[0], sg[0] * h[0])), mul(u[1], sg[1] * h[1])), mul(u[2], sg[2] * h[2]));
      cuts.push({ n: nW, o: dot3(corner, nW) - Math.min(h[0], h[1], h[2]) * k * (0.7 + r * 0.9) });
    }
    sc.box(mat, piece, c, ax, round, 0.5, { tag, cuts } as Record<string, unknown>);
  };
  const glow = Q.spark;
  const fire = (k: number): string => RUNE[Math.max(0, Math.min(4, Math.round(k)))];
  const stone = sc.mat({
    ramp: STONE,
    paint: (h: Hit) => {
      const pr = h.prim as unknown as { c?: V3; axes?: readonly [V3, V3, V3] };
      if (!pr.c || !pr.axes) return null;
      const v = sub(h.p, pr.c);
      const m = pr.axes.map((a) => dot3(v, a) / (len3(a) || 1));
      // (its flakes' split edges, its fire showing through the seams between them)
      if (h.prim.tag === 'shell' && glow > 0.6 && h.tone <= 1 && hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 3) < 0.35) return fire(1 + glow);
      const k = m[0] * 0.7 + m[1] * 0.9;
      if (h.tone >= 2 && ((k % 2.2) + 2.2) % 2.2 < 0.45) return shadeOf(STONE, h.tone - 1);
      return null;
    },
  });
  const grit = sc.mat({ ramp: GRIT, crease: 0.4, paint: (h: Hit) => (hash(Math.floor(h.x), Math.floor(h.y), 9) < 0.3 ? shadeOf(GRIT, h.tone - 1) : null) });
  // (its spark: pink at its edge burning to gold, white only at its very heart as it blazes)
  const sparkM = sc.mat({ ramp: RUNE, paint: (h: Hit) => (glow < 0.05 ? INK : fire(h.tone >= 4 && glow > 1.2 ? 4 : h.tone >= 3 && glow > 0.8 ? 3 : h.tone >= 1 ? 2 : 1)) });
  const eye = sc.mat({ ramp: FLAME, paint: (h: Hit) => (Q.eyes < 0.05 ? INK : shadeOf(FLAME, (h.tone >= 2 ? 3.4 : 2.4) - (1 - Q.eyes) * 3)) });

  // ITS BELLY: a lump of grit under its shell, its legs growing out of it
  begin(B([0, 0, 0]));
  sc.ell(grit, 'belly', W(B([0, 0, -0.5])), SX(B, [0, 0, -0.5], 7, 5.2, 3.2), 1.2, cut({ tag: 'belly' }));
  // (its spark, deep in a crack under its lid)
  const sparkAt = B([3.8, 0, 2.9]);
  sc.ell(sparkM, 'spark', W(sparkAt), SX(B, [3.8, 0, 2.9], 2.6, 2.8, 2.0), 0.3, cut({ tag: 'spark' }));
  end();
  // ITS SHELL: flakes over one another, the rearmost lowest; the front one its LID, hinged at its back edge
  begin(B([-3, 0, 3]));
  hewn(stone, 'shell', B, [-5, 0, 2.2], [4, 5.2, 2.2], 1.0, 'shell');
  hewn(stone, 'shell', B, [-1.5, 0, 3.6], [3.6, 5.8, 2.4], 1.0, 'shell');
  hewn(stone, 'shell', B, [-3.5, 2.6, 5.4], [2.4, 2.6, 1.2], 0.6, 'shell', 0.4);
  hewn(stone, 'shell', B, [-2.2, -2.8, 5.2], [2.2, 2.4, 1.1], 0.6, 'shell', 0.4);
  end();
  const hinge: V3 = [1.2, 0, 4.6];
  const la = -Q.lid * 58 * D;
  const LID = (q: V3): V3 => {
    const v = sub(q, hinge);
    return B(add(hinge, [v[0] * Math.cos(la) - v[2] * Math.sin(la), v[1], v[0] * Math.sin(la) + v[2] * Math.cos(la)]));
  };
  begin(LID([4, 0, 4]));
  hewn(stone, 'lid', LID, [4.4, 0, 3.6], [3.6, 5.2, 2.1], 0.9, 'shell');
  hewn(stone, 'lid', LID, [6.6, 0, 3.0], [1.8, 3.8, 1.5], 0.6, 'shell', 0.4);
  end();
  // (its mandibles: two shards under its lid's lip, spread as it opens, snapping shut)
  begin(B([8, 0, 0]));
  for (const s of [1, -1]) {
    const open = Q.lid * 0.6;
    const a = B([6.4, s * 2.4, 0.8]);
    const b = B([10.4, s * (0.6 + open * 2.2), -0.6 - open * 1.2]);
    sc.cone(stone, 'jaw' + s, W(a), W(b), 1.1, 0.3, 0.3, cut({ tag: 'jaw' }));
  }
  // (its eyes: pin-points of its fire under the lid's lip)
  const eyes: V3[] = [];
  for (const s of [1, -1]) {
    const e = B([7.4, s * 2.8, 2.4]);
    sc.ell(eye, 'eye', W(e), SX(B, [7.4, s * 2.8, 2.4], 0.7, 0.7, 0.7), 0.1, cut());
    eyes.push(e);
  }
  end();
  // ITS SIX LEGS: two splinters of stone each, jointed high at the knee, tipped with a point
  for (const [i, leg] of legsOf(Q).entries()) {
    begin(leg.knee);
    sc.cone(stone, 'leg' + i, W(leg.root), W(leg.knee), 1.5, 1.1, 0.4, cut({ tag: 'leg' }));
    sc.cone(stone, 'leg' + i, W(leg.knee), W(add(leg.foot, [0, 0, 0.4])), 1.1, 0.3, 0.3, cut({ tag: 'leg' }));
    end();
  }
  return { spark: sparkAt, eyes };
}
