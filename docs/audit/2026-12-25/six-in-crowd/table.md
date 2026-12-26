# The six new heroes in the crowd: the table

## As they are, before anything was changed (b8cafe1ec)

One crowd of a floor against one hero, from the first of them born to the last of them down. The crowd is brought up to the floor's full number at once
(30 on floor 2, 50 on floor 6, 70 on floor 11, 100 on floor 16; two to three times as many in all). The floor's packs stay where they lie and come if they are
woken; its boss and its named ones are put away. Hero, level and gear are what the level select hands over for that floor. Three crowds of each floor (the
"seeds") for the middling hand, one for the hand that never dodges. Every run is a line in `before.jsonl`; the table is made of it by
`python3 tools/six_crowd.py table before.jsonl`.

The level select puts the words in the bag and not on the moves. So everything is measured twice: the moves alone, and with Fire on the tap and Power on the
hold, as a player sets them.

**In a word**

- **The Assassin cannot do it.** With his moves alone he needs two and a half times as long as the middle of the Warrior, the Mage and the Ranger (x2.46): two
  minutes for a crowd the Mage is through in twenty to thirty seconds. He loses 6.6 whole lives a crowd where the Warrior loses 2.2. He seldom dies of it (1 in
  12) and has 94% of his life as the last one goes: he gets back what they take. But it is not a fight, it is a siege: he fells one at a time.
- **With Fire on his stab the same Assassin is fine** (x0.98, no fall): the fire splashes, and does for him what his moves do not. So the
  weakness is in the moves, and one word hides it.
- **The other five can do it.** Necromancer x0.67, Cannoneer x0.99, Cleric x0.98, Spellslinger x1.08, Gladiator x1.22 (aim: 0.75 to 1.25); life left at the
  end 71% to 100% of theirs (the old three: 70%, 89%, 95%).
- **Two to keep an eye on, neither a case for a change.** The Necromancer is a little too quick with his moves alone (x0.67; x0.82 with words); the Mage is
  quicker still (x0.56). The Gladiator is on the line: 2 falls in 12 against the Warrior's 1 in 12 with the middling hand, 2 in 4 against 1 in 4 with the hand
  that never dodges; but he loses less life a crowd than the Warrior (1.8 against 2.2), and with words he does not fall at all.
- **The Warrior is the slowest of the old three** (x1.26, 1 fall in 12). He is himself a hair outside the band the six are held to.

How exact is it: the game throws its own dice, so the same crowd run twice differs by up to a tenth in seconds (Warrior, floor 2: 46.4 s and 42.6 s). A single
number with three seeds is good to about that; the column over all four floors is better.

Two runs (the Cleric and the Gladiator, floor 6, third crowd) stood still without a word after they had begun and were run again by themselves; both then went
through. The runner now does that by itself. Why the game stood still was not looked into.

### Before: His moves alone, no words on them; the middling hand, 3 seeds

| Hero | Floor 2, 30 at once: seconds (felled a second) | Floor 6, 50 at once: seconds (felled a second) | Floor 11, 70 at once: seconds (felled a second) | Floor 16, 100 at once: seconds (felled a second) | Seconds, over the middle of the old three | Lowest life, floor by floor | Left at the end | Lives lost a crowd | Flasks a crowd | Falls |
|---|---|---|---|---|---|---|---|---|---|---|
| warrior | 36 (2.6) | 33 (4.1) | 73 (3.5) | 54 (4.0) | x1.26 | 52% / 54% / 34% / 36% | 70% | 2.2 | 2.2 | 1 in 12 |
| mage | 15 (5.3) | 17 (7.4) | 32 (8.0) | 21 (10.2) | x0.56 | 80% / 57% / 100% / 98% | 89% | 0.9 | 0.3 | 0 in 12 |
| ranger | 30 (3.0) | 29 (4.7) | 83 (3.1) | 50 (4.9) | x1.18 | 62% / 76% / 79% / 64% | 95% | 2.0 | 0.0 | 1 in 12 |
| necromancer | 16 (5.4) | 23 (5.8) | 36 (7.1) | 29 (7.9) | x0.67 | 100% / 75% / 100% / 75% | 99% | 1.0 | 0.2 | 0 in 12 |
| assassin | 66 (1.4) | 72 (1.8) | 120 (2.1) | 121 (1.9) | x2.46 | 37% / 38% / 59% / 36% | 94% | 6.6 | 1.6 | 1 in 12 |
| cannoneer | 22 (4.0) | 31 (4.3) | 59 (4.4) | 44 (5.5) | x0.99 | 58% / 44% / 42% / 58% | 74% | 1.6 | 1.0 | 1 in 12 |
| gladiator | 28 (3.2) | 40 (3.5) | 68 (3.9) | 54 (4.0) | x1.22 | 67% / 34% / 26% / 41% | 71% | 1.8 | 0.9 | 2 in 12 |
| cleric | 21 (3.8) | 32 (4.2) | 56 (4.6) | 45 (4.9) | x0.98 | 63% / 59% / 58% / 48% | 83% | 1.2 | 0.5 | 1 in 12 |
| spellslinger | 28 (3.6) | 25 (5.4) | 61 (4.3) | 61 (3.9) | x1.08 | 88% / 64% / 85% / 80% | 100% | 1.4 | 0.1 | 0 in 12 |

### Before: His moves alone, no words on them; the hand that never dodges, 1 seed

| Hero | Floor 2, 30 at once: seconds (felled a second) | Floor 6, 50 at once: seconds (felled a second) | Floor 11, 70 at once: seconds (felled a second) | Floor 16, 100 at once: seconds (felled a second) | Seconds, over the middle of the old three | Lowest life, floor by floor | Left at the end | Lives lost a crowd | Flasks a crowd | Falls |
|---|---|---|---|---|---|---|---|---|---|---|
| warrior | 33 (2.6) | 33 (4.0) | 84 (3.0) | 56 (3.9) | x1.31 | 1% / 35% / 37% / 35% | 74% | 2.6 | 2.5 | 1 in 4 |
| mage | 16 (5.4) | 14 (9.2) | 37 (7.0) | 23 (9.5) | x0.58 | 100% / 35% / 100% / 100% | 94% | 1.2 | 0.8 | 0 in 4 |
| ranger | 27 (3.2) | 32 (4.1) | 91 (2.8) | 31 (7.0) | x1.09 | 57% / 62% / 87% / 83% | 92% | 2.2 | 0.0 | 0 in 4 |
| necromancer | 13 (6.0) | 20 (6.6) | 36 (7.1) | 22 (9.7) | x0.59 | 100% / 86% / 85% / 42% | 90% | 1.3 | 0.0 | 0 in 4 |
| assassin | 50 (1.7) | 60 (2.2) | 104 (2.5) | 124 (1.8) | x2.17 | 1% / 35% / 77% / 35% | 92% | 6.5 | 2.0 | 1 in 4 |
| cannoneer | 21 (4.1) | 32 (4.2) | 59 (4.3) | 36 (6.1) | x0.96 | 35% / 35% / 35% / 36% | 64% | 1.6 | 1.0 | 0 in 4 |
| gladiator | 41 (2.1) | 40 (3.3) | 58 (4.3) | 54 (4.0) | x1.31 | 4% / 2% / 100% / 36% | 69% | 2.4 | 1.8 | 2 in 4 |
| cleric | 25 (3.5) | 34 (3.9) | 60 (4.2) | 43 (5.1) | x1.06 | 36% / 0% / 35% / 61% | 66% | 2.1 | 2.0 | 1 in 4 |
| spellslinger | 30 (2.9) | 32 (4.1) | 59 (4.4) | 37 (5.9) | x1.05 | 40% / 68% / 86% / 87% | 95% | 2.5 | 0.2 | 0 in 4 |

### Before: Fire on the tap, Power on the hold; the middling hand, 3 seeds

| Hero | Floor 2, 30 at once: seconds (felled a second) | Floor 6, 50 at once: seconds (felled a second) | Floor 11, 70 at once: seconds (felled a second) | Floor 16, 100 at once: seconds (felled a second) | Seconds, over the middle of the old three | Lowest life, floor by floor | Left at the end | Lives lost a crowd | Flasks a crowd | Falls |
|---|---|---|---|---|---|---|---|---|---|---|
| warrior | 22 (3.9) | 26 (5.2) | 52 (5.1) | 42 (5.2) | x1.23 | 68% / 64% / 52% / 41% | 68% | 1.2 | 0.3 | 0 in 12 |
| mage | 16 (5.4) | 14 (9.3) | 26 (10.0) | 21 (10.2) | x0.68 | 100% / 70% / 100% / 100% | 96% | 0.6 | 0.1 | 0 in 12 |
| ranger | 21 (4.3) | 24 (5.7) | 50 (5.2) | 30 (7.4) | x1.08 | 91% / 78% / 86% / 86% | 100% | 0.9 | 0.0 | 0 in 12 |
| necromancer | 15 (5.6) | 18 (6.7) | 36 (7.3) | 27 (8.2) | x0.82 | 72% / 100% / 100% / 84% | 92% | 0.9 | 0.0 | 1 in 12 |
| assassin | 17 (5.0) | 26 (5.3) | 36 (7.0) | 33 (6.8) | x0.98 | 92% / 90% / 98% / 84% | 100% | 0.6 | 0.0 | 0 in 12 |
| cannoneer | 25 (3.5) | 24 (5.6) | 56 (4.8) | 31 (7.1) | x1.16 | 57% / 66% / 70% / 77% | 82% | 1.0 | 0.5 | 0 in 12 |
| gladiator | 22 (4.0) | 26 (5.2) | 51 (5.1) | 40 (5.4) | x1.20 | 75% / 57% / 78% / 79% | 85% | 1.1 | 0.3 | 0 in 12 |
| cleric | 24 (3.5) | 25 (5.1) | 48 (5.4) | 38 (5.8) | x1.18 | 77% / 62% / 52% / 64% | 77% | 1.1 | 0.3 | 1 in 12 |
| spellslinger | 19 (4.3) | 20 (6.2) | 44 (5.9) | 34 (6.7) | x1.01 | 92% / 87% / 96% / 87% | 100% | 0.8 | 0.0 | 0 in 12 |

### Before: Fire on the tap, Power on the hold; the hand that never dodges, 1 seed

| Hero | Floor 2, 30 at once: seconds (felled a second) | Floor 6, 50 at once: seconds (felled a second) | Floor 11, 70 at once: seconds (felled a second) | Floor 16, 100 at once: seconds (felled a second) | Seconds, over the middle of the old three | Lowest life, floor by floor | Left at the end | Lives lost a crowd | Flasks a crowd | Falls |
|---|---|---|---|---|---|---|---|---|---|---|
| warrior | 23 (3.7) | 24 (5.5) | 57 (4.5) | 43 (5.0) | x1.16 | 36% / 36% / 58% / 52% | 69% | 1.4 | 0.5 | 0 in 4 |
| mage | 17 (5.2) | 12 (11.3) | 38 (6.5) | 22 (9.9) | x0.69 | 100% / 50% / 100% / 66% | 80% | 0.9 | 0.0 | 0 in 4 |
| ranger | 22 (4.0) | 30 (4.5) | 63 (4.0) | 29 (7.6) | x1.13 | 82% / 62% / 100% / 92% | 100% | 1.1 | 0.0 | 0 in 4 |
| necromancer | 14 (6.4) | 21 (6.1) | 37 (7.0) | 29 (7.5) | x0.81 | 100% / 100% / 100% / 100% | 100% | 0.9 | 0.0 | 0 in 4 |
| assassin | 18 (4.9) | 31 (4.3) | 36 (7.1) | 30 (7.4) | x0.94 | 92% / 72% / 95% / 73% | 100% | 0.8 | 0.0 | 0 in 4 |
| cannoneer | 21 (4.2) | 30 (4.4) | 57 (4.5) | 31 (7.0) | x1.11 | 35% / 36% / 98% / 73% | 88% | 1.2 | 0.8 | 0 in 4 |
| gladiator | 25 (3.5) | 33 (4.0) | 45 (5.5) | 59 (3.7) | x1.31 | 35% / 60% / 35% / 51% | 72% | 1.6 | 0.8 | 0 in 4 |
| cleric | 24 (3.6) | 32 (4.2) | 49 (5.2) | 34 (6.4) | x1.14 | 36% / 36% / 98% / 66% | 84% | 1.2 | 0.8 | 0 in 4 |
| spellslinger | 23 (3.7) | 18 (7.2) | 56 (4.6) | 33 (6.6) | x1.00 | 84% / 89% / 86% / 88% | 100% | 1.0 | 0.0 | 0 in 4 |


## The Assassin after

The same crowds, the same hand. His moves alone with the middling hand were run twice over (24 crowds), because one run differs from the next by a tenth. Every
run is a line in `after.jsonl`. The other eight were not run again: nothing of theirs was changed.

| | Floor 2: seconds (felled a second) | Floor 6 | Floor 11 | Floor 16 | Over the middle of the old three | Lowest life, floor by floor | Left at the end | Lives lost a crowd | Flasks a crowd | Falls |
|---|---|---|---|---|---|---|---|---|---|---|
| **before.** His moves alone, no words on them; the middling hand | 66 (1.4) | 72 (1.8) | 120 (2.1) | 121 (1.9) | x2.46 | 37% / 38% / 59% / 36% | 94% | 6.6 | 1.6 | 1 in 12 |
| **after** | 32 (2.7) | 47 (2.9) | 64 (4.0) | 68 (3.3) | x1.36 | 64% / 60% / 81% / 44% | 97% | 2.8 | 0.1 | 0 in 24 |
| **before.** His moves alone, no words on them; the hand that never dodges | 50 (1.7) | 60 (2.2) | 104 (2.5) | 124 (1.8) | x2.17 | 1% / 35% / 77% / 35% | 92% | 6.5 | 2.0 | 1 in 4 |
| **after** | 35 (2.4) | 49 (2.8) | 77 (3.3) | 48 (4.5) | x1.38 | 36% / 40% / 36% / 40% | 98% | 4.1 | 0.5 | 0 in 4 |
| **before.** Fire on the tap, Power on the hold; the middling hand | 17 (5.0) | 26 (5.3) | 36 (7.0) | 33 (6.8) | x0.98 | 92% / 90% / 98% / 84% | 100% | 0.6 | 0.0 | 0 in 12 |
| **after** | 15 (5.0) | 24 (5.7) | 40 (6.5) | 29 (7.5) | x0.93 | 96% / 95% / 91% / 94% | 100% | 0.4 | 0.0 | 0 in 12 |
| **before.** Fire on the tap, Power on the hold; the hand that never dodges | 18 (4.9) | 31 (4.3) | 36 (7.1) | 30 (7.4) | x0.94 | 92% / 72% / 95% / 73% | 100% | 0.8 | 0.0 | 0 in 4 |
| **after** | 18 (4.7) | 27 (5.0) | 42 (6.2) | 31 (7.1) | x0.96 | 91% / 100% / 93% / 83% | 100% | 0.6 | 0.0 | 0 in 4 |

**In a word**

- With his moves alone he went from x2.46 to x1.36 of the middle of the old three, from 6.6 lives lost a crowd to 2.8, from 1 fall in 12 to none in 24. Floors 2
  and 11 are in the band (x1.19, x1.02); **floors 6 and 16 are not (x1.77, x1.62).** The aim was 1.25, so with his moves alone it is not wholly met.
- What is left is not the crowd. In the same crowds with the floor's packs put away he is x1.10 (floor 6: 29 s, the Warrior 28; floor 16: 42 s, the Warrior 48).
  On floor 6 as it lies he gives 77 stabs instead of 47 and four chains more: as far as the counts tell, they go into the few big ones who stand among the
  rabble, one at a time, where the Warrior's and the Mage's wide blows reach a big one along with the rest.
- With Fire on the stab he is x0.93 (x0.98 before) and loses 0.4 lives a crowd, the least of the nine.
- **Tried and not taken:** harder blows (six.gd `even` 1.35 instead of 1.2) on floors 6 and 16: 44 and 67 s against 47 and 68. It would have made him stronger
  against bosses for next to nothing in the crowd.
- **Proposed, not built, not measured:** leave him so. He is the one who kills the one who matters, and a word mends the rest. If he is to be nearer the band
  without a word, the place is the big one in the way: let a mark on one who is neither rabble nor boss count for more in the chain (now 72% of his damage each).
- His own row for how much a crowd's blow takes from him (the brief's last resort) was not needed: he does not fall, and 97% of his life is there at the end.
- **JUGGLING in a crowd, unchanged:** of forty round him 3 knives fell 3, 6 fell 5, 9 fell 8 to 10. The marks they leave gather on two or so, so a chain can follow.

## Since then: marks enough for all of them

Where he has marks enough for everybody within his reach, the chain now goes through the light ones first and ends at the big one (before, it ended at whoever
stood at the edge). It is a rule for the end of a crowd and changes the table by nothing one can measure: floors 6 and 16 again, moves alone, three crowds each: 48,
47, 51 s and 51, 74, 76 s (47 and 68 s on the average before). One fall in those six (floor 16, third crowd): with them it is 1 fall in 30 crowds, not none in 24.

PARTING CUT in the chain: the ring opens round the last of the eight, and he ends at the crowd's edge. In 14 chains through thirty it reached 1.5 others on the
average, and in 4 of them nobody. In a throng it is worth less than its card sounds. Not changed. If it should be worth its place: round every one he went through (within one
tile of any of them stood 4.2 on the average).
