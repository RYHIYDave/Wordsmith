# THE JUNGLE: HIS THREE THINGS

One helper, effort high. Branch: `feat/jungle-three`, from `04d323840ac1a6597816189d16cb61db5ea215b4` (the joined game with the jungle in it: art/jungle-way's last commit; read its message, and those of 251e18d75 and 691bceba4).

The owner saw the page of the four beasts and the film of the level this morning, 26 December, and wrote: “The centipedes need a color change, the monkeys cant throw things from the wall they need to be killable, and we need enemy life bars above their heads.  Just little red ones.  Besides that it’s awesome”. So the level has his yes; these three are what is left. Nothing else of it is changed.

## 1. The centipedes: black and orange
He picked the colours from a page of three: a black-green shell, orange legs, an orange-red head. They stand in `docs/audit/2026-12-26/briefs/centipede_jungle.json` beside this page: old colour, new colour. The near-black seams between shell and legs become a deep tone of their own there too (he does not want black outlines any more).
Only in the jungle (`crawler` as the level lays it, small and large, its death and what is left of it too). In every other level the centipede stays violet. If the game reads its pictures by a list of colours (`ink.gd`), this is a second list and no new picture; otherwise the smallest way that costs next to no memory.

## 2. The monkeys come down
They may still sit on the stone heads and walls when he comes up the stair, laughing and pointing: it looks good. But FROM UP THERE NOTHING IS THROWN ANY MORE. Whoever stands with a sword in his hand must be able to kill every one of them.
- He comes within about seven tiles: one after the other they leap down in an arc (paint the leap if there is no picture of it: crouch, stretched out in the air, landing on all fours; 10 to 14 pictures, in all four directions), never on top of him.
- On the ground: it keeps four to six tiles off, squats, throws what it holds (as it does now, same harm, two at a time at the most), then scampers to another spot beside or behind the others. Only where he can walk too, with no wall and no water between, never back up.
- He comes within two tiles: ONE hop away, two and a half tiles at the most, then it stops and pants for more than a second: there he has it. Hit, it sits dazed as it does now.
- A monkey shot off its seat by an arrow still tumbles down as now.
Proof: the playing hand clears the whole stair with the Warrior, the Brawler and the Gladiator, three times each: every monkey dead, none ever out of reach for more than four seconds, and he does not lose more life on the stair than before.

## 3. Little red life bars, in the WHOLE game
He picked from two pictures: the bar pops up over an enemy at his first hit and STAYS until it is dead (today it goes out after four seconds: monster.gd `BAR_FOR`). Whoever is whole wears none.
- The crowds' small ones have none at all today (rabble.gd: "NO BAR"): they get one too. All bars of a crowd in ONE drawing, not a node each; measure what it costs with a hundred on the floor.
- "Just little red ones": all red, no orange any more; 16 dots wide and 2 high in a thin dark frame, 20 for one with a name, 24 for the largest; the names stay as they are. Healed to the full: it goes out. Dead: it goes with the last blow (his word of 7 December: “Some health bars are persisting after the enemy is dead”). Always over the figure's own head (bars_by_figure.gd), in the crowd too, also while it leaps.
- A boss keeps his bar at the screen's edge and has none over his head; his small helpers have them.
- IN OUR FILMS THEY ARE SEEN FROM NOW ON: `bare_film.gd` hides everything over a head; the small red bars are taken out of that. (They were hidden in the film he saw; that is why he missed them.)
- On for everybody, no switch on the test page; `--redbars=0` = as before, for us.

## The film
45 to 60 seconds, bare, true fight, Warrior: the centipedes of the ford, the stair with the monkeys coming down, a crowd with its bars. Beside it six pictures at the phone's size. Look at them yourself first: at the size of a phone, can you see who is hurt? Do the bars hide a face or a sign? Does a monkey ever stand where he cannot go?

## Reports
"THE JUNGLE: HIS THREE" with the film, the pictures, the proof of part 2 and the cost of the bars. Take the newest feat/join-26-dec in before the end, so that it can be joined at once. Then end your turn; my answer comes as a message.
