## THE PHARAOH: HIS MOVES (`--only=pharaoh --desert=1 --place=pyramid_floor --shots=<dir> --phone=1266x585 --touch=1`), by `--pharaoh=`:
##   film   (or none given) every move of his once, on his floor, with the hero: told, struck, answered (with --write-movie)
##   cost   the time of a frame in his room with him and without: at rest, in the storm; draw calls
## In the film the hero cannot be hurt to death, and the check walks him and chooses the king's moves; the rest is the king's own.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h
var K
var P
var _t0 := 0


func run(main, hero, to: String) -> void:
	M = main
	dir = to
	h = hero
	M.loot.taught = true
	h.walked = 9999.0
	h.unhurt = true
	if M.pyramid == null or M.place != "pyramid_floor":
		await M._wait(0.5)
		M.go_to("pyramid_floor", "start")
		await M._wait(1.5)
	P = M.pyramid
	if P == null or P.get("king") == null:
		print("PHARAOH WRONG: the switch is off (--desert=1 --place=pyramid_floor)")
		return
	K = P.king
	for G in P._mirrors:
		G["i"] = int(G["right"])
		G["way"] = G["outs"][G["i"]]
	P._door_open = true
	P._door = 0.99
	for x in range(int(P.land["front"]["door"][0]), int(P.land["front"]["door"][1])):
		M.map.shut[(int(P.land["front"]["y"]) - 1) * M.map.w + x] = 0
	h.world = K.at + Vector2(1.0, 14.0)
	h.home = h.world
	# (the floor's chests are not for his fight; nor its packs)
	for i in P._props.keys():
		var c: Dictionary = P._props[i][0]
		if Vector2(c["x"], c["y"]).distance_to(K.at) < 13.0:
			P._props[i][1].visible = false
			M.map.props.erase(c)
			P._props.erase(i)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.world.distance_to(K.at) < 60.0:
			M._monsters.take_off(m)
	P._stream(true)
	P._trace()
	_dead()
	if M._arg("pharaoh") == "cost":
		await M._wait(1.5)
		await _cost()
	else:
		await M._wait(1.0)
		_t0 = Engine.get_process_frames()
		if M._arg("pharaoh") == "film":
			DirAccess.make_dir_recursive_absolute(dir + "/f")
			RenderingServer.frame_post_draw.connect(_frame)
		# (WS_PART=a, b or c: that part alone)
		var part := OS.get_environment("WS_PART")
		if part in ["b", "c"]:
			K.awake = true
			h.world = K.at + (Vector2(6.6, 3.7) if part == "b" else Vector2(5.0, 7.7))
			h.home = h.world
			await M._wait(1.0)
		if part in ["", "a"]:
			await _film()
		if part in ["", "b"]:
			await _film_b()
		if part in ["", "c"]:
			await _film_c()
	print("PHARAOH DONE")


func _dead() -> void:
	for e in [[-2.6, 7.4, 0], [3.0, 8.4, 0], [7.9, 5.6, 1], [6.6, -2.4, 1], [8.2, 2.2, 1]]:
		K.lay_dead(Vector3(e[0], e[1], 0), "lain", e[2])
	for e in [[5.5, 2.1], [7.7, 0.45]]:
		K.lay_dead(Vector3(e[0], e[1], 0), "up")
	for i in P._fig.size():
		var f: Dictionary = P._fig[i]
		if float(f["at"]) in [K.at.x - 6.5, K.at.y - 6.5] and absf(float(f["along"]) - (K.at.y if f["x"] else K.at.x) - 4.46) < 0.8 and float(P.land["figures"][i][6]) < 1.0:
			f["k"] = "spear"
			P._dress(i, "spear", "on")
			var a: float = float(f["along"]) - (K.at.y if f["x"] else K.at.x)
			K.lay_dead(Vector3(-6.2, a, 0) if f["x"] else Vector3(a, -6.2, 0), "wall", 0, "x" if f["x"] else "y", i)


## (the film's own frames, the phone's size: the movie writer's are the project's; it gives the sound)
var dir := ""
var _n0 := -1
func _frame() -> void:
	if _n0 < 0:
		_n0 = Engine.get_process_frames()
		print("PHARAOH film from frame %d" % _n0)
	M.get_viewport().get_texture().get_image().save_jpg(dir + "/f/f%05d.jpg" % (Engine.get_process_frames() - _n0), 0.93)


func _beat(what: String) -> void:
	print("PHARAOH BEAT %.2f %s, the hero at %s" % [(Engine.get_process_frames() - _t0) / 30.0, what, (h.world - K.at).snapped(Vector2(0.1, 0.1))])


## Him walked toward `to` (tiles from the room's middle) for `secs`, or till he is there.
func _walk(to: Vector2, secs: float) -> void:
	var t := 0.0
	while t < secs:
		var d: Vector2 = K.at + to - h.world
		if d.length() < 0.25:
			break
		_push(d)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_push(Vector2.ZERO)
	if t < secs:
		await M._wait(secs - t)


## His thumb on the stick, the way `w` (tiles) lies on the screen; none, let go.
func _push(w: Vector2) -> void:
	var d := Iso.to_screen(w.x, w.y).normalized() if w != Vector2.ZERO else Vector2.ZERO
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.x
		t.stick["dy"] = d.y
	h.auto_dir = d


func _tap(n: int, gap: float, way := Vector2.ZERO) -> void:
	for i in n:
		if way != Vector2.ZERO:
			h._turn(way.normalized())
		h.auto_attack = true
		await M._wait(gap)
	h.auto_attack = false


func _film() -> void:
	M.loot.msgs.clear()
	_beat("he comes in")
	await _walk(Vector2(1.0, 8.6), 1.7)
	K.awake = true
	await _walk(Vector2(5.4, 5.0), 2.2)
	h._turn(Vector2(-1, -1).normalized())
	_beat("whip")
	K.begin("whip")
	await M._wait(3.0)
	_beat("sweep")
	await _walk(Vector2(6.0, 3.6), 0.5)
	K.begin("sweep")
	await M._wait(0.45)
	await _walk(Vector2(4.5, 5.2), 2.6)
	_beat("hurl")
	h._turn(Vector2(-1, -1).normalized())
	K.begin("hurl")
	await M._wait(1.0)
	await _walk(Vector2(6.6, 3.7), 1.9)


## The second part: it takes hold; the mirror; he is struck.
func _film_b() -> void:
	_beat("catch")
	h._turn(Vector2(-1, -1).normalized())
	K.begin("catch")
	await M._wait(3.7)
	_beat("he tears himself free")
	var n := 0
	while not K.held.is_empty() and n < 14:
		await _tap(1, 0.36, Vector2(-1, -1))
		n += 1
	print("PHARAOH free after %d blows" % n)
	await M._wait(1.2)
	_beat("the mirror")
	await _walk(Vector2(1.1, 6.9), 1.9)
	for i in 4:
		if K.turned:
			break
		await _tap(1, 0.4, Vector2(-1, -0.6))
	print("PHARAOH mirror turned: %s" % K.turned)
	await M._wait(0.7)
	await _walk(Vector2(2.3, 2.5), 1.0)
	_beat("he is struck")
	await _tap(5, 0.42, Vector2(-1, -1))
	print("PHARAOH struck %d times while grey" % int(K._told.get("hurt", 0)))
	K.right_mirror()
	_beat("the mirror set right")
	await _walk(Vector2(3.9, 5.0), 1.2)
	await _walk(Vector2(5.0, 7.7), 1.2)


## The third: the great moment, the storm, his end.
func _film_c() -> void:
	h._turn(Vector2(-1, -1).normalized())
	_beat("the great moment")
	K.begin("tear")
	await M._wait(7.1)
	_beat("the storm")
	K.move = ""
	await _walk(Vector2(5.0, 5.0), 1.0)
	K.slap(1)
	await M._wait(0.95)
	await _walk(Vector2(3.4, 5.6), 0.95)
	K.slap(0)
	await M._wait(1.9)
	K.laugh()
	await M._wait(1.15)
	_beat("the face struck")
	await _tap(3, 0.4, Vector2(-1, -1))
	await M._wait(0.5)
	_beat("his end")
	K.begin("die")
	await _walk(Vector2(6.4, 5.4), 1.4)
	h._turn(Vector2(-1, -1).normalized())
	await M._wait(9.0)
	_beat("over")
	print("PHARAOH he struck the hero %d times" % int(K._told.get("hits", 0)))


func _time(what: String) -> void:
	var n := 90
	var a := Time.get_ticks_usec()
	var own := 0.0
	var draws := 0.0
	for i in n:
		await M.get_tree().process_frame
		draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
	var ms := (Time.get_ticks_usec() - a) / 1000.0 / n
	# (his own reckoning alone: his step called by hand, timed)
	if is_instance_valid(K) and K.is_processing():
		var b := Time.get_ticks_usec()
		for i in 60:
			K._process(1.0 / 60.0)
		own = (Time.get_ticks_usec() - b) / 1000.0 / 60.0
	print("PHARAOH COST %s: %.1f ms a frame, %d draw calls, his own reckoning %.2f ms, pictures held %d MB" % [what, ms, int(draws / n), own, int(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6)])


func _cost() -> void:
	h.world = K.at + Vector2(5.0, 5.0)
	h.home = h.world
	K.awake = true
	await M._wait(2.0)
	await _time("at rest")
	K.begin("tear")
	await M._wait(8.0)
	await _time("the storm")
	K.set_process(false)
	K._under.visible = false
	for b in K.bands:
		b.hide()
	for e in [K._body, K._fists, K._spark, K._foot_shade, K.face["n"], K.hands[0]["n"], K.hands[1]["n"]] + K._ray:
		e.visible = false
	for d in K.dead:
		if d["node"] != null:
			d["node"].visible = false
	await M._wait(1.0)
	await _time("without him")
