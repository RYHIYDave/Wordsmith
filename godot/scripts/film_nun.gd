## THE CLERIC, THE WARRIOR NUN, IN THE RUNNING GAME (`--only=nunfilm --shots=<dir>`, with --write-movie; tools/nun_film.sh makes it): 20 to 25 seconds, the picture bare (no buttons, no names,
## no map). She stands, seen from the front; three taps; the ward held under blows, those who strike it standing clear before it, and let go; Judgement charged and brought down among them; the
## roll; struck once. `--floor=floor13`; `--spot=x,y`; `--spots=<n>`: places to choose from; `--el=fire`: a word on her flail; `--arm=star`: another flail; `--kinds=a,b`; `--big=<kind>`;
## `--side=<degrees>`: whence they come; `--short=1`: taps and Judgement alone. FILM <second> <what> is told on the log.
extends "res://scripts/film_twelve.gd"

const NewFloor := preload("res://scripts/new_floor.gd")
const Hud_ := preload("res://scripts/hud.gd")
## How they stand: [how far, degrees from the way they come, how near they come].
const PAIRS := [[2.5, -14.0, 1.5], [3.0, 24.0, 1.6], [5.0, -20.0, 1.5], [5.5, 18.0, 1.6], [7.6, -10.0, 1.6], [8.2, 14.0, 1.7]]
const FAN := [[4.6, -60.0, 2.4], [5.4, -13.0, 2.95], [5.0, 12.0, 3.1], [4.6, 42.0, 2.7]]
const HEAP_ := [[6.0, 0.0, 5.7], [5.2, -15.0, 5.0], [5.2, 15.0, 5.0], [6.8, -13.0, 6.5], [6.9, 13.0, 6.6]]
var _held_blows := 0
var _ends := {}
var _black: ColorRect
## (the first two seconds: she alone, whole and near)
var _near_her := false


## They come from the lower right: she looks at them the way his page shows her.
func _init() -> void:
	super()
	side = Vector2(1.0, 0.0)


func _still() -> void:
	h.fx.floaters.clear()
	h.fx._text.visible = false
	h.fx.city3.marks.clear()
	h.life = h.max_life
	h.mana = h.max_mana
	M.loot.points = 0
	M.loot.level = 1
	M.loot.xp = 0.0
	h.lean = Vector2(90.0, 60.0) if not _near_her else Vector2(0.0, -30.0)
	h._cam.zoom = Vector2.ONE * (2.0 if _near_her else 1.0)
	h.bar_off = true
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120 and n != M._veil.get_parent():
			n.visible = false
	for n in ["_hud", "_mini", "_touch"]:
		var o = M.get(n)
		if o != null and is_instance_valid(o) and "visible" in o:
			o.visible = false
	var one = _nearest()
	h.touch_aim = {0: h.world + side * 3.0, 1: h.world + side * 3.0} if one == null or what == "ward" else {0: one.world, 1: one.world}
	for q in M.loot._drops:
		if is_instance_valid(q["node"]):
			q["node"].queue_free()
	M.loot._drops.clear()
	# (each stops at his own distance and stands there: never one heap)
	for m in _ends.keys():
		if not is_instance_valid(m) or m.dead:
			_ends.erase(m)
		elif m.world.distance_to(h.world) <= float(_ends[m][0]):
			m.speed = 0.0
		else:
			m.speed = _ends[m][1]


func _come(how: Array, pace: float, life := 1.0) -> void:
	for q in how:
		var n := foes_.size()
		_call(h.world + side.rotated(deg_to_rad(float(q[1]))) * float(q[0]), pace)
		if foes_.size() > n:
			var m = foes_[-1]
			m.max_life = life
			m.life = life
			_ends[m] = [float(q[2]), pace]


func _gone_all() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	_ends = {}


## What her pictures hold now, in MB: hers (every place's), the flail's in her hand, what she throws.
func _holds() -> String:
	var seen := {}
	var put := func(t, who_: String) -> void:
		if t != null and not seen.has(t.get_rid()):
			seen[t.get_rid()] = [who_, t.get_width() * t.get_height() * (1 if t.has_meta(&"ink_list") else 4) / 1048576.0]
	for a in h.arts.values():
		for x in [a, a.over]:
			if x != null:
				for t in x.sheets:
					put.call(t, "held")
				for t in x._ptex.values():
					put.call(t, "shown now")
	for q in h.kit.look._sheets.values():
		put.call(q, "thrown")
	var by := {}
	var all := 0.0
	for q in seen.values():
		by[q[0]] = snappedf(float(by.get(q[0], 0.0)) + q[1], 0.01)
		all += q[1]
	return "%.2f %s" % [all, by]


func _told(s: String, f0: int) -> void:
	print("HOLDS ", _holds())
	what = s
	print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])


func run(main, hero, d: String) -> void:
	# (THE CLERIC DRAWN LARGE beside today's: first/film_cleric.gd)
	if main._arg("firstfilm") == "1" and get_script().resource_path.ends_with("film_nun.gd"):
		await load("res://scripts/first/film_cleric.gd").new().run(main, hero, d)
		return
	await start(main, hero, d)
	if M._arg("side") != "":
		side = Vector2.from_angle(deg_to_rad(float(M._arg("side"))))
	if M._arg("town") == "1":
		await _town(d)
		return
	# (the floor's first laying, each time the same)
	NewFloor.on = false
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor13", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	Hud_.filmed = true
	print("KINDS ", M._monsters._defs.keys())
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else [M._monsters._defs.keys()[0]]
	_gone_all()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	_black = ColorRect.new()
	_black.color = Color.BLACK
	_black.size = Vector2(4000, 4000)
	layer.add_child(_black)
	var room := _place()
	who = "cleric"
	await ready("cleric", [])
	if M._arg("arm") != "":
		# (which of the four her pictures show goes by the piece's own name and how rare it is)
		var it: Dictionary = M.loot.gear["mainhand"]
		it["base"] = {"star": "Steel Flail", "flanges": "War Flail"}.get(M._arg("arm"), "Iron Flail")
		it["rarity"] = 3 if M._arg("arm") == "bones" else 0
		M.loot.derive()
		h.dress(M.loot.gear["mainhand"])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	if M._arg("el") != "":
		for i in 3:
			h.loadout.front[i] = [M._arg("el")]
			h.loadout._r[i] = null
	h.talents_changed()
	h.arm()
	h.unhurt = true
	M._touch.set_process(false)
	if M._arg("spots") != "":
		M.get_tree().process_frame.connect(_still)
		_black.visible = false
		await _look_round(int(M._arg("spots")))
		return
	h.world = room
	h._place()
	h._turn(Vector2(1.0, 1.0).normalized())
	_near_her = M._arg("short") != "1"
	M.get_tree().process_frame.connect(_still)
	print("FIRE ", h.kit.fire_of())
	await M._wait(4.0)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	var f0 := Engine.get_process_frames()
	h.sfx.told = []
	_black.visible = false
	var short: bool = M._arg("short") == "1"

	_told("stands, from the front", f0)
	await _play(0.4 if short else 2.6)

	_near_her = false
	h._turn(side)
	_told("taps", f0)
	_come(PAIRS, 2.0)
	await _play(0.5)
	await _play(3.3, func(t: float) -> void:
		# (pressed again and again, as a thumb does: the three blows one after another)
		if t < 2.9 and h._act == "":
			_to_near()
		h.auto_attack = t > 0.1 and t < 2.9 and fmod(t, 0.2) < 0.1)
	h.auto_attack = false
	_gone_all()
	h._turn(side)

	if not short:
		_told("ward", f0)
		_come(FAN, 3.0, 1.0e6)
		h.unhurt = false
		_held_blows = 0
		h.kit.hold_auto = true
		await _play(3.0, func(t: float) -> void:
			h.auto_whirl = t < 0.2
			h._turn(side)
			# (a blow every half second, a fifth of what the ward takes: it holds, cracked, till she lets it go)
			if t > 0.95 + _held_blows * 0.48 and _held_blows < 4:
				var m = foes_[[1, 2, 0, 3][_held_blows]] if foes_.size() > 3 else _nearest()
				_held_blows += 1
				if m != null and is_instance_valid(m) and h.kit.warding():
					h._invuln = 0.0
					h.hurt_by(h.kit.holds_most() * 0.19, "phys", [], {}, m)
			if t > 2.85:
				for m in foes_:
					if is_instance_valid(m) and not m.dead:
						m.life = 1.0)
		h.auto_whirl = false
		h.kit.hold_auto = false
		await _play(1.5)
		h.unhurt = true
		print("WARD left %d of %d" % [foes_.filter(func(m): return is_instance_valid(m) and not m.dead).size(), foes_.size()])
		_gone_all()
	_clear_waits()

	_told("judgement", f0)
	h._turn(side)
	_come(HEAP_.slice(1), 0.6)
	var big_ = M._monsters.call_up(M._arg("big"), M._free_near(h.world + side * 6.0), 990, -side) if M._arg("big") != "" else null
	if big_ != null:
		big_.seen = true
		big_.state = "chase"
		big_.max_life = 8.0 * h.avg_hit(2, 1.0)
		big_.life = big_.max_life
		big_._cd = 1e9
		foes_.append(big_)
		_ends[big_] = [9.0, 0.0]
	else:
		_come(HEAP_.slice(0, 1), 0.6)
	h.aim_hold.start(side, "test")
	await _play(0.05)
	await _play(2.55, func(_t: float) -> void:
		if h.big.held():
			var mid := _middle()
			if mid.distance_to(h.world) > 0.3:
				h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
	h.aim_hold.let_go()
	await _play(2.3)
	print("JUDGED left %d of %d" % [foes_.filter(func(m): return is_instance_valid(m) and not m.dead).size(), foes_.size()])
	print("HOLDS after judgement ", _holds())
	_clear_waits()

	if not short:
		_gone_all()
		_told("roll", f0)
		h.auto_roll = h.world + side * 2.0
		await _play(1.1)
		_clear_waits()
		_told("struck", f0)
		_come([[1.6, 0.0, 1.5]], 1.0, 1.0e6)
		await _play(0.35)
		h.unhurt = false
		h._invuln = 0.0
		h.hurt_by(h.max_life * 0.3, "phys", [], {"knock": 1.0}, foes_[0] if foes_.size() > 0 else null)
		h.unhurt = true
		await _play(0.9)
		_to_near()
		if foes_.size() > 0 and is_instance_valid(foes_[0]):
			foes_[0].life = 1.0
		h.kit.blow = 0
		await _play(2.3, func(t: float) -> void: h.auto_attack = t > 0.05 and t < 0.2)
	_told("end", f0)
	var heard_ := {}
	for q in h.sfx.told:
		heard_[q[2]] = int(heard_.get(q[2], 0)) + 1
	h.sfx.told = null
	print("SOUNDS %s" % JSON.stringify(heard_))
	h.aim_hold.clear()
	M.get_tree().process_frame.disconnect(_still)


## `--town=1`: she stands in town and walks through it, eight ways: pictures in <dir>.
func _town(d: String) -> void:
	who = "cleric"
	Hud_.filmed = true
	M.go_to("town", "start")
	await M._wait(2.0)
	await ready("cleric", [])
	var from: Vector2 = h.world
	for k in 8:
		h.world = from
		h._place()
		h._turn(Vector2.RIGHT.rotated(k * PI / 4.0))
		await M._wait(0.5)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/town_stand_%d.png" % [d, k])
		h.auto_dir = Vector2.RIGHT.rotated(k * PI / 4.0)
		await M._wait(0.5)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/town_walk_%d.png" % [d, k])
		print("TOWN %d %s, list %s, %s" % [k, h.world, h.kit._shown, _holds()])
		h.auto_dir = Vector2.ZERO
