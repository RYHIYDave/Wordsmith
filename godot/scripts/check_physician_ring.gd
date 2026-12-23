## THE PHYSICIAN'S ENTRANCE, WHAT COVERS THE SCREEN (`--only=physring --physicianintro=1 --cls=<hero> --shots=<ABS dir> --phone=<W>x<H>
## --touch=1`): one hero walks in as in check_boss_intro.gd, and the scene is caught at the knock, at the eye, as the third line is drawn in the
## ring, and as the clapping goes. `--ringcut=1`: instead the hero falls while the eye covers the screen: it is gone. `--ringfight=1`: his fight
## goes on from where the entrance leaves him, forty seconds of it about a hero who walks round the theatre unhurt; then he is felled.
extends "res://scripts/check_boss_intro.gd"

const Phys := preload("res://scripts/boss_cines/physician.gd")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	Cine.BOSS_INTROS = true
	var tag := "%s_%s" % [M._arg("cls") if M._arg("cls") != "" else "warrior", M._arg("phone")]
	var w := await _go_in("physician", tag)
	var boss = w.get("boss")
	if boss == null or not w["walked"]:
		_line(false, "%s: walked in" % tag)
		return
	print("PHYSRING memory with it on: %.1f MB of pictures" % (Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6))
	if M._arg("ringcut") == "1":
		await _till(Phys.EYE + 0.5)
		var sc = Phys.scene_of(boss)
		var over = sc._over
		_line(over != null and is_instance_valid(over), "%s: the eye covers the screen" % tag)
		h.stays_down = true
		h.life = 0.0
		h._fall()
		for i in 4:
			await M.get_tree().process_frame
		_line(not h.alive and not is_instance_valid(over) and boss.cine == null, "%s: the hero fallen in it: gone within four pictures (fallen %s, covered %s)" % [tag, not h.alive, is_instance_valid(over)])
		await _shot(tag + "_cut")
	else:
		for q in [["knock", Phys.TURN + 0.2], ["eye", Phys.EYE + 0.95], ["ring", Phys.RING + 1.45], ["clap", Phys.CLAP + 0.35]]:
			await _till(q[1])
			await _shot("%s_%s" % [tag, q[0]])
		await _till(Phys.OVER)
		await M._wait(0.5)
		_line(boss.cine == null and boss._sprite.texture != null and str(boss.art.name) == "physician", "%s: his fight's own pictures on him (%s)" % [tag, boss.art.name])
	if M._arg("ringfight") == "1":
		await _fight(boss, tag)
	print("PHYSRING: %d checks, %d wrong" % [n, bad])


func _till(t: float) -> void:
	while Cine._on != null and is_instance_valid(Cine._on) and not Cine._on._out and float(Cine._on.t) < t:
		await M.get_tree().process_frame


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir.path_join(name + ".png"))


func _fight(boss, tag: String) -> void:
	h.unhurt = true
	var acts := {}
	var out := 0
	var t := 0.0
	var way := 0.0
	var A = Phys.audience_of(boss)
	var looks := {}
	while t < 40.0:
		way += M.get_process_delta_time()
		# (round the middle of the theatre, now nearer him, now further)
		var to := Vector2(46.0, 172.5) + Vector2.from_angle(way * 0.5) * (3.0 + 2.0 * sin(way * 0.37))
		var s: Vector2 = Iso.to_screen(to.x, to.y) - h.position
		_stick(s.normalized() if s.length() > 12.0 else Vector2.ZERO)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		acts[str(boss._list)] = true
		if not M._doors.map.walkable(floori(boss.world.x), floori(boss.world.y)):
			out += 1
		looks[int(A.seats[0]["look"])] = true
	_stick(Vector2.ZERO)
	await _shot(tag + "_fight")
	_line(["attack", "draw", "diagnose", "rounds"].filter(func(a): return acts.has(a)).size() >= 3 and out == 0, "%s: he fights on from there (his lists shown: %s; %d pictures off the floor)" % [tag, acts.keys(), out])
	_line(looks.size() >= 2 and A.doing == "watch", "%s: the audience's heads went after the hero (%s)" % [tag, looks.keys()])
	for i in 60:
		if boss.dead:
			break
		boss.hurt(boss.max_life * 0.2)
		await M._wait(0.15)
	await M._wait(1.0)
	await _shot(tag + "_dead")
	_line(boss.dead and int(A.seats[0]["s"].get_meta("pic")) == int(A.seats[0]["q"]["bow"][0]), "%s: he falls (%s), and they bow" % [tag, boss.dead])
