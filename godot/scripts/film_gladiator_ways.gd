## THE GLADIATOR, THREE WAYS: pictures for his page (`--only=gladways --shots=<dir with scenes.json>`, tools/heroes6_gladiator_ways_stage.ts makes it). The running game, its floor, its
## light and its own monsters; he is laid into them, dot for dot: he is not in the game himself in these two ways yet. `--floor=`, `--spot=x,y`; `--spots=<n>`: places to choose from.
extends "res://scripts/film_twelve.gd"

var _own: Array = []


func _still() -> void:
	super()
	h.lean = Vector2.ZERO
	h.modulate.a = 0.0
	h.unhurt = true


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	M._hud._lesson_told = true
	M._hud.lesson_t = -1.0
	print("KINDS ", M._monsters.list.map(func(m): return m.kind).reduce(func(a, k): a[k] = int(a.get(k, 0)) + 1; return a, {}))
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	h.unhurt = true
	M.get_tree().process_frame.connect(_still)
	if M._arg("spots") != "":
		await _look_round(int(M._arg("spots")))
		return
	h.world = _place()
	h._place()
	await M._wait(1.5)
	var spot: Vector2 = h.world
	for s in JSON.parse_string(FileAccess.get_file_as_string(dir + "/scenes.json")):
		# (the game's own light goes with its hero: he stands, unseen, in the middle of the picture)
		h.world = spot + Iso.to_world(Vector2(s["lean"][0], s["lean"][1]))
		h._place()
		for f in s["foes"]:
			_way_foe(spot, f)
		for i in s["items"]:
			_way_item(spot, i)
		await M._wait(0.45)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/out_%s" % [dir, s["out"]])
		for o in _own:
			if is_instance_valid(o):
				o.queue_free()
		_own.clear()
		await M._wait(0.05)
	print("GLADWAYS DONE")


func _way_item(spot: Vector2, i: Dictionary) -> void:
	var s := Sprite2D.new()
	s.texture = ImageTexture.create_from_image(Image.load_from_file(dir + "/" + str(i["png"])))
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.centered = false
	var at: Array = i.get("at", [0, 0])
	var p := Iso.to_screen(spot.x + float(at[0]), spot.y + float(at[1])).round()
	var shift: Array = i.get("shift", [0, 0])
	var sort := float(i.get("sort", 0))
	s.position = p + Vector2(0, sort)
	s.offset = Vector2(-float(i["foot"][0]) + float(shift[0]), -float(i["foot"][1]) + float(shift[1]) - sort - float(i.get("up", 0)))
	s.z_index = int(i.get("z", 0))
	M._monsters.stands.add_child(s)
	_own.append(s)


func _way_foe(spot: Vector2, f: Dictionary) -> void:
	var at := spot + Vector2(f["at"][0], f["at"][1])
	var m = M._monsters.call_up(str(f["kind"]), at, 900 + _own.size(), (spot - at).normalized())
	if m == null:
		print("NO SUCH ", f["kind"])
		return
	m.seen = true
	m.speed = 0.0
	m._cd = 1e9
	_own.append(m)
	await M._wait(0.12)
	M._monsters.list.erase(m)
	m.set_process(false)
	m.world = at
	m.position = Iso.to_screen(at.x, at.y).round()
	m._over.visible = false
	var up := float(f.get("up", 0))
	# (whoever is thrown: his lamp's glow would stay behind in the air)
	m._lights.visible = not f.has("turn")
	var turn := deg_to_rad(float(f.get("turn", 0)))
	# (he turns about his middle, and his shadow stays under him)
	var mid := Vector2(0, -30)
	m._sprite.rotation = turn
	m._sprite.position = m._sprite.position + mid - mid.rotated(turn) - Vector2(0, up)
