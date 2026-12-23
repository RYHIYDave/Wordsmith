## THE PHYSICIAN'S ENTRANCE, STILLS (`--only=physposes --shots=<ABS dir> --phone=1266x585 --touch=1 [--physlook=1]`): floor 14 as the game lays it, the
## hero a Warrior set down where his entrance has him, each great picture of the scene held still under the scene's own camera, bars and light.
## `--physlook=1`: only the place as it is, and what stands about him.
## The pictures are read from a folder of their own, WS_PHYS_PICS (npx tsx tools/physician_poses.ts <dir>): nothing baked for good yet.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")
const Cine := preload("res://scripts/boss_cines/physician.gd")

var M
var h
var dir := ""


func shot(name: String) -> void:
	for i in 3:
		await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir.path_join(name + ".png"))


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 14))
	M.loot.derive()
	M.hero_mode = "normal"
	await M.go_to("floor14", "down")
	await M._wait(0.6)
	if M.sight != null:
		M.sight.see_all()
	var boss = null
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
		elif is_instance_valid(o):
			boss = o
	print("PHYS boss at ", boss.world, " screen ", boss.position, " face ", boss.face, " art ", boss.art)
	if M._arg("physlook") == "1":
		h.world = Vector2(50.5, 178.0)
		h.position = Iso.to_screen(h.world.x, h.world.y)
		await M._wait(0.4)
		for n in M.look.stands.get_children():
			if n is Sprite2D and n.texture != null and n.visible and n.position.distance_to(boss.position) < 420.0:
				print("PHYS stands ", Iso.to_world(n.position), " ", n.position - boss.position, " ", n.region_rect.size if n.region_enabled else n.texture.get_size(), " a ", n.modulate.a)
		await shot("look1")
		h.lean = boss.position + Vector2(0, -90) - h.position
		await shot("look2")
		return
	await _stills(boss)


var pics: Dictionary
var bars: CanvasLayer


func tex(name: String) -> ImageTexture:
	return ImageTexture.create_from_image(Image.load_from_file(OS.get_environment("WS_PHYS_PICS").path_join(name + ".png")))


func put(name: String, at: Vector2, a: Dictionary, sort := 0.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = tex(name)
	# (drawn among what stands as if its foot were `sort` further down)
	s.position = at + Vector2(0, sort)
	s.offset = -Vector2(a["ax"], a["ay"]) - Vector2(0, sort)
	M.look.stands.add_child(s)
	return s


func cam(at: Vector2, z: float) -> void:
	h._cam.zoom = Vector2(z, z)
	h.lean = at - h.position - Vector2(0, -24)


func glow(at: Vector2, r: float, c: Color, layer: Node) -> Sprite2D:
	var g := GradientTexture2D.new()
	g.width = 128
	g.height = 128
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(1.0, 0.5)
	g.gradient = Gradient.new()
	g.gradient.set_color(0, c)
	g.gradient.set_color(1, Color(c, 0.0))
	var s := Sprite2D.new()
	s.texture = g
	s.position = at
	s.scale = Vector2.ONE * r / 64.0
	var q := CanvasItemMaterial.new()
	q.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	s.material = q
	s.z_index = 5
	layer.add_child(s)
	return s


func _stills(boss) -> void:
	pics = JSON.parse_string(FileAccess.get_file_as_string(OS.get_environment("WS_PHYS_PICS").path_join("pics.json")))
	var L = M.look
	var G: Vector2 = Iso.to_screen(Cine.GALLERY.x, Cine.GALLERY.y)
	for n in L.stands.get_children():
		if n is Sprite2D and n.texture != null and n.texture.get_size() != Vector2.ZERO and n.position.distance_to(G) < 2.0:
			G = n.position
	# (his fight's own figure out of the way, in the room's far corner: the pictures stand for him)
	boss.world = Vector2(38.5, 182.5)
	var here: Vector2 = Cine.place()
	var at: Vector2 = Iso.to_screen(here.x, here.y)
	h.life = h.max_life
	h.world = Cine.mark()
	h.position = Iso.to_screen(h.world.x, h.world.y)
	h.face = (here - h.world).normalized()
	print("PHYS he stands at %s, the gallery %s off him, the hero %s, open there: %s %s" % [here, G - at, h.position - at, M._doors.map.walkable(floori(here.x), floori(here.y)), M._doors.map.walkable(floori(h.world.x), floori(h.world.y))])
	# (nothing of the screen's writing; the bars)
	M._hud.visible = false
	if M._mini != null:
		M._mini.visible = false
	if M._touch != null and M._touch is CanvasItem:
		M._touch.visible = false
	bars = CanvasLayer.new()
	bars.layer = 20
	M.add_child(bars)
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	for i in 2:
		var r := ColorRect.new()
		r.color = Color.BLACK
		r.size = Vector2(V.x, roundf(V.y * 0.09))
		r.position.y = i * (V.y - r.size.y)
		bars.add_child(r)
	# HIS AUDIENCE, their lamps
	var bowed := put("bowed", G, pics["aud"], 40.0)
	var turned := put("turned", G, pics["aud"], 40.0)
	turned.visible = false
	var lamps: Array = []
	for q in pics["lamps"]:
		var p: Vector2 = G + Vector2(q[0] - pics["aud"]["ax"], q[1] - pics["aud"]["ay"])
		glow(p, 58.0, Color(0.78, 0.86, 0.5, 0.16), L.stands)
		lamps.append(p)
	var light := func() -> void:
		# (`spot` is told in game pixels, half of these)
		for p in lamps:
			L.spot((p + Vector2(0, 20)) / 2.0, 46.0, 0.6)
		L.spot((G + Vector2(0, -40)) / 2.0, 120.0, 0.55)
		L.spot((at + Vector2(0, -50)) / 2.0, 70.0, 0.95)
		L.spot((h.position + Vector2(0, -36)) / 2.0, 52.0, 0.8)
	M.get_tree().process_frame.connect(light)
	var wipe := put("wipe", at, pics["him"])
	var rap := put("rap", at, pics["him"])
	rap.visible = false
	await M._wait(1.2)
	# 1 THE THEATRE, its lamps up
	cam(at + Vector2(40, -106), 1.6)
	await shot("1_theatre")
	# 2 HE WIPES THE LENS
	bowed.modulate = Color(0.62, 0.6, 0.62)
	var shine := glow(at + Vector2(33, -98), 60.0, Color(0.9, 0.92, 0.66, 0.13), L.stands)
	cam(at + Vector2(14, -82), 4.0)
	await shot("2_wipes")
	bowed.modulate = Color.WHITE
	shine.queue_free()
	# 3 ALL HEADS TURN
	wipe.visible = false
	rap.visible = true
	bowed.visible = false
	turned.visible = true
	cam(at + Vector2(12, -137), 2.0)
	await shot("3_turn")
	# 5 THE LINES ON HIM
	# (as he sees him, through the ring)
	h.face = Vector2(1, 1).normalized()
	var thru := CanvasLayer.new()
	thru.layer = 15
	M.add_child(thru)
	var ring := Sprite2D.new()
	ring.texture = tex("through")
	ring.scale = Vector2.ONE * 2.0 * V.x / 1266.0
	ring.position = V / 2.0
	thru.add_child(ring)
	cam(h.position + Vector2(0, -36), 6.0)
	await M._wait(0.1)
	await shot("5_bare")
	print("PHYS hero sprite ", h._sprite.texture.get_size(), " ", h._sprite.offset, " ", h._sprite.scale, " ", h._sprite.region_rect)
	var cuts := PackedVector2Array([Vector2(-6, -42), Vector2(-3, -39), Vector2(1, -38), Vector2(5, -39), Vector2(8, -42),
		Vector2(5, -39), Vector2(9, -38), Vector2(11, -35), Vector2(11, -31), Vector2(9, -26),
		Vector2(-9, -33), Vector2(-5, -30), Vector2(-1, -26), Vector2(4, -21), Vector2(9, -15)])
	var o := Cine.cut_lines(h._sprite, cuts)
	await shot("5_lines")
	o.queue_free()
	thru.queue_free()
	# 4 THE EYE
	var big := CanvasLayer.new()
	big.layer = 15
	M.add_child(big)
	var k := 2.0 * V.x / 1266.0
	for name in ["eye", "face"]:
		var s := Sprite2D.new()
		s.centered = false
		s.texture = tex(name)
		s.scale = Vector2(k, k)
		var o0 := Vector2(-380, -180)
		if name == "eye":
			o0 += Vector2(pics["glass"]["x"] - pics["glass"]["r"], pics["glass"]["y"] - pics["glass"]["r"])
		s.position = V / 2.0 + o0 * k
		big.add_child(s)
	cam(at + Vector2(0, -108), 4.0)
	await shot("4_eye")
	M.get_tree().process_frame.disconnect(light)
	print("PHYS stills done")
