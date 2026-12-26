// THE RANGER'S SIX ANIMALS, PAINTED ANEW beside his new paint, behind a switch that is OFF (`COMPANIONS_ANEW`; godot/scripts/companions.gd reads the
// pictures only with its own switch of that name): a hawk, a snake, a wolf, a bat, a fox and a tortoise, each a NEW drawing with the tool
// the new heroes are made with (art/anew_solid.ts). What stays: which six, their colours by nature, their lists, their lengths and the moment each
// bites (art/companions_art_moves.ts). What is new: every shape, the light, the paint, and FOUR true sides, none of them a mirror's.
import type { GameView, Stage } from './skin';
import { stage } from './skin';
import { turnedStage } from './warrior_up';
import { Solid7, paint7, steady } from './anew_solid';
import { Px, rgba } from '../engine/px';
import type { Drawn7 } from './anew_solid';
import type { V3 } from './skeleton';
import { TILE3 } from './new_mobs3';
import { COMP_ATTACK, COMP_GAIT, TORT_FEET, quadPose, tortPose } from './companions_art_moves';
import type { Kind, QuadPose } from './companions_art_moves';
import { WOUND, layGift, layWake } from './companions_anew_gifts';
import { FOX_FEET, foxAnew } from './companions_anew_fox';
import { snakeAnew, snakeCoil } from './companions_anew_snake';
import { tortoiseAnew } from './companions_anew_tortoise';
import { batAnew, hangOf, hawkAnew } from './companions_anew_wings';
import { WOLF_FEET, wolfAnew } from './companions_anew_wolf';

/** The four ways they are painted from, as the game numbers a figure of four sides (godot/scripts/baked_figure.gd): how far each is turned. */
export const ANEW_SIDES = ['front', 'back', 'frontL', 'backL'] as const;
export type AnewSide = (typeof ANEW_SIDES)[number];
const SPIN: Record<AnewSide, number> = { front: 0, back: 90, frontL: -90, backL: 180 };
/** The canvas they are painted on, and the floor point under them on it. */
export const ANEW_CANVAS = { w: 232, h: 184, ax: 116, ay: 128 };
export const ANEW_RIM = '#22d0e0';

/** How large each is on the screen beside how it is sculpted: none more than a seventh over October's. */
const SIZE: Record<Kind, number> = { hawk: 1, snake: 1, wolf: 0.93, bat: 1, fox: 0.94, tortoise: 0.94 };
/** A walker's feet as its sculptor is to have them, so that made `k` as large they go over the floor just as fast as before. */
function strode<T extends { feet: V3[] }>(P: T, rest: readonly V3[], k: number): T {
  return { ...P, feet: P.feet.map((f, i) => [rest[i][0] + (f[0] - rest[i][0]) / k, f[1], f[2]] as V3) };
}
/** THE LOPE: the back is lowest as the forepaws take the weight and highest in the long moment when no paw is down (from `off` of the turn to its end): body
 * and paws go up together, and the shade stays on the floor under them. */
function loped(P: QuadPose, k: 'wolf' | 'fox', which: string, t: number): QuadPose {
  if (which !== 'walk') return P;
  const T = COMP_GAIT[k].period, ph = t / T - Math.floor(t / T), off = k === 'wolf' ? 0.74 : 0.72, up = ph > off ? Math.sin((Math.PI * (ph - off)) / (1 - off)) : 0;
  const hop = 3.2 * up;
  return { ...P, z: 0.9 * Math.cos(Math.PI * 2 * (ph - 0.87)) - 0.3 + hop, feet: P.feet.map((f) => (ph > off ? [f[0], f[1], f[2] + hop] as V3 : f)) };
}
/** The whole of it made `k` as large about the floor point under it. */
function sized(b: Solid7, k: number): void {
  if (k === 1) return;
  const by = (p: V3): V3 => [p[0] * k, p[1] * k, p[2] * k];
  for (const t of b.tris) (t as { p: readonly [V3, V3, V3] }).p = [by(t.p[0]), by(t.p[1]), by(t.p[2])];
  for (const d of b.dots) d.p = by(d.p);
}
/** One of them at a moment, laid in pieces. */
export function animalSolid(k: Kind, which: string, t: number, side: AnewSide): { b: Solid7; tip: V3; paws: V3[]; mid: V3 } {
  const b = new Solid7();
  b.sun = 0.55;
  // (he who looks stands to the right of one who faces to the right of the picture, to the left of the others)
  const eyeR = side === 'front' || side === 'back' ? 1 : -1, away = side === 'back' || side === 'backL';
  const z = SIZE[k];
  const made = ((): { tip: V3; paws: V3[]; mid: V3 } => {
    switch (k) {
      case 'hawk': return hawkAnew(b, hangOf('hawk', which, t, eyeR, away));
      case 'bat': return batAnew(b, hangOf('bat', which, t, eyeR, away));
      case 'fox': return foxAnew(b, strode(loped(quadPose(FOX_FEET, which, t), 'fox', which, t), FOX_FEET.feet, z));
      case 'snake': return snakeAnew(b, snakeCoil(which, t, side === 'frontL' || side === 'back'));
      case 'tortoise': return tortoiseAnew(b, strode(tortPose(which, t), TORT_FEET, z));
      default: return wolfAnew(b, strode(loped(quadPose(WOLF_FEET, which, t), 'wolf', which, t), WOLF_FEET.feet, z));
    }
  })();
  sized(b, z);
  const by = (p: V3): V3 => [p[0] * z, p[1] * z, p[2] * z];
  return { b, tip: by(made.tip), paws: made.paws.map(by), mid: by(made.mid) };
}
export function animalStage(side: AnewSide): Stage {
  return turnedStage(stage('front' as GameView, ANEW_CANVAS.ax, ANEW_CANVAS.ay, ANEW_CANVAS), SPIN[side]);
}
/** How broad the air is torn by what strikes (picture dots): talons, a head, jaws, a muzzle, a nose, a shell; 0: not at all. */
const WAKE: Record<Kind, number> = { hawk: 6, snake: 0, wolf: 6.5, bat: 5, fox: 5, tortoise: 7 };
/** One picture of it; of its bite, with the wake of the strike under it and what it leaves over it. */
export function animalPainted(k: Kind, which: string, t: number, side: AnewSide, rim: string | null = ANEW_RIM): Drawn7 {
  const A = animalSolid(k, which, t, side);
  const D = paint7(A.b, animalStage(side), [], ANEW_CANVAS.w, ANEW_CANVAS.h, rim);
  if (which !== 'attack') return D;
  const st = animalStage(side), at = (p: V3): readonly [number, number] => { const q = st.at(p); return [q[0], q[1]]; }, H = COMP_ATTACK;
  const tip = (tt: number): V3 => animalSolid(k, 'attack', tt, side).tip;
  if (WAKE[k] > 0 && t > H.strike + 0.01 && t < H.hit + 0.01) layWake(D.px, Array.from({ length: 9 }, (_, i) => at(tip(H.strike - 0.01 + ((t - H.strike + 0.004) * i) / 8))), WAKE[k], k.length);
  layGift(D.px, k, t - H.hit, at, (since) => tip(H.hit + since), A.mid);
  return D;
}

/** A whole list of it from a side, `n` pictures at `fps`: each dot's tone held still from picture to picture where nothing moves over it. */
export function animalList(k: Kind, which: string, n: number, fps: number, side: AnewSide): Px[] {
  const round = which !== 'attack';
  const all = Array.from({ length: n }, (_, i) => animalPainted(k, which, i / fps, side));
  return all.map((_, i) => {
    const near = [-1, 0, 1].map((d) => (round ? all[(i + d + n) % n] : all[Math.max(0, Math.min(n - 1, i + d))]));
    return steady(near, 1, 1);
  });
}
/** ITS SHADE ON THE FLOOR: how long and how broad (tiles, half its lengths), how dark; and how far before its own spot it lies in each picture of its bite. */
export function animalShade(k: Kind, bite: { n: number; fps: number }): { long: number; wide: number; dark: number; bite: number[] } {
  const S: Record<Kind, readonly [number, number, number]> = { hawk: [0.15, 0.27, 0.2], snake: [0.33, 0.19, 0.28], wolf: [0.4, 0.17, 0.3], bat: [0.13, 0.25, 0.2], fox: [0.31, 0.12, 0.28], tortoise: [0.33, 0.26, 0.3] };
  const [long, wide, dark] = S[k], rest = animalSolid(k, 'attack', 0, 'front').mid[0];
  return { long, wide, dark, bite: Array.from({ length: bite.n }, (_, i) => Math.round(((animalSolid(k, 'attack', i / bite.fps, 'front').mid[0] - rest) / TILE3) * 1000) / 1000) };
}
/** WHERE ITS BLOW LANDS, seen from a side: how far from its own spot on the floor (picture dots, right and down), on the floor under the struck place; `more`: that
 * much farther the way it strikes (the snake's wound is before its snout, the flyers stop at the foe's near side). For those that may give way for it as they
 * draw back: the snake, and the two that fly (one on its paws would slide). */
const BEYOND: Partial<Record<Kind, number>> = { snake: WOUND, bat: 9, hawk: 2 };
export function animalWound(k: Kind, side: AnewSide): readonly [number, number] | null {
  const more = BEYOND[k];
  if (more === undefined) return null;
  const st = animalStage(side), T = animalSolid(k, 'attack', COMP_ATTACK.hit, side).tip, p = st.at([T[0], T[1], 0]), q = st.at([T[0] + 10, T[1], 0]), n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [Math.round((p[0] - ANEW_CANVAS.ax + ((q[0] - p[0]) / n) * more) * 10) / 10, Math.round((p[1] - ANEW_CANVAS.ay + ((q[1] - p[1]) / n) * more) * 10) / 10];
}
/** THEIR ICONS, square: the head of each out of its own sculpt (the bat's whole, for its sails), larger than in the game and looking to the right, in an eight-sided medal with the friend's
 * cyan round it, as the knots of the talents page have it: so small, a whole animal is a dark spot on a dark button. */
export const ANEW_ICON = 54;
/** From which list, when, how much larger, and where its head's end lies from the middle (picture dots). */
const ICON: Record<Kind, readonly [string, number, AnewSide, number, number, number]> = {
  hawk: ['attack', 0.15, 'front', 2.2, -3, 17], snake: ['attack', 0.3667, 'front', 1.7, 9, 2], wolf: ['stand', 0, 'front', 1.8, 16, 8], bat: ['stand', 0.05, 'back', 1.2, 10, -3], fox: ['stand', 0.6, 'front', 2.1, 16, 5], tortoise: ['stand', 0.8, 'front', 1.75, 15, 6],
};
const MEDAL = { ring: '#22d0e0', dark: '#0a1030', ground: '#1c5068', low: '#143a54' } as const;
export function animalIcon(k: Kind): Px {
  const [which, t, side, by, dx, dy] = ICON[k], A = animalSolid(k, which, t, side), C = { w: 420, h: 380 }, N = ANEW_ICON;
  sized(A.b, by);
  const st = turnedStage(stage('front' as GameView, C.w / 2, 270, C), SPIN[side]), at = st.at([A.tip[0] * by, A.tip[1] * by, A.tip[2] * by]);
  const p = paint7(A.b, st, [], C.w, C.h, null).px.crop(Math.round(at[0] - dx - N / 2), Math.round(at[1] - dy - N / 2), N, N);
  // (how far a dot lies inside the eight sides)
  const inside = (x: number, y: number): number => { const u = Math.abs(x + 0.5 - N / 2), v = Math.abs(y + 0.5 - N / 2), R = N / 2; return Math.min(R - u, R - v, R * 1.42 - u - v); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, d = inside(x, y);
    const c = d <= 0 ? null : d <= 1 ? MEDAL.dark : d <= 3 ? MEDAL.ring : d <= 4 ? MEDAL.dark : p.d[i + 3] > 100 ? '' : y > N * 0.62 ? MEDAL.low : MEDAL.ground;
    if (c === null) { p.d[i + 3] = 0; continue; }
    if (c === '') { p.d[i + 3] = 255; continue; }
    const q = rgba(c);
    p.d[i] = q[0]; p.d[i + 1] = q[1]; p.d[i + 2] = q[2]; p.d[i + 3] = 255;
  }
  return p;
}
