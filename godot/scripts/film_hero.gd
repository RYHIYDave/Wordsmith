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
	# (no spikes of the floor's own in the middle of the film)
	for n in M.look.get_parent().get_children() if M.look != null else []:
		if n.get_script() == preload("res://scripts/traps.gd"):
			n.queue_free()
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


## `--scene=swold`: HER BIG MOVE ON HER WAY (his words, 26 Dec 2026: “I should be able to move during the swipe+hold on the cleric”). She stands; swings the iron up and walks a curve
## through the crowd under it, all three steps; looks away from her mark as she lets go, and swings round to it. NOTE says how far she walked and what her feet did on the floor.
func _cleric_swold() -> void:
	zoom = 1.6
	lean_ = Vector2(60.0, -20.0)
	_lean = lean_
	h._turn(way)
	_told("stands")
	_send([[7.0, -20.0, 0.9], [7.4, 16.0, 0.9], [8.0, -4.0, 0.9], [9.0, 30.0, 0.9], [9.6, -34.0, 0.9], [10.0, 6.0, 0.9]], 2.4, 5.0)
	await _play(1.0)
	_told("swings it up, and walks")
	var from: Vector2 = h.world
	var seen := {}
	var gone := {"far": 0.0, "was": h.world, "slid": 0.0, "went": 0.0, "last": [], "at": 0.0}
	h.aim_hold.start(way, "test")
	await _play(3.1, func(t: float) -> void:
		h.auto_dir = Vector2.RIGHT.rotated(lerpf(-0.9, 2.9, clampf(t / 3.1, 0.0, 1.0)))
		if h.big.held():
			h.aim_hold.aim(way, -1.0, 6.0)
		gone["far"] += h.world.distance_to(gone["was"])
		gone["was"] = h.world
		var on: Array = h.kit._shown
		seen[on[0]] = int(seen.get(on[0], 0)) + 1
		# (her feet: how far the floor went, against how far her steps say)
		if str(on[0]).begins_with("big_walk") and not (gone["last"] as Array).is_empty() and gone["last"][0] == on[0]:
			gone["went"] += h.world.distance_to(gone["at"])
			gone["slid"] += float(posmod(int(on[1]) - int(gone["last"][1]), 24)) / 24.0 * 1.84
		gone["last"] = on.duplicate()
		gone["at"] = h.world)
	print("NOTE walked %.2f tiles in 3.1 s, %.2f from where she began; shown %s; floor %.2f, steps %.2f" % [gone["far"], from.distance_to(h.world), seen, gone["went"], gone["slid"]])
	h.aim_hold.let_go()
	h.auto_dir = Vector2.ZERO
	_told("let go")
	lean_ = Vector2(200.0, -20.0)
	await _play(2.0)
	_told("again, and stops on the way")
	_clear_waits()
	_no_habit()
	_send([[7.0, -10.0, 0.9], [7.4, 12.0, 0.9], [8.4, 0.0, 0.9]], 2.6, 5.0)
	h.aim_hold.start(way, "test")
	await _play(2.8, func(t: float) -> void:
		h.auto_dir = Vector2.ZERO if t < 0.5 or (t > 1.4 and t < 2.0) else way.rotated(2.2 if t < 1.4 else -1.2)
		if h.big.held():
			h.aim_hold.aim(way, -1.0, 6.0))
	h.aim_hold.let_go()
	h.auto_dir = Vector2.ZERO
	_told("let go again")
	await _play(1.6)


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
	await _play(1.25)
	# (and a barrel shoved over the floor to the last of them: it skids, it stands, and his next ball sets it off)
	_told("the barrel")
	_clear_waits()
	_no_habit()
	h._turn(way)
	_send([[8.0, -9.0, 3.4], [8.2, 9.0, 3.5], [8.8, 0.0, 4.2]], 4.8, 1e6)
	await _play(0.42, func(t: float) -> void:
		var one_ = _nearest()
		if one_ != null:
			h.touch_aim = {0: one_.world, 1: one_.world}
		h.auto_whirl = t < 0.03)
	h.auto_whirl = false
	await _play(0.6)
	# (his own ball sets it off, among them)
	_no_habit()
	for m in _living():
		m.life = 1.0
	await _play(1.5, func(t: float) -> void:
		if not h.kit.kegs.is_empty():
			h.touch_aim = {0: Vector2(h.kit.kegs[-1]["x"], h.kit.kegs[-1]["y"])}
		h.auto_attack = t < 0.06)
	h.auto_attack = false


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


# =====================================================================================================================
## THE TINKERER: two turrets thrown, they unfold and shoot; two fingers in her mouth, and the Roller goes in; the roll; struck; SALVO, the rack climbing out of her pack, a rocket for every mark.
## What her Golem does now: {} with none out.
func _golem() -> Dictionary:
	var up: Array = h.kit._up()
	return up[0] if not up.is_empty() else {}


## THE TINKERER (`--scene=wild`): never two seconds on one spot. She runs a round before their camp and drops a turret as she passes, and another; whistles, and the roller comes past her
## into the first of them; one with a knife runs at her, she rolls out from under his blow and takes him apart with the wrench, one two three; runs on through her machines with the whole
## pack after her; plants her feet; the rockets come down in the middle of them; she turns away from the fire, the wrench over her shoulder.
const DOWN := Vector2(0.7071, 0.7071)
var _home := Vector2.ZERO
var _drop_at := Vector2.INF
var _drop_n := 0
## (for the log: how long she has stood within half a tile of one spot, the longest; how long a body has lain within a tile and a quarter of her, the longest)
var _spot := Vector2.INF
var _spot_t := 0.0
var _spot_most := 0.0
var _spot_when := 0.0
var _near_t := {}
var _fell := []
var _near_most := 0.0


## A place on the floor: so many tiles along the picture, so many down it, from where she stood first.
func _p(along: float, down: float) -> Vector2:
	return _home + way * along + DOWN * down


## She runs through these places one after another; `each`: every frame of it.
func _run_by(places: Array, each := Callable()) -> void:
	for p in places:
		var t := 0.0
		while h.world.distance_to(p) > 0.3 and t < 2.5:
			var d: Vector2 = p - h.world
			h.auto_dir = Iso.to_screen(d.x, d.y).normalized()
			if each.is_valid():
				each.call()
			await _play(0.001)
			t += M.get_process_delta_time()
		if t >= 2.5:
			print("NOTE she did not get to %s, she is at %s" % [p - _home, h.world - _home])
	h.auto_dir = Vector2.ZERO


## A turret thrown there, whatever else she is doing.
func _drop(p: Vector2) -> void:
	_drop_at = p
	_drop_n = h.uses[0]


## Where he is told to wait (INF: he does as he does).
var _waits_at := Vector2.INF


func _of_hers() -> void:
	var dt: float = M.get_process_delta_time()
	if _drop_at != Vector2.INF:
		h.touch_aim = {0: _drop_at, 1: _drop_at}
		h.auto_attack = h.uses[0] == _drop_n
		if h.uses[0] != _drop_n:
			_drop_at = Vector2.INF
	for g in h.kit._up():
		g["swing"] = -1.57
		if _waits_at != Vector2.INF:
			if g["act"] in ["fold", "home"] or (g["act"] == "stand" and h.kit.roller.at(g).distance_to(_waits_at) > 1.0):
				g["foe"] = null
				g["ax"] = _waits_at.x
				g["ay"] = _waits_at.y
				h.kit.roller._off(g)
			g["sent"] = 1.0
	for c in h.kit.contraptions:
		c["t"] = minf(float(c["t"]), 8.0)
	for m in foes_:
		if not _fell.has(m):
			_fell.append(m)
	if h.world.distance_to(_spot) > 0.5:
		_spot = h.world
		_spot_t = 0.0
	_spot_t += dt
	if _spot_t > _spot_most:
		_spot_most = _spot_t
		_spot_when = (Engine.get_process_frames() - f0) / 30.0
	for m in _fell:
		if is_instance_valid(m) and m.dead:
			_near_t[m] = float(_near_t.get(m, 0.0)) + dt if m.world.distance_to(h.world) < 1.25 else 0.0
			_near_most = maxf(_near_most, float(_near_t[m]))


## So many of them run in from `from`, each to a place of his own round `to` ([along, down] from it).
func _come(from: Array, to: Vector2, places: Array, pace: float) -> Array:
	var out := []
	for i in places.size():
		var had := foes_.size()
		_call(from[i % from.size()] + DOWN * 0.7 * float(i / from.size()), pace)
		if foes_.size() > had:
			var m = foes_[-1]
			m.max_life = 1e6 * maxf(1.0, h.avg_hit(0, 1.0))
			m.life = m.max_life
			_stops[m] = [0.0, pace]
			_goals[m] = to + way * float(places[i][0]) + DOWN * float(places[i][1])
			out.append(m)
	return out


func _tinkerer_wild() -> void:
	preload("res://scripts/heroes/tinkerer_look.gd").bare = true
	preload("res://scripts/roll.gd").bare = true
	_home = h.world
	_keeps = _of_hers
	zoom = 2.6
	lean_ = Vector2(20.0, 20.0)
	_told("stands")
	await _play(1.4)
	_told("runs")
	zoom = 1.9
	lean_ = Vector2(130.0, 0.0)
	var first := _come([_p(12.0, -0.5), _p(12.5, 1.5), _p(5.8, -5.0)], _p(7.2, 0.4), [[0.0, 0.0], [0.7, 1.0], [-0.2, -1.3], [1.3, -0.5]], 4.4)
	await _run_by([_p(2.4, 0.6), _p(3.4, 1.8)])
	_drop(_p(4.6, 2.8))
	await _run_by([_p(2.8, 3.2), _p(0.4, 3.5), _p(-1.8, 2.6)])
	_drop(_p(1.4, 0.0))
	await _run_by([_p(-3.4, 1.4), _p(-2.8, 0.0), _p(-1.4, -0.4), _p(0.0, 0.3)])
	_told("whistles")
	h._turn(way)
	var u: int = h.uses[1]
	var six := {"on": false}
	var fists := func() -> void:
		var g := _golem()
		if not six["on"] and not g.is_empty() and g["act"] == "punch" and int(g.get("hit_n", 0)) >= 5:
			six["on"] = true
			for m in first:
				if is_instance_valid(m) and not m.dead:
					m.life = 1.0
	await _play(0.62, func(_t: float) -> void:
		h.touch_aim = {0: _p(7.2, 0.4), 1: _p(7.2, 0.4)}
		h.auto_whirl = h.uses[1] == u)
	h.auto_whirl = false
	_told("he goes past her, she runs on")
	await _run_by([_p(1.6, 1.4), _p(2.6, 2.6)], fists)
	# --- one with a knife ---
	_told("the knife")
	# (this one is hers: he waits by those he has felled)
	Roller.kept = true
	_waits_at = _p(6.2, 0.2)
	# (her first two fold up: the three she throws at him are the only ones about him)
	for c in h.kit.contraptions.duplicate():
		h.kit._break_contraption(c)
	var kinds := _kinds
	_kinds = ["dagger"]
	var one = _come([_p(9.5, 4.6)], h.world, [[0.0, 0.0]], 7.0)[0]
	_kinds = kinds
	_goals.erase(one)
	_stops[one] = [1.05, 7.0]
	one.def["ranged"] = false
	_striker = one
	var t := 0.0
	var lifted := -1.0
	while t < 3.0 and lifted < 0.1:
		if t < 0.7:
			h.auto_dir = Vector2.LEFT.rotated(-0.35)
		else:
			h.auto_dir = Vector2.ZERO
			h._turn((one.world - h.world).normalized())
		fists.call()
		if str(one.state) == "chase":
			one._cd = 0.0 if one.world.distance_to(h.world) < 1.5 else 1.0
		if str(one.state) == "windup" or lifted >= 0.0:
			lifted = maxf(0.0, lifted) + M.get_process_delta_time()
		await _play(0.001)
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	print("NOTE his blow begun after %.2f s, she rolls" % t)
	h.auto_roll = h.world + (way * 0.9 + DOWN * -0.7).normalized() * 3.0
	await _play(0.36, func(_t: float) -> void: fists.call())
	_striker = null
	_stops[one] = [99.0, 0.0]
	_goals[one] = one.world
	_told("one, two, three")
	zoom = 2.4
	lean_ = Vector2(20.0, 0.0)
	h._turn((one.world - h.world).normalized())
	var blows := {"n": 0, "seen": null}
	# (nothing over the three of them: the machines a little quieter, the wrench as near as she is)
	h.sfx.mix = {"tink_bomb": ["", -9.0], "tink_bomb_go": ["", -12.0], "tink_turret_go": ["", -7.0], "tink_turret_down": ["", -5.0], "tink_turret_up": ["", -9.0], "hit": ["", -7.0], "crit": ["", -7.0]}
	t = 0.0
	while blows["n"] < 3 and t < 2.0:
		h.touch_aim = {0: one.world, 1: one.world}
		h.auto_attack = true
		if not h.kit.attack.is_empty() and int(h.kit.attack["skill"]) == 0 and not is_same(blows["seen"], h.kit.attack):
			blows["seen"] = h.kit.attack
			blows["n"] += 1
		await _play(0.001)
		t += M.get_process_delta_time()
	h.auto_attack = false
	print("NOTE %d blows in %.2f s, the last of her taps %d" % [blows["n"], t, h.painted._tap + 1])
	await _play(0.2, func(_t: float) -> void: h.touch_aim = {0: one.world, 1: one.world})
	# (and as the third comes down on him he goes up with it)
	h.kit._after(0.34, func() -> void:
		if is_instance_valid(one) and not one.dead:
			one.life = 1.0
			h.kit._blow_at(one.world, 0, 1.0, false))
	# --- the whole pack: a third of them before the rest ---
	_told("the pack")
	zoom = 1.8
	lean_ = Vector2(130.0, 0.0)
	var mid := _p(4.4, 1.4)
	# (four knots of three, so near one another that each rocket has its own and all of them the middle)
	var knots := []
	for k in [[-0.9, 0.0], [0.1, -1.0], [0.1, 1.0], [0.9, 0.0]]:
		for q in [[0.0, 0.0], [0.45, -0.4], [0.35, 0.45]]:
			knots.append([k[0] + q[0], k[1] + q[1]])
	var pack := _come([_p(11.0, 0.0), _p(5.6, -5.0)], _p(6.4, 0.4), knots.slice(3, 6), 6.0)
	await _run_by([_p(2.2, -0.2), _p(3.4, 0.6)])
	h.sfx.mix = {}
	_told("he goes past her again")
	Roller.kept = false
	_waits_at = Vector2.INF
	h._turn(way)
	u = h.uses[1]
	await _play(0.5, func(_t: float) -> void:
		h.touch_aim = {0: _p(6.4, 0.4), 1: _p(6.4, 0.4)}
		h.auto_whirl = h.uses[1] == u)
	h.auto_whirl = false
	await _run_by([_p(4.2, 2.2)])
	_drop(_p(5.4, 3.0))
	pack += _come([_p(12.5, 0.0), _p(13.0, 2.0), _p(6.6, -5.2)], _p(7.0, 1.0), knots.slice(0, 3) + knots.slice(6), 5.4)
	await _run_by([_p(3.0, 3.6), _p(1.0, 3.8)])
	h.auto_roll = _p(-1.8, 3.0)
	await _play(0.4)
	# (and all of them after her)
	Roller.kept = true
	var own := knots.slice(3, 6) + knots.slice(0, 3) + knots.slice(6)
	for i in pack.size():
		if is_instance_valid(pack[i]):
			_goals[pack[i]] = mid + way * float(own[i][0]) + DOWN * float(own[i][1])
	# (he out of her picture: over there, by the cart)
	_waits_at = _p(-2.7, -1.7)
	await _run_by([_p(-2.8, 1.8), _p(-2.2, 0.2), _p(-0.4, -0.2), _p(1.2, 0.2), _p(2.0, 1.6), _p(1.4, 3.7), _p(-0.8, 3.8), _p(-1.8, 2.6), _p(-0.6, 1.5)])
	_told("plants her feet")
	zoom = 1.7
	lean_ = Vector2(170.0, 0.0)
	h._turn(way)
	h.aim_hold.start(way, "test")
	t = 0.0
	while t < 2.2 and (h.big.marks.size() < 4 or t < 1.5):
		# (back from them a few steps as the rack comes out; then she stands)
		h.auto_dir = Vector2.LEFT if t < 0.7 else Vector2.ZERO
		var next := [0, 3, 6, 9].map(func(i): return pack[i]).filter(func(m): return is_instance_valid(m) and not m.dead and not h.big.marks.has(m))
		var to: Vector2 = (next[0].world if not next.is_empty() else mid) - h.world
		h.aim_hold.aim(to, -1.0, to.length())
		await _play(0.001)
		t += M.get_process_delta_time()
	if h.big.marks.size() < 4:
		print("NOTE too few marks")
	print("NOTE %d marks in %.2f s, %d of the pack stand" % [h.big.marks.size(), t, _living().size()])
	h.auto_dir = Vector2.ZERO
	h.aim_hold.let_go()
	_told("let go")
	# (till the first is down they stand)
	t = 0.0
	while t < 1.2 and not h.big.rockets.any(func(q): return float(q["t"]) + 1.5 / 30.0 >= float(h.big.N["flight"])):
		await _play(0.001)
		t += M.get_process_delta_time()
	for m in _living():
		m.life = 1.0
	await _play(0.42)
	var ways := {"left": 0, "right": 0, "up": 0, "down": 0}
	for m in pack:
		if is_instance_valid(m) and m.dead and not m._flung.is_empty():
			var on: Vector2 = m._flung["on"]
			ways[("left" if on.x < 0.0 else "right") if absf(on.x) > absf(on.y) * 2.0 else ("up" if on.y < 0.0 else "down")] += 1
	print("NOTE %d stand as she turns away; they flew %s" % [_living().size(), ways])
	_told("turns away")
	zoom = 1.8
	lean_ = Vector2(215.0, 0.0)
	await _run_by([h.world - way * 0.9 + DOWN * 1.3])
	h._turn(Vector2(1.0, 0.0))
	await _play(1.15, func(_t: float) -> void: h.fling_pic = [46, 0.0])
	h.fling_pic = []
	print("NOTE she stood %.2f s on one spot at the longest (to %.2f); a body lay near her %.2f s at the longest; %d of the pack left standing" % [_spot_most, _spot_when, _near_most, _living().size()])
	_keeps = Callable()
	_waits_at = Vector2.INF
	Roller.kept = false


# =====================================================================================================================
## THE TINKERER'S SALVO MADE ANEW (`--scene=dragons`): a pack of three kinds, she walks a quarter of a circle round it and sweeps; the Troll Chieftain comes at her, she walks backward before him and
## paints him from head to foot; two more on the run. `--scene=stills`: four pictures of the game, and the target snapping shut, saved as they are. How strong they are: `life` in her taps.
const DragonLook := preload("res://scripts/heroes/tinkerer_dragon_look.gd")


const PACK := ["dagger", "cultist", "wolf", "dagger", "cultist", "deer"]


func _of_kinds(kinds: Array, how: Array, to: Vector2, pace: float, life: float) -> Array:
	var had := _kinds
	var out := []
	for i in how.size():
		_kinds = [kinds[i % kinds.size()]]
		var n := foes_.size()
		_call(to + way * float(how[i][0]) + DOWN * float(how[i][1]), pace)
		if foes_.size() > n:
			var m = foes_[-1]
			m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * life)
			m.life = m.max_life
			_stops[m] = [1.6, pace]
			out.append(m)
	_kinds = had
	return out


func _to_screen_way(d: Vector2) -> Vector2:
	return Iso.to_screen(d.x, d.y).normalized() if d.length() > 0.001 else Vector2.ZERO


## The hold: `walks` (seconds) -> the place she walks toward; `whom` -> who may be painted, in the order the lamp goes over them; till `done`. The lamp swings, it does not jump.
func _paints(walks: Callable, whom: Callable, done: Callable, most := 4.0, swing := 5.0) -> void:
	var first: Array = whom.call()
	var at: Vector2 = (first[0].world - h.world) if not first.is_empty() else h.face
	h._turn(at.normalized())
	# (its wait is 15 s in the game: three of them in one film)
	h.kit.charges[2] = 1
	h.kit.cd[2] = 0.0
	h.aim_hold.start(at, "test")
	var a := at.angle()
	var t := 0.0
	while t < most and not done.call(t):
		var p: Vector2 = walks.call(t)
		h.auto_dir = _to_screen_way(p - h.world) if p.distance_to(h.world) > 0.12 else Vector2.ZERO
		var all: Array = whom.call().filter(func(m): return is_instance_valid(m) and not m.dead)
		var next := all.filter(func(m): return h.big.on(m) == 0 and not h.big._touched.any(func(q): return is_same(q["m"], m)))
		var goal = next[0] if not next.is_empty() else (all[0] if not all.is_empty() else null)
		if goal != null:
			var dt: float = M.get_process_delta_time()
			a += clampf(wrapf((goal.world - h.world).angle() - a, -PI, PI), -swing * dt, swing * dt)
		h.aim_hold.aim(Vector2.from_angle(a), -1.0, 9.0)
		await _play(0.001)
		t += M.get_process_delta_time()
	print("NOTE %d locks in %.2f s" % [h.big.locks.size(), t])
	h.aim_hold.let_go()


func _tinkerer_dragons() -> void:
	preload("res://scripts/heroes/tinkerer_look.gd").bare = true
	# (nobody says a word over it)
	if M._speech != null:
		M._speech.V = {}
	preload("res://scripts/roll.gd").bare = true
	Roller.kept = true
	_home = h.world
	var L := float(M._arg("life")) if M._arg("life") != "" else 0.9
	# --- the pack ---
	zoom = 1.7
	lean_ = Vector2(170.0, 0.0)
	_lean = lean_
	var mid := _p(7.6, 0.4)
	h.world = _p(-2.4, 0.6)
	h._place()
	var pack := _of_kinds(PACK, [[-2.0, 0.2], [-1.3, -1.7], [-0.9, 1.6], [0.0, 0.0], [0.6, -2.4], [1.1, 1.7], [1.8, -1.1], [2.8, 0.4]], mid, 0.9, L)
	for m in pack:
		_stops[m] = [3.6, 0.9]
		# (each keeps his own place in it and comes on a step or two)
		_goals[m] = m.world - way * 0.6
	_told("she runs at them")
	h.auto_dir = _to_screen_way(way)
	await _run_by([_p(-0.4, -0.6), _p(1.2, -0.9)])
	_told("the fan goes up, she walks round them")
	var r := 6.5
	# (she walks down round them: the picture stays on them, not on her)
	lean_ = Vector2(130.0, -78.0)
	await _paints(func(t: float) -> Vector2:
			var a := deg_to_rad(192.0 + 29.0 * minf(3.3, t + 0.5))
			return mid + way * cos(a) * r + DOWN * -sin(a) * r,
		func() -> Array:
			var all: Array = pack.filter(func(m): return is_instance_valid(m) and not m.dead)
			all.sort_custom(func(p, q): return wrapf((p.world - h.world).angle() - (mid - h.world).angle(), -PI, PI) < wrapf((q.world - h.world).angle() - (mid - h.world).angle(), -PI, PI))
			return all,
		func(t: float) -> bool: return h.big.locks.size() >= 8 and h.big._last_lock > 0.4 and t > 2.8, 3.8, 1.15)
	_told("let go")
	await _play(0.64)
	_told("she walks on, they hunt")
	lean_ = Vector2(20.0, -92.0)
	var round_ := func(deg: float) -> Vector2: return mid + way * cos(deg_to_rad(deg)) * r + DOWN * -sin(deg_to_rad(deg)) * r
	await _run_by([round_.call(300.0), round_.call(316.0), round_.call(332.0), round_.call(346.0)])
	_told("%d of the pack left" % _living().size())
	# --- the Chieftain ---
	zoom = 1.55
	lean_ = Vector2(170.0, -40.0)
	var here: Vector2 = h.world
	var K: Array = _of_kinds([M._arg("boss") if M._arg("boss") != "" else "warchief"], [[0.0, 0.0]], here + way * 9.0 + DOWN * -0.6, 2.7, float(M._arg("knight")) if M._arg("knight") != "" else 2.9)
	_stops[K[0]] = [2.2, 2.7]
	# (he sets off by the way his own floor tells him; here he is kept at his walk, toward her)
	_keeps = func() -> void:
		var k = K[0]
		if not is_instance_valid(k) or k.dead or k.h2 == null:
			return
		var to: Vector2 = h.world - k.world
		if to.length() > 2.6 and not str(k.h2.mode) in ["walk", "setOff"]:
			k.h2._to("walk")
		k.face = to.normalized()
		if "a1" in k.h2 and k.h2.a1.has("base"):
			k.h2.a1["base"] = 2.8
	for m in _living():
		if not K.has(m):
			_stops[m] = [99.0, 0.0]
	await _run_by([here + way * 1.2 + DOWN * -0.2])
	_told("he comes at her, she walks back before him")
	await _paints(func(_t: float) -> Vector2: return h.world + (-way * 2.0 + DOWN * 0.35) if is_instance_valid(K[0]) else h.world,
		func() -> Array: return K, func(t: float) -> bool: return h.big.locks.size() >= 8 and h.big._last_lock > 0.4)
	_told("let go")
	await _play(0.64)
	lean_ = Vector2(150.0, -40.0)
	await _run_by([h.world - way * 1.0 + DOWN * 0.8, h.world - way * 0.8 + DOWN * 2.2])
	h.auto_dir = _to_screen_way(way + DOWN * 0.3)
	await _play(0.6)
	h.auto_dir = _to_screen_way(way * 0.6 - DOWN)
	await _play(0.5)
	_told("he %s" % ("goes down" if not is_instance_valid(K[0]) or K[0].dead else "STANDS, %.1f taps left" % (K[0].life / maxf(1.0, h.avg_hit(0, 1.0)))))
	h.auto_dir = _to_screen_way(way + DOWN * 0.6)
	await _play(1.35)
	# --- two on the run ---
	_keeps = Callable()
	zoom = 1.7
	lean_ = Vector2(170.0, 0.0)
	here = h.world
	var two := _of_kinds(["dagger", "cultist"], [[0.6, -1.6], [0.0, 0.5]], here + way * 7.6 + DOWN * -0.6, 1.6, 0.5)
	for m in two:
		_stops[m] = [4.4 if m == two[0] else 3.4, 1.6]
	await _run_by([here + way * 1.2 + DOWN * 0.3])
	_told("two on the run")
	await _paints(func(_t: float) -> Vector2: return h.world + way * 2.0 + DOWN * 0.9, func() -> Array: return two, func(_t: float) -> bool: return h.big.locks.size() >= 2 and h.big._last_lock > 0.2)
	_told("let go")
	await _play(0.27)
	h.auto_dir = _to_screen_way(-way + DOWN * 0.12)
	await _play(1.25)
	h.auto_dir = _to_screen_way(way - DOWN * 0.5)
	await _play(1.2)
	h.auto_dir = Vector2.ZERO
	print("NOTE %d left standing" % _living().size())
	Roller.kept = false


func _shoot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _tinkerer_stills() -> void:
	preload("res://scripts/heroes/tinkerer_look.gd").bare = true
	Roller.kept = true
	_home = h.world
	zoom = 1.7
	lean_ = Vector2(120.0, -62.0)
	_lean = lean_
	var wide := [[-1.5, 0.2], [-0.6, -1.3], [-0.5, 1.4], [0.4, 0.1], [0.9, -1.9], [1.2, 1.7], [1.7, -0.5], [2.2, 0.9], [2.7, -1.5], [3.1, 0.2]]
	var by_way := func(all: Array) -> Array:
		all = all.filter(func(m): return is_instance_valid(m) and not m.dead)
		all.sort_custom(func(p, q): return p.world.dot(DOWN) < q.world.dot(DOWN))
		return all
	# (1: sideways, sweeping; its corners as they snap, on a small one)
	var pack := _of_kinds(PACK, wide, _p(5.6, 0.0), 0.0, 50.0)
	await _play(0.3)
	var shots := {"n": 0}
	await _paints(func(_t: float) -> Vector2: return h.world + DOWN * 2.0, func() -> Array: return by_way.call(pack), func(t: float) -> bool: return h.big.locks.size() >= 5)
	h.big.stop()
	await _hold_and_shoot("1_sideways", pack, by_way, 5, true)
	# (4: in the air)
	h.aim_hold.start(way, "test")
	await _again(pack, by_way, 8)
	print("AIR locks %d of %d standing" % [h.big.locks.size(), by_way.call(pack).size()])
	h.aim_hold.let_go()
	for i in 20:
		await _play(0.06)
		print("AIR %02d %d" % [i, h.big.dragons.size()])
		await _shoot("4_air_%02d" % i)
	_living_off()
	await _play(1.6)
	# (2: six in a heap)
	var heap := _of_kinds(PACK, [[0.0, 0.0], [0.45, -0.4], [0.35, 0.5], [-0.45, 0.15], [0.8, 0.1], [-0.1, -0.6]], _p(3.8, 0.4), 0.0, 50.0)
	await _hold_and_shoot("2_heap", heap, by_way, 6, false)
	_living_off()
	await _play(0.6)
	# (3: a boss with eight)
	var K := _of_kinds([M._arg("boss") if M._arg("boss") != "" else "warchief"], [[0.0, 0.0]], _p(4.4, 0.0), 0.0, 500.0)
	await _hold_and_shoot("3_boss", K, by_way, 8, false)
	# (a big one, three; and how many each of these has room for)
	_living_off()
	await _play(0.4)
	var B := _of_kinds([M._arg("big") if M._arg("big") != "" else "brute"], [[0.0, 0.0]], _p(4.0, 0.2), 0.0, 500.0)
	print("BIG %s r %.2f room %d" % [B[0].kind, B[0].r, h.big.room_on(B[0])])
	await _hold_and_shoot("5_big", B, by_way, h.big.room_on(B[0]), false)


func _again(whom: Array, order: Callable, n: int) -> void:
	var t := 0.0
	while t < 6.0 and h.big.locks.size() < n:
		var all: Array = order.call(whom)
		var next := all.filter(func(m): return h.big.on(m) == 0)
		# (one who can't be reached is left after a third of a second, for the next)
		var g = next[int(maxf(0.0, h.big._last_lock) / 0.33) % next.size()] if not next.is_empty() else all[0]
		h.aim_hold.aim(g.world - h.world, -1.0, 9.0)
		await _play(0.001)
		t += M.get_process_delta_time()


func _hold_and_shoot(name: String, whom: Array, order: Callable, n: int, walks: bool) -> void:
	h.world = _home
	h.kit.charges[2] = 1
	h.kit.cd[2] = 0.0
	h.aim_hold.start(way, "test")
	var t := 0.0
	var i := 0
	while t < 4.5 and (h.big.locks.size() < n or h.big._last_lock < 0.4):
		if walks:
			h.auto_dir = Vector2.DOWN
		var all: Array = order.call(whom)
		var next := all.filter(func(m): return h.big.on(m) == 0)
		var g = next[0] if not next.is_empty() else all[0]
		h.aim_hold.aim(g.world - h.world, -1.0, 9.0)
		await _play(0.001)
		t += M.get_process_delta_time()
		if h.big.locks.size() >= 1 and i < 14:
			var q: Dictionary = h.big.locks[0]
			var p: Array = h.big.look.spot_of(q["m"], int(q["spot"]), q["m"].world)
			var on: Vector2 = h.big.look.nodes["top"].get_global_transform_with_canvas() * (Iso.to_screen((p[0] as Vector2).x, (p[0] as Vector2).y) - Vector2(0, float(p[1]))) if h.big.look.nodes.has("top") else Vector2.ZERO
			print("SNAP %s %d %.0f %.0f %.3f %d" % [name, i, on.x, on.y, float(q["t"]), h.big.locks.size()])
			await _shoot("%s_snap_%02d" % [name, i])
			i += 1
	print("SHOT %s: %d locks on %d of %d" % [name, h.big.locks.size(), whom.filter(func(m): return h.big.on(m) > 0).size(), whom.size()])
	await _shoot(name)
	h.auto_dir = Vector2.ZERO
	h.big.stop()
	h.aim_hold.clear()
	h.kit.charges[2] = 1
	h.kit.cd[2] = 0.0
