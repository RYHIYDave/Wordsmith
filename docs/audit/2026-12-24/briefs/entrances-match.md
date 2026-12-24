# THE ONE WHO COMES IN IS THE ONE YOU FIGHT

Every boss has an entrance of his own (docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md, HOW_TO_DRAW.md; HELPERS.md 7 and 8), and nearly every boss has a new fight with a new body. In five of them the two no longer match: somebody walks in, and somebody else fights. The owner's rule for all he sees (HELPERS.md 19): when one part is painted new, ALL that belongs to it is painted new with it, or it is not finished.

START: feat/fights-join 9d383b340ecfcbbb416fa245bc0d707d3fd250bc. Its report "OLD ENTRANCES" and docs/audit/2026-12-24/fights-join/old_entrances.jpg (left the entrance, right the fight) are the list. BRANCH: art/entrances-match. Work alone, no helper agents, no paid generation.

## WHAT STAYS

The business of each scene, its order, its lines, its voices, its length, where the hero stands and how he is led. The owner has said yes to the Crier's, the Prince's, the Cantor's, the Fleshmancer's and the Physician's; they go out to players in these days with TODAY'S bodies. So: nothing of today's scenes changes while the new fights are off; the new pictures come by the same switch as the new fight (`--newfights`, anew.gd). Dot for dot the same with it off.

## THE WORK, IN THIS ORDER

1. THE CRIER (crier.gd; his fight: act2, art/crier-fight 2fef4466f). His fight's body in every picture: the dark plum coat, and THE GREAT BELL ON HIS BACK, half his outline. Let the bell help the scene, for it is the shout nobody hears: it knocks once, dull, with the heels of his march; in the silence of the shout it swings wide and one hears NOTHING; with the last slate the sound comes back and the bell hums out. The things the storm tears off (cloths, fruit, papers, pots, slates) painted by the hand that painted his square (crier_square.ts); no paper with writing.
2. THE FLESHMANCER (fleshmancer.gd; art/flesh-fight 9a1f081e0). No slim man in bright pink: from the first picture the dark, bigger body of his fight's first act, his staff the fight's; the violet and pink light only on edges, never a pool that bleaches him; his three dead and the cloth that is torn off them as the prison's new dead and cult are (dead2.gd, cult_anew.gd).
3. THE PRINCE (prince.gd; art/prince-fight 98cbc633f). His size in the fight, and the wide cloak lined with flame on him from the first step of his waltz: it swings out with every turn, and on the lit floor its shadow is the lady's skirt for a moment before she is there. The hands must stay readable: the mask is the scene.
4. THE PHYSICIAN (physician.gd; art/physician-fight 71106c3e9). The great glass needle with the green in it takes the place of the thin cane: it is what he hooks the lamp's chain with (one of its two finger rings), what he leans his whole length on, what he points with. One size and one shape through every picture; each change of hold gets its in-between drawing.
5. THE CANTOR (cantor.gd; art/cantor-fight 039f216bb). The great bell on its chain on his staff, swinging late behind every step; his fight's own sounds in the scene (godot/assets/sound, those his fight plays).
6. THE CHAINED ONE (chained.gd): look at his entrance beside his fight (art/chained-fight feeb06c19) with a hard eye: the links must be the fight's flat black forged iron, the stone at the chain's end the fight's stone with its weight (it scrapes, it lands, it never floats), the pillars he pulls down painted like his new hall. Mend what is not.
7. THE TURNKEY HAS NO ENTRANCE (floor 2's side boss; his fight art/turnkey-anew e94baa228, merged here). One short one, under four seconds, like the other side bosses' (stoker.gd, keyblade.gd, mistwolf.gd, warchief.gd): HE LOCKS YOU IN WITH HIS OWN WEAPON: you are through the gate, the padlock goes over your head on its chain, a slow heavy arc, the shackle snaps shut round the gate's bars; he hauls the chain in, hand over hand, and the lock with it: it opens in his hand, and that is what he fights with. SIX STILLS OF IT FIRST, "THE TURNKEY COMES IN: STILLS", at the end of the first hour; then go on with the others while I look.

(The Queen of glass and the Drowned Eye come later, in a brief of their own: do not touch them.)

## HOW

- The scene's own poses and times, the new body's painter: each new fight's painter paints any posed skeleton; the entrance's bake (tools/bake_<boss>_entrance.ts, tools/<boss>_anew_entrance_bake.ts) is given the new one. Where a tool or a bigger body makes a pose impossible, change the pose, never the tool.
- One light, the scene's own; seven tones a material, violet in the dark; pieces with edges; no glints, no smoke like sausages, no white hoops.
- HEADS ENLARGED TEN TIMES before you call it done: no dark face with a red or white mouth, no white point of a hood, a face that has eyes.
- The great moment of each scene is its biggest picture: seen broad, lit, whole in the frame, never cut by the bars.
- No stock roar. His own voice once.
- Memory: a scene's pictures are let go of as the fight begins; at most 30 MB held in it.

## WHAT I WANT TO SEE

After each boss a push. At the end one film of all seven, scene and the first four seconds of the fight that follows, no captions, no quest lines, 1266 x 584, sound, under 12 MB, and for each a strip of eight pictures with the fight's own first picture as the ninth. Film them in the new halls: feat/great-join has floors and fights together; look at its log; if it has taken this branch's fights by then, take a checkout of it with your commits on top for the film; if not, film here in the old halls and say so.

CHECKS: check_boss_intro.gd for each (`--only=bossintro --bosskind=<kind> --newfights=<boss>`), scenesafe for each, the switch off the same dot for dot, a retry plays none of it.

REPORT: "ENTRANCES: THEY MATCH", first what is weak. At most three hours in all. What the time does not reach, you name.
