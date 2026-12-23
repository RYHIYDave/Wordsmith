## THE KING'S ENTRANCE, ITS STILLS STOOD IN HIS OWN HALL (nothing baked, nothing of the game touched): --only=kingposes --poses=<ABS dir of
## tools/king_entrance_look.ts> --shots=<ABS dir> --phone=1266x585 --touch=1. The floor as the game lays it, the game's own light and
## camera, the scene's zoom and bars; the pictures read from the folder as they are.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const Intro := preload("res://scripts/check_boss_intro.gd")
## (keep.ts: his throne's place in his hall, its floor 19's one laying; the songbird that lies broken before it)
const THRONE := Vector2(53.5, 21.4)
const BIRD := Vector2(55.5, 23.5)
const TABLE := Vector2(56.4, 23.6)

var M
var h
var dir: String
var src: String
var _put: Array = []
var away = null


func pic(name: String, at: Vector2, sort := 0.0) -> Sprite2D:
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(src.path_join(name + ".json")))
	var s := Sprite2D.new()
	s.centered = false
	s.texture = ImageTexture.create_from_image(Image.load_from_file(src.path_join(name + ".png")))
	s.position = Iso.to_screen(at.x, at.y) + Vector2(0, sort)
	s.offset = -Vector2(float(J["ax"]), float(J["ay"]) + sort)
	M.look.stands.add_child(s)
	_put.append(s)
	return s


## The hero stood at `at`, facing `to`, and the game let settle, its light and walls with it; then the shot: its middle (world, and up), its
## zoom. `lit`: the scene's own light, holes cut in the hall's dark as an entrance cuts them (look.gd spot): [world point, up, across, how much].
func shot(name: String, at: Vector2, to: Vector2, look_at: Vector2, up: float, zoom: float, lit: Array = [], bars := true) -> void:
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	var layer := CanvasLayer.new()
	layer.layer = 20
	M.add_child(layer)
	if bars:
		for i in 2:
			var r := ColorRect.new()
			r.color = Color.BLACK
			r.size = Vector2(V.x, roundf(V.y * Cine.BARS))
			r.position = Vector2(0, 0 if i == 0 else V.y - r.size.y)
			layer.add_child(r)
	M._hud.visible = not bars
	if M._mini != null:
		M._mini.visible = not bars
	for i in 24:
		await M.get_tree().process_frame
		if away != null:
			away.world = Vector2(41.0, 129.0)
		h.world = at
		h.face = (to - at).normalized()
		h.life = h.max_life
		h.barrier = h.max_barrier
		h._cam.zoom = Vector2(zoom, zoom)
		h._cam.position = Iso.to_screen(look_at.x, look_at.y) - Vector2(0, up) - h.position + Vector2(0, 24)
		h._cam.reset_smoothing()
		for l in lit:
			M.look.spot(Iso.to_screen(l[0].x, l[0].y) / 2.0 - Vector2(0, float(l[1])), float(l[2]), float(l[3]))
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png(dir.path_join(name + ".png"))
	print("KINGPOSE %s: %s, view %s, zoom %.2f, hero %s" % [name, img.get_size(), V, zoom, at])
	layer.queue_free()
	h._cam.position = Vector2.ZERO
	h._cam.zoom = Vector2.ONE
	for s in _put:
		s.queue_free()
	_put = []


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	src = M._arg("poses")
	Cine.BOSS_INTROS = false
	var I = Intro.new()
	I.M = main
	I.h = hero
	I.dir = d
	await I._onto(19)
	var boss = I._boss("gking")
	print("KINGPOSE his place %s, facing %s; hidden at the throne: %s" % [boss.world, boss.face, M.map.w])
	h.unhurt = true
	await shot("1_today", Vector2(53.5, 38.5), THRONE, Vector2(53.5, 29.5), 24.0, 1.0, [], false)
	await shot("8_fight", Vector2(51.0, 34.0), boss.world, boss.world + Vector2(-0.8, 0.8), 62.0, 2.4, [[boss.world, 36.0, 60.0, 1.0]])
	# (he far off at the floor's other end for the pictures: alive, so that nothing of his floor thinks him fallen)
	away = boss
	await I._secs(0.5)
	# (hide_stands_at takes game pixels, half a picture's)
	for q in [THRONE, BIRD]:
		print("KINGPOSE hidden at %s: %d" % [q, M.look.hide_stands_at(Iso.to_screen(q.x, q.y) / 2.0, 2.0)])
	var mark := Vector2(51.9, 25.0)
	var bed := [THRONE + Vector2(-0.1, 0.0), 36.0, 78.0, 1.0]
	pic("closed", THRONE, 20.0)
	pic("birdup", TABLE)
	await shot("2_closed", Vector2(53.5, 32.5), THRONE, Vector2(53.5, 26.0), 84.0, 1.25, [[bed[0], 36.0, 78.0, 0.6]])
	pic("half", THRONE, 20.0)
	pic("birdup", TABLE)
	await shot("3_half", mark, THRONE, THRONE + Vector2(-0.5, 0.5), 64.0, 2.0, [bed])
	pic("open", THRONE, 20.0)
	pic("birdup", TABLE)
	await shot("4_thing", mark, THRONE, THRONE + Vector2(0.05, -0.05), 86.0, 4.0, [bed])
	pic("open", THRONE, 20.0)
	pic("bird", TABLE)
	await shot("5_bird", mark, TABLE, TABLE + Vector2(-0.3, 0.3), 42.0, 4.0, [[TABLE, 22.0, 46.0, 0.9]])
	pic("rising", THRONE, 20.0)
	pic("bird", TABLE)
	await shot("6_rising", mark, THRONE, THRONE + Vector2(-0.4, 0.4), 58.0, 2.5, [bed])
	pic("stand", THRONE, 20.0)
	pic("bird", TABLE)
	await shot("7_stand", Vector2(51.9, 25.0), THRONE, THRONE + Vector2(-0.6, 0.6), 68.0, 2.4, [bed])
	print("KINGPOSE done")
