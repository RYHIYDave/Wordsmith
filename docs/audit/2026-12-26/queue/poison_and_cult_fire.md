# TWO ATTACKS ON THE GROUND, ANEW: the scorpion's poison, the cultists' fire (branch art/poison-and-cult-fire)

From main 9f51fe8c56096ba0f98e361ef02693893c93e8e1. Set up as docs/audit/2026-12-23/HELPERS.md says; docs/art/RULEBOOK.md and docs/art/ATTACK_STANDARD.md lead.
The owner is playing and sends notes; he wants these soon. Work straight: no variants, no polish loops, no whole suite.
His words tonight: “The scorpion poison is really bad in the cantor's gorge and covers the walls like it's plastered to the front of the screen”
and: “And tune down the cultists fire explosion attack.  And reimagine it”

## A. THE SCORPION'S POISON (level 8, The Cantor's Gorge). Begin here.
Now (scorpion_pool_now.jpg beside this file): a flat olive dish with facets like cut glass, a hard even rim, dry, always the same shape.
Painted by src/art/mountain2_marks.ts; laid by godot/scripts/act1/mountain_two.gd (`_stands`, "scorpion:glob", FLAT) and act1/marks.gd; rules act1/scorpion.gd.
THE RULES STAY: the glob's flight, its splash 1.2 tiles, the pool 1.4 tiles for 4.5 s, its harm.
1. IT IS VENOM THAT LANDS AND EATS THE GROUND. A spat lump that stretches as it flies and trails drops; it bursts in a low crown of drops; it runs out in
   uneven tongues (three or four shapes, dealt out and turned, never the same twice running). WET: dark and deep inside, a bright wet edge where the level's
   evening light falls, slow bubbles that swell and burst, the sand round it going dark where it soaks in, a little low steam that creeps. Then it sinks away
   from the edge inward and leaves a dark stain for a moment. Sick yellow-green with a hot gold heart; the thin pink light at the rim is the enemy's sign and
   stays, one dot, crisp. No rings, no facets, no foam, no popcorn, no smooth blobs, no black line. It lies IN the ground: the level's light, no glow of its own.
2. IT NEVER LIES ON A WALL. Find out first why it does (are the back walls' faces part of the ground's picture there? which node, which order?). Then: whatever
   part of a flat mark would lie on a wall's face, a rim or a drop is not drawn. The boss rooms' signs have such a cut (signs_slabs.gdshaderinc `open_floor`).
   Make it one small thing any flat mark can use, and put every OTHER flat mark that ordinary monsters lay in the painted levels through it (the golem's quake,
   the firepot's burning floor, the troll's cracks, what else there is: list them in the report). What stands up (a splash, a flame) is sorted as before.
   Show it in the running game: at the foot of a back wall, of a side wall, at the gorge's rim, in the open; at the phone's size.

## B. THE CULTISTS' FIRE
Now (cult_fire_now.jpg): monster_moves.gd "cultist" `sigil` (1.2 s, x1.2, again after 3.2 s, up to 7.5 tiles), SIGIL (1.75 tiles, a pillar, then the floor burns 3 s);
perils.gd 255, 728, 1128, 1785; the film fx "sigil". A magic circle with letters in it and a cage of white and pink spikes as high as a house; in a crowd a dozen
cultists lay one each, one on the other. The new idea is being put to him in words right now; I send you his pick as a message. What holds for any idea:
- One sees it begin in the cultist's own hands and body, and it belongs to a cult of fire and flesh. Painted new, cast included, sounds too (by script, no credits).
- SMALL: at most as high as the hero, about half as wide as today. No magic circle, no letters, no ring, no floor left burning, nothing white over the figures.
- WEAKER: x0.8 instead of x1.2, one hit. In a crowd only a few at a time: hold the number that can be under way round the hero so that he always has a way out.
  Measure what a crowd of twenty takes off the Warrior and the Ranger in a minute by this attack, now and new: about half is right.
- It can be dodged by a player who is looking at the crowd and not at the floor: warned at least 0.8 s, one kind of answer.
- The Flame keybearer's great one (`kb_sigil`) uses the same film: if he is still met anywhere in the game, he keeps his; else leave it.

## Reports
Commit messages, first line in capitals, eight lines or more: "THE POISON: READY" (sha, one page with the old beside the new and the four places, a film of 10 s under
6 MB, what was checked with numbers, what nobody checked), then "THE CULTISTS' FIRE: READY" the same way, with the crowd's numbers and a film of 15 s in a true crowd.
Films and pages under docs/audit/2026-12-26/ground-attacks/. I look at them before he does.
Push only to your own branch, never to main; commit in small letters at least hourly. No paid generation. No model names, nothing about the owner's person in commits.
