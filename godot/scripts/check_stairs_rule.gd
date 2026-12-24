## THE CHECK OF THE TOWN'S STAIRS BLOCKED, THE RULE (main.gd STAIRS_BLOCKED, town_stairs_blocked, begins_below, open_at, welcome_line,
## wakes_below; town.gd _block_stairs, the line and the name; save.gd restore_run; guide.gd; minimap.gd). The design:
## docs/gameplay/town_stairs_blocked.md; the lines: docs/gameplay/town_stairs_lines.md. (How the blocked stairs LOOK is the Art
## lane's own check, `--only=townstairs`, check_town_stairs.gd.)
##   `--only=stairsrule --cavein=1 --shots=<dir>` (and `--phone=1266x585 --touch=1` for a phone's screen). It sets the switch itself
##   (on, then off at its end) and puts back what it found. AS IN PLAY: the game saving, and begun again from its save between the
##   steps, as the app is closed and opened; it writes the older saves it reads; its save is its own, deleted at the end (run it
##   with a data folder of its own, `XDG_DATA_HOME=<a folder>`, beside any other check that saves).
##   IN ORDER: a new hero (in town, the stairs whole, the top step takes him down, the film, the stairs marked fallen); the game
##   begun again (at floor 1's start, clear of the rocks, no film again, life and flasks full, the start screen over it, its
##   welcome line, each way walked); the stone taken and the game begun again; a Normal fall on floor 1 (its screen, its button,
##   the game begun again at floor 1's start with what it cost); floor 2 reached and up by its waypoint (the town's stairs blocked,
##   the top step shut and nothing else, the line once a visit, WAYPOINT named, the lesson, every service walked to, the waypoint
##   down); the game begun again with floor 2 reached (in town, its welcome line); each kind of older save read; the camp's and
##   the Rim's heroes; Hardcore; never stuck, every pairing; the last guard; and THE SWITCH OFF, the game as it was.
## A line a thing; then the sum, STAIRSRULE.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const TownStairs := preload("res://scripts/town_stairs.gd")
const PF := preload("res://scripts/pixel_font.gd")

## (the step it is at: the game is begun again between them)
static var stage := 0
static var n := 0
static var bad: Array = []
## (the switch as it was found, put back at the end; and what one step tells the next)
static var found := false
static var kept := {}

## (the hall's floor behind the well's far kerb, turned to the stairs, out of reach of the stash; up the hall, far from them; the
## top step itself)
const BESIDE := Vector2(15.0, 16.55)
const FAR := Vector2(12.5, 12.5)
const TOP_STEP := Vector2(14.5, 18.0)
const CAVE_LINE := "The stairs cave in behind you."
const STAIRS_LINE := "The stairs have caved in. Take the WAYPOINT down."

var M
var h
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("STAIRSRULE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## Wait until `cond` holds, `secs` at most: whether it did. (THE `secs` COUNTED IN THE GAME'S OWN TIME, not the clock on the wall:
## what it waits on, the cave-in's film above all, the game times itself, and on a busy machine the game runs slower than the clock
## (a fixed 30 frames to the game's second, each frame as long as it takes): by the clock the film was given up on while it still
## ran, "the film played out" WRONG on a busy machine. As main.gd's _cavein_shots, mended 30 Nov 2026, commit 799e59a7.)
func _until(cond: Callable, secs: float) -> bool:
	var clock: SceneTreeTimer = M.get_tree().create_timer(secs)
	while clock.time_left > 0.0:
		if cond.call():
			return true
		await M.get_tree().process_frame
	return cond.call()


func _snap(name: String) -> void:
	await M._snap("%s/%s.png" % [dir, name])


func _said(text: String) -> int:
	return M.loot.msgs.filter(func(m): return str(m["text"]) == text).size()


func _last() -> String:
	return str(M.loot.msgs.back()["text"]) if not M.loot.msgs.is_empty() else ""


func _banner() -> String:
	var b: Dictionary = M.guide.banner()
	return "%s / %s" % [b.get("text", ""), b.get("sub", "")] if not b.is_empty() else ""


## The top step's two tiles: whether both may be walked on.
func _step_open() -> bool:
	return M.map.walkable(14, 17) and M.map.walkable(14, 18)


func _step_shut() -> bool:
	return not M.map.walkable(14, 17) and not M.map.walkable(14, 18)


## The town as it is laid: its stairs shown blocked, the look's own stairs gone and the fall's picture in their place.
## (In the town painted anew, `--townanew=1`, the fall is a picture of the place's own: town_anew.gd shown.)
func _shown_blocked() -> bool:
	if M.town != null and M.town.anew != null:
		return TownStairs.blocked and M.town.stairs_blocked and M.town.anew.shown("fallen") == 1
	var own: int = (M.look.data["items"] as Array).filter(func(it): return str(it.get("what", "")) == "the stairs down").size()
	return TownStairs.blocked and M.town != null and M.town.stairs_blocked and own == 0 and M.look.flat_layer.get_node_or_null("stairs_blocked") != null


func _shown_open() -> bool:
	if M.town != null and M.town.anew != null:
		return not TownStairs.blocked and not M.town.stairs_blocked and M.town.anew.shown("fallen") == -1
	var own: int = (M.look.data["items"] as Array).filter(func(it): return str(it.get("what", "")) == "the stairs down").size()
	return not TownStairs.blocked and M.town != null and not M.town.stairs_blocked and own == 1 and M.look.flat_layer.get_node_or_null("stairs_blocked") == null


func _names() -> Array:
	return M.town.names_now().map(func(l): return str(l["text"]))


## Set down at floor 1's start as by its fallen stairs: by the foot of the heap, his whole body clear of it, the floor going on
## from where he stands, facing into the room.
func _at_foot() -> bool:
	var g: Dictionary = M._gate["hero"]
	return M.place == "floor1" and h.world.distance_to(Vector2(g["x"], g["y"])) < 4.0 and M.map.fits(h.world.x, h.world.y, h.RADIUS) \
		and M._reach(floori(h.world.x), floori(h.world.y)) >= M.ROOMY and h.face.distance_to(Vector2(g["fx"], g["fy"])) < 0.01


## The heap lies there: the gate's doorway shut to him.
func _heap() -> bool:
	for t in M._gate["tiles"]:
		if M.map.walkable(int(t[0]), int(t[1])):
			return false
	return true


## He falls, and the screen comes up: whether it did.
func _falls() -> bool:
	h.unhurt = false
	h.life = 0.0
	h._fall()
	return await _until(func() -> bool: return M._mini.open == "death", 5.0)


## The tiles walked to from (tx, ty) on the town's floor as it is laid (`open`: with these tiles counted open too).
func _walked(tx: int, ty: int, open: Array = []) -> Dictionary:
	var free := func(x: int, y: int) -> bool: return M.map.walkable(x, y) or open.has(Vector2i(x, y))
	var seen := {Vector2i(tx, ty): true}
	var todo: Array[Vector2i] = [Vector2i(tx, ty)]
	while not todo.is_empty():
		var p: Vector2i = todo.pop_back()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var q: Vector2i = p + d
			if not seen.has(q) and free.call(q.x, q.y):
				seen[q] = true
				todo.append(q)
	return seen


func _near(seen: Dictionary, at: Vector2, within: float) -> bool:
	for p in seen:
		if Vector2(p.x + 0.5, p.y + 0.5).distance_to(at) <= within:
			return true
	return false


## An older save: the run as it stands, made over (`caved` null: the save says nothing of the stairs, as one from before 26 Nov).
func _older(caved, way: int, more := {}) -> Dictionary:
	var run: Dictionary = Save.run_of(M).duplicate(true)
	run.erase("caved")
	if caved != null:
		run["caved"] = caved
	run["way"] = way
	run["depth"] = maxi(1, way - 1) if way >= 2 else 1
	run["cleared"] = maxi(0, way - 1)
	run["mode"] = "normal"
	run["gold"] = 4321
	run["level"] = 7
	for k in ["endless", "endlessFloor", "delve", "rimSeen", "finalOpen"]:
		run.erase(k)
	for k in more:
		run[k] = more[k]
	return run


## The game begun again from the save, as the app is closed and opened; `run` given, that run written first.
func _again(run = false) -> void:
	Save.write(M, run)
	stage += 1
	M.get_tree().paused = false
	M.get_tree().reload_current_scene()


func _end() -> void:
	M.STAIRS_BLOCKED = found
	TownStairs.blocked = false
	M.saving = false
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.PATH))
	print("STAIRSRULE: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
	M.get_tree().quit()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var loot = M.loot
	h.unhurt = true
	if stage == 0:
		found = M.STAIRS_BLOCKED
		if not M.cave_in_on():
			_line(false, "the cave-in is off: run it with --cavein=1 (the block holds only where the cave-in is on)")
			_end()
			return
		M.STAIRS_BLOCKED = true
	await M._wait(0.6)
	match stage:
		0:
			await _new_hero()
		1:
			await _opened_below()
		2:
			await _fall_below()
		3:
			await _woke_below()
		4:
			await _opened_in_town()
		5:
			await _old_a()
		6:
			await _old_b()
		7:
			await _old_c()
		8:
			await _old_d()
		9:
			await _old_camp()
		10:
			await _old_rim()
		11:
			await _hardcore()
		12:
			await _after_hardcore()
		13:
			await _off_opened()


# ---- 0: A NEW HERO ----
func _new_hero() -> void:
	var loot = M.loot
	_line(M.stairs_blocked_on() and M.saving, "the switch on for this check (it was %s), the game saving" % ("on" if found else "off"))
	_line(M.place == "town" and not loot.stairs_caved and M.way_depth == 1 and _shown_open() and _step_open() and not M.begins_below() and M.open_at() == ["town", "start"],
		"a new hero: in %s, his stairs whole (shown open, the top step open), he begins in town" % M.place)
	loot.taught = true
	loot.quest_given = true
	h.walked = 5.0
	await _frames(3)
	_line(_banner().begins_with("Take the STAIRS down /"), "the wordsmith has asked: \"%s\"" % _banner())
	_line(_names().has("WAYPOINT") and not M._way.awake and M.welcome_line() == "Welcome back. The stairs lead to dungeon 1.",
		"WAYPOINT written over the town's waypoint (dark: no floor 2 yet); his welcome line would be \"%s\"" % M.welcome_line())
	# the top step takes him down, and the stairs cave in behind him
	h.world = TOP_STEP
	var down: bool = await _until(func() -> bool: return M.place == "floor1", 4.0)
	await _frames(3)
	var film: bool = M._caving
	_line(down and film, "on the top step: down to %s; the cave-in's film begun (%s)" % [M.place, film])
	var settled: bool = await _until(func() -> bool: return not M._caving, 14.0)
	await M._wait(0.5)
	_line(settled and loot.stairs_caved and _said(CAVE_LINE) == 1 and _heap(), "the film played out: the stairs marked fallen, \"%s\" said once, the doorway shut" % CAVE_LINE)
	var run: Dictionary = Save.run_of(M)
	_line(run.get("caved") == true and int(run.get("way", 0)) == 1 and M.begins_below() and M.open_at() == ["floor1", "stairs"] and M.wakes_below(),
		"the run as the save holds it: caved %s, way %s: he begins below (%s), and a fall here would wake him below" % [run.get("caved"), run.get("way"), M.open_at()])
	# (floor 1's gate home on the map: gone with the stairs; with the switch off it is still marked)
	var homes := func() -> int: return M._mini._marks().filter(func(m): return m.size() > 6 and str(m[6]) == "home").size()
	var on_n: int = homes.call()
	M.STAIRS_BLOCKED = false
	var off_n: int = homes.call()
	M.STAIRS_BLOCKED = true
	_line(on_n == 0 and off_n == 1, "the map: floor 1's gate home not marked now the stairs have fallen (%d; with the switch off, %d)" % [on_n, off_n])
	_again()


# ---- 1: THE GAME BEGUN AGAIN, HIS STAIRS FALLEN AND NO FLOOR 2 ----
func _opened_below() -> void:
	var loot = M.loot
	var own := str(M._speech.V.get("cavein", {}).get(h.cls, "")) if M._speech != null else ""
	var own_n: int = M._speech.heard.filter(func(w): return w[1] == own).size() if M._speech != null else 0
	_line(_at_foot() and _heap(), "the game begun again: at the start of %s, by the foot of the heap %s, his whole body clear of it, facing into the room %s" % [M.place, h.world, h.face])
	_line(not M._caving and _said(CAVE_LINE) == 0 and own_n == 0, "the rubble lying: no film, no \"%s\", no line of his own again" % CAVE_LINE)
	_line(h.life == h.max_life and loot.potions == loot.POTIONS and not M._hud.floor_card.is_empty(), "life %d of %d, flasks %d of %d; the floor's name shown (%s)" % [h.life, h.max_life, loot.potions, loot.POTIONS, M._hud.floor_card.get("name", "")])
	# (the start screen over it, as he opens the game; CONTINUE)
	var ts = M.title_up(M.place)
	await M._wait(1.6)
	await _snap("x1_start_screen_over_floor1")
	_line(M._title != null and M.get_tree().paused and str(ts.resume).begins_with("Warrior, level 1, dungeon 1"), "the start screen over floor 1, the game held behind it: CONTINUE offered, \"%s\"" % ts.resume)
	ts.resumed.emit()
	await _frames(4)
	_line(M._title == null and not M.get_tree().paused and _last() == "Welcome back. The stairs have caved in. Push deeper into the prison.", "CONTINUE: \"%s\"" % _last())
	await _snap("x2_floor1_as_it_opens")
	# (the floor's name gone: the welcome line and the quest's line)
	await _until(func() -> bool: return M._hud.floor_card.is_empty(), 6.0)
	await M._wait(0.4)
	_line(_banner().begins_with("Push deeper into the prison /"), "the banner: \"%s\"" % _banner())
	await _snap("4_opened_at_floor1")
	# never in the rocks: each way held a second and a half
	for way in ["move_left", "move_right", "move_up", "move_down"]:
		var at: Vector2 = h.world
		Input.action_press(way)
		await M._wait(1.5)
		Input.action_release(way)
		await M._wait(0.1)
		_line(h.world.distance_to(at) > 0.5 and M.place == "floor1", "%s held a second and a half: he went %.2f tiles" % [way, h.world.distance_to(at)])
	# the stone taken; the game begun again
	loot.quest = "heart"
	loot.body_searched = true
	_again()


# ---- 2: BEGUN AGAIN WITH THE STONE; A NORMAL FALL ON FLOOR 1 ----
func _fall_below() -> void:
	var loot = M.loot
	_line(_at_foot() and loot.quest == "heart" and loot.body_searched, "the stone taken, the game begun again: at the start of %s, the stone still his" % M.place)
	# (as he came into floor 1 with 1,000 gold; he finds 250 more, and falls)
	M.hero_mode = "normal"
	loot.gold = 1000
	M.entry = Save.run_of(M).duplicate(true)
	loot.gold += 250
	_line(M.will_wake() and M.wakes_below(), "a Normal hero on floor 1, floor 2 not reached: a fall wakes him below")
	# (the floor's name gone, for the picture of the screen)
	await _until(func() -> bool: return M._hud.floor_card.is_empty(), 6.0)
	var up: bool = await _falls()
	await M._wait(0.3)
	var d: Dictionary = M.death_info()
	_line(up and d["title"] == "YOU FELL" and d["line"] == "You wake in dungeon 1." and d["button"] == "Back to dungeon 1",
		"he falls: %s, \"%s\", its button \"%s\"" % [d["title"], d["line"], d["button"]])
	# (its button: 140 game pixels wide in the panel, minimap.gd _death: the words within it, 4 to spare each side)
	var bw := minf(floorf(M._mini.size.x / 2.0) - 8.0, 220.0) - 80.0
	var tw: float = PF.width(str(d["button"]), "normal")
	_line(tw <= bw - 8.0, "the button's words fit it: %.0f game pixels in a button of %.0f" % [tw, bw])
	_line(str(d["after"]) == "Lost: what you found in dungeon 1 (250 gold), and 250 of your own gold.", "what it cost, as any fall: \"%s\"" % d["after"])
	await _snap("5_fall_screen")
	var file: Dictionary = Save.read()
	var w = file.get("run")
	_line(w is Dictionary and w.get("caved") == true and int(w.get("way", 0)) == 1 and int(w.get("gold", 0)) == 750 and w.get("quest") == "heart",
		"the save made as he fell: caved, way 1, 750 gold, the stone his")
	stage += 1
	M._mini._press("death")


# ---- 3: WOKEN AT FLOOR 1'S START; FLOOR 2; UP BY ITS WAYPOINT; THE TOWN'S STAIRS BLOCKED ----
func _woke_below() -> void:
	var loot = M.loot
	var note := "You wake in dungeon 1. Lost: what you found in dungeon 1 (250 gold), and 250 of your own gold."
	_line(_at_foot() and h.alive and loot.gold == 750 and _said(note) == 1 and M._title == null and h.life == h.max_life,
		"its button pressed, the game begun again from that save: at the start of %s, up, %d gold, life full, told \"%s\"" % [M.place, loot.gold, _last()])
	await M._wait(0.4)
	await _snap("x3_woke_at_floor1")
	# floor 2 reached
	await M.go_to("floor2", "down")
	await M._wait(0.6)
	_line(M.place == "floor2" and M.way_depth == 2 and loot.stairs_caved and not M.begins_below() and M.town_stairs_blocked(), "floor 2 come into: reached (way %d); from now the town's stairs are blocked, and he begins in town" % M.way_depth)
	# up by its waypoint
	h.world = M._way.at
	await _until(func() -> bool: return M._way.here(), 3.0)
	_line(M._way.prompt()[0] == "E: Waypoint: to town", "on floor 2's waypoint: \"%s\"" % M._way.prompt()[0])
	M._way.warp()
	var up: bool = await _until(func() -> bool: return M.place == "town", 4.0)
	await M._wait(0.8)
	_line(up and _shown_blocked() and _step_shut(), "up by it: in %s; the stairs shown blocked (the fall's picture in place of the look's), their top step's two tiles shut" % M.place)
	_line(M._way.awake and _said(STAIRS_LINE) == 0 and not M.town.told_stairs, "the town's waypoint lit; nothing said of the stairs yet (he is by the waypoint, %.1f tiles from them)" % M.town.stairs_far())
	# every service still walked to; the top step the only floor newly shut
	var from := Vector2i(floori(h.world.x), floori(h.world.y))
	var seen := _walked(from.x, from.y)
	var open := _walked(from.x, from.y, [Vector2i(14, 17), Vector2i(14, 18)])
	var lost: Array = open.keys().filter(func(p): return not seen.has(p))
	lost.sort()
	_line(lost == [Vector2i(14, 17), Vector2i(14, 18)], "the floor newly shut to him: the top step's two tiles and nothing else %s (%d tiles walked to)" % [lost, seen.size()])
	var reached: Array = []
	var missed: Array = []
	for s in M.town.data["stations"]:
		(reached if _near(seen, Vector2(s["x"], s["y"]), M.town.USE) else missed).append(str(s["kind"]))
	var cage: bool = seen.has(Vector2i(20, 18)) or _near(seen, Vector2(20.5, 18.5), 1.0)
	_line(missed.is_empty() and cage and seen.has(Vector2i(floori(M._way.at.x), floori(M._way.at.y))), "walked to: %s, the waypoint, and the cage's way out (%s); none missed %s" % [", ".join(reached), cage, missed])
	# the line, once a visit
	loot.msgs.clear()
	h.world = BESIDE
	h.home = BESIDE
	h.face = Vector2(0.3162, 0.9487)
	loot.prompt_t = 0.0
	M.guide._speak = {}
	await _frames(4)
	_line(_said(STAIRS_LINE) == 1 and _last() == STAIRS_LINE, "by the rubble (%.2f tiles from the well): \"%s\"" % [M.town.stairs_far(), _last()])
	await M._wait(0.5)
	loot.prompt_t = 0.0
	M.guide._speak = {}
	await _frames(2)
	await _snap("1_stairs_blocked_and_its_line")
	h.world = FAR
	await _frames(4)
	h.world = BESIDE
	await _frames(4)
	_line(_said(STAIRS_LINE) == 1, "away and back in the same visit: not said again (%d)" % _said(STAIRS_LINE))
	# on the top step: still in town
	h.world = TOP_STEP
	await M._wait(1.3)
	_line(M.place == "town", "set on the top step a second: still in %s" % M.place)
	# WAYPOINT over the waypoint
	var way_at: Vector2 = M._way.at
	h.world = way_at + Vector2(-0.3, 2.3)
	h.home = h.world
	h.face = Vector2(0.1293, -0.9916)
	loot.msgs.clear()
	loot.prompt_t = 0.0
	M.guide._speak = {}
	await M._wait(0.6)
	loot.prompt_t = 0.0
	M.guide._speak = {}
	await _frames(2)
	var lab: Array = M.town.names_now().filter(func(l): return str(l["text"]) == "WAYPOINT")
	var at: Vector2 = M.town.Iso.to_screen(way_at.x, way_at.y) / 2.0
	_line(lab.size() == 1 and absf(float(lab[0]["x"]) - at.x) < 0.5 and float(lab[0]["y"]) == at.y - M.town.WAY_LIFT and lab[0]["color"] != Color.WHITE,
		"WAYPOINT written over the town's waypoint, %.0f game pixels over its foot, in the services' pale cyan" % M.town.WAY_LIFT)
	await _snap("2_waypoint_named")
	h.world = way_at
	await _until(func() -> bool: return M._way.here(), 3.0)
	await _frames(3)
	lab = M.town.names_now().filter(func(l): return str(l["text"]) == "WAYPOINT")
	_line(M._way.prompt()[0] == "E: Waypoint: to dungeon 2" and lab[0]["color"] == Color.WHITE, "stood on it: \"%s\", its name in white" % M._way.prompt()[0])
	await _snap("x4_on_the_waypoint")
	# the lesson: the ring dark, the wordsmith has asked, the stone not his (left behind on floor 1)
	loot.quest = ""
	loot.body_searched = false
	h.world = FAR
	h.home = FAR
	h.face = Vector2(0.7071, 0.7071)
	M.guide._speak = {}
	await M._wait(0.5)
	_line(_banner() == "Take the WAYPOINT down / Find the fallen wordsmith, and bring back the stone.", "the ring dark, he asked, no stone: \"%s\"" % _banner())
	await _snap("3_lesson_take_the_waypoint")
	loot.quest = "heart"
	loot.body_searched = true
	# the waypoint down, and a new visit
	h.world = way_at
	await _until(func() -> bool: return M._way.here(), 3.0)
	M._way.warp()
	var back: bool = await _until(func() -> bool: return M.place == "floor2", 4.0)
	await M._wait(0.6)
	_line(back, "the town's waypoint taken: down to %s" % M.place)
	h.world = M._way.at
	await _until(func() -> bool: return M._way.here(), 3.0)
	M._way.warp()
	await _until(func() -> bool: return M.place == "town", 4.0)
	await M._wait(0.6)
	var before := _said(STAIRS_LINE)
	h.world = BESIDE
	await _frames(4)
	_line(M.place == "town" and before == 0 and _said(STAIRS_LINE) == 1, "a new visit: by the rubble, the line once more (%d, then %d)" % [before, _said(STAIRS_LINE)])
	_again()


# ---- 4: THE GAME BEGUN AGAIN WITH FLOOR 2 REACHED ----
func _opened_in_town() -> void:
	var loot = M.loot
	await _frames(3)
	_line(M.place == "town" and h.world.distance_to(M.map.start) < 0.01 and _shown_blocked() and _step_shut() and M._way.awake,
		"floor 2 reached, the game begun again: in %s at its start %s, as before; the stairs blocked, the waypoint lit" % [M.place, h.world])
	_line(_said(STAIRS_LINE) == 0, "at the town's start (%.1f tiles from the well) the stairs' line is not yet said" % M.town.stairs_far())
	M._resume()
	await _frames(3)
	_line(_last() == "Welcome back. The waypoint leads to dungeon 2.", "CONTINUE: \"%s\"" % _last())
	loot.prompt_t = 0.0
	M.guide._speak = {}
	await M._wait(0.5)
	loot.prompt_t = 0.0
	M.guide._speak = {}
	await _frames(2)
	await _snap("6_welcome_in_town")
	# THE OLDER SAVES, each written and the game begun again from it
	# A: nothing of the stairs, floor 2 not reached (never down; or down and back up before 26 Nov 2026)
	_again(_older(null, 1, {"quest": "", "body": false}))


# ---- 5: an older save, A ----
func _old_a() -> void:
	var loot = M.loot
	await _frames(3)
	_line(M.place == "town" and not loot.stairs_caved and _shown_open() and _step_open() and loot.gold == 4321 and loot.level == 7,
		"OLDER SAVE A (no `caved`, way 1): in %s, the stairs whole and leading down; his gold and level as saved (%d, %d)" % [M.place, loot.gold, loot.level])
	_line(M.welcome_line() == "Welcome back. The stairs lead to dungeon 1.", "its welcome line: \"%s\"" % M.welcome_line())
	h.world = TOP_STEP
	var down: bool = await _until(func() -> bool: return M.place == "floor1", 4.0)
	await _frames(3)
	_line(down and M._caving, "the top step takes him down, and they cave in behind him (the film begun %s)" % M._caving)
	await _until(func() -> bool: return not M._caving, 14.0)
	# B: nothing of the stairs, floor 4 reached (an older hero)
	_again(_older(null, 4, {"quest": "", "body": true, "ring": true}))


# ---- 6: an older save, B ----
func _old_b() -> void:
	var loot = M.loot
	await _frames(3)
	_line(M.place == "town" and loot.stairs_caved and _shown_blocked() and _step_shut() and M._way.awake and loot.gold == 4321 and loot.level == 7 and loot.ring_lit,
		"OLDER SAVE B (no `caved`, way 4): in %s as before; his stairs read as fallen, blocked; the waypoint lit; gold, level and ring as saved" % M.place)
	h.world = M._way.at
	await _until(func() -> bool: return M._way.here(), 3.0)
	_line(M._way.prompt()[0] == "E: Waypoint: to dungeon 4" and M.welcome_line() == "Welcome back. The waypoint leads to dungeon 4.", "\"%s\"; \"%s\"" % [M._way.prompt()[0], M.welcome_line()])
	_line(Save.run_of(M).get("caved") == true, "and the save keeps them fallen from now (caved %s)" % Save.run_of(M).get("caved"))
	# C: caved, floor 2 not reached (saved since 26 Nov 2026 on floor 1, or in town after a fall there)
	_again(_older(true, 1, {"quest": "", "body": false}))


# ---- 7: an older save, C ----
func _old_c() -> void:
	var loot = M.loot
	await _frames(3)
	_line(_at_foot() and _heap() and not M._caving and loot.gold == 4321 and loot.level == 7 and h.life == h.max_life,
		"OLDER SAVE C (`caved`, way 1): at the start of %s, the rubble lying, no film; gold and level as saved; life full" % M.place)
	_line(M.welcome_line() == "Welcome back. The stairs have caved in. Push deeper into the prison.", "its welcome line: \"%s\"" % M.welcome_line())
	# D: caved, floor 3 reached
	_again(_older(true, 3, {"quest": "", "body": true, "ring": true}))


# ---- 8: an older save, D ----
func _old_d() -> void:
	await _frames(3)
	_line(M.place == "town" and _shown_blocked() and _step_shut() and M._way.awake and M.welcome_line() == "Welcome back. The waypoint leads to dungeon 3.",
		"OLDER SAVE D (`caved`, way 3): in %s as before, the stairs blocked, the waypoint lit: \"%s\"" % [M.place, M.welcome_line()])
	# the camp's hero (floor 12 reached), saved before the cave-in
	_again(_older(null, 12, {"quest": "", "body": true, "ring": true, "morning": true}))


# ---- 9: the camp's hero ----
func _old_camp() -> void:
	await _frames(3)
	_line(M.place == "camp" and M.town != null and not M.town.stairs_blocked and M._way != null and M._way.awake and not _names().has("WAYPOINT"),
		"THE CAMP'S HERO (no `caved`, way 12): in %s as before (it has no stairs); its waypoint lit; no name over it (the prison town's only)" % M.place)
	_line(M.welcome_line() == "Welcome back. The waypoint leads to dungeon 12.", "its welcome line: \"%s\"" % M.welcome_line())
	# the Rim's hero (endless open)
	_again(_older(null, 20, {"quest": "", "body": true, "ring": true, "morning": true, "endless": 3, "endlessFloor": 2}))


# ---- 10: the Rim's hero ----
func _old_rim() -> void:
	await _frames(3)
	_line(M.place == "rim" and M.town != null and not M.town.stairs_blocked and not M.begins_below(),
		"THE RIM'S HERO (endless 3): in %s as before" % M.place)
	_line(M.welcome_line() == "Welcome back. The waypoint leads to Endless 3.", "its welcome line, the waypoint's own name for where it leads: \"%s\"" % M.welcome_line())
	# Hardcore, his stairs fallen, floor 2 not reached
	_again(_older(true, 1, {"quest": "", "body": false, "mode": "hardcore"}))


# ---- 11: HARDCORE ----
func _hardcore() -> void:
	await _frames(3)
	_line(_at_foot() and M.hero_mode == "hardcore" and not M._caving, "HARDCORE, his stairs fallen, floor 2 not reached: begun again at the start of %s, the same" % M.place)
	_line(not M.will_wake() and not M.wakes_below(), "a fall would not wake him")
	var up: bool = await _falls()
	await M._wait(0.3)
	var d: Dictionary = M.death_info()
	var file: Dictionary = Save.read()
	_line(up and d["title"] == "YOU DIED" and d["button"] == "New run" and file.get("run") == null, "he falls: %s, its button \"%s\"; no run kept" % [d["title"], d["button"]])
	stage += 1
	M._mini._press("death")


# ---- 12: THE NEXT HERO; NEVER STUCK; THE LAST GUARD; THE SWITCH OFF ----
func _after_hardcore() -> void:
	var loot = M.loot
	await _frames(3)
	_line(M.place == "town" and not loot.stairs_caved and M.way_depth == 1 and _shown_open() and _step_open(), "the next hero: in %s, his stairs whole and leading down" % M.place)
	loot.taught = true
	loot.quest_given = true
	h.walked = 5.0
	# NEVER STUCK: every pairing of the stairs fallen or not, floors 1 to 3 reached, Normal or Hardcore: where the game begins has a
	# way on: a town whose stairs lead down or whose waypoint is lit, or a floor
	var stuck: Array = []
	var told: Array = []
	for mode in ["normal", "hardcore"]:
		for caved in [false, true]:
			for way in [1, 2, 3]:
				Save.restore_run(M, _older(caved, way, {"mode": mode}))
				var o: Array = M.open_at()
				await M.go_to(o[0], o[1])
				await _frames(4)
				var on := ""
				if M.place == "town":
					var stairs: bool = not M.town.stairs_blocked and _step_open()
					on = "the stairs" if stairs else "the waypoint" if M._way.awake else ""
					# (and never both gone: blocked only with the waypoint lit)
					if M.town.stairs_blocked and not M._way.awake:
						on = ""
				elif M.place == "floor1" and _at_foot():
					on = "the floor"
				if on == "":
					stuck.append([mode, caved, way])
				told.append("%s%s%d %s by %s" % [mode[0], "C" if caved else "-", way, M.place, on])
	_line(stuck.is_empty(), "never stuck, the 12 pairings (mode, Caved, floors reached: where, and his way on): %s; stuck %s" % ["; ".join(told), stuck])
	# THE LAST GUARD: a town laid for a hero whose stairs have fallen and who has no floor 2: its stairs still lead down
	Save.restore_run(M, _older(true, 1, {"quest": "", "body": false}))
	await M.go_to("town", "gate")
	await _frames(4)
	_line(M.place == "town" and loot.stairs_caved and M.way_depth == 1 and not M._way.awake and _shown_open() and _step_open() and _banner().begins_with("Take the STAIRS down /"),
		"THE LAST GUARD: a town laid for a hero whose stairs have fallen and who has no floor 2 (the waypoint dark): the stairs shown open, the top step open, \"%s\"" % _banner())
	h.world = BESIDE
	await _frames(4)
	_line(_said(STAIRS_LINE) == 0, "and nothing said by them of the waypoint")
	h.world = TOP_STEP
	var down: bool = await _until(func() -> bool: return M.place == "floor1", 4.0)
	await M._wait(0.6)
	_line(down and _heap() and not M._caving and M.map.fits(h.world.x, h.world.y, h.RADIUS), "the top step takes him down: %s, the rubble lying, he clear of it" % M.place)

	# THE SWITCH OFF: the game as it was
	M.STAIRS_BLOCKED = false
	Save.restore_run(M, _older(true, 3, {"quest": "", "body": false}))
	await M.go_to("town", "way")
	await _frames(4)
	_line(not M.stairs_blocked_on() and M.place == "town" and _shown_open() and _step_open(), "THE SWITCH OFF, his stairs fallen and floor 3 reached: in town the stairs shown open, the top step open")
	_line(not _names().has("WAYPOINT") and _names().size() == 6, "no name over the waypoint: the six services' names only %s" % [_names()])
	_line(_banner().begins_with("Take the STAIRS down /") and M.welcome_line().begins_with("Welcome back. The gate leads to dungeon "), "the lesson and the welcome line as they were: \"%s\"; \"%s\"" % [_banner(), M.welcome_line()])
	h.world = BESIDE
	await _frames(4)
	_line(_said(STAIRS_LINE) == 0, "by the stairs: nothing said")
	h.world = TOP_STEP
	down = await _until(func() -> bool: return M.place == "floor1", 4.0)
	await M._wait(0.6)
	_line(down and _heap() and not M._caving, "the top step takes him down to %s again, the rubble lying, as it did" % M.place)
	# (a fall on floor 1 with no floor 2: he wakes in town, as he did)
	Save.restore_run(M, _older(true, 1, {"quest": "", "body": false}))
	M.entry = Save.run_of(M).duplicate(true)
	M.fall_lost = M.losses()
	M.fall_below = M.wakes_below()
	var d: Dictionary = M.death_info()
	_line(not M.wakes_below() and d["line"] == "You wake in town." and d["button"] == "Back to town" and M.open_at() == ["town", "start"],
		"a fall on floor 1 before floor 2: \"%s\", \"%s\"; and the game would open in %s" % [d["line"], d["button"], M.open_at()[0]])
	M.fall_lost = {}
	M.fall_below = false
	# (an older save with nothing of the stairs and floor 3 reached: its stairs whole, as it was read before)
	Save.restore_run(M, _older(null, 3))
	_line(not loot.stairs_caved, "an older save with no `caved` and floor 3 reached: read with his stairs whole, as before (%s)" % loot.stairs_caved)
	# (and for real: his stairs fallen and no floor 2, the game begun again: in town)
	_again(_older(true, 1, {"quest": "", "body": false}))


# ---- 13: THE SWITCH OFF, THE GAME BEGUN AGAIN ----
func _off_opened() -> void:
	await _frames(3)
	_line(not M.stairs_blocked_on() and M.place == "town" and M.loot.stairs_caved and M.way_depth == 1 and _shown_open() and _step_open(),
		"THE SWITCH OFF, his stairs fallen and no floor 2, the game begun again: in %s, the stairs leading down, as it did" % M.place)
	M._resume()
	await _frames(3)
	_line(_last() == "Welcome back. The gate leads to dungeon 1.", "CONTINUE: \"%s\"" % _last())
	_end()
