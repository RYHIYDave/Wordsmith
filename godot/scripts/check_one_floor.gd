## ONE FLOOR IS ONE RUN (one_floor.gd), its films and its check.
## `--only=onefloorfilm --onefloor=1|2 --floor=N --shots=<dir>`: the floor's boss struck down by the hero at his side, the waypoint
## home come, walked onto, and town: some twelve seconds, with `--write-movie`. A line FILM START / END says the frames of it, so
## that what comes before is cut off.
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var dir := ""


func _boss():
	# (of the Millrace's pair the one that still stands)
	var fallen = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			if not m.dead:
				return m
			fallen = m
	return fallen


## (filming: every frame kept, as the phone shows it: Godot's own film is the game's plain 960 by 540)
var _roll := -1


func _frame() -> float:
	await M.get_tree().process_frame
	if _roll >= 0:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/fr_%04d.jpg" % [dir, _roll], 0.93)
		_roll += 1
	return M.get_process_delta_time()


func film(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	DirAccess.make_dir_recursive_absolute(dir)
	var n := int(M._arg("floor"))
	var P = Profile.new()
	P.M = main
	P.h = hero
	P.kind = ""
	await P._trial("warrior", n)
	M.loot.quest_given = true
	var b = _boss()
	h.unhurt = true
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != b:
			M._monsters.list.erase(m)
			m.queue_free()
	h.world = M._free_near(b.world + Vector2(2.2, 2.2))
	if M.sight != null:
		M.sight.see_all()
	# (his entrance played out)
	var t := 0.0
	while t < 16.0 and (b.waits or b.state == "sleep" or (t < 6.0)):
		t += await _frame()
		h.life = h.max_life
	b.state = "sleep"
	# (floor 4: they have fought their way over before the wall that gives way, so that the film has it whole)
	if M.ways != null and is_instance_valid(M.ways) and M.ways.way_kind() == "cave":
		var c: Dictionary = M.ways._w["cave"]["spot"]
		var mid := Vector2(float(c["a"]) + 1.5, float(c["plane"])) if bool(c["alongX"]) else Vector2(float(c["plane"]), float(c["a"]) + 1.5)
		b.world = M._free_near(mid + (Vector2(-3.2, 5.2) if bool(c["alongX"]) else Vector2(5.2, -3.2)))
	h.world = M._free_near(b.world + Vector2(2.4, 1.0))
	h.face = (b.world - h.world).normalized()
	M._hud.floor_card = {}
	M._hud.card = {}
	t = 0.0
	while t < 0.6:
		t += await _frame()
		b.state = "sleep"
	print("FILM START ", Engine.get_frames_drawn())
	_roll = 0
	b.life = 1.0
	h.auto_attack = true
	M.loot.taught = true
	h.walked = 1000.0
	t = 0.0
	var struck := false
	var w = null
	while t < 16.0:
		var dt: float = await _frame()
		t += dt
		M.loot.offer = ""
		if not struck and t > 0.8:
			struck = true
			h.auto_attack = false
			if not b.dead:
				b.hurt(1e9)
		if M.home_way != null and is_instance_valid(M.home_way):
			w = M.home_way
			if w.state == "open" and w.t > (5.9 if w.mode == 2 else 1.6):
				_walk(w)
		if M.is_home(M.place):
			break
	print("ONEFLOOR FILM floor %d: %s after %.1f s" % [n, M.place, t])
	t = 0.0
	while t < 2.0:
		t += await _frame()
	_roll = -1
	print("FILM END ", Engine.get_frames_drawn())


var _path: Array = []
## Him walked to it as a thumb would walk him, round what is in the way.
func _walk(w) -> void:
	if w.state != "open":
		return
	h.scene_pace = 1.0
	var to: Vector2 = w.at
	if w._way == "stair":
		var s: Dictionary = M.map.stairs[M._stairs.opened]
		to = Vector2(float(s["x"]) + 0.3, float(s["y"]) + 0.62)
	if _path.is_empty():
		_path = _find(h.world, to)
		_path.append(to)
	while _path.size() > 1 and h.world.distance_to(_path[0]) < 0.45:
		_path.pop_front()
	var g: Vector2 = _path[0] - h.world
	h.auto_dir = Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized()


func _find(a: Vector2, b: Vector2) -> Array:
	var g := AStarGrid2D.new()
	g.region = Rect2i(0, 0, M.map.w, M.map.h)
	g.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	g.update()
	for y in M.map.h:
		for x in M.map.w:
			if not M.map.walkable(x, y):
				g.set_point_solid(Vector2i(x, y))
	var out: Array = []
	if M._stairs != null and M.home_way != null and M.home_way._way == "stair":
		# (the stairwell come at by its open end, over none of its kerbs)
		var s: Dictionary = M.map.stairs[M._stairs.opened]
		for x in range(0, 3):
			g.set_point_solid(Vector2i(int(s["x"]) + x, int(s["y"])))
			g.set_point_solid(Vector2i(int(s["x"]) + x, int(s["y"]) + 1))
		b = Vector2(float(s["x"]) - 0.6, float(s["y"]) + 0.62)
	for p in g.get_id_path(Vector2i(floori(a.x), floori(a.y)), Vector2i(floori(b.x), floori(b.y)), true):
		out.append(Vector2(p.x + 0.5, p.y + 0.5))
	if not out.is_empty():
		out.pop_front()
	return out


# --- THE CHECK ---
## `--only=onefloor --onefloor=1|2 [--floors=1,2,5,10,15,20,e] [--picks=2,6]`: from town, down by its own way to floor N, no
## waypoint there; its boss dead; the waypoint home come, walked onto; town (the camp, the Rim); its way down leads to N + 1. `e`:
## an endless level, its boss dead, home, the next level the way down. Then each floor of `picks` left halfway and picked up
## again: every thing kept held against what it was. `--onefloor=0`: the game as before: floor 2's stairwell leads down to 3, the
## waypoint at its start, nothing of a floor in the save. A line a thing; last, ONEFLOOR DONE.
## `--only=onefloor_write`, then `--only=onefloor_read`, the same `--onefloor`: the app closed and opened again.

const Save := preload("res://scripts/save.gd")
const Keep := preload("res://scripts/floor_keep.gd")
const OF := preload("res://scripts/one_floor.gd")

var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("ONEFLOOR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])
	return ok


func _run(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		t += await _frame()
		if is_instance_valid(h):
			h.life = h.max_life
		M.loot.offer = ""
		if M._inv != null and M._inv.visible:
			M._inv.visible = false
		if M.get_tree().paused:
			M.get_tree().paused = false
		if until.is_valid() and until.call():
			return true
	return not until.is_valid()


func _hero_for(f: int) -> void:
	M.endless = 0
	M.in_endless = false
	Save.restore_run(M, M.trial_run("warrior", f))
	M.loot.quest_given = true
	M.loot.taught = true
	M.loot.derive()
	h.walked = 1000.0
	h.unhurt = true
	h.life = h.max_life


func _bosses_fall() -> int:
	var k := 0
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.boss and not m.dead:
			k += 1
			m.waits = false
			m._die()
	M._monsters.boss_fell = true
	return k


## Home from the floor he is on: what stood wrong, or "".
func _home() -> String:
	var k := _bosses_fall()
	if k == 0:
		return "no boss"
	if not await _run(14.0, func(): return M.home_way != null and M.home_way.open()):
		return "no waypoint home (state '%s', way '%s')" % [M.home_way.state if M.home_way != null else "none", M.ways.state if M.ways != null else "-"]
	var w = M.home_way
	await _run(0.4)
	if not M.map.walkable(floori(w.at.x), floori(w.at.y)):
		return "the waypoint home at %s is not to be walked on" % w.at
	# (can he walk to it from where he stands?)
	h.scene_pace = 1.0
	_path = []
	var t := 0.0
	while t < 14.0 and is_instance_valid(w) and w.state == "open":
		_walk(w)
		t += await _frame()
		h.life = h.max_life
		M.loot.offer = ""
	if t >= 14.0:
		return "not walked onto: he at %s, it at %s" % [h.world, w.at]
	if not await _run(6.0, func(): return M.is_home(M.place)):
		return "not taken home (%s)" % M.place
	await _run(12.0 if int(M.last_floor) in [5, 10] else 0.6, func(): return not M._going and h.scene_pace == 0.0 and not h._riding)
	return "" if h.scene_pace == 0.0 and h.visible and h.ride_lift == 0.0 else "he is not his own again"


func _by_waypoint() -> void:
	h.world = M._way.at
	h._place()
	await _run(0.2)
	M._way.warp()
	await _run(1.0)


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	if OF.ONE_FLOOR == 0:
		await _as_before()
	else:
		var fl: String = M._arg("floors") if M._arg("floors") != "" else "1,2,5,10,15,20,e"
		for f in fl.split(",", false):
			if f == "none":
				continue
			if f == "e":
				await _endless()
			else:
				await _loop(int(f))
		var pk: String = M._arg("picks") if M._arg("picks") != "" else "2,6"
		for f in pk.split(",", false):
			if f != "none":
				_deep = f.begins_with("e")
				await _picked_up(int(f.trim_prefix("e")))
	print("ONEFLOOR DONE (onefloor %d): %d things, %d WRONG %s" % [OF.ONE_FLOOR, n, bad.size(), bad])


func _loop(f: int) -> void:
	_hero_for(f)
	if f == 5:
		M.loot.furnace = "done"
		M.loot.meld_ask = true
	if f >= 19:
		M.quest1620.bird = "mended"
	if f == 9:
		M.quest610.feather = "given"
	M._build(M.home_place(), "start")
	M._arrived()
	await _run(0.5)
	_line(M.way_down() == f, "from %s the way down leads to floor %d (%d)" % [M.place, f, M.way_down()])
	if f == 1:
		M.go_to("floor1", "stairs")
		await _run(2.5)
	else:
		_line(M._way != null and M._way.awake and M._way.target() == f, "the waypoint there: %s" % str(M._way.prompt()[0] if M._way != null else "none"))
		await _by_waypoint()
	_line(M.place == "floor%d" % f and M._way == null, "on %s; no waypoint at its start" % M.place)
	var carry := 0
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.has_meta("piece"):
			carry += 1
		elif is_instance_valid(m) and not m.boss:
			M._monsters.list.erase(m)
			m.queue_free()
	var b = _boss()
	h.world = M._free_near(b.world + Vector2(3, 3)) if b != null else h.world
	await _run(0.3)
	var why: String = await _home()
	_line(why == "", "floor %d, its boss dead: home, %s%s" % [f, M.place, "" if why == "" else ": " + why])
	if f == 20:
		_line(M.endless == 1 and M.place == "rim", "endless mode open, his town the Rim (%s, endless %d)" % [M.place, M.endless])
		await _run(1.0)
		if M.fanfare != null:
			M.fanfare.queue_free()
			M.fanfare = null
		if M.ending_card != null:
			M.ending_card.queue_free()
			M.ending_card = null
		M.get_tree().paused = false
		return
	_line(M.way_down() == f + 1, "the way down leads to floor %d (%d)" % [f + 1, M.way_down()])
	if f == 5:
		_line(M.way_depth == 5 and M.town.barred, "the gate down the mountain barred still, till the Meldstone is handed in")
		_line(OF.ONE_FLOOR == 2 or M.loot.cage_up, "home %s" % ("by the cage, its film with it" if M.loot.cage_up else "by the light"))
		_line(M.loot.morning, "the morning after floor 5; the Meldstone %s" % ("his" if M.loot.meld != "" else "NOT his"))
	if f == 9:
		_line(carry >= 2 and M.quest610.pieces == 7, "the ward-stone's carriers alive (%d) as the boss fell: the way home not held, all three pieces his (%d)" % [carry, M.quest610.taken()])
	if f == 10 or f == 15:
		_line(M.place == "camp", "his town the camp")
	# (the cage's film, the gate's drop, played out)
	await _run(12.0, func(): return not M._going and h.scene_pace == 0.0 and not h._riding)
	if M._way != null:
		_line(M._way.target() == f + 1, "its waypoint: %s" % str(M._way.prompt()[0]))
		if M._way.awake:
			await _by_waypoint()
			_line(M.place == "floor%d" % (f + 1), "down by it: %s" % M.place)
			if f == 5:
				_line(M.way_depth == 5 and M.way_down() == 6, "gone on without handing it in: the gate's scene waits for him still")


func _endless() -> void:
	_hero_for(20)
	M.loot.cleared = 20
	M.endless = 3
	M.endless_floor = M.endless_floor_for(3, 20)
	M._build(M.home_place(), "start")
	await _run(0.5)
	M.enter_endless()
	await _run(2.5)
	_line(M.in_endless and M._way == null, "Endless 3, on %s; no waypoint at its start" % M.place)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.list.erase(m)
			m.queue_free()
	var b = _boss()
	h.world = M._free_near(b.world + Vector2(3, 3))
	await _run(0.3)
	var why: String = await _home()
	_line(why == "" and M.endless == 4 and not M.in_endless and M.place == "rim", "its boss dead: home (%s), the next Endless %d, best %d %s" % [M.place, M.endless, M.best_endless, why])


## (the floor left halfway is an endless level: `--picks=e7`)
var _deep := false


func _sign() -> Array:
	var out: Array = []
	for q in Keep.laid:
		if is_instance_valid(q[1]) and not q[1].dead and not q[1].is_queued_for_deletion():
			out.append("%s %s %s %.0f" % [q[0], q[1].title, str(q[1].words), q[1].max_life])
	return out


## A floor part way done: a third of its foes dead, chests and doors open, barrels broken, loot lying, somewhere in its middle.
func _half(f: int) -> void:
	_hero_for(20 if _deep else f)
	if _deep:
		M.loot.cleared = 20
		M.endless = 5
		M.endless_floor = f
		M.in_endless = true
		M.dungeon_words = ["power"]
	M._build("floor%d" % f, "down")
	M._arrived()
	await _run(0.5)
	var k := 0
	var far: Vector2 = h.world
	for q in Keep.laid.duplicate():
		var m = q[1]
		if not is_instance_valid(m) or m.boss:
			continue
		k += 1
		if k % 3 == 0:
			if k > 30:
				far = m.world
			m._die()
	await _run(1.0)
	h.world = M._free_near(far)
	h._place()
	await _run(1.0)
	k = 0
	for p in M.map.props:
		if int(p.get("state", 1)) != 0:
			continue
		if p["kind"] == "chest" and k < 2:
			k += 1
			M.hero.props._open(p)
	M.hero.props.strike(h.world, 30.0)
	for d in M.map.doors:
		if d["kind"] == "worddoor" and int(d["want"]) == 0:
			M._doors.open_seal(d)
			break
	M.loot._gold(h.world + Vector2(4, 0), 77)
	M.loot._word(h.world + Vector2(0, 4), "swift", true)
	if M.quest610.holds != null:
		M.quest610.holds.st[0]["words"] = ["power"]
		M.quest610.holds.open_door(0)
		M.quest610.holds.st[0]["entered"] = true
		M.quest610.holds.st[0]["won"] = true
	await _run(1.5)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep":
			m.state = "sleep"
	h.life = h.max_life * 0.6
	M.loot.potions = 1


## What of two keeps is not the same ("" nothing).
func _apart(a: Dictionary, b: Dictionary) -> String:
	var out: Array = []
	for k in a:
		if k in ["entry"]:
			continue
		var x = JSON.parse_string(JSON.stringify(a[k]))
		var y = JSON.parse_string(JSON.stringify(b.get(k)))
		if k in ["x", "y"]:
			if absf(float(x) - float(y)) > 0.6:
				out.append("%s %s / %s" % [k, x, y])
		elif k == "seen":
			var m := 0
			var p: PackedByteArray = Marshalls.base64_to_raw(str(x)).decompress(M.map.w * M.map.h, FileAccess.COMPRESSION_DEFLATE)
			var q: PackedByteArray = Marshalls.base64_to_raw(str(y)).decompress(M.map.w * M.map.h, FileAccess.COMPRESSION_DEFLATE)
			for i in p.size():
				if p[i] == 1 and q[i] == 0:
					m += 1
			if m > 0:
				out.append("seen: %d tiles lost" % m)
		elif k == "foes":
			var fd := 0
			for i in mini(x.size(), y.size()):
				if x[i][0] != y[i][0] or x[i][1] != y[i][1] or (x[i].size() > 4 and (Vector2(x[i][2], x[i][3]).distance_to(Vector2(y[i][2], y[i][3])) > 0.6 or absf(x[i][4] - y[i][4]) > 0.02)):
					fd += 1
			if fd > 0 or x.size() != y.size():
				out.append("foes: %d of %d apart (%d)" % [fd, x.size(), y.size()])
		elif k == "drops":
			var c := func(l): return l.map(func(e): return "%s %s %s" % [e["k"], e.get("word", ""), e.get("amount", "")])
			var cx: Array = c.call(x)
			var cy: Array = c.call(y)
			cx.sort()
			cy.sort()
			if cx != cy:
				out.append("drops %s / %s" % [cx, cy])
		elif k == "doors":
			for i in x:
				if not y.has(i) and int(i) >= 0:
					out.append("door %s shut" % i)
		elif JSON.stringify(x) != JSON.stringify(y):
			out.append("%s: %s / %s" % [k, JSON.stringify(x).left(90), JSON.stringify(y).left(90)])
	return "; ".join(out)


func _picked_up(f: int) -> void:
	await _half(f)
	var was: Dictionary = Keep.of(M)
	var signs := _sign()
	var run: Dictionary = Save.run_of(M)
	run["keep"] = was
	var text := JSON.stringify(run)
	var laying := str(M.NewFloor.pick.get(M.place, M.place))
	var dead: int = was["foes"].filter(func(q): return int(q[1]) == 0).size()
	# (the app gone, and begun again: everything of the floor let go, the run read back)
	M._build("town", "start")
	await _run(0.3)
	var back: Dictionary = JSON.parse_string(text)
	Save.restore_run(M, back)
	var k: Dictionary = Keep.begin(M, back)
	if not _line(not k.is_empty(), "floor %d left halfway (%s; %d of %d foes dead; %d KB of save): it opens on it" % [f, laying, dead, was["foes"].size(), text.length() / 1024]):
		return
	M._build(str(k["place"]), "start")
	Keep.put_back(M, k)
	var now: Dictionary = Keep.of(M)
	var why := _apart(was, now)
	_line(M.NewFloor.pick.get(M.place, M.place) == laying and int(M.get_meta("keep_lost", 0)) == 0, "the same laying (%s), every foe found again" % str(M.NewFloor.pick.get(M.place, M.place)))
	_line(why == "", "all of it as he left it%s" % ("" if why == "" else ": " + why))
	var s2 := _sign()
	var other := 0
	for q in signs:
		if not s2.has(q):
			other += 1
	_line(other == 0 and s2.size() == signs.size(), "the living the same foes, their words and their life (%d of %d other)" % [other, signs.size()])
	await _run(2.0)
	var b = _boss()
	_line(b != null and not b.dead and is_equal_approx(b.life, b.max_life), "its boss alive, whole")
	# (and its boss dead, closed before he took the way home)
	h.world = M._free_near(b.world + Vector2(3, 3))
	_bosses_fall()
	await _run(14.0, func(): return M.home_way.open())
	var at: Vector2 = M.home_way.at
	run = Save.run_of(M)
	run["keep"] = Keep.of(M)
	back = JSON.parse_string(JSON.stringify(run))
	M._build("town", "start")
	await _run(0.3)
	Save.restore_run(M, back)
	k = Keep.begin(M, back)
	M._build(str(k["place"]), "start")
	Keep.put_back(M, k)
	await _run(0.5)
	_line(_boss() == null and M.home_way.open() and M.home_way.at.distance_to(at) < 0.1, "closed with its boss dead: the waypoint home there still (%s, %s)" % [M.home_way.at, at])
	h.world = M._free_near(M.home_way.at + Vector2(3, 3))
	_path = []
	h.scene_pace = 1.0
	var t := 0.0
	while t < 14.0 and M.home_way != null and M.home_way.state == "open":
		_walk(M.home_way)
		t += await _frame()
	await _run(4.0, func(): return M.is_home(M.place))
	# (from floor 19 the way leads on once the songbird is mended: main.gd way_down)
	if _deep:
		_line(M.place == "rim" and M.endless == 6, "and it takes him home: %s, the next Endless %d" % [M.place, M.endless])
		return
	var on: int = 19 if f == 19 and M.quest1620.bird != "mended" else f + 1
	_line(M.is_home(M.place) and M.way_down() == on, "and it takes him home: %s, the way down to %d" % [M.place, M.way_down()])


func _as_before() -> void:
	# (and any floors asked for: its own way out opens as its boss falls, as it did)
	for f in M._arg("floors").split(",", false):
		_hero_for(int(f))
		M._build("floor%s" % f, "down")
		M._arrived()
		await _run(0.5)
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss:
				M._monsters.list.erase(m)
				m.queue_free()
		h.world = M._free_near(_boss().world + Vector2(3, 3))
		_bosses_fall()
		var ok: bool = await _run(8.0, func(): return M.ways != null and M.ways.state == "open")
		_line(ok and M.home_way == null, "off: floor %s's own way out opens (%s)" % [f, M.ways.way_kind() if M.ways != null else "-"])
	_hero_for(2)
	M._build("floor2", "down")
	M._arrived()
	await _run(0.5)
	_line(M.home_way == null and M._way != null, "off: floor 2 with the waypoint at its start, no waypoint home")
	_line(Keep.of(M).is_empty(), "off: nothing of the floor in the save")
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.list.erase(m)
			m.queue_free()
	h.world = M._free_near(_boss().world + Vector2(3, 3))
	_bosses_fall()
	await _run(5.0, func(): return M._stairs.t >= M._stairs.STAIR_OPENING)
	var s: Dictionary = M.map.stairs[M._stairs.opened]
	h.world = Vector2(float(s["x"]) + 0.4, float(s["y"]) + 0.6)
	await _run(4.0, func(): return M.place == "floor3")
	_line(M.place == "floor3" and M._way != null, "off: its stairwell leads down to %s" % M.place)


# --- the app closed and opened again

func write(main, hero, _d: String) -> void:
	M = main
	h = hero
	await _half(4)
	M.saving = true
	h.life = h.max_life * 0.6
	var ok: bool = Save.write(M)
	print("ONEFLOOR WRITTEN %s: %s at (%.2f, %.2f), %d of its foes dead, life %.0f" % [ok, M.place, h.world.x, h.world.y, Keep.of(M)["foes"].filter(func(q): return int(q[1]) == 0).size(), h.life])


func read(main, hero, d: String) -> void:
	M = main
	h = hero
	var k: Dictionary = Save.read().get("run", {}).get("keep", {})
	print("ONEFLOOR READ: opened on %s at (%.2f, %.2f), saved at (%.2f, %.2f), life %.0f" % [M.place, h.world.x, h.world.y, float(k.get("x", 0)), float(k.get("y", 0)), h.life])
	_line(M.place == "floor4" and h.world.distance_to(Vector2(float(k["x"]), float(k["y"]))) < 0.7, "he stands where he stood")
	var why := _apart(k, Keep.of(M))
	_line(why == "", "the floor as he left it %s" % why)
	_line(M.welcome_line() == "Welcome back. Your run goes on where you left the level.", M.welcome_line())
	if d != "" and DisplayServer.get_name() != "headless":
		await _run(1.0)
		await M._snap(d + "/picked_up.png")
	for p in [Save.PATH, Save.NEW, Save.BAK]:
		if FileAccess.file_exists(p):
			DirAccess.remove_absolute(p)
	print("ONEFLOOR DONE (read): %d things, %d WRONG %s" % [n, bad.size(), bad])


## `--only=onefloorstills --onefloor=1|2 --floors=3,5,...`: a picture of each floor's waypoint home, awake, he before it.
func stills(main, hero, d: String) -> void:
	M = main
	h = hero
	for f in M._arg("floors").split(",", false):
		_hero_for(int(f))
		M._build("floor%s" % f, "down")
		M._arrived()
		await _run(0.3)
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss:
				M._monsters.list.erase(m)
				m.queue_free()
		if M.sight != null:
			M.sight.see_all()
		h.world = M._free_near(_boss().world + Vector2(2, 2))
		_bosses_fall()
		var ok: bool = await _run(14.0, func(): return M.home_way.open())
		if ok:
			h.world = M._free_near(M.home_way.at + Vector2(3.0, 1.6))
		await _run(1.2)
		M._hud.floor_card = {}
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/still_%d_%02d.jpg" % [d, OF.ONE_FLOOR, int(f)], 0.9)
		print("ONEFLOOR STILL %s %s" % [f, M.home_way.at])


## `--only=onefloorin --onefloor=1|2 --floors=3,8`: the way in: down by the town's waypoint, the light closing behind him.
func way_in(main, hero, d: String) -> void:
	M = main
	h = hero
	for f in M._arg("floors").split(",", false):
		_hero_for(int(f))
		M._build(M.home_place(), "start")
		M._arrived()
		await _run(0.5)
		h.world = M._way.at
		h._place()
		await _run(0.2)
		M._way.warp()
		await _run(3.0, func(): return M.place == "floor%s" % f)
		M._hud.floor_card = {}
		for k in 4:
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_jpg("%s/in_%02d_%d.jpg" % [d, int(f), k], 0.92)
			await _run(0.3)
		print("ONEFLOOR IN %s" % M.place)
