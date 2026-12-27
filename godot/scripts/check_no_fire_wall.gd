## THE FIRE WALL OUT OF THE STOKER'S LEVEL. His words, 27 Dec 2026: “Also, there's still a fire wall in the stokers level”. The hall that was the Chained One's and its gateway are gone
## from floor 3's four layings; the level's own wall stands there (portal_furnace.gd, src/art/iron_prison.ts `closed`).
##   `--only=nofirewall --portalrun=1 --shots=<dir>`, WS_LAYING=<one laying> (floor3v4, _n1, _n2, _n3); come to as the portal brings him there, level 3:
##   `--what=see`    the first room and the place of the wall, pictures and how bright they are; both maps in each
##   `--only=portalsave --what=fire_first`, then `fire_first_back`: SAVE AND EXIT where he comes out, and CONTINUE; `fire_hall` in the game as it was, then `fire_hall_back` in this
##                   one: a save from inside the hall that is gone (one XDG_DATA_HOME for the two of a pair)
##   `--what=foot`   from where he comes out to the Stoker on his own feet, nobody about: how often stuck; then shots, rolls and steps at the new wall (`--what=wall`: only those)
extends "res://scripts/check_portal_run.gd"


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("NOFIREWALL %02d %s: %s" % [n, "OK" if ok else "WRONG", what])
	return ok


func run(main, hero, _d: String) -> void:
	M = main
	h = hero
	if str(M._arg("what")).ends_with("_back"):
		await _back()
		print("NOFIREWALL DONE %d/%d" % [n - bad.size(), n])
		return
	await _come()
	match str(M._arg("what")):
		"foot", "wall": await _foot()
		"fire_first": await _first()
		"fire_end": await _end()
		"fire_hall": await _hall()
		_: await _see()
	print("NOFIREWALL DONE %s %d/%d%s" % [M.files_of(M.place), n - bad.size(), n, "" if bad.is_empty() else " (wrong: %s)" % str(bad)])


func _come() -> void:
	if str(M._arg("only")) == "portalsave":
		if M._touch != null:
			M._touch.on = false
		M._title_picked("warrior", "normal", "town")
		await M._wait(1.0)
	_put({"cls": M._arg("cls") if M._arg("cls") != "" else "ranger", "level": 3, "way": 3, "cleared": 2, "depth": 3, "oneLife": true, "ring": true, "asked": true})
	M.portal = {"level": 3, "card": "furnace", "deck": [], "last": "furnace"}
	M.loot.taught = true
	h.walked = 1000.0
	M._build("town", "start")
	M._arrived()
	await M._wait(0.3)
	M.go_warp("floor3")
	h.unhurt = true
	var t0 := Time.get_ticks_msec()
	while (M.place != "floor3" or M._going) and Time.get_ticks_msec() - t0 < 60000:
		await M.get_tree().process_frame


## Where the gateway was, and which way the room before it lies.
func _at() -> Dictionary:
	var F = load("res://scripts/portal_furnace.gd")
	return F.get("fire") if F.get("fire") is Dictionary else F.get("side")


func _nobody() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.take_off(m)
	if M._monsters.horde != null:
		M._monsters.horde.crowds = []


## The picture as it is, and how bright it is between the edges where the glass is (0 to 255).
func _bright(name: String) -> float:
	await M._snap("%s/%s.png" % [M._arg("shots"), name])
	var i := Image.load_from_file("%s/%s.png" % [M._arg("shots"), name])
	i.convert(Image.FORMAT_L8)
	i = i.get_region(Rect2i(i.get_width() * 14 / 100, i.get_height() * 22 / 100, i.get_width() * 72 / 100, i.get_height() * 60 / 100))
	var s := 0.0
	var d := i.get_data()
	for k in range(0, d.size(), 7):
		s += d[k]
	return s / (d.size() / 7.0)


func _see() -> void:
	var lay: String = M.files_of(M.place)
	_nobody()
	await M._wait(3.2)
	var W := _at()
	print("NOFIREWALL    %s: he comes out at %s; turned round: %s; the gateway was at %s" % [lay, h.world, PR.Furnace.turned, W["at"]])
	var a := await _bright("%s_start" % lay)
	await _maps("%s_start" % lay)
	h.world = M._free_near(W["at"] + W["way"] * 8.0)
	h._place()
	await M._wait(1.5)
	var b := await _bright("%s_wall" % lay)
	await _maps("%s_wall" % lay)
	print("NOFIREWALL    %s: bright: where he comes out %.1f, before the wall %.1f" % [lay, a, b])


func _maps(name: String) -> void:
	var mini = h.get_tree().root.find_children("*", "Control", true, false).filter(func(c): return c.get("plain") != null and c.has_method("toggle_map"))
	if mini.is_empty():
		return
	mini[0].plain.large = true
	await M._wait(0.6)
	await M._snap("%s/%s_map.png" % [M._arg("shots"), name])
	mini[0].plain.large = false
	await M._wait(0.4)


func _foot() -> void:
	var A = load("res://scripts/check_all_places.gd").new()
	A._m = M
	A._h = h
	_nobody()
	h.unhurt = true
	if str(M._arg("what")) != "wall":
		await A._on_foot(3, M.files_of(M.place))
	# --- the new wall: shots at it, steps at it, rolls at it, from the room before it
	var W := _at()
	var at: Vector2 = W["at"]
	var way: Vector2 = W["way"]
	var across := Vector2(way.y, way.x).abs()
	# (the room's own edge: where one can stand nearest to the old gateway)
	var edge := at
	while not M.map.walkable(floori(edge.x), floori(edge.y)):
		edge += way * 0.5
	var shots := 0
	var past := 0
	var gone := 0
	for k in range(-2, 3):
		for far in [2.0, 3.5, 5.0]:
			for turn in [-0.3, 0.0, 0.3]:
				var from: Vector2 = edge + way * far + across * float(k)
				if not M.map.fits(from.x, from.y, h.RADIUS):
					continue
				_stand_at(from, -way.rotated(turn))
				h.kit.shots.clear()
				h.kit.cd = [0.0, 0.0, 0.0]
				h.mana = 1e6
				h.kit._use_basic(from - way.rotated(turn) * 8.0)
				shots += 1
				var t := 0.0
				var beyond := false
				while t < 1.5 and not (t > 0.5 and h.kit.shots.is_empty()):
					await M.get_tree().process_frame
					t += M.get_process_delta_time()
					for q in h.kit.shots:
						if (Vector2(q["x"], q["y"]) - edge).dot(way) < -0.8:
							beyond = true
				past += 1 if beyond else 0
	for k in range(-1, 2):
		var from: Vector2 = edge + way * 2.0 + across * float(k)
		_stand_at(from, -way)
		h.kit.cd = [0.0, 0.0, 0.0]
		h.kit.charges = h.kit.max_charges.duplicate()
		h.kit._use_evasive(from - way * 6.0, -way)
		await M._wait(0.9)
		var t := 0.0
		while t < 1.2:
			_stick(-way)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		_stick(Vector2.ZERO)
		if (h.world - edge).dot(way) < -0.3 or not M.map.fits(h.world.x, h.world.y, h.RADIUS):
			gone += 1
	_line(shots > 20 and past == 0 and gone == 0, "at the new wall: %d shots, %d past it; 3 rolls and steps into it, %d past it; tiles that burn or bar: %d; %s" % [shots, past, gone, (M.map.doors[int(M.map.furnace["gate"])]["tiles"] as Array).size(), "no wall of fire drawn" if not "_wall_of_fire" in M.look.anew else "A WALL OF FIRE IS DRAWN"])
	_line(M.map.rooms.all(func(r): return str(r.get("kind", "")) != "boss"), "no hall behind it on the map")


func _stand_at(p: Vector2, face: Vector2) -> void:
	h.world = p
	h._turn(face.normalized())
	h._place()


## SAVE AND EXIT where he comes out, the app closed; CONTINUE in another start of it (`_back`).
func _first() -> void:
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	await C._go(1.0)
	await C._close()
	var k: Dictionary = C._run_kept().get("keep", {})
	_line(k.get("place") == "floor3", "saved in the first room at (%.1f, %.1f) on %s" % [float(k.get("x", 0)), float(k.get("y", 0)), k.get("place")])


## (in the game as it was: the Stoker down, the fire out, he walks into the hall and it is saved there)
func _hall() -> void:
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.kind == "stoker":
			h.world = M._free_near(m.world + Vector2(1.5, 0.5))
			h._place()
			m.waits = false
			m.wake_up()
			await C._go(1.0)
			m._die()
			await C._go(9.0)
	var W := _at()
	h.world = W["at"] - W["way"] * 8.0
	h._place()
	await C._go(1.0)
	await C._close()
	var k: Dictionary = C._run_kept().get("keep", {})
	_line(k.get("place") == "floor3" and M.map.fits(h.world.x, h.world.y, h.RADIUS), "in the old game: the Stoker down, he stands in the hall behind at (%.1f, %.1f), saved" % [float(k.get("x", 0)), float(k.get("y", 0))])


## (`--only=portalsave --what=fire_end`) The Stoker fought to his end, a while after it with the first room's floor and the wall looked at, and the portal home.
func _end() -> void:
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	var W := _at()
	var down: bool = await C._beat_boss()
	await C._go(9.0)
	var was: Vector2 = h.world
	var bars := 0
	for y in range(-6, 7):
		for x in range(-6, 7):
			var p: Vector2 = W["at"] + Vector2(x, y)
			if (p - W["at"]).dot(W["way"]) <= 2.0 and M.map.walkable(floori(p.x), floori(p.y)):
				bars += 1
	h.world = M._free_near(W["at"] + W["way"] * 8.0)
	h._place()
	C._tidy()
	await C._go(4.0)
	C._tidy()
	await C._go(0.5)
	await M._snap("%s/after_him_%s.png" % [M._arg("shots"), M.files_of(M.place)])
	h.world = was
	h._place()
	var home: bool = await C._walk_home()
	_line(down and home and bars == 0, "the Stoker down (%s); nothing opened where the gateway was (%d tiles to walk on); home by the portal (%s), at %s, level %d next" % [down, bars, home, M.place, PR.level(M)])


## A save opened: from the first room, or from inside the hall that is gone.
func _back() -> void:
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	if M._touch != null:
		M._touch.on = false
	var k: Dictionary = C._run_kept().get("keep", {})
	M._resume()
	await C._go(1.0)
	h.unhurt = true
	var free: bool = M.map.fits(h.world.x, h.world.y, h.RADIUS)
	var from: Vector2 = h.world
	var way: bool = M.home_way != null and M.home_way.open()
	var road: Array = []
	if M.home_way != null and M.home_way.at != Vector2.INF:
		var A = load("res://scripts/check_all_places.gd").new()
		A._m = M
		A._h = h
		road = A._way(h.world, M.home_way.at)
	await M._snap("%s/%s.png" % [M._arg("shots"), M._arg("what")])
	print("NOFIREWALL    opened: %s laid as %s (saved on %s), he at %s; its foes %d; the way home %s" % [M.place, M.files_of(M.place), k.get("place"), h.world, M._monsters.list.size() if M._monsters != null else -1, M.home_way.state if M.home_way != null else "none"])
	var was := Vector2(float(k.get("x", 0)), float(k.get("y", 0)))
	if str(M._arg("what")) == "fire_first_back":
		_line(M.place == "floor3" and free and from.distance_to(was) < 1.0, "opened again in the first room: %.2f tiles from where he was, on ground he can stand on (%s)" % [from.distance_to(was), free])
		return
	# (the way is there on foot; its last stretch he walks)
	if road.size() > 12:
		h.world = road[road.size() - 10]
		h._place()
	var home: bool = await C._walk_home()
	_line(M.is_home(M.place) and free and not road.is_empty() and home, "a save of the old game, from inside the hall at %s: he stands at %s, on ground he can stand on (%s); the way home open (%s), %d tiles to it on foot; home: %s" % [was, from, free, way, road.size(), home])
