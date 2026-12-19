// THE RED TROLL'S CHARGE, CARDED (docs/art/ATTACK_STANDARD.md 4.4 and 10; the main chat's ruling of 19 Dec 2026 on the rows a charge
// cannot meet). Writes docs/art/attacks/guardian/charge/live_force.json (today's charge, the figure `guardian` the game has today,
// art/monster_brute.ts, carded the same way first, for `replaces`) and docs/art/attacks/guardian/charge/force.json (his redrawn charge,
// from the sculpt), and prints the nearest case beside it.
//
//   npx esbuild tools/guardian_charge_points.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs --external:./force_card.mjs
//   node <tmp>.mjs [body]           (from the repository's root; `body`: the effects not measured)
//
// THE CHARGE AS THE GAME PLAYS IT (godot/scripts/monster_moves.gd: "guardian" charge, windup 0.9 s, from 2.5 to 9 tiles; RUSH: the run
// at 11 tiles a second, on 1.3 tiles past the hero, the stop 1.2 tiles over 0.4 s, rush_stop_travel): his gather (`chargeWind`), his run
// (`charge`, looped at its own pace) to a hero D tiles off (the card: D = 4, the main chat's ruling; the nearest, 2.5, printed beside
// it) and on 1.3 tiles past him, then his stop (`chargeStop`), each frame carried over the floor as the game carries him. Read from his
// painted side 0 (facing you, turned right), game px, (0, 0) his floor point at the first frame.
// - The weapon point (his body is the weapon): the redrawn troll, the front of his chest (segsOf(Q).chest([12, 0, 40])); today's, the
//   root of his neck as his painter lays it (BRUTE_SEEN.head), the front of his body as he runs head down.
// - The chest: the redrawn, segsOf(Q).chest([0, 0, 40]) (as his slam's and swing's cards); today's, 0.6 of the way from his hips to the
//   root of his neck (as today's slam's and swing's cards).
// - The target: the hero D tiles dead ahead, 31 game px tall; the point of his upright middle nearest the weapon at CONTACT, the
//   first frame the weapon reaches him.
// - The show: the effects' own pixels (those that go when every effect is left out, BR_BARE), their widest span: on the run's frames
//   (the dust kicked up at each step and the speed lines off him: the trail along the strike) and on the stop's (the spray thrown
//   ahead of his feet as he skids: the burst, his charge's). The game's answer from the check's log (act1/brute2.gd FORCE "charge").
import fs from 'node:fs';
import { BR_BARE, brPainted } from '../src/art/brute2_art';
import { GD_CLIPS, poseAt } from '../src/art/brute2_moves';
import { GUARD_K, TILE3, sculptBrute, segsOf } from '../src/art/brute2_sculpt';
import { Px } from '../src/engine/px';
import { BRUTE_CANVAS, BRUTE_SEEN, TROLL_MOVES, makeGuardianArt } from '../src/art/monster_brute';
import type { BruteSeen } from '../src/art/monster_brute';
import { measure } from './force_card.mjs';

type P2 = [number, number];
type Img = { w: number; h: number; d: Uint8ClampedArray | Uint8Array };
const r2 = (v: number): number => Math.round(v * 100) / 100;
const BODY = process.argv[2] === 'body';
const STRUCK = 31;
const H = 49;
const D_CARD = 4;
const SPEED = 11;
const PAST = 1.3;
const STOP = 1.2;
const STOP_LONG = 0.4;
const AGREED = 'agreed by the main chat, 19 Dec 2026';
const EXCEPTIONS = {
  strikeFrames: `the run from the gather to the hero is 7 to 25 frames (2.5 to 9 tiles at 11 a second); no drawing shortens it: ${AGREED}`,
  strikePeak: `his fastest step is the game's run, 11 tiles a second: ${AGREED}`,
  windupToStrike: `the strike is as long as the run: ${AGREED}`,
  afterCalm: `the game runs him 1.3 tiles past the hero before the stop: ${AGREED}`,
};

// (the floor carried under him: a tile along his facing, on the screen, game px; the same view for today's figure and the redrawn)
const d0 = sculptBrute('front', poseAt(GD_CLIPS.idle, 0), 45);
const o = d0.at([0, 0, 0]);
const x1 = d0.at([TILE3 / GUARD_K, 0, 0]);
const TILE: P2 = [(x1[0] - o[0]) / 2, (x1[1] - o[1]) / 2];
const stopTravel = (t: number): number => {
  const k = Math.min(1, Math.max(0, t / STOP_LONG));
  return STOP * (1 - Math.pow(1 - k, (SPEED * STOP_LONG) / STOP));
};

/** The charge's frames as the game plays them: which list, which of its frames, how far the floor has carried him (tiles). */
function timeline(wind: number, run: number, stop: number, D: number): { list: string; i: number; tiles: number }[] {
  const out: { list: string; i: number; tiles: number }[] = [];
  for (let i = 0; i < wind; i++) out.push({ list: 'chargeWind', i, tiles: 0 });
  const runF = Math.round(((D + PAST) / SPEED) * 30);
  for (let i = 1; i <= runF; i++) out.push({ list: 'charge', i: i % run, tiles: (i / 30) * SPEED });
  const base = (runF / 30) * SPEED;
  for (let i = 1; i < stop; i++) out.push({ list: 'chargeStop', i, tiles: base + stopTravel(i / 30) });
  return out;
}
const at = (p: P2, tiles: number): P2 => [r2(p[0] + TILE[0] * tiles), r2(p[1] + TILE[1] * tiles)];

/** CONTACT and the target: the first frame the weapon reaches the hero D tiles off (along his facing), and the point of the hero's
 *  upright middle nearest the weapon then. */
function strike(W: P2[], first: number, D: number): { contact: number; target: P2 } {
  const u = [TILE[0] / Math.hypot(...TILE), TILE[1] / Math.hypot(...TILE)];
  const foot: P2 = [TILE[0] * D, TILE[1] * D];
  const reach = foot[0] * u[0] + foot[1] * u[1];
  let contact = W.length - 1;
  for (let i = first; i < W.length; i++) if (W[i][0] * u[0] + W[i][1] * u[1] >= reach) { contact = i; break; }
  return { contact, target: [r2(foot[0]), r2(Math.max(foot[1] - STRUCK, Math.min(foot[1], W[contact][1])))] };
}

// ================================================================================================================================
// TODAY'S CHARGE (the figure `guardian`, art/monster_brute.ts, his moves as they were baked)
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
TROLL_MOVES.on = true;
const art = makeGuardianArt() as unknown as { front: { idle: { img: Img }[]; clips: { moves: Record<string, { frames: unknown[]; fps: number }> } } };
const LF = art.front;
const { ax, ay } = BRUTE_CANVAS;
const live = (() => {
  const idle = LF.idle[0].img;
  let top = Infinity;
  let bot = -Infinity;
  for (let y = 0; y < idle.h; y++) for (let x = 0; x < idle.w; x++) if (idle.d[(y * idle.w + x) * 4 + 3] > 0) { top = Math.min(top, y); bot = Math.max(bot, y); }
  const LH = (bot - top + 1) / 2;
  const seen = (list: string, i: number): BruteSeen => {
    let s: BruteSeen | null = null;
    BRUTE_SEEN.see = (x) => (s = x);
    void LF.clips.moves[list].frames[i];
    BRUTE_SEEN.see = null;
    if (!s) throw new Error(`${list} ${i}: painted before it could be seen`);
    return s;
  };
  const M = LF.clips.moves;
  const T = timeline(M.chargeWind.frames.length, M.charge.frames.length, M.chargeStop.frames.length, D_CARD);
  const W: P2[] = [];
  const C: P2[] = [];
  for (const f of T) {
    const s = seen(f.list, f.i);
    W.push(at([(s.head[0] - ax) / 2, (s.head[1] - ay) / 2], f.tiles));
    C.push(at([(s.hips[0] + (s.head[0] - s.hips[0]) * 0.6 - ax) / 2, (s.hips[1] + (s.head[1] - s.hips[1]) * 0.6 - ay) / 2], f.tiles));
  }
  const { contact, target } = strike(W, M.chargeWind.frames.length, D_CARD);
  return {
    move: 'the Guardian (the red troll) as the game has him today (figure guardian, art/monster_brute.ts), his charge, the live one, carded for "replaces"',
    class: 'BOSS',
    made: 'mend',
    replaces: {},
    view: 'facing you, turned right (his side `front`)',
    points: 'from the code that paints him (art/monster_brute.ts BRUTE_SEEN): tools/guardian_charge_points.ts',
    H: r2(LH),
    struckH: STRUCK,
    gameHitFrame: contact,
    beats: { start: 0, contact, end: W.length - 1 },
    endsOn: 'through',
    exceptions: EXCEPTIONS,
    weapon: W,
    chest: C,
    target,
    fx: { smear: 0, burst: 0, hold: 0, kick: 5, thrown: 0, flash: true },
    notes: {
      play: `the game's charge: his gather (${M.chargeWind.frames.length} frames), his run (${M.charge.frames.length} frames, looped) to the hero ${D_CARD} tiles off and on ${PAST} past him at ${SPEED} tiles a second, his stop (${M.chargeStop.frames.length} frames), each carried as the game carries him`,
      H: `his idle's first frame, side front, rows ${top} to ${bot} of its picture, two picture px a game px`,
      fx: 'today: no hold, no throw; kick 5 and the flash are the hero\'s own on any hurt (hero.gd hurt_by); no effect measured',
    },
  };
})();

// ================================================================================================================================
// THE REDRAWN CHARGE
function painted(list: string, i: number, bare: boolean): Img {
  BR_BARE.on = bare;
  const px = brPainted(list, i, 0, 'guard').px as unknown as Img;
  BR_BARE.on = false;
  return px;
}
/** The widest span of the effects' own pixels on a list's frames (game px), and the frame. */
function fxSpan(list: string, n: number): { size: number; frame: number } {
  if (BODY) return { size: 0, frame: -1 };
  let best = { size: 0, frame: -1 };
  for (let i = 0; i < n; i++) {
    const a = painted(list, i, false);
    const b = painted(list, i, true);
    const pts: number[][] = [];
    for (let j = 0; j < a.w * a.h; j++) {
      let diff = false;
      for (let q = 0; q < 4 && !diff; q++) diff = a.d[j * 4 + q] !== b.d[j * 4 + q];
      if (diff) pts.push([j % a.w, Math.floor(j / a.w)]);
    }
    let m = 0;
    // (the widest span: the hull's farthest pair)
    const p = pts.sort((u, v) => u[0] - v[0] || u[1] - v[1]);
    const cr = (O: number[], A: number[], B: number[]): number => (A[0] - O[0]) * (B[1] - O[1]) - (A[1] - O[1]) * (B[0] - O[0]);
    const lo: number[][] = [];
    const hi: number[][] = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of [...p].reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
    const hull = lo.concat(hi);
    for (const u of hull) for (const v of hull) m = Math.max(m, Math.hypot(u[0] - v[0], u[1] - v[1]));
    if (m / 2 > best.size) best = { size: r2(m / 2), frame: i };
  }
  return best;
}
function redrawn(D: number) {
  const G = GD_CLIPS;
  const T = timeline(G.chargeWind.frames, G.charge.frames, G.chargeStop.frames, D);
  const W: P2[] = [];
  const C: P2[] = [];
  for (const f of T) {
    const c = G[f.list];
    const q = poseAt(c, f.i / c.fps);
    const dd = sculptBrute('front', q, 45);
    const g = (p: readonly number[]): P2 => [(p[0] - 190) / 2, (p[1] - 230) / 2];
    W.push(at(g(dd.at(segsOf(q).chest([12, 0, 40]))), f.tiles));
    C.push(at(g(dd.at(segsOf(q).chest([0, 0, 40]))), f.tiles));
  }
  return { W, C, ...strike(W, G.chargeWind.frames, D), wind: G.chargeWind.frames };
}
fs.mkdirSync('docs/art/attacks/guardian/charge', { recursive: true });
fs.writeFileSync('docs/art/attacks/guardian/charge/live_force.json', JSON.stringify(live, null, 1));
const ln = measure(live as never) as Record<string, number | boolean>;
// (`replaces`: today's sizes and the rows that may not be worse; the excepted rows left out, as the ruling sets them by the game's run)
const KEEP = ['windupPath', 'strikePath', 'bodyRange', 'followPath', 'holdShort', 'smear', 'burst', 'hold', 'kick', 'thrownPx'];
const replaces = Object.fromEntries(KEEP.filter((k) => typeof ln[k] === 'number').map((k) => [k, r2(ln[k] as number)]));
const R = redrawn(D_CARD);
const run = fxSpan('charge', GD_CLIPS.charge.frames);
const stop = fxSpan('chargeStop', GD_CLIPS.chargeStop.frames);
const a = {
  move: 'the Guardian (the red troll, redrawn), his charge',
  class: 'BOSS',
  made: 'redrawn',
  view: 'facing you, turned right (his painted side 0, yaw 45)',
  points: 'from the sculpt: tools/guardian_charge_points.ts',
  H,
  struckH: STRUCK,
  gameHitFrame: R.contact,
  beats: { start: 0, contact: R.contact, end: R.W.length - 1 },
  endsOn: 'through',
  exceptions: EXCEPTIONS,
  weapon: R.W,
  chest: R.C,
  target: R.target,
  replaces,
  fx: { smear: run.size, burst: stop.size, hold: 0.1, kick: 5, thrown: 20, flash: true },
  notes: {
    ruling: "the main chat's ruling of 19 Dec 2026 (ATTACK_STANDARD.md 2.4 and 10): a charge is a run at the game's own speed over the game's own distance; strikeFrames, strikePeak, windupToStrike and afterCalm are its nature and excepted. landsAtSpeed and hitOnContact are judged: the run's steps are the strike's, and the game lands the hit on the frame he reaches the hero (its run's contact with him), which is CONTACT here by its making. The card is taken with the hero 4 tiles off; the nearest case (2.5 tiles) is printed beside it and not failed.",
    play: `the game's charge: his gather (${R.wind} frames), his run (${GD_CLIPS.charge.frames} frames, looped) to the hero ${D_CARD} tiles off and on ${PAST} past him at ${SPEED} tiles a second, his stop (${GD_CLIPS.chargeStop.frames} frames), each carried as the game carries him`,
    H: "H stays 49 for every card of the redrawn Guardian (the main chat's ruling of 19 Dec 2026). It is taken to the top of his standing figure (the hump of his shoulders stands above his skull, which is at 42.5), and it is the HARDER number: every size comes out smaller with 49 than with 42.5, so a card that passes at 49 passes at 42.5.",
    fx: `the trail along the strike: the dust kicked up at each step of his run and the speed lines off him, their widest span on the run's frames (frame ${run.frame}); the burst, his charge's: the spray of dust thrown ahead of his feet as he skids, its widest span on the stop's frames (frame ${stop.frame}); the game's answer from the check's log (check_guardian2.gd, the switch on): 'FORCE charge on the hero: held 0.1 s, kicked 5.0, knocked 20.0 game px' (act1/brute2.gd FORCE "charge": a tile)`,
    replaces: "today's charge carded the same way (live_force.json); the excepted rows left out of it, as the ruling sets them by the game's run",
    ownerRuling: "`replaces` let go for this charge on its two rows (bodyRange 1.72 against 2.01; holdShort 4 against 3): the owner's word, 19 Dec 2026: “Yes, the charge is right (Recommended)”, asked with the numbers (84 against 87 game px on screen; 1.72 against 2.01 of his height). The card's arithmetic is not changed: it still prints the two lines; CARD.txt marks them let go by the owner's word.",
  },
  ownerRuling: { on: ['bodyRange', 'holdShort'], word: "the owner's word, 19 Dec 2026: “Yes, the charge is right (Recommended)”, asked with the numbers" },
};
fs.writeFileSync('docs/art/attacks/guardian/charge/force.json', JSON.stringify(a, null, 1));
const n = measure(a as never) as Record<string, number>;
const near = redrawn(2.5);
const nn = measure({ ...a, weapon: near.W, chest: near.C, target: near.target, gameHitFrame: near.contact, beats: { start: 0, contact: near.contact, end: near.W.length - 1 } } as never) as Record<string, number>;
console.log(`today's charge: windupPath ${r2(ln.windupPath as number)}, strikePath ${r2(ln.strikePath as number)}, bodyRange ${r2(ln.bodyRange as number)}, followPath ${r2(ln.followPath as number)}, strikeFrames ${ln.strikeFrames}, strikePeak ${r2(ln.strikePeak as number)}`);
console.log(`the redrawn, the hero 4 tiles off: windupPath ${r2(n.windupPath)}, strikePath ${r2(n.strikePath)}, bodyRange ${r2(n.bodyRange)}, followPath ${r2(n.followPath)}, smear ${r2(n.smear)}, burst ${r2(n.burst)}`);
console.log(`the redrawn, the nearest (2.5 tiles), beside it, not failed: strikePath ${r2(nn.strikePath)}, bodyRange ${r2(nn.bodyRange)}, strikeFrames ${nn.strikeFrames}`);
// (the same travel in game px, and the gather's path, the new against today's: for the owner's ruling on `replaces`, which in body
// heights a taller figure carried over the same floor cannot meet; the main chat's of 19 Dec 2026)
console.log(`IN GAME PX, for the owner's ruling (the main chat's of 19 Dec 2026): the body's travel ${r2(n.bodyRange * H)} game px, today's ${r2((ln.bodyRange as number) * live.H)} (in body heights ${r2(n.bodyRange)} against ${r2(ln.bodyRange as number)}: the redrawn is ${H} tall, today's ${live.H}); the gather's path ${r2(n.windupPath * H)} game px, today's ${r2((ln.windupPath as number) * live.H)} (in body heights ${r2(n.windupPath)} against ${r2(ln.windupPath as number)}, the bar 0.575)`);
