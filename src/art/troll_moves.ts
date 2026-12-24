// THE PRISON'S TROLLS PAINTED ANEW, HOW THEY MOVE: the lists the game plays of them, as long as they have always been, each blow on its own moment
// (art/brute2_moves.ts: the owner's picks, measured; godot/scripts/monster_moves.gd, act1/brute2.gd), at the rulebook's paces: standing 10 pictures a
// second, walking 16, blows 30. New beside them: `doze` (not yet woken: sat on the floor, his head on his breast), `wake`, `fly` (struck down and thrown,
// on his back), `held` (by a great blow: bent under it).
import { BR_CLIPS, CH_CLIPS, GD_CLIPS, poseAt } from './brute2_moves';
import type { BrClip, Key } from './brute2_moves';
import { BR_STAND, CLUB, clubOf } from './brute2_sculpt';
import type { BrPose } from './brute2_sculpt';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import type { Troll, TrollFrame } from './troll_folk';

export interface TrollClip { frames: number; fps: number; loop?: boolean; /** Pictures shown for this many frames where nothing is quick. */ step: number; sharp?: readonly (readonly [number, number])[]; pose: (f: number) => TrollFrame }
/** THE BRUTE'S RAMPAGE, THROWN HARDER (the force card, tools/troll_force.ts): the same three blows on the same moments over the same ground; his whole trunk goes back and
 *  comes forward with each swing; the club stays cocked behind him through his leap, and comes over in the last two pictures of it. */
const T2 = 35 / 30, C1 = 0.45 * 39.191835884530846, up = (q: BrPose['hip'], by: V3): V3 => add(q, by);
const RAMPAGE: BrClip = { ...BR_CLIPS.attack, keys: BR_CLIPS.attack.keys.map((k): Key => {
  const is = (t: number): boolean => Math.abs(k.t - t) < 1e-6, h = k.p.hip as V3;
  if (is(0.16)) return { ...k, p: { ...k.p, handR: [9, -23, 60], club: norm([-0.35, -0.35, 0.87]), hip: [1, 0, 1] } };
  if (is(0.42) || is(0.53)) return { ...k, p: { ...k.p, hip: up(h, [-6, 1, -2]), lean: 2 } };
  if (is(0.6)) return { ...k, p: { ...k.p, hip: up(h, [5, 0, -2]), lean: 30 } };
  if (is(0.72)) return { ...k, p: { ...k.p, hip: up(h, [4, 0, -1]), lean: 32 } };
  if (is(1.0) || is(1.1)) return { ...k, p: { ...k.p, hip: up(h, [-5, -1, -1]), lean: 2, handR: [20, 11, 48], club: norm([-0.1, 0.8, 0.6]) } };
  if (is(T2)) return { ...k, p: { ...k.p, hip: up(h, [5, 0, -2]), lean: 30 } };
  if (is(1.27)) return { ...k, t: 1.38, e: 'lin', p: { ...k.p, hip: [C1 + 5, -1, -6], lean: 28 } };
  if (is(1.32)) return { ...k, t: 1.56 };
  if (is(1.41)) return { ...k, t: 1.64 };
  if (is(1.52)) return { ...k, t: 1.72 };
  if (is(1.66)) return { ...k, t: 1.78 };
  if (is(2.15)) return { ...k, p: { ...k.p, handR: [-3, -1, 75], club: norm([-0.55, 0.03, 0.83]) } };
  if (is(2.29)) return { ...k, t: 69 / 30, p: { ...k.p, lean: -4, headUp: 30, handR: [-5, -1, 74], club: norm([-0.62, 0, 0.78]) } };
  return k;
}) };
/** THE BANNERMAN'S SLAM: the red troll's, which has its card, at the Bannerman's own moments (his blow on frame 31 of 43). */
const slow = (t: number): number => (t <= 0.767 ? (t * 29) / 23 : t <= 25 / 30 ? t + 0.2 : 31 / 30 + ((t - 25 / 30) * 11) / 9);
const { guard: _g, ...GS } = GD_CLIPS.attack;
const BANNER: BrClip = { ...GS, chief: true, long: 42 / 30, frames: 43, holds: [[0.48, 0.96]], slam: 31 / 30, keys: GS.keys.map((k) => ({ ...k, t: slow(k.t) })) };
const OLD: Record<Troll, Record<string, BrClip>> = { brute: { ...BR_CLIPS, attack: RAMPAGE }, guard: GD_CLIPS, chief: { ...CH_CLIPS, attack: BANNER, swing: BANNER } };
/** Where his club has struck the floor, by list: when. */
const SLAMS: Record<Troll, Record<string, number>> = { brute: { attack: 71 / 30 }, guard: { attack: 25 / 30 }, chief: { attack: 31 / 30, swing: 31 / 30 } };
/** When his club tears the air: from, till. */
const TEARS: Record<Troll, Record<string, readonly (readonly [number, number])[]>> = {
  brute: { attack: [[0.5, 0.76], [1.09, 1.36], [2.29, 2.42]] }, guard: { attack: [[0.76, 0.9]], swing: [[0.52, 0.76]] }, chief: { attack: [[0.96, 1.1]], swing: [[0.96, 1.1]] },
};
const sat: Partial<BrPose> = { hip: [-9, 0, -13.5], lean: 30, hipLean: -8, headUp: -12, headTurn: -7, jaw: 0.1, footL: [13, 14, 4], footR: [11, -13.5, 4], kneeL: [0.6, 0.5, 1], kneeR: [0.6, -0.5, 1], handL: [14, 17, 5], handR: BR_STAND.handR, fist: 0.5, twist: 0, roll: 3, breath: 0 };
const sleeps: readonly Key[] = [{ t: 0, p: { ...sat } }, { t: 0.8, p: { breath: 1, lean: 27.5, headUp: -8, hip: [-9, 0, -13] } }, { t: 1.6, p: { ...sat } }];
const wakes: readonly Key[] = [
  { t: 0, p: { ...sat } }, { t: 3 / 30, p: { headUp: 26, headTurn: 0, jaw: 0.9, lean: 24, roll: 0 } },
  { t: 7 / 30, p: { hip: [2, 0, -9], lean: 40, hipLean: 10, headUp: 34, handL: [18, 17, 2], footR: [2, -12, 4], footL: [9, 13, 4], kneeL: [1, 0.45, 0], kneeR: [1, -0.45, 0] } },
  { t: 13 / 30, p: { ...BR_STAND, hipLean: BR_STAND.lean * 0.3 } },
];
const flies: readonly Key[] = [
  { t: 0, p: { lean: 26, headUp: -10, jaw: 1, handL: [22, 20, 32], fist: 0 } },
  { t: 0.12, e: 'out', p: { fall: -34, fallAt: -8, hip: [-3, 0, 5], lean: -8, headUp: 26, dropped: { end: [16, -20, 40], dir: norm([-0.7, -0.5, 0.5]) }, handL: [20, 26, 34], handR: [18, -26, 30], footL: [14, 13, 9], footR: [12, -13, 13] } },
  { t: 0.3, e: 'lin', p: { fall: -82, hip: [-3, 0, 2], lean: -4, headUp: 10, dropped: { end: [4, -30, 14], dir: norm([-0.3, -0.7, -0.4]) }, handL: [14, 30, 34], handR: [12, -30, 34] } },
  { t: 0.4, e: 'in', p: { fall: -90, hip: [0, 0, 0], lean: 4, jaw: 0.6, dropped: { end: [-4, -30, 2.6], dir: norm([-0.55, -0.83, 0.0]) }, handL: [4, 32, 34], handR: [2, -32, 32] } },
  { t: 0.5, e: 'out', p: { fall: -80, footL: [12, 13, 10], footR: [12, -13, 12] } },
  { t: 0.62, e: 'in', p: { fall: -90, footL: [4, 13, 4], footR: [5, -13, 5], eyes: 0.2 } }, { t: 0.7, p: { eyes: 0, jaw: 0.4 } },
  { t: 21 / 20, p: { fall: -90, eyes: 0, jaw: 0.4, rimless: true } },
];
const helds: readonly Key[] = [
  { t: 0, p: {} }, { t: 2 / 30, e: 'out', p: { hip: [-6, 0, -7], lean: -8, twist: 16, headUp: -4, headTurn: 14, jaw: 1, handL: [16, 24, 34], fist: 0.1, footL: [2, 14, 4] } },
  { t: 5 / 30, p: { hip: [-5, 0, -9], lean: 40, twist: 8, headUp: 2, headTurn: 6, jaw: 0.6, handL: [17, 10, 16], fist: 0.8 } }, { t: 9 / 30, p: { ...BR_STAND } },
];
/** The head of his club at a pose: its near end and its tip. */
const blade = (q: BrPose): readonly [V3, V3] => { const c = clubOf(q); return [add(c.end, mul(c.dir, 25)), add(c.end, mul(c.dir, CLUB + 4))]; };
const made = new Map<Troll, Record<string, TrollClip>>();
export function trollLists(who: Troll): Record<string, TrollClip> {
  const had = made.get(who);
  if (had) return had;
  const o: Record<string, TrollClip> = {};
  for (const [name, c] of Object.entries(OLD[who])) {
    // (as long as it was, to the thousandth: its pace is its pictures over its time)
    const long = c.frames / c.fps, slow = name === 'idle' ? 10 : name === 'walk' ? 16 : 0, frames = slow ? Math.round(long * slow) : c.frames, fps = frames / long;
    const time = (f: number): number => (c.loop ? (f / fps) % c.long : Math.min(c.long, f / fps)), slam = SLAMS[who][name], tears = TEARS[who][name];
    const pose = (f: number): TrollFrame => {
      const t = time(f), q = poseAt(c, t), fr: TrollFrame = { q };
      const w = tears?.find(([a, b]) => t > a && t < b + 0.001);
      if (w) {
        const n = 9, from = Math.max(w[0], t - 0.1), back = c.carry ? c.carry : (): number => 0;
        fr.gone = Math.max(0, (t - w[0]) / (w[1] - w[0]) - 0.45) / 0.55;
        fr.smear = Array.from({ length: n + 1 }, (_, i) => { const s = from + ((t - from) * i) / n, by = back(s) - back(t); return blade(poseAt(c, s)).map((p) => [p[0] + by, p[1], Math.max(0.6, p[2])] as V3) as unknown as readonly [V3, V3]; });
      }
      if (slam !== undefined && t >= slam - 0.001 && t < slam + 0.24) { const at = poseAt(c, slam), b = blade(at), by = c.carry ? c.carry(slam) - c.carry(t) : 0; fr.burst = { at: [(b[0][0] + b[1][0]) / 2 + by, (b[0][1] + b[1][1]) / 2, 0], k: (t - slam) / 0.24 }; }
      return fr;
    };
    const quick: [number, number][] = [...(tears ?? []).map(([a, b]) => [Math.floor(a * fps), Math.ceil(b * fps)] as [number, number]), ...(slam !== undefined ? [[Math.floor(slam * fps) - 1, Math.ceil((slam + 0.2) * fps)] as [number, number]] : [])];
    o[name] = { frames, fps, loop: c.loop, step: name === 'idle' ? 2 : slow || name === 'charge' ? 1 : name === 'die' ? 2 : 4, sharp: name === 'die' ? [[6, 17]] : quick, pose };
  }
  const flags: Partial<BrPose> = who === 'guard' ? { guard: true } : who === 'chief' ? { chief: true } : {};
  const own = (keys: readonly Key[], frames: number, fps: number, loop: boolean, step: number, shut = false): TrollClip => {
    const c: BrClip = { long: loop ? frames / fps : (frames - 1) / fps, frames, fps, loop, keys: keys as Key[] };
    return { frames, fps, loop, step, pose: (f) => ({ q: { ...poseAt(c, f / fps), ...flags }, shut: shut || undefined }) };
  };
  o.doze = own(sleeps, 8, 5, true, 1, true);
  o.wake = own(wakes, 13, 30, false, 2);
  o.fly = { ...own(flies, 22, 20, false, 2), sharp: [[1, 9]] };
  o.held = own(helds, 10, 30, false, 2);
  made.set(who, o);
  return o;
}
/** How far the rules have carried him by frame `f` of a list, his own lengths. */
export const trollCarry = (who: Troll, list: string, f: number): number => { const c = OLD[who][list]; return c.carry ? c.carry(Math.min(c.long, f / c.fps)) : 0; };
