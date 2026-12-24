## THE GIANT AMALGAMATION, ITS STILLS IN ITS OSSUARY (docs/audit/2026-12-23/amalgam-fight): `--only=amalgamposes --shots=<ABS dir>`, the shots
## and their pictures told by the file WS_AM_SHOTS (tools/amalgam_giant_look.ts writes it; places in tiles from where it lies in its hall). Stills only: nothing of the game uses this.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")


func run(M, h, dir: String) -> void:
	var B = preload("res://scripts/check_boss_intro.gd").new()
	B.M = M
	B.h = h
	await B._onto(4)
	var boss = B._boss("amalgam")
	var home: Vector2 = boss.world
	# (out in its hall, off the wall it lies by: as it stands once it fights)
	for R in M._doors.map.rooms:
		if M._doors.FloorMap.in_room(R, boss.world):
			print("AMPOSES room %s" % str(R).left(200))
			home = Vector2(R["x"] + R["w"] * 0.5, R["y"] + R["h"] * 0.5)
	print("AMPOSES home %s" % home)
	M._doors.set_process(false)
	if M._mini != null:
		M._mini.visible = false
	var look = M.look
	var shots: Array = JSON.parse_string(FileAccess.get_file_as_string(OS.get_environment("WS_AM_SHOTS")))
	# (its fight's own look asked for in a shot (`fight`): he stands where he does, awake and still; else he is not in his hall)
	var fights := shots.any(func(q): return q.has("fight"))
	if fights:
		M._monsters.wake(boss)
		boss.waits = true
	else:
		M._monsters.take_off(boss)
	for S in shots:
		var made: Array = []
		var at := home + Vector2(S["hero"][0], S["hero"][1])
		h.world = at
		h.face = (Vector2(S["face"][0], S["face"][1]) if S.has("face") else Vector2(-1, 0)).normalized()
		h.held = 9.0
		h.unhurt = true
		for P in S.get("pics", []):
			var img := Image.load_from_file(str(P["file"]))
			var s := Sprite2D.new()
			s.texture = ImageTexture.create_from_image(img)
			s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			s.centered = false
			var k := float(P.get("scale", 1.0))
			s.scale = Vector2(k, k)
			var before := float(P.get("before", 0.0))
			s.offset = -Vector2(P["ax"], P["ay"]) - Vector2(0, before / k)
			s.position = Iso.to_screen(home.x + P["at"][0], home.y + P["at"][1]) + Vector2(0, before)
			if P.get("flat", false):
				look.flat_layer.add_child(s)
			else:
				look.stands.add_child(s)
			made.append(s)
		var bars := CanvasLayer.new()
		bars.layer = 50
		M.add_child(bars)
		var V: Vector2 = M.get_viewport().get_visible_rect().size
		for G in S.get("glows", []):
			var g := Sprite2D.new()
			g.texture = preload("res://scripts/figure_glow.gd").tex()
			g.material = preload("res://scripts/figure_glow.gd").added()
			g.position = Iso.to_screen(home.x + G[0], home.y + G[1])
			g.scale = Vector2(G[2], G[2] * 0.5) / 32.0
			g.modulate = Color(1.0, 0.22, 0.26, G[3])
			look.flat_layer.add_child(g)
			made.append(g)
		if S.get("bars", true):
			for y in [0.0, V.y - roundf(V.y * 0.09)]:
				var r := ColorRect.new()
				r.color = Color.BLACK
				r.position = Vector2(0, y)
				r.size = Vector2(V.x, roundf(V.y * 0.09))
				bars.add_child(r)
		var z := float(S.get("zoom", 1.0))
		for i in int(S.get("frames", 50)):
			if S.has("aim"):
				var aim: Vector2 = Iso.to_screen(home.x + S["aim"][0], home.y + S["aim"][1]) + Vector2(0, -float(S.get("up", 0.0)))
				h.lean = (aim - h.position - Vector2(0, -24))
				h._cam.zoom = Vector2(z, z)
			else:
				h.lean = Vector2.ZERO
				h._cam.zoom = Vector2.ONE
			h.held = 9.0
			if M._hud != null and S.get("bars", true):
				M._hud.card_only = true
				M._hud.queue_redraw()
			if fights:
				# (he waits, his pictures read in, till the last frames: then still, his bar up)
				var last := i >= int(S.get("frames", 50)) - 4
				boss.waits = not last
				boss.world = home
				boss.set_process(not last)
				M._monsters.set_process(not last)
				boss._sprite.visible = str(S.get("fight", "")) == "own"
			for L in S.get("lights", []):
				look.spot(Iso.to_screen(home.x + L[0], home.y + L[1]) / 2.0 - Vector2(0, float(L[2])), float(L[3]), float(L[4]))
			# (the last of them drawn with its lights: they are asked for afresh every frame)
			if i == int(S.get("frames", 50)) - 1:
				await RenderingServer.frame_post_draw
			else:
				await M.get_tree().process_frame
		M.get_viewport().get_texture().get_image().save_png(dir.path_join("%s.png" % S["name"]))
		print("AMPOSES %s hero %s view %s" % [S["name"], h.world, V])
		for s in made:
			s.queue_free()
		bars.queue_free()
		if M._hud != null:
			M._hud.card_only = false
