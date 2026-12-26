# BLACK OUTLINES OUT (26 December 2026)

The owner's words this morning, to a new skeleton that had a nearly black seam round itself and round every bone:
“Nothing should have those black cartoony outlines.  Nothing else in the game has those anymore”.
His art rulebook has said it since October: no black outlines. But some figures that ARE in the game still have them: the skeleton champion and the bone golem, painted with
`src/art/picked_solid.ts`, which lays a dark seam round every part by itself. He has not noticed them yet. They get mended before he does.

## Where you work
Base: the newest head of `feat/join-26-dec` (the joined game). Your branch: `art/outlines-out`. Read `docs/audit/2026-12-23/HELPERS.md` on `claude/happy-shannon-jfjx0w` first
(sections 1 to 6, 13 to 15), and take `docs/audit/2026-12-26/tools/outlines.py` from that branch: it counts, on a cut-out, how much of a figure is thin dark line (`line`)
and how much of its border is nearly black (`edge`).

Measured so far, standing, front left:
| good | line | edge | | has them | line | edge |
|---|---|---|---|---|---|---|
| dead_skeleton_0, 1, 2 | 7.1 to 8.1 | 24 to 27 | | dead_champion_0 | 19.0 | 92 |
| dead_archer_0, dead_marksman_0 | 7.8 | 22, 44 | | dead_golem_0 | 21.8 | 74 |
| heroes (his yes to all twelve) | 3.1 to 12.2 | 50 to 68 | | | | |

## Step 1: THE LIST (about 40 minutes)
Every small figure of the new game: all kinds of monsters in their new paint, their helpers and what they throw, the heroes' helpers (the roller, the turrets, the Ranger's six animals, the
Gladiator's crowd), the townspeople, the people and beasts in the bosses' halls. For each the standing picture and two of a blow, from two sides. One table, worst first; one sheet, four times
enlarged, of the twenty-four worst beside dead_skeleton_0, names and numbers under them. The bosses themselves and the twelve heroes: count them too, in a table of their own, but CHANGE NOTHING
of them; they have his yes as they are.
Look with your eye as well as with the counter: narrow dark hollows (between ribs, under a hat) are no outlines; a dark coat is no outline; a dark line that FOLLOWS a form all round is one.
Report: "OUTLINES: THE LIST". Go straight on.

## Step 2: OUT WITH THEM
- In the painter, not by hand on the pictures: the seam becomes the DEEP TONE OF THE STUFF THAT LIES BEHIND (bone: warm grey, then violet grey; iron: slate; cloth: its own darkest), and where light
  and shade already part two forms there is no seam at all. Round the figure none: the stuff goes to its border and the one dot of pink or cyan light lies directly on it.
- NOTHING ELSE CHANGES: the flat outline of every picture dot for dot the same, the same tones for bone, iron and cloth, the same lists, anchors, sizes. These figures are his picks.
- Everybody at line over 10 or edge over 70 of the list who by your eye has such lines. Aim: line at most 9, edge at most 60; bones edge at most 30.
- After it he must still stand out at the phone's size on a light and a dark floor. If he does not: more light on his lit side, never a line.
- Bake what changes with the tools it was baked with; the new sheets REPLACE the old ones (no second set in the pack); cut_scan.py after the bake; megabytes before and after.
Report: "OUTLINES: OUT": before and after four times enlarged for everybody changed, a crowd of them in the game at the phone's size, the numbers, which files, whether it merges with the newest
head of `feat/join-26-dec`, and whom you left and why.

No paid tools. Push only to your own branch.
