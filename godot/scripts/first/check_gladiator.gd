## THE GLADIATOR WHERE HE IS NOT FIGHTING (`--only=gladlook --heroesfirst=1 --shots=<dir>`): his figure in the bag in both ways and with each look of his weapons, the crest at four steps of the crowd's
## favour, struck, falling, walking in town: a picture each, and on the log what does not hold. GLADLOOK <what> OK or WRONG.
extends "res://scripts/film_gladiator_two.gd"

const First := preload("res://scripts/first/first.gd")
const LOOKS := [["Iron Sword", 0], ["Steel Sword", 0], ["War Sword", 0], ["Iron Sword", 3]]


func _told(what_: String, ok: bool, more := "") -> void:
	print("GLADLOOK %s %s %s" % [what_, "OK" if ok else "WRONG", more])


func _shot(name_: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name_])


## (`--part=memory`, once with the switch off and once with it on) His pictures in hand after each of his moves, a way at a time, by file: width x height x the bytes a dot of its own format.
func _memory() -> void:
	var mem = load("res://scripts/check_memory.gd").new()
	mem._list("res://assets")
	for way in (["shield", "two"] if M._arg("way") == "" else [M._arg("way")]):
		Arms.arm(M.loot, way)
		M.loot.derive()
		h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
		h.arm()
		RenderingServer.render_loop_enabled = true
		await M._wait(0.3)
		for what_ in ["taps", "hold", "big", "roll"]:
			h.kit.favour = h.kit.full_at()
			if what_ == "big":
				h.aim_hold.start(side, "test")
				await _play(1.0)
				h.aim_hold.let_go()
			await _play(4.0 if what_ == "taps" else 2.5, func(t: float) -> void:
				h.auto_attack = what_ == "taps"
				h.auto_whirl = what_ == "hold" and t < 0.1
				if what_ == "roll" and t < 0.05:
					h.auto_roll = h.world + side * 2.0)
			h.auto_attack = false
		var by: Dictionary = mem.held()
		var his := {}
		for p in by:
			if "gladiator" in str(p):
				his[p] = by[p]
		print("GLADMEM %s %s: %.1f MB of his in %d files; all pictures the engine holds %.1f MB" % ["new" if First.on("gladiator") else "today", way, mem.sum(his), his.size(), mem.engine()])
		var dirs := {}
		for p in his:
			dirs[str(p).get_base_dir()] = float(dirs.get(str(p).get_base_dir(), 0.0)) + his[p] / 1048576.0
		print("GLADMEM   ", dirs)


func run(main, hero, d: String) -> void:
	RenderingServer.render_loop_enabled = false
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	_all_off()
	await ready("gladiator", [])
	h.unhurt = true
	h.world = _place()
	h._place()
	if M._arg("part") == "memory":
		await _memory()
		return
	for way in ["shield", "two"]:
		Arms.arm(M.loot, way)
		M.loot.derive()
		h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
		h.arm()
		h.kit.favour = 0.0
		await M._wait(0.3)
		_told(way + ": his new file", str(h.art._dir) == "res://assets/first/gladiator" and h.first != null and h.first.shows(), "%s, %d lists, %s grown" % [h.art._group_of, h.art.lists.size(), h.first.taller if h.first != null else "-"])
		for i in LOOKS.size():
			M.loot.gear["mainhand"]["base"] = LOOKS[i][0]
			M.loot.gear["mainhand"]["rarity"] = LOOKS[i][1]
			h.kit.favour = [0.0, 10.0, 20.0, 30.0][i]
			await M._wait(0.2)
			h._turn(Vector2(0, 1))
			await M._wait(0.1)
			RenderingServer.render_loop_enabled = true
			await M._wait(0.1)
			await _shot("%s_%s" % [way, h.kit.look_name])
			if i in [0, 3]:
				M._inv.toggle()
				M._inv.open_on(0)
				M._inv._page = "gear"
				await M._wait(0.4)
				await _shot("%s_bag_%d" % [way, i])
				M._inv.toggle()
			RenderingServer.render_loop_enabled = false
			await M._wait(0.1)
		# --- struck, and falling to the end
		RenderingServer.render_loop_enabled = true
		h.fling_pic = [46, 0.3]
		await M._wait(0.07)
		await _shot(way + "_struck")
		h.fling_pic = []
		h.alive = false
		for s in [0.9, 1.3, 1.6]:
			h._down_for = s
			await M.get_tree().process_frame
			await _shot("%s_fall_%.1f" % [way, s])
		for q in 3:
			h._down_for = 2.45
			await M.get_tree().process_frame
		_told(way + ": he falls in his own pictures", h.first.now.get("name", "") == "fall" and int(h.first.now["i"]) == int(h.first.now["L"]["n"]) - 1, str(h.first.now.get("i")))
		await _shot(way + "_fall_end")
		h.alive = true
		h._down_for = 0.0
		RenderingServer.render_loop_enabled = false
		await M._wait(0.2)
