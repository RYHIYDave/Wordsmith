## HIS ENTRANCE'S STILLS (act1/warden2.gd). `--only=warden2poses --shots=<dir> --phone=1266x585 --touch=1`, `WS_LAYING=<laying>`.
## The five stills <dir>/still1..5.png: his poses from the folder `WS_W2_POSES` (tools/warden2_poses.ts), the hall's own things
## act1/warden2_hall.gd. `WS_W2_HALL=1`: his hall as it is, from far off, in the light of day (where he can stand, what is before the camera).
extends RefCounted

const W2 := preload("res://scripts/act1/warden2.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var cam: Camera2D


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	h.walked = 1e6
	M.loot.taught = true
	M.loot.ring_lit = true
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.way_depth = 1
	await M.go_to("floor1", "down")
	var t := 0.0
	while M._going and t < 10.0:
		await _wait(0.1)
		t += 0.1
	await _wait(0.5)
	if M.sight != null:
		M.sight.see_all()
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	cam = Camera2D.new()
	M.look.add_child(cam)
	cam.make_current()
	if OS.get_environment("WS_W2_N2") == "1":
		await _n2(dir, OS.get_environment("WS_W2_POSES"))
	elif OS.get_environment("WS_W2_HALL") == "1":
		await _hall(dir)
	else:
		await _stills(dir, OS.get_environment("WS_W2_POSES"))
	print("WARDEN2POSES DONE")


## THE STILLS, in the hall's own measure: `o` its top corner; he and the lock five tiles in from both far walls, the hero down the middle.
const AT := Vector2(5.5, 5.5)
const HERO := Vector2(13.0, 13.0)
var o := Vector2.ZERO
var him: Sprite2D
var told := {}
var spots: Array = []


func _light_all() -> void:
	for q in spots:
		M.look.spot(q[0] / 2.0, q[1], q[2])


func _him(dir: String, pose: String, at: Vector2) -> void:
	if him != null:
		him.queue_free()
	him = Sprite2D.new()
	him.texture = ImageTexture.create_from_image(Image.load_from_file(dir + "/%s.png" % pose))
	him.centered = false
	var p: Dictionary = told[pose]
	him.offset = -Vector2(p["ax"], p["ay"])
	him.position = Iso.to_screen(at.x, at.y)
	M._monsters.stands.add_child(him)


func _on_him(pose: String, what) -> Vector2:
	var p: Dictionary = told[pose]
	return him.position + Vector2(what[0] - p["ax"], what[1] - p["ay"])


func _bars(on: bool, words := "", name := "") -> void:
	for n in M.get_tree().get_nodes_in_group("w2bars"):
		n.queue_free()
	if not on:
		return
	var l := CanvasLayer.new()
	l.layer = 50
	l.add_to_group("w2bars")
	M.add_child(l)
	for y in [0.0, 585.0 - 53.0]:
		var r := ColorRect.new()
		r.color = Color.BLACK
		r.position = Vector2(0, y)
		r.size = Vector2(1266, 53)
		l.add_child(r)
	if words != "":
		var t := Node2D.new()
		t.draw.connect(func() -> void:
			t.draw_set_transform(Vector2(318, 196), 0.0, Vector2(3, 3))
			preload("res://scripts/pixel_font.gd").draw(t, words, 0, 0, Color("#ffe9b0"), {"align": "center", "shadow": Color("#140a18")}))
		l.add_child(t)


func _stills(dir: String, from: String) -> void:
	var H = load("res://scripts/act1/warden2_hall.gd")
	var plan: Dictionary = H.plan()
	told = JSON.parse_string(FileAccess.get_file_as_string(from + "/poses.json"))
	o = Vector2(plan["room"][0], plan["room"][1])
	M._hud.visible = false
	if M._mini != null:
		M._mini.visible = false
	M.get_tree().process_frame.connect(_light_all)
	var at := o + AT
	var doors: Array = []
	for d in plan["doors"]:
		var n = H.Door.new()
		n.position = Vector2(d[0], d[1])
		n.way = int(d[2])
		M._monsters.stands.add_child(n)
		doors.append([n, Iso.to_world(n.position)])
	# (a cell where the wall had none: its arch, and what hung there put out of sight)
	for k in plan["doors"].size():
		if int(plan["doors"][k][3]) == 0:
			doors[k][0].arch(M.look, plan["pics"])
	for q in plan["hide"]:
		for e in M.look._stand1:
			if str(e[1].get("kind", "")) == "wallpiece" and absf(float(e[1]["x"]) * 2.0 - float(q[0])) < 1.0 and absf(float(e[1]["y"]) * 2.0 - float(q[1])) < 1.0:
				e[0].modulate.a = 0.0
	# (pair after pair, as far down each wall)
	doors.sort_custom(func(a, b): return a[1].distance_to(at) < b[1].distance_to(at))
	var lock = H.Lock.new()
	var joints = H.Joints.new()
	M.look.flat_layer.add_child(lock)
	M.look.flat_layer.add_child(joints)
	h.face = Vector2(-1, -1).normalized()
	var set_door := func(d, open: float, slam: float, eyes: float, gold: float) -> void:
		d[0].open = open
		d[0].slam = slam
		d[0].eyes = eyes
		d[0].gold = gold
		d[0].again()
	var stand := func(w: Vector2) -> void:
		h.world = o + w
		h._place()
	# (where a place of the hall is on the screen, `u` down the middle of it from the top corner, tiles along both ways)
	var mid := func(u: float, up: float) -> Vector2:
		return Iso.to_screen(o.x + u, o.y + u) + Vector2(0, -up)
	var up := Vector2(-1, -1).normalized()
	var key_off := 43.0 / 39.19
	var foot := Iso.to_screen(at.x, at.y)
	var one := OS.get_environment("WS_W2_ONE")
	# 1. THE HERO STEPS IN: a huge back bent over something in the floor, light coming up past his arms; along both walls the cells stand open
	lock.position = foot
	joints.visible = false
	_him(from, "back", at - up * key_off)
	lock.hot = 1.35
	lock.rise = 1.5
	lock.wide = 1.75
	lock.again(him)
	for d in doors:
		set_door.call(d, 1.0, -1.0, 0.0, 0.1)
	stand.call(Vector2(11.6, 11.6))
	spots = [[foot + Vector2(0, -30), 170.0, 1.0], [him.position + Vector2(0, -60), 60.0, 0.6]]
	for d in doors:
		spots.append([d[0].position + Vector2(0, -26), 52.0, 0.95])
	_bars(true)
	cam.zoom = Vector2.ONE * 1.27
	cam.position = mid.call(6.55, 0.0)
	await _wait(0.5)
	await _shot(dir + "/still1.png")
	# 2. THE KEY: close, from the side, as it goes over
	_him(from, "turn", at)
	var p: Dictionary = told["turn"]
	lock.position = _on_him("turn", p["lock"])
	lock.hot = 1.15
	lock.rise = 1.0
	lock.wide = 1.0
	lock.again(null)
	H.wash(him, lock.position + Vector2(0, -20), 190.0, Color("#ffb030"), 0.95)
	H.eyes(him, p["eyes"].map(func(e): return _on_him("turn", e) - him.position))
	h.visible = false
	cam.zoom = Vector2.ONE * 2.45
	cam.position = Vector2(_on_him("turn", p["chest"]).lerp(lock.position, 0.3).x + 2.0, _on_him("turn", p["head"]).y + 46.0)
	spots = [[lock.position + Vector2(0, -16), 120.0, 1.0], [him.position + Vector2(0, -70), 90.0, 0.8]]
	await _wait(0.5)
	await _shot(dir + "/still2.png")
	# 3. THE DOORS: the light has run down both walls; one pair shut and smoking, the next slamming, the last still open, beside the hero
	h.visible = true
	stand.call(HERO + Vector2(0.4, 0.4))
	lock.hot = 1.2
	lock.rise = 1.3
	lock.wide = 1.5
	lock.position = foot
	_him(from, "back", at - up * key_off)
	lock.again(him)
	joints.from = at
	joints.ends = doors.map(func(d): return [d[1], d[0].way])
	joints.lay()
	joints.visible = true
	joints.material = H.behind(him)
	joints.run = 19.0
	spots = [[foot, 110.0, 0.8], [him.position + Vector2(0, -60), 60.0, 0.6]]
	for d in doors:
		var far: float = maxf(d[1].x - o.x, d[1].y - o.y)
		if far < 9.5:
			set_door.call(d, 0.0, 0.5, 0.0, 0.7)
		elif far < 17.0:
			set_door.call(d, 0.0, 0.05 if d[0].get_meta("own", true) else 0.0, 0.0, 1.0)
		else:
			set_door.call(d, 0.75, -1.0, 0.0, 0.3)
		spots.append([d[0].position + Vector2(0, -26), 96.0 if far < 17.0 else 44.0, 1.0 if far < 17.0 else 0.8])
	joints.queue_redraw()
	cam.zoom = Vector2.ONE * 1.12
	cam.position = mid.call(7.95, 0.0)
	await _wait(0.4)
	await _shot(dir + "/still3.png")
	# 4. SILENCE: the light gone out of the joints; behind the bars pairs of eyes, one after another, all on him
	joints.a = 0.1
	joints.run = 80.0
	joints.queue_redraw()
	lock.hot = 0.0
	lock.again(null)
	him.visible = false
	spots = []
	for i in doors.size():
		set_door.call(doors[i], 0.0, 9.0, [1.0, 1.0, 1.0, 1.0, 0.95, 0.7, 0.9, 0.55, 0.5, 0.0, 0.4, 0.0][mini(i, 11)], 0.0)
		spots.append([doors[i][0].position + Vector2(0, -26), 46.0, 0.8])
	h.face = Vector2(1, -1).normalized()
	cam.zoom = Vector2.ONE * 1.12
	cam.position = mid.call(7.95, 0.0)
	await _wait(0.5)
	await _shot(dir + "/still4.png")
	# 5. HE HAS DRAWN THE KEY OUT and stands to all his height, the runes waking: his line, his name
	_him(from, "risen", at + Vector2(1.6, 1.6))
	p = told["risen"]
	h.face = up
	stand.call(Vector2(10.7, 10.7))
	H.wash(him, _on_him("risen", p["rune"]) + Vector2(0, 6), 130.0, Color("#ff4f8a"), 0.75)
	H.wash(him, _on_him("risen", p["great"]), 80.0, Color("#ffb030"), 0.9)
	cam.zoom = Vector2.ONE * 1.42
	cam.position = mid.call(7.75, 0.0)
	spots.append([him.position + Vector2(0, -60), 100.0, 1.0])
	spots.append([_on_him("risen", p["rune"]), 50.0, 0.95])
	spots.append([_on_him("risen", p["great"]), 50.0, 0.95])
	_bars(true, "None leave my halls.", "THE WARDEN")
	M._hud.visible = true
	M._hud.card_only = true
	M._hud.card = {"name": "The Warden", "t": 0.0, "secs": 4.0, "at": 0.8}
	await _wait(1.9)
	await _shot(dir + "/still5.png")
	print("WARDEN2POSES ", doors.size(), " cell doors in his hall")


## (`WS_W2_N2=1`, laying floor1v4_n2) WHY THE SCENE DOES NOT PLAY THERE: the hero's gate is by the far corner, so with the lock anywhere else he
## comes to the hero up the screen, his back to us.
func _n2(dir: String, from: String) -> void:
	var H = load("res://scripts/act1/warden2_hall.gd")
	var plan: Dictionary = H.plan()
	told = JSON.parse_string(FileAccess.get_file_as_string(from + "/poses.json"))
	o = Vector2(plan["room"][0], plan["room"][1])
	M._hud.visible = false
	if M._mini != null:
		M._mini.visible = false
	M.get_tree().process_frame.connect(_light_all)
	h.world = Vector2(plan["gate"][0], plan["gate"][1]) + Vector2(0.0, 3.4)
	h.face = Vector2(0.4, 1.0).normalized()
	h._place()
	_him(from, "risen", h.world + Vector2(1.1, 2.7))
	H.wash(him, him.position + Vector2(-30, -20), 150.0, Color("#ff4f8a"), 0.8)
	spots = [[him.position + Vector2(0, -60), 95.0, 1.0], [h.position + Vector2(0, -20), 60.0, 0.8]]
	_bars(true)
	cam.zoom = Vector2.ONE * 1.5
	cam.position = him.position.lerp(h.position, 0.4) + Vector2(0, -50)
	await _wait(0.6)
	await _shot(dir + "/n2.png")


func _hall(dir: String) -> void:
	var room: Dictionary = {}
	for r in M.map.rooms:
		if r.get("kind", "") == "boss":
			room = r
	var c := Vector2(room["x"] + room["w"] / 2.0, room["y"] + room["h"] / 2.0)
	h.world = c
	h._place()
	cam.position = Iso.to_screen(c.x, c.y) + Vector2(0, -40)
	cam.zoom = Vector2.ONE * 0.62
	await _wait(1.0)
	print("WARDEN2POSES the hall ", room)
	for n in M.look.get_children():
		print("  ", n.get_class(), " ", n.name, " z ", n.z_index if n is CanvasItem else "-", " ", n.get_script().resource_path if n.get_script() != null else "")
	await _shot(dir + "/hall_dark.png")
	for x in 24:
		for y in 26:
			if x % 4 == 0 and y % 4 == 0:
				pass
	var img: Image = M.get_viewport().get_texture().get_image()
	img.adjust_bcs(5.0, 1.0, 1.0)
	img.save_png(dir + "/hall.png")
