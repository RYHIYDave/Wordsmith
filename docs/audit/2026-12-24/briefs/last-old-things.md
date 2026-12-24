# THE LAST OLD THINGS ON THE NEW FLOORS

All twenty floors and the last hall are painted new and stand in one build. A helper walked every floor and wrote down what still wears the old paint: docs/audit/2026-12-24/places/STILL_OLD.md and still_old.png in your checkout. The owner's rule: "if you're going to update the visuals of one part of something you're going to have to update all of it." You paint what is on that list, in the hand of the floors it lies on.

START: feat/places-join 7041ec33980e8deae7ebcab6190ed11fc7496ff1. Branch art/last-old-things.
READ FIRST: HELPERS.md 1 to 9, 19 to 21; scale/THE_SCALE.md and CUT_WALLS.md; STILL_OLD.md; docs/audit/2026-12-24/places/JOINED.md; docs/audit/2026-12-23/prison/HOW.md (the one tool for places: src/art/solid/, tools/godot_solid.ts, solid_place.gd). For figures and small things src/art/anew_solid.ts. For what things stood for: docs/DESIGN_NOTES.md, `grep -n stronghold`, `grep -n "fallen wordsmith"`.

## In this order (most seen first)
1. THE FALLEN WORDSMITH (4; all twenty floors). Today a small blue and brown heap one cannot read. A fellow of the hero's craft who died on the way: a man lying on his side, one arm stretched out, coat and satchel, his last word half drawn on the stone with a finger, still glimmering cyan (a friend's glow). Searched: the glimmer out, the satchel open and empty. Lying bodies read badly at 58 dots: big shapes, a face or a hand that is seen, the outline clear in black. Two of him, so that two floors running do not show the same body. He lies in the light of his floor.
2. GOLD in three sizes, THE RED ORB (5): heaps with weight and edges, not a pile of buns; the orb a drop of life one wants to run to, no glossy marble. (Gear on the ground and its name plates (6) come with the items, another job: leave them.)
3. THE STRONGHOLDS' HALL (1), behind their gates on floors 6 to 10 and in endless play on every floor. Today: grey tiles in black nothing, four braziers. It is where the cult holds its waves: the door opens for words laid on the altar, five waves come. Make it a HALL: walls that are seen (cut low towards us, high behind), an old vault the cult has taken; the slab where words are burned, its channels, heaps of ash; iron braziers with the cult's PINK fire as the one strong light, thrown up the walls and along the floor, violet and indigo shade between; hangings, chains, stakes, stacked bones, a gallery with bars from which they come. The middle stays free, monsters stand out against the floor, the ring of the wave is seen. The stone takes the tone of the floor one came from (a table of tones, one bake).
4. THE CULT'S GATE at the edge of endless levels (2, 3): the same cult, the same hand as 3: one gatehouse for all floors, lit by each floor's own light, that looks as if it had been driven INTO the place (beams, iron, stakes, hangings), not a grey box; its altar and braziers. Today every floor has a front of its own (front_<floor>): keep where they stand and what one can walk on.
5. SPIKES of floors 2, 6, 10, 19 (11, 13, 14) after floor 3's new ones (12), each in its floor's stone; when they come up they are seen, broad at the foot.
6. THE DEAD IN IRONS and the turnkey's irons on floor 2 (9): with the painter of the dead anew (src/art, godot/scripts/act1/dead2.gd, PRISON_ANEW).
7. SMALL: the mist at floor 10's far gate (17: flat slabs, no blur); the songbird's pieces and their light on 19 (19); the muffled bell's rings (18); floor 7's pots, crates and chests, pale and half see-through on the slate, without a shadow.
NOT YOURS: 7, 8 (screens), 10 (he follows the King's Knight, being painted now), 15 and 20 (entrances, another painter), 16 (kept on purpose).

## What stays
Where everything stands, what one can walk on, every rule, sound and word. One switch THINGS_ANEW (`--thingsanew=1`), off, turned on by `--placesanew`. Switch off: dot for dot the start. No cyan but the fallen wordsmith's word; no carved letters or readable signs; no paper, pages, books; no new light on the whole screen; memory under 28 MB a floor as now; draw calls not up.

## What you hand in
1. "LAST OLD THINGS: STILLS": docs/audit/2026-12-24/things/old_new.png (each today | new, large, in its place), phone.png (six of them at the phone's size and scale 1). Then go on without waiting.
2. "LAST OLD THINGS: IN THE GAME": all in, checks (`--only=allplaces` on six floors, altarrooms, waysopen on two, one stronghold played through its five waves), phone_2.png, a table old | new, what is weak first.
Within three and a half hours. Work alone, no helper agents, push only to your branch, no paid generation, a commit at least every hour. Then end your turn.
