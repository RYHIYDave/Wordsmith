## THE MOTH'S ENTRANCE, STEP 1: ITS FIVE STILLS TAKEN IN THE GAME, on the top of the Quiet Tower, the hero there, at the zoom the scene has
## (boss_cines/moth.gd STILLS, Scene): `--only=mothposes --mothart=<ABS dir of tools/bake_moth_entrance.ts and moth_tower_shape.py>
## --shots=<ABS dir> --phone=1266x585 --touch=1`. The pictures are read from that folder: nothing of them is in the game yet.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Mothc := preload("res://scripts/boss_cines/moth.gd")


func run(M, h, dir: String) -> void:
	var from: String = M._arg("mothart")
	if not FileAccess.file_exists(from + "/moth_scene.json"):
		print("MOTHPOSES: no pictures in '%s'" % from)
		return
	await M.go_to("floor20", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	var top: Dictionary = M.tower.plan["top"]
	var foot: Vector2 = Iso.to_screen(float(top["cx"]), float(top["cy"]))
	h.world = Iso.to_world(foot + Vector2(-36, 40) * 2.0)
	h.unhurt = true
	await M._wait(1.0)
	var boss = M.tower._moth()
	var live: String = "she waits at %s, the lectern at %s, the hero %s, her sheets in hand %d" % [boss.world, Vector2(top["cx"], top["cy"]), h.world, boss.art.held()] if boss != null else "no Moth"
	print("MOTHPOSES: ", live)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/moth_today.png")
	var art: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(from + "/moth_scene.json"))
	var bytes := 0
	for k in art:
		var im := Image.load_from_file("%s/%s.png" % [from, k])
		im.convert(Image.FORMAT_RGBA8)
		bytes += im.get_data_size()
		art[k]["tex"] = ImageTexture.create_from_image(im)
	var shape := Image.load_from_file(from + "/tower.png")
	shape.convert(Image.FORMAT_L8)
	bytes += shape.get_data_size()
	if boss != null:
		# (her fight's own figure off the floor: nothing of her fight is in the stills)
		M._monsters.take_off(boss)
	M._monsters.perils.list.clear()
	h.life = h.max_life
	var sc = Mothc.Scene.new()
	sc.art = art
	sc.tower = ImageTexture.create_from_image(shape)
	sc.tower_rect = Rect2(-275, -215, 550, 400)
	sc.position = foot
	sc.scale = Vector2(2, 2)
	M.look.flat_layer.add_child(sc)
	if M.look._dark != null:
		M.look._dark.visible = false
	M._hud.visible = false
	if M._mini != null:
		M._mini.visible = false
	if M._touch != null:
		M._touch.visible = false
	var bars := CanvasLayer.new()
	bars.layer = 20
	M.add_child(bars)
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	for i in 2:
		var r := ColorRect.new()
		r.color = Color.BLACK
		r.size = Vector2(V.x, roundf(V.y * 0.09))
		r.position = Vector2(0, 0 if i == 0 else V.y - r.size.y)
		bars.add_child(r)
	var n := 0
	for k in Mothc.STILLS:
		n += 1
		var S: Dictionary = Mothc.STILLS[k]
		h.world = Iso.to_world(foot + Vector2(S["him"]) * 2.0)
		h.face = (Vector2(top["cx"], top["cy"]) - h.world).normalized()
		h.held = 9.0
		var P: Dictionary = (S["put"] as Dictionary).duplicate()
		P["t"] = S["t"]
		sc.him = S["him"]
		sc.put(P)
		h._cam.zoom = Vector2.ONE * float(S["zoom"])
		# (smaller than its own dots: smoothed, so that none of them is dropped)
		M.get_viewport().canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR if float(S["zoom"]) < 1.0 else Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
		for f in 40:
			h.lean = foot + Vector2(S["at"]) * 2.0 - h.position - Vector2(0, -24)
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/moth_%d.png" % [dir, n])
		print("MOTHPOSES %d: %s, zoom %.2f" % [n, k, float(S["zoom"])])
	var Cine = load("res://scripts/boss_cine.gd")
	var shut: bool = Cine.spec_of("moth").is_empty()
	Mothc.MOTH_INTRO = true
	print("MOTHPOSES: her opening as it is today, the switch off %s, on %s (no ENTRANCE yet)" % [shut, Cine.spec_of("moth").is_empty()])
	print("MOTHPOSES: %d stills, %d pictures, %.1f MB in memory" % [n, art.size() + 1, bytes / 1e6])
