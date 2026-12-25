## THE SWITCH OFF, NOTHING CHANGED (`--only=bigoff --shots=<dir>`): the same script run in this tree and in the release it was built on writes the same lines and pictures: every hero of level 10, his
## swipe (the button as the hands give it, and Space), his trees' words, his save, a picture of him and his buttons, the pause panel. Compare the two folders.
extends RefCounted


func run(M, h, dir: String) -> void:
	var out: Array = []
	M.run_seed = 4242
	seed(7)
	await M.go_to("floor2", "down")
	seed(7)
	await M.go_to("floor1", "start")
	await M._wait(1.4)
	for m in M._monsters.list:
		m.world = Vector2(-60, -60)
		m.state = "sleep"
	var T = load("res://scripts/talents.gd")
	for cls in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		seed(7)
		M.set_class(cls, true)
		M._kit_look()
		M.loot.level = 10
		M.loot.derive()
		h.loadout.set_level(10, false)
		h.unhurt = true
		h.world = Vector2(h.world.x, h.world.y).floor() + Vector2(0.5, 0.5)
		h.face = Vector2(1, 0)
		await M._wait(0.5)
		var s := "%s tree %s skills %s kit %s" % [cls, JSON.stringify(T.tree(cls)).md5_text(), JSON.stringify(M._hud._skills()).md5_text(), str([h.kit.max_charges, h.kit.charges]) if h.kit != null else "-"]
		var from: Vector2 = h.world
		h.auto_lunge = h.world + Vector2(4, 0)
		var way := ""
		for i in 24:
			await M.get_tree().process_frame
			if i % 6 == 0:
				way += str((h.world - from).snapped(Vector2(0.01, 0.01)))
		out.append(s + " swipe " + way + " cd %.2f" % (h._lunge_cd if h.kit == null else h.kit.cd[2]))
		out.append(JSON.stringify(load("res://scripts/save.gd").run_of(M)) if load("res://scripts/save.gd").has_method("run_of") else "-")
		h.world = from
		await M._wait(1.5)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/off_%s.png" % [dir, cls])
	M._mini.show_panel("pause")
	await M._wait(0.4)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/off_pause.png" % dir)
	var f := FileAccess.open(dir + "/off.txt", FileAccess.WRITE)
	f.store_string("\n".join(out))
	print("BIGOFF DONE")
