## THE GREAT FURNACE, IN THE RUNNING GAME (`--only=greatfurnace --shots=<dir> --phone=1266x585 --touch=1`, WS_LEVEL=3 WS_CARD=furnace WS_LAYING=floor3v4_n1):
##   `--what=places --at=x,y;x,y`   each place as he comes to it, nobody else about; bare (no letters, no buttons); the most draw calls, a frame's time
##   `--what=blow --him=u,w --to=a,b --pose=spin --t=1.6`   him in his hall (u from the furnace's middle along it, w out from it) in the middle of a blow, the hero (a, b) from him
##   `--what=walk`                 on foot from the level's start to his hall, nobody else about: how long, whether he sticks anywhere; `--peek=` pictures on the way;
##                                 `--legs=x,y>x,y;...` only these stretches, `--secs` long each, the floor's own monsters there: for a film
##   `--what=crowd --at=x,y --n=20 --t=2,4,6`  a fight with so many of the floor's own round him there, as the phone shows it (`--bare=1`: no letters, no buttons)
##   `--what=end`                  his life at its last: he falls; a picture every `--peek` seconds
##   anything else: check_stoker_anew.gd's own (`fight`, `poses`), in this hall
extends "res://scripts/check_stoker_anew.gd"

const Great := preload("res://scripts/great_furnace.gd")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if not M._arg("what") in ["places", "blow", "end", "walk", "crowd"]:
		# (a fight only counted: nothing is drawn, for it needs only --fixed-fps)
		if M._arg("what") == "fight" and M._arg("peek") == "" and M._arg("film") == "":
			RenderingServer.render_loop_enabled = false
		await super(main, hero, d)
		if M._arg("what") == "fight" and M._arg("film") != "":
			await _fallen()
		return
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 3))
	M.loot.derive()
	M.go_to("floor3", "down")
	await M._wait(1.5)
	h = M.hero
	h.unhurt = true
	h.walked = 9999.0
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.kind == "stoker":
			boss = m
		elif is_instance_valid(m) and M._arg("legs") == "" and M._arg("what") != "crowd":
			M._monsters.list.erase(m)
			m.queue_free()
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	if M.sight != null:
		M.sight.see_all()
	print("GREATFURNACE he stands at %s, the hero at %s, the hall %s, the place %s" % [boss.world if boss != null else null, h.world, M.map.arena["room"] if M.map.arena is Dictionary else null, M.prison_anew])
	if M._arg("what") == "places":
		await _places()
	elif M._arg("what") == "end":
		await _end()
	elif M._arg("what") == "walk":
		await _walk()
	elif M._arg("what") == "crowd":
		await _crowd()
	else:
		await _blow()


## The way over the floor from a place to another, tile by tile, its corners cut where both sides are free.
func _way(from: Vector2, to: Vector2) -> Array:
	var map = M.map
	var g := AStarGrid2D.new()
	g.region = Rect2i(0, 0, map.w, map.h)
	g.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	g.update()
	var way := {}
	for d in map.doors:
		for i in d.get("way", []) + d.get("tiles", []):
			way[int(i)] = true
	for y in map.h:
		for x in map.w:
			var i: int = y * map.w + x
			# (down into a pit and out by its steps is a way about, not the way)
			if (map.walk[i] == 0 or (not map.height.is_empty() and map.height[i] < 0)) and not way.has(i):
				g.set_point_solid(Vector2i(x, y))
				continue
			# (not along a wall where there is room)
			for o in [i - 1, i + 1, i - map.w, i + map.w]:
				if o >= 0 and o < map.walk.size() and map.walk[o] == 0 and not way.has(o):
					g.set_point_weight_scale(Vector2i(x, y), 2.2)
	return Array(g.get_id_path(Vector2i(from.floor()), Vector2i(to.floor()), true)).map(func(c): return Vector2(c) + Vector2(0.5, 0.5))


## (`--legs=x,y>x,y;x,y>x,y`: only these stretches of it, one after another, the floor's own monsters there, his life his own; he strikes who comes near; FILM lines say
## which pictures each is, for tools/great_furnace_film.sh)
func _legs() -> void:
	h.unhurt = false
	for d in M.map.doors:
		if d["kind"] in ["gate", "trapgate"]:
			d["want"] = 1
			for t in d["tiles"]:
				M.map.shut[int(t)] = 0
				M.map.walk[int(t)] = 1
	if boss != null:
		boss.waits = true
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 3.6
	for leg in M._arg("legs").split(";", false):
		var a := Vector2(float(leg.get_slice(">", 0).get_slice(",", 0)), float(leg.get_slice(">", 0).get_slice(",", 1)))
		var b := Vector2(float(leg.get_slice(">", 1).get_slice(",", 0)), float(leg.get_slice(">", 1).get_slice(",", 1)))
		h.world = M._free_near(a)
		h.life = h.max_life
		h._place()
		h._turn((b - a).normalized())
		await M._wait(0.9)
		_bare()
		var W := _way(h.world, M._free_near(b))
		var k := 1
		var t := 0.0
		var from := Engine.get_process_frames()
		while t < secs:
			var near = null
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m != boss and m.world.distance_to(h.world) < 2.0:
					near = m
			h.auto_attack = near != null
			if near != null:
				h._turn((near.world - h.world).normalized())
			while k < W.size() and h.world.distance_to(W[k]) < 0.6:
				k += 1
			_go(W[k] - h.world if k < W.size() and (near == null or fmod(t, 0.9) > 0.45) else Vector2.ZERO)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		print("FILM %d %d" % [from, Engine.get_process_frames()])
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO


func _walk() -> void:
	if M._arg("legs") != "":
		await _legs()
		return
	if boss != null:
		boss.waits = true
	h.unhurt = true
	for d in M.map.doors:
		if d["kind"] == "gate":
			d["want"] = 1
			for t in d["tiles"]:
				M.map.shut[int(t)] = 0
				M.map.walk[int(t)] = 1
	var from: Vector2 = h.world
	var to: Vector2 = Great.stand
	var W := _way(from, to)
	print("GREATFURNACE WALK %s: %d steps from %s to %s" % [OS.get_environment("WS_LAYING"), W.size(), from, to])
	_bare()
	var quiet: bool = M._arg("peek") == "" and M._arg("frames") == ""
	# (nothing is drawn while nobody looks: it needs --fixed-fps)
	RenderingServer.render_loop_enabled = not quiet
	var t := 0.0
	var k := 1
	var still := 0.0
	var was: Vector2 = h.world
	var stuck: Array = []
	while k < W.size() and t < 400.0:
		if h.world.distance_to(W[k]) < 0.5:
			k += 1
			continue
		_go(W[k] - h.world)
		await _frame()
		var dt: float = M.get_process_delta_time()
		t += dt
		still = still + dt if h.world.distance_to(was) < 0.02 else 0.0
		was = h.world
		if still > 1.2:
			stuck.append(h.world.snapped(Vector2(0.1, 0.1)))
			h.world = W[k]
			h._place()
			still = 0.0
		# (his fight not begun: he is only looked at from afar)
		if boss != null and h.world.distance_to(boss.world) < 9.0:
			break
	h.auto_dir = Vector2.ZERO
	RenderingServer.render_loop_enabled = true
	print("GREATFURNACE WALK DONE %s: %d of %d steps in %.0f s, stuck %d times %s" % [OS.get_environment("WS_LAYING"), k, W.size(), t, stuck.size(), stuck])


## He falls in the middle of his hall: the mouths after him.
func _end() -> void:
	boss.waits = false
	if boss.state == "sleep":
		boss.state = "chase"
	h.world = boss.world + (Vector2(3.0, 2.0) if M.prison_anew._along_x else Vector2(2.0, 3.0))
	h._place()
	await _wait_calm(1.5)
	boss.hurt(1e9)
	var t := 0.0
	while t < 9.0:
		await _frame()
		t += M.get_process_delta_time()
	print("GREATFURNACE END: the fire %.1f tiles out, his door %s" % [M.prison_anew._out, "shut" if M.prison_anew.barred else "open"])


func _bare() -> void:
	# (`--bare=0`: the phone's letters and buttons stay)
	if M._arg("bare") == "0":
		return
	for c in M.get_children() + M.get_tree().root.get_children():
		if c is CanvasLayer:
			c.visible = false


func _places() -> void:
	var most := 0
	var took: Array = []
	for q in M._arg("at").split(";", false):
		h.world = M._free_near(Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))))
		h.face = Vector2(1, 0)
		h._place()
		if boss != null:
			boss.state = "sleep"
		await M._wait(1.6)
		_bare()
		await _snap("place_%s" % q.replace(",", "_"))
		var t0 := Time.get_ticks_usec()
		for i in 15:
			await RenderingServer.frame_post_draw
		took.append((Time.get_ticks_usec() - t0) / 15000.0)
		most = maxi(most, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)))
	took.sort()
	print("GREATFURNACE PLACES %d, most draw calls %d, a frame %.1f ms (the middle one), %s" % [took.size(), most, took[took.size() / 2] if not took.is_empty() else 0.0, M.prison_anew.held() if M.prison_anew != null else ""])


## So many of the floor's own, awake, round the hero in a ring of two deep; he fights. A picture at each of `--t`'s seconds.
func _crowd() -> void:
	var n := int(M._arg("n")) if M._arg("n") != "" else 20
	for q in M._arg("at").split(";", false):
		var at: Vector2 = M._free_near(Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))))
		h.world = at
		h._place()
		if boss != null:
			boss.waits = true
		await M._wait(1.2)
		var i := 0
		for m in M._monsters.list:
			if not is_instance_valid(m) or m.dead or m == boss or i >= n:
				continue
			var a := i * TAU * 0.382 + 0.4
			m.world = M._free_near(at + Vector2(cos(a), sin(a)) * (3.2 + 3.6 * float(i) / n))
			M._monsters.wake(m)
			i += 1
		print("GREATFURNACE CROWD %d round him at %s: %s" % [i, at, M._monsters.list.filter(func(m): return is_instance_valid(m) and m.world.distance_to(at) < 8.0).map(func(m): return m.kind)])
		var t := 0.0
		h.auto_attack = true
		for T in (M._arg("t") if M._arg("t") != "" else "2").split(","):
			while t < float(T):
				h.life = h.max_life
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			if M._arg("bare") == "1":
				_bare()
			await _snap("crowd_%s_%d" % [q.replace(",", "_"), roundi(float(T) * 10)])
		h.auto_attack = false


func _pair(name: String, or_else: Vector2) -> Vector2:
	var q: String = M._arg(name)
	return Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))) if q != "" else or_else


func _blow() -> void:
	h.unhurt = true
	boss.waits = false
	if boss.state == "sleep":
		boss.state = "chase"
	M._speech = null
	var P = M.prison_anew
	var him := _pair("him", Vector2(0, 8))
	var to := _pair("to", Vector2(2.4, 1.2))
	var home: Vector2 = Vector2(P._centre + him.x, P._plane + him.y) if P._along_x else Vector2(P._plane + him.y, P._centre + him.x)
	home = M._free_near(home)
	var where: Vector2 = home + (to if P._along_x else Vector2(to.y, to.x))
	var pose: String = M._arg("pose") if M._arg("pose") != "" else "spin"
	var nth: int = Rules.MOVES.find_custom(func(a): return a["id"] == pose)
	boss.life = boss.max_life * 0.7
	h.world = where
	h._place()
	boss.world = home
	boss.h2.cds = [9.0, 9.0, 9.0, 9.0, 9.0]
	await _wait_calm(1.6)
	boss.world = home
	h.world = where
	h._place()
	h._turn((home - where).normalized())
	boss.face = (where - home).normalized()
	for l in ["slam", "attack", "coil", "start", "swell", "jet"]:
		boss.art.want(l, boss.art.side_of(boss.face.x, boss.face.y)[0])
	await _wait_calm(0.4)
	boss.world = home
	boss.h2._start(boss, nth, h)
	_bare()
	var t := 0.0
	for T in (M._arg("t") if M._arg("t") != "" else "1.7").split(","):
		while boss.h2.act != null and t < float(T):
			h.life = h.max_life
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		_bare()
		await _snap("blow_%s_%d" % [pose, roundi(float(T) * 100)])
	print("GREATFURNACE BLOW %s to %.2f s, he at %s, the hero at %s" % [pose, t, boss.world, h.world])


## (`--peek=1.5`: of a fight a small picture every so many seconds)
var _peeked := 0.0
var _peeks := 0
func _frame() -> void:
	await super()
	var by := float(M._arg("peek")) if M._arg("peek") != "" else 0.0
	if by <= 0.0:
		return
	_peeked += M.get_process_delta_time()
	if _peeked < by:
		return
	_peeked = 0.0
	await RenderingServer.frame_post_draw
	var im: Image = M.get_viewport().get_texture().get_image()
	im.resize(633, 292, Image.INTERPOLATE_BILINEAR)
	im.save_jpg("%s/peek_%03d.jpg" % [dir, _peeks], 0.9)
	_peeks += 1


## (a film goes on after his last blow: the hero steps off and looks, the mouths burn down)
func _fallen() -> void:
	var u := 0.0
	var fell: Vector2 = boss.world if is_instance_valid(boss) else h.world
	while u < 7.0:
		var off: Vector2 = h.world - fell
		_go(off.normalized() if off.length() < 4.0 and u < 1.3 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO:
			h._turn((fell - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
	print("FILM ENDS %d" % Engine.get_process_frames())
