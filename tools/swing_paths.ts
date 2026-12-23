// THE BLADE'S PATH AS NUMBERS: for every clip that strikes, where the root and the tip of what strikes are, eight times a picture, straight from the skeleton the
// pictures are painted from. godot/scripts/swing_path.gd reads them, and the swipe is laid along them: the sheet the blade itself sweeps.
//   npx tsx tools/swing_paths.ts [--speeds]        writes godot/assets/swings/<group>.json
// ONE FORM FOR EVERYTHING THAT SWINGS (a sword, an axe's or a hammer's head, a fist, a foot, a claw, a staff's tip), in the figure's OWN room, not in the picture:
//   {tile, cam: [[..3],[..3],[..3]], spin: [8], clips: {<list>: {n, sub, at: [from, to], hit, loop?, p: [rx,ry,rz, tx,ty,tz, bx,by,bz, ...]}}}
//   x forward, y to his left, z up, in picture dots (one dot of his sheets is one unit of Godot's); `cam` how the painter's camera sees them (across, down, near);
//   `spin` how far each side turns him to his left, in the order of baked_hero.gd SIDES: so one list does for all eight. `tile`: dots of floor to a tile.
//   `at`: the pictures in which it strikes (the sheet begins and ends there; never in the wind-up); `p`: from picture at[0] - 1 on, `sub` to a picture: the root of
//   the edge, its tip, and the middle of his chest (what lies nearer the eye than that is before him). `thrust`: from this picture on the blade goes
//   along its own length (a lunge), and what it leaves is no sheet but the wake of its point. list: the bake's own number (art/heroes3.ts bakeLists).
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { EIGHT_ORDER } from '../src/art/sides';
import { GREAT_BLADE, UNITS_PER_TILE } from '../src/art/moves3';
import { viewOf } from '../src/art/skin';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { WU_SPIN } from '../src/art/warrior_up';
import { wuPosed } from '../src/art/warrior_up_art';
import type { Move3 } from '../src/art/moves3';
import { WU_SLAM3, WU_SLASH3, WU_STRIKE3, WU_THRUST3, WU_WHIRL3 } from '../src/art/warrior_up_moves';
import { WM_CUT1, WM_CUT2, WM_CUT3, WM_LUNGE, WM_WHIRL1, WM_WHIRLWIND } from '../src/art/warrior_moves_anew';
import { MU_MOVES } from '../src/art/mage_up_moves';
import { muPosed } from '../src/art/mage_up_art';
import { MU_SPEAR3 } from '../src/art/swap_moves_art';
import { STAFF_DOWN, STAFF_UP } from '../src/art/moves3';
import { VET_LISTS } from '../src/art/veteran_art';
import { motionById, spinAt, vetAt } from '../src/dev/veteran_moves';
import { drawTinkerAt } from '../src/dev/tinkerer_moves';
import { tinkerHold } from '../src/dev/tinkerer_hold';
import { TINK_WRENCH } from '../src/dev/sculpt_tinkerer';
import { REARS, SLASH_WAYS, shadowMoves } from '../src/dev/shadow_moves';
import { slashTips } from '../src/dev/shadow_fx';
import { RK } from '../src/dev/demon_moves';
import { paintWithoutCanvas } from '../tests/helpers';
import { AXE, AXE_CHOP, AXE_CLEAVE, AXE_CLEAVE2, axePosed } from '../src/art/warrior_up_axe_moves';
import type { AxeMove } from '../src/art/warrior_up_axe_moves';
import { HAMMER_QUAKE, HAMMER_SMASH, HAMMER_SMASH2, MAUL } from '../src/art/warrior_up_hammer_moves';
import { onTake } from '../src/art/warrior_up_weapons';
import type { WeaponTake } from '../src/art/warrior_up_weapons';
declare const process: { argv: string[] };

const FR = 1 / 30, SUB = 8, speeds = process.argv.includes('--speeds');
type Ends = (t: number) => readonly [V3, V3, V3];
/** One clip: `t`: the moment of its picture `i` (a fraction too); `at` the pictures that strike. */
interface Clip { ends: Ends; t: (i: number) => number; n: number; at: [number, number]; hit: number; loop?: number; thrust?: number; more?: Record<string, unknown> }

const sword = (m: Move3): Ends => (t) => { const { q, s } = wuPosed(m, t); void q; return [add(s.handR, mul(s.point, 3.5)), add(s.handR, mul(s.point, 1.3 + GREAT_BLADE)), s.neck]; };
/** (an axe or a hammer: from the haft a hand's breadth under the head to the furthest of its edge) */
const head = (m: AxeMove, take: WeaponTake): Ends => {
  let far: [number, number] = [take.top, 0];
  for (const e of take.edges) for (const [x, y] of e) if (x + Math.abs(y) > far[0] + Math.abs(far[1])) far = [x, y];
  return (t) => { const p = axePosed(m, t); return [onTake(p.placed, [take.top * 0.45, 0, 0]), onTake(p.placed, [far[0], far[1], 0]), p.s.neck]; };
};
const straight = (i: number): number => i * FR;
const plain = (m: Move3, n: number, at: [number, number], hit: number, loop?: number): Clip => ({ ends: sword(m), t: straight, n, at, hit, ...(loop === undefined ? {} : { loop }) });
const heavy = (m: AxeMove, take: WeaponTake, n: number, at: [number, number], hit: number): Clip => ({ ends: head(m, take), t: straight, n, at, hit });
/** A leap shown by how far through it is (16 pictures from `a` to `b`), and its landing, played on from `b`. */
const leap = (ends: Ends, a: number, b: number, n: number, at: [number, number], land: number, end: number, thrust?: number): Record<number, Clip> => ({
  39: { ends, t: (i) => a + ((b - a) * i) / (n - 1), n, at, hit: at[1], thrust },
  45: { ends, t: (i) => b + i * FR, n: land, at: [0, end], hit: 0, ...(thrust === undefined ? {} : { thrust: 0 }) },
});

// THE OTHER HEROES. A list may have several paths (`[path, path, ...]`: a hand's claws). `kind`: what it looks like (0 a blade, 1 a fist or a foot: thick and blunt, 2 a
// claw: a thin rent, 3 a staff); `half`: laid along the tip's own way, so many dots to either side (else from root to tip); `m`: which of the three moves; `reach`: how
// far it strikes (dots); `force`: what a blow throws on past the limb (the Brawler's own, veteran_moves.ts Force).
paintWithoutCanvas();
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const staff = (m: Move3, foot = false): Ends => (t) => { const { s } = muPosed(m, t); return [s.handR, add(s.handR, mul(s.point, foot ? -STAFF_DOWN : STAFF_UP)), s.neck]; };
const held = { at: null as { c: V3; way: V3; len: number; k: number } | null };
const wrench = (m: Parameters<typeof drawTinkerAt>[1]): Ends => (t) => {
  // (where her painter lays it: asked by a skin that lays nothing)
  const was = TINK_WRENCH.skin;
  TINK_WRENCH.skin = { ...(was ?? {}), sculpt: (_: unknown, a: never) => { held.at = a; } } as never;
  try { drawTinkerAt('front', m, t, 0); } finally { TINK_WRENCH.skin = was; }
  const a = held.at!;
  // (to the bottom of its open mouth)
  return [a.c, add(a.c, mul(a.way, a.len * a.k - 5)), [a.c[0], a.c[1] + 6, a.c[2] + 8]];
};
const PARENT: Record<string, string> = { hand: 'elbow', elbow: 'shoulder', knee: 'hip', ankle: 'knee', heel: 'knee' };
const brawler = (): Record<number, Clip[]> => {
  const out: Record<number, Clip[]> = {};
  VET_LISTS.forEach((id, k) => {
    const m = motionById(id);
    if (!m.strikes.length) return;
    out[58 + k] = m.strikes.map((s) => {
      const J = s.joint as string, limb = J.slice(0, -1), side = J.slice(-1), round = !!s.force && (s.force.shape === 'crescent' || s.force.shape === 'round');
      const ends: Ends = (t) => {
        const f = t * 30, p = vetAt(m, f).s as unknown as Record<string, V3>, a = (spinAt(m, f) * Math.PI) / 180;
        const turn = (v: V3): V3 => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
        const from = p[PARENT[limb] + side], to = limb === 'heel' ? lerp(p[J], p[`ankle${side}`], 0.7) : p[J], out = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1;
        return [turn(lerp(from, to, 0.45)), turn(lerp(from, to, 1 + 3 / out)), turn(p.neck)];
      };
      const F = s.force as { shape: string; reach: number; deg: number; dir?: number; up?: number } | undefined, cone = s.cone;
      const force = F ? { shape: F.shape, reach: F.reach, deg: F.deg, dir: F.dir ?? 0, up: F.up ?? 0 } : cone ? { shape: 'cone', reach: cone.reach, deg: cone.deg, dir: 0, up: 0 } : undefined;
      return { ends, t: straight, n: m.long, at: [s.from + 1, s.at + 2] as [number, number], hit: s.at,
        more: { kind: 1, m: id === 'hammerfist' || id === 'flyknee' ? 2 : s.kind === 'kick' ? 1 : 0, half: F?.shape === 'round' ? 14 : round ? (s.kind === 'kick' ? 12.5 : 11) : s.kind === 'kick' ? 9.5 : 8, ...(force ? { force } : {}) } };
    });
  });
  return out;
};
const demon = (): Record<number, Clip[]> => {
  const all = shadowMoves(), W = SLASH_WAYS.length, L = all.slice(5 + REARS, 5 + REARS + W), R = all.slice(5 + REARS + W, 5 + REARS + 2 * W);
  const slash = (m: Parameters<typeof slashTips>[0]): Clip[] => [0, 1, 3].map((k) => {
    let last: V3 = [0, 0, 0];
    // (the hand's own way is not told: the root is a little back from the tip toward his chest)
    const ends: Ends = (t) => { const tip = slashTips(m, t)[k] ?? last; last = tip; return [lerp(tip, [0, 0, 40], 0.25), tip, [0, 0, 40]]; };
    return { ends, t: straight, n: 32, at: [RK.swung, RK.hit + 1] as [number, number], hit: RK.hit, more: { kind: 2, m: 0, half: [4.6, 3.4, 4.2][[0, 1, 3].indexOf(k)], reach: 3.5 * UNITS_PER_TILE } };
  });
  return { 14: slash(all[2]), 19: slash(all[3]), ...Object.fromEntries(L.map((m, k) => [15 + k, slash(m)])), ...Object.fromEntries(R.map((m, k) => [125 + k, slash(m)])) };
};
const DIVE = WU_THRUST3.arc!.until, DIVE2 = WM_LUNGE.arc!.until, CHOP = AXE_CHOP.arc!;
const GROUPS: Record<string, Record<number, Clip | Clip[]>> = {
  // (her Wave swung round; the Orb: the staff's foot driven into the floor; the Spear, if she has it, driven out)
  mage: {
    14: { ...plain(WU_STRIKE3, 15, [4, 7], 5), ends: staff(MU_MOVES.wave), more: { kind: 3, m: 0 } },
    20: { ...plain(WU_STRIKE3, 21, [8, 9], 8), ends: staff(MU_MOVES.orb, true), more: { kind: 3, m: 1, half: 6 } },
    132: { ...plain(WU_STRIKE3, 17, [5, 7], 6), ends: staff(MU_SPEAR3), more: { kind: 3, m: 0, half: 6 } },
  },
  // (she strikes nobody with her wrench: the one time she whips it round is to point her Golem on)
  tinkerer: { 20: { ...plain(WU_STRIKE3, 59, [6, 7], 6), ends: wrench(tinkerHold()), more: { kind: 3, m: 1 } } },
  brawler: brawler(),
  demon: demon(),
  // (today's: the Strike's two, the Whirl; the lunge's point)
  warrior: { 14: plain(WU_STRIKE3, 37, [9, 14], 10), 19: plain(WU_SLASH3, 28, [9, 14], 10), 20: plain(WU_SLAM3, 35, [9, 14], 10), 44: plain(WU_WHIRL3, 13, [1, 12], 6), ...leap(sword(WU_THRUST3), 0, DIVE, 16, [1, 15], 16, 0, 6) },
  // (his new moves: warrior_moves.gd)
  'warrior-moves': {
    14: plain(WM_CUT1, 43, [9, 14], 10), 19: plain(WM_CUT2, 43, [9, 14], 10), 20: plain(WM_CUT3, 30, [9, 13], 10), 44: plain(WM_WHIRL1, 22, [5, 13], 6), 41: plain(WM_WHIRLWIND, 36, [0, 35], 0, 24),
    ...leap(sword(WM_LUNGE), 0, DIVE2, 16, [1, 15], 16, 0, 4),
  },
  'warrior-axe': { 14: heavy(AXE_CLEAVE, AXE, 37, [9, 14], 10), 19: heavy(AXE_CLEAVE2, AXE, 28, [9, 14], 10), ...leap(head(AXE_CHOP, AXE), CHOP.from ?? 0, CHOP.until, 16, [12, 15], 23, 3) },
  'warrior-hammer': { 14: heavy(HAMMER_SMASH, MAUL, 39, [12, 14], 13), 19: heavy(HAMMER_SMASH2, MAUL, 39, [12, 14], 13), 20: heavy(HAMMER_QUAKE, MAUL, 50, [18, 20], 18) },
};

const cam = viewOf('front').rows.map((r) => r.map((v) => Number(v.toFixed(5))));
const spin = EIGHT_ORDER.map((s) => (WU_SPIN as Record<string, { spin: number }>)[s].spin);
mkdirSync('godot/assets/swings', { recursive: true });
for (const [name, clips] of Object.entries(GROUPS)) {
  const out: Record<string, unknown> = {};
  for (const [list, one] of Object.entries(clips)) for (const [no, c] of (Array.isArray(one) ? one : [one]).entries()) {
    const e = (i: number) => c.ends(Math.max(0, c.t(i)));
    if (speeds) {
      const row: string[] = [];
      for (let i = 1; i < Math.min(c.n, 30); i++) { const [, a] = e(i - 1), [r, b] = e(i), [bx, by] = b; row.push(`${i}:${Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))}/z${Math.round(b[2])}/${Math.round(Math.hypot(bx, by))}`); void r; }
      console.log(name, list, no, row.join(' '));
    }
    const p: number[] = [];
    // (a loop's own first picture comes after its last)
    for (let k = -SUB; k <= (c.at[1] - c.at[0]) * SUB; k++) {
      let i = c.at[0] + k / SUB;
      if (i < 0 && c.loop !== undefined) i = 0;
      if (i < 0) i = 0;
      for (const v of e(i)) p.push(...v.map((q) => Math.round(q * 10) / 10));
    }
    const made = { n: c.n, sub: SUB, at: c.at, hit: c.hit, ...(c.loop === undefined ? {} : { loop: c.loop }), ...(c.thrust === undefined ? {} : { thrust: c.thrust }), ...(c.more ?? {}), p };
    if (Array.isArray(one)) ((out[list] ??= []) as unknown[]).push(made);
    else out[list] = made;
  }
  const text = JSON.stringify({ tile: Number(UNITS_PER_TILE.toFixed(4)), cam, spin, clips: out });
  writeFileSync(`godot/assets/swings/${name}.json`, text);
  console.log(`godot/assets/swings/${name}.json`, text.length);
}
