# The Warped Wordsmith, tuned (his blows covering more ground; then hard through where you stand)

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

## Second pass: hard through where you stand (10 Dec 2026)

**HIS WORDS**, having watched the first film, of how he would have him “the biggest baddest boss in the game”: “Make positioning
matter, of you get hit it's your fault but it's very hard to not get hit”. So this pass makes him harder by where his blows
fall, not by how hard they strike: every blow of his can be walked out of from where you stand, and they come layered, so that
standing well is hard. Rule 3 as before: no blow past three fifths of a whole hero, no move or chain past four fifths, at the top
of its roll. **His own switch is still OFF** (PICTURES FIRST: his slam's lanes, the zaps' marks, the chasing strike and the
falling meteors are new to look at).

**New for him (Build, the same branch; each a lever of his entry, each as today with his switch off):**

- **His slam's ring can be stood out of** (`slam.lanes`, `slam.gap`, `slam.mark`). Today it rolls over the whole floor as each
  meld begins and nobody can dodge it. Now, 0.45 s before it rolls, his slam marks four lanes out from him (0.9 tile either side
  of each line, set so that the hero stands midway between two of them, so he has to move): the floor between them shaded in his pink and
  gold, the lanes' edges dashed gold, the ring drawn broken where the lanes run. A hero in a lane is not struck
  (`ws_marks.gd in_lane`, the peril "wsboss:slamlanes", drawn by `ws_paint.gd`). Missed, it strikes as hard as it now may
  (`slam.hit` 2.4, 16% of a hero): a tenth was right for a blow nobody could dodge, not for one you chose to stand in.
- **The orb's zaps are marked** (`lightning.mark`, `zap`, `every`, `swell`; their blow `zap.hit`). Today each zap finds the
  hero wherever he is. Now each zap is a round 1.1 tiles about where the hero stood, drawn 0.6 s before it strikes, and a
  pink bolt when it does: walk out of the round and it misses. They come quicker (every 0.55 s, 0.75 today), so a hero near
  the orb is always stepping. The orb's own burst is smaller and longer drawn (2.2 tiles, swelling 0.8 s; 3 tiles and 0.6 s
  today), so it can be walked out of from beside it.
- **A strike that chases where you dodged to** (`chase.charge`, `chase.slam`, `chase.mark`, `chase.reach`, `chase.hit`):
  when his charge ends, and when his slam's ring has gone past the hero, a round 1.3 tiles is marked where the hero now
  stands and struck 0.6 s later by a pink bolt (the peril "wsboss:chase"). The dodge that saved him has to be followed by
  another.
- **His charge turns at you** (`charge.aim`): each run after the first is aimed at where the hero is again, not on along its
  first line. Its lane a little narrower to keep it fair (1.5 tiles either side; 1.7 in the first pass, 1.35 today).
- **Meteors that fall on you** (`flame.aimed`): of each Flame's meteors, three, spread through the fall, are put down where
  the hero stands just before their marks show (0.9 s before each falls), so a hero standing still in the rain is found.
- **His melds overlap** (`meld.overlap`): today each meld waits until the last one's floor is gone; now the next begins
  while it still lies, so the floor is cut up by two melds at once and the safe ground is what both leave.
- **Thunder fairer, so its strikes are your fault** (`thunder.lock`, `thunder.clap`): each strike's ring stops following the
  hero 0.6 s before the bolt (0.25 s today), and the clap after it reaches 0.75 tile, not 3.2: step out of the ring as it
  stops and you are clear.
- **Fewer moves that are nothing to dodge**: the wheel between his charge's runs quicker (`wheel.rate` 1.5), Winded shorter
  (`winded.rate` 2.4: 1.3 s), Spent shorter (`spent.rate` 3.0: 1 s), Flame, Lightning and Poison quicker to cast
  (`flame.rate` 1.6, `lightning.rate` 1.8, `poison.rate` 1.8).
- **The stomp's rings back to 4.8 tiles** (5.5 in the first pass): at 5.5 a hero at its edge could not walk out of the
  first ring in time (the run's "too quick").
- **The fight run reads all of it** (`check_boss_profile.gd`): the lanes (a hero in one is safe), each zap's round, the
  chasing strike, the aimed meteors where they fall; and for him, each hit the good player takes is sorted: **marked with time
  to walk out of it** (the hero inside it when it was drawn, and 0.25 s to see it plus the walk out at his pace no more than the
  time left), **marked but too quick** from where he stood, or **unmarked**.

### The final numbers, second pass (`boss_fear.gd`, "wsboss")

| Lever | Today | First pass | **Second pass** | What it does |
|---|---|---|---|---|
| life | x1 (30600) | x1.4 | **x1.3 (39780)** | a good fight 139 s (86 to 206 by hero) |
| hit, pause | x1, 0.45-0.95 s | x1.4, x0.4 | **x1.4, x0.4** | as the first pass |
| charge: rate, half, hit, aim | x1, 1.35, x1, - | x1.3, 1.7, x0.85, - | **x1.3, 1.5, x0.8, each run turned at the hero** | his basic 31% |
| chase: after the charge, after the slam, mark, reach, hit | - | - | **both, 0.6 s, 1.3, x0.6** | 25% a strike |
| wheel, Winded, Spent: rate | 1, 1, 1 | 1, 1.8, 1.5 | **1.5, 2.4, 3.0** | less of the fight nothing to dodge |
| gore: reach | 3.4 | 4.2 | **4.2** | 31% |
| stomp: rate, reach | 1, 4.5 | 1.4, 5.5 | **1.4, 4.8** | the first ring 21% |
| power: mark, reach, hit | 0.55 s, 1.35, x1 | 0.70, 1.7, x0.4 | **0.70, 1.7, x0.35** | 12 to 14% a blow |
| flame: rate, reach, hit, aimed | 1, 1.05, x1, - | 1.3, 1.35, x0.75, - | **1.6, 1.35, x0.5, three a cast aimed** | 13 to 15% a meteor |
| frost: reach | 0.55 | 0.75 | **0.75** | 17% |
| lightning: rate, burst, swell | 1, 3, 0.6 s | 1, 3.5, 0.6 s | **1.8, 2.2, 0.8 s** | the burst 31% |
| the orb's zaps: marked, reach, every, hit | -, 7 tiles from the orb, 0.75 s, x1 | as today | **0.6 s, 1.1, 0.55 s, x1.2 (zap)** | 7 to 8% a zap |
| poison: rate | 1 | 1 | **1.8** | |
| meld: overlap | waits for the floor | as today | **begins while it lies** | |
| slam: hit, lanes, gap, mark | x1, -, -, - | x1.6 | **x2.4, four lanes, 0.9 either side, 0.45 s** | 16% |
| thunder: hit, lock, clap | x1, 0.25 s, 3.2 | x0.7 | **x0.7, 0.6 s, 0.75** | 17 to 24% a strike |
| wildfire, avalanche, blight, fumes: hit | x1 | x0.6, x0.85, x0.7, x0.8 | **as the first pass** | Avalanche 40%, his heaviest |

### The final table, second pass: today, tuned, target

The fight run as in the first pass (the six floor 20 test heroes, the careless player and the good one, `--fixed-fps 30
--phone=1266x585 --touch=1`, headless, `WS_PROFILE_CAP=300`; 10 Dec 2026; both sides one run, today first; every fight won,
14.3 minutes). The good player who never evades (`WS_PROFILE_EVADE=0`): the same, his switch on, six fights.

| | Today (switch off) | **Second pass** | Target (part h, and this pass) |
|---|---|---|---|
| moves begun a minute | 15.8 | **21.5** (charge 4.8, meld 3.8, wheel 2.7, Spent 1.7, Winded 1.6, stomp 1.6, his words 3.7, gore 0.6) | |
| moves to dodge a minute (good) | 9.9 | **35.5** (28.7 to 40.6 by hero) | 36 |
| warnings, s | 0.25-2.79 | **chase 0.60, zap 0.60, slam 0.61, Thunder 0.66, Power 0.70, gore and Frost 0.73, charge 0.74, Eruption 0.75, stomp 0.76, Flame 0.77, Lightning and Scald 0.80; Hailstorm 0.54; Avalanche, Blight 1.65, Wildfire 1.66, Fumes 2.30** | 0.6-0.8 |
| good: hits taken a minute | 4.0 | **2.1** (Warrior 4.4, Tinkerer 2.5, Brawler 1.7, Mage and Ranger 1.4, Warlock 0.9) | about 4 |
| of them: marked with time to walk out / marked, too quick / unmarked | 1.1 / 0.5 / 2.4 | **1.5 / 0.5 / 0.1** | all his own misplays |
| good, never evading: hits a minute (walk out / too quick / unmarked), flasks, falls, fight | | **5.0 (4.3 / 0.4 / 0.3), 0.7, 0.2 (the Warrior once), 138 s** | about 4; 3; 1 in 10 |
| good: flasks, falls | 0, 0 | **0, 0** | 3, 1 in 10 at most |
| good: fight, s | 105 | **139** (86 to 206) | about 150 |
| careless: falls, flasks, fight | 2.0, 2.8, 88 s | **8.5 (6 to 10), 3.0, 112 s** | 5 falls or more, and he does not win |
| basic blow (his charge) | 24% | **31%** | 30% |
| heaviest blow | 31% (Avalanche) | **40% (Avalanche)** | 55% |
| worst move or chain, top of roll | **83% (Power, the careless Warlock)** | **79% (his charge, the careless Ranger, who fell)** | 80% at most |
| worst one harder blow, top of roll | none harder | **55% (Avalanche)** | 60% at most |
| his life | 30600 | **39780** | |

(The careless player "won" in the run because the run raises a fallen hero where he fell and fights on, to measure the whole
fight: every careless hero drank all three flasks and still fell 6 to 10 times; none came through him without falling.)

**Met:** his moves to dodge (35.5 of 36, from 9.9 today), every hit dodgeable by where you stand (of the good player's 2.1 hits
a minute, 2.0 were marked; 0.1 unmarked, against 2.4 today: today his slam's ring and the orb's zaps could not be dodged), the
careless player falling 5 times or more (8.5; 6 to 10 by hero), his basic (31%), rule 3 (79% and 55%; broken today, 83%),
the good fight within a tenth (139 s of 150), his warnings (thirteen of his marks in the band; the rest below).

**The good player who never evades** (walking out of his marks as the good player does, but with no evade to fall back on) is
nearer what was asked: struck 5.0 times a minute (3.3 to 7.9 by hero), 4.3 of them marked with time to walk out, drinking 0.7
flasks a fight (the Warrior 3), and the Warrior fell once.

**Not met:**

- **The good player's hits: 2.1 a minute, not 4** (5.0 for the one who never evades). The bot is very good at
  this: it sees a mark in 0.25 s and walks straight out of it at full pace, every time, and uses its evade on the rest (31 times
  in the Tinkerer's fight). Layering more on him (H3, H4 below) brought it to 2.7 to 2.9, but then chains of his went past four
  fifths of a hero (the charge with its chase 91%, Power 93%) and had to be cut. A person reacts slower than 0.25 s and does not
  always walk the shortest way out: the never-evading run is nearer a person, and the careless player, who does not dodge at
  all, is struck 13 to 24 moves a minute.
- **The good player's flasks: none, not 3.** His blows are each a sixth to a third of a hero and 2.1 of them a minute land on
  the good bot, so its Barrier fills between them. More hits, or harder ones, would drink flasks, but harder ones are against
  this pass (by where you stand, not bigger blows) and rule 3.
- **His heaviest blow 40%, not 55%** (Avalanche): rule 3 holds it, as in the first pass; his chains already reach 79%.
- **Warnings apart from the band.** The Hailstorm's bolts (0.54 s, as today, its own clock); Avalanche, Blight, Wildfire and
  the Fumes are floors laid and then going up (1.65 to 2.30 s), as in the first pass.
- **The 0.5 hits a minute "marked, too quick"**: marked with the hero already inside, with less time left than he needed to
  walk out at his pace. The table does not name them; a trace in H3 found the quick ones to be his charge's lane, the stomp's
  first ring from near its edge and the orb's burst, and H4 cut each (above), from 1.1 a minute to 0.2 to 0.5. Each is still
  one a hero could have stood out of before it was drawn (not in the boar's path, not close in when it stomps), so each is
  a misplay of where he stood, as his words ask.

### The tries, second pass (his switch on; one fight a hero a player; H1 to H3 the Warrior, the Mage and the Tinkerer, then six)

| Try | What changed | To dodge; good hits (walk out / too quick / unmarked) | Careless falls; good fight, flasks | Worst, one harder |
|---|---|---|---|---|
| H1 | the slam's lanes, the zaps marked, his charge turning, meteors aimed (6 a cast), melds overlapping, wheel, Winded, Spent shorter | 28.1; 0.9 | 7.7 | 138% (Flame, aimed meteors on one standing) |
| H2 | H1 and the chasing strike | 36.4; 1.4 | 12 | 84% (charge then chase), 63% (chase) |
| H3 | marks 0.6 s, reaches larger, zaps every 0.55 s | 40.0; 2.9 (1.8 / 1.1 / -) | | 93% (Power) |
| H4 | H3, the orb's burst 2.2 swelling 0.8 s, the stomp 4.8, the charge 1.5 either side (the "too quick" ones found by a trace); six heroes | 40.6; 2.7 (2.5 / 0.2 / 0.0) | 8.5; 171 s, 0.7 | 91% (charge then chase); the good Brawler not won in 300 s |
| H5 | life x1.3, charge x0.9, chase x0.6, Winded x2.4 | 36.9; 2.7 (2.3 / 0.2 / 0.1) | 11.2; 147 s, 0 | 127% (Flame, five aimed meteors) |
| **The table** | H5, aimed meteors 3 a cast, Flame x0.5, charge x0.8 (six heroes, both sides) | **35.5; 2.1 (1.5 / 0.5 / 0.1)** | **8.5; 139 s, 0** | **79% (charge, Ranger, fell), 55% (Avalanche)** |

### The film, second pass

The good Warrior against him, today on the left and tuned on the right, from 60 s into the fight for 36 s
(`WS_PROFILE_FILM_FROM=60`), so that it takes in the end of the saddle and the boar's fall and his first melds on foot, where
his moves overlap: `wsboss_off_beside_on.mp4`, `wsboss_switch_off.mp4`, `wsboss_switch_on.mp4`, `contact_off.png`,
`contact_on.png` (Build's scratchpad, `boss-tuning/wsboss/pass2/`). Tuned: the orb with each zap's round marked where the
Warrior stood and the bolt where it struck, the stomp's rings with the orb still zapping, the boar's fall, Eruption, and his slam's lanes (four gold-dashed wedges of shaded floor with clear lanes between, the ring
broken where they run), Hailstorm with them. In the whole 96 s filmed fight, 11 of his blows landed on the tuned Warrior
(zaps 7 to 11%, a meteor 21%, the chase 22 to 26%, the stomp 18%, the Hailstorm 26%), 9 today (the orb's zaps 6 to 7%, his slam's
ring 4 to 5%, Thunder 4%). His yes to the film, and his switch goes on (`LIVE["wsboss"] = true`).

**The boss-hit check** (`--only=bosshit`), on this branch with origin/release/10-dec merged in: it now runs all its 48 lines. His line (38) is OK: his slam's ring by his entry, x3.36 asked (his x1.4 times the slam's x2.4) and x3.36 struck. Wrong in it, none of them his: 43 and 44 (the Headsman, the Chained, the Fleshmancer, the Queen and the Censor as the game strikes; the Fleshmancer by the table), in both runs; and in the second run 1 and 2, the Unfinished's slam, whose words are drawn at random each run (the first run `volatile`, `leech`: OK; the second `leech`, `lightning`: 55 of her Barrier, not 40).

## The first pass: his blows covering more ground (10 Dec 2026)

(Where the second pass, above, changed a number, the second pass's stands.)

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

### His areas: today, tuned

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

### The final numbers (`boss_fear.gd`, "wsboss")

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

### The final table: today, tuned, target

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

### What was favoured, and why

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

### The tries (his switch on; one fight a hero a player; A to E three heroes, the Warrior, the Mage and the Tinkerer; from the first table six)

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

### The film, and what comes next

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
