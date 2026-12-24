## THE CLERIC, THE WARRIOR NUN, IN THE RUNNING GAME (`--only=nunfilm --shots=<dir>`, with --write-movie; tools/nun_film.sh makes it): about 24 seconds. She stands and turns; three blows at those
## who come; the ward under their blows, and let go; the roll out of the way; Judgement at a pack; Judgement at one big one. The phone's whole picture, its buttons and bars where they are.
## `--floor=floor2`; `--spot=x,y`; `--every=<n>`: pictures as well; `--el=flame`: a word on her flail; `--big=<kind>`. FILM <second> <what> is told on the log.
extends "res://scripts/film_twelve.gd"

var _held_blows := 0


func _still() -> void:
	h.fx.floaters.clear()
	h.fx._text.visible = false
	h.fx.city3.marks.clear()
	h.life = h.max_life
	h.mana = h.max_mana
	h.lean = Vector2(-110.0, 10.0)
	var one = _nearest()
	h.touch_aim = {} if one == null else {0: one.world, 1: one.world}
	for q in M.loot._drops:
		if is_instance_valid(q["node"]):
			q["node"].queue_free()
	M.loot._drops.clear()


func _gone_all() -> void:
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []


func _told(s: String, f0: int) -> void:
	what = s
	print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])


func _judge(secs: float) -> void:
	h.aim_hold.start(side, "test")
	await _play(0.05)
	await _play(secs, func(_t: float) -> void:
		if h.big.held():
			var mid := _middle()
			if mid.distance_to(h.world) > 0.3:
				h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
	h.aim_hold.let_go()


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
	M.loot.words = {}
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["cultist"]
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	var room := _place()
	who = "cleric"
	await ready("cleric", [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	if M._arg("el") != "":
		h.loadout.put(0, "front", M._arg("el"))
	h.talents_changed()
	h.arm()
	M.loot.points = 0
	h.world = room
	h._place()
	M._touch.set_process(false)
	h.unhurt = true
	h._turn(side)
	M.get_tree().process_frame.connect(_still)
	await M._wait(4.0)
	var f0 := Engine.get_process_frames()
	h.sfx.told = []

	_told("stands", f0)
	for a in [0.0, -0.785, -1.571, -2.356, -3.142, -4.712]:
		h._turn(Vector2(0.707, 0.707).rotated(a))
		await _play(0.62 if a > -3.5 else 0.5)
	h._turn(side)

	_told("taps", f0)
	_wave([[2.3, -0.3], [2.9, 0.5], [3.6, -0.4], [4.2, 0.4], [5.0, -0.2], [5.6, 0.5]], 2.0)
	await _play(0.3)
	await _play(2.9, func(t: float) -> void:
		var in_ := fmod(t, 0.8)
		if in_ < 0.06 and t < 2.4:
			_to_near()
		h.auto_attack = t > 0.1 and t < 2.4 and in_ > 0.1 and in_ < 0.22)
	_gone_all()

	_told("ward", f0)
	for q in [[2.6, 0.0], [3.0, 0.9], [3.0, -0.9], [4.0, 0.3], [4.2, -0.6]]:
		var m = M._monsters.call_up(_kinds[0], M._free_near(h.world + side * float(q[0]) + side.orthogonal() * float(q[1])), 950 + _n, -side)
		_n += 1
		if m != null:
			m.seen = true
			m.state = "chase"
			m.max_life = 1.0e6
			m.life = 1.0e6
			m.speed = 2.6
			foes_.append(m)
	h.unhurt = false
	_held_blows = 0
	h.kit.hold_auto = true
	await _play(3.1, func(t: float) -> void:
		h.auto_whirl = t < 0.2
		h._turn(side)
		# (their own blows, as they come; and one from the nearest where too few do: a seventh of what the ward takes)
		if t > 0.8 + _held_blows * 0.45 and _held_blows < 5:
			_held_blows += 1
			var m = _nearest()
			if m != null and h.kit.warding():
				h._invuln = 0.0
				h.hurt_by(h.kit.holds_most() * 0.17, "phys", [], {}, m)
		if t > 2.95:
			for m in foes_:
				if is_instance_valid(m) and not m.dead:
					m.life = 1.0)
	h.auto_whirl = false
	h.kit.hold_auto = false
	await _play(1.0)
	h.unhurt = true
	print("WARD left %d of %d" % [foes_.filter(func(m): return is_instance_valid(m) and not m.dead).size(), foes_.size()])
	_gone_all()
	_clear_waits()

	_told("roll", f0)
	h.auto_roll = h.world + side * 2.0
	await _play(0.65)
	h.auto_roll = h.world - side * 2.0
	_clear_waits()
	await _play(0.75)
	_clear_waits()

	_told("judgement, a pack", f0)
	h._turn(side)
	_wave(HEAP, 0.8)
	await _judge(2.55)
	await _play(1.7)
	_gone_all()
	_clear_waits()

	_told("judgement, a big one", f0)
	var big_ = M._monsters.call_up(M._arg("big") if M._arg("big") != "" else "brute", M._free_near(h.world + side * 5.4), 990, -side)
	if big_ != null:
		big_.seen = true
		big_.state = "chase"
		big_.max_life = 30.0 * h.avg_hit(2, 1.0)
		big_.life = big_.max_life
		big_.speed = 0.7
		big_._cd = 1e9
		foes_.append(big_)
	await _judge(2.55)
	await _play(2.0)
	if big_ != null and is_instance_valid(big_):
		print("BIG ONE took %.1f of her plain blows" % ((big_.max_life - big_.life) / h.avg_hit(2, 1.0)))
	_told("end", f0)
	var heard_ := {}
	for q in h.sfx.told:
		var a: Array = heard_.get(q[2], [0, 0.0])
		heard_[q[2]] = [a[0] + 1, a[1] + db_to_linear(q[3]) ** 2]
	h.sfx.told = null
	print("SOUNDS %s" % JSON.stringify(heard_))
	h.aim_hold.clear()
	M.get_tree().process_frame.disconnect(_still)
