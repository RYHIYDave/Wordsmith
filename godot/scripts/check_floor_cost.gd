## WHAT A FLOOR'S FRAME COSTS, PART BY PART (the launch audit's finding: floor 5's frames the slowest of all): `--only=floorcost
## --shots=<dir>`, WS_COST="town floor5 floor16" for the places (those three if not given), WS_COST_SECS for each run's length (8 s
## if not given), WS_COST_PARTS=1 to switch each part of the scene off in turn and time the frame without it. The hero stands at
## the place's start, unhurt, the same each run; the frames are timed by the wall clock. Written to <shots>/floorcost.txt.
extends RefCounted

var M
var h
var lines: Array = []


func _put(s: String) -> void:
	lines.append(s)
	print("COST " + s)


func _frames(secs: float) -> Dictionary:
	var times: Array = []
	var proc := 0.0
	var draws := 0.0
	var objs := 0.0
	var prims := 0.0
	var last := Time.get_ticks_usec()
	var started := last
	while (Time.get_ticks_usec() - started) / 1e6 < secs:
		await M.get_tree().process_frame
		var now := Time.get_ticks_usec()
		times.append((now - last) / 1000.0)
		last = now
		proc += Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0
		draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
		objs += Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME)
		prims += Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)
	var n := maxf(1.0, times.size())
	times.sort()
	return {"n": times.size(), "mid": times[times.size() / 2] if not times.is_empty() else 0.0, "proc": proc / n, "draws": draws / n,
		"objs": objs / n, "prims": prims / n}


func _line(what: String, r: Dictionary) -> String:
	return "%-40s frames %4d | middle %6.2f ms | scripts %6.2f ms | draw calls %7.0f | objects %6.0f | primitives %8.0f" % [what,
		r["n"], r["mid"], r["proc"], r["draws"], r["objs"], r["prims"]]


## Every node under one, counted by what it is (its script's file, or its class).
func _census(n: Node, into: Dictionary) -> void:
	var s = n.get_script()
	var key: String = s.resource_path.get_file() if s != null else n.get_class()
	if n is CanvasItem and not (n as CanvasItem).visible:
		key += " (hidden)"
	into[key] = int(into.get(key, 0)) + 1
	for c in n.get_children():
		_census(c, into)


func _parts() -> Array:
	var out: Array = []
	for c in M.get_children():
		if c != h:
			out.append(c)
	if M._place != null:
		for c in M._place.get_children():
			if c != h and not out.has(c):
				out.append(c)
	return out


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	if OS.get_environment("WS_COST_SHOTS") == "1":
		await _shots(dir)
		return
	var places: Array = ["town", "floor5", "floor16"]
	if OS.has_environment("WS_COST"):
		places = Array(OS.get_environment("WS_COST").split(" ", false))
	var secs := float(OS.get_environment("WS_COST_SECS")) if OS.has_environment("WS_COST_SECS") else 8.0
	var parts_too := OS.get_environment("WS_COST_PARTS") == "1"
	for place in places:
		M.go_to(place, "start")
		await M.get_tree().process_frame
		await M._wait(2.0)

		var whole: Dictionary = await _frames(secs)
		_put(_line("%s whole" % place, whole))
		var st = M._monsters.stands if M._monsters != null else null
		if st != null:
			_put("%s walls %d, fading %s" % [place, st._walls.size(), st.fade])
		if OS.get_environment("WS_COST_NOFADE") == "1" and st != null and st.fade:
			st.fade = false
			_put(_line("%s without the walls' fading loop" % place, await _frames(secs)))
			st.fade = true
		if OS.get_environment("WS_COST_CENSUS") == "1":
			var census := {}
			_census(M, census)
			var keys := census.keys()
			keys.sort_custom(func(a, b): return census[a] > census[b])
			for k in keys.slice(0, 40):
				_put("%s census %-40s %d" % [place, k, census[k]])
		if OS.get_environment("WS_COST_HERO") == "1":
			var hm: int = h.process_mode
			h.process_mode = Node.PROCESS_MODE_DISABLED
			_put(_line("%s hero stopped" % place, await _frames(secs)))
			h.process_mode = hm
			for c in h.get_children():
				var sc = c.get_script()
				var cm: int = c.process_mode
				c.process_mode = Node.PROCESS_MODE_DISABLED
				_put(_line("%s hero's %s [%s] stopped" % [place, c.name, sc.resource_path.get_file() if sc != null else c.get_class()], await _frames(secs)))
				c.process_mode = cm
		if OS.get_environment("WS_COST_GROUPS") == "1" and st != null:
			var groups := {}
			for c in st.get_children():
				if c == h:
					continue
				var sc = c.get_script()
				var key: String = sc.resource_path.get_file() if sc != null else c.get_class()
				if not groups.has(key):
					groups[key] = []
				groups[key].append(c)
			for key in groups:
				for how in ["stopped", "hidden"]:
					var was := []
					for c in groups[key]:
						was.append([c.process_mode, c.visible if c is CanvasItem else true])
						if how == "stopped":
							c.process_mode = Node.PROCESS_MODE_DISABLED
						elif c is CanvasItem:
							c.visible = false
					await M.get_tree().process_frame
					_put(_line("%s stands' %s x%d %s" % [place, key, groups[key].size(), how], await _frames(secs)))
					for i in groups[key].size():
						var c = groups[key][i]
						c.process_mode = was[i][0]
						if c is CanvasItem:
							c.visible = was[i][1]
					await M.get_tree().process_frame
		if not parts_too:
			continue
		for p in _parts():
			if not is_instance_valid(p):
				continue
			var was_mode: int = p.process_mode
			var was_vis := true
			if p is CanvasItem:
				was_vis = p.visible
				p.visible = false
			elif p is CanvasLayer:
				was_vis = p.visible
				p.visible = false
			p.process_mode = Node.PROCESS_MODE_DISABLED
			await M.get_tree().process_frame
			var r: Dictionary = await _frames(secs)
			var nm: String = String(p.name)
			var sc = p.get_script()
			if sc != null:
				nm += " [" + sc.resource_path.get_file() + "]"
			_put(_line("%s without %s" % [place, nm], r))
			p.process_mode = was_mode
			if p is CanvasItem or p is CanvasLayer:
				p.visible = was_vis
			await M.get_tree().process_frame
	var f := FileAccess.open(dir + "/floorcost.txt", FileAccess.WRITE)
	f.store_string("\n".join(lines) + "\n")
	f.close()
	h.unhurt = false
	print("COST DONE")


## THE SAME MOMENTS PICTURED (WS_COST_SHOTS=1): the dice set, each place gone to, then a set number of frames (the game's clock
## fixed by --fixed-fps) with him walking the same way toward its rooms' middles, a picture every 30 frames; for comparing the
## drawing before and after a change, dot for dot.
func _shots(dir: String) -> void:
	var places: Array = ["town", "floor5", "floor16"]
	if OS.has_environment("WS_COST"):
		places = Array(OS.get_environment("WS_COST").split(" ", false))
	for place in places:
		seed(4242)
		M.go_to(place, "start")
		var route: Array = []
		for r in (M.map.rooms if M.map != null else []):
			route.append(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0))
		if route.is_empty():
			route.append(h.world + Vector2(6.0, 0.0))
		var k := 0
		for f in 241:
			await M.get_tree().process_frame
			if f % 30 == 0:
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/%s_%03d.png" % [dir, place, f])
			var target: Vector2 = route[k % route.size()]
			var way: Vector2 = target - h.world
			if way.length() < 0.6:
				k += 1
				continue
			var next: Vector2 = h.world + way.normalized() * minf(way.length(), h.SPEED / 30.0)
			if M.map != null and not M.map.walkable(floori(next.x), floori(next.y)):
				next = M._free_near(next)
			h.world = next
	h.unhurt = false
	print("COST SHOTS DONE")


## SHUT_SAME (--only=shutsame): FAST_DOORS's proof kept as a check. Floors 3, 4 and 5 and floor 16 (no doors), one after another in
## one run (WS_SHUTSAME for others), the hero walked toward each room's middle in turn for 600 frames on each; every ask of
## monsters.gd shut_in answered both ways side by side (the switch's way answered). Its last line: "SHUTSAME: <calls> calls, <n>
## different", wanted 0. Written to <shots>/shutsame.txt.
func shutsame(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	var Mons := preload("res://scripts/monsters.gd")
	Mons.shut_same = true
	Mons.shut_same_calls = 0
	Mons.shut_same_diff = 0
	Mons.shut_same_yes = 0
	var places: Array = ["floor3", "floor4", "floor5", "floor16"]
	if OS.has_environment("WS_SHUTSAME"):
		places = Array(OS.get_environment("WS_SHUTSAME").split(" ", false))
	for place in places:
		var c0: int = Mons.shut_same_calls
		var d0: int = Mons.shut_same_diff
		var y0: int = Mons.shut_same_yes
		M.go_to(place, "start")
		var route: Array = []
		for r in (M.map.rooms if M.map != null else []):
			route.append(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0))
		if route.is_empty():
			route.append(h.world + Vector2(6.0, 0.0))
		var k := 0
		for f in 600:
			await M.get_tree().process_frame
			var target: Vector2 = route[k % route.size()]
			var way: Vector2 = target - h.world
			if way.length() < 0.6:
				k += 1
				continue
			var next: Vector2 = h.world + way.normalized() * minf(way.length(), h.SPEED / 30.0)
			if M.map != null and not M.map.walkable(floori(next.x), floori(next.y)):
				next = M._free_near(next)
			h.world = next
		_put("SHUTSAME %s: %d calls, %d shut in, %d different, %d doors" % [place, Mons.shut_same_calls - c0, Mons.shut_same_yes - y0,
			Mons.shut_same_diff - d0, M.map.doors.size() if M.map != null else 0])
	Mons.shut_same = false
	h.unhurt = false
	var last := "SHUTSAME: %d calls, %d different" % [Mons.shut_same_calls, Mons.shut_same_diff]
	lines.append(last)
	print(last)
	var f := FileAccess.open(dir + "/shutsame.txt", FileAccess.WRITE)
	f.store_string("\n".join(lines) + "\n")
	f.close()
