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
