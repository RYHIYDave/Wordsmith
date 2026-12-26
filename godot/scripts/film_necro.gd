## THE NECROMANCER DESIGNED NEW, IN THE RUNNING GAME (`--only=necrofilm --cls=necromancer --necronew=1 --shots=<dir>`; tools/necro_new_b_film.sh). The picture bare: no buttons, no names, no map.
## `--part=moves`: every one of her lists as the game plays it, one after another (with `--every=2 --near=1` a picture of each second one, close to her). `--arm=field|bone|grave`: with that scythe.
## `--part=page`: she stands with her dead round her, every way she can face: pictures, for the page. `--part=crowd`: the same in the thick of a crowd. `--floor=`, `--laying=`, `--spot=x,y`,
## `--spots=<n>`: places to choose from; `--kinds=a,b`: who comes. FILM <second> <what> is told on the log.
## `--apart=1`, with any part: how often two of her dead begin the same thing in one picture (never).
## `--part=family`: she and the five heroes made before her, each alone on an empty stage as the game draws him, a dot a point (tools/necro_new_b_lineup.py sets them side by side, enlarged).
## `--part=film`: ALL SHE DOES, one run (tools/necro_new_b_film.sh with MOVIE=1): she comes alone; three foes, three blows, three get up as hers; they strike as she strikes; struck, she points, and they
## burst; the harvest goes out and comes back; out of whom it has felled the giant climbs. `--part=horde`: all of her dead against a real horde (film_necro_court.gd). `--part=cult`: near, against the cult (film_necro_knights.gd).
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
	if _family_on:
		h.lean = Vector2(0.0, -20.0)
		h._cam.zoom = Vector2.ONE
	if _alone:
		_gone_all()
	if _film_on:
		_film_still()
	for i in _set.size():
		if i < h.kit.dead.size():
			var q: Array = _set[i]
			var d: Dictionary = h.kit.dead[i]
			var p: Vector2 = h.world + Vector2(float(q[1]) + float(q[2]), float(q[2]) - float(q[1])) * 0.7071
			d.merge({"x": p.x, "y": p.y, "was": p, "way": Vector2.from_angle(deg_to_rad(float(q[3]))), "stands_so": Vector2.from_angle(deg_to_rad(float(q[3]))), "slot": ["blade", "claws", "spear", "guard"].find(q[0]), "still": 9.0, "n": int(q[4]), "t": 1e6, "age": 9.0}, true)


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
	# (on the choice of heroes, in town, in the bag; before a boss)
	if main._arg("part") in ["places", "boss", "sums", "wayhome"]:
		await load("res://scripts/check_necro_new.gd").new().run(main, hero, d)
		return
	# (all of her dead against a real horde)
	if main._arg("part") == "horde" and not get_script().resource_path.ends_with("film_necro_court.gd"):
		await load("res://scripts/film_necro_court.gd").new().run(main, hero, d)
		return
	# (her knights against the cult)
	if main._arg("part") == "cult" and not get_script().resource_path.ends_with("film_necro_knights.gd"):
		await load("res://scripts/film_necro_knights.gd").new().run(main, hero, d)
		return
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
	if M._arg("arm") != "":
		preload("res://scripts/check_necro_new.gd").carry(M, h, M._arg("arm"))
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
	if M._arg("apart") == "1":
		M.get_tree().process_frame.connect(_apart)
	match M._arg("part"):
		"page":
			await _page(false)
		"crowd":
			await _page(true)
		"moves":
			await _moves()
		"film", "horde", "cult":
			await _film()
		"family":
			await _family()
	for w in _apart_n:
		print("APART %s: begun %d times, %d times two or more in the same picture" % [w, _apart_n[w][0], _apart_n[w][1]])
	M.get_tree().process_frame.disconnect(_still)


## `--apart=1`, with any part: counted from outside, picture by picture, whether two of her dead ever begin the same thing in one picture: a step, a blow, going down on their haunches, the leap,
## climbing out of the ground, falling to pieces, bursting. Told at the end (APART).
var _apart_was := {}
var _apart_n := {}
var _apart_plays := {}
func _apart() -> void:
	var D = h.kit.look._new_dead if h.kit.look != null else null
	if D == null:
		return
	var now := {}
	var began := {}
	var who_: Array = []
	for id in D.by:
		var s: Dictionary = D.by[id]
		if not s.has("seen") or s.has("told"):
			continue
		var n: String = s["seen"][0]
		var i: int = s["seen"][1]
		var goes: bool = n.ends_with("walk") or n.ends_with("run")
		var half: int = i * 2 / int(D.Sets.get_set("necromancer_anew_" + str(s["kind"])).lists[n]["n"]) if goes else -1
		var was: Array = _apart_was.get(s["body"], ["", 0, -1])
		now[s["body"]] = [n, i, half]
		var w := ""
		if goes:
			w = "step" if half != int(was[2]) else ""
		elif n.contains("strike"):
			w = "blow" if n != was[0] or i < int(was[1]) else ""
		elif n != was[0]:
			for q in ["stoop", "leap", "rise"]:
				w = q if n.ends_with(q) else w
		if w != "":
			began[w] = int(began.get(w, 0)) + 1
			who_.append([w, s["body"], was, now[s["body"]], snappedf(float(s.get("gait", 0.0)), 0.001), s.get("going", false), snappedf(float(s["hit"]), 0.01)])
	for w in began:
		if began[w] > 1:
			print("APART together %.2f %s" % [Engine.get_process_frames() / 30.0, who_.filter(func(q): return q[0] == w)])
	_apart_was = now
	var plays := {}
	for q in h.kit.look.plays:
		plays[q["id"]] = true
		if not _apart_plays.has(q["id"]):
			var w: String = "fall" if str(q["n"]).contains("_crumble") else "burst" if str(q["n"]).ends_with("_burst") else ""
			if w != "":
				began[w] = int(began.get(w, 0)) + 1
	_apart_plays = plays
	for w in began:
		var c: Array = _apart_n.get(w, [0, 0])
		_apart_n[w] = [c[0] + began[w], c[1] + (1 if began[w] > 1 else 0)]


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
	_set = [["blade", -1.75, 0.35, 5, 1], ["guard", 1.9, 0.65, 0, 1], ["spear", -1.05, -0.85, 45, 1], ["claws", -3.1, -0.5, 20, 1], ["blade", 3.2, -0.75, 45, 5]] if crowd else [["blade", -2.35, 0.4, 45, 1], ["guard", 2.0, 0.85, 0, 1], ["spear", -1.2, -0.95, 45, 1], ["claws", -3.7, -0.6, 45, 1], ["blade", 4.05, -0.95, 45, 5]]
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


## (`--few=1`: so many of them and no more, and none of her own at her blows, that her blade is seen)
func _few(how: Array) -> Array:
	return how if M._arg("few") == "" else how.slice(0, int(M._arg("few")))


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
		_come(_few([[1.9, 0.0, 1.4], [2.2, 34.0, 1.6], [2.2, -34.0, 1.6]]), 0.5, 1.0e6)
		_raise(3 if M._arg("few") == "" else 0)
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
		_come(_few([[4.0, 0.0, 3.6], [5.0, 12.0, 4.6]]), 0.4, 1.0e6)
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
	# (only when asked for: the giant drawn up her blade; once she lets go too early, and the last of him climbs out again)
	if only.has("giantbig"):
		h.first_levels = false
		h.talents.append_array(["ncgiant", "nclonger"])
		for k in 2:
			h._turn(side)
			h.kit.dead.clear()
			for i in 5:
				h.kit.raise_at(h.world + _way(-2.0, 0.2))
			await _play(1.9)
			tell.call("the giant goes up her blade" if k == 0 else "she lets go too early")
			_clear_waits()
			h.aim_hold.start(side, "test")
			await _play(2.7 if k == 0 else 0.98, func(_t: float) -> void:
				if h.big.held():
					h.aim_hold.aim(side * 6.0, -1.0, 6.0))
			h.aim_hold.let_go()
			await _play(2.4)
		h.talents.erase("ncgiant")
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
		# (they stay long enough to be sent: three seconds more, a talent of hers)
		if not h.has("nclonger"):
			h.talents.append("nclonger")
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
		if only.size() == 1:
			print("FROM %d" % Engine.get_process_frames())
			f0 = Engine.get_process_frames()
			await _play(0.8)
		tell.call("falls")
		_falls_now = true
		h.unhurt = false
		h._invuln = 0.0
		h.hurt_by(h.max_life * 50.0, "phys", [], {}, null)
		await _play(2.9)
	tell.call("end")


var _falls_now := false
## (nobody but whom the film has called: the floor's own stay away)
var _called_only := false


var _family_on := false
## Each of the six as the game draws him, and nothing else: <dir>/<who>_<front|back>.png, the ground let out.
func _family() -> void:
	_family_on = true
	_gone_all()
	M.get_viewport().transparent_bg = true
	for c in ["cannoneer", "gladiator", "cleric", "necromancer", "assassin", "spellslinger"]:
		await ready(c, [])
		M._kit_look()
		h.unhurt = true
		h.auto_dir = Vector2.ZERO
		h.scene_pace = 0.0001
		for q in [["front", Vector2(1.0, 0.0)], ["back", Vector2(0.0, -1.0)]]:
			h._turn(q[1])
			await M._wait(1.2)
			# (everything that is not he, up to the root of it all)
			var hid: Array = []
			var n: Node = h
			while n.get_parent() != null:
				for o in n.get_parent().get_children():
					if o != n and (o is CanvasItem or o is CanvasLayer) and o.visible:
						o.visible = false
						hid.append(o)
				n = n.get_parent()
			await M.get_tree().process_frame
			await _snap("%s_%s" % [c, q[0]])
			for o in hid:
				if is_instance_valid(o):
					o.visible = true
			print("SHOWN %s %s %s side %d" % [c, q[0], h.kit._shown, h._side])
		h.scene_pace = 0.0


# --- THE FILM ---------------------------------------------------------------------------------------------------------------------------------------------------------
var _film_on := false
var _lean := Vector2.ZERO
var _lean_to := Vector2.ZERO
var _zoom := 1.0
var _zoom_to := 1.0
var _aim := Vector2.INF
var _mid_at := Vector2.ZERO
## (who has set off at her: [his pace till he is so near, how near, his pace from there])
var _runs := {}
## (whose turn it is to fall: one blow, one of them; the others stand whatever strikes them)
var _turns: Array = []
var _one := 1.0


## The last thing of every picture, after everybody has done his: nobody's life is written over him.
class _Last extends Node:
	var F

	func _process(_dt: float) -> void:
		for m in F.M._monsters.list:
			if is_instance_valid(m):
				m._bar = 0.0


## Each picture of the film: her place in it, how near she is, and the picture bare.
func _film_still() -> void:
	_lean += (_lean_to - _lean) * 0.055
	_zoom += (_zoom_to - _zoom) * 0.07
	h.lean = _lean
	h._cam.zoom = Vector2.ONE * _zoom
	if _aim != Vector2.INF:
		h.touch_aim = {0: _aim, 1: _aim}
	# (no lane marked on the floor before an ordinary monster's blow; where her own throw will go not drawn)
	for q in M._perils.list:
		if str(q.get("a1", "")).ends_with(":warn"):
			q["act_id"] = ""
	if h.big != null:
		h.big.D["mark"] = ""
	for m in _runs.keys():
		if not is_instance_valid(m) or m.dead:
			_runs.erase(m)
		else:
			m.speed = _runs[m][0] if m.world.distance_to(h.world) > float(_runs[m][1]) else _runs[m][2]
	var first := true
	for m in _turns:
		if is_instance_valid(m) and not m.dead:
			m.max_life = 1.0e6
			m.life = 0.3 * _one if first else 1.0e6
			first = false


## One who stands in the garden from the first picture on, looking at her: `kind`, where (tiles from the middle of it in the picture: along it, down it), so many of her blows before he falls.
func _stands(kind: String, right: float, down: float, blows: float):
	var p: Vector2 = M._free_near(_mid_at + _way(right, down))
	var m = M._monsters.call_up(kind, p, 900 + _n, (h.world - p).normalized())
	_n += 1
	if m == null:
		return null
	m.seen = true
	m.state = "chase"
	m.waits = true
	m.max_life = blows * _one
	m.life = m.max_life
	m._cd = 1.0e9
	foes_.append(m)
	return m


## He sets off: he runs at her at the pace `run_`, and from `near` tiles off goes at `slow`. `strikes`: his own blow too, else he has only come so far.
func _sets_off(m, run_: float, near: float, slow: float, strikes := false) -> void:
	if m == null or not is_instance_valid(m) or m.dead:
		return
	m.waits = false
	_runs[m] = [run_, near, slow]
	if strikes:
		m._cd = 0.0


## (tiles in the picture's own ways: right, down)
static func _way(right: float, down: float) -> Vector2:
	return Vector2(right + down, down - right) * 0.7071


## She goes that way on the floor.
func _walk(w: Vector2) -> void:
	h.auto_dir = Iso.to_screen(w.x, w.y).normalized() if w.length() > 0.001 else Vector2.ZERO


func _left(whom: Array) -> Array:
	return whom.filter(func(m): return is_instance_valid(m) and not m.dead)


func _nearest_of(whom: Array):
	var best = null
	for m in _left(whom):
		if best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world):
			best = m
	return best


## She goes at `m` and strikes as soon as he is in her reach; in her blow she stands, so that it is seen whole.
func _at_him(m, reach := 1.95) -> void:
	if m == null or not is_instance_valid(m) or m.dead:
		_walk(Vector2.ZERO)
		return
	_aim = m.world
	var far: float = h.world.distance_to(m.world)
	if not h.kit.attack.is_empty():
		_walk(Vector2.ZERO)
		h.auto_attack = far < 2.7
	elif far > reach + 0.15:
		_walk(m.world - h.world)
	else:
		_walk(Vector2.ZERO)
		h.auto_attack = true


## (whether her wheel has been out at all)
var _was_out := false
func _t_since(kit) -> bool:
	_was_out = _was_out or not kit.wheels.is_empty()
	return _was_out


## `what_`, picture by picture, till `done` says so (`most_` seconds at the most).
func _till(most_: float, what_: Callable, done: Callable) -> void:
	var t := 0.0
	while t < most_ and not done.call():
		await _play(0.001, func(_x: float) -> void: what_.call(t))
		t += M.get_process_delta_time()


## Where she can stand, the giant at her side, and nothing lies behind their heads or stands before their feet: from `p0` between `lo` and `hi` (tiles in the picture's own ways), as near to
## `want` as may be.
func _free_lawn(p0: Vector2, lo: Vector2, hi: Vector2, want: Vector2) -> Vector2:
	var best := p0
	var least := INF
	var down := lo.y
	while down <= hi.y + 0.01:
		var right := lo.x
		while right <= hi.x + 0.01:
			var p := p0 + _way(right, down)
			var worth := absf(down - want.y) * 0.5 + absf(right - want.x) * 0.5
			for q in [p, p + _way(-2.45, -0.4)]:
				for m in foes_:
					if is_instance_valid(m) and m.dead:
						var w: Vector2 = m.world - q
						# (he lies from 45 dots above his place to 8 below it, 40 to either side; their skulls are 88 to 135 above their feet, 30 to either side)
						var o := Vector2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0 + 93.0)
						worth += 5.0 * clampf((82.0 - absf(o.x)) / 24.0, 0.0, 1.0) * clampf((56.0 - absf(o.y)) / 16.0, 0.0, 1.0)
				for k in 6:
					for e in [-0.7, 0.0, 0.7]:
						var g: Vector2 = q + _way(e, k * 0.5)
						if not h._clear(g.x, g.y):
							worth += 2.0
			if worth < least:
				least = worth
				best = p
				print("FREE LAWN %.1f to the right, %.1f down: worth %.2f" % [right, down, worth])
			right += 0.5
		down += 0.5
	return best



func _middle_of(whom: Array) -> Vector2:
	var c := Vector2.ZERO
	var L := _left(whom)
	for m in L:
		c += m.world
	return c / L.size() if not L.is_empty() else h.world + _way(4.0, 0.0)


func _film() -> void:
	_called_only = true
	who = "film"
	h.kit.dead.clear()
	h.kit._next = 4
	h.unhurt = true
	_mid_at = h.world
	_one = h.avg_hit(0, 0.9)
	var last_ := _Last.new()
	last_.F = self
	last_.process_priority = 4000
	M.add_child(last_)
	# (everybody of the film is in the garden before it begins)
	h.world = _mid_at + _way(-11.4, -3.2)
	h._place()
	# (the gardener last, whom her third blow throws far: beside one who climbs out his two blades would stand up behind the skull like a hare's ears)
	var A = _stands("groom", -2.4, 0.2, 0.3)
	var B = _stands("pguard", 0.7, 2.0, 0.3)
	var C = _stands("gardener", 3.0, -0.9, 0.3)
	_turns = [A, B, C]
	var W: Array = []
	for q in [["pguard", 9.4, 0.4], ["gardener", 8.4, 6.0], ["groom", 6.8, -5.4], ["groom", -9.6, -8.4], ["gardener", 9.6, -8.6]]:
		W.append(_stands(q[0], q[1], q[2], 1.75))
	var HEAP5: Array = []
	for q in [["groom", 10.6, 0.6], ["pguard", 11.4, -0.8], ["gardener", 11.5, 1.4], ["groom", 12.4, 0.2], ["pguard", 10.8, 2.6]]:
		HEAP5.append(_stands(q[0], q[1], q[2], 0.5))
	var FRONT: Array = []
	for q in [["gardener", 12.2, 2.4], ["pguard", 13.2, 0.8], ["groom", 12.0, 4.6], ["pguard", 13.6, 2.6], ["gardener", 13.2, 4.0], ["groom", 14.6, 3.4], ["pguard", 13.4, 5.4], ["gardener", 14.8, 1.6], ["groom", 15.9, 1.4], ["pguard", 15.4, 2.6], ["gardener", 15.0, 4.6]]:
		FRONT.append(_stands(q[0], q[1], q[2], 3.0))
	var Z: Array = [_stands("gardener", 9.4, 9.2, 0.8), null]
	_film_on = true
	_zoom = 2.0
	_zoom_to = 2.0
	_lean = Vector2(56.0, -34.0)
	_lean_to = _lean
	h._turn(_way(1.0, 0.25).normalized())
	_black.visible = true
	await M._wait(1.6)
	_black.visible = false
	h.sfx.told = []
	var f0 := Engine.get_process_frames()
	print("FROM %d" % f0)
	# (each take the same as the last)
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var c0: float = h.sfx._clock
	var tell := func(w: String) -> void: print("FILM %.2f %s %s hers %d foes %d at %s" % [(Engine.get_process_frames() - f0) / 30.0, w, h.kit._shown, h.kit.dead.size(), _left(foes_).size(), (h.world - _mid_at).snapped(Vector2(0.1, 0.1))])

	# SHE COMES IN, alone, gliding, near
	tell.call("comes in")
	await _play(1.5, func(_t: float) -> void: _walk(_way(1.0, 0.36)))
	# THREE BLOWS, three fall, one after another, and each gets up as hers, one of each kind
	tell.call("three blows")
	for i in 3:
		var m = _turns[i]
		_sets_off(m, 1.6, 2.4, 1.2)
		await _till(3.0, func(_t: float) -> void: _at_him(m), func() -> bool: return m.dead)
		tell.call("one is hers")
		_walk(Vector2.ZERO)
		# (she stands in the end of her blow till he is out of the ground; the first of them longest)
		await _play([0.72, 0.5, 0.35][i])
	_turns = []
	_zoom_to = 1.0
	_lean_to = Vector2(130.0, 10.0)
	for i in 3:
		_sets_off(W[i], [2.8, 3.4, 3.2][i], [2.1, 2.2, 2.3][i], 0.3)
	await _play(0.75)
	# THEY STRIKE AS SHE STRIKES: three from the right, two from behind her, from either side (none straight behind: he would stand on her head)
	tell.call("they strike as she strikes")
	# (one more, from outside the picture at the left)
	var S_ = _stands("pguard", -12.6, -3.2, 1.0e6)
	_sets_off(S_, 3.3, 4.7, 0.4)
	_zoom_to = 2.0
	_lean_to = Vector2(105.0, -20.0)
	_sets_off(W[3], 3.8, 2.8, 0.8)
	_sets_off(W[4], 3.8, 2.4, 0.8)
	await _till(6.0, func(_t: float) -> void: _at_him(_nearest_of(W)), func() -> bool: return _left(W).size() <= 2)
	# (the next are on their way meanwhile)
	for i in HEAP5.size():
		_sets_off(HEAP5[i], 3.0, 4.9 + 0.25 * i, 0.3)
	await _till(6.0, func(_t: float) -> void: _at_him(_nearest_of(W)), func() -> bool: return _left(W).is_empty())
	_walk(Vector2.ZERO)
	h.auto_attack = false
	await _play(0.4)
	# SHE POINTS: they run, leap and burst among them
	_lean_to = Vector2(125.0, -20.0)
	await _play(0.15, func(_t: float) -> void:
		_aim = _middle_of(HEAP5)
		h._turn((_aim - h.world).normalized()))
	tell.call("points")
	await _play(0.2, func(_t: float) -> void:
		_aim = _middle_of(HEAP5)
		h._turn((_aim - h.world).normalized())
		h.auto_whirl = true)
	h.auto_whirl = false
	for i in FRONT.size():
		_sets_off(FRONT[i], 2.0, 3.9 + 0.48 * i, 0.2)
	# STRUCK: she is alone now, and one gets through to her; her skull is knocked askew, she sets it straight; and he is hers
	tell.call("one gets through")
	S_.life = 0.6 * _one
	S_.dmg_min = h.max_life * 0.12
	S_.dmg_max = h.max_life * 0.12
	_sets_off(S_, 5.4, 2.3, 2.6)
	h.unhurt = false
	var blow_was = h.last_blow
	await _till(2.4, func(_t: float) -> void:
		# (his thrust, not his throw)
		if S_.world.distance_to(h.world) < 2.5:
			S_._cd = 0.0
		if S_.h2 != null and S_.h2.cds.size() > 2:
			S_.h2.cds[1] = 1.0e9
			S_.h2.cds[2] = 1.0e9
		if h.kit.attack.is_empty():
			_aim = S_.world
			h._turn((S_.world - h.world).normalized()), func() -> bool: return not is_same(h.last_blow, blow_was))
	h.unhurt = true
	tell.call("struck")
	await _play(0.42)
	await _till(2.0, func(_t: float) -> void: _at_him(S_), func() -> bool: return S_.dead)
	tell.call("he is hers too")
	_walk(Vector2.ZERO)
	h.auto_attack = false
	await _play(0.5)
	# she rolls clear, and on to where the lawn is free
	_aim = Vector2.INF
	var open := _free_lawn(h.world, Vector2(-5.0, -3.0), Vector2(3.0, 7.0), Vector2(-1.5, 3.0))
	h.auto_roll = open
	await _play(0.5)
	await _till(1.0, func(_t: float) -> void: _walk(open - h.world), func() -> bool: return h.world.distance_to(open) < 0.2)
	_walk(Vector2.ZERO)
	# THE HARVEST
	h._turn((_middle_of(FRONT) - h.world).normalized())
	_clear_waits()
	_lean_to = Vector2(160.0, -10.0)
	tell.call("lifts the wheel")
	h.aim_hold.start(_middle_of(FRONT) - h.world, "test")
	await _play(2.62, func(_t: float) -> void:
		if h.big.held():
			h.aim_hold.aim((_middle_of(FRONT) - h.world).normalized() * 7.0, -1.0, 7.0))
	tell.call("lets it go, step %d" % h.big.steps)
	# (from here on whoever falls goes into the one; his place is at the side of her where the lawn is free)
	h.talents.append("ncgiant")
	h.kit._next = h.kit.most() * 10 - 1
	h.aim_hold.let_go()
	Z[1] = _stands("pguard", -13.0, -1.0, 2.2)
	# HER HAND CLOSES ROUND THE SCYTHE; then the ground breaks beside her, and he climbs out toward us
	await _till(4.0, func(_t: float) -> void: pass, func() -> bool: return _t_since(h.kit) and h.kit.wheels.is_empty())
	tell.call("it is back; the giant")
	_zoom_to = 2.0
	_lean_to = Vector2(-52.0, -34.0)
	_sets_off(Z[0], 5.2, 1.9, 0.4)
	await _play(0.75)
	_sets_off(Z[1], 4.0, 2.4, 0.0)
	await _play(0.9)
	# she strikes on one side, he on the other
	tell.call("he stands")
	await _till(2.4, func(_t: float) -> void: h._turn((Z[0].world - h.world).normalized()), func() -> bool: return Z.all(func(m): return m.world.distance_to(h.world) < (2.4 if m == Z[0] else 4.6)))
	await _till(3.0, func(_t: float) -> void: _at_him(Z[0]), func() -> bool: return _left(Z).is_empty())
	_walk(Vector2.ZERO)
	h.auto_attack = false
	_aim = Vector2.INF
	tell.call("nobody is left")
	await _play(0.95)
	# (and on, toward us, he after her)
	_lean_to = Vector2(34.0, -40.0)
	var there := _free_lawn(h.world, Vector2(-1.0, 1.0), Vector2(3.0, 5.0), Vector2(0.6, 3.0))
	await _till(1.5, func(_t: float) -> void: _walk(there - h.world), func() -> bool: return h.world.distance_to(there) < 0.2)
	_walk(Vector2.ZERO)
	h._turn(_way(0.2, 1.0).normalized())
	await _play(1.5)
	_sounds(c0)
	tell.call("end")
	await _play(0.4)
	h.aim_hold.clear()
	_film_on = false


## Every sound of the film: <dir>/sounds.json {t, name, file, pitch, db, who}; how often each on the log.
func _sounds(from: float) -> void:
	var all: Array = []
	var by := {}
	for q in h.sfx.told:
		var n := str(q[1])
		var of_dead: bool = n.begins_with("nc_dead") or n in ["nc_sword", "nc_helm", "nc_heap", "nc_claw", "nc_spear"] or n.begins_with("nc_giant")
		all.append(JSON.stringify({"t": snappedf(float(q[0]) - from, 0.01), "name": n, "file": q[2], "pitch": q[4], "db": q[3], "who": "her dead" if of_dead else ("she" if n.begins_with("nc_") else "the game")}, "", false))
		by[q[2]] = int(by.get(q[2], 0)) + 1
	var f := FileAccess.open(dir + "/sounds.json", FileAccess.WRITE)
	f.store_string("[\n" + ",\n".join(all) + "\n]\n")
	f.close()
	print("SOUNDS %s" % JSON.stringify(by))
