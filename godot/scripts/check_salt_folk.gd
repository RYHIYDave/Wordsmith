## THE SALT FLAT'S OWN THREE, their moves one after another in the running game (`--only=saltfolk --desert=1 --place=salt --phone=1266x585
## --touch=1`): the young worms, the crabs, the cultists. STAGED: puppets (saltfolk/puppet.gd) told where to go and when; nobody thinks yet and
## the hero loses no life. The film as check_salt_moves.gd makes it: `--frames=<dir>` every frame as the phone shows it, the sound from
## --write-movie. `--scene=worms|crabs|cultists` one of them only; `--quick=1` every third frame kept.
extends RefCounted

const Puppet := preload("res://scripts/saltfolk/puppet.gd")
const Fx := preload("res://scripts/saltfolk/salt_fx.gd")
const Iso := preload("res://scripts/iso.gd")
const E := Vector2(1, 0)
const N := Vector2(0, -1)
const SO := Vector2(0, 1)
const WE := Vector2(-1, 0)
var main
var out := ""
var hero
var S
var lean := Vector2.ZERO
var all: Array = []
var minds := {}
var later: Array = []
var clock := 0.0
var n := 0
var worst := 0
var marks := {}


func run(m, h, d: String) -> void:
	main = m
	hero = h
	out = d
	if main._arg("scene") == "weigh":
		await _weigh()
		return
	S = main.salt
	if S == null:
		print("SALT FOLK WRONG: no salt flat here (--desert=1 --place=salt)")
		return
	seed(7)
	main.loot.taught = true
	hero.walked = 9999.0
	hero.unhurt = true
	if main._touch != null:
		main._touch.set_process(false)
	for q in main._monsters.list:
		q.visible = false
		q.world = Vector2(4, 4)
		q.process_mode = Node.PROCESS_MODE_DISABLED
	main._monsters.list.clear()
	hero.world = Vector2(47, 48)
	hero.home = hero.world
	await main._wait(6.0)
	print("SALT FOLK FROM %d" % Engine.get_process_frames())
	for k in ["worms", "crabs", "cultists", "horde"]:
		if main._arg("scene") != "" and main._arg("scene") != k:
			continue
		marks[k] = n
		await call("_" + k)
		_clear()
	print("SALT FOLK SCENES %s" % [marks])
	print("SALT FOLK DONE: %d frames, at most %d of them at once" % [n, worst])


func _clear() -> void:
	for p in all:
		if not p.gone:
			p.free_it()
	all.clear()
	minds.clear()
	S.wake = {}
	later.clear()


# --- the stage ---

func _put(kind: String, at: Vector2, to: Vector2, list := "idle", mind = null):
	var p = Puppet.new(kind, S, at, to, list)
	all.append(p)
	if mind != null:
		minds[p] = mind
	return p


func _in(secs: float, fn: Callable) -> void:
	later.append([clock + secs, fn])


func _say(name: String, db := 0.0, far := Vector2.INF) -> void:
	if far != Vector2.INF:
		db -= clampf(far.distance_to(hero.world) - 3.0, 0.0, 9.0) * 1.6
	hero.sfx.play(name, db)


func _fx(kind: String, at: Vector2, size: float, to := Vector2.RIGHT):
	var p := Iso.to_screen(at.x, at.y)
	var x = Fx.make(kind, p, size, to)
	if kind == "crack":
		S.flats.add_child(x)
	else:
		S.stands.add_child(x)
	return x


## The hero's ground: `d` seconds, he walking the way `w` on the screen.
func _go(d: float, w := Vector2.ZERO, to := Vector2.INF) -> void:
	if to != Vector2.INF:
		lean = to
	for i in int(d * 30.0):
		var dt := 1.0 / 30.0
		clock += dt
		hero.auto_dir = w
		hero.life = hero.max_life
		hero.lean = hero.lean.move_toward(lean, 5.0).round()
		if minds.has("her"):
			S.wake["tip"] += S.wake["dir"] * 6.4 * dt
			if (S.wake["tip"] as Vector2).distance_to(hero.world) > 26.0:
				S.wake = {}
				minds.erase("her")
		var now := later.filter(func(q): return q[0] <= clock)
		later = later.filter(func(q): return q[0] > clock)
		for q in now:
			q[1].call()
		all = all.filter(func(p): return not p.gone)
		worst = maxi(worst, all.size())
		for p in all.duplicate():
			if minds.has(p):
				minds[p].call(p, dt)
			if not p.gone:
				p.step(dt)
		await main.get_tree().process_frame
		n += 1
		if main._arg("frames") != "" and (main._arg("quick") != "1" or n % 3 == 0):
			await RenderingServer.frame_post_draw
			main.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [main._arg("frames"), n - 1], 0.94)


func _hit(from: Vector2, far: float, shake: float) -> void:
	hero.knock((hero.world - from).normalized(), far)
	hero.kick(shake)
	hero.shake()
	_say("hurt", -2.0)


func _strike(at: Vector2) -> void:
	hero.face = (at - hero.world).normalized()
	hero.auto_attack = true


## (a list's frame come, once each playing of it)
func _came(p, f: int) -> bool:
	var key := "%s%d" % [p.list, f]
	if p.frame() < f:
		p.said.erase(key)
		return false
	if p.said.has(key):
		return false
	p.said[key] = true
	return true


# --- the young worms ---

func _swim(p, dt: float, to: Vector2, sp := 3.4) -> void:
	p.face = to
	p.go(to * sp * dt)


## One swimming in from `at` the way `to`, till it is where it leaps from; then up, and over him, and away. Its place is reckoned so that it is
## there at `when` seconds from now.
func _leaper(to: Vector2, when: float, side := 0.0, far := 1.78, land := Callable()):
	var p = _put("salt_worm", hero.world, to, "walk")
	p.loops = true
	p.swims(true)
	var st := {"t": -when, "over": false}
	minds[p] = func(q, dt):
		st["t"] += dt
		if st["t"] < 0.0:
			q.world = hero.world - to * (far - st["t"] * 3.4) + to.orthogonal() * side
			q.face = to
			if int(-st["t"] * 30.0) % 12 == 0:
				S.ring(q.world, 34.0, 0.0, 0.7)
			return
		if q.list == "walk" and not st["over"]:
			q.swims(false)
			q.play("attack")
			_fx("splash", q.world, 20.0)
			S.ring(q.world, 60.0)
			_say("leech_aggro", -6.0, q.world)
		if q.list == "attack":
			if _came(q, 18):
				_fx("splash", q.world, 34.0)
				_say("colossus_water_slam", -16.0)
			if _came(q, 20):
				_hit(q.world, 0.35, 2.6)
				_say("atkBite", -4.0)
			if _came(q, 28):
				var at: Vector2 = q.world + to * (90.0 / 39.19)
				if land.is_valid():
					land.call(q, at)
					return
				_fx("splash", at, 32.0)
				S.ring(at, 66.0)
				_say("step_water", 2.0)
			if q.done():
				q.world += to * (95.0 / 39.19 + 0.5)
				q.play("walk", true)
				q.swims(true)
				st["over"] = true
		elif q.list == "walk":
			_swim(q, dt, to)
			if q.world.distance_to(hero.world) > 13.0:
				q.free_it()
	return p


func _worms() -> void:
	# (a pack of ten under the water: two humps and a wake each, across before him)
	for i in 10:
		var at: Vector2 = hero.world + Vector2(-9.5 - (i % 4) * 1.6 - i * 0.3, -4.2 + (i % 5) * 1.5)
		var p = _put("salt_worm", at, E, "walk")
		p.t = i * 0.13
		p.swims(true)
		minds[p] = func(q, dt):
			_swim(q, dt, E, 3.4)
			if q.world.x > hero.world.x + 11.0:
				q.free_it()
	_say("leech_aggro", -10.0)
	await _go(5.2, Vector2.ZERO, Vector2(-40, -20))
	# (three come up and look for him)
	for q in [[Vector2(-3.1, 0.7), E, 0.0], [Vector2(0.9, -3.0), SO, 0.35], [Vector2(2.2, 2.6), N, 0.6]]:
		_in(q[2], func():
			var p = _put("salt_worm", hero.world + q[0], q[1], "idle")
			_fx("splash", p.world, 24.0)
			S.ring(p.world, 60.0)
			_say("leech_aggro", -5.0)
			_in(2.3, func():
				_fx("splash", p.world, 16.0)
				p.free_it()))
	await _go(3.2, Vector2.ZERO, Vector2.ZERO)
	# (THE LEAP, from three sides, a beat between)
	_leaper(E, 0.9)
	_leaper(SO, 1.35)
	_leaper(WE, 1.8)
	await _go(3.4)
	_leaper(N, 0.5)
	_leaper(E, 0.62, 0.5)
	_leaper(SO, 0.74, -0.4)
	await _go(2.4)
	# (one is caught: it comes down on the dry salt)
	var dry: Vector2 = Vector2(45, 54.5)
	hero.world = dry + Vector2(1.0, -4.0)
	hero.home = hero.world
	var caught := {"p": null}
	_leaper(SO, 0.5, 0.0, 1.78, func(q, at):
		q.world = at + SO * 0.2
		q.face = E
		q.play("strand", true)
		_fx("crack", q.world, 34.0)
		_fx("splash", q.world, 12.0)
		_say("slam", -12.0)
		caught["p"] = q
		minds[q] = func(w, _dt):
			if w.frame() in [8, 21] and not w.said.has(int(w.t * 30.0)):
				w.said[int(w.t * 30.0)] = true
				_fx("splash", w.world, 9.0)
				_say("step_water", -3.0)
			if int(w.t * 30.0) % 45 == 20:
				_say("leech_hurt", -9.0))
	await _go(3.4)
	await _go(0.45, Vector2(0, 1))
	var w = caught["p"]
	if w != null:
		_strike(w.world)
		_in(0.2, func():
			minds.erase(w)
			w.play("die")
			hero.kick(2.0)
			_say("leech_death", -3.0))
	await _go(1.7)


# --- the crabs ---

## A crab gone sideways at `v` tiles a second: the way it faces is square to the way it goes, and its legs are played on or back.
func _side(p, v: Vector2, dt: float, bare := false) -> void:
	var l := Vector2(p.face.y, -p.face.x)
	var sp := v.dot(l)
	var pace: float = (40.0 / 39.19) / (6.0 / 30.0) if bare else (34.0 / 39.19) / (8.0 / 30.0)
	if p.list != ("bare" if bare else "walk"):
		p.play("bare" if bare else "walk", true)
	p.back = sp < 0.0
	p.speed = absf(sp) / pace
	p.go(v * dt)


func _hammer(p) -> void:
	p.play("attack")
	minds[p] = func(q, _dt):
		if _came(q, 12):
			_say("stone_aggro", -9.0, q.world)
		if _came(q, 24):
			var at: Vector2 = q.world + q.face * (50.0 / 39.19)
			var to: Vector2 = Iso.to_screen(q.face.x, q.face.y) * Vector2(1, 2)
			_fx("shards", at, 74.0, to)
			_fx("crack", at, 40.0)
			_fx("jump", at, 26.0)
			S.ring(at, 72.0)
			_say("atkStone", 1.0)
			_say("shock_ground", -6.0)
			hero.kick(3.2)
			if hero.world.distance_to(at) < 1.6:
				_hit(q.world, 0.5, 3.6)
		if q.done():
			q.play("idle", true)
			minds.erase(q)


func _crabs() -> void:
	hero.world = Vector2(66, 47)
	hero.home = hero.world
	var H: Vector2 = hero.world
	# (salt heaps, as many as anywhere on the plain)
	var line: Array = []
	for i in 8:
		var p = _put("salt_crab", H + Vector2(-3.3 + (0.12 if i % 2 else -0.12), -6.9 + i * 1.85), E, "heap")
		line.append(p)
	for q in [Vector2(6.4, -4.6), Vector2(5.4, 4.6), Vector2(8.2, 1.0), Vector2(2.6, -7.4), Vector2(1.6, 7.6)]:
		_put("salt_crab", H + q, SO, "heap")
	await _go(2.2, Vector2.ZERO, Vector2(-30, 0))
	# (one, then all of the row: up)
	for i in 8:
		_in(0.13 * absi(i - 4), func():
			line[i].play("rise")
			_fx("shards", line[i].world, 22.0, Vector2.DOWN)
			_say("f1_stone", -8.0))
	await _go(1.5)
	# (THE LINE, sideways, one way and back, all of it at once)
	for p in line:
		minds[p] = func(q, dt): _side(q, SO * 3.2, dt)
	for k in 6:
		_in(0.16 * k, func(): _say("step_stone", -4.0))
	await _go(0.95)
	for p in line:
		minds[p] = func(q, dt): _side(q, N * 3.2, dt)
	for k in 6:
		_in(0.16 * k, func(): _say("step_stone", -4.0))
	await _go(0.95)
	# (THE RING: they part, run round him and shut it, a shell's breadth between them)
	var R := Vector2(176.0, 122.0)
	var round_of := func(w: Vector2) -> Vector2: return Iso.to_screen((w - H).x, (w - H).y) / R
	var mid: float = (round_of.call((line[3].world + line[4].world) * 0.5) as Vector2).angle()
	for i in 8:
		var p = line[i]
		var u: Vector2 = round_of.call(p.world)
		# (each on its own side of the one before it all the way: they part from the middle and never cross)
		var st := {"a": mid + wrapf(u.angle() - mid, -PI, PI), "r": u.length()}
		var to: float = mid + (i - 3.5) * TAU / 8.0 * signf(wrapf((round_of.call(line[7].world) as Vector2).angle() - mid, -PI, PI))
		minds[p] = func(q, dt):
			var left: float = to - float(st["a"])
			if absf(left) < 0.01 and absf(1.0 - float(st["r"])) < 0.01:
				if q.list == "walk":
					q.play("idle", true, 1.0, randf())
				return
			st["a"] = move_toward(st["a"], to, dt * 1.5)
			st["r"] = move_toward(st["r"], 1.0, dt * 1.1)
			var at: Vector2 = H + Iso.to_world(Vector2.from_angle(st["a"]) * float(st["r"]) * R)
			var f: Vector2 = H - at
			var l: Vector2 = Vector2(signf(f.x), 0) if absf(f.x) > absf(f.y) + 0.3 else (Vector2(0, signf(f.y)) if absf(f.y) > absf(f.x) + 0.3 else q.face)
			q.face = l
			var v: Vector2 = (at - q.world) / dt
			_side(q, v, dt)
			q.speed = maxf(0.6, v.length() / 3.25)
			q.world = at
	for k in 14:
		_in(0.15 * k, func(): _say("step_stone", -5.0))
	await _go(2.6, Vector2.ZERO, Vector2.ZERO)
	# (THE HAMMER, one after another round the ring)
	for k in 4:
		_in(0.75 * k, func(): _hammer(line[[0, 4, 2, 6][k]]))
	await _go(3.9)
	# (struck, the shell breaks; what is in it runs)
	var v = line[2]
	for q in [2, 5]:
		var c = line[q]
		_strike(c.world)
		_in(0.18, func():
			c.play("burst")
			_fx("shards", c.world, 60.0, Iso.to_screen((c.world - H).x, (c.world - H).y))
			_say("shatter", 0.0)
			_say("stone_death", -6.0)
			hero.kick(3.0)
			minds[c] = func(z, dt):
				if z.list == "burst" and not z.done():
					return
				var out: Vector2 = Vector2(-z.face.y, z.face.x) * (1.0 if q == 2 else -1.0)
				_side(z, out * 5.4 + -z.face * 0.6, dt, true)
				if int(z.t * 30.0) % 9 == 0:
					_fx("splash", z.world, 6.0)
				if z.world.distance_to(H) > 12.0:
					z.free_it())
		await _go(1.5)
	# (and one that does not get away)
	var c = line[7]
	_strike(c.world)
	_in(0.18, func():
		c.play("burst")
		_fx("shards", c.world, 60.0, Iso.to_screen((c.world - H).x, (c.world - H).y))
		_say("shatter", 0.0)
		hero.kick(3.0))
	await _go(0.8)
	_strike(c.world)
	_in(0.18, func():
		c.play("die")
		_say("bug_death", -2.0)
		hero.kick(2.0))
	await _go(1.5)
	v = null


# --- the cultists ---

func _boom(p) -> void:
	minds[p] = func(q, _dt):
		if _came(q, 20):
			var at: Vector2 = q.world + q.face * (19.0 / 39.19)
			_fx("jump", at, 46.0)
			_fx("crack", at, 22.0)
			S.ring(at, 72.0, 0.0, 1.0)
			S.ring(at, 50.0, 0.12, 1.0)
			_say("slam", -3.0, at)
			_say("trapBoom", -9.0, at)
			hero.kick(1.6)


## He walks to `to`, along one of his four ways.
func _walk_to(p, to: Vector2, then: Callable) -> void:
	p.face = Vector2(signf((to - p.world).x), 0) if absf((to - p.world).x) > absf((to - p.world).y) else Vector2(0, signf((to - p.world).y))
	p.play("walk", true, 1.35)
	minds[p] = func(q, dt):
		q.go(q.face * (34.0 / 39.19) / (32.0 / 30.0) * 1.35 * dt)
		if int(q.t * 30.0) % 32 < 2 and not q.said.has("s%d" % int(q.t * 30.0 / 32.0)):
			q.said["s%d" % int(q.t * 30.0 / 32.0)] = true
			_say("bell_muffled", -14.0, q.world)
			S.ring(q.world, 40.0)
		if (to - q.world).dot(q.face) <= 0.02:
			minds.erase(q)
			q.play("idle", true)
			then.call()


func _cultists() -> void:
	hero.world = Vector2(52, 62)
	hero.home = hero.world
	var H: Vector2 = hero.world
	# (two of them at the post, across it from each other, in time)
	var A = _put("salt_cultist", H + Vector2(-4.6, -1.7), E, "boom")
	var B = _put("salt_cultist", H + Vector2(-2.5, -3.9), SO, "boom")
	for p in [A, B]:
		p.loops = true
		_boom(p)
	await _go(2.7, Vector2.ZERO, Vector2(-70, -60))
	# (WHAT THEY CALL: far out her back goes through the water; and then her young)
	var from: Vector2 = S.worm.off(H, 17.0, -6.6)
	var to_: Vector2 = (S.worm.off(H, -17.0, -5.2) - from).normalized()
	S.wake = {"tip": from, "dir": to_, "len": 11.5}
	_say("colossus_water_slam", -8.0)
	_say("colossus_roar", -14.0)
	minds["her"] = true
	for i in 4:
		await _go(0.7)
	for i in 7:
		var p = _put("salt_worm", H + Vector2(-2.6 + i * 0.95, -13.0 - (i % 3) * 1.4), SO, "walk")
		p.t = i * 0.17
		p.swims(true)
		minds[p] = func(q, dt):
			_swim(q, dt, SO)
			if q.world.y > H.y + 9.0:
				q.free_it()
	await _go(1.6)
	_leaper(SO, 1.2, 0.3)
	_leaper(E, 1.7)
	await _go(3.2)
	for p in [A, B]:
		p.free_it()
	# (one comes: THE GAFF)
	var C = _put("salt_cultist", H + Vector2(-5.6, 0), E, "walk")
	hero.world = H
	_walk_to(C, H + Vector2(-2.15, 0), func():
		C.play("attack")
		minds[C] = func(q, _dt):
			if _came(q, 6):
				_say("bell_ring", -12.0)
			if _came(q, 24):
				_say("whirl", -4.0)
			if _came(q, 26):
				var at: Vector2 = q.world + q.face * 2.1
				_fx("jump", at, 24.0)
				_fx("crack", at, 26.0)
				_say("slam", -5.0)
				_hit(q.world + q.face * 4.0, 0.7, 3.6)
			if q.done():
				q.play("idle", true)
				minds.erase(q))
	await _go(3.3, Vector2.ZERO, Vector2(-20, 0))
	await _go(2.6)
	# (AND WHAT LIVES IN HIM)
	hero.world = C.world + E * 2.62
	hero.home = hero.world
	C.play("maw")
	minds[C] = func(q, _dt):
		if _came(q, 6):
			_say("leech_aggro", -4.0)
		if _came(q, 19):
			_say("colossus_bile_splash", -3.0)
			_say("cqueen_roar", -12.0)
			_fx("splash", q.world + q.face * 0.4, 26.0)
			hero.kick(2.4)
		if _came(q, 47):
			_say("atkLeech", 0.0)
		if _came(q, 48):
			_say("atkBite", 0.0)
			_say("slam", -7.0)
			_fx("jump", q.world + q.face * 2.6, 30.0)
			_hit(q.world, 0.9, 5.0)
		if q.done():
			q.play("idle", true)
			minds.erase(q)
	await _go(3.4)
	# (his end: salt, with the neck still reaching; and the next blow breaks it)
	hero.world = C.world + Vector2(0.35, 1.75)
	hero.home = hero.world
	_strike(C.world)
	_in(0.2, func():
		C.play("reel")
		hero.kick(2.0)
		_say("cult_hurt" if not hero.sfx._takes_of("cult_hurt").is_empty() else "stone_hurt", -4.0))
	await _go(0.6)
	_strike(C.world)
	_in(0.2, func():
		C.play("die")
		_say("leech_death", 0.0)
		_say("colossus_bile_splash", -8.0)
		_in(1.0, func(): _say("crystal", -4.0))
		_in(1.7, func(): _say("singing_stones", -10.0))
		hero.kick(2.4))
	await _go(3.4)
	_strike(C.world)
	_in(0.2, func():
		C.play("broken")
		_fx("shards", C.world, 70.0, Iso.to_screen(-1, 0))
		_fx("shards", C.world, 60.0, Iso.to_screen(0, -1))
		_say("shatter", 1.0)
		_say("crystal", -4.0)
		hero.kick(3.4))
	await _go(1.8)


# --- all of them at once ---

func _horde() -> void:
	hero.world = Vector2(66, 47)
	hero.home = hero.world
	var H: Vector2 = hero.world
	for i in 8:
		var at := H + Iso.to_world(Vector2.from_angle(-1.15 + i * 0.44) * Vector2(265.0, 172.0))
		var f := H - at
		var p = _put("salt_crab", at, Vector2(signf(f.x), 0) if absf(f.x) > absf(f.y) else Vector2(0, signf(f.y)), "idle")
		p.t = i * 0.21
		if i % 3 == 1:
			_in(0.6 + i * 0.35, func(): _hammer(p))
	for q in [Vector2(-8.6, 5.4), Vector2(-3.0, 8.6), Vector2(8.6, -5.0), Vector2(2.0, 9.0), Vector2(3.6, -10.4)]:
		_put("salt_crab", H + q, SO, "heap")
	for q in [[Vector2(-7.2, -4.4), E], [Vector2(-5.0, -7.2), SO]]:
		var p = _put("salt_cultist", H + q[0], q[1], "boom")
		p.loops = true
		_boom(p)
	for q in [[Vector2(-5.4, 3.4), E], [Vector2(0.2, -5.6), SO], [Vector2(-4.8, -0.6), E]]:
		var p = _put("salt_cultist", H + q[0], q[1], "walk")
		_walk_to(p, H + q[0] + q[1] * 1.7, func():
			p.play("maw")
			minds[p] = func(z, _dt):
				if _came(z, 19):
					_say("colossus_bile_splash", -9.0)
				if _came(z, 48):
					_say("atkBite", -5.0)
					_fx("jump", z.world + z.face * 2.6, 30.0)
				if z.done():
					z.play("idle", true)
					minds.erase(z))
	for i in 9:
		var p = _put("salt_worm", H + Vector2(-8.0 - (i % 4) * 2.0 - i * 0.5, -3.4 + (i % 6) * 1.5), E, "walk")
		p.t = i * 0.13
		p.swims(true)
		minds[p] = func(q, dt):
			_swim(q, dt, E)
			if q.world.x > H.x + 0.8:
				q.free_it()
	_leaper(E, 1.2)
	_leaper(SO, 1.7)
	_leaper(E, 2.6, 0.5)
	_leaper(SO, 3.1, -0.5)
	_leaper(E, 4.2)
	_leaper(SO, 4.6)
	await _go(6.8, Vector2.ZERO, Vector2(-20, -10))


## HOW STRONG THE TWO GUEST KINDS' PACKS ARE (`--scene=weigh`): each of those packs alone, the hero (`--trial=25`) going for the nearest, striking.
func _weigh() -> void:
	S = main.desert
	var T := {}
	var two := {}
	for id in S._packs.keys():
		var pl: String = S.land["waits"][str(id)].get("place", "")
		if pl != "" and not two.has(pl):
			two[pl] = id
	for m in main._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and not m.pack_id in two.values():
			main._monsters.take_off(m)
	if main._arg("one") != "":
		two = {main._arg("one"): two[main._arg("one")]}
	for id in two.values():
		var P: Dictionary = S._packs[id]
		var w: Dictionary = S.land["waits"][str(id)]
		if not w.has("place") or P["all"].filter(func(m): return is_instance_valid(m)).is_empty():
			continue
		var L: Array = P["all"].filter(func(m): return is_instance_valid(m))
		var many := L.size()
		for m in main._monsters.list.duplicate():
			if is_instance_valid(m) and not m in L and not m.boss and not S.land["waits"].get(str(m.pack_id), {}).has("place") and m.world.distance_to(Vector2(w["x"], w["y"])) < 30.0:
				main._monsters.take_off(m)
		hero.world = main._free_near(Vector2(w["x"], w["y"]) + Vector2(7, 0))
		hero.home = hero.world
		hero.life = hero.max_life
		hero.unhurt = false
		var lost := 0.0
		var t := 0.0
		var was: float = hero.life
		while t < 45.0:
			if fmod(t, 5.0) < 0.034 and not L.is_empty() and is_instance_valid(L[0]):
				print("SALT   %.0f s: nearest %s at %s, held %s, he at %s, life %d, act %s, cd %.1f, clock %.1f, paused %s, sees %s, h2 %s" % [t, L[0].state, L[0].world, L[0].held_in, hero.world, hero.life, hero._act, L[0]._cd, main._monsters.perils._clock, main.get_tree().paused, L[0].sees_hero(hero), L[0].h2.act if L[0].h2 != null else "-"])
			await main.get_tree().process_frame
			t += main.get_process_delta_time()
			lost += maxf(0.0, was - hero.life)
			if hero.life < hero.max_life * 0.4:
				hero.life = hero.max_life
			was = hero.life
			L = L.filter(func(m): return is_instance_valid(m) and not m.dead)
			if L.is_empty():
				break
			L.sort_custom(func(a, b): return a.world.distance_squared_to(hero.world) < b.world.distance_squared_to(hero.world))
			var d: Vector2 = L[0].world - hero.world
			var go: Vector2 = Iso.to_screen(d.x, d.y).normalized() if d.length() > 1.2 else Vector2.ZERO
			hero.auto_dir = go
			if main._touch != null and main._touch.on:
				main._touch.stick["active"] = go != Vector2.ZERO
				main._touch.stick["ox"] = 88.0
				main._touch.stick["oy"] = 226.0
				main._touch.stick["dx"] = go.x
				main._touch.stick["dy"] = go.y
			if d.length() < 2.0:
				hero._turn(d.normalized())
			hero.auto_attack = d.length() < 2.0
		hero.auto_attack = false
		hero.auto_dir = Vector2.ZERO
		print("SALT WEIGH %s: %d, %.0f s, %d left, he lost %.2f of his life" % [w["place"], many, t, L.size(), lost / hero.max_life])
		if not T.has(w["place"]):
			T[w["place"]] = [0.0, 0.0]
			main.get_viewport().get_texture().get_image().save_png("%s/weigh_%s.png" % [out, w["place"]])
		T[w["place"]][0] += t
		T[w["place"]][1] += lost / hero.max_life
	print("SALT WEIGH DONE %s" % T)

