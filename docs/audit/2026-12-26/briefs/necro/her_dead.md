# THE NECROMANCER'S DEAD, PAINTED AS WELL AS THE GAME'S OWN

One job, one helper, effort max. You start from the head of `art/necro-new-b` (she herself is finished there and has the owner's yes: the dragon skull; do not touch her).

## 1. What happened
Her skeletons went to the owner this morning (26 December, about 05:21) and he turned them down at once. His words, exactly (05:25):
“Just do the skeletons better.  How to the skeletons for a hero look so much worse than the skeletons you’ve already painted for the game?  Compare the style and the detail in an enemy skeleton to hers.  It’s not even close”
On 25 December he had said of the ones before: “the skeletons aren't really up to par”. So this is the third time. It has to be right.

## 2. The measure is in the game
`godot/assets/dead/`: `dead_skeleton_0`, `_1`, `_2`, `dead_champion_0`, `dead_boneward_0`, `dead_marksman_0`, `dead_golem_0`. Painted by `src/art/dead_bones.ts` (the bones), `dead_solid.ts` (the painter), `dead_all.ts`,
`dead_golem.ts`, moved by `dead_moves.ts`, baked by `tools/godot_bake_dead.ts`; stills by `tools/dead_stills.ts`, `dead_big_stills.ts`, `dead3_stills.ts`.
FIRST render those seven, front left and front right, four times enlarged, and hers (`src/art/necro_new_dead.ts`) beside them at the same scale. Look long. This is what theirs have and hers do not:
- Thin long bones with a knob at each joint; between the ribs, between the two bones of a forearm and of a shin one looks THROUGH. Hers: thick limbs like sleeves with a few dark holes.
- A round skull, brow and cheekbone in the light, small sockets deep in shade, a jaw that hangs by itself. Hers: a square block with cut-out angry eyes and white squares for teeth, a pumpkin lantern.
- They crouch, lean, shuffle, one shoulder lower, the head pushed forward: brittle and alive. Hers stand up straight like dolls.
- Five or six tones of bone, from warm cream to violet shade, the light from the upper left on every single rib; cloth with folds and a colour of its own; iron with rust; wood with grain.
- Their weapons rest LOW. (The owner, in October: "Why are their weapons always straight up in the air?") One of hers held his blade up over his head as he stood.
The rule "large calm planes, few single dots" in our papers is for the cloth and the faces of heroes. IT IS NOT FOR BONES: it is what spoilt hers. Do not count, look.

## 3. What to make
HER OWN dead, not the enemy's in other colours (he does not want the same ones back). But on THE SAME BONES and with THE SAME PAINTER: begin from `dead_bones.ts` and `dead_solid.ts`, change nothing in them that the
enemy's use, and write yours in a new file (`src/art/necro_dead_court.ts`). They belong to a hero, so they wear one step MORE than the enemy's, never less.
Theme: the dead court of a cold queen. Her things decide theirs: torn black cloth with a wine-red lining, old dull silver, DRAGON bone and dragon scale (she wears a dragon's skull). Their life is a small cold cyan light deep in the
sockets and one low in the rib cage that lights the inner sides of the ribs. One edge of cyan round them, as thin as the pink one of the enemy's.
- a. THE BLADE: a skeleton with a curved sword cut out of a dragon's rib, its edge chipped, held low; one shoulder under a plate of dragon scale, half a black cape with its red lining hanging from it; a crack across the skull.
- b. THE CLAWS: the quick one, low on bent legs, in each hand a dragon's talon bound on with cord; strips of black cloth from the hips; an iron collar.
- c. THE SPEAR: a long spear with a dragon's fang for a point, resting on the ground; a black hood fallen half back so that the whole skull is seen; a small round shield, one large scale with a silver rim.
- d. THE GUARD (her medium one): as tall as `dead_champion_0`, a knight of her court: silver plate on one side of him, bare ribs on the other; a closed helmet with two short dragon horns; a glaive with a bone blade stood on the ground, both
  hands on it; a wine-red cape in rags.
- e. THE GIANT (a talent's): as large and as RICHLY BUILT as `dead_golem_0`: a dragon's great rib cage for a chest, arms bundled of many long bones, skulls set in the shoulders as stones are set in a wall, plates of scale along the back,
  one great horned skull low between the shoulders, a cold fire burning inside the ribs. Stands wide on two legs. No second head, no enormous hand with nails.
Natural, everyday stands; each of the five has a dark shape one knows from the others at a glance.

## 4. The order of work
1. ONE SINGLE PICTURE: only THE BLADE, standing, front left. A page: he four times enlarged between `dead_skeleton_0` and `dead_champion_0` at the same scale, same light, on the plain slate (58, 57, 70); below, the four of them and the
   Necromancer at the game's true size on a floor of the game. Ask somebody who knows nothing: "Which of these did the best painter paint?" If the answer is not HERS, go back. Report "HER DEAD: ONE" within about 45 minutes. The owner sees it.
2. Without waiting: the other four the same way, all five beside her: "HER DEAD: ALL FIVE", about an hour and a half later; from the front left, the front right and behind.
3. ONLY AFTER the owner's yes: their moves, by the lists and names of `src/art/necro_new_dead_moves.ts` and `godot/assets/heroes/necromancer_anew_dead.json`, `_giant`, so that the game needs no change; begin from `dead_moves.ts`. As they move
   they are brittle and plodding, but quick to strike. (The three small ones and the guard stand in one file, the giant in another.)

## 5. Before every report
Read `docs/audit/2026-12-23/HELPERS.md` on the branch `claude/happy-shannon-jfjx0w` (sections 1 to 5, 13, 14). The owner's yes counts, not mine; my own eye let these pass twice. Say honestly what is still weak.
