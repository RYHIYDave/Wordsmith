// THE TROLL CHIEFTAIN REDRAWN (art/f9_bosses_sculpt.ts ChiefLook, art/f9_bosses_art.ts makeWarchiefArt8; behind Godot's
// act1/warchief.gd CHIEFTAIN_REDRAW, off; the queue's redraw-the-troll-chieftain-arm-and-more-facings). Light: no picture painted.
//   His club arm moves only where he carries his club: in every blow it is where it always was, so his club lands where it always
//     landed (his rules' CHIEF_LANDS and Godot's warchief.gd LANDS stand).
//   Carried, it is the redraw's own (CHIEF_CARRY; his words to the first try's pictures: “It does read that it’s resting on his
//     shoulder.  It looks weird.  All scrunched up.”): his arm hanging long and open at his side, the club trailing down behind him.
//   His eight sides turned as the heroes' are (art/sides_more.ts MORE_TURN), his front and back seen as they always were, his moves
//     painted from the four ways his rules turn him to for them.
// @ts-ignore
import { test } from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
import { CHIEF_CARRIES, CHIEF_CARRY, CHIEF_CARRY2, CHIEF_STAND, armRedrawn, carryOf } from '../src/art/f9_bosses_sculpt';
import { CHIEF_ARM_FADE, CHIEF_MOVES, chiefArmAt, chiefClubHead, chiefDie, chiefInPlay, chiefReel, chiefStill, chiefWalk } from '../src/art/f9_bosses_moves';
import type { ChiefMove } from '../src/art/f9_bosses_moves';
import { CHIEF8_MOVES_OF, CHIEF8_SIDES } from '../src/art/f9_bosses_art';
import { MORE_TURN, MORE_WAY } from '../src/art/sides_more';

const off = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('his club arm is redrawn only where he carries the club: every blow as it was, his club landing where it landed', () => {
  for (const move of Object.keys(CHIEF_MOVES) as ChiefMove[]) {
    const M = CHIEF_MOVES[move];
    for (const [a, b] of M.strikes) {
      for (let t = a - 0.05; t <= b + 0.05; t += 1 / 60) {
        const p = { ...chiefInPlay(move, t), carry: chiefArmAt(move, t) };
        assert.equal(carryOf(p), 0, `${move} at ${t.toFixed(2)} s: his arm as it was`);
        assert.ok(off(chiefClubHead(armRedrawn(p)), chiefClubHead(p)) < 1e-9, `${move} at ${t.toFixed(2)} s: the club where it was`);
      }
    }
    for (const beat of M.beats) assert.equal(chiefArmAt(move, beat.at), 0, `${move}: its blow landing as it did`);
    // (as it begins and as it ends he carries it as redrawn, as he stands)
    assert.equal(chiefArmAt(move, 0), 1, `${move}: begun as he stands`);
    assert.equal(chiefArmAt(move, M.long), 1, `${move}: ended as he stands`);
    assert.equal(CHIEF_ARM_FADE[move].long, M.long, move);
  }
});

test('carried, his club arm is the redraw\'s: his arm hanging long and open, the club trailing down behind him, clear of his head', () => {
  const s = armRedrawn(CHIEF_STAND);
  assert.deepEqual(s.fistR, CHIEF_CARRY2.fistR);
  assert.deepEqual(s.clubEnd, CHIEF_CARRY2.clubEnd);
  assert.equal(CHIEF_CARRY, 'trail');
  // (NOT SCRUNCHED, his word to the first try: his fist far from his shoulder, the arm all but straight; the first try's folded)
  const shoulder = [1, -31, 78];
  assert.ok(off(s.fistR, shoulder) > 44, `his fist ${off(s.fistR, shoulder).toFixed(1)} from his shoulder`);
  assert.ok(off(CHIEF_CARRIES.tucked.fistR, shoulder) < 25);
  // (his fist low at his side, by his thigh, out to his right; the club's head behind him, low over the ground, further out)
  const head = chiefClubHead(s);
  assert.ok(s.fistR[2] < 40 && s.fistR[1] < -35 && Math.abs(s.fistR[0]) < 15, `his fist ${s.fistR}`);
  assert.ok(head[0] < -20 && head[1] < s.fistR[1] && head[2] < 15 && head[2] > 0, `the club's head ${head.map((v) => v.toFixed(1))}`);
  // (nowhere near his head: every point of the club, handle to head, below his belt)
  for (let k = -0.15; k <= 1.0001; k += 0.05) {
    const p = s.fistR.map((v, i) => v + (head[i] - v) * k);
    assert.ok(p[2] < 40, `the club at ${k.toFixed(2)} of its length: ${p.map((v) => v.toFixed(0))}`);
  }
  // (each carry offered for the pictures whole: a fist his arm reaches, an elbow's bend)
  for (const [name, c] of Object.entries(CHIEF_CARRIES)) assert.ok(off(c.fistR, shoulder) < 53.5 && Math.hypot(...c.elbow) > 0.5, name);
  // (his stand, walk and struck all carry it so, all the way round)
  for (let t = 0; t < 2; t += 0.05) {
    assert.ok(carryOf(chiefStill(t)) > 0.95, `standing at ${t.toFixed(2)}`);
    assert.ok(carryOf(chiefWalk(t)) > 0.95, `walking at ${t.toFixed(2)}`);
  }
  for (let t = 0; t <= 0.3; t += 0.05) assert.ok(carryOf(chiefReel(t)) > 0.95, `struck at ${t.toFixed(2)}`);
  // (and it eases in and out of every move, never jumping: from one sixtieth of a second to the next, his fist goes no more than a few lengths)
  for (const move of Object.keys(CHIEF_MOVES) as ChiefMove[]) {
    for (let t = 0; t < CHIEF_MOVES[move].long; t += 1 / 60) {
      const a = armRedrawn({ ...chiefInPlay(move, t), carry: chiefArmAt(move, t) });
      const b = armRedrawn({ ...chiefInPlay(move, t + 1 / 60), carry: chiefArmAt(move, t + 1 / 60) });
      const o = chiefInPlay(move, t);
      const p = chiefInPlay(move, t + 1 / 60);
      // (no more than it moved before, and a little)
      assert.ok(off(a.fistR, b.fistR) <= off(o.fistR, p.fistR) + 1.5, `${move} at ${t.toFixed(2)}: his fist ${off(a.fistR, b.fistR).toFixed(2)}`);
      assert.ok(off(a.clubEnd, b.clubEnd) <= off(o.clubEnd, p.clubEnd) + 4, `${move} at ${t.toFixed(2)}: his club ${off(a.clubEnd, b.clubEnd).toFixed(2)}`);
    }
  }
  // (his death: thrown back out of it, never in it again)
  assert.equal(chiefArmAt('die', 0), 1);
  for (let t = 0.2; t < 3; t += 0.05) assert.equal(carryOf({ ...chiefDie(t), carry: chiefArmAt('die', t) }), 0);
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
