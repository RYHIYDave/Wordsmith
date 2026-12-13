# The class melds: Smoking and Charging melded

Build lane, branch `build/class-melds`. Made from `tools/class_melds/design.py` by `tools/class_melds/make.py` (this table, the game's
table `godot/assets/words/class_melds.json`, the stones). Code: `godot/scripts/class_melds.gd` (who may make them, the tables),
`godot/scripts/class_melds_rules.gd` (each one's twist at work), `godot/scripts/fx_class_melds.gd` (their looks), the check
`godot/scripts/check_class_melds.gd`. All behind `class_melds.gd CLASS_MELDS` (off) and `--classmelds=0/1`.

## His words

- 12 Dec 2026: “Gonna have to make melds for the new words”, then “Well made, good looking, proper melds”.
- Asked who may get them, his pick: “Owners only (Recommended)”, as offered: "Only a player who bought the Tinkerer or Brawler can make
  them at the bench; they never drop for anyone else."

## The set

Smoking (the Tinkerer's) and Charging (the Brawler's) each meld with every word that melds today: the 26 of them (Binding, Bleeding,
Culling, Flame, Fleeting, Frenzied, Frost, Guarding, Heavy, Hexing, Lasting, Leech, Lightning, Piercing, Poison, Power, Precise, Pulling,
Reaping, Splitting, Stilling, Surging, Swift, Twin, Vast, Volatile; Plundering, Greed, Mirroring and the door words never meld), and with
each other: 26 + 26 + 1 = **53 melds** (the card said about 51; the real list of words that meld is 26, so 53).

Each does the work of both its words, as every meld does (`words.gd resolve`), and a twist of its own, below. Smoking in front:
what it hits is Smoked (it misses 40% of its blows, and loses you beyond 2 tiles); behind: a Smoke Cloud where the attack lands
(standing in it, enemies outside cannot target you). Charging in front: the attack lunges you up to 3 tiles at the enemy first (25%
harder after 2 tiles); behind: of the Unstoppable (2 s: no knockback, slow, root or freeze, 20% less damage).

## Who may make them

- **At the bench only, and only an owner**: a Smoking meld only by a player who owns the Tinkerer; a Charging meld only by an owner
  of the Brawler; Ambuscade (Smoking and Charging) only by an owner of both. Anyone else is told so at the bench, and the bench does
  not offer them.
- **Never anywhere else**: no meld drops as loot, sits in a shop or a chest, or comes from any random word roll, for anyone. The
  check rolls the loot thousands of times to be sure.
- **On a monster**: as every meld, only by being laid on an altar by a player who holds it: its monsters then do what each of its
  two words does there (Smoking's blinding blows, Charging's lunge) and its own twist (the table's last column).
- **On gear**: one property of each of its two words, each a quarter weaker than alone (Smoking's as Fleeting's, Charging's as
  Frenzied's), as every meld.

## Balance

Smoking already lets a Tinkerer keep a cloud up. None of these makes a Smoke Cloud last longer, come more often or reach further:
Haze (with Lasting) takes Lasting's lengthening off the cloud and puts it on the enemies who leave it; Wisp (with Fleeting) keeps
Fleeting's shortening. What a cloud does is given to those near it, never more cloud. No twist hides him from a boss.

## Smoking (the Tinkerer's word)

| Meld | Of | Front | Behind | On a monster |
|---|---|---|---|---|
| **Blackjack** (A blow out of the smoke, where they cannot see it coming, `blackjack`) | Smoking + Power | A hit on an enemy already Smoked is a Blindside: 30% more damage, and a Stagger of 0.4 seconds (not again on the same enemy for 2 seconds; not on bosses). | While you stand in your Smoke Cloud, each hit gives an extra stack of Might. | While you are Blinded, its blows hit 30% harder. |
| **Chokedamp** (Smoke that is poison to breathe, `chokedamp`) | Smoking + Poison | Each Smoked enemy coughs poison every second: enemies within 1.2 tiles of it take 15% of attack damage as poison damage. | Enemies inside your Smoke Cloud choke on it: they are Smoked for as long as they stay in it. | While you are Blinded, its poison on you lasts twice as long. |
| **Rimefog** (A freezing fog, `rimefog`) | Smoking + Frost | Smoke turns to freezing fog: a Smoked enemy is Chilled for as long as it is Smoked. | Your Smoke Cloud is freezing fog: an enemy inside it is Chilled, and one that stays inside 1.5 seconds is Frozen (once each cloud). | While you are Blinded, its blows Chill you. |
| **Cinderhaze** (Smoke with embers in it, `cinderhaze`) | Smoking + Flame | Smoke is fuel: hitting an enemy that is already Smoked sets it alight, a burst of flame for 40% of attack damage as fire to it and enemies within 1 tile; its Smoke is spent. | When your Smoke Cloud ends, it catches: fire runs through all of it for 60% of attack damage, leaving Burning Ground for 2 seconds. | While you are Blinded, its blows set you Burning twice as hard. |
| **Thunderhead** (A storm cloud, `thunderhead`) | Smoking + Lightning | Lightning leaps through the smoke: every second, each Smoked enemy arcs a bolt to another Smoked enemy within 4 tiles for 25% of attack damage. | Your Smoke Cloud is a thundercloud: every second a bolt from it strikes the nearest enemy within 3 tiles of its middle for 30% of attack damage, and Shocks it. | Its blows call down a bolt where you stood, 0.6 seconds later, for half its attack: step away. |
| **Slipstream** (In and out of the smoke before they see, `slipstream`) | Smoking + Swift | Hitting a Smoked enemy gives you Speed Burst for 1 second (not more often than every 2 seconds). | While you stand in your Smoke Cloud you have +30 dodge, and stepping out of it gives you Speed Burst for 1.5 seconds. | After a blow that Blinds you, it darts 1.5 tiles back from you. |
| **Smokestack** (A heavy blast of black smoke that flattens, `smokestack`) | Smoking + Heavy | Your hits throw Smoked enemies 1 tile back. | Your Smoke Cloud settles heavy on the floor: enemies inside it are slowed by 40%. | While you are Blinded, its blows knock you back twice as far. |
| **Mirage** (Two shapes in the smoke, `mirage`) | Smoking + Twin | The second strike of each attack Smokes every enemy within 1 tile of what it hits. | Every 1.5 seconds while you stand in your Smoke Cloud, a shape of smoke like you lunges out of it at the nearest enemy within 3 tiles, for 40% of attack damage. | While you are Blinded, each of its blows is followed 0.3 seconds later by a ghost of it, for half as much. |
| **Smother** (Smoke that draws the breath out of them, into you, `smother`) | Smoking + Leech | You heal 0.5% of your maximum life each second for each enemy you have Smoked (5 at most). | Kills inside your Smoke Cloud, or within 2 tiles of you while you stand in it, drop a Life Orb 70% of the time. | While you are Blinded, its blows heal it twice as much. |
| **Flashpowder** (Smoke laid like powder, `flashpowder`) | Smoking + Volatile | A Smoked enemy that dies goes up in smoke: its blast Smokes every enemy within 1.8 tiles. | The first time each enemy steps into your Smoke Cloud it sets off a flash: 40% of attack damage to it and enemies within 1 tile. | Its death blast throws out smoke: if it catches you, you are Blinded for 3 seconds. |
| **Veilshot** (From the smoke, a single sure shot, `veilshot`) | Smoking + Precise | Your first hit on an enemy that has lost sight of you (Smoked, you beyond 2 tiles) is a critical hit. | While you stand in your Smoke Cloud, a hit on an enemy outside it is a critical hit, no more than once every 1.5 seconds. | A blow that Blinds you Marks you: its next blow within 4 seconds deals 50% more. |
| **Blackout** (The more desperate you are, the less they see, `blackout`) | Smoking + Frenzied | The lower your life, the more often the enemies you Smoke miss: up to 20% more of their attacks. | While you stand in your Smoke Cloud, your Frenzy does not wear off. | The lower its life, the longer its blows Blind you: up to twice as long. |
| **Shroud** (Smoke worn as armour, `shroud`) | Smoking + Guarding | While you have Barrier, each blow that misses you through Smoke restores 2% of your maximum life as Barrier. | Each enemy that loses you to your Smoke Cloud gives you Barrier of 3% of your maximum life (once each cloud). | While its Barrier holds, its blows Blind you for twice as long. |
| **Haze** (Smoke that clings, `haze`) | Smoking + Lasting | Smoke clings: a Smoked enemy that dies passes its Smoke, with the time it had left, to the nearest enemy within 2 tiles. | Lasting does not lengthen your Smoke Cloud: instead each enemy that walks out of it carries the smoke on it, Smoked for 3 seconds. | Its Blind on you lingers, lifting only slowly over 3 seconds. |
| **Wisp** (A puff gone before it settles, `wisp`) | Smoking + Fleeting | Smoke is a third shorter, but sharper: for its first second a Smoked enemy misses 70% of its attacks. | When your Smoke Cloud ends while you stand in it, it goes in a last puff: enemies within 3 tiles lose you, Smoked for 1.5 seconds. | Its Blind is brief (0.8 seconds) but comes again with every blow, however close together. |
| **Smogbank** (A wide bank of smoke, `smogbank`) | Smoking + Vast | Smoke spreads: a hit Smokes the enemy it strikes and every enemy within 1 tile of it. | Your hits on an enemy inside your Smoke Cloud spill to every other enemy inside it, for 25% of attack damage. | Its blows leave a ring of smoke round you for 2 seconds: while you stand in it, you stay Blinded. |
| **Plume** (The blast breaks into trails of smoke, `plume`) | Smoking + Splitting | Splitting's copies are made of smoke: a copy that strikes a Smoked enemy splits again, at another enemy within 3 tiles, for 25% of attack damage. | As your Smoke Cloud is laid, 6 shards of soot fly out from its middle for 25% of attack damage, Smoking what they strike. | As it splits on death, a puff of smoke Blinds you if you are within 2 tiles. |
| **Witchsmoke** (Smoke from a cursed fire, `witchsmoke`) | Smoking + Hexing | Hitting a Smoked enemy Hexes it for as long as it is Smoked; a Hexed enemy that has lost sight of you takes 15% more damage still. | Each enemy that loses you to your Smoke Cloud is Hexed for 4 seconds. | While you are Blinded and Hexed, you take a further 15% more damage from it. |
| **Dusk** (Time grows thick as smoke, `dusk`) | Smoking + Stilling | A Smoked enemy that misses you fumbles in the smoke: Stilled for 1.5 seconds. | Enemies within 1.5 tiles outside your Smoke Cloud's edge, searching for you, are Stilled. | While you are Blinded, your cooldowns recover a further 40% slower. |
| **Fogbound** (Lost in the smoke, they cannot find their feet, `fogbound`) | Smoking + Binding | Binding holds a Smoked enemy until its Smoke runs out (3 seconds at most). | The first enemy to step into your Smoke Cloud is Bound for 1.8 seconds, and Smoked. | While you are rooted by it, you are Blinded. |
| **Censer** (The dead go up as smoke, `censer`) | Smoking + Reaping | Kills of Smoked enemies take 2 seconds off your cooldowns, in place of 1. | Spirits risen while you stand in your Smoke Cloud are made of smoke: each Smokes the enemies within 1 tile of it every second. | Risen, its blows Blind you for twice as long. |
| **Flue** (A shot that leaves a tunnel of smoke, `flue`) | Smoking + Piercing | Smoke rides the blow through: each enemy it Smokes after the first is Smoked twice as long. | 0.5 seconds after the attack, smoke rises along the Lance's line: every enemy on it is Smoked. | Its blows from more than 3 tiles away Blind you for twice as long. |
| **Rasp** (Smoke in an open wound, `rasp`) | Smoking + Bleeding | Enemies that have lost sight of you stumble about blind: they count as moving, so they Bleed twice as hard. | Enemies inside your Smoke Cloud Bleed for as long as they stay in it. | While you are Blinded, you Bleed twice as hard from it. |
| **Garrote** (A killing from the smoke, `garrote`) | Smoking + Culling | Enemies that have lost sight of you are culled below 25% life (elites 12.5%), in place of 15%. | A kill while you stand in your Smoke Cloud goes unseen: every enemy within 4 tiles is Smoked for 1.5 seconds. | While you are below 35% life, its blows Blind you for twice as long. |
| **Billow** (A shockwave of smoke, `billow`) | Smoking + Surging | The Shockwave is a ring of smoke: every enemy it strikes is Smoked. | Your dodge's Surge leaves a puff of smoke: enemies within 2 tiles of where you dodged from are Smoked for 1.5 seconds. | Its Shockwave Blinds you twice as long as its blows do. |
| **Downdraft** (Smoke drawn in, and them with it, `downdraft`) | Smoking + Pulling | Smoked enemies huddle blind: every second each is drawn 0.5 tiles toward the nearest other Smoked enemy. | Your Smoke Cloud breathes in: every 1.5 seconds it draws enemies within 3 tiles 0.8 tiles toward it, never into it. | While you are Blinded, its blows pull you twice as far. |

## Charging (the Brawler's word)

| Meld | Of | Front | Behind | On a monster |
|---|---|---|---|---|
| **Bullrush** (All the weight of the charge in one blow, `bullrush`) | Charging + Power | The longer the lunge, the harder the blow: 10% more damage for each tile lunged, and a lunge of 3 tiles gives a stack of Might. | While you are Unstoppable, each blow on you gives you a stack of Might. | After its lunge, its next blow hits 50% harder. |
| **Adder** (Strikes like a snake from across the room, `adder`) | Charging + Poison | The lunge trails venom: every enemy you pass within 0.6 tiles of on the way is Poisoned for 20% of attack damage. | While you are Unstoppable, a cloud of venom goes with you: enemies within 1.2 tiles of you take 20% of attack damage as poison damage each second. | Its lunge leaves a trail of poison on the floor for 3 seconds. |
| **Floe** (Sliding across the ice into them, `floe`) | Charging + Frost | Your lunge glides on ice: it reaches 1 tile farther, and the enemy you lunge at is Chilled as you arrive, so the blow Freezes it. | Each time you shrug something off while Unstoppable, frost bursts from you: enemies within 1.5 tiles are Chilled. | If its lunge ends within 1 tile of you, you are Chilled. |
| **Comet** (A charge that leaves fire in the air, `comet`) | Charging + Flame | The lunge leaves a line of Burning Ground along its path for 2 seconds. | While you are Unstoppable you burn: twice a second, enemies within 1 tile of you take 10% of attack damage as fire damage, and Burn. | Its lunge leaves a line of fire on the floor for 2 seconds. |
| **Thunderstride** (Charging like a lightning bolt, `thunderstride`) | Charging + Lightning | Where your lunge lands, lightning arcs from the enemy you strike to up to 3 others within 3 tiles, for 30% of attack damage. | While you are Unstoppable you draw lightning: every 0.5 seconds it strikes the nearest enemy within 2.5 tiles for 20% of attack damage, and Shocks it. | If its lunge ends within 1 tile of you, you are Shocked: you take 20% more damage for 3 seconds. |
| **Gallop** (Charge after charge, `gallop`) | Charging + Swift | Charge after charge: after a lunge, your next attack within 1.5 seconds lunges up to 4.5 tiles. | While Speed Burst and Unstoppable are both on you, you run through enemies, shoving each aside 0.8 tiles. | It lunges again sooner: every 1.5 seconds. |
| **Trample** (A heavy charge that bowls them over, `trample`) | Charging + Heavy | A lunge of 2 tiles or more tramples: the enemy you strike is Staggered 0.5 seconds longer, and others within 1 tile of it are knocked aside. | While you are Unstoppable, enemies that strike you are Staggered for 0.3 seconds (not again for 1.5 seconds). | If its lunge ends within 1 tile of you, you are knocked back 1.2 tiles. |
| **Pincer** (Two charges, from two sides, `pincer`) | Charging + Twin | After a lunge, the second strike leaps on: 0.3 seconds later you lunge up to 2.5 tiles at the nearest other enemy, striking it for 55% of attack damage. | Unstoppable comes again as an echo: 0.8 seconds after it ends, you are Unstoppable again for 1 second. | It lunges twice: a second lunge 0.5 seconds after the first. |
| **Bloodcharge** (The charge drinks as it lands, `bloodcharge`) | Charging + Leech | A lunge of 2 tiles or more heals you 1.5% of your maximum life for each tile lunged. | While you are Unstoppable, you heal 25% of the damage you take. | After its lunge, its blows heal it twice as much. |
| **Cannonball** (A charge that ends in a blast, `cannonball`) | Charging + Volatile | A blow after a lunge of 2 tiles or more that kills sets off a blast twice as strong as Volatile's (24% of the enemy's life). | When Unstoppable ends, you burst: enemies within 1.5 tiles take 60% of attack damage and are knocked back 1 tile. | Where its lunge set off, a spark is left that bursts after 1 second, within 1 tile. |
| **Lancer** (The charge finds the gap, `lancer`) | Charging + Precise | A blow after a lunge of 2 tiles or more is a critical hit. | On use, the nearest enemy within 6 tiles is Marked. | The blow at the end of its lunge deals 50% more. |
| **Stampede** (The more hurt, the harder it charges, `stampede`) | Charging + Frenzied | The lower your life, the farther you lunge: up to 5 tiles. | While you are Unstoppable, each hit gives 2 stacks of Frenzy. | The lower its life, the farther it lunges: up to 6 tiles. |
| **Rampart** (A charge behind a raised shield, `rampart`) | Charging + Guarding | Each enemy you lunge at gives you Barrier of 4% of your maximum life. | While you are Unstoppable, each blow you take adds Barrier of 2% of your maximum life. | While its Barrier holds, its lunge knocks you back 0.8 tiles. |
| **Onward** (A charge that does not stop, `onward`) | Charging + Lasting | The harder blow after a lunge lasts 3 seconds, for every hit of the attack and those after it. | Each enemy you hit while Unstoppable adds 0.25 seconds to it, up to 2 seconds more. | Each blow it lands brings its next lunge 1 second sooner. |
| **Blitz** (In and gone, `blitz`) | Charging + Fleeting | Lunges are short (2 tiles at most) but hit and run: after the blow you spring back 1.5 tiles toward where you set off. | Unstoppable is shorter but harder: you take 35% less damage in place of 20%, and as it ends you get Speed Burst for 1 second. | After the blow at the end of its lunge, it springs back 1.5 tiles. |
| **Broadside** (A charge that hits wide, `broadside`) | Charging + Vast | The lunge is wide: every enemy within 1 tile of its path is struck for 30% of attack damage as you pass. | While you are Unstoppable, each hit also strikes every other enemy within 2 tiles for 15% of attack damage. | Its lunge strikes you if it passes within 1 tile of you, even where it stops short. |
| **Outrider** (Riders breaking off from the charge, `outrider`) | Charging + Splitting | As you lunge, three riders break off: each lunges at another enemy within 3 tiles of you, for 40% of attack damage. | While you are Unstoppable, six shards circle you, striking enemies they pass for 25% of attack damage (each enemy once a second). | As it splits on death, its two halves lunge at you. |
| **Hounding** (Running down the cursed, `hounding`) | Charging + Hexing | You lunge farther at Hexed enemies (up to 5 tiles), and a lunge of 2 tiles or more at one spreads its Hex to enemies within 1.5 tiles of it. | While you are Unstoppable, every enemy that strikes you is Hexed for 4 seconds. | Its lunge at you Hexes you for twice as long. |
| **Inexorable** (Time slows for all but you, `inexorable`) | Charging + Stilling | Where your lunge lands, time stalls: enemies within 2 tiles are Stilled for 1 second. | While you are Unstoppable, a Time Bubble goes with you: enemies within 1.5 tiles of you act 60% slower. | If its lunge ends within 1 tile of you, your cooldowns recover 40% slower for 6 seconds. |
| **Tackle** (Bring it down where it stands, `tackle`) | Charging + Binding | A lunge of 2 tiles or more brings the enemy down: it is Bound for 1 second longer. | While you are Unstoppable, the first enemy to come within 1 tile of you is Bound for 1.8 seconds. | If its lunge ends within 1 tile of you, you are rooted for 0.8 seconds. |
| **Ridedown** (Riding them down, `ridedown`) | Charging + Reaping | A kill by a blow after a lunge lets your next attack lunge at once, from up to 5 tiles. | While you are Unstoppable, your Spirits charge with you: each lunges at the nearest enemy within 3 tiles every second, for 40% of attack damage. | Risen, it lunges at you at once. |
| **Runthrough** (Through one and on into the next, `runthrough`) | Charging + Piercing | A lunge of 2 tiles or more carries through: every enemy within 0.6 tiles of the line 2 tiles on past the one you strike takes 40% of attack damage. | While you are Unstoppable, an enemy that strikes you is run through: a Lance from you through it for 40% of attack damage strikes it and those behind it. | Its lunge carries on through you, to 1 tile behind you, and shoves you aside. |
| **Hamstring** (A charge that cuts as it comes, `hamstring`) | Charging + Bleeding | The enemy you lunge at Bleeds, 25% harder for each tile lunged. | While you are Unstoppable you leave Thorns in your tracks: a patch for every tile you run, each lasting 2 seconds. | Its lunge cuts: if it passes within 1 tile of you, you Bleed. |
| **Headlong** (Straight in for the kill, `headlong`) | Charging + Culling | Your lunge seeks the weakest enemy in reach, and a blow after a lunge culls below 25% life (elites 12.5%). | While you are Unstoppable, the first enemy below 30% life to come within 1.5 tiles of you is culled (elites below 15%). | While you are below 35% life, it lunges at you from up to 6 tiles. |
| **Breaker** (The charge lands like a wave, `breaker`) | Charging + Surging | Every 3rd use, as your lunge lands, a second Shockwave breaks from the enemy you strike, for 60% of attack damage. | Becoming Unstoppable releases a Surge round you, for 60% of attack damage. | Its lunge ends in a Shockwave where it lands, 0.8 seconds after. |
| **Haul** (Charge in, then drag them back with you, `haul`) | Charging + Pulling | After the blow at the end of a lunge, enemies within 2 tiles of you are pulled 1 tile toward you. | Becoming Unstoppable pulls every enemy within 3 tiles 1.2 tiles toward you. | If its lunge ends within 1 tile of you, you are dragged 1 tile toward where it set off. |

## Smoking and Charging

| Meld | Of | Front | Behind | On a monster |
|---|---|---|---|---|
| **Ambuscade** (Out of the smoke, and onto them, `ambuscade`) | Smoking + Charging | A lunge at an enemy that has lost sight of you reaches 2 tiles farther, and its blow is a critical hit. | While you are Unstoppable you trail smoke: every enemy that comes within 1.2 tiles of you is Smoked. | It lunges out of nowhere, from up to 6 tiles, and the blow at the end of its lunge Blinds you for twice as long. |

## The stones

Each its own glyph, painted on the game's rune stone by the approved renderer (`docs/mockups/meld_runes/render.py`), its two
words' colours at its foot; none the same as any of the stones before (turned or mirrored), and no colour in the enemy's pink or
gold. All of them on one sheet: `docs/mockups/class_melds/stones.png`; each alone in `docs/mockups/class_melds/stones/`.

## The looks

His word on the first films, 13 Dec 2026: “Pretty underwhelming I gotta say”, “The effects are too small, make them bigger”; asked
whether he meant what they do or how they look: “How they look”. So the numbers and rules stayed, and the looks
(`fx_class_melds.gd`) were redrawn bold, at each one's true size on the floor, to read at the game's camera on a phone:
- **Smoke**: his clouds of these billow as thick rolling smoke filling their whole area, each meld's colour banded inside the
  cyan edge; Rimefog's frosted, Chokedamp's green, Cinderhaze's full of embers, Thunderhead's flickering with lightning.
- **Fire**: real tongues of flame, red to white, flickering and rising (Cinderhaze catching, Comet's burning).
- **Lightning**: thick forked bolts, a white core in a yellow glow, a flash where they strike (Thunderhead, Thunderstride).
- **Frost**: ice shards growing out of the floor round what is held, then shattering outward (Rimefog, Floe).
- **Venom**: bubbling green clouds and drops (Chokedamp, Adder).
- **Bursts**: a flash filling the area, a thick shockwave band out to its edge, spikes and debris (Cannonball, Breaker,
  Flashpowder, Trample, Blitz); a pull drawn inward (Haul, Downdraft); a clock face for time stalled (Inexorable, Dusk).
- **Lunges and leaps**: a broad speed ribbon, afterimages, dust where he set off, an impact burst where he lands (every
  Charging meld; Pincer's second leap, Outrider's riders, Mirage's shape of smoke, Ridedown's spirits, Blitz's spring back).
- **The Unstoppable of these**: a tall shell of six cyan plates round him, a bright band of each meld's colour at his feet, and
  each one's aura (Comet's ring of flames, Adder's venom, Inexorable's clock, Outrider's six shards, Thunderstride's crackle).
- **No symbol over anyone**: his word on those films, “Why is there a big dumb symbol over the top of them all?”; the rune that
  flashed over each moment is gone. Each meld's own look is its moment; a moment on one is a burst of spikes in its colour.
- **A monster's twist on him**: the same, in the enemy's pink burning to gold: its warning ring closing, its bolt, its blast, its
  lines of fire and venom on the floor, its ring of smoke round him.

Then his word, through the dispatcher: “Follow the art ruleset”. So the looks keep his Art Rulebook (docs/art/RULEBOOK.md), rule by rule:
- **Animations 1 and 2 (as far as it will go; the Wave the measure)**: every moment fills its true area on the floor, a notch too
  big rather than too small: shockwaves out to the edge, flames 16 to 30 game pixels tall, bolts from the sky, shards flung out.
- **Animations 4 (the hero and every warning in sight)**: the Unstoppable shell's near plates are only bright edges over him, its
  glass and far plates drawn under him; smoke and auras thin to a breath over the hero and every monster near him; no flash lasts more than a blink.
- **Animations 5 (power you can see)**: crackling bolts, sparks running up the shell, embers, flying debris.
- **Animations 7 (every word its look; stacked words add up)**: a meld does the work of both its words, so both words' own looks
  play as the game draws them (Heavy's Stagger, Hexing's circle, Frost's chill, Smoking's smoke, Charging's streak and shell); its
  twist adds its own look on top, in the meld's colour.
- **Animations 8 and Pixels 1 (pixel art, crisp, 2:1)**: every corner on the game-pixel grid, every fill laid in rows of whole game
  pixels, no blur, no smoothing, no soft gradient; Pixels 4: shockwaves, spikes, plates and shards lit from the upper left.
- **Pillar 4 and Colour 3**: cyan only on his side; a monster's twist only in pink burning to gold; fire honest orange.
- **Colour 4 (words keep their colours)**: each meld its own colour (checked unique by make.py), its two words' at its stone's foot.
- **Words in the world 5**: each meld's moment, bright in its colour with a cyan flash, is the clearest thing on screen then.
- **How art is made 9 (no plain balls, boxes or rings)**: shockwaves are jagged, broken bands; flashes are starbursts; smoke is
  lumpy billows lit from above; frost is ice shards.
- **How art is made 6 and 10**: looked at as a phone shows it, at the game's own size beside the Brawler and the Tinkerer.
- **Movement 7 and the Animations' intro**: a lunge of 2 tiles or more lands with the game's own hold (a tenth of a second) and
  kicks the screen; blasts hold and kick harder; bolts, flames, frost and leaps kick it.

## The switch

`class_melds.gd`: `static var CLASS_MELDS := false`, and `--classmelds=1` (or `0`) for a run; it needs the class words on too
(`class_words.gd`). **OFF** until his yes to the films. Off, nothing of this is read: Smoking and Charging do not meld
(`words.gd NO_MELD`), none of the 53 is known, no rule of theirs runs, every roll is as before.

## Where it is in the code

- `class_melds.gd`: the switch, the owner rule (`may`, `makes`, `problem`, `lays`), the tables into the game's (words, HUD, loot), the stones.
- `words.gd`: `meld_of` and `meld_problem` ask it first for Smoking and Charging; `resolve` adds each one's line; `data` adds the 53.
- `inventory.gd _ws_problem`: the wordsmith's hollows take Smoking and Charging for an owner only. `loot.gd`: stones, colours, his pouch, gear.
- `class_melds_rules.gd`: each one's twist, reached from `class_words.gd`'s own moments (made there with the switch on: `cm`) and from
  `hero.gd` (a hit's harder blow and sure critical, a blow on him, his dodge), `last_words.gd` (a kill, the Shockwave, the dodge's Surge),
  `city_words.gd` (a copy's hit) and `monster.gd` (a death, a rising). On a monster: `class_words.gd monster_lunge` and `hero.gd _hurt_by`.
- `fx_class_melds.gd`: their looks. `check_class_melds.gd`: the check. `film_class_melds.gd` and `tools/godot_class_melds_films.sh`: the films.

## Checked (12 Dec 2026)

- `--only=classmelds --paid=1 --shop=fake --classwords=1 --classmelds=1`: **170 checks, all OK**: the set (53, each a meld of its two,
  its stone, colour, line); at the bench each made by an owner and refused for anyone else (nobody, the Tinkerer's owner, the
  Brawler's, both); the hollows; never drops (24,000 words rolled on floors 1 to 20, dropped and carried, and every shelf, for an
  owner of all three: none of the 53); each of the 53 in front, behind and on a monster, at work as designed (159 lines).
- `--classmelds=0`: 3 checks, all OK (none known, Smoking and Charging do not meld, no rules of theirs).
- With the switch on and off: `classwords` 38 of 38; `firstmeld` 89 checks, 0 wrong; `runebag` 23 ok, 0 wrong. No script errors.
- In the check only (not in play): four lines of Godot's "Lambda capture was freed", from the check freeing monsters the game's own
  death and bind code still had a call waiting on.

## Films (docs/mockups/class_melds/)

Ten films with the game's own sound, filmed closer (the camera drawn in half again), each 28 to 37 s, a caption at the top naming each meld, its two words, and what it does in
front and behind (the side being shown marked): `smoking_1.mp4` to `smoking_5.mp4` (the Tinkerer; Ambuscade last, his throw
lunging him in), `charging_1.mp4` to `charging_5.mp4` (the Brawler). Made with `tools/godot_class_melds_films.sh <work dir>`.

