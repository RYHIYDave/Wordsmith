## THE CANNONEER'S BARREL, picture by picture (`--only=barrel --shots=<dir>`; `--floor=`, `--spot=x,y`): set down before him as he looks towards us and as he looks away, nobody about; and at
## somebody three tiles off. Every picture of it: <dir>/<front|away|far>_<nnn>.png, nnn thirtieths of a second since he was told to; a print of where the barrel is seen in each.
extends "res://scripts/film_twelve.gd"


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
	stands = true
	side = Vector2(1, 1).normalized()
	_kinds = ["cultist"]
	who = "cannoneer"
	_no_one()
	var room := _place()
	await M._wait(1.5)
	await ready("cannoneer", [])
	M._kit_look()
	M.get_tree().process_frame.connect(_still)
	h.unhurt = true
	for q in [["front", Vector2(1, 0)], ["away", Vector2(-1, 0)], ["far", Vector2(1, -1).normalized()]]:
		_no_one()
		h.kit._clear_own()
		h.fx.clear()
		h.world = room
		h._place()
		h._turn(q[1])
		if q[0] == "far":
			side = q[1]
			_wave([[3.0, 0.0]], 0.0)
			for m in foes_:
				m.life = 1e6
				m.max_life = 1e6
		await M._wait(1.5)
		for i in 135:
			if q[0] != "far":
				h._turn(q[1]) if i < 2 else null
			h.auto_whirl = i < 1
			await M.get_tree().process_frame
			await RenderingServer.frame_post_draw
			if h.kit.kegs.size() > 0 and h.kit.look.has_method("seen_at"):
				print("BARREL %s %d: %d of them, picture %d, held %s, at %s of %s" % [q[0], i, h.kit.kegs.size(), h.kit._shown[1], h.kit.kegs[-1].get("held", false), h.kit.look.seen_at(h.kit.kegs[-1]).snappedf(0.01), Vector2(h.kit.kegs[-1]["x"], h.kit.kegs[-1]["y"]).snappedf(0.01)])
			var img: Image = M.get_viewport().get_texture().get_image()
			var c: Vector2 = h.get_global_transform_with_canvas().origin
			img.get_region(Rect2i(int(c.x) - 200, int(c.y) - 210, 440, 330).intersection(Rect2i(Vector2i.ZERO, img.get_size()))).save_png("%s/%s_%03d.png" % [dir, q[0], i])
	h.auto_whirl = false
	print("BARREL DONE")


func _no_one() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	_falls = {}
