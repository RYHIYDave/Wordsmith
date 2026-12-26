# The joining of 26 December

Branch `feat/join-26-dec`, from c2b706119. Everything new is off until the hidden test page turns it on.

## What is in, and from which commit

| piece | commit |
|---|---|
| Rook Prince | 9cf0a15ae |
| Queen of Glass | 8e0976ebf |
| Physician, nobody stuck | cd35f094d |
| Rat King | d00ec1d21 |
| Eye in the swamp | 09a1cd99d |
| Final boss | 2b9fa7840 |
| Crier | b8a2bdcca |
| Chieftain in his jungle | 80635a194 |
| signs by the foes' cards | 9f6a75d21, 3c93ddc82 |
| title screen | d38e6f199 |
| Cannoneer's hand | 5c0771eee |
| Tinkerer's dragons | 58fc404f0 |
| Assassin's lunge | 24206f4fc |
| Gunslinger's paint | 0ece93fd2 |
| portal | 44a471bad |
| the new way to play (portal run), its music, its runedust | 4da342265, a35d163eb, 2d8b1e355, 61bf66c21, e57335372 |
| the Necromancer designed new | 6479fbfcd (her own card mend and her three found scythes, up to d8a0affa3, not yet) |
| wind, fog and dark, four of them (the Queen's Eclipse; the final boss's gale, steam, avalanche) | 7331a9f7b |
| the Ranger's six animals painted anew (on the page with the new paint) | 819a4375f |
| the Demon whole and steady | a5ffeedf2, 277b15f91, 784a0c8d9 (picked one by one) |

Today's fight stays for five: Fleshmancer, Cantor, the pair, the Mist Wolf, the Censor. Their unfinished sheets are left
out of the packs by `tools/waiting_files.py` (run it again whenever `DONE` in `anew.gd` changes).

Wind, fog and dark have no row: they are on wherever the new Carrion Queen and the new final boss are on (`--windanew=0`: as they were). The fumes are the old ones.

## What was mended while joining

- Floor 6: no more see-through blocks; carts, trestles and blocks stand whole.
- Floor 13: the grey squares on the ground were the shade of the scarecrows' hems, baked as if they stood on it.
- The Queen of Glass says no line at all, in either of her fights.
- The Chieftain's new fight and hall go on only from the boss list; floor 9 keeps today's.
- The eye's stone: the low kerb stones keep a small solid foot, so nobody is held up by them.
- The Crier's crack was drawn from the wrong layer (257 errors a fight); it draws nothing there now, the look is the same.

- A shot now strikes the small one of a crowd that is pressed to a wall's foot. An arrow needs more room than a rat, and ended just before it: whoever shoots could shoot at it for ever. Only a crowd's
  small ones, so nothing of it with the row off.
- The line under a place's name (hero's level) was gone in the old menus since the portal run came in, ALSO WITH EVERYTHING OFF: it was drawn on another layer. Now the same as live, dot for dot.
- The dancers' shards of glass (floors 17, 18, 20): thousands of errors a floor where a shard was nearly flat; none now, the look is the same.
- Level 16: the light of the Princess's entrance had a hard square rim over the lawn; three feathers made a Z.
- The checks' own hands: one that shoots looks at whom his arrow meets in a crowd; the daily floor's hand knows the causeway of floor 10; the portal's knows the last hall.

## Holds for everybody, the page's rows off too

- Three names: the Drowned Mill (floor 13), the Silent Hall (floor 15), the Keeper of the Heads (its monster).
- Nobody is laid or called up in a wall any more.
- The Queen of Glass says no line as she comes.

## What was played

Whole fights without a screen, a middling hand, Warrior and Ranger each: all won, no script error. Average length:
Prince 56 s, Crier 54 s, eye 87 s, Chieftain in the jungle 68 s, final boss 112 s; Queen, Rat King, Physician won too.

Whole floors with everything on, the Warrior: 10, 11, 12, 14, 17, 18: every foe down, the boss down, nowhere stuck. The Ranger: 10, 12 and 14 the same (12 in 782 s, the Warrior 437).
On 11, 17 and 18 the Ranger was not played to the end: the test's hand stood still, shooting at one behind a corner. Two causes were mended on the way (below), and floor 12, where he had stood still
too, was then won. On floor 18 the first crowd of 175 fell in 77 s after that.

The new way to play, everything on, the Warrior by a hand that can be hurt and can fall: levels 1 to 5 won without a fall, 15 (today's Censor) and 20 (the Moth) too.
Level 10 (the eye) and level 25 (the final boss) begin and end cleanly; the hand lost both, twice fallen. Level 5 brings today's Fleshmancer.
A new hero from the first minute to level 6, the next hero after him, the app closed and opened at every step, five old saves, the lesson of the first burn, the test page: 0 wrong.

A save written by the live build, opened by this one with everything off: all 11 things read back as they were written.

The boss list, everything on, out of the exported pack: 24 fights begun and left, 109 lines, 0 wrong.

Everything off against the build before, floors 1 to 3, 6, 10, 12, 14 to 18: the same dot for dot, but for marks that blink or turn
(Rat King, 0.2 to 0.4 %; the Stoker's ring, 0.1 to 0.2 %; one picture of one run stood a frame apart while the ground shook, and was the same dot for dot in the next) and the Queen of Glass's line, which is gone on purpose.

Nobody stuck on floors 2, 10 and 14: 33 counts, all whole.

The stranger in town has his three lines. Three places in the town's talk are still empty (the armourer's line at the first burn, the wordsmith's in the camp and at the Rim): nothing is shown there.

The hawk, the snake and the fox beside the new Ranger, in play: looked at, they are of one brush with him. "Lasting Keeper of the Heads" fits over his head.

Once more on the final code (10:30 to 10:42 UTC): every script loads (1273), first minutes, first burn, deal and saves 70 lines 0 wrong, the test page 0 wrong, the live save read back; and out of the exported pack, everything on,
a new Ranger from the first minute through levels 1 to 3 and the next hero after him: 21 lines, 0 wrong.

## Not checked

No phone and no ear. The six waiting fights bring 66 MB back when they are finished.

# THE NEXT UPDATE (begun 26 December, 11:00 UTC; `main` is at b846db545, which is the first tree with the Necromancer's seat shut)

| piece | commit |
|---|---|
| ONE TOWN: home is the first town at every level (`HOME := 1` in portal_run.gd) | f8176feec |
| NO WAITING between town and level, on with the run (`--portalahead=0`: off) | 596eb45b2 to 5fe920e09 |
| the Necromancer's three scythes (her seat stays shut, her files stay out of the packs) | 3769a4576 |
| 18 figures, the turrets, the dragons and the desert's nine without black lines | 187ad4fd4 |

Mended here:
- Level 17 was nearly black from its first step with the new boss fights on: the dark of the Prince's fight waits now till the hero is in his hall.
- Over a crowd: three names, ten numbers, three MISS at most; RELOADING and TAP HIM over everything (crowd_words.gd; `--crowdwords=0`: as it was).
- Level 14: the thin pipe that hung in the air is gone.
- ALSO WITH EVERYTHING OFF: the cracks in the rock where the Carrion Queen lands were not to be seen in the packed app.
- The jungle's street is laid in pieces like every other place (`await super`).

The figures without black lines have no switch. SEEN WITH EVERYTHING OFF TOO (found by laying floors 1 to 20 with every row off and reading what the game loads): floor 2's wall climber; the three of the
breach on floor 4 (its dead, its fleshmancer, its golem); two thrown things, the runaway horse in the garden and the Order's knife. All the others are seen only with a row of the page on, or not yet anywhere
(the desert's nine).

For good, after every join: `python3 tools/waiting_files.py --check` and `python3 tools/raw_lists.py` (a list of 200 KB and more is packed away as the game is built; a script that reads it raw gets
nothing, in the app alone).


## Added in the afternoon (everything is to be simply on when one opens the game; `feat/nothing-old` does that and comes in last)

| piece | commit |
|---|---|
| the Cantor's new fight | 85910ee29 |
| the free roll | 2c10d8b13 |
| the talent trees, their start | 4a690cd35, 320ff3369, e68e415a1 |
| the trolls' jungle as a level of the run (card 21, `tusk`), red bars | 7cc346b7f |
| the Fleshmancer's new fight | f2ef69e65 |
| the Mist Wolf's new fight; his standing and his fog | 36e77f269, 6c1479e1c |
| the Last Mooring as a level (card 23, `mooring`), the anchor's smash | c8f33a4f9, d4ac9e0cf |
| the Necromancer's way home, her knights; her seat is open (13 heroes) | 9a0dff9ca, e1ed6f361 |
| the way through the portal, one flight | 2dd46b4f0, 5f4ea26b8 |

THE MIST WOLF IS MET IN "FIGHT A BOSS" ONLY. A level of the run is one place; his hunt has two (the wood and the lake), with its own saving and its own way home. That is more than half an hour's work and is not made.
Level 9 no longer fights the Chieftain anywhere but in his jungle.

Mended here: the shore is laid in pieces like every other place (it asked for its floor before that lay); two checks knew a fight by the wrong hero's entrance.

FOUND BY PLAYING OUT OF THE PACKED APP (17:00 UTC), everything on:
- in the jungle the folk of the way never came, with an error: their numbers were read from a file that is left out of the app. Mended (66a7396ae). Every other file a script names in words is in the app.
- the boss list has no Stoker (floor 3 is the shore then) and no Hollow Stag (floor 9 is the jungle). Mended on `feat/nothing-old` (bc623f948), comes with it.
Levels 1 to 3 by the Warrior out of the pack: 21 lines, 0 wrong.

# EVERYTHING ON (the evening of 26 December; on `main` 5c946cb5c, whose mends are in)

| piece | commit |
|---|---|
| the trees' titles | 48ac982cc, 6f391a679 |
| the giant centipede in all its moves, two colours | 89972cd9d, 4728dad71 |
| the Ranger and the Mage in all their moves | 41c604d4b |
| the Necromancer's knights, three mends | 0a0c6f6a4 |
| the Fleshmancer's last hand (it dies where it is) | 94c393690 |
| the afternoon's mend of `main` | 5c946cb5c |
| EVERYTHING ON, the old things out of the packs | feat/nothing-old, 7563586c3 |

After a join now, all of them: `tools/waiting_files.py`, `tools/old_files.py`, `tools/held_files.py` (each with `--check`), `tools/raw_lists.py`, `tools/roll_order.py`.
THE FIRST CHECK OF ALL: `tools/test_page_finger.py <dir> <hero> [--seen]`: a new game with nothing but a finger, from NEW GAME to the end of the second talk.

## The Fleshmancer at level 5: how hard he is (18:10 to 18:30 UTC; nothing of him was changed)

Four times twelve fights: Warrior, Mage, Ranger, Gladiator, three each, without a screen; hero level 8 (the level select's for floor 5), no talents. A fall ends the fight; the rise is not counted.

| hand | hero | won | length, mean (from, to) | flasks in all | worst blow, of life and shield |
|---|---|---|---|---|---|
| middling, sees his signs | the portal's (`--fair=5`: Flame on the first move) | 12 of 12 | 54 s (38, 79) | 1 | 29% |
| careless, sees nothing coming | the portal's | 12 of 12 | 51 s (33, 60) | 8 | 30% |
| middling, sees his signs | no word on any move | 12 of 12 | 95 s (80, 107) | 2 | 29% |
| the old check's hand | the portal's | 12 of 12 | 52 s (38, 62) | | |

- The five fights of the afternoon, four of them lost, had BOTH faults at once: the hand of his old fight, blind to the signs of the new one, AND a hero with no word on any move. With either one put right he is beaten every time.
- FOR LATER: with one word on the first move he is too easy and too short (about 50 s; a big boss is meant to last 95 to 120 s, and the careless hand to lose 3 to 5 of 12). Without a word his length is right.
- `tools/new_fights.sh ... deadly fleshmancer` plays him with his own check and the portal's hero now.
