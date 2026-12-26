## THE GIANT CENTIPEDE, one of a crowd (horde.gd makes it, rabble.gd runs it). Its life, harm and pace are the crowd's; how it goes about it is its own:
##   IT COMES out of the ground between two stones, its head first. IT RUNS on its low rear, its pictures turned by the way it has gone, so that its feet stay where they are set down.
##   ITS BITE: up, higher, a moment's stillness (the warning: 0.53 s), and all of it down, its pincers into the ground; there it sticks, and tears itself out (0.8 s: the opening).
##   CUT DOWN, it does not fly: its front falls, it curls up on its side and lies there whole (horde.gd lies_whole).
##   NO TWO ALIKE: each begins its standing and its running at a moment of its own, falls at a pace of its own, to its left or its right.
extends "res://scripts/rabble.gd"

const Look := preload("res://scripts/junglefolk/centipede_look.gd")
## (it turns after him until it is up; from here on it comes down where it looks)
const TURNS_TILL := 10.0 / 30.0
const BITE_LONG := 40.0 / 30.0
## (he is bitten who is before it: so wide)
const WIDE := 0.5
const COMES_AT := 1.2
const LIES := 1.9
var _mine := randf()
var _gone_by := 0.0
var _bitten := false
var _loose := false
var _reel := 0.0
var _by := ""
var _rate := randf_range(0.92, 1.18)


func _set_list(list: String, again := false) -> void:
	var l := list
	if list == "die" and _mine > 0.5:
		l = "die2"
	var was := _list
	super._set_list(l, again)
	if l == "attack" and again and not dead:
		Look.voice(self, "rear")
	if _list != was and l == "idle":
		_anim_t = _mine * 64.0 / Look.FPS


func _head() -> float:
	return Look.top(self)


func step(dt: float, hero) -> void:
	var was := world
	super.step(dt, hero)
	if not dead and _list == "walk":
		# (by the way it has gone, not by the clock)
		_gone_by += minf(0.4, world.distance_to(was))
		_anim_t = (_gone_by / Look.ROUND + _mine) * Look.STEPS / Look.FPS


# --- it comes ---

func comes(s: Dictionary) -> void:
	super.comes(s)
	_by = "ground" if str(s["how"]) in ["wood", "corn", "hedge", "ground", "scree", "dark"] and art.has("spawn") else ""
	if _by == "":
		return
	# (each at a place of its own about its way in, as far as may be from the others and not under his feet: they are long, and many come by one gate)
	var out: Vector2 = s["out"]
	var others: Array = mgr.list.filter(func(m): return is_instance_valid(m) and m != self and m.rabble and not m.dead and m.world.distance_squared_to(out) < 20.0).map(func(m): return m.world)
	if mgr.hero != null:
		others.append(mgr.hero.world)
	var p := out
	var room_ := -INF
	for k in 14:
		var q: Vector2 = out + Vector2.from_angle(TAU * randf()) * (2.6 * sqrt(randf())) if k > 0 else out
		if k > 0 and mgr.hero != null and q.distance_to(mgr.hero.world) < 3.4:
			continue
		if k > 0 and not (mgr.clear(q.x, q.y, 0.35) and mgr.sees(out, q) and _floor_between(out, q)):
			continue
		var near := 2.2 if mgr.hero == null or q.distance_to(mgr.hero.world) >= 3.4 else -1.0
		for o in others:
			near = minf(near, o.distance_to(q))
		if near > room_ + 0.05:
			room_ = near
			p = q
	way_in = {"how": "out", "from": p, "out": p}
	world = p
	face = (mgr.hero.world - p).normalized() if mgr.hero != null and mgr.hero.world.distance_to(p) > 0.05 else face
	_set_list("spawn", true)
	_t = art.length("spawn") / COMES_AT
	_in_all = _t
	_quick = COMES_AT


func _floor_between(a: Vector2, b: Vector2) -> bool:
	for k in 5:
		var q := a.lerp(b, (k + 1) / 5.0)
		if not mgr.map.passable(floori(q.x), floori(q.y)):
			return false
	return true


func _come_in(dt: float) -> void:
	if _by == "ground" and _t >= _in_all - 0.001:
		_by = "up"
		if visible:
			Look.breaks(self, world - Look.axis(face) * 0.7, 3, 14.0)
			Look.voice(self, "comes")
	super._come_in(dt)


# --- struck ---

func _take(dmg: float, el: String, crit: bool, heavy: bool, front: Array, poison: bool, dot: bool, skill := -1) -> void:
	super._take(dmg, el, crit, heavy, front, poison, dot, skill)
	if not dead and not dot and not poison and state == "chase" and mgr.hero != null:
		_set_list("reel" if (mgr.hero.world - world).dot(face) >= 0.0 else "reel2", true)
		_reel = art.length("reel") * 0.7
		Look.voice(self, "hurt")


# --- its bite ---

func _own(hero, t: float, dist: float, on: Vector2) -> bool:
	match state:
		"windup":
			_bitten = false
			_loose = false
			vel = Vector2.ZERO
			if _anim_t < TURNS_TILL:
				face = on
			if _anim_t >= Look.BITES:
				state = "recover"
				_t = BITE_LONG - _anim_t
				_cd = clampf(float(def["cooldown"]), 1.0, 1.8) * randf_range(0.9, 1.3)
				_comes_down(hero, dist, on)
			return true
		"recover":
			vel = Vector2.ZERO
			_t = BITE_LONG - _anim_t
			if not _loose and _anim_t >= 28.0 / 30.0:
				_loose = true
				Look.breaks(self, Look.jaws(self), 3, 12.0)
				Look.voice(self, "out")
			if _t <= 0.0:
				state = "chase"
			return true
	if _reel > 0.0 and hero.alive:
		_reel -= t
		vel = Vector2.ZERO
		return true
	return _keeps_out(hero, dist, on)


## (at most five of them near him, horde.gd LARGE) Not let in, it goes round him outside, its front up, till one of those falls.
func _keeps_out(hero, dist: float, on: Vector2) -> bool:
	if not hero.alive or runs > 0.0 or horde.holds or not lead.is_empty() or holds_off > 0.0 or horde.lets_near(self):
		return false
	var edge: float = float(horde.LARGE["crawler"]["within"]) + 0.7
	if dist > edge + 1.3:
		return false
	if not seat.is_empty():
		seat["by"] = null
		seat = {}
	var push: Vector2 = horde.push(self)
	var way := Vector2(-on.y, on.x) * goes_round * 0.45 + on * clampf((dist - edge - 0.4) * 1.4, -1.0, 0.6)
	if not _floor_between(world, world + way.normalized() * 0.8):
		goes_round = -goes_round
		way = -on * 0.7 if dist < edge else Vector2.ZERO
	vel = way * speed * slow() + push * 3.0
	if vel.length() > speed * 1.2:
		vel = vel.normalized() * speed * 1.2
	if vel.length() > 0.4:
		face = vel.normalized() if dist > edge else (on if vel.dot(on) > -0.3 else vel.normalized())
		_set_list("walk")
	else:
		vel = Vector2.ZERO
		face = on
		_set_list("idle")
	return true


func _comes_down(hero, dist: float, on: Vector2) -> void:
	Look.breaks(self, Look.jaws(self), 5, 22.0)
	Look.voice(self, "bite")
	if dist > 0.7 and on.dot(face) * dist < 0.0 or absf(on.cross(face)) * dist > WIDE + HERO_R:
		return
	if hero.alive and dist <= _far() + 0.45 + HERO_R:
		harm_hero(hero, _roll())


# --- its fall ---

func _die() -> void:
	if not dead:
		Look.voice(self, "die")
	super._die()


## (cut down where it stands: the blow moves it a hand's breadth, no more)
func fling(v: Vector2, dur: float, _high: float, wait: float) -> void:
	var f := face
	super.fling(v * 0.3, dur, 0.0, wait)
	face = f


func _fall(dt: float) -> void:
	_dead_for += dt
	if flung.is_empty():
		return
	if float(flung["wait"]) > 0.0:
		flung["wait"] = float(flung["wait"]) - dt
		return
	var t: float = float(flung["t"]) + dt
	flung["t"] = t
	_anim_t += dt * _rate
	if t < 0.22:
		var p: Vector2 = world + (flung["v"] as Vector2) * dt * (1.0 - t / 0.22)
		if mgr.map.passable(floori(p.x), floori(p.y)):
			world = p
			if not mgr.map.height.is_empty():
				_lift = mgr.map.lift_at(world.x, world.y)
	_put(_lift)
	_sprite.self_modulate = Color.WHITE if t > 0.06 else Color(2.4, 2.4, 2.4)
	_picture()
	if _anim_t >= art.length(_list):
		_sprite.self_modulate = Look.COLD
		if not _down:
			_down = true
			horde.lies_whole(self, art.frame(face.x, face.y, _list, 9999), LIES)
			horde.rest(self)
