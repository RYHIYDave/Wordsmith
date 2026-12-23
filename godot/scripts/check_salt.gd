## THE SALT FLAT'S PICTURES (`--only=salt --desert=1 --place=salt --shots=<dir> --phone=1266x585 --touch=1`): as the phone shows them:
## flat.png (he comes out onto it), horde.png, warning.png, burst.png, open.png; `--pic=<name>` for one of them. The monsters stand in
## for the desert's own.
extends RefCounted


## The place `a` tiles across the screen and `b` down it from `p`, on the floor's own x and y.
func _at(p: Vector2, a: float, b: float) -> Vector2:
	return p + Vector2(a + b, b - a) / sqrt(2.0)


func run(main, hero, dir: String) -> void:
	var S = main.salt
	if S == null:
		print("SALT WRONG: the switch is off (--desert=1 --place=salt)")
		return
	main.loot.taught = true
	for m in main._monsters.list:
		m.set_meta("spot", m.world)
	hero.walked = 9999.0
	# (the place's name come and gone; out of the horde's reach till then)
	hero.world = Vector2(90, 6)
	hero.home = hero.world
	await main._wait(6.0)
	var cam: Vector2 = hero._cam.offset
	for k in ["flat", "horde", "warning", "burst", "open"]:
		if main._arg("pic") != "" and main._arg("pic") != k:
			continue
		var s: Array = S.land["spots"][k]
		var at := Vector2(s[0], s[1])
		hero.world = at
		hero.home = at
		var here := 0
		for m in main._monsters.list:
			if is_instance_valid(m) and not m.dead and (m.get_meta("spot") as Vector2).distance_to(at) < 14.0:
				m.world = m.get_meta("spot")
				here += 1
		hero._cam.offset = cam
		S.wake = {}
		match k:
			"warning":
				S.wake = {"tip": _at(at, 1.75, -0.55), "dir": Vector2(at - _at(at, 1.75, -0.55)).normalized(), "len": 11.5}
			"burst":
				S.shatter(_at(at, 3.9, 0.4), 6.2)
				S.stand("burst", at)
				hero._cam.offset = cam + Vector2(70, -96)
			"open":
				S.shatter(_at(at, 3.6, -6.4), 4.6)
				for e in [[6.6, -5.6], [12.2, -4.0], [-5.2, -7.6], [-10.3, -6.4], [-11.6, -5.2]]:
					S.shatter(_at(at, e[0], e[1]), 3.4)
				for p in ["gate3", "gate2", "gate1", "open"]:
					S.stand(p, at)
				hero._cam.offset = cam + Vector2(0, -132)
		await main._wait(0.75)
		hero.life = hero.max_life
		# (rings where he has just stepped, and where nobody walked)
		for i in 4:
			S.ring(hero.world - Vector2(0.55, -0.1) * i, 44.0, 0.12 + 0.3 * i)
		if k == "warning":
			for i in 9:
				S.ring(_at(at, 3.0 + 1.1 * i + 1.3 * sin(i * 2.3), -1.0 - 0.42 * i + 1.7 * cos(i * 3.1)), 70.0, 0.15 + 0.11 * fmod(i * 3.7, 7.0))
		await main.get_tree().process_frame
		await main.get_tree().process_frame
		await RenderingServer.frame_post_draw
		main.get_viewport().get_texture().get_image().save_png(dir + "/" + k + ".png")
		print("SALT %s: %d monsters" % [k, here])
	print("SALT DONE")
