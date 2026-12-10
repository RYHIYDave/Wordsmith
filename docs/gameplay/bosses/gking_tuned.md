# The King, tuned (his blows covering more ground)

(Laid out as parts aa and ab of `docs/gameplay/bosses_and_barrier.md`, the Princess and the Prince.)

**HIS WORDS.** Of the King (floor 19, GIANT): his pick for him, “Slow and heavy, huge reach”. Of every boss: “Then balance him.
Take damage speed and life into account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.
Balance it”. And his standing pick for a boss whose blows a good player simply walks out of, 5 Dec 2026, the Troll Chieftain:
“Blows cover more ground (Recommended)” (part t; done again for the Physician, the Censor, the Princess and the Prince, parts y2,
z, aa and ab): today a good player steps out of the King's charge and his crown's slam all but every time.

Tuned by Build in the fight run (`--only=bossprofile --boss=gking`, `WS_FEAR`; branch build/tune-gking, from release/10-dec
dab33a51) to his GIANT targets (part h, floor 19). His room, his walk, his phases (the climb to his throne, the Hush at his side
in his last), the Hush and its moves (the grab, the shield, the fog), the Decree's three lines of knights and their march, the
Curtains' faces and their flight, his looks and the songbird are as they are; his numbers move, and his areas. Today the fight
run finds him slow and seldom: 13.3 moves begun a minute (charge 3.1, weight 3.7, the Decree 3.0, the Curtains 2.1, his climb
1.2), 17.5 to dodge for a good player (the target 22); his blows 4 to 20% of a hero (his charge 14%, his crown's weight 20%);
a good player struck about once a minute, mostly by the Decree's knights, and never by his charge or his crown. **And a finding:
his charge can leave him in a wall.** He runs his lane checking only the point under his middle; run up against a wall, his body
in it, he can walk no more, and stands there to the fight's end (in the run: the good Warrior's and Brawler's fights today
NOT WON in 150 s, he beginning 5.6 moves a minute, then none). Mended behind his switch (below).
**His own switch, `LIVE["gking"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the
film and said yes (PICTURES FIRST: his charge's lane, his crown's ring, the line of sparks' reach and the Hush's grab line are
drawn at their real size; his moves come quicker).

**New for him (Build, in the same branch):**

- **Wired:** he is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`, `near`, `far`, `hit`; his
  walk's `pace`). His own (`act3/gking.gd`, `size_of`), what his moves cover: `charge.r` (how near his charge must pass),
  `sparks.r` (how near its line of sparks they pop), `weight.r` and `weight.pace` (the ring his crown slams, how fast it follows
  the hero), `curtains.r` (how near a face strikes), `grab.r` (how near the Hush's arms catch).
- **Every warning drawn at its real size**, in his pink and gold (`act3/gk_marks.gd`, `garden_warn.gd`): his charge's lane at its
  width and its whole length (today a lane 0.65 either side, begun 0.4 ahead of him, while he strikes 1.1 either side from where
  he stands); the line of sparks' reach round the line from his stop to its pops (today the sparks alone, their reach of 2.6
  unseen); his crown's ring round it from its flight out over the hero to its drop (today its art only); the line the Hush's
  arms shoot along as wide as they catch (0.9; today drawn 0.45).
- **His Decree's knights a blow of his own** (behind his switch): today ground that hurts again, not made harder as his other
  blows are; now each knight's blow is the Decree's (`hard`), at its own lever.
- **His charge stops where his body fits** (behind his switch, `step_over`'s `body`): the mend for the finding above.
- **The fight run reads him** (`check_boss_profile.gd`; it read his moves as rings round him): his charge the lane before him,
  from its mark to his passing; the line of sparks the band round it till its pops; his crown the ring over the hero, following
  him, till its drop; the Decree's three lines of knights, each as it marches at him; the Curtains' faces along their streams to
  the first that reaches him; the Hush's grab its line. What his marks strike is told as his move's blow (`fear_move`: "sparks",
  "decree", "weight", "curtains", "grab"), and each mark's roll as it was rolled (rule 3c, for the checks only).
- **The check of bosses' blows** (`check_boss_hit.gd`, `--only=bosshit`, line 35): his crown's weight by his entry, x1.54
  asked, x1.54 given, his switch turned on for the line and put back as it stood (off).
- **With his switch off** every number, every area, every mark and every clock is as today, line for line (each lever returns
  today's).

## His areas: today, tuned

| Move | Today | **Tuned** | |
|---|---|---|---|
| His charge: the lane he runs | strikes 1.1 tiles either side of his way; drawn 0.65 either side, from 0.4 ahead | **strikes 2.6 either side** | drawn at that width, from under him to its end and past it as far |
| His crown's weight: the ring it slams | 1.7 tiles round; follows the hero at 3.2 tiles a second | **3.2 round; follows at 4.6** (as fast as a hero walks) | its ring drawn at that size round it as it follows |
| The Curtains: a face passing | strikes 0.6 tiles off | **0.8 off** | |
| The line of sparks (2.6 either side), the Hush's grab (0.9), the Decree's knights | | **as today** | the sparks' reach and the grab's line drawn at their real size |

## The final numbers (`boss_fear.gd`, "gking")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | x1 (8856) | **x1.8 (15941)** | a good fight 115 s in the table's run (47 to 150 by hero) |
| hit (his blows) | x1 | **x2.2** | |
| charge: after, r, hit | 0.9 s, 1.1, x1 | **0.4 s, 2.6, x1.1** | 31% of a hero as it lands, his basic |
| sparks: hit | x1 | **x0.9** | 16% |
| weight: after, cooldown, r, pace, hit | 0.5 s, 11 s, 1.7, 3.2, x1 | **0.3 s, 9 s, 3.2, 4.6, x0.7** | 28% |
| decree: after, cooldown, hit | 0.5 s, 15 s, x1 | **0.3 s, 14 s, x0.65** | 14% a knight |
| curtains: after, cooldown, r | 0.5 s, 13 s, 0.6 | **0.3 s, 10 s, 0.8** | 9% a face |
| his walk, his warnings, his phases, the Hush and its moves | | **as today** | |

## The final table: today, tuned, target

The fight run (the six floor 19 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 10 Dec 2026; both sides one run, today first, the table's own numbers (try H). All fights won but these: tuned, the
good Warrior and the good Brawler, 150 s (the Brawler's every run: a slow hero against life x1.8; never in danger, struck two or three
times a minute).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 13.3 (weight 3.7, charge 3.1, Decree 3.0, Curtains 2.1, climb 1.2) | **13.8** (weight 3.8, charge 3.6, Decree 2.9, Curtains 2.3, climb 0.7) | |
| moves to dodge a minute (good) | 17.5 | **18.8** | 22 |
| warnings, s | charge 1.16, Curtains 1.37, sparks 1.61, grab 0.92; crown 3.00, Decree 3.92 | **charge 1.08, Curtains 1.27, sparks 1.56, grab 0.97**; crown 3.00, Decree 3.59 | 1.1-1.4 |
| good: hits taken a minute | 1.0 (the Decree, the grab) | **1.1** (Decree 0.4, crown 0.3, Curtains 0.3, grab 0.2) | 1.4 |
| good: flasks, falls | 0, 0 | **0, 0** | 2, 1 in 10 at most |
| good: fight, s | 71 | **115** | 115 |
| careless: falls, flasks, fight | 0.2, 0.5, 32 s | **1.0, 3.0, 49 s** | 3-4 falls |
| basic blow (his charge) | 14% | **31%** | 38% |
| heaviest blow | 20% (his crown) | **31% (his charge; his crown 28%)** | 55% |
| worst move or chain, top of roll | 75% (his charge, the Brawler) | **76% (his crown, the Brawler)** | 80% at most |
| worst one harder blow, top of roll | none harder | **55% (his charge)** | 60% at most |
| his life | 8856 | **15941** | |

Met, or within a fifth: his moves to dodge (18.8 of 22), his four marks' warnings (charge, Curtains, sparks, grab; his crown and
the Decree apart, below), the good player's hits (1.1 of 1.4), the good player's fight (115 s), his basic blow (31% of 38%), the
good player's falls, rule 3. **Not met: his heaviest blow** (31% of 55%), **the good player's flasks** (0 of 2), **the careless
player's falls** (1.0 of 3-4).

- **His crown's and the Decree's warnings** (3.0 and 3.6 s): not a mark before a blow but the blow itself coming, seen the whole
  time: his crown follows the hero for three seconds before it drops, the knights march at him from the hall's far wall. They
  stand outside the band, as the Prince's Midnight and the Censor's page lines did (parts ab, z). His crown now follows as fast
  as a hero walks, so it must be walked out of, not strolled from.
- **His heaviest blow and the careless player's falls: rule 3 holds them.** The frailest test hero, the Brawler, takes about
  1.6 times the mean share of a blow, and the run weighs every blow at the top of its roll and with his words (Power, Fire). At
  his crown x0.95 and his charge x1.45 (try E) his crown's slams on the Brawler reached 121% (he fell) and one charge 70%; at
  x0.85 and x1.25 (F) 79% and 61%; at x0.75 and x1.25 (G) 80% and 60%: rule 3 broken each time. At x0.7 and x1.1 (H, the table)
  76% and 55%. More would need his blows past rule 3. And the breath (2.5 s after a harder blow, his blows as today) takes most
  of a careless player's second blow; he drinks all three of his flasks and falls once.
- **The good player's flasks.** Struck about once a minute, by blows of a seventh to a third of him, his Barrier filling between:
  he drinks none. More hits would need his blows past his warnings or his moves past his pick (“Slow and heavy”).
- **The runs are noisy** (one fight a hero, his words rolled each fight): today's good player's hits read 0.5, 0.4, 0.9 and 1.0
  in four runs of the same numbers, the tuned 1.9, 1.9, 1.4 and 1.1 as his blows came down.

**A finding for him, from the numbers:** today the King is slow and seldom, his charge and his crown never landing on a good
player, who walks out of a lane 1.1 wide and a ring 1.7 round at an amble; and his charge can leave him stuck in a wall for the
rest of the fight. Tuned, his charge sweeps a lane 2.6 either side, drawn as it strikes; his crown follows at a walk and slams
3.2 round; he moves again sooner after each blow; a good player is struck by his crown, the Decree, the Curtains and the grab
each, not by the Decree alone; and his charge stops where his body fits.

## What was favoured, and why

- **His reach, not his pace** (his pick: “Slow and heavy, huge reach”): his walk as today; only the waits after his blows
  shorter (0.3 to 0.4 s, from 0.5 to 0.9) and his crown, the Decree and the Curtains a little oftener (9, 14 and 10 s, from 11,
  15 and 13), for his moves to dodge (17.5 of 22 today).
- **His charge 2.6 either side** (2.0, 2.4 tried, A to C2): at 2.6 a good player must start out of it as it is marked; drawn
  from under him, the lane at the width it strikes.
- **His crown 3.2 round, following at 4.6** (2.6 at 4.0, 3.0 at 4.6 tried, A to C2): following as fast as a hero walks.
- **The Curtains' faces 0.8 off** (from 0.6): the faces fly in streams; wider, they overlap.
- **The line of sparks as today** (2.6 either side already): only its reach drawn.
- **His blows x2.2 and his life x1.8** (x2.7 and x1.5 tried, A and B: rule 3 broken, his crown 89% and his charge 102% on the
  Brawler); his charge x1.1 and his crown x0.7 (above).
- **The Decree x0.65** (x0.55 and x0.6 tried): the knights land often (a good player's most hits today); each lighter.

## The tries (his switch on; one fight a hero a player; six heroes)

| Try | What changed | Good: hits a minute | Careless: falls | Basic, heaviest | Worst, one harder |
|---|---|---|---|---|---|
| A | life 1.5, blows x2.7; charge 2.0; crown x0.85, 2.6 round, at 4.0; Decree x0.6; Curtains 0.8 | 1.5 | 0.3 | 28%, 40% | 89%, 59% |
| B | life 1.8; charge 2.4, x1.35; crown x0.75, 3.0 round, at 4.6; Decree x0.55 | 1.5 | 1.3 | 35%, 38% | 102%, 75% |
| C2 | blows x2.2; charge x1.3; sparks x0.9; crown x0.73; Decree x0.65 | 1.0 | 0.2 | 28%, 28% | 62%, 56% |
| D2 | charge 2.6, x1.25, 0.4 s after; crown 3.2 round, x0.8, 0.3 s after, every 9 s; the Decree and the Curtains 0.3 s after, every 12 and 10 s | 1.6 | 0.2 | 25%, 30% | 66%, 49% |
| E | charge x1.45, crown x0.95 | 1.9 | 2.3 | 37%, 46% | 121%, 70% |
| F | charge x1.25, crown x0.85 | 1.9 | 0.7 | 28%, 31% | 79%, 61% |
| G | crown x0.75, the Decree every 14 s | 1.4 | 1.5 | 37%, 37% | 80%, 60% |
| **H, the table** | charge x1.1, crown x0.7 | **1.1** | **1.0** | **31%, 31%** | **76%, 55%** |

(C and D, the same entries as C2 and D2 before them, hung in the good Warlock's fight and were stopped; run again, they ran
through. The charge's mend went in before C.)

## The film, and what comes next

- **The film** (as parts aa and ab: the good Warrior against him, 30 s his switch off and then on, the same seed;
  `--only=bossprofilefilm --boss=gking`; `gking_switch_off.mp4`, `gking_switch_on.mp4`, `gking_off_beside_on.mp4`,
  `contact_off.png`, `contact_on.png`). Off: 6 moves in 31 s (his charge twice, his crown twice, the Decree, the Curtains); his
  warnings charge 0.94 and 1.54 s, sparks 1.63 s, crown 3.0 s, the Decree 4.33 s, the Curtains 1.65 s; his charge's lane a thin
  line, the sparks with no reach shown; the Warrior never struck, the King's life down to 5127 of 8856. On: 7 moves in 31 s (his
  charge three times, his crown twice, the Decree, the Curtains); warnings charge 0.94 to 1.55 s, crown 3.0 s, the Decree 4.30
  s, the Curtains 1.63 s; **his charge's lane drawn at its width and length in gold and pink, the line of sparks' reach drawn as
  a band round it, his crown's ring drawn at 3.2 round it as it follows** (the art's own smaller ring under it, as today); the
  Warrior, the good player, walks out of each and is never struck in the 30 s, the King's life down to 11868 of 15941. (The
  last 14 frames of the "on" side, half a second, were lost to a full disk and cut.)

- **His yes** to the film, and his switch goes on (`LIVE["gking"] = true`); his life (x1.8) into the floor 19 file then.
