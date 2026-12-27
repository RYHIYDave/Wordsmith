# The Broken Tusk: the way to the Troll Chieftain (the plan)

The page is `the_way.jpg`: the map, four stills out of the running game, who lives there, what there is to find. The map is the place's own engine's, in the true measure (`src/art/troll_way*.ts`,
`tools/troll_way_look.ts`), the hall in it as it stands. The place is no longer a sketch: it is baked and walked on behind `--chiefjungle=1` (off). This file has what the page has no room for.

## The idea in three lines
- **He has walked here.** No arrow, no light, no sign: one lane, trodden by one troll, his prints in it, each as long as a man is tall. They grow fresher from room to room.
- **Everything on the way is something he did or something he ignores**: a bone, a tree bitten through, a tusk left in a stone; and the hunters, who live off what he leaves.
- **The stair is climbed, not told**: the hall lies five heads of a hero higher than the ford. In the game's rules all of it is flat, so every sign on the landings lies where it should.

## Room by room, in tiles
| | room | large | free of things in the middle | what it asks of the player |
|---|---|---|---|---|
| 1 | The Ford | 29 by 20, the river 8 to 9 across | the ford itself | look: one of the stones has eyes. On the stones nothing slows him |
| 2 | The High Grass | 26 by 21 | all of it; five flat stones, his lane | get out of the grass, fight on bare ground |
| 3 | The Hunters' Camp | 23 by 20 | 13 across | lure them under the log, cut the rope |
| 4 | The Stair | three landings, 21, 20 and 18 broad, 8 to 10 deep | nearly all; heads and walls along the back only | the great crowd; the monkeys above first |
| | the ways between | 10, 12 and 8 long, 4 broad | all | a breath, and one thing he has done |
| 5 | his hall | as it is | as it is | |

2,076 tiles to walk on, the hall in it (290). Tracks, in the order one meets them: mossed prints with a frog in one; the gnawed bone; the lane through the grass; the tree bitten through; water running
into the prints; the stone with his tusk; on the last landing they steam.

## Who comes where (to be measured with a middling hand; these are what I begin with)
| | packs | crowd |
|---|---|---|
| 1 | 5 finbacks on the far bank, 4 centipedes under the reeds; the old turtle asleep | none |
| 2 | nobody one sees | finbacks: 12 at once, about 26 in all, first two fins, then from three sides |
| 3 | 3 hunters at the bench, then 2 hunters and a brute with 5 centipedes from the well | none |
| 4 | on each landing 3 or 4 monkeys on the heads and walls | centipedes, finbacks and brutes up from behind and down from above: 20 at once, about 45 in all; a hunter on each side of the last flight |
| street | nobody | |

## Things that need rules of their own
- **The high grass** hides what is lower than a sail, and shows everything that moves in it: it bends. A finback in it circles, a fin and a wake; on bare ground (lane, stones) it is half as quick.
- **The logs** (two): the rope is struck, the log swings through its lane twice, whoever stands there is hit, monsters three times as hard as heroes. After that it hangs.
- **The net under leaves** (one): whoever walks over it hangs for two seconds; monsters too.
- **The monkeys' seats**: on heads and walls nobody can go. A shot, a thrown thing or a blow against the stone under them brings them down; on the ground they are three blows' worth.

## What it costs, measured
`trollcity.solid` 0.64 -> 2.9 MB (the hall's file, now with the whole way in it), `way.solid` 0.10 MB (the grass, the river). In memory at once 5.4 MB for the place, the hall alone 5.4 before.
So the release grows by 2.4 MB before the four beasts. Floor 9 as it is today (the pinewood) weighs 8.5 MB; whether it goes when this stays is not mine to say.

## In which order I go on
1. The four beasts, standing. An answer.
2. Meanwhile the place: what moves in it (the logs, the net, frog, fishes, dragonflies, smoke and steam), the chests, what is solid, a walk through all of it as a film.
3. After the yes: the beasts in motion, the packs and the two crowds, measured; one film of the whole way into his arrival.

## Where the brief and the game differ
- The game's table counts the centipede (`crawler`) as medium, not small, as it does the brute; the bannerman has no size of his own there. I take the brute for the troll, and give the centipede the small
  size on this level only.

## Where it stands (26 December)

- The level plays from portal to portal behind `--chiefjungle=1`, off; on the test page it is the row "The trolls' jungle", which brings the portal and the crowds with it.
- The place: `src/art/troll_way*.ts`, laid with the hall by `tools/troll_city_files.ts`, baked by `tools/godot_solid.ts trollcity`; what no picture can ever show is left out (`citySeen`). Its rooms are of the kind `crowd`: no rift opens there.
- Who lives there: `src/art/troll_way_beasts.ts` and `troll_way_clips.ts`, baked by `tools/troll_way_beasts_bake.ts`; how they fight: `godot/scripts/junglefolk/`; who stands where and which crowd comes where: `way_folk.gd`.
- To look at it: `--only=trollway --chiefjungle=1 --what=` stills, walk, folk, page, long, gate (`godot/scripts/check_troll_way.gd`); a whole level by itself: `MORE=--chiefjungle=1 tools/portal_whole.sh <dir> <level> tusk`.
- The Chieftain, twelve fights a hand, Warrior, Ranger and Mage (fell in): level 6: 0 middling, 0 who never dodges; 8: 0 and 1; 9: 2 and 3, with his blows at 0.85 there 2 and 2 of twenty four; 10: 0 and 2; 12: 0 and 0; 18: 0 and 0. No blow over 29.1 of 100. That one number is `OWN_NUMBER` in `portal_run.gd`.
