# The words' descriptions, rewritten: the pattern and the base words

The Story chat's record for the queue card `shorten-meld-descriptions-so-they-say-what-each`
(branch `story/shorten-meld-descriptions-so-they-say-what-each`). His words, each with its day and
time, are in that card's notes; this file holds what came of them. NOTHING HERE IS IN THE GAME YET:
the texts go in after he has seen them all, and after the rule cards named below are built.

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
| Mirroring | A Reflection repeats the attack beside you for 40% of attack damage. | Leaves a Mirror for 6 seconds. Mirror: Repeats your attacks from the Mirror for X% of attack damage. (RULE: `change-mirroring-behind-mirror-repeats-every-attack`; X is Design's) |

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
