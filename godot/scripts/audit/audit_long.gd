## AUDIT ONLY: LONG PLAY (`--only=audit_long --cls=<c> --trial=6`): town, a floor played by the autopilot for WS_LONG_LEG seconds of
## game time, back to town, the next floor..., until WS_LONG_MIN minutes of game time. At every arrival in town: memory, nodes,
## objects, textures, and the town's frame time over 90 frames. Lines LONGAUDIT.
extends "res://scripts/audit/audit_run.gd"


func _town_mark(i: int, gt: float) -> void:
	var t0 := Time.get_ticks_usec()
	await M.go_to(M.home_place(), "gate")
	var load_ms := (Time.get_ticks_usec() - t0) / 1000.0
	await M._wait(1.0)
	var last := Time.get_ticks_usec()
	var ft: Array = []
	for k in 90:
		await M.get_tree().process_frame
		var now := Time.get_ticks_usec()
		ft.append((now - last) / 1000.0)
		last = now
	ft.sort()
	print("LONGAUDIT visit %d at %.1f min of game: town load %.0f ms, town frame median %.1f ms; nodes %d, objects %d, orphan nodes %d, mem %.0f MB, tex %.0f MB, fx children %d" % [i, gt / 60.0, load_ms, ft[45],
		int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)), int(Performance.get_monitor(Performance.OBJECT_COUNT)), int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)),
		Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, M.fx.get_child_count()])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	rec = Rec.new()
	rec.M = M
	rec.h = h
	M.add_child(rec)
	CAP = float(OS.get_environment("WS_LONG_LEG")) if OS.has_environment("WS_LONG_LEG") else 120.0
	var mins := float(OS.get_environment("WS_LONG_MIN")) if OS.has_environment("WS_LONG_MIN") else 30.0
	var gt := 0.0
	var i := 0
	var floors := [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
	while gt < mins * 60.0:
		await _town_mark(i, gt)
		var f: int = floors[i % floors.size()]
		await M.go_to("floor%d" % f, "down")
		await M._wait(2.0)
		var r := await _play(f, 0.2)
		gt += float(r["t"]) + 4.0
		print("LONGAUDIT leg %d floor %d: %d of %d, %.0f s" % [i, f, r["dead"], r["all"], r["t"]])
		i += 1
	await _town_mark(i, gt)
	print("LONGAUDIT done")
