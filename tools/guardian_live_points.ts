// THE LIVE GUARDIAN'S FORCE CARDS' POINTS (docs/art/ATTACK_STANDARD.md 4.4 and 6.1: a redraw cards the live attack first, the same
// way, for "replaces"). The red troll as the game has him today (figure `guardian`, godot/assets/monsters/guardian.json): painted in
// code by art/monster_brute.ts (makeGuardianArt, his moves with TROLL_MOVES on, as they were baked), not a sculpt; his points are
// the painter's own, as it lays them (BRUTE_SEEN: the middle of the club's thick end, his head, his hips, his soles), frame by
// frame, from his side `front` (facing you, turned right: the card's view for a boss), in game px (the painter's picture is two px
// to one), with (0, 0) his floor point at the move's first frame, x to the right of the screen, y down it. Nothing here changes him.
//
//   npx esbuild tools/guardian_live_points.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs && node <tmp>.mjs
//
// Writes docs/art/attacks/guardian/swing/live_force.json and docs/art/attacks/guardian/slam/live_force.json.
// - The weapon point: the middle of the club's thick end (BruteSeen.tip, "the middle of the club's thick end").
// - The chest point: the rig has no chest joint; on the line from his hips (BruteSeen.hips, 20 of his units over the floor) to the
//   root of his neck (BruteSeen.head, 47 up: the head's point, 7 under its top's 54), 0.6 of the way up (36 of 54): half way from
//   the bottom of his ribs to the root of his neck, as near as his rig gives it.
// - H: his standing list's first frame as painted (idle, side front), its lowest pixel (his soles) to its highest (the top of his
//   skull: he wears nothing on it), outline in, at two picture px a game px.
// - The target: a hero 31 game px tall standing dead ahead of him (down and to the right of the screen, along his facing: (2, 1)),
//   at the reach where the club lands at the game's hit frame, and on it the point of his upright middle nearest the weapon.
import fs from 'node:fs';
import { Px } from '../src/engine/px';
import { BRUTE_CANVAS, BRUTE_SEEN, TROLL_MOVES, makeGuardianArt } from '../src/art/monster_brute';
import type { BruteSeen } from '../src/art/monster_brute';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
type P2 = [number, number];
const r2 = (v: number): number => Math.round(v * 100) / 100;
const GRAIN = 2;
const STRUCK = 31;
TROLL_MOVES.on = true;
const art = makeGuardianArt() as unknown as {
  front: { idle: { img: { w: number; h: number; d: Uint8Array | Uint8ClampedArray } }[]; clips: { attack: { frames: unknown[]; fps: number; hit?: number }; moves: Record<string, { frames: unknown[]; fps: number; hit?: number }> } };
};
const F = art.front;
const { ax, ay } = BRUTE_CANVAS;
const game = (p: readonly number[]): P2 => [r2((p[0] - ax) / GRAIN), r2((p[1] - ay) / GRAIN)];

// HIS HEIGHT
const idle = F.idle[0].img;
let top = Infinity;
let bot = -Infinity;
for (let y = 0; y < idle.h; y++) for (let x = 0; x < idle.w; x++) if (idle.d[(y * idle.w + x) * 4 + 3] > 0) {
  top = Math.min(top, y);
  bot = Math.max(bot, y);
}
const H = (bot - top + 1) / GRAIN;

function take(clip: { frames: unknown[] }): { W: P2[]; C: P2[] } {
  const W: P2[] = [];
  const C: P2[] = [];
  for (let i = 0; i < clip.frames.length; i++) {
    let seen: BruteSeen | null = null;
    BRUTE_SEEN.see = (x) => (seen = x);
    void clip.frames[i];
    BRUTE_SEEN.see = null;
    if (!seen) throw new Error(`frame ${i} painted before it could be seen`);
    const s = seen as BruteSeen;
    W.push(game(s.tip));
    C.push(game([s.hips[0] + (s.head[0] - s.hips[0]) * 0.6, s.hips[1] + (s.head[1] - s.hips[1]) * 0.6]));
  }
  return { W, C };
}

const out: Record<string, unknown> = {};
for (const [move, clip, hit, endsOn] of [
  ['swing', F.clips.moves.swing, Math.round(0.6 * 30), 'through'],
  ['slam', F.clips.attack, Math.round((F.clips.attack.hit ?? 0.85) * 30), 'buried'],
] as const) {
  const { W, C } = take(clip);
  // (the hero dead ahead along his facing, (2, 1) on the screen, at the reach of the club's head at the hit; his upright middle's
  // point nearest it)
  const reach = Math.max(4, W[hit][0]);
  const foot: P2 = [reach, reach / 2];
  const target: P2 = [r2(foot[0]), r2(Math.max(foot[1] - STRUCK, Math.min(foot[1], W[hit][1])))];
  const a = {
    move: `the Guardian (the red troll) as the game has him today (figure guardian, art/monster_brute.ts), his ${move}, the live one, carded for "replaces"`,
    class: 'BOSS',
    made: 'mend',
    replaces: {},
    view: 'facing you, turned right (his side `front`)',
    points: 'from the code that paints him (no sculpt: art/monster_brute.ts BRUTE_SEEN, his painter\'s own points): tools/guardian_live_points.ts',
    H: r2(H),
    struckH: STRUCK,
    gameHitFrame: hit,
    beats: { start: 0, contact: hit, end: W.length - 1 },
    endsOn,
    weapon: W,
    chest: C,
    target,
    fx: { smear: 0, burst: 0, hold: 0, kick: 5, thrown: 0, flash: true },
    notes: {
      H: `his idle's first frame, side front, rows ${top} to ${bot} of its picture (soles to the top of his skull, outline in), two picture px a game px`,
      gameHitFrame: move === 'swing' ? 'godot/scripts/monster_moves.gd "guardian" swing windup 0.6 s (x 30 = 18); art/monster_brute.ts SWING_HIT 0.6' : 'godot/scripts/monster_moves.gd "guardian" slam windup 0.85 s; the timeline\'s own hit on the 30-a-second grid',
      fx: 'today: no hold, no throw (the brute\'s slam "lands soft": docs/art/THE_MEASURE.md); kick 5 and the flash are the hero\'s own on any hurt (hero.gd hurt_by); no smear or burst measured here (part 2 is not compared until his redraw\'s body passes)',
      frames: `${W.length} frames as baked (godot/assets/monsters/guardian.json lens)`,
    },
  };
  fs.mkdirSync(`docs/art/attacks/guardian/${move}`, { recursive: true });
  fs.writeFileSync(`docs/art/attacks/guardian/${move}/live_force.json`, JSON.stringify(a, null, 1));
  out[move] = { frames: W.length, hit, H };
}
console.log(JSON.stringify(out));
