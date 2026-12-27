# Hurt: the game stops and shows the potion

`the_moment_it_stops.png`: straight from the game, level 1, a crowd's own blow has taken the hero under half (65 of 129). 2556 x 1179; the lowest three rows are black, the game's picture is 1176 high there.

The lesson: `godot/scripts/potion_lesson.gd`. Its check: `check_potion_lesson.gd`, `--only=potionlesson --potionlesson=1 --part=play | again | hands | screens | picture`
(headless with `--ptgp=1.333`; `again` in the same user folder after `play`; `hands` with `--heroes=warrior,mage,...`). In every other check the lesson is off.

`joined_the_moment_it_stops.png`: the same moment after the join with the third update of 27 December (the smaller life number; level and gold no longer in the corner).
