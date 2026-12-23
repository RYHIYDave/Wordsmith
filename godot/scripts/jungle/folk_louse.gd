## THE SMALL LICE: they run in a STREAM along a seam of the hide, out of a fold and under another; one blow each. The stream turns on him as one
## thing, each at the heels of the one before it, and parts round him to both sides; then they bite.
extends "res://scripts/jungle/folk.gd"

const SPEED := 3.9
const APART := 0.44
const BITE := 0.9
const FLOW := 2.6

var ahead = null
var _look := 0.0


func _init() -> void:
	kind = "louse"
	clip = "run"


func head() -> float:
	return 10.0


func weight() -> float:
	return 0.3


## At rest the line never stops: each is drawn on its way to the place of the next, and there is the next.
func asleep(m, _dt: float) -> void:
	if next == Vector2.ZERO:
		return
	var k := fposmod(S.t2 * FLOW, 1.0)
	ghost = Iso.to_screen(next.x, next.y) * k
	seen = 1.0 - k if idx == 0 else (k if post == "last" else 1.0)
	look(next, 0.55)
	ct = fposmod(S.t2 * 1.1 + idx * 0.05, 1.0)
	m.face = way


func _ahead(m) -> void:
	ahead = null
	var best := -1
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and o.pack_id == m.pack_id and o.h2 != null and o.h2.kind == "louse" and o.h2.idx < idx and o.h2.idx > best and o.world.distance_to(m.world) < 5.0:
			best = o.h2.idx
			ahead = o


func acts(m, dt: float, hero) -> void:
	_look -= dt
	if _look <= 0.0:
		_look = 0.3 + 0.05 * (idx % 4)
		_ahead(m)
	var d := dist(m, hero)
	if act == "bite":
		if at >= 0.2 and at - dt < 0.2 and d < BITE + 0.25 and hero.alive:
			m.harm_hero(hero, m._roll())
			S.sfx.play("atkBite", -12.0)
		if at > 0.36:
			end_act(m, 1.3 + 0.1 * (idx % 5))
			play("run")
		return
	if not hero.alive:
		return
	var v: Vector2
	var fast := SPEED
	if d > 2.3 and ahead != null and is_instance_valid(ahead) and not ahead.dead and ahead.world.distance_to(hero.world) > 1.6:
		# (at the heels of the one before it)
		var to: Vector2 = ahead.world - m.world
		v = to.normalized()
		fast *= clampf((to.length() - APART) * 4.0, 0.0, 1.25)
	elif d > 2.3:
		v = to_him(m, hero).rotated(0.55 * sin(t * 3.0 + n))
	else:
		# (THE STREAM PARTS: every other one to the other side, round him, closing in)
		var out: Vector2 = (m.world - hero.world) / maxf(0.01, d)
		var s := 1.0 if idx % 2 == 0 else -1.0
		v = (out.rotated(s * PI * 0.5) + out * clampf(((1.35 if cd > 0.25 else 0.72) - d) * 1.6, -1.2, 0.9)).normalized()
		if d < BITE and cd <= 0.0 and S.turn(m, 0.12, 4):
			look(-out, 0.0)
			begin_act(m, "bite", "bite")
			return
	if fast > 0.05:
		go(m, v, fast, dt, 0.2)
		look(v)
	play("run")


func died(m) -> void:
	S.sfx.play("break_bone", -9.0)
	S.sfx.play("bug_death", -14.0)
	play("die", true)
	_thrown(m)


## (one blow, and it flies)
func _thrown(m) -> void:
	var out: Vector2 = (m.world - S.hero.world).normalized()
	look(-out, 0.0)
	S.flung(m, out * 1.1, 0.3)
