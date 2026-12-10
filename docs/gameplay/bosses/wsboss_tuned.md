# The Warped Wordsmith, tuned (his blows covering more ground)

The same layout as part ab of `docs/gameplay/bosses_and_barrier.md` (the Prince), for the finale: the Warped Wordsmith at the
bottom of the shaft, after floor 20 (`godot/scripts/act3/wsboss.gd`, his marks `act3/ws_marks.gd`, how they are drawn
`act3/ws_paint.gd`, his numbers `godot/assets/act3/wsboss.json`).

**HIS WORDS.** Of every boss: “Then balance him.  Take damage speed and life into account and balance him.  It’s not a giant
blanket “triple their damage” “halve their life”.  Balance it”. And his standing pick for a boss whose blows a good player simply
walks out of, 5 Dec 2026, the Troll Chieftain: “Blows cover more ground (Recommended)” (part t; done again for the Physician,
the Censor, the Princess and the Prince). Of this boss (`wsboss.gd`, its head): “the biggest, baddest boss in the game ... a well
geared, well rounded character to deafeat.  The fight needs to be fun and engaging and tough as nails.  I want it to be
something you have to prep for or he’ll wipe the floor with you.  Not unfair or gimmicky, just hard”.

Tuned by Build in the fight run (`--only=bossprofile --boss=wsboss`, `--fear=` / `WS_FEAR`; branch build/tune-wsboss, from
origin/release/10-dec dab33a51) to his FINALE targets (part h, the finale: moves to dodge 36 a minute, warnings 0.6-0.8 s, a good
player's hits 4.0 a minute, his basic 30% of a hero, his heaviest 55%, a good fight 150 s, a careless player falling 5 times or
more, a good one drinking 3 flasks; rule 3: no move or chain past four fifths of a hero at the top of its roll, no one harder
blow past three fifths). Part h's levers for him: the gaps between his moves (0.45-0.95 s today), Winded and Spent shorter, his
heavy words up (held by rule 3a), his life a little up.

His character is as it is: in the saddle the boar's moves (the charge of two or three runs, wheeling between, then Winded; the
gore; the stomp's three rings) and his words (Power, Flame, Frost, Lightning, Poison) by turns; thrown from the saddle at half
his life; on foot a meld at a time (each laid by his slam), Spent after each. His moves, their order, their looks and his
lines are as today; his numbers move, and what his moves cover where a good player walks out of it today. Every warning is
drawn at its real size, in his pink and gold.

**His own switch, `LIVE["wsboss"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen
the film and said yes (PICTURES FIRST: his charge's lane, the gore's quarter, the stomp's rings, Power's rounds, the meteors,
Frost's lines and the orb's burst are drawn larger; his moves come quicker).

**New for him (Build, in the same branch):**

- **Wired:** his moves are acts of the act1 kind (`act1.gd`), all of them forced by his own beat (`wsboss.gd forced`, his own
  order): each move's `rate` from his entry (the charge's three runs each times its own, `charge.rate`; Winded, `winded.rate`;
  Spent, `spent.rate`), the gaps between his moves (`pause`, times today's 0.45-0.95 s; the gaps after a meld, Spent, the boar's
  fall and between a charge's runs as today), and each move's `hit`.
- **What his moves cover, from his entry** (`wsboss.gd sz`: read where each strikes, `ws_marks.gd`, where each is drawn,
  `ws_paint.gd`, and by the checks): the charge's lane either side (`charge.half`), the gore's reach (`gore.reach`), the stomp's
  rings (`stomp.reach`, `stomp.band`), Power's round about the hammer (`power.reach`) and how long before each blow it is
  marked (`power.mark`), a meteor's round (`flame.reach`), Frost's lines of spikes (`frost.reach`), the orb's burst
  (`lightning.burst`). What a move lays carries its own size (`rr`, `rb`, `mr`, `ir`, `br`), so a mark laid is struck and drawn
  at one size. With his switch off nothing is laid and every size is today's.
- **Each mark's blow named for its move** (`wsboss.gd _named`, perils.gd `fear_move`): the stomp's rings "stomp", the meteors
  and the floor they burn "flame", the spikes "frost", the orb "lightning", the traps "poison", each meld by its name
  ("eruption", "hailstorm", "thunder", "avalanche", "contagion", "scald", "blight", "fumes", "wildfire", "frostbite") and his
  slam's ring "slam"; each with its roll (rule 3c, for the checks). Ground that hurts again and again (the floor burning, the
  frozen floor, the clouds) is not weighed as one of his blows (`ws_marks.gd _hurt`, `tick`), as today.
- **The fight run reads him** (`check_boss_profile.gd`; it did not know him): fought where he is fought, at the bottom of the
  shaft (`main.gd go_final`), by the floor 20 test heroes. In the saddle: the charge's lane from its start to the boar coming
  past; the gore's quarter; the stomp's three rings from its start to the first ring over him; Power's three blows each round
  the hammer's shadow, from its reach marked to the blow; Frost's five lines of spikes; each meteor's round; the orb's burst. On
  foot each meld from the slam that lays it: Eruption's vents, Hailstorm's seven bolts (its rain of stones dodged, not counted),
  each of Thunder's seven strikes, Avalanche's floor but its strip, Contagion's sickness as it spreads, Scald's round and its
  beams, Blight's rot, the Fumes' clouds, Wildfire's spots, arcs and burst, Frostbite's gale but its eye. Ground that lies and
  hurts dodged, not counted. His slam's ring cannot be dodged and is not read. A mark of his landing again within a second (a
  ring of the three, an orb's zaps, the floor burning) is one move landing; his basic blow his charge.
- **The boss-hit check has his line** (`check_boss_hit.gd`): his slam's ring on the floor 6 test Mage, his switch turned on
  for the line and put back.
- **With his switch off** every number, every area, every mark and every clock is as today, line for line (each lever returns
  today's).

## His areas: today, tuned

| Move | Today | **Tuned** | |
|---|---|---|---|
| His charge: the lane | 1.35 tiles either side | **1.7 either side** | drawn at that width |
| The gore: the quarter before him | 3.4 tiles | **4.2** | drawn at that reach |
| The stomp: three rings rolling out | to 4.5 tiles (each 0.55 thick) | **to 5.5** (0.55 thick, as today) | each ring drawn as it rolls, at that reach |
| Power: each of three blows, round the hammer's shadow | 1.35 tiles round; marked 0.55 s before it falls | **1.7 round; marked 0.70 s before** | each round drawn at that size |
| Flame: each meteor's round | 1.05 tiles | **1.35** | each mark drawn at that size |
| Frost: five lines of spikes | 0.55 either side | **0.75 either side** | each line drawn at that width |
| Lightning: the orb's burst | 3 tiles round (its zaps 7, as today) | **3.5 round** | the swelling drawn at that size |
| Poison's traps, his melds on foot, his slam's ring | | **as today** | |

## The final numbers (`boss_fear.gd`, "wsboss")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | x1 (30600) | **x1.4 (42840)** | a good fight 148 s in the table's run (86 to 216 by hero) |
| hit (his blows) | x1 | **x1.4** | every move then weighed by its own `hit` below |
| pause (the gaps between his moves) | 0.45-0.95 s | **x0.4 (0.18-0.38 s)** | after a meld, Spent, the fall and between a charge's runs as today |
| charge: rate, half, hit | runs x1, x1.15, x1.3; 1.35; x1 | **each x1.3; 1.7; x0.85** | its lane 0.77 s before it strikes (1.01); 32% of a hero, his basic |
| winded: rate | 1 (3.2 s) | **1.8 (1.8 s)** | |
| gore: reach | 3.4 | **4.2** | 32% |
| stomp: rate, reach | 1, 4.5 | **1.4, 5.5** | its rings 0.76 s from its start (1.07); the first ring 21% |
| power: mark, reach, hit | 0.55 s, 1.35, x1 | **0.70 s, 1.7, x0.4** | each blow marked 0.70 s before (0.55); 13% a blow (22 to 25% today) |
| flame: rate, reach, hit | 1, 1.05, x1 | **1.3, 1.35, x0.75** | its meteors 0.82 s (0.90) |
| frost: reach | 0.55 | **0.75** | 18% |
| lightning: burst, hit | 3, x1 | **3.5, x0.5** | the orb's blows 4 to 7% on average |
| spent: rate | 1 (3 s) | **1.5 (2 s)** | |
| slam (his slam's ring, each meld): hit | x1 | **x1.6** | 11% (5%): never dodged, so a tenth |
| thunder, wildfire, avalanche, blight, fumes: hit | x1 | **x0.7, x0.6, x0.85, x0.7, x0.8** | Avalanche 35%, his heaviest; Thunder 12% a strike |
| eruption, hailstorm, scald, contagion, frostbite, poison | | **x1** (his x1.4 alone) | Eruption 23%, a hail bolt 20% |
| his order, his beat, his moves' looks, his lines, his melds' floors and clocks | | **as today** | |

## The final table: today, tuned, target

The fight run (the six floor 20 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless, `WS_PROFILE_CAP=300`; 10 Dec 2026; both sides one run, today first; every fight won). The good player who never evades
(`WS_PROFILE_EVADE=0`): the same, his switch on, six fights.

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 15.5 (charge 3.2, meld 3.3, wheel 1.5, Spent 1.4, Winded 1.1, stomp 1.1, his words 2.3) | **18.7** (charge 4.1, meld 3.4, wheel 2.3, stomp 1.5, Winded 1.4, Spent 1.4, his words 3.2) | |
| moves to dodge a minute (good) | 9.8 | **14.4** | 36 |
| warnings, s | charge 1.01, stomp 1.07, Power 0.55, Flame 0.90; gore, Frost 0.73; Lightning 0.60 | **charge 0.77, stomp 0.76, Power 0.70, Flame 0.82; gore, Frost 0.73; Lightning 0.60** | 0.6-0.8 |
| warnings on foot, s (as today) | Eruption 0.75, Contagion 0.70, Scald 0.80, Thunder 0.88, Hailstorm 0.54; Avalanche, Blight 1.65, Fumes 2.30, Wildfire 2.60; Frostbite 0.25 | **as today** | 0.6-0.8 |
| good: hits taken a minute | 4.5 (slam 2.3, Lightning 1.1, Thunder 1.1) | **5.2** (slam 2.8, Lightning 1.1, Thunder 1.1, stomp 0.3) | 4.0 |
| good, never evading: hits a minute | | **4.6** (he walks out as the good player does; only his evade unused) | 4.0 |
| good: flasks, falls | 0, 0 | **0.2, 0** (never evading: 0, 0) | 3, 1 in 10 at most |
| good: fight, s | 108 | **148** (never evading: 145) | 150 |
| careless: falls, flasks, fight | 0.7, 2.3, 84 s | **3.0, 3.0, 119 s** | 5 falls or more |
| basic blow (his charge) | 25% | **32%** | 30% |
| heaviest blow | 29% (Avalanche) | **35% (Avalanche)** | 55% |
| worst move or chain, top of roll | **103% (his charge, the Brawler, who fell)** | **69% (Frost, the Warrior, who fell)** | 80% at most |
| worst one harder blow | none harder | **48% (Eruption)** | 60% at most |
| his life | 30600 | **42840** | |

Met, or within a fifth: his warnings (in the saddle six of his seven moves in the band, the meteors 0.82 s within a fifth; on
foot Eruption, Contagion and Scald in the band, Thunder 0.88 s and the Hailstorm's bolts 0.54 s within a fifth; the rest apart,
below), his basic (32% of 30%), the good player's fight (148 s of 150), the good player's
falls (none), rule 3 (broken today: 103%; tuned 69% and 48%). **Not met: his moves to dodge** (14.4 of 36), **the good player's
hits** (5.2 of 4.0), **his heaviest blow** (35% of 55%), **the careless player's falls** (3.0 of 5), **the good player's flasks**
(0.2 of 3).

- **His moves to dodge.** His moves are long ones: a charge of two or three runs with the wheel between and Winded after, his
  words 3.4 to 5.2 s, each meld waiting till its floor is gone; of 18.7 moves begun a minute, the wheel, Winded, Spent, the fall
  and his death (5.9) are nothing to dodge, and a good player standing off is outside the reach of many as they begin. Quicker
  gaps and a shorter Winded and Spent (E: gaps x0.35, both x2) gave 12.2 against 12.7: no more to dodge. What he covers made
  larger gave about two a minute more (A 9.3, B 11.1); larger again and a good player could not walk out of it. More would need more of
  his moves, or his moves shorter, which is his character.
- **The good player's hits.** Most of them cannot be helped: his slam's ring rolls over the whole floor as each meld begins
  (2.8 a minute, never dodged; 2.3 today), and the orb's zaps find him wherever he is (1.1, as today). His slam was made a tenth
  of a hero and no more, for that. The rest is mostly Thunder's strikes (1.1, as today).
- **His heaviest blow and the careless player's falls.** Rule 3a holds his heaviest: a blow of the Fumes (36 to 45%) reached 59% at
  the top of its roll in D and E, a Thunder strike of 30% reached 76% in C, a Wildfire burst of 53% 69% in B; a third of a hero is
  as far as his blows go. At x1.5 (B, D, E and the first table) the careless player fell 4.7 to 5.7 times, but his charge with what of his
  still struck while it ran reached 90% at the top of its roll (the Brawler fell): over four fifths. At x1.4 the careless player
  fell 3.8 and 3.0 times in two runs of the same numbers (the Tinkerer up to 8, the Mage once).
- **The good player's flasks.** Struck 5.2 times a minute by blows of a tenth (his slam, the zaps, Thunder's strikes), his
  Barrier filling between, he drinks none or one.
- **Warnings apart from the band.** Avalanche (the floor but its strip, 1.65 s from the slam), Blight (1.65),
  the Fumes (2.30) and Wildfire (2.60) are the floor laid and then going up, not a mark before a blow: as Midnight's rings were
  for the Prince (part ab), they stand outside the band. Frostbite reads 0.25 s because its eye is round where the hero stood
  as he slams: one who stands still is in it; his meld's wind-up is its warning.

**A finding for him, from the numbers:** today a good player is struck mostly by what cannot be dodged (his slam's ring) and the
orb's zaps; his charge, the gore, the stomp, Power and Frost all but never reach him, and a good fight is 108 s. And today his
charge, with what of his still strikes while it runs, reaches 103% of a careless hero at the top of its roll, and the orb's
burst struck the good Warrior for 51% of him in today's film: rule 3 broken today. Tuned, each blow is weighed: the orb's burst
half, Power's three blows 13% each (three in a row under four fifths), the charge 32% and the gore 32%, and
his moves cover more ground and come quicker.

## What was favoured, and why

- **His blows x1.4, each move weighed** (x1.5 to x1.7 tried, A to E and the first table): at x1.5 the careless player falls
  more (4.7 to 5.7) but his charge with what still struck reached 90%; x1.7 brought a Thunder strike to 76%.
- **His charge x0.85, his basic 32%** (x0.75 to x0.8 tried: 28 to 31%).
- **Power x0.4** (x1, x0.5, x0.45 tried): its three blows land one after another on one who stands; at x1 they reached 104% at
  the top of their roll (the Mage), at x0.45 81%.
- **The orb x0.5** (x1, x0.6, x0.55 tried): its burst reached 68% (A) and 51% of the good Warrior today.
- **Thunder x0.7, Wildfire x0.6, Blight x0.7, the Fumes x0.8, Avalanche x0.85**: each held under three fifths at the top of its
  roll (above).
- **His slam's ring x1.6** (x1.4 tried, C): it cannot be dodged; a tenth of a hero.
- **What he covers, larger** (from B; the standing pick): his charge's lane 1.7 either side, the gore 4.2, the stomp's rings to
  5.5, Power's rounds 1.7, the meteors 1.35, Frost's lines 0.75 either side, the orb's burst 3.5; each drawn at that size.
- **His warnings into the band**: his charge x1.3 (0.77 s), the stomp x1.4 (0.76 s), the meteors x1.3 (0.82 s; x1.15 tried,
  0.80 to 0.90 s), Power's mark 0.70 s (0.55 today).
- **The gaps between his moves x0.4, Winded x1.8, Spent x1.5** (x0.5 and x1.6, x0.35 and x2.0 tried): part h's levers; quicker
  still found nothing more to dodge (above).
- **His life x1.4**: a good fight 148 s.

## The tries (his switch on; one fight a hero a player; A to E three heroes, the Warrior, the Mage and the Tinkerer; from the first table six)

| Try | What changed | To dodge, good hits | Careless falls; good fight | Basic, heaviest | Worst, one harder |
|---|---|---|---|---|---|
| A | life 1.4, blows x1.5, gaps x0.5, Winded and Spent x1.6, charge x1.3 x0.75, Power marked 0.70, slam x1.6, Avalanche x0.85 | 9.3, 5.2 | 4.3; 150 s | 28%, 36% (Avalanche) | 104% (Power, Mage), 68% (the orb) |
| B | what he covers larger; stomp x1.4, meteors x1.15; charge x0.8, Power x0.5, the orb x0.6 | 11.1, 6.4 | 5.7; 144 s | 28%, 29% | 86% (Flame, Mage), 69% (Wildfire) |
| C | B, blows x1.7, charge x0.7, Power x0.45, the orb x0.55, slam x1.4, Avalanche x0.75 | 12.4, 4.3 | 4.3; 144 s | 30%, 37% (gore) | 81% (Power, Warrior, fell), 76% (Thunder) |
| D | B, blows x1.5, meteors x1.3 x0.75, Power x0.4, Thunder x0.7, Wildfire x0.6, Blight x0.7 | 12.7, 3.5 | 4.7; 158 s | 30%, 36% (gore) | 68% (charge, Mage), 59% (the Fumes) |
| E | D, gaps x0.35, Winded and Spent x2.0 | 12.2, 4.5 | 5.3; 146 s | 30%, 36% (Avalanche) | 70% (Power, Warrior), 59% (the Fumes) |
| first table | D, the Fumes x0.8, gaps x0.4, Winded and Spent x1.8 (six heroes, both sides) | 13.9, 5.3 | 5.7; 151 s | 31%, 33% (gore) | 90% (charge then the fall, Brawler, fell), 47% (Thunder) |
| G | blows x1.4, charge x0.85, the orb x0.5, Spent x1.5 (six heroes) | 12.2, 5.1 | 3.8; 145 s | 31%, 34% (gore) | 78% (Power, Ranger), 48% (Eruption) |
| **The table** | G, in his entry (six heroes, both sides) | **14.4, 5.2** | **3.0; 148 s** | **32%, 35% (Avalanche)** | **69% (Frost, Warrior, fell), 48% (Eruption)** |

(The runs are noisy: one fight a hero, his words and melds drawn at random each fight; G and the table the same numbers.)

## The film, and what comes next

- **The film** (as part ab: the good Warrior against him, 30 s his switch off and then on; `wsboss_switch_off.mp4`,
  `wsboss_switch_on.mp4`, `wsboss_off_beside_on.mp4`, `contact_off.png`, `contact_on.png`). Off: 11 moves in 31 s (the gore
  twice, Power, a charge of three runs, Winded, Lightning, Frost); his warnings the gore 0.73 s, Power 0.55 s, the charge 1.07,
  0.93 and 0.82 s, Lightning 0.60 s, Frost 0.73 s; **the Warrior is struck seven times, all by the orb: six zaps of 6 or 7% and
  its burst, 51% of him**. On: 15 moves in 31 s (two charges of three runs, each with Winded after, Poison, the stomp, Frost); warnings the
  charge 0.82, 0.71 and 0.63 s, the stomp 0.76 s, Frost 0.73 s; his charge's lane, the stomp's rings and Frost's lines drawn at
  their size in pink and gold; the Warrior dodges all of it and is not struck. Both films are of the saddle: the boar is not
  yet thrown in 30 s.
- **His yes** to the film, and his switch goes on (`LIVE["wsboss"] = true`).
- **The boss-hit check** (`--only=bosshit`) has his line, but stops before it, at its fourth line, on this machine: its
  stand-ins (a cultist made into each boss) cannot be called up on the floor 6 test floor (Fleshmancer, Hollow Stag: lines
  this branch does not touch). His slam is weighed in the fight run instead: 11% of a hero tuned, 5% today (x2.2; his x1.4 times its x1.6,
  2.24).
