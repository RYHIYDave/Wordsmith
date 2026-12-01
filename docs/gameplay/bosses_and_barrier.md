# Bosses and the Barrier: bosses hit harder

The Design lane's answer to the card `let-bosses-attack-again-before-the-barrier-refil`, second pass, 1 Dec 2026. ONE doc:
what the Barrier and the bosses do today, the new rule with every number set boss by boss, what it does to each hero, what
Build does. No code is changed by it; nothing below is in the game until he has said yes and Build has built it. The game
is the Godot game (`godot/`), read at `main` ecb4f773.

**His words.**
- The queue's drop box, 30 Nov 2026, 12:12 his clock: “Bosses don’t really attack fast enough to get through barrier.  By
  the time they attack again it’s filled back up.” (The card's title is the page's reading of his words, not his words.)
- 30 Nov 2026, by pop-up, to the first pass's fix (in a boss fight the Barrier waits 6 s, then fills a tenth a second):
  “Thats a terrible fix.  My defenses get worse to fight the boss?”. That fix is gone: the Barrier stays exactly as today.
- 30 Nov 2026, by pop-up, asked how bosses should get through instead, his own words: “They need to hit harder.  They
  basically can’t hit you now anyway if they it needs to be substantial”.
- 30 Nov 2026: “I got hit by the biggest slowest boss, the quarry rock boss and it maybe did a quarter of my barrier”.
- And, passed on by the main chat: “It doesn't need to be nothing but one-shots, but the only boss I'm scared of is the
  headsman because he's a damage sponge and you have to fight him for so long”.

Each line of the rule is marked HIS WORDS, FOLLOWS (from his words, with the reason), or AS TODAY. Nothing is left for him
to choose: the rule asks only his yes.

## The short of it

| | |
|---|---|
| Why the Barrier holds today | A boss's blow takes a fifth to a third of a usual Barrier (the quarry's rock boss, the Unfinished: **23%**, his “quarter”). The Barrier refills 3 s after the last harm and is full 2 s later, so a boss's blows, landing a few seconds apart, never break it. |
| The new rule | **Every boss's own blows are made harder, each boss by a number of its own (×2 to ×7.5), so that a blow that lands takes all of a usual Barrier and reaches his life. No one blow can fell a hero who was whole.** The Barrier, its wait and its fill, Quickglass and everything else of his: as today. |
| The quarry's rock boss | The Unfinished, ×4.5. Its fist slam takes all of a usual Barrier at floor 6 (171) and goes on into his life; its stomp, all of it and a quarter of his life. Today the slam takes a quarter of the Barrier. |
| The Headsman | ×2, the least of any boss: his blows already take a third of a usual Barrier, the most of any floor's boss, and his flurry is three cuts. His fight's length (his life, 2002) is not changed by this card. |
| What stays as today | His adds, the floors' hazards, ground that hurts again and again (pools, streams, swarms, floods, clouds), and what a boss's words add (Twin's echo, poison and burning, Leech's heal, Mirroring, a Volatile boss's blast). Only the boss's own blows grow. |
| For him | Nothing to choose: a yes to the rule. One switch, `BOSS_HIT_HARDER`, off until then. |

---

## a. Today

### The Barrier

- **What it is** (`loot.gd`, the THREE DEFENCES, lines 61 to 76; on since his yes of 22 Nov 2026): a second life in front
  of his life, taking every harm first, no less for armour once armour has cut the blow (`hero.gd hurt_by`, line 2448).
  Burning, poison, Frostbite and Bleed ticks go through it too (`hero.gd dots`, lines 2622 to 2660).
- **When it fills** (`hero.gd`, lines 251 to 261 and 1673 to 1677): `BARRIER_WAIT` 3.0 s after the last harm of any kind
  (every harm sets the wait again, `_through_barrier`, line 566, even with the Barrier already gone), then `BARRIER_FILL`
  0.5 of its most a second. **From empty: full 5 s after the last hit.** A blow that took a quarter of it is back 3.5 s
  after.
- **Where it comes from** (`loot.gd derive`, lines 610 to 641):
  - CLOTH gear (Linen, Silk, Velvet: robe, gloves, sash): Barrier in place of its armour, 1.5 times a heavy piece's
    armour of that level (`BARRIER_K` 2 x `LEATHER_K` 0.75). A unique may carry Barrier as its own defence (`udef`): Prismheart,
    Shortcut, Halo, and the levelling ones (Paper Charm, Starched Robe, Windsock, House of Cards, Walking Stick).
  - INTELLIGENCE: the gear's Barrier 0.5% more a counted point (`INT_BARRIER`), and **2.5 Barrier a point of its own**
    (`EVEN_INT_BARRIER`, his “Fix the balance (Recommended)” of 26 Nov), only with some Barrier on the gear (his words of
    27 Nov). The second is most of it: a Mage's Barrier is about as big as her life.
  - The Glazier's Ring: his armour turned to Barrier, 1.5 a point (`uniques.gd armour_as_barrier`).
  - Guarding burned into gear: its old chance to block made Barrier, 10 a point.
  - TALENTS (`talents.gd`, lines 77 to 112): Ice Shell (Mage), +20% of life as Barrier. Warding Warp (Mage), each warp
    fills a quarter of it (`heroes/mage.gd`, line 516). Soul Ward (Warlock), a cursed one dying fills a tenth, up to half
    again past full (`heroes/warlock.gd`, line 898).
  - GUARDING IN FRONT (`hero.gd _boons`, line 1272; words.json `guard.shield` 0.1): each use of the move tops the Barrier up
    by 10% of his life (to 20% with Strength), at once, whatever the wait.
  - UNIQUES: Quickglass, the wait 1.5 s in place of 3 (`uniques.gd barrier_wait`, line 416; `tune.quick.wait`). The Decanter,
    a flask drunk fills it (line 439). Shatterglass bursts as it breaks; Shieldwall and Ice Shell do something as it breaks.
- **Who has one:** only the hero. No ally has life (the Golem, companions, spirits, decoys: nothing can harm them; see
  `docs/gameplay/seven_small_rule_changes.md`, part 1). No monster has a Barrier: Guarding on a monster is a shield.
- **How big it is**, worked from the level select's test heroes (`assets/loot/trials.json`, the game's own heroes made
  ready for each floor: level, attributes, gear), by the formulas above (a short script, by hand; nothing run in Godot).
  Every class's test hero wears a Velvet or Silk Sash, cloth, so every class has some:

| Floor | Hero level | Mage: life / Barrier | Mage in a cloth robe, gloves and sash: Barrier | Warrior: life / Barrier |
|---|---|---|---|---|
| 2 | 2 | 90 / 92 | 115 | 129 / 58 |
| 5 | 8 | 189 / 150 | 223 | 273 / 78 |
| 10 | 15 | 297 / 255 | 411 | 441 / 128 |
| 15 | 20 | 381 / 330 | 570 | 555 / 174 |
| 20 | 21 | 402 / 386 | 711 | 591 / 214 |

  At the top (`docs/tests/speed_tank_2026-11-26.txt`), the toughest builds carry 1767 to 1994 Barrier on 2142 to 2258 life.

### The bosses

Every boss is a run of acts: each has its length, then a short wait (`after`, rolled 0.9 to 1.15 times), and his big moves
each wait their own cooldown; while he is in reach the basic blow fills the time between (`act1/act1.gd` line 303,
`headsman.gd` 239, `chained.gd` 462; each boss's `ACTS`). The Warden is an ordinary monster's moves (`monster_moves.gd`).
**Blow every** below is his basic blow, over and over, while the hero stands in reach; **his blow** is its average after a
test Mage's armour (about 30% off at every floor, physical; elements are cut by resistances instead); **Barrier** the test
Mage's; **back before the next?** whether the 3 s wait and the fill give it back before his next blow.

| Floor | Boss | His basic blow | Blow every | His blow | Biggest move | Barrier | A blow takes | Back before the next? | Blows in a row to break it (test Mage / cloth Mage) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Warden | swing | 2.3 s | 13 | lockdown, 16 | 92 | 14% | no | 8 / 10 |
| 2 | Headsman | lunge | 1.9 s | 30 | vault, 53 | 92 | 32% | no | 4 / 4 |
| 3 | Chained One | lash (3 blows an act) | 1.3 s | 19 | ball, 32 | 125 | 16% | no | 7 / 9 |
| 4 | Ossuary Amalgamation | fan | 3.1 s | 26 | devour, 48 | 159 | 17% | 6% of it | 9 / 13 |
| 5 | Fleshmancer | shards (2 an act, from afar) | 1.8 s | 17 | rings, 35 | 150 | 11% | no | 10 / 14 |
| 6 | The Unfinished | slam | 3.2 s | 40 | stomp, 52 | 171 | 23% | 11% of it | 8 / 22 |
| 7 | Carrion Queen | rake | 2.2 s | 37 | dive, 59 | 189 | 20% | no | 6 / 8 |
| 8 | Cantor | strike | 2.7 s | 42 | rockfall, 42 | 199 | 21% | no | 5 / 8 |
| 9 | Hollow Stag | gore (and Twin's echo of it) | 2.3 s | 47 (95 with the echo) | charge, 71 | 215 | 22% (44% with the echo) | no | 5 / 8 |
| 10 | Drowned Eye | tentacle slams (2 or 3 arms) | about 2 s | 60 | the maw's snap, 151 | 255 | 24% | no | 5 / 7 |
| 11 | Crier | toll (from afar) | 4.6 s | 48 | proclaim, 64 | 260 | 19% | **yes, full** | **never** |
| 12 | Rat King | bite | 2.6 s | 55 | roll, 77 | 282 | 20% | no | 6 / 9 |
| 13 | Scraper | snap | 1.6 s | 66 | strip, 145 | 303 | 22% | no | 5 / 8 |
| 13 | Quill | stab (and Twin's echo of it) | 1.8 s | 56 (112 with the echo) | lines, 50 | 303 | 18% (37% with the echo) | no | 6 / 10 |
| 14 | Physician | rap | 2.7 s | 65 | operate, 129 | 309 | 21% | no | 5 / 9 |
| 15 | Censor | slash | 2.3 s | 72 | strike, 108 | 330 | 22% | no | 5 / 8 |
| 16 | Princess | lash | 2.5 s | 79 | leap, 79 | 352 | 22% | no | 5 / 8 |
| 17 | Prince | thrust | 2.3 s | 86 | dance, 121 | 360 | 24% | no | 5 / 8 |
| 18 | Queen | comb | 1.9 s | 93 | shatter, 150 | 369 | 25% | no | 4 / 8 |
| 19 | King | charge | 3.6 s | 106 | weight, 149 | 377 | 28% | **yes, full** | **never** |
| 20 | Moth | ghost wing (her moves begin and end on her 2.4 s wingbeat) | 4.5 s | 116 | eclipse, 151 | 386 | 30% | **yes, full** | **never** |
| End | Warped Wordsmith | the boar's charge, gore, stomp; his words | about 3.3 s | 215 | avalanche, 296 | 386 | 56% | 15% of it | 3 / 6 |

Notes to the table:
- **Twin** on a boss (the Hollow Stag, the Quill) brings each of its blows again 0.28 s later, whole (`monster.gd _twice`,
  `perils.gd _twin_step`; a boss's word at full share): each blow that lands is two. The first pass left the echo out;
  the shares above with it are this pass's.
- Floor 9's two side bosses (the Troll Chieftain, smash every 3.7 s; the Mist Wolf, bite every 2.1 s) are elites in the
  game's files, not bosses. The floors' bosses on an endless level are these same bosses, their blows grown with the
  level; the hero grows too, so the shares hold.
- The Drowned Eye: phase 1, two arms, each slamming every 3 to 4.5 s; phase 2, three arms with the water slams every 7 to
  9 s and his body's moves every 5 to 7 s; phase 3, his eye's gaze and slam 0.6 to 1.2 s apart after each, the siege's
  bolts every 2.6 s (`act1/colossus_fight.gd`, its head).
- The Warped Wordsmith: one move at a time, 0.45 to 0.95 s apart; after the boar's charges, WINDED 3.2 s; on foot, below
  half his life, SPENT 3 s after each meld (`act3/wsboss.gd`, its head; `assets/act3/wsboss.json`).
- **Frenzied** on a boss (floors 2 to 5's and others') brings his acts sooner as he is hurt, up to half again as fast near
  death (`monster.gd rage`, `frenzy`; words.json `frenzy.monster` 0.5). **Swift** on a boss shortens his waits by 30%.

### The rules now live that touch it

- **Attack speed** (his, now live: `Words.ATTACK_SPEED`): the hero's moves play faster. It does not touch the Barrier,
  except that a hero with Guarding in front uses his move more often, so tops the Barrier up more often.
- **Still slows actions only** (`Words.STILL_ACTIONS`, live): on a boss at half strength (`monster.gd time_of`; words.json
  `city.still.boss` 0.5): Still 40% makes his blows come 20% slower, a Time Bubble 30%. So today Stilling a boss **stretches
  his gaps past the 3 s wait**: the Cantor's 2.7 s becomes 3.4, the Amalgamation's 3.1 becomes 3.9. It makes what he says
  more so.
- **Chill slows feet only** (`Words.CHILL_FEET_ONLY`, live): it no longer slows a boss's wind-ups, so it changes none of
  the gaps above.

## Why it reads as he says

The table is a boss **standing in reach and striking every blow home**. Then, for 19 of the 22, the Barrier does break:
after 4 to 10 blows in a row. But nobody fights a boss that way: his rulebook makes a boss's fight long “from what you
dodge” (rulebook, “Bosses: long fights from what you dodge”, his yes of 23 Oct), and the bosses are built on openings of
about 3 s (the Wordsmith's Winded and Spent; the Moth's beat; the Crier's long toll; the King's charge).

So the blows that land come apart, and **a hero struck once every 4 s, or less often, never loses his Barrier to any boss
but the Warped Wordsmith**: each blow takes about a fifth of it, and the 3 s wait and the 2 s fill give all of it back before
the next one lands. The first pass slowed the refill; he turned that down (his defences must not get worse) and named the
answer himself: the blows are too small. A blow that takes a fifth of the Barrier is not felt however often it lands; a
blow that takes all of it and reaches his life is felt the first time.

## b. The new rule

1. **A boss's own blows are made harder, by a number of its own (the table in part c): ×2 to ×7.5.** HIS WORDS: “They need
   to hit harder”; “it needs to be substantial”.
2. **The number is set so that his ordinary blow, landing, takes all of a usual Barrier and a little more:** 1.1 times the
   Barrier of the game's own test Mage for that floor (`assets/loot/trials.json`, the level select's heroes: the Barrier a
   hero of that floor usually has), to the nearest half. FOLLOWS: his words, “substantial”, and “it maybe did a quarter of
   my barrier”. The plainest case, the Unfinished's fist slam, goes from a quarter of the Barrier to all of it and on into
   his life (×4.5, the least half-step that does it), and every boss's ordinary blow is set to land the same way. A number
   per boss, because one number for all does not hold: today one blow takes from 11% of a usual Barrier (the Fleshmancer's
   shard) to 56% (the Wordsmith's), so one number would leave some still unfelt and make others fell him at a blow; ×5 for
   all would kill a whole test Mage with the Headsman's flurry, the Drowned Eye's snap or any blow of the Wordsmith's.
3. **No one blow fells a hero who was whole.** Each number is held so that the boss's biggest single move, landing whole on
   that floor's test Mage at full Barrier and life, takes no more than four fifths of the two together (at the top of its
   roll, about nine tenths). Where the biggest move would take more, the biggest move sets the number, and the ordinary
   blow then takes most of a Barrier rather than all of it: the Headsman, the Ossuary Amalgamation, the Fleshmancer, the
   Drowned Eye, the Scraper, the Physician. FOLLOWS: “It doesn't need to be nothing but one-shots”; and a boss whose big
   marked moves already take a great part of him is not made unfair. Dodging stays the answer: the biggest blows are the
   marked ones.
4. **The Headsman: ×2, the least.** FOLLOWS: “the only boss I'm scared of is the headsman because he's a damage sponge and
   you have to fight him for so long”. His blows are already the biggest share of any floor's boss (a third of a usual
   Barrier at floor 2), and his flurry, three cuts inside a second and a half, would fell a whole test Mage at more than ×2
   (rule 3). So his blows grow least, and his fight stays feared for its length, not for one blow. His life is not changed
   (part c says how it stands beside the others').
5. **The Warden, floor 1's boss: ×2.** FOLLOWS: the gameplay rulebook, “The first dungeon is gentle”. ×2 makes his blow
   felt (a quarter of a usual Barrier) without making the first boss a wall (rule 2 would ask ×8).
6. **Which are bosses:** each floor's boss (the floors' files mark them `boss`: floors 1 to 20, floor 13's pair, the Warped
   Wordsmith) and floor 9's two side bosses (the Troll Chieftain, the Mist Wolf), on the story's floors and on the endless
   levels; known by kind, from the table (no other monster in the game is of these kinds). FOLLOWS: his card is about
   bosses; floor 9's two are his “side bosses” (his words of 13 Nov 2026: “I need two side bosses”).
7. **What grows: the boss's own blows.** Its blow in reach; what it throws, rolls, fires or brings down (the Unfinished's
   hurled block and its rockslide's boulders, the Cantor's rockfall, the Fleshmancer's shards and rings, the Moth's moves,
   the Wordsmith's melded words); the marks it lays that strike once as they land or pass; and the Drowned Eye's tentacles,
   whose every blow is his (`colossus.gd _handle`). FOLLOWS: his words are about the boss hitting.
8. **What does not grow (AS TODAY):**
   - **His adds**, monsters of their own: the Warden's dead, the Fleshmancer's raised, the Carrion Queen's flock called down,
     the Hollow Stag's fog wolves, the Crier's Hushed, the Physician's patients, the Queen's reflections (floor 18), and any
     other a boss calls up. Their blows are theirs.
   - **The floors' hazards**: traps, the place's own perils, and on floor 10 the siege's bolts (the cult's, raining while its
     pillars burn).
   - **Ground that hurts again and again**, even of a boss's laying: the Fleshmancer's fire stream and its burning lanes; the
     Carrion Queen's eclipse, her flock diving at him out of the dark (the pools of light are its answer); the Drowned Eye's
     bile pool; the burning letters the Crier's decree leaves (its roll, striking once, grows); the Rat King's swarm biting
     and his flood carrying him; the Physician's light; the Censor's ground; the Moth's settled dust; the Warped Wordsmith's
     clouds and fumes; and the melded words' grounds. FOLLOWS: only the boss's own blows grow; ground that bites every
     fraction of a second, made four or five times harder, would kill by standing in it, not by being struck.
   - **What a boss's words add**: Twin's echo of a blow (the Hollow Stag's, the Quill's: the blow is harder, its echo at
     today's harm); the poison and the burning a blow leaves; Leech's heal (what the blow would have taken today; else the
     Scraper and the Princess, both Leeching, would heal four or five times as much off him: his note of 9 Oct, “bosses with
     leech are very hard to kill for warrior.  Almost impossible.”); Mirroring's harm sent back (his own harm, not the
     boss's); a Volatile boss's blast as it dies; a melded word's after-blow. FOLLOWS: the words were weighed at today's
     blows, and each would multiply the rule.
9. **A blow landing after its boss has died** (what was still rolling as he fell) **is as today.** FOLLOWS: a fight won is
   won.
10. **Everything of his is as today:** the Barrier's size, its 3 s wait and its fill of half of it a second (`BARRIER_WAIT`,
    `BARRIER_FILL`), Quickglass, armour, dodge, resistances, Guarding in front, the Barrier talents, the flasks. HIS WORDS:
    “My defenses get worse to fight the boss?”.
11. **Ordinary monsters, elites, guardians, packs, the Bells, the altar rooms, the practice room: as today.** FOLLOWS.

## c. What it is worth

By a short script of the game's formulas (the test heroes' life, Barrier and armour; each boss's blow at the middle of its
roll, after a test hero's armour, about 30% off at every floor; nothing run in Godot). **The test Mage** is the level
select's (floor 6: Barrier 171, life 231); **the test Warrior** wears the same armour, with more life and a smaller Barrier
(floor 6: 85, life 315). "Barrier / life": what one blow, landing on him whole, takes from each. The Hollow Stag's and the
Quill's blows count Twin's echo (at today's harm). The Warden's are against the floor 2 test hero (none is made for floor 1).

| Floor | Boss | Today: his blow, share of a usual Barrier | Times harder | After: his blow on the test Mage (Barrier / life) | His biggest move, after, on the test Mage | The test Warrior: his blow | The test Warrior: his biggest |
|---|---|---|---|---|---|---|---|
| 1 | Warden | 13, 14% | **×2** | 25: 25 / 0 | lockdown 32: 32 / 0 | 25: 25 / 0 | 32: 32 / 0 |
| 2 | Headsman | 30, 32% | **×2** | 59: 59 / 0 | flurry (all three cuts) 142: 92 / 50 (55% of life) | 59: 58 / 1 (1% of life) | 142: 58 / 84 (65% of life) |
| 3 | Chained One | 19, 16% | **×6.5** | 127: 125 / 2 (1% of life) | ball 211: 125 / 86 (61% of life) | 127: 64 / 63 (32% of life) | 211: 64 / 147 (75% of life) |
| 4 | Ossuary Amalgamation | 26, 17% | **×5** | 132: 132 / 0 | devour 238: 159 / 79 (52% of life) | 132: 83 / 49 (22% of life) | 238: 83 / 155 (70% of life) |
| 5 | Fleshmancer | 17, 11% | **×7.5** | 124: 124 / 0 | rings 266: 150 / 116 (61% of life) | 124: 78 / 46 (17% of life) | 266: 78 / 188 (69% of life) |
| 6 | The Unfinished | 40, 23% | **×4.5** | 179: 171 / 8 (3% of life) | stomp 232: 171 / 61 (26% of life) | 179: 85 / 94 (30% of life) | 232: 85 / 147 (47% of life) |
| 7 | Carrion Queen | 37, 20% | **×5.5** | 203: 189 / 14 (6% of life) | dive 325: 189 / 136 (56% of life) | 203: 90 / 113 (33% of life) | 325: 90 / 235 (69% of life) |
| 8 | Cantor | 42, 21% | **×5** | 209: 199 / 10 (4% of life) | rockfall 209: 199 / 10 (4% of life) | 209: 100 / 109 (32% of life) | 209: 100 / 109 (32% of life) |
| 9 | Hollow Stag | 95, 44% | **×4** | 237: 215 / 22 (8% of life) | charge 356: 215 / 141 (52% of life) | 237: 115 / 122 (32% of life) | 356: 115 / 241 (62% of life) |
| 9 | Troll Chieftain (side) | 54, 25% | **×4.5** | 243: 215 / 28 (10% of life) | rush 278: 215 / 63 (23% of life) | 243: 115 / 128 (33% of life) | 278: 115 / 163 (42% of life) |
| 9 | Mist Wolf (side) | 34, 16% | **×7** | 235: 215 / 20 (8% of life) | lunge 330: 215 / 115 (42% of life) | 235: 115 / 120 (31% of life) | 330: 115 / 215 (55% of life) |
| 10 | Drowned Eye | 60, 24% | **×2.5** | 151: 151 / 0 | snap 377: 255 / 122 (41% of life) | 151: 128 / 23 (5% of life) | 377: 128 / 249 (56% of life) |
| 11 | Crier | 48, 19% | **×6** | 290: 260 / 30 (9% of life) | proclaim 387: 260 / 127 (39% of life) | 290: 133 / 157 (34% of life) | 387: 133 / 254 (56% of life) |
| 12 | Rat King | 55, 20% | **×5.5** | 303: 282 / 21 (6% of life) | roll 424: 282 / 142 (42% of life) | 303: 140 / 163 (34% of life) | 424: 140 / 284 (59% of life) |
| 13 | Scraper | 66, 22% | **×3.5** | 231: 231 / 0 | strip 509: 303 / 206 (58% of life) | 231: 148 / 83 (16% of life) | 509: 148 / 361 (70% of life) |
| 13 | Quill | 112, 37% | **×5** | 335: 303 / 32 (9% of life) | lines 302: 302 / 0 | 335: 148 / 187 (37% of life) | 302: 148 / 154 (30% of life) |
| 14 | Physician | 65, 21% | **×4** | 258: 258 / 0 | operate 517: 309 / 208 (57% of life) | 258: 166 / 92 (18% of life) | 517: 166 / 351 (67% of life) |
| 15 | Censor | 72, 22% | **×5** | 362: 330 / 32 (8% of life) | strike 542: 330 / 212 (56% of life) | 362: 174 / 188 (34% of life) | 542: 174 / 368 (66% of life) |
| 16 | Princess | 79, 22% | **×5** | 395: 352 / 43 (11% of life) | leap 395: 352 / 43 (11% of life) | 395: 182 / 213 (36% of life) | 395: 182 / 213 (36% of life) |
| 17 | Prince | 86, 24% | **×4.5** | 388: 360 / 28 (7% of life) | dance 543: 360 / 183 (46% of life) | 388: 190 / 198 (34% of life) | 543: 190 / 353 (60% of life) |
| 18 | Queen | 93, 25% | **×4** | 374: 369 / 5 (1% of life) | shatter 598: 369 / 229 (57% of life) | 374: 198 / 176 (30% of life) | 598: 198 / 400 (68% of life) |
| 19 | King | 106, 28% | **×4** | 425: 377 / 48 (12% of life) | weight 595: 377 / 218 (55% of life) | 425: 206 / 219 (37% of life) | 595: 206 / 389 (66% of life) |
| 20 | Moth | 116, 30% | **×3.5** | 407: 386 / 21 (5% of life) | eclipse 529: 386 / 143 (36% of life) | 407: 214 / 193 (33% of life) | 529: 214 / 315 (53% of life) |
| End | Warped Wordsmith | 215, 56% | **×2** | 430: 386 / 44 (11% of life) | avalanche 591: 386 / 205 (51% of life) | 430: 214 / 216 (37% of life) | 591: 214 / 377 (64% of life) |

### The heroes he asked about, floors 2, 10 and 20

That floor's boss; a full hero; one blow landing. "Mage in full cloth": the test Mage in a cloth robe, gloves and sash (her
Barrier half as big again, her armour the same).

| | Today: his blow | After: his blow | Today: his biggest | After: his biggest |
|---|---|---|---|---|
| **Floor 2, the Headsman** (×2) | | | | |
| Mage in full cloth (Barrier 115, life 90) | 30: a quarter of the Barrier | 59: half the Barrier | flurry, 71: 62% of the Barrier | 142: all the Barrier, 27 life (30%) |
| Warrior (Barrier 58, life 129) | 30: half the Barrier | 59: all the Barrier, 1 life | 71: all the Barrier, 13 life (10%) | 142: all the Barrier, 84 life (65%) |
| **Floor 10, the Drowned Eye** (×2.5) | | | | |
| Mage in full cloth (Barrier 411, life 297) | 60: 15% of the Barrier | 151: 37% of the Barrier | snap, 151: 37% of the Barrier | 377: 92% of the Barrier |
| Warrior (Barrier 128, life 441) | 60: half the Barrier | 151: all the Barrier, 23 life (5%) | 151: all the Barrier, 23 life (5%) | 377: all the Barrier, 249 life (56%) |
| **Floor 20, the Moth** (×3.5) | | | | |
| Mage in full cloth (Barrier 711, life 402) | 116: 16% of the Barrier | 407: 57% of the Barrier | eclipse, 151: 21% of the Barrier | 529: 74% of the Barrier |
| Warrior (Barrier 214, life 591) | 116: 54% of the Barrier | 407: all the Barrier, 193 life (33%) | 151: 71% of the Barrier | 529: all the Barrier, 315 life (53%) |

- **The Mage in full cloth** is the Barrier build: her Barrier, half as big again as a usual one, holds one blow of most
  bosses (two thirds of it gone), and the second, landing before it refills, breaks it and reaches her life. That is what
  her cloth buys, as it should: the rule makes a usual Barrier break, not hers at once.
- **The Warrior** has a small Barrier (his sash's) and much life: every landed blow now reaches his life: an ordinary blow
  about a third of it from floor 3 on (a sixth to a fifth where the biggest move set the number; the Drowned Eye's, a
  twentieth), a biggest move up to three quarters. His armour, dodge and life are as today.
- **Two ordinary blows landing within 3 s of each other** (before the Barrier starts to refill), on a whole test hero, Mage
  or Warrior: on floors 1 and 2 he keeps most of his life; on floors 3 to 14, a fifth of it or less at most bosses (a sixth
  to most of it where the biggest move set the number: the Amalgamation, the Fleshmancer, the Drowned Eye, the Scraper, the
  Physician), and the Quill (its Twin echo) fells him; on floors 15 to 20 and against the Wordsmith they fell him or leave
  him a few points. Standing in a boss's reach is no longer safe; stepping out between blows, dodging, or a flask between
  them is the answer. Never one blow on a whole hero. HIS WORDS: “substantial”; “It doesn't need to be nothing but
  one-shots”.

### The quarry's rock boss, the plainest case

**The Unfinished** (floor 6, the Quarry, “The Unfinished Cut”: the stone colossus half-carved out of the quarry's far wall;
his “biggest slowest boss”: its fist slam once every 3.2 s in reach, wound up 1.2 s, its walk 0.9 tiles a second). Its slam today: 40 after a test Mage's
armour, **23% of her Barrier (171)**: his “maybe did a quarter of my barrier”, to the number. After, ×4.5:

| One blow, landing | Test Mage (Barrier 171, life 231) | Mage in full cloth (261, 231) | Test Warrior (85, 315) |
|---|---|---|---|
| Fist slam, its ordinary blow (×1): today 40 | 179: all the Barrier, 8 life | 179: 68% of the Barrier | 179: all the Barrier, 94 life (30%) |
| Hurled block (×1.2): today 48 | 214: all the Barrier, 43 life (19%) | 214: 82% of the Barrier | 214: all the Barrier, 129 life (41%) |
| Stomp (×1.3), its biggest: today 52 | 232: all the Barrier, 61 life (26%) | 232: 89% of the Barrier | 232: all the Barrier, 147 life (47%) |
| A rockslide boulder (×0.9): today 36 | 161: 94% of the Barrier | 161: 62% of the Barrier | 161: all the Barrier, 76 life (24%) |

Two slams landing in a row (3.2 s apart: a tenth of the Barrier back between) leave the test Mage 62 of her 231 life, the
Mage in full cloth 161, the Warrior 51 of his 315. Today it takes 8 slams in a row to break the test Mage's Barrier, 22 the cloth Mage's (part a).

### The Headsman

**His blows: ×2, the least of any boss** (rule 4): his lunge takes about two thirds of a usual Barrier at floor 2 (59 of
92), his vault all of it and a little life, his whole flurry the Barrier and half her life. Of all the bosses he grows least.

**His life, beside the others'** (the floors' files): the Headsman 2002 at floor 2; the Warden 420 (floor 1); the Chained One
2025 (floor 3); the Ossuary Amalgamation 2585 (floor 4); the Fleshmancer 5577 (floor 5, a lair boss); the Unfinished 4320
(floor 6); the Carrion Queen 2142 (floor 7). Reckoned roughly in swings of the test Warrior's own sword at each floor (its
damage alone, without Strength or words): the Headsman about 180, the Chained One about 160, the Amalgamation about 180, the
Unfinished about 230, the Carrion Queen about 100, the Warden about 40 (with the floor 2 sword). So the Headsman takes about as long as the next two
floors' bosses, at a level where the hero has the fewest words and talents, and five times the Warden just before him: his
“damage sponge”. This card leaves his life as it is: the design does not need it changed (his blows grow least; his fight
grows no longer). Worth his look another day, as a card of its own, if it still feels long: his life, not his blows.

### Hardcore, the endless levels, the Warped Wordsmith

- **Hardcore**: the same numbers as Normal; a death there loses the hero, so rule 3 (no one blow fells a whole hero) is what
  keeps a boss fair in it. Two blows landing back to back can now end a Hardcore hero; that is the dodge the fight asks.
- **The endless levels' bosses**: the same bosses with the same numbers; their blows grow with the level as every
  monster's do (as strong as the level's depth, and 10% more for each endless level before it: `main.gd endless_strength`),
  and the hero's Barrier and life grow with him. Every endless level is Hardcore (his pick of 20 Oct). Words laid on them at the Rim's gate (Twin, poison,
  Leech) are as today on a boss by rule 8, so no laid word multiplies the rule.
- **The Warped Wordsmith**: ×2. Today his blows are the biggest of all (56% of a usual Barrier at floor 20; his avalanche
  77%); after, his ordinary blow takes all of a floor 20 test Mage's Barrier (386) and 44 of her life, his avalanche the
  Barrier and half her life (205), a Warrior's Barrier and two thirds of his life. His clouds and fumes, as today (rule 8).
- **Floor 9's side bosses**: the Troll Chieftain ×4.5 (his club smash, his ordinary blow, the Barrier and a tenth of a Mage's
  life; his bull rush, a quarter of it); the Mist Wolf ×7 (her bite the Barrier and a little; her lunge two fifths of a
  Mage's life). Both fought as bosses (rule 6).

### What else it touches

- **Uniques and talents that answer a big blow** are worth more against a boss: the Unbowed (no blow more than a share of
  his life), the Moth's Wing and the Standing Stone (less from every hit), Guarding in front's shield, Ice Shell, Warding
  Warp, the Decanter, Shatterglass. None is changed.
- **Lightning bosses** (the Chained One, the Amalgamation, the Carrion Queen, the Cantor): a blow landing while he is still
  shocked by an earlier one is a fifth harder, as today; he is then no longer whole, so rule 3 is not broken by it.
- **The tank builds** (Barrier about 1800, armour taking 70%): a boss's blow now takes an eighth to a sixth of their Barrier; still
  many blows to break it. Their build, as today.
- **Allies and monsters**: none has a Barrier; nothing changes for them.

## d. What Build does

All behind one switch; with it off, everything as today.

- **`hero.gd`**, beside `BARRIER_WAIT` (line 260):
  - `const BOSS_HIT_HARDER := false`.
  - `const BOSS_HIT := {"warden": 2.0, "headsman": 2.0, "chained": 6.5, "amalgam": 5.0, "fleshmancer": 7.5, "unfinished":
    4.5, "queen": 5.5, "cantor": 5.0, "stag": 4.0, "warchief": 4.5, "mistwolf": 7.0, "eye": 2.5, "crier": 6.0, "ratking":
    5.5, "scraper": 3.5, "quill": 5.0, "physician": 4.0, "censor": 5.0, "princess": 5.0, "prince": 4.5, "gqueen": 4.0,
    "gking": 4.0, "moth": 3.5, "wsboss": 2.0}` (by kind, as the floors' `monsters.json` name them).
  - `var harder_off := false`: set true around a hurt that is not the boss's own blow (rule 8), by whoever calls it.
  - `func _boss_hard(src) -> float`: 1.0 unless the switch is on, `harder_off` is false, and `_blow_src(src)` (the monster
    whose own blow, mark or shot it is) is alive and of a kind in `BOSS_HIT`; then its number.
  - In `hurt_by` (line 2297): `var hard := _boss_hard(src)`, and the blow multiplied by it once it is whole: after
    `dmg *= foe.harder(...)`, before `dmg = maxf(1.0, roundf(dmg))` (so his armour, resistances, wards, Guarding's shield,
    the Unbowed and the Barrier all meet the harder blow, as they would any blow). What the blow leaves is worked from it
    divided by `hard` (the blow as it would be today): the poison (`poison_dps`, line 2475), the burning (`burn_dps`, line
    2483), the melded word's after-blow (`foe.after_blow`, line 2492), Leech's heal (line 2496).
- **`monster.gd _twice`** (line 951) and **`perils.gd _twin_step`**: Twin's echo with `hero.harder_off = true` around it.
- **`perils.gd _hurt`** (line 70): one more argument, `tick := false`; true sets `harder_off` around its `hurt_by`. The marks'
  files pass `tick` for the ground of rule 8: the Fleshmancer's fire stream and burning lanes (`act1/marks.gd`), the
  Carrion Queen's eclipse dives (`act1/queen_marks.gd`), the Crier's decree's burning letters (`act2/crier_marks.gd`), the
  Rat King's swarm and flood (`act2/rk_marks.gd`), the Physician's light (`act2/ph_marks.gd`), the Censor's ground
  (`act2/censor_marks.gd`), the Moth's settled dust (`act3/marks20.gd` / `moth_marks.gd`), the Wordsmith's clouds and fumes
  (`act3/ws_marks.gd`: `cloud`, `blight`, `fumes`). Build reads each boss's marks for any other mark that hurts again and
  again while he stays in it, and passes `tick` for it too.
- **`foe_words.gd _hurt_from`** (line 423, a melded word's ground): `harder_off` around it.
- **`act1/colossus.gd _handle`** (line 208): the fight's hurts `by` "pool" (the bile pool) and "rain" (the siege's bolts)
  with `harder_off`; the rest (slam, wave, crash, scrape, snap, gaze, eye, bile) are the Eye's and grow.
- Already as today with no change: Mirroring's harm back (`monster.gd`, line 1474, no monster behind it), a Volatile boss's
  blast (`perils.warn`, no monster behind it), adds (monsters of their own kinds), traps.
- **The checks that hold today's numbers**: with the switch off nothing changes, so only what `hurt_by` touches is run once:
  `--only=defence` (`check_defence.gd`), `--only=dmg` (`check_dmg.gd`).
- **A check to add, in a file of its own**: `check_boss_hit.gd`, `--only=bosshit`. No fight played: a test Mage of floor 6
  (dodge and block nothing, a fixed roll), blows given to her straight through `hurt_by` / `harm_hero` / `perils._hurt`:
  1. Switch off: the Unfinished's slam takes what it takes today (its roll less her armour).
  2. Switch on: the Unfinished's slam takes 4.5 times that; a rockslide boulder (its mark, `blow_by` the Unfinished) 4.5
     times; a Cultist's blow on the same floor as today; the Fleshmancer's fire stream (a tick) as today; the Hollow Stag's
     gore 4 times and its Twin echo as today; the Scraper's Leech heals what the blow would have taken today; the
     Fleshmancer's poison as today's; a mark landing after its boss died as today; the Troll Chieftain's smash 4.5 times;
     the Drowned Eye's snap 2.5 times and his bile pool as today.
  3. Switch on: after a boss's blow the Barrier waits 3 s and fills half of itself a second, as today (Quickglass 1.5 s).
  4. Rule 3, by the table: for each kind in `BOSS_HIT`, its kind's damage at the middle of its roll times its biggest move's
     share times its number, after that floor's test Mage's armour, is no more than four fifths of her Barrier and life
     (the numbers of part c, held against the game's own files: a boss's damage changed later shows here).
- No other file changes. The texts: none of the game's cards or lines tells a boss's damage, so no text changes.

## e. Art and Sound

Nothing new. A bigger blow already shows and sounds bigger by what is in the game: his flash, the screen kicked by the
size of the blow (`hero.gd`, at most 5), the Barrier's look breaking (round his life globe, its line over his life: his yes
of 27 Nov), Shatterglass's burst, his hurt cry. No picture is needed before it goes live: nothing changes how the game looks
(PICTURES FIRST does not apply).

---

## The choice for him

None. The rule is his own answer (“They need to hit harder”), set to his words (“substantial”; “It doesn't need to be nothing
but one-shots”; the Headsman feared for his length, not his blows). He is asked only his yes, and told as news:
- the numbers, boss by boss (×2 to ×7.5; the Unfinished ×4.5, the Headsman ×2);
- one blow never fells a whole hero, but two landing back to back can;
- his adds, the ground that keeps hurting and what the bosses' words add stay as today;
- the Headsman's life is left alone; worth his look another day, on a card of its own, if his fight still feels long.

## The line proposed for his rulebook

Not written into `docs/gameplay/RULEBOOK.md`: it is his. Proposed, for his yes, once the switch is on, after “Bosses: long
fights from what you dodge”:

> **A boss's blow is felt.** A boss's own blow that lands takes all of a usual Barrier and reaches your life; its biggest
> moves take more. No single blow fells a hero who was whole, but two in a row can: dodge them. Its adds, the ground it
> leaves burning and what its words add hit as hard as before. Your Barrier refills as it always has.

---

## How this was checked

- THE CARD AND HIS WORDS: as the brief and the main chat give them, with their days and times; the card's title is the
  page's.
- THE CODE, read at `main` ecb4f773; nothing was run (a Build agent had the machine). Read for this pass, beside what the
  first pass read for part a (commit f00b21b5: the Barrier's files, every boss's `ACTS` and head, the tables): `hero.gd` (`hurt_by` whole, `_blow_src`, `blow_by`, `_through_barrier`, the refill), `monster.gd`
  (`setup` and the endless strength, `_roll`, `harm_hero`, `_twice`, `twin`, Mirroring's harm back, the death's Volatile
  blast, Splitting and Reaping never on a boss), `perils.gd` (`_hurt`, `_twin_step`, `_twin_mark`), `monsters.gd` (shots'
  `blow_by`), `foe_words.gd _hurt_from`, `act1/act1.gd` (`blow`, `peril`), `act1/colossus.gd _handle` and
  `colossus_fight.gd` (`HURTS`, the pool's tick), `main.gd endless_strength`; the heads and `ACTS` of `headsman.gd`,
  `chained.gd`, `fleshmancer.gd` (its rings: one ring strikes a hero once), `act1/unfinished.gd`, `qgolem.gd` (the quarry's
  golems, not its boss), `act1/warchief.gd`, `act1/mistwolf.gd`, `act1/queen.gd`, `act1/cantor.gd`, `act1/stag.gd`,
  `act2/crier.gd`, `act2/ratking.gd`, `act2/scraper.gd`, `act2/quill.gd`, `act2/physician.gd`, `act2/censor.gd`,
  `act3/princess.gd`, `prince.gd`, `gqueen.gd`, `gking.gd`, `moth.gd`, `wsboss.gd`; every floor's `monsters.json` (each
  boss's damage, life and words; that no other monster is of a boss's kind); `assets/loot/trials.json`; the gameplay
  rulebook (bosses, the first dungeon, endless, Hardcore).
- THE QUARRY'S ROCK BOSS: floor 6 is the Quarry; its boss is the Unfinished, “a stone colossus the cult half-carved out of
  the quarry wall” (`act1/unfinished.gd`, its head), the slowest of the bosses in reach (3.2 s) and the slowest on its feet
  (0.9 tiles a second). The Quarry Golems on the same floor are its monsters, not a boss. Its slam: 23% of the test Mage's
  Barrier, his “quarter”.
- THE SUMS by a short script of the formulas (the first pass's, its paths brought to this worktree; each boss's ordinary
  blow and biggest move as the first pass found them, the Headsman's whole flurry and Twin's echo added): not the game run.
  Simplified: every blow taken as physical (cut by armour; an element's is cut by resistance instead), each at the middle of
  its roll, dodge and block left out, the test heroes as the level select makes them.
- Wanted before a yes on balance, once built: the check above, and a boss fight or two (the Unfinished, the Headsman)
  played by the autopilot with the switch on.
