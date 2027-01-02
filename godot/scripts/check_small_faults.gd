## THE SMALL FAULTS OF JANUARY, EACH SEEN (`--only=smallfaults --part=<one> --cls=<hero> --shots=<dir> --phone=1266x585`): steam (Scald's steam in its three strengths and as it was), shock (the beat's bolts
## among three and among eight), marks (the melds' marks on an enemy, the sword, the gravestone ...), falls (twelve cultists fallen), slam (the red troll's slam), home (the flight home, the loose cloth counted).
extends "res://scripts/check_damage_words.gd"

const Melds3 := preload("res://scripts/fx_melds3.gd")
const Iso := preload("res://scripts/iso.gd")
var dir := ""


func _shot(name_: String, at: Vector2, half := Vector2(210, 150)) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var c: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(at.x, at.y) + Vector2(0, -24)
	c *= Vector2(img.get_size()) / M.get_viewport().get_visible_rect().size
	var r := Rect2i(Vector2i(c - half), Vector2i(half * 2.0)).intersection(Rect2i(Vector2i.ZERO, img.get_size()))
	img.get_region(r).save_png("%s/%s.png" % [dir, name_])


func _stand(spots: Array, at: Vector2) -> void:
	for k in M._w_pack.size():
		var m = M._w_pack[k]
		m.held_in = false
		m.stun_t = 0.0
		m.speed = 0.0
		m._cd = 1e9
		m.world = at + spots[k] if k < spots.size() else at + Vector2(30.0 + 2.0 * k, 0)
		m._place()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var part: String = M._arg("part")
	if not await _setup():
		print("SMALLFAULTS WRONG: no pack")
		return
	M.set_class(M._arg("cls") if M._arg("cls") != "" else "mage", true)
	M._kit_look()
	await _wait(0.4)
	_stats0 = h.stats.duplicate(true)
	for m in M._w_pack:
		m.max_life = 1e7
		m.life = 1e7
	h.unhurt = true
	await call("_part_" + part)
	print("SMALLFAULTS DONE ", part)


func _part_steam() -> void:
	var at: Vector2 = M._w_home + M._w_face * 2.2
	var spots := [Vector2(0.1, 0.1), Vector2(-0.9, 0.4), Vector2(0.9, -0.5), Vector2(0.5, 1.0), Vector2(2.4, 1.1)]
	for s in [0, 1, 2, 3]:
		Melds3.STEAM = s
		h.fx.clear()
		_put(0, [], ["scald"])
		h.wakes.list.clear()
		h.world = M._w_home
		h._turn(M._w_face)
		_stand(spots, at)
		seed(5)
		h._wake(0, at, 1.0, 1.0)
		if s == 0:
			print("SMALLFAULTS steam lies: ", h.wakes.list.map(func(z): return [z["kind"], snappedf(z["r"], 0.01), z["dur"]]))
		for k in 3:
			await _wait(0.75)
			_stand(spots, at)
			await _shot("steam_%d_%d" % [s, k], at, Vector2(230, 170))
	# (him in the middle of it)
	h.world = at
	await _wait(0.2)
	await _shot("steam_3_him", at, Vector2(230, 170))


func _part_shock() -> void:
	for many in [3, 8]:
		h.fx.clear()
		var at: Vector2 = M._w_home + M._w_face * 2.6
		var spots: Array = range(many).map(func(k): return Vector2.from_angle(k * 2.4) * (0.5 + 0.35 * sqrt(k)) * 1.3)
		_stand(spots, at)
		var from := []
		var to := []
		var n_ := mini(many, M._w_pack.size())
		for k in n_:
			for j in n_:
				if j != k and (j + k) % 2 == 1:
					from.append([M._w_pack[k].world.x, M._w_pack[k].world.y])
					to.append([M._w_pack[j].world.x, M._w_pack[j].world.y])
			M._w_pack[k].shock_dmg = 5.0
			M._w_pack[k].shock_t = 9.0
		await _wait(0.2)
		h.fx._handle({"t": "shockBeat", "from": from, "to": to})
		await M.get_tree().process_frame
		await _shot("shock_%d" % many, at)
		print("SMALLFAULTS shock: %d told, %d thin, %d of the kit's" % [from.size(), h.fx.shock.thin.size(), h.fx.kit.pile("lightning").leaps.size()])


## Each mark that was crossed, over one who stands: half way through its time.
func _part_marks() -> void:
	var at: Vector2 = M._w_home + M._w_face * 2.0
	for q in [["tombstone", "thud", 0.5], ["duelist", "challenge", 0.35], ["duelist", "alone", 0.35], ["riposte", "wardlaid", 0.2], ["shiver", "hit", 0.28]]:
		h.fx.clear()
		_stand([Vector2.ZERO], at)
		await _wait(0.2)
		var m = M._w_pack[0]
		h.fx._handle({"t": "meld8" if q[0] == "shiver" else "m52", "id": q[0], "what": q[1], "x": at.x, "y": at.y, "x1": at.x, "y1": at.y, "r": 1.0, "n": 1, "on": m.id, "m": m, "k": 1.0, "dur": 1.0})
		await _wait(q[2])
		await _shot("mark_%s_%s" % [q[0], q[1]], at, Vector2(90, 80))


## The red troll's slam and the green one's, as the rules mark it and as it lands.
func _part_slam() -> void:
	var at: Vector2 = M._w_home + M._w_face * 2.4
	_stand([], at)
	var m = M._monsters.call_up("brute", at, 901, Vector2(-1, 0))
	await _wait(0.3)
	m.speed = 0.0
	m._cd = 1e9
	var to: Vector2 = at - M._w_face.orthogonal() * 1.9
	M._monsters.perils.warn(to.x, to.y, 1.3, 0.5, 0.0, m)
	for k in 6:
		await _wait([0.3, 0.27, 0.08, 0.15, 0.3, 0.9][k])
		await _shot("slam_%d" % k, to, Vector2(170, 120))
	print("SMALLFAULTS slam: the ground gives %s, rings left %d" % [load("res://scripts/small_trolls.gd").slams(m), M._monsters.perils.list.filter(func(p): return p["kind"] == "ring" and not p.has("slab")).size()])


## The inventory's pages laid out at many sizes of the glass, with a ring's row and the coach's lines: no rectangle of them is less than nothing.
func _part_sizes() -> void:
	var wrong := 0
	var tried := 0
	for s in [Vector2i(1266, 585), Vector2i(1136, 640), Vector2i(1334, 750), Vector2i(1024, 768), Vector2i(960, 540), Vector2i(1600, 720), Vector2i(1180, 820), Vector2i(900, 420)]:
		M.get_window().size = s
		await _wait(0.1)
		for page in ["gear", "attacks", "talents"]:
			var I = M._inv
			I.visible = true
			I._page = page
			I.queue_redraw()
			await _wait(0.1)
			for key in ["_tabs", "_cells", "_slots", "_pouch"]:
				for q in I.get(key):
					tried += 1
					var r: Rect2 = q["r"]
					if r.size.x < 0.0 or r.size.y < 0.0:
						wrong += 1
						print("SMALLFAULTS sizes WRONG: %s %s %s %s" % [s, page, key, r])
			for r in I._plates:
				if r is Rect2 and (r.size.x < 0.0 or r.size.y < 0.0):
					wrong += 1
					print("SMALLFAULTS sizes WRONG: %s %s plate %s" % [s, page, r])
	print("SMALLFAULTS sizes: %d tried, %d wrong" % [tried, wrong])
