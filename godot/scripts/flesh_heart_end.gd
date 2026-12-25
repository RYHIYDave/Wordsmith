## THE FLESHMANCER'S END in his last act, as his drawn page has it, each thing after the other: the beat that does not come, and a second of nothing; the
## ribs crack at their roots and fall, one after another, and break the floor; the vessels go grey from the outside in; the heart drops, and lies; and his own
## dead come for him: he holds on to his staff and is drawn down past it, one hand the last of him. Its fire burns a little longer, and goes out.
## Its moments are its painter's (src/art/fleshmancer_end.ts END). Begun by flesh_fight_rules.gd died; it draws with flesh_heart_fx.gd what is left.
extends Node

const Iso := preload("res://scripts/iso.gd")
const HeartFx := preload("res://scripts/flesh_heart_fx.gd")
## (when each rib gives, and how long it falls)
const GIVES := [1.42, 1.6, 2.02, 1.82, 2.42, 2.22, 1.3, 1.5, 1.2, 1.36, 99.0, 99.0, 99.0, 99.0]
const FALLS := 0.46
const SHUDDER := 0.14
## (heard: his last hand slipping, twice; the first picture in which the fire on his staff is smaller)
const SLIPS := [4.6, 4.8]
const FIRE_SINKS := 5.33
## (no two of them fall the same way round)
const YAW := [0.34, 0.12, -0.42, 0.3, 0.5, -0.36, -0.3, 0.5, 0.4, -0.2, 0.0, 0.0, 0.0, 0.0]

var ai
var fx
var m
var at := Vector2.ZERO
var t := 0.0
var high := 0.0
var from := Vector2.ZERO
var to := Vector2.ZERO
var E: Dictionary
var _done := {}
var _cracks := 0
var _downs := 0
var _way: Array = []
var _yaw: Array = []
## (the rib that was biting as he fell: which, where, how far)
var _bit := {}
var _staff: Sprite2D = null


func begin(rules, who) -> void:
	ai = rules
	fx = rules.fx
	m = who
	at = m.world
	E = HeartFx._heart["end"]
	high = ai.heart_at.z
	from = Vector2(ai.heart_at.x, ai.heart_at.y)
	to = from
	if not ai.bite.is_empty():
		_bit = {"i": ai.bite["i"], "to": ai.bite["to"], "down": ai.bite["down"]}
	# (its last string swings it aside, off the spine, clear of him and of his staff: there it falls)
	var far := -1.0
	for q in [Vector2(-2.0, -0.3), Vector2(2.1, -0.2), Vector2(-2.0, 1.0), Vector2(2.1, 1.1), Vector2(-1.9, -1.4)]:
		var p: Vector2 = from + HeartFx.on_floor(q)
		var d: float = minf(p.distance_to(at), 3.0) - 0.1 * absf(q.y)
		if ai._open(p, 0.4) and d > far:
			far = d
			to = p
	# (each rib falls the way that leaves him, his staff and the heart's place freest: toward the eye or from it, turned a little or more)
	for i in HeartFx.FEET.size():
		var foot: Vector2 = fx.root(i)
		var inward: Vector2 = fx.RIGHT * (-signf(HeartFx.FEET[i].x))
		var best := -1.0
		_way.append(1.0)
		_yaw.append(YAW[i])
		for s in [1.0, -1.0]:
			for y in [YAW[i], -YAW[i], YAW[i] + 0.55, YAW[i] - 0.55, 0.95, -0.95]:
				var free := 9.0
				for q in fx._stands(i):
					var o := Vector2(q.x, s * q.z).rotated(y)
					var w: Vector2 = foot + (inward * o.x - fx.UP * o.y) / fx.T3
					free = minf(free, minf(w.distance_to(at), w.distance_to(at + Vector2(0.0, 0.5))))
					free = minf(free, w.distance_to(to) + 0.5)
				free = minf(free, 1.7) - 0.15 * absf(y - YAW[i])
				if free > best:
					best = free
					_way[i] = s
					_yaw[i] = y
	m.modulate.a = 0.0


func _once(what: String, when: float) -> bool:
	if t < when or _done.has(what):
		return false
	_done[what] = true
	return true


func _process(dt: float) -> void:
	t += dt
	if not is_instance_valid(fx):
		queue_free()
		return
	var there := is_instance_valid(m)
	if there:
		m.modulate.a = 0.0
		ai.soften(m.mgr.sfx, ai.STEAD_END)
	var hero = ai.hero_ if is_instance_valid(ai.hero_) else null
	fx.begin(dt)
	fx.lights.clear()
	fx.beat = -1.0
	fx.lump = Vector2(-1, 0)
	fx.grown = 1.0
	var gone: float = ai.smooth((t - 7.6) / 1.0)
	# --- the light: it stands full, and waits; then there is only his skull's
	var live: float = 1.0 - ai.smooth((t - float(E["still"]) + 0.1) / 0.45)
	fx.glows = 0.62 * live
	fx.heart_scr = fx.scr(Vector3(from.x, from.y, high + HeartFx.MID))
	fx.light_at = from
	fx.alive = lerpf(1.25, -0.25, clampf((t - 1.2) / 1.7, 0.0, 1.0))
	fx.dim = lerpf(1.0, 0.5, ai.smooth((t - 1.6) / 1.2) * (1.0 - ai.smooth((t - 6.2) / 0.8)))
	fx.foots = clampf(1.0 - (t - 1.2) / 1.4, 0.0, 1.0)
	fx.dark_to = 1.0 if t < 6.2 else 0.0
	var i := mini(int(t * float(E["fps"])), E["step"].size() - 1)
	var fire := clampf((float(E["out"]) - t) / 0.4, 0.0, 1.0)
	if fire > 0.0 and t > 0.8:
		var k: float = ai.smooth((t - 0.8) / 0.7)
		fx.lights.append({"at": at, "r": 330.0, "col": Color("ff5a78"), "k": (1.35 + 0.12 * sin(t * 9.0) + 0.08 * sin(t * 23.0)) * k * fire})
	# --- him
	var k0 := int(E["step"][i])
	_staff = fx.set_up("end", "end", k0, at, 0.0, 0.05)
	# (his last hand slips, and slips again; the fire sinks, and is out)
	if there:
		if _once("slip1", SLIPS[0]):
			ai.snd("slips", 1)
		if _once("slip2", SLIPS[1]):
			ai.snd("slips", 2)
		if _once("sinks", FIRE_SINKS):
			ai.snd("fire_out")
	# --- the ribs, one after another
	for r in HeartFx.FEET.size():
		_rib(r, t - float(GIVES[r]), gone, hero)
	# (his end is seen, wherever he dies: what stands before him, a foot's stones, a stump, a rib, is hardly there)
	var me: Vector2 = fx.scr(Vector3(at.x, at.y, 34.0))
	for r in HeartFx.FEET.size():
		var foot: Vector2 = fx.root(r)
		if foot.x + foot.y > at.x + at.y - 0.6 and absf(fx.scr(Vector3(foot.x, foot.y, 0.0)).x - me.x) < 86.0 and foot.distance_to(at) < 3.4:
			for k in ["far%d", "near%d", "rib%d", "ribb%d"]:
				var o = fx._all.get(k % r)
				if o != null and is_instance_valid(o):
					o.modulate.a = minf(o.modulate.a, lerpf(1.0, 0.22, clampf((t - 0.4) / 0.6, 0.0, 1.0)) * (1.0 - gone))
	# --- the heart
	_heart(gone, hero)
	if gone > 0.0 and fx.net != null:
		fx.net.modulate.a = 1.0 - gone
	var spots: Array = [[at, 44.0, 190.0, 0.55 + 0.45 * fire]]
	if hero != null:
		spots.append([hero.world, 30.0, 150.0, 1.0])
	fx.shut_out(spots)
	fx.end(dt)
	if t > 8.7:
		# (his staff stands, as long as the hall does)
		var s: Sprite2D = _staff.duplicate()
		_staff.get_parent().add_child(s)
		if there:
			m.tree_exiting.connect(func() -> void:
				if is_instance_valid(s):
					s.queue_free())
		fx.over()
		queue_free()


func _heart(gone: float, hero) -> void:
	var drop: float = float(E["heart"])
	var u := maxf(0.0, t - drop)
	var z := high - 340.0 * u * u
	var p := from
	if z > 0.0:
		p = from.lerp(to, clampf(u / 0.42, 0.0, 1.0))
		fx.set_up("heart", "still", 0 if t < float(E["still"]) - 0.05 else 1, p, z, 0.1)
	else:
		if _once("lands", 0.0):
			ai.snd("heart_down")
			if hero != null:
				hero.kick(6.0)
			fx.puff(to, 1.1, 11)
		var s: float = t - drop - sqrt(high / 340.0)
		fx.set_up("heart", "lies", 0 if s < 0.09 else (1 if s < 0.2 else 2), to, 0.0 if s > 0.2 or s < 0.09 else 3.0, 0.1, Color(1, 1, 1, 1.0 - gone))
	# (what it hung by tears, one after another; the last swings it aside)
	for n in HeartFx.HANGS.size():
		var q: Array = HeartFx.HANGS[n]
		var r := int(q[0])
		if t < minf(drop - 0.42 + n * 0.1, float(GIVES[r]) + SHUDDER):
			fx.sinew("hang%d" % r, fx.on_rib(r, float(q[1])), Vector3(from.x, from.y, high + float(q[3])) + HeartFx.aside(float(q[2])), float(q[4]), float(q[5]), 0.0, clampf(t - 1.2, 0.0, 1.0) * 0.7)


func _rib(r: int, u: float, gone: float, hero) -> void:
	var foot: Vector2 = fx.root(r)
	var col := Color(1, 1, 1, 1.0 - gone)
	if gone < 1.0:
		fx.stones(r, 1.0, u > SHUDDER + 0.12)
		for k in ["far%d" % r, "near%d" % r]:
			fx._all[k].modulate = col
	if u < 0.0:
		# (one that was biting lets go, and stands up again before it falls)
		var let_go: float = float(_bit["down"]) * (1.0 - ai.smooth(t / 0.7)) if not _bit.is_empty() and int(_bit["i"]) == r else 0.0
		if let_go > 0.002:
			fx.rib(r, 1.0, _bit["to"], let_go)
		else:
			fx.rib(r, 1.0)
		for k in ["far%d" % r, "near%d" % r]:
			fx._all[k].modulate = col
		if r >= 10:
			# (the stumps stay, and go grey)
			fx._all["rib%d" % r].material.set_shader_parameter("grey", 0.55 * clampf((t - 1.2) / 1.4, 0.0, 1.0))
			fx._all["rib%d" % r].modulate = col
		return
	if _once("crack%d" % r, 0.0):
		# (heard: the first of them, and every other of the great ones; a crack each and a thud each of all ten is a rattle)
		if r in [8, 0, 2, 4]:
			_cracks = _cracks % 3 + 1
			ai.snd("rib_cracks", _cracks)
		fx.puff(foot, 0.5, 5)
	var inward: Vector2 = fx.RIGHT * (-signf(HeartFx.FEET[r].x))
	var near: Vector2 = -fx.UP
	var s: float = _way[r]
	var f := clampf((u - SHUDDER) / FALLS, 0.0, 1.0)
	var an := PI / 2.0 * (f * f * (0.55 + 0.45 * f)) + (0.05 * sin(u * 90.0) if u < SHUDDER else 0.0)
	if f >= 1.0 and _once("down%d" % r, 0.0):
		if r in [1, 3, 5]:
			_downs = _downs % 3 + 1
			ai.snd("rib_down", _downs)
		if hero != null:
			hero.kick(5.0)
		fx.puff(foot + inward * 1.0 + near * _way[r] * 3.3, 1.0, 9)
		fx.puff(foot + near * _way[r] * 1.6, 0.7, 6)
	var since := u - SHUDDER - FALLS
	var P: Array = []
	for q in fx._stands(r):
		var w: float = q.y * fx.T3
		var z: float = maxf(q.z, -8.0)
		P.append(Vector3(q.x, w * cos(an) + s * z * sin(an), z * cos(an) - s * w * sin(an)))
	var grey := 0.8 * clampf((t - 1.2) / 1.4, 0.0, 1.0)
	var down := lerpf(1.0, 0.66, ai.smooth((u - 0.3) / 1.0) * (1.0 - ai.smooth((t - 6.2) / 0.8)))
	col = Color(down, down, down * 1.04, col.a)
	# (it strikes, and is in two: the piece with the point leaps and turns, and lies)
	for half in ([0] if since < 0.0 else [1, 2]):
		var C: Array = []
		var turn: float = 0.0 if half < 2 else 0.2 * s * (1.0 if r % 2 == 0 else -1.0) * ai.smooth(since / 0.22)
		var hop: float = 0.0 if half == 0 else (absf(sin(clampf(since / 0.3, 0.0, 1.0) * PI)) * (15.0 if half == 2 else 5.0))
		var mid: Vector3 = P[4]
		for q in P:
			var x: float = q.x
			var y: float = q.y
			if half == 2:
				var a := (Vector2(x, y) - Vector2(mid.x, mid.y)).rotated(turn) + Vector2(mid.x, mid.y) + Vector2(9.0, 7.0 * s) * clampf(since / 0.2, 0.0, 1.0)
				x = a.x
				y = a.y
			var o := Vector2(x, y).rotated(_yaw[r] * f)
			var w: Vector2 = foot + (inward * o.x + near * o.y) / fx.T3
			C.append(Vector3(w.x, w.y, maxf(q.z, 7.0 * f) + hop))
		var line: Array = fx.curve(C, HeartFx.N)
		var key := "rib%d" % r if half < 2 else "ribb%d" % r
		# (lying, it is behind whatever stands: laid by its furthest place)
		var back := foot
		if f > 0.7:
			for q in line:
				if q.x + q.y < back.x + back.y:
					back = Vector2(q.x, q.y)
		fx._lay_rib(key, r, back, line, grey, (0.1 * clampf(f * 2.0 - 1.0, 0.0, 1.0)) if half < 2 else 0.5, 0.485 if half == 1 else 1.0, false)
		fx._all[key].modulate = col
