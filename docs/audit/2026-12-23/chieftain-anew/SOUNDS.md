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

## Without a piece of their own

- `chief_turf`: a blow lost in his turf, a sheaf of it cut off: soft, dull, short, no metal in it. About three in four of all blows on him, so it must bear being heard often. Now `chief_plants` at -9 dB, at most every 0.3 s.
- `chief_bare`: a blow that lands whole on his bare hide: a wet, heavy slap, larger than any other blow on him. Now the game's own blow alone.
- `chief_gives`: the ground gives round the roots before the tree comes, 0.6 s. Now it goes under in the beginning of `chief_uproots`.
- `chief_tree_rolls`: the thrown tree rolls on through the grass, half a second. Now nothing after `chief_tree_lands`.
