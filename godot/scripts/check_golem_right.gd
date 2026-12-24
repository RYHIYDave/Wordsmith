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
	await M._wait(9.0)
	# (on the open pale floor, and in the shade by a wall)
	var spots := {"open": h.world}
	if M._arg("at2") != "":
		var q: PackedStringArray = str(M._arg("at2")).split(",")
		spots["shade"] = Vector2(float(q[0]), float(q[1]))
	print("GOLEMRIGHT stands at %s" % h.world)
	for name in spots:
		for p in POSES:
			C.clear()
			h.world = spots[name]
			h._place()
			var g = C.one("qgolem", h.world + Vector2(1.7, -1.7), Vector2(1, 0), "chase", 7001)
			var some: Array = [g]
			for e in [["cultist", Vector2(3.6, -2.6)], ["firepot", Vector2(-0.4, -3.4)]]:
				if C._d1.has(e[0]):
					some.append(C.one(e[0], h.world + e[1], -(e[1] as Vector2).normalized(), "chase", 7010 + some.size()))
			for m in some:
				m.held_in = true
				m.art.fetch()
			await M._wait(1.2)
			for m in some:
				m.set_process(false)
				m._set_list("idle", true)
				m._show()
			g.world = h.world + Vector2(1.7, -1.7)
			g._place()
			var k := "%s_%d" % p
			var S: Sprite2D = g._sprite
			S.material = null
			S.texture = ImageTexture.create_from_image(Image.load_from_file(stills + "/" + k + ".png"))
			S.centered = false
			S.region_enabled = false
			S.scale = Vector2(0.5, 0.5)
			S.offset = Vector2(info[k]["x"], info[k]["y"])
			S.modulate = Color.WHITE
			g._lights.visible = false
			for i in 4:
				await M.get_tree().process_frame
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/game_%s_%s.png" % [dir, name, k])
	print("GOLEMRIGHT: done, %s" % [C._d1.keys()])
