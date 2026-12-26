# Everything on: where each thing stands

| what | where |
|---|---|
| the one list of what is on | `godot/scripts/everything_on.gd`; `--name=0` one off, `--everything=0` all of it |
| all twelve heroes open | `godot/scripts/shop.gd` `ALL_HEROES_OPEN` (false: sold as before) |
| a save from before | `godot/scripts/save_over.gd`; its copy `wordsmith_save_before.json`; check `tools/save_over_check.py <out>` |
| the hidden rows, shut | `godot/scripts/test_page.gd` `TEST_PAGE` |
| the five taps' page | `godot/scripts/diag_page.gd` `FEW` (`--diagfew=0`: the page as it was) |
| two halls on one floor (3, 9) | `godot/scripts/boss_door.gd` `OWN_HALL`: for the boss list and for today's level |
| the old things out of the app | `tools/old_files.py` (names), `--check`; one thing back: its name out, run again |
| the app without packing it | `tools/old_farm.py <dir>`: whatever asks for a file that is out says so |
| every page pictured, every boss begun | `--only=pageswalk --part=title\|heroes\|bag\|town`, `--only=doorwalk` |

A check that means the game as it was before must now say so: `--everything=0`, or `--portalrun=0` and the like.
