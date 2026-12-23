## THE LOGGER: the axe from behind his heels over his head into whoever stands there. If nobody does, the blade is fast in the ground: he hangs back from it and heaves
## it out, and every blow tells half as much again till he has it.
extends "res://scripts/jungle/camp_folk.gd"

const SPEED := 2.7
const REACH := 1.75
const STUCK := 1.7
var shirt := 0


func _init() -> void:
	kind = "logger"
	clip = "idle"


func begin(m) -> void:
	shirt = n % 3
	# (some never look up)
	deaf = n % 3 == 1
	look(m.face, 0.0)
	ct = (n % 7) * 0.2


func head() -> float:
	return 66.0


func takes(m) -> float:
	super(m)
	return 1.5 if act == "stuck" else 1.0


func shown(m) -> Dictionary:
	var r := super(m)
	if shirt > 0 and node != null:
		# (the same man in another shirt: another list of colours)
		node.material = Ink.mat("folk_logger%d|0" % shirt, LOOK)
	return r


func broken(m) -> void:
	super(m)
	play("reel", true)
	up_ = 0.3


func acts(m, dt: float, who) -> void:
	var to: Vector2 = who.world - m.world
	var d := to.length()
	match act:
		"chop":
			by_table("chop", at)
			if at < 0.52:
				look(to, 0.55)
				way = to.normalized() if d > 0.2 else way
			step_in(m, "chop", dt)
			var lands := float(table("chop")["lands"])
			if now(lands - 2.0 / 30.0, dt):
				say("swing", -3.0)
			if now(lands, dt):
				if who.alive and in_front(m, who.world, REACH, 0.6):
					m.harm_hero(who, m._roll())
					who.knock(way, 0.7)
					who.kick(3.6)
					say("atkClub" if n % 2 else "atkSteel", -3.0)
					S.burst(who.world, 6, [Color("#e0964c"), Color("#f8c470")], 60, 110, way)
				else:
					say("arrowLand", -3.0)
					say("break_wood", -12.0)
					S.landed(m.world + way * 1.35, 9)
					hit_ = false
					gone_ = 1.0
			if gone_ > 0.0 and at > lands + 0.24:
				gone_ = 0.0
				begin_act(m, "stuck", "stuck")
				return
			if at >= ends("chop"):
				end_act(m, randf_range(0.7, 1.4))
			return
		"stuck":
			if fmod(at, 0.44) < dt:
				say("step_wood", -10.0)
			if at >= STUCK:
				begin_act(m, "free", "chop")
				S.landed(m.world + way * 1.35, 7)
				say("pickup", -10.0)
			return
		"free":
			by_table("chop", 1.12 + at)
			if at >= ends("chop") - 1.12:
				end_act(m, randf_range(0.5, 1.0))
			return
	up_ -= dt
	if up_ > 0.0:
		return
	if not who.alive:
		play("idle")
		return
	if cd <= 0.0 and d < REACH - 0.05 and S.turn(m, 0.8):
		look(to, 0.0)
		way = to.normalized()
		gone_ = 0.0
		begin_act(m, "chop", "chop")
		return
	var v := to_him(m, who)
	if d < 1.25:
		# (he keeps the axe's length between them)
		if go(m, v.rotated(PI * 0.5 * (1.0 if n % 2 else -1.0)), SPEED * 0.5, dt):
			play("walk")
	elif d < REACH - 0.3:
		play("idle")
	else:
		go(m, v, SPEED, dt)
		play("walk")
	look(to if d < 3.0 else v)


func died(m) -> void:
	super(m)
	say("watch_death" if n % 2 == 0 else "cult_death", -7.0)
	S.flung(m, (m.world - S.hero.world).normalized() * 0.4, 0.3)
