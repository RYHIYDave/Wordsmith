## THE OASIS TOWN'S FOUR STOOD IN THE RUNNING TOWN (tools/town_look.ts paints them): for the branch art/desert-town, or once the two have met.
## Copied to godot/scripts/check_town_look.gd there, and run from check_oasis_town.gd's `run` by `--town=look --pieces=<the painter's folder>`:
##   "look": await load("res://scripts/check_town_look.gd").new().run(M, h, D, dir, M._arg("pieces"))
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const AT := {"square": ["the square", Vector2(10, 5)], "bazaar": ["the bazaar", Vector2(-2, 1)]}


func run(M, h, D, dir: String, pieces: String) -> void:
	h.unhurt = true
	D.fire_held = true
	D._packs = {}
	var R := {}
	for q in D.land["roll"]:
		R[str(q[0])] = Vector2(q[1], q[2])
	var all: Array = JSON.parse_string(FileAccess.get_file_as_string(pieces + "/scenes.json"))
	var first := true
	for S in all:
		h.world = M._free_near(R[AT[S["at"]][0]] + AT[S["at"]][1])
		h.home = h.world
		D._stream(true)
		if S["burn"]:
			D.market_lit = true
			for T in D._stalls.filter(func(v): return v["market"] and (v["at"] as Vector2).distance_to(h.world) < 12.0).slice(0, 4):
				D._catch(T, 9.0)
		# (the first time, till the floor's own notices are gone)
		await M._wait(9.0 if first else 1.6)
		first = false
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m):
				M._monsters.take_off(m)
		var put: Array = []
		for p in [{"f": S["name"] + "_floor.png", "x": 0, "y": 0, "ax": 634, "ay": 312, "flat": true}] + S["list"]:
			var s := Sprite2D.new()
			s.texture = ImageTexture.create_from_image(Image.load_from_file(pieces + "/" + p["f"]))
			s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			s.centered = false
			s.offset = Vector2(-p["ax"], -p["ay"])
			s.position = (h.position + Vector2(p["x"], p["y"])).round()
			(D.flats if p.has("flat") else D.stands).add_child(s)
			put.append(s)
		h.life = h.max_life
		await M._wait(0.1)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png(dir + "/" + S["name"] + ".png")
		for s in put:
			s.queue_free()
