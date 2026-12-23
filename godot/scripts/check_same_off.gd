## THE SWITCHES OFF, THE GAME IS WHAT IT WAS (`--only=sameoff --shots=<dir>`, `--floor=N` one of them, 0 the town): the town and floors 5, 8, 11,
## 14, 17, 19, each with the same dice: as he comes in; before the floor's boss, asleep; two seconds into the fight. Run it here and on the build it
## is held against (this file and its line in main.gd put there), and hold the pictures against each other, dot for dot.
extends RefCounted


func run(main, hero, dir: String) -> void:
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


func _frames(main, n: int) -> void:
	for i in n:
		await main.get_tree().process_frame


func _shot(main, path: String) -> void:
	await RenderingServer.frame_post_draw
	main.get_viewport().get_texture().get_image().save_png(path)
