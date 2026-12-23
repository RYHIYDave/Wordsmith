// THE CHAINED ONE PAINTED ANEW IN HIS ENTRANCE (godot/scripts/boss_cines/chained.gd): the same scene to the frame (art/chained_scene.ts: his bones, his chains, its
// times, its two fronts), he painted as his fight has him now (art/chained_anew.ts). The iron glows where the haul strains it. Its last pictures bring him into the
// new stand of his fight. The pillars and the dust are the scene's own (art/chained_pillars.ts).
import { BALL_R, CA_BONES, CK, clamp } from './chained_anew';
import type { CoExtra, CoFrame } from './chained_anew';
import { CA_REST, Light, boned, caFrame, mixed, scaleS, solidsOf, unscaled } from './chained_anew_moves';
import { CO_REST, footOn, plantBy, plantOf } from './bosses3';
import { alongPath } from './boss_chains';
import { FEET, GO, HAUL_AT, ROAR_END, SCENE_LONG, SETTLE_LONG, STRODE, WAIT_LONG, chainedEntrance, linkAt, strain } from './chained_scene';
import type { SceneView } from './chained_pillars';
import { skeletonAt } from './new_mobs3';
import { add, bonesAt, len, lerp3, mul, norm, project, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const B = CA_BONES, KEEP = 1 / 120, HIGH = 221, IDLE_FPS = 10;
export interface CaList { name: string; fps: number; frames: CoFrame[]; /** hung from where he has come to stand, not from where he hung */ on: boolean }
export function caEntrance(view: SceneView): { lists: CaList[]; shift: { fwd: number; left: number }; dots: readonly [number, number]; at: V3 } {
  const { mob, ropesAt, shift, dots } = chainedEntrance(view), move = (n: string) => (mob.more as Record<string, { motion: { keys: readonly unknown[] }; feet?: (t: number) => object; glint?: (t: number) => number }>)[n];
  const zero = (mob.stand.ropes as (t: number) => Record<string, readonly V3[]>)(0), end = ropesAt('settle', SETTLE_LONG);
  // (where his fight takes him up, from where he hung: his ball's own place there less its place in his stand)
  const at = sub(end.ball[end.ball.length - 1], zero.ball[zero.ball.length - 1]), AT: V3 = [at[0], at[1], 0];
  // --- into the new stand: from how he stands as he speaks, his feet stepped in one after the other
  const last = bonesAt((mob.more as never as Record<string, { motion: { keys: never } }>).scene.motion.keys, mob.stand.rest as Bones, SCENE_LONG), whole = { ...last, ...(move('scene').feet?.(SCENE_LONG) ?? {}) } as Posed;
  const small = { ...whole } as unknown as Record<string, number>;
  for (const k of ['px', 'py', 'pz', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'lfx', 'lfy', 'lfz', 'rfx', 'rfy', 'rfz']) small[k] /= CK;
  const from = { ...small, gale: 0, hunch: small.hunch ?? 0, shrug: small.shrug ?? 0 } as unknown as Posed, t0: V3 = mul(AT, 1 / CK);
  const L0 = plantOf(B, 'L', {}, CO_REST), R0 = plantOf(B, 'R', {}, CO_REST);
  const to = { ...CA_REST[0], px: CA_REST[0].px + t0[0], py: CA_REST[0].py + t0[1], ...footOn(B, 'L', plantBy(L0, t0[0], t0[1])), ...footOn(B, 'R', plantBy(R0, t0[0], t0[1])) } as Posed;
  const settle = (t: number): Skeleton => {
    const q = mixed(from, to, smooth(t / (SETTLE_LONG - 0.08))) as unknown as Record<string, number>;
    for (const [s, a] of [['l', 0.02], ['r', 0.24]] as const) { const k = clamp((t - a) / 0.24), e = smooth(k); for (const f of ['x', 'y', 'z', 'p', 't']) { const n = `${s}f${f}`; q[n] = (from as unknown as Record<string, number>)[n] * (1 - e) + (to as unknown as Record<string, number>)[n] * e; } q[`${s}fz`] += 5 * Math.sin(Math.PI * k); }
    return scaleS(boned(q as unknown as Posed));
  };
  const him = (n: string, t: number): Skeleton => (n === 'settle' ? settle(t) : skeletonAt(mob, n, t));
  // --- his hair and his rags, stepped through all of it (below 0 he hangs, breathing)
  const N0 = Math.round((3 * WAIT_LONG) / KEEP), N1 = Math.round((SCENE_LONG + SETTLE_LONG) / KEEP), NL = Math.round(WAIT_LONG / KEEP);
  const when = (u: number): Skeleton => (u < 0 ? him('idle', ((u % WAIT_LONG) + WAIT_LONG) % WAIT_LONG) : u <= SCENE_LONG ? him('scene', u) : him('settle', u - SCENE_LONG));
  let s0 = when(-3 * WAIT_LONG);
  const light = new Light(s0), kept = new Map<number, { hair: V3[][]; rags: V3[][] }>(), goal = caFrame(0, 'idle', 0);
  for (let k = -N0 + 1; k <= N1; k++) { const s1 = when(k * KEEP); light.step(s0, s1, solidsOf(unscaled(s1))); s0 = s1; if (k >= -NL) kept.set(k, light.now()); }
  const loosely = (u: number): { hair: V3[][]; rags: V3[][] } => {
    const h = kept.get(Math.round(u / KEEP)) as { hair: V3[][]; rags: V3[][] }, w = smooth((u - SCENE_LONG - SETTLE_LONG + 0.2) / 0.2);
    if (u < 0) { const a = kept.get(-NL)!, z = kept.get(0)!, q = (u + WAIT_LONG) / WAIT_LONG, fix = (n: 'hair' | 'rags') => h[n].map((l, i) => l.map((p, j) => add(p, mul(sub(a[n][i][j], z[n][i][j]), q)))); return { hair: fix('hair'), rags: fix('rags') }; }
    return w <= 0 ? h : { hair: h.hair.map((l, i) => l.map((p, j) => lerp3(p, add(goal.hair[i][j], AT), w))), rags: h.rags.map((l, i) => l.map((p, j) => lerp3(p, add(goal.rags[i][j], AT), w))) };
  };
  const frame = (n: 'idle' | 'scene' | 'settle', t: number): CoFrame => {
    const u = n === 'idle' ? t - WAIT_LONG : n === 'scene' ? t : SCENE_LONG + t, s = him(n, t), R = ropesAt(n, t), st = n === 'scene' ? strain(t) * (t < GO + 0.03 ? 1 : clamp(1 - (t - GO) / 0.45)) : 0, gl = move(n).glint?.(t) ?? 0;
    const roar = n === 'scene' ? clamp((bonesAt((mob.more as never as Record<string, { motion: { keys: never } }>).scene.motion.keys, mob.stand.rest as Bones, t).pt - 0.05) * 1.2) : 0;
    const k = n === 'settle' ? smooth(t / (SETTLE_LONG - 0.1)) : 0, shut = n === 'scene' && t > FEET ? 1 : 0.35;
    const x: CoExtra = { eyes: n === 'idle' ? 0.22 + 0.06 * Math.sin((t / WAIT_LONG) * 6.283) : Math.max(1, 1 + gl), roar, curlL: shut + (0.8 - shut) * k, curlR: shut + (0.42 - shut) * k, wristL: 0, wristR: 0, hotL: 0, hotR: 0, hotBall: 0, lamp: 1 };
    const w = n === 'settle' ? smooth((t - 0.1) / (SETTLE_LONG - 0.14)) : 0;
    // (as he hauls, and once they have snapped, their ends whip no higher than the screen between the bars can hold with his feet)
    const over = n === 'scene' ? smooth((t - 0.9) / 0.3) : 0, high = HIGH - 5 * (n === 'scene' ? smooth((t - STRODE + 0.1) / 0.3) : 0), rise = (p: V3): number => project(AT, view as never)[1] - project(p, view as never)[1], low = (l: V3[]): V3[] => l.map((p) => { const q = rise(p) - high; return q > 0 ? [p[0], p[1], p[2] - q * 0.85 * over] : p; });
    // (come to stand, his hand low: the long chain bends where it meets the floor and what is left over lies along it, behind the hand)
    const slack = n === 'scene' ? 32 * smooth((t - SCENE_LONG + 0.34) / 0.24) : n === 'settle' ? 32 : 0;
    const laid = (l: V3[]): V3[] => {
      if (slack <= 0) return l;
      let L = slack;
      for (let i = 1; i < l.length; i++) L += len(sub(l[i], l[i - 1]));
      const e = l[l.length - 1], path: V3[] = [...l.filter((p) => p[2] > 3), [e[0] - 1, e[1], 2.4], [e[0] - 70, e[1] - 26, 2.4]], out: V3[] = [path[0]];
      let left = L;
      for (let i = 1; i < path.length && left > 0; i++) { const d = len(sub(path[i], path[i - 1])), k = Math.min(1, left / d); out.push(lerp3(path[i - 1], path[i], k)); left -= d; }
      return alongPath(out, l.length - 1);
    };
    const line = (nm: 'L' | 'R' | 'ball'): V3[] => { const g = goal.ropes[nm].pts, a0 = low(alongPath(R[nm] as V3[], g.length - 1)), a = nm === 'R' ? laid(a0) : a0; return w > 0 ? a.map((p, i) => lerp3(p, add(g[i], AT), w)) : a; };
    const heat = t > HAUL_AT && st > 0.2 ? 1.15 * smooth((st - 0.2) / 0.7) : 0, ring = clamp(linkAt(t) / 20);
    const bl = line('ball'), e = bl[bl.length - 1], c: V3 = [e[0], e[1], BALL_R], up = norm(add(norm(sub(bl[bl.length - 4], c)), [0, 0, 0.5]));
    const gc = goal.ball as { c: V3; up: V3 };
    void ROAR_END;
    return { s, x, free: 0, ropes: { L: { pts: line('L'), end: 'torn', hot: heat, hotFrom: ring * 0.8 }, R: { pts: line('R'), end: 'hook', hot: heat, hotFrom: ring * 0.8 }, ball: { pts: [...bl.slice(0, -1), lerp3(add(c, mul(up, BALL_R)), add(goal.ropes.ball.pts[goal.ropes.ball.pts.length - 1], AT), w)], end: 'ball' } }, ...loosely(u), ball: { c: lerp3(c, add(gc.c, AT), w), up: norm(lerp3(up, gc.up, w)) }, t };
  };
  const run = (n: number, f: (i: number) => CoFrame): CoFrame[] => Array.from({ length: n }, (_, i) => f(i));
  return {
    shift, dots, at: AT,
    lists: [
      { name: 'idle', fps: IDLE_FPS, on: false, frames: run(Math.round(WAIT_LONG * IDLE_FPS), (i) => frame('idle', i / IDLE_FPS)) },
      { name: 'scene', fps: 30, on: false, frames: run(Math.round(STRODE * 30), (i) => frame('scene', i / 30)) },
      { name: 'rise', fps: 30, on: true, frames: run(Math.round((SCENE_LONG - STRODE) * 30) + 1, (i) => frame('scene', STRODE + i / 30)) },
      { name: 'settle', fps: 30, on: true, frames: run(Math.round(SETTLE_LONG * 30) + 1, (i) => frame('settle', i / 30)) },
    ],
  };
}
