FLOORS 2, 3, 4 AND 5 PAINTED AGAIN
==================================
Four helpers, one floor each. Your prompt says which floor is yours: read the common part and YOUR floor's part.
Base: art/prison-anew at its newest commit when you begin (floor 1 painted again, and the tool it was painted with). Your branch: art/floorN-anew. Your floor's switch: PRISON_ANEW stays the one switch for
all five (`--prisonanew=1`), OFF; your floor joins it.

WHY
The owner has seen the new places and the salt worm and says they make the rest of the game look bad. He said yes to doing floors 1 to 5 again. Floor 1 is found: look at
docs/audit/2026-12-23/prison/floor1_look.png and floor1_*.png, long. That is the level, and that is the way: a solid world made from the floor's own layout.json; one light, obeyed; whatever stands in it throws a hard
shadow; flat pieces with edges, nine tones a stuff that turn to violet and indigo in the dark; hardly any ink; calm ground on which a fight can be read; something to see beyond every wall and under every edge.

EVERY FLOOR ITS OWN LIGHT. That is what tells them apart at first sight, on a phone, at arm's length:
  1 the king's tomb      moonlight in slabs through a broken roof, cold (done; do not repeat it)
  2 the Headsman's yard  under the open night sky: the moon low behind the towers, long shadows, wind, wet stone, torches
  3 the black iron prison  the light comes from BELOW: fire under the grates, and fire baskets
  4 the chapel of bones  candles, hundreds of them, gold, and shadows that move
  5 the mine, then his temple  a miner's lantern in raw rock; then black polished stone with the rift's pink in its cracks

THE SAME FOR ALL (the owner's words and picks: they hold)
- THE SAME MAP: every wall, door, stair, lever, chest, pack, way and step where it is today, in every laying of your floor (new_floor.gd deals them; assets/newfloor/layouts.json); the walk grid is not touched. Your place is what is SEEN.
- "Look at all the black empty space. I don't like that." Of black wall tops: "I'd like an actual wall there". Of the slanting corners: "Fix them in a way that keeps the wall flowing". "Full walls everywhere" on floors 1 to 5; the one soft
  window round the hero and the nearest monster behind a wall stays as it is (SEE_ONE).
- Every floor is themed after its boss. No writing anywhere, no cross, no real emblem. Cyan glows are the friend's, pink and gold glows the enemy's. No pages, no library look.
- DARK, BUT NEVER BLACK. Without the HUD: nearly black (brightest channel under 16) at most 4% of the picture, light (128 and over) at least 12%, the middle value 45 or more, on every screen of the floor.
- BIG SHAPES FIRST, THEN QUIET. One thing on each screen that one remembers; between such things calm floor. The hero, every monster and every warning on the ground must stand out from the ground under them at one times.
- THE PLACE GOES ON: beyond the walls and under the edges the rest of it in two or three depths, colder, paler, calmer than where one can walk.
- Things that move a little everywhere: that is what makes a painted place live (your part says what).
- The dead and the cult painted again are on art/prison-dead 72306b6e (DEAD_ANEW) and art/prison-cult (CULT_ANEW): your ground must suit THEM; use the dead in your pictures if they merge cleanly.

WHAT YOU USE. The tool on your base (docs/audit/2026-12-23/prison/HOW.md if it is there yet; else src/art/king_tomb.ts, king_tomb_deep.ts, tools/godot_king_tomb.ts, godot/scripts/prison_anew.gd and the last report on that branch: fetch it now and
then, its commit "THE PRISON ANEW: THE TOOL" splits the general part off for you). Do not write a second one: what your floor needs more goes into the general part as a small addition, its own commit. Today's pieces of your floor are named below:
they say what stands there and where, not how it is to look.

STEP 1: STILLS. Four pictures out of the running game at the phone's size (1266 x 584, touch, HUD on), TODAY left, NEW right, same place, same camera: (a) where the hero comes in; (b) a fight: he and a pack of eight; (c) an edge or a way out into the wide;
(d) the boss's hall with its gate and the boss in it. docs/audit/2026-12-23/prison/floorN_look.png and each new one alone. Under each the three numbers.
Report's first line exactly: "FLOOR N ANEW: STILLS" (your number). THEN GO ON WITHOUT WAITING unless I have written.
STEP 2: the whole floor in all its layings, by night and by day where the game has both (night.gd), doors, stairs, levers, chests, barrels, gates and everything of the floor's quests in the new light, imported so that it is in a built game. At most 28 MB in memory and
12 MB on disk; under 250 draw calls at the busiest place. Film docs/audit/2026-12-23/prison/floorN.mp4, 60 to 80 s with sound: from the first step through two fights to the boss's door. Checks: walk grids byte for byte; --only=heights; --only=newfloor for your floor;
--only=boss --floor=N; the floor's quests once (N 3: the furnace and the crank); switch off = the game as it is. Report's first line exactly: "FLOOR N ANEW: DONE". Then end your turn.

------------------------------------------------------------
FLOOR 2: THE HEADSMAN'S YARD
The owner: "I want the headman's yard to be outdoors. Like you go out to a big open area like a prison yard but there's the gallows and the chopping block where the headsman's boss area is at." His pick: "B, night" (moon and stars, torches and braziers). Of the floor:
"The art is good. Look at all the black empty space. I don't like that"; "I really like just the night sky. Drawing the whole thing I think will fix it."
TODAY: dark blue cobbles with equal little torch spots; flat walls; the puddles are the best thing in it.
THE LIGHT: a huge low moon behind the keep, upper left. The battlements, the towers, the gallows with its three nooses lie as LONG BLACK SHADOWS over the whole yard, and between them the wet cobbles shine. The shadow of the gallows falls right across the Headsman's
ground: one sees it before one sees him. Torches and braziers are warm islands that flap in the wind; whoever goes by is lit by them from the side.
THE SKY IS A THING OF ITS OWN: stars, torn clouds that run, and their shadows run over the yard with them (live, slow: now a corner goes dim, now the moon is out again). Ravens on the walls that fly up as a fight begins.
THE PLACE: worn cobbles, big, sunk where carts have gone, puddles that mirror sky and torches; straw; stocks, a prisoners' cart, a well, a whipping post; cell blocks with barred windows, a light behind some of them, a hand on a bar; the wall-walk above. BEYOND the walls the
prison is a town of towers on a rock, mist in the ravine under it, a far bridge with one lantern going over it.
MOVES: wind: straw, banners, the nooses, torch flames all one way; clouds; ravens; water rings.
Today's pieces: src/art/yard.ts, yard_gate.ts, grounds.ts, floor2.ts. His entrance (live): godot/scripts/boss_cines/headsman.gd: his block, bench and gate must stay where it needs them, and the scene must be as readable as now.

------------------------------------------------------------
FLOOR 3: THE BLACK IRON PRISON
His pick: "Black iron prison"; of three looks "B, torchlit dark": fire baskets on the walls, grates glowing here and there, deep shadow between; the hero and words stand out best.
TODAY: one grey pattern of equal flags from wall to wall, more than half of the picture nearly black, the fire a few orange squares.
THE LIGHT COMES FROM BELOW. Under the floor burns the prison's great furnace. Where a grate lies in the floor, the bars throw their shadow UP: on the walls, on the undersides of the galleries, on the chains; a figure that steps on it is lit from beneath, orange under the chin,
its shadow thrown up the wall behind it, tall. Fire baskets on chains light the rest. Between: black iron that is never black, violet and cold blue, with an edge of ember light.
THE PLACE: not a cellar but a SHAFT: tiers of cells three and four storeys high on both sides, iron galleries, stairs, winches, chains as thick as a man that go up into the dark; cells with somebody in them who draws back as you pass; riveted plates, worn flags, the
grooves the Chained One's ball has cut through the floor over the years, leading to his hall. The fire channel as a river of coals with a skin that breaks. UNDER THE EDGES the furnace itself: a red deep with bellows, wheels, a chimney of sparks.
MOVES: sparks up through the grates, heat over them (whole dots, no blur), chains that sway, a wheel that turns, a cell door that swings.
THE FURNACE QUEST (the crank gear, the furnace, the wall of fire before his hall that goes out): as clear as today or clearer: when it goes out, the light under the whole hall goes out with it.
Today's pieces: src/art/prison.ts, prison_gate.ts, floor3.ts. His entrance goes live now: godot/scripts/boss_cines/chained.gd with src/art/chained_scene.ts, chained_pillars.ts (he pulls two pillars down): keep its pillars and their places, and give them your light.

------------------------------------------------------------
FLOOR 4: THE BURIED CHAPEL OF BONES
His pick: "A with B's break-in": candles in the niches all through; near the way in one or two walls burst open with the mine's rock, timber props and a miner's lantern: the story told where you enter.
TODAY: small gold niches in a black room; the skull pillars are good.
THE LIGHT: candles. A CHANDELIER OF BONES as wide as a cottage hangs low over the nave with a hundred flames on it and turns slowly: its spokes, ribs and long bones wheel over the floor and the walls as shadow. In the niches rows of candles, wax run down in frozen falls to the floor. Gold
where it is near, violet and grey-green where it is far. In the break-in the one other light: a cold white-yellow miner's lantern, rock, earth.
THE PLACE: a cathedral that was buried and forgotten: a nave whose rib vaults one sees in the foreground's height and in the depth, pillars built of skulls and thighbones (keep them, grander), walls of the dead laid in patterns by people who loved order, a great round window with earth and roots
pressed against it from outside, a sunken floor of grave slabs worn smooth, bone dust in drifts. BEYOND: side naves, galleries, more chandeliers, dimmer and dimmer. Under an edge: the charnel pit, bones like a scree, something large that has left a track through it (the Amalgamation is made of them).
RULES OF THIS FLOOR: no cross, no skull over crossed bones, no carved words; grim, never bloody.
MOVES: the chandelier and its shadow, flames that lean as a figure runs by, dust falling, a bone that rolls.
Today's pieces: src/art/chapel.ts, chapel_gate.ts, floor4.ts; the cave to floor 5, art/cave4.ts. The Amalgamation is being made as big as his entrance (art branch feat/amalgam-fight): his hall must have room and quiet ground for a beast three heroes high.

------------------------------------------------------------
FLOOR 5: THE MINE THAT BECOMES HIS TEMPLE
The owner: "I like the temple but I need the mine to be a prominent part of it. Like you start in the mine then it becomes a temple further on." His pick: "A, through the threshold": lantern-lit mine, then carved black doorways into the temple, lit pink by the rift.
TODAY: brown noise from wall to wall, small lamps; the temple's black stone is lost in black.
TWO PLACES, ONE FLOOR, and the crossing from one to the other is its great moment.
  THE MINE: raw rock in big broken facets, wet; heavy timber sets; rails that run out over the void on trestles; ore that flashes where a lantern swings; carts, ropes, a winding wheel, the shaft with its cage. LIGHT: miners' lanterns that SWING: warm, their shadows sway. Under the edge the open pit, ladders and
  platforms going down and down, one far lantern.
  THE THRESHOLD: out of the raw rock stands a carved front, black and too smooth, as high as the cave, two robed giants of stone bowed on either side of the door; the rails run in under it.
  THE TEMPLE: black stone polished like water, so that it MIRRORS: the pink of the rift's cracks, the hangings, the hero upside down under his own feet. The cracks breathe: brighter, dimmer, all together, as if something slept under the floor. Oxblood hangings with the cult's shrieking skull; braziers. BEYOND: rows of
  bowed stone figures, far steps, a slit of pink light. LIGHT: from the cracks, low and pink, and braziers.
The pink here is the enemy's by right (the rift, the cult): but a warning on the ground must still be read over it: say how you made sure.
MOVES: lanterns, dripping water, the breathing cracks, hangings in a draught.
Today's pieces: src/art/lair_temple.ts, lair_gate.ts, floor5.ts, cave4.ts (`lairMouth`). His new entrance: feat/entrance-fleshmancer-2 aca73de60 (boss_cines/fleshmancer.gd: three dead cultists on the floor before him); he himself is being painted again (art/fleshmancer-anew).
