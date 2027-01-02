## ONE RUN, ONE LIFE: the two together, one switch. A run is one floor: from town down, through the horde, its boss, the waypoint home,
## town (one_floor.gd, its second ending). A hero has one life, and may rise once a run (one_life.gd, ad_revive.gd): the rise is his
## again once he is home. A floor picked up after the app was closed (floor_keep.gd) knows that he has risen; closed on the question,
## it opens on the question, on that floor. What he carries and his kept floor go with a lost hero; the stash, the Lexicon and the
## heroes bought stay.
## THE RULES IT BRINGS WITH IT, all here or asked of here (`on()`):
##   ONE WAY TO PLAY: no choice of how, no word of it. A hero saved in Normal before it is told once, in his town, before his next
## floor (minimap.gd "onelife"); a floor he is on as he is brought back he finishes as it was begun: a fall there wakes him (main.gd
## one_life_now).
##   ONLY THE DEEPEST: every way down from town leads to way_down(), and says its name (way_name; town.gd names_now).
##   IN IT TILL ITS BOSS FALLS: no way home, no giving up on a floor (minimap.gd: "Give up" is in town only).
##   HARDER BY THEMSELVES: past the last floor built they go on, 21, 22, 23 ... (main.gd `endless`, 1, 2, 3 ...: no other name for them is
## shown), each a STEP harder and richer than the last (main.gd endless_tough, endless_power, delve_mf); no DELVE DEEPER. Three steps
## are one depth of it (1.1 x 1.1 x 1.1 = 1.33; three levels' finds; 15 magic find), so a hero who had delved goes on from the step his
## depth was (steps_of), his floor's number his own; `steps` in his run keeps it. He may rise there as anywhere.
##   A QUEST WHOSE FLOOR IS BEHIND HIM is not asked, and its line is not shown (lost).
##   WHAT IT TURNS ON: ONE_FLOOR 2, ONE_LIFE, BOSS_FALLEN, QUESTS_ONE_FLOOR, DAILY, RIFT. Off alone: `--questsonefloor=0`, `--daily=0`,
## `--rift=0`, `--bossfallen=0`.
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
		# (THE WHOLE OF IT: the quests in one floor, the daily floor, the rift; each off alone by its own flag, `=0`)
		QOF.QUESTS_ONE_FLOOR = true
		preload("res://scripts/daily/daily.gd").DAILY = true
		preload("res://scripts/rift.gd").RIFT = true
		load("res://scripts/horde.gd").HORDES = true
	if main._arg("questsonefloor") != "":
		QOF.QUESTS_ONE_FLOOR = main._arg("questsonefloor") == "1"
	if main._arg("rift") != "":
		preload("res://scripts/rift.gd").RIFT = main._arg("rift") == "1"
	if main._arg("bossfallen") != "":
		preload("res://scripts/boss_fallen.gd").BOSS_FALLEN = main._arg("bossfallen") == "1"
	# (THE DAILY FLOOR: only with RUN on)
	preload("res://scripts/daily/daily.gd").begin(main)


static func on() -> bool:
	return RUN


const PW := preload("res://scripts/phone_words.gd")
const QOF := preload("res://scripts/quests_one_floor.gd")
const PortalRun := preload("res://scripts/portal_run.gd")


# --- the floors past the last built ---

## The number of the floor that is `level` past the last built.
static func number(main, level: int) -> int:
	return main.last_built() + maxi(1, level)


## The step of difficulty the floor he has reached is, 1 the first past the last built.
static func step(main) -> int:
	return maxi(1, int(main.endless) - int(main.steps[0]) + int(main.steps[1]))


## [the level he had reached, its step] of a run as saved: kept with it; or, saved before this, by the depth he had delved to (each as
## three levels: main.gd DELVE), for his floors were no harder than that.
static func steps_of(s: Dictionary) -> Array:
	var k = s.get("steps")
	if k is Array and k.size() == 2:
		return [maxi(1, int(k[0])), maxi(1, int(k[1]))]
	return [maxi(1, int(s.get("endless", 1))), 3 * (maxi(1, int(s.get("delve", 1))) - 1) + 1]


# --- the names ---

## A floor's name in running text; past the last built its number before it.
static func name_at(main, floor_n: int, level := 0) -> String:
	if PortalRun.on() and level > 0:
		return "Floor %d" % number(main, level)
	var nm: String = PW.running(PW.name_of(floor_n))
	if level > 0:
		return "floor %d, %s" % [number(main, level), nm]
	return nm if nm != "" else "floor %d" % floor_n


## Where his town leads down to.
static func way_name(main) -> String:
	# (THE PORTAL RUN: the level; its place is the wheel's to say)
	if PortalRun.on():
		return "Floor %d" % PortalRun.level(main)
	if int(main.endless) > 0:
		return name_at(main, int(main.endless_floor), int(main.endless))
	return name_at(main, main.way_down())


## A saved hero's line on the start screen and his card: "level 7, the Headsman's Yard", the floor he is on or goes down to.
static func line_of(main, s: Dictionary) -> String:
	if PortalRun.on():
		return "Hero level %d, %s" % [maxi(1, int(s.get("level", 1))), PortalRun.name_in(s)]
	var lv := maxi(1, int(s.get("level", 1)))
	var e := int(s.get("endless", 0))
	var k = s.get("keep")
	if k is Dictionary and not k.get("endless", false) and str(k.get("place", "")).begins_with("floor"):
		return "hero level %d, %s" % [lv, name_at(main, int(str(k["place"]).trim_prefix("floor")))]
	if e > 0:
		return "hero level %d, floor %d" % [lv, number(main, e)]
	var n := maxi(int(s.get("way", 1)), int(s.get("cleared", 0)) + 1)
	if n >= 20 and int(s.get("way", 1)) < 20 and str(s.get("bird", "")) != "mended" and (not QOF.on() or QOF.TOWER_LOCKED):
		n = 19
	return "hero level %d, %s" % [lv, name_at(main, clampi(n, 1, main.last_built()))]


## The floor a saved hero of class `cls` stands in the middle of, by name; "" if he is in his town.
static func mid_floor(main, cls: String) -> String:
	var s = main._restored if str(main._restored.get("cls", "")) == cls else main.Save.others.get(cls, {})
	var k = s.get("keep") if s is Dictionary else null
	if not (k is Dictionary) or not str(k.get("place", "")).begins_with("floor"):
		return ""
	if PortalRun.on():
		return PortalRun.name_in(s)
	return name_at(main, int(str(k["place"]).trim_prefix("floor")), int(s.get("endless", 0)) if k.get("endless", false) else 0)


# --- the quests of floors behind him ---

## Floor `n` is behind him for good.
static func past(main, n: int) -> bool:
	if int(main.endless) > 0:
		return true
	# (THE PORTAL RUN: by where he has been, not by its number)
	if PortalRun.counts(main):
		return PortalRun.past(main, n)
	return (int(main.map.depth) if main.map != null and not main.is_home(main.place) else maxi(int(main.way_depth), int(main.loot.cleared) + 1)) > n


## Quest `what` can no longer be done: what it still wants lay on a floor behind him.
static func lost(main, what: String) -> bool:
	if not RUN or main == null or main.loot == null:
		return false
	match what:
		"furnace":
			return past(main, 3)
		"meld":
			return past(main, 5)
		"feather":
			return past(main, 7)
		"wardstone":
			return past(main, 9)
		"roll":
			return past(main, 10)
		"jar":
			return past(main, 12)
		"pages":
			for i in 3:
				if (int(main.quest1115.pages) & (1 << i)) == 0 and past(main, 13 + i):
					return true
		"clapper":
			return past(main, 15)
		"bird":
			# (QUESTS_ONE_FLOOR: the bird alone, all of it on 19)
			if QOF.on():
				return false
			var q = main.quest1620
			for b in [["key", 17], ["spring", 18]]:
				if (int(q.bird_parts) & int(q.Q["bits"][b[0]])) == 0 and past(main, b[1]):
					return true
			return int(q.bird_parts) != int(q.Q["bits"]["all"]) and past(main, 20)
		"captain":
			# (floor 19 is come back to while the songbird is not mended: main.gd way_down)
			return past(main, 19) and (not main.is_home(main.place) or int(main.endless) > 0 or main.way_down() > 19)
	return false
