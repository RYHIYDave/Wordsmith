# EVERY ATTACK ITS OWN NAME, AND WORDS THAT MAKE A PROPER PHRASE WITH IT

Branch `feat/attack-names`, from main 4d9ff58d0. Effort: medium. Only what is READ changes: no id, no number, no rule.
His words, 27 Dec 2026: “The names of some new attacks don't fit our style.  Any "the" needs to go. All attacks need to have a unique name.  And the words attached to them need to make a proper descriptive
phrase.  "Flame Strike" sounds good but "Flame The Gunslinger's Dance" is stupid”; to the list of names: “Keep Reap.  The rest are good”, “Yes, all good (Recommended)” twice, and “It would really sound better as
flaming axefall.  See if those changes can be made.  Besides that note they’re all good”; asked for one form a word: “Well I’d rather have flame strike than flaming strike so I think it’s situational.”

## 1. The names (his yes)
| hero | was | is |
|---|---|---|
| Necromancer | Reap / Bone Burst / The Harvest | Reap / Boneburst / Harvest |
| Assassin | Stab / The Last One / Juggling | Stab / Deathblow / Dagger Storm |
| Cannoneer | Cannon Shot / Powder Barrel / The Big One | Cannonball / Barrel / Broadside |
| Gladiator | Thrust / The Finish / The Discus; with two swords Over Their Heads | Thrust / Showstopper / Discus; Somersault |
| Cleric | Flail / Ward / Judgement | the same |
| Gunslinger | Shot / The Fan / The Gunslinger's Dance | Quickdraw / Scattershot / Dance |
| Ranger | Shot / Volley / Power Draw | Shot / Volley / Longshot |
| Warrior, axe | Leaping Chop | Axefall |
| Brawler | Hundred Fists | Fist Flurry |
| Demon | Damning | Damnation |
| Tinkerer | Tesla Fence | Fence |
Everything else keeps its name. (heroes/six.gd, heroes/demon.gd, heroes/big/*.gd in capitals, heroes/tinkerer_builds.gd, assets/words/words.json; the Cannoneer's talent Broadside gets another name: Three in a Row.)
Print every name that can ever stand on an attack, all twelve heroes, all weapons, all talents that swap one: no two alike, none with "The". If two are, or one reads badly, propose a name in the report.
WHEREVER A NAME IS SPOKEN OF it follows: talents, cards, uniques, class words and class melds, lessons, the Lexicon, the heroes' own pages, lines. In those sentences too the attack stands without "The" ("Showstopper heals you
for ..."), as the old heroes' texts have it. Talents of the new heroes named "The ...": The Butt → Gun Butt, The Long Circle → Long Circle, The Hook → Hook, The Seventh → Seventh Shot; the Brawler's The Hat Trick → Hat Trick.

## 2. The words in front
A word in front has up to three forms, and each attack says which it takes. ONE table in one new script, asked by the ONE function that puts a name together (words.gd resolve and whoever builds the line in its colours: the bar at
the foot, ATTACKS, the cards, the big name across the screen, the lessons). The word's colour stays on its own part of the name.
| word | SHORT | LONG | THING |
|---|---|---|---|
| fire | Flame | Flaming | Flaming |
| frost | Frost | Freezing | Frozen |
| poison | Poison | Venomous | Poison |
| power | Power | Powerful | Power |
| lightning | Lightning | Lightning | Lightning |
SHORT: Strike, Whirl, Lunge, Cleave, Smash, Shot, Snipe, Trap, Snare, Spear, Ball, Orb, Wave, Beam, Punch, Kick, Stab, Thrust, Dance, Ward, Fence, Turret, Golem, and the tosses. ("Flame Strike", "Frost Orb", "Poison Stab", "Power Kick")
LONG: Whirlwind, Axe Throw, Axefall, Earthquake, Bull Rush, Volley, Barrage, Longshot, Fist Flurry, Dagger Storm, Deathblow, Showstopper, Somersault, Quickdraw, Scattershot, Broadside, Reap, Boneburst, Harvest, Judgement, Claw Rake,
Damnation, Hellgate, Salvo. ("Flaming Axefall", "Freezing Whirlwind", "Venomous Volley", "Powerful Showstopper")
THING: Cannonball, Barrel, Discus, Flail. ("Flaming Barrel", "Frozen Cannonball", "Poison Barrel", "Power Discus")
What is not named here: by its sound, one beat = SHORT, more = LONG, something one could pick up = THING.
MELDS in front, by the same ear: Eruption → Erupting; Thunder (SHORT), Thundering (LONG); Blight, Blighted; Scald → Scalding; Frostbite, Frostbitten; Demolition, Demolishing; Shatter → Shattering; Chain Reaction → Chaining;
Rupture → Rupturing; Siphon → Siphoning; Rime → Icebound; Avalanche, Wildfire, Hailstorm, Powderkeg and those that already describe (Fuming, Contagious, Cauterizing, Forking, Shivering, Sundering, Fervent, Imploding) stay. The other
melds (melds52.json, class_melds.json, vmelds.json, class_words.json) get a describing form wherever theirs is a bare noun that sounds wrong before an attack.
Behind, nothing changes ("Axefall of Venom"). Two words in front: "Heavy Flaming Axefall", "Swift Flame Strike". The shaping words describe already and stay.

## Checks
A table of every attack with each of the five words in front, with each meld in front, and with two words in front, written to docs/audit/2026-12-27/names/table.txt: read it aloud line by line; what one would not say is mended in the table.
`--only=textroom` on its four screens (longer names on the bar, on ATTACKS, on the cards): 0 faults, no letter shrunk. A search for every old name in everything that is shown: none left. The checks that expect old names are brought along.
All scripts load. Report: a commit whose message begins THE NAMES: DONE; what is weak; then one short message to the dispatcher. It goes out without pictures: names are his yes already.
