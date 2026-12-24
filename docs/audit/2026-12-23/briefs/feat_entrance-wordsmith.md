You are a helper on Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`). READ docs/audit/2026-12-23/HELPERS.md FIRST, whole (section 7 is about entrances). Then docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md and HOW_TO_DRAW.md. START THE IMPORT AT ONCE, in the background; read and draw meanwhile.

YOUR JOB: THE WARPED WORDSMITH'S ENTRANCE, the last boss of all (kind `wsboss`, on his boar; godot/scripts/final_arena.gd, "The Bottom of the Shaft"). The owner wants an entrance made specially for every boss, with new drawing. This is the last one a player ever sees: it must be the greatest. The look of the man and of his boar has his yes: do not change it. He does not come through doors.gd: his scene needs its own small hook in final_arena.gd, where today he wakes 2.5 s after the hero has come down.

WHO HE IS: the other wordsmith. In this game the hero sets WORDS on his blows (Power Strike, Chain Whirlwind); the town's Wordsmith forges them; this one went down the shaft after the same stone and came to bend words instead of forging them. What glows on the hero is cyan; what glows on an enemy is pink and gold.

THE IDEA (one piece of business, done well): HE BENDS YOUR WORD.
1. The hero stands in the light he came down in. Across the floor, on his boar, his back to us, sits a broad man at work over something small, his arms moving slow. He does not look round.
2. One of the hero's OWN words, the first one set on his Tap or Hold (none set: his weapon's plain rune), lifts off his blade: its rune, big and cyan, as the game draws it. It hangs a moment, then it is pulled across the dark floor, faster and faster, its light running over the stones, into the jaws of his tongs. SNAP.
3. THE GREAT MOMENT. Close on him, turned to us at last: tongs in one fist, hammer in the other, the word between them on the boar's saddle horn. Three blows, slow and heavy, each one lights the whole picture from below, and each one bends the rune further out of its shape, and turns more of it from cyan to pink. The third is the biggest. Now it is a thing with horns that says nothing.
4. He leans forward over the boar's neck and presses it into its brow: it burns in, smoke, the boar's eyes light up pink one after the other. The boar wheels round broadside and brings both forefeet down: the whole floor of the shaft jumps, dust falls out of the dark above. His name. The fight.
About 9 to 10 s. Nobody touches the hero, AND HE LOSES NOTHING: what is pulled off is the word's light, not the word; his buttons say the same before and after, and there must be no moment in which a player could think his word is gone for good (the blade still carries its own glow).

WATCH OUT FOR:
- The rune must be the game's own drawing of that word, so that a player knows it for his. It bends as hot iron bends, in pieces painted for the purpose or by a mesh, not by a smooth picture warp. Try Power, Chain and Lightning at least.
- Weight: hammer blows with the whole back in them; hand and wrist really hold; the hammer's broad side seen as it lands. Nothing at or near the hips toward a weapon or a tool.
- He must be read against a dark floor: his light comes from the word.
- The boar is a boar: heavy shoulders, bristles, tusks; it breathes, it is afraid of the iron and holds still all the same.
- No clean white circles, no hard white lines.
- No idea of another scene: the axe honed and held to the light (the Headsman), the name struck out (the Censor), the shirt held up (the Princess) are taken.
- No spoken line; he has none. The hammer speaks.
- The hero's life bar, the thumb's ring and his safety during scenes are another helper's, for all scenes: leave them.
- He is fought again and again in the endless mode, each time deeper: with a retry, or when he was met before on this run, the scene does not play (the rule for all bosses: an entrance plays once, never on a retry). See how BOSS_INTROS_ON_RETRY does it and do it the same way here.

STEP 1, THIS TURN: STILLS ONLY, in his own arena with the hero, at the phone's size (1266 x 585, touch on): (a) his back, at work; (b) the word on its way across the floor; (c) the third blow: the biggest picture; (d) the brand on the boar's brow; (e) the stamp. One sheet, each named: docs/audit/2026-12-23/wordsmith/poses.png. Judge it by section 4 of the helpers' page before you push. Push and END YOUR TURN. The report's first line: "WARPED WORDSMITH: POSES".
AFTER THAT, when told: the scene in motion with sound (the game's own sounds only), its switch WS_INTRO, off (--wsintro=1), checks as for the others (you will have to teach --only=bossintro about his arena, small), 60 MB in memory at most, let go as the fight begins: "WARPED WORDSMITH: THE SCENE", then "WARPED WORDSMITH: DONE".

RULES: only your own branch, feat/entrance-wordsmith. No paid generation of any kind. If something fails twice, stop and say so. Nothing about the owner beyond what is quoted here goes into the repository.
