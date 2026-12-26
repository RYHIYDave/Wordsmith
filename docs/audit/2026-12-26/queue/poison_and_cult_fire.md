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

## B. THE CULTISTS' FIRE: THE SAME IDEA, DRAWN FROM ZERO
HIS WORD ON IT (this replaces everything said before): “Reimagine means take the idea and redraw it without using the previous attack as a template.  I want a circle that
explodes, but I don’t want any of the old animation influenecing the new one.”
THE IDEA STAYS: the cultist makes a circle under where the hero stands, and it explodes. Everything one sees of it is new: do not open the old film (fx "sigil", art/action_f2_fx.ts)
as a model, take no shape, no order of events, no colour ramp from it. (cult_fire_now.jpg is there only so that you know what must NOT come back: a ring traced round, a wheel of
letters and spokes, a cage of white and pink spikes, a floor that burns on.)
How I see it, yours to better: THE FLOOR ITSELF IS THE CIRCLE. The cultist presses the fire down into the ground with both hands and drags it up again, slowly, his whole body in it.
Under the hero the paving in a round patch grows hot from below: the joints glow first, smoke squeezes out of them, the stones darken, redden, begin to stir and lift, the patch
bulges like a lid on a boiling pot. He rips his hands up: IT BURSTS: the stones are thrown, a low heavy ball of fire rolls up and out and turns to black smoke within half a second,
embers and grit rain down, a scorched dent with a few hot cracks stays a moment and goes cold. The circle is read from the ground that gives way, not from a line drawn on it.
On sand, snow, planks or bones what is thrown is that ground's own stuff. If the cultist falls while he pulls, the patch sinks back and goes cold.
- TUNED DOWN: 1.4 tiles instead of 1.75, x0.8 instead of x1.2, one hit, no floor left burning. In a crowd only so many under way round the hero that he always has a way out.
  Measure what a crowd of twenty takes off the Warrior and the Ranger in a minute by this attack, now and new: about half is right.
- Warned at least 0.8 s; two circles side by side can be told apart; at most as high as one and a half heroes; nothing white over the figures; no letters, no signs of any kind.
- His cast is new as well, in all three looks and all directions; the sounds too (by script, no credits): a low grumble under the stones, then a short deep thump with rubble.
- Rules: monster_moves.gd "cultist" (`sigil`), SIGIL; perils.gd 255, 728, 1128, 1785; cult_anew.gd, src/art/cult_anew.ts, cult_moves.ts.
- The Flame keybearer's great one (`kb_sigil`) uses the old film: if he is still met anywhere in the game, he gets the new one at his own size; the old film leaves the build.

## Reports
Commit messages, first line in capitals, eight lines or more: "THE POISON: READY" (sha, one page with the old beside the new and the four places, a film of 10 s under
6 MB, what was checked with numbers, what nobody checked), then "THE CULTISTS' FIRE: READY" the same way, with the crowd's numbers and a film of 15 s in a true crowd.
Films and pages under docs/audit/2026-12-26/ground-attacks/. I look at them before he does.
Push only to your own branch, never to main; commit in small letters at least hourly. No paid generation. No model names, nothing about the owner's person in commits.
