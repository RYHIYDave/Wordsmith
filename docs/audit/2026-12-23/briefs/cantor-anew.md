THE CANTOR, PAINTED AGAIN (floor 8's boss)
==========================================
Base: feat/all-entrances 9837188a15763d75478c1dfdfb0fbfe470dc32ba (it holds his entrance). Your branch: art/cantor-anew. Switch CANTOR_ANEW (`--cantoranew=1`), OFF.

WHY
The owner has seen the salt worm and says it makes the rest of the game look bad. All the old bosses were laid side by side; the Cantor is one of the weakest to look at, and one of the best ideas we have.

WHAT IS WRONG TODAY (looked at large, and as the phone shows him)
- A purple post with a comb behind it. The pipes are a flat fan of parallel sticks: none is round, none throws a shadow.
- His head is an egg without a face. The robe is a cone with three flat stripes. The bell is three dots.
- His voice is two dotted hoops of pink squares on the ground.

WHO HE IS (the owner's own picks; all of them stand)
- The cult's choirmaster, leading the chant down the supply road; everything he does echoes off the canyon walls a beat later.
- "Tall and gaunt, menacing": half again your height, robed, looming over you like a preacher over his flock.
- "Bone pipes rising from his back": a fan of bone organ pipes grows from his shoulders; they blast pink when he shouts.
- "Stately, then sudden": slow and grand, conducting with sweeping arms; then he lunges fast.
- "A long staff topped with a bell": he strikes with the staff, and the bell rings with every blow.
- "His last note tears him apart": he screams one last note; his pipes crack, he shatters, and his echoes ring on and fade after him.
- NEVER a wizard in a pointy hat: he is a singer and a preacher, not a spellcaster. His sound: a choir of voices, echoing.
- His look, with the owner's yes: the cult's violet and pink; bare-headed, a long gaunt hairless head, the eyes pink, the mouth a dark slot that burns when he sings; a mantle and a robe to the floor, a pink stole; long
  bony hands, the left raised as if to lead a choir; the staff in his right hand, a crook at its head with a bronze bell in it; nine pipes of bone behind his head, the middle one tallest, their mouths glowing.
THE SAME MAN, THEN, his size as today.

WHAT WE WANT
1. PAINTED AS THE SALT WORM IS (HELPERS.md section 9): one light from the upper left and it is obeyed, his own hard shadows on himself, six or seven tones a material that turn to violet and indigo in the dark, hardly
   any ink, the enemy's one-dot edge. His floor is a canyon BY DAY: he must stand out on a bright floor.
   - THE PIPES: round hollow bones, each its own length and thickness, some cracked, bound with iron bands, grown out through the mantle from between his shoulder blades; light runs down one side of each and each throws its
     shadow on the next; in their mouths a glow, and breath: dust blown out of them. THEY BREATHE WITH HIM: they spread as he draws breath and shudder as he sings.
   - THE MAN: a high forehead, hollow cheeks, a long jaw that opens too wide; the burning slot of his mouth lights his chin and his collar. Heavy cloth in few big folds, the mantle with its own weight, the stole lagging behind.
   - THE BELL as big as his head, bronze, dented, with a clapper that swings and strikes.
2. HIS VOICE IS FORCE, NOT HOOPS. One sees what it does: dust leaps off the ground in a torn front, pebbles hop, scrub lies flat, his own robe is pressed to him, and in the front of it a pink light. Where it strikes the
   canyon's wall stones break off, and from there it comes back. His sound-copies are he himself shaken into bands, see-through, out of step.
3. HIS MOVES WITH THE WHOLE BODY, their times, reaches and numbers as today to the frame (docs/art/ATTACK_STANDARD.md; the owner: "as big and wild and kinetic and weighty as possible. I'd rather it be a notch too high than a
   notch too low"):
   - THE PROCESSION: slow, the staff set down at every second step, the bell tolling with it.
   - THE STRIKE: the staff lifted to the sky in both hands, he stands to his full height, HELD; then all his length thrown forward in two frames, the bell strikes the ground and tolls; the echo strikes the same spot a beat later.
   - THE SHOUT: he draws breath, bends back, the pipes open wide, dust is drawn toward him, HELD; then bent forward over his knees he lets all nine go.
   - THE COPIES: the bell rung three times over his head, each stroke shaking one of him loose.
   - THE ROCKFALL: the staff rammed into the ground, both arms up to the canyon's rim (up, never out: no crucifix), he sings; the rim cracks; the rocks are real blocks.
   - STRUCK; A HEAVY BLOW: a wrong note out of the pipes, one of them cracks and stays cracked.
   - HIS DEATH, the greatest moment: he holds the note; the pipes burst one after another from the outside in, his robe goes to ribbons in his own voice, he is gone; the bell rolls on alone over the ground and tolls once more.
4. EIGHT TRUE SIDES, each really turned, never flipped (the pipes from the side are a fan seen edge-on: give them depth).

STEP 1, STILLS (docs/audit/2026-12-23/cantor3/)
look.png: TODAY above, NEW below: the eight sides at four times; one of each at twelve; and both in the running game on floor 8 at one times beside the hero (phone 1266x585, touch).
poses.png: from the running game, each of his moves and his death at the moment of greatest force, with what it sends out.
Report's first line exactly: "CANTOR ANEW: STILLS". Then GO ON WITHOUT WAITING to the motion unless I have written.
STEP 2: everything baked, in the game behind the switch; his entrance (boss_cines/cantor.gd, it has the owner's yes) takes the new figure: same scene, same times; a film of it too. Force cards for the strike and the shout. Film
he_fights.mp4 (60 to 75 s with sound): a real fight, his life real, every move and his death. Checks: `--only=boss --floor=8` once with the switch on, once off; `--only=bossintro --bosskind=cantor`.
Report's first line exactly: "CANTOR ANEW: HE FIGHTS". Then end your turn.
Budget: 45 MB in memory while he fights (one byte a dot with a list of colours), 10 MB on disk.

WHERE THINGS ARE. src/art/cantor.ts (his bones, look, brief), src/art/act1_figs/cantor.ts, src/art/cantor_scene.ts (his entrance); godot/scripts/act1/cantor.gd, cantor_marks.gd; tests/cantor_shape.ts. The tool the heroes are
painted with now: `git show b57dbc94a78b6d3576f605a106e9bcbf528b7e8e:src/art/anew_solid.ts` and `anew_marched.ts` (branch art/warrior-anew; ten points at its head). The worm: c86900763:src/art/salt_worm.ts.
