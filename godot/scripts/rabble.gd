## ONE OF THE RABBLE (HORDES, horde.gd): a monster like the others to everything that strikes, burns, chills, throws or curses it (it is one
## of monsters.gd `list`, a monster.gd with all it has), but small, weak and one of very many, so its own step is another:
##   IT THINKS EVERY FOURTH FRAME (horde.gd `beat`): what has been done to it runs down, which way, whether to strike. Between, it only
##     walks on the way it goes, and its picture is changed only when the next one is due.
##   THE WAY TO HIM is read off the one map all monsters share (monsters.gd _flow), each tile's way worked out once for all of them.
##   IT KEEPS OFF THE OTHERS by horde.gd's own grid, not by monsters.gd _part, and presses round him: no more than horde.gd STRIKERS strike at
##     once. A `shy` one hangs back until half its crowd has fallen; the last few of a big crowd may run.
##   NO BAR, NO NAME, NO LIGHTS: one node and one picture. Its shadow is the one blot all share (shadows.gd).
##   IT FLIES when it falls (`fling`, given by horde.gd at the end of the frame it died in): the way of the blow, into those behind it, over
##     an edge if there is one, a wall stops it; then it lies, darker and colder, a few seconds.
extends "res://scripts/monster.gd"

const EVERY := 4
## (what lies: how long, and how long its going takes)
const LIES := 6.0
const LIE_TINT := Color(0.6, 0.6, 0.72)

var horde
var crowd := {}
## (which of the four frames it thinks in)
var beat := 0
var vel := Vector2.ZERO
var shy := false
var room := 0.75
var runs := 0.0
## (coming in: from out of the wood it walks `out_of` first, no floor under it asked)
var out_of := Vector2.INF
## (its picture as last drawn: list, number, side)
var _shown := -1
var _acc := 0.0
var _good := Vector2.INF
var _drift := 1.0
var _born := 0.0
## (its fall: {v, t, dur, high, wait, turn})
var flung := {}
var _down := false


func _ready() -> void:
	_sprite = Sprite2D.new()
	_sprite.centered = false
	add_child(_sprite)
	_drift = 1.0 if randf() < 0.5 else -1.0
	_good = world
	_set_place()
	_picture()


## Where it is drawn, `up` over the floor. IT IS SORTED BY THE HALF TILE IT STANDS IN (BAND, picture pixels down the screen), its picture still
## exactly where it stands: every tree and wall on the screen on a row of its own between two of them would else break the one draw they share
## (floor 9: 100 of them were 112 draws).
const BAND := 16.0


func _put(up: float) -> void:
	var y := (world.x + world.y) * 16.0
	var band := roundf(y / BAND) * BAND
	position = Vector2((world.x - world.y) * 32.0, band)
	_sprite.position = Vector2(0.0, y - band - up)


func _set_place() -> void:
	_put(_lift + 2.0 * pop)


func _place() -> void:
	if mgr != null and mgr.map != null and not mgr.map.height.is_empty():
		_lift = mgr.map.lift_at(world.x, world.y)
	_set_place()


func _show() -> void:
	_picture()


func _draw() -> void:
	pass


func cut_lights(_dark) -> void:
	pass


## (nothing over its head, not its bar either)
func _shows_over() -> bool:
	return false


## (a trap's spikes, a dart: a share of a big one's life; one of the rabble is done with it)
func hurt(dmg: float) -> void:
	super.hurt(maxf(dmg, life))


## (a blow of his that left it standing is counted, for the checks: each is to fall at one)
func _take(dmg: float, el: String, crit: bool, heavy: bool, front: Array, poison: bool, dot: bool, skill := -1) -> void:
	super._take(dmg, el, crit, heavy, front, poison, dot, skill)
	if not dead and skill >= 0 and not dot and not poison and horde != null:
		horde.seen["held"] = int(horde.seen["held"]) + 1


func _picture() -> void:
	if (art.near and not art.whole()) or art.lazy:
		art.fetch()
		_shown = -1
		_sprite.texture = null
		return
	var list := _list
	var held := frozen_t > 0.0 and not dead
	if held:
		list = "idle"
	var n: int = art.count(0, list)
	if n == 0:
		return
	var i := int(_anim_t * art.fps(list))
	i = 0 if held else (i % n if list == "walk" or list == "idle" else mini(i, n - 1))
	var side: Array = art.side_of(face.x, face.y)
	var key: int = hash(list) * 64 + i * 32 + int(side[0]) * 2 + (1 if side[1] else 0)
	if key == _shown:
		return
	_shown = key
	var f: Dictionary = art.frame(face.x, face.y, list, i)
	_lit_f = f
	_sprite.texture = f["tex"]
	_sprite.offset = f["offset"]
	_sprite.flip_h = f["flip"]
	_sprite.scale = Vector2.ONE * float(f["scale"]) * look


## What the effects are told of a blow on it: of a sweep through many, a few numbers and marks a frame, not one each.
func _tell(e: Dictionary) -> void:
	if str(e.get("t", "")) == "hit" and horde != null and not horde.may_tell():
		return
	super._tell(e)


func step(dt: float, hero) -> void:
	if dead:
		_fall(dt)
		return
	_acc += dt
	_anim_t += dt * _tk
	if _flash > 0.0:
		_flash = maxf(0.0, _flash - dt)
		_sprite.self_modulate = Color(2.4, 2.4, 2.4) if _flash > 0.0 else Color.WHITE
	if not thrown.is_empty():
		_fly(dt)
		if horde.beat == beat:
			_think(hero)
		_picture()
		return
	if horde.beat == beat:
		_think(hero)
	if state == "rise":
		_come_in(dt)
		_picture()
		return
	if vel != Vector2.ZERO:
		var d := vel * dt * _tk
		var map = mgr.map
		var w: int = map.w
		var x := world.x + d.x
		var y := world.y + d.y
		var i := int(y) * w + int(x)
		if map.walk[i] != 0 and map.shut[i] == 0:
			world = Vector2(x, y)
		else:
			i = int(world.y) * w + int(x)
			if map.walk[i] != 0 and map.shut[i] == 0:
				world.x = x
			else:
				i = int(y) * w + int(world.x)
				if map.walk[i] != 0 and map.shut[i] == 0:
					world.y = y
		_put(_lift + 2.0 * pop)
	_picture()


## Up out of the ground, or out of the wood: nothing reaches it till it is out.
func _come_in(dt: float) -> void:
	_t -= dt
	if out_of != Vector2.INF:
		var to := out_of - world
		var l := to.length()
		_born += dt
		_sprite.self_modulate = Color("#10141c").lerp(Color.WHITE, clampf(_born / 0.45, 0.0, 1.0))
		_sprite.self_modulate.a = clampf(_born / 0.2, 0.0, 1.0)
		if l < 0.12:
			out_of = Vector2.INF
			_t = 0.0
		else:
			face = to / l
			world += face * minf(l, speed * dt)
			_set_place()
	if _t <= 0.0 and out_of == Vector2.INF:
		_sprite.self_modulate = Color.WHITE
		state = "chase"
		_good = world
		_cd = randf_range(0.1, 0.6)
		_set_list("walk")


func _think(hero) -> void:
	var t := _acc
	_acc = 0.0
	if state == "rise":
		return
	if hex_t > 0.0:
		hex_t = maxf(0.0, hex_t - t)
	if still_t > 0.0:
		still_t = maxf(0.0, still_t - t)
	if bind_t > 0.0:
		bind_t = maxf(0.0, bind_t - t)
	if bind_again > 0.0:
		bind_again = maxf(0.0, bind_again - t)
	if snare_again > 0.0:
		snare_again = maxf(0.0, snare_again - t)
	struck_t += t
	_tk = time_of()
	if _afflicted(t):
		vel = Vector2.ZERO
		_shown = -1
		_place()
		return
	if mgr.fx != null and mgr.fx.get("w7") != null and (last_skill >= 0 or _sprite.material != null):
		mgr.fx.w7.look_on(self, _sprite)
	if bind_t > 0.0:
		vel = Vector2.ZERO
	t *= _tk
	_cd -= t
	if not mgr.decoys.is_empty() or _decoy_swing:
		vel = Vector2.ZERO
		if _drawn_to_decoy(t, _reach()):
			_set_place()
			return
	var to: Vector2 = hero.world - world
	var dist := to.length()
	var on: Vector2 = to / dist if dist > 0.01 else face
	match state:
		"windup":
			_t -= t * wind_chill()
			face = on
			vel = Vector2.ZERO
			if _t <= 0.0:
				state = "recover"
				_t = RECOVER
				_cd = float(def["cooldown"]) * randf_range(0.9, 1.3)
				_blow(hero, dist, _far(), 1.0)
			return
		"recover":
			_t -= t
			if _t <= 0.0:
				state = "chase"
			return
	if not hero.alive:
		vel = Vector2.ZERO
		_set_list("idle")
		return
	# --- which way
	if runs > 0.0:
		_run_off(t, on, dist)
		return
	var lost := ClassWords.cannot_target(self, hero)
	var stand := _reach() * 0.8 + HERO_R
	var way := Vector2.ZERO
	var near := dist < 2.5
	if lost:
		pass
	elif shy and dist < 5.0 and not horde.pressing(crowd):
		# (it hangs back, going to and fro at four tiles or so)
		way = Vector2(-on.y, on.x) * _drift * 0.45 + (-on * 0.6 if dist < 3.4 else Vector2.ZERO)
	elif dist > 2.0 and dist < 3.4 and horde.close >= horde.FRONT:
		# (no room at him: it goes round, looking for some)
		way = Vector2(-on.y, on.x) * _drift * 0.5 + (on * 0.35 if dist > 2.7 else -on * 0.2)
	elif dist > stand:
		way = on if near and dist < 1.6 else horde.way(world)
		if way == Vector2.ZERO or near and mgr.sees(world, hero.world):
			way = on
	var sees: bool = dist <= stand + 0.35
	if sees and not lost and _cd <= 0.0 and horde.may_strike():
		state = "windup"
		_t = float(def["windup"])
		_move = -1
		face = on
		vel = Vector2.ZERO
		_set_list("attack", true)
		return
	var push: Vector2 = horde.push(self)
	# (pressed from before, it goes round the side)
	var against := push.dot(way)
	if against < -0.15:
		way = way * 0.55 + Vector2(-way.y, way.x) * _drift * 0.7
		if randf() < 0.03:
			_drift = -_drift
	var full: float = speed * slow() * nettle_k * horde.pace(crowd)
	vel = way * full + push * 5.0
	var most := full * 1.35 + 0.4
	if vel.length() > most:
		vel = vel.normalized() * most
	# (never in him)
	var need := r * 0.8 + HERO_R
	if dist < need and dist > 0.01:
		vel = -on * 3.0
	if bind_t > 0.0:
		vel = Vector2.ZERO
	if vel.length() > 0.35:
		if way != Vector2.ZERO:
			face = way.normalized() if dist > 1.6 else on
		_set_list("walk")
	else:
		vel = Vector2.ZERO
		face = on
		_set_list("idle")
	# (a wall that slants, a pier: back to where it last stood free)
	if mgr.clear(world.x, world.y, 0.2):
		_good = world
	elif _good != Vector2.INF:
		var back := _good - world
		if back.length() > 1.2:
			_good = world
		else:
			vel = back * 5.0
	if not mgr.map.height.is_empty():
		_place()


## The last of a big crowd, running: away from him, till he has lost sight of it; then it is gone.
func _run_off(t: float, on: Vector2, dist: float) -> void:
	runs -= t
	var way: Vector2 = -on
	var best := -INF
	for k in 8:
		var d := Vector2.from_angle(k * TAU / 8.0)
		var p := world + d * 0.9
		if not mgr.map.passable(floori(p.x), floori(p.y)):
			continue
		var v: float = d.dot(-on) + 0.35 * d.dot(face)
		if v > best:
			best = v
			way = d
	face = way
	vel = way * speed * slow() * 1.15
	_set_list("walk")
	if (dist > 9.0 and not seen) or runs <= 0.0 and not seen:
		horde.gone(self)


# --- its fall ---

func _die() -> void:
	if dead:
		return
	vel = Vector2.ZERO
	var was: Vector2 = world
	super._die()
	thrown = {}
	horde.fell(self, was)


## (monster.gd _die: its own cry left to horde.gd, one for the many)
func _death_sound() -> void:
	pass


## The fling of its fall: `v` tiles a second, `dur` in the air, `high` (game pixels) at its middle, `wait` before it begins.
func fling(v: Vector2, dur: float, high: float, wait: float) -> void:
	flung = {"v": v, "t": 0.0, "dur": dur, "high": high, "wait": wait, "turn": (1.0 if v.x - v.y > 0.0 else -1.0) * randf_range(0.5, 1.1), "hit": 0}
	if v.length() > 0.1:
		face = -v.normalized()
	_sprite.self_modulate = Color(2.4, 2.4, 2.4)


func _fall(dt: float) -> void:
	_dead_for += dt
	if flung.is_empty():
		return
	if float(flung["wait"]) > 0.0:
		flung["wait"] = float(flung["wait"]) - dt
		return
	_anim_t += dt
	var t: float = float(flung["t"]) + dt
	flung["t"] = t
	var dur: float = flung["dur"]
	if t < dur + 0.18:
		var air := clampf(t / dur, 0.0, 1.0)
		var v: Vector2 = flung["v"]
		var k := 1.0 if t < dur else 0.35
		var p := world + v * dt * k
		var map = mgr.map
		var open: bool = map.passable(floori(p.x), floori(p.y)) or map.over_at(floori(p.x), floori(p.y))
		if open:
			world = p
		else:
			# (a wall: it strikes it and drops at its foot)
			flung["v"] = -v * 0.12
			if t < dur * 0.8:
				flung["t"] = dur * 0.8
				horde.thud(world)
		_put(_lift + 2.0 * float(flung["high"]) * 4.0 * air * (1.0 - air))
		_sprite.rotation = float(flung["turn"]) * sin(PI * air) * minf(1.0, v.length() / 6.0)
		_sprite.self_modulate = Color.WHITE if t > 0.06 else Color(2.4, 2.4, 2.4)
		if t < dur and v.length() > 3.0 and int(flung["hit"]) < 3 and horde.beat == beat:
			flung["hit"] = int(flung["hit"]) + horde.bowl(self, v)
		_picture()
		return
	if not _down:
		_down = true
		_sprite.rotation = 0.0
		_put(_lift)
		if not mgr.map.passable(floori(world.x), floori(world.y)) and mgr.map.over_at(floori(world.x), floori(world.y)):
			# (over the edge: it goes down past it)
			flung["over"] = true
	if flung.has("over"):
		_sprite.position.y += (300.0 + 900.0 * (t - dur)) * dt
		_sprite.self_modulate.a = clampf(1.0 - (t - dur - 0.18) / 0.45, 0.0, 1.0)
		if t > dur + 0.7:
			horde.rest(self, true)
		return
	var c := clampf((t - dur - 0.18) / 0.8, 0.0, 1.0)
	_sprite.self_modulate = Color.WHITE.lerp(LIE_TINT, c)
	_picture()
	if c >= 1.0 and _anim_t * art.fps("die") >= art.count(0, "die"):
		horde.rest(self, false)
