## THE GLADIATOR'S TWO WAYS, FILMED (`--only=gladfilm --shots=<dir>`, with --write-movie; tools/gladiator_two_film.sh), both the same: six come at him one after another, taps; seven round him,
## the Finish; eight who stand apart, the big move held to its last step. FILM <second> <what> on the log; `--every=<n>`: pictures as well; `--way=two`: only that; `--spots=<n>`: places to choose from.
extends "res://scripts/film_twelve.gd"

const Arms := preload("res://scripts/heroes/six_arms.gd")
## How they stand, each [how far, how far round from the way they come, degrees, how near he comes at last]: spread out, with floor between them.
const FIRST := [[2.4, -8.0, 1.3], [3.6, 38.0, 1.35], [4.4, -44.0, 1.35], [5.4, 12.0, 1.35], [6.2, 50.0, 1.4], [6.6, -22.0, 1.4]]
const RING := [[2.8, 4.0, 1.6], [3.2, 48.0, 1.75], [3.2, -42.0, 1.75], [3.6, 98.0, 1.75], [3.8, 146.0, 1.8], [4.0, -128.0, 1.8], [4.4, 24.0, 2.3]]
const WIDE := [[4.6, -50.0, 3.5], [5.0, -20.0, 3.9], [5.2, 8.0, 4.1], [5.2, 36.0, 4.1], [5.0, 64.0, 3.9], [7.2, 50.0, 6.0], [7.4, 24.0, 6.2], [7.4, -6.0, 6.2]]
var _ends := {}


func _spread(how: Array, pace: float, life: float) -> void:
	_pace = pace
	for q in how:
		var n := foes_.size()
		_call(h.world + side.rotated(deg_to_rad(float(q[1]))) * float(q[0]), pace)
		if foes_.size() > n:
			var m = foes_[-1]
			_ends[m] = float(q[2])
			m.max_life = maxf(1.0, _one() * life)
			m.life = m.max_life


## A whole tap's harm with his sword and shield.
func _one() -> float:
	return h.avg_hit(0, 1.0) / float(h.kit._def(0)["dmg"])


## (each stops at his own distance and stands there, so that they never run into one heap)
func _keep_apart() -> void:
	var near := 0
	for m in _ends.keys():
		if not is_instance_valid(m) or m.dead:
			_ends.erase(m)
			continue
		var far: float = m.world.distance_to(h.world)
		if one_by_one and near >= 2 and far > 2.4:
			# (two at him at a time: the others wait their turn, a stride off)
			m.speed = 0.0 if far < 3.4 else _pace
		elif m.speed > 0.0 or one_by_one:
			m.speed = 0.0 if far <= float(_ends[m]) else _pace
		near += 1


var one_by_one := false
var _pace := 1.7


## The floor swept between two scenes: a cut of a tenth of a second.
func _sweep(black: ColorRect) -> void:
	black.visible = true
	_all_off()
	await M._wait(0.1)
	h._turn(side)
	black.visible = false


func _wide(way: String) -> void:
	what = "SWORD AND SHIELD" if way == "shield" else "TWO SWORDS"


func _all_off() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	_falls = {}


func run(main, hero, d: String) -> void:
	# (`--first=1`: him today and drawn anew, first/film_gladiator.gd)
	if main._arg("first") == "1":
		await load("res://scripts/first/film_gladiator.gd").new().run(main, hero, d)
		return
	await start(main, hero, d)
	if M._arg("laying") != "":
		M.visit_keep = {"place": M._arg("floor"), "seed": 4242, "layout": M._arg("laying")}
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["cultist"]
	_all_off()
	var room := _place()
	print("FILM who lives here ", M._monsters.file_plain.keys() if M._monsters.file_plain is Dictionary else "any")
	if M._arg("side") != "":
		side = Vector2.from_angle(deg_to_rad(float(M._arg("side"))))
	if M._arg("spots") != "":
		await _look_round(int(M._arg("spots")))
		return
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	var name_ := _Name.new()
	name_.F = self
	layer.add_child(name_)
	name_.visible = false
	who = "gladiator"
	await ready("gladiator", [])
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	await M._wait(3.0)
	M.get_tree().process_frame.connect(_still)
	# (nothing on the floor breaks open: no loot, no names of it in the picture)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	M.get_tree().process_frame.connect(_keep_apart)
	var f0 := Engine.get_process_frames()
	var was := {"st": "", "left": -1}
	# (the moments that want a sound of their own: MOMENT <second> <name>)
	M.get_tree().process_frame.connect(func() -> void:
		var q: Dictionary = h.kit.heads if h.cls == "gladiator" else {}
		var st := str(q.get("st", ""))
		if st != was["st"]:
			var n: String = {"up": "gl_leap", "on": "gl_hop", "cut": "gl_shoulder", "": "gl_landed"}.get(st, "")
			if n != "":
				print("MOMENT %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, n])
			was["st"] = st)
	var told := func(s: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])
	for way in (["shield", "two"] if M._arg("way") == "" else [M._arg("way")]):
		black.visible = true
		name_.visible = false
		_all_off()
		h.big.stop()
		h.kit._clear_own()
		h.fx.kit.clear()
		h.fx.clear()
		Arms._as(M.loot.gear["mainhand"], "Sword and Shield" if way == "shield" else "Twin Swords")
		M.loot.derive()
		h.dress(M.loot.gear["mainhand"])
		h.talents = []
		h.talents_changed()
		h.arm()
		h.world = room
		h._place()
		M._touch.set_process(false)
		h.unhurt = true
		h._turn(side)
		if M._arg("part") == "hold":
			await _hold_film(way, told, black, name_)
			continue
		h.kit.favour = 0.0
		one_by_one = true
		_spread(FIRST, 2.2, 1.3)
		await M._wait(0.2)
		_wide(way)
		name_.visible = true
		name_.queue_redraw()
		black.visible = false
		told.call(way + " taps")
		await _strikes(3.6, 9.0, Callable())
		_clear_waits()
		one_by_one = false
		await _sweep(black)
		_spread(RING, 2.6, 1.7)
		await _play(0.8)
		await _finish(told, way)
		_clear_waits()
		await _sweep(black)
		_spread(WIDE, 1.2, 1.0)
		told.call(way + " big")
		h.aim_hold.start(side, "test")
		await _play(2.55, func(_t: float) -> void:
			var mid := _middle()
			if h.big.held() and mid.distance_to(h.world) > 0.3:
				h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
		h.aim_hold.let_go()
		told.call(way + " let go")
		await _play(2.6 if way == "shield" else 3.9)
		told.call(way + " ends")
	black.visible = true
	M.get_tree().process_frame.disconnect(_keep_apart)
	M.get_tree().process_frame.disconnect(_still)


## Whoever still stands goes; the fallen lie.
func _only_dead() -> void:
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = foes_.filter(func(m): return is_instance_valid(m) and m.dead)


## Taps for `secs`; at `at` seconds `more` comes on.
func _strikes(secs: float, at: float, more: Callable) -> void:
	var on := {"on": false}
	await _play(secs, func(t: float) -> void:
		if h.kit.swing_t <= 0.0:
			_to_near()
		h.auto_attack = t > 0.1 and t < secs - 0.25
		if t > at and more.is_valid() and not on["on"]:
			on["on"] = true
			more.call())
	h.auto_attack = false


func _finish(told: Callable, way: String) -> void:
	h.kit.favour = h.kit.full_at()
	told.call(way + " finish")
	await _play(1.25 if way == "shield" else 1.75, func(t: float) -> void:
		if t < 0.05:
			_to_near()
		h.auto_whirl = t < 0.1)
	h.auto_whirl = false


var _near := false


## HOW HE HOLDS HIS SWORD (`--part=hold`; tools/gladiator_hold_film.sh), twice enlarged, nothing written: he rests facing us four seconds, straight and from the front corner; runs toward us, across,
## away and across again, home; two taps at one who stands there; is struck once; stands. (Struck, he is shown so in the game where a boss's entrance throws him; a plain blow has no picture of its own.)
func _hold_film(way: String, told: Callable, black: ColorRect, _name) -> void:
	const US := Vector2(0.7071, 0.7071)
	const CORNER := Vector2(1.0, 0.0)
	var room: Vector2 = h.world
	h.kit.favour = 0.0
	one_by_one = false
	if not _near:
		_near = true
		M.get_tree().process_frame.connect(func() -> void:
			h.look_zoom_want = 2.0
			h.lean = Vector2(0.0, 26.0))
	# (they stand about, apart from one another and out of his way, and look on)
	_pace = 0.0
	for q in [[3.6, -100.0], [7.6, -28.0], [5.2, 135.0], [7.5, 60.0], [4.6, -150.0], [7.0, 6.0]]:
		_call(room + CORNER.rotated(deg_to_rad(float(q[1]))) * float(q[0]), 0.0)
	h._turn(US)
	await M._wait(1.6)
	# (he rests: no salute now)
	h.kit._habit = {"t": h.kit._anim_t, "wait": 99.0, "n": ""}
	black.visible = false
	told.call(way + " taps")
	await _play(2.0)
	h._turn(CORNER)
	await _play(2.0)
	told.call(way + " run")
	# (the way he runs is the screen's)
	for leg in [[Vector2.DOWN, 0.75], [Vector2.LEFT, 0.42], [Vector2.UP, 0.75], [Vector2.RIGHT, 0.42]]:
		await _play(float(leg[1]), func(_t: float) -> void: h.auto_dir = leg[0])
	h.auto_dir = Vector2.ZERO
	# two taps, at one of his own size (the last kind named) who stands there and does not fall
	for m in foes_:
		if is_instance_valid(m) and m.world.distance_to(h.world + CORNER * 1.7) < 2.4:
			m.queue_free()
			M._monsters.list.erase(m)
	foes_ = foes_.filter(func(m): return is_instance_valid(m) and M._monsters.list.has(m))
	_n += _kinds.size() - 1 - _n % _kinds.size()
	_call(h.world + CORNER.rotated(-0.36) * 2.3, 0.0)
	var one = foes_[-1]
	one.max_life = 1.0e6
	one.life = one.max_life
	var at_: Vector2 = one.world
	h._turn(CORNER)
	await _play(0.2)
	told.call(way + " strikes")
	await _play(1.6 if way == "shield" else 1.45, func(_t: float) -> void:
		one.world = at_
		h.auto_attack = h.kit._shown[0] != "tap2" and not _two_done
		_two_done = _two_done or h.kit._shown[0] == "tap2")
	h.auto_attack = false
	_two_done = false
	told.call(way + " struck")
	var n: Dictionary = h.art.lists["struck_f"]
	var long: float = float(n["n"]) / float(n["fps"])
	h.hurt_by(6.0, "phys", [], {}, one)
	await _play(long, func(t: float) -> void:
		one.world = at_
		h.fling_pic = [46, clampf(t / long, 0.0, 0.999)])
	h.fling_pic = []
	h.kit._habit = {"t": h.kit._anim_t, "wait": 99.0, "n": ""}
	await _play(0.9)
	told.call(way + " ends")


var _two_done := false
