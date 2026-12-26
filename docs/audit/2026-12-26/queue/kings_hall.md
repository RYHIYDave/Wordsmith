# THE KING'S HALL (branch art/kings-hall): level card "keep", floor 19, The Throne Hall, its boss the Goblet King

The owner, 26 December, playing the live game on his phone: “… the King’s hall is basic … and the light looks bad”. Beside this file: throne_hall_now.jpg.

## What one sees today
Royal blue walls, royal blue floors, the same block everywhere, broad flat wall tops. Orange bands lie across several rooms; they come out of a hall one does not see at that moment, so they begin anywhere. Hardly a thing says: here a king keeps his last feast.

## What it is to be
THE THEME DECIDES: the old song of the king by the sea (Goethe, 1774, free of rights): his dying love left him a golden goblet, he drank from it at every feast; old and dying he sat at the last feast with his knights in the high hall of his fathers, above the sea, drank once more and threw the goblet into the waves. NOT a repaint: a castle one would remember, at the quality of the jungle (feat/jungle-three's place, live since today) and of level 1's light.
THE TEST: one picture at the phone's size, no name on it, and anybody says: "a king's feast hall, by the sea, at the end of a day".

1. THE THRONE HALL, first and best. Two rows of tall columns with carved capitals, their ribs springing up where the vault would be; between them hangings with the knights' arms, each another; the throne on its steps under a canopy; over it and in the back walls high pointed windows WITH PAINTED GLASS, the low sun behind them. A floor laid for a king: a great inlay (the goblet over waves), borders, worn where people walk. The long table of the last feast along the edges, silver, candles burnt low, cups fallen over, chairs pushed back, one place laid for her with nothing touched. The musicians' gallery. A crown of candles overhead on its chain, small enough to hide nobody.
2. THE LIGHT. Every beam has its window that one SEES, and its pool on the floor is that window's picture: the glass's colours lie there, pale and painted, with the lead lines in it: amber, honey, moss green, pale blue. (No red, no pink, no cyan on the floor: those are signs in this game. Nothing glows.) Candles and fireplaces throw their own round warm light, brightest at the flame. What has no source one can see goes, above all the long orange bands over courts and through three rooms. In the open courts: the low sun, one direction, long clean shadows of what really stands there.
3. THE OTHER ROOMS, each its own thing, from its zone in keep_anew.ts: gate, court, walk above the sea (one sees the water with the light on it), the knights' hall, armoury, the king's chamber (her portrait turned to the wall, the empty chest of the goblet). In each at least two things one has seen in no other room, and other stuffs than the blue ashlar: oak, white and green marble, plaster with old painting, bronze, tapestry.
4. The broad wall tops: courses, a carved edge, fewer flat blue planes.

## What stays
The plan of walls and ways to the tile (the same map); the free middle for the fight (circle of 11 tiles, nothing standing in it, nothing to be caught on); all the king's own business in his entrance and fight (his throne, curtains, knights, the crown, his end): play it through once before you begin and once with the new hall, every sign of his must be at least as easy to see. As light as today or lighter (dark.py), the hero never harder to see. At most 10 MB more in the packs, no more time a frame than today. The kneeling knights of the way stay, he has seen them.
Art rulebook: crisp dots, one camera, light from the upper left, clear tones, no black outlines. No crosses, no letters or numbers, no real country's arms, no flag with a white disc; no wave as curls of foam; nothing that reminds of something it is not.

## Where
src/art/keep_anew.ts, keep_things.ts, keep_deep.ts, keep_vigil.ts, src/art/solid/; tools/godot_solid.ts, tools/solid_places.ts; godot/scripts/keep_anew.gd, solid_place.gd; the fight godot/scripts/act2 (gking). For windows, beams and pools: src/art/king_vault.ts, `roomLight` in king_tomb.ts, `air`, `airSteps`, `lookBehind` in solid/world.ts, `_vaults` in prison_anew.gd: level 1's light, which the owner took at first sight today. Two other helpers mend the light of the other levels at the same time: in solid/world.ts and solid_place.gd only ADD, never change what others stand on.

## Order of work
1. ONE PICTURE: the throne hall, now and new, from the same place, 1266 x 584 each, the king in it. No other room before. Commit with the report "THE KING'S HALL: ONE PICTURE" (eight lines or more). GO STRAIGHT ON; I look at once and write if something is wrong.
2. The other rooms, worst first; a page before and after of each when it is done.
3. His fight and entrance once in the new hall, a walk through the level as a film of 25 s, bare. Report "THE KING'S HALL: READY FOR THE OWNER". Tests of this place only. Then end your turn.
