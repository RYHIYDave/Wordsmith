# THE TALENT TREES, EACH SHAPED A LITTLE LIKE ITS HERO

One helper, effort xhigh. Branch: `feat/trees-shaped`, from `4cf598bb69dc4002cc906bfaf6ef34fd0d365bbd` (the joined game with the new menus). FIRST merge `feat/free-roll` (cb0cb3555379719f06df5801e80c885088f9837f) into it: it hangs the talents that turn the roll into the trees.

## What the owner said, 26 December, word for word
1. “I like the talent trees to be kinda shaped and reflect the hero.  Can we do something like that for everyone”
2. To the page of twelve shapes (`docs/audit/2026-12-26/briefs/tree_shapes.jpg`): “Yes, but cut the shield out of the warrior’s tree”
3. Asked what of the shield's path goes: “Move one each into the other three paths”
4. “Vaguely like those shapes, not exactly drawn like those shapes”

## What that means
THE TALENTS AND THE LINES BETWEEN THEM MAKE THE SHAPE, as stars make a constellation. Nothing painted lies underneath any more: the axes, guns and arms of `godot/assets/menus/trees/` go out of this page. Whoever knows the hero sees it in a second; whoever does not sees a beautiful tree.
- The lines are grooves cut into the menu's dark slate and follow the shape: a horn is a curve, a blade is straight. Beside the lines that join talents a FEW more, thin ones without a talent on them, may finish the shape (the sockets of a skull, the ring of a cylinder): only just lighter than the ground, never a drawing.
- What is taken: the friend's cyan runs from the root along the groove to the talent, like metal poured into a mould, half a second; it stays there, calm. Nothing blinks.
- The points stay what they are in the new menus (iron eyes, great ones larger), the paths keep their names and colours, the card stays at the foot.

## The twelve
- WARRIOR: three weapons side by side: axe, greatsword, hammer. (His tree changes, see below.)
- RANGER: a drawn bow, the arrow the middle path, the bow's two limbs the others.
- MAGE: one staff upright, its crystal in the middle; fire, lightning and frost burst out of it, each with a line of its own kind (licking, jagged, straight like ice).
- TINKERER: a gear, teeth outside, five or six or seven spokes. NEVER four: a ring with a cross in it is a sign of the far right.
- BRAWLER: a fist coming at you, four knuckles; its wraps fly off in three paths.
- DEMON: a claw, three long bent talons.
- NECROMANCER: her dragon's skull from before: two horns and the snout.
- ASSASSIN: a narrow mask, three daggers fanned out behind it.
- CANNONEER: a powder barrel below, three fuses that curl up and away from it.
- GLADIATOR: a round shield, two crossed swords, a laurel wreath round them for THE CROWD.
- CLERIC: the flail: a haft, three chains, three spiked heads.
- GUNSLINGER: the six-gun cylinder, six chambers in a ring, three wands out of it. The chambers are never joined to a six-pointed star.
No cross, no religious or political sign anywhere (HELPERS.md 12). No letters by accident.

## What stays
Every talent, its words, its numbers, what must be taken before it, the ten points, undoing. Only `at` and the lines change (and the Warrior). No line crosses another. No talent is smaller for the finger than now, none nearer to the next than now (check_menus_anew.gd prints the least place a talent has). It must look right on a phone (1266 x 585) and on a tablet.

## The Warrior's tree
The path IRON goes. Bulwark moves into the axe's path (he stands in the crowd), Second Wind into the greatsword's, Thick Skin into the hammer's. Shieldwall falls out: it is the shield's. Where in the path each stands: where it plays best, not at the very end.
What was open to every weapon through IRON stays open to every weapon: Resolute, Unbreakable, and Running Thrust (the roll's). Executioner, Master Stroke and Unbreakable stand over all three as the last choice, each reached from the end of any path.
A saved hero loses nothing: a row in `tree_change.gd` gives the point of Shieldwall back, and what can no longer be reached. The rules of the four stay in the code (melds and checks name them); only the tree no longer has Shieldwall.
Try all three weapons with ten points: is there a real choice at each point?

## Order
1. "TREES: THE FIRST THREE" within the hour: Necromancer, Gunslinger, Warrior, each as the phone shows the page, four points taken, on ONE page one under the other, plain, only the hero's name above each. It goes to the owner. Before you send it: show the bare lines to somebody who has only the list of twelve heroes' names: which one is it? If that is not clear at once, bend the lines, do not draw more.
2. Straight on, do not wait: the other nine. "TREES: ALL TWELVE": one page, four by three, and what you measured: finger's place, lines crossing (none), every talent of every hero reachable, saves.
Switch: on with the new menus (`--menusanew=1`), `--treeshapes=0` = the painted things as now. The old page of a player without the new menus stays as it is, but the Warrior's tree is one tree: with the switch off it is today's, whole.
Films never. No paid generation. Then end your turn; my answer comes as a message.
