// THE CALIBRATION'S SECOND ROUND (19 Dec 2026): the troll brute's slam, the Brawler's three punches, the Gladiator's first move.
// The same method as tools/force_points.ts (its beats rules, its notes, game px with (0, 0) the floor point at frame 0, y down).
//
//   node node_modules/tsx/dist/cli.mjs tools/force_points2.ts [out] --glad <checkout>
//
// `--glad`: a checkout of design/heroes6-gladiator-arms at 03507f3dc (his sculpt and moves live there only); left out, he is not made.
// Writes `<out>/<name>/force.json` and `<out>/<name>/frames/` for tools/force_strip.py. The card is not run here.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { encodePng } from './png.mjs';
import { Px } from '../src/engine/px';
import { brPainted } from '../src/art/brute2_art';
import { BR_CLIPS, poseAt } from '../src/art/brute2_moves';
import { clubHead, segsOf as brSegs, sculptBrute } from '../src/art/brute2_sculpt';
import { paintVeteran } from '../src/dev/sculpt_veteran';
import { VET_STAND, VET_TILE, carryAt, motionById, spinAt, vetAt } from '../src/dev/veteran_moves';
import { MORE_TURN } from '../src/art/sides_more';
import { add, mul, norm, sub } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
import { VET_BUILD, VET_FIST } from '../src/dev/sculpt_veteran';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const args = process.argv.slice(2);
const gi = args.indexOf('--glad');
const GLAD = gi >= 0 ? path.resolve(args[gi + 1]) : null;
const OUT = path.resolve(args.find((a, i) => !a.startsWith('--') && (gi < 0 || i !== gi + 1)) ?? 'docs/art/calibration');
const GRAIN = 2;
const EAST_PX = (2 * 16) / Math.SQRT2;
type P2 = [number, number];
const r2 = (v: number): number => Math.round(v * 100) / 100;
const d2 = (a: P2, b: P2): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mid3 = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

interface Taken {
  weapon: P2[];
  chest: P2[];
  pics: { px: Px; ox: number; oy: number }[];
  H: number;
  Hhow: string;
}

// ---- the beats (tools/force_points.ts's own rules) ----
function topOf(W: P2[], from: number, hit: number): number {
  let fast = 0;
  for (let i = from; i < W.length - 1; i++) fast = Math.max(fast, d2(W[i], W[i + 1]));
  let i = hit - 1;
  while (i > from && d2(W[i - 1], W[i]) >= fast / 4) i--;
  return i;
}
function furthestOf(W: P2[], target: P2, from: number, hit: number): number {
  let best = from;
  for (let i = from; i < hit; i++) if (d2(W[i], target) > d2(W[best], target) + 1e-9) best = i;
  return best;
}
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
function buriedEndOf(W: P2[], contact: number, H: number): number {
  const near = Math.max(1.5, 0.02 * H);
  let i = contact;
  while (i + 1 < W.length && d2(W[i + 1], W[contact]) < near) i++;
  return i;
}
function onStruck(foot: P2, tall: number, w: P2): P2 {
  return [foot[0], Math.max(foot[1] - tall, Math.min(foot[1], w[1]))];
}
function heightOf(px: Px): number {
  let top = Infinity;
  let bot = -Infinity;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3] > 0) {
    top = Math.min(top, y);
    bot = Math.max(bot, y);
  }
  return (bot - top + 1) / GRAIN;
}

function write(slug: string, t: Taken, o: Record<string, unknown>, beats: Record<string, number>, target: P2, notes: Record<string, string>): void {
  const json = {
    move: o.move, class: o.class, made: 'mend', replaces: {}, view: o.view, points: o.points ?? 'from the sculpt: tools/force_points2.ts',
    H: r2(t.H), struckH: o.struckH, gameHitFrame: o.gameHitFrame, beats, endsOn: o.endsOn,
    weapon: t.weapon.map((p) => [r2(p[0]), r2(p[1])]), chest: t.chest.map((p) => [r2(p[0]), r2(p[1])]), target: [r2(target[0]), r2(target[1])],
    notes: { ...notes, H: t.Hhow, furthest: `the frame before CONTACT at which the weapon is furthest from the target (the standard's words for TOP, read literally): ${furthestOf(t.weapon, target, beats.start, beats.contact)}` },
  };
  const dir = path.join(OUT, slug);
  fs.mkdirSync(path.join(dir, 'frames'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'force.json'), JSON.stringify(json, null, 1) + '\n');
  for (const f of fs.readdirSync(path.join(dir, 'frames'))) fs.rmSync(path.join(dir, 'frames', f));
  t.pics.forEach((p, i) => fs.writeFileSync(path.join(dir, 'frames', `f${String(i).padStart(3, '0')}.png`), encodePng(p.px.w, p.px.h, Buffer.from(p.px.d.buffer))));
  fs.writeFileSync(path.join(dir, 'frames', 'origin.json'), JSON.stringify(t.pics.map((p) => [p.ox, p.oy])));
  console.log(`${slug}: ${t.weapon.length} frames, H ${r2(t.H)}, beats ${JSON.stringify(beats)}`);
}

const which = (args.find((a) => a.startsWith('--only='))?.slice(7) ?? 'brute_slam,jab,cross,hook,gladiator_first').split(',');

// ---- 1. THE TROLL BRUTE'S SLAM (art/brute2_moves.ts BR_RAMPAGE, the game's `attack`: live, act1/brute2.gd BRUTE_REDRAW true) ----
if (which.includes('brute_slam')) {
  const c = BR_CLIPS.attack;
  const V = 0; // his side 0, 'front': facing you, turned right (art/brute2_art.ts BR_SIDES)
  const yaw = 45;
  const t: Taken = { weapon: [], chest: [], pics: [], H: 0, Hhow: '' };
  for (let i = 0; i < c.frames; i++) {
    const s = Math.min(c.long, i / c.fps);
    const Q = poseAt(c, s);
    const k = c.carry ? c.carry(s) : 0;
    const d = sculptBrute('front', Q, yaw);
    // (his pose is told from his floor point now; the game has carried that point `k` of his lengths on along his facing)
    const pr = (v: V3): P2 => {
      const p = d.at([v[0] + k, v[1], v[2]]);
      const o = d.at([0, 0, 0]);
      const o0 = d.at([k, 0, 0]);
      void o0;
      return [(p[0] - o[0]) / GRAIN, (p[1] - o[1]) / GRAIN];
    };
    t.weapon.push(pr(clubHead(Q)));
    t.chest.push(pr(brSegs(Q).chest([0, 0, 40])));
    const f = brPainted('attack', i, V);
    const o = d.at([0, 0, 0]);
    const back = d.at([-k, 0, 0]);
    void o;
    t.pics.push({ px: f.px, ox: back[0], oy: back[1] });
  }
  const idle = brPainted('idle', 0, V);
  t.H = heightOf(idle.px);
  t.Hhow = 'his standing list (idle) frame 0 as painted, its lowest pixel to its highest (his head: he wears nothing on it; his club lies on the floor)';
  const hit = 71;
  const start = 42;
  // (the hero he strikes, 38 tall, 1.6 tiles dead ahead, down and to the right: the film's place, godot/scripts/film_measure.gd _brute)
  const foot: P2 = [1.6 * 16, 1.6 * 8];
  const target = onStruck(foot, 38, t.weapon[hit]);
  const top = topOf(t.weapon, start, hit);
  const buried = buriedEndOf(t.weapon, hit, t.H);
  const endsOn = buried > hit ? 'buried' : 'through';
  write('brute_slam', t, {
    move: "the troll brute's slam, the end of his rampage (art/brute2_moves.ts BR_RAMPAGE from 1.4 s), the live one, measured for the calibration",
    class: 'MONSTER', view: 'facing you, turned right (his side 0, `front`: art/brute2_art.ts BR_SIDES, four sides)', struckH: 38, gameHitFrame: hit, endsOn,
  }, { start, top, contact: hit, followEnd: endsOn === 'buried' ? buried : followEndOf(t.weapon, hit, t.H), end: t.weapon.length - 1 }, target, {
    start: 'frame 42: the game begins the slam at 1.4 s, `raise` (godot/scripts/monster_moves.gd RAMPAGE, line 112: "as his club goes up over his head (raise) the ring is marked"); before it, frames 0 to 38 are the two club swings (hits at 0.6 and 1.167 s) and their follow-throughs, 39 to 41 the club swung up out of the second',
    gameHitFrame: 'godot/scripts/monster_moves.gd:38, rampage windup 71 / 30 s (the slam is the move\'s wind-up\'s end), frame 71',
    target: 'a hero 38 game px tall standing 1.6 tiles dead ahead (the film\'s place, film_measure.gd _brute), the point of his upright middle nearest the club\'s head at the hit; the brute\'s leap carries him 1.1 tiles of the way, so the club lands past where the hero stood',
    weapon: 'the club\'s head, its middle (art/brute2_sculpt.ts clubHead)',
    chest: 'the middle of his chest on his spine, half way from his waist to his neck (brute2_sculpt.ts segsOf chest [0, 0, 40])',
    carry: 'the game carries him on as the rampage goes (monster_moves.gd RAMPAGE_CARRIED, his art\'s rampageCarry): every point is where it is on the floor, from where he stood at frame 0',
    beats: 'as tools/force_points.ts: top, the frame the strike sets off from; followEnd, the last frame the head is still where it landed (buried) or before it comes to rest or turns back',
  });
}

// ---- 2. THE BRAWLER'S THREE PUNCHES (dev/veteran_moves.ts: the Veteran, game/veteran.ts VETERAN on) ----
for (const id of ['jab', 'cross', 'hook'] as const) {
  if (!which.includes(id)) continue;
  const m = motionById(id)!;
  const side = 'side';
  const t: Taken = { weapon: [], chest: [], pics: [], H: 0, Hhow: '' };
  const strike = m.strikes[0];
  const hand = strike.joint === 'handL' ? 'L' : 'R';
  let o0: P2 | null = null;
  for (let f = 0; f < m.long; f++) {
    const p = vetAt(m, f);
    const turn = MORE_TURN[side] + spinAt(m, f);
    const d = paintVeteran(p, turn);
    const at = (v: V3): P2 => {
      const q = d.st.at(d.fig.sc.at(v));
      return [(q[0] - 110) / GRAIN, (q[1] - 160) / GRAIN];
    };
    const s: Skeleton = d.fig.s;
    // (the knuckles: the ridge the sculpt lays 3.3 fist-lengths down the hand from the middle of the grip, along the forearm)
    const ha = hand === 'L' ? s.handL : s.handR;
    const el = hand === 'L' ? s.elbowL : s.elbowR;
    t.weapon.push(at(add(ha, mul(norm(sub(ha, el)), 3.3 * VET_FIST.k))));
    t.chest.push(at(mid3(s.ribs, s.neck)));
    t.pics.push({ px: d.px, ox: 110, oy: 160 });
    o0 ??= [0, 0];
  }
  const st = paintVeteran(vetAt(VET_STAND, 0), MORE_TURN[side]);
  const s0 = st.fig.s;
  const top3 = st.st.at(st.fig.sc.at([s0.head[0], s0.head[1], s0.head[2] + 0]));
  void top3;
  // HIS HEIGHT: soles (the floor under his toes and heels) to the top of his skull (his head bone and his build's head)
  const headHalf = VET_BUILD.headR[2];
  const pY = (v: V3): number => st.st.at(st.fig.sc.at(v))[1];
  const feet = Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((v) => pY([v[0], v[1], 0])));
  t.H = (feet - pY([s0.head[0], s0.head[1], s0.head[2] + headHalf])) / GRAIN;
  t.Hhow = 'his standing list (VET_STAND) frame 0, the floor under his soles to the top of his skull (his head bone and his build\'s headR)';
  const hit = strike.at;
  const foot: P2 = [1.4 * EAST_PX, 0];
  const target = onStruck(foot, 35, t.weapon[hit]);
  const top = topOf(t.weapon, 0, hit);
  const followEnd = followEndOf(t.weapon, hit, t.H);
  // THE GAME'S OWN STEP (left out of the points): the art's carry, slid along the floor by the game (brawler.gd _carry_at, _play)
  const steps: string[] = [];
  let from = -1;
  let last = -1;
  let total = 0;
  for (let f = 1; f < m.long; f++) {
    const a = carryAt(m, f - 1);
    const b = carryAt(m, f);
    const dd = (Math.hypot(b[0] - a[0], b[1] - a[1]) / VET_TILE) * EAST_PX;
    if (dd > 0.05) {
      if (from < 0) from = f - 1;
      last = f;
      total = (Math.hypot(b[0], b[1]) / VET_TILE) * EAST_PX;
      steps.push(`f${f - 1}-${f} ${r2(dd)}`);
    }
  }
  write(id, t, {
    move: `the Brawler's ${id} (the Veteran: dev/veteran_moves.ts ${id.toUpperCase()}), the live one, measured for the calibration`,
    class: 'QUICK', view: 'facing the right of the screen, due east (his side `side`, art/sides_more.ts MORE_TURN 45)', struckH: 35, gameHitFrame: hit, endsOn: 'through',
  }, { start: 0, top, contact: hit, followEnd, end: t.weapon.length - 1 }, target, {
    start: `frame 0: the game starts the punch at its own frame 0 (godot/scripts/heroes/brawler.gd _play: mv.f from 0 at 30 a second); each punch is its own move of ${m.long} frames`,
    gameHitFrame: `the strike's \`at\`, frame ${hit} (dev/veteran_moves.ts ${id.toUpperCase()} strikes; the game lands it when its frame reaches it: godot/scripts/heroes/brawler.gd:961, f >= strike.at)`,
    target: 'a skeleton 35 game px tall standing 1.4 tiles dead ahead (the film\'s place, film_measure.gd punch3), the point of its upright middle nearest the knuckles at the hit',
    weapon: `the knuckles of the ${hand === 'L' ? 'lead (left)' : 'rear (right)'} fist: the middle of the grip carried 3.3 fist-lengths (x ${VET_FIST.k}) down the hand along the forearm, where the sculpt lays its knuckle ridge (dev/sculpt_veteran.ts)`,
    swingStep: `THE GAME'S OWN STEP, LEFT OUT OF THE POINTS: his stamping step (the art's carry, slid along the floor by the game: brawler.gd _carry_at and _play), ${r2(total)} game px forward in all, most of it on frames ${from} to ${from + 2}, the rest a slide over frames ${from + 2} to ${last} (each step, game px: ${steps.join(', ')})`,
    beats: 'as tools/force_points.ts',
  });
}

// ---- 3. THE GLADIATOR'S FIRST MOVE, his tap (design/heroes6-gladiator-arms 03507f3dc) ----
if (which.includes('gladiator_first')) {
  if (!GLAD) console.log('gladiator_first: not made (no --glad checkout given)');
  else {
    const G = await import(pathToFileURL(path.join(GLAD, 'src/dev/heroes6/gladiator_moves.ts')).href);
    const C = await import(pathToFileURL(path.join(GLAD, 'src/dev/heroes6/sculpt_crestbearer.ts')).href);
    const SC = await import(pathToFileURL(path.join(GLAD, 'src/dev/sculpt.ts')).href);
    const TURN = 45; // due east: turned 45 to his left, as the heroes' side `side` (art/warrior_up.ts WU_SPIN)
    const t: Taken = { weapon: [], chest: [], pics: [], H: 0, Hhow: '' };
    const n = G.LONG.tap as number;
    const proj = (fig: { sc: { at: (p: V3) => V3 } }, v: V3): P2 => {
      const d = SC.draw(fig.sc, 'front', C.CREST_CANVAS.ax, C.CREST_CANVAS.ay, C.CREST_CANVAS);
      const q = d.st.at(fig.sc.at(v));
      return [(q[0] - C.CREST_CANVAS.ax) / GRAIN, (q[1] - C.CREST_CANVAS.ay) / GRAIN];
    };
    for (let f = 0; f < n; f++) {
      const fig = G.gladiatorAt('tap', f, TURN);
      const g = fig.geo;
      t.weapon.push(proj(fig, add(g.root, mul(g.P, g.len))));
      t.chest.push(proj(fig, mid3(fig.s.ribs, fig.s.neck)));
      const d = G.paintGladiatorAt('tap', f, TURN, 'front', true);
      t.pics.push({ px: d.px, ox: C.CREST_CANVAS.ax, oy: C.CREST_CANVAS.ay });
    }
    const f0 = G.gladiatorAt('idle', 0, TURN);
    const s0 = f0.s;
    const feet = Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((v: V3) => proj(f0, [v[0], v[1], 0])[1]));
    t.H = feet - proj(f0, [s0.head[0], s0.head[1], s0.head[2] + f0.B.headR[2]])[1];
    t.Hhow = 'his standing list (idle) frame 0, the floor under his soles to the top of his skull (his head bone and its headR; his crest left out)';
    const hit = G.TAP_HIT as number;
    // (the straw man as built: set so that the point goes 5.0 into its chest; the point it lands on, the front of its chest on the
    // blade's line, at the hit)
    const straw = G.strawOf();
    const front: V3 = sub(straw.at, mul(straw.dir, G.STRAW_HALF));
    const target = proj(G.gladiatorAt('tap', hit, TURN), front);
    const top = topOf(t.weapon, 0, hit);
    const followEnd = followEndOf(t.weapon, hit, t.H);
    write('gladiator_first', t, {
      move: "the Gladiator's first move, his tap: the thrust from behind the shield (design/heroes6-gladiator-arms 03507f3dc, src/dev/heroes6/gladiator_moves.ts tapKeys), measured for the calibration",
      class: 'QUICK', view: 'facing the right of the screen, due east (turned 45 to his left, as the heroes\' side `side`)', struckH: 35, gameHitFrame: hit, endsOn: 'through',
    }, { start: 0, top, contact: hit, followEnd, end: t.weapon.length - 1 }, target, {
      gameHitFrame: 'not in the game yet: TAP_HIT, frame 10, timed as the Warrior\'s tap (gladiator_moves.ts: clips.json warrior list 14, the blow 0.333 s in)',
      target: 'the straw man as built (gladiator_moves.ts strawOf): the front of its chest on the blade\'s line, 5.0 short of where the point is at the hit; his "dead ahead" in that file is 17 degrees to his right of his own forward (F 0.957, L -0.29), which this view does not turn for',
      weapon: 'the sword\'s point (the blade\'s root carried its length along it: sculpt_crestbearer.ts geo)',
      swingStep: 'not in the game yet: no game step. His lunge (the pelvis carried 6.5 of his lengths forward) is in his pose, so it is in the points',
      beats: 'as tools/force_points.ts',
    });
  }
}
