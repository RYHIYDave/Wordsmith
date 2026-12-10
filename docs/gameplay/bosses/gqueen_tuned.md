# The Queen, tuned (her blows covering more ground)

Floor 18's boss, the Queen of the Mirror Hall (`godot/scripts/act3/gqueen.gd`), tuned to her profile as the Princess (part aa)
and the Prince (part ab) of `docs/gameplay/bosses_and_barrier.md` were. Her part is kept here, in a file of its own.

**HIS WORDS.** Of her (gqueen.gd, its head): how she moves, “Cold and slow, then sudden (Recommended)”, and “Yes, that's the
Queen (Recommended)”. Of every boss: “Then balance him.  Take damage speed and life into account and balance him.  It’s not a
giant blanket “triple their damage” “halve their life”.  Balance it”. And his standing pick for a boss whose blows a good player
simply walks out of, 5 Dec 2026, the Troll Chieftain: “Blows cover more ground (Recommended)” (part t; done again for the
Physician, part y2, the Censor, part z, the Princess, part aa, and the Prince, part ab): today a good player steps out of her
comb and her stab out of the glass all but every time, and is struck by nothing at all (0.0 hits a minute in the table's run).

Tuned by Build in the fight run (`--only=bossprofile --boss=gqueen`, `--fear=` / `WS_FEAR`; branch build/tune-gqueen, from
origin/release/10-dec dab33a51) to her CASTER targets (part h, floor 18). Her look, her glide (2 tiles a second, cold and
slow), her moves and their order, her reflections, her poison, the ring of mirrors' eleven seconds, its six mirrors and the
glass they hurl, her phases and her mirror's words are as they are; her numbers move, and four of her areas. Today the fight
run finds her fight mostly waiting: of 21 moves begun a minute, the comb is 4.4 and Shatter 1.9; the ring of mirrors and her
reflections take much of each minute; a good player has 6.1 moves a minute to dodge and is struck by none of them.

**Her own switch, `LIVE["gqueen"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the
film and said yes (PICTURES FIRST: her comb's fan, her stab's fan and Shatter's lanes are drawn wider, in her pink and gold;
her moves come quicker).

**New for her (Build, in the same branch):**

- **Wired:** she is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`, `near`, `far`, `hit`,
  `chain`), her entry `"gqueen"` in `boss_fear.gd`'s TABLE and her own switch `"gqueen": false` in LIVE. Her own (`gqueen.gd`):
  `size_of`, what her moves cover (below), each warning drawn at that size: `comb.reach`, `comb.half` (radians either side),
  `comb.mark` (when her comb's fan is drawn, of her move's clock; 0.16 s today), `out.reach`, `out.half`, `out.mark` (the stab
  as she comes out of her glass; 0.18 s today), `shatter.half` (each lane's half-width), `glass.behind` (how far behind him she
  comes out of her glass).
- **Shatter on her move's clock, behind her switch:** its lanes lit, its pier glasses trembling and bursting and its glass
  flying ran on their own clock (`marks18.gd`); now each keeps her move's (`r` on her hall's mark), so a quicker Shatter is drawn
  as quick as it strikes, and its lanes are drawn as wide as they strike (`sh`). With her switch off they run as today.
- **The ring of mirrors' glass is a blow of her move "ring"** (`fear_move`, its roll kept for the checks), so the run and the
  checks can name it.
- **A finding, and its fix, behind her switch: after the ring of mirrors she can be stuck off the floor.** The ring's six
  mirrors stand round where he stood; where a mirror's place is off the floor (a wall, a pillar), it is put 3 tiles out from the
  middle, walkable or not (`ring_spots`). When she steps out of a mirror placed so, she is held there for the rest of the fight:
  out of his sight, never moving, never striking. The table's run finds it today: **the good Warlock did not win in 150 s** (she
  began 3.2 moves a minute in all). Behind her switch she is set, as she steps out, on the nearest open floor clear for her
  (`_onto_floor`, searched in rings round her, toward the ring's middle first). Tuned, the good Warlock wins in 67 s. With her
  switch off it is as today (and she can still be stuck).
- **The fight run reads her** (`check_boss_profile.gd`; it read her moves as rings of full reach round her): her comb the fan
  before her, from its mark to the stab; her stab out of the glass the same; Shatter the six lanes across her hall, from their
  lighting to their burst; her poison cloud and the ring's glass as dangers to stand out of but not counted as moves (they are
  not warned blows). Each fan is read round where she stands as it strikes, not where she began: the hero shoves her as she
  combs (by about half a tile), and a fan read from where she began found him outside a comb that struck him. What her marks
  strike is told as her move's blow, and each mark's roll as it was rolled (rule 3c, for the checks only).
- **Her line in `check_boss_hit.gd`** (2b): her own switch turned on for the line and put back; Shatter by her FEAR entry,
  x1.25 asked, BOSS_HIT_HARDER off and on alike: OK.
- **With her switch off** every number, every area, every mark and every clock is as today, line for line (each lever returns
  today's), and her floor 18 quest is as today (`--only=quests1620`, below).

### Her areas: today, tuned

| Move | Today | **Tuned** | |
|---|---|---|---|
| Her comb: the fan before her | 2.9 tiles long, 0.6 radians either side; begun from 2.7 tiles off; its fan drawn 0.16 s into her move | **3.6 long, 1.4 either side; from 3.4 off; drawn from the start of her move** | drawn at that length and width |
| Out of her glass: where, and the stab | 3.4 tiles behind him; the stab 1.9 long, 0.8 either side, its fan drawn 0.18 s in | **2.8 behind him; the stab 5.2 long, 1.5 either side, drawn from the start** | drawn at that length and width |
| Shatter: each lane across her hall | 0.89 tiles either side of its middle | **1.4 either side** | each lane drawn as wide as it strikes |
| Her poison (1.5 round), the ring of mirrors (six mirrors 4.5 round), her reflections | | **as today** | |

### The final numbers (`boss_fear.gd`, "gqueen")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | x1 (7956) | **x1.8 (14321)** | a good fight 64 s in the table's run (32 to 100 by hero) |
| hit (her blows) | x1 | **x1.0** | her blows already x4.5 (BOSS_HIT); each move's own below |
| comb: rate, after, mark, far, reach, half, hit | 1, 0.4 s, 0.16, 2.7, 2.9, 0.6, x1 | **1.1, 0.05 s, 0, 3.4, 3.6, 1.4, x0.9** | its fan 0.73 s before the stab (0.64); 11% of a hero, her basic |
| glass (into it): rate, after, cooldown, first, behind | 1, 0 s, 8 s, 5 s, 3.4 | **1.5, 0.05 s, 4 s, 3 s, 2.8** | |
| out (the stab out of it): rate, after, mark, reach, half, chain | 1, 0.4 s, 0.18, 1.9, 0.8, none | **0.95, 0.05 s, 0, 5.2, 1.5, her comb** | its fan 0.70 s before the stab (0.49 by her code); 16% |
| shatter: rate, after, cooldown, first, half, hit | 1, 0.6 s, 15 s, 11 s, 0.89, x1 | **1.85, 0.05 s, 6 s, 4 s, 1.4, x1.25** | its lanes 0.71 s before they burst (1.32); 23%, her heaviest |
| reflect: rate, cooldown | 1, 12 s | **1.5, 20 s** | fewer copies of him, sooner made |
| ring (into her glass): rate, cooldown, first | 1, 22 s, 14 s | **1.5, 36 s, 18 s** | its eleven seconds, its mirrors and its glass as today |
| her glide, her poison, her phases, her mirror's words | | **as today** | |

### The final table: today, tuned, target

The fight run (the six floor 18 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 10 Dec 2026; today's side from the table's run of both sides, her switch on from the same entry run again on its own
after its Shatter was lowered, below; every fight won but one: today, the good Warlock, 150 s, stuck, above). The good player
who never evades (`WS_PROFILE_EVADE=0`): the same, her switch on, six fights.

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 20.8 (comb 4.4, glass 1.9, out 1.9, shatter 1.9, ring 1.8, inring 1.6, reflect 1.5, stunned 1.5) | **34.3** (comb 6.6, shatter 6.4, glass 6.4, out 6.3, reflect 2.8, ring 1.8, inring 1.8, stunned 1.8) | |
| moves to dodge a minute (good) | 6.1 | **16.7** (never evading 17.5) | 37 |
| warnings, s | comb 0.64, shatter 1.32 | **comb 0.73, out 0.70, shatter 0.71** | 0.7-0.9 |
| good: hits taken a minute | 0.0 | **2.1** (shatter 1.6, out 0.5, comb 0.2) | 5.5 |
| good, never evading: hits a minute | | **7.1** (out 5.2, shatter 1.6, comb 0.2) | 5.5 |
| good: flasks, falls | 0, 0 | **0, 0** (never evading: 0.3, 0) | 2, 1 in 10 at most |
| good: fight, s | 52 (the Warlock not won) | **64** (never evading: 58) | 65 |
| careless: falls, flasks, fight | 0, 0.3, 28 s | **0.3, 2.7, 48 s** | 3-4 falls |
| basic blow (her comb) | 14% | **11%** (never evading 16%) | 12% |
| heaviest blow | 21% (Shatter) | **23% (Shatter)** (never evading 26%) | 28% |
| worst move or chain, top of roll | 33% (Shatter, the Mage) | **36% (the stab then her comb, the Ranger)** (never evading 47%) | 80% at most |
| worst one harder blow | none harder | **34% (Shatter)** (never evading 40%) | 60% at most |
| her life | 7956 | **14321** | |

Met, or within a fifth: her warnings (all three in the band), her basic blow, the good player's fight (64 s of 65), rule 3, the
good player's falls. **Not met: her moves to dodge** (16.7 of 37), **the good player's hits** (2.1 of 5.5; 7.1 never evading),
**her heaviest blow** (23% of 28%, just under a fifth off), **the good player's flasks** (0 of 2), **the careless player's
falls** (0.3 of 3-4).

- **Her moves to dodge.** She begins 34.3 moves a minute (from 20.8; the target's 37 is “to dodge”), but a third of each
  minute is moves that are not blows to dodge: going into her glass (6.4 a minute), her reflections, the ring of mirrors and
  its eleven seconds (no blow of hers comes while he breaks it), and her stun after it. The ring alone holds her for 11 s at a
  time. Her ring and her reflections were made rarer (every 36 s and 20 s, from 22 and 12) and quicker, and her glass, her comb
  and Shatter far more often; going further would take the ring out of her fight, one of her moves, which is his. 16.7 to dodge
  a minute is 2.7 times today's.
- **The good player's hits.** The run's good player reacts in a quarter of a second and walks 4.6 tiles a second: in a warning
  of 0.7 s he walks about 2 tiles. Out of a fan from her body he steps aside or past her; only Shatter's lanes (across the
  whole hall) and the stab out of the glass (5.2 tiles long, 1.5 radians either side, from behind him) need his evade, which he
  has once in 4 s. Never evading he is struck 7.1 times a minute (of 5.5). Wider still was tried: the stab 5.2 long and 1.5
  either side already covers most of the hall behind him (J, K), and her comb at 1.4 radians either side is a fan of 160
  degrees; Shatter's lanes at 1.4 tiles either side, with six lanes 3 tiles apart, leave a fifth of a tile between them.
  More would be blows no one can leave, against his “Blows cover more ground” (that they reach, not that they cannot be
  left).
- **Her heaviest blow, the good player's flasks and the careless player's falls.** Shatter at x1.4 gave 28% (M), but its top
  of roll reached 64% in the never-evading run, past three fifths (rule 3a), and the stab then Shatter (when the stab
  chained into it) reached 95%, the Warrior felled: rule 3 broken. So Shatter is x1.25 (its top of roll at most 40% seen) and
  the stab chains into her comb, not Shatter. Struck 2.1 times a minute by blows of a ninth to a quarter, his Barrier filling
  between, the good player drinks none; the careless one drinks almost three flasks and falls once in three fights. More would
  need her blows past rule 3, or more of them landing at once.

**A finding for her, from the numbers:** today a good player is never struck by the Queen. Her comb reaches 2.9 tiles in a
narrow fan, her stab out of the glass 1.9, and Shatter comes once in 15 s with lanes a little under 2 tiles wide and 1.3 s of
warning; and once in a while she is stuck after the ring of mirrors, off the floor, for good. Tuned, she glides as slowly and
then strikes suddenly: out of her glass close behind him with a long, wide stab and her comb at once after, Shatter's lanes
every 6 s with 0.7 s to leave them, and she is never left stuck.

### What was favoured, and why

- **Her glass close behind him and the stab long and wide** (behind 2.6, 2.4, 2.2, 2.8 tried; the stab 3.0 x 0.9 to 5.2 x 1.5,
  A to J): her “sudden” is the glass. At 3.4 behind and 1.9 long the stab never reached a player who walked on; at 2.8 behind
  and 5.2 long it reaches him unless he evades or turns.
- **The stab chained into her comb** (into Shatter tried, L, M: sudden, but with Shatter heavy the two together broke rule 3).
- **Shatter x1.85, every 6 s, x1.25** (x1.55 to x1.85, every 6 to 3.5 s, x1.25 to x1.45 tried): Shatter is the one blow a good
  player must evade, so it is most of what strikes him; x1.45 (F) and x1.4 (M) broke three fifths at the top of the roll.
- **Her ring and her reflections rarer, all her glass moves quicker** (x1.5): the ring holds the fight for 11 s or more each time;
  at every 26 s (D to G) her moves to dodge stayed at 11.7 to 13.0 a minute; at every 36 s (H) 15.1.
- **Her comb's and her stab's fans drawn from the start of the move** (`mark` 0): so each warning is in the band (0.73 and 0.70 s)
  at her new pace; her comb's x1.1 keeps it quick.
- **Her life x1.8** (x1.3, x1.6, x1.8 tried): x1.6 gave a good fight of 55 to 57 s, x1.8 62 to 64 s.

### The tries (her switch on; one fight a hero a player; six heroes)

| Try | What changed | Good: dodge, hits a minute | Good: fight | Careless: falls | Basic, heaviest | One harder |
|---|---|---|---|---|---|---|
| A | life 1.3; comb x0.8, 3.4 x 0.8; glass every 3.5 s, behind 2.6; stab 3.0 x 0.9; Shatter x1.55, every 6 s, 1.2 either side, x1.3 | 7.8, 0.9 | 64 | 0 | 10%, 25% | 35% |
| B | quicker glass and comb | 11.0, 1.0 | 44 | 0 | 12%, 25% | 41% |
| C | life 1.8, every area wider | 9.0, 1.5 | 76 | 0 | 11%, 36% (the ring) | 39% |
| D | the comb's fan from the start (`comb.mark`), comb x1.1; ring every 26 s, reflections every 16 s | 11.7, 1.3 | 59 | 0.2 | 11%, 28% | 39% |
| E | the stab's fan from the start (`out.mark`); glass, reflections, ring x1.5; stab x0.85 | 13.0, 0.9 | 54 | 0.2 | 11%, 27% | 56% |
| F | **the run reads her fans where she stands as she strikes**; comb 1.4 either side, the stab 3.8 x 1.2 | 11.9, 0.1 | 62 | 0.7 | 12%, 34% | **64%: rule 3 broken** |
| G | Shatter every 4 s, x1.25 | 12.7, 1.1 | 59 | 0.2 | 10%, 25% | 34% |
| H | ring every 36 s (first 18 s), reflections every 20 s, Shatter every 3.5 s | 15.1, 1.1 | 54 | 0.7 | 12%, 25% | 55% |
| I | the stab 4.4 x 1.25, behind 2.4 | 16.3, 0.8 | 56 | 0 | 10%, 22% | 34% |
| J | the stab 5.2 x 1.5, behind 2.8 | 15.9, 1.0 | 56 | 0.8 | 11%, 24% | 37% |
| K | J, the stab x0.95, Shatter x1.85, glass every 4 s | 16.3, 1.9 | 57 | 0.5 | 10%, 23% | 34% |
| L | K, the stab chained into Shatter, Shatter every 6 s | 16.5, 2.9 | 55 | 0.3 | 12%, 22% | 40% |
| M | L, life 1.8, Shatter x1.4 | 15.6, 2.0 | 63 | 1.3 | 13%, 28% | 54% |
| table (first) | M as her entry; never evading: Shatter's top 64%, the stab then Shatter 95% | 16.1, 2.1 | 62 | 0.3 | 11%, 26% | 40% (never evading **64%: rule 3 broken**) |
| **The table** | Shatter x1.25, the stab chained into her comb | **16.7, 2.1 (7.1)** | **64** | **0.3** | **11%, 23%** | **34% (40%)** |

(The runs are noisy: one fight a hero, his words rolled each fight; the good Tinkerer's fight ran 80 to 108 s, the good Mage's
27 to 32 s.)

### The checks

- `--only=bossprofile --boss=gqueen`, both sides: above.
- `--only=bosshit`: 45 checks; her line (35) OK: the Queen's Shatter by her FEAR entry, x1.25 asked, BOSS_HIT_HARDER off 50, on
  50, today 40. Three lines wrong that are not hers and are untouched here: 40 and 41 (rule 3 for the Headsman, the Chained One,
  the Fleshmancer, the Carrion Queen and the Censor, by the table of `hero.gd`; wrong the same on the Moth's branch from the same
  base) and 1 (the Unfinished's slam with the switch off, which is OK or wrong run to run on the Moth's branch too).
- `--only=quests1620`: 22 checks, 0 wrong (her songbird's spring lies on her fall, once).

### The film, and what comes next

- **The film** (as part ab: the good Warrior against her, 30 s her switch off and then on; `gqueen_switch_off.mp4`,
  `gqueen_switch_on.mp4`, `gqueen_off_beside_on.mp4`, `contact_off.png`, `contact_on.png`). Off: 12 moves in 27 s (her comb
  three times, her glass twice and the stab out of it once, her reflections twice, Shatter, the ring of mirrors and her stun);
  her warnings comb 0.64 s, Shatter 1.32 s; **the Warrior is struck by nothing**, his Barrier full all fight, and she falls in
  27 s. On: 19 moves in 31 s (her comb six times, her glass and the stab out of it three times, Shatter three times, her
  reflections, the ring of mirrors and her stun); warnings comb 0.73 s, the stab 0.70 s, Shatter 0.71 s; her fans and Shatter's
  lanes drawn at their size in her pink and gold; **the Warrior is struck five times**: her comb three times (12%, 10%, 10% of
  him) and Shatter twice (24%, 26%), his Barrier broken and filling again between, his life full in the frames seen; she still
  stands at 31 s (her life x1.8).
- **Her floor 18 quest** (`--only=quests1620`): 22 checks, 0 wrong; the songbird's spring drops on her fall, as today.
- **His yes** to the film, and her switch goes on (`LIVE["gqueen"] = true`); her life (x1.8) into the floor 18 file then.
