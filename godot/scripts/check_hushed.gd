## THE HUSHED WITH THEIR FACES BACK, looked at in the game on their own floors painted anew (--only=hushedfaces; art/hushed_head.ts), and three
## whose marks were given back: --part=film (with --write-movie: every picture kept beside it, CUT lines say which), --part=still (one picture of each act);
## --who= some of ACTS. `--placesanew=all` for the floors.
extends "res://scripts/check_palace_guards.gd"

const CityTwo := preload("res://scripts/city_two.gd")
const CitySmall := preload("res://scripts/city_small.gd")
const PalaceSmall := preload("res://scripts/palace_small.gd")
## [floor, who come, how far off, how long]
const ON_FLOOR := {
	"hushed": ["floor11", ["hushed", "hushed", "hushed", "hushed"], 4.2, 8.0], "watch": ["floor11", ["watch", "watch_1", "watch"], 4.6, 8.0], "fieldhand": ["floor13", ["fieldhand", "fieldhand_1", "fieldhand", "fieldhand_1"], 5.0, 8.0],
	"patient": ["floor14", ["patient", "patient", "patient", "patient"], 4.0, 8.0], "hands": ["floor16", ["groom", "gardener", "groom", "gardener"], 5.4, 9.0], "guards16": ["floor16", ["pguard", "pguard_1", "pguard"], 4.8, 8.0],
	"footman": ["floor17", ["footman", "footman", "footman"], 4.8, 8.0], "lady": ["floor18", ["lady", "lady", "lady", "lady"], 4.8, 8.0],
}


func run(main, hero, _dir2: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	CitySmall.CITY_SMALL_ANEW = true
	CityTwo.CITY_TWO_ANEW = true
	PalaceSmall.PALACE_SMALL_ANEW = true
	PalaceGuards.PALACE_GUARDS_ANEW = true
	for k in _arg("who", ",".join(ON_FLOOR.keys())).split(","):
		await _act(k)
	print("HUSHEDFACES done")


func _act(k: String) -> void:
	var A: Array = ON_FLOOR[k]
	if _on != A[0]:
		_on = A[0]
		await M.go_to(A[0], "down")
	await M._wait(0.6)
	M.sight.see_all()
	var c := _open()
	_empty()
	h.world = c
	h.life = h.max_life
	var all := []
	var many: int = A[1].size()
	for i in many:
		# (they come from beyond him, spread, their faces to us: he stands free)
		var at: Vector2 = c + Vector2.from_angle(-2.36 + (float(i) / float(many - 1) - 0.5) * 1.5) * (float(A[2]) + 0.8 * (i % 2))
		if not M.map.fits(at.x, at.y, 0.35):
			at = M._free_near(at)
		if A[1][i] == "hushed":
			M._monsters._called = i + 2
		var m = _call(A[1][i], at, i, c - at)
		m.set_meta("at", at)
		m.max_life = 60.0
		m.life = 60.0
		m.dmg_min = 1.0
		m.dmg_max = 2.0
		all.append(m)
	# (their sheets come in, and what the floor says as it is entered goes by)
	for i in 200:
		for m in all:
			m.world = m.get_meta("at")
			m.state = "sleep"
		await M.get_tree().process_frame
	h.face = Vector2.from_angle(-2.36)
	_dir = "%s/%s" % [_arg("shots", "/tmp"), k]
	DirAccess.make_dir_recursive_absolute(_dir)
	var from := Engine.get_frames_drawn()
	RenderingServer.frame_post_draw.connect(_keep)
	var t := 0.0
	for m in all:
		m.state = "chase"
	while t < float(A[3]):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if t > 4.6:
			_fight()
		elif t > 1.2 and fmod(t, 2.0) < 0.7:
			# (a step out of their way now and then)
			_go(Vector2.from_angle(0.0 if int(t / 2.0) % 2 == 0 else 3.14))
		else:
			_go(Vector2.ZERO)
	_go(Vector2.ZERO)
	h.auto_attack = false
	for m in all:
		if is_instance_valid(m) and not m.dead:
			m.life = 1.0
			m.hurt(12.0)
	await M._wait(1.6)
	RenderingServer.frame_post_draw.disconnect(_keep)
	print("CUT %s %d %d" % [k, from, Engine.get_frames_drawn()])
	await M._wait(0.2)
