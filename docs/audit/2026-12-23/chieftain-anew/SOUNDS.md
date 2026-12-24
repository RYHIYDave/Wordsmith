# The Troll Chieftain anew: his sounds, and what has none of its own yet

His twenty-one pieces (`godot/assets/sound/chief_*.mp3`) play at the level they were made at (0 dB) and at their own pitch, the game's own small change of it (up to 4%) kept: `SOUNDS` in `godot/scripts/act1/chief_anew_fight.gd`. When each is heard:

| piece | when |
|---|---|
| chief_swipe | the tree goes round |
| chief_slam | he comes down: the somersault; and as he comes in, alone (-0.4 dB) |
| chief_rush | he sets off |
| chief_curls | he draws himself in; and as he comes in, his first stir (-0.9 dB) |
| chief_rolls | he rolls; under chief_crash it goes down in 0.08 s |
| chief_crash | he meets what does not give |
| chief_wood_breaks | a palisade, a hide, a thrown tree breaks |
| chief_plants | his own tree driven in |
| chief_uproots | begun 1.06 s before the tree is out |
| chief_throws, chief_tree_lands | the tree leaves his hands; it comes down |
| chief_bites | each bite |
| chief_meat_gone | the haunch struck out of his hand; and as it strikes the grass, twice, at -6 and -12 dB |
| chief_roars | the fury. `boss_roar` is not heard from him any more |
| chief_furrow | the ground torn open under him (the hill, the fury), at most once in two seconds |

`troll_hurt` at most once in nine seconds, 3 dB lower, only for a blow that lands whole.

## The four that had none, and his end (24 December; docs/audit/2026-12-24/chieftain-end/)

| piece | when |
|---|---|
| chief_turf | a blow lost in his turf; three takes by turns, at most every 0.3 s |
| chief_bare | a blow that lands whole on his bare hide, UNDER the game's own, at most every 1.2 s; three takes by turns |
| chief_gives | 0.6 s before the tree is out |
| chief_tree_rolls | 0.45 s after chief_tree_lands |
| chief_end_first, chief_end_second | his two steps back, 0.15 and 0.65 s after the last blow (made as chief_end_step_1 and _2: renamed, so that they are heard in that order and not dealt by turns) |
| chief_end_pine | 0.9 s: his hand on the pine, or he on his own tree; it gives at 1.52 |
| chief_end_sits, chief_end_breath, chief_end_settles | 2.3, 3.1 and 4.1 s. troll_death is not heard with his new end |
