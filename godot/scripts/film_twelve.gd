## ALL TWELVE HEROES (`--only=twelvefilm --shots=<dir>`, with --write-movie; tools/twelve_film.sh makes it): about eight seconds each. He stands free at the right of the picture, and
## the cult comes at him from the left in three waves, a second of empty ground between two: three taps for the first, the hold with one meld on it for the second, then the roll out of the way, and
## the swipe and hold, wound up in full view, for the third. Whoever is struck falls at that blow and is carried the way it went. His name small at the lower edge, nothing else.
## `--of=mage,cleric`; `--floor=floor2`; `--spot=x,y`; `--every=<n>`: pictures as well. FILM <second> <who> and SOUNDS are told on the log.
extends "res://scripts/film_melds_new.gd"

const TWELVE := ["warrior", "ranger", "mage", "demon", "tinkerer", "brawler", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
const MELD := {"warrior": "eruption", "mage": "frostbite", "ranger": "contagion", "brawler": "avalanche", "tinkerer": "thunderhead", "demon": "doom",
	"necromancer": "nightshade", "assassin": "jinx", "cannoneer": "brimstone", "gladiator": "thunder", "cleric": "hailstorm", "spellslinger": "wildfire"}
const FAR := ["ranger", "mage", "tinkerer", "cannoneer", "spellslinger"]
## How the third wave stands, each [along his way, across it] in tiles from him as he begins to wind up; a line, a heap, a loose curve, a half ring.
const LINE := [[4.6, 0.0], [5.5, 0.35], [6.3, -0.3], [7.1, 0.2], [7.9, -0.2], [8.6, 0.25]]
const SHORT := [[2.7, 0.0], [3.3, 0.3], [3.9, -0.25], [4.5, 0.2], [5.1, -0.2], [5.7, 0.2]]
const CLOSE := [[1.8, 0.0], [2.3, 0.2], [2.8, -0.2], [3.3, 0.15], [3.8, -0.1], [4.2, 0.1]]
const HEAP := [[5.4, 0.0], [5.9, 0.9], [5.9, -0.9], [6.6, 0.2], [6.9, 1.2], [6.9, -1.0], [7.5, 0.3]]
const CURVE := [[4.2, -1.7], [4.8, -1.1], [5.2, -0.4], [5.2, 0.4], [4.8, 1.1], [4.2, 1.7]]
const HALF := [[4.4, -2.6], [5.1, -1.7], [5.5, -0.6], [5.5, 0.6], [5.1, 1.7], [4.4, 2.6], [6.3, 0.0]]
const THIRD := {"warrior": SHORT, "ranger": LINE, "mage": CURVE, "brawler": CLOSE, "tinkerer": HEAP, "demon": HEAP, "necromancer": LINE, "assassin": CURVE, "cannoneer": HEAP, "gladiator": CURVE,
	"cleric": HEAP, "spellslinger": HALF}
const Words := preload("res://scripts/words.gd")
## The way they come from, on the floor: the left of the picture and a little down.
var side := Vector2(-0.6, 0.8)
var _n := 0
var _falls := {}


func _init() -> void:
	stands = false


## Free ground eight tiles to the left of him, two and a half either side; nothing right behind him; walls and lights up the picture.
func _place() -> Vector2:
	if M._arg("spot") != "":
		return Vector2(float(M._arg("spot").get_slice(",", 0)), float(M._arg("spot").get_slice(",", 1)))
	var best := h.world as Vector2
	var most := -1e9
	var across := side.orthogonal()
	for y in range(4, M.map.h - 4):
		for x in range(4, M.map.w - 4):
			var at := Vector2(x + 0.5, y + 0.5)
			var s := 0.0
			for a in range(-2, 10):
				for b in range(-3, 4):
					var p: Vector2 = at + side * a + across * b
					s += (1.0 if absi(b) < 3 else 0.4) if M.map.open_at(floori(p.x), floori(p.y)) else (-3.0 if absi(b) < 3 else 0.0)
			if s < most - 6.0:
				continue
			for pr in M.map.props:
				var q := Vector2(float(pr["x"]), float(pr["y"])) - at
				if q.dot(side) > -2.0 and q.dot(side) < 9.0 and absf(q.dot(across)) < 2.6:
					s -= 6.0
			for k in 5:
				var p: Vector2 = at + side * 3.0 + Vector2(-1, -1) * (4.0 + k * 0.7)
				s += 1.5 if not M.map.open_at(floori(p.x), floori(p.y)) else 0.0
			if s > most:
				most = s
				best = at
	print("SPOT %s %.0f" % [best, most])
	return best


## (`--spots=<n>`: the n best such places, each pictured, to choose by eye)
func _look_round(n: int) -> void:
	var across := side.orthogonal()
	var all: Array = []
	for y in range(4, M.map.h - 4, 2):
		for x in range(4, M.map.w - 4, 2):
			var at := Vector2(x + 0.5, y + 0.5)
			var s := 0.0
			for a in range(-2, 9):
				for b in range(-2, 3):
					var p: Vector2 = at + side * a + across * b
					s += 1.0 if M.map.open_at(floori(p.x), floori(p.y)) else -2.0
			for pr in M.map.props:
				var q := Vector2(float(pr["x"]), float(pr["y"])) - at
				if q.dot(side) > -2.5 and q.dot(side) < 8.0 and absf(q.dot(across)) < 2.4:
					s -= 4.0
			all.append([s, at])
	all.sort_custom(func(p, q): return p[0] > q[0])
	var took: Array = []
	for q in all:
		if took.size() >= n:
			break
		if took.any(func(t): return t.distance_to(q[1]) < 9.0):
			continue
		took.append(q[1])
		h.world = q[1]
		h._place()
		h._turn(side)
		await M._wait(1.2)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/spot_%02d_%d_%d.png" % [dir, took.size(), q[1].x, q[1].y])


func _call(at: Vector2, pace: float) -> void:
	var p: Vector2 = M._free_near(at)
	var kind: String = _kinds[_n % _kinds.size()]
	var m = M._monsters.call_up(kind, p, 900 + _n, (h.world - p).normalized())
	_n += 1
	if m == null:
		return
	m.seen = true
	m.state = "chase"
	# (struck, he falls)
	m.max_life = 1.0
	m.life = 1.0
	m.speed = pace
	# (no fire of theirs in the picture: they come to lay hands on him)
	m._cd = 1e9
	m.def = m.def.duplicate()
	m.def["ranged"] = false
	m.def["range"] = 1.1
	foes_.append(m)


func _wave(spots: Array, pace: float) -> void:
	for q in spots:
		_call(h.world + side * float(q[0]) + side.orthogonal() * float(q[1]), pace)


func _still() -> void:
	super()
	h.lean = Vector2(-150.0, 14.0)
	for q in M.loot._drops:
		if is_instance_valid(q["node"]):
			q["node"].queue_free()
	M.loot._drops.clear()
	for m in foes_:
		if not is_instance_valid(m):
			continue
		if m.dead and not _falls.has(m):
			_falls[m] = [(m.world - h.world).normalized(), 0.0]
	var dt: float = M.get_process_delta_time()
	for m in _falls.keys():
		if not is_instance_valid(m):
			_falls.erase(m)
			continue
		var q: Array = _falls[m]
		q[1] = float(q[1]) + dt
		# (the pages' own light on: the game throws them itself, monster.gd flung_by)
		if float(q[1]) < 0.3 and not h.Painted.ON:
			var to: Vector2 = m.world + (q[0] as Vector2) * dt * 9.0 * (1.0 - float(q[1]) / 0.3)
			if M.map.open_at(floori(to.x), floori(to.y)):
				m.world = to


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["cultist"]
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	if M._arg("spots") != "":
		h.unhurt = true
		M.get_tree().process_frame.connect(_still)
		await _look_round(int(M._arg("spots")))
		return
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	var name_ := _Name.new()
	name_.F = self
	layer.add_child(name_)
	await M._wait(5.0)
	M.get_tree().process_frame.connect(_still)
	var f0 := Engine.get_process_frames()
	for c in TWELVE if M._arg("of") == "" else Array(M._arg("of").split(",")):
		black.visible = true
		name_.visible = false
		who = c
		_shots = 0
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m):
				M._monsters.list.erase(m)
				m.queue_free()
		foes_ = []
		_falls = {}
		h.big.stop()
		if h.kit != null and h.kit.has_method("_clear_own"):
			h.kit._clear_own()
		h.fx.kit.clear()
		h.fx.clear()
		await ready(c, ["greatsword"] if c == "warrior" else [])
		M._kit_look()
		for i in 3:
			for s_ in ["front", "behind"]:
				for j in h.loadout.slots(i, s_).size():
					h.loadout.take(i, s_, j)
		# (the Tinkerer without her Golem: the meld is on her turrets)
		if c == "tinkerer":
			M._w_put(h, 0, "front", [MELD[c]])
		else:
			h.loadout.put(1, "front", MELD[c])
		h.talents_changed()
		h.arm()
		M.loot.points = 0
		h.world = room
		h._place()
		M._touch.set_process(false)
		h.unhurt = true
		h._turn(side)
		var far: bool = c in FAR
		# THE FIRST WAVE: two and two, so that each tap meets the next
		var near_ := 3.0 if far else 2.0
		_wave([[near_, -0.3], [near_ + 0.7, 0.5], [near_ + 1.5, -0.4], [near_ + 2.1, 0.4], [near_ + 3.0, -0.2], [near_ + 3.6, 0.5]], 1.9)
		await M._wait(0.25)
		what = str(Words.data()["classes"][c]["name"])
		name_.visible = true
		name_.queue_redraw()
		black.visible = false
		h.sfx.told = []
		print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, c])
		var second := {"on": false}
		await _play(2.75, func(t: float) -> void:
			var in_ := fmod(t, 0.78)
			if in_ < 0.06 and t < 2.3:
				_to_near()
			h.auto_attack = t > 0.1 and t < 2.3 and in_ > 0.1 and in_ < 0.22
			# THE SECOND comes on as the last of the first fall
			if t > 1.9 and not second["on"]:
				second["on"] = true
				var o := 5.6 if far else 4.6
				_wave([[o, 0.0], [o + 0.5, 0.8], [o + 0.5, -0.8], [o + 1.1, 0.3], [o + 1.3, -0.5], [o + 1.7, 0.9], [o + 1.9, 0.0]], 3.4))
		if c == "demon":
			for m in foes_:
				if is_instance_valid(m) and not m.dead:
					m.burn_t = 2.0
					m.burn_dps = 0.01
		if c == "gladiator":
			h.kit.favour = h.kit.full_at()
		if c != "tinkerer":
			await _play(1.35, func(t: float) -> void:
				if t < 0.05:
					_to_near()
				var m = _nearest()
				h.touch_aim = {} if m == null else {0: m.world, 1: _middle()}
				# (whom his ring burns lives till he tears it out of them)
				if c == "demon":
					for q in foes_:
						if is_instance_valid(q) and not q.dead:
							q.life = 1e6 if t < 0.7 else 1.0
							q.burn_t = 2.0
				h.auto_whirl = t < 0.85)
			h.auto_whirl = false
			print("SECOND %s %d of %d left" % [c, foes_.filter(func(m): return is_instance_valid(m) and not m.dead).size(), foes_.size()])
		# OUT OF THE WAY, up the picture and back
		h.auto_roll = h.world + (-side * 0.9 + Vector2(-0.5, -0.5)).normalized() * 2.0
		await _play(0.55)
		_clear_waits()
		for m in foes_:
			if is_instance_valid(m) and not m.dead:
				M._monsters.list.erase(m)
				m.queue_free()
		foes_ = []
		# (her turrets would have the third wave before her rockets do)
		# (nor what is left of his rain and of her orb: the great move is to be seen whole)
		if c in ["tinkerer", "ranger", "mage"]:
			h.kit._clear_own()
		h._turn(side)
		_wave(THIRD[c], 0.85)
		h.aim_hold.start(side, "test")
		await _play(0.05)
		# (all three steps of it: the last at 2.4 s)
		await _play(2.55, func(t: float) -> void:
			if not h.big.held():
				return
			if c in ["mage", "spellslinger"]:
				h.aim_hold.aim(side.rotated(0.62 * sin(t * 3.2)))
			elif c == "tinkerer":
				var live := foes_.filter(func(m): return is_instance_valid(m) and not m.dead)
				if not live.is_empty():
					h.aim_hold.aim(live[int(t * 3.0) % live.size()].world - h.world)
			elif c == "brawler":
				h.aim_hold.aim(side)
			else:
				var mid := _middle()
				if mid.distance_to(h.world) > 0.3:
					h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
		h.aim_hold.let_go()
		await _play(1.45)
		print("ENDS %s %.2f" % [c, (Engine.get_process_frames() - f0) / 30.0])
		var left: int = foes_.filter(func(m): return is_instance_valid(m) and not m.dead).size()
		print("LEFT %s %d of %d" % [c, left, foes_.size()])
		var heard_ := {}
		for q in h.sfx.told:
			var a: Array = heard_.get(q[2], [0, 0.0])
			heard_[q[2]] = [a[0] + 1, a[1] + db_to_linear(q[3]) ** 2]
		h.sfx.told = null
		print("SOUNDS %s %s" % [c, JSON.stringify(heard_)])
		h.aim_hold.clear()
	black.visible = true
	name_.visible = false
	M.get_tree().process_frame.disconnect(_still)
	print("FILM %.2f end" % [(Engine.get_process_frames() - f0) / 30.0])


func _to_near() -> void:
	var m = _nearest()
	if m != null and h.world.distance_to(m.world) > 0.1:
		h._turn((m.world - h.world).normalized())
	else:
		h._turn(side)
