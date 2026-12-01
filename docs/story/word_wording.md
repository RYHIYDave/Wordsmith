# The words' descriptions, rewritten: the pattern and the base words

The Story chat's record for the queue card `shorten-meld-descriptions-so-they-say-what-each`
(branch `story/shorten-meld-descriptions-so-they-say-what-each`). His words, each with its day and
time, are in that card's notes; this file holds what came of them. NOTHING HERE IS IN THE GAME YET:
the texts go in after he has seen them all, and after the rule cards named below are built.

## IN THE GAME (the Build agent, 1 Dec 2026)

His word, 30 Nov 2026, asked what to do with the finished texts: "Update the words doc. Then put them in the game".
In the game now (`godot/assets/words/words.json`: `words`, `foe.page`, `foe.text`; `melds52.json`: `words`, `redo`,
`extra`, `onrushQuick`), by id: every text with no RULE mark, and every text whose RULE card is live (the damage words
reworked, attack speed and Frenzy with Frenzied II, the seven small rule changes with Sunder, the door words' roll,
Onrush behind). Code-made lines set to these texts: Plundering in front (`melds52.gd`), the door words' short line under
the roll (`door_words.gd line`). The move pages' own lines (`words.gd resolve`, with his own numbers) are not these texts
and are as they were.

KEPT AT THE OLD TEXT, until their cards are built: Eruption, Thunder, Blight (both sides); Demolition behind; Bloodlust
in front; Berserk (both); Upheaval behind; Fumes in front; the fourteen melds of `change-fronts-leave-nothing-on-the-floor`
(Stinger, Gangrene, Smoulder, Inferno, Glide, Spearwall, Bastion, Aftermath, Longspear, Resonance, Quietus, Thornspray,
Bloodhex, Tangle: both sides); Heavy's seven FLAG melds (`fix-heavy-melds-built-on-the-stun`: Bedrock, Daze, Gravity,
Burden, Standstill, Anchor, Mangle: both sides) and Heavy II in front; the rank II grounds' "Status stronger" (Flame II,
Frost II, Lightning II, Bleeding II behind); Charnel in front (waits on Design).

THE FIVE FLAGGED MONSTER TEXTS, set to what the game does (`monster_texts.md`, each line mended there too).

The 28 base words went through him one at a time on 29 Nov 2026 (17:20 to 20:52, his clock). The
melds (650 texts) come next, written from this pattern.

## The pattern (his rules, as they came)

1. Short sentences, one thing each. No scene-painting.
2. A base word shows its numbers. A meld names what its two base words give in a few words with no
   numbers, and gives its own effect its number.
3. THE ORDER: the convert line if there is one, then damage, then other numbers (action speed, AOE),
   then what the word does.
4. A named buff or status is explained once, on its base word, and only named everywhere else. Its
   form: "On hit, apply X. X: what happens, with its number and its time. Stacks up to N times."
   A status says what happens without its own name again, verb plain ("Take 20% more damage", not
   "Takes").
5. What the game already names elsewhere (Barrier, on gear) is only named, not explained.
6. A share of an attack's damage is "X% of attack damage", never "of the hit".
7. Damage over time is "damage per second", not "each second".
8. What an attack leaves on the floor is "Leaves X for N seconds.", with no "where it lands"; then
   "X: Enemies within X ...". "On hit" is kept for what goes on each enemy.
9. A ground applies its word's named effect (Burning Ground: Burned; Frozen Ground: Chilled; Shocked
   Ground: Shocked; Thorns: Bleeding), not numbers of its own.
10. Never "it": the thing is named again.
11. What differs on elites and bosses is said, in numbers: "50% reduced duration on Elites. Does not
    affect Bosses." Never "half as long".
12. Two speeds: ATTACK SPEED (the attack's animation plays faster, it comes out sooner; new) and
    ACTION SPEED (Swift's: takes in attack speed and the cooldown).
13. Only a word in front converts an attack's damage; a word behind leaves the damage alone.

The named things: Might, Speed Burst, Poison, Burn, Chill, Freeze, Shock, Mark, Frenzy, Hex, Still,
Bind, Bleed; Cracked Ground, Burning Ground, Frozen Ground, Shocked Ground, Poison Cloud, Volatile
Rune, Ward Circle, Hex Circle, Time Bubble, Vortex, Snare, Thorns, Reaper's Mark, Mirror, Life Orb,
Spirit, Shards, Lance, Shockwave, Surge, Reflection.

## The base words

"RULE" marks a text that says something the game does not do yet: the queue card named has his words
and is Design's, then Build's. A text with a RULE mark goes into the game with that rule, not before.
Numbers are the game's at no attribute points (most grow with the word's attribute).

| Word | In front | Behind |
|---|---|---|
| Power | 25% increased physical damage, 20% increased AOE. Single Target attacks hit nearby enemies for 50% damage. (RULE: physical only, `rework-the-damage-words-rules`) | On hit, gain Might. Might: 6% increased damage for 5 seconds. Stacks up to 5 times. |
| Poison | Converts attack damage to poison damage. 25% increased poison damage. On hit, apply Poison. Poison: Apply 20% of attack damage as poison damage over 4 seconds. Stacks up to 4 times. (RULE: `rework-the-damage-words-rules`; his pick there, 29 Nov by 22:16: "25% harder, like the other three (Recommended)", so no "20% reduced damage" line) | Leaves a Poison Cloud for 5 seconds. Poison Cloud: Enemies within Poison Cloud take 25% of attack damage as poison damage per second, and for 2 seconds after leaving. (shown to him twice; no word against it) |
| Flame | Converts attack damage to fire damage. 25% increased fire damage. On hit, apply Burn. Burn: Apply 30% of attack damage as fire damage over 3 seconds. Single Target attacks hit nearby enemies for 100% damage. | Leaves Burning Ground for 4 seconds. Burning Ground: Enemies within Burning Ground are Burned. (RULE: no pass-through, no softer hit (his pick, by 22:16: "It goes (Recommended)"), the ground applies Burn, `rework-the-damage-words-rules`) |
| Frost | Converts attack damage to frost damage. 25% increased frost damage. On hit, apply Chill. Chill: Slowed by 30% for 2.5 seconds. Hitting a Chilled enemy applies Freeze. Freeze: Cannot act for 1.1 seconds, then cannot be frozen again for 4 seconds. 0.6 seconds on Elites. Does not affect Bosses. Single Target attacks hit nearby enemies for 100% damage. | Leaves Frozen Ground for 4 seconds. Frozen Ground: Enemies within Frozen Ground are Chilled. (RULE: no pass-through, no damage, the ground applies Chill, `rework-the-damage-words-rules`) |
| Lightning | Converts attack damage to lightning damage. 25% increased lightning damage. On hit, apply Shock. Shock: Arcs to another Shocked enemy for 40% of attack damage every 2 seconds. Lasts 4 seconds. Single Target attacks hit nearby enemies for 100% damage. (RULE: `rework-the-damage-words-rules`; his picks there, by 22:16: "Every 2 seconds, lasting 4 (Recommended)", and beside the target "Yes, as Flame and Frost do (Recommended)"; the Shock sentence still wants his yes here) | Leaves Shocked Ground for 4 seconds. Shocked Ground: Enemies within Shocked Ground are Shocked. (RULE: the same card) |
| Swift | 20% increased action speed. 30% increased projectile speed. | On use, gain Speed Burst for 3 seconds. Speed Burst: 15% increased movement speed and +45 dodge. |
| Heavy | 50% increased damage. 25% reduced action speed. On hit, apply Stagger. Stagger: Cannot act for 0.5 seconds, then cannot be staggered again for 1.5 seconds. 50% reduced duration on Elites. Does not affect Bosses. (corrected 29 Nov, 21:36: since stuns were made rare Heavy staggers, it does not stun) | Leaves Cracked Ground for 4 seconds. Cracked Ground: Enemies within Cracked Ground are Staggered. (RULE: one length for the two staggers, `change-sunder-works-on-staggered-enemies`) |
| Twin | 45% reduced damage. Attacks hit twice. | Attacks repeat after 0.8 seconds for 40% damage. |
| Leech | On hit, heal 1 life per enemy hit. | On kill, 35% chance to drop a Life Orb. Life Orb: Heals 15% of your life. |
| Volatile | On kill, the enemy explodes, dealing 12% of its life as damage to nearby enemies. (he approved it; "its" offered to be mended to "the enemy's", not answered) | Leaves a Volatile Rune. Volatile Rune: Detonates after 1.2 seconds for 70% of attack damage. |
| Precise | 30% increased damage. 30% reduced AOE. | On hit, apply Mark to the first enemy hit. Mark: The next hit on a Marked enemy is a critical hit. Lasts 5 seconds. |
| Frenzied | Up to 60% increased damage, the lower your life. (RULE: `add-attack-speed-and-change-frenzy`; his pick there, by 22:16: "The more hurt you are, the harder you hit"; the sentence is Design's, to be set in his pattern for his yes) | On hit, gain Frenzy. Frenzy: 8% increased attack speed for 5 seconds. Stacks up to 5 times. (RULE: the same card; 5 seconds is Design's number, not asked of him) |
| Guarding | On use, gain 10% of your maximum life as Barrier for 3 seconds. | Leaves a Ward Circle for 4 seconds. Ward Circle: You and Allies within Ward Circle take 30% less damage. (RULE: allies, `change-guarding-behind-ward-protects-allies`) |
| Lasting | Effects of this attack are 50% longer. | the same |
| Fleeting | Effects of this attack are 33% shorter. Buffs are 33% stronger. | the same |
| Vast | 15% reduced damage. 40% increased AOE. | On hit, deal 25% of attack damage to nearby enemies. |
| Pulling | On hit, pull enemies up to 1.5 tiles toward the attack. | Leaves a Vortex for 3 seconds. Vortex: Enemies within Vortex are pulled toward the center. |
| Splitting | On first hit, the attack splits into 3 copies that seek other enemies for 40% of attack damage. | Releases 6 Shards in every direction. Shards: Deal 25% of attack damage. |
| Hexing | On hit, apply Hex. Hex: Take 20% more damage for 4 seconds. | Leaves a Hex Circle for 4 seconds. Hex Circle: Enemies within Hex Circle deal 25% less damage. |
| Stilling | On hit, apply Still. Still: 40% reduced action speed for 2 seconds. 50% reduced effect on Bosses. (RULE: actions only, not movement, `change-stilling-slows-actions-only`) | Leaves a Time Bubble for 4 seconds. Time Bubble: Enemies within Time Bubble have 60% reduced action speed. (RULE: the same card) |
| Binding | On hit, apply Bind. Bind: Cannot move for 1.4 seconds. 50% reduced duration on Elites. Does not affect Bosses. | Leaves a Snare for 10 seconds. Snare: The next enemy to enter Snare is Bound for 1.8 seconds. |
| Piercing | Attacks pierce all enemies. Melee attacks hit enemies up to 3 tiles behind the target for 60% of attack damage. | After 0.5 seconds, a Lance strikes along the attack's path for 80% of attack damage. |
| Bleeding | On hit, apply Bleed. Bleed: Take 15% of attack damage as physical damage per second for 4 seconds. Doubled while moving. | Leaves Thorns for 5 seconds. Thorns: Enemies within Thorns are Bleeding. (RULE: `change-bleeding-behind-thorns-apply-bleed`) |
| Reaping | On kill, reduce all cooldowns by 1 second. | On kill, raise a Spirit for 6 seconds. Spirit: Attacks enemies for 50% of attack damage. Up to 3 Spirits. |
| Culling | On hit, kill enemies below 15% life. Elites must be below 7.5% life. Does not affect Bosses. | Leaves a Reaper's Mark for 8 seconds. Reaper's Mark: Kills the first enemy below 30% life to enter Reaper's Mark. Elites must be below 15% life. Does not affect Bosses. |
| Surging | Every 3rd use releases a Shockwave around you for 80% of attack damage. | On dodge, release a Surge around you for 60% of attack damage. |
| Plundering | On kill, enemies drop 50% more gold. | On kill, enemies drop 25% more gold. Gold flies to you. (RULE: `change-plundering-behind-gold-flies-to-you`) |
| Greed | On kill, enemies drop loot with 50% increased magic find. | On kill, 5% chance to drop an extra item. 20% chance from Elites, Champions and Bosses. |
| Mirroring | A Reflection repeats the attack beside you for 40% of attack damage. | Leaves a Mirror for 6 seconds. Mirror: Repeats your attacks from the Mirror for 25% of attack damage. (RULE: `change-the-shape-words-rules`; 25 is Design's number, not yet his) |

## The two melds he began with

- ONRUSH (Power and Swift), in front, set by him: "Increased Damage and AOE, increased action speed.
  While affected by Speed Burst, gain 50% increased damage and attacks dash through enemies, pushing
  them aside." Behind, his rule (the card `change-onrush-behind-action-speed-per-might`): Speed Burst
  on use, Might on hit; while affected by Speed Burst, 3% action speed for each stack of Might.
- SUNDER (Power and Heavy), set by him ("Sunder is good, take the crack out"). In front: "Increased
  physical damage and AOE, reduced action speed, applies Stagger. Staggered and Stunned enemies take
  30% more damage. Hitting a Staggered or Stunned enemy applies Sundered. Sundered: Take 25% more
  damage for 3 seconds." Behind: "Gain Might, leaves Cracked Ground. Staggered and Stunned enemies
  take 15% more damage." (RULE: on the Staggered too, its own crack gone,
  `change-sunder-works-on-staggered-enemies`)

## The door words (only for the Rim's door; the same text in front and behind)

RULE for all four: the number is rolled, 100% to 200%, each time the word is burned into the door;
every rune is the same and stacks (`change-door-words-roll-100-to-200-more`).

- Chains: "Rim's door only. 100% to 200% more Chained Rares."
- Siege: "Rim's door only. 100% to 200% more Strongholds."
- Toll: "Rim's door only. Muffled Bells always appear. Muffled Bells call 100% to 200% more tough enemies."
- Crown: "Rim's door only. Royal Packs always appear. 100% to 200% more Royal Packs."

Also his: never "twice as many" ("X% more"). MOST "stuns" in the melds' texts are staggers now
(monster.gd STUNS_RARE): each is to be checked. The five shape-word rule cards named in the table
(Guarding, Stilling, Bleeding, Plundering, Mirroring) were folded by the dispatcher into one card,
`change-the-shape-words-rules`.

## Still to ask him

- The rank II words ("As Power, half as strong again.").
- The third text of each word and meld, ON A MONSTER: his pick, "Later, after the melds (Recommended)".
- Where the texts live: `godot/assets/words/words.json` (the 28 words, 23 melds), `melds52.json`
  (the other melds, Greed and the door words under `extra`, the redone texts under `redo`). His doc
  "Wordsmith: Word Combinations" follows the game's texts.

## The rank II words (30 Nov 2026)

His pick for the Story chat's next part, 30 Nov 2026: "The rank II words". Written in his pattern: a
rank II word is a base word, so it shows its numbers. The numbers are the code's at no attribute points:
words.gd `resolve` (`rk`: the word's own figure times 1 + rankStep 0.5, so 150%) for the five damage
words and the five city words; melds52.gd `_rank` and the `tune` in melds52.json for the other sixteen;
the rest where named. Where the base word's text waits on a RULE card, the rank II text waits on the same
card. FLAG marks a text that needs his word.

| Word | In front | Behind |
|---|---|---|
| Power II | 37.5% increased physical damage, 30% increased AOE. Single Target attacks hit nearby enemies for 50% damage. (RULE: as Power) | On hit, gain Might. Might: 9% increased damage for 5 seconds. Stacks up to 5 times. |
| Poison II | Converts attack damage to poison damage. 37.5% increased poison damage. On hit, apply Poison. Poison: Apply 30% of attack damage as poison damage over 4 seconds. Stacks up to 4 times. (RULE: as Poison) | Leaves a Poison Cloud for 5 seconds. Poison Cloud: Enemies within Poison Cloud take 37.5% of attack damage as poison damage per second, and for 2 seconds after leaving. |
| Flame II | Converts attack damage to fire damage. 37.5% increased fire damage. On hit, apply Burn. Burn: Apply 45% of attack damage as fire damage over 3 seconds. Single Target attacks hit nearby enemies for 100% damage. | Leaves Burning Ground for 4 seconds. Burning Ground: Enemies within Burning Ground are Burned. Burn deals 50% more damage. (his pick, below; RULE: as Flame) |
| Frost II | Converts attack damage to frost damage. 37.5% increased frost damage. On hit, apply Chill. Chill: Slowed by 45% for 2.5 seconds. Hitting a Chilled enemy applies Freeze. Freeze: Cannot act for 1.1 seconds, then cannot be frozen again for 4 seconds. 0.6 seconds on Elites. Does not affect Bosses. Single Target attacks hit nearby enemies for 100% damage. | Leaves Frozen Ground for 4 seconds. Frozen Ground: Enemies within Frozen Ground are Chilled. Chill is 50% stronger. (his pick, below; RULE: as Frost) |
| Lightning II | Converts attack damage to lightning damage. 37.5% increased lightning damage. On hit, apply Shock. Shock: Arcs to another Shocked enemy for 60% of attack damage every 2 seconds. Lasts 4 seconds. Single Target attacks hit nearby enemies for 100% damage. (RULE: as Lightning) | Leaves Shocked Ground for 4 seconds. Shocked Ground: Enemies within Shocked Ground are Shocked. Shock deals 50% more damage. (his pick, below; RULE: as Lightning) |
| Swift II | 38% increased action speed. 30% increased projectile speed. (Swift's 20%, then 15% more: melds52.gd swift2) | On use, gain Speed Burst for 3 seconds. Speed Burst: 22.5% increased movement speed and +68 dodge. (haste 15 x 1.5; dodge is 3 a point of haste, 67.5) |
| Heavy II | 87.5% increased damage. 25% reduced action speed. On hit, apply Stagger. Stagger lasts 50% longer. (damage 1.5 x 1.25 = 1.875; stun x 1.5: RULE, the stagger's length, `fix-heavy-melds-built-on-the-stun`) | Leaves Cracked Ground for 6 seconds. Cracked Ground is 50% wider. (cracks 4 x 1.5; heavy2 wide 1.5) |
| Twin II | Attacks hit 3 times, each 10% weaker than the one before. 50% reduced damage. (each hit 55% x 0.9 = 49.5%, then 44.6%, then 40.1%) | Attacks repeat after 0.8 seconds for 40% damage, then again after 1.6 seconds for 16% damage. (echo_n 2: the second repeat is 40% of 40%) |
| Leech II | On hit, heal 1.5 life per enemy hit. | On kill, 52.5% chance to drop a Life Orb. |
| Volatile II | On kill, the enemy explodes, dealing 18% of its life as damage to nearby enemies. | Leaves a Volatile Rune. Volatile Rune: Detonates after 1.2 seconds for 105% of attack damage. |
| Precise II | 49.5% increased damage. 40.5% reduced AOE. (1.3 x 1.15; 0.7 x 0.85) | On hit, apply Mark to the first enemy hit. Mark: The next 2 hits on a Marked enemy are critical hits. Lasts 5 seconds. (melds52_rules.gd mark2) |
| Frenzied II | Up to 90% increased damage, the lower your life. (RULE: as Frenzied) FLAG | On hit, gain Frenzy. Frenzy: 12% increased attack speed for 5 seconds. Stacks up to 5 times. (RULE: as Frenzied) FLAG |
| Guarding II | On use, gain 15% of your maximum life as Barrier for 3 seconds. | Leaves a Ward Circle for 4 seconds. Ward Circle: You and Allies within Ward Circle take 45% less damage. (RULE: allies, as Guarding) |
| Lasting II | Effects of this attack are 100% longer. (1.5 x 1.33 = 1.995) | the same |
| Fleeting II | Effects of this attack are 50% shorter. Buffs are 33% stronger. (fleeting2 k 0.5; the boost is not ranked) | the same |
| Vast II | 23.5% reduced damage. 75% increased AOE. (0.85 x 0.9; 1.4 x 1.25) | On hit, deal 31.25% of attack damage to nearby enemies. (0.25 x 1.25) |
| Pulling II | On hit, pull enemies up to 2.25 tiles toward the attack. | Leaves a Vortex for 4.5 seconds. Vortex: Enemies within Vortex are pulled toward the center. |
| Splitting II | On first hit, the attack splits into 4 copies that seek other enemies for 66% of attack damage. (0.4 x 1.5 x 1.1) | Releases 9 Shards in every direction, 20% farther. Shards: Deal 37.5% of attack damage. |
| Hexing II | On hit, apply Hex. Hex: Take 30% more damage for 4 seconds. | Leaves a Hex Circle for 4 seconds. Hex Circle: Enemies within Hex Circle deal 37.5% less damage. |
| Stilling II | On hit, apply Still. Still: 60% reduced action speed for 2 seconds. 50% reduced effect on Bosses. (RULE: as Stilling) | Leaves a Time Bubble for 4 seconds. Time Bubble: Enemies within Time Bubble have 75% reduced action speed. (0.6 x 1.5 = 0.9, held to its most, 0.75; RULE: as Stilling) |
| Binding II | On hit, apply Bind. Bind: Cannot move for 2.1 seconds. 50% reduced duration on Elites. Does not affect Bosses. | Leaves a Snare for 10 seconds. Snare: The next 2 enemies to enter Snare are Bound for 2.7 seconds. |
| Piercing II | Attacks pierce all enemies. Melee attacks hit enemies up to 3 tiles behind the target for 90% of attack damage. | After 0.5 seconds, a Lance strikes along the attack's path for 120% of attack damage. |
| Bleeding II | On hit, apply Bleed. Bleed: Take 22.5% of attack damage as physical damage per second for 4 seconds. Doubled while moving. | Leaves Thorns for 5 seconds. Thorns: Enemies within Thorns are Bleeding. Bleed deals 50% more damage. (his pick, below; RULE: as Bleeding) |
| Reaping II | On kill, reduce all cooldowns by 1.5 seconds. | On kill, raise a Spirit for 6 seconds. Spirit: Attacks enemies for 75% of attack damage. Up to 3 Spirits. |
| Culling II | On hit, kill enemies below 22.5% life. Elites must be below 11.25% life. Does not affect Bosses. | Leaves a Reaper's Mark for 8 seconds. Reaper's Mark: Kills the first enemy below 45% life to enter Reaper's Mark. Elites must be below 22.5% life. Does not affect Bosses. |
| Surging II | Every 3rd use releases a Shockwave around you for 120% of attack damage. | On dodge, release a Surge around you for 90% of attack damage. |

THE GROUNDS (FLAG, for him): his rule makes Flame's, Frost's and Lightning's grounds and Bleeding's Thorns
apply their word's status, with no number of their own (`rework-the-damage-words-rules`,
`change-bleeding-behind-thorns-apply-bleed`). The game's rank II today makes those grounds' own damage
(and Frozen Ground's slow) 50% stronger; under his rule that number is gone, so rank II has nothing to
make stronger behind. Asked of him on 30 Nov 2026 with Flame II shown each way, his pick: "Status stronger (Recommended)": the status the ground applies is 50% stronger (Burn, Shock and Bleed deal 50% more damage; Chill is 50% stronger). A rule for Build with the grounds' rule cards.

FRENZIED II (FLAG): the game's Frenzied II today only makes Frenzy last 50% longer (hero.gd frenzy_k),
in front and behind alike. The texts above are Frenzied's new rule half as strong again; they go in with
`add-attack-speed-and-change-frenzy`, and Design sets the numbers.

Old texts of the five damage words' rank II (words.json): "As Power, half as strong again." and the like.
