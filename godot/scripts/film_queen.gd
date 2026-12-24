## THE NECROMANCER AS THE QUEEN, FILMED IN THE RUNNING GAME (`--only=queenfilm --heroes6=1 --shots=<dir>`, with --write-movie; tools/queen_film.sh makes it): she glides once round, so that all
## her sides are seen, and stands; three reaps into the cult; her dead sent forward; the Harvest thrown at a pack, then at one big enemy. The phone's whole picture, its own signs on it.
## FILM <second> <what> is told on the log; `--every=<n>`: pictures as well.
extends "res://scripts/film_twelve.gd"

var _shown := []


func _init() -> void:
	super()
	# (they come from the lower left, so that her face is seen as she meets them)
	side = Vector2(-0.3, 0.95).normalized()


## (the phone's own signs stay: only what a check hangs over the monsters is gone)
func _still() -> void:
	super()
	for n in _shown:
		if is_instance_valid(n):
			n.visible = true


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["cultist"]
	who = "necromancer"
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	preload("res://scripts/hud.gd").filmed = true
	if M._arg("spots") != "":
		h.unhurt = true
		M.get_tree().process_frame.connect(_still)
		await _look_round(int(M._arg("spots")))
		return
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	await ready("necromancer", [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	h.talents = []
	h.talents_changed()
	h.arm()
	M.loot.points = 0
	h.world = room
	h._place()
	h._turn(side)
	h.unhurt = true
	# (the stick would hold her still)
	M._touch.set_process(false)
	await M._wait(6.0)
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120 and n.visible:
			_shown.append(n)
	for n in ["_hud", "_mini", "_touch"]:
		var o = M.get(n)
		if o != null and is_instance_valid(o) and "visible" in o and o.visible:
			_shown.append(o)
	M.get_tree().process_frame.connect(_still)
	var f0 := Engine.get_process_frames()
	var told := func(s: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])
	h.sfx.told = []
	black.visible = false
	told.call("glide")
	# ONCE ROUND, all her eight sides
	await _play(4.6, func(t: float) -> void: h.auto_dir = side.rotated(t / 4.6 * TAU))
	h.auto_dir = Vector2.ZERO
	h._turn(side)
	_wave([[4.4, -0.5], [4.4, 0.5], [6.1, -0.5], [6.1, 0.5], [7.8, -0.5], [7.8, 0.5]], 2.5)
	await _play(0.9)
	told.call("reaps")
	# (two for each of the three, one pair behind the other; the attack held down, as a thumb would)
	await _play(2.9, func(t: float) -> void:
		if not h.auto_attack:
			_to_near()
		h.auto_attack = t < 2.1)
	h.auto_attack = false
	told.call("dead %d" % h.kit.dead.size())
	h._turn(side)
	_wave([[5.4, 0.0], [5.9, 0.8], [5.9, -0.8], [6.6, 0.3], [6.8, -0.5]], 1.2)
	await _play(0.7)
	await _play(1.7, func(t: float) -> void:
		var m = _nearest()
		h.touch_aim = {} if m == null else {0: m.world, 1: _middle()}
		h.auto_whirl = t < 0.25)
	h.auto_whirl = false
	for one in [["harvest, a pack", LINE], ["harvest, one big", [[5.4, 0.0]]]]:
		for m in foes_:
			if is_instance_valid(m) and not m.dead:
				M._monsters.list.erase(m)
				m.queue_free()
		foes_ = []
		for k in 3:
			h.kit.raise_at(h.world - side * 0.9 + side.orthogonal() * (k - 1.0))
		if (one[1] as Array).size() == 1:
			_kinds = [M._arg("big") if M._arg("big") != "" else "qgolem"]
		h._turn(side)
		_wave(one[1], 0.8)
		await _play(0.5)
		told.call(one[0])
		# (the film does not wait out the great move's wait)
		h.kit.charges[2] = 1
		h.kit.cd[2] = 0.0
		h.aim_hold.start(side, "test")
		await _play(2.6, func(_t: float) -> void:
			if h.big.held():
				var mid := _middle()
				if mid.distance_to(h.world) > 0.3:
					h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
		h.aim_hold.let_go()
		await _play(1.9)
		print("LEFT %d of %d" % [foes_.filter(func(m): return is_instance_valid(m) and not m.dead).size(), foes_.size()])
		h.aim_hold.clear()
	told.call("end")
	var heard_ := {}
	for q in h.sfx.told:
		var a: int = heard_.get(q[2], 0)
		heard_[q[2]] = a + 1
	h.sfx.told = null
	print("SOUNDS %s" % JSON.stringify(heard_))
	black.visible = true
	M.get_tree().process_frame.disconnect(_still)
