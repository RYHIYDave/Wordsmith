## A HERO IN THE MIDST OF A CROWD OF FORTY (`--only=thickcrowd --run=1 --hordes=1 --crowdpace=0 --floor=floor6 --cls=warrior,mage --shots=<dir>`, with the heroes' switches): does one see him at
## once, and what the scripts cost a frame there: <dir>/crowd_<cls>_<n>.png; a line each, THICK.
extends "res://scripts/check_horde_cost.gd"

const HeroEdge := preload("res://scripts/hero_edge.gd")


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	RenderingServer.frame_pre_draw.connect(_drawn)
	for c in M._arg("cls").split(","):
		M._build(M._arg("floor"), "start")
		M._arrived()
		await M._wait(0.8)
		M.set_class(c, true)
		M._kit_look()
		M.loot.level = 20
		M.loot.derive()
		h.loadout.set_level(20, false)
		M._w_put(h, 0, "front", ["flame"] if false else ["fire" if c == "warrior" else "frost"])
		h.loadout.put(1, "front", "fire" if c == "warrior" else "frost")
		M.loot.words = {}
		M.trial = 1
		M._hud.lesson_t = -1.0
		M._hud._lesson_told = true
		for round_ in 12:
			for d in load("res://scripts/talents.gd").tree(c)["talents"]:
				if load("res://scripts/talents.gd").take_problem(c, M.loot.talent_level(), h.talents, str(d["id"])) == "":
					h.talents.append(str(d["id"]))
		h.talents_changed()
		h.unhurt = true
		if M.sight != null:
			M.sight.see_all()
		var mgr = M._monsters
		var kind := "dagger"
		if mgr.horde != null:
			for q in mgr.horde.crowds:
				q["state"] = "done"
				kind = str(q["kind"]) if M._arg("kinds") == "" else M._arg("kinds")
		for m in mgr.list.duplicate():
			mgr.take_off(m)
		var f = load("res://scripts/check_ranger_run.gd").new()
		f.M = M
		f.h = h
		h.world = M._free_near(f._open_spot(6))
		h._place()
		var n := 0
		for i in 400:
			if n >= 40:
				break
			var p: Vector2 = h.world + Vector2.from_angle(i * 2.39996) * (0.9 + 0.33 * sqrt(float(i)))
			if mgr.clear(p.x, p.y, 0.3) and mgr.horde.one(kind, p, {}) != null:
				n += 1
		for m in mgr.list:
			m.life = 1e6
			m.max_life = 1e6
		await M._wait(4.0)
		for k in 6:
			h.auto_attack = k % 3 != 2
			h.auto_whirl = k % 3 == 2
			await M._wait(0.34)
			if k in [1, 4]:
				HeroEdge.ON = false
				await M.get_tree().process_frame
				await M.get_tree().process_frame
				if h._edge != null and h._edge._on != null:
					h._edge._on.visible = false
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/crowd_%s_%d_without.png" % [dir, c, k])
				HeroEdge.ON = true
				await M.get_tree().process_frame
				await M.get_tree().process_frame
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/crowd_%s_%d.png" % [dir, c, k])
		var r0: Dictionary = await _measure(60)
		for i in 5:
			h.auto_attack = true
			await M._wait(0.1)
		var r: Dictionary = await _measure(60)
		var near: int = mgr.list.filter(func(m): return m.world.distance_to(h.world) < 4.5).size()
		print("THICK %s: %d %s awake, %d within 4.5 tiles, %d before him | scripts a frame %.2f ms (95 of 100 under %.2f), the monsters' own %.2f; as he strikes %.2f (%.2f) | draw calls %.0f" % [c, n, kind, near,
			HeroEdge.covered(h), r0["all"], r0["p95"], r0["mon"], r["all"], r["p95"], r["draws"]])
	print("THICK DONE")
