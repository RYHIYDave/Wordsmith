## THE WARRIOR STANDING IN TOWN, FOR ONE QUESTION (`--only=warriortownfilm --shots=<dir> --phone=1266x584 --fixed-fps 30`, with --warriortownslow=0 or 1): 240 pictures of him close by as he stands, s_000.png on;
## then his first steps, w_000.png on, and which of his pictures each was (a line). The two halves put together outside.
extends RefCounted

const HALF := Vector2i(158, 146)


func run(main, h, dir: String) -> void:
	h.unhurt = true
	main.loot.taught = true
	main.loot.quest_given = true
	var told: Dictionary = preload("res://scripts/town_talk.gd").told(main)
	told["met"] = true
	told["trip"] = true
	seed(7)
	main.set_class("warrior", true)
	main._kit_look()
	await main.go_to("town", "gate")
	await main._wait(1.5)
	if main.talk_up():
		main.talk.hide()
	main.get_tree().paused = false
	h.walked = 50.0
	# (clear of the town's people and their names: the open floor farthest from them, near where he comes in)
	var best := h.world as Vector2
	var most := -1.0
	for x in range(-16, 17):
		for y in range(-16, 17):
			var at: Vector2 = h.world + Vector2(x, y) * 0.5
			if at.distance_to(h.world) > 8.0 or main._free_near(at).distance_to(at) > 0.05:
				continue
			var d := 5.0
			for q in main.town.data["stations"]:
				d = minf(d, at.distance_to(Vector2(q["x"], q["y"])))
			d -= at.distance_to(h.world) * 0.05
			if d > most:
				most = d
				best = at
	h.world = best
	h._place()
	h.face = Vector2(1, 1).normalized()
	for c in [main._hud, main._mini, main._touch]:
		if c != null and c is CanvasItem:
			c.visible = false
	if main._touch != null:
		main._touch.on = false
	await main._wait(2.0)
	for c in [main._hud, main._mini]:
		c.visible = false
	h._t = 0.0
	seed(7)
	for k in 240:
		await main.get_tree().process_frame
		await _take(main, h, "%s/s_%03d.png" % [dir, k])
	await RenderingServer.frame_post_draw
	main.get_viewport().get_texture().get_image().save_png(dir + "/whole.png")
	var seen: Array = []
	for k in 24:
		if k == 6:
			Input.action_press("move_right") if InputMap.has_action("move_right") else null
			h.set_meta("film", 1)
		await main.get_tree().process_frame
		seen.append([h._list, int(h._t * 30.0), snappedf(h.walked, 0.01)])
		await _take(main, h, "%s/w_%03d.png" % [dir, k])
	print("WARRIORTOWN rate %.0f, list, clock, walked: %s" % [h.idle_fps(), str(seen)])


func _take(main, h, path: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = main.get_viewport().get_texture().get_image()
	var at: Vector2 = h._sprite.get_global_transform_with_canvas().origin * (Vector2(img.get_size()) / main.get_viewport().get_visible_rect().size)
	var from := Vector2i(at.round()) - Vector2i(HALF.x / 2, 112)
	img.get_region(Rect2i(from, HALF)).save_png(path)
