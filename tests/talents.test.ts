// THE SKILL TREES (game/talents.ts, TALENTS: on since Version 20.1; TALENTS2, the trees remade, on since his yes of 17 Oct 2026).
// His answers of 8 Oct 2026, 15:16: ten points, one every five levels; big changes and small steps;
// the mage three paths (fire, lightning, frost), the ranger a path with forks like an arrow, the
// warrior's shape ours to find; a few talents that work with words.
//   run: tsx --test tests/talents.test.ts
// @ts-ignore - node typings are not part of this project
import { test } from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
import { Game } from '../src/game/game';
import type { RunSave } from '../src/game/game';
import { TALENTS, TALENTS2, TALENT_EVERY, TALENT_MAX, TALENT_TUNE, TREES, cleanTalents, nextTalentLevel, takeProblem, talentMods, talentName, talentOpen, talentPoints, talentText, talentWord, unlearnProblem } from '../src/game/talents';
import type { TalentDef, TalentFigure } from '../src/game/talents';
import { SWAP_MOVES } from '../src/game/talents';
import { ALL_CLASS_IDS, CLASS_IDS, WORD_IDS } from '../src/game/types';
import type { ClassId } from '../src/game/types';
import { wrapText } from '../src/engine/font';
import { VETERAN } from '../src/game/veteran';
import { seasoned } from './helpers';
import { warriorAsBefore } from './warrior_as_before';

// (the Warrior's old moves, as this file was written for them: tests/warrior_as_before.ts)
warriorAsBefore();

/** With the switch held on (or off) for a while, and as it was again after. */
function held(to: boolean, fn: () => void): void {
  const was = TALENTS.on;
  TALENTS.on = to;
  try {
    fn();
  } finally {
    TALENTS.on = was;
  }
}
const on = (fn: () => void): void => held(true, fn);

/** The Mage's and the Ranger's moves to swap (game/talents.ts SWAP_MOVES) set aside, for what is said of the trees as drafted. */
function swapOff(fn: () => void): void {
  const was = SWAP_MOVES.on;
  SWAP_MOVES.on = false;
  try {
    fn();
  } finally {
    SWAP_MOVES.on = was;
  }
}

test("the game's switch is on, since his word of 10 Oct 2026, 01:55 (Version 20.1)", () => {
  assert.equal(TALENTS.on, true);
});

test('switched off: no talents can be taken, and they add nothing', () => {
  held(false, () => {
    const g = seasoned(new Game('mage', 3), 30);
    assert.equal(g.talentsLeft(), 0);
    assert.notEqual(g.talentProblem('kindling'), null);
    assert.notEqual(g.takeTalent('kindling'), null);
    assert.deepEqual(g.hero.talents, []);
    assert.deepEqual(talentMods('mage', ['kindling']), []);
    // (and a save holds nothing of them)
    assert.equal('talents' in g.save(), false);
  });
});

test('ten points, one at every fifth level', () => {
  assert.equal(TALENT_EVERY, 5);
  assert.equal(TALENT_MAX, 10);
  assert.equal(talentPoints(1), 0);
  assert.equal(talentPoints(4), 0);
  assert.equal(talentPoints(5), 1);
  assert.equal(talentPoints(9), 1);
  assert.equal(talentPoints(10), 2);
  assert.equal(talentPoints(50), 10);
  assert.equal(talentPoints(70), 10);
  assert.equal(nextTalentLevel(1), 5);
  assert.equal(nextTalentLevel(12), 15);
  assert.equal(nextTalentLevel(50), null);
});

test('each class has fifteen talents in a shape of its own, every one reachable, more than the ten points can take', () => {
  // (the trees as drafted, 28 Oct 2026: the Mage's and the Ranger's moves to swap, on since 13 Nov, add stones of their own,
  // tests/swap_moves.test.ts)
  swapOff(() => {
    for (const cls of CLASS_IDS) {
      const tree = TREES[cls];
      assert.equal(tree.cls, cls);
      assert.equal(tree.talents.length, 15, cls);
      const ids = tree.talents.map((t) => t.id);
      assert.equal(new Set(ids).size, ids.length, `${cls}: each id once`);
      for (const t of tree.talents) {
        for (const f of t.from) assert.ok(ids.includes(f), `${cls}: ${t.id} comes from ${f}, which is in the tree`);
        assert.ok(tree.paths.some((p) => p.id === t.path), `${cls}: ${t.id} is on a path of the tree`);
        if (t.word) assert.ok(WORD_IDS.includes(t.word), `${cls}: ${t.id} works with a word of the game`);
      }
      // (every talent can be reached from a place to start)
      const reach = new Set(tree.talents.filter((t) => !t.from.length).map((t) => t.id));
      assert.ok(reach.size >= 1, `${cls}: somewhere to start`);
      for (let n = 0; n < 20; n++) for (const t of tree.talents) if (t.from.some((f) => reach.has(f))) reach.add(t.id);
      assert.equal(reach.size, 15, `${cls}: every talent reachable`);
      // a mix: some big changes, more small steps; and a few that work with words
      const big = tree.talents.filter((t) => t.big).length;
      assert.ok(big >= 4 && big <= 6, `${cls}: ${big} big talents`);
      const worded = tree.talents.filter((t) => t.word).length;
      assert.ok(worded >= 2 && worded <= 4, `${cls}: ${worded} talents that work with words ("a few")`);
      // the figures and the paths' names stand by talents of the tree
      for (const p of tree.paths) assert.ok(ids.includes(p.label.node), `${cls}: ${p.id}'s name by ${p.label.node}`);
      for (const f of tree.figures ?? []) for (const id of figureIds(f)) assert.ok(ids.includes(id), `${cls}: a figure through ${id}`);
    }
  });
});

/** The talents a figure is drawn through. */
function figureIds(f: TalentFigure): string[] {
  if (f.kind === 'sword') return [f.pommel, f.guard, f.tip, ...f.quillons];
  if (f.kind === 'gear') return [f.hub, ...f.ring];
  // (an outline is drawn by its corners, through no talent)
  if (f.kind === 'outline') return [];
  return [...f.ids];
}

test('THE NEW CLASSES\' TREES (28 Oct 2026): fifteen each in his shapes, every one reachable, his paths, his ideas in', () => {
  // (the Brawler's tree as it was, his of 28 Oct: since 25.0 he is the Veteran with a tree of his own (game/talents.ts VETERAN_TREE,
  // on with VETERAN at his yes of 3 Nov 2026), held below; this one is checked with the switch off)
  const was = VETERAN.on;
  VETERAN.on = false;
  try {
  const NEW: readonly ClassId[] = ['warlock', 'tinkerer', 'brawler'];
  for (const cls of NEW) {
    const tree = TREES[cls];
    assert.equal(tree.cls, cls);
    assert.ok(!tree.draft, `${cls}: no longer a draft: every talent made to work, his yes to each in play`);
    assert.deepEqual(tree.talents.filter((t) => !t.works).map((t) => t.id), [], `${cls}: every talent at work`);
    assert.equal(tree.talents.length, 15, cls);
    const ids = tree.talents.map((t) => t.id);
    assert.equal(new Set(ids).size, 15, `${cls}: each id once`);
    // (no id another class's tree has: the game asks after a talent by its id alone)
    for (const other of ALL_CLASS_IDS) if (other !== cls) for (const id of ids) assert.ok(!TREES[other].talents.some((t) => t.id === id), `${cls}: ${id} is not ${other}'s too`);
    for (const t of tree.talents) {
      for (const f of t.from) assert.ok(ids.includes(f), `${cls}: ${t.id} comes from ${f}`);
      assert.ok(tree.paths.some((p) => p.id === t.path), `${cls}: ${t.id} on a path`);
      if (t.word) assert.ok(WORD_IDS.includes(t.word));
      assert.ok(wrapText(t.text, 136 - 10).length <= 6, `${cls}: ${t.id}'s card takes ${wrapText(t.text, 136 - 10).length} lines`);
      assert.ok(t.name.length <= 14, `${cls}: ${t.name} is short`);
    }
    const reach = new Set(tree.talents.filter((t) => !t.from.length).map((t) => t.id));
    for (let n = 0; n < 20; n++) for (const t of tree.talents) if (t.from.some((f) => reach.has(f))) reach.add(t.id);
    assert.equal(reach.size, 15, `${cls}: every talent reachable`);
    const big = tree.talents.filter((t) => t.big).length;
    assert.ok(big >= 4 && big <= 6, `${cls}: ${big} big talents`);
    for (const p of tree.paths) assert.ok(ids.includes(p.label.node));
    for (const f of tree.figures ?? []) for (const id of figureIds(f)) assert.ok(ids.includes(id), `${cls}: a figure through ${id}`);
  }
  const named = (cls: ClassId): string[] => TREES[cls].paths.filter((p) => p.name).map((p) => p.name);
  // his paths: “Man and Demon”; “Vials and Golem”; “One target and Crowd”, renamed at his word (“Speed and Power”)
  assert.deepEqual(named('warlock').sort(), ['DEMON', 'MAN']);
  assert.deepEqual(named('tinkerer').sort(), ['GOLEM', 'VIALS']);
  assert.deepEqual(named('brawler').sort(), ['POWER', 'SPEED']);
  // his shapes: “Claw, gear, fist (Recommended)”
  assert.equal(TREES.warlock.shape, 'a demon’s claw');
  assert.equal(TREES.tinkerer.shape, 'a gear');
  assert.equal(TREES.brawler.shape, 'a fist');
  assert.equal(TREES.tinkerer.square, true, 'the gear laid round');
  // his ideas: the swap to the Contraption; her gold in both paths and the hub; the bigger uppercut, the bleeding body blows, the counter's set-up
  const by = (cls: ClassId, id: string): TalentDef => TREES[cls].talents.find((t) => t.id === id) as TalentDef;
  assert.equal(by('tinkerer', 'contraptions').path, 'vials');
  assert.equal(by('tinkerer', 'fortune').path, 'gold');
  assert.equal(by('tinkerer', 'alchemy').path, 'vials');
  assert.equal(by('tinkerer', 'prospector').path, 'golem');
  assert.ok(by('brawler', 'biguppercut') && by('brawler', 'bleeders') && by('brawler', 'setup'));
  // (the Warlock's two paths and the Brawler's meet in the middle, either way in; the Tinkerer's start from one tooth)
  assert.deepEqual([...by('warlock', 'blazingarm').from].sort(), ['hexchain', 'terribleroar']);
  assert.deepEqual([...by('brawler', 'bobweave').from].sort(), ['bleeders', 'tenderize']);
  assert.deepEqual(TREES.tinkerer.talents.filter((t) => !t.from.length).map((t) => t.id), ['bombsaway']);
  assert.deepEqual([...by('tinkerer', 'growthserum').from].sort(), ['overdrive', 'thebigone']);
  } finally {
    VETERAN.on = was;
  }
});

test('THE BRAWLER AS THE VETERAN (3 Nov 2026): fifteen on his three globes, every one reachable, each id his own, every card fits', () => {
  assert.equal(VETERAN.on, true);
  const tree = TREES.brawler;
  assert.ok(!tree.draft);
  assert.deepEqual(tree.talents.filter((t) => !t.works).map((t) => t.id), [], 'every talent at work');
  assert.equal(tree.talents.length, 15);
  const ids = tree.talents.map((t) => t.id);
  assert.equal(new Set(ids).size, 15);
  for (const other of ALL_CLASS_IDS) if (other !== 'brawler') for (const id of ids) assert.ok(!TREES[other].talents.some((t) => t.id === id), `${id} is not ${other}'s too`);
  for (const t of tree.talents) {
    for (const f of t.from) assert.ok(ids.includes(f), `${t.id} comes from ${f}`);
    assert.ok(tree.paths.some((p) => p.id === t.path), `${t.id} on a path`);
    if (t.word) assert.ok(WORD_IDS.includes(t.word));
    assert.ok(wrapText(t.text, 136 - 10).length <= 6, `${t.id}'s card takes ${wrapText(t.text, 136 - 10).length} lines`);
    assert.ok(t.name.length <= 14, `${t.name} is short`);
  }
  const reach = new Set(tree.talents.filter((t) => !t.from.length).map((t) => t.id));
  for (let n = 0; n < 20; n++) for (const t of tree.talents) if (t.from.some((f) => reach.has(f))) reach.add(t.id);
  assert.equal(reach.size, 15, 'every talent reachable');
});

test('the shapes: the mage three paths of five from her rune; the arrow two feathers to start from; the swords two pommels and a crossing that is both', () => {
  // (the trees as drafted, 28 Oct 2026: the Mage's and the Ranger's moves to swap, on since 13 Nov, add stones of their own,
  // tests/swap_moves.test.ts)
  swapOff(() => {
    const mage = TREES.mage;
    assert.ok(mage.root, 'her rune');
    for (const path of ['fire', 'lightning', 'frost']) {
      const ts = mage.talents.filter((t) => t.path === path);
      assert.equal(ts.length, 5, path);
      assert.equal(ts.filter((t) => !t.from.length).length, 1, `${path} starts at her rune`);
      assert.ok(ts[ts.length - 1].big, `${path} ends in a big talent`);
    }
    const ranger = TREES.ranger;
    assert.deepEqual(ranger.talents.filter((t) => !t.from.length).map((t) => t.id).sort(), ['fleet', 'keeneye']);
    const point = ranger.talents.find((t) => t.id === 'farsight')!;
    assert.deepEqual([...point.from].sort(), ['hail', 'minefield', 'piercing'], "the arrow's barbs and middle meet at its point");
    const warrior = TREES.warrior;
    assert.deepEqual(warrior.talents.filter((t) => !t.from.length).map((t) => t.id).sort(), ['honededge', 'thickskin']);
    const cross = warrior.talents.find((t) => t.id === 'earthshaker')!;
    assert.deepEqual([...cross.from].sort(), ['bulwark', 'drilledleap'], 'the crossing is reached from either sword');
    // (past the crossing, either sword's tip)
    assert.equal(talentOpen('warrior', ['honededge', 'cadence', 'drilledleap', 'earthshaker'], 'thorns'), true);
    assert.equal(talentOpen('warrior', ['honededge', 'cadence', 'drilledleap', 'earthshaker'], 'giantslayer'), true);
  });
});

test('a talent is taken with a point, once, after one that leads to it', () => {
  assert.equal(takeProblem('mage', 4, [], 'kindling'), 'Next point at level 5');
  assert.equal(takeProblem('mage', 5, [], 'kindling'), null);
  assert.equal(takeProblem('mage', 5, [], 'searing'), 'Take one joined to it first');
  assert.equal(takeProblem('mage', 10, ['kindling'], 'searing'), null);
  assert.equal(takeProblem('mage', 10, ['kindling'], 'kindling'), 'Taken');
  assert.equal(takeProblem('mage', 50, ['kindling', 'searing', 'flamewarp', 'fuel', 'inferno', 'charged', 'forking', 'stormwarp', 'overload', 'stormcaller'], 'bittercold'), 'No points left');
  assert.equal(takeProblem('ranger', 50, [], 'fleet'), null);
  assert.equal(takeProblem('ranger', 50, [], 'keeneye'), null);
  assert.equal(takeProblem('ranger', 50, ['fleet', 'steadyaim'], 'quickdraw'), null, 'the nock is a way onto the shaft');
  assert.equal(takeProblem('warrior', 50, [], 'mage-talent'), 'No such talent');
});

test('with the switch on: the game takes a talent, and a step that is a number adds to the hero (the first trees, TALENTS2 off)', () => {
  const was2 = TALENTS2.on;
  TALENTS2.on = false;
  try {
    on(() => {
    const g = seasoned(new Game('mage', 3), 10);
    assert.equal(g.talentsLeft(), 2);
    const before = g.hero.d.stats.firePct;
    const evs: string[] = [];
    assert.equal(g.takeTalent('searing'), 'Take one joined to it first');
    assert.equal(g.takeTalent('kindling'), null);
    for (const e of g.events) if (e.t === 'talent') evs.push(e.id);
    assert.deepEqual(evs, ['kindling']);
    assert.equal(g.hero.d.stats.firePct, before + 25);
    assert.equal(g.talentsLeft(), 1);
    assert.equal(g.takeTalent('charged'), null);
    assert.equal(g.talentsLeft(), 0);
    assert.equal(g.takeTalent('searing'), 'Next point at level 15');
    const w = seasoned(new Game('warrior', 4), 5);
    const dmg = w.hero.d.stats.dmgPct;
    assert.equal(w.takeTalent('honededge'), null);
    assert.equal(w.hero.d.stats.dmgPct, dmg + 15);
    });
  } finally {
    TALENTS2.on = was2;
  }
});

test('THE TREES REMADE (TALENTS2, on with his yes of 17 Oct): a remade talent is no longer a number, and its card says what it does now', () => {
  assert.equal(TALENTS2.on, true);
  on(() => {
    const g = seasoned(new Game('mage', 3), 10);
    const before = g.hero.d.stats.firePct;
    assert.equal(g.takeTalent('kindling'), null);
    assert.equal(g.hero.d.stats.firePct, before, 'Kindling adds no fire damage now');
    const w = seasoned(new Game('warrior', 4), 5);
    const dmg = w.hero.d.stats.dmgPct;
    const life = w.hero.d.maxLife;
    assert.equal(w.takeTalent('thickskin'), null);
    assert.equal(w.hero.d.maxLife, life, 'Thick Skin adds no life now');
    assert.equal(w.hero.d.stats.dmgPct, dmg);
  });
  // (the cards: 32 remade, as the page he saw has them; two renamed; Hearth works with no word)
  const all = (CLASS_IDS as readonly ClassId[]).flatMap((c) => TREES[c].talents);
  assert.equal(all.filter((t) => t.now).length, 32);
  const by = (id: string): TalentDef => all.find((t) => t.id === id) as TalentDef;
  assert.equal(talentName(by('fuel')), 'Hearth');
  assert.equal(talentName(by('piercing')), 'Ricochet');
  assert.equal(talentWord(by('fuel')), undefined);
  assert.equal(talentWord(by('venom')), 'poison');
  assert.equal(talentText(by('footwork')), 'Every kill makes Lunge ready again at once.');
  assert.equal(talentText(by('masterstroke')), 'Every fourth hit you land is a certain critical.', 'a kept one as it was');
});

test('saved and restored with the hero; an old or damaged list is made safe', () => {
  on(() => {
    const g = seasoned(new Game('ranger', 5), 20);
    for (const id of ['keeneye', 'venom', 'quickdraw', 'longshot']) assert.equal(g.takeTalent(id), null);
    const s = g.save();
    assert.deepEqual(s.talents, ['keeneye', 'venom', 'quickdraw', 'longshot']);
    const back = Game.restore(JSON.parse(JSON.stringify(s)) as RunSave);
    assert.deepEqual(back.hero.talents, ['keeneye', 'venom', 'quickdraw', 'longshot']);
    assert.equal(back.hero.d.stats.critChance, g.hero.d.stats.critChance);
    // a save from before: none
    const old = { ...s } as Partial<RunSave>;
    delete old.talents;
    assert.deepEqual(Game.restore(old as RunSave).hero.talents, []);
  });
  // (damaged: another class's, twice, out of order, more than the level gives)
  assert.deepEqual(cleanTalents('ranger', 20, ['kindling', 'keeneye', 'keeneye', 'quickdraw', 'venom', 'quickdraw', 'longshot', 'lightstep']), ['keeneye', 'venom', 'quickdraw', 'longshot']);
  assert.deepEqual(cleanTalents('ranger', 20, 'nonsense'), []);
});

test("every talent's words fit its card in a few lines, in plain words", () => {
  for (const cls of CLASS_IDS as readonly ClassId[]) {
    for (const t of TREES[cls].talents) {
      // (the first cards in four lines, five since TAP and HOLD are in capitals (his pick, 29 Nov 2026: “Make them all HOLD
      // (Recommended)”; Spear's words take five; the Godot card is as tall as its words: talents_page.gd draw_card); the remade
      // ones, his words as he saw them, TALENTS2, in six at most)
      const lines = wrapText(t.text, 136 - 10);
      assert.ok(lines.length <= 5, `${cls}: ${t.id} takes ${lines.length} lines`);
      assert.ok(t.name.length <= 14, `${cls}: ${t.name} is short`);
      if (t.now) {
        assert.ok(wrapText(t.now.text, 136 - 10).length <= 6, `${cls}: ${t.id}'s new card takes ${wrapText(t.now.text, 136 - 10).length} lines`);
        assert.ok((t.now.name ?? t.name).length <= 14, `${cls}: ${t.now.name} is short`);
      }
    }
  }
});

test('undoing a talent: in town, for gold, and only one that nothing taken hangs on alone', () => {
  // (the tree: what may be undone)
  assert.equal(unlearnProblem('mage', ['kindling', 'searing'], 'searing'), null, 'the last of a path');
  assert.equal(unlearnProblem('mage', ['kindling', 'searing'], 'kindling'), 'Undo the ones after it first');
  assert.equal(unlearnProblem('mage', ['kindling'], 'charged'), 'Not taken');
  // two ways onto the arrow's shaft: either feather may go while the other holds it
  assert.equal(unlearnProblem('ranger', ['fleet', 'windrunner', 'keeneye', 'venom', 'quickdraw'], 'venom'), null);
  assert.equal(unlearnProblem('ranger', ['fleet', 'windrunner', 'quickdraw'], 'windrunner'), 'Undo the ones after it first');
  on(() => {
    const g = seasoned(new Game('mage', 3), 10);
    assert.equal(g.takeTalent('kindling'), null);
    assert.equal(g.takeTalent('searing'), null);
    assert.equal(g.level.town, true, 'a new run begins in town');
    assert.equal(g.unlearnPrice(), TALENT_TUNE.unlearnPerLevel * 10);
    g.hero.gold = 0;
    assert.equal(g.unlearnTalent('searing'), `Needs ${g.unlearnPrice()} gold`);
    g.hero.gold = 1000;
    assert.equal(g.unlearnTalent('kindling'), 'Undo the ones after it first');
    assert.equal(g.unlearnTalent('searing'), null);
    assert.deepEqual(g.hero.talents, ['kindling']);
    assert.equal(g.hero.gold, 1000 - TALENT_TUNE.unlearnPerLevel * 10);
    assert.equal(g.talentsLeft(), 1, 'the point back to spend');
    // out of town: not there
    g.enterDungeon();
    assert.equal(g.unlearnTalent('kindling'), 'Undone in town only');
  });
});
