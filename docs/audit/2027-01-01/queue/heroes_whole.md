# A HERO MADE WHOLE (1 January 2027)

The figures and the first blows have the owner's yes. Now each hero is finished, all moves, and goes into the game on his yes to ONE film. WARRIOR, MAGE and RANGER first.

READ, in this order, and only this: docs/audit/2026-12-30/queue/hero_attacks.md (ALL HEROES and your own: his picks, binding, line by line); docs/art/ATTACK_STANDARD.md on main;
docs/audit/2026-12-26/queue/heroes_first.md, the chapters THE LINE and "What makes the hero the first thing one looks at"; of heroes_pairs.md your hero's own line and "Files". Where they differ, hero_attacks.md wins.

## What "whole" means
1. Every move the hero has in the game today (tap, hold, swipe = plain roll, swipe and hold), and every one a talent or another weapon puts in its place, drawn on the new figure. Then being struck, falling (lies flat), walking, running, standing in town.
2. All eight sides true; what he wears and holds as the player has it (weapon looks), the same in the fight, in the inventory, on the hero card and on the start screen.
3. Counts, damage and times stay as they are, but where hero_attacks.md changes the move itself. A blow reaches as far as the blade is drawn, no further.
4. What hero_attacks.md changes in the rules (a new third hit, a move in place of another) is built in the game too: with every word laid on it, with the talents and uniques that touch it, and its text by the rules of tools/say_what_happens.py (metres, names, what happens to what).
5. An enemy is NOT moved by a hit unless the move's text says so; at most a flinch on a really big one. Take out any shove the earlier drafts gave.
6. No slam into the ground and no leap but the ones hero_attacks.md keeps.

## The way, and where you stop
A. BASE. The Warrior's helper merges main f2ca336bb4e38ef03c5d784000005be398d48a0a into art/first-warrior-blows a535871d1 first, pushes it at once as "BASE" and writes its sha to nobody: the others find it by the commit message on art/first-warrior-whole.
   Mage and Ranger begin with the drawing meanwhile and put their own files (src/art/first, tools/first, godot/assets/first, godot/scripts/first of their hero) on that BASE, so that all three join without a fight. Shared files (hero.gd, heroes/kit.gd, main.gd, first.gd, answers.gd) are changed as little as can be; what you change there stands in the report.
B. THE POSES, BEFORE THE WORK. One landscape page, JPG, 2000 dots wide at most: a row for each move, five to seven key poses, three dots to a dot, from the front left, and its strongest pose from behind; bare body and weapon, no effect. Beside each row its force card's last line. Push, report "<HERO>: THE POSES", and GO ON with what you are sure of; an answer comes soon.
C. Then the eight sides, the effects, the game, the sounds already in the repo.
D. ONE FILM, 25 to 40 seconds, 1266 x 584, 30 a second, with sound, under 13 MB: every move once or twice in a true fight on a rich floor, good light, real crowds and one big enemy, the hero always moving; no buttons, numbers, captions or banners. One still of each move. Report "<HERO>: WHOLE, FOR HIS YES": what was ticked off in hero_attacks.md, line by line; force cards; what is weak; what was not checked.

### The film is about the HERO (the first one came back for this)
- CLOSE. The hero's body is at least a quarter of the picture's height all the time: the ordinary floor's camera, and nearer still if needed (whole steps only, so that the dots stay square). Never a boss room's wide camera.
- NOTHING HANGS OR STANDS BEFORE THE HERO: no chandelier, pillar or roof over the stage. An open, evenly lit floor whose ground is calm and unlike the hero's own colours. No arena with the background round it.
- FIRST THE MOVES ALONE, about 12 seconds: two or three enemies, each hit of the combo and each big move clearly seen once, a breath between them, from at least three sides. THEN THE CROWD, 12 to 15 at a time, and one big enemy.
- THE DEAD DO NOT PILE UP ROUND THE HERO: the fight moves on over the floor; enemies who leave little behind.
- The strongest picture of each move is readable on a phone held at arm's length: who hits, with what, which way.

## Before you report: look yourself, eight times enlarged and at the phone's size
Arms have bones and bend only where arms bend, hands are hands; the weapon points where he fights and is held as one really holds it; cloth, scarf and smoke stream behind one who runs; nothing passes through anything; no face, no horn, no tail where none should be; nothing between the legs; the same character as in the approved figure, the same colours; the thin dark line as approved.

## What the first three were sent back for (Warrior, Mage, Ranger): look for it in your own poses first
- Two moves with one and the same black shape. Laid over one another, every hit of a combo and every move is told apart at once.
- One leg: the back leg a dark lump behind coat or robe. Both legs are seen, knee, shin and boot, the back one a tone lighter than you would think.
- An open flat hand held up (a wave, a high five). Fingers bent, the hand below the head.
- The weapon, a crystal, a bow before the face. The face is free at the great moment.
- An overhead blow that ends in the floor. Only the moves hero_attacks.md keeps may do that; others stop in the enemy or go through at belly height.
- Hair, cloth and smoke whose ends spread like fingers; cloth that hangs still while power pours out.
- A little flame, frost or spark on a hero without a word: bare power is raw cyan light.
- "Leans back against the weight", "recoil", "still, then sudden": what hero_attacks.md says of the BODY must be seen in the black shape, not only in the effects.
What was praised: long lunges, one large clean weapon, the whole body turning, a different tempo in every hit.

## HE FLOWS (the owner on two heroes on 1 January: "his arms are a little too rigid"; "Too jumpy", "Too stiff"). For every hero, every move
- Only the blow itself is sudden. Into the wind-up and out of the blow at least four pictures each, slow in, slow out. Each blow pours into the wind-up of the next along one curve; he never returns to the stand between two hits of a combo.
- The body does it in order: hips, then chest, shoulder, elbow, hand, the weapon last; cloth and hair two pictures later. In the wind-up the chest turns against the hips, the spine bends, the head looks at the target. An arm is never a straight rod turning round the shoulder.
- Nothing freezes: no picture equals the one before. In a held pose he still sinks, breathes, settles; cloth and hair move on.
- MEASURE: between two pictures outside the blow no joint moves farther than a sixth of his height; the path of hand and weapon has no corner; no two pictures alike. A mend never makes the blow smaller: the force card is run again.

## HANDS AND FEET (his words on the Mage: "Her off hand is doing some weird stuff during some of the animations"; on the Brawler: "Watch the brawlers ankles, the feet are getting weird")
- A hand is on the weapon or at ease: no jumping there and back, no spread fingers, no claw, no hand at the ear.
- A foot has heel, arch and toes and bends only at the ankle, toes up 20 degrees at most, pointed 50 at most. The standing sole lies flat, the pushing foot stands on its ball. Wraps and boots go round the ankle, never round the middle of the foot.
- Look at both, enlarged, in every move from all eight sides, before the film.

## TRAILS
Painted sweeps with a body (white at the weapon, clear cyan, deeper strokes running out behind), never flat wedges, hairlines, corners, thin sticks or upright spikes of light. Pattern: `origin/art/first-brawler-whole` 4fd0b5acd.

## Lean
This week's room is shared by twelve heroes. Work alone, no helpers. No picture is opened twice without need, no long log printed, no whole suite: the force cards, check_first, the finger test once, texts, pack_pictures --names. No paid generation. Commit messages carry the report; nothing in them about the owner's person or plans, no model names.
