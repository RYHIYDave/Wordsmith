## AUDIT, SECOND PASS (art-heroes, 13 Dec 2026; report branch only, never merged): THE PEOPLE ON SCREEN. `--only=auditpeople
## --shots=<dir> [--places=town,camp,rim,f19]`. In each town, for each of its keepers (its stations' people): the hero set on eight
## sides of him, 1.3 tiles off, and the screen kept each time; then 60 frames from one side; the keeper's place on the screen
## noted each time (people.json) so the stills can be cut close. On floor 19: the knight-captain, and the nearest of the King's
## knights, each with the hero beside.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h
var out := ""
var rec := {}


func _scr(at: Vector2) -> Array:
	var p: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(at.x, at.y)
	return [p.x, p.y]


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [out, name])


func _person(place: String, kind: String, at: Vector2) -> void:
	var sides := []
	for k in 8:
		var a := TAU * k / 8.0
		h.world = at + Vector2(cos(a), sin(a)) * 1.3
		h._turn((at - h.world).normalized())
		await M._wait(0.8)
		await _shot("%s_%s_side%d" % [place, kind, k])
		sides.append({"k": k, "at": _scr(at)})
	h.world = at + Vector2(1.3, 0.0)
	await M._wait(0.8)
	for i in 60:
		await _shot("%s_%s_film%02d" % [place, kind, i])
	rec["%s:%s" % [place, kind]] = {"world": [at.x, at.y], "sides": sides, "film_at": _scr(at)}


func _town(place: String) -> void:
	await M._wait(1.5)
	var T = M.town
	if T == null:
		print("AUDITPEOPLE %s: no town" % place)
		return
	await _shot("%s_overview" % place)
	for s in T.data["stations"]:
		var kind := str(s["kind"])
		if kind in ["gate", "stash", "lexicon", "record", "trophies"]:
			continue
		await _person(place, kind, Vector2(float(s["x"]), float(s["y"])))
		print("AUDITPEOPLE %s %s" % [place, kind])
	for p in T.data.get("props", []):
		if str(p.get("name", "")) == "the cooking fire":
			var at := Vector2(float(p["x"]), float(p["y"]))
			h.world = M._spot_near(at, 1.6, h.world)
			await M._wait(0.8)
			for i in 60:
				await _shot("%s_fire_film%02d" % [place, i])
			rec["%s:fire" % place] = {"world": [at.x, at.y], "film_at": _scr(at)}
			print("AUDITPEOPLE %s fire" % place)


func run(main, hero, dir: String, places: String) -> void:
	M = main
	h = hero
	out = dir
	h.unhurt = true
	var want := places.split(",", false) if places != "" else PackedStringArray(["town", "camp", "rim", "f19"])
	if "town" in want:
		await M.go_to("town", "gate")
		await _town("town")
	if "camp" in want:
		M.way_depth = 11
		await M.go_to("camp", "start")
		await _town("camp")
	if "rim" in want:
		M.open_endless(20)
		await M.go_to("rim", "start")
		await _town("rim")
	if "f19" in want:
		await M.go_to("floor19", "down")
		await M._wait(2.0)
		var q = M.quest1620
		if q.captain != null:
			var cap: Vector2 = q.captain
			h.world = M._spot_near(cap, 1.4, h.world)
			await M._wait(1.0)
			await _shot("f19_captain")
			rec["f19:captain"] = {"world": [cap.x, cap.y], "film_at": _scr(cap)}
			var best = null
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.kind == "kknight" and (best == null or m.world.distance_to(cap) < best.world.distance_to(cap)):
					best = m
			if best != null:
				for m in M._monsters.list:
					if is_instance_valid(m) and m != best:
						m.state = "recover"
						m._t = 1e9
				best.state = "recover"
				best._t = 1e9
				best._cd = 1e9
				h.world = M._spot_near(best.world, 1.4, h.world)
				await M._wait(1.0)
				await _shot("f19_knight")
				rec["f19:knight"] = {"world": [best.world.x, best.world.y], "film_at": _scr(best.world)}
		print("AUDITPEOPLE f19 captain %s" % str(q.captain))
	var f := FileAccess.open("%s/people.json" % out, FileAccess.WRITE)
	f.store_string(JSON.stringify(rec))
	f.close()
