# Leaks and bloat: what was found, what was done (2 January 2027)

Base bd8a0a97d, all new heroes awake, packed (`--main-pack`), Linux, software drawing, the Brawler. Static memory in MB as the engine counts it; one run each.
The run again: `--only=leaks` (godot/scripts/check_leaks.gd says how).

| | before | now |
|---|---|---|
| highest point of the whole run | 799 | 589 |
| start | 596 | 395 |
| town at first | 559 | 383 |
| floor 1, with its boss | 619 | 434 |
| town after it | 589 | 404 |
| floor 4, with its boss | 673 | 489 |
| town after it | 602 | 419 |
| the Lair, with its boss | 682 | 512 |
| town after it | 625 | 429 |
| floor 10, with its boss | 661 | 479 |
| town after it | 639 | 457 |
| town after all thirteen floors, a death and a new game | 660 | 505 |
| pictures, there | 287 | 199 |
| lost nodes, there | 7 | 0 |
| tap to title, four times each, seconds | 12.4 | 8.5 |
| the Windows pack | 1270.4 | 1264.9 |

Flights: 0.5 to 1.7 s before, 0.4 to 1.7 now, one of each and both runs side by side: no difference that could be told.

## Leaks
Three makers of nodes that hung on nothing and were never freed: the traps' layer (one a floor), the pair's flying stones, the Physician's ward (two a visit). Mended.
What a fight read into a shared place of its script stayed for good: let go as the floor is left (late_flags.gd LEFT). The same floor five times over adds 6.0, 2.5, 1.6 MB: it levels off.
The game begun again leaves 0.3 MB and 35 small objects each time, steadily (five times measured, before the changes). Part of it is the test's own; the rest was not traced.

## Dead code
OUT: monsters/amalgam.json, 5.6 MB in the app, 32 unpacked.
NOT SURE, left in:
- the tests' own scripts (check_, film_, main_tests and the like), 7.5 MB. A release build cannot reach them (its test switches are shut), but the packed checks need them. They could go in the three build recipes alone.
- 194 lists of figures whose pictures are out already, 4.2 MB together (ratking.json 0.7 the largest). Some are still read for their measures.
- the Warlock's pictures, 19.6 MB and more with his tomes: kept for whoever has one saved.

## Weak, not checked
- No phone: every number is Linux's, with the editor's program. That the crash in the Lair is gone is not proven; it was never reproduced.
- Bosses were fought 15 to 25 s and then struck down, the hero unhurt. A whole fight to its last form was not measured. All 22 places laid and fought without a script error.
- No wait in a fight was timed. What was looked at is whether a script is read from the disk in the midst of one: none is now, in the places run last (Lair, Ledge, Archive, Tower, Millrace, Ward, Ossuary, Mooring).
- The two heroes' check (Demon, Necromancer) was cut off by the time limit at the seventh line, before and after alike.
- Scripts once read stay till the app closes. Letting a boss's go after his floor is possible and was not done.
