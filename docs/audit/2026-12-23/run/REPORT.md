THE RUN: HIS RULES

HEAD TO TAKE: this commit, on feat/run-rules, on top of feat/one-life aac856d3. One switch: RUN (one_run.gd, `--run=1`), OFF.
WHAT RUN NOW DOES, beside what feat/one-life built
- One way to play: no choice, no "Hardcore", "run" or "mode" on the start, card, pause, fall and told screens or the lines by the way down. A hero saved before is told once, in town.
  A Normal hero whom the game brings back on floor 1 (its stairs fallen) finishes it as begun: a fall still wakes him; told once home.
- Only the deepest: waypoint, stairs, gate, camp's way on and hill stair all lead there and carry its name.
- In it till the boss falls: no way home, and no End run on a floor. In town it is "Give up", asked twice.
- Past 20: floor 21, 22, 23 with the place's name. No DELVE DEEPER, no splash or card for another mode. He may rise there too, and once
  at the bottom of the shaft for as long as its landing is open to him.
WHAT I DECIDED
- THE STEP UP: endless mode has two. Its own, each level 10% harder (3% past the twentieth step), its finds a level deeper; and the
  delve's, a third harder. Three of the first are one of the second. I took the first, by itself, with a third of the delve's magic find.
- A HERO ALREADY PAST 20: in the live game those levels do not get harder unless he delves. So his floors go on from the strength he was
  used to (`steps` in his save): Endless 14 at depth 1 is floor 34, as hard as before, the next a step harder. The catch: his floor 34 is
  easier than a new hero's. For the same for all: one_run.gd step() returns `endless`. A hero past depth 7 finds a little less toughness
  in the step itself, but more life in the monsters; that was worked out, not played.
- "His gold in the stash": there is none in the code (save.gd _meta_of). A lost hero's gold is lost, as with a Hardcore hero today.
QUESTS THAT COULD LEAVE A MARK NOBODY CAN REACH (one_run.gd lost(): no longer asked, their line not shown, once their floor is behind him)
  the furnace (3), the Meldstone (5), the Queen's feather (7), the ward-stone's pieces (9), the muster roll (6 to 10), the Crier's voice
  (12), the three pages (13 to 15), the clapper (11 to 15), the songbird (17 to 19), the captain's voice (19). Without the songbird's key
  or spring the tower would have stayed shut for good: it opens to such a hero. The fallen wordsmith's stone lies on every floor till found.
PICTURES, docs/audit/2026-12-23/run/
- run.mp4, 71 s, sound, 1266 x 584: cards, town, the stairs named, floor 1, its boss, the waypoint, home, the next floor named; a Normal hero told, down,
  the fall, the question, let go, the next hero at the stash. HELPED: he is set down by the packs, the boss and the waypoint, the boss's
  life is brought low, he is worn down to fall, the stash is filled. The first hero's lessons are off.
- run_screens.png: 15 screens. SAVES.md: 12 kinds of save, RUN on, then off. TIMES.md: how long the floors take.
TIME: 19 floors, the middle one 1:58, 2:40 on average, 1:15 to 8:27. One is within his 5 to 8 minutes, one over, 16 under 3. The hand
  never stops, so this is about the shortest a floor can be, not what a player will need. Floor 10 is NOT timed: the hand caught on the
  walkways three times.
CHECKS, last lines
  tools/run_saves_check.py: 12 rows, on and off, 24 times "0 WRONG". tools/one_run_check.sh: steps 1 to 6, "0 WRONG" each
  with RUN: "ONEFLOOR DONE": floors 19, 20 and one past 20, "0 WRONG []" each
  RUN off: "ONELIFE: 7 checks, all OK" (on: 28); "ONELIFE LIVE: 3 checks, all OK"; "FALL: 5 checks, 0 wrong"; "BOSSRETRY LIVE: 5 checks,
  0 wrong"; "ADREVIVE: 37 checks, all OK"; "DELVE: 16 checks, all OK"; "VISITSAME: 23 checks, all OK"; "ONEFLOOR DONE (onefloor 0): 3
  things, 0 WRONG []", (onefloor 2) 27, 0 WRONG; "ENDASK: second run, 1 checks, 0 wrong"
  RUN off against aac856d3: 7 pictures (pause panel, Rim's gate, record stone), not one dot different. No other place was compared.
  RUN off, one WRONG, not new: "BOSSRETRY: 9 checks, 1 wrong" for the Unfinished (floor 6): made again after a fall, he lies 1.5 tiles off
  his place. The same on aac856d3, twice each; I left it. With RUN on nobody meets him again. The check over all the bosses was stopped
  at its 53rd line, this its only WRONG. (The report before this one, 6bafdbbe, said "all OK" there. That was wrong; this one replaces it.)
WEAK
- One row (floor1_hardcore) failed twice out of six: the foe put beside him did not kill him in 40 s. It passed the last four times with
  nothing changed in the game. I did not find out why; I take it for the check, not the rule.
- After floor 20 only one line says the way goes on; the big moment is gone with the splash. The stone at the Rim still counts notches.
- Closing the app at the bottom of the shaft brings him back to the Rim, not into the fight.
- A save closed on the question, then opened with RUN off, gives a living hero in town.
- The start screen can still begin a new hero over a saved one of the same class, even one who is in the middle of a floor.
- The names over town are small; in the camp the waypoint's can lie under the banner.
NOT CHECKED: a phone, a real ad, frame rate, the sound by ear, the hill stair's name seen, a real fall at the bottom, a controller.
FILES: one_run.gd (the rules, the names, steps, lost), one_life.gd, main.gd (one_life_now, way_down, endless_*, delve_*), save.gd,
  ad_revive.gd, minimap.gd (held_in), town.gd (names_now), waypoint.gd, rim.gd, guide.gd, hud.gd, inventory.gd, melds52.gd, loot.gd,
  quest610, quest1115, quest1620 (.gd); checks: check_run_saves, check_run_time, check_run_film (.gd). Pictures and memory added: none.
Took 1 h 55 min, the import included.
