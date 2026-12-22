// THE HEADSMAN'S ENTRANCE SCENE: WHAT ITS MOVES SHARE (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). Nothing of the game imports
// it: his entrance's moves are painted from it and baked by tools/godot_bake_entrance_move.ts, played by his entrance only
// (godot/scripts/boss_cines/headsman.gd), behind BOSS_INTROS (off).
//
// THE SCENE, in his yard: at his work, the haft back over his shoulder (a whetstone drawn slowly out along his axe's edge, sparks: headsman2_whet.ts);
// the axe stood up to the light; his list, shaken open to the floor, read down, a name found (headsman2_list.ts); his head snaps up and round, and he whips about
// into the crouch his vault begins from (headsman2_turn.ts); then his vault, as the game draws it, from that crouch on.
//
// ONE FRAME FOR ALL OF IT: every pose is said in his vault's own frame, facing the hero (the game turns him to the hero as each move
// begins: boss_cine.gd `face`), so that the last frame of the turn IS the vault's crouch, and the vault takes over with no jump. At
// his work his body is turned round (`turned`): his back to the hero, his front to whoever looks on from the other side.
// A move is written facing ahead (+x) as every move of his is, then turned.

import { footOn } from './bosses3';
import type { Plant } from './bosses3';
import { drawFor, AXE2_LEN, H2_BODY, axe2Of, axeWay } from './headsman2';
import type { P } from './headsman2';
import { H2_READY } from './headsman2_moves';
import { add, bonesAt, elbowFor, heading, mul, norm, solve } from './skeleton';
import type { Bones, Key3, Motion, Posed, Skeleton, V3 } from './skeleton';

export const B = H2_BODY;
export const R = H2_READY;
export const FPS = 30;

/**
 * HOW HE STANDS AT HIS WORK (degrees, to his left, from facing the hero): nearly to the eye that looks on from his yard's south (the side
 * the game draws as `side`; boss_cines/headsman.gd work_at), his back to the wall, the hero away to his left. Turned the more round (135, as
 * he first was) his haft ran from the floor to his middle and his near arm lay across the blade; so, the haft goes off to his right, the
 * blade lies flat to the eye, and an arm comes to it from each side (the owner's first note, 22 Dec 2026; his pose: B of the three shown in
 * docs/audit/2026-12-22/headsman/honing_poses.png).
 */
export const ROUND = -95;
const rot = (x: number, y: number, deg: number): [number, number] => {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  return [x * c - y * s, x * s + y * c];
};
/** A way on the floor turned `deg` about upright. */
export const turnedV = (v: V3, deg = ROUND): V3 => {
  const [x, y] = rot(v[0], v[1], deg);
  return [x, y, v[2]];
};

/** A POSE TURNED ROUND where he stands (`deg` to his left): his body, his hands put on the floor's axes, his knees, his axe's ways; his feet are the footwork's. */
export function turned(p: P, deg = ROUND): P {
  const q: P = { ...p };
  q.yaw = ((p.yaw ?? R.yaw) as number) + deg;
  [q.px, q.py] = rot((p.px ?? R.px) as number, (p.py ?? R.py) as number, deg);
  if (p.rhIn === 2) [q.rhx, q.rhy] = rot(p.rhx as number, p.rhy as number, deg);
  if (p.lhIn === 2) [q.lhx, q.lhy] = rot(p.lhx as number, p.lhy as number, deg);
  if (p.wAz !== undefined) q.wAz = (p.wAz as number) + deg;
  if (p.pAz !== undefined) q.pAz = (p.pAz as number) + deg;
  q.lk = ((p.lk ?? R.lk) as number) + deg;
  q.rk = ((p.rk ?? R.rk) as number) + deg;
  return q;
}
/** A foot's spot turned round (`deg`). */
export const turnedPlant = (p: Plant, deg = ROUND): Plant => ({ ...p, at: rot(p.at[0], p.at[1], deg), turn: p.turn + deg });

/** His left elbow pointed as near `want` (a way on the floor's axes, as turned) as his arm lets it, for a pose as it is (turned). */
export function leftElbow(pose: P, want: V3): P {
  return { ...pose, le: elbowFor(B, { ...R, ...pose } as Posed, true, norm(want)) };
}
export function rightElbow(pose: P, want: V3): P {
  return { ...pose, re: elbowFor(B, { ...R, ...pose } as Posed, false, norm(want)) };
}

/** The axe held: the right hand at `hand` on the floor's axes, its haft running `pt`, its edge facing `out`, the hand `draw` up it. */
export const gripOf = (hand: V3, pt: V3, out: V3, draw: number): P => ({ rhIn: 2, rhx: hand[0], rhy: hand[1], rhz: hand[2], ...axeWay(pt, out), draw });

/** A posed frame of a move (its keys and its feet) at `t`. */
export function posedAt(keys: ReadonlyArray<Key3>, feet: (t: number) => P, t: number): Posed {
  return { ...bonesAt(keys, R, t), ...feet(t) } as Posed;
}
/** His axe as he holds it at `t` of a move. */
export function axeAt(keys: ReadonlyArray<Key3>, feet: (t: number) => P, t: number): ReturnType<typeof axe2Of> {
  const q = posedAt(keys, feet, t);
  return axe2Of(solve(B, q), q);
}

/** His feet planted where they stand in his guard, turned round. */
export const feetOf = (plants: Record<'L' | 'R', Plant>): P => ({ ...footOn(B, 'L', plants.L), ...footOn(B, 'R', plants.R) });

export { heading };

// ---------------------------------------------------------------------------------------------
// WHERE HE LOOKS (22 Dec 2026, after the owner's word on his head in the film: "kinda wonky", "Kinda noodles around"). THE HEAD IS
// THE STILLEST PART OF A MAN AT WORK: his eyes hold what they look at, the neck gives, and his back and shoulders work UNDER it. A pose's
// `faceTurn` and `faceUp` are ways in the world, not on his chest (art/skeleton.ts solve): each look is said so, one for each beat, within
// his neck's reach in every frame it holds, and laid over the moves at every frame: one clean move between two of them.
/** A look: the way of his face (degrees to his left of the way to the hero, and up), and his head's tip to its right. */
export interface Look { az: number; up: number; tilt: number }
/** THE EDGE, down along it at the stone, his hood leaning toward it: all through his honing. */
export const LOOK_EDGE: Look = { az: -40, up: -30, tilt: -23 };
/** THE AXE HELD TO THE LIGHT: his hood come upright, his eyes up along its edge, stood beside him; not at the eye. */
export const LOOK_LIGHT: Look = { az: -155, up: 5, tilt: 27 };
/** THE LIST: bent over it; and sunk a little further by the time he is on the name. */
export const LOOK_LIST: Look = { az: -66, up: -38, tilt: -13 };
export const LOOK_NAME: Look = { az: -66, up: -40, tilt: -14 };
/** THE HERO: straight at you over his left shoulder. */
export const LOOK_HERO: Look = { az: -14, up: -15, tilt: -16 };

/** His look at `t`: held at each of `looks`, one eased move from one to the next between `from` and `to` (seconds); `lean`, its tip's own
 * ease, so that his hood's point goes one way on the screen as his face comes round. */
export function lookAt(looks: ReadonlyArray<{ look: Look; from: number; to: number; ease?: (k: number) => number; lean?: (k: number) => number }>, start: Look, t: number): Look {
  let now = start;
  for (const l of looks) {
    if (t <= l.from) return now;
    const k0 = Math.min(1, (t - l.from) / Math.max(1e-9, l.to - l.from));
    const k = l.ease ? l.ease(k0) : k0 * k0 * (3 - 2 * k0);
    if (k0 < 1) return { az: now.az + (l.look.az - now.az) * k, up: now.up + (l.look.up - now.up) * k, tilt: now.tilt + (l.look.tilt - now.tilt) * (l.lean ? l.lean(k0) : k) };
    now = l.look;
  }
  return now;
}
/** A move with his looks laid over it: at every key (a smoothed move has one at every frame) his face as `look` says; nothing else of it changed. */
export const looking = (m: Motion, look: (t: number) => Look): Motion => ({
  ...m,
  keys: m.keys.map((k) => {
    const l = look(k.at);
    return { ...k, pose: { ...k.pose, faceTurn: l.az, faceUp: l.up, faceTilt: l.tilt } };
  }),
});
/** How far his hood's point is left behind: by what his HEAD has come since the frame before (not his body), a little, and at rest with it. */
export function hoodLag(now: V3, before: V3): V3 {
  const d: V3 = [(before[0] - now[0]) * 0.35, (before[1] - now[1]) * 0.35, (before[2] - now[2]) * 0.35];
  const l = Math.hypot(d[0], d[1], d[2]);
  const k = l > HOOD_LAG_MOST ? HOOD_LAG_MOST / l : 1;
  return [d[0] * k, d[1] * k, d[2] * k];
}
export const HOOD_LAG_MOST = 1.4;

// ---------------------------------------------------------------------------------------------
// HOW A POSE OF THE SCENE IS SAID: his body as a man stands (the way he faces, how far he bows and toward where), his axe as a thing in
// the world (where its eye is, the way the haft runs, the way its edge faces, how far up it his right hand holds it), his left hand as a
// place. Then every frame is worked out from those, along one smooth curve through the keys with no swing past any of them (`acted`).
export interface Stand {
  az: number; twist: number; px: number; py: number; pz: number;
  /** How far he bows (from the hips; and more from the waist up), toward the way he faces; and the curl of his upper back. */
  lean: number; bend: number; hunch: number;
  /** The axe: its eye, the haft's way, its edge's way, his right hand's hold on it from its foot. */
  eye: V3; pt: V3; out: V3; hold: number;
  /** His left hand; the ways his elbows point. */
  lh: V3; le: V3; re: V3;
}
export interface Act extends Stand { at: number }
/** His axe as such a pose has it. */
export function standAxe(p: Stand): ReturnType<typeof axe2Of> {
  const pt = norm(p.pt);
  const handR = add(p.eye, mul(pt, p.hold - AXE2_LEN));
  return axe2Of({ point: pt, handR } as unknown as Skeleton, { ...axeWay(pt, p.out), draw: drawFor(p.hold) } as unknown as Posed);
}
/** The bones' pose of it (his feet are the footwork's: `feet`, for his elbows to be found by). */
export function bonesOf(p: Stand, feet: P): P {
  const c = Math.cos((p.az * Math.PI) / 180);
  const s = Math.sin((p.az * Math.PI) / 180);
  const pt = norm(p.pt);
  const rh = add(p.eye, mul(pt, p.hold - AXE2_LEN));
  // (a bow is said in the world, `pitch` toward the hero and `roll` to his right of that way: so a man turned round bows toward what is before HIM)
  const q: P = {
    yaw: p.az, twist: p.twist, px: p.px, py: p.py, pz: p.pz, pitch: p.lean * c, roll: -p.lean * s, bend: p.bend * c, side: -p.bend * s, hunch: p.hunch, shrug: 0,
    lk: -76, rk: -120, lkUp: 0, rkUp: 0, rhIn: 2, rhx: rh[0], rhy: rh[1], rhz: rh[2], ...axeWay(pt, p.out), draw: drawFor(p.hold), lhIn: 2, lhx: p.lh[0], lhy: p.lh[1], lhz: p.lh[2],
  };
  const whole = { ...R, ...q, ...feet } as Posed;
  return { ...q, le: elbowFor(B, whole, true, norm(p.le)), re: elbowFor(B, whole, false, norm(p.re)) };
}
/** A number along keys at `t`: one curve through them, level at a key it turns at or rests on, so that it never swings past one. */
export function along1(at: readonly number[], v: readonly number[], t: number): number {
  const n = at.length;
  if (t <= at[0]) return v[0];
  if (t >= at[n - 1]) return v[n - 1];
  let i = 0;
  while (i < n - 2 && t > at[i + 1]) i++;
  const slope = (j: number): number => {
    if (j === 0 || j === n - 1) return 0;
    const a = (v[j] - v[j - 1]) / (at[j] - at[j - 1]);
    const b = (v[j + 1] - v[j]) / (at[j + 1] - at[j]);
    if (a * b <= 0) return 0;
    return (2 * a * b) / (a + b);
  };
  const T = at[i + 1] - at[i];
  const u = (t - at[i]) / T;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * slope(i) * T + (-2 * u3 + 3 * u2) * v[i + 1] + (u3 - u2) * slope(i + 1) * T;
}
/** Such a pose at `t` along its keys. */
export function standAt(keys: readonly Act[], t: number): Stand {
  const at = keys.map((k) => k.at);
  const n1 = (f: 'az' | 'twist' | 'px' | 'py' | 'pz' | 'lean' | 'bend' | 'hunch' | 'hold'): number => along1(at, keys.map((k) => k[f]), t);
  const v3 = (f: 'eye' | 'pt' | 'out' | 'lh' | 'le' | 're'): V3 => [0, 1, 2].map((j) => along1(at, keys.map((k) => k[f][j]), t)) as unknown as V3;
  return { az: n1('az'), twist: n1('twist'), px: n1('px'), py: n1('py'), pz: n1('pz'), lean: n1('lean'), bend: n1('bend'), hunch: n1('hunch'), hold: n1('hold'), eye: v3('eye'), pt: norm(v3('pt')), out: norm(v3('out')), lh: v3('lh'), le: norm(v3('le')), re: norm(v3('re')) };
}
/** A move of the scene: a key at every frame, his looks laid over it. */
export function acted(keys: readonly Act[], feet: P, look: (t: number) => Look, last = keys[keys.length - 1].at): Key3[] {
  const out: Key3[] = [];
  for (let fr = 0; fr <= Math.round(last * FPS); fr++) {
    const t = fr / FPS;
    const l = look(t);
    out.push({ at: t, pose: { ...bonesOf(standAt(keys, t), feet), faceTurn: l.az, faceUp: l.up, faceTilt: l.tilt }, ease: 'lin' });
  }
  return out;
}

/**
 * A MOVE MADE SMOOTH: a key at every frame (thirty a second) from the first key to the last of `upTo`, every number of the pose along
 * one smooth curve through the keys (each key's slope the line from the key before it to the key after; at rest at the first and the
 * last): so that nothing starts, stops or turns at a key but as the curve does (the boss checks' jerks: art/boss_checks.ts). What is not
 * a number (which way a hand is measured) is the key's at or before the frame, and must not change between the keys smoothed: every
 * hand of these moves is said on the floor's axes. Keys after `upTo` are kept as they are.
 */
export function smoothed(m: Motion, upTo = Infinity): Motion {
  const keys = m.keys.filter((k) => k.at <= upTo + 1e-9);
  const rest = m.keys.filter((k) => k.at > upTo + 1e-9);
  const n = keys.length;
  if (n < 3) return m;
  const full = keys.map((k) => ({ ...R, ...k.pose }) as unknown as Record<string, unknown>);
  const fields = Object.keys(full[0]).filter((f) => full.every((q) => typeof q[f] === 'number'));
  const at = keys.map((k) => k.at);
  const slope = (v: number[], i: number): number => (i === 0 || i === n - 1 ? 0 : (v[i + 1] - v[i - 1]) / (at[i + 1] - at[i - 1]));
  const hermite = (a: number, b: number, ma: number, mb: number, u: number): number => {
    const u2 = u * u;
    const u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * ma + (-2 * u3 + 3 * u2) * b + (u3 - u2) * mb;
  };
  const series: Record<string, number[]> = {};
  for (const f of fields) series[f] = full.map((q) => q[f] as number);
  const out: Key3[] = [];
  const last = at[n - 1];
  for (let fr = 0; fr * (1 / FPS) <= last + 1e-9; fr++) {
    const t = Math.min(last, fr / FPS);
    let i = 0;
    while (i < n - 2 && t > at[i + 1]) i++;
    const T = at[i + 1] - at[i];
    const u = T > 0 ? Math.min(1, Math.max(0, (t - at[i]) / T)) : 1;
    const pose: Record<string, unknown> = { ...(keys[u >= 1 ? i + 1 : i].pose as Record<string, unknown>) };
    for (const f of fields) pose[f] = hermite(series[f][i], series[f][i + 1], slope(series[f], i) * T, slope(series[f], i + 1) * T, u);
    out.push({ at: t, pose: pose as P, ease: 'lin' });
  }
  return { ...m, keys: [...out, ...rest] };
}
