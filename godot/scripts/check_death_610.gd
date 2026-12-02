## THE CHECK OF A NORMAL HERO FALLEN ON FLOORS 6 TO 10, AS IN PLAY (--only=death610; main.gd _fallen, death_done, wake_save;
## save.gd; hero.gd _fall, dots). His words, 1 Dec 2026: “The game crashed when I died”: on a normal floor, on Normal, on floors 6
## to 10. The game saving and begun again from its save as he wakes, as in play (run it with a data folder of its own,
## `XDG_DATA_HOME=<a folder>`); its save deleted at the end.
##   On each of floors 6 to 10, as he came into it from his town (go_to), he falls in each of these ways: a monster's blow
##   (carrying runedust), poison ticking, burning ticking, a blow while a move of his is under way (his three moves pressed), and
##   three times as the monsters themselves kill him (packN: set among a monster with words, the nearest, one a third of the way
##   down the floor's list, one two thirds; his life 1 till they do, his moves pressed now and then).
##   Each time: he stays down, the screen comes up (YOU FELL, "Back to town"), the button is pressed, and the game is begun
##   again from the save made as he fell: he must wake in his town, up, Normal, with the line of what it cost. The monsters go on
##   about him all the while he lies there.
##   A crash shows as the run stopping (no DEATH610 sum at the end) or as SCRIPT ERROR lines in the log: read the log.
## `--floors=7,8` for some floors only; `--ways=blow,poison` for some ways only.
## A line a thing; then the sum, DEATH610.
extends RefCounted

const Save := preload("res://scripts/save.gd")

## (the case it is at, and whether he has fallen in it and the game been begun again: the game is begun again between them)
static var at := 0
static var woken := false
static var started := false
static var n := 0
static var bad: Array = []
static var cases: Array = []

var M
var h


static func make_cases(floors: String, ways: String) -> Array:
	var fs: Array = []
	for f in (floors if floors != "" else "6,7,8,9,10").split(","):
		fs.append(int(f))
	var ws: Array = Array((ways if ways != "" else "blow,poison,burn,move,pack0,pack1,pack2").split(","))
	var out: Array = []
	for f in fs:
		for w in ws:
			out.append([f, w])
	return out


## (main.gd, as the game begins: the first case's floor, a hero made for floor 6 as the level select makes one; later, the save)
static func first_floor() -> int:
	return int(cases[0][0]) if not cases.is_empty() else 6


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("DEATH610 %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _until(cond: Callable, secs: float) -> bool:
	var t := 0.0
	while t < secs:
		if cond.call():
			return true
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	return cond.call()


func _near_monster():
	var best = null
	var bd := INF
	if M._monsters == null:
		return null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			var d: float = m.world.distance_to(h.world)
			if d < bd:
				bd = d
				best = m
	return best


## A monster's blow that kills him, again each frame till one lands (none lands while a moment's shelter is on him: come
## into a floor, in the air of his Lunge), 3 s at most.
func _strike(m) -> void:
	for i in 90:
		if not h.alive:
			return
		h.hurt_by(h.max_life * 20.0, "phys", [], {}, m if m != null and is_instance_valid(m) else null)
		await M.get_tree().process_frame


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	if cases.is_empty():
		cases = make_cases(M._arg("floors"), M._arg("ways"))
	await M._wait(0.5)
	if woken:
		# (the game begun again from the save made as he fell)
		var c: Array = cases[at]
		var said: bool = M.loot.msgs.any(func(m): return str(m["text"]).begins_with("You wake in town."))
		_line(M.is_home(M.place) and h.alive and M.hero_mode == "normal" and said,
			"floor %d, %s: the game begun again from its save: in %s, up %s, Normal %s, told \"%s\"" % [c[0], c[1], M.place, h.alive, M.hero_mode == "normal",
			M.loot.msgs.back()["text"] if not M.loot.msgs.is_empty() else ""])
		# (what the game holds as he wakes, wake after wake: what Godot itself has taken, the pictures, its objects; a growth from
		# one wake to the next is held over from the game before)
		print("DEATH610 held as he wakes: %d MB, pictures %d MB, %d objects, %d nodes" % [OS.get_static_memory_usage() >> 20,
			int(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)) >> 20, int(Performance.get_monitor(Performance.OBJECT_COUNT)),
			int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))])
		woken = false
		at += 1
		if at >= cases.size():
			DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.PATH))
			print("DEATH610: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
			M.get_tree().quit()
			return
	var c2: Array = cases[at]
	var floor_n: int = c2[0]
	var way: String = c2[1]
	if M.place != "floor%d" % floor_n:
		# (from his town into the floor, as by its waypoint: the run as he came in kept, `entry`)
		M.go_to("floor%d" % floor_n, "start")
		await _until(func() -> bool: return M.place == "floor%d" % floor_n and not M._going, 30.0)
	await M._wait(1.0)
	h.unhurt = false
	var m = _near_monster()
	if way.begins_with("pack"):
		var live: Array = M._monsters.list.filter(func(x): return is_instance_valid(x) and not x.dead and not x.boss)
		var worded: Array = live.filter(func(x): return not (x.words as Array).is_empty())
		var pool: Array = worded if worded.size() >= 3 else live
		if not pool.is_empty():
			m = pool[mini(pool.size() - 1, int(way.substr(4)) * pool.size() / 3)]
	print("DEATH610 floor %d, %s: at %s, the monster %s" % [floor_n, way, h.world, (str(m.kind) + " " + str(m.world) + " " + str(m.words)) if m != null else "none"])
	if m != null:
		# (among them: next to it, so that the monsters go on about him as he lies there)
		h.world = m.world + Vector2(0.6, 0.0)
		m.wake_up()
		await M._wait(0.3)
	match way:
		"blow":
			if M.quest610 != null:
				M.quest610.dust = 3
			await _strike(m)
		"poison":
			h.poison_t = 4.0
			h.poison_dps = h.max_life * 20.0
		"burn":
			h.burn_t = 3.0
			h.burn_dps = h.max_life * 20.0
		"move":
			for act in ["attack", "whirl", "lunge"]:
				Input.action_press(act)
				await M.get_tree().process_frame
				await M.get_tree().process_frame
				Input.action_release(act)
				await M.get_tree().process_frame
			await _strike(m)
		_:
			# (the monsters kill him: his life 1 till they do; his moves pressed now and then, as a player fights back)
			var t := 0.0
			var i := 0
			while h.alive and t < 25.0:
				if h.life > 1.0:
					h.life = 1.0
				if i % 20 == 0:
					var act: String = ["attack", "whirl", "lunge"][(i / 20) % 3]
					Input.action_press(act)
					await M.get_tree().process_frame
					Input.action_release(act)
				await M.get_tree().process_frame
				t += 1.0 / 30.0
				i += 1
			print("DEATH610 floor %d, %s: %s after %.1f s" % [floor_n, way, "killed by the monsters" if not h.alive else "not killed: a blow given", t])
			if h.alive:
				# (the gear screen opened on him meanwhile (a word offered him: main.gd offer_word) holds the game, and nothing
				# can fell him under it in play: closed first, as he would)
				if M._inv != null and M._inv.visible:
					M._inv.toggle()
					await M.get_tree().process_frame
				await _strike(m)
	var fell: bool = await _until(func() -> bool: return not h.alive, 5.0)
	var up: bool = await _until(func() -> bool: return M._mini.open == "death", 6.0)
	var d: Dictionary = M.death_info()
	_line(fell and up and d["title"] == "YOU FELL" and d["button"] == "Back to town",
		"floor %d, %s: he falls (%s), the screen comes up (%s): %s, \"%s\", its button \"%s\"" % [floor_n, way, fell, up, d["title"], d["after"], d["button"]])
	if not (fell and up):
		# (what held the screen back: the game paused, and by what; between places; where he is)
		print("DEATH610 no screen: paused %s, panel \"%s\", gear screen %s, between places %s, in %s, fell for %.1f s, title %s, cards %s" % [
			M.get_tree().paused, M._mini.open, M._inv != null and M._inv.visible, M._going, M.place, M._fell_for, M._title != null, M._cards != null])
		print("DEATH610: %d checks, %d wrong%s (stopped: no screen)" % [n, bad.size() + 1, str(bad)])
		M.get_tree().quit()
		return
	await M._wait(0.5)
	woken = true
	if M._arg("tap") == "1":
		# (`--tap=1`: THE BUTTON TOUCHED BY A FINGER, as on his iPhone: a touch on it, which touch.gd hands on to the screen as a
		# mouse's press (minimap.gd _input, _press), the way the game is begun again on a phone; the button's middle, in the
		# screen's own pixels. Nothing of the game is touched after it: it is being begun again.)
		var r: Rect2 = M._mini._hits[0][0]
		var t := InputEventScreenTouch.new()
		t.index = 0
		t.pressed = true
		t.position = r.get_center() * 2.0 + M._mini.position
		print("DEATH610 floor %d, %s: the button touched at %s" % [floor_n, way, t.position])
		M.get_viewport().push_input(t, true)
		return
	M._mini._press("death")
