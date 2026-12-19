// THE RED TROLL REDRAWN: HIS FORCE CARDS' POINTS, FROM THE SCULPT (docs/art/ATTACK_STANDARD.md 4.4, the card of 6551f6414).
//
//   npx esbuild tools/guardian_force_points.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs && node <tmp>.mjs [swing,slam]
//
// Writes docs/art/attacks/guardian/swing/force_1.json, force_2.json, force_3.json (his swing at its three strengths: gdSwing) and
// docs/art/attacks/guardian/slam/force.json (GD_SLAM_CLIP). Every point is the sculpt's own, put through the projection that paints
// him (sculptBrute's `at`) in the card's view, facing you turned right (his painted side 0, yaw 45), in game px (his canvas is two
// px to one), with (0, 0) his floor point at the move's first frame (neither move carries him), x to the right of the screen, y down.
// - H: 49 game px, the main chat's figure (19 Dec 2026), measured again here the same way: his standing list's first frame, painted
//   bare with the club let go far off, the lowest pixel of his soles to the top of his body, the spiked plate on his shoulder left
//   out (as a hat is); printed with what this script reads (his red skin's top, 48; with the one row of outline over it, 48.5).
// - The weapon point: the middle of the club's head (clubHead). The chest point: segsOf(Q).chest([0, 0, 40]), half way up his
//   chest (the main chat's own reading of 19 Dec).
// - The target: a hero 31 game px tall standing dead ahead of him (along his facing, (2, 1) on the screen) at the reach where the
//   club's head lands at the game's hit frame; on him the point of his upright middle nearest the weapon.
// - The game's hit frames: swing 18 (monster_moves.gd "guardian" swing windup 0.6 s), slam 25 (windup 0.85 s; the game's check
//   sees it land on 25).
// - `replaces`: the live Guardian's own numbers (tools/guardian_live_points.ts, `force_card.mjs --numbers`), its sizes.
// - fx: the smear and the burst measured on the drawn frames in the same view (each effect's own pixels: those that change when it
//   alone is left out, BR_FX_OFF; its widest span, on its biggest frame); the hold, kick and throw the game's (<move>/game.json).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { BR_BARE, BR_FX_OFF, brPainted } from '../src/art/brute2_art';
import { GD_CLIPS, GD_STRENGTH, gdSwing, poseAt } from '../src/art/brute2_moves';
import type { BrClip } from '../src/art/brute2_moves';
import { clubHead, sculptBrute, segsOf } from '../src/art/brute2_sculpt';

type P2 = [number, number];
type Px = { w: number; h: number; d: Uint8ClampedArray };
const YAW = 45;
const FX = 190;
const FY = 230;
const r2 = (v: number): number => Math.round(v * 100) / 100;
const game = (p: readonly number[]): P2 => [r2((p[0] - FX) / 2), r2((p[1] - FY) / 2)];
const STRUCK = 31;
const H = 49;
/** The main chat's ruling on his height, written into every card's notes (19 Dec 2026). */
const H_RULING = "H stays 49 for every card of the redrawn Guardian (the main chat's ruling of 19 Dec 2026). It is taken to the top of his standing figure (the hump of his shoulders stands above his skull, which is at 42.5), and it is the HARDER number: every size comes out smaller with 49 than with 42.5, so a card that passes at 49 passes at 42.5.";
const which = (process.argv[2] ?? 'swing,slam').split(',');
// ('body': the points alone, the effects not measured: for the body's card while the motion is made)
const BODY = process.argv[3] === 'body';

// (his height, read again: the lowest pixel of his soles to the top of his body, the plate (its steel: blue over red) left out)
BR_BARE.on = true;
{
  const q0 = poseAt(GD_CLIPS.idle, 0);
  const px = sculptBrute('front', { ...q0, dropped: { end: [400, 0, 2], dir: [1, 0, 0] } }, YAW).px as unknown as Px;
  let top = 1e9;
  let low = -1e9;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const i = (y * px.w + x) * 4;
    if (!px.d[i + 3]) continue;
    low = Math.max(low, y);
    // (his red skin: the plate's steel, its spikes and the pink rim round him left out)
    if (px.d[i] > px.d[i + 1] + 40 && px.d[i] > px.d[i + 2] + 40 && px.d[i + 2] < 110) top = Math.min(top, y);
  }
  console.log(`his height read here: his skin's top row ${top} to his soles' ${low}, ${(low - top + 1) / 2} game px without the rim of outline above him (with it, a row more: ${(low - top + 2) / 2}); the card takes the main chat's ${H}`);
}
BR_BARE.on = false;

/** Each effect's widest span on the drawn frames (game px), and the frame. */
function fxSpan(list: string, kind: string, n: number): { size: number; frame: number } {
  if (BODY) return { size: 0, frame: -1 };
  const span = (pts: number[][]): number => {
    const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo: number[][] = [];
    const hi: number[][] = [];
    for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of [...p].reverse()) { while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
    let m = 0;
    for (const a of lo.concat(hi)) for (const b of lo.concat(hi)) m = Math.max(m, Math.hypot(a[0] - b[0], a[1] - b[1]));
    return m;
  };
  let best = { size: 0, frame: -1 };
  for (let i = 0; i < n; i++) {
    BR_FX_OFF.kind = '';
    const full = brPainted(list, i, 0, 'guard').px as unknown as Px;
    BR_FX_OFF.kind = kind;
    const off = brPainted(list, i, 0, 'guard').px as unknown as Px;
    BR_FX_OFF.kind = '';
    const pts: number[][] = [];
    for (let j = 0; j < full.w * full.h; j++) {
      let diff = false;
      for (let q = 0; q < 4 && !diff; q++) diff = full.d[j * 4 + q] !== off.d[j * 4 + q];
      if (diff) pts.push([j % full.w, Math.floor(j / full.w)]);
    }
    const size = pts.length > 1 ? r2(span(pts) / 2) : 0;
    if (size > best.size) best = { size, frame: i };
  }
  return best;
}

/** The live Guardian's numbers, for `replaces`: its sizes (the rows that may not be smaller), and the two pace rows. Left out: its
 *  strike's frame count (a timing, not a size: the live swing struck in 1 frame, a boss's bar allows 4) and its reach (0: the
 *  live card's target is laid on the club's head); the main chat rules on these. */
function live(move: string): Record<string, number> {
  const out = execFileSync('node', ['tools/force_card.mjs', '--numbers', `docs/art/attacks/guardian/${move}/live_force.json`], { encoding: 'utf8' });
  const n = JSON.parse(out.trim().split('\n').pop() as string);
  // (the swing: its carry after the hit left out too, by the main chat's ruling 2 of 19 Dec 2026: the live swing's 1.19 is one
  // strike-speed step after a hit frame laid in the middle of its arc; docs/art/attacks/guardian/swing/main_chat/README.md)
  const keep = ['windupPath', 'strikePath', 'strikePeak', 'bodyRange', ...(move === 'swing' ? [] : ['followPath']), 'buried', 'holdShort', 'afterCalm', 'smear', 'burst', 'hold', 'kick', 'thrownPx'];
  return Object.fromEntries(keep.filter((k) => typeof n[k] === 'number').map((k) => [k, n[k]]));
}

function points(c: BrClip, hit: number): { W: P2[]; C: P2[]; target: P2 } {
  const W: P2[] = [];
  const C: P2[] = [];
  for (let i = 0; i < c.frames; i++) {
    const q = poseAt(c, i / c.fps);
    const d = sculptBrute('front', q, YAW);
    W.push(game(d.at(clubHead(q))));
    C.push(game(d.at(segsOf(q).chest([0, 0, 40]))));
  }
  // (dead ahead: along (2, 1) on the screen, as far out as the club's head lands)
  const u = [2 / Math.sqrt(5), 1 / Math.sqrt(5)];
  const along = Math.max(4, W[hit][0] * u[0] + W[hit][1] * u[1]);
  const foot: P2 = [along * u[0], along * u[1]];
  const target: P2 = [r2(foot[0]), r2(Math.max(foot[1] - STRUCK, Math.min(foot[1], W[hit][1])))];
  return { W, C, target };
}

const base = (move: string, hit: number, endsOn: string, c: BrClip, W: P2[], C: P2[], target: P2) => ({
  class: 'BOSS',
  made: 'redrawn',
  view: 'facing you, turned right (his painted side 0, yaw 45)',
  points: 'from the sculpt: tools/guardian_force_points.ts',
  H,
  struckH: STRUCK,
  gameHitFrame: hit,
  beats: { start: 0, contact: hit, end: c.frames - 1 },
  endsOn,
  weapon: W,
  chest: C,
  target,
  replaces: live(move),
});

if (which.includes('swing')) {
  const GAME = JSON.parse(fs.readFileSync('docs/art/attacks/guardian/swing/game.json', 'utf8'));
  for (const k of [1, 2, 3]) {
    GD_STRENGTH.k = k;
    const c = gdSwing(k);
    const hit = 18;
    const { W, C, target } = points(c, hit);
    // (the true carry: the weapon's path from CONTACT to its slowest frame before it turns back)
    const step = (i: number): number => Math.hypot(W[i + 1][0] - W[i][0], W[i + 1][1] - W[i][1]);
    let slow = hit + 1;
    for (let i = hit + 1; i < c.frames - 1 && i <= hit + 8; i++) if (step(i) < step(slow)) slow = i;
    // (its slowest step is from frame `slow` to the next: the carry runs to that next frame, where it is slowest)
    let path = 0;
    for (let i = hit; i <= slow; i++) path += step(i);
    const carry = { at: slow + 1, v: r2(path / H) };
    const sm = fxSpan('swing', 'smear', c.frames);
    const bu = fxSpan('swing', 'burst', c.frames);
    const g = k === 1 ? GAME : GAME.strengths[String(k)];
    const a = {
      move: `the Guardian (the red troll, redrawn), his swing, strength ${k}`,
      ...base('swing', hit, 'through', c, W, C, target),
      fx: { smear: sm.size, burst: bu.size, hold: g.hold, kick: g.kick, thrown: g.thrown, flash: g.flash },
      notes: {
        fx: `smear on frame ${sm.frame}, burst on frame ${bu.frame}; the game's: ${GAME.from}`,
        H: H_RULING,
        target: `a hero ${STRUCK} game px tall dead ahead at the club's reach at the hit`,
        replaces: "the live swing's numbers (live_force.json, --numbers): its sizes, holdShort and afterCalm. Left out by the main chat's rulings 1 and 2 of 19 Dec 2026 (main_chat/README.md): the strike's frame count, the reach, and the carry after the hit (followPath: the live swing's 1.19 is one strike-speed step after a hit frame laid in the middle of its arc; this swing lands at the end of its strike and is calm after)",
        carry: `the tool's count of the carry (followPath) runs on into the walk back on this swing (the main chat's fact 8); the true carry, to its slowest frame (${carry.at}): ${carry.v} of his height (the bar 0.59)`,
      },
    };
    fs.writeFileSync(`docs/art/attacks/guardian/swing/force_${k}.json`, JSON.stringify(a, null, 1));
  }
  GD_STRENGTH.k = 1;
  console.log('wrote swing force_1..3.json');
}
if (which.includes('slam')) {
  const c = GD_CLIPS.attack;
  const hit = 25;
  const { W, C, target } = points(c, hit);
  const sm = fxSpan('attack', 'smear', c.frames);
  const bu = fxSpan('attack', 'burst', c.frames);
  const gp = 'docs/art/attacks/guardian/slam/game.json';
  const g = fs.existsSync(gp) ? JSON.parse(fs.readFileSync(gp, 'utf8')) : { hold: 0, kick: 0, thrown: 0, flash: false };
  const a = {
    move: 'the Guardian (the red troll, redrawn), his slam',
    ...base('slam', hit, 'buried', c, W, C, target),
    fx: { smear: sm.size, burst: bu.size, hold: g.hold, kick: g.kick, thrown: g.thrown, flash: g.flash },
    notes: { H: H_RULING, fx: `smear on frame ${sm.frame}, burst on frame ${bu.frame}; the game's: ${g.from ?? 'none yet'}`, target: `a hero ${STRUCK} game px tall dead ahead at the club's reach at the hit` },
  };
  fs.writeFileSync('docs/art/attacks/guardian/slam/force.json', JSON.stringify(a, null, 1));
  console.log('wrote slam force.json');
}
