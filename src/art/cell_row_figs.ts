// FLOOR 2'S CELL ROW: ITS TWO NEW FIGURES (the plan docs/gameplay/cell_row_and_diggers_breach.md, card 6, part 1h, pieces 8 to 10),
// drawn for Godot behind its switch CELL_ROW_LOOK (scripts/cell_row.gd), which is off: nothing of the game shows them yet.
//
// THE DEAD IN IRONS (`IRONS`): the floor's skeleton (art/monster_bones3.ts, on the heroes' bones), with iron cuffs on both wrists
// joined by a short chain, an iron collar with a broken length of chain at its front, and a fetter on its left ankle trailing a
// chain that drags and scrapes after it along the floor. It plods, its fettered leg dragged, painted for 2.2 tiles a second (the
// plan's pace; the stepping foot grips the floor). Its one blow: both cuffed fists raised high together and held (the warning),
// brought down in a flash with the chain between them, the follow-through dragging it forward. It stumbles out of a cell with its
// hands on the door's frame. It crumbles, its irons clattering down last, the collar rolling on its edge before it lies still.
//
// THE TURNKEY (`TURNKEY`): on the champion's bones and at his size, hunched and heavy: a jailer's hood of old leather with its cowl
// on his shoulders (no helmet), rusted mail under a long apron of oxblood leather, boots; at his left hip a great iron ring of keys
// as wide as his ribs, a dozen keys on it, swinging; behind it, a set of irons on a hook; an iron-shod club in his right hand.
// Standing, he lifts a key on the ring and turns it over, a habit. He walks heavy and unhurried, the keys swinging and settling. The
// cosh: the club wound back over his right shoulder, held, then down in a flash. The irons: unhooked with his left hand, whirled
// overhead on their chain, flung, his arm following through. He goes down as the champion does, to his knees on his club, then
// crumbles; his key ring strikes the floor last, and a key skids out.
//
// Both are painted from all eight sides, each truly turned (art/sides_more.ts MORE_TURN; never a mirror), so that what is in a
// right hand stays in it. Their chains are worked out as the Chained One's are (art/boss_chains.ts). Baked for Godot by
// tools/godot_bake_cell_row_figs.ts.
import type { Light } from '../engine/px';
import type { AnimSet, Clip } from './actor_types';
import { BONE, INK, hash, lazyFrames, toSprite } from './kit';
import type { Painted, Ramp } from './kit';
import { DEATH_FPS, ENEMY_RIM, FLAME, IRON, RUST, SOCKET } from './mkit';
import { SKELETON3_BODY, SKELETON3_REST } from './monster_bones3';
import { TILE3, at3, fallApartOn, momentOf, paintBits, scaled, scatter, skull, sphere } from './new_mobs3';
import type { Bit, Fall, Frame3, Mob, MobMove, Moment, Put, Ropes } from './new_mobs3';
import { Chain, SIM_KEEP, SIM_STEP, chainAt, closeLoop, stepChain } from './boss_chains';
import type { ChainHold, ChainSpec, Limb, Lump } from './boss_chains';
import { CANVAS3, eyesToward, girdle, mid, skirtOf, stage, wornOn } from './skin';
import type { Ring, Skin, Stage } from './skin';
import { about, add, bonesAt, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Build, Key3, Motion, Skeleton, V3 } from './skeleton';
import { MORE_TURN } from './sides_more';
import type { EightArt } from './sides';
import { EIGHT_ORDER } from './sides';
import { turnedStage } from './warrior_up';
import type { WuSide } from './warrior_up';


const D = Math.PI / 180;
const FR = 1 / 30;
type P = Partial<Bones>;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};

// =================================================================================================
// THINGS BOTH HAVE

/** A move's moment folded into its loop, if it goes round. */
function folded(motion: Motion, t: number): number {
  const keys = motion.keys;
  const end = keys.length ? keys[keys.length - 1].at : 0;
  const from = motion.loop;
  if (from === undefined) return Math.max(0, Math.min(end, t));
  const long = end - from;
  if (long <= 1e-6) return from;
  return from + ((((t - from) % long) + long) % long);
}
/** The bones of a move at a moment, solved. */
function bonesOf(build: Build, mv: { motion: Motion; rest: Bones }, t: number): Skeleton {
  return solve(build, bonesAt(mv.motion.keys, mv.rest, folded(mv.motion, t)));
}
/** How long a move is. */
function endOf(motion: Motion): number {
  const k = motion.keys;
  return k.length ? k[k.length - 1].at : 0;
}

/** A link of a chain: iron, a dark eye in the middle of one that lies flat to the eye. */
function linkSkin(ramp: Ramp): Skin {
  return (u, tone) => (Math.abs(u[0]) < 0.46 && Math.abs(u[1]) < 0.38 ? INK : ramp[Math.min(4, tone)]);
}
/**
 * A CHAIN along a path: links of iron, each turned a quarter round from the last, as a chain's are, one every `2.6 * size` (the
 * Chained One's, art/bosses3.ts chainAlong).
 */
function links(put: Put, part: string, piece: string, path: ReadonlyArray<V3>, size: number, ramp: Ramp = WORN): void {
  const step = 2.6 * size;
  let carry = step * 0.5;
  let n = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const d = sub(path[i], a);
    const L = len(d);
    if (L < 1e-6) continue;
    const dir = mul(d, 1 / L);
    const side0 = norm(cross(dir, Math.abs(dir[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
    let at = carry;
    while (at < L) {
      const c = add(a, mul(dir, at));
      const flat = n % 2 === 0;
      const across = flat ? side0 : norm(cross(dir, side0));
      const thin = norm(cross(dir, across));
      put(part, piece, { k: 'ball', c, ax: [mul(dir, 1.75 * size), mul(across, (flat ? 1.2 : 0.62) * size), mul(thin, 0.55 * size)], skin: flat ? linkSkin(ramp) : ramp });
      n++;
      at += step;
    }
    carry = at - L;
  }
}
/** A RING OF IRON (a cuff, a collar, a fetter, the key ring): a short tube round `axis`, `r` across and `half` along it each way. */
function ironRing(put: Put, part: string, piece: string, c: V3, axis: V3, r: number, half: number, ramp: Ramp = WORN): void {
  const a = norm(axis, [0, 0, 1]);
  const e1 = norm(cross(a, Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  const e2 = cross(a, e1);
  const ring = (k: number, w = 1): Ring => ({ c: add(c, mul(a, half * k)), u: mul(e1, r * w), v: mul(e2, r * w) });
  put(part, piece, { k: 'cloth', rings: [ring(-1, 0.96), ring(0, 1.04), ring(1, 0.96)], ramp, look: { lining: 0.12 }, rigid: true });
}
/** A ring of iron as thin as a rod is (the key ring, a shackle's bow): `n` rods round it in its plane. */
function hoop(put: Put, part: string, piece: string, c: V3, u: V3, v: V3, r: number, n = 18, ramp: Ramp = IRON, from = 0, to = 360): void {
  let last: V3 | null = null;
  for (let i = 0; i <= n; i++) {
    const a = (from + ((to - from) * i) / n) * D;
    const p = add(c, add(mul(u, Math.cos(a)), mul(v, Math.sin(a))));
    if (last) put(part, piece, { k: 'rod', a: last, b: p, ra: r, rb: r, ramp });
    last = p;
  }
}

/** A chain worked out through a move: how it is made, where it lies at the start, and what holds it each moment. */
interface RopeDef {
  spec: ChainSpec;
  lay: (s: Skeleton, t: number) => V3[];
  hold: (s: Skeleton, t: number) => ChainHold;
  limbs?: (s: Skeleton) => Limb[];
  lumps?: (s: Skeleton) => Lump[];
}
/**
 * THE CHAINS THROUGH A MOVE (art/boss_chains.ts, the Chained One's way): worked out in small steps from the move's own bones, kept
 * every SIM_KEEP. A move that goes round is worked out three times round and its last round kept, its end eased into its start
 * (closeLoop); one played once starts from its chains settled where they hang at its start. `floorV`: the floor going by under a walk.
 */
function ropesThrough(build: Build, mv: { motion: Motion; rest: Bones }, defs: Readonly<Record<string, RopeDef>>, floorV = 0, at: (t: number) => Skeleton = (t) => bonesOf(build, mv, t)): (t: number) => Ropes {
  const loops = mv.motion.loop !== undefined;
  const end = endOf(mv.motion);
  const from = mv.motion.loop ?? 0;
  const long = loops ? end - from : end;
  const out: Record<string, { t0: number; frames: V3[][] }> = {};
  for (const [name, def] of Object.entries(defs)) {
    const s0 = at(loops ? from : 0);
    const c = new Chain(def.spec, def.lay(s0, loops ? from : 0));
    // (the bones kept every SIM_KEEP, and what holds the chain between them mixed)
    const holdAt = new Map<number, { h: ChainHold; li: Limb[]; lu: Lump[] }>();
    const keep = (t: number): { h: ChainHold; li: Limb[]; lu: Lump[] } => {
      const k = Math.round(t / SIM_KEEP);
      let v = holdAt.get(k);
      if (!v) {
        const tt = k * SIM_KEEP;
        const s = at(loops ? tt : Math.max(0, Math.min(end, tt)));
        v = { h: def.hold(s, loops ? folded(mv.motion, tt) : Math.max(0, Math.min(end, tt))), li: def.limbs?.(s) ?? [], lu: def.lumps?.(s) ?? [] };
        holdAt.set(k, v);
      }
      return v;
    };
    const mix = (t: number): { h: ChainHold; li: Limb[]; lu: Lump[] } => {
      const k0 = Math.floor(t / SIM_KEEP);
      const f = t / SIM_KEEP - k0;
      const a = keep(k0 * SIM_KEEP);
      const b = keep((k0 + 1) * SIM_KEEP);
      const h: ChainHold = {
        from: a.h.from && b.h.from ? lerp3(a.h.from, b.h.from, f) : a.h.from,
        held: a.h.held.map(([i, q], j) => [i, b.h.held[j] ? lerp3(q, b.h.held[j][1], f) : q] as const),
      };
      return { h, li: f < 0.5 ? a.li : b.li, lu: f < 0.5 ? a.lu : b.lu };
    };
    const frames: V3[][] = [];
    if (loops) {
      const t0 = from;
      const rounds = 3;
      const steps = Math.round((long * rounds) / SIM_STEP);
      const perKeep = Math.round(SIM_KEEP / SIM_STEP);
      const keepFrom = Math.round((long * (rounds - 1)) / SIM_STEP);
      for (let i = 0; i <= steps; i++) {
        const t = t0 + i * SIM_STEP;
        const w = mix(t);
        stepChain(c, w.h, w.li, w.lu, floorV, SIM_STEP);
        if (i >= keepFrom && (i - keepFrom) % perKeep === 0) frames.push(c.now());
      }
      out[name] = { t0, frames: closeLoop(frames) as V3[][] };
    } else {
      // (settled first, where it hangs at the start)
      const w0 = mix(0);
      for (let i = 0; i < Math.round(0.8 / SIM_STEP); i++) stepChain(c, w0.h, w0.li, w0.lu, 0, SIM_STEP, 0.996);
      const steps = Math.round((end + 0.05) / SIM_STEP);
      const perKeep = Math.round(SIM_KEEP / SIM_STEP);
      for (let i = 0; i <= steps; i++) {
        const t = i * SIM_STEP;
        const w = mix(t);
        stepChain(c, w.h, w.li, w.lu, floorV, SIM_STEP);
        if (i % perKeep === 0) frames.push(c.now());
      }
      out[name] = { t0: 0, frames };
    }
  }
  return (t: number): Ropes => {
    const r: Record<string, ReadonlyArray<V3>> = {};
    for (const [name, tr] of Object.entries(out)) {
      const tt = loops ? from + ((((t - from) % long) + long) % long) : t;
      const pts = chainAt(tr, tt);
      if (pts) r[name] = pts;
    }
    return r;
  };
}
/** A move's chains, worked out the first time they are asked for. */
function lazyRopes(make: () => (t: number) => Ropes): (t: number) => Ropes {
  let f: ((t: number) => Ropes) | null = null;
  return (t) => (f ??= make())(t);
}

/** A trunk as a lump for a chain to keep out of. */
function lumpOf(c: V3, rot: readonly [V3, V3, V3], h: V3): Lump {
  return { c, rot, h };
}

// =================================================================================================
// 1. THE DEAD IN IRONS

const B = SKELETON3_BODY;
/** Its bones' thickness: the skeleton's. */
const R_THIGH: readonly [number, number] = [1.0, 0.85];
const R_SHIN: readonly [number, number] = [0.85, 0.72];
const R_UPPER: readonly [number, number] = [0.85, 0.75];
const R_FORE: readonly [number, number] = [0.75, 0.66];
/** Its rag: sackcloth gone the colour of the cell's dirt. */
export const SACK: Ramp = ['#2a2030', '#2a2030', '#54444e', '#7e6a6e', '#7e6a6e'];
/** The rib cage (the skeleton's: art/monster_bones3.ts RIBS). */
const RIBS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [1.7, 3.9, 2.8, 0.3, 1.0],
  [4.0, 4.8, 3.2, 0.34, 1.3],
  [6.3, 5.1, 3.4, 0.42, 1.5],
  [8.6, 4.9, 3.3, 0.6, 1.6],
  [10.8, 4.3, 3.0, 0.9, 1.5],
];
/** When its rag drops into a heap as it crumbles. */
const RAG_DOWN = 0.82;
const RAG_TORN: readonly number[] = [5, 3, 1, 4, 2, 0, 1, 3, 0, 2, 4, 1, 3, 6];

/** Its pace, the plan's: 2.2 tiles a second. */
export const IRONS_PACE = 2.2;
/** The moment its blow lands: the skeleton's wind-up (0.4 s); over 0.3 s after it. */
export const IRONS_HIT = 0.4;
/** Its irons: the cuffs, the collar, the fetter (how big across, and how long along their line, each way), and its chains. */
const CUFF_R = 1.85;
const CUFF_HALF = 1.45;
const COLLAR_R = 3.9;
const COLLAR_HALF = 1.0;
const FETTER_R = 1.9;
const FETTER_HALF = 1.0;
/** Plain iron, worn bright where it rubs: lighter than the game's dark iron (mkit IRON) so that it reads on bone and in the dark. */
export const WORN: Ramp = ['#211f3a', '#2a2846', '#57547f', '#9693c0', '#bdbbe0'];
/** Rust, dull: on iron that is not the enemy's glow (mkit RUST's light end is pink). */
export const RUSTD: Ramp = ['#24162a', '#2a1a30', '#4a2c44', '#6a4258', '#6a4258'];
/** The chain between its wrists; the broken length hanging from its collar; the one trailing from its fetter (two thirds of a tile: Art's call, the plan's "a tile"). */
const WRIST_SPEC: ChainSpec = { long: 9.5, n: 7, endMass: 1, r: 0.6, endR: 0.6, air: 0.9988 };
const STUB_SPEC: ChainSpec = { long: 6.5, n: 4, endMass: 1.3, r: 0.6, endR: 0.7, air: 0.999 };
const DRAG_SPEC: ChainSpec = { long: 26, n: 14, endMass: 1.6, r: 0.6, endR: 0.9, air: 0.9992 };

/** Where its irons are: each ring's middle and the line it is round; where the chains hang from. */
interface Irons {
  cuffL: { c: V3; a: V3 };
  cuffR: { c: V3; a: V3 };
  collar: { c: V3; a: V3 };
  fetter: { c: V3; a: V3 };
  /** Where the wrist chain is on each cuff; the stub on the collar; the drag chain on the fetter. */
  wL: V3;
  wR: V3;
  stub: V3;
  drag: V3;
}
/** Square to `a`, toward `toward` (or any way, if `toward` lies along it). */
function across(a: V3, toward: V3): V3 {
  const t = sub(toward, mul(a, dot(toward, a)));
  return norm(t, norm(cross(a, [0, 0, 1]), [0, 1, 0]));
}
/** Its irons on its bones as they are. */
function ironsOn(s: Skeleton): Irons {
  const cuff = (el: V3, hand: V3): { c: V3; a: V3 } => {
    const fore = norm(sub(hand, el), [0, 0, -1]);
    return { c: add(hand, mul(fore, -2.3)), a: fore };
  };
  const cuffL = cuff(s.elbowL, s.handL);
  const cuffR = cuff(s.elbowR, s.handR);
  const up = norm(sub(s.skull, s.neck), [0, 0, 1]);
  const collar = { c: add(s.neck, mul(up, -0.5)), a: up };
  const legL = norm(sub(s.kneeL, s.ankleL), [0, 0, 1]);
  const fetter = { c: add(s.ankleL, mul(legL, 1.5)), a: legL };
  const hf = s.hips[0];
  const hl = s.hips[1];
  return {
    cuffL,
    cuffR,
    collar,
    fetter,
    wL: add(cuffL.c, mul(across(cuffL.a, sub(cuffR.c, cuffL.c)), CUFF_R + 0.3)),
    wR: add(cuffR.c, mul(across(cuffR.a, sub(cuffL.c, cuffR.c)), CUFF_R + 0.3)),
    stub: add(collar.c, mul(across(up, s.chest[0]), COLLAR_R + 0.4)),
    drag: add(fetter.c, mul(across(legL, add(mul(hf, -1), mul(hl, 0.6))), FETTER_R + 0.3)),
  };
}

// --- ITS DEATH'S IRONS: each lets go of the bones as they crumble and falls; the cuffs and the fetter clatter and lie; the collar
// lands on its edge and rolls, wobbling, round and down, the last thing to lie still (the plan: "the irons dropping last") ---
const IRONS_DIE = 1.55;
/** When each of its irons lets go (seconds into its death), and where it comes to lie (forward, to its left, from where it was). */
const IRON_DROPS = {
  cuffL: { from: 0.74, to: [2.5, 2.0] as const, hop: 1.4 },
  cuffR: { from: 0.76, to: [2.0, -2.6] as const, hop: 1.2 },
  fetter: { from: 0.78, to: [-1.0, 1.0] as const, hop: 0.8 },
  collar: { from: 0.8, to: [7.5, -4.0] as const, hop: 0 },
};
const G = 400;
/** One of its irons through its death: on the bones until it lets go, then falling, bouncing once, and lying flat. */
function droppedRing(was: { c: V3; a: V3 }, half: number, r: number, drop: { from: number; to: readonly [number, number]; hop: number }, t: number, live: { c: V3; a: V3 }): { c: V3; a: V3 } {
  if (t < drop.from) return live;
  const tau = t - drop.from;
  const restZ = half + 0.35;
  const fallT = Math.sqrt((2 * Math.max(0.5, was.c[2] - restZ)) / G);
  const bounceT = Math.sqrt((2 * Math.max(0.01, drop.hop)) / G) * 2;
  const p = Math.min(1, tau / fallT);
  let z = was.c[2] + (restZ - was.c[2]) * p * p;
  if (tau > fallT && tau < fallT + bounceT) z = restZ + drop.hop * Math.sin((Math.PI * (tau - fallT)) / bounceT);
  const k = smooth(tau / (fallT + bounceT));
  const c: V3 = [was.c[0] + drop.to[0] * k, was.c[1] + drop.to[1] * k, z];
  void r;
  // (its line turns from where it was to straight up: the ring lying flat)
  const flat = norm(lerp3(was.a[2] < 0 ? mul(was.a, -1) : was.a, [0, 0, 1], k), [0, 0, 1]);
  return { c, a: flat };
}
/**
 * THE COLLAR'S ROLL: it lands on its edge, rolls on a little way, and goes down wobbling round and round, faster and faster, till it
 * lies flat with a last clank (`COLLAR_STILL`).
 */
export const COLLAR_STILL = 1.34;
function rolledCollar(was: { c: V3; a: V3 }, t: number, live: { c: V3; a: V3 }): { c: V3; a: V3 } {
  const drop = IRON_DROPS.collar;
  if (t < drop.from) return live;
  const tau = t - drop.from;
  const fallT = Math.sqrt((2 * Math.max(0.5, was.c[2] - COLLAR_R)) / G);
  if (tau < fallT) {
    const p = tau / fallT;
    // (falling, it turns onto its edge)
    const a = norm(lerp3(was.a, [0, 1, 0.25], smooth(p)), [0, 1, 0]);
    return { c: [was.c[0] + drop.to[0] * 0.3 * p, was.c[1] + drop.to[1] * 0.3 * p, was.c[2] + (COLLAR_R - was.c[2]) * p * p], a };
  }
  // (on its edge: rolling on, and its line going up from lying along the floor to straight up, round and round)
  const k = clamp01((t - drop.from - fallT) / (COLLAR_STILL - drop.from - fallT));
  const tilt = (78 * (1 - k) ** 1.6) * D;
  const spin = (90 + 900 * k * k) * D;
  const a: V3 = [Math.sin(tilt) * Math.cos(spin), Math.sin(tilt) * Math.sin(spin), Math.cos(tilt)];
  const roll = smooth(Math.min(1, k * 2.2));
  const z = COLLAR_HALF * Math.cos(tilt) + COLLAR_R * Math.sin(tilt) + 0.3;
  return { c: [was.c[0] + drop.to[0] * (0.3 + 0.7 * roll), was.c[1] + drop.to[1] * (0.3 + 0.7 * roll), z], a };
}

/** Its rest: hunched, the skull hanging and lolling, its cuffed hands hanging together before its hips, the chain between them sagging. */
const IR_REST: Bones = {
  ...SKELETON3_REST,
  pz: -1.2, px: -0.2, yaw: -4, pitch: 5, roll: 1, twist: 2, bend: 14, side: -1,
  faceTurn: -2, faceUp: -6, faceTilt: 10,
  lfx: 1.2, lfy: 0.6, lft: 12, lk: 10, rfx: -1.6, rfy: -0.4, rft: -14, rk: -10,
  lhIn: 1, lhx: 5.2, lhy: -5.6, lhz: -15.2, le: -4,
  rhIn: 1, rhx: 4.8, rhy: 5.9, rhz: -15.4, re: 4,
  wAz: 0, wEl: -60, wRoll: 0,
  draw: 0.2, pt: 0, out: 0,
};

/** THE DEAD IN IRONS AS SOLIDS: the skeleton, its sackcloth rag, its irons and its chains. */
function ironsBits(st: Stage, m: Moment): Bit[] {
  const { s, q } = m;
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => {
    bits.push({ part, piece, shape });
  };
  const [cf, cl, cu] = s.chest;
  const knock = mul(cl, q.pt);

  // --- the legs ---
  for (const side of ['L', 'R'] as const) {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const heel = side === 'L' ? s.heelL : s.heelR;
    const toe = side === 'L' ? s.toeL : s.toeR;
    put(`leg${side}`, `thigh${side}`, { k: 'rod', a: hip, b: knee, ra: R_THIGH[0], rb: R_THIGH[1], ramp: BONE, far: true });
    put(`leg${side}`, `thigh${side}`, { k: 'ball', c: knee, ax: sphere(1.45), skin: BONE, far: true });
    put(`leg${side}`, `shin${side}`, { k: 'rod', a: knee, b: ankle, ra: R_SHIN[0], rb: R_SHIN[1], ramp: BONE, far: true });
    put(`leg${side}`, `shin${side}`, { k: 'ball', c: ankle, ax: sphere(1.0), skin: BONE, far: true });
    put(`leg${side}`, `shin${side}`, { k: 'rod', a: add(heel, [0, 0, 0.95]), b: add(toe, [0, 0, 0.75]), ra: 0.95, rb: 0.75, ramp: BONE, far: true });
  }
  // --- the pelvis, the spine, the cage ---
  const [hf, hl, hu] = s.hips;
  put('pelvis', 'pelvis', { k: 'ball', c: add(s.pelvis, mul(hu, 0.9)), ax: [mul(hf, 3.1), mul(hl, 5.0), mul(hu, 2.2)], skin: (u, tone) => (u[0] > 0.42 && u[2] < 0.25 && Math.abs(u[1]) > 0.16 && Math.abs(u[1]) < 0.56 ? INK : BONE[tone]) });
  const low = add(s.pelvis, mul(hu, 2.6));
  const backOf = (p: V3, k: number): V3 => add(p, mul(cf, -k));
  for (let i = 0; i < 4; i++) put('spine', 'spine', { k: 'ball', c: lerp3(low, backOf(s.ribs, 0.4), (i + 0.5) / 4), ax: sphere(1.12), skin: BONE });
  const neckRoot = add(s.neck, knock);
  if (dot(cf, st.eye) < 0.1) {
    put('ribs', 'spine', { k: 'rod', a: add(backOf(s.ribs, 1.6), knock), b: add(backOf(s.neck, 1.3), knock), ra: 1.0, rb: 0.9, ramp: BONE });
    for (const sg of [1, -1] as const) {
      const c = add(add(add(s.neck, mul(cu, -3.6)), mul(cf, -2.3)), add(mul(cl, sg * 3.1), knock));
      put('blades', sg > 0 ? 'upperL' : 'upperR', { k: 'ball', c, ax: [mul(norm(add(cf, mul(cl, sg * 0.3))), 0.6), mul(cl, 2.0), mul(cu, 2.4)], skin: BONE });
    }
  }
  for (let i = 0; i < RIBS.length; i++) {
    const [down, W, Dp, gap, slope] = RIBS[i];
    const c = add(add(neckRoot, mul(cu, -down)), mul(cf, Dp * 0.55));
    for (const sg of [1, -1] as const) {
      const piece = 'cage';
      let last: V3 | null = null;
      for (let k = 0; k <= 6; k++) {
        const th = gap + ((Math.PI - gap) * k) / 6;
        const p = add(add(add(c, mul(cf, Dp * Math.cos(th))), mul(cl, sg * W * Math.sin(th))), mul(cu, -slope * (1 + Math.cos(th)) * 0.5));
        if (last) {
          const midP = mid(last, p);
          const out = sub(midP, add(c, mul(cu, dot(sub(midP, c), cu))));
          if (dot(norm(out), st.eye) > -0.12) put('ribs', piece, { k: 'rod', a: last, b: p, ra: 0.72, rb: 0.72, ramp: BONE });
        }
        last = p;
      }
    }
  }
  const sternumTop = add(add(neckRoot, mul(cu, -1.0)), mul(cf, RIBS[0][2] * 1.5));
  const sternumLow = add(add(neckRoot, mul(cu, -RIBS[2][0] - 1.2)), mul(cf, RIBS[2][2] * 1.5));
  put('ribs', 'cage', { k: 'rod', a: sternumTop, b: sternumLow, ra: 0.95, rb: 0.75, ramp: BONE });

  // --- the arms: bare bone, the hands closed into fists (it strikes with them) ---
  for (const side of ['L', 'R'] as const) {
    const sh = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const hand = side === 'L' ? s.handL : s.handR;
    const fore = norm(sub(hand, el), [0, 0, -1]);
    put(`upper${side}`, `upper${side}`, { k: 'ball', c: sh, ax: sphere(1.45), skin: BONE, far: true });
    put(`upper${side}`, `upper${side}`, { k: 'rod', a: sh, b: el, ra: R_UPPER[0], rb: R_UPPER[1], ramp: BONE, far: true });
    put(`fore${side}`, `fore${side}`, { k: 'ball', c: el, ax: sphere(1.3), skin: BONE, far: true });
    put(`fore${side}`, `fore${side}`, { k: 'rod', a: el, b: add(hand, mul(fore, -1.0)), ra: R_FORE[0], rb: R_FORE[1], ramp: BONE, far: true });
    // (a fist of bone: its knuckles a row along its front)
    put(`fore${side}`, `fore${side}`, { k: 'ball', c: hand, ax: [mul(fore, 1.5), mul(norm(cross(fore, cu), cl), 1.35), mul(norm(cross(fore, cross(fore, cu)), cu), 1.15)], skin: BONE, far: true });
    put('ribs', 'cage', { k: 'rod', a: sternumTop, b: add(sh, mul(cu, 0.3)), ra: 0.72, rb: 0.72, ramp: BONE, far: true });
  }

  // --- the neck and the skull: the skeleton's, its sockets burning (hotter as it winds up: `glint`), its jaw hanging ---
  const skullAt = add(s.head, knock);
  for (const k of [0.3, 0.75]) put('neck', 'neck', { k: 'ball', c: add(lerp3(s.neck, s.skull, k), mul(knock, k)), ax: sphere(1.05), skin: BONE });
  const face = wornOn(st, s, 26);
  const [ff, fl, fu] = face;
  const eyes = eyesToward(st, s);
  const cran = at3(skullAt, face, -0.4, 0, 1.2);
  const lit = 1 - clamp01(q.out);
  const glare = lit * (1 + 0.7 * clamp01(m.glint));
  skull(st, put, 'skull', 'skull', cran, face, [5.3, 5.1, 4.7], BONE, (eyes[0] + eyes[1]) / 2, glare > 1.3 ? 1 : lit, true, 4 + 3 * Math.max(0, glare - 1));
  const hinge = at3(skullAt, face, -1.8, 0, -2.0);
  const open = clamp01(q.draw) * 34;
  const jf = about(ff, fl, open);
  const ju = about(fu, fl, open);
  const jawC = add(hinge, add(mul(jf, 3.2), mul(ju, -1.4)));
  put('mouth', 'skull', { k: 'ball', c: at3(skullAt, face, 0.9, 0, -2.3), ax: [mul(ff, 2.0), mul(fl, 2.8), mul(fu, 1.05)], skin: () => INK });
  put('jaw', 'jaw', { k: 'ball', c: jawC, ax: [mul(jf, 2.9), mul(fl, 3.5), mul(ju, 1.35)], skin: BONE });

  // --- its rag: sackcloth at its hips, torn into tongues, knotted at the back ---
  {
    const ps = { c: add(s.pelvis, mul(hu, B.waist * 0.3)), r: s.hips, h: [B.pelvisDeep, B.pelvisHalf, B.waist * 0.9] as V3 };
    const rings = skirtOf(s, B, { top: girdle(ps, -0.3, 0.6), drop: B.thigh * 0.7, wide: B.pelvisHalf + 1.1, deep: B.pelvisDeep + 0.9, lag: mul(m.come, -0.8), wind: m.wind, pad: 0.4 });
    if (!m.dying || m.t < RAG_DOWN) put('rag', 'rag', { k: 'cloth', rings, ramp: SACK, look: { folds: [35, -40, 125, -130, 180], lift: 0.4 }, torn: RAG_TORN });
    else {
      // (fallen, a scrap of sackcloth in a heap where it knelt)
      const at: V3 = [s.pelvis[0] - 1, s.pelvis[1], 0];
      const f0 = norm([hf[0], hf[1], 0], [1, 0, 0]);
      const l0: V3 = [-f0[1], f0[0], 0];
      put('heap', 'heap', { k: 'cloth', rings: [{ c: add(at, [0, 0, 1.8]), u: mul(f0, 2.6), v: mul(l0, 3.4) }, { c: add(at, [0, 0, 0.4]), u: mul(f0, 5.2), v: mul(l0, 6.4) }], ramp: SACK, look: { folds: [30, -40, 100, -120, 200], lift: 0.4 }, torn: RAG_TORN });
    }
    if (!m.dying || m.t < RAG_DOWN) put('knot', 'rag', { k: 'ball', c: at3(ps.c, s.hips, -(B.pelvisDeep + 1.1), 0.4, -0.6), ax: [mul(hf, 1.2), mul(hl, 1.5), mul(hu, 1.2)], skin: SACK });
  }

  // --- ITS IRONS: cuffs on both wrists, the collar, the fetter on its left ankle; and their chains ---
  const live = ironsOn(s);
  let ir = live;
  if (m.dying) ir = ironsDying(m.t, live);
  ironRing(put, 'cuffL', 'irons', ir.cuffL.c, ir.cuffL.a, CUFF_R, CUFF_HALF);
  ironRing(put, 'cuffR', 'irons', ir.cuffR.c, ir.cuffR.a, CUFF_R, CUFF_HALF);
  ironRing(put, 'collar', 'irons', ir.collar.c, ir.collar.a, COLLAR_R, COLLAR_HALF);
  ironRing(put, 'fetter', 'irons', ir.fetter.c, ir.fetter.a, FETTER_R, FETTER_HALF);
  // (a rivet on each, where its chain is: a speck of rust)
  for (const [c, a, r, p] of [[ir.cuffL.c, ir.cuffL.a, CUFF_R, ir.wL], [ir.cuffR.c, ir.cuffR.a, CUFF_R, ir.wR], [ir.collar.c, ir.collar.a, COLLAR_R, ir.stub], [ir.fetter.c, ir.fetter.a, FETTER_R, ir.drag]] as const) {
    void c;
    void a;
    void r;
    put('irons', 'irons', { k: 'ball', c: p, ax: sphere(0.75), skin: (_u, tone) => (tone >= 3 ? RUSTD[3] : WORN[tone]) });
  }
  const ropes = m.ropes ?? {};
  if (ropes.wrist) links(put, 'chainW', 'irons', ropes.wrist, 0.62);
  if (ropes.stub) links(put, 'chainS', 'irons', ropes.stub, 0.62);
  if (ropes.drag) links(put, 'chainD', 'irons', ropes.drag, 0.7);

  // --- ITS BLOW: the way its fists went through the air streaked as the blow lands; and the scrape of its dragging chain ---
  if (m.blur && m.trails) {
    for (const tr of m.trails) {
      for (let i = 1; i < tr.length; i++) {
        const a = tr[i - 1];
        const b = tr[i];
        const [ax, ay] = st.at(a);
        const [bx, by] = st.at(b);
        const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
        for (let j = 0; j < n; j++) put('streak', 'streak', { k: 'mote', p: lerp3(a, b, j / n), c: i < tr.length / 2 ? BONE[3] : BONE[2], size: 1 });
      }
    }
  }
  return bits;
}
/** Its irons through its death (`t` seconds in). */
function ironsDying(t: number, live: Irons): Irons {
  const was = (at: number): Irons => ironsOn(bonesOf(B, IRONS_DYING, at));
  const cuffL = droppedRing(was(IRON_DROPS.cuffL.from).cuffL, CUFF_HALF, CUFF_R, IRON_DROPS.cuffL, t, live.cuffL);
  const cuffR = droppedRing(was(IRON_DROPS.cuffR.from).cuffR, CUFF_HALF, CUFF_R, IRON_DROPS.cuffR, t, live.cuffR);
  const fetter = droppedRing(was(IRON_DROPS.fetter.from).fetter, FETTER_HALF, FETTER_R, IRON_DROPS.fetter, t, live.fetter);
  const collar = rolledCollar(was(IRON_DROPS.collar.from).collar, t, live.collar);
  const on = (r: { c: V3; a: V3 }, R: number, toward: V3): V3 => add(r.c, mul(across(r.a, sub(toward, r.c)), R + 0.3));
  return {
    cuffL,
    cuffR,
    collar,
    fetter,
    wL: t < IRON_DROPS.cuffL.from ? live.wL : on(cuffL, CUFF_R, cuffR.c),
    wR: t < IRON_DROPS.cuffR.from ? live.wR : on(cuffR, CUFF_R, cuffL.c),
    stub: t < IRON_DROPS.collar.from ? live.stub : on(collar, COLLAR_R, add(collar.c, [1, -0.4, 0])),
    drag: t < IRON_DROPS.fetter.from ? live.drag : on(fetter, FETTER_R, add(fetter.c, [-1, 0.5, 0])),
  };
}

/** Its chains, as each move holds them. */
function ironsRopes(dying = false): Record<string, RopeDef> {
  const ir = (s: Skeleton, t: number): Irons => (dying ? ironsDying(t, ironsOn(s)) : ironsOn(s));
  const legs = (s: Skeleton): Limb[] => [
    { a: s.hipL, b: s.kneeL, r: 1.2 },
    { a: s.hipR, b: s.kneeR, r: 1.2 },
    { a: s.kneeL, b: s.ankleL, r: 1.0 },
    { a: s.kneeR, b: s.ankleR, r: 1.0 },
  ];
  const body = (s: Skeleton): Lump[] => (dying ? [] : [lumpOf(add(s.pelvis, mul(s.hips[2], 1.2)), s.hips, [3.4, 5.2, 2.8]), lumpOf(lerp3(s.ribs, s.neck, 0.35), s.chest, [4.0, 5.4, 6.0])]);
  return {
    wrist: {
      spec: WRIST_SPEC,
      lay: (s, t) => {
        const i = ir(s, t);
        const m0 = add(mid(i.wL, i.wR), [0, 0, -3]);
        return [i.wL, m0, i.wR];
      },
      hold: (s, t) => {
        const i = ir(s, t);
        return { from: i.wL, held: [[WRIST_SPEC.n, i.wR]] };
      },
      limbs: dying ? undefined : legs,
      lumps: body,
    },
    stub: {
      spec: STUB_SPEC,
      lay: (s, t) => {
        const i = ir(s, t);
        return [i.stub, add(i.stub, [0.6, 0, -STUB_SPEC.long])];
      },
      hold: (s, t) => ({ from: ir(s, t).stub, held: [] }),
      lumps: body,
    },
    drag: {
      spec: DRAG_SPEC,
      lay: (s, t) => {
        const i = ir(s, t);
        const f0 = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
        const back = mul(f0, -1);
        const l0: V3 = [-f0[1], f0[0], 0];
        return [i.drag, [i.drag[0] + back[0] * 2, i.drag[1] + back[1] * 2, 0.6], add([i.drag[0], i.drag[1], 0.6], add(mul(back, 14), mul(l0, 4))), add([i.drag[0], i.drag[1], 0.6], add(mul(back, 24), mul(l0, 1)))];
      },
      hold: (s, t) => ({ from: ir(s, t).drag, held: [] }),
      limbs: dying ? undefined : (s) => [{ a: s.kneeR, b: s.ankleR, r: 1.0 }, { a: s.heelR, b: s.toeR, r: 1.0 }],
    },
  };
}

// --- ITS MOVES ---

/** STANDING: it sways on its pins, its skull lolling and settling a beat after; its jaw clacks; its cuffed hands drift and the chain between them swings. */
function irStand(): Motion {
  const R = IR_REST;
  const k = (i: number): number => i / 10;
  return {
    loop: 0,
    keys: [
      { at: 0, pose: {} },
      { at: k(3), pose: { roll: R.roll + 2, side: R.side - 1.5, yaw: R.yaw + 3, lhx: R.lhx + 0.8, rhx: R.rhx + 0.8, lhy: R.lhy - 0.6, rhy: R.rhy - 0.6 }, ease: 'io' },
      { at: k(4), pose: { roll: R.roll + 2, side: R.side - 1.5, yaw: R.yaw + 3, faceUp: R.faceUp - 4, faceTilt: R.faceTilt + 5, lhx: R.lhx + 0.9, rhx: R.rhx + 0.9, lhy: R.lhy - 0.6, rhy: R.rhy - 0.6, draw: 0 }, ease: 'out' },
      { at: k(5), pose: { roll: R.roll + 1.6, side: R.side - 1.5, yaw: R.yaw + 3, faceUp: R.faceUp - 3, faceTilt: R.faceTilt + 5, lhx: R.lhx + 0.9, rhx: R.rhx + 0.9, lhy: R.lhy - 0.6, rhy: R.rhy - 0.6, draw: 0.5 }, ease: 'hold' },
      { at: k(6), pose: { roll: R.roll + 1.2, side: R.side - 1, yaw: R.yaw + 2, faceUp: R.faceUp - 3, faceTilt: R.faceTilt + 4, lhx: R.lhx + 0.6, rhx: R.rhx + 0.6, draw: 0.05, pt: 0.5 }, ease: 'hold' },
      { at: k(8), pose: { roll: R.roll - 1.5, side: R.side + 1, yaw: R.yaw - 2, faceUp: R.faceUp + 1, faceTilt: R.faceTilt - 3, lhx: R.lhx - 0.6, rhx: R.rhx - 0.6, lhy: R.lhy + 0.5, rhy: R.rhy + 0.5, draw: 0.25 }, ease: 'io' },
      { at: k(9), pose: { roll: R.roll - 1.8, side: R.side + 1.2, yaw: R.yaw - 2, faceUp: R.faceUp + 3, faceTilt: R.faceTilt - 5, lhx: R.lhx - 0.7, rhx: R.rhx - 0.7, lhy: R.lhy + 0.5, rhy: R.rhy + 0.5 }, ease: 'out' },
      { at: k(12), pose: {}, ease: 'io' },
    ],
  };
}

/**
 * ITS WALK (the plan: the skeleton's plodding, brittle step, shorter, the fettered leg dragged): ten frames at 24 a second, painted
 * for 2.2 tiles a second. The right foot steps and grips the floor while it is down; the left, the fettered one, is dragged: its
 * toe scrapes along the floor behind it, the hip hitched to pull it through, then it takes the weight for a moment while the right
 * swings. The body lurches onto the good leg; the skull jolts; the cuffed hands swing together as one.
 */
const IR_WALK_FRAMES = 10;
const IR_WALK_FPS = 24;
function irWalk(): Motion {
  const n = IR_WALK_FRAMES;
  const d = (IRONS_PACE * TILE3) / IR_WALK_FPS;
  // (the right foot: down for six frames, travelling back with the floor; then four frames up and through)
  const RSTANCE = 6;
  const reach = (d * (RSTANCE - 1)) / 2;
  const rfoot = (j: number): [number, number, number] => {
    if (j < RSTANCE) return [reach - d * j, 0, 0];
    const k = (j - RSTANCE + 1) / (n - RSTANCE + 1);
    return [-reach + (2 * reach + d) * smooth(k) - d * 0.0, 3.4 * Math.sin(Math.PI * k), j === RSTANCE ? 18 : j === n - 1 ? -8 : 10];
  };
  // (the left: down while the right swings, travelling back with the floor; then dragged through on its toe)
  const LDOWN = [6, 7, 8, 9, 0];
  const lreach = (d * (LDOWN.length - 1)) / 2;
  const lfoot = (j: number): [number, number, number] => {
    const i = LDOWN.indexOf(j);
    if (i >= 0) return [lreach - 2.2 - d * i, 0, i === LDOWN.length - 1 ? 14 : 0];
    // (dragged: j 1..5, from behind back up to the front, its toe on the floor, the heel up)
    const k = j / 6;
    const x = -lreach - 2.2 - d + (2 * lreach + d) * smooth(k);
    return [x, 0.9 * Math.sin(Math.PI * k), 34 - 10 * k];
  };
  //            0     1     2     3     4     5     6     7     8     9
  const PZ = [-2.0, -3.0, -2.6, -1.6, -1.2, -1.8, -3.4, -2.6, -2.0, -2.0];
  const PITCH = [9, 11, 10, 8, 8, 10, 13, 11, 9, 9];
  const ROLL = [-3, -5, -6, -5, -3, 0, 5, 4, 2, -1];
  const YAW = [6, 4, 1, -3, -5, -6, -3, 1, 4, 6];
  const FACEUP = [-8, -14, -12, -8, -6, -10, -16, -12, -8, -6];
  const TILT = [8, 14, 12, 9, 6, 4, 10, 13, 10, 8];
  const JAW = [0.15, 0.6, 0.35, 0.1, 0.12, 0.3, 0.7, 0.3, 0.1, 0.1];
  const RATTLE = [0, 0.8, -0.5, 0.2, 0, 0.4, -0.9, 0.5, 0, 0];
  const SWING = [1.5, 2.2, 1.6, 0.4, -0.8, -1.8, -2.4, -1.6, -0.2, 0.8];
  const keys: Key3[] = [];
  for (let i = 0; i <= n; i++) {
    const j = i % n;
    const [rx, rz, rp] = rfoot(j);
    const [lx, lz, lp] = lfoot(j);
    const R = IR_REST;
    const pose: P = {
      px: 0.4, pz: PZ[j], pitch: PITCH[j], bend: 15 + PITCH[j] * 0.3, roll: ROLL[j], yaw: YAW[j], twist: -YAW[j] * 0.5 + 2, side: -ROLL[j] * 0.4,
      faceUp: FACEUP[j], faceTilt: TILT[j], faceTurn: -2 - YAW[j] * 0.4,
      rfx: rx, rfy: -0.6, rfz: rz, rfp: rp, rft: -12, rk: -8,
      lfx: lx, lfy: 0.8, lfz: lz, lfp: lp, lft: 14, lk: 16,
      lhIn: 1, lhx: R.lhx + 1.0 + SWING[j] * 0.6, lhy: R.lhy - SWING[j] * 0.25, lhz: R.lhz + Math.abs(SWING[j]) * 0.25,
      rhIn: 1, rhx: R.rhx + 1.0 + SWING[j] * 0.6, rhy: R.rhy - SWING[j] * 0.25, rhz: R.rhz + Math.abs(SWING[j]) * 0.25,
      draw: JAW[j], pt: RATTLE[j],
    };
    keys.push({ at: i / IR_WALK_FPS, pose, ease: 'lin' });
  }
  return { keys, loop: 0 };
}

/**
 * ITS BLOW: both cuffed fists raised high over its skull together, the chain between them, leaning back, its jaw wide, the light in
 * its sockets flaring; held there trembling (the warning); then brought down in a flash before it with all its weight, a step in on
 * its good leg; the follow-through dragging fists and chain on down and forward; then it hauls itself up again.
 */
const IR_WOUND: P = {
  px: -1.8, pz: -1.4, yaw: 4, pitch: -6, roll: 0, twist: 4, bend: -14, side: 0,
  faceUp: 18, faceTilt: 2, faceTurn: 0,
  lfx: 1.6, lfy: 0.8, lft: 10, lk: 10, rfx: -3.6, rfy: -0.6, rft: -12, rk: -8,
  lhIn: 1, lhx: -2.4, lhy: -4.6, lhz: 16.2, le: 40,
  rhIn: 1, rhx: -2.4, rhy: 4.6, rhz: 16.2, re: -40,
  draw: 1,
};
const IR_BLOW: P = {
  px: 4.2, pz: -3.2, yaw: -2, pitch: 18, roll: 0, twist: -2, bend: 24, side: 0,
  faceUp: -16, faceTilt: 6, faceTurn: 0,
  lfx: -2.6, lfy: 0.8, lfz: 0.6, lfp: 22, lft: 10, lk: 14, rfx: 8.4, rfy: -0.6, rfz: 0, rfp: 0, rft: -10, rk: -6,
  lhIn: 1, lhx: 14.5, lhy: -5.4, lhz: -10.5, le: 0,
  rhIn: 1, rhx: 14.5, rhy: 5.4, rhz: -10.5, re: 0,
  draw: 0.2,
};
function irBlow(): Motion {
  const shake = (dx: number, dz: number, more: P = {}): P => ({ ...IR_WOUND, lhx: (IR_WOUND.lhx ?? 0) + dx, rhx: (IR_WOUND.rhx ?? 0) + dx, lhz: (IR_WOUND.lhz ?? 0) + dz, rhz: (IR_WOUND.rhz ?? 0) + dz, ...more });
  const H = IRONS_HIT;
  return {
    hit: H,
    keys: [
      { at: 0, pose: {} },
      // (the fists dragged up the front of its ribs, then flung up over the skull)
      { at: 3 * FR, pose: { px: -0.6, pz: -2.0, pitch: 4, bend: 4, faceUp: 4, lhIn: 1, lhx: 6.5, lhy: -5.0, lhz: -4.0, le: 10, rhIn: 1, rhx: 6.5, rhy: 5.0, rhz: -4.0, re: -10, draw: 0.5 }, ease: 'out' },
      { at: 6 * FR, pose: IR_WOUND, ease: 'out' },
      { at: 7 * FR, pose: shake(0.4, 0.5), ease: 'hold' },
      { at: 8 * FR, pose: shake(-0.3, 0.1, { pt: 0.5 }), ease: 'hold' },
      { at: 9 * FR, pose: shake(0.5, 0.6), ease: 'hold' },
      { at: 10 * FR, pose: shake(-0.4, 0.2, { pt: -0.5 }), ease: 'hold' },
      { at: 11 * FR, pose: shake(0.2, 0.8, { faceUp: 20, pitch: -7 }), ease: 'hold' },
      { at: H, pose: IR_BLOW, ease: 'in' },
      { at: H + 3 * FR, pose: { ...IR_BLOW, px: 5.6, pz: -4.0, pitch: 24, bend: 28, faceUp: -24, lhx: 16, lhz: -16.5, rhx: 16, rhz: -16.5, draw: 0.4, pt: 0.6 }, ease: 'out' },
      { at: H + 6 * FR, pose: { ...IR_BLOW, px: 4.8, pz: -3.8, pitch: 22, bend: 26, faceUp: -20, lhx: 15, lhz: -17.5, rhx: 15, rhz: -17.5, lfx: 0.6, lfz: 0.3, lfp: 14, draw: 0.3, pt: -0.3 }, ease: 'io' },
      { at: H + 0.3, pose: {}, ease: 'io' },
    ],
  };
}

/** STRUCK: rocked back on its pins, its skull knocked back and the jaw thrown open, the cuffed hands jerked up and the chains jumping. */
function irStruck(): Motion {
  const R = IR_REST;
  return {
    keys: [
      { at: 0, pose: {} },
      { at: 0.05, pose: { px: -2.4, pz: R.pz - 0.8, pitch: -6, bend: 2, twist: -8, faceUp: 14, faceTilt: -8, lhz: R.lhz + 4.5, rhz: R.rhz + 4.5, lhx: R.lhx - 1, rhx: R.rhx - 1, draw: 0.9, pt: 0.9 }, ease: 'out' },
      { at: 0.14, pose: { px: -1.2, pz: R.pz - 0.6, pitch: 1, bend: 9, faceUp: 0, faceTilt: 14, lhz: R.lhz + 1.5, rhz: R.rhz + 1.5, draw: 0.4, pt: -0.5 }, ease: 'io' },
      { at: 0.3, pose: {}, ease: 'io' },
    ],
  };
}

/**
 * OUT OF ITS CELL (the plan: stumbling through the doorway, a hand on the frame): both its cuffed hands on the door's frame at its
 * right, it drags itself through, lurches, catches its weight on its good leg, and straightens to come on.
 */
function irOut(): Motion {
  const R = IR_REST;
  const grip: P = { lhIn: 1, lhx: 3.5, lhy: -12.0, lhz: -1.5, le: 10, rhIn: 1, rhx: 2.0, rhy: -5.5, rhz: -1.0, re: 30 };
  return {
    keys: [
      { at: 0, pose: { ...grip, px: -3.0, pz: -2.4, yaw: -14, pitch: 10, roll: 6, bend: 18, faceUp: -10, faceTurn: -18, faceTilt: 12, lfx: -4.0, lfz: 0.6, lfp: 30, rfx: 1.0, draw: 0.3 } },
      { at: 0.2, pose: { ...grip, lhx: 1.0, rhx: -0.5, px: 0.0, pz: -3.0, yaw: -10, pitch: 14, roll: 4, bend: 22, faceUp: -14, faceTurn: -12, lfx: -5.5, lfz: 0.6, lfp: 34, rfx: 5.5, rfz: 1.2, draw: 0.6, pt: 0.6 }, ease: 'io' },
      // (it lets go and lurches forward onto its good leg)
      { at: 0.36, pose: { px: 3.4, pz: -4.6, yaw: -2, pitch: 22, roll: -3, bend: 26, faceUp: -20, faceTilt: 16, lhIn: 1, lhx: 10.0, lhy: -5.0, lhz: -12.0, rhIn: 1, rhx: 10.0, rhy: 5.0, rhz: -12.5, lfx: -6.0, lfz: 0.4, lfp: 36, rfx: 7.0, rfz: 0, rfp: -6, rk: -4, draw: 0.8, pt: -0.8 }, ease: 'in' },
      { at: 0.5, pose: { px: 2.0, pz: -3.4, pitch: 16, bend: 20, faceUp: -10, faceTilt: 12, lhIn: 1, lhx: 7.5, lhy: -5.4, lhz: -14.0, rhIn: 1, rhx: 7.5, rhy: 5.6, rhz: -14.2, lfx: -3.0, lfz: 0.4, lfp: 26, rfx: 4.0, draw: 0.35, pt: 0.4 }, ease: 'out' },
      { at: 0.8, pose: {}, ease: 'io' },
    ],
  };
}

/**
 * ITS DEATH: a jolt (the skull thrown back, the jaw wide); the knees go and it drops to them, slumping forward onto its cuffed fists,
 * the light going out of its sockets; then it crumbles, and its irons clatter down after the bones.
 */
function irGiving(): Motion {
  const kneel: P = {
    px: 1.0, pz: -13.0, pitch: 26, bend: 24, twist: 0, faceUp: -30, faceTilt: 14,
    lfx: -5.0, rfx: -6.4, lfy: 1.6, rfy: -1.6, lfp: 55, rfp: 55, lk: 4, rk: -4,
    lhIn: 2, lhx: 11.0, lhy: 2.6, lhz: 1.6, le: 0, rhIn: 2, rhx: 11.4, rhy: -2.4, rhz: 1.6, re: 0,
  };
  return {
    keys: [
      { at: 0, pose: {} },
      { at: 0.07, pose: { px: -1.6, pz: -1.0, pitch: -6, bend: -4, faceUp: 18, faceTilt: 2, lhz: IR_REST.lhz + 4, rhz: IR_REST.rhz + 4, draw: 1, pt: 0.8 }, ease: 'out' },
      { at: 0.3, pose: { ...kneel, pz: -9.5, pitch: 12, bend: 14, lhIn: 1, lhx: 8.0, lhy: -5.0, lhz: -12.0, rhIn: 1, rhx: 8.0, rhy: 5.0, rhz: -12.0, faceUp: -10, draw: 0.6, out: 0.3, pt: -0.6 }, ease: 'in' },
      { at: 0.46, pose: { ...kneel, draw: 0.5, out: 0.7 }, ease: 'in' },
      { at: 0.52, pose: { ...kneel, pz: -13.4, pitch: 28, draw: 0.4, out: 0.8, pt: 0.4 }, ease: 'out' },
      { at: 0.7, pose: { ...kneel, pz: -13.6, pitch: 30, bend: 26, faceUp: -36, draw: 0.3, out: 1 }, ease: 'io' },
      { at: IRONS_DIE, pose: { ...kneel, pz: -13.6, pitch: 30, bend: 26, faceUp: -36, draw: 0.3, out: 1 }, ease: 'hold' },
    ],
  };
}
const IRONS_DYING: MobMove = { name: 'The dead in irons crumbles', motion: irGiving(), rest: IR_REST };
IRONS_DYING.ropes = lazyRopes(() => ropesThrough(B, IRONS_DYING, ironsRopes(true)));

/** How each of its bones falls as it crumbles (seconds into its death): the skull first, then the cage, the limbs. Its irons are not among them (ironsDying). */
const IR_FALLS: Readonly<Record<string, Fall>> = {
  jaw: { from: 0.7, to: [9, 3], spin: 50, lay: 'flat', hop: 1.2 },
  skull: { from: 0.72, to: [10, -4], spin: 30, lay: 'keep', hop: 1.6 },
  neck: { from: 0.73, to: [6, -2], spin: 60, lay: 'axis' },
  foreL: { from: 0.74, to: [2, 3], spin: 20, lay: 'axis', hop: 0.6 },
  foreR: { from: 0.76, to: [2, -3], spin: -25, lay: 'axis', hop: 0.6 },
  upperL: { from: 0.75, to: [0, 7], spin: -35, lay: 'axis', hop: 1 },
  upperR: { from: 0.75, to: [-1, -8], spin: 45, lay: 'axis' },
  cage: { from: 0.76, to: [4, 1], spin: 25, lay: 'axis', hop: 0.8 },
  spine: { from: 0.8, to: [-1, 1], spin: 20, lay: 'axis' },
  pelvis: { from: 0.8, to: [-2, 0], spin: 0, lay: 'flat' },
  thighL: { from: 0.8, to: [-6, 4], spin: 35, lay: 'axis' },
  thighR: { from: 0.81, to: [-7, -4], spin: -30, lay: 'axis' },
  shinL: { from: 0.78, to: [-4, 6], spin: -25, lay: 'axis' },
  shinR: { from: 0.79, to: [-5, -7], spin: 35, lay: 'axis' },
};

export const IRONS: Mob = {
  id: 'irons',
  name: 'The Dead in Irons',
  size: 'the floor’s skeleton, in irons',
  build: B,
  stand: { name: 'The dead in irons sways', motion: irStand(), rest: IR_REST },
  attack: { name: 'The dead in irons brings its fists down', motion: irBlow(), rest: IR_REST, glint: (t) => (t > 0.12 && t < IRONS_HIT ? Math.min(1, (t - 0.12) / 0.12) : 0), trail: (sk) => [sk.handL, sk.handR], trailSpan: 2.2 },
  idleFrames: 12,
  idleFps: 10,
  walk: { name: 'The dead in irons drags itself on', motion: irWalk(), rest: IR_REST, period: IR_WALK_FRAMES / IR_WALK_FPS, ground: IRONS_PACE * TILE3 },
  walkFrames: IR_WALK_FRAMES,
  walkFps: IR_WALK_FPS,
  pace: IRONS_PACE,
  reel: { name: 'The dead in irons is struck', motion: irStruck(), rest: IR_REST },
  reelTime: 0.3,
  hit: IRONS_HIT,
  warn: 0.2,
  dieTime: IRONS_DIE,
  dying: IRONS_DYING,
  aura: { x: CANVAS3.ax, y: CANVAS3.ay - 26, r: 36, color: '#ff3a78', a: 0.1 },
  shadow: 9,
  more: {
    out: { name: 'The dead in irons stumbles out of its cell', motion: irOut(), rest: IR_REST },
  },
  bits: (st, m) => ironsBits(st, m),
  fall(piece) {
    if (piece === 'irons' || piece === 'streak' || piece === 'heap' || piece === 'rag') return null;
    const f = IR_FALLS[piece];
    if (f) return f;
    return scatter(piece, 0.74, 0.84, piece.startsWith('rib') ? 7 : 5, 'axis');
  },
};
// (its chains through each of its moves; the walk's dragged chain left behind by the floor going by)
for (const mv of [IRONS.stand, IRONS.attack, IRONS.reel, IRONS.more!.out] as MobMove[]) mv.ropes = lazyRopes(() => ropesThrough(B, mv, ironsRopes()));
IRONS.walk.ropes = lazyRopes(() => ropesThrough(B, IRONS.walk, ironsRopes(), -(IRONS.walk.ground ?? 0)));

// =================================================================================================
// PAINTED FROM EIGHT SIDES

/** Frames a second of what is played once. */
export const CLIP_FPS = 30;
/** A figure's moment painted from one of eight sides, truly turned (art/sides_more.ts MORE_TURN), with its pink edge. */
export function paintSide(mob: Mob, which: string, t: number, side: WuSide, rim: string | null = ENEMY_RIM): Painted {
  const can = mob.canvas ?? CANVAS3;
  const st = turnedStage(stage('front', can.ax, can.ay, can), MORE_TURN[side]);
  const mv = which === 'stand' || which === 'attack' || which === 'walk' || which === 'reel' ? mob[which] : which === 'dying' ? mob.dying : mob.more?.[which];
  if (!mv) throw new Error(`${mob.id} has no move ${which}`);
  const m = momentOf(mob, mv, t, which === 'attack' ? mob.hit : mv.blurAt);
  const bits = mob.bits(st, m);
  const lights: Light[] = paintBits(st, bits, m.s.pelvis);
  return { px: st.whole(rim), lights };
}
/** Its death painted from one of eight sides, `k` of the way through. */
export function deathSide(mob: Mob, k: number, side: WuSide): Painted {
  const can = mob.canvas ?? CANVAS3;
  return fallApartOn(mob, k, turnedStage(stage('front', can.ax, can.ay, can), MORE_TURN[side]), `:${side}`);
}
/** One side's pictures as the game holds a monster's (art/new_mobs3.ts mobSet, the same lists). */
export function sideSet(mob: Mob, side: WuSide): AnimSet {
  const can = mob.canvas ?? CANVAS3;
  const fr = (which: string, t: number) => toSprite(paintSide(mob, which, t, side), mob.aura, can.ax, can.ay);
  const idle = lazyFrames(mob.idleFrames, (i) => fr('stand', i / mob.idleFps));
  const walk = lazyFrames(mob.walkFrames, (i) => fr('walk', i / mob.walkFps));
  const n = Math.round(endOf(mob.attack.motion) * CLIP_FPS) + 1;
  const attack: Clip = { frames: lazyFrames(n, (i) => fr('attack', i / CLIP_FPS)), fps: CLIP_FPS, hit: mob.hit };
  const pick = (sec: number): number => Math.max(0, Math.min(n - 1, Math.round(sec * CLIP_FPS)));
  const picks = [pick(mob.hit * 0.7), pick(mob.hit + 0.035), pick(((n - 1) / CLIP_FPS + mob.hit) / 2)];
  const dieN = Math.round(mob.dieTime * DEATH_FPS) + 1;
  const die: Clip = { frames: lazyFrames(dieN, (i) => toSprite(deathSide(mob, i / (dieN - 1), side), null, can.ax, can.ay)), fps: DEATH_FPS };
  const rn = Math.round(mob.reelTime * CLIP_FPS) + 1;
  const reel: Clip = { frames: lazyFrames(rn, (i) => fr('reel', i / CLIP_FPS)), fps: CLIP_FPS };
  const moves: Record<string, Clip> = {};
  for (const [name, mv] of Object.entries(mob.more ?? {})) {
    const n2 = Math.round(endOf(mv.motion) * CLIP_FPS) + 1;
    const c: Clip = { frames: lazyFrames(n2, (i) => fr(name, i / CLIP_FPS)), fps: CLIP_FPS };
    if (mv.motion.hit !== undefined) c.hit = mv.motion.hit;
    moves[name] = c;
  }
  return { idle, walk, attack: lazyFrames(3, (i) => attack.frames[picks[i]]), idleFps: mob.idleFps, walkFps: mob.walkFps, clips: { attack, die, reel, moves } };
}
/** A figure's pictures from all eight sides. */
export function eightOf(mob: Mob): EightArt {
  const out: Partial<Record<WuSide, AnimSet>> = {};
  for (const side of EIGHT_ORDER) out[side] = sideSet(mob, side);
  return out as EightArt;
}

void hash;
void FLAME;
void SOCKET;
void scaled;
void standing;

// =================================================================================================
// 2. THE TURNKEY

/** His body: the champion's bones and size (art/new_mobs3.ts CH_K), heavier through the shoulders and the chest under his mail. */
const TK_K = 1.18;
const TB: Build = scaled(SKELETON3_BODY, TK_K, { shoulderHalf: 1.12, ribHalf: 1.1, ribDeep: 1.12 });
const TKK = TK_K * 1.05;
/** His canvas: bigger than the bones' own, for his club raised and his irons whirled overhead. */
const TK_CANVAS = { w: 232, h: 232, ax: 116, ay: 176 };
/** His colours: the hood's old leather, the apron's oxblood leather, his boots and belt, his club's oak; his mail the game's iron. */
export const HIDE: Ramp = ['#1c1220', '#22162a', '#45303e', '#6c505c', '#866874'];
export const APRON: Ramp = ['#2a0e1e', '#321226', '#5e2838', '#8a4450', '#a45c62'];
export const BOOT: Ramp = ['#161018', '#1c141e', '#36283a', '#54404e', '#54404e'];
export const OAK: Ramp = ['#22161c', '#281a22', '#4c3432', '#745242', '#8c6852'];
const MAIL: Ramp = IRON;
/** His pace (the plan's), and the moments his blows land: the cosh (the champion's wind-up), the irons let go. */
export const TURNKEY_PACE = 1.6;
export const TURNKEY_COSH = 0.8;
/** THE IRONS: unhooked by `TK_UNHOOK`; whirled overhead from `TK_WHIRL` for 0.75 s (the plan), let go at `TK_THROW`; the line of throw holds still its last 0.2 s. */
export const TK_UNHOOK = 0.26;
export const TK_WHIRL = 0.3;
export const TK_THROW = TK_WHIRL + 0.75;
export const TK_HOLD = TK_THROW - 0.2;
/** His key ring: how far across (half), and its dozen keys. */
const KR = 5.4;
const KEYS = 12;
/** His club: from his hand back to its butt, on to its head; where the iron on its head begins. */
const CLUB_BACK = 3.2;
const CLUB_LONG = 18.5;
const CLUB_SHOD = 12.5;

const TK_HANG = -(TB.upperArm + TB.foreArm) * 0.93;
/** STANDING: hunched over, heavy, his head down; his club hanging from his right hand, its head by his boot; his left hand at the ring of keys on his hip. */
const TK_REST: Bones = {
  ...standing(TB),
  pz: -1.4, px: 0.2, yaw: -3, pitch: 6, roll: 0, twist: 4, bend: 6, side: 0, hunch: 18, shrug: 0.3,
  faceTurn: 6, faceUp: -12, faceTilt: 4,
  lfx: 2.0, lfy: 4.2, lft: 14, lk: 10, rfx: -1.2, rfy: -4.0, rft: -14, rk: -8,
  lhIn: 1, lhx: 5.4, lhy: -2.6, lhz: -16.5, le: -12,
  rhIn: 0, rhx: 2.4, rhy: -2.4, rhz: TK_HANG + 1.5, re: 6,
  wAz: 14, wEl: -64, wRoll: 0,
  draw: 0.1, out: 0, pt: 0, prop: 0,
};

// --- HIS KEY RING, AND THE IRONS ON THEIR HOOK: worked out through each move as a pendulum and a chain ---

/** Where the key ring's hook is on his belt (his left hip, a little forward), and the irons' (behind it). */
function keyHook(s: Skeleton): V3 {
  const [hf, hl, hu] = s.hips;
  return add(s.pelvis, add(add(mul(hl, TB.pelvisHalf + 4.4), mul(hf, 0.6)), mul(hu, 3.6)));
}
function ironsHook(s: Skeleton): V3 {
  const [hf, hl, hu] = s.hips;
  return add(s.pelvis, add(add(mul(hl, TB.pelvisHalf + 2.6), mul(hf, -(TB.pelvisDeep + 2.0))), mul(hu, 3.4)));
}
/** THE KEY RING SWINGING: its bottom (`a`, two of its half-widths below the hook) and the keys' ends (`b`). */
interface KeyTrack {
  a: V3;
  b: V3;
}
/** A point pushed out of a limb from `p0` to `p1`, `r` thick. */
function outOfOne(q: V3, p0: V3, p1: V3, r: number): V3 {
  const ab = sub(p1, p0);
  const L2 = dot(ab, ab);
  const k = L2 > 1e-9 ? Math.max(0, Math.min(1, dot(sub(q, p0), ab) / L2)) : 0;
  const c = add(p0, mul(ab, k));
  const d = sub(q, c);
  const dl = len(d);
  if (dl >= r || dl < 1e-6) return q;
  return add(c, mul(d, r / dl));
}
function ringThrough(mv: { motion: Motion; rest: Bones }, held?: (t: number) => number, floorV = 0): (t: number) => KeyTrack {
  const loops = mv.motion.loop !== undefined;
  const end = endOf(mv.motion);
  const from = mv.motion.loop ?? 0;
  const long = loops ? end - from : end;
  const L1 = KR * 2;
  const L2 = 5.2;
  const dt = 1 / 960;
  const at = (t: number): Skeleton => bonesOf(TB, mv, t);
  const s0 = at(0);
  const h0 = keyHook(s0);
  let a: V3 = add(h0, [0, 0, -L1]);
  let b: V3 = add(a, [0, 0, -L2]);
  let pa = a;
  let pb = b;
  const kept: KeyTrack[] = [];
  const rounds = loops ? 3 : 1;
  const settle = loops ? 0 : 0.6;
  const steps = Math.round((long * rounds + settle) / dt);
  const keepEvery = Math.round(SIM_KEEP / dt);
  const keepFrom = loops ? Math.round((long * (rounds - 1)) / dt) : Math.round(settle / dt);
  let sk = s0;
  let skAt = -1;
  for (let i = 0; i <= steps; i++) {
    const tt = i * dt - settle;
    const t = loops ? tt : Math.max(0, tt);
    const k = Math.round(t / SIM_KEEP);
    if (k !== skAt) {
      sk = at(loops ? k * SIM_KEEP : Math.min(end, k * SIM_KEEP));
      skAt = k;
    }
    const h = keyHook(sk);
    const air = 0.9975;
    const g = 400 * dt * dt;
    const na: V3 = [a[0] + (a[0] - pa[0]) * air, a[1] + (a[1] - pa[1]) * air, a[2] + (a[2] - pa[2]) * air - g];
    const nb: V3 = [b[0] + (b[0] - pb[0]) * air, b[1] + (b[1] - pb[1]) * air, b[2] + (b[2] - pb[2]) * air - g];
    pa = a;
    pb = b;
    a = na;
    b = nb;
    const w = held ? held(loops ? folded(mv.motion, t) : t) : 0;
    for (let it = 0; it < 4; it++) {
      a = add(h, mul(norm(sub(a, h), [0, 0, -1]), L1));
      // (held: the ring turned so that its bottom is toward his hand)
      if (w > 0) a = lerp3(a, add(h, mul(norm(sub(add(sk.handL, [0, 0, -1.5]), h), [0, 0, -1]), L1)), w);
      // (the ring and the keys keep out of his thigh)
      a = outOfOne(a, sk.hipL, sk.kneeL, 3.6);
      b = add(a, mul(norm(sub(b, a), [0, 0, -1]), L2));
      b = outOfOne(b, sk.hipL, sk.kneeL, 2.6);
      if (b[2] < 0.6) b = [b[0] + floorV * dt * 0.5, b[1], 0.6];
    }
    if (i >= keepFrom && (i - keepFrom) % keepEvery === 0) kept.push({ a, b });
  }
  if (loops) {
    const closed = closeLoop(kept.map((q) => [q.a, q.b])) as V3[][];
    closed.forEach((p, i) => (kept[i] = { a: p[0], b: p[1] }));
  }
  return (t: number): KeyTrack => {
    const tt = loops ? ((((t - from) % long) + long) % long) : Math.max(0, t);
    const f = tt / SIM_KEEP;
    const i = Math.max(0, Math.min(kept.length - 1, Math.floor(f)));
    const j = Math.min(kept.length - 1, i + 1);
    const k = Math.max(0, Math.min(1, f - i));
    return { a: lerp3(kept[i].a, kept[j].a, k), b: lerp3(kept[i].b, kept[j].b, k) };
  };
}
/** The irons on their chain: two shackles at its ends, its middle on the hook (or in his hand). */
const SHACKLE_SPEC: ChainSpec = { long: 13, n: 8, endMass: 2.2, r: 0.6, endR: 1.6, air: 0.9988 };
function shacklesRope(onHand: (t: number) => number): RopeDef {
  const hookOr = (s: Skeleton, t: number): V3 => (onHand(t) > 0.5 ? add(s.handL, [0, 0, -0.8]) : ironsHook(s));
  return {
    spec: SHACKLE_SPEC,
    lay: (s, t) => {
      const h = hookOr(s, t);
      return [add(h, [0.6, 0.4, -6.0]), h, add(h, [-0.6, -0.4, -6.4])];
    },
    hold: (s, t) => ({ from: null, held: [[SHACKLE_SPEC.n / 2, hookOr(s, t)]] }),
    limbs: (s) => [{ a: s.hipL, b: s.kneeL, r: 2.4 }, { a: s.kneeL, b: s.ankleL, r: 1.8 }],
    lumps: (s) => [lumpOf(add(s.pelvis, mul(s.hips[2], 2.0)), s.hips, [TB.pelvisDeep + 2.2, TB.pelvisHalf + 2.0, 4.6])],
  };
}

/** What a frame of him is painted from, over and above his bones: the ring and its keys; the key in his fingers. */
interface TkExtra {
  ring: (t: number) => KeyTrack;
  /** A key in his left hand (0 none, 1 held), and how far it is turned over (degrees). */
  key?: (t: number) => { held: number; turn: number };
}
const TK_EXTRA = new Map<string, TkExtra>();
export const TK_IRONS_NAME = 'The turnkey whirls his irons';

/** THE TURNKEY AS SOLIDS. */
function turnkeyBits(st: Stage, m: Moment): Bit[] {
  const { s, q } = m;
  const K = TKK;
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => {
    bits.push({ part, piece, shape });
  };
  const [cf, cl, cu] = s.chest;
  const [hf, hl, hu] = s.hips;
  const lit = 1 - clamp01(q.out);
  const glare = lit * (1 + 0.7 * clamp01(m.glint));
  const lagRaw = mul(m.come, -1.4);
  const lag = len(lagRaw) > 2.6 ? mul(lagRaw, 2.6 / len(lagRaw)) : lagRaw;
  const fallen = q.pt >= 0.5;
  const move = m.move ?? '';
  const ex = TK_EXTRA.get(move);
  const f0 = norm([hf[0], hf[1], 0], [1, 0, 0]);
  const l0: V3 = [-f0[1], f0[0], 0];

  // --- the legs: bone thighs under the mail, the knees; boots of black leather to below the knee ---
  for (const side of ['L', 'R'] as const) {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const heel = side === 'L' ? s.heelL : s.heelR;
    const toe = side === 'L' ? s.toeL : s.toeR;
    put(`leg${side}`, `leg${side}`, { k: 'rod', a: hip, b: knee, ra: 1.0 * K, rb: 0.85 * K, ramp: BONE, far: true });
    put(`leg${side}`, `leg${side}`, { k: 'ball', c: knee, ax: sphere(1.45 * K), skin: BONE, far: true });
    const shin = norm(sub(ankle, knee), [0, 0, -1]);
    put(`boot${side}`, `boot${side}`, { k: 'rod', a: add(knee, mul(shin, 2.6)), b: ankle, ra: 2.0, rb: 1.7, ramp: BOOT, far: true });
    put(`boot${side}`, `boot${side}`, { k: 'rod', a: add(heel, [0, 0, 1.5]), b: add(toe, [0, 0, 1.2]), ra: 1.7, rb: 1.3, ramp: BOOT, far: true });
    const e1 = norm(cross(shin, cl), cf);
    const e2 = norm(cross(shin, e1), cl);
    put(`boot${side}`, `boot${side}`, { k: 'ball', c: add(knee, mul(shin, 2.8)), ax: [mul(e1, 2.4), mul(e2, 2.4), mul(shin, 0.9)], skin: (_u, tone) => BOOT[Math.min(4, tone + 1)], far: true });
  }

  // --- the pelvis (under the mail: seen in his fall) ---
  put('pelvis', 'pelvis', { k: 'ball', c: add(s.pelvis, mul(hu, 0.9 * K)), ax: [mul(hf, 3.1 * K), mul(hl, 4.8 * K), mul(hu, 2.2 * K)], skin: BONE });

  // --- his mail: a shirt of rusted rings over his ribs to his hips, short sleeves ---
  const chestC = add(lerp3(s.waist, s.ribs, 0.75), mul(cf, 0.6));
  const chestH = len(sub(s.neck, s.waist)) * 0.62;
  const mailSkin: Skin = (u, tone) => {
    const row = Math.floor((u[2] + 1) * 9);
    const col = Math.floor((Math.atan2(u[1], u[0]) / Math.PI + 1) * 14 + (row % 2) * 0.5);
    if (hash(Math.round(u[0] * 4), Math.round(u[1] * 4) + Math.round(u[2] * 4) * 9, 23) < 0.22) return RUSTD[Math.max(0, Math.min(3, tone))];
    return (row + col) % 2 ? MAIL[tone] : MAIL[Math.max(0, tone - 1)];
  };
  if (!fallen) {
    put('mail', 'mail', { k: 'ball', c: chestC, ax: [mul(cf, TB.ribDeep + 2.1), mul(cl, TB.ribHalf + 2.6), mul(cu, chestH)], skin: mailSkin });
    const ps = { c: add(s.pelvis, mul(hu, TB.waist * 0.4)), r: s.hips, h: [TB.pelvisDeep, TB.pelvisHalf, TB.waist * 0.9] as V3 };
    const skirt = skirtOf(s, TB, { top: girdle(ps, 0.2, 2.0), drop: TB.thigh * 0.72, wide: TB.pelvisHalf + 2.4, deep: TB.pelvisDeep + 2.2, lag: mul(m.come, -0.6), wind: m.wind, pad: 1.4 });
    put('mailskirt', 'mail', { k: 'cloth', rings: skirt, ramp: MAIL, look: { folds: [20, 70, 160, 250, 300], lift: 0.2 }, torn: [1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0] });
  }
  // --- the arms: mail on the upper arm, bone below; bone fists ---
  for (const side of ['L', 'R'] as const) {
    const sh = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const hand = side === 'L' ? s.handL : s.handR;
    const fore = norm(sub(hand, el), [0, 0, -1]);
    put(`upper${side}`, `arm${side}`, { k: 'ball', c: add(sh, mul(cu, 0.6)), ax: sphere(2.9), skin: mailSkin, far: true });
    put(`upper${side}`, `arm${side}`, { k: 'rod', a: sh, b: lerp3(sh, el, 0.8), ra: 2.4, rb: 2.0, ramp: MAIL, far: true });
    put(`fore${side}`, `fore${side}`, { k: 'ball', c: el, ax: sphere(1.3 * K), skin: BONE, far: true });
    put(`fore${side}`, `fore${side}`, { k: 'rod', a: el, b: add(hand, mul(fore, -1.1)), ra: 0.78 * K, rb: 0.68 * K, ramp: BONE, far: true });
    const acr = norm(cross(fore, cu), cl);
    put(`fore${side}`, `fore${side}`, { k: 'ball', c: hand, ax: [mul(fore, 1.6 * K), mul(acr, 1.4 * K), mul(norm(cross(fore, acr), cu), 1.2 * K)], skin: BONE, far: true });
  }

  // --- the apron: oxblood leather from his chest to his shins, in front; its bib on straps round his neck; his belt ---
  if (!fallen) {
    const bibTop: Ring = { c: add(add(s.ribs, mul(cu, chestH * 0.55)), mul(cf, 0.4)), u: mul(cf, TB.ribDeep + 2.6), v: mul(cl, TB.ribHalf + 2.0) };
    const bibLow: Ring = { c: add(s.waist, mul(cf, 0.3)), u: mul(hf, TB.pelvisDeep + 3.0), v: mul(hl, TB.pelvisHalf + 2.8) };
    put('bib', 'apron', { k: 'cloth', rings: [bibTop, bibLow], ramp: APRON, look: { arc: [-58, 58], folds: [0], lift: 0.1 } });
    const ps = { c: add(s.pelvis, mul(hu, TB.waist * 0.4)), r: s.hips, h: [TB.pelvisDeep, TB.pelvisHalf, TB.waist * 0.9] as V3 };
    // (stiff leather: it hangs straight from his belt before his legs, pushed out by the knee that is forward, swinging back a
    // little as he goes; not a skirt round them)
    const top = girdle(ps, 0.35, 3.0);
    const deep = TB.pelvisDeep + 3.2;
    const wide = TB.pelvisHalf + 2.8;
    const out = (z: number, pad: number): number => {
      let most = 0;
      for (const [hip, knee, ankle] of [[s.hipL, s.kneeL, s.ankleL], [s.hipR, s.kneeR, s.ankleR]] as const) {
        for (let i = 0; i <= 8; i++) {
          const p = i <= 4 ? lerp3(hip, knee, i / 4) : lerp3(knee, ankle, (i - 4) / 4);
          if (Math.abs(p[2] - z) < 3.5) most = Math.max(most, dot(sub(p, s.pelvis), f0) + pad);
        }
      }
      return Math.max(0, most - deep);
    };
    const zMid = s.pelvis[2] - TB.thigh * 0.75;
    const zHem = Math.max(2.5, s.pelvis[2] - TB.thigh * 1.4);
    const ring = (z: number, fwd: number, sway: V3): Ring => ({ c: add([s.pelvis[0], s.pelvis[1], z], add(mul(f0, fwd), sway)), u: mul(f0, deep), v: mul(l0, wide) });
    const swing = mul(m.come, -0.9);
    const rings = [top, ring(zMid, out(zMid, 2.6), mul(swing, 0.5)), ring(zHem, Math.max(out(zMid, 2.6), out(zHem, 2.4)), swing)];
    put('apron', 'apron', { k: 'cloth', rings, ramp: APRON, look: { arc: [-62, 62], folds: [-30, 25], lift: 0.15 }, torn: [0, 1, 0, 0, 2, 0, 0, 1, 0, 0, 1, 0] });
    for (const sg of [1, -1] as const) {
      const a0 = add(bibTop.c, add(mul(bibTop.v, sg * 0.62), mul(bibTop.u, 0.75)));
      const b0 = add(s.neck, add(mul(cl, sg * 3.4), mul(cf, -1.0)));
      put('bib', 'apron', { k: 'rod', a: a0, b: b0, ra: 0.7, rb: 0.7, ramp: APRON });
    }
    put('belt', 'apron', { k: 'band', ring: { c: add(s.waist, mul(cu, -1.6)), u: mul(hf, TB.pelvisDeep + 3.4), v: mul(hl, TB.pelvisHalf + 3.0) }, ramp: BOOT, rows: 2 });
  }

  // --- the neck, the skull in the shade of his hood, the jaw ---
  for (const k of [0.3, 0.75]) put('neck', 'neck', { k: 'ball', c: lerp3(s.neck, s.skull, k), ax: sphere(1.05 * K), skin: BONE });
  const face = wornOn(st, s, 26);
  const [ff, fl, fu] = face;
  const eyes = eyesToward(st, s);
  const midDeg = (eyes[0] + eyes[1]) / 2;
  const cran = at3(s.head, face, -0.4 * TK_K, 0, 1.2 * TK_K);
  const R: V3 = [5.3 * TK_K, 5.1 * TK_K, 4.7 * TK_K];
  skull(st, put, 'skull', 'skull', cran, face, R, BONE, midDeg, 0, true, 4, (u, tone) => tone - (u[2] > 0.0 ? 2 : 1));
  if (glare > 0.05) {
    const midA = midDeg * D;
    const onCran = (az: number, el: number): V3 => norm([Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)]);
    for (const d of [onCran(midA - 29 * D, 0.3), onCran(midA + 29 * D, 0.3)]) {
      const p = add(cran, add(add(mul(ff, d[0] * R[0] * 0.97), mul(fl, d[1] * R[1] * 0.97)), mul(fu, d[2] * R[2] * 0.97)));
      const n = norm(add(add(mul(ff, d[0] / R[0]), mul(fl, d[1] / R[1])), mul(fu, d[2] / R[2])));
      put('skull', 'skull', { k: 'dot', p, c: glare > 1.45 ? FLAME[4] : glare > 0.5 ? SOCKET : FLAME[1], facing: n, c2: glare > 1.45 ? FLAME[3] : undefined });
      if (dot(n, st.eye) > 0.05) put('skull', 'eyes', { k: 'glow', p, c: SOCKET, r: 4.2 + 3.5 * Math.max(0, glare - 1), a: Math.min(0.85, 0.42 * glare) });
    }
  }
  const hinge = at3(s.head, face, -1.8 * TK_K, 0, -2.0 * TK_K);
  const open = clamp01(q.draw) * 34;
  const jf = about(ff, fl, open);
  const ju = about(fu, fl, open);
  const jawC = add(hinge, add(mul(jf, 3.2 * TK_K), mul(ju, -1.4 * TK_K)));
  put('mouth', 'skull', { k: 'ball', c: at3(s.head, face, 0.9 * TK_K, 0, -2.3 * TK_K), ax: [mul(ff, 2.0 * TK_K), mul(fl, 2.8 * TK_K), mul(fu, 1.05 * TK_K)], skin: () => INK });
  put('jaw', 'jaw', { k: 'ball', c: jawC, ax: [mul(jf, 2.9 * TK_K), mul(fl, 3.5 * TK_K), mul(ju, 1.35 * TK_K)], skin: BONE });
  // --- his hood: old leather, close round his skull, open in front from the brow down, its edge rolled; stitched up the crown; a
  // short stub of a point at the back; and its cowl, a short cape over his shoulders, cut into a scalloped edge ---
  {
    const hc = at3(cran, face, -0.8 * TK_K, 0, 0.5 * TK_K);
    const hr: V3 = [R[0] + 1.5, R[1] + 1.3, R[2] + 1.2];
    const hoodSkin: Skin = (u, tone) => {
      if (u[0] > 0.2 && u[2] < 0.34) return null;
      if (u[0] > 0.05 && u[2] < 0.5) return HIDE[Math.min(4, tone + 1)];
      if (Math.abs(u[1]) < 0.07 && u[2] > -0.2) return HIDE[0];
      if (Math.abs(u[1]) < 0.16 && u[2] > -0.2 && Math.floor(u[0] * 12) % 2 === 0) return HIDE[1];
      return HIDE[tone];
    };
    put('hood', 'skull', { k: 'ball', c: hc, ax: [mul(ff, hr[0]), mul(fl, hr[1]), mul(fu, hr[2])], skin: hoodSkin });
    const ic = at3(cran, face, -0.8 * TK_K - 1.6, 0, 0.5 * TK_K - 0.2);
    put('hood', 'skull', { k: 'ball', c: ic, ax: [mul(ff, hr[0] - 1.1), mul(fl, hr[1] - 0.15), mul(fu, hr[2] - 0.3)], skin: (u) => (u[0] < -0.05 ? null : INK) });
    const stubA = at3(hc, face, -hr[0] * 0.75, 0, hr[2] * 0.45);
    put('hood', 'skull', { k: 'rod', a: stubA, b: add(add(stubA, add(mul(ff, -3.2), mul(fu, -2.4))), mul(lag, 0.6)), ra: 2.2, rb: 0.7, ramp: HIDE });
    if (!fallen) {
      const top: Ring = { c: add(s.neck, mul(cu, 0.6)), u: mul(cf, 4.6), v: mul(cl, 5.0) };
      const midR: Ring = { c: add(add(s.neck, mul(cu, -2.6)), mul(cf, -0.3)), u: mul(cf, TB.ribDeep + 3.0), v: mul(cl, TB.shoulderHalf + 0.4) };
      const pts: V3[] = [];
      const hemC = add(add(add(s.neck, mul(cu, -5.8)), mul(cf, -0.4)), mul(lag, 0.4));
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const sc = i % 2 ? 0 : 1.6;
        pts.push(add(hemC, add(add(mul(cf, Math.cos(a) * (TB.ribDeep + 3.6)), mul(cl, Math.sin(a) * (TB.shoulderHalf + 1.0))), mul(cu, sc))));
      }
      const hem: Ring = { c: hemC, u: mul(cf, TB.ribDeep + 3.6), v: mul(cl, TB.shoulderHalf + 1.0), pts };
      put('cowl', 'cowl', { k: 'cloth', rings: [top, midR, hem], ramp: HIDE, look: { folds: [60, 120, 200, 260, 320], lift: 0.25 } });
    }
  }

  // --- fallen: the apron, the mail and the cowl in a heap where he knelt ---
  if (fallen) {
    const at: V3 = [s.pelvis[0] + 2, s.pelvis[1], 0];
    put('heap', 'heap', { k: 'cloth', rings: [{ c: add(at, [0, 0, 3.4]), u: mul(f0, 4.5), v: mul(l0, 5.5) }, { c: add(at, [0, 0, 0.6]), u: mul(f0, 8.5), v: mul(l0, 10.0) }], ramp: APRON, look: { folds: [30, -40, 100, -120, 200], lift: 0.4 } });
    put('heap2', 'heap', { k: 'ball', c: add(at, add(mul(f0, -4.5), [0, 0, 1.8])), ax: [mul(f0, 4.0), mul(l0, 5.0), [0, 0, 2.2]], skin: mailSkin });
    put('heap2', 'heap', { k: 'ball', c: add(at, add(mul(l0, -5.0), [0, 0, 1.2])), ax: [mul(f0, 3.5), mul(l0, 3.0), [0, 0, 1.5]], skin: HIDE });
  }

  // --- his club, in his right hand: oak, thickening to its head, its head shod in iron, banded and studded; an iron cap ---
  {
    const g = s.handR;
    const pnt = s.point;
    const at = (k: number): V3 => add(g, mul(pnt, k));
    const e1 = norm(cross(pnt, [0, 0, 1]), [0, 1, 0]);
    const e2 = norm(cross(pnt, e1), [1, 0, 0]);
    put('club', 'club', { k: 'rod', a: at(-CLUB_BACK), b: at(CLUB_SHOD), ra: 1.0, rb: 1.5, ramp: OAK });
    put('club', 'club', { k: 'ball', c: at(-CLUB_BACK - 0.2), ax: sphere(1.25), skin: OAK });
    put('club', 'club', { k: 'rod', a: at(CLUB_SHOD - 0.3), b: at(CLUB_LONG), ra: 2.0, rb: 2.2, ramp: WORN });
    put('club', 'club', { k: 'ball', c: at(CLUB_LONG), ax: [mul(pnt, 1.0), mul(e1, 2.2), mul(e2, 2.2)], skin: WORN });
    for (const k of [CLUB_SHOD + 1.4, CLUB_SHOD + 4.2]) put('club', 'club', { k: 'band', ring: { c: at(k), u: mul(e1, 2.35), v: mul(e2, 2.35) }, ramp: RUSTD, rows: 1 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const n = add(mul(e1, Math.cos(a)), mul(e2, Math.sin(a)));
      put('club', 'club', { k: 'ball', c: add(at(CLUB_SHOD + 2.8), mul(n, 2.3)), ax: sphere(0.75), skin: (_u, tone) => WORN[Math.min(4, tone + 1)] });
    }
  }

  // --- HIS KEY RING at his left hip, a dozen keys on it, swinging; one in his fingers as he stands ---
  {
    const kr = ringNow(m, ex);
    const h = kr.hook;
    const d = norm(sub(kr.a, h), [0, 0, -1]);
    const fwd = norm(sub(kr.side ?? f0, mul(d, dot(kr.side ?? f0, d))), [1, 0, 0]);
    const c = add(h, mul(d, KR));
    if (!m.dying || m.t < RING_DROP) put('ring', 'keys', { k: 'rod', a: h, b: add(h, mul(d, 0.8)), ra: 0.7, rb: 0.7, ramp: WORN });
    hoop(put, 'ring', 'keys', c, mul(d, -KR), mul(fwd, KR), 0.8, 22, WORN);
    const e = norm(sub(kr.b, kr.a), d);
    const ef = norm(sub(fwd, mul(e, dot(fwd, e))), fwd);
    const held = ex?.key?.(m.t) ?? { held: 0, turn: 0 };
    for (let i = 0; i < KEYS; i++) {
      const ang = (-66 + (132 * i) / (KEYS - 1)) * D;
      const p = add(c, add(mul(d, KR * Math.cos(ang)), mul(fwd, KR * Math.sin(ang))));
      let kd = norm(add(e, mul(ef, Math.sin(ang) * 0.55 + (hash(i, 3, 61) - 0.5) * 0.3)), e);
      const L = 4.2 + 2.4 * hash(i, 1, 61);
      let spin = hash(i, 2, 61) * 360;
      let tip = add(p, mul(kd, L));
      if (i === 5 && held.held > 0.01) {
        // (the key in his fingers: from the ring to his hand, turned over)
        const toHand = norm(sub(add(s.handL, mul(cu, 0.6)), p), kd);
        kd = norm(lerp3(kd, toHand, held.held), toHand);
        tip = add(p, mul(kd, L + 1.0));
        spin = held.turn;
      }
      const a1 = norm(cross(kd, [0, 0, 1]), fwd);
      const a2 = norm(cross(kd, a1), [0, 0, 1]);
      const bitDir = norm(add(mul(a1, Math.cos(spin * D)), mul(a2, Math.sin(spin * D))), a1);
      const ramp = WORN;
      put('keys', 'keys', { k: 'ball', c: add(p, mul(kd, 0.9)), ax: [mul(kd, 0.9), mul(bitDir, 1.2), mul(norm(cross(kd, bitDir), [0, 0, 1]), 0.45)], skin: ramp });
      put('keys', 'keys', { k: 'rod', a: add(p, mul(kd, 1.6)), b: tip, ra: 0.5, rb: 0.5, ramp });
      put('keys', 'keys', { k: 'rod', a: add(tip, mul(kd, -1.2)), b: add(add(tip, mul(kd, -0.6)), mul(bitDir, 1.6)), ra: 0.55, rb: 0.55, ramp });
    }
    if (kr.loose) {
      const { c: kc, dir } = kr.loose;
      put('loose', 'loose', { k: 'rod', a: add(kc, mul(dir, 1.6)), b: add(kc, mul(dir, 6.0)), ra: 0.42, rb: 0.42, ramp: WORN });
      put('loose', 'loose', { k: 'rod', a: add(kc, mul(dir, 5.0)), b: add(add(kc, mul(dir, 5.6)), mul(norm(cross([0, 0, 1], dir), [0, 1, 0]), 1.5)), ra: 0.45, rb: 0.45, ramp: WORN });
      put('loose', 'loose', { k: 'ball', c: add(kc, mul(dir, 0.9)), ax: [mul(dir, 0.9), mul(norm(cross(dir, [0, 0, 1]), [0, 1, 0]), 1.2), [0, 0, 0.45]], skin: WORN });
    }
  }

  // --- THE IRONS: on their hook behind the keys, or in his hand, whirled, and gone ---
  {
    const rope = m.ropes?.shackles;
    const whirl = move === TK_IRONS_NAME ? whirlOf(s, m.t) : null;
    if (whirl) {
      links(put, 'chainI', 'irons', whirl.path, 0.75);
      for (const [c, a] of whirl.cuffs) ironRing(put, 'shackle', 'irons', c, a, 2.3, 0.9);
      whirl.streak.forEach((p, i) => put('streak', 'streak', { k: 'mote', p, c: i < 4 ? WORN[4] : WORN[3], size: i < 3 ? 2 : 1 }));
    } else if (rope && !(move === TK_IRONS_NAME && m.t >= TK_THROW)) {
      links(put, 'chainI', 'irons', rope, 0.75);
      const n = rope.length - 1;
      for (const [end, prev] of [[rope[0], rope[1]], [rope[n], rope[n - 1]]] as const) {
        const dir = norm(sub(end, prev), [0, 0, -1]);
        const ax = norm(cross(dir, f0), l0);
        ironRing(put, 'shackle', 'irons', add(end, mul(dir, 1.3)), ax, 1.9, 0.85);
      }
    }
    if (!(move === TK_IRONS_NAME && m.t > TK_UNHOOK - 0.02)) put('hook', 'irons', { k: 'rod', a: ironsHook(s), b: add(ironsHook(s), mul(hu, -1.6)), ra: 0.6, rb: 0.5, ramp: WORN });
  }

  // --- HIS BLOWS: the club's head (or his throwing hand) streaked as they go; the dust his step kicks up ---
  if (m.blur && m.trails) {
    for (const tr of m.trails) {
      for (let i = 1; i < tr.length; i++) {
        const a = tr[i - 1];
        const b = tr[i];
        const [ax, ay] = st.at(a);
        const [bx, by] = st.at(b);
        const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
        for (let j = 0; j < n; j++) put('streak', 'streak', { k: 'mote', p: lerp3(a, b, j / n), c: i < tr.length / 2 ? BONE[3] : BONE[2], size: i < 3 ? 2 : 1 });
      }
    }
  }
  if (m.dust && m.since !== undefined && m.since >= 0 && m.since < 0.3) {
    const k = m.since / 0.3;
    const foot = lerp3(s.heelL, s.toeL, 0.6);
    for (let i = 0; i < 14; i++) {
      if (hash(i, 7, 13) < k * 0.9) continue;
      const a = (i / 14) * Math.PI * 2 + hash(i, 1, 13);
      const r = 2.5 + (6 + 6 * hash(i, 2, 13)) * Math.sqrt(k);
      const z = 0.4 + (1.5 + 3 * hash(i, 3, 13)) * Math.sin(Math.PI * Math.min(1, k * 1.3));
      put('dust', 'dust', { k: 'mote', p: [foot[0] + Math.cos(a) * r * 1.2, foot[1] + Math.sin(a) * r, z], c: i % 3 ? '#6a6070' : '#4a4256', size: i % 3 === 0 ? 2 : 1 });
    }
  }
  return bits;
}
/** The key ring now: its hook, its bottom and the keys' ends; in his death, fallen, and the key skidding out. */
function ringNow(m: Moment, ex: TkExtra | undefined): { hook: V3; a: V3; b: V3; side?: V3; loose?: { c: V3; dir: V3 } } {
  const hook = keyHook(m.s);
  if (m.dying) return ringDying(m.t, hook);
  if (!ex) return { hook, a: add(hook, [0, 0, -2 * KR]), b: add(hook, [0, 0, -2 * KR - 5.2]) };
  const k = ex.ring(m.t);
  return { hook, a: k.a, b: k.b };
}

// --- THE IRONS WHIRLED: from the moment he unhooks them, swung up off his hand into a ring overhead, round and round, faster, till
// they fly from it in front of him ---
/** How far out the irons go round his hand, and how many times round. */
const WHIRL_R = 17;
const WHIRL_TURNS = 2.25;
function whirlOf(s: Skeleton, t: number): { path: V3[]; cuffs: [V3, V3][]; streak: V3[] } | null {
  if (t < TK_WHIRL - 0.06 || t >= TK_THROW + 1 / 60) return null;
  const hand = s.handL;
  const p = clamp01((t - TK_WHIRL) / (TK_THROW - TK_WHIRL));
  // (clockwise seen from above, ending on his left side going forward: let go there, they fly ahead)
  const turns = WHIRL_TURNS * (1 - (1 - p) ** 1.5);
  const th = Math.PI / 2 - 2 * Math.PI * (turns - WHIRL_TURNS);
  const up = 1.2 * clamp01((t - TK_WHIRL + 0.06) / 0.14);
  const dirC: V3 = norm([Math.cos(th), Math.sin(th), 0.32 + 0.1 * Math.sin(th)]);
  // (swung up off his hand: from hanging, into the ring)
  const k = smooth((t - TK_WHIRL + 0.06) / 0.18);
  const dir = norm(lerp3([0.2, 0.1, -1], dirC, k), dirC);
  const r = WHIRL_R * (0.55 + 0.45 * k);
  const end = add(add(hand, [0, 0, up]), mul(dir, r));
  // (the chain bowed back against the way it goes round)
  const back: V3 = norm([Math.sin(th), -Math.cos(th), 0]);
  const path: V3[] = [];
  for (let i = 0; i <= 6; i++) {
    const f = i / 6;
    path.push(add(lerp3(add(hand, [0, 0, -0.6]), end, f), mul(back, -Math.sin(Math.PI * f) * 1.6 * k)));
  }
  const along = norm(sub(end, path[5]), dir);
  const c1 = add(end, mul(along, 1.8));
  const c2 = add(end, add(mul(back, -4.2), mul(along, -0.6)));
  // (where the irons have just been, round the ring: their streak, as fast as they go)
  const streak: V3[] = [];
  if (k > 0.6) {
    const span = 0.55 + 0.9 * p;
    for (let i = 1; i <= 10; i++) {
      const a = th + (span * i) / 10;
      const dd = norm([Math.cos(a), Math.sin(a), 0.32 + 0.1 * Math.sin(a)]);
      streak.push(add(add(hand, [0, 0, up]), mul(dd, r + 1.4)));
    }
  }
  return { path, cuffs: [[c1, norm(cross(along, [0, 0, 1]), back)], [c2, norm(cross(along, back), [0, 0, 1])]], streak };
}

// --- HIS DEATH'S KEY RING: it hangs at his belt as he kneels, its bottom on the floor; as he crumbles it drops onto its edge, rolls
// and wobbles down with a clang, the last of him to lie still (the plan: "his key ring striking the floor last"); a key skids out ---
export const TK_DIE = 2.4;
const RING_DROP = 1.3;
export const RING_STILL = 2.05;
export const KEY_OUT = 1.66;
function ringDying(t: number, hookLive: V3): { hook: V3; a: V3; b: V3; side?: V3; loose?: { c: V3; dir: V3 } } {
  if (t < RING_DROP) {
    const a0 = add(hookLive, [0.6, 0, -2 * KR]);
    const a: V3 = a0[2] < 0.9 ? add(hookLive, mul(norm(sub([a0[0] + 2.5, a0[1] + 2.0, 0.9], hookLive)), 2 * KR)) : a0;
    return { hook: hookLive, a, b: add(a, [1.8, 1.2, -0.6]) };
  }
  const s0 = bonesOf(TB, TURNKEY.dying, RING_DROP);
  const h0 = keyHook(s0);
  const c0 = add(h0, [0.4, 0, -KR]);
  const tau = t - RING_DROP;
  const fallT = Math.sqrt((2 * Math.max(0.5, c0[2] - KR)) / G);
  let c: V3;
  let ax: V3;
  if (tau < fallT) {
    const p = tau / fallT;
    c = [c0[0] + 2 * p, c0[1] + 2 * p, c0[2] + (KR + 0.6 - c0[2]) * p * p];
    ax = norm([0.2 * p, 1, 0.1], [0, 1, 0]);
  } else {
    const k = clamp01((t - RING_DROP - fallT) / (RING_STILL - RING_DROP - fallT));
    const tilt = (84 * (1 - k) ** 1.5) * D;
    const spin = (90 + 1100 * k * k) * D;
    ax = [Math.sin(tilt) * Math.cos(spin), Math.sin(tilt) * Math.sin(spin), Math.cos(tilt)];
    const roll = smooth(Math.min(1, k * 2));
    c = [c0[0] + 2 - 2 * roll, c0[1] + 2 + 9 * roll, KR * Math.sin(tilt) + 0.6];
  }
  // (its hook end is its top as it stands on its edge; lying flat, any side)
  const side = norm(cross(ax, [0, 0, 1]), [1, 0, 0]);
  let down = norm(cross(ax, side), [0, 0, -1]);
  if (down[2] > 0) down = mul(down, -1);
  const hook = add(c, mul(down, -KR));
  const a = add(c, mul(down, KR));
  const b = add(a, add(mul(down, 1.4), mul(side, 4.0)));
  let loose: { c: V3; dir: V3 } | undefined;
  if (t >= KEY_OUT) {
    const k = clamp01((t - KEY_OUT) / 0.36);
    const sl = 1 - (1 - k) ** 2.2;
    const from = c;
    const dir: V3 = norm([Math.cos(0.4 + 6 * sl), Math.sin(0.4 + 6 * sl), 0]);
    loose = { c: [from[0] + 12 * sl, from[1] + 10 * sl, 0.5], dir };
  }
  return { hook, a, b, side, loose };
}

// --- HIS MOVES ---

/**
 * STANDING (the plan: "he turns a key over on the ring: a habit, alive when still"): two and four tenths seconds round. His left
 * hand lifts a key on the ring before him and turns it over in his fingers, once, again; he lets it drop and the ring swings; his
 * head comes up to look down the hall, and goes down again; his shoulders rise and fall with a slow breath; the club hangs still.
 */
function tkStand(): Motion {
  const R = TK_REST;
  const lift: P = { lhIn: 1, lhx: 7.6, lhy: -4.2, lhz: -11.5, le: -20 };
  return {
    loop: 0,
    keys: [
      { at: 0, pose: {} },
      { at: 0.35, pose: { ...lift, faceUp: -18, faceTurn: 10, pz: R.pz - 0.3, shrug: 0.4 }, ease: 'io' },
      { at: 0.75, pose: { ...lift, lhx: 7.9, lhz: -11.0, faceUp: -20, faceTurn: 12, pz: R.pz - 0.4, shrug: 0.45 }, ease: 'io' },
      { at: 1.1, pose: { ...lift, lhx: 7.4, lhz: -11.8, faceUp: -18, faceTurn: 10, pz: R.pz - 0.2, shrug: 0.4 }, ease: 'io' },
      { at: 1.3, pose: { faceUp: -6, faceTurn: 2, pz: R.pz, draw: 0.05 }, ease: 'out' },
      { at: 1.8, pose: { faceUp: -2, faceTurn: -10, pz: R.pz + 0.2, shrug: 0.2, draw: 0.2, pitch: R.pitch - 1 }, ease: 'io' },
      { at: 2.4, pose: {}, ease: 'io' },
    ],
  };
}
function tkStandKey(t: number): { held: number; turn: number } {
  // (the ring taken up over a third of a second as his hand rises, not in 0.15 s: at ten pictures a second that was one picture,
  // the ring jumping from his hip into his hand)
  const held = t < 0.04 ? 0 : t < 0.38 ? (t - 0.04) / 0.34 : t < 1.18 ? 1 : t < 1.28 ? 1 - (t - 1.18) / 0.1 : 0;
  const turn = 180 * smooth((t - 0.45) / 0.14) + 180 * smooth((t - 0.86) / 0.14);
  return { held: smooth(held), turn };
}

/** HIS WALK (the plan: heavy and unhurried, the keys swinging and settling): eight frames at eleven a second, painted for 1.6 tiles a second. */
const TK_WALK_FRAMES = 8;
const TK_WALK_FPS = 11;
function tkWalk(): Motion {
  const R = TK_REST;
  const n = TK_WALK_FRAMES;
  const d = (TURNKEY_PACE * TILE3) / TK_WALK_FPS;
  const half = 2 * d;
  const SW = [0.22, 0.55, 0.85];
  const SZ = [2.6, 4.0, 2.2];
  const foot = (j: number): [number, number] => (j <= 4 ? [half - d * j, 0] : [-half + 2 * half * SW[j - 5], SZ[j - 5]]);
  const keys: Key3[] = [];
  for (let i = 0; i <= n; i++) {
    const j = i % n;
    const a = (j / n) * Math.PI * 2;
    const [rx, rz] = foot(j);
    const [lx, lz] = foot((j + 4) % n);
    keys.push({
      at: i / TK_WALK_FPS,
      ease: 'lin',
      pose: {
        px: 0.8, py: -1.2 * Math.sin(a), pz: -2.0 - 1.4 * Math.cos(2 * a),
        yaw: R.yaw + 5 * Math.cos(a), twist: R.twist - 4 * Math.cos(a), pitch: 8 + 1.5 * Math.cos(2 * a), bend: 6 + Math.cos(2 * a),
        roll: 3.5 * Math.sin(a), side: 2 * Math.sin(a), hunch: 18, shrug: 0.3,
        faceUp: -8 - 2 * Math.cos(2 * a), faceTurn: -3 * Math.cos(a), faceTilt: -2 * Math.sin(a),
        rfx: rx, rfz: rz, rfy: -3.4, rft: -12, rk: -10, rfp: rz > 0 ? 14 : j === 0 ? -6 : 0,
        lfx: lx, lfz: lz, lfy: 3.4, lft: 12, lk: 10, lfp: lz > 0 ? 14 : j === 4 ? -6 : 0,
        lhIn: 0, lhx: 2.6 + 3.6 * Math.cos(a), lhy: 1.6, lhz: TK_HANG + 2.4 + 1.2 * Math.max(0, Math.cos(a)), le: -14,
        rhIn: 0, rhx: 2.0 - 4.0 * Math.cos(a), rhy: -2.4, rhz: TK_HANG + 2.2 + 1.2 * Math.max(0, -Math.cos(a)), re: 8,
        wAz: 10 - 18 * Math.cos(a), wEl: -58 - 6 * Math.cos(a), wRoll: 0,
        draw: 0.12 + 0.1 * Math.max(0, Math.cos(2 * a)),
      },
    });
  }
  return { keys, loop: 0 };
}

/** THE COSH (the plan): the club wound back over his right shoulder, held (the warning), then down in a flash with all his weight. */
const TK_WOUND: P = {
  px: -2.4, pz: -3.2, yaw: -8, pitch: -4, roll: 2, twist: -30, bend: 0, side: 3, hunch: 8,
  faceUp: 2, faceTurn: 22, faceTilt: 0,
  lfx: 4.4, lfy: 4.0, lk: 16, rfx: -4.4, rfy: -4.0, rk: -14,
  rhIn: 1, rhx: -3.6, rhy: 3.0, rhz: 7.0, re: 60,
  lhIn: 1, lhx: 9.5, lhy: 2.0, lhz: -8.0, le: -10,
  wAz: -150, wEl: 40, wRoll: 0,
  draw: 0.6,
};
const TK_BLOW: P = {
  px: 5.0, pz: -5.0, yaw: 4, pitch: 24, roll: 0, twist: 24, bend: 16, side: 0, hunch: 22,
  faceUp: -10, faceTurn: -4, faceTilt: 0,
  lfx: 9.0, lfy: 4.2, lfz: 0, lk: 18, rfx: -5.0, rfy: -4.0, rk: -6,
  rhIn: 1, rhx: 17.0, rhy: 7.5, rhz: -13.0, re: 10,
  lhIn: 1, lhx: 2.0, lhy: 3.0, lhz: -17.0, le: -20,
  wAz: 20, wEl: -46, wRoll: 0,
  draw: 1.0,
};
function tkCosh(): Motion {
  const H = TURNKEY_COSH;
  const shake = (dz: number, more: P = {}): P => ({ ...TK_WOUND, rhz: (TK_WOUND.rhz ?? 0) + dz, ...more });
  return {
    hit: H,
    keys: [
      { at: 0, pose: {} },
      { at: 0.2, pose: { px: -0.6, pz: -2.0, twist: -8, rhIn: 1, rhx: 6.0, rhy: 0.5, rhz: -8.0, re: 20, wAz: -40, wEl: 10, draw: 0.3 }, ease: 'out' },
      { at: 0.44, pose: TK_WOUND, ease: 'out' },
      { at: 0.56, pose: shake(0.5, { draw: 0.65 }), ease: 'hold' },
      { at: 0.66, pose: shake(-0.3, { twist: -32 }), ease: 'hold' },
      { at: H - 0.07, pose: shake(0.4, { px: -2.8, twist: -33, rhx: -4.2 }), ease: 'hold' },
      { at: H - 0.035, pose: { ...TK_WOUND, px: 2.0, pz: -4.6, pitch: 8, twist: -4, lfx: 9.0, lfz: 3.0, rhx: 6.0, rhy: 2.0, rhz: 3.0, wAz: -30, wEl: 20, draw: 0.8 }, ease: 'in' },
      { at: H, pose: TK_BLOW, ease: 'lin' },
      { at: H + 0.14, pose: { ...TK_BLOW, px: 6.6, pz: -7.0, rhx: 15.0, rhy: 9.0, rhz: -16.5, wAz: 30, wEl: -62, draw: 0.7 }, ease: 'out' },
      { at: H + 0.4, pose: { px: 2.0, pz: -3.0, pitch: 10, twist: 6, lfx: 7.0, lfz: 1.6, rhIn: 0, rhx: 4.0, rhy: -2.0, rhz: TK_HANG + 3, wAz: 20, wEl: -60, draw: 0.3 }, ease: 'io' },
      { at: H + 0.62, pose: {}, ease: 'io' },
    ],
  };
}

/** THE IRONS (the plan): unhooked, whirled overhead, flung, his arm following through. */
function tkIrons(): Motion {
  const T = TK_THROW;
  const over = (k: number): P => {
    const p = clamp01(k);
    const th = Math.PI / 2 - 2 * Math.PI * (WHIRL_TURNS * (1 - (1 - p) ** 1.5) - WHIRL_TURNS) - 0.9;
    return { lhIn: 1, lhx: 0.5 + 2.4 * Math.cos(th), lhy: -1.0 + 2.4 * Math.sin(th), lhz: 18.6, le: 30 };
  };
  const cocked: P = { px: -2.6, pz: -3.4, yaw: 8, pitch: -9, twist: 22, bend: -10, side: -5, hunch: 2, faceUp: 4, faceTurn: -6, lfx: 3.4, lfy: 4.4, lk: 12, rfx: -3.6, rfy: -4.0, rk: -10, draw: 0.5 };
  const keys: Key3[] = [
    { at: 0, pose: {} },
    { at: 0.16, pose: { px: -0.6, pz: -2.6, twist: 22, yaw: 4, pitch: 10, lhIn: 1, lhx: -7.0, lhy: 1.0, lhz: -19.0, le: 10, faceTurn: 30, faceUp: -10 }, ease: 'io' },
    { at: TK_UNHOOK, pose: { px: -0.8, pz: -2.8, twist: 24, yaw: 4, pitch: 10, lhIn: 1, lhx: -6.4, lhy: 1.6, lhz: -18.0, le: 10, faceTurn: 26, faceUp: -10 }, ease: 'io' },
  ];
  for (let i = 0; i <= 10; i++) {
    const k = i / 10;
    const t = TK_WHIRL + (T - TK_WHIRL) * k;
    keys.push({ at: t, pose: { ...cocked, ...over(k), pz: -2.8 - 0.4 * k, twist: 16 + 6 * k, pitch: -6 - 2 * k, draw: 0.5 + 0.4 * k }, ease: i === 0 ? 'out' : 'lin' });
  }
  keys.push(
    { at: T + 0.05, pose: { px: 3.4, pz: -3.8, yaw: -6, pitch: 18, twist: -20, bend: 10, side: 2, hunch: 18, faceUp: -2, faceTurn: 6, lhIn: 1, lhx: 16.0, lhy: -3.0, lhz: 2.0, le: -10, lfx: 0.6, lfy: 4.4, rfx: 5.6, rfy: -4.0, rfz: 0, rk: -12, draw: 1.0 }, ease: 'in' },
    { at: T + 0.18, pose: { px: 4.0, pz: -4.4, yaw: -10, pitch: 24, twist: -30, bend: 14, side: 3, hunch: 22, faceUp: -6, faceTurn: 10, lhIn: 1, lhx: 10.0, lhy: -14.0, lhz: -12.0, le: -20, lfx: -2.0, lfz: 1.6, lfp: 20, lfy: 4.0, rfx: 5.8, rfy: -4.0, rk: -12, draw: 0.6 }, ease: 'out' },
    { at: T + 0.45, pose: { px: 2.4, pz: -3.0, pitch: 12, twist: -6, faceUp: -10, lfx: 1.0, lfy: 4.2, rfx: 4.0, lhIn: 1, lhx: 6.0, lhy: -6.0, lhz: -15.0, draw: 0.3 }, ease: 'io' },
    { at: T + 0.7, pose: {}, ease: 'io' },
  );
  return { hit: T, keys };
}

/** STRUCK: rocked back, his hooded head knocked back, the keys jumping; then he settles. */
function tkStruck(): Motion {
  const R = TK_REST;
  return {
    keys: [
      { at: 0, pose: {} },
      { at: 0.06, pose: { px: -2.8, pz: R.pz - 0.8, pitch: -4, bend: -4, hunch: 6, twist: -6, faceUp: 10, faceTilt: -8, lhx: R.lhx - 2, lhz: R.lhz + 3, draw: 0.9 }, ease: 'out' },
      { at: 0.15, pose: { px: -1.4, pz: R.pz - 0.6, pitch: 2, bend: 2, hunch: 12, faceUp: -2, draw: 0.4 }, ease: 'io' },
      { at: 0.3, pose: {}, ease: 'io' },
    ],
  };
}

/** HIS DEATH (the plan: he goes down as the champion does): to his knees on his club, then he crumbles; the key ring strikes the floor last. */
function tkGiving(): Motion {
  const kneel: P = {
    px: 0.6, pz: -14.0, pitch: 8, bend: 10, twist: 0, hunch: 24, faceUp: -34, faceTilt: 6,
    lfx: -6.0, rfx: -7.4, lfy: 3.8, rfy: -3.8, lfp: 55, rfp: 55, lk: 0, rk: 0,
    rhIn: 2, rhx: 10.0, rhy: -0.8, rhz: CLUB_LONG + 1.2, re: -10, wAz: 0, wEl: -88,
    lhIn: 3, lhx: -2.0, lhy: 0, lhz: 0, le: 20,
  };
  return {
    keys: [
      { at: 0, pose: {} },
      { at: 0.08, pose: { px: -1.4, pz: -1.0, pitch: -4, bend: -2, hunch: 8, faceUp: 10, draw: 0.9 }, ease: 'out' },
      { at: 0.3, pose: { px: 1.4, pz: -5, pitch: 8, rhIn: 1, rhx: 10, rhy: 2, rhz: -6, wAz: 0, wEl: -80, draw: 0.7, out: 0.2 }, ease: 'io' },
      { at: 0.58, pose: { ...kneel, draw: 0.6, out: 0.4 }, ease: 'in' },
      { at: 0.66, pose: { ...kneel, pz: -14.4, draw: 0.5, out: 0.5 }, ease: 'out' },
      { at: 1.1, pose: { ...kneel, faceUp: -42, bend: 13, draw: 0.35, out: 1 }, ease: 'io' },
      { at: 1.16, pose: { ...kneel, faceUp: -42, bend: 13, draw: 0.35, out: 1, pt: 1 }, ease: 'hold' },
      { at: TK_DIE, pose: { ...kneel, faceUp: -42, bend: 13, draw: 0.35, out: 1, pt: 1 }, ease: 'hold' },
    ],
  };
}
const TK_FALLS: Readonly<Record<string, Fall>> = {
  skull: { from: 1.16, to: [14, -11], spin: 140, lay: 'keep', hop: 2.0, pile: 0.6 },
  jaw: { from: 1.2, to: [7, 2], spin: 50, lay: 'keep', hop: 1 },
  club: { from: 1.22, to: [3, -6], spin: -50, lay: 'axis', hop: 1.6 },
  armR: { from: 1.22, to: [3, -8], spin: -40, lay: 'axis', hop: 1 },
  foreR: { from: 1.24, to: [6, -6], spin: 30, lay: 'axis', hop: 0.8 },
  armL: { from: 1.22, to: [3, 8], spin: 35, lay: 'axis', pile: 0.8 },
  foreL: { from: 1.25, to: [6, 9], spin: -25, lay: 'axis', pile: 1.2 },
  neck: { from: 1.24, to: [3, -4], spin: 60, lay: 'axis' },
  pelvis: { from: 1.28, to: [-2, 1], spin: 0, lay: 'keep' },
  bootL: { from: 1.3, to: [0, 0.5], spin: 0, lay: 'keep' },
  bootR: { from: 1.3, to: [0, -0.5], spin: 0, lay: 'keep' },
  legL: { from: 1.28, to: [-3, 4], spin: 30, lay: 'axis' },
  legR: { from: 1.28, to: [-3, -4], spin: -30, lay: 'axis' },
  irons: { from: 1.26, to: [-5, 6], spin: 40, lay: 'keep', hop: 1.2 },
};

const TK_IRONS_KEY = 'irons';
const TK_IRONS_MOVE: MobMove = { name: TK_IRONS_NAME, motion: tkIrons(), rest: TK_REST, glint: (t) => (t > TK_WHIRL && t < TK_THROW ? Math.min(1, (t - TK_WHIRL) / 0.3) : 0), blurAt: TK_THROW, trail: (sk) => [sk.handL], trailSpan: 2.4 };
export const TURNKEY: Mob = {
  id: 'turnkey',
  name: 'The Turnkey',
  size: 'a leader: the champion’s size',
  build: TB,
  canvas: TK_CANVAS,
  stand: { name: 'The turnkey turns a key over', motion: tkStand(), rest: TK_REST },
  attack: { name: 'The turnkey coshes', motion: tkCosh(), rest: TK_REST, glint: (t) => (t > 0.3 && t < TURNKEY_COSH ? Math.min(1, (t - 0.3) / 0.3) : 0), trail: (sk) => [add(sk.handR, mul(sk.point, CLUB_LONG))], dust: true },
  idleFrames: 24,
  idleFps: 10,
  walk: { name: 'The turnkey walks his row', motion: tkWalk(), rest: TK_REST, period: TK_WALK_FRAMES / TK_WALK_FPS, ground: TURNKEY_PACE * TILE3 },
  walkFrames: TK_WALK_FRAMES,
  walkFps: TK_WALK_FPS,
  pace: TURNKEY_PACE,
  more: { [TK_IRONS_KEY]: TK_IRONS_MOVE },
  reel: { name: 'The turnkey is struck', motion: tkStruck(), rest: TK_REST },
  reelTime: 0.3,
  hit: TURNKEY_COSH,
  warn: 0.36,
  dieTime: TK_DIE,
  dying: { name: 'The turnkey goes down', motion: tkGiving(), rest: TK_REST },
  aura: { x: TK_CANVAS.ax - 2, y: TK_CANVAS.ay - 34, r: 48, color: '#ff3a78', a: 0.13 },
  shadow: 13,
  bits: (st, m) => turnkeyBits(st, m),
  fall(piece) {
    if (piece === 'keys' || piece === 'loose' || piece === 'heap' || piece === 'streak' || piece === 'dust' || piece === 'mail' || piece === 'apron' || piece === 'cowl') return null;
    const f = TK_FALLS[piece];
    if (f) return f;
    return scatter(piece, 1.2, 1.32, 7, 'axis');
  },
};
/** Where the irons are let go from (the whirl at the moment he throws), for the game's own flight of them. */
export function turnkeyThrowFrom(): V3 {
  const s = bonesOf(TB, TK_IRONS_MOVE, TK_THROW - 1e-3);
  const w = whirlOf(s, TK_THROW - 1e-3);
  return w ? w.cuffs[0][0] : s.handL;
}
// (the ring and the irons' chain through each move)
{
  const all: [MobMove, ((t: number) => { held: number; turn: number }) | undefined, number][] = [
    [TURNKEY.stand, tkStandKey, 0],
    [TURNKEY.walk, undefined, -(TURNKEY.walk.ground ?? 0)],
    [TURNKEY.attack, undefined, 0],
    [TURNKEY.reel, undefined, 0],
    [TK_IRONS_MOVE, undefined, 0],
    [TURNKEY.dying, undefined, 0],
  ];
  for (const [mv, key, floorV] of all) {
    let ring: ((t: number) => KeyTrack) | null = null;
    TK_EXTRA.set(mv.name, { ring: (t) => (ring ??= ringThrough(mv, key ? (tt) => key(tt).held : undefined, floorV))(t), key });
    const onHand = mv === TK_IRONS_MOVE ? (t: number): number => (t >= TK_UNHOOK ? 1 : 0) : (): number => 0;
    mv.ropes = lazyRopes(() => ropesThrough(TB, mv, { shackles: shacklesRope(onHand) }, floorV));
  }
}

// =================================================================================================
// 3. THE IRONS OFF HIS HOOK (the plan, 1h 10): in flight, spinning on their chain, a blur at the flash; on the hero's ankles, plain
// iron and a short chain, no glow; lying where they fell. Painted from the game's own view, small, for the game to move about.

/** Their canvas: room for the pair spun out on their chain. */
export const IRONS_FX_CANVAS = { w: 84, h: 60, ax: 42, ay: 40 };
/** Frames in one turn of their spin, and how many turns a second they make in the air. */
export const IRONS_SPIN_FRAMES = 16;
export const IRONS_SPIN_TURNS = 5;
/** A shackle: a ring of iron and the bar across its mouth. */
function shackle(put: Put, c: V3, axis: V3, r: number): void {
  ironRing(put, 'shackle', 'irons', c, axis, r, 0.85);
}
function fxStage(): Stage {
  const can = IRONS_FX_CANVAS;
  return stage('front', can.ax, can.ay, can);
}
function fxPaint(st: Stage, bits: Bit[]): Painted {
  const lights = paintBits(st, bits, [0, 0, 0]);
  return { px: st.whole(null), lights };
}
/** In flight, `i` of IRONS_SPIN_FRAMES through a turn: the pair end over end round their chain's middle, as a bolas goes. */
export function ironsFlying(i: number): Painted {
  const st = fxStage();
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  const a = (i / IRONS_SPIN_FRAMES) * Math.PI * 2;
  const R = 14;
  const z = 8;
  const dir: V3 = [Math.cos(a), Math.sin(a), 0];
  const back: V3 = [Math.sin(a), -Math.cos(a), 0];
  const e1 = mul(dir, R);
  const e2 = mul(dir, -R);
  // (the chain between them bowed back against the spin)
  const path: V3[] = [];
  for (let j = 0; j <= 8; j++) {
    const f = j / 8;
    path.push(add(add(lerp3(e1, e2, f), [0, 0, z]), mul(back, -Math.sin(Math.PI * f) * 1.8)));
  }
  links(put, 'chainI', 'irons', path, 0.95);
  shackle(put, add(add(e1, mul(dir, 1.6)), [0, 0, z]), norm(add([0, 0, 1], mul(back, 0.4))), 3.1);
  shackle(put, add(add(e2, mul(dir, -1.6)), [0, 0, z]), norm(add([0, 0, 1], mul(back, -0.4))), 3.1);
  // (where they have just been: the blur of the spin behind each, as fast as it goes)
  for (const sgn of [1, -1]) {
    for (let j = 1; j <= 9; j++) {
      const b = a - (j / 9) * 1.5;
      const p: V3 = [sgn * Math.cos(b) * (R + 2.4), sgn * Math.sin(b) * (R + 2.4), z];
      put('streak', 'streak', { k: 'mote', p, c: j < 5 ? WORN[4] : WORN[3], size: j < 6 ? 2 : 1 });
    }
  }
  return fxPaint(st, bits);
}
/** Lying where they fell: the pair flat on the floor, the chain in a lazy S between them. */
export function ironsLying(): Painted {
  const st = fxStage();
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  const e1: V3 = [6, 9, 1];
  const e2: V3 = [-5, -10, 1];
  const path: V3[] = [];
  for (let j = 0; j <= 10; j++) {
    const f = j / 10;
    path.push(add(lerp3(e1, e2, f), [Math.sin(f * Math.PI * 2) * 4, 0, 0.6]));
  }
  links(put, 'chainI', 'irons', path, 0.95);
  shackle(put, [7.5, 12, 1.0], norm([0.25, -0.2, 1]), 3.1);
  shackle(put, [-6.5, -13, 1.0], norm([-0.3, 0.15, 1]), 3.1);
  return fxPaint(st, bits);
}
/** On the hero's ankles, `i` of 4 through his stride: a fetter on each, the short chain between them swinging and dragging. */
export const ANKLE_FRAMES = 4;
export function ironsOnAnkles(i: number): Painted {
  const st = fxStage();
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  const sw = Math.sin((i / ANKLE_FRAMES) * Math.PI * 2);
  const a1: V3 = [3.4 + 0.9 * sw, 3.4 - 0.9 * sw, 2.2];
  const a2: V3 = [-3.4 - 0.9 * sw, -3.4 + 0.9 * sw, 2.2];
  const path: V3[] = [];
  for (let j = 0; j <= 8; j++) {
    const f = j / 8;
    const p = lerp3(a1, a2, f);
    path.push([p[0] + 1.6 * sw * Math.sin(Math.PI * f), p[1] - 1.6 * sw * Math.sin(Math.PI * f), Math.max(0.4, p[2] - 2.4 * Math.sin(Math.PI * f))]);
  }
  links(put, 'chainI', 'irons', path, 0.8);
  shackle(put, add(a1, [0, 0, 0.4]), norm([0.1 * sw, 0, 1]), 2.8);
  shackle(put, add(a2, [0, 0, 0.4]), norm([-0.1 * sw, 0, 1]), 2.8);
  return fxPaint(st, bits);
}

// =================================================================================================
// 4. THE ONE THAT NEVER RISES (the plan, 1h 2): in an empty cell, a skeleton slumped in irons against the back wall, a piece. The
// dead in irons sat down for good: its back to the wall, its knees up and fallen apart, its cuffed hands in its lap, its skull
// dropped onto its collar; its drag chain run out across the straw.
const SLUMP: P = {
  px: -5.5, pz: -19.5, pitch: -22, bend: 34, twist: 6, roll: 4, side: 6, yaw: 4,
  faceTurn: 18, faceUp: -48, faceTilt: 28,
  lfx: 13.5, lfy: 4.2, lfz: 0, lfp: -20, lft: 26, lk: 38, lkUp: 46,
  rfx: 9.5, rfy: -3.8, rfz: 0, rfp: -10, rft: -18, rk: -30, rkUp: 58,
  lhIn: 1, lhx: 9.5, lhy: -1.4, lhz: -13.0, le: -10,
  rhIn: 1, rhx: 9.8, rhy: 2.2, rhz: -13.4, re: 8,
  draw: 0, pt: 0, out: 1,
};
const SLUMPED: MobMove = { name: 'The dead in irons, slumped for good', motion: { keys: [{ at: 0, pose: SLUMP }, { at: 1, pose: SLUMP, ease: 'hold' }] }, rest: IR_REST };
SLUMPED.ropes = lazyRopes(() => ropesThrough(B, SLUMPED, ironsRopes()));
/** It, from the side given (as a piece: no pink edge, its eyes out). */
export function paintSlumped(side: WuSide = 'front'): Painted {
  const can = IRONS.canvas ?? CANVAS3;
  const st = turnedStage(stage('front', can.ax, can.ay, can), MORE_TURN[side]);
  const m = momentOf(IRONS, SLUMPED, 0.9, undefined);
  const bits = IRONS.bits(st, m);
  const lights = paintBits(st, bits, m.s.pelvis);
  return { px: st.whole(null), lights: lights.filter((l) => l.color !== SOCKET) };
}
