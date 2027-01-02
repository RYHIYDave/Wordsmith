# A few different builds with each hero: are they really different? (lane: design; a test, nothing in the game changes)

The owner: “review a few differnt build types with each hero and double check build diversity can be achieved”; “I'm wondering if, given what current options we have for heroes, melds, talents, and gear, one warrior
would be THAT different from another warrior.  Do we have enough permeations to actually get serious build diversity within a single hero?”; “We have the melds with power that all scale with strength so while
flame might not be good for a warrior, Eruption would be.” A build driven to the end may be wild: his word is that this is the fun of it.

Base: join/heroes-two 261cd58e9110c3c592c7aaccfbc383cb3e5907c3, all new heroes awake (`--heroesfirst=1`) and the six new words with their melds on (`--herowords=1`): the game of next week. Your branch: audit/builds.

## 1. THE BUILDS
For each of the twelve heroes FOUR, as different as the game allows, each with a name a player would give it and one sentence how it plays. Each is a real one, reachable by play: ten talent points at most (one every 5 hero
levels), word slots as they open (front at 1 and 15, behind at 4 and 20), gear and uniques as they drop, attributes 5 a hero level. At least one of the four rests on the hold or the swipe and hold, not on the tap; at least one lives by something
else than harm (holding, slowing, pulling, allies, life). Warrior, Gladiator and whoever has weapons to choose from: across the weapons. The Warrior's include the Power melds (Eruption, Avalanche, Thunder, Blight).
Read the whole talent tree, the melds and the uniques of each hero first: what is there that nobody would think of?

## 2. THE MEASURE
At hero levels 10, 20 and 50, in the real game, headless, the same seeds: one sturdy enemy, a crowd of twelve, a boss (life and blows of a floor fitting the level). Harm a second in each; how long the hero lives, standing in it as a player
would; and THE SECOND HALF OF THE QUESTION: does it PLAY differently? Count it: share of harm from tap, hold, swipe and hold, burns and clouds, allies; taps a minute; how far from his foes he stands; how often he moves; how long foes are
held or slowed. Two builds of one hero with the same picture of shares are ONE build, however their words are called. What exists: godot/scripts/check_wbuilds.gd, check_bbuilds.gd, check_tbuilds.gd, check_real_hero.gd, check_heroes6_strength.gd, tools/real_hero.sh, tools/hands.sh.
Use them or make one check for all twelve. Runs in parallel as the machine allows; no run without a screen where none is needed.

## 3. WHAT COMES OUT
docs/audit/2027-01-02/builds/ on your branch:
- `numbers.json` and `report.md` (at most two screens): for each hero a line: REAL CHOICES / TWO THAT MATTER / ONE WAY ONLY, and why.
- what nobody would pick because it is too weak (talents, words, melds, uniques), and what is so strong that nothing else is worth it: names and numbers, the ten worst of each.
- THE LIST TO TAP: at most ten changes that would give the most difference for the least work, strongest first; each one line in plain words with what it does today and what it would do, no game-mechanic talk. They may change what a
  talent DOES, not only its number. None may touch another hero's hook, and no new ground slams or leaps.
- `page.html`: one page for a phone held sideways, for the owner, who reads no reports: for each hero his picture (the game's card figure) and his four builds as four short cards: name, one sentence, three bars (one enemy, crowd, boss) on one scale for all
  heroes, and a plain mark for “plays differently” or “only hits harder”. Dark, calm, in the game's own menu colours; no walls of text; words of the game only (floor, hero level, meld, talent, metres). One self-made file, pictures inside it.
Change NOTHING in the game's rules on this branch.

## How
Alone, no helpers, lean, no films. Push only to your own branch, no pull request. Commit messages in plain words with numbers, no model names, nothing about the owner's person, his usage or his plans for prices. One message when it is done, short: the
sha, the three findings that matter most, what is weak. Near 300k tokens of context: push what you have, say so, stop.
