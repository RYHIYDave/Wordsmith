# THE WARRIOR MOVES ANEW (the pattern for every hero after him)

The heroes have been painted at the level of the salt worm; they still MOVE as they did. The first thing a player sees, thousands of times, is the Warrior's strike. The attacks of all heroes are to be redrawn, and he is first: what he becomes, the others follow.

## Your start
feat/all-heroes-2: he stands in it painted anew, off: `--warrioranew=1` (godot/scripts/warrior_anew.gd). Painter: src/art/warrior_anew.ts, which paints ANY posed skeleton, so a new move is new keys and a bake. Today's keys: src/art/warrior_up_moves.ts (sword), warrior_up_axe_moves.ts, warrior_up_hammer_moves.ts; the skeleton: src/art/skeleton.ts; the bake:
tools/warrior_anew_bake.mjs. What is painted over his moves in the game (the sweep, the scarf, the weapon's points) hangs on the bones: it must go with the new keys.
THE LAW: docs/art/ATTACK_STANDARD.md, whole. And the owner's own words on movement: "as big and wild and kinetic and weighty as possible.  I'd rather it be a notch too high than a notch too low"; "Like the wind up and wind down are big but the actual punch is lightning quick"; and of a weak hit: "Where's the action?  Where's the weight and force?"

## What stays
- His STANCE, his RUN and his town stance: "Just make him move like he used to." They were corrected by the owner more than once. Not touched. Leg lengths, proportions, height: not touched.
- WHAT his moves are, and WHEN and WHERE each one strikes: a blow lands at the same moment, with the same reach, and is over at the same time (src/game/defs.ts TUNE; the head of warrior_up_moves.ts; godot/scripts for the hero). The hand feels no difference; the eye does.
- Eight true sides. Never mirrored. Two hands on the hilt where he has them today.

## What is weak today
In the strike his feet are nailed down and his chest hardly turns: the arms carry a sword past a standing man. The two swings read as one picture flipped. The whirl is a top on a stick: upright, arms level. The lunge slides. Struck, he nods. In the fall he does what everybody does: "too many death animations are fall to knees, then fall forward, elbows out".

## What he becomes: A HEAVY MAN BEHIND A HEAVIER SWORD
The sword is as long as he is and he throws himself after it. Every blow starts in the back foot, goes through the hips and the back, and the blade comes LAST and goes furthest; then its weight drags HIM on, and he uses that for the next one. He is never upright in a blow and never in the same line twice.
1. STRIKE (tap): THREE cuts, each its own shape, each beginning where the one before ended; they follow each other as the taps do (after a pause it is the first again; if the game's rules know only two swings, tell the picture only: which cut is shown changes nothing in what it does).
   ONE, from behind the right shoulder down across him: a full stride into it, the front foot stamps, the back heel comes off the floor, the blade ends low behind his left side, his back half turned to the enemy.
   TWO, out of that twist: he pivots on the front foot, the whole back unwinds, the blade comes up and across, edge first, and carries both his arms high.
   THREE, from up there: both hands, over the head, up on his toes, for two frames he hangs; then everything he weighs comes down through the point; knees bend, the skirt and the scarf fly up as he goes down.
2. WHIRL and WHIRLWIND (hold): he does not spin round a pole: he is a hammer thrower: leaning far back against the pull of the blade, knees deep, feet crossing, the blade tilted, high behind and low in front; WHIRL is one turn, wound up a quarter turn the other way first, and he has to catch himself at the end; the WHIRLWIND builds: each turn lower and wider, the ground dust dragged round.
3. THE SWIPE (whatever it is in the game today: the lunge or leap): a coil till the back knee nearly touches the floor, then one line from the back heel to the point, both feet off the ground in the middle.
4. HIS OTHER BLOWS that the game can give him (slam, thrust, quake: list them from the code): the same treatment, each its own outline in its greatest frame.
5. STRUCK, front and back: the blow goes through him: the head last, a step back that has to be caught, then the shoulder comes forward again, angry. Short: it costs the player no more time than today.
6. THE FALL: his own: he is hit, turns half round, drives the sword into the floor and hangs on it with both hands; the hands slip down the blade one after the other; he sits back against it, the head sinks; the glow of the blade goes out last. He never goes to his knees and onto his face.
7. AT REST, now and then (his stance itself unchanged): he shifts the sword to the other shoulder; rolls the neck; looks behind him.
Nothing at or near the hips toward the hilt, in no frame, from no side. Nothing passes through him: the blade goes round the body, never through it. Hands stay closed on the hilt with a wrist behind them. The scarf and the skirt come after everything, stepped 120 times a second.

## Steps
1 POSES, bare (no sweep, no flash): docs/audit/2026-12-23/heroes/warrior_new_moves.png: each move in five to seven keys, TODAY above, NEW below, at six times, seen from the side a player sees most and from behind; and outline.png: the greatest frame of each, filled with one flat colour, at one times. `node tools/force_card.mjs --body` on the strike's three cuts and the whirl: PASS,
  over the bar and not on it. Report "WARRIOR MOVES: POSES". Then GO ON WITHOUT WAITING unless a message has come.
2 THE SWORD, all of it in the game: switch WARRIOR_MOVES, `--warriormoves=1`, off; every list his sword needs, eight sides, dungeon and town, his unique swords with them. Film warrior_moves.mp4 (50 to 70 s, sound, 1266x584): the same twelve seconds of play TODAY and then NEW, one after the other, captions at the top; then a whole room, a big one, a boss's first
  half minute; a slow piece at a third of the speed. Report "WARRIOR MOVES: HE FIGHTS". Then end your turn. The axe and the hammer come after the answer, with bodies of their own (an axe hooks and tears loose, a hammer falls).
SAY IN THE REPORT, move by move: when the blow lands today and now (it must be equal), how far the body goes, how far the blade travels, and what you would do for the other heroes the same way.
