FLOORS 6 TO 20 PAINTED AGAIN: THE FIRST FOUR (12, 10, 6, and first pictures of 15)
==================================================================================
Four helpers, one floor each; your prompt says which. Read, in this order:
- this page: the common part and YOUR floor's;
- docs/audit/2026-12-23/briefs/floors-2-to-5-anew.md on this same branch, its common part: "THE SAME FOR ALL" holds for you word for word (the same map; dark but never black; big shapes first, then quiet; the place goes on; things that move a little);
- docs/audit/2026-12-23/floors-6-to-20/PLAN.md, WHERE_THEY_STAND.md and NUMBERS.md on audit/floors-6-to-20 22ab5df96ef8cac02ed3fc3a9fe45fef0e6325e1: your floor's section of the plan IS your design, his picks in it are facts;
- docs/audit/2026-12-23/prison/HOW.md on your base, whole.
LOOK FIRST at what stands: docs/audit/2026-12-23/prison/floor1_look.png (art/prison-anew 4ed0c1780), floor2_look.png and cellrow_look.png (art/floor2-anew 270614c7c), floor3_look.png and floor3_wave.png (art/floor3-anew f6972b118), floor4_look.png (art/floor4-anew 684e848e3). That is the level.

WHY. The owner has said that the newest places make the rest of the game look bad. Floors 1 to 5 are done again, and the step down to floor 6 would now be seen by everybody. Of all fifteen the same five things are wrong: light from nowhere, so no shadow has a shape; a smudge that stays where its thing has faded out; black nothing behind the walls; a floor that is one carpet; and the boss's hall the emptiest room of all. Yours has none of them any more.

EVERY FLOOR ITS OWN LIGHT, unlike all the others: the plan's table of fifteen lights. Taken by floors 1 to 5: moon in slabs; the night sky with running clouds; fire from below; turning candles; a swinging lantern and a rift's cracks.

SWITCH. One for all fifteen: godot/scripts/places_anew.gd with `static var ON: Array = []`, the floors that are painted anew, by number; `--placesanew=12` (or `6,12`, or `all`) in main.gd. The owner's yes to one floor is then one number. If your base has none yet, make it in exactly these words, so that four branches join by themselves.

THE TOOL IS BEING MADE ONE. Five floors have each added to it; feat/prison-whole joins their additions right now. Begin on your base as it is; what your floor needs more goes into the general part as a small addition, a commit of its own. When the joined tool stands I send you its sha: merge it before you bake all layings.

THE BOSS'S ENTRANCE AND HIS FIGHT must work in the new hall as they do today: every prop, gate, wall and mark his scripts ask for stands where they ask for it (godot/scripts/boss_cines/<kind>.gd). Where the light or a thing of yours and his scene do not agree, yours gives way. THE CROWDS: another branch (feat/hordes) lets crowds of small ones come out of the place: scree, water, pipes, beds. Give them such places along the way, as things that belong there: your part says which.

NO PAPER, no books, no writing, no cross, no real emblem. Cyan glows are the friend's; pink and gold GLOWS the enemy's (lamp light and sunlight may be warm).

STEP 1, STILLS: four pictures out of the running game at the phone's size (1266 x 584, touch, HUD on), TODAY left, NEW right, same place, same camera: where he comes in; a fight with a pack of eight; the floor's one great thing; the boss's hall with the boss in it. docs/audit/2026-12-23/places/floorN_look.png and each new one alone, the three numbers under each. Report's first line exactly "FLOOR N ANEW: STILLS" (your number). THEN GO ON WITHOUT WAITING unless I have written.
STEP 2, THE WHOLE FLOOR in all its layings: at most 28 MB held, 12 MB on disk (one laying: 6), under 250 draw calls at the busiest place with a fight in it. Doors, chests, levers, gates, traps, waypoint, the quests' things, everything that moves. Film docs/audit/2026-12-23/places/floorN.mp4, 60 to 80 s with sound, no captions: the first step in, two fights, the great thing, the boss's entrance and his first blows. Checks: walk grids byte for byte; --only=newfloor and --only=heights for your floor; --only=boss --floor=N; --only=bossintro for its boss; the floor's quests once; and that nobody is shut in or out: godot/scripts/check_ways_open.gd with its lines in main.gd from release/23-dec 5d39f8a9564be40fbb4463a55c3c7b92999e9912 (`--only=waysopen --floor=N`), run with your switch on. Switch off = the game as it is. Report's first line exactly "FLOOR N ANEW: DONE". Then end your turn.

------------------------------------------------------------
FLOOR 12, THE UNDERCITY      branch art/floor12-anew      base art/floor5-anew 78b97e79f1 (its lamps with a hard edge, its mirroring stone)
The plan's section, whole: jars of stolen voices, corked, set into the wet brick by the hundred, a grain of honey light stirring in each; the light lies LOW, along the floor and up the vaults, and breaks in the water. Where the rats have been the niches are smashed and dark. Half of today's picture is black: here the gain is greatest.
- The jars are not one pattern: some rows full, some half drunk, one wall where they all whisper and go dim as he comes near.
- THE RIVER OF RATS beyond the water, all one way, never one that turns round: one strip that slides, and it is plain at once that it is not to be fought.
- THE CISTERN: the vault goes on in depth, pillar behind pillar standing in water, four pipes as high as a man that pour rats down a heap in the middle; and the heap gets up. The Rat King fights as a GIANT soon (feat/ratking-fight a6ecce1ce960d3d1a5f98362323b0f361840cdb6, docs/audit/2026-12-23/ratking-fight/): the floor of the hall free for him, nothing tall on it, his tunnel and its grille in the east where boss_cines/ratking.gd wants them, the sluices and their beat as they are. Have him in your picture of the hall if his branch comes in as a patch within half an hour.
- FOR THE CROWDS: low pipe mouths along the halls' walls, dry, black, worn round at the lip.
- Brick in big soft-edged courses, never single bricks all over: calm ground, wet only in places.

------------------------------------------------------------
FLOOR 10, THE SUNKEN FEN      branch art/floor10-anew      base art/floor2-anew 270614c7cdf610675d49f12c6d66f316a4e02334 (the open sky, long shadows, water that mirrors)
The plan's section, whole: something swims under the black water that shines, and it swims WITH him. GOLD it is: the owner's own pick for the glow under the water. In his fight and entrance (feat/entrance-eye-2 ec19c072f86acff73daba369738d1c1090609f9e, "You are seen.", the light that looks for you under the stone) the Eye keeps the colours he has: read boss_cines/eye.gd and lead up to it, so that the player says: so THAT was it.
- The first floor without walls: teach the tool to do without them (ragged islands, planks on posts, water with a depth one sees where it is lit). That part is general: 7 and 9 will use it.
- The walkways are what the owner likes and has had mended twice: their run, width and edges stay; painted, they are wet, uneven, heavy timber that throws its shadow into the lit water.
- Where the light is, one sees to the bottom: drowned roofs, a cart, a bell, a field gate. Where it is not: violet dusk, never black: today seven tenths of every screen are dark.
- It BLINKS: the swamp dims for a breath and comes back. Never while a pack strikes.
- FOR THE CROWDS: mud banks and weed beds along the islands' edges, out of which leeches can come up.
- His hall is water: his stone and three pillars stand where they stand.

------------------------------------------------------------
FLOOR 6, THE QUARRY      branch art/floor6-anew      base art/floor2-anew 270614c7cdf610675d49f12c6d66f316a4e02334
The plan's section, whole: noon, straight down into white dust: blazing treads, blue risers, small hard blue shadows; dust that hangs and makes the sun a copper disc. The brightest floor of the game, right after its darkest hole: that is the point.
- HE IS IN THE CLIFF FROM THE FIRST STEP: a brow and a shoulder in the far wall, scaffolding on his chest that moves a little, as if he breathed; at each turn more of him. The camera shows some twenty tiles: find where the distance can carry him (the depth behind the pit, over the edge) and say how you did it.
- HIS ENTRANCE IS THE ONE THE OWNER LOVES MOST in the whole game (he tears himself out of the wall): act1/unfinished_cine.gd, his wall, its cracks, his times and the camera stay exactly as they are. You paint the rock round it so that wall and quarry are one stone. The hole he leaves goes through the cliff and lets the sun in, in his shape, onto the hall: only if it does not touch the scene, after its last beat.
- The first floor out of doors by day: ragged cliffs, and tops with pines on them that are not one tree stamped a hundred times: groups of three shapes, a wind that goes through them. General: 7 and 8 will use it.
- White ground: hero, monsters and warnings must stand out: the ground's lit tone stays under the hero's lit armour.
- FOR THE CROWDS: cones of scree at the walls' feet, out of which rubblings can break.

------------------------------------------------------------
FLOOR 15: FIRST PICTURES ONLY      branch art/floor15-look      base art/floor5-anew 78b97e79f1
A library today, and the look of books and pages is out of the game at the owner's word. What it becomes is HIS to choose: you make the pictures he chooses by. Nothing is wired into the game beyond what the pictures need.
- IDEA A, THE HALL OF FACES, two pictures, as good as floors 1 to 4: (a) the rows: busts of the city's great, two and three high, invented people of all ages, none like a real person; over every face ONE BLACK STROKE of a brush as wide as a hand; the high windows daubed black too, and the light falls only where the brush missed: long hairy strokes, drips and splashes of white day on the floor and up the marble; a stroke drawing itself over the next face, still wet; the hero running past; a few inklings getting up out of what ran down. (b) his hall: round, statues in tiers like judges, all crossed out, looking down at the Censor.
- IDEA B, THE BLACKWORKS, one picture, same place and camera as (a): where the Order boils its ink: vats, racks, soot, one furnace.
- docs/audit/2026-12-23/places/floor15_faces.png, floor15_hall.png, floor15_blackworks.png, each the size of the phone's screen, and floor15_choice.png: today, A, B under one another with one plain word over each.
Report's first line exactly "FLOOR 15: THE CHOICE". Then end your turn.
