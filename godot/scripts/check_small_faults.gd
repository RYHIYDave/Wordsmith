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
	for k in pack.size():
		var m = pack[k]
		m.held_in = false
		m.stun_t = 0.0
		m.speed = 0.0
		m._cd = 1e9
		m.world = at + spots[k] if k < spots.size() else at + Vector2(30.0 + 2.0 * k, 0)
		m._place()


var pack: Array = []
var troll = null
var home := Vector2.ZERO
var face := Vector2(1, 0)


## A place of the floor with nothing in it for five tiles, and eight skeletons who stand there.
func _ground() -> void:
	M.go_to(M._arg("place") if M._arg("place") != "" else "floor2", "down")
	await M._wait(1.2)
	if M.sight != null:
		M.sight.see_all()
	for o in M._monsters.list.duplicate():
		if troll == null and M._arg("part") == "slam" and o.kind == "brute":
			troll = o
			continue
		M._monsters.list.erase(o)
		o.queue_free()
	var best := INF
	var mid: Vector2 = h.world
	for y in range(5, M.map.h - 5):
		for x in range(3, M.map.w - 8):
			var at := Vector2(x + 0.5, y + 0.5)
			if at.distance_to(mid) >= best:
				continue
			var ok := true
			for a in range(-3, 13):
				for b in range(-6, 7):
					if ok and not h._clear(at.x + a * 0.5, at.y + b * 0.5):
						ok = false
			if ok:
				best = at.distance_to(mid)
				home = at
	h.world = home
	h._place()
	for k in 8:
		var m = M._monsters.call_up(M._arg("foe") if M._arg("foe") != "" else "skeleton", home + Vector2(30.0 + k * 2.0, 0), 900 + k, Vector2(-1, 0))
		if m != null:
			m.seen = true
			m.state = "chase"
			m.max_life = 1e7
			m.life = 1e7
			pack.append(m)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var part: String = M._arg("part")
	M.set_class(M._arg("cls") if M._arg("cls") != "" else "mage", true)
	M._kit_look()
	await _ground()
	await _wait(0.4)
	h.unhurt = true
	await call("_part_" + part)
	print("SMALLFAULTS DONE ", part)


func _part_steam() -> void:
	var at: Vector2 = home + face * 2.2
	var spots := [Vector2(0.5, -0.45), Vector2(-0.1, 0.75)]
	# (the first round is thrown away: the place is still coming in)
	for s in [1, 0, 1, 2, 3]:
		Melds3.STEAM = s
		h.fx.clear()
		# (a word in front too: only then is the new paint a hero's own, attack_kit.gd his)
		M._w_put(h, 0, "behind", ["scald"])
		h.loadout.put(0, "front", "frost")
		h.wakes.list.clear()
		h.world = home
		h._turn(face)
		_stand(spots, at)
		seed(5)
		h._wake(0, at, 1.0, 1.0)
		if s == 0:
			print("SMALLFAULTS steam lies: ", h.wakes.list.map(func(z): return [z["kind"], snappedf(z["r"], 0.01), z["dur"]]))
		for k in 3:
			await _wait(0.75)
			_stand(spots, at)
			await _shot("steam_%d_%d" % [s, k], at, Vector2(150, 115))
	# (him in the middle of it)
	h.world = at
	await _wait(0.2)
	await _shot("steam_3_him", at, Vector2(150, 115))


func _part_shock() -> void:
	M._w_put(h, 0, "front", ["lightning"])
	for many in [3, 8, 88]:
		# (88: the eight as they were)
		load("res://scripts/fx_shock.gd").CROWD = 5 if many < 88 else 999
		h.fx.clear()
		var at: Vector2 = home + face * 2.6
		var spots: Array = range(mini(many, 8)).map(func(k): return Vector2.from_angle(k * 2.4) * (0.5 + 0.35 * sqrt(k)) * 1.3)
		_stand(spots, at)
		var from := []
		var to := []
		var n_ := mini(many, pack.size())
		for k in n_:
			for j in n_:
				if j != k and (j + k) % 2 == 1:
					from.append([pack[k].world.x, pack[k].world.y])
					to.append([pack[j].world.x, pack[j].world.y])
			pack[k].shock_dmg = 5.0
			pack[k].shock_t = 9.0
		await _wait(0.2)
		h.fx.event({"t": "shockBeat", "from": from, "to": to})
		await M.get_tree().process_frame
		await _shot("shock_%d" % many, at)
		print("SMALLFAULTS shock: %d told, %d thin, %d of the kit's" % [from.size(), h.fx.shock.thin.size(), h.fx.kit.pile("lightning").leaps.size()])


## Each mark that was crossed, over one who stands: half way through its time.
func _part_marks() -> void:
	var at: Vector2 = home + face * 2.0
	for q in [["tombstone", "thud", 0.5], ["duelist", "challenge", 0.35], ["duelist", "alone", 0.35], ["riposte", "wardlaid", 0.2], ["shiver", "hit", 0.28]]:
		h.fx.clear()
		_stand([Vector2.ZERO], at)
		await _wait(0.2)
		var m = pack[0]
		h.fx.event({"t": "meld8" if q[0] == "shiver" else "m52", "id": q[0], "what": q[1], "x": at.x, "y": at.y, "x1": at.x, "y1": at.y, "r": 1.0, "n": 1, "on": m.id, "m": m, "k": 1.0, "dur": 1.0})
		await _wait(q[2])
		await _shot("mark_%s_%s" % [q[0], q[1]], at, Vector2(90, 80))


## The red troll's slam and the green one's, as the rules mark it and as it lands.
func _part_slam() -> void:
	var at: Vector2 = home + face * 2.4
	_stand([], at)
	var m = troll
	if m == null:
		print("SMALLFAULTS WRONG: no troll on this floor")
		return
	m.seen = true
	m.held_in = false
	m.world = at
	m._place()
	await _wait(0.3)
	m.speed = 0.0
	m._cd = 1e9
	var to: Vector2 = at - face.orthogonal() * 1.9
	M._monsters.perils.warn(to.x, to.y, 1.3, 0.5, 0.0, m)
	for k in 6:
		await _wait([0.3, 0.27, 0.08, 0.15, 0.3, 0.9][k])
		await _shot("slam_%d" % k, to, Vector2(170, 120))
	# (and the same blow in the light and out of it)
	for k in 2:
		var spot := to
		for y in range(-6, 7):
			for x in range(-6, 7):
				var w := to + Vector2(x, y)
				if h._clear(w.x, w.y) and M.prison_anew != null and M.prison_anew.has_method("at_floor") and (M.prison_anew.at_floor(w).r > 0.7) == (k == 0):
					spot = w
		load("res://scripts/small_trolls.gd").slam(M._monsters.perils, spot)
		print("SMALLFAULTS slam stone: ", M._monsters.perils.list.back().get("slab"))
		await _wait(0.12)
		await _shot("stone_%d" % k, spot, Vector2(130, 90))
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


## Thrown home by the wheel, a picture every second frame: the loose cloth's pieces counted.
func _part_home() -> void:
	M.loot.taught = true
	M.loot.quest_given = true
	M.loot.ring_lit = true
	await M.go_to("town", "gate")
	await _wait(1.0)
	var P = M.town.portal
	h.world = Vector2(P.at.x + 0.7, P.at.y + 2.7)
	h._place()
	await _wait(0.6)
	print("SMALLFAULTS home: paused %s, portal runs %s" % [M.get_tree().paused, P.can_process()])
	M.get_tree().paused = false
	P.come_out()
	var flown := 0
	var hung := 0
	for k in 90:
		await M.get_tree().process_frame
		if P._flyer != null and P._flyer.visible:
			flown += 1
			if P._hangs != null and not (P._hangs.cloth.pts[0].is_empty() and P._hangs.cloth.pts[1].is_empty()):
				hung += 1
			if flown % 4 == 1:
				await _shot("fly_%03d" % k, Vector2(P.at.x + 0.2, P.at.y + 1.6), Vector2(150, 130))
	print("SMALLFAULTS home: %d frames in the air and on his way, his cloth on him in %d; children of it %d" % [flown, hung, P._flyer.get_child_count() if P._flyer != null else 0])
