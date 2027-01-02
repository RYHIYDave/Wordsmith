# Leaks and bloat: the whole game tested and slimmed (lane: code)

The owner: “run some memory leak type tests to make sure there's not a ton of bloated code messing with everything”. Somebody's iPhone, an older one,
closed the game by itself in the Fleshmancer's Lair; memory is the likeliest cause. Base: join/new-heroes bd8a0a97d1a23aa495cbf29a5bdb400dbb816010, with all
new heroes AWAKE for the measuring (`--heroesfirst=1`), because that is the game of next week. Your branch: fix/leaks-and-bloat.

Known, do not measure again: pictures do not pile up floor after floor; each hero's new pictures are held small and let go (see the last commits there).
Highest memory of the test program, packed, before the heroes (MB): lair 1238, floor 4 1297, floor 10 1066, town after the lair 1136 to 1176; the scripts alone 900
(1185 before check_ and film_ scripts were no longer loaded in main.gd: never preload those again). Loaded at the start though rarely needed: every boss fight's
script (about 100 MB, an estimate), the whole item list (items.json, 55 MB in memory), the Warrior's pictures before the hero is known (29 MB).

## Part 1: DOES IT GROW?
One long run on a PACKED copy, the way a player plays: start, town, floor, boss, portal, home, bag, every page once, next floor; twelve floors, three of them big
bosses, one death and a new game from the title. After each step write down: static memory, pictures, objects, nodes, orphan nodes, resources held, and how long a
frame takes in town. What climbs from round to round and does not come back is a leak: find the holder (a signal never cut, a list never emptied, a timer, a tween, a
cached scene, an autoload's dictionary) and mend it. The town after a floor should hold what the town held before it.
`godot/scripts/check_memory.gd` may serve. Godot's own leak report at the end (--verbose) counts too.

## Part 2: WHAT IS LOADED AND NOT NEEDED
In order of gain: the boss fights' scripts loaded when their floor comes (fetched ahead in the flight through the portal, so nobody waits); the item list kept small
(only what is asked for read, or a lean form in memory); the Warrior's pictures not before the hero is known; then whatever your measuring finds. Each step
measured before and after. Nothing may look, sound or play differently, and no wait longer than 8 ms may come into a fight.

## Part 3: DEAD CODE
Scripts, pictures, sounds and lists in the packed app which nothing reaches any more (switches whose old side is gone, art of retired looks). List them with sizes; take out
what you can PROVE unreached (searched by name and by built-up name, then a packed run); the rest goes on the list as “not sure”. Do not rewrite working code for
beauty. Leave every `--…` test switch that a check uses.

## Report
One table: start, town, floor 1, floor 4, the lair with its fight, floor 10, town after each, and after twelve floors, before and after, in MB; the time from tap to
title and of a flight, before and after; the app's size before and after. Three lines on what is weak or not checked (no phone here: say so).
Push in steps: a mend that stands alone is a commit alone. One message when Part 1 is done (LEAKS: what grew, what holds now), one at the end (LEAKS AND BLOAT, DONE).

## How
Alone, no helpers, lean: no whole suite, no films. Push only to your own branch, no pull request. Commit messages in plain words with numbers, no model names, nothing
about the owner's person, his usage or his plans for prices. Near 300k tokens of context: push, say so, stop.
