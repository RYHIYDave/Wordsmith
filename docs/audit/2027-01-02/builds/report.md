# Are the builds really different?

Four builds for each of the twelve heroes, fought in the real game at hero levels 10, 20 and 50: one sturdy enemy, a crowd of twelve, a boss. Two rounds of 432 fights. No rule of the game was changed. The page is `page.html`, every figure is in `numbers.json`, the builds are in `builds.json`.

**Yes for six heroes, half for three, no for three.** Two builds are one when the harm comes from the same things, at the same distance, with the same hand. A build *matters* if it plays its own way and comes to half the harm of the hero's strongest, or is best at two of six meetings (levels 20 and 50).

| Hero | | Why |
|---|---|---|
| Warrior | REAL CHOICES | Eruption, Blight, Avalanche, Thunder: four fights. The two that hit softer live longer |
| Ranger | REAL CHOICES | One arrow, traps, poison. Not the pack: the animals do 15% of its harm |
| Tinkerer | REAL CHOICES | Turrets, golems, cold fence, rockets. Turrets are best at five of six |
| Demon | REAL CHOICES | Claws, shadow, bonfire. Hell on Earth plays the same as the bonfire |
| Cannoneer | REAL CHOICES | The evenest: barrels, far shots and gun butt are each best at two of six |
| Spellslinger | REAL CHOICES | Four fights. The one last shot is far ahead on a boss |
| Brawler | TWO THAT MATTER | Poison has twice the harm of the next; kicks win in a crowd |
| Gladiator | TWO THAT MATTER | Two swords or the shield. At level 50 two swords also live longer |
| Cleric | TWO THAT MATTER | Fire or the big blow. The ward build has a third of their harm and dies first in a level 50 crowd |
| Mage | ONE WAY ONLY | Four ways to play, but fire is best at all six, with twice the harm of the next |
| Assassin | ONE WAY ONLY | Poison is best at all six, with about four times the harm of the next |
| Necromancer | ONE WAY ONLY | Army, giant and scythe play the same, and the army is best at all six |

## Too strong, too weak (harm at hero level 50; 1.00 is no difference)

| | Ten strongest | Ten weakest |
|---|---|---|
| Talents | Overdrive 1.45, Once More 1.42, Shatter 1.40, Hearth 1.34, Black Vial 1.26 (about 1.65 on one enemy), Warm Hands 1.24, Twin Axes 1.23, Open Graves 1.22, Growth Serum 1.22, Catching 1.19 | Ball 0.42, Gun Arm 0.55, Rally 0.62, Barrage 0.71, Light Feet (Brawler) 0.73, Ring of Bronze 0.78, The Maw 0.79, Snipe 0.80, Heavy Hands 0.81, Red Mist 0.82 |
| Words, melds | Viper 2.38, Hornet 2.12, Needle 2.04, Virulent 2.02, Fumes 1.97, Snakebit 1.93, Blight 1.86, Mire 1.85, Contagion 1.82, Stinger 1.80: **all ten poison** | Dusk 0.88, Haze 0.92, Fogbound 0.96, Wisp 0.97, Skulking 0.98, Disappearing 0.98, Flue 0.99, Garrote 1.00, Onward 1.00, Manacle 1.00: **eight of ten smoke** |
| Uniques (Warrior) | Widowfall 1.42, Death Knell 1.32, The Queen's Glass 1.29, Crowdbreaker 1.29 | The Censor's Seal 0.63. The rest lie within chance |

- **The word makes the build, not the talent.** 210 of 257 talents move the harm by a tenth or less.
- Most of the weakest talents *replace* an attack with a worse one. Without Ball the same Mage hits twice as hard.
- On the floor at level 50 nearly every blow kills an ordinary enemy, so builds feel alike there. Elites and bosses show the difference.
- The six new heroes have no unique of their own. The Ranger's traps open at hero level 25, Snipe at 40.

## THE LIST TO TAP (most difference for least work first)

1. **Poison (word).** Today every hit piles more poison on the same enemy, up to four. It would stay single, and every further hit would pass it to the nearest enemy that has none: the word for crowds, not for everything.
2. **Hearth (Mage).** Today burning enemies always take double from your fire. They would only while you stand in your own burning ground.
3. **Ball (Mage).** Today it takes the place of your tap and hits half as hard. It would burst once more for every burning enemy it touches: light them, then throw.
4. **Black Vial (Assassin).** Today every Deathblow deals all the poison left at once. It would only on an enemy carrying all its marks: you have to wait.
5. **Rally (Ranger).** Today you give up a strong attack for slightly faster animals. They would all jump on the enemy your arrow hit last, and bite as hard as your arrows.
6. **Stitched Together (Necromancer).** Today the giant strikes by himself and you play as with the army. He would strike when you tap, wherever he stands, so you can stay far away.
7. **Smoke (word).** Today enemies in smoke miss you more often, and we could hardly measure it. They would hit each other.
8. **Gun Arm (Tinkerer).** Today sparks replace the golem's fists and hit about half as hard. It would keep its fists and throw the sparks at enemies out of reach.
9. **Hell on Earth (Demon).** Today the fires keep burning after the blast, so you play as before. The blast would burn your whole Blaze out, three times as hard, and you claw it up again from cold.
10. **Answer From Above (Cleric).** Today a blow your ward stops throws a small lightning at the nearest enemy. It would strike the one who hit you, as hard as your best swing.

None of the ten has been tried; their numbers are first guesses.

## What is weak in this test

- One simple machine hand plays everything. Good timing would lift some builds, and the steady rolling in nine builds is the hand I gave them.
- The boss has a boss's life and blows, not its moves. Enemies had more life than on the floor, or nothing could be told apart.
- Talents can be off by about 0.07, words and uniques by 0.1 or more, so the order inside a ten is loose. Words were tried on Warrior and Ranger only, uniques on one Warrior, and guarding or holding counts little in these lists.
- On the line between one build and two: Ranger's pack and one arrow, Warrior's axe and Wall, Cleric's Judge and Storm Caller.
- The order says word slots open at 1/15 and 4/20. The code opens them at 1/20 and 4/30, and the builds follow the code.
- For Build: words of the Vengeful kind now and then stop the game's own code for a hit (`hero_words.gd:558` and `:670`, no `venge`, no `vengeance`); `free_roll.gd:695` once asked after an enemy already gone.
