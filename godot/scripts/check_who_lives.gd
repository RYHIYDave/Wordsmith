## WHO LIVES ON WHICH FLOOR, ITS CHECK (who_lives.gd): `--only=wholives --what=<these> --shots=<dir>`; a line each, OK or WRONG.
##   data    every floor and laying, by three visits' numbers: as many foes as the file has, each in his row, in his place, as strong; the guest a quarter at the most;
##           the strongholds' waves
##   deal    a thousand runs of sixty levels: no two running that share a kind; none again before all are seen; none late before its level; an old deck kept
##   floors  (`--fair=2,3,floor4v4_n1`, else all) the floor really made: everybody on it, its crowds, their shooters, the cells, who guards the chests and the strongholds: all of
##           the row (but the quarry's Foreman, a named one), all on floor; as many as with the table off; each crowd's first surge brought in and looked at
##   kept    a floor left halfway before this, picked up with it on: every foe found again, the dead dead, the others where they stood, everybody of the row
##   crowds  (with a screen) the biggest crowd of a floor about him, before and after: a picture, the frame's time and its draws: <floor>_crowd_<0|1>.png
##   picture (with a screen) each floor's folk on its own ground, the guest last: <floor>.png
extends RefCounted

const W := preload("res://scripts/who_lives.gd")
const PR := preload("res://scripts/portal_run.gd")
const NewFloor := preload("res://scripts/new_floor.gd")
const Packed := preload("res://scripts/packed.gd")
var M
var h
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print("WHOLIVES %s: %s" % ["OK" if ok else "WRONG", what])


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	for w in (M._arg("what") if M._arg("what") != "" else "data,deal").split(","):
		await call("_" + w)
	print("WHOLIVES DONE %d lines, %d wrong" % [n, bad])


func _layings() -> Array:
	var out: Array = []
	for f in 20:
		var base: String = M._files_today("floor%d" % (f + 1))
		for q in NewFloor.layings(base):
			out.append(q)
	return out + ["trollcity", "mooring"]


static func _count(L: Array) -> Dictionary:
	var c := {}
	for k in L:
		c[k] = int(c.get(k, 0)) + 1
	return c


static func _told(c: Dictionary) -> String:
	var ks := c.keys()
	ks.sort_custom(func(a, b): return c[a] > c[b])
	return ", ".join(ks.map(func(k): return "%s %d" % [k, c[k]]))


func _data() -> void:
	for files in _layings():
		if files == "trollcity":
			continue
		var R: Dictionary = W.row(files)
		var all: Array = W.all(R)
		for seed in 3:
			var d: Dictionary = JSON.parse_string(Packed.text("res://assets/%s/monsters.json" % files))
			var was: Dictionary = d.duplicate(true)
			W.settle(d, files, seed * 77 + 5)
			var ks: Array = []
			var wrong: Array = []
			for i in d["monsters"].size():
				var m: Dictionary = d["monsters"][i]
				var o: Dictionary = was["monsters"][i]
				if m["boss"] or str(m["kind"]) in ["stoker", "warchief", "mistwolf"] or str(m.get("row", "")) == "turnkey" or str(m.get("carvers", "")) == "foreman":
					continue
				ks.append(str(m["kind"]))
				if not all.has(str(m["kind"])):
					wrong.append(m["kind"])
				for k in ["x", "y", "life", "maxLife", "dmgMin", "dmgMax", "xp", "words", "carries", "packId", "id"]:
					if str(m[k]) != str(o[k]):
						wrong.append("%s %s" % [m["kind"], k])
				if not d["defs"].has(m["kind"]):
					wrong.append("no numbers " + str(m["kind"]))
			var c := _count(ks)
			var g := float(c.get(R["guest"], 0)) / maxf(1.0, ks.size())
			var ok: bool = wrong.is_empty() and d["monsters"].size() == was["monsters"].size() and (R.get("free", false) or g <= W.MOST) and all.all(func(k): return c.has(k) or k in ["keyblade", "keyflame", "chieftain", "priest", "minifm", "marksman", "champion", "chanter", "golem", "kknight"])
			if seed == 0 or not ok:
				_line(ok, "%s: %d foes: %s; the guest %s %.0f%%%s" % [files, ks.size(), _told(c), R["guest"], g * 100.0, "" if wrong.is_empty() else "; " + str(wrong.slice(0, 5))])
		var hp := "res://assets/%s/holds.json" % files
		if FileAccess.file_exists(hp):
			var H: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(hp))
			W.settle_waves(H, files, 5)
			var ks: Array = []
			for q in H["holds"]:
				for w in q["waves"]:
					for m in w["monsters"]:
						ks.append(str(m["kind"]))
			_line(ks.all(func(k): return all.has(k) and H["defs"].has(k)), "%s, its strongholds' waves: %s" % [files, _told(_count(ks))])


func _deal() -> void:
	var clash := {}
	var again := 0
	var late := 0
	var fit := 0
	for run in 1000:
		var p: Dictionary = PR.fresh()
		var was := str(p["card"])
		var seen := [was]
		for lv in range(2, 61):
			PR.deal(p, lv)
			var c := str(p["card"])
			fit += 1
			if W.share(was, c):
				clash["%s %s" % [was, c]] = int(clash.get("%s %s" % [was, c], 0)) + 1
			if not PR.is_big(lv):
				if lv < PR.LATE_FROM and PR.CARDS[c].get("late", false):
					late += 1
				if seen.has(c):
					again += 1
				seen.append(c)
				if seen.size() >= PR.cards().size():
					seen = []
			was = c
	_line(clash.is_empty() and again == 0 and late == 0, "a thousand runs of 60 levels, %d steps: two running that share a kind %s; again too soon %d; late too early %d" % [fit, clash, again, late])
	var old := {"level": 3, "card": "ossuary", "deck": ["ledge", "prison", "quarry", "yard"], "last": "ossuary"}
	var got: Array = []
	for lv in [4, 6, 7, 8]:
		PR.deal(old, lv)
		got.append(old["card"])
	_line(got == ["ledge", "prison", "quarry", "yard"], "a deck dealt before keeps its order: %s" % [got])


func _lay(files: String, on: bool, seed: int) -> Array:
	W.ON = on
	if files in ["trollcity", "mooring"]:
		PR.as_level = 8
		PR.as_card = {"trollcity": "tusk", "mooring": "mooring"}[files]
		M.visit_next = seed
		await M.go_to({"trollcity": "floor9", "mooring": "floor3"}[files], "down")
		await M._wait(0.6)
		print("LAID %s: %s" % [files, M.files_of(M.place)])
		return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.get("rabble") != true)
	var where := "floor%d" % files.substr(5).get_slice("_", 0).get_slice("v", 0).to_int()
	M.visit_next = seed
	NewFloor.on = true
	OS.set_environment("WS_LAYING", files)
	M.portal = {}
	PR.as_level = int(where.substr(5))
	PR.as_card = ""
	await M.go_to(where, "down")
	await M._wait(0.6)
	var c := {}
	for m in M._monsters.list:
		var k := "%s%s" % ["rabble " if m.get("rabble") == true else "", m.stood if m.stood != "" else m.kind]
		c[k] = int(c.get(k, 0)) + 1
	print("LAID %s %s visit %d laying %s: %d in the list, %d in the file, turned %s: %s" % [files, on, M.visit_seed, M.files_of(where), M._monsters.list.size(), (M.floor_mdata.get("monsters", []) as Array).size(), M._monsters.horde.seen["turned"] if M._monsters.horde else 0, _told(c)])
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.get("rabble") != true)


func _floors() -> void:
	var want: PackedStringArray = M._arg("fair").split(",", false)
	h.unhurt = true
	h.practice = true
	for files in _layings():
		if not want.is_empty() and not want.has(files) and not want.has(files.substr(5).get_slice("_", 0).get_slice("v", 0)):
			continue
		var before: Array = (await _lay(files, false, 4711)).map(func(m): return [str(m.kind), m.world, m.max_life, m.pack_id])
		var hb: Array = M._monsters.horde.crowds.map(func(c): return int(c.get("size", 0))) if M._monsters.horde != null else []
		var L: Array = await _lay(files, true, 4711)
		var all: Array = W.all(W.row(files))
		var ks: Array = []
		var off: Array = []
		var out: Array = []
		for m in L:
			if m.boss or m.kind in ["stoker", "mistwolf", "warchief", "foreman"]:
				continue
			ks.append(str(m.kind))
			if not all.has(str(m.kind)):
				off.append("%s (%s)" % [m.kind, m.title])
			if not M.map.walkable(floori(m.world.x), floori(m.world.y)) or not M.map.fits(m.world.x, m.world.y, 0.2):
				out.append("%s was %s at %.1f, %.1f" % [m.kind, m.stood, m.world.x, m.world.y])
			if m.art == null or m.art.count(0, "idle") == 0:
				off.append("no picture " + str(m.kind))
		var nb := before.filter(func(q): return not q[0] in ["stoker", "mistwolf", "warchief"] and all.size() > 0).size()
		_line(off.is_empty() and L.size() == before.size(), "%s: %d foes (%d before): %s%s" % [files, L.size(), nb, _told(_count(ks)), "" if off.is_empty() else "; NOT OF ITS ROW %s" % [off.slice(0, 6)]])
		var was_out := before.filter(func(q): return not M.map.walkable(floori(q[1].x), floori(q[1].y)) or not M.map.fits(q[1].x, q[1].y, 0.2)).size()
		_line(out.size() <= was_out, "%s: off the floor %d (%d before) %s" % [files, out.size(), was_out, out.slice(0, 4)])
		var H = M._monsters.horde
		if H != null and not H.crowds.is_empty():
			var cs: Array = H.crowds.map(func(c): return "%s %s" % [c.get("kind", "?"), c.get("size", "?")])
			_line(H.crowds.all(func(c): return all.has(str(c["kind"]))) and H.crowds.map(func(c): return int(c.get("size", 0))) == hb and (H._shooter() == "" or all.has(H._shooter())), "%s: its crowds %s (before %s); who shoots among them: %s" % [files, cs, hb, H._shooter()])
		var kp: Array = L.filter(func(m): return m.champion).map(func(m): return "%s (%s)" % [m.title, m.kind])
		if not kp.is_empty():
			print("WHOLIVES keepers %s: %s" % [files, kp])


## (how much room one needs in the row, tiles)
const WIDE := {"golem": 2.4, "brute": 2.0, "chieftain": 2.1, "crawler": 3.6, "qgolem": 2.2, "deer": 2.1, "wolf": 1.8, "scorpion": 2.0, "kknight": 2.6, "spawn": 1.9, "vulture": 1.9, "jungle_turtle": 3.6, "jungle_hunter": 2.0,
	"shore_hulkback": 3.6, "shore_figurehead": 2.4, "keyblade": 1.7, "keyflame": 1.7, "carter": 2.3, "dredger": 2.0, "pguard": 1.9, "bookwarden": 1.9, "watch": 1.9, "orderly": 1.9, "footman": 1.8, "swan": 1.7}


func _picture() -> void:
	var want: PackedStringArray = M._arg("fair").split(",", false)
	h.unhurt = true
	h.practice = true
	var places: Array = []
	for f in 20:
		places.append(M._files_today("floor%d" % (f + 1)))
	for files in places + ["trollcity", "mooring"]:
		if not want.is_empty() and not want.has(files) and not want.has(files.substr(5).get_slice("_", 0).get_slice("v", 0)):
			continue
		await _lay(files, true, 4711)
		var mm = M._monsters
		var R: Dictionary = W.row(files)
		var L: Array = W.all(R)
		mm.horde = null
		for m in mm.list:
			if is_instance_valid(m):
				m.queue_free()
		mm.list.clear()
		M.sight.see_all()
		var x: Array = []
		var long := 0.0
		for k in L:
			var w: float = float(WIDE.get(k, 1.45))
			x.append(long + w / 2.0)
			long += w
		var along := Vector2(1, -1).normalized()
		var at := _open_line(along, long)
		# (he, and what is drawn about him, out of the picture: below it)
		h.world = at + Vector2(1, 1).normalized() * 7.5
		h._place()
		h.visible = false
		for i in L.size():
			var k: String = L[i]
			var d: Dictionary = mm.fresh_plain(k)
			if not mm._defs.has(k):
				continue
			var forms: Array = W.kinds().get(k, {}).get("forms", [[k]])
			d["figure"] = str(forms[0][0])
			d["a1"] = null
			var m = mm.call_up_as(d, at + along * (x[i] - long / 2.0), -1, Vector2(0.4, 0.9), true)
			if m == null:
				print("WHOLIVES WRONG: no picture of %s on %s" % [k, files])
				continue
			m.set_meta("spot", m.world)
			# (one who lies under the water till he is come upon: up)
			if m.h2 != null and "a1" in m.h2 and m.h2.a1 is Dictionary and m.h2.a1.has("under"):
				m.h2.a1["under"] = 0
		if M._touch != null:
			M._touch.visible = false
		for c in M.get_children():
			if c is CanvasLayer:
				c.visible = false
		for i in 50:
			# (drawn only at the end: it needs --fixed-fps)
			RenderingServer.render_loop_enabled = i > 40
			for m in mm.list:
				if is_instance_valid(m) and m.has_meta("spot"):
					m.world = m.get_meta("spot")
					m.state = "sleep"
					m.face = Vector2(0.35, 0.94)
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [M._arg("shots"), files])
		print("WHOLIVES PICTURE %s %s at %s, %d kinds" % [files, L, at, mm.list.size()])
		h.visible = true
		RenderingServer.render_loop_enabled = true


## The middle of an open line of `long` tiles along `along`, two tiles deep, the nearest to the way from the start.
func _open_line(along: Vector2, long: float) -> Vector2:
	var map = M.map
	var best := Vector2(map.start)
	var bd := INF
	# (clear of the wrecks of the Mooring and what else is painted high: nothing that stands within so many tiles before it)
	var solid: Array = map.props.filter(func(q): return q.has("tx")).map(func(q): return Vector2(float(q["tx"]), float(q["ty"])))
	var deep := Vector2(1, 1).normalized()
	for y in range(3, map.h - 3):
		for x in range(3, map.w - 3):
			var c := Vector2(x + 0.5, y + 0.5)
			var d: float = absf(c.distance_to(map.start) - 22.0)
			if d >= bd or not map.walkable(x, y):
				continue
			var ok := solid.all(func(q): return q.distance_to(c) > 4.0)
			for j in [-1.6, 0.0, 1.6, 3.2, 4.8]:
				var u := -long / 2.0 - 0.4
				while ok and u <= long / 2.0 + 0.4:
					var p: Vector2 = c + along * u + deep * j
					ok = map.fits(p.x, p.y, 0.35)
					u += 0.6
				if not ok:
					break
			if ok:
				bd = d
				best = c
	return best


func _crowds() -> void:
	h.unhurt = true
	h.practice = true
	for f in M._arg("fair").split(",", false):
		for on in [false, true]:
			var files: String = f if f in ["mooring", "trollcity"] else M._files_today("floor" + f)
			await _lay(files, on, 4711)
			var H = M._monsters.horde
			for m in M._monsters.list:
				if is_instance_valid(m) and m.get("rabble") != true:
					m.queue_free()
			var c: Dictionary = H.crowds[0]
			for q in H.crowds:
				if int(q["most"]) > int(c["most"]):
					c = q
			for q in H.crowds:
				if not is_same(q, c):
					q["state"] = "done"
			h.world = M._free_near(Vector2(c["at"]))
			h._place()
			M.sight.see_all()
			var t := 0.0
			var most := 0
			var ms: Array = []
			var draws: Array = []
			var out := 0
			while t < 14.0:
				# (drawn only while it is measured: it needs --fixed-fps)
				RenderingServer.render_loop_enabled = t > 11.0
				var was := Time.get_ticks_usec()
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				var here: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 7.0)
				most = maxi(most, here.size())
				if t > 11.3:
					ms.append(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
					draws.append(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
				for m in here:
					if m.get("flies") != true and not M.map.fits(m.world.x, m.world.y, 0.1) and m.state != "rise":
						out += 1
			ms.sort()
			draws.sort()
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/%s_crowd_%d.png" % [M._arg("shots"), files, 1 if on else 0])
			var ks: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).map(func(m): return str(m.kind))
			print("WHOLIVES CROWD %s %s: %d about him at the most, %s; the game's own time in a frame %.1f ms (nine in ten under %.1f), %d draws; steps off the floor %d" % [files, "after" if on else "before", most, _told(_count(ks)), ms[ms.size() / 2], ms[ms.size() * 9 / 10], draws[draws.size() / 2], out])
	RenderingServer.render_loop_enabled = true


func _kept() -> void:
	const Keep := preload("res://scripts/floor_keep.gd")
	h.unhurt = true
	for files in M._arg("fair").split(",", false):
		var L: Array = await _lay(files, false, 990)
		var i := 0
		var dead := 0
		for m in L:
			i += 1
			if m.boss or m.held_in:
				continue
			if i % 3 == 0:
				m.hurt(1e9)
				dead += 1
			elif i % 7 == 0:
				m.life = m.max_life * 0.5
		await M._wait(0.4)
		var k: Dictionary = JSON.parse_string(JSON.stringify(Keep.of(M)))
		if k.is_empty():
			_line(false, files + ": nothing was kept")
			continue
		var was := {}
		for f in k["foes"]:
			was[int(f[1])] = int(was.get(int(f[1]), 0)) + 1
		await _lay(files, true, 990)
		Keep.put_back(M, k)
		await M.get_tree().process_frame
		var now: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.is_queued_for_deletion() and not m.dead and m.get("rabble") != true)
		var all: Array = W.all(W.row(files))
		_line(int(M.get_meta("keep_lost", -1)) == 0 and now.size() == int(was.get(1, 0)) and now.all(func(m): return m.boss or m.kind == "stoker" or all.has(str(m.kind))), "%s, left halfway before (%d of %d struck down), picked up with the table: %d not found again; %d stand (%d before), %d hurt" % [files, dead, L.size(), M.get_meta("keep_lost", -1), now.size(), was.get(1, 0), now.filter(func(m): return not m.boss and m.life < m.max_life * 0.6).size()])
