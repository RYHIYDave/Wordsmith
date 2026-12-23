## THE PRINCE'S ENTRANCE, ITS POSES AS STILLS in the Black Room, before anything is baked. `--only=princeposes --poses=<ABS dir of pictures,
## tools/prince_poses_peek.ts <dir> stills> --shots=<ABS dir> --phone=1266x585 --touch=1`. For each: the game's own floor, light and hero,
## his fight's figure out of sight and the painted pose where he would stand, the bars, the scene's camera. Lines PRINCEPOSES ...
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const S := preload("res://scripts/boss_cines/prince.gd")

var M
var h
var _pics: String


func _tex(name: String) -> ImageTexture:
	return ImageTexture.create_from_image(Image.load_from_file(_pics + "/" + name + ".png"))


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	_pics = M._arg("poses")
	await M.go_to("floor17", "down")
	await M._wait(0.8)
	var b = M._d_boss()
	print("PRINCEPOSES laying %s; the boss stands at %s; the clock at %s" % [preload("res://scripts/new_floor.gd").pick, b.world, M.masque.at])
	if M.sight != null:
		M.sight.see_all()
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	var at: Vector2 = Iso.to_screen(S.SPOT.x, S.SPOT.y)
	M._monsters.take_off(b)
	h.world = S.MARK
	await M._wait(0.3)
	for n in M.look.stands.get_children():
		if n is Sprite2D and n.visible and n.texture != null and n.position.distance_to(at) < 120.0:
			print("PRINCEPOSES stands near him: %s at %s, %s from him" % [n.name, n.position, n.position - at])
	var him := Sprite2D.new()
	him.centered = false
	him.offset = Vector2(-150, -170)
	him.position = at
	M.look.stands.add_child(him)
	var lit := Sprite2D.new()
	lit.centered = false
	lit.texture = _tex("light")
	lit.offset = Vector2(-300, -20)
	lit.position = Iso.to_screen(S.WINDOW.x, S.WINDOW.y)
	M.look.flat_layer.add_child(lit)
	var under := Node2D.new()
	under.position = at
	under.draw.connect(func() -> void:
		under.draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.5))
		under.draw_circle(Vector2.ZERO, 24.0, Color(0.02, 0.01, 0.03, 0.6)))
	M.look.flat_layer.add_child(under)
	# (over the bars: the mask comes out of the frame at us, and covers all of it)
	var over := CanvasLayer.new()
	over.layer = 21
	M.add_child(over)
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
	M._hud.visible = false
	if M._mini != null:
		M._mini.visible = false
	if M._touch != null:
		M._touch.visible = false
	h.set_process(false)
	h._cam.position_smoothing_enabled = false
	var clock: Vector2 = Iso.to_screen(M.masque.at.x, M.masque.at.y)
	# [the shot's name, his picture, the camera's place, its zoom, what is laid over the screen]
	var mid: Vector2 = Vector2((at.x + clock.x) / 2.0 + 24.0, at.y - 46.0)
	for q in [["waltz1", "him_waltz1", mid, S.ZOOM, []], ["waltz2", "him_waltz2", mid, S.ZOOM, []], ["bow", "him_bow", at + Vector2(-78, -42), 3.0, []],
			["air", "him_toss", at + Vector2(-120, -42), 3.0, ["mask"]], ["through", "him_toss", at, 3.0, ["view", "inside"]]]:
		him.texture = _tex(q[1])
		h._cam.global_position = q[2]
		h._cam.offset = Vector2.ZERO
		h._cam.zoom = Vector2.ONE * float(q[3])
		for n in over.get_children():
			n.queue_free()
		for o in q[4]:
			var s := Sprite2D.new()
			s.texture = _tex(o)
			s.position = V / 2.0 + (Vector2(-60, 4) if o == "mask" else Vector2.ZERO)
			s.scale = Vector2.ONE * 2.0
			over.add_child(s)
		for k in 5:
			M.look.spot((at + Vector2(0, -34)) / 2.0, 95.0, 0.95)
			M.look.spot((lit.position + Vector2(-40, 60)) / 2.0, 80.0, 0.6)
			M.look.spot((clock + Vector2(0, -60)) / 2.0, 70.0, 0.6)
			if k < 4:
				await M.get_tree().process_frame
		await M._snap("%s/%s.png" % [dir, q[0]])
		print("PRINCEPOSES %s: the camera at %s, zoom %s, his picture %s" % [q[0], h._cam.get_screen_center_position(), h._cam.zoom, q[1]])
	print("PRINCEPOSES DONE")
