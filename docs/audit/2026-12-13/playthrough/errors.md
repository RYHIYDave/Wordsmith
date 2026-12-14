# Every error and warning line in the runs (doubles counted, not repeated)

Left out as the machine's own: no sound card (ALSA), no V-Sync under xvfb, and the leak counts printed as the app quits.

| times | runs | line | where (the first lines of its backtrace) |
|---|---|---|---|
| 11 | A_brawler, A_mage, A_ranger2, A_tinkerer, A_warrior_killed | `ERROR: Lambda capture at index 0 was freed. Passed "null" instead.` | `at: call (modules/gdscript/gdscript_lambda_callable.cpp:110) / [0] _play (res://scripts/check_autorun.gd:216)` x11 |
| 5 | A_tinkerer, B_mage, B_ranger, B_tinkerer, B_warlock | `ERROR: Invalid polygon data, triangulation failed.` | `at: canvas_item_add_polygon (servers/rendering/renderer_canvas_cull.cpp:1770) / [0] _laid (res://scripts/act2/ph_marks.gd:883) / [1] _operation (res://scripts/act2/ph_marks.gd:735) / [2] glow (res://scripts/act2/ph_marks` x4<br>`at: canvas_item_add_polygon (servers/rendering/renderer_canvas_cull.cpp:1770) / [0] _draw (res://scripts/perils.gd:1402)` x1 |
| 2 | saves | `ERROR: Parse JSON failed. Error at line 0: Expected '}'` | `at: parse_string (core/io/json.cpp:629) / [0] read (res://scripts/save.gd:203) / [1] _ready (res://scripts/main.gd:1549)` x1<br>`at: parse_string (core/io/json.cpp:629) / [0] read (res://scripts/save.gd:203) / [1] run (res://scripts/audit/audit_save.gd:83) / [2] _wait (res://scripts/main.gd:5962)` x1 |
