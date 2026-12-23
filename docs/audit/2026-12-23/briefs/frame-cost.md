THE FRAME: WHAT IT COSTS, AND MENDS NOBODY SEES
===============================================
Branch: fix/frame-cost. Start: 72fd99b79d188b263d8a9ab0dac1c7d662820dc4 (the game as it goes out this evening).

WHY. Testers say their phones get warm and the picture stutters on some floors. And everything that is coming (crowds of a hundred, floors with moving shadows) needs room in the frame. This job finds what the frame is spent on and makes it cheaper WITHOUT ANYTHING LOOKING OR PLAYING DIFFERENTLY.

ALREADY FOUND by floor 5's artist: godot/scripts/shadows.gd takes 236 of 278 draw calls at a busy spot of floor 5. It goes over every monster of the floor that has once been seen, in the picture or not; and for each named one (every member of a blue pack) it draws a ring dot by dot with draw_rect, then the soft shadow's picture, so that the two kinds alternate and
nothing can go together. It does so every frame.

1. MEASURE FIRST (docs/audit/2026-12-23/frame/NUMBERS.md). Floors 3, 5, 9, 13, 16, 20 of the story, phone size, touch, a Warrior: a. standing in the busiest fight you can lay with 35 awake, b. the boss's fight at half life, c. walking through an empty passage. For each: milliseconds of script by script (a stopwatch round every _process, _physics_process and _draw: the 25 dearest,
   with how often they run), draw calls by node (hide one after the other and count), 2D commands, pictures swapped. Three runs each, the middle one. This machine draws in software: script time and counts are what to go by, the picture's own time only as a hint.
2. MEND THE DEAREST, one commit each, in this order:
   a. what is reckoned or drawn for things that are not in the picture (the camera's rectangle with a margin as wide as the thing, so that nothing pops in at the edge; the zoom counts);
   b. what is drawn anew every frame though nothing of it has changed;
   c. things drawn one by one that can go together (all rings, then all shadows; a ring's dots as one small mesh or picture);
   d. look-ups, new arrays, string building and get_nodes in loops that run for everybody every frame.
   Stop where the next mend brings less than half a millisecond of script here or 10 draw calls.
3. NOTHING CHANGES TO THE EYE: twelve pictures before and after, the same dot for dot (fixed frames, the same seed). Where drawing in another order changes an overlap, say how many dots and show the place at eight times. Then the game's own checks for the parts you touched, on and off if you put a switch in; two boss fights whole; one floor walked by the autopilot.
4. THE TABLE AGAIN, before beside after, and one line each: which mend should matter most on a phone, and why.
NOT YOURS: how monsters think and move (feat/hordes is at that), what is held in memory (fix/picture-memory), the look of anything, effects made smaller or fewer. If you find something wrong there, write it down.
Report's first line exactly: "THE FRAME: LIGHTER". Then end your turn.
