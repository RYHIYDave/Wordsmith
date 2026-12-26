## THE SWITCHES OFF, THE GAME IS WHAT IT WAS (`--only=sameoff --shots=<dir>`, `--floor=N` one of them, 0 the town): the town and floors 5, 8, 11,
## 14, 17, 19, each with the same dice: as he comes in; before the floor's boss, asleep; two seconds into the fight. Run it here and on the build it
## is held against (this file and its line in main.gd put there), and hold the pictures against each other, dot for dot.
## `--every=1`: every floor's bosses, 1 to 20 (or `--floors=3,4`): each asleep, and six pictures of the first six seconds of his fight on a hero who
## stands still beside him, his moves among them (tools/same_off.sh runs both builds and holds them against each other).
extends RefCounted


func run(main, hero, dir: String) -> void:
	if main._arg("every") == "1":
		await _every(main, hero, dir)
		return
	var one: String = main._arg("floor")
	for n in [0, 5, 8, 11, 14, 17, 19]:
		if one != "" and int(one) != n:
			continue
		seed(1000 + n)
		main.go_to("town" if n == 0 else "floor%d" % n, "down")
		await _frames(main, 60)
		await _shot(main, "%s/same_%02d_a.png" % [dir, n])
		var boss = null
		for m in main._monsters.list if main._monsters != null else []:
			if is_instance_valid(m) and m.boss:
				boss = m
		if boss == null:
			print("SAMEOFF %d: no boss laid" % n)
			continue
		hero.max_life = 1e6
		hero.life = 1e6
		hero.world = boss.world + Vector2(2.5, 2.5)
		seed(2000 + n)
		await _frames(main, 20)
		await _shot(main, "%s/same_%02d_b.png" % [dir, n])
		seed(3000 + n)
		boss.state = "chase"
		await _frames(main, 75)
		await _shot(main, "%s/same_%02d_c.png" % [dir, n])
		print("SAMEOFF %d: %s at %s, %s" % [n, boss.kind, boss.world, boss.art.name])


func _every(main, hero, dir: String) -> void:
	# (the floor's laying is dealt anew at every visit: here always the same one)
	main.visit_roll = false
	for n in (Array(main._arg("floors").split(",")).map(func(q): return int(q)) if main._arg("floors") != "" else range(1, 21)):
		seed(1000 + n)
		main.visit_next = 1000 + n
		# (no floor is laid the same twice running: whatever the game opened on is forgotten)
		preload("res://scripts/new_floor.gd").last = {}
		main.go_to("floor%d" % n, "down" if n > 1 else "start")
		await _frames(main, 60)
		hero.max_life = 1e6
		hero.life = 1e6
		var bosses: Array = main._monsters.list.filter(func(m): return is_instance_valid(m) and (m.boss or (m.art != null and str(m.art.name).begins_with("turnkey")) or m.kind in ["stoker", "warchief", "mistwolf", "keyblade", "keyflame"]))
		if bosses.is_empty():
			print("SAMEOFF %d: no boss laid" % n)
		for b in bosses:
			if not is_instance_valid(b) or b.dead:
				continue
			hero.world = b.world + Vector2(2.0, 1.0)
			seed(2000 + n)
			await _frames(main, 20)
			await _shot(main, "%s/every_%02d_%s_00.png" % [dir, n, b.kind])
			seed(3000 + n)
			b.waits = false
			b.state = "chase"
			for k in 6:
				await _frames(main, 30)
				if not is_instance_valid(b):
					break
				hero.life = 1e6
				await _shot(main, "%s/every_%02d_%s_%02d.png" % [dir, n, b.kind, k + 1])
			var mv = b.h2.get("act") if is_instance_valid(b) and b.h2 != null else null
			print("SAMEOFF %d: %s drawn from %s, %s, %s" % [n, b.kind, b.art.name, b.world, mv])
			b.life = 0.0
			b._die()
			await _frames(main, 10)


func _frames(main, n: int) -> void:
	for i in n:
		await main.get_tree().process_frame


func _shot(main, path: String) -> void:
	await RenderingServer.frame_post_draw
	main.get_viewport().get_texture().get_image().save_png(path)
