## WHAT AN AWAKE MONSTER COSTS (HORDES, horde.gd): `--only=hordecost --trial=9 --floor=floor9 --shots=<dir>`. N of them awake round the hero
## on one screen, he standing unhurt, his blows none: the milliseconds of script a frame (from the frame's start to the moment the picture
## is handed over: every _process and every _draw), the monsters' own share of it, and the draw calls. WS_HC_N="0 25 50 100 150",
## WS_HC_KIND the kind called up ("dagger"), WS_HC_WHO "today rabble": today's monsters, the rabble. A line each, HORDECOST.
extends RefCounted

var M
var h
var _t0 := 0
var _t1 := 0


func _drawn() -> void:
	_t1 = Time.get_ticks_usec()


func _env(k: String, d: String) -> String:
	return OS.get_environment(k) if OS.has_environment(k) else d


static func mid(a: Array) -> float:
	if a.is_empty():
		return 0.0
	a.sort()
	return a[a.size() / 2]


func _measure(frames: int) -> Dictionary:
	var all: Array = []
	var mon: Array = []
	var draws: Array = []
	var mgr = M._monsters
	mgr.set_process(false)
	for i in frames:
		await M.get_tree().process_frame
		_t0 = Time.get_ticks_usec()
		if not h.alive:
			h.revive(4.0)
		mgr._process(1.0 / 60.0)
		var a := Time.get_ticks_usec()
		await RenderingServer.frame_post_draw
		if i < 4:
			continue
		mon.append((a - _t0) / 1000.0)
		all.append((_t1 - _t0) / 1000.0)
		draws.append(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
	mgr.set_process(true)
	var worst: Array = all.duplicate()
	worst.sort()
	return {"all": mid(all), "mon": mid(mon), "draws": mid(draws), "p95": worst[int(worst.size() * 0.95)]}


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	RenderingServer.frame_pre_draw.connect(_drawn)
	if OS.has_environment("WS_HC_FLOORS"):
		await _floors(OS.get_environment("WS_HC_FLOORS").split(" ", false), dir)
		return
	var kind := _env("WS_HC_KIND", "dagger")
	var frames := int(_env("WS_HC_FRAMES", "36"))
	var where: String = M._arg("floor") if M._arg("floor") != "" else "floor9"
	for who in _env("WS_HC_WHO", "today rabble").split(" ", false):
		M._build(where, "start")
		M._arrived()
		await M._wait(0.8)
		var mgr = M._monsters
		if mgr.horde != null:
			for c in mgr.horde.crowds:
				c["state"] = "done"
		var r0: Dictionary = await _measure(frames)
		print("HORDECOST %-6s the floor as he comes in, %d asleep on it | scripts %6.2f ms | the monsters' own %6.2f ms | draw calls %5.0f" % [who, mgr.list.size(), r0["all"], r0["mon"], r0["draws"]])
		# (the floor's own put away, so that what is measured is the awake ones alone)
		if _env("WS_HC_ALONE", "1") == "1":
			for m in mgr.list.duplicate():
				mgr.take_off(m)
		var k := 0
		for ns in _env("WS_HC_N", "0 25 35 50 100 150").split(" ", false):
			var n := int(ns)
			var tries := 0
			while k < n and tries < 20000:
				tries += 1
				var p: Vector2 = h.world + Vector2.from_angle(randf() * TAU) * randf_range(1.5, 8.0)
				if not mgr.clear(p.x, p.y, 0.3) or not mgr.sees(h.world, p):
					continue
				var m = mgr.call_up(kind, p, -1, h.world - p) if who == "today" else mgr.horde.one(kind, p, {})
				if m == null:
					break
				k += 1
			await M._wait(0.7)
			var r: Dictionary = await _measure(frames)
			print("HORDECOST %-6s %-8s awake %3d | scripts %6.2f ms (95 of 100 under %6.2f) | the monsters' own %6.2f ms | draw calls %5.0f" % [who, kind, k, r["all"], r["p95"], r["mon"], r["draws"]])
			if _env("WS_HC_PARTS", "") == str(n):
				await _parts(frames)
			if dir != "" and n in [35, 100]:
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/cost_%s_%d.png" % [dir, who, n])
	print("HORDECOST DONE")


## What of the rest goes with the awake ones: each part of the scene let rest and hidden in turn (WS_HC_PARTS=<how many awake>).
func _parts(frames: int) -> void:
	var them: Array = M._monsters.list.duplicate()
	var parts := {"the monsters' pictures": them}
	for c in M._place.get_children() + M.get_children() + h.get_children():
		if c == M._monsters or c == h or c == M._place or c == M._monsters.stands:
			continue
		var sc = c.get_script()
		if sc != null and (c is CanvasItem or c is CanvasLayer):
			parts[str(sc.resource_path.get_file())] = [c]
	for k in parts:
		var was: Array = []
		for c in parts[k]:
			if is_instance_valid(c):
				was.append([c, c.process_mode, c.visible])
				if c is Object and k != "the monsters' pictures":
					c.process_mode = Node.PROCESS_MODE_DISABLED
				c.visible = false
		var sg = M.sight.process_mode if M.sight != null else 0
		if k == "the monsters' pictures" and M.sight != null:
			M.sight.process_mode = Node.PROCESS_MODE_DISABLED
		var r: Dictionary = await _measure(frames / 2)
		print("HORDECOST   without %-26s scripts %6.2f ms | draw calls %5.0f" % [k, r["all"], r["draws"]])
		for q in was:
			q[0].process_mode = q[1]
			q[0].visible = q[2]
		if M.sight != null:
			M.sight.process_mode = sg


## EACH FLOOR AT ITS FULLEST (WS_HC_FLOORS="1 2 3"): the place of its biggest crowd, its packs about it put away: the frame without the crowd,
## and with as many of it round him as ever stand at once.
func _floors(which: Array, dir: String) -> void:
	var frames := int(_env("WS_HC_FRAMES", "40"))
	for f in which:
		M._build("floor%s" % f, "start")
		M._arrived()
		await M._wait(0.6)
		var mgr = M._monsters
		var H = mgr.horde
		var c: Dictionary = H.crowds.back() if not H.crowds.is_empty() else {}
		if c.is_empty():
			print("HORDECOST floor %s: no crowd" % f)
			continue
		for o in H.crowds:
			o["state"] = "done"
		for m in mgr.list.duplicate():
			if is_instance_valid(m) and not m.boss and m.world.distance_to(c["at"]) < 16.0:
				mgr.take_off(m)
		h.world = c["at"]
		h._place()
		H._figure(c["kind"])
		await M._wait(1.5)
		var r0: Dictionary = await _measure(frames)
		var k := 0
		for t in 4000:
			if k >= int(c["most"]):
				break
			var p: Vector2 = h.world + Vector2.from_angle(randf() * TAU) * randf_range(1.5, 6.5)
			if mgr.clear(p.x, p.y, 0.3) and mgr.sees(h.world, p) and H.one(c["kind"], p, {}) != null:
				k += 1
		await M._wait(2.5)
		var r: Dictionary = await _measure(frames)
		print("HORDECOST floor %-2s %-9s %3d at once | scripts %6.2f ms without, %6.2f with them | the monsters' own %5.2f, %5.2f | draw calls %4.0f, %4.0f" % [f, c["kind"], k, r0["all"], r["all"], r0["mon"], r["mon"], r0["draws"], r["draws"]])
		if dir != "":
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_jpg("%s/full_%s.jpg" % [dir, f], 0.9)
	print("HORDECOST DONE")
