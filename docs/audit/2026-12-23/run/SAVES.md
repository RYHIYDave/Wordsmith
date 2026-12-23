# The saves, every row (`tools/run_saves_check.py <dir>`, `--only=runsaves`)

Each is a save as the live game writes it, opened with RUN on and played on a little; then what that left is opened with RUN off. In every row the
stash is whole, and nothing of the hero is lost or changed (the whole of his run is compared, key by key; only his town's `visit` and the kept floor
are left out, and `caved`, which the live game itself sets for a hero past floor 1).

| Row | The save | With RUN on | Then with RUN off |
|---|---|---|---|
| town_normal | Normal, in town, floor 8 next | town; told once; down to 8; he falls: the question | town, a Normal hero; the waypoint to 8; a fall wakes him |
| town_hardcore | Hardcore, in town, floor 13 next | the same, told that he always had one life; the word itself nowhere | town, a Hardcore hero as before |
| mid_floor | Normal, saved in the middle of floor 8 | town (the live game keeps no floor: it opens in town too); told; down to 8 | town; the waypoint to 8 |
| floor1_normal | Normal, floor 1 begun, its stairs fallen | floor 1, told nothing; a fall there still wakes him; its boss down, home: told | town, Normal; the waypoint to 2 |
| floor1_hardcore | the same, Hardcore | floor 1; a fall there: the question; home: told | town, Hardcore |
| before_boss | Hardcore, floor 20 reached | camp; told; down to 20 | camp; the waypoint to 20 |
| endless | Normal, Endless 14, depth 1 | the Rim; told; floor 34, as hard as it was; he falls, rises with half his life, once; home; floor 35 a step harder | the Rim, Endless 15, depth 1 |
| endless_delved | Hardcore, Endless 9, depth 4 | the Rim; floor 29, as hard as his depth was (x2.36, finds of 30) | the Rim, Endless 9, depth 4 |
| bottom_open | Normal, Endless 6, the landing open | at the bottom of the shaft he may rise once, and not again by going up and down | the Rim, the landing open |
| bird_lost | Hardcore, 19 beaten, a piece of the songbird left behind | the tower is not shut to him: floor 20; no line of the songbird | camp, as before |
| several | a Warrior in play, a Mage (Hardcore), a Ranger (Endless 3) | each card his own floor by name, no word of how he is played | all kept |
| dead | no hero in play, a Mage beside | no CONTINUE; the Mage kept; a new hero, told nothing, floor 1 before him | the new hero, Normal |

A save on the question (closed as he lay fallen) opens on the question with RUN on (`tools/one_run_check.sh`, steps 3 to 5). With RUN off the live
game knows nothing of it: he is in town, alive. That is the one way in which going back gives something.
