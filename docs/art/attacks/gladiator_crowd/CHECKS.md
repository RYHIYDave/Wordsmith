# The Gladiator, the crowd arms him: what was asked before drawing, and the cards

**THE FILM OF THE WHOLE: `docs/audit/2026-12-26/heroes-first/gladiator/15_whole.mp4`, a still of each move in `15_whole/`.** What is in the game and how it was checked: at the foot of this file.

Of part A, before anything was in the game: `docs/audit/2026-12-26/heroes-first/gladiator/14_weapons_1.jpg` to `_3.jpg`; the bare film `14_weapons_bare.mp4` (he still throws his sword up in them: since then it goes into a loop at his hip). Each move has its `force.json` and `CARD.txt` in its own folder here.
Made again: `npx tsx tools/first/gladiator_crowd_force.ts`; he flows: `npx tsx tools/first/gladiator_flow.ts`.

**2.1 The move is the owner's pick.** “Mix up your attacks and the crowd goes wild and throws him an arena weapon: a net, a trident or a spiked chain. He catches it, and your next hold is that weapon.” The taps: stab, slash, shield
bash, long lunging thrust; with two swords four cuts.

**2.2 The real action, the real target.**
- TRIDENT: a javelin thrower. Left foot out, the arm drawn back over the shoulder, off the back toe, flat. Target: a man's breast, 2.6 tiles ahead and on through to 9.
- CHAIN: a carter's whip, then a man at a rope. Drawn round behind him, one lash half round ahead at knee height, both hands on it and back with his weight. Target: knees at up to 5 tiles.
- NET: a fisherman's cast. Off the shoulder, once round over the head, let go tall on the front foot. Target: a group 3 to 6 tiles off. Not carded (not asked for).
- TAPS: as they were (`../gladiator_first`).

**2.3 Class.** Trident NEW (a throw: measured up to where it leaves his hand). Chain HEAVY. Stab, lunge, both driven in NEW (thrust); the bash NEW (shield); the slashes QUICK.

**2.4 Exceptions.** None.

**2.5 What it replaces.** Each tap against the same blow as it was in 6163c56d0: no number smaller.

**Where a blow of a chain starts.** At the picture in which the one before it landed (4.4: a hit with no start of its own). The chain is one movement now, its wind-up begins there. Counted from the first picture of its own list
instead (eight before the hit), the wind-up row of blows two to four would fail: most of the wind-up lies in the list before. To be ruled on.

**The lash.** The ball's path and its fastest step are the chain's length, not his arm's: they say little. What the body does (0.68 of his height; the bar with its notch 0.48) is the number to read.

---

# In the game (behind his switch, `--heroesfirst=gladiator`)

Rules `godot/scripts/first/gladiator_kit.gd` (its numbers: `A`), looks `gladiator_look.gd` and `gladiator_arena.gd`, texts `heroes/six.gd` FIRST and `heroes/tree_gladiator.gd` FIRST.
On his yes: his name into `IN` of `godot/scripts/first/first.gd`.

**Strength over a minute, before and now** (in blows of 100%; tap and hold, no swipe, no words, no talents; now with the net that never lies over him: the crowd and the shield against one are the middle of five runs, 353 to 397, 521 to 554 and 84 to 90, the rest one run):

| | crowd | one medium enemy | boss |
|---|---|---|---|
| sword and shield | 384, now 375 | 90, now 89 | 82, now 82 |
| two swords | 553, now 538 | 114, now 122 | 110, now 112 |

**Talents, before and now.** Two of them changed for the crowd's weapons; the rest are as they were and work with each weapon.

| talent | before | now |
|---|---|---|
| Encore, now Curtain Call | After a Showstopper with full favour, you keep 33% favour. | After you hit with a weapon from the crowd, you win 33% favour. |
| Unmoved | With sword and shield, you take 25% less damage while your favour is full. | With sword and shield, you take 25% less damage while you carry a weapon from the crowd. |

Texts that changed besides: Thrust and Twin Cut (another attack than the last one is stylish; the crowd's throw) and Showstopper (the three weapons, a sentence each; its button is new: his hand round the shaft of a trident, `tools/heroes6_buttons.py` caught). The card of Showstopper: each weapon on a line of its own, the salute last. It does not tell that the net reaches 6m, nor that a boss is slowed and not held: left out to keep it short. No unique and no lesson speaks of favour or of Showstopper.

**Readings of the order.**
- The salute: the next hit wins a third of the favour, once between two weapons; a second salute before the next weapon makes the next hit stylish, as before. Otherwise saluting over and over would beat fighting.
- Favour is seen in cyan on the griffin of his shield and along his blades. His mane stays red (no hair turning cyan).
- His own net never lies over him: its middle comes down at least its own radius before him, wherever he has run while it flew; who stands right at his body, before him or at his side, is caught by its near rim, who stands behind him is not. Thrown up the picture it is painted behind him, on the floor always under his feet.
- A blow he takes still costs him 3 favour, as before: struck a lot, he sees few weapons.

**Checks** (all with `--only=heroes6 --heroes6=1 --heroesfirst=gladiator --cls=gladiator`, and `--part=` as named; add `--kind=qgolem`: with a rubbling for its foe, which wakes and strikes back, lines on favour go red; `hands` and `movecards` want a window):
- `crowdarms`: favour, the throw (standing, in a run, in the first and third blow; never one twice running), net, trident, chain, and eight pairs of words with each weapon, both ways: 0 wrong.
- `minute`: the table above. `talents`: 22 lines, 0 wrong; with a rubbling for its foe line 17 is red, with the old rules too. (It waits for the net to land now: the three lines that look at the net were red from the day its wind-up was set, 1f137f372, until this was mended.) `hands` (the finger test): 6 lines, 0 wrong. `movecards`: 6 lines, 0 wrong, both ways, on six screens from 960 by 540 to 1334 by 750 of the game's own dots, bare and with a word in every slot: no card leaves a line of its text off.
- Before an update, both 0 fail: `python3 tools/say_what_happens.py`; `--only=noit --part=says --heroes6=1 --heroesfirst=gladiator`.
- `rules`: 27 lines; 0, 1 or 2 red from run to run, and the same lines with the code of the day before. Lines 6 and 7: the test's foe is a rubbling then, which wakes and is about to strike, and a hit on one about to strike is stylish.
  Line 23 (the swipe and hold on one alone): scatters with the old rules too (723% and 843% for 1084% in two runs of four; with the new 241% now and then). Why is not known. Neither is his new rules; neither was mended.
- `--only=firstcheck --of=gladiator --heroes6=1`: 9 of 10. Line 5: his second and third blow land at pictures 34 and 61 of his own clock; before, at 35 and 63. The picture now holds for a moment at each hit and his clock stands still meanwhile; counted in pictures as seen they
  land at 36 and 65, a little later than before. What he does over a minute is in the table.
- Force cards: 12 of 12 pass. He flows: all but one under 0.167 of his height from picture to picture; the catch in a run with two swords 0.172.
- Memory: 5.7 MB of pictures held after his moves with sword and shield, 8.9 MB with two swords. His folder is 27 MB on disk.
- `tools/pack_pictures.py --names`: 7791 sheets, 0 wrong.

**The film again:** `tools/first/gladiator_film.sh` (the parts: `tap+net`, `trident+chain+tap two`, `crowd`, `large`). In it the enemies do him no harm, and the order of the weapons and the filling of the favour are set for the film.
