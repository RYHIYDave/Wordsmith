## THE SLOT CANYON'S PICTURES (`--only=canyon --desert=1 --place=canyon --shots=<dir> --phone=1266x585 --touch=1 [--which=narrow,...]`),
## as the phone shows them: narrow.png, bottle.png, hall_sun.png, hall_rain.png (the shafts gone out, the runnels climbing) and
## spirit.png (the flood spirit risen: a still, not yet a monster; the camera drawn back and leaned as act1/stone.gd draws it back for the
## great bosses). The monsters stand in for the canyon's own.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
## (act1/stone.gd: 270 of 330 game pixels seen; its lean 55)
const FAR := 270.0 / 330.0
const LEAN := Vector2(165, -142)


func _from(D, u: float, v: float) -> Vector2:
	var c := Vector2(D.land["hall"]["x"], D.land["hall"]["y"])
	return c + Vector2(u + v, v - u) / sqrt(2.0)


func run(main, hero, dir: String) -> void:
	var D = main.desert
	if D == null:
		print("CANYON WRONG: the switch is off (--desert=1 --place=canyon)")
		return
	var which: String = main._arg("which")
	main.loot.taught = true
	for m in main._monsters.list:
		m.set_meta("spot", m.world)
	hero.walked = 9999.0
	await main._wait(6.0)
	var at := {"narrow": Vector2(D.land["spots"]["narrow"][0], D.land["spots"]["narrow"][1]), "bottle": Vector2(D.land["spots"]["bottle"][0], D.land["spots"]["bottle"][1]),
		"hall_sun": _from(D, -1.7, -0.5), "hall_rain": _from(D, -1.7, -0.5), "spirit": _from(D, -6.0, 4.1)}
	for k in at:
		if which != "" and not k in which.split(","):
			continue
		D.dark = 0.0 if k in ["narrow", "bottle", "hall_sun"] else 1.0
		D.out = D.dark
		D.climb = {"hall_rain": 0.72, "spirit": 1.0}.get(k, 0.0)
		hero.world = at[k]
		hero.home = at[k]
		var here := 0
		for m in main._monsters.list:
			if is_instance_valid(m) and not m.dead:
				m.world = m.get_meta("spot")
				if m.world.distance_to(at[k]) < 14.0:
					here += 1
				# (the flood has the hall to itself)
				if k == "spirit":
					m.world = Vector2(D.land["spots"]["bottle"][0], D.land["spots"]["bottle"][1])
					here = 0
		if k == "spirit":
			var s := Sprite2D.new()
			s.texture = load(D.DIR + "spirit.png")
			s.centered = false
			s.position = Iso.to_screen(D.land["hall"]["x"], D.land["hall"]["y"]).round()
			s.offset = -Vector2(D.land["spirit"]["ax"], D.land["spirit"]["ay"])
			D.stands.add_child(s)
			var l: Array = D.land["spirit"]["lamp"]
			D.lamp = Vector3(D.land["hall"]["x"] + (l[0] + l[1]) / sqrt(2.0), D.land["hall"]["y"] + (l[1] - l[0]) / sqrt(2.0), 1.0)
			hero._cam.zoom = Vector2(FAR, FAR)
			hero.lean = LEAN
		await main._wait(0.35)
		hero.life = hero.max_life
		if k == "spirit":
			hero.lean = LEAN
			await main.get_tree().process_frame
		await main._snap_plain(dir + "/" + k + ".png")
		print("CANYON %s: %d monsters, the hero at %.1f, %.1f" % [k, here, hero.world.x, hero.world.y])
	print("CANYON DONE")
