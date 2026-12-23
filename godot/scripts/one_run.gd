## ONE RUN, ONE LIFE: the two together, one switch. A run is one floor: from town down, through the horde, its boss, the waypoint home,
## town (one_floor.gd, its second ending). A hero has one life, and may rise once a run (one_life.gd, ad_revive.gd): the rise is his
## again once he is home. A floor picked up after the app was closed (floor_keep.gd) knows that he has risen; closed on the question,
## it opens on the question, on that floor. What he carries and his kept floor go with a lost hero; the stash, the Lexicon and the
## heroes bought stay.
##   RUN: OFF; `--run=1` for a run. The single switches (`--onefloor=`, `--onelife=`) stay for their checks, and are read after it.
## Its check, one long chain through several runs of the app: tools/one_run_check.sh (check_one_run.gd).
extends RefCounted

static var RUN := false


## (main.gd _ready, before anything asks either)
static func begin(main) -> void:
	if main._arg("run") != "":
		RUN = main._arg("run") == "1"
	if RUN:
		preload("res://scripts/one_floor.gd").ONE_FLOOR = 2
		preload("res://scripts/one_life.gd").ONE_LIFE = true
		preload("res://scripts/boss_fallen.gd").BOSS_FALLEN = true
	if main._arg("fair") != "":
		preload("res://scripts/fair.gd").FAIR_FLOORS = main._arg("fair") == "1"
	if main._arg("bossfallen") != "":
		preload("res://scripts/boss_fallen.gd").BOSS_FALLEN = main._arg("bossfallen") == "1"
