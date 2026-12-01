# Ten melds, to his new descriptions

Eruption, Thunder, Blight, Demolition, Bloodlust, Berserk, Charnel, Upheaval, Fumes, and the seven Heavy melds built on the
stun. The Design lane's answer to the card `change-ten-melds-to-his-new-descriptions` (ten cards of the Story chat folded into
one), 1 Dec 2026. ONE doc, TEN parts, each standing by itself, then the choices left for him. No code is changed by it; nothing
below is in the game until he has said yes and Build has built it. The game is the Godot game (`godot/`).

It stands on what is now true in the game, and repeats none of it:

- THE DAMAGE WORDS REWORK (live): Burn; Shock, a bolt every 2 s from each Shocked enemy to the nearest other Shocked one within
  3.5 tiles; Poison no longer weakens the hit; Burning and Shocked Ground apply Burn and Shock (`words.gd` POWER_PHYS,
  BEHIND_PLAIN, POISON_KIND, SHOCK, GROUND_STATES, all on).
- ATTACK SPEED AND THE NEW FRENZY (live): Frenzied in front, more damage the lower his life (`rage`, 60% at most); behind,
  a stack of Frenzy for each blow that lands, 8% attack speed each, 5 at most, 5 s (`FRENZY_ON_HIT`).
- THE SEVEN SMALL RULES (going live tonight, branch `build/change-the-shape-words-rules`, 9437a833): ONE Stagger
  (`ONE_STAGGER`: 0.5 s, an elite 0.25 s, a boss never, not again for 1.5 s), Sunder on the Staggered (`SUNDER_STAGGER`,
  through `monster.gd held_still()`), Still on actions only.
- HIS RULE OF THE PATTERN, set in the Story chat on Fumes: a front never leaves anything on the floor (clouds, grounds, runes
  are behind things). Parts 1, 3 and 9 take the last three such things off the fronts of these ten.

Each line of a new rule is marked HIS WORDS (quoted in the part), FOLLOWS (from his words, with the reason), AS TODAY, SET HERE
(a number or a reading that was Design's to settle), or FOR HIM (the one choice at the end).

## The short of it

| | What changes | Stronger or weaker than today |
|---|---|---|
| 1. Eruption | In front, every 5th attack erupts (150%, 2 tiles); the molten pool goes. Behind, its Burning Ground's Burn deals **100%** more. | In front about the same on one enemy, more on a spread pack. Behind weaker on one enemy, a little better on a crowd standing in it. |
| 2. Thunder | In front, it Shocks, and every 4th attack a Thunderclap round him (80%, 2.4 tiles); the harder bolt and the stagger on every hit go. Behind, Shock's bolts Stagger. | In front weaker on one enemy, much stronger on packs. Behind, damage traded for control. |
| 3. Blight | In front, no poison cloud when a poisoned enemy dies. | A little weaker on packs. |
| 4. Demolition | Behind, a rune on every attack, the normal 1.2 s fuse, **50%** wider and harder (it was one at a time, twice, 2.4 s). | About twice today on one enemy, a little more on a pack. |
| 5. Bloodlust | In front, no spray of blood at full life. | A little weaker on packs at full life. |
| 6. Berserk | In front, below 50% life his hits knock nearby enemies back; the 6% a Frenzy stack goes. Behind, a kill gives Might and Frenzy and can take each 2 past the most; the roar goes. | In front, damage traded for safety. Behind, stronger while kills keep coming. |
| 7. Charnel | In front, Might goes; a new effect (FOR HIM: three ideas, the pick **a kill bursts into bone**). | Depends on his pick. |
| 8. Upheaval | Behind, the Surge goes off when a hit brings his Might to its maximum, spending it all, **20% of attack damage a stack** (100% at 5); no surge on his dodge from it. | About the same, and no longer waits on a dodge; it costs him some Might between surges. |
| 9. Fumes | In front, Burning enemies take **25%** more poison damage, Poisoned ones 25% more fire damage; the cloud goes. | Stronger on one enemy, about the same on packs. |
| 10. The Heavy melds | Bedrock, Daze, Burden and Mangle work on a Staggered enemy; Bedrock's, Gravity's, Standstill's and Anchor's Stagger lasts longer by their own share, **1 s at most**; the 1.5 s before another runs from its end. | Stronger: today four of their seven lines never happen. |

ONE choice is left for him: Charnel's new effect in front. Everything else he has settled, or it is set here and goes to him as
news (the list at the end).

Two findings from reading the code, against the card:

- GRAVITY, STANDSTILL AND ANCHOR ALREADY STRETCH A STAGGER (`meldscity_rules.gd step`, about lines 921 to 939: “stuns being rare,
  the staggered too, the stagger made longer”, since his pick of 27 Nov 2026). So does Burden's longer curse. What the card's
  part 10 asks of these three is only the cap and the time before another Stagger (part 10).
- UPHEAVAL'S “9% A STACK” is not what the game does inside a meld: Might's stack in a meld is Power's three quarters (4.5%, not
  6%), so the dodge's surge grows about 6.75% a stack, 80% at five, not 105%. Part 8 sets a plain figure in its place.

**On a monster that carries one of the ten** (`foe_words.gd`, `foe_meldsredo.gd`): AS TODAY for all ten. His words were of his
own moves; nothing here touches what a monster's word does to him.

---

## 1. Eruption: Heat in front, a stronger Burning Ground behind

**His words** (the Story chat, 29 Nov 2026, his clock, as his correction of Eruption, Power and Flame). Shown the draft, by
22:17: “Swap the heat buildup and molten ground”. Told that behind it already leaves Flame's Burning Ground and asked whether
Molten Ground takes its place or lies on top, 22:19: “Stronger burning ground.  Burns deal % increased damage.” Then, 22:21, on
“Hits build Heat. At 5 Heat, the next hit erupts ...”: “Change heat to just "every five attacks" or "every 5th attack" however
we've been doing it”.

### a. Today

- **In front** (`melds.gd hit`, about line 280; `words.json melds.tune.eruption`: `pool` 0.9, `poolDps` 0.3, `poolDur` 3): every
  hit that is not a quiet one (the one a strike hits, the first three of a blast) leaves a pool of molten ground round where it
  struck, 0.9 tiles, 3 s (`wakes.gd add_patch`, kind “burn”, look “eruption”). Under GROUND_STATES the pool applies Burn at
  30% of the hit a second (`wakes.gd _ground_burn`), which outburns Flame's own Burn from the hit (22.5% of the hit over 3 s in a
  meld, `words.gd` about line 946, MELD_PART 0.75), so the two never add.
- **Behind** (`melds.gd hit`, about line 320; `heat` 5, `blast` 1.5, `blastR` 2): each such hit adds one heat to the move's
  count (`heat[i]`); a hit at 5 heat erupts round what it struck, 2 tiles, for 150% of that hit, fire, and the count goes to
  0. So the SIXTH hit erupts, and a blast that strikes three adds three. At full heat the word “HEAT” rises over him.
  Behind, Eruption also does all of Flame behind: Burning Ground for 4 s that Burns (22.5% of the hit over 3 s, more with
  Strength, `words.gd` about line 1197), drawn as molten rock (`fx_melds3.gd TABLE`, eruption: burn is “molten”).
- The looks: the pool, the heat as embers circling his feet and the blaze at full heat (`fx_melds3.gd _draw_heat`, about line
  2158), the eruption (`eruption_blast`, about line 868).

### b. The new rule

1. **In front, every 5th attack erupts** round the enemy it strikes, 2 tiles, for 150% of that hit's damage, as fire. HIS
   WORDS (“every 5th attack”); the 150% and 2 tiles AS TODAY.
2. **What counts as an attack.** SET HERE: a use of the move, whether it hits or not, as Surging's “every third use” counts
   (`last_words.gd cast`, `hero.uses`). An echo (Twin behind), a repeat (Mirroring) and a meld's own extra blows are not uses.
   Each move counts its own.
3. **The 5th attack that strikes nothing** does not waste its eruption: it waits for that move's next attack that lands, and
   erupts on its first hit. SET HERE: so the count is fair to a ranged move, and the eruption always has something at its middle.
   Only the first hit of the attack erupts (a blast striking three erupts once).
4. **No Heat by name.** HIS WORDS. The word “HEAT” over him goes. The embers at his feet stay as his count (AS TODAY, the same
   look), now of attacks: one for each attack, the blaze while the next attack will erupt.
5. **The molten pool goes from the front.** HIS WORDS (“Swap”), and his rule of the pattern (a front leaves nothing on the floor).
6. **Behind, Burning Ground that is stronger: its Burn deals 100% increased damage.** HIS WORDS (“Burns deal % increased
   damage”); **100%** SET HERE. Only the Burn from the Burning Ground this move leaves (as the card read it): Flame behind's 22.5%
   of the hit over 3 s becomes 45%. Everything else of the ground AS TODAY: 4 s, its size, a Burn every half second, never
   adding up, never over a hotter Burn, its molten look. No pool of its own. FOLLOWS: the heat count leaves the back.
7. Everything else of Power and Flame in front and behind (its half fire, half physical hit, its Burn, its size and splash, Might
   behind): AS TODAY.

**Rank II and the melds.** Eruption is a meld; it melds no further. Nothing else reads its heat.

### c. What it is worth

By hand, one tap attack a second, rank I, no attribute:

- **In front, one enemy:** today the pool keeps it burning at 30% of the hit a second where Flame alone would burn 7.5%: about
  22% more a second, but only while it stands within 0.9 tiles of where the hits land. Now 150% every 5 attacks: 30% a hit, on
  one enemy wherever it stands, and on every enemy within 2 tiles of it. About the same on one enemy; better on a pack spread
  past 0.9 tiles; a little weaker for a slow move (the pool burned by the second, the eruption comes by the attack).
- **In front, a blast:** today a blast striking three built three heat at once; now one a use. Fewer eruptions for an area move
  than the same heat gave behind; they come as often as for a tap.
- **Behind, one enemy:** today about 25% of a hit for each hit (the sixth erupted). Now its Burn is 15% of the hit a second
  where Flame's is 7.5%: about 7.5% of a hit more a second. Weaker on one enemy; every enemy standing in the ground gets it.
  If the damage check finds it too weak behind, the number to raise is the 100%.

### d. What Build does

- Switch `ERUPTION_SWAP` (off). On:
  - `melds.gd hit`: the “eruption” front branch (the pool, about line 280) no longer lays a patch; the eruption moves to the
    front: `heat[i]` counts uses, not hits. The count goes up where a use is made (as `last_words.gd cast` reads
    `hero.uses[i]`); at 5 the move is ready; the next hit of that move that lands and is not quiet erupts (the code of today's
    behind branch, about lines 320 to 336, read for `r["meld"] == "eruption"`), and the count goes to 0.
  - The “eruption” behind branch (heat) goes; `words.gd resolve` (about line 1197, where Flame behind sets the zone): with
    `meld_behind == "eruption"` the zone's `dps` is twice Flame's (`melds.tune.eruption.groundBurn` 1.0, a new number, read as
    1 + it). `was` stays as it is (Wildfire's sparks read it; Eruption does not).
  - The word “HEAT” (`_tell` “text”) is no longer told. `fx_melds3.gd` reads `heat` for the front move and its ready mark at 4
    (`HEAT_FULL` from `words.json melds`, the blaze now meaning “the next attack erupts”).
  - The lines (`words.gd`, about lines 1335 and 1407): the Story chat's.
- Holds today's numbers: `--only=words --cases=meld:eruption` (`check_melds.gd`, about lines 154 to 179: the pool in front,
  the heat behind: these two cases turn with the switch); `--only=damagewords` (the Burning Ground's Burn); `--only=looks_melds`.
- A check to add (in a file of its own, `check_ten_melds.gd`, `--only=tenmelds`, the switches on against off; and its dump,
  every number and line the same to the byte with all ten off): Eruption in front, four uses leave nothing, the fifth erupts round
  A, 2 tiles, 150% of that hit, once however many it strikes; a fifth use that strikes nothing erupts on the sixth's first hit;
  no pool is laid; behind, an enemy in its Burning Ground burns at twice Flame's figure, and no heat is counted.

### e. Art and Sound

Nothing new to make. The eruption, its sound (“explode”) and the embers at his feet move from behind to front as they are.
Goes: the molten pool in front (its look stays for the ground behind, which is drawn molten), the word “HEAT”. One thing for Art
to LOOK AT: the embers now count attacks and blaze one attack early (at 4 of 5, “the next one erupts”); if that reads wrong,
that is Art's, with a picture to him first.

---

## 2. Thunder: Shock and the Thunderclap in front, Shock's bolts Stagger behind

**His words** (the Story chat, 29 Nov 2026, his clock, as his correction of Thunder, Power and Lightning), by 22:30: “Swap the
thunder clap.  Allow it to shock.  Behind, Have shocked enemies hit by bolts stagger”. Asked whether the hit 50% harder and the
stagger on every hit go, 22:32: “Both go (Recommended)”.

### a. Today

- **In front** (`words.gd resolve`, about line 1339; `words.json melds.tune.thunder`: `bolt` 0.5, `stun` 0.5): no Shock (it is
  taken off, `r.erase("shock")`, and Lightning's splash on a one-enemy move is left out for Thunder, about line 978); the hit
  50% harder (added to the other words' share in front, WORDS_ADD); a stun of 0.5 s on every hit (`hero.gd hit_monster`, about
  line 1214), which with stuns made rare is a Stagger (`monster.gd rare_stagger`); one bolt out of the sky drawn on the hit, with
  its own thunder sound (`melds.gd thunder_bolt`, about line 197).
- **Behind** (`melds.gd hit`, about line 337; `every` 4, `clap` 0.8, `clapR` 2.4): every 4th hit that is not quiet, a
  Thunderclap round him, 2.4 tiles, 80% of that hit, lightning. And all of Power and Lightning behind: Might, Shocked Ground
  (enemies in it Shocked, their bolts 30% of the hit in a meld).
- **Shock's bolts** (`monsters.gd _shock_beat`, about line 372): every 2 s each Shocked enemy sends a bolt to the nearest other
  Shocked enemy within 3.5 tiles; each bolt knows whose Shock sent it (`shock_skill`, `shock_meld`) and, for his, is handed to
  `melds.arc`.

### b. The new rule

1. **In front, Thunder does all that Power and Lightning do in front**: Shock, and on a one-enemy move Lightning's splash. HIS
   WORDS (“Allow it to shock”). Its Shock and splash: AS any Lightning in a meld (bolts 30% of the hit, more with Strength).
2. **In front, every 4th attack a Thunderclap round him**, 2.4 tiles, 80% of attack damage, lightning. HIS WORDS (“Swap the
   thunder clap”); the 4, 80% and 2.4 tiles AS TODAY. “Attack” as Eruption's (part 1, rule 2): a use of the move. SET HERE: the
   clap goes off with the 4th use itself, round him, whether it strikes anything or not (as Surging's shockwave does), sized
   by the move's average hit. Unlike Eruption's, a clap round him needs no target.
3. **The bolt 50% harder and the stagger on every hit go.** HIS WORDS (“Both go”). So does the bolt out of the sky.
4. **Behind, Thunder does all that Power and Lightning do behind** (Might, Shocked Ground), **and a Shock bolt Staggers the enemy
   it strikes.** HIS WORDS.
5. **Whose bolts.** SET HERE (as the card read it): every Shock bolt of his, whatever Shocked the sender, while a move of his has
   Thunder behind. The text says “Shock bolts apply Stagger”; a bolt of his that does not would be a puzzle.
6. **The Stagger is the one Stagger**: 0.5 s, an elite 0.25 s, a boss never, not over a stun, not again for 1.5 s after (ONE
   STAGGER). FOLLOWS. Bolts come every 2 s; a Stagger and the time before the next come to 2 s: an enemy that takes a bolt every
   beat is Staggered on every beat, a quarter of the time, never more.
7. The clap leaves the back. FOLLOWS (“Swap”).

### c. What it is worth

- **In front, one enemy:** today about 40% harder than Power and Lightning alone, and a Stagger whenever one may come. Now 80%
  every 4th attack round him, 20% of a hit an attack, only if the enemy is within 2.4 tiles of HIM; no Shock bolts (a bolt needs
  a second Shocked enemy). Weaker on one enemy: about half today's twist in melee, almost nothing at range.
- **In front, a pack:** today one enemy struck. Now Lightning's splash (the whole hit on those within 1.5 tiles of the target,
  on a one-enemy move), Shock on all of them, bolts between them every 2 s, and the clap on those near him. Much stronger.
- **Behind:** today 20% of a hit for each hit, on those near him. Now no damage of its own; on a Shocked pack, each enemy a bolt
  strikes loses a quarter of its time to the Stagger (25% of its attacks do not come, about as Still at 40% does to one
  enemy). Damage traded for keeping harm off him, as he asked.

### d. What Build does

- Switch `THUNDER_SWAP` (off). On:
  - `words.gd resolve`: the “thunder” front branch (about line 1339) does nothing (no `erase("shock")`, no `bolt`, no `stun`);
    the two exceptions for Thunder in Lightning's block (about lines 978 and 988) go.
  - `hero.gd hit_monster` (about line 1214): no stun told as Thunder's; `melds.gd thunder_bolt` no longer called.
  - The clap: today's behind code (`melds.gd hit`, about lines 337 to 348) moves to where a use is made, for a move with Thunder
    in front, counting `hits[i]` by uses, round him, sized by `hero.avg_hit(i, clap)`.
  - Behind: `melds.gd arc` (or `monsters.gd _shock_beat`, about line 421, where each bolt lands): when any move of his has
    Thunder behind, the struck enemy is Staggered by the one Stagger (`stagger_from`, as ONE_STAGGER has it). Needs `ONE_STAGGER`
    on; with it off, Build holds the switch off.
  - `fx_melds3.gd`: `hits` read for the front move (its sparks, ready at 3 of 4, AS TODAY).
  - The lines (`words.gd`, about lines 1339 and 1411): the Story chat's.
- Holds today's numbers: `--only=words --cases=meld:thunder` (`check_melds.gd`, about lines 201 to 219: the bolt, the stun, the
  clap behind: these turn with the switch); `--only=damagewords` (Shock, the splash, Thunder's exception, which turns with it);
  `--only=dmg`, `--only=bbuilds`, `--only=brawler2` (their Thunder builds); `--only=stuns`.
- A check to add (`--only=tenmelds`): Thunder in front Shocks A and splashes B and C; no stun, no harder hit; the 4th use claps
  round him, 2.4 tiles, 80% of the average hit, with nothing struck too; behind, a bolt from a Shocked skeleton to another
  Staggers it 0.5 s (an elite 0.25 s, a boss not at all), and not again for 1.5 s after.

### e. Art and Sound

Nothing new to make. The clap, its look and its sound (“thunder” at 0.8) move to the front as they are; the sparks circling him
count attacks. Goes: the bolt out of the sky on every hit and its sound (“thunder” at 0.6), and the stun told as Thunder's.
Shock, its bolts and the Stagger have their looks and sounds already.

---

## 3. Blight in front: no poison cloud on a kill

**His words** (the Story chat, 29 Nov 2026, by 22:38 his clock, as his correction of Blight, Power and Poison): “Let's take off
the poison cloud on the front and leave it for the back.  "As the enemy's life falls" I don't like that wording.  On the back
change applies to "spreads".  Same thing, just a little more flavorful.”

### a. Today

- **In front, on a kill** (`meldsredo_rules.gd killed`, about line 364): an enemy that dies poisoned withers into a patch of
  venom, 1 tile, 4 s, poisoning for a tenth of the average hit a second (`meldshigh_rules.gd ground`); its look “blight:wither”
  (`fx_m52p_redo.gd`).
- **In front, the rest:** Poison bites up to twice as hard as the enemy's life runs out (`melds.gd blight_k`; `tune.blight.most`
  2). **Behind:** Poison's own cloud; a poisoned enemy it touched takes 20% more from everything for 5 s (`monster.gd _take`);
  a hit on a poisoned enemy poisons up to 3 others within 1.3 tiles, half as hard, 3 s (`meldsredo_rules.gd struck`, about
  line 308).

### b. The new rule

1. **In front, no cloud when a poisoned enemy dies.** HIS WORDS.
2. Everything else, in front and behind: AS TODAY. “Spreads” and the wording of “as the enemy's life falls” are the Story
   chat's; the rules under them do not change.

### c. What it is worth

A little weaker on packs: one less patch of poison at 10% of a hit a second under the dead. Nothing on one enemy.

### d. What Build does

- Switch `BLIGHT_NO_CLOUD` (off). On: `meldsredo_rules.gd killed`, the “blight” branch of the front (about lines 364 to 367)
  does nothing.
- Holds today's numbers: `--only=words --cases=redo` (`check_redo.gd`: Blight's wither turns with the switch);
  `--only=words --cases=meld:blight`; `--only=damagewords`.
- A check to add (`--only=tenmelds`): a poisoned skeleton killed by Blight in front leaves no patch; behind, the spread to 3
  within 1.3 tiles is as today.

### e. Art and Sound

Goes: the look “blight:wither” (and whatever sound it played). Nothing to make.

---

## 4. Demolition behind: a rune on every attack, the normal fuse

**His words** (the Story chat, 29 Nov 2026, his clock, on Demolition, Power and Volatile). Shown its behind, by 22:45: “Why the 1
rune restriction and the longer detonation time?”; then “Does plain volatile have a rune restriction behind?”; asked what he
wants (keep both limits, drop the limit of one, drop both, where Design would likely lower the 100%): “Drop both”.

### a. Today

- `wakes.gd add_rune` (about line 94; `melds.tune.demolition`: `runeWide` 2, `runeHard` 2, `wait` 2.4): Demolition's rune is
  laid only when no other of that move's Demolition runes lies on the floor; it is twice as wide (Volatile's is 2 tiles times the
  move's size, `hero.gd _wake` about line 1428: so 4) and twice as hard (Volatile's 70% of the hit, `words.gd` about line 1231:
  so 140%), and goes off 2.4 s after it is laid.
- So for a move used about once a second, one rune in three attacks. Plain Volatile behind: a rune on every attack, 2 tiles,
  70%, 1.2 s. Volatile II behind: 105%.
- In front (its explosions half as big again; an elite or a boss bursts once at half its life): not changed by his words.

### b. The new rule

1. **No limit of one rune.** HIS WORDS. Every attack leaves its rune, as plain Volatile's.
2. **The normal fuse: 1.2 s.** HIS WORDS.
3. **Volatile Rune has 50% increased AOE and damage.** SET HERE (he was told Design would likely lower the 100%): 1.5 times as
   wide (3 tiles times the move's size) and 1.5 times as hard (105% of the hit). “AOE” is read as the game's size is, across:
   the rune's reach, not its area.
4. Everything else (Power behind's Might, the rune's element, what it breaks): AS TODAY. In front: AS TODAY.

### c. What it is worth

By hand, against today, for the same move:

| | Today | New (50%) |
|---|---|---|
| A move used once a second, one enemy | 140% every third attack: about 47% an attack | 105% every attack: about 2.2 times today |
| The same, a pack spread wide (damage times area) | 47% over a 4-tile reach | 105% over a 3-tile reach: about 1.25 times today |
| A slow move (one use in 3 s or more: today's limit never bites) | 140%, 4-tile reach | 105%, 3-tile reach: three quarters on one, less than half the area |
| Beside plain Volatile behind (70%, 2 tiles) | weaker on one enemy | as Volatile II's damage, half as wide again, and Power's Might |

So for the tap and hold moves Demolition behind goes from below plain Volatile on one enemy to a little above Volatile II,
and stays about where it is on a pack. The number to move, if the damage check asks, is the 50%.

### d. What Build does

- Switch `DEMOLITION_RUNES` (off). On: `wakes.gd add_rune`: the loop that refuses a second Demolition rune (about lines 100 to
  103) goes; its wait is 1.2 s (`melds.tune.demolition.wait` read only while off; the switch on: 1.2); `runeWide` and `runeHard`
  1.5 (new numbers `runeWide2`, `runeHard2`, read while on). The line (`words.gd`, about line 1436): the Story chat's.
- Holds today's numbers: `--only=words --cases=meld:demolition` (`check_melds.gd`: one rune at a time, 2.4 s: turns with the
  switch); `--only=looks_volatile`.
- A check to add (`--only=tenmelds`): three uses 0.5 s apart leave three runes, each 3 tiles times the size, each going off
  1.2 s after it was laid for 105% of the average hit.
- For the damage check (`--only=dmg`), not hand sums: a Demolition-behind build, once the switch is on.

### e. Art and Sound

Nothing to make. The rune is drawn by its reach and its time (`fx_volatile3.gd`); it will be drawn smaller and quicker, and more
often. One thing for Art to LOOK AT: many Demolition runes at once (one an attack), each 3 tiles across, may crowd the floor;
if it does, that is Art's.

---

## 5. Bloodlust in front: no spray

**His words** (the Story chat, 29 Nov 2026, by 22:51 his clock, as his correction of Bloodlust, Power and Leech): “I think at full
life, deal 100% increased damage is enough for the front.  It already gains AOE from POWER.  All the tiles stuff doesn't need
here.  I think we use "knocks enemies back" here on behind”.

### a. Today

- **In front** (`meldsredo3.gd struck`, about line 84): at full life each blow sprays, striking up to 3 within 1.4 tiles of
  what it hit for 25% of the hit, no oftener than each 0.3 s for one enemy; look “bloodlust:spray”. And at full life the hit is
  doubled (`melds52_rules.gd more`, about line 291; `tune.bloodlust.over` 1.0).
- **Behind:** a life orb picked up gives a stack of Might and throws back those within 2 tiles, 0.8 tiles
  (`melds52_rules.gd orb_taken`, about line 1218; `meldsredo3.gd orb_taken`, about line 231).

### b. The new rule

1. **In front, no spray.** HIS WORDS. At full life the hit deals 100% more: AS TODAY.
2. **Behind:** AS TODAY. “Knocks enemies back” is the wording of what it already does (2 tiles round him, 0.8 tiles back, a
   boss never).

### c. What it is worth

A little weaker on packs at full life (up to three 25% sprays a blow). Power's own splash, on a one-enemy move, already strikes
those near the target for half the hit, as he said.

### d. What Build does

- Switch `BLOODLUST_NO_SPRAY` (off). On: `meldsredo3.gd struck`, the “bloodlust” front branch (about lines 84 to 88), nothing.
- Holds today's numbers: `--only=words --cases=redo` (the spray turns with the switch); `--only=words --cases=m52` (the doubled
  hit, the orb); `--only=dmg`.
- A check to add (`--only=tenmelds`): at full life a Bloodlust blow on A does twice and B, beside it, takes nothing from a spray.

### e. Art and Sound

Goes: the look “bloodlust:spray”. Nothing to make.

---

## 6. Berserk: knockback when hurt in front; kills stack Might and Frenzy past the cap behind

**His words** (the Story chat, 29 Nov 2026, his clock, as his correction of Berserk, Power and Frenzied). Shown its draft and
told that Frenzied in front no longer builds Frenzy: “Change it to incorporate the new frenzy rules”. Asked about the front:
“Knockback when hurt (Recommended)”. On behind, his own words: “On hit, gain Might and Frenzy.  On kill, gain Might and Frenzy.
Kills can add two extra stacks to Might and Frenzy.” Asked what the two extra stacks mean: “Kills can go 2 past the cap
(Recommended)”. Asked whether the knockback on a kill stays, 23:07: “It goes (Recommended)”.

### a. Today

- **In front** (`melds52_rules.gd more`, about line 303; `melds52.json tune.berserk.each` 0.06): each hit 6% harder for each
  stack of Frenzy he has. Frenzied in front no longer builds Frenzy (FRENZY_ON_HIT), so this reads only Frenzy built by another
  move. At a full Frenzy each blow throws back up to 6 within 1.6 tiles of where it hits, 0.8 tiles, no oftener than each 0.25 s
  (`meldsredo_rules.gd struck`, about line 203, look “berserk:quake”). Each use shows the Frenzy as marks lit in red
  (`melds52_rules.gd`, about line 212, “berserk:stack”). And Frenzied in front's own: up to 60% more damage the lower his life.
- **Behind:** Power's Might on hit and Frenzied's Frenzy on hit (each 5 at most, 5 s from the last); a kill adds a stack of
  Might (`melds52_rules.gd killed`, about line 595, `mightKill` 1, held at 5) and a roar throws back those within 2.5 tiles,
  0.9 tiles (`meldsredo_rules.gd killed`, about line 373, “berserk:roar”).
- Might in a meld: 4.5% a stack (Power's three quarters), more with Strength. Frenzy: 8% attack speed a stack.

### b. The new rule

1. **In front, below 50% life his hits knock nearby enemies back.** HIS WORDS (the pick; the 50% the Story chat's offered number,
   taken with it). The knockback is today's at a full Frenzy, AS TODAY in its numbers: up to 6 enemies within 1.6 tiles of where
   the hit lands, 0.8 tiles back, no oftener than each 0.25 s, never a boss. “Below 50% life”: his life under half his most as
   the hit is made (a barrier is not life, as Frenzied's own reads it).
2. **The 6% a stack of Frenzy, the full-Frenzy trigger and the red marks go.** HIS WORDS (“incorporate the new frenzy rules”).
3. **Behind, on hit, Might and Frenzy**: Power's and Frenzied's own. AS TODAY.
4. **Behind, on kill, a stack of Might and a stack of Frenzy.** HIS WORDS. A kill by the move with Berserk behind, as today.
5. **Stacks from kills can go 2 past the most**: Might to 7, Frenzy to 7 (each most is 5). HIS WORDS. SET HERE, the rest:
   - A hit never takes stacks away: a hit at 6 or 7 leaves 6 or 7 (today a hit sets Might to at most 5).
   - **Stacks past the most are kept 5 s from the kill that gave the last of them**; a hit does not keep them, a kill does.
     When those 5 s run out, Might and Frenzy fall back to the most (5) if above it; the first five go on as today (5 s from the
     last hit). SET HERE: so the two extra are what he called them, a reward for kills, and a long fight on one enemy plays as
     it does without them.
   - The most is that of the move that made the kill (5; Berserk is never on the same move as Momentum), plus 2: 7. With
     Momentum behind another move, whose hits also build Might to 7, Berserk's kills add nothing past 7. SET HERE.
6. **The roar's knockback on a kill goes.** HIS WORDS.

### c. What it is worth

- **In front:** today 6% a Frenzy stack (30% at five) only where another move builds Frenzy, and a knockback at a full Frenzy.
  Now no extra damage of its own; below half life, everything near what he hits is thrown back 0.8 tiles. Damage traded for
  getting out of trouble when hurt, beside Frenzied's own 30% more at half life and 60% near death.
- **Behind:** while kills keep coming, two more stacks of each: 9% more damage (4.5% each) and 16% more attack speed (8% each),
  on all his moves, for 5 s after each kill. No roar. Stronger through a pack; the same on a boss alone.

### d. What Build does

- Switch `BERSERK_NEW` (off). On:
  - `melds52_rules.gd more` (about line 303): the “berserk” branch, nothing; the red marks (about line 212), not told.
  - `meldsredo_rules.gd struck` (about line 203): the quake on `hero.life < 0.5 * hero.max_life` in place of `frenzy_full()`
    (`berserk.hurt` 0.5, a new number); `killed` (about line 373): no roar.
  - `melds52_rules.gd killed` (about line 595): a stack of Might and a stack of Frenzy, each up to the most + 2
    (`berserk.over` 2, a new number); `hero.gd`: `might_over_t` and `frenzy_over_t`, 5 s from such a kill; `_landed_on` (about
    line 1232) never lowers Might or Frenzy; when an `_over_t` runs out, that stack count falls to the most if above it.
    `might_stacks()` and the Frenzy count shown reach 7.
- Holds today's numbers: `--only=words --cases=m52` (Berserk's 6% and its kill's Might: turn with the switch);
  `--only=words --cases=redo` (the quake and the roar: turn with the switch); `--only=attackspeed` (Frenzy on hit).
- A check to add (`--only=tenmelds`): above half life a Berserk blow throws nothing; below it, B and C beside A are thrown 0.8
  tiles, a boss not; behind, five hits give 5 and 5, two kills 7 and 7, a hit at 7 leaves 7, 5 s after the last kill they are 5
  and 5 while hits go on.

### e. Art and Sound

Nothing new to make. The quake (“berserk:quake”) now comes below half life. Goes: the roar (“berserk:roar”) and the red marks
(“berserk:stack”). One thing for Art to LOOK AT: the Might and Frenzy marks over him show 6 and 7 (Might is drawn to 7 already
for Momentum; the Frenzy's five may not be).

---

## 7. Charnel in front: a new effect of its own, not Might

**His words** (the Story chat, 30 Nov 2026, his clock, on Charnel, Power and Reaping). Shown the draft of its front and told
that today each kill adds 8% damage for 4 seconds, up to 40%, put into his Might: “I don't want might on front”. Asked what a
kill should give instead: “Design brings me ideas”.

### a. Today

- **In front** (`meldsreap_rules.gd front_kill`, about line 132; `melds52.json tune.charnel`: `might` 8, `mightSecs` 4,
  `mightMost` 5): each soul a kill leaves adds 8 to his Might, up to 40, held 4 s; look “charnel:might”. And all of Power in
  front (more physical damage, a bigger hit, a splash on a one-enemy move) and Reaping in front (a kill takes 1 s off every
  cooldown).
- **Its four sisters in front** (the same function): Cinderbrood, one that dies burning passes its fire to those near it;
  Wintergrave, one that dies frozen shatters, chilling those near; Stormwake, each soul looses a bolt at the nearest; Bogborn,
  one that dies poisoned bursts, poisoning those near.
- Behind (the Bonebrute in place of a spirit): not changed by his words.

### b. The new rule

1. **The Might goes from the front.** HIS WORDS.
2. **What a kill gives in its place.** FOR HIM: three ideas, in the choices at the end, each one plain line, none of them Might,
   none leaving anything on the floor. This design's pick is the first:
   - **Bone Burst (the pick):** “Enemies it kills burst into bone, hitting enemies within 1.5 tiles for 50% of attack damage and
     knocking them back.” Thrown 0.8 tiles, a boss never. What the burst kills does not burst again (no chains), and leaves
     its soul as any kill of his does.
   - **Heavy Harvest:** “Kills take 2 seconds off every cooldown instead of 1.”
   - **Widening Sweep:** “Each soul gathered gives 10% increased AOE for 4 seconds, up to 5 times.”
3. Power's and Reaping's own in front: AS TODAY. Behind: AS TODAY.

Why the pick: it is the shape of its four sisters (a kill does something to those near it, in its own kind: Power's is weight:
physical, and a shove), it is something seen to happen, and it is the furthest of the three from a damage buff, which he passed
over when he asked for ideas. Its fault: it is near Volatile's kills that explode; it is told apart by being a share of his
attack, physical, and a shove, where Volatile's is a share of the dead one's life.

### c. What it is worth

Today up to 40% more damage on everything for 4 s after kills: a great deal through a pack, nothing on a boss alone. Each idea
is less than that on paper, which is right (it was a Might of its own on top of his Might):

- **Bone Burst:** each kill, 50% of a hit to everything within 1.5 tiles: through a pack dying a body a second, about half a
  hit a second more to those near, and space made. Nothing on a boss alone.
- **Heavy Harvest:** twice Reaping's cooldown back: through a pack, his waits about twice as short again as Reaping makes them.
  Nothing on a boss alone.
- **Widening Sweep:** up to half as big again in reach (more than twice the area): more of the pack in every swing. Nothing on
  one enemy.

### d. What Build does

After his pick, not before. Switch `CHARNEL_NEW` (off). On: `meldsreap_rules.gd front_kill`, the “charnel” branch (about
lines 132 to 138) does his pick in place of the Might. For the pick: the burst through the High City hub's helpers
(`meldshigh_rules.gd near`, `hit` for 0.5, `throw` 0.8), a flag on what it kills so it does not burst again. Holds today's
numbers: `--only=words --cases=reap5` (`check_reap5.gd`: Charnel's Might turns with the switch). A check to add
(`--only=tenmelds`): a skeleton killed by Charnel in front; those within 1.5 tiles take 50% of the average hit and are thrown
0.8 tiles; his Might is unchanged.

### e. Art and Sound

After his pick. Goes: the look “charnel:might”. Comes, for Bone Burst: a burst of bone from the dead and the shove (Art; a
picture to him first). Sound may take the Bonebrute's own (“atkBones”, “slam”). Heavy Harvest needs nothing new (Reaping's
soul look). Widening Sweep needs a mark of its stacks on him (Art).

---

## 8. Upheaval behind: the Surge at maximum Might, not on his dodge

**His words** (the Story chat, 30 Nov 2026, his clock, as his correction of Upheaval, Power and Surging). Shown its behind, by
08:52: “have surge go off when you hit. Maximum might stacks.” Asked whether it uses up the Might: “Yes, spends all 5
(Recommended)”. Then, 09:23, on the held text “At 5 stacks of Might, ...”: “No, not at 5.  At maximum”.

### a. Today

- **Behind** (`mh_surge.gd dodge`, about line 300): Surging behind's own, his dodge releases a surge round him, 2.2 tiles, for
  60% of the move's hit (to 90% with Intelligence; `words.json last.surge`: `dodge` 0.6, `dodgeMost` 0.9, `dodgeRadius` 2.2).
  With Upheaval behind, the dodge's surge spends all his Might, and is made more by it: times 1 + Might / 100 x 1.5. And all of
  Power behind: Might on each blow that lands, 5 stacks at most (7 with Momentum behind a move: `melds52_rules.gd might_most`).
- Might in a meld is 4.5% a stack (more with Strength), so today's surge at five stacks is 60% x 1.34: **about 80%**, not the
  105% the held text says (that sum took a stack as 6%, Power's alone).
- In front (every third use the shockwave throws them up): not changed by his words.

### b. The new rule

1. **No surge on his dodge from this move.** HIS WORDS (“have surge go off when you hit”), as the card read it. Surging behind's
   dodge surge is Upheaval's no longer; a dodge surges only from another move with Surging behind.
2. **When a hit of this move lands and his Might is at its maximum, all his Might is spent and a Surge goes off round him.**
   HIS WORDS (“At maximum”, “spends all”). The hit adds its stack first, then the Might is read.
3. **His maximum Might** SET HERE: the most his hits can build, the highest of his moves': 5 stacks, 7 when a move of his has
   Momentum behind. This move's hits build to that maximum (today a move builds only to its own most, and would lower a 7 to
   5: that goes). Stacks past it (Berserk's kills, part 6) are spent too, and count.
4. **The Surge: 20% of attack damage for each stack spent**, round him, 2.2 tiles. SET HERE: a third of Surging's own surge
   (60%, to 90% with Intelligence), so 20% a stack, to 30%. At 5 stacks 100% (to 150%); at 7, 140%.
   The 20% does not grow with Might's own size: a stack is a stack.
5. Might after it: none, built again from the next hit. AS TODAY (a spent Might is gone).

### c. What it is worth

- Today: a surge each dodge (about 80% at five stacks), spending his Might, so his Might is often low after a dodge.
- Now: about every 5 blows that land, 100% round him: 20% of a hit for each blow, on everything within 2.2 tiles. The cost is
  Might between surges: it climbs 1 to 5 and is spent, about 3 stacks on average where it would sit at 5: about 9% less damage
  on all his moves (two stacks of 4.5%). On a pack he stands among: better than today. On a boss at range: about even (the Surge
  misses, the Might is lower). It no longer asks him to dodge into them. The numbers hold; nothing to change.

### d. What Build does

- Switch `UPHEAVAL_AT_MOST` (off). On:
  - `last_words.gd dodge_surge` (about line 326): a move with Upheaval behind is passed over.
  - `hero.gd _landed_on` (about line 1232), after Might is added: for a move with Upheaval behind, if `might_stacks()` is at the
    highest `might_most` of his moves or above, `mh_surge.gd` releases the Surge round him (`H.hero._blast(i, world, dodgeRadius,
    stacks x dodge_surge / 3, "nova", ...)`, today's dodge code without the dodge), tells “upheaval:spend”, and Might is 0.
  - `melds52_rules.gd might_most` (about line 1194): for a move with Upheaval behind, the highest of his moves'; and a hit never
    lowers Might (shared with part 6).
- Holds today's numbers: `--only=words --cases=high` (`check_high.gd`: Upheaval's dodge spending Might: turns with the switch).
- A check to add (`--only=tenmelds`): four blows build 4, the fifth spends 5 in a Surge round him for 5 x 20% of the average hit,
  Might 0; a dodge then releases nothing from it; with Momentum behind another move the Surge waits for 7.

### e. Art and Sound

Nothing to make. The surge round him and “upheaval:spend” are today's, told at the blow in place of the dodge. One thing for
Art to LOOK AT: the Might marks now fill and empty every few blows; if the spending wants to be read (the marks rushing out
into the surge), that is Art's.

---

## 9. Fumes in front: Burn and Poison feed each other

**His words** (the Story chat, 30 Nov 2026, his clock, as his correction of Fumes, Flame and Poison). Shown the draft, by 09:33:
“Again, I don't really want a behind mechanic on a front.  Behind is good tho”. Asked what it should do in place of its cloud:
“Burn and Poison feed each other”. The text offered with that answer: “Burning enemies take X% increased poison damage. Poisoned
enemies take X% increased fire damage.”

### a. Today

- **In front** (`melds.gd hit`, about line 310; `melds.tune.fumes`: `cloud` 1.5, `dur` 3, `again` 2): a hit on an enemy both
  burning and poisoned leaves a toxic cloud on it, 1.5 tiles, 3 s, poisoning as hard as its own poison, once in 2 s for each
  enemy. And all of Flame and Poison in front: its hit half fire, half poison (`meld_second`), Burn (22.5% of the hit over 3 s
  in a meld), Poison doses.
- **Behind:** Burning Ground and a Poison Cloud; the cloud explodes when anything burning comes in. Not changed by his words.
- Beside it: a burning enemy already takes 25% more from his fire HITS (`words.gd BURN_MORE_ALL`; the Mage with Hearth 100%;
  `monster.gd _take`, about line 1446), not from the Burn itself.

### b. The new rule

1. **The cloud goes from the front.** HIS WORDS, and his rule of the pattern.
2. **Burning enemies take 25% increased poison damage; Poisoned enemies take 25% increased fire damage.** HIS WORDS (the
   pick); **25%** SET HERE, the same share as Burning's own (BURN_MORE_ALL), so the two read alike.
3. **Which damage.** SET HERE (as the card read it): all of his fire and poison damage on that enemy, hits and over time (the
   Burn's and Poison's own ticks too, which BURN_MORE does not touch), from any move of his, while a move of his has Fumes in
   front. It is a state of the enemy, as BURN_MORE is: the text names enemies, not a move.
4. It stacks with what is already there (BURN_MORE, Blight's 20%, a curse), each a factor of its own.

### c. What it is worth

- **One enemy:** Fumes' own hit Burns and Poisons it, so from the second hit on, nearly everything Fumes does to it is 25% more
  (the fire half of the hit 1.25 x 1.25 with BURN_MORE_ALL). Today nothing on one enemy. Stronger.
- **A pack:** today each burning, poisoned enemy breathed its poison onto those within 1.5 tiles: a spread worth about its
  poison again on its neighbours. Now 25% more on each one he has Burned and Poisoned, with no spread. About the same.

### d. What Build does

- Switch `FUMES_FEED` (off). On:
  - `melds.gd hit`, the “fumes” front branch (about lines 310 to 314): nothing.
  - `monster.gd _take` (beside BURN_MORE, about line 1446): damage of his (`skill` 0 to 2, or the ticks of a Burn or Poison he
    set) of `el` “poison” (or `poison` true) on one with `burn_t > 0`, or of `el` “fire” on one with `poison_t > 0`, times 1.25
    (`melds.tune.fumes.feed` 0.25, a new number), while any move of his has Fumes in front. Build finds where the Burn's and
    Poison's ticks pass (`monsters.gd _dots`) and that they carry `dot` or `poison`.
- Holds today's numbers: `--only=words --cases=meld:fumes` (`check_melds.gd`, about line 296: the cloud turns with the switch);
  `--only=damagewords` (Fumes' two kinds).
- A check to add (`--only=tenmelds`): a skeleton Burned and Poisoned by Fumes takes a poison blow of 100 as 125 and a fire blow
  of 100 as 125 (times BURN_MORE_ALL besides); its Burn and Poison ticks 25% more; one only Burned takes fire as before; no cloud.

### e. Art and Sound

Goes from the front: the toxic cloud (its look stays for Fumes behind's cloud). Nothing to make. If he wants the “feeding” to be
seen on an enemy both Burning and Poisoned, that is a new look, Art's, with a picture to him first; the rule does not need it.

---

## 10. The Heavy melds built on the stun: they work on Stagger, and may lengthen it

**His words** (the Story chat, 30 Nov 2026, his clock). At 09:43: “I'm going to let you go on your own. ... If anything feels
weird or doesn't quite explain what's going on correctly, send it to me so I can look at it.” Shown that seven Heavy melds were
built when Heavy stunned and do little or nothing now, by 09:51: “Work on Stagger, can lengthen it (Recommended)”.

### a. Today

Heavy in front asks for a stun of 0.8 s; with stuns made rare it is a Stagger (`monster.gd stun_for` and `rare_stagger`, at
9437a833 about lines 1939 and 1967): held `min(asked, 0.5)` s, an elite half, a boss never, not again for 1.5 s from its start
plus its length (`stagger_cd = t + RARE_AGAIN`). `held_still()` (about line 1962) is true while stunned or Staggered. Under
ONE_STAGGER, Cracked Ground's Stagger is the same (`stagger_from`, about line 1979).

| Meld (Heavy and) | Its lines that wait on a stun, and what they do today |
|---|---|
| Bedrock (Lasting) | Its stun 1.5 times as long (`melds52.gd _front`, about line 333: 1.2 s asked): **capped to 0.5 s**, so nothing. A ring of rock throwing back up to 4 within 1.3 tiles, 0.8 tiles, round one it STUNS (`meldsredo3.gd struck`, about line 75, `m.stun_t`): **never happens**. |
| Daze (Fleeting) | Its stun half as long (0.4 s asked): a 0.4 s Stagger, works. Hits on one held still 30% harder (`melds52_rules.gd`, `held_still`): works. Stars that stagger up to 3 within 1.4 tiles round one STUNNED (`meldsredo3.gd struck`, about line 111): **never happen**. |
| Gravity (Pulling) | Those it pulls in, held still, 1.5 times as long (`meldscity_rules.gd step`, about lines 921 to 939): **already stretches a Stagger**, to 0.75 s. |
| Burden (Hexing) | The curse twice as long on one held still (the same place): works. A weight on one STUNNED and cursed, falling as the STUN ends and staggering those within 1.3 tiles (`meldsredo3.gd struck` about line 97, `step` about line 383): **never happens**. |
| Standstill (Stilling) | One Stilled and held still, 1.5 times as long (the same place): **already stretches a Stagger**. |
| Anchor (Binding) | One Bound and held still, twice as long (the same place): **already stretches a Stagger**, to 1 s. |
| Mangle (Bleeding) | As the STUN ends the wound tears, its bleeding 3 times as hard for 1.5 s (`mh_bleed.gd step`, about line 522, `o.stun_t`): **never happens**. |

Where the three stretch a Stagger today, the time before another is not moved with it: a Stagger stretched to 1 s is followed
by only 1 s before another, not 1.5.

### b. The new rule

1. **Each works on a Staggered enemy as on a Stunned one.** HIS WORDS. Every line of the table that waits on a stun waits on
   `held_still()`: Bedrock's ring, Daze's stars, Burden's weight (falling as the Stagger or the stun ends), Mangle's tear (as the
   Stagger or the stun ends).
2. **Their lengthening stretches the Stagger by its own share.** HIS WORDS (“can lengthen it”). Bedrock 1.5 times (0.75 s),
   Gravity 1.5 times on those it pulls in, Standstill 1.5 times on the Stilled, Anchor 2 times on the Bound (1 s). AS TODAY in
   their shares.
3. **A stretched Stagger is never longer than 1 second** (twice the Stagger). SET HERE. Anchor's 2 times reaches it; nothing
   passes it.
4. **Stretches never multiply.** SET HERE (as the code already takes the strongest): one Stagger is stretched by the strongest
   share that applies to it, from the length it was given. Bedrock's 0.75 s on a Bound enemy with Anchor's move beside it is
   1 s, not 1.5.
5. **An elite: half**, as every hold in the game: Bedrock 0.375 s, Anchor 0.5 s, its most 0.5 s. A boss: never Staggered, so
   none of this. FOLLOWS (ONE_STAGGER).
6. **The 1.5 s before another Stagger runs from the end of the stretched one.** SET HERE (the card's question “whether the
   not-again 1.5 s still follows”: yes, whole). So Anchor holds an ordinary enemy 1 s of every 2.5 s; Bedrock 0.75 of 2.25.
7. **Daze's shortening stays** (HIS WORDS, the card): its Stagger half as long, **0.25 s** (an elite 0.125 s), and the time
   before another half as long too, **0.75 s**. SET HERE, Fleeting's own rule (“shorter, and does as much in that time”): so Daze
   holds a quarter of the time as the plain Stagger does, in quick short jolts, and its 30% harder hits and its stars come four
   times as often. Without the second half, Daze would be plainly worse than plain Heavy.
8. Daze's stars and Burden's falling weight Stagger those beside: the one Stagger (Daze's, 0.25 s, for Daze's stars).
   Everything else of the seven (Mangle behind's hit on the Staggered, Burden's longer curse, the grounds behind): AS TODAY.

**Not touched:** Heavy II in front (its stun half as long again): under the one Stagger it stays 0.5 s, as the Sunder design
left it; Heavy II is not a meld and was not in his question.

### c. What it is worth

| Meld | Held, an ordinary enemy struck as often as can be | Today | Its lines that now happen |
|---|---|---|---|
| Plain Heavy | 0.5 s of every 2 s: 25% | 25% | |
| Bedrock | 0.75 of 2.25: 33% | 25% | the ring of rock on each Stagger |
| Daze | 0.25 of 1.0: 25% | 0.4 of 1.9: 21% | the stars, four times as often; 30% harder hits a quarter of the time |
| Gravity, Standstill | 0.75 of 2.25: 33% | 0.75 of 2.0: 37% (the bug: 1.25 s free after) | (already) |
| Anchor | 1.0 of 2.5: 40% | 1.0 of 2.0: 50% (the same bug) | (already) |
| Burden | 25% | 25% | the weight and its fall each Stagger |
| Mangle | 25% | 25% | the tear, 3 times the bleeding 1.5 s, each Stagger |

So Bedrock, Daze, Burden and Mangle gain the lines that never happened; Gravity, Standstill and Anchor lose a little hold to
the 1.5 s now kept whole. An elite: every hold half; a boss: none.

### d. What Build does

- Switch `HEAVY_STAGGER` (off; needs `ONE_STAGGER` on). On:
  - `monster.gd rare_stagger` (and `stun_for`): a stretch `k` (1 when none) and Daze's `short`: held `min(asked, 0.5) x k`,
    never over 1 s (`STAGGER_MOST` 1.0), an elite half; `stagger_cd` = that + 1.5 (Daze: + 0.75). `hero.gd hit_monster` (about
    line 1214) passes Bedrock's 1.5 and Daze's 0.5 from the move (`melds52.gd _front` keeps them as `stagger_k`, not in `stun`).
  - `meldscity_rules.gd step` (about lines 921 to 939): a stretched Stagger is `min(given x k, 1 s)` (an elite half), the
    strongest `k`, and `stagger_cd` moves by the time added.
  - `meldsredo3.gd struck` (about lines 75, 97 and 111) and `step` (about line 383): `m.stun_t > 0.0` becomes `m.held_still()`
    (Burden's fall: `not m.held_still()`). `mh_bleed.gd step` (about line 522): `o.stun_t > 0.0` becomes `o.held_still()`.
- Holds today's numbers: `--only=stuns` (`check_stuns.gd`); `--only=words --cases=m52` (Gravity, Standstill, Anchor, Daze,
  Burden, Bedrock's stun); `--only=words --cases=redo` (Bedrock's ring, Daze's stars, Burden's weight); `--only=words
  --cases=high` (Mangle); `--only=shapewords` (the one Stagger).
- A check to add (`--only=tenmelds`): a skeleton Staggered by Bedrock is held 0.75 s and not again for 1.5 s after, and the
  ring throws B and C; by Anchor on a Bound one, 1 s; an elite half of each; Bedrock on a Bound one with Anchor beside, 1 s; by
  Daze, 0.25 s, again after 0.75 s, its stars staggering those beside; Burden's weight falls as the Stagger ends; Mangle's tear
  as the Stagger ends; a boss none of it.

### e. Art and Sound

Nothing to make: every look named (the ring, the stars, the weight and its crash, the tear) exists and was drawn for a stun.
One thing for Art to LOOK AT: the Stagger's reel was drawn for half a second; held 0.75 s or 1 s, does it still read as reeling,
and Daze's 0.25 s as a jolt? If not, Art's, with a picture to him first.

---

## The choices left for him

One. Everything else he has settled, or it is set above and goes to him as news (the list after it).

### Charnel in front: what a kill gives, in place of Might

You said you don't want Might on Charnel's front, and asked for ideas. Each fits Reaping (the kill, the soul) and Power (weight,
the big hit), and none leaves anything on the floor.

1. **Bone Burst (Recommended).** Enemies it kills burst into bone, hitting enemies within 1.5 tiles for 50% of attack damage
   and knocking them back. When you play: every kill shoves the pack back and hurts it; nothing on a boss alone.
2. **Heavy Harvest.** Kills take 2 seconds off every cooldown instead of 1. When you play: your big moves come back twice as
   fast through a pack; nothing you see but the cooldowns.
3. **Widening Sweep.** Each soul gathered gives 10% increased AOE for 4 seconds, up to 5 times. When you play: your swings grow
   through a pack, up to half again as wide; nothing on one enemy.

Why the pick: it is the shape of Charnel's four sisters (a kill does something to those near it, in its own kind), it is seen to
happen, and it is the furthest from a damage buff, which you passed over when you asked for ideas.

### Settled without him: to be told as news, not asked

- ERUPTION: every 5th attack erupts (150%, 2 tiles), counted by uses of the move, hit or miss; one that strikes nothing erupts on
  the next that does. Its Burning Ground's Burn deals 100% more (twice as hot). The pool and the word “HEAT” go.
- THUNDER: every 4th attack a Thunderclap round you (80%, 2.4 tiles), whether it strikes or not. Behind, every Shock bolt of
  yours Staggers, while a move of yours has Thunder behind (the one Stagger: at most a quarter of the time).
- DEMOLITION: a rune on every attack, 1.2 s, **50%** wider and harder (half of what it had); about twice today on one enemy.
- BERSERK: the two stacks past the most are kept 5 seconds from the last kill; hits keep the first five, kills keep the extra
  two. A hit never takes stacks away.
- UPHEAVAL: the Surge is **20% of attack damage a stack** (100% at 5, 140% at 7), round you; your maximum is the most your hits
  can build (5, 7 with Momentum); no surge on the dodge from it.
- FUMES: **25%** each way, on all your fire and poison damage, hits and over time.
- THE HEAVY MELDS: a stretched Stagger is never over 1 second (an elite half); the 1.5 s before another runs from its end;
  stretches do not multiply; Daze's Stagger is 0.25 s and can come again after 0.75 s.
- FOUND IN THE CODE: Gravity, Standstill and Anchor already stretched Staggers; Upheaval's surge today is about 80% at five
  stacks, not 105%.

---

## What the Story chat must know

**Numbers its held wordings leave as X, now set:**

| Meld | Held wording | X |
|---|---|---|
| Eruption behind | “Burn from this Burning Ground deals X% increased damage.” | **100** |
| Demolition behind | “Volatile Rune has X% increased AOE and damage.” | **50** |
| Fumes in front | “Burning enemies take X% increased poison damage. Poisoned enemies take X% increased fire damage.” | **25** |

**Held wordings these rules make untrue, and what is true:**

- ERUPTION IN FRONT still says “Hits build Heat. At 5 Heat, the next hit erupts for 150% of attack damage to nearby enemies.”
  His later word (22:21) takes Heat out: true is “Every 5th attack erupts for 150% of attack damage to nearby enemies.”
  (“Nearby”: within 2 tiles of what it strikes.)
- UPHEAVAL BEHIND, “At 5 stacks of Might, consume all Might to release a Surge around you for 105% of attack damage.”: his
  later word is “At maximum”, and 105% was never the game's sum. True: “At maximum Might, consume all Might to release a Surge
  around you for 20% of attack damage per stack consumed.” (100% at 5; to 30% a stack with Intelligence.)
- CHARNEL IN FRONT waits on his pick (the three lines above are offered in his words to be).

**True as held:** Thunder in front (“Every 4th attack releases a Thunderclap around you for 80% of attack damage”) and behind
(“Shock bolts apply Stagger”); Berserk in front (“Below 50% life, hits knock nearby enemies back”: within 1.6 tiles) and behind
(“Stacks from kills can exceed the maximum by 2”); Blight; Bloodlust (“knocks enemies back”: within 2 tiles, 0.8 back); the
Heavy texts: Bedrock “Stagger lasts 50% longer.”, Anchor “Stagger lasts 100% longer on Bound enemies.”, Gravity's and
Standstill's 50% longer on those they pull in and on the Stilled.

**What else it must know:**

- “EVERY 5TH ATTACK” and “EVERY 4TH ATTACK” count uses of that move, hit or miss, as Surging's “every 3rd use”.
- A STRETCHED STAGGER is never longer than 1 second; a text may say “up to 1 second” if it wants a number. Daze: “Stagger lasts
  50% shorter, and can be applied again sooner.” (0.25 s, again after 0.75 s.)
- BERSERK'S EXTRA STACKS last 5 seconds from the last kill; the text need not say it.
- FUMES' 25% is on all his fire and poison damage, over time too: “take X% increased poison damage” is exact.
- THE GAME'S OWN LINES in `words.gd` (Eruption's pool, Thunder's “one bolt 50% harder”, Fumes' “toxic cloud”, Demolition's “one
  huge rune”, Berserk's) say the old things today: Build replaces them with the Story chat's when each switch goes on.

---

## The lines proposed for his rulebook

Not written into `docs/gameplay/RULEBOOK.md`: it is his. Proposed, for his yes, once the switches are on:

In “Wordsmithing and power”, a new entry:

> **A word in front never leaves anything on the floor:** grounds, clouds and runes are what a word behind leaves. (Your rule,
> set in the Story chat on Fumes, 30 Nov 2026.) **“Every Nth attack”** counts the uses of that move, whether they hit or not.

Beside the one Stagger (proposed by the seven small rules):

> **A Heavy meld may stretch a Stagger** by its own share, never past 1 second (an elite half), and the 1.5 s before another
> follows its end. Daze's is half as long and can come again in half the time.

In “The numbers”, the row of Volatile's melds, in place of “its rune twice as wide and hard and 2.4 s slow”:

> its rune on every attack, half as wide and hard again, 1.2 s

and new rows:

> | Eruption | every 5th attack erupts for 150% within 2 tiles; behind, its Burning Ground's Burn twice as hot |
> | Thunder | every 4th attack a Thunderclap round him, 80% within 2.4 tiles; behind, his Shock bolts Stagger |
> | Berserk | below half life his hits throw back those within 1.6 tiles; behind, kills take Might and Frenzy to 7, the extra two kept 5 s from the last kill |
> | Upheaval | behind, at his maximum Might all of it is spent in a Surge round him, 20% of attack damage a stack |
> | Fumes | the Burning take 25% more poison damage, the Poisoned 25% more fire damage |
> | A stretched Stagger | 1 s at most (an elite 0.5 s); Daze's 0.25 s, again after 0.75 s |

---

## How this was checked

- THE CARD: read whole (`change-ten-melds-to-his-new-descriptions`, its notes, the ten folded cards). Every quote of his above is
  copied from it, with its day and time as it gives them.
- THE CODE, read at `origin/main` 60e3180c (1 Dec 2026), and `monster.gd` and `words.gd` at 9437a833 (the seven small rules'
  build branch) for the Stagger; nothing was run (another agent holds the machine's Godot). Each of the card's starting lines was
  checked; line numbers above are where the thing is now. Read: `melds.gd` (whole of `hit`, `thunder_bolt`, `blight_k`,
  `struck8`), `words.gd resolve` (Power, Flame, Lightning, Poison, Volatile, Heavy in front; the elements, Power and Volatile
  behind; the melds' lines; MELD_RANK2, the switches), `wakes.gd` (`add_rune`, `add_patch`, `add_ground`, `_bite`,
  `_ground_burn`, `_ground_shock`), `hero.gd` (`hit_monster`, `_landed_on`, `might_stacks`, `_wake`, `_strike`, `_blast`),
  `melds52.gd` (`_front`, the ranks), `melds52_rules.gd` (`more`, `killed`, `might_k`, `might_most`, `orb_taken`),
  `meldsredo_rules.gd` (`struck`, `killed`), `meldsredo3.gd` (`struck`, `orb_taken`, `step`), `meldsreap_rules.gd`
  (`front_kill`, its sisters), `meldscity_rules.gd` (the setters of Gravity, Anchor and the rest; `step`, the stretch),
  `meldshigh_rules.gd` (`near`, `hit`, `throw`, `stun`, `frenzy_full`), `mh_surge.gd` (`dodge`, `due`), `last_words.gd`
  (`dodge_surge`, `cast`), `mh_bleed.gd` (Mangle), `monster.gd` (`_take`, `shock_by`, and at 9437a833 `stun_for`,
  `rare_stagger`, `held_still`, `stagger_from`), `monsters.gd _shock_beat`, `fx_melds3.gd` (the heat and the clap's looks, the
  patch looks), and the heads of the checks named.
- THE TABLES: `assets/words/words.json` (`melds.of`, `melds.tune`, `melds.eightTune`, `heavy`, `frenzy`, `last.surge`) and
  `assets/words/melds52.json` (`of`, `tune`, `words`, `redo`): Eruption, Thunder, Blight and Fumes are of the first ten
  (`melds.ten`, made with Power or two damage words), Demolition of Volatile's five; the others of the 52.
- THE SUMS are by hand, at rank I, no attribute, a move used about once a second, and say so where they stand. Not run, and
  wanted before a yes on balance: the damage check (`--only=dmg`) for Eruption behind at 100%, Demolition at 50%, Fumes at 25%
  and Upheaval at 20% a stack.
