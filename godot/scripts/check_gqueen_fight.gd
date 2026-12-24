## THE QUEEN OF GLASS'S NEW FIGHT IN THE RUNNING GAME (`--only=gqueenfight --gqueenfight=1 --placesanew=18 --shots=<dir> --phone=1266x585 --touch=1`):
##   `--what=train`  her train and her move: he goes round her, leads her about and along a wall, she combs, he stands on her hem, her line and her flight.
##                   GQF lines say which picture each begins at; `TRAIN` lines what was measured on every frame of it: how long and how bent it lay, how
##                   often a station lay off the floor.
extends "res://scripts/check_gqueen_anew.gd"

const FT := preload("res://scripts/act3/gqueen_fight.gd")

var _bad := 0
var _n_seen := 0
var _bent := 0.0
var _long := 0.0


func run(main, hero, d: String) -> void:
	if main._arg("what") in ["", "train"]:
		M = main
		h = hero
		dir = d
		seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
		_season()
		M.go_to("floor18", "down")
		await M._wait(1.5)
		h = M.hero
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss:
				boss = m
		if M._touch != null:
			M._touch.set_process(false)
		await _train()
		return
	await super(main, hero, d)


func _tell(what: String) -> void:
	print("GQF %s at frame %d" % [what, Engine.get_process_frames()])


## A frame, she calm but for what she is told to do; her train measured.
func _tick() -> void:
	_calm()
	await M.get_tree().process_frame
	var T = boss.h2.train
	if T == null or not T._laid:
		return
	_n_seen += 1
	for i in range(1, T.left + 1):
		if not M.map.walkable(floori(T.P[i].x), floori(T.P[i].y)):
			_bad += 1
		_bent = maxf(_bent, absf(T.W[i - 1].angle_to(T.W[i])) if i > 1 else 0.0)
		_long = maxf(_long, T.P[i].distance_to(T.P[i - 1]) / T.LINK)


func _for(secs: float, way := Callable()) -> void:
	var t := 0.0
	while t < secs:
		_go(way.call(t) if way.is_valid() else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO:
			h._turn((boss.world - h.world).normalized())
		await _tick()
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO


func _to_spot(p: Vector2, most := 4.0) -> void:
	var t := 0.0
	while t < most and h.world.distance_to(p) > 0.25:
		_go(p - h.world)
		await _tick()
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO


func _act(i: int, during := Callable()) -> void:
	boss.h2.start_act(boss, boss.h2.acts(), i, h)
	var t := 0.0
	while boss.h2.act != null and t < 6.0:
		_go(during.call(t) if during.is_valid() else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO:
			h._turn((boss.world - h.world).normalized())
		await _tick()
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO


func _train() -> void:
	await _still()
	h.unhurt = true
	var F := QN.hall_frame(M)
	var mid := Vector2(F["x"], F["y"])
	print("GQF hall middle %s" % mid)
	boss.world = mid + Vector2(-1.0, 0.0)
	h.world = boss.world + Vector2(2.4, 0.0)
	h._place()
	await _for(1.2)
	print("GQFILM FROM %d" % Engine.get_process_frames())
	_tell("round her")
	# (once round her, close: she turns on her heel after him)
	await _for(3.4, func(_t): var d: Vector2 = h.world - boss.world; return Vector2(-d.y, d.x).normalized() * 1.0 + d.normalized() * (2.2 - d.length()) * 1.5)
	_tell("she follows")
	for p in [Vector2(4.0, 0.5), Vector2(4.5, -3.5), Vector2(-1.0, -4.0), Vector2(-4.0, -1.0)]:
		await _to_spot(mid + p, 2.4)
	await _for(0.8)
	_tell("the comb")
	await _near_her(2.0)
	var to: Vector2 = (h.world - boss.world).normalized()
	await _act(0, func(t): return to if t > 0.35 and t < 0.75 else Vector2.ZERO)
	await _for(0.3)
	await _near_her(2.0)
	to = (h.world - boss.world).normalized()
	await _act(0, func(t): return Vector2(-to.y, to.x) if t > 0.3 and t < 0.75 else Vector2.ZERO)
	await _for(0.4)
	_tell("on her train")
	await _near_her(1.5)
	await _act(0, func(_t): return _to_hem())
	await _for(0.8)
	for k in 3:
		_tell("her line %d" % k)
		await _off_her(k)
		var side: Vector2 = Vector2(1, -1) if k % 2 == 0 else Vector2(-1, 1)
		await _act(1, func(t): return side if t > 0.55 and t < 1.0 and k != 1 else Vector2.ZERO)
		await _for(0.4)
	_tell("done")
	print("TRAIN %d frames: stations off the floor %d; its longest link %.2f of its length; its sharpest bend %.0f degrees; %d of %d links left" % [_n_seen, _bad, _long, rad_to_deg(_bent), boss.h2.train.left, boss.h2.train.LINKS])


## Before her, `d` tiles off.
func _near_her(d: float) -> void:
	var t := 0.0
	while t < 3.0 and absf(h.world.distance_to(boss.world) - d) > 0.25:
		_go((h.world - boss.world).normalized() * signf(d - h.world.distance_to(boss.world)))
		await _tick()
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	await _for(0.25)


func _off_her(k: int) -> void:
	var F := QN.hall_frame(M)
	var mid := Vector2(F["x"], F["y"])
	var c := Vector2(FT.square(boss.world)) + Vector2(0.5, 0.5)
	var best := c + Vector2(4, 0)
	for w in [[Vector2(1, -1), 4], [Vector2(-1, 0), 5], [Vector2(-1, 1), 4], [Vector2(1, 0), 5], [Vector2(0, 1), 4], [Vector2(1, 1), 3]]:
		var q: Vector2 = c + w[0] * w[1]
		if M.map.walkable(floori(q.x), floori(q.y)) and q.distance_to(mid) < 5.5 and (k != 1 or (w[0] as Vector2).x * (w[0] as Vector2).y == 0.0):
			best = q
			break
	await _to_spot(best, 2.2)
	await _for(0.15)


## Round her side and onto the middle of her train.
func _to_hem() -> Vector2:
	var T = boss.h2.train
	if boss.h2._id() != "gqueen:rake" or T.under(h.world) >= 4:
		return Vector2.ZERO
	var goal: Vector2 = T.P[mini(6, T.left)]
	var d := goal - h.world
	var her: Vector2 = boss.world - h.world
	if her.length() < 1.0 and d.dot(her) > 0.0:
		# (past her, not through her)
		var s := Vector2(-her.y, her.x)
		return (s if s.dot(d) >= 0.0 else -s) + d.normalized() * 0.5
	return d
