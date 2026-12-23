THE FLESHMANCER, PAINTED AGAIN (floor 5's boss)
===============================================
Base: feat/entrance-fleshmancer-2 aca73de601e4db5c1d86516c7b649e3b68d67f8d (all the entrances on one stage, and his new one). Your branch: art/fleshmancer-anew. Switch FLESH_ANEW (`--fleshanew=1`), OFF.

WHY
The owner has seen the salt worm and says it makes the rest of the game look bad. Floors 1 to 5 are being redone now, places and people. All the old bosses were laid side by side: the Fleshmancer falls off the
most, and he is the one who ends the first five floors.

WHAT IS WRONG TODAY (looked at large, and as the phone shows him)
- At one times he is a small dark plum lump beside a stick: one sees the skull on the staff, not HIM. His hands, meant to be the heart of him, are a few dots.
- The robe is flat: two plums and a black. No fold, no weight, no light of the skull's fire on it; on a dark floor its lower half is gone.
- He is meant to be a head taller than the knight and upright; he looks shorter: crouched, shoulders sunk.
- His spells fill the room by count, not by force: dots and thin lines.

WHO HE IS (the owner's own picks; all of them stand)
- "a very powerful cultist fleshmancer. He is the one creating the ossuary guys and the giant amalgamation. This guy is tough. Hes human sized, but He has crazy spells that fill the room and you have to dodge
  around to avoid them." And: "The fleshmancer needs a teleport to move around the arena."
- "Hooded priest, hands of power": robe and deep hood, the face hidden in the dark but for pink eyes; long bony fingers that glow; the magic is all in his hands.
- "A staff topped with a skull": a tall staff of fused bone, a burning skull at its head.
- "Glides, feet just off the floor": unnaturally smooth, robes trailing, then a sudden lurch when he casts.
- "Nothing gory": bone, robe and pink fire, never blood or open flesh.
- "His own dead drag him down" (his death). His blow: bone shards from the skull. His big spells: rings of hands, raise the dead, sweeping fire.
THE SAME MAN, THEN. Human sized: a head taller than the knight, upright, broad under the mantle. He does not become a giant: his SPELLS are what is huge.

WHAT WE WANT
1. PAINTED AS THE SALT WORM IS (HELPERS.md section 9). Heavy old cloth in big folds with hard shadow in them; the mantle a thing of its own, stiff, bone sewn along its edge; the ribs that close over his hood
   real bone that throws a shadow on the cloth; the staff grown together out of long bones. TWO LIGHTS: the place's, cold, from the upper left; and the skull's fire, warm pink and gold, which MOVES with the staff
   and lies on his arm, his mantle, the hood's rim, the floor and on whoever stands near. Six or seven tones a material that turn to violet and indigo in the dark, hardly any ink, the enemy's one-dot
   edge. In the hood black, and two hot points: the rim is lit, the face never seen.
   THE HANDS half as big again as a man's: in every great moment each finger is seen at one times.
2. CLOTH THAT LAGS: he glides, the robe trails a beat behind, curls up under him as he halts, whips round him as he casts (src/engine/tails.ts and what the heroes' new painters do with it).
3. HIS MOVES WITH THE WHOLE BODY, their times, reaches and numbers as today to the frame (docs/art/ATTACK_STANDARD.md; the owner: "as big and wild and kinetic and weighty as possible. I'd rather it be a notch
   too high than a notch too low"):
   - THE SHARDS: the staff hauled back over his shoulder with both arms, his body bent like a bow; bone breaks up out of the floor before him: real pieces as long as his forearm, turning in the light; hammered over.
   - THE RINGS OF HANDS: he rises half his height off the floor with both arms flung up, hangs, and comes down on the staff with all of himself; arms of bone to the elbow break out ring by ring, clawing, floor
     stones flying.
   - THE FIRE: the skull's jaw drops wide; a stream of painted fire in big torn tongues, nearly white at its root, pink at its torn edge; it drags him round, he leans against its push.
   - RAISE THE DEAD: as in his new entrance: the open hand, the pull, they come.
   - THE TELEPORT: his dead seize him by hem and arms and haul him under, he goes down fighting; where he will come up the floor swells first and breaks.
   - STRUCK: he folds over the blow, the fire in the skull gutters. A heavy blow drops him out of his glide onto one hand.
   - HIS DEATH, the greatest moment: his own dead come for him, more and more hands, he beats at them with the staff, he is dragged under by the hood; last the staff, standing alone in the broken floor, and its skull goes out.
4. EIGHT TRUE SIDES, each really turned, never flipped.
5. What he sends out (shards, hands, fire, pits, the marks) painted at the same bar. No beads, no comic bursts, no clean hoops.

STEP 1, STILLS (docs/audit/2026-12-23/fleshmancer3/)
look.png: TODAY above, NEW below: the eight sides at four times; one of each at twelve; and both in the running game on floor 5 at one times beside the hero (phone 1266x585, touch).
poses.png: from the running game, each of his six moves and his death at the moment of greatest force, with what it sends out.
Report's first line exactly: "FLESHMANCER ANEW: STILLS". Then GO ON WITHOUT WAITING to the motion unless I have written.
STEP 2: everything baked, in the game behind the switch; his entrance takes the new figure (same scene, same times; a film of it too). Force cards for the shards' hammer and the rings' slam. Film he_fights.mp4 (60 to
75 s with sound): a real fight, his life real, with rings, fire, a raise, a teleport and his death. Checks: `--only=boss --floor=5` once with the switch on, once off; `--only=bossintro --bosskind=fleshmancer`.
Report's first line exactly: "FLESHMANCER ANEW: HE FIGHTS". Then end your turn.
Budget: 40 MB in memory while he fights (one byte a dot with a list of colours), 9 MB on disk.

WHERE THINGS ARE. src/art/fleshmancer.ts (his bones, look, brief), fleshmancer_action.ts (his moves), fleshmancer_action_fx.ts, fm_spells.ts; godot/scripts/fleshmancer.gd, perils.gd (his block). The tool the
heroes are painted with now, for figures of just this size: `git show b57dbc94a78b6d3576f605a106e9bcbf528b7e8e:src/art/anew_solid.ts` and `anew_marched.ts` (branch art/warrior-anew; ten points at its head). The worm:
c86900763:src/art/salt_worm.ts. The dead painted anew, his raised ones too: art/prison-dead 72306b6e (switch DEAD_ANEW): do not bring it in, but let him stand well beside them. The mini fleshmancer is another
helper's (art/prison-cult): leave it.
