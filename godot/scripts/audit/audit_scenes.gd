## AUDIT ONLY: the game's speed, scene by scene, on a quiet machine: `--only=audit_scenes --cls=<c> --trial=11`. Each scene a stretch
## of frames recorded as audit_run.gd records them (wall-clock time per frame, Godot's counters); and how long each place takes to
## load. Written to <shots>/scenes_<cls>.csv; one line each, SCENEAUDIT.
extends RefCounted

const Words := preload("res://scripts/words.gd")
var M
var h
var rows: PackedStringArray = []
var dir := ""


func _frames(tag: String, n: int, each := Callable()) -> void:
	var last := Time.get_ticks_usec()
	var ft: Array = []
	for i in n:
		await M.get_tree().process_frame
		var now := Time.get_ticks_usec()
		var f := (now - last) / 1000.0
		last = now
		ft.append(f)
		if each.is_valid():
			each.call()
		var alive := 0
		if M._monsters != null:
			alive = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()
		rows.append("%s,%d,%.2f,%.2f,%d,%d,%d,%d,%.1f,%.1f,%d" % [tag, i, f, Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0,
			int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)), int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME)),
			int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)), int(Performance.get_monitor(Performance.OBJECT_COUNT)),
			Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, alive])
	var s := ft.duplicate()
	s.sort()
	var med: float = s[s.size() / 2]
	var spikes := 0
	for i in ft.size():
		if ft[i] > 4.0 * med and ft[i] > 50.0:
			spikes += 1
	print("SCENEAUDIT %s: %d frames, median %.1f ms, p95 %.1f, max %.1f (frame %d), hitches (>4x median) %d; draws %d, nodes %d, mem %.0f MB, tex %.0f MB" % [tag, n, med, s[int(n * 0.95)], s[-1], ft.find(s[-1]), spikes,
		int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)), int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)),
		Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0])
	M._snap(dir + "/%s_%s.png" % [h.cls, tag])


func _go(place: String, arrive: String) -> void:
	var t0 := Time.get_ticks_usec()
	await M.go_to(place, arrive)
	print("SCENEAUDIT load %s: %.0f ms" % [place, (Time.get_ticks_usec() - t0) / 1000.0])
	await _frames("after_load_" + place, 60)


func _boss():
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.boss:
			return m
	return null


func _fight(tag: String, n: int) -> void:
	h.unhurt = true
	h.auto_attack = true
	h.auto_whirl = true
	await _frames(tag, n, func():
		h.life = h.max_life
		var best = null
		var bd := INF
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < bd:
				bd = m.world.distance_to(h.world)
				best = m
		if best != null and bd > 0.01:
			h._turn((best.world - h.world).normalized()))
	h.auto_attack = false
	h.auto_whirl = false


class Closer extends Node:
	var M
	var n := 0
	func _ready() -> void:
		process_mode = Node.PROCESS_MODE_ALWAYS
	func _process(_d: float) -> void:
		if M._inv != null and M._inv.visible:
			n += 1
			if n > 30 and not M.get("_closer_off"):
				M._inv.toggle()
				print("SCENEAUDIT the gear screen, up on its own, closed in %s" % M.place)
				n = 0
		else:
			n = 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if OS.has_environment("WS_SCENE_FLOORS"):
		var c := Closer.new()
		c.M = main
		main.add_child(c)
	await M._wait(2.0)
	await _frames("start_" + M.place, 150)
	# THE TOWN, and the gear screen in it
	if OS.has_environment("WS_SCENE_FLOORS"):
		for f in Array(OS.get_environment("WS_SCENE_FLOORS").split(",")).map(func(x): return int(x)):
			await _go("floor%d" % f, "down" if f > 1 else "stairs")
			await _frames("floor%d_idle" % f, 60)
			var b = _boss()
			if b != null:
				h.world = b.world + Vector2(1.5, 0.0)
				await _fight("floor%d_boss" % f, 240)
				print("SCENEAUDIT boss %s on floor %d: tex %.0f MB after 240 frames beside him" % [b.def.get("name", b.kind), f, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0])
		var fb0 := FileAccess.open(dir + "/scenes_%s.csv" % h.cls, FileAccess.WRITE)
		fb0.store_string("tag,i,frame_ms,process_ms,draws,objects_drawn,nodes,objects,mem_mb,texmem_mb,alive\n" + "\n".join(rows) + "\n")
		fb0.close()
		print("SCENEAUDIT done")
		return
	await _go(M.home_place(), "gate")
	await _frames("town_idle", 150)
	M._inv.toggle()
	await _frames("town_gear_screen", 150)
	M._inv.toggle()
	await _frames("town_gear_closed", 60)
	# A MELD IN FRONT, for the crowds below
	var meld := Words.meld_of("lightning", "volatile")
	if meld == "":
		meld = "lightning"
	M.loot.words[meld] = int(M.loot.words.get(meld, 0)) + 2
	print("SCENEAUDIT meld %s put in front: %s %s" % [meld, h.loadout.put(0, "front", meld), h.loadout.put(1, "front", meld)])
	# FLOORS, each loaded, idle at its start, and its boss's fight with him set beside it
	var fl: Array = [1, 5, 6, 10, 11, 13, 16, 20]
	if OS.has_environment("WS_SCENE_FLOORS"):
		fl = Array(OS.get_environment("WS_SCENE_FLOORS").split(",")).map(func(x): return int(x))
	for f in fl:
		await _go("floor%d" % f, "down" if f > 1 else "stairs")
		await _frames("floor%d_idle" % f, 120)
		var b = _boss()
		if b != null:
			h.world = b.world + Vector2(1.5, 0.0)
			await _fight("floor%d_boss" % f, 240)
	# THE STRONGHOLD'S FIFTH WAVE (floor 6)
	await _go("floor6", "down")
	if M.holds != null and not M.holds.data.get("holds", []).is_empty():
		M.loot.words["power"] = int(M.loot.words.get("power", 0)) + 1
		var q: Dictionary = M.holds.hold(0)
		h.world = Vector2(float(q["altar"]["x"]), float(q["altar"]["y"]) + 1.0)
		print("SCENEAUDIT stronghold: lay %s, open %s" % [M.holds.lay(0, "power"), M.holds.open_door(0)])
		M.holds.through(0, true)
		await M._wait(2.0)
		M.holds.wave(0, 5)
		await _fight("stronghold_wave5", 450)
	# THE GEAR SCREEN ON A FLOOR
	M._inv.toggle()
	await _frames("floor_gear_screen", 150)
	M._inv.toggle()
	var fb := FileAccess.open(dir + "/scenes_%s.csv" % h.cls, FileAccess.WRITE)
	fb.store_string("tag,i,frame_ms,process_ms,draws,objects_drawn,nodes,objects,mem_mb,texmem_mb,alive\n" + "\n".join(rows) + "\n")
	fb.close()
	print("SCENEAUDIT done")
