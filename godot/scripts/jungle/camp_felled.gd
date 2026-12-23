## THE FELLED ONE: slow; it turns its cut face to whoever it means. Far off it throws itself broadside and rolls its whole trunk over what lies before it; near, it swings its
## own stump over its back and stamps it down. Asleep it is one more trunk that lies there. Dead it lies still, and out of the cut comes a green shoot.
extends "res://scripts/jungle/camp_folk.gd"

const SPEED := 0.95
const ROLL := 5.4
const HEAVES := 0.95
const FAR := 7.0
var log_ := false
var over_ := {}
## (how long it has been on the near side of him, where it would hide what stands there)
var near_ := 0.0


func _init() -> void:
	kind = "felled"
	clip = "idle"
	deaf = true


func begin(m) -> void:
	look(m.face, 0.0)
	if m.state == "sleep":
		log_ = true
		play("dead")


func head() -> float:
	return 58.0 if log_ else 128.0


func flash() -> float:
	return 1.5


func lies() -> float:
	return 14.0


func notice() -> float:
	return 5.0


func weight() -> float:
	return 3.0


func broken(m) -> void:
	super(m)
	play("idle")


func say_wood(db := -4.0) -> void:
	say("door", db)
	say("break_wood", db - 5.0)


func step(m, dt: float, who) -> void:
	# (no blow of a man's makes tons of wood reel, or stop what they have begun)
	m.stagger_cd = 9.0
	if not log_ and act != "roll":
		S.shoulder(m, dt)
	super(m, dt, who)


func acts(m, dt: float, who) -> void:
	var to: Vector2 = who.world - m.world
	var d := to.length()
	if log_:
		# (the way it lay down, back)
		log_ = false
		begin_act(m, "rise", "lie")
		say_wood(-2.0)
	match act:
		"rise":
			ct = (maxf(0.0, 5.0 - at / 0.2) + 0.01) / 9.0
			if at > 1.2:
				end_act(m, 0.6)
			return
		"stamp":
			by_table("stamp", at)
			var lands := float(table("stamp")["lands"])
			if at < 0.75:
				look(to, 0.55)
				way = to.normalized() if d > 0.2 else way
			# (whoever stands under its very face: it backs off him while the stump goes up)
			if at < 0.95 and d < 2.2:
				go(m, -way, 2.4, dt, 0.7)
			step_in(m, "stamp", dt)
			if now(0.3, dt):
				say_wood(-5.0)
			if now(lands - 2.0 / 30.0, dt):
				say("whirl", -1.0)
			if now(lands, dt):
				var w: Vector2 = m.world + way * 2.35
				S.sweep(m, func(q: Vector2): return q.distance_to(w) < 1.15, m._roll(), 1.5)
				S.hero.kick(clampf(8.0 - S.hero.world.distance_to(w), 0.0, 6.0))
				say("slam", -1.0)
				S.landed(w, 22)
				S.leaves(w, 6)
			if at >= ends("stamp"):
				end_act(m, randf_range(1.5, 2.3))
			return
		"heave":
			ct = (minf(5.0, at / HEAVES * 5.6) + 0.01) / 12.0
			if at < 0.4:
				look(to, 0.55)
				way = to.normalized() if d > 0.2 else way
			if at >= HEAVES:
				begin_act(m, "roll", "roll")
				gone_ = 0.0
				over_ = {}
				say("slab_quake", -7.0)
				S.landed(m.world, 14)
			return
		"roll":
			var was: Vector2 = m.world
			var moved := go(m, way, ROLL, dt, 0.8)
			gone_ += ROLL * dt
			ct = gone_ / 5.0 * 8.0 / 16.0
			if fmod(gone_, 1.1) < ROLL * dt:
				S.landed(m.world - way * 0.4, 6)
				say("golem_boulder", -9.0)
			# (its whole length: a trunk and a half to each side)
			var a := way.orthogonal()
			var me: Vector2 = m.world
			var lies := func(q: Vector2) -> bool: return absf((q - me).dot(way)) < 0.85 and absf((q - me).dot(a)) < 1.35
			if S.hero.alive and not over_.has(S.hero) and lies.call(S.hero.world):
				over_[S.hero] = true
				m.harm_hero(S.hero, m._roll())
				S.hero.knock((way + a * signf((S.hero.world - me).dot(a)) * 0.8).normalized(), 1.5)
				S.hero.kick(5.0)
				S.blows["hero"] += 1
				say("heavyKick", 0.0)
			for o in m.mgr.list.duplicate():
				if is_instance_valid(o) and not o.dead and not over_.has(o) and S.KINDS.has(o.kind) and S.side_of(o) != S.side_of(m) and lies.call(o.world):
					over_[o] = true
					S.between(m, o, m._roll() * 1.6)
					S.shove(o, a * signf((o.world - me).dot(a)) * 0.9)
					say("break_bone", -5.0)
			if gone_ > 6.6 or not moved or m.world.distance_to(was) < ROLL * dt * 0.2:
				begin_act(m, "stands", "heave")
			return
		"stands":
			ct = (maxf(0.0, 5.0 - at / 0.2) + 0.01) / 12.0
			if now(0.05, dt):
				say_wood(-5.0)
			if at > 1.1:
				end_act(m, randf_range(1.6, 2.6))
			return
	if not who.alive:
		play("idle")
		return
	var his: bool = m.get_meta("at_him", true)
	# (whomever it fights, it does not stand between him and the eye)
	var h_: Vector2 = m.world - S.hero.world
	var hides: bool = S.hero.alive and h_.dot(S.BEHIND_HIM) < -0.3 and h_.length() < (4.5 if his else 3.0)
	near_ = near_ + dt if hides else 0.0
	if cd <= 0.0 and d < 3.1 and (not hides or near_ > 5.0) and S.turn(m, 1.2):
		look(to, 0.0)
		way = to.normalized()
		begin_act(m, "stamp", "stamp")
		return
	if cd <= 0.0 and d < FAR and d > 3.3 and S.turn(m, HEAVES + 0.3):
		look(to, 0.0)
		way = to.normalized()
		begin_act(m, "heave", "heave")
		say_wood(-1.0)
		return
	var v := to_him(m, who)
	if (his and d < 6.0 and d >= 1.5) or hides:
		var g: Vector2 = S.far_side(m)
		if g.length() > 0.5 or hides:
			go(m, g.normalized(), SPEED * (2.0 if hides else 1.3), dt, 0.7)
			play("walk")
		else:
			play("idle")
		look(to, 0.7)
		return
	if d < 1.5:
		# (too near for its stump: it goes back a step, its face to him)
		go(m, -to.normalized(), SPEED * 1.3, dt, 0.7)
		play("walk")
	elif d < 2.2:
		play("idle")
	else:
		go(m, v, SPEED, dt, 0.7)
		play("walk")
	look(to, 0.7)


func shown(m) -> Dictionary:
	var r := super(m)
	# (still a while; then the shoot)
	if m.dead and clip == "lie" and m._dead_for > 1.7:
		play("sprout", true)
	return r


func died(m) -> void:
	S._foes.erase(m)
	play("lie", true)
	say_wood(0.0)
	say("slam", -4.0)
	S.landed(m.world, 20)
