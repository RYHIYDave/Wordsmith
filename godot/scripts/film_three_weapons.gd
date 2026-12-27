## THE WARRIOR'S THREE WEAPONS, FILMED (`--only=threefilm`, with --write-movie; tools/three_weapons_film.sh): bare, close, eight seconds each, sword, axe, hammer: three taps, the hold, swipe
## and hold into a pack. (film_twelve.gd's stage; FILM <second> <weapon> and ENDS on the log.)
extends "res://scripts/film_twelve.gd"


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to("floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	_kinds = ["cultist"]
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	await M._wait(5.0)
	M.get_tree().process_frame.connect(_still)
	var f0 := Engine.get_process_frames()
	for w in ["greatsword", "battleaxe", "warhammer"]:
		black.visible = true
		who = "warrior"
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m):
				M._monsters.list.erase(m)
				m.queue_free()
		foes_ = []
		_falls = {}
		h.big.stop()
		h.fx.kit.clear()
		h.fx.clear()
		await ready("warrior", [w])
		M._kit_look()
		for i in 3:
			for s_ in ["front", "behind"]:
				for j in h.loadout.slots(i, s_).size():
					h.loadout.take(i, s_, j)
		h.arm()
		M.loot.points = 0
		h.world = room
		h._place()
		M._touch.set_process(false)
		h.unhurt = true
		h._turn(side)
		_wave([[2.0, -0.3], [2.7, 0.5], [3.5, -0.4], [4.1, 0.4], [5.0, -0.2], [5.6, 0.5]], 1.9)
		await M._wait(0.25)
		black.visible = false
		print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, w])
		await _play(2.6, func(t: float) -> void:
			var in_ := fmod(t, 0.78)
			if in_ < 0.06 and t < 2.3:
				_to_near()
			h.auto_attack = t > 0.1 and t < 2.3 and in_ > 0.1 and in_ < 0.22)
		h.auto_attack = false
		_wave([[1.6, 0.0], [1.8, 0.8], [1.8, -0.8], [2.5, 0.4], [2.5, -0.4], [2.9, 0.0]], 1.2)
		await _play(2.2, func(t: float) -> void:
			h.auto_whirl = t > 0.35 and t < 0.9)
		h.auto_whirl = false
		_wave(SHORT + [[3.6, 0.9], [4.0, -0.9]], 0.8)
		h.aim_hold.start(side, "test")
		await _play(1.0, func(_t: float) -> void:
			if h.big.held():
				h.aim_hold.aim(side, -1.0, 4.4))
		h.aim_hold.let_go()
		await _play(2.2)
		h.aim_hold.clear()
		print("ENDS %s %.2f" % [w, (Engine.get_process_frames() - f0) / 30.0])
	print("FILM %.2f end" % ((Engine.get_process_frames() - f0) / 30.0))
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()
