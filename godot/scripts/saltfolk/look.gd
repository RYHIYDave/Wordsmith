## THE SALT FLAT'S MONSTERS ON THE SALT FLAT ITSELF, stills (step one): `--only=saltlook --desert=1 --place=salt --shots=<dir>
## --scenes=<json> --pics=<dir> --phone=1266x585 --touch=1`. The flat is on its own branch (art/desert-salt-fight): this is run on a test
## merge with it. `pics`: what tools/saltfolk_look.ts --all=<dir> painted; `scenes`: {name: {at: [x, y], put: [[picture, dx, dy, shadow],
## ...]}}, each so many picture pixels from the hero. Every one is stood and mirrored as the flat stands and mirrors its own.
extends RefCounted


func _pic(dir: String, name: String) -> Array:
	var img := Image.load_from_file(dir + "/" + name + ".png")
	var a: Array = JSON.parse_string(FileAccess.get_file_as_string(dir + "/" + name + ".json"))
	return [ImageTexture.create_from_image(img), Vector2(a[0], a[1])]


func run(main, hero, dir: String) -> void:
	var S = main.salt
	if S == null:
		print("SALT LOOK WRONG: no salt flat here")
		return
	var pics: String = main._arg("pics")
	var scenes: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(main._arg("scenes")))
	for m in main._monsters.list:
		m.world = Vector2(4, 4)
		m.visible = false
		m.process_mode = Node.PROCESS_MODE_DISABLED
	main._monsters.list.clear()
	hero.walked = 9999.0
	hero.world = Vector2(90, 6)
	hero.home = hero.world
	await main._wait(5.0)
	var kept := {}
	for k in scenes:
		var sc: Dictionary = scenes[k]
		hero.world = Vector2(sc["at"][0], sc["at"][1])
		hero.home = hero.world
		await main._wait(0.8)
		hero.life = hero.max_life
		var made: Array = []
		var under: Node = S._mirror.get_parent()
		for p in sc["put"]:
			var n: String = p[0]
			if not kept.has(n):
				kept[n] = _pic(pics, n)
			var at: Vector2 = (hero.position + Vector2(p[1], p[2])).round()
			var s := Sprite2D.new()
			s.texture = kept[n][0]
			s.centered = false
			s.position = at
			s.offset = -kept[n][1]
			made.append(s)
			if n.begins_with("fx_"):
				under.add_child(s)
				under.move_child(s, S._mirror.get_index() + 1)
				continue
			S.stands.add_child(s)
			# (what lies in the water to its back has nothing under it to be mirrored)
			if n.begins_with("worm_swim"):
				continue
			var r := Sprite2D.new()
			r.texture = s.texture
			r.centered = false
			r.flip_v = true
			r.position = at
			r.offset = Vector2(-kept[n][1].x, -(s.texture.get_height() - kept[n][1].y))
			r.material = S._made(S.MIRROR)
			r.modulate = Color(0, 1, 1, 0.8)
			under.add_child(r)
			under.move_child(r, S._mirror.get_index() + 1)
			made.append(r)
			if float(p[3]) > 0.0:
				var e := Polygon2D.new()
				var pts := PackedVector2Array()
				for i in 24:
					pts.append(Vector2(cos(i * TAU / 24.0) * float(p[3]), sin(i * TAU / 24.0) * float(p[3]) * 0.42).round())
				e.polygon = pts
				e.color = Color(0.09, 0.05, 0.15, 0.5)
				e.position = at
				S.flats.add_child(e)
				made.append(e)
				var w: Vector2 = main.Iso.to_world(at) if "Iso" in main else preload("res://scripts/iso.gd").to_world(at)
				S.ring(w, 30.0 + float(p[3]), 0.35 + 0.1 * fmod(absf(p[1]), 6.0), 0.8)
		await main.get_tree().process_frame
		await main.get_tree().process_frame
		await RenderingServer.frame_post_draw
		main.get_viewport().get_texture().get_image().save_png(dir + "/" + k + ".png")
		print("SALT LOOK %s: %d" % [k, sc["put"].size()])
		for m in made:
			m.queue_free()
	print("SALT LOOK DONE")
