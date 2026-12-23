THE BOSSES OF FLOORS 8 TO 19 PAINTED AGAIN: ONE BUILD
=====================================================
Branch: feat/bosses-join. Start: 850fc2377d28a17e9015ed78ef6ec99006cb7ad1 (tonight's update with every boss's entrance on one stage, the new ones off; feat/all-entrances-2 still works there: its last commit comes to you by message, take it in then).

AIM: eight bosses, four side bosses' arrivals and the city's small monsters, each finished and looked at on a branch of its own, as ONE game on one branch, switched off, so that the owner's yes is one line to change; and one film in which he sees all eight.

1. BRING IN, one commit each, as patches without docs (`git diff --binary <merge-base> <head> -- . ':!docs' ':!*.mp4'`), never by merging a branch (their histories hold films). Read each branch's last report first (the message of its head).
   floor 8, the Cantor: art/cantor-anew 1fce17f9569cd22c76c5f15f22681d6072a01b83 (CANTOR_ANEW)
   floor 11, the Crier: art/crier-anew 2201ec1094398a0e704d6e6e11dfe534450483e2 (CRIER_ANEW)
   floor 12, the Rat King as a giant, a new fight: feat/ratking-fight a6ecce1ce960d3d1a5f98362323b0f361840cdb6 (RATKING_GIANT)
   floor 14, the Physician: art/physician-anew c711e1d833e22b69438d7faa57a82800917ebc97 (PHYSICIAN_ANEW)
   floor 16, the Princess: art/princess-anew 5a572fe052d8c3bf80acc82b81440eeb87e589df (PRINCESS_ANEW)
   floor 17, the Prince: art/prince-anew e2ffc57042be05fecd5079b99c2af9ed757cd075 (PRINCE_ANEW)
   floor 18, the Queen of glass: art/gqueen-anew 46fa80a081b0ffce5b17e147f34ff803292384f9 (GQUEEN_ANEW)
   floor 19, the King: art/gking-anew 984110bda413775b30a667c04e460df63afe5950 (GKING_ANEW)
   the four side bosses, the Stoker, the Keybearers, the Troll Chieftain and the Mist Wolf, arrive: feat/side-arrivals-2 9e83960f14b63d820d57ef37fe963a48247ee982 (four switches; boss_cine.gd `_aside` with it)
   the city's small monsters: art/city-small 43fcbd1e30a0c60d1e7395256930cf181cf7ed84, only what it adds to d4b6f335ef68974eb0f47aacb31d63ca0d468cb5 (CITY_SMALL_ANEW). The mountain's (art/mountain-small) and the palace's (art/palace-small) are in work: their shas come by message.
   Not yours: the Warden, the Headsman, the Chained One, the Amalgamation, the Fleshmancer and floors 1 to 5: feat/prison-whole joins those. Both joins meet later: keep shared files as close to their originals as you can and list what you changed in them.

2. ONE OF EACH, not eight:
   - src/art/anew_solid.ts is there in several states (the heroes' and the Fleshmancer's `fire` and two lights, the Cantor's `glow`, the Prince's `hem`). One file that does all; PROOF: one sheet of each boss baked again with it, the same dot for dot as his branch's, or you say how many dots differ and why, and his baked files stay.
   - the hooks in monster.gd, monsters.gd, hide_clip.gd, fx_figures.gd, fx_words7.gd, shadows.gd, main.gd: one short table (kind -> his script and his switch) in place of a branch for each boss.
   - A COLOURED BOX lies over figures of one byte a dot when they burn, are poisoned, chilled, or when a word tints them (Mirroring, Piercing, Culling). Three branches have three mends (the Physician's fx_figures.gd, the Princess's fx_words7.gd `look_on`, the city's ink.gd `flat`): one, for everybody. If fix/picture-memory-2 is done by then (its sha comes by message) its way is the best: every shader reads the list.
   - the entrance of each takes the new figure and stays as it was passed: his line, his times, his one piece of business.

3. TWO THINGS TO BE MADE, each behind its boss's own switch:
   - THE QUEEN OF GLASS: her copies of the hero fight on after she has fallen. When she turns to glass so do they, in the pose they are in, and they break with her, one after the other, before the crown falls.
   - THE KING: his last knights march on over him and still strike after his death. As he falls they stop in their step; from him outward, row by row, within a second and a half, the light goes out of the helms and they fall in upon themselves to empty armour that lies there and is gone after some seconds. From the moment he falls nothing of his hurts.
   And look with each of the eight what else of theirs goes on after the fall (rings, lanes, called-up ones, fire): a fallen boss hurts nobody.

4. ONE SWITCH, BOSSES_ANEW (`--bossesanew=1`), off: on, it turns on the eight, their entrances, the arrivals and the city's small ones; each alone off by its own flag. Off, the game is the base's dot for dot (seven pictures: a town, floors 5, 8, 11, 14, 17, 19).

5. LOOK AT THEM WITH FRESH EYES: you did not draw them. Play each fight once with a hero who dodges, read ATTACK_STANDARD.md and HELPERS.md sections 8 and 9, and judge each boss's two greatest blows by the force card's open questions yourself. What is a number or a small slip, mend; what is drawing, write down with the picture. Where the figure is hard to find on its floor, say so.

6. CHECKS, switch on, every laying of the floor: `--only=boss --floor=N`, the entrance's (`--only=bossintro --bosskind=...`), `--only=arrivals`, `--only=citysmall`; each boss burning, poisoned, chilled and tinted once (one sheet of pictures); the two hands of how_deadly.md (docs/audit/2026-12-23/one-life/how_deadly.md on feat/one-life aac856d364f4553a977d131a817581fd1ae470cd), six fights a hand, one a hero, for the eight: middling falls in at most 1 of 6, never-dodges in at most 2 of 6, no blow over 30% of a hero; a boss outside it you play again with his switch off before you say it is his. A hero's fall in the fight and "Fight again": the boss whole, his figure there from the first frame. An exported pack that is run (the .bin and .list files must be in it).

7. A TABLE: per boss MB on disk (new; today's that can go once this is taken), MB held in the fight (new, today), draw calls and the longest frame here in software (new, today).

8. THE FILM, docs/audit/2026-12-23/bosses/all.mp4, 105 to 125 s, the phone's whole picture (1266x584, --touch=1 --phone=1266x585), sound, no captions, the floors' own halls: the eight in the order of their floors, 12 to 15 s each: the great second of the entrance, his two best moves with the hero in danger and hitting back, his death. Every second must show something; no two cuts of the same kind of moment in a row; the hero moves.

Reports, first lines exactly: "THE BOSSES: ALL IN" (as soon as 1 and 2 stand, pushed, with what gave way), then without waiting "THE BOSSES: ONE BUILD". Then end your turn.
