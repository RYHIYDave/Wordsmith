## ONE HERO, ONE FILM (`--only=herofilm --cls=cannoneer|assassin|necromancer|tinkerer --shots=<dir>`, with --write-movie; tools/hero_film.sh makes it): 18 to 24 seconds, the picture bare. He stands,
## near and large, facing us; runs one round, so that all eight sides are seen; his three taps, his hold, the roll, one blow taken; the great move charged through all its steps and seen
## whole; he stands. Each hero's own part is `_<cls>()` below, all of it played by the game's own rules. `--floor=`, `--laying=`, `--spot=x,y`, `--way=<degrees>`, `--kinds=a,b`.
## `--spots=<n>`: places to choose from, a picture of each. FILM <second> <what>, and SOUNDS FROM <picture> on the log; every sound is written down in <dir>/heard.json (sfx_log.gd).
extends "res://scripts/film_two_holds.gd"

const Roller := preload("res://scripts/heroes/tinkerer_roller.gd")
const SfxLog := preload("res://scripts/sfx_log.gd")
var way := Vector2.ZERO
var ears
var f0 := 0
var _black: ColorRect
var _stops := {}
var _goals := {}
var _lean := Vector2(0.0, 30.0)
var _hurt := false
## Who else may strike him now (nobody, but for the one blow he takes).
var _striker = null
## (what each hero must have as the picture is made: called every frame)
var _keeps: Callable


func _told(s: String) -> void:
	print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])


func _still() -> void:
	_hurt = _hurt or h.life < h.max_life - 0.5
	super()
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120 and not (M._veil != null and n == M._veil.get_parent()):
			n.visible = false
	M.loot.points = 0
	M.loot.level = 10
	M.loot.xp = 0.0
	var dt: float = minf(0.05, M.get_process_delta_time())
	_lean = _lean.lerp(lean_, 1.0 - exp(-dt * 4.0))
	h.look_zoom_want = zoom
	h.lean = _lean
	# (each comes as near as he is told and stands there: never one heap)
	for m in _stops.keys():
		if not is_instance_valid(m) or m.dead:
			_stops.erase(m)
			continue
		m.speed = 0.0 if m.world.distance_to(h.world) <= float(_stops[m][0]) else float(_stops[m][1])
		if _goals.has(m):
			# (to a place of his own, not to the hero)
			m.speed = 0.0
			var to: Vector2 = (_goals[m] as Vector2) - m.world
			if to.length() > 0.05:
				m.world += to.normalized() * minf(to.length(), float(_stops[m][1]) * dt)
				m.speed = 0.001
		# (whoever is where he wants to be stands and looks at him: he does not walk on the spot)
		if m != _striker:
			m.def["ranged"] = m.speed <= 0.0
			m.def["keepMax"] = 99.0
		m._cd = 1e9 if m != _striker else m._cd
	if _keeps.is_valid():
		_keeps.call()


## `how`: each [tiles off, degrees from the way they come, how near he comes]. `life`: in his taps.
func _send(how: Array, pace: float, life := 0.0) -> void:
	for q in how:
		var had := foes_.size()
		_call(h.world + way.rotated(deg_to_rad(float(q[1]))) * float(q[0]), pace)
		if foes_.size() > had:
			var m = foes_[-1]
			m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * life)
			m.life = m.max_life
			_stops[m] = [float(q[2]), pace]


func _no_habit() -> void:
	if "_habit" in h.kit:
		super()


## Each of them who has none yet gets a place of his own to come to: [tiles, degrees] from the hero.
func _stand(spots: Array) -> void:
	for m in _living():
		if not _goals.has(m) and not spots.is_empty():
			var q: Array = spots.pop_front()
			_goals[m] = h.world + way.rotated(deg_to_rad(float(q[1]))) * float(q[0])


func _living() -> Array:
	return foes_.filter(func(m): return is_instance_valid(m) and not m.dead)


## Whoever still stands goes, the fallen lie.
func _off() -> void:
	for m in _living():
		M._monsters.list.erase(m)
		m.queue_free()
	foes_ = []


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.visit_keep = {"place": M._arg("floor"), "seed": 4242, "layout": M._arg("laying") if M._arg("laying") != "" else M._arg("floor")}
	M.go_to(M._arg("floor"), "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	print("LIVES HERE ", M._monsters.file_plain.keys() if M._monsters.file_plain is Dictionary else M._monsters._defs.keys())
	# (whoever the film asks for may come, not only who lives here)
	M._monsters.file_plain = null
	if M._arg("guests") != "":
		# (`--guests=floor2v3`: the kinds another floor's file knows, too: on the Cannoneer's page the dead come at him in the wet square)
		var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % M._arg("guests")))
		M._monsters._defs.merge(g["defs"])
	_kinds = Array(M._arg("kinds").split(","))
	_all_off()
	way = CORNER.rotated(deg_to_rad(float(M._arg("way") if M._arg("way") != "" else "-52")))
	side = way
	if M._arg("spots") != "":
		h.unhurt = true
		M.get_tree().process_frame.connect(_still)
		zoom = 1.0
		lean_ = Vector2.ZERO
		await _look_round(int(M._arg("spots")))
		return
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	_black = ColorRect.new()
	_black.color = Color.BLACK
	_black.size = Vector2(4000, 4000)
	layer.add_child(_black)
	who = M._arg("cls")
	await ready(who, [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	await M._wait(2.5)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	h.big.stop()
	if h.kit.has_method("_clear_own"):
		h.kit._clear_own()
	h.fx.kit.clear()
	h.fx.clear()
	h.talents = []
	h.talents_changed()
	h.arm()
	h.world = room
	h._place()
	M._touch.set_process(false)
	h.unhurt = true
	M.get_tree().process_frame.connect(_still)
	_no_habit()
	h._turn(US)
	print("SOUNDS FROM %d" % Engine.get_process_frames())
	ears = SfxLog.put_on(M, func() -> int: return Engine.get_process_frames())
	await M._wait(1.6)
	_no_habit()
	f0 = Engine.get_process_frames()
	print("FILM FROM %d" % f0)
	_black.visible = false
	if M._arg("scene") != "":
		await call("_" + who + "_" + M._arg("scene"))
		_told("ends")
		print("FILM TO %d" % Engine.get_process_frames())
		_black.visible = true
		ears.write(d + "/heard.json")
		M.get_tree().process_frame.disconnect(_still)
		return
	_told("stands")
	await _play(2.1)
	_told("run")
	zoom = 2.0
	lean_ = Vector2(0.0, 20.0)
	# (one round: the way he runs is the screen's; from toward us right round to it again)
	var first := {"on": false}
	await _play(2.1, func(t: float) -> void:
		h.auto_dir = Vector2.DOWN.rotated(-TAU * minf(1.0, t / 2.0))
		# (the first of them come running in from the picture's edge as he comes round)
		if t > 0.9 and not first["on"]:
			first["on"] = true
			call("_first_" + who))
	h.auto_dir = Vector2.ZERO
	await call("_" + who)
	print("NOTE foes %d" % _n)
	_told("ends")
	print("FILM TO %d" % Engine.get_process_frames())
	_black.visible = true
	ears.write(d + "/heard.json")
	M.get_tree().process_frame.disconnect(_still)


## Whoever still stands goes: one who should have fallen and did not, never seen (it is told on the log).
func _living_off() -> void:
	var on := _living()
	if not on.is_empty():
		print("NOTE %d still stood" % on.size())
	for m in on:
		M._monsters.list.erase(m)
		foes_.erase(m)
		m.queue_free()


## ONE BLOW TAKEN: one of `kind` runs up from `from` (tiles, degrees) and really strikes him; it throws him back a step, and his own picture of it is played out. He stands there to be answered.
func _one_blow(kind := "", from := [3.8, -30.0], pace := 4.2) -> void:
	var kinds := _kinds
	if kind != "":
		_kinds = [kind]
	_send([[from[0], from[1], 1.05]], pace, 1e6)
	_kinds = kinds
	if not foes_.is_empty():
		await _blow_of(foes_[-1])


func _blow_of(m) -> void:
	_stops[m] = [1.05, maxf(4.2, float(_stops[m][1]) if _stops.has(m) else 0.0)]
	_goals.erase(m)
	m.def["ranged"] = false
	_striker = m
	h.unhurt = false
	h._invuln = 0.0
	_hurt = false
	var t := 0.0
	while not _hurt and t < 2.6:
		await _play(0.001)
		t += M.get_process_delta_time()
		# (he strikes as soon as he is there)
		if is_instance_valid(m) and str(m.state) == "chase":
			m._cd = 0.0 if m.world.distance_to(h.world) < 1.5 else 1.0
		if is_instance_valid(m):
			h._turn((m.world - h.world).normalized())
	h.unhurt = true
	_striker = null
	print("NOTE struck %s after %.2f s by %s" % [_hurt, t, m.kind])
	_told("struck")
	# (he stands there, to be answered)
	_stops[m] = [99.0, 0.0]
	var way_: Vector2 = (h.world - m.world).normalized()
	h.knock(way_, 1.0)
	var n: Dictionary = h.art.lists.get("struck_f", {}) if "lists" in h.art else {}
	var long: float = float(n["n"]) / float(n["fps"]) if not n.is_empty() else 0.45
	# (the Tinkerer's own is among her painted moves: painted_moves.gd shows it by itself)
	await _play(long, func(u: float) -> void:
		if not n.is_empty():
			h.fling_pic = [46, clampf(u / long, 0.0, 0.999)])
	h.fling_pic = []
	_no_habit()


## The great move held for `secs`, put where `at` says (tiles), and let go.
func _great(secs: float, at: Callable) -> void:
	h.aim_hold.start(way, "test")
	await _play(secs, func(_t: float) -> void:
		if h.big.held():
			var to: Vector2 = at.call()
			if to.distance_to(h.world) > 0.3:
				h.aim_hold.aim(to - h.world, -1.0, to.distance_to(h.world)))
	h.aim_hold.let_go()


# =====================================================================================================================
## THE CANNONEER: three shots, one of them falls to each; the keg set down before the next four, and he rolls away from it and leaves it to them; one who comes up strikes him, and gets a shot for
## it; another keg, and THE BIG ONE, that takes it along.
func _first_cannoneer() -> void:
	_send([[9.6, -4.0, 3.6], [10.4, -20.0, 4.6], [11.0, 16.0, 4.8]], 4.6, 1e6)


func _cannoneer() -> void:
	lean_ = Vector2(90.0, 0.0)
	h._turn(way)
	await _play(0.45)
	_told("taps")
	var n := {"taps": 0, "was": ""}
	await _play(2.9, func(_t: float) -> void:
		var on := str(h.kit._shown[0])
		if on != n["was"] and on.begins_with("tap"):
			n["taps"] += 1
			# (each ball fells the one it goes at)
			var one = _nearest()
			if one != null:
				one.life = 1.0
		n["was"] = on
		h.auto_attack = n["taps"] < 3)
	h.auto_attack = false
	_no_habit()
	_told("hold")
	h._turn(way)
	_send([[10.4, -12.0, 0.0], [10.6, 11.0, 0.0], [11.6, -3.0, 0.0], [12.0, 6.0, 0.0]], 4.4)
	await _play(0.95, func(t: float) -> void:
		h.touch_aim = {0: h.world + way * 1.2, 1: h.world + way * 1.2}
		h.auto_whirl = t < 0.03)
	h.auto_whirl = false
	# (they come up round it: each to a place of his own beside the keg)
	if not h.kit.kegs.is_empty():
		var keg := Vector2(h.kit.kegs[-1]["x"], h.kit.kegs[-1]["y"])
		var i := 0
		for m in _living():
			_goals[m] = keg + way.rotated([-1.9, 0.75, -0.95, -0.1][i % 4]) * [1.15, 1.3, 1.05, 1.15][i % 4]
			i += 1
	_told("roll")
	h.auto_roll = h.world - way.rotated(-0.2) * 2.6
	await _play(0.72)
	h._turn(way)
	await _play(1.75)
	_goals = {}
	_living_off()
	await _play(0.2)
	await _one_blow("skeleton", [4.6, 48.0])
	var one = _nearest()
	if one != null:
		one.life = 1.0
		h._turn((one.world - h.world).normalized())
	_send([[12.6, -8.0, 4.3], [12.8, 7.0, 4.4], [13.6, 0.0, 5.4], [14.2, -12.0, 6.0]], 4.4)
	await _play(1.0, func(t: float) -> void: h.auto_attack = t > 0.05 and t < 0.2)
	h.auto_attack = false
	_told("the big one")
	_clear_waits()
	_no_habit()
	zoom = 1.6
	lean_ = Vector2(190.0, -16.0)
	h._turn(way)
	# (they spread out as they come: each to a place of his own in the ring)
	var spots := [[4.4, -15.0], [4.5, 15.0], [5.6, 1.0], [6.0, -22.0], [6.2, 21.0], [7.0, -8.0], [7.2, 9.0]]
	var each := func() -> void:
		for m in _living():
			if not _goals.has(m) and not spots.is_empty():
				var q: Array = spots.pop_front()
				_goals[m] = h.world + way.rotated(deg_to_rad(q[1])) * float(q[0])
	each.call()
	await _play(0.45)
	# (one more keg, slapped down before him; the ball has it as it comes down)
	h.touch_aim = {}
	await _play(0.42, func(t: float) -> void:
		# (aimed at the first of them: it skids over the floor toward them, as far as he can send it)
		var one_ = _nearest()
		if one_ != null:
			h.touch_aim = {0: one_.world, 1: one_.world}
		h.auto_whirl = t < 0.03)
	h.auto_whirl = false
	# (three more come up while he rams)
	var late := {"on": false}
	await _great(2.45, func() -> Vector2:
		if h.big.t > 0.75 and not late["on"]:
			late["on"] = true
			_send([[12.8, 8.0, 6.0], [13.4, -4.0, 7.0], [14.0, 5.0, 7.0]], 4.8)
			each.call()
		return h.world + way * 5.6)
	lean_ = Vector2(300.0, -30.0)
	_told("let go")
	await _play(2.0)
	zoom = 2.0
	lean_ = Vector2(60.0, 10.0)
	await _play(1.6)


## `--scene=walks`: THE BIG ONE LOADED AS HE WALKS. A crowd comes; he turns his back on it and walks off in a curve, loading through all three steps, the ring left on them; lets go, swings round,
## plants himself, and it goes through them. Then once more, short, walking at those who come after.
func _crowd_at(back := 0.0) -> Vector2:
	var on := _living()
	if on.is_empty():
		return h.world + way * 6.0
	var c := Vector2.ZERO
	for m in on:
		c += m.world
	return c / on.size() + way * back


func _cannoneer_walks() -> void:
	zoom = 1.6
	lean_ = Vector2(120.0, 0.0)
	_lean = lean_
	h._turn(way)
	_told("stands")
	_send([[9.6, -3.0, 0.6], [10.0, 9.0, 0.6], [10.4, -13.0, 0.6], [11.0, 3.0, 0.6], [11.4, -8.0, 0.6], [11.8, 12.0, 0.6], [12.4, -1.0, 0.6]], 3.0, 1e6)
	await _play(1.5)
	_told("walks off")
	var at := {"t": 0.0}
	# (the way he goes, on the screen: away from them, a wide curve down and round)
	var go := func(t: float) -> void:
		h.auto_dir = Vector2.LEFT.rotated(lerpf(-1.15, 1.25, clampf(t / 2.6, 0.0, 1.0)))
		if h.big.held():
			var to: Vector2 = _crowd_at() - h.world
			h.aim_hold.aim(to, -1.0, to.length())
	h.aim_hold.start(way, "test")
	lean_ = Vector2(150.0, 0.0)
	await _play(2.6, go)
	h.aim_hold.let_go()
	_told("let go")
	lean_ = Vector2(250.0, 0.0)
	for m in _living():
		m.life = 1.0
		_stops[m] = [99.0, 0.0]
	await _play(0.35, func(_t: float) -> void: h.auto_dir = Vector2.LEFT)
	h.auto_dir = Vector2.ZERO
	await _play(2.3)
	print("NOTE %d still live" % _living().size())
	_clear_waits()
	_no_habit()
	_told("again")
	lean_ = Vector2(170.0, 0.0)
	h._turn(way)
	_send([[12.0, -6.0, 0.6], [12.4, 6.0, 0.6], [13.0, 0.0, 0.6], [13.6, -10.0, 0.6]], 2.6, 1e6)
	await _play(0.7)
	h.aim_hold.start(way, "test")
	await _play(1.45, func(t: float) -> void:
		h.auto_dir = Vector2.RIGHT.rotated(lerpf(-0.35, 0.3, t / 1.45))
		if h.big.held():
			var to: Vector2 = _crowd_at() - h.world
			h.aim_hold.aim(to, -1.0, to.length()))
	h.aim_hold.let_go()
	_told("let go again")
	for m in _living():
		m.life = 1.0
		_stops[m] = [99.0, 0.0]
	h.auto_dir = Vector2.ZERO
	await _play(2.6)
	h._turn(US)
	await _play(0.9)


# =====================================================================================================================
## THE ASSASSIN: three stabs, and three more, into one who carries every cut; THE LAST ONE; the cat's roll; one strikes him and is paid for it, and the next; JUGGLING, nine knives, looking at us:
## they fly, they stick, he snaps his fingers, they tear out and come home.
func _first_assassin() -> void:
	# (from straight across the picture, so that one sees his mask as he stabs, and as he stands behind them)
	_send([[9.6, -51.0, 1.5]], 5.6, 1e6)


func _assassin() -> void:
	lean_ = Vector2(70.0, 16.0)
	h._turn(way.rotated(deg_to_rad(-51.0)))
	await _play(0.6)
	_told("taps")
	var n := {"taps": 0, "was": ""}
	var his = _nearest()
	await _play(2.9, func(t: float) -> void:
		# (each stab drives him back as far as the stabber comes after him)
		if his != null and is_instance_valid(his):
			var off: Vector2 = his.world - h.world
			if off.length() < 1.5:
				his.world += off.normalized() * minf(1.5 - off.length(), 2.6 * M.get_process_delta_time())
		var on := str(h.kit._shown[0])
		if on != n["was"] and on.begins_with("tap"):
			n["taps"] += 1
		n["was"] = on
		if h.kit.attack.is_empty() and h.kit.windup.is_empty():
			_to_near()
		h.auto_attack = n["taps"] < 6 and t < 2.8)
	h.auto_attack = false
	_no_habit()
	await _play(0.3)
	_told("hold")
	var one = _nearest()
	if one != null:
		one.life = 1.0
	# (the next two: the one with the blade comes nearer)
	_n = 0
	_send([[10.6, -14.0, 2.6], [11.6, -30.0, 3.6]], 4.6, 1e6)
	_to_near()
	await _play(1.5, func(t: float) -> void: h.auto_whirl = t < 0.1)
	h.auto_whirl = false
	_told("roll")
	h.auto_roll = h.world - way.rotated(0.5) * 2.4
	await _play(0.75)
	h._turn(way)
	var two = _nearest()
	if two != null:
		await _blow_of(two)
		# (he pays them both: a stab each)
		for k in 2:
			var m = _nearest()
			if m == null:
				break
			m.life = 1.0
			_stops[m] = [1.2, 5.0]
			var was: int = _living().size()
			var t := 0.0
			while _living().size() == was and t < 1.2:
				await _play(0.001, func(_t: float) -> void:
					if h.kit.attack.is_empty() and h.kit.windup.is_empty():
						_to_near()
					h.auto_attack = m.world.distance_to(h.world) < 1.9)
				t += M.get_process_delta_time()
			h.auto_attack = false
			await _play(0.12)
	_clear_waits()
	_no_habit()
	_told("juggling")
	zoom = 1.8
	lean_ = Vector2(130.0, 26.0)
	h._turn(way)
	# (nine knives fly 3.5 degrees apart and each stays in the first it meets: they stand where each has a knife or more to himself)
	_send([[11.4, -12.0, 0.0], [11.6, -3.0, 0.0], [11.4, 8.0, 0.0]], 5.0, 1e6)
	_stand([[4.3, -22.0], [5.3, -9.0], [4.5, 22.0]])
	await _play(0.3)
	var late := {"on": false}
	await _great(2.55, func() -> Vector2:
		if h.big.t > 0.6 and not late["on"]:
			late["on"] = true
			_send([[12.2, 2.0, 0.0], [12.6, 11.0, 0.0]], 5.2, 1e6)
			_stand([[6.7, 3.0], [7.4, 12.5]])
		return h.world + way * 5.0)
	_told("let go")
	await _play(2.4, func(_t: float) -> void:
		# (they stand with the knives in them till he snaps his fingers; as those tear loose they fall)
		if h.kit.knives.any(func(q): return q["st"] == "home"):
			for m in _living():
				m.life = minf(m.life, 1.0))
	zoom = 2.0
	lean_ = Vector2(40.0, 20.0)
	await _play(1.4)


# =====================================================================================================================
## THE NECROMANCER: three reaps into those who come two and two: whoever falls gets up as hers; her hand flung forward, they run and burst; the roll; struck; and THE HARVEST, her five round
## her, bone after bone up the blade, the scythe thrown through seven and back into her hand.
func _first_necromancer() -> void:
	_send([[9.6, -4.0, 1.7], [10.2, 9.0, 1.8], [12.2, -10.0, 1.9]], 5.4, 0.4)


func _necromancer() -> void:
	lean_ = Vector2(60.0, 6.0)
	h._turn(way)
	await _play(0.3)
	_told("taps")
	var n := {"taps": 0, "was": ""}
	await _play(3.4, func(t: float) -> void:
		var on := str(h.kit._shown[0])
		if on != n["was"] and on.begins_with("tap"):
			n["taps"] += 1
			if n["taps"] == 1:
				_send([[10.2, 7.0, 1.8], [10.8, -9.0, 1.9]], 6.6, 4.4)
			elif n["taps"] == 3:
				for m in _living():
					m.life = 1.0
		n["was"] = on
		# (each reap drives them back; none stands closer to her than the blade is long)
		for m in _living():
			var off: Vector2 = m.world - h.world
			if off.length() < 1.95:
				m.world += off.normalized() * minf(1.95 - off.length(), 3.0 * M.get_process_delta_time())
		if h.kit.attack.is_empty() and h.kit.windup.is_empty():
			_to_near()
		h.auto_attack = n["taps"] < 3 and t < 3.2 and _nearest() != null and _nearest().world.distance_to(h.world) < 2.3)
	h.auto_attack = false
	_no_habit()
	for m in _living():
		m.life = 1.0
	print("NOTE %d taps, %d of hers stand, %d live" % [n["taps"], h.kit.dead.size(), _living().size()])
	_told("hold")
	for m in _living():
		m.life = 1.0
	_send([[10.0, -10.0, 0.0], [10.4, 8.0, 0.0], [11.0, 0.0, 0.0]], 5.6, 0.4)
	_stand([[4.4, -12.0], [4.6, 12.0], [5.4, 0.0]])
	h._turn(way)
	await _play(1.0)
	await _play(1.5, func(t: float) -> void:
		h.touch_aim = {0: h.world + way * 4.7, 1: h.world + way * 4.7}
		h.auto_whirl = t < 0.25)
	h.auto_whirl = false
	print("NOTE after the hold %d of hers stand, %d live" % [h.kit.dead.size(), _living().size()])
	_told("roll")
	h.auto_roll = h.world - way.rotated(0.15) * 2.4
	await _play(0.75)
	h._turn(way)
	_living_off()
	await _one_blow("dagger", [8.8, 14.0], 6.4)
	var one = _nearest()
	if one != null:
		one.life = 1.0
		_stops[one] = [1.4, 5.0]
	await _play(0.9, func(t: float) -> void:
		_to_near()
		h.auto_attack = t < 0.2)
	h.auto_attack = false
	_clear_waits()
	_no_habit()
	_told("the harvest")
	zoom = 1.6
	lean_ = Vector2(190.0, -10.0)
	h._turn(way)
	_send([[12.8, -10.0, 0.0], [13.0, 0.0, 0.0], [13.0, 10.0, 0.0]], 5.6, 0.4)
	_stand([[4.1, -19.0], [5.1, -3.0], [4.2, 17.0]])
	var up := {"n": 0}
	await _play(1.1, func(t: float) -> void:
		# (whoever is missing of her five climbs out of the ground beside her)
		if t > 0.16 * up["n"] and h.kit.dead.size() < 5:
			up["n"] += 1
			h.kit.raise_at(h.world + h.kit.by_her(h.kit.dead.size(), 5)))
	print("NOTE %d of hers round her" % h.kit.dead.size())
	var late := {"on": false}
	await _great(2.55, func() -> Vector2:
		if h.big.t > 0.5 and not late["on"]:
			late["on"] = true
			_send([[13.4, -6.0, 0.0], [13.6, 5.0, 0.0]], 5.6, 0.4)
			_stand([[6.6, -13.0], [7.0, 5.0]])
		return h.world + way * 6.0)
	_told("let go")
	await _play(2.3)
	zoom = 2.0
	lean_ = Vector2(50.0, 20.0)
	await _play(1.5)


## THE NECROMANCER PAINTED LIKE THE REST (`--scene=raven`, with --raven=1 and --hordes=1; tools/hero_film.sh necromancer_raven): she stands alone; her gravedigger gets up and digs the others
## out; they go round with her; then the field's own people come out of the corn from all sides, forty of them, and she stands in the thick of them with her five: the reaps, hers striking
## as she strikes, the hold, the roll, and THE HARVEST right through the middle of it. She stands, and looks at her scythe.
var _folk := {"i": 0, "alive": 0, "fell": 0, "most": 40, "size": 99, "state": "on"}


## `n` of the floor's own people, each at a place of his own, `lo` to `hi` tiles off, from `a` to `b` degrees round from the way she faces; how much each can take, in her taps.
func _field(n: int, lo: float, hi: float, a := 0.0, b := 360.0, life := 0.0) -> void:
	var H = M._monsters.horde
	if H == null:
		print("NOTE no horde here (--hordes=1)")
		return
	var got := 0
	for i in n:
		var q := deg_to_rad(lerpf(a, b, (i + 0.5) / n))
		var p: Vector2 = h.world + way.rotated(q) * lerpf(lo, hi, fposmod(i * 0.618, 1.0))
		# (out of the standing corn, where there is some that way)
		var s: Dictionary = H._spot("corn", h.world, way.angle() + q, lo, hi)
		if not s.is_empty():
			p = s["from"]
		elif not M._monsters.clear(p.x, p.y, 0.3):
			continue
		var m = H.one(H.FOLK[H.depth], p, _folk, s)
		if m == null:
			continue
		m.visible = true
		m.seen = true
		if life > 0.0:
			m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * life)
			m.life = m.max_life
		foes_.append(m)
		got += 1
	print("NOTE %d of the field's people more, %d in all" % [got, _living().size()])


func _necromancer_raven() -> void:
	if M._monsters.horde != null:
		M._monsters.horde.crowds = []
	zoom = 2.6
	lean_ = Vector2(0.0, 26.0)
	_told("stands")
	await _play(0.7)
	# (place 0 is the gravedigger's: he is the first)
	h.kit._next = 4
	_keeps = func() -> void:
		for d in h.kit.dead:
			d["t"] = 6.0
	var up := {"n": 0}
	_told("her dead rise")
	await _play(3.0, func(t: float) -> void:
		if up["n"] < 5 and t > [0.0, 0.95, 1.35, 1.75, 2.15][up["n"]]:
			h.kit.raise_at(h.world + h.kit.by_her(up["n"], 5))
			up["n"] += 1)
	_told("run")
	zoom = 1.9
	lean_ = Vector2(0.0, 14.0)
	var came := {"n": 0}
	await _play(2.1, func(t: float) -> void:
		h.auto_dir = Vector2.DOWN.rotated(-TAU * minf(1.0, t / 2.0))
		if came["n"] == 0 and t > 0.9:
			came["n"] = 1
			_field(18, 8.5, 11.0, 0.0, 360.0, 2.2))
	h.auto_dir = Vector2.ZERO
	h._turn(way)
	_told("the field comes")
	zoom = 1.3
	lean_ = Vector2(30.0, 4.0)
	_field(16, 13.0, 16.0, 10.0, 370.0, 1.4)
	await _play(0.9)
	_told("reaps")
	await _play(3.6, func(t: float) -> void:
		if came["n"] == 1 and t > 1.2:
			came["n"] = 2
			_field(14, 13.0, 15.5, 0.0, 360.0, 0.6)
		if h.kit.attack.is_empty() and h.kit.windup.is_empty():
			_to_near()
		h.auto_attack = _nearest() != null and _nearest().world.distance_to(h.world) < 2.6)
	h.auto_attack = false
	print("NOTE %d of hers, %d of theirs" % [h.kit.dead.size(), _living().size()])
	_told("hold")
	_to_near()
	var there: Vector2 = h.face
	await _play(1.35, func(t: float) -> void:
		h.touch_aim = {0: h.world + there * 3.6, 1: h.world + there * 3.6}
		h.auto_whirl = t < 0.25)
	h.auto_whirl = false
	_told("roll")
	h.auto_roll = h.world - way.rotated(0.4) * 2.6
	await _play(0.6)
	_told("the harvest")
	zoom = 1.15
	lean_ = Vector2(120.0, -6.0)
	h._turn(way)
	_field(20, 12.5, 16.0, -60.0, 60.0, 0.6)
	await _great(2.6, func() -> Vector2: return h.world + way * 6.0)
	_told("let go")
	await _play(2.2)
	_told("she stands")
	zoom = 2.0
	lean_ = Vector2(30.0, 20.0)
	await _play(1.8, func(t: float) -> void:
		if h.kit.attack.is_empty() and h.kit.windup.is_empty():
			_to_near()
		h.auto_attack = t < 1.0 and _nearest() != null and _nearest().world.distance_to(h.world) < 2.6)
	h.auto_attack = false
	h._turn(US)
	await _play(1.8)


# =====================================================================================================================
## THE TINKERER: two turrets thrown, they unfold and shoot; two fingers in her mouth, and the Roller goes in; the roll; struck; SALVO, the rack climbing out of her pack, a rocket for every mark.
func _first_tinkerer() -> void:
	_send([[11.4, 3.0, 0.0], [12.0, -6.0, 0.0], [13.0, -3.0, 0.0], [13.4, -9.0, 0.0]], 3.6, 1e6)
	_stand([[4.7, 11.0], [4.6, -13.0], [6.0, -9.0], [5.7, -23.0]])


## What her Golem does now: {} with none out.
func _golem() -> Dictionary:
	var up: Array = h.kit._up()
	return up[0] if not up.is_empty() else {}


## One throw at that place (tiles, degrees), her own next one of the three.
func _throw_at(far: float, deg: float, secs: float) -> void:
	var u: int = h.uses[0]
	var to: Vector2 = h.world + way.rotated(deg_to_rad(deg)) * far
	await _play(secs, func(_t: float) -> void:
		h.touch_aim = {0: to, 1: to}
		h.auto_attack = h.uses[0] == u)
	h.auto_attack = false


func _tinkerer() -> void:
	preload("res://scripts/heroes/tinkerer_look.gd").bare = true
	preload("res://scripts/roll.gd").bare = true
	# (as he comes home he keeps well behind her: she is seen whole)
	_keeps = func() -> void:
		for g in h.kit._up():
			g["swing"] = -1.57
		# (none of her turrets' time is up before the film's)
		for c in h.kit.contraptions:
			c["t"] = minf(float(c["t"]), 8.0)
	lean_ = Vector2(70.0, 0.0)
	h._turn(way)
	_told("taps")
	await _throw_at(3.1, -52.0, 1.0)
	await _throw_at(3.4, 42.0, 1.3)
	h._turn(way)
	await _play(0.9)
	_told("hold")
	lean_ = Vector2(140.0, 0.0)
	var to: Vector2 = h.world + way.rotated(deg_to_rad(11.0)) * 4.7
	var u: int = h.uses[1]
	var six := {"on": false}
	await _play(3.1, func(_t: float) -> void:
		h.touch_aim = {0: to, 1: to}
		h.auto_whirl = h.uses[1] == u
		var g := _golem()
		# (they stand his blows till the last of the six)
		if not six["on"] and not g.is_empty() and g["act"] == "punch" and int(g.get("hit_n", 0)) >= 5:
			six["on"] = true
			for m in _living():
				m.life = 1.0)
	h.auto_whirl = false
	print("NOTE six %s, %d live, he is at %s" % [six["on"], _living().size(), _golem().get("act", "")])
	_told("roll")
	# (from here on he stays by her: what she does herself)
	Roller.kept = true
	lean_ = Vector2(60.0, 0.0)
	h.auto_roll = h.world - way.rotated(0.15) * 2.4
	await _play(0.75)
	h._turn(way)
	_living_off()
	await _one_blow("dagger", [8.8, 10.0], 7.0)
	var one = _nearest()
	if one != null:
		one.life = 1.0
		_goals[one] = one.world
	_told("the third")
	var first := foes_.size()
	_send([[12.0, -14.0, 0.0], [12.4, 12.0, 0.0], [13.4, -8.0, 0.0]], 5.2, 1e6)
	_stand([[4.9, -31.0], [5.5, 23.0], [7.7, -17.0]])
	# (a few steps forward, away from him who stands behind her)
	h.auto_dir = Vector2.RIGHT
	await _play(0.36)
	h.auto_dir = Vector2.ZERO
	await _throw_at(3.0, 2.0, 0.85)
	_clear_waits()
	_told("salvo")
	zoom = 1.6
	lean_ = Vector2(190.0, -8.0)
	h._turn(way)
	_send([[13.6, 14.0, 0.0], [13.2, -10.0, 0.0], [14.4, 9.0, 0.0]], 6.2, 1e6)
	_stand([[8.4, 16.0], [8.6, -13.5], [6.3, 25.0]])
	await _play(0.5)
	var marked := {"n": 0}
	await _great(2.7, func() -> Vector2:
		var on := _living()
		marked["n"] = h.big.marks.size()
		if on.is_empty():
			return h.world + way * 5.0
		var m = on.filter(func(q): return not h.big.marks.has(q) and foes_.find(q) >= first and foes_.find(q) < first + 4)
		return (m[0] if not m.is_empty() and h.big.marks.size() < 4 else on[0]).world)
	print("NOTE %d marked of %d" % [marked["n"], _living().size()])
	_told("let go")
	# (till the first rocket is there they stand)
	await _play(2.2, func(t: float) -> void:
		if t > 0.55:
			for m in _living():
				m.life = minf(m.life, 1.0))
	zoom = 2.0
	lean_ = Vector2(50.0, 14.0)
	await _play(1.5)
	_keeps = Callable()
	Roller.kept = false
