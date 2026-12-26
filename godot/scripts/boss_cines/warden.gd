## THE WARDEN'S ENTRANCE (floor 1), for boss_cine.gd: ONE TURN OF THE KEY LOCKS THE WHOLE HALL, and the last door is the hero's own. (Its art:
## src/art/warden2_key.ts, baked by tools/bake_warden2_entrance.ts; what of the hall plays in it: act1/warden2_hall.gd.) Behind WARDEN_INTRO,
## off: `--wardenintro=1`, and only with him drawn anew (act1/warden2.gd WARDEN_REDRAW).
## He is at his work as you come (`wait`): in the far corner of his hall, bent over a lock in the floor, the great key in it, and he does not look
## up; along both walls the cells stand open. (One side of him all through: the three quarters the turn is seen from.)
##   He heaves at it. CLOSE: the turn, the heaviest thing he does; it does not want to go; it gives with a jerk, and the first doors fall.
##   THE LIGHT runs poured gold down the joints of the floor, the camera with it, pair after pair of cells slams, quicker and quicker, nearer
##   and nearer; and the last blow is the gate behind the hero's own back (`gate_at`).
##   SILENCE: far off he lifts his head, and two red eyes find the hero.
##   DARK: one shaft of light on the empty keyhole, eyes open behind the bars. Three steps. Two eyes higher than
##   all the others. The runes wake: he stands over the hero, the key in his fist. His line; his name; the key goes home to its ring.
## HE TOUCHES NOBODY. The new cells and the lock are his hall's from then on; the rest is gone before the fight begins.
## In the laying floor1v4_n2 the hero's gate is by the far corner itself: there he comes along the wall (at_work).
extends RefCounted

static var WARDEN_INTRO := false
const W2 := preload("res://scripts/act1/warden2.gd")
const Hall := preload("res://scripts/act1/warden2_hall.gd")
const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/monsters/"
static var plays: bool:
	get:
		return WARDEN_INTRO and W2.WARDEN_REDRAW and W2.ready()

## (the turn's pictures, 24 a second, the 40th gives: warden2_key.ts TURN_GIVES)
const CLOSE := 1.5
const GIVES := CLOSE + 40.0 / 24.0
const HALL := GIVES + 0.2
const RUNS := 1.3
const GATE := GIVES + 0.1 + RUNS + 0.17
const LIFTS := GATE + 0.4
const DARK := GATE + 1.05
const STEPS := [GATE + 1.55, GATE + 1.87, GATE + 2.19]
const RISES := GATE + 2.33
const LINE := RISES + 0.4
const PUTS := RISES + 1.95
const OVER := PUTS + 0.8
const HELD := [10, 22]

const ENTRANCE := {
	"switch": "plays",
	"wait": {"at": "at_work", "clip": "idle"},
	"walk": {"to": "mark", "until": 1.3},
	"cam": "cam",
	"long": OVER,
	"gate_at": GATE - 0.03,
	"breath": 1.2,
	"no_ring": true,
	"zoom": 1.0, "ease": 8.0, "line_at": "beside", "line_beside": 46.0,
	"open": [[0.0, RISES]],
	"flips": 4,
	"walks": true, "line_gap": 125.0,
	"beats": [
		{"t": 0.35, "do": "own", "fn": "low", "name": "crank_turn", "db": -7.0, "pitch": 0.6},
		{"t": CLOSE + 0.15, "do": "own", "fn": "low", "name": "colossus_slide", "db": -3.0, "pitch": 0.75},
		{"t": CLOSE + 0.55, "do": "own", "fn": "low", "name": "crank_gear", "db": -2.0, "pitch": 0.6},
		{"t": CLOSE + 1.1, "do": "own", "fn": "low", "name": "crank_turn", "db": 0.0, "pitch": 0.5},
		{"t": GIVES, "do": "sound", "name": "slam", "db": 2.0},
		{"t": GIVES, "do": "sound", "name": "portcullis", "db": 1.0},
		{"t": GIVES, "do": "kick", "n": 7.0},
		{"t": GIVES + 0.04, "do": "sound", "name": "explode", "db": -8.0},
		{"t": GATE, "do": "kick", "n": 9.0},
		{"t": GATE, "do": "sound", "name": "slam", "db": 3.0},
		## (and then nothing: the tails of all the iron taken away)
		{"t": GATE + 0.24, "do": "own", "fn": "hush"},
		{"t": LIFTS + 0.12, "do": "own", "fn": "low", "name": "f3_chains", "db": -17.0, "pitch": 0.7},
		{"t": DARK + 0.1, "do": "own", "fn": "low", "name": "bones_aggro", "db": -22.0, "pitch": 0.7},
		{"t": STEPS[0], "do": "own", "fn": "step", "n": 0},
		{"t": STEPS[1], "do": "own", "fn": "step", "n": 1},
		{"t": STEPS[2], "do": "own", "fn": "step", "n": 2},
		{"t": RISES, "do": "sound", "name": "rune", "db": 0.0},
		{"t": RISES + 0.02, "do": "sound", "name": "boss_roar", "db": -7.0},
		{"t": RISES + 0.05, "do": "kick", "n": 3.0},
		{"t": RISES - 0.3, "do": "name", "secs": 3.0, "at": 0.8},
		{"t": LINE, "do": "own", "fn": "his_line", "says": true},
		{"t": PUTS + 0.5, "do": "own", "fn": "low", "name": "coin", "db": -8.0, "pitch": 0.6},
	],
}


static func low(c, b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(str(b["name"]), float(b["db"]))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


static func hush(c, _b) -> void:
	for v in c.m.mgr.sfx._voices:
		if v.playing:
			var tw: Tween = v.create_tween()
			tw.tween_property(v, "volume_db", -60.0, 0.22)
			tw.tween_callback(v.stop)


static func his_line(c, _b) -> void:
	c.m.call_line("None leave my halls.", 1.6)


static func step(c, b) -> void:
	var sc = scene_of(c.m)
	if sc != null:
		sc.step(int(b["n"]))


static func scene_of(m):
	return m.get_meta("warden_scene") if m != null and m.has_meta("warden_scene") and is_instance_valid(m.get_meta("warden_scene")) else null


## Where the hero stands for it: inside his gate, his back to it.
static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return sc.mark if sc != null else c.hero.world


## AT HIS WORK, from the moment his floor is laid (boss_cine.gd `wait`).
static func at_work(m) -> Dictionary:
	if not plays or m.mgr == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	var hall := Hall.lay(m.mgr)
	if hall.is_empty() or not preload("res://scripts/ink.gd").words_here(DIR + "warden_key.json"):
		return {}
	var sc := Scene.new()
	sc.m = m
	sc.hall = hall
	sc.look = m.mgr.main.look
	sc.pics = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "warden_key.json"))
	# (the gate: its middle, the way it runs, which side is out)
	var g: Array = hall["gate"]
	var gate := Vector2(g[0], g[1])
	var into: Vector2 = (Vector2(0, 1) if g[2] else Vector2(1, 0)) * -float(g[3])
	sc.gate = gate
	sc.mark = gate + into * 3.4
	var way: Vector2 = (hall["at"] - sc.mark).normalized()
	# (just inside where he stops in his fight, so that he has not a step to take as it begins: monster.gd, reach * 0.8 and a little)
	var stand: Vector2 = sc.mark + way * 2.62
	# (THE HERO'S GATE BY THE FAR CORNER ITSELF (floor1v4_n2): out of the lock's own side he would stand with his back to us; so in the dark he
	# comes along the wall instead, to the hero's left on the screen and a little higher, turned to them)
	if way.x + way.y > -0.2:
		way = Vector2(-0.94, 0.34).normalized()
		stand = sc.mark + way * 2.62
		sc.comes = stand + Vector2(0.0, 5.0)
	for k in 12:
		if m.mgr.map.walkable(floori(stand.x), floori(stand.y)) and m.mgr.clear(stand.x, stand.y, minf(m.r, 0.42)):
			break
		stand += way * 0.2
	sc.stand = stand
	var f := -way
	# (the side of his the fight will show then: its pictures of his rising are baked from two)
	sc.side = "front" if f.x > f.y else "frontL"
	m.set_meta("warden_scene", sc)
	m.mgr.add_child(sc)
	# (where he stands with the key in the lock)
	var l: Array = sc.pics["work"]["pics"][0]["lock"]
	return {"at": Iso.to_world(hall["lock"].position - Vector2(l[0], l[1])), "face": Vector2(1, 0)}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA (boss_cine.gd `cam`): the two of them, wide, down the whole hall; a cut to the key, close, from the side; a cut back, and one smooth
## pull with the light, from his corner to the hero's gate; a slow drift back up the hall as the dark falls; and in on the two of them.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var t: float = c.t
	var him: Vector2 = c.hero.position
	if sc == null:
		return {"at": him + Vector2(0, -24), "zoom": 1.0}
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var lock: Vector2 = sc.hall["lock"].position
	var mk: Vector2 = Iso.to_screen(sc.mark.x, sc.mark.y)
	# (the closest that holds them both between the bars)
	var fit := func(a: Rect2, most: float) -> Array:
		return [a.get_center(), clampf(minf(1230.0 / a.size.x, 455.0 / a.size.y), 0.8, most)]
	var both := Rect2(lock + Vector2(-135, -150), Vector2(215, 185)).merge(Rect2(mk + Vector2(-45, -80), Vector2(90, 105)))
	var wide: Array = fit.call(both, 1.3)
	if t < CLOSE:
		return {"at": wide[0], "zoom": float(wide[1]) * (0.96 + 0.04 * _e(0.0, CLOSE, t)) * k}
	if t < HALL:
		var P: Dictionary = sc.pic_now()
		var at: Vector2 = lock + Vector2(-34, -66)
		return {"at": at + Vector2(3, 4) * _e(CLOSE, GIVES, t), "zoom": (lerpf(2.3, 2.5, _e(CLOSE, GIVES, t)) + 0.1 * (1.0 - _e(GIVES, GIVES + 0.2, t)) * float(t >= GIVES)) * k}
	# (from where it stood in the first picture, with the light)
	var a0: Vector2 = wide[0]
	var gt: Vector2 = Iso.to_screen(sc.gate.x, sc.gate.y)
	var end := mk.lerp(gt, 0.42) + Vector2(0, -42)
	var u := clampf((t - HALL) / (GATE - 0.12 - HALL), 0.0, 1.0)
	var g := u * u * (1.6 - 0.6 * u)
	var at := a0.lerp(end, g)
	var z := lerpf(float(wide[1]), 1.5, g)
	# (and back up the hall to him)
	var d := _e(GATE + 0.12, GATE + 0.78, t)
	at = at.lerp(wide[0], d)
	z = lerpf(z, float(wide[1]), d)
	# (the two of them)
	var st: Vector2 = Iso.to_screen(sc.stand.x, sc.stand.y)
	var last: Array = fit.call(Rect2(st + Vector2(-95, -172), Vector2(200, 190)).merge(Rect2(mk + Vector2(-45, -80), Vector2(90, 125))), 1.6)
	var i := _e(STEPS[1], RISES + 0.22, t)
	at = at.lerp(last[0], i)
	z = lerpf(z, float(last[1]), i)
	return {"at": at, "zoom": z * k}


## THE SCENE'S OWN THINGS, by its clock.
class Scene extends Node:
	var m
	var look
	var hall: Dictionary
	var pics: Dictionary
	var gate: Vector2
	var mark: Vector2
	var stand: Vector2
	var comes := Vector2.INF
	var side := "front"
	var him: Sprite2D
	var _sheet := ""
	var _tex := {}
	var _asked := {}
	var _wash: Array = []
	var _eyes: Node2D
	var _joints
	var _fall
	var _puffs: Array = []
	var _dim: ColorRect
	var _shaft: Node2D
	var _near: Array = []
	var _heard := {}
	var _gone := false
	var _most := 0.0
	var _glows := 1.0
	var _strikes: Array = []
	var _steps := 0
	var _f := 0
	var _looks: Array = []
	var _lean := Vector2.INF

	static func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	func _ready() -> void:
		# (after he and the hero have set their own pictures for the frame)
		process_priority = 50
		him = Sprite2D.new()
		him.centered = false
		him.region_enabled = true
		him.visible = false
		look.stands.add_child(him)
		_eyes = Node2D.new()
		_eyes.z_index = 52
		_eyes.draw.connect(_draw_eyes)
		look.stands.add_child(_eyes)
		_joints = Hall.Joints.new()
		_joints.from = hall["at"]
		_joints.secs = RUNS
		_joints.ends = hall["doors"].map(func(d): return [Iso.to_world(d.position), d.way])
		_joints.gate = gate
		_joints.gate_x = bool(hall["gate"][2])
		_joints.lay()
		look.flat_layer.add_child(_joints)
		_fall = Hall.Fall.new()
		_fall.along = Vector2(32, 16) if hall["gate"][2] else Vector2(-32, 16)
		_fall.position = Iso.to_screen(gate.x, gate.y)
		_fall.visible = false
		look.stands.add_child(_fall)
		for i in hall["doors"].size():
			_strikes.append(GIVES + _joints.strikes(i))
			hall["doors"][i].open = 1.0
			hall["doors"][i].again()

	func _exit_tree() -> void:
		_clear()

	## (his pictures: a sheet asked for off the game's thread as the hero comes near, let go of as it is done with)
	func _want(name: String) -> void:
		if not _tex.has(name) and not _asked.has(name):
			_asked[name] = true
			ResourceLoader.load_threaded_request(DIR + "warden_key_%s.png" % name, "Texture2D")

	func _sheet_of(name: String) -> Texture2D:
		if not _tex.has(name):
			_tex[name] = ResourceLoader.load_threaded_get(DIR + "warden_key_%s.png" % name) if _asked.has(name) else load(DIR + "warden_key_%s.png" % name)
			_asked.erase(name)
		return _tex[name]

	func held_mb() -> float:
		# (those asked for ahead are in hand too)
		var n := 0.0
		for k in _asked:
			for p in pics[k]["pics"].slice(-1):
				n += (int(p["r"][1]) + int(p["r"][3])) * 1700 * 4.0 / 1048576.0
		for k in _tex:
			n += _tex[k].get_width() * _tex[k].get_height() * 4.0 / 1048576.0
		return n

	func show_him(name: String, f: int, at: Vector2) -> void:
		_sheet = name
		_f = clampi(f, 0, pics[name]["pics"].size() - 1)
		var p: Dictionary = pics[name]["pics"][_f]
		him.texture = _sheet_of(name)
		him.region_rect = Rect2(p["r"][0], p["r"][1], p["r"][2], p["r"][3])
		him.offset = Vector2(p["o"][0], p["o"][1])
		him.position = at
		him.visible = true

	func pic_now() -> Dictionary:
		return pics[_sheet]["pics"][_f] if _sheet != "" else {}

	func on_him(what: String) -> Vector2:
		var v: Array = pic_now()[what]
		return him.position + Vector2(v[0], v[1])

	func _washes(all: Array) -> void:
		while _wash.size() < all.size():
			_wash.append(Hall.wash(him, Vector2.ZERO, 1.0, Color.WHITE, 0.0))
		for i in _wash.size():
			var s: Sprite2D = _wash[i]
			s.visible = i < all.size() and float(all[i][3]) > 0.01
			if not s.visible:
				continue
			s.texture = him.texture
			s.region_rect = him.region_rect
			s.offset = him.offset
			s.material.set_shader_parameter("lamp", all[i][0])
			s.material.set_shader_parameter("reach", all[i][1])
			s.material.set_shader_parameter("light", Color(all[i][2], all[i][3]))

	func _spot(at: Vector2, r: float, a: float) -> void:
		look.spot(at / 2.0, r, a)

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead or m.cine == null or not is_instance_valid(m.cine):
			_give_back()
			queue_free()
			return
		var c = m.cine
		var h = m.mgr.hero
		if h == null or not is_instance_valid(h):
			return
		m._sprite.visible = false
		var t: float = c.t if not c.waiting else -1.0
		if c.waiting:
			# (hidden, his fight's stand kept by the end of its round, so that the scene is off the moment his fight begins)
			m._anim_t = m.art.length("idle") - 0.09
			# (his hall not come to yet: nothing held, nothing drawn)
			if h.world.distance_to(m.world) > 34.0:
				him.visible = false
				return
			for n in ["work", "turn", "lift_" + side, "rise_" + side]:
				_want(n)
		_most = maxf(_most, held_mb())
		_lock_and_light(t)
		_him(t, dt)
		_doors(t)
		_dark(t)
		_fall.again(t - GATE)
		if t > GATE - 0.1 and t < GATE + 0.8:
			_spot(_fall.position + Vector2(0, -20), 120.0, clampf(1.0 - (t - GATE) / 0.8, 0.0, 1.0))
		if t > GATE + 0.03 and t < GATE + 0.62:
			# (he turns his head to it)
			h.face = (gate - h.world).normalized()
		_eyes.queue_redraw()
		# (A CUT IS ONE FRAME: the camera's place is set from `lean` by the hero, before the stage has said this frame's; its zoom at once)
		if h._cam != null:
			if _lean != Vector2.INF and not c.waiting:
				h._cam.offset += h.lean - _lean
				h._cam.force_update_scroll()
			_lean = h.lean

	func _lock_and_light(t: float) -> void:
		var lock = hall["lock"]
		var foot: Vector2 = lock.position
		var beat := sin(Time.get_ticks_msec() * 0.004)
		if t < CLOSE:
			lock.hot = 1.2 + 0.12 * beat
			lock.rise = 1.4
			lock.wide = 1.7
		elif t < HALL:
			var s := clampf((t - CLOSE) / 1.5, 0.0, 1.0)
			lock.hot = 0.75 + 0.3 * s + 0.08 * beat if t < GIVES else 1.9 - 3.0 * (t - GIVES)
			lock.rise = 0.8 + 0.3 * s + (0.7 if t >= GIVES else 0.0)
			lock.wide = 1.0 if t < GIVES else 1.35
		else:
			# (an ember left of it, till the dark)
			lock.hot = 1.3 - 0.75 * _e(GATE, GATE + 0.45, t) - 0.55 * _e(DARK, DARK + 0.2, t)
			lock.rise = 1.4
			lock.wide = 1.6
		lock.again(null)
		if lock.hot > 0.05:
			_spot(foot + Vector2(0, -24), 150.0, minf(1.0, lock.hot))
		_joints.t = t - GIVES if t >= GIVES else -1.0
		_joints.dies = GATE - GIVES + 0.05
		# (close by, the gold runs out under his feet: it is not laid over him)
		Hall.follow(_joints.body, him)
		_joints.visible = t >= GIVES and t < RISES + 1.0
		_joints.queue_redraw()

	func _him(t: float, _dt: float) -> void:
		var lock: Vector2 = hall["lock"].position
		if t < CLOSE:
			var n: int = pics["work"]["pics"].size()
			show_him("work", int(Time.get_ticks_msec() * 0.01) % n, lock)
			him.position += lock - on_him("lock")
			_washes([[lock + Vector2(0, -20), 185.0, Color("#ffb030"), 0.6]])
			_spot(him.position + Vector2(0, -60), 76.0, 0.8)
		elif t < HALL:
			show_him("turn", int((t - CLOSE) * 24.0), lock)
			him.position += lock - on_him("lock")
			var hot := 0.62 + 0.25 * _e(CLOSE, GIVES, t) if t < GIVES else 1.25 - 1.2 * (t - GIVES)
			_washes([[lock + Vector2(0, -20), 185.0, Color("#ffb030"), hot]])
			_spot(lock + Vector2(0, -16), 120.0, 1.0)
			_spot(him.position + Vector2(0, -70), 90.0, 0.8)
		elif t < DARK + 0.25:
			# (hung on the turned key; and, the last door fallen, he lifts his head)
			show_him("lift_" + side, int((t - LIFTS) * 24.0), lock)
			him.position += lock - on_him("lock")
			var on := 1.0 - _e(DARK, DARK + 0.2, t)
			_washes([[lock + Vector2(0, -20), 185.0, Color("#ffb030"), (0.85 - 0.4 * _e(GATE, GATE + 0.45, t)) * on]])
			_spot(him.position + Vector2(0, -66), 84.0, 0.85 * on)
			_looks = pic_now()["eyes"].map(func(e): return him.position + Vector2(e[0], e[1]))
		elif t < RISES:
			# (gone from the keyhole)
			him.visible = false
			_washes([])
			if m.world != stand:
				# (nothing of him drawn from here till he rises: boss_cine.gd `walks`)
				m.set_meta("cine_unseen", true)
				m.world = stand
				m.face = (mark - stand).normalized()
				m._place()
				_let("work")
				_let("turn")
				_let("lift_" + side)
		else:
			if m.has_meta("cine_unseen"):
				m.remove_meta("cine_unseen")
			var f := int((t - RISES) * 30.0)
			if t < PUTS:
				if f >= HELD[0]:
					# (held: his breath, slower than it is drawn, there and back)
					f = HELD[0] + int((t - RISES - HELD[0] / 30.0) * 9.0) % (HELD[1] - HELD[0])
			else:
				# (the key put back; and the last of it, he only settling, twice as quick)
				var g := (t - PUTS) * 32.0
				f = HELD[1] + int(g if g < 20.0 else 20.0 + (g - 20.0) * 2.0)
			show_him("rise_" + side, f, m.position)
			var rune := on_him("rune")
			# (THE RUNES WAKE, one, two, three; and light him from below; the key its own gold)
			var up := 0.0
			for i in 3:
				up += 0.34 * _e(RISES + i * 0.07, RISES + i * 0.07 + 0.03, t)
			var flash := maxf(0.0, 1.0 - (t - RISES) / 0.45)
			var out := 1.0 - _e(PUTS + 0.2, OVER - 0.05, t)
			_washes([[rune + Vector2(0, 4), 150.0 + 60.0 * flash, Color("#ff4f8a"), (0.72 + 0.6 * flash) * up * out],
				[on_him("great"), 90.0, Color("#ffb030"), 0.95 * up * (1.0 - _e(PUTS, PUTS + 0.6, t))]])
			# (the holes his own lights cut in the dark in his fight, handed over to them at the end: monster.gd cut_lights)
			var mine := up * (1.0 - _e(OVER - 0.35, OVER - 0.02, t))
			_spot(on_him("chest"), 78.0, 0.95 * mine)
			_spot(on_him("head"), 62.0, 0.97 * mine)
			_spot(rune, 44.0 + 30.0 * flash, 0.9 * mine)
			if t < PUTS + 0.4:
				_spot(on_him("great"), 44.0, 0.8 * mine)
			if t > OVER - 0.4:
				# (his first blow no sooner than `breath` after it: his fight would else begin one in its first frame)
				m._cd = maxf(float(m._cd), float(ENTRANCE["breath"]))
				m._anim_t = 0.0
				# (his fight's own picture, not seen yet, giving its light already)
				m._sprite.visible = true
				m._sprite.modulate.a = 0.0
				m._lights.modulate.a = _e(OVER - 0.4, OVER - 0.02, t)

	func _doors(t: float) -> void:
		var hot := 0.0
		for i in hall["doors"].size():
			var d = hall["doors"][i]
			var s: float = t - float(_strikes[i]) if t >= 0.0 else -9.0
			d.swing(s)
			# (EYES: one pair after another, from the far end to the hero's)
			var from: float = DARK + 0.1 + 0.4 * i / float(hall["doors"].size())
			d.eyes = _e(from, from + 0.1, t) * (1.0 - _e(OVER - 0.7, OVER - 0.1, t))
			d.again()
			var a := 0.75 if s < 0.0 else 0.6 + 0.4 * maxf(0.0, 1.0 - s / 0.7)
			a *= 1.0 - 0.45 * _e(DARK, DARK + 0.3, t)
			_spot(d.position + Vector2(0, -26), 50.0 + 42.0 * (maxf(0.0, 1.0 - s / 0.7) if s >= 0.0 else 0.0), a * (1.0 - _e(OVER - 0.6, OVER, t)))
			if s >= 0.0 and not _heard.has(i):
				_heard[i] = true
				_door_heard(i, d)

	const CLANGS := ["f3_bars", "gate_fall", "portcullis"]
	func _door_heard(i: int, d) -> void:
		var n := _heard.size()
		var sfx = m.mgr.sfx
		# (louder and higher as they come nearer)
		sfx.play(CLANGS[n % 3], lerpf(-7.0, 1.0, n / float(hall["doors"].size())))
		if sfx.last_player != null:
			sfx.last_player.pitch_scale = lerpf(0.85, 1.12, n / float(hall["doors"].size()))
		m.mgr.hero.kick(1.2 + 2.0 * n / float(hall["doors"].size()))
		# (the torch by it ducks)
		for q in hall["torches"]:
			if is_instance_valid(q) and (q.get_meta("at", q.position) as Vector2).distance_to(d.position) < 190.0:
				q.modulate = Color(0.45, 0.3, 0.3)
				var tw: Tween = q.create_tween()
				tw.tween_interval(0.09)
				tw.tween_property(q, "modulate", Color.WHITE, 0.22)

	## THE DARK after the last blow: the hall goes down round the hero's own light; one shaft on the empty keyhole.
	func _dark(t: float) -> void:
		var k := (0.3 * _e(GATE + 0.08, GATE + 0.5, t) + 0.7 * _e(DARK, DARK + 0.25, t)) * (1.0 - _e(RISES, RISES + 0.35, t) * 0.55) * (1.0 - _e(PUTS + 0.2, OVER - 0.05, t))
		if t > GATE and _dim == null:
			_dim = ColorRect.new()
			_dim.size = Vector2(4000, 3000)
			_dim.position = Iso.to_screen(mark.x, mark.y) - _dim.size / 2.0
			_dim.z_index = 50
			_dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
			look.stands.add_child(_dim)
			_shaft = Node2D.new()
			_shaft.z_index = 51
			_shaft.material = Glow.added()
			_shaft.position = hall["lock"].position
			_shaft.draw.connect(_draw_shaft)
			look.stands.add_child(_shaft)
		if _dim != null:
			_dim.color = Color(0.008, 0.006, 0.02, 0.72 * k)
			_shaft.modulate.a = _e(DARK + 0.1, DARK + 0.4, t) * (1.0 - _e(RISES, RISES + 0.4, t))
			_shaft.visible = _shaft.modulate.a > 0.01
			if _shaft.visible:
				_spot(_shaft.position, 46.0, 0.9 * _shaft.modulate.a)
		for n in ["_glow_root"]:
			var g = look.get(n)
			if g is CanvasItem:
				g.modulate.a = 1.0 - 0.6 * k

	func _draw_shaft() -> void:
		# (it comes in where all his hall's light does: by the great hole in the vault over the far left wall, prison_anew.gd `beams`; a light with sides, in two steps)
		var from := Vector2(-396, -356)
		var P = m.mgr.main.get("prison_anew") if m.mgr.main != null else null
		var most := 0.0
		for b in (P.head["more"].get("beams", []) if P != null else []):
			if float(b[3]) > most and Iso.to_world(_shaft.position).distance_to(Vector2(b[0], b[1])) < 24.0:
				most = float(b[3])
				from = Iso.to_screen(b[0], b[1]) - Vector2(0, float(b[2]) * 39.2) - _shaft.position
		for q in [[1.0, 0.1], [0.55, 0.13]]:
			var a := Vector2(-44, 22) * float(q[0])
			var c := Vector2(-30, 3) * float(q[0])
			_shaft.draw_colored_polygon(PackedVector2Array([from + a, from - a, -c, c]), Color(0.42, 0.5, 0.75, q[1]))
		_shaft.draw_texture_rect(Glow.tex(), Rect2(-60, -32, 120, 64), false, Color(0.5, 0.58, 0.85, 0.6))

	## A STEP OF HIS in the dark, the `n`th of three: the floor jumps, dust, the small keys on his ring.
	func step(n: int) -> void:
		_steps = n + 1
		var at := _dark_at(n)
		var h = m.mgr.hero
		h.kick(3.0 + 1.5 * n)
		var sfx = m.mgr.sfx
		sfx.play("slam", -11.0 + 4.0 * n)
		if sfx.last_player != null:
			sfx.last_player.pitch_scale = 0.62
		sfx.play("f3_chains", -18.0 + 3.0 * n)
		_puffs.append([Iso.to_screen(at.x, at.y), float(STEPS[n])])

	func _dark_at(n: int) -> Vector2:
		var a: Vector2 = comes if comes != Vector2.INF else hall["at"] + (stand - hall["at"]) * 0.32
		return a.lerp(stand, clampf((n + 1) / 3.0, 0.0, 1.0))

	## Two eyes in the dark, higher than all the others, a step nearer and a step nearer; and his own in his own face from then on.
	func _draw_eyes() -> void:
		if not is_instance_valid(m) or m.cine == null or not is_instance_valid(m.cine) or m.cine.waiting:
			return
		var t: float = m.cine.t
		var at: Array = []
		var a := 1.0
		if t >= CLOSE and t < HALL:
			at = pic_now()["eyes"].map(func(e): return him.position + Vector2(e[0], e[1]))
			a = 0.8
		elif t >= LIFTS and t < DARK + 0.38:
			# (THEY FIND THE HERO, far down the hall: a flare as they do; and they are the last of him to go)
			at = _looks
			a = _e(LIFTS + 0.16, LIFTS + 0.3, t) * (1.0 - _e(DARK + 0.3, DARK + 0.38, t))
			var r := 15.0 + 16.0 * maxf(0.0, 1.0 - absf(t - LIFTS - 0.36) / 0.2)
			if at.size() > 1 and a > 0.0:
				var mid: Vector2 = (at[0] + at[1]) / 2.0
				_eyes.draw_texture_rect(Glow.tex(), Rect2(mid - Vector2(r * 1.5, r), Vector2(r * 3.0, r * 2.0)), false, Color(1.0, 0.08, 0.28, 0.55 * a))
		elif t >= STEPS[0] - 0.34 and t < RISES:
			var n := 0
			while n < 3 and t >= float(STEPS[n]):
				n += 1
			# (between two steps he comes on: up over his foot, down with his weight at each)
			var from := _dark_at(n - 1) if n > 0 else _dark_at(-1)
			var w := from
			var lift := 0.0
			if n < 3:
				var since: float = float(STEPS[n]) - 0.38
				var k := clampf((t - since) / 0.38, 0.0, 1.0)
				w = from.lerp(_dark_at(n), k * k * (3.0 - 2.0 * k))
				lift = 7.0 * sin(PI * k)
			var p := Iso.to_screen(w.x, w.y) + Vector2(0, -104.0 - lift)
			at = [p + Vector2(-7, 0), p + Vector2(7, 0)]
			a = _e(STEPS[0] - 0.34, STEPS[0] - 0.1, t)
			# (the dust his foot throws out, in what light his eyes give)
			for q in _puffs:
				for i in 26:
					var u: float = (t - float(q[1])) / (0.4 + 0.25 * absf(sin(i * 3.7)))
					if u <= 0.0 or u >= 1.0:
						continue
					var w2 := i * TAU / 22.0
					var big := 7.0 + 15.0 * u * absf(sin(i * 5.3))
					var o: Vector2 = q[0] + Vector2(cos(w2) * 2.0, sin(w2)) * (4.0 + (12.0 + 26.0 * absf(sin(i * 9.1))) * sqrt(u)) + Vector2(0, -16.0 * u * (1.0 - u))
					_eyes.draw_rect(Rect2(o.snapped(Vector2(2, 2)), Vector2(big, big * 0.7).snapped(Vector2(2, 2))), Color(0.34, 0.2, 0.25, 0.3 * (1.0 - u)))
			_eyes.draw_texture_rect(Glow.tex(), Rect2(p - Vector2(44, 34), Vector2(88, 68)), false, Color(0.75, 0.05, 0.18, 0.4 * a))
			for e: Vector2 in at:
				var s := signf(e.x - p.x)
				for i in 4:
					_eyes.draw_rect(Rect2((e + Vector2(s * (i - 1.5) * 2.0, -absf(i) * 0.9)).snapped(Vector2(1, 1)), Vector2(2, 4)), Color(1.0, 0.16, 0.3, a))
				_eyes.draw_rect(Rect2(e - Vector2(1, 0), Vector2(2, 2)), Color(1.0, 0.86, 0.8, a))
			return
		elif t >= RISES:
			at = pic_now()["eyes"].map(func(e): return him.position + Vector2(e[0], e[1]))
			a = (1.0 - _e(PUTS + 0.3, OVER - 0.1, t))
		for e: Vector2 in at:
			_eyes.draw_texture_rect(Glow.tex(), Rect2(e - Vector2(9, 9), Vector2(18, 18)), false, Color(1.0, 0.1, 0.35, 0.75 * a))
			_eyes.draw_rect(Rect2((e - Vector2(1, 1)).floor(), Vector2(3, 2)), Color(1.0, 0.18, 0.44, a))
			_eyes.draw_rect(Rect2(e.floor(), Vector2(1, 1)), Color(1.0, 0.88, 0.91, a))

	func _let(name: String) -> void:
		_tex.erase(name)

	## The scene over, or cut short: his fight's own picture given back, the hall shut, everything that was only the scene's gone.
	func _give_back() -> void:
		if _gone:
			return
		_gone = true
		if load("res://scripts/boss_cine.gd").SWEEP_LOG:
			print("WARDENSCENE its pictures held %.1f MB at the most, let go of now" % _most)
		if is_instance_valid(m):
			m._sprite.modulate.a = 1.0
			m._lights.modulate.a = 1.0
			if not m.dead:
				m._sprite.visible = true
				if m.world.distance_to(stand) > 0.01:
					m.world = stand
					m._place()
				# (what his fight has begun by now is left as it is: only one cut off in the middle is set to his stand)
				if m.cine != null:
					m._set_list("idle", true)
				m._show()
			for k in ["warden_scene", "cine_unseen"]:
				if m.has_meta(k):
					m.remove_meta(k)
		_clear()

	func _clear() -> void:
		for d in hall["doors"]:
			if is_instance_valid(d):
				d.swing(9.0)
				d.gold = 0.0
				d.eyes = 0.0
				d.again()
		var lock = hall["lock"]
		if is_instance_valid(lock):
			lock.hot = 0.0
			lock.again(null)
		for n in [him, _eyes, _joints, _dim, _shaft, _fall]:
			if n != null and is_instance_valid(n):
				n.queue_free()
		if is_instance_valid(look):
			for n in ["_glow_root"]:
				var g = look.get(n)
				if g is CanvasItem:
					g.modulate.a = 1.0
		_tex = {}
