# Smoking, made to do what its card says (15 Dec 2026)

From the launch audit's ten worst, number 1. Branch `fix/smoke-fair` (from main 6fc1ba2e1). Behind a switch that is OFF:
`class_words.gd SMOKE_FAIR` (`--smokefair=1` for a run). Nothing changes in the game until you say yes.

## What the card says

In front: what it hits is Smoked for 3 s. It loses sight of you beyond 2 tiles and misses 40% of its blows; a boss misses half as
often and never loses you. Behind: a Smoke Cloud for 4 s where the attack lands. While you stand in it, enemies **outside** it
cannot target you.

## What happened before

- **Most monsters never asked.** Only the game's old kinds (skeletons, bats, archers, cultists, daggers, trolls) asked whether
  you were smoked or in a cloud. Every kind with rules of its own, which is every monster of floors 11 to 20 and most of 6 to 10,
  went on as if there were no smoke.
- **The old kinds stood still.** One that lost you held where it was and waited. A Tinkerer who threw her vials at her own feet
  kept a cloud over herself the whole fight and nothing came in after her: on floor 8 she could not be targeted 93% of a 45 s fight
  (42 s unbroken), and she never cleared the pack.

## What happens now (switch on)

- **Every monster asks the same question in the same place:** `monster.gd sees_hero`, used wherever a monster picks you as its
  target, keeps you as it, or aims at you. That covers the old kinds' step, `act1.gd`'s step (shared by every kind with rules of
  its own on floors 6 to 20), and 37 places in 26 files where a kind checks its own sight of you. All 80 kinds of floors 1 to 20
  now ask. A boss never loses you, as the card says.
- **A monster that loses you does not stand still.** It walks to where it last saw you and waits there, looking. Once it is
  **inside** your cloud it can see you, because the card says only enemies outside it cannot. A shooter holds its shot while it
  cannot see you and walks in the same way. Kinds that keep a post of their own (the crossbowmen on the walls, a hound at its
  master's heels) keep it and hold their shot.
- No new number was needed.

## The numbers

The level select's Tinkerer for each floor fought the nearest pack for 45 s, the same pack and the same visit of the floor in every
fight of that floor. Her life was put back each frame and every blow on her was counted. "Untargetable" is the share of the fight
in which every monster in sight of her had lost her to smoke. Harm is shown against the same fight with no word (100).

| Floor (pack) | Word | Untargetable, before → now | Harm, before → now | Pack cleared, before → now |
|---|---|---|---|---|
| 3 (9 archers) | in front | 12% → 20% | 91 → 124 | 12.6 s → 14.8 s |
| 3 | behind, at her feet | 39% → 2% | 57 → 56 | 12.6 s → 6.0 s |
| 8 (9 daggers, a little Fleshmancer) | in front | 0% → 0% | 108 → 69 | 5.3 s → 4.6 s |
| 8 | behind, at her feet | **93% → 0%** | 52 → 120 | **not in 45 s → 3.8 s** |
| 15 (11 inklings) | either | 0% → 0% | none either way | 6.5 s → 4.4 to 5.8 s |
| 19 (10 crossbowmen, 2 knights) | in front | 0% → 0% | 141 → 106 | not in 45 s either way |
| 19 | behind, at her feet | 0% → 13% (5.7 s at most) | 132 → 122 | not in 45 s either way |

In plain words:

- **The untouchable switch is gone.** On floor 8 the cloud at her own feet went from 93% of the fight untargetable to none, and the
  pack that never died now dies in 4 s, because the daggers walk into the cloud after her.
- **On floor 19 the cloud now does something,** where before it did nothing: the crossbowmen on their walls lose her and hold their
  shots, up to 5.7 s at a time, and she takes less harm (132 → 122).
- **The breather is short.** Melee kinds walk in within a second or two, and inside the cloud they see her again. That is the
  card's rule as written.
- **In front**, smoked monsters now come in to find her rather than standing off. She takes more harm on floor 3 (archers walking
  in) and less on floors 8 and 19.
- **Floor 15's nearest pack** (inklings against a level 21 Tinkerer) died in about 6 s and did her no harm either way, so it shows
  nothing. Measuring floor 15 needs a harder pack.

The raw table is `smoke_measure.tsv` beside this paper, written by `--only=smokefair --measure=1`.

## Open

- Scald's steam ("nothing sees you standing in it") has the same hole: the kinds with rules of their own never ask it. It is not
  part of this switch.
- An attack a monster had already begun before it lost you still lands, as today.
- Whether the breather should be longer (for example, a monster that has just entered the cloud taking a moment to find you) is a
  design question for you. It would be a new number, so it is not built.

## Is it a word worth having? (added 15 Dec 2026, later)

With the fair rule on, she took more harm than with no word in four cases (124, 120, 106 and 122 against 100). So two things were
looked at: how much the test wobbles, and a breather.

**The wobble.** The same fight was run three times with different dice. On floor 3 with no word the harm was 112, 121 and 122.
With Smoking in front under the fair rule it was 99, 111 and 124 (124 was the run reported before), against 90, 91 and 111 today.
So on floor 3 in front, the fair rule's "more harm" is about 10 points on the average, inside the wobble's reach. On floor 19 with no
word the harm was 922 to 1,064 across six runs: about 7% either side. Floor 8 is not steady. Its pack once did not come at her at all in a
run (0 blows), and one run there (the switch off, cloud at her feet, third dice) hung the game inside a single frame and never ended.
I could not tell in time whether that hang is the game's or the test's.

**The breather.** One number, `look` in `class_words.json` (with the other Smoke numbers), in seconds; 0 means as before. A monster
that has lost her looks about where it is for that long, then walks in to where it last saw her. I chose this form because it keeps
the card's words true (anything inside the cloud still sees her) and because it stops shooters and melee alike for the same time.
The other form, a monster inside the cloud taking a moment to find her, would need the card to say so. It is set at **0** (as
before) in the game. 2.5 s was measured, one run each:

| Floor | Word | Untargetable: before / fair / fair + 2.5 s | Harm (no word = 100): before / fair / fair + 2.5 s | Pack cleared: before / fair / fair + 2.5 s |
|---|---|---|---|---|
| 3 | in front | 12% / 20% / 12% | 91 / 124 / 91 | 12.6 / 14.8 / 12.6 s |
| 3 | behind, at her feet | 39% / 2% / **48%** (2.0 s at most) | 57 / 56 / **40** | 12.6 / 6.0 / **7.5 s** |
| 8 | in front | 0 / 0 / 0 | 108 / 69 / 83 | 5.3 / 4.6 / 5.3 s |
| 8 | behind, at her feet | 93% / 0% / 18% (1.2 s) | 52 / 120 / **83** | not in 45 s / 3.8 / 6.8 s |
| 19 | in front | 0 / 0 / 0 | 141 / 106 / **94** | not in 45 s, all three |
| 19 | behind, at her feet | 0% / 13% / 14% (**6.4 s**) | 132 / 122 / **143** | not in 45 s, all three |

What it says, in plain words: 2.5 s does what you want on floors 3 and 8, and in front on 19. It does not on floor 19 with the
cloud at her feet: there the harm went up (143), and one stretch lasted 6.4 s, longer than the cloud. The crossbowmen hold their
shots from their walls, and the king's knights come in. Floor 15's nearest pack still shows nothing. So **the number is not set**:
it needs another round, with three runs a case and a harder floor 15 pack. One more gap: a kind that moves by its own rules (the
inkling's sliding ink) does not wait out the breather. The check shows this as its one WRONG line.

**The card.** The breather keeps the card's words true as they are ("enemies outside it cannot target you"). No word of the card
would need to change.

## The second round: setting the breather's number (added 19 Dec 2026)

Three runs a case, the dice another each run (`seed(4242 + floor + 1000 x run)`); the mean, and the spread (lowest to highest)
in brackets. Harm against the mean of the same floor's no-word fights (100). The whole table, with "longest unbroken" and harm
by kind, is `smoke_round2_table.md`; the rows are `smoke_round2.tsv` (made by `smoke_table.py`).

**Mended first.**
- **The measure.** A word picked up in a fight queued the gear screen that offers it, and the open screen held the game still: the
  floor 8 run that "hung" was this. The measure now lets go of that offer every frame (and would shut the screen and count it if it
  opened all the same: it never had to). Floor 8's old hanging case (switch off, cloud at her feet, third dice) now runs to the end.
- **The breather leaked for every kind with rules of its own** (floors 6 to 20: `act1.gd`'s walk). A lost monster whose way was
  "stand and look" still set off each frame and slid a step along its facing, toward her, at about two thirds of its pace. Now it
  stands. The floor 15 inkling's sliding ink (`inkling.gd` tick) asks the same way. Both only with SMOKE_FAIR on. The check's line 8
  is now OK: "lost 3.0 tiles off, after 2.2 s 3.0 (it looked), after 4.5 s 1.5 (it came in)"; 9 checks, 0 wrong.
- **Floor 15** now fights its hardest pack near the stairs (6 bookwardens) instead of the nearest (inklings, which died in 7 s).

**The cloud at her feet** (the case the target is about):

| Floor | Today | SMOKE_FAIR alone | + breather 1.5 s | + breather 2.5 s | + breather 4 s |
|---|---|---|---|---|---|
| 3 untargetable | 38% (35-41) | 13% (2-29) | **33% (28-40)** | 48% (44-51) | 69% (66-73) |
| 3 harm | 70 | 64 | 50 | 52 | 55 |
| 8 untargetable | 35% (5-93) | 0% | 2% (0-3) | 6% (0-18) | 17% (0-33) |
| 8 harm | 59 | **149** | **112** (71-170) | 55 (16-107) | 76 (43-132) |
| 15 untargetable | 0% | 16% (0-25) | 21% (0-39) | 21% (0-39) | 21% (0-39) |
| 15 harm | 60 | 66 | 65 | 65 | 73 |
| 19 untargetable | 0% | 18% (13-28) | 16% (16-17) | 18% (14-23) | 16% (11-23) |
| 19 harm | 92 | 81 | 97 (62-118) | 85 (52-105) | 98 (89-106) |
| 19 longest unbroken | 0 | 6.9 s | 7.3 s | 8.3 s | 7.3 s |

**In front** the breather changes little: untargetable stays 0 to 22% on every floor, and the harm is 97 to 113 on floor 19 (no word
there itself runs 84 to 124), 79 to 102 on floors 3 and 8, 70 to 92 on floor 15.

**What it says.**
- **No single number meets the target on every case.** The breather moves the archers of floor 3 a great deal (they walk in, so
  every second they wait counts), the daggers of floor 8 a little (they rush in and are soon inside the cloud, where the card lets
  them see her), and floor 19 not at all (the crossbowmen keep their walls whatever the number; the share there, about 17%, is
  theirs). Floor 3 asks for about 1.5 s; floor 8 for 4 s or more; floor 15 and 19 do not answer to it.
- **The nearest is 2.5 s**: harm under 100 on average in every case but floor 19 in front (107, inside that floor's own wobble),
  never the 98% of today, but untargetable 48% on floor 3 (more than a third) and 6 to 21% on floors 8, 15 and 19 (less than a
  quarter). 1.5 s fits floor 3 exactly (33%) but leaves floor 8 at 112 harm.
- **The change that would meet it** (not built; a design question): the other form of breather, **a monster that comes inside the
  cloud takes a moment to find her**. The melee kinds (floors 8 and 15) are the ones short of the target, and they lose her only
  on the walk in; a moment inside would lift them without lifting the archers of floor 3, who stay outside. Put with about 1.5 s of
  the present breather. It would need the card's words changed ("enemies outside it cannot target you"). Floor 19's long stretches
  (7 to 8 s unbroken, longer than one cloud, because she keeps throwing new ones) come from the crossbowmen holding their walls:
  a cap on how long a post-keeper stays lost would shorten them.
- **So the number is not set** (0 in `class_words.json`, as before). SMOKE_FAIR stays off.

**Not sure of.** Three runs is still few where the spread is wide: floor 8's harm runs from 16 to 170 between dice; floor 19's
no-word harm runs 84 to 124. Floor 15's "behind" columns came out the same at 1.5 and 2.5 s (the bookwardens were inside the cloud
before either ran out). The "today" column on floors 3 and 8 behind was measured in a later run than the rest, the same way.

## Switched on (20 Dec 2026)

Asked "Should the fair version go in? (Not tonight: it touches every monster, so it gets its own checks and goes out tomorrow.)",
his pick: “Yes, fair version (Recommended)”. So `SMOKE_FAIR` is ON and the breather (`look`) is 2.5 s, as he was shown it. The
check's first lines now hold the breather at 0 themselves (they test the fair rule alone, as they were made); its breather lines
give it 2.5 s as before. The checks and the pictures of that day: `docs/audit/2026-12-20/smoke-fair/`.
