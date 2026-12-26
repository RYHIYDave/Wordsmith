## THE FINBACK, one of a crowd (horde.gd makes it, rabble.gd runs it: it thinks every fourth frame, walks between). IN THE HIGH GRASS nobody sees it but for its sail: it goes round him, all of them the same way,
## keeps to the grass (never over the flat stones, the trodden places, his lane), turns in; its sail stands still and it croaks (the warning), and it is in the air, and bites where he stood. ON BARE GROUND it is
## a clumsy thing: it waddles, and wants back into the grass; far from any it comes all the same, on foot, and its jump is short.
extends "res://scripts/rabble.gd"

const Folk := preload("res://scripts/junglefolk/folk.gd")
## (its jump, src/art/troll_way_clips.ts: it is off the ground at 13, bites at 21, is on its feet at 38)
const OFF := 13.0 / 30.0
const BITES := 21.0 / 30.0
const UP_AT := 38.0 / 30.0
## (how far it jumps out of the grass, on bare ground; how wide it bites)
const JUMP := [3.7, 2.0]
const BITE := 0.55
## (its rings round him in the grass; its pace there, and on bare ground)
const ROUND := [3.1, 4.4]
const SWIMS := 1.18
const WADDLES := 0.62
## (so many jump at once, so long between two)
const AT_ONCE := 3
const GAP_ := 0.42
var _at := Vector2.ZERO
var _from := Vector2.ZERO
var _age := 0.0
var _dry := 0.0
## (grass as high as this hides it)
const DEEP := 0.5
static var _next_jump := 0.0


## (up out of the grass it goes round him first: a sail, and another, before any jumps)
func comes(s: Dictionary) -> void:
	super.comes(s)
	low = 9.0 if str(s["how"]) == "grass" else 0.0


func _come_in(dt: float) -> void:
	super._come_in(dt)
	if state == "chase" and str(way_in.get("how", "")) == "grass":
		_cd = randf_range(2.6, 5.2)


## (over its sail, up in the air with it: as high as the picture it is in, and gently from one to the next)
var _sail_top := 40.0
var _sail_at := -1

func _head() -> float:
	var f := Engine.get_process_frames()
	if f != _sail_at and _lit_f.has("offset"):
		var now: float = -float(_lit_f["offset"].y) / 2.0
		_sail_top = now if f > _sail_at + 8 else lerpf(_sail_top, now, 0.45)
		_sail_at = f
	return _sail_top


func _grass():
	var W = Folk.the_way(mgr)
	return W.grass if W != null else null


## How high the grass is where one stands (0: none).
func _deep(p: Vector2) -> float:
	var G = _grass()
	return G.stood(p) if G != null else 0.0


## (rabble.gd asks it before its own ways) What it does this fourth of its time; true: that is all.
func _own(hero, t: float, dist: float, on: Vector2) -> bool:
	if state == "windup" or state == "recover":
		_jumps(hero, t, dist)
		return true
	if not hero.alive or runs > 0.0 or horde.holds or not lead.is_empty():
		return false
	var deep := _deep(world) > DEEP
	var G = _grass()
	low = move_toward(low, 9.0 if deep else 0.0, 3.0)
	# (whether there is grass about him: his ground is its ground)
	var meadow: bool = G != null and G.near(hero.world, 6.0)
	_dry = 0.0 if deep else _dry + t
	if _cd <= 0.0 and dist < (float(JUMP[0]) + 0.6 if deep else float(JUMP[1]) + 0.35) and dist > (1.2 if deep else 0.0) and mgr.sees(world, hero.world) and _may_jump():
		_begin(hero, dist)
		return true
	if not meadow:
		return false
	# ROUND HIM IN THE GRASS, all the same way
	var full: float = speed * slow() * (SWIMS if deep else WADDLES)
	var ring: float = lerpf(ROUND[0], ROUND[1], fposmod(id * 0.618, 1.0))
	var way: Vector2
	if deep:
		var side := Vector2(-on.y, on.x)
		way = (side + on * clampf((dist - ring) * 0.7, -1.0, 1.0)).normalized()
		if dist > 7.0:
			way = on
		way = _keeps(way)
	else:
		way = _to_grass(on, dist)
	var push: Vector2 = horde.push(self)
	vel = way * full + push * 3.0
	if vel.length() > full * 1.3:
		vel = vel.normalized() * full * 1.3
	if vel.length() > 0.3:
		face = face.slerp(vel.normalized(), 0.6).normalized() if face.dot(vel.normalized()) > -0.9 else vel.normalized()
	_set_list("walk" if deep else "waddle")
	return true


## The way nearest `way` that stays in the grass a step on.
func _keeps(way: Vector2) -> Vector2:
	for k in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.4]:
		var d := way.rotated(k)
		var p := world + d * 0.9
		if _deep(p) > DEEP and mgr.map.walkable(int(p.x), int(p.y)):
			return d
	return -way


## Out in the open: to where it stands high, nearest to it, not through him.
func _to_grass(on: Vector2, dist: float) -> Vector2:
	var best := Vector2.ZERO
	var bv := -INF
	for r in [0.9, 1.9, 3.0]:
		for k in 10:
			var d := Vector2.from_angle(k * TAU / 10.0 + id)
			var p: Vector2 = world + d * r
			if _deep(p) > DEEP and mgr.map.walkable(int(p.x), int(p.y)):
				var v: float = -r - (1.2 * maxf(0.0, d.dot(on)) if dist < 2.5 else 0.0)
				if v > bv:
					bv = v
					best = d
	return best if best != Vector2.ZERO else (horde.way(world) if dist > 3.0 else Vector2(-on.y, on.x))


func _may_jump() -> bool:
	var now: float = horde.clock
	if now < _next_jump and _next_jump - now < 5.0:
		return false
	var up := 0
	for m in horde._who:
		if is_instance_valid(m) and m.kind == kind and m.state == "windup":
			up += 1
	if up >= AT_ONCE or horde.holds:
		return false
	_next_jump = now + GAP_
	horde.seen["blows"] = int(horde.seen["blows"]) + 1
	return true


func _begin(hero, dist: float) -> void:
	state = "windup"
	_age = 0.0
	var deep := _deep(world) > DEEP
	low = 0.0
	var to: Vector2 = hero.world + (Folk.going(hero) * BITES * 0.45).limit_length(1.2) - world
	var far: float = JUMP[0] if deep else JUMP[1]
	_from = world
	_at = world + to.limit_length(far)
	if not mgr.map.walkable(int(_at.x), int(_at.y)):
		_at = hero.world if dist < far else world + (hero.world - world).normalized() * minf(1.0, dist)
	face = to.normalized() if to.length() > 0.05 else face
	vel = Vector2.ZERO
	_set_list("attack", true)
	mgr.perils.warn(_at.x, _at.y, BITE, BITES, _roll(), self)
	Folk.voice(self, "jun_fin_call", 0.9, 3.0)


func _jumps(hero, t: float, dist: float) -> void:
	var was := _age
	_age += t
	if state == "windup":
		vel = Vector2.ZERO
		if _age >= OFF:
			# (over there by the time it bites; its jaws are three quarters of a tile before it)
			var to: Vector2 = _at - face * 0.62
			var left := maxf(0.07, BITES - _age)
			vel = (to - world) / left if _age < BITES else Vector2.ZERO
			if vel.length() > 14.0:
				vel = vel.normalized() * 14.0
			if was < OFF:
				Folk.voice(self, "jun_fin_leap", 1.0, 0.2)
				var G = _grass()
				if G != null:
					G.press(_from, 46.0, 1.0, 0.8)
		if was < BITES - 0.04 and _age >= BITES - 0.04:
			Folk.voice(self, "jun_fin_bite", 1.0, 0.12)
		if _age >= BITES:
			state = "recover"
			_t = UP_AT - BITES
			vel = face * 1.2
			if dist <= BITE + HERO_R and Folk.open_to(hero):
				hero.knock(face, 0.15)
				hero.kick(2.0)
		return
	vel = vel * 0.5
	if _age >= UP_AT:
		state = "chase"
		_cd = randf_range(1.5, 3.2)
		vel = Vector2.ZERO


func _die() -> void:
	if not dead:
		mgr.perils.drop(self, ["warn"])
		Folk.voice(self, "jun_fin_die", 0.8, 0.5)
	super._die()
