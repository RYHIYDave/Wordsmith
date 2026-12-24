# SWIPE AND HOLD FOR EVERY HERO, THE SWIPE A PLAIN ROLL

The owner, 23 December: "I'd like swipe and hold to be in for all characters as well.  With the swipe being a generic roll". He said yes to the moves on 13 December and half of them are built. You bring what is built into Friday's game, make ONE FRAME out of it that any hero can use, build what is missing, and hand the frame early to the helper of the six new heroes.

START: Friday's release commit d1e193b288e0d11ffa263c152729aa1288c41acf. Branch feat/swipe-hold-all. HELPERS.md on my branch first.

## What there is
- In the game today, behind TRY: SWIPE+HOLD in the pause panel (off): godot/scripts/swipe_hold.gd (the gesture told apart on a phone, with one hand, a controller, keys), roll.gd (the plain roll: 3 tiles in 0.3 s, untouchable 0.22 s, again after 1.5 s, from level 1), talents.gd ROLL_TWIGS (one stone in each tree turns the roll). Design: docs/design/swipe_hold.md. With it on, the held swipe is still each class's OLD swipe move.
- On build/aimed-swipe-hold 6cf97deb323a7954197914cdb47f315569684597 (its base 9c8200bf5, 12 December): the NEW moves, aimed by hand, charged or poured out: aimed.gd, the Warrior's Lunge (heroes/warrior_lunge.gd), the Mage's Beam (mage_beam.gd), the Ranger's Power Draw (ranger_draw.gd), check_aimed.gd with 18, 31 and 42 checks, their pictures (assets/heroes/aimed-*.json), src/art/warrior_lunge2.ts, mage_beam_walk.ts, ranger_power_draw.ts, tools/godot_bake_aimed.ts. Bring it over as a diff without docs (`git diff 9c8200bf5 6cf97deb3 -- . ':!docs'`).

## What he decided (his words where quoted)
- "It really needs to be something that you would manually aim and has some sort of a charge or channeling effect."
- "These should have a pretty substantial cooldown": 15 s for all but the Hellgate (18 s), counted from when it is let go or ends.
- The Lunge charges in steps at 0.8, 1.6 and 2.4 s and lets go by itself at 4 s ("slower" was his word); every charge keeps that pace.
- The Beam: "She should be able to move and beam at the same time"; her hair and coat blown back.
- The hammer: "It doesn't charge, it's just keeps going as long as you hold it, but the turn radius is kinda hard to control.  Really good in a hallway, not great in a big open room."
- The Demon: "I'd rather the demon sink into the floor and pop up in the explosion.  That's more sinister".
- The Brawler: "Let's do hundred fists.  Need a kick option for the talent tree".

## How every one works
Swipe, then keep the thumb down: the move starts as the thumb stops, the way it was swiped. Slide the thumb and the aim turns; a cyan line or ring on the floor shows exactly where it will go (with AUTO AIM it starts on the locked enemy). A CHARGE builds in three steps, a flash and a tick at each, stays full, goes by itself at 4 s. A CHANNEL pours while held, up to its limit, using mana as it goes. Lift: it goes, or stops, and the wait begins. A stun breaks it and spends it. Controller: hold A, aim with the right stick, let go. Keys and mouse: hold Space, aim with the mouse. One hand: swipe, then tap within 0.35 s and keep that tap held. Its words stay in the swipe's slots.

## The moves still to build (starting numbers, of a tap's hit)
- WARRIOR, axe: CHARGED LEAPING CHOP. Crouched, axe drawn back, a landing ring slides out along the aim 2, 4, 6 tiles by step; he leaps to it and splits the floor: 1.6 tiles round, 160, 260, 420%. 14 mana.
- WARRIOR, hammer: BULL RUSH (channel). Head down he keeps going while held; whatever is in the way is struck and carried along; the thumb steers him in a wide circle; lift to stop. 14 mana.
- THE DEMON: HELLGATE (charge). A burning sigil lies where the thumb puts it, up to 7 tiles off, and grows 1.5, 2.5, 3.5 tiles across; who stands on it is slowed. Let go: he sinks into the floor where he stands and rises out of the gate as it bursts: 180, 280, 450%, thrown up and set burning; at full it stays open 2 s as a pool of fire. 16 mana, 18 s. THE WARLOCK (he stays in the game for those who own him) has the same gate, without sinking: he walks at 40% while he holds it.
- TINKERER: SALVO (charge). She shoulders a rocket pod, a cyan laser runs out 10 tiles, the thumb sweeps it; an enemy it stays on for 0.25 s is marked with a ring and a beep, up to 4 marks, each mark a step, one enemy may take two. Let go: a rocket curls out to each mark in 0.6 s, bursts 1.2 tiles round, 150%. No marks: one rocket straight down the laser. Her Golem fires at each mark too. She walks at 40%. 14 mana.
- BRAWLER: HUNDRED FISTS (channel, 3 s at most). 8 punches a second, each 35%, at everything in a short cone 1.6 tiles before him; he pushes on a tile a second, the thumb steers him. Lift: a finishing uppercut, 250%, throwing the one before him into the air. 10 mana.
- THE TREE'S TURNS, one stone each: Lunge SKEWER (the first he runs through is carried to where he stops and slammed down); Power Draw BARRAGE (a channel: 8 arrows a second at 60%, in a narrow fan the thumb sweeps, 2.5 s); Beam PRISM (splits in three past what it hits); Hellgate THE MAW (while it charges it drags enemies within 3 tiles to its middle); Salvo CLUSTER (each rocket breaks into three); Hundred Fists HUNDRED KICKS (5 a second, 50%, a wider arc, knocks back, ends in a leaping axe kick, 1.5 tiles round).
- Talents that still speak of the old swipe moves (the Warrior's for his lunge and leap, the Ranger's for his trap, the Tinkerer's Smoke Screen and Blast Jump, ...): list them all from talents.gd, then make each speak of and do something true with the new way on; with it off they are as today.

## The frame (step 1, first and fast: another helper waits for it)
aimed.gd so that a hero's big move is ONE small file: charge or channel, step times, reach by step, ring or line, what the body plays (`big_in, big_1, big_2, big_3, big_go, big_end`; a channel `big_in, big_on, big_end`; `big_walk`), what happens when let go, its wait, its cost, its button, its words. The three built ones moved onto it, their checks as green as before. The plain roll plays a hero's own list `roll` when he has one, else what it plays today. ONE switch for all of it: SWIPE_HOLD_ALL (`--swipeholdall=1`), off; on, it takes the place of the TRY row in the pause panel; a row of its own on the test page (test_page.gd: "Swipe rolls, swipe and hold is the big move").
Report "SWIPE AND HOLD: THE FRAME" with HOW.md (one page: how to give a hero his big move). Then go on without waiting.

## Then
Step 2: the five missing moves and the tree's turns, with today's pictures as stand-ins where a move has none of its own: the painted ones come from other helpers into the same lists. What a move throws, burns or leaves on the floor comes from the attack kit (art/attacks-anew-2, KIT.md, MATERIALS.md there), never from the old smooth glows.
What the player sees on the floor: ONE thin cyan line or ring, no dashes, no fans, no discs of colour.
Step 3: the HUD's button: small, the roll's mark and the big move's picture with its wait running round it; the lesson card the first time ("Swipe to roll. Swipe and keep your thumb down for LUNGE."); the pause panel's table of controls.
Step 4: how strong: each hero with it and without it on floors 1, 8 and 15 by the game's own player: the big move about one seventh of all he deals; no boss shorter than 40 s because of it.
Report "SWIPE AND HOLD: EVERY HERO": table (move, step, reach, harm, wait, mana), checks with their last lines, one film for me (60 to 80 s, 1266x584, sound, under 12 MB, each move for some six seconds in a crowd, the hero's name at the top), what is still a stand-in. Then end your turn.

With the switch off nothing changes: a picture and a save compared before and after. Work alone, no helper agents. Push only to your branch. No paid generation; sounds: take the nearest the game has and name what is missing.
