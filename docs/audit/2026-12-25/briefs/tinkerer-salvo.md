# THE TINKERER'S SALVO, REBUILT: SHE WALKS, SHE PAINTS THEM RED, HER CLOCKWORK DRAGONS HUNT

THE OWNER (25 December, to her film eec5046aa): "The tinkerer is good but the swipe and hold.  The rockets look flat and the laser and targeting needs to be more interactive.  Like a red target on enemies locked onto.  And she needs to be able to be move during the laser phase"

And a minute later: "And can we fantasy up the rockets?  They're just like straight up missiles"

THE ANSWER TO THAT (told to him): THEY ARE NO MISSILES ANY MORE. THEY ARE LITTLE CLOCKWORK DRAGONS. She builds them as she builds her roller. Eight of them sleep in the rack on her back; every red target wakes one: its cap flips up, a small iron head comes out, looks where the target is, its eyes light up cyan. Let go, and they fly, each after its own enemy, and blow up when they bite. Wherever this page says "rocket", read "dragon".

So she herself, her tap, hold, roll, turrets, roller and wrench are DONE: not touched. Her swipe and hold, SALVO, is made anew: three things he named, each to be felt within a second of playing.

Base: df6a6995d487cfe8ad7c6c34d01392ba9a0abfcb (art/hero-films; the Cannoneer who walks as he loads, his yes to that idea, is in it). Branch: art/tinkerer-salvo. Pictures of today: docs/audit/2026-12-25/briefs/tk/ (salvo_today.jpg, a strip of five pictures a second out of her film).

## WHAT IS WRONG TODAY (read in code and seen in the film)
heroes/big/tinkerer.gd: a pale thin line, a thin cyan ring at a marked foe's feet, four marks, 0.25 s each, she may walk at 40% but nobody notices. The rocket is one flat lozenge turned 32 ways, its flame a flat orange rag, no smoke, no shade, no height. One plays it blind: aim somewhere, wait, let go.

## WHAT THE PLAYER DOES
1. SWIPE AND HOLD. The rack swings up over her shoulders (her painted lists stay: big_in, big_to2..4, big_walk..., the banks that open). She WALKS wherever the left thumb says, at 70 of 100 of her pace, forward, sideways, backward, while she faces where the right thumb aims; the same way the Cannoneer walks as he loads (heroes/big/cannoneer.gd, cannoneer_look.gd, aimed_move.gd: take his solution). Legs walk the way she goes, body and goggles look down the laser.
2. THE LASER IS IN HER HAND. The right thumb swings it round her at once, no lag. It is hers, cyan: a hot thin core in a soft haze that shivers a little, dust glinting in it, and it ENDS on what it meets: a bright spot that crawls over chests, shields, walls, crates, and throws a little light there. It no longer runs through people.
3. THE RED TARGET. Whoever the spot touches is LOCKED: four red corners fly in from outside, turn a quarter and snap shut on his body with a click, a red dot in the middle. It sits on his BODY, a little larger than he is, always drawn over the crowd, goes with him wherever he goes, and is seen at once on a phone, in a heap too, on sand, on dark stone, on a red cap. RED is the owner's word: a clear signal red with a pale hot edge and a dark seam, no pink, no gold. (The rule of the colours stays: her light is cyan; the red sits on the enemy because he is as good as dead.)
   - EIGHT locks (four today). A lock on a new foe takes a tenth of a second, so one sweep across a pack goes tick-tick-tick-tick; the next lock on the SAME foe a quarter of a second.
   - A small foe takes one, a big one two or three, a boss all eight, and each further target finds ANOTHER PLACE on a big body: head, shoulder, hand, belly. A boss with eight red targets on him from horn to foot is the picture of this move.
   - One hears it: each lock a click a step higher than the last, the eighth a short full tone. One sees it on her: a cap of the rack flips open a lock. If the game can make the phone buzz (look for it), a tick a lock.
4. LET GO. She plants both feet for a blink, and the rockets leave the rack one after another, a hand's breadth of time apart, each with its own kick: up out of the rack on a puff, it hangs a hair, throws its wings open, its fire lights, it tips over and goes for ITS target along its own path, high, wide, low between legs, round a pillar. A target that runs is followed. A target that has died meanwhile hands its rocket to the nearest foe who lives. As a rocket comes in its red corners close and blink; the hit breaks them to splinters.
   No lock at all: one rocket straight down the laser, as today. By itself after 5 s.
5. She walks again as the last rocket is out; the hits come while she is already on her way.

## NUMBERS
The wait of 15 s, the blast's throw to all sides (burst_from), her roller's and turrets' share, TWIN, OF ECHOES, CLUSTER ROCKETS, Bombs Away / Drop In stay what they are in worth. Find the harm a rocket so that (a) in a pack of twelve of the floor's ordinary folk the eight fell about as many as today's four, at the same level and gear; (b) on ONE boss the full eight are worth 400 to 450% of her tap (the others' full charges: 400, 420, 450; hers today 300). If that needs a rule, one that fits one short sentence on the card. Measure both, write them down. The card in the game's own plain words, in percent.

## HOW IT LOOKS (HELPERS.md 14, 20, 28, 33, 36 to 44, and what follows)
He says FLAT. So DEPTH is the job:
- THE CLOCKWORK DRAGON. Of the same hand and the same stuff as her roller and her denim-blue turrets (docs of art/tinkerer-machines cc872a5bf, his yes; src/art/anew_solid.ts is the way they are made): blue iron plates laid over each other like scales, copper jaws that snap, two horns bent back, short wings of copper ribs with sailcloth between them in her own rust red, a wind-up key turning in its back, cyan eyes and a cyan ember seen between the plates of its belly, and where a tail would be the pipe that spits its fire. Bold and few: a big head, a big jaw, two wings, a fire: that is what 35 to 45 dots carry on a phone. A child must say at once: "a little metal dragon". Dangerous and proud, a pack let off the leash; not cute, not a toy, no smile, no bat, no fish, no aeroplane.
  - IN THE RACK: eight round caps; a lock flips one up and a head looks out, turns to its target, a small click of its jaw. A rack full of heads that all stare at their prey is the picture before the storm.
  - IN FLIGHT it lives: wings shut close to its sides as it shoots up, spread once with a snap as it hangs, a beat or two, then swept back in the dive, jaws open. It banks as it turns: we see its back, its side, its belly. At least sixteen ways, wings open and shut, all truly drawn.
  - AT THE END it bites: jaws close on the red target's dot, for two pictures it hangs there, then it goes up. Bits of blue plate, a copper wing, the little key fly out of the fire and lie on the floor for a second.
- It has a round body lit from the upper left, a deep underside with a breath of light thrown back from the floor.
- ITS FIRE AND ITS SMOKE: a short white-hot flame, and behind it SMOKE that has a body: it swells, rolls, is lit on the side of the light and warm where the flame still is, hangs in the air as a bent road for most of a second, thins and tears. No flat rags, no beads on a string, no equal balls.
- HEIGHT: each rocket has its own small shade that runs over floor, stones and foes beneath it, far from it when it is high, meeting it at the hit. Rockets pass before and behind people. Light goes with each and falls on the side turned to it.
- THE HITS: a roll of eight, never all at once. The measure is the Cannoneer's keg (docs/audit/2026-12-25/hero-films, his "I love the cannoneer"): a fire with a body, dark smoke with glowing folds, stones thrown up, dust along the ground. Eight different ones, not one stamped eight times. No black star of cracks, no ring.
- A hero is 58 to 78 dots tall. At the phone's size, at one time: does one see the red targets, does one see her walk, does one see eight rockets and where each goes?
- Pink and gold glows are the enemy's: none here. No letters, no numbers, no badge that is a real one (a cross in a circle is a badge of the far right: the target is FOUR SEPARATE CORNERS and a dot, never a circle with a cross in it).

## THE STEPS
1. STILLS, two pages, then straight on without waiting for me: (a) THE DRAGON from eight sides, coming, going, climbing, diving, wings shut, open, swept back, five times enlarged, beside her roller and her turret; the rack asleep, half awake, all eight awake, on her back, from four sides; the smoke at four ages; the target snapping shut in five pictures, on a small foe, a big one, a boss, in a heap; (b) four pictures out of the running game at 1266 by 584: she walks sideways and sweeps; six locked in a heap; a boss with eight; eight rockets in the air. Report "TINKERER'S SALVO: STILLS".
2. HER FILM, 16 to 20 s, bare (--barefilm=1; no bars, no buttons, no numbers), sound -17 LUFS, under 12 MB, on a new rich floor (--placesanew=all), good light, monsters of at least three kinds, spread out, who die as they would in play. She never stands still but for the blink of the shot.
   First: a pack; she walks a quarter circle round it, the laser runs over them, tick by tick eight red targets; let go. Second: a big brute comes at her; she walks BACKWARDS before him and paints him from head to foot, eight; let go; he goes down. Third: short, on the run: two locks, let go, on she goes.
   Report "TINKERER'S SALVO: HER FILM".
Sounds: use what is on my branch (docs/audit/2026-12-25/sounds/tinkerer2/ and 2026-12-24/sounds): name what is missing (a lock's click in eight steps, the full tone, a small iron jaw's snap as a head wakes, a wing thrown open, the dive, the bite) in the report; I make them by script.
Checks: bigmoves for her SALVO, tinkturrets, roller; nothing else of hers may differ by a dot.

THE CARD AND THE NAMES: the move stays SALVO, the talents keep their names. In the text "rocket" becomes "clockwork dragon" where it fits; send me the lines, I decide.
