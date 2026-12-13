## LAUNCH AUDIT, THE PLACES (report branch audit/art-places only; never merged into the game). `--only=auditplaces --shots=<dir>`
## [--ap=<names, comma: town,campclear,rim,floor1v4,floor1v4_n1,...,floor11>] [--apshots=all|quick].
## Every place laid as the game lays it (a floor's laying forced as a kept visit, new_floor.gd), the HUD and the small map on, and
## pictured as a phone shows it at these spots: the way in with its name card (in_card), the way in settled (in), three points on
## the walked route from the way in to the boss (route25/50/75), the biggest room (big), the thickest crowd of monsters, live
## (crowd), one of each kind of hazard (haz_<kind>), the first lever, the waypoint, each stronghold's gate and hall, floor 7's
## lookouts, the boss's hall before the fight (boss_near, monsters held) and in it (boss_live, 3 s live), the way out (exit), the
## large map with the floor revealed (map), the whole floor drawn small (whole, camera pulled back), and a walk past the tallest
## thing near the route (pass_0..7). One line a place, AUDIT PLACE, with what was found by numbers (monsters standing where no
## body may stand; textures in memory).
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Packed := preload("res://scripts/packed.gd")

var M
var h
var dir := ""

const FLOORS_OF := {1: "floor1v4", 2: "floor2v3", 3: "floor3v4", 4: "floor4v4", 5: "floor5v4", 6: "floor6v3", 7: "floor7v3",
	8: "floor8v3", 9: "floor9", 10: "floor10v3"}


func _json(path: String):
	return JSON.parse_string(Packed.text(path)) if Packed.has(path) else null


func _floor_of(nm: String) -> int:
	if not nm.begins_with("floor"):
		return 0
	var s := nm.substr(5)
	var digits := ""
	for c in s:
		if c >= "0" and c <= "9":
			digits += c
		else:
			break
	return int(digits)


func _names() -> Array:
	if M._arg("ap") != "":
		return Array(M._arg("ap").split(","))
	var out: Array = ["town", "campclear", "rim"]
	for f in range(1, 11):
		for nm in NewFloor.layings(FLOORS_OF[f]):
			out.append(nm)
	for f in range(11, 21):
		out.append("floor%d" % f)
	return out


func _clean() -> void:
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	M._hud.card = {}
	M.guide._speak = {}
	# (the rune-stone's reminder the tour's own walking sets off, not what a player sees on these floors)
	M.loot.prompt_t = 0.0


func _snap(nm: String, tag: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/%s__%s.png" % [dir, nm, tag])


func _at(p: Vector2, wait := 0.9, live := false) -> void:
	h.world = M._free_near(p)
	h._place()
	M._monsters.process_mode = Node.PROCESS_MODE_INHERIT if live else Node.PROCESS_MODE_DISABLED
	await M._wait(wait)
	_clean()


## Walk distance (4 ways) over the walk grid with every door open, from `from`.
func _dist(from: Vector2i) -> PackedInt32Array:
	var w: int = M.map.w
	var hh: int = M.map.h
	var walk: PackedByteArray = M.map.walk.duplicate()
	for d in M.map.doors:
		for i in d["way"]:
			walk[int(i)] = 1
	var got := PackedInt32Array()
	got.resize(w * hh)
	got.fill(-1)
	if from.x < 0 or from.y < 0 or from.x >= w or from.y >= hh:
		return got
	var q := PackedInt32Array([from.y * w + from.x])
	got[from.y * w + from.x] = 0
	var i := 0
	while i < q.size():
		var t := q[i]
		i += 1
		var x := t % w
		var y := t / w
		for o in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + o.x
			var ny: int = y + o.y
			if nx < 0 or ny < 0 or nx >= w or ny >= hh:
				continue
			var n2 := ny * w + nx
			if got[n2] >= 0 or walk[n2] == 0:
				continue
			got[n2] = got[t] + 1
			q.append(n2)
	return got


## The route back from `to` to the start, down the distances: tiles, start first.
func _route(got: PackedInt32Array, to: Vector2) -> Array:
	var w: int = M.map.w
	var best := -1
	for dy in range(-4, 5):
		for dx in range(-4, 5):
			var tx := int(to.x) + dx
			var ty := int(to.y) + dy
			if tx < 0 or ty < 0 or tx >= w or ty >= M.map.h:
				continue
			var t := ty * w + tx
			if got[t] >= 0 and (best < 0 or got[t] < got[best]):
				best = t
	if best < 0:
		return []
	var out: Array = [best]
	var t := best
	while got[t] > 0:
		var x := t % w
		var y := t / w
		var nxt := -1
		for o in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + o.x
			var ny: int = y + o.y
			if nx < 0 or ny < 0 or nx >= w or ny >= M.map.h:
				continue
			var n2 := ny * w + nx
			if got[n2] >= 0 and got[n2] == got[t] - 1:
				nxt = n2
				break
		if nxt < 0:
			break
		t = nxt
		out.append(t)
	out.reverse()
	return out


func _tile(t: int) -> Vector2:
	return Vector2(t % M.map.w + 0.5, t / M.map.w + 0.5)


func _go(nm: String) -> void:
	if nm in ["town", "camp", "campclear", "rim"]:
		var where := "camp" if nm == "campclear" else nm
		M._build(where, "start")
		M._arrived()
		return
	var f := _floor_of(nm)
	var where := "floor%d" % f
	if f <= 10:
		NewFloor.on = true
		NewFloor.last.erase(where)
		M.visit_keep = {"place": where, "seed": 4242, "layout": nm}
	M._build(where, "start")
	M._arrived()


func _bad_monsters() -> Array:
	var out: Array = []
	for o in M._monsters.list:
		if not is_instance_valid(o) or not ("world" in o):
			continue
		var p: Vector2 = o.world
		if not M.map.walkable(floori(p.x), floori(p.y)):
			out.append("%s@%.1f,%.1f" % [str(o.get("kind")) if "kind" in o else "?", p.x, p.y])
	return out


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	h.walked = 1000.0
	M.loot.taught = true
	var quick: bool = M._arg("apshots") == "quick"
	for nm in _names():
		var t0 := Time.get_ticks_msec()
		_go(nm)
		await M._wait(0.6)
		M._hud.card = {}
		await _snap(nm, "00_in_card")
		await M._wait(1.6)
		_clean()
		await _snap(nm, "01_in")
		var picked: String = NewFloor.pick.get(M.place, "")
		var title: String = M.place_title()
		var look_name: String = M.look.place if M.look != null else "-"
		var start: Vector2 = h.world
		var got := _dist(Vector2i(floori(start.x), floori(start.y)))
		var L = _json(M.dir_of(M.place) + "/layout.json")
		var notes: Array = []
		var bad := _bad_monsters()
		# (the boss, the way out)
		var boss_at := Vector2.INF
		if L is Dictionary and L.get("boss") is Dictionary:
			boss_at = Vector2(float(L["boss"]["x"]), float(L["boss"]["y"]))
		var exit_at := Vector2.INF
		if L is Dictionary and L.get("ways") is Dictionary:
			var W: Dictionary = L["ways"]
			if W.get("onward") is Dictionary:
				exit_at = Vector2(float(W["onward"]["x"]), float(W["onward"]["y"]))
			elif W.get("stair") is Dictionary:
				exit_at = Vector2(float(W["stair"]["x"]), float(W["stair"]["y"]))
		if exit_at == Vector2.INF and L is Dictionary and L.get("stairs") is Array and not (L["stairs"] as Array).is_empty():
			var s = L["stairs"][0]
			if s is Dictionary:
				exit_at = Vector2(float(s.get("x", 0)), float(s.get("y", 0)))
		var route: Array = _route(got, boss_at) if boss_at != Vector2.INF else []
		if not quick:
			for k in [25, 50, 75]:
				if route.size() > 8:
					await _at(_tile(route[int(route.size() * k / 100.0)]))
					await _snap(nm, "02_route%d" % k)
		# (a town: nine spots across where he may walk)
		if M.is_home(M.place):
			var x0 := 9999
			var y0 := 9999
			var x1 := -1
			var y1 := -1
			for ty in M.map.h:
				for tx in M.map.w:
					if M.map.walkable(tx, ty):
						x0 = mini(x0, tx)
						y0 = mini(y0, ty)
						x1 = maxi(x1, tx)
						y1 = maxi(y1, ty)
			var k := 0
			for fy in [0.12, 0.5, 0.88]:
				for fx in [0.12, 0.5, 0.88]:
					await _at(Vector2(x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy), 0.8)
					await _snap(nm, "03_spot%d" % k)
					k += 1
		# (the biggest room)
		var big: Dictionary = {}
		for r in M.map.rooms:
			if str(r.get("kind", "")) in ["boss", "start"]:
				continue
			if big.is_empty() or float(r["w"]) * float(r["h"]) > float(big["w"]) * float(big["h"]):
				big = r
		if not big.is_empty():
			await _at(Vector2(float(big["x"]) + float(big["w"]) / 2.0, float(big["y"]) + float(big["h"]) / 2.0))
			await _snap(nm, "03_big")
		# (the crowd: the monster with the most others within 6 tiles, not the boss)
		var best_p := Vector2.INF
		var best_n := 0
		var list: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and "world" in o)
		for o in list:
			var c := 0
			for o2 in list:
				if (o2.world as Vector2).distance_to(o.world) < 6.0:
					c += 1
			if c > best_n and (boss_at == Vector2.INF or (o.world as Vector2).distance_to(boss_at) > 10.0):
				best_n = c
				best_p = o.world
		if best_p != Vector2.INF and not quick:
			await _at(best_p + Vector2(3, 3), 1.6, true)
			await _snap(nm, "04_crowd")
		# (one of each kind of hazard)
		var kinds := {}
		if L is Dictionary and L.get("hazards") is Array:
			for z in L["hazards"]:
				if z is Dictionary and not kinds.has(str(z.get("kind", ""))):
					kinds[str(z.get("kind", ""))] = Vector2(float(z["x"]) + float(z.get("w", 1)) / 2.0, float(z["y"]) + float(z.get("h", 1)) / 2.0)
		for k in kinds:
			if not quick:
				await _at(kinds[k] + Vector2(1.5, 1.5), 1.2)
				await _snap(nm, "05_haz_%s" % k)
		# (the first lever, the waypoint)
		if L is Dictionary and L.get("levers") is Array and not (L["levers"] as Array).is_empty() and not quick:
			var lv = L["levers"][0]
			if lv is Dictionary and lv.has("x"):
				await _at(Vector2(float(lv["x"]), float(lv["y"])) + Vector2(1, 1))
				await _snap(nm, "06_lever")
		if L is Dictionary and L.get("waypoint") is Dictionary and not quick:
			await _at(Vector2(float(L["waypoint"]["x"]), float(L["waypoint"]["y"])) + Vector2(1.5, 1.5))
			await _snap(nm, "06_waypoint")
		# (the strongholds: each gate's foot and its hall)
		var H = _json(M.dir_of(M.place) + "/holds.json")
		if H is Dictionary and not quick:
			var i := 0
			for hd in H.get("holds", []):
				await _at(Vector2(float(hd["gx"]), float(hd["gy"]) + 3.0))
				await _snap(nm, "07_hold%d_gate" % i)
				if hd.get("fight") is Dictionary:
					await _at(Vector2(float(hd["fight"]["x"]), float(hd["fight"]["y"]) + 2.0))
					await _snap(nm, "07_hold%d_hall" % i)
				i += 1
		# (floor 7's lookouts)
		if L is Dictionary and L.get("lookouts") is Array and not quick:
			var i := 0
			for lo in L["lookouts"]:
				if lo is Dictionary and lo.has("x"):
					await _at(Vector2(float(lo["x"]), float(lo["y"])))
					await _snap(nm, "08_lookout%d" % i)
				i += 1
		# (a walk past the tallest thing near the route: the tile on the route nearest its middle with a thing over it)
		if route.size() > 10 and M.look != null and M.look.has_method("covering") and not quick:
			var from_i := -1
			for j in range(route.size() / 3, route.size()):
				var c: Array = M.look.covering(_tile(route[j]))
				if not c.is_empty():
					from_i = j
					break
			if from_i > 0:
				var a := maxi(0, from_i - 4)
				var b := mini(route.size() - 1, from_i + 4)
				M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
				for s in range(a, b + 1):
					h.world = _tile(route[s])
					h._place()
					await M._wait(0.2)
					_clean()
					await _snap(nm, "09_pass_%02d" % (s - a))
		# (the boss's hall: before, held; then in it, live)
		if boss_at != Vector2.INF:
			if route.size() > 12:
				await _at(_tile(route[route.size() - 9]), 1.0)
			else:
				await _at(boss_at + Vector2(6, 6), 1.0)
			await _snap(nm, "10_boss_near")
			await _at(boss_at + Vector2(2, 2), 3.0, true)
			await _snap(nm, "11_boss_live")
			# (--apboss=1: a walk round the boss's hall, 16 steps on a ring 5 tiles out, the fight live, a picture a step)
			if M._arg("apboss") == "1":
				for k in 16:
					var a := TAU * k / 16.0
					h.world = M._free_near(boss_at + Vector2(cos(a), sin(a)) * 5.0)
					h._place()
					await M._wait(0.5)
					_clean()
					await _snap(nm, "11_boss_ring%02d" % k)
			# (the boss felled by the check, so that the way out opens as in play, its name over it)
			for o in M._monsters.list:
				if is_instance_valid(o) and o.get("boss") == true and not o.dead:
					o.hurt(1e9)
			await M._wait(1.0)
			# (where a boss cannot be hurt yet, the way out opened as his fall opens it: ways.gd _open, stairs.gd _open)
			var boss_o = null
			for o in M._monsters.list:
				if is_instance_valid(o) and o.get("boss") == true:
					boss_o = o
			if boss_o != null and not boss_o.dead:
				notes.append("boss not felled by the check; way opened directly")
				if M._stairs != null and is_instance_valid(M._stairs) and M._stairs.opened < 0:
					M._stairs._open(boss_o)
				elif M.ways != null and is_instance_valid(M.ways) and M.ways.way_kind() != "" and M.ways.state != "open":
					M.ways._boss_dead = true
					M.ways._open()
			await M._wait(6.0)
			M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
			var labels: Array = []
			if M.ways != null and is_instance_valid(M.ways):
				labels.append_array(M.ways.exit_labels())
			if M._stairs != null and is_instance_valid(M._stairs):
				labels.append_array(M._stairs.exit_labels())
			if not labels.is_empty():
				exit_at = labels[0]["at"]
				notes.append("exit label %s" % labels[0]["text"])
			else:
				notes.append("NO EXIT LABEL")
		# (the way out)
		if exit_at != Vector2.INF:
			await _at(exit_at + Vector2(2, 2), 1.2)
			await _snap(nm, "12_exit")
		# (the large map, the floor revealed)
		if M.look != null and M.look.has_method("reveal_all"):
			M.look.reveal_all()
		if M.sight != null:
			for i in M.sight.explored.size():
				M.sight.explored[i] = 1
		await M._wait(0.3)
		M._mini.show_panel("map")
		await M._wait(0.4)
		await _snap(nm, "13_map")
		M._mini.show_panel("")
		await M._wait(0.3)
		# (the whole floor drawn small: the camera pulled back to fit it, the HUD off)
		if not quick:
			var cam: Camera2D = h._cam
			var z0: Vector2 = cam.zoom
			var wpx: float = float(M.map.w + M.map.h) * 16.0
			var hpx: float = float(M.map.w + M.map.h) * 8.0
			var vs: Vector2 = M.get_viewport().get_visible_rect().size
			var z: float = minf(vs.x / wpx, vs.y / hpx) * z0.x
			h.world = Vector2(M.map.w / 2.0, M.map.h / 2.0)
			h._place()
			cam.zoom = Vector2(z, z)
			M._hud.visible = false
			await M._wait(2.5)
			await _snap(nm, "14_whole")
			cam.zoom = z0
			M._hud.visible = true
		var tex := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0
		var stat := Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0
		M._monsters.process_mode = Node.PROCESS_MODE_INHERIT
		print("AUDIT PLACE %s | laid %s | look %s | title %s | map %dx%d | rooms %d | monsters %d | in walls %d %s | route %d | haz %s | boss %s | exit %s | tex %.0f MB | mem %.0f MB | %s | %d ms" % [
			nm, picked, look_name, title, M.map.w, M.map.h, M.map.rooms.size(), M._monsters.list.size(), bad.size(),
			str(bad.slice(0, 6)), route.size(), str(kinds.keys()), str(boss_at), str(exit_at), tex, stat, str(notes), Time.get_ticks_msec() - t0])
		# (--aptex=1: what holds the pictures in memory, by holder: check_glows.gd _tex_groups)
		if M._arg("aptex") == "1":
			var g = load("res://scripts/check_glows.gd").new()
			g.M = M
			g.h = h
			for line in g._tex_groups():
				print("TEX %s %s" % [nm, line])
		# (--apcache=1: every picture file under res://assets that Godot holds now (ResourceLoader.has_cached), by folder or figure,
		# its pixels and Godot's count of it (4/3 of its pixels, as every texture is counted: probe of 13 Dec 2026))
		if M._arg("apcache") == "1":
			var by := {}
			var n_by := {}
			var stack: Array = ["res://assets"]
			while not stack.is_empty():
				var dd: String = stack.pop_back()
				for sub in DirAccess.get_directories_at(dd):
					stack.append(dd + "/" + sub)
				for f in DirAccess.get_files_at(dd):
					if not (f.ends_with(".png") or f.ends_with(".webp")):
						continue
					var path: String = dd + "/" + f
					if not ResourceLoader.has_cached(path):
						continue
					var t = load(path)
					if not (t is Texture2D):
						continue
					var key: String = dd.trim_prefix("res://assets/")
					if key == "monsters":
						key = "monsters/" + f.get_basename().split("-")[0]
					elif key == "looks":
						key = "looks (" + ("stairwell films" if f.contains("_stair") else "blocks" if f.contains("_g_") else "sheets and pieces") + ")"
					by[key] = float(by.get(key, 0.0)) + float(t.get_width() * t.get_height() * 4) / 1048576.0
					n_by[key] = int(n_by.get(key, 0)) + 1
			var keys: Array = by.keys()
			keys.sort_custom(func(x, y): return by[x] > by[y])
			var tot := 0.0
			for k in keys:
				tot += float(by[k])
			var texnow := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0
			print("CACHE %s | Godot's count now %.0f MB | files held: %.0f MB of pixels, %.0f MB as Godot counts them | unnamed %.0f MB" % [nm, texnow, tot, tot * 4.0 / 3.0, texnow - tot * 4.0 / 3.0])
			for k in keys.slice(0, 18):
				print("CACHE %s   %7.1f MB pixels  %4d files  %s" % [nm, by[k], n_by[k], k])
		# (back to town between floors, so each is laid fresh)
		NewFloor.on = false
		M.visit_keep = {}
	print("AUDIT PLACES DONE")
