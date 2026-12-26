## HIS END ON THE FROZEN LAKE (act1/wolf_hunt.gd died), about five seconds, all of it in the open. THE LAST BLOW THROWS HIM: struck in his leap he comes down short, struck as he slides he
## slides out; off the hero he goes, backward over the ice, his claws out, to where one sees both of them. He stands, his head up, his sides heaving, and looks at the hero. Then the wind gets
## up, for the only time in the fight: from his tail to his head he goes off in rags, and the mist with him, off the whole lake. Two eyes hang there a breath longer. The one goes out; then the
## other. The lake lies clear under the moon.
##   His pictures: src/art/mist_wolf_hunt.ts, `heave` and `goes` (four sides: whichever way he stood, he turns to one of them, a step at a time).
extends Node

const Iso := preload("res://scripts/iso.gd")
const TURN := 0.065
const STANDS := 0.95
## (his pictures of it: with this one his head is gone too, all at once: two eyes only, snow/wolf_eyes.gd)
const GOES := {"fps": 20.0, "two": 31}
const HANGS := 0.95
const LAST := 0.42
const AFTER := 1.3
## Where he stands best, from the hero (screen dots): beside him and a little up the picture, his face to him and to us; or right beside him. How long the last blow throws him at most.
const BESIDE := [Vector2(108, -40), Vector2(124, -6)]
const THROWN := 0.5

var m
var ground
var hero
## What he was at as he fell: {ph, pt, list, lift, from, to}.
var was := {}
var t := 0.0
## (what of it is on now: lands, thrown, turns, stands, goes, hangs, last, clear; since when)
var at := "lands"
var since := 0.0
var _face := Vector2(1, 0)
var _goal := Vector2.ZERO
var _turns := 0.0
var _rags = null
var _owed := 0.0
var _eyes = null
var _eye_at := Vector2(0, -80)


func _ready() -> void:
	var W = m.h2
	m._set_list("idle", true)
	_goal = _place_of(W)
	var d := Iso.to_screen(hero.world.x - _goal.x, hero.world.y - _goal.y)
	# (toward him, of the four sides that he is seen from as he goes: down the picture if the hero is below him, else along it)
	if d.y > absf(d.x) * 0.30:
		_face = Vector2(1, 0) if d.x >= 0.0 else Vector2(0, 1)
	else:
		_face = Vector2(1, -1).normalized() if d.x >= 0.0 else Vector2(-1, 1).normalized()
	W.held = {"list": was["list"], "i": was["i"]}
	# (the ice he called down goes with him: what still stands of it sinks in on itself, before the wind gets up)
	if ground.lake.ice != null:
		for b in ground.lake.ice.blocks:
			if is_instance_valid(b):
				b.stays = minf(b.stays, b.t + randf_range(0.2, 1.0))
	if not str(was["ph"]) in ["pounce", "up", "down", "skid", "fall"]:
		_landed(W)


## Where he comes to stand: where he is, if one sees both of them there; else beside the hero, on the nearer side, if it is free.
func _place_of(W) -> Vector2:
	var s := Iso.to_screen(m.world.x - hero.world.x, m.world.y - hero.world.y)
	if absf(s.x) >= 84.0 and s.y <= 6.0 or s.y <= -80.0:
		return m.world
	var side := 1.0 if s.x >= 0.0 else -1.0
	for k in [side, -side]:
		for q in BESIDE:
			var p: Vector2 = hero.world + Iso.to_world(Vector2(q.x * k, q.y))
			if W.ok(m, p, 0.45) and W.ok(m, m.world.lerp(p, 0.5), 0.45):
				return p
	return m.world


## The last blow throws him there: fast at first, slower and slower.
func _slides(W, dt: float) -> void:
	var d: Vector2 = _goal - m.world
	if d.length() > 0.02:
		W._go_on(m, d.normalized(), minf(d.length(), clampf(d.length() * 6.5, 0.6, 9.5) * dt))


func _to(what: String) -> void:
	at = what
	since = 0.0


func _process(dt: float) -> void:
	if not is_instance_valid(ground) or not is_instance_valid(hero) or not is_instance_valid(m):
		queue_free()
		return
	t += dt
	since += dt
	ground.fresh()
	var W = m.h2
	match at:
		"lands":
			_lands(W, dt)
		"thrown":
			_slides(W, dt)
			# (backward, all four paws dug in, his face to the hero)
			W.held = {"list": "round", "i": clampi(13 + floori(since * 14.0), 13, 19)}
			if since >= THROWN or m.world.distance_to(_goal) < 0.12:
				m.face = -m.face
				_to("turns")
		"turns":
			_turning(W, dt)
		"stands":
			W.held = {"list": "heave", "i": posmod(floori(since * 12.0), 12)}
			if since >= STANDS:
				_to("goes")
				_wind()
		"goes":
			var i := floori(since * float(GOES["fps"]))
			W.held = {"list": "goes", "i": mini(i, GOES["two"])}
			_blows(dt, clampf(since / 1.55, 0.0, 1.0))
			if since >= 0.9 and since - dt < 0.9:
				ground.lake.sound("wolfn_shred", 0.0)
			# (where his nearer eye is, while he still has one)
			var ls: Array = m._lit_f.get("lights", []) if m._sprite != null else []
			if not ls.is_empty() and i < int(GOES["two"]):
				_eye_at = m._sprite.position + Vector2(float(ls[0]["dx"]), float(ls[0]["dy"])) * 2.0 * float(m.look)
			if i >= int(GOES["two"]):
				_to("hangs")
				_head_goes()
				# (they hang there side by side, and look at him)
				_eyes = load("res://scripts/snow/wolf_eyes.gd").new()
				ground.lake.stands.add_child(_eyes)
				_eyes.open = 1.0
				_eyes.at(m.world, _face, -_eye_at.y)
				_eyes.position.x = roundf(m.position.x + _eye_at.x)
				_eyes.flare = 0.35
				W.held = {"hide": true}
		"hangs":
			if since >= HANGS:
				_to("last")
		"last":
			if is_instance_valid(_eyes):
				_eyes.left = maxf(0.0, 1.0 - since / 0.12)
			if since >= LAST:
				_to("clear")
				if is_instance_valid(_eyes):
					_eyes.shut(0.14)
		"clear":
			if ground.lake.ice != null:
				ground.lake.ice.wind = maxf(1.0, ground.lake.ice.wind - dt * 2.2)
			if since > AFTER:
				queue_free()
				return
	if at in ["lands", "thrown", "turns", "stands"]:
		for x in [1.05, 0.0, -1.0]:
			ground.part(m.world + m.face * x, 0.78, 0.96)
	_colours()
	_look()


## Out of the air he comes down short of him; sliding, or on his side, he does that to its end, a little quicker, and is on his feet.
func _lands(W, dt: float) -> void:
	var pt: float = float(was["pt"]) + since * (1.0 if was["ph"] in ["pounce", "up", "down"] else 1.7)
	match str(was["ph"]):
		"pounce":
			var F: float = W.POUNCE["flies"]
			W.held = {"list": "pounce", "i": floori(pt * 30.0)}
			W.fallen = float(was["lift"]) * (1.0 - clampf(since / maxf(0.05, F - float(was["pt"])), 0.0, 1.0))
			if pt < F:
				# (stopped in the air, and thrown back)
				_slides(W, dt)
			elif pt > F + 0.10:
				_landed(W)
		"up", "down":
			W.held = {"list": "bound", "i": clampi(floori(pt * 30.0), 0, 14)}
			W.fallen = maxf(0.0, W.fallen - dt * 110.0) if since > dt else float(was["lift"])
			if pt > 0.5 and W.fallen <= 0.0:
				_landed(W)
		"skid":
			W.held = {"list": was["list"], "i": floori(pt * 20.0)}
			_slides(W, dt)
			if pt >= float(W.SKID["long"]):
				m.face = W.faced_after(m, was["list"], was["way"])
				_landed(W)
		"fall":
			W.held = {"list": "fall", "i": floori(pt * 20.0)}
			_slides(W, dt)
			if pt >= float(W.FALL["long"]):
				m.face = W.faced_after(m, "fall", m.face)
				_landed(W)
		_:
			_landed(W)


func _landed(W) -> void:
	W.fallen = 0.0
	if m.world.distance_to(_goal) < 0.5:
		_to("turns")
		return
	m.face = (_goal - m.world).normalized()
	W.held = {"list": "round", "i": 13}
	if ground.lake.ice != null:
		ground.lake.ice.kick_up(m.world, m.face, 10, 0.9, ground.lake.snowy(m.world))
	_to("thrown")


## A step at a time round to the hero, by the shorter way.
func _turning(W, dt: float) -> void:
	_turns += dt
	while _turns >= TURN:
		_turns -= TURN
		var a: float = m.face.angle_to(_face)
		if absf(a) < 0.05:
			_to("stands")
			W.held = {"list": "heave", "i": 0}
			return
		m.face = m.face.rotated(clampf(a, -PI / 4.0, PI / 4.0)).normalized()
	W.held = {"list": "stalkL" if m.face.angle_to(_face) < 0.0 else "stalkR", "i": 4}


## THE WIND, for the only time: into his face, and past him; the mist is torn off the lake by it, bank after bank, the near ones first.
func _wind() -> void:
	var way := -Iso.to_screen(m.face.x, m.face.y).normalized()
	way = Vector2(way.x, way.y * 0.5).normalized()
	var L = ground.lake
	L.sound("wolfn_wind", -3.0)
	if L.ice != null:
		L.ice.wind = 6.0
		L.ice.wind_way = way
	for b in ground.banks:
		var off: float = b.at.distance_to(m.world)
		b.blown_off(Iso.to_world(way).normalized(), 0.10 * off)


## Rags of him, long ones, let go where he is just being taken from tail to head, fly off across the lake.
func _blows(dt: float, u: float) -> void:
	var L = ground.lake
	if L.ice == null or u >= 1.0:
		return
	if _rags == null or not is_instance_valid(_rags):
		_rags = L.ice.rags_at(m.position)
		_rags.drag = -0.35
		_rags.keep = true
	_owed += dt * 26.0
	var f := Iso.to_screen(m.face.x, m.face.y).normalized()
	var way: Vector2 = L.ice.wind_way
	while _owed >= 1.0:
		_owed -= 1.0
		var along := lerpf(-104.0, 74.0, u) + randf_range(-26.0, 14.0)
		_rags.add(f * along, randf_range(34.0, 104.0) if along < 40.0 else randf_range(60.0, 100.0), way * randf_range(210.0, 420.0), randf_range(-16.0, 44.0), randf_range(24.0, 60.0), randf_range(6.0, 13.0), _rags.t + randf() * 0.04, randf_range(0.8, 1.6))


## HIS HEAD GOES LAST, IN ONE GUST: torn off to rags of his dark hair where it was, and the mist that streamed off him after it.
func _head_goes() -> void:
	if _rags == null or not is_instance_valid(_rags):
		return
	var way: Vector2 = ground.lake.ice.wind_way
	for k in 15:
		var off := Vector2(randf_range(-24.0, 20.0), 0.0)
		_rags.add(Vector2(_eye_at.x, 0) + off, -_eye_at.y + randf_range(-16.0, 20.0), way * randf_range(170.0, 460.0), randf_range(-10.0, 50.0), randf_range(18.0, 42.0), randf_range(8.0, 15.0), _rags.t - 0.06 + randf() * 0.05, randf_range(0.45, 0.95), k % 3 != 0)
	for k in 9:
		_rags.add(Vector2(_eye_at.x, 0) + way * randf_range(30.0, 120.0), -_eye_at.y + randf_range(-20.0, 18.0), way * randf_range(240.0, 420.0), randf_range(-10.0, 34.0), randf_range(34.0, 66.0), randf_range(8.0, 14.0), _rags.t - 0.12, randf_range(0.6, 1.2))
	_rags.keep = false


## He keeps the colours his page has, in the place's night.
func _colours() -> void:
	if m._sprite == null:
		return
	var c: Color = m._sprite.modulate
	m.modulate = Color(lerpf(1.0, 1.0 / maxf(0.3, c.r), 0.85), lerpf(1.0, 1.0 / maxf(0.3, c.g), 0.85), lerpf(1.0, 1.0 / maxf(0.3, c.b), 0.85), 1.0)


## The two of them, near; then his eyes; then the lake.
func _look() -> void:
	if not hero.alive:
		return
	var p: Vector2 = m.position + Vector2(0, -52) - hero.position
	if at in ["last", "clear"]:
		hero.look_zoom_want = 1.0
		hero.look_pace = 0.8
		hero.look_want = Vector2(0, -44) if at == "clear" else p * 0.5
		return
	var see: Vector2 = hero.get_viewport_rect().size
	var need := maxf((absf(p.x) + 200.0) * 2.0 / see.x, (absf(p.y) + 120.0) * 2.0 / see.y)
	hero.look_zoom_want = clampf(1.0 / maxf(0.01, need * 0.8), 0.95, 1.45)
	hero.look_pace = 1.9
	hero.look_want = p * 0.5
