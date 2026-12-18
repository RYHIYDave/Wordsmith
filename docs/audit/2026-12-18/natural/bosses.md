NATURAL BOSSES: 28 figures looked at; 25 follow the rule; 1 breaks it (0 plain at a glance); 2 doubtful

# The natural check, part BOSSES (18 Dec 2026)

The rule: Movement 11 of the art rulebook, added today at his word ("Held the natural way. A figure stands, holds, carries and
aims the way a real body would. Nothing is turned toward the player just so it shows; what a natural pose hides stays hidden.").
The ask: “Run a check on all art to see if it follows the new rule”.

What was looked at: every boss and champion in the game as it is on main (0a446b77), from its baked sheets in `godot/assets`,
every painted side. The Guardian is left out (he is being redrawn). Nothing in the game is changed: documents and pictures
only.

How:
- `make_review.py` makes a review grid per figure, which I looked at, every one. Each row is one painted side, named in plain
  words; each column is one move, at its blow (about half way) or its first frame for standing and walking.
- Where something looked off, `make_sheets.py` and a zoom at 4 to 6 times cut that frame from every side, and I looked again.
- The colossus is drawn from the one view its arena shows (its groups in `godot/assets/colossus`). I laid out its pictures,
  the first and middle frame of each group, and looked at them.
- Figures painted from four or eight sides are shown truly from each, never mirrored, since FACINGS is on. Figures painted from
  two sides are shown from the front or the back, and mirrored when they face left.

## Every figure

| Figure | Holds or carries | Moves and sides looked at | Verdict | The fault, and its frames | How plain |
| --- | --- | --- | --- | --- | --- |
| The Warden (`warden`) | a spiked mace; a raised hammer and torch in his heavy blow; a staff in summon and lockdown | all 8 moves, both sides (facing you, from behind) | **BREAKS** | The mace changes hands between his two sides. Facing you it hangs at the picture's right: his LEFT hand. From behind it is again at the picture's right: his RIGHT hand. The same in every move (standing, walking, the blows, summon, lockdown). | SEEN IF YOU LOOK |
| The troll chieftain, old (`chieftain`) | a club; a banner on a pole on his back | all 5 moves, both sides | DOUBTFUL | The club is in his right hand both ways. But the banner's pole stands a little to the picture's left in both views, so between facing you and from behind it moves from his right shoulder to his left. | ONLY CLOSE UP |
| The golem queen (`gqueen`) | a tall mirror she steps into and out of (glassIn, glassOut) | all 9 moves, 8 sides | DOUBTFUL | The mirror keeps the same turn on the screen whichever way she faces. In the sides where she is turned right its glass faces you, even when she faces you, so it stands behind her. Where she is turned left you see only its back, and she is hidden behind it. | SEEN IF YOU LOOK |
| The warped runesmith (`wsboss`) | a tall staff, riding a beast | all 19 moves, 8 sides | FOLLOWS | His staff is in the same hand from every side. | |
| The quarry boss (`qgolem`) | nothing; a boulder thrown | all 9 moves, 2 sides | FOLLOWS | | |
| The quarry boss, four sides (`qgolem4`) | a boulder held overhead to throw | all 9 moves, 4 sides | FOLLOWS | | |
| The troll chieftain, redrawn (`chief4`) | a club on his shoulder; a banner | all 5 moves, 4 sides | FOLLOWS | | |
| The war chief (`warchief`) | a club | all 8 moves, 2 sides | FOLLOWS | His club is in his right hand both ways. | |
| The war chief, eight sides (`warchief8`) | a club | all 8 moves, 8 sides | FOLLOWS | | |
| The princess (`princess`) | nothing held; a horse in her ride | all 11 moves, 8 sides | FOLLOWS | | |
| The prince (`prince`) | a rapier | all 12 moves, 8 sides; standing looked at at 6 times | FOLLOWS | His rapier is in his right hand from every side, held forward (hidden from behind, as it should be), his off hand raised as a fencer's. | |
| The queen (`queen`) | nothing (a great bird) | all 11 moves, 9 sides | FOLLOWS | | |
| The king (`gking`), his second (`gking_1`) and third (`gking_2`) forms | a sword; the third form empty-handed | all moves, 8 sides each | FOLLOWS | His sword is in his right hand from every side; hidden where his body hides it. | |
| The horror of the Hush (`hshape`) | nothing | all 11 moves, 4 sides | FOLLOWS | | |
| The moth (`moth`) | nothing | all 12 moves, 8 sides | FOLLOWS | Its wings are edge-on from the front, their eyed tops shown from behind, as a moth's are. | |
| The Chained One (`chained`, `chained1`, `chained2`) | a ball on a chain, dragged | all moves, 8 sides each; standing looked at at 3 times | FOLLOWS | The ball trails behind him from every side: hidden behind him when he faces you, below him from behind, off his far side when side-on. | |
| The rat king (`ratking`) | nothing | all 9 moves, 9 sides | FOLLOWS | | |
| The fleshmancer (`fleshmancer`) | a skull staff; a flame in his other hand | all 12 moves, 8 sides | FOLLOWS | His staff is in his right hand from every side. | |
| The amalgam (`amalgam`) | nothing | all 11 moves, 9 sides | FOLLOWS | Its mouth shows only from the sides it faces. | |
| The climber (`climber8`) | hooks | all 11 moves, 8 sides | FOLLOWS | | |
| The man in irons (`irons8`) | irons | all 6 moves, 8 sides | FOLLOWS | | |
| The turnkey (`turnkey8`) | a club | all 6 moves, 8 sides | FOLLOWS | | |
| The skeleton champion (`champion`) | a sword | all 6 moves, 5 sides (his own true back in place of the mirrored one) | FOLLOWS | | |
| The colossus (`godot/assets/colossus`) | nothing (a maw with an eye on a stalk) | every group, the first and middle frame; one view | FOLLOWS | Its eye turns to look at the hero, as an eye does. | |

That is 24 rows and 28 figures: the king's three forms and the Chained One's three are each counted as three figures (each
is its own baked sheet), shown here in one row each.

## The breaks and doubts, worst first

1. **The Warden: his mace changes hands** (BREAKS; SEEN IF YOU LOOK).
   - What: in every move, facing you, the mace hangs at the picture's right, from his left hand. From behind it is again at the
     picture's right, now from his right hand. As he turns from coming at you to going away, the mace stays on the same side
     of the screen and so jumps from one hand to the other. Mirrored for the left-facing sides, it swaps again.
   - A real body: the same hand both ways. If it is his right hand, facing you the mace hangs at the picture's left, and from
     behind at the picture's right.
   - Flip or painting of its own: the Warden is painted from TWO sides, each a painting of its own (no true back:
     `warden.json` has no `trueBack`). The game shows the other two by FLIPPING them (`baked_figure.gd` side_of: a
     two-sided figure is mirrored when it faces left). So, as the game shows him:
     - facing you, turned right: his own front painting; the mace in his LEFT hand;
     - from behind, turned right: his own back painting; the mace in his RIGHT hand;
     - facing you, turned left: the front painting FLIPPED; the mace in his RIGHT hand;
     - from behind, turned left: the back painting FLIPPED; the mace in his LEFT hand.

     The fault is in the two paintings themselves (their hands differ), not in the flipping. Whichever of the two is mended,
     the flips follow it; the flips still swap the hand between his right-facing and left-facing sides, as every two-sided
     figure's do.
   - Pictures: `bosses/warden.png` (every move, both sides) and `bosses/warden_fault_4x.png` (standing, both sides, 4 times).
     Also `bosses/warden_swing_4x.png` (his swing's wind-up, both sides, 4 times).
2. **The golem queen: her mirror is turned to the screen, not to her** (DOUBTFUL; SEEN IF YOU LOOK).
   - What: in glassIn and glassOut the tall mirror keeps one turn on the screen whatever way she faces. Facing you turned right
     and side-on facing right, its glass faces you, and she stands in front of it, facing you. Facing you turned left, side-on
     facing left and from behind turned left, you see its plain back, and she is hidden behind it.
   - A real body: the mirror she steps into stands in her path, before her, its glass to her. From the sides where she faces
     you, you would see its back, with her stepping into it away from you; from behind, its glass beyond her.
   - Doubtful, not broken: if she steps back into a mirror behind her, the right-turned sides are natural and the left-turned
     ones are the odd ones out.
   - Pictures: `bosses/gqueen.png` and `bosses/gqueen_fault_4x.png` (glassIn, frame 20, all eight sides, 4 times).
3. **The old troll chieftain: his back banner changes shoulder** (DOUBTFUL; ONLY CLOSE UP).
   - What: the banner's pole stands a little to the picture's left both facing you and from behind, so it is at his right
     shoulder facing you and at his left from behind. The club is right (his right hand both ways).
   - A real body: the pole stays on the one shoulder, or on his spine (then in the middle both ways).
   - Flip or painting of its own: two sides, each a painting of its own, and the game flips them for the left-facing sides.
     Facing you, turned right (his own front): the banner at his RIGHT shoulder. From behind, turned right (his own back): at
     his LEFT. The flips (facing you, turned left; from behind, turned left) put it at his left and his right.
   - Pictures: `bosses/chieftain.png` and `bosses/chieftain_fault_4x.png`.

## Contact sheets of every boss that holds or carries something

For spot-checking the ones that pass as well: `bosses/<figure>.png`, or `<figure>_1of2.png` and `_2of2.png` where the sheet
is wide. Each has one row per painted side; across it, the standing frame at the game's own size, then at 3 times the first
frame of standing, the walk's first and middle frames, and of each other move its first frame, about a third in, about the
middle, and its end.

The warped runesmith (`wsboss`), the quarry boss (`qgolem`, `qgolem4`), the troll chieftain (`chief4`, `chieftain`), the war
chief (`warchief`, `warchief8`), the prince, the golem queen (`gqueen`), the king (`gking`, `gking_1`), the Chained One
(`chained`, `chained1`, `chained2`), the fleshmancer, the climber (`climber8`), the man in irons (`irons8`), the turnkey
(`turnkey8`), the skeleton champion and the Warden.

Those that hold nothing have no sheet here: the princess, the queen, the king's third form, the Hush horror, the moth, the
rat king, the amalgam, the colossus.

## Not this check, seen in passing

The warped runesmith's eight sides come in four pairs of the same pictures: "facing you" is the same as "facing you, turned
right", "side-on, facing left" as "facing you, turned left", and so on. He is truly painted from four sides, not eight.
