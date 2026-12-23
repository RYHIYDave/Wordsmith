## THE SIDE BOSSES' ARRIVALS, IN STILLS (--only=sidestills [--side=stoker|keys|chief|wolf] [--probe=1] --shots=<ABS dir>
## --phone=1266x585 --touch=1): the Stoker (floor 3), the two Keybearers (5), the Troll Chieftain and the Mist Wolf (9), each in his
## own place in the running game.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const WHERE := {"stoker": ["floor3", ["stoker"]], "keys": ["floor5", ["keyblade", "keyflame"]], "chief": ["floor9", ["warchief"]], "wolf": ["floor9", ["mistwolf"]]}

var M
var h


func _of(kind: String):
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == kind and not m.dead:
			return m
	return null


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 9)
	DirAccess.make_dir_recursive_absolute(dir)
	for side in WHERE:
		if M._arg("side") != "" and M._arg("side") != side:
			continue
		await M.go_to("town", "down")
		await M._wait(0.3)
		await M.go_to(WHERE[side][0], "down")
		await M._wait(0.5)
		await _probe(side, dir)
	print("SIDESTILLS done")


func _probe(side: String, dir: String) -> void:
	var a = _of(WHERE[side][1][0])
	if a == null:
		print("SIDESTILLS %s: not on the floor (%s)" % [side, M.place])
		return
	print("SIDESTILLS %s: %s at %s, face %s, title %s, state %s, art %s, r %s; start %s; laying %s" % [side, M.place, a.world, a.face, a.title, a.state, a.art.name, a.r, M.map.start, load("res://scripts/new_floor.gd").pick])
	for m in M._monsters.list:
		if is_instance_valid(m) and m.world.distance_to(a.world) < 9.0:
			print("   near: %s %s %s pack %s" % [m.kind, m.world, m.state, m.pack_id])
	var c0: Vector2 = a.world.floor()
	for y in range(int(c0.y) - 13, int(c0.y) + 14):
		var row := ""
		for x in range(int(c0.x) - 14, int(c0.x) + 15):
			row += "B" if Vector2(x, y) == c0 else ("." if M.map.walkable(x, y) else "#")
		print("   %4d %s" % [y, row])
	print("   x from %d" % (int(c0.x) - 14))
	for m in M._monsters.list:
		m.set_process(false)
	var i := 0
	for off in [Vector2(-5, 0), Vector2(0, -5), Vector2(0, 5), Vector2(5, 0)]:
		h.world = M._free_near(a.world + off)
		M.sight.see_all()
		await M._wait(0.8)
		h.held = 9.0
		h._cam.zoom = Vector2.ONE
		h.lean = (a.position - h.position) * 0.5
		await M._wait(0.3)
		await _shot("%s/probe_%s_%d.png" % [dir, side, i])
		i += 1
