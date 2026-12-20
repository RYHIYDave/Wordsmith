// THE FIVE MEASURES' POINTS, FROM THEIR SCULPTS (docs/art/ATTACK_STANDARD.md 4.4; the calibration of 19 Dec 2026).
//
//   node node_modules/tsx/dist/cli.mjs tools/force_points.ts [out]      (out: docs/art/calibration, the default)
//
// For each of the five live blows the attack standard measures against, this writes `<out>/<blow>/force.json` (the card's facts,
// section 4.3) and `<out>/<blow>/frames/fNNN.png` (every frame of the view, as painted, for tools/force_strip.py). Every point is
// the sculpt's own, put through the very projection that paints the figure, in game px (two picture px to one: the art's grain),
// with (0, 0) the floor point under the figure at the move's first frame, x to the right of the screen and y down it.
//
//   tap     the Warrior's Strike (art/warrior_up_moves.ts WU_STRIKE3), from the side facing due east ('side')
//   smash   his warhammer's Smash, the first blow (art/warrior_up_hammer_moves.ts HAMMER_SMASH), the same side
//   wave    the Mage's Wave (art/mage_up_moves.ts MU_MOVES.wave), the same side
//   carve   the Foreman's carver's blow (art/foreman_moves.ts CARVE), from 'front' (his moves are painted from four sides only)
//   rough   his roughing-out smash, the third sweep (art/foreman_moves.ts ROUGH), the same
//
// The beats are set here from the motion by the rules written beside them, never by hand. The weapon points: the Warrior's blade's
// point; the hammer's head, the middle of its iron block; the Mage's crystal where it burns (the frame's own `charge`); the mallet's
// head, its middle. The chest point: half way from the bottom of the ribs to the root of the neck (the Foreman: half way from his
// waist to his neck, on his spine). Nothing here changes a blow: it only reads them.

import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { Px } from '../src/engine/px';
import { paintWu, wuPosed } from '../src/art/warrior_up_art';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import { WU_REAR3, WU_STRIKE3 } from '../src/art/warrior_up_moves';
import { HAMMER_SMASH, HAMMER_STAND } from '../src/art/warrior_up_hammer_moves';
import { axePosed, paintAxe } from '../src/art/warrior_up_axe_moves';
import { onTake } from '../src/art/warrior_up_weapons';
import { paintMuMove, muPosed } from '../src/art/mage_up_art';
import { MU_MOVES } from '../src/art/mage_up_moves';
import { stage } from '../src/art/skin';
import { add, mul } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
import { GREAT_BLADE } from '../src/art/moves3';
import type { Move3 } from '../src/art/moves3';
import { FM_LISTS, fmPainted, fmPoseOf } from '../src/art/foreman_art';
import { FM_CANVAS, frameOf, malletHead, chiselButt, segsOf } from '../src/art/foreman_sculpt';
import { FM_CLIPS, fmCarry } from '../src/art/foreman_moves';
import { project } from '../src/art/skeleton';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const OUT = path.resolve(process.argv[2] ?? 'docs/art/calibration');
/** Two picture px to one game px: the grain every sculpted figure is painted at (engine/px.ts `density`). */
const GRAIN = 2;
/** One tile straight to the right of the screen, in game px (godot/scripts/iso.gd: a tile is a 32 x 16 game-px diamond; a tile
 * along the floor's (1, -1) / sqrt 2 is 2 * 16 / sqrt 2 across). Down and to the right ('front'): (16, 8) a tile. */
const EAST_PX = (2 * 16) / Math.SQRT2;
const FPS = 30;
type P2 = [number, number];
const r2 = (v: number): number => Math.round(v * 100) / 100;
const mid3 = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const d2 = (a: P2, b: P2): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

interface Taken {
  weapon: P2[];
  chest: P2[];
  /** Each frame's picture and where the floor point under the figure at frame 0 is on it (picture px). */
  pics: { px: Px; ox: number; oy: number }[];
  H: number;
  Hhow: string;
}

function save(dir: string, pics: Taken['pics']): void {
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.png')) fs.rmSync(path.join(dir, f));
  pics.forEach((p, i) => fs.writeFileSync(path.join(dir, `f${String(i).padStart(3, '0')}.png`), encodePng(p.px.w, p.px.h, Buffer.from(p.px.d.buffer))));
  fs.writeFileSync(path.join(dir, 'origin.json'), JSON.stringify(pics.map((p) => [p.ox, p.oy])));
}

// ---- the heroes (their eight sides: 'side' faces due east, the right of the screen) ----
const SIDE = 'side' as const;
const heroStage = () => turnedStage(stage('front', WU_SPIN[SIDE].ax), WU_SPIN[SIDE].spin);
const heroAt = (p: V3): P2 => {
  const [x, y] = heroStage().at(p);
  return [(x - WU_SPIN[SIDE].ax) / GRAIN, (y - 132) / GRAIN];
};
const heroChest = (s: Skeleton): P2 => heroAt(mid3(s.ribs, s.neck));
/** A hero's height (4.4): his first standing frame, from the floor under his feet (his soles stand on it) to the top of his skull
 * (the middle of his head raised by half its height, his own bones' `headR`). */
function heroH(s: Skeleton, headHalf: number): number {
  const top = heroAt([s.head[0], s.head[1], s.head[2] + headHalf]);
  const feet = Math.max(...[s.heelL, s.heelR, s.toeL, s.toeR].map((p) => heroAt([p[0], p[1], 0])[1]));
  return feet - top[1];
}

function warriorTap(): Taken {
  const m = WU_STRIKE3;
  const n = Math.ceil((m.motion.keys[m.motion.keys.length - 1].at) * FPS - 1e-6) + 1;
  const t: Taken = { weapon: [], chest: [], pics: [], H: 0, Hhow: '' };
  for (let i = 0; i < n; i++) {
    const { s } = wuPosed(m, i / FPS);
    t.weapon.push(heroAt(add(add(s.handR, mul(s.point, 1.3)), mul(s.point, GREAT_BLADE))));
    t.chest.push(heroChest(s));
    const f = paintWu(m, i / FPS, SIDE);
    t.pics.push({ px: f.px, ox: f.ax, oy: f.ay });
  }
  const s0 = wuPosed(WU_REAR3, 0).s;
  t.H = heroH(s0, m.build.headR[2]);
  t.Hhow = 'his standing list (WU_REAR3) frame 0, the floor under his soles to the top of his skull (his head bone and its headR)';
  return t;
}

function warriorSmash(): Taken {
  const m = HAMMER_SMASH;
  const end = m.keys[m.keys.length - 1].at;
  const n = Math.ceil(end * FPS - 1e-6) + 1;
  const t: Taken = { weapon: [], chest: [], pics: [], H: 0, Hhow: '' };
  for (let i = 0; i < n; i++) {
    const p = axePosed(m, i / FPS);
    // (the hammer's head: the middle of its iron block, in the maul's own space: warrior_up_weapons.ts HAMMER_A)
    t.weapon.push(heroAt(onTake(p.placed, [27.0, 0.8, 0])));
    t.chest.push(heroChest(p.s));
    const f = paintAxe(m, i / FPS, SIDE);
    t.pics.push({ px: f.px, ox: f.ax, oy: f.ay });
  }
  const s0 = axePosed(HAMMER_STAND, 0).s;
  t.H = heroH(s0, WU_STRIKE3.build.headR[2]);
  t.Hhow = 'his standing list with the warhammer (HAMMER_STAND) frame 0, the floor under his soles to the top of his skull';
  return t;
}

function mageWave(): Taken {
  const m: Move3 = MU_MOVES.wave;
  const n = Math.ceil((m.motion.keys[m.motion.keys.length - 1].at) * FPS - 1e-6) + 1;
  const t: Taken = { weapon: [], chest: [], pics: [], H: 0, Hhow: '' };
  for (let i = 0; i < n; i++) {
    const { s } = muPosed(m, i / FPS);
    const f = paintMuMove(m, i / FPS, SIDE);
    // (her crystal where it burns: the frame's own `charge`, laid by the painter through its stage)
    t.weapon.push([(f.charge!.x - f.ax) / GRAIN, (f.charge!.y - f.ay) / GRAIN]);
    t.chest.push(heroChest(s));
    t.pics.push({ px: f.px, ox: f.ax, oy: f.ay });
  }
  const s0 = muPosed(MU_MOVES.mstand, 0).s;
  t.H = heroH(s0, m.build.headR[2]);
  t.Hhow = 'her standing list (mstand) frame 0, the floor under her soles to the top of her skull (her hat left out)';
  return t;
}

// ---- the Foreman (his moves painted from four sides: 'front', down and to the right, his turn 0) ----
const FM_TURN = 0;
const fmPr = (v: V3): P2 => {
  const { P } = frameOf(45 + FM_TURN);
  const p = project(P(v[0], v[1], v[2]), 'front');
  return [p[0] / GRAIN, p[1] / GRAIN];
};
function foreman(move: 'carve' | 'rough'): Taken & { butt: P2[] } {
  const L = FM_LISTS.find((l) => l.name === move)!;
  const t: Taken & { butt: P2[] } = { weapon: [], chest: [], pics: [], H: 0, Hhow: '', butt: [] };
  for (let i = 0; i < L.frames; i++) {
    const q = fmPoseOf(L, i);
    const c = fmCarry(move, i / L.fps);
    // (his pose is told from his floor point now; the game has carried that point `c` of his lengths on along his facing)
    const on = (v: V3): V3 => [v[0] + c, v[1], v[2]];
    t.weapon.push(fmPr(on(malletHead(q))));
    t.chest.push(fmPr(on(segsOf(q).chest([0, 0, 84]))));
    t.butt.push(fmPr(on(chiselButt(q))));
    const f = fmPainted(L, i, FM_TURN);
    // (the floor point at frame 0: his own floor point now, less what he has been carried)
    const back = fmPr([c, 0, 0]);
    t.pics.push({ px: f.px, ox: f.ax - back[0] * GRAIN, oy: f.ay - back[1] * GRAIN });
  }
  // HIS HEIGHT: his standing list's first frame, as painted, from the lowest pixel of his feet to the top of his skull: read off the
  // picture (he wears no hat; his mallet and chisel hang at his sides, no lower than his feet). His first phase's (idle): his second's
  // (idle2) is the same body with embers rising off his head, which are no part of him
  const idle = FM_LISTS.find((l) => l.name === 'idle')!;
  const f0 = fmPainted(idle, 0, FM_TURN);
  let top = Infinity;
  let bot = -Infinity;
  for (let y = 0; y < f0.px.h; y++) for (let x = 0; x < f0.px.w; x++) if (f0.px.d[(y * f0.px.w + x) * 4 + 3] > 0) {
    top = Math.min(top, y);
    bot = Math.max(bot, y);
  }
  t.H = (bot - top + 1) / GRAIN;
  t.Hhow = `his standing list (${idle.name}, his first phase: the second's has embers over his head) frame 0 as painted, its lowest pixel to its highest (the top of his skull: he wears no hat)`;
  fs.mkdirSync(path.join(OUT, move), { recursive: true });
  fs.writeFileSync(path.join(OUT, move, 'stand.png'), encodePng(f0.px.w, f0.px.h, Buffer.from(f0.px.d.buffer)));
  return t;
}

// ---- the beats, from the motion ----
/**
 * TOP, read from the motion: the wind-up's far end, the frame the strike sets off from. Walking back from CONTACT, the strike is the
 * run of steps each at least a quarter of the weapon's fastest step in the attack (from `from` on); TOP is the frame before that run.
 * (The standard's own words, "the weapon as far from the target as it gets", are read too: `furthestOf`, given in the report.)
 */
function topOf(W: P2[], from: number, hit: number): number {
  let fast = 0;
  for (let i = from; i < W.length - 1; i++) fast = Math.max(fast, d2(W[i], W[i + 1]));
  let i = hit - 1;
  while (i > from && d2(W[i - 1], W[i]) >= fast / 4) i--;
  return i;
}
/** The frame between `from` and the hit at which the weapon is furthest from the target (ATTACK_STANDARD.md 3, read literally). */
export function furthestOf(W: P2[], target: P2, from: number, hit: number): number {
  let best = from;
  for (let i = from; i < hit; i++) if (d2(W[i], target) > d2(W[best], target) + 1e-9) best = i;
  return best;
}

/** The point the blow lands on: on the struck one standing at `foot` (its floor point), the point of its upright middle line, from
 * its floor to the top of its head (`tall`), nearest the weapon at the game's hit frame. */
function onStruck(foot: P2, tall: number, w: P2): P2 {
  const y = Math.max(foot[1] - tall, Math.min(foot[1], w[1]));
  return [foot[0], y];
}

interface Card {
  slug: string;
  json: Record<string, unknown>;
  t: Taken;
}

function card(slug: string, t: Taken, o: Record<string, unknown>, beats: Record<string, number>, target: P2): Card {
  const json = {
    move: o.move,
    class: o.class,
    made: 'mend',
    replaces: {},
    view: o.view,
    points: 'from the sculpt: tools/force_points.ts',
    H: r2(t.H),
    struckH: o.struckH,
    ...(o.gameHitFrame !== undefined ? { gameHitFrame: o.gameHitFrame } : {}),
    beats,
    endsOn: o.endsOn,
    weapon: t.weapon.map((p) => [r2(p[0]), r2(p[1])]),
    chest: t.chest.map((p) => [r2(p[0]), r2(p[1])]),
    target: [r2(target[0]), r2(target[1])],
    notes: { ...(o.notes as object), furthest: `the frame before CONTACT at which the weapon is furthest from the target (the standard's words for TOP, read literally): ${furthestOf(t.weapon, target, (beats.start as number), (beats.contact as number))}` },
  };
  return { slug, json, t };
}

function write(c: Card): void {
  const dir = path.join(OUT, c.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'force.json'), JSON.stringify(c.json, null, 1) + '\n');
  save(path.join(dir, 'frames'), c.t.pics);
  console.log(`${c.slug}: ${c.t.weapon.length} frames, H ${r2(c.t.H)}, beats ${JSON.stringify(c.json.beats)}`);
}

/** The frame after CONTACT at which a swing carried through has spent itself: the last frame before it comes to rest (two steps in a
 * row each smaller than the card's own stillness, 1 game px or 2% of his height) or turns back on its way (a step against the one
 * before it). */
function followEndOf(W: P2[], contact: number, H: number): number {
  const still = Math.max(1, 0.02 * H);
  const step = (i: number): P2 => [W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]];
  for (let i = contact + 1; i < W.length; i++) {
    const v = step(i);
    if (Math.hypot(v[0], v[1]) < still && (i + 1 >= W.length || Math.hypot(...step(i + 1)) < still)) return i - 1;
    if (i > contact + 1) {
      const u = step(i - 1);
      if (Math.hypot(u[0], u[1]) >= still && Math.hypot(v[0], v[1]) >= still && u[0] * v[0] + u[1] * v[1] < 0) return i - 1;
    }
  }
  return W.length - 1;
}
/** The last frame a weapon that stays where it landed is still there (within the card's own `NEAR`: 1.5 game px or 2% of his height). */
function buriedEndOf(W: P2[], contact: number, H: number): number {
  const near = Math.max(1.5, 0.02 * H);
  let i = contact;
  while (i + 1 < W.length && d2(W[i + 1], W[contact]) < near) i++;
  return i;
}

const which = (process.argv[3] ?? 'tap,smash,wave,carve,rough').split(',');
const all: Card[] = [];

if (which.includes('tap')) {
  const t = warriorTap();
  // (the skeleton he strikes, 35 tall, stood dead ahead at the Strike's reach: the film's 1.4 tiles, godot/scripts/film_measure.gd)
  const hit = 10;
  const foot: P2 = [1.4 * EAST_PX, 0];
  const target = onStruck(foot, 35, t.weapon[hit]);
  const top = topOf(t.weapon, 0, hit);
  const followEnd = followEndOf(t.weapon, hit, t.H);
  all.push(card('tap', t, {
    move: "the Warrior's tap swing (Strike, the rising cut: art/warrior_up_moves.ts WU_STRIKE3), the live one, measured for the calibration",
    class: 'QUICK', view: 'facing the right of the screen, due east (his side `side`)', struckH: 35, gameHitFrame: hit, endsOn: 'through',
    notes: {
      gameHitFrame: 'godot/assets/words/words.json:874, strike windup 0.333 s (x 30 = frame 10), used by godot/scripts/heroes/kit.gd:273; its picture, clips.json warrior list 14 hit 0.3333',
      target: 'a skeleton 35 game px tall standing 1.4 tiles dead ahead (the film\'s place: godot/scripts/film_measure.gd), the point of its upright middle nearest the blade\'s point at the hit frame',
      H: t.Hhow,
      beats: 'start 0 (the move\'s first frame); top: the frame the strike sets off from (walking back from the hit, the run of steps each a quarter of the fastest or more); contact: the game\'s hit frame; followEnd: the last frame before the blade comes to rest (two steps under 1 game px) or turns back; end: the move\'s last frame',
    },
  }, { start: 0, top, contact: hit, followEnd, end: t.weapon.length - 1 }, target));
}
if (which.includes('smash')) {
  const t = warriorSmash();
  const hit = 13;
  const foot: P2 = [1.4 * EAST_PX, 0];
  const target = onStruck(foot, 35, t.weapon[hit]);
  const top = topOf(t.weapon, 0, hit);
  const buried = buriedEndOf(t.weapon, hit, t.H);
  const through = followEndOf(t.weapon, hit, t.H);
  // (it comes down onto the floor: buried if it stays there at least a frame, else carried through)
  const endsOn = buried > hit ? 'buried' : 'through';
  all.push(card('smash', t, {
    move: "the Warrior's warhammer Smash, the first blow (art/warrior_up_hammer_moves.ts HAMMER_SMASH), the live one, measured for the calibration",
    class: 'HEAVY', view: 'facing the right of the screen, due east (his side `side`)', struckH: 35, gameHitFrame: hit, endsOn,
    notes: {
      gameHitFrame: 'godot/assets/words/words.json:1306, smash windup 0.433 s (x 30 = frame 13), used by godot/scripts/heroes/kit.gd:273; its picture, clips.json warrior:hammer list 14 hit 0.4333 (HAMMER_SMASH_HIT, 13 frames)',
      target: 'a skeleton 35 game px tall standing 1.4 tiles dead ahead (the film\'s place), the point of its upright middle nearest the hammer\'s head at the hit frame',
      H: t.Hhow,
      beats: `start 0; top: the frame the strike sets off from (as the tap\'s); contact: the game's hit frame; followEnd: ${endsOn === 'buried' ? 'the last frame the head is still where it landed (the card\'s own nearness)' : 'the last frame before the head comes to rest or turns back'}; end: the move's last frame`,
    },
  }, { start: 0, top, contact: hit, followEnd: endsOn === 'buried' ? buried : through, end: t.weapon.length - 1 }, target));
}
if (which.includes('wave')) {
  const t = mageWave();
  // (the Wave is let go at its wind-up's end, 0.16 s: frame 5 (words.json:978); its crystal never reaches the struck one, 3 tiles
  // off: a CAST is not judged on reach or on the hit's frame. The target, for the wind-up's way: the skeleton's middle there)
  const go = 5;
  const foot: P2 = [3 * EAST_PX, 0];
  const target: P2 = [foot[0], -35 / 2];
  const top = topOf(t.weapon, 0, go);
  // CONTACT for a spell: the frame it is let go (the crystal at the end of its throw)
  const followEnd = followEndOf(t.weapon, go, t.H);
  all.push(card('wave', t, {
    move: "the Mage's Wave, her tap cast (art/mage_up_moves.ts MU_MOVES.wave), the live one, measured for the calibration",
    class: 'CAST', view: 'facing the right of the screen, due east (her side `side`)', struckH: 35, gameHitFrame: go, endsOn: 'through',
    notes: {
      gameHitFrame: 'not judged for a CAST; given as the frame the Wave is let go: godot/assets/words/words.json:978, wave windup 0.16 s (x 30 = frame 4.8, the picture at frame 5), godot/scripts/heroes/kit.gd:273',
      target: 'a skeleton 35 game px tall 3 tiles dead ahead (the film\'s place), the middle of its height: the crystal never reaches it, the wave does',
      H: t.Hhow,
      beats: 'start 0; top: the frame the throw sets off from (as the tap\'s); contact: the let-go frame; followEnd: the last frame before the crystal comes to rest or turns back; end: the move\'s last frame',
    },
  }, { start: 0, top, contact: go, followEnd, end: t.weapon.length - 1 }, target));
}
for (const move of ['carve', 'rough'] as const) {
  if (!which.includes(move)) continue;
  const t = foreman(move);
  const clip = FM_CLIPS[move];
  const hit = Math.round((move === 'carve' ? 0.8 : 2.1) * clip.fps);
  let target: P2;
  let start = 0;
  if (move === 'carve') target = t.butt[hit];
  else {
    // (the hero he strikes, 38 tall, 2 tiles dead ahead: down and to the right, (16, 8) game px a tile; the point of his upright
    // middle nearest the mallet's head at the hit)
    const foot: P2 = [2 * 16, 2 * 8];
    target = onStruck(foot, 38, t.weapon[hit]);
    // THE THIRD SWEEP begins where the game has it begin: godot/scripts/act1/foreman.gd:129 SWEEPS, the third from 1.42 s
    start = Math.round(1.42 * clip.fps);
  }
  const top = topOf(t.weapon, start, hit);
  const buried = buriedEndOf(t.weapon, hit, t.H);
  const endsOn = buried > hit ? 'buried' : 'through';
  const followEnd = endsOn === 'buried' ? buried : followEndOf(t.weapon, hit, t.H);
  all.push(card(move, t, {
    move: move === 'carve'
      ? "the Foreman's carver's blow, mallet on the chisel (art/foreman_moves.ts CARVE), the live one, measured for the calibration"
      : "the Foreman's roughing-out smash, the third sweep (art/foreman_moves.ts ROUGH, from 1.42 s), the live one, measured for the calibration",
    class: move === 'carve' ? 'MONSTER' : 'BOSS',
    view: 'facing you, turned right (his side `front`: his moves are painted from four sides only, art/foreman_art.ts FM_SIDES)',
    struckH: move === 'carve' ? 38 : 38, gameHitFrame: hit, endsOn,
    notes: {
      gameHitFrame: move === 'carve' ? 'godot/scripts/act1/foreman.gd:86, foreman:carve hit 0.8 s (x 30 = frame 24)' : 'godot/scripts/act1/foreman.gd:82, foreman:rough hit 2.1 s (x 30 = frame 63)',
      target: move === 'carve' ? 'the butt of his chisel at the hit frame (art/foreman_sculpt.ts chiselButt), where the mallet lands' : 'a hero 38 game px tall standing 2 tiles dead ahead (the film\'s place: godot/scripts/film_measure.gd), the point of his upright middle nearest the mallet\'s head at the hit frame',
      H: t.Hhow,
      carry: 'the game carries him on as the move goes (art/foreman_moves.ts fmCarry, his own lengths along his facing): every point here is where it is on the floor, from where he stood at frame 0',
      beats: `start ${start}${move === 'rough' ? ' (the third sweep\'s beginning, foreman.gd:129)' : ''}; top: the frame the strike sets off from (as the tap\'s); contact: the game's hit frame; followEnd: ${endsOn === 'buried' ? 'the last frame the head is still where it landed' : 'the last frame before the head comes to rest or turns back'}; end: the move's last frame`,
    },
  }, { start, top, contact: hit, followEnd, end: t.weapon.length - 1 }, target));
}
for (const c of all) write(c);
