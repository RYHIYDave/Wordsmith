## AUDIT, SECOND PASS (art-heroes, 13 Dec 2026; report branch only, never merged): THE MOMENTS NOT FILMED BEFORE. `--only=auditmoments
## --cls=<class> --shots=<dir> [--parts=hit,death,boss,loot,level,flask,chest,quest]`. Each moment filmed 1.5 s (every 2nd frame kept,
## <dir>/m_<part>_NN.png), with the screen place of what to look at noted in moments.json:
##   hit     the hero struck, facing the eye (front) and then side on (side): hero.gd hurt_by from a skeleton beside him
##   death   a common monster of floor 2 struck dead beside him (its blood or its crumbling, and its death)
##   boss    floor 2's boss struck dead
##   loot    a piece of each rarity, plain, magic, rare, unique, laid in a row beside him (any beam or mark of its rarity)
##   level   a level gained; flask: a flask drunk, his life down by half; chest: the nearest unopened chest walked to
##   quest   in town with the mystic's task due (way depth 6): the quest mark over her
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h
var out := ""
var rec := {}


func _scr(at: Vector2) -> Array:
	var p: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(at.x, at.y)
	return [p.x, p.y]


func _film(name: String, at: Vector2, secs := 1.5) -> void:
	rec[name] = {"at": _scr(at)}
	for i in int(secs * 30.0):
		await RenderingServer.frame_post_draw
		if i % 2 == 0:
			M.get_viewport().get_texture().get_image().save_png("%s/m_%s_%02d.png" % [out, name, i / 2])
	print("AUDITMOMENTS %s filmed" % name)


func _hold_all() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			m.state = "recover"
			m._t = 1e9
			m._cd = 1e9


func _common():
	var best = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = m
	return best


func run(main, hero, dir: String, parts: String) -> void:
	M = main
	h = hero
	out = dir
	var want := parts.split(",", false) if parts != "" else PackedStringArray(["hit", "death", "boss", "loot", "level", "flask", "chest", "quest"])
	await M.go_to("floor2", "down")
	await M._wait(1.5)
	if M.sight != null:
		M.sight.see_all()
	_hold_all()
	var L = M.loot
	if "hit" in want:
		var m = _common()
		if m != null:
			for side in ["front", "side"]:
				h._turn(Vector2(1, 1).normalized() if side == "front" else Vector2(1, -1).normalized())
				m.world = h.world + Vector2(1.0, 0.0)
				await M._wait(0.6)
				h.life = h.max_life
				h.unhurt = false
				h.hurt_by(h.max_life * 0.2, "phys", [], {}, m, m.world)
				await _film("hit_" + side, h.world, 1.0)
				h.unhurt = true
	h.unhurt = true
	if "death" in want:
		var m = _common()
		if m != null:
			m.world = h.world + Vector2(1.2, 0.3)
			await M._wait(0.5)
			rec["death_kind"] = m.kind
			m.hurt(1e9)
			await _film("death", m.world, 2.0)
	if "boss" in want:
		var b = M._d_boss()
		if b != null:
			h.world = M._spot_near(b.world, 2.5, h.world)
			await M._wait(1.0)
			rec["boss_kind"] = b.kind
			M._d_kill(b)
			await _film("boss", b.world, 3.0)
	if "loot" in want:
		var at: Vector2 = h.world
		var base: Dictionary = L.roll_gear(1)
		var u = L.unique_piece("rustywrench")
		for r in 4:
			var it: Dictionary = base.duplicate(true)
			it["rarity"] = r
			if r == 3 and u != null:
				it = u
			L.lay_item(at + Vector2(1.0 + r * 0.8, 0.6), it)
		await _film("loot", at + Vector2(2.2, 0.6), 1.5)
	if "level" in want:
		L.gain_xp(L.xp_to_next(L.level) + 1.0)
		await _film("level", h.world, 2.5)
	if "flask" in want:
		h.life = h.max_life * 0.5
		await M._wait(0.3)
		L.drink()
		await _film("flask", h.world, 1.5)
	if "chest" in want:
		var best = null
		for p in M.map.props:
			if p["kind"] == "chest" and int(p.get("state", 1)) == 0 and (best == null or Vector2(p["x"], p["y"]).distance_to(h.world) < Vector2(best["x"], best["y"]).distance_to(h.world)):
				best = p
		if best != null:
			var at := Vector2(best["x"], best["y"])
			h.world = M._spot_near(at, 2.5, h.world)
			await M._wait(1.0)
			h.world = M._spot_near(at, 0.9, h.world)
			await _film("chest", at, 2.0)
		else:
			print("AUDITMOMENTS no chest on floor 2")
	if "quest" in want:
		M.way_depth = 6
		await M.go_to("town", "gate")
		await M._wait(1.5)
		for s in M.town.data["stations"]:
			if str(s["kind"]) == "mystic":
				var at := Vector2(float(s["x"]), float(s["y"]))
				h.world = M._spot_near(at, 3.0, h.world)
				await M._wait(1.0)
				await _film("quest", at, 1.5)
	var f := FileAccess.open("%s/moments.json" % out, FileAccess.WRITE)
	f.store_string(JSON.stringify(rec))
	f.close()
