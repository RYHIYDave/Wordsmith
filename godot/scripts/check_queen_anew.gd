## THE CARRION QUEEN PAINTED ANEW, IN THE RUNNING GAME (`--only=queenanew --queenanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 7, her eyrie.
##   `--what=poses`  each of her moves begun and pictured at the seconds POSES says, the hero before her; then her death (`--pose=<name>`: one)
##   `--what=look`   she and the hero side by side, standing, from three sides (with `--queenanew=0` for today's)
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints CQFIGHT lines. `--entrance=1`: he walks in first
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const QN := preload("res://scripts/act1/queen.gd")

## [name, act, seconds into it (her move's own clock), where the hero stands from her (tiles)]
const POSES := [
	["rake", 0, [0.4, 0.9, 1.04, 1.07, 1.17, 1.4], Vector2(2.8, 0.3)], ["gust", 1, [0.25, 0.9, 1.07, 1.24, 1.5], Vector2(4.0, 0.6)],
	["dive", 2, [0.45, 0.8, 1.45, 1.57, 1.67, 1.95, 2.3], Vector2(4.0, 1.2)], ["call", 3, [0.28, 0.45, 0.82, 1.25], Vector2(3.0, 1.4)], ["eclipse", 4, [0.55, 1.5, 1.74, 2.0, 2.6], Vector2(3.0, 1.6)],
]

var M
var h
var boss
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	M.set_class(M._arg("cls") if M._arg("cls") != "" else "warrior", true)
	Save.restore_run(M, M.trial_run(M._arg("cls") if M._arg("cls") != "" else "warrior", 7))
	M.loot.derive()
	M.go_to("floor7", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("CQANEW WRONG: no boss")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match M._arg("what"):
		"look":
			await _look()
		"fight":
			await _fight()
		"sides":
			await _sides()
		_:
			await _poses()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _taught() -> void:
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	h.walked = 9999.0


## She awake in the middle of her eyrie, holding still: none of her moves ready.
func _still() -> void:
	h.unhurt = true
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	h.world = boss.world + Vector2(3.4, 0.4)
	h._place()
	var t := 0.0
	while (boss.waits or boss.cine != null) and t < 16.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	boss.waits = false
	_taught()
	_put(boss.world + Vector2(3.0, 0.0))
	await _calm_for(3.5)


func _put(at: Vector2) -> void:
	boss.world = at
	boss.h2.a1["hx"] = at.x
	boss.h2.a1["hy"] = at.y


func _calm_for(secs: float) -> void:
	var t := 0.0
	while t < secs:
		boss._cd = 99.0
		boss.h2.a1["roamT"] = 99.0
		for k in boss.h2.cds.size():
			boss.h2.cds[k] = 99.0
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _look() -> void:
	await _still()
	for k in 3:
		h.world = boss.world + [Vector2(2.4, 0.4), Vector2(1.6, 1.6), Vector2(0.3, 2.5)][k]
		h._place()
		await _calm_for(0.9)
		await _snap("look%d" % k)
	print("CQANEW LOOK done")


## LEFT AND RIGHT: her rake, her gust and her dive from her four sides, ten pictures a second round the blow (`side_<move>_<side>_<n>.png`).
func _sides() -> void:
	await _still()
	var home: Vector2 = boss.world
	for q in [["rake", 0, 1.1, 2.6], ["gust", 1, 1.07, 3.4], ["dive", 2, 1.57, 3.6]]:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		var hit := float(boss.h2.acts()[int(q[1])]["hit"])
		for k in 4:
			_put(home)
			h.world = home + Vector2(1, 0).rotated(k * PI / 2.0) * float(q[3])
			h._place()
			h.life = h.max_life
			await _calm_for(1.4)
			boss.h2.start_act(boss, boss.h2.acts(), int(q[1]), h)
			var i := 0
			while boss.h2.act != null and i < 10:
				await M.get_tree().process_frame
				if boss.h2.act != null and float(boss.h2.act["t"]) >= hit - 0.4 + 0.1 * i - 0.001:
					await _snap("side_%s_%d_%d" % [q[0], k, i])
					i += 1
			await _calm_for(1.8)
	print("CQANEW SIDES done")


func _poses() -> void:
	await _still()
	var home: Vector2 = boss.world
	for q in POSES:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		_put(home)
		h.world = home + q[3]
		h._place()
		h.life = h.max_life
		await _calm_for(1.2)
		boss.h2.start_act(boss, boss.h2.acts(), int(q[1]), h)
		var i := 0
		while boss.h2.act != null and i < q[2].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]) - 0.001:
				await _snap("%s_%d" % [q[0], i])
				i += 1
		await _calm_for(1.8 if q[0] != "eclipse" else 7.5)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	await _snap("eclipse_9")
	var p = boss.h2._perch(boss)
	_put(Vector2(p["x"], p["y"]))
	# (far enough off that he picks up nothing of what she drops)
	h.world = boss.world + Vector2(4.6, 1.6)
	h._place()
	await _calm_for(0.9)
	boss.h2.a1["home"] = 1
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.5, 0.95, 1.3, 1.55, 1.8, 2.1, 2.5, 3.2]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("CQANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------------

var _shot := 0

## (`--frames=<dir>`: every picture kept as the phone shows it, from CQFILM FROM on; the sound from --write-movie)
func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.94)
		_shot += 1


func _fight() -> void:
	h.unhurt = true
	_taught()
	if M._arg("entrance") == "1":
		for o in M._monsters.list.duplicate():
			if is_instance_valid(o) and not o.boss:
				M._monsters.take_off(o)
		h.world = boss.world + Vector2(12.0, 0.6)
		h._place()
		await M._wait(0.8)
		print("CQFILM FROM %d" % Engine.get_process_frames())
		var w := 0.0
		while w < 30.0 and (boss.cine == null or boss.cine.waiting):
			_go(boss.world + Vector2(4.0, 0.6) - h.world)
			await _frame()
			w += M.get_process_delta_time()
		h.auto_dir = Vector2.ZERO
		while w < 45.0 and (boss.cine != null or boss.waits):
			await _frame()
			w += M.get_process_delta_time()
		print("CQFILM ENTRANCE done after %.1f s, she %s" % [w, boss.art.name])
	else:
		h.world = boss.world + Vector2(5.0, 0.5)
		h._place()
	_taught()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	var t := 0.0
	var held := 0
	var sum_held := 0.0
	var frames := 0
	var most := 0.0
	var drunk := 0
	var last_life: float = h.life
	var seen := {}
	# (each move: when it begins, strikes and ends; how fast she goes between them)
	var at = null
	var began := 0.0
	var struck := -1.0
	var ended := 0.0
	var was: Vector2 = boss.world
	var paces: Array = []
	print("CQFIGHT FROM %d: her life %d, the hero's %d" % [Engine.get_process_frames(), boss.life, h.life])
	while t < secs and is_instance_valid(boss) and not boss.dead:
		await _frame()
		t += M.get_process_delta_time()
		var now := 0
		if boss.art.name.begins_with("queen_anew"):
			for s in boss.art.sheets:
				if s != null:
					now += s.get_width() * s.get_height()
		held = maxi(held, now)
		sum_held += now / 1e6
		frames += 1
		most = maxf(most, (last_life - h.life) / h.max_life)
		last_life = h.life
		if not is_same(at, boss.h2.act):
			if at != null:
				print("CQMOVE %s from %.2f, blow after %.2f, over after %.2f" % [at["name"], began, struck - began, t - began])
				ended = t
			at = boss.h2.act
			if at != null:
				at["name"] = str(boss.h2.acts()[int(at["i"])]["id"])
				_made.append(at["name"])
				print("CQNEXT %.2f s after the last was over, %.2f s after its blow" % [t - ended, t - struck])
				began = t
				struck = -1.0
		if at != null and struck < 0.0 and float(at["t"]) >= float(boss.h2.acts()[int(at["i"])]["hit"]):
			struck = t
		if at == null and boss.world != was and M.get_process_delta_time() > 0.0:
			paces.append(boss.world.distance_to(was) / M.get_process_delta_time())
		was = boss.world
		if boss.h2.act != null:
			seen[str(boss.h2.acts()[int(boss.h2.act["i"])]["id"])] = true
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			drunk += 1
		if not h.alive:
			break
		_play(M._arg("hand") if M._arg("hand") != "" else "middling")
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	paces.sort()
	if paces.size() > 0:
		print("CQPACE of %d frames moving: middle %.2f tiles a second, a tenth of them over %.2f; the hero's run %.2f" % [paces.size(), paces[paces.size() / 2], paces[paces.size() * 9 / 10], h.SPEED])
	print("CQFIGHT %s %s %.1f s: %s; her life %d%%; the greatest blow %d%%; flasks %d; moves %s; the most of her pictures held %.1f MB, mostly %.1f" % [h.cls if h.get("cls") != null else M._arg("cls"), M._arg("hand"), t, "SHE IS DEAD" if boss.dead else "HE FELL" if not h.alive else "time",
		roundi(100.0 * boss.life / boss.max_life), roundi(100 * most), drunk, seen.keys(), held / 1e6, sum_held / maxi(1, frames)])
	var u := 0.0
	while u < 5.6:
		# (for a film: what she drops lies over her death, and is held back)
		if M._arg("nodrops") == "1":
			for q in M.loot._drops:
				if q.get("node") != null and is_instance_valid(q["node"]):
					q["node"].visible = false
		if is_instance_valid(boss):
			h._turn((boss.world - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## Whether (`p`) will be struck within `soon` seconds by what she is at, or by one of her flock out of the dark.
func _hot(p: Vector2, soon: float) -> bool:
	var ecl = QN.eclipse_now(M._monsters.perils)
	for q in M._monsters.perils.list:
		if str(q.get("a1", "")) == "queen:vdive" and float(q["t"]) < 0.0 and float(q["t"]) > -soon * 1.6 and p.distance_to(Vector2(q["x"], q["y"])) < 1.3:
			return true
	if boss.h2.act == null:
		return false
	var a: Dictionary = boss.h2.acts()[int(boss.h2.act["i"])]
	var t: float = boss.h2.act["t"]
	if t > float(a["hit"]) + 0.02 or t < float(a["hit"]) - soon * 1.8:
		return false
	var d: Vector2 = p - boss.world
	var fwd: float = d.dot(boss.face)
	var left: float = d.dot(Vector2(boss.face.y, -boss.face.x))
	match str(a["id"]):
		"queen:rake":
			return fwd > -0.2 and fwd < 3.8 and absf(left) < QN.rake_half(fwd) + 0.4
		"queen:gust":
			return QN.gust_strikes(fwd, left)
		"queen:dive", "queen:home":
			return QN.dive_strikes(fwd, left) or Vector2(fwd - 4.0, left).length() < 3.5
	return ecl != null and false


var _n := 0
var _made: Array = []

func _play(hand: String) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	_n += 1
	if hand != "never" and _hot(p, (0.6 if posmod(_n / 80, 3) > 0 else 0.14) if hand == "middling" else 0.7):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 14):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not _hot(q, 0.7):
					if 0.3 * k < best_d:
						best_d = 0.3 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	var foe = boss
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.visible and o != boss and o.world.distance_to(p) < 1.6 and o.world.distance_to(p) < foe.world.distance_to(p) - 1.0:
			foe = o
	if foe == boss and not boss.h2.reachable(boss):
		return
	var to: Vector2 = foe.world - p
	h._turn(to.normalized())
	# (played for a film: in for some blows, then out to where she can come at him again; never standing under her)
	# (twice the same one after the other: he goes out of its reach, and she has to come at him another way)
	var twice: bool = _made.size() > 1 and (_made[-1] in [_made[-2], "queen:eclipse"] or (_made[-1] == "queen:rake" and _made[-2] != "queen:dive"))
	if hand == "good" and twice and foe == boss and to.length() < 4.6:
		var best := Vector2.ZERO
		var far := to.length()
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			var clear := true
			for k in range(1, 7):
				var q := p + w * 0.4 * k
				clear = clear and M.map.walkable(floori(q.x), floori(q.y))
			var got: float = (p + w * 2.4).distance_to(boss.world)
			if clear and got > far:
				far = got
				best = w
		if best != Vector2.ZERO:
			_go(best)
			return
	if hand == "good" and foe == boss and fmod(_n / 30.0, 6.5) > 3.9:
		var out: Vector2 = (p - boss.world).normalized()
		if to.length() < 3.4:
			for turn in [0.0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]:
				var q: Vector2 = p + out.rotated(turn) * 1.2
				if M.map.walkable(floori(q.x), floori(q.y)):
					_go(out.rotated(turn))
					return
		return
	var near := 1.4 if str(h.get("cls")) in ["", "warrior", "guardian"] else 4.0
	if to.length() > near:
		if not _hot(p + to.normalized() * 0.6, 0.35):
			_go(to)
		if near < 2.0:
			return
	h.auto_attack = true
