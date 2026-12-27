# LEVEL 3, THE GREAT FURNACE: HOT COALS, AND A REAL BOSS HALL FOR THE STOKER

His words, 26 December, evening, after a picture of the level lit from grates in its floor:
“The stoker needs a proper boss room and I liked when the furnace had the light coming out of it and not from the bottom.  Needs to look more like hot coals throughout the level than whatever we've got going on in those pictures”

About the Stoker himself: “I love the stoker because he’s thematic, and his animations are very cool.  They are visually appealing and strategically interesting.” HE IS THE MEASURE OF ALL BOSSES AND STAYS AS HE IS: body, moves, timing, fire,
sounds, his end. What changes is the place.

## What is there today (main 9f51fe8c56096ba0f98e361ef02693893c93e8e1)
- His room is a corner of 11 x 11 tiles in a side wing (`furnace.room` in godot/assets/floor3v4*/layout.json*). At the end of the level stands a hall of 24 x 25, 28 x 24, 25 x 24 and 24 x 28 tiles (the room with role `boss` in the four layings):
  it was the Chained One's, who lives on the shore now. In the live run nobody ever sees it: a wall of fire stands in its gateway, two layings are turned round so that the way ends at the small room (godot/scripts/portal_furnace.gd).
- THE LIGHT HE LIKED: the arched furnace door in the Stoker's small room whose strong orange lies on the floor before it: `git show f9d88e18fd81ad43a06a2cb14de7339526743367:docs/audit/2026-12-26/light-deep-open/3_furnace.jpg`, lowest row.
- WHAT HE DOES NOT WANT: glowing grates in the floor, light from under one's feet, large flat brown discs of light, torn scraps of light and dark, rooms in cold blue.
- Files: src/art/iron_prison.ts, floor3.ts, stoker_room.ts; godot/scripts/iron_anew.gd, portal_furnace.gd, stoker_anew*.gd, boss_cines/stoker.gd; godot/assets/iron_anew/*.solid. All of them are yours alone. The last commit of
  art/light-deep-open ("in work: level 3 stops here") says how the live run makes its rooms, how long a bake takes and what counts on his room.
- How a hall is rebuilt whole on a map that stays: art/kings-hall c9239bf9be3f46f712e9c49f05077ff922177b07 (src/art/keep_hall.ts, keep_rooms.ts, keep_things.ts, godot/scripts/keep_anew.gd). Look at its throne hall: that far above the old one.

## What to build

### 1. HIS HALL: THE HEART OF THE GREAT FURNACE (the great hall at the level's end is his now)
In three words: A GIANT'S FURNACE.
- THE FURNACE is the hall's whole far wall: a front of black riveted iron, taller than the picture, with flues and pipes going up into the dark. THREE ARCHED MOUTHS SIDE BY SIDE (a row; never two above one: that is a face), the middle one
  twice as high as he is. Their iron doors stand open. Inside: coals heaped to the sill, black crust above, white-gold at the heart. Coals have come over the middle sill and lie in a broad tongue before it.
- THE LIGHT COMES OUT OF THE MOUTHS: from each sill a fan over the floor, white-gold at the sill, orange, then deep ember, in three or four clean painted steps with one smooth edge, the middle one reaching past the hall's middle. Whoever stands
  in it is lit from that side and throws a long shadow away from it. It BREATHES: slowly brighter and calmer with the strokes of
- THE BELLOWS, as large as a wagon, leather and iron, on the other wall: they heave, the mouths and every coal in the hall flare with each stroke.
- COALS: two hills of them against the walls, higher than the hero, black and glowing; iron tubs on a short rail, heaped; a chute from above that lets a load down now and then, with sparks. All of it ALONG THE WALLS: at least 16 x 16 tiles stay
  free in the middle, a free circle of 11, no pillar in the fight's middle; what blocks the way is seen.
- THE FLOOR: dark iron plates and soot-black stone in three calm tones, large shapes; ash drifts at the walls, crumbs of coal; darker than the coals everywhere, so that they burn against it. No round ring in the middle, no gallows, no cages of the
  Chained One, nothing of his is left.
- HIS FIGHT'S DARK STAYS (stoker_anew_hall.gd: his doors shut, the hall falls darker; open, all is lit from his belly), but now the furnace and the coals burn on through it: the picture's middle never under 60, in the open 75 to 110.
- THE WALL OF FIRE of that gateway becomes HIS DOOR: open as the hero comes, it springs up behind him as the fight begins and dies as the Stoker falls.
- HIS ENTRANCE (boss_cines/stoker.gd) is played at the new furnace: same pictures, same length, the great mouth where the small door was. His end where he is killed; as he falls the mouths burn down to embers, in a wave from the furnace outward.

### 2. THE LEVEL: HOT COALS THROUGHOUT, AND EVERY ROOM HOTTER THAN THE LAST
The way is no longer turned round: from the level's own start to the great hall. One comes in through cold ash and walks towards the heat: first grey ash with a last ember, then ember red, orange, at last white-gold.
Real glowing coals in every room, never a bare lamp. Light only from what one sees: a furnace's mouth in a wall (its fan), a heap, a loaded tub, a bed of coals in a trough. A heap lights a narrow warm rim round itself, one or two steps; no big discs.
EVERY ROOM HAS A CHARACTER, no two the same; take the ones that fit the rooms of the four layings:
- THE ASH YARD (the start): drifts of pale ash, footprints, dead clinker, one heap with its last embers, far off the first red mouth.
- THE COAL STORE: black hills of cold coal up to the walls, one of them smouldering from inside.
- THE TUB YARD: rails, iron tubs heaped with glowing coals, one tipped over, its load across the floor.
- THE ROW OF MOUTHS: three or four small furnace doors along one wall, their fans side by side.
- THE BELLOWS ROOM: a pair that heaves; all coals of the room answer.
- THE CHUTES: iron slides from above, a load comes down, sparks.
- THE CAGES: the prison's cages on chains over a long trough of coals.
- THE TOOL ROOM: shovels and rakes in a rack as tall as he is, a trough of black water with steam.
- HIS DEN: his old small room, now a side room with a chest: a bed of sacking for a giant, his spare shovels, a small stove with its door open.
Outside the walls no red glow from below any more: night, flues, a chimney with sparks.

### 3. THE COALS THEMSELVES (everything hangs on them; paint them first, large, alone)
Broken angular lumps of three sizes, lying on each other as real ones do. Black-brown crust on top; the fire in the gaps and on the undersides; the heart of a heap yellow-white, then orange, then deep red, grey ash where it cools. THE GLOW WANDERS: a slow
wave through the heap, some lumps wake, others dull (the table of colours, nothing laid over the picture). A few sparks.
NOT: round balls, each lump with an orange line round it, a red blanket with black spots, lava, a liquid river, popcorn, eggs, a crack pattern. No black outlines. Hold them beside a photograph of a coal fire in your mind: what would a child say?

## Rules that bite here
docs/audit/2026-12-23/HELPERS.md (sections 2, 3, 10, 11, 14 above all), docs/art/RULEBOOK.md. EVERY LEVEL ITS OWN LIGHT: coals and furnace mouths belong to this level alone. No loose scraps of light or dark. Things sit in the ground. No faces by accident, no crosses,
no letters. No constant sound. Enemies' signs stay readable on every floor. His old look stays reachable by a switch only while you work; new switch `greatfurnace=1`.

## How to go about it
A. The import first (ten to eighteen minutes). While it runs: read, then paint the coals alone.
B. FIRST TWO PICTURES, before any other room: his hall with him in the middle of a great blow and the hero before him, and one room (the tub yard or the row of mouths). Out of the running game, 1266 x 584, bare (no letters, no buttons).
   Push "THE GREAT FURNACE: TWO PICTURES" (docs/audit/2026-12-26/great-furnace/1_his_hall.jpg, 2_a_room.jpg, 3_the_coals.jpg = a heap four times enlarged). Do not wait: go on with the hall; if something is to change you hear it.
C. Then his fight in the hall, whole, up close and with a ranged hero, entrance and end; then the rooms, all four layings.
D. "THE GREAT FURNACE: READY": six single landscape pictures (1266 x 584, bare), a walk through the level of 20 to 25 s and his fight of about a minute (true life, bare, sounds in, each under 12 MB), and the numbers: free floor of the hall, light in the middle (rooms, fight,
   fight in the dark), time a frame and draw calls against main, megabytes, walking from start to hall in all four layings, nobody stuck in coals, his fight's length and falls before and now, what is weak, what nobody checked.
How hard he hits is set by feat/hits-harder: leave the numbers in portal_run.gd and boss_fear.gd alone.
