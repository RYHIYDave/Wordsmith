## THE FLOORS HER PAGE STANDS ON: --only=queenplate --shots=<dir> [--floor=2] --brawleranew=1 --mageanew=1. On floors 2, 4 and 18 the place of an open spot without anybody in it,
## then the Brawler and the Mage standing there: f<floor>_empty.png, _brawler.png, _mage.png, the same picture but for who stands (tools/heroes6_queen_page.py).
extends RefCounted


func run(M, h, dir: String, only: int = 0) -> void:
	h.unhurt = true
	M.loot.level = 40
	M.loot.taught = true
	h.walked = 50.0
	M.way_depth = 20
	for fl in ([only] if only > 0 else [2, 4, 18]):
		M.set_class("brawler", true)
		await M.go_to("floor%d" % fl, "start")
		await M._wait(1.0)
		if M.sight != null:
			M.sight.see_all()
		var t := 0.0
		while t < 9.0:
			for m in M._monsters.list:
				if is_instance_valid(m):
					m.state = "sleep"
					m.world = h.world + Vector2(70, 70)
					m._place()
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.life = h.max_life
		var at: Vector2 = h.world
		for who in ["brawler", "mage", "empty"]:
			if who != "empty":
				M.set_class(who, true)
			h.world = at
			h._turn(Vector2(1, 0))
			await M._wait(0.6)
			h.visible = who != "empty"
			Engine.time_scale = 0.0
			for i in 3:
				await M.get_tree().process_frame
			await M._snap("%s/f%d_%s.png" % [dir, fl, who])
			Engine.time_scale = 1.0
		h.visible = true
		print("QUEENPLATE floor %d: hero at %s on the screen" % [fl, h.get_global_transform_with_canvas().origin])
