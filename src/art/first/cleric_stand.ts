// THE CLERIC DRAWN LARGE: STANDING, RUNNING, AND AT EASE IN TOWN (27 December 2026). Her blows: art/first/cleric_moves.ts.
//   STANDING she bars the way; she breathes, the head of the flail swings slowly on its chain, a wind lifts habit and veil. Its first picture is `CF_REST`: every blow begins and ends there.
//   RUNNING she strides: chest up, head level; heel down, the weight over it, off the toes; the foot that stands goes back exactly as fast as the floor does at her pace; no knee above the belt, no hop.
//      The flail low at her right side, its head swinging beside her knee, there and back once in two steps, never lower than a hand over the floor; the shield pushed out ahead of her, where she runs.
//   IN TOWN the shield is out, the flail over her right shoulder, its head hanging behind her arm; her feet closer, her weight on one leg.
import { CF_BODY, CF_FLAIL, CF_LINE, CF_REST, haftOf, leftFoot, leftHand, rightFoot, rightHand, shieldAt } from './cleric_bones';
import type { ShieldAt } from './cleric_bones';
import type { ClericAround } from './cleric';
import { BREEZE, drape } from './cleric_habit';
import type { Cloth } from './cleric_habit';
import { hang, hungAt } from './cleric_chain';
import type { Hung, Moment, Way } from './cleric_chain';
import { add, lerp3, mul, solve, standing } from '../skeleton';
import type { Bones, Posed, Skeleton, V3 } from '../skeleton';

const B = CF_BODY, D = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v), soft = (v: number): number => { const u = clamp(v); return u * u * (3 - 2 * u); };
/** Her pace in the game (4.6 tiles a second; a tile's edge is 39.2 lengths), and how far she comes in her two steps. */
export const PACE = 4.6 * 39.19, RUN_FRAMES = 16, STRIDE = PACE * (RUN_FRAMES / 30);

export interface ClericMove { name: string; frames: number; fps: 30; loop: boolean; /** lengths over the floor in one round (a run) */ stride?: number; bones: (f: number) => Bones; head: (s: Skeleton, f: number) => V3; shield: (s: Skeleton, f: number) => ShieldAt | null; wind: (f: number) => V3; /** waves down the veil in one round */ beats: number; around?: Partial<ClericAround>; /** her cloth is that of this one */ as?: string }

const hangs = (s: Skeleton, fore: number, side: number): V3 => { // (hanging from the haft's cap: so many degrees ahead of straight down, and so many to her left)
  const { tip } = haftOf(s), a = fore * D, b = side * D;
  return add(tip, [Math.sin(a) * CF_LINE, Math.sin(b) * Math.cos(a) * CF_LINE, -Math.cos(a) * Math.cos(b) * CF_LINE]);
};

// --- STANDING: two seconds round, a picture every tenth -------------------------------------------------------------------------------------------------
const R = CF_REST;
export const STAND: ClericMove = {
  name: 'stand', frames: 60, fps: 30, loop: true, beats: 2,
  bones: (f) => { const b = 0.5 - 0.5 * Math.cos((f / 60) * TAU), late = 0.5 - 0.5 * Math.cos((f / 60) * TAU - 0.7) - (0.5 - 0.5 * Math.cos(-0.7)); return { ...R, pz: R.pz - 0.7 * b, bend: R.bend - 1.6 * b, side: R.side + 0.6 * late, rhz: R.rhz - 0.3 * b, lhz: R.lhz + 0.7 * late, lhx: R.lhx + 0.4 * late }; },
  head: (s, f) => hangs(s, 11 * Math.sin((f / 60) * TAU), 4 * Math.sin((f / 60) * TAU * 1 + 0) * 0.5),
  shield: (s) => shieldAt(s, 0),
  wind: (f) => mul(BREEZE, 1 + 0.22 * Math.sin((f / 60) * TAU)),
};

// --- RUNNING --------------------------------------------------------------------------------------------------------------------------------------------
/** One foot of a stride, `p` from where its heel comes down (0) round to there again. */
export function footOf(p0: number): { x: number; z: number; toes: number } {
  const p = ((p0 % 1) + 1) % 1, DOWN = 0.38, FRONT = 21, run = (q: number): number => FRONT - STRIDE * q;
  // (on its toes by `a`: it turns about the ball, which stays where it is on the floor)
  const ball = (a: number): readonly [number, number] => [B.ball * (1 - Math.cos(a * D)) + B.ankle * Math.sin(a * D), a > 0 ? B.ball * Math.sin(a * D) + B.ankle * Math.cos(a * D) - B.ankle : (B.heel * Math.sin(-a * D)) + B.ankle * (Math.cos(a * D) - 1)];
  if (p < DOWN) {
    const a = p < 0.07 ? -16 * (1 - soft(p / 0.07)) : 46 * soft((p - 0.2) / (DOWN - 0.2)), [dx, dz] = ball(a);
    return { x: run(p) + (a > 0 ? dx : 0), z: dz, toes: a };
  }
  const u = (p - DOWN) / (1 - DOWN), [dx, dz] = ball(46), [, dz1] = ball(-16), x0 = run(DOWN) + dx, h = (a: number, b: number, c: number, d: number, t: number): number => { const s = 1 - t; return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d; };
  // (it leaves the floor going back with it, and comes to it going back with it)
  const v = (STRIDE * (1 - DOWN)) / 3;
  return { x: h(x0, x0 - v * 0.42, FRONT + v * 0.34, FRONT, u), z: h(dz, dz + 6, 5.5, dz1, u) + 1.5 * Math.sin(Math.PI * u), toes: h(46, 62, -8, -16, u) };
}
export const RUN: ClericMove = {
  name: 'run', frames: RUN_FRAMES, fps: 30, loop: true, beats: 1, stride: STRIDE,
  bones: (f) => {
    const p = f / RUN_FRAMES, l = footOf(p), r = footOf(p + 0.5), c = Math.cos(p * TAU), s = Math.sin(p * TAU), up = Math.cos(2 * TAU * (p - 0.44));
    const lean = 9;
    return { ...standing(B), px: 1, py: 1.3 * Math.sin(p * TAU + 0.5), pz: -5.4 + 1.7 * up, yaw: -10 * c - 3, pitch: lean, roll: -2.4 * s, twist: 17 * c + 1, bend: 2, side: 2.2 * s, faceTurn: 0, faceUp: 1,
      lfx: l.x, lfy: 0.5, lfz: l.z, lfp: l.toes, lft: 7, lk: 6, rfx: r.x, rfy: -0.5, rfz: r.z, rfp: r.toes, rft: -9, rk: -8,
      ...rightHand(4 + 5 * c, -26, 45.5 + 0.8 * up, -56, 58 + 3 * c), re: -8, ...leftHand(28.5 - 1.6 * c, 12.5, 43.5 + 1.0 * up), le: -6 } as Bones;
  },
  head: (s, f) => hangs(s, -20 + 14 * Math.cos((f / RUN_FRAMES - 0.2) * TAU), -10),
  shield: (s, f) => shieldAt(s, 0),
  wind: (f) => [-222 - 10 * Math.sin((f / RUN_FRAMES) * TAU * 2), 0, 0],
};

// --- IN TOWN ----------------------------------------------------------------------------------------------------------------------------------------------
export const TOWN_REST: Bones = { ...standing(B), px: -1, py: -3, pz: -1.4, yaw: -12, pitch: -1, roll: 3.5, twist: 14, bend: 0, side: -5, faceTurn: 4, faceUp: 3,
  ...rightHand(10, -24.5, 45, 186, 46), re: 10, ...leftHand(3, 19, 32.5), le: 6, ...leftFoot(6, 5, 0, 0, 26, 24), ...rightFoot(-2, -2, 0, 0, -26, -20) } as Bones;
export const TOWN: ClericMove = {
  name: 'town', frames: 60, fps: 30, loop: true, beats: 1,
  bones: (f) => { const b = 0.5 - 0.5 * Math.cos((f / 60) * TAU); return { ...TOWN_REST, pz: TOWN_REST.pz - 0.4 * b, bend: -1.4 * b, rhz: TOWN_REST.rhz + 0.5 * b }; },
  head: (s, f) => hangs(s, -4 + 3 * Math.sin((f / 60) * TAU), -6),
  shield: () => null,
  wind: (f) => [-66 - 20 * Math.sin((f / 60) * TAU), -20, 0],
  around: { open: 0 },
};
/** RUNNING IN TOWN: no shield, the flail over her shoulder; her free arm swings with her steps, its elbow bent. */
export const TOWN_RUN: ClericMove = {
  ...RUN, name: 'town_run',
  bones: (f) => { const c = Math.cos((f / RUN_FRAMES) * TAU), up = Math.cos(2 * TAU * (f / RUN_FRAMES - 0.44)); return { ...RUN.bones(f), ...rightHand(11 + 1.5 * c, -24, 43 + 0.9 * up, 184, 44), re: 10, ...leftHand(7 - 9 * c, 17.5, 37 + 3 * Math.max(0, -c) + 0.8 * up), le: 8 } as Bones; },
  head: (s, f) => hangs(s, -12 + 6 * Math.cos((f / RUN_FRAMES - 0.2) * TAU), -6), shield: () => null, around: { open: 0 },
};
/** AS SHE COMES TO STAND the iron swings on: out of a run that stops, out of every blow that nothing follows; once under the fist and out ahead, back, less, and it hangs. Then she stands on from picture `SETTLE_TO` of `STAND`. */
export const SETTLE_TO = 36;
export const SETTLE: ClericMove = { ...STAND, name: 'settle', frames: SETTLE_TO, loop: false, as: 'stand' };
export const CF_STANDING: Record<string, ClericMove> = { stand: STAND, run: RUN, town: TOWN, town_run: TOWN_RUN, settle: SETTLE };

// --- HER CHAIN, WORKED OUT (cleric_chain.ts) ----------------------------------------------------------------------------------------------------------------
const WAYS = new Map<string, Way>();
const momentOf = (m: ClericMove) => (f: number): Moment => { const s = solve(B, m.bones(m.loop ? ((f % m.frames) + m.frames) % m.frames : f) as Posed), { tip } = haftOf(s); return { s, tip, iron: m.head(s, f), out: 1, shield: m.shield(s, f), grown: 0, gone: 0, on: m.stride ? PACE : 0 }; };
/** What pushes it, on the links and on the iron: standing, the breeze that lifts her veil; running, what she runs into. */
const BREATH = (f: number): readonly [V3, V3] => { const a = (f / 60) * TAU; return [[-760 + 260 * Math.sin(a - 0.7), -160 + 120 * Math.sin(a + 0.4), 0], [120 + 105 * Math.sin(a), 30 + 24 * Math.sin(a + 0.9), 0]]; };
/** (each step throws the iron up a little and lets it fall into its chain again; each stride swings it there and back beside her knee) */
const jolt = (f: number, k: number, links: number, iron: number): readonly [V3, V3] => { const a = (f / RUN_FRAMES) * TAU, up = 620 * k * Math.cos(2 * a - 0.9), on = 800 * k * Math.cos(a + 2.0); return [[links + 0.5 * on, -120, up], [iron + on, -60, up]]; };
const PUSH: Record<string, (f: number) => readonly [V3, V3]> = { stand: BREATH, settle: BREATH, town: (f) => { const b = mul2(BREATH(f), 0.5); return [add(b[0], [0, -420, 0]), add(b[1], [0, -260, 0])]; }, run: (f) => jolt(f, 1, -1000, -120), town_run: (f) => { const b = jolt(f, 0.45, 0, 0); return [add(b[0], [0, -700, 0]), add(b[1], [0, -700, 0])]; } };
const mul2 = (p: readonly [V3, V3], k: number): readonly [V3, V3] => [mul(p[0], k), mul(p[1], k)];
/** Swung out behind her, about to come back: where every way into standing ends. */
export function swungBack(): Hung {
  const tip = haftOf(solve(B, STAND.bones(0) as Posed)).tip, p: V3[] = [tip], A = [22, 28, 34, 38, 41, 42], n = CF_FLAIL.links;
  A.forEach((a, i) => { const l = i < n ? CF_FLAIL.chain / n : CF_FLAIL.neck, b = -5 * D; p.push(add(p[i], [-Math.sin(a * D) * l, Math.sin(b) * l, -Math.cos(a * D) * Math.cos(b) * l])); });
  return { p, v: p.map((): V3 => [0, 0, 0]) };
}
/** In town it hangs from behind her shoulder down her right side, clear of arm and wool. */
function besideHer(name: string): Hung {
  const tip = haftOf(solve(B, CF_STANDING[name].bones(0) as Posed)).tip, d: V3 = [-0.42, -0.66, -0.62], n = CF_FLAIL.links, p = Array.from({ length: n + 2 }, (_, i): V3 => add(tip, mul(d, i > n ? CF_LINE : (CF_FLAIL.chain * i) / n)));
  return { p, v: p.map((): V3 => [0, 0, 0]) };
}
export function chainOfStanding(name: string): Way {
  let w = WAYS.get(name); if (w) return w;
  const m = CF_STANDING[name], ends = name === 'settle' ? { ends: { over: 10, as: hungAt(chainOfStanding('stand'), SETTLE_TO - 1) }, from: swungBack(), drag: 0.5 } : name.startsWith('town') ? { from: besideHer(name) } : {};
  WAYS.set(name, (w = hang({ frames: m.frames, loop: m.loop, at: momentOf(m), wind: PUSH[name], cloth: clothOfStanding(name), ...ends }))); return w;
}

// --- A PICTURE OF EACH ----------------------------------------------------------------------------------------------------------------------------------------
const DRAPED = new Map<string, Cloth[]>();
export function clothOfStanding(name: string): Cloth[] {
  const m = CF_STANDING[name]; if (m.as) return clothOfStanding(m.as);
  let c = DRAPED.get(name); if (!c) DRAPED.set(name, (c = drape((g) => solve(B, m.bones(((g % m.frames) + m.frames) % m.frames) as Posed), m.frames, { loop: true, wind: m.wind, beats: m.beats })));
  return c;
}
/** A picture of hers: her bones, and all the painter is told beside them. */
export function frameOf(m: ClericMove, f: number): { s: Skeleton; around: ClericAround } {
  const at = (g: number): Skeleton => solve(B, m.bones(((g % m.frames) + m.frames) % m.frames) as Posed);
  if (m.as) { const a = frameOf(CF_STANDING[m.as], f), h = hungAt(chainOfStanding(m.name), f).p; return { s: a.s, around: { ...a.around, head: h[h.length - 1], links: h.slice(0, -1) } }; }
  const cloth = clothOfStanding(m.name), s = at(f), h = hungAt(chainOfStanding(m.name), f).p;
  return { s, around: { cloth: cloth[((Math.round(f) % m.frames) + m.frames) % m.frames], head: h[h.length - 1], links: h.slice(0, -1), shield: m.shield(s, f), turn: 6 * Math.sin((f / m.frames) * TAU), ...m.around } };
}
void lerp3; void CF_FLAIL;
