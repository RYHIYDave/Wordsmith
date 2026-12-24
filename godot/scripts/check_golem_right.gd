## THE QUARRY GOLEM DONE RIGHT, BEFORE HE IS BAKED: his stills stood in the running game (--only=golemright --stills=<dir of tools/golem_right_stills.ts>), in the
## quarry, beside the hero, a cultist and a firepot thrower. The monsters are the game's own; only the golem's picture is put on by hand here, a dot of
## his half a game pixel as every other's. Nothing of the game asks for this file.
extends RefCounted

const POSES := [["stand", 0], ["stand", 3], ["stand", 7], ["rear", 0], ["holds", 3], ["heap", 0]]
const FACE := [Vector2(1, 0), Vector2(0, -1), Vector2(1, 1), Vector2(0, 1), Vector2(-1, 1), Vector2(-1, 0), Vector2(-1, -1), Vector2(1, -1)]
var M
var h


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	var stills := str(M._arg("stills"))
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(stills + "/stills.json"))
	var C = load("res://scripts/check_small_room.gd").new()
	C.M = M
	C.h = h
	await C._floor("floor6")
	C._d1.merge(JSON.parse_string(load("res://scripts/packed.gd").text("res://assets/floor6v3/monsters.json"))["defs"])
	await M._wait(17.0)
	# (--find=sun or shade: the widest open place this laying has, by the floor's own light; nothing underfoot four tiles round)
	if M._arg("find") != "":
		h.world = _open(M._arg("find") == "shade")
		h._place()
		await M._wait(1.0)
	var spots := {"open": h.world}
	if M._arg("at") != "":
		var o: PackedStringArray = str(M._arg("at")).split(",")
		spots["open"] = Vector2(float(o[0]), float(o[1]))
	if M._arg("at2") != "":
		var q: PackedStringArray = str(M._arg("at2")).split(",")
		spots["shade"] = Vector2(float(q[0]), float(q[1]))
	print("GOLEMRIGHT stands at %s" % h.world)
	for name in spots:
		for p in POSES:
			if M._arg("poses") != "" and not "%s_%d" % p in str(M._arg("poses")).split(","):
				continue
			M._monsters.set_process(true)
			C.clear()
			h.world = spots[name]
			h._place()
			# (where he looks, there the hero is: a little over two tiles off)
			var at: Vector2 = h.world - (FACE[p[1]] as Vector2).normalized() * 2.9
			var g = C.one("qgolem", at, FACE[p[1]], "chase", 7001)
			var some: Array = [g]
			for e in [["cultist", (FACE[p[1]] as Vector2).normalized().rotated(-1.5) * 2.2], ["firepot", (FACE[p[1]] as Vector2).normalized().rotated(1.3) * 2.0]]:
				if C._d1.has(e[0]):
					some.append(C.one(e[0], h.world + e[1], -(e[1] as Vector2).normalized(), "chase", 7010 + some.size()))
			for m in some:
				m.held_in = true
				m.art.fetch()
			await M._wait(1.0)
			for m in some:
				m.set_process(false)
				m._set_list("idle", true)
				m._show()
			g.world = at
			g._place()
			M._monsters.set_process(false)
			var k := "%s_%d" % p
			var S: Sprite2D = g._sprite
			var was := [S.scale, S.texture.get_size()]
			S.material = null
			S.texture = ImageTexture.create_from_image(Image.load_from_file(stills + "/" + k + ".png"))
			S.centered = false
			S.region_enabled = false
			S.offset = Vector2(info[k]["x"], info[k]["y"])
			S.modulate = Color.WHITE
			g._lights.visible = false
			g.set_physics_process(false)
			for i in 12:
				await M.get_tree().process_frame
			print("GOLEMRIGHT %s: his picture %s at %s, today's %s, shown %s" % [k, S.texture.get_size(), S.scale, was, S.is_visible_in_tree()])
			for n in M.find_children("*", "", true, false):
				if n.get("_shades") is Dictionary and n._shades.has(g.get_instance_id()):
					var sh = n._shades[g.get_instance_id()][1]
					print("GOLEMRIGHT his long shadow: %s, %s, %s, %s, off %s, him %s seen %s" % [sh.visible, sh.texture, sh.transform, sh.modulate, sh.offset, S.modulate, g.seen])
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/game_%s_%s.png" % [dir, name, k])
	print("GOLEMRIGHT: done, %s" % [C._d1.keys()])


func _open(shade: bool) -> Vector2:
	var map = M._monsters.map
	var place = null
	for n in M.find_children("*", "", true, false):
		if n.get("_shades") is Dictionary:
			place = n
	var best: Vector2 = h.world
	var most := -1.0
	for y in range(8, map.h - 8):
		for x in range(8, map.w - 8):
			if not map.walkable(x, y):
				continue
			var at := Vector2(x + 0.5, y + 0.5)
			var ok := 0.0
			for r in [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0]:
				var all := true
				for a in 20:
					var q: Vector2 = at + Vector2.from_angle(a * TAU / 20.0) * r
					var there: bool = map.walkable(floori(q.x), floori(q.y)) and M._monsters.clear(q.x, q.y, 0.4) and map.lift_at(q.x, q.y) == map.lift_at(at.x, at.y)
					if not there or (place != null and r < 4.0 and (place.at_floor(q).r > 0.5) == shade):
						all = false
						break
				if not all:
					break
				ok += 1.0
			if ok > most:
				most = ok
				best = at
	print("GOLEMRIGHT found %s, open %s round" % [best, most])
	return best
