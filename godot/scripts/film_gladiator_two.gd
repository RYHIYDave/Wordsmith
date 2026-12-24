## THE GLADIATOR'S TWO WAYS, FILMED (`--only=gladfilm --shots=<dir>`, with --write-movie; tools/gladiator_two_film.sh): for each, the pack comes at him: three taps, the Finish, the big move held
## to its last step; then one big enemy: taps, the Finish. FILM <second> <what> on the log; `--every=<n>`: pictures as well; `--way=two`: only that.
extends "res://scripts/film_twelve.gd"

const Arms := preload("res://scripts/heroes/six_arms.gd")
const PACK := [[4.0, -1.6], [4.6, -0.8], [4.9, 0.1], [4.6, 1.0], [4.0, 1.7], [5.8, -0.5], [5.9, 0.7], [3.4, 0.3]]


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
	_all_off()
	var room := _place()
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
	var f0 := Engine.get_process_frames()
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
		_wave([[2.0, -0.3], [2.7, 0.5], [3.5, -0.4], [4.1, 0.4], [5.0, -0.2], [5.6, 0.5]], 1.9)
		await M._wait(0.3)
		_wide(way)
		name_.visible = true
		name_.queue_redraw()
		black.visible = false
		told.call(way + " taps")
		await _strikes(2.5, 1.9, func() -> void: _wave([[4.4, 0.0], [4.9, 0.9], [4.9, -0.9], [5.5, 0.4], [5.7, -0.6], [6.1, 1.0], [6.3, 0.0]], 3.4))
		await _finish(told, way)
		_clear_waits()
		_only_dead()
		h._turn(side)
		_wave(PACK, 0.75)
		told.call(way + " big")
		h.aim_hold.start(side, "test")
		await _play(2.6, func(_t: float) -> void:
			var mid := _middle()
			if h.big.held() and mid.distance_to(h.world) > 0.3:
				h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
		h.aim_hold.let_go()
		await _play(1.9 if way == "shield" else 3.1)
		# ONE BIG ENEMY
		_only_dead()
		_clear_waits()
		# (whoever fell at his feet is off the stones, so that he is seen whole)
		for m in foes_.duplicate():
			if is_instance_valid(m) and m.world.distance_to(h.world) < 2.6:
				foes_.erase(m)
				M._monsters.list.erase(m)
				m.queue_free()
		_one_big(1.75)
		told.call(way + " one")
		await _strikes(1.7, 9.0, Callable())
		await _finish(told, way)
		told.call(way + " ends")
	black.visible = true
	M.get_tree().process_frame.disconnect(_still)


## Whoever still stands goes; the fallen lie.
func _only_dead() -> void:
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = foes_.filter(func(m): return is_instance_valid(m) and m.dead)


func _one_big(far: float) -> void:
	var was := _kinds
	_kinds = [M._arg("big") if M._arg("big") != "" else "brute"]
	# (a big one, whether this floor keeps one or not)
	var kept = M._monsters.file_plain
	M._monsters.file_plain = null
	# (up the picture from him, so that he is before it and never behind; it stands)
	_call(h.world + Vector2(-0.92, 0.38) * far, 0.0)
	M._monsters.file_plain = kept
	_kinds = was
	var m = foes_[-1] if not foes_.is_empty() else null
	print("FILM the big one: ", m.kind if m != null else "nobody")
	if m != null and not m.dead:
		m.max_life = 1.0e6
		m.life = m.max_life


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
	# (with two they last till he tears both open: the last of the four blows fells them)
	if way == "two":
		for m in foes_:
			if is_instance_valid(m) and not m.dead and m.max_life < 100.0:
				m.max_life = h.avg_hit(1, 1.0) / float(h.kit._def(1)["dmg"]) * 2.4 * 0.7
				m.life = m.max_life
	told.call(way + " finish")
	await _play(1.25 if way == "shield" else 1.75, func(t: float) -> void:
		if t < 0.05:
			_to_near()
		h.auto_whirl = t < 0.1)
	h.auto_whirl = false
