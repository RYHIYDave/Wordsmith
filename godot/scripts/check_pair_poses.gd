## THE PAIR'S ENTRANCE, ITS POSES (step 1): the stills of floor 13's two bosses' scene, on their own floor, the hero with them, as the phone
## shows them: `--only=pairposes --posedir=<ABS dir of tools/pair_poses.ts> --shots=<ABS dir> --phone=1266x585 --touch=1`. The pictures are read
## from that folder, not from the game: nothing of the scene is in the game yet. `--pose=<name>` one of them alone.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")
## (the middle of the drawing, on the arena's paved floor)
const MID := Vector2(1945, 1876)


func run(M, h, dir: String) -> void:
	var from: String = M._arg("posedir")
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(from.path_join("poses.json")))
	var laid := ""
	for key in all:
		var P: Dictionary = all[key]
		var cls := str(P.get("cls", "warrior"))
		if M._arg("pose") != "" and not key.begins_with(M._arg("pose")):
			continue
		if laid != cls:
			laid = cls
			M.set_class(cls, true)
			Save.restore_run(M, M.trial_run(cls, 13))
			M.loot.derive()
			M.hero_mode = "normal"
			await M.go_to("floor13", "down")
			await M._wait(1.0)
			h.life = h.max_life
			if M.sight != null:
				M.sight.see_all()
			for o in M._monsters.list.duplicate():
				if is_instance_valid(o):
					M._monsters.take_off(o)
		var look = M.look
		var made: Array = [_put(look.flat_layer, from, P["floor"])]
		for f in P["figs"]:
			made.append(_put(look.stands, from, f))
		h.world = Iso.to_world(MID + Vector2(P["hero"][0], P["hero"][1]))
		h.face = Iso.to_world(Vector2(1, 0.1)).normalized()
		M._hud.visible = false
		if M._mini != null:
			M._mini.visible = false
		var bars := CanvasLayer.new()
		bars.layer = 50
		var V: Vector2 = M.get_viewport().get_visible_rect().size
		for y in [0.0, V.y - roundf(V.y * 0.09)]:
			var r := ColorRect.new()
			r.color = Color.BLACK
			r.position = Vector2(0, y)
			r.size = Vector2(V.x, roundf(V.y * 0.09))
			bars.add_child(r)
		M.add_child(bars)
		var at := MID + Vector2(P["cam"][0], P["cam"][1])
		for i in 40:
			h.held = 1.0
			h._cam.zoom = Vector2.ONE * float(P["cam"][2]) * V.x / 1266.0
			h.lean = at - h.position - Vector2(0, -24)
			await M.get_tree().process_frame
		await M._snap(dir.path_join("pose_%s.png" % key))
		print("PAIRPOSES %s: the hero at %s, the screen %s, the camera at %s" % [key, h.world, V, h._cam.get_screen_center_position() - MID])
		for s in made + [bars]:
			s.queue_free()
		h.lean = Vector2.ZERO
	print("PAIRPOSES: done")


func _put(layer: Node, from: String, f: Dictionary) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = ImageTexture.create_from_image(Image.load_from_file(from.path_join(str(f["file"]))))
	# (what flies before all of them: sorted as if it stood nearer)
	var nearer := 150.0 * float(f["front"])
	s.position = MID + Vector2(f["x"], float(f["y"]) + nearer)
	s.offset = -Vector2(f["ax"], float(f["ay"]) + nearer)
	layer.add_child(s)
	return s
