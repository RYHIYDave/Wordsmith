# Seven small rule changes, to his new descriptions

Guarding behind, Stilling, Bleeding behind, Plundering behind, Mirroring behind, the four door words, and the meld Sunder.
The Design lane's answer to the card `change-the-shape-words-rules` (seven cards of the Story chat folded into one), 30 Nov
2026. ONE doc, SEVEN parts, each standing by itself, and the choices left for him. No code is changed by it; nothing below is
in the game until he has said yes and Build has built it. The game is the Godot game (`godot/`).

It fits two sister designs of the same day and repeats neither:

- THE DAMAGE WORDS, branch `design/rework-the-damage-words-rules`, `docs/gameplay/damage_words_rework.md`: its rule that what
  an attack leaves on the floor applies the word's named state, with that state's own numbers, every half second, refreshing,
  never adding up, and never lengthening a stronger one. Part 3 (Thorns) is that rule applied to Bleed. Part 2 changes one
  thing in its account of Chill, and says so.
- ATTACK SPEED AND FRENZY, branch `design/add-attack-speed-and-change-frenzy`, `docs/gameplay/attack_speed_and_frenzy.md`:
  his names, attack speed (an attack played faster) and action speed (attack speed and cooldowns together). Part 2 says
  Stilling in those words, for an enemy.

Each line of a new rule is marked HIS WORDS (quoted in the part), FOLLOWS (from his words, with the reason), AS TODAY, or
FOR HIM (one of the two choices at the end; the pick given is this design's).

## The short of it

| | What changes | Stronger or weaker than today |
|---|---|---|
| 1. Guarding behind | The Ward Circle protects his allies inside it as it protects him. | The same: **nothing in the game can hurt an ally today**, so nothing changes when he plays until one can be. |
| 2. Stilling | Still and the Time Bubble slow what an enemy DOES (its wind-ups, its blows, its waits), not how fast it walks. Chill slows the walk, and no longer the wind-up. | Weaker: it no longer slows feet. |
| 3. Bleeding behind | Thorns apply Bleed, Bleeding's own, and no longer cut. | Weaker: about half the harm to an enemy standing in them. Still the best ground against one that moves. |
| 4. Plundering behind | All the gold of what the attack kills flies to him, and a quarter of a drop more. | A little less gold than today (the extra was 40%), none of it left on the floor. |
| 5. Mirroring behind | One Mirror, 6 seconds, repeating every attack he makes, for **25%** of attack damage (set here). | Weaker behind a tap attack (today that is 60% of every tap), stronger behind a big move. |
| 6. The door words | Each rolls 100% to 200% more as the door opens: 2 to 3 times as much of its encounter, where today it is always twice. | Stronger: never less than today, up to half as much again. |
| 7. Sunder | Works on Staggered enemies; one Stagger in the game, half a second; Sunder behind's own crack in the ground goes. | Much stronger in front (today its own lines almost never happen); nothing on a boss. |

Two choices are left for him (at the end): whether enemies' shots still crawl inside a Time Bubble, and what Guarding's
text should say while no ally can be hurt.

---

## 1. Guarding behind: the Ward Circle protects allies too

**His words** (the Story chat, 29 Nov 2026, 19:47 his clock, as his correction of Guarding's description behind a move):
“You and Allies within Ward Circle take 30% less damage.” Asked by pop-up whether it should protect allies too: “Yes, allies
too (Recommended)”. The wording the card records as set by him: “Leaves a Ward Circle for 4 seconds. Ward Circle: You and
Allies within Ward Circle take 30% less damage.”

### a. Today

- `words.gd resolve`, “behind: the wake”, about line 927: `ward` = 30% and 0.2% more for each counted point of Strength, 50%
  at most (`words.json guard`: `ward` 0.3, `wardTime` 4).
- `hero.gd _wake`, about line 1217: the circle is laid where the attack lands, no smaller than a tile and a half round, for
  4 s (longer with Lasting). `wakes.gd add_ward`, line 154: laid again where one lies, that one begins its time again and
  wards as well as the better of the two.
- `hero.gd hurt_by`, about line 2149: a blow on HIM while he stands inside a ward is made less by the strongest ward he
  stands in. Nothing else reads a ward.
- **Which allies there are, and whether anything can hurt them** (read through `companions.gd`, `heroes/tinkerer.gd`,
  `heroes/warlock.gd`, `last_words.gd`, `meldsreap_rules.gd`, `monster.gd`, `monsters.gd`):

| Ally | Whose | Has life? | Can a monster hurt it? |
|---|---|---|---|
| Companions (hawk, snake, wolf, bat, fox, tortoise; the Pack Collar's) | Ranger | No | No. `companions.gd`, its own words: “Nothing fights them.” |
| The Golem (one, or more with her tree) | Tinkerer | No | No. With Lightning Rod it is a decoy: monsters swing at it, “the blow doing nothing” (`monster.gd _drawn_to_decoy`). With Bodyguard it “takes” half of a blow meant for her: that half is simply gone (`tinkerer.gd bodyguard`). |
| Contraptions (her little mortars) | Tinkerer | No, a set time | No |
| The demon | Warlock | It is HIM, changed (`warlock.gd`): not an ally | The ward already protects him as the demon |
| His shadow (Phantom Step) | Warlock | No | No: a decoy, as the Golem's |
| Spirits (Reaping behind), and the creatures Reaping's melds raise | any hero | No, 6 s | No |
| The reflection (Mirrored in front), the Mirror, an Orb | any hero / Mage | not creatures | No |
| Familiars | nobody | The Godot game has no move that calls one (the game's line for Twin names them, for a kind of move no hero has) | |

  So: **no ally in the game can be harmed.** Monsters go for him, or for a decoy that nothing harms. The same is already
  true of three melds whose lines reach for allies and find none: Aegis (its shield “its allies too”), Bloodtide (its heal)
  and Gale (its haste) each ask the hero for `allies_shield`, `allies_heal`, `allies_haste`, and no hero has them
  (`melds46_rules.gd` lines 244 and 730, `melds52_rules.gd` line 811).

### b. The new rule

1. A Ward Circle lessens the harm done to him AND to every ally of his standing inside it, by the same share. HIS WORDS.
2. An ally is anything that fights on his side: the eight rows above, and another player's hero when there is co-op (his
   rulebook: “Co-op comes after release”). FOLLOWS.
3. The share (30%, more with Strength, 50% at most), the 4 seconds, the size, and laying again: AS TODAY.
4. Only harm is lessened. The Golem's Bodyguard is not changed: the half of a blow it takes for her is gone whether it
   stands in a ward or not. A decoy struck still takes nothing. AS TODAY.
5. Because nothing can harm an ally today, rule 1 changes nothing that happens in a fight today. It is a rule the game keeps
   in one place, ready: the day an ally has life (a pet, co-op), the ward protects it with nothing more to design. FOLLOWS.

**Rank II** (Guarding II behind: “inside it you take even less damage”, 45%): follows by itself; allies get the 45%.

**The 25 melds made with Guarding.** Twenty-two of them lay a ward circle behind (Bulwark, Hemlock, Cinderward, Static,
Windward, Fortress, Redoubt, Carapace, Minefield, Riposte, Shieldwall, Sanctuary, Parry, Aegis, Haven, Phalanx, Talisman,
Respite, Stockade, Thornshield, Last Rites, Bastion's where he lands): each is a Ward Circle, so its “take less damage”
follows by itself. The others leave none: Rime Ward (a block chills), Spearwall (a wall of light), Gravewarden (a spirit on
guard). FLAGGED, not redesigned: six have a line of their own that says “you” and leans on who the ward is for:

| Meld | Its own line | Under this rule |
|---|---|---|
| Parry | “inside it you take no damage” | its own, his alone, until he says allies too |
| Redoubt | “deep inside you take even less damage” | the inner circle is a ward: allies get it (follows) |
| Carapace | “inside it you slowly heal” | his alone |
| Windward | “inside it you move faster” | his alone |
| Riposte | an enemy that strikes YOU inside is answered | his alone |
| Thornshield | thorns lash any enemy that strikes YOU inside | his alone |

**On a monster** (“Carries a shield that soaks damage.”): AS TODAY. A monster has no ward.

### c. What it is worth

By hand: nothing more and nothing less than today, for every hero, until an ally can be hurt. Beside its neighbours it is
unchanged: the ward takes 30% off blows on him inside it; Hexing behind takes 25% off the blows of enemies inside its
circle; a Time Bubble (part 2) makes enemies inside it attack 60% less often.

### d. What Build does

- `wakes.gd`: one new function, `ward_at(at)`, the strongest ward's share at a spot (the loop that is in `hero.gd hurt_by`
  today), and `hurt_by` asks it. Anything that one day harms an ally asks the same function. That is the whole of it.
- Switch `WARD_ALLIES` (off): on, the line of Guarding behind says “you and allies”; the numbers are the same either way.
- Holds today's numbers: `--only=words610` (the ward's size, time and share, and a blow of 40 on him inside it,
  `check_words610.gd` about lines 381 to 396); `--only=melds52` (the Guarding melds' wards).
- A check to add: `ward_at` gives the same share as his own blow takes, inside, at the edge and outside; and that Aegis's,
  Bloodtide's and Gale's ally hooks still find nobody (so that the day one does, a check says so).

### e. Art and Sound

Nothing.

---

## 2. Stilling: it slows actions only

**His words** (the Story chat, 29 Nov 2026, his clock). On the draft of Stilling behind (“Enemies and projectiles within Time
Bubble are 60% slower.”), by 20:16: “How about reduced action speed in the time bubble?” Told the bubble slows movement,
attacks and projectiles alike, and asked which he wants: “Well I don’t want it to be obviously better than chill”. Told how
the two compare and asked how Stilling should be set apart, 20:19: “Still slows actions, Chill slows movement (Recommended)”.

The texts the Story chat holds: in front, “On hit, apply Still. Still: 40% reduced action speed for 2 seconds.”; behind,
“Leaves a Time Bubble for 4 seconds. Time Bubble: Enemies within Time Bubble have 60% reduced action speed.”

### a. Today

- **Still on a hit** (`words.gd resolve`, about line 818; `hero.gd hit_monster`, about line 974): 40% and 0.1% more a counted
  point of Intelligence, 60% at most, for 2 s; the deeper of the old and the new, its 2 s beginning again.
- **The bubble** (`words.gd`, about line 944; `hero.gd _wake`, about line 1229; `wakes.gd add_zone`): 60%, 75% at most, 4 s,
  no smaller than a tile and a half round.
- **What it slows** (`monster.gd time_of`, line 1508, and `step`, line 529: `dt *= time_of()`): the monster's WHOLE clock.
  Its walk, its charge's run, its wind-ups, its recoveries, the wait before its next attack, each big move's own wait, its
  pictures; a boss by half the share, and a boss's own script takes the same slowed clock. What is done TO it (burning,
  chill, stun, the Still itself) runs out on the real clock.
- **Shots**: a monster's arrow or bolt in flight crawls while it is inside a bubble, by the bubble's whole share
  (`monsters.gd _fly`, about line 904). A Still from a hit does not slow a shot already in the air.
- **Chill, for comparison** (`monster.gd slow`, line 1567; `chill_by`, line 1787): 30% (0.3% a point, 70% at most) for 2.5 s.
  It slows the walk and the charge's run by the chill, and the WIND-UP by two fifths of it (`step`, line 646: at a 30%
  chill a wind-up runs 12% slower). It does not touch the waits. A second Frost hit on a Chilled enemy freezes it 1.1 s (an
  elite 0.6 s, a boss never), and then not again for 4 s.
- **On a monster that carries Stilling** (`hero.gd hurt_by`, about line 2324): its blows slow HIS cooldowns by 40% for 4 s.
  It never slowed his walk or his attacks.

### b. The new rule

1. **Still is reduced action speed, on an enemy, and nothing else.** HIS WORDS. In his own terms, as the attack speed design
   has them for the hero: an enemy's ATTACK SPEED is how fast its attacks are played (the wind-up that warns him, the blow,
   the recovery after it); its COOLDOWNS are the wait before its next attack and each big move's own wait; its ACTION SPEED
   is both together. Still slows both by the same share. FOLLOWS.
2. **What 40% means**: everything the enemy does runs at 60% of its pace. Where it attacked ten times it attacks six, and
   each warning lasts two thirds longer. AS TODAY (this is today's arithmetic, on fewer things). It is counted as Chill is
   counted on an enemy (“slowed 30%”: 30% of its pace gone). It is NOT counted as the hero's own action speed is (Swift's
   20% is 20% of the TIME gone): the attack speed design already owns that wart and leaves it; this adds nothing to it.
3. **Still never slows movement.** HIS WORDS. Movement is whatever covers ground: its walk toward him, a ranged one keeping
   its distance, the RUN of a charge or a leap once the wind-up is over, being pulled or thrown. The rule in one line:
   **what an enemy does on the clock is Still's; what it does with its feet is Chill's.** FOLLOWS.
4. **A Time Bubble is the same Still**, by its own share, for as long as the enemy stands in it; it ends the moment the
   enemy leaves (AS TODAY). A boss by half, on a hit and in a bubble: AS TODAY.
5. **The numbers**: 40% for 2 s on a hit, 60% in the bubble for 4 s; what they grow by and their most: AS TODAY, and as the
   Story chat's texts have them.
6. **Shots in flight inside a bubble.** FOR HIM (choice 1). This design's pick: they fly at full speed. A shot in the air is
   not an enemy and its flight is movement; his text names enemies only.
7. **Chill slows movement only.** FOLLOWS from his pick (“Chill slows movement”): a wind-up is an action, so Chill's two
   fifths on wind-ups goes. Everything else of Chill and Freeze is the damage words design's and is AS TODAY. This is the one
   line this card adds to that design: its account of Chill (“its wind-ups by two fifths of it”) ends there.
8. **No speed word shortens a monster's wind-up**: the attack speed design's line holds. Still only ever lengthens one.

**Rank II** (Stilling II: “slowed in time half as much again”, its bubble “half as wide again and lasts half as long
again”): follows by itself, as reduced action speed.

**The 25 melds made with Stilling** all put the one Still on an enemy or lay the one bubble, so all follow by themselves:
their own effects read whether an enemy is Stilled, exactly as today. FLAGGED, not redesigned: the twists that were built on
an enemy being kept IN a place by walking slowly through it, which it now leaves at its own pace:

| Meld (behind unless said) | The line that leans on slow feet |
|---|---|
| Slow Burn | “enemies crawl through the fire” |
| Clot | “whatever crawls through is cut over and over” |
| Standstill | “enemies crawl through it and are staggered again and again” |
| Frostlock | “those that stay in it a while freeze” |
| Stagnation | “enemies crawl in it and are poisoned” |
| Horizon | a vortex that Stills what it draws in (the pull still holds them; the Still no longer does) |
| Stasis, Torpor, Timeslip, Limbo, Sundial, Respite | say “crawl”, or “their shots crawl”: a text to mend, the effect follows |
| Final Hour, Eternity (in front too), Sundial in front, Stutter | “stops still”, “stands still a moment”, a stun as it ends: these are full stops of their own, not Still: AS TODAY |

Two more places lay the same Still (Final Hour's deepening slow, Lull's bubble that goes where he goes): they follow.

**On a monster that carries Stilling** (“Its blows slow your cooldowns.”): AS TODAY, cooldowns only, 40% for 4 s; the attack
speed design says the same (“Stilling on him (his cooldowns only)”). FLAGGED: it is now narrower than the word's name in his
moves (reduced action speed would slow his attacks too). Left alone: making it harsher on him was not asked.

**A chill on HIM** (a monster's Frost: his walk by the chill, his tap attack by half of it): AS TODAY, the damage words
design's (its heading: “The monsters' side: all five STAY”). FLAGGED for the same reason, the other way round.

### c. What it is worth

Weaker than today, plainly: Still loses the slowed feet (and, by this design's pick, the bubble loses the crawling shots).

Beside Chill, by hand, each at rank I with no attribute. “Harm kept off him” is the share of an enemy's attacks that do not
come while he keeps the state on it.

| | Still (40%, 2 s) | Chill (30%, 2.5 s), with its Freeze |
|---|---|---|
| An ordinary enemy he stands toe to toe with | 40% of its attacks do not come; each warning lasts 1.67 times as long | frozen 1.1 s of every 4 s: 27% do not come |
| An elite, toe to toe | 40% | frozen 0.6 s of every 4 s: 15% |
| A boss | 20% (half) | none: never frozen; it walks 30% slower |
| An enemy he keeps away from (a Ranger, a Mage) | nothing: it arrives as fast as ever | it walks 30% slower, and stops dead when frozen: he is not reached |
| An archer | 40% fewer shots | 27% fewer |
| What else the word does for the attack | nothing | it is a damage word: 25% increased damage, and an attack on one enemy hits those beside it |
| Its ground | Time Bubble: 60% of attacks do not come, only while they stand in it | Frozen Ground: walks 30% slower, 2.5 s after leaving too; a Frost hit on it freezes |

Neither is plainly the better. Still is the word for a hero who stands in the fight and for a boss; Chill is the word for a
hero who keeps his distance, and it adds damage besides. Beside the other two that keep harm off him: a Ward Circle takes
30% off every blow on him inside it, whoever struck; Hexing's circle takes 25% off the blows of enemies inside it. The Time
Bubble's 60% is the biggest of the three numbers and the narrowest: only enemies standing in it, and nothing off a blow that
does land.

### d. What Build does

- Switch `STILL_ACTIONS` (off). On: `monster.gd`, the slowed clock stays for everything but the feet. Every step a monster
  takes already multiplies by `slow()` (`monster.gd` about lines 1082, 1149, 1236; `chained.gd` 184; `amalgam.gd` 580 and
  812; `fleshmancer.gd` 194; `headsman.gd` 81), so the one place to undo the Still for movement is there: the feet's pace
  divided by `time_of()`. A walking monster's pictures then run on the real clock (or its feet slide).
- Switch `CHILL_FEET_ONLY` (off), a switch of its own so that the damage words' build and this one can meet: on, the two
  wind-up lines (`monster.gd` 646 and 2473, `0.6 + 0.4 * slow()`) are 1.
- Switch `BUBBLE_SHOTS_FLY` (off), only if he picks it (choice 1): `monsters.gd _fly`, the bubble no longer slows a shot.
- The lines the game shows (`words.gd`, about lines 822 and 948; `words.json` `frontText`, `behindText`): the Story chat's.
- Holds today's numbers: `--only=citywords` (`check_citywords.gd`, about lines 233 to 271: a Stilled monster's clock, the
  bubble's; line 121, Stilling on a monster); `--only=melds52` and the city melds' checks for the 25 melds.
- A check to add (`--only=stillactions`; the switches on against off): a Stilled skeleton walks a measured stretch in the
  same time as one not Stilled, and its wind-up and the wait before its next blow each take 1 / 0.6 as long; in a bubble
  the same at 1 / 0.4; a boss at half; a Chilled one walks 30% slower and winds up in its own time; a bolt crosses a bubble
  in the time the answer to choice 1 says.

### e. Art and Sound

Nothing new to make. One thing for Art to LOOK AT once Build has it behind the switch: a Stilled enemy now walks at full
pace wearing the Still's look, and attacks in slow motion. Does the look still say “slowed in time”? If not, that is Art's
card, with a picture to him first.

---

## 3. Bleeding behind: Thorns just apply Bleed

**His words** (the Story chat, 29 Nov 2026, his clock). On the draft of Bleeding behind, by 20:28: “So enemies in thorns take
the thorn damage and a bleed damage on top of that?” Told yes, and asked what Thorns should do, 20:29: “Just apply Bleed
(Recommended)”. The text the Story chat holds: “Leaves Thorns for 5 seconds. Thorns: Enemies within Thorns are Bleeding.”

### a. Today

- **Bleed from a hit** (Bleeding in front: `words.gd resolve`, about line 835; `last_words.gd struck` and `bleed_monster`,
  lines 167 and 127; the bites, `monsters.gd _dots`, about line 368): 15% of the hit a second (0.1% more a counted point of
  Strength, 30% at most) for 4 s, twice as much on a bite when the enemy has moved since the last; it bites twice a second,
  as physical damage. One Bleed at a time: the harder of the old and the new, and its 4 s begin again.
- **Thorns** (`words.gd`, about line 959; `last_words.gd add_thorns`, line 226, and `_step_zones`, line 446; `words.json
  last.bleed`: `thorns` 0.25, `thornsMost` 0.45, `thornLife` 5, `thornR` 1.4, `thornEvery` 0.5): laid where the attack
  ends, no smaller than 1.4 tiles round, 5 s, one patch a move each half second. At once and then every half second, every
  enemy in them (a bat flies over) is CUT for half of 25% of the attack's average hit, and is set a Bleed of that same
  half (12.5% a second) for 4 s.
- So an enemy standing in Thorns loses 37.5% of attack damage a second (25% cut, 12.5% Bleed), 50% if it moves; after it
  leaves, the Bleed runs 4 s.
- A weaker Bleed laid on a stronger one begins the stronger one's 4 s again: thorns keep a big hit's Bleed alive for as
  long as the enemy stands in them.

### b. The new rule

It is the damage words design's rule for a ground, read for Bleed:

1. **Enemies within Thorns are Bleeding.** HIS WORDS. The Thorns do no harm of their own any more: the cut goes. HIS WORDS.
2. **Bleed's own numbers**, the ones Bleeding gives in front of that same attack: 15% of attack damage as physical damage a
   second (30% at most with Strength), for 4 seconds, doubled while moving. FOLLOWS (the named state, with its numbers).
3. **How often**: on the Thorns' own clock, AS TODAY: at once, then every half second, to every enemy within them.
4. **It refreshes, it never adds up.** One Bleed at a time (AS TODAY). While an enemy stands in Thorns its Bleed does not run
   out; when it leaves, the Bleed runs its 4 seconds. FOLLOWS.
5. **Thorns never lengthen a stronger Bleed.** If the enemy already bleeds harder (from a hit), the Thorns leave that Bleed
   alone until it has run out. FOLLOWS (the sister design's rule; it mends the last line of “Today”).
6. **“Attack damage” for Thorns** is the attack's average hit, no critical: AS TODAY, as for every ground.
7. The 5 seconds, the size, a bat flying over, one patch a move each half second: AS TODAY.

**Rank II** (Bleeding II behind: “Its thorns are half as wide and sharp again”): follows: “sharp” is now the Bleed they
apply, Bleeding II's (22.5% a second).

**The 25 melds made with Bleeding.** Rule for all of them: **every patch of thorns in the game applies Bleed and no longer
cuts.** A meld's thorns that are a share of the plain ones keep that share of the Bleed (Thornspray's flung patches and
Lacerate's path 60%, Bloodrage's 50%, Fangs' second ring and Gore's grown thorns as sized today). A meld's thorns with a
figure of their own (Harrow's row, 30% today; the thorns that take root under Thornspray's copies, 20%: half of each a cut
and half a Bleed) keep the Bleed half. What each
meld adds at every touch of its thorns is its own and stays, the touch being the half-second beat: FOLLOWS BY THEMSELVES.

FLAGGED, not redesigned: the twists whose line or whose worth leans on the cut that is going:

| Meld (behind) | What leans on the cut |
|---|---|
| Mangle | “what is staggered there is cut”: its own extra hit on the staggered stays; the plain cut under it goes |
| Butcher | “thorns that cull any weak enemy they cut”: they cull what they touch, as today, but no longer wear an enemy down to the cull themselves except by Bleed |
| Galvanic, Rimeblood, Gangrene, Briar, Hemorrhage | “whatever they cut is struck / slowed / poisoned / held”: the added effect stays, on the touch |
| Papercut | “cutting everything they pass twice as often”: now Bleed set twice as often, which changes nothing (it refreshes): its twist goes nearly empty |
| Clot | a bubble full of thorns “cut over and over”: leans on part 2 as well |
| Thornshield, Fishhook, Bloodhex, Bloodboil, Bramble, Bloodwave, Bloodburst, Bloodrage, Fangs, Gore | say “cut” in a text; the thorns Bleed |

**On a monster** (“Its blows make you bleed.”): AS TODAY. A monster lays no Thorns.

### c. What it is worth

Weaker than today. By hand, share of attack damage a second, rank I, no attribute:

| | Thorns today | Thorns tomorrow | Burning Ground (sister design) | Poison Cloud |
|---|---|---|---|---|
| An enemy standing in it | 37.5% | 15% | 10% | 25% |
| An enemy moving in it | 50% | 30% | 10% | 25% |
| After it leaves | 12.5% (25% moving) for 4 s | 15% (30% moving) for 4 s | 10% for 3 s | 25% for 2 s |
| It lies | 5 s | 5 s | 4 s | 5 s |

So Thorns go from the hardest-hitting ground to the middle of the three, and stay the best against what moves and the one
whose state lasts longest after an enemy leaves. That is the trade he named for Burning Ground (“its a trade off to leave a
big aoe ground effect that applies a damage status”).

### d. What Build does

- Switch `THORNS_BLEED` (off). On: `words.gd`, Bleeding behind gives Bleed's share (`dps`, `dpsMost`), not `thorns`;
  `last_words.gd _step_zones`, the thorns' beat sets the Bleed and does no `damage`, and skips an enemy that bleeds harder
  already; `melds52.gd _rank` `bleeding2` as it is; `meldshigh_rules.gd` and `mh_bleed.gd`, `mh_pierce.gd` (Harrow) keep
  their shares as the rule above says. The cut's sound (`bleed_cut`) no longer plays; `bleed_open` plays as a Bleed opens.
- Holds today's numbers: `--only=lastwords` (`check_lastwords.gd`, line 323: thorns where it ends, 5 s); `--only=high` (the
  Bleeding melds).
- A check to add: one enemy stood in Thorns for 3 s loses 15% of the average hit a second, twice that walked through them,
  and nothing at the moment a beat lands beyond its Bleed's bite; out of them its Bleed ends 4 s later; one bleeding harder
  from a hit keeps that Bleed's strength and its own end.

### e. Art and Sound

Nothing new to make. Told plainly: the thorns' cutting sound falls silent, because nothing is cut; an enemy in Thorns shows
the Bleed's own look and makes its own sound.

---

## 4. Plundering behind: all the gold flies to him, and 25% more

**His words** (the Story chat, 29 Nov 2026, his clock). Shown what it does today, by 20:43: “I don't really understand the
difference.  It seems like the same thing front and back”. Asked what Plundering behind should be, 20:47: “Gimme the pull but
add like 25% more gold”. The texts the Story chat holds: in front, “On kill, enemies drop 50% more gold.”; behind, “On kill,
enemies drop 25% more gold. Gold flies to you.”

### a. Today

- **What an enemy drops** (`loot.gd`, about lines 857 to 883), L the floor's level: an ordinary one 3 to 8 times L, ONE TIME
  IN FOUR; an elite 8 to 16 times L; a pack's leader 15 to 25; a boss 25 to 45. Gold lies where it fell and flies to him
  only when he is within 3.2 tiles (`PULL`). As it reaches him it is made more by Gold Find and by Plundering burned into
  the Rim's door (+50% a rune), added together (`loot.gd`, line 1507).
- **Plundering's own sum** (`last_words.gd _plunder_gold`, line 343, and `killed`, line 368; `words.json last.plunder`): a
  FULL drop is reckoned for every kill, 5.5 times L for an ordinary enemy (2.5 times that for an elite, 4 for a leader, 8
  for a boss), whether or not that enemy dropped any gold.
  - In front: 50% of a full drop (0.5% more a counted point of Dexterity, 100% at most) falls on the floor.
  - Behind: 40% of a full drop (to 80%), made more by Gold Find (not by the door's gold), goes straight into his purse.
    The enemy's own gold still lies on the floor.
- It never melds (`words.gd NO_MELD`) and has no rank II. The shown text in front still promises “and sometimes an extra
  item”: that moved to Greed on 24 Nov.

### b. The new rule

1. **All the gold flies.** HIS WORDS. Every piece of gold dropped by an enemy that an attack with Plundering behind kills
   flies to him from wherever it fell, however far: its own drop, Plundering in front's extra, and the gold a Plundering
   MONSTER had stolen from him. FOLLOWS (“Gimme the pull”: the pull is of the gold, not of a share of it). Not gold from a chest or a barrel (no kill). Not gear, life orbs or words.
2. **25% more gold.** HIS WORDS (his “like 25%”: confirmed here as 25%). It is counted as Plundering in front counts its
   50%: a quarter of a full drop, on every kill. AS TODAY's way of counting, at his number.
3. **It grows** with Dexterity as in front, half as fast: 0.25% a counted point, 50% at most (in front 50% to 100%). FOLLOWS
   (today both sides double).
4. **With Plundering in front as well**: the two add (his rule of 22 Nov 2026, “I like the additive bonus to words”): 75% of
   a full drop more, all of it flying. FOLLOWS.
5. **With Gold Find**: the 25% is on what DROPS; Gold Find, and the door's gold, are on what he PICKS UP. Gold that flies to
   him is picked up like any other, so both count once, as it reaches him. (Today the gold behind skips the door's bonus:
   that small gap closes.) FOLLOWS.
6. In front, on a monster (“Each blow steals some of your gold, dropped when it dies.”), on the Rim's door (+50% gold a
   rune): AS TODAY.

No rank II and no melds: nothing follows.

### c. What it is worth

A little less gold than today, and none of it left behind. By hand, gold a kill, in units of the floor's level, before
Gold Find:

| The kill | No word | Plundering in front | Behind today | Behind tomorrow |
|---|---|---|---|---|
| An ordinary enemy (it drops 5.5 one time in four: 1.4 on average) | 1.4 | 4.1 | 3.6 (1.4 of it on the floor) | 2.8, all flying |
| An elite (12) | 12 | 18.9 | 17.5 (12 on the floor) | 15.4, all flying |
| A boss (35) | 35 | 57 | 52.6 | 46, all flying |

In front is the word for the most gold; behind is two thirds to four fifths of that with no walking for it. Front and back are no
longer “the same thing”.

One thing to know, the same today in front: “25% more” is exact for an elite, a leader and a boss, which always drop gold.
An ordinary enemy drops gold one time in four, and Plundering pays its share on every kill, so for ordinary enemies the
truth is about twice their gold behind (three times in front). The texts say the smaller thing.

### d. What Build does

- Switch `PLUNDER_PULL` (off). On: `words.gd` (about line 975), behind is 25% growing to 50%; `last_words.gd killed`, the
  extra is DROPPED where the enemy fell (`loot._gold`), not added to the purse, and every gold drop of that kill is marked
  to fly from any distance (`loot.gd`, the pick-up loop about line 1500: `PULL` ignored for a marked drop); the stolen gold
  a Plundering monster spills (`monster.gd`, about line 2127) is marked too when the killing move has Plundering behind.
  The “+N” over him and the burst of coins play as the gold arrives.
- The shown texts, and “and sometimes an extra item” out of the text in front: the Story chat's.
- Holds today's numbers: `--only=lastwords` (`check_lastwords.gd`, lines 281 and 343).
- A check to add: 20 elites killed by a move with Plundering behind, with Gold Find at 0 and at 50 and one Plundering on
  the door: no gold left on the floor a second after each kill, and his purse up by the drop and a quarter of a full drop,
  times Gold Find and the door's gold added; with Plundering in front too, by three quarters of a full drop.

### e. Art and Sound

Nothing: the coins flying to him and their sounds exist (the burst behind today, `goldBurst`; `plunder_spray`,
`plunder_stream`).

---

## 5. Mirroring behind: a Mirror for 6 seconds that repeats every attack

**His words** (the Story chat, 29 Nov 2026, his clock). By 20:50, as his correction of the draft: “How about behind leaves a
mirror for 6 seconds.  Repeats your attacks from the mirror for 20% of attack damage.” Told that this changes what the Mirror
does, and asked whether that is what he wants, 20:52: “Yes, but leave the damage % up to design.” The text the Story chat
holds: “Leaves a Mirror for 6 seconds. Mirror: Repeats your attacks from the Mirror for X% of attack damage.”

### a. Today

- `words.gd resolve`, about line 982: the Mirror's share is 60% and 0.1% more a counted point of Intelligence, 80% at most
  (`words.json last.mirroring`: `leaveShare` 0.6, `leaveMost` 0.8, `leaveLife` 8).
- `last_words.gd cast`, line 291, called once for each use of an attack by his own hand (a tap attack; a big move; the
  greatsword's Whirlwind once as a spin begins; the blow of a Lunge where he lands): FIRST every Mirror standing makes that
  attack again from where it stands, toward where he aims, for its share, and is spent (it breaks); THEN, if the attack has
  Mirroring behind, a new Mirror is left where he stands, for 8 s.
- **What that comes to, which he was not told**: behind a TAP attack, each tap leaves a Mirror and the very next tap uses
  it. So every tap after the first is repeated for 60%: Mirroring behind a tap attack is 60% more of that attack's damage
  today (80% with Intelligence), not one repeat every 8 seconds. Only behind a big move is it “his next attack, once”.
- The repeat is the attack as its echo is made (the same code as “of Echoes”): it strikes with the attack's words in front
  (it Burns, Chills, Bleeds, leeches), it gives him none of a use's boons, it costs nothing and waits on nothing, and it
  leaves nothing behind.
- The kit heroes' held moves (the Mage's Beam among them) are not repeated at all today (`heroes/kit.gd _begin_channel`
  gives a hold its boons and no more); the greatsword's Whirlwind once.
- Mirroring has no rank II and makes no meld (none in `assets/words/melds52.json`).

### b. The new rule

1. **The Mirror lasts 6 seconds.** HIS WORDS.
2. **While it stands it repeats his attacks**, every one, of any move; a repeat does not spend it. HIS WORDS.
3. **For 25% of attack damage.** SET HERE (his: “leave the damage % up to design”; the sums are in c).
4. **It grows** with Intelligence, 0.1% a counted point, 40% at most. AS TODAY's growth (today 60% to 80%: the same 0.1% a
   point); the most is set here.
5. **One Mirror at a time**, his, whatever moves carry the word. SET HERE: with more than one, every tap would leave another
   and twelve would stand at once. An attack with Mirroring behind made within a tile of the standing Mirror begins its 6
   seconds again (the rule for everything he leaves: laid again where one lies, it begins its time again); made farther
   off, the old Mirror breaks and a new one stands where he is.
6. **The attack that leaves a Mirror is not repeated by it**; every attack after it is. FOLLOWS (the Mirror rises as that
   attack is made: AS TODAY).
7. **Which attacks it repeats**: every attack by his own hand.
   - A tap attack: each one. AS TODAY.
   - A big move: each use, in the form its echo has today. AS TODAY.
   - A held move: EACH cut or tick of it, as it lands. FOLLOWS (“Repeats your attacks”; one cut of eight would make the
     Mirror worth nothing to a hero who spins or beams). Today: once, or never.
   - An evade that strikes (the Lunge's landing, the Leaping Chop, the Warp's burst): the blow, where the Mirror stands. The
     Mirror never moves and never makes anyone untouchable. AS TODAY.
8. **What a repeat is**: the whole use, once, for the Mirror's share (Twin's pair as a pair), aimed from the Mirror at the
   spot he aims at; its hits are hits (they put the attack's words in front on what they strike, and count as hits landed
   for Might and for Frenzy). AS TODAY.
9. **What it must never repeat**:
   - another repeat: an echo (“of Echoes”), the reflection of Mirrored in front, a Mirror's own repeat;
   - what is not an attack by his hand: his companions, Golem, contraptions and spirits; an Orb's later waves; a trap or a
     rune going off; Volley's rain after the loose; Piercing's lance; a Surging shockwave; anything a ground or a state does
     (Burn, Shock's bolts, Bleed, Thorns);
   - what a USE gives: it gives no shield, no Speed Burst, no Frenzy “on use”, no count toward Surging's third use; it takes
     no mana and starts no cooldown; and it leaves nothing behind (no ground, no second Mirror).
10. Lasting and Fleeting lengthen and shorten the 6 seconds: AS TODAY.

No rank II and no melds: nothing follows. **In front** (“a reflection of you makes the same attack beside you”, 40%) and
**on a monster** (“Sends part of the harm you do it back at you.”): AS TODAY.

### c. What it is worth, and why 25%

By hand. A FAST attacker makes 2 tap attacks a second, a SLOW one 0.8. The figures are in tap hits' worth of damage.

**One Mirror over its 6 seconds, left by a big move** (the way he was told it works today):

| The Mirror's share | Fast: 12 attacks repeated | Slow: 4.8 attacks repeated |
|---|---|---|
| 15% | 1.8 hits' worth | 0.72 |
| 20% | 2.4 | 0.96 |
| 25% | 3.0 | 1.2 |
| 30% | 3.6 | 1.44 |
| Today: one repeat at 60% | 0.6 | 0.6 |

Every figure tomorrow is above today's: behind a big move the new Mirror is 2 to 6 times what it was, and the fast hero
gains most, as he would expect of “every attack”.

**The steady case, the word worn for a whole fight.** A Mirror left every 4 to 6 seconds, or by every tap, never lapses, so
tomorrow the Mirror is simply its share more of ALL his attack damage (taps, big moves, held moves), wherever the word
sits, as long as the Mirror's repeat reaches (a melee hero who walks off from it gets nothing until he leaves the next).

| The word behind | Today | Tomorrow at 15% | 20% | 25% | 30% |
|---|---|---|---|---|---|
| a TAP attack (taps about 7 parts in 10 of his damage) | 60% more of his taps: about +42% in all | +15% | +20% | +25% | +30% |
| a BIG move with a 4 s wait, fast hero | +7.5% of his taps: about +5% in all | +15% | +20% | +25% | +30% |
| a BIG move with a 4 s wait, slow hero | +19% of his taps: about +13% in all | +15% | +20% | +25% | +30% |

Beside the other words that add damage from behind (rank I, no attribute):

| Word behind | What it adds |
|---|---|
| of Echoes (Twin) | 40% of the one move it is on (about +28% in all on a tap attack); it grows fast with Dexterity, to 100% |
| Might (Power) | 30% at five stacks, all moves, ADDED to his gear's damage (so about +15% for a geared hero); it must be kept up by hitting |
| Frenzy (Frenzied, by the attack speed design) | 40% attack speed at five stacks: his taps; not his cooldowns; it must be built and fades |
| The Mirror | its share of every attack of every move, a true multiple, nothing to build or keep up; and it doubles his HITS (states and stacks are laid twice as fast) |

**The pick: 25%.**

- 15% and 20%: under every neighbour. At his first thought, 20%, it would be the weakest damage word behind a tap attack,
  and less than half of what the same slot gives today.
- 30%: level with Might's best case while needing no stacks, and above of Echoes on a new hero's tap attack: with its
  doubled hits it would be the plain best word behind for damage. That is what 25% avoids.
- 25%: under of Echoes and Frenzy on the tap, above Might for a geared hero, and the only one of the four that helps his
  big and held moves as much as his taps. Not plainly best anywhere, never useless.

**What he should hear plainly:** for a hero who wears it behind a tap attack today, this is a cut, from 60% of every tap to
25% of everything. It is the price of a Mirror that repeats every attack of every move for 6 seconds, and it is by his own shape (he wrote
20%).

### d. What Build does

- Switch `MIRROR_STANDS` (off). On: `words.gd` (about line 982) `mirror_leave` is 25% growing to 40%, life 6
  (`words.json last.mirroring`: new `standShare` 0.25, `standMost` 0.4, `standLife` 6, the old three kept for the switch
  off); `last_words.gd cast`: the standing Mirror repeats and is not removed; one Mirror in `zones` (within a tile, its `t`
  begins again; farther, it breaks and a new one is laid). Held moves: the repeat on each cut (`hero.gd _whirl1_cut` at the
  Mirror; `heroes/kit.gd _channel_bite` from the Mirror, which is how “of Echoes” already carries a held move on, line 484).
- The shown text: the Story chat's, with 25 in it.
- Holds today's numbers: `--only=lastwords` (`check_lastwords.gd`, lines 349 to 363: a mirror where he stood, his next
  attack made again, “and is spent”: that last line is what the switch turns over).
- A check to add: a Mirror left; ten Strikes in its 6 s give ten repeats of 25% each from where it stands, and it is there
  after each; a Whirlwind's eight cuts give eight; a seventh second gives none; a second Mirror laid 3 tiles off breaks the
  first; an echo, a reflection, a spirit's rake and a rune are not repeated; no repeat gives a shield or a Frenzy stack on
  use; with the switch off, one repeat at 60% and the Mirror gone.

### e. Art and Sound

- **Art must make one thing.** Today the Mirror making an attack is ONE short film: it casts, cracks and shatters
  (`fx_words7.gd`, “mirrorCast”: the cast, the breaking and the shatter in one). Tomorrow it casts and STANDS, again and
  again, and breaks once, when its 6 seconds end or a new Mirror takes its place. Needed: the Mirror casting and staying
  whole, and its break alone. If the existing film can be cut into those two, Art says so and Build cuts it; if not, Art
  draws them. Pictures to him first either way.
- **Sound**: nothing new. The swing (`mirror_swing`) at each repeat and the break (`mirror_break`) once, at the end.

---

## 6. The four door words: each rolls 100% to 200% more

**His words** (the Story chat, 29 Nov 2026, his clock, on the descriptions of Chains, Siege, Toll and Crown). His question:
“And if a level doesn't have strongholds?  What does this modify?” Then: “We don't say twice as many”. By 21:32: “Make them a
roll.  100-200% more”. By 21:40: “Wait that might not work.  They wouldn't store in the lexicon properly”; asked what he
meant: “No if you had different percentages on words.  I’m assuming they just stack, so they need to have the same numbers”.
Asked how the roll should work then, 21:42: “Roll when the door opens (Recommended)”.

The texts the Story chat holds (X the roll): Chains, “Rim's door only. X% more Chained Rares.”; Siege, “Rim's door only. X%
more Strongholds.”; Toll, “Rim's door only. Muffled Bells always appear. Muffled Bells call X% more tough enemies.”; Crown,
“Rim's door only. Royal Packs always appear. X% more Royal Packs.”

### a. Today

`door_words.gd`: `MORE` 2, the same for every rune; the door takes each word once (`burned`: 0 or 1). The words laid on the
door are burned into the level as he goes in (`main.gd _burn_plan`, about line 500) and are gone when he leaves it.

| Word | Without it, on an endless level | With it today | Where |
|---|---|---|---|
| Chains | 2 or 3 chained rares, each 10 tiles from the others | twice: 4 or 6, each 6 tiles apart; one that finds no place is not laid | `main.gd`, about line 2063; `chained_rare.gd ENDLESS_N`, `APART_CHAINS` |
| Siege | 2 strongholds (the cult's gates) on a floor with none of its own; floors 6 to 10 have their own, 1 each (floor 7 has 2) | 4, and 4 is the most (`MOST`); on floors 6 to 10, 2 gates beside the floor's own; as many as the map's edge holds | `act1/altar_rooms.gd gates_for`, line 74 |
| Toll | the Muffled Bells one level in three (always on floors 11 to 15); 4 to 6 bells; each bell rung but the last calls one tough pack leader with what comes with it, tougher for each bell before | the Bells for sure; each of those bells calls its tough one twice | `main.gd`, about line 1905; `act2/bells.gd _tough`, line 269; `act2/bells_any.gd` |
| Crown | royal packs one level in two; then each pack has a 25% chance to be a royal's (floor 16: 12 or 13 of 51) | for sure, and 50%; on the High City's floors (16 to 20), whose own royals stay, 25% of the other packs | `main.gd royal_packs`, line 303 |

### b. The new rule

1. **Every rune of a door word is the same.** HIS WORDS. Nothing is rolled as it drops; runes of one word stack in the
   Lexicon as they do.
2. **The roll is made as the door opens**: at the moment the words on the door are burned into the level he goes into. HIS
   WORDS. Each door word on the door rolls its own number.
3. **100% to 200% more.** HIS WORDS. A whole number of percent, every one from 100 to 200 as likely as any other (no better
   roll made rarer: SET HERE, the plainest reading of “a roll”). “100% more” is twice as much, which is today's; “200%
   more” is three times.
4. **How a rolled share becomes whole encounters.** SET HERE: the share is taken of the encounter's own count and rounded
   to the nearest whole one (a half rounds up), so that the number he is shown says what he will find.

| Word | The sum | Comes to |
|---|---|---|
| Chains | the level's 2 or 3, times (1 + roll), rounded | from 2: 4 (rolls 100 to 124), 5 (125 to 174), 6 (175 to 200). From 3: 6 (100 to 116), 7 (117 to 149), 8 (150 to 183), 9 (184 to 200). So 4 to 9, where today 4 or 6. As today, one that finds no place 6 tiles from the others is not laid. |
| Siege | 2, times (1 + roll), rounded | 4 (100 to 124), 5 (125 to 174), 6 (175 to 200). **The most is raised from 4 to 6**, or the roll would mean nothing. On floors 6 to 10: the floor's own, and 2 times the roll beside them: 2, 3 or 4 more (today 2). As today, as many as the map's edge holds. |
| Toll | the Bells always appear (HIS WORDS). Every bell that calls a tough one calls it twice; a third comes at as many of those bells as the roll says, the LAST bells he rings first: thirds = those bells times (roll - 100%), rounded | with 4 such bells: 8 tough ones at 100 to 112, 9 at 113 to 137, 10 at 138 to 162 (two, two, three, three), 11 at 163 to 187, 12 at 188 to 200. Today 8. |
| Crown | royal packs always appear (HIS WORDS). Each pack's chance of a royal is 25% times (1 + roll): 50% to 75%. No rounding: it is a chance for each pack, AS TODAY | on a level of 51 packs (floor 16's count): about 26 at 100, 32 at 150, 38 at 200 (today about 26). On the High City's own floors: their own royals kept, and 25% times the roll of the other packs: 25% to 50% (today 25%). |

5. **What he is shown.**
   - On the rune, in the Lexicon and on the door before he goes in: the range, the same on every rune: “100% to 200% more
     Chained Rares”. (The Story chat's “X%” can only be a range there: the number does not exist yet.)
   - As the door opens: the roll, in the line the game already shows as he goes in (“Burned in: ...”, in cyan): each door
     word with its number, as “Chains: 147% more Chained Rares”.
   - While he is on that level, wherever its burned words are listed: the same number.
6. **What saves hold.** Nothing new. A rune found before this is a rune after it: every one is the same. The words laid on
   the door and not yet burned are kept as today (`save.gd`, `plan`). The roll is never saved, because the level's burned
   words are not: a level is made as he goes in and is gone when he leaves (`save.gd` keeps `plan`, not `dungeon_words`).
7. Everything else of a door word (door only, never on a move, gear or altar, never melded, carried by no monster, dropped
   only on an endless level, the rewards every burned rune gives): AS TODAY.

No rank II and no melds. No monster carries one.

### c. What it is worth

Stronger than today for all four, never weaker: the least roll is today's doubling. By hand, on average (a roll of 150):
chained rares 6.25 a level where today 5; strongholds 5 where today 4; tough ones at the Bells 10 where today 8 (with 4
calling bells); royal packs 62% of the level where today 50%. Each is also that much more danger: a door word is a wager,
and the roll makes the wager uneven from one door to the next, which is what a roll is for.

### d. What Build does

- Switch `DOOR_ROLL` (off). On: `main.gd _burn_plan` rolls a whole number 100 to 200 for each door word burned and keeps it
  beside `dungeon_words` (cleared wherever they are cleared); `door_words.gd` gets `more(main, w)`, 1 + roll / 100, in place
  of `MORE` (off, or no roll kept: 2, today's); its readers: `main.gd` chained rares (about line 2066) and `royal_packs`
  (line 319, `CROWN_OWN` times the roll); `act1/altar_rooms.gd gates_for` (`MOST` 6, `SIEGE_OWN` times the roll);
  `act2/bells.gd _tough` (two, and the third by the count of bells rung). `door_words.gd line` and the door's panel
  (`inventory.gd`, about lines 1860, 3027 and 3283) say the range; the “Burned in” line says the roll.
- To be tried by Build, not assumed here: that 9 chained rares find places on the smallest floor (fewer are laid where they
  do not: today's rule), that 6 gates and their halls fit a map's edge and south band, and that a phone holds its speed
  with 75% royal packs.
- Holds today's numbers: `--only=doorwords` (`check_door_words.gd`: Chains twice, Crown for sure and twice, Toll for sure
  and each bell's tough ones twice, Siege two beside a floor's own and four where there would be two); `--only=chained`,
  `--only=bells`, `--only=altar_rooms`, `--only=cards`, `--only=endless_any`.
- A check to add (`--only=doorroll`): with the roll set by hand to 100, 125, 150, 175 and 200, each word gives the counts of
  the table above (100 gives exactly today's); two words on one door roll separately; the “Burned in” line names each
  number; a save made with words on the door loads with the same words and no number.

### e. Art and Sound

Nothing must be made: the roll is shown in lines of text the game already has. (If he later wants the roll to be a moment
on the door itself, a number turning before it settles, that is a new look and Art's card; it is not needed for this rule.)

---

## 7. Sunder works on Staggered enemies; one Stagger; Sunder behind's own crack goes

**His words** (the Story chat, 29 Nov 2026, his clock). Asked whether the corrected text of Heavy is right, by 21:36: “Yes,
and Cracked Ground applies Stagger (Recommended)”. Told that Sunder works only on enemies truly stunned and that Heavy no
longer stuns but staggers, 21:43: “Yes, Sunder should work on staggered enemies too”. Asked whether Sunder behind's own crack
stays, 21:44: “Sunder is good, take the crack out”. The Story chat's two texts of Sunder say “Staggered and Stunned enemies”.

### a. Today

- **Stuns made rare** (`monster.gd`, about lines 1827 to 1878; on since his yes of 26 Nov 2026): a stun not of the biggest
  hits is a stagger. Heavy in front asks for a stun of 0.8 s (`words.json heavy.stun`) and gets `rare_stagger`: the attack
  broken off, held 0.5 s (`RARE_STAGGER`; an elite half, 0.25 s; a boss never), and not again for 1.5 s after it ends
  (`RARE_AGAIN`); not at all while truly stunned.
- **Cracked Ground** (Heavy behind: `wakes.gd _crack`, line 364; `monster.gd stagger_from`, line 1883): what walks onto it
  is staggered 0.55 s (`heavy.stagger`), an ELITE THE SAME 0.55 s, a boss never, not again for 1.5 s. The Warrior's Smash
  and a dozen places in the melds' rules stagger through this same function.
- Both share one “not again” clock, so they already cannot chain.
- **`held_still()`** (`monster.gd`, line 1866): stunned, or staggered while stuns are rare. Ten melds ask it, by his pick of
  27 Nov 2026 (“Work on staggers too (Recommended)”). Sunder is not among them.
- **Sunder** (Power and Heavy), its three places that ask for a true stun:
  1. `monster.gd _take`, line 1417: an enemy a Sunder hit has marked takes 30% more from every hit WHILE STUNNED (behind:
     half of that, 15%; `words.json melds.eightTune`: `sunder.more` 0.3, `behind` 0.5).
  2. `melds.gd struck8`, line 225: the crack that shows on the enemy while the stun lasts.
  3. `meldsredo2.gd`, line 146 (in front): a hit on a stunned enemy sunders its guard: his hits on it land 25% harder for
     3 s (`more`, line 202).
  And a fourth, behind only: `meldsredo2.gd`, line 178: the ground cracks under each enemy he stuns (4 s; what steps on it
  is stunned 0.5 s, lines 343 to 352), with the looks “sunder:crack” and “sunder:trip”.
- Since Heavy staggers and no longer stuns, none of the four happens unless something else truly stuns the enemy.

### b. The new rule

1. **Sunder works on Staggered and Stunned enemies.** HIS WORDS. Its three places ask what the ten melds of 27 Nov ask: is
   the enemy held still. Its numbers: AS TODAY (30% more while held still; a hit on one held still makes his hits on it land
   25% harder for 3 s; behind, 15% more while held still).
2. **There is one Stagger in the game.** FOLLOWS from “Cracked Ground applies Stagger”: a named state has one set of
   numbers. **Stagger: its attack is broken off and it is held half a second (an elite a quarter of a second, a boss
   never); it cannot be Staggered again for 1.5 seconds after.** The length is the one he said yes to on 26 Nov with stuns
   made rare (0.5 s, an elite half), not the older 0.55.
3. So Heavy in front: AS TODAY. Cracked Ground: 0.5 s where it was 0.55 s, and on an elite 0.25 s where it was 0.55 s. The
   same for everything else that staggers through the ground's function: the Warrior's Smash, and the melds that stagger
   (Fortress, Standstill, Mangle and the rest). One number, `heavy.stagger`.
4. An enemy truly stunned is not Staggered on top (AS `rare_stagger` TODAY, now for the ground too): the stun is the bigger
   thing.
5. **Sunder behind's own crack in the ground goes.** HIS WORDS. Behind, Sunder is Might, Cracked Ground, and 15% more
   damage on one Staggered or Stunned. The crack that shows ON a sundered enemy stays: that is its look, not a ground.

**Rank II and the melds.** Sunder is a meld; it melds no further. Heavy II (“stuns” half as long again, its cracked ground
half as long again): its Stagger is the one Stagger, half a second at most, as today under stuns made rare. The 25 melds
made with Heavy and every meld that staggers follow by themselves at the one length. Nothing flagged.

**On a monster that carries Sunder** (“Its next blow soon after one that knocked you back is harder, and sunders your
guard”): AS TODAY. It never waited on a stun.

### c. What it is worth

Sunder in front: from almost nothing to a real twist. By hand, a hero who keeps hitting with it: a Heavy hit Staggers an
ordinary enemy half a second of every two (0.5 held, 1.5 before the next): a quarter of the time. So 30% more for a quarter
of the time, and, because a hit on a Staggered enemy sunders its guard for 3 s and the next Stagger comes inside those 3 s,
25% harder all the time: about a third more damage on ordinary enemies, about 30% on an elite (held a seventh of the time),
NOTHING on a boss (never Staggered). Behind: 15% for a quarter of the time, about 4% in all.

Beside its neighbours: Hexing in front is 20% more from everything for 4 s, on a boss too; Sunder is more on what can be
Staggered and nothing on what cannot. If the damage check shows a third to be too much, the number to lower is the 25%.

The one Stagger: Cracked Ground and the Smash lose a twentieth of a second on ordinary enemies (nothing he would feel) and
more than half their hold on an ELITE (0.55 s to 0.25 s). That is the price of one state with one set of numbers; every
other hold in the game already halves on an elite (a stun, a freeze, Binding).

### d. What Build does

- Switch `SUNDER_STAGGER` (off). On: `monster.gd`, line 1417, `melds.gd`, line 225, `meldsredo2.gd`, line 146: `stun_t > 0`
  becomes `held_still()` (in `melds.gd` the crack shows for the longer of the stun and the stagger). And the crack out:
  `meldsredo2.gd`, the “sunder” branch of the behind match (line 177) and the `cracks` list with its loop (lines 14, 343 to
  352, 409); the looks “sunder:crack” and “sunder:trip” (`fx_m52p_redo.gd`, line 55) are no longer called.
- Switch `ONE_STAGGER` (off). On: `monster.gd stagger_from` holds as `rare_stagger` holds (0.5 s, an elite half, not while
  stunned); `words.json heavy.stagger` 0.5. The text of Heavy in front, which still says “stuns for 0.8 s” (`words.gd`,
  about line 771), is the Story chat's to replace.
- Holds today's numbers: `--only=stuns` (`check_stuns.gd`: a lesser stun is a stagger, half a second, not again at once);
  `--only=melds` (`check_melds.gd`, about lines 620 to 630: Sunder's 30%, stunned); `--only=redo` (`check_redo.gd`, line 48:
  it expects Sunder behind's “crack”: that line turns with the switch); `--only=words610` (the cracked ground).
- A check to add: a skeleton Staggered by a Heavy hit takes a blow of 100 as 130, and after it his hits land 25% harder for
  3 s; an elite the same, held 0.25 s; a boss neither; with Sunder behind, 115 and no crack on the floor; a skeleton and an
  elite walked onto Cracked Ground are held 0.5 s and 0.25 s and not again for 1.5 s; one truly stunned is not Staggered.
- For the damage check (`--only=dmg`), not hand sums: the Sunder builds, once the switch is on.

### e. Art and Sound

Nothing to make. Two looks retire with the crack (“sunder:crack”, “sunder:trip”) and the quake and stun sounds they played.

---

## The choices left for him

Two. Everything else he has settled, or it is set above and goes to him as news (the list after the two).

### 1. Arrows in the Time Bubble

Today an enemy's arrows and bolts crawl while they are inside a Time Bubble. You picked that Still slows what enemies DO
and Chill slows how they MOVE. Should shots inside the bubble still crawl?

1. **No: shots fly at full speed (Recommended).** When you play: the bubble makes the enemies inside it attack far less
   often; an arrow already in the air comes at its own speed. The text stays as short as you have it.
2. **Yes: shots still crawl inside it.** When you play: the bubble is also a shelter you can sidestep arrows in. The text
   must then name shots as well as enemies.

Why the pick: a shot in the air is movement, which you gave to Chill, and keeping it would make the bubble do two jobs
where you asked for Stilling not to be plainly better than Chill.

### 2. Guarding's text, while nothing can hurt an ally

You picked that the Ward Circle protects allies too. Reading the game for it turned this up: nothing in the game can hurt
an ally today. Enemies only ever attack you, or a decoy that takes nothing. So “and Allies” changes nothing you would see
in a fight yet. What should the text say?

1. **Keep “You and Allies” (Recommended).** When you play: nothing changes today; the day an ally can be hurt (a pet with
   life, a friend in co-op) the Ward Circle already protects it.
2. **Say only “You” for now.** When you play: the same; the text says only what happens today, and gains “and Allies” when
   it starts to matter.

Why the pick: it is your wording, it is true as a rule, and it costs nothing to keep ready. (Making allies something
enemies can hurt would be a new idea of its own, not part of this.)

### Settled without him: to be told as news, not asked

- THE MIRROR'S DAMAGE IS 25% (he left it to Design), growing a little with Intelligence, 40% at most; one Mirror at a time.
  And the plain part: behind a tap attack today's Mirror is worth 60% of every tap (each tap leaves one and the next tap
  uses it), so for that use this is a cut; behind a big move it is a gain.
- CHILL NO LONGER SLOWS WIND-UPS (12% at a 30% chill today): it follows from his pick, “Chill slows movement”.
- THORNS' BLEED is Bleeding's own: 15% of attack damage a second for 4 seconds, doubled while moving; Thorns become about
  half as deadly to an enemy standing in them.
- PLUNDERING BEHIND is 25% as he said, growing to 50% with Dexterity; with Plundering in front too the two add to 75%.
  A little less gold than today's behind, all of it flying.
- THE DOOR WORDS: the roll is a whole number from 100 to 200, every number as likely; the most strongholds on a level goes
  from 4 to 6; the rune itself reads “100% to 200% more”, and the door says the number as it opens.
- ONE STAGGER: half a second (an elite a quarter); Cracked Ground and the hammer's Smash hold an elite less long than they
  did.
- SUNDER becomes strong on everything that can be Staggered and does nothing on a boss.

---

## What the Story chat must know

**Texts of his that these rules make true as written:**

| Text | True? |
|---|---|
| Guarding behind: “Leaves a Ward Circle for 4 seconds. Ward Circle: You and Allies within Ward Circle take 30% less damage.” | True as a rule; no ally can be harmed today (choice 2) |
| Stilling in front: “On hit, apply Still. Still: 40% reduced action speed for 2 seconds.” | True |
| Stilling behind: “Leaves a Time Bubble for 4 seconds. Time Bubble: Enemies within Time Bubble have 60% reduced action speed.” | True if he picks 1 in choice 1; if he picks 2 it must name shots |
| Bleeding behind: “Leaves Thorns for 5 seconds. Thorns: Enemies within Thorns are Bleeding.” | True |
| Plundering in front: “On kill, enemies drop 50% more gold.” | As true as today (see below) |
| Plundering behind: “On kill, enemies drop 25% more gold. Gold flies to you.” | True; 25 confirmed |
| Mirroring behind: “Leaves a Mirror for 6 seconds. Mirror: Repeats your attacks from the Mirror for X% of attack damage.” | True with **X = 25** |
| Sunder, both texts: “Staggered and Stunned enemies” | True |
| Heavy behind: Cracked Ground applies Stagger | True, the one Stagger |
| The four door words: “X% more ...” | X cannot be a number on the rune: there it is the range, **“100% to 200% more”**; the rolled number is shown as the door opens |

**Numbers in held texts, now set:**

- The Mirror: 25% (40% at most with Intelligence), 6 seconds, one at a time.
- Stagger: half a second (an elite a quarter of a second, a boss never), not again for 1.5 seconds. The same wherever a text
  says Staggered.
- Sunder: 30% more on a Staggered or Stunned enemy, and a hit on one makes his hits land 25% harder for 3 seconds; behind,
  15% more, and no crack in the ground.
- Bleed, as Thorns apply it: 15% of attack damage as physical damage per second for 4 seconds, doubled while moving.
- Plundering behind: 25%, to 50% with Dexterity.
- The door words: 100% to 200% more, rolled as the door opens.

**What else it must know:**

- CHILL now means movement only: a text of Chill (and of Frozen Ground, which applies it) should say what it slows is
  movement, so that it reads apart from Still's “action speed”. This also goes to the damage words card.
- “REDUCED ACTION SPEED” ON AN ENEMY means its attacks are played, and its waits run, that much slower: 40% reduced is six
  attacks where there were ten. It is the mirror of his action speed for the hero in what it covers, but it is counted as
  Chill's “slowed 30%” is, not as Swift's 20%.
- STILLING ON A MONSTER still slows only his cooldowns (“Its blows slow your cooldowns.”): do not call that reduced action
  speed.
- PLUNDERING'S “50% more” and “25% more” are exact for an elite, a leader and a boss. An ordinary enemy drops gold one time
  in four and Plundering pays on every kill, so there the truth is more. If a text should not under-say, it is “gold on
  every kill”; his texts as held are not wrong, they are modest.
- THE GAME'S OWN TEXT of Plundering in front still says “and sometimes an extra item” (Greed's since 24 Nov), and of Heavy
  in front “stuns for 0.8 s”: both are the Story chat's to replace.
- MELD TEXTS that lean on what changed, for when each is rewritten: the Stilling melds that say “crawl” or “their shots
  crawl” (part 2's table); the Bleeding melds that say “cut” (part 3's table); Sunder behind's “the ground cracks under each
  enemy you stun”; Guarding's six “you” lines (part 1's table: his alone unless he says otherwise).
- THE SHOWN LINES IN `words.gd` (what a move's page says of each word) are separate from the runes' texts and say the old
  things today (“it moves, attacks and shoots 40% slower”, “thorns ... that cut whatever walks in them”, “your next attack
  it makes again”): Build replaces them with the Story chat's when each switch goes on.

---

## The lines proposed for his rulebook

Not written into `docs/gameplay/RULEBOOK.md`: it is his. Proposed, for his yes, once the switches are on:

In “Wordsmithing and power”, where the city's words are told (“Stilling slows what it hits in time, and leaves a bubble
where enemies crawl”):

> Stilling slows what an enemy does, not how it walks: its wind-ups, its blows and the waits between them (its action
> speed); its bubble does the same to the enemies in it. Chill is the word that slows movement.

A new entry in the same list:

> **What an attack leaves applies its word's state.** Thorns make enemies in them Bleed, with Bleeding's own numbers, as
> Burning Ground burns and Frozen Ground chills. **One Stagger:** half a second, an elite half that, a boss never, and not
> again for a second and a half; whatever staggers, staggers so. **A ward is for his side:** a Ward Circle protects him and
> any ally standing in it.

Where the words on the gate are told:

> **The door words roll.** Chains, Siege, Toll and Crown each bring 100% to 200% more of their encounter, rolled as the
> door opens; every rune of one is the same.

In “The numbers”, the city's words row, in place of “Stilling 40% slower for 2 s, its bubble 60% for 4 s”:

> Stilling 40% reduced action speed for 2 s, its bubble 60% for 4 s (actions only: no slower on its feet)

and new rows:

> | Bleed from Thorns | 15% of attack damage a second for 4 s, doubled while moving; the Thorns themselves do no harm |
> | Plundering behind | all the gold of what it kills flies to him; 25% of a drop more (50% at most) |
> | The Mirror | 6 s, one at a time; it repeats every attack of his for 25% (40% at most) |
> | Stagger | 0.5 s (an elite 0.25 s, a boss never); not again for 1.5 s |
> | The door words | each 100% to 200% more, rolled as the door opens; strongholds 6 at most |

---

## How this was checked

- THE CARD: read whole from the queue (`change-the-shape-words-rules`, version 2, 30 Nov 2026), with the lanes document.
  Every quote of his above is copied from it, with its day and time.
- THE CODE, read at `origin/main` b780d95a (30 Nov 2026); nothing was run. Each of the card's starting lines was checked
  and the line numbers above are where the thing is now (the card's are older; `words.gd` has moved by about 35 lines):
  `words.gd` (`resolve`, whole), `last_words.gd` (whole), `wakes.gd` (the grounds, the ward, the cracks), `monster.gd`
  (`step`, `time_of`, `slow`, `chill_by`, the stuns and staggers, the decoy), `monsters.gd` (`_dots`, `_fly`, the decoys),
  `hero.gd` (`hurt_by`, `_wake`, `hit_monster`, the callers of `cast`), `heroes/kit.gd`, `heroes/mage.gd`,
  `heroes/tinkerer.gd`, `heroes/warlock.gd`, `companions.gd`, `loot.gd` (gold dropped and picked up, the door's gold),
  `door_words.gd`, `main.gd` (`_burn_plan`, `royal_packs`, the Bells and the chained rares), `act1/altar_rooms.gd`,
  `act2/bells.gd`, `act2/bells_any.gd`, `chained_rare.gd`, `melds.gd` (`struck8`), `meldsredo2.gd`, `melds52.gd` (`_rank`),
  `mh_bleed.gd`, `save.gd`, `fx_words7.gd` (the Mirror's film), and the heads of the checks named.
- THE TABLES: `assets/words/words.json` (`guard`, `heavy`, `city.still`, `last.bleed`, `last.plunder`, `last.mirroring`,
  `melds.eightTune`) and `assets/words/melds52.json` (`of`, `words`, `redo`, `rankOf`): the melds of each word were listed
  from them by a short script (25 each for Guarding, Stilling, Bleeding and Heavy; none for Mirroring or Plundering), and
  each one's lines read.
- THAT NO ALLY CAN BE HARMED: by reading for anything that has life or takes a blow other than the hero. Found: the decoys
  (a blow “doing nothing”), the Golem's Bodyguard (a share of his blow gone, no life behind it), and three melds' ally hooks
  that no hero answers. Not found: any ally with life.
- THE SUMS are by hand, and say so where they stand. Not run, and wanted before a yes on balance: the damage check
  (`--only=dmg`) for the Mirror at 25% and for the Sunder builds.
- THE TWO SISTER DESIGNS were read from their branches (their rules for grounds, for Chill, and for attack speed and action
  speed); where this document touches them it says so (part 2, rule 7; part 3, the whole).
