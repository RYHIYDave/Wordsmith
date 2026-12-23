## THE HORNETS out of the grey nests: they hang in the air round him; one rears up, its wings screaming (heard and seen), then comes down one
## straight line, sting foremost. If it misses, the sting sticks in the hide: then it is held there, and every blow tells double.
extends "res://scripts/jungle/folk.gd"

const UP := 38.0
const SPEED := 3.1
const WIND := 0.62
const LOCK := 0.42
const FLIGHT := 13.5
const LONG := 4.4
const STUCK := 1.35

var line := Vector2.ZERO
var gone_ := 0.0
var turn_ := 1.0


func _init() -> void:
	kind = "hornet"
	clip = "fly"


func begin(_m) -> void:
	turn_ = 1.0 if n % 2 == 0 else -1.0
	high = UP
	ct = (n % 7) * 0.05


func head() -> float:
	return 46.0 if act != "stuck" else 28.0


func weight() -> float:
	return 0.8


func takes(_m) -> float:
	return 2.0 if act == "stuck" else 1.0


## Round and round over their nest, each its own way.
func asleep(m, _dt: float) -> void:
	var a: float = S.t2 * (1.1 + 0.13 * (n % 4)) * turn_ + n * 1.9
	var r := 17.0 + 5.0 * (n % 4)
	ghost = Vector2(cos(a) * r, sin(a) * r * 0.5)
	high = UP + 14.0 + 9.0 * sin(S.t2 * 1.7 + n * 2.3)
	look(Iso.to_world(Vector2(-sin(a), cos(a) * 0.5) * turn_))
	m.face = way


func broken(m) -> void:
	super(m)
	play("fly")


func acts(m, dt: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	match act:
		"wind":
			high = move_toward(high, UP + 16.0, dt * 60.0)
			if at < LOCK:
				look(to, 0.5)
				line = to.normalized()
			else:
				# (it draws back along its line)
				go(m, -line, 1.6, dt)
			if at >= WIND:
				begin_act(m, "sting", "sting")
				look(line, 0.0)
				gone_ = 0.0
				S.sfx.play("atkSting", -5.0)
				S.sfx.play("gust", -14.0)
			return
		"sting":
			var was: Vector2 = m.world
			high = maxf(2.0, high - dt * 230.0)
			var moved := go(m, line, FLIGHT, dt)
			gone_ += FLIGHT * dt
			if hero.alive and Geometry2D.get_closest_point_to_segment(hero.world, was, m.world).distance_to(hero.world) < 0.55 and high < 40.0:
				m.harm_hero(hero, m._roll())
				S.sfx.play("atkBite", -6.0)
				hero.knock(line, 0.35)
				end_act(m, randf_range(2.2, 3.2))
				play("fly")
				return
			if gone_ >= LONG or not moved:
				begin_act(m, "stuck", "stuck")
				high = 0.0
				S.sfx.play("arrowLand", -5.0)
				dust(m.world, 5)
			return
		"stuck":
			high = 0.0
			if at > STUCK:
				S.sfx.play("atkBat", -12.0)
				end_act(m, randf_range(1.6, 2.6))
				play("fly")
			return
	high = move_toward(high, UP + 6.0 * sin(t * 4.0 + n), dt * 70.0)
	play("fly")
	if not hero.alive:
		return
	if cd <= 0.0 and d < 3.7 and d > 1.2 and m.mgr.sees(m.world, hero.world) and m.get_meta("b", -1) == S.on and S.turn(m, WIND + 0.15):
		begin_act(m, "wind", "wind")
		S.sfx.play("bug_aggro", -5.0)
		return
	var v := to_him(m, hero)
	if d < 3.2:
		v = (to.normalized().rotated(PI * 0.5 * turn_) + to.normalized() * clampf(d - 2.5, -1.0, 1.0)).normalized()
	if not go(m, v, SPEED, dt):
		turn_ = -turn_
	look(to if d < 4.0 else v)


func died(m) -> void:
	S.sfx.play("bug_death", -5.0)
	high = 0.0
	play("die", true)
	S.flung(m, (m.world - S.hero.world).normalized() * 0.9, 0.34)
