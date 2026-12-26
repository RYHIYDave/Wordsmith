## THE HULKBACK: ONE MORE WRECK, WITH A LAMP IN IT. It stands up when he comes for what lies in it: two eyes in the dark of its torn front, six legs one after another, the sand runs off its deck, the lamp
## swings and its light runs over the beach. It turns slowly, and a turn behind it is a rest. THE JAB (its slim claw, on one); THE SLAM (its great claw over its head, down before it, and the ground jumps);
## THE SWEEP (the great claw from its right side round before it). TWICE, HURT, IT SHUTS ITSELF IN: legs in, down on the sand, the great claw across the hole. The cabin has to be struck open; broken open,
## it hangs there dazed and takes half as much again. Its end: its legs give way one by one, the ship comes down, its eyes go out, and last of all the lamp.
extends "res://scripts/shorefolk/folk.gd"

const GAIT := {"pace": 1.54, "cycle": 36.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.6, "slack": 0.5, "trueBack": true}
const ACTS := [
	{"id": "shore:jab", "clip": "jab", "long": 40.0 / 30.0, "hit": 19.0 / 30.0, "dmg": 0.7, "cooldown": 0.0, "first": 0.0, "after": 0.7, "near": 0.0, "far": 3.3, "forced": true},
	{"id": "shore:sweep", "clip": "sweep", "long": 64.0 / 30.0, "hit": 27.0 / 30.0, "dmg": 1.0, "cooldown": 5.5, "first": 3.0, "after": 1.0, "near": 0.0, "far": 4.1, "forced": true},
	{"id": "shore:slam", "clip": "attack", "long": 72.0 / 30.0, "hit": 34.0 / 30.0, "dmg": 1.5, "cooldown": 6.5, "first": 0.3, "after": 1.4, "near": 1.6, "far": 5.4, "forced": true},
	{"id": "shore:shut", "clip": "shut", "long": 26.0 / 30.0, "hit": 26.0 / 30.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 0.0, "forced": true},
	{"id": "shore:open", "clip": "open", "long": 34.0 / 30.0, "hit": 34.0 / 30.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 0.0, "forced": true},
]
## (it stands up when he is so near; how quickly it can turn, radians a second)
const NEAR := 3.1
const TURNS := 1.5
## (as it stands up: the frames its feet strike the sand, and where, before it and to its left; the ship comes off the sand)
const FEET := [[14, 2.6, -2.2], [21, 0.6, 3.4], [27, -1.2, -3.0], [32, 2.6, 2.2], [36, 0.6, -3.4], [39, -1.2, 3.0]]
const LIFTS := 44.0
## (the slam's middle: before it, to its left; how wide. The sweep: how far, and at which frames its claw points where, radians to its left)
const SLAM := Vector2(3.4, -0.4)
const SLAMS := 1.55
const REACH := 4.2
const SWEEP := [[23.0, -1.85], [27.0, -0.53], [30.0, 0.3], [33.0, 0.8]]
const JAB := Vector2(3.05, 0.35)
## (shut in: at which shares of its life; what the cabin bears, a share of its life; how long it stays in at the most; how long it hangs dazed, and what it takes then)
const SHUTS := [0.66, 0.33]
const CABIN := 0.17
const AT_LEAST := 1.6
const IN_FOR := 7.0
const DAZED := 2.4
const TAKES := 1.5
const AGAIN := 5.0


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`how`: "wreck", "rises", "up", "closed", "dazed"; `t` how long; `shut` how often it has shut itself in; `cabin` what is left of that; `swing` its lamp's own swing, and how wide)
func spawned(m) -> void:
	a1 = {"how": "wreck", "t": 0.0, "shut": 0, "cabin": 0.0, "jolt": 9.0, "swing": m.own_seed * 6.0, "wide": 0.25, "done": false}
	m.passed = true
	# (it lies one of the two ways it is painted rising from, and turns once it stands)
	m.face = Vector2(1, 0) if m.face.x >= m.face.y else Vector2(0, 1)


## (one called up stands at once)
func stand_up(m) -> void:
	a1["how"] = "up"
	m.passed = false


func reachable(m) -> bool:
	return m.dead or not str(a1["how"]) in ["wreck", "rises"]


func flash_k(_m) -> float:
	return 0.1


func shown(m) -> Dictionary:
	super.shown(m)
	_lamp(m)
	if m.dead or m.state == "act":
		return {}
	match str(a1["how"]):
		"wreck":
			return {"list": "rest", "i": 0}
		"rises":
			return at_frame(m, "rise", float(a1["t"]))
		"closed":
			return at_frame(m, "jolt", float(a1["jolt"])) if float(a1["jolt"]) < long_of(m, "jolt") else at_frame(m, "closed", float(a1["t"]), true)
		"dazed":
			var left := DAZED - float(a1["t"])
			var n := long_of(m, "up")
			return at_frame(m, "up", n - left) if left < n else at_frame(m, "open", 9.0)
	return {}


## ITS LAMP'S LIGHT ON THE SAND: it swings in the cabin, and the pool of it runs from her one side to her other.
func _lamp(m) -> void:
	var place = m.mgr.main.get("prison_anew") if m.mgr.main != null else null
	if place == null or not is_instance_valid(place) or not place.has_method("lamp"):
		return
	var dt: float = m.get_process_delta_time()
	a1["swing"] = float(a1["swing"]) + dt * 5.2
	var wide := 0.25
	var k := 1.0
	if m.dead:
		var f: float = m._dead_for * FPS
		wide = 0.9 if f < 60.0 else 0.2
		k = 1.0 if f < 64.0 else 0.35 if f < 68.0 else 0.9 if f < 72.0 else 0.3 if f < 76.0 else 0.55 if f < 84.0 else 0.2 if f < 88.0 else 0.0
	elif str(a1["how"]) == "rises" or m.state == "act":
		wide = 1.0
	elif mode == "walk":
		wide = 0.7
	a1["wide"] = move_toward(float(a1["wide"]), wide, dt * 1.6)
	if k > 0.0:
		var s: float = sin(float(a1["swing"])) * float(a1["wide"])
		place.lamp(m.world + m.face * 1.5 + left_of(m.face) * 2.6 * s, k, 3.7 - 0.5 * absf(s))


func more(_m) -> float:
	return TAKES if str(a1["how"]) == "dazed" else 1.0


## (shut in, what strikes it strikes the cabin)
func guarded(m, dmg: float, slow_: bool) -> float:
	if str(a1["how"]) != "closed":
		return dmg
	if not slow_:
		a1["cabin"] = float(a1["cabin"]) - dmg
		a1["jolt"] = 0.0
		chips(m, m.world + m.face * 0.3, 6, 40.0)
		voice(m, "moor_mast_chip", 0.8, 0.14)
	# (told as it is, and none of it is taken from its own life: life_floor)
	return dmg


## (shut in, its life is where it was)
func life_floor(m) -> float:
	if str(a1["how"]) != "closed":
		a1["held"] = m.life
		return 0.0
	return float(a1.get("held", m.life))


func rings(m, _dmg: float, crit: bool) -> void:
	if str(a1["how"]) == "closed":
		return
	chips(m, m.world, 3 if crit else 1, 60.0)
	voice(m, "moor_mast_chip", 0.3, 0.35)


## ITS PICTURES ASKED FOR A MOVE AHEAD (103 MB of them whole): what it does now and what it can do next, from the side it is seen from, taken in off the game's thread while the sign of this one runs.
func _ahead(m, dt: float, dist: float) -> void:
	a1["asks"] = float(a1.get("asks", 0.0)) - dt
	if float(a1["asks"]) > 0.0 or not m.art.lazy:
		return
	a1["asks"] = 0.12
	var next: Array = []
	match str(a1["how"]):
		"wreck":
			if dist < 11.0:
				next = ["rest", "rise"]
		"rises":
			next = ["rise"] if float(a1["t"]) * FPS < 30.0 else ["rise", "idle", "walk", "attack", "jab"]
		"closed":
			next = ["closed", "jolt", "open", "up"]
		"dazed":
			next = ["open", "up", "idle", "attack"]
		_:
			next = ["idle", "walk", "jab"]
			if cds.size() == ACTS.size():
				if float(cds[2]) < 1.6:
					next.append("attack")
				if float(cds[1]) < 1.6:
					next.append("sweep")
			if int(a1["shut"]) < SHUTS.size() and m.life <= m.max_life * (float(SHUTS[int(a1["shut"])]) + 0.12):
				next.append_array(["shut", "closed", "jolt"])
	if m.life < m.max_life * 0.3:
		next.append("die")
	var side: int = m.art.side_of(m.face.x, m.face.y)[0]
	for list: String in next:
		m.art.want(list, side)


func tick(m, dt: float, dist: float, hero) -> bool:
	_ahead(m, dt, dist)
	if m.state == "act" or act != null:
		return false
	m.state = "chase"
	a1["t"] = float(a1["t"]) + dt
	a1["jolt"] = float(a1["jolt"]) + dt
	match str(a1["how"]):
		"wreck":
			if hero.alive and dist < NEAR:
				a1["how"] = "rises"
				a1["t"] = 0.0
				voice(m, "moor_hulk_wake", 1.0)
				hero.kick(1.2)
			return true
		"rises":
			_rising(m, dt, hero)
			return true
		"closed":
			# (its claw holds a moment at the least, however hard he strikes)
			if float(a1["cabin"]) <= 0.0 and float(a1["t"]) > AT_LEAST or float(a1["t"]) > IN_FOR:
				a1["broken"] = float(a1["cabin"]) <= 0.0
				a1["how"] = "up"
				_do(m, 4, hero)
			return true
		"dazed":
			if float(a1["t"]) >= DAZED:
				a1["how"] = "up"
				a1["since"] = 0.0
				# (and it comes back with the great claw)
				if cds.size() == ACTS.size():
					cds[2] = 0.0
				m._cd = 0.2
				_to("stand")
			return true
	if cds.size() != ACTS.size():
		cds = []
		for a in ACTS:
			cds.append(float(a["first"]))
	for k in cds.size():
		cds[k] -= dt * m.rage()
	# HURT, IT SHUTS ITSELF IN (but not twice running)
	a1["since"] = float(a1.get("since", 9.0)) + dt
	if int(a1["shut"]) < SHUTS.size() and float(a1["since"]) > AGAIN and m.life <= m.max_life * float(SHUTS[int(a1["shut"])]):
		a1["shut"] = int(a1["shut"]) + 1
		_do(m, 3, hero)
		return true
	var to: Vector2 = hero.world - m.world
	var los: bool = hero.alive and dist < 16.0 and m.sees_hero(hero)
	var off := absf(m.face.angle_to(to))
	if los and m._cd <= 0.0:
		if cds[2] <= 0.0 and off < 0.45 and dist >= float(ACTS[2]["near"]) and dist <= float(ACTS[2]["far"]):
			_do(m, 2, hero)
			return true
		if cds[1] <= 0.0 and off < 1.5 and dist <= float(ACTS[1]["far"]):
			_do(m, 1, hero)
			return true
		if off < 0.5 and dist <= float(ACTS[0]["far"]):
			_do(m, 0, hero)
			return true
	# IT GOES, AND TURNS, SLOWLY: feet and ship
	var way: Vector2 = to.normalized() if los and dist < 7.0 else m.mgr.flow_dir(m.world)
	if m.cw_lost and not los:
		way = m.lost_way()
	var sp: float = m.speed * m.slow() * m.rage()
	var goes: bool = hero.alive and (dist > float(GAIT["stopAt"]) or not los)
	if not goes and off < 0.35 or not hero.alive:
		if mode != "stand":
			_to("stand")
		gt += dt
	else:
		if mode != "walk":
			_to("walk")
		m.face = turned(m.face, way, dt * TURNS * m.slow())
		var was := gt
		gt += dt * maxf(sp, 0.8) / float(GAIT["pace"])
		if goes:
			went(m, m.face * sp * dt * clampf(1.2 - absf(m.face.angle_to(way)), 0.0, 1.0))
		var half := float(GAIT["cycle"]) / 2.0
		if floori(gt / half) > floori(was / half):
			voice(m, "moor_hulk_step", 1.0, 0.3)
			for s: float in [1.0, -1.0]:
				puff(m, m.world + m.face * randf_range(-1.0, 2.2) + left_of(m.face) * s * 2.7, 9.0)
			if dist < 6.0:
				hero.kick(0.8)
	_show(m)
	return true


## (an act, but turned no further than it stands)
func _do(m, i: int, hero) -> void:
	var f: Vector2 = m.face
	start_act(m, ACTS, i, hero)
	m.face = one_of_eight(f)


func _show(m) -> void:
	if m.state == "act":
		return
	m._set_list("walk" if mode == "walk" else "idle")
	m._anim_t = gt


func _rising(m, dt: float, hero) -> void:
	var f0: float = float(a1["t"]) * FPS - dt * FPS
	var f1: float = float(a1["t"]) * FPS
	var L := left_of(m.face)
	for q in FEET:
		if crossed(f0, f1, float(q[0])):
			var at: Vector2 = m.world + m.face * float(q[1]) + L * float(q[2])
			puff(m, at, 22.0)
			voice(m, "moor_hulk_step", 0.8, 0.4)
			hero.kick(2.2)
	# (the sand lets go of her roof in three sheets; water runs off her after them)
	for q in [[39.0, 1.7, 96.0, 92.0], [46.0, -1.6, 78.0, 104.0], [53.0, 0.6, 64.0, 112.0]]:
		if crossed(f0, f1, float(q[0])):
			peril(m, "shore:sheet", m.world - m.face * 0.7 + L * float(q[1]), {"dur": 2.6, "b": randf() * 10.0, "a": float(q[2]), "c": float(q[3])})
	for q in [[43.0, 0.4, 1.5], [48.0, -1.2, 1.4], [55.0, 1.4, -1.5]]:
		if crossed(f0, f1, float(q[0])):
			peril(m, "shore:pours", m.world - m.face * float(q[1]) + L * float(q[2]), {"dur": 1.3, "b": randf() * 10.0, "c": 86.0})
	# (torn loose 0.70 s into it, as she comes free)
	if crossed(f0, f1, LIFTS - 21.0):
		voice(m, "moor_hulk_ship", 1.0)
	if crossed(f0, f1, LIFTS):
		hero.kick(4.0)
		puff(m, m.world, 70.0)
	if crossed(f0, f1, 57.0):
		voice(m, "moor_hulk_threat", 1.0)
	if f1 >= m.art.count(0, "rise"):
		a1["how"] = "up"
		m.passed = false
		_to("stand")
		m._cd = 0.3


func start(m, a: Dictionary, hero) -> void:
	a1["done"] = false
	match str(a["clip"]):
		"attack":
			# (it comes on, or gives back, till he stands under it)
			a1["carry"] = clampf(hero.world.distance_to(m.world) - SLAM.x, -0.7, 1.5)
			var c: Vector2 = m.world + m.face * (SLAM.x + float(a1["carry"])) + left_of(m.face) * SLAM.y
			m.mgr.perils.warn(c.x, c.y, SLAMS, float(a["hit"]), m._roll() * float(a["dmg"]), m)
			voice(m, "moor_hulk_wake", 1.0)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	var f0 := t0 * FPS
	var f1 := t1 * FPS
	var to: Vector2 = hero.world - m.world
	match str(a["clip"]):
		"jab":
			if f1 < 14.0:
				m.face = turned(m.face, to, dt * TURNS)
			# (the claw shuts a tenth into it)
			if crossed(t0, t1, float(a["hit"]) - 0.1):
				voice(m, "moor_hulk_snip", 1.0)
			if crossed(t0, t1, float(a["hit"])):
				if hero.world.distance_to(m.world + m.face * JAB.x + left_of(m.face) * JAB.y) <= 0.85 or (to.length() < 3.0 and absf(m.face.angle_to(to)) < 0.4):
					hit_hero(m, hero, float(a["dmg"]), m.face, 0.4, 3.0)
		"attack":
			var c0 := smooth((f0 - 4.0) / 24.0)
			var c1 := smooth((f1 - 4.0) / 24.0)
			if c1 > c0:
				went(m, m.face * (c1 - c0) * float(a1["carry"]))
			if crossed(t0, t1, float(a["hit"])):
				var c: Vector2 = m.world + m.face * SLAM.x + left_of(m.face) * SLAM.y
				voice(m, "moor_hulk_slam", 1.0)
				puff(m, c, 80.0)
				peril(m, "shore:crack", c, {"dur": 5.0, "a": SLAMS, "b": randf() * 100.0})
				hero.kick(8.0 if hero.world.distance_to(c) < 8.0 else 3.0)
				# (the ground jumps: whoever stands near and is not in the air is thrown off his step)
				if open_to(hero) and hero.world.distance_to(c) <= SLAMS + 1.0:
					hero.knock((hero.world - c).normalized() if hero.world.distance_to(c) > 0.05 else m.face, 0.8)
		"sweep":
			if f1 < 18.0:
				m.face = turned(m.face, to, dt * TURNS * 0.6)
			if crossed(f0, f1, 17.0):
				voice(m, "moor_fig_sweep", 1.0)
			if f1 >= float(SWEEP[0][0]) and f0 <= float(SWEEP[-1][0]):
				var from := _at(SWEEP, maxf(f0, float(SWEEP[0][0])))
				var till := _at(SWEEP, f1)
				if int(f0) != int(f1):
					puff(m, m.world + m.face.rotated(-till) * 3.4, 13.0)
				var at := -wrapf(to.angle() - m.face.angle(), -PI, PI)
				if not bool(a1["done"]) and to.length() <= REACH and at >= from - 0.2 and at <= till + 0.2:
					a1["done"] = true
					hit_hero(m, hero, float(a["dmg"]), to.normalized().rotated(-PI * 0.35), 1.2, 5.0)
		"shut":
			# (the door 0.2 s into it)
			if crossed(f0, f1, 10.0):
				voice(m, "moor_hulk_duck", 1.0)
			if crossed(f0, f1, 16.0):
				puff(m, m.world, 70.0)
				hero.kick(4.0)
		"open":
			if crossed(f0, f1, 3.0):
				chips(m, m.world + m.face * 0.6, 22, 50.0)
				voice(m, "moor_mast_fall", 1.0)
				puff(m, m.world, 40.0)
				hero.kick(5.0)


static func _at(K: Array, f: float) -> float:
	for i in range(1, K.size()):
		if f <= float(K[i][0]):
			return lerpf(K[i - 1][1], K[i][1], (f - float(K[i - 1][0])) / (float(K[i][0]) - float(K[i - 1][0])))
	return K[-1][1]


func end(m, a: Dictionary, _hero) -> void:
	if a["clip"] == "shut":
		_shut(m)
	elif a["clip"] == "open":
		a1["how"] = "dazed"
		a1["t"] = 0.0 if bool(a1.get("broken", true)) else DAZED - 0.5


func broken(m, a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["warn"])
	if a["clip"] == "shut":
		_shut(m)


func _shut(m) -> void:
	a1["how"] = "closed"
	a1["t"] = 0.0
	a1["cabin"] = m.max_life * CABIN
	a1["held"] = m.life


func died(m) -> void:
	m.passed = false
	var tree = m.get_tree()
	if tree == null:
		return
	for q in [[14, 0], [20, 1], [25, 2], [30, 3], [34, 4], [37, 5]]:
		tree.create_timer(float(q[0]) / FPS).timeout.connect(_gives.bind(m, int(q[1])))
	tree.create_timer(41.0 / FPS).timeout.connect(_down.bind(m))
	# (the cabin breaks 0.32 s into it, as she comes down)
	tree.create_timer(41.0 / FPS - 0.32).timeout.connect(func() -> void:
		if is_instance_valid(m):
			voice(m, "moor_hulk_die", 1.0))


func _gives(m, i: int) -> void:
	if not is_instance_valid(m):
		return
	voice(m, "moor_hulk_step", 0.6, 0.4)
	puff(m, m.world + m.face * [0.6, -1.2, 2.6, 2.6, -1.2, 0.6][i] + left_of(m.face) * [-3.4, 3.0, 2.2, -2.2, -3.0, 3.4][i], 14.0)


func _down(m) -> void:
	if not is_instance_valid(m):
		return
	puff(m, m.world, 90.0)
	chips(m, m.world, 24, 60.0)
	if m.mgr.hero != null:
		m.mgr.hero.kick(6.0)
