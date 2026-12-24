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
const OLD: Record<Troll, Record<string, BrClip>> = { brute: BR_CLIPS, guard: GD_CLIPS, chief: CH_CLIPS };
/** Where his club has struck the floor, by list: when. */
const SLAMS: Record<Troll, Record<string, number>> = { brute: { attack: 71 / 30 }, guard: { attack: 25 / 30 }, chief: { attack: 31 / 30, swing: 31 / 30 } };
/** When his club tears the air: from, till. */
const TEARS: Record<Troll, Record<string, readonly (readonly [number, number])[]>> = {
  brute: { attack: [[0.5, 0.76], [1.06, 1.33], [2.2, 2.42]] }, guard: { attack: [[0.76, 0.9]], swing: [[0.52, 0.76]] }, chief: { attack: [[0.92, 1.1]], swing: [[0.92, 1.1]] },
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
  { t: 0.62, e: 'in', p: { fall: -90, footL: [4, 13, 4], footR: [5, -13, 5], eyes: 0.2 } },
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
        const n = 7, from = Math.max(w[0], t - 0.085), back = c.carry ? c.carry : (): number => 0;
        fr.smear = Array.from({ length: n + 1 }, (_, i) => { const s = from + ((t - from) * i) / n, by = back(s) - back(t); return blade(poseAt(c, s)).map((p) => [p[0] + by, p[1], Math.max(0.6, p[2])] as V3) as unknown as readonly [V3, V3]; });
      }
      if (slam !== undefined && t >= slam - 0.001 && t < slam + 0.24) { const at = poseAt(c, slam), b = blade(at), by = c.carry ? c.carry(slam) - c.carry(t) : 0; fr.burst = { at: [(b[0][0] + b[1][0]) / 2 + by, (b[0][1] + b[1][1]) / 2, 0], k: (t - slam) / 0.24 }; }
      return fr;
    };
    const quick: [number, number][] = [...(tears ?? []).map(([a, b]) => [Math.floor(a * fps), Math.ceil(b * fps)] as [number, number]), ...(slam !== undefined ? [[Math.floor(slam * fps) - 1, Math.ceil((slam + 0.2) * fps)] as [number, number]] : [])];
    o[name] = { frames, fps, loop: c.loop, step: slow || name === 'charge' ? 1 : name === 'die' ? 1 : 3, sharp: quick, pose };
  }
  const flags: Partial<BrPose> = who === 'guard' ? { guard: true } : who === 'chief' ? { chief: true } : {};
  const own = (keys: readonly Key[], frames: number, fps: number, loop: boolean, step: number, shut = false): TrollClip => {
    const c: BrClip = { long: loop ? frames / fps : (frames - 1) / fps, frames, fps, loop, keys: keys as Key[] };
    return { frames, fps, loop, step, pose: (f) => ({ q: { ...poseAt(c, f / fps), ...flags }, shut: shut || undefined }) };
  };
  o.doze = own(sleeps, 8, 5, true, 1, true);
  o.wake = own(wakes, 13, 30, false, 2);
  o.fly = own(flies, 22, 20, false, 1);
  o.held = own(helds, 10, 30, false, 2);
  made.set(who, o);
  return o;
}
