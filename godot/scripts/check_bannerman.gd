## THE TROLL BANNERMAN (his pick, 15 Dec 2026, of what the brutes' pack leader on floors 3 and 4 is called: “Troll Bannerman”):
## the pack leader found on floor 3 (or 4) and his name read as the game gives it, and floor 9's side boss, The Troll Chieftain,
## read unchanged. With --shots, a picture of each with his name over him (the hero set down beside him).
##   --only=bannerman --shots=<dir> [--phone=1266x585 --touch=1]
## Last line: "BANNERMAN: N checks, M wrong".
extends RefCounted

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print(("BANNERMAN %d %s: " % [n, "OK" if ok else "WRONG"]) + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


func _first(kind: String):
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and str(m.kind) == kind:
			return m
	return null


func _beside(m, far: float, wait: float) -> void:
	# (no HOW TO PLAY over the pictures, the walking lesson's included; the floor's own card gone by)
	M.loot.taught = true
	h.walked = 9999.0
	await M._wait(4.0)
	# (the hero up the screen from him, that his name stands clear in the middle of it, below the prompts at the top)
	h.world = M._free_near(m.world - Vector2(1.0, 1.0).normalized() * far)
	if not m.mgr.sees(m.world, h.world):
		h.world = M._free_near(m.world + Vector2(-1.0, 0.0) * far)
	await M._wait(wait)
	print("  (the hero %.1f tiles from him)" % h.world.distance_to(m.world))


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	# (no HOW TO PLAY over the pictures)
	M.loot.taught = true
	# THE PACK LEADER: floor 3 laid again until a laying has him (floor 4 after), as check_brute2.gd finds him
	var chief = null
	var where := ""
	for fl in ["floor3", "floor3", "floor3", "floor3", "floor4", "floor4", "floor4", "floor4"]:
		await M.go_to("town", "down")
		await M._wait(0.5)
		await M.go_to(fl, "down")
		await M._wait(1.0)
		chief = _first("chieftain")
		if chief != null:
			where = str(M.place)
			break
	_line(chief != null, "the pack leader found (%s)" % where)
	if chief != null:
		var t: String = str(chief.title)
		_line(t.ends_with("Troll Bannerman"), "his name as the game gives it: \"%s\"" % t)
		_line(not t.contains("Chieftain"), "\"Chieftain\" not in it")
		_line(str(M._monsters._defs["chieftain"]["name"]) == "Troll Bannerman", "the floor's table: \"%s\"" % str(M._monsters._defs["chieftain"]["name"]))
		if dir != "":
			await _beside(chief, 4.0, 0.4)
			await _shot(dir.path_join("a_troll_bannerman_floor3.png"))
	# FLOOR 9'S SIDE BOSS, unchanged
	await M.go_to("town", "down")
	await M._wait(0.5)
	await M.go_to("floor9", "down")
	await M._wait(1.0)
	var boss = _first("warchief")
	_line(boss != null and str(boss.title) == "The Troll Chieftain", "floor 9's side boss: \"%s\"" % (str(boss.title) if boss != null else "-"))
	if boss != null and dir != "":
		# (for the picture only: the camp's other monsters near him hidden, that his name is not lost among theirs)
		for m in M._monsters.list:
			if is_instance_valid(m) and m != boss and m.world.distance_to(boss.world) < 14.0:
				m.visible = false
		await _beside(boss, 6.0, 0.5)
		await _shot(dir.path_join("b_troll_chieftain_floor9.png"))
	print("BANNERMAN: %d checks, %d wrong" % [n, bad.size()])
