# The talent texts, rewritten in the new style

The Story chat's record for the queue card `rewrite-the-talent-texts-in-the-new-style` (branch
`story/rewrite-the-talent-texts-in-the-new-style`). His words, 10 Dec 2026: "I need the talent points rewritten in the new
style". NOTHING HERE IS IN THE GAME YET.

ALL SET BY HIM, 10 Dec 2026: the style, on the Battle Axe five, "Good, that's the style (Recommended)"; then every group,
"All good (Recommended)" (Warrior in two, Ranger in two, Mage in two, Warlock, Tinkerer, Brawler). The Brawler's staggers,
asked whether the text should say what the game does: "Say Stagger, as the game does (Recommended)".

THE DEMON MADE HEAVIER (DEMON2), switched on at his yes, 10 Dec 2026 (release/10-dec 99be9f388): its own numbers for eight
Warlock talents (warlock.gd D2 tree, and its own texts, _demon2_data, which these replace: put these over D2 "texts" and the
Bound Demon and Terrible Roar lines there too). The first draft had the numbers from before; the eight mended, shown to him and
set: "All good (Recommended)".

FOR BUILD: put each "New text" into the game by id. The texts live in godot/assets/talents.json (trees.*.talents[].text) and
where code puts its own over them: talents.gd DEFENCE (Evasive, Counter Shot, Ice Shell, Warding Warp, Soul Ward, Hellhide,
Bodyguard, Smoke Screen) and DEFENCE_WORDS (Thick Skin, Bulwark, Shieldwall, Guard Up); heroes/tinkerer_builds.gd TEXT and
NODES (Tesla Fence, Coin Toss; CONTRAPTION_ONE is now in Contraption's own text, so drop the add-on); the Brawler's
remade texts (talents.gd: B2.TEXT, B2.FORK, B3.TEXT, B4.TEXT); the Warlock's builds (Embrace, Devour, Soul Link). The
"(not in the game yet)" marks are this file's, not the text's.

The style is his, from the words and melds (`word_wording.md`): short sentences, one thing each; numbers shown; the game's
own terms (increased, more, attack speed, action speed, "X% of attack damage", On hit, On kill, critical hit); "you" is the
hero; never "it"; the named statuses (Burn, Chill, Freeze, Shock, Poison, Stagger, Barrier) only named; what differs on
Elites and Bosses said in numbers.

The old texts are the ones the game shows today: the trees as `talents.gd ready_up` builds them (talents.json, with the
texts its own code puts over them: DEFENCE, DEFENCE_WORDS, tinkerer_builds.gd). Every number is the game's: talents.json
`tune`, `warriorTune`, `warlockTalents`, `tinkerTalents`, `vetTalents`, `swapTune`; talents.gd DEF_TUNE; words.json
`skills`; and the code named beside a text where it settles a number.

FOUND: four of the Brawler's talents say "down for two seconds" or "stunned", but the game now staggers them for 0.5 seconds
(monster.gd STUNS_RARE: a stun not marked big is a Stagger): Knockdown, Wall Slam, Aftershock, Thunder Knee. Their new texts
say what the game does: "applies Stagger".

## Warrior

| Talent | New text | Old text |
|---|---|---|
| Battle Axe | Weapon. Every weapon you find is a Battle Axe. TAP: Cleave. HOLD: Axe Throw; the axe returns to you. SWIPE: Leaping Chop. | Your weapon: pick one of three. Every weapon you find will be a battle axe. TAP Cleave. HOLD throw your axe; it comes back to you. SWIPE Leaping Chop. |
| Twin Axes | Axe Throw becomes Twin Axes: throws 2 axes, one to each side of your aim, for 65% damage each. | Your throw becomes TWIN AXES: two axes, one to each side of your aim, each for less. |
| Rend | Cleave deals 33% of attack damage as physical damage over 3 seconds. | Cleave makes the enemy bleed: it loses a third of the hit again over three seconds. |
| Red Mist | On kill, gain 8% increased attack speed for 4 seconds. Stacks up to 5 times. | Each kill: you swing 8% faster for four seconds, up to five kills. |
| Headlong | On kill, reset the cooldown of Leaping Chop. | Every kill makes Leaping Chop ready again at once. |
| Greatsword | Weapon. Every weapon you find is a Greatsword. TAP: Strike. HOLD: Whirl, one spin for 140% damage. SWIPE: Lunge. | Your weapon: pick one of three. Every weapon you find will be a greatsword. TAP Strike. HOLD Whirl, one spin, harder than Strike. SWIPE Lunge. |
| Whirlwind | Whirl becomes Whirlwind: spin for 2.4 seconds, hitting all enemies within 2 tiles every 0.3 seconds for 55% damage. | Whirl becomes WHIRLWIND: you spin round and round, more hits, each for less. |
| Sweeping Cut | Melee attacks hit every enemy in their arc. | Your melee swings cleave: every enemy in the arc of the swing is struck, not only the first. |
| Drilled Lunge | Lunge hits every enemy you pass through. | Lunge strikes every enemy you pass on the way, not only where you land. |
| Footwork | On kill, reset the cooldown of Lunge. | Every kill makes Lunge ready again at once. |
| Warhammer | Weapon. Every weapon you find is a Warhammer. TAP: Smash. HOLD: Earthquake. SWIPE: Shoulder Charge. | Your weapon: pick one of three. Every weapon you find will be a warhammer. TAP Smash. HOLD Earthquake. SWIPE Shoulder Charge. |
| Tremors | Earthquake becomes Tremors: the ground shakes 3 times, 0.35 seconds apart, each 0.6 tiles wider, for 100%, 60% and 35% damage. | Earthquake becomes TREMORS: the ground shakes three times, each weaker. |
| Heavy Head | On hit, Smash stuns for 0.5 seconds. 50% reduced duration on Elites. Does not affect Bosses. | Smash stuns the enemy for half a second. |
| Bulldozer | Shoulder Charge carries the enemies it hits with you, then stuns them for 0.8 seconds where you stop. 50% reduced duration on Elites. Does not affect Bosses. | Shoulder Charge carries the enemies it hits along with you, and stuns them where you stop. |
| Wide Swing | Smash hits every enemy in a half circle in front of you. | Smash strikes everything in a half circle in front of you. |
| Thick Skin | Below 50% life, 100% more armour. | Below 50% life: +100% armour. |
| Shieldwall | When your Barrier breaks, enemies within 2.4 tiles are knocked back 1.6 tiles and stunned for 1 second. 50% reduced duration on Elites. Does not affect Bosses. | When your barrier breaks, it explodes: nearby enemies are knocked back and stunned for 1 second. |
| Second Wind | On drinking a flask, knock back enemies within 2.4 tiles by 1.8 tiles. You cannot be hurt for 1 second. | Drinking a flask throws back everything near you, and nothing can hurt you for a second. |
| Bulwark | 20% increased armour for each enemy within 1.2 tiles, up to 100%. | +20% armour for each enemy near you, up to +100%. |
| Honed Edge | Critical hits deal 50% of attack damage as physical damage over 3 seconds. | Your critical hits make the enemy bleed: it loses half the hit again over three seconds. |
| Giant Slayer | On hit, Elites and Bosses take 3% more damage. Stacks up to 10 times. | Each hit on an elite or a boss cracks its guard: it takes 3% more from everything, up to ten cracks. |
| Resolute | You cannot be slowed, knocked back, pulled or held in place. | Nothing can slow you, freeze you or knock you back. |
| Executioner | Deal 100% more damage to enemies below 25% life. | Enemies below a quarter of their life take double damage from you. |
| Master Stroke | Every 4th hit is a critical hit. | Every fourth hit you land is a certain critical. |
| Unbreakable | Once per dungeon, a killing blow leaves you at 1 life, and you cannot be hurt for 3 seconds. | Once a dungeon, a killing blow leaves you at 1 life, shielded for three seconds. |

## Ranger

| Talent | New text | Old text |
|---|---|---|
| Fleet | Shooting no longer slows you. | You shoot on the run: loosing an arrow no longer slows you. |
| Windrunner | On kill, regain a roll. | Every kill gives you back a roll. |
| Keen Eye | Arrows at enemies that have not noticed you are critical hits. | Your first arrow at an enemy that has not noticed you yet is a certain critical. |
| Venom | Poison stacks up to 8 times. On death, Poisoned enemies release a cloud within 1.6 tiles for 3 seconds. Enemies within the cloud are Poisoned. | Your poison adds up eight doses deep, not four; and a poisoned enemy that dies bursts in a cloud that poisons those near it. |
| Quick Draw | Every 5th arrow fires twice. | Every fifth arrow fires twice. |
| Long Shot | Arrows knock enemies back 0.9 tiles. | Your arrows knock back what they hit. |
| Light Step | Trap holds 3 charges instead of 2. | Trap holds three charges: roll three times running, a trap at each. |
| Hunter's Mark | Critical hits from Mark deal 200% more critical damage. | Precise's mark makes a triple critical. |
| Wide Traps | Before a trap bursts, enemies within 2 tiles are pulled to the trap. | A trap pulls the enemies near it in before it bursts. |
| Minefield | Each roll lays 3 traps in a fan. | Each roll lays three traps in a fan. |
| Split Shot | An arrow that kills splits into 3 arrows that fly on 6 tiles for 100% damage. | An arrow that kills splits into three, and they fly on. |
| Hail | Volley follows the enemy nearest where you aimed, within 2.5 tiles. | Volley follows the enemy you aimed it at. |
| Ricochet | Arrows that hit a wall bounce off once. | An arrow that hits a wall bounces off it and flies on. |
| Far Sight | Arrows that have flown more than 8 tiles are critical hits. | An arrow that has flown past eight tiles is a certain critical. |
| Steady Aim | After standing still for 1 second, your next arrow pierces all enemies. | Stand still for a second, and your next arrow goes through every enemy in its line. |
| Wild Companion | A Bat, a Fox or a Tortoise fights beside you. Pick one in town. | A bat, a fox or a tortoise fights at your side. Pick it in town. |
| Hunting Companion | A Hawk, a Snake or a Wolf fights beside you. Pick one in town. | A hawk, a snake or a wolf fights at your side. Pick it in town. |
| Snare | Shot becomes Snare: thrown where you aim, lasts 10 seconds, up to 3 at once. When an enemy steps on a Snare, enemies within 1.3 tiles are stunned for 2 seconds, then the Snare bursts for 100% damage. 50% reduced duration on Elites. Does not affect Bosses. | SNARE, for Shot: thrown where you point; what walks in is held, then it bursts. |
| Snipe | Volley becomes Snipe: HOLD to draw, up to 1.5 seconds. Snipe pierces all enemies and knocks them back. Deals 60% to 260% damage, the longer you draw. Fully drawn: 230% wider, 70% faster, knocks back 1.4 tiles. | SNIPE, for Volley: HOLD to charge; a harder, wider, faster arrow that knocks back. |
| Rally | Volley becomes Rally: your companions gain 30% increased attack speed and deal 30% more damage for 5 seconds. | RALLY, for Volley: your companions and allies near you attack faster and harder. |
| Evasive | After a roll, at least 50% dodge chance for 2 seconds. | After a roll: at least 50% dodge chance for 2 seconds. |
| Counter Shot | After you dodge a hit, your next arrow is a critical hit and knocks the enemy back 1.4 tiles. | Dodge a hit: your next arrow is a 100% critical hit and knocks the enemy back. |

## Mage

| Talent | New text | Old text |
|---|---|---|
| Kindling | Fire hits leave Burning Ground for 2 seconds. Burning Ground: Enemies within Burning Ground take 30% of attack damage as fire damage per second. | Your fire leaves the ground burning for two seconds where it hits: whatever stands in it burns. |
| Searing | Burning enemies apply Burn to enemies they touch. | Fire spreads: a burning enemy sets alight any enemy it touches. |
| Flame Warp | Warp leaves Burning Ground along its path for 3 seconds. Burning Ground: Enemies within Burning Ground take 40% of attack damage as fire damage per second. | Warp leaves a trail of fire behind you. |
| Hearth | You are not Burned while standing in your own Burning Ground. Burning enemies take 100% more damage from your fire hits. | Standing in fire you made, nothing burns you; and a burning enemy takes double damage from your fire. |
| Inferno | On death, Burning enemies explode within 1.8 tiles for 25% of their maximum life as fire damage, and Burn the enemies hit for the same damage again over 3 seconds. | Enemies that die burning explode in flame. |
| Charged | Moving builds a charge, full after 6 tiles. When full, your next hit releases a bolt for 120% of attack damage as lightning damage that arcs between up to 5 enemies within 3.5 tiles, and applies Shock. | As you move you gather a charge, sparks round you; your next hit lets it go, a bolt that leaps between up to five enemies. |
| Forking | Lightning arcs to 2 more enemies. | Lightning arcs to two more enemies. |
| Storm Warp | After a Warp, lightning strikes up to 4 enemies within 3.5 tiles for 100% of attack damage as lightning damage, and applies Shock. | Where you warp to, lightning strikes up to four enemies. |
| Overload | On death, Shocked enemies pass their Shock to the 3 nearest enemies within 4 tiles, and deal 50% of attack damage as lightning damage to them. | A shocked enemy that dies passes its shock on to the three nearest. |
| Stormcaller | Every 2 seconds, lightning strikes the nearest enemy within 5 tiles for 80% of attack damage as lightning damage, and applies Shock. | Every two seconds, lightning strikes an enemy near you. |
| Bitter Cold | Enemies that hit you are slowed by 50% for 2 seconds. | Any enemy that strikes you is chilled to half its speed for two seconds. |
| Deep Freeze | Hits on Frozen enemies knock them back 3 tiles. Enemies they slide into are Frozen. Does not affect Bosses. | Your hits send a frozen enemy sliding across the floor, and it freezes whatever it slides into. |
| Frost Warp | Warp Freezes enemies within 2.2 tiles of where you left. Does not affect Bosses. | Where you warp from, a burst of cold freezes the enemies near. |
| Rime | When an enemy dies on Frozen Ground, the Frozen Ground shatters and Freezes every enemy on the Frozen Ground. | When an enemy dies on the ice Frost leaves behind, the whole patch shatters and freezes every enemy on it. |
| Shatter | Frozen enemies take 100% more damage. On death, Frozen enemies slow enemies within 1.8 tiles by 40% for 2.5 seconds. | Frozen enemies take 100% increased damage; one that dies bursts, chilling those near. |
| Ball | Learn Ball, for TAP or HOLD: a comet that bursts on the first enemy hit, for 90% damage to enemies within 1.6 tiles. | Learn BALL: a comet that bursts on the first enemy it hits. Set it on TAP or HOLD (ATTACKS). |
| Beam | Learn Beam, for HOLD: a beam toward your finger for 2 seconds, hitting every enemy in its line every 0.2 seconds for 50% damage. | Learn BEAM: HOLD, and it burns toward your finger through all in its line. On HOLD (ATTACKS). |
| Spear | Learn Spear, for TAP or HOLD: a crystal lance that pierces every enemy in its line for 80% damage. | Learn SPEAR: a crystal lance through every enemy in its line. Set it on TAP or HOLD (ATTACKS). |
| Aura | TAP yourself: an Aura within 3.2 tiles for 6 seconds. 10 second cooldown. Pick one. Fire: enemies take 30% of attack damage as fire damage per second. Lightning: every 0.8 seconds, a bolt hits each enemy for 45% of attack damage. Frost: gain a Barrier of 25% of your maximum life; enemies are slowed by 50%. | AURA: TAP yourself. FIRE burns all near; LIGHTNING bolts them; FROST shields and chills. |
| Lasting Aura | Your Aura is always on. Frost's Barrier returns 10 seconds after breaking. | Your Aura stays on. |
| Ice Shell | Gain a Barrier of 20% of your maximum life. When your Barrier breaks, enemies within 2.2 tiles are Frozen for 2 seconds. 50% reduced duration on Elites. Does not affect Bosses. | +20% of your life as barrier. When your barrier breaks, nearby enemies are frozen for 2 seconds. |
| Warding Warp | Warp restores 25% of your Barrier. | Each Warp restores 25% of your barrier. |

## Warlock

| Talent | New text | Old text |
|---|---|---|
| Hunger | In Demon Form, each kill adds 3 seconds to Demon Form. | Every kill the demon makes puts two seconds back on its pact. |
| Terrible Roar | Demon Form's roar is 50% wider, Curses every enemy it hits, and makes them flee for 2 seconds. Bosses do not flee. | The change's roar curses everything it throws back, and they run from him for two seconds. |
| Feast | In Demon Form, each kill heals you for 10% of your maximum life. | Every kill the demon makes heals him a tenth of his life. |
| Bloodlust | In Demon Form, each kill gives Claw Rake 15% increased attack speed, up to 100%, until Demon Form ends. | Every kill makes the demon's rakes quicker, up to twice as quick, until it burns out. |
| Hellwave | Every 2nd Claw Rake sends a wave of hellfire 5 tiles ahead, through all enemies, for 120% damage. | Every third rake throws a wave of hellfire on ahead, through everything in its way. |
| Damned Souls | In Demon Form, each kill raises a burning soul that flies at the nearest enemy within 6 tiles for 150% of Claw Rake's damage, and Curses and Burns that enemy. | Every enemy the demon kills rises as a burning soul that flies into the nearest enemy, cursing it and setting it alight. |
| Branded | Hellfire Bolt Curses the enemies it hits. | Every Hellfire Bolt curses what it hits. |
| Hex Chain | A Hellfire Bolt that hits a Cursed enemy leaps to the next Cursed enemy within 4 tiles, up to 3 times, for 100% damage each, and Burns each. | A bolt that hits a cursed enemy leaps on to the next cursed one near it, up to three times, burning each. |
| Phantom Step | Smoke Step leaves a decoy where you stood for 2 seconds. Enemies within 5 tiles attack the decoy instead of you. | His Smoke Step leaves his shadow where he stood: for two seconds, the enemies go after it instead of him. |
| Withering | Cursed enemies have 50% reduced movement and action speed. | Cursed enemies move and strike at half speed. |
| Pyre | On death, Cursed enemies explode within 1.6 tiles for 100% damage. | A cursed enemy that dies bursts in hellfire, striking everything near it. |
| Bound Demon | When Demon Form ends, the demon tears free and fights beside you for 8 more seconds. | The demon no longer takes him over: it tears out and fights at his side until the pact runs dry, while he fights on as a man. |
| Blazing Arm | While your Pact is full and you are not in Demon Form, Hellfire Bolt explodes within 1.6 tiles for 25% damage, and Curses and Burns the enemies hit. | While his pact is full and he has not changed, his arm blazes: every Hellfire Bolt bursts, cursing and burning all near it. |
| Soul Debt | Each Cursed enemy that dies fills 16% of your Pact. | Every cursed enemy that dies fills a tenth of his pact. |
| Last Rites | When Demon Form ends, Damning goes off by itself around you. | As the demon burns out, Damning goes off by itself: every cursed or burning enemy near him pays all its burns at once. |
| Soul Ward | Each Cursed enemy that dies restores 10% of your Barrier, up to 150% of your Barrier. | Each cursed enemy that dies restores 10% of your barrier, overcharging it up to 150%. |
| Hellhide | In Demon Form, 100% more armour, and you cannot be knocked back. | In demon form: +100% armour and immune to knockback. |
| Embrace (not in the game yet) | In Demon Form, each kill fills your Pact to full. | As the demon, every kill fills the pact back to full: the demon lasts as long as you keep killing. |
| Devour (not in the game yet) | In Demon Form, Claw Rake kills enemies below 20% life at once, heals you for 5% of your maximum life and adds 2 seconds to Demon Form. Bosses take 200% more damage instead. | As the demon, your rake devours an enemy below 20% life: it dies at once, you heal 5% of your life and the pact gets 2 seconds back. A boss takes triple damage instead. |
| Soul Link (not in the game yet) | 25% of the damage you deal to a Cursed enemy is dealt to every other Cursed enemy. | Cursed enemies are linked: 25% of the damage you deal to one is dealt to every other cursed enemy. |

## Tinkerer

| Talent | New text | Old text |
|---|---|---|
| Bombs Away | Landing from Blast Jump sets off a second bomb where you land, for 100% damage. | As she comes down from her Blast Jump, a second bomb goes off where she lands. |
| Fortune | 1% more damage for every 100 gold you carry. | She hits harder the more gold she carries: 1% of her gold, as a percent. 1,000 gold, 10% more. |
| Cluster Bombs | Bombs burst into 3 small bombs that bounce up to 1.5 tiles and burst for 35% damage each. | Every bomb bursts into three little ones that bounce out and burst again. |
| Tar | Bombs leave Tar for 3 seconds. Tar: Enemies within Tar are slowed by 80%. | Her bombs leave a puddle of tar for three seconds: whatever walks in it is slowed to a crawl. |
| Mad Mixture | Each bomb also applies Burn, Chill or Poison, at random. | Every bomb carries a brew at random, burning, freezing or poisoning, on top of its own words. |
| Contraption | TAP becomes Contraption: set down a mortar that throws bombs at nearby enemies for 55% damage. Up to 3 at once. Pick one: Bombs (grows with Dexterity) or Energy Bolts (grows with Intelligence). Contraption or Coin Toss: only one. | Her TAP sets down a Contraption in place of the Bomb Toss, three at once. It fires her pick: little bombs (Dexterity) or energy bolts (Int). (Contraption or Coin Toss: only one.) |
| Alchemy | Enemies killed by your bombs always drop gold. | An enemy her bombs kill always drops gold. |
| The Big One | Every 5th bomb is 200% wider, knocks enemies back 0.8 tiles and stuns them for 1.2 seconds. 50% reduced duration on Elites. Does not affect Bosses. | Every fifth bomb is a big one: it bursts three times as wide and knocks everything down. |
| Lightning Rod | After the Golem's big shot, enemies within 4 tiles of the Golem attack the Golem instead of you for 3 seconds. | For three seconds after its big shot, every enemy near the Golem goes after it instead of her. |
| Shrapnel | The Golem's shots explode within 1.4 tiles for 60% damage. | The Golem's shots burst where they land, striking everything near. |
| Gun Arm | The Golem's cannon becomes a Tesla Coil that zaps the nearest enemy. HOLD to charge a beam. | Her Golem's cannon becomes a tesla coil, zapping the nearest enemy. HOLD to charge a beam. |
| Mark II | You can have 2 Golems at once. | She can whistle out a second Golem: two at once. |
| Prospector | The Golem's big shot digs up 4 piles of gold where the shot lands. | Every big shot of the Golem's digs up a handful of gold where it lands. |
| Overdrive | Your whistle gives your Golems 100% increased movement and attack speed for 5 seconds. | Her whistle sends the Golem into overdrive for five seconds: it moves and strikes twice as fast. |
| Growth Serum | A bomb bursting beside your Golem makes the Golem 100% bigger, and deal 100% more damage, for 5 seconds. | A bomb of hers that bursts by her Golem makes it grow: twice as big and twice as strong for five seconds. |
| Bodyguard | While your Golem is within 3 tiles, the Golem takes 50% of the damage you would take. | While your Golem is close to you, it takes 50% of the damage meant for you. |
| Smoke Screen | Blast Jump leaves a smoke cloud for 3 seconds. Inside the smoke cloud, at least 50% dodge chance. | Blast Jump leaves a smoke cloud for 3 seconds. While inside the smoke cloud: at least 50% dodge chance. |
| Tesla Fence (not in the game yet) | Every 0.5 seconds, lightning strikes enemies on the line between 2 Contraptions up to 7 tiles apart, for 50% damage. | Lightning arcs between your Contraptions, striking every enemy that crosses the line between two of them. |
| Coin Toss (not in the game yet) | TAP throws 5 gold coins in a fan instead of a bomb, for 45% damage each. Each coin costs 1 gold. Coins deal 100% more damage for every 1,000 gold you carry, up to 200% more. Contraption or Coin Toss: only one. | Your TAP throws a fan of 5 gold coins instead of a bomb, each costing 1 gold. Coins hit harder the more gold you carry: +100% per 1,000 gold, up to +200%. (Contraption or Coin Toss: only one.) |

## Brawler

| Talent | New text | Old text |
|---|---|---|
| Stiff Jab | Jab interrupts the enemy's attack. Does not affect Bosses. | His jab breaks off whatever an enemy is winding up: it has to start again. |
| Viper Jab | Jab deals 60% of attack damage as poison damage over 4 seconds. | His jab poisons whatever it hits. |
| Guard Up | Between punches, take 50% less damage from the front. After you dodge a hit, your next punch deals 100% more damage. | Fists up between punches: 50% less damage from the front. Dodge a hit: your next punch deals +100% damage. |
| Knockdown | The 3rd punch of a combo applies Stagger. Does not affect Bosses. | The third punch of a combo knocks everything it hits off its feet: down for two seconds. |
| Launcher | Flying Uppercut launches the enemies in its cone. Hits on launched enemies deal 100% more damage. | His flying uppercut throws up everything in its cone; while they hang in the air, his blows on them land twice as hard. |
| Light Feet | Your jump's cooldown is 33% shorter. | His jump comes back a third sooner: two fire globes in a combo, more often. |
| Fire Starter | Landing from a dodge jump, your next TAP or HOLD is a fire move and spends no jump. | Landing from a dodge jump, his next TAP or HOLD comes out in fire, the uppercut or the spin kick, and spends no jump. |
| Stoke | Each fire move that lands reduces your jump's cooldown by 2 seconds. | Each fire move that lands takes two seconds off his jump's wait. |
| Hang Time | You cannot be hurt in the air, through every jump and fire move. | In the air nothing touches him: through every jump and every fire move, from take-off to landing. |
| The Full Set | A combo with a punch, a kick and a fire globe in it ends in a finisher: its last hit deals 200% more damage and throws enemies back. | A combo locked with a punch, a kick and a fire globe in it ends in a finisher: its last blow lands three times as hard and throws them. |
| Switch Kick | HOLD right after TAP is a Switch Kick: Round Kick with a 50% shorter wind-up. | A HOLD straight after a TAP is a switch kick: his round kick with half its wind-up. |
| Long Legs | Kicks reach 1 tile farther. | His kicks reach a tile further: 3½ tiles; the push kick and the spinning jump kick 4½. |
| Wall Slam | An enemy your kick drives into a wall or another enemy is Staggered. Does not affect Bosses. | An enemy his kick drives into a wall, or into another enemy, is stunned for two seconds. |
| Aftershock | Kicks that land Stagger every enemy within 1.5 tiles of the enemy kicked. | Every kick that lands sends a ring of force through the floor round the one he kicked: everything within a tile and a half of it falls. |
| Thunder Knee | Flying Knee and Spinning Jump Kick arc lightning to the 3 nearest enemies within 3.5 tiles of each enemy hit, for 50% damage, and Stagger them. | His flying knee and spinning jump kick crack with lightning: it jumps on to three more enemies near each one they hit, and stuns them. |
