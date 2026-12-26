## THE NECROMANCER DESIGNED NEW, IN THE RUNNING GAME (`--only=necrofilm --cls=necromancer --necronew=1 --shots=<dir>`; tools/necro_new_b_film.sh). The picture bare: no buttons, no names, no map.
## `--part=moves`: every one of her lists as the game plays it, one after another (with `--every=2 --near=1` a picture of each second one, close to her).
## `--part=page`: she stands with her dead round her, every way she can face: pictures, for the page. `--part=crowd`: the same in the thick of a crowd. `--floor=`, `--laying=`, `--spot=x,y`,
## `--spots=<n>`: places to choose from; `--kinds=a,b`: who comes. FILM <second> <what> is told on the log.
## `--part=film`: ALL SHE DOES, one run (tools/necro_new_b_film.sh with MOVIE=1): she comes alone; three foes, three blows, three get up as hers; they strike as she strikes; struck, she points, and they
## burst; the harvest goes out and comes back; out of whom it has felled the giant climbs.
extends "res://scripts/film_nun.gd"


## (for the page she stands in the middle of the picture, nobody comes, and her dead stand where they are put: [kind, along the picture, down it (tiles), the way he faces (degrees), how many
## went into him])
var _mid := false
var _alone := false
var _set: Array = []
func _still() -> void:
	super()
	if _falls_now:
		h.life = 0.0
	if _called_only:
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not foes_.has(m) and not m.dead:
				M._monsters.list.erase(m)
				m.queue_free()
	if _mid:
		h.lean = Vector2(float(M._arg("lx")), -20.0 + float(M._arg("ly")))
		h._cam.zoom = Vector2.ONE * (float(M._arg("zoom")) if M._arg("zoom") != "" else 1.0)
	if _alone:
		_gone_all()
	if _film_on:
		_lean += (_lean_to - _lean) * 0.055
		_zoom += (_zoom_to - _zoom) * 0.07
		h.lean = _lean
		h._cam.zoom = Vector2.ONE * _zoom
		if _aim != Vector2.INF:
			h.touch_aim = {0: _aim, 1: _aim}
		# (the picture bare: no life over anybody)
		for m in M._monsters.list:
			if is_instance_valid(m):
				m._bar = 0.0
	for i in _set.size():
		if i < h.kit.dead.size():
			var q: Array = _set[i]
			var d: Dictionary = h.kit.dead[i]
			var p: Vector2 = h.world + Vector2(float(q[1]) + float(q[2]), float(q[2]) - float(q[1])) * 0.7071
			d.merge({"x": p.x, "y": p.y, "was": p, "way": Vector2.from_angle(deg_to_rad(float(q[3]))), "stands_so": Vector2.from_angle(deg_to_rad(float(q[3]))), "slot": ["rib", "wall", "lance"].find(q[0]), "still": 9.0, "n": int(q[4]), "t": 1e6, "age": 9.0}, true)


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## So many of her dead, standing by her for good; `giant`: how many went into the one.
func _raise(n: int, giant := 0) -> void:
	h.kit.dead.clear()
	for i in n:
		h.kit.raise_at(h.world + h.kit.by_her(i, h.kit.most()))
		h.kit.dead[-1].merge({"t": 1e6, "age": 9.0, "slot": i}, true)
	if giant > 0:
		h.kit.raise_at(h.world)
		h.kit.dead[-1].merge({"t": 1e6, "age": 9.0, "slot": n, "n": giant}, true)


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	if M._arg("side") != "":
		side = Vector2.from_angle(deg_to_rad(float(M._arg("side"))))
	NewFloor.on = false
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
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
	who = "necromancer"
	await ready("necromancer", [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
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
	h._turn(Vector2(1.0, 0.0))
	_alone = M._arg("part") == "page"
	M.get_tree().process_frame.connect(_still)
	await M._wait(4.0)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	_black.visible = false
	match M._arg("part"):
		"page":
			await _page(false)
		"crowd":
			await _page(true)
		"moves":
			await _moves()
		"film":
			await _film()
	M.get_tree().process_frame.disconnect(_still)


## Where a crowd stands round her: [along the picture, down it], tiles.
const RING := [[-4.4, 0.9], [-3.5, 2.6], [-1.9, 3.7], [0.2, 4.1], [2.2, 3.5], [3.9, 2.2], [4.7, 0.3], [4.3, -1.8], [2.8, -3.2], [0.5, -3.6], [-1.8, -3.3], [-3.6, -1.9], [-6.2, 1.8], [-5.4, 3.9], [6.4, 1.4], [5.8, 3.4], [6.0, -1.0], [-6.0, -0.8], [3.2, 5.0], [-0.8, 5.4]]


func _page(crowd: bool) -> void:
	_mid = true
	print("OWN %s, looks at %s, %s" % [h.kit.own(), h.world, h.art.lists.keys()])
	_alone = not crowd
	h.scene_pace = 0.0001
	h.kit.dead.clear()
	if not h.has("ncgiant"):
		h.talents.append("ncgiant")
	# (degrees on the floor: 0 is down to the right in the picture, 45 straight down, 90 down to the left)
	_set = [["rib", -1.75, 0.35, 5, 1], ["wall", 1.9, 0.65, 0, 1], ["lance", -1.05, -0.85, 45, 1], ["rib", 3.0, -0.75, 45, 5]] if crowd else [["rib", -2.35, 0.4, 45, 1], ["wall", 2.0, 0.85, 0, 1], ["lance", -1.2, -0.95, 45, 1], ["rib", 4.05, -0.95, 45, 5]]
	for q in _set:
		h.kit.dead.append({"id": h.kit.dead.size() + 1, "x": h.world.x, "y": h.world.y, "t": 1e6, "st": "follow", "slot": 0, "age": 9.0, "n": 1})
	for k in 8:
		if M._arg("only8") != "" and str(k) not in M._arg("only8").split(","):
			continue
		h._turn(Vector2.RIGHT.rotated(k * PI / 4.0))
		await M._wait(0.8)
		if crowd:
			# (they come at her from all sides, each with ground round him; taken as they come)
			_gone_all()
			await M._wait(0.2)
			for q in RING:
				_call(h.world + Vector2(float(q[0]) + float(q[1]), float(q[1]) - float(q[0])) * 0.7071, 1.2)
				foes_[-1].max_life = 1.0e6
				foes_[-1].life = 1.0e6
				_ends[foes_[-1]] = [2.2, 1.2]
			await M._wait(float(M._arg("after")) if M._arg("after") != "" else 0.7)
		await _snap("%s_%d" % ["crowd" if crowd else "page", k])
		print("SHOWN %d %s side %d zoom %s" % [k, h.kit._shown, h._side, h._cam.zoom])
	h.scene_pace = 0.0


## Every one of her lists as the game plays it.
func _moves() -> void:
	_mid = true
	_called_only = true
	h.kit.dead.clear()
	who = "moves"
	var f0 := Engine.get_process_frames()
	var tell := func(w: String) -> void: print("FILM %.2f %s (picture %d) %s" % [(Engine.get_process_frames() - f0) / 30.0, w, _shots, h.kit._shown])
	var only: PackedStringArray = M._arg("lists").split(",") if M._arg("lists") != "" else PackedStringArray()
	var on := func(w: String) -> bool: return only.is_empty() or only.has(w)
	h._turn(side)
	if on.call("stand"):
		tell.call("stands")
		await _play(0.6)
		for n in ["stand2", "stand3"]:
			tell.call(n)
			h.kit._habit = {"t": h.kit._anim_t, "wait": 0.0, "n": n}
			await _play(2.0)
	if on.call("run"):
		for k in 4:
			var way := side.rotated(k * PI / 2.0)
			tell.call("glides %d" % k)
			await _play(0.7, func(_t: float) -> void: h.auto_dir = way)
		h.auto_dir = Vector2.ZERO
		await _play(0.2)
	if on.call("tap"):
		h._turn(side)
		_come([[1.9, 0.0, 1.4], [2.2, 34.0, 1.6], [2.2, -34.0, 1.6]], 0.5, 1.0e6)
		_raise(3)
		await _play(0.3)
		tell.call("three blows")
		h.kit.blow = -1
		await _play(2.5, func(t: float) -> void:
			h._turn(side)
			h.auto_attack = t < 1.75 and fmod(t, 0.2) < 0.1)
		h.auto_attack = false
		_gone_all()
	if on.call("hold"):
		_come([[4.0, 0.0, 3.6], [4.6, 16.0, 4.0]], 0.4, 1.0e6)
		_raise(3)
		await _play(0.3)
		tell.call("points")
		await _play(1.6, func(t: float) -> void: h.auto_whirl = t < 0.1)
		h.auto_whirl = false
		_gone_all()
	if on.call("roll"):
		tell.call("rolls")
		h.auto_roll = h.world - side * 3.0
		await _play(0.9)
	if on.call("big"):
		h._turn(side)
		_come([[4.0, 0.0, 3.6], [5.0, 12.0, 4.6]], 0.4, 1.0e6)
		_raise(5)
		await _play(0.2)
		tell.call("lifts the wheel")
		_clear_waits()
		h.aim_hold.start(side, "test")
		await _play(2.75, func(_t: float) -> void:
			if h.big.held():
				h.aim_hold.aim(side * 6.0, -1.0, 6.0))
		tell.call("lets it go, step %d" % h.big.steps)
		h.aim_hold.let_go()
		await _play(2.4)
		_gone_all()
	if on.call("struck"):
		for d in [1.0, -1.0]:
			h._turn(side)
			_come([[1.6, 0.0 if d > 0.0 else 180.0, 1.5]], 1.0, 1.0e6)
			await _play(0.2)
			tell.call("struck")
			h.unhurt = false
			h._invuln = 0.0
			h.hurt_by(h.max_life * 0.3, "phys", [], {"knock": 1.0}, foes_[0] if foes_.size() > 0 else null)
			h.unhurt = true
			await _play(0.7)
			_gone_all()
	for giant in [false, true]:
		if not on.call("giant" if giant else "dead"):
			continue
		# (her dead, made of whom she cuts down: they come up, run to her, strike as she strikes; sent, they leap and burst; one whose time is over falls in a heap)
		h.kit.dead.clear()
		h.talents.erase("ncgiant")
		if giant:
			h.talents.append("ncgiant")
		h._turn(side)
		_come([[2.0, 0.0, 1.5], [2.4, 34.0, 1.8], [2.4, -34.0, 1.8]], 0.5, 1.0)
		await _play(0.5)
		tell.call("cuts them down")
		h.kit.blow = -1
		h.auto_attack = true
		await _play(0.12)
		h.auto_attack = false
		await _play(1.9)
		_come([[4.0, 0.0, 2.6], [4.4, 24.0, 2.9], [4.4, -24.0, 2.9]], 0.5, 1.0e6)
		await _play(0.6)
		tell.call("they strike as she strikes")
		await _play(2.4, func(t: float) -> void: h.auto_attack = t < 1.4 and fmod(t, 0.2) < 0.1)
		h.auto_attack = false
		await _play(0.5)
		if not giant and not h.kit.dead.is_empty():
			tell.call("one's time is over")
			h.kit.dead[0]["t"] = 0.01
			await _play(0.7)
		tell.call("points")
		await _play(1.9, func(t: float) -> void: h.auto_whirl = t < 0.1)
		h.auto_whirl = false
		_gone_all()
		h.talents.erase("ncgiant")
	if on.call("fall"):
		tell.call("falls")
		_falls_now = true
		h.unhurt = false
		h._invuln = 0.0
		h.hurt_by(h.max_life * 50.0, "phys", [], {}, null)
		await _play(2.6)
	tell.call("end")


var _falls_now := false
## (nobody but whom the film has called: the floor's own stay away)
var _called_only := false


# --- THE FILM ---------------------------------------------------------------------------------------------------------------------------------------------------------
var _film_on := false
var _lean := Vector2.ZERO
var _lean_to := Vector2.ZERO
var _zoom := 1.0
var _zoom_to := 1.0
var _aim := Vector2.INF


## One who comes at her with a will of his own: `kind`, where (tiles from her place in the picture: along it, down it), so many of her blows before he falls.
func _one_comes(kind: String, at: Vector2, blows: float, pace := 0.0):
	var p: Vector2 = M._free_near(_mid_at + Vector2(at.x + at.y, at.y - at.x) * 0.7071)
	var m = M._monsters.call_up(kind, p, 900 + _n, (h.world - p).normalized())
	_n += 1
	if m == null:
		return null
	m.seen = true
	m.state = "chase"
	m.max_life = blows * h.avg_hit(0, 0.9)
	m.life = m.max_life
	if pace > 0.0:
		m.speed = pace
	foes_.append(m)
	return m


## (tiles in the picture's own ways: right, down)
static func _way(right: float, down: float) -> Vector2:
	return Vector2(right + down, down - right) * 0.7071


var _mid_at := Vector2.ZERO
func _left() -> Array:
	return foes_.filter(func(m): return is_instance_valid(m) and not m.dead)


func _film() -> void:
	_called_only = true
	_film_on = true
	who = "film"
	h.kit.dead.clear()
	h.kit._next = 2
	h.unhurt = true
	_mid_at = h.world
	var f0 := Engine.get_process_frames()
	var tell := func(w: String) -> void: print("FILM %.2f %s %s hers %d foes %d" % [(Engine.get_process_frames() - f0) / 30.0, w, h.kit._shown, h.kit.dead.size(), _left().size()])
	# (she comes in alone, gliding, near)
	h.world = _mid_at + _way(-6.4, -0.9)
	h._place()
	_zoom = 2.0
	_zoom_to = 2.0
	_lean = Vector2(60.0, -36.0)
	_lean_to = Vector2(60.0, -36.0)
	h._turn(_way(1.0, 0.14).normalized())
	tell.call("comes in")
	await _play(1.5, func(_t: float) -> void: h.auto_dir = _way(1.0, 0.16).normalized())
	_zoom_to = 1.0
	_lean_to = Vector2(120.0, 20.0)
	# (three, one after another, one blow each)
	var A = _one_comes("gardener", Vector2(5.4, 2.0), 0.3)
	var B = _one_comes("groom", Vector2(7.2, 3.4), 0.3)
	var C = _one_comes("pguard", Vector2(8.4, 1.4), 0.3)
	tell.call("they come")
	await _play(3.6, func(_t: float) -> void:
		var m = _nearest()
		if m == null:
			h.auto_dir = Vector2.ZERO
			return
		_aim = m.world
		var d: float = m.world.distance_to(h.world)
		h.auto_dir = (m.world - h.world).normalized() if d > 2.5 else Vector2.ZERO
		h.auto_attack = d < 2.35)
	h.auto_attack = false
	tell.call("three are hers")
	# (they climb out while she glides on round the place, and run after her)
	_aim = Vector2.INF
	_lean_to = Vector2(20.0, 20.0)
	await _play(0.95, func(_t: float) -> void: h.auto_dir = _way(-0.75, 0.55).normalized())
	# (from two sides, several at once)
	for q in [["groom", 5.6, 3.6], ["gardener", 6.6, 2.4], ["pguard", 7.4, 4.0], ["groom", -5.6, 3.4], ["gardener", -6.4, 4.6], ["pguard", 1.0, 6.2]]:
		_one_comes(q[0], Vector2(q[1], q[2]) + Vector2(-1.5, 0.0), 2.6 if q[0] != "pguard" else 4.0)
	tell.call("they strike as she strikes")
	await _play(4.4, func(t: float) -> void:
		var m = _nearest()
		if m == null:
			h.auto_dir = Vector2.ZERO
			return
		_aim = m.world
		var d: float = m.world.distance_to(h.world)
		# (she is never still: on to the next, or round him)
		h.auto_dir = (m.world - h.world).normalized() if d > 2.3 else (m.world - h.world).normalized().orthogonal() * (0.0 if t < 0.2 else 0.7)
		h.auto_attack = d < 2.6)
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO
	tell.call("struck")
	# (one gets through to her; her skull is knocked askew; she sets it straight)
	var by = _nearest()
	h.unhurt = false
	h._invuln = 0.0
	h.hurt_by(h.max_life * 0.2, "phys", [], {"knock": 1.0}, by)
	h.unhurt = true
	for q in [["pguard", 6.4, -0.6], ["groom", 6.9, 0.6], ["gardener", 7.4, -0.2], ["groom", 7.8, 1.2], ["pguard", 8.2, 0.4]]:
		_one_comes(q[0], _from_her(Vector2(q[1], q[2])), 1.1, 1.7)
	await _play(0.45)
	tell.call("points")
	_lean_to = Vector2(170.0, 0.0)
	await _play(0.2, func(_t: float) -> void:
		var c := _heap()
		if c != Vector2.INF:
			_aim = c
			h._turn((c - h.world).normalized())
		h.auto_whirl = true)
	h.auto_whirl = false
	await _play(1.7)
	tell.call("others get up")
	_aim = Vector2.INF
	_lean_to = Vector2(40.0, 0.0)
	h.auto_roll = h.world + _way(-3.0, -0.3)
	await _play(0.55)
	await _play(0.7, func(_t: float) -> void: h.auto_dir = _way(-1.0, 0.25).normalized())
	h.auto_dir = Vector2.ZERO
	# (the harvest: a whole front of them)
	var east := _way(1.0, 0.0)
	h._turn(east)
	for i in 11:
		_one_comes(["pguard", "groom", "gardener"][i % 3], _from_her(Vector2(8.6 + 1.05 * (i % 4) + 0.2 * (i % 3), -2.3 + 0.46 * i)), 3.2, 1.55)
	_clear_waits()
	_lean_to = Vector2(215.0, 6.0)
	tell.call("lifts the wheel")
	h.aim_hold.start(east, "test")
	await _play(2.62, func(_t: float) -> void:
		if h.big.held():
			h.aim_hold.aim(east * 7.0, -1.0, 7.0))
	tell.call("lets it go, step %d" % h.big.steps)
	# (from here on whoever falls goes into the one)
	h.talents.append("ncgiant")
	h.aim_hold.let_go()
	await _play(2.7)
	tell.call("it is back")
	_lean_to = Vector2(110.0, 8.0)
	await _play(0.5, func(_t: float) -> void: h.auto_dir = _way(1.0, 0.3).normalized())
	h.auto_dir = Vector2.ZERO
	h._turn(_way(0.25, 1.0).normalized())
	await _play(2.2)
	tell.call("end")
	h.aim_hold.clear()
	h.talents.erase("ncgiant")
	_film_on = false


func _from_her(v: Vector2) -> Vector2:
	var q: Vector2 = h.world - _mid_at
	return Vector2(q.x - q.y, q.x + q.y) * 0.7071 + v


## The middle of those who come together.
func _heap() -> Vector2:
	var c := Vector2.ZERO
	var n := 0
	for m in _left():
		if m.world.distance_to(h.world) > 3.4:
			c += m.world
			n += 1
	return c / n if n > 0 else Vector2.INF
