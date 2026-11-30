# The ON A MONSTER texts, rewritten

The Story chat's record (card `shorten-meld-descriptions-so-they-say-what-each`, branch
`story/shorten-meld-descriptions-so-they-say-what-each`). His pattern from the words and melds, kept: the
same wording as the hero's texts (his pick for Power, 30 Nov 2026: "Like the hero's (Recommended)"),
numbers shown on base words; "you" is the hero. Numbers are the game's: hero.gd (a monster's blow on him),
monster.gd, chained_rare.gd (game.ts spawn: Power, Swift, Guarding), words.json.

## The rules he added for monsters (30 Nov 2026)

- Same wording as the hero's texts; "you" is the hero (his pick for Power: "Like the hero's (Recommended)").
- "Attacks come X sooner" is not ours: his words, "Attacks come X sooner is not a phrase we use"; Swift's wait
  between attacks is action speed (his pick: "Action speed (Recommended)").
- A status a monster lays on you that works differently from the hero's of the same name is not named: the
  effect is said plainly. His words: "Don't make monster still and bind the same name but different than hero's
  still and bind"; asked how to fix it, his pick: "No name, just the effect (Recommended)". A status that works
  the same (Burn) keeps its name.

## The base words (all SET by him, 30 Nov 2026)

| Word | On a monster |
|---|---|
| Power | 40% increased damage. 30% increased life. |
| Poison | On hit, take 60% of attack damage as poison damage over 4 seconds. |
| Flame | Converts attack damage to fire damage. On hit, apply Burn. Burn: Take 30% of attack damage as fire damage over 3 seconds. |
| Frost | Converts attack damage to frost damage. On hit, you are slowed by 30% for 2 seconds. |
| Lightning | Converts attack damage to lightning damage. On hit, take 20% more damage for 3 seconds. |
| Swift | 35% increased movement speed. 30% increased action speed. |
| Heavy | On hit, knock you back 0.6 tiles. |
| Twin | Attacks hit twice. |
| Leech | On hit, heal for 100% of the damage dealt. |
| Volatile | On death, explode after 0.7 seconds for 150% of attack damage within 1.8 tiles. |
| Precise | Attacks ignore 50% of your armour. |
| Frenzied | Up to 50% increased action speed, the lower the monster's life. |
| Guarding | Has a Barrier of 20% of maximum life. |
| Lasting | Effects of the monster's attacks are 50% longer. |
| Fleeting | Effects of the monster's attacks are 33% shorter. |
| Vast | 30% increased AOE. |
| Pulling | On hit, pull you up to 0.6 tiles toward the monster. |
| Splitting | On death, splits into 2 monsters, each with 50% life. |
| Hexing | On hit, take 20% more damage for 3 seconds. |
| Stilling | On hit, your cooldowns recover 40% slower for 4 seconds. |
| Binding | On hit, you cannot move for 0.8 seconds, then cannot be held again for 3 seconds. |
| Piercing | Projectiles pass through walls. |
| Bleeding | On hit, take 1.2% of your maximum life as damage per second for 3 seconds. |
| Reaping | On death, rises once after 1.5 seconds with 50% life. Does not affect Bosses. |
| Culling | Deals 60% more damage while you are below 35% life. |
| Surging | Every 5 seconds while you are within 6 tiles, releases a Shockwave within 2.4 tiles for 100% of attack damage after 0.8 seconds. |
| Plundering | On hit, steal 2% of your gold, up to 6. Drops the stolen gold on death. |
| Mirroring | Reflects 15% of damage taken back to you, at most once every 0.4 seconds. |

Sources: hero.gd hurt_by (a monster's blow on him), monster.gd (Swift 778, Frenzied, Vast, Volatile, Splitting,
Reaping, Surging, Mirroring), chained_rare.gd (Power 0.4 and 0.3, Swift's pace 0.35, Guarding 0.2, game.ts
spawn), monsters.gd (Piercing), words.json (city, last, heavy, lasting, fleeting, vast, frenzy, precise).

## The rank II words (all SET by him, 30 Nov 2026)

His pick, asked how they should read: "Full numbers". On a monster a rank II word is its word's share times
1.5 (defs.ts FOE_RANK; monster.gd word_share; hero.gd k; game.ts spawn for Power, Swift and Guarding).

| Word | On a monster |
|---|---|
| Power II | 60% increased damage. 45% increased life. |
| Poison II | On hit, take 90% of attack damage as poison damage over 4 seconds. |
| Flame II | Converts attack damage to fire damage. On hit, take 45% of attack damage as fire damage over 3 seconds. |
| Frost II | Converts attack damage to frost damage. On hit, you are slowed by 45% for 2 seconds. |
| Lightning II | Converts attack damage to lightning damage. On hit, take 20% more damage for 4.5 seconds. |
| Swift II | 52.5% increased movement speed. 45% increased action speed. |
| Heavy II | On hit, knock you back 0.9 tiles. |
| Twin II | Attacks hit twice, the second hit for 150% damage. |
| Leech II | On hit, heal for 150% of the damage dealt. |
| Volatile II | On death, explode after 0.7 seconds for 225% of attack damage within 1.8 tiles. |
| Precise II | Attacks ignore 75% of your armour. |
| Frenzied II | Up to 75% increased action speed, the lower the monster's life. |
| Guarding II | Has a Barrier of 30% of maximum life. |
| Lasting II | Effects of the monster's attacks are 75% longer. |
| Fleeting II | Effects of the monster's attacks are 50% shorter. |
| Vast II | 45% increased AOE. |
| Pulling II | On hit, pull you up to 0.9 tiles toward the monster. |
| Splitting II | On death, splits into 3 monsters, each with 50% life. |
| Hexing II | On hit, take 30% more damage for 3 seconds. |
| Stilling II | On hit, your cooldowns recover 60% slower for 4 seconds. |
| Binding II | On hit, you cannot move for 1.2 seconds, then cannot be held again for 3 seconds. |
| Piercing II | Projectiles pass through walls. (as Piercing: the game gives it nothing more; his pick "Good; same text for those two (Recommended)") |
| Bleeding II | On hit, take 1.8% of your maximum life as damage per second for 3 seconds. |
| Reaping II | On death, rises once after 1.5 seconds with 50% life. Does not affect Bosses. (as Reaping, the same pick) |
| Culling II | Deals 90% more damage while you are below 35% life. |
| Surging II | Every 5 seconds while you are within 6 tiles, releases a Shockwave within 2.4 tiles for 150% of attack damage after 0.8 seconds. |

NEXT: the melds' monster texts (the 23 old melds in words.json foe.page, and the melds in melds52.json).

## The melds on a monster (his pattern, set 30 Nov 2026 with Eruption)

His pick: "Good, that's the pattern (Recommended)": the parts named with no numbers, then the meld's own effect
with its numbers. The parts as said on a monster: Power "increased damage and life"; Poison "deals poison damage
over time"; Flame "converts attack damage to fire damage, applies Burn"; Frost "converts attack damage to frost
damage, slows you"; Lightning "converts attack damage to lightning damage, makes you take more damage"; two
elements "converts 50% of attack damage to X damage and 50% to Y damage"; Swift "increased movement and action
speed"; Heavy "knocks you back"; Twin "attacks hit twice"; Leech "heals on hit"; Volatile "explodes on death";
Precise "ignores armour"; Frenzied "faster at low life"; Guarding "has a Barrier"; Lasting "effects last longer";
Fleeting "effects are shorter"; Vast "increased AOE"; Pulling "pulls you"; Splitting "splits on death"; Hexing
"makes you take more damage"; Stilling "slows your cooldowns"; Binding "holds you in place"; Piercing
"projectiles pass through walls"; Bleeding "deals damage over time"; Reaping "rises once on death"; Culling "hits
harder when you are low"; Surging "releases Shockwaves"; Plundering "steals gold"; Mirroring "reflects damage".
A monster's ground bites every 0.5 seconds (foe_words.gd _tick), so its damage per second is twice its bite.

### The first melds (foe_words.gd, words.json foe.tune)

- ERUPTION (Power, Flame): Increased damage and life, converts attack damage to fire damage, applies Burn. Every 4th attack, erupts within 2.2 tiles for 140% of attack damage as fire damage after 0.8 seconds. SET by him
- AVALANCHE (Power, Frost): Increased damage and life, converts attack damage to frost damage, slows you. Deals 35% more damage while you are slowed.
- THUNDER (Power, Lightning): Increased damage and life, converts attack damage to lightning damage, makes you take more damage. Every 3rd attack, releases a thunderclap within 2 tiles for 100% of attack damage as lightning damage after 0.75 seconds.
- SCALD (Flame, Frost): Converts 50% of attack damage to fire damage and 50% to frost damage, applies Burn, slows you. Fire damage while you are slowed, or frost damage while you are Burning, deals 50% more damage.
- WILDFIRE (Flame, Lightning): Converts 50% of attack damage to fire damage and 50% to lightning damage, applies Burn, makes you take more damage. On hit, leaves a fire where you stand for 4 seconds, at most every 1.5 seconds and 8 at once. Each fire strikes you within 1.4 tiles every second for 25% of attack damage.
- FUMES (Flame, Poison): Converts attack damage to fire damage, applies Burn, deals poison damage over time. On death, leaves a poison cloud within 1.6 tiles for 6 seconds that deals 30% of attack damage per second. If anything Burning enters the cloud, the cloud explodes within 2.2 tiles for 200% of attack damage as fire damage.
- HAILSTORM (Frost, Lightning): Converts 50% of attack damage to frost damage and 50% to lightning damage, slows you, makes you take more damage. Every 5 seconds while you are within 9 tiles, hail falls on you within 1.4 tiles for 80% of attack damage as frost damage after 1.1 seconds.
- CONTAGION (Lightning, Poison): Converts attack damage to lightning damage, makes you take more damage, deals poison damage over time. On death, leaves a cloud within 1.5 tiles for 5 seconds that deals 12% of attack damage as lightning damage every 0.7 seconds.
- DEMOLITION (Power, Volatile): Increased damage and life, explodes on death. The explosion goes off after 1.8 seconds within 3.4 tiles for 220% of attack damage.
- POWDERKEG (Flame, Volatile): Converts attack damage to fire damage, applies Burn, explodes on death. The explosion leaves burning ground within 1.6 tiles for 4 seconds that deals 40% of attack damage as fire damage per second.
- SHATTER (Frost, Volatile): Converts attack damage to frost damage, slows you, explodes on death. On death, fires 8 ice shards in every direction, each for 50% of attack damage as frost damage.
- CHAIN REACTION (Lightning, Volatile): Converts attack damage to lightning damage, makes you take more damage, explodes on death. As the explosion goes off, lightning strikes you within 4.5 tiles for 60% of attack damage.
- RUPTURE (Poison, Volatile): Deals poison damage over time, explodes on death. On death, leaves a poison cloud within 2 tiles for 5 seconds that deals 30% of attack damage per second.
- FORKING (Twin, Lightning): Attacks hit twice, converts attack damage to lightning damage, makes you take more damage. Each lightning hit strikes again within 0.9 tiles of where you stood for 45% of attack damage after 0.5 seconds.
- SHIVER (Precise, Frost): Ignores armour, converts attack damage to frost damage, slows you. 22% chance to deal a critical hit for 150% damage. A critical hit slows you by 60% for 0.45 seconds.
- RIME WARD (Guarding, Frost): Has a Barrier, converts attack damage to frost damage, slows you. Hitting the Barrier slows you by 40% for 1.5 seconds, at most every 0.6 seconds.
- IMPLODE (Pulling, Volatile): Pulls you, explodes on death. On death, pulls you in from up to 4.5 tiles, then explodes after 1.2 seconds within 2.6 tiles for 180% of attack damage.
