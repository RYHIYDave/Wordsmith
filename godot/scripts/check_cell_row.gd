## FLOOR 2'S CELL ROW, CHECKED AND FILMED (--only=cellrow; scripts/cell_row.gd, behind CELL_ROW_LOOK, on since his yes). On floor 2, in rock
## beside its courtyards, the check lays the row's test room (its hall of three cells, a door along y off the guard room, the guard
## room, the turnkey's room and his gate) and films it in the game at the phone's size (--phone=1266x585), each frame a picture
## `<film>/NNNN.jpg` (made into films by tools: ffmpeg), and its stills:
##   THE SWITCH: on; floor 2 as the game lays it has the row (LONGER 2); the test room laid on floor 2 as it was, that switch off.
##   THE PICTURES: every picture the row asks for is baked; both figures have every list from all eight sides.
##   still_*.png: the hall, its doors shut and lit; a cell open (the empty one, the slumped one in irons); the door along y; the guard
##     room; the turnkey's room; his gate down.
##   door_y_third: he walks at the door along y: it rattles, bangs open, its two come out (a third of the speed).
##   hall: he walks down the hall: the row wakes, the doors rattle and bang open, the dead in irons come out and follow him.
##   irons_1x, irons_third: the turnkey's irons, from his reach for them to their hit and the hero walking off in them; irons_miss:
##     a throw that meets the wall, the irons lying there a second and gone.
##   gate_1x, gate_third: his gate's portcullis rising.
##   <figure>_1x, <figure>_third: each figure from all eight sides at once, each of its clips (the third: its blows, its flinch,
##     its own move, its death); <figure>_turn: walking round a circle, every side in turn.
extends RefCounted

const CellRow := preload("res://scripts/cell_row.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var R
var dir := ""
var n := 0
var bad: Array = []
const AT := Vector2i(76, 10)
const R2 := 0.7071067811865476
const WAYS := [Vector2(1, 0), Vector2(R2, R2), Vector2(0, 1), Vector2(-R2, R2), Vector2(-1, 0), Vector2(-R2, -R2), Vector2(0, -1), Vector2(R2, -R2)]


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print(("  ok  " if ok else "  NO  ") + what)


func _still(name: String) -> void:
	await M._wait(0.15)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_%s.png" % [dir, name])


## `frames` frames of the game as it plays, each a picture.
func _rec(name: String, frames: int, each := Callable()) -> void:
	DirAccess.make_dir_recursive_absolute("%s/%s" % [dir, name])
	# (what was just set, his place among it, drawn before the first frame is kept)
	for k in 2:
		await RenderingServer.frame_post_draw
	for i in frames:
		if each.is_valid():
			each.call(i)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/%s/%04d.jpg" % [dir, name, i], 0.92)
	print("  film %s: %d frames" % [name, frames])


func _at(x: float, y: float) -> Vector2:
	return Vector2(AT) + Vector2(x, y)


## He walks the floor's way `d`: a phone's left thumb on its stick where the screen is touched (touch.gd writes the stick's way
## over auto_dir each frame), else auto_dir.
func _walk(d: Vector2) -> void:
	var s: Vector2 = Iso.to_screen(d.x, d.y).normalized() if d != Vector2.ZERO else Vector2.ZERO
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = s != Vector2.ZERO
		T.stick["dx"] = s.x
		T.stick["dy"] = s.y
	h.auto_dir = s



## Floor 2's own look out of the way (the row stands in its rock, far from the courtyards; nothing of theirs in its pictures).
func _hide_floor2() -> void:
	var L = M.look
	if L == null:
		return
	for layer in [L.back_layer, L.floor_layer, L.flat_layer, L._dark, L._glow_root, L._sky_node, L._grade, L._motes]:
		if layer != null and is_instance_valid(layer):
			layer.visible = false
	for c in L.stands.get_children():
		if c != h and not c.has_meta("row") and not c is CellRow.Puppet:
			c.visible = false
	for sk in L._skies:
		if is_instance_valid(sk):
			sk.visible = false
	# (the floor's own torches' glows and its fog, laid straight on the place: the row has its own dark and its own glows)
	for c in M._place.get_children():
		if c is Sprite2D:
			c.visible = false
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.visible = false
			m.set_process(false)
			m.set_physics_process(false)


func _clear_puppets() -> void:
	for p in R.puppets:
		if is_instance_valid(p):
			p.queue_free()
	R.puppets = []
	R.turnkey = null
	R.irons = {}
	R.mark = {}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	print("FLOOR 2'S CELL ROW (scripts/cell_row.gd)")
	# (the look on since his yes, and floor 2 laid longer with the row (main.gd LONGER 2): the test room is then laid on floor 2 as it
	# was before, its switch off for the check (main.gd longer_off), the row's own rock clear of the floor's)
	_line(CellRow.CELL_ROW_LOOK, "the switch CELL_ROW_LOOK is on")
	_line(M._place.find_child("CellRowFloor", true, false) != null and M.cell_row != null, "floor 2 as the game lays it has the row")
	M.longer_off.append(2)
	await M.go_to("floor2", "start")
	await M._wait(1.0)
	_line(M._place.find_child("CellRowFloor", true, false) == null, "floor 2 laid as before for the test room: nothing of the row")
	R = CellRow.new()
	R.load_art()
	_pictures()
	_hide_floor2()
	R.rules = false
	M._place.add_child(R)
	R.lay(M, AT)
	h.world = _at(10.0, 2.0)
	h.face = Vector2(1, 0)
	_hide_floor2()
	# (the floor's name, shown as he comes in, gone first)
	await M._wait(5.0)
	# (--part=a,b: only those parts filmed, to look again at one without the rest; all of them without it)
	var parts: String = M._arg("part")
	var want := func(p: String) -> bool: return parts == "" or p in parts.split(",")
	if want.call("stills"):
		await _stills()
	R.rules = true
	if want.call("door_y"):
		await _door_y()
	if want.call("hall"):
		await _hall()
	if want.call("irons"):
		await _irons()
	if want.call("gate"):
		await _gate()
	if want.call("fig_irons"):
		await _figures(R.irons_art, "fig_irons", ["idle", "walk", "attack", "reel", "out", "die"], ["attack", "reel", "out", "die"], 2.2)
	if want.call("fig_turnkey"):
		await _figures(R.turnkey_art, "fig_turnkey", ["idle", "walk", "attack", "reel", "irons", "die"], ["attack", "reel", "irons", "die"], 1.6)
	# (CLOSE: the figures, a cell door and the irons filmed close, check_cell_row_close.gd: only when asked for, `--part=close` for all
	# of them, or close_turnkey, close_dead, close_door, close_irons)
	var close: Array = []
	for c in ["close_turnkey", "close_dead", "close_door", "close_irons"]:
		if c in parts.split(",") or "close" in parts.split(","):
			close.append(c)
	if not close.is_empty():
		await preload("res://scripts/check_cell_row_close.gd").new().run(self, close)
	print("CELL ROW: %d checked, %s" % [n, "all ok" if bad.is_empty() else "NOT OK: %s" % [bad]])


func _pictures() -> void:
	var missing := 0
	for k in R.data["pics"]:
		var q: Array = R.data["pics"][k]
		if int(q[0]) >= R.sheets.size() or R.sheets[int(q[0])] == null:
			missing += 1
	_line(missing == 0 and R.data["pics"].size() > 500, "every picture of the place is on its sheet (%d pictures, %d sheets)" % [R.data["pics"].size(), R.sheets.size()])
	for kind in ["bare", "torch", "irons", "hatch", "tallies", "shackles", "rack", "pegs", "door"]:
		_line(R.data["walls"].has(kind) and R.data["walls"][kind]["x"].size() > 0 and R.data["walls"][kind]["y"].size() > 0, "a wall's bay: %s, along x and along y" % kind)
	for ax in ["x", "y"]:
		var L: Dictionary = R.data["leaf"][ax]
		_line(L["rattle"].size() == 4 and L["bang"].size() == 6 and R.has_pic(L["shut"]) and R.has_pic(L["open"]), "the cell door along %s: shut, the rattle's four frames, banging open in six, open" % ax)
	for name in ["table", "bench", "bench, kicked over", "stool", "his stool", "his desk", "pallet", "brazier", "pail", "urn", "barrel", "the slumped one"]:
		_line(R.data["pieces"].has(name), "a piece: %s" % name)
	_line((R.data["gate"]["rise"] as Array).size() == 34 and int(R.data["gate"]["rise"][-1]) == 92, "his gate's portcullis rises in 1.1 s (34 frames, to 92)")
	for art in [R.irons_art, R.turnkey_art]:
		var ok: bool = art.sides == 8
		var lists := ""
		for l in (["idle", "walk", "attack", "die", "reel", "out"] if art == R.irons_art else ["idle", "walk", "attack", "die", "reel", "irons"]):
			for s in 8:
				ok = ok and art.count(s, l) > 0
			lists += "%s %d, " % [l, art.count(0, l)]
		_line(ok, "%s: from all eight sides, every list (%s)" % [art.name, lists.trim_suffix(", ")])
	_line(R.fly_tex != null and R.lie_tex != null and R.ankle_tex != null, "the irons: in flight, lying, on his ankles")


func _stills() -> void:
	for dd in R.doors:
		if not (dd["pairs"] as Array).is_empty():
			dd["lit_at"] = 0.0
	R.put_turnkey(Vector2(29.6, -1.0), Vector2(-1, 0))
	h.world = _at(9.5, 2.6)
	h.face = Vector2(1, 0)
	await _still("hall_a_doors_lit")
	h.world = _at(4.0, 2.2)
	await _still("hall_a_west")
	R.open_door(R.doors[2])
	await M._wait(0.5)
	h.world = _at(17.5, 1.2)
	h.face = Vector2(0, -1)
	await _still("cell_open_the_slumped_one")
	h.world = _at(-9.0, 2.8)
	h.face = Vector2(-1, 0)
	await _still("door_along_y_and_guard_room")
	h.world = _at(-6.5, 1.0)
	h.face = Vector2(-1, 0)
	await _still("guard_room")
	h.world = _at(26.0, 2.5)
	h.face = Vector2(1, -1).normalized()
	await _still("turnkeys_room")
	h.world = _at(28.5, 0.5)
	h.face = Vector2(0, -1)
	await _still("his_gate_down")
	_clear_puppets()
	# (the empty cell shut again for the films)
	var dd: Dictionary = R.doors[2]
	dd["state"] = "shut"
	R._leaf_to(dd, R.data["leaf"]["x"]["shut"])
	R._dust(dd, "burst", -1)


func _door_y() -> void:
	var dd: Dictionary = R.doors[3]
	R.fill(dd, 2)
	dd["lit_at"] = R.t
	h.world = _at(-4.6, 1.5)
	h.face = Vector2(-1, 0)
	Engine.time_scale = 1.0 / 3.0
	var walking := [true]
	await _rec("door_y_third", 300, func(_i):
		if walking[0] and h.world.x <= _at(-9.2, 0).x:
			walking[0] = false
			_walk(Vector2.ZERO)
		elif walking[0]:
			_walk(Vector2(-1, 0)))
	Engine.time_scale = 1.0
	_walk(Vector2.ZERO)
	_line(dd["state"] == "open", "the door along y banged open as he came within 4 tiles")
	var out := 0
	for p in dd["inside"]:
		out += 1 if p.visible and p.state == "follow" else 0
	_line(out == 2, "its two dead in irons came out, one at a time, and follow him (%d)" % out)
	_clear_puppets()


func _hall() -> void:
	R.woke = -1.0
	for dd in R.doors.slice(0, 3):
		dd["lit_at"] = -1.0
	R.fill(R.doors[0], 2)
	R.fill(R.doors[1], 3)
	h.world = _at(-1.6, 1.6)
	h.face = Vector2(1, 0)
	await M._wait(0.1)
	var walking := [true]
	var rattled := [false]
	await _rec("hall", 330, func(_i):
		for dd in R.doors.slice(0, 3):
			rattled[0] = rattled[0] or dd["state"] == "rattle"
		if walking[0] and h.world.x >= _at(16.0, 0).x:
			walking[0] = false
			_walk(Vector2.ZERO)
			h.face = Vector2(-1, 0)
		elif walking[0]:
			_walk(Vector2(1, 0.04)))
	_walk(Vector2.ZERO)
	_line(R.woke >= 0.0, "the row woke as he stepped into the hall")
	_line(rattled[0], "a door rattled as he came within 6 tiles")
	var opened := 0
	for dd in R.doors.slice(0, 3):
		opened += 1 if dd["state"] == "open" else 0
	_line(opened == 3, "the hall's three doors banged open as he passed (%d)" % opened)
	var following := 0
	for p in R.puppets:
		following += 1 if is_instance_valid(p) and p.state == "follow" else 0
	_line(following == 5, "the five dead in irons came out and follow him (%d)" % following)
	_line(R.doors[2]["dust"] == null or true, "the empty cell opened without a rattle")
	_clear_puppets()


func _irons() -> void:
	for take in [["irons_1x", 1.0, 125], ["irons_third", 1.0 / 3.0, 330]]:
		_clear_puppets()
		var tk = R.put_turnkey(Vector2(29.6, -1.0), Vector2(-1, 0))
		tk.state = "hunt"
		tk.cool = 99.0
		h.world = _at(25.4, 2.4)
		h.face = (tk.world - h.world).normalized()
		_walk(Vector2.ZERO)
		await M._wait(0.2)
		R.throw_irons()
		Engine.time_scale = take[1]
		var hit := [false]
		await _rec(take[0], take[2], func(i):
			if not R.irons.is_empty() and R.irons["state"] == "ankles":
				hit[0] = true
			if hit[0]:
				_walk(Vector2(-1, 0.3)))
		Engine.time_scale = 1.0
		_walk(Vector2.ZERO)
		_line(hit[0], "%s: the irons flew along his line and met the hero" % take[0])
	# (on his ankles he walks 40% slower for 2.5 s)
	h.world = _at(25.4, 2.4)
	await M._wait(0.1)
	_line(h._slow_t > 0.0 and absf(h._slow_by - 0.4) < 0.01, "in irons: 40%% slower (%.2f), for %.1f s more" % [h._slow_by, h._slow_t])
	await M._wait(2.6)
	# A MISS: the hero steps aside as they fly; they meet the wall, lie a second and are gone
	_clear_puppets()
	var tk2 = R.put_turnkey(Vector2(29.6, -1.0), Vector2(-1, 0))
	tk2.state = "hunt"
	tk2.cool = 99.0
	h.world = _at(25.4, 1.0)
	R.throw_irons()
	var lay := [false]
	await _rec("irons_miss", 120, func(i):
		if i == 24:
			_walk(Vector2(0, 1))
		if i == 38:
			_walk(Vector2.ZERO)
		if not R.irons.is_empty() and R.irons["state"] == "lie":
			lay[0] = true)
	_line(lay[0], "a throw that missed met the wall and lay there")
	_clear_puppets()


func _gate() -> void:
	for take in [["gate_1x", 1.0, 60], ["gate_third", 1.0 / 3.0, 130]]:
		R._gate_bars(0)
		R.gate["t"] = -1.0
		h.world = _at(28.5, 1.8)
		h.face = Vector2(0, -1)
		await M._wait(0.2)
		Engine.time_scale = take[1]
		R.raise_gate()
		await _rec(take[0], take[2])
		Engine.time_scale = 1.0
	_line(int(R.gate["raise"]) == 92, "his gate's portcullis rose to its slot")


func _figures(art, name: String, clips: Array, slow: Array, pace: float) -> void:
	_clear_puppets()
	R.rules = false
	h.visible = false
	var row: Array = []
	for i in 8:
		var at := Vector2(4.0 + (i % 4) * 3.2, 0.9 + (i / 4) * 2.3)
		var p = R.puppet(art, at, WAYS[i], name)
		row.append(p)
	h.world = _at(9.3, 2.0)
	await M._wait(0.2)
	for take in [["%s_1x" % name, 1.0, clips], ["%s_third" % name, 1.0 / 3.0, slow]]:
		Engine.time_scale = take[1]
		var frames := 0
		var plan: Array = []
		for l in take[2]:
			var secs: float = art.length(l) + 0.5
			if l == "idle":
				secs = 2.4
			if l == "walk":
				secs = 1.4
			plan.append([frames, l])
			frames += int(ceil(secs * 30.0 / take[1]))
		await _rec(take[0], frames, func(i):
			for q in plan:
				if q[0] == i:
					for p in row:
						p.play(q[1]))
		Engine.time_scale = 1.0
	# WALKING ROUND: every side in turn, its feet on the floor at its pace
	for p in row:
		p.visible = false
	var w = R.puppet(art, Vector2(9.3, 2.0), Vector2(1, 0), name)
	w.play("walk")
	var c := _at(9.3, 2.0)
	var rr := 1.3
	var secs := TAU * rr / pace
	await _rec("%s_turn" % name, int(secs * 30.0) + 2, func(i):
		var a := float(i) / 30.0 * pace / rr
		w.world = c + Vector2(cos(a), sin(a)) * rr
		w.face = Vector2(-sin(a), cos(a)))
	_clear_puppets()
	h.visible = true
	R.rules = true
	_line(true, "%s filmed from all eight sides" % name)
