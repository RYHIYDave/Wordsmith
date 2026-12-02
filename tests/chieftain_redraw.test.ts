// THE TROLL CHIEFTAIN REDRAWN (art/f9_bosses_sculpt.ts ChiefLook, chiefArmR; art/f9_bosses_moves.ts chiefRedrawn; art/f9_bosses_art.ts
// makeWarchiefArt8; behind Godot's act1/warchief.gd CHIEFTAIN_REDRAW, off; the queue's redraw-the-troll-chieftain-arm-and-more-facings).
// Light: no picture painted.
//   His club arm moves only where he carries his club and on the way into and out of his moves: every blow as it was, so his club
//     lands where it always landed (his rules' CHIEF_LANDS and Godot's warchief.gd LANDS stand).
//   Carried, it is the redraw's own (CHIEF_CARRY, `low`), made from the grips his moves begin and end with. His words to the third
//     try's pictures: “It feels like you did the easiest possible job with the minimalist amount of effort.  Guaranteed if I pick
//     trailing his wrist does a 180 every time he attacks and it looks so stupid.” So, measured a frame at a time (30 a second) through
//     EVERY TRANSITION (tests/chieftain_motion.ts): his hand turns no more than a little from one frame to the next; his wrist never
//     turns over (from his carry to each wind-up, and from each wind-down back to it, it turns less than 90 degrees round his
//     forearm); the club never swings back the way it came, never jumps, never runs along his forearm (where a hand is undecided)
//     and never goes further into his head or chest than the move's own poses at either end have it.
//   His eight sides turned as the heroes' are (art/sides_more.ts MORE_TURN), his front and back seen as they always were, his moves
//     painted from the four ways his rules turn him to for them.
// @ts-ignore
import { test } from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
import { CHIEF_CARRIES, CHIEF_CARRY, CHIEF_STAND, CLUB_LONG, armRedrawn, chiefArmR } from '../src/art/f9_bosses_sculpt';
import { CHIEF_ARM_INTO, CHIEF_ARM_OUT, CHIEF_MOVES, chiefClubHead, chiefDie, chiefInPlay, chiefRedrawn } from '../src/art/f9_bosses_moves';
import type { ChiefMove } from '../src/art/f9_bosses_moves';
import { CHIEF8_MOVES_OF, CHIEF8_SIDES } from '../src/art/f9_bosses_art';
import { MORE_TURN, MORE_WAY } from '../src/art/sides_more';
import { clearOf, measure, transitions, wristOf } from './chieftain_motion';

const off = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('every blow as it was: his club arm redrawn only on the way into and out of his moves, his club landing where it landed', () => {
  for (const move of Object.keys(CHIEF_MOVES) as ChiefMove[]) {
    const M = CHIEF_MOVES[move];
    const I = CHIEF_ARM_INTO[move];
    const O = CHIEF_ARM_OUT[move];
    // (from where the move's own keys take over to where they hand back: his fist and club exactly as the game has them)
    const from = I.gather ? I.gather.until : I.at;
    for (let t = from; t <= O.at + 1e-9; t += 1 / 60) {
      const p = chiefRedrawn(move, t);
      const q = chiefInPlay(move, t);
      assert.ok(off(p.fistR, q.fistR) < 1e-9, `${move} at ${t.toFixed(2)} s: his fist as it was`);
      assert.ok(off(chiefClubHead(p), chiefClubHead(q)) < 1e-9, `${move} at ${t.toFixed(2)} s: the club where it was`);
    }
    // (every blow inside that, landing as it did; the war cry's blow is thrown open from his gathering, its end the same)
    for (const beat of M.beats) assert.ok(beat.at >= from && beat.at <= O.at, `${move}: its blow at ${beat.at} s in the move's own`);
    for (const [a, b] of M.strikes) {
      if (move === 'warcry' && a > 2) continue;
      assert.ok(b >= from && b <= O.at, `${move}: its strike's end at ${b} s in the move's own`);
      if (!(move === 'warcry' && a === 0.9)) assert.ok(a >= from, `${move}: its strike at ${a} s in the move's own`);
    }
    // (as it begins and as it ends he carries it as redrawn, as he stands)
    const C = CHIEF_CARRIES[CHIEF_CARRY];
    for (const t of [0, M.long]) {
      const p = chiefRedrawn(move, t);
      assert.ok(off(p.fistR, C.fistR) < 1e-9, `${move} at ${t}: his fist carried`);
      assert.ok(off(chiefClubHead({ ...p, hip: [0, 0, 0] }), chiefClubHead({ ...CHIEF_STAND, fistR: C.fistR, clubEnd: C.clubEnd, hip: [0, 0, 0] })) < 1e-6, `${move} at ${t}: his club carried`);
    }
  }
  // (his death: as it was from his knee on)
  for (let t = CHIEF_ARM_INTO.die.at; t < 3; t += 0.05) assert.ok(off(chiefClubHead(chiefRedrawn('die', t)), chiefClubHead(chiefDie(t))) < 1e-9, `death at ${t.toFixed(2)}`);
});

test('carried, his club arm is the redraw\'s: hanging long and open at his side, the club slanting forward and out, its head low', () => {
  const s = chiefRedrawn('idle', 0);
  assert.equal(CHIEF_CARRY, 'low');
  const r = chiefArmR(s);
  // (NOT SCRUNCHED, his word to the first try: his fist far from his shoulder, the arm all but straight)
  assert.ok(off(r.fist, r.top) > 44, `his fist ${off(r.fist, r.top).toFixed(1)} from his shoulder`);
  // (his fist low at his side, by his hip; the club's head before him and out to his right, low over the ground, clear of his foot)
  const head = chiefClubHead(s);
  assert.ok(s.fistR[2] < 40 && s.fistR[1] < -38, `his fist ${s.fistR}`);
  assert.ok(head[0] > 30 && head[1] < -60 && head[2] > 4 && head[2] < 25, `the club's head ${head.map((v) => v.toFixed(1))}`);
  // (nowhere near his head: every point of the club below his belt)
  for (let k = -0.15; k <= 1.0001; k += 0.05) assert.ok(s.fistR[2] + (head[2] - s.fistR[2]) * k < 40);
  // (his hand on his forearm: the club well across it, never along it)
  assert.ok(wristOf(s).across > 45, `the club ${wristOf(s).across.toFixed(0)} degrees off his forearm`);
  // (the redrawn hand's own frame: its knuckles square to the club, its back square to both)
  const d = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  assert.ok(Math.abs(d(r.knuckles, r.club)) < 1e-9 && Math.abs(d(r.back, r.club)) < 1e-9 && Math.abs(d(r.back, r.knuckles)) < 1e-9);
  // (a pose of his stand placed as redrawn by armRedrawn is the carry too, the club as long as it is)
  const a = armRedrawn(CHIEF_STAND);
  assert.ok(off(a.fistR, CHIEF_CARRIES.low.fistR) < 1e-9);
  assert.ok(Math.abs(off(a.clubEnd, a.fistR) - CLUB_LONG) < 1e-9);
});

test('THROUGH EVERY TRANSITION, a frame at a time: no wrist turned over, no club flipped or jumping, nothing through him', () => {
  const lines: string[] = [];
  for (const tr of transitions()) {
    const m = measure(tr);
    lines.push(`${m.name}: hand ${m.handTurn.toFixed(1)}/frame, wrist ${m.wristTurn.toFixed(0)}, club ${m.clubTurn.toFixed(1)}/frame, back ${m.back.toFixed(0)}, across >= ${m.across.toFixed(0)}, clear ${m.clear.toFixed(2)}`);
    // (his hand turns a little a frame: the arm swings, the hand only travels)
    assert.ok(m.handTurn <= 22, `${m.name}: his hand turned ${m.handTurn.toFixed(1)} degrees in a frame`);
    assert.ok(m.rollStep <= 15, `${m.name}: his wrist turned ${m.rollStep.toFixed(1)} degrees in a frame`);
    // (his wrist never turned over: less than 90 degrees round his forearm from where it was, the whole way)
    assert.ok(m.wristTurn < 90, `${m.name}: his wrist turned ${m.wristTurn.toFixed(0)} degrees round his forearm`);
    // (the club: no jump, never swung back the way it came, never along his forearm)
    assert.ok(m.clubTurn <= 20, `${m.name}: the club turned ${m.clubTurn.toFixed(1)} degrees in a frame`);
    assert.ok(m.back < 90, `${m.name}: the club swung back the way it came (${m.back.toFixed(0)} degrees)`);
    assert.ok(m.across >= 25, `${m.name}: the club ${m.across.toFixed(0)} degrees off his forearm`);
    // (no deeper into his head or chest than the poses at either end have it)
    const ends = Math.min(1, clearOf(tr.poses[0]), clearOf(tr.poses[tr.poses.length - 1]));
    assert.ok(m.clear >= ends - 0.02, `${m.name}: the club ${m.clear.toFixed(2)} out of him (its ends ${ends.toFixed(2)})`);
  }
  console.log(lines.join('\n'));
  // (and the club as long as it is, every frame of every transition)
  for (const tr of transitions()) for (const p of tr.poses) assert.ok(Math.abs(off(p.clubEnd, p.fistR) - CLUB_LONG) < 1e-6, tr.name);
});

test('his eight sides turned as the heroes\' are; his moves from the four ways his rules turn him to', () => {
  for (const [side, w] of Object.entries(CHIEF8_SIDES)) {
    const want = MORE_TURN[side as keyof typeof MORE_TURN];
    // (his back seen as it always was, from behind: the same as from in front turned 90)
    const turn = w.view === 'rear' ? 90 + w.turn : w.turn;
    assert.equal(turn, want, side);
    // (his moves from the four ways along the floor's grid: Godot's stoker.gd FRAMES)
    const [fx, fy] = MORE_WAY[side as keyof typeof MORE_WAY];
    assert.equal(w.moves, Math.abs(fx) < 1e-9 || Math.abs(fy) < 1e-9, side);
    if (!w.moves) assert.ok(CHIEF8_SIDES[CHIEF8_MOVES_OF[side as keyof typeof CHIEF8_MOVES_OF]!].moves, `${side}'s moves are another's`);
  }
  assert.equal(CHIEF8_SIDES.front.view, 'front');
  assert.equal(CHIEF8_SIDES.front.turn, 0);
  assert.equal(CHIEF8_SIDES.back.view, 'rear');
});
