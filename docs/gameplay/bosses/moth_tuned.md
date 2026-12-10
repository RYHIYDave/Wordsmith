# The Moth, tuned (her blows covering more ground)

Floor 20's boss, the campaign's last (`godot/scripts/act3/moth.gd`, her marks `act3/moth_marks.gd`, drawn by
`act3/moth_paint.gd`, her numbers `assets/act3/moth.json`). Tuned as the Prince (docs/gameplay/bosses_and_barrier.md part ab)
and the Princess (part aa) were.

**HIS WORDS.** Of the Moth, how she moves: “Slow, heavy wingbeats”. Of every boss: “Then balance him.  Take damage speed and life
into account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”. And his standing
pick for a boss whose blows a good player simply walks out of, 5 Dec 2026, the Troll Chieftain: “Blows cover more ground
(Recommended)”. Today a good player is struck by her half a time a minute.

Tuned by Build in the fight run (`--only=bossprofile --boss=moth`, `WS_FEAR`; branch build/tune-moth, from release/10-dec
dab33a51) to her CASTER targets (part h). Her character is kept: she hovers and drifts, her wings beat one slow beat in 2.4 s,
and each of her moves still begins at the top of a beat and ends there. Her moves, her looks, her phases, her landing on the
book and her death are as they are; her numbers move, and what her moves cover.

**Her own switch, `LIVE["moth"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the
film and said yes (PICTURES FIRST: her ghost wing's cone, her shadow and her phantoms' lanes are drawn larger; her moves come
quicker). With her switch off every number, area, mark and clock is as today, line for line.

**Today, as the fight run finds her:** 11.4 moves begun a minute, because after each move she waits a whole wingbeat (2.4 s)
before the next can begin. Her warnings 0.75 to 1.05 s (the band 0.7 to 0.9). A good player is struck 0.5 times a minute, never
falls and never drinks; her ghost wing (her basic) is 17% of a hero, her Eclipse 20%.

## What was built (her switch on only)

- **Wired** (`boss_fear.gd` "moth"; `act1.gd` for each move's `rate`, `after`, `cooldown`, `first`, `near`, `far`, `hit`).
  With no wait after a move (`after` 0) her next move begins at once, at the top of the beat the last one ended on, not a whole
  beat later: still on her slow wingbeat, as he picked her.
- **What her moves cover, each warning drawn at that size, in the enemy's pink and gold:** the ghost wing's cone
  (`buffet.deg`, `buffet.tiles`), drawn on the floor at its real width and length; her Eclipse shadow (`eyes.size`), its edge
  drawn at its whole size from its warning on, as the shadow grows to it; her phantoms' lanes (`swarm.half`), drawn at their
  real width; the Unwriting's band (`beat.wide`).
- **When her marks are laid** (`buffet.mark`, `eyes.mark`, `swarm.mark`: seconds into her move), so each warning sits in the
  band.
- **Her phantoms and the Unwriting's ring keep her move's clock** (`r`): a quicker move glides and rolls quicker, as drawn.
- **A real fault found and mended, behind her switch:** on the book (her last phase), once the hero stood more than 5.4 tiles
  off, she set off after him though she cannot move there, and was held in her walk for good: she made no move again. Her
  switch on, she stays standing on the book and goes on with the Unwriting. (Her switch off, as today.)
- **The fight run reads her truly** (`check_boss_profile.gd`): the ghost wing the cone before her, from its cone marked to its
  blow; her Eclipse her shadow, from its edge's warning to its blow; her phantoms their three lanes, from their marks to the
  phantom of his lane passing; the Unwriting's ring rolling out, from her rearing to its passing under him. Her Hush (the dust
  she lays and sheds) is ground that bites again and again, not a blow: counted apart. Each blow of her phantoms and her ring is
  told as her move's (`fear_move`).
- **`check_boss_hit.gd`** has her line, as the Prince's: a phantom of hers by her FEAR entry, her switch turned on for it and
  put back.

## Her areas: today, tuned

| Move | Today | **Tuned** | |
|---|---|---|---|
| Ghost wing (her basic): the cone before her | 140 degrees, 9 tiles; from 8 tiles off | **160 degrees, 10 tiles; from 9.5 off** | drawn at that width and length |
| Eclipse: her shadow cast at him | its size | **x1.15 its size** | its edge drawn at its whole size from its warning on |
| Phantoms: each of three lanes | 2 tiles either side | **2.4 either side** | drawn at that width |
| The Unwriting (on the book): the ring's band | 0.75 either side | **0.9 either side** | |
| Her Hush | | **as today** | |

## The final numbers (`boss_fear.gd`, "moth")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | x1 (20124) | **x0.8 (16099)** | |
| hit (all her blows) | x1 | **x1** | each move's own below |
| ghost wing: rate, after, mark, far, hit | 1, a wingbeat, 0.25 s, 8, x1 | **1.1, 0, 0.05 s, 9.5, x0.76** | cone 0.86 s before it strikes (0.75); 13% of a hero, her basic |
| Eclipse: rate, after, cooldown, first, mark, hit | 1, a wingbeat, 11 s, 6 s, 0.3 s, x1 | **1.15, 0, 8 s, 5 s, 0.25 s, x1.1** | its edge 0.80 s before it strikes (0.87); 22 to 31%, her heaviest |
| phantoms: rate, after, cooldown, first, mark, hit | 1, a wingbeat, 13 s, 9 s, 0.3 s, x1 | **1.25, 0, 9 s, 7 s, 0.45 s, x1.1** | their lanes 0.82 s before the phantom (1.05) |
| the Unwriting: rate, cooldown | 1, 3.2 s | **1.1, 2.4 s** | its warning 0.78 s (0.80) |
| her Hush: rate, after, cooldown | 1, a wingbeat, 9 s | **1.25, 0, 16 s** | apart (ground, not a blow) |
| her drift, her phases, her landing, the songbird | | **as today** | |

## The final table: today, tuned, target

The fight run (the six floor 20 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 10 Dec 2026; one fight a hero a player; today with her switch off, tuned with it on and the table as it stands). Every
fight won but one each side: the good Brawler, 150 s, today and tuned (below).

| | Today (switch off) | **Tuned** | Target (part h, a caster) |
|---|---|---|---|
| moves begun a minute | 11.4 (wing 3.8, Eclipse 1.9, the Unwriting 1.9, Hush 1.7, phantoms 1.3) | **21.5** (wing 11.4, the Unwriting 3.4, Eclipse 2.6, phantoms 2.1, Hush 1.8) | |
| moves to dodge a minute (good) | 7.9 | **19.4** | 39 |
| her Hush to keep out of a minute (good), apart | 7.1 | **7.2** | |
| warnings, s | wing 0.75, Eclipse 0.87, phantoms 1.05, the Unwriting 0.80 | **wing 0.86, Eclipse 0.80, phantoms 0.82, the Unwriting 0.78** | 0.7-0.9 |
| good: hits taken a minute | 0.5 | **4.3** (5.9 in try H, the same entry but her life x0.85) | 5.8 |
| good: flasks, falls | 0, 0 | **0.5, 0.2** (the good Brawler's one fall) | 2-3, 1 in 10 at most |
| good: fight, s | 86 | **85** | 80 |
| careless: falls, flasks, fight | 0.3, 1.3, 53 s | **0.3, 2.0, 46 s** | 3-4 falls |
| basic blow (her ghost wing) | 17% | **12%** | 13% |
| heaviest blow | 20% (Eclipse) | **22% (Eclipse)** | 29% |
| worst move or chain, top of roll | 35% (her wing, the Brawler) | **40% (her phantoms, the Brawler)** | 80% at most |
| worst one harder blow, top of roll | none harder | **34% (Eclipse)** (up to 59% in other runs at this x1.1) | 60% at most |
| her life | 20124 | **16099** | |

Met, or within a fifth: her warnings (all four in the band, today two past it), her basic blow, the good player's fight, rule 3.
The good player's hits are at the edge of a fifth (4.3 in the table's run, 5.9 in try H; the runs are noisy).
**Not met: her moves to dodge** (19.4 of 39), **her heaviest blow** (22% of 29%), **the good player's flasks** (0.5 of 2-3) and
**the careless player's falls** (0.3 of 3-4); the good player's falls 0.2 (of 1 in 10), all the good Brawler's.

- **Her moves to dodge: her wingbeat.** Each of her moves begins at the top of a beat and ends there, one slow beat in 2.4 s,
  as he picked her (“Slow, heavy wingbeats”). Today she waits a whole beat after each move as well (11.4 moves a minute); tuned
  she waits none, so she makes a move every beat: about 25 a minute at most in her first phase (her beat quicker in her later
  two). 39 a minute would need her moves quicker than her wings, which is not her. Her Hush, ground to keep out of, 7.2 a minute
  more, is counted apart (with it, 26.6).
- **Her heaviest blow and rule 3.** Her Eclipse, at the top of its roll (one fight a hero, so the runs differ):
  at x1.15 it reached 62% of a hero (table2), at x1.2 63% and 65% (B, C), past the cap of three fifths (rule 3a); at x1.1 up to
  59% (E), within it. So it stays at x1.1: 22 to 31% of a hero as it lands in the runs (22% in the table's; 29% at x1.15).
- **The careless player's falls and the good player's flasks.** Her blows are a seventh to a quarter of a hero and his Barrier
  fills between them; the breath after a harder blow takes some that follow. A careless player drinks two flasks and mostly stays
  up (0.3 to 1.7 falls in the runs). More falls would need her blows past rule 3 or more of them than her wingbeat allows.
- **The good Brawler**, today and tuned, is not won in 150 s: the run's good player never jumps with the Brawler (his jump crouches
  first), so on the book in her last phase he can neither cross the Unwriting's ring nor come near her through it: he is held
  off and struck by each ring (his one fall in the table's run). A player jumps through it; the run cannot.

## What was favoured, and why

- **No wait after her moves** (`after` 0, every move): today's whole wingbeat between moves is most of why a good player is
  struck half a time a minute. Her moves still begin and end on her beat.
- **Her ghost wing lighter and much more often**: her basic, beaten every beat or two now (11.4 a minute, from 3.8), so x0.76
  (12 to 14% of a hero, from 17%): taking the speed of her blows into account, not a blanket number. Its cone marked at once
  (0.05 s into the move, 0.25 today) and the move x1.1: 0.86 s to see it (0.75 today), in the band.
- **Her wing's cone 160 degrees and 10 tiles, from 9.5 off** (the standing pick, “Blows cover more ground”): 170 and 180 tried
  (B, C), 150 (G); at 170 and wider, within about 5 tiles of her the cone is all but a half of the top and cannot be walked out of
  in its warning, only evaded. Its dashed pink edge is drawn its whole length.
- **Her shadow x1.15** (1.25 tried, C), its edge drawn at its whole size from its warning on, the Eclipse every 8 s (11 today).
- **Her phantoms' lanes 2.4 either side** (2 today), marked at 0.45 s (0.79 s before the phantom), every 9 s (13).
- **The Unwriting every 2.4 s** (3.2 today), its band 0.9 either side (0.75), x1.1 (0.78 s warning; at x1.2, 0.67 to 0.72 s).
- **Her Hush every 16 s** (9 today): her wingbeats now carry more moves; ground that bites again and again is kept apart.
- **Her life x0.8** (x1.0, x0.9 and x0.85 tried: good fights 87 to 100 s).

## The tries (her switch on; one fight a hero a player; six heroes)

| Try | What changed | Good: hits a minute | Careless: falls | Basic, heaviest | Worst, one harder |
|---|---|---|---|---|---|
| A | life 1.0; every move x1.2, no wait after; wing marked at 0.1 s; Eclipse every 8 s x1.5; phantoms every 9 s x1.2, marked at 0.5 s; areas as today | 3.1 | 1.8 | 18%, 34% | 72%, 72% |
| B | life 0.9; moves x1.25 (the Unwriting x1.2); wing at 0.05 s, x0.72, 170 degrees x 10 tiles, from 9.5; Eclipse at 0.25 s, x1.2, shadow x1.15; phantoms at 0.45 s, 2.4 either side; the ring's band 0.9; Hush every 16 s; **her stall on the book mended** | 6.0 | 1.7 | 12%, 25% | 63%, 63% |
| C | B, life 0.85, wing's blow x0.8, 180 x 11 from 10, shadow x1.25, the Unwriting every 1.8 s | 5.6 | 1.5 | 16%, 32% | 73%, 65% |
| D | B, life 0.85, wing's blow x0.76, Eclipse's blow x1.05, shadow x1.2, phantoms' blow x1.1, the Unwriting's move x1.15 | 7.9 | 1.0 | 11%, 22% | 42%, 34% |
| E | D, Eclipse's blow x1.1, the Unwriting every 3.2 s | 7.9 | 1.0 | 11%, 31% | 70%, 59% |
| F | D, wing 160 degrees, Eclipse's blow x1.1, shadow x1.15 (stopped at its time limit, ten fights of twelve) | | | | |
| G | F, wing 150 degrees | 8.0 | 1.0 | 13%, 24% | 54%, 49% |
| H | F, the wing's move x1.1 (0.86 s), the Eclipse's x1.15, the Unwriting's x1.1 | 5.9 | 1.0 | 13%, 23% | 70%, 37% |
| I | H, wing's blow x0.72, 9.5 tiles from 9, Eclipse's blow x1.15 | 5.7 | 0.7 | 10%, 22% | 43%, 43% |
| **The table** | H, life x0.8 | **4.3** | **0.3** | **12%, 22%** | **40%, 34%** |
| table2 | the table, wing's blow x0.8, Eclipse's blow x1.15 | 4.5 | 0.8 | 14%, 29% | 70%, **62%** (rule 3 broken) |

(The runs are noisy: one fight a hero, his words rolled each fight; a small change moves a good player's hits by two a minute.)

## The film

- **The film** (the good Warrior against her, 31 s her switch off and then on, the table as it stands; in
  `boss-tuning/moth/`: `moth_switch_off.mp4`, `moth_switch_on.mp4`, `moth_off_beside_on.mp4`, `contact_off.png`,
  `contact_on.png`). Off: 6 moves in 31 s (her wing twice, her Hush twice, the Eclipse, the phantoms); warnings wing 0.75 s,
  Eclipse 0.87 s, phantoms 1.09 s; none of her blows lands (only her Hush bites). On: 11 moves in 31 s (her wing seven times,
  the Eclipse twice, her Hush, the phantoms); warnings wing 0.86 s, Eclipse 0.80 s, phantoms 0.71 s; her wing's cone drawn on
  the floor its whole 10 tiles in her pink, her shadow's edge in pink as it grows, her phantoms' lanes in pink and gold at their
  width; **the Warrior is struck once, by her Eclipse (20% of him)**, and walks or evades out of the rest.
- **His yes** to the film, and her switch goes on (`LIVE["moth"] = true`); her life (x0.8) into the floor 20 file then.
