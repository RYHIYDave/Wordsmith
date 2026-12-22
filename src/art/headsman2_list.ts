// THE HEADSMAN'S ENTRANCE, MOVE 2: THE LIGHT AND HIS LIST (src/art/headsman2_scene.ts says the scene and how its poses are said). Nothing
// of the game's art imports it; it is painted only by tools/godot_bake_entrance_move.ts (list `list`).
//
// THE REAL ACTION: a headsman done honing, then a clerk shaking open a long roll. Out of his work (the whetstone's first frame, where it goes
// round): the axe lifted off his shoulder and stood up beside him on its foot, he straightens to his full height and looks up along its edge
// (a glint runs from horn to horn); the stone put away, the roll pulled from inside his coat and shaken down once, hard: old parchment, it
// unrolls under its own weight, slaps the stones and bounces, its curled end rolling on along the floor, the hanging length swaying and
// settling. He bows to it and reads; STOPS: his hand closes on the roll, a name on it alight in the enemy's gold, and he is still.
//
// Its frames (30 a second; 78 frames, 2.6 s): 0 out of the whetstone; 12 the axe stood up; to 30 held to the light (the glint running 10 to
// 30); 33 the stone away; 36 the roll out; 39 shaken down, 39 to 44 unrolling to the floor, bouncing and swaying till 50; 43 to 70 read;
// 70 STOPPED, the name alight; to 77 still. The axe stands where he stood it all through, its broad side to the eye.

import { footwork } from './bosses3';
import { headsman2Bits } from './headsman2';
import { FLAME } from './mkit';
import { hash } from './kit';
import type { Ramp } from './kit';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { add, mul, norm, solve, sub } from './skeleton';
import type { Motion, V3 } from './skeleton';
import { B, FPS, LOOK_EDGE, LOOK_LIGHT, LOOK_LIST, LOOK_NAME, R, ROUND, acted, hoodLag, lookAt, posedAt } from './headsman2_scene';
import type { Act, Look, Stand } from './headsman2_scene';
import { PLANTS, STAND_FEET, WHET_LONG, WHET_START, sparks, stoneBits, whetHead } from './headsman2_whet';

export const LIST_NAME = 'His list';
const f = (n: number): number => n / 30;
export const LIST_LONG = f(77);
/** The axe stood up to the light, till when; the roll shaken open (s), when it is all the way out, when he stops on the name. */
export const LIGHT_AT = { up: f(12), till: f(30) };
export const LIST_AT = { shake: f(39), out: f(44), found: f(70) };
/** How fast he casts the list down as he lets it go (his lengths a second). */
export const CAST = 260;
/** The way the list runs out along the floor from his hand: out before him and to his left, onto the open stones of his yard. */
export const LIE: V3 = norm([Math.cos((-38 * Math.PI) / 180), Math.sin((-38 * Math.PI) / 180), 0]);
/** The list: its width, its whole length, the roll's radius rolled up, and how far down it the name is (a share of its length). */
export const ROLL = { wide: 18, long: 150, r: 4, name: 0.78 };

/** THE AXE STOOD UP BESIDE HIM: on its foot at his right, its head over his shoulder's height, its broad side to the eye, its edge toward him. */
export const STOOD: Pick<Stand, 'eye' | 'pt' | 'out' | 'hold'> = { eye: [-52, -26, 109], pt: [-0.1, 0, 1], out: [1, 0, 0.1], hold: 68 };
const TALL: Omit<Stand, 'lh' | 'eye' | 'pt' | 'out' | 'hold'> = { az: ROUND, twist: 0, px: 0, py: 0, pz: -2, lean: 1, bend: 0, hunch: 4, le: [0.8, 0.2, -0.6], re: [-0.8, 0.3, -0.5] };
/** Bowed to the list, `k` of the way to where he stops. */
const READ = (k: number): typeof TALL => ({ ...TALL, twist: 10, pz: -4 - k, lean: 9 + 3 * k, bend: 11 + 4 * k, hunch: 16 + 4 * k });
/** Inside his coat, at his left breast, where the stone goes and the roll comes from. */
const COAT_IN: V3 = [12, -20, 74];
/** Where he holds the roll's top to read it: before him, at his chest. */
const HOLD: V3 = [21, -33, 80];
const key = (n: number, body: typeof TALL, lh: V3, axe: typeof STOOD = STOOD): Act => ({ ...body, ...axe, at: f(n), lh });
const KEYS: Act[] = [
  { ...WHET_START, at: 0 },
  // (the axe off his shoulder and up, its foot swung down past his right side; he straightens)
  { ...WHET_START, ...TALL, twist: -10, lean: 7, bend: 5, hunch: 10, at: f(4), lh: [22, -28, 92], eye: [4, -50, 93], pt: [0.72, -0.2, 0.35], out: [0.3, 0.75, 0.6], hold: 72 },
  { ...WHET_START, ...TALL, twist: -4, lean: 3, bend: 2, hunch: 6, at: f(8), lh: [20, -26, 84], eye: [-31, -42, 112], pt: [0.2, -0.1, 0.95], out: [0.95, 0.2, -0.05], hold: 69 },
  key(12, TALL, [18, -24, 78]),
  key(30, { ...TALL, pz: -1.5 }, [18, -24, 77]),
  key(33, { ...TALL, twist: 4, lean: 3, bend: 4, hunch: 8 }, COAT_IN),
  key(36, { ...TALL, twist: 2, lean: 3, bend: 5, hunch: 9 }, add(HOLD, [-2, 2, 10])),
  // (shaken open: flung on and down, slowing at the bottom, and drawn back up as it runs out)
  key(39, { ...READ(0), pz: -6, lean: 10 }, add(HOLD, [3, -4, -7])),
  key(43, READ(0), HOLD),
  key(66, READ(0.9), HOLD),
  // (STOPPED on the name: the hand closes and jerks the roll taut; the body still)
  key(70, READ(1), add(HOLD, [0, 0, 1.5])),
  key(77, READ(1), add(HOLD, [0, 0, 1.5])),
];
/** WHERE HE LOOKS: up off the edge to the axe in the light, held; down onto the list as it drops open; one slow sinking as he reads; dead still on the name. */
const listLook = (t: number): Look =>
  lookAt([
    { look: LOOK_LIGHT, from: f(1), to: f(10), lean: (k) => k ** 2.5 },
    { look: LOOK_LIST, from: f(35), to: f(42), lean: (k) => k * (2 - k) },
    { look: LOOK_NAME, from: f(42), to: LIST_AT.found, ease: (k) => k * (2 - k) },
  ], LOOK_EDGE, t);
export const LIST_MOTION: Motion = { keys: acted(KEYS, STAND_FEET, listLook) };
/** How he stands at the end of it, the name found: where the turn begins. */
export const LIST_STAND: Act = KEYS[KEYS.length - 1];
export const LIST_FEET = footwork(B, { L: { start: PLANTS.L, moves: [] }, R: { start: PLANTS.R, moves: [] } });
/** Where his head is at `t` of it (before it, at the end of his honing's round). */
export const listHead = (t: number): V3 => (t < 0 ? whetHead(t) : solve(B, posedAt(LIST_MOTION.keys, LIST_FEET, t)).head);

// --- THE LIST ITSELF ---

/** Parchment, old and yellowed, quieter than the figures' pale (a place's), and its ink. */
const PARCH: Ramp = ['#3a2a2c', '#4a3630', '#8a7258', '#b49a76', '#d2bc94'];
const INK = '#2a1820';
/** How far the roll is out at `t` of the list (0 to 1): it runs out under its weight, a little fast at the end. */
export const outAt = (t: number): number => (t < LIST_AT.shake ? 0 : t >= LIST_AT.out ? 1 : 1 - (1 - (t - LIST_AT.shake) / (LIST_AT.out - LIST_AT.shake)) ** 2);
export const alightAt = (t: number): number => (t < LIST_AT.found ? 0 : Math.min(1, (t - LIST_AT.found) / 0.05));
/**
 * How the roll moves once it has hit the floor (`s` seconds after it is out): its curled end bounced up off the stones and down
 * again, twice, smaller; the hanging length swung on past his hand and back, dying away (his lengths: [the end's lift, the swing]).
 */
export function bounceAt(s: number): [number, number] {
  if (s < 0) return [0, 0];
  const hop = s < 0.16 ? 9 * Math.sin((Math.PI * s) / 0.16) : s < 0.26 ? 3 * Math.sin((Math.PI * (s - 0.16)) / 0.1) : 0;
  const sway = 7 * Math.exp(-s / 0.22) * Math.sin(2 * Math.PI * (s / 0.3) + 0.4);
  return [hop, sway];
}

/** THE NAMES: rows of them, uneven, as many hands wrote them: their spacing, their length, where each begins, a second word now and then. */
function rowsOf(): Array<{ at: number; h: number; from: number; len: number; gap: number; len2: number }> {
  const out: Array<{ at: number; h: number; from: number; len: number; gap: number; len2: number }> = [];
  let s = 7;
  for (let i = 0; s < ROLL.long - 6; i++) {
    const h = 1 + (hash(i, 1, 83) < 0.3 ? 1 : 0);
    const from = -ROLL.wide / 2 + 1.6 + 2.2 * hash(i, 2, 84);
    const len = 4 + 7 * hash(i, 3, 85);
    const two = hash(i, 4, 86) < 0.45;
    out.push({ at: s, h, from, len, gap: two ? 1.5 + hash(i, 5, 87) : 0, len2: two ? 2 + 3.5 * hash(i, 6, 88) : 0 });
    s += 3.3 + 2.4 * hash(i, 7, 89);
  }
  return out;
}
const ROWS = rowsOf();
/** The row of the name he stops on (the one nearest ROLL.name down the roll). */
const NAME_ROW = ROWS.reduce((b, r, i) => (Math.abs(r.at - ROLL.long * ROLL.name) < Math.abs(ROWS[b].at - ROLL.long * ROLL.name) ? i : b), 0);

/** The strip's skin: a point of a panel `b` from its middle is `from + dir * b` along the strip from its top; the name alight `lit` (0 to 1). */
function names(from: number, dir: number, lit: number) {
  return (a: number, b: number, front: boolean, tone: number): string | null => {
    const s = from + dir * b;
    // (thin old skin: lit through from either side, the back a shade under the front; its long edges darker, ragged now and then)
    const lit2 = Math.max(2, Math.min(4, tone + (front ? 1 : 0)));
    if (Math.abs(a) > ROLL.wide / 2 - 0.8) return hash(Math.round(s * 1.5), a > 0 ? 1 : 2, 81) < 0.22 ? null : PARCH[Math.max(1, lit2 - 2)];
    // (a stain or two of age)
    if (hash(Math.round(s / 6), Math.round(a / 4), 90) < 0.08) return PARCH[Math.max(1, lit2 - 1)];
    for (let i = 0; i < ROWS.length; i++) {
      const r = ROWS[i];
      if (s < r.at || s > r.at + r.h + 0.6) continue;
      const inA = (a >= r.from && a <= r.from + r.len) || (r.gap > 0 && a >= r.from + r.len + r.gap && a <= r.from + r.len + r.gap + r.len2);
      if (!inA || a > ROLL.wide / 2 - 1.2) continue;
      // (the name he stops on, alight: the enemy's fire, gold at its heart)
      if (i === NAME_ROW && lit > 0) return lit > 0.5 ? FLAME[4] : FLAME[3];
      // (from behind, the ink seen through the old skin, fainter)
      return front ? INK : PARCH[1];
    }
    return PARCH[lit2];
  };
}

/**
 * THE LIST at `t` of the list (or of the turn after it: `drop` seconds since he let it go, the roll falling): its top in his left
 * hand (`hand`), hanging down from it to the floor, swaying, and on from there along the floor before him, its curled end at the
 * last of it. Out `k` of its length; `since` seconds since it all ran out (its bounce and its sway: bounceAt). Square to him, its
 * face toward him (so its names are up where it lies). Where the name is, a glow when it is alight.
 */
export function listBits(put: (part: string, piece: string, shape: Bit['shape']) => void, hand: V3, k: number, lit: number, drop = -1, since = -1): void {
  const along = LIE;
  const across = norm([-LIE[1], LIE[0], 0]);
  // (cast down: its top thrown at the floor, `CAST` a second, and falling on under its weight, till it lies)
  const top: V3 = [hand[0] + along[0] * 2.5, hand[1] + along[1] * 2.5, Math.max(0.9, hand[2] - 1 - (drop > 0 ? CAST * drop + 300 * drop * drop : 0))];
  const out = ROLL.long * k;
  if (k <= 0.001) {
    // (rolled up in his fist)
    put('list', 'list', { k: 'rod', a: add(top, mul(across, ROLL.wide / 2)), b: add(top, mul(across, -ROLL.wide / 2)), ra: ROLL.r, rb: ROLL.r, ramp: PARCH });
    return;
  }
  const FLOOR = 0.7;
  const [hop, sway] = since >= 0 ? bounceAt(since) : [0, 0];
  const hang = Math.max(0, Math.min(out, top[2] - FLOOR));
  const lie = out - hang;
  // (the hanging length: two panels, its foot swung on along the way it lies and back (sway), bowed a little out toward him)
  if (hang > 0.5) {
    const mid: V3 = add([top[0], top[1], top[2] - hang / 2], mul(along, sway * 0.35 + 1.5));
    const foot0: V3 = add([top[0], top[1], FLOOR], mul(along, sway));
    const halfA = (p: V3, q: V3, from: number): void => {
      const c: V3 = mul(add(p, q), 0.5);
      put('list', 'list', { k: 'panel', c, u: mul(across, ROLL.wide / 2), v: mul(sub(p, q), 0.5), skin: names(from, -1, lit) });
    };
    halfA(top, mid, hang / 4);
    halfA(mid, foot0, (hang * 3) / 4);
  }
  const foot: V3 = add([top[0], top[1], FLOOR], mul(along, sway));
  if (lie > 0.5) {
    // (lying along the stones, its last part lifted with the curled end as it bounces)
    const flat = Math.max(0.5, lie - 14);
    const c = add(foot, mul(along, flat / 2));
    put('list', 'list', { k: 'panel', c, u: mul(across, ROLL.wide / 2), v: mul(along, flat / 2), skin: names(hang + flat / 2, 1, lit) });
    if (lie > flat + 0.5) {
      const p0 = add(foot, mul(along, flat));
      const p1: V3 = add(add(p0, mul(along, lie - flat)), [0, 0, hop]);
      put('list', 'list', { k: 'panel', c: mul(add(p0, p1), 0.5), u: mul(across, ROLL.wide / 2), v: mul(sub(p1, p0), 0.5), skin: names(hang + flat + (lie - flat) / 2, 1, lit) });
    }
  }
  // (its curled end, what is left rolled up, at the last of it: a fat curl, up off the stones as it bounces)
  const rr = Math.max(2.2, ROLL.r * (1 - 0.35 * k));
  const end: V3 = lie > 0 ? add(foot, add(mul(along, lie + rr * 0.6), [0, 0, rr - FLOOR + hop])) : [top[0], top[1], top[2] - out - rr];
  put('list', 'list', { k: 'rod', a: add(end, mul(across, ROLL.wide / 2 + 0.3)), b: add(end, mul(across, -ROLL.wide / 2 - 0.3)), ra: rr, rb: rr, ramp: PARCH });
  // (the name alight: a glow on it)
  if (lit > 0) {
    const sN = ROWS[NAME_ROW].at + 1;
    const p: V3 = sN < hang ? [top[0], top[1], top[2] - sN] : add(foot, mul(along, sN - hang));
    put('listglow', 'listglow', { k: 'glow', p: add(p, [0, 0, 1]), c: FLAME[3], r: 10, a: 0.6 * lit });
  }
}

/** His left hand as he is posed at `t` of the list. */
export function handAt(t: number): V3 {
  return solve(B, posedAt(LIST_MOTION.keys, LIST_FEET, t)).handL;
}

/** HIS BITS IN HIS LIST: his own; the stone till it is in his coat; the list from the moment it is out of it; the whetstone's last sparks falling. */
export function listBits2(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m, { hoodLag: hoodLag(m.s.head, listHead(m.t - 1 / FPS)), lit: true });
  const put = (part: string, piece: string, shape: Bit['shape']): void => {
    bits.push({ part, piece, shape });
  };
  if (m.t < f(31)) stoneBits(put, m.s.handL);
  if (m.t >= f(33)) listBits(put, m.s.handL, outAt(m.t), alightAt(m.t), -1, m.t >= LIST_AT.out ? m.t - LIST_AT.out : -1);
  if (!m.bare) sparks(WHET_LONG + m.t, put);
  return bits;
}

/** The glint running along the edge as he looks up it. */
const sightGlint = (t: number): number => (t < f(10) ? 0 : t < f(15) ? (t - f(10)) / f(5) : t < f(26) ? 1 : Math.max(0, 1 - (t - f(26)) / f(4)));
export const LIST_MOVE: MobMove = { name: LIST_NAME, motion: LIST_MOTION, rest: R, feet: LIST_FEET, glint: sightGlint };
