// THE HEADSMAN'S ENTRANCE, MOVE 3: HE TURNS ON YOU (src/art/headsman2_scene.ts says the scene). Nothing of the game's art imports it;
// it is painted only by tools/godot_bake_entrance_move.ts (list `turn`).
//
// THE REAL ACTION: a man who has heard someone behind him. Still over the list, then all at once: his hood snaps up and round to you;
// his hand lets the list go (it drops, its top falling down onto the rest); he whips round on the balls of his feet toward you, the
// axe swung down off his shoulder as he comes, its spike driven into the floor before him, and he is down in the crouch his vault
// springs from. ITS LAST FRAME IS HIS VAULT'S FRAME AT VAULT_FROM (art/headsman2_moves.ts h2Vault: the crouch behind the planted
// haft), pose for pose and foot for foot, so that the vault, begun there, goes on from it with no jump.
//
// Its frames (30 a second; 55 frames, 1.8 s): 0 still; 2 the hood snapped round; 2 to 44 held, his line said (SAY_HOLD); 45 the list
// let go; 45 to 54 the whip round and down.

import { footwork, plantOf } from './bosses3';
import { axe2Of, axed, headsman2Bits } from './headsman2';
import type { P } from './headsman2';
import { HEADSMAN_2 } from './headsman2_moves';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { posedOfMob } from './new_mobs3';
import { norm, solve, sub } from './skeleton';
import type { Motion, Posed, V3 } from './skeleton';
import { B, FPS, LOOK_HERO, LOOK_NAME, R, ROUND, hoodLag, lookAt, looking, turnedV } from './headsman2_scene';
import type { Look } from './headsman2_scene';
import { LIST_AT, LIST_END, LIST_FEET, LIST_LONG, LIST_MOTION, handAt, listBits, listHead } from './headsman2_list';
import { gripOf, heading, posedAt, smoothed } from './headsman2_scene';
import { PLANTS } from './headsman2_whet';

export const TURN_NAME = 'He turns on you';
/** HE SAYS HIS LINE STANDING: after the hood snaps round, he holds, the list alight in his hand, for the length of his voiced line
 * ("Your name is on my list.", 1.43 s), and only then lets the list go and whips round. */
export const SAY_HOLD = 42 / 30;
export const TURN_LONG = 12 / 30 + SAY_HOLD;
/** Where in his vault the turn ends and the vault takes over (seconds into its pictures: the crouch, the spike planted). */
export const VAULT_FROM = 0.24;
/** When he lets the list go. */
export const LET_GO = 3 / 30 + SAY_HOLD;

const f = (n: number): number => n / 30;
/** A frame of the whip round, after the hold. */
const fh = (n: number): number => n / 30 + SAY_HOLD;
/** His vault's pose there, all of it but his feet (the footwork's). */
const VAULT: P = (() => {
  const q = posedOfMob(HEADSMAN_2, 'vault', VAULT_FROM) as unknown as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  // (its bones only: not its feet (the footwork's), nor what the painter keeps of how it was mixed (`from`, `to`, `mixK`, `lh2`, `rh2`))
  for (const [k, v] of Object.entries(q)) if (!/^[lr]f[xyzpt]$/.test(k) && typeof v === 'number') out[k] = v;
  return out as P;
})();
const VAULT_FEET = posedOfMob(HEADSMAN_2, 'vault', VAULT_FROM) as unknown as P;
const VL = plantOf(B, 'L', VAULT_FEET, R);
const VR = plantOf(B, 'R', VAULT_FEET, R);

const END_POSED = (): P => {
  const q = solve(B, posedAt(LIST_MOTION.keys, LIST_FEET, LIST_LONG));
  // (its bones only: not what the painter keeps of how the list's frame was mixed (`from`, `to`, `mixK`), which would pose him from
  // the list's keys' own feet, not turned round)
  const { from: _f, to: _t, mixK: _k, ...bones } = LIST_END as P & { from?: unknown; to?: unknown; mixK?: unknown };
  void _f;
  void _t;
  void _k;
  return { ...bones, rhIn: 2, rhx: q.handR[0], rhy: q.handR[1], rhz: q.handR[2] };
};
const END = END_POSED();
/** The hood snapped up and round to you (you are to his left as he stands at his list), the body not yet moving. */
const SNAP: P = { ...END, faceTurn: (R.faceTurn as number) + 58, faceUp: (R.faceUp as number) - 14, pz: (END.pz as number) + 1 };
/** Half way round: thrown round on his feet, lower, the axe coming down off his shoulder. */
/** (where his left hand will be on the haft in the crouch, as a point on the floor's axes: on its way there it is said so) */
const VAULT_LEFT: V3 = solve(B, posedOfMob(HEADSMAN_2, 'vault', VAULT_FROM)).handL;
const END_LEFT: V3 = [END.lhx as number, END.lhy as number, END.lhz as number];
/** (and his right hand, held on his chest's axes at his list, said as a point on the floor's axes from there to the crouch) */
const END_RIGHT: V3 = solve(B, posedAt(LIST_MOTION.keys, LIST_FEET, LIST_LONG)).handR;
const VAULT_RIGHT: V3 = [VAULT.rhx as number, VAULT.rhy as number, VAULT.rhz as number];
const half = (k: number): P => {
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(VAULT)) {
    if (key.startsWith('lh') || key.startsWith('rh')) continue;
    const a = (END as Record<string, unknown>)[key];
    out[key] = typeof v === 'number' && typeof a === 'number' ? a + (v - a) * k : v;
  }
  const r = END_RIGHT.map((v, i) => v + (VAULT_RIGHT[i] - v) * k);
  return { ...(out as P), rhIn: 2, rhx: r[0], rhy: r[1], rhz: r[2], lhIn: 2, lhx: END_LEFT[0] + (VAULT_LEFT[0] - END_LEFT[0]) * k, lhy: END_LEFT[1] + (VAULT_LEFT[1] - END_LEFT[1]) * k, lhz: END_LEFT[2] + (VAULT_LEFT[2] - END_LEFT[2]) * k };
};
void (null as unknown as Posed);

/** The axe as he holds it at his list's end (its haft's way, the way its edge faces), and where the whip round takes it by its fifth frame. */
const END_AXE = axe2Of(solve(B, posedAt(LIST_MOTION.keys, LIST_FEET, LIST_LONG)), posedAt(LIST_MOTION.keys, LIST_FEET, LIST_LONG));
/**
 * THE WHIP ROUND'S OWN POINTS were found for a body turned 90 round at its work; turned ROUND it starts further round, so each is
 * turned on with the body by how far it has still to come (`k` of the way to the crouch done): they stay where they are on him.
 */
const EXTRA = ROUND + 90;
const onBody = (v: V3, k: number): V3 => turnedV(v, EXTRA * (1 - k));
const G5: [V3, V3, V3] = [onBody([4, -22, 90], 0.25), onBody(heading(160, 76), 0.25), onBody(heading(-110, 0), 0.25)];
/** His grip `k` of the way from the list's end to the fifth frame (hand, haft, edge), for the whip's first frames: it gathers speed. */
const gripAt = (k: number): [V3, V3, V3] => {
  const lerp = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const pt0 = norm(sub(END_AXE.eye, END_AXE.butt));
  return [lerp(END_RIGHT, G5[0]), norm(lerp(pt0, G5[1])), norm(lerp(END_AXE.out, G5[2]))];
};
/** A key of the whip round: his body `k` of the way from his list to the crouch; his right hand at `rh` (the floor's axes), the haft
 * nearly upright and leaning as `pt` says, its edge to his right (`out`): held away from his body while it turns round the haft; his
 * left hand at `lh`. */
const round = (k: number, rh: V3, pt: V3, out: V3, lh: V3, more: P = {}, fixed = false): P => {
  const [r, w, o, l] = fixed ? [rh, pt, out, lh] : [onBody(rh, k), onBody(pt, k), onBody(out, k), onBody(lh, k)];
  return { ...half(k), ...gripOf(r, w, o, 1), lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2], ...more };
};

/**
 * WHERE HE LOOKS: the snap up and round to you in two frames, no swing past it; then dead still on you through his whole line; and still
 * on you while his body turns and gathers under it, his face coming round square to you as his neck lets it, into the vault's own look.
 */
const VAULT_LOOK: Look = { az: VAULT.faceTurn as number, up: VAULT.faceUp as number, tilt: VAULT.faceTilt as number };
const turnLook = (t: number): Look =>
  lookAt([
    { look: LOOK_HERO, from: 0, to: f(2), ease: (k) => k ** 1.5 },
    { look: VAULT_LOOK, from: fh(3), to: fh(9) },
  ], LOOK_NAME, t);
/** Where his head is at `t` of it (before it, at the end of his list). */
const turnHead = (t: number): V3 => (t < 0 ? listHead(LIST_LONG + t) : solve(B, posedAt(TURN_MOTION.keys, TURN_FEET, t)).head);
export const TURN_MOTION: Motion = looking(smoothed(
  axed(
  {
    keys: [
      { at: 0, pose: END },
      // (the first stir: the hood lifts a hair off the list, then snaps round)
      { at: f(1), pose: { ...END, faceTurn: (END.faceTurn as number) + 4, faceUp: (END.faceUp as number) + 8 }, ease: 'in' },
      { at: f(2), pose: SNAP, ease: 'out' },
      // (held while he says it, hood on you: only a breath in it, the hood lifting a little)
      { at: f(2) + SAY_HOLD, pose: { ...SNAP, faceUp: (SNAP.faceUp as number) + 3, pz: (SNAP.pz as number) + 0.6 }, ease: 'io' },
      // (the axe already coming off his shoulder as he lets the list go)
      { at: fh(3), pose: round(0.06, ...gripAt(0.15), END_LEFT, { faceTurn: (SNAP.faceTurn as number) + 4, faceUp: SNAP.faceUp as number }, true), ease: 'in' },
      // (thrown round: the axe brought off his shoulder and stood up before his right side, his left arm flung out to balance him)
      { at: fh(4), pose: round(0.14, ...gripAt(0.45), END_LEFT.map((v, i) => v + (onBody([-8, 14, 84], 0.25)[i] - v) * 0.4) as unknown as V3, { faceTurn: (R.faceTurn as number) + 62, faceUp: (R.faceUp as number) + 12 }, true), ease: 'lin' },
      { at: fh(5), pose: round(0.25, [4, -22, 90], heading(160, 76), heading(-110, 0), [-8, 14, 84], { faceTurn: (R.faceTurn as number) + 50, faceUp: (R.faceUp as number) + 12 }), ease: 'in' },
      { at: fh(7), pose: round(0.62, [22, -26, 82], heading(-170, 74), heading(-80, 0), [8, 20, 78], { faceTurn: (R.faceTurn as number) + 24, faceUp: (R.faceUp as number) + 14 }), ease: 'lin' },
      { at: fh(9), pose: round(0.9, [30, -20, 66], heading(-178, 74), heading(-88, 0), [24, -10, 70], { pz: (VAULT.pz as number) - 1 }), ease: 'out' },
      { at: fh(11), pose: { ...half(1), pz: (VAULT.pz as number) - 0.5 }, ease: 'out' },
      { at: TURN_LONG, pose: VAULT, ease: 'out' },
    ],
  },
  R,
  ),
  fh(11),
), turnLook);
/** His feet: from where they stood at his list, round on the spot to where his vault's crouch has them. */
export const TURN_FEET = footwork(B, {
  L: { start: PLANTS.L, moves: [{ t0: fh(4), t1: fh(9), to: VL, lift: 6 }] },
  R: { start: PLANTS.R, moves: [{ t0: fh(5), t1: fh(10), to: VR, lift: 6 }] },
});
void LIST_FEET;

/** Where the list's top was when he let it go (it falls from there). */
const LET_GO_HAND: V3 = handAt(LIST_LONG);

/** HIS BITS AS HE TURNS: his own; the list in his hand till he lets it go, then falling down onto itself. */
export function turnBits(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m, hoodLag(m.s.head, turnHead(m.t - 1 / FPS)));
  const put = (part: string, piece: string, shape: Bit['shape']): void => {
    bits.push({ part, piece, shape });
  };
  const since = LIST_LONG - LIST_AT.out + m.t;
  if (m.t < LET_GO) listBits(put, m.s.handL, 1, 1, -1, since);
  else listBits(put, LET_GO_HAND, 1, Math.max(0, 1 - (m.t - LET_GO) / 0.15), m.t - LET_GO, since);
  return bits;
}

export const TURN_MOVE: MobMove = { name: TURN_NAME, motion: TURN_MOTION, rest: R, feet: TURN_FEET };

/**
 * THE LIST AS IT LIES WHEN THE TURN IS OVER: him not drawn, only the list, as the turn's last frame has it, on his canvas and his
 * stage (the same pixels). Baked as a picture of its own (tools/godot_bake_entrance_move.ts `props`): his vault's pictures do not
 * have it, so his entrance lays this on the floor where he stood as the vault takes over (boss_cines/headsman.gd), and it lies there,
 * flat and harmless, through the fight.
 */
export const LIST_LYING: Mob = {
  ...HEADSMAN_2,
  more: { ...HEADSMAN_2.more, turn: TURN_MOVE },
  bits: (_st, m) => {
    const bits: Bit[] = [];
    listBits((part, piece, shape) => bits.push({ part, piece, shape }), LET_GO_HAND, 1, 0, m.t - LET_GO);
    return bits;
  },
};
