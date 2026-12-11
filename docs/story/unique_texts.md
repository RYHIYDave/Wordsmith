# The unique item texts, rewritten in the new style

The Story chat's record for the queue card `rewrite-the-unique-item-texts-in-the-new-style`. His pick, 10 Dec 2026: "Unique
item texts". Taken from release/10-dec (godot/assets/loot/items.json uniques.pieces[].does, as inventory.gd does_of shows them).
ALL SET BY HIM, 11 Dec 2026: the four groups, each "All good (Recommended)". Three put right to match what the game does, at his
word, 11 Dec 2026: “Okay make the necessary changes to the uniques in question”: the Drowned Arm Stuns (not Stagger), the Packstrap
gives Guarding's shield (not the Barrier), Workhardened gives more armour (a multiplier, not increased).

42 uniques have no text (their power is plain stats): nothing to rewrite.

FOR BUILD: the numbers in the texts are each piece's own roll (uniques.gd, its uroll): build each new text with the piece's own
rolled number in place of the one shown here, the way the old text is built. Where a text is set elsewhere, set it there:
heroes/tinkerer_builds.gd DOES (Tarwrench, The Foreman's Wrench), heroes/brawler3.gd LAST_ROUND and brawler4.gd CARDS
(the Brawler's pieces), inventory.gd REWORDED (drop the Warden's Keys line: the new text says it).

| Unique (id) | New text | Old text |
|---|---|---|
| Two-Faced Mask (`twofacedmask`) | The first word in front of your TAP attack also works as if set behind it. | The first word in front of your tap attack also works as if set behind it. |
| The Censor's Seal (`censorsseal`) | 56% increased effect of words on your TAP attack. | The words on your tap attack are 56% stronger. |
| The Quill's Band (`quillsband`) | 43% increased effect of words on your HOLD attack. | The words on your hold attack are 43% stronger. |
| Polyglot's Mantle (`polyglotsmantle`) | Each attack can carry 2 damage words on a side, each at full effect. | Every attack takes two damage words on a side, each with its full effect. |
| The Long Echo (`longecho`) | All attacks have LASTING. Uses no slot. | Adds LASTING to every attack. No slot used. |
| The Third Word (`thirdword`) | A third word slot in front of your TAP attack. | A third word slot in front of your tap attack. |
| Broken Shackles (`brokenshackles`) | Your SWIPE move has no cooldown. | Your swipe move has no cooldown. |
| Bloodprice (`bloodprice`) | On drinking a flask, deal 71% more damage for 5.1 seconds. Kills still refill flasks. | Drinking a flask makes you hit 71% harder for 5.1 seconds. Kills still refill them. |
| Open Palm (`freehand`) | With a wand or tome and no focus: 17% increased attack speed, 55% increased critical damage. | With a wand or a tome and no focus beside it: +17% Attack Speed, +55% Critical Damage. |
| Millstone (`millstone`) | Whirlwind has no time limit: you spin for as long as you HOLD. | Whirlwind has no time limit: you spin for as long as you hold. |
| Rainwalker (`rainwalker`) | Volley rains around you and moves with you. | Volley rains around you, and moves with you. |
| The Shepherd's Crook (`shepherdscrook`) | Orb follows you. | The Orb follows you. |
| The Second Whistle (`secondwhistle`) | +1 Golem, at full strength. | One more Golem, at full strength. |
| The Last Round (`lastround`) | SWIPE with 3 globes lit: your flying blow spends no jump. | Swipe with 3 globes lit: your flying blow costs no jump. |
| The Headsman's Hood (`headsmanshood`) | Your TAP attack has CULLING in front. Uses no slot. | Adds CULLING in front of your tap attack. No slot used. |
| The Fleshmancer's Brand (`fleshmancersbrand`) | On kill, an Elite rises and fights for you for 16.2 seconds. Up to 1 at a time. | An elite you kill rises and fights for you for 16.2 seconds. One at a time. |
| The Cantor's Echo (`cantorsecho`) | Your HOLD attack has TWIN behind. Uses no slot. | Adds TWIN behind your hold attack. No slot used. |
| The Drowned Arm (`drownedarm`) | Every 3 seconds, a tentacle slams the enemy you are fighting for 222% of attack damage and Stuns it. | Every 3 seconds a tentacle bursts up under the enemy you are fighting and slams it for 222% of your hit, stunning it for a moment. |
| The Crier's Hush (`criershush`) | Monsters within 2.5 tiles have their words turned off. Does not affect Bosses. | A monster standing close to you has its words darkened: they do nothing. |
| The King's Knot (`kingsknot`) | On killing a monster that carries a word, your TAP attack carries that word for 5.2 seconds. | Kill a monster that carries a word: your tap attack carries it too for 5.2 seconds. |
| The Physician's Coat (`physicianscoat`) | Every 12 hits on Elites and Bosses refill 1 flask. | Flasks refill from the hits you land on elites and bosses: one for every 12. |
| The Queen's Glass (`queensglass`) | Your TAP attack has MIRRORING in front. Uses no slot. | Adds MIRRORING in front of your tap attack. No slot used. |
| The Warden's Keys (`wardenskeys`) | Sealed word doors open without their word. Chests drop more loot. | Every sealed word door opens to you without its word. Chests drop more loot. |
| The Amalgam's Heart (`amalgamsheart`) | When the 2 words in front of your TAP attack can be melded, the attack also gets their meld. No melding, no runedust spent. | When the two words in front of your tap attack can be melded, it gets their meld as well. No melding, no runedust. |
| The Half-Carved Hand (`halfcarvedhand`) | Below 50% life, 33% increased attack speed and 18% increased movement speed. | Below half life you attack 33% faster and move 18% faster. |
| The Queen's Talons (`queenstalons`) | On critical hit, a bird dives on the nearest enemy for 64% of attack damage. | Each critical hit calls one of her birds: it dives on the nearest enemy for 64% of your hit. |
| The Hollow Crown (`hollowcrown`) | Your SWIPE move has BINDING behind: leaves a Snare where you dodge from. Uses no slot. | Adds BINDING behind your swipe move: a snare left where you dodge from. No slot used. |
| Nettleweave (`nettleshirt`) | For every 2.5 seconds you are not hit, 9% increased effect of your words, up to 47%. | Her Vow: your words grow 9% stronger for every 2.5 seconds you go unhit, up to 47%. |
| Light Feet (`dancingshoes`) | You cannot be slowed or held in place. | Nothing can slow you or hold you in place. |
| The Clockwork Songbird (`clockworksongbird`) | While on full life, 57% increased effect of your words. | While your life is full the bird sings, and your words are 57% stronger. |
| The Moth's Wing (`mothswing`) | Take 26% less damage from hits. | You take 26% less damage from every hit. |
| The Dog-Eared Page (`dogearedpage`) | All your word slots are open, whatever your level. | All your word slots are open, whatever your level. |
| The Ghostwriter (`ghostwriter`) | Your SWIPE move also carries every word on your TAP attack. | Your swipe move also carries every word set on your tap attack. |
| The Miser's Purse (`miserspurse`) | 9% more damage for every 1,000 gold you carry. | The more gold you carry, the harder you hit: 9% for every 1,000. |
| The Alloy Band (`alloyband`) | 59% increased effect of melded words in your attacks. | Melded words set in your attacks are 59% stronger. |
| The Long Odds (`longodds`) | Deal 37% more damage to Elites and Bosses. | You hit elites and bosses 37% harder. |
| Menhir (`standingstone`) | While standing still, take 38% less damage, and you cannot be knocked back. | While you stand still you take 38% less damage and nothing can shove you. |
| Windcutter (`windcutter`) | Every 3rd Strike in a row sends a blade of wind ahead that pierces every enemy in its line, for 135% of the Strike's damage. | Every third Strike in a row sends a blade of wind on ahead, through everything in its line, for 135% of the Strike. |
| Undertow (`undertow`) | Your HOLD attack has PULLING in front: Whirlwind pulls in the enemies it hits. Uses no slot. | Adds PULLING in front of your hold attack: Whirlwind drags in what it cuts. No slot used. |
| Pirouette (`pivot`) | Lunge ends with a free spin of Whirlwind where you land. | Lunge ends in a free turn of Whirlwind where you land. |
| Crowdbreaker (`press`) | 7% more damage for each enemy within 3 tiles, up to 42%. | You hit 7% harder for each enemy close round you, up to 42%. |
| Threefold (`fan`) | Shot fires 3 arrows in a fan. | Each Shot looses three arrows in a fan. |
| The Poacher's Bow (`poachersbow`) | Volley leaves a trap where it lands. | Where a Volley falls, it leaves one of your traps. |
| The Pack Collar (`packcollar`) | +1 companion, at full strength: a second pick from the same list. | One more companion, at full strength: a second pick from the same list. |
| The Hair Trigger (`hairtrigger`) | Your arrows set off traps they pass over at once, for 100% more damage. | An arrow of yours that crosses one of your traps sets it off at once, twice as hard. |
| Ebb and Flow (`tide`) | Wave returns to you, passing through every enemy again for 57% damage. | The Wave comes back: it turns and passes through everything again on its way home, for 57%. |
| Resonance (`tuningstaff`) | A Wave passing through your Orb makes the Orb pulse at once, for 100% more damage. | A Wave that passes through your Orb makes it pulse at once, twice as hard. |
| Prismheart (`prism`) | Fire, frost and lightning damage each count as all three: Burning enemies are also Chilled and Shocked. | Fire, frost and lightning each count as all three: what burns is chilled and shocked too. |
| Shortcut (`shortway`) | Warp again within 2.1 seconds to return to where you started. | Warp again within 2.1 seconds to snap back to where you started. |
| The Ledger of Debts (`ledgerofdebts`) | Hellfire Bolt deals 9% more damage for each Cursed enemy within 6 tiles, up to 108%. | The Hellfire Bolt hits 9% harder for every cursed enemy near you, up to 108%. |
| The Restless Tome (`restlesstome`) | Your tome circles around you, applying hellfire to enemies it touches. | The tome leaves your hand and swirls around you. It puts hellfire on any enemy it touches. |
| The Burning Verse (`burningverse`) | Burns you cause on Cursed enemies never end. | A burn you cause on a cursed enemy never goes out. |
| The Unsigned Pact (`unsignedpact`) | Demon Form does not end when your Pact runs out: it lasts as long as you can pay. | The demon does not burn out. When the pact runs dry it stays, for as long as you can pay. |
| The Cloven Boots (`clovenboots`) | In Demon Form, Smoke Step has no cooldown. | While the demon has you, Smoke Step has no cooldown. |
| Tarwrench (`stickywrench`) | Bombs stick to what they hit and burst a moment later, 100% wider. | Bombs stick to what they hit and burst a moment later, twice as wide. |
| The Foreman's Wrench (`foremanswrench`) | When you toss a bomb, each of your Golems throws one too. | Whenever you toss a bomb, each of your Golems lobs one as well. |
| The Tow Line (`towline`) | Your Golem rides Blast Jump with you and lands with a ground pound. | The Golem rides the Blast Jump with you and lands with a ground pound. |
| The Company Scrip (`companyscrip`) | Whistle and Blast Jump have no cooldown. | The whistle and the Blast Jump have no cooldown. |
| The Fourth Globe (`fourthglobe`) | Combos hold 4 globes: the 4th punch is the Spinning Elbow, the 4th kick the Jumping Knee. | Your combos hold four globes: the fourth punch is the spinning elbow, the fourth kick the jumping knee. |
| Hot Streak (`winningstreak`) | Each combo you finish gives 6% more damage, up to 60%. | Every combo you finish makes your blows hit 6% harder, up to 60%. |
| Springheel (`sprungheels`) | You can jump again in the air. | You can jump again in the air: a second jump before you land. |
| Return to Sender (`receipt`) | When hit from the front, answer at once with a free punch. | A blow you take from in front is answered at once with a free punch. |
| Gyre (`gyre`) | Axe Throw stops at the end of its flight and spins for 3.4 seconds, hitting every enemy around the axe, then falls. Up to 2 spinning at once; a new throw replaces the oldest. | Your thrown axe stops at the end of its flight and spins there for 3.4 seconds, cutting everything round it, then falls. Two can spin at once; another throw takes the place of the oldest. |
| Red Tithe (`redtithe`) | On death, a Bleeding enemy makes the nearest other enemy Bleed. With Rend, one Cleave can make a whole room Bleed. | An enemy that dies bleeding throws its blood to the nearest other, which starts bleeding too. With Rend, one Cleave can bleed a whole room. |
| Widowfall (`widowfall`) | Leaping Chop lands with a Cleave all around you, and every enemy hit Bleeds. With Headlong, each kill sends you leaping again. | Leaping Chop lands with a Cleave all round you, and every enemy it hits bleeds. With Headlong, each kill sends you leaping again. |
| Death Knell (`deathknell`) | Enemies your hammer stuns ring like a bell. Hitting a ringing enemy releases a Shockwave that stuns every enemy around the ringing enemy, and those ring too. | Every enemy your hammer stuns rings like a bell. Strike a ringing one and it peals: a shockwave stuns everything round it, and those ring too. |
| Deadweight (`deadweight`) | Each Smash in a row deals 14% more damage than the last. The 5th lands as an Earthquake, and the count starts over. The count drains when you stop swinging. | The hammer grows heavier with every Smash in a row: each hits 14% harder than the last. The fifth lands as an Earthquake of its own, and the weight starts over. Stop swinging and it drains away. |
| Starbreaker (`starbreaker`) | Earthquake calls down a meteor that lands as the hammer hits and leaves Burning Ground. With Tremors, the meteor shakes 3 times. | Earthquake pulls a meteor down out of the sky: it lands as the hammer hits, and sets the floor burning. With Tremors, it shakes three times. |
| The Kindling Rod (`kindlingrod`) | All damage is fire damage. Deals no other type of damage. | Every hit is fire. Can deal no other type of damage. |
| The Rot Axe (`rotaxe`) | Deals no physical damage. Hits deal 129% of their damage as poison damage over 4 seconds instead. Poison stacks. | Deals no physical damage. Its hits poison for 129% of their damage instead, over 4 seconds; poison stacks. |
| The Packstrap (`packstrap`) | Always have Guarding's shield, 11% of your maximum life. When broken, the shield returns after 3.9 seconds without taking damage. | You always have Guarding's shield: 11% of your life. Broken, it comes back after 3.9 seconds without taking damage. |
| The Sure Thing (`surething`) | All hits are critical hits. | Every hit is a critical hit. |
| The Last Word (`lastword`) | 42% increased effect of words on your TAP and HOLD attacks. | Every word on your tap and hold attacks is 42% stronger. |
| Anvilheart (`anvilheart`) | Armour also applies to fire, frost and lightning damage, at 55% effect. | Your armour works against Flame, Frost and Lightning too, at 55% of its strength. |
| Burr (`theburr`) | Enemies that hit you take damage equal to 34% of your armour. | An enemy that strikes you takes 34% of your armour as damage. |
| Ballast (`ballast`) | 5% more damage for every 100 armour, up to 40%. | You hit 5% harder for every 100 armour, up to 40%. |
| The Unbowed (`unbowed`) | No hit can take more than 31% of your maximum life. | No blow takes more than 31% of your life. |
| Workhardened (`workhardened`) | When hit, gain 11% more armour for 5 seconds. Stacks up to 5 times. | Each blow you take hardens you: +11% armour for 5 seconds, up to 5 times. |
| Quickglass (`quickglass`) | Your Barrier starts to refill 1.4 seconds after a hit, instead of 3. | Your barrier begins to fill 1.4 seconds after a hit, not 3. |
| Decanter (`decanter`) | Drinking a flask fills your Barrier. | Drinking a flask fills your barrier. |
| Shatterglass (`shatterglass`) | When your Barrier breaks, deal damage equal to 115% of your maximum Barrier to enemies within 2.6 tiles. | When your barrier breaks it bursts, striking everything near you for 115% of your full barrier. |
| Halo (`halo`) | While your Barrier is full, deal 26% more damage. | While your barrier is full you hit 26% harder. |
| Glazier's Ring (`glaziersring`) | Armour on your gear becomes Barrier instead: 1.5 Barrier per point of armour. | All the armour on your gear is barrier instead: 1.5 barrier for each point. |
| Feint (`feint`) | After you dodge a hit, deal 35% more damage for 3 seconds. | After you dodge a blow you hit 35% harder for 3 seconds. |
| Afterimage (`afterimage`) | After you dodge a hit, 30% increased movement speed and +90 dodge for 2.8 seconds. | After you dodge a blow you are 30% faster for 2.8 seconds. |
| Featherweight (`featherweight`) | 51% more dodge. | Your dodge is 51% more. |
| Close Call (`closecall`) | When you dodge a hit, heal for 3.2% of your maximum life. | Each blow you dodge heals you for 3.2% of your life. |
| Slipstream (`tailwind`) | Gain 3.4 dodge for each 1% of movement speed. | Your movement speed is dodge too: 3.4 for each 1%. |
| Icicle (`icicle`) | All damage is frost damage. Deals no other type of damage. | Every hit is frost. Can deal no other type of damage. |
