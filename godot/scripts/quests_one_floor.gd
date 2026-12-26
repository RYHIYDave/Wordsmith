## THE QUESTS, ONE FLOOR EACH (QUESTS_ONE_FLOOR, off; `--questsonefloor=1` for a run). A run is one floor (one_run.gd), so a quest is
## told in town or at its floor's first steps, done on that floor, and paid in town after it, or on the floor itself. Nothing of one
## floor's quest is wanted on another; one left undone is gone, and nothing is said of it. Off, every quest is as it was.
##   1 THE MUSTER ROLL (6 to 10): the first stronghold won leaves the whole roll, a notched slat of wood. act1/quest610.gd
##   2 THE QUEEN'S FEATHER (7): asked just before 7; brought, a word new from floor 6, at once (FEATHER_GIVES). act1/quest610.gd
##   3 THE WARD-STONE'S THREE BEASTS (9): asked just before 9, and the floor's task whether asked or not: the Mist Wolf, the Troll
##     Chieftain, the Hollow Stag (the floor's boss). The floor is won, and the way home rises, when all three are down (hunt_holds;
##     home_way.gd). Its prize a breastplate, a fully modded rare (assets/quests/chests.json). act1/quest610.gd
##   4 A PIECE SET INTO AN OBELISK (10): gone. The obelisks burn in the fight and are struck down. act1/pillars.gd in_hand
##   5 THE CRIER'S VOICE (12): asked just before 12; the same words given. act2/quest1115.gd
##   6 THE CITY SEALS (15), once the unstruck pages: three old stamps in 15's side rooms; one set down dries all the Censor's ink.
##     act2/quest1115.gd (`pages` counts them, as it did the pages)
##   7 THE LAST CHAPTER'S LINES (15, 20): each says its own floor's end and no more. story_lines.gd
##   8 THE SONGBIRD (19): asked just before 19; the bird alone, before the throne; brought, one of `birdWords`. act3/quest1620.gd
##   9 THE KNIGHT-CAPTAIN'S VOICE (19): the jar in a side room of his own floor. act3/quest1620.gd
##  10 THE QUIET TOWER'S LOCK: gone (TOWER_LOCKED). act3/quest1620.gd tower_locks
## THE ROYAL COURT is a sure quest on 16: one pack of each royal's is kept out of the visit's deal (shuffle_visit.gd, KEPT_ROYALS).
## THE LOG on the left shows only what can be done on the floor he is on, or, in town, on the next (guide.gd quest_log, `can`).
## AN OLD SAVE (from_old, save.gd): what he had earned he keeps; a quest more than half done is paid; one line says so.
## Every word and number: assets/quests/one_floor.json. The pictures and the breastplates: tools/godot_quests_one_floor.ts. The check:
## check_quests_one_floor.gd (`--only=quests1f --run=1 --questsonefloor=1`).
extends RefCounted

static var QUESTS_ONE_FLOOR := false
## What the mystic gives for the feather: "word", or "gear" (one fully modded belt, amulet or ring).
const FEATHER_GIVES := "word"
## Whether the Quiet Tower's door still wants the songbird's song.
const TOWER_LOCKED := false
const DIR := "res://assets/quests/"
## Each quest's floor.
const FEATHER := 7
const HUNT := 9
const JAR := 12
const SEALS := 15
const COURT := 16
const KEEP := 19

## Side rooms nothing is laid in: 19's thirteenth, whose floor and walls its look has black (floor19v2).
const NOT_IN := {19: [13]}

static var _d = null
static var _chests = null
static var _pics := {}
static var _sheet: Texture2D = null


static func on() -> bool:
	return QUESTS_ONE_FLOOR


static func D() -> Dictionary:
	if _d == null:
		_d = JSON.parse_string(FileAccess.get_file_as_string(DIR + "one_floor.json"))
	return _d


static func t(key: String, a := {}) -> String:
	var s := str(D()["text"][key])
	for k in a:
		s = s.replace("{%s}" % k, str(a[k]))
	return s


## A story line's own words, or "" where it has none here.
static func story(key: String) -> String:
	return str(D()["story"].get(key, "")) if on() else ""


## A log line: [title, what to do].
static func log_line(key: String, n := -1) -> Array:
	var l: Array = D()["log"][key]
	return [str(l[0]), str(l[1]) % n if n >= 0 else str(l[1])]


## The floor a quest can be done on now: the one he is on; in town, the one the way down leads to.
static func floor_now(main) -> int:
	if not main.is_home(main.place):
		return int(main.map.depth) if main.map != null else 0
	return int(main.way_down())


static func can(main, n: int) -> bool:
	return floor_now(main) == n


## In town, the way down leading to floor `n`: its quest may be asked.
static func ask(main, n: int) -> bool:
	# (THE PORTAL RUN: nobody knows beforehand where it leads: told on arrival)
	if main.PortalRun.on():
		return false
	return main.is_home(main.place) and not main.in_endless and int(main.endless) <= 0 and int(main.trial) <= 0 and not main.practice and can(main, n)


# --- what is given ---

## A word of `list` that this player may have, his: its name.
static func give_word(main, list: Array) -> String:
	var CW = preload("res://scripts/class_words.gd")
	var some: Array = list.filter(func(w): return main.loot._words["color"].has(w) and not CW.withheld(w))
	var w: String = some[randi() % some.size()]
	main.loot._know(w)["found"] = true
	main.loot.gain_word(w)
	return str(preload("res://scripts/words.gd").word(w)["name"]).to_upper()


## The words that are new from floor 6.
static func feather_words(loot) -> Array:
	var before: Array = loot.words_found_at(5)
	return loot.words_found_at(6).filter(func(w): return not before.has(w) and loot.may_drop(str(w)))


static func _level(main) -> int:
	return clampi(maxi(int(main.last_floor), mini(20, int(main.loot.cleared))), 6, 20)


static func feather_piece(main):
	var pool: Dictionary = main.loot._full_rares.get(str(_level(main)), {})
	var l: Array = pool.get(["belt", "amulet", "ring"].pick_random(), [])
	return l.pick_random().duplicate(true) if not l.is_empty() else null


## The ward-stone's prize: a breastplate at his level.
static func breastplate(main) -> Dictionary:
	if _chests == null:
		_chests = JSON.parse_string(FileAccess.get_file_as_string(DIR + "chests.json"))
	return (_chests[str(_level(main))] as Array).pick_random().duplicate(true)


## A piece given him in town, laid at his feet (his at once where the bag has room).
static func give_piece(main, it: Dictionary) -> void:
	main.loot.lay_item(main.hero.world, it)


# --- the side rooms ---

## The middles of the floor's side rooms he can walk to, best first: furthest from `off` (never the one hard by it).
static func side_rooms(main, off: Vector2) -> Array:
	var out: Array = []
	if main.map.land == null:
		return out
	for a in main.map.land.get("areas", []):
		if a["role"] != "side" or (NOT_IN.get(int(main.map.depth), []) as Array).has(int(a.get("room", -1))):
			continue
		var at: Vector2 = main.loot.floor_near(Vector2(float(a["blob"]["x"]), float(a["blob"]["y"])))
		if main.quest_guard == null or main.quest_guard._reachable(at, 1.0):
			out.append(at)
	out.sort_custom(func(a, b): return a.distance_to(off) > b.distance_to(off))
	return out


# --- the pictures ---

## A picture of these quests (`seal`, `roll`, `jar`), its foot at the node's place.
static func picture(name: String) -> Sprite2D:
	if _sheet == null:
		_pics = JSON.parse_string(FileAccess.get_file_as_string(DIR + "pics.json"))
		_sheet = load(DIR + "pics.png")
	var p: Array = _pics[name]
	var s := Sprite2D.new()
	s.texture = _sheet
	s.region_enabled = true
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.centered = false
	s.offset = -Vector2(p[4], p[5])
	return s


# --- an old save ---

static func save(main, run: Dictionary) -> void:
	if not on():
		return
	# (THE PORTAL RUN, no quests: one from before them is brought over when they are asked for again)
	if main.portal.get("old_quests", false) != true:
		run["oneFloorQuests"] = true
	run["wardHunt"] = main.quest610.hunt_state
	run["citySeals"] = main.quest1115.seals


## The run put back (save.gd restore_run, last). One saved by these rules: its own two states. One from before them: brought over, and
## what he is told of it added to main.gd slot_note (said as he comes into town).
static func restore(main, s: Dictionary) -> void:
	var q6 = main.quest610
	var q11 = main.quest1115
	var q16 = main.quest1620
	q6.hunt_state = str(s.get("wardHunt", "")) if s.get("wardHunt", "") in ["asked", "given"] else ""
	q11.seals = "asked" if s.get("citySeals", "") == "asked" else ""
	if on() and s.get("oneFloorQuests") != true and not main.PortalRun.quiet(main):
		from_old(main, q6, q11, q16)


static func from_old(main, q6, q11, q16) -> void:
	# (THE PORTAL RUN: the floors behind him by his level's number: portal_run.gd)
	var next: int = main.PortalRun.level(main) if main.PortalRun.counts(main) else int(main.way_down())
	var over := false
	var note := func(what: String, got: String) -> void: main.slot_note.append(t("closedPrize", {"w": what, "v": got}))
	# (the muster roll: a stronghold broken is the whole of it now: his to hand in)
	if q6.roll != "given":
		if q6.roll_pages > 0:
			q6.roll_pages = q6.pages_need()
			if q6.roll == "":
				q6.roll = "found"
			note.call("the muster roll", "Show the roll to the mystic.")
		elif q6.roll != "" and next > 10:
			over = true
	# (the feather: in hand, it is handed in as it was; asked and the Queen behind him, over)
	if q6.feather == "asked" and next > FEATHER:
		q6.feather = "given"
		over = true
	# (the ward-stone: two pieces of three, and the Fen not yet beaten, are paid; one stays with him while the hunt is still to come)
	var pieces: int = q6.taken()
	if q6.feather == "given" and next <= 10 and pieces >= 2:
		q6.hunt_state = "asked"
		q6.pieces = 7
		note.call("the ward-stone", "Show the stone to the mystic.")
	elif next > HUNT:
		over = over or (q6.feather == "given" and next <= 10 and pieces > 0)
		q6.hunt_state = "given"
	# (the Crier's jar)
	if q11.jar == "asked" and next > JAR:
		q11.jar = "given"
		over = true
	# (the pages he found are seals in his hand; the rest lie on 15)
	if q11.pages > 0 and next <= SEALS:
		main.slot_note.append("You carry %d of the city's three seals." % q11.taken())
	# (the songbird: the bird itself in hand, handed in; its key and its spring, the bird still to come: mended, and paid)
	if q16.bird != "mended" and (q16.bird_parts & int(q16.Q["bits"]["body"])) == 0:
		if q16.parts_taken() >= 2:
			q16.bird = "mended"
			note.call("the songbird sings again", "The armourer gives you %s." % give_word(main, D()["birdWords"]))
		elif q16.bird == "asked" and next > KEEP:
			q16.bird = ""
			over = true
	# (the captain's voice in hand and his keep behind him)
	if q16.captain_jar == "got" and next > KEEP:
		q16.captain_jar = ""
		over = true
	if over:
		main.slot_note.append(t("closed"))
