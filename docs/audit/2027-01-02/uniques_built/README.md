# The uniques of the Assassin, the Spellslinger and the Cleric, built (2 January 2027)
Branch feat/uniques-three, from main b88f3f4e1. Everything is behind one switch that is off: `newuniques` (`--newuniques=1`; static var ON in godot/scripts/heroes/new_uniques.gd).
TO TURN THEM ON, after the owner's yes: the word `"newuniques=1"` into `everything_on.gd` ON, one line.

- The pictures: sheet.png. The films: assassin.mp4, spellslinger.mp4, cleric.mp4 (the names stand under the picture).
- What each is, whose numbers it has, what its card says: godot/scripts/heroes/new_uniques.gd. What each does: heroes/assassin_own.gd, spellslinger_own.gd, cleric_own.gd (each with its numbers in N).
  What one sees: the `_own_look.gd` beside each. The pictures are painted by src/art/items_new_uniques.ts: tools/new_uniques_icons.ts, then .py.
- The check: `--only=newuniques --newuniques=1 --cls=<hero> --part=urules` (the rules) and `--part=finds` (the drops, the pictures, a save). The strength: tools/new_uniques_strength.py. A film: tools/first/newuniques_film.sh.

They are pieces like all other uniques: of the pool, from floor 2, as often, only for their hero. A piece has the numbers of an older unique of its slot; weapons, the amulet and the gloves have a line or
two more, so that each is as good a piece as a good rare one before what it does.
