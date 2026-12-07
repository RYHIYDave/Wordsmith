# Bosses and the Barrier: bosses hit harder

The Design lane's answer to the card `let-bosses-attack-again-before-the-barrier-refil`, third pass, 1 Dec 2026. ONE doc:
what the Barrier and the bosses do today, the new rule with every number set boss by boss, what it does to each hero, what
Build does. No code is changed by it; nothing below is in the game until he has said yes and Build has built it. The game
is the Godot game (`godot/`), read at `main` ecb4f773.

**The third pass** (after Build's test run, `build/let-bosses-attack-again-before-the-barrier-refil` a76df2b6): the second
pass counted every blow as plain, cut by about 30% of armour, and each boss by its biggest move alone. Nine bosses' blows are
Flame, Lightning or Frost, cut instead by resistance, which the test heroes mostly lack: with the second pass's numbers one
move could fell a whole test hero (Build's figures: the Headsman's flurry, and the Chained One's, the Fleshmancer's, the
Carrion Queen's and the Censor's biggest moves, 101% to 111% of a whole test Mage). And many moves are several blows (the Chained One's lash is three; the Crier's toll
five; the Prince's midnight twelve): counted whole, a number of their own for each boss would have to fall to ×1 to ×2, and
no ordinary blow would be felt. So this pass counts each boss's element and armour as the game's `hurt_by` works them, every
move of several blows boss by boss, against all six test heroes, and adds two lines to the rule (rules 3a and 3b): **a harder
blow never takes more than three fifths of a whole hero**, and **after a harder blow, a boss's blows for the next 2.5 s land
as today**. The table (part c) and Build's part (part d) are new; what changed from the second pass is marked.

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

Each line of the rule is marked HIS WORDS, FOLLOWS (from his words, with the reason), or AS TODAY. One thing is left for
him to choose, the Chained One's life (end of this doc); the rest asks only his yes.

**Later, 1 Dec 2026, his words**: “There is no need to do anything to the quarry boss since it's getting redone” and “And the
headsman is fine, he just has too much health”. So **the Headsman and the Unfinished are ×1, as today** (part d's `BOSS_HIT`;
the Headsman only part f's life), their choice (rule 4) and their sample of part g are dropped, and the sample of part g is the
Chained One alone (his pick, “The Chained One (Recommended)”). **The other bosses' numbers below wait for his yes to the
film of the Chained One** (part g). What is marked DROPPED below is kept for the record.

**Later still, 1 Dec 2026, his words**: “Then balance him.  Take damage speed and life into account and balance him.  It’s not a
giant blanket “triple their damage” “halve their life”.  Balance it”, “Put the headsman back into the pool to be balanced
properly”, and “And look at each boss and what they should be in terms of those metrics.” So **part h gives every boss a
profile** (speed, damage, life, by what he is) and targets to tune him to in real fights. **Part f's 561 is withdrawn**; part
g's numbers for the Chained One are a starting point for tuning, not final; rule 2's blanket (every basic blow to a full Barrier,
×1.25 to ×7) is withdrawn, and each boss's blow multiplier is one of his levers. Where part h and the parts above differ, part h
stands.

## The short of it

| | |
|---|---|
| Why the Barrier holds today | A boss's blow takes a fifth to a third of a usual Barrier (the quarry's rock boss, the Unfinished: **23%**, his “quarter”). The Barrier refills 3 s after the last harm and is full 2 s later, so a boss's blows, landing a few seconds apart, never break it. |
| The new rule | **Every boss's own blows are made harder, each boss by a number of its own (×1.25 to ×7), so that a blow that lands takes all of a usual Barrier and reaches his life. No harder blow takes more than three fifths of a hero who was whole, and after one lands the boss's blows for the next 2.5 s land as today: no one move can fell a hero who was whole.** The Barrier, its wait and its fill, Quickglass and everything else of his: as today. |
| The quarry's rock boss | DROPPED at his word (it is being redone): ×1, as today. As written: the Unfinished, ×4.5. Its fist slam takes all of a usual Barrier at floor 6 (171) and goes on into his life; its stomp, all of it and a quarter of his life. Today the slam takes a quarter of the Barrier. |
| The Headsman | **Back in the pool, at his word** (“Put the headsman back into the pool to be balanced properly”): part f's 561 is WITHDRAWN; his profile is part h's QUICK (his words: “he should be faster, deal more damage, but have less life”), tuned second, after the Chained One. Before that: ×1, as today, at his word (“And the headsman is fine, he just has too much health”); as written, DROPPED: ×1.25, the least of any boss. His blows are Flame, which the floor 2 heroes have little or nothing against: they already take the most of any floor's boss (his lunge 45% of a usual Barrier), and his flurry, three cuts, already takes up to 71% of a whole floor 2 Ranger. |
| Short of the aim | Seven bosses' ordinary blows take most of a usual Barrier, not all of it, because a move of several blows (at today's harm after its first) holds their number down: the Chained One, the Mist Wolf, the Crier, the Moth (86% to 93% of it); the Drowned Eye (59%), the Cantor (37%) and the Headsman (56%) much less. Part c says which move. |
| What stays as today | His adds, the floors' hazards, ground that hurts again and again (pools, streams, swarms, floods, clouds), and what a boss's words add (Twin's echo, poison and burning, Leech's heal, Mirroring, a Volatile boss's blast), and the Cantor's copies. Only the boss's own blows grow. |
| For him | A yes to part h's plan, and one question on his rulebook (may a boss's life go up: the giants'?) (end of this doc). The Chained One's life is no longer a choice: it is tuned (his “Then balance him”). Then a film of each kind's first boss for his yes. Two switches, `BOSS_HIT_HARDER` and `BOSS_FEAR`, off until then. |
| Every boss's profile (part h) | **His “Balance it”**: each boss set on speed (moves to dodge a minute, warnings), damage (a landed blow, as a share of a usual hero) and life (a good player's fight), by what he is: QUICK (the Headsman's kind: faster, harder, less life), GIANT (the Unfinished's: slow, crushing, a long fight), BRUISER, CASTER, SWARM-CALLER; the Warden gentle, the Warped Wordsmith the finale. Targets for each, today against them, the levers named; numbers set by tuning in a fight run Build builds. Furthest off: the side bosses, the King, the Carrion Queen, the Hollow Stag, the Fleshmancer, the Drowned Eye, the Rat King, the Headsman. Order: the Chained One, the Headsman, then each kind's first, then floor by floor; the Unfinished at its redo. |
| The Chained One, tuned (part i) | Tuned in the fight run to his BRUISER targets, all his levers together: 18 moves a minute begun, every warning 0.6 to 0.7 s but the hook's blow waiting (0.42) and a chain torn loose (0.80, as today); a good player struck 4.3 times a minute (the Brawler 11.7, the rest 2.8), his fight 47 s; a careless one falls 1.3 times; his basic blow 16% of a hero, the ball 23% (of 32%); worst 53%. Life ×0.6 (1215), blows ×1.35; the whirl chains nothing on. `BOSS_FEAR` OFF; a film for his yes next. |
| The Headsman, tuned (part j) | Tuned in the fight run to his QUICK targets: a good player dodges 28 moves a minute (18 today), every warning 0.55 to 0.60 s; struck 7.7 times a minute (the Brawler 16.6, the other five about 5), one flask, his fight 34 s (83 today); a careless one falls 1.8 times (3.8); his lunge 27% of a hero, his vault about 44%. Life ×0.32 (641), blows ×1.2, walk ×1.6; his flurry and vault only on a hero far enough off for them to reach, and they seldom are in a close fight (for Art or Build). His entry acts at once (`BOSS_FEAR` on): on its branch only; a film for his yes next. |
| The Hollow Stag, tuned (part k) | Tuned in the fight run to his QUICK targets and his playtest (“Could be slightly more, maybe 25%.  I don't think he did any damage to me.”): his circle as it is; life ×1.25 (7245), blows ×2.6 (his gore 22% of a hero, from 10%), the charge on a gore; a good player dodges 26 moves a minute (14 today), warnings 0.55 to 0.57 s; struck 6.3 times a minute (the Brawler 16.3, the other five 4.3); a careless one falls 1.5 times (none today), 3.2 with his file's words. His own switch (`LIVE`) OFF; a film for his yes. |
| The Drowned Eye, tuned (part l) | Tuned in the fight run to his GIANT targets and his playtest (“blew through the swamp boss with only using the big golem shot”): blows ×2 (his slam 23% of a hero, from 12%; the snap 37%), his slams, his eye's slam and his gazes warned 1.2 s (0.9), his tentacles' pace held (his “The tentacles hit too often.”); a good player struck 1.6 times a minute, a careless one falls 2.6 times (1.4 today). His life held: the fight run reads his three bars as a fight of three to six minutes for the test heroes (part h counted one); for Design. The Warlock's bolts do not reach his tentacles in the fight run (for Build). His own switch (`LIVE`) OFF; a film for his yes. |
| The Ossuary Amalgamation, tuned (part m) | Tuned in the fight run to its GIANT targets and his “he is not intimidating at all”: blows ×2.3 (its fan 32% of a hero, from 14%; devour 38%), its fan, devour and the floor's arms warned 1.2 to 1.3 s (0.6 to 1.0), its big moves sooner again, life ×1.07 (3596); a good player struck 1.2 times a minute (3.1 today), his fight 77 s; a careless one falls 0.2 times (none today). Its own switch (`LIVE`) OFF; a film for his yes. |
| The Fleshmancer, tuned (part n) | Tuned in the fight run to his CASTER targets and his outline (“spells fill the room and must be dodged”): his waits all but gone, his rings and his fire quicker and more often (warned 0.86 and 0.85 s, from 1.71 and 1.07; every 5 and 6 s, from 9 and 15), his shards at today's clock; blows ×2 (his shards 9% of a hero, from 4%; his rings at most 24%), his fire as today; life ×0.32 (1785): a good fight 44 s (111 today); a good player struck 3.8 times a minute (3.2 today, most of it his fire). His own switch (`LIVE`) ON, at his yes to the film (5 Dec 2026: “Both (Recommended)”). |
| The Warden, tuned (part o) | Tuned in the fight run to his GENTLE targets and his rulebook's “The first dungeon is gentle”: **made gentler than today** (the run finds his swing 20% of a floor 1 hero, a good player drinking two flasks, a careless one falling): blows ×0.45 (his swing 9%, his lockdown 15%, from 27%), with no breath; his swing warned 0.93 s (0.70), his lockdown 1.0 (1.2); his dead later and rarer; life ×0.36 (151): a good fight 26 s (66 today). His own switch (`LIVE`) ON, at his yes to the film (5 Dec 2026: “Both (Recommended)”). |
| Faster and relentless (part g) | His “fear problem”: the Chained One (floor 3) as the sample, behind `BOSS_FEAR`, off. Twice the moves to dodge (one every 1.5 to 2 s), his moves a third faster, his hook chained on when the hero steps away, pressing, warned less; his blows weighed again with the pace (×3 → ×1.25). A careless player takes never more than twice today's harm; a good one is struck by one warned move in five (today almost none). His life (2025, a fight as long as the Headsman's was) is his choice. A film of him for his yes before the rest. |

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
- **Corrected in the third pass.** This table counts every blow as plain, cut by about 30% of armour. Nine bosses' blows
  are not plain (`monster.gd element`: the first of Flame, Frost and Lightning among its words, else its kind's own): the
  Headsman and the Fleshmancer, Flame; the Chained One, the Amalgamation, the Carrion Queen and floor 8's first Cantor,
  Lightning; the Drowned Eye, Flame (floor 10's second, Frost); the Censor, Flame; floor 19's first King, Frost. These are cut
  by his resistance instead (`hero.gd hurt_by`, `resist`), and the test Mage has none to Flame and Lightning and a little to
  Frost: their blows land whole. The Headsman's lunge takes 41 of her 92 (45%), not 30; the Chained One's lash 36 (29%), not
  19; the Drowned Eye's arm 86 (34%), not 60; the Censor's slash 104 (32%), not 72; the Carrion Queen's rake 51 (27%), not
  37; the Fleshmancer's shard 23 (15%); the Cantor's strike 58 (29%). The King's (Frost) is a little less: 94 (25%). Part c's
  "today" column has every boss's own figure; the gaps and the rest of this table stand.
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

1. **A boss's own blows are made harder, by a number of its own (the table in part c): ×1.25 to ×7.** HIS WORDS: “They need
   to hit harder”; “it needs to be substantial”.
2. **The number is set so that his ordinary blow, landing, takes all of a usual Barrier and a little more:** 1.1 times the
   Barrier of the game's own test Mage for that floor (`assets/loot/trials.json`, the level select's heroes: the Barrier a
   hero of that floor usually has), after her armour or her resistance to the boss's element, to the nearest half, where
   rule 3 lets it. FOLLOWS: his words, “substantial”, and “it maybe did a quarter of my barrier”. The plainest case, the
   Unfinished's fist slam, goes from a quarter of the Barrier to all of it and on into his life (×4.5, the least half-step
   that does it), and every boss's ordinary blow is set to land the same way. A number per boss, because one number for all
   does not hold: today one blow takes from 15% of a usual Barrier (the Fleshmancer's shard) to 56% (the Wordsmith's), so one
   number would leave some still unfelt and make others fell him at a blow.
3. **No one move fells a hero who was whole.** Three lines make it so:
   - **a. No harder blow takes more than three fifths of him whole** (his Barrier and his life at their most, together). A
     blow that would, takes three fifths, or what it takes today if that is more. FOLLOWS: “It doesn't need to be nothing but
     one-shots”. It holds for every hero, not the test heroes alone: a hero of little life and no Barrier, a hero on an
     endless level, a build the test heroes are not. It touches the biggest marked moves (the Drowned Eye's snap, the
     Scraper's strip, the Queen's hurled glass, the Physician's operation, the Wordsmith's avalanche) and, at the top of their
     roll, some ordinary blows on the heroes of least Barrier and life (the test Warrior and Ranger); a boss's ordinary blow
     at the middle of its roll on the test Mage is under it, at every floor.
   - **b. After a harder blow lands, the boss's blows for the next 2.5 s land as today.** One harder blow to a move: a move
     of several blows (the Headsman's flurry, the Chained One's lash and its crack, the Mist Wolf's three rakes, the Cantor's
     strike and its echo, the Crier's tolls, the Drowned Eye's hook and the snap it drags him into, the Moth's phantoms, the
     Wordsmith's three rings) strikes once harder and the rest as today; the longest such moves (the lash, its crack 2.1 s
     after its first lash; the Crier's five tolls, 2.1 s from the first to the last) are inside 2.5 s. A boss that strikes oftener than that (the Scraper's snap every 1.6 s, the
     Headsman's lunge every 1.9 s) lands a harder blow every other time. FOLLOWS: counted whole, moves of three to twelve
     blows would hold their bosses to ×1 to ×2 (part c), and his ordinary blow would not be felt; and a dodge missed in the
     middle of a flurry must not end him.
   - **c. Each number is held** so that no move of the boss, landing whole on any of that floor's six test heroes (trials.json:
     Warrior, Ranger, Mage, Warlock, Tinkerer, Brawler) at full Barrier and life, at the top of its roll, takes more than four
     fifths of the two together. "Landing whole": every blow of it that can land on one hero who stands where he is (or is
     caught, hooked, dragged or chased), within its first 1.5 s; Twin's echo of each that does not throw him off the spot;
     Lightning's fifth more for each blow after the first (he is shocked). A move that goes on longer (the Crier's five tolls,
     the Prince's twelve chimes, the Chained One's whirling chains, the Mist Wolf's cloud) is a pattern to step out of,
     counted for its first 1.5 s, as ground is (rule 8). The Headsman's flurry is counted all three cuts (they fall in three
     places, 1.3 round each: a hero standing takes one at most; one stepping across them can take two, and one running
     across them at his full pace, 4.6 tiles a second, all three).
   Where rule 3 holds a number below rule 2's, the ordinary blow takes most of a usual Barrier rather than all of it: part c
   names the move that holds it.
4. **DROPPED at his word, 1 Dec 2026** (“And the headsman is fine, he just has too much health”): **the Headsman ×1, as
   today**; his life is part f's. As written: **The Headsman: ×1.25, the least, unless his flurry is made lighter (his
   choice, end of this doc).** FOLLOWS: “the only
   boss I'm scared of is the headsman because he's a damage sponge and you have to fight him for so long”. His blows are
   Flame, and the floor 2 heroes have little or none against it: his lunge already takes 45% of a usual Barrier, the most of
   any floor's boss, and his flurry already takes up to 71% of a whole floor 2 Ranger (148 life, no Barrier) at the top of
   its roll; Build's test fight saw his blows break the test Mage's Barrier four times in 55 s today. His flurry is what
   holds him: at ×1.25 it takes 78% of that Ranger. His life is not changed (part c says how it stands beside the others').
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
   - **The Cantor's copies** (his move rung out again by the two echoes of him he tears away: `cantor:copy`). FOLLOWS: they
     are echoes of him, as Twin's is; and on floor 8's second Cantor (Power, Twin) the copies of his shout, out and back,
     with Twin's echo of each, already take up to 86% of a whole floor 8 Ranger today, if every one lands.
9. **A blow landing after its boss has died** (what was still rolling as he fell) **is as today.** FOLLOWS: a fight won is
   won.
10. **Everything of his is as today:** the Barrier's size, its 3 s wait and its fill of half of it a second (`BARRIER_WAIT`,
    `BARRIER_FILL`), Quickglass, armour, dodge, resistances, Guarding in front, the Barrier talents, the flasks. HIS WORDS:
    “My defenses get worse to fight the boss?”.
11. **Ordinary monsters, elites, guardians, packs, the Bells, the altar rooms, the practice room: as today.** FOLLOWS.

## c. What it is worth

By a short script of the game's formulas (nothing run in Godot): the six test heroes of each floor worked from `assets/loot/trials.json` as `loot.gd derive` makes them (life, Barrier, armour, resistances; the floor 2 and 6 Mage and Warrior agree with Build's run to the point); each boss's blow from its floor's `monsters.json` (its roll, its words); each blow cut as `hero.gd hurt_by` cuts it: a plain one by his armour (`armour_cut`, the floor's depth), a Flame or Frost one by his resistance to it, a Lightning one by his resistance to Lightning, and a fifth more while he is shocked. Each boss's moves read from its own file (its `ACTS` and what each lays; the list is in the script, `bh3/hard3.py` in the Design lane's scratchpad). **The test Mage** is the level select's (floor 6: Barrier 171, life 231, armour 60, nothing against Flame or Lightning); **the test Warrior** wears the same armour, with more life and a smaller Barrier (floor 6: 85, life 315). "Barrier / life": what one blow, landing on him whole at the middle of its roll, takes from each; Twin's echo, at today's harm, comes 0.28 s after it and is not in these columns. The Warden's are against the floor 2 test heroes (none is made for floor 1).

The last column is the move that comes nearest four fifths of a whole hero (rule 3c), at the top of its roll, on the test hero it hurts most of the six, the first blow harder and the rest as today (rule 3b), each harder blow no more than three fifths of him whole (rule 3a); today's figure beside it. **Holds it**: that move holds the number below rule 2's (the number rule 2 asks in brackets). "60%" is the cap of rule 3a.

| Floor | Boss | His blows are | Today: his blow on the test Mage, share of her Barrier | Times harder (second pass) | After: his blow on the test Mage (Barrier / life) | After: his blow on the test Warrior (Barrier / life) | His worst move after, at the top of its roll (today) |
|---|---|---|---|---|---|---|---|
| 1 | Warden | plain | 13, 14% | **×2** (×2) | 25: 25 / 0 | 25: 25 / 0 | lockdown: 26% of a whole Ranger (today 13%) |
| 2 | Headsman (DROPPED: ×1 at his word) | Flame | 41, 45% | **×1.25** (×2) | 51: 51 / 0 | 51: 51 / 0 | **holds it** (rule 2: ×2.5): flurry (three cuts): 78% of a whole Ranger (today 71%) |
| 3 | Chained One | Lightning | 36, 29% | **×3** (×6.5) | 109: 109 / 0 | 109: 64 / 45 (23% of life) | **holds it** (rule 2: ×4): lash (two lashes and the crack): 79% of a whole Brawler (today 45%) |
| 4 | Ossuary Amalgamation | Lightning | 34, 21% | **×5** (×5) | 168: 159 / 9 (6% of life) | 168: 83 / 85 (38% of life) | fan: 60% of a whole Warrior (today 13%) |
| 5 | Fleshmancer | Flame | 23, 15% | **×7** (×7.5) | 159: 150 / 9 (5% of life) | 159: 78 / 81 (30% of life) | **holds it** (rule 2: ×7.5): shards (two of each fan, close): 78% of a whole Mage (today 31%) |
| 6 | The Unfinished (DROPPED: ×1 at his word) | plain | 40, 23% | **×4.5** (×4.5) | 179: 171 / 8 (3% of life) | 179: 85 / 94 (30% of life) | hurled block: 60% of a whole Warrior (today 14%) |
| 7 | Carrion Queen | Lightning | 51, 27% | **×4** (×5.5) | 204: 189 / 15 (6% of life) | 204: 90 / 114 (33% of life) | dive: 60% of a whole Warrior (today 22%) |
| 8 | Cantor | Lightning (floor 8's second: plain, Power, Twin) | 58, 29% | **×1.25** (×5) | 73: 73 / 0 | 73: 73 / 0 | **holds it** (rule 2: ×2.5): rockfall (two rocks): 76% of a whole Ranger, against floor 8's second (today 71%) |
| 9 | Hollow Stag | plain, Twin | 47, 22% | **×4** (×4) | 190: 190 / 0 | 190: 115 / 75 (19% of life) | charge: 79% of a whole Ranger (today 39%) |
| 9 | Troll Chieftain (side) | plain | 39, 18% | **×6** (×4.5) | 231: 215 / 16 (6% of life) | 231: 115 / 116 (30% of life) | smash: 60% of a whole Ranger (today 11%) |
| 9 | Mist Wolf (side) | plain | 34, 16% | **×5.5** (×7) | 185: 185 / 0 | 185: 115 / 70 (18% of life) | **holds it** (rule 2: ×7): cloud (its four bites): 78% of a whole Ranger (today 37%) |
| 10 | Drowned Eye | Flame (floor 10's second: Frost, Twin) | 86, 34% | **×1.75** (×2.5) | 150: 150 / 0 | 150: 128 / 22 (5% of life) | **holds it** (rule 2: ×3.5): water slam (both waves and the crash): 78% of a whole Mage (today 57%) |
| 11 | Crier | plain | 48, 19% | **×5** (×6) | 242: 242 / 0 | 242: 133 / 109 (24% of life) | **holds it** (rule 2: ×6): toll (three tolls in 1.5 s): 79% of a whole Ranger (today 34%) |
| 12 | Rat King | plain | 55, 20% | **×5.5** (×5.5) | 303: 282 / 21 (6% of life) | 303: 140 / 163 (34% of life) | roll (run over, and its stop): 70% of a whole Ranger (today 27%) |
| 13 | Scraper | plain | 66, 22% | **×5** (×3.5) | 330: 303 / 27 (8% of life) | 330: 148 / 182 (36% of life) | snap: 60% of a whole Ranger (today 14%) |
| 13 | Quill | plain, Twin | 56, 18% | **×5** (×5) | 279: 279 / 0 | 279: 148 / 131 (26% of life) | stab: 71% of a whole Ranger (today 24%) |
| 14 | Physician | plain | 65, 21% | **×5.5** (×4) | 355: 309 / 46 (13% of life) | 355: 166 / 189 (36% of life) | rap: 60% of a whole Ranger (today 13%) |
| 15 | Censor | Flame | 104, 32% | **×3.5** (×5) | 364: 330 / 34 (9% of life) | 364: 174 / 190 (34% of life) | slash: 60% of a whole Mage (today 17%) |
| 16 | Princess | plain | 79, 22% | **×5** (×5) | 395: 352 / 43 (11% of life) | 395: 182 / 213 (36% of life) | lash: 60% of a whole Warrior (today 12%) |
| 17 | Prince | plain | 86, 24% | **×4.5** (×4.5) | 388: 360 / 28 (7% of life) | 388: 190 / 198 (34% of life) | midnight (three chimes in 1.5 s): 70% of a whole Ranger (today 32%) |
| 18 | Queen | plain | 93, 25% | **×4.5** (×4) | 421: 369 / 52 (13% of life) | 421: 198 / 223 (38% of life) | comb: 60% of a whole Warrior (today 14%) |
| 19 | King | Frost (floor 19's second: plain) | 94, 25% | **×4** (×4) | 375: 375 / 0 | 375: 206 / 169 (29% of life) | charge and its sparks: 73% of a whole Ranger, against floor 19's second (today 31%) |
| 20 | Moth | plain | 116, 30% | **×3** (×3.5) | 349: 349 / 0 | 349: 214 / 135 (23% of life) | **holds it** (rule 2: ×3.5): swarm (three phantoms): 77% of a whole Ranger (today 46%) |
| End | Warped Wordsmith | plain | 215, 56% | **×2** (×2) | 430: 386 / 44 (11% of life) | 430: 214 / 216 (36% of life) | stomp (three rings): 71% of a whole Ranger (today 49%) |

### The heroes he asked about, floors 2, 10 and 20

That floor's boss; a full test hero; one move landing, at the middle of its roll. The Ranger is the test hero that comes
nearest the line most often (his armour the least, and no Barrier at floor 2).

| | Today: his blow | After: his blow | Today: his biggest | After: his biggest |
|---|---|---|---|---|
| **Floor 2, the Headsman** (×1.25) | | | flurry, three cuts | |
| Mage (Barrier 92, life 90) | 41: 45% of the Barrier | 51: 55% of the Barrier | 98: all the Barrier, 6 life (7%) | 109: all the Barrier, 17 life (18%) |
| Warrior (Barrier 58, life 129) | 41: 71% of the Barrier | 51: 88% of the Barrier | 98: all the Barrier, 40 life (31%) | 109: all the Barrier, 51 life (39%) |
| Ranger (no Barrier, life 148) | 37: 25% of his life | 47: 32% of his life | 90: 60% of his life | 99: 67% of his life |
| **Floor 10, the Drowned Eye** (×1.75) | | | shovel, a hook and the snap | |
| Mage (Barrier 255, life 297) | 86: 34% of the Barrier | 150: 59% of the Barrier | 279: all the Barrier, 24 life (8%) | 396: all the Barrier, 141 life (47%) |
| Warrior (Barrier 128, life 441) | 86: 67% of the Barrier | 150: all the Barrier, 22 life (5%) | 279: all the Barrier, 151 life (34%) | 406: all the Barrier, 278 life (63%) |
| Ranger (Barrier 128, life 411) | 49: 38% of the Barrier | 86: 67% of the Barrier | 159: all the Barrier, 31 life (8%) | 251: all the Barrier, 123 life (30%) |
| **Floor 20, the Moth** (×3) | | | swarm, three phantoms | |
| Mage (Barrier 386, life 402) | 116: 30% of the Barrier | 349: 90% of the Barrier | 279: 72% of the Barrier | 465: all the Barrier, 79 life (20%) |
| Warrior (Barrier 214, life 591) | 116: 54% of the Barrier | 349: all the Barrier, 135 life (23%) | 279: all the Barrier, 65 life (11%) | 465: all the Barrier, 251 life (42%) |
| Ranger (Barrier 214, life 604) | 135: 63% of the Barrier | 405: all the Barrier, 191 life (32%) | 324: all the Barrier, 110 life (18%) | 540: all the Barrier, 326 life (54%) |

(The Drowned Eye is Flame on floor 10: the Mage and the Warrior have nothing against it, the Ranger 43%. His snap, ×1.75,
is held at three fifths of a whole Warrior by rule 3a.)

- **The Warrior** has a small Barrier (his sash's) and much life: every landed blow now reaches his life at most bosses: an
  ordinary blow a fifth to a third of it from floor 3 on, a worst move up to three fifths. His armour, dodge and life are as
  today.
- **The Ranger** has no Barrier at floor 2, and the least armour of the six: he is the one rule 3c is most often held by.
  Every one of his numbers above stays under four fifths of him.
- **Two harder blows** come at least 2.5 s apart (rule 3b). Two ordinary ones landing before the Barrier begins to refill
  (it waits 3 s after the last harm), at the middle of their roll, on a whole test Mage, Warrior or Ranger: on floors 1, 2, 8
  and 10 he keeps a third of himself or more (the Headsman's, the Cantor's and the Drowned Eye's numbers are small); on
  floors 3 to 13 most bosses leave him a fifth or less, the Amalgamation's fell all three, and the Unfinished's, the Troll
  Chieftain's, the Rat King's, the Scraper's and the Quill's can fell the Ranger; from floor 14 on, and against the Warped
  Wordsmith, two fell the Mage or the Warrior or leave him a few points (the Moth's leave about a tenth). Standing in a boss's reach is no longer safe; stepping out between blows, dodging, or a flask between them is
  the answer. Never one move on a whole hero. HIS WORDS: “substantial”; “It doesn't need to be nothing but one-shots”.

### The quarry's rock boss, the plainest case

DROPPED at his word, 1 Dec 2026 (“There is no need to do anything to the quarry boss since it's getting redone”): the
Unfinished ×1, as today. Kept as written, for the reasoning of rule 2.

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

DROPPED at his word, 1 Dec 2026 (“And the headsman is fine, he just has too much health”): his blows ×1, as today; his life
561 (part f, itself WITHDRAWN: he is back in the pool, part h). Kept as written:

**His blows: ×1.25, the least of any boss** (rule 4), unless he chooses ×2.5 with his flurry made lighter. His blows are
Flame (his word, on floor 2's file): nothing of the floor 2 heroes' armour cuts them, and they have little or no resistance
to Flame (the Mage and the Warrior none, the Ranger, the Warlock and the Tinkerer 9%). Today his lunge takes 41 of the test
Mage's 92 Barrier (45%), the most of any floor's boss; his vault (×1.8) 74; his flurry, three cuts (0.7, 0.7 and 1.0 of his
blow), up to 115 at the top of its roll: 71% of a whole floor 2 Ranger (148 life, no Barrier). Build's test fight (switch
off) saw him break the test Mage's Barrier four times in 55 s, his lunge taking up to 48% of her life.

- **×1.25** (the most his flurry allows: it then takes 78% of that Ranger): his lunge 51, 55% of a usual Barrier; his vault
  92, the test Mage's Barrier; his flurry the Barrier and 17 of her life. He grows least of all; his fight stays feared for
  its length.
- **×2.5, his flurry's three cuts lighter (0.4, 0.4 and 0.6 of his blow in place of 0.7, 0.7 and 1.0)**: his lunge 102, all
  of a usual Barrier and 10 of her life, as rule 2 asks; his vault and his lunge held at three fifths of a whole Ranger (rule
  3a); his flurry 68% of that Ranger (less than today's 71%), his blade wheel 66%.

**His life, beside the others'** (the floors' files): the Headsman 2002 at floor 2; the Warden 420 (floor 1); the Chained One
2025 (floor 3); the Ossuary Amalgamation 2585 (floor 4); the Fleshmancer 5577 (floor 5, a lair boss); the Unfinished 4320
(floor 6); the Carrion Queen 2142 (floor 7). Reckoned roughly in swings of the test Warrior's own sword at each floor (its
damage alone, without Strength or words): the Headsman about 180, the Chained One about 160, the Amalgamation about 180, the
Unfinished about 230, the Carrion Queen about 100, the Warden about 40 (with the floor 2 sword). So the Headsman takes about as long as the next two
floors' bosses, at a level where the hero has the fewest words and talents, and five times the Warden just before him: his
“damage sponge”. Asked, he chose less life: **561**, part f (“The Headsman's life”).

### Hardcore, the endless levels, the Warped Wordsmith

- **Hardcore**: the same numbers as Normal; a death there loses the hero, so rule 3 (no one move fells a whole hero; no
  harder blow more than three fifths of him, whoever he is) is what keeps a boss fair in it. Two harder blows landing 2.5 to
  3 s apart can now end a Hardcore hero; that is the dodge the fight asks.
- **The endless levels' bosses**: the same bosses with the same numbers; their blows grow with the level as every
  monster's do (as strong as the level's depth, and 10% more for each endless level before it: `main.gd endless_strength`),
  and the hero's Barrier and life grow with him. Every endless level is Hardcore (his pick of 20 Oct). Words laid on them at the Rim's gate (Twin, poison,
  Leech) are as today on a boss by rule 8, so no laid word multiplies the rule. A laid Flame, Frost or Lightning changes
  what cuts the blow (his resistance in place of his armour); rule 3a holds a harder blow at three fifths of him whatever
  cuts it.
- **The Warped Wordsmith**: ×2. Today his blows are the biggest of all (56% of a usual Barrier at floor 20; his avalanche,
  Frost, 68%); after, his ordinary blow (the boar's charge) takes all of a floor 20 test Mage's Barrier (386) and 44 of her
  life; his avalanche, his bolt's burst (Lightning), his wildfire's burst and his blight are held at three fifths of a whole
  test hero (rule 3a); his stomp's three rings, the first harder, 71% of a whole Ranger. His clouds and fumes, as today
  (rule 8).
- **Floor 9's side bosses**: every blow of theirs is one roll (`act1/f9_boss.gd`: their acts' `dmg` is not read), and the
  Mist Wolf's claw is three rakes (0.45, 0.45, 0.7). The Troll Chieftain ×6 (each blow, his club smash among them, the
  Barrier and 16 of a Mage's life); the Mist Wolf ×5.5 (her bite 86% of a usual Barrier; her cloud's four bites, the first
  harder, 78% of a whole Ranger, which holds her number). Both fought as bosses (rule 6).

### What else it touches

- **Uniques and talents that answer a big blow** are worth more against a boss: the Unbowed (no blow more than a share of
  his life), the Moth's Wing and the Standing Stone (less from every hit), Guarding in front's shield, Ice Shell, Warding
  Warp, the Decanter, Shatterglass. None is changed.
- **Lightning bosses** (the Chained One, the Amalgamation, the Carrion Queen, floor 8's first Cantor): a blow landing while
  he is still shocked by an earlier one is a fifth harder, as today; within one move it is counted (rule 3c: it is what
  holds the Chained One, his lash's second lash and crack landing on a shocked hero).
- **Resistances are worth more against a boss of an element**: a hero with Flame resistance takes the Headsman's, the
  Fleshmancer's, the Drowned Eye's and the Censor's harder blows cut by it, as today's. Nothing of his is changed.
- **The tank builds** (Barrier about 1800, armour taking 70%): a floor 20 boss's ordinary blow now takes about a tenth of
  their Barrier (the Moth's 8%, the Wordsmith's 10%); still many blows to break it. Their build, as today.
- **Allies and monsters**: none has a Barrier; nothing changes for them.

## d. What Build does

All behind one switch; with it off, everything as today. Build has built the second pass (`build/let-bosses-attack-again-
before-the-barrier-refil`, 4cd57700 and a76df2b6: `BOSS_HIT_HARDER`, `BOSS_HIT`, `harder_off`, `_boss_own`, the ticks, the
check). All of that stands; **what this pass changes** is marked THIRD PASS, and what his later word changes (1 Dec 2026:
the Headsman and the Unfinished ×1) is marked HIS WORD. **The numbers of every other boss wait for his yes to the film of the
Chained One** (part g): `BOSS_HIT_HARDER` stays off till then.

- **`hero.gd`**, beside `BARRIER_WAIT`:
  - `static var BOSS_HIT_HARDER := false` (as built).
  - PART H: these numbers are a starting point for tuning at most (rule 2's blanket is withdrawn); each boss's is tuned to his
    damage target. THIRD PASS and HIS WORD, **the numbers**: `const BOSS_HIT := {"warden": 2.0, "headsman": 1.0, "chained": 3.0, "amalgam": 5.0,
    "fleshmancer": 7.0, "unfinished": 1.0, "queen": 4.0, "cantor": 1.25, "stag": 4.0, "warchief": 6.0, "mistwolf": 5.5,
    "eye": 1.75, "crier": 5.0, "ratking": 5.5, "scraper": 5.0, "quill": 5.0, "physician": 5.5, "censor": 3.5, "princess": 5.0,
    "prince": 4.5, "gqueen": 4.5, "gking": 4.0, "moth": 3.0, "wsboss": 2.0}`. Changed from the second pass: headsman 2 → 1.25
    (2.5 if he chooses the lighter flurry: then also below), chained 6.5 → 3, fleshmancer 7.5 → 7, queen 5.5 → 4, cantor 5 →
    1.25, warchief 4.5 → 6, mistwolf 7 → 5.5, eye 2.5 → 1.75, crier 6 → 5, scraper 3.5 → 5, physician 4 → 5.5, censor 5 →
    3.5, gqueen 4 → 4.5, moth 3.5 → 3. The same: warden, amalgam, unfinished, stag, ratking, quill, princess, prince, gking,
    wsboss. HIS WORD (1 Dec 2026, “There is no need to do anything to the quarry boss since it's getting redone” and “And
    the headsman is fine, he just has too much health”): **headsman 1.25 → 1.0, unfinished 4.5 → 1.0**, as today; they stay
    in the table at 1.0 (still bosses, rule 6). The Chained One's 3.0 here is with `BOSS_HIT_HARDER` alone; with `BOSS_FEAR`
    on he is 1.25 (part g).
  - THIRD PASS, **the cap** (rule 3a): `const BOSS_HIT_CAP := 0.6`. In `_hurt_by`, where the blow is multiplied (`if hard !=
    1.0: dmg *= hard`): keep the blow as it is before it, `today`; then `dmg = minf(dmg * hard, maxf(today, BOSS_HIT_CAP *
    (max_barrier + max_life)))`. What the blow leaves (poison, burning, the melded word's after-blow, Leech's heal) is worked
    from `today` in place of `dmg / hard` (with the cap, dividing back is no longer today's blow).
  - THIRD PASS, **the breath** (rule 3b): `const BOSS_HIT_BREATH := 2.5`, and on the monster a time, `hard_until` (the game's
    own clock, which stands still while the game is paused). `_boss_own(src)`: 1.0 also while the clock is short of the
    boss's `hard_until`. When a blow is made harder (`hard > 1.0`, past the dodge, the block and Parry: where it is
    multiplied), the boss's `hard_until` is set to the clock + 2.5. A blow soaked by Guarding's shield or the Barrier has
    landed. The breath is the boss's own: the Scraper's and the Quill's are each their own.
  - DROPPED at his word (his choice is gone): THIRD PASS, **if he chooses the Headsman at ×2.5**: `"headsman": 2.5`, and
    his flurry's cuts in `headsman.gd FLURRY.cuts`
    0.4, 0.4 and 0.6 in place of 0.7, 0.7 and 1.0 (behind the same switch: the cuts as today with it off).
- THIRD PASS, **`act1/cantor_marks.gd`**: the Cantor's copies (`cantor:copy`: what they sing, line 92, and the rocks their
  rockfall drops, `rocks_round` with `own` false) with `harder_off` (rule 8).
- As built and unchanged: Twin's echo with `harder_off` (`monster.gd _twice`, `perils.gd _twin_step`); `perils.gd _hurt`'s
  `tick` for the ground of rule 8 in the marks' files; `foe_words.gd _hurt_from`; `act1/colossus.gd _handle`'s pool and rain;
  Mirroring's harm back, a Volatile boss's blast, adds, traps as today with no change.
- **The checks that hold today's numbers**: with the switch off nothing changes, so only what `hurt_by` touches is run once:
  `--only=defence` (`check_defence.gd`), `--only=dmg` (`check_dmg.gd`).
- **The check, `check_boss_hit.gd`, `--only=bosshit`** (as built; THIRD PASS where marked). Each blow given with the boss's
  breath cleared (`hard_until` 0), unless it is the breath being checked:
  1. Switch off: the Unfinished's slam takes what it takes today (its roll less her armour).
  2. Switch on: HIS WORD, the Unfinished's slam and a rockslide boulder as today (×1), and the Headsman's lunge as today; a
     stand-in of kind `ratking` (×5.5) striking with the slam's roll takes 5.5 times what the slam takes (220 of the floor 6
     test Mage's 171 Barrier and 231 life: under the cap); a Cultist's blow as today; the
     Fleshmancer's fire stream (a tick) as today; the Hollow Stag's gore 4 times and its Twin echo as today; the Scraper's
     Leech heals what the blow would have taken today; the Fleshmancer's poison as today's; a mark landing after its boss died
     as today; THIRD PASS: the Troll Chieftain's smash **6** times (was 4.5); the Drowned Eye's snap **1.75** times (was
     2.5), and his bile pool as today; a stand-in of the Cantor's copy (`cantor:copy`) as today.
  3. Switch on: after a boss's blow the Barrier waits 3 s and fills half of itself a second, as today (Quickglass 1.5 s).
  4. THIRD PASS, the breath: the `ratking` stand-in's blow (the slam's roll) 5.5 times; a second 1 s after it, as today; a
     third 2.6 s after the first, 5.5 times again; a fourth 1 s after that, as today.
  5. THIRD PASS, the cap: a stand-in of kind `scraper` (×5) striking with 2.2 times the Unfinished's middle roll (its strip)
     takes three fifths of her Barrier and life together (0.6 × (171 + 231) = 241), not 5 times its blow; the poison it
     leaves (a stand-in with Poison) from today's blow.
  6. Rule 3c, by the table: the list below (each kind's roll from its floor's file, its element, its moves' blows), at the
     top of the roll, the biggest blow of each move times its number and capped, the rest as today, Lightning's fifth more
     after the first, Twin's echo of each at today's: on each of that floor's six test heroes, no more than four fifths of his
     Barrier and life together. A boss's damage or a hero's gear changed later shows here.
- **The test run for him** (`--only=bosshitfight`, as built): after his yes to the film, run again with these numbers, the
  Headsman and the Unfinished (as today: HIS WORD), and (new) the Chained One, the Crier and the Drowned Eye, whose numbers a move of several blows holds: their worst move
  should land on a whole test hero without felling him.
- No other file changes. The texts: none of the game's cards or lines tells a boss's damage, so no text changes.

**The moves counted** (for check 6; from the bosses' files, as part c reads them; shares of one roll, "+" between the blows
of one move; the roll as the floor's file has it):

| Kind | Floor | × | Roll, element | Moves |
|---|---|---|---|---|
| `warden` | 1 | ×2 | 18.00 to 26.00, plain | swing 0.8; bolts 0.5; lockdown 1 |
| `headsman` | 2 | ×1 (HIS WORD; was ×1.25) | 34.16 to 47.82, Flame | lunge 1; flurry (three cuts) 0.7+0.7+1; blade wheel (three turns) 0.5+0.5+0.5; vault 1.8 |
| `chained` | 3 | ×3 (×1.25 with `BOSS_FEAR`: part g) | 25.92 to 36.00, Lightning | lash (two lashes and the crack) 0.9+0.9+1.3; whirl (chains, 1.5 s of them) 0.55+0.55+0.55+0.55+0.55; whirl ring 1; hook and the blow waiting 0.5+1.2; ball 1.5; a chain snapping 0.5 |
| `amalgam` | 4 | ×5 | 31.54 to 44.82, Lightning | fan 1; skull rain (a skull) 0.45; floor arms (the arm under him) 0.75; devour 1.8 |
| `fleshmancer` | 5 | ×7 | 44.74 to 63.17, Flame | shards (two of each fan, close) 0.42+0.42+0.42+0.42; rings (the ring he stands on) 0.9; fire stream, its first touch 0.5; rising 1 |
| `unfinished` | 6 | ×1 (HIS WORD; was ×4.5) | 46.20 to 63.00, plain | slam 1; hurled block 1.2; stomp 1.3; rockslide (a boulder) 0.9; tearing free 0.8 |
| `queen` | 7 | ×4 | 41.76 to 60.32, Lightning | rake 1; gust 0.5; dive 1.6; dive home 1.6 |
| `cantor` | 8 | ×1.25 | 48.26 to 68.58, Lightning; second: 67.56 to 96.01, plain, Twin | strike and its echo 1+0.5; shout (out and back) 0.8+0.8; rockfall (two rocks) 1+1 |
| `stag` | 9 | ×4 | 55.20 to 77.28, plain, Twin | gore 1; charge 1.5; closing in 1.2 |
| `warchief` | 9 | ×6 | 44.16 to 63.48, plain | smash 1; slam 1; rush 1; war cry 1 |
| `mistwolf` | 9 | ×5.5 | 38.64 to 55.20, plain | bite 1; claw (three rakes) 0.45+0.45+0.7; lunge 1; cloud (its four bites) 1+1+1+1 |
| `eye` | 10 | ×1.75 | 59.60 to 83.44, Flame; second: 59.60 to 83.44, Frost, Twin | arm slam 1.2; water slam (both waves and the crash) 1+1+1.8 (no Twin echo: it throws him); shovel (a hook and the snap) 0.9+3 (no Twin echo: it throws him); gaze 1.1; eye slam 1.4; bile 1.3 |
| `crier` | 11 | ×5 | 64.00 to 89.60, plain | toll (three tolls in 1.5 s) 0.9+0.9+0.9; shout (the wave and three echoes) 0.6+0.6+0.6+0.6; proclaim 1.2 |
| `ratking` | 12 | ×5.5 | 64.98 to 92.34, plain | bite 1; a word thrown (as Flame) 0.9 (Flame); a word thrown (as Frost) 0.9 (Frost); a word thrown (as Lightning) 0.9 (Lightning); roll (run over, and its stop) 1.4+0.84; unknotting 0.7 |
| `scraper` | 13 | ×5 | 80.08 to 109.20, plain | snap 1; rush 1.3; scour 1.4; strip 2.2 |
| `quill` | 13 | ×5 | 65.52 to 94.64, plain, Twin | stab 1; lines (the line he stands on) 0.9 |
| `physician` | 14 | ×5.5 | 77.20 to 108.08, plain | rap 1; draw 0.8; operate 2 |
| `censor` | 15 | ×3.5 | 85.68 to 122.40, Flame | slash 1; strike 1.5; redact 1.2 |
| `princess` | 16 | ×5 | 94.60 to 133.30, plain | lash 1; snare 0.4; eleven 0.7; vow 0.8; leap 1 |
| `prince` | 17 | ×4.5 | 103.96 to 144.64, plain | thrust 1; masks (a mask) 0.8; dance 1.4; midnight (three chimes in 1.5 s) 0.7+0.7+0.7 |
| `gqueen` | 18 | ×4.5 | 113.76 to 156.42, plain | comb 1; glass 1.3; shatter 1.6; her ring, all six glasses hurled 2.7; out of her glass 1.3 |
| `gking` | 19 | ×4 | 128.96 to 178.56, Frost; second: 128.96 to 178.56, plain | charge and its sparks 1+0.7; decree (two knights) 0.8+0.8; weight 1.4; faces (four) 0.3+0.3+0.3+0.3; grab 0.3 |
| `moth` | 20 | ×3 | 139.86 to 196.84, plain | buffet 1; eyes 1.3; beat 1.1; swarm (three phantoms) 0.8+0.8+0.8 |
| `wsboss` | End | ×2 | 162.00 to 226.80, plain | charge 1.6; gore 1.4; stomp (three rings) 1+0.6+0.6; power 1.5; flame 1.1 (Flame); frost 1 (Frost); bolt bursting 1.7 (Lightning); eruption 1.2 (Flame); hail bolt 1.3 (Frost); thunder and its clap 1.3+0.2 (Lightning); avalanche 2.2 (Frost); blight 1.6 (Poison (cut by his Lightning resistance)); wildfire burst 1.6 (Flame); scald beam 0.9 (Flame) |

## e. Art and Sound

Nothing new. A bigger blow already shows and sounds bigger by what is in the game: his flash, the screen kicked by the
size of the blow (`hero.gd`, at most 5), the Barrier's look breaking (round his life globe, its line over his life: his yes
of 27 Nov), Shatterglass's burst, his hurt cry. No picture is needed before it goes live: nothing changes how the game looks
(PICTURES FIRST does not apply).

## f. The Headsman's life

**WITHDRAWN at his word, 1 Dec 2026**: “Put the headsman back into the pool to be balanced properly”. The 561 is not to be built
(no change to the floor 2 file or to `BOSS_LIFE.times`); his life is tuned with his speed and his blows to his profile, part h
(QUICK: a good player's fight about 30 s at floor 2). Kept as it was written, for the record:

**HIS WORDS**, 30 Nov 2026: “the only boss I'm scared of is the headsman because he's a damage sponge and you have to fight
him for so long”; 1 Dec 2026: “He’s not scary, you just run out of potions because he takes forever to kill.” Asked by
pop-up whether he should have less life (2002 at floor 2, almost five times the Warden's 420, as much as floor 3's boss),
his pick: “Yes, less life (Recommended)”. His blows stay at ×1.25 (part c). It also keeps his rulebook's line, “Bosses: long
fights from what you dodge, not from more life” (since 23 Oct).

**The number: 561** (was 2002). His times in `BOSS_LIFE`, 2.5 → **0.7**.

**Where it comes from today.** No phase of his goes by his life (`headsman.gd` has none; what goes by a share of a boss's
life, Demolition's burst at half and the hurt sounds, keeps its share). His life is laid once, in the floor's file, as the
game spawned him (`game.ts spawn`): his kind's 440 × the floor's power (1 + 0.4 × (2 − 1) = 1.4) × his `BOSS_LIFE` times
(`defs.ts`, 2.5) × his word Power (1.3) = 2002. Floor 2 has one file (no second, as floors 7, 8, 10 and 19 have); he is
always Power and Flame. Hardcore lays the same file: the same life. An endless level lays it times its `boss` strength
(`main.gd endless_strength`, `monster.gd setup`), so there he is 561 times that, 28% of today's at every level, as on
floor 2.

**Why 561.** The yardstick is Build's test run (switch off; `bosshit_fight.txt`): the floor 2 test Mage and Warrior as a
plain player fights (up to him, his quick attack and his hold, no dodging, a flask under 35% of his life). They kill him at
35 to 36 a second (2002 in 55 s and 57 s), and today's blows take 7.7 (Mage) and 12.2 (Warrior) of their life a second; ×1.25
less the breath, about 9.9 and 14.9. A hero has 3 flasks at most (`loot.gd POTIONS`), each 45% of his life: with his life,
2.35 lives in all before he falls (the Mage 212, the Warrior 303). So a fight longer than about 20 s fells a plain player;
the aim is one he ends standing, with life to spare, the Warrior (in reach, his Barrier small) the tightest. Of the
numbers worked (×1, ×0.9, ×0.8, ×0.75, ×0.7, ×0.6): ×0.8 and up leave the Warrior a quarter of his life or less, so a
fight a little worse than the run's ends in a fall; ×0.7 leaves him half, and holds if his blows land a fifth more often
than in the run; ×0.6 is barely more than the Warden.

| Floor 2 test hero, a plain player (no dodging) | Today (2002) | After (561) |
|---|---|---|
| Mage (life 90, Barrier 92): time to kill | 55 s | **15.4 s** |
| her flasks, his blows ×1.25 | all 3, and she falls 4 or 5 times | 3 drunk (the third late), 59 of her 90 life left; no fall |
| Warrior (life 129, Barrier 58): time to kill | 57 s | **16.0 s** |
| his flasks, his blows ×1.25 | all 3, and he falls 5 times | 3 drunk (the third late), 65 of his 129 life left; no fall |
| either, his blows as today (switch off) | 3, and 3 or 4 falls | 2 drunk, a flask in hand |
| Ranger, Warlock, Tinkerer, Brawler | not in the run | **28% of today's time** (the kill goes by his life alone) |

A plain player drinks early (under 35%): one who waits, or who steps out of the flurry and the vault (each called and
marked), ends with a flask in hand. **Beside the others**: the Warden 420 (floor 1) and the Chained One 2025 (floor 3).
561 is a third more than the Warden, his blows harder (34 to 48 Flame, the Warden's 18 to 26 plain) and his moves more;
about 4 s longer than the Warden for the same floor 2 hero (420 in about 11.7 s). The Chained One stays almost four times
him: worth a look, as the Headsman was, if floor 3 is next felt to drag (part g weighs it, as his choice).

**What Build changes.** Not behind a switch: his pick is his yes.
- `godot/assets/floor2/monsters.json`: the Headsman (`"kind": "headsman"`, id 188): `"life": 2002` → `561`, and
  `"maxLife": 2002` → `561`. Nothing else of him (his damage 34.16 to 47.82, his words, his xp 238) changes.
- `src/game/defs.ts`, `BOSS_LIFE.times`: `headsman: 2.5` → `headsman: 0.7`, so that the floor's file made again
  (`tools/godot_export.ts`) keeps 561.
- No text changes: no card or line tells his life.

**The check** (in `check_boss_hit.gd`, `--only=bosshit`, one line): the floor 2 file's Headsman laid: his life and max life
561 (440 × 1.4 × 0.7 × 1.3, rounded), and on an endless level 561 times its `boss` strength. And the test run for him
(`--only=bosshitfight`, the Headsman, the Mage, the Warrior and the Ranger): won with no fall, in about 15 to 16 s for the
Mage and the Warrior, a flask under 35% as before.

## g. Faster and relentless: the sample, the Chained One

**HIS WORDS**, 1 Dec 2026: “It's not a barrier problem, and it's not really a damage problem, it's a fear problem.  Non of
these are particularly scary.  All the bosses are slow and lumbering and hit so infrequently that a player with half a brain
can dodge almost everything.  And get hit so little that it doesn't pose a challenge.” Asked how to make bosses scary, his
pick: “I fear this is going to overtune every single boss but sure, faster and more relentless.” Then, of the first sample
(the Headsman and the Unfinished, now dropped: the end of this part): “There is no need to do anything to the quarry boss
since it's getting redone” and “And the headsman is fine, he just has too much health”. Asked which boss is the first
sample, his pick: “The Chained One (Recommended)”.

**A STARTING POINT FOR TUNING, NOT FINAL** (part h, after his “Then balance him.  Take damage speed and life into account and
balance him.”): every number below (each move's `rate`, `after`, `cooldown`, `first`, the hook chained on, his pace, his blows
×1.25) is where the tuning of the Chained One starts; the fight run moves them until he meets his targets (part h: a bruiser,
about 29 moves to dodge a minute, his basic blow 16% of a usual floor 3 hero, a good player's fight about 50 s). His life is
tuned with them: the choice of 1013 below is gone.

So **the sample is the Chained One (floor 3) alone**: he attacks far more often, chains a move into his hook when the hero
steps away, presses him, and warns less; his harder blows are weighed again with the new pace so the two do not stack. All
behind one switch, `BOSS_FEAR`, off. **The Headsman and the Unfinished get no `BOSS_FEAR` and no harder blows** (the Headsman
only part f's life; the Unfinished as today; part d's `BOSS_HIT` has both at 1). **The other bosses wait for his yes to a
film of the Chained One** (switch off, then on; PICTURES FIRST: his pictures play faster).

### Him today (`chained.gd`, the floor 3 file)

Lightning and Poison (no Power, not Frenzied, not Swift); his roll 25.92 to 36 (31 at the middle); life 2025; his walk 1.1
tiles a second, 1.5 and 2.2 times that as his chains break (below 0.66 and 0.33 of his life). The test heroes of floor 3 (level
5; `trials.json` by `loot.gd derive`): the Warrior 195 life and 64 Barrier, the Brawler 186 and 64, the Mage 141 and 125, the
Ranger 209, the Warlock 218, the Tinkerer 212 (none); a tenth against Lightning (the Warrior, the Brawler, the Mage), a quarter
(the other three). His blows are Lightning: cut by that, not by armour, and **a fifth more while the hero is shocked** (3 s
after any of his blows: every blow after a move's first). **Poison**: each blow leaves 0.6 of itself over 4 s (the harder of
what he has and this; less his poison resistance), ticking through the Barrier, and every tick sets the Barrier's 3 s wait
again: while he keeps landing, the Barrier does not come back. His moves, blow by blow (each moment in his act's own clock):

| Move | When (reach) | Its blows (share of a roll) | Its warning | Long; `after`; `cooldown`; `first` |
|---|---|---|---|---|
| **Lash**, his basic blow | within 3.2 | forehand 0.87 s (0.9), a strip 4.1 long before him; backhand 1.73 s (0.9), 4.2 long; **the crack** 2.93 s (1.3), run out along the floor 2.4 to 6.4 before him, 0.8 either side, knocking him back | the wind-up, 0.87 s; the crack's lane marked at 2.33 s, 0.6 s before it | 3.6 s; 0.4; none; 0 |
| **Whirl** | within 2.9 | from 1.15 s to 4.2 s he spins and comes on at 1.7 tiles a second, his chains 3.5 round him: a blow every 0.3 s (0.55), each knocking him back; **the ring** at 4.8 s, 3.5 round him (1.0) | his chains' reach marked at 0.3 s: 0.85 s to the first; the ring marked at 4.2 s, 0.6 s | 5.4 s; 0.6; 10; 5 |
| **Hook** | 3 to 7.5 | flung at 1.63 s, bites at 1.73 s: within 0.6 of its line he is caught (0.5), held and dragged to 0.9 before him; **the blow waiting**, 1.5 round a point 2 before him, at 3.07 s (1.2) | its line of aim from 0.9 s: 0.73 s; the blow waiting marked at 2.57 s, 0.5 s | 3.7 s; 0.15; 8; 2.5 |
| **Ball** | 3.2 to 5.6, while he has it | lands 2.47 s, 2.5 round a spot 4.5 before him (1.5), knocking him back | its spot marked at 1.5 s: 0.97 s | 4.48 s; 0.6; 12; 7 |
| **A chain torn loose** (the rules bring it) | – | its snap at 0.8 s, 2.3 round him (0.5) | his roar as it begins | 2.3 s; 0.3 |

He picks the biggest ready move he is in reach of (ball, hook, whirl, lash) and turns no more until it is over. A hero standing
before him (Build's plain player stands 2.2 tiles off, or 5.2 with a ranged weapon, and he walks in to 2.1) meets the lash and
the whirl; the hook and the ball are for one who stands off.

### The targets

Worked for the two kinds of player of part g's first sample:
- **CARELESS**: dodges nothing before it lands (Build's plain player: in reach, his quick attack and his hold, a flask under
  35% of his life). Caught in the whirl's chains he walks out after the fifth (as rule 3c counts it); a melee one walks back
  in for the ring, a ranged one stays out of it.
- **GOOD**: dodges each warned move: 0.3 s after its warning (the move's start, its line or its mark) he steps out of it if he
  can (4.6 tiles a second; with under 0.4 s to spare, as often as not); else his evade if it is ready (one every 4 s); else
  it lands. Caught by the whirl as it starts, he is out after its second chain.

| Target | Today | New |
|---|---|---|
| **Moves he must dodge**, a minute | 17 to 18 (one every 3.4 s) | **about 30 to 40: one every 1.5 to 2 s** |
| **Careless**: harm a second | (his whole fight already costs all 3 flasks and 2 to 5 falls: his life, below) | **never more than twice today's** (×1.5 to ×1.85); never felled from whole by one move or chain (four fifths at most, below) |
| **Good**: struck by | almost nothing (0 to 0.2 moves a minute) | **one warned move in five** (about 4 a minute) |
| **Good**: flasks | none | **a flask in hand at the end** (none to two and a half drunk at his life today; none or one at the life proposed) |

### Today against new (the model's sums; the six floor 3 test heroes; his life as today, 2025)

Today: the game as it is (no switch on). New: `BOSS_FEAR` on, his blows ×1.25 (below). Time: the fight's length. Careless
harm: a second, Barrier and life together, poison in it.

| Floor 3 test hero | Moves to dodge a minute, today → new | Careless: harm a second, today → new | Careless: time, flasks, falls, today → new | Good: struck a minute (of the moves he dodges), today → new | Good: time, flasks, today → new |
|---|---|---|---|---|---|
| Warrior | 17.9 → **39** | 28.9 → **43.1** (×1.49) | 50 s, 3, 5 → 50 s, 3, **8** | 0.2 (2%) → **3.8 (17%)** | 79 s, 0 → **85 s, 1.2** |
| Brawler | 17.9 → **39** | 28.9 → **43.1** (×1.49) | 50 s, 3, 5 → 50 s, 3, **8.5** | 0.2 (2%) → **3.8 (17%)** | 79 s, 0 → **85 s, 1.4** |
| Mage | 17.0 → **33** | 18.4 → **33.8** (×1.84) | 46 s, 3, 2 → 46 s, 3, **6** | 0 → **4.2 (19%)** | 52 s, 0 → **56 s, 0.1** |
| Ranger | 16.9 → **35** | 17.3 → **30.3** (×1.75) | 60 s, 3, 2.8 → 60 s, 3, **5.9** | 0 → **4.5 (20%)** | 67 s, 0 → **72 s, 2.0** (a fall one fight in ten) |
| Warlock | 16.9 → **34** | 17.3 → **30.3** (×1.75) | 60 s, 3, 2.5 → 60 s, 3, **5.1** | 0 → **4.4 (20%)** | 68 s, 0 → **73 s, 2.1** |
| Tinkerer | 17.1 → **34** | 16.2 → **29.7** (×1.83) | 61 s, 3, 3 → 61 s, 3, **6** | 0 → **4.7 (21%)** | 69 s, 0 → **74 s, 2.4** |

(Moves a minute he begins at the hero: 14 today, 21 new; "to dodge" counts each warning, the crack apart from its lash with
`BOSS_FEAR` on. The third pass alone, his blows ×3 at today's pace, for the same Warrior: careless 43.8 a second and 8 falls,
and a good player still struck 0.2 moves a minute: harder blows alone do not touch a good player, as he said.)

**His life.** 2025 at floor 3 (his kind's 450 × the floor's 1.8 × `BOSS_LIFE` 2.5), almost four times the 561 part f gave the Headsman (withdrawn: part h).
**It is a problem like the Headsman's was**: today a plain player's fight with him is 46 to 61 s, as the Headsman's was (55 to
57 s), and costs all three flasks and two to five falls before anything here; with `BOSS_FEAR` a careless one falls five to
eight and a half times, and a good melee one fights 85 s. With his life about half (**1013**, `BOSS_LIFE` 2.5 → 1.25), and `BOSS_FEAR`:

| Floor 3 test hero, his life 1013 | Careless: time, flasks, falls | Good: time, flasks, struck a minute |
|---|---|---|
| Warrior, Brawler | 25 s, 3, 2.6 to 3 | 41 s, 0.4, 3.1 |
| Mage | 23 s, 3, 0.9 | 28 s, 0, 3.1 |
| Ranger | 30 s, 3, 1 | 35 s, 0.4, 4.1 |
| Warlock, Tinkerer | 30 to 31 s, 3, 1 | 36 s, 0.4 to 0.6, 3.9 to 4.1 |

A careless ranged hero then falls about once, a careless melee one (in his lash and his whirl the whole fight) two or three
times; a good one ends with two or three flasks in hand. **Not changed here**: his choice (end of this doc).

### The Chained One, with `BOSS_FEAR`

Each move's moments in its own clock as today, run `rate` times as fast (his pictures with them); the warnings below in real
seconds.

| Move | `rate` | Its warning | `after` | `cooldown` | `first` | Chained on at once |
|---|---|---|---|---|---|---|
| lash | **×1.4** (3.6 s → 2.57 s) | the forehand 0.87 → **0.62 s**; the crack's lane marked at **2.2** of its clock (was 2.33): 0.6 → **0.52 s**, and **he turns to the hero as it is marked** (today he stays turned as the lash began: one step aside dodged all three; now the crack wants a second) | 0.4 → **0.1** | 0 | 0 | **the hook**, if the hero is 3 to 7.5 off |
| whirl | **×1.3**; his spin a second shorter (`WHIRL_LOOP.extra` 2 → **1**: 5.4 s → 3.38 s) | first chain 0.85 → **0.65 s**; the ring marked at 3.2 of its clock, struck at 3.8: 0.6 → **0.46 s** | 0.6 → **0.15** | 10 → **6** | 5 → **2.5** | **the hook** |
| hook | **×1.4** (3.7 s → 2.64 s) | its line 0.73 → **0.52 s**; the blow waiting 0.5 → **0.36 s** | 0.15 → **0.1** | 8 → **4.5** | 2.5 → **1.25** | – (its blow waiting is its own) |
| ball | **×1.3** (4.48 s → 3.45 s) | its spot marked at **1.65** of its clock (was 1.5): 0.97 → **0.63 s** | 0.6 → **0.15** | 12 → **7** | 7 → **3.5** | **the hook** |
| a chain torn loose | ×1 | as today | 0.3 | – | – | – |

- **Chained on**: as the lash, the whirl or the ball ends (not one itself chained on, and no chain to tear loose first),
  if his hook is ready, the hero 3 to 7.5 off and in sight, the hook is flung at once (no `after`), marked chained. A hero
  who steps back out of his reach is dragged back in. Only the hook is chained on: a lash or a whirl chained onto another
  of his moves would take more than four fifths of a whole hero (below).
- **The whirl's chains** strike at most every 0.3 s of real time, as today (its gap in his clock 0.3 × the rate): six chains
  in his shorter spin, not eleven.
- **Pressing**: his walk ×1.4 (1.1 → 1.54 tiles a second; 2.3 and 3.4 as his chains break; his walk's pictures by the ground,
  as now); he stands nearer and sets off sooner: `GAIT.stopAt` 2.1 → **1.6**, `slack` 0.7 → **0.3** (he comes after a hero
  1.9 off, not 2.8); in his whirl he comes on at **2.4** tiles a second (was 1.7; the hero runs 4.6); the lash's step on
  (1.22 tiles) is toward where the hero now is (he turned for the crack).
- **His blows ×1.25** (the third pass's ×3 → **1.25** with `BOSS_FEAR` on): the first blow of each move a quarter harder,
  the rest within 2.5 s as today. **The breath** (rule 3b) **is kept**: it is what keeps the pace and the weight from
  stacking (with every blow ×1.25 a careless Mage would take 2.1 times today's). **The cap** (rule 3a) is kept as built and
  never reached on floor 3 (his biggest harder blow, the ball at the top of its roll, 61 on the Mage, against three fifths of
  the least whole test hero, 125). ×1.5 was weighed and put down: his whirl and the hook chained on it would come to 80%
  of a whole Brawler with its poison. A lash struck at the middle of its roll then takes 84% of the test Mage's Barrier (today
  79%), the crack alone 35%.

### What stays (his rules)

- **No one move or chain takes a whole hero past four fifths.** At the top of his roll, on the floor 3 test hero it hurts
  most (the Brawler; the six within 5 points), Lightning's fifth for every blow after the first, the first ×1.25, the breath,
  as rule 3c counts (the whirl's chains for 1.5 s, five); his poison by the last blow beside it:

  | Move or chain | Today | New |
  |---|---|---|
  | the lash (two lashes and the crack) | 46%, poison 4% more | 49%, poison 3% |
  | the whirl's five chains and its ring | 57%, 4% | 59%, 2% |
  | the hook and the blow waiting | 25%, 1% | 27%, 1% |
  | the ball | 19% | 24% |
  | the whirl, then the hook (today 0.6 s after it; new chained on) | 66%, 7% | **72%, 5%: 77% in all** |
  | the ball, then the hook | 45%, 11% | 53%, 10% |

  Two moves a few seconds apart can fell him, as the rule says.
- The tearing free, his calls (a line at most every 5 s), his words (Lightning's shock, the Poison: as today, rule 8): as today.

### What Build changes (all behind `BOSS_FEAR`; off, everything as today)

Build has not built the first sample (the Headsman and the Unfinished): nothing of it is to be built.
- **`monster.gd`**: `static var BOSS_FEAR := false` (`WS_BOSS_FEAR=1` on for a run, as `BOSS_HIT_HARDER`).
- **`hero.gd`**: `const BOSS_FEAR_HIT := {"chained": 1.25}`. In `_boss_own`, with `BOSS_FEAR` on, a kind in `BOSS_FEAR_HIT`
  takes that number whether `BOSS_HIT_HARDER` is on or off (the cap and the breath as built); every other kind as
  `BOSS_HIT_HARDER` and `BOSS_HIT` say.
- **`chained.gd`**: a `const FEAR` of the table above (each move's `rate`, `after`, `cooldown`, `first`; the crack's mark
  2.2 s, the ball's 1.65 s; the whirl's loop `extra` 1, its chase 2.4; `stopAt` 1.6, `slack` 0.3; his walk ×1.4). Where
  `ACTS`, `GAIT`, `CRACK_WARN`, `BALL.warn`, `WHIRL.chase` and `WHIRL_LOOP.extra` are read, the switch picks (`act_clock`
  and `act_time` given the loop's `extra`; the whirl's `long` `WHIRL_LONG` + it).
  - `step`: his walk `sp` × 1.4 with the switch on (his walk's pictures follow it, as now).
  - `_step_act`: `act["t"]` runs `dt × rate` (the move's `rate`; 1 for a chain torn loose), so every moment of the move and
    his pictures (`m._anim_t = act_clock(...)`) run with it. What is timed in real seconds is divided by the rate: the
    marks' times (`co_crack`'s `f − CRACK_WARN`, `co_reach`'s, the ring's, `co_aim`'s, the blow waiting's, the ball's: each
    `/ rate`); `hero.held` while he is dragged (`(HOOK_BACK − t1) / rate + 0.05`); the crack's run and the rings' wave (as
    today in real seconds: `crack_strikes(r.x, r.y, (t1 − f) / rate)`, and its window `f + (CRACK.run + 0.05) × rate`).
    The whirl's chains: a blow when `t1 − act["a"] >= WHIRL.gap × rate`.
  - `_lash`: at the crack's mark (2.2 s with the switch on), he turns to the hero (`m.face` to him, `act["hand"]` again by
    `hand_of`) before the lane is marked; the crack, and the step on at its end, go the new way.
  - `_end` (given the hero): with the switch on, after the lash, the whirl or the ball, not after a move itself chained on
    and not with a chain to tear loose (`_forced` first): the hook, if `cds` has it ready, the hero 3 to 7.5 off and in
    sight, begun at once (`_start`, no `after`), marked chained (`act["chained"]`).
- No text changes; no new pictures (his old ones played faster; the turn at the crack is his lash's own frame turned).

### The check and the film

- **`check_boss_hit.gd --only=bossfear`**: the floor 3 test Warrior standing 2.2 tiles before the Chained One, then the test
  Mage 5.2 off, never dodging, a minute each, `BOSS_FEAR` off and on (`BOSS_HIT_HARDER` off). Lines:
  1. the moves he begins a minute (on: 18 or more, about 21; off: about 14);
  2. from each move's start to its first blow, real seconds (on: lash 0.62, whirl 0.88, hook's bite 1.24, ball 1.90; off:
     0.87, 1.15, 1.73, 2.47); the whole moves (on: 2.57, 3.38, 2.64, 3.45 s);
  3. the whirl's chains never closer than 0.3 s (off and on);
  4. on: at the crack's mark he faces the hero; off: as the lash began;
  5. on: a hook chained on only after a lash, a whirl or a ball, the hero 3 to 7.5 off; never a move chained on after a
     chained one; off: none;
  6. his walk 1.4 times as fast (on), and 1.5 and 2.2 times that again as his chains break (both);
  7. on: the first blow of a move 1.25 times today's, the rest within 2.5 s as today; off: every blow as today;
  8. on: the Headsman's lunge and the Unfinished's slam as today, their moves' times as today (no `BOSS_FEAR` of theirs);
  9. no one move or chain takes all of a whole hero; and rule 3c by the table, the list in part d with `chained` at 1.25:
     no move or chain above four fifths.
- **The test run** (`--only=bosshitfight`, `WS_BOSSHIT_BOSSES=3`, the six classes, `BOSS_FEAR` off and on): the plain player
  as built, and a dodging player (0.3 s after a move begins, its line is drawn or its mark laid, he walks out of it, else
  his evade if ready): time, flasks, falls, moves landing a minute. Within a fifth of the tables above, time apart: the
  kill a second in the tables is Build's floor 2 run scaled by each floor 3 weapon (the Mage 43.7, the Warrior and the Brawler
  40.7, the Ranger 34.0, the Warlock 33.6, the Tinkerer 33.0 a second); no run has fought him yet, so the run's times stand.
- **The film for him** (Build's, as `--only=bosshitfilm`): the Chained One against the floor 3 test Warrior, the dodging
  player, about 30 s with the switch off, then the same 30 s on: his lash and its crack turned on the hero, his whirl, the
  hook flung at a hero who stepped away. His yes to it brings the rest of the bosses.

### Dropped at his word: the first sample (the Headsman and the Unfinished)

His words, 1 Dec 2026: “There is no need to do anything to the quarry boss since it's getting redone” and “And the headsman
is fine, he just has too much health”. **DROPPED**: everything below is not to be built (no `BOSS_FEAR` for either, no
`BOSS_FEAR_PACE`, no change to `headsman.gd` or `act1/unfinished.gd`); their blows ×1 (part d). Kept as it was written, for
the record.

#### Today against new (the model's sums; the test heroes of the floor)

| | Moves to dodge a minute | Careless: harm a second | Good: struck a minute | Careless: time, flasks, falls | Good: time, flasks |
|---|---|---|---|---|---|
| **Headsman** today (×1.25, life 561) | 15.5 (one every 3.9 s) | 0.36 rolls | 1.6 (11% of them) | Mage 15.4 s, 3, none; Warrior 16.0 s, 3, none | Mage 19.0 s, 0; Warrior 19.7 s, 0 |
| **Headsman** new (×1, life 561) | **30.9** (one every 1.9 s) | 0.57 rolls | **7.3 (24%)** | Mage 15.4 s, 3, **falls once**; Warrior 16.0 s, 3, **falls once** | Mage **21.8 s**, 0; Warrior **22.6 s**, 0 (his Barrier broken about every 8 s, refilled between) |
| **Unfinished** today (×4.5) | 18.9 (one every 3.2 s) | 1.49 rolls | none | Build's run: Mage 54 s, 2, none; Warrior 46 s, 2, once | Mage 74 s, 0; Warrior 68 s, 0 |
| **Unfinished** new (×3) | **35.0** (one every 1.7 s) | 1.23 rolls (0.83 of today's) | **7.3 (21%)** | Mage 55 s, 3, none; Warrior 51 s, 3, once | Mage **85 s**, 0; Warrior **79 s**, 2 |

(A roll: one blow at the middle of its roll, before what he withstands. The Headsman's floor 2 Mage and Warrior; the
Unfinished's floor 6 Mage, life 231 and Barrier 171, and Warrior, 315 and 85. The Mage, kept 5.5 tiles off by the plain
player, meets only the Unfinished's hurl and rockslide: 12 a minute today, 18 new, her harm 0.91 of today's.)

The Unfinished's good fight grows from about 70 s to about 80: if it drags, his life (4320) is the lever, as the Headsman's
was; not changed here.

#### The Headsman, with `BOSS_FEAR`

| Act | Its clock (`rate`) | Its warning (start to first blow) | `after` | `cooldown` | `first` | Chained on at once |
|---|---|---|---|---|---|---|
| lunge | ×1 (as today: it is already the shortest, 0.6 s) | 0.6 s | 0.4 → **0.15** | 0 | 0 | **another lunge, 6 times in 10** |
| dashL, dashR | **×1.3** | – | 0.15 → **0.1** | 4.5 → **3**; their shared wait 2 → **1** | 2, 3.5 → **1, 1.75** | **a lunge** |
| flurry | **×1.2** | 0.62 → **0.52 s** | 0.5 → **0.2** | 8 → **5** | 3 → **1.5** | – |
| wheel | **×1.25** | 0.8 → **0.64 s** | 0.5 → **0.2** | 9 → **6** | 5 → **2.5** | **a lunge** |
| vault | **×1.2** | its mark 1.18 → **0.98 s** | 0.6 → **0.2** | 11 → **7** | 6 → **3** | – |

- **Pressing**: his pace ×1.3 (the floor's 2.6 tiles a second → 3.4; his walk's pictures by the ground, as now); he stands
  nearer: `GAIT.stopAt` 2.6 → **2.0**, `slack` 0.6 → **0.3**. The flurry, whose cuts fall 3.4 to 5.5 tiles before him, from
  3 tiles only (`near` 2.2 → **3.0**): close in, he lunges and wheels; stepped back, the flurry and the vault come.
- **His blows ×1** (today's; the third pass's ×1.25 off with `BOSS_FEAR` on): his pace already takes 1.9 times today's from
  a careless player.

#### The Unfinished, with `BOSS_FEAR` (free, and in the wall the same; tearing free as today)

| Act | `rate` | Its warning | `after` | `cooldown` (before Swift's ×0.7) | `first` | Chained on at once |
|---|---|---|---|---|---|---|
| slam | **×1.8** | 1.2 → **0.67 s** | 0.7 → **0.15** | 0 | 0 | **the stomp** |
| hurl | **×1.5** | its shadow 1.1 → **about 0.9 s** (its flight as today) | 0.6 → **0.15** | 7 → **4** | 3 → **1.5** | – |
| stomp | **×1.6** | 1.3 → **0.81 s** (its ring from 0.31 s) | 0.7 → **0.15** | 9 → **4.5** | 5 → **2.5** | **the slam** |
| rockslide | **×1.5** | its lanes 0.7 → **0.47 s** | 0.8 → **0.2** | 14 → **8** | 8 → **4** | **the slam** |

- **Pressing**: its pace ×1.5 (1.2 tiles a second → 1.8; its walk's pictures by the ground); `GAIT.stopAt` 2.0 → **1.6**,
  `slack` 0.8 → **0.4**.
- **Its blows ×3** (the third pass's ×4.5 → 3 with `BOSS_FEAR` on): a slam at the middle of its roll then takes 70% of the
  floor 6 Mage's Barrier, a stomp 91%; landing 1.7 s apart, the Barrier no longer comes back between them.

## h. Every boss's profile

**HIS WORDS**, 1 Dec 2026, in order: “It's not a barrier problem, and it's not really a damage problem, it's a fear problem.
Non of these are particularly scary.  All the bosses are slow and lumbering and hit so infrequently that a player with half a
brain can dodge almost everything.  And get hit so little that it doesn't pose a challenge.” — “I fear this is going to
overtune every single boss but sure, faster and more relentless.” — “Then balance him.  Take damage speed and life into account
and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it” — “Put the headsman back into
the pool to be balanced properly” — “And look at each boss and what they should be in terms of those metrics.  The headsman does
flips and attacks quickly, he should be faster, deal more damage, but have less life.  The quarry boss is huge and plodding,
should be slow but have a large health pool, and do crazy damage if his very slow hits connect.”

So every boss gets **a profile**: what he is (his body, how he moves and strikes, from his own script and his pictures) set on
three measures, each against the other bosses; then **targets** in numbers a fight run can measure; then the **levers** that move
him there. The numbers of the levers are not set here: they are set by tuning in real fights (Build builds the run that measures
these; Design then tunes each boss until he hits his targets). Nothing here is in the game; all of it behind `BOSS_FEAR`, off,
until he has said yes.

**What it changes in the parts above.**
- **Part f's 561 is WITHDRAWN** (“Put the headsman back into the pool to be balanced properly”): not to be built. His life is set
  by tuning, to his profile below (a good player's fight about 30 s at floor 2).
- **Part g's numbers for the Chained One** (each move's `rate`, `after`, `cooldown`, `first`, the hook chained on, his pace ×1.4,
  his blows ×1.25) **are a starting point for tuning, not final.** So is his life: the choice of 1013 is gone (his “Then balance
  him”); his profile asks a good player's fight of about 50 s, which today's model puts near three quarters of his life, not half.
- **Part b's rule 2** (every boss's basic blow set to take all of a usual Barrier, ×1.25 to ×7) is the blanket he turned down
  (“It’s not a giant blanket”): **withdrawn**. Part c's and part d's `BOSS_HIT` numbers are a starting point at most; each boss's
  blow multiplier is now one lever, tuned to his damage target. **Rules 3a, 3b and 3c stay** (no harder blow past three fifths of a
  whole hero, the 2.5 s breath, no move or chain past four fifths), and so does everything of part b's rules 6 to 11.

### The three measures

- **SPEED: the moves he makes you dodge a minute**, and **his warnings** (real seconds from a move's start, its line or its mark to
  its first blow). Each warning counts once: a lash one, the Crier's toll five (each toll marks where you stand), the Chained One's
  whirl two (its chains, its ring). Counted for a hero who fights him and dodges, so his ranged moves find him about half the time.
- **DAMAGE: what one landed blow takes of a usual hero**: at the middle of its roll, cut by his armour or his resistance as
  `hero.gd hurt_by` cuts it, as a share of **a usual hero whole** (his Barrier and life together: the mean of that floor's six
  test heroes, `trials.json`; Twin's echo counted in). Two numbers: his basic blow, and his heaviest single blow.
- **LIFE: how long the fight lasts for a good player**, in seconds. Today: his life (with Guarding's shield) over a usual hero's
  damage a second, with a good player hitting three quarters of the time (part g's model: from 0.63 for a melee hero to 0.9 for a
  ranged one, the rest stepping out).

And, measured in the same run: **a good player's hits taken a minute** (the moves of his that land on a player who dodges, part
g's GOOD player), **the good player's flasks**, and **a careless player's falls** (part g's CARELESS player; fallen, up again whole,
the practice room's rule, and counted).

### The profiles

His two examples set the pattern, and both hit hard: what a boss is given in speed he pays in life, and the other way round.

| Profile | Who | Speed | Damage | Life | Feared for |
|---|---|---|---|---|---|
| **QUICK** (the Headsman's) | quick on his feet, short wind-ups, flips, dashes, dives | the most moves, the shortest warnings | a blow felt (a fifth of a hero), heavy ones a third | the least: a short, fierce fight | never a moment to stand still |
| **GIANT** (the Unfinished's) | huge, slow, plodding; big areas | the fewest moves, the longest warnings (his very slow hits) | crushing: a third of a hero a blow, half with his heaviest | the most: a long fight | one mistake costs half of you |
| **BRUISER** | in your face, steady, relentless; pulls you back in | many moves, short warnings | a fifth of a hero a blow, a third with his heaviest | middling | he never lets go |
| **CASTER** | keeps his distance; fills the room with lines, rings, waves | many warnings, a little longer (patterns to read), overlapping | light each (a ninth of a hero), heavier set pieces | middling | nowhere is safe for long |
| **SWARM-CALLER** | calls a crowd (the Hushed, his patients, his dead); his own blows fewer | his own moves fewest but a giant's, his adds fill the gaps (adds as today: part b rule 8) | light each | middling | the room fills while you fight |

Two of their own: **the Warden** (floor 1, GENTLE: his rulebook, “The first dungeon is gentle”: the first boss's blows are felt,
nothing more) and **the Warped Wordsmith** (the FINALE: every measure high: his words for him, “the biggest, baddest boss in the
game”, “something you have to prep for”).

**The scale, at the middle of the game (floors 6 to 10)**; the other floors by the gentle rise below.

| Profile | Moves to dodge a minute | Warnings | Good player: hits taken a minute | Basic blow, of a usual hero | Heaviest blow | Good player's fight |
|---|---|---|---|---|---|---|
| Quick | 40 (one every 1.5 s) | 0.5 to 0.6 s | 5 | 20% | 35% | 40 s |
| Bruiser | 32 | 0.6 to 0.7 s | 4 | 18% | 35% | 60 s |
| Caster | 34 | 0.7 to 0.9 s | 5 | 11% | 25% | 55 s |
| Swarm-caller | 24 (his own) | 0.7 to 0.8 s | 3.5 (his own) | 12% | 25% | 55 s |
| Giant | 16 (one every 4 s) | 1.1 to 1.4 s | 1.3 | 35% | 50% | 95 s |

Each costs a good player about the same over his fight: about three quarters of a whole hero (the quick boss 5 a minute × 20% ×
40 s; the giant 1.3 × 35% × 95 s; the caster and the swarm-caller a little less of their own, and their ground and adds besides):
about one flask, his Barrier filling again between blows taking the rest. So each is feared in his own way, and none is the easy one.

**The gentle rise, floor by floor** (his rulebook: “The first dungeon is gentle”): moves and hits a minute, and damage, ×0.9 on
floors 2 to 5, ×1 on 6 to 10, ×1.05 on 11 to 15, ×1.1 on 16 to 19, ×1.15 on 20; the fight's length ×0.8, ×1, ×1.1, ×1.2, and
×1.5 for the Moth, the campaign's last boss. A careless player's falls: none on floor 1; one or two on floors 2 to 5; two or three
on 6 to 10; three on 11 to 15; three or four on 16 to 20 (a careless player is meant to fall: his “fear problem”). A good player's
flasks: none on floor 1; none or one on 2 to 5; about one on 6 to 10; one or two on 11 to 15; two on 16 to 19; two or three on 20;
and he falls at most one fight in ten (one in five on floor 20).

**Three rules for all:**
- **No single move or chain takes a full hero past four fifths** (80%: rule 3c, checked by check 6), and no one harder blow past
  three fifths (rule 3a). A heaviest blow's target is never above 60%.
- **No boss makes fewer moves than today** (his “slow and lumbering”): where a profile's pace is below what a boss already makes
  (the Drowned Eye, the King, the Crier, the floor 13 pair), his pace is held as it is.
- **The side bosses** (floor 9's Troll Chieftain and Mist Wolf, elites in the files) fight half as long as their profile's boss.

### Each boss's profile

| Floor | Boss | What he is (his script, his pictures) | Profile |
|---|---|---|---|
| 1 | Warden | a swing, a fan of bolts, the lockdown's bars across his hall; calls his dead | GENTLE |
| 2 | Headsman | made “sleeker and more agile” at his word (17 Oct); a lunge, bounds to either side, the flurry's three darts, the blade wheel, the vault | **QUICK** (his words) |
| 3 | Chained One | shambles in, quicker as his chains break; the lash and its crack, the whirl, the hook that drags you back, the ball | BRUISER |
| 4 | Ossuary Amalgamation | crawls (0.8 tiles a second); rears to its full height, holds, crashes down; the fan of arms, skulls, devour | GIANT |
| 5 | Fleshmancer | human sized, his outline's “spells fill the room and must be dodged”; glides, teleports; shards, rings, fire | CASTER |
| 6 | The Unfinished | the stone colossus half carved out of the quarry wall; grinds after you (0.9 tiles a second); slam, hurled block, stomp, rockslide | **GIANT** (his words); waits for its redo |
| 7 | Carrion Queen | a huge vulture hopping about her eyrie; the rake, the gust, the dive; calls her flock | QUICK |
| 8 | Cantor | the choirmaster: everything he does echoes a beat later; strike, shout off the walls, copies, rockfall | CASTER |
| 9 | Hollow Stag | bounds round the clearing at 5.5 tiles a second; gore, charge; his fog wolves | QUICK |
| 9 | Troll Chieftain (side) | the club smash 4.3 tiles out, the floor shaking at every footfall; slam, rush, war cry | GIANT |
| 9 | Mist Wolf (side) | the spectral wolf (2.4 tiles a second): bite, the claw's three rakes, lunge, cloud | QUICK |
| 10 | Drowned Eye | the swamp colossus in the black water: his tentacles, the water slams, the shovel, his eye's gaze and slam | GIANT |
| 11 | Crier | “a huge man”, “Heavy and pompous, then sudden”; the toll that follows you, the shout off the walls; the crowd of the Hush | SWARM-CALLER |
| 12 | Rat King | a knot of rats; bite, words stolen from you and spat back, the roll, unknotting | BRUISER |
| 13 | Scraper | a giant crayfish of pages, four tiles long; the claw snap every second, the scour, the backward rush, the strip | BRUISER (with the Quill) |
| 13 | Quill | a silent heron of pages: the nib stab, ink lines; flies where the Scraper sends it | QUICK (with the Scraper) |
| 14 | Physician | stalks a tile a second; the rap, the draw (pulls a word from your moves), diagnosis and the operation; his rounds raise patients | SWARM-CALLER |
| 15 | Censor | the Silent Order's leader with his great ink brush; slash, strike-through twice, redact; ink filling the floor | CASTER |
| 16 | Princess | hovers and glides four tiles a second, darting round you; the lash, the snare, the Eleven, the Vow, the steed | QUICK |
| 17 | Prince | “dancing the whole fight”; darts, the thrust, masks, the dance, midnight | QUICK |
| 18 | Queen | his pick “Cold and slow, then sudden”; the comb, out of a glass behind you, reflections, shatter, the ring of mirrors | CASTER |
| 19 | King | his pick “Slow and heavy, huge reach”; the charge down the hall, the decree, the crown's weight, the curtains' faces | GIANT |
| 20 | Moth | wings wider than the room, his pick “Slow, heavy wingbeats”; buffet, beat, her eyes, phantoms, dust; the campaign's last | CASTER |
| End | Warped Wordsmith | on his boar, the boar's moves and his words by turns; the endless mode's last | FINALE |

### The targets, boss by boss

His profile at his floor's rise. "(held)": his pace today is above his profile's, and is kept (rule above).

| Floor | Boss | Profile | Moves to dodge a minute | Warnings, s | Good: hits taken a minute | Basic blow, of a usual hero | Heaviest | Good fight, s | Careless: falls | Good: flasks |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Warden | gentle | 20 | 0.8-1.0 | 2.0 | 9% | 15% | 25 | 0 | 0 |
| 2 | Headsman | quick | 36 | 0.5-0.6 | 4.5 | **26%** (his words: more) | **45%** | 30 | 1-2 | 0-1 |
| 3 | Chained One | bruiser | 29 | 0.6-0.7 | 3.6 | 16% | 32% | 50 | 1-2 | 0-1 |
| 4 | Ossuary Amalgamation | giant | 14 | 1.1-1.4 | 1.2 | 32% | 45% | 75 | 1-2 | 0-1 |
| 5 | Fleshmancer | caster | 31 | 0.7-0.9 | 4.5 | 10% | 22% | 45 | 1-2 | 0-1 |
| 6 | The Unfinished (its redo) | giant | 16 | 1.1-1.4 | 1.3 | 35% | 50% | 95 | 2-3 | 1 |
| 7 | Carrion Queen | quick | 40 | 0.5-0.6 | 5.0 | 20% | 35% | 40 | 2-3 | 1 |
| 8 | Cantor | caster | 34 | 0.7-0.9 | 5.0 | 11% | 25% | 55 | 2-3 | 1 |
| 9 | Hollow Stag | quick | 40 | 0.5-0.6 | 5.0 | 20% | 35% | 40 | 2-3 | 1 |
| 9 | Troll Chieftain (side) | giant | 16 | 1.1-1.4 | 1.3 | 35% | 50% | 50 | 2-3 | 1 |
| 9 | Mist Wolf (side) | quick | 40 | 0.5-0.6 | 5.0 | 20% | 35% | 20 | 2-3 | 1 |
| 10 | Drowned Eye | giant | 22 (held) | 1.1-1.4 | 1.3 | 35% | 50% | 95 | 2-3 | 1 |
| 11 | Crier | swarm-caller | 28 (held) | 0.7-0.8 | 3.7 | 13% | 26% | 60 | 3 | 1-2 |
| 12 | Rat King | bruiser | 34 | 0.6-0.7 | 4.2 | 19% | 37% | 65 | 3 | 1-2 |
| 13 | Scraper | bruiser | 21 (held) | 0.6-0.7 | 2.5 | 19% | 37% | 65, the pair | 3 | 1-2 |
| 13 | Quill | quick | 31 (held) | 0.5-0.6 | 3.2 | 21% | 37% | 65, the pair | 3 | 1-2 |
| 14 | Physician | swarm-caller | 25 | 0.7-0.8 | 3.7 | 13% | 26% | 60 | 3 | 1-2 |
| 15 | Censor | caster | 36 | 0.7-0.9 | 5.2 | 12% | 26% | 60 | 3 | 1-2 |
| 16 | Princess | quick | 44 | 0.5-0.6 | 5.5 | 22% | 38% | 50 | 3-4 | 2 |
| 17 | Prince | quick | 44 | 0.5-0.6 | 5.5 | 22% | 38% | 50 | 3-4 | 2 |
| 18 | Queen | caster | 37 | 0.7-0.9 | 5.5 | 12% | 28% | 65 | 3-4 | 2 |
| 19 | King | giant | 22 (held) | 1.1-1.4 | 1.4 | 38% | 55% | 115 | 3-4 | 2 |
| 20 | Moth | caster | 39 | 0.7-0.9 | 5.8 | 13% | 29% | 80 | 3-4 | 2-3 |
| End | Warped Wordsmith | finale | 36 | 0.6-0.8 | 4.0 | 30% | 55% | 150 | 5 or more: a careless player does not beat him | all 3; he must come ready |

- **The Headsman** (his words): faster (36 moves a minute, from 21), more damage (his lunge 26% of a usual floor 2 hero, from
  24%; his heaviest 45%, from 42%), less life (a good player's fight about 30 s, from about 85). His flurry already takes 71% of a
  whole floor 2 Ranger today: more damage leans on rule 3c, so his flurry's cuts are a lever of their own.
- **The Unfinished** (his words; not built now, “There is no need to do anything to the quarry boss since it's getting redone”):
  slow (about today's pace, 16 moves a minute; his wind-ups kept long, 1.1 to 1.4 s), crushing (35% of a usual floor 6 hero a blow,
  from 10%; his stomp 50%, from 13%), a large life (a good fight about 95 s, from about 75). This is what his redo should follow.
- **The pair of floor 13** fight together: each at three fifths of his profile's pace, and one fight's length for the two.

### Today against target, and the levers

**Today** is the model's reading of the game as it is (main ecb4f773; nothing run in Godot): the pace from each boss's own rule
(his `ACTS`: the biggest ready move, its length, `after`, `cooldown`, `first`; Swift and Frenzied as the game has them); the
damage from the formulas; the fight's length from the test heroes' gear, set on Build's two runs. **The good player's hits a
minute today are not in this table**: the model has only two (the Chained One 0 to 0.2 a minute, the Headsman 1.6): almost
nothing lands on a player who dodges, as he said. The fight run measures them all.

| Floor | Boss | Moves to dodge a minute | Warnings, s | Basic blow | Heaviest | Good fight, s | The levers that move him |
|---|---|---|---|---|---|---|---|
| 1 | Warden | 12 → **20** (×1.7) | 0.95 → **0.8-1.0** | 8% → **9%** | 10% → **15%** | 18 → **25** | waits (`after`, 1.5 to 2.4 s today: the longest of all), cooldowns; a little life |
| 2 | Headsman | 21 → **36** (×1.7) | 0.89 → **0.5-0.6** | 24% → **26%** | 42% → **45%** | 85 → **30** (×0.35) | waits, cooldowns, chains (a lunge on a lunge, after a dash or the wheel), act clocks (warnings), walking pace; blow multiplier a little up, the flurry's cuts; **life multiplier down** |
| 3 | Chained One | 16 → **29** (×1.8) | 1.61 → **0.6-0.7** | 10% → **16%** | 16% → **32%** | 65 → **50** | part g's: act clocks, waits, cooldowns, the hook chained on, walking pace; blow multiplier; life multiplier a little down |
| 4 | Ossuary Amalgamation | 14 → **14** | 1.36 → **1.1-1.4** | 11% → **32%** (×2.8) | 20% → **45%** | 67 → **75** | **blow multiplier** (devour, the fan); pace and warnings as today; life a little up |
| 5 | Fleshmancer | 14 → **31** (×2.2) | 1.05 → **0.7-0.9** | 11% → **10%** | 13% → **22%** | 117 → **45** (×0.38) | waits (`after` 0.8 to 1.0 today), cooldowns, act clocks; the heavy moves' blows (rings, rising) up, his shards as today; **life multiplier down** (5577, a lair boss's) |
| 6 | The Unfinished | 15 → **16** | 1.45 → **1.1-1.4** | 10% → **35%** (×3.6) | 13% → **50%** | 75 → **95** | for its redo: **blow multiplier**; life multiplier up; pace and wind-ups kept slow |
| 7 | Carrion Queen | 13 → **40** (×3.1) | 1.28 → **0.5-0.6** | 11% → **20%** | 18% → **35%** | 32 → **40** | her roaming hops fewer between moves (`QUEEN_ROAM`), waits, cooldowns, act clocks, a dive chained on a rake; blow multiplier; life a little up |
| 8 | Cantor | 21 → **34** (×1.6) | 0.98 → **0.7-0.9** | 12% → **11%** | 12% → **25%** | 65 → **55** | waits, cooldowns, his procession's pace; the rockfall's blow up; life a little down |
| 9 | Hollow Stag | 13 → **40** (×3.1) | 0.95 → **0.5-0.6** | 19% → **20%** | 28% → **35%** | 66 → **40** (×0.61) | his bounds between blows fewer, cooldowns (the charge), act clocks; blows as today; **life multiplier down** |
| 9 | Troll Chieftain (side) | 14 → **16** | 1.21 → **1.1-1.4** | 8% → **35%** (×4.5) | 8% → **50%** | 18 → **50** (×2.8) | **blow multiplier** (his acts' `dmg` read, as the bosses' are: today one roll for every blow); **life multiplier up** |
| 9 | Mist Wolf (side) | 15 → **40** (×2.7) | 0.69 → **0.5-0.6** | 7% → **20%** (×3) | 7% → **35%** | 15 → **20** | waits, cooldowns, chains (a claw on a bite); **blow multiplier** (her acts' `dmg` read); life a little up |
| 10 | Drowned Eye | 22 → **22** (held) | 0.93 → **1.1-1.4** | 12% → **35%** (×3) | 29% → **50%** | 63 → **95** (×1.5) | **blow multiplier** (his arms' slams, the waves, the eye's slam: `HURTS`); the tentacles' pace held (his “The tentacles hit too often.”); life multiplier up |
| 11 | Crier | 28 → **28** (held) | 1.13 → **0.7-0.8** | 8% → **13%** | 11% → **26%** | 59 → **60** | act clocks (the tolls' bursts sooner), blow multiplier (proclaim, the shout); his crowd as today |
| 12 | Rat King | 16 → **34** (×2.1) | 1.17 → **0.6-0.7** | 9% → **19%** (×2.2) | 12% → **37%** | 56 → **65** | waits, cooldowns, act clocks, walking pace, a bite chained on his roll's stop; **blow multiplier** |
| 13 | Scraper | 21 → **21** (held) | 0.69 → **0.6-0.7** | 10% → **19%** (×1.9) | 22% → **37%** | 77 → **65** (the pair) | **blow multiplier**; life a little down (the pair's: his shield, 1183, in it) |
| 13 | Quill | 31 → **31** (held) | 0.74 → **0.5-0.6** | 17% → **21%** | 15% → **37%** | 77 → **65** (the pair) | the ink lines' blow up; act clocks a little; life a little down |
| 14 | Physician | 9 → **25** (×2.8) | 1.77 → **0.7-0.8** | 9% → **13%** | 19% → **26%** | 53 → **60** | waits, cooldowns (the draw), act clocks of his rap and draw (his diagnosis stays a long mark: it is his operation's warning); blow multiplier a little |
| 15 | Censor | 15 → **36** (×2.4) | 0.95 → **0.7-0.9** | 10% → **12%** | 15% → **26%** | 66 → **60** | waits, cooldowns (the strike-through, redact), walking pace (0.8 tiles a second); his heavy moves' blows up |
| 16 | Princess | 28 → **44** (×1.6) | 0.90 → **0.5-0.6** | 10% → **22%** (×2.1) | 10% → **38%** | 34 → **50** (×1.5) | her darts between moves fewer, waits, cooldowns, act clocks; **blow multiplier**; life multiplier up |
| 17 | Prince | 24 → **44** (×1.8) | 0.88 → **0.5-0.6** | 11% → **22%** (×2) | 16% → **38%** | 35 → **50** (×1.4) | his darts between blows fewer, cooldowns, act clocks; **blow multiplier**; life multiplier up |
| 18 | Queen | 16 → **37** (×2.4) | 1.14 → **0.7-0.9** | 12% → **12%** | 19% → **28%** | 36 → **65** (×1.8) | waits, cooldowns (the glass, shatter), act clocks; her heavy moves up; **life multiplier up** |
| 19 | King | 22 → **22** (held) | 1.07 → **1.1-1.4** | 12% → **38%** (×3.3) | 17% → **55%** | 38 → **115** (×3) | **blow multiplier** (his charge, the crown's weight); **life multiplier up**; pace and warnings as today |
| 20 | Moth | 20 → **39** (×2) | 1.12 → **0.7-0.9** | 14% → **13%** | 18% → **29%** | 83 → **80** | her moves off the wingbeat's wait (each waits for her 2.4 s beat today), cooldowns; her eyes and phantoms up; life as today |
| End | Warped Wordsmith | 20 → **36** (×1.8) | 1.00 → **0.6-0.8** | 26% → **30%** | 32% → **55%** | 127 → **150** | the gaps between his moves (0.45 to 0.95 s), Winded and Spent shorter; his heavy words up (held by rule 3a); life a little up |

The levers, named (their numbers set by tuning): **waits** (each move's `after`); **cooldowns** (`cooldown`, `first`); **warnings**
(the move's clock run faster, `rate`, and its marks laid later: part g's way); **chains** (a move begun at once as another ends,
part g's hook); **walking pace** (`GAIT.pace`, `stopAt`, `slack`; for the roamers, the hops, bounds and darts between moves); **blow
multiplier** (part d's `BOSS_HIT` for the kind, and a move's own `dmg` where one move alone is short); **life multiplier**. For a
giant, one more: **his areas**, as big as his body (a crushing blow must be hard to step clear of in its long warning, or a good
player is never struck).

**Furthest off** (the three measures together): the two **side bosses** (made as elites: blows a fifth to a third of their
target, their fights a third to three quarters), **the King** (a third of a giant's blow, a third of a giant's fight), **the Carrion Queen**
and **the Hollow Stag** (a third of the quick pace), **the Fleshmancer** (half the pace, a fight two and a half times too long),
**the Drowned Eye** (a third of the blow), **the Rat King**, and **the Headsman** (a fight almost three times too long). Nearest:
the Crier, the Quill, the Cantor, the Moth, the Scraper and the Warped Wordsmith.

**How many bosses grow in what**: pace grows in 18 of the 24 (held in the Amalgamation, the Drowned Eye, the King, the Crier and
the floor 13 pair); the blow grows most in the giants (×2.8 to ×4.5), the Mist Wolf (×3) and the quick ones of floors 16 and 17
(×2), and hardly at all in the casters; the fight comes down most in the Headsman, the Fleshmancer and the Hollow Stag (to a third
or two thirds), a little in the Chained One, the Cantor, the Censor and the floor 13 pair, and grows in the giants, the side
bosses, the Warden, the Carrion Queen, the Princess, the Prince and the Queen. Not a blanket: each boss by his own profile.

**A rule of his to ask about first.** His rulebook (“Bosses: long fights from what you dodge, not from more life”, since 23 Oct):
“its life is not raised to make a fight last”. His words of 1 Dec ask the quarry boss for “a large health pool”, and the giant's
profile (and the Queen's, the Princess's, the Prince's longer fights) would raise some bosses' life. So, before any life goes
up, he is asked (below, The choice for him). Until he says yes, a fight that must grow longer grows first from what he dodges
(more moves, bigger areas: the rulebook's way), and its life is not raised; the lives that come down (the Headsman, the
Fleshmancer, the Hollow Stag) the rule allows.

### The order to balance them in

1. **The Chained One** (the sample, the bruiser's pattern): part g's numbers as the start, his life with them.
2. **The Headsman** (the quick pattern; his words).
3. **The Ossuary Amalgamation** (the giant pattern, while the Unfinished waits; and floor 4 after 2 and 3).
4. **The Fleshmancer** (the caster pattern; far off).
5. **The Warden**, set gently below floors 2 to 5 once they stand.
6. The rest of the first act by floor: the Carrion Queen, the Cantor, the Hollow Stag, the Troll Chieftain and the Mist Wolf, the
   Drowned Eye.
7. The second act by floor: the Crier (the swarm-caller's pattern), the Rat King, the Scraper and the Quill together, the Physician,
   the Censor.
8. The third act by floor: the Princess, the Prince, the Queen, the King, the Moth.
9. **The Warped Wordsmith** last, against the strongest heroes.
10. **The Unfinished** when its redo comes, to its profile above.

Each boss is tuned in the fight run until he is within a fifth of his targets on every measure; each floor's then sets the next's
start, so the rise stays gentle. A film of each kind's first (the Chained One, the Headsman, the Amalgamation, the Fleshmancer, the
Crier) goes to him for his yes before the rest of that kind (PICTURES FIRST: their pictures play faster).

### What Build does for it (once he has said yes to the plan)

- **The profile run**: part g's test run (`--only=bosshitfight`) for any boss, with `BOSS_FEAR` off and on: the six test heroes
  of his floor, the careless player and the good one (part g: 0.3 s to react, out at 4.6 tiles a second, else his evade, one every
  4 s). For each: moves begun and warnings a minute; each warning's length; hits landing a minute (the good player's); harm per
  landed blow as a share of the hero whole (his basic and his heaviest); the fight's length; flasks drunk; falls; and the worst
  move or chain at the top of its roll on a whole hero (no more than 80%). One line a boss, today and target beside it.
- **The levers behind `BOSS_FEAR`**, boss by boss, as part g's are for the Chained One (a `FEAR` table in his script: each move's
  `rate`, `after`, `cooldown`, `first`, its chain; his pace), `BOSS_FEAR_HIT` for his blow, and **a life multiplier for his kind**
  laid as he is made while the switch is on (`monster.gd setup`), so that he can play it before the floors' files change; once he
  says yes, the files and `BOSS_LIFE.times` (`defs.ts`) take the numbers.
- Nothing more till then: part f's change to the floor 2 file and `BOSS_LIFE.times` is not made.

## i. The Chained One, tuned

**HIS WORDS**, 1 Dec 2026: “Then balance him.  Take damage speed and life into account and balance him.  It’s not a giant
blanket “triple their damage” “halve their life”.  Balance it” — “And look at each boss and what they should be in terms of
those metrics.” His yes to the plan: “Yes, every boss (Recommended)”; and to the rulebook line: “Yes, add that line
(Recommended)”.

The Design lane tuned him in Build's fight run (`--only=bossprofile --boss=chained`, `--fear=`; branch
build/let-bosses-attack-again-before-the-barrier-refil at af24fe9e), all his levers together, to his BRUISER targets (part h).
The numbers are in `godot/scripts/boss_fear.gd`, his entry; **`BOSS_FEAR` stays OFF** (the run turns it on for itself). Nothing
here is in the game until he has seen the film and said yes (PICTURES FIRST: his pictures play faster).

### The final numbers (`boss_fear.gd`, "chained")

| Lever | Today | Part g (the start) | **Tuned** | What it does |
|---|---|---|---|---|
| life | ×1 (2025) | ×1 | **×0.6 (1215)** | down, as the rulebook allows: a good fight of about 50 s |
| hit (his blows) | ×1 | ×1.25 | **×1.35** | his basic blow 16% of a hero; the cap and the 2.5 s breath as built |
| pace (his walk), stopAt, slack | 1.1 tiles a second, 2.1, 0.7 | ×1.4, 1.6, 0.3 | **×1.6 (1.76 tiles a second), 1.6, 0.3** | 2.6 and 3.9 as his chains break: never faster than the hero (4.6) |
| lash: rate, after, chain | 1, 0.4, – | 1.4, 0.1, hook | **1.45, 0.05, hook** | 2.48 s a lash; the forehand warned 0.60 s |
| the crack's mark (`crackMark`), turned to the hero | 2.33, no | 2.2, yes | **2.03, yes** | its lane 0.62 s before it |
| whirl: rate, after, cooldown, first, chain | 1, 0.6, 10, 5, – | 1.3, 0.15, 6, 2.5, hook | **1.0, 0.15, 4, 2, none** | its warnings as today (in the band); far more often |
| his spin (`whirlExtra`), his chase in it | 2, 1.7 | 1, 2.4 | **0, 2.4** | 3.4 s a whirl (5.4 today); at most four chains |
| hook: rate, after, cooldown, first | 1, 0.15, 8, 2.5 | 1.4, 0.1, 4.5, 1.25 | **1.2, 0.1, 2, 0.5** | its line 0.69 s before it bites |
| ball: rate, after, cooldown, first, chain | 1, 0.6, 12, 7, – | 1.3, 0.15, 7, 3.5, hook | **2.0, 0.15, 3, 2, hook** | 2.24 s a throw (4.48 today) |
| the ball's mark (`ballMark`) | 1.5 | 1.65 | **1.21** | its spot 0.63 s before it lands |

### The final table: today, tuned, target

The full run of the table as committed (the six floor 3 test heroes, the careless player and the good one, the switch off then
on; 6.4 minutes; `--fixed-fps 30 --phone=1266x585 --touch=1`, headless). Part g's column is Build's run of its numbers.

| | Today (switch off) | Part g | **Tuned** | Target (part h) |
|---|---|---|---|---|
| moves begun a minute | 12.9 | 18.7 | **18.2** | |
| moves to dodge a minute (good) | 18.7 | 24.9 | **23.7** (melee 30, ranged 20) | 29 |
| warnings, s | 0.60-0.87 | 0.36-0.80 | **0.42-0.80**: lash 0.60, crack 0.62, whirl's chains 0.70, its ring 0.60, hook's line 0.71, ball 0.63; the blow waiting 0.42; a chain torn loose 0.80 (as today) | 0.6-0.7 |
| good: hits taken a minute | 1.0 | 5.7 | **4.3** (the Brawler 11.7; the other five 2.8) | 3.6 |
| good: flasks, falls | 0.2, 0 | 1.0, 0.7 | **0.7, 0.2** (the fall the Brawler's; the other five none) | 0-1, 1 in 10 at most |
| good: fight, s | 72 | 78 | **47** | 50 |
| careless: falls, flasks, fight | 3.2, 3, 61 s | 5.2, 3, 62 s | **1.3, 3, 34 s** | 1-2 falls |
| basic blow (the lash's first), heaviest | 11%, 17% (the crack) | 14%, 19% (the ball) | **16%, 23% (the ball)** | 16%, 32% |
| worst move or chain, top of roll | 90% (the whirl, a Ranger: fell) | 84% (whirl then hook, a Warlock: fell) | **53% (the lash, a Ranger)** | 80% at most |
| worst one harder blow, top of roll | none | 25% | **30% (the ball)** | 60% at most |
| his life | 2025 | 2025 | **1215** | |

Within a fifth of every target but two: **the heaviest blow** (23% of 32%) and **the blow waiting's warning** (0.42 s): both
want a lever the table does not have (below). Moves to dodge are 18% under (within a fifth); the good player's hits 19% over,
all of it the Brawler's.

### What was favoured, and why

- **The warnings over the pace.** At the band's warnings (0.6 to 0.7 s) his moves cannot be run much faster than today: the
  lash's warning is its start (1.45 at most), the whirl's chains and ring are 0.6 to 0.7 s only at today's clock, the hook's
  line only near 1.2. So his pace comes from everything else: waits down to 0.05 to 0.15 s, cooldowns of 2 to 4 s, his moves
  ready almost at once, his spin two seconds shorter, the ball's mark laid earlier in its own clock so it can be thrown twice as
  fast. He begins 18 moves a minute, about as many as his moves' own lengths allow, and a good melee hero dodges 30 a minute
  (the target); a ranged one 20 (his hook and his ball, a lash when he walks in). The mean, 23.7, is the price of keeping every
  warning readable. His walk ×1.6, not ×2: tried, ×2 gave no more moves, and he would outrun the hero with both chains broken.
- **The hook's line over its blow waiting.** At rate 1.2 the line warns 0.69 s; the blow waiting (for a hero already caught)
  0.42. Its mark is laid at a fixed moment of his clock: no lever lays it earlier. A `hookMark` lever (as `crackMark` and
  `ballMark`) would put both in the band: for Build.
- **His basic blow over his heaviest.** One blow multiplier moves every blow alike, and his moves' own weights (the lash 0.9,
  the ball 1.5) hold the heaviest at about 1.4 times the basic. The basic blow is the one felt all fight, so it was set to its
  16%; the ball then takes 23%, not 32%. ×1.8 would give the ball 32% and every lash 21%. A lever for one move's blow (part h
  names it: a move's own `dmg` where one move alone is short) would bring the ball up alone: for Build.
- **Four fifths kept, by the chains.** The whirl no longer chains the hook on: the whirl then the hook took 84% of a whole
  Warlock in part g's run, and 80% when tried again here (try F). His spin is two seconds shorter (at most four chains), so a
  hero held in it, the Brawler in his combo too, is not held long: his worst on is 53%, from 90% today. The lash and the ball
  still chain the hook on (he pulls you back in, the bruiser's mark): the ball then the hook came to 52% to 62% in the tries.
- **His life down, to ×0.6 (1215).** The good fight 47 s, the careless player's falls 1.3 (from 3.2 today): a careless player is
  meant to fall, once or twice on floor 3. His rulebook allows a life to come down; nothing here raises one.

### A finding for Build and Design: the Brawler's combo

The good Brawler is struck far more than any other good hero, today and tuned: 5.7 moves a minute today (the other five none),
11.7 tuned (the other five 2.8), and the one fall of the good players. His combo locks him while it plays, so the run's good
player, who lets it go (his R) to step out, still starts late. It is the hero's, not the boss's: detuning the Chained One for him
would leave him toothless against the other five. Without the Brawler the good player's hits are 2.8 a minute, a little under the
target; if the Brawler's lock is eased, the boss can be pressed a little more (the hook's blow waiting, his chains). For Build
(can the Brawler's combo be let go at once, as for a dodge?) and for Design (is the lock part of the Brawler's price?).

### The tries (the switch on; one fight a hero a player; the run is fixed, but a small change can turn a fight, so read ±1)

| Try | What changed | Moves to dodge | Good: hits, fight | Careless: falls | Basic, heaviest | Worst |
|---|---|---|---|---|---|---|
| A | life 0.65, hit 1.4; lash 1.3 (crack 2.1); whirl 1.0, spin 0.5, no chain; hook 1.15 | 21.5 | 2.7, 51 s | 1.7 | 16%, 24% | 67% (whirl) |
| B | + lash 1.4 (crack 2.07), after 0.05; cooldowns whirl 4.5, hook 3.5, ball 5.5; firsts 2, 1, 3; walk 1.5 | 20.5 | 3.0, 53 s | 1.7 | 17%, 22% | 59% |
| C | + walk 2.0; ball 1.6 (mark 1.46); hook first 0.5 | 23.9 | 4.1, 52 s | 1.7 | 17%, 22% | 62% (ball then hook) |
| D | + lash 1.45 (crack 2.03); spin 0; hook 1.2, cooldown 2.5; ball cooldown 4.5; whirl 4 | 23.7 | 4.2, 55 s | 2.0 | 17%, 23% | 60% |
| E | + ball 2.0 (mark 1.21); life 0.6; hit 1.35 | 23.9 | 4.1, 48 s | 1.5 | 16%, 24% | 52% |
| F | E + the whirl chains the hook; hook cooldown 2; whirl 3.5 | 22.0 | 4.2, 47 s | 2.0 | 16%, 24% | **80%** (whirl then hook): dropped |
| G | E + hook 2, whirl 3.5; lash after 0; firsts ball 2, whirl 1.5 | 24.1 | 5.2 (the Brawler 17, 4 falls), 48 s | 1.5 | 17%, 24% | 53%: not kept |
| H | E + walk 1.6 | 23.8 | 4.4, 50 s | 1.5 | 16%, 22% | 61% |
| I | H + ball cooldown 3, hook 2; ball first 2 | 24.3 | 4.4, 48 s | 1.5 | 16%, 22% | 52%: **kept** |
| The table | I written into `boss_fear.gd`; the full run, both sides | 23.7 | 4.3, 47 s | 1.3 | 16%, 23% | 53% |

### What comes next

- **The film for him** (Build's `--only=bossprofilefilm`, with these numbers), his pictures faster (the lash ×1.45, the hook ×1.2,
  the ball ×2): his yes before `BOSS_FEAR` goes on for the Chained One, and before the rest of the bruisers.
- On his yes: his life into the floor 3 file and `BOSS_LIFE` (×0.6), as part h says.
- For Build: a `hookMark` lever and a lever for one move's blow (the ball's), so that the last two targets can be met; the
  Brawler's combo (above).
- Then the Headsman (part h's order), the quick pattern.

## j. The Headsman, tuned

**HIS WORDS**, 1 Dec 2026: “The headsman does flips and attacks quickly, he should be faster, deal more damage, but have less
life.” — “He’s not scary, you just run out of potions because he takes forever to kill.” — “Put the headsman back into the
pool to be balanced properly” — “Then balance him.  Take damage speed and life into account and balance him.  It’s not a giant
blanket “triple their damage” “halve their life”.  Balance it”.

The Design lane tuned him in Build's fight run (`--only=bossprofile --boss=headsman`, `--fear=`; branch
build/wire-the-headsman-for-his-profile at bd3ce4b1), all his levers together, to his QUICK targets (part h, floor 2). The
numbers are his entry in `godot/scripts/boss_fear.gd` (branch design/tune-the-headsman). `BOSS_FEAR` is on (for the Chained
One), so **his entry makes him act so at once**: on this branch only; the main line waits for his yes to a film (PICTURES
FIRST: his wheel, his flurry and his vault play faster).

### The final numbers (`boss_fear.gd`, "headsman")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (2002) | **×0.32 (641)** | down, as the rulebook allows: a good fight of about 34 s, from 83 |
| hit (his blows) | ×1 | **×1.2** | his lunge 27% of a hero; the cap and the 2.5 s breath as built |
| pace (his walk); stopAt, slack | 2.6 tiles a second; 2.6, 0.6 | **×1.6 (4.2 tiles a second)**; as today | he closes again at once when a hero steps out (the hero's 4.6) |
| lunge: rate, after, far | 1, 0.4, 3.4 | **1.0, 0.05, 3.7** | warned 0.60 s, as today (the band's top); thrown again at once; from as far as it reaches |
| dashL, dashR: cooldown, chain | 4.5, – | **10, lunge** | half as many bounds, and each one a lunge on at once: he bounds aside and strikes |
| flurry: rate, after, cooldown, first, near, far | 1, 0.5, 8, 3, 2.2, 6.2 | **1.1, 0.15, 3, 1, 4.2, 6.6** | only on a hero 4.2 off or more, where its last cut falls; then often; warned 0.56 s |
| wheel: rate, after, cooldown, first | 1, 0.5, 9, 5 | **1.35, 0.1, 2.5, 1.5** | warned 0.59 s (0.80 today); ready again 2.5 s after it (9 today): 7.2 a minute, from 4.2 |
| vault: rate, after, cooldown, first, near | 1, 0.6, 11, 6, 3.7 | **1.2, 0.15, 3.5, 0.5, 3.5** | thrown on any hero its slam can reach (3.5 tiles off and more), every 3.5 s; it opens the fight |
| the vault's mark (`vaultMark`) | 0.26 (warned 1.18 s) | **0.78** | its spot marked 0.55 s before the slam |
| the vault's own blow (`vault.hit`) | ×1 | **×0.88** (×1.06 in all) | about 44% of a usual hero, his heaviest; 56% at the top of its roll on the smallest (the Tinkerer), under three fifths |
| chains: lunge, wheel, flurry, vault | – | **none** | the wheel then the lunge took 66% to 76% in the tries and doubled the hits |
| the flurry's cuts, the wheel's gap, the dashes' shared wait | 0.7, 0.7, 1.0; 11/30 s; 2 s | as today | |

### The final table: today, tuned, target

The full run with his entry (the six floor 2 test heroes, the careless player and the good one; `--fixed-fps 30
--phone=1266x585 --touch=1`, headless; 2 Dec 2026). Today is the same run's switch off. The run is fixed, but a small change can
turn a fight: the column "×1.17" is the full run once more with his blows ×1.17 and the vault ×0.85, the rest the same, to show
how far one run moves.

| | Today (switch off) | **Tuned** | ×1.17 (a second run) | Target (part h) |
|---|---|---|---|---|
| moves begun a minute | 35.2 (lunge 13.7, dashes 14.3, wheel 4.2, flurry 2.6, vault 0.1) | **37.2** (lunge 20.8, dashes 8.1, wheel 7.2, vault 1.2) | 37.0 | |
| moves to dodge a minute (good) | 18.1 | **27.8** | 27.6 | 36 |
| warnings, s | 0.60-1.18: lunge 0.60, wheel 0.80, the vault's mark 1.18 | **0.55-0.60**: lunge 0.60, wheel 0.59, the vault's mark 0.55 (the flurry 0.56 in the tries) | 0.55-0.60 | 0.5-0.6 |
| good: hits taken a minute | 5.1 (the Brawler 12.1) | **7.7** (the Brawler 16.6; the other five 5.9) | 5.9 (the Brawler 14.2; the other five 4.2) | 4.5 |
| good: flasks, falls | 1.2, 0.2 | **1.2, 0.3** (both falls the Brawler's; the other five none) | 1.0, 0 | 0-1, 1 in 10 at most |
| good: fight, s | 83 | **34** | 34 | 30 |
| careless: falls, flasks, fight | 3.8, 3.0, 72 s | **1.8, 2.8, 25 s** | 0.8, 3.0, 26 s | 1-2 falls |
| basic blow (the lunge) | 23% | **27%** | 26% | 26% |
| heaviest blow | 23% (the lunge) | **27% (the lunge)**: the vault, about 44%, landed too seldom in the run to be counted (below) | 26% | 45% |
| worst move or chain, top of roll | 44% (the wheel, a Ranger) | **47% (the wheel, a Tinkerer)** | 53% (the vault, a Tinkerer) | 80% at most |
| worst one harder blow, top of roll | none harder | **36% (the lunge)** | 35% (the lunge) | 60% at most |
| his life | 2002 | **641** | 641 | |

Within a fifth of every target but three: **moves to dodge** (27.8, 23% under; ×1.5 of today), **the good player's hits**
(7.7; the Brawler's lock, 16.6 of it: the other five 5.9 in this run and 4.2 in the second, about the target) and **the heaviest
blow as the run counts it** (27%, the lunge: his heaviest, the vault, about 44%, lands too seldom in the run to be counted; below).
The flasks (1.2) and the good fight (34 s) are within a fifth; everything else in its band.

### What was favoured, and why

- **The warnings over the pace.** His lunge is his pictures' 1.5 s, its blow at 0.6 of it: warned in the band (0.5 to 0.6 s), it
  can be thrown at most about 38 times a minute with nothing else, and he walks, bounds and wheels besides. Shorter warnings buy
  moves but not fairly: at the lunge ×1.1 and the wheel ×1.5 (warned 0.55 and 0.53, try F) the moves to dodge came to 28.2 and
  the good player's hits to 11.1 a minute, flasks 1.5: a good player cannot step out of a lunge warned 0.55 s from two tiles off
  without his evade. So the lunge keeps today's clock (0.60 s, the band's top) and his speed comes from everything else: no
  waits left after his moves (0.05 to 0.15 s), the wheel every 2.5 s, the vault every 3.5, his walk ×1.6, his bounds each a
  lunge on, half as many of them. He begins 37 moves a minute; a good player dodges 28 (today 18).
- **The good player's hits over moves to dodge.** Every shorter warning or chain tried (A, B, C, F) took the hits to 8 to 11 a
  minute and his flasks to 1.5 to 1.8. The kept numbers hold the five heroes without the Brawler at 4 to 6 hits a minute and one
  flask. The Brawler is struck most, as by the Chained One (part i): his combo locks him (Build's and Design's finding there);
  not hidden by detuning the boss.
- **His blows ×1.2 (the lunge 27%, of 26%) for the careless player's falls.** At ×1.17 the careless player fell 0.8 times; at
  ×1.2, 1.8 (his band: one or two). The good player's flasks then 1.2, at the edge of his band (0 to 1).
- **Three fifths over the heaviest blow's 45%.** The vault's own blow ×0.88 (×1.06 in all): about 44% of a usual hero, and at
  the top of its roll 56% of the smallest whole (the Tinkerer). At ×1.14 in all it reached 60% (try I).
- **His life down, to ×0.32 (641).** The good fight 34 s (from 83), the careless player's falls 1.8 (from 3.8). No potions run
  out for a good player: his flasks 1.2 (1.2 today, over a fight two and a half times as long).
- **No chains but the bounds'.** The wheel then the lunge took 66% to 76% of a whole hero (B, C) and doubled the good player's
  hits; the lunge then the vault 63% with the vault harder past three fifths (A). The bounds chain the lunge on: he bounds aside
  and strikes at once, the quick boss's mark.

### His flurry and his vault: made to land where they can, which is seldom in this run

Build found that his flurry and his vault never landed (the flurry's cuts fall 3.4 to 5.5 tiles before him, the vault's slam
6.1; he begins them on heroes 2.2 off and more). Now he begins **the flurry only on a hero 4.2 to 6.6 off** (where its third cut,
the heaviest, falls; its first two fall 2.1 tiles to either side, so a hero straight before him is met only by the third) and **the
vault on a hero 3.5 off and more** (the slam reaches 3.5 to 8.8 tiles before him), each as soon as it is ready again (every 3 and
3.5 s), the vault ready first of all (0.5 s after he wakes), so a hero still far off as the fight starts meets it. So neither is ever wasted on a hero it cannot
reach, and a hero who keeps away from him, a ranged one above all, is met by them at once.

**But in the run's fights the heroes are almost never that far off.** Measured (a print of my own in a try, not kept): he began
his lunges on a hero 2.0 tiles off (the middle of them), his wheel 1.5 to 2.1, his bounds 1.4 to 1.9; the vault and the flurry
3.9 to 4.3. Both the run's players stand in reach of him, and his own moves carry him in (the wheel 2.5 tiles, the vault 3.1,
the flurry 2.3), while a good player steps out of his lunge to the side, not back (the lunge sweeps the half round before him).
So in the final run the vault was begun 1.2 times a minute (it landed once, in the second run: 38%, not made harder) and the
flurry not at all; his heaviest blow in the table is his lunge. Stand-off levers (`stopAt` 4.3 and 4.6, tries B and C) did not
hold him off: one vault or wheel and he is in reach again, and nothing of his steps back. **To make them threats in a close
fight is not in his levers**: either his pictures put the flurry's cuts and the vault's slam nearer (Art), or Build gives him a
bound back before them (a dash away as a lever, say `dashBack`, so that the vault is thrown on a hero he has just left).

### For Build: the film, and two checks to change

- **The film** (`--only=bossprofilefilm --boss=headsman`), his pictures faster: the wheel ×1.35, the flurry ×1.1, the vault
  ×1.2 (the lunge and the bounds as today). Its first hero is the Warrior; a ranged one (`WS_PROFILE_CLS=mage`, his opening
  vault on the hero 6 tiles off) would show the vault, which a close fight seldom does.
- **`--only=bossfearlife` lines 10 and 11** ask for him with no entry (his life 2002 with the switch on; his levers as today):
  with his entry they read 641 and his entry's levers (13 checks, 2 wrong, both these): they are to ask for the entry now.
- `boss_fear.gd`'s head still says he has no entry and that `BOSS_FEAR` acts on the Chained One only; only his entry was changed
  here.

### The tries (the switch on; the six heroes, both players; read ±1 on falls and hits: a small change turns a fight)

| Try | What changed | Moves to dodge | Good: hits, fight | Careless: falls | Basic | Worst |
|---|---|---|---|---|---|---|
| A | life 0.35, hit 1.2, walk 1.4; lunge 1.15 (0.52 s), after 0.1, the vault chained on; wheel 1.4, cooldown 5, the lunge chained on; flurry from 4.2; vault from 3.6, 1.2, mark 0.78, cooldown 4 | 29.2 | 10.8, 34 s | 1.7 | 27% | 63% (the lunge then the vault; the vault alone 63%, past three fifths) |
| B | + stands 4.3 off (slack 0.8); lunge 1.05, reach 3.7; bounds chain the lunge; wheel from 4.5; vault from 3.8, blow ×0.9 | 28.4 | 8.8, 33 s | 1.7 | 28% | 66% (the wheel then the lunge) |
| C | + stands 4.6 off; walk 1.3; lunge 1.0, after 0.3; cooldowns 3 to 3.5 | 27.3 | 8.3, 33 s | 1.2 | 27% | 76% (the wheel then the lunge) |
| D | stands as today; the wheel chains nothing; life 0.32, hit 1.15 | 24.6 | 5.4, 34 s | 0.8 | 25% | 52% (the vault) |
| E | + life 0.3, walk 1.5, lunge after 0.1, wheel cooldown 3 | 25.8 | 6.9, 31 s | 0.8 | 25% | 46% |
| F | E + lunge 1.1 (0.55 s), wheel 1.5 (0.53 s) | 28.2 | 11.1, 30 s | 1.5 | 26% | 43%: dropped (the hits) |
| G | E + hit 1.2, walk 1.6, lunge after 0.05, wheel cooldown 2.5, bounds 7 | 27.4 | 8.5, 31 s | 0.7 | 26% | 47% |
| H | G + life 0.32, bounds 9, the vault's blow ×0.95 | 27.4 | 8.6, 33 s | 1.3 | 28% | 47% |
| I | H + the vault from 3.5 | 27.9 | 7.1 (the other five 5.2), 32 s | 1.2 | 26% | 60% (the vault alone: at three fifths) |
| J | I + the lunge begun from 4.0, the vault's blow ×0.85 | 26.9 | 6.2, 31 s | 1.3 | 27% | 47% |
| K | I + the vault's blow ×0.85, bounds 12 | 28.1 | 7.6, 32 s | 1.3 | 27% | 54% (the vault) |
| ×1.17 | K with bounds 10, hit 1.17, written into `boss_fear.gd`; the full run, both sides | 27.6 | 5.9 (the other five 4.2), 34 s | 0.8 | 26% | 53% (the vault) |
| **The table** | the same, hit 1.2 and the vault ×0.88: **kept** | **27.8** | **7.7 (the other five 5.9), 34 s** | **1.8** | **27%** | **47%** |

### What comes next

- **The film for him**, his yes before the Headsman's entry goes to the main line; then his life into the floor 2 file and
  `BOSS_LIFE` (×0.32), as part h says.
- For Art or Build: the flurry and the vault in a close fight (above).
- Then the Ossuary Amalgamation (part h's order), the giant pattern.

## k. The Hollow Stag, tuned

**HIS WORDS**, of his playtest: “The boss fight with the deer is really good too with the shrinking circle.  His health pool is
pretty good compared to my current damage.  Could be slightly more, maybe 25%.  I don't think he did any damage to me.” And of
every boss: “Bosses don’t really attack fast enough to get through barrier.  By the time they attack again it’s filled back up.”;
asked to balance every boss to his profile, one at a time: “Yes, every boss (Recommended)”.

Tuned in Build's fight run (`--only=bossprofile --boss=stag`, `--fear=`; branch build/tune-bosses-2), all his levers together,
to his QUICK targets (part h, floor 9) and to his playtest: his shrinking circle kept as it is (the wood closes at three
quarters, a half and a quarter, its wall and its fence as they are), his life up by a quarter (his “maybe 25%”: above his
profile's, at his word), his blows and his pace up. **His own switch, `LIVE["stag"]` in `godot/scripts/boss_fear.gd`, is OFF**:
nothing here is in the game until he has seen the film and said yes (PICTURES FIRST: his gore, his charge, his bellow and the
wood's close play faster).

**New for him (Build, in the same branch):** every boss now has **his own switch** (`boss_fear.gd LIVE`: the Chained One and the
Headsman on, as they were; the Stag and the Drowned Eye off), so that each goes live on his yes alone; and **every boss of the
act1 kind** (`act1.gd`: the Stag, the Carrion Queen, the Cantor, the Crier, the Rat King and most of the later ones) reads his
entry's `rate`, `after`, `cooldown`, `first`, `near`, `far`, `chain` and `hit` for each of his moves, and `pace` for his walk,
with no more wiring (a move is named without his kind: `stag.gore.rate`). His own (`stag.gd`): `pace` his bounds as quick (each
as long), `stareEvery` the bounds between his stares (6 to 8 today), `standFor` how long he stands after a move before he bounds
off again (0.25 s today); his charge's lane is drawn by his charge's own clock.

### The final numbers (`boss_fear.gd`, "stag")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (5796) | **×1.25 (7245)** | up a quarter, his words; above his profile's (part h: down), at his word |
| hit (his blows) | ×1 | **×2.6** | his gore 22% of a hero (10% today); the cap and the 2.5 s breath as built |
| pace (his bounds) | 5.5 tiles a second, a bound every 0.6 s | **×1.4** | 7.7 tiles a second, each bound as long |
| stareEvery; standFor | 6 (+0 to 2) bounds; 0.25 s | **12; 0.1 s** | half as many stares; off again at once |
| gore: rate, after, far, chain | 1, 0.3, 2.6, – | **1.65, 0, 2.9, charge** | warned 0.55 s (0.90); again at once while the hero is in reach; from as far as its sweep goes (3.0); the charge on it when ready |
| charge: rate, cooldown, near, hit | 1, 9, 3.2, ×1 | **1.4, 2.5, 2.0, ×0.95** | its lane 0.57 s before it (0.80); every 2.5 s, from 2 tiles: so it comes on a gore, the hero knocked back; about a third of a hero |
| bellow: rate, cooldown | 1, 18 | **1.4, 22** | his roar and the wolves sooner in it; a little less often, so the time goes to his blows |
| close (the wood): rate | 1 | **1.2** | warned 1.17 s (1.40); the circle shrinks as today |
| the stare, the wolves, the wall | | as today | |

### The final table: today, tuned, target

The full run with his entry (the six floor 9 test heroes, the careless player and the good one, his switch off then on;
`--fixed-fps 30 --phone=1266x585 --touch=1`, headless; 4 Dec 2026; 11 minutes). His words are rolled anew for each fight's
visit (BOSS_WORDS_EACH_VISIT): a dozen word sets met in each column; the last column is the same run with **his file's words**
(twin, volatile), his switch on.

| | Today (switch off) | **Tuned** | His file's words | Target (part h) |
|---|---|---|---|---|
| moves begun a minute | 19.8 (gore 12.1, close 3.5, bellow 2.7, stare 1.6, charge 0.1) | **32.5** (gore 22.4, charge 3.3, bellow 2.5, close 2.7, stare 1.5) | 32.3 | |
| moves to dodge a minute (good) | 14.2 | **26.3** | 25.9 | 40 |
| warnings, s | 0.80-1.40: gore 0.90, charge 0.80, the wood 1.40 | **0.55-0.57**: gore 0.55, charge 0.57 (the wood 1.17) | the same | 0.5-0.6 |
| good: hits taken a minute | 3.6 | **6.3** (the Brawler 16.3; the other five 4.3) | 6.3 | 5.0 |
| good: flasks, falls | 0, 0 | **0.5, 1.3** (all the Brawler's; the other five none) | 0.5, 1.2 (the Brawler's) | 1, 1 in 10 at most |
| good: fight, s | 54 | **75** | 69 | 40 (his life up a quarter, his word) |
| careless: falls, flasks, fight | 0, 0, 49 s | **1.5, 3.0, 60 s** | 3.2, 3.0, 59 s | 2-3 falls |
| basic blow (the gore) | 10% | **22%** | 19% | 20% |
| heaviest blow | 11% (the wood) | **30% (the charge)** | 33% (the charge) | 35% |
| worst move or chain, top of roll | 18% | **52% (the gore then the charge)** | 52% | 80% at most |
| worst one harder blow, top of roll | none harder | **49%** | 48% | 60% at most |
| his life | 5796 | **7245** | 7245 | |

Within a fifth of every target but three: **moves to dodge** (26.3, a third under; ×1.85 of today), **the good player's hits**
(6.3; the Brawler's lock again, 16.3 of it: the other five 4.3, under the target) and **the fight** (75 s: his life up a quarter
at his word, where his profile asks it down). The careless player falls 1.5 times with rolled words, 3.2 with his own (twin's
echo): his band, two or three.

### What was favoured, and why

- **His shrinking circle kept**, his words: the closes come at the same shares of his life, the wall and the fence as they were;
  only their warning a little shorter (1.40 to 1.17 s), still the longest of his.
- **His life up a quarter, his words, over his profile.** Part h's QUICK asks his life down (a 40 s fight); his playtest asks it
  up (“maybe 25%”). His word wins: ×1.25. A good fight is 75 s (54 today).
- **His blows up, all of them alike (×2.6).** “I don't think he did any damage to me”: his gore took 10% of a hero today, his
  heaviest 11%; a good player was struck 3.6 times a minute and drank nothing, a careless one never fell. Tuned, his gore takes
  22% (more than a floor 9 hero's Barrier: it gets through), his charge about a third; a careless player falls one to three
  times, a good one drinks about one flask in two fights. The cap (three fifths) and the breath hold as for every boss.
- **The warnings at the band, the pace from what is between his blows.** His gore is warned 0.55 s (the band, 0.5 to 0.6), his
  charge 0.57. At 0.50 (try C) the good player's hits went to 7.7 a minute. His pace comes from everything else: he gores again
  at once while the hero stands in reach, from as far as the sweep goes, bounds 1.4 times as quick, stares half as often and is
  off again at once; and **the charge comes on a gore**: ready every 2.5 s, from 2 tiles, it is begun as a gore ends with the
  hero knocked back (today the charge was almost never begun: 0.1 a minute, for he bounds at the hero and is seldom 3.2 tiles off).
- **Moves to dodge: 26 of 40, as far as his pictures go.** His gore is 2.0 s of pictures at today's clock (1.2 s at 1.65), his
  charge 2.8 (2.0), his bellow 2.6, the wood's close 3.0 (and three closes a fight are his rule); he begins 32 moves a minute and
  is in a move most of the fight. A faster gore would cut its warning under the band. As with the Headsman (part j), the
  warnings were kept.

### The tries (his switch on; one fight a hero a player; read ±1 on falls)

| Try | What changed | Moves to dodge | Good: hits, flasks | Careless: falls | Basic, heaviest | Worst one blow |
|---|---|---|---|---|---|---|
| A | life 1.25, hit 1.8, charge ×1.15; gore 1.6, after 0.1; charge 1.4, cooldown 4, from 3.0; bounds ×1.25; stares every 9 | 21.9 | 6.7, 0.5 | 0.7 | 14%, 28% | 46% |
| B | + hit 2.3, charge ×1.07, from 2.0, the charge chained on the gore; stares every 10 | 19.8 | 5.5, 0.7 | 1.5 | 18%, 35% | 58% |
| C | + hit 2.4; gore 1.8 (0.50 s); charge every 3; bounds ×1.35; stares every 12; bellow 1.4, every 22 | 25.5 | 7.7, 0.5 | 1.2 | 17%, 33% | 60% |
| D | + hit 2.5, charge ×1.0, every 2.5; gore after 0, from 2.9; bounds ×1.4; the wood 1.2; standFor 0.1 | 26.8 | 7.9 (the other five 6.3), 0.7 | 2.5 | 20%, 35% | 59% |
| E | D + gore 1.65 (0.55 s) | 26.8 | 6.9 (the other five 4.9), 0.5 | 1.5 | 18%, 36% | 42% |
| **The table** | E + hit 2.6, charge ×0.95, written into `boss_fear.gd`; both sides | **26.3** | **6.3 (4.3), 0.5** | **1.5** | **22%, 30%** | **49%** |
| His file's words | the table, his switch on, twin and volatile | 25.9 | 6.3, 0.5 | 3.2 | 19%, 33% | 48% |

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=stag`, `WS_PROFILE_FILEWORDS=1`, `WS_PROFILE_FILM=24`, xvfb): the good Warrior
  against him, his file's words both sides, 24 s his switch off and then on; 15 frames a second, 1266 by 584 (the frames' own;
  585 cannot be cut into a phone film's halves). Off: he gores 4 times in 24 s, none lands; on: he gores, charges on the gore,
  bellows, the wood closes; three blows land (the gore 25% and 21%, the charge 39%), the Barrier broken by one gore.
- **His yes** to the film, and his switch goes on (`LIVE["stag"] = true`); then his life into the floor 9 file and `BOSS_LIFE`
  (×1.25), as part h says.
- For Build: the Brawler's combo (part i): struck 16 times a minute by a quick boss, he falls where the other five do not.

## l. The Drowned Eye, tuned

**HIS WORDS**, of his playtest: “blew through the swamp boss with only using the big golem shot” (before his obelisks were mended
to light); of his tentacles, 8 Nov 22:32: “The tentacles hit too often.” And of every boss: “Bosses don’t really attack fast
enough to get through barrier.  By the time they attack again it’s filled back up.”

Tuned by Build in the fight run (`--only=bossprofile --boss=eye`, `--fear=`; branch build/tune-bosses-2) to his GIANT targets
(part h, floor 10): his blows up, his warnings longer, his pace held. **His own switch, `LIVE["eye"]` in
`godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the film and said yes (PICTURES FIRST: his
slams and gazes come slower).

**New for the fight run (Build):** it reads his fight as a player does (`colossus_fight.gd`, every frame): his tentacles' slams
(the line laid toward the hero), the water slams (the waves over the whole stone, a hero on the far half of a meeting pair spared,
and the crash in the middle), the shovel's hooks and the snap, the gaze, the bile and its pools, the eye's slam and the siege's
bolts. The player goes for the nearest tentacle his blows reach, his body in phase 3; his obelisks are not lit (as in the practice
room: a player here cannot set their stones). His levers (`colossus.gd`, `colossus_fight.gd`): `slamRate` (his tentacles' slams),
`eyeRate` (his eye's slam), `gazeRate` (his gazes): each the clock and the pictures of its move; and each of his blows by its own
name for its own `hit` (slam, wave, crash, scrape, snap, gaze, eye, bile).

### The final numbers (`boss_fear.gd`, "eye")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (5520 a bar; three bars and his body) | **×1 (held)** | his fight is long already: see below |
| hit (his blows) | ×1 | **×2** | his slam 23% of a hero (12% today), the waves 17%, a gaze 22%, the eye's slam 32% |
| snap: hit | ×1 | **×0.8** (×1.6 in all) | the heaviest: 37% (32% today), 56% at the top of its roll, under the cap |
| slamRate (his tentacles' slams) | 1 | **0.75** | warned 1.24 s (0.93) |
| eyeRate (his eye's slam) | 1 | **0.75** | warned 1.24 s (0.93) |
| gazeRate (his gazes) | 1 | **0.75** | warned 1.20 s (0.90) |
| the water slams, the shovel, the bile, the siege's bolts; his tentacles' pace | | as today | warned 1.1 s and longer already; his “too often” |

### The final table: today, tuned, target

The fight run (the floor 10 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 4 Dec 2026; a fight held to 400 s at most). His words rolled anew for each fight's visit (BOSS_WORDS_EACH_VISIT).
**Five heroes: the Warlock is left out**, for his bolts never reach the tentacles in the fight run (below).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 19.0 (slam 12.0, rain 2.6, wave 1.6, gaze 1.4, bile 0.9, shovel 0.8, eye slam 0.5: the six heroes') | **17.4** (slam 7.3, rain 3.9, wave 1.7, gaze 1.7, bile 1.0, shovel 0.9, eye slam 0.8) | |
| moves to dodge a minute (good) | 22.5 | **20.3** | 22 (held) |
| warnings, s | slam 0.93, gaze 0.90, eye slam 0.93, hook 1.09, rain 1.10; bile 1.63, wave 2.41, crash 2.59 | **slam 1.24, gaze 1.20, eye slam 1.24, hook 1.20, rain 1.10**; bile 1.63, wave 2.54 | 1.1-1.4 |
| good: hits taken a minute | 2.0 | **1.6** | 1.3 |
| good: flasks, falls | 0, 0 | **0.4, 0** (the Brawler's two) | 1, 1 in 10 at most |
| good: fight, s | 298 (the Ranger not won in 400) | **289** | 95 |
| careless: falls, flasks, fight | 1.4, 4.0, 214 s (the Ranger not won in 300) | **2.6, 5.0, 209 s** | 2-3 falls |
| basic blow (the slam) | 12% | **23%** | 35% |
| heaviest blow | 32% (the snap) | **37% (the snap)** | 50% |
| worst move or chain, top of roll | 45% | **56% (the snap)** | 80% at most |
| worst one harder blow, top of roll | none harder | **56% (the snap)** | 60% at most |
| his life | 5520 | **5520** | |

Within a fifth of the targets: his pace (held), his warnings, the good player's hits and the careless player's falls. Short: his
**basic blow** (23% of 35%) and his **heaviest** (37% of 50%), traded for the careless band (try A). Far off: **the fight** (below).

### What was favoured, and why

- **His fight is long already: his life held.** Part h's “63 s today” was counted by hand from his head (one bar); the fight run
  reads his fight as it is: two tentacles (half a bar each), then three (a third each), then his body, each phase a bar of its own.
  The test heroes take 160 to 390 s at it today (the Warrior and the Mage three minutes; the Ranger and the Tinkerer six). His
  GIANT's 95 s would want his life cut to a third, where his playtest says he went through him too easily: not cut. For Design:
  his target again, by the fight run's count (or his phases' bars made shorter).
- **His blows ×2, not ×2.7.** At ×2.7 (try A) the careless player fell 13 times a fight (the Warlock 47 in 400 s, the Ranger 17,
  the Tinkerer 12): in a fight of three to six minutes, struck nine to sixteen times a minute, he cannot last. At ×2 he falls 2.6
  times (0 to 9), the band; his slam takes 23% of a hero (the floor 10 Warrior's whole Barrier, 128 of his 569: it gets through), his
  snap 37%. The good player is struck 1.6 times a minute and drinks a flask in two or three fights.
- **His warnings into the band, his pace held.** His slams, his eye's slam and his gazes at three quarters of their clocks: each
  warned 1.2 s (0.9 today), the GIANT's band, so a crushing blow is seen coming; his tentacles' pace as it is (his “The tentacles
  hit too often.”): a slam a little less often, for each is longer (7 a minute against 12; 20 moves to dodge a minute, of 22).

### The tries (his switch on; one fight a hero a player)

| Try | What changed | Good: hits, flasks | Careless: falls | Basic, heaviest | Worst one blow |
|---|---|---|---|---|---|
| A | hit 2.7, crash ×0.85, snap ×0.55; slams, eye, gazes ×0.75; six heroes | 1.4, 0.5 | 13.3 (the Warlock 47) | 29%, 37% (the eye's slam) | 56% |
| **B, the table** | hit 2.0, snap ×0.8; slams, eye, gazes ×0.75; five heroes | **1.6, 0.4** | **2.6** | **23%, 37%** | **56%** |

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=eye`, `WS_PROFILE_FILEWORDS=1`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=6`
  (new: the film begins that far into the fight), xvfb): the good Warrior against him, his file's words both sides (frost, twin,
  swift), 30 s of his first phase his switch off and then on; 15 frames a second, 1266 by 584. Off: ten slams, each warned 0.93
  s; on: nine, each 1.24 s, his slam lines out longer before they fall. None lands either side: the good Warrior steps out of
  each (his blows' weight is in the table, not the film).
- **His yes** to the film, and his switch goes on (`LIVE["eye"] = true`).
- **For Build: the Warlock and the tentacles.** In the fight run his hellbolts never reach the Drowned Eye's tentacles (a hero's
  shots end where he cannot stand: over the water), today or tuned: not won in 400 s by either player. The Ranger's arrows reach
  them from the stone's edge. To be looked at in the game.
- His own check (`--only=obelisks`, `WS_FEAR_ON=eye`, xvfb): 20 of 20, his switch on (his phases, the obelisks lit and set, the siege broken, the way home).

## m. The Ossuary Amalgamation, tuned

**HIS WORDS**, 31 Oct 2026, of it: “Let’s make the change plus add the action to all his moves cause he is not intimidating at
all”. And of every boss: “Bosses don’t really attack fast enough to get through barrier.  By the time they attack again it’s
filled back up.”

Tuned by Build in the fight run (`--only=bossprofile --boss=amalgam`, `--fear=`; branch build/tune-bosses-2) to its GIANT targets
(part h, floor 4): its blows up, its warnings into the band, its big moves sooner again, its life a little up. **Its own switch,
`LIVE["amalgam"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the film and said yes
(PICTURES FIRST: its moves play slower).

**New for it (Build, in the same branch):** its levers (`amalgam.gd`), each move's `rate` (its clock and its pictures; the fan's
and devour's marks on the floor as long as the clock takes, and the rain's skulls and the floor's arms laid on that clock),
`after`, `cooldown` and `hit` (each blow named for its move), and `armsRate` (the floor's arms come up later after its slam, the
slam as it is). The fight run reads it (`check_boss_profile.gd`): the fan's dozen arm lines (as `fan_strikes` reads them), devour's
cone and its maw, the rain's skulls and the floor's arms from their marks.

### The final numbers (`boss_fear.gd`, "amalgam")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (3361 with its file's words) | **×1.07** | a little up, as part h says |
| hit (its blows) | ×1 | **×2.3** | its fan 32% of a hero (14% today) |
| devour: hit | ×1 | **×0.67** (×1.54 in all) | devour 38% (25% today), 57% at the top of its roll: under the cap |
| fan: rate | 1 | **0.75** | warned 1.29 s (0.97) |
| devour: rate, cooldown | 1, 12 s | **0.65, 9 s** | its cone marked 1.18 s before it rakes (0.77) |
| floorArms: rate, cooldown; armsRate | 1, 9 s; 1 | **0.75, 7 s; 0.6** | the first arms 1.23 s after the slam (0.62) |
| rain: cooldown | 10 s | **8 s** | its skulls' shadows 2.0 s, as today |
| its crawl, its bone beasts, the rain's and the floor's blows | | as today | (the rain's skulls and the floor's arms are marks, as today's) |

### The final table: today, tuned, target

The fight run (the six floor 4 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 5 Dec 2026; a fight held to 150 s at most). Its words rolled anew for each fight's visit (BOSS_WORDS_EACH_VISIT).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 18.6 (fan 4.0, floorArms 3.9, rain 3.7, burst 3.6, devour 3.4) | **14.6** (floorArms 3.8, rain 3.5, devour 3.5, burst 2.7, fan 0.9) | |
| moves to dodge a minute (good) | 12.4 | **8.8** | 14 |
| warnings, s | fan 0.97, floorArms 0.62, devour 0.77 (rain 2.13) | **fan 1.29, floorArms 1.23, devour 1.18** (rain 2.03) | 1.1-1.4 |
| good: hits taken a minute | 3.1 | **1.2** | 1.2 |
| good: flasks, falls | 0.2, 0 | **0.3, 0** | 0-1, 1 in 10 at most |
| good: fight, s | 70 | **77** (five; the Warlock not won in 150 s once) | 75 |
| careless: falls, flasks, fight | 0, 1.3, 64 s | **0.2, 2.5, 80 s** | 1-2 falls |
| basic blow (the fan) | 14% | **32%** | 32% |
| heaviest blow | 25% (devour) | **38% (devour)** | 45% |
| worst move or chain, top of roll | 37% | **57% (devour)** | 80% at most |
| worst one harder blow, top of roll | none harder | **57% (devour)** | 60% at most |
| its life | 3361 | **3596** | |

On its targets: its warnings, the good player's hits, its fan, its fight. Short: **moves to dodge** (8.8 of 14: each of its moves
is longer now, and it is in a move most of the fight), **the careless player's falls** (0.2 of 1 to 2: struck three times a
minute, he drinks) and **devour** (38% of 45%: at the top of its roll it would pass the cap).

### What was favoured, and why

- **Its warnings into the band, over its pace.** Today it warns 0.6 to 1.0 s, under the GIANT's band (part h read 1.36 from its
  head); each of its big moves now comes slower (its fan at three quarters of its clock, devour at 0.65, the floor's slam at three
  quarters and its arms later after it), so a crushing blow is seen coming: 1.2 to 1.3 s. Its rain, its arms and devour come round
  sooner (every 8, 7 and 9 s), but each takes longer: 15 moves a minute (19 today), 9 to dodge (12).
- **Its blows ×2.3, devour held under the cap.** “not intimidating at all”: its fan took 14% of a hero today, devour 25%; a good
  player was struck three times a minute and never fell. Tuned, its fan takes 32% (more than a floor 4 Warrior's Barrier, 83 of
  305), devour 38%; a good player is struck once a minute and drinks a flask in three fights. At ×2.8 with devour ×0.8 (try A)
  its fan took 40% and devour 53%, 82% at the top of its roll (past the cap).
- **Its life a little up (×1.07)**: a good fight 77 s (70 today), the GIANT's 75.

### The tries (its switch on; one fight a hero a player)

| Try | What changed | Moves to dodge | Good: hits, flasks | Careless: falls | Basic, heaviest | Worst one blow |
|---|---|---|---|---|---|---|
| A | life 1.12, hit 2.8, devour ×0.8; fan, devour, floor ×0.75 | 10.1 | 2.8, 1.7 | 0.8 | 40%, 53% | 82% (rule 3 broken) |
| **B, the table** | life 1.07, hit 2.3, devour ×0.67; fan ×0.75, devour ×0.65, floor ×0.75 and its arms ×0.6; rain, floor, devour every 8, 7, 9 s | **8.8** | **1.2, 0.3** | **0.2** | **32%, 38%** | **57%** |

(Try B's first full run stood still at its fourteenth fight, the good Brawler's, the boss never moving and the next fight never
ending; run again a player at a time, as in the table, every fight played.)

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=amalgam`, `WS_PROFILE_FILEWORDS=1`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=2`,
  xvfb): the good Warrior against it, its file's words both sides (lightning, poison), 30 s its switch off and then on; 15 frames
  a second, 1266 by 584. Off: ten moves, warned 0.62 to 0.97 s (the rain 2.4), two fans land (11% each); on: nine, warned 1.18 to
  1.29 s, its fan's lines out longer before they land; one fan lands (22%).
- **His yes** to the film, and its switch goes on (`LIVE["amalgam"] = true`).
- It has no check of its own beside the fight run.

## n. The Fleshmancer, tuned

**HIS WORDS**, of him, in his rulebook: “a very powerful cultist fleshmancer, human sized, whose spells fill the room and must be
dodged”; and, 17 Oct 2026, 11:37: “The fleshmancer needs a teleport to move around the arena.” And of every boss: “Bosses don’t
really attack fast enough to get through barrier.  By the time they attack again it’s filled back up.”

Tuned by Build in the fight run (`--only=bossprofile --boss=fleshmancer`, `--fear=`; branch build/tune-bosses-3) to his CASTER
targets (part h, floor 5): his waits all but gone, his rings and his fire quicker and more often, his blows up, his life down (the
life that comes down the rulebook allows). His teleport kept. **His own switch, `LIVE["fleshmancer"]` in
`godot/scripts/boss_fear.gd`, is ON** at his yes to the film (5 Dec 2026: “Both (Recommended)”; PICTURES FIRST: his
rings and his fire play faster).

**New for him (Build, in the same branch):** his levers (`fleshmancer.gd`): each move's `rate` (its clock, his pictures, and what
it sends out: his shards, his rings and his fire run on his act's clock, `perils.gd`), `after`, `cooldown`, `first` and `hit`; and
his teleport's two clocks, `blinkEvery` (seconds between his moves before he goes anyway; 12) and `crowd` (how long the hero may
stand by him before he goes; 1.5). While his switch is on, his shards, rings, fire and rising are **his own blows** (each named for
its move), so his blow multiplier, the cap (three fifths of a hero) and the 2.5 s breath meet them as every tuned boss's; with it
off they are as today. His fire burns again and again (ground: as today, never harder). **For the fight run** each thing he sends
out is marked his, so that it weighs his blows today too (`hero.gd peril_by`; nothing in the game reads it), and it reads him: each
fan of shards' lanes (the second as it is drawn up), his rings of hands (two warnings: the first, third and fifth rings at his
first slam, the others at his second), his fire everywhere it reaches round him, and where he rises.

### The final numbers (`boss_fear.gd`, "fleshmancer")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (5577 with his file's words) | **×0.32 (1785)** | a good fight 44 s (111 today) |
| hit (his blows) | ×1 | **×2** | his rings and his rising |
| shards: hit, after | ×1, 0.9 s | **×1.3 (×2.6 in all), 0.15 s** | his basic blow 9% of a hero (4% today); at today's clock (warned 0.69 s, the band's foot) |
| rings: rate, cooldown, after, hit | 1, 9 s, 0.8 s, ×1 | **2.0, 5 s, 0.15 s, ×1.15** | warned 0.86 s (1.71); at most 24% of a hero |
| fire: rate, cooldown, after | 1, 15 s, 1.0 s | **1.25, 6 s, 0.2 s** | warned 0.85 s (1.07); his fire's burning as today |
| raise: after | 0.8 s | **0.2 s** | his dead as today (every 17 s, six at most) |
| rise: hit | ×1 | **×0.8 (×1.6 in all)** | his eruption out of the floor |
| blinkEvery, crowd | 12 s, 1.5 s | **0.8 s, 1 s** | his teleport counted on a shorter clock, for he rests so little between moves now: 1.4 a minute (2.6 today) |

### The final table: today, tuned, target

The fight run (the six floor 5 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 5 Dec 2026; each side a run of its own, each its own data folder; a fight held to 150 s at most). His words rolled anew
for each fight's visit (BOSS_WORDS_EACH_VISIT). His fire's burning is counted as his: each tick a blow, the move once.

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 18.6 (shards 4.7, raise 3.1, rings 2.9, fire 2.8, blink 2.6, rise 2.6) | **21.9** (shards 6.6, fire 5.1, rings 4.4, raise 3.1, blink 1.4, rise 1.3) | |
| moves to dodge a minute (good) | 11.1 | **16.0** (the four ranged heroes 19 to 24; the Warrior 7.5, the Brawler 1.8) | 31 |
| warnings, s | shards 0.69, fire 1.07, rings 1.71 | **shards 0.69, fire 0.85, rings 0.86** | 0.7-0.9 |
| good: hits taken a minute | 3.2 | **3.8** | 4.5 |
| good: flasks, falls | 0, 0 | **0.2, 0** | 0-1, 1 in 10 at most |
| good: fight, s | 111 (the Tinkerer not won in 150) | **44** | 45 |
| careless: falls, flasks, fight | 0, 1.3, 84 s | **0.2, 1.5, 33 s** | 1-2 falls |
| basic blow (the shards) | 4% | **9%** | 10% |
| heaviest blow | 8% (the rings) | **24% (the rings)** | 22% |
| worst move or chain, top of roll | 48% (the fire, the Mage) | **48% (the rings)** | 80% at most |
| worst one harder blow, top of roll | none harder | **39% (the rings)** | 60% at most |
| his life | 5577 | **1785** | |

Within a fifth of the targets: his warnings, his blows, his fight, the good player's hits (3.8 of 4.5) and flasks. Short: **moves
to dodge** (16 of 31) and **the careless player's falls** (0.2 of 1 to 2).

### What was favoured, and why

- **His waits all but gone; his rings and his fire quicker and more often.** Today he rests 0.8 to 1.0 s after each move and his
  rings come every 9 s, his fire every 15; he begins 19 moves a minute, a third of them his dead and his teleport. Tuned, he goes
  from one spell to the next (0.15 to 0.2 s), his rings every 5 s at twice their clock (warned 0.86 s, from 1.71: inside the band)
  and his fire every 6 s at 1.25 (0.85 s): so the room is full of his rings, his fire's burning lanes and his shards together.
- **His shards at today's clock.** They are warned 0.69 s today (the first fan 0.77, the second 0.60), the band's foot: quicker,
  they would pass under it.
- **Moves to dodge: 16 of 31, as far as his spells go.** Each spell is long (his shards 2.7 s of pictures, his rings 3.1 at today's
  clock, his fire 3.4, his dead 2.8); he begins 22 moves a minute and is in one almost all the fight. And a melee hero stands under
  his fans of shards and between his first rings, where nothing reaches him: the Warrior and the Brawler dodge 2 to 8 a minute, a
  ranged hero 19 to 24.
- **His teleport kept** (his “The fleshmancer needs a teleport to move around the arena.”). It is counted only while he is between
  his moves (as the game has it), and tuned he is almost never between them: with today's clocks he went once a minute or less.
  On a shorter clock he goes 1.4 times a minute (2.6 today).
- **His blows ×2, his fire as today.** His shards took 4% of a hero today, his rings 8%; tuned 9% and up to 24% (a fifth or a quarter
  of a floor 5 Warrior whole, more than his Barrier). His fire burns as it did (ground that burns again and again is never made
  harder: part b); most of a good player's hits are its burning.
- **His life ×0.32**: a good fight 44 s (111 today; his CASTER's 45).
- **Short: the careless player's falls** (0.2 of 1 to 2): his dead are as today, and a melee hero stands where his shards and his
  first rings do not reach.

### The tries (his switch on; one fight a hero a player; read ±2 on hits a minute: D and C differ only in the rings' blow)

| Try | What changed | Moves to dodge | Good: hits, fight | Careless: falls | Basic, heaviest | Worst one blow |
|---|---|---|---|---|---|---|
| A | life 0.5, hit 1.6, rings ×1.05; waits 0.15 to 0.2; rings 2.0 every 5, fire 1.25 every 8 (his fire's burning not yet counted) | 14.3 | 0.1, 58 s | 0.2 | 8%, 18% | 28% |
| B | life 0.42, hit 2.0; his teleport every 1.5 s between moves, crowd 1; rings every 4, fire every 6 (his burning counted from here) | 14.2 | 2.9, 52 s | 0.3 | 8%, 21% | 36% |
| C | life 0.38; shards ×1.3, rise ×0.8; teleport every 0.8 | 16.9 | 3.2, 49 s | 0.3 | 11%, 17% | 35% |
| D | C + rings ×1.3 | 18.6 | 7.5, 58 s | 0.5 | 10%, 25% | 44% |
| **E, the table** | life 0.32; rings every 5, ×1.15 | **16.0** | **3.8, 44 s** | **0.2** | **9%, 24%** | **39%** |

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=fleshmancer`, `WS_PROFILE_CLS=mage`, `WS_PROFILE_FILEWORDS=1`, `WS_PROFILE_FILM=30`,
  `WS_PROFILE_FILM_FROM=2`, xvfb): the good Mage against him (a melee hero stands under his shards: the Mage shows them), his
  file's words both sides (poison, flame, power), 30 s his switch off and then on; 15 frames a second, 1266 by 584. Off: seven
  moves (shards twice, rings twice, fire once, his dead twice), his rings warned 1.07 and 1.83 s, his fire 1.07; on: ten (shards
  three times, rings three times, fire twice, his dead twice), his rings warned 0.92 s, his fire 0.85; he falls at 30 s (his life
  a third). The Mage steps out of almost all of it both sides; his fire's burning touches her a few times.
- **His yes** to the film, and his switch goes on (`LIVE["fleshmancer"] = true`); then his life into the floor 5 file and
  `BOSS_LIFE` (×0.32), as part h says.
- Then the Warden (part h's order), gently below floors 2 to 5.

## o. The Warden, tuned

**THE WORDS**: he has none of his own on the Warden's fight. His rulebook: “The first dungeon is gentle”. And of every boss: “Bosses
don’t really attack fast enough to get through barrier.  By the time they attack again it’s filled back up.”

Tuned by Build in the fight run (`--only=bossprofile --boss=warden`, `--fear=`; branch build/tune-bosses-3) to his GENTLE targets
(part h, floor 1). **Made gentler than today**: the fight run finds him harder than part h's sums said (8% and 10% a blow; part c's
sums were against the floor 2 test heroes; the run fights him with the floor 1 test heroes, the Warrior's life 102, no Barrier):
his swing takes a fifth of a floor 1 hero whole (20%), his lockdown more than a quarter (27%); a good player drinks two flasks in
a fight of a minute and more (66 s), a careless one falls one or two times. So his blows come down, his warnings into the band, his
fight shorter. **His own switch, `LIVE["warden"]` in `godot/scripts/boss_fear.gd`, is ON** at his yes to the film (5 Dec 2026:
“Both (Recommended)”; PICTURES FIRST: his swing plays slower).

**New for him (Build, in the same branch):** he is a boss of the old kind (an ordinary monster's moves, `monster_moves.gd`), so
his levers are wired in `monster.gd`: each move's `rate` (its wind-up and its recovery, and his pictures: the lockdown's bars wait
by it too), `after`, `cooldown`, `first` and `hit` (swing, bolts, lockdown, summon); each blow named for its move as it strikes,
his bolts in flight too (`monsters.gd`). **The breath** (2.5 s after a harder blow, his blows as today) now follows only a blow
made harder: a gentler boss's blows, made softer than today (his: "hit" under 1), have none, so every blow of his is as soft
(`hero.gd`; every other tuned boss's blows are harder, so for them nothing changes). **For the fight run** his swing is read all
round him as far as it reaches, from its wind-up to its end; his fan of bolts by its seven lanes as he winds it up (the bolts in
flight dodged, not counted again); his lockdown's bars by their rows.

### The final numbers (`boss_fear.gd`, "warden")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (420) | **×0.36 (151)** | a good fight 26 s (66 today) |
| hit (his blows) | ×1 (on BOSS_HIT's ×2) | **×0.45** | his swing 9% of a hero (20% today) |
| swing: rate, after | 1 (wind-up 0.7 s), 1.5 s | **0.75, 1.3 s** | warned 0.93 s (0.70 today: under the band) |
| bolts: after, cooldown | 2.4 s, 3.5 s | **2.0 s, 3.5 s** | warned 1.18 s |
| lockdown: rate, after, cooldown, hit | 1 (wind-up 1.2 s), 2.4 s, 8 s, ×1 | **1.2, 2.0 s, 8 s, ×1.2 (×0.54 in all)** | warned 1.0 s (1.2); 15% of a hero (27%) |
| summon: first, cooldown | 9 s, 18 s | **16 s, 28 s** | his dead later and less often: 0.9 a minute (2.6 today) |

### The final table: today, tuned, target

The fight run (the six floor 1 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 5 Dec 2026; each side a run of its own, each its own data folder).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 20.9 (swing 13.3, lockdown 5.1, summon 2.6) | **20.7** (swing 14.2, lockdown 5.0, summon 0.9, bolts 0.9) | |
| moves to dodge a minute (good) | 17.8 | **19.2** | 20 |
| warnings, s | swing 0.70, lockdown 1.20 | **swing 0.93, lockdown 1.00, bolts 1.18** | 0.8-1.0 |
| good: hits taken a minute | 2.5 | **2.9** | 2.0 |
| good: flasks, falls | 2.3, 0.7 | **0.2, 0** | 0, 1 in 10 at most |
| good: fight, s | 66 | **26** | 25 |
| careless: falls, flasks, fight | 1.5, 3.0, 52 s | **0, 0.2, 20 s** | 0 falls |
| basic blow (the swing) | 20% | **9%** | 9% |
| heaviest blow (the lockdown) | 27% | **15%** | 15% |
| worst move or chain, top of roll | 34% (the lockdown, the Mage) | **18% (the lockdown, the Tinkerer)** | 80% at most |
| worst one harder blow | none harder | **none harder** | 60% at most |
| his life | 420 | **151** | |

Within a fifth of the targets: his moves to dodge, his blows, his fight, the falls and the flasks. Over: **the good player's hits**
(2.9 of 2.0): each is light now (9%), and the good player drinks a fifth of a flask a fight. His bolts warned 1.18 s, a little over
the band (he shoots them only at a hero 3.4 tiles off or more; the run saw none today).

### What was favoured, and why

- **Gentler, not fiercer.** Every other boss tuned so far was made harder; the Warden is the first boss, and the fight run finds a
  good player drinking two flasks and a careless one falling: more than “gentle”. His blows ×0.45 (his swing 9% of a hero, his
  lockdown 15%), so a blow is felt and nothing more.
- **His swing slower to read** (×0.75: warned 0.93 s, from 0.70, inside the band), and a little more often (1.3 s after it,
  from 1.5), so the moves to dodge hold (19.2 of 20) while each is easier.
- **His lockdown quicker** (×1.2: warned 1.0 s, from 1.2: the band's top), waits less after it (2.0 s, from 2.4), and its blow
  ×1.2 on top of his: still his heaviest, his set piece.
- **His dead later and less often** (first after 16 s, every 28 s; 9 and 18 today): a 26 s fight sees them once at most.
- **No breath for his blows** (above): with it, his softened swing came back to today's blow for 2.5 s after it, and measured 13%.
- **His life ×0.36**: a good fight 26 s (66 today; his 25).

### The tries (his switch on; one fight a hero a player; A two heroes, the others six)

| Try | What changed | Moves to dodge | Good: hits, flasks, fight | Careless: falls | Basic, heaviest |
|---|---|---|---|---|---|
| A | a first table, his blows ×1.1, his waits cut (two heroes; his bolts in flight still counted) | 33.3 | 5.4, 3.0, 78 s | 3.0 | 18%, 26% |
| B | life 0.45, hit 0.5 (the breath still on); swing ×0.85, after 1.1; lockdown ×1.2, its blow ×1.1; summon first 14, every 28 | 20.2 | 4.1, 0.7, 36 s | 0 | 13%, 21% |
| C | life 0.4, hit 0.45, no breath; swing after 1.3; lockdown after 2.0, every 8, its blow ×1.2 | 20.1 | 3.2, 1.2, 31 s | 0 | 9%, 14% |
| D | C, life 0.33, summon first 16 | 19.3 | 5.0, 0, 22 s | 0 | 9%, 14% |
| **E, the table** | life 0.36; swing ×0.75; bolts after 2.0, every 3.5 | **19.2** | **2.9, 0.2, 26 s** | **0** | **9%, 15%** |

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=warden`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=1`,
  xvfb): the good Warrior against him, 30 s his switch off and then on; 15 frames a second, 1266 by 584. Off: eleven moves, his
  swing warned 0.70 s, his lockdown 1.2; two swings land (19% and 17% of the Warrior). On: the same eleven moves begun (his dead
  among them), his swing warned 0.93 s, his lockdown 1.0; none lands, and his life goes from 151 to 4 in the 30 s.
- **His yes** to the film, and his switch goes on (`LIVE["warden"] = true`); then his life into the floor 1 file (×0.36), as part h
  says.
- Then the rest of the first act by floor (part h's order): the Carrion Queen (floor 7, QUICK), the Cantor, the Troll Chieftain and
  the Mist Wolf.

## p. The Carrion Queen, tuned

**THE WORDS**: he has none of his own on the Carrion Queen's fight. Of every boss: “Bosses don’t really attack fast enough to get
through barrier.  By the time they attack again it’s filled back up.”

Tuned by Build in the fight run (`--only=bossprofile --boss=queen`, `--fear=`; branch build/tune-bosses-4) to her QUICK targets
(part h, floor 7). Today the fight run finds her slow for a quick boss: 16 moves to dodge a minute (her 40), warnings of a second
and more (her dive 1.6 s; the band 0.5-0.6), a good player struck about once a minute and a careless one never falling. Most of her
time goes in standing and hopping about her eyrie between moves. So her hops come sooner and quicker, her waits go, her moves
almost twice as quick, her blows three and a half times as hard. **Her own switch, `LIVE["queen"]` in `godot/scripts/boss_fear.gd`,
is OFF**: nothing here is in the game until he has seen the film and said yes (PICTURES FIRST: she moves and hops quicker).

**New for her (Build, in the same branch):** she is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`,
`near`, `far`, `chain`, `hit`), and her own levers are wired in `act1/queen.gd`: `pace` (her hops as quick, each as long),
`roamEvery` (how long she stands before she hops to another spot, times today's 2 to 3.5 s), `roamAfter` (the chance of a hop after
a move; 0.5 today, kept); and in `act1/queen_marks.gd`: `vdiveWarn` and `vdiveEvery`, her flock's dives in her Eclipse (each line
marked 0.7 s first, one every 1.4 s, today), each a blow of her move "eclipse". **A fix, today too** (`queen.gd`, her hop onto her
spot): a hero standing on the spot she hops to jostled her back every frame, so she hopped on the spot for good, never acted again,
and at the last of her life never flew home, so she could not be killed (found by the fight run: a fight of 107 s with her switch
off, and two more with it on). Now, no nearer to her spot for half a second, her spot is where she is. **For the fight run** her
rake, gust and dive are read by where they strike, her flock's dives by their lines; and she is woken as the fight begins (the run
sets the hero down out of her sight; in some fights she slept throughout).

### The final numbers (`boss_fear.gd`, "queen")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (2142) | **×1.4 (2999)** | a good fight 41 s (31 today) |
| hit (her blows) | ×1 | **×3.4** | her rake 19% of a hero (8% today) |
| rake: rate, after | 1, 0.35 s | **1.85, 0** | warned 0.58 s (1.07); 14.8 a minute (4.0) |
| gust: rate, after, cooldown | 1, 0.4 s, 8 s | **1.85, 0, 2 s** | warned 0.58 s (1.07); 6.6 a minute (2.1) |
| dive: rate, after, cooldown, first, hit | 1, 0.5 s, 7 s, 4 s, ×1 | **2.3, 0, 2 s, 2 s, ×0.65 (×2.2 in all)** | warned 0.70 s (1.60); 6.5 a minute (1.8); 21% of a hero |
| home (her flight home at the last of her life): hit | ×1 | **×0.7 (×2.4 in all)** | 35% of a hero, her heaviest (15% today) |
| call, eclipse: rate | 1 | **1.5** | |
| pace (her hops) | 1 | **2.5** | |
| roamEvery | 1 (2 to 3.5 s) | **0.2 (0.4 to 0.7 s)** | off to another spot at once when nothing is in reach |
| vdiveWarn, vdiveEvery (her flock's dives in her Eclipse) | 0.7 s, 1.4 s | **0.55 s, 1.2 s** | warned 0.52 s (0.67) |

### The final table: today, tuned, target

The fight run (the six floor 7 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 5 Dec 2026, after the fix; both sides in one run, each fight its own data folder's).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 13.9 (rake 4.0, call 2.2, gust 2.1, home 1.9, dive 1.8, eclipse 1.8) | **33.8** (rake 14.8, gust 6.6, dive 6.5, call 2.9, eclipse 1.7, home 1.4) | |
| moves to dodge a minute (good) | 15.8 | **34.1** | 40 |
| warnings, s | rake 1.07, gust 1.07, dive 1.60, her flock's dives 0.67 | **rake 0.58, gust 0.58, dive 0.70, her flock's dives 0.52** | 0.5-0.6 |
| good: hits taken a minute | 1.2 | **6.8** | 5.0 |
| good: flasks, falls | 0, 0 | **0, 0** | 1, 1 in 10 at most |
| good: fight, s | 31 | **41** | 40 |
| careless: falls, flasks, fight | 0, 0, 32 s | **1.3, 2.5, 42 s** | 2-3 falls |
| basic blow (the rake) | 8% | **19%** | 20% |
| heaviest blow (her flight home) | 15% | **35%** | 35% |
| worst move or chain, top of roll | 19% (her flight home, the Ranger) | **53% (her flight home, the Mage)** | 80% at most |
| worst one harder blow | none harder | **53% (her flight home)** | 60% at most |
| her life | 2142 | **2999** | |

Within a fifth of the targets: her moves to dodge (34.1 of 40), her blows, her fight. Her dive's warning 0.70 s, a little over the
band (×2.3: quicker still and its blow broke rule 3, below). Over: **the good player's hits** (6.8 of 5): her rake comes so often
that a hero in reach meets it; each is a fifth of him and his Barrier mends between. Under: **the careless player's falls** (1.3 of
2-3) and **the good player's flasks** (none): her heaviest blows are held under rule 3's 60% (below).

### What was favoured, and why

- **Her hops sooner and quicker** (`roamEvery` ×0.2, `pace` ×2.5): today most of her fight is standing and hopping between moves;
  now she is off at once when nothing is in reach, and back in reach sooner.
- **Her waits gone, her moves quicker** (rake and gust ×1.85, dive ×2.3; each warned 0.58 to 0.70 s, from 1.07 to 1.60), her
  gust and dive every 2 s (8 and 7 today), her call and Eclipse ×1.5.
- **Her blows ×3.4**, her dive and her flight home under it (×0.65 and ×0.7): at the top of their roll they would pass the 60% of
  one harder blow (try E: 67%).
- **Her life ×1.4**: a good fight 41 s (31 today; her 40), as part h said (life a little up).

### The tries (her switch on; one fight a hero a player)

| Try | What changed | Moves to dodge | Good: hits | Careless: falls | Basic, heaviest | Worst move or chain, one harder blow |
|---|---|---|---|---|---|---|
| A | life 1.25, hit 2.5, roamEvery 3 | 25 | 1.3 | 0.3 | 13%, | |
| B | hit 3.0, pace 2, roamEvery 0.5 | 24 | | | , 41% | **69% (broken)** |
| C | roamEvery 0.2, cooldowns 2.5, home's ×0.85 | | | | | two fights she never ended: the fix above |
| D | C, after the fix | 32.2 | 3.5 | 0.3 | 18%, 30% | 57% |
| E | hit 3.4, dive ×2.3 and its blow ×0.75, home's ×0.75 | 30.5 | 5.0 | 1.0 | 18%, 35% | , **67% (broken)** |
| **F, the table** | life 1.4, pace 2.5, gust and dive every 2 s, dive's ×0.65, home's ×0.7, call and Eclipse ×1.5 | **34.1** | **6.8** | **1.3** | **19%, 35%** | **53%, 53%** |

(A blank: not read in that try. The runs are noisy, ±2 moves a minute and ±0.5 hits.)

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=queen`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=1`,
  `WS_PROFILE_FILEWORDS=1`, xvfb): the good Warrior against her, 30 s her switch off and then on (a film now ends as she falls:
  filmed on past her fall, the first film never began its second side); 15 frames a second, 1266 by 584. Off: six moves in 25 s,
  her rake warned 1.07 s, her dive 1.60, her flock's dives 0.67; none of her blows lands, and she falls at 24.6 s. On: seventeen
  moves in 31 s, her rake and gust warned 0.58 s, her dive 0.70, her flock's dives 0.52; one of her blows lands (her gust, 18% of
  the Warrior), his Barrier is down to nothing in her Eclipse's dark, and her life goes from 2999 to 30.
- **His yes** to the film, and her switch goes on (`LIVE["queen"] = true`).
- Then the Cantor (part q).

## q. The Cantor, tuned

**THE WORDS**: he has none of his own on the Cantor's fight. Of every boss: “Bosses don’t really attack fast enough to get through
barrier.  By the time they attack again it’s filled back up.”

Tuned by Build in the fight run (`--only=bossprofile --boss=cantor`, `--fear=`; branch build/tune-bosses-4) to his CASTER targets
(part h, floor 8). Today the fight run finds him slow and soft: 20 moves to dodge a minute (his 34), every warning a full second
(the band 0.7-0.9), a good player struck once a minute, by a twelfth of himself, and a careless one never falls. So his waits go,
his moves come quicker and oftener, his blows double, his rockfall's rocks harder still. **His own switch, `LIVE["cantor"]` in
`godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the film and said yes (PICTURES FIRST: his
moves and his copies play quicker).

**New for him (Build, in the same branch):** he is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`,
`chain`, `hit`; his walk's `pace`), and his own levers are wired in `act1/cantor.gd` and `cantor_marks.gd`: `copyRate`, his copies'
own clock and pictures once they begin his last move; his rocks are blows of his move "rockfall"; his copies' blows, and the rocks
of a copy's rockfall, of his move "copies", each with its own blow multiplier. **His copies land as today** (part b, rule 8): their
move's blow ×0.5 of his ×2. **For the fight run** his strike is read by its lane and the circle of its echo, his shout by its cone
out and back, his rocks by where each lands (his own, and floor 8's rockfall's), his copies as they begin his last move, on their
own clock; and he is woken as the fight begins (the run sets the hero down out of his sight).

### The final numbers (`boss_fear.gd`, "cantor")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (5016) | **×1.1 (5518)** | a good fight 52 s (50 today) |
| hit (his blows) | ×1 | **×2** | his strike 13% of a hero (8% today) |
| strike: rate, after, chain | 1, 0.5 s, none | **1.4, 0, the shout** | warned 0.71 s (1.00); his shout begun at once after it |
| shout: rate, after, cooldown | 1, 0.6 s, 8 s | **1.4, 0.1 s, 2.5 s** | warned 0.71 s (1.00); 8.2 a minute (4.0) |
| copies: rate, after, cooldown, first, hit | 1, 0.5 s, 13 s, 6 s, ×1 | **1.3, 0.1 s, 3.5 s, 3 s, ×0.5** | 7.9 a minute (3.2); their blows as today |
| copyRate (his copies' own clock) | 1 | **1.25** | their warnings 0.79 s (0.99) |
| rockfall: rate, after, cooldown, first, hit | 1, 0.7 s, 14 s, 8 s, ×1 | **1.2, 0.1 s, 4.5 s, 4 s, ×1.4 (×2.8 in all)** | 7.3 a minute (3.3); its first rock 19% of a hero (9%) |
| pace (his walk) | 1 | **1.6** | |

### The final table: today, tuned, target

The fight run (the six floor 8 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 5 Dec 2026; each side a run of its own, each its own data folder; today from the first run of both sides, tuned from the
last, his switch on only).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 19.3 (strike 8.9, shout 4.0, copies 3.2, rockfall 3.3) | **29.7** (strike 6.5, shout 8.2, copies 7.9, rockfall 7.3) | |
| moves to dodge a minute (good) | 20.4 | **25.7** | 34 |
| warnings, s | strike 1.00, shout 1.00, rocks 0.63, copies 0.99 | **strike 0.71, shout 0.71, rocks 0.67, copies 0.79** | 0.7-0.9 |
| good: hits taken a minute | 1.1 | **3.4** | 5.0 |
| good: flasks, falls | 0, 0 | **0, 0** | 1, 1 in 10 at most |
| good: fight, s | 50 | **52** | 55 |
| careless: falls, flasks, fight | 0, 0, 46 s | **1.8, 2.3, 50 s** | 2-3 falls |
| basic blow (the strike) | 8% | **13%** | 11% |
| heaviest blow (the rockfall's first rock) | 9% | **19%** | 25% |
| worst move or chain, top of roll | 30% (the strike, the Warlock) | **74% (the strike and then the shout, the Warlock)** | 80% at most |
| worst one harder blow | none harder | **43% (the rockfall's first rock)** | 60% at most |
| his life | 5016 | **5518** | |

Within a fifth of the targets: his warnings, his fight, his blows (the strike a little over, 13 of 11). Under: **his moves to
dodge** (25.7 of 34: four moves begun every 8 s; his strike walks up to the hero first) and **the good player's hits** (3.4 of 5)
and **flasks** (none): his heaviest blow is held under its target by rule 3 (below). The careless player falls 1.8 times (2-3).

### What was favoured, and why

- **Quicker, not harder, first.** His waits all but gone (0 to 0.1 s after a move, from 0.5 to 0.7), his strike and shout ×1.4 and
  his copies' clock ×1.25 (every warning into the band or at its foot), his shout, copies and rockfall three times as often or
  more.
- **His strike begins his shout**, so his echo of the one meets the other: his procession.
- **His copies as today** (part b, rule 8): with them at his ×2, their blows set his breath going (2.5 s of today's blows after a
  harder one) and held his own blows down; at today's, his own land harder more often, so his rockfall's rocks came down from ×1.8
  to ×1.4 to keep rule 3.
- **His rockfall his heaviest** (×2.8 in all: its first rock 19% of a hero), held there by rule 3: at ×1.8 its first rock at the
  top of its roll took 84% of a hero, past the 60% for one harder blow.
- **His life ×1.1**: a good fight 52 s (part h said a little less life; the fight run finds his fight 50 s today, not 65).

### The tries (his switch on; one fight a hero a player)

| Try | What changed | Moves to dodge | Good: hits | Careless: falls | Basic, heaviest | Worst move or chain, one harder blow |
|---|---|---|---|---|---|---|
| A | hit 1.4, strike and shout ×1.15, rockfall's ×2.5 | 24.4 | 1.1 | | | |
| B | life 1.1, hit 1.5, rates 1.3 | 27.3 | 1.8 | 0.3 | , 18% | |
| C | hit 1.7, rates 1.4, copyRate 1.25, rockfall's ×2.4 | 28.1 | 2.6 | 0.8 | , 15% | |
| D | hit 1.9, his strike chained to his shout, rockfall's ×3.2 | | 3.4 | 1.2 | , 32% | , **84% (broken)** |
| E | copies ×1.3, rockfall ×1.2, rockfall's ×2.3 | 27.0 | 3.4 | 1.3 | 11%, 28% | 56%, 50% |
| F | hit 2.1, rockfall's ×2.1 | | | | , 35% | , **70% (broken)** |
| G | hit 2, rockfall's ×1.8 (his copies at his ×2) | 26.2 | 3.4 | 1.2 | 13%, 22% | 52%, 44% |
| H | G, his copies as today | 26.3 | 3.5 | 1.3 | 15%, 31% | **95%, 84% (broken)** |
| I | H, hit 2.3 | 26.9 | 2.7 | 2.5 | 14%, 35% | **102%, 84% (broken)** |
| J | H, hit 1.8, rockfall's ×1.3 | 26.2 | 2.9 | 1.2 | 15%, 16% | 66%, 43% |
| K | H, rockfall's ×1.2 | 27.5 | 2.9 | 0.8 | 13%, 17% | 64%, 45% |
| **L, the table** | H, rockfall's ×1.4 | **25.7** | **3.4** | **1.8** | **13%, 19%** | **74%, 43%** |

(A blank: not read in that try. The runs are noisy, ±2 moves a minute and ±0.5 hits; the run counts a copy's blow landing in one
of his moves as that move's.)

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=cantor`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=1`,
  `WS_PROFILE_FILEWORDS=1`, xvfb): the good Warrior against him, 30 s his switch off and then on; 15 frames a second, 1266 by 584.
  The film's Cantor is floor 8's second (Power, Twin). Off: ten moves, his strike and shout warned 1.0 s, his rocks 0.67; one blow
  lands (his shout, 11% of the Warrior), and his life goes from 6521 to 2984. On: sixteen moves (his copies three times and his
  rockfall four, from once and twice), his strike and shout warned 0.71 s, his rocks 0.52 to 0.67; two blows land (his shout, 7% and
  22%), the Warrior's Barrier down to nothing near the end, and his life goes from 7173 to 3129.
- **His yes** to the film, and his switch goes on (`LIVE["cantor"] = true`).
- Then the side bosses of floor 9 (part h's order): the Troll Chieftain and the Mist Wolf. The fight run has no floor for them yet
  (`FLOOR_OF`, `check_boss_profile.gd`): to be set up first.

## r. The Troll Chieftain, tuned

**HIS WORDS**, of his playtest of floor 9: “Level 9 is absolutely the best level.  It's really big, the mini-bosses and their areas
are awesome.” Of every boss: “Bosses don’t really attack fast enough to get through barrier.  By the time they attack again it’s
filled back up.”

Tuned by Build in the fight run (`--only=bossprofile --boss=warchief`, `--fear=`; branch build/tune-bosses-5) to his GIANT targets
(part h, floor 9: a side boss, his fight half a giant's). His camp, his moves and their areas are as they are (his “their areas are
awesome”); only his numbers move. Today the fight run finds his pace and warnings near a giant's already (14 moves to dodge a
minute, his 16; warnings 0.97 to 1.32 s) but his blows a quarter of a giant's (8% of a hero; every blow of his one roll, x1: his
acts' own `dmg`, x1.4 for the smash and x1.6 for the rush, were never read, in the game as in this port) and his fight a quarter
too (13 s, his 50). So his blows and his life go up most, his slam, war cry and rush come a little slower, and he waits less
between them. **His own switch, `LIVE["warchief"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until
he has seen the film and said yes (PICTURES FIRST: his slam, his war cry and his rush play slower, and he rushes more).

**New for him (Build, in the same branch):** he is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`,
`near`, `far`, `chain`, `hit`; his walk's `pace`), on `f9_boss.gd`, where two small things are mended so that his numbers hold
(both as today, his switch off): his rage's x1.3 now lays on his move's own rate (it set the rate to 1.3 over it), and his squaring
up walks at his `pace`. He is an elite in the floor's file, not a boss: his life multiplier is laid by his kind (`boss_fear.gd
SIDE`, `monster.gd setup`). **For the fight run** (it fought only a floor's own boss: floor 9's is the Hollow Stag) a side boss is
picked by his kind, the hero set down by him in his camp, and he is woken; each of his moves is read in the frame it is squared to,
as `warchief.gd` strikes: the ring where his club lands and the line under it, his slam's crack along its lane, the lane he rushes
down, his war cry's ring round him.

### The final numbers (`boss_fear.gd`, "warchief")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (1596) | **×4.1 (6544)** | a good fight 51 s (13 today) |
| hit (his blows) | ×1 | **×4.8** | his smash 36% of a hero (8% today) |
| smash: after | 0.8 s | **0.4 s** | warned 1.32 s (in his rage 1.02), as today |
| slam: rate, after, cooldown, hit | 1, 0.9 s, 7 s, ×1 | **0.75, 0.4 s, 5 s, ×1.15 (×5.5 in all)** | warned 1.30 s (0.98); 35% of a hero |
| rush: rate, after, cooldown, near, hit | 1, 1.0 s, 9 s, 2.6 tiles, ×1 | **0.85, 0.4 s, 5 s, 1.6 tiles, ×1.12 (×5.4 in all)** | warned 1.16 s (1.15: its lane now held longer, his rage's 1.04); 4.4 a minute (2.4); his heaviest, 41% |
| warcry: rate, after, hit | 1, 0.6 s, ×1 | **0.85, 0.4 s, ×0.5 (×2.4 in all)** | warned 1.14 s (0.97); his roar 19% of a hero; his rage as today |

### The final table: today, tuned, target

The fight run (the six floor 9 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
xvfb; 5 Dec 2026; each side a run of its own, each its own data folder).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 15.0 (smash 5.7, slam 4.1, war cry 2.9, rush 2.4) | **16.3** (smash 4.8, slam 4.8, rush 4.4, war cry 2.5) | |
| moves to dodge a minute (good) | 13.9 | **13.4** | 16 |
| warnings, s | smash 1.32, slam 0.98, war cry 0.97, rush 1.15 | **smash 1.22, slam 1.30, war cry 1.14, rush 1.16** | 1.1-1.4 |
| good: hits taken a minute | 0 | **0** | 1.3 |
| good: flasks, falls | 0, 0 | **0, 0** | 1, 1 in 10 at most |
| good: fight, s | 13 | **51** | 50 |
| careless: falls, flasks, fight | 0, 0, 12 s | **0, 1.3, 66 s** (49 s but for one fight, below) | 2-3 falls |
| basic blow (the smash) | 8% | **36%** | 35% |
| heaviest blow (the rush) | 8% | **41%** | 50% |
| worst move or chain, top of roll | 9% (the rush, the Mage) | **57% (the rush, the Ranger)** | 80% at most |
| worst one harder blow | none harder | **57% (the rush)** | 60% at most |
| his life | 1596 | **6544** | |

Within a fifth of the targets: his moves to dodge (13.4 of 16), his warnings, his fight, his smash, his rush (41 of 50). **Not met,
and not to be met by his numbers: the good player's hits** (none, as today) **and so his flasks**, and **the careless player's
falls** (none: struck 3 to 11 times a minute, a third of himself each, he drinks). A giant's warning is long (1.1 to 1.4 s, his
band), and his areas are small beside it: a ring 1.3 tiles round where his club lands, a crack a tile wide, a lane as wide as he is,
a ring of 3 tiles round him. The run's good player (0.25 s to react, out at 4.6 tiles a second) is out of each before it lands, and nothing chained on (a move begun as he steps out is warned as long again) can change that. Part h foresaw it: for a
giant, "his areas, as big as his body (a crushing blow must be hard to step clear of in its long warning, or a good player is never
struck)". His areas are his fight's shape, which he likes (“the mini-bosses and their areas are awesome”), so they are kept, and it
is his to say whether they grow.

**One fight not won** (the careless Warlock, 150 s, struck 17 times and never falling): the others won in 33 to 65 s; the same hero
won in 53 s in try D, and the good Warlock in 58 s. Played again with the run's trace (stopped at 110 s, the Chieftain at 2179): his blows took about 130 of
the Chieftain's life a second from 5 s to 25 s, then, after a rush knocked him back, about 13 a second from 30 s on, the Warlock standing
still 3.1 tiles off and the Chieftain in reach of him (his first move reaches 9 tiles; the careless player never moves while the
boss is in his reach). Why his blows fell to a tenth was not found (not chased: it is the fight run's player, not the boss's
numbers). For Build, if it matters for the next bosses: the careless Warlock in the troll's camp after 25 s.

### What was favoured, and why

- **His blows first** (×4.8; his heaviest, the rush, ×1.12 on top). A giant's blow takes a third of a hero: his smash 36%, his
  slam 35% (×1.15), his rush 41%. His rush at ×1.28 (try D) took 65% of the floor 9 Ranger at the top of its roll, past rule 3's
  60% for one harder blow: held at ×1.12 (57%), so his heaviest is 41%, not 50%. His war cry's roar ×0.5 on top (19%): a shove,
  and his rage after it as today.
- **His warnings into the band**: his slam ×0.75 (1.30 s, from 0.98), his war cry and his rush ×0.85 (1.14 and 1.16 s); his smash
  as it is (1.32). In his rage (x1.3) each is a little under (1.0 to 1.05 s), as his rule has it.
- **His rush more often**: from 1.6 tiles, not 2.6 (today he stands nearer than that to a hero in reach of his club, and rushed 2.4
  times a minute), every 5 s (9): 4.4 a minute. His slam every 5 s (7) and his waits 0.4 s (0.6 to 1.0), so his slower moves keep
  his pace: 16 moves a minute (15 today).
- **His life ×4.1**: a good fight 51 s (13 today), his target (a giant's 95 s, halved for a side boss).

### The tries (his switch on; one fight a hero a player; A to C three heroes, the Warrior, the Mage and the Tinkerer; D and E six)

| Try | What changed | Moves to dodge | Good: hits, fight | Careless: falls | Basic, heaviest | Worst move or chain, one harder blow |
|---|---|---|---|---|---|---|
| A | life 3.8, hit 4.4; slam ×0.85, every 6 s, ×1.15; war cry ×0.85, ×0.5; rush every 7 s, ×1.4 | 15.8 | 0, 43 s | 0 | 32%, 49% | 57%, 57% |
| B | life 4.3, hit 4.8; slam ×0.8; rush every 6 s, from 1.6 tiles, ×1.28 | 13.9 | 0, 51 s | 0 | 34%, 42% | 57%, 57% |
| C | slam ×0.75, every 5 s; rush ×0.85, every 5 s | 12.6 | 0, 51 s | 0.3 | 34%, 47% | 57%, 57% |
| D | C, his waits 0.4 s (six heroes) | 13.3 | 0.2, 54 s | 0.3 | 35%, 49% | **65%, 65% (broken)** |
| **E, the table** | D, life 4.1, rush ×1.12 | **13.4** | **0, 51 s** | **0** | **36%, 41%** | **57%, 57%** |

(The runs are noisy, ±2 moves a minute: one fight a hero.)

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=warchief`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=1`,
  `WS_PROFILE_FILEWORDS=1`, xvfb): the good Warrior against him, 30 s his switch off and then on (off, until he falls); 15 frames a
  second, 1266 by 584. Off: three moves in 9 s (smash, slam, war cry), warned 1.32, 1.02 and 0.97 s; none lands, and he falls at
  10 s. On: nine moves in 30 s (his smash four times, his slam three, his war cry and his rage, a rush), warned 1.32 to 1.36 s, in
  his rage 1.0 to 1.05; the Warrior steps out of every one, none lands, and his life goes from 6544 to under 2500. What a good
  player meets in him is as above: a giant whose every blow is seen and stepped from.
- **His yes** to the film (and his word on his areas), and his switch goes on (`LIVE["warchief"] = true`); his life (×4.1) into
  the floor 9 file then.
- (5 Dec 2026, his pick “Blows cover more ground (Recommended)”: his areas grow, his numbers retuned: part t.)
- Then the Mist Wolf (part s).

## s. The Mist Wolf, tuned

**HIS WORDS**, of his playtest of floor 9: “Level 9 is absolutely the best level.  It's really big, the mini-bosses and their areas
are awesome.” Of every boss: “Bosses don’t really attack fast enough to get through barrier.  By the time they attack again it’s
filled back up.”

Tuned by Build in the fight run (`--only=bossprofile --boss=mistwolf`, `--fear=`; branch build/tune-bosses-5) to its QUICK
targets (part h, floor 9: a side boss, its fight half a quick boss's). Its glade, its moves and their areas are as they are (his
“their areas are awesome”); only its numbers move. Today the fight run finds it slow and soft for a quick one: 18 moves to dodge
a minute (its 40), warnings of 0.66 to 0.95 s (the band 0.5-0.6), its bite 6% of a hero, a good player struck less than once a
minute and a careless one never falling, in a fight of 12 s. So its waits go, every move comes quicker and oftener, its cloud on
its claw, its blows four times as hard. **Its own switch, `LIVE["mistwolf"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing
here is in the game until he has seen the film and said yes (PICTURES FIRST: it moves quicker).

**New for it (Build, in the same branch):** it is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`,
`near`, `far`, `chain`, `hit`; its walk's `pace`), on `f9_boss.gd`, whose squaring up (its walk to stand square to the hero before a
move) now goes at its `pace` too (as today, its switch off). It is an elite in the floor's file, not a boss: its life multiplier is
laid by its kind (`boss_fear.gd SIDE`, `monster.gd setup`). **For the fight run** (it fought only a floor's own boss) a side boss
is picked by its kind, the hero set down by it in its glade, and it is woken; each of its moves is read in the frame it is squared
to, as `mistwolf.gd` strikes: its bite's ring and the line under its jaws, its claw's arc, the lane its lunge goes through, the
round of its cloud's claws. Its howl strikes nothing; the wolves it calls are its own, as today (part b, rule 8).

### The final numbers (`boss_fear.gd`, "mistwolf")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (1344) | **×1.5 (2016)** | a good fight 20 s (12 today) |
| hit (its blows) | ×1 | **×4** | its bite 17% of a hero (6% today) |
| bite: rate, after | 1, 0.5 s | **1.3, 0.05 s** | warned 0.51 s (0.66) |
| claw: rate, after, cooldown, chain | 1, 0.6 s, 4.5 s, none | **1.33, 0.05 s, 1.5 s, the cloud** | warned 0.51 s (0.68); its cloud begun at once after it |
| lunge: rate, after, cooldown, hit | 1, 0.7 s, 6 s, ×1 | **1.38, 0.05 s, 2 s, ×1.6 (×6.4 in all)** | warned 0.51 s (0.70); its heaviest, 29% of a hero |
| cloud: rate, after, cooldown, hit | 1, 0.8 s, 13 s, ×1 | **1.85, 0.05 s, 3 s, ×0.5 (×2 in all)** | warned 0.51 s (0.95); four claws, the first 11% |
| howl: rate, after | 1, 0.8 s | **1.5, 0.05 s** | its wolves called sooner in it; as many as today |
| pace (its walk, its squaring up) | 1 (2.4 tiles a second) | **1.3** | |

### The final table: today, tuned, target

The fight run (the six floor 9 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
xvfb; 5 Dec 2026; each side a run of its own, each its own data folder).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 21.1 (claw 5.4, bite 5.0, lunge 4.6, howl 2.9, cloud 2.9) | **33.1** (lunge 9.0, bite 7.5, cloud 7.0, claw 6.3, howl 3.0) | |
| moves to dodge a minute (good) | 17.8 | **27.7** | 40 |
| warnings, s | bite 0.66, claw 0.68, lunge 0.70, cloud 0.95 | **bite 0.51, claw 0.51, lunge 0.51, cloud 0.51** | 0.5-0.6 |
| good: hits taken a minute | 0.7 | **4.2** | 5.0 |
| good: flasks, falls | 0, 0 | **0, 0** | 1, 1 in 10 at most |
| good: fight, s | 12 | **20** | 20 |
| careless: falls, flasks, fight | 0, 0, 12 s | **0.3, 2.7, 20 s** | 2-3 falls |
| basic blow (the bite) | 6% | **17%** | 20% |
| heaviest blow (the lunge) | 7% | **29%** | 35% |
| worst move or chain, top of roll | 24% (the cloud, the Mage) | **69% (the claw and then the cloud, the Brawler)** | 80% at most |
| worst one harder blow | none harder | **59% (the lunge)** | 60% at most |
| its life | 1344 | **2016** | |

Within a fifth of the targets: its warnings, its fight, the good player's hits (4.2 of 5), its bite (17 of 20) and its lunge (29 of
35). Under: **its moves to dodge** (27.7 of 40: it begins 33 a minute, in a move most of the fight, and squares up to the hero
before each), **the careless player's falls** (0.3 of 2-3: struck 18 to 32 times a minute, he drinks his three flasks) and **the
good player's flasks** (none). Its heaviest blows are held by rule 3 (below).

### What was favoured, and why

- **Quicker first, at the band's foot.** Every move warned 0.51 s (0.66 to 0.95 today), its waits gone (0.05 s after a move, from
  0.5 to 0.8), its claw, lunge and cloud three to four times as often. At 0.55 s (tries A and B) the good player stepped out of
  every one of its moves: its rings and lanes are small, and he was never struck.
- **Its cloud on its claw.** A hero who steps out of its claw's arc is still in its cloud, which comes at once: the good player
  must use his evade, and when it is spent he is struck (4.2 a minute). This is where it is feared: never a moment to stand still.
- **No longer chains.** A claw on its bite as well (try F), or its bite on its lunge (tries C to E), made chains of three and four
  moves that passed four fifths of a hero at the top of their roll (88%, try D; a ring of four, try B, 172%).
- **Its blows ×4, its lunge its heaviest** (×1.6 on top): at the top of its roll 59% of the smallest hero, held there by rule 3's
  60% (×1.8, try E: its mean 40%, over its target). Its cloud's four claws ×0.5 on top: the 2.5 s breath after a harder blow keeps
  its last three as today's.
- **Its life ×1.5**: a good fight 20 s (12 today), its target.

### The tries (its switch on; one fight a hero a player; A to E three heroes, the Warrior, the Mage and the Tinkerer; F and G six)

| Try | What changed | Moves to dodge | Good: hits | Careless: falls | Basic, heaviest | Worst move or chain, one harder blow |
|---|---|---|---|---|---|---|
| A | life 1.4, hit 3.3, waits 0.05, rates 1.2 to 1.7, its claw on its bite, lunge ×1.5, cloud ×0.6, pace 1.3 | 23.6 | 0.8 | 0 | 15%, 23% | 40%, 40% |
| B | life 1.5, hit 4.2, rates 1.25; bite, claw, lunge chained round; lunge ×1.8; howl 1.5 | 33.9 | 0 | 0 | 23%, 23% | **172% (broken)**, 59% |
| C | hit 3.8, rates to 0.51 s, lunge ×1.6; lunge, bite, claw chained | 32.0 | 0 | 0.3 | 20%, 28% | 73%, 49% |
| D | C, its cloud on its claw, the cloud every 3 s | 28.6 | 6.1 | 0.7 | 21%, 28% | **88% (broken)**, 49% |
| E | D, no bite on the lunge; lunge ×1.8, cloud ×0.5 | 27.7 | 6.7 | 1.0 | 15%, 40% | 62%, 55% |
| F | hit 4, lunge ×1.6, the cloud every 3.5 s; bite, claw, cloud chained (six heroes) | 28.2 | 2.6 | 0.5 | 20%, 26% | 79%, 59% |
| **G, the table** | F, the cloud every 3 s, no claw on the bite | **27.7** | **4.2** | **0.3** | **17%, 29%** | **69%, 59%** |

(The runs are noisy, ±2 moves a minute and ±1 hit: one fight a hero.)

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=mistwolf`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=1`,
  `WS_PROFILE_FILEWORDS=1`, xvfb): the good Warrior against it, its switch off and then on, each until it falls (under 30 s); 15
  frames a second, 1266 by 584; the film's line now set below the game's word toast, which covered it. Off: four moves in 9 s (its
  bite, claw, cloud, howl), warned 0.66 to 0.95 s; none lands, and it falls at 10 s. On: eleven moves in 17 s (bite, claw, lunge,
  cloud, its howl), each warned 0.51 s; its cloud catches him twice (its first claw, 14%; then all four, 14%, 7%, 7% and 7%), the
  Warrior's Barrier down to nothing, and it falls at 18 s.
- **His yes** to the film, and its switch goes on (`LIVE["mistwolf"] = true`); its life (×1.5) into the floor 9 file then.
- Then the Drowned Eye is tuned already (part l): the first act is done. Next in part h's order, the second act: the Crier (the
  swarm-caller's pattern).

---

## t. The Troll Chieftain: his blows cover more ground

**HIS WORDS.** Of bosses in general, 1 Dec 2026: “Then balance him.  Take damage speed and life into account and balance him.  It’s
not a giant blanket “triple their damage” “halve their life”.  Balance it”. Of the quarry boss, a giant: “The quarry boss is huge
and plodding, should be slow but have a large health pool, and do crazy damage if his very slow hits connect.” 5 Dec 2026, about
21:35 his clock (as the main chat passed it on): shown the Troll Chieftain of part r, whom a good player dodges every time because
his warnings are long and his blow areas small, and asked how he should become a threat, his pick: “Blows cover more ground
(Recommended)” (the option: his club and his cracks cover ground as big as he is, so dodging takes a real move; shown in a film
first).

Built and tuned by Build (branch build/tune-bosses-6, from build/tune-bosses-5) in the fight run (`--only=bossprofile
--boss=warchief`, `--fear=`). **His own switch, `LIVE["warchief"]` in `godot/scripts/boss_fear.gd`, is still OFF**: with it off
every area, every warning and every number is as today (each area lever returns today's size, and the new warnings are drawn
only with it on). PICTURES FIRST: his warnings on the ground are bigger, his war cry is marked for the first time, and he comes
quicker; the films below are for his yes.

### What was built (his switch on only)

- **Each move's area is a lever of his profile** (`boss_fear.gd` "warchief"; read in `warchief.gd` `smash_ring`, `smash_under`,
  `crack`, `rush_half`, `roar_ring`), each keeping its shape: the smash's ring where the club lands (`smash.ring`) and the line
  under the club (`smash.underHalf`, left as today: the ring now takes it in); the slam's crack, its length and width
  (`slam.crackLong`, `slam.crackHalf`); the lane he rushes down, each side of its middle (`rush.half`; today his body's); his war
  cry's ring round him (`warcry.ring`).
- **His warnings grow with them** (`marks9.gd` `chief_warn`): from when his film lays its warning to his blow, each warning is
  laid on the ground at the size of what the blow now strikes, in the film's own way (two dashed rings or lane edges in the
  enemy's pink, pulsing, a faint pink inside; lines 3 pixels, the film's 2, to read at phone size). **His war cry**, which the
  film never marked, is marked the same way: a ring round him from 0.3 s to the roar. What the blow throws up after it lands
  (crater, crack, dust, shockwaves) is the film's, as today.
- **What is drawn is what strikes.** Two of his moves struck outside their marks once wider, and are held to them: the line under
  the club stays as today (inside the ring); his rush, wider than his body, strikes only before where he set off and up to his
  body's front (`warchief.gd`; today, and with his switch off, a hero touching his body as he runs is struck as before).
- **The fight run reads them the same way** (`check_boss_profile.gd` `_wc_smash`, `_wc_slam`, `_f9_lane`, the war cry's ring);
  and `WS_PROFILE_FILM_PLAYER=careless` films the careless player (for the second film below).

### His areas: today (and part r), tuned

| Move | Today and part r | **Tuned** | |
|---|---|---|---|
| The smash: the ring where his club lands | 1.3 tiles round (34 of his lengths) | **4.0 tiles round (105)**: 8 tiles across, about twice his height | a ring still; it takes in the line under the club |
| The slam: its crack | 5.1 tiles long, 0.5 each side of its middle (132, 13) | **7.7 long, 1.9 each side (200, 50)**: as wide as he is and more | a crack still, along the lane before him |
| The rush: his lane | his body's width, 1.1 each side | **3.2 each side** | a lane still, before where he sets off |
| The war cry: the ring round him | 2.7 tiles round (70), not marked | **5.4 tiles round (140), marked** | a ring still |

### Why so big

A giant's warning is long (his band, 1.1 to 1.4 s). The run's good player reacts in 0.25 s and walks 4.6 tiles a second: in a
1.2 s warning he walks 4.4 tiles, and once in 4 s he evades, which takes him out of anything. So a blow lands on him only when it
needs his evade (he stands too deep in it to walk out) and his evade is spent on the one before. Tried (below): rings of 2.3 and
3.3 tiles, cracks and lanes twice and three times as wide, struck him never; at 3.8 tiles about one fight in three; at 4.0 to 4.2,
with his blows coming a little quicker, about one a minute. Lanes are left sideways, so his crack and his rush rarely land on a
good player whatever their width; his ring and his war cry are what press him. **So the areas are bigger than “as big as he is”
(his body 2.2 tiles across, his picture about 4 tall)**: as big as he is, a good player still steps out of every blow. Whether
the smash's ring at 8 tiles across is too much of his camp (about two thirds of its width) is his to say in the film; the next
step down (3.3 tiles, try B) leaves the good player untouched.

### The final numbers (`boss_fear.gd`, "warchief")

| Lever | Today | Part r | **Tuned** | What it does |
|---|---|---|---|---|
| life | ×1 (1596) | ×4.1 (6544) | **×3.7 (5905)** | a good fight 49 s (he dodges more, so strikes less) |
| hit (his blows) | ×1 | ×4.8 | **×4.8** | as part r: his smash 35% of a hero |
| smash: rate, after, ring | 1, 0.8 s, 34 | 1, 0.4 s, 34 | **1.1, 0.1 s, 105** | warned 1.20 s (1.32), in his rage 0.92 |
| slam: rate, after, cooldown, hit, crack | 1, 0.9 s, 7 s, ×1, 132 × 13 | 0.75, 0.4 s, 5 s, ×1.15, as today | **0.75, 0.1 s, 5 s, ×1.15, 200 × 50** | warned 1.36 s (1.05 in his rage) |
| rush: rate, after, cooldown, near, hit, half | 1, 1.0 s, 9 s, 2.6, ×1, 1.1 | 0.85, 0.4 s, 5 s, 1.6, ×1.12, 1.1 | **0.85, 0.1 s, 5 s, 1.6, ×1.12, 3.2** | warned 1.04 to 1.35 s |
| warcry: rate, after, cooldown, hit, ring | 1, 0.6 s, 18 s, ×1, 70 | 0.85, 0.4 s, 18 s, ×0.5, 70 | **0.85, 0.1 s, 12 s, ×0.5, 140** | warned 1.14 s; his rage more often |

### The final table: today, part r, tuned, target

The fight run, the six floor 9 test heroes, the careless player and the good one, one fight each (`--fixed-fps 30
--phone=1266x585 --touch=1`, headless; 6 Dec 2026). Today: his switch off, this branch (as part r's today within the run's noise,
which it must be: off, nothing of his changes). Tuned: try O, his numbers as now in the table.

| | Today (switch off) | Part r (5 Dec) | **Tuned** | Target (part h) |
|---|---|---|---|---|
| moves begun a minute | 15.5 | 16.3 | **18.4** (smash 6.7, slam 4.3, rush 3.9, war cry 3.4) | |
| moves to dodge a minute (good) | 14.5 | 13.4 | **16.4** | 16 |
| warnings, s | smash 1.28, slam 1.02, war cry 0.97, rush 1.15 | 1.14 to 1.30 | **smash 1.11, slam 1.07, war cry 1.14, rush 1.11** (his rage's moves among them) | 1.1-1.4 |
| good: hits taken a minute | 0 | 0 | **0.9** (Brawler 4.0, Warrior 1.6, the others 0) | 1.3 |
| good: flasks, falls | 0, 0 | 0, 0 | **0, 0** | 1, 1 in 10 at most |
| good: fight, s | 13 | 51 | **49** | 50 |
| careless: falls, flasks, fight | 0, 0, 11 s | 0, 1.3, 66 s | **0.3, 2.0, 44 s** | 2-3 falls |
| basic blow (the smash) | 8% | 36% | **35%** | 35% |
| heaviest blow | 8% (the rush) | 41% (the rush) | **42% (the rush)** | 50% |
| worst move or chain, top of roll | 11% (the rush, the Ranger) | 57% (the rush, the Ranger) | **57% (the rush, the Ranger)** | 80% at most |
| worst one harder blow | none harder | 57% (the rush) | **57% (the rush)** | 60% at most |
| his life | 1596 | 6544 | **5905** | |

Met, or within a fifth: his moves to dodge, his warnings (at the band's foot: his smash a little quicker, and his rage, now every
12 s, makes its moves quicker still), his fight, his smash, the two caps. **Nearer, not met: the good player's hits** (0.9 a
minute, from none; the runs are noisy: numbers near these gave 0.4 (N) and 0.5 (M, but for the Warlock), and most of it is the
Brawler, who in the run walks out, never evading; a good Warrior was struck once in the four fights after the mend: M, N, O and
the film). **Not met: the careless player's falls** (0.3;
part r none): his moves land on him 7 to 17 times a minute, a third of himself each, and drinks; his fight is short (44 s) and three flasks
carry him through it. More blows or more life would fell him, but his blows are at the caps (57% at the top of a roll, 60% the
most) and more life lengthens the good fight past its 50 s. **The good player's flask** (none) follows his hits.

**The careless Warlock** (part r: one fight not won, his blows falling to a tenth after a rush knocked him back): seen again in two
runs of these tries (L: the careless Warlock; M: the careless and the good, not won in 150 s), and in the others won in 41 to
90 s. Not the
boss's numbers; not chased (for Build, as part r says).

### The tries (his switch on; one fight a hero a player; A to H three heroes, the Warrior, the Mage and the Tinkerer; I to O six)

Areas: smash ring, crack long × half (his own lengths); rush half, tiles; war cry ring. "Waits" are every move's `after`.

| Try | What changed | Good: hits, fight | Careless: falls | Warnings | Note |
|---|---|---|---|---|---|
| A | ring 60, crack 170 × 29, rush 2.0, war cry 100 | 0, 51 s | 0.7 | 1.14-1.18 | evades 0 to 1 a fight: walked out of all |
| B | ring 85, crack 200 × 45, rush 2.8, war cry 130 | 0, 57 s | 1.0 | 1.14-1.23 | evades 4 to 6: out of all |
| C | B, the smash chains a slam, slam ×0.85 | 0, 52 s | 1.3 | 1.07-1.25 | |
| D | ring 100, crack 220 × 55, rush 3.2, war cry 150 | 0.8, 58 s | 1.3 | 1.14-1.24 | |
| E | D, waits 0.1 s | 0.7, 56 s | 1.0 | 1.14-1.24 | |
| F | ring 110, crack 220 × 60, rush 3.4, war cry 160, waits 0.1, war cry every 12 s | 2.5, 57 s | 2.0 | 1.13-1.17 | the ring 8.4 tiles across |
| G | D, waits 0.1, war cry every 12 s | 0.3, 56 s | 1.3 | 1.14-1.22 | |
| H | B, waits 0.1, war cry every 12 s, slam and rush every 4 s | 0.3, 57 s | 0.7 | 1.13-1.22 | |
| I | ring 105, under 2.0, crack 220 × 55, rush 3.2, war cry 160, waits 0.1, war cry 12 s, life 3.7 | 1.9, 57 s | 1.7 | 1.14-1.18 | I to L: his rush, wider, struck beside and behind where he set off, outside its mark (seen in L's film), and the line under the club could reach behind him: mended in M |
| J | I, ring 110 | 1.9, 62 s | 0.3 | 1.14-1.19 | |
| K | I, life 3.4 (and today, his switch off) | 1.9, 59 s | 0.3 | 1.14-1.21 | |
| L | ring 105, under 2.0, crack 200 × 50, rush 2.8, war cry 140, as K | 1.4, 52 s | 1.8 | 1.13-1.17 | |
| M | L, the line under the club as today, his rush only before him (as drawn) | 1.9 (0.5 but the Warlock), 63 s | 0.7 | 1.13-1.15 | the good Warlock not won |
| N | M, smash ×1.1, rush 3.2 | 0.4, 47 s | 0.5 | 1.08-1.17 | |
| **O, the table** | N, life 3.7 | **0.9, 49 s** | **0.3** | **1.07-1.14** | |

(The runs are noisy: one fight a hero; a good player's hits turn on whether two deep blows come within his evade's 4 s.)

### The films, and what comes next

- **The films** (`--only=bossprofilefilm --boss=warchief`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM_FROM=1`,
  `WS_PROFILE_FILEWORDS=1`, xvfb, opengl3; 15 frames a second): the good Warrior, his switch off (10 s, until he falls) and then on
  (30 s): `warchief_switch_off.mp4`, `warchief_switch_on.mp4`, `warchief_off_beside_on.mp4` (left today, right tuned), and their
  contact sheets. On: his smash's ring 8 tiles across laid on the ground for 0.8 s before the club lands, his war cry's ring round
  him, his crack's lane and his rush's wide lane; the Warrior steps out of each, evading the deep ones; in this film none lands on
  him (in the whole fight of 40 s, none: in the run this hero was struck once in four fights). **So a second film shows his blows
  land**: the careless Warrior, who never dodges (`WS_PROFILE_FILM_PLAYER=careless`), today and tuned side by side
  (`warchief_careless_off_beside_on.mp4`, `contact_careless_on.png`): tuned, seven blows in 30 s, his smash 31 to 43% of the
  hero, his rush 37%, his war cry 17 to 20%; the hero down to 155 of 387.
- **His yes** to the films (and his word on the size of the ring: the smallest that presses a good player is about this), and his
  switch goes on (`LIVE["warchief"] = true`); his life (×3.7) into the floor 9 file then.

## u. The Crier, tuned

**HIS WORDS**: he has none of his own on the Crier's fight. Of every boss: “Bosses don’t really attack fast enough to get through
barrier.  By the time they attack again it’s filled back up.” And of balancing each: “Then balance him.  Take damage speed and
life into account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”.

Tuned by Build in the fight run (`--only=bossprofile --boss=crier`, `--fear=`; branch build/tune-bosses-7, from
build/tune-bosses-6) to his SWARM-CALLER targets (part h, floor 11; the swarm-caller's first, so his film goes to him before the
Physician's tune). His square, his moves, their areas and his crowd are as they are; only his numbers move. Today the fight run
finds his pace already at his profile's (27 moves to dodge a minute, his 28, held: each toll counts, five a bell) and a good
player struck often (4.2 a minute) but lightly: his tolls burst 0.6 s after they mark where the hero stands, too soon for a hero
who reacts to walk out of them, and each takes a twelfth of a hero; his shout and his decree are warned 1.3 and 1.55 s (the band
0.7-0.8), his decree a tenth of a hero, his fight 54 s (60). So his toll bursts a beat later and harder, his shout and his decree
come quicker and harder, his shout oftener, and his life a little up. **His own switch, `LIVE["crier"]` in
`godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the film and said yes (PICTURES FIRST: his
shout and his decree play quicker).

**New for him (Build, in the same branch):** he is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`,
`near`, `far`, `chain`, `hit`; his walk's `pace`), and his own are wired in `act2/crier.gd` and `crier_marks.gd`: `tollBurst`, how
long after a toll is marked it bursts (its mark's film played to burst with it); his shout's and his decree's marks, laid as the
move begins, keep his move's clock until their blow (today they ran on their own, so a quicker move would have struck later than
his pictures; after the blow, the wave, its echoes and the burning letters as today); each mark's blow is his move's (`toll`,
`shout`, `proclaim`), for each its own blow multiplier. **His crowd as today** (part b, rule 8): the Hushed, three a call, four
below half his life, every 16 s; the burning letters his decree leaves as today. **For the fight run** (it read every move of his
as a ring of its reach round him, his toll 9 tiles for the whole of its 4.2 s): each toll is read from its mark where the hero
stood (1.6 tiles round, bursting); his shout from its walls, everywhere a front of it will pass over but the one spot behind him,
striking as the first front reaches the hero; his decree from its lane, struck as the roll passes and burning till it is out. His
crowd strikes nothing itself.

### The final numbers (`boss_fear.gd`, "crier")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (6900) | **×1.05 (7245)** | a good fight 70 s (54 today; 56 but for the Brawler, below) |
| hit (his blows) | ×1 | **×1.9** | |
| tollBurst (a toll's burst after its mark) | 0.6 s | **0.7 s** | the band's foot; a good player can just walk out |
| toll: hit | ×1 | **×0.84 (×1.6 in all)** | his first toll 12% of a hero (9% today); the four after it as today by the breath |
| shout: rate, cooldown, hit | 1, 8 s, ×1 | **1.75, 5.5 s, ×1.3 (×2.47 in all)** | warned 0.74 s (1.28); 4.6 a minute (3.6); its first front 14% (5%) |
| proclaim: rate, hit | 1, ×1 | **2.2, ×1.3 (×2.47 in all)** | warned 0.79 s (1.55); its roll 25% of a hero (10%), his heaviest |
| crowd | | **as today** | |

### The final table: today, tuned, target

The fight run (the six floor 11 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 6 Dec 2026; both sides one run, today first; all 24 fights won).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 13.7 (toll 4.9, shout 3.6, crowd 2.8, decree 2.4) | **15.5** (toll 6.1, shout 4.6, crowd 2.8, decree 1.9) | |
| moves to dodge a minute (good) | 26.6 | **32.5** | 28 (held) |
| warnings, s | toll 0.60, shout 1.28, decree 1.55 | **toll 0.70, shout 0.74, decree 0.79** | 0.7-0.8 |
| good: hits taken a minute | 4.2 | **3.8** | 3.7 |
| good: flasks, falls | 0.3, 0 | **0, 0** | 1-2, 1 in 10 at most |
| good: fight, s | 54 | **70** | 60 |
| careless: falls, flasks, fight | 0.2, 2.2, 41 s | **0.8, 3.0, 39 s** | 3 falls |
| basic blow (the toll's first) | 9% | **12%** | 13% |
| heaviest blow (the decree's roll) | 10% | **25%** | 26% |
| worst move or chain, top of roll | 54% (the toll's five, the Brawler) | **54% (the toll's five, the Tinkerer)** | 80% at most |
| worst one harder blow | none harder | **45% (the decree's roll)** | 60% at most |
| his life | 6900 | **7245** | |

Met, or within a fifth: his moves to dodge (more than his held 28: his shout oftener), his warnings, the good player's hits, his
fight (70 s: the good Brawler, who walks out of what he reads and never evades, took 138 s against a Crier of 9419 with Vast; the
others 30 to 76 s), his toll and his decree. **Not met: the careless player's falls** (0.8 of 3) **and the good player's flasks**
(none). A careless player is struck 10 to 13 times a minute and drinks his three flasks, but his fight is short (39 s: he strikes
all the time), and the Crier's blows are where his profile puts them (a swarm-caller's are light: an eighth, a quarter with his
heaviest); his toll, five blows in 2.1 s, is held by rule 3 (below). More would fell him, but only past his targets.

**A finding for him, from the numbers (the Troll Chieftain's lesson):** his toll is his fight. Today it bursts 0.6 s after it
marks where the hero stands, and a hero who reacts in a quarter of a second cannot walk out of 1.6 tiles in what is left: so
today a good player is struck by his tolls as often as a careless one (4.2 a minute), each lightly. In the band (0.7 s) a good
player can just walk out of each, and at 0.75 s (try A) he walks out of every one, and is struck only by the shout. So the
toll's 0.7 s is where it is kept: at its foot, where reacting at once is still needed. What lands on a good player now is half
the tolls and the shout's first front, each harder.

### What was favoured, and why

- **His toll a beat later, not sooner.** Part h foresaw "the tolls' bursts sooner" (its model read the toll from the bell
  raised); the fight run reads each from its mark, 0.6 s today, under the band. 0.7 s puts it at the band's foot (above).
- **His toll's five blows held by rule 3.** Each toll is a blow; the careless player who stands still takes all five in 2.1 s. The
  breath (2.5 s after a harder blow, his blows as today) keeps the four after the first as today. Today the five take up to 71% of
  the smallest hero at the top of their roll (the Mage, in a run of three heroes); with the first at his ×1.9 they would pass four
  fifths. So the toll ×0.84 on his ×1.9 (×1.6 in all): at most 74% (try B, the Mage), 54% in the table's run.
- **His shout oftener and quicker, and harder.** His shout's fronts pass over all his square but the one spot behind him: a hero
  is struck by its first front unless he reaches that spot, or evades through it. Every 5.5 s (8 today), its walls shown 0.74 s
  before its first front reaches the hero (1.28 today; its clock ×1.75): his relentless move, a seventh of a hero each time.
- **His decree his heaviest** (×2.47 in all: a quarter of a hero), its lane 0.79 s before its roll (×2.2: his fling and its
  warning quicker; its burning letters after as today). At the top of its roll 45% of the smallest hero, under rule 3's 60%.
- **His crowd as today** (part b, rule 8): the Hushed, their call and their number unchanged.
- **His life ×1.05**: a good fight about 60 s but for the Brawler (part h's 60; the good player dodges more now, so the fight is
  longer than his life alone says).

### The tries (his switch on; one fight a hero a player; A and B three heroes, the Warrior, the Mage and the Tinkerer; the table six)

| Try | What changed | Moves to dodge | Good: hits, fight | Careless: falls | Basic, heaviest | Worst move or chain, one harder blow |
|---|---|---|---|---|---|---|
| A | life 1.2, hit 1.5, toll bursting 0.75 s, shout ×1.75 and ×1.3, decree ×2.2 | 31.3 | 2.4, 64 s | 0.7 | 10%, 15% | 54%, 19% |
| B | life 1.15, hit 1.9, toll ×0.84 bursting 0.7 s, shout every 5.5 s, decree ×1.3 | 32.4 | 4.0, 68 s | 1.0 | 13%, 24% | 74%, 45% |
| **The table** | B, life 1.05 (six heroes) | **32.5** | **3.8, 70 s** | **0.8** | **12%, 25%** | **54%, 45%** |

(The runs are noisy, ±2 moves a minute and ±1 hit: one fight a hero.)

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=crier`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=1`,
  `WS_PROFILE_FILEWORDS=1`, xvfb, opengl3; 15 frames a second, 1266 by 584): the good Warrior against him, 30 s his switch off and
  then on: `crier_switch_off.mp4`, `crier_switch_on.mp4`, `crier_off_beside_on.mp4` (left today, right tuned), `contact_off.png`
  and `contact_on.png`. The film's Crier is floor 11's (Vast, Lasting). Off: seven moves (his toll twice, his shout twice, his crowd
  twice, his decree), each toll bursting 0.6 s after its mark, his shout warned 1.27 s, his decree 1.55; six blows land on the
  Warrior (five tolls, 8 to 9% each, and his shout's front, 5%), and his life goes from 6900 to 3518. On: seven moves (his toll
  three times, his shout twice, his crowd, his decree), each toll 0.7 s, his shout 0.72 and 0.76 s, his decree 0.79 s; the Warrior
  walks out of the tolls and is struck twice (a toll, 12%, and his shout's front, 15%: his Barrier down to 45 of 134), and his
  life goes from 7245 to 5091: the Warrior spends more of it out of reach, out of the shout's fronts and off the decree's lane.
- **His yes** to the film, and his switch goes on (`LIVE["crier"] = true`); his life (×1.05) into the floor 11 file then. He is
  the swarm-caller's first (part h): his film is the one the Physician's tune follows.
- Then the Rat King (part v).

## v. The Rat King, tuned

**HIS WORDS**: he has none of his own on the Rat King's fight. Of every boss: “Bosses don’t really attack fast enough to get
through barrier.  By the time they attack again it’s filled back up.” And of balancing each: “Then balance him.  Take damage
speed and life into account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”.

Tuned by Build in the fight run (`--only=bossprofile --boss=ratking`, `--fear=`; branch build/tune-bosses-7, after the Crier) to
his BRUISER targets (part h, floor 12). His knot, his moves, their areas, his swarm and his cistern are as they are; only his
numbers move. Today the fight run finds him slow and light: 18 moves to dodge a minute (his 34), each after a wait of 0.4 to
0.6 s; his warnings 0.97 s (his bite), 1.07 (his unknotting), 1.30 (his roll), 0.50 (his stolen word: the band 0.6-0.7); every
blow of his a tenth of a hero (his 19%, and his heaviest 37%); a careless player never falls (3). So his waits all but go, each
move of his plays quicker and comes oftener, his blows are near three times as hard, and his life is kept. **His own switch,
`LIVE["ratking"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the film and said yes
(PICTURES FIRST: his moves play quicker).

**New for him (Build, in the same branch):** he is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`,
`near`, `far`, `chain`, `hit`; his walk's `pace`), and his own are wired in `act2/ratking.gd` and `rk_marks.gd`: `wordLock`, when
his stolen word's line locks on the hero on his move's clock (1.0 s today), its line drawn and read with it; each word's blow is
his move `words`, for its own multiplier. **A mismatch found and mended, behind his switch:** the marks he lays as a move begins
(his bite's wedge, the aim and lane of his roll, his unknotting's ring, his swarm's) ran on their own clock, so a quicker move
would have struck before its mark had filled; with his switch on and a move quicker, each now keeps his move's clock (with his
switch off, nothing changes). **His swarm and his cistern as today** (part b, rule 8): the swarm's bites and the sluices' water
unchanged. **For the fight run** (it read each of his moves as a ring round him): his bite from its wedge; his roll from its lane,
struck as the knot passes; his unknotting from its ring round where he knots again; each stolen word from its line, from the
moment it locks; his swarm and his sluices strike nothing of his own.

### The final numbers (`boss_fear.gd`, "ratking")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (7452) | **×1 (7452)** | a good fight 75 s (60 today; 60 but for the Brawler, below) |
| hit (his blows) | ×1 | **×2.85** | his bite a fifth of a hero (10% today) |
| pace (his walk) | ×1 | **×2.5** | he keeps up with a hero who walks out of his moves |
| after (each move's wait) | 0.4-0.6 s | **0.05 s** | the next move begins almost as one ends |
| bite: rate | 1 | **1.5** | warned 0.64 s (0.97) |
| words: rate, cooldown; wordLock | 1, 6 s; 1.0 s | **1.4, 1 s; 0.85 s** | its line locked 0.64 s before it reaches the hero (0.50) |
| roll: rate, cooldown, first, near, hit | 1, 9 s, 5 s, 3 tiles, ×1 | **2, 2.5 s, 3 s, 2.2 tiles, ×0.88 (×2.51 in all)** | its lane 0.65 s (1.30); 5.9 a minute (0.5); his heaviest, 27% |
| unknot: rate, cooldown, chain | 1, 13 s, none | **1.6, 3 s, a bite** | warned 0.67 s (1.07); a bite begun as he knots again |
| swarm, cistern | | **as today** | |

### The final table: today, tuned, target

The fight run (the six floor 12 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 6 Dec 2026; today from the first full run's switch-off side, tuned from the third, the roll at ×0.88;
23 of the 24 fights won: the good Brawler's not in 150 s, below).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 18.7 (bite 13.9, unknotting 3.1, word 1.5, roll 0.5) | **30.4** (bite 11.2, unknotting 9.1, roll 5.9, word 4.2) | |
| moves to dodge a minute (good) | 18.0 | **25.5** | 34 |
| warnings, s | bite 0.97, unknotting 1.07, roll 1.30, word 0.50 | **bite 0.64, unknotting 0.67, roll 0.65, word 0.64** | 0.6-0.7 |
| good: hits taken a minute | 5.0 | **3.6** | 4.2 |
| good: flasks, falls | 0.2, 0 | **0.8, 0** | 1-2, 1 in 10 at most |
| good: fight, s | 60 | **75** (60 but for the Brawler, below) | 65 |
| careless: falls, flasks, fight | 0, 0.8, 41 s | **2.5, 3.0, 52 s** | 3 falls |
| basic blow (his bite) | 10% | **21%** | 19% |
| heaviest blow (his roll) | 10% (his bite) | **27%** | 37% |
| worst move or chain, top of roll | 23% (his roll, the Warrior) | **54% (his roll, the Brawler)** | 80% at most |
| worst one harder blow | none harder | **53% (his roll)** | 60% at most |
| his life | 7452 | **7452** | |

Met, or within a fifth: his warnings (all four in the band), the good player's hits, his bite, the careless player's falls (2.5
of 3: from one to five a hero, the Tinkerer five). **Not met: his moves to dodge** (25.5 of 34), **his heaviest** (27% of 37%),
**the good player's flasks** (0.8 of 1-2) **and the good Brawler's fight.** His moves are long: a bite 1.5 s from its wedge to its
end at his ×1.5, a word 1.9 s, his unknotting 2.2 s, his roll 1.6 s; with his waits gone (0.05 s) and his moves in the band, a
move begins almost as one ends, and each counts once; more to dodge would need his moves shorter than their pictures, or his
warnings under the band (the Cantor's and the Mist Wolf's lesson, parts q and s). His roll is held by rule 3 (below). The good
Brawler, who walks out of what he reads and never evades, did not win in the run's 150 s (133 s today, in the first run of both
sides; 121 s with the roll heavier): the others' fights 51 to 76 s, their mean 60.

**A finding for him, from the numbers (the Troll Chieftain's lesson):** what lands on a good player now is his bite and his
stolen word, each a fifth of a hero, and now and then his roll. Today his blows land 5 times a minute, a tenth each, and his
Barrier is back before the next; tuned, less often (3.6 a minute) but each a fifth, and his next move begins as one ends: in the
film his bite takes the good Warrior's whole Barrier (140) and 2 of his life. His warnings are in the band, so a good player
can still walk out of each; none of his areas grew.

### What was favoured, and why

- **His waits all but gone, his moves quicker to the band, his walk ×2.5.** Today 0.4 to 0.6 s after each move, and a hero who
  walks out of his bite is out of his reach till he scuttles back; his walk ×2.5 keeps him on the hero, so his next move begins
  as one ends.
- **His stolen word locked later, not played slower.** Its line locked 1.0 s into it and flew 0.50 s, under the band; slowing
  the move (try A, ×0.8) lengthened his fight and not its warning enough. `wordLock` 0.85 (on his move's clock at ×1.4) locks it
  0.64 s before it reaches the hero; every 1 s once ready (6 today).
- **His roll oftener, its lane quicker, and from nearer** (every 2.5 s, 9 today; first 3 s in, 5 today; from 2.2 tiles, 3
  today): his bruiser's heavy move, shown 0.65 s before the knot comes by.
- **His roll held by rule 3, under his heaviest target.** Part h foresaw "a bite chained on his roll's stop": with it (try D) the
  roll and the bite took 98% of the Mage at the top of their roll; and the roll's own ×1.15 on his ×2.85 took 67% of the Ranger
  (the first full run), ×2.85 alone 66% of the Brawler (the second). At ×0.88 (×2.51 in all) the worst is 53%: his heaviest 27%
  of a usual hero, not 37%.
- **His unknotting oftener, with a bite on it** (every 3 s, 13 today): he bursts, knots again on the hero's far side and bites as
  he forms. Not a word on his bite (try C: the unknotting, the bite and the word took 105% of the Mage).
- **His swarm and his cistern as today** (part b, rule 8): the swarm's bites and the sluices unchanged.
- **His life as it is**: a good fight 60 s but for the Brawler (part h's 65); the good player dodges more now.

### The tries (his switch on; one fight a hero a player; A to F three heroes, the Warrior, the Mage and the Tinkerer; the full runs six)

| Try | What changed | Moves to dodge | Good: hits, fight | Careless: falls | Basic, heaviest | Worst move or chain, one harder blow |
|---|---|---|---|---|---|---|
| A | life 1.25, hit 2.4, walk ×1.5, waits 0.05-0.1 s, bite ×1.45, word ×0.8 every 3 s, roll ×2 every 4 s from 2.2 tiles ×1.35 with a bite on its stop, unknotting ×1.6 every 6 s | 22.1 | 2.4, 70 s | 1.7 | 16%, 24% | 47%, 47% |
| B | life 1.2, hit 2.85, walk ×2, word every 2 s, roll every 3 s ×1.45, unknotting every 5 s with a bite on it | 22.1 | 3.4, 71 s | 3.7 | 18%, 34% | 57%, 57% |
| C | life 1.1, walk ×2.5, a word on his bite, his cooldowns shorter | 20.9 | 1.9, 70 s | 3.3 | 19%, 42% | **105%**, 61% |
| D | his marks on his move's clock, bite ×1.5, no word on his bite, roll ×1.35 | 24.3 | 4.8, 62 s | 3.0 | 19%, 47% | **98%, 65%** |
| E | word locked at 0.85 s, ×1.4 every 1.5 s; roll ×1.05, nothing on its stop; unknotting every 3.5 s | 26.1 | 4.0, 73 s | 2.7 | 18%, 28% | 44%, 44% |
| F | life 1.0, word every 1 s, roll every 2.5 s ×1.3, unknotting every 3 s | 24.2 | 3.5, 67 s | 3.3 | 23%, 32% | 65%, **65%** |
| First full run | F, roll ×1.15 | 26.9 | 3.4, 69 s | 2.7 | 20%, 32% | 67%, **67%** |
| Second full run | roll with his blows alone | 27.0 | 4.4, 72 s | 2.3 | 20%, 32% | 66%, **66%** |
| **The table** | roll ×0.88 | **25.5** | **3.6, 75 s** | **2.5** | **21%, 27%** | **54%, 53%** |

(The runs are noisy, ±2 moves a minute and ±1 hit: one fight a hero; past rule 3 in bold.)

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=ratking`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=1`,
  `WS_PROFILE_FILEWORDS=1`, xvfb, opengl3; 15 frames a second, 1266 by 584): the good Warrior against him, 30 s his switch off and
  then on: `ratking_switch_off.mp4`, `ratking_switch_on.mp4`, `ratking_off_beside_on.mp4` (left today, right tuned),
  `contact_off.png` and `contact_on.png`. The film's Rat King is floor 12's (Splitting, Fleeting). Off: ten moves (his bite eight
  times, his unknotting twice), his bite warned 0.97 s; six bites land on the Warrior, 7 to 10% each, his Barrier worn to nothing, and his life goes from 7452 to under 3000. On: sixteen moves (his bite nine times, his unknotting four times, his roll
  twice, his word), each warned 0.64 to 0.67 s (his word 1.1 s: it flew from far off); the Warrior walks out of most and is bitten twice (25% and 24%: one takes his whole
  Barrier, 140, and 2 of his life), and his life goes from 7452 to about 4200: the Warrior spends more of it out of reach. (Filmed
  with his roll at ×2.85 in all; it lands on the Warrior in neither side, so the film is the same at its ×0.88.)
- **His yes** to the film, and his switch goes on (`LIVE["ratking"] = true`).
- Next by part h (item 7): the Scraper and the Quill together, then the Physician, then the Censor.

## w. The Scraper, tuned (with the Quill)

**HIS WORDS**: he has none of his own on floor 13's fight. Of every boss: “Bosses don’t really attack fast enough to get through
barrier.  By the time they attack again it’s filled back up.” And of balancing each: “Then balance him.  Take damage speed and
life into account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”. And: “And
look at each boss and what they should be in terms of those metrics.”

Tuned by Build in the fight run (`--only=bossprofile --boss=scraper`, `--fear=`; branch build/tune-bosses-8, after the Rat King)
to his BRUISER targets (part h, floor 13), **together with the Quill** (part x): the two are one fight, so both were tuned in the
same runs, each weighed by his own moves and blows. His moves, their areas, their ultimate (the strip), his Leech and the Quill's
writing over his wounds are as they are; only his numbers move. Today the fight run finds him light: his snap, his most common
move, a tenth of a hero and warned 0.50 s (under the band); his scour warned 1.0 s and begun 4 times a minute; a careless player
falls under once a fight (3). So his snap a little slower to come, his scour quicker and twice as often, his rush oftener, and his
blows near twice as hard. **His own switch, `LIVE["scraper"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the
game until he has seen the film and said yes (PICTURES FIRST: his scour plays quicker).

**New for him and the Quill (Build, in the same branch):**

- **The fight run reads floor 13's pair** (`check_boss_profile.gd`, `PAIR`): one fight of the two (the rest of the floor gone),
  won when both are down; each boss's moves, warnings and blows counted to him (`hero.gd`'s `blow_log` now names whose blow it
  was and its move: two fields read by the checks alone, nothing in the game changes); a mark that lands after its move has ended
  (the Quill's ink lines, their ultimate's strip) named for its move; the good player strikes the nearer of the two and keeps to
  him till the other is two tiles nearer; both tables printed; the switch side turns both switches (`WS_PROFILE_PAIR=own`, only
  the one named). His snap read from its ring, his scour from its fan, his rush from the lane behind him, their strip from its
  lane, as the game strikes them. The film (`--only=bossprofilefilm --boss=scraper` or `--boss=quill`) turns only the one named.
- **Wired:** he is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`, `near`, `far`, `chain`, `hit`);
  `scraper.gd` reads his first wait per move (`first`), and the strip's blow is his move "strip", for its own multiplier.
- **A mismatch found and mended, behind his switch:** his scour's fan and his rush's wake (`act2/pair_marks.gd`) ran on their own
  clock, so a quicker scour would have struck before its fan had filled (the fix of part v). With his switch on and a move
  quicker, each now keeps his move's clock; with his switch off, nothing changes (the marks as today, line for line).
- **As today** (part b, rule 8): their ultimate's pace (the strip, struck on the Quill's swoop: warned 1.57 s, outside the band,
  set by the swoop), the Quill's writing over his wounds (2% of his life a second), his Leech (`check_boss_hit.gd`'s line reads
  it with his switch off, as before), the floor's adds.

### The final numbers (`boss_fear.gd`, "scraper")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (5916) | **×1.05 (6212)** | a good fight of the pair 62 s (60 today) |
| hit (his blows) | ×1 | **×1.8** | his snap 15% of a hero (10% today) |
| snap: rate | 1 | **0.83** | its ring 0.60 s before it shuts (0.50), into the band; his wait after it as today |
| scour: rate, after, cooldown, first, hit | 1, 0.7 s, 8 s, 4 s, ×1 | **1.5, 0.05 s, 3.5 s, 2 s, ×0.8 (×1.44 in all)** | its fan 0.67 s before the claws come across (1.00); 8.2 a minute (4.1) |
| rush: after, cooldown | 0.6 s, 11 s | **0.1 s, 4 s** | 1.7 a minute (1.1) |
| strip (their ultimate): hit | ×1 | **×0.75 (×1.35 in all)** | his heaviest, 29% (21%) |
| their ultimate's pace, the Quill's writing, his Leech | | **as today** | |

### The final table: today, tuned, target

The fight run (the six floor 13 test heroes, the careless player and the good one, against the two together;
`--fixed-fps 30 --phone=1266x585 --touch=1`, headless; 6 Dec 2026; today from the first full run's switch-off side, tuned from
the third, the Quill tuned with him (part x); 23 of the 24 fights won: the careless Warlock's not in 150 s, below). The good
player's fight and the careless player's falls are of the pair, one fight.

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 25.9 (snap 16.2, scour 4.1, strip 3.2, rush 1.1) | **28.3** (snap 15.9, scour 8.2, strip 2.4, rush 1.7) | |
| moves to dodge a minute (good) | 16.0 | **19.6** | 21 (held) |
| warnings, s | snap 0.50, scour 1.00, rush 0.70, strip 1.57 | **snap 0.60, scour 0.67, rush 0.70, strip 1.57** | 0.6-0.7 |
| good: hits taken a minute | 1.7 | **2.6** | 2.5 |
| good: flasks, falls | 0, 0 | **0.5, 0.2** (the Mage once) | 1-2, 1 in 10 at most |
| good: fight of the pair, s | 60 | **62** | 65 |
| careless: falls, flasks, fight | 0.8, 2.3, 50 s | **5.8 (3.0 but for the Warlock), 3.0, 65 s** | 3 falls |
| basic blow (his snap) | 10% | **15%** | 19% |
| heaviest blow (their strip) | 21% | **29%** | 37% |
| worst move or chain, top of roll | 27% (his scour, the Warrior) | **35% (their strip, the Brawler)** | 80% at most |
| worst one harder blow | none harder | **35% (their strip)** | 60% at most |
| his life | 5916 | **6212** | |

Met, or within a fifth: his moves to dodge (19.6 of 21), his warnings (all but their strip, which the Quill's swoop sets), the
good player's hits and fight, the careless player's falls (3.0 a hero but for the Warlock). **Not met: his snap** (15% of 19%),
**his heaviest** (29% of 37%) **and the good player's flasks** (0.5 of 1-2). He is not fought alone: the Quill strikes the same
hero in the same fight (3.4 times a minute, a fifth of a hero each, part x), so the good player takes six blows a minute from
the two, and with his blows at ×1.9 (the second run) a good player fell 1 time in 3 (0.3; his 1 in 10 at most).
His blows were held where the pair is fair, not where he would be alone. The careless Warlock, who stands still a few tiles off
inside every snap and scour, did not win in 150 s tuned (20 falls), nor today in the second run (16 falls; in the first it won, falling none):
the other five careless heroes fall 0 to 7 times, 3.0 a hero.

**A finding for him, from the numbers:** today his snap never lands on a good player: its ring is small (a good player is out
of it in under half a second at any warning in the band). What lands is his scour (its fan wide) and his rush. Tuned, his scour
comes twice as often and quicker, each 18% of a hero: in the film it takes the good Warrior's Barrier and goes on into his life.
His warnings are in the band, so a good player can still walk out of each; none of his areas grew.

### What was favoured, and why

- **His snap slower to come, not quicker.** It was warned 0.50 s, under the band; at ×0.83 its ring shows 0.60 s.
- **His scour quicker and twice as often, and his heaviest move after their strip** (every 3.5 s, 8 today; at once after it, 0.05
  s; first 2 s in, 4 today): his bruiser's wide move, the one a good player is caught by. At ×0.8 on his blows (×1.44 in all) it
  stays under the cap at the top of its roll (41% of the Ranger at ×1.9 and ×0.8, the second run).
- **His rush oftener** (every 4 s, 11 today): his move when the hero is behind him.
- **Their strip ×0.75 on his blows** (×1.35 in all): their ultimate, 29% of a hero, the worst of his at 35%; at ×1.9 and ×0.7 it
  was a little lighter, at ×2.0 and ×0.7 (try E) 33%.
- **His blows ×1.8, not ×1.9 or ×2.0:** the pair together (above).
- **His life ×1.05**: the good fight of the pair 60 s today, 62 tuned (part h's 65; part h foresaw it a little down from 77 s, a
  figure of the model's; the run finds it shorter).

### The tries (both switches on; one fight a hero a player; A to D three heroes, the Warrior, the Mage and the Tinkerer; E and the full runs six)

| Try | What changed | Scraper: to dodge, good hits, basic, heaviest, worst | Quill: to dodge, good hits, basic, heaviest, worst | Good fight; careless falls |
|---|---|---|---|---|
| A | Scraper: hit 1.9, snap ×0.8, scour ×1.5 every 4 s, rush every 5 s, waits 0.1 s, strip ×0.6; Quill: hit 2.6, stab ×1.1, lines every 4 s ×1.5, lines burst 0.35 s after laid, waits 0.1 s | 18.5, 0.0, 22%, 24%, 43% | 17.0, 1.9, 16%, 19%, 42% | 50 s; 5.3 |
| B | both life ×1.15; Scraper: hit 1.7, snap ×0.83, scour ×1.67 every 2.5 s, first 2 s, rush every 4 s, waits 0.05; Quill: stab ×1.2, lines ×1.2 every 3 s ×1.6, burst 0.32 s | 22.7, 2.4, 15%, 24%, 38% | 15.6, **4.9**, 16%, 26%, 48% | 69 s; 4.0 |
| C | Scraper hit 1.9; Quill stab ×1.1, burst 0.37 s | 19.9, 3.0, 15%, 29%, 37% | 13.1, 2.6, 17%, 27%, 47% | 62 s; 5.3 |
| D | Scraper's wait after his snap 0.3 s; the Quill's after its stab 0.25 s | 21.0, 2.3, 15%, 22%, 31% | 12.8, 2.4, 16%, 24%, 47% | 78 s; 4.7 |
| First full run | life ×1.05 both; Scraper: hit 1.8, scour ×1.5 every 3.5 s ×0.85, strip ×0.75; Quill: hit 2.6, lines every 2.5 s ×1.5 | 20.6, 2.1, 15%, 31%, 35% | 18.0, 3.0, 14%, 21%, 44% | 62 s; 2.7 |
| E | Scraper: hit 2.0, scour ×0.8, strip ×0.7; Quill: hit 3.0, lines ×1.6 | 17.4, 1.7, 18%, 33%, 49% | 16.0, 3.4, 20%, 31%, **91% (one blow 76%)** | 60 s; 4.2 |
| Second full run | Scraper: hit 1.9, strip ×0.7; Quill: hit 2.8, lines ×1.4 | 19.0, **3.5**, 18%, 23%, 41% | 14.1, 2.7, 16%, 23%, 50% | 73 s; 3.2 (good falls 0.3) |
| **The table** | Scraper: hit 1.8, strip ×0.75 | **19.6, 2.6, 15%, 29%, 35%** | **14.6, 3.4, 21%, 21%, 50%** | **62 s; 5.8 (3.0 but for the Warlock)** |

(The runs are noisy, ±3 moves a minute and ±1 hit: one fight a hero, and the bosses' words rolled each fight; past rule 3, or far
past a target, in bold.)

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=scraper`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM=30`, `WS_PROFILE_FILM_FROM=1`,
  `WS_PROFILE_FILEWORDS=1`, xvfb, opengl3; 15 frames a second): the good Warrior against the two, 30 s his switch off and then on
  (the Quill's as today in both): `scraper_switch_off.mp4`, `scraper_switch_on.mp4`, `scraper_off_beside_on.mp4` (left today,
  right tuned), `contact_off.png` and `contact_on.png`. The film's pair is floor 13's (the Guarding Leeching Scraper, the Pulling
  Twin Quill). Off: fifteen moves of his (his snap twelve times, his scour twice, his rush), his snap warned 0.50 s, his scour 1.0;
  none lands on the Warrior (his life and Barrier whole throughout), and the Scraper's life goes from 5916 to about 2300. On:
  fifteen moves (his snap seven times, his scour five times, his rush three times), his snap warned 0.60 s, his scour 0.67, his
  rush 0.70; four land (his scour three times, 19 to 22%, his rush once, 21%): the Warrior.s Barrier worn to 5, later broken, his life down
  to 382 of 513; the Scraper's life from 6212 to about 3260.
- **His yes** to the film, and his switch goes on (`LIVE["scraper"] = true`); his life (×1.05) into the floor 13 file then. Best
  with the Quill's (part x): they were tuned as one fight.
- Then the Quill (part x).

## x. The Quill, tuned (with the Scraper)

**HIS WORDS**: as part w's: he has none of his own on floor 13's fight.

Tuned by Build in the same runs as the Scraper (part w), to its QUICK targets (part h, floor 13). Its stab, its ink lines, its
flights, its writing over the Scraper's wounds and its swoop are as they are; only its numbers move. Today the fight run finds it
all but harmless to a good player: its ink lines burst 0.6 s after each is laid, 0.82 s from its stroke (over the band), and a
good player is struck by it once in five minutes (0.2 a minute); every blow of its a fourteenth of a hero (7%). So its stab and its
lines quicker, its lines oftener and bursting sooner, and its blows near three times as hard (its lines near four). **Its own
switch, `LIVE["quill"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the film and
said yes (PICTURES FIRST: its moves play quicker).

**New for it (Build, in the same branch):** it is of the act1 kind (as the Scraper); `quill.gd` adds `lineBurst` (how long after
an ink line is laid it bursts, 0.6 s today), each line laid on its move's clock, and each line's blow its move "lines", for its
own multiplier. **A mismatch found and mended, behind its switch:** its ink lines were laid and burst on their own clock (as his
scour's fan, part w); with its switch on and its move quicker, each line keeps the move's clock, its stroke and its burst drawn
with it (`pair_marks.gd`); with its switch off, nothing changes. **The fight run** reads each ink line from its line, from the
moment it is laid to its burst.

### The final numbers (`boss_fear.gd`, "quill")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (4350) | **×1.05 (4568)** | the pair's fight, part w |
| hit (its blows) | ×1 | **×2.8** | its stab 21% of a hero (7% today) |
| stab: rate, after | 1, 0.5 s | **1.15, 0.25 s** | its ring 0.52 s before the nib strikes (0.60) |
| lines: rate, after, cooldown, hit | 1, 0.6 s, 9 s, ×1 | **1.2, 0.05 s, 2.5 s, ×1.4 (×3.92 in all)** | 6.4 a minute (3.2) |
| lineBurst (each line's burst after it is laid) | 0.6 s | **0.37 s** | each line 0.55 s from its stroke to its burst (0.82) |
| its flights, its writing over the Scraper, its swoop | | **as today** | |

### The final table: today, tuned, target

The same runs as part w's (today from the first full run's switch-off side, tuned from the third).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 37.3 (stab 12.4, takeoff, flight and landing 4.1 each, lines 3.2, swoop 3.2, writing 0.9) | **44.0** (stab 14.0, lines 6.4, takeoff, flight and landing 3.6 each, swoop 2.3, writing 1.3) | |
| moves to dodge a minute (good) | 13.6 | **14.6** | 31 (held) |
| warnings, s | stab 0.60, lines 0.82 | **stab 0.52, lines 0.55** | 0.5-0.6 |
| good: hits taken a minute | 0.2 | **3.4** | 3.2 |
| good: flasks, falls; fight of the pair | 0, 0; 60 s | **0.5, 0.2; 62 s** (part w) | 1-2, 1 in 10 at most; 65 |
| basic blow (its stab) | 7% | **21%** | 21% |
| heaviest blow (its lines) | 7% (its stab) | **21%** (its lines and its stab alike) | 37% |
| worst move or chain, top of roll | 14% (its stab, the Warrior) | **50% (its lines, the Ranger)** | 80% at most |
| worst one harder blow | none harder | **50% (its lines)** | 60% at most |
| its life | 4350 | **4568** | |

Met: its warnings (both in the band), the good player's hits, its stab. **Not met: its moves to dodge** (14.6 of 31) **and its
heaviest** (21% of 37%). Its moves to dodge are its stab and its lines; its flights (a takeoff, a flight and a landing 3.6 times
a minute), its writing and its swoop are their ultimate's and its own, as today, and nothing to dodge. Its stab begins almost as
one ends (0.25 s after) and its lines every 2.5 s; more would need its stab shorter than its picture (1.0 s today, 0.87 s tuned),
or its warnings under the band (the Cantor's and the Mist Wolf's lesson, parts q and s). Its lines are held by rule 3: at ×3.0
and ×1.6 (try E) a line took 76% of the Warrior and a chain of them 91%; at ×2.8 and ×1.4 the worst is 50%.

### What was favoured, and why

- **Its stab and its lines into the band**, its lines bursting sooner after each is laid (`lineBurst` 0.37: each line 0.55 s
  from its stroke to its burst), not played slower: the band's floor, 0.5 s, was tried (try B) and the good player was struck
  4.9 times a minute.
- **Its lines oftener and heavier** (every 2.5 s, 9 today; ×1.4 on its blows): what lands on a good player, the quick boss's
  heavy move; held by rule 3 (above).
- **Its blows ×2.8**: its stab a fifth of a hero (part h's 21%).
- **Its life ×1.05**: the pair's fight (part w).

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=quill`, as part w's): the good Warrior against the two, 30 s its switch off and
  then on (the Scraper's as today in both): `quill_switch_off.mp4`, `quill_switch_on.mp4`, `quill_off_beside_on.mp4` (left today,
  right tuned), `contact_off.png` and `contact_on.png`. Off: eighteen moves of its (its stab nine times, its lines twice, two
  flights, its writing), its stab warned 0.60 s, its lines 0.82; one ink line lands (7%); its life from 4350 to about 1800. On:
  eleven moves (its stab eight times, its lines three times), its stab warned 0.52 s, its lines 0.55; one ink line lands, 34% (the
  Warrior's Barrier broken, his life down to 445 of 513), and the Warrior fells it before the film ends (it stays on the ground: no flight in it).
- **His yes** to the film, and its switch goes on (`LIVE["quill"] = true`); its life (×1.05) into the floor 13 file then.
- Next by part h (item 7): the Physician (part y), then the Censor.

## y. The Physician, tuned

**HIS WORDS**: he has none of his own on the Physician's fight. Of every boss: “Bosses don’t really attack fast enough to get
through barrier.  By the time they attack again it’s filled back up.” And of balancing each: “Then balance him.  Take damage
speed and life into account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”.

Tuned by Build in the fight run (`--only=bossprofile --boss=physician`, `--fear=`; branch build/tune-bosses-9, from
release/6-dec) to his SWARM-CALLER targets (part h, floor 14; the Crier's pattern, part u). His theatre, his moves, their areas,
his diagnosis's light and his rounds (the patients they raise) are as they are; only his numbers move. Today the fight run finds
him slow to act and light: 13 moves to dodge a minute (his 25); his rap, his most common move, warned 0.68 s from its marks (the
band 0.7-0.8), his draw 0.93, his operation 1.40; his diagnosis almost never begun (0.5 a minute: he looks only at a hero 1.6
tiles off or more, and a hero in his reach is nearer), so his operation, his heaviest, all but never comes; every blow of his a
tenth of a hero; a good player struck once in two and a half minutes, a careless one never felled. So his rap a hair slower,
into the band; his draw, his diagnosis and his operation quicker and oftener; his walk twice as fast; his blows half again as
hard; his life up by two fifths. **His own switch, `LIVE["physician"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here
is in the game until he has seen the film and said yes (PICTURES FIRST: his draw and his operation play quicker).

**New for him (Build, in the same branch):**

- **Wired:** he is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`, `near`, `far`, `chain`,
  `hit`; his walk's `pace`). His operation is begun by his look as its mark fills, not by `start_act`: its clock (`operate.rate`)
  is set there (`physician.gd _operate`), and its blow is his move "operate", for its own multiplier. His look's wait, set as he
  operates, was his move's own 11 s whatever his entry said: it is now his entry's (`diagnose.cooldown`), his switch on.
- **A mismatch found and mended, behind his switch:** his operation's field, his instruments and the theatre's dark ran on their
  own clock (`ph_marks.gd`), and his move on its: a quicker operation would have struck before its field had closed. With his
  switch on and his operation quicker, they keep his move's clock (`_op_t`). The marks of his rap, his draw and his rounds are
  drawn on his move's clock already, but each lived its length in real seconds: each now lives it on his move's clock, and his
  rounds' patients rise with each of his raps on it. With his switch off, nothing changes (every rate 1, every number as today,
  line for line).
- **The fight run reads him** (`check_boss_profile.gd`; it read every move of his as a ring of its reach round him): his rap from
  its marks (the line before him and the star where his ferrule cracks the boards, as `rap_strikes`; shown as the cane is held
  up) to its blow; his draw from its lane's marks to the lunge; his operation from its field, locked where the hero stood, to the
  strike. His diagnosis and his rounds strike nothing (his rounds' rings hush; the patients are his crowd).
- **As today** (part b, rule 8): his rounds (every 18 s, their rings of the Hush, the patients they raise), his diagnosis's light
  (the mark fills in 1.4 s of his lens's light, drains in 1.6 hid from it: his operation's long warning, as part h asked), the
  word his draw takes and gives back.

### The final numbers (`boss_fear.gd`, "physician")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (8556) | **×1.4 (11978)** | a good fight 59 s (43 today) |
| hit (his blows) | ×1 | **×1.5** | his rap 12-13% of a hero (10% today) |
| pace (his walk) | ×1 (a tile a second) | **×2** | he keeps up with a hero who walks out of his moves |
| rap: rate, after | 1, 0.5 s | **0.96, 0.05 s** | its marks 0.71 s before the cane comes down (0.68), into the band |
| draw: rate, after, cooldown, first | 1, 0.6 s, 9 s, 3 s | **1.25, 0.05 s, 2.5 s, 1.5 s** | its lane 0.75 s before the lunge (0.93); 5.8 a minute (3.7) |
| diagnose: near, after, cooldown, first | 1.6 tiles, 0.6 s, 11 s, 5 s | **0, 0.05 s, 9 s, 3 s** | he looks at a hero at his side too; 5.1 a minute (0.5) |
| operate: rate, after, hit | 1, 1.0 s, ×1 | **2, 0.05 s, ×0.9 (×1.35 in all)** | its field 0.70 s before his instruments close in (1.40); 26%, his heaviest |
| his rounds and the patients, his look's light, the word he draws | | **as today** | |

### The final table: today, tuned, target

The fight run (the six floor 14 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 6 Dec 2026; both sides one run, today first; all 24 fights won).

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 16.5 (rap 9.6, draw 3.7, rounds 2.4, diagnosis 0.5, operation 0.5) | **22.1** (draw 5.8, diagnosis 5.1, operation 4.9, rap 4.1, rounds 2.2) | |
| moves to dodge a minute (good) | 13.0 | **15.0** | 25 |
| warnings, s | rap 0.68, draw 0.93, operation 1.40 | **rap 0.71, draw 0.75, operation 0.70** | 0.7-0.8 |
| good: hits taken a minute | 0.4 | **0.5** | 3.7 |
| good: flasks, falls | 0, 0 | **0, 0** | 1-2, 1 in 10 at most |
| good: fight, s | 43 | **59** | 60 |
| careless: falls, flasks, fight | 0, 0, 37 s | **0, 0.3, 52 s** | 3 falls |
| basic blow (his rap) | 10% | **12%** | 13% |
| heaviest blow (his operation) | 10% (his rap; his operation landed once, 20%) | **26%** | 26% |
| worst move or chain, top of roll | 21% (his diagnosis and operation, the Warlock) | **42% (his diagnosis and operation, the Brawler)** | 80% at most |
| worst one harder blow | none harder | **42% (his operation)** | 60% at most |
| his life | 8556 | **11978** | |

Met, or within a fifth: his warnings (all three in the band), his rap, his heaviest, the good player's fight, rule 3. **Not met:
his moves to dodge** (15.0 of 25), **the good player's hits** (0.5 of 3.7) **and flasks** (none), **the careless player's falls**
(none of 3).

- **His moves to dodge.** He is acting all the time now: his rap 2.3 s from its start to its end, his draw 2.7 s, his look and
  his operation 4 s together (one move to dodge), his rounds 4 s (none), and the next begun 0.05 s after. More would need his
  moves shorter than their pictures, his warnings under the band, or his rounds and his look fewer (the Rat King's lesson, part
  v): his rounds are his crowd, as today; fewer looks would bring back the rap, but his operation, his heaviest, with them.
- **The good player's hits.** His areas are small (the rap's line and its star, 1.5 tiles round; the draw's lane, 0.65 either
  side) and his warnings are in the band, so a good player who reacts in a quarter of a second walks out of each; his operation's
  field (2.5 tiles round where the hero stood) is the one he cannot walk out of in time, and he evades out of it (once in 4 s).
  What lands is his operation on a player who does not evade (the good Brawler, whose jump crouches first: 3.1 a minute) or whose
  evade is spent. None of his areas grew (rule: no area larger unless it is the only way); a good player struck 3.7 times a
  minute would need them larger, or his warnings under the band.
- **The careless player's falls.** A careless player is struck 5 to 15 times a minute, a tenth to a quarter of him each, and his
  fight is short (52 s: he strikes all the time); his Barrier is back between most blows, and after a harder blow the breath
  (2.5 s, his blows as today) keeps the next as today. A swarm-caller's blows are light by his profile (an eighth, a quarter with
  his heaviest), as the Crier's (part u: 0.8 falls of 3). More would fell him, but only past his targets.

**A finding for him, from the numbers:** today his operation, his heavy move, all but never comes: his look waits for a hero 1.6
tiles off or more, and a hero fighting him stands nearer. Tuned, he looks at a hero at his side too, about every 12 s, and his
operation comes twice as quick once his mark is full (its field 0.70 s before his instruments close in): it takes a quarter of a
hero who stays in it. In the film the good Warrior walks and evades out of everything: what a good player now meets is a rap, a
draw or an operation every 4 s or so, each in the band.

### What was favoured, and why

- **His rap a hair slower, not quicker.** It was warned 0.68 s from its marks, just under the band; at ×0.96, 0.71 s.
- **His draw and his operation quicker, into the band** (×1.25: 0.75 s; ×2: 0.70 s), each at once after the move before (0.05 s);
  his draw every 2.5 s (9 today).
- **His look at any distance, every 9 s from his operation** (11 today, and only at 1.6 tiles or more): his operation, his
  heaviest, comes about five times a minute (half a time today). Every 6 s was tried (try E): more looks,
  fewer raps, his moves to dodge no more, and more of his blows in the breath.
- **His walk ×2**: today a tile a second, and a hero who walks out of his rap is out of his reach till he stalks back. ×2.5 was
  tried (tries B and D): no more to dodge.
- **His blows ×1.5, his operation ×0.9 on them** (×1.35 in all: 26% of a hero, part h's): ×1.3 and ×1.4 left his rap at 11-12%
  (the breath keeps many of his blows as today); at ×1.35 the worst is 42%, under rule 3.
- **His rounds and his crowd as today** (part b, rule 8).
- **His life ×1.4**: a good fight 59 s (part h's 60). Part h foresaw it longer from what is dodged (53 s in its model to 60); the
  run finds it 43 s today and 40 at ×1 tuned (try A: the good player walks out of his moves and strikes on), so his life carries
  it.

### The tries (his switch on; one fight a hero a player; six heroes)

| Try | What changed | Moves to dodge | Good: hits, fight | Careless: falls | Basic, heaviest | Worst move or chain, one harder blow |
|---|---|---|---|---|---|---|
| A | life 1.0, hit 1.3, walk ×2, rap ×0.96 waits 0.05 s, draw ×1.25 every 4 s, look from 0 tiles every 7 s, operation ×1.8 | 14.0 | 0.0, 40 s | 0.0 | 12%, 30% | 47%, 47% |
| B | life 1.4, hit 1.4, walk ×2.5, draw every 3 s, look every 5 s, operation ×2.0 ×0.8 | 14.3 | 0.5, 59 s | 0.2 | 14%, 23% | 35%, 35% |
| C | hit 1.3, walk ×2, look every 8 s, operation ×1.0 | 15.5 | 0.5, 61 s | 0.0 | 12%, 26% | 40%, 40% |
| D | walk ×2.5, draw every 2.5 s, look every 11 s | 15.4 | 0.7, 56 s | 0.0 | 11%, 27% | 41%, 41% |
| E | (his look's wait now his entry's: in B to D it was 11 s from each operation) hit 1.4, walk ×2, look every 6 s, operation ×0.95 | 15.2 | 0.5, 59 s | 0.0 | 11%, 21% | 30%, 30% |
| F | hit 1.5, look every 9 s, operation ×0.9 | 15.2 | 0.6, 59 s | 0.0 | 13%, 27% | 43%, 43% |
| **The table** | F | **15.0** | **0.5, 59 s** | **0.0** | **12%, 26%** | **42%, 42%** |

(The runs are noisy, ±1 move a minute and ±1 point a blow: one fight a hero, and his words rolled each fight.)

### The film, and what comes next

- **The film** (`--only=bossprofilefilm --boss=physician`, `WS_PROFILE_CLS=warrior`, `WS_PROFILE_FILM=30`,
  `WS_PROFILE_FILM_FROM=1`, `WS_PROFILE_FILEWORDS=1`, xvfb, opengl3; 15 frames a second, 1266 by 584): the good Warrior against
  him, 30 s his switch off and then on: `physician_switch_off.mp4`, `physician_switch_on.mp4`, `physician_off_beside_on.mp4`
  (left today, right tuned), `contact_off.png` and `contact_on.png`. The film's Physician is floor 14's (Volatile, Stilling).
  Off: eight moves (his rap five times, his draw twice, his rounds), his rap warned 0.68 s, his draw 0.93; none lands (the
  Warrior's life and Barrier whole throughout), and he falls at 30 s. On: eleven moves (his draw four times, his rap twice, his
  look and his operation twice each, his rounds), his rap warned 0.71 s, his draw 0.75, his operation 0.70: twice the theatre
  goes dark, his mark full over the Warrior, the field marked round him in pink and gold and his instruments flung out round it;
  the Warrior walks and evades out of both and of the rest, none landing; his life from 11978 to about 3800.
- **His yes** to the film, and his switch goes on (`LIVE["physician"] = true`). (Taken further in part y2: his blows cover more
  ground; his numbers now part y2's.)

## y2. The Physician: his blows cover more ground

**HIS WORDS.** None of his own on the Physician. Of the Troll Chieftain, whom a good player dodged every time, 5 Dec 2026, his
pick: “Blows cover more ground (Recommended)” (part t). Part y left the Physician the same way: a good player struck 0.5 times a
minute (of 3.7), a careless one never felled; so the main chat asked for his the Troll's way (6 Dec 2026): his rap's and his
draw's areas larger, his warnings in the band and drawn at their real size, so that a good player who does not evade is struck
about 3.7 times a minute.

Built and tuned by Build on branch build/tune-bosses-9, over part y. **His own switch, `LIVE["physician"]` in
`godot/scripts/boss_fear.gd`, is still OFF**: with it off every area, every warning and every number is as today (each area lever
returns today's size; the film with his switch off is as before, move for move). PICTURES FIRST: his warnings on the ground are
bigger; the film below is for his yes.

### What was built (his switch on only)

- **Each move's area is a lever of his profile** (`boss_fear.gd` "physician"; read by `physician.gd size_of`): the star where his
  ferrule cracks the boards (`rap.r`), the lane of his lunge, its length and each side of its middle (`draw.to`, `draw.half`), his
  operation's field (`operate.r`, set as his operation is begun and carried on its mark). Each keeps its shape: `rap_strikes`
  and `draw_strikes` take the size, the field's strike, its picture and its dark take it from the mark.
- **His warnings are drawn at their real size** (`ph_marks.gd`): the rap's warning ring is laid at the star's reach, the draw's
  lane marks at the lane's length and width, the field, its instruments and its spotlight at the field's reach. What each blow
  throws up after it lands (the star of cracks, the needle) is the art's, as today. Every mark in his pink and gold.
- **What is drawn is what strikes**: the fight run reads each blow from the same sizes (`check_boss_profile.gd` `_ph_rap`,
  `_ph_draw`, the field's ring from its mark).
- **A good player who never evades** (`WS_PROFILE_EVADE=0`; the run's good player otherwise evades at most once in 4 s): he walks
  out of all, as the good Brawler does, to measure what lands on one who does not evade.

### His areas: today (and part y), tuned

| Move | Today and part y | **Tuned** | |
|---|---|---|---|
| The rap: the star where the ferrule strikes | 1.5 tiles round | **2.6 tiles round**: it takes in its line before him | a star still, its ring before it |
| The draw: the lane of his lunge | 3.6 tiles long, 0.65 each side | **4.5 long, 1.2 each side** | a lane still, before him |
| The operation: the field | 2.5 tiles round where the hero stood | **as today** | larger was not needed (below) |

### The final numbers (`boss_fear.gd`, "physician")

| Lever | Today | Part y | **Tuned (y2)** | What it does |
|---|---|---|---|---|
| life | ×1 (8556) | ×1.4 | **×1.35 (11551)** | a good fight 56 s |
| hit (his blows) | ×1 | ×1.5 | **×1.6** | his rap 14% of a hero (10% today) |
| pace (his walk) | ×1 | ×2 | **×2** | |
| rap: rate, after, r | 1, 0.5 s, 1.5 | 0.96, 0.05 s, 1.5 | **0.96, 0.05 s, 2.6** | warned 0.71 s (0.68) |
| draw: rate, after, cooldown, first, to, half | 1, 0.6 s, 9 s, 3 s, 3.6, 0.65 | 1.25, 0.05 s, 2.5 s, 1.5 s, as today | **1.25, 0.05 s, 2.5 s, 1.5 s, 4.5, 1.2** | warned 0.75 s (0.93) |
| diagnose: near, after, cooldown, first | 1.6, 0.6 s, 11 s, 5 s | 0, 0.05 s, 9 s, 3 s | **0, 0.05 s, 22 s, 3 s** | his look every 22 s from his operation: fewer looks, more raps and draws |
| operate: rate, after, hit | 1, 1.0 s, ×1 | 2, 0.05 s, ×0.9 | **2, 0.05 s, ×0.9 (×1.44 in all)** | warned 0.70 s (1.40); 28%, his heaviest |
| his rounds and the patients, his look's light, the word he draws | | as today | **as today** | |

### The final table: today, part y, tuned, target

The fight run (the six floor 14 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 6 Dec 2026; both sides one run, today first; all 24 fights won). The good player who never evades: the same, his
switch on, six fights.

| | Today (switch off) | Part y | **Tuned (y2)** | Target (part h) |
|---|---|---|---|---|
| moves begun a minute | 16.9 | 22.1 | **20.9** (rap 6.9, draw 6.6, diagnosis 2.7, operation 2.7, rounds 2.0) | |
| moves to dodge a minute (good) | 13.4 | 15.0 | **16.2** | 25 |
| warnings, s | rap 0.68, draw 0.93, operation 1.40 | rap 0.71, draw 0.75, operation 0.70 | **rap 0.71, draw 0.75, operation 0.70** | 0.7-0.8 |
| good: hits taken a minute | 0.4 | 0.5 | **2.3** (Brawler 9.2, Warrior 4.3, the others 0) | 3.7 |
| good, never evading: hits a minute | | | **4.8** (Warlock 9.6, Brawler 5.9, Warrior 5.1, Tinkerer 4.4, Ranger 3.6, Mage 0) | 3.7 |
| good: flasks, falls | 0, 0 | 0, 0 | **0, 0** | 1-2, 1 in 10 at most |
| good: fight, s | 43 | 59 | **56** (never evading: 57) | 60 |
| careless: falls, flasks, fight | 0, 0, 38 s | 0, 0.3, 52 s | **0, 0.2, 51 s** | 3 falls |
| basic blow (his rap) | 10% | 12% | **14%** (draw 12%) | 13% |
| heaviest blow (his operation) | 10% (his rap) | 26% | **28%** | 26% |
| worst move or chain, top of roll | 15% (his rap, the Brawler) | 42% | **45% (his diagnosis and operation, the Brawler)** | 80% at most |
| worst one harder blow | none harder | 42% | **45% (his operation)** | 60% at most |
| his life | 8556 | 11978 | **11551** | |

Met, or within a fifth: his warnings (all three in the band, drawn at their real size), his rap, his heaviest, the good player's
fight, rule 3, and **the good player's hits when he does not evade (4.8 a minute, of 3.7)**. With his evade, 2.3: the run's good
player evades once in 4 s, and an evade takes him out of anything. **Not met: the careless player's falls** (none of 3), **his
moves to dodge** (16.2 of 25), **the good player's flasks** (none).

- **The careless player's falls.** Tried as far as rule 3 lets (try g3: his blows ×2.4, his rap ×1.35 on them, his draw ×1.5: his
  rap 28% of a hero, twice part h's, his operation 36%, the worst chain 57%): 0.3 falls a fight. A careless player is struck 9 to
  14 times a minute, but after a harder blow the breath (2.5 s, his blows as today) keeps the next as today, the Barrier is back
  between most blows, and his fight is short (51 s: he strikes all the time). A swarm-caller's blows are light by his profile; the
  Crier met the same (part u, 0.8 falls of 3). More would need his blows past part h's and rule 3.
- **His moves to dodge.** He acts all the time (each move 0.05 s after the one before); 16.2 of 25 as in part y: more would need
  his moves shorter than their pictures, or his rounds and his look fewer.
- **His operation's field as today.** Not made larger: his rap and his draw carry the good player's hits, and the field
  is already the one area he cannot walk out of in time.

### What was favoured, and why

- **His rap's star 2.6 tiles round**: at 2.3 and 2.4 (tries h1, h2) it struck a good player who never evades 5 to 6 times a minute,
  but one who evades once a minute; at 3.0 (g1 to g3) more, and the careless no nearer falling. 2.6 takes in its line before him:
  a step back or aside no longer clears it, and in 0.71 s a good player walks out only from its edge.
- **His draw's lane 4.5 long and 1.2 each side** (1.0 and 1.1 tried, h2 and h1; 1.8 in g1 to g3: wider than his reach is long).
- **His look every 22 s from his operation** (9 in part y; 13 and 16 tried): fewer looks give his rap and his draw, which now land,
  the time; his operation still comes 2.7 times a minute.
- **His blows ×1.6** (×1.8 to ×2.4 tried: his rap 15% to 28%, the careless still not felled, the worst chain to 57%), **his
  operation ×0.9 on them**: his rap 14%, his operation 28%, the worst 45%.
- **His life ×1.35** (×1.1 to ×1.3 tried): a good fight 56 s, the good player struck now and so striking a little less.

### The tries (his switch on; one fight a hero a player; six heroes; "ne", the good player never evading)

| Try | What changed (from part y) | Good: hits a minute (ne) | Careless: falls | Basic, heaviest | Worst |
|---|---|---|---|---|---|
| g1 | life 1.1, hit 1.8, operation ×0.75, rap 3.0, draw 4.5 × 1.8 | 2.0 | 0 | 15%, 25% | |
| g2 | life 1.3, hit 2.4 | 1.9 (7.8) | 0 | 19%, 34% | 56% |
| g3 | rap ×1.35 and draw ×1.5 on his blows | 1.7 | 0.3 | 28%, 36% | 57% |
| h1 | hit 2.0, operation ×0.85, rap 2.4, draw 1.1 each side, look every 13 s | (5.1) | | | |
| h2 | hit 1.6, operation ×0.9, rap 2.3, draw 1.0 each side, look every 16 s | 1.0 (6.2) | | | |
| h3 | life 1.2, rap 2.6, draw 1.2 each side, look every 22 s | 2.5 (7.6) | 0 | | |
| **The table** | h3, life 1.35 | **2.3 (4.8)** | **0** | **14%, 28%** | **45%** |

(The runs are noisy: one fight a hero, his words rolled each fight. In every try his operation's field as today.)

### The film, and what comes next

- **The film** (as part y: the good Warrior against him, 30 s his switch off and then on; `physician_switch_off.mp4`,
  `physician_switch_on.mp4`, `physician_off_beside_on.mp4`, `contact_off.png`, `contact_on.png`). Off: as before, move for move
  (his rap five times, his draw twice, his rounds; none lands; he falls at 30 s). On: ten moves (his draw four times, his rap
  three, his rounds, his look and his operation once); his rap's warning ring drawn 2.6 tiles round in pink, his draw's lane 1.2
  either side; **the Warrior is struck twice**: his rap at about 4.6 s (17% of him, his Barrier 166 to 48) and his draw at about
  29 s (13%), his life untouched, the Barrier refilling between.
- **His yes** to the film, and his switch goes on (`LIVE["physician"] = true`); his life (×1.35) into the floor 14 file then.
- Next by part h (item 7): the Censor.

## z. The Censor, tuned (his blows covering more ground)

**HIS WORDS.** None of his own on the Censor's fight but his ink: “I'd like the ink to fill the floor as you fight and you take
damage if you stand on the ink spots” (censor.gd, its head). Of every boss: “Then balance him.  Take damage speed and life into
account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”. And his standing pick
for a boss whose blows a good player simply walks out of, 5 Dec 2026, the Troll Chieftain: “Blows cover more ground
(Recommended)” (part t; done again for the Physician, part y2): today a good player is struck by the Censor half a time a minute.

Tuned by Build in the fight run (`--only=bossprofile --boss=censor`, `--fear=`; branch build/tune-bosses-10, from release/6-dec
de4d9b94) to his CASTER targets (part h, floor 15). His room, his ink (the cross of bars where the hero is heading every 1.8 s,
the line across the room every third time, the floor it fills from 8% to 32% of his room), his Hush and the page struck out are as
they are; his numbers move, and two of his areas. Today the fight run finds him slow to act: 11 moves begun a minute, 8.5 to dodge
(his 36); after every big move he walks off to clean floor (3 to 6.5 tiles at 1.2 tiles a second), and his ink crowding him
sends him off again; his slash, his basic, almost never comes (0.8 a minute: Strike-Through is readier); his Strike-Through warned
0.64 s and his Redaction's bars 0.60 s (the band 0.7-0.9); a good player struck half a time a minute. **His own switch,
`LIVE["censor"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the film and said yes
(PICTURES FIRST: Strike-Through's line and the Redaction's bars are drawn wider, his moves come quicker).

**New for him (Build, in the same branch):**

- **Wired:** he is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`, `near`, `far`, `chain`, `hit`;
  his walk's `pace`). His own (`censor.gd`): his walk off to clean floor at his walk's pace; `walkAfter` (0: he walks off only
  when his ink crowds him, not after every big move), `walkCrowd`, `walkAgain`; his Redaction's and his Hush's cooldowns his
  entry's as written (today each is scaled again as it ends, 10 to 9 s and 18 to 15 s); `inkHurt`, how hard his ink on the floor
  hurts whoever stands on it. Each mark's blow is his move's (`fear_move`): Strike-Through's line "strike", the page's lines
  "redact", his ink's bars and lines "ink".
- **Marks on his move's clock, behind his switch:** Strike-Through's aim lived 0.9 real seconds whatever his move's clock: a slower
  Strike-Through would have lost its aim before the thrust; it now lives till the thrust on his move's clock. The page's lines after
  its first slammed one after another on their own clock while its first kept his move's: they now keep his move's clock
  (`censor_marks.gd`, `r`). His Redaction's own bars keep his move's clock already. What his blows leave after they land (the
  slash's stroke, Strike-Through's racing line, the Hush's ring) is the art's own, as today. His ink is not a move: as today.
- **His blows cover more ground** (the standing pick): Strike-Through's brush and its line 1.3 tiles either side of its middle
  (0.4 today), `strike.half`; his Redaction's bars 1.5 tiles wide (1 today), `redact.wide`. **Each warning is drawn at its real
  size**: Strike-Through's aim marks its two edges as well as its middle; the bars' marks and slabs are drawn at their width (the
  page's lines and his ink's bars as today). Every mark in his pink and gold.
- **The fight run reads him** (`check_boss_profile.gd`; it read every move of his as a ring of its reach round him, 11 tiles for
  Strike-Through): his slash the arc before him from his start to its blow (no mark: his wind-up); Strike-Through the brush's lane
  and its line to the wall, from its aim to its thrust; his Redaction's bars and the page's lines from their marks to their slam;
  his Hush strikes nothing. **His ink is dodged but counted apart** ("his ink to dodge a minute"): it is his floor's, not a move
  of his, about 30 a minute; its blows that land are his and counted (a blow of a mark named for its move, hero.gd `fm`).
- **With his switch off** every number, every area and every mark is as today, line for line (each lever returns today's).

### His areas: today, tuned

| Move | Today | **Tuned** | |
|---|---|---|---|
| Strike-Through: the brush and its line of ink | 0.4 tiles either side (0.55 with the hero's body) | **1.3 either side** | its aim marked at its two edges and its middle |
| Redaction: each bar (five, or both ways) | 1 tile wide, a tile's gap between | **1.5 wide**: half a tile's gap | marked and slammed at that width |
| The slash, the page's lines, his ink | | **as today** | the slash has no mark on the ground; not made larger |

### The final numbers (`boss_fear.gd`, "censor")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | ×1 (11880) | **×0.9 (10692)** | a good fight 56 s |
| pace (his walk, and his walk off) | 0.8 tiles a second (his walk off 1.2) | **×1.5** | |
| walkAfter | he walks off after every big move | **0**: only when his ink crowds him | the gaps between his moves |
| slash: rate, after, hit | 1, 0.5 s, ×1 | **1.1, 0.05 s, ×1.2** | 0.73 s from his start to its blow (0.80); 10% of a hero |
| strike: rate, after, cooldown, first, hit, half | 1, 0.6 s, 7 s, 3 s, ×1, 0.4 | **0.9, 0.05 s, 3.5 s, 2 s, ×1.8, 1.3** | its aim 0.71 s before the thrust (0.64); 24%, his heaviest |
| redact: rate, after, cooldown, first, wide | 1, 0.6 s, 9 s (10 scaled), 5 s, 1 | **0.85, 0.05 s, 5 s, 3 s, 1.5** | its bars 0.72 s before they slam (0.60); 13% |
| hush: after, cooldown | 0.6 s, 15 s (18 scaled) | **0.05 s, 25 s** | fewer of the moves that strike nothing |
| ink: hit; inkHurt | ×1; ×1 | **×1.2; ×0.6** | his ink's bars and lines as hard as his slash; the floor's ink lighter, his blows carrying the fight |
| his ink's cadence, the floor it fills, his Hush's ring, the page | | **as today** | |

### The final table: today, tuned, target

The fight run (the six floor 15 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 6 Dec 2026; both sides one run, today first; all 24 fights won). The good player who never evades (`WS_PROFILE_EVADE=0`):
the same, his switch on, six fights.

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 11.4 (strike 4.8, redact 3.4, hush 2.8, slash 0.8) | **19.6** (strike 10.2, redact 5.7, hush 2.2, slash 1.8) | |
| moves to dodge a minute (good) | 8.5 | **17.6** | 36 |
| his ink to dodge a minute (good), apart | 33.5 (warned 0.65 s) | **23.6** (0.65 s) | |
| warnings, s | slash 0.80, strike 0.64, redact 0.60 (the page's later lines 1.90) | **slash 0.73, strike 0.71, redact 0.72** (the page's 2.16) | 0.7-0.9 |
| good: hits taken a minute | 0.5 | **4.7** | 5.2 |
| good, never evading: hits a minute | | **7.1** (Warrior 11.9, Brawler 8.4, Mage 6.9, Tinkerer 5.6, Ranger 4.9, Warlock 4.7) | 5.2 |
| good: flasks, falls | 2.0, 1.3 | **1.7, 0.8** | 1-2, 1 in 10 at most |
| good: fight, s | 80 | **56** (never evading: 60) | 60 |
| careless: falls, flasks, fight | 3.5, 3.0, 54 s | **2.5, 3.0, 44 s** | 3 falls |
| basic blow (his slash) | 11% | **10%** (never evading 13%) | 12% |
| heaviest blow (Strike-Through) | 15% | **24%** | 26% |
| worst move or chain, top of roll | 52% (Strike-Through, the Warlock; fell) | **74% (Strike-Through, the Ranger; fell)** | 80% at most |
| worst one harder blow | none harder | **46% (Strike-Through)** (never evading 56%) | 60% at most |
| his life | 11880 | **10692** | |

Met, or within a fifth: his warnings (all three in the band), the good player's hits (4.7 of 5.2; 7.1 when he does not evade),
his basic and his heaviest, the good player's flasks, the good player's fight, the careless player's falls (2.5 of 3), rule 3.
**Not met: his moves to dodge** (17.6 of 36), **the good player's falls** (0.8; today 1.3).

- **His moves to dodge.** His moves are long (his slash 1.6 s, Strike-Through 2.4 s and twice in a row, his Redaction 3.1 s, his
  Hush 2.6 s) and each now follows the one before at once (0.05 s); at most about 25 a minute fit, all of them warned. More would
  need his moves shorter than their pictures, or his warnings under the band. His ink, which he lays all the while, adds about 24
  a minute to dodge, counted apart.
- **The good player's falls.** They are not his blows: the run's good player dodges every bar and line, but stands on the ink
  laid on the floor (it hurts every half second, a quarter of his blow), as no move warns of it; with his poison and his burning
  words that is what fells him, today more than tuned (1.3 today, 0.8 tuned: the floor's ink ×0.6). A run's player who kept off
  his ink (tried: he stepped off it while out of his reach) met ink under his feet every 1.8 s, aimed where he heads, and could not
  close in: fights ran past 150 s. So his ink is weighed by his `inkHurt`, not by the player.
- **The careless player's falls** are mostly his ink (its bars and the floor's), as today: 2.5 of 3.

**A finding for him, from the numbers:** today the Censor spends much of his fight walking off to clean floor (after every big
move, and whenever his ink crowds him), and his slash all but never comes; his ink, not his moves, is what a player meets most
(about 30 times a minute). Tuned, he walks off only when his ink crowds him, so his moves come about twice as often, and
Strike-Through's line and his Redaction's bars are wide enough that a good player who reacts in a quarter of a second must evade
or be struck.

### What was favoured, and why

- **His walk off only when his ink crowds him** (`walkAfter` 0): the walks after every big move were most of his gaps (tries A
  and B: 13 moves begun a minute with them, 20 without).
- **Strike-Through's line 1.3 either side, his bars 1.5 wide** (Strike-Through 1.0 tried, C and D): a step aside no longer clears
  the line, and the bars' gaps are half a tile, so a good player must walk out of the whole set or evade.
- **Strike-Through ×1.8 on his blows** (×1.5 to ×2.0 tried): his heaviest 24%; at ×2.0 the worst one blow, at the top of its roll,
  on a player who does not evade passed three fifths (61%, try G).
- **His slash ×1.2**, his basic at 10-13%; **his ink ×1.2 on its bars and lines, the floor's ink ×0.6**: the good player was felled
  by the floor's ink at ×1 (1.5 falls, try D), the careless player still near 3 falls.
- **His Hush every 25 s**: it strikes nothing, and its time is given to the moves that do.
- **His life ×0.9**: a good fight 56 s (66 at ×0.95, try F).

### The tries (his switch on; one fight a hero a player; six heroes, B the Warrior, the Mage and the Ranger good)

| Try | What changed | Moves to dodge | Good: hits, falls, fight | Careless: falls | Basic, heaviest | Worst, one harder |
|---|---|---|---|---|---|---|
| A | walk ×1.5, every move at once again after, strike ×0.85 every 3.5 s, redact ×0.8 every 5 s | 9.7 | 0.3, 0.7, 76 s | 2.5 | 11%, 14% | 42%, none |
| B | no walk off after his big moves (`walkAfter` 0) | 16.2 | 0.3, -, 66 s | | | |
| C | slash ×1.1, strike ×0.9 every 2.5 s ×1.6, 1.0 either side; redact ×0.85 every 4 s, 1.5 wide; Hush every 25 s | 18.3 | 3.3, 1.5, 62 s | 3.2 | 7%, 22% | 71%, 56% |
| D | strike every 3.5 s ×1.5, redact every 5 s | 18.3 | 2.8, 1.5, 72 s | 2.0 | 8%, 18% | 53%, 43% |
| E | life 0.85, the floor's ink ×0.5, slash ×1.5, strike ×1.8 and 1.3 either side | 17.8 | 4.8, 0.5, 54 s | 2.2 | 15%, 24% | 74%, 45% |
| F | life 0.95, the floor's ink ×0.6, his ink ×1.2, slash ×1.2 | 17.9 | 3.6, 0.3, 66 s | 3.2 | 11%, 22% | 60%, 45% |
| G | life 0.9, strike ×2.0 | 17.8 | 4.2, 1.0, 65 s | 2.7 | 11%, 27% | 59%, 54% (never evading 61%) |
| **The table** | G, strike ×1.8 | **17.6** | **4.7, 0.8, 56 s** | **2.5** | **10%, 24%** | **74%, 46%** |

(The runs are noisy: one fight a hero, his words rolled each fight; a Ranger or a Warlock felled many times by poison and the
floor's ink moves a column by a fall.)

### The film, and what comes next

- **The film** (as part y2: the good Warrior against him, 30 s his switch off and then on; `censor_switch_off.mp4`,
  `censor_switch_on.mp4`, `censor_off_beside_on.mp4`, `contact_off.png`, `contact_on.png`). Off: five moves (his slash, his
  hush, his redaction, his strike twice); none lands. On: nine moves (his strike four times, his redaction three, his slash and
  his hush once); warnings slash 0.73 s, redaction 0.71 s, strike 0.71 s, the page's lines 1.76 and 2.12 s; his redaction's bars
  drawn 1.5 tiles wide in pink, his strike's aim with its edges drawn 1.3 either side; **the Warrior is struck twice**, both by
  the Redaction (17% and 20% of him), and drinks one flask.

- **His yes** to the film, and his switch goes on (`LIVE["censor"] = true`); his life (×0.9) into the floor 15 file then.
- Next by part h (item 8): the third act, the Princess first.

## aa. The Princess, tuned (her blows covering more ground)

**HIS WORDS.** Of her ultimate, the spectral steed (princess.gd, its head): “It’s her ultimate ability so it can slot into
whatever that might have been.  I want it to last a while and you have to really dodge around a bit to not get hit.” Of every
boss: “Then balance him.  Take damage speed and life into account and balance him.  It’s not a giant blanket “triple their
damage” “halve their life”.  Balance it”. And his standing pick for a boss whose blows a good player simply walks out of, 5 Dec
2026, the Troll Chieftain: “Blows cover more ground (Recommended)” (part t; done again for the Physician, part y2, and the
Censor, part z): today a good player walks out of the Eleven's lines and her steed's leaps all but every time.

Tuned by Build in the fight run (`--only=bossprofile --boss=princess`, `--fear=`; branch build/tune-bosses-11, from release/6-dec
924da69a) to her QUICK targets (part h, floor 16). Her arena, her gait (gliding and darting round the hero), her swans circling,
her phases and her steed (its fifteen leaps, eight round her arena and seven at the hero, and their pace) are as they are; her
numbers move, and two of her areas. Today the fight run finds her quick on her feet but slow to strike outside her steed: of 41
moves begun a minute, 28 are her steed's leaps (she rides twice in a fight of about 40 s: at two thirds of her life and at one
third, 18 s each), her lash 4.6 a minute (she waits 0.9 s after each), her snare, the Eleven and her Vow once a minute or less;
her blows 10% of a hero; her snare ringed only 0.21 s before it bursts, the Eleven and her Vow warned a whole second (the band
0.5-0.6); a good player struck 3 to 4 times a minute, by her lash and her snare, almost never by the Eleven or her leaps. **Her
own switch, `LIVE["princess"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the
film and said yes (PICTURES FIRST: the Eleven's lines are drawn wider, their edges dotted; her moves come quicker).

**New for her (Build, in the same branch):**

- **Wired:** she is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`, `near`, `far`, `hit`). Her own
  (`princess.gd`): her own readiness and her first waits read her entry too (they read her moves' own numbers today); her glide's
  `pace` and her `hover` between darts (times today's).
- **Marks on her move's clock, behind her switch:** her snare's burst came a tenth of a second after her hands come down on its
  own clock, and the Eleven's second flight (her third phase) ran wholly on its own: both now keep her move's clock
  (`pr_marks.gd`, `r`). Her lash's wedge and her steed's rings are read from her move each frame already. What her blows do after
  they land (the swans' dive along their lines, the cage holding, her ring of silence) is the art's own, as today.
- **Her warnings into the band:** her snare ringed at 0.42 of her move's clock, as her hands are first held up (`snare.mark`;
  0.72 today, as her hands' warning ends); the Eleven's swans x1.5 as fast (`eleven.speed`).
- **Her blows cover more ground** (the standing pick): the Eleven's lines 0.55 tiles either side of their middle (0.45 today),
  `eleven.half`; her steed's forehooves 1.7 tiles round (1.6), `leap.r`. **Each warning is drawn at its real size**: each line
  of the Eleven has its two edges dotted in her pink and gold beside its feathers; her steed's ring is drawn at its width. Her
  lash (`lash.reach`, `lash.wide`) can be made larger the same way; it was not needed. Every mark in her pink and gold.
- **The fight run reads her** (`check_boss_profile.gd`; it read every move of hers as a ring of its reach round her, 12 tiles
  for her snare, 14 for the Eleven): her lash the wedge before her, from its wedge on the floor to its blow; her snare the ring
  where it bursts, from its ring; the Eleven's lines from their feathers to the swan through him passing; her Vow the ring round
  her, from her start (no mark: her wind-up); her steed's leaps the ring where its forehooves come down. A new line: which of her
  moves land on the good player, a minute.
- **With her switch off** every number, every area and every mark is as today, line for line (each lever returns today's).

### Her areas: today, tuned

| Move | Today | **Tuned** | |
|---|---|---|---|
| The Eleven: each of its eleven lines (1.5 tiles apart) | 0.45 tiles either side | **0.55 either side**: gaps of 0.4 between | its edges dotted in pink and gold |
| Her steed's leap: where its forehooves come down | 1.6 tiles round | **1.7 round** | its ring drawn at that width |
| Her lash, her snare, her Vow | | **as today** | her snare's cage and her Vow's ring are the art's pictures, at their size |

### The final numbers (`boss_fear.gd`, "princess")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | x1 (6720) | **x1.3 (8736)** | a good fight 44 s |
| hit (her blows) | x1 | **x2.5** | |
| pace (her glide), hover | 4 tiles a second, 0.08-0.3 s | **x1.3, x0.5** | the gaps between her moves |
| lash: after, hit | 0.9 s, x1 | **0.05 s, x0.92** | its wedge 0.55 s before it strikes (as today); 19% of a hero, her basic |
| snare: after, cooldown, first, mark, hit | 0.6 s, 10 s, 5 s, 0.72, x1 | **0.05 s, 5 s, 3 s, 0.42, x2.0** | its ring 0.51 s before it bursts (0.21); 12% (it holds you in) |
| eleven: rate, after, cooldown, first, hit, speed, half | 1, 0.6 s, 13 s, 8 s, x1, 24 tiles a second, 0.45 | **2.0, 0.05 s, 6 s, 4 s, x1.4, x1.5, 0.55** | its feathers 0.59 s before the swan through him (1.00); 17% |
| vow: rate, after, cooldown, first, hit | 1, 0.6 s, 17 s, 11 s, x1 | **1.7, 0.05 s, 8 s, 6 s, x1.6** | 0.59 s from her start to its burst (1.00); 19%, her heaviest |
| leap: hit, r | x1, 1.6 | **x0.9, 1.7** | 17%; its ring 0.60 s (as today) |
| her steed (its laps, its leaps' pace, when it comes), her swans, her phases, the cage's hold | | **as today** | |

### The final table: today, tuned, target

The fight run (the six floor 16 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 6 Dec 2026; both sides one run, today first; all 24 fights won). The good player who never evades (`WS_PROFILE_EVADE=0`):
the same, her switch on, six fights.

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 41.3 (leap 28.7, lash 4.7, snare 1.5, eleven 0.9, vow 0.7) | **45.8** (leap 29.0, lash 6.0, eleven 2.4, snare 2.3, vow 1.6) | |
| moves to dodge a minute (good) | 19.6 | **23.8** | 44 |
| warnings, s | lash 0.55, snare 0.21, leap 0.60, eleven 0.95, vow 1.00 | **lash 0.55, snare 0.51, leap 0.60, eleven 0.59, vow 0.59** | 0.5-0.6 |
| good: hits taken a minute | 3.9 (lash 1.6, leap 1.3, snare 1.1) | **5.6** (lash 2.1, snare 1.4, leap 1.4, vow 0.5, eleven 0.5) | 5.5 |
| good, never evading: hits a minute | | **8.8** (Tinkerer 12.8, Ranger 12.2, Warlock 8.3, Brawler 8.0, Warrior 7.2, Mage 4.1) | 5.5 |
| good: flasks, falls | 0, 0 | **0, 0** (never evading: 1.5, 0.2) | 2, 1 in 10 at most |
| good: fight, s | 38 | **44** (never evading: 48) | 50 |
| careless: falls, flasks, fight | 0, 0.3, 37 s | **0.7, 2.0, 44 s** | 3-4 falls |
| basic blow (her lash) | 10% | **19%** (never evading 21%) | 22% |
| heaviest blow | 10% (her lash) | **19% (her Vow; 27% in a run before, the breath taking the rest)** | 38% |
| worst move or chain, top of roll | 17% (her lash) | **56% (her Vow, the Warrior)** | 80% at most |
| worst one harder blow | none harder | **56% (her Vow)** (never evading 58%, her lash) | 60% at most |
| her life | 6720 | **8736** | |

Met, or within a fifth: her warnings (all five in the band), the good player's hits (5.6 of 5.5; 8.8 when he does not evade),
her basic, the good player's fight, the good player's falls, rule 3. **Not met: her moves to dodge** (23.8 of 44), **her
heaviest blow** (19% of 38%), **the good player's flasks** (none of 2), **the careless player's falls** (0.7 of 3-4).

- **Her moves to dodge.** Her steed is most of her fight (two rides of 18 s in a fight of 44): its eight leaps round her arena
  come nowhere near a player, and its seven at him are one a second. Outside her steed she now strikes all the time (each move
  0.05 s after the one before). More would need her steed shorter or quicker (his words for it: “I want it to last a while”), or
  her moves shorter than their pictures.
- **Her heaviest blow and the careless player's falls.** Her Vow is x4 of today (about three tenths of a hero at the middle of its roll), but at the
  top of its roll it reaches 56%, near the cap of three fifths (rule 3a): no harder. And the breath (2.5 s after a harder blow,
  her blows as today) takes most of her blows that follow one another, as her lash's rows and her steed's leaps do: the mean of
  her Vow as it lands is a fifth of a hero. A careless player drinks two flasks and is struck 16 to 26 times a minute, but the
  breath and his Barrier filling again between keep him up: 0.7 falls. More would need her blows past rule 3.
- **The good player's flasks.** Struck 5.6 times a minute, by blows of a fifth, his Barrier filling between: he drinks none (when
  he does not evade, 1.5).

**A finding for him, from the numbers:** today the Princess's fight is mostly her steed (28 of her 41 moves a minute are its
leaps), and outside it she waits almost a second after every lash; the Eleven and her Vow come once a minute and warn a whole
second. Tuned, she lashes again at once, her snare, the Eleven and her Vow come two to three times as often and each is warned
about half a second; the Eleven's lines are a little wider, so a good player who steps aside is not always clear; her steed is
as he asked for it.

### What was favoured, and why

- **Her snare ringed at 0.42 of her move**, as her hands are first held up: today it is ringed where the hero stands only 0.21 s
  before it bursts, a warning no one can walk out of; now 0.51 s.
- **The Eleven twice as quick and its swans x1.5 as fast**: its feathers lie 0.47 s of her move and its swans take half a second
  to reach him; together 0.59 s.
- **The Eleven's lines 0.55 either side** (0.6 and 0.65 tried, B and C: 3.7 of the good player's hits a minute at 0.65, the gaps
  0.2 wide); **her steed's ring 1.7** (2.4, 2.0, 1.9, 1.8 tried: at 2.4 her leaps struck a good player 5.7 times a minute, at 1.8
  2.1).
- **Her blows x2.5, her lash x0.92 on them**: her lash at the top of its roll on a Warrior who does not evade (shocked by her
  Lightning) reached 62% at x1; her Vow x1.6 (x2.2 tried, A: 67% at the top of its roll); her steed x0.9 (64% at x2.6, C); the
  Eleven x1.4 (59% at x1.5 and her blows x2.6, G); her snare x2.0, for it holds you in.
- **Her life x1.3** (x1.2 to x1.4 tried): a good fight 44 to 57 s by the run; 44 in the table's.

### The tries (her switch on; one fight a hero a player; six heroes)

| Try | What changed | Good: hits a minute | Careless: falls | Basic, heaviest | Worst, one harder |
|---|---|---|---|---|---|
| A | life 1.2, blows x2.2; lash at once again; snare every 5 s, ringed at 0.42; the Eleven x2, swans x1.5, every 6 s, x1.5; Vow x1.7, every 8 s, x2.2; glide x1.3, hover x0.5 | 4.5 | 0.8 | 20%, 25% | 67%, 67% |
| B | blows x2.4, Vow x1.7, the Eleven 0.6 either side, leap 2.4 round | 9.2 | 0.2 | 21%, 22% | 57%, 57% |
| C | blows x2.6, Vow x1.55, the Eleven 0.65, leap 2.0 | 12.7 | 1.2 | 20%, 24% | 64%, 64% |
| D | blows x2.5, leap x0.9, the Eleven 0.55, leap 1.9 | 8.2 | 0.7 | 24%, 24% | 51%, 51% |
| E | life 1.35, blows x2.4, Vow x1.65, leap 1.8 | 5.5 | 0.8 | 20%, 23% | 55%, 55% |
| F | life 1.4, blows x2.5, Vow x1.6, snare x2.0 | 7.3 | 0.7 | 21%, 23% | 56%, 56% |
| G | blows x2.6, Vow x1.55, leap x0.85 | 6.4 | 0.7 | 24%, 24% | 59%, 59% |
| H | F, the Eleven x1.4, lash x0.92 | 7.9 (never evading 10.9) | 0.3 | 19%, 19% | 46%, 46% (58%) |
| **The table** | H, life 1.3, leap 1.7 | **5.6 (8.8)** | **0.7** | **19%, 19%** | **56%, 56% (58%)** |

(The runs are noisy: one fight a hero, her words rolled each fight; a hero rolled her Power, her life a third higher, moves a
column.)

### The film, and what comes next

- **The film** (as part z: the good Warrior against her, 30 s her switch off and then on; `princess_switch_off.mp4`,
  `princess_switch_on.mp4`, `princess_off_beside_on.mp4`, `contact_off.png`, `contact_on.png`). Off: she falls at 22 s; her
  lash three times, then her steed (nine leaps); one lash lands (10% of him). On: 23 moves in 31 s (her lash four times, the
  Eleven twice, her snare twice, her Vow, then her steed); warnings lash 0.55 s, the Eleven 0.56 and 0.59 s, her snare 0.51 s,
  her Vow 0.59 s, her leaps 0.60 s; the Eleven's lines with their edges dotted in pink and gold; **the Warrior is struck five
  times**: her lash twice (26% and 12% of him), her snare (24%), her steed's leaps twice (20% and 9%), his life down to about
  half (319 of 585) at the lowest, his Barrier broken and filling again between.
- **His yes** to the film, and her switch goes on (`LIVE["princess"] = true`); her life (x1.3) into the floor 16 file then.
- Next by part h (item 8): the Prince.

## ab. The Prince, tuned (his blows covering more ground)

**HIS WORDS.** Of the Prince (prince.gd, its head): his picks “Yes, this brief (Recommended)”, “Yes, that's the Prince
(Recommended)”, and of his step and darts “Keep it as it is”. Of every boss: “Then balance him.  Take damage speed and life into
account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”. And his standing pick
for a boss whose blows a good player simply walks out of, 5 Dec 2026, the Troll Chieftain: “Blows cover more ground
(Recommended)” (part t; done again for the Physician, part y2, the Censor, part z, and the Princess, part aa): today a good
player steps out of his thrust and his masks' ways all but every time.

Tuned by Build in the fight run (`--only=bossprofile --boss=prince`, `--fear=`; branch build/tune-bosses-12, from
build/tune-bosses-11 ef58b5eb) to his QUICK targets (part h, floor 17). His room, his step and his darts (how he darts, how far,
how fast: as he picked, “Keep it as it is”; only how often between his blows, part h's own lever for him), his phases, the
dance's eight partners and their waltz, and Midnight (the great clock's twelve rings, their pace and their gaps) are as they are;
his numbers move, and two of his areas. Today the fight run finds him all darts: of 39 moves begun a minute, 21.5 are darts
between his blows; his thrust 2.4 a minute (he waits 0.3 s after each), his masks 3.8, his dance 4.5, Midnight 2.8; his blows 7
to 13% of a hero; his masks warned 1.09 s, the dance's partners snapping 1.73 s after they rise (the band 0.5-0.6). **And a
finding: Midnight's rings strike on for about a fifth of a second past where they are drawn** (each ring is drawn out to 20
tiles and fades, but the run's traces find it striking at 20.5 to 21.6), unseen: a good player who has stepped clear of a
ring's end is struck by it. Midnight is most of the good player's hits today: 12.4 to 16.5 a minute in three runs, 13.6 to
14.0 of them its rings.
**His own switch, `LIVE["prince"]` in `godot/scripts/boss_fear.gd`, is OFF**: nothing here is in the game until he has seen the
film and said yes (PICTURES FIRST: his thrust's line and his masks' ways are drawn wider and at their whole length; his moves
come quicker).

**New for him (Build, in the same branch):**

- **Wired:** he is of the act1 kind (`act1.gd`: each move's `rate`, `after`, `cooldown`, `first`, `near`, `far`, `hit`). His own
  (`prince.gd`): `dartEvery` (times today's time between darts); `size_of`, what his moves cover (below); `midnight.wander`
  (how far each ring's gap wanders from the last; times today's: tried, no difference found, so left as today).
- **Marks on his move's clock, behind his switch:** his masks' flight, the dance's partners (their rise, their waltz in, their
  snap) and Midnight's rings ran on their own clocks once flung (`marks17.gd`): now each keeps his move's (`r`), so a quicker
  dance snaps quicker, as drawn. With his switch off they run as today.
- **Midnight's rings strike no further than they are drawn** (behind his switch, `rc`): a ring past its drawn reach of 20 tiles
  strikes no one. Today's game is as it is with his switch off (and strikes on past it).
- **His warnings into the band:** his masks x1.9 (0.57 s), the dance x2.9 (its partners snap 0.60 s after they rise), his
  thrust x1.15 (0.54 s). Midnight's warning is a ring seen rolling at him from the clock (about 2 s): it is not a mark before
  a blow but the blow itself coming, so it stands outside the band, as the Censor's page lines did (part z).
- **His blows cover more ground** (the standing pick): his thrust's line 5.4 tiles long (4.6 today) and 1.4 either side (0.75),
  `thrust.reach`, `thrust.half`, from 5.2 tiles off (4.3) so that it reaches; each mask 0.7 tiles either side of its way (0.6),
  `masks.r`. **Each warning is drawn at its real size**: his thrust's line at its length and width; his masks' five ways each
  drawn their whole flight, 12 tiles, at their real width (today a short thin line, 0.5 to 7.2 tiles, 0.3 either side). The
  dance's ring (`dance.caught`) and Midnight's gap (`midnight.gap`) can be made larger the same way; it was not needed. Every
  mark in his pink and gold.
- **The fight run reads him** (`check_boss_profile.gd`; it read his moves as rings of full reach round him): his thrust the
  line before him, from its mark to the lunge; his masks their five ways, from their marks to each mask passing; the dance the
  ring round where the hero stood, from its partners rising to their snap; Midnight each ring as it rolls (a ring is crossed
  only through its gap; the rings still to come seen as they roll, each the time it truly has left to reach him). What his
  marks strike is told as his move's blow (`fear_move`), and each mark's roll as it was rolled (rule 3c, for the checks only).
- **His songbird key** (floor 17's quest, `quest1620.gd`) drops as today, on his fall (`--only=quests1620`: 22 of 22).
- **With his switch off** every number, every area, every mark and every clock is as today, line for line (each lever returns
  today's).

### His areas: today, tuned

| Move | Today | **Tuned** | |
|---|---|---|---|
| His thrust: the line before him | 4.6 tiles long, 0.75 either side; from 4.3 tiles off | **5.4 long, 1.4 either side; from 5.2 off** | drawn at that length and width |
| His masks: each of five, along its way | 0.6 tiles either side | **0.7 either side** | each way drawn its whole flight (12 tiles) at that width |
| The dance (2.5 tiles round), Midnight (rings with a gap of 2.4) | | **as today** | Midnight's rings striking only as far as they are drawn |

### The final numbers (`boss_fear.gd`, "prince")

| Lever | Today | **Tuned** | What it does |
|---|---|---|---|
| life | x1 (7326) | **x0.7 (5128)** | a good fight 63 s in the table's run (25 to 116 by hero) |
| hit (his blows) | x1 | **x2.0** | |
| dartEvery | every 1.3, 1.0, 0.75 s by his phase | **x2 apart** | 16 darts a minute (21.5): more time for his blows |
| thrust: rate, after, far, reach, half, hit | 1, 0.3 s, 4.3, 4.6, 0.75, x1 | **1.15, 0.05 s, 5.2, 5.4, 1.4, x1.2** | its line 0.54 s before the lunge (0.62); 20% of a hero, his basic |
| masks: rate, after, cooldown, first, r, hit | 1, 0.3 s, 6 s, 2 s, 0.6, x1 | **1.9, 0.05 s, 4 s, 2 s, 0.7, x0.8** | their ways 0.57 s before they fly (1.09); 14% a mask |
| dance: rate, after, cooldown, hit | 1, 0.3 s, 10 s, x1 | **2.9, 0.05 s, 6 s, x0.85** | its partners snap 0.60 s after they rise (1.73); 24%, his heaviest |
| waltz (away, after the dance): rate | 1 | **1.5** | |
| midnight: after, hit | 0.3 s, x1 | **0.05 s, x1.0** | its rings, their pace and gaps as today; striking only as far as drawn; 10% a ring |
| his step, his darts' flight, his phases, the dance's partners, Midnight's clock | | **as today** | |

### The final table: today, tuned, target

The fight run (the six floor 17 test heroes, the careless player and the good one; `--fixed-fps 30 --phone=1266x585 --touch=1`,
headless; 7 Dec 2026; both sides one run, today first; all fights won but one: today, the good Tinkerer, 150 s). The good
player who never evades (`WS_PROFILE_EVADE=0`): the same, his switch on, six fights.

| | Today (switch off) | **Tuned** | Target (part h) |
|---|---|---|---|
| moves begun a minute | 39.4 (dart 21.5, dance 4.5, waltz 4.2, masks 3.8, midnight 2.8, thrust 2.4) | **45.8** (dart 15.9, dance 8.4, waltz 8.2, masks 6.6, thrust 4.8, midnight 3.1) | |
| moves to dodge a minute (good) | 38.3 | **51.7** | 44 |
| warnings, s | thrust 0.62, masks 1.09, dance 1.73, midnight 1.96 | **thrust 0.54, masks 0.57, dance 0.60**, midnight 2.36 | 0.5-0.6 |
| good: hits taken a minute | 15.5 (midnight 14.0, masks 0.9, dance 0.6) | **6.6** (dance 2.9, masks 2.1, midnight 1.3, thrust 0.5) | 5.5 |
| good, never evading: hits a minute | | **13.3** (Brawler 28.8, Mage 14.8, Ranger 9.9, Warrior 9.7, Warlock 8.8, Tinkerer 8.1) | 5.5 |
| good: flasks, falls | 1.2, 0.8 | **1.0, 0** (never evading: 1.0, 0.2) | 2, 1 in 10 at most |
| good: fight, s | 71 | **63** (never evading: 54) | 50 |
| careless: falls, flasks, fight | 0, 1.8, 47 s | **1.5, 2.0, 37 s** | 3-4 falls |
| basic blow (his thrust) | 10% | **20%** (never evading 25%) | 22% |
| heaviest blow | 13% (the dance) | **24% (the dance)** | 38% |
| worst move or chain, top of roll | 50% (his masks, the Brawler) | **51% (his thrust, the Ranger)** | 80% at most |
| worst one harder blow | none harder | **51% (his thrust)** (never evading 45%) | 60% at most |
| his life | 7326 | **5128** | |

Met, or within a fifth: his warnings (his three marks in the band; Midnight's apart, above), the good player's hits (6.6 of
5.5), his basic, rule 3, the good player's falls, his moves to dodge (51.7 of 44: more, his blows now coming one on another).
**Not met: the good player's fight** (63 s of 50), **his heaviest blow** (24% of 38%), **the good player's flasks** (1.0 of 2),
**the careless player's falls** (1.5 of 3-4).

- **The good player's hits are the noisiest number.** The same entry, run three times (the table runs: the dance x0.95, x0.9,
  x0.85 on his blows, which moves no hit), gave 12.4, 11.4 and 6.6 a minute; a hero whose words still or freeze him (Frost,
  Stilling) stands beside him and is struck more (the Warrior with Frost 22.6, the Brawler with Stilling 26.5 in one run; the
  others 3.6 to 7.4). Today is as noisy (16.5, 12.4, 15.5) and is almost all Midnight's rings past their reach.
- **The good player's fight.** His life is x0.7 (5128) and the table's run still finds 63 s: the good Ranger and Tinkerer took
  116 and 83 s (the others 25 to 68). x0.7 was kept: the careless player's fights are already 13 to 29 s for five heroes of six.
- **His heaviest blow and the careless player's falls.** The dance is x1.7 of today (a quarter of a hero as it lands), but at
  the top of its roll it reached 61 to 62% in two runs at x0.9 and x0.95, past the cap of three fifths (rule 3a): no harder.
  And the breath (2.5 s after a harder blow, his blows as today) takes most of his blows that follow one another. A careless
  player drinks two flasks and is struck often, but the breath and his Barrier filling between keep him up: 1.5 falls (the
  careless Tinkerer, 118 s, fell 8 times; the others once or not at all). More would need his blows past rule 3.
- **The good player's flasks.** Struck 6.6 times a minute, by blows of a fifth, his Barrier filling between: he drinks one.

**A finding for him, from the numbers:** today the Prince's fight is mostly his darts (21.5 of his 39 moves a minute), and what
strikes a good player is Midnight's rings striking on past where they are drawn, unseen. Tuned, his rings strike only as far as
they are drawn; he darts half as often and strikes at once after each blow; his thrust reaches further and wider, his masks fly
on ways drawn their whole length, the dance's partners snap in 0.6 s; a good player is struck by the dance, his masks, his
thrust and Midnight's rings each, not by one alone.

### What was favoured, and why

- **Midnight's rings striking only as far as they are drawn**: today most of the good player's hits are Midnight's rings,
  struck past where they are drawn. Tried with its gap wandering less (`wander` 0.3, 0.1, 0.03, 0.5): no difference in the run; left as today.
- **His darts x2 apart**: part h's own lever for him (“his darts between blows fewer”); how he darts is as he picked it.
- **His thrust 5.4 long and 1.4 either side** (1.1 tried, A): today a good player steps out of a line 0.75 wide at once; at
  1.4 he must step a little further; from 5.2 off, so that a thrust begun at the far end reaches him.
- **His masks 0.7 either side** (0.9 and 0.8 tried, A to E: at 0.9, within about 6 tiles of him, their five ways, a fan 72
  degrees wide, overlap); x1.9, their ways 0.57 s.
- **The dance x2.9, its ring as today** (3.2, 3.0 and 2.8 round tried, A to G; back to today's 2.5 from H, its partners now
  snapping in 0.6 s); **x0.85 on his blows** (x1.2 to x0.9 tried: at x0.9 and x0.95 its top of roll reached 61 to 62%, over three
  fifths).
- **His blows x2.0** (x2.2 tried, G: his waltz chain at the top of its roll on the Warlock 97%, the dance 78%: rule 3 broken).
- **His life x0.7** (x1.3, x1.0, x0.8 tried, A to D: at x1.0 a good fight 42 to 83 s, at x0.8 66 s).

### The tries (his switch on; one fight a hero a player; six heroes)

| Try | What changed | Good: hits a minute | Careless: falls | Basic, heaviest | Worst, one harder |
|---|---|---|---|---|---|
| A | life 1.3, blows x2.0, darts x2 apart; thrust x1.15, at once again, 5.4 x 1.1; masks x1.6, every 4 s, 0.9; dance x2.9, every 6 s, 3.2 round, x1.2; Midnight x2.0, wander 0.3, x0.8 | 27 | | | |
| B | life 1.0, thrust 1.4 either side, x1.2, from 5.2; Midnight's pace as today, wander 0.1; waltz x1.5 | 27.7 | 2.5 | 23%, 27% | 77%, 77% |
| C, C2 | B, wander 0.03 (the same entry twice) | 16.3, 24.1 | 0, 0 | 25%, 52%; 13%, 36% | 64%, 64%; 87%, 63% |
| D | **Midnight's rings striking only as far as drawn**; life 0.8, masks x1.9 x0.8, dance x0.9, Midnight x0.8, wander as today | 11.2 | 1.3 | 21%, 23% | 59%, 46% |
| E | life 0.7, masks 0.8, dance 3.0 round x1.05, Midnight x1.0, wander 0.5 | 12.5 | 1.8 | 23%, 27% | 71%, 64% |
| F | masks 0.7, dance 2.8 round x0.95, wander as today | 10.2 | 1.7 | 18%, 25% | 60%, 44% |
| G | blows x2.2, dance x1.0 | 8.7 | 2.0 | 25%, 29% | 97%, 78% |
| H | blows x2.0, dance as today round, x0.95 | 7.0 | 0.8 | 21%, 25% | 57%, 57% |
| table, table2 | H; then the dance x0.9 | 12.4, 11.4 | 1.2, 1.3 | 24%, 27%; 24%, 25% | 61%, 61%; 62%, 62% |
| **The table** | the dance x0.85 | **6.6 (13.3)** | **1.5** | **20%, 24%** | **51%, 51% (45%)** |

(The runs are noisy: one fight a hero, his words rolled each fight; C and C2 the same entry.)

### The film, and what comes next

- **The film** (as part aa: the good Warrior against him, 30 s his switch off and then on; `prince_switch_off.mp4`,
  `prince_switch_on.mp4`, `prince_off_beside_on.mp4`, `contact_off.png`, `contact_on.png`). Off: 17 moves in 31 s (his thrust
  four times, the dance twice, his masks, Midnight, and darts between); his warnings thrust 0.62 s, masks 1.26 s, the dance
  1.73 s; **the Warrior is struck five times, each by a Midnight ring** (9% of him each), his life down to 249 of 585 at the lowest seen. On: 22
  moves in 31 s (his thrust three times, his masks three times, the dance four times, Midnight, darts between); warnings thrust
  0.54 s, masks 0.45 to 0.69 s, the dance 0.60 s; his thrust's line and his masks' ways drawn at their size in pink and gold;
  **the Warrior is struck four times**: his thrust twice (23% and 12% of him) and two Midnight rings (15% each), his life down
  to about three quarters (417 of 585) at the lowest seen, his Barrier broken and filling again between.
- **His yes** to the film, and his switch goes on (`LIVE["prince"] = true`); his life (x0.7) into the floor 17 file then.
- Next by part h (item 8): the Queen.

## The choice for him

**Part h's (1 Dec 2026, latest).** Two, as pop-ups, our pick first:

> **Every boss balanced by his own profile?** “Yes, tune each to his profile (Recommended)”: each boss set on speed, damage and
> life by what he is (the Headsman quick: faster, harder, less life; the giants slow, crushing, long), tuned in real fights, the
> Chained One first, then the Headsman / “Only the Chained One and the Headsman for now” / his own words.

> **May a boss's life go up?** His rulebook says a boss's life is not raised to make a fight last; he asked the quarry boss for
> “a large health pool”. “Yes: life by what he is, never by life alone (Recommended)”: the quick ones less, the huge ones more,
> each fight still made long first by what you dodge / “No, never more life” (the giants' fights then grow from what they throw
> alone) / his own words. Recommended, his rulebook's line to read, after “its life is not raised to make a fight last”: “; but a
> boss's life is set by what he is: a quick one has less, a huge one more.”

Then, as news, a film of each kind's first (the Chained One, the Headsman, the Amalgamation, the Fleshmancer, the Crier), the
switch off and then on, for his yes before the rest of that kind.

ANSWERED at his word (“Then balance him.  Take damage speed and life into account and balance him.  It’s not a giant blanket
“triple their damage” “halve their life”.  Balance it”): the Chained One's life is tuned, not chosen. As it was asked:

> **The Chained One: less life too?** “Yes, about half: 2025 to 1013 (Recommended)”, his fight about 25 to 30 s for a floor 3
> hero / “Keep his life” / his own words.

DROPPED at his word (“And the headsman is fine, he just has too much health”): the Headsman's choice of rule 4 (×1.25, or
×2.5 with his flurry lighter). He is ×1, as today.

WITHDRAWN as a whole by part h (his “Balance it”); kept as it was written: The rest is his own answer (“They need to hit harder”), set to his words (“substantial”; “It doesn't need to be nothing
but one-shots”); after his “fear problem” it waits for his yes to the film. He is asked his yes to it, and told as news:
- the numbers, boss by boss (×1.25 to ×7; the Headsman and the Unfinished ×1, at his word);
- no harder blow takes more than three fifths of a whole hero, any hero; after one, the boss's blows for 2.5 s are as
  today; so one move never fells a whole hero, but two harder blows a few seconds apart can;
- seven bosses' ordinary blows take most of a usual Barrier, not all of it: a move of several blows holds their number (the
  Drowned Eye and the Cantor much less);
- his adds, the ground that keeps hurting, what the bosses' words add and the Cantor's copies stay as today;
- the Headsman's life, 2002, falls to 561 (his pick, “Yes, less life (Recommended)”; part f): his fight about 16 s for a
  floor 2 test hero, not 55 s. (WITHDRAWN: part f.)

## The line proposed for his rulebook

Not written into `docs/gameplay/RULEBOOK.md`: it is his. **Part h (latest)**: proposed, for his yes, once the bosses are tuned,
after “Bosses: long fights from what you dodge”:

> **Every boss is feared in his own way.** Each boss is set by what he is: a quick one makes you dodge all the time and has
> the least life; a huge one is slow, with long warnings, but one blow crushes and his fight is long; between them the bruisers,
> the casters and the swarm-callers. Each floor's boss is a little harder than the last. No single move or chain takes more than
> four fifths of a hero who was whole.

And the question on life (The choice for him): with his yes, after “its life is not raised to make a fight last”: “; but a
boss's life is set by what he is: a quick one has less, a huge one more.”

As written before part h (WITHDRAWN with rule 2; kept for the record):

> **A boss's blow is felt.** A boss's own blow that lands takes all or most of a usual Barrier and reaches your life; its biggest
> moves take more. No single blow takes more than three fifths of a hero who was whole, and a boss lands a hard blow at most
> once in two and a half seconds; but two in a row can fell you: dodge them. Its adds, the ground it leaves burning and what
> its words add hit as hard as before. Your Barrier refills as it always has.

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
- THE SUMS of the second pass, by a short script of the formulas: every blow taken as plain, cut by armour, and each boss
  by its biggest move. Build's run showed both wrong for the bosses of an element and for moves of several blows.
- THE THIRD PASS (1 Dec 2026, after Build's run, a76df2b6, its `bosshit_fight.txt` and `bosshit_moves.txt`; nothing run
  in Godot: an Art agent had the machine). Read again: `hero.gd hurt_by` (the element's parts, `resist`, `armour_cut` and the
  floor's depth, `shocked`), `monster.gd element`, `harm_hero`, `twin`, `twice_act`; `perils.gd _hurt` (a mark's element is
  its boss's); `loot.gd derive`, `mods_of`, `implicit_of` (cloth's Barrier, leather's dodge, resistances capped at 75%); every
  floor's `monsters.json`, its boss's words and its kind's element (the variants: floors 7, 8, 10 and 19's second files);
  and every boss's moves, blow by blow: `headsman.gd` (`ACTS`, `FLURRY` and where its cuts fall, `WHEEL`, `VAULT`),
  `chained.gd` (the lash's two lashes and crack, the whirl's chains each 0.3 s and its ring, the hook and the blow waiting),
  `amalgam.gd` (the fan, the skulls, the arms, devour), `fleshmancer.gd` and `perils.gd`'s steps of its shards (two fans),
  rings, fire and rising, `act1/unfinished.gd`, `act1/queen.gd`, `act1/cantor.gd` and `cantor_marks.gd` (the strike and its
  echo, the shout out and back, the rocks round him and over the hero, the copies), `act1/stag.gd`, `act1/f9_boss.gd`,
  `warchief.gd`, `mistwolf.gd` (one roll a blow; the claw's three rakes; the cloud's four bites), `act1/colossus_fight.gd`
  (`HURTS`; the arms' slams, the waves and the crash, the shovel's hooks and the snap, the gaze, the eye's slam),
  `act2/crier.gd` and `crier_marks.gd` (the five tolls, the shout's echoes, the decree), `act2/ratking.gd` and `rk_marks.gd`,
  `act2/scraper.gd`, `quill.gd` and `pair_marks.gd`, `act2/physician.gd` and `ph_marks.gd`, `act2/censor.gd` and
  `censor_marks.gd`, `act3/princess.gd` and `marks16.gd`, `prince.gd` and `marks17.gd` (the masks, the dance, the twelve
  chimes), `gqueen.gd` and `marks18.gd` (the ring's glass hurled at once), `gking.gd` and `gk_marks.gd`, `moth.gd`,
  `moth_marks.gd` and `assets/act3/moth.json` (the phantoms), `wsboss.gd`, `ws_marks.gd` and `assets/act3/wsboss.json`;
  Build's `check_boss_hit.gd` and its `hero.gd` (`_boss_own`, `_hurt_by`, the blow multiplied, what it leaves divided back).
  THE SUMS: the six test heroes of each floor worked by `loot.gd derive` in a short script (the floor 2 and 6 Mage and
  Warrior agree with Build's run: life 90, 129, 231, 315; Barrier 92, 58, 171, 85; armour 31 and 60); each move as listed
  in part d, at the top of its roll for rule 3c and the middle for rule 2; dodge and block left out. The scripts:
  `bh3/heroes.py`, `bh3/hard3.py`, `bh3/more.py`, `bh3/partc.py` in the Design lane's scratchpad (not in the game).
- Wanted before a yes on balance, once built: the check above, and the test run for him (part d) with the switch on.
- PART F, THE HEADSMAN'S LIFE (1 Dec 2026; nothing run in Godot: a Build agent had the machine). Read: `game.ts spawn` (his
  life: kind × power × `BOSS_LIFE` × Power), `defs.ts BOSS_LIFE`, `MONSTERS.headsman`; every floor's `monsters.json` (his one
  file, his words; the other bosses' lives); `headsman.gd` whole (no phase by his life); `monster.gd setup` (the endless
  strength), `_hurt`'s shares of a boss's life; `main.gd endless_strength`; `game/modes.ts` (Hardcore: nothing on monsters);
  `loot.gd` (`POTIONS`, `POTION_HEAL`, `drink`, the flasks filled), `hero.gd heal`; Build's `check_boss_hit.gd _fight_one`
  (the plain player) and its `bosshit_fight.txt`. THE SUMS by a short script (`hl/life.py` in the Design lane's scratchpad):
  each life worked from the formula; the time to kill from the run's (it goes by his life alone); the life lost a second
  from the run's blows, ×1.2 for ×1.25 less the breath; the flasks drunk under 35%. The run's own falls (Mage 3, Warrior 4,
  switch off) agree with the sum (3.4 and 4.1).
- PART G, FASTER AND RELENTLESS (1 Dec 2026; nothing run in Godot). Read: `headsman.gd` whole (`step`, `_pick`, `_start`,
  `_acting`, `_end`: his acts' clocks, waits, the dashes' shared wait, where each blow falls), `act1/act1.gd` (`step`,
  `_pick`, `start_act`, `_step_act` and `act.rate`, `_end`, Swift), `act1/unfinished.gd` whole (`ACTS`, `UF`, `GAIT`,
  `acting`'s marks and what is timed in the act's clock), `monster.gd` (`rage`, `frenzy`, the picture clock, `setup`), the
  floors' files (the Unfinished Swift and Frenzied, its pace 1.215), `defs.ts` (the evades' waits, `heroSpeed`). THE SUMS:
  a model of each boss's picking and waiting, ten thousand seconds, five seeds (`hl/fear.py`, `hl/ranged.py`, `hl/table.py`
  in the Design lane's scratchpad): today's Headsman against Build's run agrees (0.30 rolls a second against the Warrior's
  measured 13.2 a second, about 0.32); the Unfinished's landed moves it puts too high against Build's run (19 a minute
  against 8 to 12: its walk, its wall and the Mage's reach are not in it), so its harm is read as a share of Build's run, not
  as its own. The time to kill from Build's run, less the time a good player is out of reach.
  DROPPED at his word (the Headsman and the Unfinished); kept for the record.
- PART G, THE CHAINED ONE (1 Dec 2026, later; nothing run in Godot: a Build agent had the machine). Read: `chained.gd` whole
  (`ACTS`, `GAIT`, `LASH`, `LASH_HITS`, `CRACK`, `CRACK_WARN`, `WHIRL`, `WHIRL_LOOP`, `HOOK`, `BALL`, `SNAP`, `BREAK_AT`,
  `FASTER`; `step`, `_forced`, `_pick`, `_start`, `_step_act`, `_lash`, `_whirl`, `_hook`, `_ball`, `_snap`, `_end`,
  `act_clock`, `act_time`, `crack_reach`, `crack_strikes`, `ring_strikes`); the floor 3 file (his Lightning and Poison, his
  roll, life 2025, pace 1.1); `defs.ts` (`MONSTERS.chained`, `BOSS_LIFE`) and `game.ts spawn` (his life, rounded);
  `hero.gd hurt_by` (Lightning's resistance, the shock's fifth, Poison's 0.6 over `POISON_TIME` 4 s, the harder of two, the
  ticks through the Barrier and its wait); the floor 3 test heroes by `loot.gd derive` (`trials.json`, their Lightning and
  poison resistance summed from their gear); Build's `check_boss_hit.gd _fight_one` (the plain player: 1.5 or 4.5 off, plus
  the boss's 0.7; a flask under 35%). THE SUMS: a model of his picking, waiting, walking, chaining and every blow, with the
  Barrier, the shock, the poison, the flasks and the falls, each floor 3 test hero, careless and good, ten minutes and five to
  eight seeds for the rates, a fight to his death for the times (`co/cofear.py`, `co/final.py`, and `co/worst.py` for the
  worst moves at the top of the roll, in the Design lane's scratchpad). Not checked against a run: no run has fought him (the
  test run of part g is the first), and the kill a second is Build's floor 2 run scaled by the floor 3 weapons, so the
  fights' times are the least sure of the figures; the shares (today against new) are the model's own.
- PART H, EVERY BOSS'S PROFILE (1 Dec 2026, latest; nothing run in Godot: a Build agent had the machine). Read: the head and
  `ACTS`/`GAIT` of every boss's script (`headsman.gd`, `chained.gd`, `amalgam.gd`, `fleshmancer.gd`, `act1/unfinished.gd`,
  `queen.gd`, `cantor.gd`, `stag.gd`, `warchief.gd`, `mistwolf.gd`, `colossus_fight.gd` (`PACE`, `HURTS`), `act2/crier.gd`,
  `ratking.gd`, `scraper.gd`, `quill.gd`, `physician.gd`, `censor.gd`, `act3/princess.gd`, `prince.gd`, `gqueen.gd`, `gking.gd`,
  `moth.gd` and `assets/act3/moth.json` (`acts`, `beat`), `wsboss.gd`'s head; `monster_moves.gd`'s Warden); `monster.gd frenzy`;
  `loot.gd derive` (his damage's parts); every floor's `monsters.json` (each boss's life, shield, roll, words); `trials.json`;
  the gameplay rulebook (the first dungeon; “Bosses: long fights from what you dodge, not from more life”); Build's
  `bosshit_fight.txt` (the floor 2 and floor 6 runs, switch off). THE SUMS, short scripts in the Design lane's scratchpad (`bp/`):
  `rhythm.py`, each boss's pace by his own rule (the biggest ready move he is in reach of, its length, `after` x0.9 to x1.15, its
  cooldown; a ranged move found half the time; a pad for his walking, hopping and darting; Swift and Frenzied), set against part
  g's two models (the Chained One 16 to dodge a minute against the model's 17 to 18; the Headsman 21 against 15.5: the rhythm
  model reads him about a third fast); the Drowned Eye and the Warped Wordsmith by hand from their heads. `today.py`, each boss's
  blows on the six test heroes of his floor (`co/heroes.py`, `hurt_by`'s cut), and his fight's length from a gear proxy of the
  heroes' damage (`dps.py`: their weapons' damage, attack speed, their damage bonuses, their main attribute, criticals) x2.0, set on
  Build's runs (floor 2: the Mage 36 and the Warrior 35 a second, against the proxy's 34; floor 6: 79 and 85, against 88 and 86). `profile.py`, the targets
  and the gaps. The least sure: the fight's length (a proxy of the heroes' damage, set on two runs) and the pace of the bosses
  who roam, dart or bound (the Carrion Queen, the Hollow Stag, the Princess, the Prince, the Moth: their pad is a guess); the
  good player's hits a minute today are not modelled but for two. The fight run replaces all of today's figures.
