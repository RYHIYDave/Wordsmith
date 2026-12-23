THE HEADSMAN, PAINTED AGAIN (floor 2's boss)
============================================
Base: 72fd99b79d188b263d8a9ab0dac1c7d662820dc4 (the game as it goes out this evening; his entrance is live in it). Your branch: art/headsman-anew. Switch HEADSMAN_ANEW (`--headsmananew=1`), OFF.

WHY
The owner has seen the salt worm and says it makes the rest of the game look bad. Floors 1 to 5 are being redone now: places, monsters, bosses. (Floor 2 itself is being painted by another helper, art/floor2-anew: an open prison yard at NIGHT
under the sky, a low moon behind the towers, torches, wind. Judge him on today's floor; nothing of his may depend on it. But think of the wind.)

WHAT IS WRONG TODAY (looked at large, and beside all the other bosses)
- The coat is one dark plum with a saw's edge of dots down its seams: no fold, no weight, no light. At one times he is a dark post with a red cone on it.
- The hood is a cone of paper, the same flat red all round.
- Arms and hands are tubes and balls, the gloves lumps.
- THE AXE, the reason he is a boss, is a small dark blue fan on a thin blue stick, as dark as he is; its edge a one-dot line.
- His strike is a smooth band of orange and pink, a slice of melon.

WHO HE IS (the owner's own words and picks; all of them stand)
- "I'd like the headsman completely redesigned to be sleeker and more agile." "Lean, with a long axe": tall and wiry, blood-red hood, a long axe he spins like a staff. "Darting dashes." "All new attacks."
- "The crescent head of the axe is weird, and I like the full coat look with the wiry frame underneath": a broad, solid blade; a long coat cut close over the wiry frame.
- "Bigger for sure, much bigger aoe on the hit with more force" (his vault's slam).
- "His hood falls empty" (his death): there was nobody in it.
- HIS ENTRANCE went through many rounds with the owner and has his yes: the whetstone drawn slowly along the edge, the axe stood up to the light, the hood snapping round to you, "Sharp enough to take your head.", the vault. Of an
  early round: "It looks like he's humping the axe." So: not a frame of its poses, times or story changes, and nothing ever comes near his hips or his lap toward the axe, in the scene or in the fight.
THE SAME MAN, THEN: his size, his bones, his moves; the axe's size too (BLADE_OUT, BLADE_TALL, AXE2_LEN).

ONE THING OF HIS LOOK CHANGES, and the owner will be shown it: THE HOOD'S PEAK. A stiff pointed hood standing up over a robe is the dress of a real hate group (HELPERS.md section 9). His stays tall, blood-red and empty, but its peak is
long, heavy cloth that falls over and hangs behind him to the shoulder blades. It is his banner: it lags behind his head, whips round after him in every dash, stands straight out behind him in the vault, and comes to rest last. In no
frame does it stand up.

WHAT WE WANT
1. PAINTED AS THE SALT WORM IS (HELPERS.md section 9): big shapes first, one light from the upper left and it is obeyed, his own hard shadows on himself, six or seven tones a material that turn to violet and indigo in the dark, hardly any
   ink, the enemy's one-dot edge. He is a dark man in a dark yard: the light along his left side must carry him; at one times one reads hood, blade, two hands, the coat's edge.
   - THE COAT: heavy old leather, split behind up to the belt, in few big folds with hard shadow in them, worn pale at shoulders and elbows; its LINING BLOOD-RED, seen only when he moves: every dash a flash of red. It hangs as a chain
     stepped 120 times a second (the Fleshmancer's new robe is done so).
   - THE MAN: wiry: wrists, forearms and fingers wrapped in black leather, a belt slantwise over the chest, real hands closed round the haft. In the hood black, and two hot points.
   - THE AXE: the brightest thing on him. The blade's broad sides dark steel in one clean plane that takes the moon as he turns it; a ground edge two dots wide and nearly white; nicks in it; the wedge's thickness seen. The haft dark wood
     bound in iron, worn pale where his hands go.
2. HIS STRIKES ARE STEEL, NOT MELON. The blade itself seen at two or three places of its way, torn, thinner behind, the enemy's pink only at the cutting side, gone in frames; dust and chips where it bites; his own coat pulled after it.
   THE WHEEL: an axe whirling, seen at several places of its circle, never a disc.
3. HIS MOVES WITH THE WHOLE BODY, their times, reaches and numbers as today to the frame (docs/art/ATTACK_STANDARD.md; the owner: "as big and wild and kinetic and weighty as possible. I'd rather it be a notch too high than a notch too low"):
   - THE PROWL: long, quiet steps, the axe low and level, the hood never moving up or down: a cat.
   - THE LUNGE: coiled over the back foot, then all his length laid behind the blade as it goes round low ACROSS you; two frames; he slides on after it.
   - THE DASHES: gone from one place, there in the next, coat and peak still arriving.
   - THE FLURRY: three darts, three different cuts: up from the right, back from the left, the third over the head and into the floor.
   - THE BLADE WHEEL: he drives on behind it, bent low, the haft running through his hands.
   - THE VAULT, his greatest: the spike set, up the haft, he HANGS over you against the sky, the broad side of the blade to the eye; down; the yard's slabs tilt and throw dust; he crouches behind the standing blade.
   - THE BOUND BACK. STRUCK: folded over the blow, the peak flung forward over his face. A HEAVY BLOW: he spins with it and catches himself on the axe.
   - HIS DEATH, the greatest moment: he stands; the axe goes first and rings; the coat sinks in on nothing, fold by fold; the hood comes down last and slips off, empty; the wind takes the peak once more.
4. EIGHT TRUE SIDES, each really turned, never flipped: he is right-handed from every side.
5. What he sends out (sparks, the slam, the marks) painted at the same bar. No comic bursts, no clean hoops, no dotted rings.

STEP 1, STILLS (docs/audit/2026-12-23/headsman3/)
look.png: TODAY above, NEW below: the eight sides at four times; one of each at twelve; and both in the running game on floor 2 at one times beside the hero (phone 1266x585, touch).
hood.png: the hood close, from the front, a side and behind: standing, in a dash, in the vault, struck. Small, TODAY beside it.
poses.png: from the running game, each of his moves and his death at the moment of greatest force, and four moments of his entrance.
Report's first line exactly: "HEADSMAN ANEW: STILLS". Then GO ON WITHOUT WAITING to the motion unless I have written.
STEP 2: everything baked, in the game behind the switch; his entrance takes the new figure (src/art/headsman2_scene.ts, _whet, _light, _turn, _entrance; tools/godot_bake_entrance_move.ts; godot/scripts/boss_cines/headsman.gd): same scene, same
times; the hanging peak never across the blade or his eyes. Force cards for the lunge and the vault. Film he_fights.mp4 (60 to 75 s with sound): his entrance, then a real fight, his life real, every move, his death. Checks: `--only=boss
--floor=2` once with the switch on, once off; `--only=bossintro --bosskind=headsman` both ways; tests/headsman2.test.ts and headsman2_entrance.test.ts.
Report's first line exactly: "HEADSMAN ANEW: HE FIGHTS". Then end your turn.
Budget: 20 MB held in a real fight (one byte a dot with a list of colours, read a side and a move at a time: branch art/fleshmancer-anew, f0ed432d53bbc67251f84491568dcd85eb7b8f38, godot/scripts/fleshmancer_anew.gd does it), 9 MB on disk.
DEADLINESS stays as it is: no number, reach or time changes.

WHERE THINGS ARE. src/art/headsman2.ts (bones, look, brief), headsman2_moves.ts (his moves), headsman2_shots.ts (what they do to the floor); godot/scripts/headsman.gd, headsman_entrance_times.gd. The tool the new figures are painted with:
src/art/anew_solid.ts, take it from the Fleshmancer's branch (two lights, cloth as a chain); `steady` in the Ranger's (dd13ed951f00a59c0ad696fd94c7878edc1837b7) takes the flicker out of a standing figure. Add to that file as little as you
can: several figures share it. The worm: c86900763:src/art/salt_worm.ts.
