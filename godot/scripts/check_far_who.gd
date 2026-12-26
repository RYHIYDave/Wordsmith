## WHO STANDS OUT ON A BOSS'S GROUND (`--only=farwho --boss=scraper|cantor|crier --shots=<dir>`): the four who shoot, each alone in the middle of that ground, for choosing whom to film.
extends RefCounted

const Save := preload("res://scripts/save.gd")

func run(M, _h, dir: String) -> void:
	var f: int = {"scraper": 13, "cantor": 8, "crier": 11}[M._arg("boss")]
	for c in ["ranger", "mage", "spellslinger", "cannoneer"]:
		M.set_class(c, true)
		Save.restore_run(M, M.trial_run(c, f))
		M.loot.derive()
		if str(M.place) != "floor%d" % f:
			await M.go_to("floor%d" % f, "down")
			await M._wait(1.0)
		var h = M.hero
		h.unhurt = true
		var boss = null
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss:
				boss = m
		if boss != null:
			for r in M.map.rooms:
				if r["kind"] == "boss":
					h.set_meta("home", Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0))
			for m in M._monsters.list.duplicate():
				M._monsters.list.erase(m)
				m.queue_free()
		h.world = M._free_near(h.get_meta("home", h.world))
		h._place()
		h._turn(Vector2(1, 0.2).normalized())
		await M._wait(1.0)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/who_%s.png" % [dir, c])
	print("FARWHO done")
