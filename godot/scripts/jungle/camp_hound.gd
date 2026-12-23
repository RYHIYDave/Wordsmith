## THE CAMP HOUND, in a pair: one leaps, gets its teeth in and holds; the other goes round behind and takes its turn there. Struck while it holds, it lets go.
extends "res://scripts/jungle/camp_folk.gd"

const SPEED := 4.4
const CROUCH := 0.34
const FLIGHT := 0.24
const LONG := 2.3
const HOLDS := 1.5
var mate = null
var hang := Vector2.ZERO


func _init() -> void:
	kind = "camphound"
	clip = "idle"
	walk_clip = "run"


func begin(m) -> void:
	look(m.face, 0.0)


func head() -> float:
	return 44.0


func weight() -> float:
	return 0.6


func takes(m) -> float:
	super(m)
	if act == "hold":
		broken(m)
		act = ""
		m.state = "chase"
	return 1.0


func broken(m) -> void:
	super(m)
	cd = maxf(cd, 1.4)
	play("reel", true)
	up_ = 0.28


func pair(m) -> void:
	if mate != null and is_instance_valid(mate) and not mate.dead:
		return
	mate = null
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and o.kind == m.kind and o.world.distance_to(m.world) < 9.0 and (o.h2.mate == null or o.h2.mate == m):
			mate = o
			o.h2.mate = m
			return


func acts(m, dt: float, who) -> void:
	pair(m)
	var to: Vector2 = who.world - m.world
	var d := to.length()
	match act:
		"leap":
			if at < CROUCH:
				ct = (minf(2.0, at / CROUCH * 2.6) + 0.01) / 15.0
				look(to, 0.5)
				way = to.normalized() if d > 0.2 else way
				return
			if now(CROUCH, dt):
				say("wolf_aggro", -7.0)
				gone_ = 0.0
			if at < CROUCH + FLIGHT:
				ct = (3.0 + (1.0 if at > CROUCH + FLIGHT * 0.4 else 0.0) + 0.01) / 15.0
				go(m, way, LONG / FLIGHT, dt)
				if who.alive and who.world.distance_to(m.world) < 0.62:
					m.harm_hero(who, m._roll())
					say("atkBite", -3.0)
					who.kick(2.2)
					hang = (m.world - who.world).normalized() * 0.55
					if hang == Vector2.ZERO:
						hang = -way * 0.55
					begin_act(m, "hold", "hold")
				return
			ct = (minf(7.0, 5.0 + (at - CROUCH - FLIGHT) * 9.0) + 0.01) / 15.0
			if now(CROUCH + FLIGHT, dt):
				S.landed(m.world, 4)
			if at > CROUCH + FLIGHT + 0.36:
				end_act(m, randf_range(1.0, 1.7))
			return
		"hold":
			if not who.alive or at > HOLDS or d > 1.6:
				end_act(m, randf_range(1.4, 2.2))
				return
			# (its teeth are in: where he goes it is dragged)
			m.world = who.world + hang
			way = -hang.normalized()
			look(way, 0.0)
			who.chill(0.12, 0.55)
			if now(0.55, dt) or now(1.1, dt):
				m.harm_hero(who, m._roll() * 0.4)
				say("atkLeech", -8.0)
			return
	up_ -= dt
	if up_ > 0.0:
		return
	if not who.alive:
		play("idle")
		return
	var holds: bool = mate != null and is_instance_valid(mate) and mate.h2.act == "hold"
	var first: bool = mate == null or m.id < mate.id or holds
	# (the other's place: behind him, seen from its mate)
	var aim: Vector2 = who.world
	if mate != null and is_instance_valid(mate) and not first:
		aim = who.world + (who.world - mate.world).normalized() * 2.2
	elif holds:
		aim = who.world - mate.h2.hang.normalized() * 1.9
	if cd <= 0.0 and d < 2.5 and d > 0.7 and (first or m.world.distance_to(aim) < 0.8) and S.turn(m, CROUCH + 0.1, 3):
		look(to, 0.0)
		way = to.normalized()
		begin_act(m, "leap", "leap")
		return
	var v := to_him(m, who)
	if first and d < 2.2:
		v = to.normalized().rotated(PI * 0.5 * (1.0 if n % 2 else -1.0)) - to.normalized() * clampf(2.0 - d, 0.0, 1.0)
	elif not first or holds:
		# (round him, never through him)
		var g: Vector2 = aim - m.world
		if g.length() < 0.35:
			play("idle")
			look(to)
			return
		v = g.normalized()
		if d < 2.0 and v.dot(to.normalized()) > 0.2:
			v = to.normalized().rotated(PI * 0.5 * (1.0 if to.cross(g) > 0.0 else -1.0))
	go(m, v.normalized(), SPEED if d > 2.4 or not first else SPEED * 0.6, dt)
	look(v)
	play("run")


func died(m) -> void:
	super(m)
	say("wolf_death", -7.0)
	S.flung(m, (m.world - S.hero.world).normalized() * 0.7, 0.28)
