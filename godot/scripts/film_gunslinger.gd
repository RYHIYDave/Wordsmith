## THE GUNSLINGER'S CYLINDER AND HIS WHIRL (`--only=gunslingerfilm --floor=floor2 --shots=<dir>`, with --write-movie): one scene without a cut: six taps at whoever comes, the reload, the
## Fan, the whirl through a pack, the whirl at one big enemy. No name, no bars, no buttons. FILM <second> <what> is told on the log.
##   `--december=1`: instead, twenty seconds of him as he was drawn in December: he stands one round, glides, runs, fires his six and reloads; two more, and he reloads on the run.
##   `--stills=1`: instead, he alone on that floor with all six, three, none, and tipped open: cyl_<floor>_<what>.png, the whole phone.
extends "res://scripts/film_twelve.gd"


var leans := Vector2.ZERO


func _free_all() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	_falls = {}


func _still() -> void:
	super()
	h.lean = leans


## `spots`: [along his way, across it]; `lives`: how many whole shots of his whirl each stands.
func _pack(spots: Array, pace: float, lives: float) -> void:
	var before := foes_.size()
	_wave(spots, pace)
	for m in foes_.slice(before):
		m.max_life = h.avg_hit(2, 1.0) * lives
		m.life = m.max_life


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
	_free_all()
	side = Vector2(0.95, -0.3).normalized() if M._arg("way") == "" else Vector2.from_angle(deg_to_rad(float(M._arg("way"))))
	var room := _place()
	await M._wait(1.0)
	M.get_tree().process_frame.connect(_still)
	await ready("spellslinger", [])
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
	M._touch.set_process(false)
	h.unhurt = true
	h._turn(side)
	await M._wait(3.0)
	if M._arg("stills") == "1":
		for q in [["six", 6], ["three", 3], ["none", 0]]:
			h.kit.loaded = q[1]
			await M._wait(1.0)
			await _snap_(str(q[0]))
		h.kit.reload_t = 1.5
		await M._wait(0.8)
		await _snap_("open")
		# (at the picture's upper edge: beside him; in town: none)
		await M._wait(2.0)
		for y in [190.0, -190.0]:
			leans = Vector2(0, y)
			await M._wait(1.5)
			await _snap_("edge%d" % int(y))
		leans = Vector2.ZERO
		h.in_town = true
		await M._wait(1.5)
		await _snap_("town")
		h.in_town = false
		M.get_tree().process_frame.disconnect(_still)
		return
	var f0 := Engine.get_process_frames()
	h.sfx.told = []
	var tell := func(w: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, w])
	if M._arg("december") == "1":
		await _december(tell)
		return
	# SIX TAPS, and the reload
	_wave([[3.4, 0.0], [4.6, 0.7], [5.8, -0.6], [7.0, 0.3], [8.0, -0.4]], 1.7)
	tell.call("begin")
	await _play(5.75, func(t: float) -> void:
		if t > 0.3 and h.kit.reload_t <= 0.0 and h.kit.reloads == 0:
			_to_near()
			h.auto_attack = true
		else:
			h.auto_attack = false)
	h.auto_attack = false
	tell.call("fan")
	for m in foes_.duplicate():
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) > 7.0:
			M._monsters.list.erase(m)
			m.queue_free()
			foes_.erase(m)
	_wave([[4.0, 0.0], [4.6, 0.15], [5.2, -0.1], [5.8, 0.1]], 2.4)
	await _play(1.7, func(t: float) -> void:
		var m = _nearest()
		h.touch_aim = {} if m == null else {1: m.world}
		if t > 0.35 and t < 0.45:
			_to_near()
		h.auto_whirl = t > 0.45 and t < 0.6)
	h.auto_whirl = false
	print("FILM fans sent: %d, the lights left %d" % [h.uses[1], h.kit.loaded])
	_clear_waits()
	# THE WHIRL THROUGH A PACK
	_pack([[2.6, 0.5], [3.1, -0.9], [2.0, 2.1], [0.9, -2.7], [-0.7, 2.6], [-1.5, -2.2], [-2.6, 0.7], [3.6, 1.9], [4.5, -0.1], [4.4, -2.1], [5.3, 1.1], [5.9, -0.9], [2.9, 3.4], [6.6, 0.4], [-2.4, -1.0], [1.6, -3.7]], 0.5, 1.25)
	await _play(0.35)
	h.aim_hold.start(side, "test")
	tell.call("whirl")
	await _play(3.25, func(t: float) -> void:
		h.auto_dir = Vector2(0.62, 0.1) if t > 0.7 and t < 2.7 else Vector2.ZERO)
	h.aim_hold.let_go()
	h.auto_dir = Vector2.ZERO
	await _play(0.85)
	h.aim_hold.clear()
	_clear_waits()
	# THE WHIRL AT ONE BIG ENEMY
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	var small := _kinds
	_kinds = [M._arg("big") if M._arg("big") != "" else "brute"]
	_pack([[3.3, 0.0]], 0.8, 1e5)
	_kinds = small
	await _play(0.3)
	h.aim_hold.start(side, "test")
	tell.call("big")
	await _play(2.9)
	h.aim_hold.let_go()
	await _play(1.4)
	h.aim_hold.clear()
	tell.call("end")
	print("SOUNDS ", JSON.stringify(h.sfx.told))
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_still)


func _snap_(w: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/cyl_%s_%s.png" % [dir, M._arg("floor"), w])


## (as his thumb leads him, on the picture: `u`, as long as the stick is pushed)
func _goes(u: Vector2, secs: float) -> void:
	h.auto_dir = u
	await _play(secs)
	h.auto_dir = Vector2.ZERO


## (he runs back to `to`, by himself, `most` seconds at most)
func _back(to: Vector2, most: float) -> void:
	var t := 0.0
	while t < most and h.world.distance_to(to) > 0.25:
		var d: Vector2 = Iso.to_screen(to.x, to.y) - Iso.to_screen(h.world.x, h.world.y)
		h.auto_dir = d.normalized()
		await _play(1.0 / 30.0)
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO


func _december(tell: Callable) -> void:
	var room: Vector2 = h.world
	preload("res://scripts/hud.gd").FILM_CLEAR = true
	tell.call("begin")
	await _play(2.65)
	tell.call("glide")
	await _goes(Vector2(0.9, 0.45).normalized() * 0.24, 1.9)
	tell.call("run")
	await _goes(Vector2(-1.0, 0.1).normalized(), 0.95)
	await _goes(Vector2(0.2, -1.0).normalized(), 0.45)
	await _back(room, 1.6)
	await _play(0.4)
	tell.call("six")
	h._turn(side)
	_wave([[3.4, 0.0], [4.4, 0.6], [5.2, -0.5], [6.0, 0.4], [6.8, -0.3], [4.6, 3.2], [3.9, -3.4]], 0.9)
	await _play(6.1, func(_t: float) -> void:
		if h.kit.reload_t <= 0.0 and h.kit.reloads == 0:
			_to_near()
		h.auto_attack = h.kit.reload_t <= 0.0 and h.kit.reloads == 0)
	h.auto_attack = false
	tell.call("two")
	h.kit.loaded = 2
	_wave([[4.2, 0.4], [5.0, -0.5]], 0.9)
	await _play(1.45, func(_t: float) -> void:
		if h.kit.reload_t <= 0.0:
			_to_near()
		h.auto_attack = h.kit.reload_t <= 0.0)
	h.auto_attack = false
	await _goes(Vector2(-1.0, -0.2).normalized(), 0.7)
	await _goes(Vector2(-0.3, 1.0).normalized(), 0.55)
	await _back(room, 1.2)
	await _play(1.0)
	tell.call("last")
	for m in foes_.duplicate():
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 2.5:
			M._monsters.list.erase(m)
			m.queue_free()
			foes_.erase(m)
	await _play(1.9)
	tell.call("end")
	print("SOUNDS ", JSON.stringify(h.sfx.told))
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_still)
