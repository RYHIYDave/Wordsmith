You are a helper on Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`). READ docs/audit/2026-12-23/HELPERS.md FIRST, whole (section 7 is about entrances). Then docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md and HOW_TO_DRAW.md. START THE IMPORT AT ONCE, in the background; read and draw meanwhile.

YOUR JOB: THE PRINCESS'S ENTRANCE, floor 16, the Swan Pavilion (kind `princess`: godot/scripts/act3/princess.gd, swan.gd; her painter src/art/princess.ts and princess_moves.ts, the swans' src/art/garden_swans.ts and act1_figs/swan.ts). The owner wants an entrance made specially for every boss, with new drawing, and loves the ones made so far. Her look has his yes: do not change it. His document says of her: "She never makes a sound." So NO line and no voice.

WHO SHE IS: the sister of the old tale (Andersen's The Wild Swans): eleven brothers turned into swans, and she may not speak a word until she has knitted eleven shirts of stinging nettles. Here she has long finished the eleven, and went on.

THE IDEA (one piece of business, done well): THE SHIRT.
1. She sits in her pavilion and knits, her back half to us. All round her on the ground lie eleven white heaps: they could be snow, or the marble of the garden. No music, only her needles, small and even: tick, tick, tick, and a slow breath that is not hers.
2. The hero comes in between the heaps. The needles stop. One heap unrolls a neck, long and slow, and a head turns to the hero. Then the other ten, from the nearest to the furthest, like a wave: eleven black faces, eleven pairs of pink eyes, all on him. She has not turned yet.
3. THE GREAT MOMENT. She turns, looks the hero up and down, and holds up what is on her needles by the shoulders, at arm's length, towards him: a shirt of green nettles, the thorns on it, one sleeve not finished: she is seeing whether it will FIT. The camera is close on her and the shirt, broad and lit, the hero small beyond it, just his size. She tilts her head. It fits. (There are eleven swans. This is the twelfth shirt.) She lays one finger on her lips.
4. She bites the thread through: and eleven swans go up at once, a storm of wings from edge to edge of the picture; feathers; as they clear she hangs in the air with the nettle thread in her hand like a whip, her name comes, the fight begins.
About 8 s from the hero's coming to the fight. She touches nobody.

WATCH OUT FOR:
- A swan is a big, strong bird: long S of the neck, the black knob at the beak, wings with real long feathers that open from the wrist. Asleep: neck laid back, head under the wing. No goose, no duck, no balloon with a neck. Eleven at once must not become a white heap with dots: near ones big and cut off by the picture's edge, far ones small, each at its own moment, and one or two always clear against the dark.
- The shirt must be read at a glance as a SHIRT made of NETTLES: a neck hole, one whole sleeve, one with loose loops and the needle still in it, toothed leaves, rough green thread; what hangs loose swings after her hands. It must not lie before her face.
- Her hands really hold: needles between fingers, the thread from the ball at her feet. Nothing goes through anything: gown, arms, shirt, swans.
- She is no monster and no doll: calm, kind, quite mad. The horror is in the kindness.
- No clean white circles, no hard white lines for wind; the light is the moon's, the pink is the enemy's, cyan the hero's alone.
- Two floors on, the Prince throws a mask and we look out through its eyes; so here do NOT look through the shirt from her side: we see her hold it up.
- The hero's life bar, the thumb's ring and his safety during scenes are another helper's, for all scenes: leave them.

WHERE SHE STANDS and what stands between her and the camera comes FIRST: look at every laying of floor 16 that is live, and at the visits on which she is not the floor's boss (shuffle_visit.gd: all four royals may be there). Her scene plays only where she is met as a boss with her name.

STEP 1, THIS TURN: STILLS ONLY, in her own pavilion with the hero, at the phone's size (1266 x 585, touch on): (a) knitting among the white heaps, (b) eleven necks up, (c) the shirt held up: the biggest picture, (d) the finger on her lips, (e) the storm of wings. One sheet, each named: docs/audit/2026-12-23/princess/poses.png. Judge it by section 4 of the helpers' page before you push. Push and END YOUR TURN. The report's first line: "PRINCESS: POSES".
AFTER THAT, when told: the scene in motion with sound (the game's own sounds only), its switch PRINCESS_INTRO, off (--princessintro=1), the checks (--only=bossintro --bosskind=princess, on and off, with the retry), 40 to 60 MB in memory at most, let go as the fight begins: "PRINCESS: THE SCENE", then "PRINCESS: DONE".
AND THEN A SMALL SECOND JOB: when she rides (rideForm, rideLeap, rideEnd; src/art/princess_ride.ts) her gown goes through her ghostly horse, seen from the front and from behind. Lay it over the horse's back and flank as cloth lies, all her other sheets the same bytes; behind a switch, off.

RULES: only your own branch, feat/entrance-princess. No paid generation of any kind. If something fails twice, stop and say so. Nothing about the owner beyond what is quoted here goes into the repository.
