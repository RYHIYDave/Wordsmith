// WHAT GOES WITH THE GIANT AMALGAMATION (art/amalgam_giant.ts), of the same bones by the same light: loose bones turning as they fly (six kinds), its
// own great hand bursting up out of the floor, the floor heaved on the way there, and broken where it comes down.
import { Px } from '../engine/px';
import { Solid7, paint7 } from './anew_solid';
import { AG_STUFF, SIZE } from './amalgam_giant';
import { at3, blade, clamp, deadHand, longBone, mixn, rib, skullSolid, sq, turn } from './amalgam_bones';
import { EIGHT_VIEW } from './facings_turn';
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import { cross, mul, norm } from './skeleton';
import type { V3 } from './skeleton';

type Drawn = { px: Px; ax: number; ay: number };
const UP: V3 = [0, 0, 1];
const begin = (): { b: Solid7; ivory: number; honey: number; old: number; black: number } => {
  const b = new Solid7();
  b.fire = AG_STUFF.warm;
  return { b, ivory: b.stuff(AG_STUFF.ivory), honey: b.stuff(AG_STUFF.honey), old: b.stuff(AG_STUFF.old), black: b.stuff(AG_STUFF.black) };
};
const finish = (b: Solid7, view: keyof typeof EIGHT_VIEW, w: number, h: number, ax: number, ay: number, rim: string | null, floor = false): Drawn => {
  if (floor) {
    // (what is under the floor is not seen: each piece cut off at it)
    const keep = b.tris.filter((t) => t.p.some((p) => p[2] > 0));
    b.tris.length = 0;
    for (const t of keep) { t.p = t.p.map((p) => [p[0], p[1], Math.max(0, p[2])] as V3) as unknown as typeof t.p; b.tris.push(t); }
  }
  for (const t of b.tris) t.p = [mul(t.p[0], SIZE), mul(t.p[1], SIZE), mul(t.p[2], SIZE)];
  return { px: paint7(b, stage(EIGHT_VIEW[view], ax, ay, { w, h }), [], w, h, rim).px, ax, ay };
};
/** (six kinds of bone, and from the seventh on broken paving) */
export const KINDS = 8, TURNS = 8;
/** A loose bone: a skull, two thigh bones, a rib, a shoulder blade, a shin; `k` eighths round. */
export function looseBone(kind: number, k: number): Drawn {
  const { b, ivory, honey, old, black } = begin();
  const ax = norm([0.35, 0.8, 0.45 - 0.2 * kind]), an = k * 45 + kind * 20, R = (v: V3): V3 => turn(v, ax, an);
  if (kind >= 6) b.block('q', old, [0, 0, 0], mul(R([1, 0, 0]), kind === 6 ? 11 : 6.5), mul(R([0, 1, 0]), kind === 6 ? 7.5 : 6), mul(R(UP), 3), -0.1);
  else if (kind === 0) skullSolid(b, 's', { bone: ivory, black, fire: honey }, [0, 0, 0], R([1, 0, 0]), R([0, 1, 0]), R(UP), 0.35, 0, 1.55);
  else if (kind === 4) blade(b, 'b', honey, [0, 0, 0], mul(R([1, 0, 0]), 14), mul(R([0, 1, 0]), 10), R(UP), 2.6);
  else if (kind === 3) rib(b, 'r', ivory, [-1, -0.5, 0, 0.5, 1].map((q) => R([q * 15, 0, 8 * (1 - q * q)])), R(UP), 2.8, 1.8, 0.6);
  else { const L = [0, 17, 12, 0, 0, 14][kind], r = [0, 4.2, 3.4, 0, 0, 2.9][kind]; longBone(b, 'l', [ivory, ivory, honey, ivory, ivory, old][kind], R([-L, 0, 0]), R([L, 0, 0]), r, R(UP), 1.5); }
  return finish(b, 'toward', 60, 60, 30, 30, null);
}
/** Seconds since they burst out: the pictures of the arms of the dead. */
export const ARMS_AT = [0, 0.033, 0.067, 0.12, 0.3, 0.5, 0.7, 0.9, 1.0, 1.1, 1.2];
/** ITS OWN GREAT HAND up out of the floor under him (`kind` 0 its left, 1 its right): two bones as thick as those it stands on, the hand wide open, snatching shut as it reaches the top, dragged down again. */
export function floorArms(kind: number, t: number): Drawn {
  const { b, ivory, honey, old, black } = begin(), g = kind ? -1 : 1;
  const up = t < 0.12 ? mixn(0.3, 1, (t / 0.12) ** 0.7) : t < 0.85 ? 1 - 0.05 * Math.sin((t - 0.12) * 9) : Math.max(0.06, 1 - ((t - 0.85) / 0.4) ** 1.4), shut = clamp((t - 0.12) / 0.3);
  const k = 11.5, L = 92 * up, sway = 6 * Math.sin(t * 8), wr: V3 = [6 * g + 0.5 * sway, sway, L - 22], foot: V3 = [-9 * g, 0, -70], d = norm([0.16 * g, 0.05 * Math.sin(t * 9), 1]), sd: V3 = [0, 1, 0];
  longBone(b, 'u', kind ? honey : ivory, at3(foot, sd, k * 0.62), at3(wr, sd, k * 0.62), k * 0.66, sd, 2.5, 1.45);
  longBone(b, 'v', kind ? ivory : honey, at3(foot, sd, -k * 0.62), at3(wr, sd, -k * 0.62, d, -2), k * 0.56, mul(sd, -1), 2.5, 1.45);
  deadHand(b, 'h', ivory, wr, d, sq([1, 0.3 * g, 0], d), g, mixn(0, 0.5, shut) + 0.06 * Math.sin(t * 13), 7, 1.2);
  for (let i = 0; i < 9; i++) { const e = (j: number): V3 => { const a = (j / 9) * 2 * Math.PI, w = 25 * (0.8 + 0.4 * hash(j % 9, 7, kind)); return [Math.cos(a) * w, Math.sin(a) * w, 0.5]; }; b.tri('o', black, [0, 0, 0.5], e(i), e(i + 1), 0, 0); }
  // (the paving it threw up, lying tilted round the hole)
  for (let i = 0; i < 8; i++) {
    const h = (q: number): number => hash(i + kind * 9, q, 911), a = (i + 0.5 * h(1)) * 0.785, r = 25 + 10 * h(2) + 7 * clamp(t / 0.12), o: V3 = [Math.cos(a), Math.sin(a), 0], s = norm(cross(UP, o)), n = norm(at3(UP, o, -0.7 - 0.5 * h(3)));
    b.block(`p${i}`, old, [o[0] * r, o[1] * r, 4], mul(s, 8 + 5 * h(4)), mul(cross(n, s), 6 + 4 * h(5)), mul(n, 2), -0.1);
  }
  return finish(b, 'toward', 190, 210, 95, 160, ENEMY_RIM, true);
}
/** THE FLOOR HEAVED from under, where its arm runs on beneath: slabs on their edges round a back that rises (`i` 0 to 4: up, highest, sinking, lying). */
export const HEAVED = 5;
export function heaved(kind: number, i: number): Drawn {
  const { b, old, black } = begin(), up = [0.5, 1, 0.75, 0.4, 0.16][i];
  for (let q = 0; q < 6; q++) {
    const h = (k: number): number => hash(q + kind * 11, k, 733), a = q * 1.05 + 0.6 * h(1), r = 9 + 8 * h(2), o: V3 = [Math.cos(a), Math.sin(a), 0], s = norm(cross(UP, o)), n = norm(at3(UP, o, (0.5 + 0.8 * h(3)) * up));
    b.block(`p${q}`, old, [o[0] * r, o[1] * r, 2 + 17 * up * (0.6 + 0.6 * h(4))], mul(s, 9 + 5 * h(5)), mul(cross(n, s), 8 + 4 * h(6)), mul(n, 2.4), -0.1);
  }
  b.block('m', black, [0, 0, 4 * up], [15, 0, 0], [0, 15, 0], [0, 0, 3 * up + 0.3], -0.1);
  return finish(b, 'toward', 110, 100, 55, 65, null, true);
}
/** THE FLOOR BROKEN by its slam, seen from one of the eight ways (`yaw`, eighths from the screen's right-down): cracks from under its mouth, broad, dark, with a lit far edge; the greatest straight ahead. */
export function slamCracks(eighth: number): Drawn {
  const W = 560, H = 300, px = new Px(W, H), cx = W / 2, cy = H / 2, T = 39.19;
  // (a point of its own, tiles ahead and to its left, on the screen)
  const a0 = (-eighth * Math.PI) / 4, on = (f: number, l: number): [number, number] => { const x = f * Math.cos(a0) + l * Math.sin(a0), y = f * Math.sin(a0) - l * Math.cos(a0); return [cx + (x - y) * 32 * (T / 45.25) * 1.155, cy + (x + y) * 16 * (T / 45.25) * 1.155]; };
  const dot = (x: number, y: number, c: readonly number[]): void => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) px.d.set([...c, 255], (y * W + x) * 4); };
  const poly = (P: readonly (readonly [number, number])[], c: readonly number[]): void => {
    const y0 = Math.floor(Math.min(...P.map((p) => p[1]))), y1 = Math.ceil(Math.max(...P.map((p) => p[1])));
    for (let y = y0; y <= y1; y++) {
      const xs: number[] = [];
      P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] <= y + 0.5) !== (b[1] <= y + 0.5)) xs.push(a[0] + ((y + 0.5 - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) dot(x, y, c);
    }
  };
  // a rift: straight pieces and sharp corners, wide where it begins; the stone's broken face lit along its far lip
  const gaps: { l: [number, number][]; r: [number, number][] }[] = [], slabs: (() => void)[] = [];
  const rift = (f: number, l: number, a: number, L: number, w: number, s: number): void => {
    const n = Math.max(3, Math.round(L / 0.78)), mid: [number, number][] = [[f, l]];
    for (let i = 0; i < n; i++) { const b = a + (i % 2 ? 1 : -1) * (0.28 + 0.4 * hash(s, i, 3)), d = (L / n) * (0.8 + 0.4 * hash(s, i, 4)); f += Math.cos(b) * d; l += Math.sin(b) * d; mid.push([f, l]); }
    const side = (g: number): [number, number][] => mid.map(([x, y], i) => { const p = mid[Math.max(0, i - 1)], q = mid[Math.min(n, i + 1)], t = Math.atan2(q[1] - p[1], q[0] - p[0]), ww = i === n ? 0 : w * (1 - i / n) ** 0.8 * (0.7 + 0.6 * hash(s, i * 2 + (g > 0 ? 1 : 0), 6)); return on(x - Math.sin(t) * ww * g, y + Math.cos(t) * ww * g); });
    gaps.push({ l: side(1), r: side(-1) });
    if (w > 0.2) { const i = Math.floor(n / 2), b = a + (hash(s, 1, 7) < 0.5 ? 0.9 : -0.9); rift(mid[i][0], mid[i][1], b, L * 0.36, w * 0.45, s * 5 + 1); }
    // (paving tilted along its lips)
    if (w > 0.2) for (let i = 0; i < n - 1; i++) {
      const h = (k: number): number => hash(s * 13 + i, k, 21), g = i % 2 ? 1 : -1, t = Math.atan2(mid[i + 1][1] - mid[i][1], mid[i + 1][0] - mid[i][0]), o = w * (1 - i / n) + 0.24 + 0.16 * h(1), c: [number, number] = [mid[i][0] - Math.sin(t) * o * g, mid[i][1] + Math.cos(t) * o * g], z = 0.26 + 0.24 * h(2), tt = t + 0.5 * (h(3) - 0.5);
      const q = [[-1, -0.7], [0.8, -0.9], [1, 0.6], [-0.7, 0.8]].map(([u, v]) => on(c[0] + (Math.cos(tt) * u - Math.sin(tt) * v) * z, c[1] + (Math.sin(tt) * u + Math.cos(tt) * v) * z)), up = [2, 13, 17, 5].map((v) => v * (0.6 + 0.6 * h(4)));
      slabs.push(() => { poly(q.map(([x, y]) => [x + 2, y + 4] as const), [8, 5, 14]); const top = q.map(([x, y], k) => [x, y - up[k]] as const); q.forEach((p, k) => poly([p, q[(k + 1) % 4], top[(k + 1) % 4], top[k]], k === 0 || k === 3 ? [40, 28, 46] : [92, 58, 56])); poly(top, h(5) < 0.5 ? [128, 112, 118] : [158, 138, 130]); });
    }
  };
  rift(1.4, 0, 0, 5.0, 0.44, 1);
  [[1.8, 0.4, 0.62, 3.9, 0.32], [1.8, -0.4, -0.58, 4.1, 0.34], [1.3, 0.9, 1.4, 3.0, 0.28], [1.3, -0.9, -1.45, 2.9, 0.26]].forEach(([f, l, a, L, w], i) => rift(f, l, a, L, w, i + 2));
  const both = (g: (typeof gaps)[number], dy: number, k: number): [number, number][] => [...g.l, ...g.r.slice().reverse()].map(([x, y]) => [x, y + dy * k]);
  for (const g of gaps) poly(both(g, 1, 4), [172, 128, 108]);
  for (const g of gaps) poly(both(g, 1, 0), [11, 7, 20]);
  // (deep: its near wall a shade lighter than the black under it)
  for (const g of gaps) poly(both(g, 1, 0).map(([x, y]) => [x, y + 5] as [number, number]).filter((_, i, l) => i < l.length), [4, 2, 9]);
  for (const g of gaps) poly(both(g, 1, 4), [172, 128, 108]);
  for (const g of gaps) { const P = both(g, 1, 0); poly(P, [44, 28, 46]); poly(P.map(([x, y], i) => [x, y + (i < g.l.length ? 0 : 0) + 3] as [number, number]).map(([x, y], i) => [x, Math.min(y, P[i][1] + 3)] as [number, number]), [7, 4, 13]); }
  slabs.forEach((f) => f());
  return { px, ax: cx, ay: cy };
}
