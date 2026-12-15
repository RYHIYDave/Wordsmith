# Melds weaker than their own words (15 Dec 2026)

From the launch audit's ten worst, number 6. Branch `fix/meld-worth` (from main 6fc1ba2e1). Behind a switch that is OFF:
`words.gd MELD_WORTH` (`--meldworth=1` for a run). Nothing changes in the game until you say yes.

## What was wrong

On the audit's test (the Warrior's Strike, floor 2's held pack of six skeletons, the dice the same each time), **103 of the
melds in front did less than the better of their own two words** today (the audit counted 108 on the older tree), 32 of them by more
than a tenth. Avalanche in front of a melee Strike did less than half of no word at all.

## Why: the causes of the worst ten

The numbers below are the game's own, worked out for the Strike with each word or meld in front.

1. **A meld's words are three quarters of themselves.** Your rule of 22 Nov 2026 (“Oh I'd like the game to think of a meld as a
   lvl2 word / Since a meld has 2 boosts of 40% and something like power II has 1 boost for 80%”, `words.gd MELD_RANK2`,
   `MELD_PART` 0.75): each of a meld's two words works at 75%. That is fine when both words help the attack. But on many attacks
   one word does all the work and the other does nothing, and then the meld is 75% of the good word and nothing else. Splitting's
   copies fall from 49% to 39% of the hit in Starburst and Constellation; Hexing's curse from 29% to 24% in Pall; Poison from 14%
   to 13% a second in Miasma; Frost's chill from 57% to 50% in Avalanche; Flame's burning from 102% to 95% in Wildfire.
2. **Vast's 15% less damage comes in whole.** Vast in front trades 15% of the hit for a 40% bigger area. In a meld that 15% is not
   cut to three quarters like everything else, and where the bigger area meets no more enemies it is pure loss: every Vast meld
   whose other word adds no damage here (Aegis, Aftermath, Blastwave, Bloodtide, Broadside, Doldrums and the rest) sits at 0.85x
   where its other word sits at 1.00x. Starburst, Miasma, Pall and Earthquake lose it on top of cause 1.
3. **Two kinds of damage split the hit.** Wildfire (Flame and Lightning) deals half its hit as fire and half as lightning, so
   Flame's burning is worked from half a hit.
4. **A shape that does not suit the attack.** Avalanche shoves what it hits 1.2 tiles back. On a melee Strike that throws the pack
   out of the swing's reach, and the next swings miss: 0.48x, less than no word. This is how the meld plays, not a number.
5. **Not found in this pass.** Flicker (Piercing and Fleeting) does 0.90x against Piercing's 2.46x with the same figures as
   Piercing's (the same damage, the same piercing). Its loss is in how it plays (what Fleeting does to its pace and to how long
   what it leaves lasts, and its own twist); I did not find which.

## Two ways to mend it

1. **Our pick, built: a floor in the rule.** A meld in front is never worth less than the better of its two words would be in its
   place, on that attack. The game works out the attack with each of the meld's words alone in its place, and each of the meld's
   figures of work (damage, splash, chill, burning, shock, poison, copies, stilling, curse, pull, piercing, life leech, stun,
   shield, rage) becomes at least the better of theirs. Its twist and its shape (area, pace, rate, how long) stay as they are. No
   meld is made weaker and no word changes. It works on every attack, not just the one tested: the Strike, the Shot, the Orb and the
   Hellbolt were all checked. It is wide, though: on those four attacks, 892 of 1,512 meld-and-attack pairs have at least one
   figure raised, because the three-quarters rule leaves most melds under one of their words somewhere. In practice it undoes the
   three-quarters rule only where that rule left the meld worse than one of its own words.
2. **Each weak meld's own numbers raised.** For the 103 melds alone, a number of their own for the attack each suits. That is
   narrower, but it is tuning one meld at a time against one test, and it does not touch the cause.

Avalanche and Flicker are not mended by either, because their cause is how they play. Mending Avalanche would need a rule of yours,
for example "Avalanche's shove only on attacks that are not melee". Flicker needs its cause found first.

## Before and after (the switch off, then on: the same test, the same dice)

Each number is what the pack lost against the Strike with no word in it (1.00x). The tsv files are `meld_worth_off.tsv` and
`meld_worth_on.tsv`, written by `--only=meldworth --measure=1`.

- Front: weak melds go from **103 to 7**, and those more than a tenth under from **32 to 2** (Avalanche and Flicker). The other
  front melds are unchanged and none is lower.
- Behind and the Whirl are not touched by the switch's code (it runs only for a meld in front). Three behind cases still moved
  between the two runs: Static 0.73x of itself, Contagion 0.98x, Splitting 0.97x. That is outside the switch's path, and I have not
  explained it.

| Meld | Its words | Before | After | Better word (before / after) | After, against its better word |
|---|---|---|---|---|---|
| Avalanche | power + frost | 0.48x | 0.50x | 4.33x / 4.33x | 88% under |
| Flicker | piercing + fleeting | 0.90x | 0.90x | 2.46x / 2.46x | 63% under |
| Starburst | splitting + vast | 1.74x | 2.38x | 2.38x / 2.38x | at least it |
| Miasma | vast + poison | 1.12x | 1.40x | 1.40x / 1.40x | at least it |
| Pall | hexing + vast | 0.97x | 1.18x | 1.18x / 1.18x | at least it |
| Wildfire | fire + lightning | 4.84x | 5.47x | 5.77x / 5.77x | 5% under |
| Constellation | splitting + stilling | 2.01x | 2.33x | 2.38x / 2.38x | 2% under |
| Aegis | guarding + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Aftermath | lasting + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Bloodtide | leech + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Broadside | charging + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Doldrums | stilling + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Dragnet | binding + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Gale | vast + swift | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Legion | reaping + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Maelstrom | pulling + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Purge | culling + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Smogbank | smoking + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Whipcrack | fleeting + vast | 0.85x | 1.00x | 1.00x / 1.00x | at least it |
| Rampage | frenzied + vast | 0.93x | 1.09x | 1.09x / 1.09x | at least it |
| Earthquake | vast + heavy | 1.33x | 1.57x | 1.57x / 1.57x | at least it |
| Confluence | pulling + splitting | 2.03x | 2.38x | 2.38x / 2.38x | at least it |
| Phalanx | splitting + guarding | 2.05x | 2.38x | 2.38x / 2.38x | at least it |
| Scatter | splitting + swift | 2.05x | 2.38x | 2.38x / 2.38x | at least it |
| Swarm | splitting + leech | 2.06x | 2.40x | 2.38x / 2.38x | at least it |
| Decimate | culling + splitting | 2.07x | 2.38x | 2.38x / 2.38x | at least it |
| Poltergeist | reaping + splitting | 2.07x | 2.43x | 2.38x / 2.38x | at least it |
| Web | splitting + binding | 2.11x | 2.46x | 2.38x / 2.38x | at least it |
| Cauterize | leech + fire | 5.18x | 5.77x | 5.77x / 5.77x | at least it |
| Cinderbrood | reaping + fire | 5.18x | 5.77x | 5.77x / 5.77x | at least it |
| Slowburn | stilling + fire | 5.18x | 5.58x | 5.77x / 5.77x | 3% under |
| Plume | smoking + splitting | 2.14x | 2.48x | 2.38x / 2.38x | at least it |
| Hailstorm | frost + lightning | 4.12x | 4.57x | 4.57x / 4.57x | at least it |
| Lodestone | pulling + lightning | 4.12x | 4.65x | 4.57x / 4.57x | at least it |
| Stormglass | stilling + lightning | 4.12x | 4.57x | 4.57x / 4.57x | at least it |
| Tempest | lasting + lightning | 4.12x | 4.57x | 4.57x / 4.57x | at least it |
| Firewalk | swift + fire | 5.24x | 5.77x | 5.77x / 5.77x | at least it |
| Smoulder | lasting + fire | 5.24x | 5.86x | 5.77x / 5.77x | at least it |
| Bramble | bleeding + vast | 0.98x | 1.16x | 1.07x / 1.07x | at least it |
| Quicksilver | swift + lightning | 4.17x | 4.57x | 4.57x / 4.57x | at least it |
| Thunderhead | smoking + lightning | 4.17x | 4.57x | 4.57x / 4.57x | at least it |
| Pitchfork | piercing + twin | 2.25x | 2.25x | 2.46x / 2.46x | 9% under |
| Drift | pulling + frost | 3.97x | 4.33x | 4.33x / 4.33x | at least it |
| Frostlock | stilling + frost | 3.97x | 4.33x | 4.33x / 4.33x | at least it |
| Permafrost | lasting + frost | 3.97x | 4.33x | 4.33x / 4.33x | at least it |
| Wintergrave | reaping + frost | 3.97x | 4.33x | 4.33x / 4.33x | at least it |
| Stasis | stilling + power | 2.60x | 2.83x | 2.83x / 2.83x | at least it |
| Stormwake | reaping + lightning | 4.22x | 4.67x | 4.57x / 4.57x | at least it |
| Hydra | splitting + twin | 2.20x | 2.58x | 2.38x / 2.38x | at least it |
| Glide | swift + frost | 4.01x | 4.33x | 4.33x / 4.33x | at least it |
| Rimefog | smoking + frost | 4.01x | 4.33x | 4.33x / 4.33x | at least it |
| Onrush | swift + power | 2.63x | 2.83x | 2.83x / 2.83x | at least it |
| Clot | bleeding + stilling | 1.00x | 1.00x | 1.07x / 1.07x | 7% under |
| Adder | charging + poison | 1.31x | 1.40x | 1.40x / 1.40x | at least it |
| Chokedamp | smoking + poison | 1.31x | 1.40x | 1.40x / 1.40x | at least it |
| Hemlock | guarding + poison | 1.31x | 1.40x | 1.40x / 1.40x | at least it |
| Nightshade | culling + poison | 1.31x | 1.40x | 1.40x / 1.40x | at least it |
| Siphon | leech + poison | 1.31x | 1.40x | 1.40x / 1.40x | at least it |
| Stagnation | stilling + poison | 1.31x | 1.40x | 1.40x / 1.40x | at least it |
| Comet | charging + fire | 5.41x | 5.77x | 5.77x / 5.77x | at least it |
| Cremate | culling + fire | 5.41x | 5.77x | 5.77x / 5.77x | at least it |
| Hornet | swift + poison | 1.32x | 1.41x | 1.40x / 1.40x | at least it |
| Cinderward | guarding + fire | 5.42x | 5.78x | 5.77x / 5.77x | at least it |
| Conduit | leech + lightning | 4.30x | 4.57x | 4.57x / 4.57x | at least it |
| Smite | culling + lightning | 4.30x | 4.57x | 4.57x / 4.57x | at least it |
| Static | guarding + lightning | 4.30x | 4.57x | 4.57x / 4.57x | at least it |
| Thunderstride | charging + lightning | 4.30x | 4.57x | 4.57x / 4.57x | at least it |
| Charnel | reaping + power | 2.68x | 2.92x | 2.83x / 2.83x | at least it |
| Riot | splitting + frenzied | 2.26x | 2.64x | 2.38x / 2.38x | at least it |
| Maw | pulling + power | 2.70x | 2.93x | 2.83x / 2.83x | at least it |
| Coldblood | leech + frost | 4.12x | 4.33x | 4.33x / 4.33x | at least it |
| Coldcut | culling + frost | 4.12x | 4.33x | 4.33x / 4.33x | at least it |
| Floe | charging + frost | 4.12x | 4.33x | 4.33x / 4.33x | at least it |
| Icebound | binding + frost | 4.12x | 4.33x | 4.33x / 4.33x | at least it |
| Rimeward | guarding + frost | 4.12x | 4.33x | 4.33x / 4.33x | at least it |
| Strangler | binding + poison | 1.34x | 1.43x | 1.40x / 1.40x | at least it |
| Bullrush | charging + power | 2.70x | 2.83x | 2.83x / 2.83x | at least it |
| Guillotine | culling + power | 2.70x | 2.83x | 2.83x / 2.83x | at least it |
| Rekindle | twin + fire | 5.53x | 6.08x | 5.77x / 5.77x | at least it |
| Firetrap | binding + fire | 5.53x | 5.91x | 5.77x / 5.77x | at least it |
| Blackjack | smoking + power | 2.72x | 2.93x | 2.83x / 2.83x | at least it |
| Beckon | pulling + hexing | 1.14x | 1.18x | 1.18x / 1.18x | at least it |
| Haunting | reaping + hexing | 1.14x | 1.18x | 1.18x / 1.18x | at least it |
| Talisman | hexing + guarding | 1.14x | 1.18x | 1.18x / 1.18x | at least it |
| Whisper | hexing + swift | 1.14x | 1.18x | 1.18x / 1.18x | at least it |
| Condemn | culling + hexing | 1.14x | 1.18x | 1.18x / 1.18x | at least it |
| Coven | splitting + hexing | 2.32x | 2.81x | 2.38x / 2.38x | at least it |
| Thornspray | bleeding + splitting | 2.33x | 2.67x | 2.38x / 2.38x | at least it |
| Bedrock | lasting + heavy | 1.53x | 1.57x | 1.57x / 1.57x | at least it |
| Gravity | pulling + heavy | 1.53x | 1.57x | 1.57x / 1.57x | at least it |
| Standstill | stilling + heavy | 1.53x | 1.57x | 1.57x / 1.57x | at least it |
| Tombstone | reaping + heavy | 1.53x | 1.57x | 1.57x / 1.57x | at least it |
| Charge | swift + heavy | 1.54x | 1.57x | 1.57x / 1.57x | at least it |
| Daze | fleeting + heavy | 1.54x | 1.57x | 1.57x / 1.57x | at least it |
| Smokestack | smoking + heavy | 1.54x | 1.57x | 1.57x / 1.57x | at least it |
| Canker | lasting + poison | 1.38x | 1.49x | 1.40x / 1.40x | at least it |
| Deadeye | reaping + precise | 1.33x | 1.34x | 1.34x / 1.34x | at least it |
| Harpoon | pulling + precise | 1.33x | 1.34x | 1.34x / 1.34x | at least it |
| Flashfreeze | twin + frost | 4.30x | 4.66x | 4.33x / 4.33x | at least it |
| Sump | pulling + poison | 1.39x | 1.51x | 1.40x / 1.40x | at least it |
| Witchsmoke | smoking + hexing | 1.17x | 1.18x | 1.18x / 1.18x | at least it |
| Flashfire | fleeting + fire | 5.74x | 6.48x | 5.77x / 5.77x | at least it |
| Blastwave | volatile + vast | 193.83x | 193.98x | 193.98x / 193.98x | at least it |

## Your rulebook

The numbers table has no row for this rule, so no row would change. The rule paragraph "A melded word is a Rank II word's worth
(the Godot game, 22 Nov 2026)" (`docs/gameplay/RULEBOOK.md`, lines 278 to 281) would need one more sentence: "and never worth less
than the better of its two words would be in its place". That change is yours to make.

## The test's own wobble, Volatile, and the cards (added 15 Dec 2026)

- **What `lost` counts that `lost8` does not.** `lost8` is what the six lost through the first eight Strikes. `lost` adds, for the
  four still standing, everything after that: the two made to die (their deaths' own effects), the dodge, and six seconds of what
  lingers (burning, poison, ground, a death's spread). That tail runs on timing and the game's own random draws, so it can wobble.
  The three behind cases differed only there.
- **Two OFF runs compared** (`meld_worth_off.tsv`, `meld_worth_off2.tsv`).
  - Front: 1 of 143 cases moves by more than 2% in `lost` (Slowburn, 3.3%), and none in `lost8`.
  - Behind: Static moves 27% between the two OFF runs by itself, and Splitting 2.8%. So the behind changes reported above were the
    test's wobble, not the switch.
  - The weak-meld counts are the same in both OFF runs: by `lost`, 103 weak and 32 more than a tenth under, falling to 7 and 2 with
    the switch on. By `lost8` (steadier: no tail), 115 and 29 before, 6 and 2 after. The table above uses `lost`.
- **Volatile in front: 265,368 lost against 1,368 for no word.** That is the test's doing, not the game's. The held pack is given a
  life of 1,000,000 each (`main.gd W_LIFE`), and Volatile's burst is a share of the dead one's whole life (`hero.gd _explode`), so the
  two deaths in the test blow up for hundreds of thousands. Its `lost8`, before any death, is 1,368, the same as no word.
- **The cards, if you pick the floor.** A move's card lines are the `lines` that `words.gd resolve` writes as it works out each
  figure (Splitting's line, for example, prints the copies' share the moment it is worked out). The floor runs after all of that,
  so the lines keep the three-quarter figures.
  - To show what the meld then does, the same floor would have to run first. That means the two tries with each word alone, then
    each of the floor's figures (about 15, at about 20 places in `resolve` where they are worked out and written into a line) taken
    at the better of the meld's and the word's before its line is written.
  - It is a few hours' work, with a check that every card line's number equals the figure the hit uses. It uses the same floor, the
    same tries and the same figures. Not built.
