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

### The 52 melds and the redone (foe_melds52.gd, foe_melds46.gd, foe_meldsredo.gd; melds52.json tune)

A monster meld's "hold" on him is a slow since stuns were made rare: hero.gd hold_by_meld, 60% slowed (RARE_SLOW)
for the hold's time. A "freeze" set straight on him (Flash Freeze, Icebreaker) still holds him still. A critical
hit is 150% damage (foe_words shiver crit). "Lightning makes you take more damage" stands for the hero's Shock
on him (hero.gd shock_t). REDO marks a redone meld: its first part kept, its added moment after.

- ONSLAUGHT (Twin, Power): Attacks hit twice, increased damage and life. On hit, knock you back 1.4 tiles.
- VIPER (Twin, Poison): Attacks hit twice, deals poison damage over time. A hit while you are poisoned makes the poison deal 100% more damage.
- FLASH FREEZE (Twin, Frost): Attacks hit twice, converts attack damage to frost damage, slows you. A hit while you are slowed freezes you: you cannot act for 0.6 seconds. At most every 4 seconds.
- REKINDLE (Twin, Flame): Attacks hit twice, converts attack damage to fire damage, applies Burn. Burn on you reignites once when it ends.
- FLURRY (Twin, Swift): Attacks hit twice, increased movement and action speed. Each hit grants 10% increased action speed, up to 40%. Lost 2 seconds after the last hit.
- AFTERSHOCK (Twin, Heavy): Attacks hit twice, knocks you back. After each hit, an aftershock bursts within 1.4 tiles of where you stood for 60% of attack damage after 0.9 seconds.
- BLOODLUST (Leech, Power) REDO: Heals on hit, increased damage and life. At full life, deals 25% more damage, and charges at you from up to 5 tiles, at most every 4 seconds.
- COLDBLOOD (Leech, Frost) REDO: Heals on hit, converts attack damage to frost damage, slows you. While you are slowed, a hit heals 3% of maximum life, and within 5 tiles the monster drains 1 life from you every 0.8 seconds, healing 2.
- CONDUIT (Leech, Lightning): Heals on hit, converts attack damage to lightning damage, makes you take more damage. A lightning hit heals monsters within 3 tiles of you by 2% of their maximum life.
- SECOND WIND (Leech, Swift): Heals on hit, increased movement and action speed. On hit, 30% increased action speed for 1.5 seconds.
- MARROW (Leech, Heavy): Heals on hit, knocks you back. Knocking you back heals 5% of maximum life.
- QUICKFUSE (Volatile, Swift): Explodes on death, increased movement and action speed. The explosion goes off at once within 1.8 tiles for 150% of attack damage.
- CONCUSSION (Volatile, Heavy): Explodes on death, knocks you back. On death, within 2.2 tiles, knock you back 1.2 tiles and slow you by 60% for 0.6 seconds.
- DUELIST (Precise, Power) REDO: Ignores armour, increased damage and life. While no other monster is within 4 tiles of you, hits are critical hits, and the monster lunges at you from up to 6 tiles, at most every 4 seconds.
- NEEDLE (Precise, Poison) REDO: Ignores armour, deals poison damage over time. 20% chance to deal a critical hit; a critical hit doubles the poison on you. Every 3rd hit, 2.5 seconds later, take 15% of attack damage as poison damage per second for 3 seconds.
- BRAND (Precise, Flame): Ignores armour, converts attack damage to fire damage, applies Burn. 20% chance to deal a critical hit; a critical hit doubles the Burn on you.
- SEEKER (Precise, Lightning): Ignores armour, converts attack damage to lightning damage, makes you take more damage. While lightning makes you take more damage, hits are critical hits.
- QUICKDRAW (Precise, Swift) REDO: Ignores armour, increased movement and action speed. The first hit after 2 seconds without attacking is a critical hit. Dashes at you from up to 3.2 tiles, at most every 3 seconds.
- PRESSURE POINT (Precise, Heavy): Ignores armour, knocks you back. The next hit after knocking you back is a critical hit.
- BERSERK (Frenzied, Power) REDO: Faster at low life, increased damage and life. Up to 40% more damage, the lower the monster's life. Below 50% life, hits knock you back 1 tile.
- FEVER (Frenzied, Poison) REDO: Faster at low life, deals poison damage over time. A hit while you are poisoned makes the poison deal up to 50% more damage, the lower the monster's life. Below 75% life, leaves poison within 0.8 tiles for 3 seconds every 0.9 seconds, dealing 20% of attack damage per second.
- WHITEOUT (Frenzied, Frost): Faster at low life, converts attack damage to frost damage, slows you. A hit while you are slowed slows you up to 30% more, the lower the monster's life.
- OVERCHARGE (Frenzied, Lightning): Faster at low life, converts attack damage to lightning damage, makes you take more damage. Below 60% life, lightning hits burst within up to 2 tiles, the lower the monster's life, for 40% of attack damage after 0.5 seconds.
- BLUR (Frenzied, Swift) REDO: Faster at low life, increased movement and action speed. Below 35% life, 80% increased action speed for 3 seconds. Below 40% life, for 3 seconds, flickers around you every 0.6 seconds, hitting for 15% of attack damage.
- JUGGERNAUT (Frenzied, Heavy): Faster at low life, knocks you back. Knocks you back up to 0.6 tiles more, the lower the monster's life.
- BULWARK (Guarding, Power) REDO: Has a Barrier, increased damage and life. While the Barrier holds, deals 25% more damage, and charges at you from up to 5 tiles every 3 seconds; the hit after a charge knocks you back 1 tile.
- HEMLOCK (Guarding, Poison): Has a Barrier, deals poison damage over time. Hitting the Barrier poisons you for 15% of attack damage per second for 3 seconds, at most every 0.8 seconds.
- CINDERWARD (Guarding, Flame): Has a Barrier, converts attack damage to fire damage, applies Burn. When the Barrier breaks, bursts within 1.6 tiles for 100% of attack damage as fire damage after 0.35 seconds.
- STATIC (Guarding, Lightning): Has a Barrier, converts attack damage to lightning damage, makes you take more damage. Hitting the Barrier strikes you for 30% of attack damage as lightning damage and makes you take more damage for 2 seconds, at most every 0.8 seconds.
- WINDWARD (Guarding, Swift) REDO: Has a Barrier, increased movement and action speed. While the Barrier holds, 25% increased action speed, and within 1.6 tiles, knock you back 0.8 tiles every 1.5 seconds.
- FORTRESS (Guarding, Heavy) REDO: Has a Barrier, knocks you back. While the Barrier holds, cannot be Staggered, and hits slow you by 60% for 0.4 seconds.
- MOMENTUM (Lasting, Power) REDO: Effects last longer, increased damage and life. Each hit deals 6% more damage than the last, up to 10 times; lost after 3 seconds without hitting. Every 3rd hit knocks you back 1.6 tiles.
- CANKER (Lasting, Poison) REDO: Effects last longer, deals poison damage over time. Each hit keeps the poison on you for 4 seconds. A hit lays a sore that bursts 2.5 seconds later: take 15% of attack damage as poison damage per second for 3 seconds.
- PERMAFROST (Lasting, Frost): Effects last longer, converts attack damage to frost damage, slows you. Within 2.5 tiles while you are slowed, the slow deepens by 10% per second, up to 60%.
- SMOULDER (Lasting, Flame): Effects last longer, converts attack damage to fire damage, applies Burn. On death, leaves burning ground within 1.2 tiles for 4 seconds that deals 50% of attack damage as fire damage per second.
- TEMPEST (Lasting, Lightning): Effects last longer, converts attack damage to lightning damage, makes you take more damage. Within 6 tiles while lightning makes you take more damage, take 16% of attack damage as lightning damage every 0.8 seconds.
- TAILWIND (Lasting, Swift) REDO: Effects last longer, increased movement and action speed. 25% increased action speed for 3 seconds after each hit. From 1.5 to 4 tiles, slows you by 25% for 1 second every 1.2 seconds.
- BEDROCK (Lasting, Heavy) REDO: Effects last longer, knocks you back. Hits slow you by 60% for 0.18 seconds. Every 2nd hit slows you by 60% for 0.4 seconds.
- HAYMAKER (Fleeting, Power) REDO: Effects are shorter, increased damage and life. Attacks wind up 60% faster. Every 3rd hit knocks you back 0.8 tiles and slows you by 60% for 0.6 seconds.
- BLOAT (Fleeting, Poison): Effects are shorter, deals poison damage over time. When the poison on you ends, bursts within 1.5 tiles for 100% of attack damage.
- COLD SNAP (Fleeting, Frost): Effects are shorter, converts attack damage to frost damage, slows you. A hit while you are slowed makes the slow 50% stronger and ends it within 1.2 seconds.
- FLASHFIRE (Fleeting, Flame): Effects are shorter, converts attack damage to fire damage, applies Burn. A hit while you are Burning makes Burn deal 50% more damage and end within 1.5 seconds. When Burn ends, flares within 1.8 tiles for 50% of attack damage.
- JOLT (Fleeting, Lightning): Effects are shorter, converts attack damage to lightning damage, makes you take more damage. Lightning hits deal 30% of their damage again as lightning damage.
- BLINK (Fleeting, Swift) REDO: Effects are shorter, increased movement and action speed. Every 2 seconds, 120% increased action speed for 0.4 seconds. From 1.5 to 4 tiles, dashes through you for 20% of attack damage every 2.5 seconds.
- DAZE (Fleeting, Heavy) REDO: Effects are shorter, knocks you back. Deals 30% more damage while you are slowed by a hold or knocked back. From the 2nd hit on, hits slow you by 30% for 1 second.
- CATACLYSM (Vast, Power) REDO: Increased AOE, increased damage and life. 60% increased AOE. Every 3rd hit knocks you back 0.6 tiles and slows you by 60% for 0.3 seconds.
- MIASMA (Vast, Poison): Increased AOE, deals poison damage over time. Hits leave poison within 1.2 tiles for 3 seconds that deals 30% of attack damage per second.
- GLACIER (Vast, Frost): Increased AOE, converts attack damage to frost damage, slows you. Hits leave ice within 1.2 tiles for 4 seconds that deals 20% of attack damage as frost damage per second.
- INFERNO (Vast, Flame): Increased AOE, converts attack damage to fire damage, applies Burn. Hits leave fire within 1 tile for 3 seconds that deals 30% of attack damage as fire damage per second.
- STORMFRONT (Vast, Lightning): Increased AOE, converts attack damage to lightning damage, makes you take more damage. Lightning hits burst within 1.9 tiles for 30% of attack damage after 0.6 seconds.
- GALE (Vast, Swift): Increased AOE, increased movement and action speed. On hit, knock you back 1.6 tiles.
- EARTHQUAKE (Vast, Heavy): Increased AOE, knocks you back. On hit, knock you back 1.8 tiles.
- ONRUSH (Swift, Power) REDO: Increased movement and action speed, increased damage and life. The first hit after 2 seconds without attacking deals 50% more damage. Charges at you from up to 5 tiles every 4 seconds; the hit after a charge knocks you back 1.2 tiles and slows you by 60% for 0.3 seconds.
- HORNET (Swift, Poison): Increased movement and action speed, deals poison damage over time. A hit within 1 second of the last, while you are poisoned, makes the poison deal 50% more damage.
- GLIDE (Swift, Frost) REDO: Increased movement and action speed, converts attack damage to frost damage, slows you. Within 6 tiles, leaves ice within 0.6 tiles for 3 seconds every 0.6 seconds that deals 10% of attack damage as frost damage per second. 40% increased action speed while on the ice.
- FIREWALK (Swift, Flame): Increased movement and action speed, converts attack damage to fire damage, applies Burn. While chasing you, leaves fire within 0.4 tiles every 0.5 seconds for 1.5 seconds that deals 20% of attack damage as fire damage per second.
- QUICKSILVER (Swift, Lightning): Increased movement and action speed, converts attack damage to lightning damage, makes you take more damage. 30% increased action speed while lightning makes you take more damage.
- CHARGE (Swift, Heavy): Increased movement and action speed, knocks you back. The first hit after 2 seconds without attacking knocks you back 2 tiles.
- MIRE (Heavy, Poison): Knocks you back, deals poison damage over time. A hit while you are knocked back or slowed by a hold makes the poison deal 30% more damage.
- ICEBREAKER (Heavy, Frost): Knocks you back, converts attack damage to frost damage, slows you. A hit while you are slowed freezes you: you cannot act for 0.5 seconds. At most every 4 seconds.
- ANVIL (Heavy, Flame): Knocks you back, converts attack damage to fire damage, applies Burn. Hits leave fire within 0.8 tiles for 3 seconds that deals 30% of attack damage as fire damage per second.
- FULGURITE (Heavy, Lightning): Knocks you back, converts attack damage to lightning damage, makes you take more damage. Hits burst within 1 tile for 30% of attack damage as lightning damage after 0.6 seconds.
- LAMPREY (Twin, Leech) REDO: Attacks hit twice, heals on hit. A hit heals 4% of maximum life, 8% for the second hit. Every 2nd hit latches on for 3 seconds while you are within 2.6 tiles: every 0.4 seconds, take 10% of attack damage, and the monster heals as much.
- CLUSTER (Twin, Volatile): Attacks hit twice, explodes on death. On death, 2 bomblets burst within 0.9 tiles for 40% of attack damage as fire damage after 0.45 seconds.
- DOUBLETAP (Twin, Precise) REDO: Attacks hit twice, ignores armour. 15% chance to deal a critical hit; after a critical hit, the next hit is critical too. Every 2nd hit slows you by 60% for 0.35 seconds.
- TEMPO (Twin, Frenzied) REDO: Attacks hit twice, faster at low life. Each hit grants 8% increased action speed, up to 40%. Every 3rd hit slows you by 60% for 0.35 seconds.
- REDOUBT (Twin, Guarding): Attacks hit twice, has a Barrier. When the Barrier breaks, a second Barrier of 8% of maximum life forms, once.
- REVERB (Twin, Lasting) REDO: Attacks hit twice, effects last longer. Each hit makes the poison, Burn and slow on you last 20% longer, up to 12 seconds. Each hit strikes you again 0.5 seconds later for 30% of its damage.
- STACCATO (Twin, Fleeting): Attacks hit twice, effects are shorter. The second hit comes with no warning. FLAG (its number is in the monster's wind-up, not found)
- RIPPLE (Twin, Vast): Attacks hit twice, increased AOE. Hits burst within 2.4 tiles for 30% of attack damage after 0.35 seconds.
- BLOODBLOOM (Leech, Volatile): Heals on hit, explodes on death. On death, heals monsters within 2.5 tiles for 12% of their maximum life.
- LANCET (Leech, Precise) REDO: Heals on hit, ignores armour. 15% chance to deal a critical hit; a critical hit heals 12% of maximum life. Every 3rd hit, take 1.2% of your maximum life as damage per second for 3 seconds.
- FEEDING FRENZY (Leech, Frenzied) REDO: Heals on hit, faster at low life. A hit heals 3% of maximum life, up to 6% the lower the monster's life. Below 40% life, heals 20% of maximum life, once.
- CARAPACE (Leech, Guarding): Heals on hit, has a Barrier. On hit, the Barrier grows by 2.5% of maximum life, up to 30%.
- TRANSFUSION (Leech, Lasting) REDO: Heals on hit, effects last longer. After a hit, heals 1% of maximum life per second for 3 seconds. While another monster is within 3 tiles, heals 2 life every second.
- LIFELINE (Leech, Fleeting): Heals on hit, effects are shorter. Below 50% life, a hit heals 10% of maximum life.
- BLOODTIDE (Leech, Vast) REDO: Heals on hit, increased AOE. A hit heals monsters within 3 tiles by 3% of their maximum life, and they deal 20% more damage for 3 seconds.
- DETONATOR (Volatile, Precise): Explodes on death, ignores armour. 15% chance to deal a critical hit; a critical hit plants a charge on you that bursts within 1.2 tiles for 60% of attack damage as fire damage after 0.8 seconds.
- MAYHEM (Volatile, Frenzied): Explodes on death, faster at low life. The explosion goes off after 0.5 seconds within 2.4 tiles for 140% of attack damage.
- MINEFIELD (Volatile, Guarding): Explodes on death, has a Barrier. If the Barrier was still up, the explosion goes off after 0.5 seconds within 2 tiles for 200% of attack damage.
- TIMEBOMB (Volatile, Lasting): Explodes on death, effects last longer. The explosion goes off after 1 second within 2.2 tiles for 200% of attack damage.
- HAIR TRIGGER (Volatile, Fleeting): Explodes on death, effects are shorter. Below 15% life, dies and explodes at once. Does not affect Bosses.
- BLASTWAVE (Volatile, Vast): Explodes on death, increased AOE. On death, within 2.6 tiles, knock you back 1.5 tiles.
- RAPIER (Precise, Frenzied) REDO: Ignores armour, faster at low life. Up to 30% chance to deal a critical hit, the lower the monster's life. Below 60% life, lunges through you from up to 3 tiles, at most every 3 seconds.
- RIPOSTE (Precise, Guarding) REDO: Ignores armour, has a Barrier. Hitting the Barrier makes the next hit a critical hit, and strikes you back at once for 40% of attack damage, at most every 0.8 seconds.
- VENDETTA (Precise, Lasting) REDO: Ignores armour, effects last longer. 15% chance to deal a critical hit; for 4 seconds after a critical hit, 30% chance to deal a critical hit. Every 3rd hit marks you for 4 seconds: the monster deals 30% more damage to you.
- AMBUSH (Precise, Fleeting) REDO: Ignores armour, effects are shorter. Until it first hits you, the monster is half hidden, and its first hit is a critical hit. From 1.3 to 3.4 tiles, lunges at you, once.
- BULLSEYE (Precise, Vast) REDO: Ignores armour, increased AOE. 20% chance to deal a critical hit. Within 2.5 tiles, every 3 seconds, rings close in around you: a hit at their center is a critical hit.
- SHIELDWALL (Frenzied, Guarding): Faster at low life, has a Barrier. Each time the monster loses 15% of its life, the Barrier grows 20%.
- FURY (Frenzied, Lasting) REDO: Faster at low life, effects last longer. Up to 30% increased action speed, the lower the monster's life; kept when it heals. Below 50% life, charges at you, once.
- SPREE (Frenzied, Fleeting): Faster at low life, effects are shorter. Every 2.5 seconds, 100% increased action speed for 0.6 seconds.
- RAMPAGE (Frenzied, Vast): Faster at low life, increased AOE. Below 80% life, hits burst within up to 1.75 tiles, the lower the monster's life, for 30% of attack damage after 0.4 seconds.
- SANCTUARY (Guarding, Lasting): Has a Barrier, effects last longer. When the Barrier breaks, a Barrier of 10% of maximum life grows back after 3 seconds.
- PARRY (Guarding, Fleeting): Has a Barrier, effects are shorter. After each hit, gains a Barrier of 10% of maximum life and takes 70% less damage for 0.5 seconds. FLAG (the 70% is in the tune; where it is read not found)
- AEGIS (Guarding, Vast): Has a Barrier, increased AOE. When the Barrier forms, monsters within 3 tiles gain a Barrier of 50% of it.
- HOURGLASS (Lasting, Fleeting) REDO: Effects last longer, effects are shorter. Each hit makes the poison and Burn on you last 20% longer and deal 20% more damage. While poison, Burn or a slow is on you, after 3 seconds all that is left of the poison and Burn strikes at once, up to 25% of your maximum life.
- AFTERMATH (Lasting, Vast): Effects last longer, increased AOE. Hits leave cracked ground within 1 tile for 3 seconds that deals 30% of attack damage per second.
- WHIPCRACK (Fleeting, Vast): Effects are shorter, increased AOE. Attacks wind up 50% faster. FLAG (the 50% is in the tune; where it is read not found)
- MAW (Pulling, Power): Pulls you, increased damage and life. The next hit after pulling you deals 35% more damage.
- SUMP (Pulling, Poison): Pulls you, deals poison damage over time. Each hit adds 50% of its damage as poison damage over 4 seconds.
- DRIFT (Pulling, Frost): Pulls you, converts attack damage to frost damage, slows you. While you are slowed, pulls you 100% farther.
- FIREWHIRL (Pulling, Flame): Pulls you, converts attack damage to fire damage, applies Burn. Each pull applies Burn again.
- LODESTONE (Pulling, Lightning): Pulls you, converts attack damage to lightning damage, makes you take more damage. While lightning makes you take more damage, pulls you 60% farther.
- RIPTIDE (Pulling, Swift): Pulls you, increased movement and action speed. After a pull, 80% increased action speed for 0.6 seconds.
- GRAVITY (Pulling, Heavy): Pulls you, knocks you back. Hits pull you in instead of knocking you back, and the next hit after a pull deals 30% more damage.
- SPLINTER (Splitting, Power): Splits on death, increased damage and life. The split monsters each have 100% of the monster's life.
- SPORE (Splitting, Poison): Splits on death, deals poison damage over time. Each split monster leaves poison within 1 tile for 3 seconds that deals 30% of attack damage per second.
- SLEET (Splitting, Frost): Splits on death, converts attack damage to frost damage, slows you. The split monsters leave ice within 0.45 tiles as they chase you, every 0.5 seconds, for 2 seconds, dealing 10% of attack damage as frost damage per second.
- EMBERS (Splitting, Flame): Splits on death, converts attack damage to fire damage, applies Burn. The split monsters carry Flame.
- FRACTAL (Splitting, Lightning): Splits on death, converts attack damage to lightning damage, makes you take more damage. For 4 seconds, an arc joins the two split monsters: crossing it deals 30% of attack damage as lightning damage and makes you take more damage for 1.5 seconds.
- SCATTER (Splitting, Swift): Splits on death, increased movement and action speed. The split monsters have 30% increased action speed.
- RUBBLE (Splitting, Heavy): Splits on death, knocks you back. On splitting, within 1.6 tiles, knock you back 1.2 tiles.

A meld with no monster effect of its own in the code says only its parts (marked "parts only").

- DOOM (Hexing, Power) REDO: Makes you take more damage, increased damage and life. Deals 30% more damage while you are hexed by it. Every 3rd hit, a shadow falls within 1.1 tiles of you after 0.9 seconds for 150% of attack damage.
- PLAGUE (Hexing, Poison): Makes you take more damage, deals poison damage over time. A hit while you take more damage from it makes the poison deal its damage 50% faster.
- HOARFROST (Hexing, Frost): Makes you take more damage, converts attack damage to frost damage, slows you. A hit while you are slowed makes the taking more damage last 100% longer.
- BRIMSTONE (Hexing, Flame) REDO: Makes you take more damage, converts attack damage to fire damage, applies Burn. A hit while you take more damage from it makes Burn last 50% longer. While you are Burning, within 6 tiles, every 2.5 seconds, brimstone falls within 0.8 tiles of you after 0.8 seconds for 50% of attack damage.
- JINX (Hexing, Lightning): Makes you take more damage, converts attack damage to lightning damage. While you take more damage from it, within 5.25 tiles, lightning strikes within 0.9 tiles of you every 2.5 seconds for 35% of attack damage after 0.6 seconds.
- WHISPER (Hexing, Swift): Makes you take more damage, increased movement and action speed. 25% increased action speed while you take more damage from it.
- BURDEN (Hexing, Heavy) REDO: Makes you take more damage, knocks you back. While you take more damage from it, hits knock you back 1.5 tiles. Hits slow you by 30% for 1.5 seconds, at most every 1.5 seconds.
- STASIS (Stilling, Power): Slows your cooldowns, increased damage and life. Deals up to 40% more damage, the slower your cooldowns.
- STAGNATION (Stilling, Poison): Slows your cooldowns, deals poison damage over time. A hit while you are poisoned makes the poison last 50% longer.
- FROSTLOCK (Stilling, Frost): Slows your cooldowns, converts attack damage to frost damage, slows you. (parts only)
- SLOW BURN (Stilling, Flame): Slows your cooldowns, converts attack damage to fire damage, applies Burn. A hit while you are Burning makes Burn last 50% longer.
- STORMGLASS (Stilling, Lightning): Slows your cooldowns, converts attack damage to lightning damage, makes you take more damage. A lightning hit makes the taking more damage last 50% longer.
- TIMESLIP (Stilling, Swift) REDO: Slows your cooldowns, increased movement and action speed. From 2 to 6 tiles, steps out beside you, every 4 seconds.
- STANDSTILL (Stilling, Heavy): Slows your cooldowns, knocks you back. (parts only)
- SHACKLE (Binding, Power): Holds you in place, increased damage and life. Deals 30% more damage while you cannot move.
- STRANGLER (Binding, Poison): Holds you in place, deals poison damage over time. A hit while you cannot move makes the poison deal its damage 50% faster.
- ICEBOUND (Binding, Frost): Holds you in place, converts attack damage to frost damage, slows you. A hit while you are slowed makes the hold last 50% longer.
- FIRETRAP (Binding, Flame): Holds you in place, converts attack damage to fire damage, applies Burn. A hit while you cannot move makes Burn deal 50% more damage.
- TETHER (Binding, Lightning): Holds you in place, converts attack damage to lightning damage, makes you take more damage. While you cannot move, take 25% of attack damage as lightning damage every 0.6 seconds.
- LASSO (Binding, Swift): Holds you in place, increased movement and action speed. (parts only)
- ANCHOR (Binding, Heavy): Holds you in place, knocks you back. Hits hold you instead of knocking you back, and deal 30% more damage while you cannot move.
- CONFLUENCE (Pulling, Splitting): Pulls you, splits on death. The split monsters carry Pulling.
- BECKON (Pulling, Hexing) REDO: Pulls you, makes you take more damage. While you take more damage from it, from 1.4 to 6 tiles, pulls you in every 2.5 seconds.
- HORIZON (Pulling, Stilling): Pulls you, slows your cooldowns. (parts only)
- REEL (Pulling, Binding): Pulls you, holds you in place. (parts only)
- COVEN (Splitting, Hexing): Splits on death, makes you take more damage. The split monsters carry Hexing.
- CONSTELLATION (Splitting, Stilling): Splits on death, slows your cooldowns. The split monsters carry Stilling. On splitting, leaves 3 still points for 3 seconds: touching one slows your cooldowns by 40% for 4 seconds.
- WEB (Splitting, Binding): Splits on death, holds you in place. The split monsters carry Binding.
- TORPOR (Hexing, Stilling): Makes you take more damage, slows your cooldowns. (parts only)
- WITCHKNOT (Hexing, Binding): Makes you take more damage, holds you in place. (parts only)
- AMBER (Stilling, Binding) REDO: Slows your cooldowns, holds you in place. Hits hold you in place for 0.8 seconds.
- BACKWASH (Pulling, Twin): Pulls you, attacks hit twice. (parts only)
- GULLET (Pulling, Leech): Pulls you, heals on hit. (parts only)
- HARPOON (Pulling, Precise): Pulls you, ignores armour. (parts only)
- WHIRLPOOL (Pulling, Frenzied): Pulls you, faster at low life. Pulls you up to 40% farther, the lower the monster's life.
- HAVEN (Pulling, Guarding): Pulls you, has a Barrier. (parts only)
- EDDY (Pulling, Lasting): Pulls you, effects last longer. Keeps pulling you for 1.2 seconds after a hit.
- WHIPLASH (Pulling, Fleeting): Pulls you, effects are shorter. (parts only)
- MAELSTROM (Pulling, Vast): Pulls you, increased AOE. Pulls you 60% farther.
- HYDRA (Splitting, Twin): Splits on death, attacks hit twice. The split monsters carry Twin.
- SWARM (Splitting, Leech): Splits on death, heals on hit. The split monsters carry Leech.
- SHELLBURST (Splitting, Volatile): Splits on death, explodes on death. The split monsters carry Volatile.
- PINPOINT (Splitting, Precise): Splits on death, ignores armour. (parts only)
- RIOT (Splitting, Frenzied): Splits on death, faster at low life. The split monsters carry Frenzied.
- PHALANX (Splitting, Guarding): Splits on death, has a Barrier. The split monsters carry Guarding.
- REBOUND (Splitting, Lasting): Splits on death, effects last longer. The split monsters have 40% more life.
- FLECHETTE (Splitting, Fleeting) REDO: Splits on death, effects are shorter. The split monsters have 30% increased action speed. On death, darts hit you for 20% of attack damage.
- STARBURST (Splitting, Vast): Splits on death, increased AOE. Splits into 3 monsters.
- REFRAIN (Hexing, Twin): Makes you take more damage, attacks hit twice. A hit while you take more damage from it makes that 50% stronger.
- BLOODCURSE (Hexing, Leech) REDO: Makes you take more damage, heals on hit. While you take more damage from it, a hit heals 4% of maximum life, and within 5 tiles the monster drains 1 life from you every 0.8 seconds, healing 2.
- HEXBLAST (Hexing, Volatile): Makes you take more damage, explodes on death. On death, within 2 tiles, you take 20% more damage for 3 seconds.
- EVIL EYE (Hexing, Precise) REDO: Makes you take more damage, ignores armour. Within 5 tiles, every second, you take 15% more damage for 1.5 seconds.
- DELIRIUM (Hexing, Frenzied) REDO: Makes you take more damage, faster at low life. While you take more damage from it, 25% increased action speed, and from 1.6 to 5.5 tiles it dashes at you every 2.5 seconds.
- TALISMAN (Hexing, Guarding): Makes you take more damage, has a Barrier. Hitting the Barrier makes you take 20% more damage for 3 seconds, at most every 0.8 seconds.
- GRUDGE (Hexing, Lasting) REDO: Makes you take more damage, effects last longer. A hit while you take more damage from it makes that last 100% longer. After you hit the monster, its next hit deals 100% more damage.
- OMEN (Hexing, Fleeting): Makes you take more damage, effects are shorter. A hit while you take more damage from it makes that 50% stronger and 33% shorter.
- PALL (Hexing, Vast): Makes you take more damage, increased AOE. (parts only)
- REWIND (Stilling, Twin): Slows your cooldowns, attacks hit twice. (parts only)
- SAP (Stilling, Leech): Slows your cooldowns, heals on hit. (parts only)
- SLOW FUSE (Stilling, Volatile): Slows your cooldowns, explodes on death. The explosion goes off after 0.8 seconds within 1.8 tiles for 100% of attack damage, and within 2 tiles slows your cooldowns by 40% for 4 seconds.
- STILLPOINT (Stilling, Precise) REDO: Slows your cooldowns, ignores armour. Every 3rd hit slows you by 60% for 0.4 seconds.
- QUICKENING (Stilling, Frenzied) REDO: Slows your cooldowns, faster at low life. Below 70% life, within 4 tiles, an afterimage hits you for 15% of attack damage every 1.5 seconds.
- RESPITE (Stilling, Guarding): Slows your cooldowns, has a Barrier. (parts only)
- ETERNITY (Stilling, Lasting) REDO: Slows your cooldowns, effects last longer. A hit while your cooldowns are slowed makes that last 100% longer. Hits slow you by 60% for 0.45 seconds, at most every 3 seconds.
- STUTTER (Stilling, Fleeting): Slows your cooldowns, effects are shorter. A hit while your cooldowns are slowed makes that 40% stronger and 33% shorter.
- DOLDRUMS (Stilling, Vast): Slows your cooldowns, increased AOE. (parts only)
- FETTERS (Binding, Twin) REDO: Holds you in place, attacks hit twice. When the hold ends, slows you by 30% for 2 seconds.
- THRALL (Binding, Leech): Holds you in place, heals on hit. (parts only)
