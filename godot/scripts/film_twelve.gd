## ALL TWELVE HEROES (`--only=twelvefilm --shots=<dir>`, with --write-movie; tools/twelve_film.sh makes it): eight seconds each in the middle of a crowd that comes at him and falls:
## three taps, the hold with one meld on it, the roll through them, the big move under a thumb; the cut falls on its blow. His name small at the lower edge, nothing else.
## `--of=mage,cleric`; `--floor=floor2`; `--spot=x,y` (else the most open place with walls near it); `--kinds=a,b`; `--every=<n>`: pictures as well. FILM <second> <who> is told on the log.
extends "res://scripts/film_melds_new.gd"

const TWELVE := ["warrior", "ranger", "mage", "demon", "tinkerer", "brawler", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
const MELD := {"warrior": "eruption", "mage": "frostbite", "ranger": "contagion", "brawler": "avalanche", "tinkerer": "thunderhead", "demon": "doom",
	"necromancer": "nightshade", "assassin": "jinx", "cannoneer": "brimstone", "gladiator": "thunder", "cleric": "hailstorm", "spellslinger": "wildfire"}
const CROWD := 17
const Words := preload("res://scripts/words.gd")
var _hit := 1.0
var _n := 0
## (he shoots, and has them before him)
var far := false


## Open ground three tiles about him, and walls and what stands by them just beyond it.
func _corner() -> Vector2:
	if M._arg("spot") != "":
		return Vector2(float(M._arg("spot").get_slice(",", 0)), float(M._arg("spot").get_slice(",", 1)))
	var best := h.world as Vector2
	var most := -1.0
	for y in range(4, M.map.h - 4):
		for x in range(4, M.map.w - 4):
			var open := 0
			var shut := 0
			for dy in range(-8, 9):
				for dx in range(-8, 9):
					var o: bool = M.map.open_at(x + dx, y + dy)
					var off := Vector2(dx, dy).length()
					if off <= 4.8:
						open += 1 if o else -4
					# (up the screen: what stands there is seen behind him and hides nobody)
					elif off > 5.0 and off < 8.0 and dx + dy < 0 and not o:
						shut += 1
			var props := 0
			for pr in M.map.props:
				var d: float = Vector2(float(pr["x"]), float(pr["y"])).distance_to(Vector2(x, y))
				props += 3 if d > 4.0 and d < 8.0 else (-9 if d <= 3.2 else 0)
			var s: float = open * 3.0 + minf(shut, 30) + minf(props, 18)
			if s > most:
				most = s
				best = Vector2(x + 0.5, y + 0.5)
	print("SPOT %s %.0f" % [best, most])
	return best


func _call(at: Vector2) -> void:
	var p: Vector2 = M._free_near(at)
	var m = M._monsters.call_up(_kinds[_n % _kinds.size()], p, 900 + _n, (h.world - p).normalized())
	_n += 1
	if m == null:
		return
	m.seen = true
	m.state = "chase"
	# (a sweep mows them; they come on slower than they would, so that they reach him a few at a time)
	m.max_life = _hit * [0.5, 0.75, 0.95, 0.6][_n % 4]
	m.speed *= 0.42 if far else 0.62
	m.life = m.max_life
	foes_.append(m)


## Which way the next one comes from: from all round; at one who shoots, from before him.
func _out(i: int) -> Vector2:
	return Vector2.from_angle(i * 2.39996) if not far else Vector2.RIGHT.rotated(0.35 + 1.25 * sin(i * 2.39996))


## As many again as have fallen, from round about, just out of his reach.
func _fill_up(most: int) -> void:
	foes_ = foes_.filter(func(m): return is_instance_valid(m) and not m.dead)
	var k := 0
	while foes_.size() < most and k < 4:
		k += 1
		_call(h.world + _out(_n) * (4.4 + 0.5 * (_n % 4)))


func _init() -> void:
	stands = false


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
	if M._arg("kinds") != "":
		_kinds = Array(M._arg("kinds").split(","))
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	var room := _corner()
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
		h.loadout.put(1, "front", MELD[c])
		_spend(c)
		h.talents_changed()
		h.arm()
		M.loot.points = 0
		h.world = room
		h._place()
		M._touch.set_process(false)
		h.unhurt = true
		_hit = h.avg_hit(0, 1.0)
		far = c in ["ranger", "mage", "tinkerer", "cannoneer", "spellslinger"]
		var way := Vector2(1, 0)
		h._turn(way)
		for i in CROWD:
			_call(room + _out(i) * ((2.6 if far else 1.7) + 0.72 * sqrt(float(i))))
		await M._wait(0.5)
		what = str(Words.data()["classes"][c]["name"])
		name_.visible = true
		name_.queue_redraw()
		black.visible = false
		h.sfx.told = []
		print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, c])
		# (three taps, each at the nearest)
		await _play(1.95, func(t: float) -> void:
			var in_ := fmod(t, 0.62)
			if in_ < 0.06:
				_face_near()
			h.auto_attack = t > 0.05 and in_ < 0.14
			_fill_up(CROWD - 3))
		if c == "demon":
			for m in foes_:
				if is_instance_valid(m) and not m.dead:
					m.burn_t = 2.0
					m.burn_dps = 1.0
		await _play(1.7, func(t: float) -> void:
			h.auto_whirl = t < 0.9
			_fill_up(CROWD))
		h.auto_whirl = false
		# (through them, to the emptier side of the place)
		h.auto_roll = room + (room - h.world).normalized() * 1.2 if h.world.distance_to(room) > 0.8 else h.world + Vector2(1.0, -1.0) * 1.6
		await _play(0.6, func(_t: float) -> void: _fill_up(CROWD))
		_clear_waits()
		var mid0 := _middle()
		h._turn((mid0 - h.world).normalized() if mid0.distance_to(h.world) > 0.2 else way)
		h.aim_hold.start(h.face, "test")
		await _play(0.05)
		await _play(2.2, func(t: float) -> void:
			_fill_up(CROWD)
			if not h.big.held():
				return
			if c in ["mage", "tinkerer", "spellslinger"]:
				h.aim_hold.aim(way.rotated(0.9 * sin(t * 2.2)))
			else:
				var mid := _middle()
				if mid.distance_to(h.world) > 0.3:
					h.aim_hold.aim(mid - h.world, -1.0, clampf(mid.distance_to(h.world), 1.5, 4.0)))
		h.aim_hold.let_go()
		await _play(1.45)
		# (what was heard, for the sound's own measure: each file, how often, how loud)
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
