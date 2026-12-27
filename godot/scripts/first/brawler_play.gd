## THE BRAWLER DRAWN NEW, tried and filmed in the running game (`--only=first --cls=brawler --heroesfirst=1`; tools/first/brawler_film.sh). `--part=`
##   film    the same hand and the same crowd, first as he is today, then new: KEEP <from> <to> says which pictures of the run are the film's
##   try     every way a row can go, each blow's pictures told as they are shown: the list, the picture, whether the hit is on the picture it lands on
## The crowd: skeletons from the right, then from the lower left, one large one among them. Nothing fells him. Nobody aims for him: he strikes who is nearest.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const First := preload("res://scripts/first/first.gd")
const Finder := preload("res://scripts/check_ranger_run.gd")
## (where they stand as it begins, in tiles on the screen's own axes: to its right, down it)
const A := [Vector2(5.4, -0.9), Vector2(6.0, 0.4), Vector2(5.5, 1.5), Vector2(7.0, -0.4), Vector2(7.2, 1.1), Vector2(6.6, 2.2)]
const B := [Vector2(-5.6, 2.2), Vector2(-6.2, 1.0), Vector2(-5.2, 3.2), Vector2(-7.0, 2.4), Vector2(-6.8, 0.0)]
var M
var h
var dir := ""
var spot := Vector2.ZERO
var small: Array = []
var large = null
var room: Node


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.level = 30
	M.go_to(M._arg("level") if M._arg("level") != "" else "floor2", "start")
	await M._wait(4.0)
	if M.sight != null:
		M.sight.see_all()
	h.walked = 9999.0
	h.unhurt = true
	var finder := Finder.new()
	finder.M = M
	finder.h = h
	spot = finder._open_spot(6)
	h.world = spot
	h._place()
	_gather()
	if str(M._arg("part")) == "try":
		await _try()
	else:
		await _film()
	print("FIRST DONE")


## So many of the floor's own plain small ones and one large one; everybody else is sent away.
func _gather() -> void:
	var plain: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.boss and not o.dead and not o.elite and not o.champion and o.get("chained") != 1 and not o.def.get("ranged", false))
	var c := {}
	for o in plain:
		var k := "%s %s" % [o.kind, o.def.get("size", "small")]
		c[k] = int(c.get(k, 0)) + 1
	print("FIRST the floor has ", c)
	small = plain.filter(func(o): return str(o.def.get("size", "small")) == "small" and str(o.kind) in ["skeleton", "cultist", "dagger"])
	small.sort_custom(func(p, q): return [str(p.kind) != "skeleton", p.world.x, p.world.y] < [str(q.kind) != "skeleton", q.world.x, q.world.y])
	small = small.slice(0, A.size() + B.size())
	var big: Array = plain.filter(func(o): return str(o.def.get("size", "small")) in ["large", "medium"])
	big.sort_custom(func(p, q): return str(p.def["size"]) == "large" and str(q.def["size"]) != "large")
	large = big[0] if not big.is_empty() else null
	print("FIRST crowd ", small.size(), " small, large ", large.kind if large != null else "none")
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not small.has(o) and o != large:
			M._monsters.list.erase(o)
			o.queue_free()
	room = M._monsters


func _at(p: Vector2) -> Vector2:
	return spot + Iso.screen_dir_to_world(Vector2(p.x, p.y).normalized()).normalized() * p.length()


func _walk(way: Vector2) -> void:
	h.auto_dir = way
	var T = M.get("_touch")
	if T != null and is_instance_valid(T):
		T.stick = {"active": way != Vector2.ZERO, "id": 99, "ox": 200.0, "oy": 400.0, "dx": way.x, "dy": way.y, "t0": 0, "moved": 40.0}


## Twins of the crowd, so that both halves have the same: made afresh each time from the floor's own maker.
func _lay_crowd() -> void:
	seed(77)
	var at := A + B
	for i in small.size():
		var o = small[i]
		_stand(o, _at(at[i]), 1.0)
	if large != null:
		_stand(large, _at(Vector2(8.2, 0.6)), 1.0)


func _stand(o, where: Vector2, _k: float) -> void:
	o.world = M._free_near(where)
	o.stun_t = 0.0
	o.stagger_t = 0.0
	o._place()
	M._monsters.wake(o)


func _film() -> void:
	# (what each of them can bear, told off his own blows: a small one falls to the third)
	var kinds: Array = small.map(func(o): return str(o.kind))
	var big_kind: String = str(large.kind) if large != null else ""
	for half in ["TODAY", "NEW"]:
		First.ON = half == "NEW"
		if h.kit != null:
			h.kit._clear_own()
		h.world = _at(Vector2(-1.5, -0.4))
		h._place()
		h._turn(Iso.screen_dir_to_world(Vector2(1, 0)).normalized())
		var all := _again(kinds + ([big_kind] if big_kind != "" else []))
		small = all.slice(0, kinds.size())
		large = all[-1] if big_kind != "" else null
		await M._wait(1.0)
		_lay_crowd()
		await _hand(half)


## The floor's own maker makes them once more (monsters.gd call_up).
func _again(kinds: Array) -> Array:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	var out := []
	for k in kinds:
		out.append(M._monsters.call_up(k, _at(Vector2(6, 1)), 900 + out.size(), Vector2(-1, 0)))
	return out


func _hand(half: String) -> void:
	seed(5)
	var a := Engine.get_process_frames()
	var t := 0.0
	var K = h.kit
	# [when, what]: the way he runs on the screen, a tap, a hold
	var plan := [[0.0, Vector2(1, 0.1)], [1.0, "tap"], [1.05, Vector2.ZERO], [1.1, "tap"], [1.2, "tap"], [4.3, Vector2(-1, 0.3)], [4.75, "hold"], [4.8, Vector2.ZERO], [4.9, "hold"], [5.0, "hold"]]
	var long := 9.4 if half == "TODAY" else 11.0
	while t < long:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = h.max_life
		h.mana = h.max_mana
		while not plan.is_empty() and t >= float(plan[0][0]):
			var w = plan.pop_front()[1]
			if w is Vector2:
				_walk(w)
			elif w == "tap":
				h.auto_attack = true
			else:
				h.auto_whirl = true
			if w is String:
				break
	print("KEEP %d %d %s   moves played %s" % [a, Engine.get_process_frames(), half, K._plays])


func _try() -> void:
	var one = small[0]
	for o in small.slice(1) + ([large] if large != null else []):
		M._monsters.list.erase(o)
		o.queue_free()
	var K = h.kit
	var wrong := 0
	for row in [["tap", "tap", "tap"], ["hold", "hold", "hold"], ["tap", "hold", "tap"], ["hold", "tap", "tap"], ["tap", "tap", "hold"], ["hold", "hold", "tap"]]:
		h.world = spot
		h._place()
		K._clear_own()
		K.r5_n = 0
		K.r5_last = ""
		await M._wait(0.6)
		one.max_life = 1e7
		one.life = 1e7
		one.world = spot + Iso.screen_dir_to_world(Vector2(1, 0.4)).normalized() * 1.5
		one._place()
		one.speed = 0.0
		var told: Array = []
		var last := ""
		for w in row:
			if w == "tap":
				h.auto_attack = true
			else:
				h.auto_whirl = true
			await M.get_tree().process_frame
			await M.get_tree().process_frame
		var still := 0.0
		while still < 0.6:
			await M.get_tree().process_frame
			still = still + M.get_process_delta_time() if K.mv.is_empty() else 0.0
			var now: Dictionary = h.first.now if h.first != null else {}
			if not K.mv.is_empty() and not now.is_empty():
				var f := floori(float(K.mv["f"]))
				if str(now["name"]) != last:
					last = str(now["name"])
					told.append("%s@%d" % [last, int(now["i"])])
				if str(now["name"]) == str(K.mv["id"]) and absi(int(now["i"]) - f) > 1:
					wrong += 1
		print("TRY %s: %s" % [row, told])
	print("TRY pictures beside the rules' own by more than one: %d; answered: %s" % [wrong, h.first.answers.seen if h.first != null and h.first.answers != null else "nothing"])
