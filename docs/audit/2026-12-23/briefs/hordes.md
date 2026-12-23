THE HORDE: the way to the boss is a crowd
=========================================
Base: feat/run-rules 6bafdbbe982169a2512ddb3535967e7d30404b35 (one floor is one run, one life, one rise a floor). Your branch: feat/hordes. Switch HORDES (`--hordes=1`), OFF; meant to run together with `--run=1`.

WHAT THE OWNER WANTS
- The game is no row of bosses. The floor itself is the horde and the boss caps it: a hero who has built himself for it mows through great crowds of weak little monsters the whole way down.
- His picks: the hordes "Grow floor by floor" (floor 1 stays the gentle lesson). A floor from town back to town takes "5 to 8 minutes".
- The first twenty floors kill seldom; but a fallen hero is lost, and may rise only once a floor.
- No monster has more life than today to make things last. More to mow, not more to chew.

WHERE IT STANDS (docs/audit/2026-12-23/run/TIMES.md on your base, measured with godot/scripts/check_run_time.gd): a middling hand that never stops is through most floors in 1:15 to 2:56; floors 3, 4 and 5 take 8:27, 6:40 and 4:22, because something
must be fetched there. The floors hold 100 to 470 monsters, but on the straight way he meets only 40 to 300, in packs of today's kind.

WHAT WE WANT
1. THE RABBLE: a second kind of foe beside today's packs. Small, many, weak: each falls to ONE ordinary blow of a hero of the floor's level; no name, no bar, no words of its own; a crumb of experience and gold each. (The floor's whole sum of experience,
   gold and finds stays what it is today: what the rabble gives is taken from the packs.)
   - THEY COME FROM SOMEWHERE ONE CAN SEE: up out of graves and grates, out of cell doors, over a wall, out of the wood, round the corner in a stream. Never out of nothing, never unseen within three tiles of his back.
   - THEY MOVE AS A CROWD: they stream round pillars, jostle, close round him, some hang back, some run when the rest are dead.
   - THEY DIE WELL: that is the whole joy of it. A sweep sends ten flying the way of the blow, into others, over edges; a hole is torn in the crowd where it landed; their falls start one to four frames apart, never ten alike at once. The great blow of
     a hero built for crowds is a moment one shows a friend.
   - WHO: each floor's own lightest folk. No new painting in this job: use the figures there are (never a figure scaled up or down) and list in your report which floors have none that fits, so that they can be painted.
2. THEY GROW FLOOR BY FLOOR. Floor 1: today's floor and one single small crowd of eight or so, near its end. Floors 2 to 5: crowds of 15 to 30, four to six on the way. 6 to 10: 30 to 50. 11 to 15: 50 to 70. 16 to 20: 70 to 100 at once, if the
   machine carries it. Past 20 as on 20. Between crowds it is quiet two or three times a floor: he breathes, hears the place, opens a chest.
3. EVERY CROWD HAS A SHAPE of its own. Six to eight shapes, for instance: a stream through a door; a ring that closes; two waves from two sides; a crowd with three archers behind it; one that runs away and leads him into the next; a pack leader who whistles
   them up; one that wakes only if he makes noise near it. The same shape never twice running on a floor. A crowd has a start one hears, a height and an end, and its end pays: a burst of gold, a flask, now and then a chest.
4. LENGTH. The same hand as in TIMES.md takes 3:20 to 5:20 from town to town on EVERY floor (a person takes perhaps half as long again: that is a guess, say so). Floors 3 and 4 come down into it. Not by longer ways: by more to mow and by the shapes.
5. DEADLINESS, before the boss, with the two hands of how_deadly.md (feat/one-life, docs/audit/2026-12-23/one-life/): the middling one falls at most once in twelve floors on 1 to 10 and twice in twelve on 11 to 20. Whoever stands still in the thick of a crowd has at
   least ten seconds. All six heroes; if one of them cannot mow, say which and why.
6. EVERY MOVE REACHES THEM: each hero's tap, hold and swipe, words, melds, summons, traps, words burned into the ground. One check that goes through them.

THE MACHINE COMES FIRST. Before anything else measure what an awake monster costs in script time and in draw calls, with 25, 50, 100 and 150 awake on one screen (software drawing says nothing about a phone: count script milliseconds and draw calls). Find what costs. A rabble
monster may think every fourth frame, share one map of ways toward the hero with all the others, have no bar and only a blot for a shadow, and be drawn from shared sheets. Aim: 100 of them awake cost no more script time than 35 monsters do today, and at most 60 draw calls more. If
that cannot be had, say what can, and make the crowds that big and no bigger: a smooth picture on a phone counts more than the number. Memory: at most 10 MB more on any floor.

HOW YOU GO
STEP 1: the measuring; the rabble; three shapes; two floors: 2 and 9. Film docs/audit/2026-12-23/hordes/first.mp4 (45 to 70 s with sound, the phone's buttons, 1266x584): the Warrior on floor 2 as a new player has him, then the Mage on floor 9 built for crowds; captions at the top. NUMBERS.md: costs, crowds,
times, falls. Report's first line exactly: "HORDES: FIRST LOOK". Then end your turn: the owner's side looks at it before all floors are done.
STEP 2, after the answer: all twenty floors, all shapes, the table of times and falls. Report "HORDES: ALL FLOORS".
Checks: only what you touch (a floor's own boss check once with HORDES on for floors 2 and 9, `--only=visitsame`, one_run_check.sh step 1). With the switch off nothing changes.

WHERE THINGS ARE. godot/scripts/monster.gd (step, throw_from), monster_moves.gd, shuffle_visit.gd (deals the packs anew on every visit), new_floor.gd (the layings), leaders and packs in main.gd; the floors' monsters in godot/assets/floor*/monsters.json(.gz); check_run_time.gd (the hand that times a
floor), check_boss_profile.gd (the two hands). Other helpers paint floors 1 to 5 and their monsters again just now (branches art/floor2-anew ..., art/prison-dead, art/prison-cult): take doors, stairs, graves and edges from the map's data, not from today's picture. The rift and the desert's walls also call up
monsters in the middle of a floor (feat/rift 6738e020, rift.gd): look how they come in there.
