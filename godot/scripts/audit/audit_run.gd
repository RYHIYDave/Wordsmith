## AUDIT ONLY (branch audit/playthrough, never merged): the autopilot (check_autorun.gd) through floors FROM..TO or endless, each
## floor's laying forced where WS_AUDIT_LAYS names one ("1:floor1v4_n2,2:floor2v3_n1"), with a frame recorder beside it:
## wall-clock time per frame, Godot's own counters, and how long each floor took to load. Written to <shots>/perf_<cls>_<tag>.csv
## and <shots>/floors_<cls>.txt.  `--only=audit --cls=<c>` (main.gd's one added line).
extends "res://scripts/check_autorun.gd"

var rec: Node
var out_rows: PackedStringArray = []
var tag := ""
var summary: PackedStringArray = []


class Rec extends Node:
	var on := false
	var last := 0
	var rows: PackedStringArray
	var tag := ""
	var M
	var h
	var inv_frames := 0
	var closed := 0
	func _ready() -> void:
		# (the gear screen holds the game; a word come by opens it as he arrives or as a boss falls, while the autopilot waits on the
		# game's own clock (main.gd _wait), which a held game never runs out: closed here after a second, as a player presses DONE)
		process_mode = Node.PROCESS_MODE_ALWAYS
	func _process(_d: float) -> void:
		if M._inv != null and M._inv.visible:
			inv_frames += 1
			if inv_frames > 30:
				M._inv.toggle()
				closed += 1
				print("AUDIT   the gear screen, up on its own, closed by the watcher (%d) in %s" % [closed, M.place])
				inv_frames = 0
		else:
			inv_frames = 0
		# (HIS AIM AS A PHONE'S AIM HELP GIVES IT, touch.gd: the nearest awake monster in sight within 10 tiles; without it his kit
		# shoots at the nearest one whether or not a wall stands between (kit.gd _aim), which no phone player meets)
		# (only while he is attacking, as a thumb on the attack button: set all the time, it holds the Mage still, which no phone does)
		if not h.auto_whirl:
			h.touch_aim = {}
		elif M._monsters != null and h.alive and not M.get_tree().paused and not OS.has_environment("WS_NO_AIMHELP"):
			var best = null
			var bd := 10.0
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.state != "rise" and h.world.distance_to(m.world) < bd and M._monsters.friend_sees(h.world, m):
					bd = h.world.distance_to(m.world)
					best = m
			h.touch_aim = {0: best.world, 1: best.world, 2: best.world} if best != null else {}
		var now := Time.get_ticks_usec()
		if last == 0:
			last = now
			return
		var ft := (now - last) / 1000.0
		last = now
		if not on:
			return
		var alive := 0
		var near_boss := 0
		if M._monsters != null:
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead:
					alive += 1
					if m.boss and h.world.distance_to(m.world) < 9.0:
						near_boss = 1
		rows.append("%s,%.2f,%.2f,%.2f,%d,%d,%d,%d,%.1f,%.1f,%d,%d,%s" % [tag, ft,
			Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0,
			Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS) * 1000.0,
			int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)),
			int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME)),
			int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)),
			int(Performance.get_monitor(Performance.OBJECT_COUNT)),
			Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0,
			Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0,
			alive, near_boss, M.place])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	rec = Rec.new()
	rec.M = M
	rec.h = h
	M.add_child(rec)
	var k := float(OS.get_environment("WS_AUTORUN_LIFE")) if OS.has_environment("WS_AUTORUN_LIFE") else 0.2
	var lays := {}
	for p in OS.get_environment("WS_AUDIT_LAYS").split(",", false):
		var kv := p.split(":")
		lays[int(kv[0])] = kv[1]
	var t_all := Time.get_ticks_msec()
	if OS.has_environment("WS_AUTORUN_ENDLESS"):
		var prev := 20
		for e in range(1, int(OS.get_environment("WS_AUTORUN_ENDLESS")) + 1):
			M.endless = e
			M.endless_floor = M.endless_floor_for(e, prev)
			M.in_endless = true
			var ef: int = M.endless_floor
			await _audit_floor(ef, "down" if ef > 1 else "start", "e%d" % e, k, lays)
			prev = ef
	else:
		var last := int(OS.get_environment("WS_AUTORUN_TO")) if OS.has_environment("WS_AUTORUN_TO") else 5
		var first := int(OS.get_environment("WS_AUTORUN_FROM")) if OS.has_environment("WS_AUTORUN_FROM") else 1
		for f in range(first, last + 1):
			await _audit_floor(f, "down" if f > 1 else "stairs", "f%d" % f, k, lays)
	summary.append("AUDIT %s all done in %.0f s wall, %d to look at" % [h.cls, (Time.get_ticks_msec() - t_all) / 1000.0, n_bad])
	print(summary[-1])
	var fa := FileAccess.open(dir + "/floors_%s.txt" % h.cls, FileAccess.WRITE)
	fa.store_string("\n".join(summary) + "\n")
	fa.close()
	var fb := FileAccess.open(dir + "/perf_%s.csv" % h.cls, FileAccess.READ_WRITE)
	if fb != null:
		fb.seek_end()
		fb.store_string("\n".join(rec.rows) + "\n")
		fb.close()


func _audit_floor(f: int, arrive: String, t: String, k: float, lays: Dictionary) -> void:
	if lays.has(f):
		M.visit_keep = {"place": "floor%d" % f, "seed": -1, "layout": lays[f]}
	rec.on = true
	rec.tag = t + "_load"
	var t0 := Time.get_ticks_usec()
	await M.go_to("floor%d" % f, arrive)
	var load_ms := (Time.get_ticks_usec() - t0) / 1000.0
	await M._wait(2.0)
	var lay := str(M.files_of("floor%d" % f))
	rec.tag = t
	var w0 := Time.get_ticks_msec()
	var r := await _play(f, k)
	var ok: bool = r["boss"] and r["stalls"] <= 3 and r["dead"] * 10 >= r["all"] * 8
	if not ok:
		n_bad += 1
	var way: String = r["way"]
	if M.ways != null and is_instance_valid(M.ways):
		way += " (ways: %s, state '%s')" % [M.ways.way_kind(), M.ways.state]
	var rss := 0
	for l in FileAccess.get_file_as_string("/proc/self/status").split("\n"):
		if l.begins_with("VmRSS:"):
			rss = int(l.split(":")[1].strip_edges().split(" ")[0]) / 1024
	way += "; mem %.0f MB, tex %.0f MB, objects %d, nodes %d" % [Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, int(Performance.get_monitor(Performance.OBJECT_COUNT)), int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))]
	var line := "AUDIT %s %s (floor %d, laying %s) %s: %d of %d monsters, boss %s, %d stalls, %.0f s game, %.0f s wall, load %.0f ms, the way on %s" % [h.cls, t, f, lay, "OK" if ok else "LOOK", r["dead"], r["all"], "dead" if r["boss"] else "alive", r["stalls"], r["t"], (Time.get_ticks_msec() - w0) / 1000.0, load_ms, way]
	print(line)
	summary.append(line)
	# (the frames written floor by floor, so that a run stopped part way keeps what it had)
	var fb := FileAccess.open(dir + "/perf_%s.csv" % h.cls, FileAccess.READ_WRITE if FileAccess.file_exists(dir + "/perf_%s.csv" % h.cls) else FileAccess.WRITE)
	if fb.get_length() == 0:
		fb.store_string("tag,frame_ms,process_ms,physics_ms,draws,objects_drawn,nodes,objects,mem_mb,texmem_mb,alive,near_boss,place\n")
	fb.seek_end()
	fb.store_string("\n".join(rec.rows) + "\n")
	fb.close()
	rec.rows = PackedStringArray()
	rec.tag = t + "_after"
