THE SMALL BOSSES, PAINTED AGAIN (floors 11, 14, 16, 17, 18, 19)
================================================================
Six bosses, one page, one artist each. Your prompt names yours; read the common part and your own section (the others' first lines too: no two may look alike).

WHY
The owner has seen the salt worm and says it makes the rest of the game look bad. Laid side by side, these six are the weakest bosses we have: a hero's bones in a dress. At one times on a phone they are a coloured post of 60 to 75 dots with a
few bright dots where the face is. No light falls on them, nothing on them has weight, and nobody would guess "boss" from the outline. How they FIGHT the owner has picked, seen and passed, move by move. So: the same person, the same moves, times,
reaches and numbers; the painting, the body and the outline are new.

WHAT HOLDS FOR ALL SIX
1. PAINTED AS THE SALT WORM IS (HELPERS.md section 9): a true solid of big shapes, one light from the upper left that is obeyed (a third of the figure really dark), sharp shadows on itself, six or seven tones a material that turn to violet and indigo in
   the dark, each material its own answer to light, hardly any ink, the enemy's one-dot edge.
2. BIGGER. He or she grows by about a quarter over the height in the game today (measure it first, the hero is 58 dots; the King by a sixth, the Crier by an eighth). The body's circle on the floor, reaches, times and life stay as they are. Whatever is laid over the head (bar, word signs, marks) goes to the new height.
3. AN OUTLINE OF ITS OWN. First of all a picture outline.png: your figure filled with ONE flat colour, eight sides, standing, walking and in the greatest blow, at one times, the hero beside it. One must be able to say who it is without a face or a colour. If it
   reads as a post, a bell or a hand, change the shapes before you paint a single tone.
4. THE FACE (or mask) IS THE LIGHTEST THING, large, whole, and read first at one times.
5. THE BODY DOES THE BLOW (docs/art/ATTACK_STANDARD.md; the owner: "as big and wild and kinetic and weighty as possible. I'd rather it be a notch too high than a notch too low"): feet, hips, back, shoulder, arm; cloth, hair and whatever hangs comes after, as a
   chain stepped 120 times a second (the Fleshmancer's new robe). No blow becomes smaller or slower.
6. EIGHT TRUE SIDES, each really turned, never flipped; whoever is right-handed is right-handed from every side.
7. What they send out (sparks, rings, glass, vines, light on the floor) at the same bar: flat pieces with edges, no clean hoops, no comic bursts, no dotted rings, no soft glow, no smooth bands.
8. THE ENTRANCE takes the new figure: same scene, same beats, same times, same line. One figure through the whole scene.
9. Nothing at or near the hips toward a weapon or a pole, in no frame.

STEP 1, STILLS (docs/audit/2026-12-23/<yours>3/): outline.png (above). look.png: TODAY above, NEW below: eight sides at four times; one of each at twelve; both in the running game at one times beside the hero in the boss's own hall (phone 1266x585, touch).
poses.png: from the running game, each move and the death at the moment of greatest force, and four moments of the entrance.
Report's first line exactly "<NAME> ANEW: STILLS". Then GO ON WITHOUT WAITING unless I have written.
STEP 2, MOTION: everything baked and in the game behind the switch (OFF), entrance included. Force cards for the two greatest blows. he_fights.mp4 (60 to 75 s with sound): the entrance, then a real fight with real life and every move, the death.
Checks: `--only=boss --floor=N` once with the switch on, once off; `--only=bossintro --bosskind=<kind>` both ways; the unit tests that name your boss.
Report's first line exactly "<NAME> ANEW: HE FIGHTS" (or SHE). Then end your turn.
BUDGET: 25 MB held in a real fight (one byte a dot with a list of colours, read a side and a move at a time: branch art/fleshmancer-anew, cace451b47e7380cbe3e41cb5612edbce4c843a4, godot/scripts/fleshmancer_anew.gd does it), 10 MB on disk. DEADLINESS as it is.
THE TOOL: src/art/anew_solid.ts from that same branch (two lights, fire, cloth as a chain). Add to that file as little as you can: several figures share it. The worm: c8690076324a48ac28a3dad2145983b95cf01262:src/art/salt_worm.ts.
WHERE THE OWNER'S PICKS STAND: docs/mockups/ in your checkout; each section names the page. Read it: what he chose about looks and moves is a fact.


FLOOR 14, THE PHYSICIAN (`physician`)   branch art/physician-anew   switch PHYSICIAN_ANEW, `--physiciananew=1`
Pages: docs/mockups/act2_housequiet/README.md ("Its boss"), docs/mockups/action_f14_physician/README.md. Code: src/art/physician*.ts, godot/scripts/act2/physician.gd, ph_marks.gd. Your starting commit holds his newest entrance (the next bed).
TODAY: black cloth on dark boards. A hat, a white sliver, two thin lines in his hands.
WHO: a beaked plague doctor, "tall and thin, stooped like a heron, precise and unhurried, then the sudden lunge". He draws out words, never blood.
NEW: A HERON IN WAXED CLOTH. The coat is waxed leather: it does not take light softly, it throws it back in long hard strips, pale green from the ward's lamps, and between them it is black violet: so he is SEEN in the dark. A short cape in two halves, like folded wings:
in the lunge they open. The MASK: a great beak of old bone as long as his forearm, a seam of black stitches along it, a crack; two round glasses, and behind them one burning point each; seen from the front the beak comes AT you, foreshortened, and is still a beak.
The broad hat throws a hard shadow over the mask's upper half; the glasses burn in it. THE SYRINGE as long as his arm: brass, thick glass, the quill; when a word is in it, it lights his glove and his beak from below. THE LENS of brass as wide as his hat: raised, one
sees his eye in it, monstrously large, blinking. His instruments are a fan of steel, each its own shape.
HOW HE MOVES: a wading bird: one leg lifted high, held, set down without a sound; THE HEAD STAYS STILL IN THE AIR while the body goes on under it, then jerks after it. When he looks at you the head tips over sideways, too far.
THE RAP: the whole length of him behind one cane. THE DRAW: folded small, then a straight line four times his width from back foot to quill. OPERATION, his greatest: the theatre dark, one hard white light on you, his shadow with the fan of steel thrown across the whole
floor before he strikes. DEATH: the hat rolls; he folds joint by joint like an umbrella; the words he took stand up out of him and go.


FLOOR 18, THE QUEEN OF GLASS (`gqueen`)   branch art/gqueen-anew   switch GQUEEN_ANEW, `--gqueenanew=1`
Pages: docs/mockups/queen/README.md, docs/mockups/glass_gallery/README.md, docs/gameplay/bosses/gqueen_tuned.md. Code: src/art/queen*.ts (hers, not the Carrion Queen's: check), godot/scripts for `gqueen`, her mirrors, src/art/reflections_up.ts.
TODAY: a violet post with a scribble of white on top; at one times nobody sees that she is made of glass, or that she has a face. The Princess of floor 16 is a violet post too.
WHO: “Cold and slow, then sudden (Recommended)”; tall and cold in silver and violet, a crown of glass spikes, the poisoned comb in her hand, her mirror talking to her. Never a cartoon witch, never gory.
NEW: GLASS IS HER MATERIAL, and she is the only one in the game who has it. The CROWN: real glass, long uneven splinters standing up like frozen water thrown from a bucket: each with one blazing edge, one dark edge and nothing between but what is behind it, and it throws small
torn lights over her shoulders and the floor, which wander as she turns. Mind the outline: seen in one colour it must be a crown, not fingers. The GOWN nearly black violet, heavy, narrow at the waist, and down its back and train hundreds of broken pieces of MIRROR sewn on
like scales: each piece is either dark or blazing, never grey, so that when she turns ONE FLASH RUNS DOWN HER from shoulder to hem. White skin, blue-black hair drawn back hard, a face of cruel calm, lips dark plum. THE COMB long as her forearm, six teeth like claws, violet
drops falling. SHE GLIDES: nothing of her moves but the train, and the head, which turns first.
HER BLOWS ARE SUDDEN: into the glass she goes in PANES: she breaks into eight flat pieces, each still showing her from another side, and the pieces are sucked through the frame; out of the other mirror the panes fly together into her, and the last to arrive is her face.
HER REFLECTIONS are true mirror images: the comb in the LEFT hand, two tones colder: whoever looks closely knows them. THE STAB: from a statue to full length in two frames. SHATTER, her greatest: every glass in the hall whitens, she lifts both arms, for one breath all of
them show HIM, the hero, from every side; then they go: long triangular pieces, turning, each flashing once. DEATH: a crack runs up her from hem to crown, light comes out of it; she looks into her mirror; she falls into pieces from the top down, the crown last, ringing.
Her spoken line is being changed by the owner: leave the sound alone.


FLOOR 17, THE PRINCE (`prince`)   branch art/prince-anew   switch PRINCE_ANEW, `--princeanew=1`
Pages: docs/mockups/prince/README.md, docs/mockups/masque/README.md. Code: src/art/prince*.ts, godot/scripts for `prince`. His entrance (through the mask's eyes, "No mask? Then wear mine.") has the owner's yes: same scene, new figure.
TODAY: a hotel porter: a small man in a buttoned red and blue suit with a yellow smear for a face and a thread for a sword.
WHO: “Yes, this brief (Recommended)”: a tall young man in a long velvet coat and a smiling gilt mask, with a rapier; fast and never still; he dances the whole fight. “like the prince with a rapier, dancing is going to need to be fast and constantly moving”. Under the mask only grey
fog. Never a jester or clown, never gory.
NEW: A BLACK FLOWER WITH A RED HEART. The COAT is his outline: black velvet to the calf, very full in the skirt, cut in four long panels, lined in scarlet: standing he is a slim black man with one red line down him; the moment he turns the panels fly up level and he is a
black and scarlet wheel, and as he stops they wrap round his legs and swing back. Velvet: nearly no light on its faces, a thin cold line on every edge of a fold. Shoulders broad, waist tight, long legs in black boots with a heel. THE MASK: polished gold, a whole face, too wide a
smile, the brightest thing in the hall: each turn of the head a flash runs over it; the eyes are holes with something dull pink far back; thick grey fog comes out from under it and out of his collar, more as he loses life. The bonnet's plume long and scarlet, always behind him.
THE RAPIER: a line of light as long as his leg, a swept gilt hilt; it bends when he sets its point down.
HOW HE MOVES: a ballroom dancer who is also a fencer: on the balls of his feet, the back straight as a rod, the free arm held round a partner who is not there; steps in time with the great clock; he never stands on both heels. In the waltz one sees her for moments: a partner of
fog in his arm, a gown, no face. THE THRUST: bent back like a bow, then ONE LINE from back heel to point. THE MASKS: a fan of gold faces, each smiling, held high behind his shoulder, then thrown across him with his whole back, each turning, light and dark. THE DANCE: the ring of partners is gowns and coats of fog,
turning, their gilt masks all toward you. MIDNIGHT, his greatest: he stops for the first time, looks up at the clock, arms wide; each stroke bends the whole hall (dust, candle flames and his coat go outward), a ring of torn dust and shaking light, no hoop. STRUCK: he makes a
dancer's step of it. DEATH: his mask cracks from the smile upward; he holds it with both hands; it falls; no face; the coat stands a moment, dances one more turn alone, and lies down empty. The mask still smiles on the floor.


FLOOR 16, THE PRINCESS (`princess`)   branch art/princess-anew   switch PRINCESS_ANEW, `--princessanew=1`
Pages: docs/mockups/swan_gardens/README.md (her brief, the look he locked, every word of his on her moves). Code: src/art/princess*.ts, spectral_steed.ts, garden_swans.ts, godot/scripts for `princess`.
TODAY: a lavender post with green dots on it. One sees neither nettles nor swans' white, and she and the Queen of floor 18 could be sisters.
WHO: a pale young woman a head taller than the knight, gliding without a sound, in a court gown gone pale, wound with the gardens' stinging nettles, the wild swans circling her; the spectral steed; “the nettle, viney vibe from the gardeners”. Never a child, never a corpse, no nettle shirt.
She never makes a sound but one whisper at her death.
NEW: THE GARDEN IS TAKING HER BACK. She must be known by GREEN AND WHITE, not by violet: the gown a pale faded violet, almost white where the light falls, torn at the hem into long feathers of cloth like a swan's wing; over it the nettles are a second, living garment: thick stems
as heavy as her wrists climbing round her from the hem to the shoulder, big saw-edged leaves that overlap like armour, white stinging hairs along them that catch the light as frost does; they creep, all the time. A crown of nettles grown together, wild, as wide as her shoulders,
leaves standing up and out. Long black hair in wet strands to her waist, some of it wound into the stems. A sad, clear, lit face with dark eyes. THE LASH: a vine as thick as her arm where she holds it, seen whole in the sweep, its leaves streaming. Floating: toes just off the ground,
pointed; the cloth hangs down past them and never drags. The steed: a horse of mist and moonlight with nettles for a mane, muscles one can name; HER GOWN LIES OVER ITS BACK AND FALLS DOWN BOTH SIDES (today it goes through the horse). The leaps are its greatest moments: gathered on the
haunches, stretched its whole length over you, the shadow of it on the grass. DEATH: the steed blows away, the nettles go grey and drop from her, and only a young woman in a torn gown is left on her knees; the swans leave.


FLOOR 19, THE KING (`gking`)   branch art/gking-anew   switch GKING_ANEW, `--gkinganew=1`
Pages: docs/mockups/king/README.md, docs/gameplay/bosses/gking_tuned.md. Code: src/art/king*.ts, godot/scripts for `gking`.
TODAY: the best built of the six, but toy blue: enamel armour of one even blue with mustard knees, a cotton-wool beard; the Hush on his shoulders is a grey doll.
WHO: “Slow and heavy, huge reach (Recommended)”: an old, gaunt, white-bearded king, alive and dying, in ornate plate, his great sword dragging on the stones, the Hush riding on his back. “The sparks should shoot off, then pop in shrapnel”, “Yes, that's it (Recommended)”. “Keep the royal swan”.
Never a skeleton or zombie, never gory.
NEW: A TOWER THAT IS FALLING DOWN SLOWLY. The armour old: deep night-blue enamel chipped to dark steel along every edge, gold worn to brown brass with bright scars, plates as thick as doors, one strap broken so that a shoulder plate hangs and knocks. Ermine gone grey, a mantle so heavy that he drags it like a net.
The face: hollow, white, very tired eyes, the beard in ropes down over the breastplate. THE HUSH is no doll: a long thin thing of ash and fog, its knees over his shoulders, its hands over HIS crown pulling his head back by it when it wants him to look; its own face a smooth hollow without eyes, the head too large;
where it touches him the enamel goes grey. When he strikes, one sees IT haul him into the blow. THE SWORD as tall as the hero and a half, notched; it never leaves the floor without a shower of sparks. His weight is in the floor: slabs jump, dust falls from the ceiling, the camera feels each step.


FLOOR 11, THE CRIER (`crier`)   branch art/crier-anew   switch CRIER_ANEW, `--crieranew=1`
Pages: docs/mockups/act2_gateward/README.md, docs/mockups/action_f11_crier/README.md. Code: src/art/crier*.ts, godot/scripts/act2/crier.gd, crier_marks.gd, crier_paint.gd. His entrance (the shout nobody hears) has the owner's yes: same scene, new figure.
TODAY: a good idea in flat paint: a fat man in a dark red coat, the trumpet's mouth a pink lamp, his face bandage and beard in one smear.
WHO: the town's crier; the Hush took his voice, and his great brass speaking-trumpet now shouts silence. His own picks: "The great brass trumpet, its throat burning pink", "Heavy and pompous, then sudden", “I think we want a smaller, quick moving, no frills fight”, “Bigger at game size”,
death "The Hush pours out of him", never gory, "Not a clown or jester"; later “Crier needs more work as well” and “The toll follows you”. He is dignified, not comic.
NEW: A CHEST LIKE A BARREL ORGAN. All of him is lungs: a huge chest and belly on small quick feet, chin up, as if a parade marched behind him. A long frock coat of oxblood wool, cream lapels gone grey, brass buttons strained to bursting, wet black at hem and cuffs, a chain of office, a three-cornered hat with a
torn plume. HIS FACE: ruddy, grizzled whiskers, a great moustache, red-rimmed desperate eyes, and THE MOUTH WIDE OPEN on a shout that makes no sound: a black hole, a thread of grey silence smoking out of it: that is what one sees first. THE TRUMPET as long as he is tall: beaten brass with dents, its bell as wide
as his belly, and its throat BURNS: not a flat pink lamp but a furnace seen down a well, dark lip, rings of brass lit from within, the light far back, gathering as he breathes in; dents jump out when he blows. The HANDBELL at his belt swings on its own.
HIS BREATH IS THE WARNING: chest swells, buttons part, hat lifts, the coat stands off him; THE SHOUT empties all of him at once, he shrinks to half his width behind it, the air itself a low wall of bent light and dust. THE MARCH: heavy, rolling, chest out; then a lunge nobody expects of such a man.
