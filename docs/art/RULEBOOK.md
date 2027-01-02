# Wordsmith Art Rulebook

Oct 8, 2026

> **APPROVED BY THE OWNER, 8 Oct 2026, 08:23: "Okay this all sounds good".** Every chat that makes art for Wordsmith follows it; it changes only with his yes. Written by the art chat from his answers (`docs/art/interview.md` has every question and answer in his exact words). The living copy is his doc "Wordsmith Art Rulebook" (https://claude.ai/artifact/Dq343Th9FFbpt9EiKfNyYe); this file is a copy of it for the other chats, refreshed when the doc changes. Nothing here changes the game by itself: what it asks for goes in through the main chat, pictures first.
>
> **CHANGED BY THE OWNER, 8 Oct 2026: effects and animations are BIG AND WILD.** His words, by 20:14: "i think we need to amend the rules for effects and animations change it to big and wild.  why dont you redo the WAVE animation as big and wild as you think is appropriate and ill tell you if it needs to go more or less wild". He saw the Wave made so (`wild_wave.gif`, the art chat) and said by 20:48: "Just right (Recommended)". So Effects and magic, and Movement, now say big and wild, with that Wave as the measure. Then Strike and Shot were made so, each hero in his own way, and by 22:35 he said of both: "Yes, keep it (Recommended)". The doc is at rev 39 with it. In the code: `WILD` in `src/art/moves3.ts` and `src/render/wild.ts` (a switch that is off, on `art/mage-stances`).
>
> **CHANGED BY THE OWNER, 9 Oct 2026: EVERY BOSS THROUGH EVERY CHECK, AS THE HEROES WERE.** His words to the art chat, at 23:35: "I need all bosses ran through all checks from now on.  These boss fights are important"; at 23:44: "Add it to the rulebook.  All checks must be made."; at 23:56: "And every boss gets the same treatment as characters". So How art is made and approved has a new rule 7: every boss gets the whole review the heroes had on 8 Oct (`docs/requests/hero_moves_review.md`), and the doc is at rev 41 with it. In the code: `src/art/boss_checks.ts` and `tests/bosses.test.ts` (on `mockup/bosses`).
>
> **CHANGED BY THE OWNER, 10 Oct 2026: EACH FLOOR THEMED AFTER ITS BOSS, AND THE TOWN'S GATE NO LONGER CYAN.** Asked whether the Crypt's four floors were good to build as shown, he answered by 07:29: "Yes.  I’d also like each floor to be themed after the boss.  Add this to the ruleset.  We need somewhere between 40-50 unique assets on each floor for each boss.  That can include wall tiles, floor tiles, breakables, stuff on the walls, on the floor, obstacles, the looks of doors and gates, traps, and quests." So Places has a new rule 7. Asked whether the stairwell, the waypoint and the town's gate were good to build as shown (offered as: the main chat builds them in, and his rulebook's line on the gate's cyan changes with it), he answered by 07:29: "Yes, as shown (Recommended)". So Colour 3 names the waypoints as friendly magic, and no longer the gate. The doc is at rev 43 with both. The pictures: the Crypt Review page (https://claude.ai/artifact/K2KBZoF2RnnYZWVZMfNqAa); the code: `mockup/crypt`.
>
> **CHANGED BY THE OWNER HIMSELF, 10 Oct 2026, by 07:41:** in his doc (rev 78) he renamed "Effects and magic" to "Animations", and its rule 2 now reads "Each hero or boss is wild in his own way."
>
> **CHANGED BY THE OWNER, 10 Oct 2026: AS FAR AS IT WILL GO.** His words to the art chat by 07:47: "Put in the ruleset that I want animations as big and wild and kinetic and weighty as possible.  I’d rather it be a notch too high than a notch too low." So Animations has a new rule 1. By 07:53: "And I want all animations checked against this statement before I see them." So rule 1 says every animation is checked against it before he sees it. The doc is at rev 80 with both.
>
> **CHANGED BY THE OWNER, 10 Oct 2026: MOMENTS AROUND YOU.** His idea at 07:52 ("I’d also like a couple environmental things happening around you for immersion unique for each floor."); asked whether it should be a rule, his pick: "Yes, add it (Recommended)". So Places has a new rule 8, and the doc is at rev 81 with it.
>
> **CHANGED BY THE OWNER, 11 Oct 2026: 25 FOR A SET, 25 FOR EACH BOSS.** His words to the art chat, 10 Oct, 14:54: "Going forward, let’s do 25 that are the theme of the 5 levels, then 25 for each boss.  Save you some time.  Instead of 250 it’s 150"; 14:55: "Like forward on the next 5". Read as: from the second set of five floors on; the Crypt keeps its 40 to 50 a floor. Asked whether it should go into the rulebook, his pick by 06:34: "Yes, add it (Recommended)". So Places 7 says so, and the doc is at rev 82 with it.
>
> **CHANGED BY THE OWNER, 18 Oct 2026: BUILDINGS YOU CAN GO INTO.** His words to the art chat for floors 11 to 15, to the first picture of the Gate Ward: "It looks great, but I don’t like the big wood floors open.  Can we make it so the fronts of any building you can go into is there, but once you enter, the wholefacade fades to transparent so you can see inside?"; shown it so (a film of the knight walking into the tavern), his pick: "Yes, on to the pieces (Recommended)"; then: "Let’s make this a rule for rooms and buildings to go into.  The walls are transparent once you go into them.  Or look into them?"; asked when they clear, "Let’s try when you step inside, but remind me in a couple days to revisit this topic" (a reminder is set on his phone for 20 Oct). So Places has a new rule 9, and the doc is at rev 83 with it. The pictures and the code: the branch `mockup/act2-gateward` (`src/art/gateward.ts`, `houseShell`).
>
> **CHANGED BY THE OWNER, 14 Oct 2026: A FLIER IS THE EXCEPTION TO "FEET GRIP THE FLOOR".** Asked whether a flier is an exception to "Feet grip the floor" (Movement 8), his pick, 14 Oct: "Yes, add it (Recommended)". So Movement 8 says so. This copy has it; his living doc does not yet (this chat has not edited it).
>
> **CHANGED BY THE OWNER, 24 Oct 2026: REAL SHAPES, NOT CIRCLES AND SQUARES, FOR ALL ART.** His words to the art chat of the new classes, 23 Oct, by 22:21: “Wrap the fists but keep the outfit.  And make sure the characters don’t just look like circles and squares slapped together”; at 10:41, 24 Oct: “I’d like the circles and squares comment to be made a rule for all characters and bosses at least.  Maybe all art needs that rule.”; asked how far it should reach, his pick by 10:44: “All art (Recommended)”. So How art is made and approved has a new rule 9, and the Never line under the pillars names it. The doc is at rev 85 with both.
>
> **CHANGED BY THE OWNER, 24 Oct 2026: BIG WIND-UP, LIGHTNING STRIKE.** Sent a moving picture of a boxer's punch, his words to the art chat by 19:05: “A gif of kinda the power I’m looking for”, “And speed”, “Like the wind up and wind down are big but the actual punch is lightning quick”; at 19:17: “I want this to be added to the rules.  Wind ups and wind downs, the actually swings and hits are quick.  Especially for the melee characters.”; asked how far it should reach, his pick: “All attacks, melee most (Recommended)”. So Movement has a new rule 9, and the doc is at rev 86 with it.
>
> **CHANGED BY THE OWNER, 9 Nov 2026: THE GATE WARD AND THE BRAWLER ARE THE MEASURE.** From the art review he asked for that day (“I don’t want to keep redoing everything so I want to find a good level of quality and have the little things be better instead of just improved paintings”). Told the Gate Ward, floor 11, was the pick for the place to measure new art against, he asked at 20:40: “Are you saying the gate hold is the best looking level we have so far?”; answered, at 20:41: “Okay I like that”. Asked whether to make it a rule, worded “The Gate Ward and the Brawler are the measure. New art is checked beside them at the game's own size, and what is finer is sent back the same as what is rougher.”, his pick: “Yes, add it (Recommended)”. So How art is made and approved has a new rule 10. This copy has it; his living doc does not yet (this chat has not edited it). The pictures and the review: `docs/mockups/art_tweaks/`.
>
> **CHANGED BY THE OWNER, 8 Dec 2026: REAL FISTS AND WRISTS.** After turning down the Quarry Foreman's arms three times (“His arm doesn't bend correctly and he's stiff as a board”; “No his arm mechanics are all messed up”; “No, he’s holding the mallet like a broom at the bottom of the swing.  And doesn’t his other hand have a chisel?  You’re just giving his a circle as a hand and pivoting the mallet as opposed to a hand and a wrist and actually moving like a real arm.”), and saying yes to the redone blow, he said by 20:56: “I want real fists and wrists added to the animation ruleset.” So Movement has a new rule 10.
>
> **CHANGED BY THE OWNER, 8 Dec 2026: HOW AN ANIMATION IS MADE.** Of the Quarry Foreman's carver's blow, his words: “Can you explain your process and how you came up with hitting the chisel with a mallet animation.  It's so good and I want to harness whatever magic went into creating that from scratch.” Asked whether the way it was made should be the method for every animation, his pick by 22:37: “Yes, add it to the rulebook (Recommended)”. So How art is made and approved has a new rule 11.
>
> **CHANGED BY THE OWNER, 8 Dec 2026: REAL PAINTINGS FOR EVERY DIRECTION.** His words by 22:53: “I want all mobs to have 4 real paintings for directions, and bosses to have 8”; asked how it should happen, his pick: “Rule only, as we touch them”. So Monsters has a new rule 9.
>
> **CHANGED BY THE OWNER, 10 Dec 2026: EVERY HERO'S OWN BODY, STANCE AND WALK.** As the six new heroes were given their idles, his words by 19:30: “I need you to have all the agents read the art rulesets.  The stances, walks, and even bulk and wireframes need to be unique to each character”. Asked whether it should be a rule for every hero, his pick by 19:31: "Yes, add it (Recommended)". So Heroes rule 1 says it: each hero's skeleton, bulk, stance and walk are their own, and the Brawler is the measure of quality and size only, never a template.
>
> **CHANGED BY THE OWNER, 18 Dec 2026: HELD THE NATURAL WAY.** Of two of the six new heroes shown to him that day he said, of the Templar's ward, by 12:39: “The behind look is way too far out to the side of her body and not out in front of her body”, and of the Spellslinger's wand, by 12:45: “His right hand pistol sticks out to the side instead of forward at the beginning and end of the animation”; and then to the main chat, at 12:51: “I think you put things at weird angles so that the player will be able to see them clearly but it's not natural.” Asked whether that should go into this rulebook, so that every drawing is checked against it before he sees it, his pick by 14:51: "Yes, add it (Recommended)". So Movement has a new rule 11. This copy has it; his living doc does not yet (this chat has not edited it).

> **CHANGED BY THE OWNER, 18 Dec 2026: THE ATTACK STANDARD.** Of a new hero's first move, which had passed every check it was given, his words to the main chat that evening: “Where’s the action?  Where’s the weight and force?  This is the weakest linpest hit I’ve ever seen.”; then: “I need a fix, a way to get my point across when I want something exciting and flashy without having to send these back time after time after time”; and, once a fix had been described to him: “So put that in terms that a Claude agent will understand and do the work correctly so I don't have to have this conversation again.  Then put it in the rules. Fool proof rules.” So Animations has a new rule 9. The step-by-step standard it points to is `docs/art/ATTACK_STANDARD.md`, and the script that measures an attack is `tools/force_card.mjs`. This copy has the rule; his living doc does not yet (this chat has not edited it).

> **CHANGED BY THE OWNER, 26 Dec 2026: TWENTY RULES.** From what he said of the new fights, heroes and monsters in the week before; shown to him on two pages, his answer by 10:45: "Yes, put them in (Recommended)". They stand right after the Pillars.

Wordsmith looks cool and fun: crisp pixel art, a dark world where every place has colours of its own, bold and stylish heroes, monsters true to what they are, and everything moving with weight. You said yes to it on 8 Oct, so every chat that makes art for the game follows it, and it changes only with your yes.

## Pillars

Five rules sit above all the others. When two rules clash, these win.

1. **Cool and fun.** Confident and a bit dangerous, but lively. Never gloomy for the sake of it.
2. **Bold figures, rich places.** Heroes and monsters are clean, bold shapes that pop. The places carry the detail.
3. **Everything has weight.** It is the test for every animation. In your words: "I want things to have weight. That's very important".
4. **Friend cyan, enemy pink.** What glows on a friend is cyan. What glows on an enemy is hot pink burning to gold. Nothing else glows in those colours.
5. **Wordsmithing glows.** The words are the heart of the game, and anything with a word in it shows it.

**Never:** cute or kiddy (big eyes, round toy shapes, candy colours); plastic 3D (a smooth, shiny computer-render look); a copy of anyone else's design; circles and squares slapped together (How art is made and approved, rule 9).

**The two games it sits between:** Dead Cells and Hyper Light Drifter. They are for feel only; nothing is copied from them.

## Twenty rules since 26 December 2026

Made from the owner's own words of the days before; his yes to all of them on 26 Dec 2026, by 10:45: "Yes, put them in (Recommended)". Where an older line of this book says otherwise, these count.

1. **Three words are enough.** Anybody can say in three words what a move is, from one look on a phone: he smashes, she dives, he’s got me. (“Honestly, I have no idea what’s going on that entire fight.”)
2. **Nothing over the whole screen.** No sheet, no veil and no wall of fog is ever laid over the picture. (“The sheer over the screen is really bad.”)
3. **The boss is there.** He is in the picture and on his feet for at least four fifths of the fight. An animal falls on its side, never on its back. (“He spends 75% of the fight on his back and the paws upside down look off”)
4. **Fog and wind have a shape.** Fog, wind, smoke and dust are painted like everything else, with an edge and a direction. No white smears. (“Most of the wind and fog isn't great either”)
5. **Signs, not red shapes.** In a boss fight something happens in the room where the blow will land. No red shape is drawn on the floor. Ordinary monsters keep theirs. (“Or are you building them so we don't need the hitboxes?”)
6. **A slam has weight.** He hauls it down with his whole body, it smashes into the ground, and the ground stays broken. (“Put some weight in his swing, and some smash into the ground.”)
7. **Nothing floats.** Whatever stands on the ground sits in it: a dark line under it, a shadow, cracks where it is heavy. (“the blocks kinda float which is weird”)
8. **Fog and dark come and go.** They roll in and they are torn away. They are never just on or off. (“there’s really no transition to and from the fog”)
9. **What is hit, breaks.** A stroke that meets something standing there hits it. It never passes through. (“some of the swipes just flow right over the busts lol they aren’t there”)
10. **Room to fight.** Nothing stands about where one has to move. (“It looks better but he can’t move it’s way too cluttered and confined”)
11. **A move that does nothing goes.** However beautiful it is. (“Cause if it doesn't do anything then let's just skip that.”)
12. **Weapons face forward.** A weapon points where its holder looks, from every side. (“The point of the scythe should be facing the same way she’s facing.  Same for all the heroes.”)
13. **Nobody drags a weapon.** Not a club, not a hammer, not an axe. (“And let’s just put to bed the dragging club trope so we don’t have to worry about wrists anymore”)
14. **A weapon stays in the hand.** It is never dropped and there again a moment later. (“He’s good but I don’t like how he drops and picks up his horn”)
15. **One brush for all heroes.** Big calm shapes in a few clear tones. No stripes, no specks. A new hero stands beside three others before you see them. (“She doesn't really match the art style of the rest of the game.”)
16. **No black outlines, but on the twelve heroes.** Not around a figure and not around its parts. The only edge is a thin line of light. (“Nothing should have those black cartoony outlines.”) **The heroes are the exception:** all twelve have the same thin dark line round them, inside the line of light, and where one part ends before another. His pick, 26 Dec 2026, shown all twelve both ways: “Yeah A for the lining”. Monsters, townsfolk, places and things have none.
17. **New means all of it.** If one part of something is painted new, everything that belongs to it is. (“if you’re going to update the visuals of one part of something you’re going to have to update all of it.”)
18. **What you picked stays.** Nothing you have said yes to is drawn again without your word. (“What is wrong with this picture? Why are we changing this?”)
19. **No modern things.** No missiles and no light bulbs. If something needs a machine, it is one that a wordsmith’s world could have built. (“And can we fantasy up the rockets?  They're just like straight up missiles”)
20. **Golems have no face.** Shape and light say who they are. (“They don't need a face at all”)

## At a glance

The game as it stands today (Version 18.8, on a phone), and which rules it already keeps. Nothing here is new art.

*(Picture in the doc: A dungeon room today. Made with `MONSTERS=1 STOPS=4 node tools/playtest.mjs --file dist/rulebook_look.html --touch --size 844x390 --dpr 3 --scenario tools/scenarios/look145.mjs --out shots/rb/look`, look_03_elite_12x14.png.)*

**A dungeon room today.** Already by the rules: crisp pixels, the dark at the edges, light from the upper left, walls fading into the dark, the brazier's honest orange fire. Not yet: rich detail, and a palette of its own. Every dungeon is the same indigo stone today.

*(Picture in the doc: Friend and enemy, close up. Made with `MONSTERS=1 STOPS=4 node tools/playtest.mjs --file dist/rulebook_look.html --touch --size 844x390 --dpr 3 --scenario tools/scenarios/look145.mjs --out shots/rb/look`, a close-up of look_03_elite_12x14.png.)*

**Friend and enemy, close up.** The soldier's blade and edge glow cyan; the skeletons' eyes and edges glow pink. Small monsters in a crowd, there to be smashed.

*(Picture in the doc: The town today. Made with `MONSTERS=1 STOPS=4 node tools/playtest.mjs --file dist/rulebook_look.html --touch --size 844x390 --dpr 3 --scenario tools/scenarios/look145.mjs --out shots/rb/look`, look_00_town.png.)*

**The town today.** Lighter than a dungeon, with more to look at. Its cyan glows, the wordsmith's circle and the gate, belong to the hero's side, so they keep the friend's colour.

## Pixels, camera and light

Wordsmith is crisp pixel art, painted in code, seen from one fixed angle and lit from the upper left.

1. **Crisp pixels.** No blur, no smoothing, no soft gradient across a surface. Two picture pixels to one game pixel, for everything.
2. **2D that looks solid.** A figure may be built in 3D in code and turned into pixel art, as the heroes are and as Dead Cells does it. What reaches the screen is always flat pixel art. In your words, 5 Oct: "No let's keep the 2D."
3. **One camera.** The isometric view, where a floor tile is a diamond twice as wide as it is tall. Nothing is drawn from another angle.
4. **Light from the upper left.** What faces up is lightest, what faces left is in between, what faces right or down is darkest. Three tones per material; something that gives off light may have more.
5. **No black outlines, but on the twelve heroes** (rule 16 of the short list: the same dark line on all twelve). Where one part ends in front of another there is a thin seam of deep indigo. Every hero and every living monster has a one-pixel edge of light in its side's colour, cyan or pink. Townsfolk have none.
6. **The dark is part of the look.** A dungeon gets darker with distance and in the corners, and the hero carries a pool of light. Town is lighter.
7. **Soft shadows.** Everything that stands or walks has a soft dark oval under it, never a hard-edged one.

## Colour

Every place has a bold palette of its own on a dark base, and the glows sit on top. In your words: "Each place its own".

1. **A palette per place.** Each area (a crypt, a forge, a flooded hall) gets a few colours of its own, used all through it: floor, walls, props and light. A new area should feel like a new place at a glance.
2. **A dark base.** Whatever the palette, shadow and distance fall into a deep, cool dark. Bright colour is saved for what matters.
3. **Glows are reserved.** Cyan glows only on the hero's side: the heroes, their weapons and magic, and friendly magic, such as the wordsmith's circle and the waypoints. Hot pink burning to gold glows only on an enemy: eyes, runes, a cultist's fire. An honest fire, a brazier or a torch, burns orange. Nothing else, no place, prop or decoration, glows cyan or pink.
4. **Words keep their colours.** Each of the nine power words has a colour of its own. A place's palette stays darker and duller than any word's colour, so a word at work always reads.
5. **Neon on dark.** Strong pinks, teals and violets against deep blues, in the family of Hyper Light Drifter. Never candy pastels, never mud-brown all over.

## Heroes

The heroes are stylized and cool, each with a body of their own, built bold so they read at a glance. In your words, 6 Oct: "the heroes to be very stylized and cool. Proud and daring or a roguish charm. A very powerful wizard wielding crazy magics."

1. **A body each.** The soldier is broad and heavy through the shoulders and chest. The ranger is lithe and graceful. The mage is a woman. Heads are about a third bigger than life, so faces and helms read. Every hero's skeleton (the length of each bone, the height, where the joints sit), bulk, stance and walk are their own: no hero is built on another's frame or stands or walks as another does. The Brawler is the measure of quality and of size on the screen (rule 10 of How art is made and approved), never a template. In your words, 10 Dec: “The stances, walks, and even bulk and wireframes need to be unique to each character”.
2. **Bold shapes, few small marks.** Big readable pieces: helm, hat, cape, weapon. Fine detail only where the eye should go: a face, a blade, a gem.
3. **One look each.** A hero's look never changes with the place or the story. Only the weapon in hand changes, and a rarer weapon looks finer. Armour and the rest may come later, "if ever".
4. **Built for skins.** Every move is made on the hero's skeleton, apart from what they wear, so a skin is a new outfit over the same bones and moves. A skin keeps the hero known at a glance and keeps the friend's cyan.
5. **Cloth moves.** Scarves, capes, braids and feathers move with every step and blow. In your words: "The scarves and feathers waving, robes and cloaks billowing".
6. **Clean bodies.** Arms never pass through clothing or the body, in any frame.
7. **Truly turned, eight ways.** A hero turns through eight directions, each the figure turned round for real, never its picture flipped, so the weapon stays in its hand and the light still falls from the upper left. In your words, 8 Oct: "I like the true left". You chose eight directions over four the same morning; a speed test on your phone comes before it goes in.

## Monsters

Monsters look natural for what they are, and how they feel depends on their size. In your words, 6 Oct: "I want enemies to look natural. An undead skeleton is plodding and brittle."

1. **True to what they are.** Natural does not mean real. A skeleton has bones where bones go, joints that bend only as joints bend, and the walk of a heavy, loose pile of bones.
2. **Small ones are fun to smash.** Bats, skeletons, bone archers, cultists: big reactions when hit, knocked about, satisfying to break.
3. **Big ones are menacing.** Brutes, guardians, the Warden: slow, looming, a wind-up you dread. The bigger it is, the more of a threat it should feel.
4. **The warning is a pose.** Before every attack a monster holds a wound-up pose for a moment, and it reads at a glance as a blow about to land.
5. **Weapons rest low.** No monster holds its weapon up in the air for no reason. In your words: "Why are their weapons always straight up in the air?"
6. **Pink is theirs.** Eyes, runes and enemy fire glow hot pink burning to gold, and every living monster has a one-pixel pink edge. Nothing on a monster glows cyan.
7. **Equal to the heroes.** Monsters are painted as boldly and as finely as the heroes. In your words: "we need the dungeons and mobs brought up to the level of the character models".
8. **Built on bones.** The skeleton and the bone archer are rebuilt on the heroes' bones, so they move with the same weight the heroes do. You chose both on 8 Oct; other monsters follow one at a time, each shown to you first.
9. **Real paintings for every direction.** Every monster is painted for real from four directions, and every boss from all eight: each one the figure turned round for real, never another direction's picture flipped (as Heroes 7 asks of the heroes). Monsters made before this rule keep their pictures until they are made or redone for another reason; then they follow it. In your words, 8 Dec: “I want all mobs to have 4 real paintings for directions, and bosses to have 8”, and, asked how: “Rule only, as we touch them”.

## Places

The places carry the detail, always a step quieter than the fight. In your words, 5 Oct, of the town: "less uniform", "more alive", and "everything looks too flat".

1. **Rich detail.** Cracks, moss, carvings, rubble, banners, bones: a place is worth a close look.
2. **A step quieter.** Places use less contrast and duller colour than the figures in them, so the eye lands on the fight first.
3. **Each place its own.** Every area has its own palette, stone, props and decoration. Two areas are never mistaken for each other.
4. **Solid, not flat.** Walls are upright faces lit as the light falls, the left face lighter than the right, fading into the dark at the top. Props stand up off the floor with soft shadows. Steps and ledges are part of the world: "steps are a must include".
5. **Books may give worlds.** A group of floors may take its world from an old book, drawn only from the book itself and only from books out of copyright. The heroes never change their look for a book.
6. **Old, broken and burnt.** Decorations show age: a tapestry torn and burnt, hanging in strips; a gargoyle head small and high on the wall; flagstones cracked or gone; a soft shadow at the foot of everything that stands. In your words, of the first gargoyle: "It’s too big and too low on the wall."
7. **Each floor themed after its boss.** Every floor takes its theme from the boss who rules it, and has between 40 and 50 pieces made for it alone: wall tiles, floor tiles, things that break, things on the walls and on the floor, obstacles, the look of its doors and gates, its traps and its quests. In your words, 10 Oct: “I’d also like each floor to be themed after the boss.  Add this to the ruleset.  We need somewhere between 40-50 unique assets on each floor for each boss.  That can include wall tiles, floor tiles, breakables, stuff on the walls, on the floor, obstacles, the looks of doors and gates, traps, and quests.” From the second set of five floors on, a set has 25 pieces themed after the set as a whole, used on all five of its floors, and 25 made for each floor's boss: 150 a set rather than 250. The Crypt, the first set, keeps its 40 to 50 a floor. In your words, 10 Oct: “Going forward, let’s do 25 that are the theme of the 5 levels, then 25 for each boss.  Save you some time.  Instead of 250 it’s 150” and “Like forward on the next 5”.
8. **Moments around you.** Every floor has a few small moments of its own that happen near the hero as he goes, for immersion: something shifts above and dust comes down, a pack of birds is spooked and flies off, a root shrivels as he walks by. They never fight him, and they are as big and weighty as Animations 1 asks. In your words, 10 Oct: “I’d also like a couple environmental things happening around you for immersion unique for each floor.  Something shifts above you and dust comes down, you spook a pack of birds and they fly off,  a root shrivels as you walk by.  That sort of stuff”.
9. **Buildings you can go into.** From outside, a building or room you can go into stands whole like any other house, front and roof, its door open. Once you step inside, its whole front and roof fade to clear, in about a third of a second, so you see the room; they come back as you leave. What is inside a closed building is hidden until you go in, as under the mystic's tent. For now it clears once you step inside; peeking in from the doorway is the other way, and you look at it again in a couple of days. In your words, 18 Oct: “Can we make it so the fronts of any building you can go into is there, but once you enter, the wholefacade fades to transparent so you can see inside?”, then “Let’s make this a rule for rooms and buildings to go into.  The walls are transparent once you go into them.  Or look into them?”, and asked when: “Let’s try when you step inside, but remind me in a couple days to revisit this topic”.

## Movement

Weight is the test for every animation, and every character moves its own way, as big and wild as the Wave (8 Oct). In your words: "The warrior swings his sword with practiced lethal intent" and "The rogue drops to a knee when he fires Volley".

1. **Weight first.** A blow plants the feet, turns the hips and carries through. A landing sinks. Something heavy is slow to start and slow to stop.
2. **Each character its own way,** set in its brief (see A new character):
   - **The soldier:** heavy but quick. A lifetime with the sword: no wasted motion, his weight behind every swing.
   - **The ranger:** graceful and quiet, light on his feet. In your words: "needs to be to stay quiet in the forest".
   - **The mage:** wild. Big sweeping casts, cape and braids flying, only just in control of the power: her whole body in every cast, and the power fighting back, as in the Wave of 8 Oct.
   - **The skeleton:** "plodding and brittle". One long step it falls onto, one stiff leg dragged after.
3. **Every attack winds up** before it lands and follows through after, however quick it is. The follow-through may run a couple of frames past the attack, as long as the blow comes just as fast. In your words, 8 Oct: "if it increases the total attack time by a couple frames, that's fine, as long as the swipe stays just as fast.  That would reinforce the follow through of the attack".
4. **Loose things follow.** Cloth and hair trail the body and settle after it stops, and a blast or a beam blows them back.
5. **Slick.** Smooth, plenty of frames, nothing jerky. In your words: "I want the animations to be really slick".
6. **Alive when still.** A figure left standing breathes, shifts its weight and has small habits of its own.
7. **Heavy blows land with a freeze.** The moment a heavy blow lands, everything holds for a tenth of a second. You chose it on 8 Oct.
8. **Feet grip the floor.** A foot stays where it lands; a running figure moves its legs faster rather than slide. You chose it on 8 Oct. A flier is the exception: its feet are off the floor and never land, so this does not hold for it (added on his yes, 14 Oct: "Yes, add it (Recommended)").
9. **Big wind-up, lightning strike.** Every attack winds up big and winds down big, and the swing or the hit itself is lightning quick: a frame or two, smeared with after-images and speed lines, then the impact. Melee characters push it furthest. Rule 5 holds for the wind-up and the wind-down; the strike itself is a flash, not a motion to follow frame by frame. In your words, 24 Oct: “Like the wind up and wind down are big but the actual punch is lightning quick”, and “I want this to be added to the rules.  Wind ups and wind downs, the actually swings and hits are quick.  Especially for the melee characters.” Your pick of its reach: “All attacks, melee most (Recommended)”.
10. **Real fists and wrists.** A hand is a hand, never a circle or a ball: a palm behind what it holds, fingers curled round it, a thumb over it, and the handle seen passing through the fist. What a hand holds is fixed in it and never slides or swings freely about it; it turns only as the wrist bends, cocked back on the wind-up and snapping through on the blow, within what a real wrist can do. Arms bend only at the shoulder, elbow and wrist, the real way, and never stretch. A tool is held as its trade holds it: a carver's mallet in one hand and his chisel in the other, a sword by its grip, never a broom grip sliding along a handle. Every animation with hands is checked against this before you see it. In your words, 8 Dec: “You’re just giving his a circle as a hand and pivoting the mallet as opposed to a hand and a wrist and actually moving like a real arm.”, and “I want real fists and wrists added to the animation ruleset.”
11. **Held the natural way.** A figure stands, holds, carries and aims the way a real body would. Nothing is turned toward the player just so it shows; what a natural pose hides stays hidden. Every drawing is checked against this before you see it. In your words, 18 Dec: “I think you put things at weird angles so that the player will be able to see them clearly but it's not natural.”

## Hits, blood and deaths

A little blood: enough to sting, never a bloodbath. In your words: "A little".

1. **A splash, then gone.** A creature with blood throws a small splash when hit and may leave a small stain that fades.
2. **No blood where there is none.** Skeletons chip and crumble. Spirits and magic things flicker, crack or come apart in their own colour.
3. **Every hit shows.** A struck figure flashes and is knocked back a little; a heavy blow rocks it.
4. **What flies off a hit is the monster's,** not the weapon's: bone and dust off a skeleton, yellow sparks and flakes of iron off armour, a scrap of robe and a little blood off a cultist. In your words, 8 Oct: "I'd rather have bone fragments or dust from the skeletons, or yellow sparks hitting an armored target.  So maybe that's a mob particle effect as opposed to the weapon effect". For now the sword's blows and the arrows throw it, and the mage's spells crackle instead: your choice of 8 Oct, "Only sword and arrows".
5. **Deaths are true to what died.** The cultist's robe crumples empty, as you asked: "have the cloaks just crumple to the ground like they're empty". The brute goes down on his knees and sags forward. Small things die quick; big things die heavy.

## Animations

Big and wild: magic that crackles, sparks everywhere, bolts that shoot out, and the screen kicks on big casts and hits. In your words, 8 Oct: "i think we need to amend the rules for effects and animations change it to big and wild". Until then it was "somewhere in the middle".

1. **As far as it will go.** Every animation, of a hero, a monster or a boss, and every effect, is as big, wild, kinetic and weighty as it can be. When in doubt, a notch too high, never a notch too low. In your words, 10 Oct: “Put in the ruleset that I want animations as big and wild and kinetic and weighty as possible.  I’d rather it be a notch too high than a notch too low.” Every animation is checked against this rule before you see it: “And I want all animations checked against this statement before I see them.”
2. **The Wave is the measure.** Everything is as wild as the Wave you said yes to on 8 Oct ("Just right (Recommended)"): her crystal crackles and spits sparks as it burns; she swings with her whole body and the power kicks the staff back up; it goes with a blast and bolts that strike the floor; the wave stands up tall and crackles, and what it hits crackles too.
3. **Each hero or boss is wild in his own way.** The crackle is the mage's alone. In your words, 8 Oct: "Each character has a style, the crackling works for the mage, but not the warrior." The warrior's is the blade: a big crescent, a second sweep as the blade follows through, wind off its edge, dust and a kick. The ranger's is wind, not energy: a gust and hoops of air at the loose, and a trail of air behind the arrow. In your words: "Can we make the blue effects just like wind instead of energy?" You said yes to both by 22:35.
4. **The hero and every warning stay in sight.** No effect covers the hero, or a monster's wind-up or danger mark, for more than a blink.
5. **Power you can see.** Whatever holds power shows it: a real glow, energy crackling, bolts shooting out, barely held in. In your words: "there should be energy crackling and bolts shooting out, barely able to contain it".
6. **Everything comes up to it.** Every animation made before is brought up to the Wave, one at a time, each shown to you first. In your words: "this goes for all the animations we've created".
7. **Every word has its look.** Each power word shows in its own colour and shape, in front on the hit and behind on what is left, and stacked words add up.
8. **Effects are pixel art too:** the same grain, the same crisp edges, lit from the same side.
9. **Every attack passes the attack standard.** No attack reaches you on anyone's say-so that it is strong. Before you see one, its body alone, with every effect switched off, is measured frame by frame against the strongest blow of its kind already in the game (the Warrior's swing, his warhammer Smash, the Mage's Wave, the Foreman's carver's blow, the Foreman's smash) and must beat it by a notch: how far the weapon travels in the strike, how fast it lands, how far the body goes with it. Only then come the effects and the hit itself (the freeze, the screen's kick, the struck one thrown), which have measures of their own. A fix for anything else never makes a move smaller. Someone who did not draw it checks it, looking for weakness first. And you see it beside its measure, in one version made as hard as it goes, and you say yes or no (changed at your word, 19 Dec: “One version only (Recommended)”; it was three strengths to pick from, and of those you said: “There's is basically no discernible different between the three.”). How, step by step: `docs/art/ATTACK_STANDARD.md`; the script that does the measuring: `tools/force_card.mjs`; the measures: `docs/art/THE_MEASURE.md`. In your words, 18 Dec: “I need a fix, a way to get my point across when I want something exciting and flashy without having to send these back time after time after time”, and “Then put it in the rules. Fool proof rules.”

## Words in the world

Letters show wherever a word is at work: on the monsters and the weapons that carry one, and nowhere else. In your words: "Wordsmithing is the strongest mechanic. Everything revolves around the wordsmithing first and foremost."

1. **A monster's ring is written in its word.** Under a named monster with a word, the ring on the floor is the word itself, round and round, turning slowly. You chose it on 8 Oct.
2. **A weapon's word rises off it.** A weapon with a word burned in spells the word upward off the blade, letter by letter; the whole word holds a moment, fades, and comes again. You chose it on 8 Oct.
3. **No carved words.** The walls stay with the decorations. In your words: "No carved words".
4. **The game's own letter.** The letters are always the game's own lettering, never a font or script borrowed from elsewhere.
5. **The words win.** When a word is picked up, burned in or used, it is the brightest, clearest thing on the screen for that moment.

## Menus and lettering

Clean with a touch: clean panels as now, with a hint of the world. In your words: "Clean with a touch".

1. **Clean panels.** Deep blue, flat colour, no outlines, glowing cyan and pink accents, as since Version 13.0.
2. **A touch of the world.** A carved corner, a rune, an iron rivet: one or two touches to a panel, never a whole frame of stone.
3. **One letter everywhere.** The game's own bold, clean lettering, drawn at the fine grain, on every screen.
4. **The game stays in sight.** Where it can, a menu takes half the screen and the game stays in sight in the other half, as the inventory does.

## A new character

Every new hero, monster or townsperson starts as a short brief that you answer, and ends as pictures you say yes to. This was your idea: "maybe this sort of thing could be asked when designing a new character".

**The questions, answered in your own words:**

1. What is it, and where does it live?
2. Friend or enemy (cyan or pink)?
3. How big is it, and how should that feel: fun to smash, or menacing?
4. How does it move? (Yours so far: "heavy but quick", "graceful", "Wild", "plodding and brittle".)
5. What is the one thing you'd know it by at a glance?
6. What does it carry, and how does it attack?
7. How does it die?
8. Anything it must never look like?

**What comes back before anything goes in the game:** a sheet of it standing, front and back, beside a hero for size, then its walk, its attack and its death as moving pictures. It goes in only after your yes.

## How art is made and approved

Pictures first, your yes, then one chat puts it in.

1. **Pictures first.** Nothing that changes how the game looks goes live until you have seen a picture of it and said yes. Until then it waits behind a switch that is off.
2. **One chat puts it in.** Any chat may make pictures and mock-ups, each on a branch of its own. Only the main chat puts art into the game and publishes it.
3. **Original designs only.** Nothing copied from another game, a film or a cover. Dead Cells and Hyper Light Drifter are for feel only.
4. **Books from the books.** A book's world is drawn only from the book itself, only from books out of copyright, never from a film or cartoon of it.
5. **Painted in code.** All art is made by code, with no art files, so one look holds everywhere and a skin or a new weapon can use the same moves. Changed by your word, 6 Nov 2026: this is not a browser game but a game in an app, and art may also be made as files that go into the game. In your words: “I’d like you to put somewhere in the rule sets or at the top of the chats that this is not a browser game.  It will be a game in an app.  So not everything needs to be done and coded in Java.  We can have files and create things that go into the game like music and art”.
6. **Checked at phone size.** Every figure and effect is looked at as a phone shows it before it is sent to you.
7. **Every boss through every check, as the heroes were.** Before you see a boss, he gets the whole review the heroes had on 8 Oct, in every frame of every move, from in front and from behind, by tests that run every time: nothing passes through his body or what he wears (his arms, an axe, a chain, a ball); his feet grip the floor; nothing of him sinks into it; nothing jerks or jumps, inside a move or from one move to the next; every blow winds up, turns the hips and follows through; a landing sinks; loose things follow; he breathes when still; only the enemy's colours glow; every pixel is crisp. One that fails is fixed before you see it. In your words, 9 Oct: “I need all bosses ran through all checks from now on.  These boss fights are important”, “Add it to the rulebook.  All checks must be made.” and “And every boss gets the same treatment as characters”.
8. **Your words, exactly.** When a rule quotes you, the quote is exact.
9. **Real shapes, not circles and squares.** Nothing in the game looks like circles and squares slapped together. A hero, monster, boss or helper is sculpted as one body: its parts grow into each other, with a real outline (a jaw, a waist, knuckles, the swell of a muscle, the hang of cloth). A prop, a piece of a place or an effect is shaped as the thing it is, never a plain ball, box or ring. Everything is checked for it before you see it. In your words, 23 Oct: “And make sure the characters don’t just look like circles and squares slapped together”; 24 Oct: “I’d like the circles and squares comment to be made a rule for all characters and bosses at least.  Maybe all art needs that rule.”; asked how far it reaches, “All art (Recommended)”.
10. **The Gate Ward and the Brawler are the measure.** New art is checked beside them at the game's own size: a place beside the Gate Ward (floor 11), a figure beside the Brawler. What is finer is sent back the same as what is rougher, so that one redo does not make the rest look old. Zoomed in, the finer drawing always wins; at the game's size most of that is not seen. Your pick, 9 Nov: “Yes, add it (Recommended)”.
11. **How an animation is made.** Every animation is made the way the Foreman's carver's blow was (8 Dec 2026):
   - **A real action.** It copies something a real body does, named in its brief (a stone carver driving a chisel, a boxer's hook, a sledge swung onto a stake), studied before it is posed. Never just "an attack".
   - **A real target.** Every blow has a physical point it must land on (the chisel's butt, a jaw, the floor at a mark), and the body is posed so the weapon truly meets it. A swing at empty air is given its target too: where the head is fastest and lowest.
   - **Named key poses first.** It is split into named poses (ready, wind-up, top, strike, impact, follow-through, recover), each right on its own before the motion between them is made.
   - **Hard limits, measured.** Segments never stretch, joints bend only the real way within real angles, a held thing never slides in the hand (Movement 10), and every frame is measured against these, not judged by eye alone.
   - **One move first.** For a new figure or a redone one, one move is made and shown to you, and only on your yes are the rest made the same way.
   - **Checked before you see it.** Its maker looks at it critically, at large size and at the phone's size, and sends back anything that reads as a blob, a hidden hand or a pose that does not change, before it is shown to you.

## The numbers

The look in numbers as the game has it in Version 18.8, checked against its code on 8 Oct. A chat changes one only with your yes.

| What | Value | Where in the code |
| --- | --- | --- |
| Grain | 2 picture pixels to 1 game pixel | `GRAIN`, src/art/kit.ts |
| Floor tile | 32 × 16 game pixels | `TW`, `TH`, src/engine/iso.ts |
| Light | from the upper left; lit above 0.5 of full light, dark below 0.16 | `LIGHT_AT`, `DARK_AT`, src/art/skin.ts |
| Seam between parts | #0e0c24 | `INK`, src/art/kit.ts |
| Friend's edge | #22d0e0, 1 picture pixel, 110 of 255 strong | `FRIEND_RIM`, src/art/hero3_knight.ts; `RIM_ALPHA`, src/art/kit.ts |
| Enemy's edge | #ff4f8a, 1 picture pixel, living monsters only | `ENEMY_RIM`, src/art/mkit.ts |
| Friend's glow | #28dcf0, radius 46 picture pixels, 0.2 strong | `AURA`, src/art/kit.ts |
| Enemy's glow | #ff3a78, radius 40 picture pixels, 0.13 strong | `MENACE`, src/art/mkit.ts |
| Enemy fire, pink to gold | #7a1058, #c0206a, #ff4f8a, #ffb070, #fff0a0 | `FLAME`, src/art/mkit.ts |
| Heroes' height | soldier 58, ranger 57, mage 54.5 picture pixels; heads 1.3 times life | `KNIGHT_BODY`, `RANGER_BODY`, `MAGE_BODY`, `HEAD_B`, src/art/moves3.ts |
| Monster's picture | 112 × 112 picture pixels, feet at (52, 102) | `KW`, `KH`, `KAX`, `KAY`, src/art/kit.ts |
| Walls | 40 game pixels tall, the top 12 fading into the dark | `WALLS_FADING`, src/art/ground.ts |
| Darkness | far floor 0.88 dark; vignette 0.62 in a dungeon, 0.4 in town | `FAR_DARK`, `VIGNETTE`, `VIGNETTE_TOWN`, src/render/render.ts |
| Shadow | a soft oval, 0.7 strong | `SHADOW`, src/render/render.ts |
| Frames a second | standing 10; monsters walk 16; heroes run 30; attacks and moves 30 | `IDLE_FPS`, `WALK_FPS`, `CLIP_FPS`, src/art/kit.ts; `RUN_FPS3`, `CLIP_FPS3`, src/art/heroes3.ts |
| Power words | 9, each its own colour: power, swift, twin, fire, frost, lightning, leech, volatile, poison | `WORD_COLOR`, src/art/icons.ts |

## Still open

Four things are not decided yet; each answer becomes a rule here.

- [ ] Whether groups of floors take their worlds from old books, and which books ("maybe", "possibly").
- [ ] Which places come first, and each one's palette: to be set place by place, with pictures.
- [ ] Skins: whether to sell them, and when.
- [ ] Gear beyond weapons: "further on down the road, if ever".
